import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease } from "./Town";
import type { Look, Rig, Pose, Expr } from "./Town";
import { MW } from "./PriceTagWords";

// "In this town, everyone has a price floating above their head." — own blocky world, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 24;
export const PRICE_T = END0 + 40;
const BAK = 160, HOS = 230, SCH = 262, MX = 60; // bakery, hospital, school (interiors far down the road), supermarket x
const SHOTS: [string, number][] = [["OPEN", 0], ["NOAH", 11], ["MORN", 15], ["GLOW", 27], ["PETERS", 30], ["LEE", 41], ["MAYOR", 53], ["JAKE", 64], ["EMMA", 76], ["EMMA0", 87],
  ["SOON", 90], ["ICE", 98], ["BUS", 104], ["ME", 113], ["SCHOOL", 122], ["TRY", 129], ["CAT", 137], ["TV", 145], ["WATCH", 153], ["MARKER", 158], ["MELT", 170],
  ["MART", 174], ["GATE", 188], ["SCREEN", 192], ["RPETERS", 206], ["RMAYOR", 215], ["FREEZE", 222], ["PAID", 233], ["BUYING", 238], ["EMMA2", 248],
  ["TURNED", 259], ["ONLY", 268], ["LUCKY", 278], ["WALK", 284], ["BEEP", 290], ["OWNER", 295], ["BOW", 301], ["BP", 313], ["BL", 315], ["BM", 317], ["BJ", 320],
  ["CARD", 321], ["NAME", 333], ["ZERO", 339], ["FINAL", 345]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i < 0 ? END0 : i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : PRICE_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const TAGC: Record<string, THREE.Texture> = {};
// golden price tag: rounded card with a punched hole and a string; mode 1 = marker "1" scribbled in front, mode 2 = the marker melting off
const tagTex = (lab: string, mode = 0) => TAGC[lab + mode] ?? (TAGC[lab + mode] = tex(512, 256, (g) => {
  const gr = g.createLinearGradient(0, 30, 0, 226); gr.addColorStop(0, "#FFE58A"); gr.addColorStop(0.45, "#F5B921"); gr.addColorStop(1, "#C98A08");
  g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.moveTo(70, 50); g.lineTo(486, 50); g.lineTo(486, 230); g.lineTo(70, 230); g.lineTo(20, 140); g.closePath(); g.fill();
  g.fillStyle = gr; g.beginPath(); g.moveTo(66, 36); g.lineTo(480, 36); g.quadraticCurveTo(496, 36, 496, 52); g.lineTo(496, 204); g.quadraticCurveTo(496, 220, 480, 220); g.lineTo(66, 220); g.lineTo(14, 128); g.closePath(); g.fill();
  g.lineWidth = 8; g.strokeStyle = "#8A5A00"; g.stroke();
  g.fillStyle = "#6B4300"; g.beginPath(); g.arc(62, 128, 15, 0, 7); g.fill(); g.fillStyle = "#FFF3C4"; g.beginPath(); g.arc(62, 128, 9, 0, 7); g.fill();
  g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(90, 48, 380, 14);
  const fs = lab.length <= 4 ? 132 : lab.length <= 6 ? 112 : lab.length <= 8 ? 88 : lab.length <= 10 ? 72 : 62;
  g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "#FFF0B0"; g.strokeText(lab, 290, 134); g.fillStyle = "#4A2C00"; g.fillText(lab, 290, 134);
  if (mode) { const x0 = lab === "$0" ? 236 : 200; g.strokeStyle = "#111111"; g.lineCap = "round"; g.lineWidth = 16; g.globalAlpha = mode === 2 ? 0.55 : 1;
    g.beginPath(); g.moveTo(x0 - 18, 92); g.lineTo(x0 + 6, 70); g.lineTo(x0 + 4, mode === 2 ? 150 : 196); g.stroke();
    if (mode === 2) { g.lineWidth = 9; [[x0 - 14, 100, 250], [x0 + 4, 150, 256], [x0 + 16, 120, 240]].forEach(([x, a, b]) => { g.beginPath(); g.moveTo(x, a); g.lineTo(x, b); g.stroke(); g.beginPath(); g.arc(x, b, 8, 0, 7); g.fillStyle = "#111"; g.fill(); }); } }
}));
const SIGN: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGN[t + bg + fg + w + h] ?? (SIGN[t + bg + fg + w + h] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const cardTex = tex(512, 320, (g) => { const gr = g.createLinearGradient(0, 0, 512, 320); gr.addColorStop(0, "#FFE9A0"); gr.addColorStop(0.5, "#E6A817"); gr.addColorStop(1, "#9C6A00"); g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, 512, 320, 30); g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(0, 220); g.lineTo(512, 60); g.lineTo(512, 110); g.lineTo(0, 270); g.fill();
  g.fillStyle = "#C9A23A"; g.beginPath(); g.roundRect(46, 100, 90, 70, 10); g.fill(); g.strokeStyle = "#7A5A10"; g.lineWidth = 3; g.strokeRect(60, 112, 62, 46);
  g.fillStyle = "#3A2400"; g.font = `700 44px ${FONT}`; g.textAlign = "left"; g.fillText("OWNER", 46, 64); g.font = `700 74px ${FONT}`; g.fillText("NOAH", 46, 270); g.font = `700 40px ${FONT}`; g.textAlign = "right"; g.fillText("∞", 470, 64); });
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  noah: { skin: "#F2C9A0", hair: "#3B2416", shirt: "#FF9F43", pants: "#34495E", shoe: "#F5F5F5", style: "messy", pat: "hoodie", iris: "#3A7BD5" },
  jake: { skin: "#C68F65", hair: "#1E1410", shirt: "#4FA3FF", pants: "#2D3142", style: "spiky", pat: "stripe", iris: "#4A3020" },
  peters: { skin: "#EFC29C", hair: "#A0A0A0", shirt: "#5B8DEF", pants: "#2E4A7A", style: "short", pat: "plain", cap: "#2E4A7A", iris: "#4A3020" },
  lee: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#F472B6", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short" },
  emma: { skin: "#F6D2B5", hair: "#E8C26A", shirt: "#FFC2DA", pants: "#FFC2DA", style: "none", pat: "plain", iris: "#3A7BD5" },
  nurse: { skin: "#E2B48F", hair: "#2B1B12", shirt: "#7FD8C8", pants: "#7FD8C8", long: true, style: "long", pat: "plain" },
  doc: { skin: "#C9A27A", hair: "#3B2A20", shirt: "#F4F4F4", pants: "#5B6B7A", style: "short", glasses: true, pat: "plain" },
  crew: { skin: "#E2B48F", hair: "#222222", shirt: "#3A3F4B", pants: "#22283A", cap: "#E63946", style: "short", pat: "plain" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 22;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`npc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }
const NPR = ["$45", "$800", "$1,200", "$7", "$15,000", "$60", "$3", "$250,000", "$90", "$5,500", "$18", "$400", "$2", "$75,000", "$33", "$950", "$11", "$6,000", "$120", "$4", "$30,000", "$500"];
const PRICE: Record<string, string> = { noah: "$0", jake: "$300", peters: "$12", lee: "$2,000", mayor: "$4,000,000", emma: "$90,000,000", nurse: "$1,500", doc: "$80,000", crew: "$65" };
NPR.forEach((p, i) => (PRICE["n" + i] = p));
const RICH = new Set(NPR.map((p, i) => (parseInt(p.replace(/[$,]/g, "")) >= 1000 ? "n" + i : "")).filter(Boolean));

// ---------------------------------------------------------------- props
const addProps = (r: Rig, name: string) => {
  const hp = (n: string, build: (g: THREE.Group) => void) => { const g = new THREE.Group(); g.name = n; g.visible = false; build(g); r.hR.add(g); };
  hp("card", (g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.39, 0.03), [M("#C98A08"), M("#C98A08"), M("#C98A08"), M("#C98A08"), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.25, metalness: 0.6 }), M("#C98A08")] as any); m.position.set(0, -0.12, 0.28); g.add(m); });
  hp("report", (g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: signTex("REPORT\nA+ A+\nA+ A+", "#FFFFFF", "#1E7F3A", 256, 330, 56), side: THREE.DoubleSide })); m.position.set(0, -0.15, 0.3); g.add(m); });
  hp("marker", (g) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10), M("#111111")); m.position.set(0, -0.2, 0.1); g.add(m); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.12, 10), M("#FFFFFF")); c.position.set(0, 0.0, 0.1); g.add(c); });
  hp("cone", (g) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 10), M("#D9A066")); c.rotation.x = Math.PI; c.position.set(0, -0.12, 0.2); g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), M("#FF9EC7", 0.6)); s.position.set(0, 0.14, 0.2); g.add(s); });
  hp("cat", (g) => { box(g, 0.5, 0.3, 0.3, 0, -0.1, 0.25, "#FF9A3C"); box(g, 0.28, 0.26, 0.26, 0.28, 0.08, 0.25, "#FF9A3C"); [-0.08, 0.08].forEach((dz) => box(g, 0.07, 0.1, 0.07, 0.34, 0.25, 0.25 + dz, "#E07A1C"));
    box(g, 0.02, 0.05, 0.02, 0.42, 0.1, 0.33, "#111"); box(g, 0.02, 0.05, 0.02, 0.42, 0.1, 0.17, "#111"); box(g, 0.08, 0.08, 0.4, -0.28, 0.08, 0.25, "#E07A1C").rotation.x = 0.6; });
  hp("letters", (g) => { [0, 1, 2].forEach((k) => box(g, 0.42, 0.28, 0.02, 0.02 * k, -0.1 - k * 0.03, 0.24 + k * 0.03, ["#FFFFFF", "#FFF2CC", "#E8F1FF"][k])); });
  // head props
  const hat = new THREE.Group(); hat.name = "hat"; hat.visible = false; r.neck.add(hat);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 28), M("#7C3AED")); brim.position.y = 0.7; hat.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.9, 24), M("#7C3AED")); crown.position.y = 1.15; hat.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.14, 24), M("#FFD166")); band.position.y = 0.8; hat.add(band);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M("#FF6B9A")); fl.position.set(0.38, 0.92, 0.2); hat.add(fl);
  const sh = new THREE.Group(); sh.name = "shades"; sh.visible = false; r.neck.add(sh);
  [-0.15, 0.15].forEach((x) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.04), new THREE.MeshStandardMaterial({ color: "#0B0B10", roughness: 0.1, metalness: 0.6 })); l.position.set(x, 0.38, 0.34); sh.add(l); });
  box(sh, 0.1, 0.03, 0.03, 0, 0.41, 0.34, "#0B0B10");
  const bag = new THREE.Group(); bag.name = "bag"; bag.visible = false; r.body.add(bag); box(bag, 0.25, 0.5, 0.55, 0.6, 0.85, 0.05, "#8B5E3C"); box(bag, 0.06, 1.1, 0.08, 0.2, 1.45, 0.1, "#6E4A2F").rotation.z = -0.55;
  // glowing aura behind the price tag
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, color: "#FFC93C", transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.scale.set(2.4, 1.4, 1); gl.name = "aura"; r.root.add(gl);
  (r as any).nm = name;
};

// ---------------------------------------------------------------- sets
type X = { hold: Record<string, THREE.Group>; root: THREE.Group; screen: THREE.MeshBasicMaterial; laser: THREE.MeshBasicMaterial; laserM: THREE.Mesh; tv: THREE.MeshBasicMaterial; fx: THREE.Sprite[]; bus: THREE.Group; truck: THREE.Group; camRig: THREE.Group; crib: THREE.Group };
const buildSets = (): X => {
  const R0 = new THREE.Group();
  // ---- supermarket (side -1 around x = MX) with a giant scanner gate
  const S = new THREE.Group(); S.position.set(MX, 0, 0); R0.add(S);
  box(S, 26, 0.08, 7, 0, 0.04, -8.4, "#BFC3CA", false); for (let k = -5; k <= 5; k++) box(S, 0.12, 0.09, 4.5, k * 2.4, 0.05, -8.6, "#FFFFFF", false);
  box(S, 24, 8.5, 9, 0, 4.25, -16.5, "#F5F1E6"); box(S, 24.6, 0.8, 9.4, 0, 8.6, -16.5, "#E63946"); box(S, 24.2, 1.2, 0.2, 0, 0.6, -11.95, "#E63946");
  box(S, 8, 3.6, 0.15, 0, 2.6, -11.93, M("#9FD8FF", 0.1)); [-4, 0, 4].forEach((x) => box(S, 0.2, 3.6, 0.2, x, 2.6, -11.85, "#C9CED6"));
  box(S, 5, 2.6, 0.15, -8, 2.9, -11.93, M("#9FD8FF", 0.1)); box(S, 5, 2.6, 0.15, 8, 2.9, -11.93, M("#9FD8FF", 0.1));
  plane(S, 11, 1.6, 0, 9.9, -11.7, new THREE.MeshBasicMaterial({ map: signTex("MEGA MART", "#E63946", "#FFFFFF", 512, 80, 64) }));
  const screen = new THREE.MeshBasicMaterial({ map: signTex("GRAND\nOPENING!", "#0B1020", "#FFD166", 512, 230, 86), toneMapped: false });
  box(S, 9.4, 3.4, 0.3, 0, 6.4, -11.8, "#1B1F2A"); plane(S, 9.0, 3.0, 0, 6.4, -11.62, screen);
  // gate: two pillars + top bar + laser curtain
  [-2.3, 2.3].forEach((x) => { box(S, 0.6, 4.4, 0.8, x, 2.2, -7.6, "#2B2F3A"); box(S, 0.2, 3.6, 0.82, x + (x > 0 ? -0.31 : 0.31), 2.2, -7.6, M("#FF3B3B", 0.3)); });
  box(S, 5.2, 0.7, 0.9, 0, 4.6, -7.6, "#2B2F3A"); plane(S, 4.6, 0.5, 0, 4.6, -7.14, new THREE.MeshBasicMaterial({ map: signTex("PRICE CHECK", "#2B2F3A", "#FFD166", 512, 60, 44) }));
  const laser = new THREE.MeshBasicMaterial({ map: tex(16, 128, (g) => { for (let y = 0; y < 128; y += 8) { g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(0, y, 16, 2); } }), color: "#FF3B3B", transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const laserM = plane(S, 4.0, 4.0, 0, 2.2, -7.6, laser);
  [-11, 11].forEach((x) => { box(S, 0.2, 4.5, 0.2, x, 2.25, -6.0, "#3A3F4B"); plane(S, 1.8, 2.6, x, 4.0, -5.88, new THREE.MeshBasicMaterial({ map: signTex("OPEN\nNOW", "#FFD166", "#E63946", 256, 360, 90) })); });
  // ---- billboard (side +1, facing the street) for the live-TV moment
  const B = new THREE.Group(); B.position.set(MX + 1, 0, 9.5); B.rotation.y = Math.PI; R0.add(B); [-3.5, 3.5].forEach((x) => box(B, 0.4, 5, 0.4, x, 2.5, 0.3, "#3A3F4B")); box(B, 10.4, 6.0, 0.4, 0, 7.6, 0.3, "#1B1F2A");
  const tv = new THREE.MeshBasicMaterial({ map: signTex("● LIVE", "#0B1020", "#FF3B3B", 512, 290, 70), toneMapped: false }); plane(B, 9.8, 5.5, 0, 7.6, 0.52, tv);
  // ---- bus (on the road) with window holes on the camera side
  const bus = new THREE.Group(); bus.position.set(-12, 0, 1.6); R0.add(bus); const yl = "#FFC72C";
  box(bus, 11, 0.9, 2.8, 0, 1.0, 0, yl); box(bus, 11, 0.7, 2.8, 0, 3.15, 0, yl); box(bus, 11, 0.12, 2.8, 0, 3.55, 0, "#E8E8E8"); box(bus, 0.3, 1.7, 2.8, -5.35, 2.05, 0, yl); box(bus, 0.3, 1.7, 2.8, 5.35, 2.05, 0, yl);
  box(bus, 11, 1.4, 0.1, 0, 2.05, -1.35, M("#9FD8FF", 0.1)); for (let k = -4; k <= 4; k++) box(bus, 0.2, 1.4, 0.15, k * 1.2, 2.05, 1.38, yl);
  box(bus, 10.6, 0.1, 2.6, 0, 1.45, 0, "#5B6B7A", false); [-3.6, 3.6].forEach((x) => [-1.42, 1.42].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 18), M("#1B1B22")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, z); bus.add(w); }));
  for (let k = -4; k <= 4; k++) box(bus, 0.6, 0.3, 0.9, k * 1.2, 1.62, -0.7, "#3D5A80");
  plane(bus, 2.2, 0.5, 3.6, 3.15, 1.42, new THREE.MeshBasicMaterial({ map: signTex("VIP", "#7C3AED", "#FFD166", 256, 60, 46) }));
  // ---- ice cream truck
  const truck = new THREE.Group(); truck.position.set(22, 0, -2.7); R0.add(truck); box(truck, 6, 3.2, 2.6, 0, 2.0, 0, "#FFFFFF"); box(truck, 6.05, 0.5, 2.65, 0, 0.6, 0, "#FF7AB6"); box(truck, 2.6, 1.2, 0.1, 0.6, 2.4, 1.32, "#1B1F2A");
  box(truck, 2.8, 0.15, 0.6, 0.6, 1.75, 1.55, "#FF7AB6"); const cn = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 12), M("#D9A066")); cn.rotation.x = Math.PI; cn.position.set(-2, 4.2, 0); truck.add(cn); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), M("#FF9EC7", 0.6)); sc.position.set(-2, 4.95, 0); truck.add(sc);
  plane(truck, 2.6, 0.6, 0.6, 3.25, 1.33, new THREE.MeshBasicMaterial({ map: signTex("FREE FOR $1,000+", "#FF7AB6", "#FFFFFF", 512, 110, 54) }));
  [-2, 2.2].forEach((x) => [-1.32, 1.32].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), M("#1B1B22")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); truck.add(w); }));
  // ---- TV crew camera on a tripod
  const camRig = new THREE.Group(); R0.add(camRig); [0, 2.1, 4.2].forEach((a) => { const l = box(camRig, 0.06, 1.6, 0.06, Math.sin(a) * 0.3, 0.75, Math.cos(a) * 0.3, "#222"); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); });
  box(camRig, 0.45, 0.45, 0.9, 0, 1.75, 0, "#2B2F3A"); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.35, 14), M("#111")); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.75, 0.6); camRig.add(lens); box(camRig, 0.1, 0.1, 0.05, 0.15, 2.05, 0.4, "#FF2B2B");
  // ---- bakery interior
  const K = new THREE.Group(); K.position.set(BAK, 0, 0); R0.add(K); box(K, 10, 0.1, 10, 0, 0.05, 0, "#E9D7C0", false); for (let k = -4; k <= 4; k++) box(K, 0.03, 0.11, 10, k * 1.1, 0.06, 0, "#D8C2A6", false);
  box(K, 10, 4, 0.2, 0, 2, -3, "#FFE0B5"); [-1, 1].forEach((s) => box(K, 0.2, 4, 10, s * 5, 2, 0, "#FFD7A0")); box(K, 10, 0.2, 10, 0, 4.0, 0, "#F5E6CF");
  box(K, 6, 1.1, 1.0, 0, 0.55, -0.6, "#B07A4F"); box(K, 6.1, 0.1, 1.1, 0, 1.15, -0.6, "#F4F1EA"); [-2, 0, 2].forEach((x) => { box(K, 0.7, 0.35, 0.45, x, 1.38, -0.6, "#C98A4E"); box(K, 0.65, 0.1, 0.4, x, 1.6, -0.6, "#FFF3D6"); });
  for (let k = 0; k < 4; k++) { box(K, 4.8, 0.08, 0.6, 0, 1.4 + k * 0.6, -2.6, "#8B5E3C"); for (let j = 0; j < 6; j++) box(K, 0.45, 0.28, 0.4, -2 + j * 0.8, 1.6 + k * 0.6, -2.6, ["#D9A066", "#C98A4E", "#E8B97A"][(j + k) % 3]); }
  plane(K, 3, 0.7, 0, 3.6, -2.88, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#F472B6", "#FFFFFF", 512, 120, 80) }));
  // ---- hospital nursery
  const H = new THREE.Group(); H.position.set(HOS, 0, 0); R0.add(H); box(H, 12, 0.1, 12, 0, 0.05, 0, "#DDE7EE", false); box(H, 12, 4, 0.2, 0, 2, -3.5, "#CFE8F5"); [-1, 1].forEach((s) => box(H, 0.2, 4, 12, s * 6, 2, 0, "#BFE0F0")); box(H, 12, 0.2, 12, 0, 4.0, 0, "#F2F6F8");
  const crib = new THREE.Group(); crib.position.set(0, 0, -1.2); H.add(crib); box(crib, 1.6, 0.1, 1.0, 0, 0.9, 0, "#FFFFFF"); box(crib, 1.5, 0.12, 0.9, 0, 0.98, 0, "#FFE4F0");
  [[-0.78, -0.48], [0.78, -0.48], [-0.78, 0.48], [0.78, 0.48]].forEach(([a, b]) => box(crib, 0.07, 1.4, 0.07, a, 0.7, b, "#FFFFFF")); for (let k = -6; k <= 6; k++) { box(crib, 0.03, 0.5, 0.03, k * 0.12, 1.2, -0.48, "#FFFFFF"); box(crib, 0.03, 0.5, 0.03, k * 0.12, 1.2, 0.48, "#FFFFFF"); }
  [-3.4, 3.4].forEach((x) => { box(H, 1.4, 0.1, 0.9, x, 0.9, -2.2, "#FFFFFF"); [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]].forEach(([a, b]) => box(H, 0.06, 0.9, 0.06, x + a, 0.45, -2.2 + b, "#FFFFFF")); });
  plane(H, 3.2, 0.7, 0, 3.4, -3.38, new THREE.MeshBasicMaterial({ map: signTex("NURSERY", "#7FD8C8", "#FFFFFF", 512, 120, 80) }));
  // ---- school hallway (along z)
  const C = new THREE.Group(); C.position.set(SCH, 0, 0); R0.add(C); box(C, 7, 0.1, 22, 0, 0.05, 0, "#D7DDE4", false); for (let k = -10; k <= 10; k += 2) box(C, 7, 0.11, 0.05, 0, 0.06, k, "#B9C2CC", false);
  [-1, 1].forEach((s) => { box(C, 0.2, 4, 22, s * 3.5, 2, 0, "#F3E3B3"); for (let k = -9; k <= 9; k++) { box(C, 0.4, 2.3, 0.9, s * 3.2, 1.25, k * 1.0, k % 2 ? "#3D7FBF" : "#4A8FD0"); box(C, 0.42, 0.04, 0.5, s * 3.2, 1.9, k * 1.0, "#2E5F92"); } });
  box(C, 7, 0.2, 22, 0, 4.0, 0, "#EEF1F4"); box(C, 7, 4, 0.2, 0, 2, -11, "#F3E3B3");
  // fx pool
  const fx: THREE.Sprite[] = []; for (let k = 0; k < 80; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.visible = false; R0.add(s); fx.push(s); }
  const hold: Record<string, THREE.Group> = {}; const hg = (n: string, b: (g: THREE.Group) => void) => { const g = new THREE.Group(); g.visible = false; b(g); R0.add(g); hold[n] = g; };
  hg("report", (g) => plane(g, 0.62, 0.8, 0, 0, 0, new THREE.MeshStandardMaterial({ map: signTex("REPORT\nA+ A+\nA+ A+", "#FFFFFF", "#1E7F3A", 256, 330, 56), side: THREE.DoubleSide })));
  hg("card", (g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.31, 0.02), [M("#C98A08"), M("#C98A08"), M("#C98A08"), M("#C98A08"), new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.25, metalness: 0.5, emissive: "#3A2400", emissiveIntensity: 0.4 }), M("#C98A08")] as any); g.add(m); });
  hg("cat", (g) => { box(g, 0.5, 0.3, 0.3, 0, 0, 0, "#FF9A3C"); box(g, 0.3, 0.28, 0.28, 0.0, 0.26, 0.08, "#FF9A3C"); [-0.08, 0.08].forEach((dx) => box(g, 0.07, 0.1, 0.07, dx, 0.44, 0.08, "#E07A1C"));
    box(g, 0.04, 0.06, 0.02, -0.06, 0.29, 0.23, "#111"); box(g, 0.04, 0.06, 0.02, 0.06, 0.29, 0.23, "#111"); box(g, 0.06, 0.03, 0.02, 0, 0.22, 0.23, "#E06080"); const tl = box(g, 0.08, 0.08, 0.4, -0.25, 0.1, -0.15, "#E07A1C"); tl.rotation.x = 0.6; });
  return { hold, root: R0, screen, laser, laserM, tv, fx, bus, truck, camRig, crib };
};

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 50, fogF: 210, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const MORN: Env = { top: "#6E8BD8", hor: "#FFC9A8", sun: 1.8, sunC: "#FFD9B0", hemi: 0.9, hemiC: "#FFE6D8", fogN: 40, fogF: 180, sd: [30, 12, 8], exp: 1.05, filt: "saturate(1.2) contrast(1.07)" };
const IN: Env = { ...DAY, sun: 1.2, hemi: 1.25, sd: [4, 30, 8] };
const DUSK: Env = { top: "#2A2556", hor: "#FF9466", sun: 1.5, sunC: "#FFB37A", hemi: 0.7, hemiC: "#C9B8FF", fogN: 40, fogF: 170, sd: [-30, 14, 16], exp: 1.02, filt: "saturate(1.15) contrast(1.1)" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type PX = Partial<Pose> & { x: number; z: number; ry: number; rx?: number; sc?: number; prop?: string; hat?: boolean; shades?: boolean; bag?: boolean; tag?: string | null; tagMode?: number; tagS?: number; tagO?: number };
type Ctx = { R: Record<string, Rig>; X: X; f: number; fxi: { i: number } };
// put a held object in front of a rig's chest (robust, independent of arm rig)
const hold = (c: Ctx, r: Rig, n: string, y = 1.72, d = 0.62) => { const g = c.X.hold[n]; const ry = r.root.rotation.y; g.visible = true; g.position.set(r.root.position.x + Math.sin(ry) * d, r.root.position.y + y, r.root.position.z + Math.cos(ry) * d); g.rotation.set(0, ry, 0); return g.position.clone(); };
const HOLDA: Partial<PX> = { shR: [-1.25, -0.28], shL: [-1.25, 0.28] };
const show = (r: Rig, p: PX) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", ...p } as Pose); r.root.rotation.x = p.rx ?? 0; r.root.rotation.z = 0; r.root.scale.setScalar(p.sc ?? 1);
  r.hR.children.forEach((c) => { c.visible = c.name === p.prop; if (c.visible) c.rotation.x = -(p.shR ? p.shR[0] : 0); });
  r.neck.children.forEach((c) => { if (c.name === "hat") c.visible = !!p.hat; if (c.name === "shades") c.visible = !!p.shades; }); r.body.children.forEach((c) => { if (c.name === "bag") c.visible = !!p.bag; });
  const nm = (r as any).nm as string, lab = p.tag === undefined ? PRICE[nm] : p.tag, aura = r.root.getObjectByName("aura") as THREE.Sprite;
  const mat = r.bat.material as THREE.SpriteMaterial; const ts = (p.tagS ?? 1) * (nm === "emma" ? 2.3 : 1), y = (p.sit ? 2.75 : 3.12) + (p.hat ? 0.75 : 0) + (nm === "emma" ? 0.6 : 0);
  if (!lab || (p.tagO ?? 1) <= 0.01) { r.bat.visible = false; aura.visible = false; return; }
  const t = tagTex(lab, p.tagMode ?? 0); if (mat.map !== t) { mat.map = t; mat.needsUpdate = true; } mat.opacity = p.tagO ?? 1; r.bat.visible = true;
  const bob = 0.05 * Math.sin(GF.f * 0.08 + r.root.id); r.bat.position.set(0, y + bob, 0); r.bat.scale.set(1.1 * ts, 0.55 * ts, 1);
  aura.visible = true; aura.position.set(0, y + bob, -0.05); aura.scale.set(1.9 * ts, 1.15 * ts, 1); (aura.material as THREE.SpriteMaterial).opacity = 0.45 * (p.tagO ?? 1) * (0.85 + 0.15 * Math.sin(GF.f * 0.2 + r.root.id)); };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const walkP = (f: number) => ({ ph: f * 0.3, A: 0.45, arm: 0.6, bob: 0.05 });
const npc = (i: number) => "n" + (i % NPCN);
// crowd on a grid: returns positions so shots can aim at it
const crowd = (c: Ctx, ids: string[], cx: number, cz: number, cols: number, dx: number, dz: number, ry: number, opt: (n: string, k: number) => Partial<PX> = () => ({})) => {
  ids.forEach((n, k) => { const col = k % cols, row = Math.floor(k / cols), jx = (random(`cx${n}`) - 0.5) * 0.6, jz = (random(`cz${n}`) - 0.5) * 0.5;
    show(c.R[n], { x: cx + (col - (cols - 1) / 2) * dx + jx + (row % 2) * dx * 0.5, z: cz + row * dz + jz, ry: ry + (random(`cr${n}`) - 0.5) * 0.4, expr: "happy", ...opt(n, k) }); }); };
const NPCS = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => npc(a + k));

// ---------------------------------------------------------------- staging
const stage = (c: Ctx): { cam: Cam; env: Env } => {
  const { R, X, f } = c; const sh = shotAt(f), { k, t, u, s, e } = sh; let env: Env = DAY; let cam: Cam = C(0, 2, 6, 0, 2, 0);
  const noah = R.noah; const scr = (txt: string, bg: string, fg: string, fs = 86) => { X.screen.map = signTex(txt, bg, fg, 512, 230, fs); };
  X.laser.color.set("#FF3B3B"); X.laser.opacity = 0.32 + 0.08 * Math.sin(f * 0.5); scr("GRAND\nOPENING!", "#0B1020", "#FFD166"); X.camRig.visible = false; X.camRig.position.set(0, 0, 0);
  const gateFlash = (a: number, col: string) => { if (f >= a && f < a + 10) { X.laser.color.set(col); X.laser.opacity = 0.9 - 0.06 * (f - a); } };
  const late = f >= W(174); // evening from the supermarket on
  if (k === "OPEN") { env = DAY; crowd(c, NPCS(0, 18), 8, -2.2, 6, 1.6, 1.5, 0.0, (n) => ({ ...walkP(f + random(n) * 40), A: 0.0 })); show(noah, { x: 8.2, z: 2.8, ry: 0.0, expr: "worried" });
    cam = CL(C(-10, 8, 2.5, 8, 2.4, 0), C(-1, 4.4, 2.2, 8.2, 2.7, 1.0), ease(u)); cam.fov = 50; }
  else if (k === "NOAH") { show(noah, { x: 8.2, z: 2.8, ry: 0.0, expr: "worried", nod: -0.1 }); crowd(c, NPCS(0, 18), 8, -2.2, 6, 1.6, 1.5, 0.0);
    cam = CL(C(8.25, 2.7, 6.5, 8.2, 2.65, 2.8), C(8.25, 2.7, 6.0, 8.2, 2.65, 2.8), ease(u)); }
  else if (k === "MORN" || k === "GLOW") { env = MORN; const pop = (n: string, i: number) => sm(s + 8 + i * 3, s + 14 + i * 3, f);
    if (k === "MORN") { crowd(c, NPCS(0, 6), -4, -3.4, 3, 1.5, 1.6, 0.0, (n, i) => ({ expr: pop(n, i) > 0.5 ? "shocked" : "tired", tagS: pop(n, i), tagO: pop(n, i), nod: -0.25 * pop(n, i) }));
      NPCS(0, 6).forEach((n, i) => { if (f >= s + 8 + i * 3 && f < s + 14 + i * 3) { const p = R[n].root.position; emit(c, V3(p.x, 3.12, p.z), "#FFE08A", 1.8, 0.8); } });
      cam = CL(C(-4, 2.8, 4.0, -4, 2.5, -2.6), C(-4, 2.9, 3.4, -4, 2.6, -2.6), ease(u)); cam.fov = 55; }
    else { show(R.n4, { x: -2, z: 0, ry: 0.15, expr: "shocked", nod: -0.35 }); cam = CL(C(-1.8, 2.75, 3.4, -2, 2.75, 0), C(-1.85, 2.75, 3.0, -2, 2.75, 0), ease(u)); } }
  else if (k === "PETERS") { show(R.peters, { x: 14, z: 4.6, ry: -0.2, expr: f > W(36) ? "worried" : "shocked", bag: true, prop: "letters", shR: [-0.8, 0.15] });
    if (f > W(36)) for (let i = 0; i < 6; i++) { const q = ((f * 0.04 + i / 6) % 1); emit(c, V3(14 - 0.15 + (i % 2) * 0.3 - 0.1, 2.35 - q * 0.6, 4.95), "#6FC8FF", 0.13, 0.9 * (1 - q)); }
    cam = CL(C(13.3, 2.65, 8.3, 14, 2.65, 4.6), C(13.4, 2.65, 7.8, 14, 2.65, 4.6), ease(u)); }
  else if (k === "LEE") { env = IN; const ht = f >= W(49); show(R.lee, { x: BAK, z: -1.6, ry: 0, expr: ht ? "grin" : "happy", hat: ht, shR: [-0.5, 0.2] });
    if (ht && f < W(49) + 8) emit(c, V3(BAK, 3.4, -1.4), "#FFD166", 3, 0.7);
    cam = CL(C(BAK + 0.4, 2.9, 2.9, BAK, 2.95, -1.6), C(BAK + 0.3, 2.9, 2.5, BAK, 2.95, -1.6), ease(u)); }
  else if (k === "MAYOR") { show(R.mayor, { x: -20, z: -1, ry: 0.2, expr: "grin", shades: true, shR: [-0.3, 0.3], shL: [-0.3, -0.3] }); crowd(c, ["n5", "n9", "n13"], -20, -3.2, 3, 1.6, 1, 0.2);
    cam = CL(C(-20.6, 2.65, 3.0, -20, 2.65, -1), C(-20.5, 2.65, 2.6, -20, 2.65, -1), ease(u)); cam.fov = 40; }
  else if (k === "JAKE") { show(R.jake, { x: 4, z: -1, ry: -0.15, expr: "grin", shR: [-2.6, 0.3] }); cam = CL(C(4.5, 2.65, 2.8, 4, 2.65, -1), C(4.45, 2.65, 2.4, 4, 2.65, -1), ease(u)); }
  else if (k === "EMMA" || k === "EMMA0" || k === "EMMA2") { env = k === "EMMA2" ? { ...IN, sun: 0.5, hemi: 0.6, exp: 0.95 } : IN;
    const pop = k === "EMMA" ? sm(W(84), W(86), f) : 1; show(R.emma, { x: HOS, y: 0.6, z: -1.2, ry: 0, sit: true, sc: 0.42, expr: k === "EMMA2" ? "grin" : "happy", tagS: pop, tagO: pop, shR: [-1.2, 0.3], shL: [-1.2, -0.3] });
    show(R.nurse, { x: HOS - 1.5, z: -2.1, ry: 0.35, expr: k === "EMMA" ? "happy" : "shocked", shR: [-0.6, 0.2] }); show(R.doc, { x: HOS + 1.5, z: -2.1, ry: -0.35, expr: k === "EMMA" ? "happy" : "shocked", tag: "$80,000" });
    if (k === "EMMA") cam = CL(C(HOS + 0.2, 2.4, 5.6, HOS, 2.0, -1.4), C(HOS + 0.1, 2.3, 4.6, HOS, 2.0, -1.4), ease(u));
    else if (k === "EMMA0") cam = CL(C(HOS + 0.05, 1.6, 1.6, HOS, 1.55, -1.2), C(HOS + 0.05, 1.6, 1.3, HOS, 1.55, -1.2), ease(u));
    else cam = CL(C(HOS + 0.3, 1.5, 1.4, HOS, 1.5, -1.2), C(HOS + 0.25, 1.5, 1.1, HOS, 1.5, -1.2), ease(u)); }
  else if (k === "SOON" || k === "ICE") { crowd(c, NPCS(0, 14), 22, 1.2, 7, 1.5, 1.6, Math.PI, (n) => RICH.has(n) ? { expr: "grin", prop: "cone", shR: [-1.3, 0.1] } : { expr: "grumpy" });
    cam = k === "SOON" ? CL(C(8, 7, 2.5, 22, 2.0, 0.5), C(11, 5.5, 2.2, 22, 2.2, 0.5), ease(u)) : CL(C(17.0, 2.6, -1.2, 21.5, 2.4, 2.0), C(17.6, 2.6, -1.0, 22.5, 2.4, 2.0), ease(u)); cam.fov = 50; }
  else if (k === "BUS") { const bx = -12 + lerp(-1.2, 1.2, u); X.bus.position.x = bx;
    ["n3", "n6", "n12", "n19", "n16", "n0"].forEach((n, i) => show(R[n], { x: bx - 4.7 + i * 0.95, y: 0.32, z: 1.9, ry: 0, sit: true, expr: "grumpy", shL: [-1.2, -0.1], shR: [-1.2, 0.1] }));
    cam = C(bx - 1.0, 2.4, 9.8, bx - 1.4, 2.5, 1.6, 52); }
  else if (k === "ME") { show(noah, { x: SCH, z: 2, ry: 0, expr: "tired", nod: -0.15 }); cam = CL(C(SCH + 0.05, 2.65, 5.6, SCH, 2.65, 2), C(SCH + 0.05, 2.65, 5.2, SCH, 2.65, 2), ease(u)); env = IN; }
  else if (k === "SCHOOL") { env = IN; show(noah, { x: SCH - 0.9, z: 0.5, ry: Math.PI - 0.5, expr: "worried" });
    [["n2", -1.6, -3], ["n7", 1.5, -2.6], ["n10", -0.4, -4.2], ["n14", 0.9, -4.6], ["n17", -1.9, -5.4]].forEach(([n, dx, z]) => show(R[n as string], { x: SCH + (dx as number), z: z as number, ry: 0, expr: "grin", shR: [-1.5 + 0.15 * Math.sin(f * 0.5 + (dx as number)), 0.1] }));
    cam = CL(C(SCH + 1.9, 2.7, 4.4, SCH - 0.4, 2.3, -3.6), C(SCH + 1.8, 2.7, 3.9, SCH - 0.4, 2.3, -3.6), ease(u)); cam.fov = 48; }
  else if (k === "TRY") { env = IN; show(noah, { x: SCH, z: 2, ry: 0, expr: "grin", ...HOLDA }); hold(c, noah, "report", 1.75, 0.6); cam = CL(C(SCH + 0.3, 2.4, 5.8, SCH, 2.35, 2), C(SCH + 0.25, 2.4, 5.3, SCH, 2.35, 2), ease(u)); }
  else if (k === "CAT") { show(noah, { x: -30.5, z: -6.0, ry: 0.3, expr: "grin", ...HOLDA }); hold(c, noah, "cat", 1.55, 0.55); show(R.n8, { x: -28.6, z: -5.6, ry: -0.6, expr: "happy", shL: [-0.5, -0.4] });
    cam = CL(C(-29.4, 2.5, -1.2, -30.0, 2.4, -6.4), C(-29.5, 2.5, -1.7, -30.0, 2.4, -6.4), ease(u)); cam.fov = 46; }
  else if (k === "TV") { X.camRig.visible = true; X.camRig.position.set(36.2, 0, 3.2); X.camRig.rotation.y = Math.PI; show(R.crew, { x: 36.8, z: 3.9, ry: Math.PI, expr: "happy" });
    show(R.mayor, { x: 35.3, z: -0.6, ry: 0.55, expr: "grin", shR: [-1.15, 0.25] }); show(noah, { x: 36.8, z: -0.4, ry: -0.6, expr: "grin", shL: [-1.15, -0.25], shR: [-0.2, 0.3] });
    cam = CL(C(36.0, 2.5, 4.9, 36.05, 2.6, -0.5), C(36.05, 2.5, 4.4, 36.05, 2.6, -0.5), ease(u)); cam.fov = 44; }
  else if (k === "WATCH") { X.tv.map = signTex("● LIVE\n$0", "#0B1020", "#FF3B3B", 512, 290, 84); crowd(c, NPCS(0, 18), MX + 1, 0.5, 6, 1.6, 1.5, 0.0, () => ({ expr: "shocked", nod: -0.3 }));
    cam = CL(C(MX + 1, 4.4, -9, MX + 1, 6.0, 9.5), C(MX + 1, 4.0, -7.5, MX + 1, 6.4, 9.5), ease(u)); cam.fov = 52; }
  else if (k === "MARKER" || k === "MELT") { const mode = k === "MARKER" ? (f > s + 14 ? 1 : 0) : f < s + 10 ? 1 : 2;
    show(noah, { x: 8, z: 2, ry: 0, expr: k === "MELT" ? "grumpy" : "grin", tagMode: mode, prop: k === "MARKER" ? "marker" : undefined, shR: k === "MARKER" ? [-2.9, 0.35] : undefined, nod: -0.25 });
    if (k === "MELT") for (let i = 0; i < 5; i++) { const q = (f * 0.03 + i / 5) % 1; emit(c, V3(7.85 + (i % 3) * 0.12, 3.0 - q * 0.8, 2.1), "#222222", 0.08, 0.0); }
    cam = CL(C(8.05, 2.95, 4.8, 8, 2.95, 2), C(8.05, 2.95, 4.4, 8, 2.95, 2), ease(u)); }
  else if (["MART", "GATE", "SCREEN", "RPETERS", "RMAYOR", "FREEZE", "PAID", "BUYING", "TURNED", "ONLY", "LUCKY", "WALK", "BEEP", "OWNER", "BOW", "BP", "BL", "BM", "BJ", "CARD", "NAME", "ZERO", "FINAL"].includes(k)) {
    env = DUSK; const ids = NPCS(0, 20); const freeze = f >= W(222);
    // crowd in front of the store, facing the gate (−z); later they turn to Noah, then bow toward him at the gate
    const turned = f >= W(261), bow = f >= W(311), turnA = turned ? ease(sm(W(261), W(264), f)) : 0;
    const noahAtGate = f >= W(285); const nz = noahAtGate ? lerp(6.0, -7.0, ease(sm(W(285), W(290), f))) : 6.0;
    const crowdOpt = (n: string): Partial<PX> => ({ ry: bow ? 0 + Math.PI : lerp(Math.PI, 0, turnA), expr: freeze ? (bow ? "creepy" : "shocked") : "happy", lean: bow ? 0.35 * ease(sm(W(311), W(313), f)) : 0, nod: bow ? 0.22 : 0 });
    const walking = k === "GATE" ? true : false;
    if (k === "MART") { crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI, (n) => ({ ...walkP(f + random(n) * 30), A: 0.25 })); cam = CL(C(MX - 16, 7, 2.5, MX, 3.5, -8), C(MX - 10, 4.8, 1.8, MX, 3.8, -8), ease(u)); cam.fov = 52; }
    else if (walking) { ["peters", "n1", "n4", "n9"].forEach((n, i) => { const z = lerp(-4.5, -10.5, ((t * 0.012 + i * 0.27) % 1)); show(R[n], { x: MX + (i % 2 ? 0.6 : -0.6), z, ry: Math.PI, ...walkP(f + i * 9) }); });
      crowd(c, NPCS(10, 20), MX, -2.4, 5, 1.6, 1.6, Math.PI); cam = C(MX + 5.5, 2.6, -2.5, MX, 2.6, -8.5, 50); }
    else if (k === "SCREEN") { scr("PRICE\nCHECK", "#0B1020", "#FFD166", 96); gateFlash(W(191), "#FFFFFF"); crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI);
      cam = CL(C(MX + 0.3, 7.2, -2.8, MX, 6.2, -11.6), C(MX + 0.3, 7.0, -3.6, MX, 6.3, -11.6), ease(u)); cam.fov = 60; }
    else if (k === "RPETERS" || k === "RMAYOR") { const who = k === "RPETERS" ? "peters" : "mayor"; gateFlash(s + 2, "#FFFFFF");
      const off = k === "RMAYOR" ? sm(W(219), W(221), f) : 0; show(R[who], { x: MX, z: -7.6, ry: 0, expr: k === "RMAYOR" ? (off > 0.5 ? "shocked" : "grin") : "worried", shades: k === "RMAYOR" && off < 0.5, shL: k === "RMAYOR" ? [-2.2 * Math.sin(Math.PI * off), -0.3] : undefined, bag: who === "peters" });
      scr(k === "RPETERS" ? "BOUGHT: $12\nPAID IN FULL" : "PAYMENT DUE:\nTONIGHT", "#0B1020", k === "RPETERS" ? "#7CFF6B" : "#FF3B3B", 70);
      cam = CL(C(MX + 0.1, 2.65, -3.9, MX, 2.65, -7.6), C(MX + 0.1, 2.65, -4.3, MX, 2.65, -7.6), ease(u)); }
    else if (k === "FREEZE") { crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI, () => ({ expr: "shocked" }));
      cam = CL(C(MX - 5, 2.75, -6.2, MX - 3.5, 2.6, -2.6), C(MX + 3, 2.75, -6.2, MX + 3.5, 2.6, -2.6), u); cam.fov = 46; }
    else if (k === "PAID") { crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI, () => ({ expr: "shocked" })); cam = CL(C(MX, 16, 6, MX, 2, -3), C(MX, 13, 4, MX, 2, -3), ease(u)); cam.fov = 50; }
    else if (k === "BUYING") { crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI, () => ({ expr: "worried" })); cam = CL(C(MX - 5, 2.9, -7.0, MX - 4, 2.7, 0), C(MX + 5, 2.9, -7.0, MX + 4, 2.7, 0), u); cam.fov = 46; }
    else { crowd(c, ids, MX, -2.6, 7, 1.6, 1.7, Math.PI, crowdOpt);
      const nPose: PX = { x: MX, z: nz, ry: Math.PI, expr: k === "LUCKY" ? "grin" : k === "ZERO" || k === "FINAL" ? "creepy" : "worried", ...(k === "WALK" ? walkP(f) : {}) };
      if (k === "OWNER" || k === "BOW" || k === "BP" || k === "BL" || k === "BM" || k === "BJ" || k === "CARD" || k === "NAME" || k === "ZERO" || k === "FINAL") { nPose.ry = 0; nPose.z = -7.0; }
      if (k === "CARD" || k === "NAME") { Object.assign(nPose, HOLDA); nPose.expr = "shocked"; }
      show(noah, nPose); const cp = k === "CARD" || k === "NAME" ? hold(c, noah, "card", 1.85, 0.62) : V3(0, 0, 0);
      if (k === "BEEP") gateFlash(W(290), "#3BFF6B"); if (f >= W(290)) { X.laser.color.set("#3BFF6B"); scr("WELCOME BACK,\nOWNER", "#04160A", "#3BFF6B", 72); }
      // named townsfolk in the front row for the bow cut-ins
      const fr: [string, number][] = [["peters", -2.4], ["lee", -0.8], ["mayor", 0.8], ["jake", 2.4]];
      fr.forEach(([n, dx]) => show(R[n], { x: MX + dx * 1.15, z: -3.6, ...crowdOpt(n), ...(n === "lee" && bow ? { lean: 0.08, nod: 0 } : {}), hat: n === "lee", bag: n === "peters", expr: bow ? "creepy" : freeze ? "shocked" : "happy" } as PX));
      if (k === "TURNED") cam = CL(C(MX + 1.6, 3.6, 9.4, MX, 2.4, -2), C(MX + 1.5, 3.5, 8.8, MX, 2.4, -2), ease(u));
      else if (k === "ONLY" || k === "LUCKY") cam = CL(C(MX + 0.05, 2.65, 2.4, MX, 2.65, 6.0), C(MX + 0.05, 2.65, 2.8, MX, 2.65, 6.0), ease(u));
      else if (k === "WALK") cam = C(MX + 0.6, 3.2, 10.0, MX, 2.6, -6, 48);
      else if (k === "BEEP") cam = C(MX + 0.6, 2.5, -10.8, MX, 2.6, -7.0, 52);
      else if (k === "OWNER") cam = CL(C(MX + 0.4, 1.5, -3.2, MX, 3.9, -9), C(MX + 0.35, 1.5, -3.6, MX, 4.0, -9), ease(u));
      else if (k === "BOW") cam = CL(C(MX + 0.3, 6.2, -6.0, MX, 1.4, 0.5), C(MX + 0.3, 6.6, -6.4, MX, 1.4, 0.5), ease(u));
      else if (["BP", "BL", "BM", "BJ"].includes(k)) { const dx = fr[["BP", "BL", "BM", "BJ"].indexOf(k)][1]; cam = C(MX + dx * 1.15 + 0.15, 2.1, -7.2, MX + dx * 1.15, k === "BL" ? 2.9 : 2.55, -3.6, 42); }
      else if (k === "CARD") cam = CL(C(cp.x + 0.2, cp.y + 0.35, cp.z + 2.2, cp.x, cp.y + 0.35, cp.z), C(cp.x + 0.15, cp.y + 0.35, cp.z + 2.0, cp.x, cp.y + 0.3, cp.z), ease(u));
      else if (k === "NAME") cam = CL(C(cp.x + 0.05, cp.y + 0.05, cp.z + 1.45, cp.x, cp.y, cp.z), C(cp.x + 0.03, cp.y + 0.03, cp.z + 1.25, cp.x, cp.y, cp.z), ease(u));
      else if (k === "ZERO") { cam = CL(C(MX + 0.05, 2.65, -4.5, MX, 2.65, -7.0), C(MX + 0.05, 2.65, -4.8, MX, 2.65, -7.0), ease(u)); cam.fov = 46; }
      else cam = CL(C(MX + 0.2, 2.9, -2.0, MX, 2.8, -7.0), C(MX + 1.5, 8.5, 9, MX, 3.0, -6), ease(u)); }
    if (["CARD", "NAME", "ZERO", "FINAL"].includes(k)) { X.laser.color.set("#3BFF6B"); X.laser.opacity = 0.25; }
    void late; void e; }
  return { cam, env };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number; onEnv: (e: Env) => void }> = ({ f, onEnv }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => (side < 0 && x > 44 && x < 80) || (side > 0 && x > 50 && x < 72));
    world.updateMatrixWorld(true); const hide: THREE.Object3D[] = []; world.traverse((o) => { const p = o.position; if ((o as THREE.Mesh).isMesh && o.parent === world && p.x > 44 && p.x < 78 && Math.abs(p.z) > 4.9 && Math.abs(p.z) < 5.6) hide.push(o); }); hide.forEach((o) => (o.visible = false));
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; addProps(R[n], n); });
    const root = new THREE.Group(); root.add(world, X.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 140; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, light, rim, hemi };
  }, []);
  const { root, X, R, light, rim, hemi } = built;
  Object.values(R).forEach((r) => (r.root.visible = false)); X.fx.forEach((s) => (s.visible = false)); Object.values(X.hold).forEach((g) => (g.visible = false)); X.bus.position.x = -12;
  const ctx: Ctx = { R, X, f, fxi: { i: 0 } };
  const { cam, env } = stage(ctx); onEnv(env);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 500; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = env === DUSK ? 1.4 : 1.0; rim.color.set(env === DUSK ? "#FFB37A" : "#FFE9C8"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["price", "zero", "gold", "glowing", "forever", "twelve", "dollars", "thousand", "million", "hundred", "ninety", "mayor", "emma", "free", "sample", "ice", "cream", "bus", "scanner", "receipt", "supermarket", "beep", "owner", "card", "name", "golden", "number", "bowed", "lucky", "hat", "sunglasses", "marker", "tv", "jake", "peters", "lee", "noah", "a's", "cat"]);
const REDW = new Set(["paid", "buying", "bought", "tonight", "due", "never", "somebody", "silent", "melted", "cried", "understood", "wanted", "who's", "nobody"]);
const capTop = (k: string) => ["BP", "BL", "BM", "BJ", "TRY"].includes(k) ? 1700 : ["NOAH", "ME", "GLOW", "PETERS", "LEE", "JAKE", "MARKER", "MELT", "ONLY", "LUCKY", "ZERO", "RPETERS", "RMAYOR", "BP", "BL", "BM", "BJ", "EMMA0", "EMMA2"].includes(k) ? 1500 : 1240;
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : PRICE_T, cutN = [...CUTS, PRICE_T].find((c) => c > s) ?? PRICE_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Pill: React.FC<{ txt: string; o: number; top?: number; bg?: string; fs?: number; col?: string }> = ({ txt, o, top = 300, bg = "rgba(10,12,20,0.8)", fs = 62, col = "#fff" }) => o <= 0.01 ? null : <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", opacity: o, transform: `scale(${lerp(0.85, 1, Math.min(1, o))})` }}>
  <span style={{ fontFamily: CAPF, fontSize: fs, color: col, background: bg, padding: "10px 32px", borderRadius: 30, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", lineHeight: 1.4, whiteSpace: "pre-line" }}>{txt}</span></div>;
const Receipt: React.FC<{ f: number; a: number; b: number; lines: [string, string?][] }> = ({ f, a, b, lines }) => { if (f < a || f >= b) return null; const o = sm(a, a + 6, f) * (1 - sm(b - 4, b, f)), y = lerp(80, 0, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 520 + y, left: 230, width: 620, opacity: o, transform: "rotate(-2deg)" }}>
    <div style={{ background: "#FBFAF5", padding: "34px 40px 30px", fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 40, color: "#1B1B22", boxShadow: "0 14px 30px rgba(0,0,0,0.45)", clipPath: "polygon(0 0,100% 0,100% 96%,95% 100%,90% 96%,85% 100%,80% 96%,75% 100%,70% 96%,65% 100%,60% 96%,55% 100%,50% 96%,45% 100%,40% 96%,35% 100%,30% 96%,25% 100%,20% 96%,15% 100%,10% 96%,5% 100%,0 96%)" }}>
      <div style={{ textAlign: "center", fontSize: 46 }}>MEGA MART</div><div style={{ borderTop: "4px dashed #1B1B22", margin: "14px 0" }} />
      {lines.map(([l, c], i) => <div key={i} style={{ color: c ?? "#1B1B22", lineHeight: 1.35, opacity: sm(a + 6 + i * 5, a + 9 + i * 5, f) }}>{l}</div>)}</div></div>; };
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const Bubble: React.FC<{ f: number; a: number; b: number; txt: string; x?: number; top?: number }> = ({ f, a, b, txt, x = 540, top = 640 }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: x - 330, width: 660, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-block", position: "relative", fontFamily: CAPF, fontSize: 58, color: "#14141C", background: "#FFFFFF", border: "6px solid #14141C", padding: "14px 34px", borderRadius: 46, boxShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>{txt}
      <div style={{ position: "absolute", left: "50%", bottom: -30, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "30px solid #14141C", transform: "translateX(-50%)" }} /></div></div>; };
export const PriceTag: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const onEnv = React.useCallback((_e: Env) => {}, []);
  const dusk = f >= W(174) - 3 && k !== "EMMA2";
  const cut = CUTS.some((c) => f >= c && f < c + 2) ;
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const pills: [string, number, number, string?, number?, string?][] = [["● LIVE", W(150), W(153), "#C81E2E", 56], ["WELCOME BACK, OWNER", W(298), W(301), "#0E5A26", 64, "#B6FFC9"]];
  const endO = sm(END0, END0 + 30, f);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: dusk ? DUSK.filt : DAY.filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 500 }} gl={{ antialias: true }}><EpScene f={f} onEnv={onEnv} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${dusk ? 42 : 52}%, rgba(8,4,16,${dusk ? 0.55 : 0.22}) 100%)` }} />
    {pills.map(([txt, a, b, bg, fs, col]) => <Pill key={txt} txt={txt} bg={bg} fs={fs} col={col} o={sm(a, a + 4, f) * (1 - sm(b - 4, b, f))} top={600} />)}
    {([["OVERNIGHT", W(21), W(27)], ["NEW RECORD", W(86), W(90)], ["HIGH = FREE", W(98), W(104)], ["LOW = BACK", W(104), W(112)], ["4 × A+", W(133), W(137)], ["1 CAT SAVED", W(138), W(145)], ["$10?", W(160), W(170)], ["STILL $0", W(171), W(174), true],
      ["GRAND OPENING", W(176), W(188)], ["RECEIPT", W(202), W(206) - 3], ["NOT FOR SALE", W(268), W(278)], ["EVERYONE", W(301), W(313)], ["OWNER", W(341), W(345)]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    <Bubble f={f} a={W(73)} b={W(76) + 10} txt="A solid number." x={700} top={860} /><Bubble f={f} a={W(127)} b={W(129)} txt="FREE SAMPLE!" x={560} top={560} /><Bubble f={f} a={W(191)} b={W(192) + 4} txt="BEEP!" top={520} /><Bubble f={f} a={W(290)} b={W(291)} txt="BEEP!" top={520} />
    <Receipt f={f} a={W(206) - 2} b={W(215) - 3} lines={[["MR. PETERS"], ["BOUGHT FOR   $12.00"], ["STATUS: PAID IN FULL", "#1E7F3A"]]} />
    <Receipt f={f} a={W(215) - 2} b={W(222) - 3} lines={[["THE MAYOR"], ["$4,000,000.00"], ["PAYMENT DUE: TONIGHT", "#D11A2A"]]} />
    {flash(W(191), "#FFFFFF", 6, 0.35)}{flash(W(290), "#3BFF6B", 10, 0.45)}{flash(W(222), "#000000", 6, 0.5)}{flash(W(333), "#FFE08A", 8, 0.45)}
    {ok ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const PriceTagCover: React.FC = () => <PriceTag still={W(12)} />;
