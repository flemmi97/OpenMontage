import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, rb, part, tree, makeRig, pose, buildWorld, useFredoka, GU, ease, LOOK } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./DragonWords";

// "Everyone has a dragon… except me." — own blocky world, own dragon/bird/chicken designs, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const DRAGON_T = END0 + 36;
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const BEATS: [string, number][] = [["OPEN", 0], ["MAIL", 7], ["GRANNY", 15], ["BAKER", 20], ["FIRE", 27], ["BABY", 31], ["SMALL", 37], ["STILL", 40], ["RULE", 42], ["EGG", 50], ["OPENEGG", 57],
  ["BOOM", 60], ["NEWD", 62], ["BUTME", 63], ["MAX", 65], ["WHITE", 69], ["TINY", 77], ["OUT", 78], ["CHICK", 81], ["NUGGET", 83], ["CANT", 87], ["NOFIRE", 90], ["STREET", 94], ["LAUGH", 101],
  ["WALK", 103], ["NIGHT", 113], ["BIRD", 118], ["BIGGER", 121], ["BEAK", 126], ["SANG", 130], ["SLEEP", 133], ["AIR", 140], ["CRASH", 144], ["FOUNTAIN", 150], ["NOBODY", 155], ["EXCEPT", 162],
  ["NEVER", 165], ["KEPT", 171], ["TRY", 182], ["YELL", 189], ["NOTHING", 192], ["WATER", 193], ["LOUDER", 201], ["POTS", 205], ["LOOKED", 211], ["RAN", 216], ["IDEA", 219], ["CHICKEN2", 225],
  ["MORNING", 227], ["WAKEUP", 234], ["TOWER", 238], ["ARM", 244], ["SAW", 248], ["FLEW", 252], ["MIC", 257], ["HOLD", 262], ["SCREAM", 269], ["CROW", 274], ["HEARD", 275], ["WAKE", 280],
  ["ALL", 284], ["ANGRY", 287], ["GONE", 291], ["NOW", 296], ["LAUGHS", 304], ["ASK", 307], ["WRITE", 315], ["END", 318]];
const NOSPLIT = ["TRY", "BOOM", "NEWD", "BUTME", "TINY", "OUT", "CHICK", "CROW", "NOTHING", "CHICKEN2", "ALL", "STILL", "END"];
type Sh = { k: string; s: number; e: number; v: number; bs: number; be: number };
const SH: Sh[] = (() => { const out: Sh[] = []; BEATS.forEach(([k, wi], i) => { const bs = i === 0 ? 0 : W(wi) - 3, be = i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : DRAGON_T;
  const cuts = [bs]; if (!NOSPLIT.includes(k)) { let last = bs; for (let j = wi + 1; j < MW.length; j++) { const c = W(j) - 3; if (c >= be - 22) break; if (c - last >= 30 && c > bs + 28) { cuts.push(c); last = c; } } }
  cuts.forEach((s, q) => out.push({ k, s, e: q + 1 < cuts.length ? cuts[q + 1] : be, v: q % 3, bs, be })); }); return out; })();
const BCUTS = BEATS.map(([, wi], i) => (i === 0 ? 0 : W(wi) - 3)).filter((x) => x > 0);
const CUTS = SH.map((x) => x.s).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i];
  return { k: h.k, v: h.v, t: f - h.bs, u: Math.min(1, (f - h.bs) / Math.max(1, h.be - h.bs)), st: f - h.s }; };
const B0 = (k: string) => SH.find((x) => x.k === k)!.bs;
const BE = (k: string) => SH.filter((x) => x.k === k).slice(-1)[0].be;
export const DRAGON_SHOTS = SH.length;

// ---------------------------------------------------------------- places
const RB = 230; // bakery room (far away)
const MAXX = 24, NBX = 47.5, SMX = 66.5, HALLX = -5, HALLZ = -11.5;
const FX = 3.4, FZ = -7.6, TRX = 7.0, TRZ = 7.4; // fountain, crash tree
const TOP = V3(HALLX, 13.3, -9.5); // where Max stands on the tower
const BX = -17, BZ = -24, BS = 1.35; const D0S = { x: 6.2, z: 4.0, ry: -Math.PI / 2 - 0.25 }; // the bird's perch behind the hall

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const STAR = tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); });
const SMOKE = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(70,70,76,0.9)"); gr.addColorStop(0.6, "rgba(70,70,76,0.4)"); gr.addColorStop(1, "rgba(70,70,76,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const NOTE = tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.strokeStyle = "#FFFFFF"; g.beginPath(); g.ellipse(44, 98, 24, 17, -0.4, 0, Math.PI * 2); g.fill(); g.fillRect(62, 18, 10, 82);
  g.beginPath(); g.moveTo(66, 18); g.quadraticCurveTo(100, 30, 104, 64); g.quadraticCurveTo(92, 44, 66, 42); g.closePath(); g.fill(); });
const SIGNC: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGNC[t + bg + fg + w + h + fs] ?? (SIGNC[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const skyTexC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => skyTexC[top + hor] ?? (skyTexC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const spr = (p: THREE.Object3D, map: THREE.Texture, n: number, add = false) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; p.add(s); return s; });

// ---------------------------------------------------------------- creatures
type Wing = { g: THREE.Group; tip: THREE.Group };
type Drg = { root: THREE.Group; body: THREE.Group; neck: THREE.Group; head: THREE.Group; jaw: THREE.Group; wL: Wing; wR: Wing; tail: THREE.Group[]; lids: THREE.Group[]; legs: THREE.Group[]; mouth: THREE.Object3D; s: number };
const makeDragon = (col: string, belly: string, wingC: string, s: number, saddle = true): Drg => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = "YXZ";
  const cm = M(col, 0.55), bm = M(belly, 0.6), wm = M(wingC, 0.7), hm = M("#F3E3C0", 0.5);
  part(body, rb(1.7, 1.4, 3.0, 0.4), cm, 0, 1.9, 0); part(body, rb(1.2, 0.3, 2.4, 0.12), bm, 0, 1.22, 0.1);
  [-1.15, 1.0].forEach((z) => { const sp = box(body, 0.3, 0.3, 0.3, 0, 2.6, z, hm); sp.rotation.set(Math.PI / 4, 0, 0); });
  if (saddle) { part(body, rb(1.0, 0.22, 1.0, 0.08), M("#8B4A2B", 0.6), 0, 2.68, -0.25); box(body, 1.76, 0.14, 0.24, 0, 2.0, -0.25, "#5A3A22"); }
  const legs = [[0.55, 0.95], [-0.55, 0.95], [0.55, -0.95], [-0.55, -0.95]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 1.45, z); body.add(g); box(g, 0.45, 1.3, 0.5, 0, -0.6, 0, cm); box(g, 0.52, 0.22, 0.72, 0, -1.32, 0.1, bm); return g; });
  const neck = new THREE.Group(); neck.position.set(0, 2.2, 1.25); body.add(neck); part(neck, rb(0.75, 0.75, 1.7, 0.25), cm, 0, 0, 0.75); part(neck, rb(0.5, 0.3, 1.4, 0.1), bm, 0, -0.32, 0.75);
  const head = new THREE.Group(); head.position.set(0, 0, 1.55); neck.add(head);
  part(head, rb(1.1, 0.95, 1.1, 0.3), cm, 0, 0.2, 0.2); part(head, rb(0.85, 0.5, 0.85, 0.18), cm, 0, 0.08, 0.95);
  [0.2, -0.2].forEach((x) => box(head, 0.1, 0.08, 0.05, x, 0.25, 1.38, "#1E1E24", false));
  box(head, 0.7, 0.16, 0.7, 0, -0.14, 0.85, "#6A1824", false);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2, 0.5); head.add(jaw); part(jaw, rb(0.8, 0.22, 0.95, 0.08), bm, 0, -0.06, 0.42); [0.25, -0.25].forEach((x) => box(jaw, 0.1, 0.12, 0.1, x, 0.08, 0.8, "#FFFFFF", false));
  const mouth = new THREE.Object3D(); mouth.position.set(0, -0.12, 1.5); head.add(mouth);
  const lids = [0.36, -0.36].map((x) => { const g = new THREE.Group(); g.position.set(x, 0.44, 0.72); head.add(g); box(g, 0.3, 0.32, 0.1, 0, 0, 0, "#FFFFFF", false); box(g, 0.15, 0.2, 0.06, -Math.sign(x) * 0.03, -0.02, 0.05, "#14141C", false);
    box(g, 0.05, 0.05, 0.03, -Math.sign(x) * 0.0, 0.05, 0.09, "#FFFFFF", false); const lid = new THREE.Group(); lid.position.set(0, 0.17, 0.02); g.add(lid); box(lid, 0.34, 0.35, 0.14, 0, -0.17, 0.02, M(col, 0.55), false); box(lid, 0.32, 0.05, 0.15, 0, -0.33, 0.03, "#1E1E24", false); return lid; });
  [0.32, -0.32].forEach((x) => { const h = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.7, 6), hm); h.position.set(x, 0.8, -0.1); h.rotation.x = -0.6; h.castShadow = true; head.add(h); });
  const wing = (sd: number): Wing => { const g = new THREE.Group(); g.position.set(sd * 0.75, 2.45, 0.2); body.add(g);
    box(g, 2.6, 0.16, 0.22, sd * 1.3, 0, 0.55, cm); box(g, 2.6, 0.06, 1.5, sd * 1.3, 0, -0.25, wm);
    const tip = new THREE.Group(); tip.position.set(sd * 2.6, 0, 0.55); g.add(tip); box(tip, 1.8, 0.14, 0.18, sd * 0.9, 0, 0, cm); box(tip, 1.8, 0.05, 1.3, sd * 0.9, 0, -0.62, wm); return { g, tip }; };
  const wL = wing(1), wR = wing(-1);
  const tail: THREE.Group[] = []; let tp: THREE.Object3D = body; let pos = V3(0, 1.85, -1.35);
  for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.position.copy(pos); tp.add(g); const w = 0.62 - k * 0.12; part(g, rb(w, w, 1.0, w * 0.3), M(col, 0.55), 0, 0, -0.45); tail.push(g); tp = g; pos = V3(0, 0, -0.9); }
  { const sp = box(tp, 0.55, 0.08, 0.55, 0, 0, -1.0, wm); sp.rotation.y = Math.PI / 4; }
  root.scale.setScalar(s); root.visible = false;
  return { root, body, neck, head, jaw, wL, wR, tail, lids, legs, mouth, s };
};
type DP = { x: number; y?: number; z: number; ry: number; fly?: number; sleep?: number; jaw?: number; look?: number; pitch?: number; roll?: number; lie?: number; sc?: number; walk?: number };
const poseD = (d: Drg, f: number, p: DP) => {
  d.root.visible = true; d.root.position.set(p.x, p.y ?? 0, p.z); d.root.rotation.set(p.pitch ?? 0, p.ry, p.roll ?? 0); d.root.scale.setScalar(d.s * (p.sc ?? 1));
  const sl = p.sleep ?? 0, lie = p.lie ?? 0, fl = p.fly !== undefined, ph = p.fly ?? 0;
  d.body.position.y = fl ? 0.2 * Math.sin(ph) * (1 - sl) : -0.78 * lie + 0.04 * Math.sin(f * 0.12) * sl;
  [d.wL, d.wR].forEach((w, i) => { const sd = i ? -1 : 1; if (fl) { const a = lerp(0.12 + 0.62 * Math.sin(ph), -0.55, sl); w.g.rotation.set(0, 0, sd * a); w.tip.rotation.set(0, 0, sd * a * 0.6); }
    else { w.g.rotation.set(0, sd * 1.2, -sd * 0.28); w.tip.rotation.set(0, sd * 0.5, 0); } });
  d.legs.forEach((l, i) => { l.rotation.x = fl ? 0.9 : lie > 0 ? 1.35 * lie : p.walk !== undefined ? 0.5 * Math.sin(p.walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) : 0; });
  const nk = lerp(-0.75 + (p.look ?? 0), lie > 0 ? 0.32 : 0.15, sl); d.neck.rotation.x = nk; d.head.rotation.x = -nk + lerp(0, lie > 0 ? -0.15 : 0.25, sl) + (p.look ?? 0) * 1.2;
  d.jaw.rotation.x = 0.6 * (p.jaw ?? 0);
  const blink = (f + d.root.id * 13) % 90 < 3 ? 1 : 0; d.lids.forEach((l) => (l.scale.y = Math.max(sl, blink * (1 - sl), 0.001)));
  d.tail.forEach((t, k) => { t.rotation.y = 0.16 * Math.sin(f * 0.08 + k * 0.8) * (1 - sl * 0.7); t.rotation.x = fl ? 0.06 : lie > 0 ? -0.05 : 0.1 + 0.04 * k; });
};
type Chk = { root: THREE.Group; body: THREE.Group; head: THREE.Group; jaw: THREE.Group; wL: THREE.Group; wR: THREE.Group };
const makeChick = (): Chk => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = "YXZ";
  const wh = M("#FFFFFF", 0.75), rd = M("#E63946", 0.6), yl = M("#FFC83D", 0.5), og = M("#F28C28", 0.6);
  part(body, rb(0.62, 0.56, 0.72, 0.22), wh, 0, 0.62, 0); { const t = box(body, 0.4, 0.42, 0.16, 0, 0.86, -0.38, wh); t.rotation.x = -0.5; }
  const head = new THREE.Group(); head.position.set(0, 0.92, 0.24); body.add(head); part(head, rb(0.38, 0.4, 0.38, 0.12), wh, 0, 0.12, 0);
  [-0.09, 0, 0.09].forEach((z, k) => box(head, 0.08, k === 1 ? 0.19 : 0.14, 0.1, 0, k === 1 ? 0.4 : 0.37, z, rd));
  box(head, 0.16, 0.08, 0.16, 0, 0.1, 0.25, yl); const jaw = new THREE.Group(); jaw.position.set(0, 0.06, 0.19); head.add(jaw); box(jaw, 0.14, 0.05, 0.13, 0, -0.02, 0.06, yl);
  box(head, 0.08, 0.12, 0.05, 0, -0.06, 0.2, rd); [0.12, -0.12].forEach((x) => box(head, 0.06, 0.08, 0.03, x, 0.2, 0.19, "#14141C", false));
  const [wL, wR] = [1, -1].map((sd) => { const g = new THREE.Group(); g.position.set(sd * 0.31, 0.74, 0.02); body.add(g); box(g, 0.08, 0.32, 0.46, 0, -0.14, 0, wh); return g; });
  [0.12, -0.12].forEach((x) => { box(root, 0.06, 0.34, 0.06, x, 0.17, 0.02, og); box(root, 0.16, 0.04, 0.2, x, 0.02, 0.07, og); });
  root.visible = false; return { root, body, head, jaw, wL, wR };
};
type CP = { x: number; y?: number; z: number; ry: number; flap?: number; jaw?: number; tilt?: number; peck?: number; sc?: number; puff?: number; roll?: number };
const poseC = (c: Chk, f: number, p: CP) => { c.root.visible = true; c.root.position.set(p.x, p.y ?? 0, p.z); c.root.rotation.set(0, p.ry, p.roll ?? 0); c.root.scale.setScalar(0.85 * (p.sc ?? 1));
  const a = p.flap !== undefined ? 0.2 + 0.9 * Math.abs(Math.sin(p.flap)) : 0.05; c.wL.rotation.z = a; c.wR.rotation.z = -a;
  c.head.rotation.set(p.peck ?? 0.05 * Math.sin(f * 0.21), 0, p.tilt ?? 0.12 * Math.sin(f * 0.09)); c.jaw.rotation.x = 0.7 * (p.jaw ?? 0); const pf = 1 + 0.35 * (p.puff ?? 0); c.body.scale.set(pf, pf, pf); };
type Brd = { root: THREE.Group; body: THREE.Group; head: THREE.Group; jaw: THREE.Group; wL: Wing; wR: Wing; eyes: THREE.Mesh[]; eyeM: THREE.MeshBasicMaterial; mouth: THREE.Object3D };
const makeBird = (): Brd => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = "YXZ";
  const pm = M("#56407F", 0.8), pl = M("#8A68B0", 0.8), pk = M("#E0409A", 0.6), bk = M("#F2A33A", 0.5), bkd = M("#C9762A", 0.5);
  part(body, rb(8, 7, 10, 2.4), pm, 0, 9.5, 0); part(body, rb(6, 4.5, 5, 1.6), pl, 0, 8.6, 3.2);
  [-1, 0, 1].forEach((q) => { const t = box(body, 1.6, 0.4, 6, q * 1.7, 10.5, -7, pm); t.rotation.set(-0.4, q * 0.3, 0); });
  [2.0, -2.0].forEach((x) => { box(body, 1.0, 5.8, 1.0, x, 3.2, 0.5, bkd); [-0.5, 0, 0.5].forEach((q) => box(body, 0.32, 0.32, 1.6, x + q, 0.2, 1.2, bkd)); });
  const head = new THREE.Group(); head.position.set(0, 13.0, 3.6); body.add(head); part(head, rb(4.4, 4.0, 4.4, 1.4), pm, 0, 1.6, 0.4);
  [-0.7, 0, 0.7].forEach((x, q) => { const c = box(head, 0.5, 2.2 - Math.abs(q - 1) * 0.6, 0.9, x, 4.1, -0.6, pk); c.rotation.x = -0.5; });
  const eyeM = new THREE.MeshBasicMaterial({ color: "#FFE14D", fog: false }); const eyes = [1.15, -1.15].map((x) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.2), eyeM); e.position.set(x, 2.3, 2.62); head.add(e);
    box(head, 0.22, 0.62, 0.1, x, 2.3, 2.74, "#14141C", false); const b = box(head, 1.4, 0.35, 0.35, x, 2.95, 2.6, "#1E1430", false); b.rotation.z = x > 0 ? 0.38 : -0.38; return e; });
  box(head, 1.6, 0.4, 1.8, 0, 0.55, 2.9, "#5A1030", false); part(head, rb(2.0, 0.9, 2.6, 0.3), bk, 0, 1.15, 3.3); box(head, 0.8, 0.8, 0.6, 0, 0.72, 4.5, bk);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.7, 2.4); head.add(jaw); part(jaw, rb(1.8, 0.55, 2.3, 0.2), bkd, 0, -0.25, 1.0);
  const mouth = new THREE.Object3D(); mouth.position.set(0, 0.5, 4.6); head.add(mouth);
  const wing = (sd: number): Wing => { const g = new THREE.Group(); g.position.set(sd * 3.8, 11.5, 0.5); body.add(g); box(g, 6, 0.5, 4.5, sd * 3, 0, 0, pm);
    const tip = new THREE.Group(); tip.position.set(sd * 6, 0, 0); g.add(tip); box(tip, 5, 0.35, 3.5, sd * 2.5, 0, -0.4, pm); [0, 1, 2].forEach((q) => box(tip, 1.2, 0.3, 2.2, sd * (1.2 + q * 1.5), -0.05, -2.6, pl)); return { g, tip }; };
  const wL = wing(1), wR = wing(-1); root.visible = false;
  return { root, body, head, jaw, wL, wR, eyes, eyeM, mouth };
};
type BP = { x: number; y?: number; z: number; ry?: number; flap?: number; jaw?: number; head?: number; yaw?: number; pitch?: number; sc?: number; legsUp?: boolean };
const poseB = (b: Brd, f: number, p: BP) => { b.root.visible = true; b.root.position.set(p.x, p.y ?? 0, p.z); b.root.rotation.set(p.pitch ?? 0, p.ry ?? 0.35, 0); b.root.scale.setScalar(p.sc ?? BS);
  [b.wL, b.wR].forEach((w, i) => { const sd = i ? -1 : 1; if (p.flap !== undefined) { const a = 0.15 + 0.7 * Math.sin(p.flap); w.g.rotation.set(0, 0, sd * a); w.tip.rotation.set(0, 0, sd * a * 0.5); }
    else { w.g.rotation.set(0, sd * 0.45, -sd * 1.15); w.tip.rotation.set(0, 0, -sd * 0.2); } });
  b.head.rotation.set(p.head ?? 0.05 * Math.sin(f * 0.05), p.yaw ?? 0, 0); b.jaw.rotation.x = 0.75 * (p.jaw ?? 0); b.body.position.y = 0.15 * Math.sin(f * 0.07); };

// ---------------------------------------------------------------- sets
type Sets = { root: THREE.Group; D: Drg[]; bird: Brd; chick: Chk; loaves: THREE.MeshStandardMaterial; gold: THREE.Group; goldHalf: THREE.Mesh[]; egg: THREE.Group; eggHalf: THREE.Mesh[];
  mic: THREE.Group; micHead: THREE.Group; bucket: THREE.Group; pots: THREE.Mesh[]; hat: THREE.Mesh; moon: THREE.Group; sky: THREE.Points;
  fxA: THREE.Sprite[]; fxN: THREE.Sprite[]; stars: THREE.Sprite[]; notes: THREE.Sprite[]; zz: THREE.Sprite[]; rings: THREE.Mesh[]; bits: THREE.Mesh[]; letters: THREE.Mesh[] };
const room = (R: THREE.Group, rx: number, wall: string, floor: string) => { box(R, 14, 0.1, 12, rx, 0.05, 0, floor, false); box(R, 14, 7, 0.2, rx, 3.5, -4.1, wall, false);
  box(R, 0.2, 7, 12, rx - 7, 3.5, 0, wall, false); box(R, 0.2, 7, 12, rx + 7, 3.5, 0, wall, false); box(R, 14, 0.3, 0.25, rx, 0.15, -3.95, "#FFFFFF", false); };
const house = (R: THREE.Group, x: number, wall: string, roof: string, door: string) => { const g = new THREE.Group(); g.position.set(x, 0, -10); R.add(g); const w = 7, h = 4.6;
  box(g, w, h, 6, 0, h / 2, 0, wall); const rf = new THREE.Mesh(prism(w + 0.8, 2.0, 6.8), M(roof)); rf.position.set(0, h, 0); rf.castShadow = true; g.add(rf);
  box(g, 1.3, 2.2, 0.14, -1.5, 1.1, 3.05, door); box(g, 0.14, 0.14, 0.1, -1.1, 1.1, 3.14, "#FFD166", false); box(g, 2.6, 0.2, 1.4, -1.5, 0.1, 3.7, "#C9C2B4");
  [[1.7, 2.4]].forEach(([wx, wy]) => { box(g, 1.6, 1.3, 0.1, wx, wy, 3.03, "#FFFFFF", false); box(g, 1.4, 1.1, 0.12, wx, wy, 3.05, M("#9EDCFF", 0.25), false); }); return g; };
const buildSets = (): Sets => {
  const R = new THREE.Group();
  // ---- bakery (no oven!)
  room(R, RB, "#F6E3C4", "#B98A5A"); plane(R, 3.6, 0.9, RB, 5.2, -3.98, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#B23A48", "#FFF3D6", 512, 128, 84) }));
  for (let k = -6; k <= 6; k++) box(R, 0.04, 0.11, 12, RB + k * 1.0, 0.06, 0, "#A67A4C", false);
  box(R, 4.6, 1.1, 1.4, RB, 0.55, -1.0, "#8B5E3C"); box(R, 4.7, 0.12, 1.5, RB, 1.12, -1.0, "#E8E1D6"); box(R, 2.4, 0.06, 1.0, RB - 0.6, 1.21, -0.9, "#6B7079");
  const loaves = new THREE.MeshStandardMaterial({ color: "#F3E3C0", roughness: 0.7 }); [-1.4, -0.6, 0.2].forEach((x) => part(R, rb(0.6, 0.36, 0.4, 0.15), loaves, RB + x, 1.42, -0.9));
  [1.4, 2.6, 3.8].forEach((y) => { box(R, 4.0, 0.1, 0.8, RB + 3.4, y, -3.6, "#8B5E3C"); for (let q = -1; q <= 1; q++) part(R, rb(0.9, 0.45, 0.5, 0.2), M("#D9923F", 0.7), RB + 3.4 + q * 1.15, y + 0.28, -3.55); });
  box(R, 1.8, 1.2, 0.1, RB - 3.6, 3.4, -3.95, "#FFFFFF", false); plane(R, 1.6, 1.0, RB - 3.6, 3.4, -3.88, new THREE.MeshBasicMaterial({ map: signTex("NO OVEN\nNEEDED", "#FFF3D6", "#B23A48", 256, 160, 44) }));
  // ---- town hall with a clock tower
  { const g = new THREE.Group(); g.position.set(HALLX, 0, HALLZ); R.add(g); box(g, 13, 7, 6, 0, 3.5, 0, "#F3EFE6"); const pd = new THREE.Mesh(prism(13.8, 2.4, 6.6), M("#8D5A97")); pd.position.set(0, 7, 0); pd.castShadow = true; g.add(pd);
    for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.6, 12), M("#FFFFFF", 0.4)); c.position.set(k * 1.7, 3.4, 4.0); c.castShadow = true; g.add(c); }
    box(g, 12.4, 0.9, 1.6, 0, 6.3, 4.0, "#FFFFFF"); box(g, 9, 0.3, 2.2, 0, 0.15, 4.6, "#E1DACB"); box(g, 9, 0.3, 1.6, 0, 0.45, 4.3, "#E1DACB"); box(g, 9, 0.3, 1.0, 0, 0.75, 4.0, "#E1DACB");
    box(g, 2.2, 3.2, 0.14, 0, 2.4, 3.05, "#6B3A2A"); plane(g, 5.6, 0.78, 0, 6.3, 4.82, new THREE.MeshBasicMaterial({ map: signTex("TOWN HALL", "#2E3550", "#FFD166", 512, 72, 56) }));
    [[-4.4, 2.4], [4.4, 2.4], [-4.4, 4.6], [4.4, 4.6]].forEach(([x, y]) => { box(g, 1.4, 1.4, 0.1, x, y, 3.03, "#FFFFFF", false); box(g, 1.2, 1.2, 0.12, x, y, 3.05, M("#9EDCFF", 0.25), false); });
    // tower
    box(g, 3.6, 6.4, 3.6, 0, 10.0, 0.6, "#EDE6D6"); box(g, 4.8, 0.3, 4.8, 0, 13.15, 0.6, "#8D5A97");
    const cf = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 28), M("#FFF8E6", 0.4)); cf.rotation.x = Math.PI / 2; cf.position.set(0, 10.6, 2.45); g.add(cf);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.09, 8, 28), M("#2E3550")); rim.position.set(0, 10.6, 2.5); g.add(rim); box(g, 0.08, 0.7, 0.05, 0, 10.85, 2.53, "#2A2228", false); box(g, 0.5, 0.08, 0.05, 0.2, 10.6, 2.53, "#2A2228", false);
    [[-2.25, 0], [2.25, 0]].forEach(([x]) => box(g, 0.12, 0.8, 4.6, x, 13.7, 0.6, "#FFFFFF")); box(g, 4.6, 0.8, 0.12, 0, 13.7, -1.65, "#FFFFFF"); [-1.6, 1.6].forEach((x) => box(g, 1.3, 0.8, 0.12, x, 13.7, 2.85, "#FFFFFF"));
    [[-2.2, -1.6], [2.2, -1.6], [-2.2, 2.8], [2.2, 2.8]].forEach(([x, z]) => box(g, 0.24, 3.0, 0.24, x, 14.8, z, "#FFFFFF"));
    const tr = new THREE.Mesh(prism(5.4, 2.4, 5.4), M("#8D5A97")); tr.position.set(0, 16.3, 0.6); tr.castShadow = true; g.add(tr);
    // ladder on the front face
    [-0.42, 0.42].forEach((x) => box(g, 0.1, 6.2, 0.1, x, 10.2, 2.52, "#7A4A2C")); for (let y = 7.5; y < 13.2; y += 0.45) box(g, 0.84, 0.07, 0.08, 0, y, 2.53, "#7A4A2C", false);
    // loudspeakers
    [-1.9, 1.9].forEach((x) => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.12, 1.0, 16, 1, true), M("#9AA3AE", 0.4)); h.material = new THREE.MeshStandardMaterial({ color: "#9AA3AE", roughness: 0.4, side: THREE.DoubleSide }); h.rotation.set(Math.PI / 2 - 0.3, 0, x > 0 ? -0.5 : 0.5); h.position.set(x, 12.4, 2.55); g.add(h); }); }
  const mic = new THREE.Group(); mic.position.set(TOP.x + 0.9, 13.3, -8.95); R.add(mic); box(mic, 0.5, 0.06, 0.5, 0, 0.03, 0, "#2A2A30"); box(mic, 0.06, 1.35, 0.06, 0, 0.7, 0, "#2A2A30");
  const micHead = new THREE.Group(); R.add(micHead); part(micHead, rb(0.16, 0.32, 0.16, 0.07), M("#2A2A30", 0.4), 0, 0, 0); const mh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), M("#B8BEC8", 0.3)); mh.position.y = 0.2; micHead.add(mh);
  // ---- fountain + crash tree
  { const st = M("#B8B2A6", 0.8); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.7, 28), st); b.position.set(FX, 0.35, FZ); b.castShadow = true; R.add(b);
    const wa = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.08, 28), M("#5FB4E8", 0.15)); wa.position.set(FX, 0.66, FZ); R.add(wa);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 12), st); p.position.set(FX, 1.0, FZ); R.add(p); const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.4, 0.3, 20), st); bw.position.set(FX, 1.75, FZ); R.add(bw); }
  tree(R, TRX, TRZ, "crash", 1.25);
  // ---- houses: Max, neighbour, supermarket
  house(R, MAXX, "#7DB9E8", "#B23A48", "#7A4A2C"); house(R, NBX, "#F2C46B", "#4F6D9A", "#2E6B3A");
  { const g = new THREE.Group(); g.position.set(SMX, 0, -11); R.add(g); box(g, 11, 5.4, 6, 0, 2.7, 0, "#F4F4F0"); box(g, 11.2, 0.5, 6.2, 0, 5.6, 0, "#2E9D5A");
    box(g, 8, 2.6, 0.1, 0, 1.6, 3.03, M("#9EDCFF", 0.2), false); box(g, 2, 2.6, 0.12, 0, 1.6, 3.06, "#D8F2FF", false); plane(g, 8.4, 1.3, 0, 4.2, 3.06, new THREE.MeshBasicMaterial({ map: signTex("SUPERMARKET", "#2E9D5A", "#FFFFFF", 1024, 160, 110) }));
    for (let q = -3; q <= 3; q++) box(g, 1.0, 0.15, 0.6, q * 1.4, 3.2, 3.3, q % 2 ? "#E63946" : "#FFFFFF", false); }
  // ---- creatures: d0 mail (blue), d1 granny (purple), d2 baker (small red), d3 baby (tiny green), d4 newborn (orange), d5-d8 extras
  const D = [makeDragon("#2F7DE1", "#A8D8FF", "#1E4F9A", 1), makeDragon("#8E5BD6", "#E5D2FF", "#5B3796", 1), makeDragon("#E2473B", "#FFD2A8", "#9C2A22", 0.42, false), makeDragon("#43B05C", "#D6F5C0", "#2A7A3E", 0.27, false),
    makeDragon("#F28C28", "#FFE2B0", "#B5601A", 0.34, false), makeDragon("#2FB5A5", "#C8F4EC", "#1E7A70", 0.95), makeDragon("#E0409A", "#FFD0EA", "#9A2468", 0.95), makeDragon("#D9A21E", "#FFF0B8", "#8F6A10", 1.0), makeDragon("#4C5BD4", "#C8D0FF", "#2E388F", 1.05)];
  D.forEach((d) => R.add(d.root));
  const bird = makeBird(); R.add(bird.root); const chick = makeChick(); R.add(chick.root);
  // eggs
  const gm = new THREE.MeshStandardMaterial({ color: "#FFC93C", emissive: "#FF9A1A", emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.25 });
  const egg = (m: THREE.Material, s: number) => { const g = new THREE.Group(); R.add(g); const halves = [0, 1].map((q) => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, q ? Math.PI / 2 : 0, Math.PI / 2), m); h.scale.set(s, s * 1.3, s); h.castShadow = true; g.add(h); return h; }); g.visible = false; return { g, halves }; };
  const G1 = egg(gm, 1.0), E1 = egg(M("#FFFFFF", 0.4), 0.55);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 14), M("#FF4FA3", 0.5)); hat.visible = false; R.add(hat);
  const bucket = new THREE.Group(); R.add(bucket); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 14), M("#9AA3AE", 0.4)); bucket.add(b); } bucket.visible = false;
  const pots = [0, 1].map(() => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.3, 16), new THREE.MeshStandardMaterial({ color: "#C9CED6", metalness: 0.8, roughness: 0.25 })); p.visible = false; R.add(p); return p; });
  // night sky
  const moon = new THREE.Group(); R.add(moon); { const d = new THREE.Mesh(new THREE.CircleGeometry(10, 40), new THREE.MeshBasicMaterial({ color: "#FFF6D8", fog: false })); moon.add(d);
    [[3, 2, 2.2], [-3.5, -2.5, 1.6], [1, -4, 1.2]].forEach(([x, y, r]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: "#E8DDB8", fog: false })); c.position.set(x, y, 0.05); moon.add(c); }); }
  const sp: number[] = []; for (let k = 0; k < 500; k++) { const a = random(`sa${k}`) * Math.PI * 2, e = 0.12 + random(`se${k}`) * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); const sky = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#FFFFFF", size: 2.4, sizeAttenuation: false, fog: false })); R.add(sky);
  // fx pools
  const ZT = tex(128, 128, (g) => { g.font = `700 110px ${FONT}`; g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#2A2A55"; g.lineWidth = 12; g.strokeText("Z", 64, 70); g.fillText("Z", 64, 70); });
  const fxA = spr(R, GLOWT, 160, true), fxN = spr(R, SMOKE, 40), stars = spr(R, STAR, 60), notes = spr(R, NOTE, 30), zz = spr(R, ZT, 30);
  const rings = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 56), new THREE.MeshBasicMaterial({ color: "#FF6BD5", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.visible = false; R.add(m); return m; });
  const bits = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), new THREE.MeshStandardMaterial({ color: "#3E9B45", roughness: 0.8 })); m.visible = false; R.add(m); return m; });
  const letters = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.34), M("#FFFFFF", 0.6)); m.visible = false; m.castShadow = true; R.add(m); return m; });
  return { root: R, D, bird, chick, loaves, gold: G1.g, goldHalf: G1.halves, egg: E1.g, eggHalf: E1.halves, mic, micHead, bucket, pots, hat, moon, sky, fxA, fxN, stars, notes, zz, rings, bits, letters };
};

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  mailman: { skin: "#E2B48F", hair: "#3B2A20", shirt: "#2F5FA8", pants: "#22325A", style: "short", pat: "plain", cap: "#22325A", iris: "#3A2A1A" },
  granny: { skin: "#F1C7A5", hair: "#E6E6E6", shirt: "#C084FC", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  baker: { skin: "#E8B48F", hair: "#3B2A20", shirt: "#F7F7F2", pants: "#4A4A55", style: "short", pat: "plain", cap: "#FFFFFF", iris: "#3A2A1A" },
  baby: { skin: "#F6D2B5", hair: "#E0B341", shirt: "#7DD3FC", pants: "#7DD3FC", style: "messy", pat: "plain" },
  kid: { skin: "#C68F65", hair: "#1E1410", shirt: "#FBBF24", pants: "#475569", style: "spiky", pat: "stripe" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short", cap: "#111111" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 10;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`dnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string; night?: boolean };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 60, fogF: 230, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const NIGHT: Env = { top: "#060A24", hor: "#2B3470", sun: 1.0, sunC: "#A8B8FF", hemi: 0.75, hemiC: "#8C9CE0", fogN: 50, fogF: 200, sd: [-14, 26, 10], exp: 1.05, filt: "saturate(1.05) contrast(1.08)", night: true };
const DAWN: Env = { top: "#4F86E0", hor: "#FFC59A", sun: 2.2, sunC: "#FFD9A8", hemi: 1.0, hemiC: "#FFE6CC", fogN: 60, fogF: 230, sd: [30, 14, 18], exp: 1.08, filt: "saturate(1.2) contrast(1.06)" };
const ROOM: Env = { ...DAY, top: "#F6E3C4", hor: "#F6E3C4", sun: 1.6, hemi: 1.3, sd: [6, 24, 14], fogN: 200, fogF: 400 };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 46): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const CU = (x: number, z: number, d = 3.6, dx = 0.25, fov = 40, y = 2.05) => C(x + dx, y + 0.1, z + d, x, y, z, fov);
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number };
type Ctx = { R: Record<string, Rig>; X: Sets; f: number; a: { i: number }; n: { i: number }; s: { i: number }; o: { i: number }; zi: { i: number }; ri: { i: number }; bi: { i: number } };
const walkY = (x: number, z: number) => (Math.abs(z) > 3.0 && Math.abs(z) < 5.5 && Math.abs(x) < 130 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); };
const glow = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fxA[c.a.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const smoke = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.fxN[c.n.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const star = (c: Ctx, pos: THREE.Vector3, s: number, o = 1, rot = 0, col = "#FFE066") => { const sp = c.X.stars[c.s.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.opacity = o; m.rotation = rot; m.color.set(col); };
const note = (c: Ctx, pos: THREE.Vector3, s: number, o: number, col: string, rot = 0) => { const sp = c.X.notes[c.o.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.opacity = o; m.color.set(col); m.rotation = rot; };
const zee = (c: Ctx, pos: THREE.Vector3, s: number, o: number) => { const sp = c.X.zz[c.zi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const ring = (c: Ctx, pos: THREE.Vector3, dir: THREE.Vector3, r: number, col: string, o: number) => { const m = c.X.rings[c.ri.i++]; if (!m) return; m.visible = true; m.position.copy(pos); m.lookAt(pos.clone().add(dir)); m.scale.set(r, r, r); const mm = m.material as THREE.MeshBasicMaterial; mm.color.set(col); mm.opacity = o; };
const bit = (c: Ctx, pos: THREE.Vector3, rot: number, col: string, s = 1) => { const m = c.X.bits[c.bi.i++]; if (!m) return; m.visible = true; m.position.copy(pos); m.rotation.set(rot, rot * 1.7, rot * 0.6); m.scale.setScalar(s); (m.material as THREE.MeshStandardMaterial).color.set(col); };
const burst = (c: Ctx, pos: THREE.Vector3, t0: number, big = 1, col = "#FFE066") => { const t = c.f - t0; if (t < 0 || t > 20) return; const q = t / 20;
  glow(c, pos, col, (1.2 + 2.2 * q) * big, 0.8 * (1 - q)); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + random(`ba${t0}${k}`), r = (0.3 + 1.6 * ease(q)) * big * (0.7 + 0.5 * random(`br${t0}${k}`));
    star(c, pos.clone().add(V3(Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.3 * q, 0.3)), 0.32 * big * (1 - q * 0.6), 1 - q * q, a + q * 3, col); } };
const HEAD = (x: number, z: number, y = 2.5) => V3(x, y, z + 0.3);
const wpos = (o: THREE.Object3D) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V3(0, 0, 0)); };
const wdir = (o: THREE.Object3D) => { o.updateWorldMatrix(true, false); return V3(0, 0, 1).transformDirection(o.matrixWorld).normalize(); };
const atRig = (r: Rig, lx: number, ly: number, lz: number) => { r.root.updateWorldMatrix(true, false); return r.root.localToWorld(V3(lx, ly, lz)); };
// fire breath from a dragon's mouth
const fire = (c: Ctx, d: Drg, len: number, sz: number, n = 16, on = 1) => { if (on <= 0) return; const o = wpos(d.mouth), dir = wdir(d.mouth);
  for (let q = 0; q < n; q++) { const a = (c.f * 0.11 + q / n) % 1, j = V3(random(`fx${q}`) - 0.5, random(`fy${q}`) - 0.5, random(`fz${q}`) - 0.5).multiplyScalar(len * 0.25 * a);
    const p = o.clone().add(dir.clone().multiplyScalar(len * a)).add(j); p.y += a * a * len * 0.15; glow(c, p, a < 0.25 ? "#FFF3A0" : a < 0.6 ? "#FFA43A" : "#FF4A2A", sz * (0.45 + 1.3 * a) * on, (1 - a * 0.6) * on); }
  glow(c, o, "#FFF6C0", sz * 1.1 * on, 0.9 * on); };
// riders sit astride the saddle
const ride = (d: Drg, r: Rig, extra: Partial<Pose> = {}) => { d.root.updateMatrixWorld(true); const p = d.body.localToWorld(V3(0, 2.8, -0.25));
  show(r, { x: p.x, z: p.z, y: p.y - 0.52, ry: d.root.rotation.y, sit: true, ...extra }); r.hipL.rotation.set(-1.2, 0, -0.45); r.hipR.rotation.set(-1.2, 0, 0.45); };
const snore = (c: Ctx, d: Drg, k = 0, big = 1) => { const o = wpos(d.head); for (let q = 0; q < 3; q++) { const a = ((c.f * 0.02 + q / 3 + k * 0.17) % 1); zee(c, o.clone().add(V3((0.7 + a * 0.9 * big) * d.s, (0.6 + a * 1.6 * big) * d.s, 0.2)), (0.32 + a * 0.4) * big * d.s * 1.2, Math.sin(a * Math.PI)); } };

// ---------------------------------------------------------------- staging
type St = { cam: Cam; env: Env; shake: number };
const SLP: [number, number, number, number, string][] = [[5, -13, 1.4, 0.7, "n0"], [6, -7, -1.2, -0.5, "n1"], [7, 13, 1.2, 2.5, "n2"], [8, 19, -1.4, -2.2, "n3"]]; // sleepers on the street
const stage = (c: Ctx): St => {
  const { R, X, f } = c; const { k, u, t, v } = shotAt(f); let env = DAY; let cam = C(0, 3, 5, 0, 2, -6); let shake = 0;
  const max = R.max, D = X.D, bird = X.bird, ch = X.chick;
  X.gold.visible = false; X.egg.visible = false; X.hat.visible = false; X.bucket.visible = false; X.pots.forEach((p) => (p.visible = false)); X.letters.forEach((m) => (m.visible = false));
  X.micHead.position.set(X.mic.position.x, X.mic.position.y + 1.5, X.mic.position.z); X.micHead.rotation.set(0, 0, 0); X.loaves.color.set("#F3E3C0"); X.loaves.emissive.set("#000000");
  bird.eyeM.color.set("#FFE14D");
  const night = f >= B0("NIGHT") - 0 && f < B0("NOW"); if (night) env = NIGHT;
  // ---------------- day: the dragon town
  if (k === "OPEN") { const P: [number, number, number, number, number, string][] = [[5, -16, 9, -2, 0.36, "n0"], [6, -30, 12, 1.5, 0.42, "n1"], [7, -6, 7.5, 2.5, 0.3, "n2"], [8, -40, 14, -3, 0.5, "n3"], [0, -24, 10, 0.5, 0.33, "mailman"]];
    P.forEach(([i, x0, y, z, sp, r], q) => { poseD(D[i], f, { x: x0 + 14 + f * sp, y: y + 0.4 * Math.sin(f * 0.05 + q), z, ry: Math.PI / 2, fly: f * 0.32 + q }); ride(D[i], R[r], { expr: "grin", shR: q % 2 ? [-2.4, 0.3] : undefined }); });
    cam = CL(C(-8, 1.6, 3.0, 0, 6.5, -1.5), C(-6, 1.7, 3.0, 4, 7, -1.5), ease(u)); cam.fov = 62; }
  else if (k === "MAIL") { const x = lerp(-8, 22, u); poseD(D[0], f, { x, y: 3.4 + 0.3 * Math.sin(f * 0.1), z: -0.4, ry: Math.PI / 2, fly: f * 0.35 }); ride(D[0], R.mailman, { expr: "grin", shL: [-1.6, -0.5] });
    for (let q = 0; q < 6; q++) { const t0 = q * 12, a = (t - t0) / 26; if (a < 0 || a > 1) continue; const m = X.letters[q]; m.visible = true; const x0 = lerp(-8, 22, t0 / Math.max(1, BE("MAIL") - B0("MAIL")));
      m.position.set(x0 + a * 1.5, lerp(5.2, 0.4, a), lerp(-0.4, -6.2, ease(a))); m.rotation.set(a * 6, a * 4, a * 3); }
    cam = C(x - 8.5, 4.4, 4.6, x + 1, 3.8, -1.0, 52); }
  else if (k === "GRANNY") { const land = ease(sm(0.45, 0.95, u)); const x = lerp(SMX - 18, SMX - 2, ease(sm(0, 0.8, u)));
    poseD(D[1], f, { x, y: lerp(4.5, 0, land), z: lerp(-1, -1.8, land), ry: Math.PI / 2 - 0.3 * land, fly: land < 0.98 ? f * 0.35 : undefined, pitch: -0.1 * land });
    ride(D[1], R.granny, { expr: "grin", shR: [-2.2, 0.4] }); cam = CL(C(SMX - 13, 2.4, 4.6, SMX - 6, 3.6, -3), C(SMX - 9, 2.2, 4.6, SMX - 1, 2.6, -4), ease(u)); cam.fov = 58; }
  else if (k === "BAKER" || k === "FIRE") { env = ROOM; const on = k === "FIRE" ? sm(W(28), W(28) + 6, f) : 0; const gold = k === "FIRE" ? sm(W(29), W(30) + 6, f) : 0;
    show(R.baker, { x: RB - 0.6, z: -2.4, ry: -0.15, expr: k === "FIRE" ? "grin" : "happy", shR: k === "FIRE" && f >= W(30) ? [-2.5, 0.2] : f >= W(22) && f < W(26) ? [-0.5, 0.75] : undefined, shL: f >= W(22) && f < W(26) ? [-0.5, -0.75] : undefined });
    poseD(D[2], f, { x: RB + 1.9, y: 1.18, z: -0.9, ry: -Math.PI / 2 - 0.1, jaw: on, look: 0.3 }); fire(c, D[2], 2.1, 0.6, 14, on * (1 - sm(W(30), W(30) + 10, f)));
    X.loaves.color.lerpColors(new THREE.Color("#F3E3C0"), new THREE.Color("#D9923F"), gold); if (gold > 0) { X.loaves.emissive.set("#5A2A00"); X.loaves.emissiveIntensity = 0.2 * gold; }
    if (k === "FIRE" && f >= W(30)) for (let q = 0; q < 6; q++) star(c, V3(RB - 1.6 + q * 0.4, 1.9 + 0.3 * Math.sin(f * 0.2 + q), -0.8), 0.22, 0.9);
    cam = k === "BAKER" ? CL(C(RB - 0.2, 2.8, 5.6, RB + 0.2, 1.8, -1.4), C(RB - 0.1, 2.6, 4.8, RB + 0.2, 1.7, -1.4), ease(u)) : CL(C(RB - 0.2, 2.5, 3.8, RB + 0.2, 1.6, -1.0), C(RB - 0.1, 2.4, 3.3, RB + 0.2, 1.6, -1.0), ease(u)); }
  else if (k === "BABY" || k === "SMALL" || k === "STILL") { const bx = -31, bz = -7.0; show(R.baby, { x: bx, z: bz, y: -0.18, ry: 0.3, sit: true, sc: 0.5, expr: k === "STILL" ? "grin" : "happy", shR: k === "STILL" ? [-2.4, 0.3] : undefined, shL: k === "STILL" ? [-2.4, -0.3] : undefined });
    show(R.n4, { x: bx - 2.4, z: -4.9, y: 0.12, ry: 0.4, sit: true, expr: "happy" }); const hop = k === "STILL" ? Math.max(0, Math.sin(Math.min(1, (f - W(40)) / 18) * Math.PI)) * 0.6 : 0;
    poseD(D[3], f, { x: bx + 1.3, y: hop, z: bz + 0.3, ry: -Math.PI / 2 + 0.4, jaw: k === "STILL" ? sm(W(41) - 2, W(41) + 2, f) : 0, fly: hop > 0 ? f * 0.6 : undefined });
    if (k === "STILL") fire(c, D[3], 0.9, 0.3, 10, sm(W(41) - 2, W(41) + 2, f) * (1 - sm(W(41) + 10, W(41) + 18, f)));
    if (k === "SMALL" && f >= W(39) - 2 && f < W(39) + 10) smoke(c, wpos(D[3].mouth).add(V3(-0.1, 0.1, 0)), 0.3 + (f - W(39)) * 0.02, 0.6);
    cam = k === "BABY" ? CL(C(bx + 0.2, 1.5, bz + 4.4, bx + 0.6, 0.6, bz), C(bx + 0.2, 1.4, bz + 3.8, bx + 0.6, 0.6, bz), ease(u)) : k === "SMALL" ? (() => { const h = wpos(D[3].head); return C(h.x - 0.9, h.y + 0.3, h.z + 2.0, h.x - 0.4, h.y, h.z, 44); })() : C(bx + 0.6, 1.0, bz + 2.8, bx + 0.5, 0.6, bz, 44); }
  else if (["RULE", "EGG", "OPENEGG", "BOOM", "NEWD"].includes(k)) { const ex = NBX - 1.5, ez = -6.2; const kx = NBX + 0.1, kz = -5.9;
    const lean = k === "OPENEGG" ? 0.35 : 0; show(R.kid, { x: kx, z: kz, ry: -1.25, expr: k === "BOOM" ? "shocked" : k === "NEWD" ? "grin" : k === "RULE" ? "happy" : "grin", lean, shR: k === "OPENEGG" ? [-1.3, 0.2] : k === "NEWD" ? [-2.6, 0.3] : undefined, shL: k === "OPENEGG" ? [-1.3, -0.2] : k === "NEWD" ? [-2.6, -0.3] : undefined });
    X.hat.visible = true; X.hat.position.copy(atRig(R.kid, 0, 3.0 - lean * 0.6, lean * 0.9)); X.hat.rotation.set(0, 0, 0.15);
    if (k === "RULE") { for (let q = 0; q < 3; q++) { const b = V3(kx + 1.0 + q * 0.4, 3.6 + q * 0.3 + 0.1 * Math.sin(f * 0.1 + q), kz - 0.5); glow(c, b, ["#FF4FA3", "#4FC3FF", "#FFD23A"][q], 0.9, 0.9); } }
    const appear = k === "EGG" ? ease(sm(0, 0.35, u)) : 1; const wob = k === "OPENEGG" ? 0.25 * Math.sin(f * 0.9) * sm(0, 0.3, u) : 0;
    if (k !== "RULE" && k !== "NEWD" && !(k === "BOOM" && t > 2)) { X.gold.visible = true; X.gold.position.set(ex, 0.65 * appear + 0.2, ez); X.gold.scale.setScalar(appear); X.gold.rotation.set(0, f * 0.02, wob); X.goldHalf.forEach((h) => (h.position.set(0, 0, 0), (h.rotation.z = 0)));
      for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI * 2 + f * 0.05; star(c, V3(ex + Math.cos(a) * 0.9, 0.9 + 0.3 * Math.sin(f * 0.1 + q), ez + Math.sin(a) * 0.9), 0.18, 0.8 * appear); }
      glow(c, V3(ex, 0.9, ez), "#FFC93C", 2.6 * appear, 0.5); }
    if (k === "BOOM") { const q = Math.min(1, t / 14); X.gold.visible = true; X.gold.position.set(ex, 0.85, ez); X.gold.scale.setScalar(1); X.gold.rotation.set(0, 0, 0);
      X.goldHalf[0].position.set(-q * 1.4, q * 1.6 - q * q * 1.4, 0); X.goldHalf[0].rotation.z = q * 2; X.goldHalf[1].position.set(q * 1.4, -0.2 * q, 0.3 * q); X.goldHalf[1].rotation.z = -q * 2; burst(c, V3(ex, 1.0, ez + 0.3), B0("BOOM") + 2, 1.6); }
    if (k === "BOOM" || k === "NEWD") { const pop = k === "BOOM" ? ease(sm(B0("BOOM") + 3, B0("BOOM") + 12, f)) : 1; poseD(D[4], f, { x: ex, y: k === "NEWD" ? 0.3 + 0.2 * Math.sin(f * 0.3) : 0, z: ez, ry: 0.1, sc: Math.max(0.01, pop), jaw: k === "NEWD" ? 0.6 : 0, fly: k === "NEWD" ? f * 0.5 : undefined, look: k === "NEWD" ? -0.7 : -0.3 });
      if (k === "NEWD") fire(c, D[4], 0.8, 0.28, 8, 0.8); }
    cam = k === "RULE" ? CL(C(kx - 1, 2.6, 2.6, kx - 0.6, 2.0, -6.4), C(kx - 0.8, 2.5, 1.8, kx - 0.6, 2.0, -6.4), ease(u)) : k === "EGG" ? CL(C(ex + 1.5, 1.6, -2.4, ex, 0.9, ez), C(ex + 1.3, 1.5, -2.8, ex, 0.9, ez), ease(u))
      : k === "OPENEGG" ? C(ex + 0.3, 1.7, -2.2, ex + 0.8, 1.2, ez, 50) : k === "BOOM" ? C(ex + 0.2, 1.6, -2.2, ex + 0.4, 1.1, ez, 54) : CL(C(ex + 1.6, 2.0, -2.2, ex + 0.6, 1.4, ez + 0.2), C(ex + 1.4, 1.9, -2.6, ex + 0.6, 1.4, ez + 0.2), ease(u));
    if (k === "BOOM") shake = 0.12 * (1 - sm(B0("BOOM"), B0("BOOM") + 14, f)); }
  else if (["BUTME", "MAX", "WHITE", "TINY", "OUT", "CHICK", "NUGGET", "CANT", "NOFIRE"].includes(k)) { const mx = MAXX - 0.3, mz = -5.4, ex = MAXX - 1.5, ez = -6.3;
    const look = ["WHITE", "TINY", "OUT", "CHICK"].includes(k) ? 0.35 : 0; show(max, { x: mx, z: mz, ry: k === "BUTME" || k === "MAX" ? 0.1 : -0.8, nod: look, expr: k === "BUTME" ? "worried" : k === "CHICK" ? "shocked" : k === "NOFIRE" || k === "CANT" ? "worried" : k === "TINY" ? "grumpy" : "happy",
      shR: k === "MAX" ? [-2.6, 0.4] : k === "BUTME" ? [-0.5, 0.75] : undefined, shL: k === "BUTME" ? [-0.5, -0.75] : undefined });
    const hatch = ["OUT", "CHICK"].includes(k); if (["WHITE", "TINY", "OUT"].includes(k) || (k === "CHICK" && t < 3)) { X.egg.visible = true; X.egg.position.set(ex, 0.47, ez); X.egg.rotation.set(0, 0, hatch ? 0.3 * Math.sin(f * 1.1) : 0); X.eggHalf.forEach((h) => (h.position.set(0, 0, 0), (h.rotation.z = 0))); }
    if (k === "CHICK") { const q = Math.min(1, t / 12); X.egg.visible = true; X.egg.position.set(ex, 0.47, ez); X.eggHalf[0].position.set(-q * 0.7, q * 0.5 - q * q * 0.5, 0); X.eggHalf[0].rotation.z = q * 1.6; X.eggHalf[1].position.set(q * 0.6, -0.1 * q, 0.2 * q); X.eggHalf[1].rotation.z = -q * 1.6;
      for (let q2 = 0; q2 < 8; q2++) { const a = q2 / 8 * Math.PI * 2, r = 0.2 + 1.2 * ease(q); bit(c, V3(ex + Math.cos(a) * r, 0.6 + Math.sin(a) * r * 0.6 + 0.4 * q, ez + 0.2), a + q * 4, "#FFFFFF", 0.9); } }
    if (["CHICK", "NUGGET", "CANT", "NOFIRE"].includes(k)) { const pop = k === "CHICK" ? ease(sm(B0("CHICK") + 2, B0("CHICK") + 10, f)) : 1;
      const hop = k === "CANT" ? Math.max(0, Math.sin(((t % 26) / 26) * Math.PI)) * 0.55 : 0; const fallen = k === "CANT" && f >= W(89) - 2 ? sm(W(89) - 2, W(89) + 4, f) : 0;
      poseC(ch, f, { x: ex, y: hop * (1 - fallen), z: ez + 0.2, ry: 0.5, sc: pop, flap: k === "CANT" && !fallen ? f * 0.9 : undefined, jaw: k === "NOFIRE" ? sm(W(92) - 2, W(92) + 2, f) : k === "CHICK" ? 0.6 : 0, roll: fallen * 1.4 });
      if (k === "NOFIRE" && f >= W(92) && f < W(92) + 16) smoke(c, V3(ex + 0.2, 1.05, ez + 0.55), 0.25 + (f - W(92)) * 0.02, 0.7);
      if (k === "NUGGET") for (let q = 0; q < 6; q++) star(c, V3(ex + Math.cos(q + f * 0.05) * 0.8, 1.4 + 0.2 * Math.sin(f * 0.1 + q), ez + 0.2 + Math.sin(q + f * 0.05) * 0.5), 0.15, 0.8); }
    if (k === "BUTME") cam = CL(C(mx + 0.2, 2.2, mz + 3.0, mx, 2.1, mz, 40), C(mx + 0.2, 2.2, mz + 2.5, mx, 2.1, mz, 40), ease(sm(0, 0.4, u)));
    else if (k === "MAX") cam = CU(mx, mz, 3.4, 0.4, 42);
    else if (k === "WHITE") cam = CL(C(mx - 3.0, 2.5, mz + 3.6, mx - 0.7, 1.2, mz - 0.5), C(mx - 2.6, 2.4, mz + 3.2, mx - 0.7, 1.2, mz - 0.5), ease(u));
    else if (k === "TINY" || k === "OUT") cam = C(ex - 0.6, 1.0, ez + 2.6, ex, 0.55, ez, k === "TINY" ? 44 : 40);
    else if (k === "CHICK") cam = C(ex - 2.6, 1.9, ez + 4.8, ex + 0.6, 1.3, ez, 50);
    else if (k === "NUGGET") cam = CL(C(ex + 0.6, 0.95, ez + 2.2, ex, 0.85, ez + 0.2), C(ex + 0.5, 0.9, ez + 1.8, ex, 0.85, ez + 0.2), ease(u));
    else if (k === "CANT") cam = C(ex - 1.4, 1.0, ez + 2.8, ex, 0.8, ez, 46);
    else cam = C(ex + 0.9, 1.0, ez + 1.9, ex, 0.9, ez + 0.3, 42); }
  else if (k === "STREET") { const cx = 36, z0 = -3.0; const carry = sm(0.55, 0.75, u); const xm = lerp(cx + 4, cx + 0.3, ease(sm(0.2, 0.55, u)));
    show(max, { x: carry > 0 ? cx + 0.3 : xm, z: lerp(-4.6, -2.2, ease(sm(0.75, 1, u))), ry: carry > 0 ? 0 : -Math.PI / 2, ph: f * 0.4, A: u > 0.2 && u < 0.55 ? 0.7 : u > 0.75 ? 0.6 : 0, expr: "grin", shR: carry > 0 ? [-0.8, 0.1] : undefined });
    if (carry > 0) { const hp = atRig(max, 0.35, 1.25, 0.4); poseC(ch, f, { x: hp.x, y: hp.y - 0.5, z: hp.z, ry: 0 }); } else poseC(ch, f, { x: cx, y: 0.22, z: z0 - 0.2, ry: Math.PI + 0.6 * Math.sin(f * 0.12), tilt: 0.3 * Math.sin(f * 0.15) });
    poseD(D[5], f, { x: lerp(cx - 40, cx + 40, (u * 1.4) % 1), y: 2.4, z: 0.8, ry: Math.PI / 2, fly: f * 0.4 }); ride(D[5], R.n5, { expr: "grin" });
    cam = CL(C(cx + 1.2, 1.2, 3.6, cx, 0.8, -3.2), C(cx + 1.4, 1.5, 4.0, cx, 1.0, -2.6), ease(u)); cam.fov = 54; }
  else if (k === "LAUGH") { const xs = [-4.5, -1.5, 1.5, 4.5]; [5, 6, 7, 8].forEach((i, q) => { poseD(D[i], f, { x: 40 + xs[q], z: -7.6 + (q % 2) * 0.4, ry: 0.15 * (1.5 - q), jaw: 0.3 + 0.3 * Math.abs(Math.sin(f * 0.3 + q)), look: 0.1 });
      show(R["n" + q], { x: 40 + xs[q] + 1.3, z: -4.6, ry: 0.1 * (q - 1.5), expr: "grin", shR: q % 2 ? [-1.5, -0.2] : [-0.6, 0.6], nod: -0.1 + 0.08 * Math.sin(f * 0.5 + q), lean: -0.1 }); });
    cam = CL(C(40, 2.6, 2.2, 40.5, 2.3, -5.5), C(40.3, 2.5, 1.6, 40.5, 2.3, -5.5), ease(u)); cam.fov = 58; }
  else if (k === "WALK") { const x = 8 + u * 20; show(max, { x, z: 4.3, ry: Math.PI / 2, ph: f * 0.38, A: 0.7, expr: v === 1 ? "tired" : "happy" }); poseC(ch, f, { x: x - 1.5, y: 0.22 + Math.abs(Math.sin(f * 0.38)) * 0.12, z: 4.5, ry: Math.PI / 2 });
    poseD(D[6], f, { x: x + 14 - u * 30, y: 6.5, z: -1, ry: -Math.PI / 2, fly: f * 0.35 }); ride(D[6], R.n6, { expr: "grin" }); poseD(D[7], f, { x: x - 18 + u * 40, y: 8.5, z: 1.5, ry: Math.PI / 2, fly: f * 0.33 + 1 }); ride(D[7], R.n7, { expr: "happy" });
    cam = v === 1 ? C(x + 3.6, 1.5, 0.2, x, 1.6, 4.3, 50) : v === 2 ? C(x - 3, 1.2, 1.0, x + 1, 2.6, 4.3, 54) : C(x + 1.0, 2.3, -0.4, x - 0.4, 1.8, 4.3, 50); }
  // ---------------- night: the giant bird
  else if (["NIGHT", "BIRD", "BIGGER", "BEAK", "SANG", "KEPT", "LOOKED", "SAW", "FLEW"].includes(k)) {
    const landed = f >= W(118) - 2; const sing = ["SANG", "KEPT"].includes(k) || (k === "BEAK" && f >= W(129));
    const lk = k === "LOOKED" ? ease(sm(0, 0.5, u)) : 0, saw = k === "SAW" ? ease(sm(0, 0.6, u)) : 0, fl = k === "FLEW" ? ease(u) : 0;
    if (k === "NIGHT") { const q = u; poseB(bird, f, { x: lerp(-20, 60, q), y: lerp(40, 34, q), z: -100, ry: Math.PI / 2, flap: f * 0.2 }); }
    else if (k === "BIRD") { const q = ease(sm(0, 0.6, u)); poseB(bird, f, { x: BX, y: lerp(14, 0, q), z: BZ, ry: 0.35, flap: q < 0.98 ? f * 0.25 : undefined, jaw: 0 }); }
    else poseB(bird, f, { x: lerp(BX, -9, fl), y: lerp(0, 4.2, fl), z: lerp(BZ, -20, fl), ry: lerp(0.35, 0.55 + 0.1 * saw, fl), pitch: 0.28 * fl, flap: fl > 0 ? f * 0.3 : undefined,
      jaw: sing ? 0.5 + 0.35 * Math.sin(f * 0.25) : k === "BEAK" ? sm(W(127), W(129) + 4, f) : fl > 0.3 ? 0.7 : 0, head: k === "LOOKED" ? 0.45 * lk : saw ? 0.25 * saw : undefined, yaw: k === "LOOKED" ? 0.35 * lk : saw ? 0.35 * saw : undefined });
    if (k !== "NIGHT") bird.eyes.forEach((e) => glow(c, wpos(e), k === "LOOKED" || k === "SAW" || k === "FLEW" ? "#FF5A3A" : "#FFE14D", 2.4, 0.8));
    if (k === "LOOKED" || k === "SAW" || k === "FLEW") bird.eyeM.color.set("#FF6A3A");
    if (sing) { const o = wpos(bird.mouth), dir = wdir(bird.mouth); for (let q = 0; q < 6; q++) { const a = ((f * 0.025 + q / 6) % 1); ring(c, o.clone().add(dir.clone().multiplyScalar(2 + a * 30)), dir, 2 + a * 16, q % 2 ? "#FF6BD5" : "#9B7BFF", 0.75 * (1 - a)); }
      for (let q = 0; q < 12; q++) { const a = ((f * 0.018 + q / 12) % 1); const s = V3(Math.sin(q * 2.3) * 9 * a, Math.cos(q * 1.7) * 4 * a + 2 * a, 0); note(c, o.clone().add(dir.clone().multiplyScalar(3 + a * 26)).add(s), 1.2 + a, Math.sin(a * Math.PI), q % 2 ? "#FF8BE0" : "#B9A4FF", 0.3 * Math.sin(f * 0.1 + q)); } }
    if (k === "KEPT" || k === "LOOKED") { [0, 1, 5, 6].forEach((i, q) => { const s = SLP[q] ?? SLP[0]; const sp = i === 0 ? [5.6, 4.4, -0.5] : i === 1 ? [FX, FZ, 0.3] : [s[1], s[2], s[3]];
        poseD(D[i], f, { x: i === 0 ? D0S.x : sp[0], y: i === 1 ? 0.3 : 0, z: i === 0 ? D0S.z : sp[1], ry: i === 0 ? D0S.ry : sp[2], sleep: 1, lie: 1 }); if (k === "KEPT") snore(c, D[i], q); }); }
    const hd0 = wpos(D[0].head), fw0 = V3(Math.sin(D0S.ry), 0, Math.cos(D0S.ry)), ms0 = hd0.clone().setY(0).add(fw0.clone().multiplyScalar(1.7)), bh0 = wpos(bird.head), dB = bh0.clone().sub(ms0).setY(0).normalize();
    if (k === "LOOKED") { show(max, { x: ms0.x, z: ms0.z, ry: Math.atan2(dB.x, dB.z), expr: "shocked", shR: [-2.4, 0.3], shL: [-2.4, -0.3] }); }
    if (k === "SAW" || k === "FLEW") { show(max, { x: TOP.x - 0.2, y: TOP.y, z: TOP.z, ry: -0.6 + 0.3 * saw, expr: "shocked", shL: [-0.5, -0.2] }); const hp = atRig(max, 0.62, 1.25, 0.15); poseC(ch, f, { x: hp.x, y: hp.y - 0.5, z: hp.z, ry: -0.6, roll: 0 }); }
    if (k === "FLEW") shake = 0.12 * fl;
    if (k === "NIGHT") cam = CL(C(10, 1.4, 5.5, 22, 30, -100, 60), C(11, 1.4, 5.5, 30, 30, -100, 60), ease(u));
    else if (k === "BIRD") { cam = CL(C(-1, 1.4, 6.0, -10, 10, -14), C(-1.5, 1.5, 5.6, -10, 11, -14), ease(u)); cam.fov = 62; }
    else if (k === "BIGGER") cam = CL(C(5, 1.4, 5.6, -12, 11, -16, 64), C(4, 1.4, 5.4, -12, 11.5, -16, 64), ease(u));
    else if (k === "BEAK") { const hp = wpos(bird.head); cam = C(hp.x + 4.5, hp.y + 0.5, hp.z + 11, hp.x, hp.y + 1, hp.z + 2, 44); }
    else if (k === "SANG") { const hp = wpos(bird.head); cam = CL(C(6, 2.2, 6.2, hp.x, hp.y - 1, hp.z + 4, 60), C(5, 2.4, 6.2, hp.x, hp.y - 0.5, hp.z + 4, 60), ease(u)); }
    else if (k === "KEPT") cam = v === 1 ? C(hd0.x + 2.5, 2.0, hd0.z - 6.5, hd0.x, 0.8, hd0.z, 46) : v === 2 ? C(FX + 3.2, 2.4, FZ + 5.5, FX, 1.2, FZ, 50) : CL(C(8, 1.8, 6.2, -8, 11, -18, 58), C(7, 1.9, 6.0, -8, 11.5, -18, 58), ease(u));
    else if (k === "LOOKED") { const cp = bh0.clone().lerp(ms0, 0.78).setY(4.2), tg = ms0.clone().add(V3(0, 1.2, 0)); cam = CL({ p: cp, l: tg, fov: 50 }, { p: cp.clone().lerp(tg, 0.15), l: tg, fov: 48 }, ease(u)); }
    else if (k === "SAW") cam = C(TOP.x + 3.2, TOP.y + 1.0, TOP.z + 5.5, TOP.x - 3, TOP.y + 2, TOP.z - 8, 56);
    else { cam = CL(C(TOP.x + 10, TOP.y + 2, TOP.z + 7, TOP.x - 3, TOP.y + 2.5, TOP.z - 6, 60), C(TOP.x + 9, TOP.y + 2, TOP.z + 6, TOP.x - 3, TOP.y + 2.5, TOP.z - 6, 60), ease(u)); } }
  else if (["SLEEP", "AIR", "CRASH", "FOUNTAIN"].includes(k)) {
    const sl = k === "SLEEP" ? sm(W(138), W(139) + 8, f) : 1;
    poseB(bird, f, { x: BX, z: BZ, ry: 0.35, jaw: 0.5 + 0.35 * Math.sin(f * 0.25) }); { const o = wpos(bird.mouth), dir = wdir(bird.mouth); for (let q = 0; q < 5; q++) { const a = ((f * 0.025 + q / 5) % 1); ring(c, o.clone().add(dir.clone().multiplyScalar(2 + a * 30)), dir, 2 + a * 16, q % 2 ? "#FF6BD5" : "#9B7BFF", 0.6 * (1 - a)); } }
    if (k === "SLEEP" || k === "AIR") { const P: [number, number, number, number, string][] = [[5, -4, 10, -3, "n0"], [6, 3, 11.5, -5, "n1"], [7, 9, 9.5, -3.5, "n2"], [0, -10, 11, -4, "mailman"]];
      P.forEach(([i, x, y, z, r], q) => { const drop = k === "AIR" ? u * 1.2 : 0; poseD(D[i], f, { x: x + (k === "AIR" ? u * 2 : 0), y: y - drop + 0.3 * Math.sin(f * 0.06 + q), z, ry: Math.PI / 2 + 0.2 * q, fly: f * 0.3 + q, sleep: sl, roll: k === "AIR" ? 0.15 * Math.sin(f * 0.05 + q) : 0 });
        ride(D[i], R[r], { expr: k === "AIR" ? "shocked" : sl > 0.5 ? "worried" : "happy" }); if (sl > 0.6) snore(c, D[i], q, 0.8); });
      cam = k === "SLEEP" ? CL(C(-0.5, 1.6, 5.2, 0, 9, -4, 64), C(0, 1.7, 5.0, 0, 9.4, -4, 64), ease(u)) : CL(C(-3, 3.0, 5.2, -1, 9.5, -3.5, 60), C(-2.5, 3.0, 5.0, -1, 8.8, -3.5, 60), ease(u)); }
    else if (k === "CRASH") { const q = u; const hit = sm(0.3, 0.45, q), fall = sm(0.45, 0.8, q);
      const x = lerp(-2, TRX - 1.2, ease(sm(0, 0.45, q))), y = lerp(6.5, 4.6, sm(0, 0.45, q)) - 4.6 * ease(fall); poseD(D[0], f, { x: lerp(x, D0S.x, fall), y: Math.max(0, y), z: lerp(lerp(2, TRZ - 1.6, sm(0, 0.45, q)), D0S.z, fall), ry: lerp(Math.PI / 2 + 0.6, D0S.ry + 2 * Math.PI, fall), fly: fall < 0.9 ? f * 0.3 : undefined, sleep: 1, lie: fall, roll: 0.4 * hit * (1 - fall) });
      ride(D[0], R.mailman, { expr: "shocked", shR: [-2.6, 0.4], shL: [-2.6, -0.4] }); if (fall > 0.95) { show(R.mailman, { x: TRX + 1.4, z: 5.9, ry: -0.6, expr: "shocked", sit: true, y: 0.0 }); }
      if (q > 0.3) for (let n = 0; n < 18; n++) { const a = Math.min(1, (q - 0.3) * 2.2), dx = (random(`lx${n}`) - 0.5) * 4, dz = (random(`lz${n}`) - 0.5) * 2.5; bit(c, V3(TRX + dx * a, 5.5 + 1.5 * random(`ly${n}`) - 5.2 * a * a, TRZ + dz * a), f * 0.2 + n, n % 3 ? "#3E9B45" : "#2E7E3A", 1.2); }
      if (q > 0.3) for (let n = 0; n < 6; n++) { const m = X.letters[n]; const a = Math.min(1, (q - 0.3) * 1.6); m.visible = true; m.position.set(TRX - 1 + (random(`mx${n}`) - 0.5) * 5 * a, lerp(5, 0.3, a) + Math.sin(a * 6 + n) * 0.3, TRZ - 2 + (random(`mz${n}`) - 0.5) * 4 * a); m.rotation.set(a * 5 + n, a * 3, n); }
      if (hit > 0 && hit < 1) shake = 0.1; snore(c, D[0], 0);
      cam = CL(C(-1, 3.0, -2.0, 5.5, 4, 6), C(-0.6, 2.8, -1.6, 5.5, 3, 5.5), ease(u)); cam.fov = 54; }
    else { const q = u; const fall = ease(sm(0.1, 0.55, q)); poseD(D[1], f, { x: lerp(FX - 6, FX, fall), y: lerp(6, 0.3, fall), z: lerp(FZ + 4, FZ, fall), ry: 0.3 + 0.8 * (1 - fall), fly: fall < 0.95 ? f * 0.3 : undefined, sleep: 1, lie: fall > 0.95 ? 1 : 0 });
      ride(D[1], R.granny, { expr: fall > 0.95 ? "grumpy" : "shocked" }); if (fall > 0.95) { snore(c, D[1], 1); for (let n = 0; n < 4; n++) { const m = X.rings[c.ri.i]; ring(c, V3(FX, 0.72, FZ), V3(0, 1, 0), 1.5 + ((f * 0.05 + n * 0.25) % 1) * 1.5, "#BFE6FF", 0.6 * (1 - ((f * 0.05 + n * 0.25) % 1))); void m; } }
      const sp = sm(0.5, 0.56, q) * (1 - sm(0.6, 0.85, q)); if (sp > 0) for (let n = 0; n < 24; n++) { const a = n / 24 * Math.PI * 2, r = 0.8 + 2.2 * sm(0.5, 0.75, q); glow(c, V3(FX + Math.cos(a) * r, 0.8 + 2.4 * Math.sin(sm(0.5, 0.8, q) * Math.PI) * random(`sp${n}`), FZ + Math.sin(a) * r), "#9ED8FF", 0.9, sp); }
      cam = CL(C(FX + 5.0, 3.2, FZ + 9.5, FX, 1.8, FZ), C(FX + 4.6, 2.8, FZ + 8.8, FX, 1.5, FZ), ease(u)); } }
  else if (["NOBODY", "EXCEPT", "NEVER", "TRY", "YELL", "NOTHING", "WATER", "LOUDER", "POTS", "RAN", "IDEA", "CHICKEN2", "MORNING", "WAKEUP"].includes(k)) {
    poseB(bird, f, { x: BX, z: BZ, ry: 0.35, jaw: k === "POTS" || k === "RAN" ? 0.2 : 0.45 + 0.3 * Math.sin(f * 0.25) }); bird.eyes.forEach((e) => glow(c, wpos(e), "#FFE14D", 2.2, 0.7));
    poseD(D[0], f, { x: D0S.x, z: D0S.z, ry: D0S.ry, sleep: 1, lie: 1 }); poseD(D[1], f, { x: FX, y: 0.3, z: FZ, ry: 0.3, sleep: 1, lie: 1 });
    const hd = wpos(D[0].head), fw = V3(Math.sin(D0S.ry), 0, Math.cos(D0S.ry)), sd = V3(-fw.z, 0, fw.x); const ms = hd.clone().setY(0).add(fw.clone().multiplyScalar(1.7)); const m2 = hd.clone().setY(0).lerp(ms, 0.5);
    const to = (a: THREE.Vector3, b: THREE.Vector3) => Math.atan2(b.x - a.x, b.z - a.z); const hide = V3(FX + 2.8, 0, FZ + 2.6), st0 = V3(-1.5, 0, 0.8);
    SLP.forEach(([i, x, z, ry, r], q) => { poseD(D[i], f, { x, z, ry, sleep: 1, lie: 1 }); if (k === "NOBODY") { show(R[r], { x: x + 1.6, z: z + 1.0, ry: -1.6, lean: 0.25, expr: "worried", shR: [-1.4, 0.1], shL: [-1.4, -0.1] }); R[r].root.position.x += 0.05 * Math.sin(f * 1.5 + q); } });
    if (k === "NOBODY") { const mp = m2.clone().add(sd.clone().multiplyScalar(1.4)); show(R.mailman, { x: mp.x, z: mp.z, ry: to(mp, hd), expr: "tired", lean: 0.2, shR: [-1.3, 0.2], shL: [-1.3, -0.2] }); }
    [0, 1, ...SLP.map((s) => s[0])].forEach((i, q) => snore(c, D[i], q, k === "LOUDER" && i === 0 ? 2.2 : 1));
    const atD = ["YELL", "NOTHING", "WATER", "LOUDER", "POTS"].includes(k), sitIdea = k === "IDEA" || k === "CHICKEN2" || k === "MORNING", atH = sitIdea || k === "WAKEUP";
    const mp = k === "RAN" ? ms.clone().lerp(hide, ease(u)) : atH ? hide.clone() : k === "TRY" ? st0.clone().lerp(ms, ease(sm(0, 0.8, u))) : atD ? ms.clone() : st0.clone();
    const blown = k === "LOUDER" ? sm(W(203), W(203) + 6, f) * (1 - sm(W(204) + 6, BE("LOUDER"), f)) : 0; mp.add(fw.clone().multiplyScalar(0.6 * blown));
    const mry = k === "RAN" ? to(ms, hide) : k === "TRY" ? (u < 0.8 ? to(st0, ms) : to(ms, hd)) : atD ? to(ms, hd) : atH ? -0.4 : 0.2;
    if (k !== "NOBODY") show(max, { x: mp.x, z: mp.z, ry: mry, ph: f * 0.5, A: k === "RAN" ? 1.0 : k === "TRY" && u < 0.8 ? 0.6 : 0, arm: k === "RAN" ? 1.2 : 0.8, lean: k === "RAN" ? 0.25 : k === "YELL" ? 0.25 : -0.25 * blown,
      expr: k === "YELL" ? "shocked" : k === "NOTHING" || k === "LOUDER" ? "tired" : k === "RAN" ? "shocked" : k === "WAKEUP" || k === "NEVER" || k === "MORNING" ? "grin" : k === "TRY" ? "grumpy" : "happy",
      shR: k === "YELL" ? [-1.0, 0.5] : k === "WAKEUP" ? [-2.9, 0.2] : k === "WATER" && f < W(197) ? [-2.6, 0.2] : k === "WATER" ? [-1.4, 0.1] : k === "POTS" ? [-1.6 - 0.5 * Math.abs(Math.sin(f * 0.6)), 0.6] : k === "NEVER" ? [-1.35, -0.62] : undefined,
      shL: k === "YELL" ? [-1.0, -0.5] : k === "WAKEUP" ? [-2.9, -0.2] : k === "WATER" && f < W(197) ? [-2.6, -0.2] : k === "WATER" ? [-1.4, -0.1] : k === "POTS" ? [-1.6 - 0.5 * Math.abs(Math.sin(f * 0.6)), -0.6] : k === "NEVER" ? [-1.35, 0.62] : undefined,
      sit: sitIdea, y: sitIdea ? -0.12 : undefined, nod: k === "CHICKEN2" ? 0.35 : 0, turnHead: k === "IDEA" ? -0.3 : 0 });
    // Nugget
    if (k === "NOBODY") { /* nobody awake yet in frame */ }
    else if (k === "RAN") { const hp = atRig(max, 0.62, 1.25, 0.15); poseC(ch, f, { x: hp.x, y: hp.y - 0.5, z: hp.z, ry: mry, flap: f * 0.9 }); }
    else if (k === "WAKEUP") { const hp = atRig(max, 0, 3.75, 0.25); poseC(ch, f, { x: hp.x, y: hp.y - 0.4, z: hp.z, ry: mry, flap: f * 0.6, jaw: 0.4 }); burst(c, hp.clone().add(V3(0, 0.6, 0)), W(235), 1.2); }
    else if (sitIdea) poseC(ch, f, { x: mp.x + 1.0, y: 0, z: mp.z + 0.6, ry: -0.3, tilt: k === "CHICKEN2" ? 0.4 : undefined });
    else { const np = atD ? mp.clone().add(fw.clone().multiplyScalar(0.9)).add(sd.clone().multiplyScalar(0.7)) : mp.clone().add(V3(0.9, 0, 0.4)); poseC(ch, f, { x: np.x, y: walkY(np.x, np.z), z: np.z, ry: atD ? to(np, hd) : 0.4 }); }
    if (k === "YELL") for (let q = 0; q < 4; q++) { const a = ((f * 0.06 + q / 4) % 1); ring(c, atRig(max, 0, 2.15, 0.6 + a * 2.5), wdir(max.root), 0.3 + a * 0.8, "#FFFFFF", 0.6 * (1 - a)); }
    if (k === "WATER") { const thr = sm(W(196) - 2, W(197) + 4, f); X.bucket.visible = true; X.bucket.position.copy(atRig(max, 0, lerp(3.4, 2.0, thr), lerp(0.2, 0.8, thr))); X.bucket.rotation.set(thr * 2.2, max.root.rotation.y, 0);
      if (thr > 0.2) { const a = sm(W(196), W(198) + 6, f); for (let n = 0; n < 26; n++) { const s = random(`wv${n}`); const p = atRig(max, (s - 0.5) * 0.8, lerp(2.4, 0.9, a) + 0.4 * Math.sin(a * Math.PI) - s * 0.2, 0.9 + a * 0.9 + s * 0.4); glow(c, p, "#8FD3FF", 0.5 + s * 0.4, 0.8 * (1 - sm(0.8, 1, a))); } }
      if (f >= W(198)) for (let n = 0; n < 5; n++) glow(c, hd.clone().add(V3((random(`dr${n}`) - 0.5) * 0.8, 0.2 - ((f * 0.02 + n * 0.2) % 1) * 0.6, 0.2)), "#8FD3FF", 0.35, 0.8); }
    if (k === "POTS") { X.pots.forEach((p, q) => { p.visible = true; p.position.copy(atRig(max, q ? 0.5 - 0.18 * Math.abs(Math.sin(f * 0.6)) : -0.5 + 0.18 * Math.abs(Math.sin(f * 0.6)), 2.45, 0.75)); p.rotation.set(0, max.root.rotation.y, Math.PI / 2); p.scale.setScalar(0.75); });
      if (Math.abs(Math.sin(f * 0.6)) < 0.25) for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI * 2; star(c, atRig(max, Math.cos(a) * 0.8, 2.9 + Math.sin(a) * 0.8, 0.7), 0.35, 0.9, a); } }
    if (k === "MORNING") { const sp = V3(mp.x + 0.3, 3.4, mp.z); glow(c, sp, "#FFD23A", 1.4, 0.6 + 0.3 * Math.sin(f * 0.2)); for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI * 2 + f * 0.02; star(c, sp.clone().add(V3(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0)), 0.18, 0.8); } }
    // cameras
    const P = (b: THREE.Vector3, a: THREE.Vector3, y: number) => b.clone().add(a).setY(y);
    if (k === "NOBODY") cam = CL(C(-8, 3.2, 6.2, 2, 0.8, -1, 56), C(-7, 3.0, 6.0, 2.5, 0.8, -1, 56), ease(u));
    else if (k === "EXCEPT") cam = CL(C(st0.x + 0.2, 2.2, st0.z + 3.0, st0.x, 2.1, st0.z, 40), C(st0.x + 0.2, 2.2, st0.z + 2.5, st0.x, 2.1, st0.z, 40), ease(sm(0, 0.4, u)));
    else if (k === "NEVER") cam = CU(st0.x, st0.z, 3.8, 0.4, 44, 1.9);
    else if (k === "TRY") { const mid = st0.clone().lerp(ms, 0.5); cam = { p: P(mid, sd.clone().multiplyScalar(6.5), 2.2), l: mp.clone().setY(1.4), fov: 52 }; }
    else if (k === "YELL") cam = { p: P(m2, sd.clone().multiplyScalar(5.5), 2.2), l: m2.clone().setY(1.4), fov: 50 };
    else if (k === "NOTHING") cam = { p: P(hd, sd.clone().multiplyScalar(3.4).add(fw.clone().multiplyScalar(1.4)), 1.5), l: hd.clone(), fov: 44 };
    else if (k === "WATER") cam = { p: P(m2, sd.clone().multiplyScalar(6.0).add(fw.clone().multiplyScalar(-0.6)), 2.4), l: m2.clone().setY(1.3), fov: 52 };
    else if (k === "LOUDER") cam = { p: P(hd, sd.clone().multiplyScalar(4.4).add(fw.clone().multiplyScalar(1.6)), 1.7), l: m2.clone().setY(1.2), fov: 50 };
    else if (k === "POTS") cam = CL({ p: P(ms, fw.clone().multiplyScalar(-1.4).add(sd.clone().multiplyScalar(3.6)), 2.5), l: ms.clone().setY(2.3), fov: 46 }, { p: P(ms, fw.clone().multiplyScalar(-1.2).add(sd.clone().multiplyScalar(3.2)), 2.5), l: ms.clone().setY(2.3), fov: 46 }, ease(u));
    else if (k === "RAN") { const mid = ms.clone().lerp(hide, 0.5); cam = { p: P(mid, V3(-6.5, 0, 1.5), 1.8), l: mp.clone().setY(1.4), fov: 50 }; }
    else if (k === "WAKEUP") cam = C(mp.x + 0.6, 2.4, mp.z + 5.2, mp.x, 2.6, mp.z, 50);
    else if (k === "CHICKEN2") cam = C(mp.x + 1.2, 0.95, mp.z + 3.0, mp.x + 1.0, 0.75, mp.z + 0.6, 40);
    else if (k === "IDEA" || k === "MORNING") cam = v === 1 ? C(mp.x - 0.9, 1.6, mp.z + 3.9, mp.x + 0.4, 1.2, mp.z + 0.3, 42) : C(mp.x + 0.9, 1.55, mp.z + 4.4, mp.x + 0.5, 1.15, mp.z + 0.3, 42);
    else cam = CU(mp.x, mp.z, 3.4, 0.6, 42, 1.65); }
  else if (["TOWER", "ARM", "MIC", "HOLD", "SCREAM", "CROW", "HEARD"].includes(k)) {
    const fl = 1; const recoil = k === "HEARD" ? ease(sm(0, 0.5, u)) : k === "CROW" ? ease(sm(W(274), W(274) + 12, f)) * 0.6 : 0;
    const bx = ["MIC", "HOLD", "SCREAM", "CROW", "HEARD"].includes(k) ? lerp(-9, -14, recoil) : BX, bz = ["MIC", "HOLD", "SCREAM", "CROW", "HEARD"].includes(k) ? lerp(-20, -30, recoil) : BZ;
    if (k === "TOWER" || k === "ARM") poseB(bird, f, { x: BX, z: BZ, ry: 0.35, jaw: 0.45 + 0.3 * Math.sin(f * 0.25) });
    else poseB(bird, f, { x: bx, y: lerp(4.2, 7, recoil), z: bz, ry: 0.55, pitch: lerp(0.28, -0.2, recoil), flap: f * (k === "HEARD" ? 0.5 : 0.3), jaw: k === "HEARD" ? 0.2 : 0.75 });
    bird.eyes.forEach((e) => glow(c, wpos(e), k === "TOWER" || k === "ARM" ? "#FFE14D" : "#FF5A3A", 2.4, 0.8)); if (!(k === "TOWER" || k === "ARM")) bird.eyeM.color.set("#FF6A3A"); void fl;
    if (k === "TOWER") { const cl = ease(u); const y = lerp(7.6, 12.0, cl); show(max, { x: TOP.x, y: y - 1.0, z: -8.95 + 0.42, ry: Math.PI, expr: "grumpy", shR: [-2.8 + 0.4 * Math.sin(f * 0.5), 0.1], shL: [-2.8 - 0.4 * Math.sin(f * 0.5), -0.1] });
      max.hipL.rotation.set(0.5 * Math.sin(f * 0.5), 0, 0); max.hipR.rotation.set(-0.5 * Math.sin(f * 0.5), 0, 0); const hp = atRig(max, 0.62, 1.25, 0.1); poseC(ch, f, { x: hp.x, y: hp.y - 0.5, z: hp.z, ry: Math.PI }); }
    else { const holdM = ["HOLD", "SCREAM", "CROW", "HEARD"].includes(k), grab = k === "MIC" ? sm(W(258), W(259) + 4, f) : holdM ? 1 : 0;
      show(max, { x: TOP.x - 0.2, y: TOP.y, z: TOP.z, ry: 0, expr: k === "CROW" || k === "HEARD" ? "grin" : k === "ARM" ? "grumpy" : "shocked", shR: grab > 0 ? [-1.2, -0.25] : undefined, shL: holdM ? [-0.9, -0.1] : [-0.5, -0.2] });
      const np = holdM ? atRig(max, -0.55, 1.35, 0.55) : atRig(max, 0.62, 1.25, 0.15); const scr = k === "SCREAM" ? sm(0.2, 1, u) : 0, crow = k === "CROW" ? 1 : 0;
      poseC(ch, f, { x: np.x, y: np.y - 0.5, z: np.z, ry: holdM ? 0.5 : 0, jaw: crow ? 1 : k === "HEARD" ? 0.6 : 0, puff: scr, peck: crow ? -0.5 : scr ? -0.2 * scr : undefined, flap: crow || k === "HEARD" ? f * 1.2 : undefined, sc: 1 + 0.1 * crow });
      if (grab > 0) { const hp = holdM ? atRig(max, -0.1, 1.6, 1.0) : X.mic.position.clone().add(V3(0, 1.5, 0)).lerp(atRig(max, 0.62, 1.4, 0.5), grab); X.micHead.position.copy(hp); X.micHead.rotation.set(holdM ? -1.2 : -0.6 * grab, 0, holdM ? 0.9 : 0); }
      if (k === "CROW" || k === "HEARD") { const t0 = W(274); const o = wpos(ch.head).add(V3(0.2, 0.1, 0.2)); const spk = [V3(HALLX - 1.9, 12.4, HALLZ + 2.8), V3(HALLX + 1.9, 12.4, HALLZ + 2.8)];
        for (let q = 0; q < (k === "CROW" ? 8 : 4); q++) { const a = ((f - t0) * 0.035 + q / 8) % 1; if (f - t0 < q * 3) continue; ring(c, o, V3(0, 0, 1), 0.5 + a * 9, q % 2 ? "#FFE14D" : "#FFFFFF", (k === "CROW" ? 0.9 : 0.45) * (1 - a));
          if (q % 2 === 0) spk.forEach((s) => ring(c, s.clone().add(V3(0, 0, 0.6 + a * 4)), V3(0, 0, 1), 1 + a * 12, "#FFD23A", 0.45 * (1 - a))); }
        ring(c, wpos(bird.head), V3(0, 0, 1), 3 + ((f * 0.05) % 1) * 6, "#FFE14D", 0.5);
        for (let q = 0; q < 10; q++) { const a = ((f * 0.03 + q / 10) % 1); bit(c, wpos(bird.head).add(V3((random(`bf${q}`) - 0.5) * 8 * a, 2 * a - 6 * a * a, -6 * a)), f * 0.1 + q, "#6B4A8A", 3); }
        shake = k === "CROW" ? 0.22 * (1 - sm(t0 + 6, t0 + 26, f)) + 0.05 : 0.06 * (1 - u); }
      if (k === "SCREAM") shake = 0.03 * scr; }
    if (k === "TOWER") cam = CL(C(TOP.x + 5.5, 7.5, 0.5, TOP.x, 10.4, -8.9, 50), C(TOP.x + 5.0, 9.0, 0.0, TOP.x, 12.0, -8.9, 50), ease(u));
    else if (k === "ARM") cam = CL(C(TOP.x + 2.6, TOP.y + 1.4, TOP.z + 4.6, TOP.x - 2, TOP.y + 2.2, TOP.z - 8), C(TOP.x + 2.4, TOP.y + 1.5, TOP.z + 4.0, TOP.x - 2, TOP.y + 2.4, TOP.z - 8), ease(u));
    else if (k === "MIC") cam = C(TOP.x + 1.8, TOP.y + 2.0, TOP.z + 3.4, TOP.x + 0.2, TOP.y + 1.5, TOP.z, 46);
    else if (k === "HOLD") { const h = wpos(ch.head); cam = CL(C(h.x + 1.2, h.y + 0.4, h.z + 3.2, h.x + 0.4, h.y - 0.1, h.z, 44), C(h.x + 1.0, h.y + 0.4, h.z + 2.8, h.x + 0.4, h.y - 0.1, h.z, 44), ease(u)); }
    else if (k === "SCREAM") { const h = wpos(ch.head); cam = CL(C(h.x + 0.5, h.y + 0.2, h.z + 2.6, h.x, h.y - 0.2, h.z, 44), C(h.x + 0.35, h.y + 0.15, h.z + 1.9, h.x, h.y - 0.1, h.z, 40), ease(u)); }
    else if (k === "CROW") cam = CL(C(TOP.x + 0.9, TOP.y + 1.2, TOP.z + 3.6, TOP.x - 0.6, TOP.y + 1.0, TOP.z + 0.5, 50), C(TOP.x + 2.2, TOP.y + 1.2, TOP.z + 6.5, TOP.x - 1.5, TOP.y + 1.5, TOP.z - 3, 60), ease(sm(0, 0.8, u)));
    else cam = CL(C(8, 2.0, 6.2, -6, 12, -14, 62), C(7, 2.2, 6.0, -6, 13, -16, 62), ease(u)); }
  else if (["WAKE", "ALL", "ANGRY", "GONE"].includes(k)) {
    const wk = k === "WAKE" ? sm(W(282), W(283) + 4, f) : 1; const away = k === "GONE" ? ease(u) : 0;
    poseB(bird, f, { x: lerp(-14, -40, away), y: lerp(7, 60, away), z: lerp(-30, -140, away), ry: lerp(0.55, Math.PI + 0.3, sm(0, 0.3, away)), pitch: -0.3 * away, flap: f * 0.55, jaw: 0.3 });
    const list: [number, number, number, number, number][] = [[0, D0S.x, D0S.z, D0S.ry, 0], [1, FX, FZ, 0.3, 0.3], ...SLP.map((s) => [s[0], s[1], s[2], s[3], 0] as [number, number, number, number, number])];
    const bhA = wpos(bird.head); list.forEach(([i, x, z, ry, y], q) => { const ang = k === "ANGRY" || k === "GONE"; poseD(D[i], f, { x, y, z, ry: ang ? Math.atan2(bhA.x - x, bhA.z - z) : ry, sleep: 1 - wk, lie: 1 - wk, look: ang ? -0.6 : k === "ALL" ? -0.2 : 0, jaw: ang ? 0.9 : k === "ALL" ? 0.4 : 0 });
      if (wk < 0.5) snore(c, D[i], q); if (ang) fire(c, D[i], 6, 1.0, 12, k === "GONE" ? 1 - sm(0.6, 1, u) : sm(0, 0.15, u)); });
    const hdw = wpos(D[0].head), fww = V3(Math.sin(D0S.ry), 0, Math.cos(D0S.ry)); if (k === "WAKE") { const cp = hdw.clone().add(fww.clone().multiplyScalar(4.6)).add(V3(fww.z * -1.6, 0, fww.x * 1.6)).setY(1.7); cam = CL({ p: cp, l: hdw.clone(), fov: 48 }, { p: cp.clone().add(fww.clone().multiplyScalar(-0.4)), l: hdw.clone().add(V3(0, 0.6, 0)), fov: 48 }, ease(u)); }
    else if (k === "ALL") cam = C(-2, 7, 6.2, 2, 0.5, -2, 64);
    else if (k === "ANGRY") cam = CL(C(26, 3.4, 5.2, -6, 7, -22, 54), C(25, 3.6, 5.0, -6, 7.5, -22, 52), ease(u));
    else cam = CL(C(25, 3.6, 5.0, -8, 9, -26, 54), C(25, 3.2, 5.0, -24, 30, -90, 56), ease(u)); }
  // ---------------- morning: Nugget's job
  else if (["NOW", "LAUGHS", "ASK", "WRITE", "END"].includes(k)) { env = DAWN;
    if (k === "NOW") { const cr = sm(W(298), W(298) + 6, f); poseC(ch, f, { x: TOP.x, y: TOP.y, z: TOP.z + 0.3, ry: 0, jaw: 0.6 + 0.4 * Math.sin(f * 0.5) * cr, flap: f * 1.0, peck: -0.4 });
      const o = V3(TOP.x, TOP.y + 1.2, TOP.z + 0.8); for (let q = 0; q < 5; q++) { const a = ((f * 0.03 + q / 5) % 1); ring(c, o, V3(0, 0, 1), 0.6 + a * 8, "#FFE14D", 0.7 * (1 - a) * cr); }
      [5, 6, 7].forEach((i, q) => { poseD(D[i], f, { x: -12 + q * 10, y: 0, z: -1 + (q % 2) * 2.4, ry: 0.4 * (q - 1), look: -0.5, sleep: 1 - sm(W(299), W(300) + 6, f), jaw: 0.3 }); });
      cam = v === 1 ? C(TOP.x + 1.6, TOP.y + 1.4, TOP.z + 3.6, TOP.x, TOP.y + 0.8, TOP.z + 0.3, 44) : CL(C(6, 1.8, 6.2, -5, 12.5, -10, 58), C(5.5, 1.9, 6.0, -5, 13, -10, 58), ease(u)); }
    else { const mx = 2, mz = 2.4; show(max, { x: mx, z: mz, ry: 0, expr: "grin", shR: k === "WRITE" ? [-0.3, 0.6] : k === "LAUGHS" ? [-2.6, 0.3] : undefined });
      const np = atRig(max, 0.62, 2.1, -0.05); poseC(ch, f, { x: np.x, y: np.y - 0.32, z: np.z, ry: 0.2, jaw: k === "END" ? 0.5 : 0 });
      if (k === "LAUGHS") { [["mailman", 0, -2.8], ["granny", 1, 3.6], ["baker", 5, -5.4], ["mayor", 6, 6]].forEach(([n, i, dx], q) => { const x = mx + (dx as number), z = -1.2 - (q % 2) * 1.2;
          poseD(D[i as number], f, { x: x + (q % 2 ? 1.6 : -1.6), z: z - 2.6, ry: 0.2 * (q % 2 ? -1 : 1), look: 0.1 }); show(R[n as string], { x, z, ry: -0.15 * (dx as number) / 4, expr: "grin", shR: [-2.7, 0.25] }); }); }
      const ex = (d: number, y = 2.2, dx = 0) => C(mx + dx, y + 0.1, mz + d, mx + 0.25, 2.25, mz, 42);
      cam = k === "LAUGHS" ? CL(C(mx - 1, 3.2, 10.5, mx, 1.9, -1), C(mx - 0.6, 3.0, 9.8, mx, 1.9, -1), ease(u)) : k === "END" ? CL(ex(3.4), C(mx + 5, 8, 6.4, mx - 4, 6, -10, 58), ease(sm(0.1, 1, u))) : ex(k === "ASK" ? 3.8 : 3.4, 2.3, 0.2); } }
  // variant cameras
  if (v === 1 && !["WALK", "IDEA", "MORNING"].includes(k)) { const d = cam.p.clone().sub(cam.l); cam = { p: cam.l.clone().add(d.multiplyScalar(0.72)), l: cam.l.clone(), fov: cam.fov - 2 }; }
  else if (v === 2) { const d = cam.p.clone().sub(cam.l); d.applyAxisAngle(V3(0, 1, 0), 0.2); cam = { p: cam.l.clone().add(d.multiplyScalar(0.92)), l: cam.l.clone(), fov: cam.fov }; cam.p.y += 0.15; }
  return { cam, env, shake };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const inS = (x: number) => (x > 15 && x < 33) || (x > -14 && x < 4) || (x > 42 && x < 52) || (x > 61 && x < 72);
    const world = buildWorld((side, x) => side < 0 && inS(x));
    world.children.forEach((o) => { const p = o.position; if (p.z < -5.8 && inS(p.x)) o.visible = false; if (Math.abs(p.x - 4.25) < 0.4 && Math.abs(p.z + 4.2) < 0.2) o.visible = false;
      if (Math.abs(Math.abs(p.z) - 5.3) < 0.05 && (Math.abs(p.x - 24) < 1 || Math.abs(p.x + 8) < 1 || Math.abs(p.x - 8) < 1)) o.visible = false; if (Math.abs(p.x - 10) < 0.4 && Math.abs(p.z - 3.4) < 0.3) o.visible = false;
      if (p.z > 5.8 && p.z < 7.5 && Math.abs(p.x - TRX) < 3) o.visible = false; });
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; });
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 180; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, light, rim, hemi };
  }, []);
  const { root, X, R, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; });
  X.D.forEach((d) => (d.root.visible = false)); X.bird.root.visible = false; X.chick.root.visible = false;
  [X.fxA, X.fxN, X.stars, X.notes, X.zz].forEach((a) => a.forEach((s) => (s.visible = false))); X.rings.forEach((m) => (m.visible = false)); X.bits.forEach((m) => (m.visible = false));
  const ctx: Ctx = { R, X, f, a: { i: 0 }, n: { i: 0 }, s: { i: 0 }, o: { i: 0 }, zi: { i: 0 }, ri: { i: 0 }, bi: { i: 0 } };
  const st = stage(ctx); const { cam, env } = st;
  if (st.shake > 0) { const s = st.shake; const o = V3(Math.sin(f * 2.7) * s, Math.sin(f * 3.3 + 1) * s, Math.sin(f * 2.1 + 2) * s * 0.5); cam.p.add(o); cam.l.add(o.multiplyScalar(0.5)); }
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 700; cm.updateProjectionMatrix();
  X.sky.visible = !!env.night; X.moon.visible = !!env.night; if (env.night) { X.moon.position.copy(cam.p).add(V3(60, 150, -320)); X.moon.lookAt(cam.p); X.sky.position.copy(cam.p); }
  gl.toneMappingExposure = env.exp; (scene as any).environmentIntensity = env.night ? 0.12 : 0.3;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.intensity = env.night ? 1.4 : 1.0; rim.color.set(env.night ? "#B8C4FF" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={env.night ? 0.18 : 0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["dragon", "dragons", "mailman", "blue", "grandma", "flies", "supermarket", "baker", "baby", "golden", "egg", "boom", "max", "nugget", "chicken", "chickens", "bird", "giant", "sang", "tower", "microphone",
  "morning", "woke", "once", "tenth", "birthday", "wake", "fire", "town", "hall", "everybody", "me", "loudest", "heard", "mayor's", "screamed", "back"]);
const REDW = new Set(["can't", "laughed", "asleep", "crashed", "fountain", "nobody", "nothing", "louder", "ran", "angry", "forever", "small", "never", "alone", "yelled", "snored", "white", "doesn't", "without"]);
const LOWK = ["BUTME", "MAX", "NUGGET", "NEWD", "EXCEPT", "NEVER", "IDEA", "MORNING", "CHICKEN2", "HOLD", "SCREAM", "ASK", "WRITE", "SMALL", "TINY", "NOFIRE", "FIRE"];
const capTop = (k: string) => (LOWK.includes(k) ? 1560 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : DRAGON_T, cutN = [...BCUTS, DRAGON_T].find((c) => c > s) ?? DRAGON_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const crow = c0.startsWith("cock"); const col = crow ? "#FFD23A" : REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc * (crow ? 1.1 : 1)}) rotate(${crow ? -3 : 0}deg)` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: crow ? 86 : txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 84, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>A DRAGON<br />OR NUGGET?</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#D4FF3A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#D4FF3A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };

export const DragonEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = f >= B0("NIGHT") && f < B0("NOW") && k !== "BAKER";
  const filt = night ? NIGHT.filt : DAY.filt;
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 46, near: 0.05, far: 700 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(8,4,16,${night ? 0.4 : 0.25}) 100%)` }} />
    {cover ? null : ([["10TH BIRTHDAY", W(42), W(50) - 3], ["MAX · 10TH BIRTHDAY", W(69), W(78) - 3], ["2 YEARS", W(103), W(113) - 3], ["THAT NIGHT", W(113), W(126) - 3], ["TRY 1", W(189), W(193) - 3, true], ["TRY 2", W(193), W(205) - 3, true],
      ["TRY 3", W(205), W(211) - 3, true], ["EVERY MORNING", W(296), W(304) - 3]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    {cover ? null : <><Ask f={f} a={W(307)} b={DRAGON_T} /><DownArrow f={f} a={W(315)} b={END0 + 20} /></>}
    {flash(B0("BOOM") + 2, "#FFE9A0", 10, 0.6)}{flash(W(274), "#FFF6C0", 12, 0.7)}{flash(B0("CHICK") + 2, "#FFFFFF", 6, 0.35)}{flash(W(280), "#FFFFFF", 6, 0.25)}{flash(W(284), "#FFFFFF", 6, 0.25)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cover ? <div style={{ position: "absolute", top: 1330, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 100, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>EVERYONE HAS<br />A DRAGON…<br />EXCEPT ME</span></div> : null}
    {cut && !cover ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const DragonCover: React.FC = () => <DragonEp still={2962} cover />;
