import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease, LOOK } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./LikesWords";

// "In this town, every follower gets a house." — own blocky world, own characters, no third-party assets / UI.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const LIKES_T = END0 + 36;
const SHOTS: [string, number][] = [["OPEN", 0], ["GROW", 8], ["FIRST", 19], ["MANSION", 26], ["SKULL", 27], ["SKULLH", 33], ["LEE", 39], ["CLOCK", 46], ["MAYOR", 52],
  ["ME", 62], ["BOX", 72], ["RULE", 82], ["UNF", 93], ["GONE", 100], ["NEWC", 111], ["LIKES50", 123], ["TOWER", 130], ["SHADOW", 143], ["FORGET", 150],
  ["PETERS", 161], ["SKULLGONE", 167], ["CLOCKSTOP", 171], ["CLOSER", 176], ["COUNT", 184], ["NOBODY", 193], ["REACH", 198], ["CHANCE", 209],
  ["TIME", 214], ["LIKE1", 234], ["TENT", 239], ["PIZZA", 248], ["HI", 255], ["BACK", 262], ["LIGHTS", 270], ["SMALL", 280], ["CRUMBLE", 289],
  ["RUBBLE", 292], ["WROTE", 303], ["GAVE", 315], ["NEXT", 321], ["OUTRO", 332], ["LOT", 350], ["FOLLOW", 360], ["WRITE", 364], ["END", 369]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : LIKES_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };
const SHOT0 = (k: string) => SH.find((x) => x[0] === k)![1];

// ---------------------------------------------------------------- lots (side -1 = houses at z<0 facing +z; side +1 = z>0 facing -z)
const ZB = -9.0, ZF = 9.0; // lot centre lines
const LOT = { demo: -30, mansion: -20, skull: -11, clock: -2, tent: 6, peters: 15, kid: 22.6, max: 27, empty: 31, pizza: -14, hi: -4, g1: 6, g2: 16, g3: -24 };
const YARD = -5.95; // where people stand in front of side -1 houses

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const heartPath = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number) => { g.beginPath(); g.moveTo(cx, cy + 0.42 * s); g.bezierCurveTo(cx - 0.62 * s, cy, cx - 0.42 * s, cy - 0.5 * s, cx, cy - 0.22 * s); g.bezierCurveTo(cx + 0.42 * s, cy - 0.5 * s, cx + 0.62 * s, cy, cx, cy + 0.42 * s); };
const HEART = tex(128, 128, (g) => { g.fillStyle = "#FF3B6B"; heartPath(g, 64, 64, 110); g.fill(); g.lineWidth = 6; g.strokeStyle = "#FFFFFF"; g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(44, 46, 9, 0, 7); g.fill(); });
const fmt = (n: number) => n >= 10000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(Math.round(n / 100) / 10).toFixed(1)}K` : `${Math.round(n)}`;
const BUB: Record<string, THREE.Texture> = {};
// comment bubble: avatar dot, text (or skull icon), heart + count
const bubTex = (txt: string, n: number, av: string, dark = false) => { const key = txt + n + av + dark; return BUB[key] ?? (BUB[key] = tex(640, 220, (g) => {
  g.fillStyle = dark ? "#1A1B22" : "#FFFFFF"; g.strokeStyle = dark ? "#FF4D4D" : "#14141C"; g.lineWidth = 10; g.beginPath(); g.roundRect(8, 8, 624, 170, 48); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(290, 176); g.lineTo(320, 214); g.lineTo(350, 176); g.closePath(); g.fill(); g.beginPath(); g.moveTo(290, 178); g.lineTo(320, 214); g.lineTo(350, 178); g.stroke();
  g.fillStyle = dark ? "#1A1B22" : "#FFFFFF"; g.fillRect(292, 166, 56, 14);
  g.fillStyle = av; g.beginPath(); g.arc(76, 93, 40, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(76, 82, 14, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, 118, 24, 14, 0, Math.PI, 0); g.fill();
  g.fillStyle = dark ? "#FFFFFF" : "#14141C"; g.textBaseline = "middle"; g.textAlign = "left";
  if (txt === "SKULL") { const cx = 220, cy = 92; g.fillStyle = "#F1ECE0"; g.strokeStyle = "#14141C"; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy - 8, 46, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(cx + 28, cy + 44); g.lineTo(cx - 28, cy + 44); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#14141C"; g.beginPath(); g.ellipse(cx - 18, cy - 4, 13, 15, 0, 0, 7); g.ellipse(cx + 18, cy - 4, 13, 15, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx, cy + 10); g.lineTo(cx - 6, cy + 22); g.lineTo(cx + 6, cy + 22); g.fill();
    for (let k = -1; k <= 1; k++) g.fillRect(cx + k * 12 - 1.5, cy + 30, 3, 14); }
  else { let fs = 62; g.font = `700 ${fs}px ${FONT}`; while (g.measureText(txt).width > 330 && fs > 30) { fs -= 2; g.font = `700 ${fs}px ${FONT}`; } g.fillText(txt, 132, 95); }
  g.fillStyle = "#FF3B6B"; heartPath(g, 500, 98, 64); g.fill(); g.font = `700 54px ${FONT}`; g.fillStyle = dark ? "#FFFFFF" : "#14141C"; g.fillText(fmt(n), 540, 96);
})); };
const SIGNC: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGNC[t + bg + fg + w + h + fs] ?? (SIGNC[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const doorTex = tex(256, 320, (g) => { g.fillStyle = "#C8A06A"; g.fillRect(0, 0, 256, 320); g.strokeStyle = "#1E1A22"; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(58, 312); g.lineTo(62, 70); g.quadraticCurveTo(128, 18, 196, 72); g.lineTo(194, 312); g.stroke(); g.beginPath(); g.arc(166, 196, 9, 0, 7); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(96, 110); g.lineTo(160, 110); g.lineTo(160, 150); g.lineTo(96, 150); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(128, 110); g.lineTo(128, 150); g.stroke(); });
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };

// ---------------------------------------------------------------- houses
type House = { g: THREE.Group; win: THREE.MeshStandardMaterial; bub: THREE.Sprite; bubY: number; txt: string; av: string; n: number; x: number; side: number };
const winMat = () => new THREE.MeshStandardMaterial({ color: "#9EDCFF", emissive: "#FFC76B", emissiveIntensity: 0, roughness: 0.25 });
const mkHouse = (R: THREE.Group, x: number, side: number, build: (g: THREE.Group, win: THREE.MeshStandardMaterial) => number, txt: string, av: string, n: number): House => {
  const g = new THREE.Group(); g.position.set(x, 0, side < 0 ? ZB : ZF); g.rotation.y = side > 0 ? Math.PI : 0; R.add(g); const win = winMat(); const h = build(g, win);
  const bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubTex(txt, n, av), transparent: true, depthWrite: false, fog: false })); const bubY = h + 1.6; bub.scale.set(3.6, 1.24, 1); bub.position.set(x, bubY, side < 0 ? ZB + 2.5 : ZF - 2.5); R.add(bub);
  return { g, win, bub, bubY, txt, av, n, x, side };
};
// plain house front faces +z in local space; returns height
const plainHouse = (w: number, h: number, col: string, roofC: string) => (g: THREE.Group, win: THREE.MeshStandardMaterial) => { const d = 5;
  box(g, w, h, d, 0, h / 2, 0, col); const roof = new THREE.Mesh(prism(w + 0.7, 1.8, d + 0.7), M(roofC)); roof.position.set(0, h, 0); roof.castShadow = true; g.add(roof);
  box(g, 1.1, 2.0, 0.12, -w * 0.22, 1.0, d / 2 + 0.03, "#7A4A2C"); box(g, 0.14, 0.14, 0.1, -w * 0.22 + 0.35, 1.0, d / 2 + 0.11, "#FFD166", false);
  const ws: [number, number][] = [[w * 0.22, 1.5]]; if (h > 4.6) ws.push([w * 0.22, 3.4], [-w * 0.22, 3.4]);
  ws.forEach(([wx, wy]) => { box(g, 1.2, 1.0, 0.1, wx, wy, d / 2 + 0.03, "#FFFFFF", false); box(g, 1.0, 0.8, 0.12, wx, wy, d / 2 + 0.05, win, false); box(g, 0.06, 0.8, 0.14, wx, wy, d / 2 + 0.06, "#FFFFFF", false); });
  return h + 1.8; };

type Sets = { root: THREE.Group; H: Record<string, House>; tower: THREE.Group; seg: THREE.Mesh[]; towerBub: THREE.Sprite; shade: THREE.Mesh; hearts: THREE.Sprite[]; fx: THREE.Sprite[]; clockH: THREE.Group[]; tentHouse: THREE.Group; tent: THREE.Group;
  kidBox: THREE.Group; lotSign: THREE.Group; townSign: THREE.Mesh; mats: THREE.Group[]; rubble: THREE.Mesh[]; lamps: THREE.MeshStandardMaterial[] };
const buildSets = (): Sets => {
  const R = new THREE.Group(); const H: Record<string, House> = {};
  H.demo = mkHouse(R, LOT.demo, -1, plainHouse(5.6, 3.6, "#7DD3FC", "#3D5A80"), "nice!", "#34D399", 40);
  // mansion
  H.mansion = mkHouse(R, LOT.mansion, -1, (g, win) => { const gold = new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.7, roughness: 0.25, emissive: "#5A3A00", emissiveIntensity: 0.3 });
    box(g, 8.2, 6.4, 5.2, 0, 3.2, -0.4, "#F8F4EA"); [-1, 1].forEach((s) => box(g, 2.2, 4.4, 4.6, s * 5.0, 2.2, -0.6, "#EFE8D8"));
    const roof = new THREE.Mesh(prism(9.0, 2.2, 6.0), M("#2E3550")); roof.position.set(0, 6.4, -0.4); roof.castShadow = true; g.add(roof); box(g, 8.6, 0.3, 5.6, 0, 6.45, -0.4, gold);
    for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 12), M("#FFFFFF", 0.4)); c.position.set(k * 1.15, 2.3, 2.6); c.castShadow = true; g.add(c); }
    box(g, 8.4, 0.5, 1.4, 0, 4.85, 2.5, "#FFFFFF"); box(g, 8.4, 0.12, 1.5, 0, 5.15, 2.5, gold);
    box(g, 1.8, 2.8, 0.14, 0, 1.4, 2.25, "#7A2E1C"); box(g, 0.14, 0.14, 0.12, 0.6, 1.4, 2.34, gold, false);
    [[-2.6, 1.6], [2.6, 1.6], [-2.6, 4.0], [0, 4.0], [2.6, 4.0]].forEach(([x, y]) => { box(g, 1.3, 1.5, 0.1, x, y, 2.23, "#FFFFFF", false); box(g, 1.1, 1.3, 0.12, x, y, 2.25, win, false); });
    [-1, 1].forEach((s) => { box(g, 1.2, 1.2, 0.1, s * 5.0, 2.2, 1.73, "#FFFFFF", false); box(g, 1.0, 1.0, 0.12, s * 5.0, 2.2, 1.75, win, false); });
    box(g, 4.2, 0.25, 1.6, 0, 0.12, 3.6, "#E8E1D6"); box(g, 3.4, 0.25, 1.2, 0, 0.37, 3.3, "#E8E1D6");
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 8, 20), gold); st.position.set(0, 7.6, 1.6); g.add(st); return 8.8; }, "First!", "#FF8A5B", 12000);
  // skull house
  H.skull = mkHouse(R, LOT.skull, -1, (g, win) => { const bone = M("#EFE8D6", 0.5); const sk = new THREE.Mesh(new THREE.IcosahedronGeometry(3.0, 3), bone); sk.scale.set(1, 0.92, 0.9); sk.position.set(0, 3.6, 0); sk.castShadow = true; sk.receiveShadow = true; g.add(sk);
    box(g, 3.6, 1.6, 3.4, 0, 1.0, 0.6, bone); for (let k = -2; k <= 2; k++) box(g, 0.5, 0.8, 0.2, k * 0.66, 1.25, 2.33, "#FFFFFF");
    [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), win); e.position.set(s * 1.05, 3.9, 2.62); e.scale.set(1, 1.15, 1); g.add(e); const r = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.12, 8, 24), M("#2A2228", 0.6)); r.position.set(s * 1.05, 3.9, 2.6); r.scale.set(1, 1.15, 1); g.add(r); });
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 3), M("#2A2228")); n.position.set(0, 2.85, 2.6); n.rotation.set(Math.PI / 2, 0, Math.PI); g.add(n);
    box(g, 0.9, 1.3, 0.1, 0, 0.65, 2.31, "#2A2228"); return 7.0; }, "SKULL", "#2A2228", 8400);
  // clock house
  const clockH: THREE.Group[] = [];
  H.clock = mkHouse(R, LOT.clock, -1, (g, win) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, 6.2, 24), M("#C9A3E8", 0.6)); c.position.y = 3.1; c.castShadow = true; c.receiveShadow = true; g.add(c);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 2.6, 24), M("#5C3D8C")); roof.position.y = 7.5; roof.castShadow = true; g.add(roof);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.2, 32), M("#FFF8E6", 0.4)); face.rotation.x = Math.PI / 2; face.position.set(0, 4.5, 2.62); g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.14, 8, 32), new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.7, roughness: 0.3 })); rim.position.set(0, 4.5, 2.7); g.add(rim);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; box(g, 0.12, k % 3 === 0 ? 0.36 : 0.2, 0.06, Math.sin(a) * 1.45, 4.5 + Math.cos(a) * 1.45, 2.74, "#2A2228", false).rotation.z = -a; }
    [[1.1, 0.13], [1.5, 0.08]].forEach(([len, wd]) => { const hg = new THREE.Group(); hg.position.set(0, 4.5, 2.78); g.add(hg); box(hg, wd, len, 0.05, 0, len / 2, 0, "#2A2228", false); clockH.push(hg); });
    box(g, 1.1, 2.0, 0.14, 0, 1.0, 2.62, "#7A4A2C"); [-1, 1].forEach((s) => { box(g, 0.9, 0.9, 0.12, s * 1.6, 1.6, 2.1, win, false); }); return 8.8; }, "Who's watching in 2026?", "#F472B6", 5100);
  // mayor: tent (later a house)
  const tent = new THREE.Group(); const tentHouse = new THREE.Group();
  H.tent = mkHouse(R, LOT.tent, -1, (g, win) => { g.add(tent); g.add(tentHouse);
    const tc = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.6, 4, 1, true), new THREE.MeshStandardMaterial({ color: "#E0703A", roughness: 0.8, side: THREE.DoubleSide })); tc.rotation.y = Math.PI / 4; tc.position.set(0, 1.3, 0.4); tc.castShadow = true; tent.add(tc);
    box(tent, 1.0, 1.4, 0.05, 0, 0.7, 1.75, "#3A2A20"); box(tent, 0.06, 0.06, 4.2, 0, 2.62, 0.4, "#6E4A2F");
    plainHouse(6.4, 5.2, "#F5F1E6", "#B23A48")(tentHouse, win); box(tentHouse, 2.4, 0.5, 0.1, 0, 4.4, 2.56, "#2E3550"); plane(tentHouse, 2.2, 0.4, 0, 4.4, 2.62, new THREE.MeshBasicMaterial({ map: signTex("MAYOR", "#2E3550", "#FFD166", 256, 64, 46) }));
    return 2.9; }, "(no comment)", "#2E3550", 0);
  H.peters = mkHouse(R, LOT.peters, -1, plainHouse(6.4, 5.0, "#FFD166", "#B23A48"), "best video ever!!", "#FBBF24", 2200);
  H.max = mkHouse(R, LOT.max, -1, (g) => { const card = M("#C8A06A", 0.85); box(g, 1.9, 1.6, 1.7, 0, 0.8, 1.6, card); box(g, 1.92, 0.12, 0.3, 0, 1.0, 1.6, "#D8B582");
    const fl = box(g, 1.9, 0.04, 0.8, 0, 1.75, 0.55, card); fl.rotation.x = 0.6; const fr = box(g, 1.9, 0.04, 0.8, 0, 1.75, 2.65, card); fr.rotation.x = -0.6;
    plane(g, 0.9, 1.15, 0.2, 0.62, 2.46, new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.9 })); return 1.1; }, "cool video", "#2F80ED", 3);
  H.pizza = mkHouse(R, LOT.pizza, 1, (g, win) => { const h = plainHouse(6.0, 4.4, "#FF8A5B", "#5C4B51")(g, win); const sl = new THREE.Shape(); sl.moveTo(-1.4, 0); sl.lineTo(1.4, 0); sl.lineTo(0, 2.4); sl.closePath();
    const p = new THREE.Mesh(new THREE.ExtrudeGeometry(sl, { depth: 0.25, bevelEnabled: false }), M("#F7C85A")); p.rotation.z = Math.PI; p.position.set(0, 9.0, 2.0); g.add(p);
    const cr = box(g, 2.9, 0.35, 0.3, 0, 9.0, 2.12, "#C98A3E"); void cr; [[-0.5, 8.4], [0.4, 8.0], [0, 7.4]].forEach(([x, y]) => { const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 14), M("#D8402E")); pe.rotation.x = Math.PI / 2; pe.position.set(x, y, 2.3); g.add(pe); });
    box(g, 0.2, 2.6, 0.2, 0, 7.4, 1.9, "#6E4A2F"); return h + 2.6; }, "this needs pizza", "#FB923C", 1900);
  H.hi = mkHouse(R, LOT.hi, 1, (g, win) => { const h = plainHouse(5.6, 3.8, "#A78BFA", "#2A9D8F")(g, win); plane(g, 2.4, 1.2, 0, h + 0.7, 1.0, new THREE.MeshBasicMaterial({ map: signTex("HI", "#FFFFFF", "#2A9D8F", 256, 128, 110), transparent: true })); return h + 1.0; }, "hi", "#A78BFA", 980);
  H.g1 = mkHouse(R, LOT.g1, 1, plainHouse(6.2, 4.8, "#34D399", "#3D5A80"), "W", "#60A5FA", 3300);
  H.g2 = mkHouse(R, LOT.g2, 1, plainHouse(5.8, 3.8, "#F472B6", "#5C4B51"), "lol", "#4FA3A5", 640);
  H.g3 = mkHouse(R, LOT.g3, 1, plainHouse(7.0, 5.6, "#6EC1E4", "#B23A48"), "who's here from fyp", "#E58FB0", 4100);
  // doormats where houses vanish
  const mats: THREE.Group[] = []; ["peters", "skull", "demo"].forEach((n) => { const g = new THREE.Group(); g.position.set(LOT[n as keyof typeof LOT], 0, -6.6); g.visible = false; R.add(g); box(g, 1.4, 0.04, 0.8, 0, 0.02, 0, "#8A5D35", false); box(g, 1.2, 0.05, 0.6, 0, 0.03, 0, "#B23A48", false); mats.push(g); });
  // kid box (appears at the end) + empty lot sign
  const kidBox = new THREE.Group(); kidBox.position.set(LOT.kid, 0, ZB + 1.6); kidBox.visible = false; R.add(kidBox); { const card = M("#BF9660", 0.85); box(kidBox, 2.1, 1.8, 1.9, 0, 0.9, 0, card); box(kidBox, 2.12, 0.12, 0.3, 0, 1.1, 0, "#D8B582"); plane(kidBox, 0.95, 1.2, -0.3, 0.66, 0.96, new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.9 })); }
  const lotSign = new THREE.Group(); lotSign.position.set(LOT.empty, 0, -7.0); R.add(lotSign); box(lotSign, 0.14, 1.6, 0.14, 0, 0.8, 0, "#6E4A2F"); box(lotSign, 1.7, 1.0, 0.1, 0, 1.75, 0, "#FFFFFF");
  plane(lotSign, 1.6, 0.9, 0, 1.75, 0.06, new THREE.MeshBasicMaterial({ map: signTex("YOURS?", "#D4FF3A", "#14141C", 512, 280, 120) }));
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; box(R, 0.06, 0.4, 0.06, LOT.empty + Math.cos(a) * 1.8, 0.2, -8.2 + Math.sin(a) * 1.4, "#E8E1D6"); }
  // town sign at the street entrance (faces +x side so cam from x>40 sees it)
  const townSign = plane(R, 3.2, 1.6, 38.5, 2.4, -4.6, new THREE.MeshBasicMaterial({ map: signTex("FOLLOWERS\n12,480", "#2E6B3A", "#FFFFFF", 512, 256, 78) }), Math.PI / 2 - 0.5);
  box(R, 0.2, 1.6, 0.2, 38.5, 0.8, -4.6, "#3A3F4B");
  // the tower (behind the side -1 row, middle of town)
  const tower = new THREE.Group(); tower.position.set(4, 0, -24); R.add(tower); const seg: THREE.Mesh[] = [];
  const obs = new THREE.MeshStandardMaterial({ color: "#050508", roughness: 0.55, metalness: 0.1, envMapIntensity: 0.2 }); const crack = new THREE.MeshBasicMaterial({ color: "#FF3B3B" });
  for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(6 - k * 0.25, 4, 6 - k * 0.25), obs); s.position.y = 2 + k * 4; s.castShadow = true; tower.add(s); seg.push(s);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.02), crack); c.position.set((random(`ck${k}`) - 0.5) * 3, 0, (6 - k * 0.25) / 2 + 0.02); c.rotation.z = (random(`cr${k}`) - 0.5); s.add(c); }
  const towerBub = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubTex("This town is boring.", 50000, "#555A66", true), transparent: true, depthWrite: false, fog: false })); towerBub.scale.set(11, 3.8, 1); R.add(towerBub);
  const rubble: THREE.Mesh[] = []; for (let k = 0; k < 26; k++) { const s = 0.5 + random(`rb${k}`) * 0.8; const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.7, s), obs); m.visible = false; m.castShadow = true; R.add(m); rubble.push(m); }
  // shadow on the ground: dark translucent plane, its right edge moves along x
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 60), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.85, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.set(0, 0.235, -10); shade.renderOrder = 2; shade.visible = false; R.add(shade);
  // street lamps (own, so we control them)
  const lamps: THREE.MeshStandardMaterial[] = []; [-35, -15.5, 10.5, 35].forEach((x, i) => { const lm = new THREE.MeshStandardMaterial({ color: "#FFF2B3", emissive: "#FFC76B", emissiveIntensity: 0 }); lamps.push(lm); box(R, 0.16, 3.8, 0.16, x, 1.9, i % 2 ? -5.35 : 5.35, "#3A3F4B"); box(R, 0.5, 0.3, 0.5, x, 3.85, i % 2 ? -5.35 : 5.35, lm, false); });
  const hearts: THREE.Sprite[] = []; for (let k = 0; k < 60; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HEART, transparent: true, depthWrite: false, fog: false })); s.visible = false; R.add(s); hearts.push(s); }
  const fx: THREE.Sprite[] = []; for (let k = 0; k < 40; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; R.add(s); fx.push(s); }
  return { root: R, H, tower, seg, towerBub, shade, hearts, fx, clockH, tentHouse, tent, kidBox, lotSign, townSign, mats, rubble, lamps };
};

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  first: { skin: "#C68F65", hair: "#1E1410", shirt: "#FFC93C", pants: "#2D3142", shoe: "#FFFFFF", style: "short", pat: "stripe", cap: "#E63946", iris: "#3A2A1A" },
  skull: { skin: "#E2B48F", hair: "#1A1A1E", shirt: "#2A2A30", pants: "#1D1D24", style: "messy", pat: "hoodie", iris: "#5A3214" },
  lee: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#F472B6", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short" },
  peters: { skin: "#F2C9A0", hair: "#6B3E26", shirt: "#F4F4F4", pants: "#475569", style: "short", pat: "plain" },
  pizza: { skin: "#8D5A3B", hair: "#151515", shirt: "#FB923C", pants: "#3A3A55", style: "spiky", pat: "plain", iris: "#3A2A1A" },
  hi: { skin: "#F6D2B5", hair: "#E0B341", shirt: "#A78BFA", pants: "#2D3142", style: "messy", pat: "stripe" },
  kid: { skin: "#E8C4A4", hair: "#4A4A55", shirt: "#8A8F98", pants: "#3A3A44", style: "messy", pat: "hoodie", iris: "#5A6B7A" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 16;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`lnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string; night?: boolean };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 60, fogF: 230, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const NIGHT: Env = { top: "#070B1E", hor: "#1E2A52", sun: 0.35, sunC: "#9DB4FF", hemi: 0.35, hemiC: "#7F93D9", fogN: 30, fogF: 120, sd: [-10, 20, 14], exp: 0.95, filt: "saturate(1.1) contrast(1.12)", night: true };
const GRAY: Env = { top: "#3C4050", hor: "#8C93A0", sun: 0.9, sunC: "#C8CCD8", hemi: 0.7, hemiC: "#B8BECC", fogN: 40, fogF: 160, sd: [-12, 22, -6], exp: 0.98, filt: "saturate(0.55) contrast(1.08) brightness(0.92)" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number };
type Ctx = { R: Record<string, Rig>; X: Sets; f: number; hi: { i: number }; fxi: { i: number } };
const walkY = (x: number, z: number) => (Math.abs(z) > 3.0 && Math.abs(z) < 5.5 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); };
const heart = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.hearts[c.hi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
// heart flying along an arc from a to b, progress q (0..1)
const flyHeart = (c: Ctx, a: THREE.Vector3, b: THREE.Vector3, q: number, s = 0.6) => { if (q <= 0 || q >= 1) return; const p = a.clone().lerp(b, q); p.y += Math.sin(q * Math.PI) * 2.2; heart(c, p, s * (0.7 + 0.3 * Math.sin(q * Math.PI)), 1); };
const bubPos = (h: House) => V3(h.x, h.bubY, h.side < 0 ? ZB + 2.5 : ZF - 2.5);
const setBub = (h: House, n: number, o = 1, sc = 1) => { const m = h.bub.material as THREE.SpriteMaterial; const t = bubTex(h.txt, Math.round(n), h.av); if (m.map !== t) { m.map = t; m.needsUpdate = true; } m.opacity = o; h.bub.visible = o > 0.01; h.bub.scale.set(3.6 * sc, 1.24 * sc, 1); };
const front = (x: number, d: number, y = 2.0, ly = 1.9) => C(x, y, YARD + d, x, ly, YARD); // camera in front of a side -1 yard

// ---------------------------------------------------------------- staging
type St = { cam: Cam; env: Env; shadeX: number | null; lights: number; lamp: number; tower: number; crumble: number };
const stage = (c: Ctx): St => {
  const { R, X, f } = c; const { k, u, t } = shotAt(f); const H = X.H; let env = DAY; let cam = C(0, 3, 5, 0, 2, -6); let shadeX: number | null = null, lights = 0, lamp = 0, tower = 0, crumble = 0;
  const max = R.max; const night = ["UNF", "NEWC"].includes(k); if (night) { env = NIGHT; lights = 1; lamp = 1; }
  const towerUp = f >= SHOT0("TOWER"), afterFall = f >= SHOT0("CRUMBLE") + 24;
  // house state by time
  const gone = (n: string, a: string) => f >= SHOT0(a) + (n === "skull" ? 10 : 14);
  const peterGone = gone("peters", "PETERS") && f < SHOT0("LIGHTS"), skullGone = gone("skull", "SKULLGONE") && f < SHOT0("LIGHTS"), demoGone = f >= SHOT0("GONE") && f < SHOT0("LIGHTS");
  H.peters.g.visible = !peterGone; H.skull.g.visible = !skullGone; H.demo.g.visible = !demoGone; X.mats[0].visible = peterGone; X.mats[1].visible = skullGone; X.mats[2].visible = demoGone;
  const tentDone = f >= W(242); X.tent.visible = !tentDone; X.tentHouse.visible = tentDone; H.tent.bubY = tentDone ? 8.6 : 3.9; H.tent.bub.position.y = H.tent.bubY;
  X.kidBox.visible = f >= SHOT0("NEXT"); X.lotSign.visible = true;
  // bubbles: counts per phase
  const base: Record<string, number> = { demo: 40, mansion: 12000, skull: 8400, clock: 5100, tent: 0, peters: 2200, max: 3, pizza: 1900, hi: 980, g1: 3300, g2: 640, g3: 4100 };
  const regrow = sm(SHOT0("BACK"), SHOT0("SMALL"), f); const inDark = f >= SHOT0("SHADOW") && f < SHOT0("LIGHTS");
  Object.entries(H).forEach(([n, h]) => { let v = base[n]; if (n === "demo") v = k === "GROW" ? lerp(40, 9800, ease(u)) : f > SHOT0("GROW") ? 9800 : 40;
    if (n === "tent") v = tentDone ? lerp(1, 1200, sm(W(242), W(242) + 40, f)) : 0; if (n === "pizza" && f >= W(254)) v = 1900 + 400 * sm(W(254), W(254) + 20, f); if (n === "hi" && f >= W(261)) v = 980 + 300 * sm(W(261), W(261) + 20, f);
    if (n !== "max" && n !== "tent") v *= 1 + 1.6 * regrow; setBub(h, v, inDark ? 0.35 : 1); h.win.emissiveIntensity = lights; });
  // demo house grows with its likes
  { const g = H.demo.g; const s = k === "GROW" ? lerp(0.55, 1.35, ease(sm(0.1, 0.9, u))) : f > SHOT0("GROW") ? 1.35 : 0.55; g.scale.setScalar(s); H.demo.bubY = 5.4 * s + 1.6; H.demo.bub.position.y = H.demo.bubY; }
  // after the likes return: houses grow a bit
  ["mansion", "skull", "clock", "peters", "pizza", "hi", "g1", "g2", "g3"].forEach((n) => { const h = H[n]; const s = 1 + 0.18 * regrow; h.g.scale.setScalar(s); h.bub.position.y = h.bubY * s + 0.2 * regrow; });
  // clock hands (stop in CLOCKSTOP)
  const stopF = SHOT0("CLOCKSTOP") + 12, ct = f < stopF || f >= SHOT0("LIGHTS") ? f : stopF; X.clockH[0].rotation.z = -ct * 0.01; X.clockH[1].rotation.z = -ct * 0.12;
  // tower
  if (towerUp && !afterFall) tower = k === "TOWER" ? ease(sm(0.05, 0.85, u)) : 1; if (f >= SHOT0("SMALL")) crumble = sm(SHOT0("CRUMBLE"), SHOT0("CRUMBLE") + 24, f);
  const CLOSE = ["FIRST", "SKULL", "LEE", "MAYOR", "ME", "BOX", "NEWC", "LIKES50", "FORGET", "REACH", "CHANCE", "TIME", "WROTE", "GAVE", "NEXT", "LOT", "FOLLOW", "WRITE", "PIZZA", "HI", "CLOCKSTOP", "RUBBLE", "TOWER"];
  if (CLOSE.includes(k)) Object.values(H).forEach((h) => (h.bub.visible = false));
  // ---------------- shots
  if (k === "OPEN") { cam = CL(C(-30, 15, 6, -6, 3.5, -7), C(-24, 11, 4.8, -6, 3.2, -7), ease(u)); cam.fov = 52;
    ["mansion", "skull", "clock", "g3", "pizza", "hi"].forEach((n, q) => { const ph = ((f * 0.03 + q * 0.21) % 1); heart(c, bubPos(H[n]).add(V3(1.2, 0.6 + ph * 1.6, 0.4)), 0.7, 1 - ph); });
    NP(0, 8).forEach((n, q) => show(R[n], { x: -26 + q * 3.1, z: q % 2 ? -4.2 : 4.0, ry: q % 2 ? 0.3 : Math.PI - 0.3, ph: f * 0.3 + q, A: 0.4, arm: 0.6 })); }
  else if (k === "GROW") { const h = H.demo; cam = CL(C(LOT.demo + 1.6, 2.4, 5.0, LOT.demo, 3.4, -9), C(LOT.demo + 1.4, 2.6, 5.2, LOT.demo, 4.2, -9), ease(u)); cam.fov = 60;
    if (u > 0.15) for (let q = 0; q < 6; q++) { const ph = ((f * 0.05 + q * 0.17) % 1); heart(c, bubPos(h).add(V3(-1.5 + q * 0.6, -0.3 + ph * 1.4, 0.4)), 0.55, 1 - ph); }
    show(R.n3, { x: LOT.demo - 1.8, z: -4.3, ry: 0.3, expr: "shocked" }); show(R.n4, { x: LOT.demo + 2.0, z: -4.1, ry: -0.4, expr: "grin" }); }
  else if (k === "FIRST") { show(R.first, { x: LOT.mansion + 0.3, z: YARD + 0.8, ry: 0.15, expr: "grin", shR: [-2.7, 0.2] }); cam = CL(C(LOT.mansion + 1.0, 2.2, -0.9, LOT.mansion + 0.2, 1.95, YARD + 0.6), C(LOT.mansion + 0.9, 2.2, -1.3, LOT.mansion + 0.2, 1.95, YARD + 0.6), ease(u)); cam.fov = 44; }
  else if (k === "MANSION") { show(R.first, { x: LOT.mansion + 0.3, z: YARD + 0.8, ry: 0.15, expr: "happy", shR: [-2.7, 0.2] }); cam = CL(C(LOT.mansion, 0.9, 4.6, LOT.mansion, 5.2, -9), C(LOT.mansion, 1.1, 5.0, LOT.mansion, 5.4, -9), ease(u)); cam.fov = 58; }
  else if (k === "SKULL" || k === "SKULLH") { show(R.skull, { x: LOT.skull - 1.2, z: YARD + 0.6, ry: 0.25, expr: k === "SKULL" ? "grin" : "happy", shR: k === "SKULLH" ? [-2.6 + 0.3 * Math.sin(f * 0.5), 0.3] : undefined });
    cam = k === "SKULL" ? CL(C(LOT.skull - 0.3, 2.2, -1.1, LOT.skull - 1.2, 1.95, YARD + 0.4), C(LOT.skull - 0.4, 2.2, -1.5, LOT.skull - 1.2, 1.95, YARD + 0.4), ease(u)) : CL(C(LOT.skull + 1.5, 1.6, 4.2, LOT.skull, 4.1, -9), C(LOT.skull + 1.0, 1.7, 3.6, LOT.skull, 4.2, -9), ease(u));
    if (k === "SKULLH") cam.fov = 54; }
  else if (k === "LEE" || k === "CLOCK") { show(R.lee, { x: LOT.clock + 1.3, z: YARD + 0.7, ry: -0.3, expr: k === "LEE" ? "happy" : "grin" });
    cam = k === "LEE" ? CL(C(LOT.clock + 0.5, 2.15, -1.2, LOT.clock + 1.3, 1.95, YARD + 0.5), C(LOT.clock + 0.55, 2.15, -1.6, LOT.clock + 1.3, 1.95, YARD + 0.5), ease(u)) : CL(C(LOT.clock - 1.5, 1.3, 3.4, LOT.clock, 5.0, -9), C(LOT.clock - 1.0, 1.4, 3.9, LOT.clock, 5.2, -9), ease(u));
    if (k === "CLOCK") cam.fov = 56; }
  else if (k === "MAYOR") { show(R.mayor, { x: LOT.tent + 0.1, y: 0, z: -7.2, ry: 0, sit: true, expr: "tired", shR: [-0.3, 0.1], shL: [-0.3, -0.1] }); cam = CL(C(LOT.tent + 0.5, 1.9, -2.3, LOT.tent, 1.7, -7.6), C(LOT.tent + 0.4, 1.8, -2.9, LOT.tent, 1.7, -7.6), ease(u)); cam.fov = 48; }
  else if (k === "ME" || k === "BOX") { if (k === "ME") show(max, { x: LOT.max - 1.6, z: YARD + 0.5, ry: 0.35, expr: "grin" });
    cam = k === "ME" ? CL(C(LOT.max - 0.8, 2.2, -1.1, LOT.max - 1.5, 1.95, YARD + 0.4), C(LOT.max - 0.85, 2.2, -1.5, LOT.max - 1.5, 1.95, YARD + 0.4), ease(u)) : CL(C(LOT.max + 0.4, 1.7, -1.4, LOT.max - 0.7, 1.2, -7.0), C(LOT.max + 0.3, 1.7, -1.9, LOT.max - 0.7, 1.2, -7.0), ease(u)); cam.fov = k === "BOX" ? 50 : 44; }
  else if (k === "RULE") { env = { ...DAY, top: "#4A5FA8", hor: "#F2B48C", sun: 1.6, sunC: "#FFC9A0", sd: [-30, 10, 8] }; cam = CL(C(-36, 7, 3.5, -10, 2.5, -6), C(-36, 6, 2.8, -12, 2.4, -6), ease(u)); cam.fov = 50; lamp = 1;
    NP(0, 6).forEach((n, q) => show(R[n], { x: -30 + q * 4, z: -4.2, ry: 0, expr: "worried" })); }
  else if (k === "UNF") { const off = f >= W(97); H.g3.win.emissiveIntensity = off ? 0 : 1; cam = CL(C(LOT.g3 - 0.5, 2.2, -4.6, LOT.g3, 4.4, ZF), C(LOT.g3 - 0.4, 2.1, -4.0, LOT.g3, 4.4, ZF), ease(u)); cam.fov = 60;
    setBub(H.g3, base.g3, off ? 0.25 : 1); }
  else if (k === "GONE") { show(R.n5, { x: LOT.demo - 2.2, z: -4.2, ry: 0.5, expr: "shocked" }); show(R.n6, { x: LOT.demo + 2.4, z: -4.1, ry: -0.5, expr: "worried" });
    cam = CL(C(LOT.demo, 3.6, 4.8, LOT.demo, 0.9, -8), C(LOT.demo, 3.4, 4.4, LOT.demo, 0.9, -8), ease(u)); cam.fov = 54; X.mats[2].visible = true; H.demo.g.visible = false; H.demo.bub.visible = false; }
  else if (k === "NEWC") { const a = sm(0.15, 0.4, u); X.towerBub.position.set(4, 9 + 0.3 * Math.sin(f * 0.1), -14); X.towerBub.visible = a > 0; (X.towerBub.material as THREE.SpriteMaterial).opacity = a; X.towerBub.scale.set(7.4, 2.55, 1);
    (X.towerBub.material as THREE.SpriteMaterial).map = bubTex("This town is boring.", Math.round(lerp(1, 40, sm(0.4, 1, u))), "#555A66", true); cam = CL(C(4, 4.5, 2.5, 4, 8.6, -14), C(4, 4.6, 1.5, 4, 8.8, -14), ease(u)); cam.fov = 50; }
  else if (k === "LIKES50") { X.towerBub.position.set(4, 9, -14); X.towerBub.visible = true; (X.towerBub.material as THREE.SpriteMaterial).opacity = 1; X.towerBub.scale.set(7.4, 2.55, 1);
    (X.towerBub.material as THREE.SpriteMaterial).map = bubTex("This town is boring.", Math.round(lerp(40, 50000, ease(sm(0.05, 0.85, u)))), "#555A66", true);
    for (let q = 0; q < 14; q++) { const ph = ((f * 0.06 + q * 0.11) % 1); heart(c, V3(0.5 + (q % 7) * 1.1, 8 + ph * 3, -13.5), 0.6, 1 - ph); }
    NP(0, 6).forEach((n, q) => show(R[n], { x: 0.5 + q * 1.4, z: -2.6 - (q % 2) * 0.8, ry: Math.PI, expr: "shocked" })); cam = CL(C(4, 2.0, 5.0, 4, 6.0, -14), C(4, 2.0, 4.6, 4, 6.3, -14), ease(u)); cam.fov = 58; }
  else if (k === "TOWER") { cam = CL(C(8, 1.0, 5.2, 4, 12, -24), C(7, 0.9, 5.0, 4, 18, -24), ease(u)); cam.fov = 62; X.towerBub.visible = true; X.towerBub.position.set(4, 44 * tower + 3, -21); X.towerBub.scale.set(11, 3.8, 1); (X.towerBub.material as THREE.SpriteMaterial).map = bubTex("This town is boring.", 50000, "#555A66", true); (X.towerBub.material as THREE.SpriteMaterial).opacity = sm(0.6, 0.9, u);
    NP(0, 5).forEach((n, q) => show(R[n], { x: 1 + q * 1.6, z: 0.5 - (q % 2) * 0.7, ry: Math.PI, expr: "shocked", lean: -0.15 })); for (let q = 0; q < 10; q++) if (u < 0.85) emit(c, V3(4 + (random(`du${q}`) - 0.5) * 8, 1 + random(`dy${q}`) * 2, -21), "#8A8F98", 2.5, 0.25); }
  else if (k === "SHADOW") { env = DAY; shadeX = lerp(-40, 40, ease(u)); cam = CL(C(-16, 9, 4.8, 6, 1, -6), C(-12, 8, 4.4, 10, 1, -6), ease(u)); cam.fov = 54; }
  else if (k === "FORGET") { env = GRAY; shadeX = 40; NP(0, 5).forEach((n, q) => show(R[n], { x: -6 + q * 1.4, z: -4.2 - (q % 2) * 0.5, ry: 0.15 * (q - 2), expr: "creepy" }));
    cam = CL(C(-3.4, 2.1, -0.3, -3.4, 1.9, -4.4), C(-3.4, 2.0, -0.9, -3.4, 1.9, -4.4), ease(u)); cam.fov = 48; }
  else if (k === "PETERS") { env = GRAY; shadeX = 40; const off = t > 6; H.peters.win.emissiveIntensity = off ? 0 : 1.2; show(R.peters, { x: LOT.peters - 1.6, z: YARD + 0.6, ry: 0.3, expr: "creepy" }); if (H.peters.g.visible) { const o = 1 - sm(10, 14, t); H.peters.g.scale.setScalar(Math.max(0.01, o)); } if (!H.peters.g.visible) R.peters.root.visible = false;
    cam = CL(C(LOT.peters, 2.8, 3.8, LOT.peters, 2.6, -8.5), C(LOT.peters, 2.7, 3.2, LOT.peters, 2.6, -8.5), ease(u)); cam.fov = 52; }
  else if (k === "SKULLGONE") { env = GRAY; shadeX = 40; if (H.skull.g.visible) H.skull.g.scale.setScalar(Math.max(0.01, 1 - sm(4, 10, t))); cam = CL(C(LOT.skull, 2.6, 3.6, LOT.skull, 2.8, -9), C(LOT.skull, 2.5, 3.0, LOT.skull, 2.8, -9), ease(u)); cam.fov = 52; }
  else if (k === "CLOCKSTOP") { env = GRAY; shadeX = 40; show(R.lee, { x: LOT.clock + 1.3, z: YARD + 0.7, ry: -0.3, expr: "worried" }); cam = CL(C(LOT.clock + 0.4, 3.2, 1.0, LOT.clock + 0.4, 3.1, -6.3), C(LOT.clock + 0.4, 3.2, 0.6, LOT.clock + 0.4, 3.1, -6.3), ease(u)); cam.fov = 52; }
  else if (k === "CLOSER") { env = DAY; shadeX = lerp(12, 20, ease(u)); cam = CL(C(LOT.max + 3, 3.2, -1.0, LOT.max - 7, 0.2, -6.5), C(LOT.max + 2.8, 3.0, -1.2, LOT.max - 7, 0.2, -6.5), ease(u)); cam.fov = 54; }
  else if (k === "COUNT") { env = GRAY; shadeX = 40; const v = Math.round(lerp(12480, 3120, ease(u)) / 10) * 10; const m = X.townSign.material as THREE.MeshBasicMaterial; const tt = signTex(`FOLLOWERS\n${v.toLocaleString("en-US")}`, "#2E6B3A", "#FFFFFF", 512, 256, 78); if (m.map !== tt) { m.map = tt; m.needsUpdate = true; }
    cam = CL(C(43.2, 2.3, 0.2, 38.5, 2.4, -4.6), C(42.8, 2.3, -0.2, 38.5, 2.4, -4.6), ease(u)); cam.fov = 46; }
  else if (k === "NOBODY") { env = DAY; shadeX = 18; show(max, { x: LOT.max - 1.4, z: YARD + 0.5, ry: -0.6, expr: "worried" }); cam = CL(C(LOT.max + 5, 3.2, 2.8, LOT.max - 2, 1.6, -6), C(LOT.max + 5.5, 3.6, 3.4, LOT.max - 2, 1.6, -6), ease(u)); cam.fov = 50; }
  else if (k === "REACH" || k === "CHANCE") { env = k === "REACH" ? DAY : GRAY; shadeX = k === "REACH" ? lerp(20, 29, ease(sm(0, 0.6, u))) : 40; const sad = k === "CHANCE";
    show(max, { x: LOT.max + (sad ? 0.2 : -1.0), z: sad ? -6.2 : YARD + 0.5, y: 0, ry: sad ? 0 : -0.5, sit: sad, expr: sad ? "tired" : "shocked", nod: sad ? 0.25 : 0 });
    cam = k === "REACH" ? CL(C(LOT.max - 0.3, 2.1, -1.4, LOT.max - 1.0, 1.95, YARD + 0.4), C(LOT.max - 0.35, 2.1, -1.8, LOT.max - 1.0, 1.95, YARD + 0.4), ease(u)) : CL(C(LOT.max + 0.5, 1.8, -1.4, LOT.max + 0.2, 1.2, -6.2), C(LOT.max + 0.45, 1.8, -1.8, LOT.max + 0.2, 1.2, -6.2), ease(u)); cam.fov = 46; }
  else if (k === "TIME") { env = GRAY; shadeX = 40; const up = f >= W(223); show(max, { x: LOT.max - 0.6, z: YARD + 0.6, ry: 0.2, expr: up ? "grin" : "worried", shR: up ? [-2.8, 0.2] : undefined });
    cam = CL(C(LOT.max + 0.1, 2.15, -1.6, LOT.max - 0.6, 2.0, YARD + 0.5), C(LOT.max + 0.05, 2.15, -1.2, LOT.max - 0.6, 2.0, YARD + 0.5), ease(u)); cam.fov = 44; }
  else if (k === "LIKE1" || k === "BACK") { env = k === "BACK" ? DAY : GRAY; shadeX = k === "BACK" ? null : 40; const from = V3(LOT.max - 0.6, 2.6, YARD + 0.6);
    const tg = ["peters", "clock", "mansion", "g1", "g2", "pizza", "hi", "g3"]; tg.forEach((n, q) => flyHeart(c, k === "BACK" ? bubPos(H[tg[(q + 3) % tg.length]]) : from, bubPos(H[n]), ((f - SHOT0(k)) * 0.03 - q * 0.08) % 1.2, 0.8));
    if (k === "LIKE1") show(max, { x: LOT.max - 0.2, z: -4.4, ry: -0.7, expr: "grin", shR: [-2.6, 0.3] });
    cam = k === "LIKE1" ? CL(C(LOT.max - 2.2, 2.5, 1.2, LOT.max - 0.6, 2.1, -5.4), C(LOT.max - 2.4, 2.6, 1.6, LOT.max - 0.8, 2.2, -5.4), ease(u)) : CL(C(-6, 6, 4.6, 0, 6, -2), C(-2, 6.5, 4.6, 2, 6, -2), ease(u)); cam.fov = 56; }
  else if (k === "TENT") { env = GRAY; shadeX = tentDone ? 2 : 40; show(R.mayor, { x: LOT.tent + 1.9, z: YARD + 0.6, ry: -0.3, expr: tentDone ? "grin" : "tired" }); flyHeart(c, V3(LOT.tent + 6, 3.5, -3), bubPos(H.tent), (f - SHOT0(k)) / Math.max(1, W(242) - SHOT0(k)), 0.9);
    if (f >= W(242) && f < W(242) + 10) for (let q = 0; q < 10; q++) emit(c, V3(LOT.tent + (random(`tp${q}`) - 0.5) * 6, 1 + random(`ty${q}`) * 5, -7), "#FFE08A", 2.2, 0.5 * (1 - (f - W(242)) / 10));
    cam = CL(C(LOT.tent, 2.5, 3.8, LOT.tent, 3.4, -9), C(LOT.tent, 2.6, 4.4, LOT.tent, 3.6, -9), ease(u)); cam.fov = 56; }
  else if (k === "PIZZA" || k === "HI") { env = DAY; const h = k === "PIZZA" ? H.pizza : H.hi, rig = k === "PIZZA" ? R.pizza : R.hi, likeW = k === "PIZZA" ? 254 : 261; show(rig, { x: h.x + 1.0, z: 6.0, ry: Math.PI + 0.3, expr: f >= W(likeW) ? "grin" : "happy", shR: f >= W(likeW) ? [-2.7, 0.2] : undefined });
    flyHeart(c, V3(h.x - 4, 3, 1), bubPos(h), (f - SHOT0(k)) / Math.max(1, W(likeW) - SHOT0(k)), 0.8); cam = CL(C(h.x + 0.8, 2.0, 0.6, h.x + 0.6, 3.0, 8), C(h.x + 0.75, 2.0, 1.0, h.x + 0.6, 3.1, 8), ease(u)); cam.fov = 58; }
  else if (k === "LIGHTS") { env = DAY; lights = 1; shadeX = lerp(40, -40, ease(u)); cam = CL(C(34, 6, 4.4, 8, 2.5, -7), C(30, 6.5, 4.6, 4, 2.6, -7), ease(u)); cam.fov = 54; }
  else if (k === "SMALL" || k === "CRUMBLE") { env = DAY; cam = CL(C(-2, 17, 5.0, 4, 4, -24), C(-1, 16.5, 4.6, 4, 3.5, -24), ease(u)); cam.fov = 54; Object.values(H).forEach((h) => (h.bub.visible = false)); const sc = k === "SMALL" ? lerp(1, 0.18, ease(u)) : 0.18; X.tower.scale.set(1, sc, 1);
    X.towerBub.visible = k === "SMALL"; X.towerBub.position.set(4, 40 * sc + 3, -21); (X.towerBub.material as THREE.SpriteMaterial).opacity = 1 - u; }
  else if (k === "RUBBLE" || k === "WROTE") { env = DAY; show(R.kid, { x: 4, y: 0, z: -18.2, ry: 0, sit: true, expr: "tired", nod: 0.2 });
    cam = k === "RUBBLE" ? CL(C(4.6, 4.6, -12.6, 4, 0.8, -18.6), C(4.5, 4.0, -13.2, 4, 0.9, -18.6), ease(u)) : CL(C(4.3, 2.0, -14.6, 4, 1.25, -18.2), C(4.3, 2.0, -14.9, 4, 1.25, -18.2), ease(u)); cam.fov = k === "RUBBLE" ? 52 : 44;
    if (k === "WROTE") { const kb = { ...H.max, txt: "This town is boring.", av: "#8A8F98" } as House; void kb; } }
  else if (k === "GAVE") { env = DAY; const got = t > 18; show(R.kid, { x: 4, y: 0, z: -18.2, ry: -0.3, sit: true, expr: got ? "happy" : "tired" }); show(max, { x: 5.6, z: -16.9, ry: -2.3, expr: "happy", shR: [-1.6, 0.2] });
    flyHeart(c, V3(5.2, 2.4, -17.0), V3(4.2, 2.6, -18.0), t / 18, 0.7); if (got) heart(c, V3(4, 3.0 + 0.1 * Math.sin(f * 0.2), -18.1), 0.55, 1); cam = CL(C(2.6, 2.2, -13.4, 4.7, 1.5, -17.7), C(2.7, 2.2, -13.8, 4.7, 1.5, -17.7), ease(u)); cam.fov = 50; }
  else if (k === "NEXT") { env = DAY; show(max, { x: LOT.max - 1.2, z: YARD + 0.4, ry: 0.1, expr: "happy" }); show(R.kid, { x: LOT.kid + 1.2, z: YARD + 0.4, ry: -0.1, expr: "grin" });
    cam = CL(C(LOT.kid + 2.4, 2.2, 0.6, LOT.kid + 2.4, 1.3, -6.6), C(LOT.kid + 2.4, 2.2, 0.2, LOT.kid + 2.4, 1.3, -6.6), ease(u)); cam.fov = 54; }
  else if (k === "OUTRO") { env = DAY; lights = 0; cam = CL(C(-24, 12, 4.8, 0, 4, -8), C(-14, 13, 4.8, 8, 4, -8), ease(u)); cam.fov = 54; NP(0, 10).forEach((n, q) => show(R[n], { x: -22 + q * 4, z: q % 2 ? -4.2 : 4.1, ry: q % 2 ? 0.3 : Math.PI - 0.3, ph: f * 0.3 + q, A: 0.4, arm: 0.6, expr: "grin" }));
    for (let q = 0; q < 10; q++) { const n = ["mansion", "skull", "clock", "g3", "pizza", "hi", "g1", "g2", "peters", "tent"][q]; const ph = ((f * 0.03 + q * 0.13) % 1); heart(c, bubPos(H[n]).add(V3(1.2, 0.6 + ph * 1.6, 0.4)), 0.7, 1 - ph); } }
  else if (k === "LOT" || k === "FOLLOW" || k === "WRITE" || k === "END") { env = DAY;
    show(max, { x: LOT.max + 1.6, z: YARD + 0.5, ry: k === "LOT" ? -1.1 : 0, expr: "grin", shL: k === "LOT" ? [-1.5, 0.2] : undefined, shR: k === "WRITE" ? [-0.4, 0.6] : k === "FOLLOW" ? [-1.6, 0.0] : undefined, lean: k === "WRITE" ? 0.12 : 0 });
    show(R.kid, { x: LOT.kid + 0.8, z: YARD + 0.2, ry: 0.4, expr: "happy" });
    if (k === "LOT") { cam = CL(C(LOT.empty - 0.9, 2.7, 1.4, LOT.empty - 1.4, 1.3, -6.8), C(LOT.empty - 1.0, 2.7, 1.0, LOT.empty - 1.4, 1.3, -6.8), ease(u)); cam.fov = 56; }
    else if (k === "END") { cam = CL(C(LOT.max + 2.2, 2.2, -2.2, LOT.max + 1.8, 2.0, YARD + 0.5), C(LOT.empty + 4, 13, 4.5, LOT.empty - 3, 1.5, -7), ease(sm(0.1, 1, u))); cam.fov = lerp(44, 52, ease(u)); }
    else { cam = CL(C(LOT.max + 1.6, 2.2, -1.4, LOT.max + 1.6, 1.95, YARD + 0.5), C(LOT.max + 1.6, 2.2, -1.1, LOT.max + 1.6, 1.95, YARD + 0.5), ease(u)); cam.fov = 44; } }
  return { cam, env, shadeX, lights, lamp, tower, crumble };
};
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => Math.abs(x) < 40);
    // remove world lamps + crates inside our town (we place our own)
    world.children.forEach((o) => { if (Math.abs(o.position.x) < 41 && ((Math.abs(Math.abs(o.position.z) - 5.3) < 0.01) || (Math.abs(o.position.z + 4.2) < 0.1 && Math.abs(o.position.x - 4.25) < 0.2))) o.visible = false; if (o.position.x > -42 && o.position.x < -25 && o.position.z < -4.4 && o.position.z > -13) o.visible = false; });
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; });
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -26; c.near = 1; c.far = 160; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, light, rim, hemi };
  }, []);
  const { root, X, R, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; });
  X.hearts.forEach((s) => (s.visible = false)); X.fx.forEach((s) => (s.visible = false)); X.towerBub.visible = false; X.shade.visible = false; X.rubble.forEach((m) => (m.visible = false));
  X.tower.scale.set(1, 1, 1); X.tower.visible = true;
  const ctx: Ctx = { R, X, f, hi: { i: 0 }, fxi: { i: 0 } };
  const st = stage(ctx); const { cam, env } = st;
  // tower growth / crumble
  { const k = shotAt(f).k; const isSmall = k === "SMALL" || k === "CRUMBLE";
    if (!isSmall) X.tower.scale.set(1, Math.max(0.001, st.tower), 1); X.tower.visible = st.tower > 0.001 || isSmall;
    if (st.crumble > 0) { X.tower.visible = st.crumble < 0.35; X.seg.forEach((s, i) => { s.position.x = (random(`cx${i}`) - 0.5) * 4 * st.crumble; s.rotation.z = (random(`cz${i}`) - 0.5) * st.crumble; });
      X.rubble.forEach((m, i) => { m.visible = true; const a = random(`ra${i}`) * Math.PI * 2, d = 1.5 + random(`rd${i}`) * 4.5, h0 = 2 + random(`rh${i}`) * 12; const q = ease(Math.min(1, st.crumble * 1.3));
        m.position.set(4 + Math.cos(a) * d * q, lerp(h0, 0.3 + random(`ry${i}`) * 0.4, q * q), -24 + 4.5 + Math.sin(a) * d * q * 0.8); m.rotation.set(random(`r1${i}`) * 3 * q, random(`r2${i}`) * 3, random(`r3${i}`) * 2 * q); }); }
    else X.seg.forEach((s) => { s.position.x = 0; s.rotation.z = 0; });
    if (f >= SH.find((x) => x[0] === "CRUMBLE")![1] + 24) { X.tower.visible = false; X.rubble.forEach((m, i) => { m.visible = true; const a = Math.PI * (1.05 + random(`ra${i}`) * 0.9), d = 1.5 + random(`rd${i}`) * 4.5; m.position.set(4 + Math.cos(a) * (1.4 + d * 0.5), 0.25 + random(`ry${i}`) * 0.3, -19.4 + Math.sin(a) * (1.4 + d * 0.5) * 0.7 - (Math.sin(a) > 0 ? 0 : 0)); m.rotation.set(random(`r1${i}`) * 3, random(`r2${i}`) * 3, random(`r3${i}`) * 2); }); } }
  if (st.shadeX !== null) { const L0 = -60; X.shade.visible = true; const wdt = Math.max(0.01, st.shadeX - L0); X.shade.scale.set(wdt, 1, 1); X.shade.position.x = L0 + wdt / 2; }
  X.lamps.forEach((m) => (m.emissiveIntensity = st.lamp ? 1.6 : 0));
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 600; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp; (scene as any).environmentIntensity = env.night ? 0.08 : 0.3;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = env.night ? 0.6 : 1.0; rim.color.set(env.night ? "#8FA8FF" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={env.night ? 0.06 : 0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["follower", "house", "house.", "likes", "comment", "bigger", "first", "twelve", "thousand", "mansion", "skull", "clock", "giant", "mayor", "tent", "max", "three", "box", "door", "time", "like", "liked", "pizza", "hi", "lights", "brighter", "kid", "one", "follow", "yours", "empty", "lot", "everyone", "liking"]);
const REDW = new Set(["never", "unfollow", "unfollows", "gone", "inside", "boring", "tower", "black", "shadow", "forget", "dropping", "nobody", "chance", "zero", "crumbled", "out", "fifty", "rubble", "dark"]);
const LOW = ["FIRST", "SKULL", "LEE", "MAYOR", "ME", "BOX", "REACH", "CHANCE", "TIME", "WROTE", "GAVE", "NEXT", "FOLLOW", "WRITE", "FORGET", "CLOCKSTOP", "LOT"];
const capTop = (k: string) => (LOW.includes(k) ? 1560 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : LIKES_T, cutN = [...CUTS, LIKES_T].find((c) => c > s) ?? LIKES_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
// big comment card (HTML) for close-ups
const Card: React.FC<{ f: number; a: number; b: number; txt: string; n: string; top?: number; dark?: boolean }> = ({ f, a, b, txt, n, top = 520, dark }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-flex", alignItems: "center", gap: 22, fontFamily: CAPF, fontSize: 60, color: dark ? "#FFFFFF" : "#14141C", background: dark ? "#1A1B22" : "#FFFFFF", border: `7px solid ${dark ? "#FF4D4D" : "#14141C"}`, padding: "16px 36px", borderRadius: 50, boxShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>
      <span>{txt}</span><svg width="58" height="54" viewBox="0 0 64 60"><path d="M32 56 C4 34 2 14 18 8 C26 5 31 11 32 15 C33 11 38 5 46 8 C62 14 60 34 32 56Z" fill="#FF3B6B" stroke="#fff" strokeWidth="3" /></svg><span>{n}</span></div></div>; };
const FollowBtn: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.5, 1, ease(sm(a, a + 8, f))) * (1 + 0.04 * Math.sin(f * 0.4));
  return <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontSize: 92, color: "#FFFFFF", background: "#FF3B6B", border: "8px solid #FFFFFF", padding: "14px 64px", borderRadius: 70, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>+ FOLLOW</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#D4FF3A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#D4FF3A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };
export const LikesEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = ["UNF", "NEWC"].includes(k); const gray = ["FORGET", "PETERS", "SKULLGONE", "CLOCKSTOP", "COUNT", "CHANCE", "TIME", "LIKE1", "TENT"].includes(k);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const filt = night ? NIGHT.filt : gray ? GRAY.filt : DAY.filt;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 600 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${night || gray ? 42 : 52}%, rgba(8,4,16,${night ? 0.6 : gray ? 0.45 : 0.22}) 100%)` }} />
    {([["1 FOLLOWER = 1 HOUSE", 4, W(8)], ["MORE LIKES = BIGGER", W(8), W(19)], ["RULE: NEVER UNFOLLOW", W(82), W(100), true], ["THAT NIGHT", W(111), W(119)], ["THE NEXT MORNING", W(100), W(108)],
      ["3 vs 50,000", W(204), W(214), true], ["TIME", W(223), W(226)], ["1 LIKE", W(315), W(321)]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    <Card f={f} a={W(21)} b={W(26) - 3} txt="First!" n={f >= W(23) ? "12K" : "0"} top={250} />
    <Card f={f} a={W(41)} b={W(46) - 3} txt="Who's watching in 2026?" n="5.1K" top={250} />
    <Card f={f} a={W(67)} b={W(72) - 3} txt="cool video" n="3" top={250} />
    <Card f={f} a={W(119)} b={W(123) - 3} txt="This town is boring." n="1" dark top={1500} />
    <Card f={f} a={W(304)} b={W(315) - 3} txt="This town is boring." n="0" dark top={250} />
    <Card f={f} a={SHOT0("PIZZA") + 2} b={SHOT0("HI") - 3} txt="this needs pizza" n={f >= W(254) ? "2.3K" : "1.9K"} top={250} />
    <Card f={f} a={SHOT0("HI") + 2} b={SHOT0("BACK") - 3} txt="hi" n={f >= W(261) ? "1.3K" : "980"} top={250} />
    <FollowBtn f={f} a={W(360)} b={W(364) - 3} /><DownArrow f={f} a={W(364)} b={W(369) - 3} />
    {flash(W(138), "#FFFFFF", 6, 0.3)}{flash(W(242), "#FFE08A", 8, 0.35)}{flash(W(291), "#FFFFFF", 8, 0.4)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const LikesCover: React.FC = () => <LikesEp still={40} cover />;
