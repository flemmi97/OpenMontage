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
import { CAPF, sm, lerp, V3, M, box, prism, tex, tree } from "./Town";
// Look v2 kit (from LookTest): textures, sky dome, moods, post FX, camera helpers.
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
// ---------------------------------------------------------------- sky dome
const SKY = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
const skyDome = () => { const m = new THREE.ShaderMaterial({ uniforms: SKY, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 top, hor, bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h*1.6,0.0,1.0),0.7)) : mix(hor, bot, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }" });
  const s = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), m); s.renderOrder = -10; return s; };

const ICO = new THREE.IcosahedronGeometry(1, 0), ICO1 = new THREE.IcosahedronGeometry(1, 1);
const blob = (p: THREE.Object3D, x: number, z: number, sx: number, sz: number, o = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT(), transparent: true, depthWrite: false, opacity: o }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); m.scale.set(sx, sz, 1); m.renderOrder = 1; p.add(m); return m; };
const FLOW = ["#FF4D6D", "#FFD23F", "#FF8FD8", "#B388FF", "#FFFFFF", "#FF7B39"];
const flowers = (p: THREE.Object3D, x: number, y: number, z: number, w: number, seed: string, n = 6) => { for (let k = 0; k < n; k++) { const m = new THREE.Mesh(ICO, M(FLOW[Math.floor(random(seed + k) * FLOW.length)], 0.6));
  m.scale.setScalar(0.1 + random(seed + "s" + k) * 0.05); m.position.set(x - w / 2 + (k + 0.5) * (w / n), y + random(seed + "y" + k) * 0.08, z + (random(seed + "z" + k) - 0.5) * 0.15); p.add(m); } };
const bush = (p: THREE.Object3D, x: number, z: number, s: number, seed: string) => { [[0, 0.45, 0, 0.6], [0.45, 0.35, 0.1, 0.45], [-0.45, 0.36, -0.05, 0.48]].forEach(([dx, dy, dz, r], k) => { const b = new THREE.Mesh(ICO1, M(["#3E9E46", "#4DB352", "#358C3E"][k], 0.9));
  b.scale.setScalar(r * s); b.position.set(x + dx * s, dy * s, z + dz * s); b.castShadow = true; b.receiveShadow = true; p.add(b); }); flowers(p, x, 0.7 * s, z + 0.35 * s, 1.1 * s, seed, 5); };
const cloud = (p: THREE.Object3D, x: number, y: number, z: number, s: number, seed: string) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(ICO1, new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, emissive: new THREE.Color("#FFF2E0"), emissiveIntensity: 0.25 }));
    const a = (k / 7) * Math.PI * 2; b.scale.set(1.6 + random(seed + k), 1.2 + random(seed + "h" + k) * 0.8, 1.4); b.position.set(Math.cos(a) * 2.2 * (k % 2 ? 1 : 0.6), random(seed + "y" + k) * 0.8, Math.sin(a) * 0.8); g.add(b); }
  const fl = new THREE.Mesh(ICO1, g.children[0] instanceof THREE.Mesh ? (g.children[0] as THREE.Mesh).material : undefined); fl.scale.set(4.2, 0.9, 1.8); fl.position.y = -0.6; g.add(fl); return g; };
const mountain = (p: THREE.Object3D, x: number, z: number, r: number, h: number, col: string) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true }));
  m.position.set(x, h / 2 - 0.5, z); p.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, h * 0.3, 7), new THREE.MeshStandardMaterial({ color: "#F4F7FF", roughness: 1, flatShading: true })); cap.position.set(x, h - 0.5 - h * 0.15 + 0.05, z); p.add(cap); };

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
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (p: number[], l: number[], fov: number): Cam => ({ p: V3(p[0], p[1], p[2]), l: V3(l[0], l[1], l[2]), fov });
const lc = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const POST0: Post = { focus: 12, ap: 0.0012, maxb: 0.006, bloom: 0.32, thr: 1.5, sat: 1.2, con: 1.1, vig: 0.3, tint: [1.04, 1.0, 0.95], lift: [0, 0, 0.01] };
export { once, rep, shade, speck, SM, grassM, asphM, walkM, sidingM, brickM, roofM, woodM, softT, blobT, puffT, starT, SKY, skyDome, ICO, ICO1, blob, bush, cloud, mountain, GOLD, SUNSET, NIGHT, mixMood, GradeShader, PostFX, C, lc, ez, POST0 };
export type { Mood, Post, Cam };
