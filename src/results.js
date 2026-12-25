import { DEMO_RESULTS, GENERAL_SUBJECTS, ISLAMIYYA_SUBJECTS, CLASSES, gradeOf, ordinal } from './data.js';
import { printHTML, esc, toast, signatureImageHTML } from './print.js';
import { t, onLanguageChange } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);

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
  const g = scoreRows(GENERAL_SUBJECTS, r.general);
  const isl = r.islamiyya;
  const is = scoreRows(ISLAMIYYA_SUBJECTS, isl?.scores);
  const avg = GENERAL_SUBJECTS.length ? (g.tTot / GENERAL_SUBJECTS.length).toFixed(1) : '0.0';
  const overall = gradeOf(Math.round(g.tTot / GENERAL_SUBJECTS.length));
  const row = (k, v) => `<tr><th style="width:28%">${esc(k)}</th><td>${esc(v ?? '—')}</td></tr>`;
  return `
  <div class="doc report-frame" style="max-width:860px;margin:0 auto">
    <div style="display:flex;gap:14px;align-items:center;position:relative;z-index:1">
      <picture><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" style="height:88px;width:auto" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture>
      <div style="flex:1;text-align:center">
        <div style="font-weight:900;font-size:18.5px;line-height:1.2">AMRAT COLLEGE, KANO</div>
        <div style="font-weight:900;font-size:14.5px">(NURSERY, PRIMARY AND SECONDARY SCHOOL)</div>
        <div style="font-size:12px;margin-top:3px">ADDRESS: ZUWO, KIRU L.G.A, KANO STATE</div>
        <div style="font-size:12px;font-weight:bold">Email Address: Amcohsat24@gmail.com</div>
        <div style="font-size:12px;font-weight:bold">Phone No: 07061966143 · RC.8157490</div>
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
        ${row('NO. IN CLASS:', r.noInClass)}${row('POSITION:', r.position != null ? `${ordinal(r.position)} of ${r.noInClass}` : '—')}
        ${row('STUDENT ID:', r.id)}
      </tbody></table>

      <table style="margin-top:12px">
        <thead><tr><th style="width:7%;text-align:center">S/N</th><th>SUBJECT</th><th style="width:12%;text-align:center">C.A.</th><th style="width:12%;text-align:center">EXAM</th><th style="width:12%;text-align:center">TOTAL</th><th style="width:20%;text-align:center">GRADE</th></tr></thead>
        <tbody>
          ${g.rows}
          <tr style="background:#eef1f8;font-weight:900"><td></td><td>TOTAL</td><td class="text-center">${g.tCA}</td><td class="text-center">${g.tEX}</td><td class="text-center">${g.tTot} / ${GENERAL_SUBJECTS.length * 100}</td><td class="text-center">Avg: ${avg}% (${overall.letter} · ${overall.remark})</td></tr>
        </tbody>
      </table>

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

      <table style="margin-top:14px"><tbody>
        ${row("CLASS TEACHER'S COMMENT:", r.classComment)}${row("HEAD TEACHER'S COMMENT:", r.headComment)}
        ${row('NEXT TERM BEGINS ON:', r.nextTerm)}${row('DATE:', r.date)}
      </tbody></table>
      <div class="report-signature-row">
        <span>CLASS TEACHER'S SIGNATURE: ${signatureImageHTML('signature-image-report', 'Class teacher signature')}</span>
        <span>HEAD TEACHER'S SIGN: ${signatureImageHTML('signature-image-report', 'Head teacher signature')}</span>
      </div>
      <p style="font-size:10.5px;color:#666;text-align:center;margin-top:12px;border-top:1px solid #ccc;padding-top:8px">Amrat College — Nursery, Primary &amp; Secondary School, Zuwo, Kiru L.G.A, Kano State · RC.8157490 · Health is Wealth</p>
    </div>
  </div>`;
}

function findResult() {
  const q = $('#r_id').value.trim().toLowerCase();
  const klass = $('#r_class').value;
  const term = $('#r_term').value;
  const session = $('#r_session').value;
  const errBox = $('#resultError');
  const fail = (msg) => { errBox.textContent = msg; errBox.classList.remove('hidden'); $('#reportWrap').classList.add('hidden'); };
  if (!q) return fail('Please enter a Student ID or student name to check a result.');
  const byId = DEMO_RESULTS.filter((r) => r.id.toLowerCase() === q);
  const byName = DEMO_RESULTS.filter((r) => r.name.toLowerCase().includes(q));
  const hit = byId[0] || byName[0];
  if (!hit) return fail(`No student record matches “${$('#r_id').value.trim()}”. Check the ID/name and try again, or tap “Load Demo Result”.`);
  if (klass && hit.klass !== klass) return fail(`“${hit.name}” is in ${hit.klass}, not ${klass}. Please select ${hit.klass}.`);
  if (hit.term !== term || hit.session !== session) return fail(`Result found for ${hit.name} (${hit.klass}) is for ${hit.term} ${hit.session}. Please select that term/session.`);
  errBox.classList.add('hidden');
  $('#reportSheet').innerHTML = reportHTML(hit);
  $('#reportWrap').classList.remove('hidden');
  $('#printReportBtn').onclick = () => printHTML(reportHTML(hit));
  $('#reportWrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('Result found — ' + hit.name);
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
    $('#r_id').value = d.id; $('#r_class').value = ''; $('#r_term').value = d.term; $('#r_session').value = d.session;
    findResult();
  });
}
