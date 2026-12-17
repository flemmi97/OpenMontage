import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease, rb, part, LOOK } from "./Town";
import type { Look, Rig, Pose, Expr } from "./Town";
import { makeDog, dpose } from "./Dog";
import type { DLook, DExpr } from "./Dog";
import { MW } from "./LiesWords";

// "In this town, every lie becomes real." — own blocky world, own characters, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const LIES_T = END0 + 36;
const CX = 150, GX = 175, BX = 200, KX = 225, SX = 265, HX = -170, QX = -240; // class, gran room, bedroom, kitchen, stage, mansions, square
const SHOTS: [string, number][] = [["OPEN", 0], ["SAY", 7], ["BOOM", 12], ["FERR", 14], ["CARD", 16], ["STILL", 19], ["NEIGH", 21], ["DOGQ", 26], ["DOGEAT", 31], ["PILE", 35], ["FORTY", 39],
  ["GRAN", 43], ["GRANQ", 45], ["CAKE", 48], ["YEAR", 51], ["FORTY7", 55], ["MAIL", 60], ["MAILQ", 63], ["FANS", 67], ["SING", 73], ["MAYOR", 77], ["SAYS", 84], ["SAFE", 87], ["ITIS", 91], ["NOTHING", 94],
  ["BUTME", 99], ["MAX", 101], ["PROB", 104], ["CANT", 108], ["TRY", 111],
  ["TEACH", 120], ["TQ", 123], ["WANT1", 128], ["SAID1", 133], ["GAMES", 137], ["TSHOCK", 142], ["SWEAT", 143], ["DUCK", 151], ["WANT2", 154], ["SAID2", 161], ["GRANSAD", 168],
  ["SHOW", 171], ["WANT3", 176], ["SAID3", 185], ["PROVE", 194], ["MANS", 198], ["MANS2", 202], ["MYHOUSE", 205], ["EXACT", 207],
  ["NIGHT", 214], ["COLD", 218], ["MORN", 222], ["NOVOICE", 227], ["FIRST", 229], ["NOBODY", 236], ["EIGHT", 242], ["SHAKE", 245], ["MINE", 249], ["CLIMB", 252], ["HUGE", 256], ["GRAY", 257], ["TEETH", 258],
  ["MADE", 263], ["EVERY", 268], ["GROWS", 273], ["NOTREAL", 280], ["BIG1", 283], ["NOTSC", 284], ["BIG2", 287], ["FERR2", 288], ["SQUASH", 291], ["FANS2", 292], ["GONE", 295], ["SCREAM", 296], ["GREW", 299], ["TALLER", 303],
  ["ONLY", 307], ["WALK", 315], ["KNEES", 321], ["TRUTH", 325], ["SCARED", 330], ["SHRANK", 332], ["LITTLE", 334], ["NOTSCARY", 337], ["JUSTBIG", 341], ["HUNGRY", 344], ["SHRANK2", 349],
  ["MAILW", 352], ["SMALL1", 359], ["GRANT", 360], ["SMALL2", 364], ["ONEBY", 365], ["UNTIL", 374], ["HAMSTER", 382], ["VOICE", 383], ["LOOKED", 389], ["THISIS", 395], ["STARE", 398], ["OKAY", 402],
  ["HOME", 403], ["TINY", 409], ["EATS", 411], ["MORNING", 415], ["BROTHER", 423], ["BRUSHED", 430]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : LIES_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };
const IS = (k: string, ...a: string[]) => a.includes(k);

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const SIGN: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGN[t + bg + fg + w + h + fs] ?? (SIGN[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const garageT = tex(64, 96, (g) => { g.fillStyle = "#EDE3C4"; g.fillRect(0, 0, 64, 96); g.fillStyle = "#B3A383"; for (let y = 22; y < 96; y += 24) g.fillRect(0, y, 64, 3); g.fillStyle = "rgba(120,90,40,0.25)"; g.fillRect(0, 0, 64, 10); g.fillStyle = "#8C7C5E"; g.fillRect(28, 70, 8, 4); });
const LIES = ["I'M FINE", "50", "SAFE", "NOT ME", "FERRARI", "5 MIN", "I LOVE IT", "ON MY WAY", "DOG ATE IT", "FAMOUS", "I'M BUSY", "NO CANDY", "DIET", "BRUSHED", "I'M 30", "NOT SCARED", "SO FUN", "ALMOST DONE"];
const LIET = (() => { const t = tex(512, 512, (g) => { g.fillStyle = "#8E929B"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const v = random(`ln${i}`) - 0.5; g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 0.16})` : `rgba(0,0,0,${-v * 0.2})`; g.fillRect(random(`lx${i}`) * 512, random(`ly${i}`) * 512, 4, 4); }
  for (let i = 0; i < 26; i++) { g.save(); g.translate(random(`wx${i}`) * 512, random(`wy${i}`) * 512); g.rotate((random(`wr${i}`) - 0.5) * 0.9); g.font = `700 ${30 + Math.floor(random(`wf${i}`) * 26)}px ${FONT}`; g.textAlign = "center";
    g.fillStyle = i % 3 === 0 ? "rgba(235,238,245,0.55)" : "rgba(52,55,64,0.55)"; g.fillText(LIES[i % LIES.length], 0, 0); g.restore(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const cardT = (txt: string) => tex(512, 192, (g) => { g.fillStyle = "#C9A36C"; g.fillRect(0, 0, 512, 192); for (let x = 0; x < 512; x += 9) { g.fillStyle = "rgba(120,80,30,0.12)"; g.fillRect(x, 0, 3, 192); }
  g.fillStyle = "rgba(240,226,180,0.75)"; g.fillRect(0, 70, 512, 34); g.fillStyle = "rgba(160,120,60,0.35)"; g.fillRect(150, 0, 40, 192);
  if (txt) { g.save(); g.translate(256, 120); g.rotate(-0.06); g.font = `italic 700 78px ${FONT}`; g.textAlign = "center"; g.lineWidth = 5; g.strokeStyle = "#7A0A12"; g.fillStyle = "#E01B2B"; g.fillText(txt, 0, 0); g.strokeText(txt, 0, 0); g.restore();
    g.strokeStyle = "#E01B2B"; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 170); g.quadraticCurveTo(140, 130, 220, 168); g.quadraticCurveTo(300, 130, 470, 165); g.stroke(); }
  g.fillStyle = "#3A2A1A"; g.font = `700 22px ${FONT}`; g.fillText("THIS SIDE UP", 60, 30); });
const clockT = tex(256, 256, (g) => { g.fillStyle = "#F7F2E4"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#2A2A33"; g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
  g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin((8 / 12) * Math.PI * 2) * 60, 128 - Math.cos((8 / 12) * Math.PI * 2) * 60); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); g.fillStyle = "#2A2A33"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill(); });
const duckT = tex(256, 256, (g) => { g.fillStyle = "#FFD23F"; g.beginPath(); g.ellipse(120, 160, 90, 62, 0, 0, 7); g.fill(); g.beginPath(); g.arc(160, 90, 52, 0, 7); g.fill();
  g.fillStyle = "#FF8C1A"; g.beginPath(); g.moveTo(205, 92); g.lineTo(250, 104); g.lineTo(205, 116); g.fill(); g.fillStyle = "#16121A"; g.beginPath(); g.arc(172, 80, 9, 0, 7); g.fill();
  g.fillStyle = "#F2B630"; g.beginPath(); g.ellipse(100, 160, 46, 26, -0.3, 0, 7); g.fill(); });
const noteT = tex(128, 128, (g) => { g.fillStyle = "#FF3B4E"; g.beginPath(); g.ellipse(46, 98, 22, 16, -0.4, 0, 7); g.fill(); g.fillRect(62, 18, 9, 82); g.beginPath(); g.moveTo(62, 18); g.quadraticCurveTo(110, 30, 100, 70); g.quadraticCurveTo(96, 44, 70, 40); g.fill(); });
const lieSpriteT: Record<string, THREE.Texture> = {};
const lieTex = (t: string) => lieSpriteT[t] ?? (lieSpriteT[t] = tex(512, 160, (g) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 512, 160); g.font = `700 92px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = "#2A2D36"; g.strokeText(t, 256, 84); g.fillStyle = "#C9CDD6"; g.fillText(t, 256, 84); }));

// ---------------------------------------------------------------- the lie monster (chunky, gray, garage-door teeth)
type LM = { root: THREE.Group; body: THREE.Group; neck: THREE.Group; jaw: THREE.Group; mouth: THREE.Mesh; shL: THREE.Group; shR: THREE.Group; hipL: THREE.Group; hipR: THREE.Group; pupils: THREE.Mesh[]; brows: THREE.Mesh[] };
const makeLM = (): LM => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = "YXZ";
  const skin = new THREE.MeshStandardMaterial({ map: LIET, roughness: 0.85 }), dark = M("#5A5E67", 0.8), tooth = new THREE.MeshStandardMaterial({ map: garageT, roughness: 0.5 });
  const piv = (p: THREE.Object3D, x: number, y: number, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const hipL = piv(body, -0.58, 0.85), hipR = piv(body, 0.58, 0.85);
  [hipL, hipR].forEach((h) => { part(h, rb(0.78, 0.85, 0.82, 0.14), skin, 0, -0.4, 0); part(h, rb(0.9, 0.24, 1.08, 0.08), dark, 0, -0.76, 0.12); });
  part(body, rb(2.35, 1.75, 1.75, 0.34), skin, 0, 1.72, 0);
  const shL = piv(body, -1.28, 2.3), shR = piv(body, 1.28, 2.3);
  [shL, shR].forEach((s) => { part(s, rb(0.62, 1.3, 0.62, 0.16), skin, 0, -0.58, 0); part(s, rb(0.74, 0.46, 0.74, 0.16), dark, 0, -1.34, 0);
    [-0.22, 0, 0.22].forEach((x) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), M("#F2EEDF", 0.5)); c.rotation.x = Math.PI; c.position.set(x, -1.66, 0.2); s.add(c); }); });
  const neck = piv(body, 0, 2.5);
  part(neck, rb(2.15, 1.38, 1.72, 0.32), skin, 0, 0.66, 0.04);
  [-0.62, 0, 0.62].forEach((x, i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, i === 1 ? 0.62 : 0.46, 5), dark); c.position.set(x, 1.5 + (i === 1 ? 0.08 : 0), -0.1); c.castShadow = true; neck.add(c); });
  const pupils: THREE.Mesh[] = [], brows: THREE.Mesh[] = [];
  [-0.5, 0.5].forEach((x) => { part(neck, rb(0.52, 0.52, 0.12, 0.08), M("#FFFFFF", 0.3), x, 0.98, 0.9); const p = part(neck, rb(0.24, 0.28, 0.06, 0.04), M("#121218", 0.2), x, 0.95, 0.97) as THREE.Mesh; pupils.push(p);
    const hl = part(p, rb(0.07, 0.07, 0.02, 0.01), M("#FFFFFF", 0.2), -0.05, 0.06, 0.03); void hl; brows.push(part(neck, rb(0.62, 0.14, 0.14, 0.05), dark, x, 1.32, 0.92) as THREE.Mesh); });
  const mouth = part(neck, rb(1.62, 0.44, 0.08, 0.05), M("#3A0A12", 0.7), 0, 0.3, 0.9) as THREE.Mesh;
  [-0.57, -0.19, 0.19, 0.57].forEach((x) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.07), tooth); t.position.set(x, 0.38, 0.95); t.castShadow = true; neck.add(t); });
  const jaw = piv(neck, 0, 0.0); [-0.38, 0, 0.38].forEach((x) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.07), tooth); t.position.set(x, 0.2, 0.95); jaw.add(t); });
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, body, neck, jaw, mouth, shL, shR, hipL, hipR, pupils, brows };
};
type MP = { x: number; z: number; y?: number; ry: number; sc: number; walk?: number; lean?: number; nod?: number; tilt?: number; jaw?: number; mood?: "angry" | "sad" | "cute" | "neutral"; armR?: [number, number]; armL?: [number, number]; look?: [number, number] };
const poseLM = (m: LM, p: MP) => { m.root.visible = p.sc > 0.001; m.root.position.set(p.x, p.y ?? 0, p.z); m.root.rotation.set(0, p.ry, 0); m.root.scale.setScalar(p.sc);
  const w = p.walk ?? 0, s = Math.sin(w), A = w ? 0.4 : 0; m.hipL.rotation.x = A * s; m.hipR.rotation.x = -A * s; m.body.position.y = w ? 0.1 * Math.abs(Math.cos(w)) : 0.03 * Math.sin(GF.f * 0.09);
  m.body.rotation.set(p.lean ?? 0, 0, w ? 0.05 * s : 0); m.shL.rotation.set(p.armL ? p.armL[0] : -A * s - 0.1, 0, p.armL ? p.armL[1] : -0.2); m.shR.rotation.set(p.armR ? p.armR[0] : A * s - 0.1, 0, p.armR ? p.armR[1] : 0.2);
  m.neck.rotation.set(p.nod ?? 0, 0, (p.tilt ?? 0) + 0.03 * Math.sin(GF.f * 0.06));
  const j = Math.max(0, p.jaw ?? 0.15); m.jaw.position.y = -0.28 * j; m.mouth.scale.y = 1 + 1.3 * j; m.mouth.position.y = 0.3 - 0.13 * j;
  const mood = p.mood ?? "angry", br = mood === "angry" ? -0.38 : mood === "sad" || mood === "cute" ? 0.34 : 0; m.brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * br; b.position.y = mood === "angry" ? 1.26 : 1.36; });
  const ps = mood === "cute" || mood === "sad" ? 1.45 : 1; const lk = p.look ?? [0, 0]; m.pupils.forEach((q, i) => { q.scale.set(ps, ps, 1); q.position.set((i ? 0.5 : -0.5) + lk[0] * 0.1, 0.95 + lk[1] * 0.1, 0.97); }); };
// monster size over time (story beats)
const KEYS: [number, number][] = [[W(249), 2.4], [W(273) + 10, 2.4], [W(279), 2.8], [W(283), 2.8], [W(283) + 8, 3.5], [W(287), 3.5], [W(287) + 8, 4.2], [W(299), 4.2], [W(306) + 8, 5.6], [W(332), 5.6], [W(332) + 10, 4.9],
  [W(349), 4.9], [W(349) + 10, 3.9], [W(359), 3.9], [W(359) + 10, 2.9], [W(364), 2.9], [W(364) + 10, 2.0], [W(374), 1.2], [W(382), 0.05]];
const msc = (f: number) => { if (f <= KEYS[0][0]) return KEYS[0][1]; for (let i = 1; i < KEYS.length; i++) if (f <= KEYS[i][0]) { const [a, va] = KEYS[i - 1], [b, vb] = KEYS[i]; const q = (f - a) / Math.max(1, b - a);
  const e = b - a <= 12 ? 1 - Math.pow(1 - q, 3) * (1 - 2.2 * q * (1 - q)) : ease(q); return lerp(va, vb, e); } return KEYS[KEYS.length - 1][1]; };

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me, maxd: { ...LOOK.me, shirt: "#7FD1AE", pat: "plain" },
  bro: { skin: "#F2C9A0", hair: "#E8432E", shirt: "#34D399", pants: "#2D3142", shoe: "#F5F5F5", style: "messy", pat: "stripe", iris: "#2E7BFF" },
  fguy: { skin: "#E2B48F", hair: "#1E1410", shirt: "#FBBF24", pants: "#3A3A55", style: "short", pat: "plain", cap: "#E63946", iris: "#4A3020" },
  nb: { skin: "#C68F65", hair: "#2B1B12", shirt: "#A78BFA", pants: "#475569", style: "messy", pat: "hoodie", iris: "#4A3020" },
  teach: { skin: "#EFC29C", hair: "#6B3E26", shirt: "#4FA3A5", pants: "#2D3142", style: "bob", long: true, glasses: true, pat: "plain" },
  gran: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#F472B6", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  mail: { skin: "#EFC29C", hair: "#A0A0A0", shirt: "#5B8DEF", pants: "#2E4A7A", style: "short", pat: "plain", cap: "#2E4A7A", iris: "#4A3020" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 22;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`lnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }
const DK: Record<string, DLook> = { hdog: { fur: "#B9783F", fur2: "#F2D3A8", ear: "#7A4A26", collar: "#34D399", kind: "flop", iris: "#3A2A1A", size: 1.0 } };

// ---------------------------------------------------------------- sets
type X = { root: THREE.Group; car: THREE.Group; gcar: THREE.Group; papers: THREE.Mesh[]; pile: THREE.Group; cake: THREE.Group; cakes: THREE.Group; banner: THREE.Group; bannerSafe: THREE.Mesh;
  mass: THREE.InstancedMesh[]; stageMail: THREE.Mesh; stageTal: THREE.Mesh; fx: THREE.Sprite[]; notes: THREE.Sprite[]; lies: THREE.Sprite[]; duck: THREE.Mesh; tissue: THREE.Group; foot: THREE.Group; rocks: THREE.Mesh[]; flames: THREE.Sprite[]; gtable: THREE.Group; scarf: THREE.Group; tv: THREE.PointLight; mic: THREE.Group };
const room = (x: number, wall: string, floor: string, wall2?: string) => { const g = new THREE.Group(); g.position.set(x, 0, 0);
  box(g, 12, 0.1, 12, 0, 0.05, 0, floor, false);   box(g, 12, 4.4, 0.2, 0, 2.2, -6, wall); box(g, 12, 4.4, 0.2, 0, 2.2, 6, wall); [-1, 1].forEach((s) => box(g, 0.2, 4.4, 12, s * 6, 2.2, 0, wall2 ?? wall)); box(g, 12, 0.2, 12, 0, 4.4, 0, "#F4F1EA"); box(g, 12, 0.3, 0.25, 0, 0.15, -5.85, "#FFFFFF"); return g; };
const carGroup = (gold: boolean) => { const g = new THREE.Group(); const side = gold ? new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.85, roughness: 0.2, emissive: "#5A3C00", emissiveIntensity: 0.3 }) : new THREE.MeshStandardMaterial({ map: cardT("FERRARI"), roughness: 0.95 });
  const plain = gold ? side : new THREE.MeshStandardMaterial({ map: cardT(""), roughness: 0.95 }); const mats = [plain, plain, plain, plain, side, side];
  const b = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.72, 1.7), mats as any); b.position.set(0, 0.62, 0); b.castShadow = true; g.add(b);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.58, 1.45), plain); cab.position.set(-0.25, 1.27, 0); cab.castShadow = true; g.add(cab);
  box(g, 1.2, 0.46, 1.47, -0.25, 1.28, 0, gold ? "#3A3F4B" : "#7FA9C9"); box(g, 0.2, 0.36, 1.7, -1.85, 1.15, 0, gold ? side : plain); box(g, 0.12, 0.2, 0.3, 1.95, 0.7, 0.55, "#FFF2B3"); box(g, 0.12, 0.2, 0.3, 1.95, 0.7, -0.55, "#FFF2B3");
  [[1.2, 0.88], [-1.2, 0.88], [1.2, -0.88], [-1.2, -0.88]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 18), gold ? M("#222228") : M("#A87F4A", 0.95)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.38, z); w.castShadow = true; g.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 12), gold ? side : M("#3A2A1A")); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.38, z); g.add(hub); }); return g; };
const buildSets = (): X => {
  const R0 = new THREE.Group();
  // ---- props on main street
  const car = carGroup(false); R0.add(car); const gcar = carGroup(true); R0.add(gcar);
  const paperM = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.7, side: THREE.DoubleSide }); const lineM = new THREE.MeshStandardMaterial({ map: signTex("HOMEWORK\n2+2=5", "#FFFFFF", "#2E4A7A", 256, 320, 46), side: THREE.DoubleSide });
  const papers: THREE.Mesh[] = []; for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), k % 3 ? paperM : lineM); m.visible = false; R0.add(m); papers.push(m); }
  const pile = new THREE.Group(); R0.add(pile); for (let k = 0; k < 26; k++) { const a = random(`pa${k}`) * 7, r = random(`pr${k}`) * 1.8, h = 0.15 + random(`ph${k}`) * 0.6; const s = box(pile, 0.5, h, 0.65, Math.cos(a) * r, h / 2 + (r < 0.8 ? 0.5 : 0), Math.sin(a) * r, k % 4 ? "#FFFFFF" : "#F4F0E0"); s.rotation.y = a; }
  box(pile, 2.2, 0.5, 2.0, 0, 0.25, 0, "#FAFAF5");
  const cakeOne = (p: THREE.Object3D, x: number, z: number, s = 1, topper = true) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 24), M("#F9A8C9", 0.6)); a.position.y = 0.16; g.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 24), M("#FFFFFF", 0.5)); b.position.y = 0.44; g.add(b);
    for (let k = 0; k < 10; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(SHI[k % SHI.length], 0.4)); d.position.set(Math.cos(k * 0.63) * 0.42, 0.3, Math.sin(k * 0.63) * 0.42); g.add(d); }
    if (topper) { plane(g, 0.42, 0.3, 0, 0.75, 0, new THREE.MeshBasicMaterial({ map: signTex("50", "#FFD166", "#C81E2E", 256, 180, 150), side: THREE.DoubleSide })); } return g; };
  const cake = cakeOne(R0, 0, 0, 1); const flames: THREE.Sprite[] = []; for (let k = 0; k < 2; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, color: "#FFB84D", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.set(0.16, 0.24, 1); s.position.set(-0.1 + k * 0.2, 0.98, 0.02); cake.add(s); flames.push(s); }
  const cakes = new THREE.Group(); R0.add(cakes); box(cakes, 16, 0.12, 2.6, 0, 1.0, 0, "#FFFFFF"); for (let x = -7.5; x <= 7.5; x += 2.5) [-1.1, 1.1].forEach((z) => box(cakes, 0.1, 1.0, 0.1, x, 0.5, z, "#C9CED6"));
  for (let k = 0; k < 47; k++) { const col = k % 16, row = Math.floor(k / 16); cakeOne(cakes, -7.5 + col * 1.0, -0.8 + row * 0.8, 0.7, k % 4 === 0).position.y = 1.06; }
  // ---- classroom
  const C0 = room(CX, "#F3E6C8", "#C89B6A", "#EAD9B4"); R0.add(C0);
  box(C0, 6, 2.2, 0.1, 0, 2.3, -5.88, "#22573F"); plane(C0, 5.6, 1.9, 0, 2.3, -5.82, new THREE.MeshStandardMaterial({ map: signTex("HOMEWORK\nDUE TODAY!", "#22573F", "#F2F2F2", 1024, 340, 120) }));
  box(C0, 2.2, 0.12, 1.0, -2.4, 1.05, -3.6, "#9C6B3F"); box(C0, 2.1, 1.0, 0.1, -2.4, 0.5, -3.15, "#8A5D35");
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -2.4 + c * 2.4, z = -0.6 + r * 2.4; box(C0, 1.4, 0.1, 0.9, x, 0.98, z, "#D7B07A"); [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].forEach(([a, b]) => box(C0, 0.07, 0.95, 0.07, x + a, 0.48, z + b, "#6A6F78"));
    box(C0, 0.8, 0.08, 0.7, x, 0.6, z + 0.9, "#E63946"); box(C0, 0.8, 0.7, 0.08, x, 0.95, z + 1.25, "#E63946"); }
  plane(C0, 1.6, 0.6, 4.2, 3.3, -5.85, new THREE.MeshStandardMaterial({ map: signTex("ABC 123", "#FFFFFF", "#E63946", 512, 180, 100) }));
  // ---- gran living room
  const G0 = room(GX, "#F7C6D9", "#B07A50", "#F2B3CB"); R0.add(G0);
  box(G0, 3.4, 0.7, 1.2, -1.5, 0.35, -4.4, "#7B4FA3"); box(G0, 3.4, 1.1, 0.35, -1.5, 1.05, -4.95, "#6A3F92"); [-1, 1].forEach((s) => box(G0, 0.35, 0.9, 1.2, -1.5 + s * 1.7, 0.6, -4.4, "#6A3F92"));
  box(G0, 1.6, 0.05, 1.0, 2.6, 0.02, -2.0, "#E8C27A", false); const yarn = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), M("#7FD1AE", 0.9)); yarn.position.set(0.6, 0.2, -3.6); G0.add(yarn);
  box(G0, 0.2, 1.8, 0.2, 3.8, 0.9, -5.2, "#3A3F4B"); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.5, 14), M("#FFE3A0", 0.6)); lamp.position.set(3.8, 1.95, -5.2); G0.add(lamp);
  [[-3.8, 2.8], [3.0, 3.0]].forEach(([x, y]) => { box(G0, 1.3, 1.0, 0.08, x, y, -5.86, "#C9A36C"); box(G0, 1.1, 0.8, 0.1, x, y, -5.84, x < 0 ? "#9EDCFF" : "#FFD3B0"); });
  // ---- mayor bedroom (night)
  const B0 = room(BX, "#2E3A66", "#5A4A3A", "#283459"); R0.add(B0);
  box(B0, 2.2, 0.6, 3.4, 0, 0.3, -3.6, "#8A5D35"); box(B0, 2.2, 1.6, 0.2, 0, 0.8, -5.35, "#6E4A2F"); box(B0, 2.0, 0.25, 3.1, 0, 0.72, -3.5, "#FFFFFF"); box(B0, 0.9, 0.22, 0.6, 0, 0.92, -4.85, "#F4F4F4");
  const blanket = box(B0, 2.1, 0.3, 2.2, 0, 0.98, -3.05, "#C81E2E"); void blanket; box(B0, 0.7, 0.8, 0.6, 1.7, 0.4, -4.6, "#6E4A2F");
  box(B0, 1.6, 1.4, 0.1, -2.6, 2.5, -5.88, "#9DB4FF"); box(B0, 0.08, 1.4, 0.12, -2.6, 2.5, -5.84, "#2A2A33"); const moonM = new THREE.MeshBasicMaterial({ color: "#FFF6CC" }); const moon = new THREE.Mesh(new THREE.CircleGeometry(0.28, 20), moonM); moon.position.set(-2.95, 2.8, -5.8); B0.add(moon);
  const tissue = new THREE.Group(); R0.add(tissue); box(tissue, 0.3, 0.36, 0.04, 0, 0, 0, "#FFFFFF");
  for (let k = 0; k < 7; k++) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), M("#FFFFFF", 0.8)); t.position.set(-1.6 + random(`ts${k}`) * 3.2 - 0.0, 0.08, -1.6 - random(`tz${k}`) * 1.5); B0.add(t); }
  // ---- kitchen (ending)
  const K0 = room(KX, "#FFF1C9", "#9BC4E2", "#FBE7B5"); R0.add(K0);
  box(K0, 2.6, 0.12, 1.4, 0, 1.0, -2.2, "#E8C27A"); [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]].forEach(([a, b]) => box(K0, 0.09, 1.0, 0.09, a, 0.5, -2.2 + b, "#9C6B3F"));
  box(K0, 0.8, 0.08, 0.7, -0.6, 0.6, -1.0, "#E63946"); box(K0, 0.8, 0.7, 0.08, -0.6, 0.95, -0.62, "#E63946"); box(K0, 1.2, 2.6, 0.9, 4.2, 1.3, -5.3, "#F4F4F4"); box(K0, 0.08, 0.6, 0.06, 3.7, 1.7, -4.83, "#A0A0A0");
  box(K0, 4, 1.0, 0.9, -2.8, 0.5, -5.4, "#FFFFFF"); box(K0, 4.1, 0.1, 1.0, -2.8, 1.02, -5.4, "#3A3F4B"); box(K0, 2.0, 1.4, 0.1, -2.6, 2.6, -5.88, "#BFE6FF"); box(K0, 2.1, 0.1, 0.2, -2.6, 1.88, -5.84, "#FFFFFF");
  box(K0, 1.2, 2.4, 0.1, 5.88, 1.2, -1.0, "#7A4A2C"); const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 12), M("#F472B6", 0.4)); mug.position.set(0.8, 1.16, -2.4); K0.add(mug);
  // ---- stage (mailman concert / talent show)
  const S0 = new THREE.Group(); S0.position.set(SX, 0, 0); R0.add(S0);
  box(S0, 40, 0.06, 50, 0, 0.03, 18, "#7A7F8A", false); box(S0, 14, 1.2, 6, 0, 0.6, -5, "#2A2A33"); box(S0, 14.2, 0.15, 0.2, 0, 1.2, -2.0, "#FFD166");
  box(S0, 15, 8, 0.4, 0, 4, -8.2, "#1E1B3A"); [-1, 1].forEach((s) => { box(S0, 0.5, 8.5, 0.5, s * 7.3, 4.25, -7.6, "#3A3F4B"); for (let k = 0; k < 3; k++) box(S0, 1.0, 1.2, 1.0, s * 6.2, 1.8 + k * 1.4, -7.4, "#111116"); });
  box(S0, 15, 0.5, 0.5, 0, 8.3, -7.6, "#3A3F4B"); for (let k = 0; k < 7; k++) { const L = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.4, 10), M("#222228")); L.position.set(-6 + k * 2, 7.85, -7.3); S0.add(L); }
  const stageMail = plane(S0, 11, 2.4, 0, 5.8, -7.95, new THREE.MeshBasicMaterial({ map: signTex("MAILMAN LIVE!", "#E63946", "#FFFFFF", 1024, 220, 150), toneMapped: false }));
  const stageTal = plane(S0, 11, 2.4, 0, 5.8, -7.94, new THREE.MeshBasicMaterial({ map: signTex("TALENT SHOW", "#FFD166", "#1E1B3A", 1024, 220, 160), toneMapped: false }));
  const gtable = new THREE.Group(); R0.add(gtable); box(gtable, 2.2, 0.12, 1.2, 0, 1.0, 0, "#FFFFFF"); [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].forEach(([a, b]) => box(gtable, 0.08, 1.0, 0.08, a, 0.5, b, "#C9CED6"));
  const mic = new THREE.Group(); mic.scale.set(1, 1.4, 1); R0.add(mic); box(mic, 0.05, 1.4, 0.05, 0, 0.7, 0, "#222"); box(mic, 0.4, 0.04, 0.4, 0, 0.02, 0, "#222"); const mh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), M("#333", 0.3)); mh.position.set(0, 1.45, 0.05); mic.add(mh);
  // instanced fan crowd (5,000,000 fans)
  const NM = 420; const bodyI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 1.25, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.7 }), NM); const headI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshStandardMaterial({ roughness: 0.5 }), NM);
  const glowI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), new THREE.MeshBasicMaterial({ toneMapped: false }), NM);
  { const o = new THREE.Object3D(), c = new THREE.Color(); for (let k = 0; k < NM; k++) { const col = k % 30, row = Math.floor(k / 30); const x = SX + (col - 14.5) * 1.15 + (random(`mx${k}`) - 0.5) * 0.5, z = 3 + row * 1.35 + (random(`mz${k}`) - 0.5) * 0.4;
    o.position.set(x, 0.65, z); o.rotation.set(0, Math.PI + (random(`mr${k}`) - 0.5) * 0.4, 0); o.updateMatrix(); bodyI.setMatrixAt(k, o.matrix); bodyI.setColorAt(k, c.set(SHI[k % SHI.length]));
    o.position.set(x, 1.6, z); o.updateMatrix(); headI.setMatrixAt(k, o.matrix); headI.setColorAt(k, c.set(SK[k % SK.length]));
    o.position.set(x + 0.45, 2.15 + random(`mg${k}`) * 0.3, z); o.rotation.z = (random(`mq${k}`) - 0.5) * 0.8; o.updateMatrix(); glowI.setMatrixAt(k, o.matrix); glowI.setColorAt(k, c.set(["#FF4DD2", "#4DF2FF", "#FFE84D"][k % 3])); }
    [bodyI, headI, glowI].forEach((m) => { m.castShadow = true; R0.add(m); }); }
  // ---- mansions + Max's tiny house (HX)
  const H0 = new THREE.Group(); H0.position.set(HX, 0, 0); R0.add(H0); box(H0, 70, 0.05, 40, 0, 0.025, -6, "#6CC25A", false); box(H0, 70, 0.06, 5, 0, 0.03, 2, "#D9D6CF", false);
  const gold = new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.8, roughness: 0.25, emissive: "#5A3C00", emissiveIntensity: 0.25 });
  const mansion = (x: number, col: string) => { const g = new THREE.Group(); g.position.set(x, 0, -9); H0.add(g); box(g, 15, 8.5, 8, 0, 4.25, 0, col); const r = new THREE.Mesh(prism(16, 2.6, 9), M("#2E3550", 0.7)); r.position.set(0, 8.5, 0); r.castShadow = true; g.add(r);
    for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 8.2, 14), gold); c.position.set(k * 2.1, 4.1, 4.6); c.castShadow = true; g.add(c); } box(g, 15.4, 0.5, 1.2, 0, 8.4, 4.6, gold);
    for (let r2 = 0; r2 < 2; r2++) for (let k = -2; k <= 2; k++) { if (r2 === 0 && k === 0) continue; box(g, 1.3, 1.8, 0.1, k * 2.8, 2.1 + r2 * 3.6, 4.02, "#9EDCFF"); }
    box(g, 2.0, 3.0, 0.12, 0, 1.5, 4.02, "#7A4A2C"); box(g, 16, 0.4, 2, 0, 0.2, 5.2, "#F4F1EA"); return g; };
  mansion(-13, "#F4ECDD"); mansion(13, "#FBE3E8");
  const pool = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 2.6), new THREE.MeshStandardMaterial({ color: "#4FC3F7", roughness: 0.1, metalness: 0.1, emissive: "#0A5A80", emissiveIntensity: 0.3 })); pool.position.set(HX + 17, 0.06, -2.6); R0.add(pool); box(H0, 5.6, 0.12, 3.2, 17, 0.04, -2.6, "#FFFFFF", false);
  const tiny = new THREE.Group(); tiny.position.set(0, 0, -6.5); H0.add(tiny); box(tiny, 2.6, 2.0, 2.4, 0, 1.0, 0, "#7DB6E8"); const tr = new THREE.Mesh(prism(2.9, 1.0, 2.7), M("#B23A48", 0.8)); tr.position.set(0, 2.0, 0); tr.castShadow = true; tiny.add(tr);
  box(tiny, 0.6, 1.1, 0.08, -0.6, 0.55, 1.22, "#7A4A2C"); box(tiny, 0.6, 0.5, 0.08, 0.6, 1.2, 1.22, "#9EDCFF"); box(tiny, 0.25, 0.6, 0.25, 0.8, 2.4, -0.3, "#8A5D35");
  // ---- town square + church + old mine (QX)
  const Q0 = new THREE.Group(); Q0.position.set(QX, 0, 0); R0.add(Q0);
  box(Q0, 44, 0.06, 34, 0, 0.03, -2, "#CFC6B6", false); for (let x = -22; x <= 22; x += 2) box(Q0, 0.05, 0.07, 34, x, 0.035, -2, "#B9B0A0", false); for (let z = -19; z <= 15; z += 2) box(Q0, 44, 0.07, 0.05, 0, 0.035, z, "#B9B0A0", false);
  // podium + banner
  box(Q0, 6, 0.8, 3, 0, 0.4, -2.2, "#7A4A2C"); box(Q0, 1.3, 1.2, 0.9, 0, 1.4, -1.6, "#2E3550"); box(Q0, 1.4, 0.1, 1.0, 0, 2.02, -1.6, "#E6A817"); plane(Q0, 0.9, 0.5, 0, 1.5, -1.14, new THREE.MeshBasicMaterial({ map: signTex("MAYOR", "#2E3550", "#FFD166", 256, 128, 60) }));
  [-3.6, 3.6].forEach((x) => box(Q0, 0.2, 5.4, 0.2, x, 2.7, -3.6, "#3A3F4B"));
  const banner = new THREE.Group(); banner.position.set(QX - 3.6, 5.1, -3.55); R0.add(banner); const bannerSafe = plane(banner, 7.2, 1.3, 3.6, -0.65, 0, new THREE.MeshBasicMaterial({ map: signTex("THIS TOWN IS SAFE", "#2E7D4F", "#FFFFFF", 1024, 180, 110), side: THREE.DoubleSide, toneMapped: false }));
  // church (left back)
  const ch = new THREE.Group(); ch.position.set(-15, 0, -17); Q0.add(ch); box(ch, 8, 7, 11, 0, 3.5, 0, "#EDE6DA"); const chr = new THREE.Mesh(prism(8.6, 3.6, 11.6), M("#B23A48", 0.8)); chr.position.set(0, 7, 0); chr.castShadow = true; ch.add(chr);
  box(ch, 3.4, 13, 3.4, 0, 6.5, 6.6, "#E4DCCD"); const sp = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5.2, 4), M("#B23A48", 0.8)); sp.rotation.y = Math.PI / 4; sp.position.set(0, 15.6, 6.6); sp.castShadow = true; ch.add(sp);
  plane(ch, 2.4, 2.4, 0, 10.6, 8.32, new THREE.MeshStandardMaterial({ map: clockT, roughness: 0.6 })); box(ch, 1.6, 2.6, 0.12, 0, 1.3, 8.3, "#7A4A2C"); for (let k = -1; k <= 1; k += 2) box(ch, 0.9, 2.2, 0.1, k * 2.6, 3.6, 5.52, "#9EDCFF");
  // a few houses around the square
  [[-19, 4, Math.PI / 2, "#F4A261"], [-19, -6, Math.PI / 2, "#9AD1D4"], [19, 4, -Math.PI / 2, "#E9C46A"], [19, -6, -Math.PI / 2, "#CDB4DB"], [10, -15, 0, "#F7B2BD"]].forEach(([x, z, ry, col]) => { const g = new THREE.Group(); g.position.set(x as number, 0, z as number); g.rotation.y = ry as number; Q0.add(g);
    box(g, 7, 5.2, 6, 0, 2.6, 0, col as string); const r = new THREE.Mesh(prism(7.7, 2.0, 6.7), M("#7A3B3B", 0.8)); r.position.set(0, 5.2, 0); r.castShadow = true; g.add(r); box(g, 1.2, 2.1, 0.12, -1.6, 1.05, 3.02, "#7A4A2C"); box(g, 1.4, 1.1, 0.1, 1.4, 2.6, 3.02, "#9EDCFF"); });
  // old mine: hill with opening (front face z = -34)
  const MI = new THREE.Group(); MI.position.set(6, 0, -42); Q0.add(MI); const rock = M("#8C7B68", 0.95), rock2 = M("#7A6A58", 0.95);
  box(MI, 14, 12, 16, -11, 6, 0, rock); box(MI, 14, 12, 16, 11, 6, 0, rock); box(MI, 8.2, 3.5, 16, 0, 10.25, 0, rock); box(MI, 8.4, 9, 1, 0, 4.5, -7.6, "#120E0C"); box(MI, 0.2, 8.5, 15, -4.05, 4.25, 0.4, "#1A1410"); box(MI, 0.2, 8.5, 15, 4.05, 4.25, 0.4, "#1A1410");
  box(MI, 8, 0.2, 15, 0, 8.45, 0.4, "#1A1410"); [-1, 1].forEach((s) => box(MI, 0.7, 8.8, 0.7, s * 4.2, 4.4, 8.1, "#6E4A2F")); box(MI, 9.6, 0.8, 0.8, 0, 8.7, 8.1, "#6E4A2F");
  plane(MI, 4.4, 1.1, 0, 9.8, 8.55, new THREE.MeshStandardMaterial({ map: signTex("OLD MINE", "#6E4A2F", "#FFE7B0", 512, 128, 80) }));
  const top = new THREE.Mesh(prism(36, 6, 16), rock2); top.position.set(0, 12, 0); top.castShadow = true; MI.add(top);
  const rocks: THREE.Mesh[] = []; for (let k = 0; k < 14; k++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + random(`rk${k}`) * 0.5, 0), rock2); r.castShadow = true; r.visible = false; R0.add(r); rocks.push(r); }
  // giant foot for the squash shot
  const foot = new THREE.Group(); foot.visible = false; R0.add(foot); { const sk = new THREE.MeshStandardMaterial({ map: LIET, roughness: 0.85 }); part(foot, rb(4.0, 6, 4.2, 0.5), sk, 0, 3.6, 0); part(foot, rb(4.6, 1.3, 5.6, 0.4), M("#5A5E67", 0.8), 0, 0.65, 0.5); }
  // fx pools
  const spr = (map: THREE.Texture, add: boolean) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); s.visible = false; R0.add(s); return s; };
  const fx = Array.from({ length: 70 }, () => spr(GLOWT, true)); const notes = Array.from({ length: 16 }, () => spr(noteT, false)); const lies = Array.from({ length: 24 }, () => spr(lieTex("I'M FINE"), false));
  const duck = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: duckT, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); duck.visible = false; R0.add(duck);
  const scarf = new THREE.Group(); scarf.visible = false; R0.add(scarf); box(scarf, 0.8, 0.2, 0.62, 0, 0, 0, "#C81E2E"); box(scarf, 0.2, 0.55, 0.08, 0.2, -0.3, 0.32, "#C81E2E");
  const tv = new THREE.PointLight("#7FB8FF", 0, 8, 1.5); R0.add(tv);
  return { root: R0, car, gcar, papers, pile, cake, cakes, banner, bannerSafe, mass: [bodyI, headI, glowI], stageMail, stageTal, fx, notes, lies, duck, tissue, foot, rocks, flames, gtable, scarf, tv, mic };
};

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 60, fogF: 230, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const MORN: Env = { top: "#6E8BD8", hor: "#FFD3B0", sun: 2.0, sunC: "#FFE2BE", hemi: 1.0, hemiC: "#FFEEDD", fogN: 55, fogF: 220, sd: [30, 14, 10], exp: 1.06, filt: "saturate(1.2) contrast(1.07)" };
const DOOM: Env = { top: "#4A5872", hor: "#C9B89E", sun: 1.7, sunC: "#FFE0B8", hemi: 0.95, hemiC: "#D8DEEA", fogN: 70, fogF: 260, sd: [-16, 22, 14], exp: 1.02, filt: "saturate(1.08) contrast(1.12)" };
const IN: Env = { ...DAY, sun: 1.2, hemi: 1.3, sd: [4, 30, 8] };
const NIGHT: Env = { top: "#070B1E", hor: "#1E2A52", sun: 0.45, sunC: "#9DB4FF", hemi: 0.38, hemiC: "#7F93D9", fogN: 30, fogF: 120, sd: [-10, 20, 14], exp: 0.98, filt: "saturate(1.05) contrast(1.1) brightness(0.95)" };
const INN: Env = { ...NIGHT, sun: 0.35, hemi: 0.95, sd: [2, 20, 6] };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number; rx?: number; rz?: number };
type Ctx = { R: Record<string, Rig>; D: Record<string, ReturnType<typeof makeDog>>; X: X; Mo: LM; f: number; fxi: { i: number }; ni: { i: number }; li: { i: number } };
const walkY = (x: number, z: number) => (Math.abs(x) < 130 && Math.abs(z) > 3.0 && Math.abs(z) < 5.6 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); r.root.rotation.x = p.rx ?? 0; r.root.rotation.z = p.rz ?? 0; };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const note = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.notes[c.ni.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const lieW = (c: Ctx, txt: string, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.lies[c.li.i++]; if (!sp) return; sp.visible = true; const m = sp.material as THREE.SpriteMaterial; const t = lieTex(txt); if (m.map !== t) { m.map = t; m.needsUpdate = true; } sp.position.copy(pos); sp.scale.set(s * 3.2, s, 1); m.opacity = o; };
const walkP = (f: number, sp = 0.3) => ({ ph: f * sp, A: 0.45, arm: 0.6, bob: 0.05 });
const runP = (f: number, q = 0) => ({ ph: f * 0.55 + q, A: 0.8, arm: 1.1, bob: 0.1, lean: 0.12 });
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));
const shake = (cam: Cam, f: number, a: number) => { cam.p.add(V3(Math.sin(f * 1.9) * a, Math.sin(f * 2.7 + 1) * a * 0.8, 0)); cam.l.add(V3(Math.sin(f * 1.3 + 2) * a * 0.6, Math.sin(f * 2.1) * a * 0.6, 0)); return cam; };
const MOP = V3(QX + 6, 0, -27); // monster spot on the square
// crowd on the square, facing the podium (-z)
const sqCrowd = (c: Ctx, n: number, mode: "watch" | "cheer" | "scared" | "stare" | "silent" | "confess", skip: string[] = []) => { const ids = NP(0, n).filter((x) => !skip.includes(x));
  ids.forEach((id, q) => { const col = q % 7, row = Math.floor(q / 7); const x = QX + (col - 3) * 1.7 + (row % 2) * 0.85 + (random(`cx${q}`) - 0.5) * 0.4, z = 4.2 + row * 1.8 + (random(`cz${q}`) - 0.5) * 0.4;
    const ex: Expr = mode === "cheer" ? "grin" : mode === "scared" ? "shocked" : mode === "stare" ? "worried" : mode === "silent" ? "tired" : mode === "confess" ? "worried" : "happy";
    show(c.R[id], { x, z, ry: Math.PI + (random(`cr${q}`) - 0.5) * 0.3, expr: ex, shR: mode === "cheer" ? [-2.7 + 0.3 * Math.sin(c.f * 0.6 + q), 0.3] : mode === "scared" ? [-2.3, 0.6] : undefined, shL: mode === "cheer" ? [-2.7 + 0.3 * Math.cos(c.f * 0.6 + q), -0.3] : mode === "scared" ? [-2.3, -0.6] : undefined }); }); };
// crowd fleeing towards +z (camera side)
const flee = (c: Ctx, n: number, t: number, z0: number, skip: string[] = [], x0 = QX) => { NP(0, n).filter((x) => !skip.includes(x)).forEach((id, q) => { let x = x0 + ((q * 37) % 13 - 6) * 1.3 + (random(`fx${q}`) - 0.5) * 0.6; if (Math.abs(x - x0) < 1.2) x += 1.8; const z = z0 - (q % 5) * 2.2 + t * (0.14 + random(`fv${q}`) * 0.05);
  show(c.R[id], { x, z, ry: (random(`fr${q}`) - 0.5) * 0.5, expr: "shocked", ...runP(c.f, q), shR: [-2.9, 0.4], shL: [-2.9, -0.4] }); }); };

// ---------------------------------------------------------------- staging
const stage = (c: Ctx): { cam: Cam; env: Env } => {
  const { R, D, X, Mo, f } = c; const { k, t, u, s } = shotAt(f); let env: Env = DAY; let cam: Cam = C(0, 2, 6, 0, 2, 0); const max = R.max, e = ease(u);
  const sc = msc(f), mon = (p: Partial<MP>) => poseLM(Mo, { x: MOP.x, z: MOP.z, ry: 0, sc, mood: "angry", jaw: 0.2 + 0.1 * Math.sin(f * 0.15), ...p });
  // ================= HOOK: main street
  if (k === "OPEN") { NP(0, 12).forEach((n, q) => show(R[n], { x: -14 + q * 2.6 + ((f * 0.03 * (q % 2 ? 1 : -1)) % 3), z: q % 2 ? 4.3 : -4.3, ry: q % 2 ? Math.PI / 2 : -Math.PI / 2, ...walkP(f + q * 9) }));
    show(R.fguy, { x: 8, z: 1.6, ry: 0.2 }); cam = CL(C(-22, 13, 1.0, 6, 0.5, 0, 50), C(-10, 5.5, 1.5, 7, 1.3, 0.5, 46), e); }
  else if (IS(k, "SAY", "BOOM", "FERR", "CARD", "STILL")) { const boomA = W(12), grow = ease(sm(boomA + 4, boomA + 14, f)); X.car.visible = f >= boomA + 4; X.car.position.set(10.6, 0, 0.2); X.car.rotation.y = -0.15; X.car.scale.set(grow, grow, grow);
    if (k === "BOOM") for (let q = 0; q < 14; q++) { const a = q * 0.45 + f * 0.05, r = 0.6 + (f - boomA) * 0.12; emit(c, V3(10.6 + Math.cos(a) * r, 0.8 + Math.sin(a * 1.7) * 0.6 + (f - boomA) * 0.02, 0.2 + Math.sin(a) * r * 0.6), q % 2 ? "#FFE08A" : "#FFFFFF", 0.9, Math.max(0, 1 - (f - boomA) / 22)); }
    if (k === "STILL") show(R.fguy, { x: 10.35, y: 0.62, z: 0.2, ry: Math.PI / 2 - 0.15 + 0.4, sit: true, expr: "grin", shR: [-2.9, 0.2] }); else show(R.fguy, { x: 8.2, z: 1.9, ry: k === "SAY" ? 0.35 : 1.1, expr: k === "SAY" ? "grin" : k === "BOOM" ? "shocked" : "grin", shR: k === "SAY" ? [-1.4, 0.3] : undefined });
    if (k === "SAY") cam = CL(C(8.7, 2.3, 6.2, 8.4, 2.0, 1.9), C(8.65, 2.25, 5.5, 8.4, 2.0, 1.9), e);
    else if (k === "BOOM") cam = CL(C(7.4, 2.4, 9.2, 10.0, 1.0, 0.2, 46), C(7.4, 2.4, 8.6, 10.0, 1.0, 0.2, 46), e);
    else if (k === "FERR") cam = CL(C(15.2, 1.6, 5.4, 10.6, 0.9, 0.2), C(14.6, 1.4, 5.0, 10.6, 0.9, 0.2), e);
    else if (k === "CARD") cam = CL(C(10.0, 0.95, 3.2, 10.4, 0.75, 1.0), C(11.0, 0.95, 3.1, 10.8, 0.75, 1.0), e);
    else cam = CL(C(14.6, 2.9, 6.4, 10.4, 1.5, 0.2, 44), C(14.2, 2.8, 5.9, 10.4, 1.5, 0.2, 44), e); }
  else if (IS(k, "NEIGH", "DOGQ")) { env = IN; show(R.nb, { x: CX - 1.0, z: -2.2, ry: -0.7, expr: k === "DOGQ" ? "worried" : "grin", shR: k === "DOGQ" ? [-1.2, 0.2] : undefined }); show(R.teach, { x: CX - 2.4, z: -4.8, ry: 0.5, expr: "grumpy", shL: [-0.3, -0.5] });
    NP(0, 5).forEach((n, q) => show(R[n], { x: CX - 2.4 + (q % 3) * 2.4 + 2.4 * (q > 2 ? 0 : 0), y: -0.03, z: -0.6 + Math.floor(q / 3) * 2.4 + 0.95, ry: Math.PI, sit: true, expr: "happy" }));
    cam = k === "NEIGH" ? CL(C(CX + 3.6, 2.9, -0.6, CX - 1.7, 1.9, -3.6, 50), C(CX + 3.3, 2.8, -0.9, CX - 1.7, 1.9, -3.6, 50), e) : CL(C(CX - 2.3, 2.3, 0.2, CX - 1.0, 2.1, -2.2, 42), C(CX - 2.2, 2.25, -0.1, CX - 1.0, 2.1, -2.2, 42), e); }
  else if (IS(k, "DOGEAT", "PILE", "FORTY")) { const fat = k === "FORTY" ? 1.25 : 1.0; X.pile.visible = true; X.pile.position.set(-12, 0, -0.6); const dg = D.hdog; dg.root.scale.set(fat * 1.15, 1.15, fat * 1.15);
    dpose(dg, { x: -12, y: k === "PILE" ? 0.95 : 0.95, z: -0.3, ry: 0.3, talk: 1, e: "closed", wag: 1.2, tongue: false }); dg.root.scale.set(fat * 1.15, 1.15, fat * 1.15);
    for (let q = 0; q < 16; q++) { const ph = ((f * 0.025 + q * 0.17) % 1), a = q * 1.7; const p = X.papers[q]; p.visible = true; p.position.set(-12 + Math.cos(a) * (2.6 - ph * 2.2), 0.6 + ph * 1.6 + Math.sin(ph * 3) * 0.4, -0.3 + Math.sin(a) * (2.2 - ph * 1.8) + 0.6); p.rotation.set(f * 0.07 + q, f * 0.05 + q * 2, 0); }
    if (k === "PILE") NP(0, 6).forEach((n, q) => show(R[n], { x: -16.5 + q * 1.5, z: 3.0 + (q % 2) * 0.6, ry: Math.PI - 0.5 + q * 0.18, expr: "worried", shR: [-1.3, 0.3], shL: [-1.3, -0.3] }));
    cam = k === "DOGEAT" ? CL(C(-10.4, 2.0, 3.6, -12, 1.7, -0.3, 42), C(-10.6, 1.95, 3.2, -12, 1.7, -0.3, 42), e) : k === "PILE" ? CL(C(-4.5, 4.2, 2.6, -12, 1.2, -0.5, 48), C(-5.5, 3.6, 2.4, -12, 1.3, -0.5, 48), e) : CL(C(-11.2, 2.7, 3.2, -12, 2.2, -0.3, 42), C(-11.25, 2.65, 2.8, -12, 2.2, -0.3, 42), e); }
  else if (IS(k, "GRAN", "GRANQ", "CAKE", "YEAR")) { env = DAY; X.cake.visible = true; X.cake.position.set(-24.2, 1.06, -0.6); X.gtable.visible = true; X.gtable.position.set(-24.2, 0, -0.6); X.flames.forEach((fl) => (fl.visible = k !== "YEAR" || f < s + 12));
    show(R.gran, { x: -24.2, z: -1.9, ry: 0, expr: k === "GRANQ" ? "grin" : k === "YEAR" ? "happy" : "grin", lean: k === "YEAR" ? 0.25 : 0 });
    if (k === "YEAR") for (let q = 0; q < 24; q++) { const ph = ((f - s) * 0.03 + random(`cf${q}`) * 0.4) % 1; emit(c, V3(-24.2 + (random(`cfx${q}`) - 0.5) * 4, 3.6 - ph * 3, -0.6 + (random(`cfz${q}`) - 0.5) * 2), SHI[q % SHI.length], 0.18, 1 - ph * 0.5); }
    NP(10, 14).forEach((n, q) => show(R[n], { x: -26.6 + q * 1.6 + (q > 1 ? 0.6 : -0.6), z: -3.4, ry: 0.1 * (q - 1.5), expr: "grin", shR: [-2.7 + 0.3 * Math.sin(f * 0.6 + q), 0.3] }));
    cam = k === "GRAN" ? CL(C(-24.2, 2.6, 4.6, -24.2, 1.6, -0.6, 44), C(-24.2, 2.5, 4.0, -24.2, 1.6, -0.6, 44), e) : k === "GRANQ" ? CL(C(-23.7, 2.4, 1.2, -24.2, 2.1, -1.9, 42), C(-23.75, 2.38, 0.85, -24.2, 2.1, -1.9, 42), e) : k === "CAKE" ? CL(C(-24.2, 1.95, 1.1, -24.2, 1.6, -0.6, 40), C(-24.2, 1.85, 0.75, -24.2, 1.6, -0.6, 40), e) : CL(C(-22.0, 2.6, 2.2, -24.2, 1.8, -1.2, 44), C(-22.3, 2.5, 1.8, -24.2, 1.8, -1.2, 44), e); }
  else if (k === "FORTY7") { X.cakes.visible = true; X.cakes.position.set(-24.2, 0, -0.6); X.cakes.scale.set(1, 1, 1); show(R.gran, { x: -15.4, z: -0.4, ry: -Math.PI / 2, expr: "grin" });
    cam = CL(C(-30.5, 3.6, 4.5, -22, 1.2, -0.6, 48), C(-29.5, 3.0, 4.0, -21, 1.2, -0.6, 48), e); }
  else if (IS(k, "MAIL", "MAILQ")) { show(R.mail, { x: 14.2, z: 2.0, ry: 0.15, expr: "grin", shR: k === "MAILQ" ? [-2.7, 0.3] : undefined });
    cam = k === "MAIL" ? CL(C(14.6, 2.5, 6.6, 14.2, 1.8, 2.0, 44), C(14.6, 2.4, 6.0, 14.2, 1.8, 2.0, 44), e) : CL(C(14.5, 2.3, 4.6, 14.2, 2.15, 2.0, 40), C(14.45, 2.3, 4.25, 14.2, 2.15, 2.0, 40), e); }
  else if (IS(k, "FANS", "SING", "FANS2", "GONE")) { env = k === "FANS2" || k === "GONE" ? DOOM : NIGHT; X.stageMail.visible = true; X.mic.visible = true; X.mic.position.set(SX, 1.2, -3.0);
    const sing = k === "SING" || k === "FANS"; show(R.mail, { x: SX - 0.2, y: 1.2, z: -3.6, ry: 0, expr: k === "GONE" ? "worried" : k === "FANS2" ? "shocked" : "grin", shR: sing ? [-1.6 + 0.2 * Math.sin(f * 0.3), 0.2] : undefined, shL: sing ? [-2.6, -0.4] : undefined, nod: sing ? -0.15 : 0 });
    X.mass.forEach((m) => (m.visible = k !== "GONE")); if (k === "FANS2") X.mass.forEach((m) => (m.position.z = t * 0.25));
    if (k === "SING") for (let q = 0; q < 10; q++) { const ph = ((f * 0.03 + q * 0.13) % 1); note(c, V3(SX - 0.2 + (q % 2 ? 1 : -1) * (0.4 + ph * 1.2), 3.6 + ph * 1.6, -3.0 + q * 0.05), 0.45, 1 - ph); }
    if (k === "FANS") cam = CL(C(SX + 3, 5.5, 22, SX, 3.4, -3, 46), C(SX + 2, 4.6, 17, SX, 3.4, -3, 46), e);
    else if (k === "SING") cam = CL(C(SX + 1.0, 3.5, 0.2, SX - 0.2, 3.35, -3.6, 44), C(SX + 0.95, 3.45, -0.2, SX - 0.2, 3.35, -3.6, 44), e);
    else if (k === "FANS2") cam = CL(C(SX - 1.5, 3.6, -5.0, SX, 1.2, 10, 50), C(SX - 1.2, 3.6, -5.0, SX, 1.2, 12, 50), e);
    else cam = CL(C(SX, 4.2, 9.0, SX - 0.2, 2.6, -3.6, 44), C(SX, 3.8, 6.5, SX - 0.2, 2.8, -3.6, 44), e); }
  else if (IS(k, "MAYOR", "SAYS", "SAFE", "ITIS")) { env = MORN; show(R.mayor, { x: QX, y: 0.8, z: -2.5, ry: 0, expr: "grin", shR: k === "SAFE" ? [-2.6, 0.3] : undefined }); sqCrowd(c, 18, k === "ITIS" ? "cheer" : "watch");
    if (k === "MAYOR") cam = CL(C(QX + 3, 4.2, 14, QX, 3.0, -3, 46), C(QX + 2, 3.8, 11, QX, 3.0, -3, 46), e);
    else if (k === "SAYS") cam = CL(C(QX + 1.2, 3.3, 2.0, QX, 3.0, -2.5, 42), C(QX + 1.1, 3.25, 1.6, QX, 3.0, -2.5, 42), e);
    else if (k === "SAFE") cam = CL(C(QX - 0.2, 3.2, 4.0, QX, 3.5, -3.0, 50), C(QX - 0.2, 3.1, 3.3, QX, 3.5, -3.0, 50), e);
    else cam = CL(C(QX - 9, 9, 20, QX, 2, -2, 50), C(QX - 4, 11, 22, QX, 2, -2, 50), e); }
  else if (k === "NOTHING") { NP(0, 14).forEach((n, q) => show(R[n], { x: -20 + q * 3.1, z: q % 2 ? 4.3 : -4.3, ry: q % 2 ? Math.PI / 2 : -Math.PI / 2, expr: "happy", ...walkP(f + q * 7) })); cam = CL(C(-14, 20, 0.5, 0, 0, 0, 50), C(2, 20, 0.5, 16, 0, 0, 50), e); }
  // ================= ME
  else if (IS(k, "BUTME", "MAX", "PROB", "CANT", "TRY")) { show(max, { x: 2.0, z: 1.2, ry: 0.1, expr: k === "MAX" ? "grin" : k === "CANT" ? "shocked" : "worried", shR: k === "MAX" ? [-2.8 + 0.25 * Math.sin(f * 0.5), 0.4] : k === "CANT" ? [-2.45, 0.75] : undefined });
    NP(0, 8).forEach((n, q) => show(R[n], { x: -6 + q * 2.2, z: q % 2 ? 4.3 : -4.3, ry: q % 2 ? Math.PI / 2 : -Math.PI / 2, ...walkP(f + q * 7) }));
    if (k === "TRY") for (let q = 0; q < 12; q++) { const ph = ((f - s) * 0.04 + q * 0.083) % 1; emit(c, V3(2.0 + (q % 3 - 1) * 0.25 * ph, 2.0 + ph * 1.4, 1.55 + ph * 0.3), "#FFE08A", 0.12, 0.8 * (1 - ph)); }
    const d = k === "BUTME" ? 4.6 : k === "MAX" ? 4.2 : k === "PROB" ? 3.4 : k === "CANT" ? 3.0 : 3.2; cam = CL(C(2.2, 2.3, 1.2 + d, 2.0, 2.05, 1.2), C(2.2, 2.25, 1.2 + d - 0.4, 2.0, 2.05, 1.2), e); }
  // ================= FAILS
  else if (IS(k, "TEACH", "TQ", "WANT1", "SAID1", "GAMES", "TSHOCK")) { env = IN; show(R.teach, { x: CX - 0.5, z: -3.9, ry: 0.35, expr: k === "TSHOCK" ? "shocked" : k === "GAMES" ? "grumpy" : "happy", shR: k === "TQ" ? [-1.6, 0.3] : undefined });
    const laugh = k === "GAMES" || k === "TSHOCK"; NP(0, 5).forEach((n, q) => { const ix = q < 2 ? q : q + 1; show(R[n], { x: CX - 2.4 + (ix % 3) * 2.4, y: -0.03, z: -0.6 + Math.floor(ix / 3) * 2.4 + 0.95, ry: Math.PI + (laugh ? (ix % 3 - 1) * 0.6 : 0), sit: true, expr: laugh ? "grin" : "happy", shR: laugh ? [-2.6 + 0.3 * Math.sin(f * 0.6 + q), 0.3] : undefined }); });
    show(max, { x: CX + 2.4, y: -0.03, z: -0.6 + 0.95, ry: Math.PI - 0.25, sit: true, expr: k === "WANT1" ? "worried" : k === "SAID1" || k === "GAMES" ? "grin" : k === "TSHOCK" ? "worried" : "happy" });
    if (k === "TEACH") cam = CL(C(CX + 4.9, 3.3, -5.0, CX - 0.5, 1.4, 0.4, 52), C(CX + 4.6, 3.2, -4.6, CX - 0.5, 1.4, 0.4, 52), e);
    else if (k === "TQ" || k === "TSHOCK") cam = CL(C(CX + 0.6, 2.3, -1.0, CX - 0.5, 2.15, -3.9, 42), C(CX + 0.5, 2.28, -1.3, CX - 0.5, 2.15, -3.9, 42), e);
    else if (k === "GAMES") cam = CL(C(CX + 0.6, 2.6, -4.6, CX + 1.0, 1.4, 1.5, 50), C(CX + 0.8, 2.6, -4.6, CX + 1.0, 1.4, 1.5, 50), e);
    else cam = CL(C(CX + 1.75, 2.35, -2.75, CX + 2.4, 2.05, 0.35, 42), C(CX + 1.8, 2.33, -2.45, CX + 2.4, 2.05, 0.35, 42), e); }
  else if (IS(k, "SWEAT", "DUCK", "WANT2", "SAID2", "GRANSAD")) { env = IN; show(R.gran, { x: GX - 1.5, y: 0.05, z: -4.3, ry: 0, sit: true, expr: k === "GRANSAD" ? "shocked" : "grin", shR: [-1.0, 0.4], shL: [-1.0, -0.4] });
    show(R.maxd, { x: GX + 0.4, z: -1.6, ry: 0.35, expr: k === "WANT2" ? "worried" : k === "SAID2" ? "grin" : k === "GRANSAD" ? "worried" : "tired" });
    const mx = R.maxd.root; X.duck.visible = true; X.duck.position.set(mx.position.x + Math.sin(mx.rotation.y) * 0.26, 1.42, mx.position.z + Math.cos(mx.rotation.y) * 0.26); X.duck.rotation.set(0, mx.rotation.y, 0);
    if (k === "SWEAT") cam = CL(C(GX + 1.6, 2.5, 3.4, GX - 0.4, 1.6, -2.6, 46), C(GX + 1.4, 2.4, 2.9, GX - 0.4, 1.6, -2.6, 46), e);
    else if (k === "DUCK") cam = CL(C(GX + 0.95, 1.5, -0.1, GX + 0.5, 1.42, -1.45, 40), C(GX + 0.88, 1.47, -0.3, GX + 0.5, 1.42, -1.45, 40), e);
    else if (k === "GRANSAD") cam = CL(C(GX - 0.6, 2.0, -1.7, GX - 1.5, 1.7, -4.3, 42), C(GX - 0.7, 1.98, -2.0, GX - 1.5, 1.7, -4.3, 42), e);
    else cam = CL(C(GX + 1.45, 2.35, 1.2, GX + 0.4, 2.05, -1.6, 42), C(GX + 1.38, 2.33, 0.9, GX + 0.4, 2.05, -1.6, 42), e); }
  else if (IS(k, "SHOW", "WANT3", "SAID3", "PROVE")) { env = NIGHT; X.stageTal.visible = true; X.mic.visible = k !== "PROVE"; X.mic.position.set(SX + 0.5, 1.2, -3.0); const dance = k === "PROVE";
    show(max, { x: SX, y: 1.2, z: -3.6, ry: 0, expr: k === "WANT3" ? "grin" : k === "SAID3" ? "worried" : "grin", lean: dance ? 0.25 * Math.sin(f * 0.45) : 0, rz: dance ? 0.2 * Math.sin(f * 0.3) : 0,
      shR: dance ? [-2.9 + 1.2 * Math.sin(f * 0.5), 0.9] : [-1.4, 0.3], shL: dance ? [-0.4 + 1.2 * Math.cos(f * 0.55), -1.1] : undefined, ...(dance ? { ph: f * 0.5, A: 0.7 } : {}) });
    if (dance) max.root.position.y += 0.25 * Math.abs(Math.sin(f * 0.25));
    NP(0, 21).forEach((n, q) => { const col = q % 7, row = Math.floor(q / 7); show(R[n], { x: SX + (col - 3) * 1.7 + (row % 2) * 0.8, z: 3.5 + row * 1.8, ry: Math.PI + (random(`tr${q}`) - 0.5) * 0.3, expr: dance ? "shocked" : "happy", shR: dance && q % 3 === 0 ? [-2.4, 0.7] : undefined }); });
    if (k === "SHOW") cam = CL(C(SX + 2, 6.5, 16, SX, 3.0, -3, 48), C(SX + 1, 5.0, 12.5, SX, 3.0, -3, 48), e);
    else if (k === "PROVE") cam = CL(C(SX - 2.0, 6.2, 11.0, SX, 2.7, -3.6, 46), C(SX + 2.0, 6.2, 11.0, SX, 2.7, -3.6, 46), u);
    else cam = CL(C(SX + 0.5, 3.45, -0.2, SX, 3.3, -3.6, 42), C(SX + 0.45, 3.42, -0.6, SX, 3.3, -3.6, 42), e); }
  else if (IS(k, "MANS", "MANS2", "MYHOUSE", "EXACT")) { X.gcar.visible = true; X.gcar.position.set(HX + 9.5, 0, 1.6); X.gcar.rotation.y = 0.2; show(max, { x: HX + 0.4, z: -3.6, ry: 0.1, expr: k === "EXACT" ? "tired" : "worried" });
    show(R.nb, { x: HX + 16.0, z: -0.4, ry: -0.6, expr: "grin" }); show(R.fguy, { x: HX - 11, z: -3.0, ry: 0.4, expr: "grin" });
    if (k === "MANS") cam = CL(C(HX - 6, 6, 26, HX, 4, -8, 56), C(HX + 6, 6, 26, HX, 4, -8, 56), e);
    else if (k === "MANS2") cam = CL(C(HX + 21, 3.0, 6.5, HX + 14, 3.0, -6, 46), C(HX + 20, 2.8, 5.5, HX + 14, 3.0, -6, 46), e);
    else if (k === "MYHOUSE") cam = CL(C(HX, 5.5, 14, HX, 3.5, -6, 50), C(HX, 4.2, 10, HX, 2.4, -6, 48), e);
    else cam = CL(C(HX + 1.2, 1.9, 1.4, HX + 0.1, 1.7, -5.0, 42), C(HX + 1.1, 1.85, 0.9, HX + 0.1, 1.7, -5.0, 42), e); }
  // ================= THE CRACK
  else if (k === "NIGHT") { env = NIGHT; cam = CL(C(QX + 6, 7, 18, QX - 6, 6, -10, 50), C(QX + 4, 6, 15, QX - 6, 6, -10, 50), e); }
  else if (k === "COLD") { env = NIGHT; const sn = ((f - s) % 26) / 26, ach = sn > 0.55 && sn < 0.75; show(R.mayor, { x: QX + 0.6, z: 3.0, ry: -0.35, expr: ach ? "shocked" : "tired", lean: ach ? 0.1 : -0.05, nod: ach ? 0.12 : -0.1, shR: [-2.1, 0.7] });
    X.scarf.visible = true; X.scarf.position.set(QX + 0.6, 1.86, 3.05); X.scarf.rotation.y = -0.35; const tp = V3(QX + 0.6 - 0.25, 2.05, 3.0 + 0.55); X.tissue.visible = true; X.tissue.position.copy(tp);
    if (ach) for (let q = 0; q < 8; q++) emit(c, V3(QX + 0.4 - (q % 4) * 0.08, 2.1 + (q % 3) * 0.06, 3.6 + q * 0.12), "#DDEEFF", 0.25, 0.5);
    cam = CL(C(QX - 0.9, 2.5, 7.2, QX + 0.5, 2.0, 3.0, 44), C(QX - 0.8, 2.45, 6.6, QX + 0.5, 2.0, 3.0, 44), e); }
  else if (IS(k, "MORN", "NOVOICE", "FIRST", "NOBODY")) { env = MORN; show(R.mayor, { x: QX, y: 0.8, z: -2.5, ry: 0, expr: k === "NOVOICE" ? "worried" : "tired", shR: k === "NOVOICE" ? [-2.3, 0.75] : undefined });
    X.scarf.visible = true; X.scarf.position.set(QX, 0.8 + 1.86, -2.45); sqCrowd(c, 18, k === "MORN" ? "watch" : "silent");
    if (k === "NOBODY") X.banner.rotation.z = -1.25 * ease(sm(s + 4, s + 30, f));
    if (k === "MORN") cam = CL(C(QX + 4, 4.0, 13, QX, 3.0, -3, 46), C(QX + 3, 3.6, 10, QX, 3.0, -3, 46), e);
    else if (k === "NOVOICE") cam = CL(C(QX + 0.4, 3.25, 1.8, QX, 3.05, -2.5, 42), C(QX + 0.35, 3.22, 1.45, QX, 3.05, -2.5, 42), e);
    else if (k === "FIRST") cam = CL(C(QX + 3.5, 3.0, -0.5, QX, 1.6, 8, 50), C(QX + 2.5, 3.0, -0.5, QX, 1.6, 8, 50), e);
    else cam = CL(C(QX + 1.0, 5.6, 10.5, QX - 1.4, 3.3, -3.6, 52), C(QX + 1.0, 5.4, 9.6, QX - 1.4, 3.2, -3.6, 52), e); }
  else if (k === "EIGHT") { env = MORN; cam = CL(C(QX - 15, 10.6, 2.0, QX - 15, 10.6, -8.6, 34), C(QX - 15, 10.6, 0.6, QX - 15, 10.6, -8.6, 34), e); shake(cam, f, sm(W(245) - 8, W(245), f) * 0.05); }
  else if (k === "SHAKE") { env = MORN; X.banner.rotation.z = -1.25; sqCrowd(c, 18, "scared"); NP(0, 18).forEach((n, q) => (R[n].root.rotation.z = 0.12 * Math.sin(f * 0.9 + q)));
    for (let q = 0; q < 18; q++) emit(c, V3(QX + (random(`dx${q}`) - 0.5) * 14, 0.3 + random(`dy${q}`) * 0.8, 2 + random(`dz${q}`) * 8), "#C9B79A", 1.2, 0.45);
    cam = shake(CL(C(QX + 5, 3.4, 16, QX, 1.6, 3, 50), C(QX + 4, 3.2, 14, QX, 1.6, 3, 50), e), f, 0.18); }
  else if (IS(k, "MINE", "CLIMB")) { env = DOOM; const rise = k === "CLIMB" ? ease(u) : 0; X.rocks.forEach((r, q) => { const ph = ((f - s) * 0.04 + q * 0.07) % 1; r.visible = true; r.position.set(MOP.x - 4 + (q % 7) * 1.3, 9 - ph * 9, -33.5 + (q % 3) * 0.4); r.rotation.set(f * 0.1 + q, q, 0); });
    if (k === "MINE") { for (let q = 0; q < 2; q++) emit(c, V3(MOP.x + (q ? 0.7 : -0.7), 4.2, -38), "#FFF1B8", 1.0, 0.6 + 0.3 * Math.sin(f * 0.4)); cam = shake(CL(C(MOP.x + 1, 4.5, -14, MOP.x, 4.4, -36, 46), C(MOP.x + 1, 4.4, -17, MOP.x, 4.4, -36, 46), e), f, 0.12); }
    else { mon({ z: lerp(-40, -31, rise), lean: lerp(0.7, 0.25, rise), y: lerp(-3, 0, rise), armR: [-2.2, 0.3], armL: [-2.2, -0.3], jaw: 0.45 }); cam = shake(CL(C(MOP.x + 4, 2.0, -12, MOP.x, 6.5, -32, 50), C(MOP.x + 4, 2.0, -13, MOP.x, 7.0, -32, 50), e), f, 0.1); } }
  else if (IS(k, "HUGE", "GRAY", "TEETH", "MADE", "EVERY")) { env = DOOM; mon({ jaw: k === "TEETH" ? 0.35 + 0.35 * ease(u) : 0.2, nod: k === "HUGE" ? 0.1 : 0.15, armR: [-0.3, 0.5], armL: [-0.3, -0.5] }); const H = sc * 4; // ~height
    if (k === "HUGE") cam = CL(C(MOP.x + 3, 0.8, -12, MOP.x, H * 0.55, MOP.z, 56), C(MOP.x + 2.5, 0.8, -13, MOP.x, H * 0.6, MOP.z, 56), e);
    else if (k === "GRAY") { const hy = 3.3 * sc; cam = CL(C(MOP.x + 2.5, hy - 0.5, MOP.z + 9.0, MOP.x, hy, MOP.z, 40), C(MOP.x + 2.2, hy - 0.4, MOP.z + 8.0, MOP.x, hy, MOP.z, 40), e); }
    else if (k === "TEETH") { const hy = 2.85 * sc; cam = CL(C(MOP.x + 0.6, hy - 0.4, MOP.z + 6.0, MOP.x, hy - 0.1, MOP.z, 38), C(MOP.x + 0.5, hy - 0.3, MOP.z + 5.0, MOP.x, hy - 0.1, MOP.z, 38), e); }
    else if (k === "MADE") cam = CL(C(MOP.x - 3, 1.8 * sc, MOP.z + 6.5, MOP.x - 0.5, 1.8 * sc, MOP.z, 40), C(MOP.x + 3, 1.8 * sc, MOP.z + 6.5, MOP.x + 0.5, 1.8 * sc, MOP.z, 40), e);
    else { for (let q = 0; q < 14; q++) { const ph = ((f - s) * 0.022 + q * 0.071) % 1, a = q * 2.3; lieW(c, LIES[q % LIES.length], V3(MOP.x + Math.cos(a) * 14 * (1 - ph), 2 + q % 4 * 2.2 + ph * 4, MOP.z + 4 + Math.sin(a) * 8 * (1 - ph)), 1.0, Math.min(1, (1 - ph) * 3)); }
      sqCrowd(c, 12, "scared"); cam = CL(C(QX - 4, 3.0, 16, MOP.x, 6, MOP.z, 54), C(QX - 3, 3.2, 14, MOP.x, 6, MOP.z, 54), e); } }
  else if (IS(k, "GROWS", "NOTREAL", "BIG1", "NOTSC", "BIG2", "SCREAM", "GREW", "TALLER")) { env = DOOM; mon({ jaw: IS(k, "BIG1", "BIG2", "GREW") ? 0.6 : 0.25, armR: [-0.5, 0.6], armL: [-0.5, -0.6], nod: 0.2 });
    X.car.visible = true; X.car.position.set(QX + 1, 0, -15); X.car.rotation.y = 0.6; X.car.scale.set(1, 1, 1); X.banner.rotation.z = -1.25;
    if (k === "GROWS") { sqCrowd(c, 14, "scared"); cam = CL(C(QX + 2, 1.8, 14, MOP.x, sc * 2.4, MOP.z, 54), C(QX + 2, 1.8, 13, MOP.x, sc * 2.4, MOP.z, 54), e); }
    else if (k === "NOTREAL") { show(R.fguy, { x: QX + 2, z: 2, ry: Math.PI - 0.1, expr: "shocked", shR: [-2.8, 0.4], shL: [-2.8, -0.4] }); cam = CL(C(QX + 2.6, 2.3, -1.6, QX + 2, 2.2, 2, 42), C(QX + 2.55, 2.25, -1.25, QX + 2, 2.2, 2, 42), e); }
    else if (k === "NOTSC") { show(R.n5, { x: QX - 2, z: 2.4, ry: Math.PI + 0.15, expr: "worried", rz: 0.05 * Math.sin(f * 1.7), shR: [-0.3, 0.9], shL: [-0.3, -0.9] }); cam = CL(C(QX - 2.4, 2.3, -1.2, QX - 2, 2.2, 2.4, 42), C(QX - 2.35, 2.25, -0.85, QX - 2, 2.2, 2.4, 42), e); }
    else if (k === "SCREAM") { flee(c, 20, t, 0); cam = CL(C(QX + 3, 2.2, 14, QX, 2, -10, 52), C(QX + 3, 2.2, 15.5, QX, 2.5, -10, 52), e); }
    else if (k === "TALLER") cam = CL(C(QX + 26, 4, 26, QX - 4, 9, -22, 56), C(QX + 24, 6, 24, QX - 4, 10, -22, 56), e);
    else { if (k === "GREW") sqCrowd(c, 12, "scared"); const pop = sm(s, s + 8, f); cam = CL(C(MOP.x - 4, 1.0, MOP.z + 18, MOP.x, sc * 2.2, MOP.z, 58), C(MOP.x - 4.5, 1.0, MOP.z + 19, MOP.x, sc * 2.4, MOP.z, 58), e); shake(cam, f, 0.25 * (1 - pop)); } }
  else if (IS(k, "FERR2", "SQUASH")) { env = DOOM; X.car.visible = true; X.car.position.set(QX + 1, 0, -15); X.car.rotation.y = 0.6; const sq = k === "SQUASH" ? ease(sm(s, s + 6, f)) : 0; X.car.scale.set(1 + 0.25 * sq, 1 - 0.85 * sq, 1 + 0.25 * sq);
    X.foot.visible = true; X.foot.position.set(QX + 1, k === "SQUASH" ? lerp(5, 0.15, sq) : 14, -14.2); X.foot.rotation.y = 0.1;
    if (k === "SQUASH") for (let q = 0; q < 20; q++) { const a = q * 0.31, r = 2 + (f - s) * 0.15; emit(c, V3(QX + 1 + Math.cos(a) * r, 0.5 + random(`sqy${q}`) * 0.8, -15 + Math.sin(a) * r), "#C9B79A", 1.6, Math.max(0, 0.6 - (f - s) / 40)); }
    cam = CL(C(QX + 7.5, 2.6, -6.5, QX + 1, 1.6, -15, 52), C(QX + 7.0, 2.5, -7.0, QX + 1, 1.7, -15, 52), e); if (k === "SQUASH") shake(cam, f, 0.25 * (1 - sm(s + 6, s + 20, f))); }
  // ================= THE TURN
  else if (IS(k, "ONLY", "WALK", "KNEES", "TRUTH", "SCARED", "NOTSCARY", "JUSTBIG")) { env = DOOM; const mz = MOP.z + 10; // Max stands ~10 m in front of the monster
    const mxz = k === "ONLY" ? 6 : k === "WALK" ? lerp(4, -1, e) : -1.2; show(max, { x: MOP.x, z: k === "ONLY" ? 6 : mxz, ry: Math.PI, expr: k === "SCARED" ? "worried" : k === "ONLY" ? "worried" : IS(k, "NOTSCARY", "JUSTBIG") ? "grin" : "worried", ...(k === "WALK" ? walkP(f, 0.22) : {}), nod: IS(k, "TRUTH", "SCARED", "NOTSCARY", "JUSTBIG") ? -0.35 : 0 });
    if (k === "KNEES" || k === "WALK") { max.hipL.rotation.z = 0.07 * Math.sin(f * 2.2); max.hipR.rotation.z = -0.07 * Math.sin(f * 2.2 + 1); }
    mon({ nod: 0.45, jaw: 0.3, look: [0, -1], mood: IS(k, "NOTSCARY", "JUSTBIG") ? "neutral" : "angry" }); void mz;
    if (k === "ONLY") { flee(c, 20, t, -8, [], MOP.x); cam = CL(C(MOP.x + 1.8, 1.5, 11.5, MOP.x, sc * 1.8, MOP.z, 54), C(MOP.x + 1.6, 1.5, 10.8, MOP.x, sc * 1.8, MOP.z, 54), e); }
    else if (k === "WALK") cam = CL(C(MOP.x + 1.5, 1.6, 9.0, MOP.x, sc * 2.0, MOP.z, 56), C(MOP.x + 1.2, 1.6, 7.5, MOP.x, sc * 2.0, MOP.z, 56), e);
    else if (k === "KNEES") cam = CL(C(MOP.x + 0.9, 0.5, mxz - 3.0, MOP.x, 0.62, mxz, 46), C(MOP.x + 0.8, 0.5, mxz - 2.7, MOP.x, 0.62, mxz, 46), e);
    else if (k === "TRUTH" || k === "SCARED" || k === "NOTSCARY") cam = CL(C(MOP.x + 0.35, 1.5, mxz - 2.6, MOP.x, 2.35, mxz, 44), C(MOP.x + 0.3, 1.55, mxz - 2.3, MOP.x, 2.35, mxz, 44), e);
    else cam = CL(C(MOP.x + 1.0, 2.2, mxz + 1.8, MOP.x, sc * 3.0, MOP.z, 52), C(MOP.x + 0.9, 2.2, mxz + 1.5, MOP.x, sc * 3.1, MOP.z, 52), e); }
  else if (IS(k, "SHRANK", "LITTLE", "HUNGRY", "SHRANK2", "SMALL1", "SMALL2", "UNTIL")) { env = DOOM; const mood = IS(k, "SHRANK", "LITTLE") ? "neutral" : "sad"; mon({ nod: 0.4, jaw: k === "HUNGRY" ? 0.45 : 0.15, look: [0, -1], mood, tilt: k === "LITTLE" ? 0.25 : 0 });
    show(max, { x: MOP.x, z: -1.2, ry: Math.PI, expr: "worried", nod: -0.3 }); if (IS(k, "SMALL1", "SMALL2", "UNTIL")) sqCrowd(c, 16, "confess");
    if (IS(k, "LITTLE", "HUNGRY")) { const hy = 3.2 * sc; cam = CL(C(MOP.x + 0.6 * sc, hy - 0.5 * sc, MOP.z + 8.0 * sc, MOP.x, hy - 0.2 * sc, MOP.z, 40), C(MOP.x + 0.55 * sc, hy - 0.45 * sc, MOP.z + 7.4 * sc, MOP.x, hy - 0.2 * sc, MOP.z, 40), e); }
    else if (k === "UNTIL") cam = CL(C(MOP.x - 3, 14, MOP.z + 30, MOP.x, 2, MOP.z, 50), C(MOP.x - 3, 6, MOP.z + 14, MOP.x, 0.3, MOP.z, 50), e);
    else cam = CL(C(MOP.x - 5, 6.5, 16, MOP.x, sc * 2, MOP.z, 56), C(MOP.x - 5.5, 6.2, 16.5, MOP.x, sc * 2, MOP.z, 56), e); }
  else if (IS(k, "MAILW", "GRANT", "ONEBY")) { env = DOOM; sqCrowd(c, 16, "confess", ["n2", "n3"]); mon({ nod: 0.4, jaw: 0.15, mood: "sad" });
    if (k === "MAILW") { show(R.mail, { x: QX + 1.5, z: 1.5, ry: Math.PI - 0.2, expr: "worried", shR: [-2.2, 0.8] }); cam = CL(C(QX + 2.1, 2.3, -1.2, QX + 1.5, 2.2, 1.5, 42), C(QX + 2.05, 2.28, -0.9, QX + 1.5, 2.2, 1.5, 42), e); }
    else if (k === "GRANT") { show(R.gran, { x: QX - 1.5, z: 1.5, ry: Math.PI + 0.2, expr: "grin" }); cam = CL(C(QX - 2.1, 2.2, -1.2, QX - 1.5, 2.1, 1.5, 42), C(QX - 2.05, 2.18, -0.9, QX - 1.5, 2.1, 1.5, 42), e); }
    else cam = CL(C(QX - 1, 3.2, -4, QX, 1.8, 6, 52), C(QX + 1, 3.0, -4, QX, 1.8, 6, 52), e); }
  else if (k === "HAMSTER") { env = DOOM; mon({ x: MOP.x, z: -2.6, mood: "cute", jaw: 0.1, nod: -0.2, look: [0, 1] }); show(max, { x: MOP.x - 0.2, z: -0.9, ry: Math.PI, expr: "shocked", nod: 0.35 });
    cam = CL(C(MOP.x + 1.1, 0.34, -1.75, MOP.x - 0.05, 0.14, -2.6, 38), C(MOP.x + 0.95, 0.3, -1.95, MOP.x - 0.05, 0.14, -2.6, 38), e); }
  else if (IS(k, "VOICE", "LOOKED", "THISIS", "STARE", "OKAY")) { env = MORN; show(R.mayor, { x: QX, y: 0.8, z: -2.5, ry: 0, expr: k === "OKAY" ? "grin" : k === "THISIS" ? "worried" : "happy", shR: k === "VOICE" ? [-2.3, 0.75] : k === "THISIS" ? [-2.4, 0.3] : undefined });
    sqCrowd(c, 18, k === "OKAY" ? "cheer" : "stare", ["n0", "n1"]); show(max, { x: QX - 0.6, z: 2.6, ry: Math.PI, expr: k === "OKAY" ? "grin" : "worried" }); show(R.gran, { x: QX + 1.2, z: 2.6, ry: Math.PI, expr: k === "OKAY" ? "grin" : "worried" });
    poseLM(Mo, { x: QX + 0.3, z: 2.2, ry: 0, sc: 0.05, mood: "cute", jaw: 0.1 });
    if (k === "VOICE") cam = CL(C(QX + 4.6, 3.9, 9, QX, 3.0, -2.5, 46), C(QX + 4.2, 3.7, 8, QX, 3.0, -2.5, 46), e);
    else if (k === "STARE") cam = CL(C(QX + 0.3, 2.35, -1.4, QX + 0.3, 2.05, 2.6, 50), C(QX + 0.3, 2.32, -1.1, QX + 0.3, 2.05, 2.6, 50), e);
    else if (k === "OKAY") cam = CL(C(QX + 0.6, 3.25, 1.8, QX, 3.05, -2.5, 44), C(QX + 0.9, 3.4, 3.2, QX, 3.0, -2.5, 48), e);
    else cam = CL(C(QX + 0.4, 3.25, 1.8, QX, 3.05, -2.5, 42), C(QX + 0.35, 3.22, 1.4, QX, 3.05, -2.5, 42), e); }
  // ================= ENDING: kitchen
  else if (IS(k, "HOME", "TINY", "EATS", "MORNING", "BROTHER", "BRUSHED")) { env = k === "HOME" || k === "TINY" || k === "EATS" ? IN : MORN; const big = k === "BRUSHED" ? ease(sm(s + 4, s + 14, f)) : 0;
    poseLM(Mo, { x: KX + 0.2, y: 1.06, z: -2.2, ry: k === "BROTHER" || k === "BRUSHED" ? 0.9 : 0.2, sc: 0.07 + 0.09 * big, mood: k === "MORNING" || k === "BROTHER" ? "cute" : k === "BRUSHED" ? "angry" : "cute", jaw: k === "EATS" ? 0.2 + 0.4 * Math.abs(Math.sin(f * 0.3)) : k === "BRUSHED" ? 0.9 * big : 0.1, look: k === "BROTHER" ? [1, 0] : [0, 0] });
    show(max, { x: KX - 0.6, y: -0.03, z: -1.0, ry: Math.PI, sit: true, expr: k === "BRUSHED" ? "shocked" : "grin", nod: 0.2 });
    if (k === "EATS") { const ph = Math.min(1, (f - s) / 22); lieW(c, "NO CANDY", V3(KX + 0.2 + (1 - ph) * 1.2, 1.3 + (1 - ph) * 0.6, -2.0), 0.18 * (1 - ph * 0.8), 1 - sm(0.8, 1, ph)); }
    if (IS(k, "BROTHER", "BRUSHED")) show(R.bro, { x: KX + 1.7, z: -1.4, ry: -1.3, sc: 0.78, expr: k === "BRUSHED" ? "shocked" : "grin", shR: k === "BROTHER" ? [-1.5, 0.3] : [-2.5, 0.5], shL: k === "BRUSHED" ? [-2.5, -0.5] : undefined });
    if (k === "HOME") cam = CL(C(KX + 2.9, 2.4, -0.9, KX - 0.3, 1.5, -1.9, 50), C(KX + 2.7, 2.3, -1.1, KX - 0.3, 1.5, -1.9, 50), e);
    else if (k === "TINY" || k === "EATS") cam = CL(C(KX + 0.4, 1.35, -1.1, KX + 0.2, 1.22, -2.2, 34), C(KX + 0.35, 1.33, -1.25, KX + 0.2, 1.22, -2.2, 34), e);
    else if (k === "MORNING") cam = CL(C(KX - 0.4, 1.3, -1.3, KX + 0.2, 1.2, -2.2, 36), C(KX - 0.35, 1.28, -1.45, KX + 0.2, 1.2, -2.2, 36), e);
    else if (k === "BROTHER") cam = CL(C(KX - 0.1, 1.95, 1.7, KX + 1.2, 1.5, -1.6, 50), C(KX + 0.0, 1.92, 1.4, KX + 1.2, 1.5, -1.6, 50), e);
    else cam = CL(C(KX + 0.75, 1.55, 0.6, KX + 0.7, 1.35, -1.9, 46), C(KX + 0.72, 1.5, 0.3, KX + 0.7, 1.35, -1.9, 46), e); }
  void t;
  return { cam, env };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld(); const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; });
    const D: Record<string, ReturnType<typeof makeDog>> = {}; Object.entries(DK).forEach(([n, l]) => (D[n] = makeDog(l)));
    const Mo = makeLM();
    const root = new THREE.Group(); root.add(world, X.root, Mo.root, ...Object.values(R).map((r) => r.root), ...Object.values(D).map((d) => d.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 160; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, D, Mo, light, rim, hemi };
  }, []);
  const { root, X, R, D, Mo, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; r.root.rotation.z = 0; r.hipL.rotation.z = 0; r.hipR.rotation.z = 0; }); Object.values(D).forEach((d) => (d.root.visible = false)); Mo.root.visible = false;
  [...X.fx, ...X.notes, ...X.lies].forEach((s) => (s.visible = false)); X.papers.forEach((p) => (p.visible = false)); X.rocks.forEach((r) => (r.visible = false));
  [X.car, X.gcar, X.gtable, X.pile, X.cake, X.cakes, X.duck, X.foot, X.scarf, X.tissue, X.stageMail, X.stageTal, X.mic].forEach((o) => (o.visible = false)); X.mass.forEach((m) => { m.visible = false; m.position.z = 0; }); X.banner.rotation.z = 0;
  const ctx: Ctx = { R, D, X, Mo, f, fxi: { i: 0 }, ni: { i: 0 }, li: { i: 0 } };
  const { cam, env } = stage(ctx);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.03; cm.far = 600; cm.updateProjectionMatrix();
  const night = env === NIGHT || env === INN;
  gl.toneMappingExposure = env.exp; (scene as any).environmentIntensity = night ? 0.1 : 0.3;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = night ? 0.6 : 1.0; rim.color.set(night ? "#8FA8FF" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={night ? 0.06 : 0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["lie", "lies", "ferrari", "cardboard", "homework", "dog", "forty", "kilos", "fifty", "forty-seven", "fiftieth", "birthdays", "famous", "singer", "five", "million", "fans", "safe", "max", "truth", "duck", "sweater", "dancer", "mansions", "small",
  "thirty", "eight", "mine", "huge", "gray", "teeth", "garage", "monster", "bigger", "church", "hamster", "okay", "tiny", "hungry", "brushed", "ninety-seven", "smaller", "shrank", "voice", "scared"]);
const REDW = new Set(["can't", "no", "worst", "nobody", "shaking", "squashed", "gone", "screamed", "couldn't", "cold", "problem", "lied", "lie.", "grew"]);
const LOW = ["CARD", "DOGEAT", "FORTY", "GRANQ", "CAKE", "MAILQ", "SING", "SAYS", "SAFE", "PROB", "CANT", "TRY", "TQ", "WANT1", "SAID1", "TSHOCK", "DUCK", "WANT2", "SAID2", "GRANSAD", "WANT3", "SAID3", "EXACT", "NOVOICE",
  "NOTREAL", "NOTSC", "KNEES", "TRUTH", "SCARED", "NOTSCARY", "MAILW", "GRANT", "HAMSTER", "THISIS", "OKAY", "TINY", "EATS", "MORNING", "LOOKED", "GRAY", "TEETH", "LITTLE", "HUNGRY"];
const capTop = (k: string) => (LOW.includes(k) ? 1540 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : LIES_T, cutN = [...CUTS, LIES_T].find((c) => c > s) ?? LIES_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const BigNum: React.FC<{ f: number; a: number; b: number; txt: string; sub?: string; col?: string }> = ({ f, a, b, txt, sub, col = "#D4FF3A" }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 4, b, f)), sc = lerp(1.6, 1, ease(sm(a, a + 7, f)));
  return <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${sc}) rotate(-4deg)` }}>
    <div style={{ fontFamily: CAPF, fontSize: 150, color: col, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.45)", lineHeight: 1 }}>{txt}</div>
    {sub ? <div style={{ fontFamily: CAPF, fontSize: 58, color: "#FFFFFF", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", marginTop: 6 }}>{sub}</div> : null}</div>; };
const Bubble: React.FC<{ f: number; a: number; b: number; txt: string; x?: number; top?: number; fs?: number; think?: boolean; shout?: boolean }> = ({ f, a, b, txt, x = 540, top = 640, fs = 58, think, shout }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: x - 380, width: 760, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-block", position: "relative", fontFamily: CAPF, fontSize: fs, color: think ? "#3A3F55" : "#14141C", background: think ? "#EEF2FF" : shout ? "#FFE14D" : "#FFFFFF", border: `6px ${think ? "dashed" : "solid"} #14141C`, padding: "14px 34px", borderRadius: think ? 60 : 46, boxShadow: "0 8px 0 rgba(0,0,0,0.3)", whiteSpace: "pre-line", lineHeight: 1.15 }}>{txt}
      {think ? <><div style={{ position: "absolute", left: "46%", bottom: -34, width: 26, height: 26, borderRadius: 13, background: "#EEF2FF", border: "5px solid #14141C" }} /><div style={{ position: "absolute", left: "42%", bottom: -60, width: 16, height: 16, borderRadius: 8, background: "#EEF2FF", border: "4px solid #14141C" }} /></>
        : <div style={{ position: "absolute", left: "50%", bottom: -30, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "30px solid #14141C", transform: "translateX(-50%)" }} />}</div></div>; };
const NIGHTK = ["FANS", "SING", "SHOW", "WANT3", "SAID3", "PROVE", "NIGHT", "COLD"];
export const LiesEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = NIGHTK.includes(k), doom = ["MINE", "CLIMB", "HUGE", "GRAY", "TEETH", "MADE", "EVERY", "GROWS", "NOTREAL", "BIG1", "NOTSC", "BIG2", "FERR2", "SQUASH", "FANS2", "GONE", "SCREAM", "GREW", "TALLER"].includes(k);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const filt = night ? NIGHT.filt : doom ? DOOM.filt : DAY.filt;
  const B = (a: number, b: number, txt: string, x: number, top: number, o: { fs?: number; think?: boolean; shout?: boolean } = {}) => <Bubble key={txt + a} f={f} a={W(a)} b={W(b) - 3} txt={txt} x={x} top={top} {...o} />;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 600 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${night || doom ? 42 : 52}%, rgba(8,4,16,${night ? 0.55 : doom ? 0.4 : 0.22}) 100%)` }} />
    {cover ? null : <>
      {([["EVERY LIE BECOMES REAL", 4, W(7) - 3], ["MAX", W(101), W(104) - 3], ["CAN'T LIE", W(108), W(111) - 3, true], ["3:00 AM", W(141), W(143) - 3], ["TALENT SHOW", W(171), W(176) - 3], ["ONE NIGHT", W(214), W(218) - 3],
        ["NO VOICE", W(227), W(229) - 3, true], ["8:00 AM", W(242), W(245) - 3], ["MADE OF LIES", W(263), W(268) - 3], ["THE TRUTH", W(325), W(330) - 3], ["ONLY EATS LIES", W(411), W(415) - 3], ["THIS MORNING", W(415), W(423) - 3]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
      <BigNum f={f} a={W(39)} b={W(43) - 3} txt="40 KG" sub="OF HOMEWORK A DAY" />
      <BigNum f={f} a={W(55)} b={W(60) - 3} txt="47×" sub="50TH BIRTHDAYS" />
      <BigNum f={f} a={W(67)} b={W(73) - 3} txt="5,000,000" sub="FANS" />
      <BigNum f={f} a={W(233)} b={W(236) - 3} txt="30 YEARS" sub="NEVER MISSED" col="#FFFFFF" />
      <BigNum f={f} a={W(283)} b={W(284) - 3} txt="BIGGER" col="#FF4D4D" /><BigNum f={f} a={W(287)} b={W(288) - 3} txt="BIGGER!" col="#FF4D4D" />
      <BigNum f={f} a={W(359)} b={W(360) - 3} txt="SMALLER" /><BigNum f={f} a={W(364)} b={W(365) - 3} txt="SMALLER!" />
      {B(8, 12, "I have a Ferrari!", 540, 640)}
      {B(26, 31, "My dog ate my homework.", 540, 560)}
      {B(45, 48, "I'm only fifty.", 540, 560)}
      {B(63, 67, "I'm a famous singer.", 540, 560)}
      {B(74, 77, "LAAA~ LA LAAA~", 600, 560, { fs: 60 })}
      {B(87, 91, "This town is safe.", 540, 520)}
      {B(123, 128, "Did you do\nyour homework?", 540, 480)}
      {B(128, 133, "(Say yes… say yes…)", 540, 500, { think: true })}
      {B(135, 137, "No.", 540, 520, { fs: 80 })}{B(137, 143, "I played video games\nuntil 3 a.m.", 540, 420)}
      {B(154, 161, "(Say: I love it…)", 540, 500, { think: true })}
      {B(163, 168, "It looks like\na duck sat on me.", 540, 480)}
      {B(176, 185, "(I'm the best\ndancer in town!)", 540, 480, { think: true })}
      {B(187, 194, "I'm the WORST dancer\nin this town.", 540, 480)}
      {B(218, 222, "ACHOO!", 640, 500, { fs: 80, shout: true })}
      {B(227, 229, "…", 540, 520, { fs: 80 })}
      {B(280, 283, "It's not real!", 540, 520, { shout: true })}
      {B(284, 287, "I'm not scared!", 540, 520, { shout: true })}
      {B(296, 299, "I'm FINE!", 330, 560, { shout: true, fs: 52 })}{B(297, 299, "This is fine!", 760, 720, { shout: true, fs: 52 })}
      {B(330, 332, "I'm scared.", 540, 560, { fs: 66 })}
      {B(337, 341, "And you're not scary.", 540, 560)}
      {B(341, 344, "You're just big.", 540, 480)}
      {B(344, 349, "And you look\nreally hungry.", 540, 360)}
      {B(355, 359, "I can't sing…", 540, 560, { fs: 50 })}
      {B(362, 364, "I'm ninety-seven.", 540, 560)}
      {B(366, 374, "My Ferrari is cardboard.", 360, 420, { fs: 44 })}{B(368, 374, "I'm 52, not 30.", 720, 600, { fs: 44 })}{B(370, 374, "I ate the cookies.", 420, 780, { fs: 44 })}
      {B(395, 398, "This town is…", 540, 520)}
      {B(402, 403, "…okay.", 540, 520, { fs: 80 })}
      {B(425, 432, "I brushed my teeth!", 660, 520)}
      {flash(W(12) + 2, "#FFFFFF", 7, 0.5)}{flash(W(283), "#FF4D4D", 6, 0.25)}{flash(W(287), "#FF4D4D", 6, 0.25)}{flash(W(291), "#FFFFFF", 5, 0.35)}{flash(W(332), "#FFFFFF", 6, 0.3)}
      {ok ? <Word f={f} k={k} /> : null}
      {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    </>}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const LiesCover: React.FC = () => <LiesEp still={W(318)} cover />;
