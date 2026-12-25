import { COURSES, GRADES, OLEVEL_SUBJECTS, SCHOOL, ADMISSION_CATEGORIES, DEMO_RESULTS, GENERAL_SUBJECTS, ISLAMIYYA_SUBJECTS, CLASSES, findAdmissionCategory, findCourseOption, courseOptionLabel, courseForLanguage, formatApplicationRef } from './data.js';
import { printHTML, esc, toast, signatureImageHTML } from './print.js';
import { t, tf, onLanguageChange, getLang } from './i18n.js';
import { initSchoolAdmission, syncSchoolAdmission, captureSchoolTransition, isSchoolAdmissionActive, flushSchoolDraft, isOfficialSchoolApplication, schoolSlipHTML } from './school-admission.js';
import { initSssAdmission, syncSssAdmission, captureSssTransition, flushSssDraft, isSssAdmissionActive, isSssApplication, sssSlipHTML, sssCourseValue } from './sss-admission.js';
import { initIslamiyyaAdmission, syncIslamiyyaAdmission, captureIslamiyyaTransition, flushIslamiyyaDraft, isIslamiyyaAdmissionActive, isIslamiyyaApplication, islamiyyaSlipHTML, islamiyyaStageValue } from './islamiyya-admission.js';
import { normalizeEmail, displayIdForRef, normalizeResultRecord } from './sync-core.js';
import { queueApplication, queueRelease, queueResultSave, enqueueOperation, processOutbox, fetchApplications, fetchResults, fetchAudit, loginAdmin, getAdminSession, clearAdminSession, getSyncConfig, getOutbox, applyQueuedResultOperations, attachmentMetadata, readFilesAsAttachments, notifyDraftSaved, emitSyncStatus } from './sheet-sync.js';
import { reportHTML } from './results.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS_APPS = 'amcohsat_applications_v1';
const LS_DRAFT = 'amcohsat_draft_v1';

const emptySchools = () => [{ name: '', dates: '', cert: '' }, { name: '', dates: '', cert: '' }];
const emptySitting = () => ({ body: 'WAEC', year: '', centre: '', rows: Array.from({ length: 9 }, () => ({ subject: '', grade: '' })) });

const DIPLOMA_MODES = [
  { value: 'Full Time (Monday – Friday)', title: 'Full Time', sub: 'Monday – Friday' },
  { value: 'Part Time (Friday – Sunday)', title: 'Part Time', sub: 'Friday – Sunday' },
];
const SCHOOL_MODES = [{ value: 'School Day (Monday – Friday)', title: 'Full School Day', sub: 'Monday – Friday · Zuwo, Kiru Campus' }];
const ISLAMIYYA_MODES = [{ value: "Islamiyya Classes (Qur'an & Islamic Studies)", title: 'Islamiyya Classes', sub: "Qur'an, Hadith, Huruff & Hisnul Muslim" }];
const SCHOOL_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'];
function modeDisplay(m) {
  if (m.value.startsWith('Full Time')) return [t('wizard.modeFullTitle'), t('wizard.modeFullSub')];
  if (m.value.startsWith('Part Time')) return [t('wizard.modePartTitle'), t('wizard.modePartSub')];
  if (m.value.startsWith('School Day')) return [t('wizard.modeSchoolDayTitle'), t('wizard.modeSchoolDaySub')];
  return [t('wizard.modeIslamiyyaTitle'), m.sub]; // subject list = proper names, kept
}

const DIPLOMA_STATEMENT = '“I certify that the information provided by me above is accurate to the best of my knowledge and that if found otherwise should be the evidence of my dismissal from the college without refund of fees paid.”';
const SCHOOL_STATEMENT = '“I certify that the information provided by me (or on behalf of the pupil) above is accurate to the best of my knowledge and that if found otherwise should be the evidence of my withdrawal from the school.”';

const state = {
  step: 1,
  photo: '',
  certificates: [],
  schools: emptySchools(),
  sittings: [emptySitting(), emptySitting()],
};

/* ---------- storage ---------- */
export function loadApps() {
  try {
    const raw = localStorage.getItem(LS_APPS);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const seed = [
    demoApp('AMRAT/2026/0001', 'Chiamaka Ngozi Eze', 'Diploma in Medical Science Laboratory Technician', 'Full Time (Monday – Friday)', '2026/2027'),
    demoApp('AMRAT/2026/0002', 'Yusuf Abdullahi Garba', 'Diploma in Community Health', 'Part Time (Friday – Sunday)', '2026/2027'),
  ];
  try { localStorage.setItem(LS_APPS, JSON.stringify(seed)); } catch (_) {}
  return seed;
}
function demoApp(ref, name, course, mode, session) {
  return {
    ref, submittedAt: new Date().toISOString(), demo: true, photo: '', category: 'diploma',
    course, session, mode,
    applicant: { fullname: name, gender: name.startsWith('Chiamaka') ? 'Female' : 'Male', dob: '2004-05-17', pob: 'Kano', lga: 'Madobi', state: 'Kano', nationality: 'Nigerian', phone: '08031234567', email: 'applicant@example.com', address: 'No. 12, Murtala Mohammed Way, Kano' },
    guardian: { name: 'Guardian ' + name.split(' ')[1], phone: '07060000000', email: '', occupation: 'Civil Servant', relation: 'Parent', address: 'Kano' },
    schools: [{ name: 'Government Secondary School, Madobi', dates: '2018 – 2024', cert: 'WAEC' }],
    sittings: [{ body: 'WAEC', year: '2024', centre: 'Kano Centre 014', rows: [{ subject: 'English Language', grade: 'B3' }, { subject: 'Mathematics', grade: 'C4' }, { subject: 'Biology', grade: 'B2' }, { subject: 'Chemistry', grade: 'C5' }, { subject: 'Physics', grade: 'C6' }] }],
    signature: name, signDate: new Date().toISOString().slice(0, 10),
  };
}
const saveApps = (apps) => { try { localStorage.setItem(LS_APPS, JSON.stringify(apps)); } catch (_) {} toast('Storage full — application kept for this session only.', false); };

/* ---------- category helpers ---------- */
function currentCatId() { return val('#f_category') || 'diploma'; }
function appCat(app) {
  return findAdmissionCategory(app && app.category ? app.category : 'diploma');
}
function isSchoolCat(catId) { return findAdmissionCategory(catId).kind !== 'diploma'; }
function courseFullTitle(c, lang = getLang()) { return c ? courseOptionLabel(courseForLanguage(c, lang)) : ''; }
function fullCourseName(courseVal, catId) {
  const c = findCourseOption(courseVal);
  if (c) return courseFullTitle(c);
  const cat = findAdmissionCategory(catId);
  if (cat.kind !== 'diploma' && courseVal) return `${cat.label} — ${courseVal}`;
  return courseVal || '';
}
function subjectsSummary(sittings, school) {
  if (!school) {
    return sittings.map((s, i) => {
      const subs = s.rows.filter((r) => r.subject).map((r) => `${r.subject} ${r.grade}`.trim()).join(', ');
      return subs ? `Sitting ${i + 1} (${s.body} ${s.year}): ${subs}` : '';
    }).filter(Boolean).join('  |  ') || '—';
  }
  const first = sittings[0];
  const subs = first ? first.rows.filter((r) => r.subject).map((r) => r.grade ? `${r.subject} (${r.grade})` : r.subject).join(', ') : '';
  return subs || '—';
}

/* ---------- field helpers ---------- */
const val = (id) => ($(id)?.value || '').trim();
const markErr = (el, bad) => el?.classList.toggle('field-error', bad);
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const phoneOk = (p) => p.replace(/[\s()-]/g, '').length >= 10;

/* ---------- gather from DOM ---------- */
function gather() {
  const mode = $('input[name="f_mode"]:checked')?.value || '';
  return {
    category: currentCatId(),
    course: val('#f_course'), session: val('#f_session'), mode, photo: state.photo, certificates: state.certificates,
    applicant: {
      fullname: val('#f_fullname'), gender: val('#f_gender'), dob: val('#f_dob'), pob: val('#f_pob'),
      lga: val('#f_lga'), state: val('#f_state'), nationality: val('#f_nationality'),
      phone: val('#f_phone'), email: val('#f_email'), address: val('#f_address'),
    },
    guardian: { name: val('#g_name'), phone: val('#g_phone'), email: val('#g_email'), occupation: val('#g_occupation'), relation: val('#g_relation'), address: val('#g_address') },
    schools: state.schools,
    sittings: state.sittings,
    signature: val('#f_signature'), signDate: val('#f_signdate'),
  };
}

/* ---------- validation ---------- */
/* Validation messages intentionally stay English in both languages until a
   verified Hausa admin glossary exists (see I18N_REVIEW.md). */
function validateStep(step) {
  const errs = [];
  const req = (id, label) => { const el = $(id); const bad = !val(id); markErr(el, bad); if (bad) errs.push(label); };
  const opt = (id, ok, label) => { const el = $(id); markErr(el, !ok); if (!ok) errs.push(label); };
  if (step === 1) {
    req('#f_course', isSchoolCat(currentCatId()) ? 'Please choose a class for the selected section.' : 'Please choose a course of your choice.');
    req('#f_session', 'Please select the academic session.');
    const m = $('input[name="f_mode"]:checked');
    if (!m) errs.push('Please select a study mode (Full Time or Part Time).');
  }
  if (step === 2) {
    req('#f_fullname', 'Applicant full name is required.');
    req('#f_gender', 'Please select gender.');
    req('#f_phone', 'Applicant phone number is required.');
    if (val('#f_phone') && !phoneOk(val('#f_phone'))) errs.push('Enter a valid phone number.');
    req('#f_email', 'Applicant email is required.');
    if (val('#f_email') && !emailOk(val('#f_email'))) errs.push('Enter a valid email address.');
    if (val('#f_dob') && new Date(val('#f_dob')) > new Date()) errs.push('Date of birth cannot be in the future.');
  }
  if (step === 3) {
    req('#g_name', 'Parent/Guardian full name is required.');
    req('#g_phone', 'Guardian phone number is required.');
    if (val('#g_phone') && !phoneOk(val('#g_phone'))) errs.push('Enter a valid guardian phone number.');
    if (val('#g_email') && !emailOk(val('#g_email'))) errs.push('Enter a valid guardian email, or leave it blank.');
  }
  if (step === 4 && !isSchoolCat(currentCatId())) {
    const hasSchool = state.schools.some((s) => s.name.trim());
    const hasOlevel = state.sittings.some((s) => s.rows.some((r) => r.subject.trim()));
    if (!hasSchool && !hasOlevel) errs.push('Please add at least one school attended or one O-Level subject/grade.');
  }
  if (step === 5) {
    req('#f_signature', 'Please type your full name as your signature.');
    if (!$('#f_agree')?.checked) errs.push('Please tick the declaration box to certify your information.');
  }
  return errs;
}
function showErrs(errs) {
  const box = $('#wizardError');
  if (!errs.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.innerHTML = '<strong>Please fix the following:</strong><ul class="mt-1 list-disc pl-5">' + errs.map((e) => `<li>${esc(e)}</li>`).join('') + '</ul>';
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.setAttribute('tabindex', '-1');
  box.focus({ preventScroll: true });
}

/* ---------- step navigation ---------- */
function goStep(n, scroll = true) {
  state.step = n;
  $$('.wpanel').forEach((p) => {
    const on = +p.dataset.step === n;
    p.classList.toggle('hidden', !on);
    if (on) { p.classList.remove('panel-enter'); void p.offsetWidth; p.classList.add('panel-enter'); }
  });
  $$('#wProgress .wstep').forEach((el, i) => {
    el.classList.toggle('current', i === n - 1);
    el.classList.toggle('done', i < n - 1);
    const dot = el.querySelector('.wstep-dot');
    dot.textContent = i < n - 1 ? '✓' : i + 1;
  });
  $('#wBar').style.width = n * 20 + '%';
  $('#wBack').title = n === 1 ? t('wizard.backPageTitle') : t('wizard.prevStepTitle');
  $('#wNext').classList.toggle('hidden', n === 5);
  $('#wSubmit').classList.toggle('hidden', n !== 5);
  $('#wStepLabel').textContent = tf('wizard.stepOf', { n }) + (n === 5 ? t('wizard.stepReviewSuffix') : '');
  showErrs([]);
  if (n === 5) renderReview();
  if (scroll) $('#wizardCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderReview() {
  const d = gather();
  const cat = findAdmissionCategory(d.category);
  const school = cat.kind !== 'diploma';
  const course = findCourseOption(d.course);
  const rows = [
    [t('review.category'), cat.label],
    [school ? t('review.classFor') : 'Course of Choice', school ? (d.course || '—') : (course ? courseFullTitle(course) : (d.course || '—'))],
    [t('review.campus'), school ? SCHOOL.schoolAddress : 'Madobi L.G.A., Kano (College Campus)'],
    ['Session', d.session || '—'], [school ? t('review.schedule') : 'Study Mode', d.mode || '—'],
    [t('review.applicant'), d.applicant.fullname || '—'], [t('review.genderDob'), [d.applicant.gender, d.applicant.dob].filter(Boolean).join(' · ') || '—'],
    [t('review.phone'), d.applicant.phone || '—'], ['Email', d.applicant.email || '—'],
    ['Guardian', d.guardian.name || '—'], ['Guardian Phone', d.guardian.phone || '—'],
    [t('review.schoolsAttended'), d.schools.filter((s) => s.name).map((s) => s.name).join('; ') || '—'],
    [school ? t('review.subjectsGrades') : 'O-Level', subjectsSummary(d.sittings, school)],
  ];
  $('#reviewBox').innerHTML = rows.map(([k, v]) =>
    `<div class="rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-slate-200"><span class="block text-[11px] font-bold uppercase tracking-wide text-slate-500">${esc(k)}</span><span class="font-semibold text-navy">${esc(v)}</span></div>`).join('');
}

/* ---------- dynamic schools table ---------- */
function renderSchools() {
  const tb = $('#schoolsBody');
  tb.innerHTML = state.schools.map((s, i) => `
    <tr class="border-t border-slate-100">
      <td class="px-3 py-2 text-center text-sm font-bold text-navy">${i + 1}</td>
      <td class="px-2 py-1.5"><input data-sch="${i}" data-k="name" class="field !py-2" value="${esc(s.name)}" placeholder="${esc(t('wizard.schoolNamePlaceholder'))}" /></td>
      <td class="px-2 py-1.5"><input data-sch="${i}" data-k="dates" class="field !py-2" value="${esc(s.dates)}" placeholder="e.g. 2014 – 2020" /></td>
      <td class="px-2 py-1.5"><input data-sch="${i}" data-k="cert" class="field !py-2" value="${esc(s.cert)}" placeholder="e.g. FSLC, WAEC" /></td>
      <td class="px-2 py-1.5 text-center">${state.schools.length > 1 ? `<button type="button" data-delsch="${i}" class="rounded-full bg-red-50 px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-100">✕</button>` : ''}</td>
    </tr>`).join('');
  $('#addSchoolBtn').disabled = state.schools.length >= 5;
}

/* ---------- dynamic O-Level sittings / school subjects ---------- */
function renderSittings() {
  const cat = findAdmissionCategory(currentCatId());
  const school = cat.kind !== 'diploma';

  if (!school) {
    $('#subjectList').innerHTML = OLEVEL_SUBJECTS.map((s) => `<option value="${esc(s)}">`).join('');
    $('#sittingsWrap').innerHTML = state.sittings.map((s, si) => `
    <div class="rounded-xl border border-slate-200 p-4">
      <div class="flex flex-wrap items-center gap-2">
        <span class="rounded-md bg-navy px-2.5 py-1 text-xs font-bold text-white">SITTING ${si + 1}</span>
        <select data-sitbody="${si}" class="field !w-auto !py-1.5 text-sm">
          ${['WAEC', 'NECO', 'NABTEB'].map((b) => `<option ${s.body === b ? 'selected' : ''}>${b}</option>`).join('')}
        </select>
        <input data-sityear="${si}" class="field !w-24 !py-1.5 text-sm" placeholder="Year" value="${esc(s.year)}" />
      </div>
      <input data-sitcentre="${si}" class="field mt-2 !py-1.5 text-sm" placeholder="Exam centre / town (optional)" value="${esc(s.centre)}" />
      <table class="mt-3 w-full">
        <thead><tr class="text-left text-[11px] font-bold tracking-wide text-slate-500"><th class="pb-1">${esc(t('wizard.sittingSubjectHeader'))}</th><th class="w-24 pb-1 pl-2">GRADE</th></tr></thead>
        <tbody>${s.rows.map((r, ri) => `
          <tr>
            <td class="py-1 pr-2"><span class="mr-1 inline-block w-5 text-center text-xs font-bold text-slate-500">${ri + 1}</span><input data-sit="${si}" data-row="${ri}" data-k="subject" list="subjectList" class="field !inline-block !w-[calc(100%-28px)] !py-1.5 text-sm" value="${esc(r.subject)}" placeholder="${esc(t('wizard.subjectPlaceholder'))}" /></td>
            <td class="py-1"><select data-sit="${si}" data-row="${ri}" data-k="grade" class="field !py-1.5 text-sm">
              <option value="">—</option>${GRADES.map((g) => `<option ${r.grade === g ? 'selected' : ''}>${g}</option>`).join('')}</select></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`).join('');
    return;
  }

  // School categories: school subjects (GENERAL_SUBJECTS via category data) or Islamiyya subjects
  const list = cat.subjects || [];
  const first = state.sittings[0] || { rows: [] };
  const isIsl = cat.kind === 'islamiyya';
  $('#subjectList').innerHTML = list.map((s) => `<option value="${esc(s)}">`).join('');
  $('#sittingsWrap').innerHTML = `
    <div class="rounded-xl border border-slate-200 bg-slate-50/50 p-4 lg:col-span-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="rounded-md bg-med px-2.5 py-1 text-xs font-bold text-white">${esc(t(isIsl ? 'wizard.islamiyyaSubjectsBadge' : 'wizard.schoolSubjectsBadge'))}</span>
        <span class="text-xs font-medium text-slate-500">${esc(t('wizard.subjectsOptionalNote'))}</span>
      </div>
      <div class="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">
        ${first.rows.map((r, ri) => `
          <div class="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-2">
            <input data-sit="0" data-row="${ri}" data-k="subject" list="subjectList" class="field min-w-0 !py-2 text-sm" value="${esc(r.subject)}" placeholder="${esc(t('wizard.subjectPlaceholder'))}" />
            <select data-sit="0" data-row="${ri}" data-k="grade" aria-label="Grade for row ${ri + 1}" class="field !w-full !px-2 !py-2 text-sm">
              <option value="">${esc(t('wizard.gradeOption'))}</option>${SCHOOL_GRADES.map((g) => `<option ${r.grade === g ? 'selected' : ''}>${g}</option>`).join('')}
            </select>
          </div>`).join('')}
      </div>
    </div>`;
}

/* ---------- category-driven Step 1 / Step 4 UI ---------- */
function schoolSubjectSittings(cat) {
  return [{ body: 'School', year: '', centre: '', rows: (cat.subjects || []).map((s) => ({ subject: s, grade: '' })) }];
}

function syncCategoryUI(catId, opts = {}) {
  captureSssTransition();
  captureIslamiyyaTransition();
  captureSchoolTransition();
  const cat = findAdmissionCategory(catId);
  const school = cat.kind !== 'diploma';
  $('#f_category').value = cat.id;

  if (!opts.keepSittings) {
    state.sittings = school ? schoolSubjectSittings(cat) : [emptySitting(), emptySitting()];
  }

  // Course / class select
  const prevCourse = val('#f_course');
  $('#courseLabel').innerHTML = school ? t('wizard.classFor') : 'Course of Your Choice <span class="req">*</span>'; // course wording kept (admin term)
  const sel = $('#f_course');
  if (school) {
    sel.innerHTML = `<option value="">${esc(t('wizard.selectClass'))}</option>` + cat.classes.map((cl) => `<option value="${esc(cl)}">${esc(cl)}</option>`).join('');
  } else {
    sel.innerHTML = `<option value="">${esc(t('wizard.selectCourse'))}</option>` + COURSES.map((c) => {
      const option = courseForLanguage(c, getLang());
      return `<option value="${esc(option.id)}">${esc(courseOptionLabel(option))} — ${esc(option.duration)}</option>`;
    }).join('');
  }
  const wanted = opts.courseValue !== undefined ? opts.courseValue : prevCourse;
  const matchedCourse = !school && wanted ? findCourseOption(wanted) : null;
  const wantedValue = matchedCourse ? matchedCourse.id : wanted;
  const hasWanted = !!wantedValue && [...sel.options].some((o) => o.value === wantedValue);
  if (hasWanted) sel.value = wantedValue;
  else if (school) sel.value = cat.defaultClass;
  else if (opts.preselectDefault) sel.value = cat.defaultCourse || 'chew';
  else sel.value = '';

  // Fee display (₦5,000 for diploma, school office for school sections)
  $('#feeLabel').textContent = school ? t('wizard.feesPayment') : 'Application Fee';
  $('#feeBox').innerHTML = school
    ? t('wizard.feeSchoolBox')
    : `₦5,000 <span class="text-xs font-medium text-slate-500">${esc(t('wizard.feeNonRefundable'))}</span>`;

  // Study mode / schedule radios
  const prevMode = opts.modeValue !== undefined ? opts.modeValue : $('input[name="f_mode"]:checked')?.value;
  let modes = DIPLOMA_MODES;
  if (school) modes = cat.kind === 'islamiyya' ? ISLAMIYYA_MODES : SCHOOL_MODES;
  $('#modeLegend').innerHTML = school ? t('wizard.classSchedule') : 'Study Mode <span class="req">*</span>';
  $('#modeOptions').className = `grid gap-3 ${modes.length > 1 ? 'sm:grid-cols-2' : ''}`;
  const checkedVal = school
    ? (modes.some((m) => m.value === prevMode) ? prevMode : modes[0].value)
    : (modes.some((m) => m.value === prevMode) ? prevMode : '');
  $('#modeOptions').innerHTML = modes.map((m) => {
    const [modeTitle, modeSub] = modeDisplay(m); // display only — value stays m.value
    return `
    <label class="mode-card cursor-pointer">
      <input type="radio" name="f_mode" value="${esc(m.value)}" class="sr-only"${m.value === checkedVal ? ' checked' : ''} />
      <div class="flex items-center gap-3 rounded-xl border-2 border-slate-200 bg-white p-4 transition">
        <span class="mode-check flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-slate-300 text-xs">✓</span>
        <span><span class="block font-display text-[15px] font-bold text-navy">${esc(modeTitle)}</span><span class="text-xs text-slate-500">${esc(modeSub)}</span></span>
      </div>
    </label>`;
  }).join('');

  // Campus & copy hints
  $('#categoryHint').textContent = school
    ? tf('wizard.hintSchoolTemplate', { tagline: cat.tagline })
    : t('wizard.hintDiploma');
  $('#admissionPageSubtitle').textContent = school
    ? tf('wizard.subtitleSchoolTemplate', { label: cat.label })
    : t('wizard.subtitleDiploma');
  $('#wizardOfficeNote').textContent = school ? t('wizard.officeNoteSchool') : t('wizard.officeNoteDiploma');
  $('#successOfficeNote').textContent = school ? t('wizard.successNoteSchool') : t('wizard.successNoteDiploma');

  // Step 4 labels
  $('#eduHeading').textContent = school ? t('wizard.eduHeadingSchool') : t('wizard.eduHeadingDiploma');
  $('#eduOptionalNote').classList.toggle('hidden', !school);
  $('#certTitle').textContent = school ? t(cat.kind === 'islamiyya' ? 'wizard.certTitleIslamiyya' : 'wizard.certTitleSchool') : t('wizard.certTitleDiploma');
  $('#certSub').textContent = school
    ? (cat.kind === 'islamiyya' ? t('wizard.certSubIslamiyya') : t('wizard.certSubSchool'))
    : '(WAEC / NECO — up to 2 sittings)'; // exam-sitting wording kept (admin term)
  const stepLabels = $$('#wProgress .wstep-label');
  if (stepLabels[0]) stepLabels[0].textContent = school ? t('wizard.step1School') : t('wizard.step1Diploma');
  if (stepLabels[3]) stepLabels[3].textContent = school ? t('wizard.step4School') : t('wizard.step4Diploma');

  // Legal declaration intentionally stays English in both languages (I18N_REVIEW.md).
  $('#statementText').textContent = school ? SCHOOL_STATEMENT : DIPLOMA_STATEMENT;

  renderSittings();
  const selectedCourse = val('#f_course');
  syncSchoolAdmission(catId, selectedCourse);
  syncSssAdmission(catId, selectedCourse);
  syncIslamiyyaAdmission(catId, selectedCourse);
  if (isSssAdmissionActive()) $('#admissionPageSubtitle').textContent = t('sss.pageSubtitle');
  else if (isIslamiyyaAdmissionActive()) $('#admissionPageSubtitle').textContent = t('islamiyya.pageSubtitle');
  else if (isSchoolAdmissionActive()) $('#admissionPageSubtitle').textContent = t('school.pageSubtitle');
}

function openFormFreshView() {
  $('#successPanel')?.classList.add('hidden');
  if ($('#schoolAdmissionPanel') && !$('#schoolAdmissionPanel').classList.contains('hidden')) {
    $('#schoolSuccess')?.classList.add('hidden');
    $('#schoolAdmissionForm')?.classList.remove('hidden');
  }
  ['sss', 'islamiyya'].forEach((id) => {
    const panel = document.getElementById(`${id}AdmissionPanel`);
    if (panel && !panel.classList.contains('hidden')) {
      document.getElementById(`${id}Success`)?.classList.add('hidden');
      document.getElementById(`${id}AdmissionForm`)?.classList.remove('hidden');
    }
  });
  $('#wizardCard')?.classList.remove('hidden');
}

/* ---------- draft autosave ---------- */
let draftTimer;
let draftDirty = false;
function flushDraft() {
  clearTimeout(draftTimer);
  if (isSchoolAdmissionActive()) { draftDirty = false; flushSchoolDraft(); return; }
  if (isSssAdmissionActive()) { draftDirty = false; flushSssDraft(); return; }
  if (isIslamiyyaAdmissionActive()) { draftDirty = false; flushIslamiyyaDraft(); return; }
  if (!draftDirty) return;
  draftDirty = false;
  try { localStorage.setItem(LS_DRAFT, JSON.stringify({ ...gather(), certificates: attachmentMetadata(state.certificates) })); notifyDraftSaved(); } catch (_) {}
}
function saveDraft() {
  if (isSssAdmissionActive()) { flushSssDraft(); return; }
  if (isIslamiyyaAdmissionActive()) { flushIslamiyyaDraft(); return; }
  draftDirty = true;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(flushDraft, 300);
}
window.addEventListener('pagehide', flushDraft);
function restoreDraft() {
  let d;
  try { d = JSON.parse(localStorage.getItem(LS_DRAFT)); } catch (_) {}
  if (!d || !d.applicant) return;
  const set = (id, v) => { const el = $(id); if (el && v !== undefined && v !== null && v !== '') el.value = v; };

  const catId = d.category === 'nursery-primary'
    ? (String(d.course || '').startsWith('Primary') ? 'primary' : 'nursery')
    : (ADMISSION_CATEGORIES.some((c) => c.id === d.category) ? d.category : 'diploma');
  const draftCourse = catId === 'secondary'
    ? sssCourseValue(d.course)
    : catId === 'islamiyya' ? islamiyyaStageValue(d.course) : d.course;
  syncCategoryUI(catId, { courseValue: draftCourse || '', modeValue: d.mode || '', keepSittings: true });

  set('#f_session', d.session);
  const modeRadio = d.mode ? $(`input[name="f_mode"][value="${CSS.escape(d.mode)}"]`) : null;
  if (modeRadio) modeRadio.checked = true;
  Object.entries({ f_fullname: d.applicant.fullname, f_gender: d.applicant.gender, f_dob: d.applicant.dob, f_pob: d.applicant.pob, lga: d.applicant.lga, state: d.applicant.state, nationality: d.applicant.nationality, phone: d.applicant.phone, email: d.applicant.email, address: d.applicant.address }).forEach(([k, v]) => set('#' + k, v));
  Object.entries({ g_name: d.guardian?.name, g_phone: d.guardian?.phone, g_email: d.guardian?.email, g_occupation: d.guardian?.occupation, g_relation: d.guardian?.relation, g_address: d.guardian?.address }).forEach(([k, v]) => set('#' + k, v));
  if (Array.isArray(d.schools) && d.schools.length) state.schools = d.schools;
  if (Array.isArray(d.sittings) && d.sittings.length && d.sittings[0].rows) state.sittings = d.sittings;
  if (d.photo) setPhoto(d.photo);
  if (Array.isArray(d.certificates)) { state.certificates = d.certificates; renderCertificateList(); }
  set('#f_signature', d.signature); set('#f_signdate', d.signDate);
}

/* ---------- photo ---------- */
function setPhoto(dataUrl) {
  state.photo = dataUrl;
  const img = $('#photoPreview');
  img.src = dataUrl; img.classList.toggle('hidden', !dataUrl);
  $('#photoPlaceholder').classList.toggle('hidden', !!dataUrl);
  $('#photoRemove').classList.toggle('hidden', !dataUrl);
}
function handlePhoto(file) {
  if (!file) return;
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 360, scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    setPhoto(c.toDataURL('image/jpeg', 0.82));
    saveDraft();
    toast(t('wizard.photoAttached'));
  };
  img.src = url;
}

function renderCertificateList() {
  const list = $('#f_certificateList');
  if (!list) return;
  list.innerHTML = (state.certificates || []).map((item) => {
    const label = item.dataBase64 || item.dataUrl ? '' : ' (reattach after reload)';
    return `<li>📎 ${esc(item.name || 'certificate')}${esc(label)}</li>`;
  }).join('');
}

async function handleCertificates(fileList) {
  try {
    const attachments = await readFilesAsAttachments(fileList);
    state.certificates = [...(state.certificates || []), ...attachments].slice(0, 5);
    renderCertificateList();
    saveDraft();
    toast('Certificate(s) attached — they will upload to Drive on submit.');
  } catch (error) {
    toast(error.message || 'Could not attach certificate.', false);
  }
}

/* ---------- printable slip ---------- */
export function slipHTML(app) {
  const a = app.applicant, g = app.guardian;
  const cat = appCat(app);
  const school = cat.kind !== 'diploma';
  const course = findCourseOption(app.course);
  const courseName = course ? courseFullTitle(course) : (app.course || '—');
  const fmtDate = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (_) { return d; } };
  const row = (k, v) => `<tr><th style="width:34%">${esc(k)}</th><td>${esc(v || '—')}</td></tr>`;
  const schools = (app.schools || []).filter((s) => s.name || s.dates || s.cert);
  const sittings = (app.sittings || []).filter((s) => s.rows.some((r) => r.subject.trim()));
  const displayRef = formatApplicationRef(app.ref);

  const headAndTables = `
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start">
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;flex-shrink:0"><picture style="flex-shrink:0"><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" style="height:96px;width:auto" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture><p style="margin:0;font-size:11px;font-weight:800;line-height:1.2;color:#000B5C">RC.8157490</p></div>
      <div style="flex:1 1 160px;min-width:0;text-align:center;overflow-wrap:anywhere">
        <div style="font-family:Arial;font-weight:900;font-size:19px;color:#0D8A43;letter-spacing:.2px">AMRAT COLLEGE</div>
        <div style="font-family:Arial;font-weight:900;font-size:17px;color:#000B5C">KANO</div>
        <div style="font-size:12px;margin-top:3px">${school ? 'SCHOOL ADDRESS: ZUWO, KIRU L.G.A., KANO STATE' : 'ADDRESS: MADOBI L.G.A, ADJACENT MUSUBAHU PETROL STATION, KANO STATE'}</div>
        <div style="font-size:12px;color:#0D8A43;font-weight:bold">Email Address: amcohsat24@gmail.com</div>
        <div style="font-size:12px;font-weight:bold">Phone No: 07061966143, 07030582894</div>
      </div>
      <div style="width:104px;flex-shrink:0">
        ${app.photo ? `<img src="${app.photo}" width="104" height="130" style="width:104px;height:130px;object-fit:cover;border:1.5px solid #333" />`
          : `<div style="width:104px;height:130px;border:1.5px dashed #888;display:flex;align-items:center;justify-content:center;text-align:center;font-size:10px;color:#555;padding:6px">Attach 2 Recent Passports</div>`}
      </div>
    </div>`;

  if (isSssApplication(app)) return sssSlipHTML(app);
  if (isIslamiyyaApplication(app)) return islamiyyaSlipHTML(app);
  if (isOfficialSchoolApplication(app)) return schoolSlipHTML(app);

  if (school) {
    const subs = (app.sittings?.[0]?.rows || []).filter((r) => r.subject || r.grade);
    return `
  <div class="doc" style="border:2px solid #000B5C;padding:20px 22px;max-width:820px;margin:0 auto">
    ${headAndTables}
    <div style="text-align:center;font-weight:900;color:#5b5bd6;text-decoration:underline;font-size:13.5px;margin:14px 0 4px">APPLICATION FORM FOR ADMISSION INTO ${esc(cat.label.toUpperCase())} (AMRAT COLLEGE SCHOOL)</div>
    <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:bold;border-top:1px solid #999;border-bottom:1px solid #999;padding:6px 2px;gap:8px;flex-wrap:wrap">
      <span>FEES: CONFIRM AT SCHOOL OFFICE</span><span>SESSION: ${esc(app.session)}</span><span>REF: ${esc(displayRef)}</span>
    </div>
    <p style="font-size:13px;margin:10px 0"><strong style="color:#9333a6">SECTION:</strong> <strong>${esc(cat.label)}</strong>
      &nbsp;·&nbsp; <strong style="color:#9333a6">CLASS APPLIED FOR:</strong> <strong>${esc(app.course || '—')}</strong></p>
    <p style="font-size:12.5px;margin:0 0 8px"><strong>Schedule:</strong> ${esc(app.mode)} &nbsp;·&nbsp; <strong>Campus:</strong> Zuwo, Kiru L.G.A., Kano</p>

    <h4 style="margin:12px 0 5px;font-size:13px;color:#000B5C">(A) APPLICANT / PUPIL PERSONAL DETAILS</h4>
    <table><tbody>
      ${row('Full Name', a.fullname)}${row('Gender', a.gender)}
      ${row('Date of Birth', a.dob ? fmtDate(a.dob) : '')}${row('Place of Birth', a.pob)}
      ${row('LGA', a.lga)}${row('State', a.state)}${row('Nationality', a.nationality)}
      ${row('Phone Number', a.phone)}${row('Email', a.email)}${row('Residential Address', a.address)}
    </tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#000B5C">(B) PARENT / GUARDIAN DETAILS</h4>
    <table><tbody>
      ${row('Parent/Guardian Full Name', g.name)}${row('Phone Number', g.phone)}${row('Email', g.email)}
      ${row('Occupation', g.occupation)}${row('Relationship', g.relation)}${row('Residential Address', g.address)}
    </tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#0D8A43">PREVIOUS EDUCATIONAL BACKGROUND (IF ANY)</h4>
    <table><thead><tr><th style="width:6%;text-align:center">S/N</th><th>NAME OF SCHOOL ATTENDED</th><th style="width:24%">DATE OF ATTENDANCE</th><th style="width:24%">CERTIFICATE OBTAINED</th></tr></thead>
    <tbody>${(schools.length ? schools : [{ name: '', dates: '', cert: '' }]).map((s, i) => `<tr><td style="text-align:center">${i + 1}</td><td style="height:22px">${esc(s.name)}</td><td>${esc(s.dates)}</td><td>${esc(s.cert)}</td></tr>`).join('')}</tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#0D8A43">${cat.kind === 'islamiyya' ? 'ISLAMIYYA SUBJECTS' : 'SUBJECTS & GRADES (IF PROVIDED)'}</h4>
    <table><thead><tr><th style="width:8%;text-align:center">S/N</th><th>SUBJECT</th><th style="width:24%;text-align:center">GRADE (IF ANY)</th></tr></thead>
    <tbody>${(subs.length ? subs : [{ subject: cat.kind === 'islamiyya' ? (cat.subjects || []).join(', ') : '' }]).map((r, i) => `<tr><td style="text-align:center">${subs.length ? i + 1 : ''}</td><td style="height:20px">${esc(r.subject)}</td><td style="text-align:center">${esc(r.grade || '—')}</td></tr>`).join('')}</tbody></table>

    <h4 style="margin:16px 0 4px;text-align:center;font-size:13px;color:#0284c7;text-decoration:underline">APPLICANT / PARENT STATEMENT — PLEASE READ AND SIGN</h4>
    <p style="font-size:12.5px;line-height:1.55">I, <strong>${esc(a.fullname || '____________________')}</strong>, certify that the information provided above is accurate to the best of my knowledge and that if found otherwise should be the evidence of withdrawal from the school.</p>
    <p class="signature-slot" style="font-size:12.5px"><span>Name: <strong style="font-family:'Segoe Script',cursive">${esc(app.signature)}</strong></span><span>Sign.:</span>${signatureImageHTML('signature-image-form', 'Applicant signature')}<span class="signature-slot-date">Date: ${esc(app.signDate ? fmtDate(app.signDate) : '')}</span></p>

    <div style="border:2px solid #000B5C;margin-top:16px;padding:10px 14px">
      <p style="text-align:center;font-weight:900;color:#0284c7;font-size:12.5px;margin:0 0 8px">OFFICIAL USE ONLY</p>
      <p style="font-size:12.5px;margin:4px 0">1. Credential Verified: __________________________________________________________________</p>
      <p style="font-size:12.5px;margin:4px 0">2. Remark for Admission: _________________________________________________________________</p>
      <p style="font-size:12.5px;margin:4px 0">3. Approved Class: ______________________________________________________________________</p>
      <p class="signature-slot" style="font-size:12.5px;margin:10px 0 2px"><span>Name: ______________________________</span><span>Sign.:</span>${signatureImageHTML('signature-image-form', 'Amrat College official signature')}<span class="signature-slot-date">Date: ______________</span></p>
    </div>
    <p style="font-size:10.5px;color:#666;text-align:center;margin-top:10px">Application Ref: ${esc(displayRef)} · Submitted ${new Date(app.submittedAt).toLocaleString('en-GB')} · ${esc(SCHOOL.rc)} · Health is Wealth</p>
  </div>`;
  }

  return `
  <div class="doc" style="border:2px solid #000B5C;padding:20px 22px;max-width:820px;margin:0 auto">
    ${headAndTables}
    <div style="text-align:center;font-weight:900;color:#5b5bd6;text-decoration:underline;font-size:13.5px;margin:14px 0 4px">APPLICATION FORM FOR ADMISSION INTO DIPLOMA AND REMEDIAL STUDIES PROGRAMMES</div>
    <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:bold;border-top:1px solid #999;border-bottom:1px solid #999;padding:6px 2px">
      <span>NON-REFUNDABLE FEE: ₦5,000</span><span>SESSION: ${esc(app.session)}</span><span>REF: ${esc(displayRef)}</span>
    </div>
    <p style="font-size:13px;margin:10px 0"><strong style="color:#9333a6">COURSE OF YOUR CHOICE:</strong> <strong>${esc(courseName)}</strong>
      &nbsp;·&nbsp; <strong>Study Mode:</strong> ${esc(app.mode)}</p>

    <h4 style="margin:12px 0 5px;font-size:13px;color:#000B5C">(A) APPLICANT PERSONAL DETAILS</h4>
    <table><tbody>
      ${row('Full Name', a.fullname)}${row('Gender', a.gender)}
      ${row('Date of Birth', a.dob ? fmtDate(a.dob) : '')}${row('Place of Birth', a.pob)}
      ${row('LGA', a.lga)}${row('State', a.state)}${row('Nationality', a.nationality)}
      ${row('Phone Number', a.phone)}${row('Email', a.email)}${row('Residential Address', a.address)}
    </tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#000B5C">(B) PARENT / GUARDIAN DETAILS</h4>
    <table><tbody>
      ${row('Parent/Guardian Full Name', g.name)}${row('Phone Number', g.phone)}${row('Email', g.email)}
      ${row('Occupation', g.occupation)}${row('Relationship', g.relation)}${row('Residential Address', g.address)}
    </tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#0D8A43">EDUCATIONAL BACKGROUND</h4>
    <table><thead><tr><th style="width:6%;text-align:center">S/N</th><th>NAME OF SCHOOL ATTENDED</th><th style="width:24%">DATE OF ATTENDANCE</th><th style="width:24%">CERTIFICATE OBTAINED</th></tr></thead>
    <tbody>${(schools.length ? schools : [{ name: '', dates: '', cert: '' }]).map((s, i) => `<tr><td style="text-align:center">${i + 1}</td><td style="height:22px">${esc(s.name)}</td><td>${esc(s.dates)}</td><td>${esc(s.cert)}</td></tr>`).join('')}</tbody></table>

    <h4 style="margin:14px 0 5px;font-size:13px;color:#0D8A43">DETAILS OF CERTIFICATE OBTAINED WITH GRADE</h4>
    <div style="display:flex;gap:14px">
      ${[0, 1].map((si) => { const s = sittings[si]; return `
      <div style="flex:1">
        <p style="font-size:11.5px;font-weight:bold;margin:0 0 4px">${s ? `SITTING ${si + 1} — ${esc(s.body)} ${esc(s.year)} ${s.centre ? '· ' + esc(s.centre) : ''}` : `SITTING ${si + 1}`}</p>
        <table><thead><tr><th style="width:12%;text-align:center">S/N</th><th>SUBJECTS</th><th style="width:20%;text-align:center">GRADE</th></tr></thead>
        <tbody>${Array.from({ length: 9 }, (_, i) => { const r = s?.rows?.[i] || {}; return `<tr><td style="text-align:center">${i + 1}</td><td style="height:20px">${esc(r.subject || '')}</td><td style="text-align:center">${esc(r.grade || '')}</td></tr>`; }).join('')}</tbody></table>
      </div>`; }).join('')}
    </div>

    <h4 style="margin:16px 0 4px;text-align:center;font-size:13px;color:#0284c7;text-decoration:underline">APPLICANT STATEMENT — PLEASE READ AND SIGN</h4>
    <p style="font-size:12.5px;line-height:1.55">I, <strong>${esc(a.fullname)}</strong>, certify that the information provided by me above is accurate to the best of my knowledge and that if found otherwise should be the evidence of my dismissal from the college without refund of fees paid.</p>
    <p class="signature-slot" style="font-size:12.5px"><span>Name: <strong style="font-family:'Segoe Script',cursive">${esc(app.signature)}</strong></span><span>Sign.:</span>${signatureImageHTML('signature-image-form', 'Applicant signature')}<span class="signature-slot-date">Date: ${esc(app.signDate ? fmtDate(app.signDate) : '')}</span></p>

    <div style="border:2px solid #000B5C;margin-top:16px;padding:10px 14px">
      <p style="text-align:center;font-weight:900;color:#0284c7;font-size:12.5px;margin:0 0 8px">OFFICIAL USE ONLY</p>
      <p style="font-size:12.5px;margin:4px 0">1. Credential Verified: __________________________________________________________________</p>
      <p style="font-size:12.5px;margin:4px 0">2. Remark for Admission: _________________________________________________________________</p>
      <p style="font-size:12.5px;margin:4px 0">3. Approved Course: _____________________________________________________________________</p>
      <p class="signature-slot" style="font-size:12.5px;margin:10px 0 2px"><span>Name: ______________________________</span><span>Sign.:</span>${signatureImageHTML('signature-image-form', 'Amrat College official signature')}<span class="signature-slot-date">Date: ______________</span></p>
    </div>
    <p style="font-size:10.5px;color:#666;text-align:center;margin-top:10px">Application Ref: ${esc(displayRef)} · Submitted ${new Date(app.submittedAt).toLocaleString('en-GB')} · ${esc(SCHOOL.rc)} · Health is Wealth</p>
  </div>`;
}

/* ---------- admin portal (Google Sheets, session-gated) ---------- */
let adminTrigger = null;
let adminTab = 'applications';
let adminAppsCache = null;
let adminResultsCache = null;
let adminAuditCache = null;
let adminDataSource = '';
let adminEditingKey = null;
let adminFilters = { klass: '', term: 'First Term', session: '2025/2026' };

function focusableInAdmin(container) {
  if (!container) return [];
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.closest('[hidden]') && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
}

function safeDriveUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch (_) { return ''; }
}

function driveLinksHTML(app) {
  const links = [];
  const add = (label, url, id) => {
    const href = safeDriveUrl(url)
      || (id ? `https://drive.google.com/file/d/${encodeURIComponent(id)}/view` : '');
    if (href) links.push({ label, href });
  };
  add('Passport photo', app.photoLink, app.photoId);
  const files = [...(app.certificateLinks || []), ...(app.documents || [])];
  const seen = new Set();
  files.forEach((file, index) => {
    const key = file.id || file.url || `${file.name}-${index}`;
    if (seen.has(key)) return;
    seen.add(key);
    add(file.name || `Certificate ${index + 1}`, file.url, file.id);
  });
  add('Drive folder', app.driveFolderUrl);
  if (!links.length) return '<p class="mt-1 text-xs text-amber-700">No Drive files yet — sync pending or none uploaded.</p>';
  return `<p class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs"><span class="font-bold text-slate-500">Drive:</span>${links.map((link) => `<a class="drive-link" href="${esc(link.href)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`).join('')}</p>`;
}

function resultKeyOf(record) {
  const rec = normalizeResultRecord(record);
  return `${rec.displayId || rec.id}|${rec.term}|${rec.session}`;
}

function recordByKey(key) {
  return (adminResultsCache || []).find((record) => resultKeyOf(record) === key) || null;
}

function openAdmin() {
  const modal = $('#adminModal');
  adminTrigger = document.activeElement;
  renderAdmin();
  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  modal.querySelector('#adminEmailInput, button[data-close-admin]')?.focus({ preventScroll: true });
}

function closeAdmin() {
  const modal = $('#adminModal');
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.add('hidden');
  if ($('#navDrawer')?.classList.contains('hidden') !== false && $('#applyModal')?.classList.contains('hidden') !== false) {
    document.body.classList.remove('modal-open');
  }
  adminTrigger?.focus?.({ preventScroll: true });
  adminTrigger = null;
}

function renderAdminLogin(message = '') {
  const configured = !!getSyncConfig().endpoint;
  const box = $('#adminContent');
  box.innerHTML = `
    <form id="adminLoginForm" class="mx-auto max-w-md rounded-2xl border border-slate-200 p-5 sm:p-6" novalidate>
      <p class="font-display text-lg font-bold text-navy">Admin sign-in</p>
      <p class="mt-1 text-sm text-slate-500">Applications, scores and releases are protected by the Google Apps Script server session. Nothing is shown until you sign in.</p>
      ${configured ? '' : '<p class="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Google Sheets sync is not configured in this build yet (VITE_GOOGLE_APPS_SCRIPT_URL). See GOOGLE_SHEETS_SETUP.md.</p>'}
      <label class="mt-4 block"><span class="flabel">Admin email</span><input id="adminEmailInput" name="email" type="email" class="field" autocomplete="username" required /></label>
      <label class="mt-3 block"><span class="flabel">Admin PIN</span><input id="adminPinInput" name="pin" type="password" class="field" autocomplete="current-password" required /></label>
      <div id="adminLoginError" class="mt-3 hidden rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert"></div>
      ${message ? `<p class="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">${esc(message)}</p>` : ''}
      <button type="submit" class="btn btn-primary mt-4 w-full">Sign in to Admin Portal</button>
      <p class="mt-3 text-xs text-slate-500" data-sync-status role="status"></p>
    </form>`;
  const err = box.querySelector('#adminLoginError');
  if (err && message) { err.textContent = message; err.classList.remove('hidden'); }
  emitSyncStatus();
}

function unwrapServerApplication(item) {
  if (!item || typeof item !== 'object') return null;
  if (item.application && typeof item.application === 'object') {
    return {
      ...item.application,
      ref: item.ref || item.application.ref,
      displayId: item.displayId || item.application.displayId,
      emailNormalized: item.emailNormalized || item.application.emailNormalized,
      photoLink: item.photoLink || item.application.photoLink || '',
      photoId: item.photoId || item.application.photoId || '',
      certificateLinks: item.certificateLinks || item.application.certificateLinks || [],
      documents: item.documents || item.application.documents || [],
      driveFolderUrl: item.driveFolderUrl || item.application.driveFolderUrl || '',
      status: item.status || item.application.status || '',
    };
  }
  return item;
}

function mergeAdminApps(serverApps) {
  const byRef = new Map();
  (serverApps || []).forEach((item) => {
    const app = unwrapServerApplication(item);
    if (app?.ref) byRef.set(app.ref, app);
  });
  const queuedRefs = new Set(getOutbox()
    .filter((op) => op.action === 'submitApplication' && op.ref)
    .map((op) => op.ref));
  const merged = [...byRef.values()];
  loadApps().forEach((app) => {
    if (app?.ref && !byRef.has(app.ref)) {
      merged.push({ ...app, _pendingSync: queuedRefs.has(app.ref) });
    }
  });
  return merged;
}

async function loadAdminData() {
  const box = $('#adminContent');
  box.innerHTML = '<div class="rounded-xl bg-slate-50 p-10 text-center text-slate-500"><p class="font-display font-bold text-navy">Loading from Google Sheets…</p><p class="mt-1 text-sm">Fetching applications, report sheets and the audit log.</p></div>';
  const [appsResult, resultsResult, auditResult] = await Promise.allSettled([
    fetchApplications(),
    fetchResults(),
    fetchAudit(50),
  ]);
  const serverApps = appsResult.status === 'fulfilled' ? appsResult.value : null;
  const serverResults = resultsResult.status === 'fulfilled' ? resultsResult.value : null;
  adminAppsCache = mergeAdminApps(serverApps || []);
  adminResultsCache = serverResults
    ? serverResults.map(normalizeResultRecord)
    : applyQueuedResultOperations(DEMO_RESULTS);
  adminAuditCache = auditResult.status === 'fulfilled' ? auditResult.value : [];
  adminDataSource = (serverApps || serverResults) ? 'Google Sheets' : 'this device (Sheets unreachable — queued/local data shown)';
  renderAdminPanel();
}

function renderAdmin() {
  if (!getAdminSession()) { renderAdminLogin(); return; }
  if (!adminAppsCache) loadAdminData();
  else renderAdminPanel();
}

function adminHeaderHTML() {
  const session = getAdminSession();
  const tabBtn = (id, label) => `<button type="button" class="btn !px-3 !py-1.5 text-xs ${adminTab === id ? 'btn-primary' : 'btn-outline'}" data-admin-tab="${id}">${label}</button>`;
  return `
    <div class="mb-4 flex flex-wrap items-center gap-2">
      ${tabBtn('applications', 'Applications')}
      ${tabBtn('results', 'Report Sheets')}
      ${tabBtn('audit', 'Audit Log')}
      <span class="ml-auto hidden text-xs text-slate-500 sm:block">${esc(session?.email || '')}</span>
      <button type="button" class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-retry>Retry sync</button>
      <button type="button" class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-refresh>Refresh</button>
      <button type="button" class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-logout>Sign out</button>
    </div>
    <p class="mb-4 text-xs font-medium text-slate-500">Source: ${esc(adminDataSource || 'Google Sheets')} · <span data-sync-status role="status"></span></p>`;
}

function adminApplicationsHTML() {
  const apps = adminAppsCache || [];
  if (!apps.length) {
    return '<div class="rounded-xl bg-slate-50 p-10 text-center text-slate-500"><p class="font-display font-bold text-navy">No applications yet</p><p class="mt-1 text-sm">Submitted applications from Google Sheets will appear here.</p></div>';
  }
  return `
    <div class="mb-4 flex flex-wrap items-center gap-2">
      <span class="rounded-full bg-med-light px-3 py-1 text-xs font-bold text-med-dark">${apps.length} application${apps.length > 1 ? 's' : ''}</span>
    </div>
    <div class="space-y-3">
      ${apps.map((rawApp) => {
        const app = unwrapServerApplication(rawApp) || rawApp;
        const applicant = app.applicant || {};
        const course = findCourseOption(app.course);
        const label = course ? courseFullTitle(course) : (appCat(app).kind !== 'diploma' ? fullCourseName(app.course, app.category) : app.course);
        const ref = app.ref || app.formNumber || '';
        const email = normalizeEmail(applicant.email || app.emailNormalized || '');
        const photoId = app.photoId || app.photoFileId || '';
        const photoThumb = photoId ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(photoId)}&sz=160` : '';
        const photoSrc = app.photo || photoThumb;
        return `<article class="rounded-xl border border-slate-200 p-4 transition hover:border-med hover:shadow-card">
          <div class="flex flex-wrap items-start gap-3">
            ${photoSrc ? `<img src="${esc(photoSrc)}" width="44" height="56" loading="lazy" decoding="async" class="h-14 w-11 rounded object-cover ring-1 ring-slate-200" alt="" onerror="this.remove()" />` : `<span class="flex h-14 w-11 items-center justify-center rounded bg-slate-100 text-[9px] font-bold text-slate-500">NO PHOTO</span>`}
            <div class="min-w-0 flex-1">
              <p class="truncate font-display font-bold text-navy">${esc(applicant.fullname || app.studentName || '—')} ${app.demo ? '<span class="ml-1 rounded bg-accent-light px-1.5 py-0.5 text-[10px] font-bold text-accent-dark">DEMO</span>' : ''} ${app._pendingSync ? '<span class="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">SYNC QUEUED</span>' : ''}</p>
              <p class="truncate text-sm text-slate-500">${esc(label || '—')} · ${esc(app.mode || '')}</p>
              <p class="mt-0.5 text-xs text-slate-500">${esc(displayIdForRef(ref))} · stored ref ${esc(formatApplicationRef(ref))} · ${esc(app.session || '')} · ${app.submittedAt ? new Date(app.submittedAt).toLocaleDateString('en-GB') : ''}${email ? ` · ${esc(email)}` : ''}</p>
              ${driveLinksHTML(app)}
            </div>
            <div class="flex shrink-0 flex-wrap gap-2">
              <button class="btn btn-primary !px-3 !py-1.5 text-xs" data-admin-view="${esc(ref)}">View Slip</button>
              <button class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-print="${esc(ref)}">Print</button>
              <button class="btn !px-3 !py-1.5 text-xs !bg-red-50 !text-red-600 hover:!bg-red-100" data-admin-del="${esc(ref)}">Delete</button>
            </div>
          </div>
        </article>`;
      }).join('')}
    </div>`;
}

function scoreInputsHTML(subjects, scores, kind) {
  return subjects.map((subject, index) => {
    const score = scores?.[index] || {};
    return `<div class="grid grid-cols-[minmax(0,1fr)_62px_62px] items-center gap-2">
      <span class="score-row-label text-xs font-semibold text-slate-700">${esc(subject)}</span>
      <input name="${kind}ca${index}" type="number" min="0" max="40" step="any" class="field score-input !py-1.5 text-sm" value="${esc(score.ca ?? '')}" aria-label="${esc(subject)} C.A." />
      <input name="${kind}ex${index}" type="number" min="0" max="60" step="any" class="field score-input !py-1.5 text-sm" value="${esc(score.exam ?? '')}" aria-label="${esc(subject)} Exam" />
    </div>`;
  }).join('');
}

function adminResultEditorHTML(record) {
  const rec = normalizeResultRecord(record);
  const classOptions = [...new Set([rec.klass, ...CLASSES].filter(Boolean))];
  const termOptions = ['First Term', 'Second Term', 'Third Term'];
  return `
  <form id="adminResultEditor" class="mt-4 rounded-2xl border-2 border-navy/15 bg-slate-50/60 p-4 sm:p-5" novalidate>
    <input type="hidden" name="studentId" value="${esc(rec.id)}" />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="font-display font-bold text-navy">Edit report — ${esc(rec.name)}</p>
      <span class="rounded-full px-2.5 py-1 text-[11px] font-bold ${rec.releaseStatus === 'RELEASED' ? 'bg-med-light text-med-dark' : 'bg-amber-100 text-amber-800'}">${esc(rec.releaseStatus)}</span>
    </div>
    <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label><span class="flabel">Student name</span><input name="studentName" class="field" value="${esc(rec.name)}" required /></label>
      <label><span class="flabel">Student / Admission ID</span><input class="field bg-slate-100" value="${esc(rec.displayId || rec.id)}" readonly /></label>
      <label><span class="flabel">Parent email (normalized)</span><input name="studentEmail" type="email" class="field" value="${esc(rec.email)}" /></label>
      <label><span class="flabel">Lookup PIN (blank keeps current)</span><input name="lookupPin" type="password" inputmode="numeric" class="field" placeholder="••••" autocomplete="new-password" /></label>
      <label><span class="flabel">Class</span><select name="klass" class="field">${classOptions.map((c) => `<option ${c === rec.klass ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label><span class="flabel">Term</span><select name="term" class="field">${termOptions.map((c) => `<option ${c === rec.term ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label><span class="flabel">Session</span><input name="session" class="field" value="${esc(rec.session)}" required /></label>
      <label><span class="flabel">No. in class</span><input name="noInClass" type="number" min="0" class="field" value="${esc(rec.noInClass ?? '')}" /></label>
      <label><span class="flabel">Position</span><input name="position" type="number" min="0" class="field" value="${esc(rec.position ?? '')}" /></label>
      <label><span class="flabel">Islamiyya class</span><input name="islKlass" class="field" value="${esc(rec.islamiyya?.klass || rec.klass)}" /></label>
      <label><span class="flabel">Islamiyya no. in class</span><input name="islNo" type="number" min="0" class="field" value="${esc(rec.islamiyya?.noInClass ?? '')}" /></label>
      <label><span class="flabel">Islamiyya position</span><input name="islPos" type="number" min="0" class="field" value="${esc(rec.islamiyya?.position ?? '')}" /></label>
      <label class="sm:col-span-2"><span class="flabel">Class teacher's comment</span><textarea name="classComment" rows="2" class="field">${esc(rec.classComment)}</textarea></label>
      <label class="sm:col-span-2"><span class="flabel">Head teacher's comment</span><textarea name="headComment" rows="2" class="field">${esc(rec.headComment)}</textarea></label>
      <label><span class="flabel">Next term begins on</span><input name="nextTerm" class="field" value="${esc(rec.nextTerm)}" /></label>
      <label><span class="flabel">Report date</span><input name="reportDate" class="field" value="${esc(rec.date)}" /></label>
      <label><span class="flabel">Release status</span><select name="releaseStatus" class="field"><option value="DRAFT" ${rec.releaseStatus !== 'RELEASED' ? 'selected' : ''}>DRAFT</option><option value="RELEASED" ${rec.releaseStatus === 'RELEASED' ? 'selected' : ''}>RELEASED</option></select></label>
    </div>
    <div class="mt-5 grid gap-5 lg:grid-cols-2">
      <section>
        <h4 class="font-display text-sm font-bold text-navy">General subjects (C.A. /40 + Exam /60)</h4>
        <div class="mt-2 space-y-1.5">${scoreInputsHTML(GENERAL_SUBJECTS, rec.general, 'g')}</div>
      </section>
      <section>
        <h4 class="font-display text-sm font-bold text-navy">Islamiyya scores</h4>
        <div class="mt-2 space-y-1.5">${scoreInputsHTML(ISLAMIYYA_SUBJECTS, rec.islamiyya?.scores, 'i')}</div>
      </section>
    </div>
    <div class="mt-5 flex flex-wrap items-center gap-2">
      <button type="submit" class="btn btn-primary !px-4 !py-2 text-sm">Save to Google Sheets</button>
      <button type="button" class="btn btn-outline !px-4 !py-2 text-sm" data-admin-cancel-edit>Cancel</button>
      <span class="text-xs text-slate-500">Totals and grades are recomputed by the server on save.</span>
    </div>
  </form>`;
}

function adminResultsHTML() {
  const records = (adminResultsCache || []).map(normalizeResultRecord);
  const filtered = records.filter((r) =>
    (!adminFilters.klass || r.klass === adminFilters.klass)
    && (!adminFilters.term || r.term === adminFilters.term)
    && (!adminFilters.session || r.session === adminFilters.session));
  const editing = adminEditingKey ? recordByKey(adminEditingKey) : null;
  return `
    <div class="mb-4 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3">
      <label><span class="flabel">Class</span><select id="adminFilterClass" class="field"><option value="">All classes</option>${CLASSES.map((c) => `<option ${adminFilters.klass === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label><span class="flabel">Term</span><select id="adminFilterTerm" class="field">${['First Term', 'Second Term', 'Third Term'].map((c) => `<option ${adminFilters.term === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label><span class="flabel">Session</span><input id="adminFilterSession" class="field" value="${esc(adminFilters.session)}" /></label>
      <div class="flex flex-wrap gap-2 sm:col-span-3">
        <button type="button" class="btn btn-green !px-3 !py-1.5 text-xs" data-admin-bulk-release="RELEASED">Release class/term</button>
        <button type="button" class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-bulk-release="DRAFT">Revoke class/term</button>
        <span class="text-xs text-slate-500">${filtered.length} report sheet(s) match. Parents only see RELEASED sheets.</span>
      </div>
    </div>
    ${editing ? adminResultEditorHTML(editing) : ''}
    <div class="mt-4 space-y-3">
      ${filtered.length ? filtered.map((rec) => {
        const key = resultKeyOf(rec);
        const released = rec.releaseStatus === 'RELEASED';
        return `<article class="rounded-xl border border-slate-200 p-4">
          <div class="flex flex-wrap items-start gap-3">
            <div class="min-w-0 flex-1">
              <p class="font-display font-bold text-navy">${esc(rec.name)} <span class="ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${released ? 'bg-med-light text-med-dark' : 'bg-amber-100 text-amber-800'}">${esc(rec.releaseStatus)}</span></p>
              <p class="text-sm text-slate-500">${esc(rec.displayId || rec.id)} · ${esc(rec.klass)} · ${esc(rec.term)} · ${esc(rec.session)}</p>
              <p class="mt-0.5 text-xs text-slate-500">${rec.email ? `${esc(rec.email)} · ` : ''}${released && rec.releasedAt ? `Released ${esc(rec.releasedAt)} by ${esc(rec.releasedBy || 'admin')}` : 'Not visible to parents yet'}</p>
            </div>
            <div class="flex shrink-0 flex-wrap gap-2">
              <button type="button" class="btn btn-outline !px-3 !py-1.5 text-xs" data-admin-edit-result="${esc(key)}">Edit scores</button>
              <button type="button" class="btn ${released ? 'btn-outline' : 'btn-green'} !px-3 !py-1.5 text-xs" data-admin-release-one="${esc(key)}" data-release-status="${released ? 'DRAFT' : 'RELEASED'}">${released ? 'Revoke' : 'Release'}</button>
              <button type="button" class="btn btn-primary !px-3 !py-1.5 text-xs" data-admin-print-result="${esc(key)}">Print</button>
            </div>
          </div>
        </article>`;
      }).join('') : '<div class="rounded-xl bg-slate-50 p-8 text-center text-slate-500">No report sheets match this class/term/session.</div>'}
    </div>`;
}

function adminAuditHTML() {
  const rows = adminAuditCache || [];
  if (!rows.length) return '<div class="rounded-xl bg-slate-50 p-10 text-center text-slate-500"><p class="font-display font-bold text-navy">No audit entries loaded</p><p class="mt-1 text-sm">Creates, uploads, saves and releases will appear here from the audit_log sheet.</p></div>';
  return `<div class="space-y-2">${rows.map((row) => `
    <article class="rounded-xl border border-slate-200 px-4 py-3">
      <p class="text-sm"><strong class="text-navy">${esc(row.action || '')}</strong> <span class="text-slate-500">· ${esc(row.entityType || '')} ${esc(row.entityId || '')}</span></p>
      <p class="mt-0.5 text-xs text-slate-500">${esc(row.timestamp || '')} · ${esc(row.actorEmail || '')} · ${esc(row.actorRole || '')}${row.operationId ? ` · op ${esc(row.operationId)}` : ''}</p>
    </article>`).join('')}</div>`;
}

function renderAdminPanel() {
  const box = $('#adminContent');
  if (!box) return;
  const body = adminTab === 'results'
    ? adminResultsHTML()
    : adminTab === 'audit' ? adminAuditHTML() : adminApplicationsHTML();
  box.innerHTML = adminHeaderHTML() + body;
  emitSyncStatus();
}

async function handleAdminLoginSubmit(form) {
  const email = form.elements.email?.value || '';
  const pin = form.elements.pin?.value || '';
  const err = form.querySelector('#adminLoginError');
  try {
    await loginAdmin({ email, pin });
    adminAppsCache = null;
    adminResultsCache = null;
    adminAuditCache = null;
    adminTab = 'applications';
    await loadAdminData();
    toast('Admin signed in.');
  } catch (error) {
    if (err) {
      err.textContent = error.message || 'Sign-in failed.';
      err.classList.remove('hidden');
    }
  }
}

async function handleAdminResultSubmit(form) {
  const existing = recordByKey(adminEditingKey) || {};
  const base = normalizeResultRecord(existing);
  const get = (name) => (form.elements[name]?.value || '').trim();
  const num = (value) => (value === '' ? '' : Number(value));
  const readScores = (subjects, kind) => subjects.map((subject, index) => {
    const caRaw = form.elements[`${kind}ca${index}`]?.value.trim() || '';
    const exRaw = form.elements[`${kind}ex${index}`]?.value.trim() || '';
    if ((caRaw !== '' && (Number(caRaw) < 0 || Number(caRaw) > 40))
      || (exRaw !== '' && (Number(exRaw) < 0 || Number(exRaw) > 60))) {
      throw new Error(`Check ${subject}: C.A. must be 0–40 and Exam 0–60.`);
    }
    return { ca: num(caRaw), exam: num(exRaw) };
  });
  let general;
  let islamiyyaScores;
  try {
    general = readScores(GENERAL_SUBJECTS, 'g');
    islamiyyaScores = readScores(ISLAMIYYA_SUBJECTS, 'i');
  } catch (error) {
    toast(error.message, false);
    return;
  }
  const record = {
    ...base,
    id: get('studentId') || base.id,
    name: get('studentName') || base.name,
    email: normalizeEmail(get('studentEmail')),
    klass: get('klass'),
    term: get('term'),
    session: get('session'),
    noInClass: num(get('noInClass')),
    position: num(get('position')),
    general,
    islamiyya: {
      klass: get('islKlass'),
      noInClass: num(get('islNo')),
      position: num(get('islPos')),
      scores: islamiyyaScores,
    },
    classComment: get('classComment'),
    headComment: get('headComment'),
    nextTerm: get('nextTerm'),
    date: get('reportDate'),
    releaseStatus: get('releaseStatus') || base.releaseStatus,
    lookupPin: get('lookupPin'),
  };
  if (!record.lookupPin && !record.email) {
    toast('Set a parent PIN or parent email so the parent checker can verify this report.', false);
    return;
  }
  const { settled } = queueResultSave(record, { lookupPin: record.lookupPin || undefined });
  await settled;
  adminEditingKey = null;
  await loadAdminData();
  toast(getOutbox().length ? 'Report saved on this device — waiting to sync to Sheets.' : 'Report saved to Google Sheets.', !getOutbox().length);
}

async function handleAdminRelease(target, status, label) {
  const { settled } = queueRelease(target, status);
  await settled;
  await loadAdminData();
  toast(getOutbox().length ? `${label} queued — will sync to Sheets.` : `${label} saved to Google Sheets.`, !getOutbox().length);
}

function adminAppByRef(ref) {
  const apps = adminAppsCache || loadApps();
  return apps.map(unwrapServerApplication).find((app) => app && (app.ref === ref || app.formNumber === ref)) || null;
}

function handleAdminDelete(ref) {
  if (!confirm('Delete this application? It will be marked deleted in Google Sheets and recorded in the audit log.')) return;
  enqueueOperation({
    action: 'deleteApplication',
    operationId: `delete-${ref}-${Date.now()}`,
    ref,
  });
  processOutbox().catch(() => {});
  saveApps(loadApps().filter((app) => app.ref !== ref));
  if (adminAppsCache) adminAppsCache = adminAppsCache.filter((app) => (unwrapServerApplication(app)?.ref || app.ref) !== ref);
  renderAdminPanel();
  toast('Application deleted and queued for Sheets audit.');
}

/* ---------- submit ---------- */
function submitApp(e) {
  e.preventDefault();
  for (let s = 1; s <= 5; s++) {
    const errs = validateStep(s);
    if (errs.length) { goStep(s); showErrs(errs); return; }
  }
  const d = gather();
  if (d.applicant) d.applicant.email = normalizeEmail(d.applicant.email);
  if (d.guardian) d.guardian.email = normalizeEmail(d.guardian.email);
  const apps = loadApps();
  const ref = `AMRAT/${(d.session || '2026').slice(0, 4)}/${String(apps.length + 1).padStart(4, '0')}`;
  const submitted = { ...d, ref, submittedAt: new Date().toISOString() };
  queueApplication(submitted);
  const app = { ...submitted, displayId: displayIdForRef(ref), certificates: attachmentMetadata(submitted.certificates || []) };
  apps.unshift(app);
  try { localStorage.setItem(LS_APPS, JSON.stringify(apps)); } catch (_) { toast('Application kept this session only (storage full).', false); }
  try { localStorage.removeItem(LS_DRAFT); } catch (_) {}

  $('#successRef').textContent = ref;
  $('#slipPreview').innerHTML = slipHTML(app);
  $('#printSlipBtn').onclick = () => printHTML(slipHTML(app));
  $('#wizardCard').classList.add('hidden');
  const panel = $('#successPanel');
  panel.classList.remove('hidden');
  panel.scrollIntoView({ behavior: 'smooth' });
  toast('Application submitted — Ref: ' + ref);
}

/* ---------- init ---------- */
export function initWizard() {
  initSchoolAdmission({ loadApps });
  initSssAdmission({ loadApps });
  initIslamiyyaAdmission({ loadApps });
  const catSel = $('#f_category');
  catSel.innerHTML = ADMISSION_CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  catSel.value = 'diploma';
  syncCategoryUI('diploma', { courseValue: '', keepSittings: true });
  $('#f_signdate').value = new Date().toISOString().slice(0, 10);

  restoreDraft();
  renderSchools();
  renderSittings();
  goStep(1, false);

  onLanguageChange(() => {
    const catId = currentCatId();
    const courseVal = val('#f_course');
    const modeVal = $('input[name="f_mode"]:checked')?.value || '';
    syncCategoryUI(catId, { courseValue: courseVal, modeValue: modeVal, keepSittings: true });
    renderSchools();
    goStep(state.step, false);
  });

  catSel.addEventListener('change', () => {
    syncCategoryUI(catSel.value, { preselectDefault: true });
    saveDraft();
  });

  // A class chosen in the legacy school form can enter the official shared
  // form (JSS), while SSS is handed off to its dedicated admission module.
  $('#f_course').addEventListener('change', () => {
    captureSssTransition();
    captureIslamiyyaTransition();
    captureSchoolTransition();
    const catId = currentCatId();
    const course = val('#f_course');
    syncSchoolAdmission(catId, course);
    syncSssAdmission(catId, course);
    syncIslamiyyaAdmission(catId, course);
    if (isSssAdmissionActive()) $('#admissionPageSubtitle').textContent = t('sss.pageSubtitle');
    else if (isIslamiyyaAdmissionActive()) $('#admissionPageSubtitle').textContent = t('islamiyya.pageSubtitle');
    else if (isSchoolAdmissionActive()) $('#admissionPageSubtitle').textContent = t('school.pageSubtitle');
    saveDraft();
  });

  // The dedicated form uses one selector for all requested classes. Keep the
  // legacy select synchronized so drafts/admin records retain their schema.
  document.addEventListener('school-class-selected', (event) => {
    const { category, course } = event.detail || {};
    if (!ADMISSION_CATEGORIES.some((c) => c.id === category)) return;
    syncCategoryUI(category, { courseValue: course, keepSittings: true });
    saveDraft();
  });

  // delegated dynamic-table input handling
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.dataset) return;
    if (t.dataset.sch !== undefined) state.schools[+t.dataset.sch][t.dataset.k] = t.value;
    if (t.dataset.sit !== undefined) state.sittings[+t.dataset.sit].rows[+t.dataset.row][t.dataset.k] = t.value;
    if (t.dataset.sitbody !== undefined) state.sittings[+t.dataset.sitbody].body = t.value;
    if (t.dataset.sityear !== undefined) state.sittings[+t.dataset.sityear].year = t.value;
    if (t.dataset.sitcentre !== undefined) state.sittings[+t.dataset.sitcentre].centre = t.value;
    if (t.closest('#wizardForm')) saveDraft();
  });
  document.addEventListener('click', (e) => {
    const del = e.target.closest('[data-delsch]');
    if (del) { state.schools.splice(+del.dataset.delsch, 1); renderSchools(); saveDraft(); }
  });
  $('#addSchoolBtn').addEventListener('click', () => {
    if (state.schools.length < 5) { state.schools.push({ name: '', dates: '', cert: '' }); renderSchools(); saveDraft(); }
  });

  // photo
  $('#photoBox').addEventListener('click', () => $('#f_photo').click());
  $('#f_photo').addEventListener('change', (e) => handlePhoto(e.target.files[0]));
  $('#photoRemove').addEventListener('click', (e) => { e.stopPropagation(); setPhoto(''); saveDraft(); });
  $('#f_certificates')?.addEventListener('change', (e) => { handleCertificates(e.target.files); e.target.value = ''; });
  renderCertificateList();

  // nav buttons
  $('#wBack').addEventListener('click', () => {
    if (state.step > 1) goStep(state.step - 1);
    else document.dispatchEvent(new CustomEvent('admissions-back'));
  });
  $('#wNext').addEventListener('click', () => {
    const errs = validateStep(state.step);
    if (errs.length) return showErrs(errs);
    if (state.step < 5) goStep(state.step + 1);
  });
  $('#wizardForm').addEventListener('submit', submitApp);

  // clear field error highlight as user fixes
  document.addEventListener('input', (e) => { if (e.target?.classList?.contains('field-error')) e.target.classList.remove('field-error'); });

  // prefill from category picker (all 5 categories supported)
  document.addEventListener('apply-category', (e) => {
    const id = e.detail;
    if (!ADMISSION_CATEGORIES.some((c) => c.id === id)) return;
    openFormFreshView();
    syncCategoryUI(id, { courseValue: '', preselectDefault: true });
    goStep(1, false);
    saveDraft();
  });

  // prefill course from program cards
  document.addEventListener('apply-course', (e) => {
    const id = e.detail;
    if (findCourseOption(id)) {
      openFormFreshView();
      syncCategoryUI('diploma', { courseValue: id, preselectDefault: true });
      $('#f_course').value = id;
      goStep(1, false);
    }
    saveDraft();
  });

  // back from printable slip preview to wizard Step 5 review
  $('#backToFormBtn')?.addEventListener('click', () => {
    openFormFreshView();
    goStep(5);
  });

  // admin
  document.addEventListener('dedicated-admin', openAdmin);
  $('#openAdmin')?.addEventListener('click', openAdmin);
  $('#viewAdminBtn2')?.addEventListener('click', openAdmin);
  $$('[data-close-admin]').forEach((el) => el.addEventListener('click', closeAdmin));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAdmin();
    else if (e.key === 'Tab') {
      const modal = $('#adminModal');
      if (!modal || modal.classList.contains('hidden')) return;
      const f = focusableInAdmin(modal);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus({ preventScroll: true }); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus({ preventScroll: true }); }
    }
  });
  $('#adminContent').addEventListener('click', async (e) => {
    const tab = e.target.closest('[data-admin-tab]');
    if (tab) { adminTab = tab.dataset.adminTab; renderAdminPanel(); return; }
    if (e.target.closest('[data-admin-logout]')) {
      clearAdminSession();
      adminAppsCache = null; adminResultsCache = null; adminAuditCache = null; adminEditingKey = null;
      renderAdminLogin('You have been signed out.');
      return;
    }
    if (e.target.closest('[data-admin-retry]')) {
      await processOutbox();
      await loadAdminData();
      return;
    }
    if (e.target.closest('[data-admin-refresh]')) { await loadAdminData(); return; }
    if (e.target.closest('[data-admin-cancel-edit]')) { adminEditingKey = null; renderAdminPanel(); return; }

    const editResult = e.target.closest('[data-admin-edit-result]');
    if (editResult) {
      adminEditingKey = editResult.dataset.adminEditResult;
      renderAdminPanel();
      $('#adminResultEditor')?.querySelector('input[name="studentName"]')?.focus({ preventScroll: true });
      return;
    }
    const releaseOne = e.target.closest('[data-admin-release-one]');
    if (releaseOne) {
      const record = recordByKey(releaseOne.dataset.adminReleaseOne);
      if (!record) return;
      const status = releaseOne.dataset.releaseStatus;
      await handleAdminRelease(
        { id: record.id, ref: record.ref, term: record.term, session: record.session },
        status,
        status === 'RELEASED' ? 'Release' : 'Revoke',
      );
      return;
    }
    const bulkRelease = e.target.closest('[data-admin-bulk-release]');
    if (bulkRelease) {
      const status = bulkRelease.dataset.adminBulkRelease;
      const target = { klass: adminFilters.klass, term: adminFilters.term, session: adminFilters.session };
      if (!target.klass) { toast('Choose a class first, then release/revoke the whole class/term.', false); return; }
      await handleAdminRelease(target, status, status === 'RELEASED' ? 'Class release' : 'Class revoke');
      return;
    }
    const printResult = e.target.closest('[data-admin-print-result]');
    if (printResult) {
      const record = recordByKey(printResult.dataset.adminPrintResult);
      if (record) printHTML(reportHTML(normalizeResultRecord(record)));
      return;
    }

    const view = e.target.closest('[data-admin-view]');
    const print = e.target.closest('[data-admin-print]');
    const del = e.target.closest('[data-admin-del]');
    if (view) {
      const app = adminAppByRef(view.dataset.adminView);
      if (app) $('#adminContent').innerHTML = `<div class="mb-4 flex flex-wrap items-center justify-between gap-3"><button type="button" class="btn btn-outline !py-1.5 text-xs" id="adminBack">← Back to Applications</button><button type="button" class="btn btn-primary !py-1.5 text-xs" data-admin-print="${esc(app.ref)}">Print Slip</button></div>` + slipHTML(app);
    }
    if (e.target.closest('#adminBack')) renderAdminPanel();
    if (print) { const app = adminAppByRef(print.dataset.adminPrint); if (app) printHTML(slipHTML(app)); }
    if (del) handleAdminDelete(del.dataset.adminDel);
  });
  $('#adminContent').addEventListener('change', (e) => {
    if (e.target.id === 'adminFilterClass' || e.target.id === 'adminFilterTerm' || e.target.id === 'adminFilterSession') {
      adminFilters = {
        klass: $('#adminFilterClass')?.value || '',
        term: $('#adminFilterTerm')?.value || '',
        session: $('#adminFilterSession')?.value || '',
      };
      renderAdminPanel();
    }
  });
  $('#adminContent').addEventListener('submit', async (e) => {
    if (e.target.id === 'adminLoginForm') { e.preventDefault(); await handleAdminLoginSubmit(e.target); }
    else if (e.target.id === 'adminResultEditor') { e.preventDefault(); await handleAdminResultSubmit(e.target); }
  });

  // new application reset
  $('#newAppBtn').addEventListener('click', () => {
    openFormFreshView();
    $('#wizardForm').reset();
    state.schools = emptySchools();
    syncCategoryUI('diploma', { courseValue: '', preselectDefault: false });
    $('#f_session').value = '2026/2027';
    $('#f_nationality').value = 'Nigerian'; $('#f_state').value = 'Kano';
    $('#f_signdate').value = new Date().toISOString().slice(0, 10);
    state.certificates = []; renderCertificateList();
    setPhoto(''); renderSchools();
    goStep(1);
  });
}
