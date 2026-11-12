// Kalıcı doğrulama betiği — piyano geometrisi, ses, şarkılar ve karakterin tuşlara uyumu.
// Tarayıcı yok, o yüzden tarayıcı API'leri shim'lenip GERÇEK kod yolu koşturulur.
// Çalıştır: node verify-piano.mjs   (proje kökünden)
//
// Gitardan ders: tek bir sayıyı doğrulamak yetmez. Her şarkı adımı çalınır ve
// ELİN/KOLUN TAMAMI ölçülür (bilek, parmak uçları, boğum açıları, el yönü,
// kolun piyano gövdesiyle kesişimi).

import fs from 'node:fs';
import path from 'node:path';

// ── Tarayıcı shim'leri ────────────────────────────────────────────────────
const PUBLIC = path.resolve('public');
const stub = { addEventListener() {}, removeEventListener() {}, style: {}, set src(_) {} };

globalThis.window = { URL: { createObjectURL: () => '', revokeObjectURL: () => {} } };
globalThis.document = { createElement: () => stub, createElementNS: () => stub };
globalThis.location = { search: '' };
globalThis.Request = class { constructor(u) { this.url = String(u); } }; // Node göreli URL kabul etmez
globalThis.ProgressEvent = class { constructor(t, d) { Object.assign(this, d, { type: t }); } };
globalThis.fetch = async (input, opts = {}) => {
  const url = typeof input === 'string' ? input : input.url;
  const file = path.join(PUBLIC, url.replace(/^\.?\//, ''));
  const headers = { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/octet-stream' : null) };
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return { ok: false, status: 404, headers: { get: () => null } };
  }
  if ((opts.method || 'GET').toUpperCase() === 'HEAD') return { ok: true, status: 200, headers };
  const buf = fs.readFileSync(file);
  return {
    ok: true, status: 200, headers, body: undefined,
    arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
    text: async () => buf.toString('utf8'),
  };
};

// WebAudio shim'i: sentez tamponunu gerçek kodla üret, sayısal sağlığını ölç
globalThis.window.AudioContext = class {
  constructor() { this.sampleRate = 44100; this.currentTime = 0; this.state = 'running'; this.destination = {}; }
  createGain() { return { gain: { value: 1 }, connect() {} }; }
  createDynamicsCompressor() { return { threshold: {}, ratio: {}, attack: {}, release: {}, connect() {} }; }
  createConvolver() { return { connect() {} }; }
  createBuffer(ch, len, sr) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { duration: len / sr, sampleRate: sr, getChannelData: (c) => d[c] }; }
  async decodeAudioData() { throw new Error('Node: çözme yok'); }
};

const THREE = await import('three');
const T = await import('./src/core/tuning.js');
const P = await import('./src/scene/piano.js');
const { SONGS } = await import('./src/content/songs.js');
const { resolveNote, n: noteNum } = await import('./src/core/steps.js');
const { audio } = await import('./src/core/audio.js');
const { loadCharacter } = await import('./src/scene/character.js');
const { RiggedPerformer } = await import('./src/scene/performer-piano.js');

const mm = (v) => (v * 1000).toFixed(1) + ' mm';
const deg = (r) => (r * 180 / Math.PI).toFixed(0) + '°';
let fail = 0;
const check = (ok, label, detail = '') => {
  console.log(`${ok ? '  ✓' : '  ✗'} ${label}${detail ? ' — ' + detail : ''}`);
  if (!ok) fail++;
};
const f3 = (v) => `(${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)})`;

// ── 1. Nota modeli ────────────────────────────────────────────────────────
console.log('\n── 1. Nota modeli ──');
check(Math.abs(T.midiFreq(69) - 440) < 1e-9, 'La4 = 440 Hz');
check(Math.abs(T.midiFreq(60) - 261.6256) < 1e-3, 'orta Do = 261.63 Hz', T.midiFreq(60).toFixed(2));
check(T.noteLabel(60) === 'Do4' && T.noteLabel(21) === 'La0' && T.noteLabel(108) === 'Do8', 'adlandırma (Do4, La0, Do8)');
check(T.isBlack(61) && !T.isBlack(60) && T.isBlack(70), 'siyah/beyaz tuş ayrımı');
let nBlack = 0;
for (let m = T.MIDI_MIN; m <= T.MIDI_MAX; m++) if (T.isBlack(m)) nBlack++;
check(nBlack === 36 && (88 - nBlack) === 52, '88 tuş = 52 beyaz + 36 siyah', `${88 - nBlack} + ${nBlack}`);
check(noteNum('C4') === 60 && noteNum('F#3') === 54 && noteNum('Bb3') === 58, 'nota adı ayrıştırıcı');

// ── 2. Geometri ───────────────────────────────────────────────────────────
console.log('\n── 2. Piyano geometrisi ──');
const piano = P.createPiano({ floorDrop: 0.74 });
check(piano.keys.size === 88, '88 tuş', String(piano.keys.size));
check(Math.abs(P.keyX(72) - P.keyX(60) - 0.1645) < 1e-6, 'oktav genişliği 164.5 mm', mm(P.keyX(72) - P.keyX(60)));
check(Math.abs(P.KEYBOARD_WIDTH - 52 * 0.0235) < 1e-6, 'klavye genişliği 52 beyaz tuş', P.KEYBOARD_WIDTH.toFixed(3) + ' m');
check(P.keyX(60) === 0, 'orta Do x = 0');
let blackOk = true;
for (let m = T.MIDI_MIN + 1; m < T.MIDI_MAX; m++) {
  if (T.isBlack(m) && !(P.keyX(m) > P.keyX(m - 1) && P.keyX(m) < P.keyX(m + 1))) blackOk = false;
}
check(blackOk, 'her siyah tuş iki beyazın arasında');
let nan = 0;
piano.group.traverse((o) => {
  if (o.isMesh) for (const v of o.geometry.attributes.position.array) if (!Number.isFinite(v)) nan++;
});
check(nan === 0, 'geometride NaN yok');
piano.group.updateWorldMatrix(true, true);
const psz = new THREE.Box3().setFromObject(piano.group).getSize(new THREE.Vector3());
console.log(`  kutu: genişlik ${psz.x.toFixed(2)} · yükseklik ${psz.y.toFixed(2)} · derinlik ${psz.z.toFixed(2)} m`);
check(psz.x > 1.30 && psz.x < 1.55 && psz.y > 1.2 && psz.y < 1.5, 'dik piyano ölçüsü (1.3–1.55 m geniş, 1.2–1.5 m yüksek)');
piano.press(60);
for (let i = 0; i < 40; i++) piano.update(0.016);
check(piano.depth(60) > 0.6 && piano.keys.get(60).pivot.rotation.x > 0.03, 'tuş iner', `derinlik ${piano.depth(60).toFixed(2)}`);
piano.release(60);
for (let i = 0; i < 80; i++) piano.update(0.016);
check(piano.depth(60) === 0 && piano.keys.get(60).pivot.rotation.x === 0, 'tuş geri çıkar');

// ── 3. Ses ────────────────────────────────────────────────────────────────
console.log('\n── 3. Ses sentezi ──');
{
  let worst = 0, nanBuf = 0, clipEdge = 0;
  for (const m of [21, 40, 60, 69, 84, 108]) {
    const buf = audio._buffer(m), d = buf.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < d.length; i++) {
      if (!Number.isFinite(d[i])) nanBuf++;
      peak = Math.max(peak, Math.abs(d[i]));
    }
    worst = Math.max(worst, Math.abs(peak - 1));
    clipEdge = Math.max(clipEdge, Math.abs(d[0]));
    let z = 0;
    const N = Math.floor(44100 * 0.2);
    for (let i = 1; i < N; i++) if ((d[i - 1] < 0) !== (d[i] < 0)) z++;
    console.log(`  ${T.noteLabel(m).padEnd(4)} ${T.midiFreq(m).toFixed(1).padStart(7)} Hz  süre ${buf.duration.toFixed(1)} s  ilk 0.2 s sıfır geçiş ≈ ${(z / 2 / 0.2).toFixed(0)} Hz`);
  }
  check(nanBuf === 0, 'tamponlarda NaN yok');
  check(worst < 1e-6, 'tepe normalize (1.0)');
  check(clipEdge < 0.01, 'sentez yedeği: başlangıçta klik yok', clipEdge.toFixed(4));

  // Gerçek kayıtlar: 30 nota × 4 katman dosyası var mı, her nota en yakın kayda ±1,5 yarım tonda mı
  const { SAMPLE_MIDIS, LAYERS } = await import('./src/core/audio.js');
  const missing = [];
  for (const m of SAMPLE_MIDIS) for (const L of LAYERS) {
    const f = path.join(PUBLIC, audio.fileOf(m, L));
    if (!fs.existsSync(f) || fs.statSync(f).size < 10000) missing.push(audio.fileOf(m, L));
  }
  check(missing.length === 0, 'Salamander kayıtları: 30 nota × 4 katman', missing.length ? `eksik: ${missing.slice(0, 5).join(', ')}` : '120 dosya');
  let worstShift = 0;
  for (let m = T.MIDI_MIN; m <= T.MIDI_MAX; m++) worstShift = Math.max(worstShift, Math.abs(m - audio._nearestSample(m)));
  check(worstShift <= 1.5, 'her nota en yakın kayda en fazla ±1 yarım ton kaydırılıyor', `en çok ${worstShift}`);
  const lay = [0.1, 0.45, 0.8, 1].map((v) => audio._layersFor(v).map(([i, w]) => `v${LAYERS[i]}×${w.toFixed(2)}`).join('+'));
  check(audio._layersFor(0.1)[0][0] === 0 && audio._layersFor(1)[0][0] === 3, 'vuruş gücü katman seçer (yumuşak → v4, sert → v16)', lay.join(' · '));
}

// ── 4. Şarkılar ───────────────────────────────────────────────────────────
console.log('\n── 4. Şarkılar ──');
for (const song of SONGS) {
  let steps = 0, bad = 0, wide = 0, beats = 0, maxSpan = 0;
  for (const note of song.notes) {
    beats += note.d;
    const ev = resolveNote(note);
    if (!ev) continue;
    steps++;
    for (const nn of ev.notes) if (!Number.isInteger(nn.midi) || nn.midi < T.MIDI_MIN || nn.midi > T.MIDI_MAX) bad++;
    for (const side of [ev.right, ev.left]) {
      if (side.length > 1) {
        const span = Math.max(...side) - Math.min(...side);
        maxSpan = Math.max(maxSpan, span);
        if (span > 16) wide++;   // ondalıktan geniş akor elle çalınamaz
      }
    }
  }
  const per = song.beatsPerMeasure || 4;
  check(bad === 0 && wide === 0 && Math.abs(beats / per - Math.round(beats / per)) < 1e-6,
    song.id, `${steps} adım · ${beats / per} ölçü · en geniş el aralığı ${maxSpan} yarım ton`);
}

// Passacaglia: Handel'in orijinali partisyondan — her ölçü 4/4'e tam oturmalı
{
  const { MEASURES } = await import('./src/content/songs/handel-passacaille.data.js');
  const bad = MEASURES.map((m, i) => [i + 1, m.reduce((a, s) => a + s[0], 0)]).filter(([, t]) => Math.abs(t - 4) > 1e-9);
  check(MEASURES.length === 64 && bad.length === 0, 'Handel Passacaille: 64 ölçü, hepsi 4 vuruş', bad.length ? `bozuk: ${bad.map(([n, t]) => n + '=' + t).join(', ')}` : '64 ölçü');
  // ilk ölçü: temanın bilinen açılışı (Si♭4–Re5 / Do5–Mi♭5 / La4–Do5 / Si♭4–Re5, sol elde Sol minör)
  const m1 = MEASURES[0];
  const ok1 = JSON.stringify(m1.slice(0, 4).map((s) => s[1])) === JSON.stringify([[70, 74], [72, 75], [69, 72], [70, 74]])
    && JSON.stringify(m1[0][3]) === JSON.stringify([55, 58, 62]);
  check(ok1, 'temanın açılışı partisyonla aynı', JSON.stringify(m1.slice(0, 4).map((s) => s[1])));
  const song = SONGS.find((x) => x.id === 'passacaglia');
  const beats = song.notes.reduce((a, n) => a + n.d, 0);
  check(Math.abs(beats - 68 * 4) < 1e-6, 'tam parça = 64 ölçü + tema tekrarı', `${beats} vuruş, ${(beats * 60 / song.bpm / 60).toFixed(1)} dk`);
}

// ── 5. Karakter + piyano ──────────────────────────────────────────────────
console.log('\n── 5. Karakter ve el yerleşimi ──');
const character = await loadCharacter();
check(!!character && character.hasFingers, 'karakter yüklendi, iki elin tüm parmak kemikleri var');
const scene = new THREE.Scene();
const perf = new RiggedPerformer(scene, character);
const L = perf.layout;
const world = P.createPiano({ floorDrop: L.keyTopY });
scene.add(world.group);
perf.attachPiano(world);
console.log(`  düzen: tuş yüzü y=${L.keyTopY.toFixed(3)} m · klavye önü kalçadan ${L.frontFwd.toFixed(3)} m ileride`);
console.log(`  yön: sağ ${f3(L.side)} · ileri ${f3(L.fwd)}`);
check(L.keyTopY >= 0.66 && L.keyTopY <= 0.76, 'tuş yüksekliği standart piyanoya yakın (0.66–0.76 m)', L.keyTopY.toFixed(3));
check(Math.abs(L.side.dot(L.fwd)) < 1e-6 && Math.abs(L.side.y) < 1e-6, 'yan ve ileri yönü dik ve yatay');

const B = perf.bones;
const g = world.group;
g.updateWorldMatrix(true, true);
const toLocal = (v) => g.worldToLocal(v.clone());
const wpos = (b) => b.getWorldPosition(new THREE.Vector3());
{
  // Uyluk, tuş yatağının (y = -0.08) altından geçiyor mu
  let worstClear = Infinity;
  for (const side of ['Left', 'Right']) {
    const a = wpos(B[`${side}UpLeg`]), k = wpos(B[`${side}Leg`]);
    for (let t = 0; t <= 1.0001; t += 0.1) {
      const p = toLocal(a.clone().lerp(k, t));
      if (p.z < 0.02 && p.z > -0.20) worstClear = Math.min(worstClear, (-0.08) - (p.y + 0.075)); // uyluk yarıçapı ~7.5 cm
    }
  }
  check(worstClear > 0.005, 'uyluklar tuş yatağının altından geçiyor (çakışma yok)', `boşluk ${mm(worstClear)}`);
  const knee = toLocal(wpos(B.LeftLeg));
  check(knee.z > -0.12, 'diz ön alt panelin arkasına girmiyor', `diz z=${knee.z.toFixed(3)}`);
  const hipsLocal = toLocal(wpos(B.Hips));
  check(hipsLocal.z > 0.20 && hipsLocal.z < 0.55, 'kalça klavyenin 20–55 cm gerisinde', `${hipsLocal.z.toFixed(3)} m`);
  check(Math.abs(hipsLocal.x) < 0.05, 'çalan klavyenin orta Do hizasında', `x=${hipsLocal.x.toFixed(3)}`);
}

// Piyano gövdesinin katı hacimleri (piyano yerel)
const solids = [
  { name: 'üst gövde', min: [P.KEY_MIN_X - 0.07, 0.075, -0.18 - P.SPEC.caseDepth], max: [P.KEY_MAX_X + 0.07, P.SPEC.caseTop, -0.18] },
  { name: 'isim tahtası', min: [P.KEY_MIN_X - 0.07, 0.0, -0.18], max: [P.KEY_MAX_X + 0.07, 0.075, -0.15] },
  { name: 'tuş yatağı', min: [P.KEY_MIN_X - 0.07, -0.08, -0.17], max: [P.KEY_MAX_X + 0.07, -0.03, 0.03] },
];
const inside = (p, s) => p.x > s.min[0] && p.x < s.max[0] && p.y > s.min[1] && p.y < s.max[1] && p.z > s.min[2] && p.z < s.max[2];

// Her şarkı adımını çal, SONRA bütün konfigürasyonu ölç
const R = { tip: 0, wrist: 0, bend: 0, palm: 0, yaw: 0, solid: 0, offKey: 0, below: 0, thumbSide: 0, elbow: 0, wideMiss: 0, wideSteps: 0 };
const worstAt = {};
let stepCount = 0;
// Beyer alıştırmaları da (kitabın parmaklarıyla) — 3B el her basışta doğru parmakla inmeli
const { BEYER } = await import('./src/content/beyer/course.js');
const BEYER_SONGS = BEYER.order().map((it) => BEYER.song(it.level, it.group, it.no));
const { PIECES } = await import('./src/content/pieces/course.js');
BEYER_SONGS.push(...PIECES.order().map((it) => PIECES.song(it.level, it.group, it.no)));
const perFinger = Array.from({ length: 2 }, () => Array(5).fill(0));
for (const song of [...SONGS, ...BEYER_SONGS]) {
  perf.releaseAll();
  for (let i = 0; i < 90; i++) { world.update(0.016); perf.update(0.016); }
  for (const note of song.notes) {
    const ev = resolveNote(note);
    if (!ev) continue;
    perf.playStep(ev, 30); // çok uzun tut: ölçüm sırasında tuşlar basılı kalsın
    for (let i = 0; i < 60; i++) { world.update(0.016); perf.update(0.016); }
    stepCount++;

    for (const hand of perf.hands) {
      const limb = perf.limb[hand.side];
      const hb = B[`${hand.side}Hand`];
      // Oktavdan geniş akor (Handel'de sol elde ondalıklar var): modelin eli bu açıklığa
      // fiziksel olarak yetişmez — isabeti ayrı raporlanır, diğer ölçümler aynen sürer
      const midis = hand.notes.map((n) => n.midi);
      const wide = midis.length > 1 && Math.max(...midis) - Math.min(...midis) > 12;
      if (wide) R.wideSteps++;

      // bilek hedefe oturdu mu (kol yetişiyor mu)
      const werr = wpos(hb).distanceTo(g.localToWorld(hand.wrist.clone()));
      if (werr > R.wrist) { R.wrist = werr; worstAt.wrist = `${song.id} ${hand.side}`; }

      for (let fi = 0; fi < 5; fi++) {
        const tip = perf.fingerTipWorld(hand.side, fi);
        const e = tip.distanceTo(g.localToWorld(hand.tips[fi].pos.clone()));
        if (!wide && e > R.tip) { R.tip = e; worstAt.tip = `${song.id} ${hand.side} p${fi + 1}`; }
        if (hand.notes.some((n) => n.finger === fi) && e > 0.008) {
          perFinger[hand.side === 'Right' ? 0 : 1][fi]++;
        }
        const tl = toLocal(tip);
        if (tl.y < -0.012) R.below++;
        if (tl.z < -0.150) { R.solid++; worstAt.solid = `${song.id} ${hand.side} p${fi + 1} parmak ucu kasada`; }

        // boğum bükülmesi: kök→orta ile orta→uç arasındaki açı
        const ch = limb.fingers[fi];
        const a = wpos(ch.prox), b = wpos(ch.mid), c = wpos(ch.tip);
        const ang = b.clone().sub(a).normalize().angleTo(c.clone().sub(b).normalize());
        if (ang > R.bend) { R.bend = ang; worstAt.bend = `${song.id} ${hand.side} p${fi + 1}`; }
      }

      // basan parmak, çaldığı tuşun üstünde mi
      for (const nn of hand.notes) {
        const tl = toLocal(perf.fingerTipWorld(hand.side, nn.finger));
        const halfW = T.isBlack(nn.midi) ? 0.0137 / 2 + 0.002 : 0.0235 / 2;
        const dx = Math.abs(tl.x - P.keyX(nn.midi));
        if (dx > halfW) {
          if (wide) R.wideMiss++;
          else { R.offKey++; worstAt.offKey = `${song.id} ${hand.side} ${T.noteLabel(nn.midi)} dx=${mm(dx)}`; }
        }
      }

      // el yönelimi: parmaklar tuşlar boyunca, avuç aşağı
      const fwdW = wpos(B[`${hand.side}HandMiddle1`]).sub(wpos(hb)).normalize();
      const fwdL = fwdW.clone().applyQuaternion(g.quaternion.clone().invert());
      R.yaw = Math.max(R.yaw, Math.abs(Math.atan2(fwdL.x, -fwdL.z)));
      const sideW = wpos(B[`${hand.side}HandPinky1`]).sub(wpos(B[`${hand.side}HandIndex1`])).normalize();
      const nrm = fwdW.clone().cross(sideW).normalize();
      R.palm = Math.max(R.palm, Math.acos(Math.min(1, Math.abs(nrm.y))));

      // başparmak doğru tarafta mı (sağ elde pes tarafta, sol elde tiz tarafta) — avuç yukarı bakıyorsa ters olur
      const thumbX = toLocal(wpos(B[`${hand.side}HandThumb1`])).x, pinkyX = toLocal(wpos(B[`${hand.side}HandPinky1`])).x;
      if (hand.dir > 0 ? thumbX >= pinkyX : thumbX <= pinkyX) { R.thumbSide++; worstAt.thumbSide = `${song.id} ${hand.side}`; }

      // dirsek: omuzdan aşağıda, dışarıda ve bileğin gerisinde
      {
        const e = toLocal(wpos(B[`${hand.side}ForeArm`])), w = toLocal(wpos(hb)), sh2 = toLocal(wpos(B[`${hand.side}Arm`]));
        // gövdenin yanında, ortaya geçmeden — gövde eğilip dönebildiği için omuzların ortasına göre
        const mid = toLocal(wpos(B.LeftArm)).add(toLocal(wpos(B.RightArm))).multiplyScalar(0.5);
        const outward = (e.x - mid.x) * hand.dir > 0.04;   // el ortaya yakınken dirsek de içeri gelir; orta çizgiyi geçmesin
        if (!(e.y < sh2.y && e.z > w.z && outward)) { R.elbow++; worstAt.elbow = `${song.id} ${hand.side} dirsek ${f3(e)} omuz ${f3(sh2)} bilek ${f3(w)} [aşağı:${e.y < sh2.y} geri:${e.z > w.z} dışarı:${outward}]`; }
      }

      // kol / ön kol piyano gövdesine giriyor mu
      const sh = wpos(B[`${hand.side}Arm`]), el = wpos(B[`${hand.side}ForeArm`]), wr = wpos(hb);
      for (const [p0, p1] of [[sh, el], [el, wr]]) {
        for (let t = 0; t <= 1.0001; t += 0.1) {
          const p = toLocal(p0.clone().lerp(p1, t));
          for (const s of solids) if (inside(p, s)) { R.solid++; worstAt.solid = `${song.id} ${hand.side} ${s.name}`; }
        }
      }
    }
    perf.releaseAll();
    for (let i = 0; i < 30; i++) { world.update(0.016); perf.update(0.016); }
  }
}
console.log(`  ${stepCount} adım çalındı`);
console.log(`  (Beyer + Parçalar: ${BEYER_SONGS.length} alıştırma dahil) basan parmak hedefe 8 mm+ uzak, sağ/sol p1..p5: ${JSON.stringify(perFinger)}`);
check(R.wrist < 0.003, 'bilek hedefe oturuyor (kol yetişiyor)', `en kötü ${mm(R.wrist)} @ ${worstAt.wrist || '-'}`);
check(R.tip < 0.015, 'parmak ucu hedefine oturuyor', `en kötü ${mm(R.tip)} @ ${worstAt.tip || '-'}`);
check(R.offKey === 0, 'basan parmak ucu doğru tuşun üstünde', R.offKey ? `${R.offKey} ıska, örn ${worstAt.offKey}` : 'tümü isabetli');
check(R.below === 0, 'hiçbir parmak tuşun altına gömülmüyor');
console.log(`  ℹ oktavdan geniş akor: ${R.wideSteps} el-adımı; bunlarda tuşu ıskalayan parmak: ${R.wideMiss} (el açıklığı sınırı)`);
check(R.bend < 2.1, 'parmak boğumları kendi üstüne katlanmıyor', `en büyük bükülme ${deg(R.bend)} @ ${worstAt.bend || '-'}`);
check(R.yaw < 0.35, 'parmaklar tuşlar boyunca (±20°)', `en kötü sapma ${deg(R.yaw)}`);
check(R.palm < 0.6, 'avuç yatay (±35°)', `en kötü eğim ${deg(R.palm)}`);
check(R.thumbSide === 0, 'başparmak doğru tarafta (avuç aşağı bakıyor)', R.thumbSide ? `${R.thumbSide} ters, örn ${worstAt.thumbSide}` : '');
check(R.elbow === 0, 'dirsek omuzdan aşağıda, gövdenin yanında ve bileğin gerisinde', R.elbow ? `${R.elbow} adım, örn ${worstAt.elbow}` : '');
check(R.solid === 0, 'kol, ön kol ve parmaklar piyano gövdesine girmiyor', R.solid ? `${R.solid} nokta, örn ${worstAt.solid}` : '');

// ── 6. Menzil (bilgi) ─────────────────────────────────────────────────────
console.log('\n── 6. Menzil (bilgi) ──');
for (const [name, ev] of [
  ['sol el Do2', { right: [], left: [36], d: 1 }], ['sol el Do4', { right: [], left: [60], d: 1 }],
  ['sağ el Do3', { right: [48], left: [], d: 1 }], ['sağ el Do6', { right: [84], left: [], d: 1 }],
  ['sağ el Do7', { right: [96], left: [], d: 1 }],
]) {
  perf.releaseAll();
  for (let i = 0; i < 40; i++) { world.update(0.016); perf.update(0.016); }
  perf.playStep({ ...ev, holdR: 1 }, 30);
  for (let i = 0; i < 80; i++) { world.update(0.016); perf.update(0.016); }
  const h = perf.hands.find((x) => x.notes.length);
  const werr = wpos(B[`${h.side}Hand`]).distanceTo(g.localToWorld(h.wrist.clone()));
  console.log(`  ${name.padEnd(12)} bilek hatası ${mm(werr)}`);
}

// ── 7. Kıyafet ────────────────────────────────────────────────────────────
console.log('\n── 7. Kıyafet ──');
{
  let painted = 0, hidden = 0, cloth = 0;
  character.root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    if (/Sweater|Pants|Shoes/i.test(o.name)) cloth++;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (m?.vertexColors) painted++;
      if (m && m.visible === false) hidden++;
    }
  });
  check(cloth >= 3, "giyimli karakter: kazak, pantolon, ayakkabı mesh'leri var", String(cloth));
  check(painted === 0 && hidden === 0, 'kıyafet olduğu gibi (boyama/gizleme yok)');
}

// ── 8. Beyer Op. 101 ──────────────────────────────────────────────────────
console.log('\n── 8. Beyer Op. 101 ──');
{
  const order = BEYER.order();
  let errs = 0, noFinger = 0, outOfPos = 0, firstErr = '';
  for (const it of order) {
    try {
      const s = BEYER.song(it.level, it.group, it.no);
      for (const st of s.notes) {
        for (const h of ['r', 'l']) {
          if (!st[h]) continue;
          const f = st['f' + h];
          if (!f) noFinger++;
          else if (f.some((x) => x < 1 || x > 5)) outOfPos++;
        }
      }
    } catch (e) { errs++; firstErr ||= e.message; }
  }
  const per = (lv) => order.filter((x) => x.level === lv).length;
  check(per(1) === 72, '1. seviye: 72 parmak vuruşu alıştırması (sağ, sol, iki el × 24)', String(per(1)));
  check(per(2) === 13, '2. seviye: No. 1 tema + 12 çeşitleme', String(per(2)));
  check(per(3) === 9, '3. seviye: No. 2 tema + 8 çeşitleme', String(per(3)));
  check(per(4) === 9, '4. seviye: No. 3–11 düetler', String(per(4)));
  check(per(5) === 20, '5. seviye: No. 12–31 iki elli parçalar', String(per(5)));
  check(per(6) === 19, '6. seviye: No. 32–49 + sekizlik alıştırması', String(per(6)));
  const n29 = BEYER.song(5, 'P', 18).notes;
  check(n29.filter((s) => s.r).length < n29.filter((s) => s.r || s.l).length && n29.some((s) => s.hr > 4), 'No. 29: bağlı nota uzar, yeniden basılmaz');
  const withAcc = order.filter((x) => x.level >= 2 && x.level <= 4).every((x) => BEYER.song(x.level, x.group, x.no).notes.some((st) => st.a));
  check(withAcc, 'No. 1–11: her parçada öğretmen eşliği var');
  check(errs === 0, 'her alıştırma okunuyor ve her ölçü tam', firstErr || 'tümü');
  check(noFinger === 0 && outOfPos === 0, 'her basışın parmağı var (1–5)', `${noFinger} eksik, ${outOfPos} aralık dışı`);
  // Tekrarlar açıldıktan sonra sağ el, sol el ve eşlik aynı uzunlukta olmalı (yoksa kayarlar)
  const { parseVoice } = await import('./src/core/notation.js');
  let drift = 0, driftAt = '';
  for (const lv of BEYER.levels) for (const g of lv.groups || []) g.list.forEach((ex, i) => {
    const lens = [ex.r, ex.l, ...[].concat(ex.a || [])].filter(Boolean)
      .map((src) => { const ev = parseVoice(src, ex.meter, 'x'); return ev.length ? ev.at(-1).t + ev.at(-1).d : 0; });
    if (new Set(lens).size > 1) { drift++; driftAt ||= `${lv.id}${g.key} ${ex.label || i + 1}: ${lens.join('/')}`; }
  });
  check(drift === 0, 'her parçada eller ve eşlik aynı uzunlukta (tekrarlar dahil)', driftAt || 'tümü');
  const s1 = BEYER.song(1, 'R', 1);
  check(s1.notes[0].r[0] === 72 && s1.notes.reduce((a, x) => a + x.d, 0) === 12, 'Sağ el 1: Do5 ile başlar, tekrarla 12 vuruş');
}

// ── 9. Parçalar ───────────────────────────────────────────────────────────
console.log('\n── 9. Parçalar ──');
{
  const { parseVoice } = await import('./src/core/notation.js');
  const order = PIECES.order();
  let errs = 0, firstErr = '', noFinger = 0, drift = 0;
  for (const it of order) {
    try {
      const sg = PIECES.song(it.level, it.group, it.no);
      for (const st of sg.notes) for (const h of ['r', 'l']) if (st[h] && !st['f' + h]) noFinger++;
    } catch (e) { errs++; firstErr ||= e.message; }
  }
  for (const lv of PIECES.levels) for (const g of lv.groups) g.list.forEach((ex) => {
    const lens = [ex.r, ex.l].filter(Boolean).map((src) => { const ev = parseVoice(src, ex.meter, 'x').filter((e) => !e.thumb); return ev.at(-1).t + ev.at(-1).d; });
    if (new Set(lens).size > 1) drift++;
  });
  check(order.length === 8, 'Sarı Gelin: 8 adım (sağ el A, B, tamamı · sol el · iki el A, B, yavaş, tempo)', String(order.length));
  check(errs === 0, 'Sarı Gelin: her ölçü tam (6/8 = 3 vuruş)', firstErr || 'tümü');
  check(noFinger === 0, 'Sarı Gelin: her basışın parmağı var');
  check(drift === 0, 'Sarı Gelin: iki el aynı uzunlukta');
  // Ezgi kaynakla aynı (Commons: nota + CC0 MIDI): ilk iki ölçü ve 17 ölçü
  const full = PIECES.song(1, 'R', 3);
  const mel = full.notes.filter((x) => x.r).map((x) => x.r[0]);
  const beats = full.notes.reduce((a, x) => a + x.d, 0);
  check(mel.slice(0, 10).join() === [62, 62, 62, 69, 69, 70, 67, 67, 65, 69].join() && beats === 51,
    'Sarı Gelin: ezgi kaynakla aynı başlar (Re Re Re La | La Si♭ Sol Sol Fa La), 17 ölçü', `${beats / 3} ölçü`);
  check(mel.filter((m) => m === 68).length === 2 && Math.min(...mel) === 62 && Math.max(...mel) === 72, 'Sarı Gelin: aralık Re4–Do5, B bölümünde iki La♭');
}

console.log(`\n${fail === 0 ? '✅ Tüm kontroller geçti' : `❌ ${fail} kontrol başarısız`}`);
process.exit(fail ? 1 : 0);
