// ── Rigli karakter sürücüsü: piyano ───────────────────────────────────────
// Mixamo "Piano Playing" modelinin kemiklerini sürer. İki kol ve on parmak
// de tuşlara göre ÇÖZÜLÜR:
//   • kol      → iki eklemli analitik IK ile bilek hedefine (solveElbow + aimBone)
//   • el       → yönelim PİYANODAN türetilir (parmaklar tuşlar boyunca, avuç aşağı)
//   • parmak   → parmak başına iki boğumlu IK; basılan parmağın ucu tuşun yüzeyine,
//                boştakiler tuşların hemen üstüne
//
// TASARIM KURALI (gitardan ders): elin yönelimi poza göre MİRAS ALINMAZ,
// enstrümandan türetilir. Klip yalnızca iki şeyi verir: oturuş (alt gövde, omurga)
// ve klavyenin nereye kurulacağı (kalça ve parmak uçlarının ölçülmüş yerleri).
//
// Düzen (`layout`) klipten ölçülür:
//   • çalanın yönü  = omuz çizgisinden (sol→sağ omuz); ileri = yukarı × omuz
//   • tuş yüksekliği= klip boyunca parmak uçlarının ortalama yüksekliği
//   • klavye önü    = parmak uçlarının ortalama ileri mesafesi − tuşa dokunma payı
//   • orta Do       = kalçanın hizasında
//
// Gövde eğilmesi: eller gövdeden uzaktaki tuşlara (ör. Beyer'de sol el orta Do'nun
// üstünde) uzanınca kol tek başına yetişmez. Gerçek piyanist gibi gövde o yana eğilir
// ve döner; her karede iki elin de yetişeceği EN KÜÇÜK eğilme/dönme aranır (`_leanGoal`).

import * as THREE from 'three';
import { solveElbow } from './performer.js';
import { FINGER_BONE_KEYS } from './character.js';
import { SPEC, keyX, keyPoint } from './piano.js';
import { isBlack } from '../core/tuning.js';
import { assignFingers, centerFor, FINGER_X, START_CENTER } from '../core/fingering.js';

const STEP = SPEC.whiteW;

// Boştaki parmak ucu tuş yüzeyinin bu kadar üstünde asılı durur (m)
const HOVER = 0.016;
// Uç kemik, parmak yastığının yüzeyinde değil ~6 mm İÇİNDE durur
const TIP_PAD = 0.006;
// El yatay değil, parmaklar tuşlara doğru hafif eğik gelir
const HAND_TILT = 0.25;
// Bilek yeri ELİN ÖLÇÜSÜNDEN türetilir (`_deriveWristOffset`): orta parmak tuşa
// değerken parmağın tam boyunun bu oranı kadar uzanması istenir. Sabit bir bilek
// ofseti parmakları kendi üstüne katlıyordu (kök, uca 17 mm kalıyordu).
const FINGER_REACH = 0.72;   // kök→uç mesafesi / (L1+L2); 1.0 = düz parmak
const FINGER_SLOPE = 0.61;   // kökten uca bakış açısı (rad ≈ 35°), aşağı doğru
// Parmakların tuşa dokunduğu yerin ön kenara göre kayması (+z çalana doğru)
// başparmak tuşun ön kenarına yakın, serçe kısa olduğu için biraz önde basar
const FINGER_Z = [0.030, 0.005, 0, 0.005, 0.020];
// Başparmak basarken bileğin tuşlara doğru ilerlemesi / alçalması (m)
const THUMB_LEAN_Z = 0.019, THUMB_LEAN_Y = 0.004;
// Gövde eğilmesi sınırları (rad) ve kolun "rahat" uzanma oranı (omuz→bilek / kol boyu)
const LEAN_ROLL_MAX = 0.40, LEAN_YAW_MAX = 0.55, ARM_COMFORT = 0.93;
const SPINE_KEYS = ['Spine', 'Spine1', 'Spine2'];
// Taburede yana kayma: iki elin ortası bu kadar (m) dışarıdaysa çalan o yana kayar (en çok SLIDE_MAX)
const SLIDE_FREE = 0.06, SLIDE_GAIN = 0.7, SLIDE_MAX = 0.12;


const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const wp = (b, out = new THREE.Vector3()) => b.getWorldPosition(out);

/** Bir kemiği, çocuğunun dünya `target` noktasına bakacak şekilde döndür */
export function aimBone(bone, rest, targetWorld) {
  if (!bone || !rest) return;
  bone.updateWorldMatrix(true, false);
  const parentQuat = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  const desired = bone.getWorldPosition(new THREE.Vector3())
    .negate().add(targetWorld).normalize()
    .applyQuaternion(parentQuat.invert()); // ebeveyn uzayına çevir
  const restDir = rest.childDir.clone().applyQuaternion(rest.quat);
  const delta = new THREE.Quaternion().setFromUnitVectors(restDir, desired);
  bone.quaternion.copy(delta.multiply(rest.quat));
  bone.updateWorldMatrix(false, true);
}

/** İki yön (ileri, yan) → dik, sağ-elli taban kuaterniyonu */
function frameQuat(fwd, side) {
  const f = fwd.clone().normalize();
  const s = side.clone().addScaledVector(f, -side.dot(f)).normalize();
  const n = new THREE.Vector3().crossVectors(f, s);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, s, n));
}

export class RiggedPerformer {
  /**
   * @param {THREE.Object3D} parent sahne
   * @param {object} character      character.js loadCharacter() çıktısı
   */
  constructor(parent, character) {
    this.bones = character.bones;
    this.root = character.root;
    this.parent = parent;
    parent.add(this.root);
    this.time = 0;
    this.piano = null;

    this.root.traverse((o) => {
      if (o.isMesh || o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; }
    });

    this._applyBasePose(character.animations);
    this._captureRest();
    this.spine = SPINE_KEYS.map((k) => this.bones[k]).filter(Boolean);
    this.spineRest = this.spine.map((b) => b.quaternion.clone());
    this.lean = { roll: 0, yaw: 0, slide: 0 };
    this.hipsRest = this.bones.Hips ? this.bones.Hips.position.clone() : null;
    this._deriveWristOffset();
    this.hands = ['Left', 'Right'].map((side) => this._newHand(side));
  }

  // ── Kurulum ────────────────────────────────────────────────────────────

  /**
   * Taban poz: klibin ilk karesi. Klip PİYANO çalan oturan bir karakter olduğu
   * için bacaklar, kalça ve omurga olduğu gibi kalır. Aynı zamanda klip boyunca
   * parmak uçları örneklenir: klavyenin yüksekliği ve uzaklığı oradan çıkar.
   * `?pose=<ad|index>` ile klip seçilir, `?pose=off` klipsiz (T-pose) bırakır.
   */
  _applyBasePose(animations = []) {
    const pick = new URLSearchParams(location.search).get('pose');
    let clip = null;
    if (pick !== 'off' && animations.length) {
      if (pick) clip = animations[Number(pick)] || animations.find((a) => a.name === pick);
      clip = clip
        || animations.find((a) => /piano|sit|otur|play/i.test(a.name))
        || animations.find((a) => a.duration > 0 && a.tracks.length > 0)
        || animations[0];
    }

    this.samples = null;
    if (clip && clip.tracks.length) {
      const mixer = new THREE.AnimationMixer(this.root);
      mixer.clipAction(clip).play();
      this.samples = this._sampleClip(mixer, clip);
      mixer.setTime(0); // poz = ilk kare; sonra klip bir daha OYNATILMAZ
      this.mixer = mixer;
      console.info(`[rig] taban poz "${clip.name}" klibinden alındı (${clip.duration.toFixed(1)} s)`);
    } else {
      console.warn('[rig] kullanılabilir klip yok — T-pose ile devam ediliyor, el yerleşimi bozuk olabilir');
    }
    this.root.updateWorldMatrix(true, true);
    this.layout = this._measureLayout();
  }

  /** Klibi seyrek örnekle; her örnekte kalçanın ve 8 parmak ucunun dünya konumu */
  _sampleClip(mixer, clip) {
    const out = [];
    const n = 12;
    for (let i = 0; i < n; i++) {
      mixer.setTime((clip.duration * i) / n);
      this.root.updateWorldMatrix(true, true);
      const tips = [];
      for (const side of ['Left', 'Right']) {
        for (let fi = 1; fi < 5; fi++) tips.push(wp(this._tipBone(FINGER_BONE_KEYS[side][fi])));
      }
      out.push({ hips: wp(this.bones.Hips), tips });
    }
    return out;
  }

  /** Zincirin ucu: son boğumun SONRAKİ kemiği (aynı adlı sarmalayıcı değil) */
  _tipBone(keys) {
    const last = this.bones[keys[2]] || this.bones[keys[1]] || this.bones[keys[0]];
    return last.children.find((c) => c.isBone && c.name !== last.name) || last;
  }

  /** Çalanın baktığı yön, yanı ve klavyenin yeri — hepsi ölçümden gelir */
  _measureLayout() {
    const B = this.bones;
    const L = wp(B.LeftArm), R = wp(B.RightArm);
    const side = R.clone().sub(L).setY(0).normalize();    // çalanın SAĞI
    const fwd = new THREE.Vector3().crossVectors(UP, side).normalize();
    const hips = wp(B.Hips);

    let keyTopY = 0.74, frontFwd = 0.32;
    if (this.samples) {
      let ySum = 0, fSum = 0, cnt = 0;
      for (const s of this.samples) {
        for (const t of s.tips) {
          ySum += t.y;
          fSum += _v.copy(t).sub(s.hips).dot(fwd);
          cnt++;
        }
      }
      keyTopY = THREE.MathUtils.clamp(ySum / cnt - TIP_PAD, 0.66, 0.76); // standart piyano ~0.73
      frontFwd = THREE.MathUtils.clamp(fSum / cnt - SPEC.contactWhite, 0.20, 0.36);
    }

    // Piyano yerel tabanı: x = çalanın sağı, y = yukarı, z = çalana doğru
    const quat = new THREE.Quaternion().setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(side, UP.clone(), fwd.clone().negate()));
    const frontPos = hips.clone().addScaledVector(fwd, frontFwd);
    frontPos.y = keyTopY;
    return { side, fwd, quat, frontPos, keyTopY, frontFwd, hips };
  }

  /** Kol uzunlukları, kalan pozlar, el çerçevesi ve parmak zincirleri */
  _captureRest() {
    const B = this.bones;
    this.root.updateWorldMatrix(true, true);
    const dist = (a, b) => wp(a).distanceTo(wp(b));
    this.limb = {};

    for (const side of ['Left', 'Right']) {
      const A = B[`${side}Arm`], F = B[`${side}ForeArm`], H = B[`${side}Hand`];
      const handQuatInv = H.getWorldQuaternion(new THREE.Quaternion()).invert();
      const m1 = B[`${side}HandMiddle1`], i1 = B[`${side}HandIndex1`], p1 = B[`${side}HandPinky1`];

      // Elin kendi uzayında: ileri = bilek→orta parmak kökü, yan = işaret→serçe kökü
      const fwdLocal = wp(m1).sub(wp(H)).applyQuaternion(handQuatInv);
      const sideLocal = wp(p1).sub(wp(i1)).applyQuaternion(handQuatInv);
      const frameInv = frameQuat(fwdLocal, sideLocal).invert();

      this.limb[side] = {
        L1: dist(A, F), L2: dist(F, H),
        armRest: { quat: A.quaternion.clone(), childDir: F.position.clone().normalize() },
        foreRest: { quat: F.quaternion.clone(), childDir: H.position.clone().normalize() },
        frameInv,
        fingers: FINGER_BONE_KEYS[side].map((keys) => this._captureFinger(keys)),
      };
    }
  }

  /**
   * Parmak zincirinin ölçüleri. Uç boğum klipteki kıvrımında KİLİTLİ kalır
   * (doğal kemerli parmak), L2 buna göre ölçülür; orta boğumu hedefe doğrultunca
   * parmak ucu tam hedefe oturur.
   */
  _captureFinger(keys) {
    const B = this.bones;
    const prox = B[keys[0]], mid = B[keys[1]], dist = B[keys[2]];
    const tip = this._tipBone(keys);
    prox.updateWorldMatrix(true, true);
    const L1 = wp(prox).distanceTo(wp(mid));
    const L2 = wp(mid).distanceTo(wp(tip));
    const tipLocal = mid.worldToLocal(wp(tip));
    return {
      prox, mid, dist, tip, L1, L2,
      proxRest: { quat: prox.quaternion.clone(), childDir: mid.position.clone().normalize() },
      midRest: { quat: mid.quaternion.clone(), childDir: tipLocal.normalize() },
      distalQuat: dist.quaternion.clone(),
    };
  }

  /**
   * Bileğin parmak ucuna göre yeri (rise: yukarı, back: çalana doğru).
   *   bilek = uç − el·yön − uzanma·bakış      (kök = bilek + el·yön)
   * El boyu (bilek→orta parmak kökü) ve orta parmağın boyu modelden ölçülür.
   */
  _deriveWristOffset() {
    const B = this.bones;
    let h = 0, reach = 0;
    for (const side of ['Left', 'Right']) {
      h += wp(B[`${side}Hand`]).distanceTo(wp(B[`${side}HandMiddle1`])) / 2;
      const m = this.limb[side].fingers[2];
      reach += FINGER_REACH * (m.L1 + m.L2) / 2;
    }
    const d = new THREE.Vector3(0, -HAND_TILT, -1).normalize();
    this.wristRise = TIP_PAD - h * d.y + reach * Math.sin(FINGER_SLOPE);
    this.wristBack = h * -d.z + reach * Math.cos(FINGER_SLOPE);
    this.handLen = h;
  }

  _newHand(side) {
    return {
      side,
      dir: side === 'Right' ? 1 : -1,      // sağ elde parmak numarası arttıkça nota tizleşir
      center: START_CENTER[side],          // 3. parmağın (orta) yerel x'i — karar
      wrist: null,                         // yumuşatılmış bilek (piyano yerel)
      notes: [],                           // basılı: {midi, finger, releaseAt}
      tips: Array.from({ length: 5 }, () => ({ pos: null })),
      elbowHint: new THREE.Vector3(),
    };
  }

  /**
   * Piyanoyu yerleştir ve çalanın altına tabure kur. Piyano, `createPiano`
   * ile `layout.keyTopY` kadar zemine mesafeyle yaratılmış olmalıdır.
   */
  attachPiano(piano) {
    this.piano = piano;
    const g = piano.group;
    g.position.copy(this.layout.frontPos);
    g.quaternion.copy(this.layout.quat);
    // Orta Do, kalçanın hizasında kalsın: grup konumu zaten kalçadan türedi
    g.updateWorldMatrix(true, true);
    this._buildBench(this.parent);

    for (const hand of this.hands) {
      hand.wrist = this._wristGoal(hand, hand.center).clone();
      for (let fi = 0; fi < 5; fi++) hand.tips[fi].pos = this._hoverGoal(hand, fi, hand.wrist);
    }
    this.update(0.0001);
  }

  /** Oturulan tabure: kalçanın altında, uyluğun altına gelen sade bir bank */
  _buildBench(parent) {
    const B = this.bones;
    const hips = this.layout.hips;
    const thighY = wp(B.LeftUpLeg).y;
    const topY = thighY - 0.075;
    const g = new THREE.Group();
    g.name = 'tabure';
    const wood = new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.35, metalness: 0.1 });
    const pad = new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: 0.7 });

    const W = 0.58, D = 0.32;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, D), pad);
    const center = hips.clone().addScaledVector(this.layout.fwd, 0.03);
    seat.position.set(center.x, topY - 0.03, center.z);
    seat.quaternion.copy(this.layout.quat);
    g.add(seat);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, topY - 0.06, 0.04), wood);
      const off = new THREE.Vector3(sx * (W / 2 - 0.04), 0, sz * (D / 2 - 0.04))
        .applyQuaternion(this.layout.quat);
      leg.position.set(center.x + off.x, (topY - 0.06) / 2, center.z + off.z);
      g.add(leg);
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    parent.add(g);
    this.bench = g;
    this.benchTopY = topY;
  }

  // ── Çalma ──────────────────────────────────────────────────────────────

  /**
   * Parmak ataması: hangi parmak hangi notaya basacak. Bir el için, basılacak
   * notaların (artan) YERLEŞİM maliyeti en düşük çözümü.
   *   tek nota  → elin şu anki yerine en yakın parmak (siyah tuşta başparmak/serçe sakınılır)
   *   2 nota    → yakınsa 2-3, üçlüde 1-3, daha açıkta 1-5
   *   3/4/5 nota→ 1-3-5 / 1-2-3-5 / 1-2-3-4-5
   * Sol elde numaralar tersinedir (serçe en pes notada).
   */
  _assign(hand, midis) {
    return assignFingers(hand.dir, midis, hand.center);
  }


  /**
   * Bir adımı çal: notaları ellere dağıt, parmakları ata, tuşlara bastır.
   * @param {{right:number[], left:number[], holdR?:number, d:number}} ev songs.js/resolveNote çıktısı
   * @param {number} beatSec  bir vuruşun saniyesi
   */
  playStep(ev, beatSec = 0.6) {
    if (!this.piano) return;
    for (const hand of this.hands) {
      const midis = [...(hand.side === 'Right' ? ev.right : ev.left)].sort((a, b) => a - b);
      if (!midis.length) continue;
      const beats = hand.side === 'Right' ? (ev.holdR ?? ev.d) : (ev.holdL ?? ev.d);
      const hold = Math.max(0.08, beats * beatSec * 0.92);

      this._releaseHand(hand);
      const given = hand.side === 'Right' ? ev.fingersR : ev.fingersL;
      const src = hand.side === 'Right' ? ev.right : ev.left;
      let fingers, center;
      if (given && given.length === src.length && given.every((f) => f >= 1 && f <= 5)) {
        // şov zaman çizelgesinden gelen parmaklar (notalarla aynı sırada) → artan notaya göre diz
        const byMidi = new Map(src.map((m, k) => [m, given[k]]));
        fingers = midis.map((m) => byMidi.get(m));
        center = centerFor(hand.dir, midis, fingers);
      } else ({ fingers, center } = this._assign(hand, midis));
      hand.center = center;
      midis.forEach((midi, i) => {
        hand.notes.push({ midi, finger: fingers[i] - 1, releaseAt: this.time + hold });
        this.piano.press(midi, 0.85);
      });
    }
  }

  _releaseHand(hand) {
    for (const n of hand.notes) this.piano.release(n.midi);
    hand.notes.length = 0;
  }

  /** Hepsini bırak; eller boşta durur */
  releaseAll() {
    for (const h of this.hands) this._releaseHand(h);
  }

  // ── Hedefler (piyano yerel uzayı) ─────────────────────────────────────

  /**
   * Boşta (asılı) parmak ucu hedefi: BİLEĞE göre, referans duruşun aynısı.
   * Eller siyah tuşa çıkıp tuşlara yaklaşınca asılı parmaklar da birlikte
   * gelir; sabit bir tuş hedefi olsaydı parmaklar kendi üstüne katlanırdı
   * (ölçüldü: kök uca 40 mm, boğum 144°).
   */
  _hoverGoal(hand, fi, wrist) {
    return new THREE.Vector3(
      wrist.x + hand.dir * FINGER_X[fi] * STEP,
      wrist.y - this.wristRise + HOVER + TIP_PAD,
      wrist.z - this.wristBack + FINGER_Z[fi],
    );
  }

  /** Bilek hedefi: parmak uçlarının üstünde ve çalana doğru geride */
  _wristGoal(hand, centerX) {
    let z = -SPEC.contactWhite, y = 0, black = false;
    if (hand.notes.length) {
      z = 0;
      for (const n of hand.notes) {
        const p = keyPoint(n.midi);
        z += p.z; if (isBlack(n.midi)) black = true;
      }
      z /= hand.notes.length;
    } else {
      y += 0.012;                       // boşta el biraz kalkık
    }
    // Başparmak basarken el tuşlara doğru ilerler: başparmağın kökü bileğe yakın
    // olduğu için aksi halde ucu tuşa 15–20 mm kısa kalıyordu (ölçüldü)
    const thumb = hand.notes.find((n) => n.finger === 0);
    if (thumb) {
      z -= THUMB_LEAN_Z * (isBlack(thumb.midi) ? 1.8 : 1);
      y -= THUMB_LEAN_Y;
    }
    return new THREE.Vector3(centerX, y + this.wristRise + (black ? SPEC.blackH : 0), z + this.wristBack);
  }

  /** Basılı parmağın ucu: tuşun O ANKİ yüzeyi (tuş iniyorsa parmak onunla iner) */
  _pressGoal(note) {
    const k = this.piano.keys.get(note.midi);
    const p = keyPoint(note.midi);
    const black = isBlack(note.midi);
    const arm = SPEC.whiteLen + p.z;                               // pivottan temas noktasına
    const drop = arm * Math.sin(k.depth * (black ? SPEC.pressAngleBlack : SPEC.pressAngleWhite));
    p.y += TIP_PAD - drop;
    p.z += FINGER_Z[note.finger];
    return p;
  }

  // ── Her kare ───────────────────────────────────────────────────────────

  update(dt = 0.016) {
    if (!this.piano) return;
    this.time += dt;

    for (const hand of this.hands) {
      // Süresi dolan tuşları bırak
      for (let i = hand.notes.length - 1; i >= 0; i--) {
        if (hand.notes[i].releaseAt <= this.time) {
          this.piano.release(hand.notes[i].midi);
          hand.notes.splice(i, 1);
        }
      }

      const kWrist = 1 - Math.exp(-dt * 16), kTip = 1 - Math.exp(-dt * 34);
      hand.wrist.lerp(this._wristGoal(hand, hand.center), kWrist);

      for (let fi = 0; fi < 5; fi++) {
        const note = hand.notes.find((n) => n.finger === fi);
        const goal = note ? this._pressGoal(note) : this._hoverGoal(hand, fi, hand.wrist);
        hand.tips[fi].pos.lerp(goal, kTip);
      }
    }

    // Taburede kayma: ellerin ortası klavyenin bir yanına kaydıysa gövde de o yana kayar
    if (this.hipsRest) {
      const midX = (this.hands[0].wrist.x + this.hands[1].wrist.x) / 2;
      const ex = Math.sign(midX) * Math.max(0, Math.abs(midX) - SLIDE_FREE);
      const goal = THREE.MathUtils.clamp(ex * SLIDE_GAIN, -SLIDE_MAX, SLIDE_MAX);
      this.lean.slide += (goal - this.lean.slide) * (dt >= 0.5 ? 1 : 1 - Math.exp(-dt * 5));
      const H = this.bones.Hips;
      H.position.copy(this.hipsRest);
      // dünya yönündeki kaymayı kalçanın ebeveyn uzayına çevir
      H.parent.updateWorldMatrix(true, false);
      const pw = H.parent.localToWorld(this.hipsRest.clone()).addScaledVector(this.layout.side, this.lean.slide);
      H.position.copy(H.parent.worldToLocal(pw));
      H.updateWorldMatrix(false, false);
    }

    // Gövde: iki elin de yetişeceği en küçük eğilme; yumuşakça oraya gider
    if (this.spine.length) {
      const goal = this._leanGoal();
      const k = dt >= 0.5 ? 1 : 1 - Math.exp(-dt * 8);
      this.lean.roll += (goal.roll - this.lean.roll) * k;
      this.lean.yaw += (goal.yaw - this.lean.yaw) * k;
      this._applyLean(this.lean.roll, this.lean.yaw);
    }
    for (const hand of this.hands) this._solveHand(hand);
  }

  /** Omurgayı (Spine, Spine1, Spine2) eşit paylarla eğ (ileri ekseni) ve döndür (dikey) */
  _applyLean(roll, yaw) {
    const n = this.spine.length;
    const qr = new THREE.Quaternion().setFromAxisAngle(this.layout.fwd, roll / n);
    const qy = new THREE.Quaternion().setFromAxisAngle(UP, yaw / n);
    const part = qy.multiply(qr);
    this.spine.forEach((b, i) => {
      b.quaternion.copy(this.spineRest[i]);
      b.parent.updateWorldMatrix(true, false);
      const P = b.parent.getWorldQuaternion(new THREE.Quaternion());
      // dünya uzayındaki dönüşü ebeveyn uzayına çevir: P⁻¹ · R · P · dinlenme
      b.quaternion.copy(P.clone().invert().multiply(part).multiply(P).multiply(this.spineRest[i]));
      b.updateWorldMatrix(false, false);
    });
  }

  /**
   * İki elin bileği omuzdan kol boyunun ARM_COMFORT katından uzaksa gövde yardım eder.
   * Kaba ızgara + ince arama: maliyet = yetişememe² (baskın) + küçük eğilme tercihi.
   */
  _leanGoal() {
    const g = this.piano.group;
    g.updateWorldMatrix(true, false);
    const targets = this.hands.map((h) => ({
      side: h.side, w: g.localToWorld(h.wrist.clone()),
      reach: ARM_COMFORT * (this.limb[h.side].L1 + this.limb[h.side].L2),
    }));
    const cost = (roll, yaw) => {
      this._applyLean(roll, yaw);
      let c = 0;
      for (const t of targets) {
        const sh = this.bones[`${t.side}Arm`];
        sh.updateWorldMatrix(true, false);
        const over = wp(sh).distanceTo(t.w) - t.reach;
        if (over > 0) c += over * over * 1e4;
      }
      return c + 0.02 * (roll * roll + yaw * yaw);
    };
    let best = { roll: 0, yaw: 0, c: cost(0, 0) };
    if (best.c > 1e-3) {
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
        const roll = (i / 4) * LEAN_ROLL_MAX, yaw = (j / 4) * LEAN_YAW_MAX;
        const c = cost(roll, yaw);
        if (c < best.c) best = { roll, yaw, c };
      }
      // ince arama: en iyinin çevresinde yarım adımlar
      const dr = LEAN_ROLL_MAX / 8, dy = LEAN_YAW_MAX / 8;
      for (const [a, b] of [[dr, 0], [-dr, 0], [0, dy], [0, -dy], [dr, dy], [-dr, -dy], [dr, -dy], [-dr, dy]]) {
        const roll = THREE.MathUtils.clamp(best.roll + a, -LEAN_ROLL_MAX, LEAN_ROLL_MAX);
        const yaw = THREE.MathUtils.clamp(best.yaw + b, -LEAN_YAW_MAX, LEAN_YAW_MAX);
        const c = cost(roll, yaw);
        if (c < best.c) best = { roll, yaw, c };
      }
    }
    return best;
  }

  /** Bir elin tüm zincirini çöz: kol → el → parmaklar */
  _solveHand(hand) {
    const { side } = hand;
    const B = this.bones, limb = this.limb[side], g = this.piano.group;
    g.updateWorldMatrix(true, false);

    // 1. Kol: bilek dünya hedefi
    const wrist = g.localToWorld(hand.wrist.clone());
    const outward = this.layout.side.clone().multiplyScalar(hand.dir);
    hand.elbowHint.copy(outward).multiplyScalar(0.7).addScaledVector(UP, -1);
    const arm = B[`${side}Arm`], fore = B[`${side}ForeArm`];
    arm.updateWorldMatrix(true, false);
    const elbow = solveElbow(wp(arm), wrist, limb.L1, limb.L2, hand.elbowHint);
    aimBone(arm, limb.armRest, elbow);
    aimBone(fore, limb.foreRest, wrist);

    // 2. El yönelimi: parmaklar tuşlar boyunca, avuç aşağı — piyanodan türetilir
    const hb = B[`${side}Hand`];
    const fwdW = new THREE.Vector3(0, -HAND_TILT, -1).applyQuaternion(g.quaternion);
    const sideW = new THREE.Vector3(hand.dir, 0, 0).applyQuaternion(g.quaternion);
    const qW = frameQuat(fwdW, sideW).multiply(limb.frameInv);
    hb.parent.updateWorldMatrix(true, false);
    hb.quaternion.copy(hb.parent.getWorldQuaternion(_q).invert().multiply(qW));
    hb.updateWorldMatrix(false, true);

    // 3. Parmaklar: ucu hedefte, orta boğum yukarı kabarır
    const hint = UP.clone();
    for (let fi = 0; fi < 5; fi++) {
      const ch = limb.fingers[fi];
      const target = g.localToWorld(hand.tips[fi].pos.clone());
      ch.dist.quaternion.copy(ch.distalQuat);
      ch.prox.updateWorldMatrix(true, false);
      const knee = solveElbow(wp(ch.prox), target, ch.L1, ch.L2, hint);
      aimBone(ch.prox, ch.proxRest, knee);
      aimBone(ch.mid, ch.midRest, target);
    }
  }

  /** Bir parmağın ucunun şu anki dünya konumu (doğrulama ve kamera için) */
  fingerTipWorld(side, fi) {
    const ch = this.limb[side].fingers[fi];
    ch.tip.updateWorldMatrix(true, false);
    return wp(ch.tip);
  }

  dispose() {
    this.releaseAll();
    this.root.removeFromParent();
    if (this.bench) this.bench.removeFromParent();
  }
}
