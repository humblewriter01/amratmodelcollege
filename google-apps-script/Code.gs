/**
 * Amrat College — Google Apps Script backend (no SQL / NoSQL database).
 *
 * Storage:
 *   Spreadsheet tabs ..... students | results | audit_log
 *   Google Drive ......... passport photos + certificate uploads
 *   Script Properties .... SPREADSHEET_ID (optional if bound),
 *                          ADMIN_PIN_HASH, SESSION_SECRET,
 *                          ADMIN_EMAILS (optional), DRIVE_ROOT_FOLDER_ID
 *
 * Every mutating action appends a row to audit_log. Admin actions are
 * gated by a signed, expiring session token issued by adminLogin — the
 * token is re-verified here on every admin request. Parent lookups only
 * ever return a report sheet when release_status === 'RELEASED'.
 *
 * Run setupAmratSheets() once from the editor before deploying.
 */

var STUDENTS_SHEET = 'students';
var RESULTS_SHEET = 'results';
var AUDIT_SHEET = 'audit_log';

var STUDENT_HEADERS = [
  'ref', 'display_id', 'submitted_at', 'updated_at', 'status', 'category',
  'course', 'session', 'mode', 'student_name', 'email_normalized',
  'applicant_email', 'guardian_email', 'phone', 'gender', 'dob',
  'photo_link', 'photo_id', 'certificate_links_json', 'drive_folder_url',
  'documents_json', 'payload_json', 'sync_operation_id', 'deleted_at',
  'deleted_by',
];

var RESULT_HEADERS = [
  'result_id', 'student_ref', 'display_id', 'student_name', 'email_normalized',
  'lookup_pin_hash', 'klass', 'term', 'session', 'no_in_class', 'position',
  'general_scores_json', 'islamiyya_klass', 'islamiyya_no_in_class',
  'islamiyya_position', 'islamiyya_scores_json', 'general_total',
  'general_ca_total', 'general_exam_total', 'average', 'grade',
  'class_comment', 'head_comment', 'next_term', 'report_date',
  'release_status', 'released_at', 'released_by', 'updated_at',
  'updated_by', 'version',
];

var AUDIT_HEADERS = [
  'audit_id', 'timestamp', 'actor_email', 'actor_role', 'action',
  'entity_type', 'entity_id', 'operation_id', 'details_json', 'user_agent',
];

var ADMIN_ACTIONS = {
  listApplications: true,
  listResults: true,
  listAudit: true,
  saveResult: true,
  setRelease: true,
  setReleaseBulk: true,
  deleteApplication: true,
};

/* ------------------------------------------------------------------ */
/* Entry points                                                        */
/* ------------------------------------------------------------------ */

function doPost(e) {
  var payload = {};
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jsonResponse({ ok: false, code: 'BAD_JSON', message: 'Request body was not valid JSON.' });
  }
  return jsonResponse(handleAction(payload));
}

function doGet(e) {
  var params = (e && e.parameter) || {};
  if (params.action === 'ping') return jsonResponse(handleAction({ action: 'ping' }));
  return jsonResponse({ ok: true, service: 'amrat-college-sheets', message: 'Amrat College sync endpoint is running.' });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleAction(payload) {
  var action = String(payload.action || '');
  try {
    if (action === 'ping') return handlePing_();
    if (action === 'adminLogin') return handleAdminLogin_(payload);
    if (action === 'lookupReport') return handleLookupReport_(payload);
    if (action === 'submitApplication') {
      return withLock_(function () { return handleSubmitApplication_(payload); });
    }
    if (action === 'submitEnquiry') {
      return withLock_(function () { return handleSubmitEnquiry_(payload); });
    }
    if (ADMIN_ACTIONS[action]) {
      var admin = requireAdmin_(payload);
      return withLock_(function () { return dispatchAdmin_(action, payload, admin); });
    }
    return { ok: false, code: 'UNKNOWN_ACTION', message: 'Unknown action: ' + action };
  } catch (err) {
    Logger.log('amrat handleAction error: ' + err);
    var code = (err && err.code) || 'SERVER_ERROR';
    return { ok: false, code: code, message: String((err && err.message) || err) };
  }
}

function dispatchAdmin_(action, payload, admin) {
  switch (action) {
    case 'listApplications': return { ok: true, applications: listApplications_() };
    case 'listResults':
      return { ok: true, results: listRows_(RESULTS_SHEET, RESULT_HEADERS).map(rowToResult_) };
    case 'listAudit': return { ok: true, audit: listAudit_(payload.limit) };
    case 'saveResult': return saveResult_(payload, admin);
    case 'setRelease': return setRelease_(payload, admin, null);
    case 'setReleaseBulk': return setRelease_(payload, admin, payload.filter || {});
    case 'deleteApplication': return deleteApplication_(payload, admin);
    default: return { ok: false, code: 'UNKNOWN_ACTION', message: 'Unknown admin action.' };
  }
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function handlePing_() {
  var props = PropertiesService.getScriptProperties().getProperties();
  return {
    ok: true,
    service: 'amrat-college-sheets',
    configured: {
      spreadsheet: !!getSpreadsheetId_(),
      adminPin: !!(props.ADMIN_PIN_HASH || props.ADMIN_PIN),
      sessionSecret: !!(props.SESSION_SECRET || props.ADMIN_PIN_HASH || props.ADMIN_PIN),
    },
    timestamp: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Setup (run once from the Apps Script editor)                        */
/* ------------------------------------------------------------------ */

function setupAmratSheets() {
  var ss = getSpreadsheet_();
  ensureSheet_(ss, STUDENTS_SHEET, STUDENT_HEADERS);
  ensureSheet_(ss, RESULTS_SHEET, RESULT_HEADERS);
  ensureSheet_(ss, AUDIT_SHEET, AUDIT_HEADERS);
  var folder = getDriveRootFolder_();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('DRIVE_ROOT_FOLDER_ID')) props.setProperty('DRIVE_ROOT_FOLDER_ID', folder.getId());
  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    driveFolderId: folder.getId(),
    driveFolderUrl: 'https://drive.google.com/drive/folders/' + folder.getId(),
    sheets: [STUDENTS_SHEET, RESULTS_SHEET, AUDIT_SHEET],
  };
}

/** Editor helper: run this with your PIN to get the ADMIN_PIN_HASH value. */
function computePinHash(pin) {
  return hashValue_(String(pin || '').trim());
}

/* ------------------------------------------------------------------ */
/* Auth: database-free admin sessions                                  */
/* ------------------------------------------------------------------ */

function handleAdminLogin_(payload) {
  var email = normalizeEmail_(payload.email);
  var pin = String(payload.pin || '').trim();
  var props = PropertiesService.getScriptProperties();
  var emailsRaw = String(props.getProperty('ADMIN_EMAILS') || '');
  var allowed = emailsRaw.split(',').map(normalizeEmail_).filter(Boolean);
  var pinOk = false;
  var expectedHash = props.getProperty('ADMIN_PIN_HASH') || '';
  if (expectedHash) pinOk = !!pin && hashValue_(pin) === String(expectedHash).trim().toLowerCase();
  else if (props.getProperty('ADMIN_PIN')) pinOk = pin === String(props.getProperty('ADMIN_PIN')).trim();

  var authorized = pinOk && email && (allowed.length === 0 || allowed.indexOf(email) >= 0);
  appendAuditSafe_({
    actorEmail: email || 'unknown', actorRole: 'admin',
    action: authorized ? 'admin_login' : 'admin_login_failed',
    entityType: 'session', entityId: email, operationId: payload.operationId || '',
    details: {}, userAgent: payload.userAgent || '',
  });
  if (!authorized) {
    return { ok: false, code: 'UNAUTHORIZED', message: 'Invalid admin email or PIN.' };
  }
  var session = createSessionToken_(email);
  return {
    ok: true,
    session: { token: session.token, email: email, expiresAt: session.expiresAt },
    expiresAt: session.expiresAt,
  };
}

function sessionSecret_() {
  var props = PropertiesService.getScriptProperties();
  return props.getProperty('SESSION_SECRET')
    || props.getProperty('ADMIN_PIN_HASH')
    || props.getProperty('ADMIN_PIN')
    || '';
}

function createSessionToken_(email) {
  var secret = sessionSecret_();
  if (!secret) fail_('SESSION_NOT_CONFIGURED', 'SESSION_SECRET (or ADMIN_PIN_HASH) is not set in Script Properties.');
  var expiresMs = Date.now() + 8 * 60 * 60 * 1000;
  var expiresAt = new Date(expiresMs).toISOString();
  var encodedEmail = Utilities.base64Encode(String(email));
  // Epoch millis (not an ISO string) so the token stays exactly 3 dot parts.
  var signature = hmacHex_(secret, encodedEmail + '.' + expiresMs);
  return { token: encodedEmail + '.' + expiresMs + '.' + signature, expiresAt: expiresAt };
}

function requireAdmin_(payload) {
  var token = String(payload.sessionToken || '');
  var parts = token.split('.');
  if (parts.length !== 3) fail_('UNAUTHORIZED', 'Admin sign-in required.');
  var secret = sessionSecret_();
  if (!secret) fail_('UNAUTHORIZED', 'Admin session is not configured on the server.');
  var expected = hmacHex_(secret, parts[0] + '.' + parts[1]);
  if (!timingSafeEqual_(expected, parts[2])) fail_('UNAUTHORIZED', 'Admin session is invalid or expired.');
  if (!/^\d+$/.test(parts[1]) || parseInt(parts[1], 10) < Date.now()) fail_('UNAUTHORIZED', 'Admin session expired — please sign in again.');
  var email = normalizeEmail_(Utilities.newBlob(Utilities.base64Decode(parts[0])).getDataAsString());
  if (!email) fail_('UNAUTHORIZED', 'Admin session is invalid.');
  return { email: email, role: 'admin' };
}

function timingSafeEqual_(a, b) {
  var left = String(a || '');
  var right = String(b || '');
  if (left.length !== right.length) return false;
  var diff = 0;
  for (var i = 0; i < left.length; i += 1) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

/* ------------------------------------------------------------------ */
/* Applications (students sheet + Drive uploads)                       */
/* ------------------------------------------------------------------ */

function handleSubmitApplication_(payload) {
  var operationId = String(payload.operationId || '');
  var application = payload.application || payload.payload || {};
  var ref = String(application.ref || application.formNumber || payload.ref || '').trim();
  if (!ref) fail_('VALIDATION', 'Application reference is required.');
  application.ref = ref;
  if (application.applicant) application.applicant.email = normalizeEmail_(application.applicant.email);
  if (application.guardian) application.guardian.email = normalizeEmail_(application.guardian.email);
  var displayId = displayIdForRef_(application.displayId || application.display_id || ref);
  application.displayId = displayId;
  application.display_id = displayId;
  var email = normalizeEmail_(payload.emailNormalized || application.emailNormalized || primaryEmail_(application));
  application.emailNormalized = email;
  var submittedAt = payload.submittedAt || application.submittedAt || new Date().toISOString();

  var existing = operationId
    ? findRowBy_(STUDENTS_SHEET, STUDENT_HEADERS, 'sync_operation_id', operationId)
    : null;
  if (!existing) {
    var byRef = findRowBy_(STUDENTS_SHEET, STUDENT_HEADERS, 'ref', ref);
    if (byRef && String(byRef.sync_operation_id || '') === String(operationId || '')) existing = byRef;
  }
  if (existing) {
    return {
      ok: true, duplicate: true, ref: ref, displayId: displayId,
      photoLink: existing.photo_link || '', certificateLinks: parseJsonSafe_(existing.certificate_links_json, []),
      syncedAt: existing.updated_at || submittedAt,
    };
  }

  var folder = getOrCreateStudentFolder_(ref, displayId, application.applicant && application.applicant.fullname);
  var files = Array.isArray(payload.files) ? payload.files : [];
  var uploaded = [];
  files.forEach(function (file) {
    var saved = saveFileToDrive_(folder, ref, operationId, file);
    if (saved) uploaded.push(saved);
  });
  var photo = firstOfKind_(uploaded, 'passport');
  var certificates = uploaded.filter(function (f) { return f.kind !== 'passport'; });
  var priorLinks = Array.isArray(application.certificateLinks) ? application.certificateLinks : [];
  certificates = certificates.concat(priorLinks.filter(function (link) {
    return link && (link.url || link.id);
  }));

  application.photoLink = (photo && photo.url) || application.photoLink || '';
  application.photoId = (photo && photo.id) || application.photoId || '';
  application.certificateLinks = certificates;
  application.certificates = certificates;
  if (typeof application.photo === 'string' && application.photo.indexOf('data:') === 0) application.photo = '';

  var now = new Date().toISOString();
  var row = {
    ref: ref,
    display_id: displayId,
    submitted_at: submittedAt,
    updated_at: now,
    status: 'SUBMITTED',
    category: application.category || '',
    course: application.course || '',
    session: application.session || '',
    mode: application.mode || '',
    student_name: (application.applicant && application.applicant.fullname) || '',
    email_normalized: email,
    applicant_email: normalizeEmail_(application.applicant && application.applicant.email),
    guardian_email: normalizeEmail_(application.guardian && application.guardian.email),
    phone: (application.applicant && application.applicant.phone) || '',
    gender: (application.applicant && application.applicant.gender) || '',
    dob: (application.applicant && application.applicant.dob) || '',
    photo_link: application.photoLink || '',
    photo_id: application.photoId || '',
    certificate_links_json: JSON.stringify(certificates),
    drive_folder_url: folder.getUrl(),
    documents_json: JSON.stringify(uploaded),
    payload_json: JSON.stringify(application),
    sync_operation_id: operationId,
    deleted_at: '',
    deleted_by: '',
  };
  upsertRow_(STUDENTS_SHEET, STUDENT_HEADERS, ['sync_operation_id', 'ref'], row, operationId ? 'sync_operation_id' : 'ref', operationId || ref);

  appendAuditSafe_({
    actorEmail: email || 'applicant', actorRole: 'applicant',
    action: 'application_created', entityType: 'student', entityId: ref,
    operationId: operationId,
    details: {
      displayId: displayId, emailNormalized: email,
      files: uploaded.map(function (f) { return { kind: f.kind, name: f.name, id: f.id, url: f.url }; }),
      driveFolderUrl: folder.getUrl(),
    },
    userAgent: payload.userAgent || '',
  });
  if (uploaded.length) {
    appendAuditSafe_({
      actorEmail: email || 'applicant', actorRole: 'applicant',
      action: 'documents_uploaded', entityType: 'student', entityId: ref,
      operationId: operationId,
      details: { files: uploaded.map(function (f) { return { kind: f.kind, name: f.name, id: f.id, url: f.url }; }) },
      userAgent: payload.userAgent || '',
    });
  }
  return {
    ok: true, ref: ref, displayId: displayId, emailNormalized: email,
    photoLink: application.photoLink || '', certificateLinks: certificates,
    driveFolderUrl: folder.getUrl(), syncedAt: now,
  };
}

function handleSubmitEnquiry_(payload) {
  var enquiry = payload.enquiry || {};
  var auditId = appendAudit_({
    actorEmail: normalizeEmail_(enquiry.email) || String(enquiry.phone || 'website visitor'),
    actorRole: 'public',
    action: 'enquiry_created', entityType: 'enquiry',
    entityId: String(enquiry.operationId || payload.operationId || ''),
    operationId: String(payload.operationId || ''),
    details: {
      name: enquiry.name || '', phone: enquiry.phone || '',
      topic: enquiry.topic || '', message: enquiry.msg || enquiry.message || '',
      at: enquiry.at || payload.submittedAt || new Date().toISOString(),
    },
    userAgent: payload.userAgent || '',
  });
  return { ok: true, auditId: auditId, syncedAt: new Date().toISOString() };
}

function listApplications_() {
  return listRows_(STUDENTS_SHEET, STUDENT_HEADERS)
    .filter(function (row) { return row.status !== 'DELETED'; })
    .map(function (row) {
      var application = parseJsonSafe_(row.payload_json, {});
      if (typeof application.photo === 'string' && application.photo.indexOf('data:') === 0) application.photo = '';
      application.ref = row.ref;
      application.displayId = row.display_id;
      application.photoLink = row.photo_link || application.photoLink || '';
      application.certificateLinks = parseJsonSafe_(row.certificate_links_json, application.certificateLinks || []);
      application.driveFolderUrl = row.drive_folder_url || '';
      application.documents = parseJsonSafe_(row.documents_json, []);
      application.submittedAt = row.submitted_at || application.submittedAt;
      return {
        ref: row.ref,
        displayId: row.display_id,
        emailNormalized: row.email_normalized,
        status: row.status,
        submittedAt: row.submitted_at,
        updatedAt: row.updated_at,
        driveFolderUrl: row.drive_folder_url,
        photoLink: row.photo_link,
        certificateLinks: parseJsonSafe_(row.certificate_links_json, []),
        application: application,
      };
    })
    .reverse();
}

function deleteApplication_(payload, admin) {
  var ref = String(payload.ref || payload.studentId || '').trim();
  var row = findStudentRow_(ref);
  if (!row) fail_('NOT_FOUND', 'Application not found.');
  var now = new Date().toISOString();
  row.status = 'DELETED';
  row.deleted_at = now;
  row.deleted_by = admin.email;
  row.updated_at = now;
  updateRow_(STUDENTS_SHEET, STUDENT_HEADERS, row);
  appendAuditSafe_({
    actorEmail: admin.email, actorRole: 'admin', action: 'application_deleted',
    entityType: 'student', entityId: row.ref, operationId: payload.operationId || '',
    details: { displayId: row.display_id }, userAgent: payload.userAgent || '',
  });
  return { ok: true, ref: row.ref, syncedAt: now };
}

/* ------------------------------------------------------------------ */
/* Results (results sheet)                                             */
/* ------------------------------------------------------------------ */

function saveResult_(payload, admin) {
  var input = payload.result || payload;
  var now = new Date().toISOString();
  var studentId = firstNonEmpty_(input.id, input.studentId, input.student_id, input.displayId, input.display_id);
  var studentRef = firstNonEmpty_(input.ref, input.studentRef, input.student_ref, studentId);
  var displayId = displayIdForRef_(firstNonEmpty_(input.displayId, input.display_id, studentId, studentRef));
  var term = String(firstNonEmpty_(input.term, 'First Term'));
  var session = String(firstNonEmpty_(input.session, '2025/2026'));
  var klass = String(firstNonEmpty_(input.klass, input.class, input.className, ''));

  var existing = findResultRow_(studentRef || studentId, term, session);
  if (!existing && studentId) existing = findResultRow_(studentId, term, session);

  var studentRow = findStudentRow_(studentRef || studentId);
  var email = normalizeEmail_(firstNonEmpty_(
    input.email, input.emailNormalized, input.email_normalized,
    existing && existing.email_normalized,
    studentRow && studentRow.email_normalized));
  var name = firstNonEmpty_(
    input.name, input.studentName, input.student_name,
    existing && existing.student_name,
    studentRow && studentRow.student_name) || '—';

  var generalScores = normalizeScores_(firstNonEmpty_(input.general, input.generalScores, input.general_scores_json) || []);
  var islamiyya = input.islamiyya || {};
  var islamiyyaScores = normalizeScores_(firstNonEmpty_(
    islamiyya.scores, input.islamiyyaScores, input.islamiyya_scores_json) || []);
  var totals = computeTotals_(generalScores);
  var status = normalizeReleaseStatus_(firstNonEmpty_(input.releaseStatus, input.release_status, existing && existing.release_status), 'DRAFT');
  var previouslyReleased = !!existing && String(existing.release_status || '').toUpperCase() === 'RELEASED';
  var releasedAt = firstNonEmpty_(input.releasedAt, input.released_at, existing && existing.released_at);
  var releasedBy = firstNonEmpty_(input.releasedBy, input.released_by, existing && existing.released_by);
  if (status === 'RELEASED' && (!previouslyReleased || !releasedAt)) {
    releasedAt = now;
    releasedBy = admin.email;
  }
  if (status !== 'RELEASED') { releasedAt = ''; releasedBy = ''; }

  var pinHash = existing ? String(existing.lookup_pin_hash || '') : '';
  var suppliedPin = String(firstNonEmpty_(input.lookupPin, input.lookup_pin, input.pin, payload.lookupPin) || '').trim();
  if (suppliedPin) pinHash = hashValue_(suppliedPin);

  var row = {
    result_id: firstNonEmpty_(existing && existing.result_id, input.resultId, input.result_id,
      makeResultId_(displayId, term, session)),
    student_ref: studentRef || displayId,
    display_id: displayId,
    student_name: name,
    email_normalized: email,
    lookup_pin_hash: pinHash,
    klass: klass || (existing && existing.klass) || '',
    term: term,
    session: session,
    no_in_class: firstNonEmpty_(input.noInClass, input.no_in_class, existing && existing.no_in_class, ''),
    position: firstNonEmpty_(input.position, existing && existing.position, ''),
    general_scores_json: JSON.stringify(generalScores),
    islamiyya_klass: firstNonEmpty_(islamiyya.klass, islamiyya.class, input.islamiyyaKlass, input.islamiyya_klass, existing && existing.islamiyya_klass, klass),
    islamiyya_no_in_class: firstNonEmpty_(islamiyya.noInClass, islamiyya.no_in_class, input.islamiyyaNoInClass, existing && existing.islamiyya_no_in_class, ''),
    islamiyya_position: firstNonEmpty_(islamiyya.position, input.islamiyyaPosition, existing && existing.islamiyya_position, ''),
    islamiyya_scores_json: JSON.stringify(islamiyyaScores),
    general_total: totals.total,
    general_ca_total: totals.ca,
    general_exam_total: totals.exam,
    average: totals.average,
    grade: totals.grade,
    class_comment: firstNonEmpty_(input.classComment, input.class_comment, existing && existing.class_comment, ''),
    head_comment: firstNonEmpty_(input.headComment, input.head_comment, existing && existing.head_comment, ''),
    next_term: firstNonEmpty_(input.nextTerm, input.next_term, existing && existing.next_term, ''),
    report_date: firstNonEmpty_(input.date, input.reportDate, input.report_date, existing && existing.report_date, ''),
    release_status: status,
    released_at: releasedAt,
    released_by: releasedBy,
    updated_at: now,
    updated_by: admin.email,
    version: (parseInt(existing && existing.version, 10) || 0) + 1,
  };
  upsertResultRow_(row);

  var action = 'result_updated';
  if (status === 'RELEASED' && !previouslyReleased) action = 'result_released';
  if (status !== 'RELEASED' && previouslyReleased) action = 'result_unreleased';
  appendAuditSafe_({
    actorEmail: admin.email, actorRole: 'admin', action: action,
    entityType: 'result', entityId: row.result_id,
    operationId: payload.operationId || '',
    details: {
      studentRef: row.student_ref, displayId: row.display_id,
      klass: row.klass, term: row.term, session: row.session,
      releaseStatus: status, version: row.version,
      lookupPinSet: !!pinHash, emailNormalized: email,
    },
    userAgent: payload.userAgent || '',
  });
  return { ok: true, result: rowToResult_(row), action: action, syncedAt: now };
}

function setRelease_(payload, admin, bulkFilter) {
  var status = normalizeReleaseStatus_(payload.releaseStatus, 'RELEASED');
  var now = new Date().toISOString();
  var rows = listRows_(RESULTS_SHEET, RESULT_HEADERS);
  var matches = rows.filter(function (row) {
    if (bulkFilter) {
      return (!bulkFilter.klass || sameText_(bulkFilter.klass, row.klass))
        && (!bulkFilter.term || sameText_(bulkFilter.term, row.term))
        && (!bulkFilter.session || sameText_(bulkFilter.session, row.session));
    }
    var idHit = sameStudentId_(payload.studentId || payload.ref || payload.displayId, row.display_id)
      || sameStudentId_(payload.studentId || payload.ref || payload.displayId, row.student_ref)
      || sameStudentId_(payload.studentId || payload.ref || payload.displayId, row.result_id);
    var termHit = !payload.term || sameText_(payload.term, row.term);
    var sessionHit = !payload.session || sameText_(payload.session, row.session);
    return idHit && termHit && sessionHit;
  });
  if (!matches.length) fail_('NOT_FOUND', 'No matching result found.');

  matches.forEach(function (row) {
    row.release_status = status;
    row.released_at = status === 'RELEASED' ? (row.released_at || now) : '';
    row.released_by = status === 'RELEASED' ? (row.released_by || admin.email) : '';
    row.updated_at = now;
    row.updated_by = admin.email;
    row.version = (parseInt(row.version, 10) || 0) + 1;
    updateRow_(RESULTS_SHEET, RESULT_HEADERS, row);
    appendAuditSafe_({
      actorEmail: admin.email, actorRole: 'admin',
      action: status === 'RELEASED' ? 'result_released' : 'result_unreleased',
      entityType: 'result', entityId: row.result_id,
      operationId: payload.operationId || '',
      details: {
        studentRef: row.student_ref, displayId: row.display_id, klass: row.klass,
        term: row.term, session: row.session, releaseStatus: status,
        releasedAt: row.released_at, releasedBy: row.released_by,
        bulk: !!bulkFilter,
      },
      userAgent: payload.userAgent || '',
    });
  });
  return { ok: true, releaseStatus: status, updated: matches.length, syncedAt: now };
}

/* ------------------------------------------------------------------ */
/* Parent / student lookup (release-gated)                             */
/* ------------------------------------------------------------------ */

function handleLookupReport_(payload) {
  var denied = { ok: false, code: 'DENIED', status: 'denied', message: 'No matching released result could be verified.' };
  var lookupId = String(firstNonEmpty_(payload.studentId, payload.id, payload.ref, payload.displayId) || '').trim();
  var email = normalizeEmail_(payload.email);
  if (!lookupId && !email) return denied;

  var rows = listRows_(RESULTS_SHEET, RESULT_HEADERS);
  var candidates = rows.filter(function (row) {
    var idHit = lookupId && (
      sameStudentId_(lookupId, row.display_id)
      || sameStudentId_(lookupId, row.student_ref)
      || sameStudentId_(lookupId, row.result_id));
    var emailHit = email && email === normalizeEmail_(row.email_normalized);
    return idHit || emailHit;
  });
  if (payload.term) candidates = candidates.filter(function (r) { return sameText_(payload.term, r.term); });
  if (payload.session) candidates = candidates.filter(function (r) { return sameText_(payload.session, r.session); });
  if (payload.klass) candidates = candidates.filter(function (r) { return sameText_(payload.klass, r.klass); });
  if (!candidates.length) return denied;

  var row = candidates[0];
  var pin = String(payload.pin || '').trim();
  var pinHash = String(row.lookup_pin_hash || '');
  var emailMatches = email && email === normalizeEmail_(row.email_normalized);
  var pinMatches = pinHash && pin && hashValue_(pin) === pinHash;
  var authorized = pinHash ? !!pinMatches : !!emailMatches;
  if (!authorized) return denied;

  if (String(row.release_status || '').toUpperCase() !== 'RELEASED') {
    return {
      ok: true, status: 'not_released', release_status: 'DRAFT',
      message: 'Results not yet released',
    };
  }
  return { ok: true, status: 'released', release_status: 'RELEASED', result: rowToResult_(row) };
}

function rowToResult_(row) {
  var general = normalizeScores_(parseJsonSafe_(row.general_scores_json, []));
  var islamiyyaScores = normalizeScores_(parseJsonSafe_(row.islamiyya_scores_json, []));
  var totals = computeTotals_(general);
  var status = normalizeReleaseStatus_(row.release_status, row.released_at ? 'RELEASED' : 'DRAFT');
  return {
    id: row.display_id || row.student_ref || row.result_id,
    ref: row.student_ref || '',
    displayId: row.display_id || '',
    resultId: row.result_id || '',
    name: row.student_name || '',
    email: row.email_normalized || '',
    klass: row.klass || '',
    term: row.term || '',
    session: row.session || '',
    noInClass: numericOrBlank_(row.no_in_class),
    position: numericOrBlank_(row.position),
    general: general,
    generalScores: general,
    islamiyya: {
      klass: row.islamiyya_klass || row.klass || '',
      noInClass: numericOrBlank_(row.islamiyya_no_in_class),
      position: numericOrBlank_(row.islamiyya_position),
      scores: islamiyyaScores,
    },
    islamiyyaScores: islamiyyaScores,
    classComment: row.class_comment || '',
    headComment: row.head_comment || '',
    nextTerm: row.next_term || '',
    date: row.report_date || '',
    totals: totals,
    releaseStatus: status,
    release_status: status,
    releasedAt: row.released_at || '',
    released_at: row.released_at || '',
    releasedBy: row.released_by || '',
    released_by: row.released_by || '',
    updatedAt: row.updated_at || '',
    updatedBy: row.updated_by || '',
    version: parseInt(row.version, 10) || 0,
  };
}

/* ------------------------------------------------------------------ */
/* Drive uploads                                                       */
/* ------------------------------------------------------------------ */

function getDriveRootFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('DRIVE_ROOT_FOLDER_ID') || '';
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* fall through */ }
  }
  var folders = DriveApp.getFoldersByName('Amrat College Applications');
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Amrat College Applications');
  props.setProperty('DRIVE_ROOT_FOLDER_ID', folder.getId());
  return folder;
}

function getOrCreateStudentFolder_(ref, displayId, studentName) {
  var root = getDriveRootFolder_();
  var folderName = sanitizeFilePart_(displayId || ref) + ' - ' + sanitizeFilePart_(studentName || ref);
  var existing = root.getFoldersByName(folderName);
  return existing.hasNext() ? existing.next() : root.createFolder(folderName);
}

function saveFileToDrive_(folder, ref, operationId, file) {
  if (!file) return null;
  var kind = String(file.kind || 'certificate');
  var dataBase64 = String(file.dataBase64 || file.base64 || '');
  var dataUrl = String(file.dataUrl || file.data || '');
  if (!dataBase64 && dataUrl.indexOf('data:') === 0) dataBase64 = String(dataUrl.split(',')[1] || '');
  if (!dataBase64) {
    var link = file.url || file.link || '';
    var id = file.id || file.fileId || '';
    return (link || id) ? { kind: kind, name: file.name || kind, id: id, url: link, mimeType: file.mimeType || '' } : null;
  }
  var safeName = sanitizeFilePart_(file.name || kind);
  var dedupeName = sanitizeFilePart_(ref) + '__' + sanitizeFilePart_(kind) + '__'
    + sanitizeFilePart_(String(operationId || '').slice(0, 8)) + '__' + safeName;
  var existingFiles = folder.getFilesByName(dedupeName);
  var driveFile = existingFiles.hasNext() ? existingFiles.next() : null;
  if (!driveFile) {
    var bytes = Utilities.base64Decode(dataBase64);
    var blob = Utilities.newBlob(bytes, String(file.mimeType || 'application/octet-stream'), dedupeName);
    driveFile = folder.createFile(blob);
  }
  return {
    kind: kind,
    name: String(file.name || dedupeName),
    id: driveFile.getId(),
    url: driveFile.getUrl(),
    mimeType: driveFile.getMimeType(),
  };
}

function firstOfKind_(files, kind) {
  for (var i = 0; i < files.length; i += 1) if (files[i].kind === kind) return files[i];
  return null;
}

/* ------------------------------------------------------------------ */
/* Sheet helpers                                                       */
/* ------------------------------------------------------------------ */

function getSpreadsheetId_() {
  var bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound.getId();
  return PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || '';
}

function getSpreadsheet_() {
  var bound = SpreadsheetApp.getActiveSpreadsheet();
  if (bound) return bound;
  var id = getSpreadsheetId_();
  if (!id) fail_('NOT_CONFIGURED', 'Set SPREADSHEET_ID in Script Properties or bind this script to the spreadsheet.');
  return SpreadsheetApp.openById(id);
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  var firstRow = sheet.getLastRow() > 0
    ? sheet.getRange(1, 1, 1, headers.length).getValues()[0]
    : [];
  var needsHeaders = firstRow.join('|') !== headers.join('|');
  if (needsHeaders && sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getSheet_(name, headers) {
  var ss = getSpreadsheet_();
  return ensureSheet_(ss, name, headers);
}

function listRows_(sheetName, headers) {
  var sheet = getSheet_(sheetName, headers);
  if (sheet.getLastRow() < 2) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues();
  return values.map(function (cells) {
    var row = {};
    headers.forEach(function (header, index) { row[header] = cells[index]; });
    row.__rowNumber = values.indexOf(cells) + 2;
    return row;
  });
}

function findRowBy_(sheetName, headers, field, value) {
  if (value === '' || value == null) return null;
  var rows = listRows_(sheetName, headers);
  for (var i = 0; i < rows.length; i += 1) {
    if (String(rows[i][field] || '') === String(value)) return rows[i];
  }
  return null;
}

function findStudentRow_(refOrId) {
  if (!refOrId) return null;
  var rows = listRows_(STUDENTS_SHEET, STUDENT_HEADERS);
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (String(row.ref || '') === String(refOrId)
      || sameStudentId_(refOrId, row.display_id)
      || sameStudentId_(refOrId, row.ref)) return row;
  }
  return null;
}

function findResultRow_(idOrRef, term, session) {
  if (!idOrRef) return null;
  var rows = listRows_(RESULTS_SHEET, RESULT_HEADERS);
  for (var i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    var idHit = String(row.student_ref || '') === String(idOrRef)
      || sameStudentId_(idOrRef, row.display_id)
      || sameStudentId_(idOrRef, row.student_ref)
      || sameStudentId_(idOrRef, row.result_id);
    var termHit = !term || sameText_(term, row.term);
    var sessionHit = !session || sameText_(session, row.session);
    if (idHit && termHit && sessionHit) return row;
  }
  return null;
}

function upsertRow_(sheetName, headers, candidateFields, row, keyField, keyValue) {
  var existing = null;
  var rows = listRows_(sheetName, headers);
  for (var i = 0; i < rows.length; i += 1) {
    for (var j = 0; j < candidateFields.length; j += 1) {
      if (String(rows[i][candidateFields[j]] || '') === String(keyValue)) { existing = rows[i]; break; }
    }
    if (existing) break;
  }
  if (existing) {
    Object.keys(row).forEach(function (k) { existing[k] = row[k]; });
    updateRow_(sheetName, headers, existing);
  } else {
    appendRow_(sheetName, headers, row);
  }
  return row;
}

function upsertResultRow_(row) {
  var existing = findResultRow_(row.student_ref, row.term, row.session)
    || findResultRow_(row.display_id, row.term, row.session)
    || findRowBy_(RESULTS_SHEET, RESULT_HEADERS, 'result_id', row.result_id);
  if (existing) {
    Object.keys(row).forEach(function (k) { existing[k] = row[k]; });
    updateRow_(RESULTS_SHEET, RESULT_HEADERS, existing);
    return existing;
  }
  appendRow_(RESULTS_SHEET, RESULT_HEADERS, row);
  return row;
}

function appendRow_(sheetName, headers, row) {
  var sheet = getSheet_(sheetName, headers);
  sheet.appendRow(headers.map(function (h) { return row[h] == null ? '' : row[h]; }));
}

function updateRow_(sheetName, headers, row) {
  if (!row.__rowNumber) {
    var keyFields = { students: 'ref', results: 'result_id', audit_log: 'audit_id' };
    var keyField = keyFields[sheetName] || headers[0];
    var found = findRowBy_(sheetName, headers, keyField, row[keyField]);
    if (!found) fail_('NOT_FOUND', 'Row to update was not found in ' + sheetName + '.');
    row.__rowNumber = found.__rowNumber;
  }
  var sheet = getSheet_(sheetName, headers);
  sheet.getRange(row.__rowNumber, 1, 1, headers.length)
    .setValues([headers.map(function (h) { return row[h] == null ? '' : row[h]; })]);
}

/* ------------------------------------------------------------------ */
/* Audit log                                                           */
/* ------------------------------------------------------------------ */

function appendAudit_(entry) {
  var auditId = 'aud-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
  var row = {
    audit_id: auditId,
    timestamp: new Date().toISOString(),
    actor_email: entry.actorEmail || '',
    actor_role: entry.actorRole || '',
    action: entry.action || '',
    entity_type: entry.entityType || '',
    entity_id: entry.entityId || '',
    operation_id: entry.operationId || '',
    details_json: JSON.stringify(entry.details || {}),
    user_agent: String(entry.userAgent || '').slice(0, 300),
  };
  appendRow_(AUDIT_SHEET, AUDIT_HEADERS, row);
  return auditId;
}

function appendAuditSafe_(entry) {
  try { appendAudit_(entry); } catch (err) { Logger.log('audit append failed: ' + err); }
}

function listAudit_(limit) {
  var max = Math.max(1, Math.min(500, parseInt(limit, 10) || 50));
  return listRows_(AUDIT_SHEET, AUDIT_HEADERS)
    .filter(function (r) { return r.action; })
    .map(function (row) {
      return {
        auditId: row.audit_id, timestamp: row.timestamp, actorEmail: row.actor_email,
        actorRole: row.actor_role, action: row.action, entityType: row.entity_type,
        entityId: row.entity_id, operationId: row.operation_id,
        details: parseJsonSafe_(row.details_json, {}), userAgent: row.user_agent,
      };
    })
    .reverse()
    .slice(0, max);
}

/* ------------------------------------------------------------------ */
/* Pure helpers (also exercised by the Node test-suite via parsing)    */
/* ------------------------------------------------------------------ */

function normalizeEmail_(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

function primaryEmail_(app) {
  return normalizeEmail_((app && app.applicant && app.applicant.email) || (app && app.email))
    || normalizeEmail_(app && app.guardian && app.guardian.email);
}

var REF_PATTERN_ = /^(AMCS|AMRAT|AMCOHSAT)\/(\d{4})\/([A-Za-z0-9-]+)$/i;

function parseRefParts_(value) {
  var match = REF_PATTERN_.exec(String(value == null ? '' : value).trim());
  return match ? { year: match[2], seq: match[3] } : null;
}

function displayIdForRef_(value) {
  var parts = parseRefParts_(value);
  return parts ? 'AMCS/' + parts.year + '/' + parts.seq : String(value == null ? '' : value).trim();
}

function canonicalRefKey_(value) {
  var parts = parseRefParts_(value);
  if (!parts) return String(value == null ? '' : value).trim().toUpperCase().replace(/\s+/g, '');
  var seq = /^\d+$/.test(parts.seq) ? String(parseInt(parts.seq, 10)) : parts.seq.toUpperCase();
  return 'AMCS/' + parts.year + '/' + seq;
}

function sameStudentId_(a, b) {
  if (!a || !b) return false;
  return canonicalRefKey_(a) === canonicalRefKey_(b);
}

function sameText_(a, b) {
  return String(a == null ? '' : a).trim().toLowerCase() === String(b == null ? '' : b).trim().toLowerCase();
}

function firstNonEmpty_() {
  for (var i = 0; i < arguments.length; i += 1) {
    var v = arguments[i];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return '';
}

function normalizeScores_(scores) {
  var list = typeof scores === 'string' ? parseJsonSafe_(scores, []) : scores;
  if (!Array.isArray(list)) return [];
  return list.map(function (s) {
    return {
      ca: numericOrBlank_((s && (s.ca != null ? s.ca : s.CA)) || ''),
      exam: numericOrBlank_((s && (s.exam != null ? s.exam : s.Exam)) || ''),
    };
  });
}

function computeTotals_(scores) {
  var ca = 0, exam = 0, total = 0;
  (scores || []).forEach(function (s) {
    if (s.ca !== '' && s.exam !== '') {
      ca += Number(s.ca);
      exam += Number(s.exam);
      total += Number(s.ca) + Number(s.exam);
    }
  });
  var average = scores && scores.length ? Math.round((total / scores.length) * 10) / 10 : 0;
  return { ca: ca, exam: exam, total: total, average: average, grade: gradeOf_(Math.round(average)).letter };
}

function gradeOf_(total) {
  if (total === '' || total == null || isNaN(total)) return { letter: '—', remark: '' };
  if (total >= 75) return { letter: 'A', remark: 'Excellent' };
  if (total >= 65) return { letter: 'B', remark: 'Very Good' };
  if (total >= 55) return { letter: 'C', remark: 'Good' };
  if (total >= 45) return { letter: 'D', remark: 'Credit' };
  if (total >= 40) return { letter: 'E', remark: 'Pass' };
  return { letter: 'F', remark: 'Fail' };
}

function normalizeReleaseStatus_(value, fallback) {
  var status = String(value == null ? '' : value).trim().toUpperCase();
  return (status === 'DRAFT' || status === 'RELEASED') ? status : (fallback || 'DRAFT');
}

function numericOrBlank_(value) {
  if (value === '' || value == null) return '';
  var n = Number(value);
  return isNaN(n) ? value : n;
}

function makeResultId_(displayId, term, session) {
  return [sanitizeFilePart_(displayId), sanitizeFilePart_(term), sanitizeFilePart_(session)]
    .filter(Boolean)
    .join('-');
}

function sanitizeFilePart_(value) {
  return String(value == null ? '' : value).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'record';
}

function parseJsonSafe_(value, fallback) {
  if (value == null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch (err) { return fallback; }
}

function hashValue_(value) {
  return bytesToHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value == null ? '' : value)));
}

function hmacHex_(key, value) {
  return bytesToHex_(Utilities.computeHmacSha256Signature(String(value), String(key)));
}

function bytesToHex_(bytes) {
  return bytes.map(function (b) {
    var hex = (b & 0xff).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function fail_(code, message) {
  var err = new Error(message);
  err.code = code;
  throw err;
}
