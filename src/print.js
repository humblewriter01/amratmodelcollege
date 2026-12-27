import { t } from './i18n.js';

/* Print a self-contained document (application slip / report sheet) */
export function printHTML(html) {
  const root = document.getElementById('printRoot');
  root.innerHTML = html;
  requestAnimationFrame(() => window.print());
}

export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* A transparent, print-safe signature used by digital and printable forms. */
export function signatureImageHTML(className = '', alt = 'Amrat College signature') {
  const extraClass = className ? ` ${esc(className)}` : '';
  return `<picture class="signature-picture${extraClass}"><source srcset="/amrat-signature.webp" type="image/webp" /><img src="/amrat-signature.png" alt="${esc(alt)}" width="747" height="439" decoding="async" class="signature-image" onerror="if(!this.dataset.triedFb){this.dataset.triedFb='1';this.closest('picture')?.querySelector('source')?.remove();this.src='/amrat-signature.png';}else{this.style.visibility='hidden';}" /></picture>`;
}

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

/* ---------- Share / Save as PDF via the Web Share API (no backend) ---------- */

const PDF_PAGE_W = 595.28; // A4 portrait, points
const PDF_PAGE_H = 841.89;
const PDF_MARGIN = 36;

export const pdfFilename = (base) => `${String(base || 'amrat-college-document').replace(/[^A-Za-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '') || 'amrat-college-document'}.pdf`;

function collectPageCss() {
  const chunks = [];
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule.type === CSSRule.MEDIA_RULE) {
        const media = rule.conditionText || rule.media?.mediaText || '';
        if (!/print/i.test(media)) walk(rule.cssRules);
        continue;
      }
      if (rule.type === CSSRule.STYLE_RULE) {
        const text = rule.cssText;
        // External asset references cannot load inside an SVG image; data: URIs can.
        if (/url\(/.test(text) && !/url\(["']?data:/.test(text)) continue;
        chunks.push(text);
      }
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch (_) { /* cross-origin sheet: skip */ }
  }
  return chunks.join('\n');
}

function waitForImages(root) {
  return Promise.all([...root.querySelectorAll('img')].map((img) => (
    img.complete && img.naturalWidth
      ? null
      : new Promise((resolve) => {
          const done = () => resolve(null);
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 1800);
        })
  )));
}

async function inlineImages(root) {
  const nodes = [...root.querySelectorAll('img, source')];
  await Promise.all(nodes.map(async (el) => {
    const raw = el.getAttribute('srcset') || el.getAttribute('src') || '';
    const url = raw.trim().split(',')[0].trim().split(/\s+/)[0];
    if (!url || url.startsWith('data:')) return;
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
      let res;
      try { res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined); }
      finally { if (timer) clearTimeout(timer); }
      if (!res.ok) return;
      const blob = await res.blob();
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
      if (el.tagName === 'SOURCE') el.setAttribute('srcset', dataUrl);
      else { el.setAttribute('src', dataUrl); el.removeAttribute('srcset'); }
    } catch (_) { /* keep original reference */ }
  }));
}

async function renderHtmlToJpeg(html) {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;visibility:hidden;pointer-events:none';
  host.innerHTML = html;
  document.body.appendChild(host);
  try {
    await waitForImages(host);
    try { await document.fonts?.ready; } catch (_) {}
    const node = host.firstElementChild;
    const width = Math.max(1, Math.ceil(node.getBoundingClientRect().width) || 794);
    const height = Math.max(1, Math.ceil(node.getBoundingClientRect().height) || node.scrollHeight || 1123);
    const clone = node.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    clone.style.width = `${width}px`;
    clone.style.height = `${height}px`;
    clone.style.margin = '0';
    await inlineImages(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="${width}" height="${height}"><style>${collectPageCss().replace(/]]>/g, '')}</style>${new XMLSerializer().serializeToString(clone)}</foreignObject></svg>`;
    // A data: URL (unlike a blob: URL) keeps foreignObject SVG images
    // origin-clean in Chromium, so the canvas can be exported to JPEG.
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = svgUrl;
      });
      const scale = Math.min(794 / width, 1123 / height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try { window.__amratPdfPreview = canvas.toDataURL('image/png'); } catch (_) {}
      return canvas.toDataURL('image/jpeg', 0.88);
    }
  } finally {
    host.remove();
  }
}

function jpegDims(jpeg) {
  for (let i = 2; i < jpeg.length - 9; i += 1) {
    if (jpeg[i] === 0xff && jpeg[i + 1] >= 0xc0 && jpeg[i + 1] <= 0xcf && jpeg[i + 1] !== 0xc8) {
      return { w: (jpeg[i + 7] << 8) | jpeg[i + 8], h: (jpeg[i + 5] << 8) | jpeg[i + 6] };
    }
  }
  return { w: 794, h: 1123 };
}

function concatBytes(parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of parts) { out.set(part, pos); pos += part.length; }
  return out;
}

function jpegToPdfBlob(dataUrl) {
  const binary = atob(dataUrl.split(',')[1]);
  const jpeg = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) jpeg[i] = binary.charCodeAt(i);
  const { w: imgW, h: imgH } = jpegDims(jpeg);
  const boxW = PDF_PAGE_W - PDF_MARGIN * 2;
  const boxH = PDF_PAGE_H - PDF_MARGIN * 2;
  const aspect = imgW / imgH;
  const drawW = boxW / boxH > aspect ? boxH * aspect : boxW;
  const drawH = drawW / aspect;
  const drawX = PDF_MARGIN + (boxW - drawW) / 2;
  const drawY = PDF_MARGIN + (boxH - drawH) / 2;
  const enc = new TextEncoder();
  const content = enc.encode(`q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im1 Do\nQ\n`);
  const objects = {
    1: enc.encode('<< /Type /Catalog /Pages 2 0 R >>'),
    2: enc.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    3: enc.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_PAGE_W} ${PDF_PAGE_H}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`),
    4: concatBytes([
      enc.encode(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),
      jpeg,
      enc.encode('\nendstream'),
    ]),
    5: concatBytes([enc.encode(`<< /Length ${content.length} >>\nstream\n`), content, enc.encode('\nendstream')]),
  };
  const parts = [concatBytes([enc.encode('%PDF-1.4\n%'), new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a])])];
  let pos = parts[0].length;
  const offsets = [0];
  for (let i = 1; i <= 5; i += 1) {
    offsets[i] = pos;
    const head = enc.encode(`${i} 0 obj\n`);
    const tail = enc.encode('\nendobj\n');
    parts.push(head, objects[i], tail);
    pos += head.length + objects[i].length + tail.length;
  }
  const xrefPos = pos;
  let xref = `xref\n0 6\n0000000000 65535 f \n`;
  for (let i = 1; i <= 5; i += 1) xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  parts.push(enc.encode(xref));
  return new Blob([concatBytes(parts)], { type: 'application/pdf' });
}

/**
 * Share a PDF file through the native share sheet (Drive, WhatsApp, …) when
 * the browser supports file sharing; otherwise download the file. User
 * cancellation (AbortError) is ignored silently — no fallback, no error.
 * Any other failure (canShare false/throwing, share() rejecting with
 * NotAllowedError after the tap gesture expires, TypeError in in-app
 * browsers, …) falls through to a reliable direct download.
 * Returns 'shared' | 'cancelled' | 'downloaded'.
 */
export async function sharePdfFile(file, title = 'Amrat College document') {
  let canShareFiles = false;
  try {
    canShareFiles = typeof navigator !== 'undefined'
      && typeof navigator.canShare === 'function'
      && !!navigator.canShare({ files: [file] });
  } catch (_) {
    canShareFiles = false; // e.g. browsers that throw TypeError for { files }
  }
  if (canShareFiles && typeof navigator.share === 'function') {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // Gesture lost / in-app browser / unsupported payload: download instead.
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

/* Immediate tap feedback: swap the button to a localized “Preparing…”
   label and disable it while the PDF renders/shares, then restore it.
   Called synchronously at the top of shareDocument so the state is
   visible before any await eats into the user-gesture window. */
function setShareLoading(button, loading) {
  if (!button) return;
  if (loading) {
    if (button.dataset.shareBusy === '1') return;
    button.dataset.shareBusy = '1';
    button.dataset.shareLabel = button.textContent;
    button.disabled = true;
    button.textContent = t('common.sharePreparing');
  } else {
    button.disabled = false;
    if (button.dataset.shareLabel != null) button.textContent = button.dataset.shareLabel;
    delete button.dataset.shareBusy;
    delete button.dataset.shareLabel;
  }
}

/* Render printable HTML to a one-page A4 PDF, then share/download it.
   On rendering failure, tell the user (localized toast) and fall back to
   the print dialog instead of failing quietly. */
export async function shareDocument(html, { title = 'Amrat College document', filename = 'amrat-college-document.pdf', downloadedMessage = '', button = null } = {}) {
  if (button && button.dataset.shareBusy === '1') return 'busy';
  setShareLoading(button, true);
  try {
    const jpeg = await renderHtmlToJpeg(html);
    const blob = jpegToPdfBlob(jpeg);
    const file = new File([blob], filename, { type: 'application/pdf' });
    const result = await sharePdfFile(file, title);
    if (result === 'downloaded') toast(downloadedMessage || t('common.shareDownloaded'));
    return result;
  } catch (err) {
    console.warn('shareDocument: PDF rendering failed, falling back to print', err);
    toast(t('common.shareFailed'), false);
    printHTML(html);
    return 'print';
  } finally {
    setShareLoading(button, false);
  }
}

/* Wire a button to shareDocument(rendered HTML). Idempotent: rebinding
   (report re-lookup, repeated submits) replaces the previous handler
   instead of stacking listeners that would fire multiple shares. */
export function bindShareButton(button, getHTML, title, filename, downloadedMessage = '') {
  if (!button) return;
  if (button._shareClickHandler) button.removeEventListener('click', button._shareClickHandler);
  const handler = async () => {
    await shareDocument(getHTML(), { title, filename, downloadedMessage, button });
  };
  button._shareClickHandler = handler;
  button.addEventListener('click', handler);
}
