// ── Kabuk: üst menü ve ekran geçişleri ────────────────────────────────────
// Yönlendiricinin söylediği ekranı açar, menüde yerini işaretler. Sahne iki
// sekmeye hizmet eder (Şov ve Karakter 3D); sahneden çıkınca çalma duraklar.

import { byId, $$ } from './dom.js';

const PANEL_OF_TAB = { show: 'stage-panel', three: 'stage-panel', course: 'course-panel', free: 'free-panel', lessons: 'lessons-panel' };
const TITLE_OF_TAB = { show: 'Şov', three: 'Karakter 3D', course: 'Kurs', free: 'Serbest Çal', lessons: 'Dersler' };

/**
 * @param {{router:object, stage:object, session:object, screens:Object<string,{render:(route:object)=>void}>}} o
 *   screens: sekme → ekran; ekran açılırken `render(route)` çağrılır
 */
export function createShell({ router, stage, session, screens }) {
  const panels = [...new Set(Object.values(PANEL_OF_TAB))].map(byId);
  let lastKey = null;

  router.on('change', (route) => {
    const { tab } = route;
    for (const link of $$('.tab[data-tab]')) {
      const on = link.dataset.tab === tab;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    }
    const target = PANEL_OF_TAB[tab];
    for (const p of panels) p.classList.toggle('hidden', p.id !== target);
    document.body.dataset.tab = tab;
    document.title = `${TITLE_OF_TAB[tab]} — Pianota`;

    const onStage = target === 'stage-panel';
    if (onStage) stage.setView(tab);
    else { session.pause(); stage.setFull(false); }
    screens[tab]?.render(route);

    // Yeni ekran baştan görünsün (aynı ekranın yeniden çizimi kaydırmayı bozmasın)
    const key = `${tab}:${route.course || ''}:${route.level || ''}`;
    if (key !== lastKey) window.scrollTo(0, 0);
    lastKey = key;
  });
}
