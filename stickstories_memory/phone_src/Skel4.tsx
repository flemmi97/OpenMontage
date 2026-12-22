import * as THREE from "three";
import { M, rb, part } from "./Town";
import { makeRig2 } from "./House";
import type { Look2, Rig2 } from "./House";
import { eyeBall, leafM, LEAFG, LC } from "./DinoPrev";

// Look/Animation v4 (22.12.): every character has a working 3D skeleton.
// skinTube = one continuous SkinnedMesh along a chain of joints (any Object3D works as bone: three's Skeleton only reads matrixWorld),
// so knees, elbows, necks and tails bend softly instead of rigid blocks rotating at one point.

const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export type TubeNode = { o: THREE.Object3D; rx: number; ry: number; dy?: number };
export type TubeOpt = { seg?: number; rad?: number; sq?: number; blend?: number; up?: THREE.Vector3; capA?: number; capB?: number;
  bands?: number[]; color?: (p: number, a: number, y: number) => THREE.Color };
// nodes: joint chain in path order; owner of segment (i,i+1) = whichever of the two is the parent of the other.
export const skinTube = (root: THREE.Object3D, nodes: TubeNode[], mat: THREE.Material | THREE.Material[], o: TubeOpt = {}) => {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), n = nodes.length;
  const P = nodes.map((nd) => nd.o.getWorldPosition(V()).applyMatrix4(inv));
  const owner = (i: number) => { const a = nodes[i].o, b = nodes[i + 1].o; return b.parent === a ? a : a.parent === b ? b : a; };
  const bones: THREE.Object3D[] = []; for (let i = 0; i < n - 1; i++) { const w = owner(i); if (!bones.includes(w)) bones.push(w); }
  const curve = new THREE.CatmullRomCurve3(P, false, "centripetal", 0.5);
  const seg = o.seg ?? 6, rad = o.rad ?? 16, sq = o.sq ?? 2.4, bl = o.blend ?? 0.35, up0 = o.up ?? V(0, 1, 0);
  const capA = o.capA ?? 1, capB = o.capB ?? 1, CR = 5;
  type Ring = { c: THREE.Vector3; t: THREE.Vector3; p: number; s: number };
  const rings: Ring[] = [];
  const at = (p: number) => { const u = Math.max(0, Math.min(1, p / (n - 1))); return { c: curve.getPoint(u), t: curve.getTangent(u).normalize() }; };
  const radAt = (p: number) => { const i = Math.max(0, Math.min(n - 2, Math.floor(p))), l = sm(0, 1, Math.max(0, Math.min(1, p - i)));
    const a = nodes[i], b = nodes[i + 1]; return { rx: a.rx + (b.rx - a.rx) * l, ry: a.ry + (b.ry - a.ry) * l, dy: (a.dy ?? 0) + ((b.dy ?? 0) - (a.dy ?? 0)) * l }; };
  { const s0 = at(0), r0 = radAt(0), R0 = Math.max(r0.rx, r0.ry) * capA;
    for (let k = CR; k >= 1; k--) { const th = (k / CR) * Math.PI / 2; rings.push({ c: s0.c.clone().addScaledVector(s0.t, -Math.sin(th) * R0), t: s0.t, p: 0, s: Math.cos(th) }); } }
  for (let k = 0; k <= (n - 1) * seg; k++) { const p = k / seg, s = at(p); rings.push({ c: s.c, t: s.t, p, s: 1 }); }
  { const s1 = at(n - 1), r1 = radAt(n - 1), R1 = Math.max(r1.rx, r1.ry) * capB;
    for (let k = 1; k <= CR; k++) { const th = (k / CR) * Math.PI / 2; rings.push({ c: s1.c.clone().addScaledVector(s1.t, Math.sin(th) * R1), t: s1.t, p: n - 1, s: Math.cos(th) }); } }
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], si: number[] = [], sw: number[] = [], col: number[] = [];
  const bi = (ob: THREE.Object3D) => bones.indexOf(ob);
  let prevN: THREE.Vector3 | null = null;
  rings.forEach((r, ri) => {
    // frame: normal = 'up' projected off the tangent, kept continuous (parallel transport)
    let N = prevN ? prevN.clone() : up0.clone(); N.addScaledVector(r.t, -N.dot(r.t)); if (N.lengthSq() < 1e-6) N = V(0, 0, 1).addScaledVector(r.t, -r.t.z); N.normalize(); prevN = N;
    const B = V().crossVectors(r.t, N).normalize();
    const R = radAt(r.p); const i = Math.max(0, Math.min(n - 2, Math.floor(r.p))), l = Math.max(0, Math.min(1, r.p - i));
    let wA = 1, oA = owner(i), wB = 0, oB = oA;
    if (l < bl && i > 0) { oB = owner(i - 1); wB = 0.5 * (1 - sm(0, 1, l / bl)); wA = 1 - wB; }
    else if (l > 1 - bl && i < n - 2) { oB = owner(i + 1); wB = 0.5 * sm(0, 1, (l - (1 - bl)) / bl); wA = 1 - wB; }
    for (let k = 0; k <= rad; k++) { const a = (k / rad) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const x = R.rx * r.s * Math.sign(c) * Math.pow(Math.abs(c), 2 / sq), y = R.ry * r.s * Math.sign(s) * Math.pow(Math.abs(s), 2 / sq);
      const q = r.c.clone().addScaledVector(B, x).addScaledVector(N, y + R.dy * r.s); pos.push(q.x, q.y, q.z);
      const nn = B.clone().multiplyScalar(c).addScaledVector(N, s).normalize(); nor.push(nn.x, nn.y, nn.z);
      uv.push(k / rad, ri / (rings.length - 1)); si.push(bi(oA), bi(oB), 0, 0); sw.push(wA, wB, 0, 0);
      const cc = o.color ? o.color(r.p, a, s) : new THREE.Color(1, 1, 1); col.push(cc.r, cc.g, cc.b); } });
  const idx: number[] = [], geo = new THREE.BufferGeometry(); const W = rad + 1;
  const bands = o.bands ?? []; const band = (p: number) => { let b = 0; bands.forEach((t) => { if (p >= t) b++; }); return b; };
  let cur = -1, start = 0;
  for (let j = 0; j < rings.length - 1; j++) { const b = band((rings[j].p + rings[j + 1].p) / 2);
    if (b !== cur) { if (cur >= 0) geo.addGroup(start, idx.length - start, cur); cur = b; start = idx.length; }
    for (let k = 0; k < rad; k++) { const a = j * W + k, b2 = a + W; idx.push(a, b2, a + 1, b2, b2 + 1, a + 1); } }
  geo.addGroup(start, idx.length - start, cur);
  geo.setIndex(idx); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  if (o.color) geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.SkinnedMesh(geo, Array.isArray(mat) || bands.length ? (Array.isArray(mat) ? mat : [mat]) : mat);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones as THREE.Bone[]), mesh.matrixWorld);
  return mesh;
};
const J = (p: THREE.Object3D, x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
// attach a rigid prop to a bone at a rest-pose position given in root space
const attach = (root: THREE.Object3D, bone: THREE.Object3D, m: THREE.Object3D, x: number, y: number, z: number) => { root.updateMatrixWorld(true); const w = root.localToWorld(V(x, y, z)); bone.add(m); m.position.copy(bone.worldToLocal(w)); return m; };

// ---------------------------------------------------------------- humans: rig v2 head/torso/hands/shoes + skinned arms and legs
export const makeRig4 = (L: Look2): Rig2 => {
  const r = makeRig2(L); r.root.updateMatrixWorld(true);
  const meshes = (g: THREE.Object3D) => g.children.filter((c) => (c as THREE.Mesh).isMesh);
  const skin = M(L.skin, 0.42); const pm = (r.hip[0].children.find((c) => (c as THREE.Mesh).isMesh) as THREE.Mesh).material as THREE.Material;
  const sleeve = (r.sh[0].children.find((c) => (c as THREE.Mesh).isMesh) as THREE.Mesh).material as THREE.Material;
  const cuff = (meshes(r.el[0])[1] as THREE.Mesh).material as THREE.Material;
  r.hip.forEach((h, i) => { meshes(h).forEach((m) => h.remove(m)); const k = r.knee[i]; k.remove(meshes(k)[0]); const an = J(k, 0, -0.3, 0);
    skinTube(r.root, [{ o: h, rx: 0.225, ry: 0.235 }, { o: k, rx: L.shorts ? 0.185 : 0.215, ry: L.shorts ? 0.185 : 0.22 }, { o: an, rx: L.shorts ? 0.17 : 0.205, ry: L.shorts ? 0.17 : 0.21 }],
      L.shorts ? [pm, skin] : pm, { sq: 5, up: V(0, 0, 1), capA: 1.1, capB: 0.4, bands: L.shorts ? [0.88] : [], blend: 0.45 }); });
  r.sh.forEach((s, i) => { meshes(s).forEach((m) => s.remove(m)); const e = r.el[i]; const em = meshes(e); e.remove(em[0]); e.remove(em[1]); const wr = J(e, 0, -0.3, 0);
    skinTube(r.root, [{ o: s, rx: 0.21, ry: 0.22 }, { o: e, rx: 0.2, ry: 0.21 }, { o: wr, rx: 0.195, ry: 0.205 }], [sleeve, cuff], { sq: 5, up: V(0, 0, 1), capA: 0.55, capB: 0.3, bands: [1.72], blend: 0.45 }); });
  return r;
};

// ---------------------------------------------------------------- dinosaurs with skeleton + IK legs
export type Leg4 = { hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group; toe: THREE.Group; L: [number, number, number]; r: [number, number, number]; x: number; z0: number; ph: number };
export type Dino4 = { g: THREE.Group; body: THREE.Group; chest: THREE.Group; neck: THREE.Group; head: THREE.Group; jaw: THREE.Group; tail: THREE.Group[]; legs: THREE.Group[]; feet: THREE.Group[];
  L4: Leg4[]; arms: THREE.Group[]; by: number; footH: number; stride: number; lift: number; neckK: number; eyes: THREE.Group[] };
const ang = (v: THREE.Vector3) => Math.atan2(v.z, -v.y); // angle from 'down' towards forward (+z)
const mkLeg = (g: THREE.Group, par: THREE.Object3D, x: number, y: number, z: number, kO: number[], aO: number[], tO: number[], ph: number): Leg4 => {
  const hip = J(par, x, y, z), knee = J(hip, kO[0], kO[1], kO[2]), ankle = J(knee, aO[0], aO[1], aO[2]), toe = J(ankle, tO[0], tO[1], tO[2]);
  const vk = V(...(kO as [number, number, number])), va = V(...(aO as [number, number, number])), vt = V(...(tO as [number, number, number]));
  g.updateMatrixWorld(true); const tw = toe.getWorldPosition(V()); const z0 = g.worldToLocal(tw).z;
  return { hip, knee, ankle, toe, L: [vk.length(), va.length(), vt.length()], r: [ang(vk), ang(va), ang(vt)], x: g.worldToLocal(hip.getWorldPosition(V())).x, z0, ph };
};
const tail4 = (body: THREE.Group, z0: number, y0: number, n: number, len: number) => { const t: THREE.Group[] = []; let p: THREE.Object3D = body;
  for (let k = 0; k < n; k++) { const j = J(p, 0, k ? -0.04 * len : y0, k ? -len : z0); t.push(j); p = j; } const tip = J(p, 0, -0.04 * len, -len * 0.9); return { t, tip }; };
const arm4 = (root: THREE.Group, par: THREE.Object3D, sd: number, k: number, x: number, y: number, z: number, skin: THREE.Material, fingers: number) => {
  const sh = J(par, sd * x, y, z); sh.rotation.set(0.5, 0, sd * 0.15); const el = J(sh, 0, -0.95 * k, 0); el.rotation.x = -1.2; const hd = J(el, 0, -0.92 * k, 0); hd.rotation.x = 0.35;
  const rx = sh.rotation.x, ex = el.rotation.x, hx = hd.rotation.x; sh.rotation.set(0, 0, 0); el.rotation.x = 0; hd.rotation.x = 0; // bind straight, then bend
  skinTube(root, [{ o: sh, rx: 0.3 * k, ry: 0.3 * k }, { o: el, rx: 0.24 * k, ry: 0.24 * k }, { o: hd, rx: 0.22 * k, ry: 0.24 * k }], skin, { sq: 2.2, up: V(0, 0, 1), capB: 0.3, seg: 5, rad: 12 });
  part(hd, rb(0.6 * k, 0.4 * k, 0.5 * k, 0.18 * k), skin, 0, -0.12 * k, 0); const cm = M("#F4EBD8", 0.4);
  for (let q = 0; q < fingers; q++) { const fx = (q - (fingers - 1) / 2) * 0.24 * k; const f1 = J(hd, fx, -0.28 * k, 0.04 * k); f1.rotation.x = 0.25 + 0.15 * q;
    part(f1, rb(0.17 * k, 0.4 * k, 0.17 * k, 0.07 * k), skin, 0, -0.18 * k, 0); const c = part(f1, new THREE.ConeGeometry(0.08 * k, 0.32 * k, 6), cm, 0, -0.5 * k, 0.06 * k); c.rotation.x = Math.PI + 0.35; }
  sh.rotation.set(rx, 0, sd * 0.15); el.rotation.x = ex; hd.rotation.x = hx; return sh; };
const tone = (base: string, belly: string, back: string, bellyFrom: number, bellyTo: number) => { const cB = new THREE.Color(base), cL = new THREE.Color(belly), cD = new THREE.Color(back);
  return (p: number, _a: number, s: number) => { const c = cB.clone(); const bw = sm(bellyFrom - 0.6, bellyFrom, p) * (1 - sm(bellyTo, bellyTo + 0.6, p)); c.lerp(cL, bw * sm(-0.35, -0.75, s)); c.lerp(cD, 0.55 * sm(0.55, 0.95, s)); return c; }; };
const skinMat = (rough = 0.55) => new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: rough });

export const makeTRex4 = (): Dino4 => {
  const g = new THREE.Group(), body = J(g, 0, 6.2, 0); const by = 6.2;
  const base = "#3FAE6A", mat = skinMat(0.55), skin = M(base, 0.55), dark = M("#2C7A4B", 0.7), spike = M("#FF8A3D", 0.6);
  const chest = J(body, 0, 0.7, 1.8), neck = J(chest, 0, 1.1, 1.4), head = J(neck, 0, 2.0, 1.2);
  const { t: tail, tip } = tail4(body, -2.6, 0.2, 6, 1.9);
  // body: tail tip → tail → hips → chest → neck → head (one continuous skin)
  const R = [0.12, 0.35, 0.65, 0.95, 1.3, 1.7, 2.0];
  skinTube(g, [{ o: tip, rx: R[0], ry: R[0] }, ...tail.slice().reverse().map((t, k) => ({ o: t, rx: R[k + 1] * 1.05, ry: R[k + 1] })), { o: body, rx: 2.35, ry: 2.45, dy: -0.25 }, { o: chest, rx: 2.15, ry: 2.3, dy: -0.35 },
    { o: neck, rx: 1.45, ry: 1.5 }, { o: head, rx: 1.25, ry: 1.15 }], mat, { sq: 2.3, seg: 5, rad: 20, capA: 1, capB: 0.6, color: tone(base, "#F3E3A1", "#2F9A5A", 6.5, 8.8), blend: 0.4 });
  // head: skull + snout + eyes + brows + jaw (rigid on head bone)
  part(head, rb(3.4, 2.4, 3.8, 1.0), skin, 0, 0.35, 1.3); part(head, rb(3.0, 1.4, 2.2, 0.6), skin, 0, -0.05, 3.5);
  const eyes: THREE.Group[] = [];
  [-1, 1].forEach((sd) => { part(head, new THREE.SphereGeometry(0.12, 8, 6), M("#1D4D30", 0.6), sd * 0.6, 0.4, 4.6); eyes.push(eyeBall(head, sd * 1.2, 0.8, 2.7, 0.78, "#3E7A46", sd).g);
    const br = part(head, rb(1.1, 0.3, 0.5, 0.14), dark, sd * 1.15, 1.65, 2.9); br.rotation.z = sd * 0.12; });
  const jaw = J(head, 0, -0.75, 0.3); part(jaw, rb(2.9, 0.8, 4.4, 0.4), skin, 0, -0.2, 2.3); part(jaw, rb(2.5, 0.3, 3.9, 0.15), M("#5A1E2A", 0.8), 0, 0.2, 2.3); part(jaw, rb(1.4, 0.25, 2.1, 0.12), M("#E8677A", 0.6), 0, 0.35, 2.1);
  for (let k = 0; k < 7; k++) [-1, 1].forEach((sd) => { const t = part(head, new THREE.ConeGeometry(0.22, 0.7, 5), M("#FFFFFF", 0.3), sd * (1.2 - k * 0.03), -0.95, 1.7 + k * 0.48); t.rotation.x = Math.PI; });
  for (let k = 0; k < 4; k++) [-1, 1].forEach((sd) => { const t = part(jaw, new THREE.ConeGeometry(0.18, 0.5, 5), M("#FFFFFF", 0.3), sd * (1.1 - k * 0.05), 0.35, 2.6 + k * 0.5); void t; });
  // back spikes ride on their bones
  [[chest, 0, 2.95, 2.6], [chest, 0, 2.95, 1.4], [body, 0, 2.4, 0.2], [body, 0, 2.4, -1.1], [tail[0], 0, 2.5, -2.6], [tail[1], 0, 2.0, -4.4], [tail[2], 0, 1.5, -6.3], [tail[3], 0, 1.1, -8.2]].forEach(([b, x, y, z], k) => {
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.45 * (1 - k * 0.07), 1.1 * (1 - k * 0.06), 5), spike); s.castShadow = true; attach(g, b as THREE.Object3D, s, x as number, (y as number) + by, z as number); s.rotation.x = -0.2; });
  // legs: hip → knee (forward) → ankle (back) → toe; feet flat with claws
  const L4 = [-1, 1].map((sd, i) => mkLeg(g, body, sd * 1.95, -0.7, -0.5, [0, -2.3, 0.9], [0, -1.9, -1.4], [0, -0.8, 0.35], i * Math.PI));
  L4.forEach((l) => { skinTube(g, [{ o: l.hip, rx: 1.45, ry: 1.7 }, { o: l.knee, rx: 1.0, ry: 1.05 }, { o: l.ankle, rx: 0.6, ry: 0.6 }, { o: l.toe, rx: 0.5, ry: 0.5 }], mat,
      { sq: 2.3, up: V(0, 0, 1), seg: 5, rad: 16, capA: 0.9, capB: 0.5, color: () => new THREE.Color(base) });
    part(l.toe, rb(1.9, 0.8, 2.7, 0.38), dark, 0, -0.05, 0.55); [-0.6, 0, 0.6].forEach((cx) => { const c = part(l.toe, new THREE.ConeGeometry(0.18, 0.5, 6), M("#F4EBD8", 0.4), cx, -0.15, 1.95); c.rotation.x = Math.PI / 2; }); });
  const arms = [-1, 1].map((sd) => arm4(g, chest, sd, 1.3, 1.75, 0.2, 1.5, skin, 2));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, body, chest, neck, head, jaw, tail, legs: L4.map((l) => l.hip), feet: L4.map((l) => l.toe), L4, arms, by, footH: 0.5, stride: 2 * Math.PI * 1.8 / 2, lift: 1.1, neckK: 1, eyes };
};
export const makeRaptor4 = (col: string): Dino4 => {
  const g = new THREE.Group(), by = 1.9, body = J(g, 0, by, 0);
  const mat = skinMat(0.55), skin = M(col, 0.55), stripe = M(new THREE.Color(col).offsetHSL(0, 0, -0.22).getStyle(), 0.6);
  const chest = J(body, 0, 0.15, 0.8), neck = J(chest, 0, 0.45, 0.6), head = J(neck, 0, 1.0, 0.2);
  const { t: tail, tip } = tail4(body, -1.0, 0.05, 5, 0.9);
  const darkC = new THREE.Color(col).offsetHSL(0, 0, -0.22);
  const tn = tone(col, "#FFE9C2", darkC.getStyle(), 5.5, 8);
  skinTube(g, [{ o: tip, rx: 0.06, ry: 0.06 }, ...tail.slice().reverse().map((t, k) => ({ o: t, rx: [0.14, 0.24, 0.34, 0.45, 0.56][k], ry: [0.13, 0.22, 0.32, 0.43, 0.55][k] })),
    { o: body, rx: 0.66, ry: 0.68, dy: -0.05 }, { o: chest, rx: 0.6, ry: 0.62, dy: -0.08 }, { o: neck, rx: 0.36, ry: 0.4 }, { o: head, rx: 0.36, ry: 0.36 }], mat,
    { sq: 2.3, seg: 5, rad: 18, capB: 0.6, color: (p, a, s) => { const c = tn(p, a, s); const band = Math.sin(p * 6.3); if (s > 0.2 && band > 0.55 && p < 6.6) c.lerp(darkC, 0.6); return c; } });
  part(head, rb(1.0, 0.85, 1.4, 0.35), skin, 0, 0.12, 0.5); part(head, rb(0.8, 0.5, 0.9, 0.2), skin, 0, -0.03, 1.35);
  const eyes = [-1, 1].map((sd) => eyeBall(head, sd * 0.46, 0.26, 0.85, 0.3, "#F2B134", sd).g);
  const jaw = J(head, 0, -0.3, 0.4); part(jaw, rb(0.75, 0.25, 1.35, 0.1), skin, 0, -0.05, 0.6);
  for (let k = 0; k < 4; k++) [-1, 1].forEach((sd) => { const t = part(head, new THREE.ConeGeometry(0.06, 0.2, 4), M("#FFFFFF", 0.3), sd * 0.33, -0.3, 1.0 + k * 0.2); t.rotation.x = Math.PI; });
  const L4 = [-1, 1].map((sd, i) => mkLeg(g, body, sd * 0.5, -0.25, -0.25, [0, -0.7, 0.35], [0, -0.65, -0.45], [0, -0.17, 0.12], i * Math.PI));
  L4.forEach((l) => { skinTube(g, [{ o: l.hip, rx: 0.36, ry: 0.45 }, { o: l.knee, rx: 0.25, ry: 0.26 }, { o: l.ankle, rx: 0.15, ry: 0.15 }, { o: l.toe, rx: 0.13, ry: 0.13 }], mat,
      { sq: 2.2, up: V(0, 0, 1), seg: 5, rad: 12, capA: 0.9, capB: 0.5, color: () => new THREE.Color(col) });
    part(l.toe, rb(0.45, 0.22, 0.8, 0.1), stripe, 0, -0.02, 0.18); const sc = part(l.toe, new THREE.ConeGeometry(0.06, 0.32, 5), M("#F4EBD8", 0.4), 0.18, 0.1, 0.25); sc.rotation.x = -0.6; });
  const arms = [-1, 1].map((sd) => arm4(g, chest, sd, 0.5, 0.5, -0.05, 0.4, skin, 3));
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { g, body, chest, neck, head, jaw, tail, legs: L4.map((l) => l.hip), feet: L4.map((l) => l.toe), L4, arms, by, footH: 0.13, stride: 2.2, lift: 0.35, neckK: 1, eyes };
};
// long-neck (background): 4 legs, long neck, head WITH eyes
export const makeLongneck4 = (col = "#5E8F7A"): Dino4 => {
  const g = new THREE.Group(), by = 9.5, body = J(g, 0, by, 0);
  const mat = skinMat(0.8), skin = M(col, 0.8), tn = tone(col, new THREE.Color(col).offsetHSL(0, -0.05, 0.12).getStyle(), new THREE.Color(col).offsetHSL(0, 0, -0.1).getStyle(), 6.5, 8.6);
  const chest = J(body, 0, 0.3, 4.5), n1 = J(chest, 0, 2.2, 2.2), n2 = J(n1, 0, 3.4, 1.6), n3 = J(n2, 0, 3.4, 0.9), head = J(n3, 0, 2.8, 0.4);
  const { t: tail, tip } = tail4(body, -4.4, 0.0, 6, 2.6);
  skinTube(g, [{ o: tip, rx: 0.1, ry: 0.1 }, ...tail.slice().reverse().map((t, k) => ({ o: t, rx: [0.3, 0.6, 0.95, 1.4, 1.9, 2.6][k], ry: [0.3, 0.55, 0.9, 1.3, 1.8, 2.5][k] })),
    { o: body, rx: 3.6, ry: 3.4, dy: -0.4 }, { o: chest, rx: 3.3, ry: 3.2, dy: -0.4 }, { o: n1, rx: 1.6, ry: 1.7 }, { o: n2, rx: 1.15, ry: 1.2 }, { o: n3, rx: 0.9, ry: 0.95 }, { o: head, rx: 0.85, ry: 0.8 }], mat,
    { sq: 2.2, seg: 5, rad: 20, capB: 0.7, color: tn });
  part(head, rb(1.7, 1.3, 2.4, 0.55), skin, 0, 0.3, 0.9); const eyes = [-1, 1].map((sd) => eyeBall(head, sd * 0.8, 0.65, 1.2, 0.5, "#2A3A2E", sd).g);
  const jaw = J(head, 0, -0.25, 0.6); part(jaw, rb(1.4, 0.4, 1.8, 0.18), skin, 0, -0.1, 0.6);
  const L4: Leg4[] = []; [[body, -2.0, -1.2, 0], [chest, 1.0, -1.5, Math.PI / 2]].forEach(([par, z, y, ph]) => [-1, 1].forEach((sd, i) => L4.push(mkLeg(g, par as THREE.Group, sd * 2.4, y as number, z as number,
    [0, -3.6, 0.5], [0, -3.0, -0.4], [0, -1.1, 0.1], (ph as number) + i * Math.PI))));
  L4.forEach((l) => { skinTube(g, [{ o: l.hip, rx: 1.4, ry: 1.6 }, { o: l.knee, rx: 1.0, ry: 1.0 }, { o: l.ankle, rx: 0.85, ry: 0.85 }, { o: l.toe, rx: 0.9, ry: 0.9 }], mat, { sq: 2.2, up: V(0, 0, 1), seg: 4, rad: 14, capB: 0.4, color: () => new THREE.Color(col) });
    part(l.toe, new THREE.CylinderGeometry(1.0, 1.1, 0.7, 14), skin, 0, -0.3, 0.1); });
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, body, chest, neck: n1, head, jaw, tail, legs: L4.map((l) => l.hip), feet: L4.map((l) => l.toe), L4, arms: [], by, footH: 0.65, stride: 6, lift: 0.7, neckK: 0.5, eyes };
};

// ---------------------------------------------------------------- pose + gait (IK keeps feet planted, no sliding)
export type DPose = { pitch?: number; neck?: number; tilt?: number; jaw?: number; wag?: number; f: number; walk?: number; A?: number; turn?: number };
const Q = new THREE.Quaternion(), TV = V();
const solveLeg = (d: Dino4, l: Leg4, tg: THREE.Vector3, footPitch: number) => {
  // tg: wanted toe joint position in dino root (g) space; solve in the hip's parent frame
  const par = l.hip.parent as THREE.Object3D; d.g.updateMatrixWorld(true);
  const T = par.worldToLocal(d.g.localToWorld(tg.clone()));
  par.getWorldQuaternion(Q); const gq = d.g.getWorldQuaternion(new THREE.Quaternion()); const inv = Q.clone().invert().multiply(gq);
  const m = V(0, -l.L[2] * 0.95, l.L[2] * 0.3).applyQuaternion(inv); // metatarsus stays near vertical in the world
  const H = l.hip.position, A = T.clone().sub(m);
  const dy = A.y - H.y, dz = A.z - H.z; let dd = Math.hypot(dy, dz); const L1 = l.L[0], L2 = l.L[1]; dd = Math.min(L1 + L2 - 1e-3, Math.max(Math.abs(L1 - L2) + 1e-3, dd));
  const phi = Math.atan2(dz, -dy), al = Math.acos((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd));
  const t1 = phi + al; const K = V(0, H.y - L1 * Math.cos(t1), H.z + L1 * Math.sin(t1)); const t2 = Math.atan2(A.z - K.z, -(A.y - K.y)); const t3 = Math.atan2(m.z, -m.y);
  l.hip.rotation.set(-(t1 - l.r[0]), 0, 0); l.knee.rotation.set(-(t2 - (t1 - l.r[0]) - l.r[1]), 0, 0); l.ankle.rotation.set(-(t3 - (t2 - l.r[1]) - l.r[2]), 0, 0);
  // foot: flat in the world (+ toe-down in swing)
  const parPitch = new THREE.Euler().setFromQuaternion(inv.clone().invert(), "XYZ").x;
  l.toe.rotation.set((t3 - l.r[2]) - parPitch + footPitch, 0, 0);
};
export const poseDino4 = (d: Dino4, x: number, z: number, ry: number, o: DPose) => {
  const A = o.A ?? 0, ph = o.walk ?? 0, f = o.f;
  d.g.position.set(x, 0, z); d.g.rotation.set(0, ry, 0);
  const bob = A > 0 ? -Math.cos(2 * ph) * 0.06 * d.by * A : 0.012 * d.by * Math.sin(f * 0.07);
  d.body.position.y = d.by + bob - 0.05 * d.by * A; d.body.rotation.set((o.pitch ?? 0) + 0.04 * A * Math.sin(2 * ph), 0.05 * A * Math.sin(ph) + (o.turn ?? 0) * 0.3, 0.035 * A * Math.sin(ph));
  d.chest.rotation.set(0.02 * Math.sin(f * 0.07), (o.turn ?? 0) * 0.3 - 0.04 * A * Math.sin(ph), -0.02 * A * Math.sin(ph)); d.chest.scale.set(1 + 0.012 * Math.sin(f * 0.11), 1, 1);
  // neck/head: split the bend over the chain, head counters gait bob (stays steady, like real animals)
  const nk = o.neck ?? 0, tl = o.tilt ?? 0, steady = -(0.04 * A * Math.sin(2 * ph));
  const chain: THREE.Object3D[] = []; let p: THREE.Object3D | null = d.head.parent; while (p && p !== d.chest) { chain.unshift(p); p = p.parent; }
  chain.forEach((c) => c.rotation.set((nk * 0.6 + steady) / chain.length, (o.turn ?? 0) * 0.4 / chain.length, tl * 0.4 / chain.length));
  d.head.rotation.set(nk * 0.4 - (o.pitch ?? 0) * 0.3 + 0.03 * Math.sin(f * 0.05 + 1), (o.turn ?? 0) * 0.3, tl * 0.6);
  d.jaw.rotation.x = o.jaw ?? 0;
  // tail: follow-through wave + counter-sway to the hips
  const wag = o.wag ?? 0.15;
  d.tail.forEach((t, k) => t.rotation.set(0.04 + 0.03 * k * (1 - A), wag * Math.sin(f * 0.3 - k * 0.7) - 0.06 * A * Math.sin(ph - 0.6 - k * 0.5), 0));
  d.arms.forEach((a, k) => { a.rotation.x = 0.5 + 0.12 * Math.sin(f * 0.09 + k) + 0.25 * A * Math.sin(ph + k * Math.PI); });
  // legs: stance = foot fixed on the ground while the body passes, swing = lift + toe down
  d.g.updateMatrixWorld(true);
  d.L4.forEach((l) => { const c = (((ph + l.ph) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); const S = d.stride * sm(0, 0.25, A);
    let fz: number, lift = 0, fp = 0;
    if (c < Math.PI) { fz = S / 2 - S * (c / Math.PI); } else { const u = (c - Math.PI) / Math.PI; fz = -S / 2 + S * sm(0, 1, u); lift = Math.sin(u * Math.PI) * d.lift * Math.min(1, A * 2); fp = 0.5 * Math.sin(u * Math.PI) * Math.min(1, A * 2); }
    TV.set(l.x, d.footH + lift, l.z0 + fz);
    solveLeg(d, l, TV, fp); });
};

// ---------------------------------------------------------------- vine with real leaves (no flat rectangles)
export const vineLeaves = (vine: THREE.Object3D, len: number, n = 12) => { for (let k = 0; k < n; k++) { const y = -1.2 - (k / n) * (len - 1.6), sd = k % 2 ? 1 : -1;
  const l = new THREE.Mesh(LEAFG, leafM(LC[k % 4])); l.position.set(0.05 * sd, y, 0); l.rotation.set(0.35 * (k % 3 - 1), sd * 0.6 + k * 0.9, sd * 2.1); l.scale.setScalar(0.32 + 0.06 * (k % 3)); l.castShadow = true; vine.add(l); } };
