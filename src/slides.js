/* ════════════════════════════════════════════════════════════════════════
   HERO SLIDES — edit this ONE file to swap photos or text.
   ────────────────────────────────────────────────────────────────────────
   Each slide has:
     image          Local photo in public/images/ (or public/images/hero/).
                    Local paths load directly from our own domain (fast, reliable).
     fallback       Local backup image used automatically via onerror if
                    `image` ever fails to load. If even fallback fails, the
                    slide stays clean (no broken-image icon).
     objectPosition CSS object-position on desktop (>=640px) — keeps subjects in frame.
     objectPositionMobile  Optional object-position on narrow phones (<640px).
     tyMobile / scaleMobile Optional mobile lift/zoom so faces sit in the clear top band.
     badge          Small orange (#E86F1A) label pill above the title.
     badgeClass     Orange pill background (bg-accent = #E86F1A).
     title          White hero heading (text-white) over a dark navy (#000B5C)
                    directional gradient scrim — body copy is white/soft white too.
     text           Supporting line (plain text or <strong class="text-white">).
     ctas           Action buttons for the slide. `openApply: true` renders the
                    orange Apply button that opens the 5-category picker;
                    `href` renders a normal link (e.g. Programs).

   Slide count, dots, and prev/next buttons all sync automatically to SLIDES.length.
   ════════════════════════════════════════════════════════════════════════ */

const applyCtaCls = 'btn btn-orange min-h-[44px] !px-6 !py-2.5 text-sm shadow-lg sm:!px-7 sm:!py-3 sm:text-[15px]';
const heroSecondaryCls = 'btn min-h-[44px] !bg-white/10 !text-white ring-2 ring-white/60 backdrop-blur hover:!bg-white/20 !px-6 !py-2.5 text-sm sm:!py-3 sm:text-[15px]';

export const SLIDES = [
  {
    id: 'welcome',
    image: '/images/hero/slide-welcome.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 26%',
    objectPositionMobile: '74% 20%',
    tyMobile: '-30px',
    alt: 'Students studying together and smiling around a laptop',
    credit: 'Unsplash (free license) — local copy slide-welcome.jpg',
    badge: 'WELCOME · KANO, NIGERIA',
    badgeClass: 'bg-accent-dark',
    title: 'Welcome to AMCOHSAT Kano',
    text: 'Amrat College of Health Sciences and Technology — training healthcare professionals and nurturing young minds. Motto: <strong class="text-white">“Health is Wealth.”</strong>',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'diploma',
    image: '/images/hero/slide-diploma.jpg',
    fallback: '/images/lab.jpg',
    objectPosition: 'center 22%',
    objectPositionMobile: '25% 20%',
    tyMobile: '-68px',
    alt: 'Health sciences students in lab coats working with a microscope in a laboratory',
    credit: 'Pexels 9243716 (free license) — local copy slide-diploma.jpg',
    badge: 'HEALTH SCIENCES LABS & DIPLOMAS',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 22%',
    objectPositionMobile: '76% 22%',
    tyMobile: '-45px',
    alt: 'Nursery children learning with colourful blocks and books alongside their teacher',
    credit: 'AMCOHSAT Nursery & Primary illustration photo (slide-nursery.jpg)',
    badge: 'NURSERY & PRIMARY',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 25%',
    objectPositionMobile: '68% 25%',
    tyMobile: '-50px',
    alt: 'Secondary school students in uniform raising hands eagerly in class',
    credit: 'AMCOHSAT Secondary School photo (slide-secondary.jpg)',
    badge: 'SECONDARY SCHOOL',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 10%',
    objectPositionMobile: '72% 15%',
    alt: 'Pupils in modest attire studying the Qur’an with their Islamiyya teacher',
    credit: 'AMCOHSAT Islamiyya section photo (slide-islamiyya.jpg)',
    badge: 'ISLAMIYYA SECTION',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 78%',
    objectPositionMobile: '63% 30%',
    scaleMobile: 1.25,
    tyMobile: '-218px',
    alt: 'Health sciences students in lab coats walking along a palm-lined college walkway',
    credit: 'Madobi campus photo (slide-madobi.jpg)',
    badge: 'MADOBI L.G.A. CAMPUS',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 85%',
    objectPositionMobile: '58% 50%',
    scaleMobile: 1.25,
    tyMobile: '-130px',
    alt: 'School pupils walking happily across the Zuwo–Kiru school campus courtyard',
    credit: 'Zuwo–Kiru campus photo (slide-zuwo.jpg)',
    badge: 'ZUWO–KIRU SCHOOL CAMPUS',
    badgeClass: 'bg-accent-dark',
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
    objectPosition: 'center 15%',
    objectPositionMobile: '36% 20%',
    tyMobile: '-30px',
    alt: 'Health sciences trainees practising blood pressure checks in a clinical skills lab',
    credit: 'Clinical training photo (slide-clinical.jpg)',
    badge: 'CLINICAL & COMMUNITY TRAINING',
    badgeClass: 'bg-accent-dark',
    title: 'Clinical & Community Training',
    text: 'Hands-on bedside skills, laboratory practice and community health outreach that prepare our students to serve families and communities with confidence.',
    ctas: [
      { label: 'Apply', openApply: true, cls: applyCtaCls },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
];
