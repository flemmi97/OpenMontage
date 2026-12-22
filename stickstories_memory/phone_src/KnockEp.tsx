import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V3, M, rb, part, useFredoka, GF, CAPF, sm, lerp, ease } from "./Town";
import { SKY, blob, C, lc } from "./Look2";
import type { Cam } from "./Look2";
import { pose2, walkP, runP } from "./House";
import type { Rig2, Look2, P2 } from "./House";
import { live, whip, applyCam, PostFX3, G3, faceMat3, makeSign, poseSign, makeMotes, poseMotes, Cap3, qaProbe } from "./Look3";
import type { Expr3, Post3, QAItem } from "./Look3";
import { makeRig4 } from "./Skel4";
import { buildKnock, makeDog4, poseDog4, front7, addMud } from "./KnockSet";
import type { Dog4, DogP, KWorld } from "./KnockSet";
import { KW } from "./KnockWords";

// "Never open the door after 9" – Knockers episode (hero Theo). Look/Animation v4.
// Hidden clues: narrator T has NO shadow, never blinks, mirrored 7 on the hoodie, muddy shoes; Biscuit keeps away from him.
const LAST = KW[KW.length - 1];
const END0 = LAST[2] + 26;
export const KNOCK_T = END0 + 34;
const W = (i: number) => KW[Math.max(0, Math.min(KW.length - 1, i))][1];
const BEATS: [string, number][] = [["HOOK", 0], ["CLOCK0", 7], ["FIST", 11], ["MIRROR", 15], ["STREET", 19], ["FACE", 23], ["VOICE", 25], ["HOODIE", 27], ["LETIN", 29], ["PLACE", 35], ["BAKER", 39], ["SALT", 44], ["TEACH", 51], ["SMILE", 55], ["ALLDAY", 58], ["BLINK", 60],
  ["THREE", 64], ["DOGS", 73], ["FORGET", 77], ["SHADOW", 83], ["THEO", 89], ["ALONE", 93], ["C858", 100], ["LOCKD", 101], ["LOCKW", 105], ["FLAP", 109], ["NOCAT", 115], ["NINE", 120], ["KNOCK", 122], ["TIPTOE", 125], ["PEEP", 130], ["MUDDY", 134], ["PLEASE", 138], ["INSIDE", 144],
  ["NICE", 149], ["ASKDOG", 155], ["BISC", 159], ["LUCKY", 160], ["ASKBED", 163], ["QUIET", 167], ["CARD", 171], ["SHY", 176], ["NOBODY", 185], ["HAND", 191], ["NOWYOU", 199], ["WRITE", 203], ["EASY", 208], ["IWROTE", 209], ["FORGOT", 213],
  ["GROWL", 216], ["GETHIM", 222], ["NOTDOOR", 228], ["ATME", 235], ["LIGHT", 240], ["CHAIR", 245], ["LAMP", 250], ["DOGSH", 255], ["DOWN", 259], ["OH", 262], ["REMEM", 263], ["NIGHTB", 267], ["NINE2", 270], ["COLD", 272], ["MUDP", 274], ["SLAM", 276], ["ME", 278],
  ["PLEASE2", 283], ["BOY", 285], ["NAME", 293], ["DONT", 300], ["TELL", 304], ["CLUES", 308], ["HOWMANY", 317], ["WRITEC", 322]];
const WHIPK = ["STREET", "BAKER", "THREE", "THEO", "NICE", "GROWL", "NIGHTB", "CLUES"];
type Sh = { k: string; s: number; e: number };
const SH: Sh[] = BEATS.map(([k, wi], i) => ({ k, s: i === 0 ? 0 : W(wi) - 3, e: i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : KNOCK_T }));
export const KNOCK_CUTS = SH.slice(1).map((x) => x.s);
const WCUTS = SH.filter((x) => WHIPK.includes(x.k)).map((x) => x.s);
const B0 = (k: string) => SH.find((x) => x.k === k)!.s;
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i]; return { i, k: h.k, t: f - h.s, u: Math.min(1, (f - h.s) / Math.max(1, h.e - h.s)) }; };

const THEO: Look2 = { skin: "#F0BE94", hair: "#C98A3A", shirt: "#23A39B", pants: "#3A4668", shoe: "#F2F2F2", iris: "#3A7AB8", bolt: "#FFD23F", style: "curly" };
const BAKER: Look2 = { skin: "#E3A67C", hair: "#5A3A22", shirt: "#F4F1EA", pants: "#5A6B8A", shoe: "#3A2A22", iris: "#5A3A1E", pat: "plain", style: "short" };
const TEACH: Look2 = { skin: "#C98B5E", hair: "#2B1D1A", shirt: "#8A5BD8", pants: "#3A3050", shoe: "#D7263D", iris: "#3E7A46", style: "bun", pat: "plain" };
const NB1: Look2 = { skin: "#F2C9A0", hair: "#B23A2A", shirt: "#E8742A", pants: "#4A5F7A", shoe: "#2A2F3C", iris: "#3E7A46", style: "short", pat: "stripe" };

type Cast = { X: KWorld; T: Rig2; M: Rig2; C: Rig2; b1: Rig2; b2: Rig2; t1: Rig2; t2: Rig2; n1: Rig2; dog: Dog4; tears: THREE.Mesh[]; bl: Map<Rig2, THREE.Mesh>; dogB: THREE.Mesh; key: THREE.Vector3 };
const noShadow = (r: Rig2) => r.root.traverse((o) => { o.castShadow = false; });
type Grade = { sky: [string, string, string]; fog: string; fn: number; ff: number; moon: number; room: number; hemi: number; hemiC: [string, string]; fill: number; fillC: string; exp: number; post: Post3; roomAt: number[]; roomTo: number[]; roomC: string; pt: number; ptAt: number[] };
const NG: [string, string, string] = ["#0E1650", "#4A46A8", "#1E1C48"];
const BASE: Grade = { sky: NG, fog: "#34377E", fn: 22, ff: 95, moon: 1.5, room: 2.3, hemi: 0.75, hemiC: ["#A9B4FF", "#5A4A6A"], fill: 0.7, fillC: "#FFE2C0", exp: 1.0, post: G3.night, roomAt: [-4.6, 4.1, 2.6], roomTo: [-4.6, 0, -1.2], roomC: "#FFD9A0", pt: 4, ptAt: [1.5, 3.4, 0.4] };
const INSIDE: Grade = { ...BASE, hemi: 0.85, hemiC: ["#FFE9CC", "#8A5A3A"], fill: 0.75, post: { ...G3.warm, bloom: 0.45, thr: 1.35 } };
const DIM: Grade = { ...INSIDE, room: 0.75, hemi: 0.48, fill: 0.42, hemiC: ["#B9B4E8", "#5A3A4A"], post: { ...G3.mystery, bloom: 0.55, thr: 1.25 } };
const DAY: Grade = { ...BASE, sky: ["#3C8DF0", "#CFE9FF", "#7FB069"], fog: "#CFE6F6", hemi: 1.0, hemiC: ["#FFFFFF", "#B08A6A"], moon: 0, room: 2.4, pt: 0, fill: 0.7, post: { ...G3.warm, bloom: 0.3, thr: 1.5 } };
type S = { cam: Cam; main: string[]; g: Grade; push: number; foc?: THREE.Vector3; shake?: number; head?: THREE.Object3D };

const PI2 = Math.PI / 2;
const knockA = (t: number): [number, number, number] => { const c = t % 13, h = c < 3 ? c / 3 : c < 5 ? 1 - (c - 3) / 2 : 0; return [-1.62 - 0.12 * h, 0.05, -0.75 + 0.62 * h]; };
const mixA = (a: any, b: any, q: number): any => [0, 1, 2].map((i) => lerp(a[i], b[i], q));
const DOWNP: P2["aL"] = [0.05, -0.1, -0.2];

const resetCast = (c: Cast) => { [c.T, c.M, c.C, c.b1, c.b2, c.t1, c.t2, c.n1].forEach((r) => { r.root.visible = false; }); c.bl.forEach((b) => (b.visible = false)); c.dog.g.visible = false; c.dogB.visible = false; c.tears.forEach((q) => (q.visible = false));
  const X = c.X; X.out.visible = true; X.inn.visible = true; X.frontW.visible = true; X.sideW.visible = true; X.roofG.visible = true; X.ceil.visible = true; X.R.children.forEach((o) => { if (o.userData.keep) o.visible = true; }); X.bushF.visible = true; X.homes[0].visible = X.trees[0].visible = X.trees[2].visible = X.lamps[0].visible = true; X.pudG.visible = false; X.fLamp.visible = false; X.chair.visible = true; X.couch.visible = X.sideT.visible = true;
  X.door.rotation.set(0, 0, 0); X.door.visible = true; X.bolt.position.z = 1.18; X.lock.rotation.x = 0; X.card.visible = false; X.lid.rotation.y = 0; X.salt.visible = false; X.grains.forEach((g) => (g.visible = false)); X.bed.visible = X.bak.visible = X.cls.visible = false; X.poster.visible = false; X.clock.set(8, 40, 0); X.shadeM.emissiveIntensity = 1.2; X.swk.rotation.z = 0.25; X.puddle.visible = true; };

const stage = (c: Cast, f: number): S => {
  const { k, t, u } = shotAt(f), X = c.X; let st: S = { cam: C([0, 2, 9], [0, 1.8, 0], 40), main: [], g: BASE, push: 0.1 };
  const put = (r: Rig2, p: P2, e: Expr3 = "happy", o: { sweat?: boolean; blink?: boolean } = {}) => { pose2(r, p); const ghost = r === c.T || r === c.b2 || r === c.t2; const sd = (r.root.id * 37) % 100, bk = !ghost && o.blink !== false && (f + sd * 7) % 96 < 3 && e !== "tired" && e !== "shocked"; r.face.material = faceMat3(r.look.iris, e, bk, !!o.sweat);
    const b = c.bl.get(r); if (b && !ghost && !p.rx) { b.visible = true; b.position.set(p.x, (p.y ?? 0) + 0.03, p.z); } };
  const T = (p: P2, e?: Expr3, o?: any) => put(c.T, p, e, o), Mu = (p: P2, e?: Expr3, o?: any) => put(c.M, p, e, o);
  const D = (p: Omit<DogP, "f">) => { poseDog4(c.dog, { ...p, f }); c.dog.g.position.y = p.x < 0 && p.x > -10 ? 0.05 : 0; c.dog.g.updateMatrixWorld(true); c.dogB.visible = true; c.dogB.position.set(p.x, c.dog.g.position.y + 0.03, p.z); c.dogB.rotation.z = p.ry; };
  const cry = (r: Rig2) => c.tears.forEach((q, i) => { const ph = ((f * 0.028 + i * 0.27) % 1); q.visible = true; r.neck.add(q); q.position.set((i % 2 ? 1 : -1) * 0.12, 0.27 - 0.19 * ph, 0.335); q.scale.set(0.026, 0.04, 0.018).multiplyScalar(Math.min(1, ph * 6) * (1 - sm(0.85, 1, ph))); });
  const cut = () => { X.frontW.visible = false; X.sideW.visible = false; X.roofG.visible = false; X.bushF.visible = false; X.homes[0].visible = X.trees[0].visible = X.trees[2].visible = false; }; // open towards +z
  const room = () => { X.roofG.visible = X.sideW.visible = X.out.visible = X.bushF.visible = false; };
  const only = (g: THREE.Object3D) => { X.out.visible = X.inn.visible = X.frontW.visible = X.sideW.visible = X.roofG.visible = X.ceil.visible = X.door.visible = X.bushF.visible = false; X.R.children.forEach((o) => { if (o.userData.keep) o.visible = false; }); g.visible = true; };
  const Y = 0.05, PY = 0.1; // inside floor / porch
  const Tdoor = (a: Partial<P2> = {}): P2 => ({ x: -1.05, z: 0, y: Y, ry: PI2, ...a }); const Mdoor = (a: Partial<P2> = {}): P2 => ({ x: 1.1, z: 0, y: PY, ry: -PI2, ...a });
  const SPLIT = (z = 9.6, fov = 38, x = 0, y = 1.95) => C([x, y + 0.15, z], [x, y, 0], fov);
  const peep = (fov = 58) => C([0.35, 2.3, 0], [2.4, 2.0, 0], fov);
  const intruder = (f2: number) => Mu({ ...Mdoor({ x: 1.35 }), lean: 0.05, ...(f2 ? {} : {}) }, "sad", { blink: true });

  switch (k) {
    case "HOOK": Mu(Mdoor({ x: 0.98, aR: knockA(t), aL: DOWNP, lean: 0.04 }), "sad"); st = { ...st, main: ["M"], cam: lc(C([7.6, 3.3, 4.4], [0.5, 1.8, 0], 40), C([5.7, 2.8, 3.2], [0.5, 1.85, 0], 40), ease(u)), push: 0.05 }; break;
    case "CLOCK0": case "NINE2": room(); X.clock.set(9, 0, (t * 2) % 60); st = { ...st, g: DIM, cam: C([-2.9, 3.0, 1.2], [-2.9, 3.0, -3.8], 30), foc: V3(-2.9, 3, -3.7), push: 0.18 }; break;
    case "FIST": Mu(Mdoor({ x: 0.98, aR: knockA(t), aL: DOWNP }), "sad"); st = { ...st, main: ["M"], cam: C([1.0, 2.3, 6.4], [0.55, 1.85, 0], 34), push: 0.12 }; cut(); break;
    case "MIRROR": cut(); T(Tdoor({ aR: [-0.2, 0.1, -0.5] }), "shocked"); put(c.C, Mdoor({}), "grin", { blink: false }); st = { ...st, main: ["T", "C"], cam: SPLIT(9.2, 38), push: 0.1 }; break;
    case "STREET": X.trees[0].visible = X.lamps[0].visible = false; put(c.b2, { x: 1.4, z: -13, ry: -PI2, y: 0.14 }, "smug"); put(c.t2, { x: 1.4, z: 13, ry: -PI2, y: 0.14 }, "smug"); Mu(Mdoor({ x: 1.4 }), "sad"); put(c.n1, { x: 19.6, z: 0, y: 0.14, ry: PI2 }, "smug"); st = { ...st, main: ["M"], cam: lc(C([14, 7.2, 19], [0.6, 1.4, -4], 46), C([12.8, 6.2, 17], [0.6, 1.4, -4], 46), u), push: 0.05 }; break;
    case "FACE": put(c.b1, { x: 7.95, z: 5.3, y: 0.1, ry: PI2 - 0.12 }, "worried"); put(c.b2, { x: 7.95, z: 3.3, y: 0.1, ry: PI2 + 0.12 }, "smug"); st = { ...st, main: ["b1", "b2"], cam: C([18.6, 2.6, 4.3], [8, 1.75, 4.3], 38) }; break;
    case "VOICE": { const mo = Math.floor(t / 4) % 2 ? "happy" : "shocked"; put(c.t1, { x: 7.95, z: 5.3, y: 0.1, ry: PI2 - 0.12, aR: [-0.7, 0.35, -1.7] }, mo as Expr3); put(c.t2, { x: 7.95, z: 3.3, y: 0.1, ry: PI2 + 0.12, aR: [-0.7, 0.35, -1.7] }, mo as Expr3); st = { ...st, main: ["t1", "t2"], cam: C([18.6, 2.6, 4.3], [8, 1.75, 4.3], 38) }; break; }
    case "HOODIE": put(c.C, { x: 7.95, z: 5.3, y: 0.1, ry: PI2 }, "worried"); T({ x: 7.95, z: 3.3, y: 0.1, ry: PI2 }, "smug"); st = { ...st, main: ["C", "T"], cam: C([17.6, 2.2, 4.3], [8, 1.6, 4.3], 38) }; break;
    case "LETIN": X.door.rotation.y = -1.5 * ease(sm(0.05, 0.7, u)); put(c.b1, { x: -1.7, z: 0.1, y: Y, ry: PI2, aR: [-0.7, 0.2, -0.6] }, "happy"); put(c.b2, Mdoor({ x: 1.35 }), "grin"); st = { ...st, main: ["b2", "b1"], cam: C([-5.6, 2.9, 2.0], [0.4, 1.85, 0.1], 40) }; break;
    case "PLACE": { const step = sm(0, 0.45, u); X.door.rotation.y = -1.5 * (1 - sm(0.47, 0.57, u)); const up = ease(sm(0.57, 0.68, u)); put(c.b2, { x: lerp(1.0, -2.4, step), z: 0, y: Y, ry: lerp(-PI2, PI2, sm(0.38, 0.48, u)), ...(u < 0.45 ? walkP(t * 0.35, 0.9) : {}) }, "grin"); const out = sm(0.05, 0.4, u); put(c.b1, { x: lerp(1.7, 2.7, out), z: lerp(-1.5, 0.3, out), y: PY, ry: -PI2, aR: mixA(DOWNP, [-1.9 + 0.3 * Math.sin(t * 0.6), 0.2, -0.6], up), aL: mixA(DOWNP, [-1.9 - 0.3 * Math.sin(t * 0.6), -0.2, -0.6], up), turn: 0.9 * sm(0.75, 0.9, u) }, "shocked");
      st = { ...st, main: ["b1"], cam: C([9.4, 3.2, 5.0], [1.2, 1.7, 0.4], 38) }; break; }
    case "BAKER": X.door.rotation.y = -1.5 * ease(sm(0.1, 0.65, u)); put(c.b1, { x: -1.3, z: 0.1, y: Y, ry: PI2, aL: [-0.9, -0.2, -0.5] }, u > 0.5 ? "shocked" : "happy"); put(c.b2, Mdoor({ x: 1.5, z: 0.35 }), "grin"); st = { ...st, main: ["b1"], cam: C([6.0, 2.7, -3.2], [-0.4, 1.85, 0.1], 38) }; break;
    case "SALT": { only(X.bak); put(c.b2, { x: 0, z: -60.1, y: Y, ry: 0, aR: [-1.45 - 0.15 * Math.sin(t * 0.9), 0.18, -0.55], aL: [-0.6, -0.2, -0.7], nod: 0.12 }, "grin"); c.b2.hand[1].updateMatrixWorld(true); const h = c.b2.hand[1].localToWorld(V3(0, -0.12, 0.18)); X.salt.visible = true; X.salt.position.copy(h); X.salt.rotation.set(2.5 + 0.2 * Math.sin(t * 0.9), 0, 0.15);
      X.grains.forEach((g, i) => { const ph = (t * 0.055 + random("gr" + i)) % 1; g.visible = true; g.position.set(h.x + (random("gx" + i) - 0.5) * 0.34, lerp(h.y - 0.25, 1.62, ph * ph), h.z + 0.1 + (random("gz" + i) - 0.5) * 0.3); }); st = { ...st, main: ["b2"], g: { ...DAY, roomAt: [-3, 6, -54], roomTo: [0, 1, -60] }, cam: C([1.0, 3.0, -52.4], [0, 1.95, -59.8], 36) }; break; }
    case "TEACH": X.door.rotation.y = -1.5 * ease(sm(0.1, 0.65, u)); put(c.t1, { x: -1.3, z: 0.1, y: Y, ry: PI2, aL: [-0.9, -0.2, -0.5] }, u > 0.5 ? "shocked" : "happy"); put(c.t2, Mdoor({ x: 1.5, z: 0.35 }), "grin"); st = { ...st, main: ["t1"], cam: C([6.0, 2.7, -3.2], [-0.4, 1.85, 0.1], 38) }; break;
    case "SMILE": case "ALLDAY": case "BLINK": { only(X.cls); const w = k === "ALLDAY"; X.cc.set(w ? lerp(9, 17, u) : 9, w ? (lerp(0, 480, u) % 60) : 0, 0); put(c.t2, { x: 40, z: -60, y: Y, ry: 0, tilt: k === "BLINK" ? 0.12 * ease(u) : 0.04 }, "grin"); const dk = w ? sm(0.4, 1, u) : k === "BLINK" ? 1 : 0; const g: Grade = { ...DAY, roomAt: [37, 6, -54], roomTo: [40, 1, -60], room: lerp(2.4, 0.9, dk), hemi: lerp(1, 0.55, dk), fill: lerp(0.7, 0.45, dk), roomC: dk > 0.4 ? "#FFB070" : "#FFE9CC", post: dk > 0.5 ? { ...G3.drama, bloom: 0.35 } : DAY.post };
      st = { ...st, g, main: ["t2"], cam: k === "BLINK" ? C([40.2, 2.4, -55.9], [40, 2.2, -60], 28) : w ? C([40.6, 2.9, -50.6], [40.35, 2.75, -60.5], 38) : C([39.4, 2.5, -52.6], [40, 2.1, -60], 36), push: k === "BLINK" ? 0.12 : 0.08 }; break; }
    case "THREE": room(); X.poster.visible = true; X.chair.visible = false; T({ x: -5.85, z: -2.1, y: Y, ry: -0.25, aR: [-1.15, -0.75, -0.25], turn: 0.15 }, "happy"); X.sideT.visible = false; X.couch.visible = false; st = { ...st, g: INSIDE, main: ["T"], cam: C([-6.6, 2.3, 5.6], [-6.6, 1.95, -3], 38), push: 0.1 }; break;
    case "DOGS": put(c.b2, { x: 8, z: 1.55, y: 0.09, ry: Math.PI, lean: -0.2, aL: [-1.3, -0.3, -0.9], aR: [-1.3, 0.3, -0.9] }, "worried"); D({ x: 8, z: -0.75, ry: 0, growl: 1, bark: Math.max(0, Math.sin(t * 0.75)) }); st = { ...st, main: ["b2", "dog"], cam: C([18.8, 2.4, 0.5], [8, 1.45, 0.5], 38) }; break;
    case "FORGET": put(c.b2, { x: 8, z: 4.3, y: 0.09, ry: PI2, aR: [-2.55 + 0.12 * Math.sin(t * 0.7), 0.35, -1.75], tilt: 0.16 }, "worried"); st = { ...st, main: ["b2"], cam: C([15, 2.5, 4.1], [8, 1.95, 4.3], 34) }; break;
    case "SHADOW": put(c.b1, { x: 8.3, z: 3.4, y: 0.09, ry: PI2 }, "worried"); put(c.b2, { x: 8.3, z: 5.4, y: 0.09, ry: PI2 }, "smug"); st = { ...st, main: ["b1", "b2"], cam: C([18, 7.6, 4.4], [9.4, 0.6, 4.4], 38), g: { ...BASE, moon: 0.1, room: 5, roomAt: [3.2, 5.8, 4.4], roomTo: [11, 0, 4.4], hemi: 0.75, fill: 1.1 } }; break;
    case "THEO": room(); X.chair.visible = false; T({ x: -4.9, z: -2.05, y: Y, ry: 0.1, aR: [-2.55 + 0.3 * Math.sin(t * 0.4), 0.5, -0.45] }, "happy"); D({ x: -6.75, z: -0.9, ry: 0.9, sit: 1, growl: 0.12, turn: 0.1 }); st = { ...st, g: INSIDE, main: ["T"], cam: C([-5.3, 2.4, 7.2], [-5.3, 2.05, -2.2], 38), push: 0.08 }; break;
    case "ALONE": room(); X.chair.visible = false; T({ x: -5.0, z: -0.9, y: Y, ry: 0.2, turn: 0.4 * Math.sin(t * 0.07) }, "smug"); D({ x: -7.3, z: 0.1, ry: 1.2, sit: 1 }); st = { ...st, g: INSIDE, main: ["T", "dog"], cam: C([-6.0, 2.9, 9.8], [-6.0, 1.55, -1.5], 40), push: 0.1 }; break;
    case "C858": room(); X.clock.set(8, 58, (t * 2) % 60); st = { ...st, g: INSIDE, cam: C([-2.9, 3.0, 1.2], [-2.9, 3.0, -3.8], 30), foc: V3(-2.9, 3, -3.7), push: 0.15 }; break;
    case "LOCKD": { cut(); const q = ease(sm(0.35, 0.65, u)); X.bolt.position.z = 1.18 + 0.2 * q; T(Tdoor({ x: -1.12, z: 0.3, ry: PI2 - 0.05, turn: -0.35, aR: [-1.55, 0.05, -0.15 - 0.1 * q], aL: DOWNP }), "worried"); st = { ...st, g: INSIDE, main: ["T"], cam: C([-1.5, 2.4, 6.4], [-0.75, 1.9, 0.2], 36) }; break; }
    case "LOCKW": room(); X.frontW.visible = false; X.lock.rotation.x = 1.4 * ease(sm(0.3, 0.7, u)); T({ x: -1.15, z: -2.45, y: Y, ry: PI2, turn: -0.4, aR: [-1.4, -0.05, -0.2], aL: [-1.4, 0.05, -0.2] }, "worried"); st = { ...st, g: INSIDE, main: ["T"], cam: C([-2.2, 2.4, 3.8], [-0.8, 1.95, -2.4], 38) }; break;
    case "FLAP": { room(); const bx = 0.05 * Math.exp(-Math.max(0, t - 14) / 6) * Math.sin(t * 0.9) * (t > 14 ? 1 : 0); X.flap.rotation.z = bx; st = { ...st, g: INSIDE, cam: C([-3.1, 0.95, 0.9], [-0.1, 0.55, 0], 30), foc: V3(-0.1, 0.4, 0) }; break; }
    case "NOCAT": room(); T({ x: -3.2, z: -0.4, y: Y, ry: 0 }, "tired"); D({ x: -4.7, z: -1.9, ry: 0.3, sit: 1, tilt: 0.35 * ease(sm(0.3, 0.6, u)) }); st = { ...st, g: INSIDE, main: ["T", "dog"], cam: C([-3.9, 2.0, 6.4], [-3.85, 1.6, -0.6], 38) }; break;
    case "NINE": room(); X.clock.set(9, 0, 0); X.clock.g.rotation.z = 0.05 * Math.sin(t * 1.4) * Math.exp(-t / 14); st = { ...st, g: DIM, cam: C([-2.9, 2.95, 0.8], [-2.9, 3.0, -3.8], 32), foc: V3(-2.9, 3, -3.7), push: 0.2 }; break;
    case "KNOCK": { room(); const hs = [W(122), W(123), W(124)], p = hs.reduce((a, h) => a + (f >= h && f < h + 9 ? Math.exp(-(f - h) / 3) : 0), 0); X.door.position.x = -0.035 * p * Math.cos(f * 2); T({ x: -2.6, z: 0.6, y: Y, ry: PI2, lean: -0.1 * p, aL: [-0.4, -0.25, -0.9], aR: [-0.4, 0.25, -0.9] }, "shocked"); st = { ...st, g: DIM, main: ["T"], cam: C([-7.2, 2.8, 3.4], [-1.3, 1.75, 0.2], 38), shake: 0.05 * p, push: 0.1 }; break; }
    case "TIPTOE": { room(); X.frontW.visible = false; const q = sm(0, 0.8, u); T(Tdoor({ x: lerp(-1.85, -0.9, q), ...(q < 1 ? walkP(t * 0.33, 0.5) : {}), lean: 0.1, aL: [-1.1, -0.2, -0.9], aR: [-1.1, 0.2, -0.9] }), "worried"); st = { ...st, g: DIM, main: ["T"], cam: C([-1.7, 2.35, 5.8], [-1.25, 1.85, 0], 42) }; break; }
    case "PEEP": case "MUDDY": case "PLEASE": case "BOY": case "NAME": { const nm = k === "NAME", bo = k === "BOY"; const cl = k === "MUDDY" ? 0.35 : 0; Mu(Mdoor({ x: bo ? 2.6 : 2.4 - cl, tilt: 0.06 * Math.sin(t * 0.07), aR: k === "PLEASE" || nm ? [-1.35, -0.25, -1.0] : bo ? knockA(t) : DOWNP, aL: k === "PLEASE" ? [-1.35, 0.25, -1.0] : DOWNP }), k === "PLEASE" && Math.floor(t / 5) % 2 ? "worried" : "sad", { blink: true }); cry(c.M); st = { ...st, main: ["M"], cam: peep(k === "MUDDY" ? 56 : 62), push: k === "MUDDY" ? 0.12 : 0.05 }; if (nm) st.head = c.M.neck; break; }
    case "INSIDE": cut(); T(Tdoor({ x: -1.0, aL: [-1.35, 0.05, -0.35], aR: [-1.35, -0.05, -0.35] }), "shocked"); Mu(Mdoor({ x: 1.0, aR: [-1.4, 0, -0.35], aL: DOWNP }), "sad"); cry(c.M); st = { ...st, g: { ...BASE, room: 1.3 }, main: ["T", "M"], cam: SPLIT(10.2), push: 0.14 }; break;
    case "NICE": room(); T({ x: -2.6, z: 0.2, y: Y, ry: 0.25, aL: [0.25, -0.5, -0.9], aR: [-1.0, 0.25, -1.75 + 0.15 * Math.sin(t * 0.5)], turn: 0.3 }, "smug"); st = { ...st, g: DIM, main: ["T"], cam: C([-2.3, 2.3, 6.4], [-2.55, 1.95, 0.1], 34) }; break;
    case "ASKDOG": cut(); T(Tdoor({ aR: [-1.35, 0.1, -0.75], aL: DOWNP }), Math.floor(t / 5) % 2 ? "smug" : "happy"); Mu(Mdoor(), "sad"); st = { ...st, g: { ...BASE, room: 1.3 }, main: ["T", "M"], cam: SPLIT(10.2, 38), push: 0.08 }; break;
    case "BISC": Mu(Mdoor({ x: 2.5, aR: [-0.4, 0.1, -0.9] }), "happy"); st = { ...st, main: ["M"], cam: C([0.35, 2.3, -1.1], [2.4, 1.95, 0.05], 56), push: 0.06 }; break;
    case "LUCKY": { room(); D({ x: -4.4, z: 0.2, ry: PI2, wag: 1, turn: 0.05, tilt: 0.14 * Math.sin(t * 0.18) }); T({ x: -3.2, z: -2.0, y: Y, ry: -0.5, aL: [0.25, -0.5, -0.9], aR: [0.25, 0.5, -0.9] }, "smug"); st = { ...st, g: DIM, main: ["dog"], cam: C([-2.9, 1.9, 6.6], [-3.75, 1.35, -0.4], 38) }; break; }
    case "ASKBED": cut(); T(Tdoor({ x: -0.95, lean: 0.12, turn: -0.3, aR: [-1.45, 0.1, -0.35], aL: DOWNP }), Math.floor(t / 5) % 2 ? "smug" : "happy"); st = { ...st, g: { ...BASE, room: 1.4 }, main: ["T"], cam: C([-1.7, 2.4, 6.2], [-0.8, 1.95, 0], 34) }; break;
    case "QUIET": Mu(Mdoor({ x: 1.7, nod: 0.4 * ease(sm(0.1, 0.6, u)), aL: [-0.5, 0.25, -0.9], aR: [-0.5, -0.25, -0.9] }), "sad"); st = { ...st, main: ["M"], cam: C([-0.9, 2.3, 5.2], [1.6, 1.9, 0], 34) }; cut(); break;
    case "CARD": only(X.bed); X.card.visible = true; X.card.position.set(-60.35, 0.4, -0.2); X.card.rotation.set(-0.12, 0.06, 0.05); X.card.scale.setScalar(0.55); X.card.position.y = 0.4; st = { ...st, g: { ...DIM, room: 1.7, roomAt: [-62.5, 5, 6], roomTo: [-60, 0, -0.5] }, cam: C([-59.9, 0.85, 6.4], [-60.05, 0.75, 0], 34), foc: V3(-60.1, 0.6, 0.35), push: 0.25 }; break;
    case "SHY": Mu(Mdoor({ x: 2.5, nod: 0.12, tilt: 0.1, aL: [-0.3, 0.12, -0.9], aR: [-0.3, -0.12, -0.9] }), "sad"); cry(c.M); st = { ...st, main: ["M"], cam: C([0.35, 2.35, 1.0], [2.4, 2.0, 0], 54), push: 0.12 }; break;
    case "NOBODY": room(); T({ x: -2.7, z: 0, y: Y, ry: 0.1, lean: -0.05, aL: [-0.5, -0.2, -0.8], aR: [-0.5, 0.2, -0.8] }, "shocked"); st = { ...st, g: DIM, main: ["T"], cam: C([-2.5, 2.35, 5.8], [-2.7, 2.05, 0], 32), push: 0.28 }; break;
    case "HAND": { cut(); const q = ease(sm(0.1, 0.4, u)); T(Tdoor({ x: -1.35 }), "worried"); Mu(Mdoor({ x: 0.98, aR: [-1.45 * q, 0, -0.1], aL: DOWNP }), "sad"); st = { ...st, g: { ...BASE, room: 1.2 }, main: ["T", "M"], cam: C([-0.1, 2.1, 10.2], [-0.1, 1.95, 0], 38), push: 0.12 }; break; }
    case "NOWYOU": Mu(Mdoor({ x: 2.3, aR: [-1.4, 0, -0.25], aL: DOWNP }), Math.floor(t / 5) % 2 ? "sad" : "worried"); st = { ...st, main: ["M"], cam: C([0.35, 2.3, -0.9], [2.2, 2.0, 0.02], 54), push: 0.1 }; break;
    case "WRITE": case "FORGOT": { only(X.bed); const op = k === "FORGOT" ? ease(sm(0.1, 0.5, u)) : 0; X.card.visible = true; X.card.position.set(-60.35 + 0.35 * op, 2.5, 3); X.card.scale.setScalar(1.2); X.lid.rotation.y = -2.5 * op; X.card.rotation.set(0, 0, 0.02 * Math.sin(f * 0.08)); X.card.position.x = -60.54 + 0.25 * op; st = { ...st, g: { ...DIM, room: 1.6, roomAt: [-62, 5, 9], roomTo: [-60, 2, 2], post: { ...G3.mystery, bloom: 0.25, thr: 1.6 } }, cam: C([-60, 2.55, 8.2], [-60, 2.45, 3], 34), foc: V3(-60, 2.5, 3), push: 0.12 }; break; }
    case "EASY": room(); T({ x: -2.7, z: 0, y: Y, ry: 0, aL: [0.25, -0.5, -0.9], aR: [0.25, 0.5, -0.9] }, "smug"); st = { ...st, g: DIM, main: ["T"], cam: C([-2.5, 2.35, 5.6], [-2.7, 2.0, 0], 34) }; break;
    case "IWROTE": room(); T({ x: -2.7, z: 0, y: Y, ry: 0, aR: [-2.5, 0.35, -1.75], aL: DOWNP, turn: 0.18 * Math.sin(t * 0.25), nod: 0.08 }, "worried", { sweat: true }); st = { ...st, g: DIM, main: ["T"], cam: C([-2.7, 2.3, 4.9], [-2.7, 2.1, 0], 32), push: 0.2 }; break;
    case "GROWL": { room(); const tr = sm(0.45, 0.75, u); T({ x: -2.85, z: 0.7, y: Y, ry: 0.35, turn: -0.75 * tr }, "worried"); D({ x: -4.9, z: -1.7, ry: 0.75, growl: sm(0.05, 0.3, u) }); st = { ...st, g: DIM, main: ["T", "dog"], cam: C([-3.6, 2.1, 8.2], [-3.6, 1.55, -0.4], 38) }; break; }
    case "GETHIM": room(); T({ x: -2.8, z: 0.4, y: Y, ry: 0.55, aR: [-1.5, 0.75 - 0.05 * Math.sin(t * 0.5), -0.05], aL: DOWNP, turn: -0.35 }, "grin"); D({ x: -5.2, z: -1.2, ry: 0.9, growl: 1 }); st = { ...st, g: DIM, main: ["T", "dog"], cam: C([-3.7, 2.2, 8.8], [-3.7, 1.6, -0.2], 38) }; break;
    case "NOTDOOR": room(); D({ x: -4.4, z: 0, ry: 0.25, growl: 1, turn: -0.12 }); st = { ...st, g: DIM, main: ["dog"], cam: C([-3.4, 1.7, 5.4], [-4.35, 1.05, 0.2], 34), push: 0.15 }; break;
    case "ATME": room(); D({ x: -4.4, z: 0, ry: 0, growl: 1, bark: u > 0.75 ? Math.max(0, Math.sin(t * 0.8)) : 0 }); st = { ...st, g: { ...DIM, post: { ...G3.drama, bloom: 0.4 } }, main: ["dog"], cam: C([-4.4, 1.7, 5.2], [-4.4, 1.15, 0.3], 34), push: 0.24, shake: 0.012 }; break;
    case "LIGHT": { room(); X.frontW.visible = false; const on = t >= 12; X.swk.rotation.z = on ? -0.25 : 0.25; T({ x: -1.12, z: -0.46, y: Y, ry: PI2, turn: -0.35, aR: [-1.5, 0.0, on ? -0.08 : -0.22], aL: DOWNP }, "worried"); st = { ...st, g: on ? INSIDE : { ...DIM, room: 0.25, hemi: 0.3 }, main: ["T"], cam: C([-1.9, 2.35, 4.6], [-0.85, 1.9, -0.6], 36) }; break; }
    case "CHAIR": room(); st = { ...st, g: { ...INSIDE, room: 3.0, hemi: 0.3, fill: 0.35, roomAt: [-9.0, 4.1, 2.2], roomTo: [-6, 0, 0.3] }, cam: C([-4.7, 3.9, 7.0], [-6.0, 0.9, 0.2], 34), foc: V3(-6.6, 1, 0.6), push: 0.12 }; break;
    case "LAMP": room(); X.fLamp.visible = true; X.ceil.visible = false; st = { ...st, g: { ...INSIDE, room: 3.0, hemi: 0.3, fill: 0.35, roomAt: [-6.6, 5.6, 2.4], roomTo: [-4, 0, 0.3] }, cam: C([-3.0, 4.0, 7.8], [-4.1, 1.25, 0.4], 37), foc: V3(-4.6, 1.5, 1), push: 0.12 }; break;
    case "DOGSH": room(); D({ x: -3.6, z: 0.6, ry: 0.5, sit: 0, growl: 0.55 }); st = { ...st, g: { ...INSIDE, room: 3.0, hemi: 0.3, fill: 0.35, roomAt: [-6.2, 4.1, 2.6], roomTo: [-3, 0, 0.2] }, main: ["dog"], cam: C([-2.2, 3.4, 6.4], [-3.2, 0.75, 0.3], 34), push: 0.12 }; break;
    case "DOWN": room(); T({ x: -3.2, z: 0, y: Y, ry: 0, nod: 0.62 * ease(sm(0.1, 0.6, u)) }, "worried"); st = { ...st, g: { ...INSIDE, room: 3.0, hemi: 0.3, fill: 0.35 }, main: ["T"], cam: C([-3.2, 2.1, 6.2], [-3.2, 1.7, 0], 36) }; break;
    case "OH": room(); X.chair.visible = false; T({ x: -4.0, z: 0.6, y: Y, ry: 0, nod: 0.6 }, "shocked"); D({ x: -1.95, z: 0.5, ry: -0.7, growl: 0.4 }); st = { ...st, g: { ...INSIDE, room: 3.2, hemi: 0.3, fill: 0.35, roomAt: [-6.5, 4.1, 2.8], roomTo: [-3.5, 0, 0.2] }, main: ["T", "dog"], cam: C([-3.1, 7.4, 8.8], [-3.1, 0.6, 0.2], 38), push: 0.14 }; X.ceil.visible = false; break;
    case "REMEM": room(); T({ x: -3.2, z: 0, y: Y, ry: 0, tilt: 0.08 }, "shocked"); st = { ...st, g: { ...DIM, post: { ...G3.drama, bloom: 0.5 } }, main: ["T"], cam: C([-3.2, 2.35, 5.0], [-3.2, 2.1, 0], 30), push: 0.3 }; break;
    case "NIGHTB": X.pudG.visible = true; { const w = u < 0.75; T({ x: lerp(6.5, 2.0, sm(0, 0.95, u)), z: 0, y: PY, ry: -PI2, ...(w ? walkP(t * 0.36, 0.9) : {}) }, "tired"); st = { ...st, g: { ...BASE, post: G3.mystery }, main: ["T"], cam: C([10.5, 3.0, 3.2], [1.5, 1.9, 0], 38) }; break; }
    case "COLD": X.pudG.visible = true; X.door.rotation.y = -1.45; put(c.C, { x: -1.3, z: 0.1, y: Y, ry: PI2, aL: [-0.8, -0.2, -0.5] }, "shocked"); T(Mdoor({ x: 1.3 }), "grin"); st = { ...st, g: { ...BASE, post: G3.mystery }, main: ["T", "C"], cam: C([7.4, 3.0, -3.8], [0.1, 1.85, 0], 38) }; break;
    case "MUDP": X.pudG.visible = true; { const q = sm(0, 0.9, u); Mu({ x: 3.4, z: 1.9, y: 0.1, ry: -PI2, lean: -0.35, lL: [-1.45, 0.25], lR: [-1.3, 0.35], aL: [0.7, -0.3, -0.2], aR: [0.7, 0.3, -0.2], bob: 0.12 * (1 - q) }, "shocked"); st = { ...st, g: { ...BASE, post: G3.mystery }, main: ["M"], cam: C([1.2, 2.8, 7.4], [3.6, 0.95, 1.8], 36), shake: 0.06 * (1 - q) }; break; }
    case "SLAM": X.pudG.visible = true; X.door.rotation.y = -1.1 * (1 - ease(sm(0.35, 0.75, u))); T({ x: -1.15, z: 0.25, y: Y, ry: PI2 }, "smug"); st = { ...st, g: { ...BASE, post: G3.mystery }, main: [], cam: C([6.0, 2.5, 1.4], [0, 1.85, 0.05], 36), shake: u > 0.7 ? 0.05 * (1 - u) * 3 : 0 }; break;
    case "ME": T(Mdoor({ x: 2.5, aR: knockA(t), aL: DOWNP, tilt: 0.1 * u }), "grin"); st = { ...st, main: ["T"], cam: peep(60), push: 0.2 }; break;
    case "PLEASE2": room(); T({ x: -2.7, z: 0, y: Y, ry: 0, aL: [-0.9, 0.1, -1.5], aR: [-0.9, -0.1, -1.5] }, "worried"); st = { ...st, g: DIM, main: ["T"], cam: C([-2.6, 2.3, 5.2], [-2.7, 2.05, 0], 33), push: 0.05 }; break;
    case "DONT": cut(); T(Tdoor({ x: -1.22, aR: [-1.5, 0, -0.1], aL: [-1.5, 0, -0.1], lean: 0.08 }), "angry"); Mu(Mdoor({ x: 1.25, aR: [-1.45, 0, -0.1], aL: [-1.45, 0, -0.1], lean: 0.06 }), "sad"); st = { ...st, g: { ...BASE, room: 1.2, post: G3.drama }, main: ["T", "M"], cam: SPLIT(10.4, 38), push: 0.12 }; break;
    case "TELL": room(); T({ x: -2.7, z: 0, y: Y, ry: 0, tilt: 0.22 * ease(sm(0.2, 0.9, u)) }, t < 14 ? "worried" : "grin"); st = { ...st, g: { ...DIM, room: lerp(0.75, 0.3, u), hemi: lerp(0.48, 0.3, u), post: { ...G3.drama, bloom: 0.35 } }, main: ["T"], cam: C([-2.7, 2.3, 5.0], [-2.7, 2.1, 0], 31), push: 0.3 }; break;
    case "CLUES": cut(); T(Tdoor({ x: -1.25, ry: 0.35, aL: DOWNP, aR: DOWNP }), "smug"); Mu(Mdoor({ x: 1.35, ry: -0.35, aL: DOWNP, aR: DOWNP }), "sad"); st = { ...st, g: { ...BASE, room: 1.9 }, main: ["T", "M"], cam: SPLIT(11.4, 40), push: 0.05 }; break;
    case "HOWMANY": case "WRITEC": { cut(); const pt = k === "WRITEC", en = pt ? 1 : ease(sm(0, 0.3, u)), dn = pt ? ease(sm(0, 0.12, u)) : 0; T(Tdoor({ x: -1.25, ry: 0.35, aR: mixA(mixA(DOWNP, [-1.2, 0.3, -1.2], en), [-0.45, 0.35, -0.1 + 0.12 * Math.sin(t * 0.4)], dn), aL: DOWNP, tilt: 0.08 * en }), "grin"); Mu(Mdoor({ x: 1.35, ry: -0.35, aL: mixA(DOWNP, [-2.5 + 0.25 * Math.sin((pt ? t + 36 : t) * 0.4), -0.35, -0.5], en), aR: DOWNP }), "sad"); st = { ...st, g: { ...BASE, room: 1.9 }, main: ["T", "M"], cam: SPLIT(11.0, 40), push: 0.05 }; break; }
  }
  void intruder; void runP; return st; };

const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.25; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const X = buildKnock(); const groups = [X.out, X.inn, X.frontW, X.sideW, X.roofG, X.ceil, X.door, X.bushF, X.pudG, X.bed, X.bak, X.cls, X.card, X.salt, ...X.grains]; X.R.children.forEach((o, i) => { o.userData.keep = i > 1 && !groups.includes(o as any); });
    const R = { T: makeRig4(THEO), M: makeRig4(THEO), C: makeRig4(THEO), b1: makeRig4(BAKER), b2: makeRig4(BAKER), t1: makeRig4(TEACH), t2: makeRig4(TEACH), n1: makeRig4(NB1) };
    const bl = new Map<Rig2, THREE.Mesh>(); Object.values(R).forEach((r) => { X.R.add(r.root); bl.set(r, blob(X.R, 0, 0, 1.5, 1.2, 0.6)); });
    front7(R.T, true); front7(R.M, false, true); front7(R.C, false); addMud(R.M);
    [0, 1].forEach((i) => { const q = part(R.T.knee[i], new THREE.SphereGeometry(1, 10, 8), M("#5E3E24", 0.6), i ? 0.12 : -0.1, -0.4, 0.33); q.scale.set(0.1, 0.045, 0.04); });
    [R.b1, R.b2].forEach((r) => { const hm = M("#FFFFFF", 0.8); part(r.neck, new THREE.CylinderGeometry(0.36, 0.34, 0.26, 24), hm, 0, 0.78, -0.02); const p = part(r.neck, new THREE.SphereGeometry(0.46, 18, 12), hm, 0, 1.02, -0.02); p.scale.y = 0.55; });
    [R.t1, R.t2].forEach((r) => [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 8, 28), M("#2A2F3C", 0.3)); t.position.set(s * 0.113, 0.335, 0.335); t.scale.set(1, 1.08, 1); r.neck.add(t); }));
    [R.T, R.b2, R.t2].forEach(noShadow);
    const dog = makeDog4(); X.R.add(dog.g); const dogB = blob(X.R, 0, 0, 1.3, 2.0, 0.6); const tm = new THREE.MeshStandardMaterial({ color: "#9FDBFF", roughness: 0.1, emissive: new THREE.Color("#4A9AD8"), emissiveIntensity: 0.4 }); const tears = [0, 1, 2, 3].map(() => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), tm); X.R.add(q); return q; });
    const sN = makeSign("Theo", "home alone", "#23A39B"), sQ = makeSign("Theo?", "", "#D7263D"); [sN, sQ].forEach((s) => { X.R.add(s.g); const m = (s.board.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial; m.color.set("#A8A8A8"); m.emissiveIntensity = 0; }); const motes = makeMotes(70, "#FFE6B0", 0.07); X.R.add(motes);
    const mk = (d: THREE.DirectionalLight | THREE.SpotLight, s: number) => { d.castShadow = true; d.shadow.mapSize.set(s, s); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; };
    const moon = new THREE.DirectionalLight("#9FB4FF", 1.5); mk(moon, 2048); const mc = moon.shadow.camera as THREE.OrthographicCamera; mc.left = mc.bottom = -20; mc.right = mc.top = 20; mc.near = 1; mc.far = 120;
    const rm = new THREE.SpotLight("#FFD9A0", 2, 0, 1.15, 0.5, 0); mk(rm, 2048); rm.shadow.camera.near = 0.3; rm.shadow.camera.far = 30;
    const hemi = new THREE.HemisphereLight("#A9B4FF", "#5A4A6A", 0.8), fill = new THREE.DirectionalLight("#FFE2C0", 0.7), pt = new THREE.PointLight("#FFC98A", 7, 9, 1.4);
    const cast: Cast = { X, ...R, dog, tears, bl, dogB, key: V3() }; return { cast, moon, rm, hemi, fill, pt, sN, sQ, motes }; }, []);
  const { cast, moon, rm, hemi, fill, pt, sN, sQ, motes } = B, X = cast.X; const sh = shotAt(f);
  resetCast(cast); X.clock.g.rotation.z = 0; X.door.position.x = 0; X.flap.rotation.z = 0;
  const st = stage(cast, f), g = st.g; const c3 = live(st.cam, sh.t, sh.u, sh.i * 1.7 + 1, st.push, 0.8), w = whip(f, WCUTS);
  if (st.shake) { const a = st.shake; c3.p.add(V3(a * Math.sin(f * 2.1), a * Math.sin(f * 2.7 + 1), 0)); }
  poseSign(sN, cast.T, c3.p, f, sh.k === "THEO" ? B0("THEO") + 5 : 1e9); poseSign(sQ, cast.M, c3.p, f, sh.k === "NAME" ? W(299) - 2 : 1e9);
  if (["SALT", "SMILE", "ALLDAY", "BLINK", "CARD", "WRITE", "FORGOT", "PEEP", "MUDDY", "PLEASE", "BOY", "NAME", "ME", "BISC", "SHY", "NOWYOU"].includes(sh.k)) motes.visible = false; else poseMotes(motes, V3(c3.l.x, 0.2, c3.l.z), [9, 4, 7], f, "km", 0.0015);
  SKY.top.value.set(g.sky[0]); SKY.hor.value.set(g.sky[1]); SKY.bot.value.set(g.sky[2]); scene.fog = new THREE.Fog(new THREE.Color(g.fog), g.fn, g.ff);
  moon.intensity = g.moon; moon.position.copy(c3.l).add(V3(0.62, 0.72, -0.3).normalize().multiplyScalar(50)); moon.target.position.copy(c3.l); moon.target.updateMatrixWorld();
  rm.intensity = g.room; rm.color.set(g.roomC); rm.position.set(g.roomAt[0], g.roomAt[1], g.roomAt[2]); rm.target.position.set(g.roomTo[0], g.roomTo[1], g.roomTo[2]); rm.target.updateMatrixWorld(); rm.angle = 1.15;
  hemi.intensity = g.hemi; hemi.color.set(g.hemiC[0]); hemi.groundColor.set(g.hemiC[1]); fill.intensity = g.fill; fill.color.set(g.fillC); fill.position.copy(c3.p).add(V3(0, 2, 0)); fill.target.position.copy(c3.l); fill.target.updateMatrixWorld(); pt.intensity = g.pt; pt.position.set(g.ptAt[0], g.ptAt[1], g.ptAt[2]);
  gl.toneMappingExposure = g.exp; applyCam(camera as THREE.PerspectiveCamera, c3, w.yaw);
  const N: Record<string, Rig2> = { T: cast.T, M: cast.M, C: cast.C, b1: cast.b1, b2: cast.b2, t1: cast.t1, t2: cast.t2, n1: cast.n1 };
  const items: QAItem[] = [...Object.entries(N).map(([n, r]) => ({ name: n, obj: r.root as THREE.Object3D, head: r.neck, main: st.main.includes(n) })), { name: "dog", obj: cast.dog.g, head: cast.dog.head, main: st.main.includes("dog") }, { name: "sN", obj: sN.g }, { name: "sQ", obj: sQ.g }];
  qaProbe(f, camera as THREE.PerspectiveCamera, X.R, items, []);
  const m0 = st.main[0]; const foc = st.foc ?? (m0 ? (m0 === "dog" ? cast.dog.head : N[m0].neck).getWorldPosition(V3()) : c3.l); const post: Post3 = { ...g.post, focus: c3.p.distanceTo(foc), blur: w.blur, ap: g.post.ap * 0.6 };
  return (<><primitive object={hemi} />{[moon, rm, fill].map((l, i) => <React.Fragment key={i}><primitive object={l} /><primitive object={l.target} /></React.Fragment>)}<primitive object={pt} /><primitive object={X.R} /><PostFX3 p={post} f={f} /></>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["knocking", "knockers", "theo", "biscuit", "card", "mom", "shadow", "9", "pm", "8:58", "peephole", "three", "one", "two", "door", "clues", "cat", "donuts", "salt"]);
const REDW = new Set(["never", "you", "place", "blink", "knock", "me", "real", "nobody", "growl", "don't", "couldn't", "oh", "crying", "everything"]);
const YOUI = new Set([18]); // only the hook "you" is red
const Word: React.FC<{ f: number }> = ({ f }) => { let i = -1; for (let q = 0; q < KW.length; q++) if (f >= KW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = KW[i], nxt = i + 1 < KW.length ? KW[i + 1][1] : KNOCK_T, cutN = [...KNOCK_CUTS, KNOCK_T].find((c) => c > s) ?? KNOCK_T; const end = Math.min(nxt, KW[i][2] + 12, cutN); if (f >= end) return null;
  const txt = w.replace(/…/g, "").replace(/[.,?!"“”]/g, "").replace(/:$/, ""), c0 = txt.toLowerCase(); const red = REDW.has(c0) && (!["you", "me", "don't"].includes(c0) || YOUI.has(i) || i === 133 || i === 239 || i === 300); return <Cap3 txt={txt} t={f - s} col={red ? "#FF4D4D" : KEYW.has(c0) ? "#FFD23A" : "#FFFFFF"} />; };
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 80, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}><span style={{ fontFamily: CAPF, fontSize: 52, color: red ? "#FFFFFF" : "#14141C", background: red ? "#C81E2E" : "#FFD23A", border: "5px solid #14141C", padding: "8px 32px", borderRadius: 40 }}>{txt}</span></div>; };
const Peep: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(circle 600px at 50% 47%, rgba(0,0,0,0) 72%, rgba(8,6,14,0.75) 86%, #07060C 94%)" }} />;
const Pop: React.FC<{ f: number; a: number; txt: string; x: number; y: number; rot: number; b: number }> = ({ f, a, txt, x, y, rot, b }) => { const t = f - a; if (t < 0 || f >= b) return null; const s = t < 4 ? lerp(0.4, 1.15, t / 4) : t < 8 ? lerp(1.15, 1, (t - 4) / 4) : 1; return <div style={{ position: "absolute", left: x - 300, width: 600, top: y, textAlign: "center", transform: `rotate(${rot}deg) scale(${s})`, opacity: 1 - sm(10, 15, t), fontFamily: CAPF, fontSize: 128, color: "#FFD23A", WebkitTextStroke: "16px #14141C", paintOrder: "stroke fill" }}>{txt}</div>; };
const Ask: React.FC<{ f: number }> = ({ f }) => { const a = W(317), a2 = W(322); if (f < a) return null; const s = lerp(0.6, 1, ease(sm(a, a + 8, f))); return <><div style={{ position: "absolute", top: 130, left: 60, right: 60, textAlign: "center", transform: `scale(${s})`, opacity: sm(a, a + 4, f) }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 78, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50 }}>HOW MANY CLUES<br />DID YOU FIND?</span></div>
  {f >= a2 ? <svg style={{ position: "absolute", left: 480, top: 1600 + 12 * Math.sin(f * 0.35), opacity: sm(a2, a2 + 5, f) }} width="120" height="130" viewBox="0 0 140 120"><path d="M40 0 H100 V60 H135 L70 118 L5 60 H40 Z" fill="#FFD23A" stroke="#14141C" strokeWidth="8" strokeLinejoin="round" /></svg> : null}</>; };

export const KnockEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => { const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k, t } = shotAt(f);
  const fl = k === "LIGHT" && t >= 12 && t < 18 ? 0.35 * (1 - (t - 12) / 6) : k === "REMEM" || k === "NIGHTB" ? Math.max(0, 0.5 - (k === "NIGHTB" ? t : 99) / 12) : 0;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><EpScene f={f} /></ThreeCanvas> : null}
    {cover ? null : <>{["PEEP", "MUDDY", "PLEASE", "BOY", "NAME", "ME"].includes(k) ? <Peep /> : null}{fl > 0 ? <AbsoluteFill style={{ background: "#FFF6E0", opacity: fl }} /> : null}
      <Chip f={f} a={3} b={W(11) - 3} txt="RULE: NEVER OPEN AFTER 9 PM" red /><Chip f={f} a={W(73)} b={W(77) - 3} txt="1: DOGS HATE THEM" /><Chip f={f} a={W(77)} b={W(83) - 3} txt="2: THEY FORGET THINGS" /><Chip f={f} a={W(83)} b={W(89) - 8} txt="3: NO SHADOW" /><Chip f={f} a={W(267)} b={W(276) - 3} txt="THE NIGHT BEFORE" />
      {[122, 123, 124].map((q, i) => <Pop key={q} f={f} a={W(q)} b={B0("TIPTOE")} txt="KNOCK!" x={[330, 760, 540][i]} y={[330, 470, 250][i]} rot={[-9, 8, -3][i]} />)}<Ask f={f} /></>}
    {ok && !cover ? <Word f={f} /> : null}
    {cover ? <div style={{ position: "absolute", top: 120, left: 40, right: 40, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 118, lineHeight: 1.06, color: "#FFD23A", WebkitTextStroke: "18px #000", paintOrder: "stroke fill" }}>DON'T OPEN<br /><span style={{ color: "#FF4D4D" }}>AFTER 9 PM</span></span></div> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: sm(END0, END0 + 28, f) }} /> : null}
  </AbsoluteFill>); };
export const KnockCover: React.FC = () => <KnockEp still={B0("HOWMANY") + 8} cover />;
