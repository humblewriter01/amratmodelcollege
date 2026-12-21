/* Central data for AMCOHSAT portal */

export const SCHOOL = {
  name: 'Amrat College of Health Sciences and Technology',
  short: 'AMCOHSAT, Kano',
  motto: 'Health is Wealth',
  rc: 'RC. 8157490',
  email: 'Amcohsat24@gmail.com',
  phones: ['07061966143', '07030582894'],
  collegeAddress: 'Madobi L.G.A., Adjacent Musubahu Petrol Station, Kano State',
  schoolAddress: 'Zuwo, Kiru L.G.A., Kano State',
  fee: '₦5,000',
};

const ico = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="h-7 w-7">${p}</svg>`;

export const COURSES = [
  {
    id: 'chew',
    title: 'Diploma in Community Health',
    tag: 'CHEW & J-CHEW',
    desc: 'Train to deliver primary healthcare in communities — disease prevention, maternal & child health, immunization and health outreach.',
    duration: '2 Years (CHEW) · 3 Years (J-CHEW)',
    mode: 'Full-Time / Part-Time',
    entry: 'CHEW: 5 Credits in WAEC/NECO · J-CHEW: 3 Credits',
    icon: ico('<path d="M12 21s-7.5-4.6-9.7-9.2C.9 8.6 2.6 5 6 5c2 0 3.4 1.1 4.2 2.3h3.6C14.6 6.1 16 5 18 5c3.4 0 5.1 3.6 3.7 6.8C19.5 16.4 12 21 12 21Z" transform="scale(.92) translate(1,1)"/><path d="M12 8v6M9 11h6"/>'),
  },
  {
    id: 'lab',
    title: 'Diploma in Medical Science Laboratory Technician',
    tag: 'MLT',
    desc: 'Hands-on laboratory science: haematology, microbiology, blood banking and clinical diagnostics using modern lab equipment.',
    duration: '2 Years',
    mode: 'Full-Time / Part-Time',
    entry: '5 Credits in WAEC/NECO (incl. Science & English)',
    icon: ico('<path d="M9 3h6M10 3v5.5L4.8 18a2 2 0 0 0 1.8 3h10.8a2 2 0 0 0 1.8-3L14 8.5V3"/><path d="M7.5 14h9"/>'),
  },
  {
    id: 'pharmacy',
    title: 'Diploma in Pharmacy Technician',
    tag: 'Pharm. Tech',
    desc: 'Learn dispensing, pharmacology, drug inventory and patient counselling to work in hospitals and community pharmacies.',
    duration: '2 Years',
    mode: 'Full-Time / Part-Time',
    entry: '5 Credits in WAEC/NECO (incl. Science & English)',
    icon: ico('<path d="M10.5 20.5a4.5 4.5 0 0 1-4.4-5.5L13 8.1a4.6 4.6 0 0 1 6.5 6.5l-6.9 5.9a4.5 4.5 0 0 1-2.1 0Z"/><path d="m12 9 3 3"/>'),
  },
  {
    id: 'public-health',
    title: 'Diploma in Public Health',
    tag: 'Public Health',
    desc: 'Focus on population health: epidemiology, environmental sanitation, disease outbreak control and health policy.',
    duration: '2 Years',
    mode: 'Full-Time / Part-Time',
    entry: '5 Credits in WAEC/NECO',
    icon: ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>'),
  },
  {
    id: 'health-education',
    title: 'Diploma in Health Education and Promotion',
    tag: 'Health Promotion',
    desc: 'Become a health educator: plan and deliver community health talks, school health programmes and behaviour-change campaigns.',
    duration: '2 Years',
    mode: 'Full-Time / Part-Time',
    entry: '5 Credits in WAEC/NECO',
    icon: ico('<path d="m3 11 18-6-4 14-6-5-8-3Z"/><path d="M11 14v4a2 2 0 0 0 4 0"/>'),
  },
  {
    id: 'remedial',
    title: 'Remedial Health Sciences',
    tag: 'Remedial',
    desc: 'A one-year foundation programme that prepares students with 2 passes to gain direct entry into diploma health programmes.',
    duration: '1 Year',
    mode: 'Full-Time / Part-Time',
    entry: '2 Passes in WAEC/NECO',
    icon: ico('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
  },
];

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
  },
];

export const CLASSES = [
  'Nursery 1', 'Nursery 2', 'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3',
];

/* Admission categories shown in the "Apply" category picker:
   Nursery, Primary, Secondary, Islamiyya and Health Sciences.
   Health Sciences reuses the COURSES ids in #f_course; school categories use CLASSES values. */
export const ADMISSION_CATEGORIES = [
  {
    id: 'nursery',
    label: 'Nursery',
    kind: 'school',
    tagline: 'Nursery 1–2',
    desc: 'Early years classes (Nursery 1 & Nursery 2) at our Zuwo, Kiru L.G.A. school campus.',
    classes: CLASSES.filter((c) => c.startsWith('Nursery')),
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
    tagline: 'Health Sciences Diploma & Remedial',
    desc: 'Health Sciences diploma and remedial programmes at Madobi Campus — non-refundable fee ₦5,000.',
    defaultCourse: 'chew',
  },
];

export function findAdmissionCategory(id) {
  const key = id === 'nursery-primary' ? 'nursery' : id;
  return ADMISSION_CATEGORIES.find((c) => c.id === key) || ADMISSION_CATEGORIES.find((c) => c.id === 'diploma');
}
