import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  buildApplicationOperation,
  buildReleaseOperation,
  buildResultOperation,
  displayIdForRef,
  evaluateReportAccess,
  normalizeEmail,
  normalizeResultRecord,
  primaryEmail,
  sameStudentId,
} from '../src/sync-core.js';

const sampleApp = () => ({
  ref: 'AMRAT/2026/0001',
  category: 'secondary',
  course: 'JSS 1',
  session: '2026/2027',
  submittedAt: '2026-12-25T10:00:00.000Z',
  photo: 'data:image/jpeg;base64,QUJD',
  applicant: { fullname: 'Amina Musa', email: '  Amina.Musa@Example.COM ', phone: '08061966143' },
  guardian: { name: 'Musa Bello', email: '  Guardian@Example.COM ' },
  schools: [{ name: 'Zuwo Primary', dates: '2018-2020', cert: 'FSLC' }],
  sittings: [],
  certificates: [
    { name: 'waec.pdf', mimeType: 'application/pdf', dataBase64: 'REVGRw==', size: 4 },
    { name: 'existing.pdf', url: 'https://drive.google.com/file/d/abc/view', id: 'abc' },
  ],
});

test('normalizeEmail trims and lowercases', () => {
  assert.equal(normalizeEmail('  Fatima.Parent@Example.COM '), 'fatima.parent@example.com');
  assert.equal(normalizeEmail(''), '');
  assert.equal(normalizeEmail(null), '');
});

test('application payload normalizes emails and derives the AMCS display ID', () => {
  const op = buildApplicationOperation(sampleApp(), { operationId: 'op-1' });
  assert.equal(op.action, 'submitApplication');
  assert.equal(op.operationId, 'op-1');
  assert.equal(op.displayId, 'AMCS/2026/0001');
  assert.equal(op.emailNormalized, 'amina.musa@example.com');
  assert.equal(op.application.applicant.email, 'amina.musa@example.com');
  assert.equal(op.application.guardian.email, 'guardian@example.com');
  assert.equal(primaryEmail(op.application), 'amina.musa@example.com');
  // Stored ref is untouched; only the display ID changes prefix.
  assert.equal(op.application.ref, 'AMRAT/2026/0001');
});

test('legacy AMCOHSAT refs map to the AMCS display ID without touching storage', () => {
  assert.equal(displayIdForRef('AMCOHSAT/2026/0042'), 'AMCS/2026/0042');
  assert.equal(displayIdForRef('AMRAT/2026/001'), 'AMCS/2026/001');
  assert.ok(sameStudentId('AMRAT/2026/0001', 'AMCS/2026/1'));
  assert.ok(sameStudentId('AMCOHSAT/2026/0007', 'AMCS/2026/0007'));
});

test('uploads are split into Drive files and no base64 stays in the stored payload', () => {
  const op = buildApplicationOperation(sampleApp(), { operationId: 'op-files' });
  const kinds = op.files.map((f) => f.kind);
  assert.ok(kinds.includes('passport'));
  assert.ok(kinds.includes('certificate'));
  assert.equal(op.application.photo, '');
  assert.ok(!JSON.stringify(op.application).includes('data:image'));
  assert.ok(!JSON.stringify(op.application).includes('QUJD'));
  assert.deepEqual(
    op.application.certificateLinks.map((l) => l.id || l.url),
    ['abc'],
  );
});

test('result operation preserves scores, comments and release fields', () => {
  const op = buildResultOperation({
    id: 'AMCS/2026/001', name: 'Fatima Auwal Bello', klass: 'JSS 2',
    term: 'First Term', session: '2025/2026', noInClass: 32, position: 3,
    email: '  Fatima.Parent@Example.COM ',
    general: [{ ca: 34, exam: 52 }],
    islamiyya: { klass: 'JSS 2', noInClass: 32, position: 2, scores: [{ ca: 28, exam: 44 }] },
    classComment: 'Diligent.', headComment: 'Excellent.', nextTerm: '12 Jan 2026', date: '19 Dec 2025',
    releaseStatus: 'RELEASED', releasedAt: '2026-01-01T00:00:00.000Z', releasedBy: 'admin@amratcollege.ng',
  }, { operationId: 'op-result', lookupPin: '1234' });
  assert.equal(op.action, 'saveResult');
  assert.equal(op.result.email, 'fatima.parent@example.com');
  assert.equal(op.result.releaseStatus, 'RELEASED');
  assert.equal(op.result.releasedBy, 'admin@amratcollege.ng');
  assert.equal(op.result.lookupPin, '1234');
  assert.deepEqual(op.result.general, [{ ca: 34, exam: 52 }]);
  assert.deepEqual(op.result.islamiyya.scores, [{ ca: 28, exam: 44 }]);
});

test('release operations target one student or a whole class/term', () => {
  const single = buildReleaseOperation({ id: 'AMCS/2026/001', term: 'First Term', session: '2025/2026' }, 'RELEASED', { operationId: 'r1' });
  assert.equal(single.action, 'setRelease');
  assert.equal(single.releaseStatus, 'RELEASED');
  const bulk = buildReleaseOperation({ klass: 'JSS 2', term: 'First Term', session: '2025/2026' }, 'DRAFT', { operationId: 'r2' });
  assert.equal(bulk.action, 'setReleaseBulk');
  assert.equal(bulk.releaseStatus, 'DRAFT');
  assert.equal(bulk.filter.klass, 'JSS 2');
});

const releasedRecord = () => normalizeResultRecord({
  id: 'AMCS/2026/001', name: 'Fatima Auwal Bello', klass: 'JSS 2',
  term: 'First Term', session: '2025/2026',
  email: 'Fatima.Parent@Example.COM', lookupPin: '1234',
  general: [{ ca: 34, exam: 52 }], releaseStatus: 'RELEASED',
});

test('release gating: DRAFT results never reveal scores', () => {
  const draft = { ...releasedRecord(), releaseStatus: 'DRAFT', releasedAt: '' };
  const verdict = evaluateReportAccess(draft, {
    studentId: 'AMCS/2026/001', pin: '1234', term: 'First Term', session: '2025/2026',
  });
  assert.equal(verdict.allowed, false);
  assert.equal(verdict.status, 'not_released');
  assert.equal(verdict.message, 'Results not yet released');
});

test('release gating: RELEASED + matching ID/PIN/session reveals the sheet', () => {
  const verdict = evaluateReportAccess(releasedRecord(), {
    studentId: 'AMRAT/2026/0001', pin: '1234', klass: 'JSS 2', term: 'First Term', session: '2025/2026',
  });
  assert.equal(verdict.allowed, true);
  assert.equal(verdict.status, 'released');
});

test('release gating: wrong PIN, wrong email or wrong session is denied', () => {
  const record = releasedRecord();
  assert.equal(evaluateReportAccess(record, { studentId: 'AMCS/2026/001', pin: '9999' }).allowed, false);
  assert.equal(evaluateReportAccess(record, { studentId: 'AMCS/2026/001', pin: '1234', session: '2024/2025' }).allowed, false);
  assert.equal(evaluateReportAccess(record, { email: 'other@example.com', pin: '1234' }).allowed, false);
  assert.equal(evaluateReportAccess(record, { studentId: 'AMCS/2026/999', pin: '1234' }).allowed, false);
});

test('release gating: normalized email works as the verifier when no PIN is set', () => {
  const record = { ...releasedRecord(), lookupPin: '' };
  assert.equal(evaluateReportAccess(record, { email: '  FATIMA.PARENT@example.com ', session: '2025/2026' }).allowed, true);
  assert.equal(evaluateReportAccess(record, { studentId: 'AMCS/2026/001' }).allowed, false);
});

test('Apps Script backend parses as valid JavaScript', () => {
  const code = fs.readFileSync(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8');
  assert.doesNotThrow(() => new vm.Script(code));
  for (const name of ['students', 'results', 'audit_log', 'setupAmratSheets', 'handleLookupReport_', 'saveResult_']) {
    assert.ok(code.includes(name), `Code.gs should mention ${name}`);
  }
  // Session tokens must stay 3 dot-separated parts (epoch expiry, not ISO).
  assert.ok(code.includes('expiresMs'), 'session token should use epoch expiry');
  assert.ok(!code.includes("encodedEmail + '.' + expiresAt"), 'session token must not embed an ISO timestamp');
});
