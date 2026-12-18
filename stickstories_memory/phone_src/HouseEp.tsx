import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAPF, sm, lerp, V3, M, box, tex, rb, part, useFredoka, GF, ease, tree } from "./Town";
import { once, shade, softT, SKY, skyDome, blob, NIGHT, GOLD, PostFX, C, lc, ez, POST0, sidingM } from "./Look2";
import type { Mood, Post, Cam } from "./Look2";
import { makeRig2, pose2, runP, walkP, makeWalker, poseWalker, buildNight, CLIFF, LEO } from "./House";
import type { Rig2, P2, Walker, WP, Look2 } from "./House";
import { MW } from "./HouseWords";

// "The night my house ran away" – episode
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const HOUSE_T = END0 + 36;
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const BEATS: [string, number][] = [["OPEN", 0], ["REAL", 9], ["MIDNIGHT", 11], ["LEGS", 15], ["WALK", 22], ["MORNING", 27], ["BAKERY", 37], ["SCHOOL", 44], ["MAYOR", 51], ["SLEEPS", 55], ["EVERY", 60],
  ["LEO", 63], ["ONLY", 67], ["HOLD", 79], ["WOKE", 84], ["BLINK", 93], ["DOOR", 96], ["RAN", 100], ["NOTW", 104], ["GRAB", 107], ["ROOF", 117], ["WHICH", 125], ["OKAY", 129],
  ["JUMP", 132], ["BAKERY2", 138], ["SCHOOL2", 141], ["WHOLE", 144], ["CLIFF", 152], ["SWIM", 166], ["FLY", 169], ["MOMDAD", 172], ["SIXTY", 181],
  ["SO", 186], ["HOSE", 194], ["SPIN", 199], ["THREW", 204], ["CAUGHT", 207], ["KITE", 211], ["CLIMB", 222], ["THREE", 232], ["SAID", 235], ["HEY", 238],
  ["STOP", 246], ["FOOT", 249], ["BLINK2", 255], ["SAT", 258], ["SEA", 262], ["NOW", 269], ["MAPLE", 276], ["WHERE", 286], ["WRITE", 293]];
const NOSPLIT = ["REAL", "EVERY", "RAN", "NOTW", "ROOF", "SWIM", "FLY", "THREW", "CAUGHT", "STOP", "FOOT", "BLINK2", "SAT", "BLINK", "DOOR", "THREE", "WRITE", "WHERE", "KITE", "SAID", "HEY", "HOLD", "LEGS", "ONLY"];
type Sh = { k: string; s: number; e: number; v: number; bs: number; be: number };
const SH: Sh[] = (() => { const out: Sh[] = []; BEATS.forEach(([k, wi], i) => { const bs = i === 0 ? 0 : W(wi) - 3, be = i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : HOUSE_T;
  const cuts = [bs]; if (!NOSPLIT.includes(k)) { let last = bs; for (let j = wi + 1; j < MW.length; j++) { const c = W(j) - 3; if (c >= be - 22) break; if (c - last >= 34 && c > bs + 30) { cuts.push(c); last = c; } } }
  cuts.forEach((s, q) => out.push({ k, s, e: q + 1 < cuts.length ? cuts[q + 1] : be, v: q % 3, bs, be })); }); return out; })();
const BCUTS = BEATS.map(([, wi], i) => (i === 0 ? 0 : W(wi) - 3)).filter((x) => x > 0);
const CUTS = SH.map((x) => x.s).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i];
  return { k: h.k, v: h.v, t: f - h.bs, u: Math.min(1, (f - h.bs) / Math.max(1, h.be - h.bs)), st: f - h.s, su: Math.min(1, (f - h.s) / Math.max(1, h.e - h.s)) }; };
const B0 = (k: string) => SH.find((x) => x.k === k)!.bs;
const BE = (k: string) => SH.filter((x) => x.k === k).slice(-1)[0].be;
export const HOUSE_SHOTS = SH.length;

// ---------------------------------------------------------------- textures / props
const signT = (t: string, bg: string, fg: string, w = 512, h = 140, fs = 92) => once("sg" + t + bg + fg + w + h, () => tex(w, h, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 22); g.fill(); g.strokeStyle = "#FFFFFF"; g.lineWidth = 8; g.stroke();
  g.fillStyle = fg; g.font = `400 ${fs}px ${CAPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + 6); }));
const SMat = (t: string, bg: string, fg: string, w?: number, h?: number, fs?: number) => once("sm" + t + bg + fg + w + h, () => new THREE.MeshStandardMaterial({ map: signT(t, bg, fg, w, h, fs), roughness: 0.6, emissive: new THREE.Color("#FFFFFF"), emissiveMap: signT(t, bg, fg, w, h, fs), emissiveIntensity: 0.35 }));
const clockT = (hh: number, mm: number, lit = false) => once(`clk${hh}${mm}${lit}`, () => tex(256, 256, (g) => { g.fillStyle = "#FFF8E8"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2A1E14"; g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillStyle = "#2A1E14"; g.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); }
  const hand = (a: number, l: number, w: number) => { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
  g.strokeStyle = lit ? "#D62828" : "#2A1E14"; hand(((hh % 12) + mm / 60) / 12 * Math.PI * 2, 58, 14); hand(mm / 60 * Math.PI * 2, 88, 9); g.fillStyle = "#2A1E14"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill(); }));
const digT = (s: string) => once("dig" + s, () => tex(256, 110, (g) => { g.fillStyle = "#14141C"; g.beginPath(); g.roundRect(4, 4, 248, 102, 16); g.fill(); g.fillStyle = "#FF3B3B"; g.font = `400 78px ${CAPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, 128, 60); }));
const zzzT = () => once("zzz", () => tex(128, 128, (g) => { g.fillStyle = "#FFFFFF"; g.strokeStyle = "#2A2A5A"; g.lineWidth = 10; g.font = `400 110px ${CAPF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeText("Z", 64, 70); g.fillText("Z", 64, 70); }));
const winT = () => once("winNight", () => tex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#141A5A"); gr.addColorStop(1, "#5E45A8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(random("ws" + i) * 256, random("wt" + i) * 180, 2, 2); } g.fillStyle = "#FFF6DA"; g.beginPath(); g.arc(180, 70, 30, 0, 7); g.fill();
  g.fillStyle = "#2A2560"; for (let x = 0; x < 256; x += 40) { g.fillRect(x, 200 - random("wr" + x) * 40, 30, 80); g.beginPath(); g.moveTo(x - 4, 200 - random("wr" + x) * 40); g.lineTo(x + 15, 180 - random("wr" + x) * 40); g.lineTo(x + 34, 200 - random("wr" + x) * 40); g.fill(); } }));
const LOT = (p: THREE.Object3D, x: number, z: number) => { const s = box(p, 5.6, 0.16, 5, x, 0.08, z, "#B9B4A8"); s.receiveShadow = true; box(p, 0.14, 1.1, 0.14, x + 3.4, 0.55, z + 3, "#6B4A2E"); box(p, 0.5, 0.36, 0.6, x + 3.4, 1.2, z + 3, "#3D7DD8"); };

// ---------------------------------------------------------------- cast
const MOM: Look2 = { skin: "#C98B5E", hair: "#2B1B12", shirt: "#F7B2D9", pants: "#F7B2D9", shoe: "#F4F4F4", iris: "#5A3A1E", style: "bun", pat: "stripe" };
const DAD: Look2 = { skin: "#D9A47C", hair: "#3B2416", shirt: "#7DD3FC", pants: "#3D5A80", shoe: "#3D5A80", iris: "#3A2A20", style: "short", beard: true, pat: "stripe" };
const NPCL: Look2[] = [{ skin: "#F2C9A0", hair: "#E0B341", shirt: "#FFD166", pants: "#FFD166", shoe: "#8D5A97", iris: "#3D7DD8", style: "short", pat: "stripe" },
  { skin: "#8D5A3B", hair: "#1E1410", shirt: "#9BE7A0", pants: "#2A9D8F", shoe: "#F4F4F4", iris: "#3A2A20", style: "bun", pat: "plaid" },
  { skin: "#E2B48F", hair: "#6B3E26", shirt: "#C3A6FF", pants: "#5C4B51", shoe: "#2B2B33", iris: "#4A2A18", style: "short", pat: "plaid", beard: true },
  { skin: "#F6D2B5", hair: "#A0522D", shirt: "#FFB4A2", pants: "#E76F51", shoe: "#F4F4F4", iris: "#2E7D32", style: "curly", pat: "stripe" }];

// ---------------------------------------------------------------- sets
const buildSets = () => {
  const N = buildNight(); const R = N.R;
  const bakery = makeWalker({ w: 6, d: 5, col: "#FFE0B5", roof: "#B23A48", door: "#7A4A22", seed: "bak", sign: SMat("BAKERY", "#B23A48", "#FFF3D6") });
  const school = makeWalker({ w: 8.5, d: 5.5, col: "#F4A261", roof: "#3D5A80", door: "#264653", seed: "sch", floors: 2, sign: SMat("SCHOOL", "#264653", "#FFD23F") });
  const mayor = makeWalker({ w: 6.6, d: 5.4, col: "#FFFFFF", roof: "#D4A017", door: "#8D1B3D", trim: "#F4E3B5", seed: "may", floors: 2, sign: SMat("MAYOR", "#8D1B3D", "#FFD23F") });
  // school bell tower + clock on its roof
  const tower = new THREE.Group(); school.body.add(tower); tower.position.set(-2.6, 0.36 + school.h, -0.2);
  { const tw = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.6, 1.7), sidingM("#F4A261")); tw.position.y = 1.8; tw.castShadow = true; tower.add(tw); box(tower, 2.1, 0.2, 2.1, 0, 3.7, 0, "#3D5A80");
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.6, 4), M("#3D5A80", 0.7)); cap.position.y = 4.6; cap.rotation.y = Math.PI / 4; cap.castShadow = true; tower.add(cap); }
  const clockM = new THREE.MeshStandardMaterial({ map: clockT(11, 58), roughness: 0.5, emissive: new THREE.Color("#FFF2C8"), emissiveIntensity: 0.25 }); const clk = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), clockM); clk.position.set(0, 2.4, 0.87); tower.add(clk);
  // mayor: columns
  [-2.4, -1.2, 1.2, 2.4].forEach((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 2.4, 10), M("#F4E3B5", 0.6)); c.position.set(x, 0.36 + 1.2, mayor.d / 2 + 0.5); c.castShadow = true; mayor.body.add(c); });
  box(mayor.body, 6.4, 0.25, 1.2, 0, 0.36 + 2.5, mayor.d / 2 + 0.4, "#F4E3B5");
  const specials = [bakery, school, mayor]; specials.forEach((H) => { R.add(H.g); R.add(H.blob); });
  // neighbor's coiled garden hose on its roof (next to the chimney)
  const nb = N.walkers[4]; const coil = new THREE.Group(); nb.body.add(coil); coil.position.copy(nb.chimneyTop.position).add(V3(-1.0, -1.25, 0.6));
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42 - k * 0.04, 0.07, 8, 24), M("#2FB84F", 0.5)); t.rotation.x = Math.PI / 2; t.position.y = k * 0.12; coil.add(t); }
  const hoseM = M("#2FB84F", 0.5); const hose = new THREE.Mesh(new THREE.BufferGeometry(), hoseM); hose.castShadow = true; hose.frustumCulled = false; R.add(hose);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.07, 8, 32), hoseM); loop.castShadow = true; R.add(loop);
  // day sets: empty lots, lake + bakery, hill + school, river + bridge + mayor
  const DX = -200;
  for (let k = 0; k < 4; k++) LOT(R, DX + 20 + k * 10, -11);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(16, 40), new THREE.MeshStandardMaterial({ color: "#3FA7E0", roughness: 0.15, metalness: 0.2 })); lake.rotation.x = -Math.PI / 2; lake.position.set(DX - 10, 0.04, 40); R.add(lake);
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; const r0 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7, 0), M("#9A94A8", 1)); r0.position.set(DX - 10 + Math.cos(a) * 16.2, 0.2, 40 + Math.sin(a) * 16.2); r0.scale.y = 0.5; R.add(r0); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), new THREE.MeshStandardMaterial({ color: "#5FB84A", roughness: 1 })); hill.scale.set(15, 6.2, 8); hill.position.set(DX + 40, -1.2, 62); hill.receiveShadow = true; hill.castShadow = true; R.add(hill);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(260, 9), new THREE.MeshStandardMaterial({ color: "#3FA7E0", roughness: 0.15, metalness: 0.2 })); river.rotation.x = -Math.PI / 2; river.position.set(DX - 20, 0.035, -60); R.add(river);
  const bridge = new THREE.Group(); bridge.position.set(DX + 10, 0, -60); R.add(bridge); box(bridge, 7.6, 0.5, 16, 0, 1.3, 0, "#B9A27E"); [-3.7, 3.7].forEach((x) => { box(bridge, 0.25, 0.8, 16, x, 1.95, 0, "#8A7458"); });
  [-6, 6].forEach((z) => box(bridge, 7.6, 1.3, 1.2, 0, 0.6, z, "#8A7458"));
  for (let k = 0; k < 8; k++) tree(R, DX - 40 + k * 13, 25 + random("dt" + k) * 6, "dt" + k, 1);
  // street sign "MAPLE ST" (for the end gag)
  const maple = new THREE.Group(); R.add(maple); box(maple, 0.14, 3, 0.14, 0, 1.5, 0, "#5A6070"); const ms = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), SMat("MAPLE ST", "#2E8B57", "#FFFFFF", 512, 128, 84)); ms.position.set(0, 2.8, 0.08); maple.add(ms);
  const ms2 = ms.clone(); ms2.rotation.y = Math.PI; ms2.position.z = -0.08; maple.add(ms2);
  const endSign = new THREE.Group(); R.add(endSign); endSign.position.set(CLIFF - 3.5, 0, -6.8); box(endSign, 0.14, 2.6, 0.14, -0.9, 1.3, 0, "#6B4A2E"); box(endSign, 0.14, 2.6, 0.14, 0.9, 1.3, 0, "#6B4A2E");
  { const es = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), SMat("END OF TOWN", "#C81E2E", "#FFFFFF", 512, 180, 70)); es.position.set(0, 2.2, 0.1); endSign.add(es); endSign.rotation.y = -0.6; }
  // rooms (far away): Leo's room and parents' room
  const room = (x: number, wall: string, floor: string) => { const g = new THREE.Group(); g.position.set(x, 0, 220); R.add(g);
    box(g, 9, 0.2, 8, 0, 0.1, 0, floor, false).receiveShadow = true; const wm = M(wall, 0.9); [[0, 3, -4, 9, 6, 0.2], [-4.5, 3, 0, 0.2, 6, 8], [4.5, 3, 0, 0.2, 6, 8]].forEach(([a, b, c, d, e, h2]) => { const m = box(g, d, e, h2, a, b, c, wm as any, false); m.receiveShadow = true; });
    box(g, 9, 0.2, 8, 0, 6, 0, shade(wall, -0.1), false);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.8), new THREE.MeshBasicMaterial({ map: winT(), toneMapped: false, color: new THREE.Color(1.2, 1.2, 1.3) })); win.position.set(-1.6, 3.4, -3.88); g.add(win);
    box(g, 2.5, 0.16, 0.2, -1.6, 2.42, -3.85, "#FFFFFF", false); box(g, 2.5, 0.16, 0.2, -1.6, 4.38, -3.85, "#FFFFFF", false); box(g, 0.12, 1.8, 0.2, -1.6, 3.4, -3.85, "#FFFFFF", false);
    const pl = new THREE.PointLight("#FFC98A", 6, 14, 1.5); pl.position.set(2.5, 4.5, 1); g.add(pl); const ml = new THREE.PointLight("#8FA2FF", 4, 10, 1.5); ml.position.set(-1.6, 3.4, -2.6); g.add(ml);
    return g; };
  const leoRoom = room(0, "#7DB7E8", "#B78A5A"), parRoom = room(30, "#E8C7A0", "#9C6E44");
  const bed = (g: THREE.Object3D, x: number, z: number, w: number, col: string) => { box(g, w, 0.6, 3.6, x, 0.4, z, "#7A4A22"); box(g, w - 0.1, 0.35, 3.4, x, 0.85, z, "#F4F1EA"); box(g, w + 0.1, 0.25, 2.3, x, 1.08, z + 0.6, col); box(g, w * 0.7, 0.22, 0.7, x, 1.12, z - 1.3, "#FFFFFF"); box(g, w, 1.4, 0.2, x, 1, z - 1.8, "#7A4A22"); };
  bed(leoRoom, 2, -1.8, 2, "#35B85A"); bed(parRoom, 1.5, -1.8, 3.2, "#B388FF");
  // bedpost Leo holds on to + alarm clock
  box(leoRoom, 0.22, 2.6, 0.22, 0.85, 1.3, 0.1, "#7A4A22");
  const dig = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.39), new THREE.MeshBasicMaterial({ map: digT("23:59"), toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) })); dig.position.set(3.6, 1.35, -3.5); leoRoom.add(dig); box(leoRoom, 1.6, 0.9, 1, 3.6, 0.45, -3.5, "#7A4A22");
  const roomProps: THREE.Object3D[] = []; for (let k = 0; k < 4; k++) { const b2 = box(leoRoom, 0.5, 0.7, 0.4, -3.3 + k * 0.6, 4.5, -3.6, ["#E63946", "#FFD23F", "#3D7DD8", "#35B85A"][k]); roomProps.push(b2); } box(leoRoom, 3, 0.12, 0.6, -2.4, 4.1, -3.6, "#7A4A22");
  const zz = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzzT(), transparent: true, depthWrite: false })); s.visible = false; R.add(s); return s; });
  const puffs = Array.from({ length: 30 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), transparent: true, depthWrite: false, color: "#8E8AAE" })); s.visible = false; R.add(s); return s; });
  const stars = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.4, 0.8), toneMapped: false })); s.visible = false; R.add(s); return s; });
  const pebbles = Array.from({ length: 8 }, (_, k) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + 0.08 * random("pb" + k), 0), M("#7A7290", 1)); m.visible = false; R.add(m); return m; });
  return { ...N, bakery, school, mayor, clockM, hose, loop, coil, maple, endSign, leoRoom, parRoom, dig, roomProps, zz, puffs, stars, pebbles, DX };
};
type Sets = ReturnType<typeof buildSets>;

// ---------------------------------------------------------------- staging helpers
type Ctx = { X: Sets; R: Record<string, Rig2>; f: number; pi: { i: number }; si: { i: number }; zi: { i: number }; hoseP: THREE.Vector3[] | null; loopAt: { p: THREE.Vector3; n: THREE.Vector3; r: number } | null };
const NB = 4; // neighbor's walker index
const SPD = 0.3, PHS = 0.42; // running speed (units/frame) matches the stride
const showW = (c: Ctx, H: Walker, p: WP) => { H.blob.visible = true; poseWalker(H, p); };
const showP = (c: Ctx, n: string, p: P2) => { const r = c.R[n]; pose2(r, p); const b = (r as any).shadowB as THREE.Mesh; b.visible = p.ground !== false || (p.y ?? 0) < 0.5; b.position.set(p.x, 0.05 + (p.ground === false ? 0 : (p.y ?? 0)), p.z); };
const puff = (c: Ctx, pos: THREE.Vector3, s: number, o: number) => { const sp = c.X.puffs[c.pi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.setScalar(s); (sp.material as THREE.SpriteMaterial).opacity = o; };
const dust = (c: Ctx, x: number, z: number, t0: number, n = 8, rad = 2.5) => { const t = c.f - t0; if (t < 0 || t > 24) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2, r = rad + t * 0.12; puff(c, V3(x + Math.cos(a) * r, 0.4 + t * 0.03, z + Math.sin(a) * r), 0.8 + t * 0.05, 0.4 * (1 - t / 24)); } };
const sparkle = (c: Ctx, pos: THREE.Vector3, t0: number, n = 10, big = 1) => { const t = c.f - t0; if (t < 0 || t > 20) return; for (let q = 0; q < n; q++) { const sp = c.X.stars[c.si.i++]; if (!sp) return; const a = (q / n) * Math.PI * 2; sp.visible = true;
  sp.position.copy(pos).add(V3(Math.cos(a) * (0.3 + t * 0.09) * big, Math.sin(a) * (0.3 + t * 0.09) * big, 0.2)); sp.scale.setScalar(0.11 * big * (1 - t / 22)); (sp.material as THREE.SpriteMaterial).opacity = 1 - t / 20; } };
const zzz = (c: Ctx, pos: THREE.Vector3, s = 1) => { for (let q = 0; q < 3; q++) { const sp = c.X.zz[c.zi.i++]; if (!sp) return; const ph = ((c.f * 0.012 + q / 3) % 1); sp.visible = true; sp.position.copy(pos).add(V3(ph * 0.8 * s, ph * 2.2 * s, 0)); sp.scale.setScalar((0.35 + ph * 0.5) * s); (sp.material as THREE.SpriteMaterial).opacity = sm(0, 0.15, ph) * (1 - sm(0.7, 1, ph)); } };
// crowd of running houses around a moving centre (all run toward +x)
const crowd = (c: Ctx, xc: number, skip: number[] = [], spread = 1) => c.X.walkers.forEach((H, i) => { if (skip.includes(i)) return; const lane = [-10, -16, 26, -22, -28, 32, -34, 38][i % 8] * spread, dx = ((i * 23.7) % 90) - 45;
  showW(c, H, { x: xc + dx + Math.sin(c.f * 0.01 + i) * 2, z: lane + (random("cz" + i) - 0.5) * 2, ry: Math.PI / 2, ph: c.f * PHS + i * 1.7, A: 1, run: 1, lit: random("l" + i) > 0.3 ? 2.6 : 0.3, blink: (c.f + i * 13) % 80 < 4 ? 1 : 0 }); });
const homeX = (i: number) => [-90, -76, -62, -18, -4, 10, 24][i]; // home spots on z = -11 (i < 7) / +11 (i >= 7)
const homes = (c: Ctx, legs: number, blinkAll = 0, skip: number[] = []) => c.X.walkers.forEach((H, i) => { if (skip.includes(i)) return; const side = i < 7 ? -1 : 1, x = side < 0 ? homeX(i) : -82 + (i - 7) * 14;
  showW(c, H, { x, z: side * 11, ry: side < 0 ? 0 : Math.PI, legs, sit: legs < 1 ? 0 : 0, lit: random("hl" + i) > 0.4 ? 2.4 : 0.2, blink: blinkAll, A: 0 }); });
const LEOX = -32, LEOZ = -11, NBX = -48;
const roofPos = (H: Walker, dz = 0) => H.body.localToWorld(H.roofTop.position.clone().add(V3(0, -0.05, dz)));
const handW = (r: Rig2, i: number) => r.hand[i].getWorldPosition(V3(0, 0, 0));
const tubeTo = (c: Ctx, pts: THREE.Vector3[]) => { c.hoseP = pts; };
const sag = (a: THREE.Vector3, b: THREE.Vector3, s: number, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return a.clone().lerp(b, t).add(V3(0, -Math.sin(Math.PI * t) * s, 0)); });

// ---------------------------------------------------------------- stage
type St = { cam: Cam; mood: Mood; post: Post; shake: number; roll: number; dream: number; speed: number };
const NPOST: Post = { ...POST0, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
const stage = (c: Ctx): St => {
  const { X, f } = c; const { k, v, t, u, st, su } = shotAt(f); const LH = X.leoH, NH = X.walkers[NB];
  let cam: Cam = C([0, 3, 10], [0, 2, 0], 50), mood: Mood = NIGHT, post: Post = { ...NPOST }, shake = 0, roll = 0, dream = 0, speed = 0;
  const foc = (p: THREE.Vector3, ap = 0.0015, mb = 0.006) => { post = { ...post, focus: cam.p.distanceTo(p), ap, maxb: mb }; };
  const day = () => { mood = GOLD; post = { ...POST0 }; };
  const L = (p: P2) => showP(c, "leo", p);
  const runLeoH = (x: number, extra: Partial<WP> = {}) => showW(c, LH, { x, z: -1.8, ry: Math.PI / 2, ph: f * PHS, A: 1, run: 1, lit: 2.8, ...extra });
  const runNB = (x: number, extra: Partial<WP> = {}) => showW(c, NH, { x, z: 4.4, ry: Math.PI / 2, ph: f * PHS + 2.1, A: 1, run: 1, lit: 2.4, ...extra });
  const onRoof = (H: Walker, p: Partial<P2>, dz = 0) => { const q = roofPos(H, dz); L({ x: q.x, z: q.z, y: q.y, ry: Math.PI / 2, rz: H.body.rotation.z * 0.8, ...p } as P2); return q; };
  const chaseX = (x0: number) => x0 + SPD * t;
  // ================= INTRO
  if (k === "OPEN") { // town at night, houses strolling down the street
    const x0 = -30 + 0.12 * t; X.walkers.forEach((H, i) => { if (i > 6) return; const lane = [-1.8, 1.8][i % 2]; showW(c, H, { x: x0 - i * 9 + (i % 2) * 4, z: lane, ry: Math.PI / 2, ph: f * 0.2 + i * 1.3, A: 0.8, run: 0, lit: 2.6, blink: (f + i * 17) % 90 < 4 ? 1 : 0 }); });
    cam = lc(C([x0 + 8, 1.2, 9], [x0 - 6, 3.2, 0], 52), C([x0 + 9, 2.6, 11], [x0 - 8, 3.6, 0], 50), ez(u)); foc(V3(x0 - 2, 3, 0), 0.001, 0.004); }
  if (k === "REAL") { const H = X.walkers[0]; const ph = 0.2 + t * 0.2; showW(c, H, { x: 0, z: 0, ry: Math.PI / 2, ph, A: 1, run: 0, lit: 2.6 }); cam = C([3.5, 1.8, 8.5], [0.4, 2.4, 0], 44); foc(V3(0.6, 1.6, 0));
    const step = Math.floor((ph + Math.PI / 2) / Math.PI) * Math.PI - Math.PI / 2 + Math.PI; shake = 0.12 * Math.max(0, 1 - (t % 15) / 6); }
  if (k === "MIDNIGHT") { const H = X.school; homes(c, 0, 0); showW(c, H, { x: -110, z: -12, ry: 0, legs: 0, lit: 0.6, blink: 1 });
    X.clockM.map = clockT(t < 18 ? 11 : 12, t < 18 ? 59 : 0, t >= 18); X.clockM.needsUpdate = true; const cp = H.body.localToWorld(V3(-2.6, 0.36 + H.h + 2.4, 0.67));
    cam = lc(C([cp.x + 0.4, cp.y - 0.6, cp.z + 7.5], [cp.x, cp.y, cp.z], 30), C([cp.x + 0.2, cp.y - 0.3, cp.z + 5.2], [cp.x, cp.y, cp.z], 28), ez(u)); foc(cp, 0.002, 0.006); if (t >= 18) sparkle(c, cp.clone().add(V3(0, 0, 0.3)), B0(k) + 18, 10, 1.6); shake = t >= 18 && t < 26 ? 0.05 : 0; }
  if (k === "LEGS") { const lg = sm(0, 1, (t - 8) / 14), boing = t > 22 ? 1 + 0.22 * Math.exp(-(t - 22) / 5) * Math.sin((t - 22) * 0.8) : 1;
    homes(c, lg, lg > 0.1 ? 0 : 1, [NB]); showW(c, LH, { x: LEOX, z: LEOZ, ry: 0, legs: lg * boing, lit: 2.6, blink: t < 6 ? 1 : 0, lookY: 0.3, sq: t > 22 ? 1 + 0.1 * Math.exp(-(t - 22) / 4) * Math.sin((t - 22) * 0.9) : 1 });
    showW(c, NH, { x: NBX, z: LEOZ, ry: 0, legs: sm(0, 1, (t - 14) / 12), lit: 2.4 });
    cam = lc(C([LEOX + 6, 1.4, 4], [LEOX - 0.5, 3.2, LEOZ], 50), C([LEOX + 8, 2.2, 6.5], [LEOX - 1, 4.4, LEOZ], 50), ez(u)); foc(V3(LEOX, 3, LEOZ)); if (t > 8 && t < 30) shake = 0.06; dust(c, LEOX, LEOZ, B0(k) + 9, 10, 3.2); }
  if (k === "WALK") { const x0 = -60 + 0.12 * t; showW(c, LH, { x: x0, z: -1.8, ry: Math.PI / 2, ph: f * 0.2, A: 0.8, lit: 2.6, lookX: 0.4 }); showW(c, NH, { x: x0 - 2, z: 4.2, ry: Math.PI / 2, ph: f * 0.2 + 2.5, A: 0.8, lit: 2.4, lookX: -0.4 });
    X.walkers.forEach((H, i) => { if (i === NB || i > 9) return; showW(c, H, { x: x0 - 14 - i * 8, z: i % 2 ? 4 : -2, ry: Math.PI / 2, ph: f * 0.2 + i, A: 0.8, lit: 2.4 }); });
    cam = v === 0 ? lc(C([x0 + 10, 2, 13], [x0, 3.5, 1], 48), C([x0 + 6, 2.4, 14], [x0 - 2, 3.5, 1], 48), u) : lc(C([x0 - 12, 9, 15], [x0 - 2, 3, 0], 46), C([x0 - 8, 10, 15], [x0, 3, 0], 46), su); foc(V3(x0, 3, 1)); }
  // ================= MORNING (day sets)
  if (k === "MORNING") { day(); const DX = X.DX; // empty lots, people in pajamas looking for their houses
    const P = [["n0", DX + 22, -8, 0.4], ["n1", DX + 31, -7, -0.3], ["n2", DX + 41, -8.5, 0.9], ["n3", DX + 50, -7.5, -0.8]] as [string, number, number, number][];
    P.forEach(([n, x, z, ry], q) => { const look = Math.sin(f * 0.05 + q * 1.7); showP(c, n, { x, z, ry: ry + 0.6 * look, ...(q % 2 ? walkP(f * 0.18 + q, 0.6) : {}), aR: q === 0 ? [-2.6, 0.2, -1.3] : q === 2 ? [-1.2, 0.3, -1.9] : undefined, expr: q === 1 ? "shocked" : "worried", turn: 0.4 * look, tilt: 0.15 * look }); });
    cam = v === 0 ? lc(C([DX + 26, 3, 6], [DX + 36, 1.6, -9], 46), C([DX + 30, 3.4, 6], [DX + 38, 1.6, -9], 46), su) : lc(C([DX + 36, 1.9, -3.5], [DX + 31, 1.7, -7.5], 40), C([DX + 35, 1.9, -3], [DX + 31, 1.8, -7.5], 38), su); foc(V3(DX + 33, 1.6, -8)); }
  if (k === "BAKERY") { day(); const DX = X.DX; showW(c, X.bakery, { x: DX - 10, z: 21, ry: Math.PI, legs: 0.25, sit: 0, lit: 0, blink: (t % 70) < 5 ? 1 : 0.3, lookY: -0.5 });
    showP(c, "n1", { x: DX - 4, z: 18, ry: 2.6, ...walkP(f * 0.2, 0.7), expr: "happy" });
    cam = lc(C([DX - 7, 2.4, 8.5], [DX - 10, 3.2, 22], 46), C([DX - 8, 2.6, 9.5], [DX - 10, 3.3, 22], 44), su); foc(V3(DX - 10, 2.5, 19)); }
  if (k === "SCHOOL") { day(); const DX = X.DX; const peek = sm(0.2, 0.55, u); showW(c, X.school, { x: DX + 40 + lerp(0, 4.5, peek), z: 70, ry: Math.PI, legs: 0.42, lit: 0, lookX: -0.7, lookY: -0.2, blink: (t % 60) < 4 ? 1 : 0.35, roll: lerp(0, 0.12, peek) });
    cam = C([DX + 42, 2.4, 36], [DX + 44, 5.4, 62], 40); foc(V3(DX + 41, 5.5, 62), 0.001, 0.004); }
  if (k === "MAYOR" || k === "SLEEPS") { day(); const DX = X.DX; const bx = DX + 10, H = X.mayor; showW(c, H, { x: bx, z: -60, ry: Math.PI / 2, legs: 0.0, lit: 0, blink: 1, y: 1.55, ground: false, sq: 1 + 0.02 * Math.sin(f * 0.1) });
    zzz(c, H.body.localToWorld(V3(1.5, H.h + 2.6, 2.6)), 2.2);
    cam = k === "MAYOR" ? lc(C([bx + 28, 6, -36], [bx, 3, -60], 44), C([bx + 22, 5, -40], [bx, 3.5, -60], 44), ez(u)) : lc(C([bx + 13, 4.2, -54], [bx, 4.4, -60], 44), C([bx + 11.5, 4.3, -54.5], [bx, 4.5, -60], 42), u); foc(V3(bx, 4, -60)); }
  if (k === "EVERY") { const beat = t < 24 ? 0 : t < 48 ? 1 : 2; homes(c, 1, 0); X.walkers.forEach((H, i) => { if (i === NB) return; showW(c, H, { x: -90 + i * 9 + t * 0.2, z: i % 2 ? 2 : -2, ry: Math.PI / 2, ph: f * 0.24 + i, A: 0.9, lit: 2.4 }); });
    cam = [C([-40, 1.0, 9], [-48, 3, 0], 40), C([-30, 6, 14], [-45, 3, 0], 48), C([-22, 16, 22], [-46, 2, 0], 52)][beat]; foc(V3(-46, 3, 0), 0.001, 0.004); }
  // ================= LEO
  if (k === "LEO") { homes(c, 0, 0, [NB]); showW(c, NH, { x: NBX, z: LEOZ, ry: 0, legs: 0, lit: 2.4 }); showW(c, LH, { x: LEOX, z: LEOZ, ry: 0, legs: 0, lit: 2.8, blink: 1 });
    L({ x: LEOX + 1.2, z: LEOZ + 4.2, ry: 0.25, aR: t > 10 ? [-2.7, 0.35 + 0.25 * Math.sin(t * 0.35), -0.4] : undefined, expr: "grin", lamp: 1, hairV: 0.4 * Math.sin(t * 0.3), nod: -0.05 });
    cam = lc(C([LEOX + 3.6, 1.7, LEOZ + 9.6], [LEOX + 1.0, 2.0, LEOZ + 4], 36), C([LEOX + 2.6, 1.9, LEOZ + 8.0], [LEOX + 1.1, 2.0, LEOZ + 4], 34), ez(u)); foc(V3(LEOX + 1.2, 2.2, LEOZ + 4.2), 0.002, 0.007); }
  if (k === "ONLY") { const R0 = X.leoRoom.position; // in bed, wide awake; clock 23:59
    L({ x: R0.x + 2, z: R0.z - 0.4, y: 1.0, rx: -Math.PI / 2, ry: 0, ground: false, expr: "grin", turn: 0.3, lamp: 0, aL: [0.1, -0.1, -0.2], aR: [-2.8, 0.3, -1.6] });
    cam = lc(C([R0.x + 2.6, 4.2, R0.z + 1.6], [R0.x + 2, 1.3, R0.z - 2.5], 42), C([R0.x + 2.4, 3.8, R0.z + 0.6], [R0.x + 2, 1.3, R0.z - 2.6], 38), ez(u)); foc(V3(R0.x + 2, 1.4, R0.z - 2.6), 0.002, 0.006); }
  if (k === "HOLD") { const R0 = X.leoRoom.position; const sw = Math.sin(t * 0.22); X.leoRoom.rotation.z = 0.12 * sw; X.leoRoom.position.y = 0.15 * Math.abs(Math.sin(t * 0.22));
    X.leoRoom.updateMatrixWorld(true); const post = X.leoRoom.localToWorld(V3(0.85, 1.9, 0.1));
    L({ x: post.x - 0.15, z: R0.z + 0.62, y: X.leoRoom.position.y + 0.2, ry: -Math.PI / 2 + 0.3, rz: 0.12 * sw, aR: [-1.55, 0.25, -0.5], aL: [-1.4, -0.1, -0.9], lL: [-0.2, 0.3], lR: [0.35, 0.4], expr: "grin", lamp: 0, hairX: sw, ground: false });
    cam = C([R0.x - 2.6, 2.6, R0.z + 3.6], [R0.x + 0.5, 1.8, R0.z - 0.2], 44); roll = -0.08 * sw; shake = 0.04; foc(V3(R0.x + 0.6, 1.8, R0.z + 0.6)); }
  // ================= WAKE + RUN
  if (k === "WOKE") { homes(c, 0, 0, [NB]); showW(c, NH, { x: NBX, z: LEOZ, ry: 0, legs: 0, lit: 2.4, blink: 1 }); const open = sm(0.05, 0.25, u);
    showW(c, LH, { x: LEOX, z: LEOZ, ry: 0, legs: 0, lit: 2.8, blink: 1 - open, lookX: open > 0.9 ? Math.sin(t * 0.25) : 0, lookY: 0.1, sq: 1 + 0.015 * Math.sin(t * 0.6) });
    cam = lc(C([LEOX + 1, 3.2, LEOZ + 13], [LEOX, 3.0, LEOZ], 46), C([LEOX + 0.5, 3.2, LEOZ + 10], [LEOX, 3.1, LEOZ], 44), ez(u)); foc(V3(LEOX, 3, LEOZ + 2.5)); }
  if (k === "BLINK") { showW(c, LH, { x: LEOX, z: LEOZ, ry: 0, legs: 0, lit: 2.8, blink: t % 12 < 4 ? 1 : 0, lookX: Math.sin(t * 0.5) * 0.8, lookY: 0.2 });
    const e = LH.body.localToWorld(V3(0, 0.36 + LH.h - 1.15, LH.d / 2)); cam = C([e.x + 0.3, e.y + 0.2, e.z + 6.8], [e.x, e.y, e.z], 40); foc(e); }
  if (k === "DOOR") { showW(c, LH, { x: LEOX, z: LEOZ, ry: 0, legs: 0, lit: 2.8, shake: 1.6, lookX: -0.4, lookY: -0.6 }); const d = LH.body.localToWorld(V3(0, 1.3, LH.d / 2));
    cam = C([d.x + 1.2, d.y - 0.3, d.z + 4.4], [d.x, d.y + 0.1, d.z], 40); foc(d); shake = 0.03; }
  if (k === "RAN") { // stands up and sprints off (turns toward +x)
    const lg = sm(0, 1, t / 8), turn = sm(6, 14, t), go = Math.max(0, t - 12); homes(c, 1, 0, [NB]); showW(c, NH, { x: NBX, z: LEOZ, ry: 0, legs: 1, lit: 2.4, lookX: 0.8 });
    const x = LEOX + 0.06 * go * go * (go < 20 ? 1 : 0) + (go >= 20 ? 24 + (go - 20) * SPD * 1.5 : 0), z = LEOZ + sm(10, 24, t) * 6;
    showW(c, LH, { x, z, ry: turn * Math.PI / 2, ph: f * PHS, A: sm(8, 14, t), run: 1, legs: lg, lit: 2.8, lookX: 0.8 }); dust(c, LEOX, LEOZ, B0(k) + 2, 10, 3); dust(c, LEOX + 3, LEOZ + 2, B0(k) + 14, 8, 2);
    cam = C([LEOX - 2, 2.2, LEOZ + 15], [LEOX + 4, 3.2, LEOZ + 2], 52); foc(V3(LEOX + 3, 3, LEOZ + 2)); shake = t < 16 ? 0.06 : 0; }
  if (k === "NOTW") { const x = chaseX(-50); runLeoH(x, { lookX: 0.8 }); crowd(c, x, [NB]); runNB(x - 14);
    cam = lc(C([x + 14, 1.0, 10], [x, 3.4, -1.8], 46), C([x + 12, 1.0, 9], [x, 3.6, -1.8], 46), u); foc(V3(x, 3, -1.8)); speed = 0.8; shake = 0.04 * (0.5 + 0.5 * Math.sin(f * PHS * 2)); }
  if (k === "GRAB") { // Leo flicks the headlamp on, jumps out the side window onto the neighbour's roof
    const x = chaseX(-40); runLeoH(x); runNB(x + 0.5); crowd(c, x, [NB]);
    const win = LH.body.localToWorld(V3(-(LH.w / 2 + 0.3), 0.36 + LH.h - 1.5, 0)), tgt = roofPos(NH), ju = sm(0.45, 0.85, u);
    if (u < 0.45) { L({ x: win.x, z: win.z - 0.2, y: win.y - 0.6, ry: 0.2, ground: false, expr: u < 0.2 ? "shocked" : "grin", lamp: sm(0.12, 0.2, u), aR: u < 0.25 ? [-2.6, 0.2, -1.5] : undefined, lL: [0, 0.1], lR: [0, 0.1] }); }
    else { const p = win.clone().lerp(tgt, ju); p.y += Math.sin(Math.PI * ju) * 3; L({ x: p.x, z: p.z, y: p.y, ry: 0.3, ground: ju >= 1, rx: ju < 1 ? -0.3 : 0, aL: [-2.6, -0.4, -0.3], aR: [-2.6, 0.4, -0.3], lL: [-1.2, 1.4], lR: [0.4, 0.8], expr: "grin", lamp: 1, hairX: 1 }); }
    cam = v === 0 ? lc(C([x + 13, 5.5, 1.4], [x, 5.2, 1.4], 48), C([x + 12, 5.8, 1.4], [x, 5.6, 1.6], 46), su) : lc(C([x + 12, 7.5, 2.5], [x, 6.5, 2.2], 50), C([x + 13, 8, 2.8], [x, 7, 2.8], 50), su); foc(V3(x, 5.5, 1.4)); speed = 0.4; }
  if (k === "ROOF") { const x = chaseX(-36); runNB(x); runLeoH(x - 3); const q = onRoof(NH, { ...runP(0, 0), lL: [-0.6, 1.2], lR: [0.4, 1.3], aL: [-0.6, -0.8, -0.6], aR: [-0.6, 0.8, -0.6], expr: "shocked", lamp: 1, sq: t < 10 ? lerp(0.72, 1, t / 10) : 1 }, 0);
    cam = C([q.x + 3, q.y + 1.2, q.z + 5.5], [q.x, q.y + 1.2, q.z], 42); foc(q); shake = t < 8 ? 0.12 : 0.03; dust(c, q.x, q.z, B0(k), 6, 0.6); }
  if (k === "WHICH") { const x = chaseX(-30); runNB(x, { lookX: -0.7 }); runLeoH(x + 8); crowd(c, x, [NB]); const q = onRoof(NH, { aL: [-0.6, -1.0, -0.3], aR: [-0.5, 1.0, -0.3], lL: [-0.3, 0.6], lR: [0.3, 0.6], expr: "worried", lamp: 1, hairV: Math.sin(f * PHS * 2) });
    cam = lc(C([x - 6, 3, 12.5], [x, 5.5, 4.4], 50), C([x - 3, 3.2, 12.5], [x + 1, 5.8, 4.4], 50), u); foc(V3(x, 5, 4)); speed = 0.5; }
  if (k === "OKAY") { const x = chaseX(-20); runNB(x); crowd(c, x, [NB]); const q = onRoof(NH, { ...runP(0.2, 0.15), aR: su > 0.4 && v === 1 ? [-1.6, 0.2, -1.6] : [-0.4, 0.5, -1.4], expr: v === 0 ? "worried" : "grin", lamp: 1, hairX: 0.8 + 0.2 * Math.sin(f * 0.4), nod: -0.05 });
    cam = C([q.x + 4.4, q.y + 2.3, q.z + 1.8], [q.x, q.y + 2.0, q.z], 36); foc(V3(q.x, q.y + 2, q.z), 0.002, 0.007); speed = 0.5; }
  // ================= ROOF TO ROOF
  if (k === "JUMP") { const x = chaseX(-10); runNB(x); const H2 = X.walkers[0], H3 = X.walkers[2]; showW(c, H2, { x: x + 4, z: -3, ry: Math.PI / 2, ph: f * PHS + 1, A: 1, run: 1, lit: 2.6 }); showW(c, H3, { x: x + 8, z: -10, ry: Math.PI / 2, ph: f * PHS + 3, A: 1, run: 1, lit: 2.6 });
    const seg = Math.min(2, Math.floor(u * 3)), ju = (u * 3) % 1, A0 = [roofPos(NH), roofPos(H2), roofPos(H3)][seg], B1 = [roofPos(H2), roofPos(H3), roofPos(H3)][seg];
    const p = A0.clone().lerp(B1, sm(0, 0.8, ju)); p.y += Math.sin(Math.PI * sm(0, 0.8, ju)) * 3.2; const air = ju < 0.8 && seg < 2;
    L({ x: p.x, z: p.z, y: p.y, ry: Math.PI / 2 - 0.6, ground: !air || true, ...(air ? { aL: [-2.8, -0.3, -0.3], aR: [-2.8, 0.3, -0.3], lL: [-1.3, 1.6], lR: [0.5, 1.0], hairX: 1 } : runP(f * PHS, 0.6)), expr: "grin", lamp: 1 });
    crowd(c, x, [NB, 0, 2]); cam = lc(C([x + 10, 8, 14], [x + 4, 7, -3], 50), C([x + 14, 9, 12], [x + 7, 7, -6], 50), u); foc(V3(x + 4, 7, -3)); speed = 0.5; }
  if (k === "BAKERY2") { const x = chaseX(10); showW(c, X.bakery, { x: x + 2, z: -9, ry: Math.PI / 2, ph: f * PHS, A: 1, run: 1, lit: 2.6, lookX: 0.5 }); const H3 = X.walkers[2]; showW(c, H3, { x, z: -2, ry: Math.PI / 2, ph: f * PHS + 3, A: 1, run: 1, lit: 2.6 });
    const q = onRoof(H3, { ...runP(f * 0.3, 0.7), expr: "grin", lamp: 1, turn: -0.6 }); crowd(c, x, [NB, 2]);
    cam = C([x + 10, 6, 8], [x + 1, 6.5, -6], 50); foc(V3(x + 2, 6, -6)); speed = 0.5; }
  if (k === "SCHOOL2") { const x = chaseX(20); showW(c, X.school, { x: x + 3, z: -1, ry: Math.PI / 2, ph: f * PHS, A: 1, run: 1, lit: 2.6 }); const tw = X.school.body.localToWorld(V3(-2.6, 0.36 + X.school.h + 6, -0.2));
    const ju = sm(0.1, 0.9, u), a = tw.clone().add(V3(-4, -3.2, 5)), b = tw.clone().add(V3(5, -3.2, -5)), p = a.lerp(b, ju); p.y += Math.sin(Math.PI * ju) * 3.5;
    L({ x: p.x, z: p.z, y: p.y, ry: Math.PI / 2 + 0.7, ground: false, rx: 0.4 * Math.sin(Math.PI * ju), aL: [-2.8, -0.4, -0.2], aR: [-2.8, 0.4, -0.2], lL: [-1.4, 1.8], lR: [-1.0, 1.8], expr: "grin", lamp: 1, hairX: 1 });
    crowd(c, x, [NB]); cam = C([x - 2, tw.y - 3, 14], [x + 3, tw.y, 0], 50); foc(tw, 0.001, 0.004); speed = 0.5; }
  if (k === "WHOLE") { const x = chaseX(-10); crowd(c, x, [], 0.7); showW(c, X.bakery, { x: x + 10, z: 6, ry: Math.PI / 2, ph: f * PHS, A: 1, run: 1, lit: 2.6 }); showW(c, X.school, { x: x - 8, z: -14, ry: Math.PI / 2, ph: f * PHS + 1, A: 1, run: 1, lit: 2.6 });
    showW(c, X.mayor, { x: x - 22, z: 10, ry: Math.PI / 2, ph: f * PHS + 2, A: 1, run: 1, lit: 2.6 }); runLeoH(x + 22); runNB(x + 2);
    cam = lc(C([x - 40, 26, 36], [x, 2, 0], 48), C([x - 30, 30, 30], [x + 8, 2, 0], 48), u); post = { ...post, maxb: 0.002, focus: 50 }; }
  if (k === "CLIFF") { const x = lerp(CLIFF - 50, CLIFF - 34, u); runLeoH(x); crowd(c, x - 30, [NB]); showP(c, "leo", { x: -999, z: 0, ry: 0 });
    const bp = LH.body.getWorldPosition(V3(0, 0, 0)); // camera rides with the house body: ground-lock step bumps no longer jolt the frame
    cam = v === 0 ? C([bp.x - 13, bp.y + 3.2, bp.z + 1.3], [bp.x + 22, bp.y + 0.7, bp.z], 46) : lc(C([CLIFF + 2, 4, 9], [x, 3.5, -1.8], 42), C([CLIFF + 1, 4.5, 8], [x, 3.5, -1.8], 40), su); foc(V3(x, 3, -1.8), 0.001, 0.004); }
  if (k === "SWIM") { dream = 1; const H = X.walkers[1]; const bob = Math.sin(t * 0.25); showW(c, H, { x: CLIFF + 30, z: 0, ry: Math.PI / 2 + 0.4, ph: t * 0.6, A: 1, run: 1, lit: 0.3, blink: 0, lookY: 0.8, ground: false, y: -16 - 2.4 - t * 0.06 + 0.3 * bob, roll: 0.2 * bob });
    cam = C([CLIFF + 43, -11.5, 13], [CLIFF + 30, -14.5, 0], 44); foc(V3(CLIFF + 30, -14, 0)); }
  if (k === "FLY") { dream = 1; const H = X.walkers[3]; const fall = sm(0.35, 1, u); showW(c, H, { x: CLIFF + 2 + u * 10, z: 0, ry: Math.PI / 2, ph: t * 0.9, A: 1, run: 1, lit: 0.3, lookY: -0.8, ground: false, y: 1 + Math.sin(Math.PI * Math.min(1, u * 1.6)) * 3 - fall * fall * 22, roll: 0.5 * Math.sin(t * 0.6) * fall });
    cam = C([CLIFF - 8, 3, 14], [CLIFF + 6, -2, 0], 50); foc(V3(CLIFF + 6, 0, 0)); }
  if (k === "MOMDAD") { const R0 = X.parRoom.position; const sw = Math.sin(t * 0.2); X.parRoom.rotation.z = 0; X.parRoom.updateMatrixWorld(true); // no room tilt: blanket would slide over faces
    showP(c, "mom", { x: R0.x + 0.9, z: R0.z - 0.4, y: 1.0, rx: -Math.PI / 2, ry: 0, rz: 0, ground: false, expr: "tired", turn: 0.3 });
    showP(c, "dad", { x: R0.x + 2.1, z: R0.z - 0.4, y: 1.0, rx: -Math.PI / 2, ry: 0, rz: 0, ground: false, expr: "tired", turn: -0.2, aL: [-2.9, -0.2, -1.2] });
    zzz(c, V3(R0.x + 2.7, 1.9, R0.z - 3.0), 0.8); X.roomProps.forEach((b2, q) => { b2.rotation.z = 0.15 * Math.sin(t * 0.2 + q); });
    cam = lc(C([R0.x + 1.6, 4.4, R0.z + 1.8], [R0.x + 1.5, 1.2, R0.z - 2.6], 46), C([R0.x + 1.6, 4.0, R0.z + 0.9], [R0.x + 1.5, 1.2, R0.z - 2.7], 42), ez(u)); roll = -0.06 * sw; foc(V3(R0.x + 1.6, 1.4, R0.z - 2.2)); }
  if (k === "SIXTY") { const x = lerp(CLIFF - 34, CLIFF - 28, u); runLeoH(x); crowd(c, x - 40, [NB]);
    cam = lc(C([x - 14, 13, 6], [x + 16, 0, -2], 48), C([x - 11, 12, 5], [x + 18, 0, -2], 48), u); post = { ...post, maxb: 0.002, focus: 30 }; }
  // ================= HOSE
  const hoseFromCoil = () => NH.body.localToWorld(X.coil.position.clone().add(V3(0, 0.3, 0)));
  if (k === "SO" || k === "HOSE") { const x = chaseX(k === "SO" ? 0 : 6); runNB(x); runLeoH(x + 9, { lookX: -0.6 }); crowd(c, x, [NB]);
    const grab = k === "HOSE" ? sm(0.15, 0.4, u) : 0;
    const q = onRoof(NH, { ...(grab > 0 ? { aR: [lerp(-0.6, -1.4, grab), 0.4, -1.0], aL: [-0.8, -0.3, -1.4], lL: [-0.5, 0.9], lR: [0.3, 0.9] } : { aL: [-0.2, -0.3, -0.3], aR: [-0.2, 0.3, -0.3], turn: v === 0 ? Math.sin(t * 0.08) * 0.8 : 0.3 }), expr: k === "SO" ? "worried" : "grin", lamp: 1 });
    if (k === "HOSE") { const h = handW(c.R.leo, 1); const co = hoseFromCoil(); tubeTo(c, sag(co, grab > 0.5 ? h : co.clone().add(V3(0.3, 0.1, 0.2)), 0.3, 10)); }
    cam = k === "SO" ? C([q.x + 3.6, q.y + 2.4, q.z + 3.8], [q.x, q.y + 1.6, q.z], 42) : C([q.x + 2.6, q.y + 2.0, q.z + 3.6], [q.x - 0.3, q.y + 1.3, q.z], 40); foc(V3(q.x, q.y + 1.5, q.z), 0.002, 0.006); speed = 0.4; }
  if (k === "SPIN" || k === "THREW") { const x = chaseX(k === "SPIN" ? 12 : 16); runNB(x); runLeoH(x + 7.5, { lookX: -0.7 }); crowd(c, x, [NB]);
    const throwU = k === "THREW" ? sm(0, 0.6, u) : 0;
    const q = onRoof(NH, { aR: k === "SPIN" ? [-2.9, 0.2, -0.3] : [lerp(-2.9, -1.2, sm(0, 0.25, u)), 0.2, -0.2], aL: [-0.9, -0.3, -1.2], lL: [-0.5, 0.9], lR: [0.3, 0.9], expr: "grin", lamp: 1, hairX: 0.5, twist: k === "THREW" ? lerp(-0.4, 0.5, sm(0, 0.25, u)) : -0.2 });
    const h = handW(c.R.leo, 1), co = hoseFromCoil(); const ch = LH.body.localToWorld(LH.chimneyTop.position.clone());
    if (k === "SPIN") { const a = f * 0.55, lp = h.clone().add(V3(Math.cos(a) * 1.2, 0.6, Math.sin(a) * 1.2)); c.loopAt = { p: lp, n: V3(0, 1, 0), r: 0.8 }; tubeTo(c, [...sag(co, h, 0.4, 8), lp]); }
    else { const lp = throwU < 1 ? h.clone().add(V3(0, 0.6, 0)).lerp(ch, throwU) : ch.clone(); lp.y += Math.sin(Math.PI * throwU) * 2.5; c.loopAt = { p: lp, n: V3(0, 1, 0), r: 0.8 - 0.2 * throwU }; tubeTo(c, [...sag(co, h, 0.4, 8), ...sag(h, lp, 0.6 * (1 - throwU) + 0.2, 10).slice(1)]); }
    cam = k === "SPIN" ? C([q.x + 3.4, q.y + 1.6, q.z + 5.2], [q.x, q.y + 2.4, q.z], 44) : lc(C([x + 3, q.y + 1, 12], [x + 4, q.y + 1.5, 1], 46), C([x + 4, q.y + 1, 12], [x + 6, q.y + 1.5, 0], 46), u); foc(V3(q.x, q.y + 2, q.z)); speed = 0.4; }
  if (k === "CAUGHT") { const x = chaseX(24); runLeoH(x); runNB(x - 7.5); const ch = LH.body.localToWorld(LH.chimneyTop.position.clone()); c.loopAt = { p: ch.clone().add(V3(0, -0.45 + 0.1 * Math.exp(-t / 6) * Math.sin(t), 0)), n: V3(0, 1, 0), r: lerp(0.8, 0.55, sm(0, 6, t)) };
    const h0 = ch.clone().add(V3(-7.5, -1.5, 6)); tubeTo(c, [h0, ...sag(h0, ch, 0.3 * (1 - sm(0, 8, t)), 10).slice(1)]); onRoof(NH, { aR: [-1.4, 0.2, -0.3], aL: [-0.9, -0.3, -1.2], expr: "grin", lamp: 1 });
    cam = C([ch.x + 2.4, ch.y + 0.8, ch.z + 3.2], [ch.x, ch.y - 0.2, ch.z], 38); foc(ch); shake = t < 8 ? 0.06 : 0; }
  if (k === "KITE") { const x = chaseX(30) - (t > 0 ? 0 : 0); runLeoH(x, { lookX: -0.4 }); crowd(c, x - 10, [NB]); const ch = LH.body.localToWorld(LH.chimneyTop.position.clone());
    const sway = Math.sin(t * 0.09), lp = ch.clone().add(V3(-6.5, 1.4 + 1.2 * sway, 1.5 * Math.cos(t * 0.07)));
    L({ x: lp.x, z: lp.z, y: lp.y - 1.2, ry: Math.PI / 2, rx: 1.25, rz: 0.15 * sway, ground: false, aL: [-2.95, -0.15, -0.1], aR: [-2.95, 0.15, -0.1], lL: [0.2 + 0.25 * Math.sin(t * 0.5), 0.5], lR: [0.1 - 0.25 * Math.sin(t * 0.5), 0.6], expr: "grin", lamp: 1, hairX: 1, hairV: Math.sin(t * 0.7) });
    const hh = handW(c.R.leo, 0).lerp(handW(c.R.leo, 1), 0.5); c.loopAt = { p: ch.clone().add(V3(0, -0.45, 0)), n: V3(0, 1, 0), r: 0.55 }; tubeTo(c, sag(hh, ch, 0.15, 12));
    cam = v === 0 ? lc(C([hh.x - 2, hh.y + 1.2, hh.z + 8], [hh.x + 1.5, hh.y - 0.3, hh.z], 48), C([hh.x - 1.2, hh.y + 1.3, hh.z + 7.5], [hh.x + 2, hh.y - 0.3, hh.z], 48), su) : C([hh.x - 1.2, hh.y + 0.9, hh.z + 5.2], [hh.x - 0.9, hh.y - 0.4, hh.z], 46); foc(hh); speed = 0.9; }
  // ================= DOOR + KNOCK
  const doorPos = () => LH.body.localToWorld(V3(0, 1.2, LH.d / 2 + 0.1));
  const leoAtDoor = (p: Partial<P2>, dy = 0, dz = 0) => { const d = LH.body.localToWorld(V3(0.95, 0.15 + dy, LH.d / 2 + 0.55 + dz)); L({ ...p, x: d.x, z: d.z, y: d.y, ry: LH.g.rotation.y + Math.PI, ground: false, lL: [-0.3, 0.6], lR: [0.1, 0.4], aL: p.aL ?? [-2.2, -0.2, -0.4] } as P2); return d; };
  if (k === "CLIMB" || k === "THREE" || k === "SAID" || k === "HEY") { const x = k === "CLIMB" ? lerp(CLIFF - 26, CLIFF - 19, u) : lerp(CLIFF - 19, CLIFF - 10, UBx(f, "THREE", "HEY")); runLeoH(x, { A: k === "HEY" ? 0.7 : 1, lookY: -0.7, lookX: 0.5, blink: k === "HEY" && t % 40 < 4 ? 1 : 0 });
    const kn = k === "THREE" ? Math.max(0, Math.sin((t / 12) * Math.PI * 2)) : 0, d = doorPos();
    const dy = k === "CLIMB" ? lerp(3.2, 0, ease(sm(0, 0.45, u))) : 0;
    leoAtDoor({ aR: k === "THREE" ? [-1.6 + 0.5 * kn, 0.2, -1.3 - 0.6 * kn] : k === "CLIMB" ? [-2.6, 0.2, -0.5] : [-1.2, 0.3, -0.9], aL: k === "CLIMB" ? [-2.7, -0.2, -0.4] : [-2.2, -0.2, -0.4], expr: k === "HEY" ? "happy" : k === "CLIMB" ? "worried" : "grin", lamp: k === "SAID" || k === "HEY" ? 0.4 : 1, nod: k === "SAID" ? 0.1 : k === "HEY" ? -0.12 : 0 }, dy, k === "HEY" ? 1.25 : 0);
    if (k === "THREE") shake = kn > 0.95 ? 0.03 : 0;
    const LW = (x0: number, y0: number, z0: number) => LH.body.localToWorld(V3(x0, y0, LH.d / 2 + z0));
    if (k === "CLIMB") cam = lc(C([x + 10, 4.5, 4.5], [x + 2.5, 3.6, -1.2], 46), C([x + 9, 4.0, 3.5], [x + 2.6, 3.2, -1.2], 44), u);
    if (k === "THREE") { const p0 = LW(4.2, 1.9, 4.4), l0 = LW(0.4, 1.6, 0.4); cam = C([p0.x, p0.y, p0.z], [l0.x, l0.y, l0.z], 40); }
    if (k === "SAID") { const p0 = LW(1.7, 3.0, 4.0), l0 = LW(LH.w * 0.27, 0.36 + LH.h - 1.25, 0); cam = C([p0.x, p0.y, p0.z], [l0.x, l0.y, l0.z], 44); }
    if (k === "HEY") { const p0 = LW(1.2, 2.25, 0.22), l0 = LW(0.95, 2.3, 1.6); cam = C([p0.x, p0.y, p0.z], [l0.x, l0.y, l0.z], 52); }
    foc(d); speed = k === "HEY" ? 0 : 0.3; }
  // ================= STOP AT THE CLIFF
  const STOPX = CLIFF - 3.6;
  const stopPose = (extra: Partial<WP> = {}): WP => ({ x: STOPX, z: -1.8, ry: Math.PI / 2, ph: 0, A: 0, lit: 2.8, ...extra });
  const footOver = (H: Walker) => { H.hip[1].rotation.x = -0.75; H.knee[1].rotation.x = 0.35; H.hip[0].rotation.x = 0.12; H.knee[0].rotation.x = 0.1; H.body.rotation.x = -0.06; H.g.updateMatrixWorld(true); };
  if (k === "STOP") { const sk = sm(0, 0.45, u); const x = lerp(STOPX - 7, STOPX, ease(sk)); showW(c, LH, { x, z: -1.8, ry: Math.PI / 2, ph: f * PHS * (1 - sk), A: 1 - sk * 0.7, run: 1 - sk, lit: 2.8, lean: -0.25 * Math.sin(Math.PI * sk), lookY: -0.6, blink: 0 });
    if (sk > 0.95) footOver(LH); leoAtDoor({ expr: "shocked", lamp: 0.4 }); for (let q = 0; q < 6; q++) dust(c, x - 1 - q * 1.2, -1.8, B0(k) + q * 2, 4, 1.2);
    cam = C([STOPX - 3, 3.6, 17], [STOPX - 1.5, 3.6, -1.8], 44); foc(V3(STOPX, 2.5, -1.8)); shake = sk < 0.95 ? 0.05 : 0; }
  if (k === "FOOT" || k === "BLINK2" || k === "SAT") { const satU = k === "SAT" ? sm(0.05, 0.7, u) : 0; showW(c, LH, stopPose({ blink: k === "BLINK2" ? (t % 22 < 5 ? 1 : 0) : 0, lookY: k === "BLINK2" ? 0.4 : -0.6, legs: 1, sit: 0 }));
    if (satU < 0.01) footOver(LH); else { // fold legs: lower the body to the ground
      const lg = 1 - satU; poseWalker(LH, stopPose({ legs: Math.max(0.02, lg), lookY: 0.3, blink: satU > 0.3 && satU < 0.45 ? 1 : 0, sq: satU > 0.95 ? 1 - 0.06 * Math.exp(-(t - 0.7 * (BE(k) - B0(k))) / 4) : 1 })); }
    if (k === "FOOT") { const ft = LH.foot[1].getWorldPosition(V3(0, 0, 0)); X.pebbles.forEach((m, q) => { const tt = (t - q * 5) / 30; m.visible = tt > 0 && tt < 1; m.position.set(CLIFF + 0.4 + q * 0.12, ft.y - 0.5 - tt * tt * 18, -1.8 + (random("pz" + q) - 0.5) * 2); m.rotation.set(tt * 4, tt * 3, 0); });
      cam = C([CLIFF + 4.5, 1.6, 3.8], [CLIFF + 0.2, 1.0, -1.8], 46); foc(ft); }
    if (k === "BLINK2") { const e = LH.body.localToWorld(V3(0, 0.36 + LH.h - 1.15, LH.d / 2)), cp = LH.body.localToWorld(V3(-1.2, 0.36 + LH.h - 1.6, LH.d / 2 + 7)); cam = C([cp.x, cp.y, cp.z], [e.x, e.y, e.z], 42); foc(e); leoAtDoor({ expr: "happy", lamp: 0.4 }); }
    if (k === "SAT") { cam = lc(C([STOPX - 8, 3, 12], [STOPX + 1, 2.2, -1.8], 46), C([STOPX - 7, 3.4, 11], [STOPX + 1, 1.8, -1.8], 46), u); foc(V3(STOPX, 2, -1.8)); dust(c, STOPX, -1.8, B0(k) + Math.round(0.7 * (BE(k) - B0(k))), 10, 3);
      const rp = roofPos(LH, 0.8); L({ x: rp.x - 2.6, z: -6.3, ry: 0.9, expr: "happy", lamp: 0.4, aR: [-2.6, 0.4 + 0.2 * Math.sin(t * 0.3), -0.4] }); } }
  if (k === "SEA" || k === "NOW") { showW(c, LH, stopPose({ legs: 0.02, lookY: 0.3, lookX: 0.6, lit: 2.8, blink: (t % 90) < 4 ? 1 : 0 }));
    const q = roofPos(LH, 1.0); L({ x: q.x, z: q.z - 0.6, y: q.y - 0.6, ry: Math.PI / 2, ground: false, lL: [-1.5, 1.5], lR: [-1.5, 1.4], aL: [0.2, -0.2, -0.3], aR: k === "NOW" ? [-0.3, 0.9, -0.4] : [0.2, 0.2, -0.3], expr: "happy", lamp: 0, hairV: 0.3 * Math.sin(f * 0.07) });
    cam = k === "SEA" ? lc(C([STOPX - 10, 8.5, 0.5], [CLIFF + 30, 4, -2.5], 48), C([STOPX - 8.5, 8, 0.2], [CLIFF + 30, 5, -2.5], 48), u) : lc(C([CLIFF + 7, q.y + 0.4, 3.5], [STOPX, q.y - 1.6, -1.8], 46), C([CLIFF + 6, q.y + 0.6, 3], [STOPX, q.y - 1.4, -1.8], 44), u);
    foc(k === "SEA" ? V3(STOPX, 6, -1.8) : q, 0.0012, 0.005); }
  if (k === "MAPLE") { day(); showW(c, LH, stopPose({ legs: 0.02, lit: 0, lookY: -0.4, lookX: -0.6 })); X.maple.position.set(STOPX - 0.4, 0, 5.4); X.maple.rotation.set(0, 0.5, -0.06); X.maple.visible = true;
    const d = LH.body.localToWorld(V3(0, 0, LH.d / 2)); showP(c, "mom", { x: d.x - 3.5 - 1.6, z: d.z + 3.2, ry: -2.2, ...walkP(f * 0.15, 0.5), expr: "tired", aR: [-2.4, 0.3, -1.6] }); showP(c, "dad", { x: d.x - 3.6 - 1.4, z: d.z + 4.6, ry: -2.0, ...walkP(f * 0.15 + 2, 0.5), expr: "tired", aL: [-2.3, -0.3, -1.6] });
    L({ x: STOPX - 2.2, z: 3.4, ry: 0.4, expr: "grin", lamp: 0, aL: [-0.4, -0.3, -1.8], aR: [0.1, 0.3, -0.2], tilt: 0.15, nod: 0.05 });
    cam = lc(C([STOPX - 12, 2.4, 9], [STOPX - 3, 2.3, 2.5], 44), C([STOPX - 11, 2.4, 8], [STOPX - 3.2, 2.3, 2.8], 42), u); foc(V3(STOPX - 3, 2, 3)); }
  if (k === "WHERE" || k === "WRITE") { showW(c, LH, stopPose({ legs: 0.02, lookY: 0.3, lookX: 0.6, lit: 2.8, blink: (t % 70) < 4 ? 1 : 0 })); const q = roofPos(LH, 1.0);
    L({ x: q.x, z: q.z - 0.6, y: q.y - 0.6, ry: Math.PI / 2 - 1.2, ground: false, lL: [-1.5, 1.5], lR: [-1.5, 1.4], aL: [0.2, -0.2, -0.3], aR: [-2.5, 0.4 + 0.25 * Math.sin(t * 0.3), -0.4], expr: "grin", lamp: 0 });
    cam = lc(C([STOPX + 0.5, q.y + 1.5, 9], [q.x, q.y + 0.2, q.z], 42), C([STOPX + 2, q.y + 2.2, 12], [q.x, q.y, q.z], 46), ease(Math.min(1, (f - B0("WHERE")) / (END0 - B0("WHERE"))))); foc(q); } // one continuous move over WHERE+WRITE
  return { cam, mood, post, shake, roll, dream, speed };
};
const UBx = (f: number, a: string, b: string) => Math.max(0, Math.min(1, (f - B0(a)) / Math.max(1, BE(b) - B0(a))));

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const X = buildSets(); const R: Record<string, Rig2> = { leo: makeRig2(LEO), mom: makeRig2(MOM), dad: makeRig2(DAD) }; NPCL.forEach((l, i) => (R["n" + i] = makeRig2(l)));
    Object.values(R).forEach((r) => { X.R.add(r.root); (r as any).shadowB = blob(X.R, 0, 0, 1.6, 1.3, 0.8); });
    X.R.add(skyDome());
    const moonL = new THREE.DirectionalLight("#9DB0FF", 1); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); const sc = moonL.shadow.camera as THREE.OrthographicCamera; sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 220;
    moonL.shadow.bias = -0.0005; moonL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#7C8CFF", "#3A2E6A", 0.75); const rim = new THREE.DirectionalLight("#B48CFF", 1.0);
    return { X, R, moonL, hemi, rim }; }, []);
  const { X, R, moonL, hemi, rim } = B;
  // reset
  [...X.walkers, X.leoH, X.bakery, X.school, X.mayor].forEach((H) => { H.g.visible = false; H.blob.visible = false; });
  Object.values(R).forEach((r) => { r.root.visible = false; ((r as any).shadowB as THREE.Mesh).visible = false; });
  [...X.puffs, ...X.stars, ...X.zz].forEach((s) => (s.visible = false)); X.pebbles.forEach((m) => (m.visible = false)); X.hose.visible = false; X.loop.visible = false; X.maple.visible = false;
  X.leoRoom.rotation.set(0, 0, 0); X.leoRoom.position.y = 0; X.parRoom.rotation.set(0, 0, 0); X.clockM.map = clockT(11, 58); X.roomProps.forEach((b2) => (b2.rotation.z = 0));
  const c: Ctx = { X, R, f, pi: { i: 0 }, si: { i: 0 }, zi: { i: 0 }, hoseP: null, loopAt: null };
  const S = stage(c); const { cam, mood } = S;
  if (c.hoseP && c.hoseP.length > 1) { X.hose.geometry.dispose(); X.hose.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.hoseP), 48, 0.07, 8, false); X.hose.visible = true; }
  if (c.loopAt) { X.loop.visible = true; X.loop.position.copy(c.loopAt.p); X.loop.rotation.set(Math.PI / 2, 0, 0); X.loop.scale.setScalar(c.loopAt.r / 0.9); }
  X.moon.position.set(CLIFF + 330, 62, -6); X.moon.scale.setScalar(15); X.moon.lookAt(cam.p);
  const night = mood === NIGHT; (X.ground.material as THREE.MeshStandardMaterial).color.set(night ? "#8E96CC" : "#FFFFFF");
  X.stars.forEach(() => 0); X.moon.visible = night; X.lampMs.forEach((m) => (m.emissiveIntensity = night ? 2.2 : 0.1));
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize();
  moonL.color.set(mood.sunC); moonL.intensity = mood.sun; moonL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); moonL.target.position.copy(cam.l); moonL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.color.set(night ? "#B48CFF" : "#FFE3C0"); }
  { const near = X.posts.map((p, q) => ({ p, q, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); X.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = night && near[q].d < 40 ? 4 : 0; }); }
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), night ? 45 : 70, night ? 300 : 380);
  const cm = camera as THREE.PerspectiveCamera; const sx = S.shake * 0.5 * Math.sin(f * 0.62), sy = S.shake * 0.5 * Math.sin(f * 0.83 + 1.3); // smooth (~3-4 Hz), no random jitter
  cm.position.copy(cam.p).add(V3(sx, sy, 0)); cm.lookAt(cam.l.clone().add(V3(sx * 0.6, sy * 0.6, 0))); if (S.roll) cm.rotateZ(S.roll); cm.fov = cam.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={moonL} /><primitive object={moonL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={X.R} /><PostFX p={S.post} f={f} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["houses", "house", "night", "midnight", "legs", "wooden", "bakery", "school", "mayor's", "leo", "flashlight", "roof", "cliff", "sixty", "hose", "rope", "chimney", "kite", "knocked", "three", "sea", "maple", "street", "ran", "real", "lake", "hill", "bridge", "window", "every", "single"]);
const REDW = new Set(["nervous", "shaking", "can't", "swim", "fly", "asleep", "never", "straight", "run", "stopped"]);
const LOWK = ["LEO", "BLINK", "DOOR", "ROOF", "OKAY", "THREE", "SAID", "HEY", "CAUGHT", "BLINK2", "NOW", "MAPLE", "ONLY", "SO", "HOSE", "SPIN", "MIDNIGHT", "SCHOOL"];
const capTop = (k: string) => (LOWK.includes(k) ? 1540 : 1220);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : HOUSE_T, cutN = [...BCUTS, HOUSE_T].find((c) => c > s) ?? HOUSE_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#FFD23A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const CD: [number, number][] = [[W(181), 60], [W(222), 12], [W(232), 6], [W(241), 3], [W(246), 1]];
const cdAt = (f: number) => { if (f < CD[0][0]) return 60; for (let i = 0; i < CD.length - 1; i++) if (f < CD[i + 1][0]) { const [a, va] = CD[i], [b, vb] = CD[i + 1]; return Math.ceil(lerp(va, vb, (f - a) / (b - a))); } return 1; };
const Timer: React.FC<{ f: number }> = ({ f }) => { const a = W(181), b = W(255); if (f < a || f >= b) return null; const n = cdAt(f), safe = f >= W(247); const o = sm(a, a + 4, f) * (1 - sm(b - 6, b, f));
  const pop = safe ? lerp(1.4, 1, sm(W(247), W(247) + 10, f)) : 1; const hot = n <= 10 && !safe;
  return <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <span style={{ display: "inline-block", transform: `scale(${pop})`, fontFamily: CAPF, fontSize: hot ? 110 : 88, color: safe ? "#FFFFFF" : hot ? "#FFFFFF" : "#FFD23A", background: safe ? "#2E9B4F" : hot ? "#D62828" : "rgba(14,16,28,0.86)", border: "6px solid #FFFFFF", padding: "4px 36px", borderRadius: 60, letterSpacing: 2 }}>{safe ? "SAFE!" : (n >= 60 ? "1:00" : `0:${String(n).padStart(2, "0")}`)}</span></div>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 80, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>WHERE WOULD<br />YOUR HOUSE RUN?</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1130 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 64, color: "#14141C", background: "#FFD23A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#FFD23A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };
const Speed: React.FC<{ f: number; o: number }> = ({ f, o }) => { if (o <= 0) return null; return <AbsoluteFill style={{ opacity: o }}>{Array.from({ length: 12 }, (_, q) => { const y = random(`sy${q}`) * 1920, x = ((random(`sxx${q}`) * 1400 - f * 60 * (0.6 + random(`sv${q}`))) % 1400 + 1400) % 1400 - 160;
  return <div key={q} style={{ position: "absolute", top: y, left: x, width: 160 + random(`sw${q}`) * 220, height: 5, background: "rgba(255,255,255,0.45)", borderRadius: 3 }} />; })}</AbsoluteFill>; };
const Burst: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string }> = ({ f, a, txt, x, y, rot, col, bg }) => {
  const t = f - a; if (t < 0 || t > 22) return null; const sc = t < 4 ? lerp(0.3, 1.15, t / 4) : t < 8 ? lerp(1.15, 1, (t - 4) / 4) : 1, o = 1 - sm(16, 22, t);
  const pts = Array.from({ length: 24 }, (_, k) => { const a2 = (k / 24) * Math.PI * 2, r = k % 2 ? 150 : 215; return `${300 + Math.cos(a2) * r * 1.25},${220 + Math.sin(a2) * r * 0.85}`; }).join(" ");
  return (<div style={{ position: "absolute", left: x - 300, top: y - 220, width: 600, height: 440, transform: `rotate(${rot}deg) scale(${sc})`, opacity: o }}>
    <svg width="600" height="440" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={bg} stroke="#121018" strokeWidth="12" strokeLinejoin="round" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAPF, fontSize: txt.length > 6 ? 110 : 140, color: col, WebkitTextStroke: "14px #121018", paintOrder: "stroke fill", textShadow: "0 8px 0 #121018" }}>{txt}</div></div>);
};
export const HouseEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const dream = k === "SWIM" || k === "FLY";
  const speed = ["NOTW", "GRAB", "WHICH", "OKAY", "JUMP", "BAKERY2", "SCHOOL2", "KITE"].includes(k) ? (k === "KITE" ? 0.8 : 0.5) : 0;
  const kn = B0("THREE"); const knocks = [0, 12, 24].map((d) => kn + 3 + d);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><EpScene f={f} /></ThreeCanvas> : null}
    {dream ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(255,255,255,0) 45%, rgba(235,230,255,0.85) 100%)" }} /> : null}
    {cover ? null : <Speed f={f} o={speed} />}
    {cover ? null : ([["EVERY NIGHT · 00:00", W(11), W(22) - 3], ["MAYOR'S HOUSE", W(51), W(60) - 3], ["LEO", W(63), W(67) - 3], ["23:59", W(67), W(79) - 3, true], ["HOUSES CAN'T SWIM", W(166), W(169) - 3, true], ["HOUSES CAN'T FLY", W(169), W(172) - 3, true]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    {cover ? null : <Timer f={f} />}
    {cover ? null : <><Ask f={f} a={W(286)} b={HOUSE_T} /><DownArrow f={f} a={W(293)} b={END0 + 20} /></>}
    {cover ? null : <>
      <Burst f={f} a={B0("LEGS") + 22} txt="BOING!" x={560} y={360} rot={-7} col="#FFFFFF" bg="#3DB7FF" />
      <Burst f={f} a={B0("ROOF") + 1} txt="BOOM!" x={540} y={330} rot={6} col="#FFE14D" bg="#FF4D3D" />
      <Burst f={f} a={B0("CAUGHT") + 3} txt="GOTCHA!" x={540} y={360} rot={-6} col="#FFFFFF" bg="#2E9B4F" />
      {knocks.map((a, q) => <Burst key={q} f={f} a={a} txt="KNOCK" x={[260, 820, 300][q]} y={[760, 640, 520][q]} rot={[-10, 8, -3][q]} col="#FFE14D" bg="#7A4A22" />)}
    </>}
    {flash(W(14), "#FFFFFF", 8, 0.35)}{flash(B0("ROOF") + 1, "#FFFFFF", 6, 0.4)}{flash(B0("CAUGHT") + 3, "#FFFFFF", 6, 0.3)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cover ? <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 112, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>THE NIGHT<br />MY HOUSE<br /><span style={{ color: "#FF4D4D" }}>RAN AWAY</span></span></div> : null}
    {cut && !cover ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const HouseCover: React.FC = () => <HouseEp still={1270} cover />;
