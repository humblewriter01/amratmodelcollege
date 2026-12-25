/* Pure helpers for the Google Sheets sync layer.
 *
 * This module intentionally has no DOM, localStorage, fetch or Vite imports
 * so the email normalization, display-ID, payload-shaping and release-gating
 * rules can be unit-tested directly in Node (see test/sync-core.test.js).
 */

/* ------------------------------------------------------------------ */
/* Email                                                               */
/* ------------------------------------------------------------------ */

export const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase();

export function applicantEmail(app) {
  return normalizeEmail(app?.applicant?.email || app?.email || app?.applicantEmail || '');
}

export function guardianEmail(app) {
  return normalizeEmail(app?.guardian?.email || app?.guardianEmail || '');
}

/** The single normalized email that identifies a student/parent record. */
export function primaryEmail(app) {
  return applicantEmail(app) || guardianEmail(app);
}

/* ------------------------------------------------------------------ */
/* References and legacy display IDs                                   */
/* ------------------------------------------------------------------ */

const REF_PATTERN = /^(AMCS|AMRAT|AMCOHSAT)\/(\d{4})\/([A-Za-z0-9-]+)$/i;

export function parseRefParts(value) {
  const match = REF_PATTERN.exec(String(value ?? '').trim());
  if (!match) return null;
  return { prefix: match[1].toUpperCase(), year: match[2], seq: match[3] };
}

/**
 * Report-sheet / legacy display ID. Stored application references keep
 * their original value (AMRAT/2026/0001, or an older AMCOHSAT/... record);
 * the Sheets `display_id` and parent checker use the AMCS form.
 */
export function displayIdForRef(value) {
  const parts = parseRefParts(value);
  return parts ? `AMCS/${parts.year}/${parts.seq}` : String(value ?? '').trim();
}

/** Canonical comparison key: prefix-insensitive, leading zeros ignored. */
export function canonicalRefKey(value) {
  const parts = parseRefParts(value);
  if (!parts) return String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const seq = /^\d+$/.test(parts.seq) ? String(parseInt(parts.seq, 10)) : parts.seq.toUpperCase();
  return `AMCS/${parts.year}/${seq}`;
}

export function sameStudentId(a, b) {
  if (!a || !b) return false;
  return canonicalRefKey(a) === canonicalRefKey(b);
}

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

const clone = (value) => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value ?? null));
};

export function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

const sanitizePart = (value) =>
  String(value ?? '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'record';

const asNumberOrBlank = (value) => {
  if (value === '' || value == null) return '';
  const n = Number(value);
  return Number.isFinite(n) ? n : '';
};

/** Keep only the JSON-safe score shape persisted in the results sheet. */
export function normalizeScores(scores) {
  if (!Array.isArray(scores)) return [];
  return scores.map((score) => ({
    ca: asNumberOrBlank(score?.ca ?? score?.CA ?? score?.cA ?? ''),
    exam: asNumberOrBlank(score?.exam ?? score?.Exam ?? score?.EXAM ?? ''),
  }));
}

/* ------------------------------------------------------------------ */
/* Application payload shaping                                         */
/* ------------------------------------------------------------------ */

function dataUrlParts(dataUrl) {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(dataUrl ?? ''));
  if (!match) return null;
  return {
    mimeType: match[1] || 'application/octet-stream',
    dataBase64: match[2] ? match[3] : '',
    text: match[2] ? '' : decodeURIComponent(match[3] || ''),
  };
}

function asLink(item, fallbackName) {
  if (!item) return null;
  if (typeof item === 'string') {
    return item ? { name: fallbackName || item, url: item, id: '' } : null;
  }
  const url = item.url || item.link || item.webViewLink || '';
  const id = item.id || item.fileId || item.driveId || '';
  if (!url && !id) return null;
  return {
    name: item.name || item.fileName || fallbackName || url || id,
    url,
    id,
    mimeType: item.mimeType || item.type || '',
  };
}

/**
 * Split an application into the storable payload (no large data URLs) and
 * the list of files the server must upload to Google Drive. Existing Drive
 * links/IDs from a previous sync round-trip are preserved untouched.
 */
export function splitApplicationAttachments(app) {
  const application = clone(app) || {};
  const files = [];
  const certificateLinks = [];

  if (Array.isArray(application.certificateLinks)) {
    application.certificateLinks.forEach((item) => {
      const link = asLink(item);
      if (link) certificateLinks.push(link);
    });
  }

  const rawCertificates = Array.isArray(application.certificates) ? application.certificates : [];
  rawCertificates.forEach((item, index) => {
    const link = asLink(item, `certificate-${index + 1}`);
    const dataBase64 = item?.dataBase64 || item?.base64 || '';
    const dataUrl = item?.dataUrl || item?.data || '';
    if (dataBase64 || (typeof dataUrl === 'string' && dataUrl.startsWith('data:'))) {
      const parsed = dataUrlParts(dataUrl) || {};
      files.push({
        kind: 'certificate',
        name: item.name || item.fileName || `certificate-${index + 1}`,
        mimeType: item.mimeType || item.type || parsed.mimeType || 'application/octet-stream',
        dataBase64: dataBase64 || parsed.dataBase64 || '',
        size: item.size || 0,
      });
    } else if (link) {
      certificateLinks.push(link);
    }
  });

  let photoLink = asLink(application.photoLink)?.url || application.photoLink || '';
  const photoId = application.photoId || application.photoFileId || '';
  if (typeof application.photo === 'string' && application.photo.startsWith('data:')) {
    const parsed = dataUrlParts(application.photo) || {};
    files.push({
      kind: 'passport',
      name: `${application.ref || application.formNumber || 'application'}-passport.jpg`,
      mimeType: parsed.mimeType || 'image/jpeg',
      dataBase64: parsed.dataBase64 || '',
      size: 0,
    });
    application.photo = '';
  } else if (!photoLink && typeof application.photo === 'string' && /^https?:\/\//i.test(application.photo)) {
    photoLink = application.photo;
  }

  application.photoLink = photoLink;
  if (photoId && !application.photoId) application.photoId = photoId;
  application.certificateLinks = certificateLinks;
  // The storable copy carries links/metadata only — never base64 payloads.
  application.certificates = certificateLinks;

  return { application, files, certificateLinks, photoLink };
}

/**
 * Normalize a locally submitted application for persistence: lowercase
 * emails everywhere, derive the AMCS display ID, and separate Drive files.
 */
export function normalizeApplicationForSync(app) {
  const source = clone(app) || {};
  if (source.applicant && typeof source.applicant === 'object') {
    source.applicant.email = normalizeEmail(source.applicant.email);
  }
  if (source.guardian && typeof source.guardian === 'object') {
    source.guardian.email = normalizeEmail(source.guardian.email);
  }
  const ref = source.ref || source.formNumber || '';
  const displayId = displayIdForRef(ref);
  const { application, files, certificateLinks, photoLink } = splitApplicationAttachments(source);
  application.displayId = displayId;
  application.display_id = displayId;
  application.emailNormalized = primaryEmail(application);
  return { application, files, certificateLinks, photoLink, displayId, emailNormalized: application.emailNormalized };
}

/** Build the exact operation posted (and queued offline) for a submission. */
export function buildApplicationOperation(app, options = {}) {
  const submittedAt = options.submittedAt || app?.submittedAt || new Date().toISOString();
  const { application, files, displayId, emailNormalized } = normalizeApplicationForSync(app);
  const ref = application.ref || application.formNumber || '';
  const operationId = options.operationId
    || ['submit-application', sanitizePart(ref || displayId), sanitizePart(submittedAt)].join('-');
  return {
    action: 'submitApplication',
    operationId,
    submittedAt,
    ref,
    displayId,
    emailNormalized,
    application,
    files,
  };
}

/* ------------------------------------------------------------------ */
/* Result records                                                      */
/* ------------------------------------------------------------------ */

export const RELEASE_STATUSES = ['DRAFT', 'RELEASED'];

export function normalizeReleaseStatus(value, fallback = 'DRAFT') {
  const status = String(value ?? '').trim().toUpperCase();
  return RELEASE_STATUSES.includes(status) ? status : fallback;
}

function pick(obj, ...keys) {
  for (const key of keys) {
    if (obj && obj[key] !== undefined && obj[key] !== null && obj[key] !== '') return obj[key];
  }
  return '';
}

/**
 * Normalize a report record from any source (demo data, the admin editor,
 * or a Sheets row) into the shape reportHTML() renders, plus sync metadata.
 * Unknown records default to DRAFT so the release gate fails closed.
 */
export function normalizeResultRecord(input) {
  const r = input || {};
  const islamiyya = r.islamiyya || {};
  const studentId = pick(r, 'id', 'studentId', 'student_id', 'displayId', 'display_id');
  const studentRef = pick(r, 'ref', 'studentRef', 'student_ref') || studentId;
  const email = normalizeEmail(pick(r,
    'email', 'emailNormalized', 'email_normalized', 'applicantEmail', 'studentEmail',
    'applicant.email'));
  const releasedAt = pick(r, 'releasedAt', 'released_at');
  const releaseStatus = normalizeReleaseStatus(
    pick(r, 'releaseStatus', 'release_status', 'status'),
    releasedAt ? 'RELEASED' : 'DRAFT',
  );
  const record = {
    id: studentId || displayIdForRef(studentRef),
    ref: studentRef || studentId,
    displayId: displayIdForRef(studentId || studentRef),
    name: pick(r, 'name', 'studentName', 'student_name') || '—',
    email,
    klass: pick(r, 'klass', 'class', 'className', 'Klass') || '',
    term: pick(r, 'term', 'Term') || '',
    session: pick(r, 'session', 'Session') || '',
    noInClass: pick(r, 'noInClass', 'no_in_class', 'NoInClass'),
    position: pick(r, 'position', 'Position'),
    general: normalizeScores(r.general || r.generalScores || r.general_scores_json || r.generalScoresJson),
    islamiyya: {
      klass: pick(islamiyya, 'klass', 'class', 'className') || pick(r, 'islamiyyaKlass', 'islamiyya_klass') || '',
      noInClass: pick(islamiyya, 'noInClass', 'no_in_class') ?? pick(r, 'islamiyyaNoInClass', 'islamiyya_no_in_class'),
      position: pick(islamiyya, 'position') ?? pick(r, 'islamiyyaPosition', 'islamiyya_position'),
      scores: normalizeScores(islamiyya.scores || r.islamiyyaScores || r.islamiyya_scores_json || r.islamiyyaScoresJson),
    },
    classComment: pick(r, 'classComment', 'class_comment') || '',
    headComment: pick(r, 'headComment', 'head_comment') || '',
    nextTerm: pick(r, 'nextTerm', 'next_term') || '',
    date: pick(r, 'date', 'reportDate', 'report_date') || '',
    lookupPin: pick(r, 'lookupPin', 'lookup_pin', 'pin') || '',
    releaseStatus,
    release_status: releaseStatus,
    releasedAt: releaseStatus === 'RELEASED' ? (releasedAt || '') : '',
    released_at: releaseStatus === 'RELEASED' ? (releasedAt || '') : '',
    releasedBy: releaseStatus === 'RELEASED' ? (pick(r, 'releasedBy', 'released_by') || '') : '',
    released_by: releaseStatus === 'RELEASED' ? (pick(r, 'releasedBy', 'released_by') || '') : '',
    updatedAt: pick(r, 'updatedAt', 'updated_at') || '',
    updatedBy: pick(r, 'updatedBy', 'updated_by') || '',
  };
  // JSON strings arriving from a sheet row are decoded by callers; tolerate
  // them here too so a raw row can be normalized without preprocessing.
  return record;
}

export function decodeMaybeJson(value) {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) return value;
  try { return JSON.parse(trimmed); } catch (_) { return value; }
}

/** Build the saveResult operation sent to (or queued for) the server. */
export function buildResultOperation(result, options = {}) {
  const record = normalizeResultRecord({
    ...(clone(result) || {}),
    general: normalizeScores(result?.general || result?.generalScores),
    islamiyya: {
      ...(result?.islamiyya || {}),
      scores: normalizeScores(result?.islamiyya?.scores || result?.islamiyyaScores),
    },
  });
  const operationId = options.operationId || [
    'save-result',
    sanitizePart(record.displayId || record.id),
    sanitizePart(record.term),
    sanitizePart(record.session),
    sanitizePart(options.now || new Date().toISOString()),
  ].join('-');
  return {
    action: 'saveResult',
    operationId,
    result: {
      ...record,
      lookupPin: options.lookupPin ?? record.lookupPin ?? '',
    },
    releaseStatus: record.releaseStatus,
  };
}

/** Build a release / revoke operation for one result or a class+term set. */
export function buildReleaseOperation(target, releaseStatus, options = {}) {
  const status = normalizeReleaseStatus(releaseStatus, 'RELEASED');
  const now = options.now || new Date().toISOString();
  const operationId = options.operationId || [
    status === 'RELEASED' ? 'release' : 'unrelease',
    sanitizePart(target?.displayId || target?.id || target?.ref || `${target?.klass || ''}-${target?.term || ''}-${target?.session || ''}`),
    sanitizePart(now),
  ].join('-');
  if (target?.id || target?.ref || target?.displayId || target?.studentId) {
    return {
      action: 'setRelease',
      operationId,
      studentId: target.displayId || target.id || target.studentId || '',
      ref: target.ref || target.studentRef || '',
      term: target.term || '',
      session: target.session || '',
      releaseStatus: status,
    };
  }
  return {
    action: 'setReleaseBulk',
    operationId,
    filter: {
      klass: target?.klass || target?.class || '',
      term: target?.term || '',
      session: target?.session || '',
    },
    releaseStatus: status,
  };
}

/* ------------------------------------------------------------------ */
/* Parent / student release gating                                     */
/* ------------------------------------------------------------------ */

function sameText(a, b) {
  return String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
}

/**
 * Decide whether a lookup may reveal a report sheet.
 *
 * The identifiers (Student/Admission ID or normalized email) and the
 * requested class/term/session must match the record, and the parent PIN
 * must match when one is set. Only then does the release gate apply:
 * anything other than release_status === "RELEASED" stays hidden behind
 * the "Results not yet released" state. The server performs the same
 * checks authoritatively (with a hashed PIN); this pure version covers
 * demo/local records and is unit-tested.
 */
export function evaluateReportAccess(result, lookup = {}) {
  const record = normalizeResultRecord(result);
  const denied = (reason, message = 'No matching released result could be verified.') =>
    ({ allowed: false, status: 'denied', reason, message, record });
  const notReleased = {
    allowed: false,
    status: 'not_released',
    reason: 'not_released',
    message: 'Results not yet released',
    record,
  };

  const lookupId = lookup.studentId || lookup.id || lookup.ref || lookup.displayId || '';
  const lookupEmail = normalizeEmail(lookup.email);
  const idMatches = !!lookupId && (
    sameStudentId(lookupId, record.id)
    || sameStudentId(lookupId, record.ref)
    || sameStudentId(lookupId, record.displayId)
  );
  const emailMatches = !!lookupEmail && lookupEmail === record.email;
  if (!idMatches && !emailMatches) return denied('identifier_mismatch');

  if (lookup.klass && record.klass && !sameText(lookup.klass, record.klass)) return denied('class_mismatch');
  if (lookup.term && record.term && !sameText(lookup.term, record.term)) return denied('term_mismatch');
  if (lookup.session && record.session && !sameText(lookup.session, record.session)) return denied('session_mismatch');

  const pin = lookup.pin == null ? '' : String(lookup.pin).trim();
  if (record.lookupPin) {
    if (!pin || pin !== String(record.lookupPin)) return denied('pin_mismatch');
  } else if (!emailMatches) {
    // No PIN on file: a normalized-email match (with the session fields
    // above) is the verification. An ID alone is not enough.
    return denied('pin_required');
  }

  if (record.releaseStatus !== 'RELEASED') return notReleased;
  return { allowed: true, status: 'released', reason: 'released', message: '', record };
}
