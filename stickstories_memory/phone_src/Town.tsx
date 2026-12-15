import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// "in this town…" — 15 s style test. own blocky low-poly world (no third-party assets).
export const TOWN_T = 450;
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const FONT = "'Fredoka', sans-serif";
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
    new FontFace("Fredoka", `url(${staticFile("fredoka-latin-700-normal.woff2")})`, { weight: "700" }).load()
      .then((x) => (document.fonts as any).add(x)).then(rel, rel);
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
type Expr = "happy" | "grin" | "grumpy" | "tired" | "shocked" | "worried" | "none";
const FACE: Record<string, THREE.Material> = {};
const faceMat = (skin: string, e: Expr) => FACE[skin + e] ?? (FACE[skin + e] = grayify(new THREE.MeshStandardMaterial({ roughness: 0.85, map: tex(256, 256, (g) => {
  g.fillStyle = skin; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#1B1B22"; g.strokeStyle = "#1B1B22"; g.lineCap = "round"; g.lineJoin = "round";
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); };
  const line = (pts: number[][], lw: number) => { g.lineWidth = lw; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => g.lineTo(p[0], p[1])); g.stroke(); };
  if (e === "happy" || e === "grin") { rr(84, 108, 26, 44, 13); rr(172, 108, 26, 44, 13); g.fillStyle = "#FFFFFF"; g.fillRect(80, 92, 8, 10); g.fillRect(168, 92, 8, 10); g.fillStyle = "#1B1B22"; }
  if (e === "happy") { g.lineWidth = 13; g.beginPath(); g.arc(128, 150, 44, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke(); }
  if (e === "grin") { line([[58, 72], [104, 86]], 12); line([[198, 72], [152, 86]], 12);
    g.beginPath(); g.moveTo(78, 156); g.quadraticCurveTo(128, 150, 178, 156); g.quadraticCurveTo(128, 222, 78, 156); g.fill(); g.fillStyle = "#FFFFFF"; g.fillRect(96, 157, 64, 12); }
  if (e === "grumpy") { rr(86, 120, 30, 18, 6); rr(170, 120, 30, 18, 6); line([[56, 86], [110, 106]], 14); line([[200, 86], [146, 106]], 14);
    g.lineWidth = 13; g.beginPath(); g.arc(128, 208, 36, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  if (e === "tired") { g.lineWidth = 11; g.beginPath(); g.arc(86, 112, 18, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); g.beginPath(); g.arc(170, 112, 18, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
    g.strokeStyle = "rgba(90,70,110,0.45)"; g.lineWidth = 8; g.beginPath(); g.arc(86, 128, 20, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); g.beginPath(); g.arc(170, 128, 20, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    g.strokeStyle = "#1B1B22"; line([[100, 186], [116, 180], [128, 186], [140, 180], [156, 186]], 10); }
  if (e === "shocked" || e === "worried") { const r = e === "shocked" ? 27 : 22;
    [86, 170].forEach((x) => { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x, 112, r, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = "#1B1B22"; g.beginPath(); g.arc(x, 114, e === "shocked" ? 9 : 11, 0, 7); g.fill(); });
    line([[60, e === "shocked" ? 62 : 74], [108, e === "shocked" ? 56 : 66]], 11); line([[196, e === "shocked" ? 62 : 74], [148, e === "shocked" ? 56 : 66]], 11);
    if (e === "shocked") { g.beginPath(); g.ellipse(128, 186, 20, 27, 0, 0, 7); g.fill(); }
    else { line([[104, 186], [152, 182]], 10); } }
}) })));

const BAT: Record<string, THREE.Texture> = {};
const batCol = (p: number) => p >= 60 ? "#4ADE5A" : p >= 25 ? "#FFC93C" : p >= 10 ? "#FF9A3C" : "#FF3B3B";
const batTex = (p: number | string) => BAT[p] ?? (BAT[p] = tex(360, 150, (g) => {
  const lab = typeof p === "number" ? `${p}%` : p, pv = typeof p === "number" ? p : 0, col = typeof p === "number" ? batCol(p) : "#C9CDD4";
  g.fillStyle = "rgba(18,20,28,0.78)"; g.beginPath(); g.roundRect(4, 14, 352, 122, 61); g.fill();
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 9; g.beginPath(); g.roundRect(40, 44, 128, 62, 12); g.stroke(); g.fillStyle = "#FFFFFF"; g.fillRect(170, 62, 11, 26);
  if (typeof p === "number") { g.fillStyle = col; g.beginPath(); g.roundRect(50, 54, Math.max(8, 108 * pv / 100), 42, 6); g.fill(); }
  g.font = `700 70px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(lab, 196, 80);
}));

// ---------------------------------------------------------------- blocky character rig
type Look = { skin: string; hair: string; shirt: string; pants: string; shoe?: string; long?: boolean; cap?: string };
type Rig = { root: THREE.Group; body: THREE.Group; hipL: THREE.Group; hipR: THREE.Group; shL: THREE.Group; shR: THREE.Group; neck: THREE.Group; head: THREE.Mesh; bat: THREE.Sprite; look: Look; hL: THREE.Group; hR: THREE.Group; legs: THREE.Mesh[] };
const makeRig = (L: Look): Rig => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const piv = (x: number, y: number) => { const g = new THREE.Group(); g.position.set(x, y, 0); body.add(g); return g; };
  const hipL = piv(-0.2, 0.9), hipR = piv(0.2, 0.9), shL = piv(-0.61, 1.78), shR = piv(0.61, 1.78), neck = piv(0, 1.85);
  const legs = [hipL, hipR].map((h) => { const lg = box(h, 0.4, 0.82, 0.42, 0, -0.41, 0, L.pants); box(h, 0.42, 0.14, 0.52, 0, -0.83, 0.04, L.shoe ?? "#2B2B33"); return lg; });
  box(body, 0.9, 0.95, 0.46, 0, 1.375, 0, L.shirt);
  const [hL, hR] = [shL, shR].map((s) => { box(s, 0.3, 0.66, 0.32, 0, -0.3, 0, L.shirt); box(s, 0.28, 0.26, 0.3, 0, -0.75, 0, L.skin); const h = new THREE.Group(); h.position.set(0, -0.8, 0); s.add(h); return h; });
  const sk = M(L.skin);
  const head = new THREE.Mesh(BOX, [sk, sk, sk, sk, faceMat(L.skin, "happy"), sk]); head.scale.set(0.64, 0.64, 0.64); head.position.set(0, 0.34, 0); head.castShadow = true; neck.add(head);
  box(neck, 0.7, 0.16, 0.7, 0, 0.7, -0.01, L.hair); box(neck, 0.7, L.long ? 0.95 : 0.4, 0.14, 0, L.long ? 0.24 : 0.48, -0.33, L.hair);
  if (L.long) { box(neck, 0.12, 0.8, 0.6, -0.35, 0.3, -0.04, L.hair); box(neck, 0.12, 0.8, 0.6, 0.35, 0.3, -0.04, L.hair); }
  if (L.cap) { box(neck, 0.72, 0.18, 0.72, 0, 0.74, 0, L.cap); box(neck, 0.6, 0.06, 0.34, 0, 0.66, 0.48, L.cap); }
  const bat = new THREE.Sprite(new THREE.SpriteMaterial({ map: batTex(50), transparent: true, depthWrite: false })); bat.scale.set(1.3, 0.54, 1); bat.position.set(0, 3.15, 0); root.add(bat);
  return { root, body, hipL, hipR, shL, shR, neck, head, bat, look: L, hL, hR, legs };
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
  (r.head.material as THREE.Material[])[4] = faceMat(r.look.skin, p.expr ?? "happy");
  const bm = r.bat.material as THREE.SpriteMaterial; if (bm.map !== batTex(p.pct)) { bm.map = batTex(p.pct); bm.needsUpdate = true; }
  bm.opacity = p.batO ?? 1; r.bat.visible = (p.batO ?? 1) > 0.01; const bs = p.batS ?? 1; r.bat.scale.set(1.3 * bs, 0.54 * bs, 1);
  r.bat.position.y = p.sit ? 2.75 : 3.15;
};

// ---------------------------------------------------------------- the world (static)
const HOUSE_COLS = ["#FF8A5B", "#FFD166", "#6EC1E4", "#A78BFA", "#F472B6", "#34D399", "#F5F1E6", "#7DD3FC"];
const ROOF_COLS = ["#B23A48", "#3D5A80", "#5C4B51", "#2A9D8F", "#8D5A97"];
const buildWorld = (skip?: (side: number, x: number) => boolean) => {
  const W0 = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M("#7CCB62")); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; W0.add(ground);
  box(W0, 260, 0.04, 6, 0, 0.02, 0, "#4B505C", false);
  for (let x = -128; x < 130; x += 4) box(W0, 1.8, 0.05, 0.22, x, 0.04, 0, "#F6F1DE", false);
  [4.25, -4.25].forEach((z) => { box(W0, 260, 0.22, 2.5, 0, 0.11, z, "#DCD6C8", false); box(W0, 260, 0.26, 0.2, 0, 0.13, z - Math.sign(z) * 1.25, "#BDB6A6", false); });
  // houses both sides
  for (const side of [-1, 1]) for (let i = -9; i <= 9; i++) {
    const x = i * 9.5 + (side > 0 ? 4 : 0), r = (k: string) => random(`h${side}${i}${k}`);
    if (side < 0 && x > -42 && x < -26) continue; // little park
    if (skip && skip(side, x)) continue;
    const w = 5.6 + r("w") * 2, h = 3.4 + r("h") * 2.6, d = 5.5, z = side * (9.6 + r("z") * 0.8), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side > 0 ? Math.PI : 0; W0.add(g);
    const col = HOUSE_COLS[Math.floor(r("c") * HOUSE_COLS.length)];
    box(g, w, h, d, 0, h / 2, 0, col);
    const roof = new THREE.Mesh(prism(w + 0.7, 1.7 + r("r") * 0.6, d + 0.7), M(ROOF_COLS[Math.floor(r("rc") * ROOF_COLS.length)])); roof.position.set(0, h, 0); roof.castShadow = true; g.add(roof);
    box(g, 1.1, 2.0, 0.12, -w * 0.22, 1.0, d / 2 + 0.03, "#7A4A2C");
    box(g, 0.14, 0.14, 0.1, -w * 0.22 + 0.35, 1.0, d / 2 + 0.11, "#FFD166", false);
    const winY = h > 4.6 ? [1.4, 3.3] : [1.5];
    winY.forEach((wy) => [w * 0.22, ...(wy > 2 ? [-w * 0.22] : [])].forEach((wx) => { box(g, 1.2, 1.0, 0.1, wx, wy + 0.1, d / 2 + 0.03, "#FFFFFF", false); box(g, 1.0, 0.8, 0.12, wx, wy + 0.1, d / 2 + 0.05, M("#9EDCFF", 0.25), false); }));
    if (r("f") > 0.45) for (let k = -2; k <= 2; k++) box(W0, 0.18, 0.8, 0.18, x + k * 1.1 + 2.2, 0.4, side * 6.1, "#FFFFFF");
    // tree between houses
    if (r("t") > 0.35) { const tx = x + 4.8, tz = side * 6.4; box(W0, 0.45, 1.6, 0.45, tx, 0.8, tz, "#7B5134");
      box(W0, 2.2, 1.6, 2.2, tx, 2.3, tz, r("tc") > 0.5 ? "#3FA34D" : "#58B947"); box(W0, 1.5, 1.0, 1.5, tx, 3.5, tz, "#6CCB5F"); }
  }
  // lamps
  for (let x = -120; x <= 120; x += 16) [1, -1].forEach((s) => { if (s > 0 && Math.abs(x + 8) < 14) return; box(W0, 0.16, 3.8, 0.16, x + (s > 0 ? 8 : 0), 1.9, s * 5.3, "#3A3F4B"); box(W0, 0.5, 0.3, 0.5, x + (s > 0 ? 8 : 0), 3.85, s * 5.3, "#FFF2B3", false); });
  // park + bench (gray shot)
  box(W0, 16, 0.06, 7, -34, 0.03, -8.6, "#6CC25A", false);
  const bench = new THREE.Group(); bench.position.set(-34, 0, -4.9); W0.add(bench);
  box(bench, 2.4, 0.14, 0.7, 0, 0.55, 0, "#9C6B3F"); box(bench, 2.4, 0.6, 0.12, 0, 0.95, -0.32, "#9C6B3F");
  [-1, 1].forEach((s) => box(bench, 0.12, 0.55, 0.6, s * 1.05, 0.27, 0, "#3A3F4B"));
  box(W0, 0.9, 1.0, 0.9, -37, 0.5, -5.0, "#3A9D5D"); box(W0, 0.9, 0.12, 0.9, -37, 1.05, -5.0, "#2F7E4A");
  [[-30, -9], [-38, -10], [-31, -11.5]].forEach(([x, z]) => { box(W0, 0.45, 1.6, 0.45, x, 0.8, z, "#7B5134"); box(W0, 2.4, 1.8, 2.4, x, 2.4, z, "#3FA34D"); box(W0, 1.6, 1.0, 1.6, x, 3.7, z, "#6CCB5F"); });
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
  me: { skin: "#F2C9A0", hair: "#3B2A20", shirt: "#2F80ED", pants: "#2D3142", shoe: "#F5F5F5" },
  run: { skin: "#B97A50", hair: "#151515", shirt: "#FF4D4D", pants: "#1D1D24", shoe: "#FFFFFF", cap: "#FFD166" },
  slow: { skin: "#F0C29A", hair: "#8A8A8A", shirt: "#45556B", pants: "#2A3240", shoe: "#1B1B1B" },
  low: { skin: "#DDAA84", hair: "#6B3E26", shirt: "#9B5DE5", pants: "#3A3A55", long: true },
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

export { sm, lerp, V3, FONT, M, box, prism, tex, faceMat, batTex, batCol, makeRig, pose, buildWorld, useFredoka, GU, LOOK, grayify, BOX, RX, ease };
export type { Look, Rig, Pose, Expr };
