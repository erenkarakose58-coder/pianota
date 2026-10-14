// ── Pianota — ana uygulama ────────────────────────────────────────────
import { audio } from './audio.js';
import { noteLabel } from './tuning.js';
import { Keyboard } from './keyboard.js';
import { Staff } from './staff.js';
import { Player } from './player.js';
import { SONGS, resolveNote } from './songs.js';
import { ThreeView } from './three-view.js';
import { ShowView } from './show/show-view.js';
import { SheetMusic } from './sheet.js';
import { scoreTileDataUrl } from './art-score.js';
import { SECTIONS, LEVELS, FINAL_LEVELS, INTRO, CourseProgress, levelSong, finalSong, roman } from './course.js';
import { BEYER_LEVELS, STAGE_TITLES, isReady, beyerKey, beyerSong, beyerOrder, beyerTotal } from './beyer/course.js';

// Listede olmayan (kurs) şarkıları: id → şarkı. Başlangıçta selectSong'dan önce tanımlı olmalı.
const extraSongs = new Map();

// ── Bileşenler ──
const noteName = document.getElementById('note-name');
const staff = new Staff(document.getElementById('staff-container'));
const threeView = new ThreeView(document.getElementById('three-container'));
// ShowView şarkı saatini Player'dan okur; player aşağıda tanımlı, o yüzden geç bağlanır
const show = new ShowView(document.getElementById('show-container'), {
  songBeat: () => player.songBeat(),
  beatSec: () => player.beatSec(),
  isPlaying: () => player.playing,
});
const sheet = new SheetMusic(document.getElementById('sheet-panel'), {
  songBeat: () => player.songBeat(),
}, (measure) => player.seekMeasure(measure));

/**
 * Çalınan adımı tüm panellerde göster.
 * @param {ReturnType<typeof resolveNote>} ev
 * @param {number} beatSec bir vuruşun saniyesi
 */
function showEvent(ev, beatSec = 0.5) {
  if (!ev) return;
  const names = [...new Set(ev.notes.map((n) => n.midi))].sort((a, b) => a - b).map(noteLabel);
  noteName.textContent = names.length > 3 ? `${names[0]}…${names[names.length - 1]}` : names.join(' ');
  staff.show(ev);
  keyboard.highlight(ev);
  threeView.show(ev, beatSec);
}

const keyboard = new Keyboard(
  document.getElementById('keyboard-container'),
  (midi) => {
    audio.ensureContext();
    audio.play(midi, audio.now(), 0.85, 0.6);
    const ev = resolveNote({ r: [midi], d: 1 });
    showEvent(ev, 0.6);
    show.flash(ev, 0.6);
  }
);

// ── Çalar ──
const player = new Player({
  onNote: (ev, measure, beatSec) => showEvent(ev, beatSec),
  onProgress: () => {},   // ilerleme her karede tickUI'da çizilir
  onEnd: () => {
    document.getElementById('btn-play').textContent = '▶ Çal';
    setShowPlaying(false);
    keyboard.clearHighlight();
    threeView.clearHighlight();
  },
});

// ── Sekmeler ──
// Şov: yalnızca düşen notalar. Diğer sekmelerde porte + 2D klavye görünür.
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('show-panel').classList.toggle('hidden', tab !== 'show');
    document.getElementById('note-panel').classList.toggle('hidden', tab === 'show' || tab === 'course');
    document.getElementById('keyboard-container').classList.toggle('hidden', tab === 'show' || tab === 'course');
    document.getElementById('course-panel').classList.toggle('hidden', tab !== 'course');
    if (tab === 'course') renderCourse();
    document.getElementById('lessons-panel').classList.toggle('hidden', tab !== 'lessons');
    document.getElementById('three-panel').classList.toggle('hidden', tab !== 'three');
    if (tab === 'show') show.init();
    if (tab === 'three') {
      threeView.init();
      setTimeout(() => threeView._resize(), 50);
    }
  });
});

// ── 3D kamera ön ayarları ──
document.querySelectorAll('.view-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    threeView.setView(btn.dataset.view);
  });
});

// ── Ders listesi ──
const lessonList = document.getElementById('lesson-list');
const playerControls = document.getElementById('player-controls');
const songTitle = document.getElementById('player-song-title');
let currentLevel = 'acemi';
let selectedSong = null;

function renderLessons() {
  lessonList.innerHTML = '';
  SONGS.filter((s) => s.level === currentLevel).forEach((song) => {
    const item = document.createElement('div');
    item.className = 'lesson-item' + (selectedSong?.id === song.id ? ' selected' : '');
    item.innerHTML = `
      <span class="bpm-tag">♩ = ${song.bpm}</span>
      <h3>${song.title}</h3>
      <p>${song.desc}</p>`;
    item.addEventListener('click', () => selectSong(song));
    lessonList.appendChild(item);
  });
}

function selectSong(song) {
  selectedSong = song;
  player.load(song);
  show.setSong(song);
  sheet.setSong(song);
  if (![...showSelect.options].some((o) => o.value === song.id)) {
    let grp = showSelect.querySelector('optgroup[data-course]');
    if (!grp) { grp = document.createElement('optgroup'); grp.label = 'Kurs'; grp.dataset.course = '1'; showSelect.prepend(grp); }
    grp.innerHTML = '';
    const opt = document.createElement('option'); opt.value = song.id; opt.textContent = song.title; grp.appendChild(opt);
  }
  showSelect.value = song.id;
  extraSongs.set(song.id, song);
  setShowPlaying(false);
  songTitle.textContent = `${song.title} — ♩ = ${song.bpm}`;
  playerControls.classList.remove('hidden');
  document.getElementById('btn-play').textContent = '▶ Çal';
  populateMeasureSelects();
  renderLessons();
}

// ── Ölçü aralığı seçimi ("1-8 ölçüleri" gibi çalışma) ──
const selStart = document.getElementById('measure-start');
const selEnd = document.getElementById('measure-end');
const measureInfo = document.getElementById('measure-info');

function populateMeasureSelects() {
  const count = player.measureCount;
  for (const sel of [selStart, selEnd]) {
    sel.innerHTML = '';
    for (let i = 1; i <= count; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = `${i}. ölçü`;
      sel.appendChild(opt);
    }
  }
  selStart.value = 1;
  selEnd.value = count;
  updateMeasureInfo();
}

function applyRange() {
  let a = parseInt(selStart.value), b = parseInt(selEnd.value);
  if (a > b) { [a, b] = [b, a]; selStart.value = a; selEnd.value = b; }
  const wasPlaying = player.playing;
  player.pause();
  player.setRange(a, b);
  updateMeasureInfo();
  if (wasPlaying) player.play();
  else document.getElementById('btn-play').textContent = '▶ Çal';
}

function updateMeasureInfo() {
  measureInfo.textContent = `(${player.rangeStart}–${player.rangeEnd} ölçüleri / toplam ${player.measureCount})`;
}

selStart.addEventListener('change', applyRange);
selEnd.addEventListener('change', applyRange);

document.querySelectorAll('.level-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.level-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentLevel = btn.dataset.level;
    renderLessons();
  });
});

// ── Çalar kontrolleri ──
const btnPlay = document.getElementById('btn-play');
function togglePlay() {
  if (!selectedSong) return;
  if (player.playing) {
    player.pause();
    btnPlay.textContent = '▶ Devam';
    setShowPlaying(false);
  } else {
    audio.ensureContext();
    player.play();
    btnPlay.textContent = '⏸ Duraklat';
    setShowPlaying(true);
  }
}
btnPlay.addEventListener('click', togglePlay);

function stopAll() {
  player.stop();
  setShowPlaying(false);
  btnPlay.textContent = '▶ Çal';
  keyboard.clearHighlight();
  threeView.clearHighlight();
  noteName.textContent = '—';
  staff.clear();
}
document.getElementById('btn-stop').addEventListener('click', stopAll);

document.getElementById('chk-loop').addEventListener('change', (e) => {
  player.loop = e.target.checked;
});

const speedSlider = document.getElementById('speed-slider');
/** Hızı ayarla ve iki paneldeki tüm hız kontrollerini eşitle */
function setSpeed(v) {
  v = Math.min(1.5, Math.max(0.25, Math.round(v * 100) / 100));
  player.setSpeed(v);
  speedSlider.value = v;
  document.getElementById('show-speed').value = v;
  document.getElementById('speed-value').textContent = `${v.toFixed(2)}×`;
  document.getElementById('show-speed-value').textContent = `${v.toFixed(2)}×`;
  document.querySelectorAll('.chip[data-speed]').forEach((c) =>
    c.classList.toggle('active', Math.abs(parseFloat(c.dataset.speed) - v) < 1e-6));
}
speedSlider.addEventListener('input', () => setSpeed(parseFloat(speedSlider.value)));

renderLessons();

// ── Şov kontrol çubuğu ──
const showSelect = document.getElementById('show-song');
const showPlay = document.getElementById('show-play');
const LEVEL_NAME = { acemi: 'Acemi', orta: 'Orta', pro: 'Profesyonel' };
for (const level of ['acemi', 'orta', 'pro']) {
  const group = document.createElement('optgroup');
  group.label = LEVEL_NAME[level];
  for (const song of SONGS.filter((x) => x.level === level)) {
    const opt = document.createElement('option');
    opt.value = song.id;
    opt.textContent = song.title;
    group.appendChild(opt);
  }
  showSelect.appendChild(group);
}
function setShowPlaying(on) {
  showPlay.classList.toggle('playing', on);
  showPlay.setAttribute('aria-label', on ? 'Duraklat' : 'Çal');
}
showSelect.addEventListener('change', () => {
  const song = SONGS.find((x) => x.id === showSelect.value) || extraSongs.get(showSelect.value);
  if (song) { stopAll(); selectSong(song); }
});
showPlay.addEventListener('click', togglePlay);
document.getElementById('show-stop').addEventListener('click', stopAll);
document.getElementById('show-speed').addEventListener('input', (e) => setSpeed(parseFloat(e.target.value)));
document.querySelectorAll('.chip[data-speed]').forEach((c) =>
  c.addEventListener('click', () => setSpeed(parseFloat(c.dataset.speed))));

// ── Sarma: ölçü geri/ileri, sürüklenebilir ilerleme çubuğu ──
document.getElementById('show-back').addEventListener('click', () => player.stepMeasure(-1));
document.getElementById('show-fwd').addEventListener('click', () => player.stepMeasure(1));
const progressEl = document.getElementById('show-progress');
function seekFromPointer(e) {
  const r = progressEl.getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  player.seek(player.rangeStartBeat + f * player.rangeBeats);
}
progressEl.addEventListener('pointerdown', (e) => {
  if (!selectedSong) return;
  progressEl.setPointerCapture(e.pointerId);
  seekFromPointer(e);
  const move = (ev) => seekFromPointer(ev);
  const up = () => { progressEl.removeEventListener('pointermove', move); progressEl.removeEventListener('pointerup', up); };
  progressEl.addEventListener('pointermove', move);
  progressEl.addEventListener('pointerup', up);
});
progressEl.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); player.stepMeasure(e.key === 'ArrowLeft' ? -1 : 1); }
});

// İlerleme çubuğu ve süre her karede şarkı saatinden güncellenir
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
(function tickUI() {
  requestAnimationFrame(tickUI);
  if (!selectedSong) return;
  const p = player.progress();
  const pct = `${(p * 100).toFixed(2)}%`;
  document.getElementById('show-progress-bar').style.width = pct;
  document.getElementById('progress-bar').style.width = pct;
  progressEl.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  const bs = 60 / selectedSong.bpm;   // süre 1× hızda gösterilir
  document.getElementById('show-time').textContent = `${fmt(p * player.rangeBeats * bs)} / ${fmt(player.rangeBeats * bs)}`;
})();
const sheetBtn = document.getElementById('show-sheet');
sheetBtn.addEventListener('click', () => {
  const panel = document.getElementById('sheet-panel');
  const visible = panel.classList.toggle('hidden') === false;
  sheetBtn.classList.toggle('active', visible);
  sheetBtn.setAttribute('aria-pressed', String(visible));
  sheetBtn.setAttribute('aria-label', visible ? 'Nota kâğıdını gizle' : 'Nota kâğıdını göster');
});
// Görünüm: düz (varsayılan) ↔ gerçekçi piyano; seçim bu tarayıcıda hatırlanır
const realBtn = document.getElementById('show-real');
function applyReal(on) {
  show.setRealistic(on);
  realBtn.classList.toggle('active', on);
  realBtn.setAttribute('aria-pressed', String(on));
  try { localStorage.setItem('showRealistic', on ? '1' : '0'); } catch { /* depolama kapalı */ }
}
let realOn = false;
try { realOn = localStorage.getItem('showRealistic') === '1'; } catch { /* depolama kapalı */ }
applyReal(realOn);
realBtn.addEventListener('click', () => applyReal(!show.realistic));
document.getElementById('show-full').addEventListener('click', () => {
  const panel = document.getElementById('show-panel');
  if (document.fullscreenElement) document.exitFullscreen();
  else panel.requestFullscreen?.();
});
// Klavye: Boşluk çal/duraklat · ← → ölçü geri/ileri · − + hız · Home başa
document.addEventListener('keydown', (e) => {
  if (document.getElementById('show-panel').classList.contains('hidden')) return;
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  const k = e.key;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (k === 'ArrowLeft') { e.preventDefault(); player.stepMeasure(-1); }
  else if (k === 'ArrowRight') { e.preventDefault(); player.stepMeasure(1); }
  else if (k === '-' || k === '_') setSpeed(player.speed - 0.05);
  else if (k === '+' || k === '=') setSpeed(player.speed + 0.05);
  else if (k === 'Home') { e.preventDefault(); player.seek(player.rangeStartBeat); }
});
// Piyano kayıtlarını hemen yüklemeye başla; ses ilk tıklamada açılır
const loadingEl = document.getElementById('show-loading');
audio.onProgress = (n, total) => {
  loadingEl.textContent = `Piyano sesleri yükleniyor %${Math.round((n / total) * 100)}`;
  if (n >= total) loadingEl.classList.add('done');
};
audio.preload();

selectSong(SONGS.find((x) => x.id === 'passacaglia') || SONGS[0]);
show.init();

// ── Passacaglia kursu ──
const progress = new CourseProgress();
const banner = document.getElementById('course-banner');
const cb = (id) => document.getElementById(id);
let courseItem = null;     // {intro:index} | {section, level} | {final} | {beyer:{level,group,no}}
// Kurs ekranında hangi kurs görünür: Beyer (temel metot) ya da Passacaglia; bu tarayıcıda hatırlanır
let courseView = 'beyer';
try { courseView = localStorage.getItem('courseView') || 'beyer'; } catch { /* depolama kapalı */ }
const BEYER_POINTS = 15;   // küçük bir alıştırma: Passacaglia seviyesinden az
const goTab = (t) => document.querySelector(`.tab[data-tab="${t}"]`).click();
const LOCK_SVG = '<svg class="lock" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5V4a3 3 0 1 1 6 0v1h.5c.3 0 .5.2.5.5v5c0 .3-.2.5-.5.5h-7a.5.5 0 0 1-.5-.5v-5c0-.3.2-.5.5-.5H3zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v1z"/></svg>';
// yıldız verilmeden bitirilmiş (puan sisteminden önceki) seviye: ✓
const starsHtml = (n) => n ? `<span class="stars" aria-label="${n} yıldız"><b>${'★'.repeat(n)}</b>${'☆'.repeat(3 - n)}</span>` : '<span class="stars" aria-label="tamamlandı"><b>✓</b></span>';
const fmtPts = (n) => n.toLocaleString('tr-TR');

/** Üst kısım: unvan mührü, puan, yıldız, seri, çalışma süresi */
function renderLedger() {
  const r = progress.rank();
  const st = progress.state;
  cb('rank-seal').textContent = String(r.index + 1);
  cb('rank-title').textContent = r.title;
  cb('rank-latin').textContent = '';
  cb('rank-fill').style.width = `${Math.round(r.ratio * 100)}%`;
  cb('rank-next').textContent = r.next ? `${r.next.title} unvanına ${fmtPts(r.toNext)} puan` : 'En yüksek unvan — bravo!';
  cb('st-points').textContent = fmtPts(st.points);
  cb('st-stars').textContent = progress.totalStars();
  cb('st-streak').textContent = `${st.streak} gün`;
  cb('st-time').textContent = `${Math.floor(st.practiceSec / 60)} dk`;
  const pct = courseView === 'beyer' ? progress.beyerRatio(beyerTotal()) : progress.ratio();
  cb('course-pct').textContent = `%${Math.round(pct * 100)}`;
}

let scoreArtDone = false;
const COURSE_HEAD = {
  beyer: ['Vorschule im Klavierspiel · Op. 101 · 1851', 'Beyer', 'Ferdinand Beyer — piyanoya ilk adımdan, kitabın sırasıyla seviye seviye'],
  passacaglia: ['Süit No. 7 · HWV 432 · Londra, 1720', 'Passacaglia', 'G. F. Händel — sıfırdan parçanın tamamına, bölüm bölüm'],
};
function renderCourse() {
  if (!scoreArtDone) { document.getElementById('art-score').style.backgroundImage = scoreTileDataUrl(); scoreArtDone = true; }
  const [over, title, sub] = COURSE_HEAD[courseView];
  cb('folio-over').textContent = over; cb('folio-title').textContent = title; cb('folio-sub').textContent = sub;
  for (const b of document.querySelectorAll('.course-switch [data-course]')) b.setAttribute('aria-selected', String(b.dataset.course === courseView));
  renderLedger();
  const list = cb('course-list');
  list.innerHTML = '';
  if (courseView === 'beyer') { renderBeyer(list); return; }
  const next = progress.next();

  const page = (numeral, title, latin, meta, cls) => {
    const el = document.createElement('article');
    el.className = 'page ' + (cls || '');
    el.innerHTML = `<div class="page-head"><div class="numeral">${numeral}</div>
      <div class="page-title">${latin ? `<em>${latin}</em>` : title}</div>
      <div class="page-meta">${latin ? title + ' · ' : ''}${meta}</div></div><ul class="toc"></ul>`;
    list.appendChild(el);
    return el.querySelector('.toc');
  };
  const row = (toc, no, label, { done, open, isNext, stars, onClick }) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.className = 'toc-row' + (isNext ? ' next' : '');
    b.disabled = !open && !done;
    const tail = done ? starsHtml(stars) : (b.disabled ? LOCK_SVG : (isNext ? '<span class="stars">sıradaki</span>' : ''));
    b.innerHTML = `<span class="no">${no}</span><span class="label">${label}</span><span class="lead"></span>${tail}`;
    if (b.disabled) b.title = 'Önce bir önceki seviyeyi tamamla';
    b.addEventListener('click', onClick);
    li.appendChild(b);
    toc.appendChild(li);
  };

  const introToc = page('0', 'Hazırlık: klavyeyi tanı', null,
    "Do'yu bulma · orta Do · parmak numaraları · parçanın notaları · ilk el pozisyonu",
    next && next.intro ? 'current' : '');
  row(introToc, '·', progress.state.intro ? 'Tekrar gözden geçir' : 'Beş kısa adım',
    { done: progress.state.intro, open: true, isNext: !!(next && next.intro), stars: progress.state.intro ? 3 : 0, onClick: () => startIntro(0) });

  for (const s of SECTIONS) {
    const anyOpen = LEVELS.some((lv) => progress.isOpen(s.no, lv.id) || progress.isDone(s.no, lv.id));
    const cur = next && next.section === s.no;
    const toc = page(String(s.no), s.title, null, `Ölçü ${s.from}–${s.to} · ${s.texture}`,
      (cur ? 'current' : '') + (anyOpen ? '' : ' locked'));
    for (const lv of LEVELS) {
      row(toc, `${lv.id}.`, lv.name, {
        done: progress.isDone(s.no, lv.id), open: progress.isOpen(s.no, lv.id), stars: progress.stars(s.no, lv.id),
        isNext: cur && next.level === lv.id, onClick: () => startLevel({ section: s.no, level: lv.id }),
      });
    }
  }
  const finToc = page('★', 'Final: parçanın tamamı', null, '64 ölçü — tema ve 15 varyasyon art arda',
    next && next.final ? 'current' : (progress.finalOpen('F1') ? '' : 'locked'));
  for (const f of FINAL_LEVELS) {
    row(finToc, f.id === 'F1' ? '1.' : '2.', f.name.replace('Parçanın tamamı — ', ''), {
      done: progress.isDone('F', f.id), open: progress.finalOpen(f.id), stars: progress.stars('F', f.id),
      isNext: !!(next && next.final === f.id), onClick: () => startLevel({ final: f.id }),
    });
  }
}

/** Beyer: alıştırma açık mı (grubun ilki ya da öncekisi bitmiş) */
function beyerOpen(it) {
  return it.no === 1 || progress.isDone(beyerKey(it.level, it.group), it.no - 1);
}
/** Beyer: sıradaki (açık ve bitmemiş) alıştırma */
function nextBeyer() {
  return beyerOrder().find((it) => !progress.isDone(beyerKey(it.level, it.group), it.no) && beyerOpen(it)) || null;
}

/** Beyer kursu: kitabın bölümleri seviye seviye; hazır seviyelerde numaralı alıştırma düğmeleri */
function renderBeyer(list) {
  const next = nextBeyer();
  let stage = 0;
  for (const lv of BEYER_LEVELS) {
    if (lv.stage !== stage) {
      stage = lv.stage;
      const h = document.createElement('h3');
      h.className = 'stage-head';
      h.textContent = STAGE_TITLES[stage];
      list.appendChild(h);
    }
    const ready = isReady(lv);
    const cur = next && next.level === lv.id;
    const el = document.createElement('article');
    el.className = 'page beyer-page' + (cur ? ' current' : '') + (ready ? '' : ' locked');
    el.innerHTML = `<div class="page-head"><div class="numeral">${lv.id}</div>
      <div class="page-title">${lv.title}</div>
      <div class="page-meta">${lv.range} · kitapta s. ${lv.pages}</div></div>
      <p class="goal">${lv.goal}</p>`;
    if (!ready) {
      const p = document.createElement('p');
      p.className = 'soon';
      p.innerHTML = `${LOCK_SVG} Notaları kitaptan aktarılıyor — yakında`;
      el.appendChild(p);
    } else {
      for (const g of lv.groups) {
        const key = beyerKey(lv.id, g.key);
        const doneN = g.list.filter((_, i) => progress.isDone(key, i + 1)).length;
        const sec = document.createElement('div');
        sec.className = 'ex-group';
        sec.innerHTML = `<div class="ex-head"><span>${g.title}</span><span class="ex-count">${doneN}/${g.list.length}</span></div><div class="ex-grid"></div>`;
        const grid = sec.querySelector('.ex-grid');
        g.list.forEach((_, i) => {
          const it = { level: lv.id, group: g.key, no: i + 1 };
          const done = progress.isDone(key, it.no);
          const open = beyerOpen(it);
          const isNext = !!next && next.level === it.level && next.group === it.group && next.no === it.no;
          const b = document.createElement('button');
          b.className = 'ex' + (done ? ' done' : '') + (isNext ? ' next' : '');
          b.disabled = !done && !open;
          const st = progress.stars(key, it.no);
          const ex = g.list[i];
          b.textContent = ex.label === 'Tema' ? 'T' : String(ex.label || it.no);
          if (ex.label) b.classList.add('wide');
          b.title = (g.name ? g.name(ex) : `${g.title} ${it.no}`) + (done ? (st ? ` · ${'★'.repeat(st)}` : ' · tamam') : (b.disabled ? ' · önce bir öncekini bitir' : ''));
          b.setAttribute('aria-label', b.title);
          b.addEventListener('click', () => startBeyer(it));
          grid.appendChild(b);
        });
        el.appendChild(sec);
      }
    }
    list.appendChild(el);
  }
}

// Eşlik (öğretmen partisi) aç/kapa — seçim bu tarayıcıda hatırlanır
const accompBtn = cb('cb-accomp');
function setAccomp(on) {
  player.accomp = on;
  accompBtn.setAttribute('aria-pressed', String(on));
  accompBtn.textContent = on ? 'Eşlik: açık' : 'Eşlik: kapalı';
  accompBtn.classList.toggle('active', on);
  try { localStorage.setItem('accomp', on ? '1' : '0'); } catch { /* depolama kapalı */ }
}
try { setAccomp(localStorage.getItem('accomp') !== '0'); } catch { setAccomp(true); }
accompBtn.addEventListener('click', () => setAccomp(!player.accomp));

function startBeyer(it) {
  courseItem = { beyer: it };
  show.showKeys([]);
  const song = beyerSong(it.level, it.group, it.no);
  stopAll();
  selectSong(song);
  player.loop = true;                       // Beyer: her numara "öğretmen memnun kalana dek" tekrarlanır
  document.getElementById('chk-loop').checked = true;
  setSpeed(song.course.speed);
  goTab('show');
  showBanner({ title: song.title, hint: song.course.hint });
  accompBtn.classList.toggle('hidden', !song.notes.some((s) => s.a));
}

for (const b of document.querySelectorAll('.course-switch [data-course]')) {
  b.addEventListener('click', () => {
    courseView = b.dataset.course;
    try { localStorage.setItem('courseView', courseView); } catch { /* depolama kapalı */ }
    renderCourse();
  });
}

function showBanner({ title, hint, intro = false, hand = false }) {
  banner.classList.remove('hidden');
  cb('cb-title').textContent = title;
  cb('cb-hint').textContent = hint;
  cb('cb-hand').classList.toggle('hidden', !hand);
  for (const id of ['cb-listen', 'cb-prev', 'cb-next']) cb(id).classList.toggle('hidden', !intro);
  cb('cb-done').classList.toggle('hidden', intro);
  cb('cb-accomp').classList.add('hidden');
  cb('cb-rate').classList.add('hidden');
}

let toastTimer = null;
function toast(html) {
  const t = cb('toast');
  t.innerHTML = html;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3200);
}

function startIntro(i) {
  courseItem = { intro: i };
  stopAll();
  const st = INTRO[i];
  goTab('show');
  // hazırlık adımı da bir çalışma: çubuklar düşer, tuşlara basılır, döngüde tekrar eder
  selectSong(st.song);
  player.loop = true;
  document.getElementById('chk-loop').checked = true;
  setSpeed(st.song.course.speed);
  show.showKeys(st.keys || []);
  showBanner({ title: `Hazırlık ${i + 1}/${INTRO.length} — ${st.title}`, hint: st.text, intro: true, hand: !!st.hand });
  cb('cb-prev').disabled = i === 0;
  cb('cb-next').textContent = i === INTRO.length - 1 ? 'Bitir' : 'İleri ▶';
  cb('cb-listen').textContent = 'Baştan çal';
  cb('cb-listen').classList.remove('hidden');
  // "İleri/Başla" tıklaması kullanıcı hareketi: ses açılabilir, hemen çal
  audio.ensureContext();
  player.play();
  setShowPlaying(true);
}

function startLevel(item) {
  courseItem = item;
  show.showKeys([]);
  const song = item.final ? finalSong(item.final) : levelSong(item.section, item.level);
  stopAll();
  selectSong(song);
  player.loop = !item.final;
  document.getElementById('chk-loop').checked = player.loop;
  setSpeed(song.course.speed);
  goTab('show');
  const s = item.section ? SECTIONS[item.section - 1] : null;
  const title = s ? `${s.title} · ${LEVELS[item.level - 1].name}` : song.title;
  showBanner({ title, hint: song.course.hint });
}

cb('cb-listen').addEventListener('click', () => {
  audio.ensureContext();
  player.stop();
  player.play();
  setShowPlaying(true);
});
cb('cb-prev').addEventListener('click', () => { if (courseItem && courseItem.intro > 0) startIntro(courseItem.intro - 1); });
cb('cb-next').addEventListener('click', () => {
  const i = (courseItem && courseItem.intro) || 0;
  if (i < INTRO.length - 1) { startIntro(i + 1); return; }
  const first = !progress.state.intro;
  progress.introDone();
  show.showKeys([]);
  if (first) toast('Hazırlık tamam · <b>+20</b> puan');
  continueCourse();
});
// "Tamamladım" → önce "nasıl gitti?" sorusu, sonra puan
cb('cb-done').addEventListener('click', () => {
  if (!courseItem || courseItem.intro !== undefined) return;
  player.pause(); setShowPlaying(false);
  cb('cb-done').classList.add('hidden');
  cb('cb-rate').classList.remove('hidden');
});
cb('cb-rate').addEventListener('click', (e) => {
  const b = e.target.closest('[data-stars]');
  if (!b || !courseItem) return;
  const stars = Number(b.dataset.stars);
  const bz = courseItem.beyer;
  const s = bz ? beyerKey(bz.level, bz.group) : courseItem.final ? 'F' : courseItem.section;
  const l = bz ? bz.no : courseItem.final ? courseItem.final : courseItem.level;
  const before = progress.rank().index;
  const gained = bz ? progress.complete(s, l, stars, BEYER_POINTS) : progress.complete(s, l, stars);
  const r = progress.rank();
  const promo = r.index > before ? ` · yeni unvan: <b>${r.title}</b>` : (r.next ? ` · ${r.next.title} unvanına ${fmtPts(r.toNext)}` : '');
  toast(`${'★'.repeat(stars)} &nbsp; <b>+${gained}</b> puan${promo}`);
  continueCourse();
});
cb('cb-course').addEventListener('click', () => {
  stopAll(); show.showKeys([]); banner.classList.add('hidden'); courseItem = null; goTab('course');
});

/** Sıradaki seviyeye geç (yoksa kurs ekranına dön) */
function continueCourse() {
  if (courseItem ? courseItem.beyer : courseView === 'beyer') {
    const nb = nextBeyer();
    if (!nb) { banner.classList.add('hidden'); goTab('course'); return; }
    startBeyer(nb);
    return;
  }
  const n = progress.next();
  if (!n) { banner.classList.add('hidden'); goTab('course'); return; }
  if (n.intro) startIntro(0);
  else startLevel(n);
}
cb('course-continue').addEventListener('click', continueCourse);
cb('course-reset').addEventListener('click', () => {
  if (!window.confirm('Kurs ilerlemesi ve puanın sıfırlansın mı?')) return;
  progress.reset();
  renderCourse();
});

// Çalışma puanı: kurs seviyesinde çalarken geçen süre ve tamamlanan tekrarlar
let practiceAcc = 0;
setInterval(() => {
  if (!player.playing || !courseItem || courseItem.intro !== undefined) return;
  practiceAcc += 1;
  if (practiceAcc >= 10) { progress.practice(practiceAcc); practiceAcc = 0; }
}, 1000);
player.onLoop = () => {
  if (!courseItem || courseItem.intro !== undefined) return;
  progress.practice(practiceAcc, 1);
  practiceAcc = 0;
};

// Kurs dışındaki bir şarkı seçilince bant kalkar
showSelect.addEventListener('change', () => {
  if (!showSelect.value.startsWith('kurs-')) { banner.classList.add('hidden'); courseItem = null; show.showKeys([]); }
});

// URL ile sekme açma: ?tab=lessons | ?tab=three
const urlTab = new URLSearchParams(location.search).get('tab');
if (urlTab) {
  const btn = document.querySelector(`.tab[data-tab="${urlTab}"]`);
  if (btn) btn.click();
}
