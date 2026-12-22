import React from "react";
import { AbsoluteFill, useCurrentFrame, random, Audio, staticFile, interpolate, delayRender, continueRender, cancelRender } from "remotion";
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
import { CAPF, sm, lerp, V3, M, box, prism, tex, useFredoka, GF, ease, tree, rb, part } from "./Town";
import { makeRig2, pose2, walkP } from "./House";
import type { Rig2, Look2, P2 } from "./House";
import { live, whip, applyCam, PostFX3, faceMat3, makeSign, poseSign, makeMotes, poseMotes, Cap3, qaProbe } from "./Look3";
import type { Expr3, Post3, Sign } from "./Look3";
import { MW } from "./L4Words";

// "Houses made of likes 4 – His name is Scott" (Look v3)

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
  g.fillStyle = "#2A1A10"; let fs = 76; g.font = `400 ${fs}px ${CAPF}`; while (Math.max(...txt.split("\n").map((l) => g.measureText(l).width)) > 430 && fs > 26) { fs -= 2; g.font = `400 ${fs}px ${CAPF}`; }
  const lines = txt.split("\n"); const lh = fs + 6, y0 = lines.length > 2 ? 132 : 160 - (lines.length - 1) * 26; lines.forEach((l, i) => g.fillText(l, 44, y0 + i * lh));
  const hx = lines.length > 2 ? 400 : 76, hy = lines.length > 2 ? 64 : 244;
  g.save(); g.translate(hx, hy); g.scale(0.5, 0.5); g.fillStyle = n > 0 ? "#FF3B6B" : "#B8AEA4"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
  g.fillStyle = n > 0 ? "#E0264F" : "#9A9088"; g.font = `400 62px ${CAPF}`; g.fillText(String(n), hx + 42, hy + 22); }));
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
const WX = 11, CX = 33, MX = 44, RX = 22, TX = 16.5, TYX = 55, DDX = 66, FRX = 77, PX = 88, NX = 92; // Scott lot, Caden, Melody, RIP, Luka tower (side +1), Tyty, Dd_boss, Freya, party lot, free-lot sign
const buildAll = () => {
  const R = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), grassM()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; R.add(ground);
  const road = box(R, 300, 0.04, 6, 0, 0.02, 0, asphM() as any, false); road.receiveShadow = true;
  for (let x = -148; x < 150; x += 4) box(R, 1.8, 0.05, 0.2, x, 0.05, 0, "#FFF3C4", false);
  [4.25, -4.25].forEach((z) => { const s = box(R, 300, 0.22, 2.5, 0, 0.11, z, walkM() as any, false); s.receiveShadow = true; box(R, 300, 0.26, 0.2, 0, 0.13, z - Math.sign(z) * 1.25, "#C9C1B2", false); });
  const glassAll: THREE.MeshStandardMaterial[] = [], lamps: THREE.MeshStandardMaterial[] = [];
  for (const side of [-1, 1]) for (let i = -6; i <= 6; i++) { const x = i * 11 + (side > 0 ? 5.5 : 0); if (side < 0 && [0, 1, 2, 3, 4, 5, 6, 7, 8].includes(i)) continue; if (side > 0 && i === 1) continue;
    const c = HC[Math.abs(i * 3 + (side > 0 ? 2 : 0)) % HC.length], r = (k: string) => random(`h${side}${i}${k}`);
    const H = house2({ w: 5.6 + r("w") * 1.6, floors: 1 + Math.floor(r("f") * 2.2), col: c[0], roof: c[1], door: c[2], shut: c[3], seed: `h${side}${i}`, fence: Math.abs(x) < 50 });
    H.g.position.set(x, 0, side * 10); H.g.rotation.y = side > 0 ? Math.PI : 0; R.add(H.g); glassAll.push(H.glass); lamps.push(H.lamp);
    if (Math.abs(x) < 60) tree(R, x + 5.5, side * 7.2, `t${side}${i}`, 0.85 + r("ts") * 0.3); }
  [CX, FRX].forEach((x, k) => tree(R, x + 5.5, -7.2, "tl" + k, 0.9));
  const max = house2({ w: 6.2, floors: 1, max: 4, col: "#7DD3FC", roof: "#E63946", door: "#FFD166", shut: "#1D3557", seed: "max" }); max.g.position.set(0, 0, -10); R.add(max.g); glassAll.push(max.glass); lamps.push(max.lamp);
  const rip = house2({ w: 4.2, d: 4.4, floors: 1, col: "#FFD84D", roof: "#2A9D8F", door: "#2A9D8F", shut: "#2A9D8F", seed: "rip", chimney: false, face: true }); rip.g.position.set(RX, 0, -10); R.add(rip.g); glassAll.push(rip.glass); lamps.push(rip.lamp);
  const cad = house2({ w: 4.0, d: 4.4, floors: 1, max: 11, col: "#FF9A52", roof: "#3D5A80", door: "#FFD166", shut: "#3D5A80", seed: "cad", chimney: true }); cad.g.position.set(CX, 0, -10); R.add(cad.g); glassAll.push(cad.glass); lamps.push(cad.lamp);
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
  const cSign = signPost(R, CX + 2.5, -6.6, new THREE.MeshStandardMaterial({ map: commentT("Caden", "I would like a big\ncottage pleaseeeeeeeeee", 1), roughness: 0.7 }), 2.9, 1.7);
  const mSign = signPost(R, MX + 2.9, -6.6, new THREE.MeshStandardMaterial({ map: commentT("melody..powell", "can i have a\nmansion pleaseee", 0), roughness: 0.7 }), 2.9, 1.7);
  const wSign = signPost(R, WX + 2.4, -6.6, new THREE.MeshStandardMaterial({ map: commentT("", "", 0), roughness: 0.7 }));
  const rule = signPost(R, -2.6, -6.5, new THREE.MeshStandardMaterial({ map: boardT(["TOWN RULE", "MORE LIKES =", "BIGGER HOUSE"], "rule"), roughness: 0.7 }), 2.8, 1.75);
  const next = signPost(R, NX, -7.6, new THREE.MeshStandardMaterial({ map: boardT(["FREE LOT", "YOUR", "HOUSE?"], "next"), roughness: 0.7 }), 2.4, 1.5);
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

  // ---- Likes 4 additions
  const balcony = (H: House, side: number) => { const g = new THREE.Group(); g.position.set(side * (H.w / 2), FH, 0); H.floors[1].add(g); g.position.y = 0;
    box(g, 1.5, 0.16, 2.6, side * 0.75, 0.0, 0.2, "#FFFFFF"); for (let z = -1.0; z <= 1.41; z += 0.3) box(g, 0.06, 0.8, 0.06, side * 1.45, 0.45, z, "#FFFFFF", false);
    [-1.05, 1.45].forEach((z) => { for (let x = 0.15; x < 1.5; x += 0.3) box(g, 0.06, 0.8, 0.06, side * x, 0.45, z, "#FFFFFF", false); });
    box(g, 0.1, 0.08, 2.6, side * 1.45, 0.86, 0.2, "#FFFFFF", false); box(g, 1.5, 0.08, 0.1, side * 0.75, 0.86, -1.05, "#FFFFFF", false); box(g, 1.5, 0.08, 0.1, side * 0.75, 0.86, 1.45, "#FFFFFF", false);
    box(g, 0.08, 1.9, 1.1, side * 0.02, 1.0, 0.2, "#FFFFFF", false); box(g, 0.1, 1.7, 0.9, side * 0.04, 0.95, 0.2, H.glass as any, false); return g; };
  const ty = house2({ w: 5.4, floors: 2, col: "#9BE7D8", roof: "#2A6F97", door: "#E63946", shut: "#2A6F97", seed: "tyty", fence: false }); ty.g.position.set(TYX, 0, -10); R.add(ty.g); glassAll.push(ty.glass); lamps.push(ty.lamp); balcony(ty, 1);
  const dd = house2({ w: 5.4, floors: 2, col: "#B9C6FF", roof: "#3A0CA3", door: "#FFD166", shut: "#3A0CA3", seed: "ddb", fence: false }); dd.g.position.set(DDX, 0, -10); R.add(dd.g); glassAll.push(dd.glass); lamps.push(dd.lamp); balcony(dd, -1);
  const fr = house2({ w: 4.2, d: 4.4, floors: 1, max: 6, col: "#FFC8E6", roof: "#C2185B", door: "#7B2CBF", shut: "#C2185B", seed: "frey", fence: false, chimney: false }); fr.g.position.set(FRX, 0, -10); fr.g.scale.setScalar(0.3); R.add(fr.g); glassAll.push(fr.glass); lamps.push(fr.lamp);
  box(R, 1.4, 0.25, 0.7, WX, 0.125, -7.95, "#9AA0AA");
  const tSign = signPost(R, TYX - 3.4, -6.4, new THREE.MeshStandardMaterial({ map: commentT("Tyty", "I think I should\nbe in this!", 4), roughness: 0.7 }), 2.9, 1.7);
  const dSign = signPost(R, DDX + 3.3, -6.4, new THREE.MeshStandardMaterial({ map: commentT("Dd_boss", "Me", 4), roughness: 0.7 }));
  const fSign = signPost(R, FRX + 2.6, -6.4, new THREE.MeshStandardMaterial({ map: commentT("freya", "Pleaseeee can I\nhave a house", 1), roughness: 0.7 }), 2.9, 1.7);
  const rule2 = signPost(R, FRX - 2.9, -6.6, new THREE.MeshStandardMaterial({ map: boardT(["TOWN RULE #2", "EVERY \"E\" =", "+1 FLOOR"], "rule2"), roughness: 0.7 }), 2.8, 1.75);
  const pSign = signPost(R, CX - 2.6, -6.4, new THREE.MeshStandardMaterial({ map: commentT("Caden", "ITS MEEEEEEE", 1, "p"), roughness: 0.7 }), 3.0, 1.8);
  const vote = signPost(R, WX + 3.4, -6.5, new THREE.MeshStandardMaterial({ map: commentT("", "", 0, "v"), roughness: 0.7 }), 3.2, 2.4);
  // party set on the free lot
  const party = new THREE.Group(); party.position.set(PX, 0, -9); R.add(party);
  box(party, 3.6, 0.12, 1.6, 0, 1.0, 0, "#FFFFFF"); box(party, 3.7, 0.5, 1.7, 0, 0.82, 0, "#E63946", false); [[-1.6, -0.6], [1.6, -0.6], [-1.6, 0.6], [1.6, 0.6]].forEach(([x, z]) => box(party, 0.1, 1.0, 0.1, x, 0.5, z, "#8A6A4A"));
  const boxes: THREE.Group[] = []; [-1.2, -0.4, 0.4, 1.2].forEach((x, q) => { const b = new THREE.Group(); b.position.set(x, 1.06, -0.1 + (q % 2) * 0.2); party.add(b); box(b, 0.7, 0.03, 0.7, 0, 0.015, 0, "#F2E3C6"); [[0, 0.335, 0.7, 0.03], [0, -0.335, 0.7, 0.03], [0.335, 0, 0.03, 0.7], [-0.335, 0, 0.03, 0.7]].forEach(([x, z, w, d]) => box(b, w, 0.12, d, x, 0.06, z, "#E8D4B0", false));
    const pz = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), M("#F2B134", 0.6)); pz.position.y = 0.05; b.add(pz); for (let k = 0; k < 6; k++) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), M("#C0392B", 0.6)); pp.position.set(Math.cos(k * 1.1) * 0.17, 0.075, Math.sin(k * 1.1) * 0.17); b.add(pp); }
    const lid = new THREE.Group(); lid.position.set(0, 0.12, -0.35); b.add(lid); const lb = box(lid, 0.7, 0.04, 0.7, 0, 0.02, 0.35, "#F2E3C6", false); void lb; const lt = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshStandardMaterial({ map: neonT("PIZZA", "#E63946", 512, 200, 120), transparent: true })); lt.rotation.x = -Math.PI / 2; lt.position.set(0, 0.045, 0.35); lid.add(lt); (b as any).lid = lid; boxes.push(b); });
  const chairs = [-1.0, 1.0].map((x) => { const c = new THREE.Group(); c.position.set(x, 0, 1.4); party.add(c); box(c, 0.7, 0.1, 0.7, 0, 0.42, 0, "#FFD166"); [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([a, b]) => box(c, 0.07, 0.42, 0.07, a, 0.21, b, "#C9A04A")); box(c, 0.7, 0.8, 0.08, 0, 0.85, -0.32, "#FFD166"); return c; });
  const bulbs: THREE.MeshStandardMaterial[] = []; { const a = V3(-3.6, 3.4, -1.6), b2 = V3(3.6, 3.4, -1.6); [-3.6, 3.6].forEach((x) => box(party, 0.12, 3.5, 0.12, x, 1.75, -1.6, "#5A4A3A"));
    for (let k = 0; k <= 14; k++) { const t2 = k / 14, q = a.clone().lerp(b2, t2); q.y -= Math.sin(Math.PI * t2) * 0.6; const m = new THREE.MeshStandardMaterial({ color: "#FFF1C9", emissive: new THREE.Color(["#FFC46B", "#FF6B9A", "#6BD3FF", "#B8FF6B"][k % 4]), emissiveIntensity: 0.1 }); const bb = new THREE.Mesh(ICO1, m); bb.scale.setScalar(0.11); bb.position.copy(q); party.add(bb); bulbs.push(m); }
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshStandardMaterial({ map: neonT("PIZZA PARTY?", "#FF4FD8", 1024, 256, 140), transparent: true, roughness: 0.6 })); ban.position.set(0, 2.45, -1.62); party.add(ban);
    const banB = box(party, 3.8, 1.0, 0.06, 0, 2.45, -1.68, "#2A1E3A", false); void banB; }
  const hat = new THREE.Group(); const hc = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 16), new THREE.MeshStandardMaterial({ map: tex(64, 64, (g) => { for (let y = 0; y < 64; y += 16) { g.fillStyle = y % 32 ? "#FF4FD8" : "#FFD23F"; g.fillRect(0, y, 64, 16); } }), roughness: 0.6 })); hc.position.y = 0.25; hat.add(hc);
  const pom = new THREE.Mesh(ICO1, M("#6BD3FF", 0.5)); pom.scale.setScalar(0.07); pom.position.y = 0.52; hat.add(pom); hat.visible = false; R.add(hat);
  const pbox = new THREE.Group(); box(pbox, 0.8, 0.14, 0.8, 0, 0, 0, "#F2E3C6"); const plt = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.24), new THREE.MeshStandardMaterial({ map: neonT("PIZZA", "#E63946", 512, 200, 120), transparent: true })); plt.rotation.x = -Math.PI / 2; plt.position.y = 0.075; pbox.add(plt); pbox.visible = false; R.add(pbox);
  const hand = new THREE.Group(); hand.visible = false; R.add(hand); box(hand, 0.42, 0.42, 0.42, 0, 0, 0, "#F2C9A0", false);
  return { R, ty, dd, fr, tSign, dSign, fSign, rule2, pSign, vote, party, boxes, chairs, bulbs, hat, pbox, max, rip, cad, mini, grey, tw, rDoor, glove, glassAll, lamps, lampMs, posts, puffs, hearts, stars, flies, drops, confetti, maxSign, cSign, mSign, wSign, rule, next, hSign, mail, flagM, plateM, ripSign, sun, moon, starsBg, clouds, pl, warm };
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


// ---------------------------------------------------------------- characters (Look v3 rig)
const CONE = new THREE.ConeGeometry(1, 1, 6);
const spike = (p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, len: number, r: number, rx: number, rz: number) => {
  const o = new THREE.Mesh(CONE, m); o.scale.set(r, len, r); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; p.add(o); return o; };
const hairX = (r: Rig2, col: string, st: "spiky" | "messy") => { const n = r.neck, hm = M(col, 0.38);
  part(n, rb(0.72, 0.2, 0.7, 0.09), hm, 0, 0.71, -0.02); part(n, rb(0.74, 0.5, 0.18, 0.07), hm, 0, 0.46, -0.31); [-1, 1].forEach((sd) => part(n, rb(0.09, 0.16, 0.34, 0.04), hm, sd * 0.36, 0.6, -0.14));
  if (st === "spiky") { for (let k = 0; k < 9; k++) { const a = -1 + (k / 8) * 2; spike(n, hm, a * 0.3, 0.8 + 0.05 * Math.cos(a * 2), -0.05 - 0.12 * Math.abs(a), 0.42 + 0.1 * random(`sp${k}`), 0.13, -0.45 - 0.2 * random(`sx${k}`), -a * 0.9); }
    for (let k = 0; k < 5; k++) { const a = -1 + (k / 4) * 2; spike(n, hm, a * 0.27, 0.6, 0.29, 0.32, 0.1, 2.5, -a * 0.35); } for (let k = 0; k < 4; k++) spike(n, hm, -0.3 + k * 0.2, 0.62, -0.36, 0.4, 0.12, -2.2, (k - 1.5) * 0.4);
    [-1, 1].forEach((sd) => { const o = part(n, rb(0.36, 0.17, 0.42, 0.08), hm, sd * 0.17, 0.79, 0.12); o.rotation.set(0.25, 0, -sd * 0.18); }); }
  else { for (let k = 0; k < 6; k++) { const a = -1 + (k / 5) * 2; spike(n, hm, a * 0.28, 0.76, 0.0 - 0.1 * Math.abs(a), 0.26, 0.12, -0.3, -a * 0.8); } for (let k = 0; k < 4; k++) { const a = -1 + (k / 3) * 2; spike(n, hm, a * 0.24, 0.6, 0.29, 0.22, 0.09, 2.6, -a * 0.3); } } };
const MAXL: Look2 = { skin: "#F2C9A0", hair: "#E8432E", shirt: "#2F80ED", pants: "#2D3142", shoe: "#F5F5F5", iris: "#2E7BFF", style: "none", pat: "hoodie" };
const CADL: Look2 = { skin: "#C98E66", hair: "#1E1A1A", shirt: "#FF8A3D", pants: "#2D3142", shoe: "#FFFFFF", iris: "#3A2A20", style: "none", pat: "hoodie" };
const SCOL: Look2 = { skin: "#8A8F99", hair: "#5A5F68", shirt: "#5A5F68", pants: "#3A3E46", shoe: "#2A2D33", iris: "#4FA8FF", style: "none", pat: "plain" };
const TYL: Look2 = { skin: "#E8B996", hair: "#5A3222", shirt: "#2EC4B6", pants: "#2D3142", shoe: "#FFFFFF", iris: "#6A4524", style: "bun", pat: "plain" };
const DDL: Look2 = { skin: "#7A5236", hair: "#1A1416", shirt: "#1E4FBF", pants: "#22252E", shoe: "#FFFFFF", iris: "#3A2A20", style: "short", pat: "stripe" };
const FRL: Look2 = { skin: "#F5D0B5", hair: "#F2C14E", shirt: "#FF9EC7", pants: "#6A4C93", shoe: "#FFFFFF", iris: "#3E7A46", style: "curly", pat: "plain" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (p: number[], l: number[], fov: number): Cam => ({ p: V3(p[0], p[1], p[2]), l: V3(l[0], l[1], l[2]), fov });
const lc = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DAY: Post3 = { focus: 12, ap: 0.0026, maxb: 0.01, bloom: 0.35, thr: 1.5, sat: 1.22, con: 1.12, vig: 0.38, tint: [1.06, 1.0, 0.92], lift: [0.02, 0.01, 0.0] };
const DUSK: Post3 = { ...DAY, bloom: 0.6, thr: 1.2, sat: 1.18, con: 1.14, vig: 0.45, tint: [1.06, 0.96, 1.02], lift: [0.02, 0.0, 0.03] };

// ---------------------------------------------------------------- timeline
export const L4_T = 3010;
const SH: [string, number][] = [["AERIAL", 0], ["GROW", 73], ["SHY", 157], ["NONAME", 225], ["ASKED", 253], ["ANSW", 287],
  ["VOTE1", 321], ["VOTE2", 435], ["MAIL", 495], ["READ1", 591], ["READ2", 626], ["WAVE", 671],
  ["T_SIGN", 752], ["T_TY", 795], ["T_WILL", 830], ["T_PROM", 871], ["T_HEARTS", 926], ["T_POP", 953], ["T_TWO", 1008], ["T_DOOR", 1034], ["T_BALC", 1063], ["T_FORGET", 1150],
  ["D_SIGN", 1196], ["D_DD", 1240], ["D_POP", 1273], ["D_NEXT", 1349], ["D_STARE", 1381], ["D_TY", 1412], ["D_DB", 1429], ["D_MORN", 1446],
  ["F_SIGN", 1492], ["F_FR", 1527], ["F_ONE", 1561], ["F_TINY", 1612], ["F_RULE", 1655], ["F_GROW", 1721], ["F_TOWER", 1861],
  ["C_BACK", 1898], ["C_SIGN", 1949], ["C_TEN", 2045], ["C_SHAKE", 2081], ["C_GROW", 2152], ["C_TALL", 2246], ["C_KNOCK", 2324], ["C_CARE", 2368],
  ["P_SIGN", 2405], ["P_TEXT", 2461], ["P_ONE", 2596], ["P_SCOTT", 2671], ["P_IF", 2743], ["P_PIZZA", 2817], ["P_WAIT", 2863], ["P_END", 2908]];
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const WHIPS = [321, 752, 1196, 1492, 1898, 2405, 2671];
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q; const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : L4_T;
  return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)), i }; };
const GROWF = 126, LET = [537, 550, 561, 568, 584], REVEAL = 478, TYP = 958, DDP = 1296, FRP = 1622, FE = [1740, 1774, 1802, 1833], KNOCK = 2357;
const CADK: [number, number][] = [[2150, 1], [2160, 2], [2176, 5], [2196, 6], [2214, 10]];
const cadFloors = (f: number) => { if (f < CADK[0][0]) return 1; for (let q = 1; q < CADK.length; q++) if (f < CADK[q][0]) { const [a, na] = CADK[q - 1], [b, nb] = CADK[q]; return lerp(na, nb, ez((f - a) / (b - a))); } return 10; };
// ---------------------------------------------------------------- textures (vote board, letters, comments with lit e's)
const voteT = (n: number, hl: number, reveal: number, qh: number) => once(`vote${n}_${hl}_${reveal}_${qh}`, () => tex(640, 480, (g) => {
  g.fillStyle = "#F7EBD2"; g.beginPath(); g.roundRect(12, 12, 616, 456, 26); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 12; g.stroke();
  g.textAlign = "center"; g.fillStyle = "#B0442A"; g.font = `400 64px ${CAPF}`; g.fillText("HIS NAME?", 320, 84);
  const rows: [string, number][] = [["FRANKIE", 2], ["FAIRS", 2], ["LIAM", 3], [reveal ? "SCOTT" : "? ? ?", reveal ? 6 : qh]];
  rows.forEach(([nm, c], i) => { if (i >= n) return; const y = 150 + i * 82, on = i === hl || (i === 3 && reveal);
    if (on) { g.fillStyle = i === 3 && reveal ? "#FFD23F" : "#FFE9B0"; g.beginPath(); g.roundRect(40, y - 52, 560, 72, 18); g.fill(); }
    g.textAlign = "left"; g.fillStyle = i === 3 && reveal ? "#C2185B" : "#2A1A10"; g.font = `400 ${i === 3 && reveal ? 64 : 56}px ${CAPF}`; g.fillText(nm, 70, y + 4);
    g.save(); g.translate(452, y - 14); g.scale(0.42, 0.42); g.fillStyle = c > 0 ? "#FF3B6B" : "#B8AEA4"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
    g.fillStyle = "#E0264F"; g.font = `400 56px ${CAPF}`; g.fillText(String(c), 492, y + 4); }); }));
const plate2T = (txt: string) => once("p2" + txt, () => tex(256, 96, (g) => { g.fillStyle = "#EDE6D8"; g.fillRect(0, 0, 256, 96); g.strokeStyle = "#5A4A3A"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 88);
  g.textAlign = "left"; g.textBaseline = "middle"; g.font = `400 62px ${CAPF}`; const full = "SCOTT", w = g.measureText(full).width; let x = 128 - w / 2;
  if (!txt) { g.textAlign = "center"; g.fillStyle = "#6A6058"; g.fillText("? ? ?", 128, 52); return; }
  for (let i = 0; i < full.length; i++) { const lit = i < txt.length; g.fillStyle = lit ? "#E0264F" : "rgba(106,96,88,0.25)"; if (lit) { g.shadowColor = "#FF6B9A"; g.shadowBlur = 14; } g.fillText(full[i], x, 52); g.shadowBlur = 0; x += g.measureText(full[i]).width; } }));
const cadT = (k: number) => once("cadT" + k, () => tex(512, 300, (g) => { g.fillStyle = "#F7EBD2"; g.beginPath(); g.roundRect(14, 14, 484, 272, 22); g.fill(); g.strokeStyle = "#7A4A22"; g.lineWidth = 10; g.stroke();
  g.fillStyle = "#8A6A4A"; g.font = `400 44px ${CAPF}`; g.fillText("Caden", 44, 78); g.fillStyle = "#2A1A10"; g.font = `400 52px ${CAPF}`; g.fillText("I would like a big", 44, 138);
  let x = 44; g.font = `400 46px ${CAPF}`; g.fillText("cottage pleas", x, 200); x += g.measureText("cottage pleas").width;
  const ew = g.measureText("e").width, es = Math.min(46, (46 * (468 - x)) / (10 * ew)); g.font = `400 ${es}px ${CAPF}`;
  for (let i = 0; i < 10; i++) { g.fillStyle = i < k ? "#FF2E7E" : "#2A1A10"; g.fillText("e", x, 200); x += (ew * es) / 46; }
  g.save(); g.translate(76, 244); g.scale(0.5, 0.5); g.fillStyle = "#FF3B6B"; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-68, 0, -46, -55, 0, -24); g.bezierCurveTo(46, -55, 68, 0, 0, 46); g.fill(); g.restore();
  g.fillStyle = "#E0264F"; g.font = `400 62px ${CAPF}`; g.fillText("1", 118, 266); }));
const setMap = (m: THREE.MeshStandardMaterial, t: THREE.Texture) => { if (m.map !== t) { m.map = t; m.needsUpdate = true; } };
const P_LONG = "ITS MEEEEEEE (everyone\nplease like my comment\nand I will throw a\nmassive pizza party trust)";

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.4; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const W = buildAll();
    const R: Record<string, Rig2> = { max: makeRig2(MAXL), cad: makeRig2(CADL), sco: makeRig2(SCOL), ty: makeRig2(TYL), dd: makeRig2(DDL), fr: makeRig2(FRL) };
    hairX(R.max, MAXL.hair, "spiky"); hairX(R.cad, CADL.hair, "messy");
    { const n = R.dd.neck, cm = M("#1B2A4A", 0.6); part(n, rb(0.76, 0.2, 0.74, 0.08), cm, 0, 0.72, 0); part(n, rb(0.64, 0.06, 0.36, 0.03), cm, 0, 0.64, 0.5); part(n, rb(0.2, 0.08, 0.04, 0.02), M("#FFD23F", 0.5), 0, 0.74, 0.37); }
    Object.values(R).forEach((r) => { W.R.add(r.root); r.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; }); });
    const sh = Object.fromEntries(Object.keys(R).map((k) => [k, blob(W.R, 0, 0, 1.6, 1.3, 0.8)]));
    const S: Record<string, Sign> = { sco: makeSign("Scott", "finally has a name", "#4FA8FF"), ty: makeSign("Tyty", "was promised a house", "#2EC4B6"), dd: makeSign("Dd_boss", "said: me", "#1E4FBF"), fr: makeSign("Freya", "said pleaseeee", "#FF5FA2"), cad: makeSign("Caden", "is back", "#FF8A3D") };
    Object.values(S).forEach((s) => W.R.add(s.g));
    const motes = makeMotes(120, "#FFF2B0", 0.1); W.R.add(motes);
    const sky = skyDome(); W.R.add(sky);
    const sunL = new THREE.DirectionalLight("#FFD9A6", 3); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); const sc = sunL.shadow.camera as THREE.OrthographicCamera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 220;
    sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#A8D8FF", "#7A9A4A", 1.2); const rim = new THREE.DirectionalLight("#FFE3C0", 1.2);
    return { W, R, sh, S, motes, sunL, hemi, rim }; }, []);
  const { W, R, sh, S, motes, sunL, hemi, rim } = B;
  const { k, t, u, s: s0 } = shotAt(f);
  let mood: Mood = GOLD; let post: Post3 = { ...DAY }; let cam = C([0, 3, 8], [0, 2, -6], 50); let shake = 0; let foc: THREE.Vector3 | null = null; let push = 0.1;
  const EX: Record<string, Expr3> = {}; const QA: string[] = [];
  Object.values(R).forEach((r) => { r.root.visible = false; }); Object.values(sh).forEach((b) => (b.visible = false)); Object.values(S).forEach((s) => (s.g.visible = false)); motes.visible = false;
  [...W.puffs, ...W.hearts, ...W.stars, ...W.flies].forEach((s) => (s.visible = false)); W.confetti.forEach((m) => (m.visible = false)); W.drops.forEach((m) => (m.visible = false)); W.hSign.visible = false; W.hat.visible = false; W.pbox.visible = false;
  const P = (n: string, p: P2, e: Expr3 = "happy") => { const r = R[n]; pose2(r, p); EX[n] = e; QA.push(n); const b = sh[n]; b.visible = true; b.position.set(r.root.position.x, (p.ground === false ? (p.y ?? 0) - 0.0 : 0) + 0.04, r.root.position.z);
    if (p.ground === false && (p.y ?? 0) > 0.5) { b.position.y = (p.y ?? 0) - 0.0 + 0.04; } };
  const fxP = (pool: THREE.Sprite[], i: number, pos: THREE.Vector3, sc: number, op: number) => { const q = pool[i % pool.length]; q.visible = true; q.position.copy(pos); q.scale.setScalar(sc); (q.material as THREE.SpriteMaterial).opacity = op; };
  const dust = (t0: number, cx: number, cz: number, rad: number, n: number, off: number, sz = 1.2) => { const tt = f - t0; if (tt < 0 || tt > 26) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + random("da" + q) * 0.3, rr = rad + tt * (0.12 + random("dr" + q) * 0.1) * sz;
    fxP(W.puffs, off + q, V3(cx + Math.cos(a) * rr * 1.1, 0.3 + tt * 0.03 + random("dy" + q) * 0.4 * sz, cz + Math.sin(a) * rr * 0.9), sz * (1 + tt * 0.08), (1 - tt / 26) * 0.95); } };
  const confetti = (t0: number, cx: number, cz: number, y0 = 4.5, life = 46) => { const tt = f - t0; if (tt >= 0 && tt < life) W.confetti.forEach((m, q) => { m.visible = true; const a = random("ca" + q) * Math.PI * 2, v = 0.06 + random("cv" + q) * 0.08, vy = 0.2 + random("cy" + q) * 0.2;
    m.position.set(cx + Math.cos(a) * v * tt, Math.max(0.05, y0 + vy * tt - 0.012 * tt * tt), cz + Math.sin(a) * v * tt * 0.6 + 1.2); m.rotation.set(tt * 0.3 + q, tt * 0.21 * (q % 3), q); }); };
  const sparkle = (t0: number, c: THREE.Vector3, r0: number, n = 14, off = 0, life = 24, sz = 1) => { const tt = f - t0; if (tt < 0 || tt >= life) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2, rr = r0 + tt * 0.04;
    fxP(W.stars, off + q, V3(c.x + Math.cos(a) * rr * 1.3, c.y + Math.sin(a) * rr, c.z + 0.2), sz * (0.3 * (1 - tt / life) + 0.08), 1 - tt / life); } };
  const heartFly = (t0: number, a: THREE.Vector3, b: THREE.Vector3, q: number, dur = 14, sz = 0.4) => { const tt = f - t0; if (tt < 0 || tt > dur + 6) return; const k2 = Math.min(1, tt / dur), p = a.clone().lerp(b, ez(k2)); p.y += Math.sin(k2 * Math.PI) * 0.8;
    fxP(W.hearts, q, p, tt > dur ? sz + (tt - dur) * 0.08 : sz, tt > dur ? 1 - (tt - dur) / 6 : 1); };
  const rise = (sg: { g: THREE.Group }, t0: number) => { const tt = f - t0; const y = tt < 0 ? 0.001 : Math.min(1.15, 1 + 0.25 * Math.exp(-tt / 4) * Math.sin(tt * 0.7) + (tt < 6 ? -1 + tt / 6 : 0)); sg.g.scale.set(1, Math.max(0.001, y), 1); sg.g.visible = tt >= 0; };
  const sq = (o: THREE.Object3D, v: number) => o.scale.set(1 / Math.sqrt(v), v, 1 / Math.sqrt(v));
  const drop = (H: { g: THREE.Group; body: THREE.Group; blob: THREE.Mesh }, t0: number) => { const fall = sm(t0 - 9, t0, f); const d = f < t0 - 9 ? 999 : f < t0 ? 20 * (1 - fall * fall) : 0; const tl = f - t0; const v = tl >= 0 ? 1 - 0.3 * Math.exp(-tl / 5) * Math.cos(tl * 0.62) : 1;
    H.g.visible = d < 900; H.body.position.y = d; sq(H.body, v); H.blob.visible = d < 900; };
  const lie = (sp: number) => 0.6 * Math.sin(f * sp);
  // ---------------------------------------------------- global state
  { let fl = 3; const tg = f - GROWF; if (tg >= 0) fl += Math.min(1, 1 - Math.exp(-tg / 1.6) * Math.cos(tg * 0.9)); setFloors(W.max, fl); sq(W.max.body, tg >= 0 && tg < 14 ? 1 + 0.12 * Math.exp(-tg / 3) * Math.sin(tg * 0.9) : 1); }
  setMap(W.maxSign.mat, commentT("max_builds commented:", "nice house!", 9800));
  W.wSign.g.visible = false; W.hSign.visible = false; W.mini.gate.visible = true; setMini(W.mini, 4); W.cad.g.visible = true; W.mini.ch.rotation.y = f * 0.03;
  // grey house: lit (state after Likes 3)
  W.grey.wins.forEach((w) => { w.m.visible = true; w.m.scale.setScalar(1); ((w.m as any).fr as THREE.Mesh).visible = true; }); W.grey.doorGlow.emissiveIntensity = mood === GOLD ? 0.4 : 1.4; W.grey.wins.forEach((w) => (w.mat.emissiveIntensity = k === "SHY" || k === "P_SCOTT" || k === "NONAME" ? 0.5 : 2.0)); W.grey.bl.visible = true;
  setMap(W.plateM, plate2T(f < LET[0] ? "" : "SCOTT".slice(0, LET.filter((l) => f >= l).length)));
  { const n = f < 287 ? 0 : Math.min(4, 1 + Math.floor((f - 287) / 7)); const hl = f >= 435 ? -1 : f >= 406 ? 2 : f >= 359 ? 1 : f >= 321 ? 0 : -1; const qh = f < 442 ? 0 : Math.min(6, 1 + Math.floor((f - 442) / 5));
    setMap(W.vote.mat, voteT(n, hl, f >= REVEAL ? 1 : 0, qh)); }
  rise(W.tSign, 748); rise(W.dSign, 1192); rise(W.fSign, 1488); rise(W.rule2, 1652); rise(W.pSign, 2400);
  setMap(W.cSign.mat, cadT(f < 2045 ? 10 * 0 : Math.min(10, Math.floor((f - 2045) / 3) + 1)));
  if (f < 2045) setMap(W.cSign.mat, cadT(0));
  setMap(W.pSign.mat, commentT("Caden", f < 2461 ? "ITS MEEEEEEE" : P_LONG, 1, "p"));
  drop(W.ty, TYP); drop(W.dd, DDP);
  { const H = W.fr; const tp = f - FRP; H.g.visible = tp >= 0; const s = tp < 0 ? 0 : tp < 6 ? ease(tp / 6) * 1.15 : 1 + 0.15 * Math.exp(-(tp - 6) / 4) * Math.cos((tp - 6) * 0.8); H.g.scale.setScalar(0.3 * Math.max(0.001, s));
    let n = 1, v = 1; FE.forEach((e0) => { const te = f - e0; if (te >= 0) n += Math.min(1, 1 - Math.exp(-te / 1.6) * Math.cos(te * 0.9)); if (te >= 0 && te < 14) v *= 1 + 0.12 * Math.exp(-te / 3) * Math.sin(te * 0.9); }); setFloors(H, n); sq(H.body, v); }
  { const H = W.cad; setFloors(H, cadFloors(f)); let jx = 0, jy = 0, v = 1, rz = 0;
    if (f >= 2121 && f < 2214) jx = 0.06 * sm(2121, 2150, f) * Math.sin(f * 2.1); CADK.forEach(([g0]) => { const tg = f - g0; if (tg >= 0 && tg < 14) v *= 1 + 0.1 * Math.exp(-tg / 3) * Math.sin(tg * 0.9); });
    const tk = f - KNOCK; if (tk >= 0 && tk < 14) jy = Math.sin((tk / 14) * Math.PI) * 0.7; if (tk >= 0) rz = 0.035 * Math.exp(-tk / 22) * Math.sin(tk * 0.25);
    if (f >= 2380 && f < 2392) jy += Math.sin(((f - 2380) / 12) * Math.PI) * 0.12;
    H.body.position.set(jx, jy, 0); sq(H.body, v); H.body.rotation.z = rz; }
  { const dream = k === "P_PIZZA"; W.bulbs.forEach((m, q) => (m.emissiveIntensity = dream ? 2.6 * (0.7 + 0.3 * Math.sin(f * 0.4 + q)) : 0.05)); W.boxes.forEach((b, q) => ((b as any).lid.rotation.x = dream ? -1.9 + 0.05 * q : 0)); }
  W.tw.beam.visible = false; W.tw.disc.visible = false; W.tw.spot.intensity = 0;
  // ---------------------------------------------------- poses
  const XA: [number, number, number] = [-0.3, -0.38, -1.75], XB: [number, number, number] = [-0.3, 0.38, -1.75]; // crossed arms (L, R)
  const WV = (a = 1): [number, number, number] => [-0.2, 2.5 + 0.28 * Math.sin(f * 0.55) * a, -0.5]; // right-arm wave
  const PL: [number, number, number] = [-0.5, -0.35, -1.5], PR: [number, number, number] = [-0.5, 0.35, -1.5]; // hands clasped
  const UPL: [number, number, number] = [-0.4, -2.5, -0.3], UPR: [number, number, number] = [-0.4, 2.5, -0.3]; // cheer
  const SIT = { lL: [-1.5, 1.5] as [number, number], lR: [-1.5, 1.5] as [number, number], ground: false };
  const look = (n: string, x: number, z: number) => { const r = R[n].root.position; return Math.atan2(x - r.x, z - r.z); };
  // ---------------------------------------------------- shots
  if (k === "AERIAL") { cam = lc(C([-26, 22, 24], [18, 0, -8], 46), C([-12, 12, 14], [16, 1, -8], 46), ez(u)); push = 0; foc = V3(14, 0, -8);
    P("max", { x: lerp(-4, 1, u), z: -4.4, ry: Math.PI / 2, ...walkP(f * 0.32, 0.9) }); P("cad", { x: CX - 1, z: -6.2, ry: 0.3, aR: WV() }); P("ty", { x: TYX + 1, z: -4.6, ry: -0.4 }); }
  if (k === "GROW") { cam = lc(C([7.2, 1.3, 1.6], [1.0, 4.6, -10], 62), C([6.6, 1.2, 0.6], [1.0, 5.4, -10], 62), ez(u)); push = 0.05; foc = V3(2.4, 2, -4.8);
    P("max", { x: 2.4, z: -4.8, ry: f < GROWF ? -2.6 : lerp(-2.6, 0.7, sm(GROWF + 6, GROWF + 14, f)), nod: f < GROWF + 6 ? -0.35 : 0, aL: f >= GROWF ? UPL : undefined, aR: f >= GROWF ? UPR : undefined }, f < GROWF ? "happy" : "grin");
    for (let q = 0; q < 14; q++) { const a = t - q * 3; if (a < 0 || a > 30) continue; fxP(W.hearts, q, V3(3.6 + (random("hx" + q) - 0.5) * 2.4, 2.4 + a * 0.12, -6.3), 0.32, Math.min(1, a / 3) * (1 - sm(22, 30, a))); }
    dust(GROWF, 0, -10, 3.6, 10, 0); shake = f >= GROWF ? 0.12 * Math.exp(-(f - GROWF) / 4) : 0; }
  if (k === "SHY") { cam = lc(C([WX + 1.2, 2.3, -2.6], [WX + 0.1, 1.35, -8.0], 36), C([WX + 1.0, 2.25, -3.1], [WX + 0.1, 1.35, -8.0], 36), ez(u)); foc = V3(WX, 1.4, -7.75);
    P("sco", { x: WX, z: -7.75, ry: 0.1, ...SIT, y: -0.42, lean: 0.18, nod: 0.25, aL: [-0.55, 0.12, -0.7], aR: [-0.55, -0.12, -0.7] }, "sad"); }
  if (k === "NONAME") { cam = C([WX - 1.95, 1.5, -4.6], [WX - 2.3, 1.3, -7.2], 30); foc = V3(WX - 2.3, 1.28, -6.85); push = 0.16; }
  if (k === "ASKED") { cam = lc(C([WX + 3.0, 2.0, 2.0], [WX + 3.0, 1.9, -6.4], 64), C([WX + 3.0, 2.0, 1.4], [WX + 3.0, 1.9, -6.4], 64), ez(u)); foc = V3(WX + 1.7, 2, -5.0);
    P("max", { x: WX + 1.7, z: -5.0, ry: 0.25, aR: [-1.55, 0.12, -0.1], aL: [0.15, -0.5, -1.6] }, "grin"); }
  if (k === "ANSW" || k === "VOTE1" || k === "VOTE2") { const vx = WX + 3.4;
    cam = k === "ANSW" ? lc(C([vx, 1.9, 0.6], [vx, 1.8, -6.5], 50), C([vx, 1.9, -0.4], [vx, 1.8, -6.5], 50), ez(u)) : k === "VOTE1" ? lc(C([vx, 1.85, -0.6], [vx, 1.75, -6.5], 50), C([vx, 1.85, -1.2], [vx, 1.75, -6.5], 50), ez(u)) : C([vx, 1.8, 0.2], [vx, 1.7, -6.5], 50);
    foc = V3(vx, 1.75, -6.5); push = k === "VOTE2" ? 0.05 : 0.06;
    if (k === "ANSW") for (let q = 0; q < 10; q++) heartFly(287 + q * 3, V3(vx - 3 + q * 0.6, 5.5, -3), V3(vx + (random("vh" + q) - 0.5) * 2.4, 1.8 + random("vy" + q), -6.3), q, 12);
    if (k === "VOTE2") { for (let q = 0; q < 6; q++) heartFly(442 + q * 5, V3(vx - 2.5 + q, 4.6, -3.5), V3(vx + 0.9, 0.95, -6.35), q, 10, 0.3); confetti(REVEAL, vx, -7.0, 3.6); sparkle(REVEAL, V3(vx, 0.95, -6.3), 0.8, 16, 0, 28); } }
  if (k === "MAIL") { cam = lc(C([WX - 2.05, 1.45, -4.2], [WX - 2.3, 1.29, -7.2], 30), C([WX - 2.15, 1.4, -4.9], [WX - 2.3, 1.29, -7.2], 30), ez(u)); foc = V3(WX - 2.3, 1.28, -6.83); push = 0.04;
    LET.forEach((l, q) => sparkle(l, V3(WX - 2.48 + q * 0.09, 1.28, -6.75), 0.06, 6, q * 6, 12, 0.22)); }
  if (k === "READ1") { cam = lc(C([WX - 3.3, 1.65, -3.4], [WX - 1.85, 1.6, -6.8], 48), C([WX - 3.2, 1.65, -3.6], [WX - 1.85, 1.6, -6.8], 48), ez(u)); foc = V3(WX - 2.3, 1.3, -6.85);
    P("sco", { x: WX - 1.45, z: -6.55, ry: -0.8, lean: 0.14, nod: 0.3, turn: -0.3 }, "shocked"); }
  if (k === "READ2") { cam = lc(C([WX - 3.0, 2.15, -3.0], [WX - 1.75, 1.95, -6.6], 42), C([WX - 2.8, 2.15, -3.6], [WX - 1.75, 1.95, -6.6], 42), ez(u)); foc = V3(WX - 1.45, 2.1, -6.55);
    const rub = f < 650; P("sco", { x: WX - 1.45, z: -6.55, ry: -0.8, lean: f > 650 ? 0.24 : 0.05, nod: f > 650 ? 0.32 : 0.1, turn: -0.3, aR: rub ? [-1.9, -0.45, -2.3 + 0.2 * Math.sin(f * 0.9)] : undefined }, f > 650 ? "shocked" : "tired"); }
  if (k === "WAVE") { cam = lc(C([WX - 1.1, 2.15, -1.0], [WX - 1.2, 2.3, -6.55], 52), C([WX - 1.1, 2.2, -1.4], [WX - 1.2, 2.35, -6.55], 52), ez(u)); foc = V3(WX - 1.45, 2.2, -6.55);
    const tr = sm(675, 700, f); P("sco", { x: WX - 1.45, z: -6.55, ry: lerp(-0.8, 0, tr), aR: f >= 708 ? WV() : undefined, nod: f < 700 ? 0.15 : -0.05, tilt: f > 708 ? 0.12 : 0 }, f < 690 ? "shocked" : f < 708 ? "worried" : "happy"); }
  // ---- Tyty
  if (k === "T_SIGN") { cam = lc(C([TYX - 3.4, 1.85, -0.4], [TYX - 3.4, 1.75, -6.4], 50), C([TYX - 3.4, 1.85, -1.0], [TYX - 3.4, 1.75, -6.4], 50), ez(u)); foc = V3(TYX - 3.4, 1.75, -6.4); }
  if (k === "T_TY") { cam = lc(C([TYX + 0.9, 2.15, -1.6], [TYX + 0.9, 2.2, -5.6], 42), C([TYX + 0.9, 2.15, -2.2], [TYX + 0.9, 2.25, -5.6], 42), ez(u)); foc = V3(TYX + 0.9, 2.2, -5.6);
    P("ty", { x: TYX + 0.9, z: -5.6, ry: 0.1, aL: XA, aR: XB, tilt: 0.1 }, "smug"); }
  if (k === "T_WILL") { cam = lc(C([TYX - 1.2, 2.1, -0.6], [TYX - 1.5, 2.2, -4.4], 40), C([TYX - 1.3, 2.15, -1.2], [TYX - 1.5, 2.25, -4.4], 40), ez(u)); foc = V3(TYX - 1.5, 2.2, -4.4);
    P("max", { x: TYX - 1.5, z: -4.4, ry: 0.15, aR: [-1.45, 0.25, -1.1], aL: [0.1, -0.45, -1.5], lean: f > 853 ? 0.06 : 0 }, "grin"); }
  if (k === "T_PROM") { cam = lc(C([TYX + 0.05, 2.2, 1.2], [TYX + 0.05, 2.0, -4.8], 48), C([TYX + 0.05, 2.2, 0.6], [TYX + 0.05, 2.05, -4.8], 48), ez(u)); foc = V3(TYX, 2, -4.8);
    P("max", { x: TYX - 0.9, z: -4.8, ry: 0.35, aR: [-0.95, 0.55, -1.9], nod: 0.12 * Math.sin(f * 0.2) }, "happy"); P("ty", { x: TYX + 1.0, z: -4.9, ry: -0.35, aL: XA, aR: XB, tilt: -0.08 }, "smug"); }
  if (k === "T_HEARTS" || k === "T_POP") { cam = k === "T_HEARTS" ? lc(C([TYX - 3.8, 2.6, 2.2], [TYX + 0.4, 2.6, -9], 52), C([TYX - 3.5, 2.5, 1.8], [TYX + 0.4, 2.7, -9], 52), ez(u)) : lc(C([TYX - 3.4, 1.8, 2.4], [TYX + 0.3, 3.6, -10], 58), C([TYX - 3.1, 1.7, 2.0], [TYX + 0.3, 3.8, -10], 58), ez(u));
    foc = V3(TYX, 2, -9); P("max", { x: TYX - 1.9, z: -4.3, ry: Math.PI - 0.25, nod: -0.25 }, f >= TYP ? "shocked" : "happy"); P("ty", { x: TYX - 0.1, z: -4.7, ry: Math.PI + 0.1, nod: -0.3, aL: f >= TYP ? UPL : undefined, aR: f >= TYP ? UPR : undefined }, f >= TYP ? "grin" : "happy");
    for (let q = 0; q < 4; q++) heartFly(926 + q * 5, V3(TYX - 6 + q * 2, 9, -4), V3(TYX + (q - 1.5) * 0.8, 1.2, -9.5), q, 16, 0.6);
    dust(TYP, TYX, -10, 3.4, 24, 0); confetti(TYP, TYX, -10); shake = f >= TYP ? 0.3 * Math.exp(-(f - TYP) / 4) : 0; }
  if (k === "T_TWO") { cam = lc(C([TYX + 2.6, 0.7, -2.6], [TYX + 0.2, 4.6, -10], 64), C([TYX + 2.4, 0.7, -3.2], [TYX + 0.2, 5.0, -10], 64), ez(u)); foc = V3(TYX, 3.5, -10); push = 0.04;
    sparkle(1010, V3(TYX - 1.3, 4.1, -7.1), 0.5, 10, 0, 20); sparkle(1018, V3(TYX + 1.3, 4.1, -7.1), 0.5, 10, 12, 20); }
  if (k === "T_DOOR") { cam = lc(C([TYX - 0.8, 1.5, -1.6], [TYX - 1.19, 1.35, -7.2], 48), C([TYX - 0.9, 1.45, -2.2], [TYX - 1.19, 1.35, -7.2], 48), ez(u)); foc = V3(TYX - 1.19, 1.1, -7.2); sparkle(1044, V3(TYX - 1.19, 1.4, -7.0), 0.6, 12, 0, 22); }
  if (k === "T_BALC" || k === "T_FORGET" || k === "D_NEXT") { const bx = TYX + 3.55, by = 2.86, bz = -9.6;
    const watch = k === "T_BALC" && f >= 1112; const turnL = k === "D_NEXT" ? sm(1352, 1362, f) : 0;
    P("ty", { x: bx, z: bz, y: by, ground: false, ry: k === "T_FORGET" ? 0.5 : k === "D_NEXT" ? lerp(0.2, Math.PI / 2, turnL) : watch ? 0.3 + 0.5 * Math.sin((f - 1112) * 0.07) : 0.2,
      aR: k === "T_FORGET" ? [-1.55, 0.12, -0.1] : watch ? [-2.25, -0.5, -1.7] : k === "T_BALC" && f < 1090 ? WV(0.6) : undefined, aL: k === "T_FORGET" ? [0.1, -0.5, -1.6] : undefined, nod: watch ? 0.05 : 0 }, k === "D_NEXT" && f > 1360 ? "shocked" : k === "T_FORGET" ? "smug" : "happy");
    if (k === "T_BALC") { cam = lc(C([TYX + 7.4, 3.3, -3.2], [bx - 0.2, 3.8, bz], 44), C([TYX + 6.8, 3.4, -3.8], [bx - 0.2, 3.9, bz], 44), ez(u)); foc = V3(bx, 4, bz); }
    if (k === "T_FORGET") { cam = lc(C([bx + 1.3, 4.6, -6.3], [bx, 4.9, bz], 40), C([bx + 1.1, 4.7, -6.9], [bx, 4.95, bz], 40), ez(u)); foc = V3(bx, 5, bz); }
    if (k === "D_NEXT") { cam = C([bx + 2.0, 4.7, -6.4], [bx + 0.3, 4.9, bz], 40); foc = V3(bx, 5, bz); } }
  // ---- Dd_boss
  if (k === "D_SIGN") { cam = lc(C([DDX + 3.3, 1.85, -0.6], [DDX + 3.3, 1.75, -6.4], 48), C([DDX + 3.3, 1.85, -1.2], [DDX + 3.3, 1.75, -6.4], 48), ez(u)); foc = V3(DDX + 3.3, 1.75, -6.4); }
  if (k === "D_DD") { cam = lc(C([DDX + 1.1, 2.15, -1.6], [DDX + 1.1, 2.2, -5.6], 42), C([DDX + 1.1, 2.15, -2.2], [DDX + 1.1, 2.25, -5.6], 42), ez(u)); foc = V3(DDX + 1.1, 2.2, -5.6);
    P("dd", { x: DDX + 1.1, z: -5.6, ry: -0.1, aR: [-1.4, -0.3, -1.3], aL: XA }, "grin"); }
  if (k === "D_POP") { cam = lc(C([TYX - 7.5, 3.4, -0.4], [TYX + 6, 3.2, -10], 50), C([TYX - 7.0, 3.2, -1.0], [TYX + 6, 3.3, -10], 50), ez(u)); foc = V3(TYX + 5, 2.5, -10); push = 0.04;
    for (let q = 0; q < 4; q++) heartFly(1273 + q * 5, V3(DDX - 4 + q * 2, 10, -4), V3(DDX + (q - 1.5) * 0.8, 1.2, -9.5), q, 14, 0.7);
    dust(DDP, DDX, -10, 3.4, 24, 0); confetti(DDP, DDX, -10); shake = f >= DDP ? 0.25 * Math.exp(-(f - DDP) / 4) : 0;
    P("dd", { x: DDX - 2.0, z: -4.6, ry: Math.PI - 0.5, nod: -0.3, aL: f >= DDP ? UPL : undefined, aR: f >= DDP ? UPR : undefined }, f >= DDP ? "grin" : "happy"); }
  if (k === "D_STARE" || k === "D_TY" || k === "D_DB" || k === "D_MORN") { const ty0 = V3(TYX + 3.55, 2.86, -9.6), dd0 = V3(DDX - 3.55, 2.86, -9.6);
    const sq2 = k === "D_TY" || k === "D_DB" ? 1 : 0;
    P("ty", { x: ty0.x, z: ty0.z, y: ty0.y, ground: false, ry: Math.PI / 2, aL: XA, aR: XB, lean: 0.05 * sq2 }, "angry"); P("dd", { x: dd0.x, z: dd0.z, y: dd0.y, ground: false, ry: -Math.PI / 2, aL: XA, aR: XB, lean: 0.05 * sq2 }, "angry");
    if (k === "D_STARE") { cam = lc(C([(TYX + DDX) / 2, 4.0, 1.4], [(TYX + DDX) / 2, 3.9, -9.8], 50), C([(TYX + DDX) / 2, 4.0, 0.8], [(TYX + DDX) / 2, 3.95, -9.8], 50), ez(u)); foc = V3((TYX + DDX) / 2, 4, -9.6); }
    if (k === "D_TY") { cam = C([ty0.x + 2.2, 4.85, -8.0], [ty0.x + 0.25, 4.95, ty0.z], 40); foc = ty0.clone().setY(5); push = 0.12; }
    if (k === "D_DB") { cam = C([dd0.x - 2.2, 4.85, -8.0], [dd0.x - 0.25, 4.95, dd0.z], 40); foc = dd0.clone().setY(5); push = 0.12; }
    if (k === "D_MORN") { cam = lc(C([(TYX + DDX) / 2, 4.6, 4.0], [(TYX + DDX) / 2, 4.2, -9.8], 46), C([(TYX + DDX) / 2, 4.3, 2.6], [(TYX + DDX) / 2, 4.0, -9.8], 46), ez(u)); foc = V3((TYX + DDX) / 2, 4, -9.6);
      const q = sm(0.0, 0.85, u); mood = q < 0.5 ? mixMood(NIGHT, SUNSET, q * 2) : mixMood(SUNSET, GOLD, (q - 0.5) * 2); post = q < 0.6 ? { ...DUSK } : { ...DAY }; } }
  // ---- Freya
  if (k === "F_SIGN") { cam = lc(C([FRX + 2.6, 1.85, -0.2], [FRX + 2.6, 1.75, -6.4], 50), C([FRX + 2.6, 1.85, -0.8], [FRX + 2.6, 1.75, -6.4], 50), ez(u)); foc = V3(FRX + 2.6, 1.75, -6.4); }
  if (k === "F_FR") { cam = lc(C([FRX + 0.3, 2.1, -1.6], [FRX + 0.3, 2.2, -5.6], 42), C([FRX + 0.3, 2.1, -2.2], [FRX + 0.3, 2.25, -5.6], 42), ez(u)); foc = V3(FRX + 0.3, 2.2, -5.6);
    P("fr", { x: FRX + 0.3, z: -5.6, ry: 0, aL: PL, aR: PR, tilt: 0.15 + 0.05 * Math.sin(f * 0.2), nod: -0.1 }, "worried"); }
  if (k === "F_ONE") { cam = lc(C([FRX - 1.0, 1.6, -1.6], [FRX + 0.3, 2.5, -8], 50), C([FRX - 0.9, 1.6, -2.2], [FRX + 0.3, 2.3, -8], 50), ez(u)); foc = V3(FRX + 0.6, 2, -6.6);
    heartFly(1566, V3(FRX - 1.5, 7.5, -6), V3(FRX, 0.6, -9.6), 0, 34, 0.55); P("fr", { x: FRX + 0.7, z: -6.6, ry: Math.PI - 0.3, nod: lerp(-0.45, 0.2, sm(1566, 1600, f)) }, "happy"); }
  if (k === "F_TINY" || k === "F_GROW") W.fSign.g.visible = false;
  if (k === "F_TINY") { cam = lc(C([FRX + 0.8, 1.6, -3.4], [FRX + 0.8, 1.35, -9.2], 52), C([FRX + 0.8, 1.55, -3.8], [FRX + 0.8, 1.3, -9.2], 52), ez(u)); foc = V3(FRX + 0.6, 1.0, -9.0);
    P("fr", { x: FRX + 1.55, z: -8.9, ry: -0.5, nod: 0.4, aL: f > 1628 ? [-0.6, 0.6, -1.9] : undefined, aR: f > 1628 ? [-0.6, -0.6, -1.9] : undefined }, f < FRP + 2 ? "happy" : "shocked"); dust(FRP, FRX, -10, 1.0, 10, 0, 0.5); }
  if (k === "F_RULE") { cam = lc(C([FRX - 2.9, 1.85, -0.2], [FRX - 2.9, 1.75, -6.6], 50), C([FRX - 2.9, 1.85, -0.8], [FRX - 2.9, 1.75, -6.6], 50), ez(u)); foc = V3(FRX - 2.9, 1.75, -6.6); }
  if (k === "F_GROW") { const ly = lerp(1.2, 3.0, sm(1730, 1845, f)); cam = C([FRX + 0.3, 0.9, -3.4], [FRX + 0.3, ly, -10], 58); foc = V3(FRX, 2, -10); push = 0.05;
    P("fr", { x: FRX + 1.2, z: -8.3, ry: -0.6, nod: -0.4, aL: f > 1833 ? UPL : undefined, aR: f > 1833 ? UPR : undefined }, f > 1833 ? "grin" : "shocked");
    FE.forEach((e0, q) => { dust(e0, FRX, -10, 1.0, 6, q * 6, 0.45); sparkle(e0, V3(FRX, 0.8 + (q + 1) * 0.81, -8.9), 0.45, 8, q * 8, 16); }); }
  if (k === "F_TOWER") { cam = lc(C([FRX - 0.3, 2.5, 1.4], [FRX + 0.6, 2.6, -9.4], 50), C([FRX - 0.2, 2.5, 0.8], [FRX + 0.6, 2.7, -9.4], 50), ez(u)); foc = V3(FRX + 1.1, 2.2, -5.4);
    P("fr", { x: FRX + 1.1, z: -5.4, ry: -0.3, aR: WV() }, "grin"); }
  // ---- Caden
  if (k === "C_BACK") { cam = lc(C([CX - 0.3, 2.15, -1.6], [CX - 0.3, 2.3, -6.3], 44), C([CX - 0.3, 2.15, -2.2], [CX - 0.3, 2.35, -6.3], 44), ez(u)); foc = V3(CX - 0.3, 2.2, -6.3);
    const tj = f - 1900, jy = tj >= 0 && tj < 14 ? Math.sin((tj / 14) * Math.PI) * 0.5 : 0; P("cad", { x: CX - 0.3, z: -6.3, ry: 0, y: jy, aL: tj < 14 ? UPL : undefined, aR: tj < 14 ? UPR : WV() }, "grin"); }
  if (k === "C_SIGN" || k === "C_TEN") { const sx = CX + 2.5; cam = k === "C_SIGN" ? lc(C([sx, 1.85, -0.2], [sx, 1.75, -6.6], 50), C([sx, 1.85, -0.8], [sx, 1.75, -6.6], 50), ez(u)) : lc(C([sx + 0.46, 1.6, -1.8], [sx + 0.46, 1.5, -6.6], 50), C([sx + 0.46, 1.55, -2.0], [sx + 0.46, 1.45, -6.6], 50), ez(u)); foc = V3(sx, 1.75, -6.6); }
  if (k === "C_SHAKE") { cam = lc(C([CX - 4.6, 2.4, 1.6], [CX - 0.6, 2.8, -10], 50), C([CX - 4.3, 2.3, 1.0], [CX - 0.6, 2.9, -10], 50), ez(u)); foc = V3(CX, 2.5, -9);
    const wob = 0.25 * Math.sin(f * 0.9); P("cad", { x: CX - 1.7, z: -4.9, ry: -0.25, y: f > 2121 ? Math.abs(Math.sin(f * 0.45)) * 0.25 : 0, aL: f > 2121 ? [0.1, -1.35 - wob, -0.3] : undefined, aR: f > 2121 ? [0.1, 1.35 + wob, -0.3] : undefined }, f > 2121 ? "shocked" : "grin"); shake = f > 2121 ? 0.05 : 0; dust(2125, CX, -10, 2.6, 10, 0, 0.8); }
  if (k === "C_GROW") { const top = 3 + cadFloors(f) * 2.7; cam = C([CX + 5.2, 1.0, -2.2], [CX, Math.min(top - 1.0, 22), -10], 66); foc = V3(CX, 8, -10); push = 0.02;
    CADK.forEach(([g0], q) => dust(g0, CX, -10, 2.6, 8, q * 8, 0.9)); shake = CADK.reduce((a, [g0]) => a + (f >= g0 ? 0.1 * Math.exp(-(f - g0) / 3) : 0), 0); }
  if (k === "C_TALL") { cam = lc(C([CX - 32, 7, 18], [CX, 15, -10], 46), C([CX - 28, 8, 15], [CX, 15.5, -10], 46), ez(u)); foc = V3(CX, 12, -10); push = 0.03; }
  if (k === "C_KNOCK") { const dx = CX - 0.88; cam = lc(C([CX - 4.6, 2.3, -3.6], [dx - 0.1, 1.75, -7.1], 44), C([CX - 4.4, 2.3, -3.8], [dx - 0.1, 1.8, -7.1], 44), ez(u)); foc = V3(dx, 2, -7);
    const kp = f >= 2345 && f < 2362 ? Math.max(0, Math.sin((f - 2345) * 0.75)) : 0; P("max", { x: dx + 0.1, z: -6.75, ry: Math.PI, aR: f >= 2340 ? [-1.45, 0.1, -0.6 - 0.7 * kp] : undefined }, f > KNOCK + 2 ? "shocked" : "happy");
    shake = f >= KNOCK ? 0.22 * Math.exp(-(f - KNOCK) / 5) : 0; }
  if (k === "C_CARE") { cam = lc(C([CX - 3.4, 1.2, -2.4], [CX - 0.4, 7.5, -10], 62), C([CX - 3.1, 1.2, -2.8], [CX - 0.4, 8.0, -10], 62), ez(u)); foc = V3(CX - 0.9, 2, -7);
    const kp = f >= 2378 && f < 2390 ? Math.max(0, Math.sin((f - 2378) * 0.9)) : 0; P("max", { x: CX - 0.78, z: -6.75, ry: Math.PI, lean: 0.05, aR: [-1.5, 0.1, -0.3 - 0.3 * kp] }, "worried"); }
  // ---- pizza party
  if (k === "P_SIGN") { cam = lc(C([CX - 1.2, 2.0, 3.4], [CX - 1.2, 1.9, -6.2], 64), C([CX - 1.2, 2.0, 2.8], [CX - 1.2, 1.95, -6.2], 64), ez(u)); foc = V3(CX - 0.4, 2, -4.9);
    P("cad", { x: CX + 0.3, z: -4.9, ry: -0.25, aL: [-0.75, 0.25, -1.0], aR: [-0.75, -0.25, -1.0] }, "grin"); const r = R.cad; r.root.updateMatrixWorld(true); const a = r.hand[0].getWorldPosition(V3(0, 0, 0)), b = r.hand[1].getWorldPosition(V3(0, 0, 0));
    W.pbox.visible = true; W.pbox.position.copy(a).add(b).multiplyScalar(0.5).add(V3(0, 0.12, 0.05)); W.pbox.rotation.set(0, r.root.rotation.y, 0); }
  if (k === "P_TEXT") { const sx = CX - 2.6; cam = lc(C([sx, 1.85, -0.4], [sx, 1.75, -6.4], 50), C([sx, 1.85, -1.1], [sx, 1.75, -6.4], 50), ez(u)); foc = V3(sx, 1.75, -6.4); }
  if (k === "P_ONE") { const hx = CX - 2.6 + 0.92; cam = C([hx + 0.1, 2.32, -4.2], [hx + 0.1, 2.27, -6.4], 40); foc = V3(hx, 2.27, -6.4); push = 0.2; }
  if (k === "P_SCOTT") { cam = lc(C([WX - 1.0, 2.3, -2.7], [WX - 0.1, 1.35, -8.0], 36), C([WX - 0.8, 2.25, -3.2], [WX - 0.1, 1.35, -8.0], 36), ez(u)); foc = V3(WX, 1.4, -7.75);
    P("sco", { x: WX, z: -7.75, ry: -0.1, ...SIT, y: -0.42, lean: 0.22, nod: 0.3, aL: [-0.55, 0.12, -0.7], aR: [-0.55, -0.12, -0.7] }, "sad"); }
  if (k === "P_IF") { cam = lc(C([PX - 0.6, 3.5, -0.4], [PX, 1.8, -9], 50), C([PX - 0.4, 3.4, -0.9], [PX, 1.8, -9], 50), ez(u)); foc = V3(PX, 1.2, -9); }
  if (k === "P_PIZZA") { cam = lc(C([PX - 0.2, 2.5, 0.6], [PX, 2.0, -8.6], 60), C([PX - 0.2, 2.5, 0.0], [PX, 2.05, -8.6], 60), ez(u)); foc = V3(PX, 2, -7.6);
    const dn = (q: number) => Math.abs(Math.sin(f * 0.35 + q)) * 0.25;
    P("sco", { x: PX, z: -7.2, ry: 0, y: dn(0), aL: UPL, aR: UPR }, "grin"); P("cad", { x: PX - 1.6, z: -7.5, ry: 0.35, y: dn(1), aR: UPR, aL: [-1.3, 0.25, -0.9] }, "grin"); P("max", { x: PX + 1.6, z: -7.5, ry: -0.35, y: dn(2), aL: UPL, aR: UPR }, "grin");
    P("ty", { x: PX - 2.9, z: -8.3, ry: 0.5, y: dn(3), aR: WV() }, "happy"); P("dd", { x: PX + 2.9, z: -8.3, ry: -0.5, y: dn(4), aL: UPL }, "happy"); P("fr", { x: PX + 0.9, z: -9.9, ry: 0, y: dn(5), aL: UPL, aR: UPR }, "grin");
    confetti(2819, PX, -8.4, 5.5, 46); W.hat.visible = true; }
  if (k === "P_WAIT" || k === "P_END") { const cx = PX - 1.0, cz = -7.6;
    P("sco", { x: cx, z: cz - 0.05, ry: 0, ...SIT, y: -0.2, lL: [-1.5, 1.4 + 0.25 * Math.sin(f * 0.18)], lR: [-1.5, 1.4 - 0.25 * Math.sin(f * 0.18)], nod: 0.05, turn: 0.25 * Math.sin(f * 0.03), aL: [-0.25, -0.15, -0.6], aR: [-0.25, 0.15, -0.6] }, k === "P_END" ? "happy" : "worried");
    W.hat.visible = true;
    if (k === "P_WAIT") { cam = lc(C([cx + 2.8, 1.5, cz + 5.4], [cx + 0.1, 1.15, cz], 44), C([cx + 2.5, 1.5, cz + 4.8], [cx + 0.1, 1.2, cz], 44), ez(u)); foc = V3(cx, 1.6, cz); }
    else { cam = lc(C([cx + 2.5, 1.5, cz + 4.8], [cx + 0.1, 1.2, cz], 44), C([PX - 5.5, 6.4, 3.6], [PX + 1.8, 1.8, -8.0], 48), ez(sm(0, 0.8, u))); foc = V3(PX, 1.6, -8); push = 0; } }
  if (k.startsWith("P_") && k !== "P_SIGN" && k !== "P_TEXT" && k !== "P_ONE") { const q = k === "P_SCOTT" ? 0.15 : 0.5; mood = mixMood(SUNSET, NIGHT, q); post = { ...DUSK }; }
  if (k === "P_PIZZA") post = { ...DUSK, bloom: 0.55, thr: 1.2, sat: 1.28 };
  // ---------------------------------------------------- camera v3 (living camera + whip pans)
  const st = f - s0; const c3 = live(cam, st, u, shotAt(f).i * 1.7 + 0.3, push, 1); const wp = whip(f, WHIPS, 1);
  // faces v3 + accessories
  Object.entries(EX).forEach(([n, e]) => { const r = R[n]; const blink = (f + ((r.root.id * 37) % 100) * 7) % 96 < 3 && e !== "tired" && e !== "shocked"; r.face.material = faceMat3(r.look.iris, e, blink, k === "C_CARE" && n === "max"); });
  if (W.hat.visible) { const r = R.sco; r.root.updateMatrixWorld(true); W.hat.position.copy(r.neck.localToWorld(V3(0, 0.66, 0))); W.hat.quaternion.copy(r.neck.getWorldQuaternion(new THREE.Quaternion())); W.hat.rotateZ(-0.18); }
  // name signs (only in the intro shot of each character)
  const NS: [string, string, number, number][] = [["sco", "WAVE", 704, 752], ["ty", "T_TY", 800, 830], ["dd", "D_DD", 1244, 1273], ["fr", "F_FR", 1532, 1561], ["cad", "C_BACK", 1914, 1949]];
  NS.forEach(([n, sk, a, b]) => { if (k === sk) poseSign(S[n], R[n], c3.p, f, a, b); });
  // ---------------------------------------------------- lights + mood
  const lampOn = (m: Mood) => { W.glassAll.forEach((g, q) => { const th = 0.15 + random("wo" + q) * 0.8; g.emissiveIntensity = m.win * sm(th - 0.05, th + 0.05, m.win / 3.2); g.color.set(m.win > 1 ? "#FFE2B0" : "#A9DDF7"); });
    W.mini.glass.emissiveIntensity = m.win * 0.8; W.lamps.forEach((l) => (l.emissiveIntensity = 0.3 + m.lamp * 0.8)); W.lampMs.forEach((l, q) => (l.emissiveIntensity = m.lamp * sm(0.1 + random("lo" + q) * 0.15, 0.3, m.lamp / 4))); };
  lampOn(mood);
  W.ripSign.visible = mood.stars > 0.4; (W.ripSign.material as THREE.MeshBasicMaterial).color.setScalar(1.5);
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize(); const night = mood.stars > 0.6;
  sunL.color.set(mood.sunC); sunL.intensity = mood.sun; sunL.position.copy(c3.l).add(sd.clone().multiplyScalar(70)); sunL.target.position.copy(c3.l); sunL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = c3.l.clone().sub(c3.p).setY(0).normalize(); rim.position.copy(c3.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(c3.l); rim.target.updateMatrixWorld(); rim.color.set(night ? "#B48CFF" : "#FFE3C0"); rim.intensity = 1.2; }
  W.sun.position.copy(V3(-0.55, Math.max(-0.05, mood.sunDir[1] * 0.6), -0.8).normalize().multiplyScalar(380)); W.sun.visible = !night; (W.sun.material as THREE.SpriteMaterial).color.setRGB(5, lerp(2.2, 3.6, sm(0.1, 0.4, mood.sunDir[1])), lerp(1.2, 2.2, sm(0.1, 0.4, mood.sunDir[1])));
  W.moon.position.set(120, 150, -330); W.moon.visible = mood.stars > 0.3; (W.moon.material as THREE.SpriteMaterial).opacity = sm(0.3, 0.9, mood.stars);
  (W.starsBg.material as THREE.PointsMaterial).opacity = mood.stars * 0.9;
  W.clouds.forEach((c) => c.children.forEach((m) => { const mm = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; mm.emissive.set(night ? "#3A3570" : "#FFE6CC"); mm.emissiveIntensity = night ? 0.4 : 0.3; }));
  { const near = W.posts.map((p, q) => ({ p, q, d: p.distanceTo(c3.l) })).sort((a, b) => a.d - b.d).slice(0, 4); W.pl.forEach((l, q) => { l.position.copy(near[q].p).setY(4.2); l.intensity = mood.lamp * (W.lampMs[near[q].q].emissiveIntensity / Math.max(0.01, mood.lamp)); }); }
  W.warm.position.set(PX, 3.0, -8.4); W.warm.intensity = k === "P_PIZZA" ? 6 : 0;
  if (mood !== GOLD || k.startsWith("P_")) { poseMotes(motes, V3(c3.l.x, 0.3, c3.l.z), [12, 6, 12], f, "lm", 0.003); }
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), night ? 40 : 80, night ? 260 : 420);
  const cm = camera as THREE.PerspectiveCamera; const sx = shake * (random("sx" + f) - 0.5), sy = shake * (random("sy" + f) - 0.5);
  c3.p.add(V3(sx, sy, 0)); c3.l.add(V3(sx * 0.6, sy * 0.6, 0)); applyCam(cm, c3, wp.yaw); cm.near = 0.05; cm.updateProjectionMatrix();
  post = { ...post, focus: foc ? c3.p.distanceTo(foc) : c3.p.distanceTo(c3.l), blur: wp.blur };
  qaProbe(f, cm, W.R, [...QA.map((n) => ({ name: n, obj: R[n].root, head: R[n].neck, feet: R[n].foot, main: true, air: R[n].root.position.y > 0.3 } as any)), ...Object.entries(S).filter(([, s]) => s.g.visible).map(([n, s]) => ({ name: "sign_" + n, obj: s.g, main: true }))],
    [W.ty.g, W.dd.g, W.cad.g, W.grey.g, W.party], (x, z) => 0);
  return (<>
    <primitive object={hemi} /><primitive object={sunL} /><primitive object={sunL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={W.R} /><PostFX3 p={post} f={f} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["follower", "house", "likes", "comment", "bigger", "shy", "name", "answered", "six", "scott", "mailbox", "waved", "tyty", "promise", "real", "floors", "red", "balcony", "forgets",
  "dd_boss", "me", "next", "stare", "morning", "freya", "pleeease", "small", "rule", "e", "e's", "tower", "caden", "back", "cottage", "pleeeeease", "ten", "tallest", "jumps", "carefully", "pizza", "party", "one", "enough", "waiting", "s", "c", "o", "t"]);
const clean = (w: string) => w.toLowerCase().replace(/[.,?!:"“”…\\]/g, "");
const disp = (w: string) => { const c = clean(w); if (c === "pleeease") return "PLEASEEEE"; if (c === "pleeeeease") return "PLEASEEEEEEEEEE"; if (c === "dd_boss") return "DD_BOSS"; return w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”\\]/g, "").toUpperCase(); };
const Word: React.FC<{ f: number }> = ({ f }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : L4_T; const end = Math.min(nxt, MW[i][2] + 12); if (f >= end || f < s) return null;
  return <Cap3 txt={disp(w)} t={f - s} top={f >= 2596 && f < 2671 ? 330 : 1480} col={KEYW.has(clean(w)) ? "#FFE14D" : "#FFFFFF"} />;
};
const Burst: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string; s?: number }> = ({ f, a, txt, x, y, rot, col, bg, s = 1 }) => {
  const t = f - a; if (t < 0 || t > 18) return null; const sc = (t < 4 ? lerp(0.2, 1.25, ease(t / 4)) : t < 8 ? lerp(1.25, 1, (t - 4) / 4) : 1 + (t - 8) * 0.01) * s; const o = 1 - sm(14, 18, t);
  const pts = Array.from({ length: 24 }, (_, k) => { const ang = (k / 24) * Math.PI * 2, r = k % 2 ? 150 + 20 * random(txt + k) : 240 + 30 * random(txt + "o" + k); return `${300 + Math.cos(ang) * r * 1.25},${220 + Math.sin(ang) * r * 0.85}`; }).join(" ");
  return (<div style={{ position: "absolute", left: x - 300, top: y - 220, width: 600, height: 440, opacity: o, transform: `scale(${sc}) rotate(${rot}deg)` }}>
    <svg width="600" height="440" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={bg} stroke="#121018" strokeWidth="12" strokeLinejoin="round" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAPF, fontSize: txt.length > 8 ? 104 : txt.length > 5 ? 120 : 150, whiteSpace: "nowrap", color: col, WebkitTextStroke: "14px #121018", paintOrder: "stroke fill", textShadow: "0 8px 0 #121018" }}>{txt}</div></div>);
};
const BURSTS: { a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string; s?: number }[] = [
  { a: GROWF, txt: "BOING!", x: 600, y: 300, rot: 7, col: "#FFFFFF", bg: "#3DB7FF", s: 0.8 },
  { a: 855, txt: "YOU WILL!", x: 560, y: 300, rot: -6, col: "#FFE14D", bg: "#FF4FD8", s: 0.9 },
  { a: TYP, txt: "BOOM!", x: 560, y: 300, rot: -8, col: "#FFE14D", bg: "#FF4D3D" }, { a: DDP, txt: "BOOM!", x: 600, y: 300, rot: 6, col: "#FFE14D", bg: "#FF4D3D" },
  { a: 1360, txt: "?!", x: 300, y: 330, rot: -8, col: "#FFFFFF", bg: "#7B61FF", s: 0.8 }, { a: FRP, txt: "POP!", x: 560, y: 300, rot: -6, col: "#FFFFFF", bg: "#FF5FA2", s: 0.8 },
  { a: FE[0], txt: "E!", x: 300, y: 330, rot: -8, col: "#FFFFFF", bg: "#FF2E7E", s: 0.7 }, { a: FE[1], txt: "E!", x: 780, y: 300, rot: 8, col: "#FFFFFF", bg: "#FF2E7E", s: 0.8 },
  { a: FE[2], txt: "E!", x: 320, y: 280, rot: -4, col: "#FFFFFF", bg: "#FF2E7E", s: 0.9 }, { a: FE[3], txt: "E!", x: 760, y: 260, rot: 6, col: "#FFFFFF", bg: "#FF2E7E", s: 1.0 },
  { a: 1901, txt: "MEEE!", x: 560, y: 210, rot: 5, col: "#FFFFFF", bg: "#FF8A3D", s: 0.75 },
  { a: 2176, txt: "BOING!", x: 300, y: 330, rot: -7, col: "#FFFFFF", bg: "#3DB7FF", s: 0.7 }, { a: 2214, txt: "BOING!", x: 760, y: 320, rot: 7, col: "#FFFFFF", bg: "#3DB7FF", s: 0.85 },
  { a: KNOCK, txt: "KNOCK!", x: 330, y: 300, rot: -10, col: "#FFFFFF", bg: "#7A4A22", s: 0.75 },
  { a: 2572, txt: "PIZZA!", x: 560, y: 300, rot: -6, col: "#FFE14D", bg: "#E63946", s: 0.9 }, { a: 2822, txt: "PARTY!", x: 560, y: 300, rot: 6, col: "#FFFFFF", bg: "#FF4FD8" }];
const useFonts4 = () => {
  const [h] = React.useState(() => delayRender("fonts4", { timeoutInMilliseconds: 120000 }));
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => {
    const load = (fam: string, file: string, w: string) => new FontFace(fam, `url(${staticFile(file)})`, { weight: w }).load().then((x) => { (document.fonts as any).add(x); });
    const go = (n: number): Promise<void> => Promise.all([load("Fredoka", "fredoka-latin-700-normal.woff2", "700"), load("Lilita One", "lilita-one-latin-400-normal.woff2", "400")])
      .then(() => (document.fonts as any).load(`400 40px 'Lilita One'`)).then(() => { if (!(document.fonts as any).check(`400 40px 'Lilita One'`)) throw new Error("font"); })
      .catch((e) => { if (n > 0) return new Promise<void>((r) => setTimeout(r, 1500)).then(() => go(n - 1)); throw e; });
    go(20).then(() => { setOk(true); continueRender(h); }, (e) => cancelRender(e));
  }, [h]);
  return ok;
};
export const L4Ep: React.FC<{ still?: number; cover?: boolean; noTag?: boolean }> = ({ still, cover, noTag }) => {
  const ok = useFonts4(); const fr = useCurrentFrame(), f = still ?? fr;
  const endO = sm(2984, 3009, f); const dreamO = f >= 2817 && f < 2863 ? 0.18 * (1 - sm(2856, 2863, f)) * sm(2817, 2821, f) : 0;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
    {dreamO > 0 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,255,255,0) 40%, rgba(255,210,240,1) 100%)", opacity: dreamO * 4 }} /> : null}
    {!cover ? BURSTS.map((b, i) => <Burst key={i} f={f} {...b} />) : null}
    {ok && !cover ? <Word f={f} /> : null}
    {cover && !noTag ? <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", transform: "rotate(-4deg)", fontFamily: CAPF, fontSize: 158, whiteSpace: "nowrap", color: "#FFE14D", WebkitTextStroke: "26px #121018", paintOrder: "stroke fill", textShadow: "0 10px 0 #FF4FD8" }}>PIZZA PARTY?</div> : null}
    {f >= 2984 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const L4: React.FC = () => <L4Ep />;
export const L4Cover: React.FC<{ fr?: number; noTag?: boolean }> = ({ fr, noTag }) => <L4Ep still={fr ?? 2868} cover noTag={noTag} />;
