import * as THREE from "three";
import { random } from "remotion";
import { M, rb, part, tex, V3, CAPF, box, prism } from "./Town";
import { once, shade, sidingM, brickM, roofM, woodM, grassM, asphM, walkM, blob, bush, rep, SKY, skyDome } from "./Look2";
import { tree3 } from "./Look3";
import { skinTube } from "./Skel4";
import { eyeBall } from "./DinoPrev";
import type { Rig2 } from "./House";

// "Knockers" episode: one house in cross-section (door wall = plane x 0, inside x<0, street x>0), bedroom, bakery, classroom + skinned dog.
const J = (p: THREE.Object3D, x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// ---------------------------------------------------------------- dog with skeleton (skinned body/neck/tail/legs, 2-bone IK, planted paws)
type DLeg = { hip: THREE.Group; kn: THREE.Group; paw: THREE.Group; x: number; z: number; bend: number };
export type Dog4 = { g: THREE.Group; body: THREE.Group; chest: THREE.Group; neck: THREE.Group; head: THREE.Group; jaw: THREE.Group; ears: THREE.Group[]; tail: THREE.Group[]; legs: DLeg[]; brows: THREE.Mesh[]; teeth: THREE.Group; lids: THREE.Mesh[] };
const UL = 0.3, LL = 0.29;
export const makeDog4 = (): Dog4 => {
  const g = new THREE.Group(), body = J(g, 0, 0.74, 0), chest = J(body, 0, 0.03, 0.42), neck = J(chest, 0, 0.17, 0.16), head = J(neck, 0, 0.3, 0.14);
  const base = "#D99A4E", fur = M(base, 0.8), white = M("#FFF4E2", 0.8), dark = M("#7A4A24", 0.8), mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", vertexColors: true, roughness: 0.8 });
  const tail = [J(body, 0, 0.12, -0.46)]; tail.push(J(tail[0], 0, 0, -0.2)); tail.push(J(tail[1], 0, 0, -0.18)); const tip = J(tail[2], 0, 0, -0.14);
  const cB = new THREE.Color(base), cW = new THREE.Color("#FFF4E2"), cD = new THREE.Color("#8A5228");
  skinTube(g, [{ o: tip, rx: 0.04, ry: 0.04 }, { o: tail[2], rx: 0.065, ry: 0.065 }, { o: tail[1], rx: 0.075, ry: 0.075 }, { o: tail[0], rx: 0.13, ry: 0.13 }, { o: body, rx: 0.29, ry: 0.27 }, { o: chest, rx: 0.3, ry: 0.3 }, { o: neck, rx: 0.2, ry: 0.21 }, { o: head, rx: 0.17, ry: 0.17 }], mat,
    { sq: 2.4, seg: 6, rad: 18, capB: 0.4, color: (p, _a, s) => { const c = cB.clone(); if (p < 0.9) return cW.clone(); if (s < -0.45 && p > 3.4) c.copy(cW); if (s > 0.35 && p > 3.5 && p < 5.3) c.lerp(cD, 0.85); return c; } });
  const legs: DLeg[] = []; ([[chest, -0.19, 0.02, 1], [chest, 0.19, 0.02, 1], [body, -0.19, -0.3, 1], [body, 0.19, -0.3, 1]] as any[]).forEach(([p, x, z, bend]) => { const hip = J(p, x, p === chest ? -0.13 : -0.1, z), kn = J(hip, 0, -UL, 0), paw = J(kn, 0, -LL, 0);
    skinTube(g, [{ o: hip, rx: 0.12, ry: 0.15 }, { o: kn, rx: 0.088, ry: 0.092 }, { o: paw, rx: 0.08, ry: 0.08 }], mat, { sq: 2.4, up: V3(0, 0, 1), seg: 6, rad: 12, capB: 0.4, color: (q) => (q > 1.45 ? cW.clone() : cB.clone()) });
    part(paw, rb(0.2, 0.12, 0.27, 0.05), white, 0, 0, 0.05); legs.push({ hip, kn, paw, x, z: z + (p === chest ? 0.42 : 0), bend }); });
  part(head, rb(0.5, 0.45, 0.46, 0.17), fur, 0, 0.12, 0.06); part(head, rb(0.17, 0.4, 0.1, 0.045), white, 0, 0.17, 0.265); part(head, rb(0.29, 0.2, 0.32, 0.09), white, 0, 0.0, 0.38);
  part(head, rb(0.13, 0.09, 0.08, 0.035), M("#1B1720", 0.25), 0, 0.075, 0.54);
  const eyes = [-1, 1].map((sd) => eyeBall(head, sd * 0.15, 0.17, 0.25, 0.088, "#5A3416", sd).g); void eyes;
  const brows = [-1, 1].map((sd) => part(head, rb(0.14, 0.045, 0.06, 0.02), dark, sd * 0.15, 0.31, 0.3));
  const lids: THREE.Mesh[] = [];
  const jaw = J(head, 0, -0.08, 0.2); part(jaw, rb(0.24, 0.07, 0.3, 0.03), white, 0, -0.035, 0.15); part(jaw, rb(0.14, 0.03, 0.22, 0.014), M("#E8677A", 0.6), 0, 0.008, 0.17);
  const teeth = J(head, 0, -0.09, 0.4); [-0.1, -0.04, 0.04, 0.1].forEach((x, i) => { const t = part(teeth, new THREE.ConeGeometry(0.022, i % 3 ? 0.05 : 0.09, 5), M("#FFFFFF", 0.3), x, 0, 0.11); t.rotation.x = Math.PI; });
  const ears = [-1, 1].map((sd) => { const e = J(head, sd * 0.24, 0.3, 0.02), e2 = J(e, 0, -0.17, 0); skinTube(g, [{ o: e, rx: 0.1, ry: 0.05 }, { o: e2, rx: 0.12, ry: 0.05 }, { o: J(e2, 0, -0.14, 0), rx: 0.08, ry: 0.04 }], dark, { sq: 2.4, up: V3(sd, 0, 0), seg: 5, rad: 12, capA: 0.8, capB: 0.8 }); return e; });
  const col = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.035, 8, 24), M("#D7263D", 0.5)); col.position.set(0, 0.13, 0.05); col.rotation.x = Math.PI / 2 - 0.45; col.castShadow = true; neck.add(col);
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), M("#FFD23A", 0.25)); tag.rotation.x = Math.PI / 2; tag.position.set(0, 0.15, 0.25); neck.add(tag);
  g.scale.setScalar(1.18); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, body, chest, neck, head, jaw, ears, tail, legs, brows, teeth, lids };
};
export type DogP = { x: number; z: number; ry: number; sit?: number; growl?: number; turn?: number; nod?: number; tilt?: number; wag?: number; bark?: number; walk?: number; f: number; back?: number };
export const poseDog4 = (d: Dog4, p: DogP) => { const f = p.f, s = p.sit ?? 0, G = p.growl ?? 0, w = p.walk ?? 0, sh = G * 0.006 * Math.sin(f * 2.2);
  d.g.visible = true; d.g.position.set(p.x, 0, p.z); d.g.rotation.y = p.ry;
  const br = 0.008 * Math.sin(f * 0.14);
  d.body.position.set(sh, 0.74 - 0.27 * s - 0.05 * G + br + (w ? 0.015 * Math.sin(w * 2) : 0), -0.02 * s - 0.05 * G); d.body.rotation.set(-0.62 * s + 0.12 * G, 0, w ? 0.03 * Math.sin(w) : 0); d.chest.rotation.set(-0.1 * s, 0, 0);
  const pitch = d.body.rotation.x + d.chest.rotation.x;
  d.neck.rotation.set(-pitch * 0.55 + 0.35 * G, (p.turn ?? 0) * 0.4, 0); d.head.rotation.set(-pitch * 0.45 - 0.3 * G + (p.nod ?? 0), (p.turn ?? 0) * 0.6, p.tilt ?? 0, "YXZ");
  const bk = p.bark ?? 0; d.jaw.rotation.x = 0.1 + 0.55 * bk + 0.16 * G; d.teeth.visible = G > 0.3 || bk > 0.2; if (bk) d.head.rotation.x -= 0.2 * bk;
  d.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (-0.15 + 0.6 * G); b.position.y = 0.31 - 0.045 * G; });
  const wg = p.wag ?? 0; d.tail.forEach((t, i) => { const up = i === 0 ? 0.75 - 1.2 * G + 0.45 * s : 0.22; t.rotation.set(up, 0.5 * wg * Math.sin(f * 0.55 - i * 0.7), 0); });
  d.ears.forEach((e, i) => { const sd = i ? 1 : -1; e.rotation.set(0.5 * G + 0.04 * Math.sin(f * 0.1 + i) + 0.3 * bk, 0, sd * (0.22 + 0.1 * G)); });
  d.g.updateMatrixWorld(true); const gs = V3();
  d.legs.forEach((l, i) => { const front = i < 2, ph = w + (i === 0 || i === 3 ? 0 : Math.PI); let tz = l.z, ty = 0.06; if (s) tz += s * (front ? -0.02 : 0.06); if (G) tz += front ? 0.07 * G : -0.05 * G;
    if (w) { tz += 0.17 * Math.cos(ph); ty += 0.12 * Math.max(0, -Math.sin(ph)); }
    const T = (l.hip.parent as THREE.Object3D).worldToLocal(d.g.localToWorld(gs.set(l.x * (1 + 0.25 * s * (front ? 0 : 1)), ty, tz).clone())).sub(l.hip.position);
    const yz = Math.max(0.12, Math.min(UL + LL - 0.004, Math.hypot(T.y, T.z))), th = Math.atan2(-T.z, -T.y), A = Math.acos(Math.max(-1, Math.min(1, (UL * UL + yz * yz - LL * LL) / (2 * UL * yz)))), K = Math.PI - Math.acos(Math.max(-1, Math.min(1, (UL * UL + LL * LL - yz * yz) / (2 * UL * LL))));
    const b = front ? 1 : -1; l.hip.rotation.set(th + b * A, 0, Math.atan2(T.x, -T.y) * 0.9); l.kn.rotation.x = -b * K; const par = front ? pitch : d.body.rotation.x; l.paw.rotation.x = -(par + l.hip.rotation.x + l.kn.rotation.x); });
  d.g.updateMatrixWorld(true); };

// ---------------------------------------------------------------- hoodie front with a 7 (mirrored = clue)
export const front7 = (r: Rig2, mir: boolean, mud = false) => { const m = r.chest.children.find((c) => Array.isArray((c as THREE.Mesh).material)) as THREE.Mesh; const c = r.look.shirt;
  const t = once("f7" + c + mir + mud, () => new THREE.MeshStandardMaterial({ roughness: 0.78, map: tex(512, 512, (g) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); g.fillStyle = shade(c, -0.08); g.fillRect(104, 350, 304, 130); g.fillStyle = shade(c, -0.14); g.fillRect(104, 350, 304, 10);
    g.strokeStyle = "#F4F4F4"; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(208, 6); g.lineTo(202, 92); g.moveTo(304, 6); g.lineTo(310, 92); g.stroke();
    g.save(); if (mir) { g.translate(512, 0); g.scale(-1, 1); } g.font = `400 250px ${CAPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 22; g.lineJoin = "round"; g.strokeStyle = "#1E1A22"; g.strokeText("7", 256, 232); g.fillStyle = "#FFD23F"; g.fillText("7", 256, 232); g.restore();
    if (mud) for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(${84 + 20 * random("mc" + k)},56,32,0.92)`; const x = random("mx" + k) * 512, y = 300 + random("my" + k) * 230 - (k % 5 === 0 ? 180 : 0), R = 16 + random("mr" + k) * 46; g.beginPath(); for (let a = 0; a <= 14; a++) { const q = (a / 14) * 6.283, rr = R * (0.75 + 0.4 * random(`mq${k}${a % 14}`)); g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } g.fill(); } }) }));
  const A = (m.material as THREE.Material[]).slice(); A[4] = t; m.material = A; };
const SPH = new THREE.SphereGeometry(1, 12, 9);
export const addMud = (r: Rig2) => { const mm = M("#5E3E24", 0.55), m2 = M("#744E2E", 0.6); const s = (o: THREE.Object3D, x: number, y: number, z: number, a: number, b: number, c: number, k = 0) => { const q = part(o, SPH, k ? m2 : mm, x, y, z); q.scale.set(a, b, c); };
  s(r.neck, 0.21, 0.13, 0.3, 0.085, 0.06, 0.03); s(r.neck, -0.24, 0.52, 0.3, 0.07, 0.05, 0.03, 1); s(r.neck, -0.33, 0.25, 0.1, 0.03, 0.1, 0.13); s(r.neck, 0.33, 0.4, 0.05, 0.03, 0.09, 0.1, 1); s(r.neck, 0.12, 0.72, 0.24, 0.12, 0.06, 0.1); s(r.neck, -0.2, 0.78, 0.05, 0.13, 0.07, 0.12, 1);
  [0, 1].forEach((i) => { const d = i ? 1 : -1; s(r.sh[i], d * 0.2, -0.2, 0.06, 0.04, 0.13, 0.12, i); s(r.el[i], 0.02, -0.14, 0.2, 0.12, 0.09, 0.03, 1 - i); s(r.el[i], 0, -0.42, 0.18, 0.1, 0.06, 0.04, i); s(r.knee[i], 0.03 * d, -0.05, 0.21, 0.15, 0.13, 0.04, i); s(r.hip[i], d * 0.1, -0.25, 0.23, 0.11, 0.09, 0.04, 1 - i); s(r.knee[i], 0, -0.36, 0.3, 0.2, 0.08, 0.09); }); };

// ---------------------------------------------------------------- textures
const wallP = (c: string, k: string) => once("wp" + k, () => new THREE.MeshStandardMaterial({ roughness: 0.95, map: rep(tex(128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = shade(c, -0.04); g.fillRect(0, 0, 64, 128); }), 4, 1) }));
const floorM = () => once("kfl", () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: rep(tex(256, 256, (g) => { for (let r = 0; r < 8; r++) { g.fillStyle = shade("#B98252", (random("fl" + r) - 0.5) * 0.06); g.fillRect(0, r * 32, 256, 32); g.fillStyle = "rgba(60,30,10,0.4)"; g.fillRect(0, r * 32 + 30, 256, 2); g.fillRect((r * 97) % 256, r * 32, 2, 32); } }), 3, 3) }));
const sign2 = (w: number, h: number, bg: string, lines: [string, number, string, number][], pw: number) => { const t = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach(([s, sz, c, y]) => { g.font = `400 ${sz}px ${CAPF}`; g.fillStyle = c; g.fillText(s, w / 2, y); }); }); t.anisotropy = 8;
  return new THREE.Mesh(new THREE.BoxGeometry(pw, (pw * h) / w, 0.06), [M(bg), M(bg), M(bg), M(bg), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), M(bg)]); };

export const clockG = () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 40), M("#7A4A2A", 0.5)); c.rotation.x = Math.PI / 2; g.add(c);
  const t = tex(512, 512, (x) => { x.fillStyle = "#FFF9EA"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#1E1A22"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `400 66px ${CAPF}`; for (let k = 1; k <= 12; k++) { const a = (k / 12) * 6.2832; x.fillText(String(k), 256 + Math.sin(a) * 192, 260 - Math.cos(a) * 192); } });
  const fc = new THREE.Mesh(new THREE.CircleGeometry(0.54, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); fc.position.z = 0.065; g.add(fc);
  const hh = J(g, 0, 0, 0.08), mh = J(g, 0, 0, 0.1), sh = J(g, 0, 0, 0.115); part(hh, rb(0.055, 0.29, 0.015, 0.007), M("#1E1A22"), 0, 0.125, 0); part(mh, rb(0.038, 0.43, 0.015, 0.007), M("#1E1A22"), 0, 0.19, 0); part(sh, rb(0.016, 0.46, 0.01, 0.004), M("#D7263D"), 0, 0.18, 0);
  return { g, set: (h: number, m: number, s: number) => { hh.rotation.z = -((h % 12) + m / 60) / 12 * 6.2832; mh.rotation.z = -(m / 60) * 6.2832; sh.rotation.z = -(s / 60) * 6.2832; } }; };

// neighbour house, front towards +x (own local frame)
const home = (p: THREE.Object3D, x: number, z: number, ry: number, col: string, roof: string, door: string, seed: string) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const w = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 7.6), sidingM(col)); w.position.set(-3.2, 2.1, 0); w.castShadow = w.receiveShadow = true; g.add(w);
  const r = new THREE.Mesh(prism(8.6, 2.8, 7.4), roofM(roof)); r.rotation.y = Math.PI / 2; r.position.set(-3.2, 4.2, 0); r.castShadow = true; g.add(r); g.userData.roof = r;
  const glow = new THREE.MeshStandardMaterial({ color: "#FFC46B", emissive: new THREE.Color("#FFB04A"), emissiveIntensity: 1.5 });
  [-2.4, 2.4].forEach((wz) => { box(g, 0.1, 1.6, 1.6, 0.03, 2.2, wz, "#FFFFFF", false); box(g, 0.1, 1.35, 1.35, 0.06, 2.2, wz, glow as any, false); box(g, 0.12, 1.35, 0.08, 0.08, 2.2, wz, "#FFFFFF", false); box(g, 0.12, 0.08, 1.35, 0.08, 2.2, wz, "#FFFFFF", false); });
  box(g, 0.1, 3.2, 1.8, 0.03, 1.6, 0, "#FFFFFF", false); part(g, rb(0.12, 3.0, 1.5, 0.04), M(door, 0.5), 0.08, 1.5, 0); part(g, SPH, M("#FFD23A", 0.3), 0.2, 1.45, 0.55).scale.setScalar(0.09);
  box(g, 1.6, 0.14, 2.4, 0.85, 0.07, 0, "#B9B2A6"); const pl = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 1.1), toneMapped: false })); pl.scale.setScalar(0.14); pl.position.set(0.25, 3.5, 0); g.add(pl); bush(g, 0.7, 2.6, 0.9, seed); bush(g, 0.7, -2.6, 0.9, seed + "b"); return g; };

const lampPost = (p: THREE.Object3D, x: number, z: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); part(g, new THREE.CylinderGeometry(0.07, 0.11, 4.6, 10), M("#2A2F3C", 0.4), 0, 2.3, 0); const b = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.4), toneMapped: false })); b.scale.setScalar(0.3); b.position.y = 4.75; g.add(b); part(g, new THREE.ConeGeometry(0.5, 0.35, 12), M("#2A2F3C", 0.4), 0, 5.1, 0); return g; };

export type KWorld = ReturnType<typeof buildKnock>;
export const H = 4.2;
export const buildKnock = () => {
  const R = new THREE.Group(); R.add(skyDome());
  // stars + moon
  { const geo = new THREE.BufferGeometry(), P: number[] = []; for (let k = 0; k < 500; k++) { const a = random("sa" + k) * 6.28, y = 0.08 + random("sy" + k) * 0.9, r = Math.sqrt(1 - Math.min(0.98, y * y)); P.push(Math.cos(a) * r * 400, y * 400, Math.sin(a) * r * 400); } geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); const s = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#DDE4FF", size: 2, fog: false, transparent: true, opacity: 0.8 })); s.frustumCulled = false; R.add(s); }
  const out = new THREE.Group(), inn = new THREE.Group(), frontW = new THREE.Group(), sideW = new THREE.Group(), roofG = new THREE.Group(), ceil = new THREE.Group(); R.add(out, inn, frontW, sideW, roofG, ceil);
  // ---- outside
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), grassM()); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; out.add(gr);
  const rd = new THREE.Mesh(new THREE.PlaneGeometry(200, 5), asphM()); rd.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rd.position.set(11.5, 0.02, 0); rd.receiveShadow = true; out.add(rd);
  [8.1, 14.9].forEach((x) => { const s = new THREE.Mesh(new THREE.BoxGeometry(200, 0.12, 1.6), walkM()); s.rotation.y = Math.PI / 2; s.position.set(x, 0.03, 0); s.receiveShadow = true; out.add(s); });
  const pm = M("#CFC6B6", 0.9); for (let k = 0; k < 5; k++) box(out, 0.95, 0.08, 1.5, 2.35 + k * 1.12, 0.035, 0, pm); box(out, 1.7, 0.1, 2.6, 0.97, 0.05, 0, "#B9B2A6");
  const homes = [home(out, 0, 13, 0, "#E8C27A", "#8A4B3A", "#3F7FBF", "h1"), home(out, 0, -13, 0, "#D98C8C", "#5A5F7A", "#3E9E6A", "h2"), home(out, 0, 26, 0, "#9FC7A2", "#7A4B5A", "#C9562B", "h3"), home(out, 0, -26, 0, "#B7A5D8", "#4A5F7A", "#D7263D", "h4")];
  [-26, -13, 0, 13, 26].forEach((z, i) => homes.push(home(out, 21, z, Math.PI, ["#A8C9E8", "#F0B48A", "#C9D88A", "#E8A5B8", "#8FC7C2"][i], ["#5A4B7A", "#7A4B3A", "#8A4B3A", "#4A5F7A", "#7A3B4A"][i], ["#D7263D", "#3F7FBF", "#8A5BD8", "#3E9E6A", "#E8742A"][i], "o" + i)));
  const lamps = [[6.8, 6.5], [6.8, -6.5], [6.8, 19.5], [6.8, -19.5], [16.2, 6.5], [16.2, -6.5]].map(([x, z]) => lampPost(out, x, z));
  const trees = [[4, 8.2, 0.9], [4.2, -8, 1], [-4, 9, 1.3], [-5, -9, 1.2], [18.5, 7, 0.9], [18, -7, 1], [4, 20, 1], [4, -20, 1], [30, 3, 1.6], [31, -10, 1.7], [30, 15, 1.6]].map(([x, z, s], i) => tree3(out, x, z, "kt" + i, s)); const bushF = new THREE.Group(); R.add(bushF); bush(bushF, 0.8, 2.5, 0.95, "b1"); bush(out, 0.8, -2.5, 0.95, "b2");
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshStandardMaterial({ color: "#7A5030", roughness: 0.3 })); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.2, 0.85, 1); puddle.position.set(3.4, 0.02, 1.9); puddle.receiveShadow = true; const pudG = new THREE.Group(); R.add(pudG); pudG.position.y = 0.02; pudG.add(puddle);
  const pud2 = new THREE.Mesh(new THREE.CircleGeometry(1.35, 32), M("#8A6038", 0.9)); pud2.rotation.x = -Math.PI / 2; pud2.scale.set(1.2, 0.85, 1); pud2.position.set(3.4, 0.01, 1.9); pud2.receiveShadow = true; pudG.add(pud2);
  // ---- Theo's house: walls with siding outside / wallpaper inside
  const sd = sidingM("#7FB7D9"), wp = wallP("#E9C99B", "liv"), T = 0.22;
  const wallX = (p: THREE.Object3D, z0: number, z1: number, y0: number, y1: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(T, y1 - y0, z1 - z0), [sd, wp, M("#FFFFFF"), M("#FFFFFF"), M("#F6F0E4"), M("#F6F0E4")]); m.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; p.add(m); };
  wallX(R, -4, -0.8, 0, H); wallX(R, -0.8, 0.8, 3.15, H); wallX(frontW, 0.8, 4, 0, H);
  const wz = (p: THREE.Object3D, z: number, inP: number) => { const mats = [sd, sd, M("#FFFFFF"), M("#FFFFFF"), sd, sd]; mats[inP] = wp; const m = new THREE.Mesh(new THREE.BoxGeometry(10, H, T), mats); m.position.set(-5, H / 2, z); m.castShadow = m.receiveShadow = true; p.add(m); };
  wz(inn, -4, 4); wz(sideW, 4, 5); { const m = new THREE.Mesh(new THREE.BoxGeometry(T, H, 8), [wp, sd, sd, sd, sd, sd]); m.position.set(-10, H / 2, 0); m.castShadow = m.receiveShadow = true; inn.add(m); }
  { const r = new THREE.Mesh(prism(9.4, 3.2, 11), roofM("#4A5F9A")); r.rotation.y = Math.PI / 2; r.position.set(-5, H, 0); r.castShadow = true; roofG.add(r); }
  const c0 = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 8), M("#F2E9D8", 0.95)); c0.position.set(-5, H + 0.05, 0); c0.castShadow = true; ceil.add(c0);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 8), floorM()); fl.position.set(-5, 0.0, 0); fl.position.y = 0.0; fl.receiveShadow = true; inn.add(fl); fl.position.y = 0.01; // top at .05
  box(inn, 10, 0.24, 0.06, -5, 0.17, -3.86, "#FFFFFF", false); box(inn, 0.06, 0.24, 8, -9.86, 0.17, 0, "#FFFFFF", false); box(R, 0.06, 0.24, 3.1, -0.14, 0.17, -2.45, "#FFFFFF", false); box(frontW, 0.06, 0.24, 3.1, -0.14, 0.17, 2.45, "#FFFFFF", false);
  // windows on the street wall (left+right of the door)
  const winX = (p: THREE.Object3D, z: number) => { const glow = new THREE.MeshStandardMaterial({ color: "#FFC46B", emissive: new THREE.Color("#FFB04A"), emissiveIntensity: 1.3 }), nt = new THREE.MeshStandardMaterial({ color: "#1E2A5A", emissive: new THREE.Color("#22306A"), emissiveIntensity: 0.7, roughness: 0.15 });
    box(p, 0.3, 1.75, 1.75, 0, 2.3, z, "#FFFFFF", false); const g1 = box(p, 0.06, 1.5, 1.5, 0.14, 2.3, z, glow as any, false); const g2 = box(p, 0.06, 1.5, 1.5, -0.14, 2.3, z, nt as any, false); [0.18, -0.18].forEach((x) => { box(p, 0.03, 1.5, 0.08, x, 2.3, z, "#FFFFFF", false); box(p, 0.03, 0.08, 1.5, x, 2.3, z, "#FFFFFF", false); }); return { g1, g2, glow }; };
  const winL = winX(R, -2.45), winR = winX(frontW, 2.45);
  const lock = J(R, -0.24, 1.55, -2.45); part(lock, rb(0.08, 0.14, 0.3, 0.03), M("#FFD23A", 0.3), 0, 0.02, 0);
  // door (hinge at z -0.75): opens inwards
  const door = J(R, 0, 0.05, -0.74); const dM = M("#D7463D", 0.45), dD = M("#B23830", 0.5); part(door, rb(0.13, 3.06, 1.48, 0.03), dM, 0, 1.53, 0.74); [-1, 1].forEach((s) => [0.85, 2.0].forEach((y) => part(door, rb(0.03, 0.85, 1.05, 0.012), dD, s * 0.068, y, 0.74)));
  [-1, 1].forEach((s) => { const k = part(door, SPH, M("#FFD23A", 0.25), s * 0.15, 1.45, 1.32); k.scale.setScalar(0.085); const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), M("#FFD23A", 0.25)); pe.rotation.z = Math.PI / 2; pe.position.set(s * 0.075, 2.55, 0.74); door.add(pe); const pi = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.035, 16), M("#101018", 0.1)); pi.rotation.z = Math.PI / 2; pi.position.set(s * 0.078, 2.55, 0.74); door.add(pi); });
  const num = sign2(256, 200, "#D7463D", [["12", 150, "#FFE9B0", 104]], 0.42); num.rotation.y = Math.PI / 2; num.position.set(0.075, 2.05, 0.74); door.add(num);
  const bolt = J(door, -0.11, 1.95, 1.18); part(bolt, rb(0.06, 0.12, 0.5, 0.03), M("#C9CED8", 0.25), 0, 0, 0); part(bolt, SPH, M("#8A8F9C", 0.3), -0.06, 0, -0.1).scale.setScalar(0.06);
  const flap = J(door, -0.08, 0.32, 0.74); part(flap, rb(0.04, 0.56, 0.56, 0.02), M("#F4F1EA", 0.6), 0, 0.04, 0); part(flap, rb(0.03, 0.42, 0.42, 0.02), M("#3A3F55", 0.4), -0.02, 0.03, 0); const pad = J(flap, -0.07, -0.02, 0.0); part(pad, rb(0.08, 0.2, 0.24, 0.03), M("#FFD23A", 0.3), 0, 0, 0); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20, Math.PI), M("#C9CED8", 0.25)); ring.rotation.y = Math.PI / 2; ring.position.set(0, 0.1, 0); pad.add(ring); const chn = part(flap, rb(0.03, 0.05, 0.6, 0.015), M("#8A8F9C", 0.3), -0.04, 0.12, 0); void chn;
  [[-0.8], [0.8]].forEach(([z]) => box(z > 0 ? frontW : R, 0.3, 3.2, 0.12, 0, 1.62, z, "#FFFFFF", false)); box(R, 0.3, 0.14, 1.72, 0, 3.2, 0, "#FFFFFF", false);
  const porch = new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.1, 1.1), toneMapped: false })); porch.scale.setScalar(0.13); porch.position.set(0.3, 3.65, 0); R.add(porch);
  // ---- living room
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.03, 40), M("#4E6FAE", 0.95)); rug.position.set(-5.2, 0.065, -0.3); rug.receiveShadow = true; inn.add(rug); const rg2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.034, 40), M("#E9DFC8", 0.95)); rg2.position.copy(rug.position); rg2.receiveShadow = true; inn.add(rg2);
  const couch = J(inn, -5.4, 0.05, -3.0); const cm = M("#C9562B", 0.9), cd = M("#A8431F", 0.9); part(couch, rb(3.2, 0.5, 1.2, 0.12), cm, 0, 0.45, 0); part(couch, rb(3.2, 1.2, 0.35, 0.12), cd, 0, 0.95, -0.5); [-1, 1].forEach((s) => { part(couch, rb(0.35, 0.85, 1.25, 0.12), cd, s * 1.6, 0.6, 0); part(couch, rb(1.35, 0.22, 1.0, 0.09), cm, s * 0.7, 0.78, 0.08); part(couch, rb(0.6, 0.6, 0.18, 0.08), M(s > 0 ? "#FFD23A" : "#2AA5A0", 0.9), s * 1.1, 1.15, -0.2).rotation.set(-0.25, 0, s * 0.15); });
  const sideT = J(inn, -7.9, 0.05, -3.1); part(sideT, new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24), M("#7A4A2A", 0.6), 0, 0.9, 0); part(sideT, new THREE.CylinderGeometry(0.07, 0.1, 0.9, 10), M("#7A4A2A", 0.6), 0, 0.45, 0); part(sideT, new THREE.CylinderGeometry(0.35, 0.35, 0.06, 20), M("#7A4A2A", 0.6), 0, 0.03, 0);
  const shadeM = new THREE.MeshStandardMaterial({ color: "#FFE1A0", emissive: new THREE.Color("#FFB347"), emissiveIntensity: 1.2, side: THREE.DoubleSide }); part(sideT, new THREE.CylinderGeometry(0.06, 0.14, 0.45, 12), M("#3F7FBF", 0.4), 0, 1.16, 0); const lsh = part(sideT, new THREE.CylinderGeometry(0.22, 0.4, 0.5, 24, 1, true), shadeM, 0, 1.6, 0); lsh.castShadow = false;
  const chair = J(inn, -6.6, 0.05, 0.6); const wd = M("#A8703F", 0.7); part(chair, rb(0.95, 0.12, 0.95, 0.04), wd, 0, 0.85, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => part(chair, rb(0.11, 0.85, 0.11, 0.03), wd, a * 0.38, 0.42, b * 0.38)); [-1, 1].forEach((a) => part(chair, rb(0.11, 1.15, 0.11, 0.03), wd, a * 0.38, 1.4, -0.4)); [1.2, 1.55, 1.88].forEach((y) => part(chair, rb(0.8, 0.16, 0.08, 0.03), wd, 0, y, -0.4));
  const fLamp = J(inn, -4.6, 0.05, 1.0); part(fLamp, new THREE.CylinderGeometry(0.35, 0.38, 0.08, 20), M("#2A2F3C", 0.4), 0, 0.04, 0); part(fLamp, new THREE.CylinderGeometry(0.04, 0.04, 2.3, 10), M("#2A2F3C", 0.4), 0, 1.2, 0); part(fLamp, new THREE.CylinderGeometry(0.25, 0.48, 0.55, 24, 1, true), shadeM, 0, 2.45, 0);
  const clock = clockG(); clock.g.position.set(-2.9, 3.05, -3.82); inn.add(clock.g);
  const pic = (x: number, y: number, w: number, h: number, c1: string, c2: string) => { part(inn, rb(w, h, 0.08, 0.02), M("#5A3A22", 0.6), x, y, -3.84); const t = tex(256, 200, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 200); g.fillStyle = c2; g.beginPath(); g.moveTo(0, 200); g.lineTo(80, 90); g.lineTo(140, 150); g.lineTo(200, 70); g.lineTo(256, 200); g.fill(); g.fillStyle = "#FFE9B0"; g.beginPath(); g.arc(60, 50, 20, 0, 7); g.fill(); }); const q = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.16), new THREE.MeshStandardMaterial({ map: t })); q.position.set(x, y, -3.79); inn.add(q); };
  pic(-5.4, 2.85, 1.5, 1.1, "#8FC7E8", "#3E9E6A"); pic(-7.6, 3.0, 0.9, 0.8, "#F0B48A", "#8A4B6A");
  const sw = J(R, -0.13, 1.75, -1.15); part(sw, rb(0.05, 0.34, 0.24, 0.02), M("#FFFFFF", 0.5), 0, 0, 0); const swk = part(sw, rb(0.05, 0.16, 0.1, 0.02), M("#DDE2EA", 0.4), -0.03, 0, 0);
  const plant = J(inn, -9.2, 0.05, -3.2); part(plant, new THREE.CylinderGeometry(0.34, 0.26, 0.55, 16), M("#C9562B", 0.8), 0, 0.28, 0); for (let k = 0; k < 9; k++) { const a = k * 2.4, l = part(plant, SPH, M(k % 2 ? "#3E9E46" : "#4DB352", 0.8), Math.cos(a) * 0.25, 0.95 + 0.07 * k, Math.sin(a) * 0.25); l.scale.set(0.13, 0.38, 0.07); l.rotation.set(Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5); }
  const shelf = J(inn, -9.55, 0.05, 1.4); part(shelf, rb(0.6, 2.9, 2.2, 0.03), M("#7A4A2A", 0.7), 0, 1.45, 0); [0.45, 1.15, 1.85, 2.5].forEach((y, r) => { box(shelf, 0.5, 0.05, 2.0, 0.12, y - 0.24, 0, "#A8703F", false); for (let k = 0; k < 9; k++) { const h = 0.36 + 0.1 * random(`bk${r}${k}`); box(shelf, 0.36, h, 0.16, 0.2, y - 0.2 + h / 2, -0.85 + k * 0.2, ["#D7263D", "#3F7FBF", "#FFD23A", "#3E9E6A", "#8A5BD8", "#F4F1EA"][(k * 5 + r) % 6], false); } });
  // ---- bedroom (origin -60,0,0): bed with the card underneath
  const bed = new THREE.Group(); bed.position.set(-60, 0, 0); R.add(bed); { const f2 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 10), floorM()); f2.position.y = 0.01; f2.receiveShadow = true; bed.add(f2); const w2 = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 0.2), wallP("#8FB4D8", "bed")); w2.position.set(0, 6, -2.6); w2.receiveShadow = true; bed.add(w2); }
  [[-1.9, -1.9], [1.9, -1.9], [-1.9, 0.6], [1.9, 0.6]].forEach(([x, z]) => part(bed, rb(0.2, 1.0, 0.2, 0.05), wd, x, 0.5, z)); part(bed, rb(4.0, 0.28, 2.7, 0.08), wd, 0, 0.95, -0.65); part(bed, rb(3.8, 0.42, 2.5, 0.16), M("#F4F1EA", 0.9), 0, 1.25, -0.65); part(bed, rb(2.7, 0.46, 2.6, 0.18), M("#3F7FBF", 0.95), 0.6, 1.3, -0.62); part(bed, rb(0.95, 0.35, 1.5, 0.15), M("#FFFFFF", 0.9), -1.35, 1.58, -0.7); part(bed, rb(0.18, 1.9, 2.7, 0.06), wd, -2.0, 1.15, -0.65); part(bed, SPH, M("#D7263D", 0.6), 1.25, 0.3, -0.9).scale.setScalar(0.25);
  // birthday card (opens): cover + inside
  const card = J(R, 0, 0, 0); const cv = (dr: (g: CanvasRenderingContext2D) => void) => { const t = tex(512, 700, dr); t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide }); };
  const cover = cv((g) => { g.fillStyle = "#FF8FB1"; g.fillRect(0, 0, 512, 700); g.strokeStyle = "#FFFFFF"; g.lineWidth = 14; g.strokeRect(26, 26, 460, 648); g.textAlign = "center"; g.fillStyle = "#FFFFFF"; g.font = `400 74px ${CAPF}`; g.fillText("HAPPY", 256, 140); g.fillText("BIRTHDAY", 256, 225); g.font = `400 120px ${CAPF}`; g.fillText("MOM", 256, 620); g.fillStyle = "#D7263D"; g.beginPath(); g.moveTo(256, 480); g.bezierCurveTo(90, 370, 170, 250, 256, 340); g.bezierCurveTo(342, 250, 422, 370, 256, 480); g.fill(); });
  const blank = cv((g) => { g.fillStyle = "#FFFBF0"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#1E1A22"; g.textAlign = "center"; g.font = `400 300px ${CAPF}`; g.fillText("?", 256, 440); }); const plain = cv((g) => { g.fillStyle = "#FFF3E0"; g.fillRect(0, 0, 512, 700); });
  const cw = 0.9, ch = 1.23; const bk = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), blank); bk.position.x = cw / 2; card.add(bk); const lid = J(card, 0, 0, 0.012); const cf = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), cover); cf.position.set(cw / 2, 0, 0.004); lid.add(cf); const cb = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), plain); cb.position.set(cw / 2, 0, 0); lid.add(cb); [bk, cf, cb].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
  // ---- bakery (0,0,-60) and classroom (40,0,-60)
  const bak = new THREE.Group(); bak.position.set(0, 0, -60); R.add(bak); { const f3 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 10), M("#D8C6B0", 0.8)); f3.position.y = 0.01; f3.receiveShadow = true; bak.add(f3); const w3 = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.2), rep2(brickM(), "bakw", 5, 3)); w3.position.set(0, 3, -2.6); w3.receiveShadow = true; bak.add(w3); }
  part(bak, rb(5.4, 1.3, 1.1, 0.06), M("#8A5A34", 0.7), 0, 0.67, 1.1); part(bak, rb(5.7, 0.12, 1.35, 0.05), M("#F4F1EA", 0.5), 0, 1.36, 1.1); const donuts: THREE.Group[] = []; for (let k = 0; k < 4; k++) { const d = J(bak, -1.35 + k * 0.9, 1.5, 1.25); const t1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.13, 12, 28), M("#D99A4E", 0.7)); t1.rotation.x = Math.PI / 2; t1.castShadow = true; d.add(t1); const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.125, 12, 28), M(["#FF8FD8", "#7A4326", "#8FD8FF", "#FFE08A"][k], 0.35)); t2.rotation.x = Math.PI / 2; t2.position.y = 0.045; d.add(t2); donuts.push(d); }
  [1.9, 2.9].forEach((y, r) => { part(bak, rb(5.2, 0.1, 0.6, 0.03), wd, 0, y + 0.4, -2.2); for (let k = 0; k < 7; k++) { const l = part(bak, SPH, M(k % 2 ? "#C98544" : "#E0A860", 0.8), -2.1 + k * 0.7, y + 0.62, -2.2); l.scale.set(0.28, 0.17, 0.2); void r; } });
  const bs = sign2(900, 220, "#7A2E3A", [["BAKERY", 150, "#FFE9B0", 116]], 2.6); bs.position.set(0, 4.35, -2.42); bak.add(bs);
  const salt = J(R, 0, 0, 0); part(salt, new THREE.CylinderGeometry(0.16, 0.2, 0.46, 18), M("#F4F8FF", 0.2), 0, 0, 0); part(salt, new THREE.CylinderGeometry(0.17, 0.17, 0.12, 18), M("#9AA3B5", 0.25), 0, 0.28, 0); const sl = sign2(256, 128, "#3F7FBF", [["SALT", 96, "#FFFFFF", 68]], 0.3); sl.position.set(0, 0, 0.17); salt.add(sl);
  const grains: THREE.Mesh[] = []; for (let k = 0; k < 46; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.032), M("#FFFFFF", 0.4)); R.add(m); grains.push(m); }
  const cls = new THREE.Group(); cls.position.set(40, 0, -60); R.add(cls); { const f4 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 12), floorM()); f4.position.y = 0.01; f4.receiveShadow = true; cls.add(f4); const w4 = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 0.2), M("#BFD8C2", 0.95)); w4.position.set(0, 3, -2.2); w4.receiveShadow = true; cls.add(w4); }
  part(cls, rb(5.4, 2.6, 0.12, 0.03), wd, 0, 2.7, -2.06); const bb = sign2(1000, 460, "#2A5A44", [["1 + 1 = 2", 130, "#F4F8F0", 150], ["SMILE :)", 110, "#FFE9B0", 320]], 5.1); bb.position.set(0, 2.7, -2.0); cls.add(bb);
  const desks: THREE.Group[] = []; [-1.5, 1.5].forEach((x) => { const d = J(cls, x, 0, 2.6); part(d, rb(1.3, 0.1, 0.8, 0.03), wd, 0, 1.0, 0); [-0.5, 0.5].forEach((a) => part(d, rb(0.08, 1.0, 0.6, 0.02), M("#8A8F9C", 0.4), a, 0.5, 0)); desks.push(d); }); const cc = clockG(); cc.g.position.set(1.35, 4.8, -2.05); cls.add(cc.g);
  // poster
  const poster = J(inn, -7.4, 2.0, -3.7); { const t = tex(720, 1000, (g) => { g.fillStyle = "#FFF3D0"; g.fillRect(0, 0, 720, 1000); g.fillStyle = "#C81E2E"; g.fillRect(0, 0, 720, 210); g.textAlign = "center"; g.fillStyle = "#FFFFFF"; g.font = `400 72px ${CAPF}`; g.fillText("HOW TO SPOT", 360, 92); g.fillText("A KNOCKER", 360, 174); g.textAlign = "left"; ["DOGS HATE THEM", "THEY FORGET", "NO SHADOW"].forEach((s, i) => { const y = 350 + i * 220; g.fillStyle = "#1E1A22"; g.beginPath(); g.arc(95, y, 52, 0, 7); g.fill(); g.fillStyle = "#FFD23A"; g.font = `400 70px ${CAPF}`; g.textAlign = "center"; g.fillText(String(i + 1), 95, y + 24); g.textAlign = "left"; g.fillStyle = "#1E1A22"; g.font = `400 60px ${CAPF}`; g.fillText(s, 172, y + 20); }); }); t.anisotropy = 8; part(poster, rb(1.7, 2.32, 0.05, 0.02), M("#5A3A22"), 0, 0, -0.03); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.22), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); q.position.z = 0.01; q.receiveShadow = true; poster.add(q); }
  return { R, out, inn, frontW, sideW, roofG, ceil, door, lock, bolt, flap, clock, cc, card, lid, salt, grains, donuts, bed, bak, cls, poster, lamps, trees, bushF, pudG, swk, shadeM, winL, winR, puddle, homes, couch, chair, fLamp, sideT, pics: null };
};
const rep2 = (m: THREE.MeshStandardMaterial, k: string, x: number, y: number) => once("r2" + k, () => { const q = m.clone(); q.map = (m.map as THREE.Texture).clone(); rep(q.map, x, y); q.map.needsUpdate = true; return q; });
export { blob, SKY };
