import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  enqueueOperation,
  getAdminSession,
  getOutbox,
  loginAdmin,
  lookupReport,
  memoryStorage,
  processOutbox,
  queueApplication,
  queueResultSave,
} from '../src/sheet-sync.js';

const ENDPOINT = 'https://script.google.com/macros/s/TEST/exec';

const jsonResponse = (data, ok = true, status = 200) => ({
  ok,
  status,
  text: async () => JSON.stringify(data),
  json: async () => data,
});

function makeHarness({ respond } = {}) {
  const storage = memoryStorage();
  const sessionStore = memoryStorage();
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    if (respond) return respond(body, calls.length);
    return jsonResponse({ ok: true });
  };
  return {
    storage,
    sessionStore,
    calls,
    options: { storage, sessionStorage: sessionStore, endpoint: ENDPOINT, fetchImpl },
  };
}

const sampleApp = () => ({
  ref: 'AMRAT/2026/0001',
  category: 'secondary',
  course: 'JSS 1',
  session: '2026/2027',
  submittedAt: '2026-12-25T10:00:00.000Z',
  applicant: { fullname: 'Amina Musa', email: '  Amina@Example.COM ' },
  guardian: { name: 'Musa Bello', email: 'MUSA@Example.COM' },
  schools: [], sittings: [],
});

test('queued submission is retried after a failure with the normalized payload intact', async () => {
  let attempts = 0;
  const h = makeHarness({
    respond: () => {
      attempts += 1;
      if (attempts === 1) return jsonResponse({ ok: false, message: 'Network down' }, false, 503);
      return jsonResponse({ ok: true, ref: 'AMRAT/2026/0001', syncedAt: '2026-12-25T10:01:00.000Z' });
    },
  });

  const { operation, settled } = queueApplication(sampleApp(), { ...h.options, operationId: 'op-retry' });
  assert.equal(operation.operationId, 'op-retry');
  await settled;

  // First flush failed: the operation is still queued, attempt recorded.
  let queued = getOutbox(h.options);
  assert.equal(queued.length, 1);
  assert.equal(queued[0].attempts, 1);
  assert.match(queued[0].lastError, /Network down/);

  const summary = await processOutbox(h.options);
  assert.equal(summary.synced, 1);
  assert.equal(summary.remaining, 0);
  assert.equal(getOutbox(h.options).length, 0);

  // Both attempts posted the same operation with normalized email + AMCS id.
  assert.equal(h.calls.length, 2);
  for (const call of h.calls) {
    assert.equal(call.body.action, 'submitApplication');
    assert.equal(call.body.operationId, 'op-retry');
    assert.equal(call.body.displayId, 'AMCS/2026/0001');
    assert.equal(call.body.emailNormalized, 'amina@example.com');
    assert.equal(call.body.application.applicant.email, 'amina@example.com');
    assert.equal(call.body.application.guardian.email, 'musa@example.com');
  }
});

test('without an endpoint operations stay queued (never silently dropped)', async () => {
  const storage = memoryStorage();
  const { operation, settled } = queueApplication(sampleApp(), { storage, endpoint: '' });
  const summary = await settled;
  assert.equal(summary.configured, false);
  assert.equal(summary.remaining, 1);
  assert.equal(getOutbox({ storage }).length, 1);
  assert.equal(getOutbox({ storage })[0].operationId, operation.operationId);
});

test('enqueueOperation de-duplicates by operationId', () => {
  const h = makeHarness();
  const op = { action: 'submitApplication', operationId: 'same-id', application: { ref: 'AMRAT/2026/0001' } };
  enqueueOperation(op, h.options);
  enqueueOperation(op, h.options);
  assert.equal(getOutbox(h.options).length, 1);
});

test('admin session token is attached to admin actions and required to save results', async () => {
  const h = makeHarness({
    respond: (body) => {
      if (body.action === 'adminLogin') {
        assert.equal(body.email, 'admin@amratcollege.ng');
        return jsonResponse({ ok: true, session: { token: 'tok-123', email: body.email, expiresAt: new Date(Date.now() + 3600000).toISOString() } });
      }
      return jsonResponse({ ok: true });
    },
  });

  const { session } = await loginAdmin({ email: '  Admin@AmratCollege.NG ', pin: '9999' }, h.options);
  assert.equal(session.token, 'tok-123');
  assert.equal(getAdminSession(h.options).email, 'admin@amratcollege.ng');

  const { settled } = queueResultSave({
    id: 'AMCS/2026/001', name: 'Fatima Auwal Bello', klass: 'JSS 2',
    term: 'First Term', session: '2025/2026', email: ' Parent@Example.COM ',
    general: [{ ca: 34, exam: 52 }], islamiyya: { scores: [{ ca: 28, exam: 44 }] },
    classComment: 'Good', headComment: 'Great', releaseStatus: 'RELEASED',
  }, { ...h.options, operationId: 'save-1' });
  await settled;

  const saveCall = h.calls.find((c) => c.body.action === 'saveResult');
  assert.ok(saveCall, 'saveResult should have been posted');
  assert.equal(saveCall.body.sessionToken, 'tok-123');
  assert.equal(saveCall.body.result.email, 'parent@example.com');
  assert.equal(saveCall.body.result.releaseStatus, 'RELEASED');
  assert.equal(getOutbox(h.options).length, 0);
});

test('queued admin saves wait for sign-in instead of posting unauthenticated', async () => {
  const h = makeHarness();
  const { settled } = queueResultSave({
    id: 'AMCS/2026/001', name: 'Fatima', klass: 'JSS 2', term: 'First Term', session: '2025/2026',
    general: [], islamiyya: { scores: [] }, releaseStatus: 'DRAFT',
  }, { ...h.options, operationId: 'save-gated' });
  await settled;
  assert.equal(h.calls.length, 0, 'no request should be made without a session');
  assert.equal(getOutbox(h.options).length, 1);
  assert.match(getOutbox(h.options)[0].lastError, /sign-in/i);
});

test('parent lookup posts normalized email and never carries an admin token', async () => {
  const h = makeHarness({
    respond: () => jsonResponse({ ok: true, status: 'not_released', release_status: 'DRAFT', message: 'Results not yet released' }),
  });
  const res = await lookupReport(
    { studentId: 'AMCS/2026/001', email: '  Parent@Example.COM ', pin: '1234', term: 'First Term', session: '2025/2026' },
    h.options,
  );
  assert.equal(res.status, 'not_released');
  const call = h.calls[0];
  assert.equal(call.body.action, 'lookupReport');
  assert.equal(call.body.email, 'parent@example.com');
  assert.equal(call.body.sessionToken, undefined);
});
