import { OFFICIAL_SCHOOL_CLASSES, findAdmissionCategory, formatApplicationRef } from './data.js';
import { esc, printHTML, toast, signatureImageHTML, bindShareButton, pdfFilename } from './print.js';
import { collectCertificateAttachments, storedCertificates, certListHTML, certSlipHTML } from './certificate-attach.js';
import { t, onLanguageChange } from './i18n.js';

const $ = (selector, root = document) => root.querySelector(selector);
const LS_APPS = 'amcohsat_applications_v1';
const LS_DRAFT = 'amcohsat_draft_v1';
const SCHOOL_MODE = 'School Day (Monday – Friday)';
const SSS_OPTIONS = [1, 2, 3].map((n) => ({
  value: `SSS ${n}`,
  label: `SSS ${n}`,
  category: 'secondary',
  official: false,
}));
const ALL_SCHOOL_OPTIONS = [
  ...OFFICIAL_SCHOOL_CLASSES.map((option) => ({ ...option, official: true })),
  ...SSS_OPTIONS,
];

let loadApplications = () => {
  try { return JSON.parse(localStorage.getItem(LS_APPS) || '[]'); } catch (_) { return []; }
};
let activeKey = null;
let currentApp = null;
let transitionDraft = null;
let schoolPhoto = '';
let schoolCertificates = [];
let draftTimer;
let initialized = false;

const value = (selector) => ($(selector)?.value || '').trim();
const setValue = (selector, next) => {
  const el = $(selector);
  if (el && next !== undefined && next !== null) el.value = next;
};

/* ---------- class and category compatibility ---------- */
export function officialSchoolClass(courseValue) {
  const wanted = String(courseValue ?? '').trim();
  return OFFICIAL_SCHOOL_CLASSES.find((option) =>
    option.value === wanted || option.aliases?.includes(wanted)) || null;
}

/* The retired grouped 'Secondary School' value is not a picker choice any
   more; form controls fall back to JSS 1 while stored records still
   resolve and print through officialSchoolClass. */
function schoolSelectValue(option) {
  return option?.value === 'Secondary School' ? 'JSS 1' : option?.value;
}

function targetClassForCategory(catId, courseValue) {
  const option = officialSchoolClass(courseValue);
  if (!option) return null;
  // nursery-primary is a legacy alias used by older drafts. The class itself
  // determines the canonical category without changing the stored draft.
  if (catId === 'nursery-primary') return option;
  return findAdmissionCategory(catId).id === option.category ? option : null;
}

export function isOfficialSchoolApplication(app) {
  if (!app) return false;
  const option = officialSchoolClass(app.course);
  if (!option) return false;
  const rawCategory = app.category || 'diploma';
  if (rawCategory === 'nursery-primary') return true;
  return findAdmissionCategory(rawCategory).id === option.category;
}

/* ---------- draft and form-number helpers ---------- */
function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(LS_DRAFT) || 'null');
    return draft && typeof draft === 'object' ? draft : null;
  } catch (_) { return null; }
}

function draftMatches(draft, option) {
  if (!draft) return false;
  const draftOption = officialSchoolClass(draft.course);
  if (!draftOption) return false;
  if (draftOption.value !== option.value
    && !(draftOption.value === 'Secondary School' && option.value === 'JSS 1')) return false;
  if (draft.category === 'nursery-primary') return true;
  return findAdmissionCategory(draft.category || 'diploma').id === option.category;
}

/* Capture the legacy school fields before syncCategoryUI changes the hidden
   select. This is used only when moving an SSS entry into the requested secondary-school
   flow; college and Islamiyya entries are not carried across. */
export function captureSchoolTransition() {
  if (isSchoolAdmissionActive()) return;
  const category = value('#f_category') || 'diploma';
  const course = value('#f_course');
  if (findAdmissionCategory(category).kind === 'diploma') {
    transitionDraft = null;
    return;
  }
  const preview = $('#photoPreview');
  transitionDraft = {
    category,
    course,
    session: value('#f_session'),
    mode: $('input[name="f_mode"]:checked')?.value || '',
    photo: preview && !preview.classList.contains('hidden') ? preview.src : '',
    applicant: {
      fullname: value('#f_fullname'), gender: value('#f_gender'), dob: value('#f_dob'),
      address: value('#f_address'), pob: value('#f_pob'), lga: value('#f_lga'),
      state: value('#f_state'), nationality: value('#f_nationality'),
      phone: value('#f_phone'), email: value('#f_email'),
    },
    guardian: {
      name: value('#g_name'), phone: value('#g_phone'), address: value('#g_address'),
      occupation: value('#g_occupation'), email: value('#g_email'), relation: value('#g_relation'),
      dob: '', state: '', nationality: '', lga: '',
    },
    schools: [{ name: value('#schoolsBody [data-sch="0"][data-k="name"]'), dates: '', cert: '' }],
  };
}

function nextFormNumber(session = value('#schoolSession') || '2026/2027') {
  let count = 0;
  try {
    const apps = loadApplications();
    count = Array.isArray(apps) ? apps.length : 0;
  } catch (_) { count = 0; }
  const year = String(session).slice(0, 4) || '2026';
  return `AMRAT/${year}/${String(count + 1).padStart(4, '0')}`;
}

function setFormNumberInput(raw) {
  const input = $('#schoolFormNo');
  if (!input) return;
  const stored = String(raw ?? '');
  input.value = formatApplicationRef(stored);
  if (input.value === stored) delete input.dataset.storedFormNumber;
  else input.dataset.storedFormNumber = stored;
}

function storedFormNumberValue() {
  const input = $('#schoolFormNo');
  return input?.dataset.storedFormNumber || value('#schoolFormNo');
}

function updateFormNumber() {
  setFormNumberInput(nextFormNumber());
}

function clearFormErrors() {
  document.querySelectorAll('#schoolAdmissionForm .field-error').forEach((el) => el.classList.remove('field-error'));
  const box = $('#schoolFormError');
  if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
}

function setPhoto(dataUrl) {
  schoolPhoto = dataUrl || '';
  const img = $('#schoolPhotoPreview');
  if (img) {
    if (schoolPhoto) img.src = schoolPhoto;
    else img.removeAttribute('src');
    img.classList.toggle('hidden', !schoolPhoto);
  }
  $('#schoolPhotoPlaceholder')?.classList.toggle('hidden', !!schoolPhoto);
  $('#schoolPhotoRemove')?.classList.toggle('hidden', !schoolPhoto);
}

function resetSchoolForm(option) {
  const form = $('#schoolAdmissionForm');
  if (!form) return;
  form.reset();
  setPhoto('');
  schoolCertificates = [];
  renderCertificateList();
  clearFormErrors();
  setValue('#schoolClass', schoolSelectValue(option));
  setValue('#schoolSession', '2026/2027');
  updateFormNumber();
}

function populateDraft(draft, option) {
  const form = $('#schoolAdmissionForm');
  if (!form) return;
  form.reset();
  const applicant = draft.applicant || {};
  const guardian = draft.guardian || {};
  setValue('#schoolClass', schoolSelectValue(option));
  setValue('#schoolSession', draft.session || '2026/2027');
  setValue('#schoolStudentName', applicant.fullname);
  setValue('#schoolStudentAddress', applicant.address);
  setValue('#schoolStudentDob', applicant.dob);
  setValue('#schoolStudentGender', applicant.gender);
  setValue('#schoolParentName', guardian.name);
  setValue('#schoolParentAddress', guardian.address);
  setValue('#schoolParentPhone', guardian.phone);
  setValue('#schoolParentOccupation', guardian.occupation);
  setValue('#schoolParentRelation', guardian.relation);
  setValue('#schoolParentDob', guardian.dob);
  setValue('#schoolParentNationality', guardian.nationality);
  setValue('#schoolParentState', guardian.state);
  setValue('#schoolParentLga', guardian.lga);
  setValue('#schoolParentEmail', guardian.email);
  const previousSchool = draft.previousSchool || draft.schools?.find((school) => school.name)?.name || '';
  setValue('#schoolPreviousSchool', previousSchool);
  setFormNumberInput(draft.formNumber || nextFormNumber(draft.session));
  setPhoto(draft.photo || '');
  schoolCertificates = storedCertificates(draft.certificates);
  renderCertificateList();
  clearFormErrors();
}

function buildDraft() {
  const option = officialSchoolClass(value('#schoolClass'))
    || officialSchoolClass(activeKey?.split('|')[1]);
  const previousSchool = value('#schoolPreviousSchool');
  return {
    category: option?.category || 'nursery',
    course: option?.value || value('#schoolClass'),
    session: value('#schoolSession'),
    mode: SCHOOL_MODE,
    photo: schoolPhoto,
    certificates: storedCertificates(schoolCertificates),
    formNumber: storedFormNumberValue(),
    applicant: {
      fullname: value('#schoolStudentName'),
      gender: value('#schoolStudentGender'),
      dob: value('#schoolStudentDob'),
      address: value('#schoolStudentAddress'),
      pob: '', lga: '', state: '', nationality: '', phone: '', email: '',
    },
    guardian: {
      name: value('#schoolParentName'),
      phone: value('#schoolParentPhone'),
      address: value('#schoolParentAddress'),
      occupation: value('#schoolParentOccupation'),
      dob: value('#schoolParentDob'),
      nationality: value('#schoolParentNationality'),
      state: value('#schoolParentState'),
      lga: value('#schoolParentLga'),
      email: value('#schoolParentEmail'), relation: value('#schoolParentRelation'),
    },
    schools: previousSchool ? [{ name: previousSchool, dates: '', cert: '' }] : [],
    sittings: [],
    signature: '',
    signDate: new Date().toISOString().slice(0, 10),
  };
}

function writeDraft() {
  if (!isSchoolAdmissionActive() || !$('#schoolSuccess')?.classList.contains('hidden')) return;
  try { localStorage.setItem(LS_DRAFT, JSON.stringify(buildDraft())); } catch (_) {}
}

function queueDraft() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(writeDraft, 250);
}

export function flushSchoolDraft() {
  clearTimeout(draftTimer);
  writeDraft();
}

export function isSchoolAdmissionActive() {
  const panel = $('#schoolAdmissionPanel');
  return activeKey !== null && !!panel && !panel.classList.contains('hidden');
}

/* ---------- dedicated panel visibility ---------- */
function activateSchoolForm(option, key) {
  const panel = $('#schoolAdmissionPanel');
  if (!panel) return;
  const previousKey = activeKey;
  const success = $('#schoolSuccess');
  const wasSuccess = !!currentApp && !!success && !success.classList.contains('hidden');
  activeKey = key;
  panel.classList.remove('hidden');
  $('#wizardCard')?.classList.add('hidden');
  $('#successPanel')?.classList.add('hidden');

  // A language change or a same-category refresh must not discard the
  // applicant's entries or kick them out of the submitted preview.
  if (previousKey === key && wasSuccess) return;

  currentApp = null;
  success?.classList.add('hidden');
  $('#schoolAdmissionForm')?.classList.remove('hidden');
  setValue('#schoolClass', schoolSelectValue(option));

  if (!previousKey) {
    const draft = readDraft();
    if (draftMatches(draft, option)) {
      populateDraft(draft, option);
    } else {
      const legacyOption = officialSchoolClass(transitionDraft?.course);
      const canCarry = transitionDraft && (
        isOfficialSchoolApplication(transitionDraft)
        || (transitionDraft.category === 'secondary' && !legacyOption && String(transitionDraft.course).startsWith('SSS'))
      );
      if (canCarry) populateDraft({ ...transitionDraft, category: option.category, course: option.value }, option);
      else resetSchoolForm(option);
    }
    transitionDraft = null;
  }
}

function deactivateSchoolForm() {
  const panel = $('#schoolAdmissionPanel');
  if (!panel) return;
  panel.classList.add('hidden');
  activeKey = null;
  currentApp = null;
  transitionDraft = null;
  $('#schoolSuccess')?.classList.add('hidden');
  $('#schoolAdmissionForm')?.classList.remove('hidden');
  if ($('#successPanel')?.classList.contains('hidden')) $('#wizardCard')?.classList.remove('hidden');
}

export function syncSchoolAdmission(catId, courseValue) {
  const option = targetClassForCategory(catId, courseValue);
  if (!option) { deactivateSchoolForm(); return; }
  activateSchoolForm(option, `${option.category}|${option.value}`);
}

/* ---------- printable official school form ---------- */
function schoolField(labelKey, fieldValue, { full = false, required = false } = {}) {
  return `<div class="school-doc-field${full ? ' school-doc-field-full' : ''}">
    <span class="school-doc-label">${esc(t(labelKey))}${required ? ' <span class="school-doc-req">*</span>' : ''}</span>
    <span class="school-doc-value">${esc(fieldValue || '')}</span>
  </div>`;
}

function schoolSection(labelKey, fields) {
  return `<section class="school-doc-section">
    <h2 class="school-section-title">${esc(t(labelKey))}</h2>
    <div class="school-doc-fields">${fields}</div>
  </section>`;
}

export function schoolSlipHTML(app) {
  const applicant = app.applicant || {};
  const guardian = app.guardian || {};
  const option = officialSchoolClass(app.course);
  const previousSchool = app.previousSchool || app.schools?.find((school) => school.name)?.name || '';
  const formNumber = formatApplicationRef(app.formNumber || app.ref || '');
  const passport = app.photo
    ? `<img src="${esc(app.photo)}" alt="" /><span class="school-passport-caption">${esc(t('school.passport'))}</span>`
    : `<span class="school-passport-empty">${esc(t('school.passport'))}</span>`;

  return `<div class="doc school-doc" data-school-template="amrat-college">
    <div class="school-triangles" aria-hidden="true"></div>
    <div class="school-doc-body">
      <header class="school-header">
        <div class="crest-rc-wrap"><picture class="school-crest"><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture><p class="crest-rc">RC.8157490</p></div>
        <div class="school-heading">
          <div class="school-title">AMRAT COLLEGE KANO</div>
          <p class="school-address">ADD: ZUWO TOWN, KIRU L.G.A KANO STATE</p>
          <p class="school-address">G.S.M 07061966143, 09073269724</p>
        </div>
        <div class="school-passport">${passport}</div>
      </header>

      <div class="school-meta">
        <span class="school-form-number">${esc(t('school.formNo'))} <strong>${esc(formNumber)}</strong></span>
        <strong class="school-meta-title">${esc(t('school.admissionForm'))}</strong>
        <span>${esc(t('school.fee'))} <strong>₦1500</strong></span>
      </div>

      ${schoolSection('school.studentInfo', [
        schoolField('school.name', applicant.fullname, { full: true, required: true }),
        schoolField('school.address', applicant.address, { full: true, required: true }),
        schoolField('school.dob', applicant.dob, { required: true }),
        schoolField('school.gender', applicant.gender, { required: true }),
      ].join(''))}

      ${schoolSection('school.parentInfo', [
        schoolField('school.name', guardian.name, { full: true, required: true }),
        schoolField('school.address', guardian.address, { full: true, required: true }),
        schoolField('school.phoneNo', guardian.phone, { required: true }),
        schoolField('school.occupation', guardian.occupation),
        schoolField('wizard.relationship', guardian.relation),
        schoolField('school.dob', guardian.dob, { required: true }),
        schoolField('school.nationality', guardian.nationality, { required: true }),
        schoolField('school.state', guardian.state, { required: true }),
        schoolField('school.lga', guardian.lga, { required: true }),
        schoolField('school.email', guardian.email),
      ].join(''))}

      ${schoolSection('school.admissionInfo', [
        schoolField('school.previousSchool', previousSchool, { full: true }),
        schoolField('school.classToBeAdmitted', option?.label || app.course, { required: true }),
        schoolField('school.session', app.session, { required: true }),
      ].join(''))}

      ${certSlipHTML(app)}

      <div class="school-official-use" data-readonly="true">
        <h2>${esc(t('school.officialUse'))}</h2>
        <p class="school-official-line">${esc(t('school.admitted'))}: __________ &nbsp; ${esc(t('school.notAdmitted'))}: __________ &nbsp; ${esc(t('school.classAdmitted'))}: __________</p>
        <p class="school-official-line">${esc(t('school.checkedBy'))}: ________________________________________</p>
        <p class="school-official-line signature-slot"><span>${esc(t('school.sign'))}:</span>${signatureImageHTML('signature-image-form', 'Amrat College official signature')}<span class="signature-slot-date">${esc(t('school.date'))}: ____________________</span></p>
      </div>
    </div>
    <div class="school-triangles school-triangles-bottom" aria-hidden="true"></div>
  </div>`;
}

/* ---------- photo, validation and submission ---------- */
function handlePhoto(file) {
  if (!file) return;
  const image = new Image();
  const url = URL.createObjectURL(file);
  image.onload = () => {
    const max = 360;
    const scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d');
    if (!context) { URL.revokeObjectURL(url); toast(t('school.photoError'), false); return; }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    setPhoto(canvas.toDataURL('image/jpeg', 0.82));
    queueDraft();
    toast(t('school.photoAttached'));
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    toast(t('school.photoError'), false);
  };
  image.src = url;
}

function showSchoolErrors(errors) {
  const box = $('#schoolFormError');
  if (!box) return;
  if (!errors.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  box.innerHTML = `<strong>${esc(t('school.fixErrors'))}</strong><ul class="mt-1 list-disc pl-5">${errors.map((error) => `<li>${esc(error)}</li>`).join('')}</ul>`;
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  box.setAttribute('tabindex', '-1');
  box.focus({ preventScroll: true });
}

function renderCertificateList() {
  const list = $('#schoolCertificateList');
  if (!list) return;
  list.innerHTML = certListHTML(schoolCertificates || []);
}

async function handleCertificates(fileList) {
  const { items, rejected, tooMany } = await collectCertificateAttachments(fileList, (schoolCertificates || []).length);
  if (items.length) schoolCertificates = [...(schoolCertificates || []), ...items].slice(0, 5);
  renderCertificateList();
  queueDraft();
  if (rejected.length || tooMany) {
    const reason = rejected[0]?.reason;
    toast(tooMany && !rejected.length ? t('cert.tooMany') : t(reason === 'size' ? 'cert.tooLarge' : reason === 'type' ? 'cert.badType' : 'cert.processFailed'), false);
  } else if (items.length) {
    toast(t('cert.attachedToast'));
  }
}

function validateSchoolForm() {
  const errors = [];
  const required = [
    ['#schoolStudentName', 'school.name'],
    ['#schoolStudentAddress', 'school.address'],
    ['#schoolStudentDob', 'school.dob'],
    ['#schoolStudentGender', 'school.gender'],
    ['#schoolParentName', 'school.name'],
    ['#schoolParentAddress', 'school.address'],
    ['#schoolParentPhone', 'school.phoneNo'],
    ['#schoolParentDob', 'school.dob'],
    ['#schoolParentNationality', 'school.nationality'],
    ['#schoolParentState', 'school.state'],
    ['#schoolParentLga', 'school.lga'],
    ['#schoolClass', 'school.classToBeAdmitted'],
    ['#schoolSession', 'school.session'],
  ];
  required.forEach(([selector, labelKey]) => {
    const el = $(selector);
    const bad = !value(selector);
    el?.classList.toggle('field-error', bad);
    if (bad) errors.push(t(labelKey));
  });
  if (value('#schoolStudentDob') && new Date(`${value('#schoolStudentDob')}T00:00:00`) > new Date()) {
    errors.push(t('school.invalidDob'));
  }
  if (value('#schoolParentDob') && new Date(`${value('#schoolParentDob')}T00:00:00`) > new Date()) {
    errors.push(t('school.invalidDob'));
  }
  const phone = value('#schoolParentPhone').replace(/[\s()-]/g, '');
  if (phone && phone.length < 10) errors.push(t('school.invalidPhone'));
  if (errors.length) showSchoolErrors(errors);
  else showSchoolErrors([]);
  return errors.length === 0;
}

function renderSchoolSuccess(app) {
  const ref = $('#schoolSuccessRef');
  if (ref) ref.textContent = formatApplicationRef(app.ref);
  const note = $('#schoolSuccessNote');
  if (note) note.textContent = t('school.successNote');
  const preview = $('#schoolSlipPreview');
  if (preview) preview.innerHTML = schoolSlipHTML(app);
  const printButton = $('#schoolPrintBtn');
  if (printButton) printButton.onclick = () => printHTML(schoolSlipHTML(app));
  bindShareButton($('#schoolShareBtn'), () => schoolSlipHTML(app), 'Admission Slip — Amrat College', pdfFilename(`Amrat-College-Admission-${app.ref}`), t('common.shareDownloaded'));
}

function showSchoolSuccess(app) {
  currentApp = app;
  $('#schoolAdmissionForm')?.classList.add('hidden');
  $('#schoolSuccess')?.classList.remove('hidden');
  renderSchoolSuccess(app);
  $('#schoolAdmissionPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function submitSchoolForm(event) {
  event.preventDefault();
  if (!validateSchoolForm()) return;
  const option = officialSchoolClass(value('#schoolClass'));
  if (!option) return;
  const apps = loadApplications();
  const session = value('#schoolSession');
  const year = session.slice(0, 4) || '2026';
  const number = String(apps.length + 1).padStart(4, '0');
  const ref = `AMRAT/${year}/${number}`;
  const formNumber = `AMRAT/${year}/${number}`;
  const app = {
    ...buildDraft(),
    ref,
    formNumber,
    submittedAt: new Date().toISOString(),
  };
  apps.unshift(app);
  try { localStorage.setItem(LS_APPS, JSON.stringify(apps)); }
  catch (_) { toast('Application kept this session only (storage full).', false); }
  try { localStorage.removeItem(LS_DRAFT); } catch (_) {}
  setFormNumberInput(formNumber);
  showSchoolSuccess(app);
  toast(`Application submitted — Ref: ${ref}`);
}

/* ---------- initialization ---------- */
const SCHOOL_CLASS_GROUPS = [
  { labelKey: 'school.classGroupEarly', values: ['Pre-Nursery', 'Nursery', 'Nursery 1', 'Nursery 2'] },
  { labelKey: 'school.classGroupPrimary', values: ['Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6'] },
  { labelKey: 'school.classGroupSecondary', values: ['JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3'] },
];

function renderClassOptions() {
  const select = $('#schoolClass');
  if (!select) return;
  const placeholder = select.querySelector('option[value=""]')?.outerHTML
    || `<option value="" disabled data-i18n="wizard.selectClass">— Select a class —</option>`;
  const byValue = (value) => ALL_SCHOOL_OPTIONS.find((option) => option.value === value);
  select.innerHTML = placeholder + SCHOOL_CLASS_GROUPS.map((group) =>
    `<optgroup label="${esc(t(group.labelKey))}">`
    + group.values.map(byValue).filter(Boolean)
      .map((option) => `<option value="${esc(option.value)}">${esc(option.label)}</option>`).join('')
    + '</optgroup>').join('');
}

export function initSchoolAdmission({ loadApps } = {}) {
  if (initialized) return;
  initialized = true;
  if (loadApps) loadApplications = loadApps;
  renderClassOptions();

  const form = $('#schoolAdmissionForm');
  form?.addEventListener('input', (event) => {
    event.target.classList?.remove('field-error');
    queueDraft();
  });
  form?.addEventListener('change', queueDraft);
  form?.addEventListener('submit', submitSchoolForm);

  $('#schoolClass')?.addEventListener('change', () => {
    const option = ALL_SCHOOL_OPTIONS.find((item) => item.value === value('#schoolClass'));
    if (!option) return;
    document.dispatchEvent(new CustomEvent('school-class-selected', {
      detail: { category: option.category, course: option.value },
    }));
    queueDraft();
  });
  $('#schoolSession')?.addEventListener('change', () => {
    updateFormNumber();
    queueDraft();
  });

  $('#schoolPhotoBox')?.addEventListener('click', () => $('#schoolPhotoInput')?.click());
  $('#schoolPhotoInput')?.addEventListener('change', (event) => {
    handlePhoto(event.target.files?.[0]);
    event.target.value = '';
  });
  $('#schoolPhotoRemove')?.addEventListener('click', (event) => {
    event.stopPropagation();
    setPhoto('');
    queueDraft();
  });
  $('#schoolCertificates')?.addEventListener('change', (event) => {
    handleCertificates(event.target.files);
    event.target.value = '';
  });
  $('#schoolCertificateList')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cert-remove]');
    if (!button) return;
    schoolCertificates.splice(+button.dataset.certRemove, 1);
    renderCertificateList();
    queueDraft();
  });

  $('#schoolNewAppBtn')?.addEventListener('click', () => {
    const option = officialSchoolClass(value('#schoolClass'))
      || officialSchoolClass(activeKey?.split('|')[1]);
    currentApp = null;
    $('#schoolSuccess')?.classList.add('hidden');
    $('#schoolAdmissionForm')?.classList.remove('hidden');
    if (option) resetSchoolForm(option);
    clearFormErrors();
    queueDraft();
    $('#schoolAdmissionPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#schoolViewAdminBtn')?.addEventListener('click', () => $('#openAdmin')?.click());

  window.addEventListener('pagehide', flushSchoolDraft);
  onLanguageChange(() => {
    const classSelect = $('#schoolClass');
    const currentClass = classSelect?.value;
    renderClassOptions();
    if (classSelect && currentClass) classSelect.value = currentClass === 'Secondary School' ? 'JSS 1' : currentClass;
    if (currentApp && !$('#schoolSuccess')?.classList.contains('hidden')) renderSchoolSuccess(currentApp);
  });
  updateFormNumber();
}
