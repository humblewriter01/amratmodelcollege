/* Previous-school certificate attachments for the admission forms.
 *
 * Restoration note (git history): this feature existed in the Google
 * Sheets/Drive era (commit e7fa010) — sheet-sync.js read each file as
 * base64 (readFilesAsAttachments, 5 files / 5 MB max), the forms kept a
 * `certificates` array, drafts/accounts stored metadata only
 * (attachmentMetadata), and slips/Admin showed Drive links. It was removed
 * with the backend in 9993adc. This module restores the same structure
 * (same input/list ids, same caps) for the current local-only site:
 * images are downscaled like passport photos and kept as data URLs on this
 * device (so slip/Admin thumbnails work offline and canvas stays untainted),
 * while PDFs keep metadata only (filename/size) — a PDF cannot be previewed
 * in a slip, so its filename + a note are shown instead. */
import { esc } from './print.js';
import { t } from './i18n.js';

export const CERT_MAX_FILES = 5;
export const CERT_MAX_BYTES = 5 * 1024 * 1024;
const CERT_MAX_DIM = 1000;
const CERT_MAX_DATAURL = 1200000;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_EXTS = /\.(jpe?g|png|webp)$/i;
const PDF_EXT = /\.pdf$/i;

export function formatCertSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function certFileKind(file) {
  const type = String(file?.type || '').toLowerCase();
  const name = String(file?.name || '');
  if (type === 'application/pdf' || PDF_EXT.test(name)) return 'pdf';
  if (IMAGE_TYPES.includes(type) || IMAGE_EXTS.test(name)) return 'image';
  return null;
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, CERT_MAX_DIM / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('canvas unavailable');
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('could not read image'));
    };
    img.src = url;
  });
}

/* Read picked files into stored attachment items. Never throws: problems are
 * reported per file in `rejected` ({name, reason: 'type'|'size'|'data'|'read'})
 * and `tooMany` when more files were picked than fit under the cap. */
export async function collectCertificateAttachments(fileList, existingCount = 0) {
  const files = [...(fileList || [])];
  const slots = Math.max(0, CERT_MAX_FILES - (Number(existingCount) || 0));
  const tooMany = files.length > slots;
  const items = [];
  const rejected = [];
  for (const file of files.slice(0, slots)) {
    const kind = certFileKind(file);
    if (!kind) { rejected.push({ name: file.name, reason: 'type' }); continue; }
    if ((file.size || 0) > CERT_MAX_BYTES) { rejected.push({ name: file.name, reason: 'size' }); continue; }
    if (kind === 'pdf') {
      items.push({ name: file.name || 'certificate.pdf', mimeType: 'application/pdf', size: file.size || 0, kind: 'pdf' });
      continue;
    }
    try {
      const dataUrl = await readImageAsDataUrl(file);
      if (!dataUrl || dataUrl.length > CERT_MAX_DATAURL) { rejected.push({ name: file.name, reason: 'data' }); continue; }
      items.push({ name: file.name || 'certificate.jpg', mimeType: file.type || 'image/jpeg', size: file.size || 0, kind: 'image', dataUrl });
    } catch (_) {
      rejected.push({ name: file.name, reason: 'read' });
    }
  }
  return { items, rejected, tooMany };
}

/* Storage-safe copy: images keep their (downscaled) dataUrl so drafts,
 * slips and Admin keep working offline; PDFs and legacy metadata-only
 * items keep filename/size only. Mirrors the historical attachmentMetadata. */
export function storedCertificates(list = []) {
  return (Array.isArray(list) ? list : []).slice(0, CERT_MAX_FILES).map((item) => {
    const name = String(item?.name || 'certificate').slice(0, 180);
    const mimeType = String(item?.mimeType || item?.type || '');
    const dataUrl = typeof item?.dataUrl === 'string' && item.dataUrl.startsWith('data:image/')
      ? item.dataUrl : '';
    let kind;
    if (item?.kind === 'pdf' || mimeType === 'application/pdf' || PDF_EXT.test(name)) kind = 'pdf';
    else if (kind === 'image' || dataUrl) kind = 'image';
    else kind = 'file';
    if (kind === 'image' && (!dataUrl || dataUrl.length > CERT_MAX_DATAURL)) kind = 'file';
    const stored = {
      name,
      mimeType: mimeType || (kind === 'pdf' ? 'application/pdf' : kind === 'image' ? 'image/jpeg' : ''),
      size: Number(item?.size) || 0,
      kind,
    };
    if (kind === 'image') stored.dataUrl = dataUrl;
    return stored;
  });
}

function certItemIsImage(item) {
  return item?.kind === 'image' && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:image/');
}

/* Form list markup (thumbnail or 📎, filename, size, Remove button). The
 * caller wires clicks on [data-cert-remove] with the item index. */
export function certListHTML(list = []) {
  return (Array.isArray(list) ? list : []).map((item, index) => `
    <li class="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm">
      ${certItemIsImage(item)
        ? `<img src="${esc(item.dataUrl)}" alt="" class="h-10 w-12 shrink-0 rounded object-cover ring-1 ring-slate-200" />`
        : '<span aria-hidden="true" class="shrink-0 text-base">📎</span>'}
      <span class="min-w-0 flex-1">
        <span class="block truncate font-medium text-navy">${esc(item?.name || 'certificate')}</span>
        <span class="block text-xs text-slate-500">${esc(formatCertSize(item?.size))}${item?.kind === 'pdf' ? ' · PDF' : ''}</span>
      </span>
      <button type="button" data-cert-remove="${index}" class="shrink-0 rounded-md px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50" aria-label="${esc(t('cert.remove'))} ${esc(item?.name || 'certificate')}">${esc(t('cert.remove'))}</button>
    </li>`).join('');
}

/* Submitted-slip block: image thumbnails with filename captions, PDF
 * filename chips + note. Returns '' when nothing is attached. */
export function certSlipHTML(app) {
  const items = storedCertificates(app?.certificates || []);
  if (!items.length) return '';
  const parts = items.map((item) => certItemIsImage(item)
    ? `<figure style="margin:0;text-align:center"><img src="${esc(item.dataUrl)}" alt="" style="height:92px;width:auto;max-width:150px;object-fit:contain;border:1px solid #ccc" /><figcaption style="font-size:10px;color:#555;max-width:150px;overflow-wrap:anywhere">${esc(item.name)}</figcaption></figure>`
    : `<div style="font-size:12px;border:1px solid #ccc;padding:8px 10px;overflow-wrap:anywhere">📎 ${esc(item.name)} <span style="color:#666">(${esc(formatCertSize(item.size))}${item.kind === 'pdf' ? ' · PDF' : ''})</span></div>`);
  const pdfNote = items.some((item) => item.kind === 'pdf')
    ? `<p style="font-size:11px;color:#666;margin:8px 0 0">${esc(t('cert.pdfNote'))}</p>` : '';
  return `<div style="margin-top:14px;border-top:1px solid #999;padding-top:10px">
    <div style="font-family:Arial;font-weight:900;font-size:13px;color:#0D8A43">${esc(t('cert.slipHeading'))}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;margin-top:8px">${parts.join('')}</div>
    ${pdfNote}
  </div>`;
}

/* Compact Admin View line: thumbnails for images, filename chips for PDFs. */
export function certAdminHTML(app) {
  const items = storedCertificates(app?.certificates || []);
  if (!items.length) return '';
  const parts = items.map((item) => certItemIsImage(item)
    ? `<img src="${esc(item.dataUrl)}" alt="" loading="lazy" decoding="async" class="h-9 w-11 rounded object-cover ring-1 ring-slate-200" title="${esc(item.name)}" />`
    : `<span class="rounded bg-slate-100 px-1.5 py-0.5" title="${esc(item.name)}">📎 ${esc(item.name)}</span>`);
  return `<div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600"><span class="font-bold text-slate-500">${esc(t('cert.slipHeading'))}:</span>${parts.join('')}</div>`;
}
