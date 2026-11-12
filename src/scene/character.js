// ── Karakter modeli yükleyici ─────────────────────────────────────────────
// `public/models/` içindeki rigli insan modelini bulur, yükler ve normalize eder.
// Model YOKSA sessizce null döner — uygulama yalnız piyanoyla çalışmaya devam
// eder, konsola hata değil bilgi mesajı düşer.
//
// Kullanım:
//   1. mixamo.com → giyimli bir karakter + "Piano Playing" klibi → FBX Binary, With Skin
//   2. Dosyayı `public/models/character.fbx` olarak kaydet
//   3. Sayfayı yenile — konsolda kemik envanteri görünür
//
// Başka bir dosya adı kullanmak istersen: `?model=dosyaadi.fbx`

// NOT: FBXLoader/GLTFLoader ~250 kB tutar ve model yoksa hiç gerekmez.
// Bu yüzden statik değil, dosya bulunduktan SONRA dinamik import edilirler.

import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const MODEL_DIR = 'models/';
const TARGET_HEIGHT = 1.70; // metre — sahne gerçek ölçekte

// Aranacak dosya adları (ilk bulunan kullanılır)
const CANDIDATES = [
  'character.fbx', 'character.glb', 'character.gltf',
  'model.fbx', 'model.glb',
  'remy.fbx', 'Remy.fbx', 'ty.fbx', 'Ty.fbx',
];

// Mixamo iskeletinde beklediğimiz kemikler. Anahtar = kodda kullandığımız ad.
export const BONE_KEYS = [
  'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head',
  'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
  'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot',
];

// İki elin parmakları — piyanoda hepsi tuşa basar. Sıra: 0 = başparmak .. 4 = serçe.
// Her zincir: ilk boğum (kök), orta boğum, uç boğum; ucun kendisi 3. kemiğin çocuğu.
const FINGER_NAMES = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
/** @param {'Left'|'Right'} side */
export const fingerKeys = (side) =>
  FINGER_NAMES.map((f) => [1, 2, 3].map((j) => `${side}Hand${f}${j}`));
export const FINGER_BONE_KEYS = { Left: fingerKeys('Left'), Right: fingerKeys('Right') };

/** "mixamorig:LeftHandIndex1" / "mixamorigLeftHandIndex1" → "lefthandindex1" */
function normalizeBoneName(name) {
  return String(name)
    .replace(/^mixamorig[\d]*[:_.\s-]*/i, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
}

/** Dosya gerçekten var mı? Vite eksik dosya için 404 döner. */
async function exists(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    // SPA fallback'e karşı koruma: HTML dönerse model değildir
    const type = res.headers.get('content-type') || '';
    return !type.includes('text/html');
  } catch {
    return false;
  }
}

async function loadByExtension(url) {
  const ext = url.split('.').pop().toLowerCase();
  const loader = ext === 'fbx'
    ? new (await import('three/addons/loaders/FBXLoader.js')).FBXLoader()
    : new (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader();
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (result) => {
        // FBXLoader doğrudan Group döner, GLTFLoader { scene, animations }
        const root = result.isObject3D ? result : result.scene;
        const animations = result.animations || [];
        resolve({ root, animations });
      },
      undefined,
      reject
    );
  });
}

/**
 * Modeli sahne ölçeğine normalize eder: boyu TARGET_HEIGHT'a çeker,
 * ayaklarını y=0'a oturtur, X/Z merkezine alır.
 */
function normalize(root) {
  root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  if (size.y > 0) {
    const s = TARGET_HEIGHT / size.y; // Mixamo FBX cm birimindedir → s ≈ 0.01
    root.scale.multiplyScalar(s);
  }
  root.updateWorldMatrix(true, true);
  const box2 = new THREE.Box3().setFromObject(root);
  const center = box2.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box2.min.y; // ayaklar yere
  return { originalHeight: size.y };
}

/**
 * SkinnedMesh/Skeleton bul, kemikleri normalize edilmiş adla haritala.
 *
 * DİKKAT — Mixamo "With Skin" FBX'inde her kemik adı ÜÇ KEZ geçer:
 *   mixamorig9RightArm        (animasyonun sürdüğü gerçek düğüm; konumu var)
 *     └ mixamorig9RightArm    (sıfır konumlu sarmalayıcı)
 *         └ mixamorig9RightArm (deri iskeletinin kemiği; çocuğu yok)
 * IK'nın sürmesi gereken en DIŞTAKİ düğümdür — içtekileri döndürmek sadece
 * derinin köşelerini bükerken ön kol ve eli yerinde bırakır. Ağaç gezintisi
 * ebeveyni önce ziyaret ettiği için ilk gelen kazanır.
 */
function mapBones(root) {
  const byName = new Map();
  let skinned = null;
  root.traverse((o) => {
    if (o.isSkinnedMesh && !skinned) skinned = o;
    if (o.isBone) {
      const key = normalizeBoneName(o.name);
      if (!byName.has(key)) byName.set(key, o);
    }
  });
  // Bazı modellerde kemikler sadece skeleton üzerinden erişilebilir
  if (skinned?.skeleton) {
    for (const b of skinned.skeleton.bones) {
      const key = normalizeBoneName(b.name);
      if (!byName.has(key)) byName.set(key, b);
    }
  }

  const bones = {};
  const missing = [];
  const want = [...BONE_KEYS, ...FINGER_BONE_KEYS.Left.flat(), ...FINGER_BONE_KEYS.Right.flat()];
  for (const key of want) {
    const bone = byName.get(normalizeBoneName(key));
    if (bone) bones[key] = bone;
    else missing.push(key);
  }
  return { bones, missing, skinned, boneCount: byName.size };
}

// ── Kıyafet ───────────────────────────────────────────────────────────────
// Eski model Mixamo "MocapGuy" idi: MOCAP KIYAFETİ ve yansıtıcı işaretçiler vardı.
// Şimdiki model (Ch31) kendi kıyafetini taşıyor, bu yüzden varsayılan `duz` —
// hiçbir şey boyanmaz. Mocap tipi bir model konursa model değiştirmeden
// yapılabilecekler:
//   • yansıtıcı işaretçileri gizle (mocap görüntüsünün asıl sebebi)
//   • gövde malzemesini istenen renge boya
// Renk `?wear=<önayar>` ile seçilir.
//
// GERÇEK kıyafet değişikliği için: mixamo.com'dan giyimli bir karakter indirip
// public/models/character.fbx üzerine yaz — pipeline kendiliğinden uyum sağlar.
export const OUTFITS = {
  siyah:   { name: 'Siyah tişört',   tint: 0x3a3a3e },
  lacivert:{ name: 'Lacivert gömlek', tint: 0x2f3f5c },
  bordo:   { name: 'Bordo kazak',     tint: 0x6b2f38 },
  bej:     { name: 'Bej gömlek',      tint: 0xbfa878 },
  beyaz:   { name: 'Beyaz tişört',    tint: 0xd8d8dc }, // referans videodaki gibi
  duz:     { name: 'Dokunma (orijinal)', tint: null },
};

// Ten sayılan kemikler: bunlara bağlı tepe noktaları BOYANMAZ.
// Geri kalan her yer (gövde, kollar, bacaklar) kıyafettir.
const SKIN_BONES = /head|neck|hand|thumb|index|middle|ring|pinky|eye|jaw|tongue/i;

/**
 * Kıyafeti uygula.
 *
 * SORUN: Modelde tek bir "Body_MAT" malzemesi hem TENİ hem MOCAP KIYAFETİNİ
 * kaplıyor. Malzemenin rengini değiştirmek yüzü de boyuyor; ilk deneme bu
 * yüzden bembeyaz (#cec6c6) kaldı.
 *
 * ÇÖZÜM: Tepe noktası renkleri. Her tepe noktasının hangi kemiklere ne kadar
 * bağlı olduğu (skinning ağırlıkları) modelde zaten var — baş/boyun/el
 * kemiklerine bağlı olanlar TEN, gerisi KIYAFET. Ten beyaz bırakılır (doku
 * olduğu gibi görünür), kıyafet istenen renkle çarpılır. Sınırlar ağırlığa
 * göre yumuşak geçer, keskin kesim olmaz.
 *
 * @param {THREE.Object3D} root
 * @param {string} preset OUTFITS anahtarı
 */
function applyOutfit(root, preset) {
  const outfit = OUTFITS[preset] || OUTFITS.lacivert;
  let hidden = 0, painted = 0, clothVerts = 0;

  root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];

    // Mocap işaretçileri: mocap görüntüsünün asıl sebebi, gizlenir
    mats.forEach((m) => {
      if (m && /reflector/i.test(m.name || '')) { m.visible = false; hidden++; }
    });

    if (!outfit.tint || !o.isSkinnedMesh || !o.skeleton) return;
    const geo = o.geometry;
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    if (!si || !sw) return;

    // Her tepe noktası için "ten olma" ağırlığı
    const bones = o.skeleton.bones;
    const isSkin = bones.map((b) => SKIN_BONES.test(b.name || ''));
    const n = geo.attributes.position.count;
    const colors = new Float32Array(n * 3);
    const tint = new THREE.Color(outfit.tint);

    for (let v = 0; v < n; v++) {
      let skinW = 0, totW = 0;
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(v, k);
        if (w <= 0) continue;
        totW += w;
        if (isSkin[si.getComponent(v, k)]) skinW += w;
      }
      const t = totW > 0 ? skinW / totW : 1;      // 1 = ten, 0 = kıyafet
      colors[v * 3]     = tint.r + (1 - tint.r) * t;
      colors[v * 3 + 1] = tint.g + (1 - tint.g) * t;
      colors[v * 3 + 2] = tint.b + (1 - tint.b) * t;
      if (t < 0.5) clothVerts++;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Malzeme PAYLAŞIMLI (dişler de aynısını kullanıyor) — klonlanır ki
    // vertexColors sadece bu mesh'te açılsın
    o.material = mats.map((m) => {
      if (!m || !/body/i.test(m.name || '')) return m;
      const c = m.clone();
      c.vertexColors = true;
      c.needsUpdate = true;
      painted++;
      return c;
    });
    if (!Array.isArray(mats)) o.material = o.material[0];
  });

  console.info(`[karakter] kıyafet "${outfit.name}": ${hidden} yansıtıcı gizlendi, ` +
    `${painted} malzeme boyandı, ${clothVerts} tepe noktası kıyafet sayıldı. ` +
    `Farklısı: ?wear=${Object.keys(OUTFITS).join('|')}`);
}

// Model (onlarca MB) bir kez indirilir ve çözülür; her görünüm (Şov, Karakter 3D)
// kendi iskeletini sürebilsin diye aynı modelin bir KOPYASINI alır. Geometri ve
// malzemeler paylaşılır, yalnız düğümler ve iskelet çoğaltılır.
let basePromise = null;

/** Dosyayı bul, yükle, ölçekle; el değmemiş asıl kopyayı döndür (yoksa null) */
async function loadBase() {
  const override = new URLSearchParams(location.search).get('model');
  const names = override ? [override] : CANDIDATES;

  let url = null;
  for (const name of names) {
    const candidate = MODEL_DIR + name;
    if (await exists(candidate)) { url = candidate; break; }
  }

  if (!url) {
    console.info(
      '[karakter] public/models/ içinde model bulunamadı — yalnız piyano gösterilecek.\n' +
      '           Beklenen adlardan biri: ' + CANDIDATES.join(', ')
    );
    return null;
  }

  let loaded;
  try {
    loaded = await loadByExtension(url);
  } catch (err) {
    console.warn(`[karakter] "${url}" yüklenemedi, yalnız piyano gösterilecek.`, err);
    return null;
  }

  const { root, animations } = loaded;
  const { originalHeight } = normalize(root);
  applyOutfit(root, new URLSearchParams(location.search).get('wear') || 'duz');
  const { missing, skinned, boneCount } = mapBones(root);

  console.group(`[karakter] ${url} yüklendi`);
  console.info(`ham boy: ${originalHeight.toFixed(2)} birim → ${TARGET_HEIGHT} m'ye ölçeklendi`);
  console.info(`iskelet: ${boneCount} kemik, SkinnedMesh: ${skinned ? 'var' : 'YOK'}`);
  console.info(`animasyon: ${animations.length} klip` +
    (animations.length ? ` (${animations.map((a) => a.name).join(', ')})` : ''));
  if (missing.length) console.warn('eksik kemikler:', missing.join(', '));
  console.groupEnd();

  return { root, animations };
}

/**
 * Karakterin kullanıma hazır bir kopyası. Model bulunamazsa null döner (hata fırlatmaz).
 * @returns {Promise<null | {root, animations, bones, missing, skinned, hasFingers}>}
 */
export async function loadCharacter() {
  basePromise ||= loadBase();
  const base = await basePromise;
  if (!base) return null;

  const root = cloneSkinned(base.root);
  const { bones, missing, skinned } = mapBones(root);
  const hasFingers = ['Left', 'Right'].every((side) =>
    FINGER_BONE_KEYS[side].every((chain) => chain.every((k) => bones[k])));
  if (!hasFingers) {
    console.warn('[karakter] Parmak kemikleri eksik: bu modelle tuşa basılamaz. ' +
      'Mixamo karakterlerinin çoğunda parmak kemiği vardır; başka bir karakter dene.');
  }
  return { root, animations: base.animations, bones, missing, skinned, hasFingers };
}
