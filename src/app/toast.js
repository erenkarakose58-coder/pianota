// ── Kısa bildirim (puan, unvan) — sahnenin üstünde birkaç saniye görünür ──

export function createToast(el) {
  let timer = null;
  /** @param {string} html güvenilir içerik (uygulamanın kendi metni) */
  return function toast(html, ms = 3200) {
    el.innerHTML = html;
    el.classList.remove('hidden');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.add('hidden'), ms);
  };
}
