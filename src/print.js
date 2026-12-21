/* Print a self-contained document (application slip / report sheet) */
export function printHTML(html) {
  const root = document.getElementById('printRoot');
  root.innerHTML = html;
  requestAnimationFrame(() => window.print());
}

export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(msg, ok = true) {
  const t = document.getElementById('toast');
  t.className =
    'fixed bottom-5 left-1/2 z-[120] -translate-x-1/2 translate-y-24 rounded-xl px-5 py-3.5 text-sm font-semibold text-white shadow-lift opacity-0 transition-all duration-300 ' +
    (ok ? 'bg-med' : 'bg-red-600');
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.remove('translate-y-24', 'opacity-0'));
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.add('translate-y-24', 'opacity-0'), 3800);
}
