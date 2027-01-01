import { formatApplicationRef } from './data.js';
import { esc, printHTML, toast, signatureImageHTML, bindShareButton, pdfFilename } from './print.js';
import { collectCertificateAttachments, storedCertificates, certListHTML } from './certificate-attach.js';
import { t, onLanguageChange, applyLanguage, getLang } from './i18n.js';

/* Internal engine for the dedicated SSS and Islamiyya admission panels.
   It deliberately does not import the basic-school or College admission
   modules. Both sections use the portal's existing storage keys and record
   shape, while their panels and printable documents remain independent. */

const LS_APPS = 'amcohsat_applications_v1';
const LS_DRAFT = 'amcohsat_draft_v1';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const value = (selector) => ($(selector)?.value || '').trim();
const setValue = (selector, next) => {
  const el = $(selector);
  if (el && next !== undefined && next !== null) el.value = next;
};
const normalized = (next) => String(next ?? '').trim().toLowerCase().replace(/\s+/g, '');
const today = () => new Date().toISOString().slice(0, 10);

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(LS_DRAFT) || 'null');
    return draft && typeof draft === 'object' ? draft : null;
  } catch (_) { return null; }
}

function readApplications(fallback = []) {
  try {
    const apps = JSON.parse(localStorage.getItem(LS_APPS) || 'null');
    return Array.isArray(apps) ? apps : fallback;
  } catch (_) { return fallback; }
}

/* ---------- small document helpers shared only by the two new templates ---------- */
export function dedicatedDocumentHeader({ headerKey, levelsKey, photo = '' }) {
  const passport = photo
    ? `<img src="${esc(photo)}" alt="" /><span class="dedicated-passport-caption">${esc(t('school.passport'))}</span>`
    : `<span class="dedicated-passport-empty">${esc(t('school.passport'))}</span>`;
  return `<header class="dedicated-header">
    <div class="crest-rc-wrap"><picture class="dedicated-crest"><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture><p class="crest-rc">RC.8157490</p></div>
    <div class="dedicated-heading">
      <div class="dedicated-title">AMRAT COLLEGE KANO</div>
      <p class="dedicated-address">ADD: ZUWO TOWN, KIRU L.G.A KANO STATE</p>
      <p class="dedicated-address">G.S.M 07061966143, 09073269724</p>
      <p class="dedicated-section-label" data-dedicated-header="${esc(headerKey)}">${esc(t(headerKey))}</p>
      <p class="dedicated-levels">${esc(t(levelsKey))}</p>
    </div>
    <div class="dedicated-passport">${passport}</div>
  </header>`;
}

export function dedicatedField(labelKey, fieldValue, { full = false, required = false, storedValue = '' } = {}) {
  return `<div class="dedicated-doc-field${full ? ' dedicated-doc-field-full' : ''}"${storedValue ? ` data-stored-value="${esc(storedValue)}"` : ''}>
    <span class="dedicated-doc-label">${esc(t(labelKey))}${required ? ' <span class="dedicated-doc-req">*</span>' : ''}</span>
    <span class="dedicated-doc-value">${esc(fieldValue || '')}</span>
  </div>`;
}

export function dedicatedSection(labelKey, fields) {
  return `<section class="dedicated-doc-section">
    <h2 class="dedicated-doc-section-title">${esc(t(labelKey))}</h2>
    <div class="dedicated-doc-fields">${fields}</div>
  </section>`;
}

export function dedicatedOfficialUse(classLabelKey = 'school.classAdmitted') {
  return `<div class="dedicated-official-use" data-readonly="true" aria-readonly="true">
    <h2>${esc(t('school.officialUse'))}</h2>
    <p>${esc(t('school.admitted'))}: __________ &nbsp; ${esc(t('school.notAdmitted'))}: __________ &nbsp; ${esc(t(classLabelKey))}: __________</p>
    <p>${esc(t('school.checkedBy'))}: ________________________________________</p>
    <p class="signature-slot"><span>${esc(t('school.sign'))}:</span>${signatureImageHTML('signature-image-form', 'Amrat College official signature')}<span class="signature-slot-date">${esc(t('school.date'))}: ____________________</span></p>
  </div>`;
}

/* ---------- dedicated panel engine ---------- */
export function createDedicatedAdmission(config) {
  const {
    id, panelId, category, mode, options, subjects = [], previousSchool = false,
    panelTitleKey, panelSubtitleKey, headerKey, levelsKey, classLabelKey,
    modeLabelKey, pageSubtitleKey, successNoteKey, templateHTML,
  } = config;

  let loadApplications = (fallback = []) => readApplications(fallback);
  let activeKey = null;
  let currentApp = null;
  let transitionDraft = null;
  let photo = '';
  let certificates = [];
  let draftTimer;
  let draftDirty = false;
  let initialized = false;
  let storedCourse = null;

  const panel = () => document.getElementById(panelId);
  const form = () => document.getElementById(`${id}AdmissionForm`);
  const success = () => document.getElementById(`${id}Success`);
  const classSelector = () => document.getElementById(`${id}Class`);
  const optionFor = (courseValue) => options.find((option) =>
    option.value === courseValue || normalized(option.value) === normalized(courseValue)
    || option.aliases?.some((alias) => normalized(alias) === normalized(courseValue))) || null;
  const currentOption = () => optionFor(value(`#${id}Class`))
    || optionFor(activeKey?.split('|')[1]) || options[0] || null;
  const keyFor = (option) => `${category}|${option.value}`;
  const modeText = () => t(modeLabelKey);

  function draftMatches(draft, option) {
    if (!draft || !option) return false;
    const draftOption = optionFor(draft.course);
    return draft.category === category && draftOption?.value === option.value;
  }

  function nextFormNumber(session = value(`#${id}Session`) || '2026/2027') {
    const apps = loadApplications([]);
    const count = Array.isArray(apps) ? apps.length : 0;
    const year = String(session).slice(0, 4) || '2026';
    return `AMRAT/${year}/${String(count + 1).padStart(4, '0')}`;
  }

  function setFormNumberInput(raw) {
    const input = document.getElementById(`${id}FormNo`);
    if (!input) return;
    const stored = String(raw ?? '');
    input.value = formatApplicationRef(stored);
    if (input.value === stored) delete input.dataset.storedFormNumber;
    else input.dataset.storedFormNumber = stored;
  }

  function storedFormNumberValue() {
    const input = document.getElementById(`${id}FormNo`);
    return input?.dataset.storedFormNumber || value(`#${id}FormNo`);
  }

  function updateFormNumber() {
    const input = document.getElementById(`${id}FormNo`);
    if (input && !currentApp) setFormNumberInput(nextFormNumber());
  }

  function clearErrors() {
    $$(`#${id}AdmissionForm .field-error`).forEach((el) => el.classList.remove('field-error'));
    const box = document.getElementById(`${id}FormError`);
    if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
  }

  function showErrors(errors) {
    const box = document.getElementById(`${id}FormError`);
    if (!box) return;
    if (!errors.length) { clearErrors(); return; }
    box.innerHTML = `<strong>${esc(t('school.fixErrors'))}</strong><ul class="mt-1 list-disc pl-5">${errors.map((error) => `<li>${esc(error)}</li>`).join('')}</ul>`;
    box.classList.remove('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    box.setAttribute('tabindex', '-1');
    box.focus({ preventScroll: true });
  }

  function syncLegacyPhoto() {
    const preview = $('#photoPreview');
    if (preview) {
      if (photo) preview.src = photo;
      else preview.removeAttribute('src');
      preview.classList.toggle('hidden', !photo);
    }
    $('#photoPlaceholder')?.classList.toggle('hidden', !!photo);
    $('#photoRemove')?.classList.toggle('hidden', !photo);
  }

  function setPhoto(dataUrl) {
    photo = dataUrl || '';
    const img = document.getElementById(`${id}PhotoPreview`);
    if (img) {
      if (photo) img.src = photo;
      else img.removeAttribute('src');
      img.classList.toggle('hidden', !photo);
    }
    document.getElementById(`${id}PhotoPlaceholder`)?.classList.toggle('hidden', !!photo);
    document.getElementById(`${id}PhotoRemove`)?.classList.toggle('hidden', !photo);
    syncLegacyPhoto();
  }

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
      if (!context) {
        URL.revokeObjectURL(url);
        toast(t('school.photoError'), false);
        return;
      }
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

  function renderCertificateList() {
    const list = document.getElementById(`${id}CertificateList`);
    if (!list) return;
    list.innerHTML = certListHTML(certificates || []);
  }

  async function handleCertificates(fileList) {
    const { items, rejected, tooMany } = await collectCertificateAttachments(fileList, (certificates || []).length);
    if (items.length) certificates = [...(certificates || []), ...items].slice(0, 5);
    renderCertificateList();
    queueDraft();
    if (rejected.length || tooMany) {
      const reason = rejected[0]?.reason;
      toast(tooMany && !rejected.length ? t('cert.tooMany') : t(reason === 'size' ? 'cert.tooLarge' : reason === 'type' ? 'cert.badType' : 'cert.processFailed'), false);
    } else if (items.length) {
      toast(t('cert.attachedToast'));
    }
  }

  function renderOptions(selectedValue) {
    const select = classSelector();
    if (!select) return;
    const selected = optionFor(selectedValue) || currentOption() || options[0];
    select.innerHTML = `<option value="" disabled>${esc(t('wizard.selectClass'))}</option>` + options.map((option) =>
      `<option value="${esc(option.value)}">${esc(option.label)}</option>`).join('');
    if (selected) select.value = selected.value;
  }

  function renderSubjectRows(rows) {
    const wrap = document.getElementById(`${id}Subjects`);
    if (!wrap) return;
    const source = Array.isArray(rows) && rows.length
      ? rows
      : subjects.map((subject) => ({ subject, grade: '' }));
    const count = Math.max(source.length, subjects.length);
    wrap.innerHTML = Array.from({ length: count }, (_, index) => {
      const row = source[index] || { subject: subjects[index] || '', grade: '' };
      return `<div class="dedicated-subject-row" data-subject-row>
        <input data-subject class="field min-w-0 !py-2 text-sm" value="${esc(row.subject || '')}" aria-label="${esc(t('wizard.subjectPlaceholder'))} ${index + 1}" />
        <select data-grade class="field !w-full !px-2 !py-2 text-sm" aria-label="${esc(t('wizard.gradeOption'))} ${index + 1}">
          <option value="">${esc(t('wizard.gradeOption'))}</option>
          ${['A', 'B', 'C', 'D', 'E', 'F'].map((grade) => `<option value="${grade}"${row.grade === grade ? ' selected' : ''}>${grade}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
  }

  function currentSubjectRows() {
    const wrap = document.getElementById(`${id}Subjects`);
    if (!wrap) return [];
    return $$('[data-subject-row]', wrap).map((row) => ({
      subject: $('[data-subject]', row)?.value.trim() || '',
      grade: $('[data-grade]', row)?.value || '',
    }));
  }

  function updateModeLabel() {
    const el = document.getElementById(`${id}Mode`);
    if (el) el.textContent = modeText();
  }

  function legacyDraft() {
    const schoolPanel = $('#schoolAdmissionPanel');
    const fromSchoolPanel = !!schoolPanel && !schoolPanel.classList.contains('hidden');
    const applicant = {};
    const guardian = {};
    const applicantMap = {
      fullname: ['#f_fullname', '#schoolStudentName'], gender: ['#f_gender', '#schoolStudentGender'],
      dob: ['#f_dob', '#schoolStudentDob'], pob: ['#f_pob', null], lga: ['#f_lga', null],
      state: ['#f_state', null], nationality: ['#f_nationality', null], phone: ['#f_phone', null],
      email: ['#f_email', null], address: ['#f_address', '#schoolStudentAddress'],
    };
    const guardianMap = {
      name: ['#g_name', '#schoolParentName'], phone: ['#g_phone', '#schoolParentPhone'],
      email: ['#g_email', '#schoolParentEmail'], occupation: ['#g_occupation', '#schoolParentOccupation'],
      relation: ['#g_relation', null], address: ['#g_address', '#schoolParentAddress'],
      dob: [null, '#schoolParentDob'], state: [null, '#schoolParentState'],
      nationality: [null, '#schoolParentNationality'], lga: [null, '#schoolParentLga'],
    };
    Object.entries(applicantMap).forEach(([key, [legacySelector, schoolSelector]]) => {
      applicant[key] = fromSchoolPanel && schoolSelector ? value(schoolSelector) : value(legacySelector);
    });
    Object.entries(guardianMap).forEach(([key, [legacySelector, schoolSelector]]) => {
      guardian[key] = fromSchoolPanel && schoolSelector ? value(schoolSelector) : value(legacySelector);
    });

    const schoolsByIndex = new Map();
    $$('#schoolsBody [data-sch]').forEach((input) => {
      const index = Number(input.dataset.sch);
      if (!schoolsByIndex.has(index)) schoolsByIndex.set(index, { name: '', dates: '', cert: '' });
      schoolsByIndex.get(index)[input.dataset.k] = input.value;
    });

    const schools = fromSchoolPanel
      ? (value('#schoolPreviousSchool') ? [{ name: value('#schoolPreviousSchool'), dates: '', cert: '' }] : [])
      : [...schoolsByIndex.entries()].sort(([a], [b]) => a - b).map(([, record]) => record);

    const sittingsByIndex = new Map();
    const sitting = (index) => {
      if (!sittingsByIndex.has(index)) sittingsByIndex.set(index, { body: 'School', year: '', centre: '', rows: [] });
      return sittingsByIndex.get(index);
    };
    $$('#sittingsWrap [data-sit]').forEach((input) => {
      const si = Number(input.dataset.sit);
      const ri = Number(input.dataset.row);
      const record = sitting(si);
      if (!record.rows[ri]) record.rows[ri] = { subject: '', grade: '' };
      record.rows[ri][input.dataset.k] = input.value;
    });
    $$('#sittingsWrap [data-sitbody]').forEach((input) => { sitting(Number(input.dataset.sitbody)).body = input.value; });
    $$('#sittingsWrap [data-sityear]').forEach((input) => { sitting(Number(input.dataset.sityear)).year = input.value; });
    $$('#sittingsWrap [data-sitcentre]').forEach((input) => { sitting(Number(input.dataset.sitcentre)).centre = input.value; });
    const sittings = [...sittingsByIndex.entries()].sort(([a], [b]) => a - b).map(([, record]) => ({
      ...record,
      rows: record.rows.filter(Boolean),
    }));
    const preview = fromSchoolPanel ? $('#schoolPhotoPreview') : $('#photoPreview');
    const legacyPhoto = preview && !preview.classList.contains('hidden') ? preview.src : '';
    return {
      category: fromSchoolPanel && category === 'secondary' && (/^(SSS|JSS)\s*[1-3]$/i.test(value('#schoolClass')) || /^Secondary School$/i.test(value('#schoolClass')))
        ? 'secondary'
        : (value('#f_category') || category),
      course: fromSchoolPanel ? value('#schoolClass') : value('#f_course'),
      session: fromSchoolPanel ? value('#schoolSession') : value('#f_session'),
      mode: fromSchoolPanel ? mode : ($('input[name="f_mode"]:checked')?.value || mode),
      photo: legacyPhoto,
      formNumber: '',
      applicant,
      guardian,
      schools,
      sittings,
      signature: value('#f_signature'),
      signDate: value('#f_signdate') || today(),
    };
  }

  function captureTransition() {
    if (isActive()) {
      flushDraft();
      return;
    }
    const schoolPanel = $('#schoolAdmissionPanel');
    const fromSchoolPanel = !!schoolPanel && !schoolPanel.classList.contains('hidden');
    const schoolCourse = fromSchoolPanel ? value('#schoolClass') : '';
    const effectiveCategory = fromSchoolPanel && category === 'secondary' && (/^(SSS|JSS)\s*[1-3]$/i.test(schoolCourse) || /^Secondary School$/i.test(schoolCourse))
      ? 'secondary'
      : (value('#f_category') || 'diploma');
    if (effectiveCategory !== category) {
      transitionDraft = null;
      return;
    }
    const course = fromSchoolPanel && category === 'secondary' ? schoolCourse : value('#f_course');
    if (!course) { transitionDraft = null; return; }
    if (category === 'secondary' && !/^SSS\s*[1-3]$/i.test(course) && !/^JSS\s*[1-3]$/i.test(course) && !/^Secondary School$/i.test(course)) {
      transitionDraft = null;
      return;
    }
    transitionDraft = legacyDraft();
  }

  function syncLegacyFromRecord(draft) {
    if (!draft) return;
    const categorySelect = $('#f_category');
    if (categorySelect) categorySelect.value = draft.category || category;
    const courseSelect = $('#f_course');
    const canonicalCourse = optionFor(draft.course)?.value || draft.course;
    if (courseSelect && canonicalCourse && [...courseSelect.options].some((option) => option.value === canonicalCourse)) {
      courseSelect.value = canonicalCourse;
    }
    setValue('#f_session', draft.session);
    if (draft.mode) {
      const modeRadio = $(`input[name="f_mode"][value="${CSS.escape(draft.mode)}"]`);
      if (modeRadio) modeRadio.checked = true;
    }
    const applicantMap = {
      fullname: '#f_fullname', gender: '#f_gender', dob: '#f_dob', pob: '#f_pob', lga: '#f_lga',
      state: '#f_state', nationality: '#f_nationality', phone: '#f_phone', email: '#f_email', address: '#f_address',
    };
    const guardianMap = {
      name: '#g_name', phone: '#g_phone', email: '#g_email', occupation: '#g_occupation',
      relation: '#g_relation', address: '#g_address',
    };
    Object.entries(applicantMap).forEach(([key, selector]) => setValue(selector, draft.applicant?.[key]));
    Object.entries(guardianMap).forEach(([key, selector]) => setValue(selector, draft.guardian?.[key]));
    setValue('#f_signature', draft.signature);
    setValue('#f_signdate', draft.signDate);
    const firstSchool = draft.schools?.find((school) => school.name || school.dates || school.cert) || {};
    setValue('#schoolsBody [data-sch="0"][data-k="name"]', firstSchool.name);
    setValue('#schoolsBody [data-sch="0"][data-k="dates"]', firstSchool.dates);
    setValue('#schoolsBody [data-sch="0"][data-k="cert"]', firstSchool.cert);
    syncLegacyPhoto();
  }

  function buildDraft(base = readDraft() || {}) {
    const option = currentOption();
    const originalCourse = storedCourse || base.course || option?.value || '';
    const originalOption = optionFor(originalCourse);
    const course = originalOption?.value === option?.value ? originalCourse : (option?.value || value(`#${id}Class`));
    const existingSchools = Array.isArray(base.schools) ? base.schools : [];
    const previousIndex = existingSchools.findIndex((school) => school.name || school.dates || school.cert);
    const previous = previousIndex >= 0 ? existingSchools[previousIndex] : {};
    const previousName = previousSchool ? value(`#${id}PreviousSchool`) : previous.name || '';
    const previousDates = previousSchool ? value(`#${id}PreviousDates`) : previous.dates || '';
    const previousCert = previousSchool ? value(`#${id}PreviousCert`) : previous.cert || '';
    let schools = existingSchools;
    if (previousSchool) {
      const firstSchool = previousName || previousDates || previousCert
        ? [{ ...(previousIndex >= 0 ? existingSchools[previousIndex] : {}), name: previousName, dates: previousDates, cert: previousCert }]
        : [];
      schools = [...firstSchool, ...existingSchools.filter((_, index) => index !== previousIndex)];
    }
    const sittings = subjects.length
      ? [{
        ...(base.sittings?.[0] || {}),
        body: base.sittings?.[0]?.body || 'School',
        rows: currentSubjectRows(),
      }]
      : (Array.isArray(base.sittings) ? base.sittings : []);
    return {
      ...base,
      category,
      course,
      session: value(`#${id}Session`) || base.session || '2026/2027',
      mode,
      photo,
      certificates: storedCertificates(certificates),
      formNumber: storedFormNumberValue() || base.formNumber || nextFormNumber(value(`#${id}Session`)),
      applicant: {
        ...(base.applicant || {}),
        fullname: value(`#${id}StudentName`),
        gender: value(`#${id}StudentGender`),
        dob: value(`#${id}StudentDob`),
        pob: value(`#${id}StudentPob`),
        lga: value(`#${id}StudentLga`),
        state: value(`#${id}StudentState`),
        nationality: value(`#${id}StudentNationality`),
        phone: value(`#${id}StudentPhone`),
        email: value(`#${id}StudentEmail`),
        address: value(`#${id}StudentAddress`),
      },
      guardian: {
        ...(base.guardian || {}),
        name: value(`#${id}ParentName`),
        phone: value(`#${id}ParentPhone`),
        address: value(`#${id}ParentAddress`),
        occupation: value(`#${id}ParentOccupation`),
        email: value(`#${id}ParentEmail`),
        relation: value(`#${id}ParentRelation`),
        dob: value(`#${id}ParentDob`),
        state: value(`#${id}ParentState`),
        nationality: value(`#${id}ParentNationality`),
        lga: value(`#${id}ParentLga`),
      },
      schools,
      ...(previousSchool ? { previousSchool: previousName } : {}),
      sittings,
      signature: base.signature || '',
      signDate: base.signDate || today(),
    };
  }

  function writeDraft({ syncLegacy = true, base } = {}) {
    if (!isActive() || !success()?.classList.contains('hidden')) return;
    const draft = buildDraft(base);
    try { localStorage.setItem(LS_DRAFT, JSON.stringify(draft)); } catch (_) {}
    draftDirty = false;
    if (syncLegacy) syncLegacyFromRecord(draft);
  }

  function queueDraft() {
    if (!isActive()) return;
    draftDirty = true;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => writeDraft(), 250);
  }

  function flushDraft() {
    clearTimeout(draftTimer);
    if (!isActive() || !success()?.classList.contains('hidden')) { draftDirty = false; return; }
    if (draftDirty) writeDraft();
  }

  function populateDraft(draft, option) {
    const formEl = form();
    if (!formEl) return;
    formEl.reset();
    setValue(`#${id}Class`, option.value);
    setValue(`#${id}Session`, draft.session || '2026/2027');
    setFormNumberInput(draft.formNumber || nextFormNumber(draft.session));
    const applicant = draft.applicant || {};
    const guardian = draft.guardian || {};
    const fields = {
      StudentName: applicant.fullname, StudentGender: applicant.gender, StudentDob: applicant.dob,
      StudentPob: applicant.pob, StudentLga: applicant.lga, StudentState: applicant.state,
      StudentNationality: applicant.nationality, StudentPhone: applicant.phone,
      StudentEmail: applicant.email, StudentAddress: applicant.address,
      ParentName: guardian.name, ParentPhone: guardian.phone, ParentAddress: guardian.address,
      ParentOccupation: guardian.occupation, ParentEmail: guardian.email, ParentRelation: guardian.relation,
      ParentDob: guardian.dob, ParentState: guardian.state,
      ParentNationality: guardian.nationality, ParentLga: guardian.lga,
    };
    Object.entries(fields).forEach(([key, next]) => setValue(`#${id}${key}`, next));
    const school = draft.schools?.find((item) => item.name || item.dates || item.cert)
      || (typeof draft.previousSchool === 'string' ? { name: draft.previousSchool } : draft.previousSchool || {});
    if (previousSchool) {
      setValue(`#${id}PreviousSchool`, school.name);
      setValue(`#${id}PreviousDates`, school.dates);
      setValue(`#${id}PreviousCert`, school.cert);
    }
    if (subjects.length) renderSubjectRows(draft.sittings?.[0]?.rows || []);
    setPhoto(draft.photo || '');
    certificates = storedCertificates(draft.certificates);
    renderCertificateList();
    storedCourse = draft.course || option.value;
    updateModeLabel();
    clearErrors();
    syncLegacyFromRecord(buildDraft(draft));
  }

  function resetForm(option) {
    const formEl = form();
    if (!formEl) return;
    formEl.reset();
    setPhoto('');
    certificates = [];
    renderCertificateList();
    clearErrors();
    setValue(`#${id}Class`, option.value);
    setValue(`#${id}Session`, '2026/2027');
    setFormNumberInput(nextFormNumber('2026/2027'));
    if (subjects.length) renderSubjectRows(subjects.map((subject) => ({ subject, grade: '' })));
    storedCourse = option.value;
    updateModeLabel();
  }

  function showWizardIfIdle() {
    const anyDedicated = $$('[data-dedicated-panel]').some((el) => !el.classList.contains('hidden'));
    const schoolVisible = $('#schoolAdmissionPanel') && !$('#schoolAdmissionPanel').classList.contains('hidden');
    if (!anyDedicated && !schoolVisible && $('#successPanel')?.classList.contains('hidden')) {
      $('#wizardCard')?.classList.remove('hidden');
    }
  }

  function activate(option, key) {
    const panelEl = panel();
    if (!panelEl || !option) return;
    const previousKey = activeKey;
    const wasSuccess = !!currentApp && !!success() && !success().classList.contains('hidden');
    activeKey = key;
    renderOptions(option.value);
    panelEl.classList.remove('hidden');
    panelEl.dataset.dedicatedPanel = id;
    $$('[data-dedicated-panel]').forEach((el) => { if (el !== panelEl) el.classList.add('hidden'); });
    $('#schoolAdmissionPanel')?.classList.add('hidden');
    $('#wizardCard')?.classList.add('hidden');
    $('#successPanel')?.classList.add('hidden');

    if (previousKey === key) {
      if (wasSuccess) return;
      setValue(`#${id}Class`, option.value);
      updateModeLabel();
      transitionDraft = null;
      return;
    }

    currentApp = null;
    success()?.classList.add('hidden');
    form()?.classList.remove('hidden');
    const draft = readDraft();
    if (draftMatches(draft, option)) {
      populateDraft(draft, option);
      draftDirty = false;
    } else if (transitionDraft && transitionDraft.category === category) {
      const carried = { ...transitionDraft, category, course: option.value };
      populateDraft(carried, option);
      storedCourse = option.value;
      draftDirty = true;
      writeDraft({ base: carried });
    } else {
      resetForm(option);
      draftDirty = true;
      writeDraft({ base: {} });
    }
    transitionDraft = null;
  }

  function deactivate() {
    const panelEl = panel();
    if (!panelEl) return;
    if (draftDirty) writeDraft({ syncLegacy: false });
    clearTimeout(draftTimer);
    panelEl.classList.add('hidden');
    activeKey = null;
    currentApp = null;
    transitionDraft = null;
    draftDirty = false;
    success()?.classList.add('hidden');
    form()?.classList.remove('hidden');
    showWizardIfIdle();
  }

  function isActive() {
    const panelEl = panel();
    return activeKey !== null && !!panelEl && !panelEl.classList.contains('hidden');
  }

  function validate() {
    const errors = [];
    const required = [
      [`#${id}StudentName`, 'school.name'],
      [`#${id}StudentAddress`, 'school.address'],
      [`#${id}StudentDob`, 'school.dob'],
      [`#${id}StudentGender`, 'school.gender'],
      [`#${id}ParentName`, 'school.name'],
      [`#${id}ParentAddress`, 'school.address'],
      [`#${id}ParentPhone`, 'school.phoneNo'],
      [`#${id}ParentDob`, 'school.dob'],
      [`#${id}ParentNationality`, 'school.nationality'],
      [`#${id}ParentState`, 'school.state'],
      [`#${id}ParentLga`, 'school.lga'],
      [`#${id}Class`, 'school.classToBeAdmitted'],
      [`#${id}Session`, 'school.session'],
    ];
    required.forEach(([selector, labelKey]) => {
      const el = $(selector);
      const bad = !value(selector);
      el?.classList.toggle('field-error', bad);
      if (bad) errors.push(t(labelKey));
    });
    if (value(`#${id}StudentDob`) && new Date(`${value(`#${id}StudentDob`)}T00:00:00`) > new Date()) {
      errors.push(t('school.invalidDob'));
    }
    if (value(`#${id}ParentDob`) && new Date(`${value(`#${id}ParentDob`)}T00:00:00`) > new Date()) {
      errors.push(t('school.invalidDob'));
    }
    const phone = value(`#${id}ParentPhone`).replace(/[\s()-]/g, '');
    if (phone && phone.length < 10) errors.push(t('school.invalidPhone'));
    showErrors(errors);
    return errors.length === 0;
  }

  function renderSuccess(app) {
    const ref = document.getElementById(`${id}SuccessRef`);
    if (ref) ref.textContent = formatApplicationRef(app.ref);
    const note = document.getElementById(`${id}SuccessNote`);
    if (note) note.textContent = t(successNoteKey);
    const preview = document.getElementById(`${id}SlipPreview`);
    if (preview) preview.innerHTML = templateHTML(app);
    const printButton = document.getElementById(`${id}PrintBtn`);
    if (printButton) printButton.onclick = () => printHTML(templateHTML(app));
    bindShareButton(document.getElementById(`${id}ShareBtn`), () => templateHTML(app), 'Admission Slip — Amrat College', pdfFilename(`Amrat-College-Admission-${app.ref}`), t('common.shareDownloaded'));
  }

  function showSuccess(app) {
    currentApp = app;
    storedCourse = app.course;
    form()?.classList.add('hidden');
    success()?.classList.remove('hidden');
    renderSuccess(app);
    panel()?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function submit(event) {
    event.preventDefault();
    if (!validate()) return;
    const option = currentOption();
    if (!option) return;
    const apps = loadApplications([]);
    const session = value(`#${id}Session`) || '2026/2027';
    const year = session.slice(0, 4) || '2026';
    const number = String(apps.length + 1).padStart(4, '0');
    const ref = `AMRAT/${year}/${number}`;
    const formNumber = `AMRAT/${year}/${number}`;
    const app = { ...buildDraft(), ref, formNumber, submittedAt: new Date().toISOString() };
    apps.unshift(app);
    try { localStorage.setItem(LS_APPS, JSON.stringify(apps)); }
    catch (_) { toast('Application kept this session only (storage full).', false); }
    try { localStorage.removeItem(LS_DRAFT); } catch (_) {}
    draftDirty = false;
    clearTimeout(draftTimer);
    setFormNumberInput(formNumber);
    syncLegacyFromRecord(app);
    showSuccess(app);
    toast(`Application submitted — Ref: ${ref}`);
  }

  function subjectFieldsHTML() {
    if (!subjects.length) return '';
    return `<section class="dedicated-form-section">
      <h3 class="dedicated-section-title" data-i18n="${config.subjectsTitleKey}">${esc(t(config.subjectsTitleKey))}</h3>
      <p class="mt-1 text-xs text-slate-500" data-i18n="${config.subjectsHintKey}">${esc(t(config.subjectsHintKey))}</p>
      <div id="${id}Subjects" class="mt-3 grid gap-2 sm:grid-cols-2"></div>
    </section>`;
  }

  function previousSchoolFieldsHTML() {
    if (!previousSchool) return '';
    return `<div class="sm:col-span-2 grid gap-4 sm:grid-cols-3">
      <label class="sm:col-span-3"><span class="dedicated-field-label" data-i18n="school.previousSchool">PREVIOUS SCHOOL ATTENDED</span><input id="${id}PreviousSchool" class="field" /></label>
      <label><span class="dedicated-field-label" data-i18n="wizard.schoolColDate">DATE OF ATTENDANCE</span><input id="${id}PreviousDates" class="field" /></label>
      <label class="sm:col-span-2"><span class="dedicated-field-label" data-i18n="wizard.schoolColCert">CERTIFICATE OBTAINED</span><input id="${id}PreviousCert" class="field" /></label>
    </div>`;
  }

  function renderPanel() {
    const panelEl = panel();
    if (!panelEl) return;
    panelEl.dataset.dedicatedPanel = id;
    panelEl.innerHTML = `<div class="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
      <div class="min-w-0">
        <p id="${id}PanelTitle" class="font-display text-[15px] font-bold text-navy" data-i18n="${panelTitleKey}">${esc(t(panelTitleKey))}</p>
        <p class="text-xs text-slate-500" data-i18n="${panelSubtitleKey}">${esc(t(panelSubtitleKey))}</p>
      </div>
      <button type="button" data-open-apply aria-haspopup="dialog" aria-controls="applyModal" class="btn btn-outline ml-auto !px-3.5 !py-2 text-xs" data-i18n="school.changeCategory">Change category</button>
    </div>
    <form id="${id}AdmissionForm" novalidate>
      <div class="dedicated-form-sheet" data-dedicated-form="${esc(id)}">
        <div class="dedicated-triangles" aria-hidden="true"></div>
        <div class="dedicated-sheet-inner">
          <header class="dedicated-header">
            <div class="crest-rc-wrap"><picture class="dedicated-crest"><source srcset="/images/amrat-college-logo.webp" type="image/webp" /><img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" decoding="async" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" /></picture><p class="crest-rc">RC.8157490</p></div>
            <div class="dedicated-heading">
              <div class="dedicated-title">AMRAT COLLEGE KANO</div>
              <p class="dedicated-address">ADD: ZUWO TOWN, KIRU L.G.A KANO STATE</p>
              <p class="dedicated-address">G.S.M 07061966143, 09073269724</p>
              <p class="dedicated-section-label" data-i18n="${headerKey}">${esc(t(headerKey))}</p>
              <p class="dedicated-levels" data-i18n="${levelsKey}">${esc(t(levelsKey))}</p>
            </div>
            <button type="button" id="${id}PhotoBox" class="dedicated-passport" aria-label="Passport Photograph" data-i18n-aria-label="school.passport">
              <img id="${id}PhotoPreview" class="hidden" alt="Passport preview" />
              <span id="${id}PhotoPlaceholder" class="dedicated-passport-empty" data-i18n="school.passport">PASSPORT PHOTOGRAPH</span>
            </button>
          </header>
          <input type="file" id="${id}PhotoInput" accept="image/*" class="sr-only" />
          <button type="button" id="${id}PhotoRemove" class="ml-auto mt-2 hidden text-xs font-semibold text-red-600 hover:underline" data-i18n="wizard.photoRemove">Remove photo</button>

          <div class="dedicated-meta">
            <label for="${id}FormNo" class="dedicated-form-number"><span data-i18n="school.formNo">Form no:</span> <input id="${id}FormNo" class="dedicated-form-number-input" readonly aria-label="Form number" data-i18n-aria-label="school.formNo" /></label>
            <strong class="dedicated-meta-title" data-i18n="school.admissionForm">ADMISSION FORM</strong>
            <span><span data-i18n="school.fee">Fee</span> ${id === 'islamiyya' ? '<strong>₦1500</strong>' : '<strong data-i18n="dedicated.feeOffice">Confirm at School Office</strong>'}</span>
          </div>

          <section class="dedicated-form-section">
            <h3 class="dedicated-section-title" data-i18n="school.studentInfo">STUDENT'S INFORMATION</h3>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <label class="sm:col-span-2"><span class="dedicated-field-label"><span data-i18n="school.name">NAME</span> <span class="dedicated-req">*</span></span><input id="${id}StudentName" class="field" autocomplete="name" required /></label>
              <label class="sm:col-span-2"><span class="dedicated-field-label"><span data-i18n="school.address">ADDRESS</span> <span class="dedicated-req">*</span></span><textarea id="${id}StudentAddress" rows="2" class="field" required></textarea></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.dob">DATE OF BIRTH</span> <span class="dedicated-req">*</span></span><input id="${id}StudentDob" type="date" class="field" required /></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.gender">GENDER</span> <span class="dedicated-req">*</span></span><select id="${id}StudentGender" class="field" required><option value="" data-i18n="common.selectDash">— Select —</option><option value="Male" data-i18n="wizard.genderMale">Male</option><option value="Female" data-i18n="wizard.genderFemale">Female</option></select></label>
              <label><span class="dedicated-field-label" data-i18n="wizard.pob">PLACE OF BIRTH</span><input id="${id}StudentPob" class="field" /></label>
              <label><span class="dedicated-field-label">LGA</span><input id="${id}StudentLga" class="field" /></label>
              <label><span class="dedicated-field-label" data-i18n="wizard.state">STATE</span><input id="${id}StudentState" class="field" value="Kano" /></label>
              <label><span class="dedicated-field-label" data-i18n="wizard.nationality">NATIONALITY</span><input id="${id}StudentNationality" class="field" value="Nigerian" /></label>
              <label><span class="dedicated-field-label" data-i18n="school.phoneNo">PHONE NO</span><input id="${id}StudentPhone" type="tel" class="field" /></label>
              <label><span class="dedicated-field-label">Email</span><input id="${id}StudentEmail" type="email" class="field" /></label>
            </div>
          </section>

          <section class="dedicated-form-section">
            <h3 class="dedicated-section-title" data-i18n="school.parentInfo">PARENT'S OR GUARDIAN INFORMATION</h3>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <label class="sm:col-span-2"><span class="dedicated-field-label"><span data-i18n="school.name">NAME</span> <span class="dedicated-req">*</span></span><input id="${id}ParentName" class="field" required /></label>
              <label class="sm:col-span-2"><span class="dedicated-field-label"><span data-i18n="school.address">ADDRESS</span> <span class="dedicated-req">*</span></span><textarea id="${id}ParentAddress" rows="2" class="field" required></textarea></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.phoneNo">PHONE NO</span> <span class="dedicated-req">*</span></span><input id="${id}ParentPhone" type="tel" class="field" required /></label>
              <label><span class="dedicated-field-label" data-i18n="school.email">EMAIL</span><input id="${id}ParentEmail" type="email" class="field" /></label>
              <label><span class="dedicated-field-label" data-i18n="school.occupation">OCCUPATION</span><input id="${id}ParentOccupation" class="field" /></label>
              <label><span class="dedicated-field-label" data-i18n="wizard.relationship">RELATIONSHIP</span><input id="${id}ParentRelation" class="field" /></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.dob">DATE OF BIRTH</span> <span class="dedicated-req">*</span></span><input id="${id}ParentDob" type="date" class="field" required /></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.nationality">NATIONALITY</span> <span class="dedicated-req">*</span></span><input id="${id}ParentNationality" class="field" required /></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.state">STATE</span> <span class="dedicated-req">*</span></span><input id="${id}ParentState" class="field" required /></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.lga">LGA</span> <span class="dedicated-req">*</span></span><input id="${id}ParentLga" class="field" required /></label>
            </div>
          </section>

          <section class="dedicated-form-section">
            <h3 class="dedicated-section-title" data-i18n="school.admissionInfo">ADMISSION INFORMATION</h3>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              ${previousSchoolFieldsHTML()}
              <label><span class="dedicated-field-label"><span data-i18n="${classLabelKey}">${esc(t(classLabelKey))}</span> <span class="dedicated-req">*</span></span><select id="${id}Class" class="field" required></select></label>
              <label><span class="dedicated-field-label"><span data-i18n="school.session">SESSION</span> <span class="dedicated-req">*</span></span><select id="${id}Session" class="field" required><option value="" data-i18n="wizard.sessionSelect">— Select session —</option><option>2025/2026</option><option selected>2026/2027</option><option>2027/2028</option></select></label>
              <div class="sm:col-span-2"><span class="dedicated-field-label" data-i18n="dedicated.schedule">SCHEDULE</span><p id="${id}Mode" class="rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-navy"></p></div>
              <label class="sm:col-span-2"><span class="dedicated-field-label" data-i18n="cert.label">Previous School Certificate / Testimonial (Optional)</span><input type="file" id="${id}Certificates" class="field !py-2" multiple accept="image/jpeg,image/png,image/webp,application/pdf,.pdf" /></label>
            </div>
            <p class="mt-2 text-xs text-slate-500" data-i18n="cert.hint">JPG, PNG, WebP or PDF · up to 5 MB per file · up to 5 files</p>
            <ul id="${id}CertificateList" class="cert-upload-list mt-2 space-y-1.5"></ul>
          </section>
          ${subjectFieldsHTML()}

          <div class="dedicated-official-use" data-readonly="true" aria-readonly="true">
            <h3 data-i18n="school.officialUse">FOR OFFICIAL USE ONLY</h3>
            <p class="dedicated-official-line"><span data-i18n="school.admitted">ADMITTED</span>: __________ &nbsp; <span data-i18n="school.notAdmitted">NOT ADMITTED</span>: __________ &nbsp; <span data-i18n="${config.officialClassLabelKey || 'school.classAdmitted'}">${esc(t(config.officialClassLabelKey || 'school.classAdmitted'))}</span>: __________</p>
            <p class="dedicated-official-line"><span data-i18n="school.checkedBy">CHECKED BY</span>: ________________________________________</p>
            <p class="dedicated-official-line signature-slot"><span><span data-i18n="school.sign">SIGN</span>:</span>${signatureImageHTML('signature-image-form', 'Amrat College official signature')}<span class="signature-slot-date"><span data-i18n="school.date">DATE</span>: ____________________</span></p>
          </div>
        </div>
        <div class="dedicated-triangles dedicated-triangles-bottom" aria-hidden="true"></div>
      </div>
      <div id="${id}FormError" class="mx-5 mt-5 hidden rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:mx-7" role="alert"></div>
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-7">
        <p class="text-xs text-slate-500">Zuwo, Kiru L.G.A.</p>
        <button type="submit" id="${id}Submit" class="btn btn-orange" data-i18n="wizard.submit">Submit Application ✓</button>
      </div>
    </form>
    <div id="${id}Success" class="hidden">
      <div class="bg-med px-6 py-5 text-center text-white">
        <p class="font-display text-xl font-extrabold" data-i18n="wizard.successTitle">Application Submitted Successfully!</p>
        <p class="mt-1 text-sm text-white/85"><span data-i18n="wizard.successRefLabel">Your reference number is</span> <strong id="${id}SuccessRef" class="rounded bg-white/20 px-2 py-0.5"></strong></p>
        <p id="${id}SuccessNote" class="mt-1 text-xs text-white/70" data-i18n="${successNoteKey}">${esc(t(successNoteKey))}</p>
      </div>
      <div class="flex flex-wrap justify-center gap-3 px-6 pt-5">
        <button type="button" id="${id}PrintBtn" class="btn btn-primary" data-i18n="school.printPdf">Print / Save as PDF</button>
        <button type="button" id="${id}ShareBtn" class="btn btn-outline" data-i18n="common.sharePdf">Share / Save to Drive</button>
        <button type="button" id="${id}ViewAdminBtn" class="btn btn-outline" data-i18n="school.viewAdmin">View in Admin Panel</button>
        <button type="button" id="${id}NewAppBtn" class="btn btn-green" data-i18n="wizard.newApp">Submit Another Application</button>
      </div>
      <div class="p-4 sm:p-6"><div id="${id}SlipPreview" class="mx-auto max-w-3xl"></div></div>
    </div>`;
  }

  function init({ loadApps } = {}) {
    if (initialized) return;
    initialized = true;
    if (loadApps) loadApplications = loadApps;
    renderPanel();
    renderOptions(options[0]?.value);
    if (subjects.length) renderSubjectRows(subjects.map((subject) => ({ subject, grade: '' })));
    updateModeLabel();
    updateFormNumber();
    // These panels are rendered after initI18n's first static pass.
    applyLanguage(getLang(), { store: false, notify: false });

    const formEl = form();
    formEl?.addEventListener('input', (event) => {
      event.target.classList?.remove('field-error');
      queueDraft();
    });
    formEl?.addEventListener('change', queueDraft);
    formEl?.addEventListener('submit', submit);
    classSelector()?.addEventListener('change', () => {
      const option = optionFor(value(`#${id}Class`));
      if (!option) return;
      activeKey = keyFor(option);
      storedCourse = option.value;
      writeDraft();
      document.dispatchEvent(new CustomEvent('dedicated-class-selected', {
        detail: { category, course: option.value, section: id },
      }));
    });
    document.getElementById(`${id}Session`)?.addEventListener('change', () => {
      updateFormNumber();
      queueDraft();
    });
    document.getElementById(`${id}PhotoBox`)?.addEventListener('click', () => document.getElementById(`${id}PhotoInput`)?.click());
    document.getElementById(`${id}PhotoInput`)?.addEventListener('change', (event) => {
      handlePhoto(event.target.files?.[0]);
      event.target.value = '';
    });
    document.getElementById(`${id}PhotoRemove`)?.addEventListener('click', (event) => {
      event.stopPropagation();
      setPhoto('');
      queueDraft();
    });
    document.getElementById(`${id}Certificates`)?.addEventListener('change', (event) => {
      handleCertificates(event.target.files);
      event.target.value = '';
    });
    document.getElementById(`${id}CertificateList`)?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-cert-remove]');
      if (!button) return;
      certificates.splice(+button.dataset.certRemove, 1);
      renderCertificateList();
      queueDraft();
    });
    document.getElementById(`${id}NewAppBtn`)?.addEventListener('click', () => {
      const option = currentOption() || options[0];
      if (!option) return;
      currentApp = null;
      success()?.classList.add('hidden');
      form()?.classList.remove('hidden');
      resetForm(option);
      draftDirty = true;
      writeDraft({ base: {} });
      panel()?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById(`${id}ViewAdminBtn`)?.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('dedicated-admin'));
    });
    window.addEventListener('pagehide', flushDraft);
    onLanguageChange(() => {
      renderOptions(currentOption()?.value);
      updateModeLabel();
      if (currentApp && success() && !success().classList.contains('hidden')) renderSuccess(currentApp);
    });
  }

  return {
    init,
    activate: (catId, courseValue) => {
      if (catId !== category) { deactivate(); return; }
      const option = optionFor(courseValue);
      if (!option) { deactivate(); return; }
      activate(option, keyFor(option));
    },
    captureTransition,
    deactivate,
    flushDraft,
    isActive,
    pageSubtitle: () => t(pageSubtitleKey),
    optionFor,
    options,
  };
}
