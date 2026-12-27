import { ADMISSION_CATEGORIES, ISLAMIYYA_SUBJECTS, formatApplicationRef } from './data.js';
import { createDedicatedAdmission, dedicatedDocumentHeader, dedicatedField, dedicatedSection, dedicatedOfficialUse } from './dedicated-admission.js';
import { certSlipHTML } from './certificate-attach.js';
import { esc } from './print.js';
import { t } from './i18n.js';

export const ISLAMIYYA_MODE = "Islamiyya Classes (Qur'an & Islamic Studies)";
export const ISLAMIYYA_OPTIONS = (ADMISSION_CATEGORIES.find((category) => category.id === 'islamiyya')?.classes || []).map((stage) => ({
  value: stage,
  label: stage,
  aliases: [stage.replace(/\s+/g, '')],
  category: 'islamiyya',
}));

function optionFor(stageValue) {
  const wanted = String(stageValue ?? '').trim().toLowerCase().replace(/\s+/g, '');
  return ISLAMIYYA_OPTIONS.find((option) =>
    option.value.toLowerCase().replace(/\s+/g, '') === wanted
    || option.aliases.some((alias) => alias.toLowerCase().replace(/\s+/g, '') === wanted)) || null;
}

export function islamiyyaStageValue(stageValue) {
  return optionFor(stageValue)?.value || stageValue || '';
}

export function isIslamiyyaApplication(app) {
  return app?.category === 'islamiyya';
}

function subjectRows(app) {
  const stored = app.sittings?.[0]?.rows?.filter((row) => row.subject || row.grade) || [];
  const rows = stored.length ? stored : ISLAMIYYA_SUBJECTS.map((subject) => ({ subject, grade: '' }));
  return rows.map((row, index) => `<tr>
    <td style="text-align:center;width:10%">${index + 1}</td>
    <td style="height:22px">${esc(row.subject || ISLAMIYYA_SUBJECTS[index] || '')}</td>
    <td style="text-align:center;width:24%">${esc(row.grade || '—')}</td>
  </tr>`).join('');
}

export function islamiyyaSlipHTML(app) {
  const applicant = app.applicant || {};
  const guardian = app.guardian || {};
  const option = optionFor(app.course);
  const formNumber = formatApplicationRef(app.formNumber || app.ref || '');
  const schedule = app.mode === ISLAMIYYA_MODE ? t('islamiyya.modeLabel') : app.mode;

  return `<div class="doc dedicated-doc islamiyya-doc" data-dedicated-template="islamiyya" data-stored-stage="${esc(app.course || '')}">
    <div class="dedicated-triangles" aria-hidden="true"></div>
    <div class="dedicated-doc-body">
      ${dedicatedDocumentHeader({ headerKey: 'islamiyya.documentHeader', levelsKey: 'islamiyya.levels', photo: app.photo })}
      <div class="dedicated-doc-meta">
        <span>${esc(t('school.formNo'))} <strong>${esc(formNumber)}</strong></span>
        <strong class="dedicated-doc-meta-title">${esc(t('school.admissionForm'))}</strong>
        <span>${esc(t('school.fee'))} <strong>${esc(t('dedicated.feeOffice'))}</strong></span>
      </div>

      ${dedicatedSection('school.studentInfo', [
        dedicatedField('school.name', applicant.fullname, { full: true, required: true }),
        dedicatedField('school.address', applicant.address, { full: true, required: true }),
        dedicatedField('school.dob', applicant.dob, { required: true }),
        dedicatedField('school.gender', applicant.gender, { required: true }),
        dedicatedField('school.phoneNo', applicant.phone),
        dedicatedField('dedicated.email', applicant.email),
      ].join(''))}

      ${dedicatedSection('school.parentInfo', [
        dedicatedField('school.name', guardian.name, { full: true, required: true }),
        dedicatedField('school.address', guardian.address, { full: true, required: true }),
        dedicatedField('school.phoneNo', guardian.phone, { required: true }),
        dedicatedField('school.occupation', guardian.occupation),
        dedicatedField('school.dob', guardian.dob, { required: true }),
        dedicatedField('school.nationality', guardian.nationality, { required: true }),
        dedicatedField('school.state', guardian.state, { required: true }),
        dedicatedField('school.lga', guardian.lga, { required: true }),
        dedicatedField('dedicated.email', guardian.email),
      ].join(''))}

      ${dedicatedSection('school.admissionInfo', [
        dedicatedField('islamiyya.stageLabel', option?.label || app.course, { required: true, storedValue: app.course }),
        dedicatedField('school.session', app.session, { required: true }),
        dedicatedField('islamiyya.scheduleLabel', schedule, { full: true }),
      ].join(''))}

      <section class="dedicated-doc-section">
        <h2 class="dedicated-doc-section-title">${esc(t('islamiyya.subjectsTitle'))}</h2>
        <p class="dedicated-doc-subjects-note">${esc(t('islamiyya.subjectsHint'))}</p>
        <table class="dedicated-subject-table"><thead><tr><th style="width:10%;text-align:center">S/N</th><th>${esc(t('wizard.subjectPlaceholder'))}</th><th style="width:24%;text-align:center">${esc(t('wizard.gradeOption'))}</th></tr></thead>
          <tbody>${subjectRows(app)}</tbody>
        </table>
      </section>

      ${certSlipHTML(app)}

      ${dedicatedOfficialUse('islamiyya.stageAdmitted')}
      <p class="dedicated-doc-ref">${esc(t('school.formNo'))} ${esc(formNumber)} · ${esc(formatApplicationRef(app.ref || ''))}</p>
    </div>
    <div class="dedicated-triangles dedicated-triangles-bottom" aria-hidden="true"></div>
  </div>`;
}

export const islamiyyaAdmission = createDedicatedAdmission({
  id: 'islamiyya',
  panelId: 'islamiyyaAdmissionPanel',
  category: 'islamiyya',
  mode: ISLAMIYYA_MODE,
  options: ISLAMIYYA_OPTIONS,
  subjects: ISLAMIYYA_SUBJECTS,
  panelTitleKey: 'islamiyya.panelTitle',
  panelSubtitleKey: 'islamiyya.panelSubtitle',
  headerKey: 'islamiyya.documentHeader',
  levelsKey: 'islamiyya.levels',
  classLabelKey: 'islamiyya.stageLabel',
  modeLabelKey: 'islamiyya.modeLabel',
  pageSubtitleKey: 'islamiyya.pageSubtitle',
  successNoteKey: 'islamiyya.successNote',
  subjectsTitleKey: 'islamiyya.subjectsTitle',
  subjectsHintKey: 'islamiyya.subjectsHint',
  officialClassLabelKey: 'islamiyya.stageAdmitted',
  templateHTML: islamiyyaSlipHTML,
});

export const initIslamiyyaAdmission = islamiyyaAdmission.init;
export const syncIslamiyyaAdmission = islamiyyaAdmission.activate;
export const captureIslamiyyaTransition = islamiyyaAdmission.captureTransition;
export const flushIslamiyyaDraft = islamiyyaAdmission.flushDraft;
export const isIslamiyyaAdmissionActive = islamiyyaAdmission.isActive;
