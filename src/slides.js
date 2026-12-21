/* ════════════════════════════════════════════════════════════════════════
   HERO SLIDES — edit this ONE file to swap photos or text.
   ────────────────────────────────────────────────────────────────────────
   Each slide has:
     image          Primary image shown in the slideshow. Either a local
                    file in public/images/hero/ (recommended — fast & yours)
                    or a hi-res CDN URL (Unsplash/Pexels, free license).
     fallback       Local copy used automatically if `image` fails to load.
     objectPosition CSS object-position — keeps faces in frame on mobile
                    (try "center 20%" to favour the top/faces of a photo).
     credit         Photo credit / source (also shown in code comments).
     ctas           Action buttons for the slide. Items with `openApply: true`
                    render an orange Apply button that opens the category picker;
                    items with `href` render a normal link.

   HOW TO USE REAL CAMPUS PHOTOS LATER:
     Drop your photo into public/images/hero/ (e.g. my-campus.jpg),
     then set  image: '/images/hero/my-campus.jpg'  below. Done — no
     other changes needed. Slide 1 alternative you already own:
     '/images/pupils.jpg' (your AMCOHSAT pupils) or '/images/lab.jpg'.

   Sources (all free for commercial use):
     1. Unsplash — "Diverse group of students collaborating around a laptop"
        https://unsplash.com/photos/-X4Qx4_4iMU  (local file: slide-welcome.jpg)
     2. Pexels 9243716 by Mikhail Nilov — two scientists in lab coats with a
        microscope. https://www.pexels.com/photo/9243716/ (local copy: slide-diploma.jpg)
     3. Pexels 14554004 — African schoolchildren in a classroom.
        https://www.pexels.com/photo/14554004/ (local copy: slide-school.jpg)
   ════════════════════════════════════════════════════════════════════════ */

const heroSecondaryCls = 'btn !px-6 !py-3 text-[15px] !bg-white/10 !text-white ring-2 ring-white/60 backdrop-blur hover:!bg-white/20';

export const SLIDES = [
  {
    id: 'welcome',
    /* Local high-res copy (1920px) of the free Unsplash photo. */
    image: '/images/hero/slide-welcome.jpg',
    fallback: '',
    objectPosition: 'center 30%',
    alt: 'University students laughing and studying together around a laptop',
    credit: 'Photo: Unsplash (free license)',
    badge: 'WELCOME · KANO, NIGERIA',
    badgeClass: 'bg-accent',
    title: 'Welcome to <span class="text-accent">AMCOHSAT</span> Kano',
    text: 'Amrat College of Health Sciences and Technology — training the next generation of healthcare professionals under the motto <strong class="text-white">“Health is Wealth.”</strong>',
    ctas: [
      { label: 'Apply', openApply: true, cls: 'btn btn-orange !px-7 !py-3 text-[15px]' },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'diploma',
    /* Hi-res Pexels CDN (1920w). If it ever fails to load, the local copy
       in public/images/hero/slide-diploma.jpg is used automatically. */
    image: 'https://images.pexels.com/photos/9243716/pexels-photo-9243716.jpeg?auto=compress&cs=tinysrgb&w=1920',
    fallback: '/images/hero/slide-diploma.jpg',
    objectPosition: 'center 22%',
    alt: 'Health sciences students in lab coats examining samples with a microscope',
    credit: 'Photo: Mikhail Nilov / Pexels (free license)',
    badge: 'DIPLOMA PROGRAMMES',
    badgeClass: 'bg-med',
    title: 'Health Sciences <span class="text-emerald-400">Diploma</span> Programs',
    text: 'Community Health (CHEW/J-CHEW), Medical Lab Technician, Pharmacy Technician, Public Health, Health Education and Remedial Health Sciences — full-time &amp; part-time.',
    ctas: [
      { label: 'Apply', openApply: true, cls: 'btn btn-orange !px-7 !py-3 text-[15px]' },
      { label: 'Programs', href: '#/programs', cls: heroSecondaryCls },
    ],
  },
  {
    id: 'school',
    /* Hi-res Pexels CDN (1920w) with instant local fallback (500px copy). */
    image: 'https://images.pexels.com/photos/14554004/pexels-photo-14554004.jpeg?auto=compress&cs=tinysrgb&w=1920',
    fallback: '/images/hero/slide-school.jpg',
    objectPosition: 'center 32%',
    alt: 'African primary school children learning happily in a classroom',
    credit: 'Photo: Pexels (free license)',
    badge: 'AMCOHSAT SCHOOLS · ZUWO, KIRU',
    badgeClass: 'bg-accent',
    title: 'Nursery, Primary, Secondary &amp; <span class="text-accent">Islamiyya</span>',
    text: 'A nurturing foundation for your child — strong academics, Islamic studies (Qur’an, Hadith, Huruff, Hisnul Muslim) and character building.',
    ctas: [
      { label: 'Apply', openApply: true, cls: 'btn btn-orange !px-7 !py-3 text-[15px]' },
      { label: 'Visit Us', href: '#/contact', cls: heroSecondaryCls },
    ],
  },
];
