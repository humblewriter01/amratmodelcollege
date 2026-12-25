import './style.css';
import { COURSES, COURSE_GROUPS, courseOptionLabel, courseForLanguage } from './data.js';
import { SLIDES } from './slides.js';
import { esc, toast } from './print.js';
import { initWizard } from './wizard.js';
import { initResults } from './results.js';
import { initI18n, t, heroSlideText, onLanguageChange, getLang } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- router (tab-routed SPA) ---------- */
const ROUTE_TITLE_KEYS = {
  home: 'route.home.title',
  programs: 'route.programs.title',
  admissions: 'route.admissions.title',
  results: 'route.results.title',
  contact: 'route.contact.title',
};
function isRoute(r) { return !!ROUTE_TITLE_KEYS[r]; }
function titleFor(route) { return t(ROUTE_TITLE_KEYS[route] || ROUTE_TITLE_KEYS.home); }
function currentRoute() {
  const h = location.hash.replace('#/', '').split('?')[0];
  return isRoute(h) ? h : 'home';
}
/* Language switch: re-render JS-built course cards + refresh the tab title.
   Static data-i18n markup, the hero (in initHero) and the wizard/results
   refresh themselves via their own onLanguageChange subscribers. */
onLanguageChange(() => {
  renderCourses();
  document.title = titleFor(currentRoute());
});
let lastRoute = null;
let prevRoute = 'home';
function show(route) {
  if (lastRoute && lastRoute !== route) prevRoute = lastRoute;
  lastRoute = route;
  $$('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== route; });
  $$('#deskNav .nav-link, #navDrawer .drawer-link').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  document.title = titleFor(route);
  window.scrollTo({ top: 0, behavior: 'auto' });
}
window.addEventListener('hashchange', () => show(currentRoute()));

/* ---------- course cards ---------- */
function courseDetails(option) {
  return `
    <dl class="mt-4 space-y-1.5 border-t border-dashed border-slate-200 pt-3.5 text-[13px]">
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-500">${esc(t('courses.duration'))}</dt><dd class="text-right font-medium text-slate-600">${esc(option.duration)}</dd></div>
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-500">${esc(t('courses.studyMode'))}</dt><dd class="text-right font-medium text-slate-600">${esc(option.mode)}</dd></div>
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-500">${esc(t('courses.entryRequirement'))}</dt><dd class="text-right font-medium text-slate-600">${esc(option.entry)}</dd></div>
    </dl>`;
}
function courseApplyButton(option) {
  return `<button type="button" class="btn btn-green mt-5 w-full" data-apply-course="${esc(option.id)}">${esc(t('courses.selectApply'))}</button>`;
}
function courseCard(group) {
  const lang = getLang();
  group = courseForLanguage(group, lang);
  const options = COURSES.filter((course) => course.programId === group.id)
    .map((option) => courseForLanguage(option, lang));
  const header = `
    <div class="flex items-start justify-between gap-3">
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-med-light text-med transition group-hover:bg-med group-hover:text-white">${group.icon}</span>
      <span class="rounded-full bg-navy px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-white">${esc(group.tag)}</span>
    </div>`;
  const titleAndDescription = `
    <picture class="mt-4 block w-fit rounded-lg bg-white p-1 shadow-sm">
      <source srcset="/images/amrat-college-logo.webp" type="image/webp" />
      <img src="/images/amrat-college-logo.jpg" alt="Amrat College logo" width="720" height="771" loading="lazy" decoding="async" class="h-10 w-auto rounded object-contain" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/images/amrat-college-logo.png';}" />
    </picture>
    <h3 class="mt-3 font-display text-[17px] font-bold leading-snug text-navy">${esc(group.title)}</h3>
    <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-500">${esc(group.desc)}</p>`;

  if (options.length === 1) {
    const option = options[0];
    return `
  <article class="group flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-med/40 hover:shadow-lift" data-program-id="${esc(group.id)}">
    ${header}
    ${titleAndDescription}
    ${courseDetails(option)}
    ${courseApplyButton(option)}
  </article>`;
  }

  return `
  <article class="group flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-med/40 hover:shadow-lift" data-program-id="${esc(group.id)}">
    ${header}
    ${titleAndDescription}
    <div class="mt-4 space-y-3">
      ${options.map((option) => `
        <div class="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
          <p class="font-display text-sm font-bold text-navy">${esc(courseOptionLabel(option))}</p>
          ${courseDetails(option)}
          ${courseApplyButton(option)}
        </div>`).join('')}
    </div>
  </article>`;
}
function renderFooterPrograms() {
  const list = $('#footerProgramList');
  if (!list) return;
  const lang = getLang();
  list.innerHTML = COURSE_GROUPS.map((group) => {
    const options = COURSES.filter((course) => course.programId === group.id)
      .map((option) => courseForLanguage(option, lang));
    return `<li>${esc(options.map((option) => courseOptionLabel(option)).join(' / '))}</li>`;
  }).join('');
}
function renderCourses() {
  const html = COURSE_GROUPS.map(courseCard).join('');
  $('#homePrograms').innerHTML = html;
  $('#programsGrid').innerHTML = html;
  renderFooterPrograms();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-apply-course]');
  if (!b) return;
  document.dispatchEvent(new CustomEvent('apply-course', { detail: b.dataset.applyCourse }));
  if (location.hash !== '#/admissions') location.hash = '#/admissions';
  show('admissions');
  setTimeout(scrollToWizard, 80);
  toast(t('toast.courseSelected'));
});

function scrollToWizard() {
  const schoolPanel = $('#schoolAdmissionPanel');
  const dedicatedPanel = $$('[data-dedicated-panel]').find((panel) => !panel.classList.contains('hidden'));
  const card = $('#wizardCard');
  const target = schoolPanel && !schoolPanel.classList.contains('hidden')
    ? schoolPanel
    : dedicatedPanel || (card && !card.classList.contains('hidden') ? card : null);
  target?.scrollIntoView({ behavior: 'auto', block: 'start' });
}

/* ---------- slide-over drawer & Apply category picker ---------- */
let lastDrawerTrigger = null;
let lastApplyTrigger = null;
let applyOpenedFromDrawer = false;

function isDrawerOpen() { return !!$('#navDrawer') && !$('#navDrawer').classList.contains('hidden'); }
function isApplyOpen() { return !!$('#applyModal') && !$('#applyModal').classList.contains('hidden'); }

function syncBodyLock() {
  const anyOpen = isDrawerOpen() || isApplyOpen() || !$('#adminModal')?.classList.contains('hidden');
  document.body.classList.toggle('modal-open', !!anyOpen);
}

function openDrawer(trigger) {
  const drawer = $('#navDrawer');
  if (!drawer) return;
  closeApply(false);
  lastDrawerTrigger = trigger || $('#menuBtn');
  drawer.classList.remove('hidden');
  void drawer.offsetWidth; // restart slide-in transition cleanly
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  $('#menuBtn')?.setAttribute('aria-expanded', 'true');
  syncBodyLock();
  drawer.querySelector('aside button[data-close-drawer]')?.focus({ preventScroll: true });
}
function closeDrawer(restoreFocus = true) {
  const drawer = $('#navDrawer');
  if (!drawer || drawer.classList.contains('hidden')) return;
  drawer.classList.remove('open');
  drawer.classList.add('hidden');
  drawer.setAttribute('aria-hidden', 'true');
  $('#menuBtn')?.setAttribute('aria-expanded', 'false');
  syncBodyLock();
  if (restoreFocus) lastDrawerTrigger?.focus?.({ preventScroll: true });
}
function openApply(trigger) {
  const modal = $('#applyModal');
  if (!modal) return;
  applyOpenedFromDrawer = !!(trigger && trigger.closest && trigger.closest('#navDrawer'));
  closeDrawer(false);
  lastApplyTrigger = trigger || $('#navApplyBtn');
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  syncBodyLock();
  modal.querySelector('[data-apply-category]')?.focus({ preventScroll: true });
}
function closeApply(restoreFocus = true) {
  const modal = $('#applyModal');
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  syncBodyLock();
  if (restoreFocus) lastApplyTrigger?.focus?.({ preventScroll: true });
}

function backFromApply() {
  if (applyOpenedFromDrawer) {
    closeApply(false);
    openDrawer(lastDrawerTrigger || $('#menuBtn'));
  } else {
    closeApply(true);
  }
}

function chooseCategory(catId) {
  closeApply(false);
  closeDrawer(false);
  document.dispatchEvent(new CustomEvent('apply-category', { detail: catId }));
  if (location.hash !== '#/admissions') location.hash = '#/admissions';
  show('admissions');
  setTimeout(scrollToWizard, 80);
}

function focusableIn(container) {
  if (!container) return [];
  return [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.closest('[hidden]') && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden');
}
function trapFocus(e, container) {
  const f = focusableIn(container);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus({ preventScroll: true }); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus({ preventScroll: true }); }
}

function initNavigation() {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-drawer]')) { openDrawer(e.target.closest('[data-open-drawer]')); return; }
    if (e.target.closest('[data-open-apply]')) { openApply(e.target.closest('[data-open-apply]')); return; }
    const catBtn = e.target.closest('[data-apply-category]');
    if (catBtn) { chooseCategory(catBtn.dataset.applyCategory); return; }
    if (e.target.closest('[data-apply-back]')) { backFromApply(); return; }
    if (e.target.closest('[data-close-apply]')) { closeApply(true); return; }
    if (e.target.closest('[data-close-drawer]')) { closeDrawer(true); return; }
    if (e.target.closest('#navDrawer a[href^="#/"]')) closeDrawer(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (isApplyOpen()) trapFocus(e, $('#applyModal'));
      else if (isDrawerOpen()) trapFocus(e, $('#navDrawer aside'));
      return;
    }
    if (e.key !== 'Escape') return;
    if (isApplyOpen()) closeApply(true);
    else if (isDrawerOpen()) closeDrawer(true);
  });
}

/* ---------- hero slideshow (src/slides.js — ONE active slide in DOM at a time, light white wash) ---------- */
function heroCtaHTML(c) {
  if (c.openApply || c.action === 'apply') {
    return `<button type="button" class="${esc(c.cls || 'btn btn-orange !px-7 !py-3 text-[15px]')}" data-open-apply aria-haspopup="dialog" aria-controls="applyModal">${esc(c.label || 'Apply')}</button>`;
  }
  return `<a href="${esc(c.href)}" class="${esc(c.cls)}">${esc(c.label)}</a>`;
}

function renderActiveSlide(container, slide) {
  const loc = heroSlideText(slide.id);
  const locCtas = (slide.ctas || []).map((c) =>
    c.openApply ? { ...c, label: t('nav.apply') } : { ...c, label: t('nav.programs') });
  const fb = (slide.fallback || '/images/lab.webp').replace(/\.webp$/, '.jpg');
  const imgJpg = slide.image.replace(/\.webp$/, '.jpg');
  const pos = esc(slide.objectPosition || 'center 30%');
  const posM = esc(slide.objectPositionMobile || slide.objectPosition || 'center 30%');
  const vars = `--pos:${pos};--pos-m:${posM};${slide.tyMobile ? `--ty-m:${esc(slide.tyMobile)};` : ''}${slide.scaleMobile ? `--s-m:${esc(slide.scaleMobile)};` : ''}`;
  container.innerHTML = `
    <div class="slide active absolute inset-0 bg-navy" data-slide="${esc(slide.id)}" aria-hidden="false">
      <picture class="block"><source srcset="${esc(slide.image)}" type="image/webp" /><img src="${esc(imgJpg)}" data-fallback="${esc(fb)}"
           onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.src=this.dataset.fallback;}else{this.style.visibility='hidden';}"
           alt="${esc(slide.alt)}" class="hero-photo h-full w-full object-cover"
           style="${vars}"
           loading="eager" width="${slide.imgW || 1280}" height="${slide.imgH || 800}" fetchpriority="high" decoding="async" /></picture>
      <div class="hero-scrim absolute inset-0" aria-hidden="true"></div>
      <div class="absolute inset-0 flex items-end sm:items-center">
        <div class="mx-auto w-full max-w-7xl px-5 pb-14 sm:px-20 sm:pb-6">
          <div class="max-w-[440px]">
            <span class="inline-block rounded-full ${esc(slide.badgeClass || 'bg-accent')} px-3 py-1 text-[10.5px] font-bold tracking-widest text-white shadow-md sm:text-[11px]">${esc(loc.badge)}</span>
            <h1 class="hero-h1 mt-2.5 font-display text-[28px] font-extrabold leading-[1.12] text-white sm:mt-4 sm:text-4xl sm:leading-[1.08] lg:text-[42px]">${loc.title}</h1>
            <p class="hero-p mt-2 text-[13px] leading-[1.45] text-white/90 sm:mt-4 sm:text-base sm:leading-relaxed">${loc.text}</p>
            <div class="mt-4 flex flex-wrap items-center gap-3 sm:mt-7">${locCtas.map(heroCtaHTML).join('')}</div>
          </div>
        </div>
      </div>
    </div>`;
}

function initHero() {
  const wrap = $('#heroSlides');
  const dotsWrap = $('#heroDots');
  if (!wrap || !dotsWrap || !SLIDES.length) return;
  let cur = 0, timer, heroHover = false;
  dotsWrap.innerHTML = SLIDES.map((s, i) =>
    `<button type="button" aria-label="Slide ${i + 1}" data-dot="${i}" class="dot flex h-8 w-8 items-center justify-center rounded-full"><span class="block h-2.5 w-2.5 rounded-full bg-white/50"></span></button>`).join('');
  const dots = $$('#heroDots .dot');

  function go(n) {
    cur = (n + SLIDES.length) % SLIDES.length;
    // Render ONLY the active slide so headings, photos and CTA rows never overlap.
    renderActiveSlide(wrap, SLIDES[cur]);
    dots.forEach((d, i) => {
      const on = i === cur;
      d.classList.toggle('active', on);
      if (on) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    // Warm the next slide's photo in the background for instant switching.
    const next = SLIDES[(cur + 1) % SLIDES.length];
    if (next && next.image) { const pre = new Image(); pre.src = next.image; }
  }

  const hero = $('#hero');
  const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  function auto() {
    clearInterval(timer);
    if (heroHover || document.hidden || motionMq.matches) return;
    timer = setInterval(() => go(cur + 1), 3800);
  }
  $('#heroNext')?.addEventListener('click', () => { go(cur + 1); auto(); });
  $('#heroPrev')?.addEventListener('click', () => { go(cur - 1); auto(); });
  dotsWrap.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (d) { go(+d.dataset.dot); auto(); } });
  hero.addEventListener('mouseenter', () => { heroHover = true; clearInterval(timer); });
  hero.addEventListener('mouseleave', () => { heroHover = false; auto(); });
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : auto()));
  motionMq.addEventListener?.('change', () => (motionMq.matches ? clearInterval(timer) : auto()));
  let touchX = null;
  hero.addEventListener('touchstart', (e) => { clearInterval(timer); touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    const dx = touchX === null ? 0 : e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1));
    touchX = null;
    auto();
  }, { passive: true });
  onLanguageChange(() => go(cur)); // re-render active slide in new language
  go(0); auto();
}

/* ---------- contact form ---------- */
function initContact() {
  $('#contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#c_name').value.trim(), phone = $('#c_phone').value.trim(), msg = $('#c_msg').value.trim();
    [ ['#c_name', name], ['#c_phone', phone], ['#c_msg', msg] ].forEach(([id, v]) => $(id).classList.toggle('field-error', !v));
    if (!name || !phone || !msg) return toast(t('toast.contactFill'), false);
    const list = JSON.parse(localStorage.getItem('amcohsat_enquiries') || '[]');
    list.push({ name, phone, topic: $('#c_topic').value, msg, at: new Date().toISOString() });
    try { localStorage.setItem('amcohsat_enquiries', JSON.stringify(list)); } catch (_) {}
    $('#contactDone').classList.remove('hidden');
    $('#c_msg').value = '';
    toast(t('toast.enquirySent'));
  });
}

/* ---------- explicit ← Back controls ---------- */
function initBackControls() {
  const goPreviousView = () => {
    const target = isRoute(prevRoute) ? prevRoute : 'home';
    if (location.hash !== '#/' + target) location.hash = '#/' + target;
    show(target);
  };
  $('#wizardPageBack')?.addEventListener('click', goPreviousView);
  document.addEventListener('admissions-back', goPreviousView);
  $('#resultsBackBtn')?.addEventListener('click', goPreviousView);
  $('#programsBackBtn')?.addEventListener('click', goPreviousView);
  $('#contactBackBtn')?.addEventListener('click', goPreviousView);
  $('#reportBackBtn')?.addEventListener('click', () => {
    $('#reportWrap')?.classList.add('hidden');
    $('#resultForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#r_id')?.focus({ preventScroll: true });
  });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initI18n();
  $('#year').textContent = new Date().getFullYear();
  renderCourses();
  initHero();
  initWizard();
  initNavigation();
  initResults();
  initContact();
  initBackControls();
  show(currentRoute());
});
