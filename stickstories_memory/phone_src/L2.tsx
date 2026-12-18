import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease, LOOK } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./L2Words";

// "Houses made of likes 2" — follow-up with two real (public) commenters: only name + text, no avatars / no third-party images.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 36;
export const L2_T = END0 + 36;
const SHOTS: [string, number][] = [["OPEN", 0], ["FOLL", 3], ["MORE", 8], ["NIGHTW", 18], ["MOVE", 21],
  ["RIP1", 27], ["WORD", 33], ["OLDHI", 38], ["MADEUP", 45], ["TWO", 51], ["TINY", 53], ["DOOR", 59], ["WALK", 64], ["SAID", 69], ["YEAH", 78], ["MORN", 81], ["SMILE", 86],
  ["LUKA1", 89], ["NOTHI", 97], ["WHO", 101], ["FOUR", 106], ["MOST", 108], ["BIG", 114], ["TOWER", 121], ["SPOT", 123], ["NIGHTS", 129], ["LOOK", 137],
  ["LAUGH", 140], ["WHOIS", 144], ["THREE", 150], ["STOP", 156], ["RIGHT", 159], ["NEXTBOX", 164], ["SAVED", 168], ["SOME", 174], ["NOH", 178], ["NON", 180], ["NOC", 182], ["WATCH", 184],
  ["NIGHT2", 186], ["CLOSER", 193], ["NIGHT3", 196], ["DOOR3", 199], ["SHOOK", 205], ["RIPDOOR", 208], ["TOWN", 213], ["WHOQ", 221],
  ["WALKUP", 224], ["NOANS", 232], ["POINT", 235], ["NOTME", 238], ["ATYOU", 241], ["NOTMON", 243], ["GHOST", 248], ["EVERY", 252], ["NOHOUSE", 259], ["NOLIKE", 263], ["ZERO", 266],
  ["DEAL", 271], ["FREE", 275], ["LONG", 281], ["WRITE", 285], ["MOSTL", 290], ["MAYBE", 298], ["END", 304]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : L2_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };
const SHOT0 = (k: string) => SH.find((x) => x[0] === k)![1];
const IS = (k: string, ...a: string[]) => a.includes(k);

// ---------------------------------------------------------------- lots (side -1 = houses at z<0 facing +z; side +1 = z>0 facing -z)
const ZB = -9.0, ZF = 9.0; // lot centre lines
const LOT = { demo: -30, mansion: -20, skull: -11, clock: -2, tent: 6, peters: 15, kid: 22.6, max: 27, empty: 31, pizza: -14, hi: -4, g1: 6, g2: 16, g3: -24 };
const YARD = -5.95; // where people stand in front of side -1 houses
const RX = 24.5, LX = 34.5; // new houses (side +1): RIP_WE1RD, Luka the Great 4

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

// smile / worried face painted on RIP_WE1RD's house
const faceTex = (e: "smile" | "worried") => tex(512, 150, (g) => { g.strokeStyle = "#2A1E14"; g.fillStyle = "#2A1E14"; g.lineCap = "round"; g.lineWidth = 16;
  [150, 362].forEach((x) => { g.beginPath(); g.ellipse(x, 52, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(x - 6, 44, 6, 0, 7); g.fill(); g.fillStyle = "#2A1E14"; });
  if (e === "smile") { g.beginPath(); g.arc(256, 40, 96, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke(); g.fillStyle = "#FF8FA3"; [96, 416].forEach((x) => { g.globalAlpha = 0.6; g.beginPath(); g.ellipse(x, 92, 30, 16, 0, 0, 7); g.fill(); }); g.globalAlpha = 1; }
  else { g.beginPath(); g.moveTo(186, 128); g.quadraticCurveTo(221, 104, 256, 128); g.quadraticCurveTo(291, 150, 326, 124); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(118, 14); g.lineTo(176, 26); g.moveTo(394, 14); g.lineTo(336, 26); g.stroke(); } });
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
  kidBox: THREE.Group; lotSign: THREE.Group; townSign: THREE.Mesh; mats: THREE.Group[]; rubble: THREE.Mesh[]; lamps: THREE.MeshStandardMaterial[];
  ripDoor: THREE.Group; ripFace: THREE.Mesh[]; lamp: THREE.MeshStandardMaterial; lampHead: THREE.Group; beam: THREE.Mesh; disc: THREE.Mesh; spot: THREE.SpotLight };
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
  // ---------- NEW: RIP_WE1RD's tiny house (side +1) with a waving door + smile face
  const ripDoor = new THREE.Group(); const ripFace: THREE.Mesh[] = [];
  H.rip = mkHouse(R, RX, 1, (g, win) => { const w = 4.0, h = 3.2, d = 4.2; box(g, w, h, d, 0, h / 2, 0, "#FFD166"); const roof = new THREE.Mesh(prism(w + 0.6, 1.5, d + 0.6), M("#E07A5F")); roof.position.set(0, h, 0); roof.castShadow = true; g.add(roof);
    box(g, 1.0, 1.9, 0.05, -0.95, 0.95, d / 2 + 0.01, "#1A1420", false); ripDoor.position.set(-1.45, 0, d / 2 + 0.06); g.add(ripDoor); box(ripDoor, 1.0, 1.9, 0.1, 0.5, 0.95, 0, "#2A9D8F"); box(ripDoor, 0.14, 0.14, 0.1, 0.85, 0.95, 0.08, "#FFFFFF", false);
    box(g, 1.1, 0.95, 0.1, 1.0, 1.25, d / 2 + 0.03, "#FFFFFF", false); box(g, 0.9, 0.75, 0.12, 1.0, 1.25, d / 2 + 0.05, win, false);
    (["smile", "worried"] as const).forEach((e) => { const m = plane(g, 3.4, 1.0, 0, 2.62, d / 2 + 0.07, new THREE.MeshBasicMaterial({ map: faceTex(e), transparent: true, depthWrite: false })); m.visible = false; ripFace.push(m); });
    return h + 1.5; }, "hi", "#F2D16B", 2);
  // ---------- NEW: Luka the Great 4's tower with a spotlight (side +1)
  const lamp = new THREE.MeshStandardMaterial({ color: "#FFF6D0", emissive: "#FFE7A0", emissiveIntensity: 0 }); const lampHead = new THREE.Group();
  H.luka = mkHouse(R, LX, 1, (g, win) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.5, 12, 20), M("#4F7CFF", 0.6)); c.position.y = 6; c.castShadow = true; c.receiveShadow = true; g.add(c);
    for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(2.08 + (3 - k) * 0.12, 2.12 + (3 - k) * 0.12, 0.35, 20), M("#FFFFFF", 0.5)); r.position.y = 2.6 + k * 2.6; g.add(r); }
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 20), M("#22305C", 0.6)); top.position.y = 12.2; g.add(top);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; box(g, 0.25, 0.8, 0.25, Math.cos(a) * 2.4, 12.85, Math.sin(a) * 2.4, "#22305C", false); }
    lampHead.position.set(0, 14.2, 0); g.add(lampHead); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.7, 1.6, 18), M("#2B2D36", 0.5)); hd.rotation.x = Math.PI / 2; lampHead.add(hd);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), lamp); lens.position.z = 0.81; lampHead.add(lens); box(g, 0.3, 1.8, 0.3, 0, 13.3, 0, "#2B2D36", false);
    box(g, 1.3, 2.2, 0.14, 0, 1.1, 2.45, "#7A4A2C"); [5.2, 7.8, 10.2].forEach((y) => { const r = 2.5 - (y / 12) * 0.5; box(g, 0.8, 1.1, 0.14, 0, y, r + 0.02, win, false); });
    const vane = plane(g, 1.4, 1.4, 0, 16.4, 0, new THREE.MeshBasicMaterial({ map: signTex("?", "#FFD166", "#14141C", 128, 128, 110), side: THREE.DoubleSide })); void vane; box(g, 0.12, 1.6, 0.12, 0, 15.4, 0, "#2B2D36", false);
    return 16.0; }, "Who is that?", "#4F7CFF", 4);
  // spotlight beam (cone + ground disc + real light)
  const beamG = new THREE.ConeGeometry(1, 1, 28, 1, true); beamG.translate(0, -0.5, 0);
  const beam = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ color: "#FFF2B3", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); beam.visible = false; beam.renderOrder = 3; R.add(beam);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshBasicMaterial({ color: "#FFF0B0", transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); disc.rotation.x = -Math.PI / 2; disc.visible = false; disc.renderOrder = 3; R.add(disc);
  const spot = new THREE.SpotLight("#FFF2C8", 0, 0, 0.12, 0.45, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0008; R.add(spot); R.add(spot.target);
  // grey "silent watchers"
  return { root: R, H, tower, seg, towerBub, shade, hearts, fx, clockH, tentHouse, tent, kidBox, lotSign, townSign, mats, rubble, lamps, ripDoor, ripFace, lamp, lampHead, beam, disc, spot };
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
LK.rip = { skin: "#F6D2B5", hair: "#F2D16B", shirt: "#F4F4F4", pants: "#2D3142", style: "spiky", pat: "hoodie", iris: "#2F6FB3" };
LK.luka = { skin: "#C68F65", hair: "#2B1B12", shirt: "#4ADE80", pants: "#2D3142", style: "short", pat: "stripe", cap: "#1E3A8A", iris: "#3A2A1A" };
const GREY: Look = { skin: "#5E636C", hair: "#4A4F58", shirt: "#4A4F58", pants: "#2F333B", shoe: "#22252B", style: "none", pat: "plain", iris: "#5E636C" };
LK.str = GREY; for (let i = 0; i < 10; i++) LK["g" + i] = GREY;
const DAWN: Env = { ...DAY, top: "#4A5FA8", hor: "#F2B48C", sun: 1.6, sunC: "#FFC9A0", sd: [30, 10, 8] };
const YB = 5.95; // yard line in front of side +1 houses
const frontB = (x: number, d: number, y = 2.0, ly = 1.9) => C(x, y, YB - d, x, ly, YB);
const STR1 = { x: 32.7, z: -8.2 }, STR2 = { x: 30.2, z: -6.1 }, STR3 = { x: 27.2, z: -5.75 };
const MAXT = { x: 26.2, z: -4.3 };
const NIGHTK = ["NIGHTW", "MOVE", "SPOT", "NIGHTS", "LOOK", "THREE", "STOP", "RIGHT", "NEXTBOX", "SAVED", "SOME", "NOH", "NON", "NOC", "WATCH", "NIGHT2", "CLOSER", "NIGHT3", "DOOR3", "SHOOK", "RIPDOOR", "TOWN", "WHOQ",
  "WALKUP", "NOANS", "POINT", "NOTME", "ATYOU", "NOTMON", "GHOST", "EVERY", "NOHOUSE", "NOLIKE", "ZERO", "MAYBE", "END"];
const CLOSE = ["NEXTBOX", "MORN", "FOLL", "RIP1", "WORD", "MADEUP", "DOOR", "SAID", "YEAH", "SMILE", "LUKA1", "NOTHI", "WHO", "TOWER", "SPOT", "LAUGH", "WHOIS", "STOP", "SAVED", "NOH", "NON", "NOC", "WATCH", "DOOR3", "SHOOK", "RIPDOOR", "WHOQ", "WALKUP",
  "NOANS", "POINT", "NOTME", "ATYOU", "GHOST", "NOLIKE", "ZERO", "NIGHT3", "DEAL", "FREE", "WRITE", "SOME", "RIGHT", "OLDHI"];

// ---------------------------------------------------------------- staging
type St = { cam: Cam; env: Env; lights: number; lamp: number; spot: THREE.Vector3 | null; spotOn: number; lampJit: number };
const sweep = (f: number) => V3(18 + 13 * Math.sin(f * 0.021), 0, 1.5 + 7.5 * Math.sin(f * 0.033 + 1.2));
const stage = (c: Ctx): St => {
  const { R, X, f } = c; const { k, u, t } = shotAt(f); const H = X.H; const max = R.max, str = R.str;
  let env = NIGHTK.includes(k) ? NIGHT : DAY; let cam = C(0, 3, 5, 0, 2, -6); let lights = env === NIGHT ? 1 : 0, lamp = env === NIGHT ? 1 : 0; let spot: THREE.Vector3 | null = null, spotOn = env === NIGHT ? 1 : 0, lampJit = 0;
  const P = (a: Cam, b: Cam) => CL(a, b, ease(u));
  // ---- town state (after episode 1: everything regrown, mayor has a house, the kid has a box, tower gone)
  X.tower.visible = false; X.towerBub.visible = false; X.tent.visible = false; X.tentHouse.visible = true; H.tent.bubY = 8.6; H.tent.bub.position.y = 8.6; X.kidBox.visible = true; X.lotSign.visible = true;
  X.mats.forEach((m) => (m.visible = false)); Object.values(H).forEach((h) => (h.g.visible = true));
  const base: Record<string, number> = { demo: 9800, mansion: 31000, skull: 22000, clock: 13000, tent: 1200, peters: 5700, max: 3, pizza: 6000, hi: 3300, g1: 8600, g2: 1700, g3: 11000, rip: 2, luka: 4 };
  Object.entries(H).forEach(([n, h]) => { setBub(h, base[n] ?? 0, 1); h.win.emissiveIntensity = lights; });
  ["mansion", "skull", "clock", "peters", "pizza", "hi", "g1", "g2", "g3"].forEach((n) => { const h = H[n]; h.g.scale.setScalar(1.18); h.bub.position.y = h.bubY * 1.18 + 0.2; });
  { const s = k === "MORE" ? lerp(0.55, 1.35, ease(sm(0.1, 0.9, u))) : 1.35; H.demo.g.scale.setScalar(s); H.demo.bub.position.y = 5.4 * s + 1.6; }
  // new houses: appear in MOVE
  const ripA = f < SHOT0("MOVE") ? 0 : k === "MOVE" ? ease(sm(0.05, 0.45, u)) : 1, lukA = f < SHOT0("MOVE") ? 0 : k === "MOVE" ? ease(sm(0.45, 0.9, u)) : 1;
  H.rip.g.visible = ripA > 0.01; H.rip.g.scale.set(1, Math.max(0.01, ripA), 1); H.rip.bub.visible = ripA > 0.99 && H.rip.bub.visible; H.luka.g.visible = lukA > 0.01; H.luka.g.scale.set(1, Math.max(0.01, lukA), 1); H.luka.bub.visible = lukA > 0.99 && H.luka.bub.visible;
  // RIP door waves (stops when the stranger is at the door), smile appears in the morning
  const doorStop = f >= W(210) && f < SHOT0("DEAL"); const wave = doorStop ? Math.max(0, 0.6 * (1 - sm(W(210), W(210) + 8, f))) * (0.5 + 0.5 * Math.sin(f * 0.3)) : 0.32 + 0.3 * Math.sin(f * 0.3);
  X.ripDoor.rotation.y = -wave; const smileOn = f >= W(84); const worried = f >= W(210) && f < SHOT0("DEAL");
  X.ripFace[0].visible = smileOn && !worried; X.ripFace[1].visible = worried; (X.ripFace[0].material as THREE.MeshBasicMaterial).opacity = k === "MORN" ? sm(W(84), W(84) + 10, f) : 1;
  if (CLOSE.includes(k) || (env === NIGHT && k !== "MOVE")) Object.values(H).forEach((h) => (h.bub.visible = false));
  const rip = (p: Partial<HP>) => show(R.rip, { x: RX - 1.2, z: YB - 0.6, ry: Math.PI + 0.2, ...p });
  const luka = (p: Partial<HP>) => show(R.luka, { x: LX - 3.4, z: YB - 0.6, ry: Math.PI - 0.2, ...p });
  const strShow = (p: { x: number; z: number }, extra: Partial<HP> = {}) => show(str, { x: p.x, z: p.z, ry: 0, expr: "none", A: 0, ...extra });
  const closeB = (x: number, d = 4.2, z = YB - 0.6) => C(x - 0.3, 2.3, z - d, x, 2.2, z); // camera in front of someone in a side +1 yard
  const closeA = (x: number, z: number, d = 4.2) => C(x + 0.3, 2.15, z + d, x, 1.95, z); // in front of someone facing +z
  // ---------------- shots
  if (k === "OPEN") { cam = P(C(-30, 15, 6, -6, 3.5, -7), C(-24, 11, 4.8, -6, 3.2, -7)); cam.fov = 52;
    ["mansion", "skull", "clock", "g3", "pizza", "hi"].forEach((n, q) => { const ph = ((f * 0.03 + q * 0.21) % 1); heart(c, bubPos(H[n]).add(V3(1.2, 0.6 + ph * 1.6, 0.4)), 0.7, 1 - ph); });
    NP(0, 8).forEach((n, q) => show(R[n], { x: -26 + q * 3.1, z: q % 2 ? -4.2 : 4.0, ry: q % 2 ? 0.3 : Math.PI - 0.3, ph: f * 0.3 + q, A: 0.4, arm: 0.6 })); }
  else if (k === "FOLL") { show(R.first, { x: LOT.mansion + 0.3, z: YARD + 0.8, ry: 0.15, expr: "grin", shR: [-2.7, 0.2 + 0.2 * Math.sin(f * 0.4)] }); cam = P(C(LOT.mansion + 1.4, 1.2, 1.2, LOT.mansion, 4.2, -9), C(LOT.mansion + 1.2, 1.3, 1.8, LOT.mansion, 4.6, -9)); cam.fov = 56; }
  else if (k === "MORE") { const h = H.demo; cam = P(C(LOT.demo + 1.6, 2.4, 5.0, LOT.demo, 3.4, -9), C(LOT.demo + 1.4, 2.6, 5.2, LOT.demo, 4.2, -9)); cam.fov = 60;
    for (let q = 0; q < 6; q++) { const ph = ((f * 0.05 + q * 0.17) % 1); heart(c, bubPos(h).add(V3(-1.5 + q * 0.6, -0.3 + ph * 1.4, 0.4)), 0.55, 1 - ph); }
    setBub(h, lerp(40, 9800, ease(u)), 1); show(R.n3, { x: LOT.demo - 1.8, z: -4.3, ry: 0.3, expr: "shocked" }); show(R.n4, { x: LOT.demo + 2.0, z: -4.1, ry: -0.4, expr: "grin" }); }
  else if (k === "NIGHTW") { cam = P(C(17, 9, -5, 30, 0.5, 5), C(18.5, 8.6, -4.6, 31, 0.5, 5)); cam.fov = 58; }
  else if (k === "MOVE") { cam = CL(C(RX, 3.0, -1.8, RX, 2.8, 9), C(LX - 1, 4.0, -3.2, LX, 7.5, 9), ease(sm(0.3, 0.6, u))); cam.fov = 60;
    [[RX, ripA], [LX, lukA]].forEach(([x, a], j) => { if (a > 0.02 && a < 0.98) for (let q = 0; q < 8; q++) emit(c, V3(x + (random(`mv${j}${q}`) - 0.5) * 5, 0.5 + random(`mh${j}${q}`) * 5 * a, ZF - 2.4), "#FFE08A", 1.6, 0.6 * (1 - a)); }); }
  else if (k === "RIP1" || k === "WORD") { rip({ expr: "grin", shR: [-2.6 + 0.35 * Math.sin(f * 0.5), 0.3] }); cam = k === "RIP1" ? P(closeB(RX - 1.2, 4.4), closeB(RX - 1.2, 4.0)) : P(closeB(RX - 1.2, 3.4), closeB(RX - 1.2, 3.1)); cam.fov = 44; }
  else if (k === "OLDHI") { const h = H.hi; show(R.hi, { x: h.x + 1.0, z: 6.0, ry: Math.PI + 0.3, expr: "happy", shR: [-2.6 + 0.3 * Math.sin(f * 0.5), 0.3] }); cam = P(C(h.x + 1.6, 1.6, -1.8, h.x + 0.3, 6.0, 8), C(h.x + 1.5, 1.6, -1.3, h.x + 0.3, 6.2, 8)); cam.fov = 66; }
  else if (k === "MADEUP") { show(max, { x: LOT.max - 1.6, z: YARD + 0.5, ry: 0.35, expr: "shocked", nod: -0.1 }); cam = P(C(LOT.max - 0.8, 2.2, -1.1, LOT.max - 1.5, 1.95, YARD + 0.4), C(LOT.max - 0.85, 2.2, -1.5, LOT.max - 1.5, 1.95, YARD + 0.4)); cam.fov = 44; }
  else if (k === "TWO") { rip({ expr: "happy" }); cam = P(C(RX - 0.5, 2.6, -1.5, RX, 4.0, 8), C(RX - 0.5, 2.8, -0.9, RX, 4.3, 8)); cam.fov = 56; setBub(H.rip, f >= W(51) + 4 ? 2 : 0, 1);
    for (let q = 0; q < 2; q++) flyHeart(c, V3(RX - 5 + q * 10, 2.5, 2), bubPos(H.rip), (f - W(51) + 8 - q * 4) / 14, 0.9); }
  else if (k === "TINY") { cam = P(C(RX - 4, 2.6, -4.2, RX - 4, 2.8, 9), C(RX - 3.6, 2.6, -3.8, RX - 3.6, 2.8, 9)); cam.fov = 66; rip({ expr: "happy" }); }
  else if (k === "DOOR") { cam = P(C(RX + 0.6, 1.5, 3.0, RX + 0.95, 1.1, 6.9), C(RX + 0.7, 1.5, 3.5, RX + 0.95, 1.1, 6.9)); cam.fov = 50; }
  else if (k === "WALK") { const x = lerp(RX - 5, RX + 4, u); show(R.n2, { x, z: 4.2, ry: Math.PI / 2, ph: f * 0.35, A: 0.5, arm: 0.6, expr: "grin", turnHead: 0.9, shR: u > 0.35 && u < 0.75 ? [-2.6 + 0.3 * Math.sin(f * 0.6), -0.3] : undefined });
    cam = P(C(RX, 2.5, -1.6, RX + 0.2, 1.6, 5.5), C(RX + 0.6, 2.5, -1.6, RX + 0.6, 1.6, 5.5)); cam.fov = 52; }
  else if (k === "SAID") { show(max, { x: RX - 0.8, z: 4.9, ry: 2.2, expr: "grin" }); show(R.rip, { x: RX + 0.8, z: 4.9, ry: -2.2, expr: "happy" }); cam = P(C(RX, 2.4, -0.4, RX, 2.1, 4.9), C(RX, 2.4, 0.0, RX, 2.1, 4.9)); cam.fov = 50; }
  else if (k === "YEAH") { rip({ expr: "grin", nod: 0.12 * Math.sin(f * 0.5) }); cam = P(closeB(RX - 1.2, 3.6), closeB(RX - 1.2, 3.3)); cam.fov = 44; }
  else if (k === "MORN") { env = DAWN; cam = P(frontB(RX, 9, 2.6, 2.6), frontB(RX, 8, 2.6, 2.6)); cam.fov = 52; }
  else if (k === "SMILE") { cam = P(frontB(RX, 5.8, 2.4, 2.2), frontB(RX, 5.2, 2.4, 2.2)); cam.fov = 52; }
  else if (k === "LUKA1" || k === "NOTHI") { luka({ expr: k === "NOTHI" ? "grumpy" : "grin", turnHead: k === "NOTHI" ? 0.45 * Math.sin(f * 0.45) : 0, shR: k === "LUKA1" ? [-2.6, 0.25] : undefined });
    cam = k === "LUKA1" ? P(closeB(LX - 3.4, 4.4), closeB(LX - 3.4, 4.0)) : P(closeB(LX - 3.4, 3.5), closeB(LX - 3.4, 3.3)); cam.fov = 44; }
  else if (k === "WHO") { luka({ expr: "worried", turnHead: 0.6 * Math.sin(f * 0.12), shR: [-2.3, 0.75] }); cam = P(closeB(LX - 3.4, 3.8), closeB(LX - 3.4, 3.5)); cam.fov = 44; }
  else if (k === "FOUR") { cam = P(C(LX - 2, 4.5, -5, LX, 13, 7), C(LX - 2, 5, -4.4, LX, 14, 7)); cam.fov = 62; setBub(H.luka, Math.min(4, Math.floor(t / 4) + 1), 1, 1.6);
    for (let q = 0; q < 4; q++) flyHeart(c, V3(LX - 8 + q * 5, 3, 0), bubPos(H.luka), (t - q * 4) / 14, 1.1); }
  else if (k === "MOST") { cam = P(C(12, 13, -4, 28, 8, 7), C(14, 13, -3.6, 29, 8, 7)); cam.fov = 58; setBub(H.luka, 4, 1, 1.5); }
  else if (k === "BIG") { cam = CL(C(LX - 1.5, 0.8, 0.8, LX, 4, 9), C(LX - 1.5, 0.8, 0.8, LX, 13, 9), ease(u)); cam.fov = 62; }
  else if (k === "TOWER") { cam = P(C(LX - 7, 9.5, -0.5, LX, 13.2, 9), C(LX - 6.4, 9.8, 0.2, LX, 13.2, 9)); cam.fov = 52; }
  else if (k === "SPOT") { cam = P(C(LX - 9, 8.5, -2.5, LX - 2.5, 10.5, 5), C(LX - 8.5, 8.8, -2.0, LX - 2.5, 10.5, 5)); cam.fov = 56; spotOn = sm(0.25, 0.4, u); spot = V3(LX - 7, 0, -3 + 2 * u); }
  else if (k === "NIGHTS") { cam = P(C(10, 16, 1.0, 26, 0, 0), C(13, 15.5, 1.5, 28, 0, 0)); cam.fov = 56; spot = sweep(f); }
  else if (k === "LOOK") { cam = P(C(12, 1.5, -1.0, 22, 1.0, -1.5), C(12.5, 1.5, -0.8, 22, 1.0, -1.5)); cam.fov = 56; spot = V3(lerp(30, 14, u), 0, -1.0 + 2.5 * Math.sin(u * 5)); }
  else if (k === "LAUGH" || k === "WHOIS") { const w = k === "WHOIS"; show(max, { x: LOT.max - 1.6, z: YARD + 0.5, ry: 0.35, expr: "grin", nod: w ? 0 : 0.12 * Math.sin(f * 0.9), shL: w ? [-0.5, -0.9] : undefined, shR: w ? [-0.5, 0.9] : undefined, lean: w ? 0 : -0.08 });
    cam = w ? P(C(LOT.max - 0.9, 2.2, -1.6, LOT.max - 1.5, 1.95, YARD + 0.4), C(LOT.max - 0.9, 2.2, -1.3, LOT.max - 1.5, 1.95, YARD + 0.4)) : P(C(LOT.max - 0.8, 2.2, -1.1, LOT.max - 1.5, 1.95, YARD + 0.4), C(LOT.max - 0.85, 2.2, -1.5, LOT.max - 1.5, 1.95, YARD + 0.4)); cam.fov = 44; }
  else if (k === "THREE") { cam = P(C(18, 5, 3, 30, 1, -7), C(19, 4.8, 2.6, 30, 1, -7)); cam.fov = 54; spot = V3(lerp(18, 31, u), 0, lerp(2, -6.5, u)); }
  else if (k === "STOP" || k === "SHOOK") { const sh = k === "SHOOK"; cam = sh ? P(C(24.6, 4.2, -0.4, 27.4, 0.8, -6.0), C(24.9, 4.0, -0.7, 27.4, 0.8, -6.0)) : P(C(29.8, 5.2, -0.6, 31.8, 0.4, -7.6), C(30.0, 5.0, -0.9, 31.8, 0.4, -7.6)); cam.fov = 54;
    if (sh) { strShow(STR3, { ry: Math.PI }); spot = V3(STR3.x, 0, STR3.z); lampJit = 1; } else { const q = ease(sm(0, 0.35, u)); spot = V3(lerp(24, STR1.x - 0.2, q), 0, lerp(-2, STR1.z, q)); lampJit = 0; } }
  else if (k === "RIGHT") { cam = P(C(31.6, 3.0, -1.2, 31.8, 0.8, -7.8), C(31.6, 2.9, -1.6, 31.8, 0.8, -7.8)); cam.fov = 52; spot = V3(STR1.x - 0.2, 0, STR1.z); }
  else if (k === "NEXTBOX") { cam = P(C(29, 3.6, 0.6, 29.6, 1, -7.4), C(29, 3.5, 0.2, 29.6, 1, -7.4)); cam.fov = 54; spot = V3(STR1.x - 0.2, 0, STR1.z); }
  else if (k === "SAVED") { cam = P(C(31.0, 1.9, -3.1, 31.0, 1.65, -7.0), C(31.0, 1.9, -3.5, 31.0, 1.65, -7.0)); cam.fov = 48; spot = V3(STR1.x - 0.2, 0, STR1.z); }
  else if (IS(k, "SOME", "NOH", "NON", "NOC", "WATCH", "NOHOUSE")) { const who = k === "NOHOUSE" ? R.g0 : str; show(who, { x: STR1.x, z: STR1.z, ry: -0.15, expr: "none", A: 0 }); spot = V3(STR1.x - 0.2, 0, STR1.z);
    const T: Record<string, [Cam, Cam]> = { SOME: [C(31.6, 2.6, -1.2, 32.7, 1.5, -8.2), C(31.6, 2.5, -1.8, 32.7, 1.5, -8.2)], NOH: [C(32.4, 2.0, -4.8, 32.7, 1.95, -8.2), C(32.4, 2.0, -5.1, 32.7, 1.95, -8.2)],
      NON: [C(35.0, 1.0, -6.0, 32.7, 2.0, -8.2), C(34.8, 1.0, -6.2, 32.7, 2.0, -8.2)], NOC: [C(30.8, 3.8, -5.0, 32.7, 1.6, -8.2), C(30.9, 3.7, -5.2, 32.7, 1.6, -8.2)], WATCH: [C(32.5, 2.05, -5.0, 32.7, 2.05, -8.2), C(32.55, 2.05, -6.0, 32.7, 2.05, -8.2)],
      NOHOUSE: [C(31.4, 2.6, -2.2, 32.7, 1.5, -8.2), C(31.4, 2.6, -2.6, 32.7, 1.5, -8.2)] };
    cam = P(T[k][0], T[k][1]); cam.fov = IS(k, "SOME", "NOHOUSE") ? 52 : 44;
    if (k === "WATCH" && u > 0.5) show(max, { x: LOT.max + 0.35, z: -6.1, ry: 1.2, expr: "worried", sc: 1 }); }
  else if (k === "NIGHT2" || k === "CLOSER") { strShow(STR2, { ry: 0.3 }); spot = V3(STR2.x, 0, STR2.z); cam = k === "NIGHT2" ? P(C(25.0, 2.8, -0.6, 29.0, 1.4, -6.4), C(25.4, 2.7, -0.9, 29.0, 1.4, -6.4)) : P(C(29.6, 2.05, -2.4, 30.2, 1.95, -6.1), C(29.65, 2.05, -2.9, 30.2, 1.95, -6.1)); cam.fov = k === "NIGHT2" ? 54 : 44; }
  else if (k === "NIGHT3" || k === "DOOR3") { strShow(STR3, { ry: Math.PI }); spot = V3(STR3.x, 0, STR3.z); cam = k === "NIGHT3" ? P(C(23.6, 2.2, -2.8, 27.2, 1.3, -6.2), C(23.9, 2.2, -3.0, 27.2, 1.3, -6.2)) : P(C(27.5, 1.3, -2.8, 27.2, 1.6, -6.6), C(27.45, 1.3, -3.2, 27.2, 1.6, -6.6)); cam.fov = 50; }
  else if (k === "RIPDOOR") { cam = P(frontB(RX, 5.6, 2.3, 2.0), frontB(RX, 5.2, 2.3, 2.0)); cam.fov = 52; strShow(STR3, { ry: Math.PI }); spot = V3(STR3.x, 0, STR3.z); }
  else if (k === "TOWN") { cam = P(C(24.5, 2.4, 0.4, 13, 1.7, 0), C(24.0, 2.4, 0.3, 13, 1.7, 0)); cam.fov = 54; spot = V3(STR3.x, 0, STR3.z);
    NP(0, 9).forEach((n, q) => show(R[n], { x: 14 + (q % 3) * 1.6 + Math.floor(q / 3) * 0.7, z: -3.2 + Math.floor(q / 3) * 2.6 + (q % 3) * 0.3, ry: Math.PI / 2 + (q % 2 ? 0.2 : -0.2), expr: q % 2 ? "worried" : "shocked", lean: 0.06 })); }
  else if (k === "WHOQ") { strShow(STR3, { ry: lerp(Math.PI, 0, ease(sm(0.2, 0.75, u))) }); spot = V3(STR3.x, 0, STR3.z); cam = P(C(27.2, 2.0, -2.6, 27.2, 1.95, -5.75), C(27.2, 2.0, -3.4, 27.2, 1.95, -5.75)); cam.fov = 44; }
  else if (IS(k, "WALKUP", "NOANS", "POINT", "NOTME", "ATYOU", "NOTMON", "GHOST", "EVERY")) { spot = V3(STR3.x, 0, STR3.z);
    const pt = f >= W(236) ? sm(W(236), W(236) + 8, f) : 0; const atYou = k === "ATYOU" || k === "NOTMON" || k === "GHOST" || k === "EVERY";
    strShow(STR3, { ry: 0, shL: pt > 0 ? [lerp(0, -1.45, pt), lerp(0, -0.2, pt)] : undefined });
    const mz = k === "WALKUP" ? lerp(-2.2, MAXT.z, ease(sm(0, 0.6, u))) : MAXT.z; const turn = k === "NOTME" ? ease(sm(0.35, 0.8, u)) : 0;
    if (!IS(k, "NOANS", "ATYOU", "GHOST")) show(max, { x: MAXT.x, z: mz, ry: lerp(Math.PI - 0.45, 0.1, turn), ph: k === "WALKUP" && u < 0.6 ? f * 0.3 : 0, A: k === "WALKUP" && u < 0.6 ? 0.45 : 0, arm: 0.5, expr: k === "NOTME" ? (turn > 0.5 ? "shocked" : "worried") : "worried", nod: k === "NOTME" ? lerp(0.35, 0, turn) : 0 });
    if (k === "WALKUP") { cam = P(C(24.0, 2.8, 1.4, 27.0, 1.6, -5.8), C(24.4, 2.7, 0.8, 27.0, 1.6, -5.8)); cam.fov = 46; }
    else if (k === "NOANS") { cam = P(C(27.3, 2.05, -2.6, 27.2, 1.95, -5.75), C(27.3, 2.05, -2.9, 27.2, 1.95, -5.75)); cam.fov = 44; }
    else if (k === "POINT") { cam = P(C(31.8, 2.3, -2.2, 26.8, 1.7, -5.0), C(31.6, 2.3, -2.5, 26.8, 1.7, -5.0)); cam.fov = 50; }
    else if (k === "NOTME") { cam = P(C(26.3, 2.15, -0.5, 26.2, 1.95, -4.3), C(26.3, 2.15, -0.9, 26.2, 1.95, -4.3)); cam.fov = 44; }
    else if (k === "ATYOU") { cam = P(C(26.2, 2.1, -2.3, 27.0, 1.95, -5.75), C(26.5, 2.1, -3.0, 27.0, 1.95, -5.75)); cam.fov = 46; }
    else if (k === "NOTMON") { cam = P(C(20.5, 4.5, 1.2, 27, 1.5, -6), C(21, 4.3, 1.0, 27, 1.5, -6)); cam.fov = 52; }
    else if (k === "GHOST") { cam = P(C(27.9, 0.6, -3.0, 27.2, 2.3, -5.75), C(27.8, 0.6, -3.3, 27.2, 2.3, -5.75)); cam.fov = 52; }
    else { cam = P(C(12, 6.5, 3.6, 26, 0.8, -4.2), C(13, 6.2, 3.4, 26, 0.8, -4.2)); cam.fov = 56; for (let q = 0; q < 10; q++) { const a = ease(sm(q * 0.06, q * 0.06 + 0.25, u)); if (a <= 0.01) continue;
        const gx = 15 + q * 2.1, gz = q % 3 === 0 ? -4.3 : q % 3 === 1 ? -1.6 : 1.4; show(R["g" + q], { x: gx, z: gz, ry: Math.atan2(cam.p.x - gx, cam.p.z - gz), expr: "none", sc: a }); } } void atYou; }
  else if (k === "ZERO") { strShow(STR1, { ry: -0.15, nod: 0.35 }); spot = V3(STR1.x - 0.2, 0, STR1.z); cam = P(C(32.4, 2.2, -5.2, 32.7, 1.9, -8.2), C(32.45, 2.2, -5.6, 32.7, 1.9, -8.2)); cam.fov = 46; }
  else if (k === "NOLIKE") { ["g1", "g2", "g3"].forEach((n, q) => show(R[n], { x: 20.9 + q * 1.15, z: -2.4 - (q % 2) * 0.3, ry: 0.1 * (q - 1), expr: "none" })); cam = P(C(22, 2.0, 1.4, 22, 1.8, -2.4), C(22, 2.0, 1.0, 22, 1.8, -2.4)); cam.fov = 50; spot = V3(22, 0, -2.4); }
  else if (IS(k, "DEAL", "WRITE")) { show(max, { x: LOT.max + 1.6, z: YARD + 0.5, ry: 0, expr: "grin", shR: k === "WRITE" ? [-0.4, 0.6] : undefined, lean: k === "WRITE" ? 0.12 : 0 }); show(R.kid, { x: LOT.kid + 0.8, z: YARD + 0.2, ry: 0.4, expr: "happy" });
    cam = P(C(LOT.max + 1.6, 2.2, -1.4, LOT.max + 1.6, 1.95, YARD + 0.5), C(LOT.max + 1.6, 2.2, -1.1, LOT.max + 1.6, 1.95, YARD + 0.5)); cam.fov = 44; }
  else if (k === "FREE") { cam = P(C(31.0, 2.2, -2.6, 31.0, 1.5, -7.2), C(31.0, 2.2, -3.0, 31.0, 1.5, -7.2)); cam.fov = 50; }
  else if (k === "LONG") { cam = P(C(29.5, 21, -13, 29.5, 0, 0.5), C(29.5, 20, -12, 29.5, 0, 0.5)); cam.fov = 62; }
  else if (k === "MOSTL") { cam = P(C(LX - 7, 3, -1.5, LX, 10, 8), C(LX - 6.5, 3, -1.0, LX, 10.5, 8)); cam.fov = 58; setBub(H.luka, 4, 1, 1.5); }
  else if (k === "MAYBE" || k === "END") { strShow(STR1, { ry: k === "END" ? lerp(-0.15, 0.3, u) : -0.15 }); spot = V3(STR1.x - 0.2, 0, STR1.z);
    cam = k === "MAYBE" ? P(C(31.8, 2.6, -0.8, 32.4, 1.4, -8.2), C(31.8, 2.6, -1.4, 32.4, 1.4, -8.2)) : CL(C(31.8, 2.6, -1.4, 32.4, 1.4, -8.2), C(22, 13, 3, 31, 0.5, -7.5), ease(sm(0.05, 1, u))); cam.fov = 52; }
  if (env !== NIGHT) { spot = null; spotOn = 0; }
  return { cam, env, lights, lamp, spot, spotOn, lampJit };
};
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));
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
  // spotlight from Luka's tower
  { const on = st.spot !== null && st.spotOn > 0.01; X.beam.visible = on; X.disc.visible = on; X.spot.intensity = on ? 5 * st.spotOn : 0; X.lamp.emissiveIntensity = st.spotOn * 3.0 * (env.night ? 1 : 0);
    if (on && st.spot) { const tg = st.spot.clone(); if (st.lampJit > 0) { tg.x += st.lampJit * 0.45 * Math.sin(f * 0.5); tg.z += st.lampJit * 0.35 * Math.cos(f * 0.37); }
      X.H.luka.g.updateMatrixWorld(true); const o = new THREE.Vector3(); X.lampHead.getWorldPosition(o); X.lampHead.lookAt(tg); X.lampHead.updateMatrixWorld(true);
      const d = tg.clone().sub(o); const L = d.length(); d.normalize(); const rr = 2.1;
      X.beam.position.copy(o); X.beam.quaternion.setFromUnitVectors(V3(0, -1, 0), d); X.beam.scale.set(rr, L, rr); (X.beam.material as THREE.MeshBasicMaterial).opacity = 0.2 * st.spotOn;
      X.disc.position.set(tg.x, 0.25, tg.z); (X.disc.material as THREE.MeshBasicMaterial).opacity = 0.45 * st.spotOn;
      X.spot.position.copy(o); X.spot.target.position.copy(tg); X.spot.target.updateMatrixWorld(); X.spot.angle = Math.atan(rr / L) * 1.15; } }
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
const KEYW = new Set(["follower", "followers", "house", "likes", "like", "comment", "bigger", "biggest", "real", "rip", "r-i-p", "weird", "weird's", "hi", "two", "tiny", "door", "waves", "smiling", "luka", "luka's", "great", "4", "four", "most", "liked", "tower", "spotlight", "giant", "box", "lot", "you", "free", "write", "next", "max"]);
const REDW = new Set(["who", "that", "somebody", "no", "watching", "closer", "third", "shook", "stopped", "pointed", "monster", "ghost", "never", "nobody", "single", "watched", "commented", "three", "door."]);
const LOW = ["ZERO", "RIP1", "WORD", "MADEUP", "SAID", "YEAH", "LUKA1", "NOTHI", "WHO", "LAUGH", "WHOIS", "SAVED", "NOH", "NON", "NOC", "WATCH", "CLOSER", "WHOQ", "NOANS", "NOTME", "ATYOU", "DEAL", "WRITE", "GHOST", "NOLIKE", "DOOR3"];
const capTop = (k: string) => (LOW.includes(k) ? 1560 : 1260);
const disp = (w: string) => { const c = w.toLowerCase().replace(/[.,?!:"“”…]/g, ""); if (c === "rip" || c === "r-i-p" || c === "rip") return "RIP"; if (c === "weird") return "WE1RD"; if (c === "weird's") return "WE1RD'S"; return w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, "").toUpperCase(); };
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : L2_T, cutN = [...CUTS, L2_T].find((c) => c > s) ?? L2_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = disp(w), c0 = w.toLowerCase().replace(/[.,?!:"“”…]/g, ""); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) || c0 === "rip" ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const Grin = () => <svg width="62" height="62" viewBox="0 0 64 64" style={{ verticalAlign: "middle" }}><circle cx="32" cy="32" r="29" fill="#FFD43B" stroke="#14141C" strokeWidth="4" /><path d="M18 24 q4 -6 8 0 M38 24 q4 -6 8 0" stroke="#14141C" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M15 34 h34 q-2 18 -17 18 q-15 0 -17 -18z" fill="#FFFFFF" stroke="#14141C" strokeWidth="4" strokeLinejoin="round" /><path d="M16 42 h32" stroke="#14141C" strokeWidth="3" /></svg>;
// big comment card (HTML): name line + text + heart count
const Card: React.FC<{ f: number; a: number; b: number; nm: string; txt: string; n: string; top?: number; dark?: boolean; grin?: boolean }> = ({ f, a, b, nm, txt, n, top = 250, dark, grin }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-block", textAlign: "left", fontFamily: CAPF, color: dark ? "#FFFFFF" : "#14141C", background: dark ? "#1A1B22" : "#FFFFFF", border: `7px solid ${dark ? "#FF4D4D" : "#14141C"}`, padding: "14px 40px 16px", borderRadius: 46, boxShadow: "0 8px 0 rgba(0,0,0,0.3)", maxWidth: 920 }}>
      <div style={{ fontSize: 38, color: dark ? "#B8BCC8" : "#6B7280", letterSpacing: 1 }}>{nm}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 60 }}><span>{txt}</span>{grin ? <Grin /> : null}<svg width="58" height="54" viewBox="0 0 64 60"><path d="M32 56 C4 34 2 14 18 8 C26 5 31 11 32 15 C33 11 38 5 46 8 C62 14 60 34 32 56Z" fill="#FF3B6B" stroke="#fff" strokeWidth="3" /></svg><span>{n}</span></div></div></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#D4FF3A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#D4FF3A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };
export const L2Ep: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = NIGHTK.includes(k);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f); const filt = night ? NIGHT.filt : DAY.filt;
  const S = (n: string) => SHOT0(n);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 600 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${night ? 42 : 52}%, rgba(8,4,16,${night ? 0.6 : 0.22}) 100%)` }} />
    {!cover ? ([["1 FOLLOWER = 1 HOUSE", 4, W(8)], ["MORE LIKES = BIGGER", W(8), W(18)], ["REAL COMMENTS", W(21), W(27)], ["NEW: LUKA THE GREAT 4", S("LUKA1") + 2, S("WHO")], ["2 LIKES", W(51), W(57)], ["THE NEXT MORNING", W(81), W(86)],
      ["4 LIKES = MOST LIKED", W(106), W(114)], ["3:00 AM", W(150), W(159), true], ["NO HOUSE", S("NOH"), S("NON")], ["NO NAME", S("NON"), S("NOC")], ["NO COMMENT", S("NOC"), S("WATCH")],
      ["NIGHT 2", W(186), W(193), true], ["NIGHT 3", W(196), W(205), true], ["THE LOT IS STILL FREE", W(275), W(285)], ["MOST LIKED = NEXT HOUSE", W(290), W(298)]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />) : null}
    {!cover ? <>
      <Card f={f} a={S("RIP1") + 2} b={S("OLDHI") - 3} nm="RIP_WE1RD" txt="hi" n={f >= W(51) ? "2" : "2"} />
      <Card f={f} a={S("OLDHI") + 2} b={S("MADEUP") - 3} nm="episode 1" txt="hi" n="3.3K" />
      <Card f={f} a={S("SAID") + 2} b={S("YEAH") - 3} nm="Bit Stories · Creator" txt="Let's see how big your house gets!" n="1" />
      <Card f={f} a={S("YEAH") + 2} b={S("MORN") - 3} nm="RIP_WE1RD" txt="yeah" n="0" grin />
      <Card f={f} a={S("WHO") + 2} b={S("FOUR") - 3} nm="Luka the Great 4" txt="Who is that?" n="4" />
      <Card f={f} a={S("NOLIKE") + 2} b={S("DEAL") - 3} nm="???" txt="(no comment)" n="0" dark />
    </> : null}
    {cover ? <AbsoluteFill style={{ transform: "translateY(70px) scale(1.9)", transformOrigin: "50% 0%" }}><Chip f={f} a={f - 30} b={f + 30} txt="WHO IS THAT?" red /></AbsoluteFill> : null}
    {!cover ? <DownArrow f={f} a={W(285)} b={W(290) - 3} /> : null}
    {flash(W(158), "#FFFFFF", 6, 0.35)}{flash(W(174), "#FFFFFF", 5, 0.25)}{flash(W(241), "#FF3B3B", 8, 0.35)}{flash(W(84), "#FFE08A", 8, 0.3)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const L2Cover: React.FC<{ fr?: number }> = ({ fr }) => <L2Ep still={fr ?? 2652} cover />;
