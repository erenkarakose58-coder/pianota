// ── Küçük olay yayıcı ─────────────────────────────────────────────────────
// Çalma oturumu ve yönlendirici durum değişikliklerini bununla duyurur; arayüz
// parçaları birbirini tanımadan aynı olayı dinler.

export function emitter() {
  const map = new Map();
  return {
    /** Dinle; dönen işlev aboneliği kaldırır */
    on(type, fn) {
      if (!map.has(type)) map.set(type, new Set());
      map.get(type).add(fn);
      return () => map.get(type)?.delete(fn);
    },
    emit(type, ...args) {
      for (const fn of map.get(type) || []) fn(...args);
    },
  };
}
