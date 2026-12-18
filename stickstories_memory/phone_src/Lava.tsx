import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, rb, part, tree, makeRig, pose, buildWorld, useFredoka, GU, ease, LOOK } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./LavaWords";

// "The floor is lava." — own blocky world, own props, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const LAVA_T = END0 + 36;
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const BEATS: [string, number][] = [["OPEN", 0], ["REAL", 7], ["NOON", 9], ["SIREN", 14], ["SIXTY", 18], ["KNOWS", 27], ["BAKER", 32], ["MAIL", 38], ["GRANNY", 44], ["NINETY", 49],
  ["MAX", 55], ["BEST", 59], ["NEVER", 65], ["BUT", 73], ["CHAIR", 80], ["TODAY", 85], ["STREET", 90], ["SIREN2", 98], ["JUMPED", 102], ["COULDNT", 104], ["CRACKS", 106], ["CAME", 114],
  ["ROLL", 119], ["FASTER", 123], ["BAKERY", 126], ["FOUNTAIN", 129], ["BEHIND", 136], ["SMOKE", 142], ["BUMP", 147], ["BUS", 153], ["FORTY", 160], ["SCREAM", 165], ["STROLLER", 169],
  ["TOWARD", 177], ["MOM", 181], ["LAUGH", 189], ["NOBODY", 198], ["EXCEPT", 202], ["CRUTCH", 205], ["LEAN", 209], ["TEN", 217], ["HOOK", 220], ["TOUCH", 224], ["PULL", 231], ["NOSE", 238],
  ["THREE", 243], ["STOP", 246], ["COOL", 249], ["TOWN", 255], ["NOW", 264], ["GRANDMA", 274], ["KNOW", 285], ["ASK", 290], ["WRITE", 300], ["END", 302]];
const NOSPLIT = ["REAL", "BUMP", "BUS", "HOOK", "TEN", "THREE", "STOP", "END", "COULDNT", "SIREN2", "JUMPED"];
type Sh = { k: string; s: number; e: number; v: number; bs: number; be: number };
const SH: Sh[] = (() => { const out: Sh[] = []; BEATS.forEach(([k, wi], i) => { const bs = i === 0 ? 0 : W(wi) - 3, be = i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : LAVA_T;
  const cuts = [bs]; if (!NOSPLIT.includes(k)) { let last = bs; for (let j = wi + 1; j < MW.length; j++) { const c = W(j) - 3; if (c >= be - 22) break; if (c - last >= 30 && c > bs + 28) { cuts.push(c); last = c; } } }
  cuts.forEach((s, q) => out.push({ k, s, e: q + 1 < cuts.length ? cuts[q + 1] : be, v: q % 3, bs, be })); }); return out; })();
const BCUTS = BEATS.map(([, wi], i) => (i === 0 ? 0 : W(wi) - 3)).filter((x) => x > 0);
const CUTS = SH.map((x) => x.s).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i];
  return { k: h.k, v: h.v, t: f - h.bs, u: Math.min(1, (f - h.bs) / Math.max(1, h.be - h.bs)), st: f - h.s }; };
const B0 = (k: string) => SH.find((x) => x.k === k)!.bs;
const BE = (k: string) => SH.filter((x) => x.k === k).slice(-1)[0].be;
const UB = (f: number, a: string, b: string) => Math.max(0, Math.min(1, (f - B0(a)) / Math.max(1, BE(b) - B0(a))));
export const LAVA_SHOTS = SH.length;

// ---------------------------------------------------------------- places
const RB = 230, GR = 262; // bakery room, granny's living room (far away)
const HZ = 170, HY = 7, SL = 0.1; // the hill street: own group, tilted (down toward +x)
const MAXS = -45, BUSX = 40, BMX = BUSX - 9.5, BUSZ = 1.6, ROOF = 2.55, GAP0 = BUSX + 2.5, GAP1 = BUSX + 9; // gap in the right sidewalk = lava pool
const SIRX = 2.2, SIRZ = -5.6; // siren pole on the main street
const HOLD_R: [number, number] = [-3.1, 0.0], HOLD_L: [number, number] = [-2.5, -0.35]; // beside a lamp post (pole at local x +0.62), right hand on the pole under the lamp head
const CARS: [number, number, string][] = [[-9, -1.6, "#E63946"], [-3, -1.4, "#2F7DE1"], [3.2, -1.7, "#FFC93C"], [9.5, -1.5, "#3FB27F"], [-15, 1.6, "#8E5BD6"], [15, 1.5, "#F28C28"]];

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const STAR = tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); });
const SMOKE = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(90,90,96,0.9)"); gr.addColorStop(0.6, "rgba(90,90,96,0.4)"); gr.addColorStop(1, "rgba(90,90,96,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const lavaTex = () => { const t = tex(256, 256, (g) => { g.fillStyle = "#B3240E"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 70; k++) { const x = random(`lx${k}`) * 256, y = random(`ly${k}`) * 256, r = 10 + random(`lr${k}`) * 34; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) {
    const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, k % 3 ? "rgba(255,214,70,0.95)" : "rgba(255,248,180,1)"); gr.addColorStop(0.5, "rgba(255,120,20,0.8)"); gr.addColorStop(1, "rgba(255,80,10,0)"); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  g.strokeStyle = "rgba(70,10,5,0.55)"; g.lineWidth = 3; for (let k = 0; k < 22; k++) { g.beginPath(); let x = random(`cx${k}`) * 256, y = random(`cy${k}`) * 256; g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (random(`cq${k}${q}`) - 0.5) * 60; y += (random(`cw${k}${q}`) - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const SIGNC: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGNC[t + bg + fg + w + h + fs] ?? (SIGNC[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const skyTexC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => skyTexC[top + hor] ?? (skyTexC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const spr = (p: THREE.Object3D, map: THREE.Texture, n: number, add = false) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; p.add(s); return s; });

// ---------------------------------------------------------------- props
type Wheel = { g: THREE.Group };
const wheel = (p: THREE.Object3D, r: number, x: number, y: number, z: number, col = "#2A2A30", tube = 0.06) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const t = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 28), M(col, 0.5)); t.rotation.y = Math.PI / 2; t.castShadow = true; g.add(t);
  [0, 1, 2].forEach((q) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, r * 2, 0.03), M("#B8BEC8", 0.3)); s.rotation.x = (q / 3) * Math.PI; g.add(s); }); return { g }; };
type Chair = { g: THREE.Group; wheels: Wheel[] };
const makeChair = (p: THREE.Object3D): Chair => { const g = new THREE.Group(); p.add(g); const fr = "#3A3F4B";
  box(g, 0.9, 0.1, 0.8, 0, 0.78, 0, "#2E6BD6"); box(g, 0.9, 0.85, 0.1, 0, 1.2, -0.42, "#2E6BD6"); [-0.47, 0.47].forEach((x) => { box(g, 0.05, 0.05, 0.9, x, 0.82, 0, fr); box(g, 0.05, 1.0, 0.05, x, 1.1, -0.45, fr); box(g, 0.05, 0.05, 0.35, x, 1.45, -0.6, fr); box(g, 0.05, 0.6, 0.05, x, 0.5, 0.42, fr); });
  box(g, 0.8, 0.05, 0.3, 0, 0.22, 0.62, fr);
  const wheels = [wheel(g, 0.56, -0.55, 0.58, -0.08, "#22252C", 0.07), wheel(g, 0.56, 0.55, 0.58, -0.08, "#22252C", 0.07), wheel(g, 0.15, -0.38, 0.15, 0.5), wheel(g, 0.15, 0.38, 0.15, 0.5)]; g.visible = false; return { g, wheels }; };
type Stroller = { g: THREE.Group; wheels: Wheel[] };
const makeStroller = (p: THREE.Object3D): Stroller => { const g = new THREE.Group(); p.add(g);
  part(g, rb(0.8, 0.66, 1.0, 0.12), M("#FF7EB6", 0.6), 0, 0.83, 0); const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.82, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: "#E0509A", roughness: 0.6, side: THREE.DoubleSide }));
  hood.rotation.set(0, 0, Math.PI / 2); hood.position.set(0, 1.16, -0.32); hood.rotation.order = "ZYX"; g.add(hood);
  [-0.38, 0.38].forEach((x) => { box(g, 0.04, 0.04, 0.9, x, 0.42, 0, "#C8CCD4"); box(g, 0.04, 0.85, 0.04, x, 1.03, -0.62, "#C8CCD4"); }); box(g, 0.84, 0.06, 0.06, 0, 1.45, -0.66, "#2A2A30");
  const wheels = [wheel(g, 0.2, -0.4, 0.2, 0.35), wheel(g, 0.2, 0.4, 0.2, 0.35), wheel(g, 0.2, -0.4, 0.2, -0.35), wheel(g, 0.2, 0.4, 0.2, -0.35)]; g.visible = false; return { g, wheels }; };
const makeCar = (p: THREE.Object3D, col: string) => { const g = new THREE.Group(); p.add(g); part(g, rb(2.0, 0.8, 4.0, 0.2), M(col, 0.35), 0, 0.75, 0); part(g, rb(1.8, 0.7, 2.2, 0.2), M(col, 0.35), 0, 1.45, -0.2);
  [[0.91, 1.45, -0.2, 0.02, 0.5, 1.9], [-0.91, 1.45, -0.2, 0.02, 0.5, 1.9]].forEach(([x, y, z, w, h, d]) => box(g, w, h, d, x, y, z, M("#9EDCFF", 0.2), false)); box(g, 1.6, 0.5, 0.02, 0, 1.45, 0.91, M("#9EDCFF", 0.2), false);
  [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), M("#22252C", 0.6)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.38, z); g.add(w); }); return g; };

// ---------------------------------------------------------------- sets
type Sets = { root: THREE.Group; H: THREE.Group; lavaM: THREE.Mesh; lavaH: THREE.Mesh; lavaTM: THREE.Texture; lavaTH: THREE.Texture; lavaR: THREE.Mesh[]; cracks: THREE.MeshBasicMaterial; cracksM: THREE.MeshBasicMaterial;
  chair: Chair; stroller: Stroller; crutch: THREE.Group; cast: THREE.Mesh; toy: THREE.Group; beacon: THREE.Group[]; beamM: THREE.MeshBasicMaterial; chand: THREE.Group; counterTop: number;
  fountainL: THREE.Mesh; fxA: THREE.Sprite[]; fxN: THREE.Sprite[]; stars: THREE.Sprite[]; rings: THREE.Mesh[]; bubbles: THREE.Mesh[] };
const room = (R: THREE.Group, rx: number, wall: string, floor: string) => { box(R, 14, 0.1, 12, rx, 0.05, 0, floor, false); box(R, 14, 8, 0.2, rx, 4, -4.1, wall, false);
  box(R, 0.2, 8, 12, rx - 7, 4, 0, wall, false); box(R, 0.2, 8, 12, rx + 7, 4, 0, wall, false); box(R, 14, 0.3, 0.25, rx, 0.15, -3.95, "#FFFFFF", false); box(R, 14, 0.2, 12, rx, 8, 0, "#FFFFFF", false); };
const sirenPole = (p: THREE.Object3D, x: number, z: number, h = 4.6) => { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); box(g, 0.2, h, 0.2, 0, h / 2, 0, "#3A3F4B");
  box(g, 1.3, 1.3, 0.12, 0, h - 1.1, 0.2, "#FFFFFF"); plane(g, 1.1, 1.1, 0, h - 1.1, 0.27, new THREE.MeshBasicMaterial({ map: signTex("12:00", "#14141C", "#FF4D4D", 256, 256, 92) }));
  [-1, 1].forEach((s) => { const hn = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.1, 0.8, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#9AA3AE", roughness: 0.4, side: THREE.DoubleSide })); hn.rotation.set(Math.PI / 2 - 0.2, 0, s * 0.6); hn.position.set(s * 0.45, h + 0.2, 0.2); g.add(hn); });
  const b = new THREE.Group(); b.position.set(0, h + 0.75, 0); g.add(b); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FF2A2A", transparent: true, opacity: 0.9 })); b.add(dome);
  box(b, 0.5, 0.12, 0.5, 0, -0.04, 0, "#2A2A30"); return b; };
const buildSets = (): Sets => {
  const R = new THREE.Group();
  // ---- lava for the main street + rooms
  const lavaTM = lavaTex(); lavaTM.repeat.set(36, 5); const lavaM = new THREE.Mesh(new THREE.PlaneGeometry(260, 36), new THREE.MeshBasicMaterial({ map: lavaTM, color: "#FFFFFF", transparent: true, depthWrite: false })); lavaM.rotation.x = -Math.PI / 2; R.add(lavaM);
  const lavaTR = lavaTex(); lavaTR.repeat.set(3, 2.5); const lavaR = [RB, GR].map((x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(13.8, 11.8), new THREE.MeshBasicMaterial({ map: lavaTR })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.1, 0); R.add(m); return m; });
  const cracksM = new THREE.MeshBasicMaterial({ color: "#2A1A14" });
  const beacon = [sirenPole(R, SIRX, SIRZ)];
  CARS.forEach(([x, z, col]) => { const c = makeCar(R, col); c.position.set(x, 0, z); c.rotation.y = random(`cr${x}`) * 0.2 - 0.1; });
  // ---- bakery
  room(R, RB, "#F6E3C4", "#B98A5A"); plane(R, 3.6, 0.9, RB, 5.4, -3.98, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#B23A48", "#FFF3D6", 512, 128, 84) }));
  box(R, 5.2, 1.2, 1.4, RB, 0.6, -1.2, "#8B5E3C"); box(R, 5.3, 0.12, 1.5, RB, 1.24, -1.2, "#E8E1D6"); const counterTop = 1.3;
  [1.6, 2.8, 4.0].forEach((y) => { box(R, 4.0, 0.1, 0.8, RB + 4.2, y, -3.6, "#8B5E3C"); for (let q = -1; q <= 1; q++) part(R, rb(0.9, 0.45, 0.5, 0.2), M("#D9923F", 0.7), RB + 4.2 + q * 1.15, y + 0.28, -3.55); });
  [-1.6, 1.6].forEach((x) => part(R, rb(0.7, 0.4, 0.45, 0.15), M("#E8B46A", 0.7), RB + x, 1.5, -1.3));
  // ---- granny's living room with a chandelier
  room(R, GR, "#E8D6F2", "#9C7BB0"); box(R, 3.6, 2.4, 0.1, GR - 2.5, 4.2, -3.98, "#FFFFFF", false); box(R, 3.3, 2.1, 0.12, GR - 2.5, 4.2, -3.95, "#F2B8C6", false);
  part(R, rb(3.6, 1.0, 1.4, 0.3), M("#7A4FA0", 0.7), GR + 3.2, 0.7, -3.1); part(R, rb(3.6, 1.2, 0.4, 0.2), M("#7A4FA0", 0.7), GR + 3.2, 1.5, -3.7);
  const chand = new THREE.Group(); chand.position.set(GR, 7.9, -0.5); R.add(chand); box(chand, 0.06, 1.6, 0.06, 0, -0.8, 0, "#C9A227");
  { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 8, 32), new THREE.MeshStandardMaterial({ color: "#E8C547", metalness: 0.8, roughness: 0.3 })); rg.rotation.x = Math.PI / 2; rg.position.y = -1.7; chand.add(rg);
    for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; box(chand, 0.08, 0.3, 0.08, Math.cos(a) * 0.78, -1.5, Math.sin(a) * 0.78, "#FFF8E6", false); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: "#FFD966" })); fl.position.set(Math.cos(a) * 0.78, -1.3, Math.sin(a) * 0.78); chand.add(fl); }
    for (let q = 0; q < 6; q++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), new THREE.MeshStandardMaterial({ color: "#DFF4FF", metalness: 0.2, roughness: 0.05 })); const a = (q / 6) * Math.PI * 2 + 0.3; c.position.set(Math.cos(a) * 0.5, -2.0, Math.sin(a) * 0.5); chand.add(c); } }
  // ---- the hill street (own group, tilted)
  const H = new THREE.Group(); H.position.set(0, HY, HZ); H.rotation.z = -SL; R.add(H);
  box(H, 300, 40, 160, 0, -20.02, 0, "#5DB04E", false); box(H, 300, 0.04, 6, 0, 0.02, 0, "#4A4E57", false); for (let x = -140; x < 140; x += 4) box(H, 1.8, 0.05, 0.22, x, 0.05, 0, "#F6F1DE", false);
  [-1, 1].forEach((s) => { const segs: [number, number][] = s > 0 ? [[-150, GAP0], [GAP1, 150]] : [[-150, 150]];
    segs.forEach(([a, b]) => { box(H, b - a, 0.22, 2.5, (a + b) / 2, 0.11, s * 4.25, "#D9D4C8", false); box(H, b - a, 0.26, 0.2, (a + b) / 2, 0.13, s * 3.0, "#BDB6A6", false); }); });
  const cracks = new THREE.MeshBasicMaterial({ color: "#2A1A14" });
  for (let k = 0; k < 26; k++) { const x = MAXS - 14 + k * 1.3 + random(`kx${k}`) * 1.0, z = (random(`kz${k}`) - 0.5) * 5.4, l = 0.8 + random(`kl${k}`) * 1.6; const m = box(H, l, 0.05, 0.14, x, 0.06, z, cracks, false); m.rotation.y = (random(`ka${k}`) - 0.5) * 2.4; }
  for (let k = 0; k < 18; k++) { const x = -6 + k * 1.4 + random(`mx${k}`), z = (random(`mz${k}`) - 0.5) * 5.4; const m = box(R, 0.8 + random(`ml${k}`) * 1.4, 0.05, 0.14, x, 0.06, z, cracksM, false); m.rotation.y = (random(`ma${k}`) - 0.5) * 2.4; }
  const HC = ["#F4A6A6", "#9FD3F5", "#F7D58B", "#B5E3A1", "#D7B8F0", "#F9C59B", "#A8E0D8"], RC = ["#B23A48", "#4F6D9A", "#2E6B3A", "#7A4A2C", "#8D5A97"];
  for (const s of [-1, 1]) for (let i = -12; i <= 12; i++) { const x = i * 9.5 + (s > 0 ? 4 : 0), r = (k: string) => random(`hh${s}${i}${k}`);
    if (s < 0 && (Math.abs(x - -19) < 4 || Math.abs(x - 0) < 4)) continue; if (s > 0 && x > 14 && x < 66) continue; const w = 6 + r("w") * 1.6, h = 3.8 + r("h") * 2.4, g = new THREE.Group(); g.position.set(x, 0, s * 10.2); g.rotation.y = s > 0 ? Math.PI : 0; H.add(g);
    box(g, w, h, 5.5, 0, h / 2, 0, HC[Math.floor(r("c") * HC.length)]); const rf = new THREE.Mesh(prism(w + 0.7, 1.8, 6.2), M(RC[Math.floor(r("r") * RC.length)])); rf.position.set(0, h, 0); rf.castShadow = true; g.add(rf);
    box(g, 1.1, 2.0, 0.12, -w * 0.22, 1.0, 2.78, "#7A4A2C"); box(g, 1.3, 1.1, 0.1, w * 0.22, 2.0, 2.78, "#FFFFFF", false); box(g, 1.1, 0.9, 0.12, w * 0.22, 2.0, 2.8, M("#9EDCFF", 0.25), false);
    if (r("t") > 0.4) tree(H, x + 4.8, s * 7.2, `ht${s}${i}`, 0.85); }
  for (let x = -144; x <= 144; x += 16) [1, -1].forEach((s) => { const lx = x + (s > 0 ? 8 : 0); if (s > 0 && lx > GAP0 - 2 && lx < GAP1 + 2) return; box(H, 0.16, 3.8, 0.16, lx, 1.9, s * 5.3, "#3A3F4B"); box(H, 0.5, 0.3, 0.5, lx, 3.85, s * 5.3, "#FFF2B3", false); });
  // bakery storefront + boiling fountain + bump + bus + hill siren
  { const g = new THREE.Group(); g.position.set(-19, 0, -10.2); H.add(g); box(g, 7.5, 4.8, 5.5, 0, 2.4, 0, "#F6E3C4"); box(g, 7.9, 0.5, 6, 0, 4.9, 0, "#B23A48");
    plane(g, 5.2, 1.0, 0, 4.0, 2.78, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#B23A48", "#FFF3D6", 512, 100, 76) })); box(g, 5, 2.0, 0.1, 0, 1.6, 2.76, M("#9EDCFF", 0.2), false);
    for (let q = -2; q <= 2; q++) box(g, 1.2, 0.15, 0.7, q * 1.4, 3.2, 3.1, q % 2 ? "#E63946" : "#FFFFFF", false); }
  const st = M("#B8B2A6", 0.8); { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 0.7, 28), st); b.position.set(0, 0.35, -7.6); b.castShadow = true; H.add(b); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 12), st); p.position.set(0, 1.0, -7.6); H.add(p); }
  const fountainL = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.08, 28), new THREE.MeshBasicMaterial({ color: "#5FB4E8" })); fountainL.position.set(0, 0.66, -7.6); H.add(fountainL);
  box(H, 0.9, 0.22, 6, BMX, 0.11, 0, "#F2C230"); for (let q = -2; q <= 2; q++) box(H, 0.92, 0.23, 0.5, BMX, 0.12, q * 1.2, "#22252C", false);
  { const g = new THREE.Group(); g.position.set(BUSX, 0, BUSZ); H.add(g); part(g, rb(9, 2.0, 2.6, 0.25), M("#FFC93C", 0.4), 0, 1.5, 0); box(g, 9.02, 0.25, 2.62, 0, 1.0, 0, "#22252C");
    [-1, 1].forEach((s) => { for (let q = -3; q <= 3; q++) box(g, 1.0, 0.8, 0.04, q * 1.2, 1.95, s * 1.31, M("#2B4C7E", 0.2), false); }); box(g, 0.04, 0.9, 2.2, 4.51, 1.9, 0, M("#2B4C7E", 0.2), false);
    plane(g, 2.0, 0.5, 4.53, 2.3, 0, new THREE.MeshBasicMaterial({ map: signTex("BUS 12", "#14141C", "#FFD23A", 256, 64, 46) }), Math.PI / 2);
    [[-3, 1.3], [3, 1.3], [-3, -1.3], [3, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), M("#22252C", 0.6)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w); }); }
  beacon.push(sirenPole(H, MAXS + 5, -5.7));
  [[-8, -1.6, "#3FB27F"], [MAXS + 9, -1.6, "#E63946"], [12, -1.6, "#2F7DE1"]].forEach(([x, z, col]) => { const c = makeCar(H, col as string); c.position.set(x as number, 0, z as number); });
  const lavaTH = lavaTex(); lavaTH.repeat.set(30, 4); const lavaH = new THREE.Mesh(new THREE.PlaneGeometry(1, 30), new THREE.MeshBasicMaterial({ map: lavaTH, transparent: true, depthWrite: false })); lavaH.rotation.x = -Math.PI / 2; H.add(lavaH);
  const beamM = new THREE.MeshBasicMaterial({ color: "#FF3A2A", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  beacon.forEach((b) => { const bm = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4, 16, 1, true), beamM); bm.rotation.z = Math.PI / 2; bm.position.x = 2.2; b.add(bm); });
  const chair = makeChair(H), stroller = makeStroller(H);
  const crutch = new THREE.Group(); { box(crutch, 0.08, 1.3, 0.08, 0, -0.65, 0, "#B8BEC8"); box(crutch, 0.07, 0.07, 0.28, 0, -0.15, 0.1, "#2A2A30");
    const cf = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20, Math.PI * 1.3), M("#E63946", 0.4)); cf.position.set(0, -1.35, 0.12); cf.rotation.set(0, Math.PI / 2, Math.PI * 0.85); crutch.add(cf); } crutch.visible = false;
  const toy = new THREE.Group(); { box(toy, 0.1, 1.8, 0.1, 0, -0.6, 0, "#B8BEC8"); const cf = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20, Math.PI * 1.3), M("#E63946", 0.4)); cf.position.set(0, -1.55, 0.14); cf.rotation.set(0, Math.PI / 2, Math.PI * 0.85); toy.add(cf); } toy.visible = false;
  const cast = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.66, 0.58), M("#F7F7F2", 0.8)); cast.position.set(0, -0.48, 0); cast.castShadow = true; cast.visible = false;
  // fx pools
  const fxA = spr(R, GLOWT, 200, true), fxN = spr(R, SMOKE, 50), stars = spr(R, STAR, 40);
  const rings = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 56), new THREE.MeshBasicMaterial({ color: "#FF4D4D", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.visible = false; R.add(m); return m; });
  const bubbles = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FFB23A" })); m.visible = false; R.add(m); return m; });
  return { root: R, H, lavaM, lavaH, lavaTM, lavaTH, lavaR, cracks, cracksM, chair, stroller, crutch, cast, toy, beacon, beamM, chand, counterTop, fountainL, fxA, fxN, stars, rings, bubbles };
};

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  mailman: { skin: "#E2B48F", hair: "#3B2A20", shirt: "#2F5FA8", pants: "#22325A", style: "short", pat: "plain", cap: "#22325A", iris: "#3A2A1A" },
  granny: { skin: "#F1C7A5", hair: "#E6E6E6", shirt: "#C084FC", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  baker: { skin: "#E8B48F", hair: "#3B2A20", shirt: "#F7F7F2", pants: "#4A4A55", style: "short", pat: "plain", cap: "#FFFFFF", iris: "#3A2A1A" },
  baby: { skin: "#F6D2B5", hair: "#E0B341", shirt: "#FFB3D1", pants: "#FFB3D1", style: "messy", pat: "plain" },
  mom: { skin: "#C68F65", hair: "#2B1B12", shirt: "#FF7EB6", pants: "#3A3A55", style: "long", long: true, pat: "plain" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 10;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`lnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 60, fogF: 230, sd: [14, 26, 12], exp: 1.08 };
const HOT: Env = { top: "#D9653A", hor: "#FFC48A", sun: 2.3, sunC: "#FFD8B0", hemi: 1.0, hemiC: "#FFD2B0", fogN: 50, fogF: 200, sd: [14, 26, 12], exp: 1.06 };
const ROOM: Env = { ...DAY, top: "#F6E3C4", hor: "#F6E3C4", sun: 1.6, hemi: 1.3, sd: [6, 24, 14], fogN: 200, fogF: 400 };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 46): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number };
type Ctx = { R: Record<string, Rig>; X: Sets; f: number; a: { i: number }; n: { i: number }; s: { i: number }; ri: { i: number }; bu: { i: number } };
const walkY = (x: number, z: number) => (Math.abs(z) > 3.0 && Math.abs(z) < 5.5 && Math.abs(x) < 130 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); };
const glow = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fxA[c.a.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const smoke = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.fxN[c.n.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const star = (c: Ctx, pos: THREE.Vector3, s: number, o = 1, rot = 0, col = "#FFE066") => { const sp = c.X.stars[c.s.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.opacity = o; m.rotation = rot; m.color.set(col); };
const ring = (c: Ctx, pos: THREE.Vector3, dir: THREE.Vector3, r: number, col: string, o: number) => { const m = c.X.rings[c.ri.i++]; if (!m) return; m.visible = true; m.position.copy(pos); m.lookAt(pos.clone().add(dir)); m.scale.set(r, r, r); const mm = m.material as THREE.MeshBasicMaterial; mm.color.set(col); mm.opacity = o; };
const burst = (c: Ctx, pos: THREE.Vector3, t0: number, big = 1, col = "#FFE066") => { const t = c.f - t0; if (t < 0 || t > 20) return; const q = t / 20;
  glow(c, pos, col, (1.2 + 2.2 * q) * big, 0.8 * (1 - q)); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + random(`ba${t0}${k}`), r = (0.3 + 1.6 * ease(q)) * big * (0.7 + 0.5 * random(`br${t0}${k}`));
    star(c, pos.clone().add(V3(Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.3 * q, 0.3)), 0.32 * big * (1 - q * 0.6), 1 - q * q, a + q * 3, col); } };
const wpos = (o: THREE.Object3D) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V3(0, 0, 0)); };
// lava fx: bubbles + embers around a centre (world), on a lava surface at height y
const lavaFx = (c: Ctx, ctr: THREE.Vector3, y: number, rad: number, n = 10, emb = 14, toW?: (x: number, y: number, z: number) => THREE.Vector3) => {
  for (let q = 0; q < n; q++) { const per = 40 + Math.floor(random(`bp${q}`) * 30), a = ((c.f + random(`bo${q}`) * per) % per) / per; const lx = ctr.x + (random(`bx${q}`) - 0.5) * rad * 2, lz = ctr.z + (random(`bz${q}`) - 0.5) * rad * 1.2;
    const p = toW ? toW(lx, y, lz) : V3(lx, y, lz); const m = c.X.bubbles[c.bu.i++]; if (!m) break; const s = a < 0.85 ? 0.08 + 0.32 * ease(a / 0.85) : 0; m.visible = s > 0; m.position.copy(p); m.scale.set(s, s * 0.8, s);
    if (a >= 0.85) { glow(c, p.clone().add(V3(0, 0.2, 0)), "#FFE27A", 1.2, 1 - (a - 0.85) / 0.15); } }
  for (let q = 0; q < emb; q++) { const a = ((c.f * 0.012 + random(`ea${q}`)) % 1); const lx = ctr.x + (random(`ex${q}`) - 0.5) * rad * 2, lz = ctr.z + (random(`ez${q}`) - 0.5) * rad * 1.4;
    const p = (toW ? toW(lx, y, lz) : V3(lx, y, lz)).add(V3(Math.sin(c.f * 0.05 + q) * 0.3, a * 4, 0)); glow(c, p, q % 3 ? "#FF8A2A" : "#FFD24A", 0.22, (1 - a) * 0.95); } };

// ---------------------------------------------------------------- staging
type St = { cam: Cam; env: Env; shake: number; lavaOn: number };
const stage = (c: Ctx): St => {
  const { R, X, f } = c; const { k, u, t, v } = shotAt(f); let env = DAY; let cam = C(0, 3, 5, 0, 2, -6); let shake = 0;
  const max = R.max, H = X.H; H.updateMatrixWorld(true);
  const hq = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), -SL);
  const toW = (x: number, y: number, z: number) => V3(x, y, z).applyMatrix4(H.matrixWorld);
  const CH = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 46): Cam => ({ p: toW(px, py, pz), l: toW(lx, ly, lz), fov });
  // stand upright on the hill (feet on the local surface)
  const showH = (r: Rig, x: number, y: number, z: number, p: Omit<HP, "x" | "z">, tilt = false) => { const w = toW(x, y, z); show(r, { ...p, x: w.x, z: w.z, y: w.y + (p.y ?? 0) } as HP);
    if (tilt) r.root.quaternion.copy(hq).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), p.ry)); };
  // lava state
  const hill = !["OPEN", "REAL", "NOON", "SIREN", "SIXTY", "KNOWS", "BAKER", "MAIL", "GRANNY", "NINETY", "MAX", "BEST", "NEVER"].includes(k);
  const mainLava = hill ? 0 : k === "OPEN" || k === "REAL" ? 1 : k === "NOON" ? 0 : k === "SIREN" ? 0 : k === "SIXTY" ? sm(0.15, 0.8, u) : 1;
  X.lavaM.visible = mainLava > 0; X.lavaM.position.y = 0.3; (X.lavaM.material as THREE.MeshBasicMaterial).opacity = mainLava; X.cracksM.color.set("#2A1A14").lerp(new THREE.Color("#FF8A1A"), k === "SIREN" ? sm(0.4, 1, u) : k === "SIXTY" ? 1 - sm(0.6, 1, u) : 0);
  X.lavaTM.offset.set(f * 0.0016, f * 0.0007); X.lavaTH.offset.set(f * 0.0016, f * 0.0007); X.lavaR.forEach((m) => (m.visible = false));
  // hill lava: from top (-150) to the front; height rises, later cools
  let front = -150, hl = 0, cool = 0;
  if (["CRACKS", "CAME"].includes(k)) { front = MAXS - 1.6; hl = k === "CAME" ? sm(0, 0.6, u) : 0; }
  const chaseU = UB(f, "ROLL", "SMOKE"); const CK: [number, number][] = [[B0("ROLL"), MAXS], [B0("BAKERY"), -25], [BE("BAKERY"), -15], [BE("FOUNTAIN"), 4], [BE("SMOKE"), BMX - 0.6]];
  let mxChase = MAXS; for (let q = 0; q < CK.length - 1; q++) if (f >= CK[q][0]) { const t0 = Math.min(1, (f - CK[q][0]) / (CK[q + 1][0] - CK[q][0])); mxChase = lerp(CK[q][1], CK[q + 1][1], q === 0 ? Math.pow(t0, 1.5) : t0); }
  if (["ROLL", "FASTER", "BAKERY", "FOUNTAIN", "BEHIND", "SMOKE", "BUMP"].includes(k)) { front = (k === "BUMP" ? lerp(BMX - 3, BUSX - 4.6, ease(u)) : mxChase - lerp(3.2, 1.4, chaseU)); hl = 1; }
  if (f >= B0("BUS")) { front = 150; hl = 1; }
  if (f >= B0("STOP")) { cool = sm(B0("STOP") + 6, BE("COOL") - 10, f); }
  const lavaY = 0.17;
  X.lavaH.visible = hl > 0 && cool < 0.999 && hill; X.lavaH.scale.x = front + 150; X.lavaH.position.set((front - 150) / 2, lavaY, 0); (X.lavaH.material as THREE.MeshBasicMaterial).opacity = hl * (1 - sm(0.6, 1, cool)); X.lavaTH.repeat.set((front + 150) / 9, 4);
  (X.lavaH.material as THREE.MeshBasicMaterial).color.set("#FFFFFF").lerp(new THREE.Color("#3A3434"), sm(0, 0.6, cool));
  X.cracks.color.set("#2A1A14").lerp(new THREE.Color("#FF8A1A"), k === "CRACKS" ? sm(0.2, 0.9, u) : k === "CAME" ? 1 : 0);
  const lavaHot = hill && (hl > 0 || k === "CAME") ? 1 - sm(0, 0.5, cool) : 0;
  if (lavaHot > 0.5 || (mainLava > 0.6 && !["BAKER", "GRANNY", "NINETY"].includes(k))) env = HOT;
  X.fountainL.material = X.fountainL.material as THREE.MeshBasicMaterial; (X.fountainL.material as THREE.MeshBasicMaterial).color.set(f >= B0("FOUNTAIN") && f < B0("STOP") + 20 ? "#FF7A1A" : "#5FB4E8");
  X.chair.g.visible = false; X.stroller.g.visible = false; X.crutch.visible = false; X.toy.visible = false; X.cast.visible = hill; X.beamM.opacity = 0;
  X.chand.rotation.set(0, 0, 0);
  // siren beacon spin
  const sirenOn = k === "SIREN" || k === "SIXTY" || (f >= B0("SIREN2") && f < B0("STOP") + 4);
  X.beacon.forEach((b) => { b.rotation.y = f * 0.35; }); if (sirenOn) X.beamM.opacity = 0.35;
  // ---------------- main street NPC positions (on things during lava)
  const onCar = (i: number, dx = 0) => { const [x, z] = CARS[i]; return { x: x + dx, z, y: 2.0 }; };
  const crowdMain = (jump: number, look: string) => { const S: [string, number, number, number, number][] = [["n0", -24.62, -5.2, 1.1, 0], ["n1", ...Object.values(onCar(1)) as [number, number, number], -0.2],
      ["n2", ...Object.values(onCar(3, 0.4)) as [number, number, number], 0.4], ["n3", 10, 3.4, 1.0, 0], ["n4", -6, -6.1, 0.8, 0.1], ["n5", ...Object.values(onCar(4)) as [number, number, number], 2.8], ["n6", ...Object.values(onCar(5)) as [number, number, number], 3.0]];
    S.forEach(([r, x, z, y, ry], q) => { const j = Math.max(0, Math.min(1, jump * 1.4 - q * 0.06)); const pole = r === "n0" && j > 0.9; const yy = lerp(0.22, y, ease(j)) + Math.sin(j * Math.PI) * 0.9; const x0 = x + (q % 2 ? 1.2 : -1.2) * (1 - j), z0 = lerp(q < 3 ? -4.2 : z, z, j);
      show(R[r], { x: x0, z: z0, y: yy, ry, expr: look === "shock" ? "shocked" : "grin", shR: pole ? HOLD_R : j > 0.2 && j < 0.95 ? [-2.6, 0.3] : [-0.3, 0.15], shL: pole ? HOLD_L : j > 0.2 && j < 0.95 ? [-2.6, -0.3] : [-0.3, -0.15] }); }); };
  // ================= act 1: the town
  if (k === "OPEN") { crowdMain(1, "grin"); show(R.mailman, { x: 23.38, z: -5.2, y: 1.1, ry: 0, sit: false, shR: HOLD_R, shL: HOLD_L, expr: "grin" });
    lavaFx(c, V3(-2, 0, 1), 0.3, 8, 14, 18); cam = CL(C(-26, 15, 6, 0, 0, -2, 56), C(-15, 8.5, 5.8, 2, 0.6, -2, 56), ease(u)); }
  else if (k === "REAL") { lavaFx(c, V3(2, 0, 1.6), 0.3, 1.6, 10, 20); { const m = X.bubbles[c.bu.i++]; const a = sm(0, 0.7, u); m.visible = a < 1; m.position.set(2, 0.3, 1.2); m.scale.set(0.15 + a * 0.4, (0.15 + a * 0.4) * 0.85, 0.15 + a * 0.4); }
    burst(c, V3(2, 0.9, 1.2), B0("REAL") + 16, 1.2, "#FFB23A"); cam = CL(C(7, 3.2, 7.5, 2, 0.5, 1.2, 44), C(6.4, 3.0, 7.0, 2, 0.5, 1.2, 42), ease(u)); }
  else if (k === "NOON") { for (let q = 0; q < 6; q++) show(R["n" + q], { x: -8 + q * 3.2, z: q % 2 ? 4.2 : -4.3, ry: q % 2 ? Math.PI : 0, ph: f * 0.3 + q, A: 0.6, expr: "happy" });
    cam = CL(C(SIRX + 2.4, 3.6, -1.6, SIRX, 3.5, SIRZ, 46), C(SIRX + 1.8, 3.6, -2.4, SIRX, 3.6, SIRZ, 42), ease(u)); }
  else if (k === "SIREN") { shake = 0.05; const o = V3(SIRX, 5.5, SIRZ); for (let q = 0; q < 5; q++) { const a = ((f * 0.04 + q / 5) % 1); ring(c, o, V3(0, 0, 1), 0.5 + a * 6, "#FF4D4D", 0.7 * (1 - a)); }
    glow(c, o, "#FF2A2A", 2.6 + Math.sin(f * 0.7), 0.8); for (let q = 0; q < 6; q++) show(R["n" + q], { x: -8 + q * 3.2, z: q % 2 ? 4.2 : -4.3, ry: q % 2 ? Math.PI : 0, expr: "shocked", shR: [-2.4, 0.3] });
    cam = CL(C(SIRX + 3.6, 0.9, -0.6, SIRX, 5.0, SIRZ, 54), C(SIRX + 3.0, 1.0, -1.0, SIRX, 5.0, SIRZ, 50), ease(u)); }
  else if (k === "SIXTY") { crowdMain(sm(0, 0.5, u), "grin"); shake = 0.03 * (1 - u); lavaFx(c, V3(0, 0, 0), lerp(-0.1, 0.3, mainLava), 7, 10, 14);
    cam = CL(C(-13, 3.4, 5.8, 4, 0.2, -1.5, 56), C(-11, 3.0, 5.6, 4, 0.4, -1.5, 54), ease(u)); }
  else if (k === "KNOWS") { crowdMain(1, "grin"); lavaFx(c, V3(-2, 0, 0), 0.3, 6, 10, 14); cam = CL(C(-5, 3.6, 5.8, -3, 2.0, -1.4, 50), C(-1, 3.4, 5.8, 1, 2.0, -1.4, 50), ease(u)); }
  else if (k === "BAKER") { env = ROOM; X.lavaR[0].visible = true; const j = sm(0, 0.35, u); show(R.baker, { x: RB - 0.4, z: lerp(0.8, -1.2, ease(j)), y: lerp(0, X.counterTop, ease(j)) + Math.sin(j * Math.PI) * 1.0, ry: 0.15, expr: "grin", shR: j < 0.99 ? [-2.6, 0.3] : [-2.2, 0.5], shL: j < 0.99 ? [-2.6, -0.3] : [-0.4, -0.2] });
    lavaFx(c, V3(RB, 0, 1.2), 0.1, 4.5, 8, 12); cam = CL(C(RB + 1.6, 2.4, 6.8, RB - 0.2, 1.8, -1.0, 52), C(RB + 1.2, 2.6, 6.0, RB - 0.2, 2.2, -1.2, 50), ease(u)); }
  else if (k === "MAIL") { crowdMain(1, "grin"); const cl = sm(0, 0.7, u); show(R.mailman, { x: 23.38, z: -5.2, y: lerp(0.22, 1.1, ease(cl)), ry: 0, shR: [HOLD_R[0] + 0.25 * Math.sin(f * 0.4) * (1 - cl), HOLD_R[1]], shL: [HOLD_L[0] - 0.25 * Math.sin(f * 0.4) * (1 - cl), HOLD_L[1]], expr: "grin" });
    lavaFx(c, V3(24, 0, -2), 0.3, 4, 8, 12); cam = CL(C(28.5, 3.4, 1.4, 24, 2.6, -5.3, 54), C(28, 3.8, 0.8, 24, 3.0, -5.3, 52), ease(u)); }
  else if (k === "GRANNY" || k === "NINETY") { env = ROOM; X.lavaR[1].visible = true; const sw = 0.42 * Math.sin((f - B0("GRANNY")) * 0.09); X.chand.rotation.z = sw;
    const hand = V3(GR, 7.9, -0.5).add(V3(Math.sin(sw) * 2.0, -Math.cos(sw) * 2.0, 0)); show(R.granny, { x: hand.x, z: hand.z, y: hand.y - 3.45, ry: 0, expr: "grin", shR: [-3.05, 0.12], shL: [-3.05, -0.12] });
    R.granny.root.rotation.z = sw; R.granny.root.position.copy(hand.clone().add(V3(Math.sin(sw) * 3.45, -Math.cos(sw) * 3.45, 0))); R.granny.hipL.rotation.set(-0.5 + 0.3 * Math.sin(f * 0.2), 0, 0); R.granny.hipR.rotation.set(-0.3 - 0.3 * Math.sin(f * 0.2), 0, 0);
    // hands exactly on the chandelier ring (left + right rim)
    R.granny.root.updateMatrixWorld(true); X.chand.updateMatrixWorld(true); { const ha = R.granny.hR.getWorldPosition(V3(0, 0, 0)), hb = R.granny.hL.getWorldPosition(V3(0, 0, 0)); const hm = ha.clone().add(hb).multiplyScalar(0.5);  R.granny.root.position.add(X.chand.localToWorld(V3(0, -1.66, 0)).sub(hm)); }
    lavaFx(c, V3(GR, 0, 1.0), 0.1, 4.5, 8, 12);
    R.granny.root.updateMatrixWorld(true); const gh = R.granny.neck.localToWorld(V3(0, 0.3, 0)); cam = k === "GRANNY" ? CL(C(GR + 0.5, 3.6, 9.5, GR, 4.4, -0.5, 60), C(GR + 0.3, 3.8, 9.0, GR, 4.5, -0.5, 58), ease(u)) : { p: gh.clone().add(V3(0.3, 0.1, 3.2)), l: gh, fov: 40 }; }
  else if (k === "MAX" || k === "BEST" || k === "NEVER") { crowdMain(1, "grin"); X.cast.visible = false;
    // Max hops car -> car (no cast yet)
    const ub = UB(f, "BEST", "BEST"), sj = k === "BEST" ? ease(sm(0.1, 0.8, ub)) : k === "MAX" ? 0 : 1;
    const A = onCar(0), Bp = onCar(2); const sl = k === "BEST" ? sm(0.35, 0.65, sj) : 0;
    const mx = lerp(A.x, Bp.x, sj), mz = lerp(A.z, Bp.z, sj), my = 2.0 + Math.sin(sj * Math.PI) * 3.2 * (k === "BEST" ? 1 : 0);
    show(max, { x: mx, z: mz, y: my, ry: k === "NEVER" ? 0.2 : k === "MAX" ? 0.25 : Math.PI / 2, expr: "grin", shR: k === "BEST" && sj > 0.05 && sj < 0.95 ? [-2.7, 0.4] : k === "NEVER" ? [-0.2, 0.9] : [-0.2, 0.2], shL: k === "BEST" && sj > 0.05 && sj < 0.95 ? [-2.7, -0.4] : k === "NEVER" ? [-0.2, -0.9] : [-0.2, -0.2], ph: k === "BEST" ? sj * 4 : 0, A: k === "BEST" && sj > 0.05 && sj < 0.95 ? 0.8 : 0 });
    if (k === "BEST" && sl > 0 && sl < 1) for (let q = 0; q < 6; q++) star(c, V3(mx + (q - 2.5) * 0.4, my + 1.2, mz + 0.3), 0.18, 0.7 * Math.sin(sl * Math.PI));
    lavaFx(c, V3(mx, 0, 0.5), 0.3, 5, 10, 16);
    cam = k === "MAX" ? CL(C(mx + 0.4, 4.2, mz + 3.6, mx, 4.0, mz, 40), C(mx + 0.3, 4.1, mz + 3.2, mx, 4.0, mz, 40), ease(u)) : k === "BEST" ? C(mx - 1.0, 2.6, 5.6, mx + 0.4, my + 0.8, mz, 52) : CU0(mx, mz, my + 2.0); }
  // ================= act 2: the hill
  else {
    // where is Max (chair) in hill-local coords?
    let cx = MAXS, cy = 0, cz = 0.2, cry = Math.PI / 2, spin = 0, lean = 0, fly = 0, onRoof = f >= B0("BUS");
    if (["ROLL", "FASTER", "BAKERY", "FOUNTAIN", "BEHIND", "SMOKE"].includes(k)) { cx = mxChase; cz = lerp(0.2, BUSZ, chaseU); spin = -mxChase / 0.56; }
    if (k === "BUMP") { const q = u; const sq = q < 0.25 ? q / 0.25 * 0.3 : q < 0.75 ? 0.3 + (q - 0.25) / 0.5 * 0.4 : 0.7 + (q - 0.75) / 0.25 * 0.3; // slow in the middle
      cx = lerp(BMX - 0.6, BUSX - 2.6, sq); cz = BUSZ; cy = Math.max(0, Math.sin(Math.min(1, sq * 1.15) * Math.PI) * 4.2 + lerp(0, ROOF, sm(0.45, 0.85, sq))); spin = -cx / 0.56; fly = sq; if (sq > 0.86) cy = ROOF; }
    if (onRoof) { const turn = sm(0, 1, UB(f, "BUS", "FORTY")); cx = BUSX - 2.6 + 0.6 * ease(sm(0, 0.3, UB(f, "BUS", "BUS"))) + 2.6 * ease(UB(f, "NOBODY", "EXCEPT")); cy = ROOF; cz = BUSZ + lerp(0, 0.7, ease(turn)); cry = lerp(Math.PI / 2, 0.15, ease(turn)); }
    if (f >= B0("CRUTCH") && f < B0("TOWN")) { cz = BUSZ + 1.0; cry = 0.1; }
    const leanT = f >= B0("LEAN") && f < B0("NOSE") ? (f < B0("PULL") ? sm(B0("LEAN"), B0("LEAN") + 14, f) : 1 - sm(B0("PULL"), BE("PULL"), f)) : 0; lean = 0.95 * leanT;
    const ch = X.chair; ch.g.visible = true; ch.g.position.set(cx, cy, cz); ch.g.rotation.set(fly > 0 && fly < 0.9 ? -0.25 * Math.sin(fly * Math.PI) : 0, cry, 0); ch.wheels.forEach((w) => (w.g.rotation.x = spin));
    ch.g.updateMatrixWorld(true); const seat = ch.g.localToWorld(V3(0, 0.16, -0.1)); const chq = new THREE.Quaternion(); ch.g.getWorldQuaternion(chq);
    const maxExpr = k === "BUT" ? "worried" : k === "CHAIR" || k === "STREET" ? "tired" : k === "TODAY" ? "worried" : ["COULDNT", "CRACKS", "CAME", "SCREAM", "TOWARD", "TEN", "BEHIND", "SMOKE"].includes(k) ? "shocked" : ["EXCEPT", "CRUTCH", "LEAN", "HOOK"].includes(k) ? "grumpy" : "grin";
    const reach = f >= B0("CRUTCH") && f < B0("PULL") + 10; const armR: [number, number] = reach ? (f < B0("LEAN") ? [-2.2, 0.35] : [-0.85, -0.05]) : fly > 0.15 && fly < 0.85 ? [-2.7, 0.5] : ["FORTY", "TOWN"].includes(k) ? [-2.6, 0.4] : [-0.4, 0.25];
    const armL: [number, number] = fly > 0.15 && fly < 0.85 ? [-2.7, -0.5] : ["FORTY", "TOWN"].includes(k) ? [-2.6, -0.4] : k === "NOSE" ? [-0.6, -0.2] : [-0.4, -0.25];
    show(max, { x: seat.x, z: seat.z, y: seat.y, ry: 0, sit: true, expr: maxExpr as any, lean, shR: armR, shL: armL }); max.root.quaternion.copy(chq);
    X.cast.visible = true; X.crutch.visible = reach || (f >= B0("ROLL") - 0 && f < B0("CRUTCH") && false);
    // ---------------- NPCs on the hill (they jumped onto things)
    const spots: [string, number, number, number, number][] = [["n0", MAXS + 9, -1.6, 2.0, 0], ["n1", -32.62, -5.2, 0, 1], ["n2", -39.38, 5.2, 0, 1], ["n3", -8, -1.6, 2.0, 0], ["n4", 12, -1.6, 2.0, 0], ["n5", 8.62, 5.2, 0, 1], ["n6", 47.38, -5.2, 0, 1]];
    const jumpT = k === "JUMPED" ? sm(0, 0.7, u) : f >= B0("COULDNT") ? 1 : 0; const crowdV = !["CHAIR", "BUT"].includes(k) || true;
    if (crowdV && f < B0("TOWN")) spots.forEach(([r, x, z, y, lamp], q) => { if (r === "n7" && f >= B0("STROLLER") - 20) return; const j = Math.max(0, Math.min(1, jumpT * 1.3 - q * 0.05));
      const ex = f >= B0("FORTY") && f < B0("SCREAM") ? "grin" : f >= B0("SCREAM") && f < B0("PULL") ? "shocked" : f >= B0("PULL") ? "grin" : jumpT > 0 && jumpT < 1 ? "grin" : "happy";
      const cheer = f >= B0("FORTY") && f < B0("SCREAM") || f >= B0("PULL"); const hug = lamp && j > 0.9;
      showH(R[r], lerp(x + (q % 2 ? 1.5 : -1.5), x, j), lerp(0.22, lamp ? 1.1 : y, ease(j)) + Math.sin(j * Math.PI) * 0.9, lerp(z > 0 ? 4.2 : -4.2, z, j),
        { ry: lamp ? (z > 0 ? Math.PI : 0) : (q % 2 ? 0.6 : -0.6), expr: ex as any, shR: hug ? (cheer ? [-2.7, 0.3] : HOLD_R) : cheer ? [-2.7, 0.3] : j > 0.1 && j < 0.95 ? [-2.6, 0.3] : [-0.3, 0.2], shL: hug ? HOLD_L : cheer ? [-2.7, -0.3] : j > 0.1 && j < 0.95 ? [-2.6, -0.3] : [-0.3, -0.2] }, !!hug); });
    // mom (stuck on a lamp post, top of the bus stretch)
    const momX = 24, momOn = f >= B0("SCREAM") && f < B0("TOWN");
    if (momOn) showH(R.mom, momX + 0.62, 1.1, 5.2, { ry: Math.PI, expr: f >= B0("PULL") ? "grin" : "worried", shR: HOLD_R, shL: f >= B0("STROLLER") && f < B0("PULL") ? [-1.9, -0.9 - 0.25 * Math.sin(f * 0.3)] : HOLD_L }, true);
    // ---------------- stroller
    let sx = 0, sy = 0.22, sz = 4.0, sOn = false, sSpin = 0, sry = Math.PI / 2; const SXE = GAP0 - 0.3;
    const tipW = () => { max.root.updateMatrixWorld(true); const tc = X.crutch; tc.updateMatrixWorld(true); return tc.localToWorld(V3(0, -1.35, 0.12)); };
    const nose = V3(cx + 0.1, ROOF + 0.65, cz + 0.95), rest = V3(cx + 1.7, ROOF, BUSZ + 0.2);
    if (f >= B0("SCREAM") && f < B0("HOOK")) { const q = UB(f, "SCREAM", "TEN"); sOn = true; sx = lerp(momX + 1.5, SXE, Math.pow(q, 1.6)); sSpin = -sx / 0.2; }
    const hookP = () => { const tip = H.worldToLocal(tipW()); return V3(tip.x + 0.66, Math.max(0.22, tip.y - 1.45), tip.z); };
    if (f >= B0("HOOK") && f < B0("PULL")) { sOn = true; const hp = hookP(); const q = sm(B0("HOOK"), B0("HOOK") + 8, f); sx = lerp(SXE, hp.x, q); sy = lerp(0.22, hp.y, q); sz = lerp(4.0, hp.z, q); sSpin = -SXE / 0.2; }
    if (f >= B0("PULL") && f < B0("THREE")) { sOn = true; const q = ease(sm(0, 0.85, UB(f, "PULL", "PULL"))); const a = V3(SXE + 0.4, 0.3, 4.0); sx = lerp(a.x, nose.x, q); sz = lerp(a.z, nose.z, q); sy = lerp(a.y, nose.y, q) + Math.sin(q * Math.PI) * 1.4; sry = lerp(Math.PI / 2, Math.PI, q); }
    if (f >= B0("THREE")) { sOn = true; const q = ease(sm(B0("THREE"), B0("THREE") + 24, f)); sx = lerp(nose.x, rest.x, q); sy = lerp(nose.y, rest.y, q); sz = lerp(nose.z, rest.z, q); sry = lerp(Math.PI, Math.PI / 2, q); }
    if (sOn) { const s = X.stroller; s.g.visible = true; s.g.position.set(sx, sy, sz); s.g.rotation.set(0, sry, 0); s.wheels.forEach((w) => (w.g.rotation.x = sSpin));
      s.g.updateMatrixWorld(true); const bp = s.g.localToWorld(V3(0, 0.22, 0.05)); const sq = new THREE.Quaternion(); s.g.getWorldQuaternion(sq);
      const laugh = k === "LAUGH" || k === "NOSE" || f >= B0("TOWN"); const grab = k === "NOSE";
      show(R.baby, { x: bp.x, z: bp.z, y: bp.y + 0.05, ry: 0, sit: true, sc: 0.45, expr: laugh ? "grin" : "happy", shR: grab ? [-1.6, 0.0] : f >= B0("NOW") && f < B0("GRANDMA") ? [-2.0, 0.5] : laugh ? [-2.6 + 0.3 * Math.sin(f * 0.5), 0.3] : [-0.5, 0.2], shL: laugh ? [-2.6 - 0.3 * Math.sin(f * 0.5), -0.3] : [-0.5, -0.2] }); R.baby.root.quaternion.copy(sq);
      if (k === "NOSE") { max.root.updateMatrixWorld(true); R.baby.root.updateMatrixWorld(true); const mh = max.neck.localToWorld(V3(0, 0.35, 0.1)), bh = R.baby.neck.localToWorld(V3(0, 0.35, 0));
        const tgt = mh.clone().add(V3(0, 0, 0.75).applyQuaternion(chq)).add(V3(0, -0.05, 0)); const d = tgt.clone().sub(bh); R.baby.root.position.add(d); s.g.position.add(H.worldToLocal(tgt.clone()).sub(H.worldToLocal(bh.clone()))); }
      if (k === "NOW" || f >= B0("NOW")) { X.toy.visible = true; }
      if (k === "LAUGH") for (let q = 0; q < 4; q++) { const a = ((f * 0.04 + q / 4) % 1); star(c, bp.clone().add(V3(0.3 + a * 0.4, 0.9 + a * 0.8, 0.2)), 0.16, 1 - a, a * 4, "#FFE066"); } }
    // ---------------- other cast late
    if (f >= B0("TOWN")) { const arrive = sm(B0("TOWN"), B0("TOWN") + 50, f); ["n0", "n1", "n2", "n3", "n4", "n5", "n6", "mom", "mailman", "baker", "granny"].forEach((r, q) => { const a = (q / 11) * Math.PI * 1.1 - 0.2, rr = 5.5 + (q % 3) * 1.3;
      const gr = r === "granny", tx = gr ? BUSX + 3.0 : BUSX + Math.cos(a) * rr * 0.8, tz = gr ? 3.6 : BUSZ + 3.0 + Math.sin(a) * rr * 0.55; const x0 = tx - 10 + q, z0 = q % 2 ? 4.2 : -4.2; const px = lerp(x0, tx, arrive), pz = lerp(z0, tz, arrive);
      const toBus = gr && arrive >= 1 ? Math.PI : Math.atan2(BUSX - px, BUSZ - pz); showH(R[r], px, 0.22, pz, { ry: toBus, ph: arrive < 1 ? f * 0.35 + q : 0, A: arrive < 1 ? 0.6 : 0, expr: "grin", shR: arrive >= 1 && (f + q * 7) % 40 < 20 ? [-2.7, 0.3] : [-0.3, 0.2], shL: arrive >= 1 && (f + q * 9) % 40 < 20 ? [-2.7, -0.3] : [-0.3, -0.2] }); }); }
    // ---------------- fx
    if (["CRACKS", "CAME"].includes(k)) { for (let q = 0; q < 8; q++) { const lx = MAXS - 6 - q * 1.5, lz = (random(`cg${q}`) - 0.5) * 5; glow(c, toW(lx, 0.15, lz), "#FF7A1A", 0.9 * (k === "CRACKS" ? sm(0.2, 0.9, u) : 1), 0.8); }
      if (k === "CAME") { shake = 0.06; lavaFx(c, V3(MAXS - 6, 0, 0), lavaY + 0.02, 6, 12, 16, toW); } }
    if (hl > 0 && cool < 0.5 && !["CRACKS", "CAME"].includes(k)) { const ctr = f >= B0("BUS") ? V3(BUSX + 2, 0, 2.5) : V3(Math.min(front - 3, cx - 3), 0, 0); lavaFx(c, ctr, lavaY + 0.02, 6, 12, 16, toW);
      if (f < B0("BUS")) for (let q = 0; q < 10; q++) { const zq = -2.8 + q * 0.62; glow(c, toW(front - 0.2, lavaY + 0.3 + 0.25 * Math.sin(f * 0.3 + q), zq), q % 2 ? "#FFB23A" : "#FF5A1A", 1.6, 0.85); } }
    if (["SMOKE", "BEHIND", "FOUNTAIN", "BUMP"].includes(k) || (k === "FASTER" && u > 0.5)) { const sk = k === "SMOKE" ? 1 : 0.6; ch.wheels.slice(0, 2).forEach((w, i) => { const o = w.g.localToWorld(V3(0, -0.4, 0)); for (let q = 0; q < 5; q++) { const a = ((f * 0.06 + q / 5 + i * 0.1) % 1); smoke(c, o.clone().add(V3(-a * 1.6, a * 1.4, 0)), (0.4 + a * 1.2) * sk, (1 - a) * 0.8 * sk); } glow(c, o, "#FF8A2A", 0.4 * sk, 0.35); }); }
    if (k === "FOUNTAIN") { const o = toW(0, 0.75, -7.6); for (let q = 0; q < 8; q++) { const a = ((f * 0.05 + q / 8) % 1); glow(c, o.clone().add(V3((random(`fo${q}`) - 0.5) * 2.4, a * 1.4, (random(`fp${q}`) - 0.5) * 2.4)), "#FFB23A", 0.5, 1 - a); smoke(c, o.clone().add(V3(0, 1 + a * 3, 0)), 1 + a * 2, 0.5 * (1 - a)); } }
    if (k === "BUS") { shake = 0.12 * (1 - sm(0, 0.35, u)); burst(c, toW(BUSX - 2.6, ROOF + 0.6, BUSZ), B0("BUS") + 2, 1.6, "#FFE066"); }
    if (k === "HOOK") { burst(c, tipW(), B0("HOOK") + 6, 0.9, "#FFFFFF"); shake = 0.04 * (1 - u); }
    if (k === "COOL" || k === "STOP") { for (let q = 0; q < 10; q++) { const a = ((f * 0.03 + q / 10) % 1); smoke(c, toW(BUSX - 6 + q * 1.4, lavaY + a * 3, (random(`cs${q}`) - 0.5) * 6), 1.5 + a * 2.5, 0.55 * (1 - a) * (1 - sm(0.7, 1, cool))); } }
    if (k === "TOWN" || k === "NOW") for (let q = 0; q < 10; q++) { const a = ((f * 0.02 + q / 10) % 1); star(c, toW(BUSX - 4 + q * 0.9, 4 + a * 3, BUSZ + 2), 0.25, Math.sin(a * Math.PI), a * 6, q % 2 ? "#FFE066" : "#FF7EB6"); }
    if (sirenOn) { const b = X.beacon[1]; const o = wpos(b); glow(c, o, "#FF2A2A", 2.2 + Math.sin(f * 0.7), 0.8); if (k === "SIREN2") for (let q = 0; q < 5; q++) { const a = ((f * 0.04 + q / 5) % 1); ring(c, o, V3(0, 0, 1), 0.5 + a * 6, "#FF4D4D", 0.7 * (1 - a)); } }
    // ---------------- cameras (hill-local)
    const mW = toW(cx, cy + 1.6, cz); const head = V3(max.neck.position.x, 0, 0); void head;
    const hd = (() => { max.root.updateMatrixWorld(true); return max.neck.localToWorld(V3(0, 0.35, 0.1)); })();
    if (k === "BUT") cam = { p: hd.clone().add(V3(2.6, 0.1, 0.4)), l: hd.clone(), fov: 40 };
    else if (k === "CHAIR") cam = CL(CH(cx + 4.2, 2.3, cz + 2.4, cx, 1.6, cz, 46), CH(cx + 3.6, 2.1, cz + 1.8, cx, 1.5, cz, 46), ease(u));
    else if (k === "TODAY") cam = CL(CH(cx + 6.5, 2.0, 0.6, cx, 2.0, cz, 44), CH(cx + 5.5, 2.1, 0.5, cx, 2.0, cz, 44), ease(u));
    else if (k === "STREET") cam = CL(CH(cx + 8, 9, 3.5, cx, 0.5, cz, 52), CH(cx + 6, 12, 2.5, cx, 0.5, cz, 52), ease(u));
    else if (k === "SIREN2") { shake = 0.05; const o = wpos(X.beacon[1]); cam = { p: toW(MAXS + 8, 1.2, -1.0), l: o.clone().add(V3(0, -0.5, 0)), fov: 54 }; }
    else if (k === "JUMPED") cam = CH(cx - 6, 3.0, 1.2, cx + 6, 1.2, -0.5, 60);
    else if (k === "COULDNT") cam = { p: hd.clone().add(toW(1, 0, 0).sub(toW(0, 0, 0)).multiplyScalar(2.3)).add(V3(0, 0.05, 0.4)), l: hd.clone(), fov: 40 };
    else if (k === "CRACKS") cam = CL(CH(cx + 5, 3.2, 2.6, cx - 5, 0.0, -0.4, 50), CH(cx + 4.5, 3.0, 2.4, cx - 5.5, 0.0, -0.4, 48), ease(u));
    else if (k === "CAME") cam = CL(CH(cx + 4.5, 1.8, 2.5, cx - 2, 1.3, 0, 54), CH(cx + 5.2, 2.1, 2.8, cx - 2, 1.3, 0, 56), ease(u));
    else if (k === "ROLL") cam = CH(cx + 4.4, 1.7, cz + 0.8, cx - 1, 1.7, cz, 54);
    else if (k === "FASTER") cam = CH(cx + 0.5, 2.1, cz + 5.6, cx + 0.3, 1.7, cz, 56);
    else if (k === "BAKERY") cam = CH(cx + 5, 2.0, cz + 4.5, cx - 3, 1.8, -8, 58);
    else if (k === "FOUNTAIN") cam = CH(cx + 5, 2.2, cz + 4.5, cx - 2, 1.0, -5, 58);
    else if (k === "BEHIND") cam = CH(cx + 3.6, 1.2, cz + 1.4, cx - 2.5, 1.5, cz, 58);
    else if (k === "SMOKE") cam = CH(cx + 3.5, 1.9, cz - 3.0, cx - 0.5, 1.4, cz, 52);
    else if (k === "BUMP") cam = CH(BMX + 4, 3.0, 15, BMX + 4.5, 2.6, BUSZ, 56);
    else if (k === "BUS") cam = CL(CH(BUSX - 2.6 + 3.6, ROOF + 3.0, BUSZ + 4.2, BUSX - 2.6, ROOF + 1.9, BUSZ, 52), CH(BUSX - 2.6 + 3.0, ROOF + 2.8, BUSZ + 3.6, BUSX - 2.6, ROOF + 2.0, BUSZ, 50), ease(u));
    else if (k === "FORTY") cam = CH(cx + 1.5, ROOF + 1.8, BUSZ + 4.4, cx, ROOF + 2.2, cz, 50);
    else if (k === "SCREAM") cam = CH(BUSX - 2, ROOF + 2.4, BUSZ - 1.2, momX, 2.0, 4.6, 30);
    else if (k === "STROLLER") cam = CH(sx + 4.5, 1.4, 1.0, sx, 0.8, sz, 50);
    else if (k === "TOWARD") cam = CH(sx + 3.5, 1.8, 2.2, sx, 0.7, sz, 50);
    else if (k === "MOM") cam = CH(momX + 4.2, 4.0, 0.2, momX, 2.7, 5.1, 54);
    else if (k === "LAUGH") { const bp = R.baby.root.position.clone(); cam = { p: bp.clone().add(toW(1, 0, 0).sub(toW(0, 0, 0)).multiplyScalar(2.6)).add(V3(0, 1.3, 0)), l: bp.clone().add(V3(0, 0.8, 0)), fov: 42 }; }
    else if (k === "NOBODY") cam = CH(BUSX + 6, 6.5, -3.5, BUSX - 3, 0.8, 3.0, 56);
    else if (k === "EXCEPT") cam = { p: hd.clone().add(V3(-0.4, 0.1, 2.4)), l: hd.clone(), fov: 40 };
    else if (k === "CRUTCH") cam = { p: hd.clone().add(V3(2.4, -0.4, 2.6)), l: hd.clone().add(V3(0.2, 0.3, 0.4)), fov: 54 };
    else if (k === "LEAN" || k === "TEN") cam = k === "LEAN" ? CH(cx + 4.6, 2.0, 8.0, cx + 0.3, 2.5, 3.4, 52) : CH(sx + 3.2, 2.2, sz + 3.4, sx - 0.6, 1.6, sz - 0.8, 50);
    else if (k === "HOOK") cam = CL(CH(sx + 2.8, 1.6, sz + 2.6, sx - 0.4, 1.3, sz, 46), CH(sx + 2.4, 1.6, sz + 2.2, sx - 0.4, 1.4, sz, 44), ease(u));
    else if (k === "TOUCH") cam = CH(sx + 0.9, 0.4, sz + 2.4, sx + 0.6, 0.35, sz, 44);
    else if (k === "PULL") cam = CH(cx + 4.5, ROOF + 1.6, 7.6, cx + 0.8, ROOF + 0.4, 3.0, 50);
    else if (k === "NOSE") { R.baby.root.updateMatrixWorld(true); const bh = R.baby.neck.localToWorld(V3(0, 0.35, 0)); const mid = hd.clone().add(bh).multiplyScalar(0.5); cam = { p: mid.clone().add(V3(1.8, 0.3, 1.6)), l: mid, fov: 42 }; }
    else if (k === "THREE") cam = CH(cx + 5, ROOF + 3, 6, cx, ROOF + 0.8, BUSZ + 0.5, 54);
    else if (k === "STOP" || k === "COOL") cam = CL(CH(BUSX - 14, 6, 6.4, BUSX, 0.5, 0, 56), CH(BUSX - 12, 8, 6.0, BUSX, 0.5, 0, 56), ease(u));
    else if (k === "TOWN") cam = CL(CH(BUSX + 2, 4.0, 13, BUSX, 2.6, BUSZ, 56), CH(BUSX + 1, 4.6, 11, BUSX, 2.8, BUSZ, 54), ease(u));
    else if (k === "NOW") { const bp = R.baby.root.position.clone(); cam = { p: bp.clone().add(toW(1, 0, 0).sub(toW(0, 0, 0)).multiplyScalar(2.6)).add(V3(0, 1.3, 0.3)), l: bp.clone().add(V3(0, 0.85, 0)), fov: 44 }; X.toy.visible = true; }
    else if (k === "GRANDMA" || k === "KNOW") { const g = toW(BUSX + 3.0, 2.3, 3.6); cam = { p: toW(BUSX + 3.6, ROOF + 1.2, 1.6), l: g, fov: k === "KNOW" ? 36 : 42 }; }
    else cam = { p: hd.clone().add(V3(0.5, 0.0, 3.2)), l: hd.clone().add(V3(0, -0.1, 0)), fov: 42 };
    void mW;
  }
  // variant cameras
  const noVar = ["BUMP", "LAUGH", "NOSE", "SMOKE", "TOUCH", "COULDNT", "BUT", "CRACKS", "BEHIND", "NINETY", "MAIL"];
  if (v === 1 && !noVar.includes(k)) { const d = cam.p.clone().sub(cam.l); cam = { p: cam.l.clone().add(d.multiplyScalar(0.78)), l: cam.l.clone(), fov: cam.fov - 2 }; }
  else if (v === 2 && !noVar.includes(k)) { const d = cam.p.clone().sub(cam.l); d.applyAxisAngle(V3(0, 1, 0), 0.2); cam = { p: cam.l.clone().add(d.multiplyScalar(0.92)), l: cam.l.clone(), fov: cam.fov }; cam.p.y += 0.15; }
  return { cam, env, shake, lavaOn: env === HOT ? 1 : 0 };
};
const CU0 = (x: number, z: number, y: number) => C(x + 0.3, y + 0.1, z + 3.4, x, y, z, 40);

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld(); world.children.forEach((o) => { const p = o.position; if (Math.abs(p.x - 4.25) < 0.4 && Math.abs(p.z + 4.2) < 0.2) o.visible = false; if (Math.abs(p.x - 4.3) < 0.4 && Math.abs(p.z + 4.2) < 0.2) o.visible = false; });
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; });
    R.max.hipR.add(X.cast); R.max.hR.add(X.crutch); X.crutch.rotation.set(0, 0, 0); R.baby.hR.add(X.toy);
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 180; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0); const lavaL = new THREE.PointLight("#FF6A1A", 0, 30, 1.6);
    return { root, X, R, light, rim, hemi, lavaL };
  }, []);
  const { root, X, R, light, rim, hemi, lavaL } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.set(0, 0, 0); r.root.quaternion.identity(); });
  [X.fxA, X.fxN, X.stars].forEach((a) => a.forEach((s) => (s.visible = false))); X.rings.forEach((m) => (m.visible = false)); X.bubbles.forEach((m) => (m.visible = false));
  const ctx: Ctx = { R, X, f, a: { i: 0 }, n: { i: 0 }, s: { i: 0 }, ri: { i: 0 }, bu: { i: 0 } };
  const st = stage(ctx); const { cam, env } = st;
  if (st.shake > 0) { const s = st.shake; const o = V3(Math.sin(f * 2.7) * s, Math.sin(f * 3.3 + 1) * s, Math.sin(f * 2.1 + 2) * s * 0.5); cam.p.add(o); cam.l.add(o.multiplyScalar(0.5)); }
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 700; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC); hemi.groundColor.set(st.lavaOn ? "#FF6A2A" : "#5A6B4A");
  lavaL.intensity = st.lavaOn ? 40 : 0; lavaL.position.copy(cam.l).add(V3(0, 0.6, 0));
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.intensity = st.lavaOn ? 1.4 : 1.0; rim.color.set(st.lavaOn ? "#FFB070" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={0.12} /><primitive object={lavaL} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["lava", "siren", "twelve", "sixty", "baker", "mailman", "grandma", "chandelier", "max", "jumper", "wheelchair", "eleven", "fifty-nine", "bus", "roof", "forty", "baby", "stroller", "crutch", "hooked", "flew", "ninety-one", "downhill", "faster", "everybody", "cheered", "whole", "town", "jump", "nose", "three", "two", "one", "ten", "five", "real", "counter", "lamp", "post"]);
const REDW = new Set(["couldn't", "broke", "leg", "never", "screamed", "nobody", "smoke", "boiling", "behind", "bump", "glow", "stuck", "toward", "missed", "cracks"]);
const LOWK = ["MAX", "BUT", "COULDNT", "EXCEPT", "CRUTCH", "NOSE", "NOW", "GRANDMA", "KNOW", "ASK", "WRITE", "LAUGH", "NINETY", "NEVER", "SMOKE"];
const capTop = (k: string) => (LOWK.includes(k) ? 1560 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : LAVA_T, cutN = [...BCUTS, LAVA_T].find((c) => c > s) ?? LAVA_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#FFD23A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
// big countdown (act 2): seconds left in story time
const CD: [number, number][] = [[W(99), 60], [W(160), 40], [W(217), 10], [W(219), 5], [W(243), 3], [W(244), 2], [W(245), 1], [W(246), 0]];
const cdAt = (f: number) => { if (f < CD[0][0]) return 60; for (let i = 0; i < CD.length - 1; i++) if (f < CD[i + 1][0]) { const [a, va] = CD[i], [b, vb] = CD[i + 1]; return i >= 3 ? va : Math.ceil(lerp(va, vb, (f - a) / (b - a))); } return 0; };
const Timer: React.FC<{ f: number }> = ({ f }) => { const a = W(99), b = W(248) + 20; if (f < a || f >= b) return null; const n = cdAt(f); const o = sm(a, a + 4, f) * (1 - sm(b - 6, b, f));
  const last = CD.find(([fr]) => fr <= f && f < fr + 10); const pop = last ? lerp(1.35, 1, (f - last[0]) / 10) : 1; const hot = n <= 10;
  return <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <span style={{ display: "inline-block", transform: `scale(${pop})`, fontFamily: CAPF, fontSize: hot ? 120 : 92, color: hot ? "#FFFFFF" : "#FFD23A", background: hot ? "#D62828" : "rgba(14,16,28,0.86)", border: "6px solid #FFFFFF", padding: "4px 36px", borderRadius: 60, letterSpacing: 2 }}>0:{String(n).padStart(2, "0")}</span></div>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 84, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>WHERE WOULD<br />YOU JUMP?</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#FFD23A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#FFD23A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };
const Speed: React.FC<{ f: number; o: number }> = ({ f, o }) => { if (o <= 0) return null; return <AbsoluteFill style={{ opacity: o }}>{Array.from({ length: 14 }, (_, q) => { const y = (random(`sy${q}`) * 1920 + f * 0) % 1920, x = ((random(`sxx${q}`) * 1400 - f * 90 * (0.6 + random(`sv${q}`))) % 1400 + 1400) % 1400 - 160;
  return <div key={q} style={{ position: "absolute", top: y, left: x, width: 160 + random(`sw${q}`) * 220, height: 5, background: "rgba(255,255,255,0.55)", borderRadius: 3 }} />; })}</AbsoluteFill>; };

export const LavaEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const hot = (f >= B0("SIXTY") && f < B0("BUT") && !["BAKER", "GRANNY", "NINETY", "NOON"].includes(k)) || (f >= B0("CAME") && f < B0("COOL") + 30) || k === "OPEN" || k === "REAL";
  const speed = ["ROLL", "FASTER", "BAKERY", "FOUNTAIN", "BEHIND", "SMOKE"].includes(k) ? 0.9 : 0;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: "saturate(1.22) contrast(1.07)" }} width={1080} height={1920} shadows camera={{ fov: 46, near: 0.05, far: 700 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    {hot ? <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(255,90,20,0.28), rgba(255,90,20,0) 45%)" }} /> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(16,4,4,${hot ? 0.38 : 0.25}) 100%)` }} />
    {cover ? null : <Speed f={f} o={speed} />}
    {cover ? null : ([["EVERY DAY · 12:00", W(9), W(14) - 3], ["91 YEARS OLD", W(49), W(55) - 3], ["LAST WEEK", W(73), W(80) - 3], ["11:59", W(85), W(98) - 3, true]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    {cover ? null : <Timer f={f} />}
    {cover ? null : <><Ask f={f} a={W(290)} b={LAVA_T} /><DownArrow f={f} a={W(300)} b={END0 + 20} /></>}
    {flash(W(8), "#FFB23A", 8, 0.45)}{flash(B0("BUS") + 2, "#FFFFFF", 8, 0.5)}{flash(B0("HOOK") + 6, "#FFFFFF", 6, 0.4)}{flash(W(247), "#FFFFFF", 8, 0.35)}{flash(B0("SIREN2") + 2, "#FF3030", 6, 0.3)}{flash(B0("SIREN") + 2, "#FF3030", 6, 0.3)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cover ? <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 110, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>THE FLOOR<br />IS LAVA.<br /><span style={{ color: "#FF4D4D" }}>FOR REAL.</span></span></div> : null}
    {cut && !cover ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const LavaCover: React.FC = () => <LavaEp still={2300} cover />;
