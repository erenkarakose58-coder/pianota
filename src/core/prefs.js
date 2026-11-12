// ── Bu tarayıcıda hatırlanan küçük tercihler ──────────────────────────────
// localStorage yalnız kolaylıktır: kapalıysa (gizli pencere, engelli depolama)
// uygulama varsayılanlarla çalışmaya devam eder.

export const prefs = {
  /** @returns {string|null} */
  get(key, fallback = null) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* depolama kapalı */ }
  },
  /** Aç/kapa tercihi ("1" / "0") */
  flag(key, fallback = false) {
    const v = this.get(key);
    return v == null ? fallback : v === '1';
  },
  setFlag(key, on) { this.set(key, on ? '1' : '0'); },
};
