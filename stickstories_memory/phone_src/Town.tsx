import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// "in this town…" — 15 s style test. own blocky low-poly world (no third-party assets).
export const TOWN_T = 450;
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const FONT = "'Fredoka', sans-serif";
const CAPF = "'Lilita One', 'Fredoka', sans-serif";
const RX = 200; // room offset

// words: [text, start, end] in frames (whisper on the final voice track)
const W: [string, number, number][] = [
  ["In", 0, 7], ["this", 7, 11], ["town,", 11, 21], ["your", 28, 30], ["phone", 30, 37], ["battery", 37, 47], ["is", 47, 56], ["your", 56, 60], ["life", 60, 67], ["battery.", 67, 80],
  ["At", 89, 92], ["100%,", 92, 109], ["you're", 109, 117], ["unstoppable.", 117, 140],
  ["At", 162, 168], ["20,", 168, 178], ["you", 185, 189], ["get", 189, 196], ["slow", 196, 208], ["and", 208, 212], ["grumpy.", 212, 221],
  ["At", 235, 241], ["1%,", 241, 269], ["everything", 269, 284], ["turns", 284, 298], ["gray.", 298, 309],
  ["And", 324, 328], ["on", 328, 332], ["Monday,", 332, 343], ["somebody", 364, 371], ["stole", 371, 386], ["my", 386, 397], ["charger.", 397, 407],
];
const HI: Record<number, string> = { 9: "#7CFF6B", 11: "#7CFF6B", 13: "#7CFF6B", 15: "#FFB347", 18: "#FFB347", 20: "#FFB347", 22: "#FF4D4D", 25: "#C9CDD4", 30: "#FF4D4D", 32: "#FF4D4D" };

// shots
const S = { HOOK: 0, RUN: 86, SLOW: 160, GRAY: 232, ROOM: 318, PLUG: 360, FACE: 392 };

// ---------------------------------------------------------------- font
const useFredoka = () => {
  const [h] = React.useState(() => delayRender("fredoka"));
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => {
    let done = false; const rel = () => { if (!done) { done = true; setOk(true); continueRender(h); } };
    const t = setTimeout(rel, 8000);
    Promise.all([new FontFace("Fredoka", `url(${staticFile("fredoka-latin-700-normal.woff2")})`, { weight: "700" }).load().then((x) => (document.fonts as any).add(x)),
      new FontFace("Lilita One", `url(${staticFile("lilita-one-latin-400-normal.woff2")})`, { weight: "400" }).load().then((x) => (document.fonts as any).add(x))]).then(rel, rel);
    return () => clearTimeout(t);
  }, [h]);
  return ok;
};

// ---------------------------------------------------------------- gray-spread materials
const GU = { gC: { value: V3(0, 0, 0) }, gR: { value: 0 }, gK: { value: 0 } };
const grayify = (m: THREE.Material) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.gC = GU.gC; sh.uniforms.gR = GU.gR; sh.uniforms.gK = GU.gK;
    sh.vertexShader = "varying vec3 vWP;\n" + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = "varying vec3 vWP;\nuniform vec3 gC; uniform float gR; uniform float gK;\n" + sh.fragmentShader.replace("#include <dithering_fragment>",
      "#include <dithering_fragment>\nfloat gd = distance(vWP.xz, gC.xz); float gm = gK * (1.0 - smoothstep(gR - 2.5, gR, gd));\nfloat lum = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(lum) * vec3(0.93, 0.95, 1.0) * 0.82, gm);");
  };
  m.customProgramCacheKey = () => "gray1";
  return m;
};
const MC: Record<string, THREE.MeshStandardMaterial> = {};
const M = (c: string, rough = 0.85) => MC[c + rough] ?? (MC[c + rough] = grayify(new THREE.MeshStandardMaterial({ color: c, roughness: rough })) as THREE.MeshStandardMaterial);

// ---------------------------------------------------------------- geometry helpers
const BOX = new THREE.BoxGeometry(1, 1, 1);
const GF = { f: 0 };
const box = (p: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, c: string | THREE.Material, shadow = true) => {
  const m = new THREE.Mesh(BOX, typeof c === "string" ? M(c) : c); m.scale.set(w, h, d); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true; p.add(m); return m;
};
const prism = (w: number, h: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };

// ---------------------------------------------------------------- canvas textures
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
type Expr = "happy" | "grin" | "grumpy" | "tired" | "shocked" | "worried" | "creepy" | "none";
const FACE: Record<string, THREE.Material> = {};
// anime-style face decal (transparent), drawn on a plane in front of the rounded head
const faceMat = (iris: string, e: Expr, glasses = false, blink = false) => FACE[iris + e + glasses + blink] ?? (FACE[iris + e + glasses + blink] = grayify(new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, map: tex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); if (e === "none") return; g.scale(2, 2);
  const ink = "#16121A"; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = ink; g.fillStyle = ink;
  const line = (pts: number[][], lw: number) => { g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((q) => g.lineTo(q[0], q[1])); g.stroke(); };
  // tapered brow: thick inner end -> thin outer end
  const brow = (x0: number, y0: number, x1: number, y1: number, th: number) => { const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 5; g.beginPath(); g.moveTo(x0, y0 - th / 2); g.quadraticCurveTo(mx, my - th / 2, x1, y1 - th * 0.15);
    g.quadraticCurveTo(mx, my + th / 2, x0, y0 + th / 2); g.closePath(); g.fill(); };
  // soft blush
  if (e !== "tired" && e !== "grumpy" && e !== "creepy") [74, 182].forEach((cx) => { const gr = g.createRadialGradient(cx, 160, 2, cx, 160, 20); gr.addColorStop(0, "rgba(255,120,120,0.30)"); gr.addColorStop(1, "rgba(255,120,120,0)"); g.fillStyle = gr; g.fillRect(cx - 22, 138, 44, 44); });
  g.fillStyle = ink;
  const eye = (cx: number, dir: number, open: number, pupil: number) => {
    const ry = 27 * open, rx = 21; if (open > 0.15 && !blink) { g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(cx, 126, rx, ry, 0, 0, 7); g.fill();
      g.save(); g.beginPath(); g.ellipse(cx, 126, rx, ry, 0, 0, 7); g.clip();
      const gi = g.createRadialGradient(cx + dir * 2, 136, 2, cx + dir * 2, 132, 19 * pupil); const c0 = new THREE.Color(iris); const lt = c0.clone().offsetHSL(0, 0, 0.22);
      gi.addColorStop(0, `#${lt.getHexString()}`); gi.addColorStop(0.75, iris); gi.addColorStop(1, `#${c0.clone().offsetHSL(0, 0, -0.2).getHexString()}`);
      g.fillStyle = gi; g.beginPath(); g.ellipse(cx + dir * 2, 132, 16 * pupil, 21 * pupil, 0, 0, 7); g.fill();
      g.fillStyle = ink; g.beginPath(); g.ellipse(cx + dir * 2, 133, 8 * pupil, 11 * pupil, 0, 0, 7); g.fill();
      g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(cx + dir * 2 - 6, 121, 6, 0, 7); g.fill(); g.beginPath(); g.arc(cx + dir * 2 + 5, 140, 2.6, 0, 7); g.fill(); g.restore();
      g.fillStyle = ink; g.beginPath(); g.ellipse(cx, 126, rx + 1.2, ry + 1.2, 0, Math.PI * 1.0, Math.PI * 2.0); g.ellipse(cx, 126, rx + 0.2, ry - 0.8, 0, Math.PI * 2.0, Math.PI * 1.0, true); g.fill();
    }
    else { g.lineWidth = 6; g.beginPath(); g.arc(cx, 118, 18, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); } };
  const E: Record<string, [number, number]> = { happy: [1, 1], grin: [0.85, 1], grumpy: [0.45, 0.9], tired: [0.1, 1], shocked: [1.15, 0.55], worried: [1, 0.85], creepy: [1.12, 0.3] };
  const [op, pu] = E[e]; eye(84, 1, op, pu); eye(172, -1, op, pu); g.fillStyle = ink;
  if (e === "happy") { brow(62, 86, 106, 80, 9); brow(194, 86, 150, 80, 9); }
  if (e === "grin") { brow(60, 84, 106, 82, 10); brow(196, 76, 150, 86, 10); }
  if (e === "grumpy") { brow(108, 102, 56, 80, 12); brow(148, 102, 200, 80, 12); }
  if (e === "worried") { brow(106, 80, 60, 96, 10); brow(150, 80, 196, 96, 10); }
  if (e === "shocked") { brow(106, 66, 58, 70, 9); brow(150, 66, 198, 70, 9); }
  if (e === "tired") { brow(106, 96, 60, 100, 8); brow(150, 96, 196, 100, 8); g.strokeStyle = "rgba(110,80,120,0.35)"; line([[64, 152], [104, 152]], 6); line([[152, 152], [192, 152]], 6); g.strokeStyle = ink; }
  const teeth = (x0: number, y0: number, x1: number, y1: number, depth: number) => { g.fillStyle = "#3A1418"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1); g.quadraticCurveTo((x0 + x1) / 2, y0 + depth, x0, y0); g.fill();
    g.save(); g.clip(); g.fillStyle = "#FFFFFF"; g.fillRect(x0, Math.min(y0, y1) - 4, x1 - x0, 11); g.fillStyle = "#E8676F"; g.beginPath(); g.ellipse((x0 + x1) / 2, y0 + depth * 0.62, (x1 - x0) * 0.28, depth * 0.22, 0, 0, 7); g.fill(); g.restore();
    g.lineWidth = 4.5; g.strokeStyle = ink; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1); g.quadraticCurveTo((x0 + x1) / 2, y0 + depth, x0, y0); g.stroke(); };
  if (e === "happy") teeth(104, 180, 152, 180, 34);
  if (e === "grin") teeth(98, 182, 162, 172, 38);
  if (e === "creepy") { brow(64, 84, 104, 84, 6); brow(152, 84, 192, 84, 6);
    [84, 172].forEach((cx) => { const gr = g.createRadialGradient(cx, 150, 4, cx, 150, 30); gr.addColorStop(0, "rgba(60,30,70,0.55)"); gr.addColorStop(1, "rgba(60,30,70,0)"); g.fillStyle = gr; g.fillRect(cx - 32, 138, 64, 40); });
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(58, 170); g.quadraticCurveTo(128, 186, 198, 170); g.quadraticCurveTo(128, 222, 58, 170); g.fill(); g.save(); g.clip();
    g.strokeStyle = ink; g.lineWidth = 3; for (let x = 72; x <= 186; x += 12) { g.beginPath(); g.moveTo(x, 172); g.lineTo(x, 214); g.stroke(); }
    g.beginPath(); g.moveTo(62, 180); g.quadraticCurveTo(128, 204, 194, 180); g.stroke(); g.restore();
    g.lineWidth = 5; g.beginPath(); g.moveTo(58, 170); g.quadraticCurveTo(128, 186, 198, 170); g.quadraticCurveTo(128, 222, 58, 170); g.stroke(); g.fillStyle = ink; }
  if (e === "grumpy") { g.lineWidth = 7; g.beginPath(); g.arc(128, 214, 22, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); }
  if (e === "worried") { line([[110, 196], [120, 190], [132, 196], [144, 190]], 6); }
  if (e === "tired") { line([[114, 196], [142, 196]], 6); }
  if (e === "shocked") { g.fillStyle = "#3A1418"; g.beginPath(); g.ellipse(128, 196, 14, 19, 0, 0, 7); g.fill(); g.fillStyle = "#E8676F"; g.beginPath(); g.ellipse(128, 206, 8, 6, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = ink; g.beginPath(); g.ellipse(128, 196, 14, 19, 0, 0, 7); g.stroke(); }
  if (glasses) { g.strokeStyle = "#1E1A22"; g.lineWidth = 6; g.beginPath(); g.roundRect(52, 96, 64, 58, 10); g.roundRect(140, 96, 64, 58, 10); g.stroke(); line([[116, 118], [140, 118]], 5); }
}) })));
const BAT: Record<string, THREE.Texture> = {};
const batCol = (p: number) => p >= 60 ? "#4ADE5A" : p >= 25 ? "#FFC93C" : p >= 10 ? "#FF9A3C" : "#FF3B3B";
const batTex = (p: number | string) => BAT[p] ?? (BAT[p] = tex(360, 150, (g) => {
  const lab = typeof p === "number" ? `${p}%` : p, pv = typeof p === "number" ? p : 0, col = typeof p === "number" ? batCol(p) : "#C9CDD4";
  g.fillStyle = "rgba(18,20,28,0.78)"; g.beginPath(); g.roundRect(4, 14, 352, 122, 61); g.fill();
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 9; g.beginPath(); g.roundRect(40, 44, 128, 62, 12); g.stroke(); g.fillStyle = "#FFFFFF"; g.fillRect(170, 62, 11, 26);
  if (typeof p === "number" && pv > 0) { g.fillStyle = col; g.beginPath(); g.roundRect(50, 54, Math.max(8, 108 * pv / 100), 42, 6); g.fill(); }
  g.font = `700 70px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(lab, 196, 80);
}));

// ---------------------------------------------------------------- blocky character rig (rounded "plastic" parts, anime hair, patterned clothes)
type Look = { skin: string; hair: string; shirt: string; pants: string; shoe?: string; long?: boolean; cap?: string; style?: "spiky" | "messy" | "bob" | "long" | "short" | "none"; pat?: "plaid" | "hoodie" | "stripe" | "plain" | "suit"; iris?: string; glasses?: boolean };
type Rig = { root: THREE.Group; body: THREE.Group; hipL: THREE.Group; hipR: THREE.Group; shL: THREE.Group; shR: THREE.Group; neck: THREE.Group; head: THREE.Mesh; face: THREE.Mesh; bat: THREE.Sprite; look: Look; hL: THREE.Group; hR: THREE.Group; legs: THREE.Mesh[] };
const RBG: Record<string, THREE.BufferGeometry> = {};
const rb = (w: number, h: number, d: number, r: number) => RBG[[w, h, d, r].join()] ?? (RBG[[w, h, d, r].join()] = new RoundedBoxGeometry(w, h, d, 3, r));
const part = (p: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
const TXM: Record<string, THREE.Material> = {};
const shade = (c: string, k: number) => { const q = new THREE.Color(c); q.offsetHSL(0, 0, k); return `#${q.getHexString()}`; };
// side: "f" = front of torso, "b" = back, "s" = torso sides/top + sleeves (no ties, no hoodie strings on arms)
const clothMat = (c: string, pat0: string, side: "f" | "b" | "s" = "f") => TXM[c + pat0 + side] ?? (TXM[c + pat0 + side] = grayify(new THREE.MeshStandardMaterial({ roughness: 0.75, map: tex(128, 128, (g) => {
  const pat = side === "f" || pat0 === "plaid" || pat0 === "stripe" ? pat0 : side === "b" && pat0 === "hoodie" ? "hood" : "none";
  g.fillStyle = c; g.fillRect(0, 0, 128, 128);
  if (pat === "hood") { g.fillStyle = shade(c, -0.12); g.beginPath(); g.moveTo(22, 0); g.quadraticCurveTo(64, 70, 106, 0); g.fill(); }
  if (pat === "plaid") { g.fillStyle = shade(c, -0.16); for (let k = 0; k < 128; k += 32) { g.globalAlpha = 0.55; g.fillRect(k, 0, 14, 128); g.fillRect(0, k, 128, 14); } g.globalAlpha = 0.5; g.fillStyle = "#FFFFFF"; for (let k = 22; k < 128; k += 32) { g.fillRect(k, 0, 2, 128); g.fillRect(0, k, 128, 2); } g.globalAlpha = 1; }
  if (pat === "stripe") { g.fillStyle = shade(c, 0.2); for (let k = 8; k < 128; k += 24) g.fillRect(0, k, 128, 9); }
  if (pat === "hoodie") { g.fillStyle = shade(c, -0.1); g.fillRect(30, 80, 68, 36); g.strokeStyle = "#F4F4F4"; g.lineWidth = 3; g.beginPath(); g.moveTo(54, 6); g.lineTo(52, 40); g.moveTo(74, 6); g.lineTo(76, 40); g.stroke(); g.fillStyle = shade(c, -0.08); g.fillRect(0, 0, 128, 8); }
  if (pat === "suit") { g.fillStyle = "#F4F4F4"; g.beginPath(); g.moveTo(44, 0); g.lineTo(64, 60); g.lineTo(84, 0); g.fill(); g.fillStyle = "#B23A48"; g.beginPath(); g.moveTo(60, 8); g.lineTo(68, 8); g.lineTo(70, 52); g.lineTo(64, 60); g.lineTo(58, 52); g.fill(); }
  if (pat === "plain") { g.fillStyle = shade(c, -0.08); g.beginPath(); g.ellipse(64, 0, 24, 12, 0, 0, Math.PI); g.fill(); }
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,255,255,0.06)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}) })));
const pantsMat = (c: string) => TXM["p" + c] ?? (TXM["p" + c] = grayify(new THREE.MeshStandardMaterial({ roughness: 0.8, map: tex(64, 128, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 64, 128); g.fillStyle = shade(c, -0.08); g.fillRect(0, 0, 64, 10); g.strokeStyle = shade(c, 0.08); g.lineWidth = 2; g.beginPath(); g.moveTo(32, 10); g.lineTo(32, 128); g.stroke();
}) })));
const CONE = new THREE.ConeGeometry(1, 1, 6);
const spike = (p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, len: number, r: number, rx: number, rz: number) => {
  const o = new THREE.Mesh(CONE, m); o.scale.set(r, len, r); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; p.add(o); return o; };
const hairOn = (neck: THREE.Group, L: Look) => {
  const st = L.style ?? (L.long ? "long" : "short"), hm = M(L.hair, 0.38); if (st === "none") return;
  part(neck, rb(0.72, 0.2, 0.7, 0.09), hm, 0, 0.71, -0.02);
  part(neck, rb(0.74, st === "long" ? 1.0 : 0.5, 0.18, 0.07), hm, 0, st === "long" ? 0.24 : 0.46, -0.31);
  [-1, 1].forEach((sd) => part(neck, rb(0.09, st === "long" || st === "bob" ? 0.78 : 0.16, st === "long" || st === "bob" ? 0.4 : 0.34, 0.04), hm, sd * 0.36, st === "long" || st === "bob" ? 0.32 : 0.6, st === "long" || st === "bob" ? -0.12 : -0.14));
  if (st === "spiky") {
    for (let k = 0; k < 9; k++) { const a = -1 + (k / 8) * 2; spike(neck, hm, a * 0.3, 0.8 + 0.05 * Math.cos(a * 2), -0.05 - 0.12 * Math.abs(a), 0.42 + 0.1 * random(`sp${k}`), 0.13, -0.45 - 0.2 * random(`sx${k}`), -a * 0.9); }
    for (let k = 0; k < 5; k++) { const a = -1 + (k / 4) * 2; spike(neck, hm, a * 0.27, 0.6, 0.29, 0.32, 0.1, 2.5, -a * 0.35); }
    for (let k = 0; k < 4; k++) spike(neck, hm, -0.3 + k * 0.2, 0.62, -0.36, 0.4, 0.12, -2.2, (k - 1.5) * 0.4);
    [-1, 1].forEach((sd) => { const o = part(neck, rb(0.36, 0.17, 0.42, 0.08), hm, sd * 0.17, 0.79, 0.12); o.rotation.set(0.25, 0, -sd * 0.18); });
  } else if (st === "messy") {
    for (let k = 0; k < 6; k++) { const a = -1 + (k / 5) * 2; spike(neck, hm, a * 0.28, 0.76, 0.0 - 0.1 * Math.abs(a), 0.26, 0.12, -0.3, -a * 0.8); }
    for (let k = 0; k < 4; k++) { const a = -1 + (k / 3) * 2; spike(neck, hm, a * 0.24, 0.6, 0.29, 0.22, 0.09, 2.6, -a * 0.3); }
  } else { part(neck, rb(0.72, 0.09, 0.1, 0.04), hm, 0, 0.64, 0.3); }
  if (L.cap) { part(neck, rb(0.78, 0.22, 0.78, 0.08), M(L.cap), 0, 0.8, 0); part(neck, rb(0.64, 0.06, 0.36, 0.03), M(L.cap), 0, 0.71, 0.5); }
};
const makeRig = (L: Look): Rig => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const piv = (x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g); return g; };
  const hipL = piv(-0.23, 0.9), hipR = piv(0.23, 0.9), shL = piv(-0.68, 1.78), shR = piv(0.68, 1.78), neck = piv(0, 1.85);
  const pm = pantsMat(L.pants), sm2 = M(L.shoe ?? "#2B2B33", 0.32), skin = M(L.skin, 0.4), shirt = clothMat(L.shirt, L.pat ?? "plain");
  const legs = [hipL, hipR].map((h) => { const lg = part(h, rb(0.45, 0.78, 0.46, 0.06), pm, 0, -0.39, 0); part(h, rb(0.47, 0.18, 0.54, 0.06), sm2, 0, -0.81, 0.03); return lg; });
  { const pt = L.pat ?? "plain", sd = clothMat(L.shirt, pt, "s"); part(body, rb(0.92, 0.98, 0.48, 0.07), [sd, sd, sd, sd, shirt, clothMat(L.shirt, pt, "b")] as any, 0, 1.37, 0); }
  const sleeveM = clothMat(L.shirt, L.pat ?? "plain", "s");
  const sleeve = L.pat === "hoodie" || L.pat === "suit" || L.pat === "plaid";
  const [hL, hR] = [shL, shR].map((s) => { part(s, rb(0.43, sleeve ? 0.74 : 0.44, 0.45, 0.06), sleeveM, 0, sleeve ? -0.33 : -0.19, 0); part(s, rb(0.41, sleeve ? 0.2 : 0.48, 0.43, 0.06), skin, 0, sleeve ? -0.78 : -0.63, 0);
    const h = new THREE.Group(); h.position.set(0, -0.8, 0); s.add(h); return h; });
  const head = part(neck, rb(0.66, 0.62, 0.62, 0.17), skin, 0, 0.34, 0) as THREE.Mesh;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), faceMat(L.iris ?? "#3A2A20", "happy", L.glasses)); face.position.set(0, 0.32, 0.316); neck.add(face);
  hairOn(neck, L);
  const bat = new THREE.Sprite(new THREE.SpriteMaterial({ map: batTex(50), transparent: true, depthWrite: false })); bat.scale.set(1.3, 0.54, 1); bat.position.set(0, 3.15, 0); root.add(bat);
  return { root, body, hipL, hipR, shL, shR, neck, head, face, bat, look: L, hL, hR, legs };
};
type Pose = { x: number; z: number; y?: number; ry: number; ph?: number; A?: number; arm?: number; lean?: number; nod?: number; bob?: number; sit?: boolean;
  shL?: [number, number]; shR?: [number, number]; expr?: Expr; pct: number; batO?: number; batS?: number; turnHead?: number };
const pose = (r: Rig, p: Pose) => {
  r.root.position.set(p.x, p.y ?? 0, p.z); r.root.rotation.y = p.ry;
  const ph = p.ph ?? 0, A = p.A ?? 0, s = Math.sin(ph), arm = p.arm ?? 0.8;
  r.body.position.y = (p.bob ?? 0.06) * Math.abs(Math.cos(ph)) * (A > 0 ? 1 : 0);
  r.body.rotation.x = p.lean ?? 0; r.neck.rotation.x = p.nod ?? 0; r.neck.rotation.y = p.turnHead ?? 0;
  if (p.sit) { r.hipL.rotation.set(-Math.PI / 2, 0, 0.04); r.hipR.rotation.set(-Math.PI / 2, 0, -0.04); }
  else { r.hipL.rotation.set(A * s, 0, 0); r.hipR.rotation.set(-A * s, 0, 0); }
  r.shL.rotation.set(p.shL ? p.shL[0] : -A * arm * s, 0, p.shL ? p.shL[1] : -0.07);
  r.shR.rotation.set(p.shR ? p.shR[0] : A * arm * s, 0, p.shR ? p.shR[1] : 0.07);
  const sd = (r.root.id * 37) % 100, still = A === 0 && !p.sit;
  r.body.scale.y = still ? 1 + 0.012 * Math.sin(GF.f * 0.16 + sd) : 1;
  r.neck.rotation.z = still ? 0.035 * Math.sin(GF.f * 0.05 + sd * 0.7) : 0;
  const ex = p.expr ?? "happy", blink = (GF.f + sd * 7) % 96 < 3 && ex !== "tired" && ex !== "none" && ex !== "shocked" && ex !== "creepy";
  r.face.material = faceMat(r.look.iris ?? "#3A2A20", ex, r.look.glasses, blink);
  const bm = r.bat.material as THREE.SpriteMaterial; if (bm.map !== batTex(p.pct)) { bm.map = batTex(p.pct); bm.needsUpdate = true; }
  bm.opacity = p.batO ?? 1; r.bat.visible = (p.batO ?? 1) > 0.01; const bs = p.batS ?? 1; r.bat.scale.set(1.3 * bs, 0.54 * bs, 1);
  r.bat.position.y = p.sit ? 2.75 : 3.15;
};

// ---------------------------------------------------------------- surface textures (grass, asphalt, walls, roofs)
const STX: Record<string, THREE.Material> = {};
const surf = (key: string, w: number, h: number, rep: [number, number], draw: (g: CanvasRenderingContext2D) => void, rough = 0.9) => STX[key] ?? (STX[key] = (() => {
  const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return grayify(new THREE.MeshStandardMaterial({ map: t, roughness: rough })); })());
const noiseFill = (g: CanvasRenderingContext2D, w: number, h: number, base: string, n: number, amp: number, seed: string, sz = 3) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const v = (random(`${seed}${i}`) - 0.5) * amp; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, sz, sz * (1 + random(`${seed}h${i}`) * 2)); } };
const grassMat = () => surf("grass", 256, 256, [160, 160], (g) => noiseFill(g, 256, 256, "#5DBB46", 2600, 0.32, "gr", 2));
const asphaltMat = () => surf("asph", 256, 256, [60, 2], (g) => noiseFill(g, 256, 256, "#50545E", 1800, 0.18, "as", 2));
const walkMat = () => surf("walk", 256, 128, [65, 1], (g) => { noiseFill(g, 256, 128, "#D9D6CF", 500, 0.08, "wk", 2); g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 3; for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); });
const wallMat = (kind: number, col: string) => surf(`wall${kind}${col}`, 256, 256, [2, 2], (g) => {
  if (kind === 0) { g.fillStyle = "#B9B4AA"; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 10; r++) for (let c = 0; c < 6; c++) { const x = c * 46 + (r % 2) * 22 + random(`sx${r}${c}`) * 6, y = r * 26; const v = 150 + random(`sv${r}${c}`) * 60;
      g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.beginPath(); g.roundRect(x, y + 2, 40 + random(`sw${r}${c}`) * 6, 22, 7); g.fill(); } }
  else if (kind === 1) { g.fillStyle = "#E8E1D6"; g.fillRect(0, 0, 256, 256); const b = new THREE.Color(col); for (let r = 0; r < 16; r++) for (let c = 0; c < 6; c++) { const k = 0.85 + random(`br${r}${c}`) * 0.25;
      g.fillStyle = `rgb(${Math.min(255, b.r * 255 * k) | 0},${Math.min(255, b.g * 255 * k) | 0},${Math.min(255, b.b * 255 * k) | 0})`; g.fillRect(c * 44 + (r % 2) * 22 - 22, r * 16 + 1, 41, 14); } }
  else { g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 21) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, y + 18, 256, 3); g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(0, y, 256, 3); } }
});
const roofMat = (col: string) => surf(`roof${col}`, 128, 128, [3, 3], (g) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, r * 16 + 13, 128, 3);
  for (let c = 0; c < 6; c++) { g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(c * 24 + (r % 2) * 12, r * 16, 2, 14); } } });
const IC = new THREE.IcosahedronGeometry(1, 1), CYL = new THREE.CylinderGeometry(0.22, 0.3, 1, 7);
const tree = (p: THREE.Object3D, x: number, z: number, seed: string, s = 1) => { const t = new THREE.Mesh(CYL, M("#7B5134")); t.scale.set(s, 2.2 * s, s); t.position.set(x, 1.1 * s, z); t.castShadow = true; p.add(t);
  if (random(seed + "k") > 0.55) { [0, 1, 2].forEach((k) => { const c = new THREE.Mesh(CONE, M(k % 2 ? "#2F7D3A" : "#3B9147", 0.9)); c.scale.set((1.6 - k * 0.4) * s, 1.8 * s, (1.6 - k * 0.4) * s); c.position.set(x, (2.2 + k * 1.1) * s, z); c.castShadow = true; p.add(c); }); return; }
  [[0, 2.9, 0, 1.45], [0.75, 2.5, 0.3, 1.0], [-0.7, 2.6, -0.2, 1.05], [0.1, 3.7, -0.1, 0.95]].forEach(([dx, dy, dz, r], k) => { const b = new THREE.Mesh(IC, M(["#3FA34D", "#4CB255", "#369443", "#5BBE5A"][(k + Math.floor(random(seed) * 4)) % 4], 0.9));
    b.scale.setScalar(r * s); b.position.set(x + dx * s, dy * s, z + dz * s); b.castShadow = true; b.receiveShadow = true; p.add(b); }); };
// ---------------------------------------------------------------- the world (static)
const HOUSE_COLS = ["#FF8A5B", "#FFD166", "#6EC1E4", "#A78BFA", "#F472B6", "#34D399", "#F5F1E6", "#7DD3FC"];
const ROOF_COLS = ["#B23A48", "#3D5A80", "#5C4B51", "#2A9D8F", "#8D5A97"];
const buildWorld = (skip?: (side: number, x: number) => boolean) => {
  const W0 = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), grassMat()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; W0.add(ground);
  box(W0, 260, 0.04, 6, 0, 0.02, 0, asphaltMat(), false);
  for (let x = -128; x < 130; x += 4) box(W0, 1.8, 0.05, 0.22, x, 0.04, 0, "#F6F1DE", false);
  [4.25, -4.25].forEach((z) => { box(W0, 260, 0.22, 2.5, 0, 0.11, z, walkMat(), false); box(W0, 260, 0.26, 0.2, 0, 0.13, z - Math.sign(z) * 1.25, "#BDB6A6", false); });
  // houses both sides
  for (const side of [-1, 1]) for (let i = -9; i <= 9; i++) {
    const x = i * 9.5 + (side > 0 ? 4 : 0), r = (k: string) => random(`h${side}${i}${k}`);
    if (side < 0 && x > -42 && x < -26) continue; // little park
    if (skip && skip(side, x)) continue;
    const w = 5.6 + r("w") * 2, h = 3.4 + r("h") * 2.6, d = 5.5, z = side * (9.6 + r("z") * 0.8), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? Math.PI : 0; W0.add(g);
    const col = HOUSE_COLS[Math.floor(r("c") * HOUSE_COLS.length)];
    box(g, w, h, d, 0, h / 2, 0, wallMat(Math.floor(r("wk") * 3), col));
    const roof = new THREE.Mesh(prism(w + 0.7, 1.7 + r("r") * 0.6, d + 0.7), roofMat(ROOF_COLS[Math.floor(r("rc") * ROOF_COLS.length)])); roof.position.set(0, h, 0); roof.castShadow = true; g.add(roof);
    box(g, 1.1, 2.0, 0.12, -w * 0.22, 1.0, d / 2 + 0.03, "#7A4A2C");
    box(g, 0.14, 0.14, 0.1, -w * 0.22 + 0.35, 1.0, d / 2 + 0.11, "#FFD166", false);
    const winY = h > 4.6 ? [1.4, 3.3] : [1.5];
    winY.forEach((wy) => [w * 0.22, ...(wy > 2 ? [-w * 0.22] : [])].forEach((wx) => { box(g, 1.2, 1.0, 0.1, wx, wy + 0.1, d / 2 + 0.03, "#FFFFFF", false); box(g, 1.0, 0.8, 0.12, wx, wy + 0.1, d / 2 + 0.05, M("#9EDCFF", 0.25), false); box(g, 0.06, 0.8, 0.14, wx, wy + 0.1, d / 2 + 0.06, "#FFFFFF", false); box(g, 1.0, 0.06, 0.14, wx, wy + 0.1, d / 2 + 0.06, "#FFFFFF", false); box(g, 1.3, 0.1, 0.25, wx, wy - 0.42, d / 2 + 0.1, "#FFFFFF", false); }));
    if (r("f") > 0.45) for (let k = -2; k <= 2; k++) box(W0, 0.18, 0.8, 0.18, x + k * 1.1 + 2.2, 0.4, side * 6.1, "#FFFFFF");
    // tree between houses
    if (r("t") > 0.35) tree(W0, x + 4.8, side * 6.6, `t${side}${i}`, 0.9 + r("ts") * 0.3);
    if (r("b") > 0.4) [-1, 1].forEach((q) => { const b = new THREE.Mesh(IC, M("#3E9B45", 0.9)); b.scale.set(0.7, 0.55, 0.5); b.position.set(x + q * (w * 0.32), 0.45, side * (9.6 - 3.1)); b.castShadow = true; W0.add(b); });
  }
  // lamps
  for (let x = -120; x <= 120; x += 16) [1, -1].forEach((s) => { if (s > 0 && Math.abs(x + 8) < 14) return; box(W0, 0.16, 3.8, 0.16, x + (s > 0 ? 8 : 0), 1.9, s * 5.3, "#3A3F4B"); box(W0, 0.5, 0.3, 0.5, x + (s > 0 ? 8 : 0), 3.85, s * 5.3, "#FFF2B3", false); });
  // park + bench (gray shot)
  box(W0, 16, 0.06, 7, -34, 0.03, -8.6, "#6CC25A", false);
  const bench = new THREE.Group(); bench.position.set(-34, 0, -4.9); W0.add(bench);
  box(bench, 2.4, 0.14, 0.7, 0, 0.55, 0, "#9C6B3F"); box(bench, 2.4, 0.6, 0.12, 0, 0.95, -0.32, "#9C6B3F");
  [-1, 1].forEach((s) => box(bench, 0.12, 0.55, 0.6, s * 1.05, 0.27, 0, "#3A3F4B"));
  box(W0, 0.9, 1.0, 0.9, -37, 0.5, -5.0, "#3A9D5D"); box(W0, 0.9, 0.12, 0.9, -37, 1.05, -5.0, "#2F7E4A");
  [[-30, -9], [-38, -10], [-31, -11.5]].forEach(([x, z], k) => tree(W0, x, z, `pk${k}`, 1.1));
  // crates for the sprinter
  box(W0, 1.0, 0.9, 1.0, 4.2, 0.45 + 0.22, -4.25, "#C68B4E"); box(W0, 0.8, 0.7, 0.8, 4.3, 1.27, -4.2, "#D79E5E");
  // hydrant
  box(W0, 0.35, 0.7, 0.35, 10, 0.57, 3.4, "#E63946"); box(W0, 0.45, 0.12, 0.45, 10, 0.95, 3.4, "#E63946");
  // clouds
  for (let i = 0; i < 18; i++) { const cx = -120 + i * 14 + random(`cx${i}`) * 6, cy = 26 + random(`cy${i}`) * 10, cz = -60 - random(`cz${i}`) * 30;
    for (let k = 0; k < 3; k++) box(W0, 6 + k * 2, 2.2, 4, cx + k * 3 - 3, cy + (k === 1 ? 1.2 : 0), cz, M("#FFFFFF", 1), false); }
  // ---- room (x = RX)
  const R0 = new THREE.Group(); R0.position.set(RX, 0, 0); W0.add(R0);
  box(R0, 10, 0.1, 14, 0, 0.05, 2, "#C99A6B", false);
  for (let k = -4; k <= 4; k++) box(R0, 0.03, 0.11, 14, k * 1.1, 0.06, 2, "#B5875A", false);
  box(R0, 10, 8, 0.2, 0, 4, -3.1, "#8EC9F2", false); box(R0, 0.2, 8, 14, -4.1, 4, 2, "#FFD79A", false); box(R0, 0.2, 8, 14, 4.1, 4, 2, "#FFD79A", false);
  box(R0, 10, 0.3, 0.25, 0, 0.15, -2.98, "#FFFFFF", false);
  box(R0, 2.2, 1.7, 0.12, -1.0, 3.0, -2.95, "#FFFFFF", false); box(R0, 2.0, 1.5, 0.12, -1.0, 3.0, -2.92, M("#BFEAFF", 0.2), false); box(R0, 0.08, 1.5, 0.14, -1.0, 3.0, -2.9, "#FFFFFF", false);
  box(R0, 1.2, 1.6, 0.06, -3.0, 3.2, -2.97, "#FF6B6B", false); box(R0, 0.9, 0.5, 0.07, -3.0, 3.5, -2.95, "#FFE066", false);
  // bed
  box(R0, 2.2, 0.5, 3.6, -2.6, 0.35, -1.1, "#6D4C3D"); box(R0, 2.1, 0.32, 3.4, -2.6, 0.75, -1.1, "#FFFFFF"); box(R0, 2.15, 0.12, 2.3, -2.6, 0.95, -0.4, "#5B8DEF");
  box(R0, 1.2, 0.28, 0.7, -2.6, 1.0, -2.45, "#F1F1F1"); box(R0, 2.2, 1.4, 0.2, -2.6, 0.9, -2.95, "#6D4C3D");
  // nightstand + outlet + missing charger outline
  box(R0, 1.1, 0.95, 0.8, 1.7, 0.48, -2.55, "#8B5E3C"); box(R0, 0.9, 0.06, 0.05, 1.7, 0.72, -2.13, "#6E4A2F");
  box(R0, 0.36, 0.5, 0.05, 1.7, 1.45, -2.98, "#FFFFFF"); [1.36, 1.56].forEach((y) => { box(R0, 0.05, 0.1, 0.03, 1.64, y, -2.95, "#2B2B33", false); box(R0, 0.05, 0.1, 0.03, 1.76, y, -2.95, "#2B2B33", false); });
  const dash = (x0: number, z0: number, x1: number, z1: number) => { const n = 5; for (let k = 0; k < n; k++) { const t0 = (k + 0.15) / n, t1 = (k + 0.65) / n;
    const ax = lerp(x0, x1, t0), az = lerp(z0, z1, t0), bx = lerp(x0, x1, t1), bz = lerp(z0, z1, t1);
    box(R0, Math.max(0.025, Math.abs(bx - ax)), 0.012, Math.max(0.025, Math.abs(bz - az)), (ax + bx) / 2, 0.962, (az + bz) / 2, "#3A2618", false); } };
  dash(1.45, -2.7, 1.95, -2.7); dash(1.45, -2.4, 1.95, -2.4); dash(1.45, -2.7, 1.45, -2.4); dash(1.95, -2.7, 1.95, -2.4);
  box(R0, 0.3, 0.42, 0.3, 1.05, 1.16, -2.75, "#FFE9A8"); box(R0, 0.06, 0.25, 0.06, 1.05, 0.98, -2.75, "#555555");
  return W0;
};

// ---------------------------------------------------------------- cast
const LOOK: Record<string, Look> = {
  me: { skin: "#F2C9A0", hair: "#E8432E", shirt: "#2F80ED", pants: "#2D3142", shoe: "#F5F5F5", style: "spiky", pat: "hoodie", iris: "#2E7BFF" },
  run: { skin: "#B97A50", hair: "#151515", shirt: "#FF4D4D", pants: "#1D1D24", shoe: "#FFFFFF", cap: "#FFD166", pat: "stripe" },
  slow: { skin: "#F0C29A", hair: "#8A8A8A", shirt: "#45556B", pants: "#2A3240", shoe: "#1B1B1B", pat: "suit", glasses: true, style: "short" },
  low: { skin: "#DDAA84", hair: "#6B3E26", shirt: "#9B5DE5", pants: "#3A3A55", long: true, style: "long", pat: "plaid" },
};
const NPC: { L: Look; x0: number; z: number; v: number; pct: number }[] = [
  { L: { skin: "#E8B48C", hair: "#E0B341", shirt: "#34D399", pants: "#334155", long: true }, x0: -7, z: -3.9, v: 0.035, pct: 63 },
  { L: { skin: "#8D5B3E", hair: "#111111", shirt: "#FFD166", pants: "#3F3F46" }, x0: 8.5, z: -4.6, v: -0.03, pct: 31 },
  { L: { skin: "#F6D2B0", hair: "#B5651D", shirt: "#F472B6", pants: "#1E293B" }, x0: -12, z: 4.6, v: 0.04, pct: 92 },
  { L: { skin: "#C68F65", hair: "#2B1B12", shirt: "#7DD3FC", pants: "#475569", cap: "#FF4D4D" }, x0: 11, z: -4.6, v: -0.032, pct: 12 },
  { L: { skin: "#F2C9A0", hair: "#555555", shirt: "#A78BFA", pants: "#2D3142" }, x0: -3, z: -4.5, v: -0.028, pct: 47 },
  { L: { skin: "#B07A55", hair: "#1A1A1A", shirt: "#FF8A5B", pants: "#2A2A33", long: true }, x0: 16, z: -3.9, v: -0.03, pct: 78 },
];

// ---------------------------------------------------------------- camera
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const runX = (f: number) => -15 + (f - S.RUN) * 0.42;
const slowX = (f: number) => 27 - (f - S.SLOW) * 0.018;
const cam = (f: number): Cam => {
  if (f < S.RUN) { const t = ease(Math.min(1, f / 80)); return { p: V3(lerp(17, 5.6, t), lerp(3.8, 2.9, t), lerp(0.6, 4.4, t)), l: V3(lerp(-2, 0, t), lerp(2.0, 2.35, t), lerp(2.2, 4.25, t)), fov: 40 }; }
  if (f < S.SLOW) { const x = runX(f); return { p: V3(x - 1.0, 2.4, 3.2), l: V3(x + 0.6, 1.9, -4.25), fov: 44 }; }
  if (f < S.GRAY) { const t = (f - S.SLOW) / (S.GRAY - S.SLOW), x = slowX(f); return { p: V3(x - lerp(7.2, 5.4, t), lerp(2.1, 2.0, t), lerp(-1.4, -2.0, t)), l: V3(x, 1.75, -4.25), fov: 40 }; }
  if (f < S.ROOM) { const t = ease(sm(250, 316, f)); return { p: V3(lerp(-33.0, -31.5, t), lerp(2.3, 9.5, t), lerp(1.4, 5.2, t)), l: V3(-34, lerp(1.4, 0.8, t), -4.9), fov: lerp(40, 48, t) }; }
  if (f < S.PLUG) { const t = (f - S.ROOM) / (S.PLUG - S.ROOM); return { p: V3(RX - 0.6 + t * 0.3, 2.7, lerp(7.2, 6.4, t)), l: V3(RX + 0.4, 1.4, -1.4), fov: 40 }; }
  if (f < S.FACE) { const t = ease((f - S.PLUG) / (S.FACE - S.PLUG)); return { p: V3(RX + 1.75, lerp(1.75, 1.5, t), lerp(-0.2, -0.95, t)), l: V3(RX + 1.7, 1.05, -2.6), fov: 40 }; }
  const t = ease(Math.min(1, (f - S.FACE) / 30)), sh = f > S.FACE + 3 && f < S.FACE + 16 ? (random(`sx${f}`) - 0.5) * 0.06 : 0;
  return { p: V3(RX + 0.2 + sh, lerp(2.3, 2.42, t) + sh, lerp(4.6, 2.55, t)), l: V3(RX + 0.2, 2.2, 0.3), fov: 40 };
};

// ---------------------------------------------------------------- scene
const TownScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; }, [gl]);
  const world = React.useMemo(buildWorld, []);
  const rigs = React.useMemo(() => ({ me: makeRig(LOOK.me), run: makeRig(LOOK.run), slow: makeRig(LOOK.slow), low: makeRig(LOOK.low), npc: NPC.map((n) => makeRig(n.L)) }), []);
  const root = React.useMemo(() => { const g = new THREE.Group(); g.add(world); g.add(rigs.me.root, rigs.run.root, rigs.slow.root, rigs.low.root, ...rigs.npc.map((r) => r.root)); return g; }, [world, rigs]);
  const light = React.useMemo(() => { const l = new THREE.DirectionalLight("#FFF4DE", 2.3); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 120; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03; return l; }, []);
  const c = cam(f), cm = camera as THREE.PerspectiveCamera; cm.position.copy(c.p); cm.lookAt(c.l); cm.fov = c.fov; cm.near = 0.1; cm.far = 400; cm.updateProjectionMatrix();
  light.position.copy(c.l).add(V3(14, 26, 12)); light.target.position.copy(c.l); light.target.updateMatrixWorld();
  // gray spread
  GU.gC.value.set(-34, 0, -4.9); GU.gK.value = f >= S.GRAY && f < S.ROOM ? 1 : 0; GU.gR.value = lerp(0, 70, Math.pow(sm(262, 312, f), 1.3));
  const gk = f >= S.GRAY && f < S.ROOM ? sm(285, 312, f) : 0;
  const sky = new THREE.Color("#8FD3FF").lerp(new THREE.Color("#B8BCC4"), gk);
  scene.background = sky; scene.fog = new THREE.Fog(sky, 45, 140);
  // ---- poses
  const blink = (rate: number) => (Math.sin(f * rate) > -0.2 ? 1 : 0.25);
  // me
  if (f < S.RUN) { const up = sm(36, 46, f) * (1 - sm(78, 86, f));
    pose(rigs.me, { x: 0, z: 4.25, ry: Math.PI / 2, pct: 87, A: 0, expr: "happy", shR: [0, lerp(0.07, 2.55, up)], shL: [0, -0.07 - 0.05 * Math.sin(f * 0.2)], nod: -0.05 * up, batS: 1 + 0.18 * sm(60, 70, f) * (1 - sm(76, 84, f)) });
    rigs.me.body.position.y = 0.03 * Math.abs(Math.sin(f * 0.18)); }
  else if (f >= S.ROOM) {
    const face = f >= S.FACE, k = sm(S.FACE, S.FACE + 7, f);
    pose(rigs.me, { x: RX + 0.2, z: 0.3, ry: face ? lerp(1.5, 0, k) : 1.5, pct: 23, batO: blink(0.45), A: 0, expr: face ? (f < S.FACE + 4 ? "worried" : "shocked") : "worried",
      shL: face ? [0, lerp(-0.07, -1.05, k)] : [0, -0.07], shR: face ? [0, lerp(0.07, 1.05, k)] : [0, 0.07], nod: face ? -0.04 : 0.12, turnHead: face ? 0 : 0.35 });
  } else pose(rigs.me, { x: 0, z: 4.25, ry: 0, pct: 87, A: 0 });
  rigs.me.root.visible = f < S.RUN || f >= S.ROOM;
  // runner
  { const x = runX(f), j = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 2.0) / 4.6)))); const jy = j * 1.75;
    pose(rigs.run, { x, z: -4.25, y: jy, ry: Math.PI / 2, ph: f * 0.62, A: j > 0.02 ? 0.55 : 1.05, arm: 1.1, lean: 0.28, pct: 100, expr: "grin", bob: 0.12, batS: 1 + 0.06 * Math.sin(f * 0.5) });
    if (j > 0.02) { rigs.run.hipL.rotation.x = -0.9; rigs.run.hipR.rotation.x = 0.5; }
    rigs.run.root.visible = f >= S.RUN - 2 && f < S.SLOW; }
  // slow grumpy man (walks toward -x, facing camera)
  { const x = slowX(f); pose(rigs.slow, { x, z: -4.25, ry: -Math.PI / 2, ph: f * 0.13, A: 0.32, arm: 0.5, lean: 0.16, nod: 0.3, pct: 20, expr: "grumpy", bob: 0.03 });
    rigs.slow.root.visible = f >= S.SLOW && f < S.GRAY; }
  // low battery on the bench
  { pose(rigs.low, { x: -34, z: -4.75, y: -0.16, ry: 0, sit: true, A: 0, lean: 0.2, nod: 0.42, pct: 1, batO: blink(0.5), expr: "tired", shL: [-0.55, -0.12], shR: [-0.55, 0.12] });
    rigs.low.root.visible = f >= S.GRAY && f < S.ROOM; }
  // npcs (hook + gray shot share them; positioned per shot)
  rigs.npc.forEach((r, i) => { const n = NPC[i];
    if (f < S.RUN) { const x = n.x0 + n.v * f * 30 / 30; pose(r, { x, z: n.z, ry: n.v > 0 ? Math.PI / 2 : -Math.PI / 2, ph: f * 0.22 + i, A: 0.55, pct: n.pct }); r.root.visible = true; }
    else if (f >= S.GRAY && f < S.ROOM && i < 3) { const x = -40 + i * 5 + (f - S.GRAY) * 0.03 * (i === 1 ? -1 : 1); pose(r, { x, z: i === 1 ? 4.4 : -3.6 + i * 0.1 + (i === 2 ? 8.2 : 0), ry: i === 1 ? -Math.PI / 2 : Math.PI / 2, ph: f * 0.2 + i, A: 0.5, pct: [63, 31, 92][i], batO: 1 - sm(285, 305, f) }); r.root.visible = true; }
    else r.root.visible = false; });
  return (<>
    <hemisphereLight args={["#E8F6FF", "#8FB87A", 1.25]} />
    <ambientLight intensity={0.2} />
    <primitive object={light} /><primitive object={light.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const Word: React.FC<{ f: number }> = ({ f }) => {
  let i = -1; for (let k = 0; k < W.length; k++) if (f >= W[k][1]) i = k;
  if (i < 0) i = 0;
  const [w, s] = W[i], nxt = i + 1 < W.length ? W[i + 1][1] : TOWN_T; const cutN = [S.RUN, S.SLOW, S.GRAY, S.ROOM, S.PLUG, S.FACE, TOWN_T].find((c) => c > s) ?? TOWN_T; const end = Math.min(nxt, W[i][2] + 12, cutN);
  if (f >= end && i === W.length - 1 && f > 430) return null;
  if (f >= end) return null;
  const t = f - s, sc = t < 0 ? 1 : t < 3 ? lerp(0.72, 1.1, t / 3) : t < 6 ? lerp(1.1, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/[.,]/g, ""), col = HI[i] ?? "#FFFFFF";
  return (<div style={{ position: "absolute", top: f >= S.FACE ? 470 : f >= S.PLUG ? 1480 : 1150, left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: txt.length > 9 ? 118 : 138, color: col, WebkitTextStroke: "14px #111216", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)", letterSpacing: 1 }}>{txt}</span>
  </div>);
};
const Speed: React.FC<{ f: number }> = ({ f }) => { if (f < S.RUN || f >= S.SLOW) return null; const o = sm(S.RUN, S.RUN + 6, f) * (1 - sm(S.SLOW - 6, S.SLOW, f));
  return (<AbsoluteFill style={{ opacity: o * 0.75 }}>{Array.from({ length: 12 }).map((_, i) => { const y = 1000 + random(`sy${i}`) * 700, len = 160 + random(`sl${i}`) * 220, x = 1200 - (((f * 70 + random(`sp${i}`) * 1400) % 1700));
    return <div key={i} style={{ position: "absolute", top: y, left: x, width: len, height: 7, borderRadius: 4, background: "rgba(255,255,255,0.85)" }} />; })}</AbsoluteFill>); };
const Badge: React.FC<{ f: number }> = ({ f }) => { if (f < S.ROOM || f >= S.FACE) return null; const o = sm(S.ROOM, S.ROOM + 6, f) * (1 - sm(S.PLUG - 4, S.PLUG, f));
  return <div style={{ position: "absolute", top: 1720, left: 0, right: 0, textAlign: "center", opacity: o }}><span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: "#fff", background: "rgba(17,18,22,0.72)", padding: "10px 30px", borderRadius: 40 }}>monday · 7:02 am</span></div>; };

export const TownTest: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  const cut = [S.RUN, S.SLOW, S.GRAY, S.ROOM, S.PLUG, S.FACE].some((c) => f >= c && f < c + 2);
  return (<AbsoluteFill style={{ background: "#8FD3FF" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.1, far: 400 }} gl={{ antialias: true }}><TownScene f={f} /></ThreeCanvas> : null}
    <Speed f={f} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 85%, rgba(0,0,0,0.25) 100%)" }} />
    {f >= S.GRAY && f < S.ROOM ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(20,22,28,${0.45 * sm(270, 305, f)}) 100%)` }} /> : null}
    <Badge f={f} />
    {ok ? <Word f={f} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.18)" }} /> : null}
  </AbsoluteFill>);
};
export const TownCover: React.FC = () => <TownTest still={64} />;

export { GF, CAPF, pantsMat, clothMat, tree, rb, part, sm, lerp, V3, FONT, M, box, prism, tex, faceMat, batTex, batCol, makeRig, pose, buildWorld, useFredoka, GU, LOOK, grayify, BOX, RX, ease };
export type { Look, Rig, Pose, Expr };
