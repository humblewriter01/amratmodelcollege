/* ════════════════════════════════════════════════════════════════════════
   EN / HA i18n for the Amrat College portal.

   Source of truth for UI strings. Static markup in index.html opts in with
   data-i18n / data-i18n-html / data-i18n-placeholder / data-i18n-aria-label;
   JS-rendered areas (hero, course cards, wizard, results) read this module
   via t() / heroSlideText() and re-render on `onLanguageChange`.

   IMPORTANT — translation provenance:
   No translation API or verified Hausa glossary exists in this repo /
   environment, so NOTHING here was machine-translated or claimed verified.
   Hausa (`ha`) values are first-draft wording using everyday vocabulary
   plus the exact core phrases supplied in the project brief
   (Shirye-shirye, Koma Baya, Tuntuɓe Mu, Lafiya ita ce Arziki, Neman Shiga).
   Every HA draft is listed in I18N_REVIEW.md with a status/confidence and
   needs native-speaker (Kano) verification before official use.

   Deliberately NOT translated (identical in en/ha, flagged in
   I18N_REVIEW.md): proper nouns & acronyms (Amrat College, Madobi, Zuwo,
   CHEW & J-CHEW, WAEC/NECO, RC. 8157490, emails, phone numbers), official
   programme/course titles & credentials in src/data.js, class/session/
   subject names stored as form values, legacy/college printable admission
   slips and the report sheet, and the legal applicant statement. The shared
   Amrat College school form and the dedicated SSS/Islamiyya forms
   localize their field and official-use labels while proper nouns, stored
   values, addresses, phone numbers and fees stay unchanged. Hausa display descriptions, durations,
   modes and entry text in src/data.js are drafts for review.
   Stored form *values* (course ids, mode values, gender, class names …) never
   change with language — only display labels do.
   ════════════════════════════════════════════════════════════════════════ */

export const LANG_STORAGE_KEY = 'amcohsat_lang_v1';
export const SUPPORTED_LANGS = ['en', 'ha'];

const dictionaries = {
  en: {
    'lang.label': 'Language',
    'common.back': '← Back',
    'common.backToSearch': '← Back to Search',
    'common.phoneNumber': 'Phone Number <span class="req">*</span>',
    'common.selectDash': '— Select —',
    'common.sharePdf': 'Share / Save to Drive',
    'common.shareDownloaded': 'PDF downloaded — share it from your downloads to Drive or WhatsApp.',
    'common.sharePreparing': 'Preparing PDF…',
    'common.shareFailed': 'Could not create the PDF. Opening print instead — choose “Save as PDF”.',

    'nav.home': 'Home',
    'nav.programs': 'Programs',
    'nav.campuses': 'Campuses',
    'nav.checkResult': 'Check Result',
    'nav.apply': 'Apply',
    'nav.applyForAdmission': 'Apply for Admission',
    'nav.motto': '✚ HEALTH IS WEALTH',
    'nav.mottoShort': 'Health is Wealth',

    'route.home.title': 'Amrat College of Health Sciences And Technology (AMCOHSAT, Kano)',
    'route.programs.title': 'Programs & Courses · Amrat College of Health Sciences And Technology',
    'route.admissions.title': 'Online Admission Application · Amrat College',
    'route.results.title': 'Student Result Checker · Amrat College',
    'route.contact.title': 'Campuses & Contact · Amrat College',

    /* Hero slide copy. Photos / positions / CTAs' targets stay in
       src/slides.js — only the visible wording lives here. */
    hero: {
      welcome: {
        badge: 'WELCOME · KANO, NIGERIA',
        title: 'Welcome to Amrat College, Kano',
        text: 'Amrat College — training healthcare professionals and nurturing young minds. Motto: <strong class="text-white">“Health is Wealth.”</strong>',
      },
      diploma: {
        badge: 'HEALTH SCIENCES LABS & PROGRAMMES',
        title: 'Health Sciences Labs & Programmes',
        text: 'Explore 12 Health Sciences courses and 14 track options across ND, Diploma and Certificate programmes — full-time & part-time.',
      },
      'nursery-primary': {
        badge: 'NURSERY & PRIMARY',
        title: 'Nursery & Primary Classes',
        text: 'Happy, well-cared-for children building a strong foundation — Nursery 1 to Nursery 2 and Primary 1 to Primary 6 at our Zuwo, Kiru school campus.',
      },
      secondary: {
        badge: 'SECONDARY SCHOOL',
        title: 'Secondary School (JSS & SSS)',
        text: 'Strong academics from JSS 1 through SSS 3 — confident, disciplined young people prepared for examinations and higher studies.',
      },
      islamiyya: {
        badge: 'ISLAMIYYA SECTION',
        title: 'Islamiyya Studies',
        text: 'Dedicated Islamic learning with Qur’an, Hadith, Huruff and Hisnul Muslim — faith and character alongside academic growth.',
      },
      madobi: {
        badge: 'MADOBI L.G.A. CAMPUS',
        title: 'Amrat College of Health Sciences And Technology — Madobi Campus',
        text: 'Visit the Amrat College of Health Sciences And Technology campus at Madobi L.G.A., adjacent Musubahu Petrol Station, Kano — spacious, welcoming and focused on health training.',
      },
      'zuwo-kiru': {
        badge: 'ZUWO–KIRU SCHOOL CAMPUS',
        title: 'Zuwo–Kiru School Campus',
        text: 'Our Nursery, Primary, Secondary and Islamiyya school home in Zuwo, Kiru L.G.A., Kano State — a safe, friendly place to learn and grow.',
      },
      clinical: {
        badge: 'CLINICAL & COMMUNITY TRAINING',
        title: 'Clinical & Community Training',
        text: 'Hands-on bedside skills, laboratory practice and community health outreach that prepare our students to serve families and communities with confidence.',
      },
    },

    'stats.s1Title': 'Accredited Health Programmes',
    'stats.s1Sub': '12 courses · 14 track options',
    'stats.s2Title': 'Full & Part-Time',
    'stats.s2Sub': 'Mon–Fri · Fri–Sun study options',
    'stats.s3Sub': 'Plus Islamiyya section',
    'stats.s4Sub': 'Fully registered institution',

    'home.showcaseTitle': 'One Institution, <span class="text-med">Two Campuses</span>',
    'home.showcaseSub': "From a child's first classroom to professional health qualifications — Amrat College covers the full journey.",
    'home.madobiBadge': 'MADOBI CAMPUS',
    'home.madobiDesc': 'Twelve health sciences courses across ND, Diploma and Certificate programmes — with practical, hands-on training at Madobi.',
    'home.madobiBullet1': 'ND, Diploma & Certificate health programmes',
    'home.madobiBullet2': 'Full-time (Mon–Fri) & Part-time (Fri–Sun)',
    'home.madobiBullet3': 'Application fee only ₦7,500 (non-refundable)',
    'home.explorePrograms': 'Explore Programs →',
    'home.zuwoBadge': 'ZUWO, KIRU CAMPUS',
    'home.schoolDesc': 'A caring school environment at Zuwo, Kiru L.G.A. with strong academics and a dedicated Islamiyya section.',
    'home.schoolBullet3': 'Online result checker for parents',
    'home.programsTitle': 'Our Health Sciences <span class="text-med">Programs</span>',
    'home.programsSub': 'Choose a programme and apply online in minutes.',
    'home.viewAll': 'View all details →',
    'home.howTitle': 'How to Apply in <span class="text-accent">3 Steps</span>',
    'home.step1Title': 'Fill the Online Form',
    'home.step1Text': 'Choose a category and complete the online admission form.',
    'home.step2Title': 'Print Your Application Slip',
    'home.step2Text': 'Download or print your slip with its reference number and bring it, with your passport photos, to the college.',
    'home.step3Title': 'Pay Fee & Submit',
    'home.step3Text': 'Health Sciences applicants pay ₦7,500 at Madobi office; school & Islamiyya fees are confirmed at Zuwo office.',
    'founder.eyebrow': 'Meet Our Founder',
    'founder.name': 'Dr. Sani Ahmed Said',
    'founder.credentials': 'MSc, BS.c, DPA, PHA, HPDDPIT, (NPF, BUK, IOU, Empire).',
    'founder.role': 'Founder / Proprietor',
    'founder.bio1': 'Dr. Sani Ahmed Said founded Amrat College with a vision to bring quality, affordable education to Kano State — from early childhood learning through health sciences training.',
    'founder.bio2': 'Under his leadership, Amrat College of Health Sciences And Technology (AMCOHSAT, Kano) at Madobi and Amrat Nursery, Primary & Secondary School at Zuwo, Kiru L.G.A. continue to grow, nurturing young learners and future health professionals.',
    'home.applyNow': 'Apply Now',

    'programs.title': 'Programs & Courses',
    'programs.sub': 'Accredited ND, Diploma and Certificate programmes at the Amrat College of Health Sciences And Technology campus, Madobi.',
    'programs.entryTitle': 'Entry Requirements',
    'programs.entry1': '<strong class="text-navy">ND &amp; Diploma Programmes:</strong> 5 Credits in WAEC/NECO (including English Language and Mathematics).',
    'programs.entry2': '<strong class="text-navy">J-CHEW (ND):</strong> 3 Credits in WAEC/NECO.',
    'programs.entry3': '<strong class="text-navy">Remedial Health Sciences (Certificate):</strong> 2 Passes in WAEC/NECO.',
    'programs.modesTitle': 'Study Modes & Fees',
    'programs.modeFull': 'FULL TIME',
    'programs.modeFullSub': 'Monday – Friday, at Madobi Campus',
    'programs.modePart': 'PART TIME',
    'programs.modePartSub': 'Friday – Sunday, ideal for workers & serving staff',
    'programs.feeLabel': 'APPLICATION FEE (NON-REFUNDABLE)',

    'courses.duration': 'Duration',
    'courses.studyMode': 'Study Mode',
    'courses.entryRequirement': 'Entry Requirement',
    'courses.selectApply': 'Select & Apply →',

    'adm.title': 'Online Admission Application',
    'adm.sideNote': 'Online admission form',
    'adm.formTitle': 'Admission Application Form',
    'wizard.step1Diploma': 'Program & Session',
    'wizard.step1School': 'Class & Session',
    'wizard.step2': 'Applicant Details',
    'wizard.step3': 'Parent / Guardian',
    'wizard.step4Diploma': 'Education & O-Level',
    'wizard.step4School': 'School Background',
    'wizard.step5': 'Declaration & Submit',
    'wizard.admissionCategory': 'Admission Category <span class="req">*</span>',
    'wizard.classFor': 'Class Applying For <span class="req">*</span>',
    'wizard.sessionSelect': '— Select session —',
    'wizard.selectCourse': '— Select a course —',
    'wizard.selectClass': '— Select a class —',
    'wizard.passportLabel': 'Passport Photograph',
    'wizard.photoUpload': 'Tap to upload photo',
    'wizard.photoAttachNote': 'Attach 2 recent passports',
    'wizard.photoRemove': 'Remove photo',
    'wizard.sectionA': 'Section A — Applicant Personal Details',
    'wizard.fullName': 'Full Name <span class="req">*</span>',
    'wizard.gender': 'Gender <span class="req">*</span>',
    'wizard.genderMale': 'Male',
    'wizard.genderFemale': 'Female',
    'wizard.dob': 'Date of Birth',
    'wizard.pob': 'Place of Birth',
    'wizard.pobPlaceholder': 'Town / City',
    'wizard.nationality': 'Nationality',
    'wizard.state': 'State',
    'wizard.emailAddress': 'Email Address <span class="req">*</span>',
    'wizard.address': 'Residential Address',
    'wizard.addressPlaceholder': 'House / street, area, town',
    'wizard.sectionB': 'Section B — Parent / Guardian Details',
    'wizard.guardianFullName': 'Parent/Guardian Full Name <span class="req">*</span>',
    'wizard.occupation': 'Occupation',
    'wizard.occupationPlaceholder': 'e.g. Trader, Civil Servant…',
    'wizard.relationship': 'Relationship',
    'wizard.relationshipPlaceholder': 'e.g. Father, Mother, Uncle',
    'wizard.eduHeadingDiploma': 'Educational Background',
    'wizard.eduHeadingSchool': 'Educational Background (Optional)',
    'wizard.eduOptionalNote': 'Optional — fill in a previous school attended (if any) or skip to Continue.',
    'wizard.schoolColName': 'NAME OF SCHOOL ATTENDED',
    'wizard.schoolColDate': 'DATE OF ATTENDANCE',
    'wizard.schoolColCert': 'CERTIFICATE OBTAINED',
    'wizard.addSchool': '+ Add School (max 5)',
    'wizard.certTitleDiploma': 'Details of Certificate Obtained with Grade',
    'wizard.certTitleSchool': 'School Subjects & Grades',
    'wizard.certTitleIslamiyya': 'Islamiyya Subjects',
    'wizard.certSubSchool': '(Optional — school curriculum subjects; grades only if transferring)',
    'wizard.certSubIslamiyya': "(Qur'an · Hadith · Huruff · Hisnul Muslim — grades optional)",
    'wizard.reviewTitle': 'Review Your Application',
    'wizard.statementHeading': 'Applicant Statement<br /><span class="text-xs font-semibold normal-case tracking-normal text-slate-500">Please read the statement below and sign</span>',
    'wizard.signatureLabel': 'Applicant Signature (type full name) <span class="req">*</span>',
    'wizard.signaturePlaceholder': 'Type your full name to sign',
    'wizard.date': 'Date',
    'wizard.agree': 'I have read and agree to the applicant statement above.',
    'wizard.continue': 'Continue →',
    'wizard.submit': 'Submit Application ✓',
    'wizard.stepOf': 'Step {n} of 5',
    'wizard.stepReviewSuffix': ' · Review & sign',
    'wizard.backPageTitle': 'Back to previous page',
    'wizard.prevStepTitle': 'Previous step',
    'wizard.draftHint': 'Your progress on this device is saved automatically as you type.',
    'wizard.successTitle': 'Application Submitted Successfully!',
    'wizard.successRefLabel': 'Your reference number is',
    'wizard.printSlip': 'Print / Save Slip',
    'wizard.newApp': 'Submit Another Application',
    'wizard.schoolNamePlaceholder': 'Name of school',
    'wizard.sittingSubjectHeader': 'S/N · SUBJECT',
    'wizard.subjectPlaceholder': 'Subject',
    'wizard.schoolSubjectsBadge': 'SCHOOL SUBJECTS',
    'wizard.islamiyyaSubjectsBadge': 'ISLAMIYYA SUBJECTS',
    'wizard.subjectsOptionalNote': 'Optional — enter grades only if from a previous school',
    'wizard.gradeOption': 'Grade',
    'wizard.hintDiploma': 'Amrat College of Health Sciences And Technology · Madobi L.G.A. Campus',
    'wizard.hintSchoolTemplate': '{tagline} · Amrat College School, Zuwo, Kiru L.G.A., Kano',
    'wizard.subtitleDiploma': 'Application form for Health Sciences ND, Diploma and Certificate programmes · Non-refundable fee ₦7,500',
    'wizard.subtitleSchoolTemplate': 'Application form for admission into {label} — Amrat College School, Zuwo, Kiru L.G.A., Kano',
    'wizard.officeNoteDiploma': 'Attach 2 recent passport photographs when submitting at the college',
    'wizard.officeNoteSchool': 'Bring 2 recent passport photographs of the pupil to the school office at Zuwo, Kiru L.G.A.',
    'wizard.successNoteDiploma': 'Print this slip and bring it with 2 recent passport photographs to the college office. Application fee: ₦7,500 (non-refundable).',
    'wizard.successNoteSchool': 'Print this slip and bring it with 2 recent passport photographs to the school office at Zuwo, Kiru L.G.A. Fees are confirmed at the school office.',
    'wizard.feesPayment': 'Fees & Payment',
    'wizard.feeSchoolBox': 'Confirm at School Office <span class="block text-xs font-medium text-slate-500">Zuwo, Kiru L.G.A. · 07061966143</span>',
    'wizard.feeNonRefundable': '(non-refundable)',
    'wizard.classSchedule': 'Class Schedule <span class="req">*</span>',
    'wizard.modeFullTitle': 'Full Time',
    'wizard.modeFullSub': 'Monday – Friday',
    'wizard.modePartTitle': 'Part Time',
    'wizard.modePartSub': 'Friday – Sunday',
    'wizard.modeSchoolDayTitle': 'Full School Day',
    'wizard.modeSchoolDaySub': 'Monday – Friday · Zuwo, Kiru Campus',
    'wizard.modeIslamiyyaTitle': 'Islamiyya Classes',
    'wizard.photoAttached': 'Passport photo attached.',
    'review.category': 'Admission Category',
    'review.classFor': 'Class Applying For',
    'review.campus': 'Campus',
    'review.schedule': 'Schedule',
    'review.applicant': 'Applicant',
    'review.genderDob': 'Gender / DOB',
    'review.phone': 'Phone',
    'review.schoolsAttended': 'Schools Attended',
    'review.subjectsGrades': 'Subjects / Grades',

    /* Shared Amrat College school admission form. Class values
       remain stable; only these display labels change with the language. */
    'school.panelTitle': 'School Admission',
    'school.pageSubtitle': 'Application form for Pre-Nursery, Nursery, Primary and Secondary School — Amrat College, Zuwo Town, Kiru L.G.A, Kano State · Fee ₦1500',
    'school.panelSubtitle': 'Pre-Nursery, Nursery, Primary & Secondary School',
    'school.changeCategory': 'Change category',
    'school.section': 'SECTION',
    'school.formNo': 'Form no:',
    'school.admissionForm': 'ADMISSION FORM',
    'school.fee': 'Fee',
    'school.passport': 'PASSPORT PHOTOGRAPH',
    'school.studentInfo': "STUDENT'S INFORMATION",
    'school.parentInfo': "PARENT'S OR GUARDIAN INFORMATION",
    'school.admissionInfo': 'ADMISSION INFORMATION',
    'school.name': 'NAME',
    'school.address': 'ADDRESS',
    'school.dob': 'DATE OF BIRTH',
    'school.gender': 'GENDER',
    'school.phoneNo': 'PHONE NO',
    'school.occupation': 'OCCUPATION',
    'school.state': 'STATE',
    'school.nationality': 'NATIONALITY',
    'school.lga': 'LGA',
    'school.email': 'EMAIL',
    'school.previousSchool': 'PREVIOUS SCHOOL ATTENDED',
    'school.classToBeAdmitted': 'CLASS TO BE ADMITTED',
    'school.session': 'SESSION',
    'school.officialUse': 'FOR OFFICIAL USE ONLY',
    'school.admitted': 'ADMITTED',
    'school.notAdmitted': 'NOT ADMITTED',
    'school.classAdmitted': 'CLASS ADMITTED',
    'school.checkedBy': 'CHECKED BY',
    'school.sign': 'SIGN',
    'school.date': 'DATE',
    'school.printPdf': 'Print / Save as PDF',
    'school.viewAdmin': 'View in Admin Panel',
    'school.successNote': 'Print this form and bring a recent passport photograph to Zuwo, Kiru L.G.A. Fee: ₦1500.',
    'school.fixErrors': 'Please fix the following:',
    'school.requiredError': 'Please complete all required fields.',
    'school.invalidPhone': 'Enter a valid phone number.',
    'school.invalidDob': 'Date of birth cannot be in the future.',
    'school.photoAttached': 'Passport photo attached.',
    'school.photoError': 'The selected photo could not be read.',
    'school.legacyNote': 'SSS selections open the dedicated Senior Secondary (SSS 1–3) form.',

    /* Dedicated SSS and Islamiyya admission panels and printable documents. */
    'dedicated.feeOffice': 'Confirm at School Office',
    'dedicated.email': 'EMAIL',
    'dedicated.schedule': 'SCHEDULE',
    'sss.panelTitle': 'Senior Secondary Admission',
    'sss.panelSubtitle': 'SSS 1–3 · Zuwo, Kiru Campus',
    'sss.pageSubtitle': 'Application form for Senior Secondary (SSS 1–3) — Amrat College, Zuwo Town, Kiru L.G.A, Kano State',
    'sss.documentHeader': 'SENIOR SECONDARY (SSS 1–3)',
    'sss.levels': 'SSS1 · SSS2 · SSS3 · Zuwo, Kiru Campus',
    'sss.classLabel': 'CLASS TO BE ADMITTED (SSS)',
    'sss.scheduleLabel': 'SCHEDULE',
    'sss.modeLabel': 'School Day (Monday – Friday)',
    'sss.successNote': 'Print this form and bring a recent passport photograph to Zuwo, Kiru L.G.A. Fees are confirmed at the school office.',
    'islamiyya.panelTitle': 'Islamiyya Admission',
    'islamiyya.panelSubtitle': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'islamiyya.pageSubtitle': 'Application form for Islamiyya Section — Amrat College, Zuwo Town, Kiru L.G.A, Kano State',
    'islamiyya.documentHeader': 'ISLAMIYYA SECTION',
    'islamiyya.levels': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'islamiyya.stageLabel': 'STAGE / CLASS TO BE ADMITTED',
    'islamiyya.scheduleLabel': 'SCHEDULE',
    'islamiyya.modeLabel': "Islamiyya Classes (Qur'an & Islamic Studies)",
    'islamiyya.successNote': 'Print this form and bring a recent passport photograph to Zuwo, Kiru L.G.A. Fees are confirmed at the school office.',
    'islamiyya.subjectsTitle': 'ISLAMIYYA PROGRAMMES / SUBJECTS',
    'islamiyya.subjectsHint': "Qur'an · Hadith · Huruff · Hisnul Muslim — grades optional",
    'islamiyya.stageAdmitted': 'STAGE ADMITTED',

    'results.title': 'Student Result Checker',
    'results.sub': "Nursery, Primary & Secondary School (Amrat College School, Zuwo–Kiru) — look up a pupil's termly report sheet.",
    'results.hint': 'Enter the Student/Admission ID with the parent PIN (or normalized email), or tap Load Demo Result.',
    'results.studentId': 'Student / Admission ID',
    'results.email': 'Parent Email',
    'results.pin': 'Parent PIN',
    'results.notReleased': 'Results not yet released',
    'results.class': 'Class',
    'results.allClasses': 'All classes',
    'results.term': 'Term',
    'results.demoHint': 'Demo: <strong class="text-navy">AMCS/2026/001</strong> · Fatima Auwal Bello, JSS 2',
    'results.totalsNote': 'Totals & grades are calculated automatically (C.A. /40 + Exam /60).',
    'reportBuilder.title': 'Create / Edit Report Sheet',
    'reportBuilder.note': 'Auto-saves on this device only — it does not send anything to parents.',
    'reportBuilder.loadDemo': 'Load existing pupil',
    'reportBuilder.loadPlaceholder': 'Choose a pupil template…',
    'reportBuilder.fullName': 'Full Name',
    'reportBuilder.session': 'Session',
    'reportBuilder.position': 'Position (optional)',
    'reportBuilder.attendance': 'Attendance',
    'reportBuilder.present': 'Present',
    'reportBuilder.outOf': 'Out of',
    'reportBuilder.nextTerm': 'Next Term Begins On',
    'reportBuilder.issueDate': 'Issue Date',
    'reportBuilder.classComment': "Class Teacher's Comment",
    'reportBuilder.headComment': "Head Teacher's Comment",
    'reportBuilder.subjects': 'Subjects & Scores',
    'reportBuilder.subject': 'Subject',
    'reportBuilder.ca': 'C.A. (0–40)',
    'reportBuilder.exam': 'Exam (0–60)',
    'reportBuilder.total': 'Total',
    'reportBuilder.grade': 'Grade',
    'reportBuilder.addSubject': 'Add Subject',
    'reportBuilder.removeSubject': 'Remove',
    'reportBuilder.totalScore': 'Total Score',
    'reportBuilder.average': 'Average',
    'reportBuilder.previewBtn': 'Preview',
    'reportBuilder.reset': 'Reset / New Student',
    'reportBuilder.admissionHint': 'Suggested from the last number used on this device. Editable — may not be unique across phones.',
    'cert.label': 'Previous School Certificate / Testimonial (Optional)',
    'cert.hint': 'JPG, PNG, WebP or PDF · up to 5 MB per file · up to 5 files',
    'cert.remove': 'Remove',
    'cert.attachedToast': 'Certificate attached.',
    'cert.tooLarge': 'A file is larger than 5 MB and was not attached.',
    'cert.badType': 'Only JPG, PNG, WebP images or PDF files can be attached.',
    'cert.tooMany': 'Up to 5 certificate files can be attached.',
    'cert.processFailed': 'Could not read that file. Please try a clearer photo or scan.',
    'cert.slipHeading': 'Previous School Certificate / Testimonial',
    'cert.pdfNote': 'PDF attached by the applicant on their device — please ask to see the file or request a printed copy.',
    'results.loadDemo': 'Load Demo Result',
    'results.printReport': 'Print / Save as PDF',

    'contact.title': 'Campuses & Contact',
    'contact.sub': 'Visit either campus, call us, or send an enquiry — we usually respond within one working day.',
    'contact.collegeBadge': 'COLLEGE CAMPUS',
    'contact.schoolBadge': 'SCHOOL CAMPUS',
    'contact.collegeSummary': 'ND, Diploma & Certificate programmes · Full-time (Mon–Fri) · Part-time (Fri–Sun)',
    'contact.schoolSummary': "Nursery to SSS, plus Islamiyya section (Qur'an, Hadith, Huruff, Hisnul Muslim)",
    'contact.callUs': 'CALL US',
    'contact.whatsappEnquiry': 'WHATSAPP ENQUIRY',
    'contact.whatsappChat': 'Chat with the school office →',
    'contact.officeHours': 'Office Hours',
    'contact.hoursLines': 'Monday – Friday: 8:00am – 4:00pm<br />Saturday: 9:00am – 1:00pm',
    'contact.mottoLabel': 'Motto:',
    'contact.formTitle': 'Send an Enquiry',
    'contact.formSub': 'Questions about admission, fees or school enrolment? Send us a message.',
    'contact.yourName': 'Your Name <span class="req">*</span>',
    'contact.yourNamePlaceholder': 'Full name',
    'contact.enquiryAbout': 'Enquiry About',
    'contact.topic1': 'College Admission (ND / Diploma / Certificate)',
    'contact.topic2': 'Nursery / Primary / Secondary Enrolment',
    'contact.topic3': 'Islamiyya Section',
    'contact.topic4': 'Fees & Payment',
    'contact.topic5': 'Other',
    'contact.message': 'Message <span class="req">*</span>',
    'contact.messagePlaceholder': 'Write your message…',
    'contact.done': 'Thank you! Your message has been recorded. We will call you back shortly — or continue faster on WhatsApp.',
    'contact.send': 'Send Enquiry',

    'footer.desc': 'Amrat College, Kano — together with its Nursery, Primary, Secondary & Islamiyya School.',
    'footer.onlineAdmission': 'Online Admission',
    'footer.programmesTitle': 'OUR PROGRAMMES',
    'footer.contactTitle': 'CONTACT',
    'footer.collegeLabel': 'College',
    'footer.schoolLabel': 'School',
    'footer.directSupport': 'Direct Support',
    'footer.whatsappSupport': 'WhatsApp Support',
    'footer.copyrightTail': 'Amrat College, Kano. All rights reserved.',
    'footer.locations': 'Madobi & Zuwo Campuses · Kano State, Nigeria',
    'drawer.contactNumbers': 'Contact Numbers',

    'applyModal.eyebrow': 'ONLINE ADMISSION',
    'applyModal.title': 'What would you like to apply for?',
    'applyModal.sub': 'Choose a category to open the admission form with it pre-selected.',
    'applyModal.sectionASchool': 'Section A — Pre-Nursery, Nursery, Primary & Secondary',
    'applyModal.sectionBCollege': 'Section B — Amrat College of Health Sciences And Technology',
    'applyModal.nurseryDesc': 'Pre-Nursery, Nursery 1 & Nursery 2 · Zuwo, Kiru Campus',
    'applyModal.islamiyyaDesc': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'applyModal.primaryDesc': 'Primary 1 – Primary 6 · Zuwo, Kiru Campus',
    'applyModal.secondaryDesc': 'Secondary School & SSS 1–3 · Zuwo, Kiru Campus',
    'applyModal.diplomaDesc': '12 courses · 14 track options · ND, Diploma & Certificate · Madobi Campus · ₦7,500 fee',
    'applyModal.questions': 'Questions? Call',
    'applyModal.or': 'or',

    'toast.courseSelected': 'Course selected — complete the admission form to continue.',
    'toast.contactFill': 'Please fill your name, phone number and message.',
    'toast.enquirySent': 'Enquiry sent. We will call you back shortly.',
  },

  /* Hausa drafts — see I18N_REVIEW.md for per-string status. Specialist
     programme/clinical/legal wording is intentionally kept in English. */
  ha: {
    'lang.label': 'Harshe',
    'common.back': '← Koma Baya',
    'common.backToSearch': '← Koma Baya Don Nema',
    'common.phoneNumber': 'Lambar Waya <span class="req">*</span>',
    'common.selectDash': '— Zaɓi —',
    'common.sharePdf': 'Raba / Ajiye a Drive',
    'common.shareDownloaded': 'An sauke PDF — raba shi daga saukewanka zuwa Drive ko WhatsApp.',
    'common.sharePreparing': 'Ana shirya PDF…',
    'common.shareFailed': 'Ba a iya ƙirƙirar PDF ba. Ana buɗe zaɓin bugawa maimakon haka — zaɓi “Buga / Adana PDF”.',

    'nav.home': 'Gida',
    'nav.programs': 'Shirye-shirye',
    'nav.campuses': 'Harabobi',
    'nav.checkResult': 'Duba Sakamako',
    'nav.apply': 'Neman Shiga',
    'nav.applyForAdmission': 'Neman Shiga',
    'nav.motto': '✚ Lafiya ita ce Arziki',
    'nav.mottoShort': 'Lafiya ita ce Arziki',

    'route.home.title': 'Amrat College of Health Sciences And Technology (AMCOHSAT, Kano)',
    'route.programs.title': 'Shirye-shirye & Darussa · Amrat College of Health Sciences And Technology',
    'route.admissions.title': 'Fom ɗin Neman Shiga Ta Intanet · Amrat College',
    'route.results.title': 'Mai Duba Sakamakon Ɗalibai · Amrat College',
    'route.contact.title': 'Harabobi & Tuntuɓe Mu · Amrat College',

    hero: {
      welcome: {
        badge: 'MARHABA · KANO, NIGERIYA',
        title: 'Marhaba zuwa Amrat College, Kano',
        text: 'Amrat College — muna horar da ma’aikatan lafiya da kula da matasa. Takenmu: <strong class="text-white">“Lafiya ita ce Arziki.”</strong>',
      },
      diploma: {
        /* Programme area kept in English — see I18N_REVIEW.md (no guessing clinical terms). */
        badge: 'HEALTH SCIENCES LABS & PROGRAMMES',
        title: 'Health Sciences Labs & Programmes',
        text: 'Bincika shirye-shirye 12 na kimiyyar lafiya da zaɓuɓɓuka 14 a ND, Diploma da Certificate — cikakken lokaci & bangare.',
      },
      'nursery-primary': {
        badge: 'NURSERY & PRIMARY',
        title: 'Ajujuwa na Nursery & Primary',
        text: 'Yara masu farin ciki, cikin kulawa mai kyau, suna gina tushe mai ƙarfi — Nursery 1 zuwa Nursery 2 da Primary 1 zuwa Primary 6 a harabar makarantarmu ta Zuwo, Kiru.',
      },
      secondary: {
        badge: 'SECONDARY SCHOOL',
        title: 'Makarantar Secondary (JSS & SSS)',
        text: 'Karatu mai ƙarfi daga JSS 1 zuwa SSS 3 — matasa masu kwarin gwiwa, masu ladabi, da aka shirya don jarrabawa da karatu na gaba.',
      },
      islamiyya: {
        badge: 'ISLAMIYYA SECTION',
        title: 'Karatu na Islamiyya',
        text: 'Koyon addini na musamman tare da Qur’an, Hadith, Huruff da Hisnul Muslim — imani da halaye tare da ci gaban karatu.',
      },
      madobi: {
        badge: 'HARABAR MADOBI L.G.A.',
        title: 'Harabar Amrat College of Health Sciences And Technology, Madobi',
        text: 'Ziyarci harabar Amrat College of Health Sciences And Technology a Madobi L.G.A., kusa da Musubahu Petrol Station, Kano — mai faɗi, mai maraba kuma tana mai da hankali kan horar da lafiya.',
      },
      'zuwo-kiru': {
        badge: 'HARABAR MAKARANTAR ZUWO–KIRU',
        title: 'Harabar Makarantar Zuwo–Kiru',
        text: 'Gidanmu na Nursery, Primary, Secondary da Islamiyya a Zuwo, Kiru L.G.A., Jihar Kano — wuri mai aminci, mai abokantaka don koyo da ci gaba.',
      },
      clinical: {
        /* "Clinical" kept in English — see I18N_REVIEW.md. */
        badge: 'CLINICAL & COMMUNITY TRAINING',
        title: 'Clinical & Community Training',
        text: 'Ƙwarewa a aiki tare da marasa lafiya, aikin dakin gwaji, da outreach na lafiyar al’umma — waɗanda ke shirya ɗalibammu don yi wa iyalai da al’ummomi hidima cikin kwarin gwiwa.',
      },
    },

    'stats.s1Title': 'Shirye-shiryen Lafiya Masu Izini',
    'stats.s1Sub': 'Shirye-shirye 12 · Zaɓuɓɓuka 14',
    'stats.s2Title': 'Cikakken Lokaci & Bangare',
    'stats.s2Sub': 'Litinin–Juma’a · Juma’a–Lahadi zaɓuɓɓukan karatu',
    'stats.s3Sub': 'Tare da sashen Islamiyya',
    'stats.s4Sub': 'Cikakkiyar cibiya mai rijista',

    'home.showcaseTitle': 'Cibiya Ɗaya, <span class="text-med">Harabobi Biyu</span>',
    'home.showcaseSub': 'Daga aji na farko na yaro zuwa shirye-shiryen lafiya — Amrat College ta rufe cikakken tafiya.',
    'home.madobiBadge': 'HARABAR MADOBI',
    'home.madobiDesc': 'Shirye-shirye 12 na kimiyyar lafiya a ND, Diploma da Certificate — tare da horarwa a aikace a Harabar Madobi.',
    'home.madobiBullet1': 'Shirye-shiryen lafiya na ND, Diploma da Certificate',
    'home.madobiBullet2': 'Cikakken lokaci (Litinin–Juma’a) & bangare (Juma’a–Lahadi)',
    'home.madobiBullet3': 'Kuɗin aikace ₦7,500 kawai (ba a mayar da shi)',
    'home.explorePrograms': 'Bincika Shirye-shirye →',
    'home.zuwoBadge': 'HARABAR ZUWO, KIRU',
    'home.schoolDesc': 'Muhalli na makaranta mai kulawa a Zuwo, Kiru L.G.A. tare da karatu mai ƙarfi da sashen Islamiyya na musamman.',
    'home.schoolBullet3': 'Mai duba sakamako ta intanet ga iyaye',
    'home.programsTitle': 'Shirye-shiryen <span class="text-med">Kimiyyar Lafiya</span> Namu',
    'home.programsSub': 'Zaɓi shiri ku yi aikace ta intanet cikin ɗan lokaci.',
    'home.viewAll': 'Duba duk bayanan →',
    'home.howTitle': 'Yadda Ake Neman Shiga Cikin <span class="text-accent">Matakai 3</span>',
    'home.step1Title': 'Cika Fom ɗin Intanet',
    'home.step1Text': 'Zaɓi rukuni ku kammala fom ɗin neman shiga ta intanet.',
    'home.step2Title': 'Buga Takardar Aikacenku',
    'home.step2Text': 'Sauke ko buga takardarku tare da lambar rajista ku kawo, tare da hotunan fasfo, zuwa kwalejin.',
    'home.step3Title': 'Biya Kuɗi & Aika',
    'home.step3Text': 'Masu neman shirye-shiryen lafiya suna biya ₦7,500 a ofishin Madobi; kuɗaɗen makaranta & Islamiyya ana tabbatar da su a ofishin Zuwo.',
    'founder.eyebrow': 'Ga Wanda Ya Kafa',
    'founder.name': 'Dr. Sani Ahmed Said',
    'founder.credentials': 'MSc, BS.c, DPA, PHA, HPDDPIT, (NPF, BUK, IOU, Empire).',
    'founder.role': 'Wanda Ya Kafa / Mai Mallaka',
    'founder.bio1': 'Dr. Sani Ahmed Said ya kafa Amrat College da nufin kawo ilimi mai inganci kuma mai araha zuwa Jihar Kano — daga koyon yara ƙanana har zuwa horon kimiyyar lafiya.',
    'founder.bio2': 'A ƙarƙashin jagorancinsa, Amrat College of Health Sciences And Technology (AMCOHSAT, Kano) da ke Madobi da Amrat Nursery, Primary & Secondary School da ke Zuwo, Kiru L.G.A. suna ci gaba da bunƙasa, suna renon ƙananan ɗalibai da ƙwararrun lafiya na gaba.',
    'home.applyNow': 'Neman Shiga Yanzu',

    'programs.title': 'Shirye-shirye & Darussa',
    'programs.sub': 'Shirye-shiryen ND, Diploma da Certificate da aka amince da su a Amrat College of Health Sciences And Technology, Harabar Madobi.',
    'programs.entryTitle': 'Abubuwan Da Ake Buƙata Don Shiga',
    'programs.entry1': '<strong class="text-navy">Shirye-shiryen ND &amp; Diploma:</strong> Credit 5 a WAEC/NECO (ciki har da English Language da Mathematics).',
    'programs.entry2': '<strong class="text-navy">J-CHEW (ND):</strong> Credit 3 a WAEC/NECO.',
    'programs.entry3': '<strong class="text-navy">Remedial Health Sciences (Certificate):</strong> Pass 2 a WAEC/NECO.',
    'programs.modesTitle': 'Hanyoyin Karatu & Kuɗaɗen Karatu',
    'programs.modeFull': 'CIKAKKEN LOKACI',
    'programs.modeFullSub': 'Litinin – Juma’a, a Harabar Madobi',
    'programs.modePart': 'BANGAREN LOKACI',
    'programs.modePartSub': 'Juma’a – Lahadi, ya dace da masu aiki & ma’aikata',
    'programs.feeLabel': 'KUƊIN NEMAN SHIGA (BA A MAYARWA)',

    'courses.duration': 'Tsawon Lokaci',
    'courses.studyMode': 'Hanyar Karatu',
    'courses.entryRequirement': 'Sharɗin Shiga',
    'courses.selectApply': 'Zaɓa & Neman Shiga →',

    'adm.title': 'Fom ɗin Neman Shiga Ta Intanet',
    'adm.sideNote': 'Fom ɗin neman shiga ta intanet',
    'adm.formTitle': 'Fom ɗin Neman Shiga',
    'wizard.step1Diploma': 'Shiri & Zama',
    'wizard.step1School': 'Aji & Zama',
    'wizard.step2': 'Bayanan Mai Nema',
    'wizard.step3': 'Parent / Guardian',
    'wizard.step4Diploma': 'Ilimi & O-Level',
    'wizard.step4School': 'Bayanan Makaranta',
    'wizard.step5': 'Declaration & Submit',
    'wizard.admissionCategory': 'Rukunin Shiga <span class="req">*</span>',
    'wizard.classFor': 'Aji Da Ake Nema <span class="req">*</span>',
    'wizard.sessionSelect': '— Zaɓi —',
    'wizard.selectCourse': '— Zaɓi —',
    'wizard.selectClass': '— Zaɓi aji —',
    'wizard.passportLabel': 'Hoton Fasfo',
    'wizard.photoUpload': 'Danna don loda hoto',
    'wizard.photoAttachNote': 'Haɗa hotunan fasfo 2 na baya-bayan nan',
    'wizard.photoRemove': 'Cire hoto',
    'wizard.sectionA': 'Sashi A — Bayanan Kan Mai Nema',
    'wizard.fullName': 'Cikakken Suna <span class="req">*</span>',
    'wizard.gender': 'Jinsi <span class="req">*</span>',
    'wizard.genderMale': 'Namiji',
    'wizard.genderFemale': 'Mace',
    'wizard.dob': 'Ranar Haihuwa',
    'wizard.pob': 'Wurin Haihuwa',
    'wizard.pobPlaceholder': 'Gari / Birni',
    'wizard.nationality': 'Asalin Ƙasa',
    'wizard.state': 'Jiha',
    'wizard.emailAddress': 'Adireshin Email <span class="req">*</span>',
    'wizard.address': 'Adireshin Gida',
    'wizard.addressPlaceholder': 'Gida / titi, unguwa, gari',
    'wizard.sectionB': 'Sashi B — Bayanan Parent / Guardian',
    'wizard.guardianFullName': 'Cikakken Sunan Parent/Guardian <span class="req">*</span>',
    'wizard.occupation': 'Sana’a',
    'wizard.occupationPlaceholder': 'misali Dan Kasuwa, Ma’aikacin Gwamnati…',
    'wizard.relationship': 'Dangantaka',
    'wizard.relationshipPlaceholder': 'misali Uba, Uwa, Kawu',
    'wizard.eduHeadingDiploma': 'Bayanan Ilimi',
    'wizard.eduHeadingSchool': 'Bayanan Ilimi (Ba Lallai Ba)',
    'wizard.eduOptionalNote': 'Ba lallai ba ne — a cika makarantar da aka halarta a baya (idan akwai) ko a ci gaba.',
    'wizard.schoolColName': 'SUNAN MAKARANTAR DA AKA HALARTA',
    'wizard.schoolColDate': 'LOKACIN HALARTA',
    'wizard.schoolColCert': 'SHAIDAR DA AKA SAMU',
    'wizard.addSchool': '+ Ƙara Makaranta (har zuwa 5)',
    'wizard.certTitleDiploma': 'Bayanan Shaida Da Maki',
    'wizard.certTitleSchool': 'Darussan Makaranta & Maki',
    'wizard.certTitleIslamiyya': 'Darussan Islamiyya',
    'wizard.certSubSchool': '(Ba lallai ba — darussan makaranta; maki ne kawai idan ana canja makaranta)',
    'wizard.certSubIslamiyya': '(Qur’an · Hadith · Huruff · Hisnul Muslim — maki ba lallai ba ne)',
    'wizard.reviewTitle': 'Duba Aikacenku',
    'wizard.statementHeading': 'Sanarwar Mai Nema<br /><span class="text-xs font-semibold normal-case tracking-normal text-slate-500">A karanta sanarwar da ke ƙasa a sanya hannu</span>',
    'wizard.signatureLabel': 'Sa Hannun Mai Nema (rubuta cikakken suna) <span class="req">*</span>',
    'wizard.signaturePlaceholder': 'Rubuta cikakken sunanku don sanya hannu',
    'wizard.date': 'Kwanan Wata',
    'wizard.agree': 'Na karanta, kuma na yarda da sanarwar mai neman da ke sama.',
    'wizard.continue': 'Ci Gaba →',
    'wizard.submit': 'Aika Aikace ✓',
    'wizard.stepOf': 'Mataki {n} cikin 5',
    'wizard.stepReviewSuffix': ' · Duba & sanya hannu',
    'wizard.backPageTitle': 'Koma baya zuwa shafi na baya',
    'wizard.prevStepTitle': 'Mataki na baya',
    'wizard.draftHint': 'Ci gaban ku a wannan na’urar ana adanawa kai tsaye yayin da kuke rubutu.',
    'wizard.successTitle': 'An Aika Aikacen Cikin Nasara!',
    'wizard.successRefLabel': 'Lambar rajistarku ita ce',
    'wizard.printSlip': 'Buga / Adana Takarda',
    'wizard.newApp': 'Aika Wani Aikace',
    'wizard.schoolNamePlaceholder': 'Sunan makaranta',
    'wizard.sittingSubjectHeader': 'S/N · DARASI',
    'wizard.subjectPlaceholder': 'Darasi',
    'wizard.schoolSubjectsBadge': 'DARUSSAN MAKARANTA',
    'wizard.islamiyyaSubjectsBadge': 'DARUSSAN ISLAMIYYA',
    'wizard.subjectsOptionalNote': 'Ba lallai ba — a shigar da maki ne kawai idan daga makarantar baya ce',
    'wizard.gradeOption': 'Maki',
    'wizard.hintDiploma': 'Amrat College of Health Sciences And Technology · Harabar Madobi L.G.A.',
    'wizard.hintSchoolTemplate': '{tagline} · Makarantar Amrat College, Zuwo, Kiru L.G.A., Kano',
    'wizard.subtitleDiploma': 'Fom ɗin neman shiga don shirye-shiryen ND, Diploma da Certificate · Kuɗin da ba a mayarwa ₦7,500',
    'wizard.subtitleSchoolTemplate': 'Fom ɗin neman shiga don {label} — Makarantar Amrat College, Zuwo, Kiru L.G.A., Kano',
    'wizard.officeNoteDiploma': 'Haɗa hotunan fasfo 2 na baya-bayan nan yayin aikawa a kwalejin',
    'wizard.officeNoteSchool': 'Kawo hotunan fasfo 2 na ɗalibin zuwa ofishin makaranta a Zuwo, Kiru L.G.A.',
    'wizard.successNoteDiploma': 'Buga wannan takarda ku kawo tare da hotunan fasfo 2 zuwa ofishin kwalejin. Kuɗin aikace: ₦7,500 (ba a mayar da shi).',
    'wizard.successNoteSchool': 'Buga wannan takarda ku kawo tare da hotunan fasfo 2 zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Ana tabbatar da kuɗaɗe a ofishin makaranta.',
    'wizard.feesPayment': 'Kuɗaɗe & Biya',
    'wizard.feeSchoolBox': 'Tabbatar a Ofishin Makaranta <span class="block text-xs font-medium text-slate-500">Zuwo, Kiru L.G.A. · 07061966143</span>',
    'wizard.feeNonRefundable': '(ba a mayar da shi)',
    'wizard.classSchedule': 'Jadawalin Aji <span class="req">*</span>',
    'wizard.modeFullTitle': 'Cikakken Lokaci',
    'wizard.modeFullSub': 'Litinin – Juma’a',
    'wizard.modePartTitle': 'Bangaren Lokaci',
    'wizard.modePartSub': 'Juma’a – Lahadi',
    'wizard.modeSchoolDayTitle': 'Cikakkiyar Ranar Makaranta',
    'wizard.modeSchoolDaySub': 'Litinin – Juma’a · Harabar Zuwo, Kiru',
    'wizard.modeIslamiyyaTitle': 'Ajujuwa na Islamiyya',
    'wizard.photoAttached': 'An haɗa hoton fasfo.',
    'review.category': 'Rukunin Shiga',
    'review.classFor': 'Aji Da Ake Nema',
    'review.campus': 'Haraba',
    'review.schedule': 'Jadawali',
    'review.applicant': 'Mai Nema',
    'review.genderDob': 'Jinsi / Ranar Haihuwa',
    'review.phone': 'Waya',
    'review.schoolsAttended': 'Makarantun Da Aka Halarta',
    'review.subjectsGrades': 'Darussa / Maki',

    /* Hausa drafts for the shared school form; native-speaker review is
       recorded in I18N_REVIEW.md. Stored class/gender values stay English. */
    'school.panelTitle': 'Neman Shiga na Makaranta',
    'school.pageSubtitle': 'Fom ɗin neman shiga don Pre-Nursery, Nursery, Primary da Makarantar Sakandare — Amrat College, Zuwo Town, Kiru L.G.A, Jihar Kano · Kuɗi ₦1500',
    'school.panelSubtitle': 'Pre-Nursery, Nursery, Primary & Makarantar Sakandare',
    'school.changeCategory': 'Canza Rukuni',
    'school.section': 'SASHA',
    'school.formNo': 'Lambar Fom:',
    'school.admissionForm': 'FOM ɗIN NEMAN SHIGA',
    'school.fee': 'Kuɗi',
    'school.passport': 'HOTON FASFO',
    'school.studentInfo': 'BAYANAN DALIBI',
    'school.parentInfo': 'BAYANAN UBA / MAJI KULA',
    'school.admissionInfo': 'BAYANAN NEMAN SHIGA',
    'school.name': 'SUNA',
    'school.address': 'ADIRESHI',
    'school.dob': 'RANAR HAIHUWA',
    'school.gender': 'JINSI',
    'school.phoneNo': 'LAMBAR WAYA',
    'school.occupation': "SANA'A",
    'school.state': 'JIHA',
    'school.nationality': 'ASALIN ƘASA',
    'school.lga': 'LGA',
    'school.email': 'EMAIL',
    'school.previousSchool': 'MAKARANTAR DA AKA HALARTA',
    'school.classToBeAdmitted': 'AJI DA AKA SHIGA',
    'school.session': 'ZAMAN',
    'school.officialUse': 'DON AIKAN OFISIN KAWAI',
    'school.admitted': 'AN SHIGA',
    'school.notAdmitted': 'BA AN SHIGA',
    'school.classAdmitted': 'AJI DA AKA SHIGA',
    'school.checkedBy': 'WANDA YA DUBA',
    'school.sign': 'SA HANNU',
    'school.date': 'Kwanan Wata',
    'school.printPdf': 'Buga / Adana PDF',
    'school.viewAdmin': 'Duba a Ofishin Gudanarwa',
    'school.successNote': 'Buga wannan fom ku kawo hoton fasfo na baya-bayan nan zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Kuɗi: ₦1500.',
    'school.fixErrors': 'Da fadir abubuwan da suka faru:',
    'school.requiredError': 'Da fadir du kan abubuwan da ake buƙata.',
    'school.invalidPhone': 'Shigar lambar waya daidai.',
    'school.invalidDob': 'Ranar haihuwa ba ta kamata ta kasance gaba.',
    'school.photoAttached': 'An haɗa hoton fasfo.',
    'school.photoError': 'Hoton da aka zaɓa ba a iya karantawa ba.',
    'school.legacyNote': 'Zaɓen SSS zai buɗe fom ɗin Sakafi na musamman (SSS 1–3).',

    /* Hausa drafts for the dedicated SSS and Islamiyya forms/documents. */
    'dedicated.feeOffice': 'Tabbatar a Ofishin Makaranta',
    'dedicated.email': 'EMAIL',
    'dedicated.schedule': 'JADAWALI',
    'sss.panelTitle': 'Neman Shiga na Sakafi',
    'sss.panelSubtitle': 'SSS 1–3 · Harabar Zuwo, Kiru',
    'sss.pageSubtitle': 'Fom ɗin neman shiga don Makarantar Sakafi (SSS 1–3) — Amrat College, Zuwo Town, Kiru L.G.A, Jihar Kano',
    'sss.documentHeader': 'MAKARANTAR SAKAFI (SSS 1–3)',
    'sss.levels': 'SSS1 · SSS2 · SSS3 · Harabar Zuwo, Kiru',
    'sss.classLabel': 'AJI DA AKA SHIGA (SSS)',
    'sss.scheduleLabel': 'JADAWALI',
    'sss.modeLabel': 'Cikakkiyar Ranar Makaranta (Litinin – Juma’a)',
    'sss.successNote': 'Buga wannan fom ku kawo hoton fasfo na baya-bayan nan zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Ana tabbatar da kuɗaɗe a ofishin makaranta.',
    'islamiyya.panelTitle': 'Neman Shiga na Islamiyya',
    'islamiyya.panelSubtitle': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'islamiyya.pageSubtitle': 'Fom ɗin neman shiga don Sashen Islamiyya — Amrat College, Zuwo Town, Kiru L.G.A, Jihar Kano',
    'islamiyya.documentHeader': 'SASHEN ISLAMIYYA',
    'islamiyya.levels': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'islamiyya.stageLabel': 'MATAKI / AJI DA AKA SHIGA',
    'islamiyya.scheduleLabel': 'JADAWALI',
    'islamiyya.modeLabel': "Ajujuwa na Islamiyya (Qur'an & Islamic Studies)",
    'islamiyya.successNote': 'Buga wannan fom ku kawo hoton fasfo na baya-bayan nan zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Ana tabbatar da kuɗaɗe a ofishin makaranta.',
    'islamiyya.subjectsTitle': 'SHIRYE-SHIRYEN / DARUSSAN ISLAMIYYA',
    'islamiyya.subjectsHint': "Qur'an · Hadith · Huruff · Hisnul Muslim — maki ba lallai ba ne",
    'islamiyya.stageAdmitted': 'MATAKI DA AKA SHIGA',

    'results.title': 'Mai Duba Sakamakon Ɗalibai',
    'results.sub': 'Nursery, Primary & Secondary School (Amrat College School, Zuwo–Kiru) — duba takardar rahoton ɗalibi na kowane zango.',
    'results.hint': 'Shigar da Lambar Ɗalibi/Ta Shiga tare da PIN na iyaye (ko imel daidai), ko danna Loda Sakamakon Gwaji.',
    'results.studentId': 'Lambar Ɗalibi / Ta Shiga',
    'results.email': 'Imel na Iyaye',
    'results.pin': 'PIN na Iyaye',
    'results.notReleased': 'Ba a fitar da sakamako ba tukuna',
    'results.class': 'Aji',
    'results.allClasses': 'Duk ajujuwa',
    'results.term': 'Zango',
    'results.demoHint': 'Gwaji: <strong class="text-navy">AMCS/2026/001</strong> · Fatima Auwal Bello, JSS 2',
    'results.totalsNote': 'Ana ƙidaya jimloli da maki kai tsaye (C.A. /40 + Jarrabawa /60).',
    'reportBuilder.title': 'Ƙirƙira / Gyara Takardar Rahoto',
    'reportBuilder.note': 'Ana adanawa a wannan na’urar kawai — ba ya aika komai ga iyaye.',
    'reportBuilder.loadDemo': 'Loda ɗalibi da yake akwai',
    'reportBuilder.loadPlaceholder': 'Zaɓi samfurin ɗalibi…',
    'reportBuilder.fullName': 'Cikakken Suna',
    'reportBuilder.session': 'Shekarar Karatu',
    'reportBuilder.position': 'Matsayi (na zaɓi)',
    'reportBuilder.attendance': 'Halarta',
    'reportBuilder.present': 'Ya halarci',
    'reportBuilder.outOf': 'Bai halarci ba',
    'reportBuilder.nextTerm': 'Zango Mai Zuwa Ya Fara Ranar',
    'reportBuilder.issueDate': 'Ranar Bayarwa',
    'reportBuilder.classComment': 'Sharhin Malamin Aji',
    'reportBuilder.headComment': 'Sharhin Shugaban Makaranta',
    'reportBuilder.subjects': 'Darussa da Maki',
    'reportBuilder.subject': 'Darasi',
    'reportBuilder.ca': 'C.A. (0–40)',
    'reportBuilder.exam': 'Jarrabawa (0–60)',
    'reportBuilder.total': 'Jimla',
    'reportBuilder.grade': 'Daraja',
    'reportBuilder.addSubject': 'Ƙara Darasi',
    'reportBuilder.removeSubject': 'Cire',
    'reportBuilder.totalScore': 'Jimlar Maki',
    'reportBuilder.average': 'Matsakaici',
    'reportBuilder.previewBtn': 'Duba',
    'reportBuilder.reset': 'Sake farawa / Sabon Ɗalibi',
    'reportBuilder.admissionHint': 'Shawarar lambar ƙarshe a wannan na’urar. Ana iya gyara shi — ba lallai ba ne ya zama ɗaya a duk wayoyi.',
    'cert.label': 'Takardar Shaidar Makarantar Baya / Shaidar Halayya (Ba dole ba)',
    'cert.hint': 'JPG, PNG, WebP ko PDF · har zuwa 5MB a kowane fayil · fayiloli 5 mafi yawa',
    'cert.remove': 'Cire',
    'cert.attachedToast': 'An haɗa takardar shaidar.',
    'cert.tooLarge': 'Wani fayil ya fi 5MB, ba a haɗa shi ba.',
    'cert.badType': 'Hotunan JPG, PNG, WebP ko PDF kaɗai ake karɓa.',
    'cert.tooMany': 'Har fayiloli 5 na takardar shaida ake iya haɗawa.',
    'cert.processFailed': 'Ba a iya karanta wannan fayil ɗin ba. Yi amfani da hoton da ya fi bayyane ko sikan.',
    'cert.slipHeading': 'Takardar Shaidar Makarantar Baya / Shaidar Halayya',
    'cert.pdfNote': 'PDF ne da mai nema ya haɗa a na’urarsa — a nemi ya nuna fayil ɗin ko ya kawo kwafin da aka buga.',
    'results.loadDemo': 'Loda Sakamakon Gwaji',
    'results.printReport': 'Buga / Adana a matsayin PDF',

    'contact.title': 'Harabobi & Tuntuɓe Mu',
    'contact.sub': 'Ziyarci kowace haraba, kira mu, ko aiko mana da saƙo — yawanci muna amsawa cikin ranar aiki ɗaya.',
    'contact.collegeBadge': 'HARABAR KWALEJI',
    'contact.schoolBadge': 'HARABAR MAKARANTA',
    'contact.collegeSummary': 'Shirye-shiryen ND, Diploma & Certificate · Cikakken lokaci (Litinin–Juma’a) · Bangare (Juma’a–Lahadi)',
    'contact.schoolSummary': 'Nursery zuwa SSS, tare da sashen Islamiyya (Qur’an, Hadith, Huruff, Hisnul Muslim)',
    'contact.callUs': 'KIRA MU',
    'contact.whatsappEnquiry': 'TAMBAYA TA WHATSAPP',
    'contact.whatsappChat': 'Yi hira da ofishin makaranta →',
    'contact.officeHours': 'Lokutan Ofis',
    'contact.hoursLines': 'Litinin – Juma’a: 8:00am – 4:00pm<br />Asabar: 9:00am – 1:00pm',
    'contact.mottoLabel': 'Takenmu:',
    'contact.formTitle': 'Aika Tambaya',
    'contact.formSub': 'Tambayoyi game da shiga, kuɗaɗe ko rajistar makaranta? Aika mana saƙo.',
    'contact.yourName': 'Sunanku <span class="req">*</span>',
    'contact.yourNamePlaceholder': 'Cikakken suna',
    'contact.enquiryAbout': 'Tambaya Dangane Da',
    'contact.topic1': 'Shigar Kwaleji (ND / Diploma / Certificate)',
    'contact.topic2': 'Rajistar Nursery / Primary / Secondary',
    'contact.topic3': 'Sashen Islamiyya',
    'contact.topic4': 'Kuɗaɗe & Biya',
    'contact.topic5': 'Wani Abu',
    'contact.message': 'Saƙo <span class="req">*</span>',
    'contact.messagePlaceholder': 'Rubuta saƙonku…',
    'contact.done': 'Mun gode! Mun karɓi saƙonku. Za mu kira ku nan ba da jimawa — ko ku ci gaba cikin sauri a WhatsApp.',
    'contact.send': 'Aika Tambaya',

    'footer.desc': 'Amrat College, Kano — tare da Nursery, Primary, Secondary & Islamiyya School ɗinta.',
    'footer.onlineAdmission': 'Neman Shiga Ta Intanet',
    'footer.programmesTitle': 'SHIRYE-SHIRYENMU',
    'footer.contactTitle': 'TUNTUƁA',
    'footer.collegeLabel': 'Kwaleji',
    'footer.schoolLabel': 'Makaranta',
    'footer.directSupport': 'Taimakon Kai Tsaye',
    'footer.whatsappSupport': 'Taimakon WhatsApp',
    'footer.copyrightTail': 'Amrat College, Kano. Duk haƙƙoƙi sun kasance.',
    'footer.locations': 'Harabobin Madobi & Zuwo · Kano State, Nigeria',
    'drawer.contactNumbers': 'Lambobin Tuntuɓa',

    'applyModal.eyebrow': 'NEMAN SHIGA TA INTANET',
    'applyModal.title': 'Abin da ake so don neman shiga',
    'applyModal.sub': 'Zaɓi rukuni don buɗe fom ɗin neman shiga tare da an riga an zaɓe shi.',
    'applyModal.sectionASchool': 'Sashi A — Ilimin Makaranta: Pre-Nursery, Nursery, Primary & Secondary',
    'applyModal.sectionBCollege': 'Sashi B — Amrat College of Health Sciences And Technology',
    'applyModal.nurseryDesc': 'Pre-Nursery, Nursery 1 & Nursery 2 · Harabar Zuwo, Kiru',
    'applyModal.islamiyyaDesc': "Qur'an · Hadith · Huruff · Hisnul Muslim",
    'applyModal.primaryDesc': 'Primary 1 – Primary 6 · Harabar Zuwo, Kiru',
    'applyModal.secondaryDesc': 'Makarantar Sakandare & SSS 1–3 · Harabar Zuwo, Kiru',
    'applyModal.diplomaDesc': 'Shirye-shirye 12 · Zaɓuɓɓuka 14 · ND, Diploma & Certificate · Harabar Madobi · kuɗin ₦7,500',
    'applyModal.questions': 'Tambayoyi? Ku kira',
    'applyModal.or': 'ko',

    'toast.courseSelected': 'An zaɓi shirin — ku kammala fom ɗin shiga don ci gaba.',
    'toast.contactFill': 'Don Allah cika sunanku, lambar waya da saƙonku.',
    'toast.enquirySent': 'An aika tambayar. Za mu kira ku nan ba da jimawa.',
  },
};

export const dictionariesExport = dictionaries;

let currentLang = 'en';
const listeners = new Set();
let togglesBound = false;

export function normalizeLang(lang) {
  return lang === 'ha' ? 'ha' : 'en';
}

export function getLang() {
  return currentLang;
}

export function getStoredLang() {
  try {
    return normalizeLang(localStorage.getItem(LANG_STORAGE_KEY));
  } catch (_) {
    return 'en';
  }
}

export function t(key, lang = currentLang) {
  const l = normalizeLang(lang);
  const value = dictionaries[l]?.[key] ?? dictionaries.en?.[key];
  return value === undefined ? key : value;
}

/* t() variant filling {name} placeholders, e.g. wizard.stepOf {n}. */
export function tf(key, replacements = {}, lang = currentLang) {
  return Object.entries(replacements).reduce(
    (acc, [name, value]) => acc.replaceAll(`{${name}}`, String(value)),
    String(t(key, lang))
  );
}

/* Localized hero copy for a slide id (falls back to English). */
export function heroSlideText(slideId, lang = currentLang) {
  const l = normalizeLang(lang);
  return (
    dictionaries[l].hero?.[slideId] ||
    dictionaries.en.hero?.[slideId] || { badge: '', title: '', text: '' }
  );
}

export function onLanguageChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function applyStaticStrings(lang) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n, lang);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml, lang);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder, lang));
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel, lang));
  });
}

function syncToggleUI(lang) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    const active = btn.dataset.setLang === lang;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.classList.toggle('active', active);
  });
}

/**
 * Switch the whole portal language. Static `data-i18n*` markup updates
 * immediately; subscribers (hero, courses, wizard, results in main.js /
 * wizard.js / results.js) re-render their dynamic strings right after.
 * The choice persists in localStorage across reloads and views.
 */
export function applyLanguage(lang, { store = true, notify = true } = {}) {
  currentLang = normalizeLang(lang);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang;
  }
  if (store) {
    try { localStorage.setItem(LANG_STORAGE_KEY, currentLang); } catch (_) {}
  }
  syncToggleUI(currentLang);
  applyStaticStrings(currentLang);
  if (notify) {
    listeners.forEach((cb) => { try { cb(currentLang); } catch (_) {} });
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('amcohsat:languagechange', { detail: { lang: currentLang } }));
    }
  }
  return currentLang;
}

export function initI18n() {
  if (!togglesBound && typeof document !== 'undefined') {
    togglesBound = true;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-set-lang]');
      if (btn) applyLanguage(btn.dataset.setLang);
    });
  }
  return applyLanguage(getStoredLang());
}

export default { dictionaries, t, tf, heroSlideText, applyLanguage, initI18n, getLang, onLanguageChange };
