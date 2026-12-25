/* Browser client for the Google Apps Script sync endpoint.
 *
 * Responsibilities:
 *  - persist every submission / result save / release action to an
 *    outbox in localStorage and flush it to the Apps Script web app;
 *  - retry queued operations (in order) whenever the browser is back
 *    online or the user taps Retry, so nothing is silently dropped;
 *  - hold the database-free admin session token issued by Apps Script
 *    (the server re-verifies it on every admin request);
 *  - render the floating save/sync status pill and keep any
 *    [data-sync-status] placeholders up to date.
 *
 * Local browser drafts stay in the legacy keys (amcohsat_*_v1); this
 * module only adds its own amrat_sheets_* keys.
 */
import {
  buildApplicationOperation,
  buildReleaseOperation,
  buildResultOperation,
  decodeMaybeJson,
  displayIdForRef,
  normalizeEmail,
  normalizeResultRecord,
  primaryEmail,
  sameStudentId,
  stableStringify,
} from './sync-core.js';

export {
  normalizeEmail,
  displayIdForRef,
  normalizeResultRecord,
  buildApplicationOperation,
  buildResultOperation,
  buildReleaseOperation,
  evaluateReportAccess,
} from './sync-core.js';

const OUTBOX_KEY = 'amrat_sheets_outbox_v1';
const SYNC_META_KEY = 'amrat_sheets_meta_v1';
const SESSION_KEY = 'amrat_admin_session_v1';
const LEGACY_APPS_KEY = 'amcohsat_applications_v1';
const ADMIN_ACTIONS = new Set([
  'listApplications', 'listResults', 'listAudit', 'saveResult',
  'setRelease', 'setReleaseBulk', 'deleteApplication',
]);

/* ------------------------------------------------------------------ */
/* Storage adapters (injectable for tests)                             */
/* ------------------------------------------------------------------ */

function safeStorage(candidate) {
  if (!candidate) return null;
  try {
    const probe = `${SYNC_META_KEY}:probe`;
    candidate.setItem(probe, '1');
    candidate.removeItem(probe);
    return candidate;
  } catch (_) {
    return null;
  }
}

export function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    dump: () => Object.fromEntries(map),
  };
}

function defaultLocalStorage() {
  try { return safeStorage(globalThis.localStorage); } catch (_) { return null; }
}

function defaultSessionStorage() {
  try { return safeStorage(globalThis.sessionStorage) || safeStorage(globalThis.localStorage); }
  catch (_) { return null; }
}

const resolveStorage = (options) =>
  options.storage || options.localStorage || defaultLocalStorage();

const resolveSessionStorage = (options) =>
  options.sessionStorage || defaultSessionStorage();

/* ------------------------------------------------------------------ */
/* Configuration                                                       */
/* ------------------------------------------------------------------ */

export function getSyncConfig(options = {}) {
  const injected = (typeof globalThis !== 'undefined' && globalThis.AMRAT_SYNC_CONFIG) || {};
  let envUrl = '';
  try { envUrl = import.meta.env?.VITE_GOOGLE_APPS_SCRIPT_URL || import.meta.env?.VITE_APPS_SCRIPT_URL || ''; }
  catch (_) { envUrl = ''; }
  const fetchImpl = options.fetchImpl || injected.fetchImpl
    || (typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null);
  return {
    endpoint: options.endpoint || injected.endpoint || envUrl || '',
    timeoutMs: options.timeoutMs || injected.timeoutMs || 20000,
    fetchImpl,
  };
}

const newOperationId = (prefix) => {
  const random = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${random}`;
};

/* ------------------------------------------------------------------ */
/* Status pub/sub + status pill UI                                     */
/* ------------------------------------------------------------------ */

const listeners = new Set();
let lastStatus = null;
let pillEls = null;
let pillInitialized = false;
let draftStatusTimer = null;

function describeStatus(status) {
  if (status.state === 'syncing') return 'Syncing to Google Sheets…';
  if (status.state === 'draft') return 'Draft saved on this device';
  // No Sheets endpoint deployed yet: never show setup/configuration wording
  // to visitors. Queued work reads as "Saved on this device", and an idle
  // dashboard/pill shows nothing at all (see paintStatus).
  if (!status.configured) return status.queued > 0 ? 'Saved on this device' : '';
  if (status.queued > 0) {
    return status.lastError
      ? `Sync failed — ${status.queued} waiting to sync`
      : `${status.queued} waiting to sync to Google Sheets`;
  }
  if (status.state === 'auth-required') return 'Admin sign-in required to sync';
  if (status.lastSyncAt) return `Synced to Google Sheets ✓`;
  return 'Google Sheets sync ready';
}

function paintStatus(status) {
  lastStatus = status;
  const message = status.message || describeStatus(status);
  try {
    document.querySelectorAll('[data-sync-status]').forEach((el) => { el.textContent = message; });
  } catch (_) {}
  if (pillEls) {
    pillEls.message.textContent = message;
    pillEls.root.dataset.state = status.state;
    pillEls.root.style.display = message ? '' : 'none';
    pillEls.retry.hidden = !(status.queued > 0 || status.lastError);
    pillEls.root.classList.toggle('sync-pill-error', !!status.lastError && status.queued > 0);
  }
  listeners.forEach((cb) => { try { cb({ ...status, message }); } catch (_) {} });
}

export function getSyncStatus(options = {}) {
  const { endpoint } = getSyncConfig(options);
  const queued = getOutbox(options).length;
  const meta = readMeta(options);
  return {
    configured: !!endpoint,
    endpoint,
    queued,
    lastSyncAt: meta.lastSyncAt || null,
    lastError: queued ? (getOutbox(options)[0]?.lastError || null) : null,
    state: queued ? 'queued' : 'idle',
    message: '',
  };
}

export function emitSyncStatus(overrides = {}, options = {}) {
  const base = getSyncStatus(options);
  paintStatus({ ...base, ...overrides });
  return lastStatus;
}

export function onSyncStatus(callback) {
  listeners.add(callback);
  if (lastStatus) { try { callback({ ...lastStatus }); } catch (_) {} }
  return () => listeners.delete(callback);
}

/** Called by the form modules after a local draft autosave succeeds. */
export function notifyDraftSaved() {
  emitSyncStatus({ state: 'draft', message: 'Draft saved on this device' });
  clearTimeout(draftStatusTimer);
  draftStatusTimer = setTimeout(() => emitSyncStatus(), 2600);
  try { document.dispatchEvent?.(new CustomEvent('amrat-draft-saved')); } catch (_) {}
}

function ensurePill() {
  if (pillEls || typeof document === 'undefined' || !document.body) return pillEls;
  let root = document.getElementById('syncStatusPill');
  if (!root) {
    root = document.createElement('div');
    root.id = 'syncStatusPill';
    root.className = 'sync-status-pill';
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    root.innerHTML = '<span data-sync-message>Google Sheets sync…</span>'
      + '<button type="button" data-sync-retry hidden>Retry</button>';
    document.body.appendChild(root);
  }
  pillEls = {
    root,
    message: root.querySelector('[data-sync-message]'),
    retry: root.querySelector('[data-sync-retry]'),
  };
  pillEls.retry?.addEventListener('click', () => { processOutbox().catch(() => {}); });
  return pillEls;
}

export function initSyncStatusUI(options = {}) {
  if (pillInitialized || typeof document === 'undefined') return;
  pillInitialized = true;
  ensurePill();
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => { processOutbox(options).catch(() => {}); });
  }
  emitSyncStatus({}, options);
}

/* ------------------------------------------------------------------ */
/* Outbox                                                              */
/* ------------------------------------------------------------------ */

function readMeta(options = {}) {
  const storage = resolveStorage(options);
  try { return JSON.parse(storage?.getItem(SYNC_META_KEY) || '{}') || {}; }
  catch (_) { return {}; }
}

function writeMeta(patch, options = {}) {
  const storage = resolveStorage(options);
  if (!storage) return;
  try { storage.setItem(SYNC_META_KEY, JSON.stringify({ ...readMeta(options), ...patch })); }
  catch (_) {}
}

export function getOutbox(options = {}) {
  const storage = resolveStorage(options);
  try {
    const parsed = JSON.parse(storage?.getItem(OUTBOX_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) { return []; }
}

function saveOutbox(items, options = {}) {
  const storage = resolveStorage(options);
  if (!storage) return false;
  try { storage.setItem(OUTBOX_KEY, JSON.stringify(items)); return true; }
  catch (_) { return false; }
}

/**
 * Add an operation to the persistent retry queue. De-duplicated by
 * operationId (retries of the same submit stay a single operation).
 */
export function enqueueOperation(operation, options = {}) {
  const item = {
    ...operation,
    operationId: operation.operationId || newOperationId('op'),
    queuedAt: operation.queuedAt || new Date().toISOString(),
    attempts: operation.attempts || 0,
    lastAttemptAt: operation.lastAttemptAt || null,
    lastError: operation.lastError || null,
  };
  const items = getOutbox(options);
  const existing = items.find((entry) => entry.operationId === item.operationId);
  if (existing) return existing;
  items.push(item);
  saveOutbox(items, options);
  emitSyncStatus({ queued: items.length, state: 'queued' }, options);
  return item;
}

export function removeQueuedOperation(operationId, options = {}) {
  const items = getOutbox(options).filter((entry) => entry.operationId !== operationId);
  saveOutbox(items, options);
  emitSyncStatus({ queued: items.length }, options);
  return items;
}

/* ------------------------------------------------------------------ */
/* Admin session (database-free; verified by Apps Script each call)    */
/* ------------------------------------------------------------------ */

export function getAdminSession(options = {}) {
  const storage = resolveSessionStorage(options);
  try {
    const session = JSON.parse(storage?.getItem(SESSION_KEY) || 'null');
    if (!session?.token) return null;
    if (session.expiresAt && Date.parse(session.expiresAt) < Date.now()) return null;
    return session;
  } catch (_) { return null; }
}

export function setAdminSession(session, options = {}) {
  const storage = resolveSessionStorage(options);
  if (!storage || !session) return null;
  const stored = {
    token: session.token || session.sessionToken || '',
    email: normalizeEmail(session.email || ''),
    expiresAt: session.expiresAt || session.expiry || null,
  };
  if (!stored.token) return null;
  try { storage.setItem(SESSION_KEY, JSON.stringify(stored)); } catch (_) {}
  return stored;
}

export function clearAdminSession(options = {}) {
  const storage = resolveSessionStorage(options);
  try { storage?.removeItem(SESSION_KEY); } catch (_) {}
  emitSyncStatus({}, options);
}

/* ------------------------------------------------------------------ */
/* HTTP transport                                                      */
/* ------------------------------------------------------------------ */

async function parseResponse(response) {
  if (!response) throw new Error('No response from sync endpoint.');
  const text = typeof response.text === 'function' ? await response.text() : '';
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch (_) { data = null; }
  }
  if (data == null && typeof response.json === 'function') {
    try { data = await response.json(); } catch (_) { data = null; }
  }
  const ok = response.ok !== false && (!data || data.ok !== false);
  if (!ok) {
    const message = data?.message || data?.error || `Sync endpoint returned ${response.status || 'an error'}.`;
    const error = new Error(message);
    error.code = data?.code || (response.status === 401 ? 'UNAUTHORIZED' : 'SYNC_FAILED');
    error.response = data;
    throw error;
  }
  return data || {};
}

export async function requestAction(action, payload = {}, options = {}) {
  const config = getSyncConfig(options);
  if (!config.endpoint) {
    const error = new Error('Google Sheets sync is not configured yet (VITE_GOOGLE_APPS_SCRIPT_URL).');
    error.code = 'NOT_CONFIGURED';
    throw error;
  }
  if (!config.fetchImpl) {
    const error = new Error('fetch is not available in this environment.');
    error.code = 'NO_FETCH';
    throw error;
  }
  const body = { action, ...payload };
  if (ADMIN_ACTIONS.has(action)) {
    const session = getAdminSession(options);
    if (session?.token) body.sessionToken = session.token;
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller && config.timeoutMs > 0
    ? setTimeout(() => controller.abort(), config.timeoutMs)
    : null;
  try {
    const response = await config.fetchImpl(config.endpoint, {
      method: 'POST',
      // text/plain keeps this a CORS "simple request" for Apps Script.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      redirect: 'follow',
      ...(controller ? { signal: controller.signal } : {}),
    });
    return await parseResponse(response);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Merge Drive links returned by the server back into the local record. */
export function mergeSyncedApplication(response, options = {}) {
  const ref = response?.ref || response?.application?.ref || '';
  const links = response?.photoLink || response?.certificateLinks || response?.files;
  if (!ref || !links) return null;
  const storage = resolveStorage(options);
  if (!storage) return null;
  try {
    const apps = JSON.parse(storage.getItem(LEGACY_APPS_KEY) || '[]');
    if (!Array.isArray(apps)) return null;
    const app = apps.find((entry) => entry.ref === ref || entry.formNumber === ref);
    if (!app) return null;
    if (response.photoLink) app.photoLink = response.photoLink;
    if (Array.isArray(response.certificateLinks) && response.certificateLinks.length) {
      app.certificateLinks = response.certificateLinks;
    } else if (Array.isArray(response.files) && response.files.length) {
      app.certificateLinks = response.files.filter((f) => f.kind === 'certificate');
      const passport = response.files.find((f) => f.kind === 'passport');
      if (passport?.url) app.photoLink = passport.url;
    }
    app.sheetSyncedAt = response.syncedAt || new Date().toISOString();
    storage.setItem(LEGACY_APPS_KEY, JSON.stringify(apps));
    try {
      document.dispatchEvent?.(new CustomEvent('amrat-application-synced', { detail: { ref, response, app } }));
    } catch (_) {}
    return app;
  } catch (_) { return null; }
}

let activeFlush = null;

export async function processOutbox(options = {}) {
  if (activeFlush) {
    // A flush is already running: wait for it, then flush again so items
    // enqueued mid-flight (or queued with other options) are not missed.
    const pending = activeFlush;
    await pending.then(() => {}, () => {});
    if (activeFlush === pending) activeFlush = null;
    return processOutbox(options);
  }
  const run = (async () => {
    const config = getSyncConfig(options);
    let items = getOutbox(options);
    if (!items.length) {
      emitSyncStatus({}, options);
      return { synced: 0, remaining: 0, configured: !!config.endpoint };
    }
    if (!config.endpoint) {
      emitSyncStatus({ state: 'not-configured', queued: items.length }, options);
      return { synced: 0, remaining: items.length, configured: false };
    }
    emitSyncStatus({ state: 'syncing', queued: items.length, message: 'Syncing to Google Sheets…' }, options);
    let synced = 0;
    {
      for (;;) {
        items = getOutbox(options); // re-read: new items may have arrived
        if (!items.length) break;
        const item = items[0];
        if (ADMIN_ACTIONS.has(item.action) && !getAdminSession(options)?.token) {
          item.lastError = 'Admin sign-in required';
          item.lastAttemptAt = new Date().toISOString();
          saveOutbox(items, options);
          emitSyncStatus({ state: 'auth-required', queued: items.length }, options);
          break;
        }
        try {
          const response = await requestAction(item.action, item, options);
          if (item.action === 'submitApplication') mergeSyncedApplication(response, options);
          const remaining = getOutbox(options).filter((entry) => entry.operationId !== item.operationId);
          saveOutbox(remaining, options);
          writeMeta({ lastSyncAt: new Date().toISOString() }, options);
          synced += 1;
          emitSyncStatus({ queued: remaining.length, state: remaining.length ? 'syncing' : 'idle' }, options);
        } catch (error) {
          const fresh = getOutbox(options).map((entry) => (entry.operationId === item.operationId
            ? {
              ...entry,
              attempts: (entry.attempts || 0) + 1,
              lastAttemptAt: new Date().toISOString(),
              lastError: error?.message || 'Sync failed',
            }
            : entry));
          saveOutbox(fresh, options);
          const failed = fresh.find((entry) => entry.operationId === item.operationId);
          const auth = error?.code === 'UNAUTHORIZED' || /sign.?in|unauthor|session/i.test(failed?.lastError || '');
          if (auth) clearAdminSession(options);
          emitSyncStatus({ state: auth ? 'auth-required' : 'queued', queued: fresh.length, lastError: failed?.lastError || null }, options);
          break; // preserve order; the failed item stays at the head
        }
      }
    }
    return { synced, remaining: getOutbox(options).length, configured: true };
  })();
  activeFlush = run;
  // The IIFE may have finished synchronously (empty queue) before the
  // assignment above; always clear via a post-assignment callback too.
  run.then(
    () => { if (activeFlush === run) activeFlush = null; },
    () => { if (activeFlush === run) activeFlush = null; },
  );
  return run;
}

/* ------------------------------------------------------------------ */
/* High-level queueing helpers used by the forms                       */
/* ------------------------------------------------------------------ */

export function queueApplication(app, options = {}) {
  const operation = buildApplicationOperation(app, options);
  const item = enqueueOperation(operation, options);
  const settled = processOutbox(options).catch(() => ({ synced: 0, remaining: getOutbox(options).length }));
  return { operation: item, displayId: operation.displayId, emailNormalized: operation.emailNormalized, settled };
}

export function queueResultSave(result, options = {}) {
  const operation = buildResultOperation(result, options);
  const item = enqueueOperation(operation, options);
  const settled = processOutbox(options).catch(() => ({ synced: 0, remaining: getOutbox(options).length }));
  return { operation: item, settled };
}

export function queueRelease(target, releaseStatus, options = {}) {
  const operation = buildReleaseOperation(target, releaseStatus, options);
  const item = enqueueOperation(operation, options);
  const settled = processOutbox(options).catch(() => ({ synced: 0, remaining: getOutbox(options).length }));
  return { operation: item, settled };
}

export function queueEnquiry(enquiry, options = {}) {
  const operation = enqueueOperation({
    action: 'submitEnquiry',
    operationId: newOperationId('enquiry'),
    submittedAt: new Date().toISOString(),
    enquiry: {
      ...enquiry,
      email: normalizeEmail(enquiry?.email || ''),
    },
  }, options);
  const settled = processOutbox(options).catch(() => ({ synced: 0, remaining: getOutbox(options).length }));
  return { operation, settled };
}

/* ------------------------------------------------------------------ */
/* Admin + parent API calls                                            */
/* ------------------------------------------------------------------ */

export async function loginAdmin(credentials, options = {}) {
  const response = await requestAction('adminLogin', {
    email: normalizeEmail(credentials?.email || ''),
    pin: credentials?.pin || '',
  }, options);
  const sessionData = response.session || response;
  const session = setAdminSession({
    token: sessionData.token || sessionData.sessionToken || response.sessionToken,
    email: sessionData.email || credentials?.email,
    expiresAt: sessionData.expiresAt || response.expiresAt,
  }, options);
  if (!session) throw new Error('The server did not return an admin session.');
  emitSyncStatus({}, options);
  processOutbox(options).catch(() => {});
  return { session, response };
}

export async function fetchApplications(options = {}) {
  const response = await requestAction('listApplications', {}, options);
  return Array.isArray(response.applications) ? response.applications : [];
}

export async function fetchResults(options = {}) {
  const response = await requestAction('listResults', {}, options);
  const rows = Array.isArray(response.results) ? response.results : [];
  return rows.map((row) => normalizeResultRecord({
    ...row,
    general: decodeMaybeJson(row.general ?? row.generalScores ?? row.general_scores_json),
    islamiyya: {
      ...(row.islamiyya || {}),
      scores: decodeMaybeJson(row.islamiyya?.scores ?? row.islamiyyaScores ?? row.islamiyya_scores_json),
    },
  }));
}

export async function fetchAudit(limit = 50, options = {}) {
  const response = await requestAction('listAudit', { limit }, options);
  return Array.isArray(response.audit) ? response.audit : [];
}

export async function lookupReport(lookup, options = {}) {
  return requestAction('lookupReport', {
    studentId: lookup.studentId || lookup.id || '',
    ref: lookup.ref || '',
    email: normalizeEmail(lookup.email || ''),
    pin: lookup.pin || '',
    klass: lookup.klass || lookup.class || '',
    term: lookup.term || '',
    session: lookup.session || '',
  }, options);
}

/* ------------------------------------------------------------------ */
/* Local result overlays (demo/offline preview of queued admin edits)  */
/* ------------------------------------------------------------------ */

export function applyQueuedResultOperations(records, options = {}) {
  const byKey = new Map();
  const keyOf = (r) => {
    const rec = normalizeResultRecord(r);
    return `${displayIdForRef(rec.id || rec.ref)}|${String(rec.term || '').toLowerCase()}|${String(rec.session || '').toLowerCase()}`;
  };
  (records || []).forEach((record) => byKey.set(keyOf(record), normalizeResultRecord(record)));
  getOutbox(options).forEach((item) => {
    if (item.action === 'saveResult' && item.result) {
      byKey.set(keyOf(item.result), normalizeResultRecord(item.result));
    } else if (item.action === 'setRelease') {
      byKey.forEach((record, key) => {
        const idHit = sameStudentId(item.studentId || item.ref, record.id) || sameStudentId(item.studentId || item.ref, record.ref);
        const termHit = !item.term || item.term === record.term;
        const sessionHit = !item.session || item.session === record.session;
        if (idHit && termHit && sessionHit) {
          const released = item.releaseStatus === 'RELEASED';
          record.releaseStatus = released ? 'RELEASED' : 'DRAFT';
          record.release_status = record.releaseStatus;
          record.releasedAt = released ? (record.releasedAt || new Date().toISOString()) : '';
          record.released_at = record.releasedAt;
          byKey.set(key, { ...record });
        }
      });
    } else if (item.action === 'setReleaseBulk' && item.filter) {
      byKey.forEach((record, key) => {
        const f = item.filter;
        const hit = (!f.klass || f.klass === record.klass) && (!f.term || f.term === record.term) && (!f.session || f.session === record.session);
        if (hit) {
          const released = item.releaseStatus === 'RELEASED';
          record.releaseStatus = released ? 'RELEASED' : 'DRAFT';
          record.release_status = record.releaseStatus;
          record.releasedAt = released ? (record.releasedAt || new Date().toISOString()) : '';
          record.released_at = record.releasedAt;
          byKey.set(key, { ...record });
        }
      });
    }
  });
  return [...byKey.values()];
}

/* ------------------------------------------------------------------ */
/* File attachments (browser)                                          */
/* ------------------------------------------------------------------ */

const MAX_CERT_BYTES = 5 * 1024 * 1024;

export function readFileAsAttachment(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const comma = dataUrl.indexOf(',');
      resolve({
        kind: 'certificate',
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size || 0,
        dataBase64: comma >= 0 ? dataUrl.slice(comma + 1) : '',
        dataUrl,
      });
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

/** Read up to `maxFiles` certificate files (PDF/image, 5 MB each). */
export async function readFilesAsAttachments(fileList, { maxFiles = 5, maxBytes = MAX_CERT_BYTES } = {}) {
  const files = [...(fileList || [])].slice(0, maxFiles);
  const attachments = [];
  for (const file of files) {
    if (file.size > maxBytes) throw new Error(`${file.name} is larger than 5 MB.`);
    attachments.push(await readFileAsAttachment(file));
  }
  return attachments;
}

/** Draft-safe copy: names/metadata only, never the (large) file bytes. */
export function attachmentMetadata(list = []) {
  return (list || []).map((item) => ({
    name: item.name || 'certificate',
    mimeType: item.mimeType || item.type || '',
    size: item.size || 0,
    url: item.url || '',
    id: item.id || '',
    hasData: !!(item.dataBase64 || item.dataUrl),
  }));
}

export { primaryEmail };
