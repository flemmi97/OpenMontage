import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease, rb, part, LOOK } from "./Town";
import type { Look, Rig, Pose, Expr } from "./Town";
import { MW } from "./DogWords";

// "In this town, every dog can talk. Except mine." — own blocky world, own characters, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const DOG_T = END0 + 36;
const PX = 150, VX = 190, SQ = -190; // porch, vet, town square (stage)
const SHOTS: [string, number][] = [["OPEN", 0], ["MAX", 7], ["MAIL", 9], ["GRAN", 20], ["BABY", 29], ["MAYOR", 45], ["HONEST", 54], ["BISC", 57], ["ZERO", 61],
  ["TRY1", 64], ["WAG", 71], ["TRY2", 73], ["LICK", 75], ["TRY3", 79], ["SOCK", 81], ["VET", 86], ["GOSSIP", 94], ["POSTER", 105], ["BONE", 113], ["LINE", 118], ["PUPLINE", 124],
  ["SIGN", 128], ["LAUGH", 134], ["SHOW", 138], ["SMAIL", 144], ["SGRAN", 152], ["WILD", 157], ["SMAYOR", 161], ["BORED", 168], ["US", 172], ["WHISPER", 183], ["NOTHING", 187], ["CROWDLAUGH", 188],
  ["PORCH", 193], ["OKAY", 203], ["VOICE", 211], ["TALK", 215], ["FALL", 219], ["ALWAYS", 225], ["WHY", 229], ["BECAUSE", 233], ["FB1", 246], ["FB2", 252], ["FB3", 259], ["NEVER", 270],
  ["SQUARE", 280], ["QUIET", 289], ["SAYS", 293], ["SENT", 298], ["SILENCE", 306], ["NICE1", 307], ["NICE2", 318], ["ALL", 328], ["NOW", 339], ["EXCEPT", 348], ["SAY", 350], ["SOCK2", 353], ["FINAL", 358]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : DOG_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const SIGN: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGN[t + bg + fg + w + h + fs] ?? (SIGN[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const posterTex = tex(512, 700, (g) => { g.fillStyle = "#FFF6DA"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#E63946"; g.fillRect(0, 0, 512, 150); g.fillStyle = "#FFFFFF"; g.font = `700 66px ${FONT}`; g.textAlign = "center"; g.fillText("TALKING", 256, 70); g.fillText("DOG SHOW", 256, 134);
  g.fillStyle = "#3A2A10"; g.font = `700 46px ${FONT}`; g.fillText("SATURDAY · TOWN SQUARE", 256, 230); g.fillStyle = "#E6A817"; g.beginPath(); g.ellipse(170, 400, 60, 60, 0, 0, 7); g.ellipse(170, 520, 60, 60, 0, 0, 7); g.ellipse(342, 400, 60, 60, 0, 0, 7); g.ellipse(342, 520, 60, 60, 0, 0, 7); g.fill(); g.fillRect(170, 410, 172, 100);
  g.fillStyle = "#3A2A10"; g.font = `700 52px ${FONT}`; g.fillText("WIN THE GOLDEN BONE!", 256, 650); });

// dog eyes decal (transparent): big shiny cartoon eyes + brows
type DExpr = "happy" | "sad" | "shocked" | "closed" | "smug" | "love";
const DEYE: Record<string, THREE.Material> = {};
const dogEyes = (iris: string, e: DExpr, blink = false) => DEYE[iris + e + blink] ?? (DEYE[iris + e + blink] = new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, map: tex(512, 256, (g) => {
  const ink = "#16121A"; g.lineCap = "round"; g.strokeStyle = ink; g.fillStyle = ink;
  const eye = (cx: number, dir: number) => {
    if (blink || e === "closed" || e === "love") { g.lineWidth = 14; g.beginPath(); g.arc(cx, 150, 40, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); return; }
    const op = e === "shocked" ? 1.15 : e === "sad" ? 0.92 : e === "smug" ? 0.6 : 1, ry = 62 * op, rx = 50, cy = 140;
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip();
    const pu = e === "shocked" ? 0.6 : 1; const gi = g.createRadialGradient(cx + dir * 4, cy + 12, 4, cx + dir * 4, cy + 8, 44 * pu); const c0 = new THREE.Color(iris);
    gi.addColorStop(0, `#${c0.clone().offsetHSL(0, 0, 0.2).getHexString()}`); gi.addColorStop(0.8, iris); gi.addColorStop(1, `#${c0.clone().offsetHSL(0, 0, -0.2).getHexString()}`);
    g.fillStyle = gi; g.beginPath(); g.ellipse(cx + dir * 4, cy + 10, 40 * pu, 48 * pu, 0, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(cx + dir * 4, cy + 12, 20 * pu, 26 * pu, 0, 0, 7); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(cx + dir * 4 - 14, cy - 12, 14, 0, 7); g.fill(); g.beginPath(); g.arc(cx + dir * 4 + 12, cy + 30, 6, 0, 7); g.fill();
    if (e === "sad") { g.fillStyle = "rgba(120,200,255,0.9)"; g.beginPath(); g.ellipse(cx, cy + ry - 6, rx * 0.8, 10, 0, 0, 7); g.fill(); }
    if (e === "smug") { g.fillStyle = "#00000000"; }
    g.restore(); g.lineWidth = 7; g.strokeStyle = ink; g.beginPath(); g.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, 7); g.stroke(); };
  eye(150, 1); eye(362, -1);
  g.lineWidth = 16; g.strokeStyle = ink; const brow = (x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 12, x1, y1); g.stroke(); };
  if (e === "sad") { brow(196, 46, 110, 66); brow(316, 46, 402, 66); } else if (e === "shocked") { brow(110, 30, 190, 30); brow(322, 30, 402, 30); } else if (e === "smug") { brow(110, 70, 196, 82); brow(316, 82, 402, 70); } else { brow(110, 56, 190, 50); brow(322, 50, 402, 56); }
  if (e === "love") { g.fillStyle = "#FF4D7A"; [150, 362].forEach((cx) => { g.beginPath(); g.moveTo(cx, 200); g.bezierCurveTo(cx - 60, 150, cx - 30, 100, cx, 135); g.bezierCurveTo(cx + 30, 100, cx + 60, 150, cx, 200); g.fill(); }); }
}) }));

// ---------------------------------------------------------------- dogs
type DLook = { fur: string; fur2: string; ear: string; iris?: string; collar: string; size?: number; kind: "flop" | "pointy" | "poodle"; acc?: "cap" | "bow" | "none"; spots?: string };
type Dog = { root: THREE.Group; body: THREE.Group; neck: THREE.Group; jaw: THREE.Group; tail: THREE.Group; legs: THREE.Group[]; eyes: THREE.Mesh; sock: THREE.Group; tongue: THREE.Mesh; L: DLook };
const makeDog = (L: DLook): Dog => {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(L.size ?? 1); root.rotation.order = "YXZ";
  const fm = M(L.fur, 0.6), f2 = M(L.fur2, 0.6), em = M(L.ear, 0.6), blk = M("#141418", 0.3);
  part(body, rb(0.56, 0.5, 0.98, 0.14), fm, 0, 0.74, 0); part(body, rb(0.44, 0.12, 0.7, 0.05), f2, 0, 0.5, 0.02);
  if (L.spots) { part(body, rb(0.3, 0.2, 0.3, 0.06), M(L.spots, 0.6), 0.15, 0.92, -0.15); part(body, rb(0.22, 0.18, 0.24, 0.06), M(L.spots, 0.6), -0.18, 0.86, 0.22); }
  if (L.kind === "poodle") { [[0, 0.95, 0.25, 0.42], [0, 0.95, -0.2, 0.44]].forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), fm); s.position.set(x, y, z); s.castShadow = true; body.add(s); }); }
  const legs = [[-0.17, 0.32], [0.17, 0.32], [-0.17, -0.32], [0.17, -0.32]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.56, z); body.add(g);
    part(g, rb(0.17, 0.48, 0.17, 0.06), fm, 0, -0.24, 0); part(g, rb(0.2, 0.09, 0.25, 0.04), f2, 0, -0.5, 0.03); return g; });
  const neck = new THREE.Group(); neck.position.set(0, 0.98, 0.42); body.add(neck);
  part(neck, rb(0.54, 0.5, 0.5, 0.14), fm, 0, 0.2, 0.08);
  part(neck, rb(0.32, 0.15, 0.28, 0.06), f2, 0, 0.08, 0.4); part(neck, rb(0.14, 0.09, 0.07, 0.03), blk, 0, 0.16, 0.55);
  const jaw = new THREE.Group(); jaw.position.set(0, 0.02, 0.28); neck.add(jaw); part(jaw, rb(0.28, 0.08, 0.26, 0.03), f2, 0, -0.04, 0.12);
  part(neck, rb(0.26, 0.06, 0.22, 0.02), M("#5A1E28", 0.7), 0, 0.0, 0.38);
  const tongue = part(jaw, rb(0.14, 0.04, 0.26, 0.02), M("#FF7FA0", 0.5), 0, 0.0, 0.26) as THREE.Mesh; tongue.visible = false;
  const eyes = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), dogEyes(L.iris ?? "#4A2A14", "happy")); eyes.position.set(0, 0.3, 0.335); neck.add(eyes);
  if (L.kind === "flop") [-1, 1].forEach((s) => { const e = part(neck, rb(0.13, 0.36, 0.24, 0.05), em, s * 0.31, 0.2, 0.04); e.rotation.z = s * 0.22; });
  if (L.kind === "pointy") [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), em); e.position.set(s * 0.17, 0.5, 0.02); e.rotation.z = -s * 0.25; e.castShadow = true; neck.add(e); part(neck, rb(0.36, 0.08, 0.1, 0.03), M(L.fur2, 0.6), 0, 0.02, 0.5); });
  if (L.kind === "poodle") { [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), em); e.position.set(s * 0.32, 0.16, 0.02); e.scale.set(0.8, 1.3, 1); neck.add(e); }); const t = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), fm); t.position.set(0, 0.5, 0.06); neck.add(t); }
  part(neck, rb(0.5, 0.08, 0.44, 0.03), M(L.collar, 0.4), 0, -0.1, -0.02); part(neck, rb(0.08, 0.08, 0.04, 0.02), M("#FFD166", 0.3), 0, -0.17, 0.21);
  if (L.acc === "cap") { part(neck, rb(0.56, 0.14, 0.52, 0.05), M("#2E4A7A"), 0, 0.5, 0.08); part(neck, rb(0.46, 0.04, 0.24, 0.02), M("#2E4A7A"), 0, 0.44, 0.4); }
  if (L.acc === "bow") { [-1, 1].forEach((s) => { const b = part(neck, rb(0.14, 0.12, 0.05, 0.03), M("#C81E2E", 0.4), s * 0.09, -0.12, 0.32); b.rotation.z = s * 0.3; }); part(neck, rb(0.06, 0.06, 0.06, 0.02), M("#8A0F1C"), 0, -0.12, 0.34); }
  const tail = new THREE.Group(); tail.position.set(0, 0.9, -0.47); body.add(tail); const tl = part(tail, rb(0.09, 0.4, 0.09, 0.04), fm, 0, 0.18, 0);
  if (L.kind === "poodle") { const pp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), fm); pp.position.set(0, 0.42, 0); tail.add(pp); } void tl;
  const sock = new THREE.Group(); sock.visible = false; jaw.add(sock); sock.position.set(0, -0.02, 0.2); box(sock, 0.5, 0.11, 0.11, -0.12, 0, 0, "#F4F4F4"); [-0.3, -0.22].forEach((x) => box(sock, 0.05, 0.12, 0.12, x, 0, 0, "#E63946")); box(sock, 0.12, 0.11, 0.24, 0.17, 0, 0.07, "#F4F4F4"); box(sock, 0.13, 0.12, 0.08, 0.17, 0, 0.17, "#E63946");
  return { root, body, neck, jaw, tail, legs, eyes, sock, tongue, L };
};
type DP = { x: number; z: number; ry: number; y?: number; ph?: number; A?: number; sit?: boolean; wag?: number; talk?: number; e?: DExpr; tilt?: number; nod?: number; tongue?: boolean; sock?: boolean; lie?: boolean; jump?: number; rear?: number };
const walkY = (x: number, z: number) => (Math.abs(x) < 130 && Math.abs(z) > 3.0 && Math.abs(z) < 5.6 ? 0.22 : 0);
const dpose = (d: Dog, p: DP) => {
  d.root.visible = true; d.root.position.set(p.x, (p.y ?? walkY(p.x, p.z)) + (p.jump ?? 0), p.z); d.root.rotation.y = p.ry;
  const A = p.A ?? 0, ph = p.ph ?? 0, sd = d.root.id * 1.7;
  d.body.position.set(0, A > 0 ? 0.04 * Math.abs(Math.sin(ph)) : 0, 0); d.body.rotation.set(0, 0, 0);
  d.legs.forEach((l, i) => l.rotation.set((i % 2 ? 1 : -1) * (i < 2 ? 1 : -1) * A * Math.sin(ph), 0, 0));
  if (p.sit) { d.body.rotation.x = -0.5; d.body.position.y = -0.12; d.body.position.z = -0.12; d.legs[0].rotation.x = 0.5; d.legs[1].rotation.x = 0.5; d.legs[2].rotation.x = -1.0; d.legs[3].rotation.x = -1.0; }
  if (p.rear) { d.body.rotation.x = -p.rear; d.body.position.y = 0.45 * p.rear; d.body.position.z = -0.3 * p.rear; d.legs[2].rotation.x = p.rear; d.legs[3].rotation.x = p.rear; d.legs[0].rotation.x = -0.4; d.legs[1].rotation.x = -0.6; }
  if (p.lie) { d.body.position.y = -0.36; d.legs.forEach((l, i) => (l.rotation.x = i < 2 ? -1.4 : 1.4)); }
  const talk = p.talk ?? 0; d.jaw.rotation.x = talk > 0 ? talk * (0.22 + 0.2 * Math.sin(GF.f * 1.3 + sd)) : p.tongue || p.sock ? 0.25 : 0;
  d.neck.rotation.set((p.nod ?? 0) + (p.sit ? 0.42 : 0) + 0.03 * Math.sin(GF.f * 0.07 + sd), 0, (p.tilt ?? 0) + 0.04 * Math.sin(GF.f * 0.05 + sd));
  d.tail.rotation.set(-0.5, 0, (p.wag ?? 0.3) * 0.7 * Math.sin(GF.f * (0.5 + (p.wag ?? 0.3) * 0.5) + sd));
  const e = p.e ?? "happy", blink = (GF.f + Math.floor(sd * 13)) % 110 < 4 && e !== "closed" && e !== "love"; d.eyes.material = dogEyes(d.L.iris ?? "#4A2A14", e, blink);
  d.tongue.visible = !!p.tongue; d.sock.visible = !!p.sock;
};

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  mail: { skin: "#EFC29C", hair: "#A0A0A0", shirt: "#5B8DEF", pants: "#2E4A7A", style: "short", pat: "plain", cap: "#2E4A7A", iris: "#4A3020" },
  gran: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#F472B6", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short" },
  baby: { skin: "#F6D2B5", hair: "#E8C26A", shirt: "#BDE7FF", pants: "#BDE7FF", style: "none", pat: "plain", iris: "#3A7BD5" },
  vet: { skin: "#C9A27A", hair: "#3B2A20", shirt: "#F4F4F4", pants: "#5B6B7A", style: "short", glasses: true, pat: "plain" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 20;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`dnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }
const DK: Record<string, DLook> = {
  biscuit: { fur: "#E0A96D", fur2: "#F8E6C8", ear: "#B9783F", collar: "#E63946", kind: "flop", iris: "#5A3214", size: 0.95 },
  mdog: { fur: "#8A8F98", fur2: "#D9DCE2", ear: "#5E636C", collar: "#2E4A7A", kind: "pointy", acc: "cap", iris: "#3A2A1A", size: 0.9 },
  gdog: { fur: "#F6F2EA", fur2: "#FFFFFF", ear: "#E9E1D2", collar: "#F472B6", kind: "poodle", iris: "#3A2A1A", size: 0.85 },
  ydog: { fur: "#2A2A30", fur2: "#4A4A55", ear: "#1A1A1E", collar: "#E6A817", kind: "flop", acc: "bow", iris: "#7A4A1A", size: 1.05 },
  pup: { fur: "#FFFFFF", fur2: "#FFF4E6", ear: "#8B5E3C", collar: "#34D399", kind: "flop", spots: "#8B5E3C", iris: "#3A2A1A", size: 0.6 },
};
const DCOL = [["#C98A4E", "#F2D3A8", "#8B5E3C"], ["#6B4A35", "#B88E6A", "#4A3020"], ["#F0E6D6", "#FFFFFF", "#D8C9B0"], ["#3A3A40", "#6A6A72", "#222226"], ["#D9A066", "#FFF0D8", "#A8703C"], ["#9C6B3F", "#E8C79A", "#6E4A2F"]];
for (let i = 0; i < 12; i++) { const c = DCOL[i % DCOL.length], r = random(`dg${i}`); DK["d" + i] = { fur: c[0], fur2: c[1], ear: c[2], collar: SHI[(i * 3) % SHI.length], kind: r > 0.66 ? "pointy" : r > 0.5 ? "poodle" : "flop", size: 0.7 + random(`ds${i}`) * 0.35, iris: "#3A2A1A" }; }

// ---------------------------------------------------------------- sets
type X = { root: THREE.Group; hold: Record<string, THREE.Group>; rain: THREE.Mesh[]; fx: THREE.Sprite[]; porchL: THREE.PointLight; spot: THREE.SpotLight; podium: THREE.Group; table: THREE.Group; trophy: THREE.Group; hearts: THREE.Sprite[] };
const buildSets = (): X => {
  const R0 = new THREE.Group();
  // ---- Max's porch (x = PX), house faces +z
  const P = new THREE.Group(); P.position.set(PX, 0, 0); R0.add(P);
  box(P, 14, 6.5, 0.4, 0, 3.25, -3.2, M("#7DB6E8")); for (let y = 0.4; y < 6.4; y += 0.5) box(P, 14.05, 0.05, 0.42, 0, y, -3.2, "#6AA3D6", false);
  const roof = new THREE.Mesh(prism(15, 2.6, 7), M("#B23A48")); roof.position.set(0, 6.5, -4.6); roof.castShadow = true; P.add(roof);
  box(P, 8, 0.3, 4.2, 0, 0.15, -1.0, "#9C6B3F"); for (let x = -3.8; x <= 3.8; x += 0.5) box(P, 0.03, 0.31, 4.2, x, 0.16, -1.0, "#8A5D35", false);
  box(P, 2.2, 0.15, 0.6, 0, 0.08, 1.35, "#8A5D35"); box(P, 8.4, 0.25, 4.6, 0, 3.4, -1.0, "#F5F1E6");
  [-3.8, 3.8].forEach((x) => box(P, 0.22, 3.2, 0.22, x, 1.8, 0.95, "#FFFFFF")); box(P, 0.22, 3.2, 0.22, -1.3, 1.8, 0.95, "#FFFFFF"); box(P, 0.22, 3.2, 0.22, 1.3, 1.8, 0.95, "#FFFFFF");
  [-1, 1].forEach((s) => { box(P, 2.4, 0.12, 0.12, s * 2.55, 1.0, 0.95, "#FFFFFF"); for (let k = 0; k < 6; k++) box(P, 0.07, 0.75, 0.07, s * (1.55 + k * 0.4), 0.65, 0.95, "#FFFFFF"); });
  box(P, 1.3, 2.4, 0.12, -0.2, 1.5, -2.98, "#7A4A2C"); box(P, 0.12, 0.12, 0.12, 0.25, 1.5, -2.9, "#FFD166", false);
  const winM = new THREE.MeshStandardMaterial({ color: "#FFE3A0", emissive: "#FFB84D", emissiveIntensity: 0.0, roughness: 0.3 }); (winM as any).name = "win";
  [-2.6, 2.4].forEach((x) => { box(P, 1.7, 1.4, 0.1, x, 1.9, -2.98, "#FFFFFF", false); box(P, 1.5, 1.2, 0.12, x, 1.9, -2.95, winM, false); box(P, 0.08, 1.2, 0.14, x, 1.9, -2.93, "#FFFFFF", false); });
  box(P, 0.3, 0.35, 0.2, 1.0, 2.7, -3.0, "#3A3F4B"); const lampM = new THREE.MeshStandardMaterial({ color: "#FFF2B3", emissive: "#FFC76B", emissiveIntensity: 1.5 }); box(P, 0.22, 0.25, 0.22, 1.0, 2.45, -2.9, lampM, false);
  const porchL = new THREE.PointLight("#FFC77A", 0, 14, 1.4); porchL.position.set(PX + 1.0, 2.4, -2.4); R0.add(porchL);
  box(P, 2.6, 0.08, 0.7, -2.6, 0.93, -0.05, "#FFFFFF"); box(P, 2.6, 0.7, 0.1, -2.6, 1.3, -0.42, "#FFFFFF"); [-1.2, 1.2].forEach((x) => box(P, 0.1, 0.62, 0.6, x - 2.6, 0.6, -0.05, "#E8E8E8"));
  // bowl + mat
  box(P, 1.2, 0.03, 0.8, 1.6, 0.31, -0.2, "#C0392B", false); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.14, 16), M("#4A90D9", 0.3)); bowl.position.set(2.6, 0.38, -0.5); P.add(bowl);
  for (let k = -3; k <= 3; k++) box(P, 0.18, 0.8, 0.18, k * 2.4, 0.4, 5.5, "#FFFFFF"); box(P, 16, 0.1, 0.1, 0, 0.7, 5.5, "#FFFFFF");
  [[-6, 3], [6.2, 2.5]].forEach(([x, z]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), M("#3E9B45", 0.9)); b.position.set(x, 0.6, z); b.castShadow = true; P.add(b); });
  // ---- vet room (x = VX)
  const V = new THREE.Group(); V.position.set(VX, 0, 0); R0.add(V); box(V, 12, 0.1, 12, 0, 0.05, 0, "#DDE7EE", false); for (let k = -5; k <= 5; k++) box(V, 12, 0.11, 0.04, 0, 0.06, k, "#C9D6E0", false);
  box(V, 12, 4.2, 0.2, 0, 2.1, -3.2, "#CDEFE4"); [-1, 1].forEach((s) => box(V, 0.2, 4.2, 12, s * 5.5, 2.1, 0, "#BDE6D8")); box(V, 12, 0.2, 12, 0, 4.2, 0, "#F2F6F8");
  box(V, 2.6, 0.1, 1.2, 0, 1.15, -1.2, "#C9CED6"); [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([a, b]) => box(V, 0.08, 1.1, 0.08, a, 0.55, -1.2 + b, "#8A93A0"));
  plane(V, 2.6, 0.7, 0, 3.4, -3.08, new THREE.MeshBasicMaterial({ map: signTex("VET", "#34D399", "#FFFFFF", 512, 140, 96) }));
  plane(V, 1.3, 1.6, -3.2, 2.2, -3.08, new THREE.MeshStandardMaterial({ map: signTex("GOOD\nBOY\nCHART", "#FFFFFF", "#2E4A7A", 256, 320, 60) }));
  for (let k = 0; k < 3; k++) box(V, 1.8, 0.08, 0.5, 3.2, 1.3 + k * 0.7, -2.9, "#9C6B3F");
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) box(V, 0.22, 0.32, 0.22, 2.6 + j * 0.4, 1.5 + k * 0.7, -2.9, ["#F87171", "#60A5FA", "#FBBF24", "#34D399"][(j + k) % 4]);
  // ---- town square + stage (x = SQ), stage faces +z
  const Q = new THREE.Group(); Q.position.set(SQ, 0, 0); R0.add(Q);
  box(Q, 40, 0.06, 34, 0, 0.03, 2, "#CFC6B6", false); for (let x = -20; x <= 20; x += 2) box(Q, 0.05, 0.07, 34, x, 0.035, 2, "#B9B0A0", false); for (let z = -15; z <= 19; z += 2) box(Q, 40, 0.07, 0.05, 0, 0.035, z, "#B9B0A0", false);
  box(Q, 12, 1.1, 5, 0, 0.55, -6, "#7A4A2C"); for (let x = -5.5; x <= 5.5; x += 0.5) box(Q, 0.03, 0.02, 5, x, 1.11, -6, "#6A3E22", false); box(Q, 12.2, 0.2, 0.2, 0, 1.0, -3.45, "#FFD166");
  box(Q, 12.4, 6.5, 0.3, 0, 3.25, -8.6, "#5B1A2A"); [-1, 1].forEach((s) => { box(Q, 2.2, 5.4, 0.4, s * 5.2, 3.8, -8.2, "#C81E2E"); for (let k = 0; k < 5; k++) box(Q, 0.12, 5.4, 0.45, s * (4.3 + k * 0.45), 3.8, -8.15, "#A8152A", false); });
  box(Q, 12.4, 1.0, 0.5, 0, 6.6, -8.2, "#C81E2E"); plane(Q, 9, 1.3, 0, 6.0, -8.42 + 0.9, new THREE.MeshBasicMaterial({ map: signTex("TALKING DOG SHOW", "#FFD166", "#5B1A2A", 1024, 150, 110), toneMapped: false }));
  for (let k = -6; k <= 6; k++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), M(SHI[(k + 6) % SHI.length])); fl.rotation.x = Math.PI; fl.position.set(k * 1.0, 7.2, -7.8); Q.add(fl); }
  const mic = new THREE.Group(); mic.position.set(1.55, 1.1, -4.55); Q.add(mic); box(mic, 0.05, 0.85, 0.05, 0, 0.42, 0, "#222"); box(mic, 0.4, 0.04, 0.4, 0, 0.02, 0, "#222"); const mh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), M("#333", 0.3)); mh.position.set(-0.08, 0.9, 0.04); mic.add(mh);
  const trophy = new THREE.Group(); trophy.position.set(-4.2, 1.1, -5.2); Q.add(trophy); box(trophy, 0.7, 0.9, 0.7, 0, 0.45, 0, "#FFFFFF");
  const gold = new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.8, roughness: 0.2, emissive: "#6A4A00", emissiveIntensity: 0.4 });
  box(trophy, 0.8, 0.2, 0.2, 0, 1.3, 0, gold); [[-0.42, 1.2], [-0.42, 1.4], [0.42, 1.2], [0.42, 1.4]].forEach(([x, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), gold); s.position.set(x, y, 0); trophy.add(s); });
  const spot = new THREE.SpotLight("#FFF1C8", 0, 30, 0.35, 0.5, 1); spot.position.set(SQ, 12, 2); spot.target.position.set(SQ, 1.1, -5.5); R0.add(spot); R0.add(spot.target);
  // podium on the street for the mayor's dog
  const podium = new THREE.Group(); R0.add(podium); box(podium, 1.3, 1.2, 0.9, 0, 0.6, 0, "#2E3550"); box(podium, 1.4, 0.1, 1.0, 0, 1.22, 0, "#E6A817"); plane(podium, 0.9, 0.5, 0, 0.7, 0.46, new THREE.MeshBasicMaterial({ map: signTex("MAYOR", "#2E3550", "#FFD166", 256, 128, 60) }));
  { const m2 = new THREE.Group(); m2.position.set(0.3, 1.25, 0.2); podium.add(m2); box(m2, 0.04, 0.5, 0.04, 0, 0.25, 0, "#222"); const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M("#333")); h2.position.y = 0.52; m2.add(h2); }
  // sign-up table
  const table = new THREE.Group(); R0.add(table); box(table, 2.6, 0.1, 1.0, 0, 1.0, 0, "#E8E1D6"); [[-1.2, -0.4], [1.2, -0.4], [-1.2, 0.4], [1.2, 0.4]].forEach(([a, b]) => box(table, 0.08, 1.0, 0.08, a, 0.5, b, "#8A93A0"));
  plane(table, 2.4, 0.6, 0, 0.7, 0.52, new THREE.MeshBasicMaterial({ map: signTex("SIGN UP", "#E63946", "#FFFFFF", 512, 128, 80) })); box(table, 0.5, 0.02, 0.7, 0.4, 1.06, 0, "#FFFFFF");
  // poster board
  const pb = new THREE.Group(); pb.position.set(SQ + 14, 0, 6); pb.rotation.y = -0.6; R0.add(pb); box(pb, 0.18, 3.6, 0.18, -1.1, 1.8, 0, "#6E4A2F"); box(pb, 0.18, 3.6, 0.18, 1.1, 1.8, 0, "#6E4A2F"); box(pb, 2.6, 3.0, 0.12, 0, 2.6, 0, "#8B5E3C");
  plane(pb, 2.2, 3.0, 0, 2.6, 0.07, new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.8 }));
  // rain streaks + fx + hearts
  const rainM = new THREE.MeshBasicMaterial({ color: "#BFD8FF", transparent: true, opacity: 0.5, depthWrite: false, fog: false });
  const rain: THREE.Mesh[] = []; for (let k = 0; k < 260; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.7), rainM); m.visible = false; R0.add(m); rain.push(m); }
  const fx: THREE.Sprite[] = []; for (let k = 0; k < 60; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; R0.add(s); fx.push(s); }
  const heartT = tex(128, 128, (g) => { g.fillStyle = "#FF4D7A"; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-10, 60, 20, 0, 64, 36); g.bezierCurveTo(108, 0, 138, 60, 64, 112); g.fill(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(42, 40, 10, 0, 7); g.fill(); });
  const hearts: THREE.Sprite[] = []; for (let k = 0; k < 30; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartT, transparent: true, depthWrite: false, fog: false })); s.visible = false; R0.add(s); hearts.push(s); }
  // held props
  const hold: Record<string, THREE.Group> = {}; const hg = (n: string, b: (g: THREE.Group) => void) => { const g = new THREE.Group(); g.visible = false; b(g); R0.add(g); hold[n] = g; };
  hg("jar", (g) => { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.4, 16), new THREE.MeshStandardMaterial({ color: "#CFEFFF", transparent: true, opacity: 0.55, roughness: 0.1 })); g.add(j); box(g, 0.32, 0.08, 0.32, 0, 0.24, 0, "#E63946");
    [[-0.08, -0.08], [0.08, 0.0], [0.0, 0.08]].forEach(([x, y]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), M("#B9783F")); c.rotation.x = Math.PI / 2; c.position.set(x, y, 0.05); g.add(c); }); });
  hg("sandwich", (g) => { box(g, 0.4, 0.06, 0.3, 0, 0, 0, "#E8C27A"); box(g, 0.42, 0.04, 0.32, 0, 0.05, 0, "#7CC36E"); box(g, 0.4, 0.04, 0.3, 0, 0.09, 0, "#E86A5A"); box(g, 0.4, 0.06, 0.3, 0, 0.14, 0, "#E8C27A"); });
  hg("clip", (g) => { box(g, 0.5, 0.66, 0.03, 0, 0, 0, "#9C6B3F"); plane(g, 0.42, 0.52, 0, -0.03, 0.02, new THREE.MeshStandardMaterial({ map: signTex("NO WORDS\n:(", "#FFFFFF", "#2E4A7A", 256, 320, 52) })); });
  hg("ball", (g) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), M("#FF5A5A", 0.4)); g.add(b); const s = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 20), M("#FFFFFF")); g.add(s); });
  hg("paper", (g) => plane(g, 0.5, 0.65, 0, 0, 0, new THREE.MeshStandardMaterial({ map: signTex("ODE\nTO\nMAIL", "#FFFFFF", "#1B1B22", 256, 330, 70), side: THREE.DoubleSide })));
  return { root: R0, hold, rain, fx, porchL, spot, podium, table, trophy, hearts };
};

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 50, fogF: 210, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const MORN: Env = { top: "#6E8BD8", hor: "#FFD3B0", sun: 2.0, sunC: "#FFE2BE", hemi: 1.0, hemiC: "#FFEEDD", fogN: 45, fogF: 190, sd: [30, 14, 10], exp: 1.06, filt: "saturate(1.2) contrast(1.07)" };
const IN: Env = { ...DAY, sun: 1.2, hemi: 1.25, sd: [4, 30, 8] };
const NIGHT: Env = { top: "#070B1E", hor: "#1E2A52", sun: 0.35, sunC: "#9DB4FF", hemi: 0.3, hemiC: "#7F93D9", fogN: 18, fogF: 70, sd: [-10, 20, 14], exp: 0.95, filt: "saturate(1.05) contrast(1.1) brightness(0.92)" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number };
type Ctx = { R: Record<string, Rig>; D: Record<string, Dog>; X: X; f: number; fxi: { i: number }; hi: { i: number } };
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); };
const hold = (c: Ctx, r: Rig, n: string, y = 1.72, d = 0.62, side = 0) => { const g = c.X.hold[n]; const ry = r.root.rotation.y; g.visible = true;
  g.position.set(r.root.position.x + Math.sin(ry) * d + Math.cos(ry) * side, r.root.position.y + y, r.root.position.z + Math.cos(ry) * d - Math.sin(ry) * side); g.rotation.set(0, ry, 0); return g.position.clone(); };
const HOLDA: Partial<HP> = { shR: [-1.25, -0.28], shL: [-1.25, 0.28] };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const heart = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.hearts[c.hi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const walkP = (f: number) => ({ ph: f * 0.3, A: 0.45, arm: 0.6, bob: 0.05 });
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));
const DG = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "d" + ((a + k) % 12));
// owner + dog pairs on the street
const pairs = (c: Ctx, n: number, x0: number, z0: number, opt: (k: number) => { talk?: number; e?: DExpr } = () => ({})) => {
  for (let k = 0; k < n; k++) { const col = k % 4, row = Math.floor(k / 4), x = x0 + (col - 1.5) * 3.2 + (random(`px${k}`) - 0.5), z = z0 - row * 2.6 + (random(`pz${k}`) - 0.5) * 0.6, ry = (random(`pr${k}`) - 0.5) * 0.8;
    show(c.R["n" + k], { x, z, ry: ry + 0.25, expr: "happy" }); const o = opt(k); dpose(c.D["d" + (k % 12)], { x: x + 0.9, z: z + 0.25, ry: ry - 0.9, sit: true, talk: o.talk ?? 0, e: o.e ?? "happy", wag: 0.5 }); } };

// ---------------------------------------------------------------- staging
const stage = (c: Ctx): { cam: Cam; env: Env; rain: boolean; spot: number; porch: number } => {
  const { R, D, X, f } = c; const { k, t, u, s } = shotAt(f); let env: Env = DAY; let cam: Cam = C(0, 2, 6, 0, 2, 0); let rain = false, spot = 0, porch = 0;
  const max = R.max, bis = D.biscuit; const talkTo = (a: number, b: number) => (f >= W(a) && f < W(b) + 6 ? 1 : 0);
  // ---------- hook / street
  if (k === "OPEN" || k === "FINAL" || k === "NOW") { env = DAY; pairs(c, 12, 2, -0.2, (q) => ({ talk: Math.sin(f * 0.07 + q * 1.3) > -0.2 ? 1 : 0, e: k === "NOW" ? "love" : "happy" }));
    if (k === "NOW") for (let q = 0; q < 10; q++) { const ph = ((f * 0.02 + q * 0.17) % 1); heart(c, V3(-3 + (q % 4) * 3.2 + 0.9, 1.6 + ph * 2.2, -0.2 - Math.floor(q / 4) * 2.6), 0.5, 1 - ph); }
    show(max, { x: 1.2, z: 1.6, ry: 0.4, expr: "happy" }); dpose(bis, { x: 2.2, z: 1.8, ry: -0.4, sit: true, wag: 0.8 });
    cam = k === "FINAL" ? CL(C(2.1, 1.85, 5.3, 1.85, 1.45, 1.6), C(4.4, 5.6, 6.2, 1.2, 0.8, -1.6), ease(sm(0.35, 1, u))) : k === "NOW" ? CL(C(4.6, 5.4, 6.2, 1.0, 0.8, -1.6), C(4.3, 4.4, 5.7, 1.0, 1.0, -1.4), ease(u)) : CL(C(2, 8, 5.4, 2, 0.5, -2.5), C(2, 5.6, 5.4, 2, 0.8, -1.6), ease(u)); cam.fov = 50; if (k === "FINAL") { const q = ease(sm(0.35, 1, u)); cam.fov = lerp(40, 50, q); }
    if (k === "FINAL") { show(max, { x: 1.2, z: 1.6, ry: 0.4, expr: "grin" }); dpose(bis, { x: 2.2, z: 1.8, ry: -0.4, sit: true, wag: 1, sock: true, e: "smug" }); } }
  else if (k === "MAX" || k === "EXCEPT") { env = DAY; show(max, { x: 1.2, z: 1.6, ry: 0.4, expr: k === "MAX" ? "worried" : "grin" }); dpose(bis, { x: 2.2, z: 1.8, ry: -0.4, sit: true, wag: 0.6, e: "happy" });
    pairs(c, 8, 2, -0.8, () => ({ talk: 1 })); cam = CL(C(2.0, 2.0, 5.6, 1.8, 1.7, 1.7), C(1.95, 1.95, 5.1, 1.8, 1.65, 1.7), ease(u)); cam.fov = 42; }
  else if (k === "MAIL") { show(R.mail, { x: 12.15, z: 0.7, ry: 0.25, expr: "tired" }); dpose(D.mdog, { x: 13.05, z: 1.2, ry: -0.3, sit: true, talk: 1, e: "smug", wag: 0.1 });
    cam = CL(C(12.6, 1.75, 5.4, 12.6, 1.3, 0.9), C(12.6, 1.7, 5.0, 12.6, 1.3, 0.9), ease(u)); cam.fov = 46; }
  else if (k === "GRAN") { show(R.gran, { x: -12.05, z: 0.7, ry: 0.35, expr: f >= W(25) ? "shocked" : "grin" });
    dpose(D.gdog, { x: -11.15, z: 1.2, ry: -0.4, sit: true, talk: f >= W(25) ? 1 : 0, e: "smug", tilt: 0.15 }); cam = CL(C(-11.6, 1.75, 5.4, -11.6, 1.3, 0.9), C(-11.6, 1.7, 5.0, -11.6, 1.3, 0.9), ease(u)); cam.fov = 46; }
  else if (k === "BABY") { show(R.baby, { x: 22.25, y: 0.0, z: 1.7, ry: 0.4, sit: true, sc: 0.42, expr: "happy", shR: [-1.2, 0.3], shL: [-1.2, -0.3] }); X.hold.ball.visible = true; X.hold.ball.position.set(22.65 + 0.12 * Math.sin(f * 0.3), 0.2 + 0.25 * Math.abs(Math.sin(f * 0.25)), 2.4);
    dpose(D.pup, { x: 23.05, z: 2.0, ry: -0.7, talk: f >= W(35) ? 1 : 0, e: "shocked", wag: 1.2, jump: 0.15 * Math.abs(Math.sin(f * 0.25)) }); cam = CL(C(22.65, 1.05, 5.4, 22.65, 0.55, 2.0), C(22.65, 1.0, 5.0, 22.65, 0.55, 2.0), ease(u)); cam.fov = 44; }
  else if (k === "MAYOR" || k === "HONEST") { X.podium.visible = true; X.podium.position.set(-22, 0, -2.0); dpose(D.ydog, { x: -22, y: 1.27, z: -2.1, ry: 0, sit: true, talk: 1, e: "happy", wag: 0.2 });
    show(R.mayor, { x: -23.6, z: -2.6, ry: 0.4, expr: k === "HONEST" ? "worried" : "grin", shL: [-0.2, -0.2] }); for (let q = 0; q < 8; q++) show(R["n" + q], { x: [-25.6, -24.6, -19.4, -18.4][q % 4], z: -0.2 + Math.floor(q / 4) * 1.1, ry: Math.PI + (q % 4 < 2 ? 0.4 : -0.4), expr: "happy", shR: k === "HONEST" ? [-2.6 + 0.3 * Math.sin(f * 0.6 + q), 0.3] : undefined });
    cam = k === "MAYOR" ? CL(C(-22, 2.6, 4.6, -22, 1.9, -2), C(-22, 2.55, 4.0, -22, 1.9, -2), ease(u)) : CL(C(-22.3, 2.3, 2.0, -22.2, 2.25, -2.1), C(-22.25, 2.3, 1.6, -22.2, 2.25, -2.1), ease(u)); }
  else if (k === "BISC" || k === "ZERO") { env = MORN; porch = 0; dpose(bis, { x: PX, y: 0.3, z: 0.2, ry: 0, sit: true, wag: 0.5, e: "happy", tilt: k === "ZERO" ? 0.25 : 0 }); show(max, { x: PX - 1.2, y: 0.3, z: -0.3, ry: 0.3 });
    cam = k === "BISC" ? CL(C(PX + 0.1, 1.5, 3.4, PX, 1.25, 0.2), C(PX + 0.1, 1.45, 2.9, PX, 1.25, 0.2), ease(u)) : CL(C(PX + 0.05, 1.42, 2.4, PX, 1.3, 0.2), C(PX + 0.05, 1.42, 2.1, PX, 1.3, 0.2), ease(u)); }
  else if (["TRY1", "WAG", "TRY2", "LICK", "TRY3", "SOCK"].includes(k)) { env = MORN; const shout = k === "TRY3";
    if (k !== "LICK") show(max, { x: PX - 0.7, y: 0.3, z: 1.2, ry: Math.PI - 0.3, expr: shout ? "grumpy" : k === "LICK" ? "shocked" : "grin", lean: shout ? 0.25 : k === "LICK" ? 0.1 : 0.12, shR: shout ? [-0.4, 1.2] : undefined, shL: shout ? [-0.4, -1.2] : undefined });
    dpose(bis, { x: PX - 0.15, y: 0.3, z: k === "LICK" ? 0.55 : 0.1, ry: k === "LICK" ? -0.3 : 0, sit: k !== "LICK" && k !== "WAG", rear: k === "LICK" ? 0.75 : 0, wag: k === "WAG" ? 1.6 : 0.6, tongue: k === "LICK", sock: k === "SOCK", jump: k === "LICK" ? 0.35 + 0.15 * Math.abs(Math.sin(f * 0.35)) : 0, e: k === "LICK" ? "closed" : k === "SOCK" ? "smug" : "happy", tilt: k === "TRY1" ? 0.3 : 0 });
    if (k === "TRY1" || k === "TRY3") cam = CL(C(PX + 0.5, 1.5, -1.6, PX - 0.65, 2.2, 1.2), C(PX + 0.4, 1.5, -1.3, PX - 0.65, 2.2, 1.2), ease(u));
    else if (k === "WAG") cam = CL(C(PX + 1.8, 1.15, -1.7, PX - 0.15, 0.9, 0.1), C(PX + 1.6, 1.15, -1.5, PX - 0.15, 0.9, 0.1), ease(u));
    else if (k === "LICK") { cam = CL(C(PX - 0.85, 3.05, 2.1, PX - 0.2, 2.05, 0.6), C(PX - 0.8, 3.0, 1.85, PX - 0.2, 2.05, 0.6), ease(u)); cam.fov = 46; }
    else if (k === "SOCK") cam = CL(C(PX + 1.45, 1.4, 2.3, PX + 0.05, 1.1, 0.1), C(PX + 1.3, 1.35, 2.0, PX + 0.05, 1.1, 0.1), ease(u));
    else cam = CL(C(PX + 1.25, 1.35, 2.5, PX, 1.0, 0.1), C(PX + 1.15, 1.3, 2.2, PX, 1.0, 0.1), ease(u)); }
  else if (k === "VET") { env = IN; show(R.vet, { x: VX + 1.5, z: -1.9, ry: -0.4, expr: "worried", ...HOLDA }); hold(c, R.vet, "clip", 1.7, 0.55); dpose(bis, { x: VX, y: 1.2, z: -1.2, ry: 0.3, sit: true, wag: 0.1, e: "sad" });
    show(max, { x: VX - 1.4, z: -0.8, ry: 0.6, expr: "worried" }); cam = CL(C(VX + 0.35, 2.4, 4.2, VX + 0.55, 1.9, -1.4), C(VX + 0.4, 2.4, 3.8, VX + 0.55, 1.9, -1.4), ease(u)); }
  else if (k === "GOSSIP") { dpose(bis, { x: 8.7, z: 1.5, ry: Math.PI / 2 + 0.3, wag: 0, e: "sad", nod: 0.3 }); ["mdog", "gdog", "d1", "d4"].forEach((d, q) => dpose(D[d], { x: 5.0 + (q % 2) * 0.9, z: 0.9 - q * 0.55, ry: 1.2 + (q % 2 ? 0.5 : -0.3), talk: 1, e: "smug", tilt: 0.2 * (q % 2 ? 1 : -1) }));
    cam = CL(C(11.4, 1.45, 1.9, 6.6, 0.85, 0.5), C(11.1, 1.4, 1.85, 6.6, 0.85, 0.5), ease(u)); cam.fov = 46; }
  else if (k === "POSTER") { cam = CL(C(SQ + 11.0, 2.45, 10.5, SQ + 14, 2.4, 6), C(SQ + 11.4, 2.45, 9.9, SQ + 14, 2.4, 6), ease(u)); show(max, { x: SQ + 14.2, z: 8.1, ry: 2.54, expr: "shocked" }); }
  else if (k === "BONE") { X.trophy.visible = true; spot = 1; const tp = V3(SQ - 4.2, 2.6, -5.2); for (let q = 0; q < 6; q++) { const a = f * 0.08 + q; emit(c, V3(tp.x + 0.6 * Math.cos(a), tp.y + 0.6 * Math.sin(a * 1.3), tp.z + 0.3), "#FFE08A", 0.35, 0.8); }
    cam = CL(C(SQ - 3.4, 2.9, -1.4, SQ - 4.2, 2.45, -5.2), C(SQ - 3.6, 2.85, -2.0, SQ - 4.2, 2.45, -5.2), ease(u)); }
  else if (k === "LINE" || k === "PUPLINE" || k === "SIGN") { X.table.visible = true; X.table.position.set(SQ + 6, 0, 2); show(R.n10, { x: SQ + 7.0, z: 1.0, ry: 0, expr: "happy" });
    ["mdog", "gdog", "ydog", "d0", "d2", "d5", "pup"].forEach((d, q) => dpose(D[d], { x: SQ + 6 + (q + 1) * 1.15, z: 3.0, ry: -Math.PI / 2, wag: 0.8, e: "happy", talk: Math.sin(f * 0.1 + q) > 0.3 ? 1 : 0 }));
    if (k === "SIGN") { show(max, { x: SQ + 5.6, z: 3.0, ry: Math.PI - 0.15, expr: "grin", shR: [-0.9, 0.1] }); dpose(bis, { x: SQ + 4.5, z: 3.3, ry: Math.PI - 0.6, sit: true, wag: 0.6 }); cam = CL(C(SQ + 4.4, 2.4, -0.9, SQ + 5.3, 1.75, 2.9), C(SQ + 4.5, 2.35, -0.5, SQ + 5.3, 1.75, 2.9), ease(u)); }
    else if (k === "PUPLINE") { dpose(D.pup, { x: SQ + 14.05, z: 3.0, ry: -Math.PI / 2 + 1.15, wag: 1.2, e: "happy", talk: 1, jump: 0.08 * Math.abs(Math.sin(f * 0.3)) }); cam = CL(C(SQ + 13.75, 0.9, 4.8, SQ + 14.05, 0.55, 3.0), C(SQ + 13.8, 0.85, 4.6, SQ + 14.05, 0.55, 3.0), ease(u)); }
    else cam = CL(C(SQ + 16.8, 1.7, 4.4, SQ + 8.0, 1.0, 2.6), C(SQ + 16.3, 1.65, 4.2, SQ + 8.0, 1.0, 2.6), ease(u)); }
  else if (k === "LAUGH") { show(max, { x: 0, z: 1.4, ry: Math.PI, expr: "worried" }); dpose(bis, { x: 1.0, z: 1.6, ry: Math.PI, sit: true, wag: 0.1, e: "sad" });
    NP(0, 6).forEach((n, q) => show(R[n], { x: -2.6 + q * 1.05, z: -1.8 - (q % 2) * 0.8, ry: 0, expr: "grin", lean: -0.1, shR: [-1.6 + 0.2 * Math.sin(f * 0.6 + q), 0.15], body: undefined } as any));
    cam = CL(C(1.5, 2.6, 4.0, -0.4, 2.1, -2.2), C(1.4, 2.5, 3.5, -0.4, 2.1, -2.2), ease(u)); cam.fov = 48; }
  // ---------- the show
  else if (["SHOW", "SMAIL", "SGRAN", "WILD", "SMAYOR", "BORED", "US", "WHISPER", "NOTHING", "CROWDLAUGH"].includes(k)) {
    spot = 1; X.trophy.visible = true; const ids = NP(0, 20); const laugh = k === "CROWDLAUGH", wild = k === "WILD", bored = k === "BORED";
    ids.forEach((n, q) => { const col = q % 7, row = Math.floor(q / 7); show(R[n], { x: SQ + (col - 3) * 1.6 + (row % 2) * 0.8, z: 1.5 + row * 1.7, ry: Math.PI + (random(`sr${q}`) - 0.5) * 0.3,
      expr: laugh || wild ? "grin" : bored ? "tired" : "happy", nod: bored ? 0.35 : 0, shR: wild || laugh ? [-2.6 + 0.3 * Math.sin(f * 0.7 + q), 0.3] : undefined, shL: wild ? [-2.6 + 0.3 * Math.cos(f * 0.7 + q), -0.3] : undefined }); });
    const onStage = k === "SMAIL" ? "mdog" : k === "SGRAN" || k === "WILD" ? "gdog" : k === "SMAYOR" || k === "BORED" ? "ydog" : "";
    if (onStage) dpose(D[onStage], { x: SQ + 0.9, y: 1.1, z: -5.0, ry: 0, sit: true, talk: 1, e: onStage === "gdog" ? "smug" : "happy", wag: 0.4 });
    if (k === "SMAIL") { X.hold.paper.visible = true; X.hold.paper.position.set(SQ + 0.2, 1.75, -4.7); X.hold.paper.rotation.set(-0.2, 0.3, 0); }
    const us = ["US", "WHISPER", "NOTHING", "CROWDLAUGH"].includes(k);
    if (us) { const wz = k === "US" ? lerp(-7.0, -5.6, ease(u)) : -5.6; show(max, { x: SQ - 0.4, y: 1.1, z: wz, ry: k === "WHISPER" ? 1.35 : 0, expr: laugh ? "worried" : k === "WHISPER" ? "worried" : "grin", ...(k === "US" ? walkP(f) : {}), lean: k === "WHISPER" ? 0.3 : 0 });
      dpose(bis, { x: SQ + 0.6, y: 1.1, z: k === "US" ? wz + 0.2 : -5.4, ry: k === "US" ? 0 : 0, sit: k !== "US", ph: f * 0.4, A: k === "US" ? 0.5 : 0, wag: laugh ? 0 : 0.3, e: laugh ? "sad" : "happy" }); }
    if (k === "SHOW") cam = CL(C(SQ, 9, 16, SQ, 2.2, -4), C(SQ, 6.2, 12.5, SQ, 2.4, -4), ease(u));
    else if (k === "SMAIL" || k === "SGRAN" || k === "SMAYOR") { cam = CL(C(SQ + 1.1, 2.7, -1.8, SQ + 0.9, 2.25, -5.0), C(SQ + 1.05, 2.65, -2.3, SQ + 0.9, 2.25, -5.0), ease(u)); }
    else if (wild || bored) cam = CL(C(SQ - 2, 3.2, -3.6, SQ, 2.0, 4), C(SQ + 2, 3.2, -3.6, SQ, 2.0, 4), u);
    else if (k === "US") cam = CL(C(SQ, 3.2, 3.8, SQ, 2.4, -5.6), C(SQ, 3.0, 2.6, SQ, 2.3, -5.6), ease(u));
    else if (k === "WHISPER") cam = CL(C(SQ + 1.9, 3.2, -2.4, SQ + 0.1, 3.0, -5.5), C(SQ + 1.75, 3.15, -2.75, SQ + 0.1, 3.0, -5.5), ease(u));
    else if (k === "NOTHING") cam = CL(C(SQ + 0.65, 2.45, -3.4, SQ + 0.6, 2.3, -5.3), C(SQ + 0.62, 2.42, -3.8, SQ + 0.6, 2.3, -5.3), ease(u));
    else cam = CL(C(SQ - 3, 2.6, -2.8, SQ, 2.0, 4), C(SQ + 3, 2.6, -2.8, SQ, 2.0, 4), u);
    cam.fov = k === "SHOW" ? 52 : 46; }
  // ---------- night porch (bench at BX)
  else if (["PORCH", "OKAY", "VOICE", "TALK", "FALL", "ALWAYS", "WHY", "BECAUSE", "NEVER"].includes(k)) { env = NIGHT; rain = true; porch = 1; const BX = PX - 2.6;
    const fall = k === "FALL" ? ease(sm(s, s + 10, f)) : 0; const shocked = f >= W(215) && f < W(229);
    show(max, { x: BX - 0.55, y: 0.3, z: -0.05, ry: 0.2, sit: true, expr: k === "NEVER" ? "happy" : shocked || k === "FALL" ? "shocked" : f >= W(229) ? "worried" : "tired", nod: k === "PORCH" || k === "OKAY" ? 0.25 : 0, lean: -0.5 * fall, shR: k === "OKAY" ? [-1.0, -0.4] : undefined } as HP);
    if (k === "FALL") max.root.rotation.x = -0.35 * fall;
    const bt = ["TALK", "ALWAYS", "BECAUSE", "NEVER"].includes(k) ? 1 : 0;
    dpose(bis, { x: BX + 0.7, y: 0.97, z: -0.05, ry: k === "PORCH" || k === "OKAY" ? -0.3 : 0.05, sit: true, wag: k === "NEVER" ? 0.8 : 0.1, talk: bt, e: k === "NEVER" ? "love" : k === "PORCH" || k === "OKAY" ? "sad" : "happy", nod: k === "PORCH" ? 0.25 : -0.1, tilt: k === "VOICE" ? 0.25 : 0 });
    if (k === "PORCH") cam = CL(C(BX + 2.6, 2.6, 7.5, BX + 0.1, 1.6, 0), C(BX + 2.0, 2.4, 6.2, BX + 0.1, 1.6, 0), ease(u));
    else if (k === "OKAY") cam = CL(C(BX + 0.15, 2.3, 4.4, BX + 0.1, 1.75, 0), C(BX + 0.15, 2.25, 4.0, BX + 0.1, 1.75, 0), ease(u));
    else if (k === "VOICE" || k === "TALK" || k === "ALWAYS" || k === "BECAUSE" || k === "NEVER") cam = CL(C(BX + 0.78, 1.9, 2.5, BX + 0.7, 2.0, -0.05), C(BX + 0.76, 1.9, 2.15, BX + 0.7, 2.0, -0.05), ease(u));
    else cam = CL(C(BX + 1.3, 2.8, 3.6, BX - 0.5, 2.0, -0.2), C(BX + 1.2, 2.8, 3.2, BX - 0.5, 2.0, -0.2), ease(u)); }
  // ---------- flashbacks (sepia)
  else if (k === "FB1") { show(R.mail, { x: 12.1, z: 1.5, ry: 0.4, expr: "tired", nod: 0.3 }); dpose(D.mdog, { x: 13.1, z: 2.0, ry: 0.5, sit: true, talk: 1, e: "smug" }); cam = CL(C(14.0, 1.6, 5.2, 12.7, 1.4, 1.7), C(13.9, 1.6, 4.8, 12.7, 1.4, 1.7), ease(u)); }
  else if (k === "FB2") { show(R.gran, { x: -12, z: 1.6, ry: 0.35, expr: "grin", shR: [-1.6, 0.2] }); dpose(D.gdog, { x: -10.9, z: 2.1, ry: 0.2, sit: true, talk: 1, e: "smug" }); cam = CL(C(-10.3, 1.75, 5.3, -11.4, 1.5, 1.8), C(-10.35, 1.75, 4.9, -11.4, 1.5, 1.8), ease(u)); }
  else if (k === "FB3") { X.podium.visible = true; X.podium.position.set(-22, 0, -2.0); dpose(D.ydog, { x: -22, y: 1.27, z: -2.1, ry: 0.6, sit: true, talk: 1, e: "closed" }); show(R.mayor, { x: -23.6, z: -2.6, ry: 0.4, expr: "grin" });
    cam = CL(C(-21.0, 2.3, 0.6, -21.9, 2.2, -2.1), C(-21.1, 2.3, 0.2, -21.9, 2.2, -2.1), ease(u)); }
  // ---------- next morning, square
  else if (["SQUARE", "QUIET", "SAYS", "SENT", "SILENCE", "NICE1", "NICE2", "ALL"].includes(k)) { env = MORN; const ring = ["mdog", "gdog", "ydog", "pup", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7"];
    const bz = k === "SQUARE" ? lerp(9, 3.4, ease(u)) : 3.4; dpose(bis, { x: SQ, z: bz, ry: k === "SQUARE" ? Math.PI : Math.PI, A: k === "SQUARE" ? 0.5 : 0, ph: f * 0.4, sit: k !== "SQUARE", wag: 0.4, talk: k === "SENT" ? 1 : 0, e: "happy" });
    ring.forEach((d, q) => { const a = -1.25 + (q / (ring.length - 1)) * 2.5, x = SQ + Math.sin(a) * 4.2, z = 3.4 - Math.cos(a) * 3.4; const nice = (d === "mdog" && k === "NICE1") || (d === "gdog" && k === "NICE2") || k === "ALL";
      dpose(D[d], { x, z, ry: Math.atan2(SQ - x, 3.4 - z), sit: true, talk: nice ? 1 : 0, e: k === "QUIET" || k === "SILENCE" ? "shocked" : nice ? "love" : "happy", wag: nice ? 1.2 : 0.2 }); });
    const owners: [string, string][] = [["mail", "mdog"], ["gran", "gdog"], ["mayor", "ydog"]]; owners.forEach(([o, d]) => { const p = D[d].root.position; show(R[o], { x: p.x + (p.x > SQ ? 0.9 : -0.9), z: p.z - 0.9, ry: Math.atan2(SQ - p.x, 3.4 - p.z), expr: k === "NICE1" && o === "mail" ? "grin" : k === "NICE2" && o === "gran" ? "grin" : k === "ALL" ? "grin" : "shocked" }); });
    if (k === "NICE1") hold(c, R.mail, "sandwich", 1.5, 0.55);
    show(max, { x: SQ + 0.4, z: 8.6, ry: Math.PI, expr: k === "SENT" || k === "SILENCE" ? "shocked" : k === "ALL" ? "grin" : "worried" });
    if (k === "ALL") for (let q = 0; q < 14; q++) { const ph = ((f * 0.02 + q * 0.13) % 1); heart(c, V3(SQ - 4 + (q % 7) * 1.3, 1.4 + ph * 2.6, 1.0 + Math.floor(q / 7) * 2.2), 0.45, 1 - ph); }
    if (k === "SQUARE") cam = CL(C(SQ + 6, 5.5, 13, SQ, 1.0, 3.4), C(SQ + 4, 4.0, 10, SQ, 1.0, 3.4), ease(u));
    else if (k === "QUIET") cam = CL(C(SQ - 1.6, 1.6, 5.2, SQ - 3.4, 1.2, 1.2), C(SQ - 1.7, 1.55, 4.8, SQ - 3.4, 1.2, 1.2), ease(u));
    else if (k === "SAYS" || k === "SENT") cam = CL(C(SQ + 0.2, 1.15, 1.2, SQ, 1.15, 3.4), C(SQ + 0.15, 1.15, 1.6, SQ, 1.15, 3.4), ease(u));
    else if (k === "SILENCE") cam = CL(C(SQ - 2.8, 6.5, 11.5, SQ, 0.8, 3.0), C(SQ - 3.0, 6.9, 12.1, SQ, 0.8, 3.0), ease(u));
    else if (k === "NICE1" || k === "NICE2") { const p = D[k === "NICE1" ? "mdog" : "gdog"].root.position; const dir = p.x > SQ ? 1 : -1; cam = CL(C(p.x - dir * 1.6, 1.6, p.z + 2.6, p.x + dir * 0.4, 1.2, p.z - 0.3), C(p.x - dir * 1.4, 1.55, p.z + 2.3, p.x + dir * 0.4, 1.2, p.z - 0.3), ease(u)); }
    else { cam = CL(C(SQ - 3.2, 2.6, 9.6, SQ, 1.1, 2.6), C(SQ - 3.4, 3.2, 10.6, SQ, 1.1, 2.6), ease(u)); cam.fov = 50; } }
  else if (k === "SAY" || k === "SOCK2") { env = DAY; show(max, { x: 1.2, z: 1.6, ry: 0.4 + (k === "SAY" ? 0.6 : 0), expr: k === "SAY" ? "grin" : "happy", lean: k === "SAY" ? 0.15 : 0 }); dpose(bis, { x: 2.2, z: 1.8, ry: -0.4, sit: true, wag: 1.2, sock: k === "SOCK2", e: k === "SOCK2" ? "smug" : "happy", tilt: k === "SAY" ? 0.3 : 0 });
    cam = k === "SAY" ? CL(C(3.7, 2.2, 5.4, 1.4, 2.1, 1.6), C(3.5, 2.2, 5.0, 1.4, 2.1, 1.6), ease(u)) : CL(C(2.75, 1.7, 5.0, 1.85, 1.35, 1.7), C(2.7, 1.65, 4.7, 1.85, 1.35, 1.7), ease(u)); }
  void t; void talkTo;
  return { cam, env, rain, spot, porch };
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
    const D: Record<string, Dog> = {}; Object.entries(DK).forEach(([n, l]) => (D[n] = makeDog(l)));
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root), ...Object.values(D).map((d) => d.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 140; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, D, light, rim, hemi };
  }, []);
  const { root, X, R, D, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; }); Object.values(D).forEach((d) => (d.root.visible = false));
  X.fx.forEach((s) => (s.visible = false)); X.hearts.forEach((s) => (s.visible = false)); Object.values(X.hold).forEach((g) => (g.visible = false)); X.rain.forEach((m) => (m.visible = false));
  X.podium.visible = false; X.table.visible = false;
  const ctx: Ctx = { R, D, X, f, fxi: { i: 0 }, hi: { i: 0 } };
  const { cam, env, rain, spot, porch } = stage(ctx);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 500; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp; (scene as any).environmentIntensity = env === NIGHT ? 0.08 : 0.3;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = env === NIGHT ? 0.6 : 1.0; rim.color.set(env === NIGHT ? "#8FA8FF" : "#FFE9C8"); }
  X.porchL.intensity = porch ? 22 : 0; X.spot.intensity = spot ? 60 : 0;
  if (rain) { const dir = cam.l.clone().sub(cam.p).normalize(); X.rain.forEach((m, i) => { const r1 = random(`rx${i}`), r2 = random(`rz${i}`), r3 = random(`ry${i}`); const d = 0.8 + r2 * 6, side = (r1 - 0.5) * d * 1.2;
      const perp = V3(-dir.z, 0, dir.x); const base = cam.p.clone().add(dir.clone().multiplyScalar(d)).add(perp.multiplyScalar(side)); const y = ((r3 * 6 - f * 0.45) % 6 + 6) % 6 - 1.5;
      m.visible = true; m.position.set(base.x, cam.p.y + y, base.z); m.quaternion.copy(cm.quaternion); }); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={env === NIGHT ? 0.05 : 0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["dog", "dogs", "talk", "biscuit", "mail", "cookies", "ball", "golden", "bone", "show", "sock", "max", "best", "human", "nice", "mine", "sandwich", "storms", "puppy", "mayor's", "speeches", "wagged", "vet", "poem", "secrets", "forty", "four", "thousand", "three", "one", "word", "voice", "sings", "shares"]);
const REDW = new Set(["worse", "laughed", "nothing", "lazy", "bingo", "boring", "never", "rain", "except", "not", "snitches", "complains", "silence", "whispered", "night"]);
const LOW = ["BABY", "BISC", "ZERO", "WAG", "SOCK", "NOTHING", "TALK", "ALWAYS", "BECAUSE", "NEVER", "VOICE", "SAYS", "SENT", "QUIET", "SOCK2", "PUPLINE", "MAIL", "GRAN", "FB1", "FB2", "FB3", "NICE1", "NICE2"];
const capTop = (k: string) => (LOW.includes(k) ? 1560 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : DOG_T, cutN = [...CUTS, DOG_T].find((c) => c > s) ?? DOG_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const Bubble: React.FC<{ f: number; a: number; b: number; txt: string; x?: number; top?: number; fs?: number }> = ({ f, a, b, txt, x = 540, top = 640, fs = 58 }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: x - 360, width: 720, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-block", position: "relative", fontFamily: CAPF, fontSize: fs, color: "#14141C", background: "#FFFFFF", border: "6px solid #14141C", padding: "14px 34px", borderRadius: 46, boxShadow: "0 8px 0 rgba(0,0,0,0.3)", whiteSpace: "pre-line", lineHeight: 1.15 }}>{txt}
      <div style={{ position: "absolute", left: "50%", bottom: -30, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "30px solid #14141C", transform: "translateX(-50%)" }} /></div></div>; };
export const DogEp: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = ["PORCH", "OKAY", "VOICE", "TALK", "FALL", "ALWAYS", "WHY", "BECAUSE", "NEVER"].includes(k), fb = ["FB1", "FB2", "FB3"].includes(k);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const filt = fb ? "sepia(0.85) saturate(0.9) contrast(1.05) brightness(1.05)" : night ? NIGHT.filt : DAY.filt;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 500 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${night || fb ? 40 : 52}%, rgba(8,4,16,${night ? 0.6 : fb ? 0.45 : 0.22}) 100%)` }} />
    {([["EVERY DOG TALKS", 4, W(7)], ["4,000 × A DAY", W(40), W(45)], ["0 WORDS", W(61), W(64), true], ["GOLDEN BONE", W(113), W(118)], ["SHOW DAY", W(138), W(144)], ["40 MINUTES", W(166), W(172)],
      ["THAT NIGHT", W(193), W(200)], ["FLASHBACK", W(246), W(270)], ["NEXT MORNING", W(280), W(289)], ["1 SOCK", W(353), W(358)]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    <Bubble f={f} a={W(12)} b={W(20) - 3} txt="Bills. AGAIN." x={700} top={700} />
    <Bubble f={f} a={W(25)} b={W(29) - 3} txt="She had THREE cookies!" x={640} top={760} />
    <Bubble f={f} a={W(36)} b={W(45) - 3} txt="BALL! BALL! BALL!" x={600} top={820} />
    <Bubble f={f} a={W(47)} b={W(57) - 3} txt="My fellow citizens…" x={540} top={560} />
    <Bubble f={f} a={W(68)} b={W(71) - 3} txt="Say something!" x={540} top={860} /><Bubble f={f} a={W(73)} b={W(75) - 3} txt="Say something!!" x={540} top={860} /><Bubble f={f} a={W(79)} b={W(81) - 3} txt="SAY SOMETHING!!!" x={540} top={860} fs={66} />
    <Bubble f={f} a={W(96)} b={W(105) - 3} txt="psst… weird dog." x={400} top={480} />
    <Bubble f={f} a={W(147)} b={W(152) - 3} txt="Oh mail, oh mail…" x={600} top={560} />
    <Bubble f={f} a={W(154)} b={W(157) - 3} txt="Bob wears a WIG!" x={600} top={560} />
    <Bubble f={f} a={W(164)} b={W(172) - 3} txt="…and point 47…" x={600} top={560} />
    <Bubble f={f} a={W(249)} b={W(252) - 3} txt="He's lazy." x={560} top={660} /><Bubble f={f} a={W(254)} b={W(259) - 3} txt="She cheats at bingo." x={620} top={660} /><Bubble f={f} a={W(262)} b={W(270) - 3} txt="Boring. I wrote them." x={600} top={520} />
    <Bubble f={f} a={W(298)} b={W(306) - 3} txt={"Max is the best\nhuman in this town."} x={540} top={430} fs={56} />
    <Bubble f={f} a={W(312)} b={W(318) - 3} txt={"He shares his\nsandwich with me."} x={540} top={520} fs={54} /><Bubble f={f} a={W(321)} b={W(328) - 3} txt={"She sings to me\nwhen it storms."} x={540} top={520} fs={54} />
    <Bubble f={f} a={W(350)} b={W(353) - 3} txt="Say something!" x={420} top={250} />
    {flash(W(215), "#FFFFFF", 6, 0.35)}{flash(W(298), "#FFE08A", 8, 0.35)}
    {ok ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const DogCover: React.FC = () => <DogEp still={W(5)} />;
export { makeDog, dpose };
export type { DLook, DExpr, DP };
