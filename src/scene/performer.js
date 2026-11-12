// ── Ortak IK yardımcıları ─────────────────────────────────────────────────
// performer-piano.js kol ve parmak zincirlerini bunlarla çözer.

import * as THREE from 'three';

/**
 * İki eklemli analitik IK: omuz S'den hedef T'ye, üst kol L1 + ön kol L2.
 * hint: dirseğin bükülme yönü ipucu. Dirsek konumunu döndürür.
 * (Prosedürel elde uzuv silindirlerini, rigli modelde kemik yönlerini sürer.)
 */
export function solveElbow(S, T, L1, L2, hint) {
  const d = new THREE.Vector3().subVectors(T, S);
  let dist = d.length();
  dist = Math.min(dist, L1 + L2 - 0.005);
  const dir = d.normalize();
  const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0.0001, L1 * L1 - a * a));
  // hint'in dir üzerine dik bileşeni
  const perp = hint.clone().addScaledVector(dir, -hint.dot(dir)).normalize();
  return new THREE.Vector3().copy(S).addScaledVector(dir, a).addScaledVector(perp, h);
}

/** İki nokta arasına silindir yerleştir (prosedürel uzuvlar için) */
export function setBetween(mesh, a, b) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.scale.set(1, len, 1);
}
