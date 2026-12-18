import React from "react";
import { AbsoluteFill, useCurrentFrame, random, Audio, staticFile, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { CAPF, sm, lerp, V3, M, box, prism, tex, makeRig, pose, useFredoka, GF, ease, LOOK, tree } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./L2Words";

// LOOK v2 test: first 12 s of "Houses made of likes 2" rebuilt with a richer world, light, post FX and animation.
export const LT_T = 366;
const SH: [string, number][] = [["OPEN", 0], ["FOLL", 21], ["MORE", 63], ["BIG", 103], ["DUSK", 131], ["WALK", 156], ["RIP", 220], ["FACE", 293], ["HI", 330]];
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q; const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : LT_T;
  return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };

// ---------------------------------------------------------------- textures / materials
const TC: Record<string, any> = {};
const once = <T,>(k: string, mk: () => T): T => TC[k] ?? (TC[k] = mk());
const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const shade = (c: string, k: number) => { const q = new THREE.Color(c); q.offsetHSL(0, 0, k); return `#${q.getHexString()}`; };
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, amp: number, seed: string, sz = 2) => { for (let i = 0; i < n; i++) { const v = (random(`${seed}${i}`) - 0.5) * amp;
  g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, sz, sz * (1 + random(`${seed}h${i}`) * 2)); } };
const SM = (k: string, draw: (g: CanvasRenderingContext2D) => void, rx: number, ry: number, rough = 0.85, w = 256, h = 256) => once("m" + k, () => new THREE.MeshStandardMaterial({ map: rep(tex(w, h, draw), rx, ry), roughness: rough }));
const grassM = () => SM("grass", (g) => { g.fillStyle = "#62C24A"; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 3000, 0.34, "g", 2);
  for (let i = 0; i < 260; i++) { g.fillStyle = random(`b${i}`) > 0.5 ? "rgba(190,255,120,0.35)" : "rgba(20,90,30,0.3)"; g.fillRect(random(`bx${i}`) * 256, random(`by${i}`) * 256, 2, 6); } }, 140, 140, 0.95);
const asphM = () => SM("asph", (g) => { g.fillStyle = "#4A4E5A"; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 2200, 0.2, "a", 2); }, 50, 2, 0.9);
const walkM = () => SM("walk", (g) => { g.fillStyle = "#E3DED3"; g.fillRect(0, 0, 256, 128); speck(g, 256, 128, 600, 0.1, "w", 2); g.strokeStyle = "rgba(90,80,70,0.35)"; g.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); }, 70, 1, 0.9, 256, 128);
const sidingM = (c: string) => SM("sd" + c, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 256); for (let y = 0; y < 256; y += 28) { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, y + 24, 128, 4);
  g.fillStyle = "rgba(255,255,255,0.13)"; g.fillRect(0, y, 128, 4); } speck(g, 128, 256, 300, 0.05, c, 2); }, 1, 1, 0.8, 128, 256);
const brickM = () => SM("brick", (g) => { g.fillStyle = "#E9DDD0"; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const k = 0.85 + random(`br${r}${c}`) * 0.3;
  g.fillStyle = `rgb(${(178 * k) | 0},${(74 * k) | 0},${(58 * k) | 0})`; g.fillRect(c * 34 + (r % 2) * 17 - 17, r * 16 + 1, 31, 14); } }, 1, 1.4, 0.9, 128, 128);
const roofM = (c: string) => SM("rf" + c, (g) => { g.fillStyle = shade(c, -0.08); g.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let k = 0; k < 6; k++) {
  const x = k * 24 + (r % 2) * 12 - 12, y = r * 16; g.fillStyle = shade(c, (random(`r${c}${r}${k}`) - 0.5) * 0.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.lineTo(x + 22, y + 10); g.quadraticCurveTo(x + 11, y + 18, x, y + 10); g.fill(); } }, 0.45, 0.45, 0.7, 128, 128);
const woodM = () => SM("wood", (g) => { g.fillStyle = "#A8703F"; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 32) { g.fillStyle = "rgba(60,30,10,0.45)"; g.fillRect(0, y + 29, 128, 3); }
  g.strokeStyle = "rgba(70,35,10,0.25)"; g.lineWidth = 2; for (let i = 0; i < 18; i++) { const y = random(`wg${i}`) * 128; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + 4, 80, y - 4, 128, y + 2); g.stroke(); } }, 1, 1, 0.8, 128, 128);
const softT = () => once("soft", () => tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
const blobT = () => once("blob", () => tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(0.6, "rgba(0,0,0,0.25)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }));
const puffT = () => once("puff", () => tex(128, 128, (g) => { for (let k = 0; k < 7; k++) { const x = 64 + Math.cos(k * 0.9) * 22 * (k ? 1 : 0), y = 64 + Math.sin(k * 0.9) * 18 * (k ? 1 : 0); const gr = g.createRadialGradient(x, y, 0, x, y, 34);
  gr.addColorStop(0, "rgba(255,248,235,0.95)"); gr.addColorStop(1, "rgba(255,248,235,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }));
const starT = () => once("star", () => tex(128, 128, (g) => { g.translate(64, 64); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 20); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128);
  g.fillStyle = "#FFFFFF"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 9 : 62; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }));
const heartT = () => once("heart", () => tex(128, 128, (g) => { const s = 110, cx = 64, cy = 64; g.fillStyle = "#FF3B6B"; g.beginPath(); g.moveTo(cx, cy + 0.42 * s); g.bezierCurveTo(cx - 0.62 * s, cy, cx - 0.42 * s, cy - 0.5 * s, cx, cy - 0.22 * s);
  g.bezierCurveTo(cx + 0.42 * s, cy - 0.5 * s, cx + 0.62 * s, cy, cx, cy + 0.42 * s); g.fill(); g.lineWidth = 7; g.strokeStyle = "#FFFFFF"; g.stroke(); g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(42, 44, 10, 7, -0.6, 0, 7); g.fill(); }));
const fmt = (n: number) => n >= 1000 ? `${(Math.round(n / 100) / 10).toFixed(1)}K` : `${Math.round(n)}`;
// wooden comment sign (in-world): name, text, heart + count
const signT = (n: number) => once("sign" + fmt(n), () => tex(512, 280, (g) => {
  g.fillStyle = "#F7EBD2"; g.beginPath(); g.roundRect(14, 14, 484, 252, 22); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#8A6A4A"; g.font = `400 40px ${CAPF}`; g.fillText("max_builds commented:", 44, 74);
  g.fillStyle = "#2A1A10"; g.font = `400 84px ${CAPF}`; g.fillText("nice house!", 44, 160);
  g.save(); g.translate(76, 218); g.scale(0.5, 0.5); g.fillStyle = "#FF3B6B"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
  g.fillStyle = "#E0264F"; g.font = `400 66px ${CAPF}`; g.fillText(fmt(n), 118, 242); }));
// neon text (emissive, blooms)
const neonT = (txt: string, col: string, w = 1024, h = 256, size = 150) => once("neon" + txt + col, () => tex(w, h, (g) => { g.font = `400 ${size}px ${CAPF}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = col; g.shadowBlur = 40; g.lineWidth = 16; g.strokeStyle = col; g.strokeText(txt, w / 2, h / 2 + 6); g.shadowBlur = 0; g.fillStyle = `#${new THREE.Color(col).lerp(new THREE.Color("#FFFFFF"), 0.55).getHexString()}`; g.fillText(txt, w / 2, h / 2 + 6); }));
const faceT = () => once("hface", () => tex(512, 256, (g) => { g.fillStyle = "#2A1E14"; [150, 362].forEach((x) => { g.beginPath(); g.ellipse(x, 100, 30, 40, 0, 0, 7); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x - 10, 86, 11, 0, 7); g.fill(); g.fillStyle = "#2A1E14"; });
  g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = "#2A1E14"; g.beginPath(); g.arc(256, 120, 90, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); g.fillStyle = "rgba(255,110,110,0.45)"; [96, 416].forEach((x) => { g.beginPath(); g.ellipse(x, 160, 40, 22, 0, 0, 7); g.fill(); }); }));

// ---------------------------------------------------------------- sky dome
const SKY = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
const skyDome = () => { const m = new THREE.ShaderMaterial({ uniforms: SKY, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 top, hor, bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(hor, bot, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }" });
  const s = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), m); s.renderOrder = -10; return s; };

// ---------------------------------------------------------------- props
type House = { g: THREE.Group; body: THREE.Group; floors: THREE.Group[]; roof: THREE.Group; glass: THREE.MeshStandardMaterial; lamp: THREE.MeshStandardMaterial; blob: THREE.Mesh; w: number; d: number };
const FH = 2.7;
const FLOW = ["#FF4D6D", "#FFD23F", "#FF8FD8", "#B388FF", "#FFFFFF", "#FF7B39"];
const ICO = new THREE.IcosahedronGeometry(1, 0), ICO1 = new THREE.IcosahedronGeometry(1, 1);
const blob = (p: THREE.Object3D, x: number, z: number, sx: number, sz: number, o = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT(), transparent: true, depthWrite: false, opacity: o }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); m.scale.set(sx, sz, 1); m.renderOrder = 1; p.add(m); return m; };
const flowers = (p: THREE.Object3D, x: number, y: number, z: number, w: number, seed: string, n = 6) => { for (let k = 0; k < n; k++) { const m = new THREE.Mesh(ICO, M(FLOW[Math.floor(random(seed + k) * FLOW.length)], 0.6));
  m.scale.setScalar(0.1 + random(seed + "s" + k) * 0.05); m.position.set(x - w / 2 + (k + 0.5) * (w / n), y + random(seed + "y" + k) * 0.08, z + (random(seed + "z" + k) - 0.5) * 0.15); p.add(m); } };
const bush = (p: THREE.Object3D, x: number, z: number, s: number, seed: string) => { [[0, 0.45, 0, 0.6], [0.45, 0.35, 0.1, 0.45], [-0.45, 0.36, -0.05, 0.48]].forEach(([dx, dy, dz, r], k) => { const b = new THREE.Mesh(ICO1, M(["#3E9E46", "#4DB352", "#358C3E"][k], 0.9));
  b.scale.setScalar(r * s); b.position.set(x + dx * s, dy * s, z + dz * s); b.castShadow = true; b.receiveShadow = true; p.add(b); }); flowers(p, x, 0.7 * s, z + 0.35 * s, 1.1 * s, seed, 5); };
const windowAt = (p: THREE.Object3D, x: number, y: number, z: number, glass: THREE.Material, shut: string, seed: string, small = false) => {
  const sc = small ? 0.7 : 1; box(p, 1.32 * sc, 1.28 * sc, 0.12, x, y, z, "#FFFFFF", false); box(p, 1.08 * sc, 1.04 * sc, 0.14, x, y, z + 0.01, glass as any, false);
  box(p, 0.07, 1.04 * sc, 0.17, x, y, z + 0.02, "#FFFFFF", false); box(p, 1.08 * sc, 0.07, 0.17, x, y, z + 0.02, "#FFFFFF", false);
  if (!small) { [-1, 1].forEach((sd) => box(p, 0.4, 1.3, 0.08, x + sd * 0.9, y, z + 0.01, shut, false)); box(p, 1.45, 0.28, 0.36, x, y - 0.78, z + 0.16, "#8B5A33", false); flowers(p, x, y - 0.6, z + 0.2, 1.3, seed); }
};
const house2 = (o: { w: number; d?: number; floors: number; max?: number; col: string; roof: string; door: string; shut: string; seed: string; chimney?: boolean; fence?: boolean; face?: boolean }) => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const w = o.w, d = o.d ?? 5.6, sid = sidingM(o.col);
  const glass = new THREE.MeshStandardMaterial({ color: "#A9DDF7", roughness: 0.15, metalness: 0.1, emissive: new THREE.Color("#FFB55A"), emissiveIntensity: 0 });
  const lamp = new THREE.MeshStandardMaterial({ color: "#FFF1C9", emissive: new THREE.Color("#FFC46B"), emissiveIntensity: 0.3 });
  const floors: THREE.Group[] = [];
  for (let i = 0; i < (o.max ?? o.floors); i++) { const fg = new THREE.Group(); fg.position.y = i * FH; body.add(fg); floors.push(fg);
    box(fg, w, FH, d, 0, FH / 2, 0, sid); [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(fg, 0.22, FH, 0.22, sx * w / 2, FH / 2, sz * d / 2, "#FFFFFF", false)));
    box(fg, w + 0.16, 0.18, d + 0.16, 0, FH - 0.05, 0, "#FFFFFF", false);
    if (i === 0) { const dx = -w * 0.22; box(fg, 1.4, 2.3, 0.12, dx, 1.15, d / 2 + 0.02, "#FFFFFF", false); box(fg, 1.12, 2.08, 0.14, dx, 1.04, d / 2 + 0.03, o.door, false);
      [0.5, 1.45].forEach((yy) => box(fg, 0.8, 0.6, 0.16, dx, yy, d / 2 + 0.04, shade(o.door, -0.08), false)); box(fg, 0.14, 0.14, 0.22, dx + 0.38, 1.05, d / 2 + 0.1, M("#F2C14E", 0.3), false);
      box(fg, 1.8, 0.2, 0.9, dx, 0.1, d / 2 + 0.45, "#D9D2C6"); const aw = new THREE.Mesh(prism(1.9, 0.5, 0.9), roofM(o.roof)); aw.rotation.x = 0; aw.position.set(dx, 2.35, d / 2 + 0.4); aw.castShadow = true; fg.add(aw);
      box(fg, 0.22, 0.34, 0.22, dx + 0.95, 1.9, d / 2 + 0.14, lamp, false);
      if (w > 4.5) windowAt(fg, w * 0.22, 1.55, d / 2 + 0.03, glass, o.shut, o.seed + i + "a"); }
    else [-1, 1].forEach((sd) => windowAt(fg, sd * w * 0.24, 1.45, d / 2 + 0.03, glass, o.shut, o.seed + i + sd)); }
  const roof = new THREE.Group(); body.add(roof); const rh = 1.6 + w * 0.12;
  const rm = new THREE.Mesh(prism(w + 0.9, rh, d + 0.9), roofM(o.roof)); rm.castShadow = true; rm.receiveShadow = true; roof.add(rm);
  box(roof, w + 0.95, 0.16, 0.2, 0, 0.02, d / 2 + 0.47, "#FFFFFF", false);
  if (!o.face) windowAt(roof, 0, rh * 0.38, d / 2 + 0.02, glass, o.shut, o.seed + "r", true);
  else { const fm = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.62, w * 0.31), new THREE.MeshStandardMaterial({ map: faceT(), transparent: true, roughness: 0.6 })); fm.position.set(0, rh * 0.32, d / 2 + 0.47); roof.add(fm); }
  if (o.chimney !== false) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.7, 0.7), brickM()); ch.position.set(w * 0.27, rh * 0.62, -d * 0.12); ch.castShadow = true; roof.add(ch); box(roof, 0.9, 0.16, 0.9, w * 0.27, rh * 0.62 + 0.9, -d * 0.12, "#5A4A44"); }
  const bl = blob(g, 0, 0.6, w + 3.5, d + 3.5, 0.9);
  if (o.fence !== false) { const fz = d / 2 + 2.3; for (let x = -w / 2 - 1.2; x <= w / 2 + 1.2; x += 0.38) { if (Math.abs(x + w * 0.22) < 0.9) continue; const pk = box(g, 0.13, 0.85, 0.07, x, 0.43, fz, "#FFFFFF"); pk.castShadow = false; }
    [-1, 1].forEach((sd) => { const len = w / 2 + 1.2 - (w * 0.22 - (sd < 0 ? -0.9 : 0.9)) * sd; });
    [0.3, 0.68].forEach((yy) => { box(g, w / 2 + 1.2 - (-w * 0.22 + 0.9) + 0.01, 0.08, 0.05, (w / 2 + 1.2 + (-w * 0.22 + 0.9)) / 2, yy, fz - 0.05, "#FFFFFF", false);
      box(g, (-w * 0.22 - 0.9) - (-w / 2 - 1.2), 0.08, 0.05, ((-w * 0.22 - 0.9) + (-w / 2 - 1.2)) / 2, yy, fz - 0.05, "#FFFFFF", false); });
    bush(g, w * 0.32, fz - 0.7, 0.9, o.seed + "b1"); bush(g, -w / 2 - 0.4, fz - 0.8, 0.8, o.seed + "b2"); }
  const H: House = { g, body, floors, roof, glass, lamp, blob: bl, w, d }; setFloors(H, o.floors); return H;
};
const setFloors = (H: House, n: number) => { let y = 0; H.floors.forEach((fl, i) => { const s = Math.max(0, Math.min(1, n - i)); fl.visible = s > 0.001; fl.scale.y = Math.max(0.001, s); fl.position.y = y; y += FH * s; }); H.roof.position.y = y; };
const lampPost = (p: THREE.Object3D, x: number, z: number) => { box(p, 0.16, 4.2, 0.16, x, 2.1, z, "#2E3440"); box(p, 0.34, 0.2, 0.34, x, 0.1, z, "#2E3440");
  const lm = new THREE.MeshStandardMaterial({ color: "#FFF4D6", emissive: new THREE.Color("#FFC870"), emissiveIntensity: 0.2 }); box(p, 0.5, 0.55, 0.5, x, 4.45, z, lm, false); box(p, 0.7, 0.12, 0.7, x, 4.78, z, "#2E3440"); return lm; };
const bunting = (p: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, seed: string) => { const n = 16, cols = ["#FF4D6D", "#FFD23F", "#3DB7FF", "#7CE577", "#B388FF"];
  for (let k = 0; k <= n; k++) { const t = k / n, q = a.clone().lerp(b, t); q.y -= Math.sin(Math.PI * t) * 0.9; if (k < n) { const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(0.22, 0); s.lineTo(0, -0.5); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide, roughness: 0.7 })); m.position.copy(q); m.lookAt(q.clone().add(V3(0, 0, 1))); m.rotation.z += (random(seed + k) - 0.5) * 0.2; p.add(m); } }
  const pts = Array.from({ length: 21 }, (_, k) => { const q = a.clone().lerp(b, k / 20); q.y -= Math.sin(Math.PI * k / 20) * 0.9; return q; });
  p.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#3A3A3A" }))); };
const cloud = (p: THREE.Object3D, x: number, y: number, z: number, s: number, seed: string) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(ICO1, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, emissive: new THREE.Color("#FFF2E0"), emissiveIntensity: 0.25 }));
    const a = (k / 7) * Math.PI * 2; b.scale.set(1.6 + random(seed + k), 1.2 + random(seed + "h" + k) * 0.8, 1.4); b.position.set(Math.cos(a) * 2.2 * (k % 2 ? 1 : 0.6), random(seed + "y" + k) * 0.8, Math.sin(a) * 0.8); g.add(b); }
  const fl = new THREE.Mesh(ICO1, g.children[0] instanceof THREE.Mesh ? (g.children[0] as THREE.Mesh).material : undefined); fl.scale.set(4.2, 0.9, 1.8); fl.position.y = -0.6; g.add(fl); return g; };
const mountain = (p: THREE.Object3D, x: number, z: number, r: number, h: number, col: string) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true }));
  m.position.set(x, h / 2 - 0.5, z); p.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, h * 0.3, 7), new THREE.MeshStandardMaterial({ color: "#F4F7FF", roughness: 1, flatShading: true })); cap.position.set(x, h - 0.5 - h * 0.15 + 0.05, z); p.add(cap); };

// ---------------------------------------------------------------- world
const HC: [string, string, string, string][] = [["#FF9F6B", "#B23A48", "#3D5A80", "#2E86AB"], ["#7DD3FC", "#3D5A80", "#FF6B6B", "#F25F5C"], ["#FFD166", "#8D5A97", "#2A9D8F", "#264653"], ["#C3A6FF", "#5C4B51", "#FFB4A2", "#6D597A"],
  ["#F7B2D9", "#2A9D8F", "#4361EE", "#3A0CA3"], ["#9BE7A0", "#B23A48", "#F4A261", "#E76F51"], ["#FFF1E0", "#3D5A80", "#E63946", "#457B9D"]];
const buildAll = () => {
  const R = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), grassM()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; R.add(ground);
  const road = box(R, 300, 0.04, 6, 0, 0.02, 0, asphM() as any, false); road.receiveShadow = true;
  for (let x = -148; x < 150; x += 4) box(R, 1.8, 0.05, 0.2, x, 0.05, 0, "#FFF3C4", false);
  [4.25, -4.25].forEach((z) => { const s = box(R, 300, 0.22, 2.5, 0, 0.11, z, walkM() as any, false); s.receiveShadow = true; box(R, 300, 0.26, 0.2, 0, 0.13, z - Math.sign(z) * 1.25, "#C9C1B2", false); });
  const houses: Record<string, House> = {}; const glassAll: THREE.MeshStandardMaterial[] = [], lamps: THREE.MeshStandardMaterial[] = [];
  for (const side of [-1, 1]) for (let i = -6; i <= 6; i++) { const x = i * 11 + (side > 0 ? 5.5 : 0); if (side < 0 && (i === 0 || i === 2)) continue;
    const c = HC[Math.abs(i * 3 + (side > 0 ? 2 : 0)) % HC.length], r = (k: string) => random(`h${side}${i}${k}`);
    const H = house2({ w: 5.6 + r("w") * 1.6, floors: 1 + Math.floor(r("f") * 2.2), col: c[0], roof: c[1], door: c[2], shut: c[3], seed: `h${side}${i}`, fence: Math.abs(x) < 50 });
    H.g.position.set(x, 0, side * 10); H.g.rotation.y = side > 0 ? Math.PI : 0; R.add(H.g); glassAll.push(H.glass); lamps.push(H.lamp); houses[`${side}${i}`] = H;
    if (Math.abs(x) < 60) tree(R, x + 5.5, side * 7.2, `t${side}${i}`, 0.85 + r("ts") * 0.3); }
  const max = house2({ w: 6.2, floors: 1, max: 4, col: "#7DD3FC", roof: "#E63946", door: "#FFD166", shut: "#1D3557", seed: "max" }); max.g.position.set(0, 0, -10); R.add(max.g); glassAll.push(max.glass); lamps.push(max.lamp);
  const rip = house2({ w: 4.2, d: 4.4, floors: 1, col: "#FFD84D", roof: "#2A9D8F", door: "#2A9D8F", shut: "#2A9D8F", seed: "rip", chimney: false, face: true }); rip.g.position.set(22, 0, -10); R.add(rip.g); glassAll.push(rip.glass); lamps.push(rip.lamp);
  const lampMs: THREE.MeshStandardMaterial[] = []; const posts: THREE.Vector3[] = [];
  for (let x = -55; x <= 60; x += 13) { if (Math.abs(x - 22) < 3) continue; [-5.2, 5.2].forEach((z) => { lampMs.push(lampPost(R, x, z)); posts.push(V3(x, 4.6, z)); }); }
  for (let k = 0; k + 2 < posts.length; k += 2) { if (posts[k].x > 40) continue; bunting(R, posts[k], posts[k + 2], "bn" + k); }
  // background
  [[-120, -170, 45, 60, "#7F8FD6"], [-40, -200, 60, 80, "#8A84D9"], [60, -185, 50, 66, "#7C95DB"], [150, -170, 55, 58, "#8E86D4"], [-180, -150, 40, 44, "#8C9AE0"], [10, -230, 70, 95, "#9A90DD"]].forEach(([x, z, r, h, c]) => mountain(R, x as number, z as number, r as number, h as number, c as string));
  for (let k = 0; k < 40; k++) { const x = -160 + k * 8 + random("fx" + k) * 4, z = -60 - random("fz" + k) * 40; tree(R, x, z, "bg" + k, 1.4 + random("fs" + k)); }
  const clouds = [cloud(R, -40, 42, -120, 3, "c1"), cloud(R, 30, 50, -140, 3.6, "c2"), cloud(R, 90, 40, -110, 2.8, "c3"), cloud(R, -100, 46, -100, 3.2, "c4"), cloud(R, 5, 36, -90, 2.2, "c5")];
  // fx pools
  const spr = (map: THREE.Texture, add = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; R.add(s); return s; };
  const puffs = Array.from({ length: 40 }, () => spr(puffT())), hearts = Array.from({ length: 40 }, () => spr(heartT())), stars = Array.from({ length: 40 }, () => spr(starT(), true)), flies = Array.from({ length: 30 }, () => spr(softT(), true));
  const confetti = Array.from({ length: 60 }, (_, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.28), new THREE.MeshStandardMaterial({ color: FLOW[k % FLOW.length], side: THREE.DoubleSide, emissive: new THREE.Color(FLOW[k % FLOW.length]), emissiveIntensity: 0.3 })); m.visible = false; R.add(m); return m; });
  // comment sign in Max's yard
  const sign = new THREE.Group(); sign.position.set(3.6, 0, -6.4); R.add(sign);
  [-1, 1].forEach((sd) => { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), woodM()); pm.position.set(sd * 1.15, 1.15, -0.05); pm.castShadow = true; sign.add(pm); });
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.5, 0.12), [woodM(), woodM(), woodM(), woodM(), new THREE.MeshStandardMaterial({ map: signT(12), roughness: 0.7 }), woodM()]); board.position.set(0, 1.75, 0); board.castShadow = true; sign.add(board);
  // neon signs
  const neon = (txt: string, col: string, w: number, h: number, tw = 1024, th = 256, ts = 150) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: neonT(txt, col, tw, th, ts), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(2.2, 2.2, 2.2) })); m.renderOrder = 3; return m; };
  const plate = (w: number, h: number, x: number, y: number, z: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), new THREE.MeshStandardMaterial({ color: "#1C1530", roughness: 0.5 })); b.position.set(x, y, z); R.add(b); return b; };
  plate(1.72, 0.5, 23.12, 2.2, -10 + 2.2 + 0.08); const ripSign = neon("RIP_WE1RD", "#38F2FF", 1.68, 0.46, 1024, 280, 190); ripSign.position.set(23.12, 2.2, -10 + 2.2 + 0.13); R.add(ripSign);
  plate(1.3, 0.95, 23.12, 1.25, -10 + 2.2 + 0.08); const hiSign = neon("hi!", "#FF4FD8", 1.26, 0.92, 512, 372, 300); hiSign.position.set(23.12, 1.25, -10 + 2.2 + 0.13); R.add(hiSign);
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.55), woodM()); box1.castShadow = true; R.add(box1);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: "#C8955B", roughness: 0.8 })); box2.castShadow = true; R.add(box2);
  // sun / moon
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(5, 3.6, 2.2), toneMapped: false, depthWrite: false, fog: false, transparent: true })); sun.scale.setScalar(70); R.add(sun);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(2.4, 2.6, 3.4), toneMapped: false, depthWrite: false, fog: false, transparent: true })); moon.scale.setScalar(34); R.add(moon);
  const starsBg = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 600 }, (_, k) => { const a = random("sa" + k) * Math.PI - Math.PI, e = 0.15 + random("se" + k) * 1.2; return [Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400][k % 3]; }).map((_, k, arr) => arr[k]), 3)),
    new THREE.PointsMaterial({ color: "#FFFFFF", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  { const pos: number[] = []; for (let k = 0; k < 500; k++) { const a = -Math.PI * random("sa" + k), e = 0.12 + random("se" + k) * 1.1; pos.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400); }
    starsBg.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); }
  R.add(starsBg);
  const pl = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight("#FFB65C", 0, 16, 1.6); R.add(l); return l; });
  return { R, houses, max, rip, glassAll, lamps, lampMs, puffs, hearts, stars, flies, confetti, sign, board, ripSign, hiSign, box1, box2, sun, moon, starsBg, clouds, pl };
};

// ---------------------------------------------------------------- moods
type Mood = { top: string; hor: string; bot: string; sun: number; sunC: string; hemi: number; hemiS: string; hemiG: string; fog: string; exp: number; win: number; lamp: number; sunDir: [number, number, number]; stars: number };
const GOLD: Mood = { top: "#3C8DF0", hor: "#FFD9A8", bot: "#7FB069", sun: 2.5, sunC: "#FFD9A6", hemi: 1.0, hemiS: "#A8D8FF", hemiG: "#7A9A4A", fog: "#F6D9B8", exp: 0.95, win: 0, lamp: 0.15, sunDir: [-0.55, 0.42, 0.5], stars: 0 };
const SUNSET: Mood = { top: "#5B5FC7", hor: "#FF9E6B", bot: "#6B5A7A", sun: 2.6, sunC: "#FF9C6B", hemi: 1.0, hemiS: "#C79BFF", hemiG: "#6B4A5A", fog: "#E89A86", exp: 1.05, win: 0.8, lamp: 0.6, sunDir: [-0.7, 0.12, -0.35], stars: 0.1 };
const NIGHT: Mood = { top: "#141A5A", hor: "#5E45A8", bot: "#241E48", sun: 0.9, sunC: "#9DB0FF", hemi: 0.75, hemiS: "#7C8CFF", hemiG: "#3A2E6A", fog: "#3E3480", exp: 0.95, win: 3.2, lamp: 4.0, sunDir: [0.35, 0.65, 0.45], stars: 1 };
const mixMood = (a: Mood, b: Mood, t: number): Mood => { const c = (x: string, y: string) => `#${new THREE.Color(x).lerp(new THREE.Color(y), t).getHexString()}`; const n = (x: number, y: number) => lerp(x, y, t);
  return { top: c(a.top, b.top), hor: c(a.hor, b.hor), bot: c(a.bot, b.bot), sun: n(a.sun, b.sun), sunC: c(a.sunC, b.sunC), hemi: n(a.hemi, b.hemi), hemiS: c(a.hemiS, b.hemiS), hemiG: c(a.hemiG, b.hemiG), fog: c(a.fog, b.fog), exp: n(a.exp, b.exp), win: n(a.win, b.win), lamp: n(a.lamp, b.lamp),
    sunDir: [n(a.sunDir[0], b.sunDir[0]), n(a.sunDir[1], b.sunDir[1]), n(a.sunDir[2], b.sunDir[2])], stars: n(a.stars, b.stars) }; };

// ---------------------------------------------------------------- post FX (DOF + bloom + grade)
const GradeShader = { uniforms: { tDiffuse: { value: null }, sat: { value: 1.2 }, con: { value: 1.06 }, vig: { value: 0.25 }, tint: { value: new THREE.Vector3(1, 1, 1) }, lift: { value: new THREE.Vector3(0, 0, 0) }, grain: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, vig, grain; uniform vec3 tint, lift; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,sat); c=(c-0.5)*con+0.5; c=c*tint+lift*(1.0-c);
    vec2 d=vUv-0.5; d.x*=0.62; c*=1.0-vig*smoothstep(0.2,0.75,length(d)*1.35); c+= (h(vUv*1000.0+grain)-0.5)*0.018; gl_FragColor=vec4(clamp(c,0.0,1.0),1.0); }` };
type Post = { focus: number; ap: number; maxb: number; bloom: number; thr: number; sat: number; con: number; vig: number; tint: [number, number, number]; lift: [number, number, number] };
const PostFX: React.FC<{ p: Post; f: number }> = ({ p, f }) => {
  const { gl, scene, camera, size } = useThree();
  const P = React.useMemo(() => { const rt = new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(gl, rt); comp.setPixelRatio(1); comp.setSize(size.width, size.height);
    const rp = new RenderPass(scene, camera), bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.001, maxblur: 0.006 });
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.6, 0.55, 1.0), grade = new ShaderPass(GradeShader);
    comp.addPass(rp); comp.addPass(bokeh); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(grade); return { comp, rp, bokeh, bloom, grade }; }, [gl, scene, size.width, size.height]);
  P.rp.camera = camera; (P.bokeh as any).camera = camera; const bu = (P.bokeh as any).uniforms; bu.focus.value = p.focus; bu.aperture.value = p.ap; bu.maxblur.value = p.maxb;
  bu.nearClip.value = (camera as THREE.PerspectiveCamera).near; bu.farClip.value = (camera as THREE.PerspectiveCamera).far; bu.aspect.value = size.width / size.height;
  P.bokeh.enabled = p.maxb > 0; P.bloom.strength = p.bloom; P.bloom.threshold = p.thr; P.bloom.radius = 0.55;
  const u = P.grade.uniforms; u.sat.value = p.sat; u.con.value = p.con; u.vig.value = p.vig; u.tint.value.set(...p.tint); u.lift.value.set(...p.lift); u.grain.value = f * 0.37;
  useFrame(() => { P.comp.render(); }, 1);
  return null;
};

// ---------------------------------------------------------------- looks
const RIPL: Look = { skin: "#F2C9A0", hair: "#F5D547", shirt: "#F4F4F4", pants: "#2D3142", shoe: "#2B2B33", style: "spiky", pat: "hoodie", iris: "#3DAA5A" };
const LUKA: Look = { skin: "#D9A47C", hair: "#2B1B12", shirt: "#3FB950", pants: "#22324A", shoe: "#FFFFFF", cap: "#2F6BFF", pat: "stripe", iris: "#4A2A18" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (p: number[], l: number[], fov: number): Cam => ({ p: V3(p[0], p[1], p[2]), l: V3(l[0], l[1], l[2]), fov });
const lc = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const POST0: Post = { focus: 12, ap: 0.0012, maxb: 0.006, bloom: 0.32, thr: 1.5, sat: 1.2, con: 1.1, vig: 0.3, tint: [1.04, 1.0, 0.95], lift: [0, 0, 0.01] };

// house landing (FOLL)
const LAND = 48, GROW = [106, 113, 120];
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.35; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const W = buildAll(); const R: Record<string, Rig> = { max: makeRig(LOOK.me), rip: makeRig(RIPL), luka: makeRig(LUKA) };
    Object.values(R).forEach((r) => { r.root.rotation.order = "YXZ"; r.neck.scale.setScalar(1.16); W.R.add(r.root); r.bat.visible = false; });
    const rb2 = Object.fromEntries(Object.entries(R).map(([k, r]) => [k, blob(W.R, 0, 0, 1.6, 1.3, 0.8)]));
    const sky = skyDome(); W.R.add(sky);
    const sunL = new THREE.DirectionalLight("#FFD9A6", 3); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); const sc = sunL.shadow.camera as THREE.OrthographicCamera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 200;
    sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#A8D8FF", "#7A9A4A", 1.2); const rim = new THREE.DirectionalLight("#FFE3C0", 1.2);
    return { W, R, rb2, sky, sunL, hemi, rim }; }, []);
  const { W, R, rb2, sunL, hemi, rim } = B;
  const { k, t, u, s, e } = shotAt(f);
  // ---- defaults
  let mood: Mood = GOLD; let post: Post = { ...POST0 }; let cam = C([0, 3, 8], [0, 2, -6], 50); let shake = 0;
  Object.values(R).forEach((r) => (r.root.visible = false)); Object.values(rb2).forEach((b) => (b.visible = false));
  [...W.puffs, ...W.hearts, ...W.stars, ...W.flies].forEach((s) => (s.visible = false)); W.confetti.forEach((m) => (m.visible = false));
  W.box1.visible = false; W.box2.visible = false; W.sign.visible = f >= 63;
  const P = (n: string, p: Pose, sq = 1) => { const r = R[n]; r.root.visible = true; pose(r, { pct: 50, batO: 0, ...p }); r.bat.visible = false; r.root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rb2[n].visible = true; rb2[n].position.set(p.x, 0.04, p.z); const hgt = p.y ?? 0; rb2[n].scale.set(1.6 / (1 + hgt * 0.5), 1.3 / (1 + hgt * 0.5), 1); (rb2[n].material as THREE.MeshBasicMaterial).opacity = 0.8 / (1 + hgt); };
  // ---- Max's house state (drop + growth), valid in all day shots
  const H = W.max; let drop = 0, sq = 1;
  { const fall = sm(LAND - 9, LAND, f); drop = f < LAND ? 24 * (1 - fall * fall) : 0; if (f < LAND - 9) drop = 999;
    const tl = f - LAND; if (tl >= 0) sq = 1 - 0.3 * Math.exp(-tl / 5) * Math.cos(tl * 0.62); }
  let fl = 1; GROW.forEach((g0) => { const tg = f - g0; if (tg >= 0) fl += Math.min(1, 1 - Math.exp(-tg / 1.6) * Math.cos(tg * 0.9)); });
  setFloors(H, fl); { let gs = 1; GROW.forEach((g0) => { const tg = f - g0; if (tg >= 0 && tg < 14) gs *= 1 + 0.12 * Math.exp(-tg / 3) * Math.sin(tg * 0.9); }); sq *= gs; }
  H.g.visible = drop < 900; H.body.position.y = drop; H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  H.blob.scale.set((H.w + 3.5) * (drop > 0 ? lerp(0.3, 1, sm(LAND - 9, LAND, f)) : 1), (H.d + 3.5) * (drop > 0 ? lerp(0.3, 1, sm(LAND - 9, LAND, f)) : 1), 1);
  // sign counter + hearts
  { const n = f < 66 ? 12 : Math.round(12 * Math.pow(9800 / 12, sm(66, 100, f))); const bm = (W.board.material as THREE.Material[])[4] as THREE.MeshStandardMaterial; const tx = signT(n); if (bm.map !== tx) { bm.map = tx; bm.needsUpdate = true; } }
  const fxP = (pool: THREE.Sprite[], i: number, pos: THREE.Vector3, sc: number, op: number) => { const s0 = pool[i % pool.length]; s0.visible = true; s0.position.copy(pos); s0.scale.setScalar(sc); (s0.material as THREE.SpriteMaterial).opacity = op; };
  // dust ring at landing / growth pops
  const dust = (t0: number, cx: number, cz: number, rad: number, n: number, off: number) => { const tt = f - t0; if (tt < 0 || tt > 26) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + random("da" + q) * 0.3, rr = rad + tt * (0.12 + random("dr" + q) * 0.1);
    fxP(W.puffs, off + q, V3(cx + Math.cos(a) * rr * 1.1, 0.4 + tt * 0.03 + random("dy" + q) * 0.4, cz + Math.sin(a) * rr * 0.9), 1.2 + tt * 0.09, (1 - tt / 26) * 0.95); } };
  dust(LAND, 0, -10, 3.4, 24, 0); GROW.forEach((g0, gi) => dust(g0, 0, -10, 3.6, 8, 24 + gi * 5));
  { const tt = f - LAND; if (tt >= 0 && tt < 46) W.confetti.forEach((m, q) => { m.visible = true; const a = random("ca" + q) * Math.PI * 2, v = 0.12 + random("cv" + q) * 0.14, vy = 0.35 + random("cy" + q) * 0.25;
    m.position.set(Math.cos(a) * v * tt, Math.max(0.05, 4.5 + vy * tt - 0.016 * tt * tt), -10 + Math.sin(a) * v * tt * 0.8 + 2); m.rotation.set(tt * 0.3 + q, tt * 0.21 * (q % 3), q); }); }
  { const tt = f - 64; if (tt >= 0 && f < 106) for (let q = 0; q < 26; q++) { const life = 30, born = q * 1.5, a = tt - born; if (a < 0 || a > life) continue;
    fxP(W.hearts, q, V3(3.6 + (random("hx" + q) - 0.5) * 2.4 + Math.sin(a * 0.25 + q) * 0.2, 2.4 + a * 0.09, -6.3 + random("hz" + q) * 0.3), 0.32 + 0.1 * Math.sin(Math.min(1, a / 5) * Math.PI / 2), Math.min(1, a / 3) * (1 - sm(life - 8, life, a))); } }
  // night state (windows, lamps)
  const lampOn = (m: Mood) => { W.glassAll.forEach((g, q) => { const th = 0.15 + random("wo" + q) * 0.8; g.emissiveIntensity = m.win * sm(th - 0.05, th + 0.05, m.win / 3.2); g.color.set(m.win > 1 ? "#FFE2B0" : "#A9DDF7"); });
    W.lamps.forEach((l) => (l.emissiveIntensity = 0.3 + m.lamp * 0.8)); W.lampMs.forEach((l, q) => (l.emissiveIntensity = m.lamp * sm(0.1 + random("lo" + q) * 0.15, 0.3, m.lamp / 4))); };
  let ripOn = 0, hiOn = 0;
  // ---- shots
  if (k === "OPEN") { cam = lc(C([-34, 30, 30], [4, 0, -8], 46), C([-20, 17, 17], [2, 1, -8], 46), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(2, 0, -8)), ap: 0.004, maxb: 0.009 };
    P("max", { x: 1.6, z: -5.0, ry: 0.2, expr: "happy", ph: 0, A: 0 }); }
  if (k === "FOLL") { const tl = f - LAND; cam = lc(C([6.2, 0.7, -0.6], [0.6, 3.4, -9], 74), C([5.4, 0.8, -1.6], [0.4, 3.6, -9], 74), ez(u));
    const jump = tl > 4 && tl < 20 ? Math.sin(((tl - 4) / 16) * Math.PI) * 1.1 : 0; const land = tl >= 20 && tl < 26 ? 1 - 0.18 * Math.sin(((tl - 20) / 6) * Math.PI) : tl > 1 && tl <= 5 ? 1 - 0.2 * Math.sin(((tl - 1) / 4) * Math.PI) : 1;
    P("max", { x: 2.6, z: -4.9, y: jump, ry: tl < 0 ? Math.PI + 0.4 : lerp(Math.PI + 0.4, 0.55, sm(0, 8, tl)), expr: tl < 2 ? "shocked" : "happy", nod: tl < 0 ? -0.35 : 0.05,
      shL: tl > 2 ? [-2.9, -0.35] : [-0.4, -0.3], shR: tl > 2 ? [-2.9, 0.35] : [-0.4, 0.3], lean: tl < 0 ? -0.08 : 0 }, land);
    shake = tl >= 0 ? 0.32 * Math.exp(-tl / 4) : 0; post = { ...post, focus: cam.p.distanceTo(V3(2.6, 1.6, -4.9)), ap: 0.0015, maxb: 0.005 }; }
  if (k === "MORE") { cam = lc(C([5.6, 1.3, -1.6], [3.5, 1.35, -6.4], 54), C([4.8, 1.35, -2.8], [3.55, 1.4, -6.4], 50), ez(u));
    P("max", { x: 1.4, z: -5.3, ry: 0.4, expr: "grin", A: 0, shR: [-0.3, 0.9 + 0.25 * Math.sin(f * 0.3)] }); post = { ...post, focus: cam.p.distanceTo(V3(3.6, 1.75, -6.4)), ap: 0.003, maxb: 0.008 }; }
  if (k === "BIG") { cam = lc(C([2.6, 0.5, -0.6], [0, 5.5, -10], 80), C([3.0, 0.45, 0.2], [0, 7.2, -10], 82), ez(u));
    P("max", { x: -0.9, z: -4.4, ry: Math.PI - 0.35, expr: "shocked", nod: -0.4, shL: [-1.2, -1.0], shR: [-1.2, 1.0], lean: -0.1 });
    shake = GROW.reduce((a, g0) => a + (f >= g0 ? 0.16 * Math.exp(-(f - g0) / 3) : 0), 0); post = { ...post, focus: 11, ap: 0.0008, maxb: 0.003 }; }
  if (k === "DUSK") { const q = sm(0, 1, u); mood = q < 0.5 ? mixMood(GOLD, SUNSET, q * 2) : mixMood(SUNSET, NIGHT, (q - 0.5) * 2);
    cam = lc(C([-30, 3.0, 1.6], [14, 3.0, -4.5], 48), C([-27, 3.2, 1.6], [14, 3.4, -4.5], 48), u); post = { ...post, focus: 30, ap: 0.0006, maxb: 0.003 }; }
  if (k === "WALK") { mood = NIGHT; const x0 = lerp(8.5, 16.5, u); cam = lc(C([x0 + 0.75, 2.0, 3.9], [x0 + 0.05, 1.75, -4.8], 47), C([x0 + 0.95, 2.0, 4.1], [x0 + 0.15, 1.75, -4.8], 47), u);
    const ph = f * 0.42; P("rip", { x: x0 + 0.6, z: -4.5, ry: Math.PI / 2, A: 0.55, ph, shL: [-1.25, -0.1], shR: [-1.25, 0.1], expr: "happy", bob: 0.07 });
    P("luka", { x: x0 - 1.4, z: -4.0, ry: Math.PI / 2, A: 0.55, ph: ph + 1.3, expr: "grin", shL: [0.15 * Math.sin(ph + 1.3), -0.12] });
    { const ha = V3(0, 0, 0), hb = V3(0, 0, 0); R.rip.root.updateMatrixWorld(true); R.rip.hL.getWorldPosition(ha); R.rip.hR.getWorldPosition(hb);
      W.box1.visible = true; W.box1.position.copy(ha).add(hb).multiplyScalar(0.5).add(V3(0.2, 0.3, 0)); W.box1.rotation.set(0, 0, 0); W.box1.scale.set(1.15, 1.35, Math.max(1, (ha.distanceTo(hb) - 0.2) / 0.55));
      R.luka.root.updateMatrixWorld(true); R.luka.hL.getWorldPosition(hb); W.box2.visible = true; W.box2.scale.set(0.75, 0.9, 0.28); W.box2.rotation.set(0, 0, 0); W.box2.position.copy(hb).add(V3(0, -0.22, 0.12)); } post = { ...post, focus: cam.p.distanceTo(V3(x0 + 0.6, 1.5, -4.5)), ap: 0.002, maxb: 0.007 };
    for (let q = 0; q < 30; q++) fxP(W.flies, q, V3(x0 - 6 + random("fx" + q) * 14 + Math.sin(f * 0.05 + q) * 0.5, 0.6 + random("fy" + q) * 2.5 + Math.sin(f * 0.07 + q * 2) * 0.3, -2.5 - random("fz" + q) * 7), 0.22, 0.5 + 0.5 * Math.sin(f * 0.15 + q)); }
  if (k === "RIP") { mood = NIGHT; cam = lc(C([22.4, 1.75, -0.4], [22.3, 2.15, -8], 50), C([22.4, 1.8, -1.5], [22.25, 2.05, -8], 50), ez(u));
    ripOn = f < 252 ? 0 : f < 255 ? 1 : f < 257 ? 0.15 : 1; const tw = sm(262, 272, f);
    P("rip", { x: 20.95, z: -6.9, ry: lerp(Math.PI, 0.25, tw), expr: tw > 0.5 ? "grin" : "happy", shR: tw > 0.6 ? [-0.2, 2.3 + 0.35 * Math.sin(f * 0.45)] : [-0.3, 0.1] });
    W.box1.visible = true; W.box1.scale.set(1, 1, 1); W.box1.rotation.set(0, 0.3, 0); W.box1.position.set(20.0, 0.28, -7.0); post = { ...post, focus: cam.p.distanceTo(V3(21.4, 1.6, -6.9)), ap: 0.0016, maxb: 0.006 }; }
  if (k === "FACE") { mood = NIGHT; ripOn = 1; cam = lc(C([22.3, 2.25, -4.55], [21.4, 2.15, -6.9], 72), C([22.15, 2.2, -4.95], [21.4, 2.15, -6.9], 70), ez(u));
    P("rip", { x: 21.4, z: -6.9, ry: 0.32, expr: "grin", nod: 0.05 * Math.sin(f * 0.2), turnHead: 0.05, shR: [-0.2, 2.3 + 0.4 * Math.sin(f * 0.45)] }); post = { ...post, focus: cam.p.distanceTo(V3(21.4, 2.2, -6.9)), ap: 0.006, maxb: 0.01 }; }
  if (k === "HI") { mood = NIGHT; ripOn = 1; hiOn = f < 335 ? 0 : f < 337 ? 1 : f < 339 ? 0.2 : 1; cam = lc(C([24.6, 1.9, -2.6], [22.7, 1.8, -7.6], 50), C([24.1, 1.85, -3.6], [22.8, 1.75, -7.6], 46), ez(u));
    P("rip", { x: 20.95, z: -6.9, ry: 0.6, expr: "grin", shR: [-0.2, 2.3 + 0.4 * Math.sin(f * 0.45)] }); post = { ...post, focus: cam.p.distanceTo(V3(22.5, 1.6, -7.5)), ap: 0.0015, maxb: 0.005 };
    { const tt = f - 335; if (tt >= 0 && tt < 28) for (let q = 0; q < 18; q++) { const a = (q / 18) * Math.PI * 2, rr = 0.3 + tt * 0.06; fxP(W.stars, q, V3(23.12 + Math.cos(a) * rr * 1.3, 1.25 + Math.sin(a) * rr, -7.6), 0.35 * (1 - tt / 28) + 0.1, 1 - tt / 28); } } }
  if (k !== "DUSK" && mood === NIGHT) post = { ...post, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
  if (k === "DUSK") post = { ...post, bloom: lerp(0.32, 0.6, u), thr: lerp(1.5, 1.3, u) };
  lampOn(mood);
  (W.ripSign.material as THREE.MeshBasicMaterial).opacity = ripOn; W.ripSign.visible = ripOn > 0.01; (W.ripSign.material as THREE.MeshBasicMaterial).color.setScalar(1.5 * ripOn + 0.01);
  (W.hiSign.material as THREE.MeshBasicMaterial).opacity = hiOn; W.hiSign.visible = hiOn > 0.01; (W.hiSign.material as THREE.MeshBasicMaterial).color.setScalar(1.6 * hiOn + 0.01);
  // lights from mood
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize(); const night = mood.stars > 0.6;
  sunL.color.set(mood.sunC); sunL.intensity = mood.sun; sunL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); sunL.target.position.copy(cam.l); sunL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.color.set(night ? "#B48CFF" : "#FFE3C0"); rim.intensity = night ? 1.0 : 1.0; }
  W.sun.position.copy(V3(-0.55, Math.max(-0.05, mood.sunDir[1] * 0.6), -0.8).normalize().multiplyScalar(380)); W.sun.visible = !night; (W.sun.material as THREE.SpriteMaterial).color.setRGB(5, lerp(2.2, 3.6, sm(0.1, 0.4, mood.sunDir[1])), lerp(1.2, 2.2, sm(0.1, 0.4, mood.sunDir[1])));
  W.moon.position.set(120, 150, -330); W.moon.visible = mood.stars > 0.3; (W.moon.material as THREE.SpriteMaterial).opacity = sm(0.3, 0.9, mood.stars);
  (W.starsBg.material as THREE.PointsMaterial).opacity = mood.stars * 0.9;
  W.clouds.forEach((c, q) => { c.position.x += 0; c.children.forEach((m) => { const mm = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; mm.emissive.set(night ? "#3A3570" : "#FFE6CC"); mm.emissiveIntensity = night ? 0.4 : 0.3; }); });
  // street point lights near camera at night
  { const lit = W.lampMs.map((m, q) => ({ q, d: 0 })); const posts: THREE.Vector3[] = []; for (let x = -55; x <= 60; x += 13) if (Math.abs(x - 22) >= 3) [-5.2, 5.2].forEach((z) => posts.push(V3(x, 4.2, z)));
    const near = posts.map((p, q) => ({ p, q, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); W.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = mood.lamp * 1.0 * (W.lampMs[near[q].q].emissiveIntensity / Math.max(0.01, mood.lamp)); }); }
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), night ? 40 : 70, night ? 260 : 380);
  // camera
  const cm = camera as THREE.PerspectiveCamera; const sx = shake * (random("sx" + f) - 0.5), sy = shake * (random("sy" + f) - 0.5);
  cm.position.copy(cam.p).add(V3(sx, sy, 0)); cm.lookAt(cam.l.clone().add(V3(sx * 0.6, sy * 0.6, 0))); cm.fov = cam.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={sunL} /><primitive object={sunL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={W.R} /><PostFX p={post} f={f} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["follower", "followers", "house", "likes", "comment", "bigger", "real", "rip", "weird", "hi"]);
const disp = (w: string) => { const c = w.toLowerCase().replace(/[.,?!:"“”…\\]/g, ""); if (c === "rip") return "RIP"; if (c === "weird") return "WE1RD"; return w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”\\]/g, "").toUpperCase(); };
const Word: React.FC<{ f: number }> = ({ f }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0 || i > 37) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : LT_T; const end = Math.min(nxt, MW[i][2] + 12, 352); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.7, 1.1, t / 3) : t < 6 ? lerp(1.1, 1, (t - 3) / 3) : 1, rot = ((i * 37) % 7) - 3;
  const txt = disp(w), c0 = w.toLowerCase().replace(/[.,?!:"“”…\\]/g, ""); const col = KEYW.has(c0) ? "#FFE14D" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", transform: `scale(${sc}) rotate(${rot * 0.6}deg)` }}>
    <span style={{ fontFamily: CAPF, fontSize: txt.length > 9 ? 92 : 108, color: col, WebkitTextStroke: "12px #121018", paintOrder: "stroke fill", textShadow: "0 7px 0 #121018, 0 12px 18px rgba(0,0,0,0.35)", letterSpacing: 1 }}>{txt}</span></div>);
};
// comic sound word with jagged burst
const Burst: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string }> = ({ f, a, txt, x, y, rot, col, bg }) => {
  const t = f - a; if (t < 0 || t > 18) return null; const sc = t < 4 ? lerp(0.2, 1.25, ease(t / 4)) : t < 8 ? lerp(1.25, 1, (t - 4) / 4) : 1 + (t - 8) * 0.01; const o = 1 - sm(14, 18, t);
  const pts = Array.from({ length: 24 }, (_, k) => { const ang = (k / 24) * Math.PI * 2, r = k % 2 ? 150 + 20 * random(txt + k) : 240 + 30 * random(txt + "o" + k); return `${300 + Math.cos(ang) * r * 1.25},${220 + Math.sin(ang) * r * 0.85}`; }).join(" ");
  return (<div style={{ position: "absolute", left: x - 300, top: y - 220, width: 600, height: 440, opacity: o, transform: `scale(${sc}) rotate(${rot}deg)` }}>
    <svg width="600" height="440" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={bg} stroke="#121018" strokeWidth="12" strokeLinejoin="round" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAPF, fontSize: 150, color: col, WebkitTextStroke: "14px #121018", paintOrder: "stroke fill", textShadow: "0 8px 0 #121018" }}>{txt}</div></div>);
};
export const LookTest: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const endO = sm(352, 365, f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
    <Burst f={f} a={LAND} txt="BOOM!" x={560} y={330} rot={-8} col="#FFE14D" bg="#FF4D3D" />
    <Burst f={f} a={GROW[0]} txt="BOING!" x={600} y={330} rot={7} col="#FFFFFF" bg="#3DB7FF" />
    {ok ? <Word f={f} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.10)" }} /> : null}
    {f >= 352 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
    {still === undefined ? <Audio src={staticFile("looktest_audio.wav")} /> : null}
  </AbsoluteFill>);
};
