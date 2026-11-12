// ── Küçük DOM yardımcıları ────────────────────────────────────────────────

/** Kimlikle öğe (yoksa geliştirirken hemen belli olsun diye hata verir) */
export function byId(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} bulunamadı`);
  return el;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Metni HTML içine güvenle koy */
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Öğe oluştur: h('button', { class: 'chip', type: 'button' }, 'içerik HTML') */
export function h(tag, attrs = {}, html = '') {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    el.setAttribute(k, v === true ? '' : v);
  }
  if (html) el.innerHTML = html;
  return el;
}

/** Türkçe sayı biçimi: 1.250 */
export const fmtNum = (n) => n.toLocaleString('tr-TR');

/** Saniye → "1:05" */
export const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
