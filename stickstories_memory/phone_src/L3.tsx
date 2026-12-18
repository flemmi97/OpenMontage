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
import { MW } from "./L3Words";

// "Houses made of likes 3 – That's me" (Look v2)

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


// ---------------------------------------------------------------- generic comment sign texture (wood card)
const commentT = (name: string, txt: string, n: number, k = "") => once("cm" + name + txt + n + k, () => tex(512, 300, (g) => {
  g.fillStyle = "#F7EBD2"; g.beginPath(); g.roundRect(14, 14, 484, 272, 22); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 10; g.stroke();
  g.fillStyle = name ? "#8A6A4A" : "#A89A8A"; g.font = `400 ${name.length > 14 ? 38 : 44}px ${CAPF}`; g.fillText(name ? name : "? ? ?", 44, 78);
  g.fillStyle = "#2A1A10"; let fs = 76; g.font = `400 ${fs}px ${CAPF}`; while (g.measureText(txt).width > 430 && fs > 30) { fs -= 2; g.font = `400 ${fs}px ${CAPF}`; }
  const lines = txt.split("\n"); lines.forEach((l, i) => g.fillText(l, 44, 160 + i * (fs + 6) - (lines.length - 1) * 26));
  g.save(); g.translate(76, 244); g.scale(0.5, 0.5); g.fillStyle = n > 0 ? "#FF3B6B" : "#B8AEA4"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
  g.fillStyle = n > 0 ? "#E0264F" : "#9A9088"; g.font = `400 62px ${CAPF}`; g.fillText(String(n), 118, 266); }));
const boardT = (lines: string[], k: string, bg = "#F7EBD2", fg = "#2A1A10", size = 70) => once("bd" + k, () => tex(512, 320, (g) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(14, 14, 484, 292, 22); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 10; g.stroke(); g.textAlign = "center";
  lines.forEach((l, i) => { g.fillStyle = i === 0 ? "#B0442A" : fg; g.font = `400 ${i === 0 ? size * 0.62 : size}px ${CAPF}`; g.fillText(l, 256, 90 + i * (size + 12) - (i === 0 ? 0 : 10)); }); }));
const plateT = (txt: string, glow = 0) => once("pl" + txt + glow, () => tex(256, 96, (g) => { g.fillStyle = "#EDE6D8"; g.fillRect(0, 0, 256, 96); g.strokeStyle = "#5A4A3A"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 88);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = glow ? "#E0264F" : "#6A6058"; let fs = 62; g.font = `400 ${fs}px ${CAPF}`; while (g.measureText(txt).width > 228) { fs -= 2; g.font = `400 ${fs}px ${CAPF}`; } g.fillText(txt, 128, 52); }));

const signPost = (R: THREE.Object3D, x: number, z: number, mat: THREE.Material, w = 2.7, h = 1.6) => { const s = new THREE.Group(); s.position.set(x, 0, z); R.add(s);
  [-1, 1].forEach((sd) => { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.3, 0.16), woodM()); pm.position.set(sd * (w / 2 - 0.2), 1.15, -0.05); pm.castShadow = true; s.add(pm); });
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [woodM(), woodM(), woodM(), woodM(), mat, woodM()]); board.position.set(0, 1.75, 0); board.castShadow = true; s.add(board); return { g: s, board, mat: mat as THREE.MeshStandardMaterial }; };

// ---------------------------------------------------------------- special houses
const miniMansion = () => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const W = 2.6, D = 2.2, FHm = 0.92; const floors: THREE.Group[] = [];
  const wall = sidingM("#FFF4FA"), gold = new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.85, roughness: 0.25, emissive: new THREE.Color("#FFB800"), emissiveIntensity: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: "#A9DDF7", roughness: 0.15, emissive: new THREE.Color("#FFC46B"), emissiveIntensity: 0 });
  for (let i = 0; i < 4; i++) { const fg = new THREE.Group(); body.add(fg); floors.push(fg);
    box(fg, W, FHm, D, 0, FHm / 2, 0, wall); box(fg, W + 0.14, 0.09, D + 0.14, 0, FHm - 0.03, 0, gold, false);
    [-1.12, -0.38, 0.38, 1.12].forEach((cx) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, FHm - 0.1, 10), M("#FFFFFF", 0.4)); c.position.set(cx, FHm / 2, D / 2 + 0.18); c.castShadow = true; fg.add(c); });
    if (i === 0) { box(fg, 0.46, 0.66, 0.06, -0.6, 0.34, D / 2 + 0.02, "#C2185B", false); box(fg, 0.07, 0.07, 0.08, -0.45, 0.34, D / 2 + 0.06, gold, false);
      box(fg, 0.62, 0.5, 0.05, 0.75, 0.48, D / 2 + 0.02, glass, false); box(fg, 0.7, 0.06, 0.07, 0.75, 0.2, D / 2 + 0.04, gold, false); }
    else [-0.6, 0.6].forEach((wx) => { box(fg, 0.42, 0.46, 0.05, wx, 0.46, D / 2 + 0.02, glass, false); box(fg, 0.5, 0.05, 0.07, wx, 0.21, D / 2 + 0.04, gold, false); }); }
  const roof = new THREE.Group(); body.add(roof); const rm = new THREE.Mesh(prism(W + 0.5, 0.95, D + 0.5), roofM("#7B61FF")); rm.castShadow = true; roof.add(rm);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshStandardMaterial({ color: "#FF5FA2", side: THREE.DoubleSide })); flag.position.set(0.22, 1.45, 0); roof.add(flag); box(roof, 0.03, 0.75, 0.03, 0, 1.25, 0, gold, false);
  // chandelier (inside the big window)
  const ch = new THREE.Group(); ch.position.set(0.75, 0.6, D / 2 + 0.1); floors[0].add(ch); const chm = new THREE.MeshStandardMaterial({ color: "#FFE9A0", emissive: new THREE.Color("#FFD36B"), emissiveIntensity: 2.2, toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 16), gold); ring.rotation.x = Math.PI / 2; ch.add(ring); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(ICO, chm); b.scale.setScalar(0.03); b.position.set(Math.cos(k) * 0.13, 0.03, Math.sin(k) * 0.13); ch.add(b); }
  // golden gate + low fence
  const gate = new THREE.Group(); gate.position.set(0, 0, D / 2 + 2.4); g.add(gate);
  for (let x = -1.6; x <= 1.61; x += 0.16) { const bar = box(gate, 0.04, Math.abs(x) < 0.5 ? 0.85 - Math.abs(x) * 0.25 : 0.5, 0.04, x, Math.abs(x) < 0.5 ? (0.85 - Math.abs(x) * 0.25) / 2 : 0.25, 0, gold, false); void bar; }
  box(gate, 3.3, 0.05, 0.05, 0, 0.48, 0, gold, false); [-0.52, 0.52].forEach((x) => { box(gate, 0.12, 0.95, 0.12, x, 0.47, 0, gold, false); const b = new THREE.Mesh(ICO1, gold); b.scale.setScalar(0.09); b.position.set(x, 1.0, 0); gate.add(b); });
  // tiny fountain
  const fo = new THREE.Group(); fo.position.set(1.25, 0, D / 2 + 0.75); g.add(fo); const st = M("#E6E2F0", 0.6);
  const bas = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.14, 18), st); bas.position.y = 0.07; fo.add(bas); const wat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 18), new THREE.MeshStandardMaterial({ color: "#6FD3FF", emissive: new THREE.Color("#3FA9FF"), emissiveIntensity: 0.4, roughness: 0.1 })); wat.position.y = 0.14; fo.add(wat);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 10), st); col.position.y = 0.28; fo.add(col); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.05, 14), st); bowl.position.y = 0.43; fo.add(bowl);
  const bl = blob(g, 0, 0.3, W + 2.2, D + 2.4, 0.85);
  const H = { g, body, floors, roof, glass, ch, gate, fo, bl, FHm };
  return H; };
const setMini = (H: ReturnType<typeof miniMansion>, n: number) => { let y = 0; H.floors.forEach((fl, i) => { const s = Math.max(0, Math.min(1, n - i)); fl.visible = s > 0.001; fl.scale.y = Math.max(0.001, s); fl.position.y = y; y += H.FHm * s; }); H.roof.position.y = y; };

const greyHouse = () => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const W = 3.4, Hh = 2.9, D = 3.4; const gm = M("#8A8F98", 0.9);
  const b = box(body, W, Hh, D, 0, Hh / 2, 0, gm); b.receiveShadow = true; box(body, W + 0.3, 0.22, D + 0.3, 0, Hh + 0.11, 0, "#6E737C");
  const door = box(body, 0.9, 1.75, 0.08, 0, 0.88, D / 2 + 0.02, "#5E636C", false);
  const doorGlow = new THREE.MeshStandardMaterial({ color: "#3A3E46", emissive: new THREE.Color("#FFB55A"), emissiveIntensity: 0 }); const dg = box(body, 0.78, 1.62, 0.06, 0, 0.84, D / 2 + 0.05, doorGlow, false); void dg;
  const wins: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
  [[-1.05, 1.75], [1.05, 1.75], [0, 2.45]].forEach(([x, y], k) => { const mat = new THREE.MeshStandardMaterial({ color: "#FFE2B0", emissive: new THREE.Color("#FFB04A"), emissiveIntensity: 2.6, toneMapped: false });
    const m = new THREE.Mesh(k === 2 ? new THREE.CircleGeometry(0.28, 20) : new THREE.PlaneGeometry(0.72, 0.72), mat); m.position.set(x, y, D / 2 + 0.03); body.add(m);
    const fr = new THREE.Mesh(k === 2 ? new THREE.RingGeometry(0.28, 0.36, 20) : new THREE.PlaneGeometry(0.86, 0.86), M("#FFFFFF", 0.5)); fr.position.set(x, y, D / 2 + 0.02); body.add(fr); wins.push({ m, mat }); (m as any).fr = fr; });
  const bl = blob(g, 0, 0.3, W + 2.4, D + 2.4, 0.9);
  return { g, body, wins, doorGlow, door, bl, W, D, Hh }; };

const tower = (R: THREE.Object3D, x: number, z: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; R.add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.5, 12, 24), sidingM("#4F7CFF")); c.position.y = 6; c.castShadow = true; c.receiveShadow = true; g.add(c);
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.08 + (3 - k) * 0.12, 2.12 + (3 - k) * 0.12, 0.35, 24), M("#FFFFFF", 0.5)); r.position.y = 2.6 + k * 2.6; g.add(r); }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 24), M("#22305C", 0.6)); top.position.y = 12.2; g.add(top);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; box(g, 0.25, 0.8, 0.25, Math.cos(a) * 2.4, 12.85, Math.sin(a) * 2.4, "#22305C", false); }
  const head = new THREE.Group(); head.position.set(x, 14.2, z); R.add(head); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.6, 18), M("#2B2D36", 0.5)); hd.rotation.x = Math.PI / 2; head.add(hd);
  const lensM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.9, 2.4), toneMapped: false }); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), lensM); lens.position.z = 0.81; head.add(lens);
  box(g, 0.3, 1.8, 0.3, 0, 13.3, 0, "#2B2D36", false); box(g, 1.3, 2.2, 0.14, 0, 1.1, 2.45, "#7A4A2C");
  [5.2, 7.8, 10.2].forEach((y) => { const r = 2.5 - (y / 12) * 0.5; const wm = new THREE.MeshStandardMaterial({ color: "#FFE2B0", emissive: new THREE.Color("#FFB04A"), emissiveIntensity: 1.6 }); box(g, 0.8, 1.1, 0.14, 0, y, r + 0.02, wm, false); });
  const beamG = new THREE.ConeGeometry(1, 1, 28, 1, true); beamG.translate(0, -0.5, 0);
  const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: "#FFF2B3", transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); beam.renderOrder = 3; R.add(beam);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ map: softT(), color: "#FFF0B0", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 3; R.add(disc);
  const spot = new THREE.SpotLight("#FFF2C8", 0, 0, 0.08, 0.5, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0008; spot.position.set(x, 14.2, z); R.add(spot); R.add(spot.target);
  return { g, head, beam, disc, spot, lensM }; };

// ---------------------------------------------------------------- world
const HC: [string, string, string, string][] = [["#FF9F6B", "#B23A48", "#3D5A80", "#2E86AB"], ["#7DD3FC", "#3D5A80", "#FF6B6B", "#F25F5C"], ["#FFD166", "#8D5A97", "#2A9D8F", "#264653"], ["#C3A6FF", "#5C4B51", "#FFB4A2", "#6D597A"],
  ["#F7B2D9", "#2A9D8F", "#4361EE", "#3A0CA3"], ["#9BE7A0", "#B23A48", "#F4A261", "#E76F51"], ["#FFF1E0", "#3D5A80", "#E63946", "#457B9D"]];
const WX = 11, CX = 33, MX = 44, RX = 22, TX = 16.5, NX = 55; // watcher lot, Caden, Melody, RIP, Luka tower (side +1), next lot
const buildAll = () => {
  const R = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), grassM()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; R.add(ground);
  const road = box(R, 300, 0.04, 6, 0, 0.02, 0, asphM() as any, false); road.receiveShadow = true;
  for (let x = -148; x < 150; x += 4) box(R, 1.8, 0.05, 0.2, x, 0.05, 0, "#FFF3C4", false);
  [4.25, -4.25].forEach((z) => { const s = box(R, 300, 0.22, 2.5, 0, 0.11, z, walkM() as any, false); s.receiveShadow = true; box(R, 300, 0.26, 0.2, 0, 0.13, z - Math.sign(z) * 1.25, "#C9C1B2", false); });
  const glassAll: THREE.MeshStandardMaterial[] = [], lamps: THREE.MeshStandardMaterial[] = [];
  for (const side of [-1, 1]) for (let i = -6; i <= 6; i++) { const x = i * 11 + (side > 0 ? 5.5 : 0); if (side < 0 && [0, 1, 2, 3, 4, 5].includes(i)) continue; if (side > 0 && i === 1) continue;
    const c = HC[Math.abs(i * 3 + (side > 0 ? 2 : 0)) % HC.length], r = (k: string) => random(`h${side}${i}${k}`);
    const H = house2({ w: 5.6 + r("w") * 1.6, floors: 1 + Math.floor(r("f") * 2.2), col: c[0], roof: c[1], door: c[2], shut: c[3], seed: `h${side}${i}`, fence: Math.abs(x) < 50 });
    H.g.position.set(x, 0, side * 10); H.g.rotation.y = side > 0 ? Math.PI : 0; R.add(H.g); glassAll.push(H.glass); lamps.push(H.lamp);
    if (Math.abs(x) < 60) tree(R, x + 5.5, side * 7.2, `t${side}${i}`, 0.85 + r("ts") * 0.3); }
  [WX, CX, MX, NX].forEach((x, k) => tree(R, x + 5.5, -7.2, "tl" + k, 0.9));
  const max = house2({ w: 6.2, floors: 1, max: 4, col: "#7DD3FC", roof: "#E63946", door: "#FFD166", shut: "#1D3557", seed: "max" }); max.g.position.set(0, 0, -10); R.add(max.g); glassAll.push(max.glass); lamps.push(max.lamp);
  const rip = house2({ w: 4.2, d: 4.4, floors: 1, col: "#FFD84D", roof: "#2A9D8F", door: "#2A9D8F", shut: "#2A9D8F", seed: "rip", chimney: false, face: true }); rip.g.position.set(RX, 0, -10); R.add(rip.g); glassAll.push(rip.glass); lamps.push(rip.lamp);
  const cad = house2({ w: 4.0, d: 4.4, floors: 1, col: "#FF9A52", roof: "#3D5A80", door: "#FFD166", shut: "#3D5A80", seed: "cad", chimney: true }); cad.g.position.set(CX, 0, -10); R.add(cad.g); glassAll.push(cad.glass); lamps.push(cad.lamp);
  // RIP's waving door (hinged panel over the static door) + glove hand
  const rDoor = new THREE.Group(); rDoor.position.set(RX - 0.924 - 0.56, 0, -10 + 2.2 + 0.1); R.add(rDoor); box(rDoor, 1.12, 2.08, 0.1, 0.56, 1.04, 0, "#2A9D8F", false);
  [0.5, 1.45].forEach((yy) => box(rDoor, 0.8, 0.6, 0.06, 0.56, yy, 0.06, "#23877D", false)); const glove = new THREE.Group(); glove.position.set(0.94, 1.05, 0.12); rDoor.add(glove);
  box(glove, 0.26, 0.24, 0.12, 0, 0, 0, "#FFFFFF", false); [-0.09, -0.03, 0.03, 0.09].forEach((fx) => box(glove, 0.05, 0.18, 0.1, fx, 0.2, 0, "#FFFFFF", false));
  const mini = miniMansion(); mini.g.position.set(MX, 0, -10); R.add(mini.g);
  const grey = greyHouse(); grey.g.position.set(WX, 0, -10); R.add(grey.g);
  const tw = tower(R, TX, 10);
  const lampMs: THREE.MeshStandardMaterial[] = []; const posts: THREE.Vector3[] = [];
  for (let x = -55; x <= 60; x += 13) { if (Math.abs(x - 22) < 3) continue; [-5.2, 5.2].forEach((z) => { if (z > 0 && Math.abs(x - TX) < 4) return; if (z < 0 && [-3, 10, 36, 49].includes(x)) return; lampMs.push(lampPost(R, x, z)); posts.push(V3(x, 4.6, z)); }); }
  for (let k = 0; k + 2 < posts.length; k += 2) { if (posts[k].x > 40 || posts[k].x < -40) continue; bunting(R, posts[k], posts[k + 2], "bn" + k); }
  [[-120, -170, 45, 60, "#7F8FD6"], [-40, -200, 60, 80, "#8A84D9"], [60, -185, 50, 66, "#7C95DB"], [150, -170, 55, 58, "#8E86D4"], [-180, -150, 40, 44, "#8C9AE0"], [10, -230, 70, 95, "#9A90DD"], [110, 190, 60, 70, "#8A84D9"], [-60, 200, 55, 60, "#7F8FD6"]].forEach(([x, z, r, h, c]) => mountain(R, x as number, z as number, r as number, h as number, c as string));
  for (let k = 0; k < 40; k++) { const x = -160 + k * 8 + random("fx" + k) * 4, z = -60 - random("fz" + k) * 40; tree(R, x, z, "bg" + k, 1.4 + random("fs" + k)); }
  for (let k = 0; k < 30; k++) { const x = -120 + k * 8 + random("gx" + k) * 4, z = 40 + random("gz" + k) * 30; tree(R, x, z, "bh" + k, 1.3 + random("gs" + k)); }
  const clouds = [cloud(R, -40, 42, -120, 3, "c1"), cloud(R, 30, 50, -140, 3.6, "c2"), cloud(R, 90, 40, -110, 2.8, "c3"), cloud(R, -100, 46, -100, 3.2, "c4"), cloud(R, 5, 36, -90, 2.2, "c5"), cloud(R, 40, 38, 110, 3, "c6")];
  const spr = (map: THREE.Texture, add = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; R.add(s); return s; };
  const puffs = Array.from({ length: 50 }, () => spr(puffT())), hearts = Array.from({ length: 40 }, () => spr(heartT())), stars = Array.from({ length: 40 }, () => spr(starT(), true)), flies = Array.from({ length: 30 }, () => spr(softT(), true));
  const drops = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(ICO, new THREE.MeshStandardMaterial({ color: "#9FE3FF", emissive: new THREE.Color("#5FC8FF"), emissiveIntensity: 0.8 })); m.scale.setScalar(0.025); m.visible = false; R.add(m); return m; });
  const confetti = Array.from({ length: 60 }, (_, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.28), new THREE.MeshStandardMaterial({ color: FLOW[k % FLOW.length], side: THREE.DoubleSide, emissive: new THREE.Color(FLOW[k % FLOW.length]), emissiveIntensity: 0.3 })); m.visible = false; R.add(m); return m; });
  // signs
  const maxSign = signPost(R, 3.6, -6.4, new THREE.MeshStandardMaterial({ map: commentT("max_builds commented:", "nice house!", 12), roughness: 0.7 }));
  const cSign = signPost(R, CX + 2.4, -6.6, new THREE.MeshStandardMaterial({ map: commentT("Caden", "Mee", 0), roughness: 0.7 }));
  const mSign = signPost(R, MX + 2.9, -6.6, new THREE.MeshStandardMaterial({ map: commentT("melody..powell", "can i have a\nmansion pleaseee", 0), roughness: 0.7 }), 2.9, 1.7);
  const wSign = signPost(R, WX + 2.4, -6.6, new THREE.MeshStandardMaterial({ map: commentT("", "", 0), roughness: 0.7 }));
  const rule = signPost(R, -2.6, -6.5, new THREE.MeshStandardMaterial({ map: boardT(["TOWN RULE", "MORE LIKES =", "BIGGER HOUSE"], "rule"), roughness: 0.7 }), 2.8, 1.75);
  const next = signPost(R, NX, -7.4, new THREE.MeshStandardMaterial({ map: boardT(["FREE LOT", "YOUR", "HOUSE?"], "next"), roughness: 0.7 }), 2.4, 1.5);
  // handheld sign (watcher)
  const hSign = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.74, 0.06), [woodM(), woodM(), woodM(), woodM(), new THREE.MeshStandardMaterial({ map: commentT("", "Hey, that's me.", 0, "h"), roughness: 0.7 }), woodM()]); hSign.castShadow = true; hSign.visible = false; R.add(hSign);
  // mailbox (watcher lot)
  const mail = new THREE.Group(); mail.position.set(WX - 2.3, 0, -7.2); R.add(mail); box(mail, 0.12, 1.1, 0.12, 0, 0.55, 0, "#5A4A3A"); const mb = box(mail, 0.5, 0.42, 0.72, 0, 1.28, 0, "#3D5A80"); void mb;
  const flagM = box(mail, 0.04, 0.32, 0.12, 0.28, 1.42, -0.12, "#E63946", false);
  const plateM = new THREE.MeshStandardMaterial({ map: plateT(""), roughness: 0.6 }); const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.21), plateM); plate.position.set(0, 1.28, 0.37); mail.add(plate);
  // neon RIP
  const neon = (txt: string, col: string, w: number, h: number, tw2 = 1024, th = 256, ts = 150) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: neonT(txt, col, tw2, th, ts), transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) })); m.renderOrder = 3; return m; };
  const nplate = (w: number, h: number, x: number, y: number, z: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), new THREE.MeshStandardMaterial({ color: "#1C1530", roughness: 0.5 })); b.position.set(x, y, z); R.add(b); return b; };
  nplate(1.72, 0.5, RX + 1.12, 2.2, -10 + 2.2 + 0.08); const ripSign = neon("RIP_WE1RD", "#38F2FF", 1.68, 0.46, 1024, 280, 190); ripSign.position.set(RX + 1.12, 2.2, -10 + 2.2 + 0.13); R.add(ripSign);
  // sun / moon / stars
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(5, 3.6, 2.2), toneMapped: false, depthWrite: false, fog: false, transparent: true })); sun.scale.setScalar(70); R.add(sun);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(2.4, 2.6, 3.4), toneMapped: false, depthWrite: false, fog: false, transparent: true })); moon.scale.setScalar(34); R.add(moon);
  const starsBg = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#FFFFFF", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  { const pos: number[] = []; for (let k = 0; k < 900; k++) { const a = random("sa" + k) * Math.PI * 2, e = 0.12 + random("se" + k) * 1.1; pos.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400); }
    starsBg.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); } R.add(starsBg);
  const pl = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight("#FFB65C", 0, 16, 1.6); R.add(l); return l; });
  const warm = new THREE.PointLight("#FFB65C", 0, 9, 1.4); R.add(warm);
  return { R, max, rip, cad, mini, grey, tw, rDoor, glove, glassAll, lamps, lampMs, posts, puffs, hearts, stars, flies, drops, confetti, maxSign, cSign, mSign, wSign, rule, next, hSign, mail, flagM, plateM, ripSign, sun, moon, starsBg, clouds, pl, warm };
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


// ---------------------------------------------------------------- looks / camera helpers
const RIPL: Look = { skin: "#F2C9A0", hair: "#F5D547", shirt: "#F4F4F4", pants: "#2D3142", shoe: "#2B2B33", style: "spiky", pat: "hoodie", iris: "#3DAA5A" };
const LUKA: Look = { skin: "#D9A47C", hair: "#2B1B12", shirt: "#3FB950", pants: "#22324A", shoe: "#FFFFFF", cap: "#2F6BFF", pat: "stripe", iris: "#4A2A18" };
const CADEN: Look = { skin: "#C98E66", hair: "#1E1A1A", shirt: "#FF8A3D", pants: "#2D3142", shoe: "#FFFFFF", style: "messy", pat: "hoodie", iris: "#3A2A20" };
const MEL: Look = { skin: "#F5D0B5", hair: "#FF7EB6", shirt: "#B388FF", pants: "#4A3B6B", shoe: "#FFFFFF", style: "long", long: true, pat: "plain", iris: "#7A4AD9" };
const GREYL: Look = { skin: "#5E636C", hair: "#4A4F58", shirt: "#4A4F58", pants: "#2F333B", shoe: "#22252B", style: "none", pat: "plain", iris: "#5E636C" };
const GREY2: Look = { skin: "#8A8F99", hair: "#5A5F68", shirt: "#5A5F68", pants: "#3A3E46", shoe: "#2A2D33", style: "none", pat: "plain", iris: "#4FA8FF" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (p: number[], l: number[], fov: number): Cam => ({ p: V3(p[0], p[1], p[2]), l: V3(l[0], l[1], l[2]), fov });
const lc = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const POST0: Post = { focus: 12, ap: 0.0012, maxb: 0.006, bloom: 0.32, thr: 1.5, sat: 1.2, con: 1.1, vig: 0.3, tint: [1.04, 1.0, 0.95], lift: [0, 0, 0.01] };
const PINK = mixMood(GOLD, SUNSET, 0.55);

// ---------------------------------------------------------------- timeline
export const L3_T = 2865;
const SH: [string, number][] = [["AERIAL", 0], ["DROP", 33], ["MORE", 61], ["BIGGER", 112], ["DUSK", 148], ["SIGNS", 178], ["HIM1", 209], ["HIM2", 234],
  ["C_IN", 258], ["C_SIGN", 295], ["C_MAX", 339], ["C_YAY", 377], ["C_LIKES", 416], ["C_DROP", 439], ["C_KNOCK", 488], ["C_JUMP", 550], ["C_NEIGH", 619], ["C_CARE", 663],
  ["M_IN", 694], ["M_SIGN", 747], ["M_MAX", 817], ["M_MIST", 877], ["M_RULE", 905], ["M_TWO", 956], ["M_BUILT", 1005], ["M_DOG", 1051], ["M_GATE", 1094], ["M_FOUNT", 1121], ["M_CHAND", 1146],
  ["M_WEIRD", 1198], ["M_EEE", 1250], ["M_GROW", 1306], ["M_TALL", 1373], ["M_CRAWL", 1444], ["M_LOVE", 1478],
  ["W_DARK", 1507], ["W_NONAME", 1561], ["W_NOTH", 1601], ["W_HEY", 1652], ["W_GUY", 1679], ["W_WATCH", 1732], ["W_LIKED", 1774], ["W_SPOT", 1814], ["W_FOUND", 1874], ["W_HOLD", 1901],
  ["X_HEARTS", 1973], ["X_EVER", 2029], ["X_SHOOK", 2043], ["X_POP", 2078], ["X_SMALL", 2144], ["X_NOWIN", 2180], ["X_WALK", 2210], ["X_LIGHT", 2245], ["X_RIP", 2310], ["X_FACE", 2370], ["X_SCARY", 2432], ["X_SHY", 2460],
  ["E_PROB", 2488], ["E_MAIL", 2525], ["E_NONAME", 2573], ["E_YOU", 2619], ["E_DOWN", 2651], ["E_LIKED", 2693], ["E_NEXT", 2756]];
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q; const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : L3_T;
  return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };
const LAND = 48, GROW = [118, 126, 134], SIGNUP = [181, 190, 200], CLAND = 455, CJUMP = 566, MPOP = 1012, EE = [1318, 1336, 1354], GPOP = 2100, WINS = [2252, 2270, 2288];
const eT = (k: number) => once("eT" + k, () => tex(512, 300, (g) => { g.fillStyle = "#F7EBD2"; g.beginPath(); g.roundRect(14, 14, 484, 272, 22); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#8A6A4A"; g.font = `400 44px ${CAPF}`; g.fillText("melody..powell", 44, 78); g.fillStyle = "#2A1A10"; g.font = `400 58px ${CAPF}`; g.fillText("can i have a", 44, 140);
  let x = 44; const parts = ["mansion pleas", "e", "e", "e"]; parts.forEach((p, i) => { const lit = i > 0 && i <= k; g.fillStyle = lit ? "#FF2E7E" : "#2A1A10"; g.font = `400 ${lit ? 72 : 58}px ${CAPF}`; g.fillText(p, x, 204); x += g.measureText(p).width + (i > 0 ? 2 : 0); });
  g.save(); g.translate(76, 244); g.scale(0.5, 0.5); g.fillStyle = "#FF3B6B"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
  g.fillStyle = "#E0264F"; g.font = `400 62px ${CAPF}`; g.fillText("2", 118, 266); }));
const setMap = (m: THREE.MeshStandardMaterial, t: THREE.Texture) => { if (m.map !== t) { m.map = t; m.needsUpdate = true; } };
const HEY = "Hey, that's me.";

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.35; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const W = buildAll(); const R: Record<string, Rig> = { max: makeRig(LOOK.me), rip: makeRig(RIPL), luka: makeRig(LUKA), caden: makeRig(CADEN), mel: makeRig(MEL), wat: makeRig(GREYL), wat2: makeRig(GREY2) };
    Object.values(R).forEach((r) => { r.root.rotation.order = "YXZ"; r.neck.scale.setScalar(1.16); W.R.add(r.root); r.bat.visible = false; });
    const rb2 = Object.fromEntries(Object.entries(R).map(([k]) => [k, blob(W.R, 0, 0, 1.6, 1.3, 0.8)]));
    const sky = skyDome(); W.R.add(sky);
    const sunL = new THREE.DirectionalLight("#FFD9A6", 3); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); const sc = sunL.shadow.camera as THREE.OrthographicCamera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 200;
    sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#A8D8FF", "#7A9A4A", 1.2); const rim = new THREE.DirectionalLight("#FFE3C0", 1.2);
    return { W, R, rb2, sky, sunL, hemi, rim }; }, []);
  const { W, R, rb2, sunL, hemi, rim } = B;
  const { k, t, u } = shotAt(f);
  let mood: Mood = GOLD; let post: Post = { ...POST0 }; let cam = C([0, 3, 8], [0, 2, -6], 50); let shake = 0;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; }); Object.values(rb2).forEach((b) => (b.visible = false));
  [...W.puffs, ...W.hearts, ...W.stars, ...W.flies].forEach((s) => (s.visible = false)); W.confetti.forEach((m) => (m.visible = false)); W.drops.forEach((m) => (m.visible = false)); W.hSign.visible = false; W.mini.gate.visible = true;
  const P = (n: string, p: Pose, sq = 1) => { const r = R[n]; r.root.visible = true; pose(r, { pct: 50, batO: 0, ...p }); r.bat.visible = false; r.root.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    rb2[n].visible = true; rb2[n].position.set(p.x, 0.04, p.z); const hgt = p.y ?? 0; rb2[n].scale.set(1.6 / (1 + Math.abs(hgt) * 0.5), 1.3 / (1 + Math.abs(hgt) * 0.5), 1); (rb2[n].material as THREE.MeshBasicMaterial).opacity = 0.8 / (1 + Math.abs(hgt)); };
  const fxP = (pool: THREE.Sprite[], i: number, pos: THREE.Vector3, sc: number, op: number) => { const s0 = pool[i % pool.length]; s0.visible = true; s0.position.copy(pos); s0.scale.setScalar(sc); (s0.material as THREE.SpriteMaterial).opacity = op; };
  const dust = (t0: number, cx: number, cz: number, rad: number, n: number, off: number, sz = 1.2) => { const tt = f - t0; if (tt < 0 || tt > 26) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + random("da" + q) * 0.3, rr = rad + tt * (0.12 + random("dr" + q) * 0.1) * sz;
    fxP(W.puffs, off + q, V3(cx + Math.cos(a) * rr * 1.1, 0.3 + tt * 0.03 + random("dy" + q) * 0.4 * sz, cz + Math.sin(a) * rr * 0.9), sz * (1 + tt * 0.08), (1 - tt / 26) * 0.95); } };
  const confetti = (t0: number, cx: number, cz: number, y0 = 4.5) => { const tt = f - t0; if (tt >= 0 && tt < 46) W.confetti.forEach((m, q) => { m.visible = true; const a = random("ca" + q) * Math.PI * 2, v = 0.1 + random("cv" + q) * 0.12, vy = 0.3 + random("cy" + q) * 0.25;
    m.position.set(cx + Math.cos(a) * v * tt, Math.max(0.05, y0 + vy * tt - 0.016 * tt * tt), cz + Math.sin(a) * v * tt * 0.8 + 2); m.rotation.set(tt * 0.3 + q, tt * 0.21 * (q % 3), q); }); };
  const sparkle = (t0: number, c: THREE.Vector3, r0: number, n = 14, off = 0, life = 24) => { const tt = f - t0; if (tt < 0 || tt >= life) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2, rr = r0 + tt * 0.04;
    fxP(W.stars, off + q, V3(c.x + Math.cos(a) * rr * 1.3, c.y + Math.sin(a) * rr, c.z + 0.2), 0.3 * (1 - tt / life) + 0.08, 1 - tt / life); } };
  const heartFly = (t0: number, a: THREE.Vector3, b: THREE.Vector3, q: number, dur = 14) => { const tt = f - t0; if (tt < 0 || tt > dur + 6) return; const k2 = Math.min(1, tt / dur), p = a.clone().lerp(b, ez(k2)); p.y += Math.sin(k2 * Math.PI) * 0.8;
    fxP(W.hearts, q, p, tt > dur ? 0.4 + (tt - dur) * 0.08 : 0.4, tt > dur ? 1 - (tt - dur) / 6 : 1); };
  const handSign = (n: string, fwd = 0.16, up = 0.1) => { const r = R[n]; r.root.updateMatrixWorld(true); const ha = V3(0, 0, 0), hb = V3(0, 0, 0); r.hL.getWorldPosition(ha); r.hR.getWorldPosition(hb);
    const ry = r.root.rotation.y; W.hSign.visible = true; W.hSign.position.copy(ha).add(hb).multiplyScalar(0.5).add(V3(Math.sin(ry) * fwd, up, Math.cos(ry) * fwd)); W.hSign.rotation.set(0, ry, 0); };

  // ---- global state: Max's house
  { const H = W.max; let drop = 0, sq = 1; const fall = sm(LAND - 9, LAND, f); drop = f < LAND ? 24 * (1 - fall * fall) : 0; if (f < LAND - 9) drop = 999;
    const tl = f - LAND; if (tl >= 0) sq = 1 - 0.3 * Math.exp(-tl / 5) * Math.cos(tl * 0.62);
    let fl = 1; GROW.forEach((g0) => { const tg = f - g0; if (tg >= 0) fl += Math.min(1, 1 - Math.exp(-tg / 1.6) * Math.cos(tg * 0.9)); });
    setFloors(H, fl); GROW.forEach((g0) => { const tg = f - g0; if (tg >= 0 && tg < 14) sq *= 1 + 0.12 * Math.exp(-tg / 3) * Math.sin(tg * 0.9); });
    H.g.visible = drop < 900; H.body.position.y = drop; H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); H.blob.visible = drop < 900; }
  { const n = f < 64 ? 12 : Math.round(12 * Math.pow(9800 / 12, sm(64, 104, f))); setMap(W.maxSign.mat, commentT("max_builds commented:", "nice house!", n)); }
  // signs rising from the ground
  [W.wSign, W.cSign, W.mSign].forEach((s, i) => { const tt = f - SIGNUP[i]; const y = tt < 0 ? 0.001 : Math.min(1.15, 1 + 0.25 * Math.exp(-tt / 4) * Math.sin(tt * 0.7) + (tt < 6 ? -1 + tt / 6 : 0)); s.g.scale.set(1, Math.max(0.001, y), 1); s.g.visible = tt >= 0; });
  setMap(W.cSign.mat, commentT("Caden", "Mee", f < 420 ? 0 : f < 430 ? 1 : 2));
  setMap(W.mSign.mat, f >= 1250 && f < 1306 ? eT(f < 1262 ? 0 : f < 1276 ? 1 : f < 1290 ? 2 : 3) : commentT("melody..powell", "can i have a\nmansion pleaseee", 2));
  { const nch = f < 1652 ? 0 : Math.min(HEY.length, Math.floor((f - 1652) / 1.3)); setMap(W.wSign.mat, commentT("", HEY.slice(0, nch), 0)); W.wSign.g.visible = W.wSign.g.visible && f < 1874; }
  { const n = f < 1992 ? 0 : f < 2007 ? 1 : 2; setMap((W.hSign.material as THREE.MeshStandardMaterial[])[4], commentT("", HEY, n, "h")); }
  // Caden's house: drop + jumps
  { const H = W.cad; const fall = sm(CLAND - 9, CLAND, f); const drop = f < CLAND - 9 ? 999 : f < CLAND ? 18 * (1 - fall * fall) : 0; let sq = 1, jy = 0; const tl = f - CLAND; if (tl >= 0) sq = 1 - 0.3 * Math.exp(-tl / 5) * Math.cos(tl * 0.62);
    const jump = (j0: number, hgt: number, d = 18) => { const tj = f - j0; if (tj >= -4 && tj < 0) sq *= 1 - 0.18 * Math.sin(((tj + 4) / 4) * Math.PI); if (tj >= 0 && tj < d) jy += Math.sin((tj / d) * Math.PI) * hgt; if (tj >= d && tj < d + 8) sq *= 1 - 0.2 * Math.exp(-(tj - d) / 3) * Math.cos((tj - d) * 0.9); };
    jump(CJUMP, 2.4); [670, 683].forEach((j) => jump(j, 0.7, 11));
    H.g.visible = drop < 900; H.body.position.y = drop + jy; H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); H.blob.scale.set((H.w + 3.5) / (1 + jy * 0.3), (H.d + 3.5) / (1 + jy * 0.3), 1); }
  // mini mansion
  { const H = W.mini; const tp = f - MPOP; H.g.visible = tp >= 0; const s = tp < 0 ? 0 : tp < 6 ? ease(tp / 6) * 1.15 : 1 + 0.15 * Math.exp(-(tp - 6) / 4) * Math.cos((tp - 6) * 0.8); H.g.scale.setScalar(Math.max(0.001, s));
    let n = 1, sq = 1; EE.forEach((e0) => { const te = f - e0; if (te >= 0) n += Math.min(1, 1 - Math.exp(-te / 1.6) * Math.cos(te * 0.9)); if (te >= 0 && te < 14) sq *= 1 + 0.12 * Math.exp(-te / 3) * Math.sin(te * 0.9); }); setMini(H, n); H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    H.ch.rotation.y = f * 0.03; }
  // grey house
  { const H = W.grey; const tp = f - GPOP; H.g.visible = tp > -10; const rise = tp < -10 ? -3.2 : tp < 0 ? lerp(-3.2, 0, ease((tp + 10) / 10)) : 0; let sq = 1; if (tp >= 0) sq = 1 - 0.25 * Math.exp(-tp / 5) * Math.cos(tp * 0.62);
    H.body.position.y = rise; H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); H.bl.visible = tp >= 0;
    H.wins.forEach((w, i) => { const tw = f - WINS[i]; const s = tw < 0 ? 0 : tw < 5 ? ease(tw / 5) * 1.12 : 1 + 0.12 * Math.exp(-(tw - 5) / 3) * Math.cos((tw - 5)); w.m.scale.setScalar(Math.max(0.001, s)); w.m.visible = tw >= 0; ((w.m as any).fr as THREE.Mesh).visible = tw >= 0; ((w.m as any).fr as THREE.Mesh).scale.setScalar(Math.max(0.001, s)); });
    H.doorGlow.emissiveIntensity = 2.2 * sm(2232, 2242, f); }
  // RIP's door: closed until it waves again
  { const wv = f >= 2310 ? sm(2312, 2320, f) : 0; W.rDoor.rotation.y = -wv * (0.55 + 0.4 * Math.sin(f * 0.5)); W.glove.rotation.z = wv * 0.5 * Math.sin(f * 0.6); }
  // mailbox plate
  { const tx = f < 2585 ? plateT("") : f < 2693 ? plateT((f - 2585) % 16 < 10 || f > 2600 ? "? ? ?" : "") : plateT("YOUR NAME?", 1); setMap(W.plateM, tx); W.flagM.rotation.z = f > 2700 ? -0.9 * sm(2700, 2708, f) : 0; }
  // spotlight target (night): sweep, then directed
  let spot: THREE.Vector3 | null = V3(lerp(-10, 50, 0.5 + 0.5 * Math.sin(f * 0.012)), 0, -6.5 + 1.5 * Math.sin(f * 0.031));
  if (f >= 1830 && f < 2756) spot = V3(lerp(32, WX, ez(sm(1830, 1872, f))), 0, lerp(-6.2, -8.2, ez(sm(1830, 1872, f))));
  if (f >= 2756) spot = V3(lerp(WX, NX, ez(sm(2770, 2815, f))), 0, lerp(-8.2, -7.0, ez(sm(2770, 2815, f))));
  let spotOn = 0, wSpot = 0;
  const lampOn = (m: Mood) => { W.glassAll.forEach((g, q) => { const th = 0.15 + random("wo" + q) * 0.8; g.emissiveIntensity = m.win * sm(th - 0.05, th + 0.05, m.win / 3.2); g.color.set(m.win > 1 ? "#FFE2B0" : "#A9DDF7"); });
    W.mini.glass.emissiveIntensity = m.win * 0.8; W.lamps.forEach((l) => (l.emissiveIntensity = 0.3 + m.lamp * 0.8)); W.lampMs.forEach((l, q) => (l.emissiveIntensity = m.lamp * sm(0.1 + random("lo" + q) * 0.15, 0.3, m.lamp / 4))); };
  let ripOn = 1; void ripOn;
  const isW = k.startsWith("W_") || k.startsWith("X_") || k.startsWith("E_");
  // ======================================================== shots
  if (k === "AERIAL") { cam = lc(C([-30, 26, 24], [12, 0, -8], 46), C([-18, 15, 14], [8, 1, -8], 46), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(8, 0, -8)), ap: 0.004, maxb: 0.009 };
    P("max", { x: lerp(-6, -2, u), z: -4.3, ry: Math.PI / 2, A: 0.5, ph: f * 0.4, expr: "happy" }); }
  if (k === "DROP") { const tl = f - LAND; cam = lc(C([6.2, 0.7, -0.6], [0.6, 3.4, -9], 74), C([5.4, 0.8, -1.6], [0.4, 3.6, -9], 74), ez(u));
    const jump = tl > 4 && tl < 20 ? Math.sin(((tl - 4) / 16) * Math.PI) * 1.1 : 0; const land = tl >= 20 && tl < 26 ? 1 - 0.18 * Math.sin(((tl - 20) / 6) * Math.PI) : tl > 1 && tl <= 5 ? 1 - 0.2 * Math.sin(((tl - 1) / 4) * Math.PI) : 1;
    P("max", { x: 2.6, z: -4.9, y: jump, ry: tl < 0 ? Math.PI + 0.4 : lerp(Math.PI + 0.4, 0.55, sm(0, 8, tl)), expr: tl < 2 ? "shocked" : "happy", nod: tl < 0 ? -0.35 : 0.05,
      shL: tl > 2 ? [-2.9, -0.35] : [-0.4, -0.3], shR: tl > 2 ? [-2.9, 0.35] : [-0.4, 0.3], lean: tl < 0 ? -0.08 : 0 }, land);
    shake = tl >= 0 ? 0.32 * Math.exp(-tl / 4) : 0; post = { ...post, focus: cam.p.distanceTo(V3(2.6, 1.6, -4.9)), ap: 0.0015, maxb: 0.005 }; dust(LAND, 0, -10, 3.4, 24, 0); confetti(LAND, 0, -10); }
  if (k === "MORE") { cam = lc(C([5.6, 1.3, -1.6], [3.5, 1.35, -6.4], 54), C([4.8, 1.35, -2.8], [3.55, 1.4, -6.4], 50), ez(u));
    P("max", { x: 1.4, z: -5.3, ry: 0.4, expr: "grin", A: 0, shR: [-0.3, 0.9 + 0.25 * Math.sin(f * 0.3)] }); post = { ...post, focus: cam.p.distanceTo(V3(3.6, 1.75, -6.4)), ap: 0.003, maxb: 0.008 };
    for (let q = 0; q < 24; q++) { const a = t - q * 1.6; if (a < 0 || a > 30) continue; fxP(W.hearts, q, V3(3.6 + (random("hx" + q) - 0.5) * 2.4 + Math.sin(a * 0.25 + q) * 0.2, 2.4 + a * 0.09, -6.3 + random("hz" + q) * 0.3), 0.32, Math.min(1, a / 3) * (1 - sm(22, 30, a))); } }
  if (k === "BIGGER") { cam = lc(C([2.6, 0.5, -0.6], [0, 5.5, -10], 80), C([3.0, 0.45, 0.2], [0, 7.2, -10], 82), ez(u));
    P("max", { x: -0.9, z: -4.4, ry: Math.PI - 0.35, expr: "shocked", nod: -0.4, shL: [-1.2, -1.0], shR: [-1.2, 1.0], lean: -0.1 });
    shake = GROW.reduce((a, g0) => a + (f >= g0 ? 0.16 * Math.exp(-(f - g0) / 3) : 0), 0); post = { ...post, focus: 11, ap: 0.0008, maxb: 0.003 }; GROW.forEach((g0, gi) => dust(g0, 0, -10, 3.6, 8, gi * 8)); }
  if (k === "DUSK") { const q = sm(0, 1, u); mood = q < 0.5 ? mixMood(GOLD, SUNSET, q * 2) : mixMood(SUNSET, NIGHT, (q - 0.5) * 2); spotOn = sm(0.7, 1, u);
    cam = lc(C([-30, 3.0, 1.6], [14, 3.0, -4.5], 48), C([-27, 3.2, 1.6], [14, 3.4, -4.5], 48), u); post = { ...post, focus: 30, ap: 0.0006, maxb: 0.003 }; }
  if (k === "SIGNS") { mood = NIGHT; spotOn = 1; const xs = [WX + 2.4, CX + 2.4, MX + 2.9]; const sx = xs[0] + (xs[1] - xs[0]) * ez(sm(185, 189, f)) + (xs[2] - xs[1]) * ez(sm(195, 199, f)); cam = { p: V3(sx - 0.9, 2.1, -0.6), l: V3(sx, 1.5, -6.6), fov: 50 }; post = { ...post, focus: 6.0, ap: 0.002, maxb: 0.006 };
    SIGNUP.forEach((s0, i) => dust(s0, [WX + 2.4, CX + 2.4, MX + 2.9][i], -6.6, 0.6, 8, i * 8, 0.7)); }
  if (k === "HIM1") { mood = NIGHT; spotOn = 1; spot = V3(lerp(28, 14, u), 0, -7.2); cam = lc(C([8.6, 0.6, -6.6], [TX, 9, 10], 64), C([8.9, 0.6, -6.4], [TX, 10, 10], 64), u); post = { ...post, focus: 18, ap: 0.0005, maxb: 0.002 }; }
  if (k === "HIM2") { mood = NIGHT; spotOn = 1; spot = V3(WX, 0, -8.6); cam = lc(C([WX + 0.6, 1.7, -1.8], [WX, 1.8, -8.6], 40), C([WX + 0.4, 1.9, -4.4], [WX, 2.0, -8.6], 34), ez(u));
    P("wat", { x: WX, z: -8.6, ry: 0, expr: "none", A: 0 }); post = { ...post, focus: cam.p.distanceTo(V3(WX, 2, -8.6)), ap: 0.003, maxb: 0.008 }; shake = 0.02; }
  // ---------------- Caden (morning)
  if (k === "C_IN") { const x = lerp(CX - 3.4, CX - 0.6, sm(0, 0.75, u)); const walk = u < 0.75; cam = lc(C([CX + 0.6, 1.9, -1.6], [CX - 0.8, 1.6, -7.4], 46), C([CX + 0.3, 1.9, -2.2], [CX - 0.6, 1.7, -7.4], 44), ez(u));
    P("caden", { x, z: -7.0, ry: walk ? Math.PI / 2 : 0.2, A: walk ? 0.55 : 0, ph: f * 0.45, expr: "grin", shR: walk ? undefined : [-0.2, 2.4 + 0.4 * Math.sin(f * 0.5)] }); post = { ...post, focus: cam.p.distanceTo(V3(x, 1.6, -7)), ap: 0.002, maxb: 0.006 }; }
  if (k === "C_SIGN" || k === "C_LIKES") { const sx = CX + 2.4; cam = k === "C_SIGN" ? lc(C([sx - 0.6, 2.0, 1.4], [sx - 0.65, 1.6, -6.6], 50), C([sx - 0.6, 1.95, 0.8], [sx - 0.65, 1.6, -6.6], 50), ez(u)) : lc(C([sx, 1.8, -0.1], [sx, 1.74, -6.6], 50), C([sx, 1.78, -0.5], [sx, 1.74, -6.6], 47), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(sx, 1.75, -6.6)), ap: 0.004, maxb: 0.009 };
    if (k === "C_SIGN") P("caden", { x: CX + 0.3, z: -6.5, ry: 0.5, expr: "grin", A: 0, shR: [-0.3, 1.35], shL: [-2.6, -0.3] });
    else { P("caden", { x: CX + 0.6, z: -6.5, ry: 0.5, expr: "happy", A: 0, shL: [-2.9, -0.4], shR: [-2.9, 0.4] }); [420, 430].forEach((h0, q) => { const tt = f - h0; if (tt >= 0 && tt < 16) fxP(W.hearts, q, V3(sx - 0.95 + tt * 0.02, 1.25 + tt * 0.06, -6.45), 0.25 + 0.2 * Math.sin(Math.min(1, tt / 4) * Math.PI / 2), 1 - sm(10, 16, tt)); sparkle(h0, V3(sx - 0.95, 1.25, -6.5), 0.15, 8, q * 8, 12); }); } }
  if (k === "C_MAX") { cam = lc(C([CX - 1.1, 2.15, -1.5], [CX - 1.6, 2.1, -4.3], 44), C([CX - 1.2, 2.15, -2.0], [CX - 1.6, 2.1, -4.3], 40), ez(u));
    P("max", { x: CX - 1.6, z: -4.3, ry: 0.15, expr: "grin", A: 0, shR: [-1.7 - 0.2 * Math.sin(t * 0.3), 0.5], nod: 0.05 * Math.sin(f * 0.25) }); post = { ...post, focus: cam.p.distanceTo(V3(CX - 1.6, 2.1, -4.3)), ap: 0.005, maxb: 0.01 }; }
  if (k === "C_YAY") { const tj = f - 389; const jy = tj >= 0 && tj < 16 ? Math.sin((tj / 16) * Math.PI) * 1.0 : 0; const sq = tj >= -3 && tj < 0 ? 0.85 : tj >= 16 && tj < 21 ? 0.85 : 1;
    cam = lc(C([CX - 0.1, 1.2, -3.4], [CX - 0.6, 2.0, -7], 58), C([CX - 0.2, 1.2, -3.7], [CX - 0.6, 2.1, -7], 56), u);
    P("caden", { x: CX - 0.6, z: -7.0, y: jy, ry: 0.1, expr: tj > 0 ? "grin" : "happy", shL: tj > -2 ? [-2.9, -0.5] : [-0.3, -0.2], shR: tj > -2 ? [-2.9, 0.5] : [-0.3, 0.2] }, sq); post = { ...post, focus: cam.p.distanceTo(V3(CX - 0.6, 2, -7)), ap: 0.003, maxb: 0.008 }; confetti(391, CX - 0.6, -9, 3.2); }
  if (k === "C_DROP") { const tl = f - CLAND; cam = lc(C([CX + 5.2, 1.0, -1.4], [CX, 2.4, -10], 64), C([CX + 4.6, 1.0, -1.8], [CX, 2.6, -10], 64), ez(u));
    P("caden", { x: CX - 2.9, z: -5.8, ry: tl < 0 ? Math.PI - 0.3 : 0.5, expr: tl < 4 ? "shocked" : "grin", shL: tl > 4 ? [-2.9, -0.4] : [-0.5, -0.3], shR: tl > 4 ? [-2.9, 0.4] : [-0.5, 0.3], y: tl > 6 && tl < 20 ? Math.sin(((tl - 6) / 14) * Math.PI) * 0.7 : 0 });
    shake = tl >= 0 ? 0.3 * Math.exp(-tl / 4) : 0; dust(CLAND, CX, -10, 2.6, 20, 0); confetti(CLAND, CX, -10, 3.5); post = { ...post, focus: cam.p.distanceTo(V3(CX, 1.6, -8)), ap: 0.0015, maxb: 0.005 }; }
  if (k === "C_KNOCK") { const dx = CX - 0.88; const wk = sm(0, 26, t); const z = lerp(-4.4, -6.95, wk); const kn = t > 27 ? Math.sin((t - 27) * 0.9) : 0;
    cam = lc(C([CX + 2.4, 1.8, -3.6], [dx, 1.6, -7.4], 52), C([CX + 2.0, 1.7, -4.4], [dx, 1.6, -7.6], 48), ez(u));
    P("luka", { x: dx, z, ry: Math.PI, A: wk < 1 ? 0.5 : 0, ph: f * 0.45, expr: "happy", shR: t > 27 ? [-1.7 + 0.35 * kn, 0.15] : undefined }); post = { ...post, focus: cam.p.distanceTo(V3(dx, 1.6, z)), ap: 0.002, maxb: 0.006 }; }
  if (k === "C_JUMP") { const tj = f - CJUMP; cam = lc(C([CX + 1.6, 1.3, -0.6], [CX, 2.8, -10], 66), C([CX + 2.0, 1.3, 0.6], [CX, 3.2, -10], 68), ez(u));
    const fly = sm(CJUMP, CJUMP + 8, f); P("luka", { x: CX - 0.88 + fly * 0.4, z: lerp(-6.95, -4.6, ez(fly)), y: fly > 0 && fly < 1 ? Math.sin(fly * Math.PI) * 0.6 : 0, ry: Math.PI - fly * 0.4, expr: tj > 0 ? "shocked" : "happy", lean: -0.25 * fly, shL: tj > 0 ? [-2.6, -0.9] : [0, -0.07], shR: tj > 0 ? [-2.6, 0.9] : [-1.6, 0.15] });
    shake = (tj >= 0 && tj < 20 ? 0.06 : 0) + (tj >= 18 ? 0.3 * Math.exp(-(tj - 18) / 4) : 0); dust(CJUMP + 18, CX, -10, 2.6, 14, 0); post = { ...post, focus: cam.p.distanceTo(V3(CX, 1.6, -8)), ap: 0.0012, maxb: 0.004 }; }
  if (k === "C_NEIGH") { const x = lerp(CX - 1.2, CX - 6.5, u); cam = lc(C([CX - 1.0, 1.9, -0.4], [CX - 2.4, 1.6, -4.3], 52), C([CX - 4.6, 1.9, -0.4], [CX - 6.2, 1.6, -4.3], 52), u);
    P("luka", { x, z: -4.3, ry: -Math.PI / 2, A: 0.45, ph: f * 0.4, expr: "grumpy", shL: [-2.9, -0.95], shR: [-2.9, 0.95], nod: 0.1 });
    P("rip", { x: x - 1.6, z: -4.0, ry: Math.PI / 2 + 0.3, A: 0, expr: "worried", shL: [-2.9, -0.95], shR: [-2.9, 0.95] }); post = { ...post, focus: cam.p.distanceTo(V3(x, 1.6, -4.3)), ap: 0.002, maxb: 0.006 }; }
  if (k === "C_CARE") { cam = lc(C([CX - 0.6, 1.7, -1.6], [CX - 1.7, 2.0, -7.4], 50), C([CX - 0.8, 1.7, -2.2], [CX - 1.7, 2.1, -7.4], 48), u); const ph = f * 0.5;
    P("caden", { x: CX - 1.9, z: -6.5, ry: 0.35 + 0.3 * Math.sin(ph * 0.5), expr: "grin", shL: [-2.6 - 0.4 * Math.sin(ph), -0.4], shR: [-2.6 + 0.4 * Math.sin(ph), 0.4], y: Math.abs(Math.sin(ph * 0.5)) * 0.25 });
    confetti(664, CX - 1.0, -9.5, 3.5); post = { ...post, focus: cam.p.distanceTo(V3(CX - 1.9, 1.6, -6.5)), ap: 0.002, maxb: 0.006 }; }
  // ---------------- Melody (golden pink evening)
  if (k.startsWith("M_")) mood = PINK;
  if (k === "M_IN") { const x = lerp(MX - 3.4, MX - 0.7, sm(0, 0.7, u)); const walk = u < 0.7; cam = lc(C([MX + 1.0, 1.9, -1.8], [MX - 0.8, 1.6, -7.4], 46), C([MX + 0.7, 1.9, -2.3], [MX - 0.6, 1.7, -7.4], 44), ez(u));
    P("mel", { x, z: -7.0, ry: walk ? Math.PI / 2 : 0.25, A: walk ? 0.5 : 0, ph: f * 0.45, expr: "happy", shR: walk ? undefined : [-0.3, 2.3 + 0.3 * Math.sin(f * 0.5)] }); post = { ...post, focus: cam.p.distanceTo(V3(x, 1.6, -7)), ap: 0.002, maxb: 0.006 }; }
  if (k === "M_SIGN" || k === "M_TWO" || k === "M_EEE") { const sx = MX + 2.9; const close = k !== "M_SIGN"; cam = close ? lc(C([sx, 1.8, 0.6], [sx, 1.74, -6.6], 50), C([sx, 1.78, 0.15], [sx, 1.74, -6.6], 48), ez(u))
      : lc(C([sx - 0.8, 2.0, 0.8], [sx - 0.9, 1.6, -6.6], 50), C([sx - 0.8, 1.95, 0.0], [sx - 0.9, 1.6, -6.6], 50), ez(u));
    post = { ...post, focus: cam.p.distanceTo(V3(sx, 1.75, -6.6)), ap: 0.004, maxb: 0.009 };
    if (k === "M_SIGN") P("mel", { x: MX + 0.55, z: -6.3, ry: 0.45, expr: "happy", A: 0, shL: [-2.6, -0.3 + 0.15 * Math.sin(f * 0.4)], shR: [-0.15, 0.12], nod: -0.08 + 0.06 * Math.sin(f * 0.3), y: Math.abs(Math.sin(f * 0.25)) * 0.08 });
    if (k === "M_TWO") { [0, 1].forEach((q) => { const tt = t - 6 - q * 8; if (tt >= 0 && tt < 30) fxP(W.hearts, q, V3(sx - 1.05 + q * 0.4, 1.3 + tt * 0.03, -6.4), 0.35, 1 - sm(22, 30, tt)); }); }
    if (k === "M_EEE") [1262, 1276, 1290].forEach((e0, q) => sparkle(e0, V3(sx + 0.55 + q * 0.17, 1.9, -6.5), 0.1, 8, q * 8, 14)); }
  if (k === "M_MAX") { cam = lc(C([MX - 0.9, 2.15, -1.4], [MX - 1.4, 2.1, -4.3], 44), C([MX - 1.0, 2.15, -1.9], [MX - 1.4, 2.1, -4.3], 40), ez(u));
    P("max", { x: MX - 1.4, z: -4.3, ry: 0.2, expr: "grin", A: 0, shR: [-1.75, 0.55], shL: [-0.2, -0.5], lean: -0.06, nod: -0.06 }); post = { ...post, focus: cam.p.distanceTo(V3(MX - 1.4, 2.1, -4.3)), ap: 0.005, maxb: 0.01 }; }
  if (k === "M_MIST") { cam = lc(C([MX - 1.1, 2.15, -1.9], [MX - 1.4, 2.15, -4.3], 42), C([MX - 1.2, 2.17, -2.6], [MX - 1.4, 2.17, -4.3], 30), ez(sm(0, 0.35, u)));
    P("max", { x: MX - 1.4, z: -4.3, ry: 0.2, expr: "shocked", A: 0, shL: [-2.9, -0.8], shR: [-2.9, 0.8], lean: -0.1 }); shake = 0.04; post = { ...post, focus: cam.p.distanceTo(V3(MX - 1.4, 2.1, -4.3)), ap: 0.006, maxb: 0.012 }; }
  if (k === "M_RULE") { cam = lc(C([-2.6, 1.9, 0.2], [-2.6, 1.75, -6.5], 52), C([-2.6, 1.85, -0.9], [-2.6, 1.75, -6.5], 48), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(-2.6, 1.75, -6.5)), ap: 0.004, maxb: 0.009 };
    shake = t < 6 ? 0.08 * (1 - t / 6) : 0; sparkle(s0(905) + 4, V3(-2.6, 1.75, -6.4), 0.9, 16, 0, 22); }
  if (k === "M_BUILT") { const tp = f - MPOP; cam = lc(C([MX - 2.8, 1.5, -2.6], [MX + 0.3, 1.0, -9.6], 50), C([MX - 2.5, 1.45, -3.0], [MX + 0.3, 1.0, -9.6], 48), ez(u));
    P("mel", { x: MX + 1.9, z: -7.3, ry: -0.55, expr: tp > 2 ? "grin" : "shocked", shL: tp > 3 ? [-2.9, -0.4] : [-0.4, -0.3], shR: tp > 3 ? [-2.9, 0.4] : [-0.4, 0.3], y: tp > 4 && tp < 18 ? Math.sin(((tp - 4) / 14) * Math.PI) * 0.6 : 0 });
    sparkle(MPOP + 2, V3(MX, 1.3, -8.6), 1.0, 18, 0, 26); confetti(MPOP, MX, -10.5, 2.5); dust(MPOP, MX, -10, 1.6, 10, 0, 0.7); post = { ...post, focus: cam.p.distanceTo(V3(MX, 1, -9)), ap: 0.002, maxb: 0.006 }; }
  if (k === "M_DOG") { cam = lc(C([MX - 3.6, 1.6, -3.2], [MX - 0.9, 1.15, -9.0], 50), C([MX - 3.3, 1.55, -3.6], [MX - 0.9, 1.15, -9.0], 48), u);
    P("max", { x: MX - 2.0, z: -8.4, ry: 0.6, expr: "worried", A: 0, shR: [-2.8, 0.55], nod: 0.25, turnHead: 0.3 }); post = { ...post, focus: cam.p.distanceTo(V3(MX - 1.2, 1.2, -8.6)), ap: 0.002, maxb: 0.006 }; }
  if (k === "M_GATE") { cam = lc(C([MX + 0.9, 0.75, -4.35], [MX, 0.55, -6.5], 42), C([MX + 0.5, 0.7, -5.05], [MX, 0.55, -6.5], 38), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(MX, 0.55, -6.5)), ap: 0.006, maxb: 0.012 };
    for (let q = 0; q < 6; q++) { const tt = (t + q * 5) % 26; fxP(W.stars, q, V3(MX - 0.9 + q * 0.36, 0.45 + 0.4 * random("gs" + q), -6.45), 0.16 * Math.sin((tt / 26) * Math.PI), Math.sin((tt / 26) * Math.PI)); } }
  if (k === "M_FOUNT") { const fz = -10 + 1.1 + 0.75; cam = lc(C([MX + 0.9, 1.0, -6.9], [MX + 1.25, 0.32, fz], 40), C([MX + 1.0, 0.85, -7.3], [MX + 1.25, 0.32, fz], 36), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(MX + 1.25, 0.3, fz)), ap: 0.008, maxb: 0.014 };
    W.drops.forEach((m, q) => { const tt = (t * 0.06 + q / 16) % 1, a = (q / 16) * Math.PI * 2; m.visible = true; m.position.set(MX + 1.25 + Math.cos(a) * 0.2 * tt, 0.46 + 0.18 * Math.sin(tt * Math.PI) - 0.12 * tt, fz + Math.sin(a) * 0.2 * tt); }); }
  if (k === "M_CHAND") { const cz = -10 + 1.1 + 0.1; cam = lc(C([MX + 0.75, 0.68, -7.6], [MX + 0.75, 0.6, cz], 34), C([MX + 0.75, 0.64, -7.95], [MX + 0.75, 0.6, cz], 30), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(MX + 0.75, 0.6, cz)), ap: 0.008, maxb: 0.014 };
    for (let q = 0; q < 5; q++) { const tt = (t + q * 7) % 22; fxP(W.stars, q, V3(MX + 0.75 + (random("cs" + q) - 0.5) * 0.4, 0.55 + random("ct" + q) * 0.2, -8.75), 0.08 * Math.sin((tt / 22) * Math.PI), Math.sin((tt / 22) * Math.PI)); } }
  if (k === "M_WEIRD") { cam = lc(C([MX - 2.6, 1.3, -2.8], [MX + 0.3, 1.1, -9.6], 50), C([MX - 2.4, 1.25, -3.2], [MX + 0.3, 1.1, -9.6], 50), u); shake = 0.07 + 0.05 * Math.sin(f);
    P("mel", { x: MX + 1.9, z: -7.3, ry: -0.4, expr: "worried", shL: [-0.6, -0.5], shR: [-0.6, 0.5], lean: -0.05 }); for (let q = 0; q < 10; q++) { const tt = (t + q * 5) % 30; fxP(W.puffs, q, V3(MX - 1.8 + q * 0.4, 0.15 + tt * 0.01, -8.3 + random("wq" + q) * 0.6), 0.4 + tt * 0.02, 0.6 * Math.sin((tt / 30) * Math.PI)); }
    post = { ...post, focus: cam.p.distanceTo(V3(MX, 1, -9)), ap: 0.002, maxb: 0.006 }; }
  if (k === "M_GROW") { cam = lc(C([MX - 2.6, 0.6, -3.6], [MX, 1.6, -10], 58), C([MX - 2.8, 0.5, -3.2], [MX, 2.8, -10], 62), ez(u)); shake = EE.reduce((a, e0) => a + (f >= e0 ? 0.12 * Math.exp(-(f - e0) / 3) : 0), 0);
    EE.forEach((e0, q) => { dust(e0, MX, -10, 1.6, 8, q * 8, 0.6); sparkle(e0, V3(MX, 1 + q * 0.92, -8.8), 0.7, 10, q * 10, 16); }); post = { ...post, focus: cam.p.distanceTo(V3(MX, 1.5, -9)), ap: 0.001, maxb: 0.004 }; }
  if (k === "M_TALL") { const a = lerp(-0.25, 0.25, u); cam = { p: V3(MX + Math.sin(a) * 5.2, 0.35, -10 + Math.cos(a) * 5.2), l: V3(MX, 2.6, -10), fov: 62 };
    P("max", { x: MX - 2.3, z: -7.9, ry: 0.7, expr: "shocked", nod: -0.45, A: 0, shL: [-0.3, -0.3], shR: [-0.3, 0.3] }); post = { ...post, focus: 5.2, ap: 0.001, maxb: 0.004 }; }
  if (k === "M_CRAWL" || k === "M_LOVE") { const love = k === "M_LOVE"; const zr = love ? -7.55 : lerp(-6.0, -7.0, u); const ph = f * (love ? 0.8 : 0.5); W.mini.gate.visible = false;
    cam = love ? lc(C([MX - 3.8, 1.7, -3.4], [MX - 0.2, 1.6, -8.8], 52), C([MX - 3.6, 1.7, -3.8], [MX - 0.2, 1.7, -8.8], 50), u) : lc(C([MX - 4.0, 1.25, -6.9], [MX - 0.6, 0.9, -7.7], 66), C([MX - 4.0, 1.25, -7.5], [MX - 0.6, 0.9, -8.3], 66), u);
    P("mel", { x: MX - 0.6, z: zr, y: 0.9, ry: Math.PI, A: 0, expr: "grin", nod: -1.1, shL: [-Math.PI / 2 + 0.35 * Math.sin(ph), -0.05], shR: [-Math.PI / 2 - 0.35 * Math.sin(ph), 0.05] }); R.mel.root.rotation.x = Math.PI / 2;
    R.mel.hipL.rotation.x = -Math.PI / 2 - (love ? 0.6 : 0.3) * Math.sin(ph); R.mel.hipR.rotation.x = -Math.PI / 2 + (love ? 0.6 : 0.3) * Math.sin(ph); rb2.mel.position.set(MX - 0.6, 0.04, zr - 1.2); rb2.mel.scale.set(1.4, 2.6, 1);
    if (love) for (let q = 0; q < 8; q++) { const a = t - q * 3; if (a < 0) continue; fxP(W.hearts, q, V3(MX - 0.4 + (random("lh" + q) - 0.5) * 1.4, 1.0 + a * 0.05, -8.3), 0.3, Math.min(1, a / 3) * (1 - sm(18, 26, a))); }
    post = { ...post, focus: cam.p.distanceTo(V3(MX - 0.6, 0.8, zr - 1)), ap: 0.003, maxb: 0.008 }; }
  // ---------------- the watcher (night)
  if (isW) { mood = NIGHT; spotOn = 1; }
  if (k === "W_DARK") { cam = lc(C([WX + 6.5, 2.3, -0.8], [WX + 1.2, 1.4, -7.6], 50), C([WX + 5.0, 2.1, -1.8], [WX + 1.2, 1.4, -7.6], 50), u); post = { ...post, focus: cam.p.distanceTo(V3(WX + 2.4, 1.6, -6.6)), ap: 0.002, maxb: 0.006 }; }
  if (k === "W_NONAME") { const sx = WX + 2.4; cam = lc(C([sx - 0.4, 2.1, -3.2], [sx - 0.6, 2.05, -6.6], 50), C([sx - 0.45, 2.1, -3.7], [sx - 0.6, 2.05, -6.6], 48), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(sx - 0.3, 2.05, -6.6)), ap: 0.006, maxb: 0.012 }; }
  if (k === "W_NOTH") { cam = lc(C([WX + 0.6, 3.0, -0.6], [WX + 0.9, 0.7, -9.2], 50), C([WX + 0.4, 2.8, -1.4], [WX + 0.9, 0.7, -9.2], 50), u); post = { ...post, focus: 9, ap: 0.0015, maxb: 0.004 };
    for (let q = 0; q < 6; q++) { const tt = (t + q * 9) % 50; fxP(W.puffs, q, V3(WX - 3 + tt * 0.14 + q * 0.6, 0.2 + 0.1 * Math.sin(tt * 0.2), -9 + q * 0.5), 0.6, 0.25 * Math.sin((tt / 50) * Math.PI)); } }
  if (k === "W_HEY") { const sx = WX + 2.4; cam = lc(C([sx, 1.8, -0.6], [sx, 1.74, -6.6], 50), C([sx, 1.78, -1.2], [sx, 1.74, -6.6], 48), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(sx, 1.7, -6.6)), ap: 0.005, maxb: 0.01 }; }
  if (k === "W_GUY") { spot = V3(lerp(26, 20, u), 0, -6.8); cam = lc(C([WX + 0.8, 1.8, -1.2], [WX, 1.6, -8.6], 40), C([WX + 0.6, 1.8, -2.6], [WX, 1.7, -8.6], 38), u);
    P("wat", { x: WX, z: -8.6, ry: 0, expr: "none", A: 0 }); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.6, -8.6)), ap: 0.002, maxb: 0.006 }; }
  if (k === "W_WATCH") { spot = V3(lerp(4, -2, u), 0, 6.8); cam = lc(C([WX - 1.7, 2.7, -13.2], [WX + 1.5, 1.5, 6], 50), C([WX - 1.5, 2.6, -12.8], [WX + 1.2, 1.5, 6], 48), u);
    P("wat", { x: WX, z: -8.6, ry: 0, expr: "none", A: 0 }); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.8, -8.6)), ap: 0.004, maxb: 0.01 }; }
  if (k === "W_LIKED") { spot = V3(30, 0, -6); cam = lc(C([WX + 0.9, 2.15, -5.6], [WX, 2.1, -8.6], 42), C([WX + 0.7, 2.12, -6.1], [WX, 2.1, -8.6], 38), ez(u));
    P("wat", { x: WX, z: -8.6, ry: 0.15, expr: "none", A: 0, nod: 0.04 }); post = { ...post, focus: cam.p.distanceTo(V3(WX, 2.1, -8.6)), ap: 0.006, maxb: 0.012 }; }
  if (k === "W_SPOT") { cam = lc(C([TX - 7, 1.0, -4.5], [TX - 1, 11, 6], 60), C([TX - 6.5, 1.0, -4.8], [TX - 2, 9, 4], 62), ez(u)); post = { ...post, focus: 16, ap: 0.0005, maxb: 0.002 };
    P("wat", { x: WX, z: -8.6, ry: 0, expr: "none", A: 0 }); }
  if (k === "W_FOUND") { cam = lc(C([WX + 1.8, 1.5, -3.4], [WX, 1.7, -8.6], 48), C([WX + 1.5, 1.5, -3.9], [WX, 1.75, -8.6], 46), ez(u)); const fl = sm(1876, 1882, f);
    P("wat", { x: WX, z: -8.6, ry: 0.1, expr: "none", A: 0, lean: -0.12 * fl, shL: [lerp(-0.1, -0.5, fl), lerp(-0.07, -0.6, fl)], shR: [lerp(-0.1, -0.5, fl), lerp(0.07, 0.6, fl)], nod: -0.1 * fl }); shake = 0.05 * (1 - u); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.7, -8.6)), ap: 0.003, maxb: 0.008 }; }
  if (k === "W_HOLD" || k === "X_HEARTS" || k === "X_EVER") { const up = k === "W_HOLD" ? ez(sm(1908, 1926, f)) : 1;
    cam = k === "W_HOLD" ? lc(C([WX + 0.4, 1.7, -4.3], [WX, 1.4, -8.6], 46), C([WX + 0.3, 1.7, -5.0], [WX, 1.4, -8.6], 44), ez(u))
      : k === "X_HEARTS" ? lc(C([WX + 0.1, 1.7, -4.3], [WX - 0.05, 1.4, -8.6], 46), C([WX + 0.1, 1.7, -4.5], [WX - 0.05, 1.4, -8.6], 46), u) : lc(C([WX + 0.22, 1.7, -4.4], [WX - 0.03, 1.42, -8.4], 44), C([WX + 0.22, 1.7, -4.7], [WX - 0.03, 1.42, -8.4], 43), u);
    P("wat", { x: WX, z: -8.6, ry: 0, expr: "none", A: 0, shL: [lerp(-0.1, -1.25, up), lerp(-0.07, -0.35, up)], shR: [lerp(-0.1, -1.25, up), lerp(0.07, 0.35, up)], nod: 0.12 });
    if (up > 0.05) handSign("wat", 0.22, 0.02); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.6, -8.0)), ap: 0.004, maxb: 0.009 };
    if (k === "X_HEARTS") [1985, 2000].forEach((h0, q) => { heartFly(h0, V3(WX + 3.5, 3.2, -3.5), W.hSign.position.clone().add(V3(-0.42, -0.2, 0.08)), q); sparkle(h0 + 7, W.hSign.position.clone().add(V3(-0.42, -0.2, 0.08)), 0.1, 8, q * 8, 12); });
    if (k === "X_EVER") sparkle(2030, W.hSign.position.clone().add(V3(-0.42, -0.2, 0.08)), 0.12, 12, 0, 14); }
  if (k === "X_SHOOK") { cam = lc(C([WX + 4.6, 2.4, -1.6], [WX, 1.4, -9], 52), C([WX + 4.2, 2.3, -2.0], [WX, 1.4, -9], 52), u); shake = 0.22;
    P("wat", { x: WX + 0.2 * Math.sin(f * 0.9), z: -8.6, ry: 0.2, expr: "none", A: 0, shL: [-0.5, -0.8], shR: [-0.5, 0.8], lean: 0.08 * Math.sin(f * 0.7) }); for (let q = 0; q < 16; q++) { const tt = (t + q * 3) % 24; fxP(W.puffs, q, V3(WX - 3 + q * 0.4, 0.2 + tt * 0.02, -9.5 + random("sq" + q) * 2), 0.5 + tt * 0.03, 0.7 * Math.sin((tt / 24) * Math.PI)); }
    post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.4, -9)), ap: 0.002, maxb: 0.006 }; }
  if (k === "X_POP") { const tp = f - GPOP; cam = lc(C([WX + 3.8, 1.5, -1.2], [WX, 1.9, -10], 58), C([WX + 3.4, 1.5, -1.8], [WX, 2.0, -10], 56), ez(u)); shake = (tp >= 0 ? 0.3 * Math.exp(-tp / 4) : 0.08);
    P("wat", { x: WX + 1.9, z: -6.5, ry: tp < 4 ? 0.3 : lerp(0.3, Math.PI - 0.5, sm(4, 14, tp)), expr: "none", A: 0, lean: tp >= 0 && tp < 8 ? -0.15 : 0, shL: tp > 0 ? [-1.0, -0.6] : [-0.2, -0.1], shR: tp > 0 ? [-1.0, 0.6] : [-0.2, 0.1] });
    dust(GPOP, WX, -10, 2.4, 20, 0); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.6, -9)), ap: 0.0015, maxb: 0.005 }; }
  if (k === "X_SMALL") { cam = lc(C([WX, 1.6, -3.6], [WX, 1.5, -10], 52), C([WX, 1.6, -4.1], [WX, 1.5, -10], 50), u); P("wat", { x: WX + 1.9, z: -6.5, ry: Math.PI - 0.5, expr: "none", A: 0 }); post = { ...post, focus: 6, ap: 0.002, maxb: 0.006 }; }
  if (k === "X_NOWIN") { cam = lc(C([WX - 3.2, 2.0, -3.0], [WX, 1.5, -10], 50), C([WX - 2.8, 2.0, -3.4], [WX, 1.5, -10], 50), u); post = { ...post, focus: 7.5, ap: 0.002, maxb: 0.006 }; }
  if (k === "X_WALK") { const wk = sm(0, 28, t); const x = lerp(WX + 1.9, WX, wk), z = lerp(-6.5, -8.15, wk); cam = lc(C([WX + 1.3, 1.9, -3.4], [WX, 1.4, -8.3], 46), C([WX + 1.1, 1.9, -3.8], [WX, 1.4, -8.3], 46), u);
    if (f < 2240) P("wat", { x, z, ry: Math.PI - 0.5 * (1 - wk), A: wk < 1 ? 0.5 : 0, ph: f * 0.42, expr: "none" }); post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.4, -8.3)), ap: 0.002, maxb: 0.006 }; }
  if (k === "X_LIGHT") { cam = lc(C([WX, 1.7, -3.4], [WX, 1.8, -10], 52), C([WX, 1.8, -2.4], [WX, 1.8, -10], 54), u); WINS.forEach((w0, q) => sparkle(w0, V3(WX + [-1.05, 1.05, 0][q], [1.75, 1.75, 2.45][q], -8.25), 0.45, 10, q * 10, 18));
    post = { ...post, focus: cam.p.distanceTo(V3(WX, 1.6, -8.3)), ap: 0.002, maxb: 0.006 }; }
  if (k === "X_RIP") { cam = lc(C([RX - 0.4, 1.6, -3.4], [RX - 0.9, 1.5, -7.8], 50), C([RX - 0.5, 1.6, -4.0], [RX - 0.9, 1.5, -7.8], 46), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(RX - 0.9, 1.4, -7.8)), ap: 0.003, maxb: 0.008 }; }
  if (k === "X_FACE" || k === "X_SCARY" || k === "X_SHY" || k === "E_YOU" || k === "E_DOWN") { const z = -7.75; const up = k === "X_FACE" ? sm(2384, 2396, f) : 1;
    cam = k === "X_FACE" ? lc(C([WX + 0.4, 2.2, -5.4], [WX, 1.95, z], 40), C([WX + 0.3, 2.2, -5.9], [WX, 2.0, z], 34), ez(u)) : k === "X_SCARY" ? lc(C([WX + 1.0, 1.8, -4.4], [WX, 1.75, z], 46), C([WX + 0.9, 1.8, -4.7], [WX, 1.75, z], 44), u)
      : k === "X_SHY" ? lc(C([WX + 0.15, 2.2, -5.6], [WX - 0.05, 1.95, z], 46), C([WX + 0.12, 2.2, -5.8], [WX - 0.05, 1.95, z], 44), u) : k === "E_YOU" ? lc(C([WX + 0.2, 2.15, -5.2], [WX, 2.15, z], 42), C([WX + 0.15, 2.15, -5.6], [WX, 2.15, z], 38), ez(u))
      : lc(C([WX + 0.7, 2.4, -4.7], [WX, 1.7, z], 48), C([WX + 0.6, 2.3, -5.0], [WX, 1.7, z], 46), u);
    const ex = k === "X_FACE" && up < 0.5 ? "none" : "happy";
    const pp: Pose = { x: WX, z, ry: 0, expr: ex as any, A: 0, nod: k === "X_FACE" ? lerp(0.45, 0.08, up) : k === "X_SHY" ? 0.32 + 0.04 * Math.sin(f * 0.2) : 0.04, turnHead: k === "X_SHY" ? 0.28 : 0 };
    if (k === "X_SCARY") pp.shR = [-0.3, 1.5 + 0.35 * Math.sin(f * 0.45)]; if (k === "X_SHY") { pp.shL = [-0.25, 0.25]; pp.shR = [-0.25, -0.25]; }
    if (k === "E_DOWN") pp.shR = [lerp(-0.2, -1.1, sm(2654, 2664, f)), 0.12];
    P("wat2", pp); W.warm.position.set(WX + 0.9, 2.6, -6.4); W.warm.intensity = 1.6; post = { ...post, focus: cam.p.distanceTo(V3(WX, 2.1, z)), ap: 0.006, maxb: 0.012 }; }
  if (k === "E_PROB") { cam = lc(C([WX - 3.6, 1.5, -4.4], [WX - 1.2, 1.5, -8.4], 48), C([WX - 3.3, 1.5, -4.9], [WX - 1.2, 1.5, -8.4], 46), u); P("wat2", { x: WX, z: -7.75, ry: -0.4, expr: "happy", A: 0, nod: 0.1 });
    W.warm.position.set(WX + 0.9, 2.6, -6.4); W.warm.intensity = 1.6; post = { ...post, focus: cam.p.distanceTo(V3(WX - 2.3, 1.3, -7.2)), ap: 0.003, maxb: 0.008 }; }
  if (k === "E_MAIL" || k === "E_NONAME" || k === "E_LIKED") { const mz = -7.2 + 0.37; const far = k === "E_LIKED";
    cam = far ? lc(C([WX - 1.0, 1.6, -3.6], [WX - 2.0, 1.35, mz], 44), C([WX - 1.2, 1.55, -4.0], [WX - 2.0, 1.35, mz], 42), u) : k === "E_MAIL" ? lc(C([WX - 1.9, 1.5, -3.8], [WX - 2.2, 1.25, mz], 44), C([WX - 2.0, 1.45, -4.3], [WX - 2.2, 1.25, mz], 40), ez(u)) : lc(C([WX - 2.2, 1.35, -4.9], [WX - 2.3, 1.28, mz], 36), C([WX - 2.25, 1.32, -5.2], [WX - 2.3, 1.28, mz], 34), u);
    P("wat2", { x: WX, z: -7.75, ry: -0.6, expr: "happy", A: 0, nod: 0.1 }); W.warm.position.set(WX + 0.9, 2.6, -6.4); W.warm.intensity = 1.6;
    if (far) { sparkle(2700, V3(WX - 2.3, 1.28, mz), 0.35, 12, 0, 20); for (let q = 0; q < 10; q++) { const a = t - 10 - q * 4; if (a < 0) continue; fxP(W.hearts, q, V3(WX - 2.3 + (random("eh" + q) - 0.5) * 1.2, 1.5 + a * 0.05, mz + 0.1), 0.22, Math.min(1, a / 3) * (1 - sm(20, 28, a))); } }
    post = { ...post, focus: cam.p.distanceTo(V3(WX - 2.3, 1.28, mz)), ap: 0.007, maxb: 0.013 }; }
  if (k === "E_NEXT") { cam = lc(C([NX - 5.5, 2.6, -1.4], [NX, 1.6, -7.4], 50), C([NX - 7.5, 5.5, 2.4], [NX - 1, 1.6, -7.4], 48), ez(u)); post = { ...post, focus: cam.p.distanceTo(V3(NX, 1.6, -7.4)), ap: 0.0015, maxb: 0.005 };
    P("wat2", { x: WX + 1.4, z: -6.6, ry: 1.2, expr: "happy", A: 0 }); }
  // ======================================================== lighting
  if (mood === NIGHT) post = { ...post, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
  if (k === "DUSK") post = { ...post, bloom: lerp(0.32, 0.6, u), thr: lerp(1.5, 1.3, u) };
  if (mood === PINK) post = { ...post, bloom: 0.4, thr: 1.4, tint: [1.06, 0.98, 1.0] };
  if (!(k === "X_FACE" || k === "X_SCARY" || k === "X_SHY" || k.startsWith("E_"))) W.warm.intensity = 0;
  lampOn(mood); if (mood !== NIGHT) spotOn = Math.min(spotOn, k === "DUSK" ? spotOn : 0);
  // spotlight
  { const T0 = W.tw; const on = spotOn > 0.01 && spot !== null; T0.beam.visible = on; T0.disc.visible = on; T0.spot.intensity = on ? 3 * spotOn : 0; T0.lensM.color.setScalar(on ? 3 : 0.6);
    if (on && spot) { const head = V3(TX, 14.2, 10); T0.head.lookAt(spot); T0.spot.target.position.copy(spot); T0.spot.target.updateMatrixWorld(); const d = head.distanceTo(spot); T0.beam.position.copy(head);
      T0.beam.scale.set(d * 0.075, d, d * 0.075); T0.beam.quaternion.setFromUnitVectors(V3(0, -1, 0), spot.clone().sub(head).normalize()); T0.disc.position.set(spot.x, 0.06, spot.z); const ax = spot.clone().sub(head).normalize(), cp = cam.p.clone().sub(head), al = cp.dot(ax), dd = cp.clone().sub(ax.clone().multiplyScalar(al)).length(), rad = Math.max(0.3, al * 0.075);
      (T0.beam.material as THREE.MeshBasicMaterial).opacity = 0.11 * spotOn * sm(rad * 1.3, rad * 3, dd); T0.beam.visible = dd > rad * 1.3 && k !== "X_POP"; } else T0.head.lookAt(V3(TX, 0, -6)); }
  (W.ripSign.material as THREE.MeshBasicMaterial).opacity = 1; W.ripSign.visible = mood === NIGHT; (W.ripSign.material as THREE.MeshBasicMaterial).color.setScalar(1.5);
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize(); const night = mood.stars > 0.6;
  sunL.color.set(mood.sunC); sunL.intensity = mood.sun; sunL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); sunL.target.position.copy(cam.l); sunL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.color.set(night ? "#B48CFF" : "#FFE3C0"); rim.intensity = 1.0; }
  W.sun.position.copy(V3(-0.55, Math.max(-0.05, mood.sunDir[1] * 0.6), -0.8).normalize().multiplyScalar(380)); W.sun.visible = !night; (W.sun.material as THREE.SpriteMaterial).color.setRGB(5, lerp(2.2, 3.6, sm(0.1, 0.4, mood.sunDir[1])), lerp(1.2, 2.2, sm(0.1, 0.4, mood.sunDir[1])));
  W.moon.position.set(120, 150, -330); W.moon.visible = mood.stars > 0.3; (W.moon.material as THREE.SpriteMaterial).opacity = sm(0.3, 0.9, mood.stars);
  (W.starsBg.material as THREE.PointsMaterial).opacity = mood.stars * 0.9;
  W.clouds.forEach((c) => c.children.forEach((m) => { const mm = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; mm.emissive.set(night ? "#3A3570" : "#FFE6CC"); mm.emissiveIntensity = night ? 0.4 : 0.3; }));
  { const near = W.posts.map((p, q) => ({ p, q, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); W.pl.forEach((l, q) => { l.position.copy(near[q].p).setY(4.2); l.intensity = mood.lamp * (W.lampMs[near[q].q].emissiveIntensity / Math.max(0.01, mood.lamp)); }); }
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), night ? 40 : 70, night ? 260 : 380);
  const cm = camera as THREE.PerspectiveCamera; const sx = shake * (random("sx" + f) - 0.5), sy = shake * (random("sy" + f) - 0.5);
  cm.position.copy(cam.p).add(V3(sx, sy, 0)); cm.lookAt(cam.l.clone().add(V3(sx * 0.6, sy * 0.6, 0))); cm.fov = cam.fov; cm.near = 0.05; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={sunL} /><primitive object={sunL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={W.R} /><PostFX p={post} f={f} />
  </>);
};
const s0 = (x: number) => x;

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["follower", "house", "likes", "comment", "comments", "bigger", "him", "caden", "meee", "yayy", "melody", "powell", "mansion", "pleeease", "rule", "dog", "golden", "fountain", "chandelier", "cookie", "e's", "e", "floor", "tallest", "third", "name", "me", "spotlight", "ever", "grey", "lights", "face", "shy", "mailbox", "decide", "next", "weird's", "rip"]);
const clean = (w: string) => w.toLowerCase().replace(/[.,?!:"“”…\\]/g, "");
const disp = (w: string) => { const c = clean(w); if (c === "rip") return "RIP"; if (c === "weird's") return "WE1RD'S"; if (c === "pleeease") return "PLEASEEE"; if (c === "meee") return "MEE"; return w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”\\]/g, "").toUpperCase(); };
const Word: React.FC<{ f: number }> = ({ f }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : L3_T; const end = Math.min(nxt, MW[i][2] + 12); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.7, 1.1, t / 3) : t < 6 ? lerp(1.1, 1, (t - 3) / 3) : 1, rot = ((i * 37) % 7) - 3;
  const txt = disp(w); const col = KEYW.has(clean(w)) ? "#FFE14D" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", transform: `scale(${sc}) rotate(${rot * 0.6}deg)` }}>
    <span style={{ fontFamily: CAPF, fontSize: txt.length > 9 ? 92 : 108, color: col, WebkitTextStroke: "12px #121018", paintOrder: "stroke fill", textShadow: "0 7px 0 #121018, 0 12px 18px rgba(0,0,0,0.35)", letterSpacing: 1 }}>{txt}</span></div>);
};
const Burst: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string; s?: number }> = ({ f, a, txt, x, y, rot, col, bg, s = 1 }) => {
  const t = f - a; if (t < 0 || t > 18) return null; const sc = (t < 4 ? lerp(0.2, 1.25, ease(t / 4)) : t < 8 ? lerp(1.25, 1, (t - 4) / 4) : 1 + (t - 8) * 0.01) * s; const o = 1 - sm(14, 18, t);
  const pts = Array.from({ length: 24 }, (_, k) => { const ang = (k / 24) * Math.PI * 2, r = k % 2 ? 150 + 20 * random(txt + k) : 240 + 30 * random(txt + "o" + k); return `${300 + Math.cos(ang) * r * 1.25},${220 + Math.sin(ang) * r * 0.85}`; }).join(" ");
  return (<div style={{ position: "absolute", left: x - 300, top: y - 220, width: 600, height: 440, opacity: o, transform: `scale(${sc}) rotate(${rot}deg)` }}>
    <svg width="600" height="440" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={bg} stroke="#121018" strokeWidth="12" strokeLinejoin="round" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAPF, fontSize: txt.length > 8 ? 104 : txt.length > 5 ? 120 : 150, whiteSpace: "nowrap", color: col, WebkitTextStroke: "14px #121018", paintOrder: "stroke fill", textShadow: "0 8px 0 #121018" }}>{txt}</div></div>);
};
const BURSTS: { a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string; s?: number }[] = [
  { a: LAND, txt: "BOOM!", x: 560, y: 330, rot: -8, col: "#FFE14D", bg: "#FF4D3D" }, { a: GROW[0], txt: "BOING!", x: 600, y: 330, rot: 7, col: "#FFFFFF", bg: "#3DB7FF" },
  { a: 389, txt: "YAYY!", x: 560, y: 300, rot: -6, col: "#FFFFFF", bg: "#FF8A3D" }, { a: CLAND, txt: "BOOM!", x: 600, y: 320, rot: 6, col: "#FFE14D", bg: "#FF4D3D" },
  { a: 517, txt: "KNOCK!", x: 330, y: 300, rot: -10, col: "#FFFFFF", bg: "#7A4A22", s: 0.7 }, { a: 531, txt: "KNOCK!", x: 720, y: 420, rot: 8, col: "#FFFFFF", bg: "#7A4A22", s: 0.7 },
  { a: CJUMP + 2, txt: "YAYY!", x: 560, y: 300, rot: 5, col: "#FFFFFF", bg: "#FF8A3D", s: 1.15 }, { a: MPOP, txt: "POP!", x: 560, y: 320, rot: -6, col: "#FFFFFF", bg: "#FF5FA2" },
  { a: 1204, txt: "?!", x: 780, y: 360, rot: 8, col: "#FFFFFF", bg: "#7B61FF", s: 0.8 },
  { a: EE[0], txt: "E!", x: 300, y: 330, rot: -8, col: "#FFFFFF", bg: "#FF2E7E", s: 0.8 }, { a: EE[1], txt: "E!", x: 760, y: 300, rot: 8, col: "#FFFFFF", bg: "#FF2E7E", s: 0.9 }, { a: EE[2], txt: "E!", x: 540, y: 260, rot: -4, col: "#FFFFFF", bg: "#FF2E7E", s: 1.0 },
  { a: GPOP, txt: "BOOM!", x: 560, y: 320, rot: -6, col: "#FFE14D", bg: "#FF4D3D" }];
const Arrow: React.FC<{ f: number }> = ({ f }) => { if (f < 2658 || f >= 2693) return null; const t = f - 2658, o = sm(0, 4, t), y = 1500 + 30 * Math.sin(t * 0.45);
  return (<div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, filter: "drop-shadow(0 0 14px #FF4FD8) drop-shadow(0 0 34px #FF4FD8)" }}><svg width="180" height="230" viewBox="0 0 180 230"><path d="M70 10 H110 V140 H160 L90 220 L20 140 H70 Z" fill="#FFE6F7" stroke="#FF4FD8" strokeWidth="8" strokeLinejoin="round" /></svg></div>); };
export const L3Ep: React.FC<{ still?: number; cover?: boolean; noTag?: boolean }> = ({ still, cover, noTag }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  const cut = CUTS.some((c) => f >= c && f < c + 2); const endO = sm(2838, 2864, f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
    {!cover ? BURSTS.map((b, i) => <Burst key={i} f={f} {...b} />) : null}
    {!cover ? <Arrow f={f} /> : null}
    {ok && !cover ? <Word f={f} /> : null}
    {cover && !noTag ? <Burst f={f} a={f - 10} txt="NAME HIM?" x={540} y={300} rot={-6} col="#FFE14D" bg="#FF4FD8" s={1.5} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.10)" }} /> : null}
    {f >= 2838 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const L3: React.FC = () => <L3Ep />;
export const L3Cover: React.FC<{ fr?: number; noTag?: boolean }> = ({ fr, noTag }) => <L3Ep still={fr ?? 2475} cover noTag={noTag} />;
