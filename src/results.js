import { DEMO_RESULTS, GENERAL_SUBJECTS, ISLAMIYYA_SUBJECTS, CLASSES, gradeOf, ordinal } from './data.js';
import { printHTML, esc, toast, signatureImageHTML, bindShareButton, pdfFilename } from './print.js';
import { t, onLanguageChange } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);

/* Local fallback verification (no backend connected yet): the checker
   verifies Student ID / parent email + PIN against the on-device demo
   records and only releases report sheets marked RELEASED. */
const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase();
const sameText = (a, b) => normalizeEmail(a) === normalizeEmail(b);
function sameStudentId(a, b) {
  const clean = (v) => normalizeEmail(v).replace(/^(amrat|amcohsat)\//, 'amcs/');
  return !!a && !!b && clean(a) === clean(b);
}
function normalizeResultRecord(input) {
  const r = input || {};
  return {
    ...r,
    id: r.id || r.studentId || '',
    email: normalizeEmail(r.email),
    lookupPin: r.lookupPin != null ? String(r.lookupPin) : '',
    releaseStatus: r.releaseStatus === 'RELEASED' ? 'RELEASED' : 'DRAFT',
  };
}
function evaluateReportAccess(result, lookup = {}) {
  const record = normalizeResultRecord(result);
  const denied = (reason) => ({ allowed: false, status: 'denied', reason, record });
  const lookupId = lookup.studentId || '';
  const lookupEmail = normalizeEmail(lookup.email);
  const idMatches = !!lookupId && sameStudentId(lookupId, record.id);
  const emailMatches = !!lookupEmail && lookupEmail === record.email;
  if (!idMatches && !emailMatches) return denied('identifier_mismatch');
  if (lookup.klass && record.klass && !sameText(lookup.klass, record.klass)) return denied('class_mismatch');
  if (lookup.term && record.term && !sameText(lookup.term, record.term)) return denied('term_mismatch');
  if (lookup.session && record.session && !sameText(lookup.session, record.session)) return denied('session_mismatch');
  const pin = lookup.pin == null ? '' : String(lookup.pin).trim();
  if (record.lookupPin) {
    if (!pin || pin !== String(record.lookupPin)) return denied('pin_mismatch');
  } else if (!emailMatches) {
    return denied('pin_required');
  }
  if (record.releaseStatus !== 'RELEASED') return { allowed: false, status: 'not_released', reason: 'not_released', record };
  return { allowed: true, status: 'released', reason: 'released', record };
}

function scoreRows(subjects, scores) {
  let tCA = 0, tEX = 0, tTot = 0;
  const rows = subjects.map((sub, i) => {
    const s = scores?.[i] || { ca: '', exam: '' };
    const has = s.ca !== '' && s.ca != null && s.exam !== '' && s.exam != null;
    const total = has ? Number(s.ca) + Number(s.exam) : null;
    if (has) { tCA += Number(s.ca); tEX += Number(s.exam); tTot += total; }
    const g = gradeOf(total);
    return `<tr><td class="text-center">${i + 1}</td><td class="font-semibold uppercase">${esc(sub)}</td><td class="text-center">${esc(s.ca)}</td><td class="text-center">${esc(s.exam)}</td><td class="text-center font-bold">${total ?? '—'}</td><td class="text-center font-bold text-navy">${g.letter}${g.remark ? ` <span class="font-medium text-slate-500">(${g.remark})</span>` : ''}</td></tr>`;
  }).join('');
  return { rows, tCA, tEX, tTot };
}

/* Official report sheet stays English in both languages (I18N_REVIEW.md);
   only the surrounding checker chrome is localized. */
export function reportHTML(r) {
  // Custom subject lists (report builder) fall back to the standard subjects.
  const subjectList = Array.isArray(r.generalSubjects) && r.generalSubjects.length ? r.generalSubjects : GENERAL_SUBJECTS;
  const g = scoreRows(subjectList, r.general);
  const isl = r.islamiyya;
  const hasIslamiyya = !!(isl && Array.isArray(isl.scores) && isl.scores.some((score) => score && score.ca !== '' && score.ca != null && score.exam !== '' && score.exam != null));
  const is = hasIslamiyya ? scoreRows(ISLAMIYYA_SUBJECTS, isl.scores) : null;
  const avg = subjectList.length ? (g.tTot / subjectList.length).toFixed(1) : '0.0';
  const overall = gradeOf(Math.round(g.tTot / (subjectList.length || 1)));
  const row = (k, v) => `<tr><th style="width:28%">${esc(k)}</th><td>${esc(v ?? '—')}</td></tr>`;
  return `
  <div class="doc report-frame" style="max-width:860px;margin:0 auto">
    <div style="display:flex;gap:14px;align-items:center;position:relative;z-index:1">
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;flex-shrink:0"><picture><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" style="height:88px;width:auto" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture><p style="margin:0;font-size:11px;font-weight:800;line-height:1.2;color:#000B5C">RC.8157490</p></div>
      <div style="flex:1;text-align:center">
        <div style="font-weight:900;font-size:18.5px;line-height:1.2">AMRAT COLLEGE, KANO</div>
        <div style="font-weight:900;font-size:14.5px">(NURSERY, PRIMARY AND SECONDARY SCHOOL)</div>
        <div style="font-size:12px;margin-top:3px">ADDRESS: ZUWO, KIRU L.G.A, KANO STATE</div>
        <div style="font-size:12px;font-weight:bold">Email Address: amcohsat24@gmail.com</div>
        <div style="font-size:12px;font-weight:bold">Phone No: 07061966143</div>
      </div>
      <div style="width:110px"></div>
    </div>
    <div style="text-align:center;margin:12px 0 10px;position:relative;z-index:1">
      <span style="background:#000B5C;color:#fff;font-weight:900;letter-spacing:2px;padding:6px 26px;border-radius:8px;font-size:15px">REPORT SHEET</span>
    </div>
    <div style="position:relative;z-index:1">
      <table><tbody>
        ${row('NAME:', r.name)}${row('CLASS:', r.klass)}
        ${row('TERM:', r.term)}${row('SESSION:', r.session)}
        ${(r.attendance ? row('ATTENDANCE:', r.attendance) : row('NO. IN CLASS:', r.noInClass))}${row('POSITION:', r.position != null && r.position !== '' ? `${ordinal(Number(r.position))}${r.noInClass != null && r.noInClass !== '' ? ` of ${r.noInClass}` : ''}` : '—')}
        ${row('STUDENT ID:', r.id)}
      </tbody></table>

      <table style="margin-top:12px">
        <thead><tr><th style="width:7%;text-align:center">S/N</th><th>SUBJECT</th><th style="width:12%;text-align:center">C.A.</th><th style="width:12%;text-align:center">EXAM</th><th style="width:12%;text-align:center">TOTAL</th><th style="width:20%;text-align:center">GRADE</th></tr></thead>
        <tbody>
          ${g.rows}
          <tr style="background:#eef1f8;font-weight:900"><td></td><td>TOTAL</td><td class="text-center">${g.tCA}</td><td class="text-center">${g.tEX}</td><td class="text-center">${g.tTot} / ${subjectList.length * 100}</td><td class="text-center">Avg: ${avg}% (${overall.letter} · ${overall.remark})</td></tr>
        </tbody>
      </table>

      ${hasIslamiyya ? `
      <table style="margin-top:14px"><tbody>
        <tr><th style="width:20%">ISLAMIYYA SECTION</th><td>CLASS: <strong>${esc(isl?.klass || r.klass)}</strong></td><td>NO. IN CLASS: <strong>${esc(isl?.noInClass ?? r.noInClass)}</strong></td><td>POSITION: <strong>${isl?.position != null ? ordinal(isl.position) + ' of ' + isl.noInClass : '—'}</strong></td></tr>
      </tbody></table>
      <table>
        <thead><tr><th style="width:7%;text-align:center">S/N</th><th>SUBJECT</th><th style="width:12%;text-align:center">C.A.</th><th style="width:12%;text-align:center">EXAM</th><th style="width:12%;text-align:center">TOTAL</th><th style="width:20%;text-align:center">GRADE</th></tr></thead>
        <tbody>
          ${is.rows}
          <tr style="background:#eef1f8;font-weight:900"><td></td><td>TOTAL</td><td class="text-center">${is.tCA}</td><td class="text-center">${is.tEX}</td><td class="text-center">${is.tTot} / ${ISLAMIYYA_SUBJECTS.length * 100}</td><td></td></tr>
        </tbody>
      </table>
      ` : ''}

      <table style="margin-top:14px"><tbody>
        ${row("CLASS TEACHER'S COMMENT:", r.classComment)}${row("HEAD TEACHER'S COMMENT:", r.headComment)}
        ${row('NEXT TERM BEGINS ON:', r.nextTerm)}${row('DATE:', r.date)}
      </tbody></table>
      <div class="report-signature-row">
        <span>CLASS TEACHER'S SIGNATURE: <span style="display:inline-block;flex:0 1 170px;border-bottom:1px solid #999">&nbsp;</span></span>
        <span>HEAD TEACHER'S SIGN: ${signatureImageHTML('signature-image-report', 'Head teacher signature')}</span>
      </div>
      <p style="font-size:10.5px;color:#666;text-align:center;margin-top:12px;border-top:1px solid #ccc;padding-top:8px">Amrat College — Nursery, Primary &amp; Secondary School, Zuwo, Kiru L.G.A, Kano State · RC.8157490 · Health is Wealth</p>
    </div>
  </div>`;
}

function readLookup() {
  return {
    studentId: $('#r_id')?.value.trim() || '',
    email: ($('#r_email')?.value || '').trim().toLowerCase(),
    pin: $('#r_pin')?.value || '',
    klass: $('#r_class')?.value || '',
    term: $('#r_term')?.value || '',
    session: $('#r_session')?.value || '',
  };
}

function hideOutcome() {
  $('#resultNotReleased')?.classList.add('hidden');
  $('#reportWrap')?.classList.add('hidden');
}

function fail(msg) {
  const errBox = $('#resultError');
  errBox.textContent = msg;
  errBox.classList.remove('hidden');
  hideOutcome();
}

function showNotReleased() {
  $('#resultError')?.classList.add('hidden');
  $('#reportWrap')?.classList.add('hidden');
  const box = $('#resultNotReleased');
  if (box) {
    box.classList.remove('hidden');
    const heading = box.querySelector('p');
    if (heading) heading.textContent = t('results.notReleased');
  }
}

function showReport(record) {
  const hit = normalizeResultRecord(record);
  $('#resultError')?.classList.add('hidden');
  $('#resultNotReleased')?.classList.add('hidden');
  $('#reportSheet').innerHTML = reportHTML(hit);
  $('#reportWrap').classList.remove('hidden');
  $('#printReportBtn').onclick = () => printHTML(reportHTML(hit));
  bindShareButton($('#shareReportBtn'), () => reportHTML(hit), 'Report Sheet — Amrat College', pdfFilename(`Amrat-College-Report-${hit.id}`), t('common.shareDownloaded'));
  $('#reportWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('Result found — ' + hit.name);
}

async function findResult() {
  const lookup = readLookup();
  const submitBtn = $('#resultForm button[type="submit"]');
  if (!lookup.studentId && !lookup.email) {
    return fail('Please enter a Student/Admission ID or the parent email to check a result.');
  }
  if (!lookup.pin && !lookup.email) {
    return fail('Please enter the parent PIN, or the normalized parent email used by the school.');
  }
  if (submitBtn) { submitBtn.disabled = true; }
  try {
    // No replacement backend is connected yet: verify against the on-device
    // demo records so the checker keeps working as a local fallback.
    const records = DEMO_RESULTS;
    let notReleased = null;
    for (const record of records) {
      const verdict = evaluateReportAccess(record, lookup);
      if (verdict.allowed) return showReport(verdict.record);
      if (verdict.status === 'not_released') notReleased = verdict.record;
    }
    if (notReleased) return showNotReleased();
    return fail('No matching released result could be verified. Check the ID, PIN/email, class, term and session.');
  } catch (_) {
    return fail('Could not verify the result right now. Please check your connection and try again.');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function renderClassOptions() {
  const sel = $('#r_class');
  const prev = sel.value;
  // Class names keep English labels = implicit values (compared to records).
  sel.innerHTML = `<option value="">${esc(t('results.allClasses'))}</option>` + CLASSES.map((c) => `<option>${esc(c)}</option>`).join('');
  sel.value = prev;
}

export function initResults() {
  renderClassOptions();
  onLanguageChange(renderClassOptions);
  $('#resultForm').addEventListener('submit', (e) => { e.preventDefault(); findResult(); });
  $('#loadDemo').addEventListener('click', () => {
    const d = DEMO_RESULTS[0];
    $('#r_id').value = d.id;
    const emailEl = $('#r_email'); if (emailEl) emailEl.value = d.email || '';
    const pinEl = $('#r_pin'); if (pinEl) pinEl.value = d.lookupPin || '1234';
    $('#r_class').value = ''; $('#r_term').value = d.term; $('#r_session').value = d.session;
    findResult();
  });
}
