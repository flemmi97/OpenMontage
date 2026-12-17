import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, rb, part, CAPF, sm, lerp, V3, FONT, M, box, tex, makeRig, pose, buildWorld, useFredoka, GU, RX, ease, tree } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { SW, OW } from "./SuperWords";

// "in this town, everyone gets a superpower… except me." — own blocky world, no third-party assets.
// old-take seconds -> new-take seconds (piecewise linear over matched words)
const remap = (sec: number) => { if (sec <= OW[0]) return sec * (SW[0][1] / 30) / Math.max(1e-3, OW[0]) || sec; for (let i = 0; i < OW.length - 1; i++) if (sec < OW[i + 1]) { const a = OW[i], b = OW[i + 1], na = SW[i][1] / 30, nb = SW[i + 1][1] / 30; return na + (nb - na) * (sec - a) / Math.max(1e-3, b - a); }
  return SW[SW.length - 1][1] / 30 + (sec - OW[OW.length - 1]); };
export const SUPER_T = Math.round(remap(116.0) * 30);
const GX = -180, KX = 400, SX = 800; // school yard, kitchen, stadium
const PKX = -34, PKZ = -8.6; // park party
const SHOTS: [string, number][] = [["HOOK", 0], ["EXCEPT", 2.8], ["CANDLE", 4.75], ["FLY", 7.05], ["MAIL", 8.4], ["GMA", 9.75], ["BABY", 12.25], ["BABY2", 13.35], ["MAYOR", 14.6], ["MAYORB", 15.75],
  ["FINN", 17.8], ["BDAY", 19.3], ["NOTHING", 21.9], ["ONTIME", 23.55], ["SCHOOL", 26.75], ["GYM", 28.8], ["CLIMB", 31.45], ["CLIMB2", 32.75], ["PLAN", 34.45], ["PLAN2", 37.4],
  ["DAY1", 38.9], ["DAY30", 41.15], ["DAY100", 44.95], ["NOBODY", 48.95], ["GAMES", 51.0], ["STANDS", 53.85], ["LU1", 55.1], ["LU2", 56.35], ["LU3", 57.0], ["ME", 58.0], ["LAUGH", 59.05],
  ["DARK", 60.7], ["ECLIPSE", 64.2], ["OFF", 65.55], ["DROP", 69.05], ["STUCK", 70.75], ["GMAOFF", 72.8], ["MAYOR2", 74.5], ["TOWER", 76.4], ["SCREAM", 81.0], ["NOHERO", 83.2],
  ["EXCEPT2", 85.4], ["HUNDRED", 87.45], ["RUN", 90.6], ["HOLD", 92.3], ["HOLD2", 94.2], ["SUN", 96.8], ["ASK", 100.0], ["ASK2", 102.6], ["ANSWER", 104.75], ["TRAIN", 107.4], ["BABYEND", 112.95]];
const SH = SHOTS.map(([k, s]) => [k, S(s)] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : SUPER_T; return { k: SH[i][0], s, e, t: f - s, u: (f - s) / (e - s) }; };

function S(sec: number) { return Math.round(remap(sec) * 30); }
// ---------------------------------------------------------------- textures / helpers
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const DISCT = tex(256, 256, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); });
const RINGT = tex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.36, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,240,220,0.45)"); gr.addColorStop(1, "rgba(255,200,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glow = (c: string, s: number, o = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return sp; };
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + 4); });
const basic = (t: THREE.Texture) => new THREE.MeshBasicMaterial({ map: t });
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const CYLG = new THREE.CylinderGeometry(1, 1, 1, 10);
const beam = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(r, L, r);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.visible = true; };
const clockTex = (min: number) => tex(256, 256, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#1B1B22"; g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillStyle = "#1B1B22"; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 4, 8, 8); }
  const hand = (a: number, l: number, w: number) => { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); g.stroke(); };
  hand((((min % 60 === 0 ? 8 : 7) + (min % 60) / 60) / 12) * Math.PI * 2, 56, 12); g.strokeStyle = "#E63946"; hand((min / 60) * Math.PI * 2, 86, 7); });
const CLK: Record<number, THREE.Texture> = {}; const clk = (m: number) => CLK[m] ?? (CLK[m] = clockTex(m));
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  finn: { skin: "#F2C9A0", hair: "#5A3A22", shirt: "#F2994A", pants: "#2D3142", shoe: "#F5F5F5", style: "spiky", pat: "hoodie", iris: "#3FA34D" },
  max: { skin: "#E8B48C", hair: "#E0B341", shirt: "#34D399", pants: "#334155", style: "messy", pat: "stripe", iris: "#2E7BFF" },
  jett: { skin: "#C68F65", hair: "#111111", shirt: "#F4F7FF", pants: "#2F5BD3", shoe: "#2F5BD3", style: "spiky", pat: "plain", iris: "#2E7BFF" },
  mail: { skin: "#D9A07A", hair: "#3B2A20", shirt: "#3D7FBF", pants: "#23395B", cap: "#23395B", pat: "plain" },
  gma: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#E58FB0", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  baby: { skin: "#F6D2B0", hair: "#E8C07A", shirt: "#9ED8FF", pants: "#FFFFFF", shoe: "#FFFFFF", style: "short", pat: "plain", iris: "#3A7BD5" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short", glasses: true },
  laser: { skin: "#8D5B3E", hair: "#111111", shirt: "#E63946", pants: "#1D1D24", style: "messy", pat: "hoodie", iris: "#E63946" },
  tele: { skin: "#F0C29A", hair: "#7A3FC0", shirt: "#8E44AD", pants: "#2A2A33", style: "spiky", pat: "hoodie", iris: "#8E44AD" },
  mom: { skin: "#EFC29C", hair: "#6B3E26", shirt: "#F472B6", pants: "#3A3A55", long: true, style: "long", pat: "plain" },
  dad: { skin: "#E2B48F", hair: "#3B2A20", shirt: "#4FA3A5", pants: "#2D3142", style: "short", pat: "plaid" },
  f2: { skin: "#B97A50", hair: "#151515", shirt: "#FF4D4D", pants: "#1D1D24", style: "messy", pat: "plain" },
  f3: { skin: "#F6D2B0", hair: "#B5651D", shirt: "#7CD35A", pants: "#1E293B", long: true, style: "long", pat: "plain" },
  f4: { skin: "#DDAA84", hair: "#2B1B12", shirt: "#FFD166", pants: "#3F3F46", long: true, style: "bob", pat: "plain" },
};
const CAPE: Record<string, string> = { jett: "#2F5BD3", f2: "#B23A48", f3: "#2A9D8F", f4: "#F28C28", max: "#7A5CFF" };
const AURA: Record<string, string> = { jett: "#8FD3FF", f2: "#FF9A7A", f3: "#9BFFB0", f4: "#FFE38A", max: "#FFD86B", baby: "#BFE6FF" };
const CROWD_N = 26;
const SK = ["#F6D2B0", "#F2C9A0", "#E8B48C", "#D9A07A", "#C68F65", "#B97A50", "#8D5B3E"], HC = ["#111111", "#3B2A20", "#6B3E26", "#B5651D", "#E0B341", "#E8432E", "#2B1B12"];
const SC = ["#FF4D4D", "#2F80ED", "#34D399", "#FFD166", "#A78BFA", "#F472B6", "#4FA3A5", "#FF8A3D", "#EDEDED", "#45556B"], ST: Look["style"][] = ["spiky", "messy", "bob", "long", "short"], PT: Look["pat"][] = ["hoodie", "stripe", "plain", "plaid"];
const crowdLook = (i: number): Look => { const r = (k: string) => random(`cl${i}${k}`); const st = ST[Math.floor(r("s") * ST.length)];
  return { skin: SK[Math.floor(r("k") * SK.length)], hair: HC[Math.floor(r("h") * HC.length)], shirt: SC[Math.floor(r("c") * SC.length)], pants: ["#2D3142", "#1D1D24", "#3A4A5C", "#475569"][Math.floor(r("p") * 4)], style: st, long: st === "long", pat: PT[Math.floor(r("t") * PT.length)], cap: r("cap") > 0.85 ? SC[Math.floor(r("cc") * SC.length)] : undefined }; };

// ---------------------------------------------------------------- sets
type X = { root: THREE.Group; party: THREE.Group; flames: THREE.Object3D[]; candles: THREE.Group; egg: THREE.Group; tower: THREE.Group; rope: THREE.Mesh; anchor: THREE.Vector3;
  sun: THREE.Sprite; moon: THREE.Sprite; corona: THREE.Sprite; sunGlow: THREE.Sprite; beams: THREE.Mesh[]; fx: THREE.Sprite[]; clock: THREE.MeshBasicMaterial; wall: THREE.Group; lamp: THREE.PointLight; bus: THREE.Group; podium: THREE.Group };
const buildSets = (): X => {
  const R0 = new THREE.Group();
  // ---- park party
  const party = new THREE.Group(); party.position.set(PKX, 0, PKZ + 0.6); R0.add(party);
  box(party, 2.6, 0.1, 1.2, 0, 0.9, 0, "#FFFFFF"); box(party, 2.64, 0.3, 1.24, 0, 0.78, 0, "#FF8FB1"); [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => box(party, 0.08, 0.85, 0.08, x, 0.42, z, "#9C6B3F"));
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 20), M("#FF9EC4", 0.6)); cake.position.set(0, 1.12, 0.05); cake.castShadow = true; party.add(cake);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 20), M("#FFFFFF", 0.5)); top.position.set(0, 1.3, 0.05); party.add(top);
  const candles = new THREE.Group(); party.add(candles); const flames: THREE.Object3D[] = [];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, x = Math.cos(a) * 0.2, z = 0.05 + Math.sin(a) * 0.2; box(candles, 0.035, 0.18, 0.035, x, 1.42, z, ["#2F80ED", "#FFD166", "#34D399", "#F472B6", "#A78BFA"][k], false);
    const fl = new THREE.Group(); fl.position.set(x, 1.55, z); const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: "#FFE9A0" })); core.scale.y = 1.7; fl.add(core); fl.add(glow("#FFB347", 0.35, 0.9)); candles.add(fl); flames.push(fl); }
  [[-0.9, 0.12, "#FFD166"], [0.85, -0.1, "#34D399"]].forEach(([x, z, c]) => { box(party, 0.3, 0.12, 0.3, x as number, 1.0, z as number, c as string); });
  const balloon = (x: number, z: number, h: number, c: string) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), M(c, 0.25)); b.scale.y = 1.15; b.position.set(x, h, z); b.castShadow = true; party.add(b);
    const s = new THREE.Mesh(CYLG, M("#FFFFFF")); beam(s, V3(x, h - 0.36, z), V3(x * 0.95, 0.95, z * 0.9), 0.008); party.add(s); };
  balloon(-1.5, -0.6, 2.9, "#FF4D4D"); balloon(-1.1, -0.9, 3.3, "#2F80ED"); balloon(1.4, -0.7, 3.1, "#FFD166"); balloon(1.8, -0.3, 2.7, "#A78BFA"); balloon(-1.9, 0.0, 2.5, "#34D399");
  for (let k = 0; k < 15; k++) { const x = -3.6 + k * 0.52, y = 3.7 - 0.35 * Math.sin((k / 14) * Math.PI); const tri = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), M(["#FF4D4D", "#FFD166", "#2F80ED", "#34D399", "#F472B6"][k % 5], 0.6)); tri.rotation.set(Math.PI, 0, 0); tri.position.set(x, y, -1.4); party.add(tri); }
  [-3.8, 3.8].forEach((x) => box(party, 0.12, 4.0, 0.12, x, 2.0, -1.4, "#9C6B3F"));
  plane(party, 2.4, 0.5, 0, 3.15, -1.39, basic(signTex("HAPPY 13th!", "#7A5CFF", "#FFFFFF", 512, 110, 70)));
  // ---- mailbox
  box(R0, 0.12, 1.0, 0.12, 22, 0.72, -4.9, "#3A3F4B"); box(R0, 0.55, 0.5, 0.75, 22, 1.45, -4.9, "#2F5BD3"); box(R0, 0.5, 0.06, 0.22, 22, 1.62, -4.5, "#1B1B22", false);
  // ---- daycare sign + plaza/stage for the mayor + clock
  box(R0, 0.15, 3.0, 0.15, 44, 1.5, 6.3, "#3A3F4B"); box(R0, 3.2, 1.1, 0.16, 44, 3.2, 6.3, "#FFFFFF"); plane(R0, 3.0, 0.95, 44, 3.2, 6.2, basic(signTex("DAYCARE ★", "#FFD166", "#1B1B22", 512, 160, 84)), Math.PI);
  const podium = new THREE.Group(); R0.add(podium);
  box(R0, 10, 0.06, 7, 60, 0.03, -8.6, "#CFC8B8", false); box(R0, 6.5, 0.6, 3.5, 60, 0.3, -9.4, "#8B5E3C"); box(R0, 7.0, 0.12, 0.2, 60, 0.62, -7.6, "#B23A48");
  box(R0, 7, 4.4, 0.25, 60, 2.8, -11.4, "#2E3550"); plane(R0, 6.0, 1.1, 60, 4.3, -11.25, basic(signTex("TOWN HALL", "#2E3550", "#FFD166", 512, 96, 70)));
  const pod = (p: THREE.Object3D, x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); box(g, 1.0, 1.2, 0.6, 0, 0.6, 0, "#6E4A2F"); box(g, 1.1, 0.1, 0.7, 0, 1.22, 0, "#8B5E3C");
    box(g, 0.04, 0.45, 0.04, 0, 1.45, 0.1, "#2B2B33"); box(g, 0.1, 0.14, 0.1, 0, 1.7, 0.16, "#2B2B33"); plane(g, 0.6, 0.6, 0, 0.7, 0.31, basic(tex(128, 128, (q) => { q.fillStyle = "#FFD166"; q.beginPath(); q.arc(64, 64, 56, 0, 7); q.fill(); q.fillStyle = "#6E4A2F"; q.font = `700 70px ${FONT}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("★", 64, 68); }))); return g; };
  pod(R0, 60, 0.6, -8.7);
  box(R0, 0.18, 3.2, 0.18, 31.4, 1.6, -5.5, "#3A3F4B"); box(R0, 1.5, 1.5, 0.2, 31.4, 3.6, -5.5, "#2B2B33"); const clock = new THREE.MeshBasicMaterial({ map: clk(58) }); plane(R0, 1.3, 1.3, 31.4, 3.6, -5.38, clock);
  // ---- school yard + climbing wall
  box(R0, 46, 0.05, 34, GX, 0.025, -6, "#7B828F", false);
  for (let k = -3; k <= 3; k++) box(R0, 0.12, 0.06, 6, GX + k * 4, 0.05, 2, "#F4F4F4", false);
  box(R0, 34, 9, 10, GX, 4.5, -24, "#E8B07A"); box(R0, 34.6, 0.6, 10.6, GX, 9.2, -24, "#B23A48");
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { box(R0, 2.2, 1.6, 0.1, GX - 14 + i * 3.5, 3 + j * 3.4, -18.95, "#FFFFFF", false); box(R0, 1.9, 1.3, 0.12, GX - 14 + i * 3.5, 3 + j * 3.4, -18.92, M("#9EDCFF", 0.25), false); }
  box(R0, 7.4, 1.4, 0.2, GX, 8.0, -18.85, "#2E3550"); plane(R0, 7.0, 1.2, GX, 8.0, -18.72, basic(signTex("SUPER SCHOOL", "#2E3550", "#FFD166", 640, 110, 76)));
  const wall = new THREE.Group(); wall.position.set(GX, 0, -9); R0.add(wall);
  box(wall, 9, 6.6, 0.7, 0, 3.3, 0, "#6E8BB5"); box(wall, 9.4, 0.3, 1.0, 0, 6.7, 0, "#4A5E80");
  for (let k = 0; k < 70; k++) { const x = -4.1 + random(`hx${k}`) * 8.2, y = 0.5 + random(`hy${k}`) * 5.8; const h = part(wall, rb(0.22, 0.18, 0.14, 0.06), M(["#FF4D4D", "#FFD166", "#34D399", "#F472B6", "#FF8A3D"][k % 5], 0.5), x, y, 0.4); h.rotation.z = random(`hr${k}`) * 3; }
  [-6.5, 6.5].forEach((x) => tree(R0, GX + x * 2.4, -15, `sc${x}`, 1.2));
  // ---- kitchen
  const K = new THREE.Group(); K.position.set(KX, 0, 0); R0.add(K);
  box(K, 10, 0.1, 10, 0, 0.05, 0, "#E9D8BE", false); for (let k = -4; k <= 4; k++) box(K, 0.03, 0.11, 10, k * 1.1, 0.06, 0, "#D9C5A6", false);
  box(K, 10, 7, 0.2, 0, 3.5, -3.6, "#BFE3D0", false); box(K, 0.2, 7, 10, -4.6, 3.5, 0, "#F7E3B5", false); box(K, 0.2, 7, 10, 4.6, 3.5, 0, "#F7E3B5", false);
  for (let x = -4.5; x < 4.6; x += 0.5) box(K, 0.46, 0.46, 0.05, x, 1.6, -3.48, (Math.round(x * 2) % 2 ? "#FFFFFF" : "#E7F3FF"), false);
  box(K, 2.4, 1.8, 0.1, -2.6, 3.2, -3.48, "#FFFFFF", false); box(K, 2.2, 1.6, 0.12, -2.6, 3.2, -3.45, M("#FFD9A0", 0.2), false); box(K, 0.08, 1.6, 0.14, -2.6, 3.2, -3.42, "#FFFFFF", false);
  box(K, 7, 1.0, 1.0, 0, 0.5, -3.0, "#7B5E9E"); box(K, 7.1, 0.1, 1.1, 0, 1.05, -3.0, "#F4F4F4");
  box(K, 2.2, 1.0, 1.0, 0, 0.5, -0.8, "#5B6B7A"); box(K, 2.2, 0.08, 1.0, 0, 1.04, -0.8, "#1B1B22"); [-0.5, 0.5].forEach((x) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 20), M("#888888")); r.rotation.x = Math.PI / 2; r.position.set(x, 1.1, -0.8); K.add(r); });
  const egg = new THREE.Group(); egg.position.set(-0.5, 1.12, -0.8); K.add(egg);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.08, 20), M("#2B2B33", 0.35)); egg.add(pan); box(egg, 0.6, 0.05, 0.07, 0.6, 0.02, 0, "#2B2B33");
  const white = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16), M("#FFFFFF", 0.4)); white.position.y = 0.05; white.scale.z = 0.8; white.name = "white"; egg.add(white);
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), M("#FFC21A", 0.3)); yolk.position.set(0.02, 0.07, 0); yolk.scale.y = 0.6; egg.add(yolk);
  // ---- bedroom extras (room at RX from buildWorld)
  box(R0, 1.8, 0.08, 0.9, RX + 0.6, 1.0, -2.45, "#E0B97E"); [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]].forEach(([a, b]) => box(R0, 0.07, 1.0, 0.07, RX + 0.6 + a, 0.5, -2.45 + b, "#6C7682"));
  box(R0, 0.6, 0.02, 0.45, RX + 0.6, 1.05, -2.3, "#FFFFFF", false);
  plane(R0, 1.5, 1.2, RX + 1.75, 3.1, -2.98, basic(tex(256, 205, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 205); g.fillStyle = "#E63946"; g.fillRect(0, 0, 256, 44); g.fillStyle = "#FFFFFF"; g.font = `700 34px ${FONT}`; g.textAlign = "center"; g.fillText("100 DAYS", 128, 34);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { g.strokeStyle = "#CCCCCC"; g.strokeRect(14 + i * 33, 56 + j * 36, 30, 32); } g.strokeStyle = "#E63946"; g.lineWidth = 4; g.beginPath(); g.moveTo(18, 60); g.lineTo(40, 84); g.moveTo(40, 60); g.lineTo(18, 84); g.stroke(); })));
  box(R0, 0.6, 0.08, 0.6, RX + 0.6, 0.6, -1.15, "#4C8BF5"); [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([a, b]) => box(R0, 0.06, 0.6, 0.06, RX + 0.6 + a, 0.3, -1.15 + b, "#6C7682"));
  const lamp = new THREE.PointLight("#FFC98A", 0, 7, 1.5); lamp.position.set(RX + 1.2, 1.9, -2.0); R0.add(lamp); box(R0, 0.28, 0.3, 0.28, RX + 1.25, 1.2, -2.55, "#FFE9A8", false);
  // ---- school bus
  const bus = new THREE.Group(); R0.add(bus);
  box(bus, 9, 1.3, 2.6, 0, 1.05, 0, "#FFC93C"); box(bus, 9.02, 0.3, 2.62, 0, 0.55, 0, "#2B303B"); box(bus, 9, 0.25, 2.6, 0, 2.75, 0, "#FFC93C");
  [-1, 1].forEach((s) => box(bus, 8.4, 1.3, 0.08, -0.3, 2.05, s * 1.26, M("#2E4A66", 0.3))); box(bus, 0.1, 1.35, 2.6, -4.45, 2.05, 0, "#FFC93C"); box(bus, 0.1, 1.2, 2.3, 4.48, 2.05, 0, M("#2E4A66", 0.3));
  [-1, 1].forEach((s) => box(bus, 0.16, 1.4, 0.16, 4.45, 2.05, s * 1.22, "#FFC93C")); plane(bus, 4.0, 0.42, 0, 1.25, -1.31, basic(signTex("SCHOOL BUS", "#FFC93C", "#1B1B22", 512, 64, 50)), Math.PI);
  const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14); [[-3, 1.3], [-3, -1.3], [3, 1.3], [3, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(wg, M("#1B1B22")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); bus.add(w); });
  // ---- stadium
  const St = new THREE.Group(); St.position.set(SX, 0, 0); R0.add(St);
  const g0 = new THREE.Mesh(new THREE.CircleGeometry(140, 48), M("#5DBB46", 0.95)); g0.rotation.x = -Math.PI / 2; g0.position.y = 0.01; g0.receiveShadow = true; St.add(g0);
  const trk = new THREE.Mesh(new THREE.RingGeometry(19.5, 24.4, 64), M("#D9733F", 0.9)); trk.rotation.x = -Math.PI / 2; trk.position.y = 0.03; trk.receiveShadow = true; St.add(trk);
  for (let k = 1; k < 4; k++) { const ln = new THREE.Mesh(new THREE.RingGeometry(19.5 + k * 1.22, 19.58 + k * 1.22, 64), new THREE.MeshBasicMaterial({ color: "#F4F4F4" })); ln.rotation.x = -Math.PI / 2; ln.position.y = 0.04; St.add(ln); }
  const fld = new THREE.Mesh(new THREE.CircleGeometry(19.5, 64), M("#4FAE45", 0.95)); fld.rotation.x = -Math.PI / 2; fld.position.y = 0.035; fld.receiveShadow = true; St.add(fld);
  for (let k = -3; k <= 3; k++) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 39), M(k % 2 ? "#57B84C" : "#4FAE45", 0.95)); sp.rotation.x = -Math.PI / 2; sp.position.set(k * 5.4, 0.037, 0); sp.scale.z = Math.sqrt(Math.max(0.05, 1 - (k * 5.4 / 19.5) ** 2)); sp.receiveShadow = true; St.add(sp); }
  const NSEG = 40, TIERS = 7, R_IN = 25;
  const seatC = ["#2F5BD3", "#E63946", "#F4F4F4"];
  for (let s = 0; s < NSEG; s++) { const a = (s + 0.5) / NSEG * Math.PI * 2;
    for (let k = 0; k < TIERS; k++) { const r = R_IN + k * 1.5 + 0.75, w = 2 * Math.PI * r / NSEG + 0.06, h = (k + 1) * 0.85;
      const b = box(St, w, h, 1.5, Math.cos(a) * r, h / 2, Math.sin(a) * r, seatC[(k + (s % 5 === 0 ? 1 : 0)) % 3 === 2 ? 2 : (s % 2)]); b.rotation.y = -a + Math.PI / 2; b.castShadow = false; } }
  // dense instanced crowd on the tiers
  const bodyG = new THREE.BoxGeometry(0.8, 0.85, 0.5), headG = RoundedBoxGeom(0.62, 0.58, 0.58);
  const NC = NSEG * (TIERS - 1) * 4, IB = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.75 }), NC), IH = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.5 }), NC);
  IB.castShadow = IH.castShadow = false; IB.receiveShadow = IH.receiveShadow = true;
  { let n = 0; const o = new THREE.Object3D(), col = new THREE.Color();
    for (let s = 0; s < NSEG; s++) for (let k = 0; k < TIERS - 1; k++) for (let q = 0; q < 4; q++) { const a = (s + (q + 0.5) / 4) / NSEG * Math.PI * 2 + (random(`ca${s}${k}${q}`) - 0.5) * 0.02, r = R_IN + k * 1.5 + 0.9 + (k === 0 ? 0 : 0), y = (k + 1) * 0.85;
      if (k === 0 && Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < 0.36) { o.scale.setScalar(0.0001); } else o.scale.setScalar(1);
      o.position.set(Math.cos(a) * r, y + 0.45, Math.sin(a) * r); o.rotation.set(0, -a - Math.PI / 2, 0); o.updateMatrix(); IB.setMatrixAt(n, o.matrix); IB.setColorAt(n, col.set(SC[Math.floor(random(`cc${n}`) * SC.length)]));
      o.position.y = y + 1.18; o.updateMatrix(); IH.setMatrixAt(n, o.matrix); IH.setColorAt(n, col.set(SK[Math.floor(random(`ck${n}`) * SK.length)])); n++; } }
  St.add(IB, IH);
  // big screen + banners + poles
  box(St, 16, 6, 0.6, 0, 12.5, -R_IN - 11.5, "#1B1B22"); plane(St, 15, 5, 0, 12.5, -R_IN - 11.15, basic(tex(768, 256, (g) => { const gr = g.createLinearGradient(0, 0, 768, 256); gr.addColorStop(0, "#2F5BD3"); gr.addColorStop(1, "#7A3FC0"); g.fillStyle = gr; g.fillRect(0, 0, 768, 256);
    g.font = `700 150px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "#1B1B22"; g.strokeText("HERO GAMES", 384, 136); g.fillStyle = "#FFD166"; g.fillText("HERO GAMES", 384, 136); })));
  [-6, 6].forEach((x) => box(St, 0.5, 10, 0.5, x, 5, -R_IN - 11.5, "#3A3F4B"));
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3, r = R_IN + TIERS * 1.5 + 1; box(St, 0.4, 16, 0.4, Math.cos(a) * r, 8, Math.sin(a) * r, "#3A3F4B");
    const fl = box(St, 2.2, 1.3, 0.05, Math.cos(a) * r + 1.1, 15, Math.sin(a) * r, ["#FFD166", "#E63946", "#2F80ED", "#34D399"][k % 4]); fl.rotation.y = -a; }
  // the tower (pivot at its base, falls towards -z)
  const tower = new THREE.Group(); tower.position.set(SX, 0, -12); R0.add(tower);
  const TW = 1.3; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(tower, 0.32, 19, 0.32, a * TW, 9.5, b * TW, "#E63946"));
  for (let y = 1.2; y < 19; y += 2.2) { box(tower, TW * 2 + 0.3, 0.2, 0.2, 0, y, TW, "#F4F4F4"); box(tower, TW * 2 + 0.3, 0.2, 0.2, 0, y, -TW, "#F4F4F4"); box(tower, 0.2, 0.2, TW * 2 + 0.3, TW, y, 0, "#F4F4F4"); box(tower, 0.2, 0.2, TW * 2 + 0.3, -TW, y, 0, "#F4F4F4");
    [[1, 0], [-1, 0]].forEach(([sx]) => { const d = box(tower, 0.12, 2.9, 0.12, sx * TW, y + 1.1, 0, "#F4F4F4"); d.rotation.x = 0.78; }); const d2 = box(tower, 0.12, 2.9, 0.12, 0, y + 1.1, TW, "#F4F4F4"); d2.rotation.z = 0.78; }
  box(tower, 3.6, 0.4, 3.6, 0, 19.1, 0, "#2B2B33"); box(tower, 0.16, 3.5, 0.16, 0, 20.9, 0, "#3A3F4B"); const fl = box(tower, 2.0, 1.2, 0.06, 1.0, 22.0, 0, "#FFD166"); fl.castShadow = true;
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0), new THREE.MeshStandardMaterial({ color: "#FFD43B", metalness: 0.6, roughness: 0.25, emissive: "#6A4A00" })); star.position.set(0, 20.4, 0); star.scale.set(1, 1.2, 0.4); tower.add(star);
  const rope = new THREE.Mesh(CYLG, M("#C9A36B", 0.9)); rope.castShadow = true; R0.add(rope); const anchor = V3(SX, 0.25, 13.5); box(R0, 0.4, 0.5, 0.4, SX, 0.25, 13.5, "#6E4A2F");
  // sky bodies (eclipse)
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: DISCT, color: "#FFF3C8", fog: false, depthWrite: false })); sun.scale.set(16, 16, 1);
  const sunGlow = glow("#FFD28A", 60, 0.75); const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: RINGT, color: "#FFE6C8", transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); corona.scale.set(34, 34, 1);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: DISCT, color: "#140E1C", fog: false, depthWrite: false })); moon.scale.set(16.4, 16.4, 1);
  sun.renderOrder = 1; corona.renderOrder = 2; moon.renderOrder = 3; R0.add(sunGlow, sun, corona, moon);
  // laser beams (2 cores + 2 glows) and an fx sprite pool
  const beams: THREE.Mesh[] = []; for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(CYLG, new THREE.MeshBasicMaterial({ color: k < 2 ? "#FFE0E0" : "#FF2A2A", transparent: true, opacity: k < 2 ? 1 : 0.45, blending: k < 2 ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false })); m.visible = false; R0.add(m); beams.push(m); }
  const fx: THREE.Sprite[] = []; for (let k = 0; k < 90; k++) { const s = glow("#FFFFFF", 1, 1); s.visible = false; R0.add(s); fx.push(s); }
  return { root: R0, party, flames, candles, egg, tower, rope, anchor, sun, moon, corona, sunGlow, beams, fx, clock, wall, lamp, bus, podium };
};
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
function RoundedBoxGeom(w: number, h: number, d: number) { return new RoundedBoxGeometry(w, h, d, 2, 0.12); }

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number };
const GOLD: Env = { top: "#4E8FD8", hor: "#FFCF94", sun: 2.6, sunC: "#FFD3A0", hemi: 0.95, hemiC: "#FFE6C8", fogN: 40, fogF: 190, sd: [22, 13, 20], exp: 1.08 };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 50, fogF: 210, sd: [14, 26, 12], exp: 1.08 };
const NIGHT: Env = { top: "#070B1E", hor: "#22305C", sun: 0.35, sunC: "#9FB8FF", hemi: 0.35, hemiC: "#7F9BFF", fogN: 40, fogF: 160, sd: [-10, 20, 8], exp: 1.0 };
const ECL: Env = { top: "#0B0714", hor: "#5A2236", sun: 0.18, sunC: "#FF9A7A", hemi: 0.34, hemiC: "#8F7AFF", fogN: 30, fogF: 150, sd: [6, 22, -30], exp: 1.0 };
const KIT: Env = { ...DAY, hemi: 1.0, sd: [-8, 14, 16] };
const mixC = (a: string, b: string, t: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
const mixEnv = (a: Env, b: Env, t: number): Env => { const q = Math.round(t * 16) / 16; return { top: mixC(a.top, b.top, q), hor: mixC(a.hor, b.hor, q), sun: lerp(a.sun, b.sun, t), sunC: mixC(a.sunC, b.sunC, t), hemi: lerp(a.hemi, b.hemi, t), hemiC: mixC(a.hemiC, b.hemiC, t),
  fogN: lerp(a.fogN, b.fogN, t), fogF: lerp(a.fogF, b.fogF, t), sd: [lerp(a.sd[0], b.sd[0], t), lerp(a.sd[1], b.sd[1], t), lerp(a.sd[2], b.sd[2], t)], exp: lerp(a.exp, b.exp, t) }; };

type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type PX = Pose & { rx?: number; rz?: number; sc?: number; aura?: number; cape?: number; hat?: boolean };
type Ctx = { R: Record<string, Rig>; crowd: Rig[]; X: X; f: number; fxi: { i: number } };
const show = (r: Rig, p: PX) => { r.root.visible = true; pose(r, { batO: 0, ...p } as Pose); r.root.rotation.x = p.rx ?? 0; r.root.rotation.z = p.rz ?? 0; r.root.scale.setScalar(p.sc ?? 1);
  const au = r.root.getObjectByName("aura") as THREE.Sprite | undefined; if (au) { au.visible = (p.aura ?? 0) > 0.01; (au.material as THREE.SpriteMaterial).opacity = 0.55 * (p.aura ?? 0); au.scale.setScalar(3.4 + 0.25 * Math.sin(GF.f * 0.4)); }
  const cp = r.body.getObjectByName("cape"); if (cp) cp.rotation.x = 0.12 + (p.cape ?? 0);
  const hat = r.neck.getObjectByName("hat"); if (hat) hat.visible = !!p.hat; };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const sparkle = (c: Ctx, at: THREE.Vector3, col: string, t: number, n = 14, rad = 1.3) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + random(`sk${k}`), h = random(`sh${k}`) * 2.4, rr = rad * (0.4 + 0.8 * t);
  emit(c, at.clone().add(V3(Math.cos(a) * rr, h + t * 0.6, Math.sin(a) * rr)), col, 0.35 + 0.3 * random(`ss${k}`), Math.max(0, 1 - t)); } };
const laser = (c: Ctx, r: Rig, tgt: THREE.Vector3, o = 1) => { r.root.updateMatrixWorld(true); [-0.11, 0.11].forEach((dx, k) => { const e = V3(dx, 0.36, 0.34); r.neck.localToWorld(e);
  beam(c.X.beams[k], e, tgt.clone().add(V3(dx * 0.4, 0, 0)), 0.018); beam(c.X.beams[k + 2], e, tgt.clone().add(V3(dx * 0.4, 0, 0)), 0.06);
  (c.X.beams[k + 2].material as THREE.MeshBasicMaterial).opacity = 0.45 * o; emit(c, e, "#FF3B3B", 0.5, o); }); emit(c, tgt, "#FF7A3B", 0.9 + 0.2 * Math.sin(GF.f * 1.3), o); };
const handW = (r: Rig) => { r.root.updateMatrixWorld(true); const v = V3(0, -0.1, 0.1); r.hR.localToWorld(v); const w = V3(0, -0.1, 0.1); r.hL.localToWorld(w); return v.add(w).multiplyScalar(0.5); };
const runP = (f: number, sp = 0.55) => ({ ph: f * sp, A: 0.95, arm: 1.0, bob: 0.1, lean: 0.2 });
const walkP = (f: number) => ({ ph: f * 0.3, A: 0.45, arm: 0.6, bob: 0.05 });
const climbP = (f: number, sp: number) => { const s = Math.sin(f * sp); return { shL: [-2.7 - 0.35 * s, -0.15] as [number, number], shR: [-2.7 + 0.35 * s, 0.15] as [number, number] }; };
const cheer = (f: number, sd: number) => ({ shL: [-2.8 + 0.25 * Math.sin(f * 0.5 + sd), -0.35] as [number, number], shR: [-2.8 + 0.25 * Math.sin(f * 0.5 + sd + 1.5), 0.35] as [number, number], y: 0.06 * Math.abs(Math.sin(f * 0.25 + sd)) });
const point = (side: 1 | -1) => side > 0 ? { shR: [-1.55, 0.05] as [number, number] } : { shL: [-1.55, -0.05] as [number, number] };
const fall = (f: number, sd: number) => ({ shL: [-2.9 + 0.5 * Math.sin(f * 0.9 + sd), -0.5] as [number, number], shR: [-2.9 + 0.5 * Math.sin(f * 0.9 + sd + 2), 0.5] as [number, number], hipL: 0 });
const sunPos = V3(SX, 46, -120);

// ---------------------------------------------------------------- staging
const stage = (c: Ctx): { cam: Cam; env: Env; k: string } => {
  const { R, crowd, X, f } = c; const sh = shotAt(f), { k, t, u, s } = sh; let env: Env = GOLD; let cam: Cam = C(0, 2, 6, 0, 2, 0);
  const finn = R.finn, max = R.max, jett = R.jett;
  X.party.visible = ["HOOK", "EXCEPT", "CANDLE", "BDAY", "NOTHING"].includes(k); X.flames.forEach((fl) => (fl.visible = false)); X.bus.visible = false; X.lamp.intensity = 0;
  const sunVis = ["DARK", "ECLIPSE", "OFF", "GAMES", "SUN"].includes(k); [X.sun, X.moon, X.corona, X.sunGlow].forEach((o) => (o.visible = sunVis));
  X.sun.position.copy(sunPos); X.sunGlow.position.copy(sunPos); X.corona.position.copy(sunPos).add(V3(0, 0, 1)); X.moon.position.copy(sunPos).add(V3(30, 8, 2)); (X.corona.material as THREE.SpriteMaterial).opacity = 0;
  // tower tilt + rope
  const tilt = f < S(78.1) ? 0 : f < S(92.4) ? (f < S(81) ? 0.2 * Math.pow(sm(S(78.1), S(81), f), 1.5) : lerp(0.2, 0.42, sm(S(81), S(92.4), f))) : lerp(0.42, 0.36, sm(S(92.4), S(93.2), f)) + 0.012 * Math.sin(f * 0.5) * (1 - sm(S(93.2), S(95), f));
  X.tower.rotation.x = -tilt; X.tower.updateMatrixWorld(true); const topW = V3(0, 18.6, 0); X.tower.localToWorld(topW);
  const placeRope = (to: THREE.Vector3) => beam(X.rope, topW, to, 0.05);
  placeRope(X.anchor); X.rope.visible = f >= S(51) && f < S(107.4);
  const sitF = (r: Rig, p: PX) => show(r, { sit: true, ...p });
  const fam = (exprA: any, cheerOn: boolean) => { // the party family around the table
    [["mom", -1.7, -9.3, 0.25], ["dad", 1.7, -9.3, -0.25], ["c0", -2.6, -7.4, 0.9], ["c1", 2.6, -7.5, -0.9]].forEach(([n, dx, z, ry], i) => {
      const r = n === "c0" ? crowd[0] : n === "c1" ? crowd[1] : R[n as string]; show(r, { x: PKX + (dx as number), z: z as number, ry: ry as number, pct: 0, expr: exprA, hat: true, ...(cheerOn ? cheer(f, i) : {}) }); }); };
  const fliersSky = (base: THREE.Vector3, n: number) => { for (let i = 0; i < n; i++) { const r = crowd[10 + i], ph = f * 0.012 + i * 1.9; const x = base.x + Math.sin(ph) * (6 + i * 2), y = base.y + i * 2.4 + Math.sin(f * 0.05 + i) * 0.4, z = base.z - i * 7;
    show(r, { x, y, z, ry: Math.cos(ph) > 0 ? Math.PI / 2 : -Math.PI / 2, rx: 1.25, pct: 0, shR: [-3.0, 0.1], shL: [-0.2, -0.2], aura: 1, cape: 0.9 }); } };
  if (k === "HOOK") { env = GOLD;
    const lift = ease(sm(s + 12, s + 84, f)) * 3.6; show(max, { x: PKX, z: PKZ - 0.6, y: lift, ry: 0, pct: 0, expr: "grin", hat: true, shR: [-3.0 + 0.1 * Math.sin(f * 0.2), 0.25], shL: [-0.5, -0.5], aura: sm(s + 4, s + 16, f), cape: 0.3 * Math.sin(f * 0.3) });
    fam("shocked", true); fliersSky(V3(PKX + 4, 11, -30), 3);
    cam = CL(C(PKX + 1.4, 0.8, 3.2, PKX, 2.2, PKZ - 1), C(PKX + 1.2, 2.6, 3.4, PKX, 4.6, PKZ - 1), ease(u)); cam.fov = 48; }
  else if (k === "EXCEPT") { env = GOLD; const y = -0.45; show(finn, { x: PKX + 4, y, z: -3.4, ry: 0.15, pct: 0, sit: true, expr: "worried", nod: -0.22, shL: [-0.9, -0.1], shR: [-0.9, 0.1] });
    show(max, { x: PKX + 1, z: PKZ - 6, y: 9 + t * 0.06, ry: 0, pct: 0, expr: "grin", hat: true, shR: [-3.0, 0.2], aura: 1 }); fliersSky(V3(PKX + 4, 13, -34), 2);
    const fx0 = PKX + 4 + 0.3, fz = -3.4 + 0.36; cam = CL(C(fx0 + 0.25, 1.5, fz + 2.9, fx0 - 0.05, 1.8, fz), C(fx0 + 0.2, 1.55, fz + 2.4, fx0 - 0.05, 1.8, fz), ease(u)); cam.fov = 40; }
  else if (k === "CANDLE" || k === "BDAY") { env = GOLD; const isMax = k === "CANDLE", r = isMax ? max : finn, blowF = isMax ? S(5.78) : S(20.85), boomF = S(6.45);
    X.flames.forEach((fl, i) => { fl.visible = f < blowF + i * 1.5; fl.scale.setScalar(1 + 0.15 * Math.sin(f * 0.9 + i)); fl.rotation.z = f > blowF - 6 ? 0.5 : 0.08 * Math.sin(f * 0.7 + i); });
    if (f >= blowF && f < blowF + 26) for (let i = 0; i < 5; i++) emit(c, V3(PKX + Math.cos(i * 1.26) * 0.2, 1.6 + (f - blowF) * 0.03 + i * 0.03, PKZ + 0.65 + Math.sin(i * 1.26) * 0.2), "#C9C9C9", 0.25 + (f - blowF) * 0.01, 0.6 * (1 - (f - blowF) / 26));
    const lean = f > blowF - 10 && f < blowF + 6 ? 0.18 : 0.05, boom = isMax ? ease(sm(boomF, boomF + 14, f)) : 0;
    show(r, { x: PKX, z: PKZ - 0.55, y: boom * 6, ry: 0, pct: 0, expr: isMax ? (f >= boomF ? "grin" : f > blowF - 10 && f < blowF + 4 ? "shocked" : "happy") : f > blowF + 8 ? "worried" : "happy", lean, hat: true, nod: 0.15, aura: boom > 0 ? 1 : 0, shR: boom > 0 ? [-3.0, 0.2] : undefined });
    if (isMax && f >= boomF && f < boomF + 12) sparkle(c, V3(PKX, 0.6, PKZ - 0.55), "#FFD86B", (f - boomF) / 12, 18, 1.6);
    if (!isMax) { show(R.gma, { x: PKX - 1.8, z: PKZ - 0.4, ry: 0.45, pct: 0, expr: f > S(21.4) ? "worried" : "happy", hat: true }); show(R.mom, { x: PKX + 1.8, z: PKZ - 0.4, ry: -0.45, pct: 0, expr: f > S(21.4) ? "worried" : "happy", hat: true }); }
    else fam(f >= boomF ? "shocked" : "happy", f >= boomF);
    cam = CL(C(PKX + 1.3, 2.3, PKZ + 4.4, PKX, 2.0, PKZ - 0.3), C(PKX + 1.1, 2.3, PKZ + 3.9, PKX, 2.05, PKZ - 0.3), ease(u)); cam.fov = 44;
    if (isMax && f >= boomF) { cam = C(PKX + 1.3, 1.4, PKZ + 3.4, PKX, lerp(2.2, 5.5, ease(sm(boomF, boomF + 18, f))), PKZ - 0.5, 50); } }
  else if (k === "NOTHING") { env = mixEnv(GOLD, { ...GOLD, sun: 1.6, hor: "#E8B48A" }, sm(s, s + 30, f));
    show(finn, { x: PKX, z: PKZ - 0.55, ry: 0, pct: 0, expr: f < S(22.6) ? "worried" : "grumpy", hat: true, nod: 0.05 });
    for (let i = 0; i < 2; i++) emit(c, V3(PKX + 0.05 * i, 1.65 + t * 0.012 + i * 0.25, PKZ + 0.65), "#BDBDBD", 0.22 + t * 0.004, 0.35 * (1 - u));
    cam = CL(C(PKX + 0.25, 2.1, PKZ + 2.3, PKX, 2.05, PKZ - 0.5), C(PKX + 0.2, 2.1, PKZ + 1.8, PKX, 2.08, PKZ - 0.5), ease(u)); cam.fov = 40; }
  else if (k === "FLY") { env = GOLD; const x = -30 + t * 0.34;
    show(max, { x, y: 14, z: -12, ry: Math.PI / 2, rx: 1.35, pct: 0, expr: "grin", hat: true, shR: [-3.1, 0.15], shL: [-0.25, -0.2], aura: 1 });
    for (let i = 1; i < 7; i++) emit(c, V3(x - i * 0.55, 14.4, -12), "#FFD86B", 0.9 - i * 0.1, 0.5 - i * 0.07);
    fliersSky(V3(x + 6, 16, -30), 2); cam = C(x + 1.4, 15.2, -4.2, x + 1.3, 14.2, -12, 44); }
  else if (k === "MAIL") { env = GOLD; const ap = S(8.55), on = f >= ap;
    if (on) show(R.mail, { x: 21.3, y: 0.22, z: -4.25, ry: 0.55, pct: 0, expr: "happy", shR: [-1.4, 0.0], sc: f < ap + 4 ? lerp(0.3, 1, (f - ap) / 4) : 1 });
    if (f >= ap - 3 && f < ap + 12) sparkle(c, V3(21.3, 0.3, -4.25), "#C89BFF", (f - ap + 3) / 15, 18, 1.0);
    if (f >= ap - 3 && f < ap + 6) emit(c, V3(21.3, 1.3, -4.25), "#E2C8FF", 3.2, 1 - Math.abs(f - ap) / 6);
    cam = C(24.2, 1.8, 0.6, 21.8, 1.5, -4.6, 42); }
  else if (k === "GMA" || k === "GMAOFF") {
    if (k === "GMA") { env = KIT; show(R.gma, { x: KX - 0.5, z: -1.75, ry: 0, pct: 0, expr: f < S(10.5) ? "happy" : "grin", nod: 0.38 });
      const tgt = V3(KX - 0.48, 1.18, -0.8), on = sm(S(10.3), S(10.5), f); if (on > 0) laser(c, R.gma, tgt, on);
      const ck = sm(S(10.6), S(11.9), f); const wh = X.egg.getObjectByName("white") as THREE.Mesh; (wh.material as THREE.MeshStandardMaterial).color.set(mixC("#F2F2F2", "#FFFFFF", ck)); wh.scale.set(1 + 0.25 * ck, 1, 0.8 + 0.2 * ck);
      if (on > 0) for (let i = 0; i < 4; i++) emit(c, V3(KX - 0.5 + Math.sin(f * 0.3 + i) * 0.15, 1.3 + ((f * 0.03 + i * 0.25) % 1), -0.8), "#EAEAEA", 0.3, 0.35);
      cam = CL(C(KX + 1.8, 2.15, 1.9, KX - 0.5, 1.8, -1.2), C(KX + 1.5, 2.15, 1.5, KX - 0.5, 1.85, -1.2), ease(u)); cam.fov = 42; }
    else { env = ECL; sitF(R.gma, { x: SX - 4.37, y: 0.85 - 0.67, z: -25.6, ry: 0, pct: 0, expr: f < S(73.6) ? "tired" : "worried", nod: 0.05, shR: [-1.2, 0.1], shL: [-1.2, -0.1] });
      for (let i = 0; i < 2; i++) emit(c, V3(SX - 4.37 + (i ? 0.11 : -0.11), 2.5 + 0.2 * ((f * 0.02 + i * 0.5) % 1), -25.2), "#9A9A9A", 0.18, 0.5 * (1 - sm(S(73.4), S(74.4), f)));
      crowdStands(c, "worried", 0, 4); cam = C(SX - 3.8, 2.4, -22.6, SX - 4.37, 2.15, -25.6, 40); } }
  else if (k === "BABY" || k === "BABY2" || k === "BABYEND") { env = k === "BABYEND" ? DAY : GOLD;
    if (k === "BABY") { const x = 20 + t * 0.09; show(R.baby, { x, y: 4.6 + 0.15 * Math.sin(f * 0.2), z: 1.0, ry: Math.PI / 2, rx: 0.5, sc: 0.55, pct: 0, expr: "grin", shR: [-2.8, 0.1], shL: [-0.4, -0.3], aura: 0.8 });
      cam = C(x + 3.4, 5.0, 3.6, x, 5.3, 0.8, 40); }
    else if (k === "BABY2") { const x = 26 + t * 0.2; show(R.baby, { x, y: lerp(4.6, 1.2, sm(s + 10, s + 36, f)), z: lerp(1.0, 5.0, sm(s + 8, s + 36, f)), ry: Math.PI / 2 - 0.4, rx: lerp(0.5, 0, sm(s + 26, s + 36, f)), sc: 0.55, pct: 0, expr: "grin", shR: [-2.8, 0.1], aura: 0.8 });
      cam = C(22.5, 3.0, -0.6, 34, 3.0, 4.0, 46); }
    else { const tt = t; show(R.baby, { x: GX - 1.6 + tt * 0.035, y: 2.5 + tt * 0.006, z: 2.0, ry: Math.PI / 2 - 0.3, rx: 0.55, sc: 0.55, pct: 0, expr: "grin", shR: [-2.9, 0.1], shL: [-0.4, -0.4], aura: 0.8 });
      training(c, true); cam = C(GX + 0.6, 2.3, 4.6, GX, 2.5, -4, 44); } }
  else if (k === "MAYOR" || k === "MAYORB") { env = GOLD; const talk = Math.sin(f * 0.6);
    show(R.mayor, { x: 60, y: 0.6, z: -9.5, ry: 0, pct: 0, expr: k === "MAYOR" ? "happy" : (talk > 0 ? "grin" : "happy"), shR: [-1.3 + 0.4 * Math.sin(f * 0.15), 0.3] });
    for (let i = 0; i < 8; i++) { const r = crowd[2 + i]; show(r, { x: 56.4 + (i % 4) * 2.4 + (i > 3 ? 1.1 : 0), z: -4.6 + (i > 3 ? 2.2 : 0), ry: Math.PI + (random(`my${i}`) - 0.5) * 0.3, pct: 0, expr: k === "MAYORB" ? "tired" : "happy", nod: k === "MAYORB" ? 0.35 : 0, lean: k === "MAYORB" ? 0.08 : 0 }); }
    if (k === "MAYOR") cam = CL(C(60.8, 3.6, 1.6, 60, 2.7, -9.5, 36), C(60.5, 3.6, 0.6, 60, 2.8, -9.5, 32), ease(u));
    else cam = CL(C(60.2, 3.1, -8.6, 59.6, 1.9, -2.6, 46), C(60.1, 3.1, -8.2, 59.6, 1.9, -2.6, 44), ease(u)); }
  else if (k === "FINN") { env = GOLD; const x = -21.5 + Math.min(t, 18) * 0.045, wv = f > s + 14; show(finn, { x, y: 0.22, z: -4.2, ry: 0.1, pct: 0, expr: "happy", ...(f < s + 18 ? walkP(f) : {}), shR: wv ? [-0.25, 2.5 + 0.3 * Math.sin(f * 0.6)] : undefined });
    cam = C(-20.4, 1.95, -0.3, -20.6, 1.7, -4.2, 40); }
  else if (k === "ONTIME") { env = GOLD; const m = f < S(25.25) ? 58 + Math.floor(sm(s, S(25.25), f) * 2) : 0; X.clock.map = clk(m === 60 ? 0 : m); X.clock.needsUpdate = true;
    const arrive = sm(s, s + 34, f); show(finn, { x: lerp(28.2, 30.4, arrive), y: 0.22, z: -4.5, ry: arrive < 1 ? Math.PI / 2 - 0.3 : 0.15, pct: 0, expr: f > S(25.3) ? "grin" : "happy", ...(arrive < 1 ? walkP(f) : {}) });
    if (f >= S(25.25) && f < S(25.25) + 10) sparkle(c, V3(31.4, 3.0, -5.3), "#FFE38A", (f - S(25.25)) / 10, 10, 0.9);
    cam = C(30.9, 2.15, -0.4, 30.9, 2.5, -4.8, 46); }
  else if (k === "SCHOOL") { env = DAY; show(finn, { x: GX, z: -3, ry: 0, pct: 0, expr: "worried", nod: 0.12 });
    [[-1.9, -0.6, 0.6, 1], [1.9, -0.9, -0.5, -1], [-1.0, 0.6, 0.3, 1], [1.1, 0.9, -0.3, -1]].forEach(([dx, dz, ry, sd], i) => { const r = crowd[2 + i]; show(r, { x: GX + dx, z: -3 + 2.6 + dz, ry: Math.PI + ry, pct: 0, expr: "grin", ...point(sd as 1 | -1), y: 0.05 * Math.abs(Math.sin(f * 0.4 + i)) }); });
    show(jett, { x: GX + 2.6, z: -4.8, y: 2.6 + 0.2 * Math.sin(f * 0.1), ry: -0.5, pct: 0, expr: "grin", aura: 1, cape: 0.2, shL: [-0.3, -0.3] });
    cam = CL(C(GX + 0.6, 2.9, 5.2, GX, 1.9, -3), C(GX + 0.5, 2.9, 4.6, GX, 1.95, -3), ease(u)); cam.fov = 44; }
  else if (k === "GYM") { env = DAY; for (let i = 0; i < 4; i++) { const r = i === 0 ? jett : crowd[2 + i], tt = (f - s - i * 12) / 40; if (tt < 0 || tt > 1.2) continue;
      const z = lerp(-2, -16, tt), y = 0.2 + Math.sin(Math.min(1, tt) * Math.PI) * 8; show(r, { x: GX - 2.5 + i * 1.6, y, z, ry: Math.PI, rx: 0.9, pct: 0, expr: "grin", shR: [-3.0, 0.1], shL: [-3.0, -0.1], aura: 1, cape: 0.8 }); }
    show(finn, { x: GX + 1, z: -7.6, ry: Math.PI - 0.3, pct: 0, expr: "worried", nod: -0.45 });
    cam = CL(C(GX + 6.4, 1.6, 1.8, GX, 3.8, -9), C(GX + 6.0, 1.8, 1.0, GX, 4.2, -9), ease(u)); cam.fov = 52; }
  else if (k === "CLIMB" || k === "CLIMB2") { env = DAY; const y = k === "CLIMB" ? 1.4 + u * 0.4 : 4.3; show(finn, { x: GX + 0.4, y, z: -8.1, ry: Math.PI, pct: 0, expr: k === "CLIMB2" ? "tired" : "grumpy", ...climbP(f, 0.12), nod: k === "CLIMB2" ? -0.5 : 0,
      shL: [-2.9 + 0.2 * Math.sin(f * 0.15), -0.25], shR: [-2.5 - 0.2 * Math.sin(f * 0.15), 0.25] });
    finn.hipL.rotation.x = -0.6 + 0.3 * Math.sin(f * 0.12); finn.hipR.rotation.x = -0.2 - 0.3 * Math.sin(f * 0.12);
    if (k === "CLIMB") cam = C(GX + 4.6, 3.3, -3.8, GX + 0.4, 3.0, -8.3, 46);
    else { finn.neck.rotation.y = -0.9; cam = C(GX + 4.8, 7.4, -3.6, GX + 0.4, 6.0, -8.3, 44); } }
  else if (k === "PLAN" || k === "PLAN2") { env = NIGHT; X.lamp.intensity = 7; X.lamp.position.set(RX + 1.2, 1.9, -2.0);
    if (k === "PLAN") { show(finn, { x: RX + 0.6, y: 0.62 - 0.67 + 0.05, z: -1.3, ry: Math.PI, pct: 0, sit: true, expr: f < S(35.9) ? "grumpy" : "grin", nod: 0.1, shR: [-1.2 + 0.1 * Math.sin(f * 0.8), 0.1], shL: [-1.1, -0.1] });
      finn.neck.rotation.y = Math.PI * 0; cam = CL(C(RX + 3.9, 2.7, 1.6, RX + 0.6, 1.8, -1.5), C(RX + 3.6, 2.6, 1.3, RX + 0.6, 1.85, -1.5), ease(u)); cam.fov = 44;
      finn.root.rotation.y = Math.PI / 2 + 0.35; }
    else { X.lamp.intensity = 7; show(finn, { x: RX + 0.2, y: 0.1, z: -0.9, ry: 0, pct: 0, expr: "grin", shR: [-2.9, 0.2], shL: [-0.3, -0.2], y0: 0 } as any);
      cam = CL(C(RX + 0.2, 2.0, 2.6, RX + 0.6, 2.1, -1.6), C(RX + 0.2, 2.1, 2.1, RX + 0.6, 2.2, -1.6), ease(u)); cam.fov = 44; } }
  else if (k === "DAY1") { env = { ...GOLD, top: "#7FA9D8", hor: "#FFC9A0", sun: 2.0, sd: [-20, 8, 18] };
    const up = f < S(40.3) ? sm(s + 10, S(40.1), f) * 0.32 : lerp(0.32, 0, sm(S(40.3), S(40.5), f)); show(finn, { x: PKX + 2, y: 0.26 + up * 0.9, z: -8.2, ry: 0, rx: Math.PI / 2 - up, pct: 0, expr: f > S(40.3) ? "tired" : "grumpy", shL: [-1.55 + up, -0.25], shR: [-1.55 + up, 0.25], nod: -0.9 });
    finn.hipL.rotation.x = finn.hipR.rotation.x = 0; cam = C(PKX + 3.8, 0.95, -3.0, PKX + 2, 0.5, -6.9, 46); }
  else if (k === "DAY30") { env = GOLD; const xf = 0 + t * 0.32, bx = xf - 4 + 7 * Math.pow(sm(S(42.9), S(44.6), f), 1.4); X.bus.visible = true; X.bus.position.set(bx, 0, -1.6);
    show(finn, { x: xf, y: 0.22, z: -4.25, ry: Math.PI / 2, pct: 0, expr: "grumpy", ...runP(f) }); cam = C(xf + 4.2, 1.5, -5.6, xf - 0.2, 1.6, -2.6, 48); }
  else if (k === "DAY100" || k === "NOBODY") { env = DAY;
    if (k === "DAY100") { const cl = sm(S(45.9), S(47.9), f), y = cl * 5.2, top = f >= S(47.9);
      show(finn, { x: GX + 0.4, y: top ? 6.85 : y, z: top ? -9 : -8.1, ry: top ? 0.2 : Math.PI, pct: 0, expr: top ? "grin" : "grumpy", ...(top ? { shR: [-3.0, 0.3] as [number, number] } : climbP(f, cl > 0 && cl < 1 ? 0.9 : 0)) });
      if (!top && cl > 0) { finn.hipL.rotation.x = -0.6 + 0.4 * Math.sin(f * 0.9); finn.hipR.rotation.x = -0.2 - 0.4 * Math.sin(f * 0.9); }
      cam = CL(C(GX + 6.0, 2.4, -2.4, GX, 3.2, -9), C(GX + 6.0, 4.8, -2.2, GX, 7.0, -9), ease(sm(S(45.9), S(48.3), f))); cam.fov = 50; }
    else { show(finn, { x: GX + 0.4, y: 6.85, z: -9, ry: 0.5, pct: 0, expr: "worried", nod: -0.4 }); for (let i = 0; i < 3; i++) { const r = i === 0 ? jett : crowd[3 + i];
        show(r, { x: GX - 8 + t * 0.15 + i * 3, y: 14 + i * 2.2, z: -14 - i * 5, ry: Math.PI / 2, rx: 1.3, pct: 0, expr: "happy", shR: [-3.0, 0.1], shL: [-0.2, -0.2], aura: 1, cape: 0.9 }); }
      cam = C(GX + 2.6, 1.0, -1.6, GX, 8.0, -10.5, 50); } }
  else if (["GAMES", "STANDS", "LU1", "LU2", "LU3", "ME", "LAUGH", "DARK", "ECLIPSE", "OFF", "DROP", "STUCK", "MAYOR2", "TOWER", "SCREAM", "NOHERO", "EXCEPT2", "HUNDRED", "RUN", "HOLD", "HOLD2", "SUN", "ASK", "ASK2", "ANSWER"].includes(k)) {
    // ---- stadium. power state + light state by time
    const dark = sm(S(61.0), S(64.3), f) * (1 - sm(S(96.9), S(98.4), f)), off = f >= S(67.95) && f < S(96.9);
    env = mixEnv(GOLD, ECL, dark);
    const mv = sm(S(60.9), S(64.3), f) - sm(S(96.9), S(98.6), f) * 1.0; X.moon.position.copy(sunPos).add(V3(lerp(30, 0.3, Math.max(0, mv)), lerp(8, 0.2, Math.max(0, mv)), 2)); if (f >= S(96.9)) X.moon.position.copy(sunPos).add(V3(lerp(0.3, -30, sm(S(96.9), S(99), f)), lerp(0.2, -8, sm(S(96.9), S(99), f)), 2));
    (X.corona.material as THREE.SpriteMaterial).opacity = dark * 0.95; X.moon.visible = X.sun.visible && f >= S(60.7) && f < S(99.5); (X.sunGlow.material as THREE.SpriteMaterial).opacity = 0.75 * (1 - dark); (X.sun.material as THREE.SpriteMaterial).color.set(mixC("#FFF3C8", "#FFFFFF", dark));
    const fl = [jett, R.f2, R.f3, R.f4, max]; const FLP: [number, number, number][] = [[-5, 8, -4], [5, 9.5, -6], [-2.5, 11, -6], [3.5, 7.0, -1], [0, 12.5, -5]];
    const dropT = (i: number) => S(69.1) + i * 3, groundT = (i: number) => dropT(i) + 22;
    const flier = (i: number, ex?: any) => { const r = fl[i], [dx, dy, dz] = FLP[i]; const nm = ["jett", "f2", "f3", "f4", "max"][i];
      if (f < dropT(i)) { show(r, { x: SX + dx, y: dy + 0.4 * Math.sin(f * 0.07 + i), z: dz, ry: (i - 2) * 0.25, pct: 0, expr: off ? "shocked" : "grin", shR: off ? [-2.2, 0.6] : [-3.0, 0.15], shL: off ? [-2.2, -0.6] : [-0.3, -0.3], aura: off ? 0 : 1, cape: 0.2 * Math.sin(f * 0.2 + i), hat: nm === "max" }); }
      else if (f < groundT(i)) { const q = (f - dropT(i)) / (groundT(i) - dropT(i)); show(r, { x: SX + dx, y: dy * (1 - q * q), z: dz, ry: (i - 2) * 0.25, pct: 0, expr: "shocked", ...fall(f, i), cape: -0.6, rz: 0.3 * Math.sin(f * 0.3 + i), hat: nm === "max" }); }
      else sitF(r, { x: SX + dx, y: -0.67 + 0.2, z: dz, ry: (i - 2) * 0.25 + 0.3, pct: 0, expr: ex ?? "worried", shL: [-0.4, -0.5], shR: [-0.4, 0.5], hat: nm === "max" }); };
    const allFliers = (ex?: any) => { for (let i = 0; i < 5; i++) flier(i, ex); };
    const finnArena = (p: Partial<PX> = {}) => show(finn, { x: SX - 0.8, z: 6, ry: 0, pct: 0, expr: "happy", ...p } as PX);
    const tele = (p: Partial<PX> = {}) => show(R.tele, { x: SX + 5, z: 1.5, ry: -0.3, pct: 0, expr: "grin", ...p } as PX);
    const laserKid = (p: Partial<PX> = {}) => show(R.laser, { x: SX - 4.5, z: 2.5, ry: 0.3, pct: 0, expr: "grin", ...p } as PX);
    const mayorPod = () => show(R.mayor, { x: SX + 10, y: 0.0, z: -15.2, ry: -0.2, pct: 0, expr: Math.sin(f * 0.6) > 0 ? "grin" : "happy", shR: [-1.6 + 0.3 * Math.sin(f * 0.15), 0.3] });
    X.podium.position.set(SX + 10, 0, -14.4);
    if (k === "GAMES") { allFliers(); laserKid(); tele(); finnArena(); crowdStands(c, "grin", 1); mayorPod();
      for (let i = 0; i < 3; i++) { const fw = (f - s - i * 30) % 90; if (fw >= 0 && fw < 30) sparkle(c, V3(SX - 14 + i * 14, 22 + i * 3, -30), ["#FF4D4D", "#FFD166", "#7FD4FF"][i], fw / 30, 16, 5); }
      cam = { p: CL(C(SX + 9, 26, 48, SX, 6, 0), C(SX + 6, 13, 34, SX, 6, 0), ease(u)).p, l: V3(SX, 7, -4), fov: 52 }; }
    else if (k === "STANDS") { crowdStands(c, "grin", 1); cam = CL(C(SX + 1.2, 2.3, -17.5, SX, 3.0, -27), C(SX + 1.0, 2.5, -18.6, SX, 3.1, -27), ease(u)); cam.fov = 48; }
    else if (k === "LU1") { allFliers(); finnArena(); cam = CL(C(SX - 1.6, 6.5, 6.5, SX - 4.4, 8.4, -4), C(SX - 1.2, 7.0, 5.4, SX - 4.4, 8.4, -4), ease(u)); cam.fov = 44; }
    else if (k === "LU2") { laserKid({ shR: [-0.2, 0.3], nod: -0.5 }); const tg = V3(SX - 9, 18, -16); laser(c, R.laser, tg, sm(s, s + 3, f));
      cam = C(SX - 2.2, 2.3, 7.6, SX - 4.3, 2.9, 2.4, 44); }
    else if (k === "LU3") { const ph = Math.floor((f - s) / 9) % 2; tele({ x: SX + (ph ? 6.5 : 4.2), z: ph ? 0.2 : 1.8, sc: (f - s) % 9 < 2 ? 0.6 : 1 }); if ((f - s) % 9 < 4) sparkle(c, V3(SX + (ph ? 6.5 : 4.2), 0.3, ph ? 0.2 : 1.8), "#C89BFF", ((f - s) % 9) / 4, 14, 1.0);
      cam = C(SX + 5.3, 1.9, 7.2, SX + 5.3, 1.6, 1.0, 44); }
    else if (k === "ME") { finnArena({ expr: "happy", shR: [-2.3, 0.5 + 0.2 * Math.sin(f * 0.5)] }); allFliers(); cam = CL(C(SX - 0.6, 2.0, 9.8, SX - 0.8, 1.9, 6), C(SX - 0.6, 2.0, 9.2, SX - 0.8, 1.95, 6), ease(u)); cam.fov = 40; }
    else if (k === "LAUGH") { crowdStands(c, "grin", 2); cam = C(SX + 0.8, 2.4, -19.4, SX, 2.7, -27, 46); }
    else if (k === "DARK") { allFliers(); finnArena({ x: SX - 6.4, ry: Math.PI, nod: -0.5, expr: "shocked" }); crowdStands(c, "shocked", 0);
      cam = CL(C(SX - 5.6, 1.0, 10.6, SX - 2, 14, -40), C(SX - 5.6, 0.9, 10.2, SX - 2, 16, -40), ease(u)); cam.fov = 50; }
    else if (k === "ECLIPSE") { cam = CL(C(SX, 18, 30, sunPos.x, sunPos.y, sunPos.z), C(SX, 18, 34, sunPos.x, sunPos.y, sunPos.z), ease(u)); cam.fov = 30; }
    else if (k === "OFF") { allFliers(); laserKid({ shR: [-0.2, 0.3], nod: -0.5 }); if (!off) laser(c, R.laser, V3(SX - 9, 18, -16), 1); tele({ x: SX + 6.5, z: 0.2 }); finnArena({ ry: Math.PI, expr: "worried", nod: -0.4 });
      for (let i = 0; i < 5; i++) { const pf = S(67.95) + i * 2; if (f >= pf && f < pf + 10) { const [dx, dy, dz] = FLP[i]; sparkle(c, V3(SX + dx, dy - 0.6, dz), "#FFFFFF", (f - pf) / 10, 10, 1.2); } }
      cam = CL(C(SX + 6, 3.2, 15, SX - 0.5, 7.4, -4), C(SX + 5.4, 3.0, 13.4, SX - 0.5, 7.4, -4), ease(u)); cam.fov = 50; }
    else if (k === "DROP") { allFliers(); tele({ x: SX + 6.5, z: 0.2, y: -0.95, expr: "shocked" }); cam = C(SX + 3.5, 1.0, 9.8, SX - 0.5, 4.8, -4, 54); }
    else if (k === "STUCK") { tele({ x: SX + 6.5, z: 0.2, y: -1.0, expr: "worried", shL: [-2.5, -0.5], shR: [-2.4, 0.6], ry: -0.2 }); if ((f >> 2) % 3 === 0) emit(c, V3(SX + 6.5, 0.4, 0.4), "#C89BFF", 1.4, 0.5);
      allFliers(); cam = CL(C(SX + 7.4, 1.6, 4.4, SX + 6.5, 1.1, 0.2), C(SX + 7.3, 1.55, 4.0, SX + 6.5, 1.1, 0.2), ease(u)); cam.fov = 40; }
    else if (k === "MAYOR2") { mayorPod(); crowdStands(c, "worried", 0); cam = CL(C(SX + 10.9, 2.4, -12.2, SX + 10, 2.2, -15.2), C(SX + 10.8, 2.35, -12.6, SX + 10, 2.2, -15.2), ease(u)); cam.fov = 40;
      emit(c, V3(SX + 10.1, 2.1, -14.85), "#FFF2C0", 0.5, 0.9); }
    else if (k === "TOWER") { allFliers(); crowdStands(c, f > S(78.4) ? "shocked" : "worried", f > S(79.5) ? 3 : 0); finnArena({ x: SX - 2.5, z: 7, ry: Math.PI - 0.3, expr: "shocked", nod: -0.4 });
      cam = CL(C(SX + 17, 1.8, 6, SX, 9, -14), C(SX + 15.5, 1.6, 5, SX, 9.5, -15), ease(u)); cam.fov = 54; }
    else if (k === "SCREAM") { crowdStands(c, "shocked", 3); cam = CL(C(SX + 0.8, 2.6, -18.8, SX, 2.6, -26.6), C(SX + 0.7, 2.6, -19.6, SX, 2.6, -26.6), ease(u)); cam.fov = 46; }
    else if (k === "NOHERO") { allFliers("worried"); show(jett, { x: SX - 5, y: Math.max(0, Math.sin((f - s) * 0.18)) * 0.5, z: -4, ry: 0.35, pct: 0, expr: "worried", shR: [-2.9, 0.2], shL: [-0.3, -0.2] });
      cam = C(SX - 2.6, 1.6, 2.4, SX - 3.4, 1.4, -5, 46); }
    else if (k === "EXCEPT2") { finnArena({ x: SX - 0.8, z: 6, ry: 0, expr: "grumpy", nod: 0.05 }); const fx0 = SX - 0.8, fz = 6.36;
      cam = CL(C(fx0 + 0.3, 2.1, fz + 2.8, fx0, 2.1, fz), C(fx0 + 0.25, 2.12, fz + 2.2, fx0, 2.12, fz), ease(u)); cam.fov = 40; }
    else if (k === "HUNDRED") { const tr = sm(s, s + 20, f); finnArena({ x: SX - 0.8, z: 6, ry: lerp(0, Math.PI, ease(tr)), expr: "grumpy", shL: [-0.25, -0.35], shR: [-0.25, 0.35] }); allFliers();
      cam = CL(C(SX - 0.4, 1.2, 10.5, SX - 0.4, 6.5, -6), C(SX - 0.5, 1.1, 9.6, SX - 0.4, 7.0, -6), ease(u)); cam.fov = 50; }
    else if (k === "RUN") { const q = sm(s, e0(sh), f); const z = lerp(6, 12.8, q); show(finn, { x: SX + lerp(-0.8, 0, q), z, y: f > S(91.5) && f < S(91.9) ? 0.6 * Math.sin(sm(S(91.5), S(91.9), f) * Math.PI) : 0, ry: 0.1, pct: 0, expr: "grumpy", ...runP(f, 0.6) });
      if (f >= S(92.0)) show(finn, { x: SX, z: 12.8, ry: Math.PI, pct: 0, expr: "grumpy", shR: [-1.4, 0.1], shL: [-1.4, -0.1], lean: -0.2 });
      allFliers(); cam = C(SX + 4.6, 1.6, z + 1.4, SX - 0.4, 1.4, z, 46); }
    else if (k === "HOLD" || k === "HOLD2") { show(finn, { x: SX, z: 13.0, ry: Math.PI, pct: 0, expr: "grumpy", shR: [-1.75, 0.08], shL: [-1.75, -0.08], lean: -0.32 + 0.03 * Math.sin(f * 0.7), A: 0, nod: 0.1 });
      finn.hipL.rotation.x = 0.35; finn.hipR.rotation.x = -0.25; placeRope(handW(finn)); allFliers();
      if (k === "HOLD") cam = CL(C(SX + 0.9, 2.1, 10.9, SX, 2.05, 13.0), C(SX + 0.7, 2.1, 11.3, SX, 2.1, 13.0), ease(u));
      else { crowdStands(c, "shocked", 4); cam = CL(C(SX + 2.6, 2.4, 18.2, SX, 7.5, -8), C(SX + 2.2, 2.6, 17.0, SX, 8, -8), ease(u)); cam.fov = 54; } }
    else if (["SUN", "ASK", "ASK2", "ANSWER"].includes(k)) { X.rope.visible = true; placeRope(X.anchor);
      const ring = (ex: any) => { for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.2, r = 4.6 + (i % 2) * 1.6, px = SX + Math.cos(a) * r, pz = 9 + Math.sin(a) * r;
        show(crowd[2 + i], { x: px, z: pz, ry: Math.atan2(SX - px, 9 - pz), pct: 0, expr: ex }); } };
      if (k === "SUN") { show(finn, { x: SX, z: 9, ry: Math.PI, pct: 0, expr: "tired", nod: 0.25, lean: 0.12, shL: [-0.25, -0.3], shR: [-0.25, 0.3] }); ring("shocked"); allFliers("shocked");
        cam = CL(C(SX - 1.4, 4.4, 0.8, SX, 1.6, 9), C(SX - 1.2, 4.2, 1.6, SX, 1.7, 9), ease(u)); cam.fov = 44; }
      else { X.rope.visible = false; const jx = k === "ASK" ? lerp(SX - 4.2, SX - 0.9, sm(s, s + 34, f)) : SX - 0.9;
        show(finn, { x: SX + 0.9, z: 9, ry: -Math.PI / 2, pct: 0, expr: k === "ANSWER" ? "grin" : "happy" }); show(jett, { x: jx, z: 9, ry: Math.PI / 2, pct: 0, expr: k === "ASK2" ? "shocked" : "worried", ...(k === "ASK" && f < s + 34 ? walkP(f) : {}) });
        ring("happy");
        if (k === "ASK") cam = C(SX - 0.1, 2.05, 14.6, SX - 0.1, 1.85, 9, 40);
        else if (k === "ASK2") cam = CL(C(SX + 1.25, 2.2, 10.25, SX - 0.9, 2.15, 9.0), C(SX + 1.15, 2.2, 10.0, SX - 0.9, 2.15, 9.0), ease(u));
        else cam = CL(C(SX - 1.05, 2.15, 10.0, SX + 0.9, 2.15, 9.0), C(SX - 0.85, 2.15, 9.75, SX + 0.9, 2.15, 9.0), ease(u)); cam.fov = 40; } } }
  else if (k === "TRAIN") { env = DAY; training(c, false); cam = CL(C(GX + 1.4, 2.8, 5.6, GX, 1.6, -4), C(GX + 1.2, 2.7, 4.6, GX, 1.6, -4), ease(u)); cam.fov = 46; }
  return { cam, env, k };
};
const e0 = (sh: { e: number }) => sh.e - 8;
const training = (c: Ctx, look: boolean) => { const { R, crowd, f } = c; const jj = (i: number) => { const q = Math.abs(Math.sin(f * 0.16 + i * 0.3)); return { shL: [-0.2 - 2.6 * q, -0.3 - 0.5 * q] as [number, number], shR: [-0.2 - 2.6 * q, 0.3 + 0.5 * q] as [number, number], y: 0.25 * q }; };
  show(R.finn, { x: GX, z: -2.4, ry: 0, pct: 0, expr: "grin", ...jj(0) }); R.finn.hipL.rotation.z = -0.25 * Math.abs(Math.sin(f * 0.16)); R.finn.hipR.rotation.z = 0.25 * Math.abs(Math.sin(f * 0.16));
  const kids = [R.jett, R.f2, R.f3, R.laser, R.tele, R.f4, crowd[2], crowd[3]];
  kids.forEach((r, i) => { const row = i < 4 ? 0 : 1, col = (i % 4) - 1.5; show(r, { x: GX + col * 2.0, z: -4.8 - row * 2.2, y: (r === R.jett || r === R.f3) ? 0.6 : 0, ry: 0, pct: 0, expr: look ? "shocked" : "happy", ...jj(i + 1), nod: look ? -0.5 : 0, aura: r === R.jett || r === R.f3 ? 0.7 : 0, ...(look ? { shL: [-0.3, -0.2] as [number, number], shR: [-0.3, 0.2] as [number, number], y: 0 } : {}) }); }); };
const crowdStands = (c: Ctx, ex: any, mode: number, skip = -1) => { const { crowd, f } = c; // mode 0 sit, 1 cheer, 2 laugh+point, 3 panic, 4 run away
  for (let i = 0; i < 14; i++) { const r = crowd[12 + i]; if (!r || i === skip) continue; const a = -Math.PI / 2 + (i - 6.5) * 0.068, rad = 25.75, px = SX + Math.cos(a) * rad, pz = Math.sin(a) * rad, sd = i * 1.7;
    if (mode === 4) { const q = sm(S(94.2), S(96.8), f); show(r, { x: px + (i < 7 ? -1 : 1) * q * 9, y: 0.85, z: pz - 0.2, ry: i < 7 ? -Math.PI / 2 : Math.PI / 2, pct: 0, expr: "shocked", ...runP(f + i * 3, 0.55) }); continue; }
    if (mode === 0) show(r, { x: px, y: 0.85 - 0.67, z: pz, ry: 0, sit: true, pct: 0, expr: ex, shL: [-0.9, -0.1], shR: [-0.9, 0.1] });
    else if (mode === 1) show(r, { x: px, y: 0.85, z: pz, ry: 0, pct: 0, expr: ex, ...cheer(f, sd), y0: 0 } as any);
    else if (mode === 2) show(r, { x: px, y: 0.85 + 0.05 * Math.abs(Math.sin(f * 0.5 + sd)), z: pz, ry: 0, pct: 0, expr: "grin", lean: -0.1 + 0.08 * Math.sin(f * 0.5 + sd), ...(i % 3 === 0 ? point(1) : {}) });
    else show(r, { x: px, y: 0.85, z: pz, ry: 0, pct: 0, expr: "shocked", shL: [-2.9, -0.6 + 0.2 * Math.sin(f * 0.6 + sd)], shR: [-2.9, 0.6 + 0.2 * Math.sin(f * 0.7 + sd)] });
    if (mode === 1) r.root.position.y = 0.85 + 0.08 * Math.abs(Math.sin(f * 0.25 + sd)); } };

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.45; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => side < 0 && x > 48 && x < 74), X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => (R[n] = makeRig(l)));
    const crowd = Array.from({ length: CROWD_N }).map((_, i) => makeRig(crowdLook(i)));
    const all = [...Object.values(R), ...crowd];
    all.forEach((r, i) => { r.root.rotation.order = "YXZ"; const n = Object.keys(R).find((q) => R[q] === r);
      const capeC = n ? CAPE[n] : i >= Object.keys(R).length + 10 && i < Object.keys(R).length + 13 ? "#E63946" : undefined;
      if (capeC) { const cp = new THREE.Group(); cp.name = "cape"; cp.position.set(0, 1.84, -0.27); r.body.add(cp); part(cp, rb(0.86, 1.35, 0.05, 0.02), M(capeC, 0.7), 0, -0.66, 0); }
      const ac = n ? AURA[n] : "#FFE38A"; const au = glow(ac ?? "#FFE38A", 3.4, 0.5); au.name = "aura"; au.position.set(0, 1.3, 0); au.visible = false; r.root.add(au);
      const hat = new THREE.Group(); hat.name = "hat"; const cn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 14), M(["#F472B6", "#2F80ED", "#FFD166", "#34D399"][i % 4], 0.5)); cn.position.set(0.08, 0.98, 0.02); cn.rotation.z = -0.15; cn.castShadow = true; hat.add(cn);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), M("#FFFFFF")); pom.position.set(0.12, 1.24, 0.02); hat.add(pom); hat.visible = false; r.neck.add(hat); });
    { const bp = R.baby; box(bp.body, 0.6, 0.6, 0.3, 0, 1.4, -0.38, "#FF8A3D"); }
    const root = new THREE.Group(); root.add(world, X.root, ...all.map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2.3); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -24; c.right = 24; c.top = 24; c.bottom = -24; c.near = 1; c.far = 140; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#DDEBFF", 1.4); const hemi = new THREE.HemisphereLight("#E8F6FF", "#8FB87A", 1.05);
    return { root, X, R, crowd, all, light, rim, hemi };
  }, []);
  const { root, X, R, crowd, all, light, rim, hemi } = built;
  all.forEach((r) => (r.root.visible = false)); X.beams.forEach((b) => (b.visible = false)); X.fx.forEach((s) => (s.visible = false));
  const ctx: Ctx = { R, crowd, X, f, fxi: { i: 0 } };
  const { cam, env, k } = stage(ctx);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 500; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = env === NIGHT || env.sun < 0.6 ? 1.6 : 1.3 * Math.min(1, env.sun / 2.0 + 0.3); rim.color.set(env.sun < 0.6 ? "#FF8A8A" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  void k;
  return (<>
    <primitive object={hemi} /><ambientLight intensity={0.16} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["superpower", "except", "fly", "boom", "teleports", "laser", "daycare", "twice", "finn", "nothing", "time", "no-power", "forty", "plan", "train", "one", "thirty", "hundred", "four", "flying", "hero", "games", "eclipse", "off", "dark", "gone", "fall", "crowd", "heroes", "ran", "climbed", "grabbed", "rope", "held", "strong", "baby's", "laughed", "bus", "barely", "nobody", "still", "power", "powers"]);
const REDW = new Set(["except", "nothing", "dark", "eclipse", "off", "gone", "fall", "crowd", "screamed", "laughed", "no-power"]);
const capTop = (k: string) => ["EXCEPT", "NOTHING", "EXCEPT2", "ANSWER", "ASK2", "PLAN", "STUCK", "GMAOFF", "HOLD", "MAYOR2"].includes(k) ? 1460 : k === "ECLIPSE" ? 1500 : k === "DAY1" ? 1380 : 1200;
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < SW.length; q++) if (f >= SW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = SW[i], nxt = i + 1 < SW.length ? SW[i + 1][1] : SUPER_T, cutN = [...CUTS, SUPER_T].find((c) => c > s) ?? SUPER_T;
  const end = Math.min(nxt, SW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/[.,?!:"]/g, "").replace(/\.\.\./g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Pill: React.FC<{ txt: string; o: number; top?: number; big?: boolean }> = ({ txt, o, top = 300, big }) => o <= 0.01 ? null : <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${lerp(0.8, 1, Math.min(1, o))})` }}>
  <span style={{ fontFamily: CAPF, fontSize: big ? 96 : 60, color: "#fff", background: big ? "#E63946" : "rgba(17,18,22,0.78)", padding: big ? "8px 40px" : "10px 32px", borderRadius: 40, WebkitTextStroke: big ? "0px" : "0px", boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{txt}</span></div>;
const Speed: React.FC<{ f: number; dir: number; o?: number }> = ({ f, dir, o = 0.6 }) => <AbsoluteFill style={{ opacity: o }}>{Array.from({ length: 12 }).map((_, i) => { const y = 200 + random(`sy${i}`) * 1500, len = 160 + random(`sl${i}`) * 240;
  const x0 = ((f * 80 + random(`sp${i}`) * 1600) % 1800), x = dir > 0 ? 1300 - x0 : x0 - 500; return <div key={i} style={{ position: "absolute", top: y, left: x, width: len, height: 6, borderRadius: 4, background: "rgba(255,255,255,0.85)" }} />; })}</AbsoluteFill>;
const Confetti: React.FC<{ f: number; a: number }> = ({ f, a }) => { const t = f - a; if (t < 0 || t > 60) return null;
  return <AbsoluteFill>{Array.from({ length: 46 }).map((_, i) => { const x = 540 + (random(`cx${i}`) - 0.5) * 1300 * Math.min(1, t / 10 + 0.2), y = 900 - 900 * random(`cy${i}`) * Math.min(1, t / 8) + t * t * 0.5 * (0.4 + random(`cg${i}`));
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 18, height: 30, background: ["#FF4D4D", "#FFD166", "#2F80ED", "#34D399", "#F472B6"][i % 5], transform: `rotate(${t * 20 * (random(`cr${i}`) - 0.5)}deg)`, opacity: 1 - sm(40, 60, t) }} />; })}</AbsoluteFill>; };
export const Super: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k, s } = shotAt(f);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const pills: [string, number, number, boolean?][] = [["FINN · 13 · power: ???", S(18.4), S(19.25)], ["⏱ 40 MIN", S(33.1), S(34.4)], ["DAY 1", S(38.95), S(41.1), true], ["DAY 30", S(41.2), S(44.9), true], ["DAY 100", S(45.0), S(48.9), true],
    ["⏱ 0:04", S(47.9), S(48.9)], ["2 HOURS LATER…", S(16.0), S(17.7)], ["8:00 · ON TIME ✓", S(25.3), S(26.7)], ["100 DAYS", S(88.0), S(90.5), true]];
  const flash = (a: number, col: string, n = 10, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const darkV = ["DARK", "OFF", "DROP", "STUCK", "GMAOFF", "MAYOR2", "TOWER", "SCREAM", "NOHERO", "EXCEPT2", "HUNDRED", "RUN", "HOLD", "HOLD2", "PLAN", "PLAN2"].includes(k);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: "saturate(1.22) contrast(1.07)" }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 500 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    {k === "FLY" ? <Speed f={f} dir={1} /> : k === "DAY30" || k === "RUN" ? <Speed f={f} dir={-1} o={0.45} /> : k === "DAY100" && f > S(45.9) && f < S(47.9) ? <Speed f={f} dir={-1} o={0.35} /> : null}
    <Confetti f={f} a={S(6.45)} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 84%, rgba(0,0,0,0.25) 100%)" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(8,6,14,${darkV ? 0.5 : 0.22}) 100%)` }} />
    {pills.map(([txt, a, b, big]) => <Pill key={txt} txt={txt} big={big} o={sm(a, a + 5, f) * (1 - sm(b - 4, b, f))} top={big ? 330 : txt.startsWith("⏱") ? 470 : 330} />)}
    {flash(S(6.45), "#FFF6D8", 10, 0.7)}{flash(S(68.0), "#FFFFFF", 6, 0.35)}{flash(S(78.2), "#FF3B3B", 8, 0.35)}{flash(S(81.1), "#FF3B3B", 8, 0.3)}{flash(S(92.06), "#FFFFFF", 6, 0.4)}{flash(S(96.9), "#FFE9B0", 18, 0.6)}
    {ok ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.14)" }} /> : null}
    {void s}
  </AbsoluteFill>);
};
export const SuperCover: React.FC = () => <Super still={S(1.5)} />;
