import * as THREE from "three";
import { random } from "remotion";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { M, rb, part, tex, CAPF, box, prism, sm, lerp } from "./Town";
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
import { once, shade, sidingM, brickM, roofM, grassM, blob, bush, rep, speck, skyDome } from "./Look2";
import { tree3 } from "./Look3";
import { skinTube } from "./Skel4";
import type { Rig2 } from "./House";

// "Siren" episode: town square with shops, siren tower + LED clock, real mirror, the Watcher (full IK skeleton), petrify shader.
type V = THREE.Vector3;
const J = (p: THREE.Object3D, x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const SPH = new THREE.SphereGeometry(1, 20, 14);

// ---------------------------------------------------------------- petrify: everything below world height `lv` turns to stone (works on skinned meshes too)
export type Stone = { lv: { value: number }; set: (y: number) => void; mats: Map<THREE.Material, THREE.Material> };
const patch = (m: THREE.Material, lv: { value: number }, face = false) => { const q = m.clone(); q.onBeforeCompile = (s) => { s.uniforms.uLv = lv;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWs;").replace("#include <project_vertex>", "#include <project_vertex>\nvWs = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWs; uniform float uLv; float gStone;
      float h31(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
      float n31(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      { float edge = uLv + 0.22*(n31(vWs*3.5)-0.5); gStone = step(vWs.y, edge); float L = dot(clamp(diffuseColor.rgb,0.,1.), vec3(.3,.59,.11));
        float nn = 0.72 + 0.34*n31(vWs*2.2) + 0.2*n31(vWs*9.0) - 0.1; float cr = smoothstep(0.035, 0.0, abs(n31(vWs*1.7+7.)-0.5)); vec3 st = vec3(.60,.615,.65)*nn*(${face ? "0.16+0.95*L" : "0.66+0.42*sqrt(L)"})*(1.0-0.45*cr);
        diffuseColor.rgb = mix(diffuseColor.rgb, st, gStone); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.0), gStone); { float gl = smoothstep(0.16, 0.0, abs(vWs.y-uLv)); totalEmissiveRadiance += vec3(1.6,0.95,0.35)*gl; }")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, gStone);"); };
  q.customProgramCacheKey = () => "stone" + face; return q; };
export const stonify = (root: THREE.Object3D): Stone => { const lv = { value: -1e3 }, mats = new Map<THREE.Material, THREE.Material>();
  const get = (m: THREE.Material) => { let q = mats.get(m); if (!q) { q = patch(m, lv); mats.set(m, q); } return q; };
  root.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh || !me.material) return; me.material = Array.isArray(me.material) ? me.material.map(get) : get(me.material); });
  return { lv, set: (y) => { lv.value = y; }, mats }; };
export const stoneFace = (s: Stone, m: THREE.Material) => { let q = s.mats.get(m); if (!q) { q = patch(m, s.lv, true); s.mats.set(m, q); } return q; };

// ---------------------------------------------------------------- the Watcher: 11 units tall, one eye, siren ears; spine + neck + arms + legs are solved to world targets
type Limb = { a: THREE.Group; b: THREE.Group; c: THREE.Group; L1: number; L2: number };
type Fing = { f1: THREE.Group; f2: THREE.Group; k: number };
export type Watcher = { g: THREE.Group; hips: THREE.Group; mid: THREE.Group; chest: THREE.Group; nk: THREE.Group; nk2: THREE.Group; head: THREE.Group; legs: Limb[]; arms: Limb[]; fing: Fing[][]; eye: THREE.Group; pupil: THREE.Mesh; iris: THREE.MeshStandardMaterial; lidU: THREE.Group; lidD: THREE.Group; mouth: THREE.Group; lip: THREE.Mesh; line: THREE.Mesh; beam: THREE.Mesh; stone: Stone };
const N1 = 1.55, N2 = 1.45, UA = 2.7, FA = 2.75, TH = 3.0, SH = 3.0;
export const makeWatcher = (): Watcher => {
  const g = new THREE.Group(), hips = J(g, 0, 5.7, 0), mid = J(hips, 0, 1.15, 0), chest = J(mid, 0, 1.25, 0), nk = J(chest, 0, 0.45, 0), nk2 = J(nk, 0, N1, 0), head = J(nk2, 0, N2, 0);
  const mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.62 }), sk = M("#4A4374", 0.62), dk = M("#2C2748", 0.6), claw = M("#E9DFC8", 0.35), bone = M("#8D82C4", 0.6);
  const A = new THREE.Color("#4F4880"), B = new THREE.Color("#2A2546"), Cc = new THREE.Color("#7F74B8");
  skinTube(g, [{ o: hips, rx: 0.62, ry: 0.52 }, { o: mid, rx: 0.52, ry: 0.44 }, { o: chest, rx: 0.98, ry: 0.6 }, { o: nk, rx: 0.42, ry: 0.4 }, { o: nk2, rx: 0.29, ry: 0.29 }, { o: head, rx: 0.33, ry: 0.33 }], mat,
    { sq: 2.3, up: V3(0, 0, 1), seg: 8, rad: 20, capA: 0.9, capB: 0.4, blend: 0.45, color: (p, _a, s) => { const c = A.clone(); if (s > 0.25 && p < 2.6) c.lerp(Cc, 0.55 * (0.5 + 0.5 * Math.sin(p * 20))); if (p > 2.7) c.lerp(B, 0.25 + 0.3 * Math.sin(p * 16)); return c; } });
  // vertebra knobs
  [[hips, 0.4], [mid, 0.0], [mid, 0.5], [mid, 1.0], [chest, 0.1], [nk, 0.35], [nk, 0.85], [nk, 1.3], [nk2, 0.35], [nk2, 0.85]].forEach(([o, y], i) => { const q = part(o as THREE.Object3D, new THREE.ConeGeometry(0.15 - 0.004 * i, 0.42, 6), bone, 0, y as number, -(i < 5 ? 0.55 : 0.36)); q.rotation.x = -1.9; });
  // ragged shoulder mantle
  for (let k = 0; k < 15; k++) { const a = (k / 15) * 6.283, q = part(chest, new THREE.ConeGeometry(0.3, 1.5 + 0.5 * random("mt" + k), 5), k % 2 ? dk : sk, Math.sin(a) * 0.92, -0.25, Math.cos(a) * 0.58); q.scale.z = 0.45; q.rotation.set(Math.PI + 0.14 * Math.cos(a), 0, 0.16 * Math.sin(a)); q.rotation.order = "ZXY"; }
  const col = part(chest, new THREE.TorusGeometry(0.72, 0.2, 10, 24), dk, 0, 0.3, 0); col.rotation.x = Math.PI / 2; col.scale.set(1.15, 0.75, 1);
  const legs = [-1, 1].map((sd) => { const a = J(hips, sd * 0.42, -0.1, 0), b = J(a, 0, -TH, 0), c = J(b, 0, -SH, 0);
    skinTube(g, [{ o: a, rx: 0.42, ry: 0.46 }, { o: b, rx: 0.25, ry: 0.27 }, { o: c, rx: 0.2, ry: 0.2 }], mat, { sq: 2.2, up: V3(0, 0, 1), seg: 8, rad: 14, capB: 0.5, color: (p) => A.clone().lerp(B, sm(0.4, 1.8, p)) });
    const kn = part(b, SPH, bone, 0, 0, 0.18); kn.scale.set(0.2, 0.26, 0.14);
    part(c, rb(0.62, 0.32, 0.8, 0.14), dk, 0, -0.06, 0.1); [-0.24, 0, 0.24].forEach((x, i) => { part(c, rb(0.21, 0.24, 0.72, 0.1), dk, x * 1.25, -0.1, 0.72 - Math.abs(i - 1) * 0.08); const n = part(c, new THREE.ConeGeometry(0.09, 0.36, 7), claw, x * 1.25, -0.12, 1.2 - Math.abs(i - 1) * 0.08); n.rotation.x = Math.PI / 2; });
    return { a, b, c, L1: TH, L2: SH }; });
  const fing: Fing[][] = [];
  const arms = [-1, 1].map((sd) => { const a = J(chest, sd * 0.98, 0.05, 0), b = J(a, 0, -UA, 0), c = J(b, 0, -FA, 0);
    skinTube(g, [{ o: a, rx: 0.33, ry: 0.35 }, { o: b, rx: 0.19, ry: 0.2 }, { o: c, rx: 0.17, ry: 0.17 }], mat, { sq: 2.2, up: V3(0, 0, 1), seg: 8, rad: 14, capA: 0.9, capB: 0.5, color: (p) => A.clone().lerp(B, sm(0.6, 1.9, p)) });
    part(c, rb(0.56, 0.62, 0.24, 0.11), dk, 0, -0.28, 0);
    const fs: Fing[] = [-0.21, -0.07, 0.07, 0.21].map((x, i) => { const f1 = J(c, x, -0.55, 0), len = [0.42, 0.5, 0.48, 0.38][i]; part(f1, rb(0.13, len, 0.14, 0.055), dk, 0, -len / 2, 0); const f2 = J(f1, 0, -len + 0.03, 0); part(f2, rb(0.11, len * 0.9, 0.12, 0.05), sk, 0, -len * 0.42, 0); const n = part(f2, new THREE.ConeGeometry(0.05, 0.24, 6), claw, 0, -len * 0.9 - 0.08, 0); n.rotation.x = Math.PI; f1.rotation.z = x * 1.1; return { f1, f2, k: 1 }; });
    const t1 = J(c, -sd * 0.28, -0.22, 0.04); part(t1, rb(0.14, 0.36, 0.14, 0.055), dk, 0, -0.17, 0); const t2 = J(t1, 0, -0.33, 0); part(t2, rb(0.12, 0.3, 0.12, 0.05), sk, 0, -0.13, 0); const tn = part(t2, new THREE.ConeGeometry(0.05, 0.2, 6), claw, 0, -0.36, 0); tn.rotation.x = Math.PI; t1.rotation.z = -sd * 0.75; fs.push({ f1: t1, f2: t2, k: 0.6 }); fing.push(fs);
    return { a, b, c, L1: UA, L2: FA }; });
  // head: skull, one big eye with lids, siren ears, round mouth
  const h = J(head, 0, 0.25, 0.1); const sku = part(h, SPH, sk, 0, 0.12, -0.05); sku.scale.set(0.82, 0.92, 0.78); const cr = part(h, SPH, dk, 0, 0.42, -0.2); cr.scale.set(0.74, 0.66, 0.72);
  const jw = part(h, rb(0.86, 0.5, 0.7, 0.2), sk, 0, -0.55, 0.12); void jw;
  [-1, 1].forEach((sd) => { const e = J(h, sd * 0.72, 0.2, -0.08); e.rotation.set(0.1, 0, -sd * 1.15); const c1 = part(e, new THREE.CylinderGeometry(0.42, 0.13, 0.72, 18, 1, true), new THREE.MeshStandardMaterial({ color: "#8D82C4", roughness: 0.5, side: THREE.DoubleSide }), 0, 0.42, 0); void c1; const r = part(e, new THREE.TorusGeometry(0.42, 0.055, 8, 22), bone, 0, 0.78, 0); r.rotation.x = Math.PI / 2; const inn = part(e, SPH, dk, 0, 0.2, 0); inn.scale.setScalar(0.15); });
  const rim = part(h, new THREE.TorusGeometry(0.57, 0.12, 16, 48), dk, 0, 0.16, 0.5); rim.scale.set(1, 1, 0.9);
  const eye = J(h, 0, 0.16, 0.36); part(eye, new THREE.SphereGeometry(0.53, 28, 20), new THREE.MeshStandardMaterial({ color: "#FFF3D2", roughness: 0.2, emissive: new THREE.Color("#FFC860"), emissiveIntensity: 0.22 }), 0, 0, 0).castShadow = false;
  const ball = J(eye, 0, 0, 0); eye.userData.ball = ball; const iris = new THREE.MeshStandardMaterial({ color: "#FF8A1E", roughness: 0.25, emissive: new THREE.Color("#FF5A00"), emissiveIntensity: 0.62 });
  const cap = (r: number, th: number, m: THREE.Material) => { const c = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 10, 0, 6.2832, 0, th), m); c.rotation.x = Math.PI / 2; ball.add(c); return c; };
  cap(0.538, 0.62, M("#8A2E00", 0.4)); cap(0.545, 0.56, iris); const pupil = cap(0.552, 0.3, new THREE.MeshBasicMaterial({ color: "#120A14" })); const hl = part(eye, SPH, new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), -0.17, 0.2, 0.49); hl.scale.set(0.085, 0.1, 0.04); hl.castShadow = false;
  const lid = (up: boolean) => { const l = J(eye, 0, 0, 0); const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 20, 0, 6.2832, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3A3460", roughness: 0.6, side: THREE.DoubleSide })); m.castShadow = true; l.add(m); if (!up) m.rotation.x = Math.PI; return l; };
  const lidU = lid(true), lidD = lid(false);
  const mouth = J(h, 0, -0.56, 0.45); const lip = part(mouth, new THREE.TorusGeometry(0.2, 0.06, 10, 24), M("#6A3F63", 0.5), 0, 0, 0.04); const hole = part(mouth, new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: "#120610" }), 0, 0, 0.045); void hole;
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283, t = part(mouth, new THREE.ConeGeometry(0.03, 0.09, 5), claw, Math.cos(a) * 0.165, Math.sin(a) * 0.165, 0.06); t.rotation.z = a + Math.PI / 2; }
  const line = part(h, rb(0.42, 0.035, 0.04, 0.015), M("#1A1228"), 0, -0.56, 0.47);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 28, 1, true), new THREE.MeshBasicMaterial({ map: once("wbeam", () => tex(16, 128, (x) => { const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,190,90,0)"); gr.addColorStop(0.12, "rgba(255,190,90,0.8)"); gr.addColorStop(1, "rgba(255,190,90,0)"); x.fillStyle = gr; x.fillRect(0, 0, 16, 128); })), transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0, 0.5 + 4.5); beam.renderOrder = 5;
  const stone = stonify(g); ball.add(beam);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m !== beam) m.receiveShadow = true; });
  return { g, hips, mid, chest, nk, nk2, head, legs, arms, fing, eye, pupil, iris: stone.mats.get(iris) as THREE.MeshStandardMaterial, lidU, lidD, mouth, lip, line, beam, stone };
};
const qA = new THREE.Quaternion(), mA = new THREE.Matrix4();
// orient joint so that its local axis (sgn*Y) points along dir, local +z stays near fwd
const aim = (o: THREE.Object3D, dir: V, fwd: V, sgn: number) => { const y = dir.clone().normalize().multiplyScalar(sgn), z = fwd.clone().addScaledVector(y, -fwd.dot(y)); if (z.lengthSq() < 1e-6) z.set(1, 0, 0).addScaledVector(y, -y.x); z.normalize(); const x = V3().crossVectors(y, z);
  mA.makeBasis(x, y, z); const w = new THREE.Quaternion().setFromRotationMatrix(mA); (o.parent as THREE.Object3D).getWorldQuaternion(qA); o.quaternion.copy(qA.invert().multiply(w)); o.updateMatrixWorld(true); };
const ik = (a: THREE.Object3D, b: THREE.Object3D, L1: number, L2: number, T: V, pole: V, fwd: V, sgn: number) => { const S = a.getWorldPosition(V3()), d = T.clone().sub(S); let D = d.length(); const mx = (L1 + L2) * 0.998; if (D > mx) { d.multiplyScalar(mx / D); D = mx; } D = Math.max(D, Math.abs(L1 - L2) + 0.05); const n = d.clone().normalize();
  const p = pole.clone().addScaledVector(n, -pole.dot(n)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(n, -n.z); p.normalize(); const c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), s = Math.sqrt(Math.max(0, 1 - c * c));
  const E = S.clone().addScaledVector(n, L1 * c).addScaledVector(p, L1 * s); aim(a, E.clone().sub(S), fwd, sgn); aim(b, S.clone().addScaledVector(n, D).sub(E), fwd, sgn); };
export type WP = { x: number; z: number; ry: number; hip?: number; hipZ?: number; pitch?: number; twist?: number; sway?: number; headL?: number[]; headW?: V; look: V; tilt?: number; walk?: number; stride?: number; lift?: number; fL?: number[]; fR?: number[]; hL?: number[]; hR?: number[]; hLW?: V; hRW?: V; curl?: number; spread?: number; lid?: number; pupil?: number; mouth?: number; glow?: number; beam?: number; dart?: [number, number]; y?: number; knee?: number; pole?: number[]; kneeUp?: number };
export const FOOTY = 0.24;
// all local arrays are [right, up, forward] of the Watcher root
export const poseW = (w: Watcher, p: WP) => { const S = p.stride ?? 4.6; w.g.visible = true; w.g.position.set(p.x, p.y ?? 0, p.z); w.g.rotation.set(0, p.ry, 0); w.g.updateMatrixWorld(true);
  const lw = (a: number[]) => w.g.localToWorld(V3(a[0], a[1], a[2])), fw = V3(Math.sin(p.ry), 0, Math.cos(p.ry)), rt = V3(Math.cos(p.ry), 0, -Math.sin(p.ry)), up = V3(0, 1, 0);
  const ph = p.walk ?? 0, wk = p.walk !== undefined; const foot = (o: number) => { const c = (((ph + o) % 1) + 1) % 1; if (c < 0.5) return { z: S / 2 - S * (c / 0.5), y: 0, r: 0 }; const u = (c - 0.5) / 0.5; return { z: -S / 2 + S * sm(0, 1, u), y: Math.sin(u * Math.PI) * (p.lift ?? 1.5), r: 0.5 * Math.sin(u * Math.PI) }; };
  const F = wk ? [foot(0), foot(0.5)] : [{ z: 0, y: 0, r: 0 }, { z: 0, y: 0, r: 0 }]; const bob = wk ? -0.16 * Math.cos(ph * 4 * Math.PI) : 0;
  w.hips.position.set(p.sway ?? (wk ? 0.18 * Math.sin(ph * 2 * Math.PI) : 0), (p.hip ?? 5.55) + bob, p.hipZ ?? 0); const pt = p.pitch ?? 0.08; w.hips.rotation.set(pt * 0.3, (p.twist ?? 0) * 0.3, 0); w.mid.rotation.set(pt * 0.35, (p.twist ?? 0) * 0.35, 0); w.chest.rotation.set(pt * 0.35, (p.twist ?? 0) * 0.35, 0); w.g.updateMatrixWorld(true);
  // neck + head
  const chF = V3(0, 0, 1).transformDirection(w.chest.matrixWorld), chU = V3(0, 1, 0).transformDirection(w.chest.matrixWorld); const base = w.nk.getWorldPosition(V3());
  const n1 = (w.nk.userData.L1 as number) ?? N1, n2 = (w.nk.userData.L2 as number) ?? N2; const HT = p.headW ? p.headW.clone() : p.headL ? lw(p.headL) : base.clone().addScaledVector(chU, 2.6 * (n1 + n2) / (N1 + N2)).addScaledVector(fw, 0.7 * (n1 + n2) / (N1 + N2)); ik(w.nk, w.nk2, n1, n2, HT, chU.clone().addScaledVector(fw, -0.6), chF, 1);
  const hp = w.head.getWorldPosition(V3()), L = p.look.clone().sub(hp).normalize(); { const z = L, x = V3().crossVectors(up, z); if (x.lengthSq() < 1e-4) x.copy(rt); x.normalize(); const y = V3().crossVectors(z, x); mA.makeBasis(x, y, z); const q = new THREE.Quaternion().setFromRotationMatrix(mA).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), p.tilt ?? 0)); (w.head.parent as THREE.Object3D).getWorldQuaternion(qA); w.head.quaternion.copy(qA.invert().multiply(q)); w.head.updateMatrixWorld(true); }
  // legs
  [p.fL, p.fR].forEach((t, i) => { const sd = i ? 1 : -1, l = w.legs[i]; const tt = t ? lw(t) : lw([sd * 0.62, FOOTY + F[i].y, F[i].z + (wk ? 0 : i ? 0.35 : -0.25)]); ik(l.a, l.b, l.L1, l.L2, tt, fw.clone().addScaledVector(rt, sd * (p.knee ?? 0.25)).addScaledVector(up, p.kneeUp ?? 0), fw, -1); aim(l.c, V3(0, -1, 0).addScaledVector(fw, -F[i].r), fw, -1); });
  // arms
  [0, 1].forEach((i) => { const sd = i ? 1 : -1, l = w.arms[i], tw = i ? p.hRW : p.hLW, t = i ? p.hR : p.hL; const sw = wk ? 0.9 * Math.sin((ph + (i ? 0 : 0.5)) * 2 * Math.PI) : 0; const sh = l.a.getWorldPosition(V3());
    const T = tw ? tw.clone() : t ? lw(t) : sh.clone().addScaledVector(rt, sd * 0.35).addScaledVector(up, -4.9).addScaledVector(fw, 0.5 + sw); const P0 = p.pole ?? [0.7, 0, -1]; ik(l.a, l.b, l.L1, l.L2, T, rt.clone().multiplyScalar(sd * P0[0]).addScaledVector(up, P0[1]).addScaledVector(fw, P0[2]), fw, -1); l.c.rotation.set(-0.15, 0, 0);
    const cu = p.curl ?? 0.28, sp = p.spread ?? 1; w.fing[i].forEach((f, k) => { f.f1.rotation.x = -cu * f.k * (0.8 + 0.12 * k); f.f2.rotation.x = -cu * 1.5 * f.k; if (k < 4) f.f1.rotation.z = (k - 1.5) * 0.17 * sp; }); });
  // face
  const o = p.lid ?? 0.75; w.lidU.rotation.x = -lerp(0.02, 1.15, o); w.lidD.rotation.x = lerp(0.02, 0.95, o); const pu = p.pupil ?? 1; w.pupil.scale.set(pu, 1, pu); const b = w.eye.userData.ball as THREE.Group; b.rotation.set(-(p.dart?.[1] ?? 0), p.dart?.[0] ?? 0, 0);
  const mo = p.mouth ?? 0; w.mouth.visible = mo > 0.04; w.line.visible = !w.mouth.visible; w.mouth.scale.set(0.55 + 0.75 * mo, 0.2 + 1.15 * mo, 1); w.iris.emissiveIntensity = 0.62 * (p.glow ?? 1); const bo = p.beam ?? 0; w.beam.visible = bo > 0.01; (w.beam.material as THREE.MeshBasicMaterial).opacity = 0.2 * bo;
  w.g.updateMatrixWorld(true); };
export const eyePos = (w: Watcher) => w.eye.getWorldPosition(V3());

// ---------------------------------------------------------------- textures / houses
const paveM = () => once("pave", () => new THREE.MeshStandardMaterial({ roughness: 0.9, map: rep(tex(512, 512, (g) => { g.fillStyle = "#A99F92"; g.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const x = c * 128 + (r % 2 ? 64 : 0), k = (random(`pv${r}${c}`) - 0.5) * 0.09; [x, x - 512].forEach((q) => { g.fillStyle = shade(["#DCCFBB", "#D2C2AC", "#E3D8C6"][(r + c) % 3], k); g.fillRect(q + 3, r * 64 + 3, 122, 58); }); } speck(g, 512, 512, 2600, 0.12, "pv", 2); }), 11, 11) }));
const glassM = () => once("sglass", () => new THREE.MeshStandardMaterial({ roughness: 0.12, metalness: 0.2, emissive: new THREE.Color("#FFC878"), emissiveIntensity: 0.25, map: tex(128, 128, (g) => { const q = g.createLinearGradient(0, 0, 128, 128); q.addColorStop(0, "#BFE3F5"); q.addColorStop(0.5, "#7FB4D6"); q.addColorStop(1, "#5A8FB8"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(10, 128); g.lineTo(60, 0); g.lineTo(84, 0); g.lineTo(34, 128); g.fill(); }) }));
const signT = (txt: string, bg: string, col: string, w = 1024, h = 220) => { const t = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `400 ${txt.length > 9 ? 122 : 150}px ${CAPF}`; g.fillText(txt, w / 2, h / 2 + 8); }); t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); };
const awnM = (c: string) => once("awn" + c, () => new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, map: tex(256, 64, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#FFFFFF" : c; g.fillRect(k * 32, 0, 32, 64); } }) }));
type HO = { w: number; d: number; h: number; col: string; roof: string; door: string; sign?: string; signBg?: string; awn?: string; brick?: boolean; seed: string; shop?: boolean; doorX?: number };
// house with its front on the local z=0 plane facing +z
export const house = (p: THREE.Object3D, x: number, z: number, ry: number, o: HO) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const { w, d, h } = o;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.brick ? brickM() : sidingM(o.col)); b.position.set(0, h / 2, -d / 2); b.castShadow = b.receiveShadow = true; g.add(b); box(g, w + 0.1, 0.4, 0.12, 0, 0.2, 0.03, "#8E8478", false);
  const r = new THREE.Mesh(prism(d + 1.0, 2.6, w + 0.9), roofM(o.roof)); r.rotation.y = Math.PI / 2; r.position.set(0, h, -d / 2); r.castShadow = r.receiveShadow = true; g.add(r); [-1, 1].forEach((s) => box(g, 0.2, h, 0.16, s * (w / 2 - 0.02), h / 2, 0.03, "#FFFFFF", false));
  const win = (wx: number, wy: number, ww: number, wh: number) => { box(g, ww + 0.28, wh + 0.28, 0.1, wx, wy, 0.04, "#FFFFFF", false); const q = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassM()); q.position.set(wx, wy, 0.1); g.add(q); box(g, 0.07, wh, 0.05, wx, wy, 0.12, "#FFFFFF", false); box(g, ww, 0.07, 0.05, wx, wy, 0.12, "#FFFFFF", false); box(g, ww + 0.45, 0.12, 0.3, wx, wy - wh / 2 - 0.16, 0.14, "#FFFFFF", false); };
  const dx = o.doorX ?? 0; box(g, 1.75, 3.05, 0.1, dx, 1.52, 0.04, "#FFFFFF", false); part(g, rb(1.45, 2.85, 0.12, 0.04), M(o.door, 0.5), dx, 1.45, 0.09); part(g, rb(1.0, 1.0, 0.05, 0.02), glassM(), dx, 2.05, 0.15); part(g, SPH, M("#FFD23A", 0.3), dx + 0.52, 1.35, 0.2).scale.setScalar(0.08); box(g, 2.2, 0.14, 1.0, dx, 0.07, 0.5, "#B9B2A6");
  if (o.shop) { [-1, 1].forEach((s) => { if (Math.abs(s * w * 0.31 - dx) > 1.6) win(s * w * 0.31, 1.75, w * 0.27, 1.9); }); } else [-1, 1].forEach((s) => win(s * w * 0.32, 1.9, 1.35, 1.6));
  if (h > 4.8) [-1, 0, 1].forEach((s) => win(s * w * 0.31, h - 1.05, 1.15, 1.1));
  if (o.awn) { const a = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, 1.35), awnM(o.awn)); a.position.set(0, 3.15, 0.62); a.rotation.x = -1.05; a.castShadow = true; g.add(a); const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, 0.28), awnM(o.awn)); f.position.set(0, 2.7, 1.2); f.castShadow = true; g.add(f); }
  if (o.sign) { const s = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, w * 0.62 * 0.215, 0.12), [M(o.signBg!), M(o.signBg!), M(o.signBg!), M(o.signBg!), signT(o.sign, o.signBg!, "#FFFFFF"), M(o.signBg!)]); s.position.set(0, 3.95, 0.12); s.castShadow = true; g.add(s); }
  box(g, 0.8, 1.7, 0.8, w * 0.28, h + 1.9, -d * 0.55, "#8A4B3A"); return g; };

const DIG: Record<string, THREE.MeshBasicMaterial> = {};
const digits = (n: number, on: string) => DIG[n + on] ?? (DIG[n + on] = (() => { const t = tex(512, 256, (g) => { g.fillStyle = "#120A0C"; g.fillRect(0, 0, 512, 256); g.fillStyle = on; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `400 220px ${CAPF}`; g.fillText(n < 0 ? "--" : String(n), 256, 138); }); t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) }); })());

export type SWorld = ReturnType<typeof buildSiren>;
export const MZ = -8.15; // mirror plane
export const TWR = [4.75, -8.6];
export const buildSiren = () => {
  const R = new THREE.Group(); R.add(skyDome()); const front = new THREE.Group(), north = new THREE.Group(); R.add(front, north);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), grassM()); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; gr.receiveShadow = true; R.add(gr);
  const pv = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), paveM()); pv.rotation.x = -Math.PI / 2; pv.position.set(0, 0, 8); pv.receiveShadow = true; R.add(pv);
  // north row (fronts at z=-8.5): bakery, barber, post office
  const bakery = house(north, -9.3, -8.5, 0, { w: 7.6, d: 6, h: 5.2, col: "#F2B8A0", roof: "#8A4B3A", door: "#B5532E", sign: "BAKERY", signBg: "#B5532E", awn: "#E8742A", seed: "ba", shop: true });
  const barber = house(north, 0, -8.5, 0, { w: 6.6, d: 6, h: 5.6, col: "#9FD3E0", roof: "#3E5A7A", door: "#D7263D", sign: "BARBER", signBg: "#1F3F73", seed: "bb", shop: true, doorX: -2.2 });
  const post = house(north, 10.6, -8.5, 0, { w: 7.6, d: 6, h: 5.0, col: "#F0DC9A", roof: "#5A4B7A", door: "#2F6FB5", sign: "POST", signBg: "#2F6FB5", awn: "#3F7FBF", seed: "po", shop: true });
  // back rows
  [[-19, -8.5, "#C9D88A", "#7A4B3A", "#3F7FBF"], [20.5, -8.5, "#D9A5C8", "#4A5F7A", "#3E9E6A"], [-6, -22, "#E8C27A", "#5A4B7A", "#D7263D"], [6, -22, "#A8C9E8", "#8A4B3A", "#E8742A"], [18, -22, "#C9D88A", "#5A5F7A", "#8A5BD8"], [-18, -22, "#D98C8C", "#4A5F7A", "#3E9E6A"]].forEach(([x, z, c, r, d], i) => house(R, x as number, z as number, 0, { w: 7.8, d: 6, h: 4.8, col: c as string, roof: r as string, door: d as string, seed: "bk" + i }));
  const south = new THREE.Group(), west = new THREE.Group(), east = new THREE.Group(); R.add(south, west, east);
  [[-19, "#A8C9E8", "#7A3B4A", "#E8742A"], [-9.5, "#F0B48A", "#5A4B7A", "#3F7FBF"], [0, "#C9D88A", "#8A4B3A", "#D7263D"], [9.5, "#E8A5B8", "#4A5F7A", "#3E9E6A"], [19, "#F0DC9A", "#7A4B3A", "#8A5BD8"]].forEach(([x, c, r, d], i) => house(south, x as number, 27, Math.PI, { w: 8, d: 6, h: 4.8, col: c as string, roof: r as string, door: d as string, seed: "so" + i }));
  [[-1.5, "#B7A5D8", "#7A4B5A", "#C9562B"], [9, "#8FC7C2", "#8A4B3A", "#3F7FBF"], [19, "#F2D0A0", "#4A5F7A", "#D7263D"]].forEach(([z, c, r, d], i) => { house(west, -20, z as number, Math.PI / 2, { w: 8, d: 6, h: 4.8, col: c as string, roof: r as string, door: d as string, seed: "we" + i }); house(east, 20, z as number, -Math.PI / 2, { w: 8, d: 6, h: 4.8, col: ["#E8C27A", "#D98C8C", "#9FC7A2"][i], roof: ["#5A5F7A", "#7A3B4A", "#5A4B7A"][i], door: ["#3E9E6A", "#8A5BD8", "#E8742A"][i], seed: "ea" + i }); });
  const trees = [[-14.4, -7.4, 1], [15.7, -7.6, 1], [-15.5, 3.9, 0.9], [15.5, 3.9, 0.95], [-15.5, 14.2, 1], [15.5, 14.2, 1], [-14.4, 23, 1.05], [14.4, 23, 1], [-4.8, 24, 0.95], [4.8, 24, 0.95], [-12, -17, 1.4], [0, -17, 1.4], [12, -17, 1.3], [26, 0, 1.5], [-26, 0, 1.5]].map(([x, z, s], i) => tree3(R, x, z, "st" + i, s));
  [[-13, -7.6], [-5.0, -7.9], [14.3, -7.8], [-5.7, 25.6], [4.0, 25.8], [13.5, 25.6]].forEach(([x, z], i) => bush(R, x, z, 0.85, "sb" + i));
  // barber mirror: real reflection, brass frame, stand
  const mir = new THREE.Group(); mir.position.set(0.55, 0, MZ); R.add(mir); const MW = 2.7, MH = 4.1, MY = 2.55; const refl = new Reflector(new THREE.PlaneGeometry(MW, MH), { textureWidth: 700, textureHeight: 1062, multisample: 4, clipBias: 0.003 }); refl.position.set(0, MY, 0.02); mir.add(refl);
  const fr = M("#D9A23A", 0.35), fd = M("#8A5A22", 0.5); [-1, 1].forEach((s) => { part(mir, rb(0.26, MH + 0.5, 0.26, 0.08), fr, s * (MW / 2 + 0.12), MY, 0.02); part(mir, rb(MW + 0.5, 0.26, 0.26, 0.08), fr, 0, MY + s * (MH / 2 + 0.12), 0.02); part(mir, SPH, fr, s * (MW / 2 + 0.12), MY + MH / 2 + 0.38, 0.02).scale.setScalar(0.2); part(mir, rb(0.3, 0.3, 0.9, 0.08), fd, s * (MW / 2 + 0.1), 0.17, 0.1); }); part(mir, rb(MW + 0.3, MH + 0.3, 0.08, 0.02), fd, 0, MY, -0.1);
  // barber poles
  const poleM = once("bpole", () => new THREE.MeshStandardMaterial({ roughness: 0.35, map: rep(tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 128, 128); for (let k = -2; k < 4; k++) { g.fillStyle = k % 2 ? "#D7263D" : "#2F5FB5"; g.beginPath(); g.moveTo(0, k * 43 + 43); g.lineTo(128, k * 43 - 43); g.lineTo(128, k * 43 - 24); g.lineTo(0, k * 43 + 62); g.fill(); } }), 1, 3) }));
  const bpole = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.5, 18), poleM); bpole.position.set(2.75, 2.3, MZ + 0.05); bpole.castShadow = true; R.add(bpole); [1.48, 3.12].forEach((y) => part(R, SPH, M("#D8DCE4", 0.25), 2.75, y, MZ + 0.05).scale.set(0.24, 0.16, 0.24));
  // siren tower with LED clock
  const tw = new THREE.Group(); tw.position.set(TWR[0], 0, TWR[1]); R.add(tw); const steel = M("#5C6676", 0.45), red = M("#D7263D", 0.45); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const l = part(tw, new THREE.CylinderGeometry(0.075, 0.1, 8.2, 8), steel, a * 0.42, 4.1, b * 0.42); l.rotation.set(-b * 0.02, 0, a * 0.02); });
  for (let k = 0; k < 7; k++) { const y = 0.5 + k * 1.15; [[0, 0.45, 0], [0, -0.45, 0], [0.45, 0, 1], [-0.45, 0, 1]].forEach(([x, z, r], q) => { const b = part(tw, rb(1.18, 0.07, 0.07, 0.02), steel, x, y + 0.45, z); b.rotation.set(0, r ? Math.PI / 2 : 0, 0); b.rotateZ((k + q) % 2 ? 0.7 : -0.7); }); }
  part(tw, rb(1.4, 0.16, 1.4, 0.05), steel, 0, 8.2, 0); const led = new THREE.Group(); led.position.set(0, 5.75, 0.72); tw.add(led); part(led, rb(2.35, 1.35, 0.3, 0.1), M("#2A2F3C", 0.4), 0, 0, 0); const face = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.04), digits(-1, "#FF3B30")); face.position.z = 0.155; led.add(face); part(led, rb(2.5, 0.14, 0.62, 0.05), red, 0, 0.74, 0.12);
  const horns: THREE.Group[] = []; [0, 1, 2, 3].forEach((k) => { const h = new THREE.Group(); h.position.set(0, 8.85, 0); h.rotation.y = k * Math.PI / 2; tw.add(h); const c = part(h, new THREE.CylinderGeometry(0.62, 0.14, 1.15, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#E2B33C", roughness: 0.4, side: THREE.DoubleSide }), 0, 0, 0.75); c.rotation.x = Math.PI / 2; const t = part(h, new THREE.TorusGeometry(0.62, 0.06, 10, 28), M("#C9562B", 0.4), 0, 0, 1.32); void t; const i = part(h, SPH, M("#3A2A22"), 0, 0, 0.42); i.scale.setScalar(0.16); horns.push(h); }); part(tw, new THREE.CylinderGeometry(0.36, 0.42, 1.0, 18), red, 0, 8.7, 0);
  const lampM = new THREE.MeshBasicMaterial({ color: "#7A1A1A" }); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), lampM); lamp.position.set(0, 9.5, 0); tw.add(lamp); part(tw, new THREE.CylinderGeometry(0.34, 0.34, 0.14, 18), steel, 0, 9.26, 0);
  const cones = new THREE.Group(); cones.position.set(0, 9.5, 0); tw.add(cones); [0, 1].forEach((k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(1.7, 8, 22, 1, true), new THREE.MeshBasicMaterial({ map: once("scone", () => tex(16, 128, (x) => { const q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(255,50,40,0.9)"); q.addColorStop(1, "rgba(255,50,40,0)"); x.fillStyle = q; x.fillRect(0, 0, 16, 128); })), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); c.rotation.z = k ? -Math.PI / 2 : Math.PI / 2; c.position.x = k ? -4 : 4; cones.add(c); });
  const redPt = new THREE.PointLight("#FF3A2A", 0, 22, 1.2); redPt.position.set(0, 9.6, 0.6); tw.add(redPt);
  // ice cream cart (vendor stands behind it)
  const cart = new THREE.Group(); cart.position.set(-2.75, 0, -5.6); R.add(cart); part(cart, rb(1.9, 1.05, 1.1, 0.14), M("#FF8FB8", 0.5), 0, 0.95, 0); part(cart, rb(2.05, 0.14, 1.25, 0.05), M("#FFFFFF", 0.4), 0, 1.53, 0); [-1, 1].forEach((s) => { const w = part(cart, new THREE.CylinderGeometry(0.38, 0.38, 0.12, 22), M("#FFFFFF", 0.5), s * 0.62, 0.38, 0.6); w.rotation.x = Math.PI / 2; const w2 = part(cart, new THREE.TorusGeometry(0.38, 0.06, 8, 24), M("#2A2F3C", 0.6), s * 0.62, 0.38, 0.62); void w2; });
  { const t = tex(512, 256, (g) => { g.fillStyle = "#FFF6EE"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#D93A78"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `400 92px ${CAPF}`; g.fillText("ICE", 256, 84); g.fillText("CREAM", 256, 178); }); t.anisotropy = 8; const q = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.68), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); q.position.set(0, 1.03, 0.56); cart.add(q); }
  ["#7A4424", "#FFE9B8", "#FF9FC0"].forEach((c, i) => part(cart, SPH, M(c, 0.6), -0.55 + i * 0.55, 1.62, 0.05).scale.set(0.22, 0.16, 0.22)); part(cart, new THREE.CylinderGeometry(0.04, 0.04, 2.7, 8), M("#FFFFFF", 0.4), 0.8, 2.9, -0.35);
  { const u = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.7, 12, 1, true), new THREE.MeshStandardMaterial({ roughness: 0.7, side: THREE.DoubleSide, map: tex(384, 32, (g) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? "#FFFFFF" : "#FF5E94"; g.fillRect(k * 32, 0, 32, 32); } }) })); u.position.set(0.8, 4.4, -0.35); u.castShadow = true; cart.add(u); }
  // pedestal in the middle of the square
  const ped = new THREE.Group(); ped.position.set(0, 0, 8); R.add(ped); const ps = M("#B4B0AA", 0.9), pd = M("#8F8B86", 0.9); part(ped, rb(5.2, 0.35, 5.2, 0.08), pd, 0, 0.17, 0); part(ped, rb(4.4, 0.9, 4.4, 0.1), ps, 0, 0.75, 0); part(ped, rb(4.8, 0.22, 4.8, 0.06), pd, 0, 1.28, 0); { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62), signT("THE WATCHER", "#6A5A3A", "#FFE9A8", 1024, 244)); s.position.set(0, 0.76, 2.215); ped.add(s); }
  const chips = new THREE.Group(); ped.add(chips); for (let k = 0; k < 16; k++) { const a = random("cp" + k) * 6.28, r = 0.4 + 1.5 * random("cq" + k), q = part(chips, new THREE.DodecahedronGeometry(0.1 + 0.14 * random("cr" + k), 0), M("#9A9CA4", 0.95), Math.cos(a) * r, 1.45, Math.sin(a) * r); q.rotation.set(k, k * 2, 0); }
  // footprints leading away from the pedestal
  const prints = new THREE.Group(); R.add(prints); const pm = new THREE.MeshStandardMaterial({ color: "#6E655A", roughness: 1 }); for (let k = 0; k < 6; k++) { const pg = new THREE.Group(); pg.position.set((k % 2 ? 0.7 : -0.7), 0.015, 4.4 - k * 1.55); prints.add(pg); [[0, 0.1, 0.36, 0.45], [-0.32, -0.52, 0.12, 0.34], [0, -0.62, 0.12, 0.36], [0.32, -0.52, 0.12, 0.34]].forEach(([x, z, a, b]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(1, 20), pm); c.rotation.x = -Math.PI / 2; c.scale.set(a, b, 1); c.position.set(x, 0, z); c.receiveShadow = true; pg.add(c); }); }
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 36), new THREE.MeshStandardMaterial({ color: "#5B7E96", roughness: 0.08, metalness: 0.55 })); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.5, 0.95, 1); puddle.position.set(7.5, 0.012, 1.5); puddle.receiveShadow = true; R.add(puddle);
  const rip = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 44), new THREE.MeshBasicMaterial({ color: "#DDF2FF", transparent: true, opacity: 0.6, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(7.5, 0.02, 1.5); R.add(r); return r; });
  // sound rings
  const rings = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, 0.7), transparent: true, opacity: 0.6, depthWrite: false, fog: false })); R.add(r); return r; });
  // dust puffs + stone chips
  const dust = Array.from({ length: 14 }, (_, k) => { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#C9BEB0", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false })); d.userData.k = k; R.add(d); return d; });
  return { R, front, north, bakery, barber, post, south, west, east, trees, mir, refl, tw, led, face, lampM, cones, redPt, horns, bpole, cart, ped, chips, prints, puddle, rip, rings, dust,
    setClock: (n: number) => { face.material = digits(n, "#FF3B30"); } };
};

// ---------------------------------------------------------------- costume parts and props
export const coat = (r: Rig2) => { const y = M("#FFC928", 0.38), yd = M("#E0A310", 0.45); part(r.chest, rb(1.0, 0.98, 0.56, 0.1), y, 0, 1.37, 0); part(r.chest, rb(0.05, 0.95, 0.03, 0.012), yd, 0, 1.36, 0.285); [1.68, 1.4, 1.12].forEach((h) => { const b = part(r.chest, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), M("#D7263D", 0.3), 0.11, h, 0.29); b.rotation.x = Math.PI / 2; }); [-1, 1].forEach((s) => part(r.chest, rb(0.26, 0.2, 0.04, 0.02), yd, s * 0.27, 1.1, 0.28));
  part(r.chest, rb(0.84, 0.3, 0.3, 0.12), yd, 0, 1.86, -0.26); part(r.chest, rb(0.72, 0.13, 0.6, 0.05), yd, 0, 1.87, 0); r.hip.forEach((h, i) => part(h, rb(0.53, 0.4, 0.57, 0.08), y, i ? 0.015 : -0.015, -0.1, 0)); };
export const mailKit = (r: Rig2) => { const b = M("#2456A8", 0.6), d = M("#173A78", 0.5); part(r.neck, rb(0.76, 0.2, 0.74, 0.08), b, 0, 0.72, -0.02); part(r.neck, rb(0.62, 0.05, 0.28, 0.02), d, 0, 0.645, 0.42); part(r.neck, rb(0.2, 0.12, 0.03, 0.01), M("#FFD23A", 0.3), 0, 0.74, 0.36); const st = part(r.chest, rb(0.12, 1.25, 0.03, 0.01), M("#7A4A22"), 0.02, 1.38, 0.27); st.rotation.z = -0.6; part(r.chest, rb(0.2, 0.55, 0.62, 0.06), M("#8A5A2A", 0.7), -0.64, 0.86, 0.02); part(r.chest, rb(0.05, 0.28, 0.5, 0.02), M("#FFFFFF"), -0.62, 1.2, 0.02);
  const l = J(r.hand[1], 0, -0.08, 0.2); part(l, rb(0.4, 0.28, 0.03, 0.01), M("#FFFFFF", 0.7), 0, 0, 0.02); part(l, SPH, M("#D7263D"), 0, 0, 0.04).scale.set(0.05, 0.05, 0.02); };
export const bakerKit = (r: Rig2) => { const hm = M("#FFFFFF", 0.8); part(r.neck, new THREE.CylinderGeometry(0.36, 0.34, 0.26, 24), hm, 0, 0.78, -0.02); part(r.neck, new THREE.SphereGeometry(0.46, 18, 12), hm, 0, 1.02, -0.02).scale.y = 0.55; part(r.chest, rb(0.72, 0.86, 0.04, 0.02), hm, 0, 1.28, 0.26); r.hip.forEach((h) => part(h, rb(0.4, 0.34, 0.04, 0.015), hm, 0, -0.12, 0.26));
  const n = part(r.neck, SPH, M(r.look.skin === "" ? "#fff" : shade(r.look.skin, -0.06), 0.45), 0, 0.27, 0.36); n.scale.set(0.075, 0.065, 0.075); const mu = [-1, 1].map((s) => { const q = part(r.neck, rb(0.17, 0.06, 0.06, 0.025), M("#5A3A22"), s * 0.09, 0.205, 0.335); q.rotation.z = -s * 0.18; return q; }); void mu;
  const dn = J(r.neck, 0, 0.12, 0.42); const t = part(dn, new THREE.TorusGeometry(0.13, 0.065, 12, 24), M("#D9964E", 0.6), 0, 0, 0); const ic = part(dn, new THREE.TorusGeometry(0.13, 0.066, 12, 24), M("#FF8FC0", 0.35), 0, 0, 0.02); ic.scale.set(1, 1, 0.9); void t; for (let k = 0; k < 9; k++) { const a = k * 0.7; const q = part(dn, rb(0.035, 0.014, 0.012, 0.004), M(["#FFFFFF", "#3F7FBF", "#FFD23A"][k % 3]), Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.083); q.rotation.z = k; } return dn; };
export const glasses = (r: Rig2) => [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 28), M("#2A2F3C", 0.3)); t.position.set(s * 0.113, 0.335, 0.335); t.scale.set(1, 1.08, 1); r.neck.add(t); });
export type Cone = { g: THREE.Group; sc: THREE.Mesh[]; run: THREE.Mesh; drop: THREE.Mesh; melt: THREE.Mesh[] };
export const makeCone = (p: THREE.Object3D): Cone => { const g = new THREE.Group(); p.add(g); const wf = once("waf", () => new THREE.MeshStandardMaterial({ roughness: 0.8, map: rep(tex(64, 64, (x) => { x.fillStyle = "#E8B36A"; x.fillRect(0, 0, 64, 64); x.strokeStyle = "#B87A34"; x.lineWidth = 5; [[0, 0, 64, 64], [64, 0, 0, 64]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }); }), 5, 3) }));
  const c = part(g, new THREE.ConeGeometry(0.17, 0.56, 20), wf, 0, 0.02, 0); c.rotation.x = Math.PI; const ch = M("#6E3A1C", 0.3), c2 = M("#83482A", 0.3); part(g, new THREE.CylinderGeometry(0.19, 0.17, 0.07, 20), wf, 0, 0.3, 0);
  const sc = [part(g, SPH, ch, 0, 0.42, 0), part(g, SPH, c2, 0.02, 0.63, 0)]; const melt = [0, 1, 2, 3, 4].map((k) => part(g, SPH, ch, Math.sin(k * 1.25 - 0.6) * 0.18, 0.3, Math.cos(k * 1.25 - 0.6) * 0.18)); const run = part(p, SPH, ch, 0, 0, 0), drop = part(p, SPH, ch, 0, 0, 0); return { g, sc, run, drop, melt }; };
export const poseCone = (c: Cone, r: Rig2, m = 0) => { c.g.visible = true; r.root.updateMatrixWorld(true); const h = r.hand[1].localToWorld(V3(0, -0.02, 0.06)); c.g.position.copy(h).add(V3(0, 0.14, 0)); c.g.rotation.set(0, r.root.rotation.y, 0); c.sc[0].scale.set(0.23 + 0.03 * m, 0.2 - 0.05 * m, 0.23 + 0.03 * m); c.sc[1].scale.set(0.2 + 0.04 * m, 0.19 - 0.08 * m, 0.2 + 0.04 * m); c.sc[1].position.y = 0.65 - 0.13 * m; c.sc[1].position.x = 0.02 + 0.03 * m; c.melt.forEach((q, k) => { const l = m * (0.6 + 0.4 * random("ml" + k)); q.visible = m > 0.05; q.scale.set(0.045, 0.06 + 0.13 * l, 0.045); q.position.y = 0.32 - 0.1 * l; }); };
export type Fly = { g: THREE.Group; w: THREE.Mesh[] };
export const makeFly = (p: THREE.Object3D): Fly => { const g = new THREE.Group(); p.add(g); const b = M("#23202B", 0.4); part(g, SPH, b, 0, 0.03, 0).scale.set(0.034, 0.03, 0.05); part(g, SPH, b, 0, 0.04, 0.055).scale.setScalar(0.026); [-1, 1].forEach((s) => part(g, SPH, M("#D7263D", 0.3), s * 0.019, 0.048, 0.07).scale.setScalar(0.014)); const wm = new THREE.MeshStandardMaterial({ color: "#DDEEFF", transparent: true, opacity: 0.45, roughness: 0.2, side: THREE.DoubleSide }); const w = [-1, 1].map((s) => { const q = part(g, SPH, wm, s * 0.045, 0.062, -0.02); q.scale.set(0.036, 0.003, 0.02); return q; }); [-1, 1].forEach((s) => [-0.02, 0.01, 0.035].forEach((z) => { const l = part(g, rb(0.045, 0.006, 0.006, 0.002), b, s * 0.045, 0.008, z); l.rotation.z = -s * 0.5; })); return { g, w }; };
export { blob, lerp };
