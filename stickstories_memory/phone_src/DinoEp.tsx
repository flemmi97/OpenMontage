import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V3, M, rb, part, tex, useFredoka, GF, CAPF, sm, lerp, ease } from "./Town";
import { SKY, skyDome, blob, grassM, asphM, walkM, softT, C } from "./Look2";
import type { Cam } from "./Look2";
import { makeRig2, pose2, runP, walkP, makeWalker, poseWalker } from "./House";
import type { Rig2, Look2, P2 } from "./House";
import { live, whip, applyCam, PostFX3, G3, face3, faceMat3, makeSign, poseSign, makeMotes, poseMotes, makeCar, Cap3, qaProbe } from "./Look3";
import type { Expr3, Post3, QAItem } from "./Look3";
import { MILO, fern, jtree, rock, rays, makeTRex, makeRaptor, poseDino, fenceT, signT } from "./DinoPrev";
import type { Dino } from "./DinoPrev";
import { DW } from "./DinoWords";

// "The fence" – episode (hero Milo, own toy T-Rex + raptors). Look v3: living camera, whip pans, name signs, faces v3, grades, auto staging QA.
const LAST = DW[DW.length - 1];
const END0 = LAST[2] + 30;
export const DINO_T = END0 + 36;
const W = (i: number) => DW[Math.max(0, Math.min(DW.length - 1, i))][1];
const BEATS: [string, number][] = [["OPEN", 0], ["FENCE", 5], ["JUNGLE", 12], ["DINOS", 17], ["RULE", 25], ["MILO", 33], ["KICK", 37], ["OVER", 45], ["KIDS", 50], ["GRANDPA", 57], ["CLIMB", 66], ["ONCE", 71],
  ["HUGE", 74], ["LEAVES", 78], ["FOG", 83], ["QUIET", 85], ["BUSHES", 92], ["RAPTORS", 96], ["TILT", 100], ["BREATHE", 111], ["BALL", 114], ["SHAKE", 125], ["BOOM", 129], ["REX", 132], ["LOOK", 138],
  ["RUN", 142], ["FERNS", 148], ["TREE", 151], ["RIVER", 155], ["BEHIND", 161], ["STEP", 167], ["HEART", 173], ["CANYON", 180], ["VINE", 190], ["BREATH", 195], ["JUMP", 199], ["MADE", 201], ["STEPOVER", 205],
  ["THINK", 216], ["THROW", 226], ["CATCH", 235], ["WALKBACK", 241], ["DROP", 245], ["WAG", 252], ["NOTEAT", 256], ["FETCH", 262], ["MORNING", 267], ["THROW2", 278], ["CAR", 284], ["NEIGHBOR", 292], ["ASK", 297]];
const WHIPK = ["JUNGLE", "HUGE", "RUN", "CANYON", "THINK", "MORNING"];
type Sh = { k: string; s: number; e: number };
const SH: Sh[] = BEATS.map(([k, wi], i) => ({ k, s: i === 0 ? 0 : W(wi) - 3, e: i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : DINO_T }));
export const DINO_CUTS = SH.slice(1).map((x) => x.s);
const WCUTS = SH.filter((x) => WHIPK.includes(x.k)).map((x) => x.s);
const B0 = (k: string) => SH.find((x) => x.k === k)!.s;
// chase layout derived from the voice timing: Milo runs at constant speed, so log/river/canyon sit exactly where their shots are
const CZ = -40, RUNV = 0.13, F_RUN = W(142) + 4, F_CAN = B0("CANYON") + 6;
const milX = (f: number) => 1 + RUNV * (Math.max(F_RUN, Math.min(F_CAN, f)) - F_RUN);
const midOf = (k: string) => { const h = SH.find((x) => x.k === k)!; return (h.s + h.e) / 2; };
const LOGX = milX(midOf("TREE")), RIVX = milX(midOf("RIVER")), CAN0 = milX(F_CAN) + 1.2, CAN1 = CAN0 + 8, CANM = (CAN0 + CAN1) / 2;
const VL = 9, VA = 0.55, VP = V3(CANM, 3.85 + VL * Math.cos(VA), CZ); // vine pivot + length + swing amplitude
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i]; return { k: h.k, i, t: f - h.s, u: Math.min(1, (f - h.s) / Math.max(1, h.e - h.s)), len: h.e - h.s }; };

// ---------------------------------------------------------------- looks
const KID1: Look2 = { skin: "#8D5A3B", hair: "#1A1A1A", shirt: "#4CC9F0", pants: "#33415C", shoe: "#FFFFFF", iris: "#3A2A1A", style: "curly" };
const KID2: Look2 = { skin: "#F2C6A0", hair: "#E8C15A", shirt: "#B388FF", pants: "#5A5A6A", shoe: "#FF4D6D", iris: "#3E6AA8", style: "bun" };
const NEIGH: Look2 = { skin: "#E7B38C", hair: "#6B4A2E", shirt: "#E9E3D6", pants: "#3B4A6A", shoe: "#3B2A1E", iris: "#4A5A7A", style: "short", beard: true, pat: "plain" };

// ---------------------------------------------------------------- world: town (z>0), fence (z=0), jungle (z<0) with chase corridor along +x at z=-40, canyon x 40..52
const corridor = (x: number, z: number) => (Math.abs(x) < 4.5 && z > -46 && z < 1) || (z > -47 && z < -33 && x > -34 && x < CAN1 + 30) || (x > CAN0 - 3 && x < CAN1 + 3) || (Math.abs(x) < 9 && z > -12 && z < 1);
const groundY = (x: number, z: number) => (x > CAN0 && x < CAN1 && z < -10 ? -24 : 0);
const buildWorld = () => { const R = new THREE.Group(); R.add(skyDome());
  const town = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), grassM()); town.rotation.x = -Math.PI / 2; town.position.z = 100; town.receiveShadow = true; R.add(town);
  const road = new THREE.Mesh(new THREE.BoxGeometry(7, 0.04, 90), asphM()); road.position.set(0, 0.02, 47); road.receiveShadow = true; R.add(road);
  [-4.8, 4.8].forEach((x) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 90), walkM()); s.position.set(x, 0.11, 47); s.receiveShadow = true; R.add(s); });
  const homes: THREE.Group[] = []; [["#FF9F6B", "#B23A48", "#3D5A80"], ["#7DD3FC", "#3D5A80", "#FF6B6B"], ["#FFD166", "#8D5A97", "#2A9D8F"], ["#F7B2D9", "#2A9D8F", "#4361EE"], ["#9BE7A0", "#B23A48", "#F4A261"], ["#C3A6FF", "#5C4B51", "#FFB4A2"]].forEach((c, i) => {
    const H = makeWalker({ w: 5, d: 4.6, col: c[0], roof: c[1], door: c[2], seed: "dh" + i }); R.add(H.g); R.add(H.blob); const sd = i % 2 ? 1 : -1;
    poseWalker(H, { x: sd * 13, z: 12 + Math.floor(i / 2) * 14, ry: sd > 0 ? -Math.PI / 2 : Math.PI / 2, legs: 0, lit: 0.3, blink: 0, A: 0 }); homes.push(H.g); });
  for (let x = -60; x <= 60; x += 4) { const p = part(R, rb(0.3, 6.4, 0.3, 0.06), M("#5A6170", 0.5), x, 3.2, 0); p.castShadow = true; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), new THREE.MeshStandardMaterial({ map: fenceT(), alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 })); mesh.position.set(0, 3.1, 0); R.add(mesh);
  part(R, rb(120, 0.18, 0.18, 0.05), M("#5A6170", 0.5), 0, 6.3, 0); part(R, rb(120, 0.18, 0.18, 0.05), M("#5A6170", 0.5), 0, 0.3, 0);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshStandardMaterial({ map: signT(), roughness: 0.5 })); sg.position.set(-2.6, 3.4, 0.08); R.add(sg);
  const jm = new THREE.MeshStandardMaterial({ color: "#3E7F34", roughness: 1 });
  const jp = (x0: number, x1: number, z0: number, z1: number) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), jm); g.rotation.x = -Math.PI / 2; g.position.set((x0 + x1) / 2, 0.015, -(z0 + z1) / 2); g.receiveShadow = true; R.add(g); };
  jp(-120, CAN0, 0, 150); jp(CAN1, 160, 0, 150); jp(CAN0, CAN1, 0, 10);
  const rockM = new THREE.MeshStandardMaterial({ color: "#9A7A5A", roughness: 1, flatShading: true });
  [CAN0 + 0.5, CAN1 - 0.5].forEach((x) => { const w = new THREE.Mesh(new THREE.BoxGeometry(1, 26, 140), rockM); w.position.set(x, -13, -80); w.receiveShadow = true; R.add(w); });
  { const w = new THREE.Mesh(new THREE.BoxGeometry(12, 26, 1), rockM); w.position.set((CAN0 + CAN1) / 2, -13, -10.5); R.add(w); }
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 140), new THREE.MeshStandardMaterial({ color: "#2B5A8A", roughness: 0.4, emissive: new THREE.Color("#12304A"), emissiveIntensity: 0.4 })); fl.rotation.x = -Math.PI / 2; fl.position.set((CAN0 + CAN1) / 2, -24, -80); R.add(fl); }
  for (let k = 0; k < 16; k++) { const z = -14 - k * 8; [CAN0 - 0.6, CAN1 + 0.6].forEach((x, q) => rock(R, x + (q ? 0.8 : -0.8) * random("cr" + k + q), z + random("cz" + k + q) * 4, 0.6 + random("cs" + k + q) * 0.9)); }
  const pathM = new THREE.MeshStandardMaterial({ color: "#8A6A44", roughness: 1 }); const dirt = (x: number, z: number, sx: number, sz: number) => { const p = new THREE.Mesh(new THREE.CircleGeometry(1, 12), pathM); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); p.scale.set(sx, sz, 1); p.receiveShadow = true; R.add(p); };
  for (let z = -2; z > -40; z -= 4) dirt(Math.sin(z * 0.2) * 0.6, z, 3, 3.6); for (let x = -6; x < CAN0; x += 4) dirt(x, CZ + Math.sin(x) * 0.4, 3.8, 3); for (let x = CAN1 + 2; x < CAN1 + 26; x += 4) dirt(x, CZ, 3.8, 3);
  for (let k = 0; k < 80; k++) { const x = -70 + random("tx" + k) * 170, z = -6 - random("tz" + k) * 110; if (corridor(x, z)) continue; jtree(R, x, z, 0.9 + random("ts" + k) * 0.6, "jt" + k); }
  for (let k = 0; k < 260; k++) { const x = -60 + random("fx" + k) * 150, z = -3 - random("fz" + k) * 100; if (corridor(x, z)) continue; fern(R, x, z, 1.0 + random("fs" + k) * 1.4, "f" + k); }
  [[-5.2, -16], [5.4, -19], [-5.6, -22], [5.6, -26], [-6, -36], [6.2, -31]].forEach(([x, z], k) => jtree(R, x, z, 1.3, "pt" + k));
  [[-3.6, -17, 4.2], [3.8, -20, 4.6], [-3.4, -24, 3.6], [5.0, -37, 2.4], [-4.0, -44, 2.6]].forEach(([x, z, s], k) => fern(R, x, z, s, "gf" + k, 11));
  for (let x = 4; x < LOGX - 3; x += 2.2) [CZ + 5.2, CZ - 5.2].forEach((z, q) => fern(R, x + q, z, 2.2, "cf" + x + q));
  for (let k = 0; k < 18; k++) { const x = -60 + random("rx" + k) * 140, z = -8 - random("rz" + k) * 90; if (corridor(x, z)) continue; rock(R, x, z, 0.6 + random("rs" + k) * 1.4); }
  const shake = fern(R, -3.4, -31.2, 1.7, "shake", 12); shake.userData.veg = 0;
  const ln = new THREE.Group(); ln.position.set(-34, 0, -95); R.add(ln); const lm = M("#5E8F7A", 0.8); part(ln, rb(10, 7, 16, 3), lm, 0, 8, 0); const lnN = new THREE.Group(); lnN.position.set(0, 10, 6); ln.add(lnN);
  const nk = part(lnN, rb(2.4, 18, 2.4, 1), lm, 0, 9, 0); nk.rotation.x = 0.35; part(lnN, rb(3, 2.2, 4, 1), lm, 0, 17, 4);
  rays(R, -4, -30, 5); rays(R, 20, -44, 4);
  // fallen log on stumps, river with stepping stones, vine tree
  const log = new THREE.Group(); R.add(log); { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 12, 12), M("#6B4C32", 0.95)); l.rotation.x = Math.PI / 2; l.position.set(LOGX, 4.0, CZ); l.castShadow = true; log.add(l);
    [CZ - 5.2, CZ + 5.2].forEach((z) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 3.6, 10), M("#5A3E28", 0.95)); s.position.set(LOGX, 1.8, z); s.castShadow = true; log.add(s); }); }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), new THREE.MeshStandardMaterial({ color: "#3A8AD8", roughness: 0.3, metalness: 0.1, emissive: new THREE.Color("#1A4A8A"), emissiveIntensity: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.set(RIVX, 0.06, CZ); R.add(water);
  [-1.6, 0, 1.6].forEach((dx, k) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.5, 9), new THREE.MeshStandardMaterial({ color: "#8E9A8A", roughness: 0.6, flatShading: true })); s.position.set(RIVX + dx, 0.2, CZ + (k - 1) * 0.5); s.castShadow = true; R.add(s); });
  { const TX = CAN1 + 6, TZ = CZ - 11; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 16, 10), M("#7A5A3C", 0.95)); tr.position.set(TX, 8, TZ); tr.castShadow = true; R.add(tr);
    const a = V3(TX, VP.y + 0.3, TZ), b = VP.clone().add(V3(-0.8, 0.3, 0)), L = a.distanceTo(b); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, L, 8), M("#7A5A3C", 0.95));
    br.position.copy(a).lerp(b, 0.5); br.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); br.castShadow = true; R.add(br); jtree(R, TX, TZ, 1.2, "vt"); }
  const vine = new THREE.Group(); vine.position.copy(VP); R.add(vine); { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, VL, 6), M("#3E7A2E", 0.9)); v.position.y = -VL / 2; vine.add(v);
    for (let k = 0; k < 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshStandardMaterial({ color: "#4DB352", side: THREE.DoubleSide })); l.position.set(0.25 * (k % 2 ? 1 : -1), -2 - k * 2, 0); l.rotation.z = (k % 2 ? -1 : 1) * 0.6; vine.add(l); } }
  // props
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), new THREE.MeshStandardMaterial({ roughness: 0.4, map: tex(256, 128, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#15131C";
    for (let k = 0; k < 12; k++) { const x = (k % 6) * 44 + (k > 5 ? 22 : 0) + 10, y = k > 5 ? 92 : 36; g.beginPath(); for (let q = 0; q < 5; q++) { const a = (q / 5) * 6.28 - 1.57; g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); } g.fill(); } }) }));
  ball.castShadow = true; R.add(ball);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 180, (g) => { g.fillStyle = "rgba(60,40,20,0.6)";
    g.beginPath(); g.ellipse(64, 120, 36, 46, 0, 0, 7); g.fill(); [[28, 40, -0.4], [64, 24, 0], [100, 40, 0.4]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 13, 34, 0, 0, 7); g.fill(); g.restore(); }); }) }));
  print.rotation.x = -Math.PI / 2; print.rotation.z = -Math.PI / 2; print.position.set(0, 0.05, CZ); R.add(print);
  const car = makeCar("#4CC9F0"); R.add(car.g); car.beam.visible = false;
  const drool = new THREE.Group(); R.add(drool); for (let k = 0; k < 9; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: "#BFE8FF", roughness: 0.1, transparent: true, opacity: 0.8 })); d.scale.y = 1.8; drool.add(d); }
  const puffs = Array.from({ length: 24 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: "#D8C6A6", transparent: true, depthWrite: false })); s.visible = false; R.add(s); return s; });
  const veg = R.children.filter((o) => o.userData.veg); const vegBox = veg.map((o) => new THREE.Box3().setFromObject(o));
  return { R, homes, ln, lnN, shake, log, vine, ball, print, car, drool, puffs, water, veg, vegBox };
};
type World = ReturnType<typeof buildWorld>;

// ---------------------------------------------------------------- helpers
const dwalk = (d: Dino, ph: number, A: number, by: number) => { d.legs[0].rotation.x = 0.5 * A * Math.sin(ph); d.legs[1].rotation.x = -0.5 * A * Math.sin(ph); d.body.position.y = by + 0.3 * A * Math.abs(Math.cos(ph)); };
const kickP = (t: number, hit: number): Partial<P2> => { const a = sm(hit - 14, hit - 2, t), b = sm(hit - 2, hit + 3, t), c = sm(hit + 6, hit + 20, t); const leg = lerp(lerp(0, 1.0, a), -1.4, b) * (1 - c * 0.85);
  return { lR: [leg, lerp(0.15, 1.1, a) * (1 - b) + 0.1], lL: [0.15, 0.1], aL: [-0.7 * a + 0.9 * b, -0.5, -0.4], aR: [0.6 * a - 0.8 * b, 0.5, -0.4], lean: -0.08 * a + 0.18 * b, twist: -0.25 * a + 0.3 * b }; };
const throwP = (t: number, rel: number): Partial<P2> => { const a = sm(rel - 14, rel - 2, t), b = sm(rel - 2, rel + 3, t); return { aR: [lerp(lerp(-0.2, 2.6, a), -2.3, b), 0.3, lerp(-0.3, -1.6, a) * (1 - b) - 0.1], aL: [lerp(-0.4, -1.2, a) * (1 - b) + 0.4 * b, -0.3, -0.5],
  twist: 0.45 * a - 0.55 * b, lean: -0.1 * a + 0.22 * b, lL: [-0.35 * a + 0.2 * b, 0.1], lR: [0.3 * a - 0.3 * b, 0.25] }; };
const climbP = (ph: number): Partial<P2> => { const s = Math.sin(ph); return { aR: [-2.7 + 0.5 * s, 0.2, -0.4 - 0.3 * Math.max(0, s)], aL: [-2.7 - 0.5 * s, -0.2, -0.4 - 0.3 * Math.max(0, -s)], lR: [-0.9 - 0.5 * s, 1.2 + 0.4 * s], lL: [-0.9 + 0.5 * s, 1.2 - 0.4 * s], lean: -0.05 }; };
const hangP = (sw: number): Partial<P2> => ({ aR: [-3.0, 0.12, -0.1], aL: [-3.0, -0.12, -0.1], lR: [-0.6 + 0.3 * sw, 0.7], lL: [-0.8 + 0.3 * sw, 0.9], lean: -0.1 });
const cheerP = (ph: number): Partial<P2> => { const s = Math.sin(ph); return { aR: [-2.9 + 0.2 * s, 0.3, -0.3], aL: [-2.9 - 0.2 * s, -0.3, -0.3], bob: 0.12 * Math.abs(s), hairV: s }; };
const arc = (a: THREE.Vector3, b: THREE.Vector3, h: number, u: number) => a.clone().lerp(b, u).add(V3(0, 4 * h * u * (1 - u), 0));
const rexX = (f: number) => milX(f) - lerp(16, 11, sm(W(161), W(167), f));
const vineTh = (f: number) => { const a = W(199) - 2, b = W(204); return f < a ? -VA : f > b ? VA : lerp(-VA, VA, ease(sm(a, b, f))); };
const MPH = (x: number) => x / 0.24, RPH = (x: number) => x / 1.8; // distance-based gait phase → no foot sliding
const vineEnd = (th: number) => V3(VP.x + VL * Math.sin(th), VP.y - VL * Math.cos(th), VP.z);

// ---------------------------------------------------------------- moods
type Mood = { sky: [string, string, string]; fog: string; fn: number; ff: number; sun: number; hemi: number; exp: number; post: Post3 };
const WARM: Post3 = { ...G3.warm, bloom: 0.35, thr: 1.6 };
const TOWN: Mood = { sky: ["#5AA8FF", "#FFC8E0", "#9AD17A"], fog: "#BFD8F2", fn: 70, ff: 280, sun: 2.6, hemi: 1.1, exp: 1.05, post: WARM };
const JUNG: Mood = { sky: ["#7FB3A0", "#CFE3C8", "#3E7F34"], fog: "#9CC2A4", fn: 14, ff: 95, sun: 2.0, hemi: 1.0, exp: 1.05, post: { ...G3.mystery, bloom: 0.4, thr: 1.55 } };
const MIST: Mood = { sky: ["#7FB3A0", "#CFE3C8", "#3E7F34"], fog: "#7FA88E", fn: 5, ff: 44, sun: 1.2, hemi: 0.9, exp: 1.0, post: { ...G3.mystery, bloom: 0.45, thr: 1.5 } };
const DANG: Mood = { sky: ["#6E7FC8", "#FFB08A", "#5E7A3A"], fog: "#C9B79A", fn: 30, ff: 170, sun: 2.4, hemi: 1.0, exp: 1.05, post: { ...G3.drama, bloom: 0.45, thr: 1.5 } };
const GOLDJ: Mood = { sky: ["#5AA8FF", "#FFC8A0", "#7FB069"], fog: "#FFD9A8", fn: 40, ff: 220, sun: 2.6, hemi: 1.1, exp: 1.05, post: WARM };

// ---------------------------------------------------------------- staging
type S = { cam: Cam; mood: Mood; push: number; shake: number; main: string[]; air?: boolean; foc?: THREE.Vector3; ex?: Expr3; sweat?: boolean; speed?: number };
type Cast = { X: World; milo: Rig2; k1: Rig2; k2: Rig2; nb: Rig2; rex: Dino; rap: Dino[]; rexTop: THREE.Object3D; sM: any; sR: any; sN: any; motes: THREE.Points };
const show = (r: Rig2, p: P2) => { pose2(r, p); const b = (r as any).sb as THREE.Mesh; b.visible = true; b.position.set(p.x, 0.05 + Math.max(0, groundY(p.x, p.z)), p.z); };
const rexHead = (rex: Dino) => rex.neck.localToWorld(V3(0, 2.3, 2.6));
const handW = (r: Rig2, i: number) => r.hand[i].getWorldPosition(V3(0, 0, 0)).add(V3(0, -0.18, 0));
const puffAt = (c: Cast, pos: THREE.Vector3, t0: number, f: number, n = 10, rad = 1.8, base = 0) => { const t = f - t0; if (t < 0 || t > 26) return; for (let q = 0; q < n; q++) { const sp = c.X.puffs[(q + base) % c.X.puffs.length]; sp.visible = true;
  const a = (q / n) * 6.28, r = rad + t * 0.16; sp.position.set(pos.x + Math.cos(a) * r, 0.5 + t * 0.03, pos.z + Math.sin(a) * r); sp.scale.setScalar(1.2 + t * 0.07); (sp.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - t / 26); } };

const stage = (c: Cast, f: number): S => {
  const { X, milo, k1, k2, nb, rex, rap } = c; const sh = shotAt(f); const { k, t, u } = sh;
  let st: S = { cam: C([0, 2, 10], [0, 2, 0], 42), mood: TOWN, push: 0.12, shake: 0, main: [] };
  const M0 = (p: P2, ex: Expr3 = "happy", sweat = false) => { show(milo, p); st.ex = ex; st.sweat = sweat; };
  const ballHand = (i = 1) => X.ball.position.copy(handW(milo, i)).add(V3(0, -0.1, 0));
  const rexP = (x: number, z: number, ry: number, o: { pitch?: number; neck?: number; tilt?: number; jaw?: number; wag?: number; walk?: number; A?: number }) => { rex.g.visible = true; poseDino(rex, x, z, ry, { ...o, f }); dwalk(rex, o.walk ?? 0, o.A ?? 0, 6.2); };
  const rapP = (q: number, x: number, z: number, ry: number, o: { tilt?: number; neck?: number; jaw?: number }) => { rap[q].g.visible = true; poseDino(rap[q], x, z, ry, { ...o, wag: 0.12, f: f + q * 9 }); dwalk(rap[q], 0, 0, 1.9); };
  const wph = f * 0.32, rph = f * 0.45;
  switch (k) {
    // ------------------------------------------------ town
    case "OPEN": { const z = lerp(16, 11, u); M0({ x: 0.6, z, ry: Math.PI, ...walkP(wph) }, "happy"); X.ball.position.set(0.9 + 0.2 * Math.sin(f * 0.3), 0.36 + Math.abs(Math.sin(f * 0.32)) * 0.5, z - 1.0);
      st = { ...st, cam: C([14, 22, 44], [1.2, 1.5, 2], 44), push: 0.25, main: ["milo"] }; break; }
    case "FENCE": M0({ x: 0.6, z: lerp(10.5, 8.5, u), ry: Math.PI, ...walkP(wph) }); X.ball.position.set(0.8, 0.36 + Math.abs(Math.sin(f * 0.32)) * 0.5, lerp(9.4, 7.4, u));
      st = { ...st, cam: C([2.2, 2.2, 19], [-0.8, 3.4, 0], 40), push: 0.3 }; break;
    case "JUNGLE": st = { ...st, cam: lcm(C([1.5, 5.5, 7], [0, 6, -30], 44), C([1.5, 11, 3], [0, 7, -34], 44), ez3(u)), push: 0.05, mood: JUNG }; break;
    case "DINOS": c.X.lnN.rotation.x = 0.08 * Math.sin(f * 0.05); st = { ...st, cam: C([-12, 9, -24], [-33, 15, -92], 40), push: 0.12, mood: JUNG }; break;
    case "RULE": st = { ...st, cam: C([-1.8, 3.2, 5.2], [-2.6, 3.4, 0], 40), push: 0.25, main: [] }; break;
    case "MILO": M0({ x: 0.4, z: 4.2, ry: 0, turn: 0.08 * Math.sin(f * 0.06), aR: [-0.5, 0.35, -1.5], aL: [0.05, -0.1, -0.2] }, "grin"); ballHand(1); X.ball.position.add(V3(0.15, 0.3, 0.3));
      st = { ...st, cam: C([1.2, 2.0, 11.5], [0.3, 3.0, 4.0], 40), push: 0.16, main: ["milo", "signM"] }; break;
    case "KICK": { const hit = W(40) + 4 - B0("KICK"); M0({ x: 0.5, z: 8, ry: Math.PI, ...kickP(t, hit) }, t > hit ? "grin" : "smug");
      if (t <= hit) X.ball.position.set(0.4, 0.36, 7.2); else { const q = Math.min(1, (t - hit) / 30); X.ball.position.set(0.4, 0.36 + 9 * q * (2 - q) * 0.9, 7.2 - 9 * q); X.ball.rotation.set(f * 0.5, 0, 0); }
      st = { ...st, cam: C([7.2, 1.7, 10.8], [0.4, 1.9, 7.4], 40), push: 0.12, main: ["milo"] }; break; }
    case "OVER": { const q = Math.min(1, t / sh.len); X.ball.position.set(0.4 - 0.4 * q, 3.5 + 6 * Math.sin(q * 2.2), 1.5 - 4 * q); X.ball.rotation.set(f * 0.4, f * 0.2, 0);
      st = { ...st, cam: C([2.6, 1.0, 3.2], [0.3, 9, 0], 50), push: 0.04, main: ["ball"] }; break; }
    case "KIDS": { const talk = t % 8 < 4 ? "grin" : "smug"; M0({ x: -0.4, z: 3.6, ry: 0.9, turn: 0.1, nod: 0.1, aR: [0.1, 0.1, -0.2], aL: [0.1, -0.1, -0.2] }, "worried");
      show(k1, { x: 1.9, z: 3.4, ry: -0.9, aR: [-0.6, 0.9, -1.2], aL: [-0.6, -0.9, -1.2], expr: "happy" }); show(k2, { x: 3.0, z: 4.6, ry: -1.0, turn: 0.15, tilt: 0.08 * Math.sin(f * 0.2), aR: [0.1, 0.1, -0.2], aL: [0.1, -0.1, -0.2] });
      face3(k1, t > 10 && t < 50 ? (talk as Expr3) : "smug", f); face3(k2, "smug", f + 13); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([1.3, 2.4, 15.5], [1.3, 2.5, 3.8], 42), push: 0.05, main: ["milo", "k1", "k2"] }; break; }
    case "GRANDPA": M0({ x: -2.4, z: 2.4, ry: 0.35, nod: 0.25, aR: [0.05, 0.1, -0.2], aL: [0.05, -0.1, -0.2] }, "sad"); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([-1.2, 2.6, 8.6], [-2.3, 2.9, 2.4], 38), push: 0.2, main: ["milo"] }; break;
    case "CLIMB": { const y = lerp(0, 4.4, ease(u)); M0({ x: 1, z: 0.62, ry: Math.PI, y, ground: false, ...climbP(f * 0.5) }, "angry"); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([3.2, 2.2, 7.5], [1, 3.0 + y * 0.6, 0.5], 42), push: 0.15, main: ["milo"], air: true }; break; }
    case "ONCE": M0({ x: 1, z: 0.1, ry: 0.25, y: 5.5, ground: false, lL: [-1.5, 1.5], lR: [-1.5, 1.5], aR: [-0.2, 0.5, -0.3], aL: [0.3, -0.4, -0.3], turn: 0.1 }, "smug");
      st = { ...st, cam: C([2.4, 6.4, 5.2], [1, 7.6, 0], 42), push: 0.12, main: ["milo"], air: true }; X.ball.position.set(0, -5, 0); break;
    // ------------------------------------------------ jungle walk
    case "HUGE": M0({ x: 0.2, z: lerp(-8, -12, u), ry: Math.PI, ...walkP(wph) }); X.ball.position.set(0, -5, 0); st = { ...st, cam: C([5, 1.6, -2], [0, 9, -26], 52), push: 0.1, mood: JUNG, main: [] }; break;
    case "LEAVES": M0({ x: 0.1, z: lerp(-15, -18.5, u), ry: Math.PI, nod: -0.25, turn: 0.3 * Math.sin(f * 0.05), ...walkP(wph) }, "happy"); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([1.4, 1.5, -25], [0, 3.0, -16], 46), push: 0.1, mood: JUNG, main: ["milo"] }; break;
    case "FOG": M0({ x: 0, z: lerp(-20, -22.5, u), ry: Math.PI, ...walkP(wph) }, "worried"); X.ball.position.set(0, -5, 0); st = { ...st, cam: C([2.6, 2.6, -14.5], [0, 2.4, -21.5], 42), push: 0.12, mood: MIST, main: ["milo"] }; break;
    case "QUIET": M0({ x: 0, z: -24, ry: Math.PI, turn: 0.55 * Math.sin(t * 0.09), nod: 0.05 }, "worried"); X.ball.position.set(0, -5, 0); st = { ...st, cam: C([0.6, 2.7, -29.5], [0, 3.0, -24], 40), push: 0.18, mood: MIST, main: ["milo"] }; break;
    case "BUSHES": X.shake.rotation.set(0.08 * Math.sin(f * 1.3), 0.1 * Math.sin(f * 0.9), 0.08 * Math.cos(f * 1.1)); X.ball.position.set(0, -5, 0); st = { ...st, cam: C([1.5, 2.4, -22], [-3.4, 1.6, -31.2], 42), push: 0.2, mood: MIST, shake: 0.03 }; break;
    case "RAPTORS": rapP(0, -2.6, -32.6, 0.6, { tilt: 0.2 }); rapP(1, -0.2, -36.5, 0.15, { tilt: -0.3 }); rapP(2, 2.1, -33.6, -0.6, { tilt: 0.25 }); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([0.4, 2.3, -21], [-0.1, 2.4, -34], 46), push: 0.04, mood: MIST, main: ["rap0", "rap1", "rap2"] }; break;
    case "TILT": { const tl = t < 14 ? 0 : 0.45 * Math.sin(Math.min(1, (t - 14) / 10) * 1.57) + 0.12 * Math.sin((t - 14) * 0.5) * sm(30, 40, t); rapP(1, -0.2, -36.5, 0.15, { tilt: tl, neck: 0.1 }); X.ball.position.set(0, -5, 0);
      const h = rap[1].neck.localToWorld(V3(0, 1.1, 0.8)); st = { ...st, cam: C([h.x + 3.4, h.y + 0.2, h.z + 4.4], [h.x + 0.2, h.y - 0.3, h.z], 40), push: 0.15, mood: MIST, main: ["rap1"] }; break; }
    case "BREATHE": M0({ x: 0, z: -26.5, ry: 0, nod: 0.05, aR: [-0.6, 0.2, -1.9], aL: [-0.6, -0.2, -1.9], sq: 1 + 0.02 * sm(0, 8, t) }, "shocked", true); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([0.35, 3.0, -22.6], [0, 3.05, -26.5], 40), push: 0.2, mood: MIST, main: ["milo"] }; break;
    case "BALL": X.ball.position.set(0.3, 0.36, CZ + 0.4); X.print.visible = true;
      st = { ...st, cam: lcm(C([0.3, 4.6, CZ + 3.2], [0.3, 0, CZ + 0.2], 44), C([0.6, 9.5, CZ + 7.5], [0.3, 0, CZ - 0.5], 44), ez3(u)), push: 0, mood: MIST, main: ["ball"] }; break;
    // ------------------------------------------------ T-Rex
    case "SHAKE": { X.print.visible = true; X.ball.position.set(0.3, 0.36 + 0.25 * Math.abs(Math.sin(f * 0.9)) * sm(0, 10, t), CZ + 0.4); M0({ x: 1.4, z: CZ + 2.0, ry: -1.9, turn: -0.3, aR: [-0.4, 0.3, -1.0], aL: [-0.4, -0.3, -1.0] }, "worried", true);
      st = { ...st, cam: C([-4.5, 2.0, CZ + 8.5], [0.7, 1.8, CZ + 1.2], 46), push: 0.1, mood: DANG, shake: 0.06, main: ["milo", "ball"] }; break; }
    case "BOOM": { const p = Math.min(2, Math.floor(t / Math.max(1, (W(132) - W(129)) / 3))); const x = -18 + p * 2.2; const ph = Math.PI / 2 + p * Math.PI; rexP(x, CZ, Math.PI / 2, { walk: ph, A: 0.9, wag: 0.2 });
      const fp = rex.legs[p % 2 ? 0 : 1].localToWorld(V3(0, -6, 0.5)); const t0 = B0("BOOM") + p * Math.round((W(132) - W(129)) / 3) + 3; puffAt(c, fp, t0, f, 10, 1.4);
      st = { ...st, cam: C([fp.x + 5, 1.0, fp.z + 6], [fp.x, 1.6, fp.z], 46), push: 0.05, mood: DANG, shake: f - t0 < 6 && f >= t0 ? 0.25 : 0.02, main: [] }; X.ball.position.set(0.3, 0.36, CZ + 0.4); X.print.visible = true; break; }
    case "REX": rexP(-11.5, CZ, Math.PI / 2, { pitch: 0.05, neck: 0.3, jaw: 0.6 * sm(8, 14, t) * (1 - sm(34, 44, t)) }); X.print.visible = true; X.ball.position.set(0.3, 0.36, CZ + 0.4);
      M0({ x: 1.2, z: CZ + 1.2, ry: -Math.PI / 2 - 0.15, lean: -0.1, aR: [-0.3, 0.3, -0.4], aL: [-0.3, -0.3, -0.4] }, "shocked", true);
      st = { ...st, cam: C([6.5, 1.1, CZ + 3.5], [-9, 9.6, CZ - 0.5], 48), push: 0.1, mood: DANG, shake: 0.05, main: ["rex"], foc: V3(-8, 10, CZ) }; break;
    case "LOOK": { rexP(-11.5, CZ, Math.PI / 2, { pitch: 0.12, neck: 0.5, tilt: 0.05 * Math.sin(f * 0.1) }); const h = rexHead(rex); X.print.visible = true; X.ball.position.set(0.3, 0.36, CZ + 0.4);
      st = { ...st, cam: C([h.x + 13, h.y - 1.2, h.z + 4.5], [h.x + 1.5, h.y, h.z], 38), push: 0.25, mood: DANG, main: ["rex"] }; break; }
    case "RUN": { const mx = milX(f); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...(t < 8 ? { lean: 0.5, aR: [-1.2, 0.2, -0.4] } : runP(MPH(mx), 1, 1)) }, "shocked", true); if (t < 6) X.ball.position.set(0.3, 0.36, CZ + 0.4); else ballHand(0);
      const rx = rexX(f); rexP(rx, CZ, Math.PI / 2, { walk: RPH(rx), A: 1, jaw: 0.3, neck: 0.25 }); st = { ...st, cam: C([mx + 8.5, 2.2, CZ + 1.2], [mx, 3.2, CZ], 46), push: 0.05, mood: DANG, speed: 0.4, main: ["milo"] }; break; }
    case "FERNS": { const mx = milX(f); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 1, 1) }, "shocked", true); ballHand(0); const rx = rexX(f); rexP(rx, CZ, Math.PI / 2, { walk: RPH(rx), A: 1, jaw: 0.3 });
      st = { ...st, cam: C([mx + 1.5, 1.9, CZ + 8.5], [mx, 2.2, CZ], 42), push: 0.03, mood: DANG, speed: 0.5, main: ["milo"] }; break; }
    case "TREE": { const mx = milX(f); const duck = sm(LOGX - 4, LOGX - 1.5, mx) * (1 - sm(LOGX + 1.5, LOGX + 4, mx)); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 1 - 0.4 * duck, 1), lean: 0.3 + 0.5 * duck, nod: 0.3 * duck, sq: 1 - 0.22 * duck }, "shocked", true); ballHand(0);
      const rx = rexX(f); rexP(rx, CZ, Math.PI / 2, { walk: RPH(rx), A: 1 }); st = { ...st, cam: C([LOGX + 4.5, 2.2, CZ + 11], [LOGX, 2.8, CZ], 42), push: 0.05, mood: DANG, main: ["milo"] }; break; }
    case "RIVER": { const mx = milX(f); const on = sm(RIVX - 2.6, RIVX - 2, mx) * (1 - sm(RIVX + 2, RIVX + 2.6, mx)); const hop = Math.abs(Math.sin((mx - RIVX + 2.4) * 1.95)) * 0.9 * on;
      M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 0.8, 1), y: 0.45 * on + hop, ground: on < 0.01, aR: [-2.2, 1.0, -0.3], aL: [0.2, -0.25, -1.4] }, "worried", true); ballHand(0);
      st = { ...st, cam: C([mx + 3.2, 1.9, CZ + 8.5], [mx - 0.4, 1.9, CZ], 44), push: 0.08, mood: DANG, main: ["milo"], air: on > 0.01 }; break; }
    case "BEHIND": { const mx = milX(f); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 1, 1) }, "shocked", true); ballHand(0); const rx = rexX(f); rexP(rx, CZ, Math.PI / 2, { walk: RPH(rx), A: 1, jaw: 0.45, neck: 0.2 });
      st = { ...st, cam: C([mx + 14, 4.5, CZ + 9], [mx - 6, 5.5, CZ], 46), push: 0.04, mood: DANG, main: ["milo", "rex"], speed: 0.3 }; break; }
    case "STEP": { const rx = rexX(f), ph = RPH(rx); rexP(rx, CZ, Math.PI / 2, { walk: ph, A: 1 }); const down = Math.abs(Math.sin(ph)) > 0.97; const mx = milX(f); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 1, 1) }, "shocked", true); ballHand(0);
      st = { ...st, cam: C([rx + 2, 0.9, CZ + 11], [rx + 0.5, 2.6, CZ], 46), push: 0.04, mood: DANG, shake: down ? 0.22 : 0.04, main: [] }; break; }
    case "HEART": { const mx = milX(f); M0({ x: mx, z: CZ, ry: Math.PI / 2, ...runP(MPH(mx), 1, 1) }, "shocked", true); ballHand(0); const rx = rexX(f); rexP(rx, CZ, Math.PI / 2, { walk: RPH(rx), A: 1, jaw: 0.3 });
      st = { ...st, cam: C([mx + 4.2, 3.0, CZ + 1.6], [mx, 3.0, CZ], 40), push: 0.03, mood: DANG, main: ["milo"] }; break; }
    case "CANYON": { const stop = Math.min(1, t / 14); M0({ x: CAN0 - 1.3, z: CZ, ry: Math.PI / 2, lean: -0.25 * (1 - stop) - 0.05, aR: [-1.6 + 0.8 * Math.sin(f * 0.7), 1.3, -0.3], aL: [-1.6 - 0.8 * Math.sin(f * 0.7), -1.3, -0.3] }, "shocked", true); ballHand(0);
      st = { ...st, cam: lcm(C([CAN0 + 3, 3.2, CZ + 7], [CAN0 - 1.3, 1.8, CZ], 44), C([CAN0 + 3.6, 4.2, CZ + 8.5], [CAN0 - 0.6, 1.2, CZ], 44), ez3(u)), push: 0.05, mood: DANG, main: ["milo"] }; break; }
    case "VINE": { X.vine.rotation.z = -VA; M0({ x: CAN0 - 1.0, z: CZ, ry: Math.PI / 2, aR: [lerp(-1.2, -3.0, sm(4, 14, t)), 0.15, -0.2], aL: [-0.3, -0.2, -0.3], turn: -0.3 }, "worried"); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([CAN0 + 3.5, 2.6, CZ + 9.5], [CAN0 - 0.9, 2.8, CZ], 42), push: 0.1, mood: DANG, main: ["milo"] }; break; }
    case "BREATH": { X.vine.rotation.z = -VA; const e = vineEnd(-VA); M0({ x: e.x + 0.1, z: CZ, ry: Math.PI / 2, y: e.y - 3.45, ground: false, ...hangP(0), lL: [0, 0.05], lR: [0, 0.05], sq: 1 + 0.03 * Math.sin(Math.min(1, t / 20) * 3.14) }, "angry");
      st = { ...st, cam: C([e.x + 3.6, e.y - 0.9, CZ + 4.2], [e.x, e.y - 1.0, CZ], 40), push: 0.15, mood: DANG, main: ["milo"], air: true }; X.ball.position.set(0, -5, 0); break; }
    case "JUMP": case "MADE": { const th = vineTh(f); X.vine.rotation.z = th; const e = vineEnd(th); const land = f >= W(204);
      if (!land) M0({ x: e.x + 0.1, z: CZ, ry: Math.PI / 2, y: e.y - 3.45, ground: false, ...hangP(Math.sin(th * 3)) }, k === "JUMP" ? "angry" : "shocked", true);
      else { const lt = f - W(204); M0({ x: CAN1 + 1.0 + Math.min(1.5, lt * 0.08), z: CZ, ry: Math.PI / 2, lean: lt < 12 ? -0.35 * Math.sin(lt * 0.5) : 0.05, y: 0.4 * (1 - sm(0, 4, lt)), aR: [-1.6 + Math.sin(lt * 0.8), 1.2, -0.3], aL: [-1.6 - Math.sin(lt * 0.8), -1.2, -0.3] }, "worried", true); }
      X.ball.position.set(0, -5, 0); st = { ...st, cam: k === "JUMP" ? C([CANM, 2.8, CZ + 22], [CANM, 2.6, CZ], 50) : C([CAN1 + 8, 2.6, CZ + 7.5], [CAN1 + 1.5, 3, CZ], 44), push: 0.06, mood: DANG, main: ["milo"], air: !land, speed: k === "JUMP" ? 0.3 : 0 }; break; }
    case "STEPOVER": { const sx = lerp(CAN0 - 12, CAN1 + 4, ease(sm(4, 40, t))); const ph = lerp(0, Math.PI, sm(4, 40, t)); rexP(sx, CZ, Math.PI / 2, { walk: Math.PI / 2 + ph, A: 1.4 * Math.sin(ph) + 0.01, neck: 0.1 });
      M0({ x: CAN1 + 9, z: CZ - 0.6, ry: -Math.PI / 2, lean: -0.15, aR: [-0.5, 0.4, -0.6], aL: [-0.5, -0.4, -0.6] }, "shocked", true); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([sx + 1, 6, CZ + 40], [sx + 1, 6.5, CZ], 54), push: 0.04, mood: DANG, main: ["rex"] }; break; }
    // ------------------------------------------------ fetch
    case "THINK": rexP(CAN1 + 4, CZ, Math.PI / 2, { neck: 0.45, jaw: 0.2 }); M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2, nod: -0.2, turn: 0.25 * Math.sin(t * 0.08), aR: [-2.0, 0.6, -2.2], aL: [0.1, -0.1, -0.2] }, "worried", true); ballHand(1);
      st = { ...st, cam: C([CAN1 + 15.6, 3.0, CZ + 2.0], [CAN1 + 19, 3.0, CZ], 40), push: 0.15, mood: GOLDJ, main: ["milo"] }; break;
    case "THROW": { const rel = W(227) + 4 - B0("THROW"); rexP(CAN1 + 4, CZ, Math.PI / 2, { neck: lerp(0.45, -0.2, sm(rel, rel + 20, t)), jaw: 0.2 }); M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2, ...throwP(t, rel) }, t > rel ? "grin" : "angry");
      if (t < rel) ballHand(1); else X.ball.position.copy(arc(V3(CAN1 + 18.6, 3.6, CZ), V3(CAN1 + 10, 12.5, CZ), 3, Math.min(1, (t - rel) / 40)));
      st = { ...st, cam: C([CAN1 + 30, 3, CZ + 9], [CAN1 + 12, 7.5, CZ], 50), push: 0.06, mood: GOLDJ, main: ["milo", "rex"] }; break; }
    case "CATCH": { const cu = sm(0, 12, t); rexP(CAN1 + 4, CZ, Math.PI / 2, { pitch: -0.35 * cu, neck: -0.25, jaw: 0.5 * (1 - sm(8, 12, t)), wag: 0.4 }); const h = rexHead(rex);
      X.ball.position.copy(t < 10 ? arc(V3(CAN1 + 10.5, 11.8, CZ), h.clone().add(V3(0.3, -0.4, 0)), 0.6, t / 10) : h.clone().add(V3(0.3, -0.5, 0)));
      st = { ...st, cam: C([h.x + 4, h.y - 3, h.z + 17], [h.x, h.y - 0.5, h.z], 40), push: 0.06, mood: GOLDJ, main: ["rex", "ball"] }; break; }
    case "WALKBACK": { const x = lerp(CAN1 + 4, CAN1 + 10, ease(u)); rexP(x, CZ, Math.PI / 2, { walk: RPH(x), A: 0.6, neck: 0.3, jaw: 0, wag: 0.4 }); X.ball.position.copy(rexHead(rex)).add(V3(0.5, -0.9, 0));
      M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2, lean: -0.1, aR: [-0.3, 0.3, -0.4], aL: [-0.3, -0.3, -0.4] }, "worried");
      st = { ...st, cam: C([CAN1 + 30, 3.5, CZ - 8], [CAN1 + 10, 7, CZ], 50), push: 0.08, mood: GOLDJ, main: ["rex", "milo"] }; break; }
    case "DROP": { const lo = sm(0, 18, t); rexP(CAN1 + 10, CZ, Math.PI / 2, { pitch: 0.42 * lo, neck: 0.55 * lo, jaw: 0.25 * sm(16, 22, t), wag: 0.5 }); const h = rexHead(rex);
      const dropT = 22; X.ball.position.copy(t < dropT ? h.clone().add(V3(0.6, -0.9, 0)) : arc(h.clone().add(V3(0.6, -0.9, 0)), V3(CAN1 + 17.8, 0.36, CZ + 0.4), 0.3, Math.min(1, (t - dropT) / 10)));
      M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2 + 0.5, turn: 0.2 }, t > dropT + 8 ? "grin" : "shocked");
      st = { ...st, cam: C([CAN1 + 24, 3, CZ + 15], [CAN1 + 17, 4.5, CZ], 44), push: 0.06, mood: GOLDJ, main: ["milo", "ball"] }; break; }
    case "WAG": rexP(CAN1 + 10, CZ, Math.PI / 2, { pitch: 0.3, neck: 0.4, wag: 0.75 }); X.ball.position.set(CAN1 + 17.8, 0.36, CZ + 0.4); M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2 + 0.5 }, "happy");
      st = { ...st, cam: C([CAN1 + 31, 2.8, CZ + 10], [CAN1 + 13, 7.2, CZ], 50), push: 0.08, mood: GOLDJ, main: ["rex", "milo"] }; break;
    case "NOTEAT": rexP(CAN1 + 10, CZ, Math.PI / 2, { pitch: 0.3, neck: 0.35, tilt: 0.25, wag: 0.6 }); X.ball.position.set(CAN1 + 17.8, 0.36, CZ + 0.4); M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2 + 0.35, turn: 0.5 * sm(10, 25, t) }, "grin");
      st = { ...st, cam: C([CAN1 + 28, 3.5, CZ - 6], [CAN1 + 10, 8.5, CZ], 50), push: 0.08, mood: GOLDJ, main: ["milo", "rex", "signR"] }; break;
    case "FETCH": { const rel = 8; M0({ x: CAN1 + 19, z: CZ, ry: -Math.PI / 2, ...throwP(t, rel) }, "grin"); const run = sm(rel + 4, rel + 40, t); const rx = lerp(CAN1 + 10, CAN1 - 18, run);
      rexP(rx, CZ, -Math.PI / 2 * sm(rel - 2, rel + 18, t) + Math.PI / 2 * (1 - sm(rel - 2, rel + 18, t)), { walk: RPH(rx), A: run > 0 ? 1 : 0, wag: 0.7 });
      if (t < rel) ballHand(1); else X.ball.position.copy(arc(V3(CAN1 + 18.6, 3.6, CZ), V3(CAN1 - 24, 0.36, CZ - 3), 9, Math.min(1, (t - rel) / 50)));
      st = { ...st, cam: C([CAN1 + 29, 3.2, CZ + 5], [lerp(CAN1 + 10, CAN1 - 2, run), 6, CZ], 50), push: 0.05, mood: GOLDJ, main: ["milo"] }; break; }
    // ------------------------------------------------ morning at the fence
    case "MORNING": { rexP(0.5, -7.5, 0, { pitch: 0.12, neck: 0.3, wag: 0.6, tilt: 0.1 * Math.sin(f * 0.08) }); M0({ x: 0.8, z: lerp(13, 6.5, u), ry: Math.PI, ...walkP(wph) }, "grin"); ballHand(1);
      st = { ...st, cam: C([4.5, 2.6, 19], [0.5, 6.5, -2], 44), push: 0.12, mood: TOWN, main: ["milo", "rex"] }; break; }
    case "THROW2": { const rel = 10; rexP(0.5, -7.5, 0, { pitch: 0.12, neck: lerp(0.3, -0.1, sm(rel, rel + 14, t)), jaw: 0.4 * sm(rel + 8, rel + 14, t) * (1 - sm(rel + 20, rel + 26, t)), wag: 0.6 }); M0({ x: 0.8, z: 5.5, ry: Math.PI, ...throwP(t, rel) }, "grin");
      if (t < rel) ballHand(1); else { const h = rexHead(rex); X.ball.position.copy(t < rel + 16 ? arc(V3(0.9, 3.6, 5.2), h.clone().add(V3(0, -0.5, 0.4)), 2, (t - rel) / 16) : h.clone().add(V3(0, -0.6, 0.4))); }
      st = { ...st, cam: C([9, 4, 19.5], [0.2, 6.8, -2], 46), push: 0.08, mood: TOWN, main: ["milo", "rex"] }; break; }
    case "CAR": { rexP(0.5, -7.5, 0, { pitch: 0.12, neck: 0.25, jaw: 0.35, wag: 0.7 }); X.car.g.visible = true; X.ball.position.set(0, -5, 0);
      const jw = rex.jaw.localToWorld(V3(0, 0.6, 3.0)); X.car.g.position.copy(jw).add(V3(0, -0.9, 0)); X.car.g.rotation.set(0.15, Math.PI / 2, 0.08 * Math.sin(f * 0.3)); X.car.g.scale.setScalar(0.62);
      M0({ x: 1.6, z: 5.0, ry: Math.PI + 0.3, nod: -0.45, aR: [-0.4, 0.3, -0.4], aL: [-0.4, -0.3, -0.4] }, "shocked");
      st = { ...st, cam: C([5.5, 2.8, 14], [0.6, 7.8, -2.5], 46), push: 0.1, mood: TOWN, main: ["rex"] }; break; }
    case "NEIGHBOR": { X.car.g.visible = true; X.car.g.scale.setScalar(1); X.car.g.position.set(-9.8, 0, 8.6); X.car.g.rotation.set(0, 0.5, 0.05);
      X.drool.visible = true; X.drool.children.forEach((d, q) => d.position.set(-9.8 + (q % 3 - 1) * 0.6, 1.6 - ((f * 0.05 + q * 0.37) % 1) * 1.5, 8.6 + 1.0 + Math.floor(q / 3) * 0.6));
      show(nb, { x: -6.4, z: 9.6, ry: 0.55, aR: [-1.2, 0.9, -1.9], aL: [-1.2, -0.9, -1.9], nod: 0.05, tilt: 0.05 * Math.sin(f * 0.2) }); face3(nb, "angry", f); X.ball.position.set(0, -5, 0);
      st = { ...st, cam: C([-3.2, 2.4, 16.5], [-6.8, 2.6, 9.0], 42), push: 0.12, mood: TOWN, main: ["nb", "signN"] }; break; }
    case "ASK": rexP(0.2, -7.5, 0, { pitch: 0.12, neck: 0.3, tilt: 0.2, wag: 0.6 }); M0({ x: 1.4, z: 1.8, ry: 0.15, ...cheerP(f * 0.3) }, "grin"); X.ball.position.copy(rexHead(rex)).add(V3(0, -0.6, 0.4));
      st = { ...st, cam: C([2.4, 3.6, 14.5], [0.6, 6.8, -1], 48), push: 0.12, mood: TOWN, main: ["milo", "rex"] }; break;
  }
  return st;
};
const lcm = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
const ez3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------------------------------------------------------------- scene
const logKick = (c: Cast, f: number) => { if (f < F_RUN || f > F_CAN + 400) return; const k = sm(LOGX - 6, LOGX + 1, rexX(f)); if (k <= 0) return; c.X.log.position.set(k * 6, 6 * k * (1 - k) * 1.6, -k * 14); };
const resetCast = (c: Cast) => { const { X } = c; [c.milo, c.k1, c.k2, c.nb].forEach((r) => { r.root.visible = false; ((r as any).sb as THREE.Mesh).visible = false; }); c.rex.g.visible = false; c.rap.forEach((r) => (r.g.visible = false));
  X.log.position.set(0, 0, 0); X.log.rotation.set(0, 0, 0); X.print.visible = false; X.car.g.visible = false; X.drool.visible = false; X.puffs.forEach((p) => (p.visible = false)); X.shake.rotation.set(0, 0, 0); X.vine.rotation.z = -VA; X.car.g.scale.setScalar(1);
  [c.sM, c.sR, c.sN].forEach((s) => (s.g.visible = false)); c.motes.visible = false; };
// Auto-clear: per shot, hide every plant/rock that the camera sits in or that stands between camera and the main subjects (union over the whole shot → nothing pops)
const CLEAR = new Map<number, Set<THREE.Object3D>>();
const targetsOf = (c: Cast, S: S, look: THREE.Vector3) => { const o: THREE.Vector3[] = [look.clone()]; const rig: Record<string, Rig2> = { milo: c.milo, k1: c.k1, k2: c.k2, nb: c.nb };
  S.main.forEach((n) => { if (rig[n]) { o.push(rig[n].neck.localToWorld(V3(0, 0.34, 0))); o.push(rig[n].root.getWorldPosition(V3(0, 0, 0)).add(V3(0, 1.2, 0))); }
    else if (n === "rex") { o.push(rexHead(c.rex)); o.push(c.rex.body.getWorldPosition(V3(0, 0, 0))); } else if (n === "ball") o.push(c.X.ball.position.clone());
    else if (n.startsWith("rap")) o.push(c.rap[+n.slice(3)].neck.localToWorld(V3(0, 1.1, 0.5))); });
  if (c.milo.root.visible && !S.main.includes("milo")) o.push(c.milo.neck.localToWorld(V3(0, 0.34, 0))); return o; };
const clearFor = (c: Cast, si: number) => { const got = CLEAR.get(si); if (got) return got; const h = SH[si], set = new Set<THREE.Object3D>(); const X = c.X; X.veg.forEach((v) => (v.visible = true));
  const ray = new THREE.Raycaster(); const L = h.e - h.s;
  for (const q of [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]) { const fq = Math.min(h.e - 1, Math.round(h.s + q * L)); resetCast(c); const S = stage(c, fq); logKick(c, fq); X.shake.visible = fq < B0("BALL"); const c3 = live(S.cam, fq - h.s, q, si * 1.7 + 1, S.push, 1);
    X.R.updateMatrixWorld(true); X.vegBox.forEach((b, i) => { if (b.clone().expandByScalar(1.4).containsPoint(c3.p)) set.add(X.veg[i]); });
    for (const tp of targetsOf(c, S, c3.l)) { const d = tp.clone().sub(c3.p), len = d.length(); ray.set(c3.p, d.normalize()); ray.far = Math.max(0.1, len - 0.3);
      for (let it = 0; it < 6; it++) { const hit = ray.intersectObjects(X.veg.filter((v) => !set.has(v)), true)[0]; if (!hit) break; let o: THREE.Object3D | null = hit.object; while (o && !o.userData.veg) o = o.parent; if (!o) break; set.add(o); } } }
  CLEAR.set(si, set); return set; };

const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.4; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const X = buildWorld(); const R = { milo: makeRig2(MILO), k1: makeRig2(KID1), k2: makeRig2(KID2), nb: makeRig2(NEIGH) };
    Object.values(R).forEach((r) => { X.R.add(r.root); (r as any).sb = blob(X.R, 0, 0, 1.6, 1.3, 0.8); });
    const rex = makeTRex(); X.R.add(rex.g); const rap = ["#E8742A", "#7A5BD8", "#2A9D8F"].map((c) => { const r = makeRaptor(c); X.R.add(r.g); return r; });
    const rexTop = new THREE.Object3D(); rexTop.position.set(0, 3.4, 1.6); rex.neck.children[1]?.add(rexTop);
    const sM = makeSign("Milo", "ball kicker", "#FF8A3D"), sR = makeSign("Rex", "good boy", "#4DB352"), sN = makeSign("Neighbor", "car owner", "#7FC8FF"); [sM, sR, sN].forEach((s) => X.R.add(s.g));
    const motes = makeMotes(160, "#FFF2B0", 0.13); X.R.add(motes);
    const sun = new THREE.DirectionalLight("#FFE2B8", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 220;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#CFE6FF", "#5A7A3A", 1.0); const rim = new THREE.DirectionalLight("#FFC9A0", 1.6);
    const cast: Cast = { X, ...R, rex, rap, rexTop, sM, sR, sN, motes };
    return { cast, sun, hemi, rim }; }, []);
  const { cast, sun, hemi, rim } = B; const { X, milo, k1, k2, nb, rex, rap, sM, sR, sN, motes } = cast;
  const sh = shotAt(f); const hide = clearFor(cast, sh.i); X.veg.forEach((v) => (v.visible = !hide.has(v)));
  resetCast(cast); const S = stage(cast, f); logKick(cast, f); X.shake.visible = f < B0("BALL");
  if (milo.root.visible) face3(milo, S.ex ?? "happy", f, S.sweat);
  const c3 = live(S.cam, sh.t, sh.u, sh.i * 1.7 + 1, S.push, 1); const w = whip(f, WCUTS);
  if (S.shake) { const a = S.shake; c3.p.add(V3(a * Math.sin(f * 2.1), a * Math.sin(f * 2.7 + 1), 0)); c3.l.add(V3(a * 0.6 * Math.sin(f * 2.3), a * 0.6 * Math.sin(f * 2.9), 0)); }
  if (sh.k === "MILO") poseSign(sM, milo, c3.p, f, B0("MILO") + 6);
  if (sh.k === "NEIGHBOR") poseSign(sN, nb, c3.p, f, B0("NEIGHBOR") + 4);
  if (sh.k === "NOTEAT") { poseSign(sR, { neck: cast.rexTop } as any, c3.p, f, B0("NOTEAT") + 8); sR.g.scale.multiplyScalar(2.2); }
  if (S.mood !== TOWN) poseMotes(motes, V3(c3.l.x, 0.3, c3.l.z), [18, 9, 18], f, "dm", 0.003);
  const md = S.mood; SKY.top.value.set(md.sky[0]); SKY.hor.value.set(md.sky[1]); SKY.bot.value.set(md.sky[2]); scene.fog = new THREE.Fog(new THREE.Color(md.fog), md.fn, md.ff);
  const sd = V3(-0.45, 0.75, 0.5).normalize(); sun.position.copy(c3.l).add(sd.multiplyScalar(80)); sun.target.position.copy(c3.l); sun.target.updateMatrixWorld(); sun.intensity = md.sun; hemi.intensity = md.hemi;
  { const back = c3.l.clone().sub(c3.p).setY(0).normalize(); rim.position.copy(c3.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(c3.l); rim.target.updateMatrixWorld(); }
  gl.toneMappingExposure = md.exp;
  applyCam(camera as THREE.PerspectiveCamera, c3, w.yaw);
  const items: QAItem[] = [{ name: "milo", obj: milo.root, head: milo.neck, feet: milo.foot }, { name: "k1", obj: k1.root, head: k1.neck }, { name: "k2", obj: k2.root, head: k2.neck }, { name: "nb", obj: nb.root, head: nb.neck },
    { name: "rex", obj: rex.g, head: cast.rexTop }, ...rap.map((r, q) => ({ name: "rap" + q, obj: r.g, head: r.neck })), { name: "ball", obj: X.ball }, { name: "signM", obj: sM.g }, { name: "signR", obj: sR.g }, { name: "signN", obj: sN.g }];
  items.forEach((it) => { it.main = S.main.includes(it.name); if (it.name === "milo" && S.air) (it as any).air = true; });
  qaProbe(f, camera as THREE.PerspectiveCamera, X.R, items, [...X.homes, X.log], groundY);
  const foc = S.foc ?? (S.main.includes("milo") ? milo.neck.getWorldPosition(V3(0, 0, 0)) : S.main.includes("rex") ? rexHead(rex) : c3.l);
  const post: Post3 = { ...md.post, focus: c3.p.distanceTo(foc), blur: w.blur };
  return (<><primitive object={hemi} /><primitive object={sun} /><primitive object={sun.target} /><primitive object={rim} /><primitive object={rim.target} /><primitive object={X.R} /><PostFX3 p={post} f={f} /></>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["fence", "jungle", "dinosaurs", "milo", "football", "ball", "grandpa", "raptors", "footprint", "t-rex", "canyon", "vine", "fetch", "car", "morning", "huge", "fog", "tail"]);
const REDW = new Set(["never", "ever", "boom", "ran", "jumped", "barely", "eat", "not", "breathe", "quiet", "shaking", "gone"]);
const Word: React.FC<{ f: number }> = ({ f }) => {
  let i = -1; for (let q = 0; q < DW.length; q++) if (f >= DW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = DW[i], nxt = i + 1 < DW.length ? DW[i + 1][1] : DINO_T, cutN = [...DINO_CUTS, DINO_T].find((c) => c > s) ?? DINO_T; const end = Math.min(nxt, DW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); return <Cap3 txt={txt} t={f - s} col={REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#FFD23A" : "#FFFFFF"} />;
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 48, color: red ? "#FFFFFF" : "#14141C", background: red ? "#C81E2E" : "#FFD23A", border: "5px solid #14141C", padding: "8px 30px", borderRadius: 40 }}>{txt}</span></div>; };
const Burst: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; col: string; bg: string; s?: number }> = ({ f, a, txt, x, y, rot, col, bg, s = 1 }) => {
  const t = f - a; if (t < 0 || t > 20) return null; const sc = (t < 4 ? lerp(0.3, 1.15, t / 4) : t < 8 ? lerp(1.15, 1, (t - 4) / 4) : 1) * s, o = 1 - sm(14, 20, t);
  const pts = Array.from({ length: 24 }, (_, k) => { const a2 = (k / 24) * Math.PI * 2, r = k % 2 ? 150 : 215; return `${300 + Math.cos(a2) * r * 1.25},${220 + Math.sin(a2) * r * 0.85}`; }).join(" ");
  return (<div style={{ position: "absolute", left: x - 300, top: y - 220, width: 600, height: 440, transform: `rotate(${rot}deg) scale(${sc})`, opacity: o }}>
    <svg width="600" height="440" style={{ position: "absolute", inset: 0 }}><polygon points={pts} fill={bg} stroke="#121018" strokeWidth="12" strokeLinejoin="round" /></svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAPF, fontSize: txt.length > 6 ? 110 : 140, color: col, WebkitTextStroke: "14px #121018", paintOrder: "stroke fill" }}>{txt}</div></div>);
};
const Speed: React.FC<{ f: number; o: number }> = ({ f, o }) => { if (o <= 0) return null; return <AbsoluteFill style={{ opacity: o }}>{Array.from({ length: 12 }, (_, q) => { const y = random(`sy${q}`) * 1920, x = ((random(`sxx${q}`) * 1400 - f * 60 * (0.6 + random(`sv${q}`))) % 1400 + 1400) % 1400 - 160;
  return <div key={q} style={{ position: "absolute", top: y, left: x, width: 160 + random(`sw${q}`) * 220, height: 5, background: "rgba(255,255,255,0.45)", borderRadius: 3 }} />; })}</AbsoluteFill>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 74, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>WHAT SHOULD HE<br />BRING BACK?</span></div>; };
const DownArrow: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), y = 10 * Math.sin(f * 0.35);
  return <div style={{ position: "absolute", top: 1180 + y, left: 0, right: 0, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", fontFamily: CAPF, fontSize: 60, color: "#14141C", background: "#FFD23A", border: "6px solid #14141C", padding: "10px 34px", borderRadius: 40 }}>WRITE A COMMENT</div>
    <svg style={{ display: "block", margin: "16px auto 0" }} width="140" height="120" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#FFD23A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg></div>; };
const HeartPulse: React.FC<{ f: number; on: boolean }> = ({ f, on }) => { if (!on) return null; const p = Math.pow(Math.max(0, Math.sin(f * 0.5)), 8); return <AbsoluteFill style={{ boxShadow: `inset 0 0 ${120 + 120 * p}px rgba(220,30,50,${0.25 + 0.35 * p})` }} />; };

export const DinoEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const bt = Math.round((W(132) - W(129)) / 3), endO = sm(END0, END0 + 30, f);
  const speed = ["RUN", "FERNS", "BEHIND", "HEART"].includes(k) ? 0.45 : k === "JUMP" ? 0.35 : 0;
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><EpScene f={f} /></ThreeCanvas> : null}
    {cover ? null : <><Speed f={f} o={speed} /><HeartPulse f={f} on={k === "HEART"} /></>}
    {cover ? null : <><Chip f={f} a={W(25)} b={W(33) - 3} txt="RULE #1: NEVER CROSS THE FENCE" red /><Chip f={f} a={W(57)} b={W(66) - 3} txt="A PRESENT FROM GRANDPA" /><Chip f={f} a={W(284)} b={W(292) - 3} txt="THE NEIGHBOR'S CAR" /></>}
    {cover ? null : <>{[0, 1, 2].map((q) => <Burst key={q} f={f} a={B0("BOOM") + q * bt + 3} txt="BOOM!" x={[300, 780, 540][q]} y={[520, 640, 420][q]} rot={[-8, 7, -3][q]} col="#FFE14D" bg={["#FF7B39", "#FF4D3D", "#C81E2E"][q]} s={[0.8, 0.95, 1.2][q]} />)}
      <Ask f={f} a={W(297)} b={DINO_T} /><DownArrow f={f} a={W(303)} b={END0 + 20} /></>}
    {[0, 1, 2].map((q) => <React.Fragment key={q}>{flash(B0("BOOM") + q * bt + 3, "#FFFFFF", 5, 0.25)}</React.Fragment>)}
    {ok && !cover ? <Word f={f} /> : null}
    {cover ? <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 104, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>NEVER CROSS<br /><span style={{ color: "#FF4D4D" }}>THE FENCE</span></span></div> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const DinoCover: React.FC = () => <DinoEp still={1310} cover />;
