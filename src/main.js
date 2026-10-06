// ── Sanal Piyano — ana uygulama ────────────────────────────────────────────
import { audio } from './audio.js';
import { noteLabel } from './tuning.js';
import { Keyboard } from './keyboard.js';
import { Staff } from './staff.js';
import { Player } from './player.js';
import { SONGS, resolveNote } from './songs.js';
import { ThreeView } from './three-view.js';
import { ShowView } from './show/show-view.js';
import { SheetMusic } from './sheet.js';
import { SECTIONS, LEVELS, FINAL_LEVELS, INTRO, CourseProgress, levelSong, finalSong } from './course.js';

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
let courseItem = null;     // {intro:index} | {section, level} | {final}
const goTab = (t) => document.querySelector(`.tab[data-tab="${t}"]`).click();

function renderCourse() {
  const list = cb('course-list');
  list.innerHTML = '';
  const next = progress.next();
  const pct = Math.round(progress.ratio() * 100);
  cb('course-bar-fill').style.width = `${pct}%`;
  cb('course-pct').textContent = `%${pct}`;

  const card = (title, meta, cls) => {
    const c = document.createElement('div');
    c.className = 'course-card ' + (cls || '');
    c.innerHTML = `<h3>${title}</h3><div class="meta">${meta}</div><div class="levels"></div>`;
    list.appendChild(c);
    return c.querySelector('.levels');
  };
  const btn = (parent, label, { done, open, isNext, onClick }) => {
    const b = document.createElement('button');
    b.className = 'lv' + (done ? ' done' : '') + (isNext ? ' next' : '');
    b.innerHTML = `<span class="dot"></span>${label}${done ? ' ✓' : ''}`;
    b.disabled = !open && !done;
    if (b.disabled) b.title = 'Önce önceki seviyeyi tamamla';
    b.addEventListener('click', onClick);
    parent.appendChild(b);
  };

  const introLv = card('Başlangıç: Klavyeyi tanı',
    "5 kısa adım: Do'yu bulma, orta Do, parmak numaraları, parçanın notaları, ilk el pozisyonu",
    next && next.intro ? 'current' : '');
  btn(introLv, progress.state.intro ? 'Tekrar bak' : 'Başla',
    { done: progress.state.intro, open: true, isNext: !!(next && next.intro), onClick: () => startIntro(0) });

  for (const s of SECTIONS) {
    const anyOpen = LEVELS.some((lv) => progress.isOpen(s.no, lv.id) || progress.isDone(s.no, lv.id));
    const cur = next && next.section === s.no;
    const lvBox = card(`Bölüm ${s.no} · ${s.title}`, `Ölçü ${s.from}–${s.to} · ${s.texture}`,
      (cur ? 'current' : '') + (anyOpen ? '' : ' locked'));
    for (const lv of LEVELS) {
      btn(lvBox, `${lv.id}. ${lv.short}`, {
        done: progress.isDone(s.no, lv.id), open: progress.isOpen(s.no, lv.id),
        isNext: cur && next.level === lv.id, onClick: () => startLevel({ section: s.no, level: lv.id }),
      });
    }
  }
  const finBox = card('Final: Parçanın tamamı', '64 ölçü, tema ve 15 varyasyon art arda',
    next && next.final ? 'current' : (progress.finalOpen('F1') ? '' : 'locked'));
  for (const f of FINAL_LEVELS) {
    btn(finBox, f.name.replace('Parçanın tamamı — ', ''), {
      done: progress.isDone('F', f.id), open: progress.finalOpen(f.id), isNext: !!(next && next.final === f.id),
      onClick: () => startLevel({ final: f.id }),
    });
  }
}

function showBanner({ title, hint, intro = false, hand = false }) {
  banner.classList.remove('hidden');
  cb('cb-title').textContent = title;
  cb('cb-hint').textContent = hint;
  cb('cb-hand').classList.toggle('hidden', !hand);
  for (const id of ['cb-listen', 'cb-prev', 'cb-next']) cb(id).classList.toggle('hidden', !intro);
  cb('cb-done').classList.toggle('hidden', intro);
}

function startIntro(i) {
  courseItem = { intro: i };
  stopAll();
  const st = INTRO[i];
  goTab('show');
  // tanışma adımında düşen notalar ve nota kâğıdı yok: sadece işaretli tuşlar
  selectedSong = null;
  show.setSong(null);
  sheet.setSong(null);
  show.showKeys(st.keys);
  showBanner({ title: `Klavyeyi tanı · ${i + 1}/${INTRO.length} — ${st.title}`, hint: st.text, intro: true, hand: !!st.hand });
  cb('cb-prev').disabled = i === 0;
  cb('cb-next').textContent = i === INTRO.length - 1 ? 'Bitir ✓' : 'İleri ▶';
  cb('cb-listen').classList.toggle('hidden', !st.play.length);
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
  showBanner({ title: song.title, hint: song.course.hint });
}

cb('cb-listen').addEventListener('click', () => {
  const st = INTRO[(courseItem && courseItem.intro) || 0];
  audio.ensureContext();
  const t0 = audio.now() + 0.05;
  if (st.title === 'İlk el pozisyonu') audio.playNotes(st.play, t0, 0.7, 1.6);   // akor: birlikte
  else st.play.forEach((m, k) => audio.play(m, t0 + k * 0.45, 0.7, 0.4));        // tek tek
});
cb('cb-prev').addEventListener('click', () => { if (courseItem && courseItem.intro > 0) startIntro(courseItem.intro - 1); });
cb('cb-next').addEventListener('click', () => {
  const i = (courseItem && courseItem.intro) || 0;
  if (i < INTRO.length - 1) startIntro(i + 1);
  else { progress.introDone(); show.showKeys([]); continueCourse(); }
});
cb('cb-done').addEventListener('click', () => {
  if (!courseItem) return;
  if (courseItem.final) progress.markDone('F', courseItem.final);
  else progress.markDone(courseItem.section, courseItem.level);
  continueCourse();
});
cb('cb-course').addEventListener('click', () => {
  stopAll(); show.showKeys([]); banner.classList.add('hidden'); courseItem = null; goTab('course');
});

/** Sıradaki seviyeye geç (yoksa kurs ekranına dön) */
function continueCourse() {
  const n = progress.next();
  if (!n) { banner.classList.add('hidden'); goTab('course'); return; }
  if (n.intro) startIntro(0);
  else startLevel(n);
}
cb('course-continue').addEventListener('click', continueCourse);
cb('course-reset').addEventListener('click', () => {
  if (!window.confirm('Kurs ilerlemesi sıfırlansın mı?')) return;
  progress.reset();
  renderCourse();
});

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
