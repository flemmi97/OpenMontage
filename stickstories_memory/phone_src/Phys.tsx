import * as THREE from "three";
import { V3, GF } from "./Town";
import { pose2 } from "./House";
import type { Rig2, P2 } from "./House";
// Real ground contact for flying characters: deterministic ragdoll-light, simulated once, then read per frame.
const DIRS = (() => { const d: THREE.Vector3[] = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) d.push(new THREE.Vector3(x, y, z).normalize()); return d; })();
const hullCache = new WeakMap<THREE.BufferGeometry, THREE.Vector3[]>();
const hull = (g: THREE.BufferGeometry) => { let h = hullCache.get(g); if (h) return h; const p = g.attributes.position, v = new THREE.Vector3(), best = DIRS.map(() => -Infinity), idx = DIRS.map(() => 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p as any, i); DIRS.forEach((d, k) => { const q = v.dot(d); if (q > best[k]) { best[k] = q; idx[k] = i; } }); }
  h = [...new Set(idx)].map((i) => new THREE.Vector3().fromBufferAttribute(p as any, i)); hullCache.set(g, h); return h; };
export const rigPoints = (r: Rig2): THREE.Vector3[] => { const o: THREE.Vector3[] = []; r.root.updateMatrixWorld(true); r.root.traverse((m) => { const q = m as THREE.Mesh; if (q.isMesh && q.visible) hull(q.geometry).forEach((v) => o.push(v.clone().applyMatrix4(q.matrixWorld))); }); return o; };
export const lowest = (r: Rig2, H: (x: number, z: number) => number = () => 0) => rigPoints(r).reduce((a, p) => Math.min(a, p.y - H(p.x, p.z)), Infinity);
export type Launch = { x: number; z: number; ry: number; v: [number, number, number]; spin: number; f0: number; G?: number };
export type Flight = { st: { p: THREE.Vector3; q: THREE.Quaternion; c: THREE.Vector3; air: number; wake: number }[]; hits: { f: number; v: number; x: number; z: number; y: number }[] };
export const flail = (f: number, i: number, a: number, wake: number): Partial<P2> => { const s = Math.sin; return {
  aL: [-0.4 * a - 0.15, -(0.95 + 1.35 * a) + 0.5 * a * s(f * 0.9 + i) - 0.25 * wake * s(f * 0.35 + i), -0.3], aR: [-0.4 * a - 0.15, 0.95 + 1.35 * a - 0.5 * a * s(f * 0.9 + i * 2) + 0.25 * wake * s(f * 0.3 + i), -0.3],
  lL: [-0.6 * a + 0.6 * a * s(f * 0.6 + i) - 0.3 * (1 - a), 0.25 + 0.35 * a], lR: [-0.6 * a - 0.6 * a * s(f * 0.6 + i), 0.15 + 0.45 * a], nod: -0.15 * (1 - a) * wake }; };
const C0 = new THREE.Vector3(0, 1.4, 0);
export const fly = (r: Rig2, i: number, L: Launch, fEnd: number, H: (x: number, z: number) => number): Flight => {
  const G = L.G ?? 0.02, st: Flight["st"] = [], hits: Flight["hits"] = []; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, L.ry, 0)); const c = V3(L.x, 1.4 + 0.02, L.z), v = V3(...L.v);
  const axis = V3(L.v[2], 0, -L.v[0]).normalize(); let w = L.spin, air = 0, landed = -1;
  for (let f = Math.ceil(L.f0); f <= fEnd; f++) {
    GF.f = f; // hair springs depend on the global frame: keep the simulation identical in every render tab
    v.y -= G; c.add(v); q.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, w));
    air = landed < 0 ? Math.min(1, air + 0.15) : Math.max(0, air - 0.09);
    if (landed >= 0) { const u = V3(0, 1, 0).applyQuaternion(q), t = V3(u.x, 0, u.z); if (t.length() < 0.15) t.set(L.v[0], 0, L.v[2]); t.normalize(); const tq = new THREE.Quaternion().setFromUnitVectors(u, t).multiply(q); const fr = V3(0, 0, 1).applyQuaternion(tq), side = V3(0, fr.y > -0.35 ? 1 : -1, 0); tq.premultiply(new THREE.Quaternion().setFromUnitVectors(fr, side)); q.slerp(tq, Math.min(0.24, 0.07 + 0.02 * (f - landed))); w *= 0.8; }
    const wake = landed >= 0 ? Math.min(1, Math.max(0, (f - landed - 22) / 10)) : 0;
    pose2(r, { x: 0, z: 0, y: 0, ground: false, ry: 0, ...flail(f, i, air, wake) }); r.root.quaternion.identity(); r.root.position.set(0, 0, 0); const P = rigPoints(r).map((p) => p.sub(C0));
    const gap = () => { let g = Infinity; const t = V3(0, 0, 0); for (const p of P) { t.copy(p).applyQuaternion(q).add(c); g = Math.min(g, t.y - H(t.x, t.z)); } return g; };
    // only a limb rests on a bench/rim while the body hangs in the air: slide off until the torso carries the weight
    if (landed >= 0) { const hc = H(c.x, c.z), t = V3(0, 0, 0), d = V3(0, 0, 0); let n = 0; for (const p of P) { t.copy(p).applyQuaternion(q); if (H(c.x + t.x, c.z + t.z) > hc + 0.15) { d.x += t.x; d.z += t.z; n++; } } if (n) { d.normalize(); if (d.length() < 0.1) d.set(L.v[0], 0, L.v[2]).normalize().negate(); c.x -= d.x * 0.11; c.z -= d.z * 0.11; } }
    let g = gap(); if (g < -0.75) { c.x -= v.x * 1.5; c.z -= v.z * 1.5; v.x *= -0.45; v.z *= -0.45; g = gap(); if (g < -0.75) { const x = c.x, z = c.z; let ok = false; for (let d = 0.1; d < 3 && !ok; d += 0.1) for (let k = 0; k < 12 && !ok; k++) { c.x = x + Math.cos(k * 0.5236) * d; c.z = z + Math.sin(k * 0.5236) * d; g = gap(); ok = g > -0.75; } if (!ok) { c.x = x; c.z = z; } } }
    if (landed >= 0 && f - landed > 26 && Math.abs(g) < 0.5) { c.y -= Math.max(-0.12, Math.min(0.12, g)); v.set(0, 0, 0); w = 0; }
    else if (g < 0) { c.y -= g; if (v.y < 0) { const im = -v.y; if (im > 0.07) hits.push({ f, v: im, x: c.x, z: c.z, y: H(c.x, c.z) }); if (landed < 0) landed = f; v.y = im > 0.07 ? im * 0.46 : 0; v.x *= im > 0.07 ? 0.65 : 0.8; v.z *= im > 0.07 ? 0.65 : 0.8; w *= 0.5; } }
    st.push({ c: c.clone(), q: q.clone(), p: C0.clone().applyQuaternion(q).negate().add(c), air, wake });
  } return { st, hits }; };
export const poseFlight = (r: Rig2, i: number, F: Flight, f0: number, f: number) => { const s = F.st[Math.max(0, Math.min(F.st.length - 1, f - Math.ceil(f0)))]; pose2(r, { x: 0, z: 0, y: 0, ground: false, ry: 0, ...flail(f, i, s.air, s.wake) }); r.root.quaternion.copy(s.q); r.root.position.copy(s.p); r.root.updateMatrixWorld(true); return s; };
// Feet on the floor: never let any part of a standing/walking character sink into the ground.
export const plant = (r: Rig2, y = 0) => { const g = lowest(r) - y; if (g < 0) { r.root.position.y -= g; r.root.updateMatrixWorld(true); } };
