import './style.css';
import { COURSES } from './data.js';
import { esc, toast } from './print.js';
import { initWizard } from './wizard.js';
import { initResults } from './results.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- router (tab-routed SPA) ---------- */
const TITLES = {
  home: 'AMCOHSAT Kano — Amrat College of Health Sciences & Technology',
  programs: 'Programs & Courses · AMCOHSAT Kano',
  admissions: 'Online Admission Application · AMCOHSAT Kano',
  results: 'Student Result Checker · AMCOHSAT Kano',
  contact: 'Campuses & Contact · AMCOHSAT Kano',
};
function currentRoute() {
  const h = location.hash.replace('#/', '').split('?')[0];
  return TITLES[h] ? h : 'home';
}
function show(route) {
  $$('[data-view]').forEach((v) => { v.hidden = v.dataset.view !== route; });
  $$('#deskNav .nav-link, #mobileMenu a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  document.title = TITLES[route];
  $('#mobileMenu').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
window.addEventListener('hashchange', () => show(currentRoute()));

/* ---------- course cards ---------- */
function courseCard(c) {
  return `
  <article class="group flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-med/40 hover:shadow-lift">
    <div class="flex items-start justify-between gap-3">
      <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-med-light text-med transition group-hover:bg-med group-hover:text-white">${c.icon}</span>
      <span class="rounded-full bg-navy px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-white">${esc(c.tag)}</span>
    </div>
    <h3 class="mt-4 font-display text-[17px] font-bold leading-snug text-navy">${esc(c.title)}</h3>
    <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-500">${esc(c.desc)}</p>
    <dl class="mt-4 space-y-1.5 border-t border-dashed border-slate-200 pt-3.5 text-[13px]">
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-400">Duration</dt><dd class="text-right font-medium text-slate-600">${esc(c.duration)}</dd></div>
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-400">Study Mode</dt><dd class="text-right font-medium text-slate-600">${esc(c.mode)}</dd></div>
      <div class="flex justify-between gap-2"><dt class="font-semibold text-slate-400">Entry Requirement</dt><dd class="text-right font-medium text-slate-600">${esc(c.entry)}</dd></div>
    </dl>
    <button class="btn btn-green mt-5 w-full" data-apply-course="${c.id}">Select &amp; Apply →</button>
  </article>`;
}
function renderCourses() {
  const html = COURSES.map(courseCard).join('');
  $('#homePrograms').innerHTML = html;
  $('#programsGrid').innerHTML = html;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-apply-course]');
  if (!b) return;
  document.dispatchEvent(new CustomEvent('apply-course', { detail: b.dataset.applyCourse }));
  location.hash = '#/admissions';
  toast('Course selected — complete the admission form to continue.');
});

/* ---------- hero slideshow ---------- */
function initHero() {
  const slides = $$('#hero .slide');
  const dotsWrap = $('#heroDots');
  if (!slides.length) return;
  let cur = 0, timer;
  dotsWrap.innerHTML = slides.map((_, i) =>
    `<button aria-label="Slide ${i + 1}" data-dot="${i}" class="dot h-2.5 w-2.5 rounded-full bg-white/60"></button>`).join('');
  const dots = $$('#heroDots .dot');
  function go(n) {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === cur));
    dots.forEach((d, i) => d.classList.toggle('active', i === cur));
  }
  function auto() { clearInterval(timer); timer = setInterval(() => go(cur + 1), 5500); }
  $('#heroNext')?.addEventListener('click', () => { go(cur + 1); auto(); });
  $('#heroPrev')?.addEventListener('click', () => { go(cur - 1); auto(); });
  dotsWrap.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (d) { go(+d.dataset.dot); auto(); } });
  const hero = $('#hero');
  hero.addEventListener('mouseenter', () => clearInterval(timer));
  hero.addEventListener('mouseleave', auto);
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : auto()));
  go(0); auto();
}

/* ---------- contact form ---------- */
function initContact() {
  $('#contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#c_name').value.trim(), phone = $('#c_phone').value.trim(), msg = $('#c_msg').value.trim();
    [ ['#c_name', name], ['#c_phone', phone], ['#c_msg', msg] ].forEach(([id, v]) => $(id).classList.toggle('field-error', !v));
    if (!name || !phone || !msg) return toast('Please fill your name, phone number and message.', false);
    const list = JSON.parse(localStorage.getItem('amcohsat_enquiries') || '[]');
    list.push({ name, phone, topic: $('#c_topic').value, msg, at: new Date().toISOString() });
    try { localStorage.setItem('amcohsat_enquiries', JSON.stringify(list)); } catch (_) {}
    $('#contactDone').classList.remove('hidden');
    $('#c_msg').value = '';
    toast('Enquiry sent. We will call you back shortly.');
  });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('#year').textContent = new Date().getFullYear();
  $('#menuBtn').addEventListener('click', () => $('#mobileMenu').classList.toggle('hidden'));
  renderCourses();
  initHero();
  initWizard();
  initResults();
  initContact();
  show(currentRoute());
});
