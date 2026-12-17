import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, faceMat, rb, part, CAPF, pantsMat, sm, lerp, V3, FONT, M, box, tex, batTex, makeRig, pose, buildWorld, useFredoka, GU, LOOK, BOX, RX, ease } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { WF as WD } from "./TownFullWords";

// "in this town…" full story — the life battery. own blocky world, no third-party assets.
const EP1_T = 3050;
export const FULL_T = 5275;
const CX = 300, PZ = 400, CR = 500, MX = 600, PX = -185; // classroom, pizza shop, control room, macro set, power plant
const SH: [string, number][] = [["HOOK", 0], ["RUN", 108], ["SLOW", 165], ["GRAY", 247], ["ZERO", 338], ["CHG", 465], ["LAMP", 536], ["BUS", 572], ["GMA", 607], ["CLASS", 677], ["OUTLET", 757],
  ["BANK", 815], ["PIZZA", 902], ["PLANT", 966], ["DAD", 1005], ["ROOM", 1130], ["PLUG", 1176], ["FACE", 1212], ["WALK", 1252], ["SHOP1", 1377], ["SHOP2", 1450], ["SHOP3", 1461], ["SHOP4", 1479],
  ["LUNCH", 1513], ["LEO", 1643], ["FIT", 1710], ["NOTICE", 1761], ["DROP", 1875], ["DRIVER", 1938], ["TEACH", 1984], ["LAMPD", 2035], ["BUSD", 2100], ["RUNP", 2156], ["GATE", 2227], ["DARK", 2285],
  ["CTRL", 2412], ["SCREEN", 2497], ["SCREENB", 2548], ["SCREENC", 2612], ["PILE", 2673], ["STEPS", 2833], ["ONE", 2896], ["END", 2985]];
const shotAt = (f: number) => { let i = 0; for (let k = 0; k < SH.length; k++) if (f >= SH[k][1]) i = k;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : EP1_T; return { k: SH[i][0], s, e, t: f - s, u: (f - s) / (e - s) }; };
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
// full-story timeline: old shots re-timed onto the new voice track + new shots
type Seg = { k: string; s: number; os?: number; oe?: number };
const NS: Seg[] = (() => {
  const out: Seg[] = [{ k: "OPEN1", s: 0, os: 2896, oe: 2940 }, { k: "OPEN2", s: 105, os: 2941, oe: 2976 }, { k: "OPEN3", s: 140, os: 2833, oe: 2895 }, { k: "REW", s: 215, os: 0, oe: 108 }];
  const runs: [string[], number][] = [[["RUN", "SLOW", "GRAY", "ZERO"], 168], [["CHG", "LAMP", "BUS", "GMA", "CLASS", "OUTLET", "BANK", "PIZZA", "PLANT", "DAD"], 167],
    [["ROOM", "PLUG", "FACE", "WALK", "SHOP1", "SHOP2", "SHOP3", "SHOP4", "LUNCH", "LEO", "FIT"], 232], [["NOTICE", "DROP", "DRIVER", "TEACH", "LAMPD", "BUSD", "RUNP"], 232],
    [["GATE", "DARK", "CTRL", "SCREEN", "SCREENB", "SCREENC", "PILE", "STEPS", "ONE"], 234]];
  runs.forEach(([ks, off]) => ks.forEach((k) => { const i = SH.findIndex((x) => x[0] === k), os = SH[i][1], oe = k === "ONE" ? 2971 : SH[i + 1][1]; out.push({ k, s: os + off, os, oe }); }));
  out.push({ k: "WRONG", s: 1297 });
  ([["TURN", 3205], ["DADREV", 3243], ["TOOK", 3296], ["BROKE", 3386], ["NIGHTS", 3472], ["EVERY", 3612], ["STILL", 3778], ["MINE", 3884], ["IFI", 3922], ["IFI2", 3978], ["CHOICE", 4062],
    ["PLUGT", 4133], ["THREE", 4218], ["STEPS2", 4248], ["GMA2", 4308], ["LINE", 4402], ["ALL", 4470], ["RISE", 4532], ["LIGHTS", 4609], ["HITZERO", 4673], ["BLACK", 4776], ["BED", 4886],
    ["NAP", 5004], ["TOAST", 5155]] as [string, number][]).forEach(([k, s]) => out.push({ k, s }));
  return out.sort((a, b) => a.s - b.s); })();
type SegAt = { k: string; s: number; e: number; t: number; u: number; fo: number | null };
const segAt = (f: number): SegAt => { let i = 0; for (let q = 0; q < NS.length; q++) if (f >= NS[q].s) i = q;
  const g = NS[i], e = i + 1 < NS.length ? NS[i + 1].s : FULL_T, fo = g.os !== undefined ? g.os + (f - g.s) * ((g.oe! - g.os) / (e - g.s)) : null;
  return { k: g.k, s: g.s, e, t: f - g.s, u: (f - g.s) / (e - g.s), fo: fo === null ? null : Math.round(fo * 1000) / 1000 }; };
const NCUTS = NS.map((x) => x.s).filter((x) => x > 0);

// ---------------------------------------------------------------- textures
const panelTex = (dead: boolean) => tex(128, 192, (g) => {
  g.fillStyle = "#0E1A14"; g.fillRect(0, 0, 128, 192);
  if (!dead) { g.fillStyle = "#3BFF6A"; g.beginPath(); g.moveTo(74, 22); g.lineTo(34, 104); g.lineTo(62, 104); g.lineTo(50, 170); g.lineTo(96, 80); g.lineTo(66, 80); g.closePath(); g.fill(); }
  else { g.fillStyle = "#1A0E0E"; g.fillRect(0, 0, 128, 192); g.strokeStyle = "#FF3B3B"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(32, 62); g.lineTo(96, 130); g.moveTo(96, 62); g.lineTo(32, 130); g.stroke(); }
});
const signTex = (t: string, bg: string, fg: string) => tex(512, 96, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 512, 96); g.fillStyle = fg; g.font = `700 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 256, 52); });
const shopWinTex = () => tex(512, 256, (g) => {
  g.fillStyle = "#D9F1FF"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#B88A5A"; [70, 140, 210].forEach((y) => g.fillRect(20, y, 472, 10));
  g.fillStyle = "#C6E6F7"; [[60, 40], [300, 110], [420, 180]].forEach(([x, y]) => g.fillRect(x, y, 40, 26)); // dust marks where boxes were
  g.save(); g.translate(256, 128); g.rotate(-0.12); g.fillStyle = "#E8202A"; g.fillRect(-250, -46, 500, 92); g.fillStyle = "#FFFFFF"; g.font = `700 74px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SOLD OUT", 0, 6); g.restore();
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
});
const billTex = () => tex(640, 360, (g) => {
  g.fillStyle = "#16213A"; g.fillRect(0, 0, 640, 360); g.strokeStyle = "#FF3B3B"; g.lineWidth = 16; g.beginPath(); g.roundRect(70, 110, 250, 140, 22); g.stroke(); g.fillStyle = "#FF3B3B"; g.fillRect(324, 150, 22, 60);
  g.font = `700 150px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#FFFFFF"; g.fillText("0%", 372, 186);
  g.font = `700 60px ${FONT}`; g.fillStyle = "#FFD54A"; g.textAlign = "center"; g.fillText("???", 195, 180);
  g.font = `700 36px ${FONT}`; g.fillStyle = "#9FB3D9"; g.fillText("nobody knows.", 320, 320);
});
const boardTex = () => tex(512, 220, (g) => { g.fillStyle = "#2F4A3A"; g.fillRect(0, 0, 512, 220); g.fillStyle = "#EEF5EE"; g.font = `700 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TEST TODAY!", 256, 70);
  g.font = `700 34px ${FONT}`; g.fillText("battery check first  ✓", 256, 150); g.strokeStyle = "#EEF5EE"; g.lineWidth = 4; g.strokeRect(392, 170, 60, 30); });
const menuTex = () => tex(512, 256, (g) => { g.fillStyle = "#1E1E1E"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#FFD54A"; g.font = `700 46px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MENU", 256, 40);
  const row = (y: number, a: string, b: string) => { g.fillStyle = "#FFFFFF"; g.font = `700 36px ${FONT}`; g.textAlign = "left"; g.fillText(a, 30, y); g.textAlign = "right"; g.fillStyle = "#3BFF6A"; g.fillText(b, 482, y); };
  row(100, "pizza", "1 power bank"); row(150, "soda", "2 cables"); row(200, "fries", "1 cable"); });
const checkerTex = () => { const t = tex(256, 256, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#F4F4F4" : "#2B2B33"; g.fillRect(i * 32, j * 32, 32, 32); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; };
const brickTex = () => tex(128, 256, (g) => { g.fillStyle = "#B4532A"; g.fillRect(0, 0, 128, 256); g.strokeStyle = "#E7D3B8"; g.lineWidth = 6;
  for (let r = 0; r < 8; r++) { const y = r * 32; g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); const o = r % 2 ? 0 : 32; for (let x = o; x < 128; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } });
const plantSignTex = () => tex(256, 256, (g) => { g.fillStyle = "#FFD43B"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = "#1B1B22"; g.beginPath(); g.moveTo(146, 30); g.lineTo(70, 146); g.lineTo(120, 146); g.lineTo(100, 228); g.lineTo(186, 104); g.lineTo(134, 104); g.closePath(); g.fill(); });
const phoneScrTex = () => tex(256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#3A2E6B"); gr.addColorStop(1, "#1B2A4A"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#FFFFFF"; g.font = `700 84px ${FONT}`; g.textAlign = "center"; g.fillText("12:31", 128, 150); g.fillStyle = "#FF9A3C"; g.font = `700 54px ${FONT}`; g.fillText("12%", 128, 330);
  g.strokeStyle = "#FF9A3C"; g.lineWidth = 8; g.strokeRect(78, 360, 90, 44); g.fillRect(84, 366, 14, 32); });
type ScrState = "off" | "bat" | "town" | "two";
const SCR: Record<string, THREE.Texture> = {};
const screenTex = (s: ScrState, blink = true) => SCR[s + blink] ?? (SCR[s + blink] = tex(768, 416, (g) => {
  g.fillStyle = s === "off" ? "#0A0D12" : "#081018"; g.fillRect(0, 0, 768, 416); if (s === "off") { g.fillStyle = "#121820"; for (let y = 0; y < 416; y += 6) g.fillRect(0, y, 768, 2); return; }
  const col = s === "two" ? "#FF3B3B" : "#7FB8FF";
  g.strokeStyle = col; g.lineWidth = 18; g.beginPath(); g.roundRect(170, 120, 380, 190, 28); g.stroke(); g.fillStyle = col; g.fillRect(556, 172, 28, 86);
  if (s === "two" && blink) { g.fillStyle = "#FF3B3B"; g.beginPath(); g.roundRect(186, 136, 14, 158, 8); g.fill(); }
  g.font = `700 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#CFE3FF";
  g.fillText(s === "bat" ? "?" : "TOWN", 360, s === "bat" ? 215 : 62);
  if (s === "two") { g.font = `700 92px ${FONT}`; g.fillStyle = "#FF3B3B"; g.fillText("2%", 360, 218); }
  if (s === "town") { g.font = `700 92px ${FONT}`; g.fillStyle = "#CFE3FF"; g.fillText("…", 360, 205); }
}));

const SCN: Record<string, THREE.Texture> = {};
const screenNum = (n: number, blink = true) => SCN[n + "" + blink] ?? (SCN[n + "" + blink] = tex(768, 416, (g) => {
  const col = n >= 60 ? "#3BFF6A" : n >= 25 ? "#FFD54A" : n >= 10 ? "#FF9A3C" : "#FF3B3B";
  g.fillStyle = "#081018"; g.fillRect(0, 0, 768, 416); g.strokeStyle = col; g.lineWidth = 18; g.beginPath(); g.roundRect(170, 120, 380, 190, 28); g.stroke(); g.fillStyle = col; g.fillRect(556, 172, 28, 86);
  if (blink || n >= 10) { g.globalAlpha = 0.85; g.beginPath(); g.roundRect(186, 136, Math.max(14, 348 * n / 100), 158, 8); g.fill(); g.globalAlpha = 1; }
  g.font = `700 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#CFE3FF"; g.fillText("TOWN", 360, 62);
  g.font = `700 96px ${FONT}`; g.lineWidth = 10; g.strokeStyle = "#081018"; g.strokeText(`${n}%`, 360, 218); g.fillStyle = n >= 10 ? "#FFFFFF" : "#FF3B3B"; g.fillText(`${n}%`, 360, 218);
}));
const inputTex = () => tex(512, 128, (g) => { g.fillStyle = "#FFD43B"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#1B1B22"; g.font = `700 76px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⚡ TOWN INPUT", 256, 68); });

// ---------------------------------------------------------------- extra set pieces
const latheTower = () => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const y = i / 12 * 15; const r = 4.2 - 1.4 * Math.sin(Math.PI * Math.min(1, y / 11)) + (y > 11 ? (y - 11) * 0.2 : 0); pts.push(new THREE.Vector2(r, y)); }
  return new THREE.LatheGeometry(pts, 16); };
type X = { root: THREE.Group; panel: THREE.MeshBasicMaterial; win: THREE.MeshBasicMaterial; gateL: THREE.Group; gateR: THREE.Group; steam: THREE.Mesh[]; bus: THREE.Group; screen: THREE.MeshBasicMaterial;
  plug: THREE.Group; dyn: THREE.Group; door: THREE.MeshBasicMaterial; T: { live: THREE.Texture; dead: THREE.Texture };
  leds: THREE.MeshBasicMaterial[]; mineG: THREE.Group; minePlug: THREE.Group; quilt: THREE.Mesh; toast: THREE.Mesh[] };
const buildExtras = (): X => {
  const R0 = new THREE.Group(), dyn = new THREE.Group(); R0.add(dyn);
  const T = { live: panelTex(false), dead: panelTex(true) };
  const panel = new THREE.MeshBasicMaterial({ map: T.live }), win = new THREE.MeshBasicMaterial({ color: "#FFE9A0" }), door = new THREE.MeshBasicMaterial({ color: "#FFF1D2" });
  const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
  const basic = (t: THREE.Texture) => new THREE.MeshBasicMaterial({ map: t });
  // charging panels on every lamp post
  for (let x = -120; x <= 120; x += 16) [1, -1].forEach((s) => { const lx = x + (s > 0 ? 8 : 0); if (s > 0 && Math.abs(lx) < 14) return;
    box(R0, 0.4, 0.6, 0.14, lx, 1.35, s * 5.3 - s * 0.14, "#2B303B"); plane(R0, 0.3, 0.46, lx, 1.35, s * 5.3 - s * 0.215, panel, s > 0 ? Math.PI : 0); });
  // billboard plaza
  box(R0, 12, 0.06, 6, 57, 0.03, -8.5, "#CFC8B8", false);
  [-2.6, 2.6].forEach((dx) => box(R0, 0.3, 9, 0.3, 57 + dx, 4.5, -8.2, "#4A505C"));
  box(R0, 6.8, 3.9, 0.3, 57, 9.6, -8.2, "#22293A"); plane(R0, 6.4, 3.6, 57, 9.6, -8.04, basic(billTex()));
  // shops
  const SHOPS: [number, string, string, string][] = [[66.5, "VOLT MART", "#2E86DE", "#FFFFFF"], [76, "PLUG & PLAY", "#F368E0", "#FFFFFF"], [85.5, "CHARGE CITY", "#10AC84", "#FFFFFF"]];
  const wt = shopWinTex();
  SHOPS.forEach(([x, name, c, fg]) => { const g = new THREE.Group(); g.position.set(x, 0, -9.6); R0.add(g);
    box(g, 7.4, 4.8, 5.5, 0, 2.4, 0, "#F3EDE2"); box(g, 7.8, 0.3, 5.9, 0, 4.95, 0, c); box(g, 6.4, 1.1, 0.24, 0, 4.0, 2.86, c);
    plane(g, 6.0, 0.95, 0, 4.0, 2.99, basic(signTex(name, c, fg))); plane(g, 4.6, 2.3, 0.9, 1.75, 2.77, basic(wt));
    box(g, 1.2, 2.3, 0.12, -2.75, 1.15, 2.78, "#5B6B7A"); const aw = box(g, 7.4, 0.12, 1.3, 0, 3.25, 3.35, c); aw.rotation.x = 0.32; });
  // bus stop
  box(R0, 4.2, 2.5, 0.1, 30, 1.35, -5.8, M("#BFE8FF", 0.2)); box(R0, 4.6, 0.14, 1.6, 30, 2.66, -5.15, "#2B303B");
  [-2.2, 2.2].forEach((dx) => box(R0, 0.12, 2.6, 0.12, 30 + dx, 1.3, -4.45, "#2B303B"));
  box(R0, 3.2, 0.12, 0.55, 30, 0.55, -5.35, "#9C6B3F"); [-1.4, 1.4].forEach((dx) => box(R0, 0.1, 0.5, 0.5, 30 + dx, 0.27, -5.35, "#2B303B"));
  [29, 31].forEach((x) => { box(R0, 0.46, 0.62, 0.06, x, 1.6, -5.72, "#2B303B"); plane(R0, 0.32, 0.48, x, 1.6, -5.685, panel); });
  plane(R0, 1.6, 0.5, 30, 2.3, -5.74, basic(signTex("BUS 42", "#FFC93C", "#1B1B22")));
  // bus
  const bus = new THREE.Group(); R0.add(bus);
  box(bus, 9, 1.3, 2.7, 0, 1.05, 0, "#FFC93C"); box(bus, 9.02, 0.3, 2.72, 0, 0.55, 0, "#2B303B"); box(bus, 9, 0.25, 2.7, 0, 2.75, 0, "#FFC93C");
  [-1, 1].forEach((s) => box(bus, 8.4, 1.3, 0.08, -0.3, 2.05, s * 1.31, M("#2E4A66", 0.3)));
  box(bus, 0.1, 1.35, 2.7, -4.45, 2.05, 0, "#FFC93C");
  [-1, 1].forEach((s) => box(bus, 0.16, 1.4, 0.16, 4.45, 2.05, s * 1.27, "#FFC93C"));
  box(bus, 0.08, 0.3, 2.4, 4.48, 2.6, 0, "#1B1B22"); plane(bus, 1.2, 0.26, 4.53, 2.6, 0, basic(signTex("42", "#1B1B22", "#FFD43B")), Math.PI / 2);
  box(bus, 0.4, 0.7, 0.7, 3.2, 1.05, -0.65, "#3A3F4B"); const wheel = box(bus, 0.08, 0.6, 0.6, 3.9, 1.85, -0.65, "#1B1B22"); wheel.rotation.z = -0.5;
  const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14); [[-3, 1.32], [-3, -1.32], [3, 1.32], [3, -1.32]].forEach(([x, z]) => { const w = new THREE.Mesh(wg, M("#1B1B22")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); bus.add(w); });
  bus.visible = false;
  // power plant
  box(R0, 80, 0.04, 6, -170, 0.02, 0, "#4B505C", false); box(R0, 5, 0.045, 5.5, PX, 0.025, -5.5, "#4B505C", false);
  for (let x = -207; x <= -163; x += 2.2) { if (x > -188 && x < -182) continue; box(R0, 0.14, 2.2, 0.14, x, 1.1, -8.2, "#8E98A4"); }
  [0.6, 1.8].forEach((y) => { box(R0, 19.5, 0.08, 0.08, -197.5, y, -8.2, "#8E98A4"); box(R0, 19.5, 0.08, 0.08, -172.5, y, -8.2, "#8E98A4"); });
  const gate = (px: number, dir: number) => { const g = new THREE.Group(); g.position.set(px, 0, -8.2); R0.add(g);
    box(g, 2.5, 0.1, 0.08, dir * 1.25, 2.1, 0, "#6C7682"); box(g, 2.5, 0.1, 0.08, dir * 1.25, 0.2, 0, "#6C7682");
    for (let k = 0; k <= 5; k++) box(g, 0.07, 2.0, 0.07, dir * k * 0.5, 1.15, 0, "#6C7682"); return g; };
  const gateL = gate(PX - 2.5, 1), gateR = gate(PX + 2.5, -1);
  box(R0, 26, 10, 12, PX, 5, -20, "#9FB0C2"); box(R0, 26.4, 0.4, 12.4, PX, 10.2, -20, "#6D7E91");
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if (!(j === 0 && Math.abs(i - 3.5) < 1)) plane(R0, 1.8, 1.3, PX - 10.5 + i * 3, 4.2 + j * 3, -13.98, win);
  box(R0, 3.2, 4.2, 0.12, PX, 2.1, -13.95, "#2E3642"); plane(R0, 3.2, 3.2, PX + 6.5, 7.8, -13.9, basic(plantSignTex()));
  const tower = new THREE.Mesh(latheTower(), M("#DADFE5")); tower.position.set(PX + 19, 0, -27); tower.castShadow = true; R0.add(tower);
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 18, 12), M("#C7CDD4")); chim.position.set(PX - 15, 9, -25); R0.add(chim);
  box(R0, 1.9, 1.2, 1.9, PX - 15, 15, -25, "#D9534F", false);
  const steam: THREE.Mesh[] = []; for (let i = 0; i < 12; i++) { const s = box(R0, 3 + random(`st${i}`) * 2, 2, 3 + random(`sz${i}`) * 2, PX + 19, 16, -27, M("#FFFFFF", 1), false); steam.push(s); }
  // classroom
  const C0 = new THREE.Group(); C0.position.set(CX, 0, 0); R0.add(C0);
  box(C0, 10, 0.1, 11, 0, 0.05, 0.5, "#D8C3A0", false); box(C0, 10, 7, 0.2, 0, 3.5, -4.6, "#F2E6C9", false); box(C0, 0.2, 7, 11, -4.6, 3.5, 0.5, "#CDE7D3", false); box(C0, 0.2, 7, 11, 4.6, 3.5, 0.5, "#CDE7D3", false);
  box(C0, 5.2, 2.2, 0.08, 0, 2.7, -4.45, "#6E4A2F", false); plane(C0, 5, 2.0, 0, 2.7, -4.4, basic(boardTex()));
  box(C0, 0.06, 0.5, 0.34, -4.48, 1.1, 2.4, "#FFFFFF", false); [2.32, 2.48].forEach((z) => box(C0, 0.03, 0.12, 0.05, -4.45, 1.1, z, "#2B2B33", false));
  const desk = (x: number, z: number) => { box(C0, 1.3, 0.08, 0.8, x, 1.0, z, "#E0B97E"); [[-0.58, -0.33], [0.58, -0.33], [-0.58, 0.33], [0.58, 0.33]].forEach(([a, b]) => box(C0, 0.07, 1.0, 0.07, x + a, 0.5, z + b, "#6C7682"));
    box(C0, 0.7, 0.08, 0.7, x, 0.55, z + 0.78, "#4C8BF5"); box(C0, 0.7, 0.7, 0.08, x, 0.95, z + 1.15, "#4C8BF5"); [[-0.3, 0.5], [0.3, 0.5], [-0.3, 1.06], [0.3, 1.06]].forEach(([a, b]) => box(C0, 0.06, 0.55, 0.06, x + a, 0.27, z + b, "#6C7682")); };
  [-2.2, 0, 2.2].forEach((x) => [-1.4, 0.8].forEach((z) => desk(x, z))); desk(-3.5, 2.4);
  box(C0, 2.2, 0.9, 1.0, 2.6, 0.45, -3.1, "#8B5E3C"); box(C0, 0.7, 0.08, 0.7, 2.6, 0.55, -3.95, "#3A3F4B"); box(C0, 0.7, 0.8, 0.08, 2.6, 0.95, -4.32, "#3A3F4B");
  box(C0, 0.9, 0.9, 0.06, -3.2, 4.6, -4.47, "#FFFFFF", false);
  // pizza shop
  const P0 = new THREE.Group(); P0.position.set(PZ, 0, 0); R0.add(P0);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: checkerTex(), roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.02, 1); fl.receiveShadow = true; P0.add(fl);
  box(P0, 10, 7, 0.2, 0, 3.5, -3.4, "#FFE2C2", false); box(P0, 0.2, 7, 10, -4.6, 3.5, 1, "#FFD0A0", false);
  box(P0, 10, 0.6, 0.22, 0, 1.0, -3.3, "#E74C3C", false);
  box(P0, 5, 1.1, 1.0, 0, 0.55, -0.9, "#C0392B"); box(P0, 5.2, 0.1, 1.2, 0, 1.15, -0.9, "#F4F4F4");
  box(P0, 2.4, 2.4, 1.2, -2.9, 1.2, -2.6, "#8E5B3A"); box(P0, 1.2, 0.7, 0.05, -2.9, 1.25, -1.98, new THREE.MeshBasicMaterial({ color: "#FF8A3C" }));
  box(P0, 3.8, 2.0, 0.08, 1.0, 3.4, -3.25, "#3A2A20", false); plane(P0, 3.6, 1.8, 1.0, 3.4, -3.2, basic(menuTex()));
  // control room
  const K0 = new THREE.Group(); K0.position.set(CR, 0, 0); R0.add(K0);
  box(K0, 14, 0.1, 12, 0, 0.05, 1, "#2A2F3A", false); box(K0, 14, 8, 0.2, 0, 4, -4.6, "#303849", false); box(K0, 0.2, 8, 12, -7, 4, 1, "#2B3242", false); box(K0, 0.2, 8, 12, 7, 4, 1, "#2B3242", false);
  box(K0, 6, 8, 0.2, -4, 4, 6.6, "#2B3242", false); box(K0, 6, 8, 0.2, 4, 4, 6.6, "#2B3242", false); box(K0, 2, 5.2, 0.2, 0, 5.4, 6.6, "#2B3242", false);
  plane(K0, 2.2, 2.9, 0, 1.4, 6.9, door, Math.PI);
  box(K0, 7.8, 4.4, 0.16, 0, 3.4, -4.4, "#0B0D10", false);
  const screen = new THREE.MeshBasicMaterial({ map: screenTex("off") }); plane(K0, 7.4, 4.0, 0, 3.4, -4.31, screen);
  [-2.4, 2.4].forEach((x) => { box(K0, 3, 1.0, 1.0, x, 0.5, -2.6, "#4A5468"); for (let k = 0; k < 6; k++) box(K0, 0.16, 0.06, 0.12, x - 1.1 + k * 0.42, 1.03, -2.4, new THREE.MeshBasicMaterial({ color: k % 3 === 0 ? "#5A2020" : "#203A28" }), false); });
  { const PB = ["#1F1F24", "#F2F2F2", "#E85D9A", "#3FA34D", "#7A5CFF", "#FF8A3D"], prong = M("#C9CED6", 0.3), led = new THREE.MeshBasicMaterial({ color: "#7CFF6B" });
    for (let i = 0; i < 110; i++) { const a = random(`pa${i}`) * Math.PI * 2, r = Math.sqrt(random(`pr${i}`)) * 1.7, hgt = Math.max(0, (1 - r / 1.7)) * 1.25 + random(`ph${i}`) * 0.12;
      const g = new THREE.Group(); g.position.set(4.6 + Math.cos(a) * r, 0.12 + hgt, -2.4 + Math.sin(a) * r * 0.8); g.rotation.set(random(`rx${i}`) * 0.7, random(`ry${i}`) * 6.3, random(`rz${i}`) * 0.7); K0.add(g);
      if (i % 3 === 0) { part(g, rb(0.5, 0.11, 0.28, 0.04), M(PB[i % PB.length], 0.5), 0, 0, 0); part(g, rb(0.03, 0.03, 0.03, 0.01), led, 0.2, 0.06, 0.1); }
      else { part(g, rb(0.22, 0.22, 0.24, 0.05), M(i % 5 === 1 ? "#1F1F24" : "#F4F4F4", 0.45), 0, 0, 0); [-0.05, 0.05].forEach((dx) => part(g, rb(0.025, 0.1, 0.012, 0.005), prong, dx, 0, 0.16).rotation.set(Math.PI / 2, 0, 0)); } }
    for (let i = 0; i < 22; i++) { const a = random(`ca${i}`) * Math.PI * 2, r = 0.3 + random(`cr${i}`) * 1.3, y = 0.2 + Math.max(0, 1 - r / 1.7) * 1.2;
      const c0 = V3(4.6 + Math.cos(a) * r, y, -2.4 + Math.sin(a) * r * 0.8), pts = [0, 1, 2, 3].map((k) => c0.clone().add(V3(Math.cos(a + k * 0.9) * 0.25 * k, 0.08 * Math.sin(k * 2.1), Math.sin(a + k * 0.9) * 0.2 * k)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 5, false), M(i % 2 ? "#F2F2F2" : "#2A2A30", 0.5)); K0.add(m); }
    const pl = new THREE.PointLight("#FFF1D6", 9, 6, 1.6); pl.position.set(4.0, 3.0, -0.8); K0.add(pl); }
  const starM = basic(tex(64, 64, (g) => { g.fillStyle = "#2F80ED"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#FFD43B"; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 12 : 28, aa = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(32 + rr * Math.cos(aa), 32 + rr * Math.sin(aa)); } g.closePath(); g.fill(); }));
  const mkMine = () => { const g = new THREE.Group(); box(g, 0.3, 0.2, 0.38, 0, 0, 0, "#2F80ED"); plane(g, 0.16, 0.16, 0, 0.105, 0, starM, 0, -Math.PI / 2); return g; };
  const mineG = mkMine(); mineG.position.set(4.6, 1.5, -2.4); K0.add(mineG);
  const minePlug = mkMine(); minePlug.position.set(6.62, 1.6, 0.36); minePlug.rotation.set(0, 0, Math.PI / 2); K0.add(minePlug); minePlug.visible = false;
  // town input panel on the right wall, fed by the pile
  box(K0, 0.12, 1.75, 3.4, 6.86, 1.6, -1.0, "#1E2430"); plane(K0, 2.6, 0.62, 6.79, 2.85, -1.0, basic(inputTex()), -Math.PI / 2);
  const leds: THREE.MeshBasicMaterial[] = [];
  [1.15, 1.6, 2.05].forEach((y, r) => [-2.4, -1.94, -1.48, -1.02, -0.56, -0.1, 0.36].forEach((z, c) => { box(K0, 0.06, 0.28, 0.28, 6.78, y, z, "#E8ECF2", false);
    [-0.05, 0.05].forEach((dz) => box(K0, 0.02, 0.09, 0.03, 6.745, y, z + dz, "#2B2B33", false));
    const lm = new THREE.MeshBasicMaterial({ color: c < 6 ? "#3BFF6A" : "#FF3B3B" }); leds.push(lm); box(K0, 0.02, 0.05, 0.05, 6.75, y + 0.18, z + 0.1, lm, false);
    if (c < 6) { const a = V3(4.6 + Math.cos(r * 2.1 + c) * 1.1, 0.5 + random(`cy${r}${c}`) * 0.6, -2.4 + Math.sin(r * 2.1 + c) * 0.8), b = V3(6.72, y, z), m = a.clone().lerp(b, 0.5); m.y = Math.min(a.y, b.y) - 0.25;
      K0.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 16, 0.02, 5, false), M((r + c) % 2 ? "#F2F2F2" : "#2A2A30", 0.5))); } }));
  if (false) plane(K0, 0.16, 0.16, 4.6, 1.605, -2.4, basic(tex(64, 64, (g) => { g.fillStyle = "#2F80ED"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#FFD43B"; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 12 : 28, aa = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(32 + rr * Math.cos(aa), 32 + rr * Math.sin(aa)); } g.closePath(); g.fill(); })), 0, -Math.PI / 2);
  // macro set: phone + wrong cable
  const X0 = new THREE.Group(); X0.position.set(MX, 0, 0); R0.add(X0);
  box(X0, 5, 0.2, 4, 0, 0.9, 0, "#B07A4A"); box(X0, 1.1, 0.12, 2.2, 0, 1.06, -0.2, "#15151A"); plane(X0, 1.0, 2.06, 0, 1.125, -0.2, basic(phoneScrTex()), 0, -Math.PI / 2);
  box(X0, 0.3, 0.06, 0.03, 0, 1.06, 0.905, "#55555F");
  const plug = new THREE.Group(); X0.add(plug);
  box(plug, 0.62, 0.24, 0.34, 0, 0, 0, "#F2F2F2"); [-0.16, 0.16].forEach((dx) => box(plug, 0.1, 0.1, 0.18, dx, 0, -0.25, "#C9A227")); box(plug, 0.1, 0.1, 1.8, 0, 0, 1.05, "#F2F2F2");
  const quilt = box(R0, 2.15, 0.16, 2.0, RX - 2.6, 1.36, -0.25, "#5B8DEF"); quilt.visible = false;
  const TS = new THREE.Group(); TS.position.set(20.6, 0, -4.2); R0.add(TS);
  box(TS, 1.1, 0.08, 0.75, 0, 0.95, 0, "#A86B3C"); [[-0.48, -0.3], [0.48, -0.3], [-0.48, 0.3], [0.48, 0.3]].forEach(([x, z]) => box(TS, 0.07, 0.92, 0.07, x, 0.46, z, "#7B4A28"));
  part(TS, rb(0.56, 0.36, 0.34, 0.08), M("#C9CED6", 0.25), 0, 1.17, 0); [-0.07, 0.07].forEach((dz) => box(TS, 0.4, 0.02, 0.05, 0, 1.355, dz, "#2B2B33", false));
  box(TS, 0.06, 0.06, 0.1, 0.31, 1.12, 0.0, "#2B2B33");
  const toast = [-0.07, 0.07].map((dz) => box(TS, 0.34, 0.28, 0.04, 0, 1.25, dz, "#D9A066"));
  { const a = V3(0.3, 1.1, 0), b = V3(0.9, 0.03, 0.5), m = a.clone().lerp(b, 0.5); m.y = 0.5; TS.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 16, 0.025, 5, false), M("#F2F2F2"))); box(TS, 0.22, 0.16, 0.12, 0.95, 0.08, 0.55, "#F2F2F2"); }
  // big floor in the far sets so nothing floats
  return { root: R0, panel, win, gateL, gateR, steam, bus, screen, plug, dyn, door, T, leds, mineG, minePlug, quilt, toast };
};

// ---------------------------------------------------------------- cast
const L2: Record<string, Look> = {
  gma: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#E58FB0", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  teach: { skin: "#E2B48F", hair: "#4A2E1F", shirt: "#4FA3A5", pants: "#2D3142", long: true, style: "long", glasses: true, pat: "suit" },
  cook: { skin: "#D9A07A", hair: "#222222", shirt: "#FFFFFF", pants: "#34343C", cap: "#FFFFFF" },
  leo: { skin: "#8D5B3E", hair: "#111111", shirt: "#F2994A", pants: "#3A4A5C", style: "messy", pat: "hoodie", iris: "#5A3A1A" },
  dad: { skin: "#EFC29C", hair: "#3B2A20", shirt: "#FF7A1A", pants: "#3C4E66", cap: "#FFD43B", pat: "stripe" },
  driver: { skin: "#C68F65", hair: "#555555", shirt: "#3D7FBF", pants: "#2A2A33", cap: "#23395B" },
  fig: { skin: "#0B0B10", hair: "#0B0B10", shirt: "#0B0B10", pants: "#0B0B10", shoe: "#0B0B10", pat: "hoodie" },
  k1: { skin: "#F6D2B0", hair: "#B5651D", shirt: "#F472B6", pants: "#1E293B", style: "messy", pat: "stripe" },
  k2: { skin: "#C68F65", hair: "#2B1B12", shirt: "#A78BFA", pants: "#475569", long: true, style: "long", pat: "hoodie" },
  k3: { skin: "#E8B48C", hair: "#E0B341", shirt: "#34D399", pants: "#334155", style: "spiky", pat: "plaid" },
  k4: { skin: "#8D5B3E", hair: "#111111", shirt: "#FFD166", pants: "#3F3F46", long: true, style: "bob" },
};
const NPCL: Look[] = [
  { skin: "#E8B48C", hair: "#E0B341", shirt: "#34D399", pants: "#334155", long: true, style: "long", pat: "stripe" }, { skin: "#8D5B3E", hair: "#111111", shirt: "#FFD166", pants: "#3F3F46", style: "messy", pat: "hoodie" },
  { skin: "#F6D2B0", hair: "#B5651D", shirt: "#F472B6", pants: "#1E293B", style: "bob", pat: "plaid" }, { skin: "#C68F65", hair: "#2B1B12", shirt: "#7DD3FC", pants: "#475569", cap: "#FF4D4D" },
  { skin: "#F2C9A0", hair: "#555555", shirt: "#A78BFA", pants: "#2D3142", pat: "suit", glasses: true }, { skin: "#B07A55", hair: "#1A1A1A", shirt: "#FF8A5B", pants: "#2A2A33", long: true },
  { skin: "#EAC29E", hair: "#7A4A2C", shirt: "#4ADE80", pants: "#374151", cap: "#2F80ED" }, { skin: "#9C6644", hair: "#0F0F0F", shirt: "#E879F9", pants: "#1F2937", style: "spiky", pat: "hoodie" },
];
type Rigs = Record<string, Rig> & { npc: Rig[] };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
type Env = { sky: string; sun: number; sunC: string; hemi: number; fogN: number; fogF: number; gK: number; gR: number; gC: [number, number] };
const DAY: Env = { sky: "#8FD3FF", sun: 2.3, sunC: "#FFF4DE", hemi: 1.25, fogN: 45, fogF: 150, gK: 0, gR: 0, gC: [0, 0] };

// ---------------------------------------------------------------- staging
const walkPose = (x: number, z: number, ry: number, f: number, rate: number, A: number, pct: number | string, extra: Partial<Pose> = {}): Pose => ({ x, z, ry, ph: f * rate, A, pct: pct as number, ...extra });
const stage = (f: number, R: Rigs, X: X, B: { brick: THREE.Material }) => {
  const sh = shotAt(f), { k, t, u } = sh; let env: Env = { ...DAY };
  const all = [...Object.entries(R).filter(([n]) => n !== "npc").map(([, r]) => r as Rig), ...R.npc];
  all.forEach((r) => { r.root.visible = false; r.root.scale.setScalar(1); r.root.rotation.x = 0; r.hL.children.forEach((c) => (c.visible = false)); r.hR.children.forEach((c) => (c.visible = false)); (r.bat.material as THREE.SpriteMaterial).depthTest = true; });
  X.dyn.children.forEach((c) => (c.visible = false)); X.bus.visible = false;
  R.me.legs.forEach((l) => (l.material = pantsMat(R.me.look.pants)));
  const show = (r: Rig, p: Pose) => { r.root.visible = true; pose(r, p); r.root.updateMatrixWorld(true); };
  const prop = (r: Rig, side: "L" | "R", name: string) => { const h = side === "L" ? r.hL : r.hR; h.children.forEach((c) => { if (c.name === name) c.visible = true; }); r.root.updateMatrixWorld(true); };
  const hand = (r: Rig, side: "L" | "R") => { const v = V3(0, 0, 0); (side === "L" ? r.hL : r.hR).getWorldPosition(v); return v; };
  let ci = 0;
  const cable = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.35, col = "#F2F2F2") => { let m = X.dyn.children[ci] as THREE.Mesh; if (!m) { m = new THREE.Mesh(new THREE.BufferGeometry(), M(col)); m.castShadow = true; X.dyn.add(m); }
    ci++; const mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - sag; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 20, 0.022, 5, false); m.material = M(col); m.visible = true; };
  const blink = (rate: number) => (Math.sin(f * rate) > -0.2 ? 1 : 0.25);
  const npcWalk = (list: [number, number, number, number, number][], g = 0) => list.forEach(([i, x0, z, v, pct]) => { const x = x0 + v * (f - g); show(R.npc[i], walkPose(x, z, v > 0 ? Math.PI / 2 : -Math.PI / 2, f + i * 7, 0.22, 0.55, pct)); });
  const PANEL_DEAD = f >= 1875; X.panel.map = PANEL_DEAD && !(k === "DROP" && Math.sin(f * 1.3) > 0.3) ? X.T.dead : X.T.live; X.panel.needsUpdate = true;
  const day = f < 2156; X.win.color.set(f < 2156 ? "#FFE9A0" : "#1A2230");
  X.steam.forEach((s, i) => { const ph = ((f * 0.012 + i / 12) % 1); s.position.set(PX + 19 + Math.sin(i * 2.3) * 1.5, 15 + ph * 14, -27 + Math.cos(i * 1.7) * 1.5); s.scale.setScalar(1); s.scale.set(3 + ph * 4, 2 + ph * 2, 3 + ph * 4); s.visible = day; });
  const open = f >= 2156 ? 1 : 0; X.gateL.rotation.y = open * 1.35; X.gateR.rotation.y = -open * 1.35;
  let cam: Cam = { p: V3(0, 2, 10), l: V3(0, 1.5, 0), fov: 40 };
  const me = R.me;

  if (k === "HOOK") { const tt = ease(Math.min(1, f / 100)), up = sm(44, 56, f) * (1 - sm(98, 108, f));
    show(me, { x: 0, z: 4.25, ry: Math.PI / 2, pct: 87, A: 0, expr: "happy", shR: [0, lerp(0.07, 2.55, up)], shL: [0, -0.07 - 0.05 * Math.sin(f * 0.2)], nod: -0.05 * up, batS: 1 + 0.18 * sm(80, 90, f) * (1 - sm(98, 106, f)) });
    me.body.position.y = 0.03 * Math.abs(Math.sin(f * 0.18));
    npcWalk([[0, -7, -3.9, 0.035, 63], [1, 8.5, -4.6, -0.03, 31], [2, -12, 4.6, 0.04, 92], [3, 11, -4.6, -0.032, 12], [4, -3, -4.5, -0.028, 47], [5, 16, -3.9, -0.03, 78]]);
    cam = { p: V3(lerp(17, 5.6, tt), lerp(3.8, 2.9, tt), lerp(0.6, 4.4, tt)), l: V3(lerp(-2, 0, tt), lerp(2.0, 2.35, tt), lerp(2.2, 4.25, tt)), fov: 40 }; }
  else if (k === "RUN") { const x = -15 + t * 0.55, j = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 2.0) / 4.6))));
    show(R.run, { x, z: -4.25, y: j * 1.75, ry: Math.PI / 2, ph: f * 0.7, A: j > 0.02 ? 0.55 : 1.05, arm: 1.1, lean: 0.28, pct: 100, expr: "grin", bob: 0.12, batS: 1 + 0.06 * Math.sin(f * 0.5) });
    if (j > 0.02) { R.run.hipL.rotation.x = -0.9; R.run.hipR.rotation.x = 0.5; }
    cam = { p: V3(x - 1.0, 2.4, 3.2), l: V3(x + 0.6, 1.9, -4.25), fov: 44 }; }
  else if (k === "SLOW") { const x = 27 - t * 0.018;
    show(R.slow, { x, z: -4.25, ry: -Math.PI / 2, ph: f * 0.13, A: 0.32, arm: 0.5, lean: 0.16, nod: 0.3, pct: 20, expr: "grumpy", bob: 0.03 });
    cam = { p: V3(x - lerp(7.2, 5.4, u), 2.05, lerp(-1.4, -2.0, u)), l: V3(x, 1.75, -4.25), fov: 40 }; }
  else if (k === "GRAY") { const tt = ease(sm(266, 336, f));
    show(R.low, { x: -34, z: -4.75, y: -0.16, ry: 0, sit: true, A: 0, lean: 0.2, nod: 0.42, pct: 1, batO: blink(0.5), expr: "tired", shL: [-0.55, -0.12], shR: [-0.55, 0.12] });
    [0, 1, 2].forEach((i) => { const x = -40 + i * 5 + t * 0.03 * (i === 1 ? -1 : 1); show(R.npc[i], walkPose(x, i === 1 ? 4.4 : i === 2 ? 4.6 : -3.6, i === 1 ? -Math.PI / 2 : Math.PI / 2, f + i * 5, 0.2, 0.5, [63, 31, 92][i], { batO: 1 - sm(300, 322, f) })); });
    env = { ...env, gK: 1, gR: lerp(0, 70, Math.pow(sm(276, 328, f), 1.3)), gC: [-34, -4.9] };
    cam = { p: V3(lerp(-33.0, -31.5, tt), lerp(2.3, 9.5, tt), lerp(1.4, 5.2, tt)), l: V3(-34, lerp(1.4, 0.8, tt), -4.9), fov: lerp(40, 48, tt) }; }
  else if (k === "ZERO") {
    [[0, 54.2, -1.8], [1, 56.4, -2.6], [2, 58.6, -1.6], [3, 60.2, -2.9], [4, 53.0, 0.4], [5, 59.6, 0.2]].forEach(([i, x, z], n) => show(R.npc[i], { x, z, ry: Math.PI + (n % 2 ? 0.15 : -0.15), A: 0, nod: -0.35, pct: [63, 31, 92, 12, 47, 78][n], expr: "worried" }));
    const turn = sm(404, 418, f); show(R.npc[6], { x: 58.4, z: 1.6, ry: lerp(Math.PI, 0.35, turn), A: 0, pct: 55, expr: "worried", nod: lerp(-0.3, 0, turn), shL: [0, -0.07 - 0.45 * sm(418, 428, f)], shR: [0, 0.07 + 0.45 * sm(418, 428, f)] });
    const tw = ease(sm(398, 414, f)); cam = { p: V3(lerp(55.3, 57.4, tw), lerp(1.5, 2.2, tw), lerp(5.4, 5.6, tw)), l: V3(lerp(57, 58.4, tw), lerp(7.6, 2.0, tw), lerp(-8.2, 1.6, tw)), fov: 42 }; }
  else if (k === "CHG" || k === "LAMP") {
    const chargers: [number, number, number, number][] = [[0, -8, -1, 61], [1, -24, -1, 34], [2, -32, 1, 72]];
    chargers.forEach(([i, lx, s, pct]) => { const r = R.npc[i]; show(r, { x: lx - s * 0.95 * (s < 0 ? 1 : -1) * 0 + (s < 0 ? -0.95 : 0.95), z: s * 4.5, ry: s < 0 ? 0 : Math.PI, A: 0, pct: k === "LAMP" && i === 0 ? Math.min(64, 61 + Math.floor(t / 12)) : pct, expr: "happy", shR: [-0.75, 0.07], nod: 0.25 });
      prop(r, "R", "phone"); cable(hand(r, "R").add(V3(0, -0.1, 0)), V3(lx, 1.2, s * 5.3 - s * 0.22), 0.5, "#F2F2F2"); });
    if (k === "CHG") { npcWalk([[3, -30, 3.9, 0.03, 44], [4, -12, -3.7, -0.03, 81], [5, -20, 4.6, 0.035, 26]], 465);
      const tt = ease(u); cam = { p: V3(lerp(-44, -16, tt), lerp(10, 6.5, tt), lerp(2.5, 1.5, tt)), l: V3(lerp(-30, -8, tt), 1.0, lerp(-2.5, -3.5, tt)), fov: 44 }; }
    else cam = { p: V3(lerp(-6.0, -6.3, u), 2.0, lerp(0.8, 0.3, u)), l: V3(-8.5, 1.45, -5.0), fov: 40 }; }
  else if (k === "BUS" || k === "BUSD") { const dead = k === "BUSD";
    [[6, 29.2, "R", 52], [7, 30.8, "L", 38]].forEach(([i, x, side, pct]) => { const r = R.npc[i as number];
      show(r, { x: x as number, z: -5.15, y: -0.16, ry: 0, sit: true, A: 0, pct: dead ? (i === 6 ? 3 : 5) : pct as number, batO: dead ? blink(0.45) : 1, expr: dead ? "tired" : "happy", lean: dead ? 0.3 : 0.05, nod: dead ? 0.45 : 0.2,
        shR: side === "R" ? [-0.8, 0.07] : [-0.4, 0.1], shL: side === "L" ? [-0.8, -0.07] : [-0.4, -0.1] });
      prop(r, side as "L" | "R", "phone"); cable(hand(r, side as "L" | "R").add(V3(0, -0.1, 0)), V3(i === 6 ? 29 : 31, 1.4, -5.68), 0.45, "#1F1F24"); });
    cam = dead ? { p: V3(lerp(33.4, 33.0, u), 2.3, lerp(1.8, 1.3, u)), l: V3(30, 1.3, -5.3), fov: 40 } : { p: V3(lerp(33.6, 33.2, u), 2.2, lerp(1.6, 1.0, u)), l: V3(30, 1.4, -5.3), fov: 40 }; }
  else if (k === "GMA") { const x = 10 + t * 0.02;
    show(R.gma, walkPose(x, 4.25, Math.PI / 2, f, 0.14, 0.3, 58, { expr: "happy", arm: 0.25, shL: [0.05, -0.12] })); prop(R.gma, "L", "purse");
    cam = { p: V3(x + lerp(4.8, 4.2, u), lerp(1.7, 1.9, u), 0.9), l: V3(x, lerp(1.3, 1.85, sm(640, 670, f)), 4.25), fov: 40 }; }
  else if (k === "CLASS" || k === "OUTLET" || k === "TEACH") {
    const seat = (r: Rig, x: number, z: number, pct: number, ex: Pose["expr"] = "happy", extra: Partial<Pose> = {}) => show(r, { x: CX + x, z: z + 0.78, y: -0.16, ry: Math.PI, sit: true, A: 0, pct, expr: ex, shL: [-0.7, -0.07], shR: [-0.7, 0.07], ...extra });
    const tired = k === "TEACH";
    if (k === "CLASS") { seat(R.k1, -2.2, -1.4, 74); seat(R.k3, 2.2, -1.4, 91); seat(R.k4, -2.2, 0.8, 58, "worried"); }
    if (k !== "TEACH") seat(me, 0, 0.8, 61, k === "CLASS" ? "worried" : "happy", { batS: 1 + 0.2 * sm(716, 724, f) * (1 - sm(745, 755, f)) });
    seat(R.k2, -3.5, 2.4, tired ? 6 : 43, "worried", { shL: [-0.95, -0.1] }); prop(R.k2, "L", "phone"); cable(hand(R.k2, "L").add(V3(0, -0.1, 0)), V3(CX - 4.45, 1.1, 2.4), 0.3, "#F2F2F2");
    if (k === "TEACH") { show(R.teach, { x: CX + 2.6, z: -3.95, y: -0.16, ry: 0, sit: true, A: 0, pct: 4, batO: blink(0.45), expr: "tired", lean: 0.4, nod: 0.35, shL: [-1.2, -0.2], shR: [-1.2, 0.2] });
      cam = { p: V3(CX + lerp(1.0, 1.3, u), 2.4, lerp(0.8, 0.4, u)), l: V3(CX + 2.6, 1.6, -3.6), fov: 42 }; }
    else { show(R.teach, { x: CX + 1.05, z: 1.45, ry: -Math.PI / 2, A: 0, pct: 88, expr: "happy", shR: [-1.35, 0.07] }); prop(R.teach, "R", "scanner");
      cam = k === "CLASS" ? { p: V3(CX + lerp(-0.6, -0.2, ease(u)), 3.4, lerp(-3.9, -3.5, ease(u))), l: V3(CX + 0.4, 1.4, 1.3), fov: 44 }
        : { p: V3(CX + lerp(-0.8, -1.1, u), 2.6, lerp(-0.8, -0.4, u)), l: V3(CX - 3.9, 1.3, 2.7), fov: 40 }; } }
  else if (k === "BANK" || k === "PIZZA") { const swap = f >= 935;
    show(me, { x: PZ, z: 0.4, ry: Math.PI, A: 0, pct: 74, expr: swap ? "grin" : "happy", shR: [lerp(-0.2, k === "BANK" ? -2.3 : -1.45, sm(820, 830, f)), 0.07] }); prop(me, "R", swap ? "pizza" : "bank");
    show(R.cook, { x: PZ, z: -2.0, ry: 0, A: 0, pct: 95, expr: "happy", shR: k === "PIZZA" ? [-1.45, 0.07] : [0, 0.07] }); if (k === "PIZZA") prop(R.cook, "R", swap ? "bank" : "pizza");
    cam = k === "BANK" ? { p: V3(PZ + lerp(7.0, 6.6, u), 2.6, 0.4), l: V3(PZ, 2.0, -0.2), fov: 42 } : { p: V3(PZ + lerp(6.6, 6.2, u), 2.2, -0.8), l: V3(PZ, 1.75, -0.8), fov: 42 }; }
  else if (k === "PLANT" || k === "DAD") {
    if (k === "DAD") { show(R.dad, { x: PX + 0.4, z: -5.6, ry: -0.15, A: 0, pct: 100, expr: f > 1031 ? "grin" : "happy", shR: [lerp(0, -2.1, sm(1028, 1040, f)), lerp(0.07, 0.25, sm(1028, 1040, f))] });
      cam = { p: V3(PX + lerp(-1.6, -0.9, ease(u)), 2.0, lerp(0.8, -1.4, ease(u))), l: V3(PX + 0.3, 2.1, -5.6), fov: 40 }; }
    else cam = { p: V3(lerp(-160, -163, u), lerp(3.4, 3.8, u), lerp(15, 13, u)), l: V3(PX + 4, 7, -20), fov: 46 }; }
  else if (k === "ROOM" || k === "PLUG" || k === "FACE") { const face = k === "FACE", kk = sm(1212, 1219, f);
    show(me, { x: RX + 0.2, z: 0.3, ry: face ? lerp(1.5, 0, kk) : 1.5, pct: 23, batO: blink(0.45), A: 0, expr: face ? (f < 1216 ? "worried" : "shocked") : "worried",
      shL: face ? [0, lerp(-0.07, -1.05, kk)] : [0, -0.07], shR: face ? [0, lerp(0.07, 1.05, kk)] : [0, 0.07], nod: face ? -0.04 : 0.12, turnHead: face ? 0 : 0.35 });
    if (k === "ROOM") cam = { p: V3(RX - 0.6 + u * 0.3, 2.7, lerp(7.2, 6.4, u)), l: V3(RX + 0.4, 1.4, -1.4), fov: 40 };
    else if (k === "PLUG") { const tt = ease(u); cam = { p: V3(RX + 1.75, lerp(1.75, 1.5, tt), lerp(-0.2, -0.95, tt)), l: V3(RX + 1.7, 1.05, -2.6), fov: 40 }; }
    else { const tt = ease(Math.min(1, t / 30)), s2 = t > 3 && t < 16 ? (random(`sx${f}`) - 0.5) * 0.06 : 0; cam = { p: V3(RX + 0.2 + s2, lerp(2.3, 2.42, tt) + s2, lerp(4.6, 2.55, tt)), l: V3(RX + 0.2, 2.2, 0.3), fov: 40 }; } }
  else if (k === "WALK") { const x = -42 + t * 0.035;
    show(me, walkPose(x, 4.25, Math.PI / 2, f, 0.2, 0.5, 23, { expr: f > 1301 ? "grin" : "happy", batS: 1 + 0.2 * sm(1266, 1274, f) * (1 - sm(1295, 1303, f)) }));
    npcWalk([[1, -48, -3.9, 0.03, 66], [3, -30, -4.6, -0.03, 39]], 1252);
    cam = { p: V3(x + lerp(5.5, 4.2, u), 2.1, 1.6), l: V3(x, 1.85, 4.25), fov: 40 }; }
  else if (k.startsWith("SHOP")) {
    if (k === "SHOP1") { show(me, { x: 66.5, z: -4.7, ry: Math.PI, A: 0, pct: 21, expr: "worried", turnHead: -0.5 * sm(1420, 1430, f) });
      cam = { p: V3(lerp(69.8, 69.2, u), 2.2, lerp(0.8, 0.3, u)), l: V3(66.3, 2.4, -6.9), fov: 42 }; }
    else if (k === "SHOP2") cam = { p: V3(76, 2.6, lerp(-0.2, -1.0, u)), l: V3(76, 2.3, -6.9), fov: 42 };
    else if (k === "SHOP3") cam = { p: V3(lerp(83, 83.6, u), 2.4, -0.8), l: V3(85.5, 2.3, -6.9), fov: 42 };
    else { show(me, { x: 85.5, z: -4.6, ry: 0, A: 0, pct: 20, expr: "shocked", shL: [0, -0.9], shR: [0, 0.9] }); cam = { p: V3(85.5, 2.35, lerp(-1.5, -2.2, ease(Math.min(1, t / 14)))), l: V3(85.5, 2.25, -4.6), fov: 40 }; } }
  else if (k === "LUNCH") { const x = -50 - t * 0.015, brick = f >= 1600;
    show(me, walkPose(x, 4.25, -Math.PI / 2, f, 0.09, 0.25, 12, { expr: "tired", lean: 0.12, nod: 0.25, arm: 0.6, batO: blink(0.4) }));
    if (brick) me.legs.forEach((l) => (l.material = B.brick));
    const dn = sm(1592, 1612, f); cam = { p: V3(x - lerp(5.6, 3.4, dn), lerp(1.9, 0.9, dn), lerp(1.4, 2.1, dn)), l: V3(x, lerp(1.6, 0.65, dn), 4.25), fov: 40 }; }
  else if (k === "LEO") {
    show(me, { x: -70, z: 4.25, ry: Math.PI / 2, A: 0, pct: 11, expr: "worried", batO: blink(0.4) });
    show(R.leo, { x: -68.7, z: 4.25, ry: -Math.PI / 2, A: 0, pct: 69, expr: "happy", shL: [lerp(0, -1.25, sm(1665, 1680, f)), -0.07] }); prop(R.leo, "L", "cable");
    cam = { p: V3(-69.35, 2.1, lerp(-2.6, -2.1, u)), l: V3(-69.35, 1.7, 4.25), fov: 44 }; }
  else if (k === "FIT") { const z0 = lerp(2.6, 1.2, ease(sm(1712, 1730, f))), bump = f > 1730 && f < 1746 ? Math.abs(Math.sin((f - 1730) * 0.9)) * 0.12 : 0;
    X.plug.position.set(0, 1.06, z0 + bump); X.plug.rotation.y = f > 1730 ? Math.sin(f * 1.1) * 0.06 * (1 - sm(1740, 1750, f)) : 0;
    cam = { p: V3(MX + 1.1, 2.9, 3.1), l: V3(MX, 1.0, 0.3), fov: 40 }; }
  else if (k === "NOTICE" || k === "DROP") {
    const drop = (p0: number) => k === "DROP" ? Math.max(1, Math.round(p0 - 34 * sm(1880, 1934, f))) : p0;
    if (k === "NOTICE") { show(me, { x: -20, z: 4.25, ry: Math.PI, A: 0, pct: 9, batO: blink(0.4), expr: "worried", turnHead: sm(1790, 1800, f) * Math.sin((f - 1790) * 0.09) * 0.6 * (1 - sm(1832, 1840, f)) });
      npcWalk([[0, -26, -3.9, 0.012, 38], [1, -12, -4.6, -0.012, 29], [2, -27, 4.6, 0.012, 33], [4, -13, 3.9, -0.012, 24]], 1761);
      R.npc.forEach((r) => { if (r.root.visible) { r.body.rotation.x = 0.15; r.neck.rotation.x = 0.3; } });
      const pb = sm(1836, 1862, f); cam = { p: V3(-20, lerp(2.0, 3.6, pb), lerp(0.4, -2.2, pb)), l: V3(-20, lerp(2.0, 1.4, pb), 4.25), fov: lerp(40, 48, pb) }; }
    else { npcWalk([[0, -18, -3.9, 0.012, drop(91)], [1, -6, -4.6, -0.012, drop(76)], [2, -22, 4.6, 0.012, drop(64)], [3, -9, 3.9, -0.012, drop(55)], [4, -14, -4.4, 0.01, drop(83)], [5, -2, 4.4, -0.01, drop(70)]], 1875);
      env = { ...env, gK: 0.55 * sm(1880, 1934, f), gR: 999, gC: [0, 0] };
      cam = { p: V3(lerp(-2, -6, u), lerp(8.5, 9.5, u), 4.6), l: V3(lerp(-12, -14, u), 0, -1), fov: 46 }; } }
  else if (k === "DRIVER") { const bx = -8 + t * 0.02; X.bus.visible = true; X.bus.position.set(bx, 0, -1.5);
    show(R.driver, { x: bx + 3.3, z: -2.15, y: 0.45, ry: Math.PI / 2, sit: true, A: 0, pct: 9, batO: blink(0.45), expr: "tired", lean: 0.25, nod: 0.45, shL: [-1.1, -0.1], shR: [-1.1, 0.1] });
    (R.driver.bat.material as THREE.SpriteMaterial).depthTest = false;
    cam = { p: V3(bx + lerp(8.0, 7.2, u), 2.3, lerp(-0.2, -0.6, u)), l: V3(bx + 3.5, 2.05, -1.9), fov: 40 }; }
  else if (k === "LAMPD") cam = { p: V3(lerp(-7.0, -7.3, u), 1.55, lerp(-3.0, -3.4, u)), l: V3(-8.05, 1.38, -5.2), fov: 40 };
  else if (k === "RUNP") { const x = -140 - t * 0.12; env = { ...env, sky: "#F2A06B", sun: 1.5, sunC: "#FFB37A", hemi: 0.85, fogN: 40, fogF: 120 };
    show(me, walkPose(x, 1.2, -Math.PI / 2, f, 0.5, 0.85, 7, { arm: 1.0, lean: 0.18, expr: "worried", batO: blink(0.4) }));
    cam = { p: V3(x + lerp(4.5, 5.2, u), 2.3, 3.8), l: V3(x - 7, 2.0, -1), fov: 42 }; }
  else if (k === "GATE" || k === "DARK") { env = { ...env, sky: k === "GATE" ? "#9C6A8A" : "#4A3E66", sun: 0.9, sunC: "#C79AFF", hemi: 0.6, fogN: 35, fogF: 110 };
    if (k === "GATE") { show(me, { x: PX + 0.2, z: -5.2, ry: Math.PI, A: 0, pct: 6, batO: blink(0.4), expr: "worried" }); cam = { p: V3(PX + lerp(1.8, 1.4, u), 1.9, lerp(1.4, 0.6, u)), l: V3(PX, 2.6, -10), fov: 42 }; }
    else { const z = -5.6 - t * 0.035; show(me, walkPose(PX, z, Math.PI, f, 0.15, 0.35, 6, { expr: "worried", batO: blink(0.4) })); cam = { p: V3(PX + 1.3, 2.3, z + 5.5), l: V3(PX, 2.6, z - 5), fov: 42 }; } }
  else if (k === "CTRL" || k.startsWith("SCREEN") || k === "PILE" || k === "STEPS" || k === "ONE") {
    env = { ...env, sky: "#06070A", sun: 0.35, sunC: "#9FB8FF", hemi: 0.35, fogN: 60, fogF: 200 };
    const scr: ScrState = f < 2510 ? "off" : f < 2617 ? "bat" : f < 2661 ? "town" : "two"; X.screen.map = screenTex(scr, Math.sin(f * 0.45) > -0.2); X.screen.needsUpdate = true;
    const myPct = AVM.on ? 1 : f >= 2941 ? 1 : f >= 2860 ? 2 : 3;
    const mz = k === "CTRL" ? lerp(4.6, 1.6, ease(u)) : 1.6;
    show(me, k === "CTRL" ? walkPose(CR, mz, Math.PI, f, 0.15, 0.35 * (1 - sm(2480, 2495, f)), 3, { expr: "worried", batO: blink(0.4) })
      : { x: CR, z: 1.6, ry: Math.PI, A: 0, pct: myPct, batO: AVM.on ? 0 : myPct === 1 ? blink(0.6) : blink(0.4), batS: 1 + 0.35 * sm(2941, 2947, f), expr: AVM.on ? "grin" : f >= 2870 ? "shocked" : "worried",
        turnHead: k === "PILE" ? -0.6 * sm(2680, 2700, f) : 0 });
    if (k === "STEPS" || k === "ONE") { const fz = lerp(7.6, 6.2, sm(2850, 2890, f)); show(R.fig, { x: CR, z: fz, ry: Math.PI, A: f < 2890 ? 0.3 : 0, ph: f * 0.12, pct: "??%" as unknown as number, expr: "none", batO: k === "ONE" ? 0 : 1 }); R.fig.root.scale.setScalar(1.15); }
    if (k === "CTRL") cam = { p: V3(CR + 2.2, 2.8, 6.2), l: V3(CR + 0.2, 1.9, 0.6), fov: 44 };
    else if (k === "SCREEN") cam = { p: V3(CR + lerp(1.1, 0.8, u), 2.75, lerp(4.4, 3.7, u)), l: V3(CR, 3.1, -4.2), fov: 44 };
    else if (k === "SCREENB") cam = { p: V3(CR + 0.35, 2.35, lerp(-0.4, -0.1, u)), l: V3(CR, 2.25, 1.6), fov: 40 };
    else if (k === "SCREENC") { const tt = ease(u); cam = { p: V3(CR + 0.2, 3.3, lerp(0.6, -0.6, tt)), l: V3(CR, 3.35, -4.3), fov: 42 }; }
    else if (k === "PILE") { const tt = ease(sm(2676, 2700, f)), t2 = ease(sm(2772, 2800, f)); cam = { p: V3(CR + lerp(2.2, lerp(3.7, 4.45, t2), tt), lerp(2.3, lerp(2.0, 2.05, t2), tt), lerp(1.8, lerp(0.0, -1.55, t2), tt)), l: V3(CR + 4.6, lerp(1.0, 1.5, t2), -2.4), fov: 40 }; }
    else if (k === "STEPS") cam = { p: V3(CR + 1.0, 2.25, lerp(-1.1, -0.8, u)), l: V3(CR + 0.2, 2.2, 2.4), fov: 42 };
    else { const tt = ease(Math.min(1, t / 40)); cam = { p: V3(CR + lerp(0.7, 0.45, tt), 2.5, lerp(-1.1, -0.6, tt)), l: V3(CR, 2.6, 1.6), fov: 40 }; if (AVM.on) cam = { p: V3(CR + 0.35, 2.45, -1.3), l: V3(CR, 2.35, 1.6), fov: 40 };
      env = { ...env, gK: sm(2941, 2970, f), gR: 999, gC: [0, 0] }; } }
  else if (k === "END") cam = { p: V3(CR, 2.5, 0.3), l: V3(CR, 2.6, 1.6), fov: 40 };
  return { cam, env, k };
};


// ---------------------------------------------------------------- new shots (the ending)
type PtCfg = { i: number; c: string; p: THREE.Vector3 } | null;
const nstage = (f: number, sg: SegAt, R: Rigs, X: X) => {
  const { k, t, u } = sg; let env: Env = { ...DAY }; let pt: PtCfg = null;
  const all = [...Object.entries(R).filter(([n]) => n !== "npc").map(([, r]) => r as Rig), ...R.npc];
  all.forEach((r) => { r.root.visible = false; r.root.scale.setScalar(1); r.root.rotation.x = 0; r.hL.children.forEach((c) => (c.visible = false)); r.hR.children.forEach((c) => (c.visible = false)); (r.bat.material as THREE.SpriteMaterial).depthTest = true; });
  X.dyn.children.forEach((c) => (c.visible = false)); X.bus.visible = false;
  R.me.legs.forEach((l) => (l.material = pantsMat(R.me.look.pants)));
  const show = (r: Rig, p: Pose) => { r.root.visible = true; pose(r, p); r.root.updateMatrixWorld(true); };
  const prop = (r: Rig, side: "L" | "R", name: string) => { const h = side === "L" ? r.hL : r.hR; h.children.forEach((c) => { if (c.name === name) c.visible = true; }); r.root.updateMatrixWorld(true); };
  const hand = (r: Rig, side: "L" | "R") => { const v = V3(0, 0, 0); (side === "L" ? r.hL : r.hR).getWorldPosition(v); return v; };
  let ci = 0;
  const cable = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.35, col = "#F2F2F2") => { let m = X.dyn.children[ci] as THREE.Mesh; if (!m) { m = new THREE.Mesh(new THREE.BufferGeometry(), M(col)); m.castShadow = true; X.dyn.add(m); }
    ci++; const mid = a.clone().lerp(b, 0.5); mid.y = Math.min(a.y, b.y) - sag; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 20, 0.022, 5, false); m.material = M(col); m.visible = true; };
  const blink = (rate: number) => (Math.sin(f * rate) > -0.2 ? 1 : 0.25);
  const npcWalk = (list: [number, number, number, number, number | string][], g = 0, A = 0.55) => list.forEach(([i, x0, z, v, pct]) => { const x = x0 + v * (f - g); show(R.npc[i], walkPose(x, z, v > 0 ? Math.PI / 2 : -Math.PI / 2, f + i * 7, 0.22, A, pct)); });
  // world state: the town comes back on at "the lights came back on"
  const lit = k === "WRONG" ? f < 1322 : f >= 4612;
  X.panel.map = lit ? X.T.live : X.T.dead; X.panel.needsUpdate = true; X.win.color.set(lit ? "#FFE9A0" : "#1A2230");
  X.steam.forEach((s, i) => { const ph = ((f * 0.012 + i / 12) % 1); s.position.set(PX + 19 + Math.sin(i * 2.3) * 1.5, 15 + ph * 14, -27 + Math.cos(i * 1.7) * 1.5); s.scale.set(3 + ph * 4, 2 + ph * 2, 3 + ph * 4); s.visible = lit; });
  X.gateL.rotation.y = 1.35; X.gateR.rotation.y = -1.35;
  X.mineG.visible = f < 3884; X.minePlug.visible = f >= 4178; X.quilt.visible = k === "BED";
  X.leds.forEach((m, i) => { const c = i % 7, r = Math.floor(i / 7); const on = c < 6 || (c === 6 && r === 1 && f >= 4180) || (c === 6 && r !== 1 && f >= 4384); m.color.set(on ? "#3BFF6A" : "#FF3B3B"); });
  X.door.color.set(f >= 4252 && f < 4672 ? "#FFF6DC" : "#3A3F4C");
  const pop = sm(5221, 5229, f) * (1 - sm(5236, 5252, f) * 0.35); X.toast.forEach((m, i) => { m.position.y = 1.25 + 0.75 * pop + i * 0.04 * pop; m.rotation.z = (i ? 0.25 : -0.2) * pop; });
  const scrN = (n: number) => { X.screen.map = screenNum(n, Math.sin(f * 0.45) > -0.2); X.screen.needsUpdate = true; };
  const townN = f < 4181 ? 2 : f < 4532 ? 3 : f < 4542 ? Math.round(lerp(3, 10, sm(4532, 4542, f))) : f < 4552 ? 10 : f < 4566 ? 5 * Math.round(lerp(2, 10, sm(4552, 4566, f))) : f < 4579 ? 50 : 5 * Math.round(lerp(10, 20, sm(4579, 4595, f)));
  scrN(townN);
  const me = R.me, dad = R.dad; let cam: Cam = { p: V3(0, 2, 10), l: V3(0, 1.5, 0), fov: 40 };
  const myPct: number = f >= 4742 ? 0 : 1, myBat = { pct: myPct, batO: myPct === 1 ? blink(0.6) : 1, batS: f >= 4742 ? 1 + 0.35 * (1 - sm(4742, 4752, f)) : 1 };
  const gK = f < 4579 ? 0.5 : 0.5 * (1 - sm(4579, 4600, f));
  const CRN: Env = { ...env, sky: "#06070A", sun: 0.35, sunC: "#9FB8FF", hemi: 0.42, fogN: 60, fogF: 200, gK, gR: 999, gC: [0, 0] };
  const redPt: PtCfg = { i: f >= 4579 ? lerp(9, 16, sm(4579, 4600, f)) : 9 + 4 * Math.sin(f * 0.45), c: f >= 4579 ? "#FFE9C9" : "#FF5A5A", p: V3(CR, 3.2, -2.6) };
  const inCR = !["WRONG", "BROKE", "EVERY", "LIGHTS", "BLACK", "BED", "NAP", "TOAST"].includes(k);
  if (inCR) { env = CRN; pt = redPt; }
  if (k === "TURN" || k === "DADREV" || k === "TOOK") {
    const turn = ease(sm(3212, 3234, f));
    show(me, { x: CR, z: 1.6, ry: lerp(Math.PI, 0.25, turn), A: 0, ...myBat, expr: "shocked", nod: k === "TOOK" ? 0.05 : 0 });
    if (k === "TURN") { show(R.fig, { x: CR, z: 6.2, ry: Math.PI, A: 0, pct: "??%" as unknown as number, expr: "none" }); R.fig.root.scale.setScalar(1.15);
      cam = { p: V3(CR + 1.0, 2.25, lerp(-1.0, -0.8, u)), l: V3(CR + 0.2, 2.2, 2.4), fov: 42 }; }
    else { const dz = lerp(6.2, 3.9, ease(sm(3246, 3282, f)));
      show(dad, walkPose(CR - 0.1, dz, Math.PI, f, 0.15, 0.3 * (1 - sm(3276, 3284, f)), 5, { expr: "tired", nod: 0.1, turnHead: k === "TOOK" ? -0.55 * sm(3356, 3368, f) * (1 - sm(3376, 3386, f)) : 0 }));
      pt = { i: 7, c: "#9FB8FF", p: V3(CR, 3.4, 3.0) };
      cam = k === "DADREV" ? { p: V3(CR + 1.25, 2.35, 0.3), l: V3(CR - 0.2, 2.0, 5.0), fov: 42 } : { p: V3(CR + 0.95, 2.45, lerp(0.8, 1.0, u)), l: V3(CR - 0.1, 2.2, 3.9), fov: 40 }; } }
  else if (k === "WRONG") { env = { ...env, sky: lerp(0, 1, sm(1318, 1330, f)) > 0.5 ? "#7D8899" : "#8FD3FF", sun: lerp(2.3, 1.1, sm(1318, 1330, f)), hemi: lerp(1.25, 0.8, sm(1318, 1330, f)), gK: 0.5 * sm(1318, 1335, f), gR: 999, gC: [0, 0] };
    cam = { p: V3(PX - 12 + 1.5 * u, 9, 27 - 1.5 * u), l: V3(PX + 7, 8, -24), fov: 50 }; }
  else if (k === "BROKE" || k === "LIGHTS") {
    env = k === "BROKE" ? { ...env, sky: "#151A2A", sun: 0.45, sunC: "#9FB8FF", hemi: 0.5, fogN: 50, fogF: 160, gK: 0.6, gR: 999, gC: [0, 0] } : { ...env, sky: "#2B3B66", sun: 1.0, sunC: "#FFE2B0", hemi: 0.9, fogN: 60, fogF: 180 };
    cam = { p: V3(PX - 12 + 1.5 * u, 9, 27 - 1.5 * u), l: V3(PX + 7, 8, -24), fov: 50 }; }
  else if (k === "NIGHTS") { const n = Math.min(2, Math.floor(t / 47)), z = [-2.05, -1.1, -0.15][n];
    show(dad, { x: CR + 6.0, z, ry: Math.PI / 2, A: 0, pct: [31, 17, 6][n], expr: "tired", shR: [-1.35, 0.1], nod: 0.15, lean: 0.06 }); prop(dad, "R", "chg");
    cam = { p: V3(CR + 6.4, 2.6, 4.6 - 0.3 * ((t % 47) / 47)), l: V3(CR + 5.9, 1.6, z), fov: 44 }; }
  else if (k === "EVERY") { const z0 = f >= 3681; const P: (number | string)[] = z0 ? [0, 0, 0, 0, 0, 0] : [23, 17, 31, 12, 9, 40];
    npcWalk([[0, -18, -3.9, 0.012, P[0]], [1, -6, -4.6, -0.012, P[1]], [2, -22, 4.6, 0.012, P[2]], [3, -9, 3.9, -0.012, P[3]], [4, -14, -4.4, 0.01, P[4]], [5, -2, 4.4, -0.01, P[5]]], 3612, z0 ? 0 : 0.5);
    if (z0) R.npc.forEach((r) => { if (r.root.visible) { r.body.rotation.x = 0.35; r.neck.rotation.x = 0.5; r.face.material = faceMat("#3A2A20", "tired"); } });
    env = { ...env, sky: "#7D8899", sun: 1.2, hemi: 0.9, gK: z0 ? 1 : 0.55, gR: 999, gC: [0, 0] };
    const up = ease(sm(3730, 3772, f)); cam = { p: V3(lerp(-3, -6, u), lerp(8.5, 13.5, up), lerp(4.6, 6.5, up)), l: V3(-12, 0, -1), fov: 46 }; }
  else if (k === "STILL" || k === "THREE" || k === "RISE") {
    cam = { p: V3(CR - 0.15, 3.3, k === "RISE" ? lerp(4.9, 4.2, ease(u)) : lerp(4.9, 4.5, u)), l: V3(CR - 0.15, 3.3, -4.3), fov: 42 }; }
  else if (k === "MINE" || k === "IFI" || k === "IFI2" || k === "CHOICE") {
    const ghost = k === "IFI" && f >= 3948;
    show(me, { x: CR + 3.0, z: -0.2, ry: Math.PI / 2, A: 0, ...myBat, ...(ghost ? { pct: 100, batO: 0.35 + 0.35 * Math.abs(Math.sin(f * 0.25)) } : {}), expr: "worried",
      shR: k === "IFI2" ? [-0.35, 0.07] : k === "MINE" ? [-0.85, 0.3] : [-1.25, 0.18], nod: k === "MINE" ? 0.4 : k === "IFI" ? 0.15 : 0, turnHead: k === "IFI2" ? 0.85 * sm(3982, 3996, f) : k === "CHOICE" ? -0.75 : 0 }); prop(me, "R", "mine");
    show(dad, { x: CR + 1.2, z: 1.4, ry: 2.3, A: 0, pct: 5, expr: k === "CHOICE" ? "happy" : "tired", nod: k === "CHOICE" ? 0.1 + 0.12 * sm(4100, 4110, f) * (1 - sm(4114, 4124, f)) : 0.1 });
    if (k === "MINE") { const u = sm(3884, 3922, f); const l = hand(me, "R").lerp(V3(CR + 3.0, 2.3, -0.2), 0.3); cam = { p: l.clone().add(V3(1.0, 0.35, 1.5).normalize().multiplyScalar(lerp(3.7, 3.3, u))), l, fov: 48 }; }
    else if (k === "IFI") cam = { p: V3(CR + 5.6, 2.6, 1.6), l: V3(CR + 3.0, 2.6, -0.2), fov: 40 };
    else if (k === "IFI2") cam = { p: V3(CR + 4.6, 3.0, 2.4), l: V3(CR + 0.3, 3.0, -4.3), fov: 44 };
    else cam = { p: V3(CR + 6.0, 2.6, 5.1), l: V3(CR + 2.1, 2.0, 0.6), fov: 50 }; }
  else if (k === "PLUGT") { const w = ease(sm(4137, 4166, f)), x = lerp(CR + 3.0, CR + 5.95, w), z = lerp(-0.2, 0.36, w);
    show(me, walkPose(x, z, lerp(1.35, Math.PI / 2, sm(4160, 4166, f)), f, 0.16, 0.35 * (1 - sm(4162, 4168, f)), myPct, { ...myBat, expr: "worried", shR: [lerp(-0.6, -1.42, sm(4164, 4178, f)), 0.05] }));
    if (f < 4178) prop(me, "R", "mine");
    show(dad, { x: CR + 1.2, z: 1.4, ry: 2.0, A: 0, pct: 5, expr: "tired" });
    cam = { p: V3(CR + 2.6, 2.4, 4.6), l: V3(lerp(CR + 4.2, CR + 5.2, w), 1.5, 0.1), fov: 44 }; }
  else if (k === "STEPS2" || k === "GMA2" || k === "LINE" || k === "ALL" || k === "HITZERO") {
    const back = ease(sm(4252, 4280, f));
    show(me, { x: lerp(CR + 5.95, CR + 3.8, back), z: lerp(0.36, 1.2, back), ry: lerp(lerp(Math.PI / 2, -0.6, back), -0.1, sm(4673, 4690, f)), A: 0, ...myBat, expr: f >= 4742 ? "tired" : f >= 4590 ? "happy" : "shocked",
      nod: f >= 4742 ? 0.25 * sm(4742, 4760, f) : 0 });
    if (k === "HITZERO") { me.body.rotation.z = 0.12 * sm(4745, 4770, f); }
    show(dad, { x: CR + 2.2, z: 2.7, ry: lerp(-0.5, 1.0, sm(4300, 4320, f)), A: 0, pct: 5, expr: f >= 4590 ? "happy" : "worried" });
    // the town walks in through the door and plugs in
    const enter = (r: Rig, x1: number, z1: number, ry1: number, t0: number, pct: number, ex: Partial<Pose> = {}) => { const w = ease(sm(t0, t0 + 40, f)), x = lerp(CR + (x1 > CR ? 0.4 : -0.4), x1, w), z = lerp(7.6, z1, w);
      const dir = Math.atan2(x1 - x, z1 - z); show(r, walkPose(x, z, w < 0.98 ? dir : ry1, f, 0.16, 0.35 * (1 - sm(t0 + 34, t0 + 40, f)), pct, { expr: f >= 4590 ? "grin" : "worried", ...ex })); return w >= 0.98; };
    if (f >= 4286) { const ok = enter(R.gma, CR + 5.95, -0.45, -0.25, 4286, 58, { shL: [lerp(0.05, -1.25, sm(4352, 4372, f)), -0.1], expr: f >= 4330 ? "grin" : "happy" }); prop(R.gma, "L", "purse");
      if (f >= 4378) { const p = hand(R.gma, "L"); cable(p.clone().add(V3(0.05, 0.05, -0.08)), V3(CR + 6.72, 1.15, 0.36), 0.25); cable(p.clone().add(V3(0.15, 0.05, 0)), V3(CR + 6.72, 2.05, 0.36), 0.2, "#1F1F24"); } void ok; }
    const crowd: [Rig, number, number, number, number, [number, number, number]][] = [[R.teach, CR + 2.4, -1.55, Math.PI, 4300, [CR + 2.7, 1.02, -2.2]], [R.driver, CR + 0.95, -1.55, Math.PI, 4310, [CR + 1.25, 1.02, -2.2]],
      [R.leo, CR - 1.25, -1.5, Math.PI, 4320, [CR - 1.3, 1.02, -2.2]], [R.k1, CR - 3.5, -1.45, Math.PI, 4330, [CR - 3.4, 1.02, -2.2]], [R.k2, CR - 2.4, -1.5, Math.PI, 4336, [CR - 2.1, 1.02, -2.2]],
      [R.k3, CR + 0.2, 0.2, Math.PI, 4344, [CR + 1.0, 1.02, -2.2]], [R.k4, CR - 0.9, 0.4, Math.PI, 4350, [CR - 1.8, 1.02, -2.2]]];
    const pcts: Record<string, number> = { teach: 4, driver: 9, leo: 69, k1: 22, k2: 35, k3: 18, k4: 41 };
    const nm = (r: Rig) => Object.keys(R).find((n) => (R as any)[n] === r) ?? "";
    crowd.forEach(([r, x, z, ry, t0, tgt]) => { if (f < t0 || k === "STEPS2") return; const okk = enter(r, x, z, ry, t0, pcts[nm(r)] ?? 30, { shR: [-0.75, 0.07] }); prop(r, "R", "phone"); if (okk && f >= t0 + 46) cable(hand(r, "R").add(V3(0, -0.12, -0.12)), V3(...tgt), 0.3); });
    const back2: [number, number, number, number][] = [[0, CR - 2.6, 1.3, 4380], [1, CR + 1.9, 1.1, 4384], [2, CR - 1.6, 2.2, 4388], [5, CR + 0.6, 2.3, 4392], [6, CR - 3.4, 2.4, 4396], [7, CR + 2.6, 3.0, 4400]];
    back2.forEach(([i, x, z, t0]) => { if (f < t0) return; const r = R.npc[i]; const okk = enter(r, x, z, Math.PI, t0, [47, 63, 31, 0, 0, 78, 55, 29][i], { shR: [-0.7, 0.07] }); prop(r, "R", "phone");
      if (okk && f >= t0 + 46) cable(hand(r, "R").add(V3(0, -0.12, -0.12)), V3(x > CR ? CR + 1.6 + (i % 3) * 0.5 : CR - 1.6 - (i % 3) * 0.5, 1.02, -2.2), 0.45, i % 2 ? "#F2F2F2" : "#1F1F24"); });
    if (k === "STEPS2") cam = { p: V3(CR + 0.6, 2.4, 0.6), l: V3(CR + 0.2, 1.7, 6.6), fov: 44 };
    else if (k === "GMA2") cam = { p: V3(CR + 4.4, 2.3, 3.3), l: V3(CR + 5.9, 1.85, -0.4), fov: 42 };
    else if (k === "LINE") { const x = f < 4420 ? CR + 2.4 : f < 4438 ? lerp(CR + 2.4, CR + 0.95, ease(sm(4420, 4436, f))) : lerp(CR + 0.95, CR - 1.25, ease(sm(4446, 4460, f))); cam = { p: V3(x, 2.45, -4.1), l: V3(x, 2.35, -0.6), fov: 46 }; }
    else if (k === "ALL") { env = { ...env, hemi: 0.9 }; cam = { p: V3(CR + 0.6, lerp(6.2, 6.8, u), -4.0), l: V3(CR + 1.0, 0.4, 1.6), fov: 56 }; }
    else cam = { p: V3(CR + 3.6, 2.4, lerp(4.5, 4.2, u)), l: V3(CR + 3.8, 2.2, 1.2), fov: 40 }; }
  else if (k === "BED") { env = { ...env, sky: "#BFE6FF", sun: 2.0, hemi: 1.2 };
    show(me, { x: RX - 2.6, z: 0.15, y: 1.12, ry: 0, A: 0, pct: f >= 4981 ? 100 : 0, batS: f >= 4981 ? 1 + 0.4 * (1 - sm(4981, 4992, f)) : 1, expr: f >= 4984 ? "happy" : "tired" });
    me.root.rotation.x = -Math.PI / 2; me.bat.position.set(0, 2.25, 1.25);
    cam = { p: V3(RX - 1.05, 3.5, lerp(1.2, 0.9, u)), l: V3(RX - 2.6, 1.2, -1.55), fov: 42 }; }
  else if (k === "NAP") { const x = -8 + t * 0.03;
    show(me, walkPose(x, 4.25, Math.PI / 2, f, 0.17, 0.45, 100, { expr: "grin", arm: 0.6 }));
    npcWalk([[0, -14, -3.9, 0.035, 100], [1, 4, -4.6, -0.03, 94], [2, -16, 4.6, 0.04, 88], [3, 8, -4.6, -0.032, 97], [4, -3, -4.5, -0.028, 100], [5, 12, -3.9, -0.03, 91]], 5004);
    cam = { p: V3(x + 4.3, 2.2, lerp(1.4, 1.0, u)), l: V3(x + 0.3, 1.95, 4.25), fov: 40 }; }
  else if (k === "TOAST") { const g = sm(5221, 5226, f);
    show(R.leo, { x: 19.75, z: -4.2, ry: Math.PI / 2, A: 0, pct: 100, expr: g > 0 ? "grin" : "happy", shR: [-0.6, 0.07], turnHead: -0.5 * sm(5165, 5180, f) });
    show(me, { x: 21.7, z: -3.35, ry: -2.2, A: 0, pct: 100, expr: g > 0 ? "grin" : "happy" });
    cam = { p: V3(lerp(20.85, 21.0, u), 2.0, lerp(1.9, 1.4, u)), l: V3(20.95, 1.5, -4.0), fov: 42 }; }
  return { cam, env, k, pt };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number; nf: number }> = ({ f, nf }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.45; }, [gl, scene]);
  GF.f = nf;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => side < 0 && x > 50), X = buildExtras();
    const R: any = { me: makeRig(LOOK.me), run: makeRig(LOOK.run), slow: makeRig(LOOK.slow), low: makeRig(LOOK.low), npc: NPCL.map((l) => makeRig(l)) };
    Object.entries(L2).forEach(([n, l]) => (R[n] = makeRig(l)));
    const all: Rig[] = [...Object.entries(R).filter(([n]) => n !== "npc").map(([, r]) => r as Rig), ...R.npc];
    all.forEach((r) => {
      const ph = new THREE.Group(); ph.name = "phone"; box(ph, 0.2, 0.36, 0.06, 0, -0.1, 0.17, "#15151A"); box(ph, 0.16, 0.3, 0.01, 0, -0.1, 0.205, M("#6FB7FF", 0.3), false); r.hR.add(ph); const ph2 = ph.clone(); r.hL.add(ph2);
      const pu = new THREE.Group(); pu.name = "purse"; box(pu, 0.56, 0.46, 0.24, 0, -0.42, 0, "#8E44AD"); box(pu, 0.08, 0.3, 0.08, -0.15, -0.12, 0, "#8E44AD");
      [["#F2F2F2", -0.16], ["#1F1F24", 0.0], ["#3BD16F", 0.15]].forEach(([c, dx]) => { box(pu, 0.04, 0.34, 0.04, dx as number, -0.08, 0.05, c as string); box(pu, 0.1, 0.12, 0.08, dx as number, 0.1, 0.05, c as string); }); r.hL.add(pu);
      const sc = new THREE.Group(); sc.name = "scanner"; box(sc, 0.16, 0.18, 0.46, 0, -0.05, 0.2, "#5B6B7A"); box(sc, 0.12, 0.12, 0.04, 0, -0.05, 0.44, new THREE.MeshBasicMaterial({ color: "#FF4D4D" }), false); r.hR.add(sc);
      const bk = new THREE.Group(); bk.name = "bank"; box(bk, 0.34, 0.56, 0.14, 0, -0.12, 0.2, "#3BD16F"); box(bk, 0.12, 0.26, 0.02, 0, -0.12, 0.275, "#FFFFFF", false); r.hR.add(bk);
      const pz = new THREE.Group(); pz.name = "pizza"; box(pz, 0.85, 0.85, 0.12, 0, -0.42, 0.12, "#E6C79C"); box(pz, 0.4, 0.4, 0.01, 0, -0.42, 0.185, "#D9534F", false); r.hR.add(pz);
      const cb = new THREE.Group(); cb.name = "cable"; box(cb, 0.04, 0.6, 0.04, 0, -0.35, 0.12, "#F2F2F2"); box(cb, 0.22, 0.16, 0.12, 0, -0.7, 0.12, "#F2F2F2"); box(cb, 0.04, 0.5, 0.04, 0.08, -0.3, 0.12, "#F2F2F2"); r.hL.add(cb);
      const mn = new THREE.Group(); mn.name = "mine"; box(mn, 0.3, 0.38, 0.2, 0, -0.14, 0.2, "#2F80ED"); box(mn, 0.14, 0.14, 0.01, 0, -0.1, 0.305, "#FFD43B", false); r.hR.add(mn);
      const cg = new THREE.Group(); cg.name = "chg"; box(cg, 0.24, 0.24, 0.26, 0, -0.12, 0.2, "#F4F4F4"); [-0.05, 0.05].forEach((dx) => box(cg, 0.025, 0.012, 0.12, dx, -0.12, 0.38, "#C9CED6", false)); r.hR.add(cg);
      [r.hL, r.hR].forEach((h) => h.children.forEach((c) => (c.visible = false)));
    });
    const root = new THREE.Group(); root.add(world, X.root, ...all.map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2.3); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 120; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03;
    const rim = new THREE.DirectionalLight("#DDEBFF", 1.4); const hemi = new THREE.HemisphereLight("#E8F6FF", "#8FB87A", 1.05), pt = new THREE.PointLight("#7FB8FF", 0, 14, 1.6);
    light.shadow.radius = 3; return { root, X, R, light, rim, hemi, pt, brick: new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.9 }) };
  }, []);
  const { root, X, R, light, rim, hemi, pt } = built;
  const sg = segAt(nf); let res: { cam: Cam; env: Env; k: string; pt?: PtCfg };
  if (sg.fo !== null) { res = stage(f, R, X, { brick: built.brick });
    if (sg.k === "OPEN3") { (R.me.bat.material as THREE.SpriteMaterial).map = batTex(1); R.me.bat.scale.set(1.3, 0.54, 1); res.env = { ...res.env, gK: 1, gR: 999, gC: [0, 0] }; }
    // the town input panel already shows the pile's sockets live; only my socket is still empty here
    X.leds.forEach((m, i) => m.color.set(i % 7 < 6 ? "#3BFF6A" : "#FF3B3B")); X.mineG.visible = true; X.minePlug.visible = false; X.quilt.visible = false; X.toast.forEach((m) => { m.position.y = 1.25; m.rotation.z = 0; }); }
  else res = nstage(nf, sg, R, X);
  const { cam, env, k } = res;
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 400; cm.updateProjectionMatrix();
  light.position.copy(cam.l).add(V3(14, 26, 12)); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC); hemi.intensity = env.hemi * 0.85;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.intensity = 1.3 * Math.min(1, env.sun / 2.0 + 0.3); }
  const inCR = ["CTRL", "SCREEN", "SCREENB", "SCREENC", "PILE", "STEPS", "ONE", "END"].includes(k);
  pt.position.set(CR, 3.2, -2.6); pt.intensity = inCR ? (f >= 2661 ? 9 + 4 * Math.sin(f * 0.45) : f >= 2510 ? 8 : 5) : 0; pt.color.set(f >= 2661 ? "#FF5A5A" : "#7FB8FF");
  if (sg.fo === null) { const P = res.pt; pt.intensity = P ? P.i : 0; if (P) { pt.color.set(P.c); pt.position.copy(P.p); } }
  GU.gC.value.set(env.gC[0], 0, env.gC[1]); GU.gK.value = env.gK; GU.gR.value = env.gR;
  const sky = new THREE.Color(env.sky).lerp(new THREE.Color("#B8BCC4"), k === "GRAY" ? sm(300, 326, f) : 0); scene.background = sky; scene.fog = new THREE.Fog(sky, env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={0.2} /><primitive object={pt} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEY: Record<string, string> = { took: "#FF4D4D", wrong: "#FF4D4D", behind: "#FF4D4D", everybody: "#FF4D4D", enough: "#FF4D4D", black: "#FF4D4D", dad: "#FFE135", alive: "#FFE135", choice: "#FFE135", plugged: "#FFE135", lights: "#FFE135", toaster: "#FFE135", nap: "#FFE135", asleep: "#FFE135", grandma: "#FFE135", unstoppable: "#7CFF6B", slow: "#FFB347", grumpy: "#FFB347", gray: "#C9CDD4", zero: "#FF4D4D", chargers: "#FFD54A", money: "#FFD54A", pizza: "#FFD54A",
  stole: "#FF4D4D", charger: "#FF4D4D", sold: "#FF4D4D", out: "#FF4D4D", bricks: "#FF9A3C", fit: "#FF4D4D", dropping: "#FF4D4D", dead: "#FF4D4D", quiet: "#C9A7FF", "town's": "#FF4D4D", footsteps: "#C9A7FF", top: "#7FB8FF" };
const numCol = (n: number) => n >= 60 ? "#7CFF6B" : n >= 25 ? "#FFD54A" : n >= 10 ? "#FF9A3C" : "#FF4D4D";
const wordCol = (w: string, i: number) => { const c = w.toLowerCase().replace(/[^a-z0-9%']/g, ""); const n = parseFloat(c);
  if (!isNaN(n) && /^\d/.test(c)) return numCol(n); if (i === 9) return "#FFE135"; const kc = KEY[c]; return kc ? (kc === "#FF4D4D" ? kc : "#FFE135") : "#FFFFFF"; };
const capTop = (k: string) => k === "BLACK" ? 880 : ["HITZERO", "TOOK", "IFI", "CHOICE", "LINE", "GMA2", "MINE"].includes(k) ? 1540 : k === "ONE" ? 548 : ["FACE", "SHOP4", "STEPS"].includes(k) ? 1540 : k === "SCREENB" ? 430 : ["PLUG", "FIT"].includes(k) ? 1480 : k === "PILE" ? 1500 : 1150;
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < WD.length; q++) if (f >= WD[q][1]) i = q;
  if (i < 0) i = 0;
  const [w, s] = WD[i], nxt = i + 1 < WD.length ? WD[i + 1][1] : FULL_T; const cutN = [...NCUTS, FULL_T].find((c) => c > s) ?? FULL_T;
  const end = Math.min(nxt, WD[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.72, 1.1, t / 3) : t < 6 ? lerp(1.1, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/[.,?!]/g, ""), col = wordCol(w, i);
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: k === "ONE" ? 96 : txt.length > 9 ? 120 : 146, color: col, WebkitTextStroke: "16px #000000", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.55)", letterSpacing: 2 }}>{txt.toUpperCase()}</span>
  </div>);
};
const Speed: React.FC<{ f: number; k: string }> = ({ f, k }) => { if (k !== "RUN" && k !== "RUNP") return null;
  return (<AbsoluteFill style={{ opacity: k === "RUN" ? 0.75 : 0.4 }}>{Array.from({ length: 12 }).map((_, i) => { const y = 1000 + random(`sy${i}`) * 700, len = 160 + random(`sl${i}`) * 220, dir = k === "RUN" ? 1 : -1;
    const x0 = ((f * 70 + random(`sp${i}`) * 1400) % 1700), x = dir > 0 ? 1200 - x0 : x0 - 500;
    return <div key={i} style={{ position: "absolute", top: y, left: x, width: len, height: 7, borderRadius: 4, background: "rgba(255,255,255,0.85)" }} />; })}</AbsoluteFill>); };
const Pill: React.FC<{ txt: string; o: number; top?: number }> = ({ txt, o, top = 1720 }) => o <= 0.01 ? null : <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: o }}><span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: "#fff", background: "rgba(17,18,22,0.72)", padding: "10px 30px", borderRadius: 40 }}>{txt}</span></div>;

const Rewind: React.FC<{ f: number }> = ({ f }) => { if (f < 215 || f >= 250) return null; const o = 1 - sm(238, 250, f);
  return (<AbsoluteFill style={{ opacity: o }}>{Array.from({ length: 7 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((i * 290 + f * 61) % 1920), height: 18 + (i % 3) * 10, background: "rgba(255,255,255,0.35)" }} />)}
    <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: CAPF, fontSize: 120, color: "#FFFFFF", WebkitTextStroke: "12px #000", paintOrder: "stroke fill" }}>◀◀ REWIND</div></AbsoluteFill>); };
const AVM = { on: false };
export const TownFull: React.FC<{ still?: number; nocap?: boolean }> = ({ still, nocap }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), nf = still ?? fr, sg = segAt(nf), f = sg.fo ?? nf, k = sg.fo !== null ? (shotAt(f).k) : sg.k, isOld = sg.fo !== null;
  const cut = NCUTS.some((c) => nf >= c && nf < c + 2) && k !== "BLACK";
  const pills: [string, number, number][] = [["monday · 7:02 am", 1130, 1176], ["12:30 · lunch", 1517, 1585], ["5:48 pm", 2160, 2225]];
  const npills: [string, number, number][] = [["night 1", 3474, 3519], ["night 4", 3519, 3566], ["night 7", 3566, 3612], ["next morning", 4918, 4975]];
  const X1 = isOld && f >= 1742 && f < 1761 ? sm(1742, 1746, f) : 0;
  const blackO = sg.k === "BLACK" ? 1 : sg.k === "HITZERO" ? sm(4752, 4774, nf) : sg.k === "BED" ? 1 - sm(4905, 4925, nf) : 0;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: "saturate(1.22) contrast(1.07)" }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 400 }} gl={{ antialias: true }}><EpScene f={f} nf={nf} /></ThreeCanvas> : null}
    {isOld ? <Speed f={f} k={k} /> : null}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 85%, rgba(0,0,0,0.25) 100%)" }} />
    {isOld && (k === "GRAY" || k === "ONE" || k === "STEPS") ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(10,10,14,${k === "GRAY" ? 0.45 * sm(285, 320, f) : 0.55}) 100%)` }} /> : null}
    {!isOld && ["TURN", "DADREV", "TOOK", "MINE", "IFI", "IFI2", "CHOICE", "PLUGT", "STILL", "THREE", "HITZERO"].includes(k) ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(10,10,14,0.5) 100%)" }} /> : null}
    {isOld ? pills.map(([txt, a, b]) => <Pill key={txt} txt={txt} o={sm(a, a + 6, f) * (1 - sm(b - 4, b, f))} />) : npills.map(([txt, a, b]) => <Pill key={txt} txt={txt} o={sm(a, a + 4, nf) * (1 - sm(b - 3, b, nf))} />)}
    {X1 > 0 ? <div style={{ position: "absolute", top: 520, left: 0, right: 0, textAlign: "center", transform: `scale(${lerp(1.4, 1, X1)})`, opacity: X1 }}><span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 300, color: "#FF3B3B", WebkitTextStroke: "16px #111216", paintOrder: "stroke fill" }}>✕</span></div> : null}
    <Rewind f={nf} />
    {blackO > 0 ? <AbsoluteFill style={{ background: `rgba(0,0,0,${blackO})` }} /> : null}
    {ok && !nocap ? <Word f={nf} k={sg.fo !== null ? k : sg.k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.18)" }} /> : null}
    {isOld && f >= 2941 && f < 2950 ? <AbsoluteFill style={{ background: `rgba(255,40,40,${0.35 * (1 - (f - 2941) / 9)})` }} /> : null}
    {nf >= 3681 && nf < 3692 ? <AbsoluteFill style={{ background: `rgba(255,40,40,${0.4 * (1 - (nf - 3681) / 11)})` }} /> : null}
    {nf >= 4178 && nf < 4186 ? <AbsoluteFill style={{ background: `rgba(255,250,220,${0.55 * (1 - (nf - 4178) / 8)})` }} /> : null}
    {nf >= 4579 && nf < 4592 ? <AbsoluteFill style={{ background: `rgba(255,255,255,${0.5 * (1 - (nf - 4579) / 13)})` }} /> : null}
    {nf >= 4742 && nf < 4750 ? <AbsoluteFill style={{ background: `rgba(255,40,40,${0.35 * (1 - (nf - 4742) / 8)})` }} /> : null}
  </AbsoluteFill>);
};
export const TownFullCover: React.FC = () => <TownFull still={30} />;
export const TownAvatar: React.FC = () => { AVM.on = true; return <TownFull still={30} nocap />; };
