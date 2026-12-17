import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, useFredoka, GU, ease, rb, part, LOOK, tree } from "./Town";
import type { Look, Rig, Pose, Expr } from "./Town";
import { MW } from "./MBWords";

// "In this town, we live on the back of a sleeping monster." — own blocky world, own characters, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const MB_T = END0 + 36;
const RX0 = 400; // classroom
const MX = 3000, MS = 0.1; // miniature (whole monster) world
const SHOTS: [string, number][] = [["OPEN", 0], ["RULE", 12], ["NEVER", 16], ["MORN", 20], ["DID", 23], ["EXPL", 25], ["SNORE", 28], ["UPDOWN", 31], ["UPDOWN2", 38],
  ["BAKER", 41], ["BREAD", 47], ["SCRATCH", 52], ["QUAKE", 55], ["UPSIDE", 61], ["GRANUP", 68], ["QUIET", 73], ["TRUCK", 77], ["TRUCKFAST", 83], ["SIGN", 89], ["MAIL", 94], ["PE", 99],
  ["LAKE", 104], ["NOSWIM", 112], ["SHRUG", 116], ["MAX", 123], ["PROB", 125], ["YAWN1", 130], ["CONT", 135], ["CLASS", 140], ["CLASSY", 145], ["TEACHY", 149], ["ASLEEP", 153],
  ["HOME42", 156], ["BORING", 162], ["NEWKID", 166], ["RULES", 172], ["RUN", 177], ["YELL", 186], ["SPLASH", 189], ["NOTLAKE", 190], ["EAR", 195],
  ["CRACK", 200], ["TILT", 203], ["CARS", 206], ["BELL", 213], ["FLIP", 219], ["FURIOUS", 227], ["STOOD", 230], ["EDGE", 235], ["BED", 243], ["ROOM", 245], ["CAGE", 247], ["POCKET", 252], ["CLOUDS", 259],
  ["WALK", 266], ["OCEAN", 270], ["UNDER", 274], ["MAYOR", 281], ["WHISPER", 288], ["CLIMB", 294], ["STAIRS", 296], ["T40", 304], ["ROPE", 306], ["T20", 315], ["HEAD", 317], ["CRAWL", 321], ["T10", 328],
  ["NOPLAN", 330], ["GOOD", 335], ["YAWNED", 344], ["BIGYAWN", 346], ["STOP", 351], ["HEAVY", 354], ["YAWNBACK", 358], ["SHOOK", 363], ["LAY", 367], ["FOOT", 371],
  ["HERO", 376], ["MEDAL", 380], ["KIDWH", 387], ["GRANHOUSE", 399], ["NEXTEAR", 407], ["NIGHT", 412], ["WAITS", 419], ["FIRST", 421]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH: [string, number][] = [...SHOTS.map(([k, i]) => [k, i === 0 ? 0 : W(i) - 3] as [string, number]), ["END", LAST[2] + 4]];
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : MB_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };
const IS = (k: string, ...a: string[]) => a.includes(k);
const T0 = (k: string) => SH.find((x) => x[0] === k)![1];

// ---------------------------------------------------------------- textures
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const SIGN: Record<string, THREE.Texture> = {};
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => SIGN[t + bg + fg + w + h + fs] ?? (SIGN[t + bg + fg + w + h + fs] = tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  t.split("\n").forEach((l, i, a) => g.fillText(l, w / 2, h / 2 + 4 + (i - (a.length - 1) / 2) * fs * 1.1)); }));
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
// monster hide: green-gray scales
const HIDE = (() => { const t = tex(512, 512, (g) => { g.fillStyle = "#5E7A5A"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) { const o = (y / 32) % 2 ? 16 : 0, v = random(`hd${x}${y}`); g.fillStyle = v > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)"; g.beginPath(); g.arc(x + o, y + 16, 15, 0, Math.PI); g.fill();
    g.strokeStyle = "rgba(20,35,25,0.35)"; g.lineWidth = 3; g.beginPath(); g.arc(x + o, y + 16, 15, 0, Math.PI); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t; })();
const hideM = (rep = 8) => { const t = HIDE.clone(); t.needsUpdate = true; t.repeat.set(rep, rep); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
const txtT: Record<string, THREE.Texture> = {};
const txtTex = (t: string, col: string) => txtT[t + col] ?? (txtT[t + col] = tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.font = `700 190px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 18; g.strokeStyle = "#1B2030"; g.strokeText(t, 128, 136); g.fillStyle = col; g.fillText(t, 128, 136); }));
const crackT = tex(256, 64, (g) => { g.clearRect(0, 0, 256, 64); g.strokeStyle = "#1A1410"; g.lineWidth = 9; g.lineJoin = "round"; g.beginPath(); g.moveTo(0, 32); for (let x = 16; x <= 256; x += 16) g.lineTo(x, 32 + (random(`ck${x}`) - 0.5) * 40); g.stroke(); });

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  max: LOOK.me,
  gran: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#F472B6", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  baker: { skin: "#E2B48F", hair: "#6B3E26", shirt: "#FFFFFF", pants: "#3A3A55", style: "short", pat: "plain", cap: "#F4F4F4", iris: "#4A3020" },
  mail: { skin: "#EFC29C", hair: "#A0A0A0", shirt: "#5B8DEF", pants: "#2E4A7A", style: "short", pat: "plain", cap: "#2E4A7A", iris: "#4A3020" },
  teach: { skin: "#EFC29C", hair: "#6B3E26", shirt: "#4FA3A5", pants: "#2D3142", style: "bob", long: true, glasses: true, pat: "plain" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short" },
  kid: { skin: "#F6D2B5", hair: "#E0B341", shirt: "#FB923C", pants: "#475569", shoe: "#FFFFFF", style: "spiky", pat: "stripe", cap: "#2E7BFF", iris: "#3A7A3A" },
  fire: { skin: "#C68F65", hair: "#1E1410", shirt: "#C81E2E", pants: "#2D3142", style: "short", pat: "plain", cap: "#FFD166", iris: "#4A3020" },
};
const SK = ["#F2C9A0", "#E2B48F", "#C68F65", "#8D5A3B", "#F6D2B5", "#EFC29C"], HA = ["#2B1B12", "#6B3E26", "#E0B341", "#1E1410", "#A0522D", "#D9D9D9", "#3B2A20"];
const SHI = ["#34D399", "#A78BFA", "#F87171", "#60A5FA", "#FBBF24", "#F472B6", "#4FA3A5", "#E58FB0", "#7DD3FC", "#FB923C"], PA = ["#2D3142", "#475569", "#3A3A55", "#4A6FA5", "#6C5B7B"];
const STY: Look["style"][] = ["short", "messy", "bob", "long", "spiky"], PAT: Look["pat"][] = ["plain", "plaid", "stripe", "hoodie", "plain"];
const NPCN = 20;
for (let i = 0; i < NPCN; i++) { const r = (k: string) => random(`mbnpc${i}${k}`), st = STY[Math.floor(r("s") * STY.length)];
  LK["n" + i] = { skin: SK[Math.floor(r("k") * SK.length)], hair: HA[Math.floor(r("h") * HA.length)], shirt: SHI[i % SHI.length], pants: PA[Math.floor(r("p") * PA.length)], style: st, long: st === "long" || st === "bob", pat: PAT[Math.floor(r("t") * PAT.length)], glasses: r("g") > 0.8 }; }

// ---------------------------------------------------------------- town layout (town units, origin = middle of the monster's back)
const LAKE = V3(58, 0, 22), LAKE_R = 8; // the "lake" = the monster's ear
const EYE = V3(72, 0, 12); // big eye in the ground of the head
const GRANP = V3(40, 0, 13); // grandma's house (south row end, near the ear)
const MAXH = V3(-62, 0, 36); // Max's house near the south edge (z = 45)
const BAK = V3(-14, 0, 6.6); // bakery stall
const CH = V3(10, 0, -18); // church
const SCH = V3(22, 0, 22); // school yard
const SPX = [-68, -52, -36, -20, -4, 12, 28, 44]; const SPZ = -30; // spine spikes (stepped pyramids = stairs)
const houseAt = (p: THREE.Object3D, x: number, z: number, ry: number, col: string, roof: string, w = 6.4, h = 4.4, d = 5.6) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, w, h, d, 0, h / 2, 0, col); const r = new THREE.Mesh(prism(w + 0.7, 1.9, d + 0.7), M(roof, 0.8)); r.position.set(0, h, 0); r.castShadow = true; g.add(r);
  box(g, 1.1, 2.0, 0.12, -w * 0.22, 1.0, d / 2 + 0.03, "#7A4A2C"); [w * 0.22].forEach((wx) => { box(g, 1.3, 1.1, 0.1, wx, 1.7, d / 2 + 0.03, "#FFFFFF", false); box(g, 1.1, 0.9, 0.12, wx, 1.7, d / 2 + 0.05, M("#9EDCFF", 0.25), false); });
  if (h > 4) box(g, 1.3, 1.1, 0.1, -w * 0.22, 3.4, d / 2 + 0.03, M("#9EDCFF", 0.25), false); return g; };
const HC = ["#F4A261", "#9AD1D4", "#E9C46A", "#CDB4DB", "#F7B2BD", "#B5E48C", "#FFD6A5", "#A0C4FF"], RC = ["#7A3B3B", "#3D5A80", "#6D4C41", "#2E7D4F", "#8E3B5E"];
const spike = (p: THREE.Object3D, x: number, z: number, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const a = M("#3F5446", 0.9), b = M("#56705C", 0.9);
  for (let i = 0; i < 6; i++) box(g, 10 - i * 1.6, 2.4, 10 - i * 1.6, 0, 1.2 + i * 2.4, 0, i % 2 ? a : b); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 4), M("#2E3D33", 0.8)); tip.rotation.y = Math.PI / 4; tip.position.set(0, 15.7, 0); tip.castShadow = true; g.add(tip); return g; };
// static town on the back (also cloned for the miniature)
const buildTown = (): THREE.Group => { const T = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(160, 40, 90), hideM(10)); back.position.set(0, -20.06, 0); back.receiveShadow = true; T.add(back);
  box(T, 116, 0.06, 84, -20, 0.0, 0, "#6CC25A", false); // grass on the body
  const head = plane(T, 40, 86, 60, 0.03, 0, hideM(6), 0, -Math.PI / 2); head.receiveShadow = true;
  box(T, 120, 0.05, 6, -20, 0.04, 0, "#4A4E57", false); for (let x = -78; x < 38; x += 4) box(T, 1.8, 0.05, 0.22, x, 0.07, 0, "#F6F1DE", false);
  [4.25, -4.25].forEach((z) => box(T, 120, 0.22, 2.5, -20, 0.11, z, "#D9D6CF", false));
  for (const side of [-1, 1]) for (let x = -70; x <= 36; x += 10) { const r = (k: string) => random(`mbh${side}${x}${k}`);
    if (side > 0 && (Math.abs(x - SCH.x) < 8 || x >= 36 || Math.abs(x - BAK.x) < 8 || x === 0)) continue; if (side < 0 && Math.abs(x - CH.x) < 7) continue;
    houseAt(T, x, side * 10.5, side > 0 ? Math.PI : 0, HC[Math.floor(r("c") * HC.length)], RC[Math.floor(r("r") * RC.length)], 6 + r("w") * 1.4, 3.8 + r("h") * 2.2);
    if (r("t") > 0.4) tree(T, x + 5, side * 6.8, `mbt${side}${x}`, 0.9 + r("ts") * 0.3); }
  // bakery building behind the stall
  houseAt(T, BAK.x, 11, Math.PI, "#FFE3B0", "#B23A48", 7.4, 4.6); plane(T, 4.2, 0.9, BAK.x, 3.4, 8.12, new THREE.MeshBasicMaterial({ map: signTex("BAKERY", "#B23A48", "#FFF2D6", 512, 110, 80) }), Math.PI);
  // church with bell tower
  const ch = new THREE.Group(); ch.position.copy(CH); T.add(ch); box(ch, 8, 7, 10, 0, 3.5, 0, "#EDE6DA"); const chr = new THREE.Mesh(prism(8.6, 3.4, 10.6), M("#B23A48", 0.8)); chr.position.set(0, 7, 0); chr.castShadow = true; ch.add(chr);
  box(ch, 3.4, 12, 3.4, 0, 6, 6.2, "#E4DCCD"); box(ch, 3.6, 0.4, 3.6, 0, 12.2, 6.2, "#B23A48"); [-1, 1].forEach((s) => { box(ch, 0.4, 2.6, 0.4, s * 1.5, 13.6, 7.7, "#E4DCCD"); box(ch, 0.4, 2.6, 0.4, s * 1.5, 13.6, 4.7, "#E4DCCD"); });
  const sp = new THREE.Mesh(new THREE.ConeGeometry(2.4, 5, 4), M("#B23A48", 0.8)); sp.rotation.y = Math.PI / 4; sp.position.set(0, 17.4, 6.2); sp.castShadow = true; ch.add(sp); box(ch, 1.6, 2.6, 0.12, 0, 1.3, 7.95, "#7A4A2C");
  // school yard
  box(T, 16, 0.05, 11, SCH.x, 0.06, SCH.z, "#E07A5F", false); [[-8, 0], [8, 0]].forEach(([dx]) => box(T, 0.15, 1.0, 11, SCH.x + dx, 0.5, SCH.z, "#FFFFFF")); box(T, 16, 1.0, 0.15, SCH.x, 0.5, SCH.z - 5.5, "#FFFFFF");
  houseAt(T, SCH.x, SCH.z + 9, Math.PI, "#F2E8CF", "#3D5A80", 15, 5.2, 6); plane(T, 6, 1.0, SCH.x, 4.0, SCH.z + 5.95, new THREE.MeshBasicMaterial({ map: signTex("SCHOOL", "#3D5A80", "#FFFFFF", 512, 90, 70) }), Math.PI);
  // rule sign on the sidewalk
  const rs = new THREE.Group(); rs.position.set(-4, 0, 4.9); T.add(rs); box(rs, 0.18, 2.4, 0.18, -1.1, 1.2, 0, "#3A3F4B"); box(rs, 0.18, 2.4, 0.18, 1.1, 1.2, 0, "#3A3F4B");
  plane(rs, 2.8, 1.5, 0, 2.6, 0.1, new THREE.MeshBasicMaterial({ map: signTex("RULE #1\nNEVER\nWAKE IT UP", "#FFE14D", "#1B1B1B", 512, 280, 74) }));
  // spine spikes
  SPX.forEach((x) => spike(T, x, SPZ)); [-36, -20, -4].forEach((x) => spike(T, x, 31, 0.8));
  // lake (ear) with shore + no-swimming sign
  const shore = new THREE.Mesh(new THREE.CylinderGeometry(LAKE_R + 1.4, LAKE_R + 1.6, 0.12, 40), M("#E9D8A6", 0.9)); shore.position.set(LAKE.x, 0.04, LAKE.z); shore.receiveShadow = true; T.add(shore);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(LAKE_R, LAKE_R, 0.14, 40), new THREE.MeshStandardMaterial({ color: "#3FA9E8", roughness: 0.12, metalness: 0.1, emissive: "#0A4A70", emissiveIntensity: 0.25 })); water.position.set(LAKE.x, 0.08, LAKE.z); T.add(water);
  const ns = new THREE.Group(); ns.position.set(LAKE.x - 6, 0, LAKE.z - 9); ns.rotation.y = 0.5; T.add(ns); box(ns, 0.16, 2.2, 0.16, 0, 1.1, 0, "#3A3F4B"); plane(ns, 2.2, 1.1, 0, 2.3, 0.1, new THREE.MeshBasicMaterial({ map: signTex("NO\nSWIMMING", "#FFFFFF", "#C81E2E", 512, 256, 96) }));
  // quiet signs
  [-40, 20].forEach((x) => { const q = new THREE.Group(); q.position.set(x, 0, -4.9); q.rotation.y = 0; T.add(q); box(q, 0.16, 2.6, 0.16, 0, 1.3, 0, "#3A3F4B"); plane(q, 1.6, 1.6, 0, 2.9, 0.1, new THREE.MeshBasicMaterial({ map: signTex("SHHH!", "#2E7D4F", "#FFFFFF", 256, 256, 80) })); });
  // lamps
  for (let x = -72; x <= 30; x += 16) box(T, 0.16, 3.8, 0.16, x, 1.9, -5.3, "#3A3F4B");
  T.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.receiveShadow = true; } });
  return T; };

// ---------------------------------------------------------------- the eye (in the ground of the head)
type EyeT = { g: THREE.Group; lid: THREE.Mesh; pupil: THREE.Group };
const makeEye = (): EyeT => { const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.9, 10, 32), M("#3F5446", 0.9)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; g.add(ring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 20), M("#F4F1E6", 0.35)); ball.position.y = -1.6; g.add(ball);
  const pupil = new THREE.Group(); pupil.position.y = -1.6; g.add(pupil); const ir = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.3, 28), new THREE.MeshStandardMaterial({ color: "#E0A81E", roughness: 0.4, emissive: "#8A5A00", emissiveIntensity: 0.6 })); ir.rotation.x = Math.PI / 2; ir.position.z = 4.85; pupil.add(ir);
  const pu = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.6, 0.32), new THREE.MeshBasicMaterial({ color: "#0E0E12" })); pu.position.z = 5.0; pupil.add(pu); const hl = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), new THREE.MeshBasicMaterial({ color: "#FFFFFF" })); hl.position.set(-0.8, 0.8, 5.2); pupil.add(hl);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(5.35, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), hideM(2)); lid.position.y = -1.6; lid.castShadow = true; g.add(lid);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.receiveShadow = true; }); return { g, lid, pupil }; };
// open: 0 closed .. 1 open ; look: yaw (around y) and pitch (up from horizontal)
const poseEye = (e: EyeT, open: number, yaw: number, pitch: number) => { e.g.rotation.set(0, yaw, 0); e.lid.rotation.set(-open * 1.75, 0, 0); e.pupil.rotation.set(-pitch, 0, 0); };

// ---------------------------------------------------------------- miniature: the whole monster with the town on its back
type MiniT = { root: THREE.Group; body: THREE.Group; legs: THREE.Group[]; jaw: THREE.Group; tail: THREE.Group; eyes: EyeT[]; zz: THREE.Sprite[] };
const buildMini = (town: THREE.Group): MiniT => { const root = new THREE.Group(); root.position.set(MX, 0, 0); root.scale.setScalar(MS);
  // ground + ocean (local units = town units)
  const land = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M("#7CC46A", 0.95)); land.rotation.x = -Math.PI / 2; land.position.set(-300, -40.2, 0); land.receiveShadow = true; root.add(land);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1400), new THREE.MeshStandardMaterial({ color: "#2F8FD8", roughness: 0.15, metalness: 0.1, emissive: "#0A3A60", emissiveIntensity: 0.25 })); sea.rotation.x = -Math.PI / 2; sea.position.set(810, -39.9, 0); sea.receiveShadow = true; root.add(sea);
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(24, 1400), M("#EBD9A6", 0.95)); beach.rotation.x = -Math.PI / 2; beach.position.set(200, -40.05, 0); beach.receiveShadow = true; root.add(beach);
  for (let k = 0; k < 40; k++) { const x = -600 + random(`mt${k}`) * 760, z = (random(`mz${k}`) - 0.5) * 900; if (Math.abs(z) < 80 && x > -200) continue; const t = new THREE.Group(); t.position.set(x, -40, z); t.scale.setScalar(5 + random(`ms${k}`) * 4); root.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 6), M("#3E9B45", 0.9)); c.position.y = 2.2; c.castShadow = true; t.add(c); box(t, 0.4, 1, 0.4, 0, 0.5, 0, "#7B5134"); }
  const body = new THREE.Group(); root.add(body); body.add(town);
  const legs: THREE.Group[] = []; [[52, 52], [52, -52], [-48, 52], [-48, -52]].forEach(([x, z]) => { const l = new THREE.Group(); l.position.set(x, -40, z); body.add(l); const m = new THREE.Mesh(new THREE.BoxGeometry(24, 1, 22), hideM(3)); m.position.y = -0.5; m.castShadow = true; l.add(m);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(28, 6, 26), M("#3F5446", 0.9)); foot.castShadow = true; l.add(foot); [-8, 0, 8].forEach((cz) => { const c = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 4), M("#EDE6D2", 0.5)); c.rotation.z = -Math.PI / 2; c.position.set(15, 0, cz); foot.add(c); }); legs.push(l); });
  // snout + jaw on the front of the head (x = 80)
  const belly = new THREE.Mesh(new THREE.BoxGeometry(150, 20, 104), hideM(4)); belly.position.set(-6, -29, 0); body.add(belly);
  part(body, rb(32, 20, 46, 6), hideM(3), 94, -11, 0); [-9, 9].forEach((z) => box(body, 2, 4, 5, 110.1, -6, z, "#1E2A22"));
  [-12, 12].forEach((z) => box(body, 16, 3, 9, 72, 1.2, z, "#3F5446")); // brows
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(30, 8, 40), M("#4A0E18", 0.8)); mouth.position.set(94, -22, 0); body.add(mouth);
  const jaw = new THREE.Group(); jaw.position.set(80, -24, 0); body.add(jaw); const jw = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 44), hideM(3)); jw.position.set(15, -5, 0); jw.castShadow = true; jaw.add(jw);
  for (let z = -16; z <= 16; z += 8) { const t = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 4), M("#F2EEDF", 0.5)); t.position.set(27, 2, z); jaw.add(t); const t2 = new THREE.Mesh(new THREE.ConeGeometry(2, 5, 4), M("#F2EEDF", 0.5)); t2.rotation.x = Math.PI; t2.position.set(107, -21.5, z + 4); body.add(t2); }
  const tail = new THREE.Group(); tail.position.set(-80, -22, 0); body.add(tail); [0, 1, 2, 3].forEach((i) => { const s = 1 - i * 0.2; const b = new THREE.Mesh(new THREE.BoxGeometry(26, 24 * s, 30 * s), hideM(3)); b.position.set(-12 - i * 24, -4 - i * 3, 0); b.castShadow = true; tail.add(b); });
  const eyes = [makeEye(), makeEye()]; [EYE, V3(EYE.x, 0, -EYE.z)].forEach((p, i) => { eyes[i].g.position.copy(p); eyes[i].g.scale.setScalar(1.3); body.add(eyes[i].g); });
  const zz = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: txtTex("Z", "#FFFFFF"), transparent: true, depthWrite: false, fog: false })); s.visible = false; root.add(s); return s; });
  body.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { root, body, legs, jaw, tail, eyes, zz }; };
// lie: 0 lying, 1 standing; walk: x offset; step: gait phase; yawn: jaw 0..1
const poseMini = (m: MiniT, o: { stand: number; x: number; step?: number; yawn?: number; open?: number; look?: [number, number]; scratch?: number; tilt?: number; reach?: number }) => {
  const legH = 32 * o.stand; m.body.position.set(o.x, legH + (o.step ? Math.abs(Math.sin(o.step)) * 2 * o.stand : 0), 0); m.body.rotation.set(0, 0, o.tilt ?? 0);
  m.legs.forEach((l, i) => { const s = o.step ? Math.sin(o.step + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) : 0; l.children[0].scale.y = Math.max(0.01, legH); l.children[0].position.y = -legH / 2; l.children[1].position.set(s * 8 * o.stand, -legH + 3 + Math.max(0, s) * 4 * o.stand, 0);
    if (o.reach && i === 0) l.children[1].position.x += o.reach; l.rotation.z = 0; if (o.scratch && i === 2) { l.rotation.z = 0; l.children[1].position.set(14 + Math.sin(o.scratch) * 6, -legH + 3 + 30 + Math.sin(o.scratch * 1.3) * 6, 4); } });
  m.jaw.rotation.z = -(o.yawn ?? 0) * 0.75; m.tail.rotation.y = 0.15 * Math.sin(GF.f * 0.05);
  m.eyes.forEach((e) => poseEye(e, o.open ?? 0, o.look ? o.look[0] : 0, o.look ? o.look[1] : 0.6)); };

// ---------------------------------------------------------------- props
const carG = (col: string) => { const g = new THREE.Group(); box(g, 3.6, 0.8, 1.7, 0, 0.7, 0, col); box(g, 1.9, 0.7, 1.5, -0.2, 1.45, 0, col); box(g, 1.5, 0.55, 1.52, -0.2, 1.45, 0, "#9EDCFF");
  [[1.15, 0.86], [-1.15, 0.86], [1.15, -0.86], [-1.15, -0.86]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 16), M("#222228")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.38, z); g.add(w); }); return g; };
const truckG = () => { const g = new THREE.Group(); box(g, 6.2, 2.2, 2.3, -0.6, 1.5, 0, "#D62828"); box(g, 2.0, 2.0, 2.3, 3.1, 1.4, 0, "#D62828"); box(g, 0.1, 0.9, 2.0, 4.12, 1.85, 0, "#9EDCFF");
  box(g, 5.6, 0.18, 0.5, -0.8, 2.75, 0.3, "#C9CED6"); for (let x = -3.4; x <= 1.8; x += 0.6) box(g, 0.08, 0.18, 0.6, x, 2.85, 0.3, "#C9CED6");
  [1, -1].forEach((s) => plane(g, 3.6, 1.2, -0.8, 1.6, s * 1.17, new THREE.MeshBasicMaterial({ map: signTex("FIRE", "#FFFFFF", "#D62828", 512, 170, 130), side: THREE.DoubleSide }), s > 0 ? 0 : Math.PI));
  [[2.6, 1.05], [-2.4, 1.05], [2.6, -1.05], [-2.4, -1.05], [-0.6, 1.05], [-0.6, -1.05]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16), M("#222228")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w); }); return g; };
const vanG = () => { const g = new THREE.Group(); box(g, 5, 2.6, 2.3, -0.8, 1.7, 0, "#F4F4F4"); box(g, 1.8, 1.9, 2.2, 2.5, 1.35, 0, "#2E7BFF"); box(g, 0.1, 0.8, 2.0, 3.42, 1.75, 0, "#9EDCFF");
  [1, -1].forEach((s) => plane(g, 4.2, 1.0, -0.8, 2.0, s * 1.17, new THREE.MeshBasicMaterial({ map: signTex("MOVING", "#2E7BFF", "#FFFFFF", 512, 120, 90), side: THREE.DoubleSide }), s > 0 ? 0 : Math.PI));
  [[2.2, 1.05], [-2.2, 1.05], [2.2, -1.05], [-2.2, -1.05]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 16), M("#222228")); w.rotation.x = Math.PI / 2; w.position.set(x, 0.45, z); g.add(w); }); return g; };
const hamsterG = () => { const g = new THREE.Group(); part(g, rb(0.26, 0.2, 0.3, 0.08), M("#E0A35A", 0.9), 0, 0.1, 0); part(g, rb(0.2, 0.1, 0.2, 0.05), M("#FFF1DC", 0.9), 0, 0.05, 0.05);
  [-0.07, 0.07].forEach((x) => { part(g, rb(0.06, 0.06, 0.02, 0.02), M("#F7B2BD", 0.8), x, 0.23, 0.0); part(g, rb(0.035, 0.035, 0.02, 0.01), M("#111", 0.3), x, 0.15, 0.15); }); return g; };
const bedG = () => { const g = new THREE.Group(); box(g, 1.6, 0.4, 2.4, 0, 0.3, 0, "#8A5D35"); box(g, 1.5, 0.25, 2.3, 0, 0.6, 0, "#FFFFFF"); box(g, 1.55, 0.3, 1.5, 0, 0.72, 0.4, "#2F80ED"); box(g, 0.9, 0.2, 0.5, 0, 0.8, -0.8, "#F4F4F4"); box(g, 1.6, 1.0, 0.15, 0, 0.6, -1.2, "#6E4A2F"); return g; };
const cageG = () => { const g = new THREE.Group(); box(g, 1.0, 0.1, 0.7, 0, 0.05, 0, "#F472B6"); for (let x = -0.45; x <= 0.46; x += 0.15) { box(g, 0.025, 0.7, 0.025, x, 0.4, 0.33, "#C9CED6", false); box(g, 0.025, 0.7, 0.025, x, 0.4, -0.33, "#C9CED6", false); }
  for (let z = -0.3; z <= 0.31; z += 0.15) { box(g, 0.025, 0.7, 0.025, 0.48, 0.4, z, "#C9CED6", false); box(g, 0.025, 0.7, 0.025, -0.48, 0.4, z, "#C9CED6", false); } box(g, 1.0, 0.05, 0.7, 0, 0.76, 0, "#C9CED6"); const wh = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 16), M("#60A5FA")); wh.position.set(0.2, 0.3, 0); g.add(wh); return g; };
const room = (x: number, wall: string, floor: string) => { const g = new THREE.Group(); g.position.set(x, 0, 0); box(g, 12, 0.1, 12, 0, 0.05, 0, floor, false); box(g, 12, 4.4, 0.2, 0, 2.2, -6, wall); box(g, 12, 4.4, 0.2, 0, 2.2, 6, wall); [-1, 1].forEach((s) => box(g, 0.2, 4.4, 12, s * 6, 2.2, 0, wall)); box(g, 12, 0.2, 12, 0, 4.4, 0, "#F4F1EA"); return g; };

type X = { T: THREE.Group; town: THREE.Group; far: THREE.Group; farLand: THREE.Mesh; farSea: THREE.Mesh; clouds: THREE.Group; mini: MiniT; eye: EyeT; eye2: EyeT; gHouse: THREE.Group; mHouse: THREE.Group; bread: THREE.Mesh[]; cars: THREE.Group[]; truck: THREE.Group; van: THREE.Group;
  bell: THREE.Group; cracks: THREE.Mesh[]; fx: THREE.Sprite[]; zz: THREE.Sprite[]; ham: THREE.Group; bed: THREE.Group; cage: THREE.Group; medal: THREE.Group; rope: THREE.Group; ripple: THREE.Mesh[]; cls: THREE.Group; lamp: THREE.PointLight; paw: THREE.Group };
const buildSets = (): X => {
  const T = new THREE.Group(); const town = buildTown(); T.add(town);
  const far = new THREE.Group();
  const farLand = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), M("#7CC46A", 0.95)); farLand.rotation.x = -Math.PI / 2; farLand.receiveShadow = false; far.add(farLand);
  const farSea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 4000), new THREE.MeshStandardMaterial({ color: "#2F8FD8", roughness: 0.2, emissive: "#0A3A60", emissiveIntensity: 0.25 })); farSea.rotation.x = -Math.PI / 2; far.add(farSea);
  const clouds = new THREE.Group(); far.add(clouds); const cm = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, transparent: true, opacity: 0.92 });
  for (let k = 0; k < 46; k++) { const a = random(`cl${k}`) * Math.PI * 2, r = 70 + random(`cr${k}`) * 140; const c = new THREE.Group(); c.position.set(Math.cos(a) * r * 1.2, -18 - random(`cy${k}`) * 22, Math.sin(a) * r); clouds.add(c);
    for (let q = 0; q < 5; q++) { const s = new THREE.Mesh(new THREE.SphereGeometry(5 + random(`cs${k}${q}`) * 6, 12, 8), cm); s.position.set((q - 2) * 7, random(`cq${k}${q}`) * 3, (random(`cw${k}${q}`) - 0.5) * 8); c.add(s); } }
  // eyes + dynamic houses
  const eye = makeEye(); eye.g.position.copy(EYE); T.add(eye.g); const eye2 = makeEye(); eye2.g.position.set(EYE.x, 0, -EYE.z); T.add(eye2.g);
  const gHouse = new THREE.Group(); T.add(gHouse); { const inner = houseAt(gHouse, 0, 0, Math.PI, "#F7C6D9", "#8E3B5E", 6.4, 4.4); void inner; }
  const mHouse = new THREE.Group(); T.add(mHouse); { houseAt(mHouse, 0, 0, Math.PI, "#7DB6E8", "#B23A48", 4.6, 3.2, 4.2); }
  const bread: THREE.Mesh[] = []; { const st = new THREE.Group(); st.position.copy(BAK); T.add(st); box(st, 3.6, 1.0, 1.2, 0, 0.5, 0, "#9C6B3F"); box(st, 3.8, 0.1, 1.4, 0, 1.02, 0, "#E8C27A");
    box(st, 0.12, 2.6, 0.12, -1.8, 1.3, -0.6, "#6E4A2F"); box(st, 0.12, 2.6, 0.12, 1.8, 1.3, -0.6, "#6E4A2F"); for (let k = 0; k < 6; k++) box(st, 0.66, 0.08, 1.8, -1.65 + k * 0.66, 2.62, 0.1, k % 2 ? "#FFFFFF" : "#E63946");
    for (let k = 0; k < 5; k++) { const b = part(st, rb(0.55, 0.3, 0.32, 0.12), M("#D9A066", 0.8), -1.3 + k * 0.65, 1.2, -0.15) as THREE.Mesh; bread.push(b); } }
  const cars = ["#E63946", "#2E7BFF", "#FFD166"].map((c) => { const g = carG(c); T.add(g); return g; });
  const truck = truckG(); T.add(truck); const van = vanG(); T.add(van);
  const bell = new THREE.Group(); bell.position.set(CH.x, 14.6, CH.z + 6.2); T.add(bell); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.0, 1.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#D4A93A", metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); b.position.y = -0.8; b.castShadow = true; bell.add(b); }
  const cracks: THREE.Mesh[] = []; const ckm = new THREE.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  [[-6, 0.5, 0.2, 14], [4, -1.2, -0.5, 12], [-18, 2.0, 0.9, 10], [14, 1.0, 1.3, 11], [-30, -1, -0.3, 13], [26, 0.4, 0.15, 12]].forEach(([x, z, r, l]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.4), ckm); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(x, 0.16, z); m.visible = false; T.add(m); cracks.push(m); });
  const spr = (map: THREE.Texture, add: boolean, p: THREE.Object3D) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); s.visible = false; p.add(s); return s; };
  const fx = Array.from({ length: 80 }, () => spr(GLOWT, false, T)); const zz = Array.from({ length: 16 }, () => spr(txtTex("Z", "#FFFFFF"), false, T));
  const ham = hamsterG(); T.add(ham); const bed = bedG(); T.add(bed); const cage = cageG(); T.add(cage);
  const medal = new THREE.Group(); T.add(medal); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), new THREE.MeshStandardMaterial({ color: "#FFC93C", metalness: 0.8, roughness: 0.25, emissive: "#5A3C00", emissiveIntensity: 0.3 })); d.rotation.x = Math.PI / 2; medal.add(d); box(medal, 0.1, 0.4, 0.02, 0, 0.26, -0.01, "#2E7BFF", false); }
  const rope = new THREE.Group(); T.add(rope); for (let k = 0; k < 16; k++) part(rope, rb(0.42, 0.24, 0.26, 0.1), M("#D9A066", 0.8), 0, 0, 0);
  const ripple: THREE.Mesh[] = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.6, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; T.add(m); return m; });
  // classroom (not on the tilting town)
  const cls = room(RX0, "#F3E6C8", "#C89B6A"); box(cls, 6, 2.2, 0.1, 0, 2.3, -5.88, "#22573F"); plane(cls, 5.6, 1.9, 0, 2.3, -5.82, new THREE.MeshStandardMaterial({ map: signTex("QUIET\nPLEASE", "#22573F", "#F2F2F2", 1024, 340, 130) }));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -2.4 + c * 2.4, z = -0.6 + r * 2.4; box(cls, 1.4, 0.1, 0.9, x, 0.98, z, "#D7B07A"); [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].forEach(([a, b]) => box(cls, 0.07, 0.95, 0.07, x + a, 0.48, z + b, "#6A6F78"));
    box(cls, 0.8, 0.08, 0.7, x, 0.6, z + 0.9, "#E63946"); }
  box(cls, 2.2, 0.12, 1.0, -2.4, 1.05, -3.6, "#9C6B3F"); box(cls, 2.1, 1.0, 0.1, -2.4, 0.5, -3.15, "#8A5D35");
  const lamp = new THREE.PointLight("#FFD38A", 0, 14, 1.6); T.add(lamp);
  const paw = new THREE.Group(); T.add(paw); part(paw, rb(18, 13, 14, 3), hideM(2), 0, 0, 0); [-6, 0, 6].forEach((x) => { const cl = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 4), M("#EDE6D2", 0.5)); cl.rotation.x = -Math.PI / 2; cl.position.set(x, -3.5, -9); paw.add(cl); });
  const mini = buildMini(town.clone(true));
  return { T, town, far, farLand, farSea, clouds, mini, eye, eye2, gHouse, mHouse, bread, cars, truck, van, bell, cracks, fx, zz, ham, bed, cage, medal, rope, ripple, cls, lamp, paw };
};

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number; filt: string };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 70, fogF: 260, sd: [14, 26, 12], exp: 1.08, filt: "saturate(1.22) contrast(1.07)" };
const MORN: Env = { top: "#6E8BD8", hor: "#FFD3B0", sun: 2.0, sunC: "#FFE2BE", hemi: 1.0, hemiC: "#FFEEDD", fogN: 60, fogF: 240, sd: [30, 14, 10], exp: 1.06, filt: "saturate(1.2) contrast(1.07)" };
const DOOM: Env = { top: "#4A5872", hor: "#C9B89E", sun: 1.8, sunC: "#FFE0B8", hemi: 0.95, hemiC: "#D8DEEA", fogN: 70, fogF: 260, sd: [-16, 22, 14], exp: 1.02, filt: "saturate(1.1) contrast(1.12)" };
const MINIE: Env = { ...DAY, fogN: 40, fogF: 160, sd: [10, 26, 14] };
const MINID: Env = { ...DOOM, fogN: 40, fogF: 160, sd: [-10, 26, 14] };
const IN: Env = { ...DAY, sun: 1.2, hemi: 1.3, sd: [4, 30, 8] };
const NIGHT: Env = { top: "#070B1E", hor: "#1E2A52", sun: 0.5, sunC: "#9DB4FF", hemi: 0.42, hemiC: "#7F93D9", fogN: 40, fogF: 160, sd: [-10, 20, 14], exp: 1.0, filt: "saturate(1.05) contrast(1.1) brightness(0.97)" };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const CM = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => C(MX + px * MS, py * MS, pz * MS, MX + lx * MS, ly * MS, lz * MS, fov); // camera in miniature (town units)
type HP = Partial<Pose> & { x: number; z: number; ry: number; sc?: number; rx?: number; rz?: number };
type Ctx = { R: Record<string, Rig>; X: X; f: number; fxi: { i: number }; zi: { i: number } };
const walkY = (x: number, z: number) => (x < 40 && Math.abs(z) > 3.0 && Math.abs(z) < 5.5 ? 0.22 : 0);
const show = (r: Rig, p: HP) => { r.root.visible = true; pose(r, { pct: 0, expr: "happy", y: walkY(p.x, p.z), ...p } as Pose); r.bat.visible = false; r.root.scale.setScalar(p.sc ?? 1); r.root.rotation.x = p.rx ?? 0; r.root.rotation.z = p.rz ?? 0; };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const zzz = (c: Ctx, pos: THREE.Vector3, s: number, t: number, n = 3) => { for (let q = 0; q < n; q++) { const ph = ((t * 0.022 + q / n) % 1), sp = c.X.zz[c.zi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos).add(V3(ph * 0.6 * s, ph * 1.6 * s, 0)); const k = s * (0.3 + ph * 0.5); sp.scale.set(k, k, 1); (sp.material as THREE.SpriteMaterial).opacity = Math.min(1, (1 - ph) * 2); } };
const walkP = (f: number, sp = 0.3) => ({ ph: f * sp, A: 0.45, arm: 0.6, bob: 0.05 });
const runP = (f: number, q = 0) => ({ ph: f * 0.55 + q, A: 0.8, arm: 1.1, bob: 0.1, lean: 0.12 });
const NP = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => "n" + ((a + k) % NPCN));
const shake = (cam: Cam, f: number, a: number) => { cam.p.add(V3(Math.sin(f * 1.9) * a, Math.sin(f * 2.7 + 1) * a * 0.8, 0)); cam.l.add(V3(Math.sin(f * 1.3 + 2) * a * 0.6, Math.sin(f * 2.1) * a * 0.6, 0)); return cam; };
const YAWN: Partial<Pose> = { expr: "shocked", shR: [-2.9, 0.55], shL: [-2.9, -0.55], nod: -0.25 };
const SLEEP: Partial<Pose> = { expr: "tired", nod: 0.45 };
// story timing helpers
const tStood = W(232), tWalk = W(267), tStop = W(352), tLay = W(368);
const standAt = (f: number) => (f < tStood ? 0 : f < tLay ? ease(sm(tStood, tStood + 40, f)) : 1 - ease(sm(tLay, tLay + 40, f)));
const walkX = (f: number) => (f < tWalk ? 0 : f < tStop ? (f - tWalk) * 0.18 : (tStop - tWalk) * 0.18 + (f > tLay ? ease(sm(tLay, tLay + 40, f)) * 10 : 0));
const stepAt = (f: number) => (f >= tWalk && f < tStop ? (f - tWalk) * 0.16 : 0);
const eyeOpenAt = (f: number) => (f < W(195) ? 0 : f < W(356) ? ease(sm(W(195), W(195) + 10, f)) : f < W(370) ? 1 - ease(sm(W(356), W(358) + 6, f)) : 0);
const yawnAt = (f: number) => (f >= W(360) && f < W(366) + 20 ? Math.sin(Math.PI * sm(W(360), W(366) + 20, f)) : 0);
const farYAt = (f: number) => -40.5 - 32 * standAt(f) * (f < tLay ? 1 : 1);
const seaXAt = (f: number) => 200 + 1500 - walkX(f); // centre of the far sea plane (town frame); shore at 200 - walkX

// ---------------------------------------------------------------- staging
const stage = (c: Ctx): { cam: Cam; env: Env } => {
  const { R, X, f } = c; const { k, t, u, s } = shotAt(f); let env: Env = DAY; let cam: Cam = C(0, 2, 6, 0, 2, 0); const max = R.max, e = ease(u);
  const mini = (o: Partial<Parameters<typeof poseMini>[1]> = {}) => poseMini(X.mini, { stand: standAt(f), x: walkX(f), step: stepAt(f), yawn: yawnAt(f), open: eyeOpenAt(f), reach: f > tLay ? 26 * ease(sm(tLay + 6, tLay + 30, f)) : 0, ...o });
  const eyeT = (open: number, yaw = 0, pitch = 0.35) => poseEye(X.eye, open, yaw, pitch);
  // ======== HOOK
  if (k === "OPEN") { env = MINIE; mini({ open: 0 }); for (let q = 0; q < 3; q++) { const ph = ((f * 0.02 + q / 3) % 1), z = X.mini.zz[q]; z.visible = true; z.position.set(100 + ph * 30, 5 + ph * 40, 0); const sc = 8 + ph * 14; z.scale.set(sc, sc, 1); (z.material as THREE.SpriteMaterial).opacity = Math.min(1, (1 - ph) * 2); }
    cam = CL(CM(250, 90, 150, 10, -15, 0, 42), CM(225, 70, 130, 20, -12, 0, 42), e); }
  else if (IS(k, "RULE", "NEVER")) { NP(0, 6).forEach((n, q) => show(R[n], { x: -14 + q * 4.5 + (f * 0.02) % 2, z: q % 2 ? 4.2 : -4.3, ry: q % 2 ? Math.PI / 2 : -Math.PI / 2, ...walkP(f + q * 9, 0.22), expr: "happy" }));
    cam = k === "RULE" ? CL(C(-4, 3.2, 13, -4, 2.4, 4.9, 44), C(-4, 3.0, 11.5, -4, 2.5, 4.9, 44), e) : CL(C(-4, 2.8, 11.2, -4, 2.6, 4.9, 46), C(-4, 2.75, 10.6, -4, 2.6, 4.9, 46), e); }
  else if (k === "MORN") { env = MORN; show(max, { x: -9, z: 3.2, ry: 0.2, ...YAWN }); NP(0, 4).forEach((n, q) => show(R[n], { x: -16 + q * 6, z: -4.2, ry: Math.PI / 2, ...walkP(f + q * 7, 0.22) }));
    cam = CL(C(-8.4, 2.7, 9.4, -9, 3.4, -6, 46), C(-8.5, 2.6, 8.8, -9, 3.5, -6, 46), e); }
  else if (k === "DID") { env = MORN; eyeT(ease(sm(s + 2, s + 9, f)), 0.6, 0.9); cam = shake(CL(C(EYE.x - 3, 9, EYE.z + 13, EYE.x, -0.5, EYE.z, 42), C(EYE.x - 2.4, 8, EYE.z + 11, EYE.x, -0.5, EYE.z, 42), e), f, 0.12); }
  else if (k === "EXPL") { show(max, { x: -7.8, z: 3.0, ry: 0.15, expr: "grin", shR: [-1.6 + 0.3 * Math.sin(f * 0.5), 0.4] }); cam = CL(C(-7.2, 2.4, 7.4, -7.8, 2.0, 3.0, 40), C(-7.3, 2.35, 6.8, -7.8, 2.0, 3.0, 40), e); }
  else if (k === "SNORE") { env = MINIE; mini({ open: 0 }); const br = Math.sin((f - s) * 0.12); X.mini.body.position.y += br * 1.5; for (let q = 0; q < 3; q++) { const ph = ((f * 0.03 + q / 3) % 1), z = X.mini.zz[q]; z.visible = true; z.position.set(106 + ph * 14, -4 + ph * 26, (q - 1) * 6); const sc = 6 + ph * 10; z.scale.set(sc, sc, 1); (z.material as THREE.SpriteMaterial).opacity = Math.min(1, (1 - ph) * 2); }
    cam = CL(CM(205, 22, 150, 75, -12, 0, 40), CM(190, 16, 136, 78, -12, 0, 40), e); }
  else if (IS(k, "UPDOWN", "UPDOWN2")) { const bob = Math.sin((f - T0("UPDOWN")) * 0.105) * 1.6; X.T.position.y = bob;
    if (k === "UPDOWN") { NP(0, 6).forEach((n, q) => show(R[n], { x: -30 + q * 6, z: q % 2 ? 4.2 : -4.3, ry: Math.PI / 2 + (q % 2 ? 0.3 : -0.3), expr: "happy" })); cam = C(14, 6, 3, -20, 3, -2, 50); }
    else { show(R.gran, { x: -1.2, z: 5.2, ry: Math.PI + 0.1, expr: "happy" }); show(R.n3, { x: 0.8, z: 4.6, ry: Math.PI - 0.3, expr: "happy" }); cam = C(-0.2, 3.2, -7, -0.2, 2.0, 5, 46); } }
  else if (IS(k, "BAKER", "BREAD")) { const br = 1 + 0.7 * ease(sm(s, s + 25, f)) * (k === "BREAD" ? 1 : 0.4); X.bread.forEach((b, q) => b.scale.set(1, br + 0.08 * Math.sin(f * 0.2 + q), 1));
    show(R.baker, { x: BAK.x, z: BAK.z + 1.4, ry: Math.PI, expr: "grin", shR: [-1.2, 0.3] }); show(R.n5, { x: BAK.x - 2.2, z: BAK.z - 1.8, ry: 0.4, expr: "happy" });
    cam = k === "BAKER" ? CL(C(BAK.x + 1.2, 2.6, BAK.z - 6.8, BAK.x, 1.9, BAK.z + 0.6, 44), C(BAK.x + 1.0, 2.5, BAK.z - 6.0, BAK.x, 1.9, BAK.z + 0.6, 44), e)
      : CL(C(BAK.x + 0.3, 2.45, BAK.z - 3.6, BAK.x, 1.5, BAK.z + 0.3, 42), C(BAK.x + 0.3, 2.4, BAK.z - 3.3, BAK.x, 1.5, BAK.z + 0.3, 42), e); }
  else if (k === "SCRATCH") { const ph = (f - s) * 0.7; X.paw.visible = true; X.paw.position.set(4 + Math.sin(ph) * 3, 3.5 + Math.abs(Math.sin(ph * 0.5)) * 4, 52); cam = shake(CL(C(3, 2.6, 1, 4, 6, 45, 50), C(3, 2.6, 3, 4, 6, 45, 50), e), f, 0.06); }
  else if (k === "QUAKE") { NP(0, 5).forEach((n, q) => show(R[n], { x: 28 + q * 2.0, z: q % 2 ? 4.3 : -4.0, ry: 0.3, expr: "worried", shR: [-2.3, 0.5], shL: [-2.3, -0.5] })); cam = shake(C(24, 3.4, 6.5, 28, 3, -6, 46), f, 0.25); }
  else if (IS(k, "UPSIDE", "GRANUP")) { show(R.gran, { x: GRANP.x + 1.2, z: GRANP.z - 3.6, ry: 0.15 + Math.PI, expr: "grin", shR: k === "GRANUP" ? [-2.7 + 0.25 * Math.sin(f * 0.4), 0.3] : undefined });
    cam = k === "UPSIDE" ? CL(C(GRANP.x - 3.5, 2.0, GRANP.z - 21, GRANP.x, 3.4, GRANP.z, 44), C(GRANP.x - 3.2, 1.9, GRANP.z - 19.5, GRANP.x, 3.4, GRANP.z, 44), e)
      : CL(C(GRANP.x + 0.9, 2.3, GRANP.z - 7.4, GRANP.x + 1.2, 2.0, GRANP.z - 3.6, 40), C(GRANP.x + 0.9, 2.25, GRANP.z - 6.8, GRANP.x + 1.2, 2.0, GRANP.z - 3.6, 40), e); }
  else if (k === "QUIET") { NP(0, 6).forEach((n, q) => show(R[n], { x: -46 + q * 3, z: q % 2 ? 4.2 : -4.3, ry: Math.PI / 2, ph: f * 0.12 + q, A: 0.25, arm: 0.3, bob: 0.02, y: 0.3, expr: "worried", shR: [-1.9, 0.85] })); cam = CL(C(-30, 2.6, 7, -40, 2.4, -4.6, 44), C(-31, 2.5, 6.6, -40, 2.4, -4.6, 44), e); }
  else if (IS(k, "TRUCK", "TRUCKFAST", "SIGN")) { X.truck.visible = true; const tx = k === "TRUCK" ? -40 + (f - s) * 0.5 : k === "TRUCKFAST" ? -46 + (f - s) * 1.3 : -22 + (f - s) * 0.06; X.truck.position.set(tx, 0, -1.4);
    if (k === "TRUCKFAST") for (let q = 0; q < 14; q++) { const ph = ((f * 0.06 + q / 14) % 1); emit(c, V3(tx - 3.5 - ph * 6, 0.3 + ph * 0.8, -1.4 + (q % 3 - 1) * 0.8), "#D8D2C4", 0.8 + ph * 1.2, (1 - ph) * 0.7); }
    cam = k === "TRUCK" ? C(-30, 2.0, 6.5, tx, 1.6, -1.4, 44) : k === "TRUCKFAST" ? C(-22, 1.6, 6.8, tx - 1, 1.5, -1.4, 52) : CL(C(tx + 0.2, 1.75, 7.0, tx - 0.8, 1.6, -0.23, 50), C(tx + 0.2, 1.72, 6.4, tx - 0.8, 1.6, -0.23, 50), e); }
  else if (k === "MAIL") { const mx = -44 + (f - s) * 0.04; show(R.mail, { x: mx, z: -4.3, ry: Math.PI / 2, ph: f * 0.14, A: 0.3, arm: 0.35, bob: 0.03, y: 0.4, expr: "worried", shR: [-1.9, 0.85] }); cam = CL(C(mx + 2.4, 1.9, 2.8, mx, 1.5, -4.3, 42), C(mx + 2.2, 1.85, 2.3, mx, 1.5, -4.3, 42), e); }
  else if (k === "PE") { NP(0, 8).forEach((n, q) => { const j = Math.abs(Math.sin(f * 0.25 + q * 0.3)); show(R[n], { x: SCH.x - 5 + (q % 4) * 3.2, z: SCH.z - 2 + Math.floor(q / 4) * 3, ry: Math.PI, y: 0.06 + j * 0.5, expr: "happy", shR: [-0.4 - j * 2.4, 0.4], shL: [-0.4 - j * 2.4, -0.4] }); });
    show(R.teach, { x: SCH.x + 6, z: SCH.z - 3.5, ry: -2.4, expr: "happy", shR: [-1.9, 0.85] }); cam = CL(C(SCH.x + 1, 6.5, SCH.z - 14, SCH.x, 1.4, SCH.z, 46), C(SCH.x + 1, 6, SCH.z - 12.5, SCH.x, 1.4, SCH.z, 46), e); }
  else if (IS(k, "LAKE", "NOSWIM", "SHRUG")) { if (k === "SHRUG") NP(0, 4).forEach((n, q) => show(R[n], { x: 44 + q * 1.7, z: 15.5 + (q % 2) * 0.4, ry: 0.35 - q * 0.12, expr: "worried", shR: [-0.6, 1.3], shL: [-0.6, -1.3] }));
    cam = k === "LAKE" ? CL(C(LAKE.x - 6, 12, LAKE.z + 24, LAKE.x, 0, LAKE.z - 2, 44), C(LAKE.x - 5, 10, LAKE.z + 20, LAKE.x, 0, LAKE.z - 2, 44), e)
      : k === "NOSWIM" ? CL(C(LAKE.x - 3.4, 2.3, LAKE.z - 4.2, LAKE.x - 6, 2.2, LAKE.z - 9, 46), C(LAKE.x - 3.7, 2.3, LAKE.z - 4.7, LAKE.x - 6, 2.2, LAKE.z - 9, 46), e)
      : CL(C(47.6, 2.3, 22.0, 46.6, 1.8, 15.5, 44), C(47.5, 2.25, 21.4, 46.6, 1.8, 15.5, 44), e); }
  // ======== MAX
  else if (IS(k, "MAX", "PROB", "YAWN1", "CONT")) { const yw = k === "YAWN1" || k === "CONT" ? sm(s + 2, s + 8, f) * (1 - sm(e === 1 ? s : s + 40, s + 48, f)) : 0;
    show(max, { x: -7.8, z: 3.0, ry: 0.1, expr: k === "PROB" ? "worried" : "grin", ...(yw > 0.2 ? YAWN : {}) });
    if (k === "CONT") show(R.n4, { x: -6.0, z: 2.6, ry: -0.3, ...(f > s + 14 ? YAWN : { expr: "happy" }) });
    cam = k === "CONT" ? CL(C(-6.9, 2.4, 9.8, -6.9, 1.95, 2.8, 46), C(-6.9, 2.35, 9.2, -6.9, 1.95, 2.8, 46), e) : CL(C(-7.7, 2.2, 5.6, -7.8, 2.1, 3.0, 40), C(-7.7, 2.18, 5.2, -7.8, 2.1, 3.0, 40), e); }
  else if (IS(k, "CLASS", "CLASSY", "TEACHY", "ASLEEP")) { env = IN; const kids = NP(0, 5); const all = k === "ASLEEP";
    kids.forEach((n, q) => { const x = RX0 - 2.4 + (q % 3) * 2.4, z = -0.6 + Math.floor(q / 3) * 2.4 + 0.95; show(R[n], { x, y: -0.03, z, ry: Math.PI, sit: true, ...(all ? SLEEP : k === "CLASSY" || k === "TEACHY" ? YAWN : { expr: "tired" }) }); if (all) zzz(c, V3(x + 0.3, 2.6, z), 1.2, f + q * 20, 2); });
    show(max, { x: RX0 + 2.4, y: -0.03, z: 1.8 + 0.95, ry: Math.PI, sit: true, ...(all ? SLEEP : k === "CLASS" && f > s + 6 ? YAWN : { expr: "tired" }) }); if (all) zzz(c, V3(RX0 + 2.7, 2.6, 2.75), 1.2, f, 2);
    show(R.teach, { x: RX0 - 2.4, z: -4.4, ry: 0.15, ...(all ? { expr: "tired", nod: 0.5, lean: 0.3 } : k === "TEACHY" ? YAWN : { expr: "grumpy" }) }); if (all) zzz(c, V3(RX0 - 2.1, 3.0, -4.4), 1.3, f + 50, 2);
    cam = k === "CLASS" ? CL(C(RX0 + 4.0, 1.95, 0.8, RX0 + 2.4, 1.7, 2.75, 44), C(RX0 + 3.8, 1.92, 1.0, RX0 + 2.4, 1.7, 2.75, 44), e) : k === "CLASSY" ? CL(C(RX0 - 5.3, 3.9, -5.3, RX0 + 0.8, 1.0, 1.6, 56), C(RX0 - 5.0, 3.7, -5.0, RX0 + 0.8, 1.0, 1.6, 56), e)
      : k === "TEACHY" ? CL(C(RX0 - 2.2, 2.3, -1.4, RX0 - 2.4, 2.1, -4.4, 42), C(RX0 - 2.2, 2.28, -1.7, RX0 - 2.4, 2.1, -4.4, 42), e) : CL(C(RX0 + 4.6, 4.2, 5.4, RX0, 1.2, -1.0, 50), C(RX0 + 4.2, 3.9, 5.0, RX0, 1.2, -1.0, 50), e); }
  else if (k === "HOME42") { const mx = -34 - (f - s) * 0.04; show(max, { x: mx, z: -4.3, ry: -Math.PI / 2, ...walkP(f, 0.25), expr: "tired" }); cam = CL(C(mx - 3.2, 2.3, 2.6, mx, 2.4, -4.3, 44), C(mx - 3.0, 2.25, 2.2, mx, 2.4, -4.3, 44), e); }
  else if (k === "BORING") { env = IN; show(R.teach, { x: RX0 - 1.2, z: -3.6, ry: 0.1, expr: "grumpy", shR: [-1.4, 0.4] }); cam = CL(C(RX0 - 1.0, 2.3, -0.9, RX0 - 1.2, 2.1, -3.6, 40), C(RX0 - 1.0, 2.28, -1.2, RX0 - 1.2, 2.1, -3.6, 40), e); }
  // ======== NEW KID
  else if (IS(k, "NEWKID", "RULES")) { X.van.visible = true; X.van.position.set(-30, 0, -1.6); show(R.kid, { x: k === "NEWKID" ? -27 : -8.0 + (f - s) * 0.025, z: k === "NEWKID" ? 2.8 : 6.3, ry: k === "NEWKID" ? 0.2 : Math.PI / 2, expr: "grin", ...(k === "RULES" ? walkP(f, 0.28) : {}) });
    cam = k === "NEWKID" ? CL(C(-24, 2.8, 12, -29, 1.8, 0, 46), C(-24.5, 2.7, 11, -29, 1.8, 0, 46), e) : CL(C(-5.6, 2.6, 17, -5.6, 2.0, 5.0, 50), C(-5.6, 2.55, 16.4, -5.6, 2.0, 5.0, 50), e); }
  else if (k === "RUN") { const p = V3(53, 0, -6).lerp(V3(LAKE.x - LAKE_R - 1.2, 0, LAKE.z - 2), u); show(R.kid, { x: p.x, z: p.z, ry: Math.atan2(LAKE.x - p.x, LAKE.z - p.z), ...runP(f), expr: "grin" });
    cam = C(p.x + 6, 3, p.z + 8, p.x, 1.5, p.z, 46); }
  else if (k === "YELL") { show(R.kid, { x: LAKE.x - LAKE_R - 1.2, z: LAKE.z - 2, ry: Math.PI / 2 + 0.3, expr: "grin", shR: [-2.9, 0.4], shL: [-2.9, -0.4], y: 0.15 * Math.abs(Math.sin(f * 0.4)) });
    cam = CL(C(LAKE.x - LAKE_R + 2.0, 2.3, LAKE.z - 4.2, LAKE.x - LAKE_R - 1.2, 2.1, LAKE.z - 2, 40), C(LAKE.x - LAKE_R + 1.7, 2.25, LAKE.z - 3.9, LAKE.x - LAKE_R - 1.2, 2.1, LAKE.z - 2, 40), e); }
  else if (k === "SPLASH") { const q0 = sm(s, s + 10, f); const jp = V3(LAKE.x - LAKE_R - 1.2, 0, LAKE.z - 2).lerp(V3(LAKE.x - 3, 0, LAKE.z), q0); if (q0 < 1) show(R.kid, { x: jp.x, z: jp.z, y: Math.sin(q0 * Math.PI) * 3, ry: Math.PI / 2, expr: "grin", shR: [-0.5, 0.3], shL: [-0.5, -0.3], rx: q0 * 1.5 });
    const st = s + 10; if (f >= st) for (let q = 0; q < 40; q++) { const a = random(`sa${q}`) * 6.28, v = 0.2 + random(`sv${q}`) * 0.2, tt = (f - st), y = 0.2 + v * 2.2 * tt * 0.5 - 0.018 * tt * tt; if (y > 0) emit(c, V3(LAKE.x - 3 + Math.cos(a) * v * tt * 0.5, y, LAKE.z + Math.sin(a) * v * tt * 0.5), q % 3 ? "#CFEFFF" : "#FFFFFF", 0.5 + random(`ss${q}`) * 0.5, 0.9); }
    cam = C(LAKE.x - 14, 4.5, LAKE.z - 8, LAKE.x - 4, 1.2, LAKE.z - 0.5, 44); }
  else if (k === "NOTLAKE") { X.ripple.forEach((r, q) => { const ph = ((f - s) * 0.02 + q / 3) % 1; r.visible = true; r.position.set(LAKE.x - 3, 0.2, LAKE.z); r.scale.setScalar(1 + ph * 7); (r.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - ph); });
    cam = CL(C(LAKE.x - 3, 18, LAKE.z + 0.1, LAKE.x - 3, 0, LAKE.z, 44), C(LAKE.x - 3, 40, LAKE.z + 0.2, LAKE.x + 4, 0, LAKE.z - 6, 50), e); eyeT(0); }
  else if (k === "EAR") { env = MINIE; mini({ open: ease(sm(s + 8, s + 18, f)), look: [0.5, 0.3] }); cam = CL(CM(40, 60, 120, 66, 0, 12, 40), CM(46, 46, 100, 66, 0, 12, 40), e); }
  // ======== WAKE UP
  else if (IS(k, "CRACK", "TILT", "CARS")) { env = DOOM; const t0 = T0("CRACK"); X.cracks.forEach((m, q) => { const g = sm(t0 + q * 3, t0 + q * 3 + 10, f); m.visible = g > 0; m.scale.set(Math.max(0.01, g), 1, 1); });
    const tilt = IS(k, "TILT", "CARS") ? ease(sm(T0("TILT"), T0("TILT") + 20, f)) * 0.12 : 0; X.T.rotation.z = -tilt;
    NP(0, 6).forEach((n, q) => show(R[n], { x: -8 + q * 3, z: q % 2 ? 4.4 : -4.4, ry: q % 2 ? 0.3 : -0.3, expr: "shocked", shR: [-2.3, 0.6], shL: [-2.3, -0.6], ...(k === "CARS" ? {} : {}) }));
    if (k === "CARS") X.cars.forEach((g, q) => { g.visible = true; const tt = f - s; g.position.set(-16 + q * 7 + 0.006 * tt * tt * (1 + q * 0.3), 0, q % 2 ? 1.5 : -1.5); g.rotation.set(0, 0.2 * Math.sin(tt * 0.05 + q), 0); });
    cam = shake(k === "CRACK" ? C(-1, 6.5, 9, -2, 0, 0, 46) : k === "TILT" ? C(0, 5.0, 16, 0, 2, 0, 48) : C(14, 2.8, 5.8, 0, 1.0, 0, 50), f, 0.18); }
  else if (k === "BELL") { env = DOOM; X.T.rotation.z = -0.12; X.bell.rotation.z = Math.sin((f - s) * 0.25) * 0.6; const bw = V3(CH.x, 13.8, CH.z + 6.2).applyEuler(X.T.rotation); cam = shake(CL(C(bw.x + 1.2, bw.y - 1.0, bw.z + 7.0, bw.x, bw.y, bw.z, 42), C(bw.x + 1.0, bw.y - 0.8, bw.z + 6.0, bw.x, bw.y, bw.z, 42), e), f, 0.08); }
  else if (IS(k, "FLIP", "FURIOUS")) { env = DOOM; X.T.rotation.z = -0.12 * (1 - ease(sm(T0("FLIP"), T0("FLIP") + 30, f)));
    show(R.gran, { x: GRANP.x + 1.2, z: GRANP.z - 4.4, ry: Math.PI + 0.2, expr: k === "FURIOUS" ? "grumpy" : "shocked", shR: k === "FURIOUS" ? [-1.4 + 0.5 * Math.sin(f * 0.6), 0.6] : [-2.3, 0.5], shL: k === "FURIOUS" ? [-1.4, -0.6] : [-2.3, -0.5] });
    cam = k === "FLIP" ? shake(C(GRANP.x - 6, 3.0, GRANP.z - 21, GRANP.x, 4.0, GRANP.z, 46), f, 0.12) : CL(C(GRANP.x + 0.9, 2.3, GRANP.z - 7.9, GRANP.x + 1.2, 2.05, GRANP.z - 4.4, 40), C(GRANP.x + 0.9, 2.28, GRANP.z - 7.4, GRANP.x + 1.2, 2.05, GRANP.z - 4.4, 40), e); }
  else if (k === "STOOD") { env = MINID; mini(); cam = shake(CL(CM(300, -10, 250, 0, -5, 0, 46), CM(300, -20, 250, 0, 20, 0, 46), e), f, 0.004); }
  else if (k === "EDGE") { env = DOOM; X.T.rotation.x = 0.05; show(max, { x: MAXH.x + 4.2, z: MAXH.z - 4.5, ry: 2.6, expr: "shocked", shR: [-2.5, 0.5], shL: [-2.5, -0.5] }); cam = shake(C(MAXH.x + 13, 6, MAXH.z - 14, MAXH.x + 2, 0.5, MAXH.z + 2, 46), f, 0.1); }
  else if (IS(k, "BED", "ROOM", "CAGE", "CLOUDS")) { env = DOOM; const tt = f - T0("BED");
    if (k === "BED") { X.bed.visible = true; X.bed.position.set(MAXH.x, -6 - tt * 0.25, MAXH.z + 14); X.bed.rotation.set(tt * 0.04, tt * 0.03, 0.5); cam = C(MAXH.x + 4.5, -2 - tt * 0.25, MAXH.z + 20, MAXH.x, -6.2 - tt * 0.25, MAXH.z + 14, 40); }
    else if (k === "ROOM") { const ft = f - T0("ROOM"), hp = V3(MAXH.x + 1, -14 - ft * 0.35, MAXH.z + 13 + ft * 0.05); cam = C(hp.x + 11, hp.y + 6, hp.z + 16, hp.x, hp.y + 1.2, hp.z, 46); }
    else if (k === "CAGE") { X.cage.visible = true; X.cage.position.set(MAXH.x, -10 - tt * 0.25, MAXH.z + 14); X.cage.rotation.set(tt * 0.025, 0.6, tt * 0.02); cam = C(MAXH.x + 2.4, -8.8 - tt * 0.25, MAXH.z + 17.6, MAXH.x, -9.7 - tt * 0.25, MAXH.z + 14, 40); }
    else { show(max, { x: MAXH.x + 3, z: 43.4, ry: 0, expr: "worried", nod: 0.3 }); cam = C(MAXH.x + 3.4, 5.5, 37, MAXH.x + 3, -25, 75, 50); }
    if (k === "ROOM" || k === "CLOUDS") { X.mHouse.visible = true; const ft = f - T0("ROOM"); X.mHouse.position.set(MAXH.x + 1, -14 - ft * 0.35, MAXH.z + 13 + ft * 0.05); X.mHouse.rotation.set(0.5 + ft * 0.02, Math.PI, 0.3); } }
  else if (k === "POCKET") { env = DOOM; X.ham.visible = true; const pop = ease(sm(s + 6, s + 14, f)); show(max, { x: MAXH.x + 4, z: MAXH.z - 4.5, ry: 0.2, expr: f > s + 14 ? "grin" : "worried", shR: [-0.9, 0.4] });
    X.ham.position.set(MAXH.x + 4 + 0.24, 1.08 + pop * 0.16, MAXH.z - 4.5 + 0.35); X.ham.rotation.set(0, 0.2, 0); X.ham.scale.setScalar(1.15);
    cam = CL(C(MAXH.x + 4.6, 2.1, MAXH.z - 0.9, MAXH.x + 4.1, 1.6, MAXH.z - 4.5, 42), C(MAXH.x + 4.5, 2.05, MAXH.z - 1.3, MAXH.x + 4.1, 1.6, MAXH.z - 4.5, 42), e); }
  // ======== WALK TO THE OCEAN
  else if (IS(k, "WALK", "OCEAN", "STOP", "YAWNBACK", "LAY", "FOOT")) { env = IS(k, "LAY", "FOOT") ? MINIE : MINID; mini();
    const bx = walkX(f);
    if (k === "WALK") cam = CL(CM(bx + 330, 60, 420, bx + 10, -10, 0, 42), CM(bx + 310, 50, 390, bx + 20, -10, 0, 42), e);
    else if (k === "OCEAN") cam = CL(CM(bx + 330, 70, 60, bx + 60, 0, 0, 44), CM(bx + 300, 60, 50, bx + 60, 0, 0, 44), e);
    else if (k === "STOP") cam = CM(bx + 230, 0, 230, bx + 60, -5, 0, 44);
    else if (k === "YAWNBACK") cam = CL(CM(bx + 220, 20, 60, bx + 96, 0, 0, 40), CM(bx + 200, 16, 50, bx + 96, 0, 0, 40), e);
    else if (k === "LAY") cam = CM(bx - 30, 70, 300, bx + 40, -10, 0, 44);
    else { cam = CM(bx + 150, 8, 150, bx + 80, -34, 52, 42); if (f > tLay + 26) for (let q = 0; q < 30; q++) { const tt = f - tLay - 26, a = random(`fa${q}`) * 6.28, v = 1 + random(`fv${q}`), y = -39 + v * tt * 1.2 - 0.06 * tt * tt; if (y > -40) emit(c, V3(MX + (bx + 92 + Math.cos(a) * v * tt * 0.6) * MS, y * MS, (52 + Math.sin(a) * v * tt * 0.6) * MS), "#FFFFFF", (4 + random(`fs${q}`) * 4) * MS, 0.85); } }
    if (k === "STOP" || k === "YAWNBACK") cam = shake(cam, f, 0.02); }
  else if (k === "UNDER") { env = DOOM; NP(0, 6).forEach((n, q) => show(R[n], { x: 75.5 + (q % 3) * 1.3, z: -5 + q * 2.0, ry: Math.PI / 2, expr: "shocked", shR: [-2.2, 0.6], shL: [-2.2, -0.6] }));
    cam = shake(C(68, 10, 3, 115, -45, -2, 52), f, 0.08); }
  else if (IS(k, "MAYOR", "WHISPER")) { env = DOOM; show(R.mayor, { x: -30, z: 2.6, ry: 0.15, expr: k === "MAYOR" ? "shocked" : "worried", shR: k === "MAYOR" ? [-2.6, 0.6] : [-1.7, 0.9], shL: k === "MAYOR" ? [-2.6, -0.6] : undefined });
    cam = shake(CL(C(-29.6, 2.4, 6.0, -30, 2.1, 2.6, 40), C(-29.6, 2.35, 5.5, -30, 2.1, 2.6, 40), e), f, k === "MAYOR" ? 0.05 : 0.02); }
  // ======== CLIMB
  else if (IS(k, "CLIMB", "STAIRS", "T40", "ROPE", "T20")) { env = DOOM; const sx = SPX[SPX.length - 1]; const cl = sm(T0("CLIMB"), T0("T20") + 20, f); const tier = cl * 5.2; const my = Math.floor(tier) * 2.4 + 0.02, side = 5 - Math.floor(tier) * 0.8;
    const climbing = (tier % 1) < 0.5; show(max, { x: sx, y: my, z: SPZ + side, ry: Math.PI, expr: "worried", shR: climbing ? [-2.9, 0.3] : [-2.6, 0.4], shL: climbing ? [-2.6, -0.4] : [-2.9, -0.3], ph: f * 0.3, A: 0.5 });
    if (IS(k, "ROPE", "T20")) { show(R.baker, { x: sx + 1, z: SPZ + 9, ry: Math.PI, expr: "grin", shR: [-2.8, 0.3] }); X.rope.visible = true; const rq = sm(T0("ROPE") + 4, T0("ROPE") + 22, f);
      X.rope.children.forEach((b, q) => { const tq = (q / 15) * rq; b.position.set(sx + 1 - 0.3 * tq, 2.4 + (my + 1.5 - 2.4) * tq + Math.sin(tq * Math.PI) * 3, SPZ + 9 + (side - 9 + 0.6) * tq); b.rotation.set(q * 0.3, q, 0); b.visible = q / 15 <= rq + 0.01; }); }
    const mp = V3(sx, my + 1.4, SPZ + side);
    cam = k === "CLIMB" ? C(sx + 10, 4, SPZ + 16, sx, 4, SPZ + 2, 46) : k === "STAIRS" ? CL(C(sx + 15, 4, SPZ + 22, sx, 6, SPZ, 50), C(sx + 14, 6, SPZ + 20, sx, 7, SPZ, 50), e)
      : k === "ROPE" ? C(sx + 9, mp.y - 1, SPZ + 16, sx, mp.y - 2.5, SPZ + 5, 50) : C(mp.x + 5, mp.y - 1.5, mp.z + 8, mp.x, mp.y, mp.z, 44); cam = shake(cam, f, 0.06); }
  else if (IS(k, "HEAD", "CRAWL", "T10", "NOPLAN", "GOOD", "YAWNED", "BIGYAWN", "HEAVY", "SHOOK")) { env = DOOM; eyeT(eyeOpenAt(f), -0.95, 0.5);
    if (k === "HEAD") { const p = V3(52, 0, -14).lerp(V3(LAKE.x - LAKE_R - 1, 0, LAKE.z - 4), u); show(max, { x: p.x, z: p.z, ry: Math.atan2(LAKE.x - p.x, LAKE.z - p.z), ...runP(f), expr: "worried" }); cam = shake(C(p.x + 5, 3.2, p.z + 10, p.x, 1.5, p.z, 46), f, 0.08); }
    else { const mx = LAKE.x - LAKE_R + 1.4, mz = LAKE.z - 1.5; const wade = k === "CRAWL" ? ease(sm(s, s + 20, f)) : 1; const y0 = -0.5 * wade;
      const yw = IS(k, "YAWNED", "BIGYAWN"); show(max, { x: mx - 1.4 * (1 - wade), y: y0, z: mz, ry: Math.PI / 2 + 0.4, ...(yw ? YAWN : { expr: k === "GOOD" ? "tired" : "worried", lean: k === "CRAWL" ? 0.4 * (1 - wade) : 0 }) });
      if (IS(k, "BIGYAWN")) X.ripple.forEach((r, q) => { const ph = ((f - s) * 0.03 + q / 3) % 1; r.visible = true; r.position.set(mx, 0.2, mz); r.scale.setScalar(1 + ph * 4); (r.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - ph); });
      if (k === "CRAWL") { const cx = mx - 1.4 * (1 - wade); cam = CL(C(cx + 2.5, 2.6, mz - 5.5, cx, 1.3, mz, 44), C(cx + 2.2, 2.4, mz - 4.8, cx, 1.3, mz, 44), e); }
      else if (k === "T10" || k === "NOPLAN") cam = shake(CL(C(mx + 1.2, 1.7, mz - 2.2, mx, 1.6, mz, 40), C(mx + 1.15, 1.68, mz - 2.0, mx, 1.6, mz, 40), e), f, 0.03);
      else if (k === "GOOD") cam = CL(C(mx + 1.9, 1.9, mz - 3.2, mx, 1.6, mz, 42), C(mx + 1.6, 1.8, mz - 2.7, mx, 1.6, mz, 42), e);
      else if (k === "YAWNED") cam = CL(C(mx + 1.3, 1.65, mz - 2.0, mx, 1.6, mz, 40), C(mx + 1.15, 1.63, mz - 1.75, mx, 1.6, mz, 40), e);
      else if (k === "BIGYAWN") cam = CL(C(mx + 6, 3.2, mz - 6, mx, 1.0, mz, 46), C(mx + 12, 9, mz - 10, mx + 4, 0, mz - 4, 50), e);
      else if (k === "HEAVY") cam = CL(C(EYE.x - 17, 7, EYE.z + 12, EYE.x, -0.5, EYE.z, 44), C(EYE.x - 15, 6.4, EYE.z + 10.5, EYE.x, -0.5, EYE.z, 44), e);
      else { NP(0, 6).forEach((n, q) => show(R[n], { x: LAKE.x - 18 + q * 2, z: LAKE.z - 12 + (q % 2) * 1.5, ry: 0.6, expr: "shocked", shR: [-2.3, 0.6], shL: [-2.3, -0.6] })); cam = shake(C(LAKE.x - 26, 6, LAKE.z - 26, LAKE.x - 10, 1, LAKE.z - 6, 50), f, 0.35); } } }
  // ======== ENDING
  else if (IS(k, "HERO", "MEDAL")) { const mx = 2; show(max, { x: mx, z: 1.2, ry: 0.1, expr: "grin" }); X.medal.visible = f >= T0("MEDAL") + 14 || k === "HERO"; X.medal.position.set(mx + 0.02, 1.32, 1.2 + 0.36); X.medal.rotation.set(0, 0.1, 0);
    show(R.mayor, { x: mx + 1.6, z: 0.6, ry: -0.9, expr: "happy", shR: k === "MEDAL" && f < T0("MEDAL") + 16 ? [-1.5, 0.2] : [-1.9, 0.85] });
    NP(0, 10).forEach((n, q) => show(R[n], { x: mx - 5 + (q % 5) * 2.5 + (q > 4 ? 1.2 : 0), z: -1.6 - Math.floor(q / 5) * 1.8, ry: 0.1 * (q - 4), expr: "grin", shR: [-1.5, 0.4 + 0.15 * Math.sin(f * 0.5 + q)], shL: [-1.5, -0.4 - 0.15 * Math.sin(f * 0.5 + q)] }));
    cam = k === "HERO" ? CL(C(mx + 0.2, 2.6, 10.5, mx + 0.4, 1.9, 1.0, 44), C(mx + 0.2, 2.5, 9.6, mx + 0.4, 1.9, 1.0, 44), e) : CL(C(mx + 0.4, 1.9, 4.6, mx + 0.3, 1.7, 1.0, 40), C(mx + 0.4, 1.88, 4.2, mx + 0.3, 1.7, 1.0, 40), e); }
  else if (k === "KIDWH") { show(R.kid, { x: -10, z: 3.2, ry: 0.15, expr: "worried", shR: [-1.9, 0.85] }); show(R.n2, { x: -8.6, z: 3.0, ry: -0.6, expr: "happy" }); cam = CL(C(-9.4, 2.3, 7.4, -9.5, 2.0, 3.1, 42), C(-9.4, 2.28, 6.9, -9.5, 2.0, 3.1, 42), e); }
  else if (IS(k, "GRANHOUSE", "NEXTEAR")) { env = MORN; show(max, { x: GRANP.x + 1.7, z: GRANP.z - 4.2, ry: Math.PI + 0.2, expr: "grin" }); show(R.gran, { x: GRANP.x + 0.5, z: GRANP.z - 4.0, ry: Math.PI - 0.2, expr: "grin", shR: [-2.4, 0.4] });
    cam = k === "GRANHOUSE" ? CL(C(GRANP.x + 1.2, 2.6, GRANP.z - 11, GRANP.x + 1.1, 2.4, GRANP.z - 3, 44), C(GRANP.x + 1.2, 2.5, GRANP.z - 10, GRANP.x + 1.1, 2.4, GRANP.z - 3, 44), e)
      : CL(C(GRANP.x - 12, 14, GRANP.z - 18, GRANP.x + 10, 0, GRANP.z + 3, 46), C(GRANP.x - 10, 12, GRANP.z - 16, GRANP.x + 10, 0, GRANP.z + 3, 46), e); }
  else if (IS(k, "NIGHT", "WAITS", "FIRST", "END")) { env = NIGHT; X.lamp.intensity = 6; X.lamp.position.set(GRANP.x + 1.6, 2.6, GRANP.z - 4.8);
    const yw = k === "FIRST" && f > W(424) - 4; show(max, { x: GRANP.x + 1.2, z: GRANP.z - 3.8, ry: 1.9, ...(yw ? YAWN : { expr: "tired" }) });
    const op = k === "NIGHT" ? ease(sm(s + 10, s + 30, f)) : k === "END" ? 1 - ease(sm(s + 6, s + 40, f)) : 1; eyeT(op, -1.66, 0.5);
    if (k === "END") zzz(c, V3(EYE.x - 2, 4, EYE.z + 2), 4, f - s, 3);
    cam = k === "NIGHT" ? CL(C(EYE.x - 26, 9, EYE.z + 20, EYE.x - 10, 0.5, EYE.z + 4, 46), C(EYE.x - 24, 8, EYE.z + 18, EYE.x - 10, 0.5, EYE.z + 4, 46), e)
      : k === "WAITS" ? CL(C(EYE.x - 20, 6, EYE.z - 1.6, EYE.x, -0.5, EYE.z, 44), C(EYE.x - 18, 5.6, EYE.z - 1.5, EYE.x, -0.5, EYE.z, 44), e)
      : k === "FIRST" ? CL(C(GRANP.x + 4.6, 2.2, GRANP.z - 6.6, GRANP.x + 1.2, 1.95, GRANP.z - 3.8, 40), C(GRANP.x + 4.3, 2.18, GRANP.z - 6.3, GRANP.x + 1.2, 1.95, GRANP.z - 3.8, 40), e)
      : CL(C(35, 5, 6, EYE.x, 0, EYE.z, 40), C(35.6, 4.8, 6.2, EYE.x, 0, EYE.z, 38), e); }
  void t;
  // grandma's house state + Max's house (unless falling)
  const flipT = T0("FLIP"), flip = ease(sm(flipT + 4, flipT + 26, f)); X.gHouse.position.set(GRANP.x, f < flipT ? 6.3 : lerp(6.3, 0, flip) + Math.sin(flip * Math.PI) * 5, GRANP.z); X.gHouse.rotation.set(0, 0, f < flipT ? Math.PI : lerp(Math.PI, Math.PI * 2, flip));
  if (!X.mHouse.visible) { X.mHouse.visible = f < T0("ROOM"); const sl = k === "EDGE" ? ease(sm(T0("EDGE") + 20, T0("EDGE") + 60, f)) : 0; X.mHouse.position.set(MAXH.x, -sl * 3, MAXH.z + sl * 10); X.mHouse.rotation.set(sl * 0.6, 0, 0); }
  if (eyeOpenAt(f) <= 0 && !IS(k, "DID", "NIGHT", "WAITS", "FIRST", "END", "HEAD", "CRAWL", "T10", "NOPLAN", "GOOD", "YAWNED", "BIGYAWN", "HEAVY", "SHOOK")) eyeT(0);
  else if (!IS(k, "DID", "NIGHT", "WAITS", "FIRST", "END", "HEAD", "CRAWL", "T10", "NOPLAN", "GOOD", "YAWNED", "BIGYAWN", "HEAVY", "SHOOK", "NOTLAKE")) eyeT(eyeOpenAt(f), -0.95, 0.5);
  poseEye(X.eye2, eyeOpenAt(f), 0.3, 0.5);
  X.farLand.position.set(0, farYAt(f), 0); X.farSea.position.set(seaXAt(f), farYAt(f) + 0.1, 0); X.clouds.position.y = 0;
  const clr = IS(k, "BED", "ROOM", "CAGE"); X.clouds.children.forEach((c) => { c.visible = !clr || c.position.distanceTo(cam.p) > 45; });
  return { cam, env };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const X = buildSets();
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => { R[n] = makeRig(l); R[n].root.rotation.order = "YXZ"; X.T.add(R[n].root); });
    const root = new THREE.Group(); root.add(X.T, X.far, X.mini.root, X.cls);
    const light = new THREE.DirectionalLight("#FFF4DE", 2); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -30; c.right = 30; c.top = 30; c.bottom = -30; c.near = 1; c.far = 200; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#FFE9C8", 1.2); const hemi = new THREE.HemisphereLight("#E8F6FF", "#5A6B4A", 1.0);
    return { root, X, R, light, rim, hemi };
  }, []);
  const { root, X, R, light, rim, hemi } = built;
  Object.values(R).forEach((r) => { r.root.visible = false; r.root.rotation.x = 0; r.root.rotation.z = 0; r.root.scale.setScalar(1); r.hipL.rotation.z = 0; r.hipR.rotation.z = 0; });
  [...X.fx, ...X.zz, ...X.mini.zz].forEach((s) => (s.visible = false)); X.ripple.forEach((r) => (r.visible = false)); X.cracks.forEach((m) => (m.visible = false));
  [X.paw, X.truck, X.van, X.ham, X.bed, X.cage, X.medal, X.rope, X.mHouse, ...X.cars].forEach((o) => (o.visible = false)); X.T.position.set(0, 0, 0); X.T.rotation.set(0, 0, 0); X.bell.rotation.set(0, 0, 0); X.bread.forEach((b) => b.scale.set(1, 1, 1)); X.lamp.intensity = 0;
  const ctx: Ctx = { R, X, f, fxi: { i: 0 }, zi: { i: 0 } };
  const { cam, env } = stage(ctx);
  // camera follows town bob (snore) only where the shot wants it static relative to the sky: we keep camera fixed -> town moves
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.03; cm.far = 1500; cm.updateProjectionMatrix();
  const night = env === NIGHT;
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
const KEYW = new Set(["monster", "sleeping", "rule", "snores", "up", "down", "baker", "bread", "earthquake", "grandma's", "upside", "quiet", "fire", "siren", "mailman", "tiptoes", "silent", "lake", "max", "yawn", "yawns", "yawned", "contagious",
  "asleep", "forty-two", "boring", "new", "kid", "cannonball", "splash", "ear", "church", "bell", "furious", "edge", "bed", "room", "hamster's", "cage", "pocket", "clouds", "ocean", "sixty", "spikes", "stairs", "forty", "twenty", "ten",
  "rope", "head", "plan", "heavy", "hero", "medal", "quietly", "whisper", "first", "waits", "tilted", "toys", "upside-down", "landed", "back", "stood"]);
const REDW = new Set(["never", "somebody", "did", "problem", "cracked", "slid", "under", "screamed", "fell", "stopped", "shook", "empty", "furious"]);
const LOW = ["EXPL", "MAX", "PROB", "YAWN1", "TEACHY", "BORING", "YELL", "GRANUP", "FURIOUS", "POCKET", "MAYOR", "WHISPER", "T10", "NOPLAN", "GOOD", "YAWNED", "HERO", "MEDAL", "KIDWH", "GRANHOUSE", "FIRST", "NOSWIM", "BREAD", "CONT", "RULE", "NEVER", "SIGN", "MAIL", "T40", "T20"];
const capTop = (k: string) => (LOW.includes(k) ? 1540 : 1260);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1] && /[A-Za-z0-9]/.test(MW[q][0])) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : MB_T, cutN = [...CUTS, MB_T].find((c) => c > s) ?? MB_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”–]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
const BigNum: React.FC<{ f: number; a: number; b: number; txt: string; sub?: string; col?: string; top?: number }> = ({ f, a, b, txt, sub, col = "#D4FF3A", top = 230 }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 4, b, f)), sc = lerp(1.6, 1, ease(sm(a, a + 7, f)));
  return <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: o, transform: `scale(${sc}) rotate(-4deg)` }}>
    <div style={{ fontFamily: CAPF, fontSize: 150, color: col, WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.45)", lineHeight: 1 }}>{txt}</div>
    {sub ? <div style={{ fontFamily: CAPF, fontSize: 58, color: "#FFFFFF", WebkitTextStroke: "10px #000", paintOrder: "stroke fill", marginTop: 6 }}>{sub}</div> : null}</div>; };
const Bubble: React.FC<{ f: number; a: number; b: number; txt: string; x?: number; top?: number; fs?: number; think?: boolean; shout?: boolean }> = ({ f, a, b, txt, x = 540, top = 640, fs = 58, think, shout }) => { if (f < a || f >= b) return null; const o = sm(a, a + 3, f) * (1 - sm(b - 3, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 6, f)));
  return <div style={{ position: "absolute", top, left: x - 380, width: 760, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <div style={{ display: "inline-block", position: "relative", fontFamily: CAPF, fontSize: fs, color: think ? "#3A3F55" : "#14141C", background: think ? "#EEF2FF" : shout ? "#FFE14D" : "#FFFFFF", border: `6px ${think ? "dashed" : "solid"} #14141C`, padding: "14px 34px", borderRadius: think ? 60 : 46, boxShadow: "0 8px 0 rgba(0,0,0,0.3)", whiteSpace: "pre-line", lineHeight: 1.15 }}>{txt}
      <div style={{ position: "absolute", left: "50%", bottom: -30, width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "30px solid #14141C", transform: "translateX(-50%)" }} /></div></div>; };
const Timer: React.FC<{ f: number }> = ({ f }) => { const a = W(286), b = W(368); if (f < a || f >= b) return null; const steps: [number, number][] = [[W(286), 60], [W(304), 40], [W(315), 20], [W(328), 10], [W(351), 3]];
  let v = 60; for (const [fr, n] of steps) if (f >= fr) v = n; const pop = steps.some(([fr]) => f >= fr && f < fr + 8) ? 1.15 : 1; const o = sm(a, a + 4, f) * (1 - sm(b - 6, b, f));
  return <div style={{ position: "absolute", top: 150, right: 60, opacity: o, transform: `scale(${pop})` }}><span style={{ fontFamily: CAPF, fontSize: 92, color: v <= 10 ? "#FF4D4D" : "#FFFFFF", background: "rgba(14,16,28,0.86)", border: "6px solid #FF4D4D", padding: "6px 26px", borderRadius: 30 }}>0:{String(v).padStart(2, "0")}</span></div>; };
const DOOMK = ["CRACK", "TILT", "CARS", "BELL", "FLIP", "FURIOUS", "STOOD", "EDGE", "BED", "ROOM", "CAGE", "POCKET", "CLOUDS", "WALK", "OCEAN", "UNDER", "MAYOR", "WHISPER", "CLIMB", "STAIRS", "T40", "ROPE", "T20", "HEAD", "CRAWL", "T10", "NOPLAN", "GOOD", "YAWNED", "BIGYAWN", "STOP", "HEAVY", "YAWNBACK", "SHOOK"];
export const MBEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const night = ["NIGHT", "WAITS", "FIRST", "END"].includes(k), doom = DOOMK.includes(k);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const filt = night ? NIGHT.filt : doom ? DOOM.filt : DAY.filt;
  const B = (a: number, b: number, txt: string, x: number, top: number, o: { fs?: number; think?: boolean; shout?: boolean } = {}) => <Bubble key={txt + a} f={f} a={W(a)} b={W(b) - 3} txt={txt} x={x} top={top} {...o} />;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: filt }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 1500 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${night || doom ? 42 : 52}%, rgba(8,4,16,${night ? 0.55 : doom ? 0.4 : 0.22}) 100%)` }} />
    {cover ? null : <>
      {([["IN THIS TOWN…", 4, W(12) - 3], ["THIS MORNING", W(20), W(25) - 3, true], ["MAX", W(123), W(125) - 3], ["THE NEW KID", W(166), W(172) - 3], ["THE EAR", W(195), W(200) - 3, true]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
      <BigNum f={f} a={W(160)} b={W(162) - 3} txt="42×" sub="SENT HOME" />
      <BigNum f={f} a={W(344)} b={W(346) - 3} txt="YAWN" col="#FFFFFF" top={300} />
      {B(68, 73, "I like it!", 540, 520)}
      {B(162, 166, "TOO BORING!", 540, 480, { shout: true })}
      {B(188, 189, "CANNONBALL!", 540, 520, { shout: true, fs: 76 })}
      {B(227, 230, "GRRR!", 540, 520, { shout: true, fs: 80 })}
      {B(284, 288, "WE HAVE 60 SECONDS!", 540, 460, { shout: true, fs: 56 })}
      {B(290, 294, "(sorry… 60 seconds…)", 540, 520, { fs: 40 })}
      {B(392, 399, "(hi… i'm new…)", 540, 520, { fs: 36 })}
      {B(381, 387, "shhh… congrats.", 700, 420, { fs: 44 })}
      <Timer f={f} />
      {flash(W(189), "#FFFFFF", 7, 0.5)}{flash(W(200), "#FFFFFF", 5, 0.3)}{flash(W(232), "#FF4D4D", 6, 0.2)}{flash(W(363), "#FFFFFF", 6, 0.3)}
      {ok ? <Word f={f} k={k} /> : null}
      {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    </>}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const MBCover: React.FC = () => <MBEp still={2300} cover />;
