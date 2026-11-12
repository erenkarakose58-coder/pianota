// ── Çalma denetimleri (sahnenin altındaki çubuk) ──────────────────────────
// Çal/duraklat, durdur, ölçü geri/ileri, şarkı seçici, konum çubuğu, hız, tekrar,
// ölçü aralığı, nota kâğıdı, gerçekçi görünüm, tam ekran. Durumu kendisi tutmaz:
// oturumun ve sahnenin olaylarını dinleyip düğmeleri günceller.
// Klavye: Boşluk çal/duraklat · ← → ölçü geri/ileri · − + hız · Home başa · L tekrar

import { SONGS } from '../content/songs.js';
import { byId, $$, h, fmtTime } from './dom.js';

const LEVEL_NAME = { acemi: 'Acemi', orta: 'Orta', pro: 'Profesyonel' };

export function createTransport({ session, stage }) {
  const { player } = session;
  const playBtn = byId('show-play');
  const select = byId('show-song');
  const progressEl = byId('show-progress');
  const bar = byId('show-progress-bar');
  const timeEl = byId('show-time');
  const speedSlider = byId('show-speed');
  const speedValue = byId('show-speed-value');
  const loopBtn = byId('show-loop');
  const rangePop = byId('show-range');
  const selStart = byId('measure-start');
  const selEnd = byId('measure-end');
  const rangeInfo = byId('measure-info');
  const sheetBtn = byId('show-sheet');
  const realBtn = byId('show-real');
  const fullBtn = byId('show-full');

  const pressed = (btn, on) => { btn.classList.toggle('active', on); btn.setAttribute('aria-pressed', String(on)); };

  // ── Şarkı seçici: Dersler'deki şarkılar; kurs alıştırması açıkken o da listede görünür ──
  for (const level of Object.keys(LEVEL_NAME)) {
    const group = h('optgroup', { label: LEVEL_NAME[level] });
    for (const song of SONGS.filter((x) => x.level === level)) group.appendChild(h('option', { value: song.id }, song.title));
    select.appendChild(group);
  }
  select.addEventListener('change', () => {
    const song = SONGS.find((x) => x.id === select.value);
    if (song) session.load(song);
  });
  session.on('song', (song) => {
    select.querySelector('optgroup[data-extra]')?.remove();
    if (!SONGS.includes(song)) {
      const group = h('optgroup', { label: 'Kurs', 'data-extra': true });
      group.appendChild(h('option', { value: song.id }, song.title));
      select.prepend(group);
    }
    select.value = song.id;
    fillRange();
  });

  // ── Çal / durdur / sar ──
  playBtn.addEventListener('click', () => session.toggle());
  byId('show-stop').addEventListener('click', () => session.stop());
  byId('show-back').addEventListener('click', () => player.stepMeasure(-1));
  byId('show-fwd').addEventListener('click', () => player.stepMeasure(1));
  session.on('playing', (on) => {
    playBtn.classList.toggle('playing', on);
    playBtn.setAttribute('aria-label', on ? 'Duraklat' : 'Çal');
  });

  // ── Konum çubuğu: tıkla ya da sürükle ──
  function seekFromPointer(e) {
    const r = progressEl.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    player.seek(player.rangeStartBeat + f * player.rangeBeats);
  }
  progressEl.addEventListener('pointerdown', (e) => {
    if (!session.song) return;
    progressEl.setPointerCapture(e.pointerId);
    seekFromPointer(e);
    const move = (ev) => seekFromPointer(ev);
    const up = () => { progressEl.removeEventListener('pointermove', move); progressEl.removeEventListener('pointerup', up); progressEl.removeEventListener('pointercancel', up); };
    progressEl.addEventListener('pointermove', move);
    progressEl.addEventListener('pointerup', up);
    progressEl.addEventListener('pointercancel', up);
  });
  progressEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); player.stepMeasure(e.key === 'ArrowLeft' ? -1 : 1); }
  });

  // Konum ve süre her karede şarkı saatinden okunur (yalnız değişince yazılır)
  let lastPct = '', lastTime = '';
  (function tick() {
    requestAnimationFrame(tick);
    const song = session.song;
    if (!song || stage.panel.classList.contains('hidden')) return;
    const p = player.progress();
    const pct = `${(p * 100).toFixed(2)}%`;
    if (pct !== lastPct) { bar.style.width = pct; progressEl.setAttribute('aria-valuenow', String(Math.round(p * 100))); lastPct = pct; }
    const beatSec = 60 / song.bpm;      // süre 1× hızda gösterilir
    const time = `${fmtTime(p * player.rangeBeats * beatSec)} / ${fmtTime(player.rangeBeats * beatSec)}`;
    if (time !== lastTime) { timeEl.textContent = time; lastTime = time; }
  })();

  // ── Hız ──
  speedSlider.addEventListener('input', () => session.setSpeed(parseFloat(speedSlider.value)));
  for (const chip of $$('.chip[data-speed]')) chip.addEventListener('click', () => session.setSpeed(parseFloat(chip.dataset.speed)));
  session.on('speed', (v) => {
    speedSlider.value = v;
    speedValue.textContent = `${v.toFixed(2)}×`;
    for (const chip of $$('.chip[data-speed]')) chip.classList.toggle('active', Math.abs(parseFloat(chip.dataset.speed) - v) < 1e-6);
  });

  // ── Tekrar (döngü) ──
  loopBtn.addEventListener('click', () => session.setLoop(!session.loop));
  session.on('loop', (on) => pressed(loopBtn, on));

  // ── Ölçü aralığı: "yalnız 5–8. ölçüleri çalış" ──
  function fillRange() {
    const { count } = session.range();
    for (const sel of [selStart, selEnd]) {
      sel.innerHTML = '';
      for (let i = 1; i <= count; i++) sel.appendChild(h('option', { value: i }, `${i}. ölçü`));
    }
  }
  const applyRange = () => session.setRange(parseInt(selStart.value, 10), parseInt(selEnd.value, 10));
  selStart.addEventListener('change', applyRange);
  selEnd.addEventListener('change', applyRange);
  byId('range-all').addEventListener('click', () => { session.setRange(1, session.range().count); rangePop.open = false; });
  session.on('range', ({ start, end, count }) => {
    selStart.value = start;
    selEnd.value = end;
    const partial = start > 1 || end < count;
    rangeInfo.textContent = partial ? `${start}–${end}. ölçüler çalınıyor (toplam ${count})` : `Parçanın tamamı çalınıyor (${count} ölçü)`;
    rangePop.classList.toggle('active', partial);
    rangePop.querySelector('summary').classList.toggle('active', partial);
  });
  // menü dışına tıklayınca ya da Esc ile kapanır
  document.addEventListener('pointerdown', (e) => { if (rangePop.open && !rangePop.contains(e.target)) rangePop.open = false; });
  rangePop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { rangePop.open = false; rangePop.querySelector('summary').focus(); } });

  // ── Görünüm düğmeleri ──
  sheetBtn.addEventListener('click', () => stage.setSheet(!stage.sheetOn));
  stage.on('sheet', (on) => { pressed(sheetBtn, on); sheetBtn.setAttribute('aria-label', on ? 'Nota kâğıdını gizle' : 'Nota kâğıdını göster'); });
  realBtn.addEventListener('click', () => stage.setRealistic(!stage.realistic));
  stage.on('realistic', (on) => pressed(realBtn, on));
  fullBtn.addEventListener('click', () => stage.setFull(!stage.full));
  stage.on('full', (on) => { pressed(fullBtn, on); fullBtn.setAttribute('aria-label', on ? 'Tam ekrandan çık' : 'Tam ekran'); });

  // ── Klavye kısayolları (sahne açıkken; yazı alanında değilken) ──
  document.addEventListener('keydown', (e) => {
    if (stage.panel.classList.contains('hidden') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    const k = e.key;
    if (e.code === 'Space') { e.preventDefault(); session.toggle(); }
    else if (k === 'ArrowLeft') { e.preventDefault(); player.stepMeasure(-1); }
    else if (k === 'ArrowRight') { e.preventDefault(); player.stepMeasure(1); }
    else if (k === '-' || k === '_') session.setSpeed(session.speed - 0.05);
    else if (k === '+' || k === '=') session.setSpeed(session.speed + 0.05);
    else if (k === 'Home') { e.preventDefault(); player.seek(player.rangeStartBeat); }
    else if (k === 'l' || k === 'L') session.setLoop(!session.loop);
  });
}
