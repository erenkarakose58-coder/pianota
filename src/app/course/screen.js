// ── Kurs ekranı ───────────────────────────────────────────────────────────
// Üstte kurs seçici, başlık ve ilerleme özeti (unvan, puan, yıldız, seri, süre);
// altında seçili kursun sayfası. Hangi kurs ve bölümün açık olduğu adresten gelir.

import { COURSES, DEFAULT_COURSE, courseById } from '../../content/courses.js';
import { prefs } from '../../core/prefs.js';
import { courseHash } from '../router.js';
import { byId, $, $$, h, esc, fmtNum } from '../dom.js';
import { renderBookMap, renderBookLevel } from './book-pages.js';
import { renderPassacaglia } from './passacaglia-list.js';

export function createCourseScreen({ progress, runner, router }) {
  const list = byId('course-list');
  const folio = $('#course-panel .folio');
  const switcher = byId('course-switch');
  let current = courseById(prefs.get('courseView')) || courseById(DEFAULT_COURSE);
  let lastHash = null;        // en son açılan kurs sayfası (#beyer/3 gibi)

  for (const c of COURSES) {
    const b = h('button', { role: 'tab', type: 'button', 'data-course': c.id, 'aria-selected': 'false' }, esc(c.label));
    b.addEventListener('click', () => router.go(courseHash(c.id)));
    switcher.appendChild(b);
  }

  /** Üst kısım: unvan mührü, puan, yıldız, seri, çalışma süresi, bu kurstaki ilerleme */
  function renderLedger() {
    const r = progress.rank();
    const st = progress.state;
    byId('rank-seal').textContent = String(r.index + 1);
    byId('rank-title').textContent = r.title;
    byId('rank-fill').style.width = `${Math.round(r.ratio * 100)}%`;
    byId('rank-next').textContent = r.next ? `${r.next.title} unvanına ${fmtNum(r.toNext)} puan` : 'En yüksek unvan — bravo!';
    byId('st-points').textContent = fmtNum(st.points);
    byId('st-stars').textContent = progress.totalStars();
    byId('st-streak').textContent = `${st.streak} gün`;
    byId('st-time').textContent = `${Math.floor(st.practiceSec / 60)} dk`;
    const ratio = current.book ? progress.bookRatio(current.book.prefix, current.book.total()) : progress.ratio();
    byId('course-pct').textContent = `%${Math.round(ratio * 100)}`;
  }

  function render(route = router.route) {
    // "Kurs" sekmesi (#kurs) en son bakılan kurs sayfasına döner
    if (route.tab === 'course' && !route.course && lastHash) { router.go(lastHash, { replace: true }); return; }
    if (route.course) current = courseById(route.course);
    prefs.set('courseView', current.id);
    const level = route.course === current.id ? route.level : null;
    lastHash = courseHash(current.id, level);

    byId('folio-over').textContent = current.over;
    byId('folio-title').textContent = current.title;
    byId('folio-sub').textContent = current.sub;
    for (const b of $$('[data-course]', switcher)) b.setAttribute('aria-selected', String(b.dataset.course === current.id));
    renderLedger();

    list.innerHTML = '';
    folio.classList.toggle('lvl-open', level != null);
    const ctx = { course: current, book: current.book, level, progress, router, runner };
    if (!current.book) renderPassacaglia(list, ctx);
    else if (level == null) renderBookMap(list, ctx);
    else renderBookLevel(list, ctx);
  }

  byId('course-continue').addEventListener('click', () => runner.continueCourse(current.id));
  byId('course-reset').addEventListener('click', () => {
    if (!window.confirm('Bütün kursların ilerlemesi ve puanın sıfırlansın mı?')) return;
    progress.reset();
    render();
  });

  return { render, get course() { return current; } };
}
