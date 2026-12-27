/* Client-side Create / Edit Report Sheet builder (Admin → Report Sheets).
   Self-contained: watches the admin panel and mounts itself after the
   existing report-preview area. No backend — the active draft auto-saves
   to this browser's localStorage only. Output reuses the one-page A4
   Report Sheet template (reportHTML) with printHTML / shareDocument. */
import { DEMO_RESULTS, GENERAL_SUBJECTS, ISLAMIYYA_SUBJECTS, CLASSES, gradeOf, ordinal } from './data.js';
import { reportHTML } from './results.js';
import { printHTML, shareDocument, toast, esc, pdfFilename } from './print.js';
import { t, onLanguageChange } from './i18n.js';

const LS_DRAFT = 'amcohsat_report_draft_v1';
const LS_LAST_ADMISSION = 'amcohsat_last_admission_no_v1';
const TERMS = ['First Term', 'Second Term', 'Third Term'];
const SESSIONS = ['2024/2025', '2025/2026', '2026/2027'];
const MONTHS = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

const todayISO = () => new Date().toISOString().slice(0, 10);
const clampNum = (v, min, max) => {
  if (v === '' || v == null) return '';
  const n = Number(v);
  return Number.isNaN(n) ? '' : Math.min(max, Math.max(min, n));
};

/* Increment the trailing number of an admission no, preserving any
   prefix/separator and zero-padding: AMCS/2026/099 -> AMCS/2026/100. */
function nextAdmissionNo(last) {
  const m = String(last ?? '').trim().match(/^(.*?)(\d+)$/);
  if (!m) return '';
  return m[1] + String(Number(m[2]) + 1).padStart(m[2].length, '0');
}

function rememberAdmissionNo(value) {
  const v = String(value ?? '').trim();
  if (!v) return;
  try { localStorage.setItem(LS_LAST_ADMISSION, v); } catch (_) {}
}

function suggestedAdmissionNo() {
  try { return nextAdmissionNo(localStorage.getItem(LS_LAST_ADMISSION) || ''); } catch (_) { return ''; }
}

/* A completely blank row (no subject name and no scores) must never
   count toward subject totals/averages or appear on the printed sheet.
   Entered zeros are real scores and always count. */
const isBlankRow = (row) => !String(row?.subject ?? '').trim() && (row?.ca === '' || row?.ca == null) && (row?.exam === '' || row?.exam == null);

function blankState() {
  return {
    name: '', admissionNo: suggestedAdmissionNo(), klass: '', term: 'First Term', session: '2025/2026',
    position: '', present: '', outOf: '', nextTerm: '', issueDate: todayISO(),
    classComment: '', headComment: '',
    subjects: [{ subject: '', ca: '', exam: '' }],
    islamiyya: null, sourceDemoId: '',
  };
}

function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(LS_DRAFT) || 'null');
    if (d && Array.isArray(d.subjects) && d.subjects.length) return { ...blankState(), ...d };
  } catch (_) {}
  return blankState();
}

function saveDraft(state) {
  try { localStorage.setItem(LS_DRAFT, JSON.stringify(state)); } catch (_) {}
}

/* Demo records store long-form dates ("Monday, 12th January 2026");
   convert back to yyyy-mm-dd for the date inputs. */
function parseDemoDate(v) {
  const text = String(v ?? '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const m = text.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})/i);
  if (!m) return '';
  const month = MONTHS[m[2].toLowerCase()];
  if (month == null) return '';
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${String(Number(m[1])).padStart(2, '0')}`;
}

function fmtDate(iso, weekday = false) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  const core = `${ordinal(d.getDate())} ${d.toLocaleDateString('en-GB', { month: 'long' })} ${d.getFullYear()}`;
  return weekday ? `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${core}` : core;
}

function stateFromDemo(d) {
  return {
    name: d.name || '', admissionNo: d.id || '', klass: d.klass || '',
    term: TERMS.includes(d.term) ? d.term : 'First Term', session: d.session || '',
    position: d.position != null ? String(d.position) : '',
    present: d.noInClass != null ? String(d.noInClass) : '', outOf: '',
    nextTerm: parseDemoDate(d.nextTerm), issueDate: parseDemoDate(d.date),
    classComment: d.classComment || '', headComment: d.headComment || '',
    subjects: GENERAL_SUBJECTS.map((subject, i) => ({
      subject,
      ca: d.general?.[i]?.ca != null ? String(d.general[i].ca) : '',
      exam: d.general?.[i]?.exam != null ? String(d.general[i].exam) : '',
    })),
    islamiyya: d.islamiyya ? JSON.parse(JSON.stringify(d.islamiyya)) : null,
    sourceDemoId: d.id || '',
  };
}

function buildRecord(st) {
  const present = String(st.present ?? '').trim();
  const outOf = String(st.outOf ?? '').trim();
  const subjects = st.subjects.filter((s) => !isBlankRow(s)).map((s) => ({
    subject: String(s.subject ?? '').trim(),
    ca: clampNum(s.ca, 0, 40),
    exam: clampNum(s.exam, 0, 60),
  }));
  return {
    id: String(st.admissionNo ?? '').trim(),
    name: String(st.name ?? '').trim(),
    klass: String(st.klass ?? '').trim(),
    term: st.term,
    session: String(st.session ?? '').trim(),
    position: st.position === '' || st.position == null ? null : Number(st.position),
    attendance: present || outOf ? `${present || '—'} / ${outOf || '—'}` : undefined,
    noInClass: undefined,
    generalSubjects: subjects.map((s) => s.subject || '—'),
    general: subjects.map((s) => ({ ca: s.ca, exam: s.exam })),
    islamiyya: st.islamiyya || undefined,
    classComment: String(st.classComment ?? '').trim(),
    headComment: String(st.headComment ?? '').trim(),
    nextTerm: fmtDate(st.nextTerm, true),
    date: fmtDate(st.issueDate, false),
  };
}

function computeTotals(st) {
  let total = 0;
  const rows = st.subjects.map((s) => {
    const ca = clampNum(s.ca, 0, 40);
    const exam = clampNum(s.exam, 0, 60);
    const has = ca !== '' && exam !== '';
    const tot = has ? Number(ca) + Number(exam) : null;
    if (has) total += tot;
    return { total: tot, grade: gradeOf(tot) };
  });
  const count = st.subjects.filter((s) => !isBlankRow(s)).length || 1;
  const average = total / count;
  return { rows, total, average, overall: gradeOf(Math.round(average)) };
}

const gradeText = (g) => (g.total == null ? '—' : `${g.grade.letter}${g.grade.remark ? ` (${g.grade.remark})` : ''}`);

function rowHTML(s, i, totals) {
  const trow = totals.rows[i];
  return `
    <tr data-row="${i}">
      <td class="text-center">${i + 1}</td>
      <td class="min-w-[150px]"><input class="field !py-1.5" data-k="subject" list="rbSubjectsList" value="${esc(s.subject)}" autocomplete="off" /></td>
      <td><input type="number" min="0" max="40" step="1" inputmode="numeric" class="field !w-20 !py-1.5 text-center" data-k="ca" value="${esc(s.ca)}" /></td>
      <td><input type="number" min="0" max="60" step="1" inputmode="numeric" class="field !w-20 !py-1.5 text-center" data-k="exam" value="${esc(s.exam)}" /></td>
      <td class="text-center font-bold" data-total-cell>${trow.total ?? '—'}</td>
      <td class="whitespace-nowrap text-center font-bold text-navy" data-grade-cell>${esc(gradeText(trow))}</td>
      <td class="text-center"><button type="button" class="btn !bg-red-50 !px-2.5 !py-1 text-xs !text-red-600 hover:!bg-red-100" data-remove-row="${i}" aria-label="${esc(t('reportBuilder.removeSubject'))} ${i + 1}" ${s._len && s._len <= 1 ? 'disabled' : ''}>✕</button></td>
    </tr>`;
}

function builderHTML(st) {
  const totals = computeTotals(st);
  const demoOptions = DEMO_RESULTS.map((d) => `<option value="${esc(d.id)}" ${st.sourceDemoId === d.id ? 'selected' : ''}>${esc(d.name)} — ${esc(d.id)}</option>`).join('');
  const classOptions = CLASSES.map((c) => `<option value="${esc(c)}">`).join('');
  const sessionOptions = SESSIONS.map((x) => `<option value="${esc(x)}">`).join('');
  const subjectOptions = [...new Set([...GENERAL_SUBJECTS, ...ISLAMIYYA_SUBJECTS])].map((x) => `<option value="${esc(x)}">`).join('');
  const rows = st.subjects.map((s, i) => rowHTML({ ...s, _len: st.subjects.length }, i, totals)).join('');
  const hasData = !!(st.name.trim() || st.admissionNo.trim() || st.subjects.some((s) => s.ca !== '' || s.exam !== ''));
  const field = (label, inner) => `<div><label class="flabel">${label}</label>${inner}</div>`;
  return `
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div class="min-w-0">
      <h4 class="font-display text-lg font-bold text-navy">${esc(t('reportBuilder.title'))}</h4>
      <p class="mt-1 text-xs text-slate-500">${esc(t('reportBuilder.note'))}</p>
    </div>
    <button type="button" data-rb-reset class="btn btn-outline !px-3 !py-1.5 text-xs">${esc(t('reportBuilder.reset'))}</button>
  </div>
  <div class="mt-4 grid gap-3.5 sm:grid-cols-2">
    <div class="sm:col-span-2"><label class="flabel" for="rbLoadDemo">${esc(t('reportBuilder.loadDemo'))}</label>
      <select id="rbLoadDemo" class="field" data-rb-load>
        <option value="">${esc(t('reportBuilder.loadPlaceholder'))}</option>${demoOptions}
      </select>
    </div>
    ${field(esc(t('reportBuilder.fullName')), `<input class="field" data-f="name" value="${esc(st.name)}" autocomplete="off" />`)}
    <div><label class="flabel">${esc(t('results.studentId'))}</label><input class="field" data-f="admissionNo" value="${esc(st.admissionNo)}" autocomplete="off" /><p class="mt-1 text-[11px] leading-snug text-slate-400">${esc(t('reportBuilder.admissionHint'))}</p></div>
    ${field(esc(t('results.class')), `<input class="field" data-f="klass" list="rbClassesList" value="${esc(st.klass)}" autocomplete="off" />`)}
    ${field(esc(t('results.term')), `<select class="field" data-f="term">${TERMS.map((x) => `<option ${st.term === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`)}
    ${field(esc(t('reportBuilder.session')), `<input class="field" data-f="session" list="rbSessionsList" value="${esc(st.session)}" placeholder="2025/2026" autocomplete="off" />`)}
    ${field(esc(t('reportBuilder.position')), `<input type="number" min="1" step="1" inputmode="numeric" class="field" data-f="position" value="${esc(st.position)}" />`)}
    <div><span class="flabel">${esc(t('reportBuilder.attendance'))}</span>
      <div class="flex gap-2">
        <label class="min-w-0 flex-1"><span class="mb-1 block text-[11px] font-semibold text-slate-500">${esc(t('reportBuilder.present'))}</span><input type="number" min="0" step="1" inputmode="numeric" class="field !py-2" data-f="present" value="${esc(st.present)}" placeholder="120" /></label>
        <label class="min-w-0 flex-1"><span class="mb-1 block text-[11px] font-semibold text-slate-500">${esc(t('reportBuilder.outOf'))}</span><input type="number" min="0" step="1" inputmode="numeric" class="field !py-2" data-f="outOf" value="${esc(st.outOf)}" placeholder="4" /></label>
      </div>
    </div>
    ${field(esc(t('reportBuilder.nextTerm')), `<input type="date" class="field" data-f="nextTerm" value="${esc(st.nextTerm)}" />`)}
    ${field(esc(t('reportBuilder.issueDate')), `<input type="date" class="field" data-f="issueDate" value="${esc(st.issueDate)}" />`)}
    <div class="sm:col-span-2"><label class="flabel">${esc(t('reportBuilder.classComment'))}</label><textarea rows="2" class="field" data-f="classComment">${esc(st.classComment)}</textarea></div>
    <div class="sm:col-span-2"><label class="flabel">${esc(t('reportBuilder.headComment'))}</label><textarea rows="2" class="field" data-f="headComment">${esc(st.headComment)}</textarea></div>
  </div>

  <div class="mb-2 mt-5 flex flex-wrap items-center justify-between gap-2">
    <h5 class="font-display text-[15px] font-bold text-navy">${esc(t('reportBuilder.subjects'))}</h5>
    <button type="button" data-rb-add class="btn btn-outline !px-3 !py-1.5 text-xs">＋ ${esc(t('reportBuilder.addSubject'))}</button>
  </div>
  <div class="rb-table-wrap overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
    <table class="w-full min-w-[560px] text-sm">
      <thead><tr>
        <th class="w-8 text-center">S/N</th>
        <th class="text-left">${esc(t('reportBuilder.subject'))}</th>
        <th class="w-24 text-center">${esc(t('reportBuilder.ca'))}</th>
        <th class="w-24 text-center">${esc(t('reportBuilder.exam'))}</th>
        <th class="w-16 text-center">${esc(t('reportBuilder.total'))}</th>
        <th class="w-28 text-center">${esc(t('reportBuilder.grade'))}</th>
        <th class="w-12 text-center"></th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <div class="mt-3 flex flex-wrap gap-x-6 gap-y-1 rounded-xl bg-navy/5 px-3.5 py-2.5 text-sm text-navy">
    <span>${esc(t('reportBuilder.totalScore'))}: <strong data-rb-total>${totals.total}</strong></span>
    <span>${esc(t('reportBuilder.average'))}: <strong data-rb-average>${totals.average.toFixed(1)}% (${esc(totals.overall.letter)} · ${esc(totals.overall.remark)})</strong></span>
  </div>

  <div class="mt-4 flex flex-wrap gap-2">
    <button type="button" data-rb-preview class="btn btn-outline">${esc(t('reportBuilder.previewBtn'))}</button>
    <button type="button" data-rb-print class="btn btn-primary">${esc(t('results.printReport'))}</button>
    <button type="button" data-rb-share class="btn btn-outline">${esc(t('common.sharePdf'))}</button>
  </div>
  <div data-rb-preview-box class="${hasData ? '' : 'hidden '}mt-4 overflow-x-auto rounded-xl bg-white p-2 shadow-card">
    <div data-rb-preview-inner>${hasData ? reportHTML(buildRecord(st)) : ''}</div>
  </div>
  <datalist id="rbClassesList">${classOptions}</datalist>
  <datalist id="rbSessionsList">${sessionOptions}</datalist>
  <datalist id="rbSubjectsList">${subjectOptions}</datalist>`;
}

function paintTotals(root, st) {
  const totals = computeTotals(st);
  root.querySelectorAll('tr[data-row]').forEach((tr, i) => {
    const totalCell = tr.querySelector('[data-total-cell]');
    const gradeCell = tr.querySelector('[data-grade-cell]');
    if (totalCell) totalCell.textContent = totals.rows[i]?.total ?? '—';
    if (gradeCell) gradeCell.textContent = gradeText(totals.rows[i] || { total: null, grade: gradeOf(null) });
  });
  const totalEl = root.querySelector('[data-rb-total]');
  const avgEl = root.querySelector('[data-rb-average]');
  if (totalEl) totalEl.textContent = totals.total;
  if (avgEl) avgEl.textContent = `${totals.average.toFixed(1)}% (${totals.overall.letter} · ${totals.overall.remark})`;
}

function syncAllFromDOM(root, st) {
  root.querySelectorAll('[data-f]').forEach((el) => { st[el.dataset.f] = el.value; });
  root.querySelectorAll('tr[data-row]').forEach((tr) => {
    const i = Number(tr.dataset.row);
    if (!st.subjects[i]) return;
    tr.querySelectorAll('[data-k]').forEach((el) => { st.subjects[i][el.dataset.k] = el.value; });
  });
}

let activeUnsubscribe = null;

function mountBuilder(root) {
  if (activeUnsubscribe) { activeUnsubscribe(); activeUnsubscribe = null; }
  let state = loadDraft();
  let saveTimer;
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveDraft(state), 250); };
  const rerender = () => { root.innerHTML = builderHTML(state); };
  const renderPreview = () => {
    const box = root.querySelector('[data-rb-preview-box]');
    const inner = root.querySelector('[data-rb-preview-inner]');
    if (!inner) return;
    inner.innerHTML = reportHTML(buildRecord(state));
    if (box) box.classList.remove('hidden');
  };

  rerender();

  const applyClamp = (el) => {
    const max = el.dataset.k === 'ca' ? 40 : el.dataset.k === 'exam' ? 60 : null;
    if (max != null && el.value !== '' && Number(el.value) > max) el.value = String(max);
    if (max != null && el.value !== '' && Number(el.value) < 0) el.value = '0';
  };

  root.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset?.f) state[el.dataset.f] = el.value;
    const cell = el.closest?.('tr[data-row]');
    if (cell && el.dataset?.k) {
      applyClamp(el);
      state.subjects[Number(cell.dataset.row)][el.dataset.k] = el.value;
    }
    saveSoon();
    paintTotals(root, state);
  });

  root.addEventListener('change', (e) => {
    const el = e.target;
    if (el.hasAttribute?.('data-rb-load')) {
      const demo = DEMO_RESULTS.find((d) => d.id === el.value);
      if (demo) {
        state = stateFromDemo(demo);
        saveDraft(state);
        rerender();
        toast(`Loaded: ${demo.name} — ${demo.id}`);
      }
      return;
    }
    if (el.dataset?.f) {
      state[el.dataset.f] = el.value;
      if (el.dataset.f === 'admissionNo') rememberAdmissionNo(el.value);
      saveSoon();
    }
  });

  root.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-row]');
    if (removeBtn) {
      const i = Number(removeBtn.dataset.removeRow);
      if (state.subjects.length > 1) state.subjects.splice(i, 1);
      saveDraft(state);
      rerender();
      return;
    }
    if (e.target.closest('[data-rb-add]')) {
      state.subjects.push({ subject: '', ca: '', exam: '' });
      saveDraft(state);
      rerender();
      const inputs = root.querySelectorAll('tr[data-row] [data-k="subject"]');
      inputs[inputs.length - 1]?.focus();
      return;
    }
    if (e.target.closest('[data-rb-reset]')) {
      state = blankState();
      saveDraft(state);
      rerender();
      return;
    }
    if (e.target.closest('[data-rb-preview]')) { renderPreview(); return; }
    if (e.target.closest('[data-rb-print]')) { rememberAdmissionNo(state.admissionNo); printHTML(reportHTML(buildRecord(state))); return; }
    const shareBtn = e.target.closest('[data-rb-share]');
    if (shareBtn) {
      rememberAdmissionNo(state.admissionNo);
      shareDocument(reportHTML(buildRecord(state)), {
        title: 'Report Sheet — Amrat College',
        filename: pdfFilename(`Amrat-College-Report-${String(state.admissionNo || '').trim() || 'draft'}`),
        downloadedMessage: t('common.shareDownloaded'),
        button: shareBtn,
      });
    }
  });

  activeUnsubscribe = onLanguageChange(() => {
    if (!root.isConnected) return;
    syncAllFromDOM(root, state);
    rerender();
  });
}

let initialized = false;

/* Mount into the Admin → Report Sheets section: the wizard renders
   #adminReportPreview on every admin render, so watch for it (new node
   each render) and insert the builder right after it. */
export function initReportBuilder() {
  if (initialized) return;
  initialized = true;
  const mountCheck = () => {
    const host = document.getElementById('adminContent');
    if (!host) return;
    const preview = document.getElementById('adminReportPreview');
    if (!preview || preview.dataset.builderMounted === '1') return;
    preview.dataset.builderMounted = '1';
    const root = document.createElement('section');
    root.setAttribute('data-builder-root', '');
    root.className = 'mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5';
    preview.after(root);
    mountBuilder(root);
  };
  const host = document.getElementById('adminContent');
  if (host) new MutationObserver(mountCheck).observe(host, { childList: true, subtree: true });
  mountCheck();
}
