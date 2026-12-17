import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, rb, part, makeRig, pose, buildWorld, useFredoka, GU, ease, LOOK } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./HussWords";

// "In this town, everybody says huss." — own blocky world, own characters, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const HUSS_T = END0 + 36;
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
// beats: [key, first word index]
const BEATS: [string, number][] = [["OPEN", 0], ["CHORUS", 3], ["BAKER", 6], ["BREAD", 10], ["PERFECT", 14], ["SHELF", 15], ["GRANNY", 17], ["POP", 20], ["TEACHER", 28], ["CHALK", 32],
  ["MAYOR", 38], ["RAINSTOP", 42], ["SIGN", 46], ["SIGNC", 54], ["SIGN73", 57], ["HAPPY", 63], ["BUTME", 71], ["MAX", 73], ["NEVER", 77], ["SILLY", 84], ["TOAST", 89], ["SOOT", 92],
  ["BUS", 94], ["LACE", 102], ["BADDAY", 105], ["ASKWALK", 116], ["ASK", 119], ["SHRUG1", 124], ["WORKS1", 127], ["SHRUG2", 133], ["WORKS2", 135], ["MAYORQ", 138], ["IT", 140], ["JUST", 141], ["WORKS", 142],
  ["NOBODY", 143], ["PROVE", 145], ["TEST1", 152], ["LOAF", 155], ["OVEN", 160], ["FLAT", 167], ["PANCAKE", 172], ["CRIED", 175], ["TEST2", 178], ["TRY", 180], ["PUSH", 185], ["PULL", 187], ["HOURS", 189],
  ["TEST3", 197], ["ONEDAY", 200], ["SEALED", 203], ["RAINED", 207], ["HAIL", 210], ["COW", 213], ["EVENING", 221], ["BAD1", 226], ["CROWD", 229], ["SEVENTY", 236], ["RUINED", 239],
  ["ONLY", 243], ["OPENW", 250], ["FIRSTTIME", 254], ["SAIDIT", 262], ["HUSS", 265], ["STOPPED", 266], ["SUN", 269], ["BUSBACK", 273], ["TOASTUP", 282], ["GOLDEN", 290], ["PERFECT2", 291],
  ["SIGN0", 292], ["MORNING", 297], ["CASE", 304], ["YOU", 307], ["WRITE", 315], ["END", 318]];
const NOSPLIT = ["IT", "JUST", "WORKS", "HUSS", "BUTME", "END", "COW"];
type Sh = { k: string; s: number; e: number; v: number; bs: number; be: number };
const SH: Sh[] = (() => { const out: Sh[] = []; BEATS.forEach(([k, wi], i) => { const bs = i === 0 ? 0 : W(wi) - 3, be = i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : HUSS_T;
  const cuts = [bs]; if (!NOSPLIT.includes(k)) { let last = bs; for (let j = wi + 1; j < MW.length; j++) { const c = W(j) - 3; if (c >= be - 22) break; if (c - last >= 30 && c > bs + 28) { cuts.push(c); last = c; } } }
  cuts.forEach((s, q) => out.push({ k, s, e: q + 1 < cuts.length ? cuts[q + 1] : be, v: q % 3, bs, be })); }); return out; })();
const BCUTS = BEATS.map(([, wi], i) => (i === 0 ? 0 : W(wi) - 3)).filter((x) => x > 0);
const CUTS = SH.map((x) => x.s).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i];
  return { k: h.k, v: h.v, t: f - h.bs, u: Math.min(1, (f - h.bs) / Math.max(1, h.be - h.bs)), st: f - h.s }; };
const B0 = (k: string) => SH.find((x) => x.k === k)!.bs;
export const HUSS_SHOTS = SH.length;

// ---------------------------------------------------------------- places
const RB = 230, RG = 255, RC = 280, RK = -230; // rooms: bakery, granny, class, kitchen (far from the street)
const MAXX = 24, HALLX = -5, SIGNX = 58;

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const STAR = tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill(); });
const SMOKE = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(60,60,64,0.9)"); gr.addColorStop(0.6, "rgba(60,60,64,0.4)"); gr.addColorStop(1, "rgba(60,60,64,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const SIGNC: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGNC[t + bg + fg + w + h + fs] ?? (SIGNC[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
// town sign: BAD DAYS: n + small line
const BADT: Record<string, THREE.Texture> = {};
const badTex = (n: string, sub: string, red: boolean) => BADT[n + sub + red] ?? (BADT[n + sub + red] = tex(640, 400, (g) => { g.fillStyle = red ? "#8E1B24" : "#2E6B3A"; g.fillRect(0, 0, 640, 400); g.strokeStyle = "#FFFFFF"; g.lineWidth = 12; g.strokeRect(14, 14, 612, 372);
  g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 70px ${FONT}`; g.fillText("BAD DAYS:", 320, 92); g.font = `700 170px ${FONT}`; g.fillStyle = red ? "#FFD2D2" : "#D4FF3A"; g.fillText(n, 320, 225);
  g.font = `700 40px ${FONT}`; g.fillStyle = "#FFFFFF"; g.fillText(sub, 320, 340); }));
const CHALKT: Record<number, THREE.Texture> = {};
const chalkTex = (p: number) => { const q = Math.round(Math.max(0, Math.min(1, p)) * 24); return CHALKT[q] ?? (CHALKT[q] = tex(768, 384, (g) => { g.fillStyle = "#24493A"; g.fillRect(0, 0, 768, 384);
  g.strokeStyle = "#8A5A30"; g.lineWidth = 22; g.strokeRect(0, 0, 768, 384); g.fillStyle = "rgba(255,255,255,0.06)"; for (let k = 0; k < 40; k++) g.fillRect(random(`cb${k}`) * 768, random(`cy${k}`) * 384, 60, 6);
  const L = ["2 + 2 = 4", "A  B  C  D", "HUSS = ✓"]; g.font = `700 74px ${FONT}`; g.fillStyle = "#F4F4EE"; g.textBaseline = "middle"; let left = (q / 24) * L.join("").length;
  L.forEach((l, i) => { const n = Math.max(0, Math.min(l.length, Math.floor(left))); left -= l.length; g.fillText(l.slice(0, n), 70, 90 + i * 104); }); })); };
const skyTexC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => skyTexC[top + hor] ?? (skyTexC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };

// ---------------------------------------------------------------- sets
type Sets = { root: THREE.Group; loaf: THREE.Group; ovenGlow: THREE.MeshStandardMaterial; ovenDoor: THREE.Group; shelf: THREE.Group; chalk: THREE.MeshBasicMaterial; chalkPiece: THREE.Mesh;
  clockH: THREE.Group[]; sign: THREE.MeshBasicMaterial; toast: THREE.Mesh[]; toastM: THREE.MeshStandardMaterial; bus: THREE.Group; cow: THREE.Group; winL: THREE.Group; winR: THREE.Group;
  rain: THREE.Mesh[]; hail: THREE.Mesh[]; fxA: THREE.Sprite[]; fxN: THREE.Sprite[]; stars: THREE.Sprite[]; cloud: THREE.Group; tear: THREE.Mesh; maxWinLight: THREE.MeshStandardMaterial };
const room = (R: THREE.Group, rx: number, wall: string, floor: string) => { box(R, 14, 0.1, 12, rx, 0.05, 0, floor, false); box(R, 14, 7, 0.2, rx, 3.5, -4.1, wall, false);
  box(R, 0.2, 7, 12, rx - 7, 3.5, 0, wall, false); box(R, 0.2, 7, 12, rx + 7, 3.5, 0, wall, false); box(R, 14, 0.3, 0.25, rx, 0.15, -3.95, "#FFFFFF", false); };
const buildSets = (): Sets => {
  const R = new THREE.Group();
  // ---- bakery
  room(R, RB, "#F6E3C4", "#B98A5A"); plane(R, 3.6, 0.9, RB, 5.2, -3.98, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#B23A48", "#FFF3D6", 512, 128, 84) }));
  for (let k = -6; k <= 6; k++) box(R, 0.04, 0.11, 12, RB + k * 1.0, 0.06, 0, "#A67A4C", false);
  box(R, 2.6, 2.4, 1.6, RB - 2.6, 1.2, -3.1, "#8A8F98"); box(R, 2.7, 0.3, 1.7, RB - 2.6, 2.55, -3.1, "#6B7079");
  const ovenGlow = new THREE.MeshStandardMaterial({ color: "#2A1A12", emissive: "#FF8A3C", emissiveIntensity: 0.3 }); box(R, 1.9, 1.1, 0.1, RB - 2.6, 1.15, -2.27, ovenGlow, false);
  const ovenDoor = new THREE.Group(); ovenDoor.position.set(RB - 2.6, 0.55, -2.22); R.add(ovenDoor); box(ovenDoor, 2.1, 1.3, 0.08, 0, 0.65, 0, "#5B6068", false); box(ovenDoor, 1.2, 0.12, 0.12, 0, 1.15, 0.08, "#D9D9D9", false);
  box(R, 4.2, 1.1, 1.4, RB + 1.2, 0.55, -1.0, "#8B5E3C"); box(R, 4.3, 0.12, 1.5, RB + 1.2, 1.12, -1.0, "#E8E1D6");
  const shelf = new THREE.Group(); shelf.position.set(RB + 2.6, 0, -3.6); R.add(shelf); [1.2, 2.3, 3.4].forEach((y) => { box(shelf, 3.6, 0.1, 0.8, 0, y, 0, "#8B5E3C");
    for (let q = -1; q <= 1; q++) { const l = part(shelf, rb(0.9, 0.5, 0.5, 0.2), M("#D9923F", 0.7), q * 1.1, y + 0.3, 0.05); l.rotation.y = 0.1 * q; } });
  const loaf = new THREE.Group(); loaf.position.set(RB + 0.2, 1.18, -0.9); R.add(loaf); part(loaf, rb(1.0, 0.6, 0.62, 0.26), M("#D9923F", 0.7), 0, 0.3, 0);
  [-0.25, 0, 0.25].forEach((x) => { const s = box(loaf, 0.06, 0.05, 0.5, x, 0.6, 0, "#F3D9A8", false); s.rotation.y = 0.5; });
  // ---- granny's living room
  room(R, RG, "#E9D5F2", "#A57A55"); box(R, 5, 0.04, 3.4, RG, 0.12, -0.8, "#B23A48", false); box(R, 4.4, 0.05, 2.8, RG, 0.13, -0.8, "#E8C66A", false);
  { const ch = M("#C0392B", 0.8); box(R, 2.0, 0.6, 1.6, RG, 0.6, -1.6, ch); box(R, 2.0, 1.8, 0.4, RG, 1.2, -2.4, ch); [-1, 1].forEach((s) => box(R, 0.35, 1.0, 1.6, RG + s * 1.05, 0.8, -1.6, ch)); }
  box(R, 1.4, 1.1, 0.08, RG + 3.6, 3.4, -3.95, "#6B4A2F", false); box(R, 1.2, 0.9, 0.09, RG + 3.6, 3.4, -3.93, "#9ED0F0", false);
  box(R, 0.12, 2.6, 0.12, RG - 2.6, 1.3, -2.6, "#3A3F4B"); box(R, 0.9, 0.6, 0.9, RG - 2.6, 2.8, -2.6, "#FFE9A8");
  const clockH: THREE.Group[] = []; { const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 28), M("#FFF8E6", 0.4)); cf.rotation.x = Math.PI / 2; cf.position.set(RG - 0.2, 4.6, -3.92); R.add(cf);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 8, 28), M("#6B4A2F")); rim.position.set(RG - 0.2, 4.6, -3.88); R.add(rim);
    [[0.45, 0.07], [0.65, 0.04]].forEach(([len, wd]) => { const hg = new THREE.Group(); hg.position.set(RG - 0.2, 4.6, -3.84); R.add(hg); box(hg, wd, len, 0.03, 0, len / 2, 0, "#2A2228", false); clockH.push(hg); }); }
  // ---- classroom
  room(R, RC, "#CFE7D6", "#C99A6B"); box(R, 6.4, 3.4, 0.1, RC, 3.6, -3.98, "#8A5A30", false);
  const chalk = new THREE.MeshBasicMaterial({ map: chalkTex(0) }); plane(R, 6.0, 3.0, RC, 3.6, -3.9, chalk);
  const chalkPiece = box(R, 0.24, 0.07, 0.07, RC, 3.6, -3.8, "#FFFFFF", false);
  for (let q = -1; q <= 1; q++) { box(R, 1.4, 0.08, 0.9, RC + q * 2.4, 1.0, 2.2, "#C68B4E"); box(R, 1.3, 0.9, 0.08, RC + q * 2.4, 0.5, 2.6, "#8B5E3C"); }
  // ---- kitchen (Max's)
  room(R, RK, "#DDEFFF", "#E8E1D6"); for (let k = -6; k <= 6; k++) box(R, 0.04, 0.11, 12, RK + k * 1.0, 0.06, 0, "#CFC7BA", false);
  box(R, 6, 1.1, 1.3, RK, 0.55, -3.3, "#FFFFFF"); box(R, 6.1, 0.1, 1.4, RK, 1.13, -3.3, "#7F8C9C"); box(R, 2.6, 1.8, 0.1, RK + 0.6, 3.2, -3.98, "#FFFFFF", false);
  plane(R, 2.4, 1.6, RK + 0.6, 3.2, -3.92, new THREE.MeshBasicMaterial({ map: skyTex("#5FA8F0", "#FFE7B8") }));
  const steel = new THREE.MeshStandardMaterial({ color: "#C9CED6", metalness: 0.8, roughness: 0.25 }); part(R, rb(1.1, 0.75, 0.7, 0.12), steel, RK - 0.3, 1.55, -3.2); [-0.2, 0.2].forEach((dx) => box(R, 0.12, 0.05, 0.5, RK - 0.3 + dx, 1.93, -3.2, "#222222", false));
  const toastM = new THREE.MeshStandardMaterial({ color: "#D9A55B", roughness: 0.8 }); const toast = [-0.2, 0.2].map((dx) => { const t = box(R, 0.1, 0.62, 0.48, RK - 0.3 + dx, 1.7, -3.2, toastM); return t; });
  // ---- town hall (street, side -1)
  { const g = new THREE.Group(); g.position.set(HALLX, 0, -11.5); R.add(g); box(g, 13, 7, 6, 0, 3.5, 0, "#F3EFE6"); const pd = new THREE.Mesh(prism(13.8, 2.4, 6.6), M("#8D5A97")); pd.position.set(0, 7, 0); pd.castShadow = true; g.add(pd);
    for (let k = -3; k <= 3; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.6, 12), M("#FFFFFF", 0.4)); c.position.set(k * 1.7, 2.8 + 0.6, 4.0); c.castShadow = true; g.add(c); }
    box(g, 12.4, 0.9, 1.6, 0, 6.3, 4.0, "#FFFFFF"); box(g, 9, 0.3, 2.2, 0, 0.15, 4.6, "#E1DACB"); box(g, 9, 0.3, 1.6, 0, 0.45, 4.3, "#E1DACB"); box(g, 9, 0.3, 1.0, 0, 0.75, 4.0, "#E1DACB");
    box(g, 2.2, 3.2, 0.14, 0, 2.4, 3.05, "#6B3A2A"); plane(g, 5.6, 0.78, 0, 6.3, 4.82, new THREE.MeshBasicMaterial({ map: signTex("TOWN HALL", "#2E3550", "#FFD166", 512, 72, 56) }));
    [[-4.4, 2.4], [4.4, 2.4], [-4.4, 4.6], [4.4, 4.6]].forEach(([x, y]) => { box(g, 1.4, 1.4, 0.1, x, y, 3.03, "#FFFFFF", false); box(g, 1.2, 1.2, 0.12, x, y, 3.05, M("#9EDCFF", 0.25), false); }); }
  // ---- Max's house (with a real window opening) side -1
  const maxWinLight = new THREE.MeshStandardMaterial({ color: "#3A3550", emissive: "#FFC76B", emissiveIntensity: 0.15, roughness: 0.9 });
  const winL = new THREE.Group(), winR = new THREE.Group();
  { const g = new THREE.Group(); g.position.set(MAXX, 0, -10); R.add(g); const wm = M("#7DB9E8", 0.85); const zf = 3.0, w = 7, h = 4.6;
    box(g, w, h, 0.2, 0, h / 2, -3, wm, false); box(g, 0.2, h, 6, -w / 2, h / 2, 0, wm, false); box(g, 0.2, h, 6, w / 2, h / 2, 0, wm, false); box(g, w, 0.1, 6, 0, 0.05, 0, maxWinLight, false);
    // front wall around window (x 0.4..2.6, y 1.3..3.1) + door left
    box(g, 3.9, h, 0.2, -1.55, h / 2, zf, wm, false); box(g, 0.9, h, 0.2, 3.05, h / 2, zf, wm, false); box(g, 2.2, 1.3, 0.2, 1.5, 0.65, zf, wm, false); box(g, 2.2, 1.5, 0.2, 1.5, 3.85, zf, wm, false);
    const roof = new THREE.Mesh(prism(w + 0.8, 2.0, 6.8), M("#B23A48")); roof.position.set(0, h, 0); g.add(roof); box(g, w, 0.1, 6, 0, h, 0, wm, false);
    box(g, 1.2, 2.1, 0.12, -2.0, 1.05, zf + 0.1, "#7A4A2C"); box(g, 0.14, 0.14, 0.1, -1.65, 1.05, zf + 0.18, "#FFD166", false);
    box(g, 2.5, 0.14, 0.4, 1.5, 1.25, zf + 0.15, "#FFFFFF", false); box(g, 0.14, 1.9, 0.3, 0.33, 2.2, zf + 0.1, "#FFFFFF", false); box(g, 0.14, 1.9, 0.3, 2.67, 2.2, zf + 0.1, "#FFFFFF", false); box(g, 2.5, 0.14, 0.3, 1.5, 3.15, zf + 0.1, "#FFFFFF", false);
    box(g, 6.8, 2.6, 0.1, 0, 1.3, -2.85, maxWinLight, false);
    winL.position.set(0.4, 2.2, zf + 0.12); winR.position.set(2.6, 2.2, zf + 0.12); g.add(winL, winR);
    const gl = new THREE.MeshStandardMaterial({ color: "#BFE6FF", roughness: 0.1, transparent: true, opacity: 0.45 });
    box(winL, 1.1, 1.8, 0.05, 0.55, 0, 0, gl, false); box(winL, 0.08, 1.8, 0.1, 1.08, 0, 0, "#FFFFFF", false); box(winR, 1.1, 1.8, 0.05, -0.55, 0, 0, gl, false); box(winR, 0.08, 1.8, 0.1, -1.08, 0, 0, "#FFFFFF", false); }
  box(R, 0.12, 2.6, 0.12, MAXX + 4.2, 1.3, -5.5, "#3A3F4B"); plane(R, 0.9, 0.9, MAXX + 4.2, 2.6, -5.42, new THREE.MeshBasicMaterial({ map: signTex("BUS", "#2F80ED", "#FFFFFF", 128, 128, 60) }));
  // ---- town sign at the entrance (faces -x so the street can see it)
  const sign = new THREE.MeshBasicMaterial({ map: badTex("0", "73,000 DAYS IN A ROW", false) }); plane(R, 4.4, 2.75, SIGNX, 3.1, -6.2, sign, -Math.PI / 2 + 0.45); [-1.6, 1.6].forEach((d) => box(R, 0.2, 2.2, 0.2, SIGNX + d * 0.435 + 0.14, 1.1, -6.2 + d * 0.901 - 0.07, "#3A3F4B"));
  // ---- bus
  const bus = new THREE.Group(); R.add(bus); box(bus, 9, 2.6, 2.6, 0, 1.75, 0, "#FFC93C"); box(bus, 9.05, 0.25, 2.65, 0, 0.55, 0, "#2D3142"); box(bus, 7.6, 0.9, 2.65, -0.4, 2.35, 0, "#2C3E50", false);
  box(bus, 0.1, 1.0, 2.2, 4.53, 2.3, 0, "#2C3E50", false); [-3, 3].forEach((x) => [-1, 1].forEach((s) => { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), M("#1E1E24")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.55, s * 1.25); bus.add(wh); }));
  plane(bus, 2.2, 0.6, 0, 3.25, 1.33, new THREE.MeshBasicMaterial({ map: signTex("BUS", "#2D3142", "#FFD166", 256, 64, 46) }));
  // ---- cow
  const cow = new THREE.Group(); R.add(cow); { const wht = M("#FFFFFF", 0.7), blk = M("#1E1E24", 0.7); box(cow, 1.9, 1.0, 1.0, 0, 0, 0, wht); [[-0.4, 0.2, 0.51], [0.5, -0.1, 0.51], [0.1, 0.3, -0.51], [-0.6, -0.2, -0.51]].forEach(([x, y, z]) => box(cow, 0.5, 0.4, 0.04, x, y, z, blk, false));
    box(cow, 0.7, 0.7, 0.7, 1.2, 0.3, 0, wht); box(cow, 0.3, 0.32, 0.6, 1.62, 0.15, 0, "#F4A6B8"); [-0.22, 0.22].forEach((z) => { box(cow, 0.1, 0.12, 0.1, 1.55, 0.45, z * 1.3, blk, false); box(cow, 0.12, 0.25, 0.12, 1.1, 0.75, z, "#E8E1D6", false); });
    [[-0.7, 0.35], [0.7, 0.35], [-0.7, -0.35], [0.7, -0.35]].forEach(([x, z]) => box(cow, 0.22, 0.7, 0.22, x, -0.8, z, wht)); }
  // ---- weather + fx pools
  const rainM = new THREE.MeshBasicMaterial({ color: "#D6E6FF", transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  const rain: THREE.Mesh[] = []; for (let k = 0; k < 260; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), rainM); m.visible = false; R.add(m); rain.push(m); }
  const hail: THREE.Mesh[] = []; for (let k = 0; k < 80; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), M("#F4F8FF", 0.3)); m.visible = false; R.add(m); hail.push(m); }
  const fxA: THREE.Sprite[] = []; for (let k = 0; k < 50; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; R.add(s); fxA.push(s); }
  const fxN: THREE.Sprite[] = []; for (let k = 0; k < 30; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: SMOKE, transparent: true, depthWrite: false, fog: false })); s.visible = false; R.add(s); fxN.push(s); }
  const stars: THREE.Sprite[] = []; for (let k = 0; k < 60; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, color: "#FFE066", transparent: true, depthWrite: false, fog: false })); s.visible = false; R.add(s); stars.push(s); }
  const cloud = new THREE.Group(); R.add(cloud); [[0, 0, 0, 1.4], [0.8, -0.1, 0.1, 1.0], [-0.8, -0.1, 0, 1.05], [0.3, 0.35, -0.1, 0.9]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.6, 1), M("#7C8290", 0.95)); b.position.set(x, y, z); cloud.add(b); });
  const tear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: "#7CC6FF", roughness: 0.1 })); tear.scale.set(1, 1.4, 1); tear.visible = false; R.add(tear);
  return { root: R, loaf, ovenGlow, ovenDoor, shelf, chalk, chalkPiece, clockH, sign, toast, toastM, bus, cow, winL, winR, rain, hail, fxA, fxN, stars, cloud, tear, maxWinLight };
};

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  baker: { skin: "#E8B48F", hair: "#3B2A20", shirt: "#F7F7F2", pants: "#4A4A55", style: "short", pat: "plain", cap: "#FFFFFF", iris: "#3A2A1A" },
  granny: { skin: "#F1C7A5", hair: "#E6E6E6", shirt: "#C084FC", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  teacher: { skin: "#8D5A3B", hair: "#151515", shirt: "#2A9D8F", pants: "#2D3142", style: "bob", long: true, pat: "plain", iris: "#3A2A1A" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short", cap: "#111111" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 14;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`hnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string; night?: boolean };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 60, fogF: 230, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const GRAY: Env = { top: "#3C4050", hor: "#8C93A0", sun: 0.9, sunC: "#C8CCD8", hemi: 0.8, hemiC: "#B8BECC", fogN: 30, fogF: 140, sd: [-12, 22, 10], exp: 1.0, filt: "saturate(0.6) contrast(1.08) brightness(0.92)" };
const DUSK: Env = { top: "#1E2340", hor: "#8A6A78", sun: 0.7, sunC: "#C9A0B8", hemi: 0.6, hemiC: "#A9A0C8", fogN: 30, fogF: 130, sd: [-10, 18, 12], exp: 0.98, filt: "saturate(0.75) contrast(1.1) brightness(0.9)" };
const ROOM: Env = { ...DAY, top: "#F6E3C4", hor: "#F6E3C4", sun: 1.6, hemi: 1.3, sd: [6, 24, 14], fogN: 200, fogF: 400 };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 46): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
// close-up on a standing character (head ~2.25) from the front
const CU = (x: number, z: number, d = 3.6, dx = 0.25, fov = 40, y = 2.05) => C(x + dx, y + 0.1, z + d, x, y, z, fov);
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number };
type Ctx = { R: Record<string, Rig>; X: Sets; f: number; a: { i: number }; n: { i: number }; s: { i: number } };
const walkY = (x: number, z: number) => (Math.abs(z) > 3.0 && Math.abs(z) < 5.5 && Math.abs(x) < 130 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); };
const glow = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fxA[c.a.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const smoke = (c: Ctx, pos: THREE.Vector3, s: number, o = 1) => { const sp = c.X.fxN[c.n.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); (sp.material as THREE.SpriteMaterial).opacity = o; };
const star = (c: Ctx, pos: THREE.Vector3, s: number, o = 1, rot = 0) => { const sp = c.X.stars[c.s.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.opacity = o; m.rotation = rot; };
// the huss sparkle: stars burst out of a point
const burst = (c: Ctx, pos: THREE.Vector3, t0: number, big = 1) => { const t = c.f - t0; if (t < 0 || t > 20) return; const q = t / 20;
  glow(c, pos, "#FFE066", (1.2 + 2.2 * q) * big, 0.8 * (1 - q)); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + random(`ba${t0}${k}`), r = (0.3 + 1.6 * ease(q)) * big * (0.7 + 0.5 * random(`br${t0}${k}`));
    star(c, pos.clone().add(V3(Math.cos(a) * r, Math.sin(a) * r * 0.8 + 0.3 * q, 0.3)), 0.32 * big * (1 - q * 0.6), 1 - q * q, a + q * 3); } };
const HEAD = (x: number, z: number, y = 2.5) => V3(x, y, z + 0.3);

// ---------------------------------------------------------------- staging
type St = { cam: Cam; env: Env; rain: number; hail: number };
const signVal = (f: number) => (f >= W(295) - 3 ? "0" : f >= W(226) ? "1" : "0");
const stage = (c: Ctx): St => {
  const { R, X, f } = c; const { k, u, t, v } = shotAt(f); let env = DAY; let cam = C(0, 3, 5, 0, 2, -6); let rain = 0, hail = 0;
  const max = R.max;
  // persistent states
  const s = signVal(f); const red = s === "1"; const tt = badTex(s, red ? "73,000 DAYS… GONE" : "73,000 DAYS IN A ROW", red); if (X.sign.map !== tt) { X.sign.map = tt; X.sign.needsUpdate = true; }
  X.loaf.scale.set(1, 1, 1); X.loaf.visible = true; X.ovenDoor.rotation.x = 0; X.ovenGlow.emissiveIntensity = 0.3; X.chalk.map = chalkTex(f < W(32) ? 0 : f < B0("MAYOR") ? sm(W(34), W(37) + 6, f) : 1); X.chalkPiece.visible = false;
  X.clockH[0].rotation.z = -f * 0.004; X.clockH[1].rotation.z = -f * 0.05; X.toast.forEach((m) => (m.position.y = 1.7)); X.toastM.color.set("#D9A55B"); X.toastM.emissive.set("#000000");
  X.bus.visible = false; X.cow.visible = false; X.cloud.visible = false; X.tear.visible = false; X.winL.rotation.y = 0; X.winR.rotation.y = 0; X.maxWinLight.emissiveIntensity = 0.15;
  const RY = 0; // characters face +z
  const inRoom = (rx: number) => { env = { ...ROOM, top: "#F6E3C4", hor: "#F6E3C4" }; return rx; };
  // ---------------- shots
  if (k === "OPEN") { cam = CL(C(-26, 14, 7, 2, 2.5, -6), C(-20, 11, 6, 4, 2.2, -6), ease(u)); cam.fov = 52;
    NP(0, 10).forEach((n, q) => { const x = -22 + q * 3.4, z = q % 2 ? -4.2 : 4.1; show(R[n], { x, z, ry: q % 2 ? 0.25 : Math.PI - 0.25, ph: f * 0.3 + q, A: 0.4, arm: 0.6, expr: "grin" }); burst(c, HEAD(x, z), W(5) + q * 2, 0.7); }); }
  else if (k === "CHORUS") { const xs = [-2.4, -0.8, 0.8, 2.4]; NP(10, 14).forEach((n, q) => show(R[n], { x: xs[q], z: 4.0 - Math.abs(q - 1.5) * 0.3, ry: Math.PI + 0.12 * (q - 1.5), expr: f >= W(5) ? "grin" : "happy", shR: f >= W(5) ? [-2.6, 0.2] : undefined }));
    cam = CL(C(0.4, 2.2, -1.6, 0, 2.0, 4.0), C(0.3, 2.2, -1.2, 0, 2.0, 4.0), ease(u)); cam.fov = 50; xs.forEach((x, q) => burst(c, V3(x, 2.6, 3.6), W(5) + q, 0.8)); }
  else if (["BAKER", "BREAD", "PERFECT", "SHELF", "ASKWALK", "ASK", "SHRUG1", "WORKS1", "TEST1", "LOAF", "OVEN", "FLAT", "PANCAKE", "CRIED"].includes(k)) { inRoom(RB);
    const bx = k === "OVEN" ? RB + 0.6 : RB - 0.9, bz = k === "OVEN" ? -0.9 : -0.6; const later = f >= B0("TEST1"); const flat = f >= W(169) - 2 && f < B0("TEST2");
    const shrug = k === "SHRUG1"; const sad = k === "CRIED" || k === "PANCAKE" || (k === "FLAT" && f >= W(171));
    show(R.baker, { x: bx, z: bz, ry: k === "OVEN" ? -0.9 : 0.15, expr: sad ? (k === "CRIED" ? "tired" : "shocked") : k === "PERFECT" ? "grin" : later && k === "LOAF" ? "worried" : "happy",
      shR: shrug ? [-0.5, 0.75] : k === "PERFECT" ? [-2.7, 0.2] : k === "BAKER" && f >= W(9) ? [-1.4, 0.1] : undefined, shL: shrug ? [-0.5, -0.75] : undefined, turnHead: shrug ? 0.2 : 0 });
    if (["ASKWALK", "ASK", "SHRUG1", "WORKS1", "TEST1", "LOAF", "FLAT", "PANCAKE", "CRIED"].includes(k)) show(max, { x: RB + 2.2, z: 0.6, ry: -0.9, expr: k === "PANCAKE" || k === "CRIED" ? "worried" : k === "LOAF" ? "grin" : "happy",
      ph: k === "ASKWALK" ? f * 0.35 : 0, A: k === "ASKWALK" ? 0.5 * (1 - u) : 0, shR: k === "ASK" ? [-1.3, 0.3] : k === "LOAF" ? [-2.0, 0.0] : undefined });
    if (k === "ASKWALK") { const r = max.root; r.position.x = lerp(RB + 5.5, RB + 2.2, ease(u)); }
    // loaf states
    if (k === "BREAD") { const g = sm(W(11), W(13) + 10, f); X.loaf.scale.set(1, lerp(0.45, 1.25, ease(g)), 1); for (let q = 0; q < 6; q++) glow(c, V3(RB + 0.2 + (q - 2.5) * 0.3, 1.9 + 0.3 * Math.sin(f * 0.3 + q), -0.7), "#FFD27A", 0.6, 0.35 * g); }
    else if (!later) X.loaf.scale.set(1, 1.25, 1);
    if (later) { X.loaf.visible = k !== "OVEN" || u < 0.4; X.loaf.scale.set(flat ? 1.5 : 1, flat ? 0.16 : 1, flat ? 1.5 : 1); }
    if (k === "OVEN") { X.loaf.position.set(lerp(RB + 0.2, RB - 2.6, ease(sm(0, 0.4, u))), 1.18, lerp(-0.9, -2.4, ease(sm(0, 0.4, u)))); X.ovenGlow.emissiveIntensity = 0.3 + 1.2 * sm(0.4, 0.8, u); X.ovenDoor.rotation.x = u < 0.4 ? lerp(1.4, 0, sm(0.3, 0.4, u)) : 0; }
    else X.loaf.position.set(RB + 0.2, 1.18, -0.9);
    if (k === "FLAT") { X.ovenDoor.rotation.x = lerp(0, 1.4, ease(sm(0, 0.25, u))); X.loaf.position.set(RB + 0.2, 1.18, -0.9); if (u < 0.3) X.loaf.visible = false; if (f >= W(171) && f < W(171) + 14) smoke(c, V3(RB + 0.2, 1.6, -0.8), 1.6, 0.6 * (1 - (f - W(171)) / 14)); }
    if (k === "BAKER") burst(c, HEAD(bx, bz), W(9));
    if (k === "CRIED") { X.tear.visible = true; X.tear.position.set(bx + 0.13, 2.25 - 0.3 * ((t % 24) / 24), bz + 0.33); }
    // cameras
    if (k === "BAKER") cam = CL(C(RB + 1.0, 2.6, 5.2, RB - 0.6, 1.8, -1.6), C(RB + 0.8, 2.5, 4.6, RB - 0.6, 1.8, -1.6), ease(u));
    else if (k === "BREAD") cam = CL(C(RB + 0.6, 1.9, 1.6, RB + 0.2, 1.55, -0.9), C(RB + 0.5, 1.8, 1.2, RB + 0.2, 1.6, -0.9), ease(u));
    else if (k === "PERFECT") cam = CU(bx, bz, 3.4, -0.3);
    else if (k === "SHELF") cam = CL(C(RB + 0.5, 2.6, 4.0, RB + 2.6, 2.3, -3.6), C(RB + 0.9, 2.6, 3.6, RB + 2.6, 2.3, -3.6), ease(u));
    else if (k === "ASKWALK") cam = C(RB - 0.4, 2.7, 6.2, RB + 2.0, 1.7, -0.2, 50);
    else if (k === "ASK" || k === "LOAF") cam = CL(C(RB - 0.4, 2.3, 3.2, RB + 2.2, 2.05, 0.6), C(RB - 0.3, 2.3, 2.9, RB + 2.2, 2.05, 0.6), ease(u));
    else if (k === "SHRUG1" || k === "WORKS1" || k === "CRIED") cam = CU(bx, bz, k === "CRIED" ? 2.6 : 3.6, 0.4, 40);
    else if (k === "TEST1") cam = CL(C(RB, 3.2, 6.0, RB, 1.6, -1.5), C(RB + 0.2, 3.0, 5.4, RB, 1.6, -1.5), ease(u));
    else if (k === "OVEN") { cam = CL(C(RB - 1.2, 2.4, 3.4, RB - 1.0, 1.4, -1.8), C(RB - 1.2, 2.4, 3.0, RB - 1.0, 1.4, -1.8), ease(u)); cam.fov = 54; }
    else if (k === "FLAT" || k === "PANCAKE") cam = k === "FLAT" ? C(RB + 1.4, 2.6, 2.8, RB - 0.2, 1.4, -0.9, 48) : CL(C(RB + 0.4, 2.4, 1.4, RB + 0.2, 1.25, -0.9), C(RB + 0.4, 2.2, 1.1, RB + 0.2, 1.25, -0.9), ease(u)); }
  else if (["GRANNY", "POP", "SHRUG2", "WORKS2", "TEST2", "TRY", "PUSH", "PULL", "HOURS"].includes(k)) { inRoom(RG); env = { ...ROOM, top: "#E9D5F2", hor: "#E9D5F2" };
    const gx = RG, gz = -1.55; const popped = k === "POP" && f >= W(22) - 2; const later = f >= B0("TEST2");
    const jump = popped ? Math.max(0, Math.sin(Math.min(1, (f - W(22) + 2) / 12) * Math.PI)) * 1.4 : 0;
    if (popped) show(R.granny, { x: gx, z: -0.6, y: jump, ry: RY, expr: "grin", shR: [-2.7, 0.3], shL: [-2.7, -0.3] });
    else show(R.granny, { x: gx, z: gz, y: 0.38, ry: RY, sit: true, expr: k === "PUSH" ? "grumpy" : k === "PULL" ? "shocked" : k === "HOURS" ? "tired" : k === "SHRUG2" ? "happy" : "happy",
      shL: k === "PUSH" ? [-0.2, -0.5] : k === "PULL" ? [-1.5, 0.0] : k === "SHRUG2" ? [-0.5, -0.75] : [-0.35, -0.15], shR: k === "PUSH" ? [-0.2, 0.5] : k === "PULL" ? [-1.5, 0.0] : k === "SHRUG2" ? [-0.5, 0.75] : [-0.35, 0.15],
      lean: k === "PUSH" ? 0.25 + 0.05 * Math.sin(f * 1.3) : 0, nod: k === "HOURS" ? 0.3 : 0 });
    if (k === "PUSH") R.granny.root.position.x += 0.03 * Math.sin(f * 2.1);
    if (later) show(max, { x: k === "PULL" ? gx + 0.1 : RG + 2.4, z: k === "PULL" ? -0.1 : 0.2, ry: k === "PULL" ? Math.PI : -0.8, sit: k === "HOURS", y: k === "HOURS" ? 0.35 : 0, expr: k === "HOURS" ? "tired" : k === "PULL" ? "grumpy" : "grin",
      lean: k === "PULL" ? -0.35 : 0, shR: k === "PULL" ? [-1.4, 0.1] : k === "TRY" ? [-2.0, 0.0] : undefined, shL: k === "PULL" ? [-1.4, -0.1] : undefined, nod: k === "HOURS" ? 0.35 : 0 });
    if (k === "HOURS") { X.clockH[0].rotation.z = -f * 0.12; X.clockH[1].rotation.z = -f * 1.4; }
    if (k === "GRANNY") burst(c, HEAD(gx, gz, 2.2), W(19));
    if (k === "GRANNY") cam = CL(C(RG + 1.0, 2.2, 3.6, RG, 1.6, -1.6), C(RG + 0.8, 2.1, 3.2, RG, 1.6, -1.6), ease(u));
    else if (k === "POP") cam = C(RG + 0.4, 2.5, 5.4, RG, 2.1, -1.0, 50);
    else if (k === "SHRUG2" || k === "WORKS2" || k === "PUSH") cam = CU(gx, gz, k === "PUSH" ? 3.2 : 3.4, 0.3, 40, 2.35);
    else if (k === "TEST2") cam = CL(C(RG - 1.2, 3.2, 6.0, RG + 0.6, 1.4, -1.2), C(RG - 1.0, 3.0, 5.4, RG + 0.6, 1.4, -1.2), ease(u));
    else if (k === "TRY") cam = CL(C(RG - 0.6, 2.3, 3.6, RG + 2.4, 2.05, 0.2), C(RG - 0.5, 2.3, 3.2, RG + 2.4, 2.05, 0.2), ease(u));
    else if (k === "PULL") cam = C(RG + 3.4, 2.0, 1.6, RG, 1.5, -1.0, 48);
    else cam = C(RG + 1.6, 3.0, 4.8, RG + 0.3, 2.6, -2.0, 52); }
  else if (k === "TEACHER" || k === "CHALK") { inRoom(RC); env = { ...ROOM, top: "#CFE7D6", hor: "#CFE7D6" }; const tx = RC + 3.6, tz = -2.2;
    show(R.teacher, { x: tx, z: tz, ry: -0.5, expr: k === "CHALK" ? "grin" : "happy", shR: f >= W(31) && k === "TEACHER" ? [-1.4, 0.1] : undefined });
    if (k === "TEACHER") { burst(c, HEAD(tx, tz), W(31)); cam = CL(C(RC + 1.8, 2.5, 4.4, RC + 3.0, 2.2, -2.4), C(RC + 2.0, 2.5, 4.0, RC + 3.2, 2.2, -2.4), ease(u)); }
    else { const p = sm(W(34), W(37) + 6, f); X.chalkPiece.visible = true; const row = Math.min(2, Math.floor(p * 3)), rp = p * 3 - row; X.chalkPiece.position.set(RC - 2.5 + 4.6 * rp, 4.5 - row * 0.82 + 0.03 * Math.sin(f * 1.7), -3.78);
      glow(c, X.chalkPiece.position.clone().add(V3(0, 0, 0.1)), "#FFFFFF", 0.5, 0.6); cam = CL(C(RC + 0.2, 3.4, 6.6, RC, 3.6, -3.9), C(RC + 0.1, 3.4, 6.0, RC, 3.6, -3.9), ease(u)); cam.fov = 52; } }
  else if (["MAYOR", "RAINSTOP", "MAYORQ", "IT", "JUST", "WORKS", "TEST3", "ONEDAY", "SEALED", "RAINED", "HAIL", "COW"].includes(k)) {
    const mx = HALLX, mz = -6.6, my = 0.9; const later = f >= B0("TEST3");
    const wet = k === "MAYOR" || (later && f >= W(208) - 2); env = wet ? GRAY : DAY; rain = k === "MAYOR" ? 1 : k === "RAINSTOP" ? 1 - sm(0, 0.35, u) : wet ? 1 : 0; hail = k === "HAIL" || k === "COW" ? 1 : 0;
    const closeQ = ["MAYORQ", "IT", "JUST", "WORKS"].includes(k);
    show(R.mayor, { x: mx, z: mz, y: my, ry: RY, expr: k === "SEALED" ? "grumpy" : k === "COW" || k === "HAIL" ? "shocked" : k === "RAINED" ? "worried" : closeQ ? "grin" : "happy",
      shR: k === "MAYOR" && f >= W(41) ? [-2.6, 0.2] : k === "SEALED" ? [-2.1, 0.55] : k === "RAINED" || k === "HAIL" ? [-2.9, 0.4] : undefined, shL: k === "HAIL" ? [-2.9, -0.4] : undefined });
    if (later && ["TEST3", "ONEDAY", "SEALED"].includes(k)) show(max, { x: mx + 2.2, z: -4.2, ry: -0.7, expr: "grin", shR: k === "ONEDAY" ? [-2.0, 0.0] : undefined });
    if (k === "MAYOR") burst(c, HEAD(mx, mz, 2.5 + my), W(41));
    if (k === "RAINSTOP") for (let q = 0; q < 6; q++) glow(c, V3(mx - 5 + q * 2, 7.5 + q % 2, -9), "#FFF4C0", 6, 0.25 * sm(0.3, 0.8, u));
    if (k === "HAIL" || k === "RAINED") NP(0, 5).forEach((n, q) => show(R[n], { x: mx - 5 + q * 2.6, z: -3.9 - (q % 2) * 0.4, ry: Math.PI * 0.05 * (q - 2), expr: k === "RAINSTOP" ? "grin" : "shocked", shR: k === "HAIL" ? [-2.9, 0.4] : undefined, shL: k === "HAIL" ? [-2.9, -0.4] : undefined }));
    if (k === "COW") { X.cow.visible = true; const q = ease(u); X.cow.position.set(lerp(mx - 9, mx + 9, u), 8.0 + 1.5 * Math.sin(u * Math.PI), -6); X.cow.rotation.set(0.3 * Math.sin(f * 0.2), 0, f * 0.15); }
    if (k === "MAYOR") cam = CL(C(mx + 2.5, 3.4, 4.4, mx, 2.6, -7.5), C(mx + 2.0, 3.2, 3.8, mx, 2.6, -7.5), ease(u));
    else if (k === "RAINSTOP") { cam = CL(C(mx + 1.6, 1.4, -2.2, mx, 4.2, -8), C(mx + 1.4, 1.3, -2.6, mx, 4.6, -8), ease(u)); cam.fov = 60; }
    else if (closeQ) { const d = k === "IT" ? 3.4 : k === "JUST" ? 2.6 : k === "WORKS" ? 2.0 : 3.6; cam = CU(mx, mz, d, k === "JUST" ? -0.4 : 0.3, k === "WORKS" ? 36 : 40, 2.05 + my); }
    else if (k === "TEST3") cam = CL(C(mx + 6, 3.0, 6, mx, 3, -9), C(mx + 5, 2.8, 5.2, mx, 3, -9), ease(u));
    else if (k === "ONEDAY") cam = CL(C(mx + 1.0, 2.4, -1.4, mx + 2.2, 2.05, -4.2), C(mx + 0.9, 2.4, -1.7, mx + 2.2, 2.05, -4.2), ease(u));
    else if (k === "SEALED") cam = CU(mx, mz, 2.8, 0.3, 40, 2.05 + my);
    else if (k === "RAINED") cam = C(mx - 3, 4.5, 7, mx, 2.5, -7, 50);
    else if (k === "HAIL") cam = C(mx + 3, 1.4, 1.5, mx - 2, 1.2, -4.5, 52);
    else cam = CL(C(mx - 0.5, 1.2, 4.0, mx - 0.5, 6.5, -9), C(mx + 0.5, 1.2, 4.0, mx + 0.5, 6.8, -9), ease(u)); if (k === "COW") cam.fov = 64; }
  else if (["SIGN", "SIGNC", "SIGN73", "EVENING", "BAD1", "SIGN0"].includes(k)) { env = k === "EVENING" || k === "BAD1" ? DUSK : DAY; rain = k === "EVENING" || k === "BAD1" ? 1 : 0;
    const sp = V3(SIGNX, 3.1, -6.2), dir = V3(-Math.cos(0.45), 0, Math.sin(0.45) * 0 + Math.sin(-0.45) * -1);
    const at = (d: number, y = 3.0, side = 0) => C(sp.x + dir.x * d, y, sp.z + dir.z * d + side, sp.x, 3.1, sp.z, 40);
    if (k === "SIGN" || k === "EVENING") cam = CL(at(16, 2.2, 2), at(12, 2.6, 1.5), ease(u)); else if (k === "SIGN73") cam = CL(at(12, 3.0), at(11, 3.0), ease(u)); else cam = CL(at(11, 3.0, -0.5), at(10, 3.1, -0.3), ease(u));
    if (k === "SIGN") NP(0, 4).forEach((n, q) => show(R[n], { x: SIGNX - 8 - q * 1.6, z: -4.2 + (q % 2) * 0.3, ry: Math.PI / 2, ph: f * 0.3 + q, A: 0.35, arm: 0.5, expr: "grin" }));
    if (k === "SIGN0") for (let q = 0; q < 8; q++) star(c, sp.clone().add(V3(-0.4, Math.sin(f * 0.1 + q) * 1.2, (q - 3.5) * 0.6)), 0.25, 0.8); }
  else if (k === "HAPPY") { env = DAY; const xs = [-3, -1, 1, 3]; NP(4, 8).forEach((n, q) => show(R[n], { x: 10 + xs[q], z: 4.1, ry: Math.PI + 0.1 * (q - 1.5), expr: "grin", shR: q % 2 ? [-2.7, 0.2] : undefined, ph: f * 0.4 + q, A: 0.0 }));
    cam = CL(C(10.5, 2.6, -4.2, 10, 2.0, 4.0), C(10.3, 2.5, -3.6, 10, 2.0, 4.0), ease(u)); cam.fov = 52; }
  else if (["BUTME", "MAX", "NEVER", "SILLY", "BADDAY", "PROVE", "LACE", "BUS"].includes(k)) { const mx = MAXX - 2.5, mz = -4.4;
    env = k === "BADDAY" ? GRAY : DAY;
    if (k === "BUS") { const q = u; X.bus.visible = true; X.bus.position.set(lerp(MAXX + 4, MAXX + 30, ease(sm(0.15, 1, q))), 0, -1.6); show(max, { x: lerp(MAXX - 3, MAXX + 2.6, ease(sm(0, 0.7, q))), z: -4.3, ry: Math.PI / 2, ph: f * 0.6, A: q < 0.7 ? 1.0 : 0, arm: 1.1, lean: 0.25, expr: q > 0.6 ? "shocked" : "worried", shR: q > 0.72 ? [-2.4, 0.4] : undefined });
      cam = CL(C(MAXX + 3, 2.6, 6.6, MAXX + 3.5, 1.5, -3), C(MAXX + 3.6, 2.6, 6.2, MAXX + 4.5, 1.5, -3), ease(u)); cam.fov = 62; }
    else if (k === "LACE") { const fall = ease(sm(0.25, 0.6, u)); show(max, { x: mx + lerp(-1.1, 0, ease(sm(0, 0.3, u))), z: mz, ry: Math.PI / 2, ph: f * 0.5, A: u < 0.3 ? 0.9 : 0, expr: "shocked", shR: [-2.6 * fall, 0.3], shL: [-2.6 * fall, -0.3] });
      max.root.rotation.order = "YXZ"; max.root.rotation.x = 1.45 * fall; max.root.position.y = 0.22 + 0.25 * fall; cam = C(mx + 0.7, 1.5, mz + 7.0, mx + 0.7, 1.0, mz, 62); }
    else { const crossed = k === "NEVER"; show(max, { x: mx, z: mz, ry: k === "PROVE" ? 0.2 : 0.1, expr: k === "BUTME" ? "shocked" : k === "SILLY" ? "grumpy" : k === "BADDAY" ? "tired" : k === "PROVE" ? "grin" : "happy",
        shR: crossed ? [-1.35, -0.62] : k === "PROVE" ? [-1.0, 0.5] : k === "SILLY" ? [-0.3, 0.5] : undefined, shL: crossed ? [-1.35, 0.62] : k === "PROVE" ? [-1.0, -0.5] : k === "SILLY" ? [-0.3, -0.5] : undefined,
        sit: k === "BADDAY", y: k === "BADDAY" ? 0.22 - 0.35 : undefined, nod: k === "BADDAY" ? 0.3 : 0, turnHead: k === "SILLY" ? 0.35 * Math.sin(f * 0.15) : 0 });
      if (k === "BADDAY") { R.max.root.position.set(mx, -0.12, -5.2); X.cloud.visible = true; X.cloud.position.set(mx, 3.35, -5.2); rain = 0; for (let q = 0; q < 30; q++) { const m = X.rain[q]; m.visible = true; m.position.set(mx + (random(`cr${q}`) - 0.5) * 1.8, 3.1 - ((f * 0.25 + random(`cy${q}`) * 3) % 3), -5.2 + (random(`cz${q}`) - 0.5) * 1.2); } }
      if (k === "BUTME") cam = CL(C(mx + 0.2, 2.2, mz + 2.2, mx, 2.15, mz, 40), C(mx + 0.2, 2.2, mz + 1.6, mx, 2.15, mz, 40), ease(sm(0, 0.3, u)));
      else if (k === "MAX") cam = CU(mx, mz, 3.4, 0.4, 42);
      else if (k === "NEVER") cam = CU(mx, mz, 3.8, -0.5, 42, 1.9);
      else if (k === "SILLY") cam = CU(mx, mz, 3.0, 0.5, 40);
      else if (k === "BADDAY") cam = CL(C(mx + 1.2, 2.3, 0.4, mx, 2.3, -5.2), C(mx + 1.0, 2.3, -0.2, mx, 2.3, -5.2), ease(u));
      else cam = CL(C(mx + 0.6, 1.0, mz + 4.4, mx, 2.0, mz), C(mx + 0.5, 0.9, mz + 4.0, mx, 2.0, mz), ease(u)); } }
  else if (["TOAST", "SOOT", "TOASTUP", "GOLDEN", "PERFECT2"].includes(k)) { inRoom(RK); env = { ...ROOM, top: "#DDEFFF", hor: "#DDEFFF" }; const good = f >= B0("TOASTUP");
    const pop = k === "TOAST" ? sm(0.2, 0.3, u) : k === "TOASTUP" ? sm(W(285) - 4, W(285) + 4, f) : 1; const hgt = k === "TOASTUP" ? 1.2 * Math.sin(Math.min(1, (f - W(285) + 4) / 20) * Math.PI) * (f >= W(285) - 4 ? 1 : 0) : 0;
    X.toast.forEach((m) => (m.position.y = 1.7 + 0.42 * pop + Math.max(0, hgt))); X.toastM.color.set(good ? "#E0A64A" : "#2A2220"); if (good) { X.toastM.emissive.set("#5A3A00"); X.toastM.emissiveIntensity = 0.25; }
    show(max, { x: RK + 1.6, z: -1.6, ry: -0.6, expr: k === "SOOT" ? "tired" : k === "TOAST" ? "worried" : "grin", shR: k === "PERFECT2" ? [-2.0, 0.1] : undefined });
    if (!good && pop > 0) for (let q = 0; q < 6; q++) smoke(c, V3(RK - 0.3 + (random(`sx${q}`) - 0.5) * 0.4, 2.3 + ((f * 0.03 + q * 0.17) % 1) * 1.6, -3.1), 0.9 + q * 0.1, 0.5);
    if (good) for (let q = 0; q < 6; q++) star(c, V3(RK - 0.3 + (q - 2.5) * 0.25, 2.4 + 0.4 * Math.sin(f * 0.2 + q), -2.9), 0.2, 0.9);
    if (k === "TOAST") cam = CL(C(RK + 0.4, 2.2, -0.2, RK - 0.3, 1.9, -3.2), C(RK + 0.3, 2.2, -0.6, RK - 0.3, 1.9, -3.2), ease(u));
    else if (k === "SOOT") { cam = CU(RK + 1.6, -1.6, 2.8, 0.3, 40); for (let q = 0; q < 3; q++) smoke(c, V3(RK + 1.4 + q * 0.2, 2.6 + q * 0.2, -1.2), 0.8, 0.35); }
    else if (k === "TOASTUP") cam = C(RK + 0.6, 2.4, 1.2, RK - 0.3, 2.2, -3.2, 46);
    else if (k === "GOLDEN") cam = CL(C(RK - 0.2, 2.6, -1.6, RK - 0.3, 2.3, -3.2), C(RK - 0.25, 2.6, -1.9, RK - 0.3, 2.3, -3.2), ease(u));
    else cam = CU(RK + 1.6, -1.6, 3.0, -0.4, 40); }
  else if (k === "NOBODY") { env = DAY; const xs = [-1.6, 0, 1.6]; ["baker", "granny", "mayor"].forEach((n, q) => show(R[n], { x: 12 + xs[q], z: -4.3, ry: 0.1 * (1 - q), expr: "happy", shL: [-0.5, -0.75], shR: [-0.5, 0.75] }));
    cam = CL(C(12.3, 2.4, 3.4, 12, 1.8, -4.3), C(12.2, 2.4, 2.9, 12, 1.8, -4.3), ease(u)); cam.fov = 50; }
  else if (["CROWD", "SEVENTY", "RUINED", "ONLY", "OPENW", "FIRSTTIME", "SAIDIT", "HUSS", "STOPPED", "SUN", "BUSBACK", "MORNING", "CASE", "YOU", "WRITE", "END"].includes(k)) {
    const wx = MAXX + 1.5, wz = -7.6; // Max inside, behind the window
    const sunny = f >= W(270) - 3; const wetEve = !sunny && f < B0("MORNING"); env = sunny ? DAY : DUSK; rain = wetEve ? (k === "STOPPED" ? 1 - sm(0, 0.5, u) : 1) : 0; if (k === "STOPPED") env = { ...DUSK, sun: lerp(0.7, 1.6, u) };
    const open = f >= W(251) ? ease(sm(W(251), W(253) + 4, f)) : 0; X.winL.rotation.y = -1.6 * open; X.winR.rotation.y = 1.6 * open; X.maxWinLight.emissiveIntensity = wetEve ? 0.9 : 0.2;
    const outro = ["YOU", "WRITE", "END"].includes(k);
    if (!outro) show(max, { x: wx + 0.5 * (1 - open), z: wz, ry: RY, expr: k === "RUINED" ? "tired" : k === "SAIDIT" || k === "FIRSTTIME" ? "worried" : k === "ONLY" ? "grumpy" : k === "HUSS" ? "grin" : f >= W(266) ? "grin" : "worried",
      shR: k === "HUSS" || k === "CASE" ? [-2.6, 0.3] : undefined, nod: k === "RUINED" ? 0.3 : 0 });
    const crowdOn = ["CROWD", "SEVENTY", "STOPPED", "SUN"].includes(k); if (crowdOn) { const all = ["baker", "granny", "teacher", "mayor", ...NP(0, 10)]; all.forEach((n, q) => { const row = q < 7 ? 0 : 1, col = row ? q - 7 : q; const x = MAXX - 5 + col * 1.7 + row * 0.8, z = -2.4 + row * 1.4;
      const happy = f >= W(266); show(R[n], { x, z, ry: Math.PI + 0.1 * (col - 3), expr: happy ? "grin" : k === "CROWD" || k === "SEVENTY" ? "grumpy" : "worried", shR: happy && q % 2 ? [-2.7, 0.2] : undefined }); }); }
    if (k === "HUSS") { burst(c, HEAD(wx, wz, 2.6), W(265), 1.6); burst(c, HEAD(wx, wz, 2.6), W(265) + 6, 2.2); }
    if (k === "MORNING") burst(c, HEAD(wx, wz, 2.6), W(301), 1.2);
    if (k === "SUN") for (let q = 0; q < 6; q++) glow(c, V3(MAXX - 6 + q * 2.4, 9 + (q % 2), 14), "#FFF4C0", 7, 0.3);
    if (k === "BUSBACK") { X.bus.visible = true; X.bus.position.set(lerp(MAXX - 30, MAXX - 2.6, ease(sm(0, 0.6, u))), 0, -1.6); }
    if (outro) { show(max, { x: MAXX - 2.2, z: -4.4, ry: 0, expr: "grin", shR: k === "YOU" ? [-1.55, 0.05] : k === "WRITE" ? [-0.3, 0.6] : [-2.6, 0.3], lean: k === "WRITE" ? 0.1 : 0 }); }
    const ox = 0.5 * (1 - open); const ext = (d: number, y = 2.6, dx = 0.0) => C(wx + ox + dx, y, wz + d, wx + ox, 2.35, wz, 40);
    if (k === "CROWD") cam = CL(C(MAXX - 1, 7.0, 8.5, MAXX + 1, 2.2, -7), C(MAXX, 6.6, 7.8, MAXX + 1, 2.2, -7), ease(u));
    else if (k === "SEVENTY") cam = C(MAXX - 1.4, 2.1, -5.6, MAXX - 1.6, 2.0, -2.4, 48);
    else if (k === "RUINED" || k === "FIRSTTIME" || k === "SAIDIT") cam = CL(ext(k === "SAIDIT" ? 2.4 : 3.6), ext(k === "SAIDIT" ? 2.0 : 2.8), ease(u));
    else if (k === "ONLY") cam = ext(3.0, 2.5, -0.6);
    else if (k === "OPENW") cam = CL(ext(5.0, 2.4, 1.0), ext(4.4, 2.4, 0.8), ease(u));
    else if (k === "HUSS") cam = CL(ext(3.2, 2.5), ext(4.6, 2.6), ease(sm(0, 0.5, u)));
    else if (k === "STOPPED") cam = CL(C(MAXX - 1, 6.6, 6.4, MAXX + 1, 2.4, -7), C(MAXX - 0.5, 6.2, 6.0, MAXX + 1, 2.6, -7), ease(u));
    else if (k === "SUN") { cam = CL(C(MAXX - 0.5, 2.4, -6.5, MAXX - 0.5, 2.6, 4), C(MAXX - 0.5, 2.3, -6.4, MAXX - 0.5, 3.0, 4), ease(u)); cam.fov = 64; }
    else if (k === "BUSBACK") { cam = CL(C(MAXX - 2.6, 2.6, 6.6, MAXX - 4, 1.6, -4), C(MAXX - 2.4, 2.6, 6.2, MAXX - 4, 1.6, -4), ease(u)); cam.fov = 60; }
    else if (k === "MORNING") cam = CL(ext(4.0, 2.6, 0.4), ext(3.4, 2.6, 0.3), ease(u));
    else if (k === "CASE") cam = ext(2.6, 2.5, -0.3);
    else if (k === "END") cam = CL(C(MAXX - 2.0, 2.2, -1.2, MAXX - 2.2, 2.0, -4.4), C(MAXX - 14, 14, 9, MAXX, 2, -6), ease(sm(0.1, 1, u)));
    else cam = CU(MAXX - 2.2, -4.4, 3.8, 0, 44, 2.5); if (k === "END") cam.fov = lerp(42, 54, ease(u)); }
  // variant cameras (extra cuts inside a beat): punch-in / slight orbit
  if (v === 1) { const d = cam.p.clone().sub(cam.l); cam = { p: cam.l.clone().add(d.multiplyScalar(0.72)), l: cam.l.clone(), fov: cam.fov - 2 }; }
  else if (v === 2) { const d = cam.p.clone().sub(cam.l); d.applyAxisAngle(V3(0, 1, 0), 0.2); cam = { p: cam.l.clone().add(d.multiplyScalar(0.92)), l: cam.l.clone(), fov: cam.fov }; cam.p.y += 0.15; }
  return { cam, env, rain, hail };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => side < 0 && ((x > 15 && x < 33) || (x > -14 && x < 4) || (x > 52 && x < 62)));
    world.children.forEach((o) => { const p = o.position; if (p.z < 0 && ((p.x > 15 && p.x < 33) || (p.x > -14 && p.x < 4)) && p.z < -5.8) o.visible = false; if (Math.abs(p.x - 4.25) < 0.4 && Math.abs(p.z + 4.2) < 0.2) o.visible = false; if (Math.abs(Math.abs(p.z) - 5.3) < 0.05 && (Math.abs(p.x - 24) < 1 || Math.abs(p.x - 56) < 1 || Math.abs(p.x + 8) < 1)) o.visible = false; if (Math.abs(p.x - 10) < 0.4 && Math.abs(p.z - 3.4) < 0.3) o.visible = false; });
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; });
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 160; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, light, rim, hemi };
  }, []);
  const { root, X, R, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; });
  X.fxA.forEach((s) => (s.visible = false)); X.fxN.forEach((s) => (s.visible = false)); X.stars.forEach((s) => (s.visible = false)); X.rain.forEach((m) => (m.visible = false)); X.hail.forEach((m) => (m.visible = false));
  const ctx: Ctx = { R, X, f, a: { i: 0 }, n: { i: 0 }, s: { i: 0 } };
  const st = stage(ctx); const { cam, env } = st;
  // weather around the camera target
  if (st.rain > 0) { const n = Math.round(X.rain.length * st.rain); const fwd = cam.l.clone().sub(cam.p).setY(0).normalize(), side = V3(-fwd.z, 0, fwd.x);
    for (let q = 0; q < n; q++) { const m = X.rain[q]; m.visible = true; const a = (random(`rx${q}`) - 0.5) * 16, b = 1 + random(`rz${q}`) * 12, y = 9 - ((f * 0.55 + random(`ry${q}`) * 9) % 9);
      m.position.copy(cam.p).add(side.clone().multiplyScalar(a)).add(fwd.clone().multiplyScalar(b)); m.position.y = y; } }
  if (st.hail > 0) { const fwd = cam.l.clone().sub(cam.p).setY(0).normalize(), side = V3(-fwd.z, 0, fwd.x);
    X.hail.forEach((m, q) => { m.visible = true; const a = (random(`hx${q}`) - 0.5) * 10, b = 2 + random(`hz${q}`) * 8, ph = (f * 0.06 + random(`hy${q}`)) % 1;
      m.position.copy(cam.p).add(side.clone().multiplyScalar(a)).add(fwd.clone().multiplyScalar(b)); m.position.y = ph < 0.7 ? lerp(8, 0.3, ph / 0.7) : 0.3 + 0.8 * Math.sin(((ph - 0.7) / 0.3) * Math.PI); }); }
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 600; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp; (scene as any).environmentIntensity = env.night ? 0.08 : 0.3;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.intensity = 1.0; rim.color.set("#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["huss", "bread", "rises", "perfect", "grandma", "pops", "chalk", "itself", "rain", "stops", "sign", "zero", "seventy-three", "thousand", "max", "works", "it", "just", "first", "baker", "mayor", "window", "sun", "bus", "toast", "golden", "you", "one", "stopped", "door", "teacher", "morning", "case"]);
const REDW = new Set(["never", "silly", "burns", "leaves", "snap", "bad", "flat", "pancake", "cried", "rained", "hailed", "cow", "ruined", "nobody", "wrong", "didn't", "pushed", "pulled", "hours", "three"]);
const LOWK = ["PERFECT", "SHRUG1", "WORKS1", "SHRUG2", "WORKS2", "MAYORQ", "IT", "JUST", "WORKS", "BUTME", "MAX", "NEVER", "SILLY", "SOOT", "CRIED", "PUSH", "SEALED", "RUINED", "ONLY", "FIRSTTIME", "SAIDIT", "CASE", "YOU", "WRITE", "PERFECT2", "TRY", "ASK", "LOAF", "ONEDAY", "CHORUS", "HAPPY", "NOBODY"];
const capTop = (k: string) => (LOWK.includes(k) ? 1560 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : HUSS_T, cutN = [...BCUTS, HUSS_T].find((c) => c > s) ?? HUSS_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = c0 === "huss" ? "#FFD23A" : REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc * (c0 === "huss" ? 1.12 : 1)})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 84, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>WHAT WOULD YOU DO<br />WITH ONE HUSS?</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#D4FF3A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#D4FF3A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };

export const HussEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const st = { gray: f >= W(208) - 2 && f < B0("EVENING") && !["TOAST", "SOOT"].includes(k), dusk: f >= B0("EVENING") && f < W(270) - 3 };
  const filt = k === "BADDAY" || (st.gray && ["RAINED", "HAIL", "COW"].includes(k)) || k === "MAYOR" ? GRAY.filt : st.dusk && !["TOAST", "SOOT"].includes(k) ? DUSK.filt : DAY.filt;
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 46, near: 0.05, far: 600 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(8,4,16,0.25) 100%)` }} />
    {cover ? null : ([["MAX: 0 HUSS", W(78), W(89) - 3], ["TEST 1", B0("TEST1"), W(160) - 3, true], ["TEST 2", B0("TEST2"), W(185) - 3, true], ["3 HOURS LATER", W(194), B0("TEST3") - 3], ["TEST 3", B0("TEST3"), W(207) - 3, true],
      ["THAT EVENING", B0("EVENING"), W(229) - 3], ["THE NEXT MORNING", B0("MORNING"), W(304) - 3]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    {cover ? null : <><Ask f={f} a={W(307)} b={HUSS_T} /><DownArrow f={f} a={W(315)} b={END0 + 20} /></>}
    {flash(W(265), "#FFE9A0", 10, 0.55)}{flash(W(270), "#FFFFFF", 8, 0.3)}{flash(W(171), "#FFFFFF", 5, 0.25)}{flash(W(215) + 4, "#FFFFFF", 5, 0.2)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cover ? <div style={{ position: "absolute", top: 120, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 104, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>WHY DOES<br />EVERYONE SAY<br />HUSS?</span></div> : null}
    {cut && !cover ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const HussCover: React.FC = () => <HussEp still={2543} cover />;
