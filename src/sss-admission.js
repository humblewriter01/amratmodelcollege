import { formatApplicationRef } from './data.js';
import { createDedicatedAdmission, dedicatedDocumentHeader, dedicatedField, dedicatedSection, dedicatedOfficialUse } from './dedicated-admission.js';
import { certSlipHTML } from './certificate-attach.js';
import { esc } from './print.js';
import { t } from './i18n.js';

export const SSS_MODE = 'School Day (Monday – Friday)';
export const SSS_OPTIONS = [1, 2, 3].map((number) => ({
  value: `SSS ${number}`,
  label: `SSS${number}`,
  aliases: [`SSS${number}`],
  category: 'secondary',
}));

function optionFor(courseValue) {
  const wanted = String(courseValue ?? '').trim().toLowerCase().replace(/\s+/g, '');
  return SSS_OPTIONS.find((option) =>
    option.value.toLowerCase().replace(/\s+/g, '') === wanted
    || option.aliases.some((alias) => alias.toLowerCase() === wanted)) || null;
}

export function sssCourseValue(courseValue) {
  return optionFor(courseValue)?.value || courseValue || '';
}

export function isSssApplication(app) {
  return app?.category === 'secondary' && !!optionFor(app.course);
}

export function sssSlipHTML(app) {
  const applicant = app.applicant || {};
  const guardian = app.guardian || {};
  const option = optionFor(app.course);
  const school = app.schools?.find((item) => item.name || item.dates || item.cert)
    || (typeof app.previousSchool === 'string' ? { name: app.previousSchool } : app.previousSchool || {});
  const previousSchool = school.name || '';
  const attendance = school.dates || '';
  const certificate = school.cert || '';
  const formNumber = formatApplicationRef(app.formNumber || app.ref || '');
  const schedule = app.mode === SSS_MODE ? t('sss.modeLabel') : app.mode;

  return `<div class="doc dedicated-doc sss-doc" data-dedicated-template="sss" data-stored-course="${esc(app.course || '')}">
    <div class="dedicated-triangles" aria-hidden="true"></div>
    <div class="dedicated-doc-body">
      ${dedicatedDocumentHeader({ headerKey: 'sss.documentHeader', levelsKey: 'sss.levels', photo: app.photo })}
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
        dedicatedField('school.previousSchool', previousSchool, { full: true }),
        dedicatedField('wizard.schoolColDate', attendance),
        dedicatedField('wizard.schoolColCert', certificate),
        dedicatedField('sss.classLabel', option?.label || app.course, { required: true, storedValue: app.course }),
        dedicatedField('school.session', app.session, { required: true }),
        dedicatedField('sss.scheduleLabel', schedule, { full: true }),
      ].join(''))}

      ${certSlipHTML(app)}

      ${dedicatedOfficialUse()}
      <p class="dedicated-doc-ref">${esc(t('school.formNo'))} ${esc(formNumber)} · ${esc(formatApplicationRef(app.ref || ''))}</p>
    </div>
    <div class="dedicated-triangles dedicated-triangles-bottom" aria-hidden="true"></div>
  </div>`;
}

export const sssAdmission = createDedicatedAdmission({
  id: 'sss',
  panelId: 'sssAdmissionPanel',
  category: 'secondary',
  mode: SSS_MODE,
  options: SSS_OPTIONS,
  previousSchool: true,
  panelTitleKey: 'sss.panelTitle',
  panelSubtitleKey: 'sss.panelSubtitle',
  headerKey: 'sss.documentHeader',
  levelsKey: 'sss.levels',
  classLabelKey: 'sss.classLabel',
  modeLabelKey: 'sss.modeLabel',
  pageSubtitleKey: 'sss.pageSubtitle',
  successNoteKey: 'sss.successNote',
  templateHTML: sssSlipHTML,
});

export const initSssAdmission = sssAdmission.init;
export const syncSssAdmission = sssAdmission.activate;
export const captureSssTransition = sssAdmission.captureTransition;
export const flushSssDraft = sssAdmission.flushDraft;
export const isSssAdmissionActive = sssAdmission.isActive;
