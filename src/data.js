/* Central data for Amrat College portal */

export const SCHOOL = {
  name: 'Amrat College',
  short: 'Amrat College, Kano',
  motto: 'Health is Wealth',
  rc: 'RC.8157490',
  email: 'amcohsat24@gmail.com',
  phones: ['07061966143', '07030582894'],
  collegeAddress: 'Madobi L.G.A., Adjacent Musubahu Petrol Station, Kano State',
  schoolAddress: 'Zuwo, Kiru L.G.A., Kano State',
  fee: '₦7,500',
};

/* Format legacy reference prefixes for display without modifying stored
   records. New applications already use AMRAT when they are created. */
export const formatApplicationRef = (value) =>
  typeof value === 'string' ? value.replace(/^AMCOHSAT\//, 'AMRAT/') : value;

const ico = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-7 w-7">${p}</svg>`;

const icons = {
  community: ico('<path d="M12 21s-7.5-4.6-9.7-9.2C.9 8.6 2.6 5 6 5c2 0 3.4 1.1 4.2 2.3h3.6C14.6 6.1 16 5 18 5c3.4 0 5.1 3.6 3.7 6.8C19.5 16.4 12 21 12 21Z" transform="scale(.92) translate(1,1)"/><path d="M12 8v6M9 11h6"/>'),
  laboratory: ico('<path d="M9 3h6M10 3v5.5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M7.5 14h9"/>'),
  pharmacy: ico('<path d="M10.5 20.5a4.5 4.5 0 0 1-4.4-5.5L13 8.1a4.6 4.6 0 0 1 6.5 6.5l-6.9 5.9a4.5 4.5 0 0 1-2.1 0Z"/><path d="m12 9 3 3"/>'),
  dental: ico('<path d="M12 3c-2.2-1.8-5.5-1.2-6.5 1.4-1.2 3.2.5 5.4 1.4 8.1.8 2.4.8 5.5 2.1 5.5 1.4 0 1.2-4.2 3-4.2s1.6 4.2 3 4.2c1.3 0 1.3-3.1 2.1-5.5.9-2.7 2.6-4.9 1.4-8.1C17.5 1.8 14.2 1.2 12 3Z"/>'),
  publicHealth: ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>'),
  environmental: ico('<path d="M20 4C12 4 5 7 5 14c0 3 2 5 5 5 7 0 10-7 10-15Z"/><path d="M4 21c3-6 7-9 12-12"/>'),
  education: ico('<path d="m3 11 18-6-4 14-6-5-8-3Z"/><path d="M11 14v4a2 2 0 0 0 4 0"/>'),
  information: ico('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 9h8M8 13h8M8 17h5"/>'),
  water: ico('<path d="M12 2s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11Z"/><path d="M9 14c.5 1.5 1.5 2 3 2"/>'),
  nutrition: ico('<path d="M12 7c-2-3-6-2-7 1-1 4 2 11 5 11 1 0 1-.5 2-.5s1 .5 2 .5c3 0 6-7 5-11-1-3-5-4-7-1Z"/><path d="M12 7c0-2 1-3 3-4"/>'),
  optometry: ico('<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  remedial: ico('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
};

const FULL_PART_TIME = 'Full-Time / Part-Time';
const STANDARD_ENTRY = '5 Credits in WAEC/NECO';

/* Twelve official course groups. Options are flattened below so each track
   has a stable, selectable id in the admission form. */
export const COURSE_GROUPS = [
  {
    id: 'community-health',
    title: 'Community Health (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Train to deliver primary healthcare in communities — disease prevention, maternal & child health, immunization and health outreach.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.community,
    options: [
      { id: 'chew', title: 'Community Health (ND)', variant: 'CHEW', tag: 'ND', credential: 'ND', duration: '3 Years' },
      { id: 'j-chew', title: 'J-CHEW (ND)', variant: 'J-CHEW', tag: 'ND', credential: 'ND', duration: '2 Years', entry: '3 Credits in WAEC/NECO' },
    ],
  },
  {
    id: 'medical-laboratory',
    title: 'Medical Science Laboratory Technician (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Hands-on laboratory science: haematology, microbiology, blood banking and clinical diagnostics using modern lab equipment.',
    mode: FULL_PART_TIME,
    entry: '5 Credits in WAEC/NECO (incl. Science & English)',
    icon: icons.laboratory,
    options: [
      { id: 'lab', title: 'Medical Science Laboratory Technician (ND)', tag: 'ND', credential: 'ND', duration: '3 Years' },
    ],
  },
  {
    id: 'pharmacy-technician',
    title: 'Pharmacy Technician (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Learn dispensing, pharmacology, drug inventory and patient counselling to work in hospitals and community pharmacies.',
    mode: FULL_PART_TIME,
    entry: '5 Credits in WAEC/NECO (incl. Science & English)',
    icon: icons.pharmacy,
    options: [
      { id: 'pharmacy', title: 'Pharmacy Technician (ND)', tag: 'ND', credential: 'ND', duration: '3 Years' },
    ],
  },
  {
    id: 'dental-therapy',
    title: 'Dental Therapy (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Learn preventive and restorative dental care, oral hygiene, patient education and basic clinical procedures.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.dental,
    options: [
      { id: 'dental-therapy', title: 'Dental Therapy (ND)', tag: 'ND', credential: 'ND', duration: '3 Years' },
    ],
  },
  {
    id: 'public-health',
    title: 'Public Health (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Focus on population health: epidemiology, environmental sanitation, disease outbreak control and health policy.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.publicHealth,
    options: [
      { id: 'public-health', title: 'Public Health (ND)', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'environmental-health',
    title: 'Environmental Health Technician (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Train in environmental health practice, sanitation, pollution control, public health inspection and community safety.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.environmental,
    options: [
      { id: 'environmental-health-technician', title: 'Environmental Health Technician (ND)', variant: 'Technician', tag: 'ND', credential: 'ND', duration: '3 Years' },
      { id: 'environmental-health-technology', title: 'Environmental Health Technology (ND)', variant: 'Technology', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'health-education',
    title: 'Health Education (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Become a health educator: plan and deliver community health talks, school health programmes and behaviour-change campaigns.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.education,
    options: [
      { id: 'health-education', title: 'Health Education (ND)', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'health-information-management',
    title: 'Health Information Management (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Learn health records, medical coding, information systems, confidentiality and healthcare data management.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.information,
    options: [
      { id: 'health-information-management', title: 'Health Information Management (ND)', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'water-sanitation-technology',
    title: 'Water Sanitation Technology (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Learn water treatment, sanitation systems, environmental protection and community water safety.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.water,
    options: [
      { id: 'water-sanitation-technology', title: 'Water Sanitation Technology (ND)', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'nutrition-dietetics',
    title: 'Nutrition and Dietetics (Diploma)',
    tag: 'Diploma',
    credential: 'Diploma',
    desc: 'Learn nutrition assessment, diet planning, food science and patient or community nutrition education.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.nutrition,
    options: [
      { id: 'nutrition-dietetics', title: 'Nutrition and Dietetics (Diploma)', tag: 'Diploma', credential: 'Diploma', duration: '2 Years' },
    ],
  },
  {
    id: 'optometry',
    title: 'Optometry (ND)',
    tag: 'ND',
    credential: 'ND',
    desc: 'Learn eye examination, vision assessment, optical dispensing and basic eye-care procedures.',
    mode: FULL_PART_TIME,
    entry: STANDARD_ENTRY,
    icon: icons.optometry,
    options: [
      { id: 'optometry', title: 'Optometry (ND)', tag: 'ND', credential: 'ND', duration: '2 Years' },
    ],
  },
  {
    id: 'remedial',
    title: 'Remedial Health Sciences (Certificate)',
    tag: 'Certificate',
    credential: 'Certificate',
    desc: 'A six-month foundation programme that prepares students with 2 passes to gain direct entry into health programmes.',
    mode: FULL_PART_TIME,
    entry: '2 Passes in WAEC/NECO',
    icon: icons.remedial,
    options: [
      { id: 'remedial', title: 'Remedial Health Sciences (Certificate)', tag: 'Certificate', credential: 'Certificate', duration: '6 Months' },
    ],
  },
];

/* Flat options preserve the existing form-value ids and make every track
   available in the admission dropdown. */
export const COURSES = COURSE_GROUPS.flatMap((group) => {
  const { options, ...groupData } = group;
  return options.map((option) => ({
    ...groupData,
    ...option,
    programId: group.id,
    programTitle: group.title,
  }));
});

const HA_MODE = 'Cikakken lokaci / Bangaren lokaci';
const HA_STANDARD_ENTRY = 'Credit 5 a WAEC/NECO';

/* Hausa display copy for the course cards and admission options. Official
   titles, credentials and stored/printable values remain in English. */
const HA_GROUP_TEXT = {
  'community-health': {
    desc: 'Horar da kula da lafiyar al’umma, rigakafin cututtuka, lafiyar uwa da yaro, immunization da health outreach.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'medical-laboratory': {
    desc: 'Aikin dakin gwaji: haematology, microbiology, blood banking da clinical diagnostics tare da kayan aikin dakin gwaji.',
    mode: HA_MODE,
    entry: 'Credit 5 a WAEC/NECO (ciki har da Science & English)',
  },
  'pharmacy-technician': {
    desc: 'Koyo game da dispensing, pharmacology, drug inventory da patient counselling don aiki a asibiti da community pharmacies.',
    mode: HA_MODE,
    entry: 'Credit 5 a WAEC/NECO (ciki har da Science & English)',
  },
  'dental-therapy': {
    desc: 'Koyo game da preventive da restorative dental care, oral hygiene, patient education da basic clinical procedures.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'public-health': {
    desc: 'Kan wa population health: epidemiology, environmental sanitation, disease outbreak control da health policy.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'environmental-health': {
    desc: 'Horar da environmental health practice, sanitation, pollution control, public health inspection da community safety.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'health-education': {
    desc: 'Zama health educator: shirya da bayar da community health talks, school health programmes da behaviour-change campaigns.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'health-information-management': {
    desc: 'Koyo game da health records, medical coding, information systems, confidentiality da healthcare data management.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'water-sanitation-technology': {
    desc: 'Koyo game da water treatment, sanitation systems, environmental protection da community water safety.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  'nutrition-dietetics': {
    desc: 'Koyo game da nutrition assessment, diet planning, food science da patient ko community nutrition education.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  optometry: {
    desc: 'Koyo game da eye examination, vision assessment, optical dispensing da basic eye-care procedures.',
    mode: HA_MODE,
    entry: HA_STANDARD_ENTRY,
  },
  remedial: {
    desc: 'Shirin tushe na watanni 6 wanda ke shirya ɗalibai da Pass 2 don shiga shirye-shiryen lafiya.',
    mode: HA_MODE,
    entry: 'Pass 2 a WAEC/NECO',
  },
};

const HA_OPTION_TEXT = {
  chew: { duration: 'Shekaru 3' },
  'j-chew': { duration: 'Shekaru 2', entry: 'Credit 3 a WAEC/NECO' },
  lab: { duration: 'Shekaru 3' },
  pharmacy: { duration: 'Shekaru 3' },
  'dental-therapy': { duration: 'Shekaru 3' },
  'public-health': { duration: 'Shekaru 2' },
  'environmental-health-technician': { duration: 'Shekaru 3' },
  'environmental-health-technology': { duration: 'Shekaru 2' },
  'health-education': { duration: 'Shekaru 2' },
  'health-information-management': { duration: 'Shekaru 2' },
  'water-sanitation-technology': { duration: 'Shekaru 2' },
  'nutrition-dietetics': { duration: 'Shekaru 2' },
  optometry: { duration: 'Shekaru 2' },
  remedial: { duration: 'Watanni 6' },
};

export function courseForLanguage(course, lang = 'en') {
  if (lang !== 'ha' || !course) return course;
  const groupText = HA_GROUP_TEXT[course.programId || course.id] || {};
  const optionText = course.programId ? (HA_OPTION_TEXT[course.id] || {}) : {};
  return { ...course, ...groupText, ...optionText };
}

export const COURSE_COUNT = COURSE_GROUPS.length;
export const COURSE_OPTION_COUNT = COURSES.length;

export function courseOptionLabel(course) {
  if (!course) return '';
  return course.variant && !course.title.includes(course.variant)
    ? `${course.title} — ${course.variant}`
    : course.title;
}

/* Older drafts and demo records may contain an old id or full English title.
   Resolve those values without rewriting the stored value. */
const LEGACY_COURSE_ALIASES = {
  'Diploma in Community Health': 'chew',
  'Diploma in Community Health (CHEW & J-CHEW)': 'chew',
  'CHEW': 'chew',
  'CHEW & J-CHEW': 'chew',
  'J-CHEW': 'j-chew',
  'Diploma in Medical Science Laboratory Technician': 'lab',
  'Diploma in Pharmacy Technician': 'pharmacy',
  'Diploma in Public Health': 'public-health',
  'Diploma in Health Education and Promotion': 'health-education',
  'Health Education & Promotion': 'health-education',
  'Remedial Health Sciences': 'remedial',
};

export function findCourseOption(value) {
  if (!value) return undefined;
  const id = LEGACY_COURSE_ALIASES[value] || value;
  return COURSES.find((course) => course.id === id);
}

export const GRADES = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'];

export const OLEVEL_SUBJECTS = [
  'English Language', 'Mathematics', 'Biology', 'Chemistry', 'Physics',
  'Agricultural Science', 'Civic Education', 'Computer Science', 'Geography',
  'Economics', 'Government', 'Literature in English', 'Hausa Language',
  'Islamic Studies (IRS)', 'Social Studies', 'Health Education', 'Food & Nutrition', 'Commerce',
];

export const GENERAL_SUBJECTS = [
  'English Language', 'Mathematics', 'Civic Education', 'Computer', 'Islamic Studies',
  'Social Studies', 'Basic Science', 'Hausa Language', 'Physical and Health Education', 'Agricultural Science',
];

export const ISLAMIYYA_SUBJECTS = ["Qur'an", 'Hadith', 'Huruff', 'Hisnul Muslim'];

/* grade for a 0–100 total */
export function gradeOf(total) {
  if (total === null || total === '' || isNaN(total)) return { letter: '—', remark: '' };
  if (total >= 75) return { letter: 'A', remark: 'Excellent' };
  if (total >= 65) return { letter: 'B', remark: 'Very Good' };
  if (total >= 55) return { letter: 'C', remark: 'Good' };
  if (total >= 45) return { letter: 'D', remark: 'Credit' };
  if (total >= 40) return { letter: 'E', remark: 'Pass' };
  return { letter: 'F', remark: 'Fail' };
}

export const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/* ---------- Demo result records (Nursery / Primary / Secondary) ---------- */
const mkScores = (pairs) => pairs.map(([ca, ex]) => ({ ca, exam: ex }));

export const DEMO_RESULTS = [
  {
    id: 'AMCS/2026/001',
    name: 'Fatima Auwal Bello',
    klass: 'JSS 2',
    term: 'First Term',
    session: '2025/2026',
    noInClass: 32,
    position: 3,
    general: mkScores([[34, 52], [32, 48], [35, 55], [36, 58], [33, 50], [31, 47], [30, 49], [35, 54], [36, 57], [32, 46]]),
    islamiyya: { klass: 'JSS 2', noInClass: 32, position: 2, scores: mkScores([[28, 44], [26, 41], [30, 46], [29, 45]]) },
    classComment: 'A diligent and well-behaved pupil. She participates actively in class and her work is always neat.',
    headComment: 'An excellent performance this term. Keep it up.',
    nextTerm: 'Monday, 12th January 2026',
    date: '19th December 2025',
    email: 'fatima.parent@example.com',
    lookupPin: '1234',
    releaseStatus: 'RELEASED',
    releasedAt: '2026-01-05T09:00:00.000Z',
    releasedBy: 'admin@amratcollege.ng',
  },
  {
    id: 'AMCS/2026/002',
    name: 'Ibrahim Musa Sani',
    klass: 'Primary 5',
    term: 'First Term',
    session: '2025/2026',
    noInClass: 28,
    position: 1,
    general: mkScores([[37, 58], [36, 60], [34, 52], [38, 60], [35, 56], [33, 51], [32, 53], [30, 48], [38, 59], [34, 52]]),
    islamiyya: { klass: 'Primary 5', noInClass: 28, position: 1, scores: mkScores([[29, 47], [28, 44], [30, 48], [28, 45]]) },
    classComment: 'An outstanding pupil who leads by example. Always eager to learn and help classmates.',
    headComment: 'Best overall performance in class this term. Commendable.',
    nextTerm: 'Monday, 12th January 2026',
    date: '19th December 2025',
    email: 'ibrahim.parent@example.com',
    lookupPin: '1234',
    releaseStatus: 'DRAFT',
    releasedAt: '',
    releasedBy: '',
  },
  {
    id: 'AMCS/2026/003',
    name: 'Aisha Suleiman Garba',
    klass: 'Primary 3',
    term: 'First Term',
    session: '2025/2026',
    noInClass: 30,
    position: 5,
    general: mkScores([[28, 42], [25, 38], [30, 45], [27, 44], [32, 48], [26, 40], [24, 39], [33, 50], [35, 52], [28, 43]]),
    islamiyya: { klass: 'Primary 3', noInClass: 30, position: 3, scores: mkScores([[27, 42], [25, 40], [29, 44], [26, 41]]) },
    classComment: 'A cheerful pupil who is improving steadily. She should keep practising her Mathematics.',
    headComment: 'A good performance. With more effort she will excel.',
    nextTerm: 'Monday, 12th January 2026',
    date: '19th December 2025',
    email: 'aisha.parent@example.com',
    lookupPin: '1234',
    releaseStatus: 'DRAFT',
    releasedAt: '',
    releasedBy: '',
  },
];

export const CLASSES = [
  'Nursery 1', 'Nursery 2', 'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3',
];

/* Admission-only classes for the shared Amrat College form.
   Nursery 1/2 remain available as stored-value compatibility options.
   JSS 1-3 are selectable official options submitted through the school
   form; compact JSS1-style values remain aliases of the Secondary School
   option so older drafts keep loading. CLASSES is deliberately unchanged
   because it also drives the result checker. */
export const OFFICIAL_SCHOOL_CLASSES = [
  { value: 'Pre-Nursery', label: 'Pre-Nursery', category: 'nursery' },
  { value: 'Nursery', label: 'Nursery', category: 'nursery' },
  { value: 'Nursery 1', label: 'Nursery 1', category: 'nursery', legacy: true },
  { value: 'Nursery 2', label: 'Nursery 2', category: 'nursery', legacy: true },
  { value: 'Primary 1', label: 'Primary 1', category: 'primary' },
  { value: 'Primary 2', label: 'Primary 2', category: 'primary' },
  { value: 'Primary 3', label: 'Primary 3', category: 'primary' },
  { value: 'Primary 4', label: 'Primary 4', category: 'primary' },
  { value: 'Primary 5', label: 'Primary 5', category: 'primary' },
  { value: 'Primary 6', label: 'Primary 6', category: 'primary' },
  { value: 'JSS 1', label: 'JSS 1', category: 'secondary' },
  { value: 'JSS 2', label: 'JSS 2', category: 'secondary' },
  { value: 'JSS 3', label: 'JSS 3', category: 'secondary' },
  { value: 'Secondary School', label: 'Secondary School', category: 'secondary', aliases: ['JSS 1', 'JSS 2', 'JSS 3', 'JSS1', 'JSS2', 'JSS3'] },
];

/* Admission categories shown in the "Apply" category picker:
   Nursery, Primary, Secondary, Islamiyya and Health Sciences.
   Health Sciences reuses the COURSES ids in #f_course; school categories use
   CLASSES values plus the admission-only early-years options above. */
export const ADMISSION_CATEGORIES = [
  {
    id: 'nursery',
    label: 'Nursery',
    kind: 'school',
    tagline: 'Pre-Nursery, Nursery 1–2',
    desc: 'Early years classes (Pre-Nursery, Nursery & Nursery 1–2) at our Zuwo, Kiru L.G.A. school campus.',
    classes: ['Pre-Nursery', 'Nursery', ...CLASSES.filter((c) => c.startsWith('Nursery'))],
    defaultClass: 'Nursery 1',
    subjects: GENERAL_SUBJECTS,
  },
  {
    id: 'primary',
    label: 'Primary',
    kind: 'school',
    tagline: 'Primary 1–6',
    desc: 'Primary classes (Primary 1 to Primary 6) at our Zuwo, Kiru L.G.A. school campus.',
    classes: CLASSES.filter((c) => c.startsWith('Primary')),
    defaultClass: 'Primary 1',
    subjects: GENERAL_SUBJECTS,
  },
  {
    id: 'secondary',
    label: 'Secondary',
    kind: 'school',
    tagline: 'JSS 1–3 & SSS 1–3',
    desc: 'Junior and Senior Secondary classes at our Zuwo, Kiru L.G.A. school campus.',
    classes: CLASSES.filter((c) => c.startsWith('JSS') || c.startsWith('SSS')),
    defaultClass: 'JSS 1',
    subjects: GENERAL_SUBJECTS,
  },
  {
    id: 'islamiyya',
    label: 'Islamiyya',
    kind: 'islamiyya',
    tagline: "Qur'an · Hadith · Huruff · Hisnul Muslim",
    desc: 'Dedicated Islamiyya studies with Qur’an, Hadith, Huruff and Hisnul Muslim.',
    classes: CLASSES.filter((c) => !c.startsWith('Nursery')),
    defaultClass: 'Primary 1',
    subjects: ISLAMIYYA_SUBJECTS,
  },
  {
    id: 'diploma',
    label: 'Health Sciences',
    kind: 'diploma',
    tagline: 'Health Sciences ND, Diploma & Certificate',
    desc: 'Health Sciences ND, Diploma and Certificate programmes at Madobi Campus — non-refundable fee ₦7,500.',
    defaultCourse: 'chew',
  },
];

export function findAdmissionCategory(id) {
  const key = id === 'nursery-primary' ? 'nursery' : id;
  return ADMISSION_CATEGORIES.find((c) => c.id === key) || ADMISSION_CATEGORIES.find((c) => c.id === 'diploma');
}
