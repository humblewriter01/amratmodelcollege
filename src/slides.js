/* ════════════════════════════════════════════════════════════════════════
   HERO SLIDES — edit this ONE file to swap photos or text.
   ────────────────────────────────────────────────────────────────────────
   Each slide has:
     image          Local photo in public/images/ (or public/images/hero/).
                    Local paths load directly from our own domain (fast, reliable).
     fallback       Local backup image used automatically via onerror if
                    `image` ever fails to load. If even fallback fails, the
                    slide stays clean (no broken-image icon).
     objectPosition CSS object-position — keeps faces in frame on mobile.
     badge          Small orange (#E86F1A) label pill above the title.
     badgeClass     Orange pill background (bg-accent = #E86F1A).
     title          Navy (#000B5C) heading — the slideshow uses a soft white
                    gradient scrim, so headings are navy and text is dark slate.
     text           Supporting line (plain text or <strong class="text-navy">).
     ctas           Action buttons for the slide. `openApply: true` renders the
                    orange Apply button that opens the 5-category picker;
                    `href` renders a normal link (e.g. Programs).

   Slide count, dots, and prev/next buttons all sync automatically to SLIDES.length.
   ════════════════════════════════════════════════════════════════════════ */

const applyCtaCls = 'btn btn-orange !px-7 !py-3 text-[15px]';
const heroSecondaryCls = 'btn bg-white text-navy !px-7 !py-3 text-[15px] border border-slate-300 shadow-card hover:bg-slate-50';

export const SLIDES = [
  {
    id: 'welcome',
    image: '/images/hero/slide-welcome.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 32%',
    alt: 'Students studying together and smiling around a laptop',
    credit: 'Unsplash (free license) — local copy slide-welcome.jpg',
    badge: 'WELCOME · KANO, NIGERIA',
    badgeClass: 'bg-accent',
    title: 'Welcome to AMCOHSAT Kano',
    text: 'Amrat College of Health Sciences and Technology — training healthcare professionals and nurturing young minds. Motto: <strong class="text-navy">“Health is Wealth.”</strong>',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'diploma',
    image: '/images/hero/slide-diploma.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 25%',
    alt: 'Health sciences students in lab coats working with a microscope in a laboratory',
    credit: 'Pexels 9243716 (free license) — local copy slide-diploma.jpg',
    badge: 'HEALTH SCIENCES LABS & DIPLOMAS',
    badgeClass: 'bg-accent',
    title: 'Health Sciences Labs & Diplomas',
    text: 'Practical training in CHEW/J-CHEW, Medical Lab Technician, Pharmacy Technician, Public Health, Health Education and Remedial Health Sciences — full-time & part-time.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'nursery-primary',
    image: '/images/hero/slide-nursery.jpg',
    fallback: '/images/hero/slide-school.jpg',
    objectPosition: 'center 30%',
    alt: 'Nursery children learning with colourful blocks and books alongside their teacher',
    credit: 'AMCOHSAT Nursery & Primary illustration photo (slide-nursery.jpg)',
    badge: 'NURSERY & PRIMARY',
    badgeClass: 'bg-accent',
    title: 'Nursery & Primary Classes',
    text: 'Happy, well-cared-for children building a strong foundation — Nursery 1 to Nursery 2 and Primary 1 to Primary 6 at our Zuwo, Kiru school campus.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'secondary',
    image: '/images/hero/slide-secondary.jpg',
    fallback: '/images/hero/slide-school.jpg',
    objectPosition: 'center 28%',
    alt: 'Secondary school students in uniform raising hands eagerly in class',
    credit: 'AMCOHSAT Secondary School photo (slide-secondary.jpg)',
    badge: 'SECONDARY SCHOOL',
    badgeClass: 'bg-accent',
    title: 'Secondary School (JSS & SSS)',
    text: 'Strong academics from JSS 1 through SSS 3 — confident, disciplined young people prepared for examinations and higher studies.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'islamiyya',
    image: '/images/hero/slide-islamiyya.jpg',
    fallback: '/images/pupils.jpg',
    objectPosition: 'center 30%',
    alt: 'Pupils in modest attire studying the Qur’an with their Islamiyya teacher',
    credit: 'AMCOHSAT Islamiyya section photo (slide-islamiyya.jpg)',
    badge: 'ISLAMIYYA SECTION',
    badgeClass: 'bg-accent',
    title: 'Islamiyya Studies',
    text: 'Dedicated Islamic learning with Qur’an, Hadith, Huruff and Hisnul Muslim — faith and character alongside academic growth.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'madobi',
    image: '/images/hero/slide-madobi.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 40%',
    alt: 'Health sciences students in lab coats walking along a palm-lined college walkway',
    credit: 'Madobi campus photo (slide-madobi.jpg)',
    badge: 'MADOBI L.G.A. CAMPUS',
    badgeClass: 'bg-accent',
    title: 'Madobi College Campus',
    text: 'Visit our College of Health Sciences & Technology campus at Madobi L.G.A., adjacent Musubahu Petrol Station, Kano — spacious, welcoming and focused on health training.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'zuwo-kiru',
    image: '/images/hero/slide-zuwo.jpg',
    fallback: '/images/pupils.jpg',
    objectPosition: 'center 32%',
    alt: 'School pupils walking happily across the Zuwo–Kiru school campus courtyard',
    credit: 'Zuwo–Kiru campus photo (slide-zuwo.jpg)',
    badge: 'ZUWO–KIRU SCHOOL CAMPUS',
    badgeClass: 'bg-accent',
    title: 'Zuwo–Kiru School Campus',
    text: 'Our Nursery, Primary, Secondary and Islamiyya school home in Zuwo, Kiru L.G.A., Kano State — a safe, friendly place to learn and grow.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'clinical',
    image: '/images/hero/slide-clinical.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 28%',
    alt: 'Health sciences trainees practising blood pressure checks in a clinical skills lab',
    credit: 'Clinical training photo (slide-clinical.jpg)',
    badge: 'CLINICAL & COMMUNITY TRAINING',
    badgeClass: 'bg-accent',
    title: 'Clinical & Community Training',
    text: 'Hands-on bedside skills, laboratory practice and community health outreach that prepare our students to serve families and communities with confidence.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
];
