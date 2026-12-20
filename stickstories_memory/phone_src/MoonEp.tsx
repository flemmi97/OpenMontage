import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAPF, sm, lerp, V3, M, box, useFredoka, GF, ease } from "./Town";
import { softT, SKY, skyDome, blob, grassM, NIGHT, SUNSET, PostFX, C, lc, ez, POST0 } from "./Look2";
import type { Mood, Post, Cam } from "./Look2";
import { makeRig2, pose2, runP, walkP, poseWalker, buildNight } from "./House";
import type { Rig2, P2, Walker, WP, Look2 } from "./House";
import { FINN, GRIMBLE, makeMoonBall } from "./MoonTest";
import { MW } from "./MoonWords";

// "The moon is on a rope" – episode (hero Finn, neighbour Mr. Grimble). Rig v2 + Look v2.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 30;
export const MOON_T = END0 + 36;
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const BEATS: [string, number][] = [["OPEN", 0], ["REAL", 9], ["SUNSET", 11], ["PULLS", 25], ["TIES", 28], ["SLEEP", 38], ["FINN", 44], ["NEXT", 48], ["SNEEZE", 55], ["BACK", 61],
  ["YOU", 66], ["PULL2", 75], ["NOODLE", 78], ["DIDIT", 84], ["KNOT", 94], ["SNAP", 103], ["DROP", 108], ["BOUNCE", 114], ["ROLL", 116], ["PARK", 122], ["SWINGS", 130], ["CATS", 134], ["LAUNDRY", 138],
  ["GRAB", 143], ["FAST", 151], ["LAKE", 161], ["SWIM", 169], ["KNOCK", 174], ["LOOSE", 188], ["BAKER", 195], ["MAYOR", 198], ["KID", 204], ["WE", 211], ["STOP", 221], ["FACE", 231],
  ["UPHILL", 240], ["UP", 254], ["TEACH", 260], ["PULLER", 270], ["TERR", 275], ["SUN", 285]];
const NOSPLIT = ["REAL", "PULLS", "BACK", "YOU", "PULL2", "NOODLE", "SNAP", "DROP", "BOUNCE", "SWINGS", "CATS", "LAUNDRY", "SWIM", "LOOSE", "BAKER", "MAYOR", "KID", "STOP", "FACE", "UP", "PULLER", "SUN", "TERR", "FINN"];
type Sh = { k: string; s: number; e: number; v: number; bs: number; be: number };
const SH: Sh[] = (() => { const out: Sh[] = []; BEATS.forEach(([k, wi], i) => { const bs = i === 0 ? 0 : W(wi) - 3, be = i + 1 < BEATS.length ? W(BEATS[i + 1][1]) - 3 : MOON_T;
  const cuts = [bs]; if (!NOSPLIT.includes(k)) { let last = bs; for (let j = wi + 1; j < MW.length; j++) { const c = W(j) - 3; if (c >= be - 22) break; if (c - last >= 34 && c > bs + 30) { cuts.push(c); last = c; } } }
  cuts.forEach((s, q) => out.push({ k, s, e: q + 1 < cuts.length ? cuts[q + 1] : be, v: q % 3, bs, be })); }); return out; })();
const BCUTS = BEATS.map(([, wi], i) => (i === 0 ? 0 : W(wi) - 3)).filter((x) => x > 0);
const CUTS = SH.map((x) => x.s).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q].s) i = q; const h = SH[i];
  return { k: h.k, v: h.v, t: f - h.bs, u: Math.min(1, (f - h.bs) / Math.max(1, h.be - h.bs)), st: f - h.s, su: Math.min(1, (f - h.s) / Math.max(1, h.e - h.s)) }; };
const B0 = (k: string) => SH.find((x) => x.k === k)!.bs;
export const MOON_SHOTS = SH.length;
export const MOON_CUTS = CUTS;

// ---------------------------------------------------------------- geography
// hill (ellipsoid) behind the -z houses, oak on top; moon path: hilltop → down → street → park → lake
const HC = { x: -30, y: -2.5, z: -46, a: 34, h: 9, b: 26 };
const hillY = (x: number, z: number) => { const q = 1 - ((x - HC.x) / HC.a) ** 2 - ((z - HC.z) / HC.b) ** 2; return q > 0 ? HC.y + HC.h * Math.sqrt(q) : -99; };
const gY = (x: number, z: number) => Math.max(0, hillY(x, z));
const OAK = V3(-30, gY(-30, -42), -42);
const KNOT = V3(-30, OAK.y + 1.25, -41.3);
const LAKE = { x: 58, z: 24, r: 8 };
const PATH = [[-30, -37.2], [-30, -28], [-30, -20.5], [-30, -8], [-25, 0], [-6, 0], [10, 5.5], [20, 9.5], [30, 9.5], [38, 8], [46, 2], [55.5, 1.2], [57.2, LAKE.z - LAKE.r - 2.7]].map(([x, z]) => V3(x, 0, z));
const PL: number[] = [0]; for (let i = 1; i < PATH.length; i++) PL.push(PL[i - 1] + PATH[i].distanceTo(PATH[i - 1]));
const PLEN = PL[PL.length - 1];
const rawP = (s: number) => { s = Math.max(0, Math.min(PLEN, s)); let i = 1; while (i < PL.length - 1 && PL[i] < s) i++; const t = (s - PL[i - 1]) / Math.max(1e-6, PL[i] - PL[i - 1]); return PATH[i - 1].clone().lerp(PATH[i], t); };
// direction smoothed over ±3 units so cameras/poses don't jump at path corners
const atS = (s: number) => { const p = rawP(s); p.y = gY(p.x, p.z); let d = rawP(s + 2.5).sub(rawP(s - 2.5)); d.y = 0; if (d.lengthSq() < 1e-6) d = PATH[1].clone().sub(PATH[0]); return { p, d: d.normalize() }; };
const sAt = (x: number, z: number) => { let best = 0, bd = 1e9; for (let s = 0; s <= PLEN; s += 0.25) { const q = atS(s).p; const dd = (q.x - x) ** 2 + (q.z - z) ** 2; if (dd < bd) { bd = dd; best = s; } } return best; };
const S_ST = sAt(-25, 0);
const RM = 2.4; // rolling moon radius
// moon progress along the path (frame keys), smooth between keys
const MK = (): [number, number][] => [[W(116) - 3, 0], [W(122) - 3, S_ST], [W(130), sAt(13, 7)], [W(131) + 4, sAt(16, 8.2)], [W(135) + 4, sAt(24.5, 9.5)], [W(140) + 4, sAt(33, 9.2)], [W(143), sAt(36, 8.4)], [W(159), sAt(50, 1.7)], [W(161), sAt(55.5, 1.2)], [W(169), PLEN - 6], [W(174), PLEN - 4.6], [W(195), PLEN - 2.6], [W(211), PLEN - 1.3], [W(222), PLEN]];
const moonS = (f: number) => { const k = MK(); if (f <= k[0][0]) return 0; for (let i = 1; i < k.length; i++) if (f < k[i][0]) { const [a, sa] = k[i - 1], [b, sb] = k[i]; const t = (f - a) / (b - a); return lerp(sa, sb, i === 1 ? t * t : t); } return PLEN; };
// moon in the sky, on its rope: h = 0 (behind the hill) … 1 (high)
const SKYM = V3(-26, 30, -70), SKYLOW = V3(-27, 3.5, -74);
const skyPos = (h: number) => SKYLOW.clone().lerp(SKYM, ease(Math.max(0, Math.min(1, h))));
// homes: -z side (front doors to +z), +z side
const homeX = (i: number) => [-90, -76, -62, -18, -4, 10, 24][i];
const FH = 3, GH = 4; // Finn's / Grimble's house (walker index)
const homeAt = (i: number) => { const side = i < 7 ? -1 : 1; return { x: side < 0 ? homeX(i) : -82 + (i - 7) * 14, z: side * 11, side }; };

// ---------------------------------------------------------------- cast
const BAKER: Look2 = { skin: "#F2C9A0", hair: "#6B3E26", shirt: "#FFFFFF", pants: "#3A3A44", shoe: "#2B2B33", iris: "#3A2A20", style: "short", pat: "plain", beard: true };
const MAYOR: Look2 = { skin: "#C98B5E", hair: "#2B1B12", shirt: "#8FB8FF", pants: "#8FB8FF", shoe: "#B23A48", iris: "#3A2A20", style: "short", pat: "stripe" };
const KIDL: Look2 = { skin: "#E2B48F", hair: "#1E1410", shirt: "#E63946", pants: "#2B2B33", shoe: "#F4F4F4", iris: "#4A2A18", style: "short", pat: "plain" };
const NPCL: Look2[] = [{ skin: "#F6D2B5", hair: "#E0B341", shirt: "#FFD166", pants: "#3D5A80", shoe: "#8D5A97", iris: "#3D7DD8", style: "bun", pat: "stripe" },
  { skin: "#8D5A3B", hair: "#1E1410", shirt: "#9BE7A0", pants: "#2A9D8F", shoe: "#F4F4F4", iris: "#3A2A20", style: "curly", pat: "plaid" },
  { skin: "#E2B48F", hair: "#A0522D", shirt: "#C3A6FF", pants: "#5C4B51", shoe: "#2B2B33", iris: "#2E7D32", style: "bun", pat: "plaid" },
  { skin: "#D9A47C", hair: "#3B2416", shirt: "#FF9F68", pants: "#264653", shoe: "#F4F4F4", iris: "#3A2A20", style: "short", pat: "stripe" }];

// ---------------------------------------------------------------- sets
const glowM = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, emissive: new THREE.Color("#FFE9A8"), emissiveIntensity: 0 });
const buildSets = () => {
  const N = buildNight(); const R = N.R;
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), grassM()); hill.scale.set(HC.a, HC.h, HC.b); hill.position.set(HC.x, HC.y, HC.z); hill.receiveShadow = true; R.add(hill);
  const oak = new THREE.Group(); oak.position.copy(OAK); R.add(oak);
  { const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5, 9), new THREE.MeshStandardMaterial({ color: "#6B4A2E", roughness: 1 })); trunk.position.y = 2.5; trunk.castShadow = true; oak.add(trunk);
    [[0, 6.2, 0, 3.4], [-2.6, 5.4, 0.6, 2.4], [2.5, 5.6, -0.4, 2.5], [0.4, 7.6, -0.6, 2.4], [-1.2, 6.6, -2, 2.2], [1.4, 6.4, 2, 2.2]].forEach(([x, y, z, r], q) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: ["#2F7D3A", "#3A8F45", "#2A6E35"][q % 3], roughness: 0.95, flatShading: true })); m.position.set(x, y, z); m.castShadow = true; oak.add(m); }); }
  const ropeM = new THREE.MeshStandardMaterial({ color: "#D2AC70", roughness: 0.9 });
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), ropeM); rope.castShadow = true; rope.frustumCulled = false; R.add(rope);
  const knot = new THREE.Group(); R.add(knot); { const t = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 8, 24), ropeM); t.rotation.x = Math.PI / 2; knot.add(t); const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 8, 24), ropeM); t2.rotation.x = Math.PI / 2; t2.position.y = -0.2; knot.add(t2);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), ropeM); bow.position.set(0, -0.1, 0.8); knot.add(bow); const bow2 = bow.clone(); bow2.position.x = 0.32; bow2.rotation.z = 0.8; knot.add(bow2); }
  const mb = makeMoonBall(RM); R.add(mb.g); N.moon.visible = false;
  // clear the park / lake area (street trees, bushes, lamp posts in the moon's way)
  const clr = (x: number, z: number) => (x > 6 && x < 68 && z > 10 && z < 34) || (x > 6 && x < 48 && Math.abs(z - 7.4) < 0.6) || ((Math.abs(x - 40) < 0.6 || Math.abs(x - 56) < 0.6) && Math.abs(z - 5.4) < 0.6);
  [...R.children].forEach((o) => { if (o.type !== "Mesh" && o.type !== "Group") return; if (o === N.ground) return; const b = new THREE.Box3().setFromObject(o); const sz = b.getSize(V3(0, 0, 0)); if (sz.x > 30 || sz.z > 30) return; const cc = b.getCenter(V3(0, 0, 0)); if (clr(cc.x, cc.z)) R.remove(o); });
  N.posts.forEach((pp) => { if (clr(pp.x, pp.z)) pp.set(0, -50, 0); });
  // lake at the end of the street
  const lake = new THREE.Mesh(new THREE.CircleGeometry(LAKE.r, 48), new THREE.MeshStandardMaterial({ color: "#22397E", roughness: 0.85, metalness: 0 })); lake.rotation.x = -Math.PI / 2; lake.position.set(LAKE.x, 0.06, LAKE.z); R.add(lake);
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; const r0 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), M("#8E88A8", 1)); r0.position.set(LAKE.x + Math.cos(a) * (LAKE.r + 0.3), 0.15, LAKE.z + Math.sin(a) * (LAKE.r + 0.3)); r0.position.y = 0.12; r0.scale.y = 0.5; R.add(r0); }
  // park: swings, bench with cats, laundry line
  const G: THREE.MeshStandardMaterial[] = [];
  const gm = (c: string) => { const m = glowM(c); G.push(m); return m; };
  const swing = new THREE.Group(); swing.position.set(16, 0, 13); R.add(swing);
  const frameM = gm("#E63946"); [-2.2, 2.2].forEach((x) => [-0.9, 0.9].forEach((z) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6), frameM); l.position.set(x, 1.7, z * 0.7); l.rotation.x = z > 0 ? -0.25 : 0.25; l.castShadow = true; swing.add(l); }));
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.8), frameM); bar.rotation.z = Math.PI / 2; bar.position.y = 3.45; swing.add(bar);
  const seats: THREE.Group[] = []; [-1.1, 1.1].forEach((x, q) => { const s = new THREE.Group(); s.position.set(x, 3.4, 0); swing.add(s); seats.push(s); const chM = gm("#C0C4D0");
    [-0.3, 0.3].forEach((dx) => { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6), chM); ch.position.set(dx, -1.3, 0); s.add(ch); }); const st = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.4), gm(q ? "#FFD23F" : "#3D7DD8")); st.position.y = -2.6; st.castShadow = true; s.add(st); });
  const bench = new THREE.Group(); bench.position.set(24.5, 0, 13.2); R.add(bench); { const bm = gm("#8A5A34"); box(bench, 3.2, 0.12, 0.8, 0, 0.75, 0, bm); box(bench, 3.2, 0.6, 0.1, 0, 1.15, -0.38, bm); [-1.4, 1.4].forEach((x) => box(bench, 0.12, 0.75, 0.7, x, 0.37, 0, bm)); }
  const cats: THREE.Group[] = []; [["#F4A261", -0.9], ["#3A3A44", 0.2], ["#F4F1EA", 1.1]].forEach(([col, x], q) => { const cg = new THREE.Group(); cg.position.set(x as number, 0.81, 0.05); bench.add(cg); cats.push(cg); const cm = gm(col as string);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.62), cm); bd.position.y = 0.2; bd.castShadow = true; cg.add(bd); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.34), cm); hd.position.set(0, 0.5, 0.3); cg.add(hd);
    [-0.12, 0.12].forEach((ex) => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), cm); ear.position.set(ex, 0.74, 0.3); cg.add(ear); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M("#14141C", 0.3)); eye.position.set(ex * 0.8, 0.54, 0.475); cg.add(eye); });
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5), cm); tail.position.set(0, 0.4, -0.38); tail.rotation.x = -0.6 + q * 0.3; cg.add(tail); });
  const laundry = new THREE.Group(); laundry.position.set(33, 0, 13.5); R.add(laundry); { [-2.6, 2.6].forEach((x) => box(laundry, 0.12, 2.8, 0.12, x, 1.4, 0, "#9A8A70")); const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 5.2), M("#F4F4F4", 0.5)); ln.rotation.z = Math.PI / 2; ln.position.y = 2.6; laundry.add(ln);
    [["#FF8FAB", -1.8, 0.9, 1.0], ["#7DD3FC", -0.6, 0.7, 1.2], ["#FFD166", 0.6, 1.0, 0.8], ["#9BE7A0", 1.8, 0.8, 1.1]].forEach(([c, x, w, h]) => { const cl = new THREE.Mesh(new THREE.PlaneGeometry(w as number, h as number), gm(c as string)); (cl.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; cl.position.set(x as number, 2.6 - (h as number) / 2, 0); laundry.add(cl); }); }
  const glowS = { swing: sAt(16, 10), bench: sAt(24, 10.5), laundry: sAt(33, 9) };
  const puffs = Array.from({ length: 30 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), transparent: true, depthWrite: false, color: "#B9B4D4" })); s.visible = false; R.add(s); return s; });
  const sweat = Array.from({ length: 4 }, () => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: "#BFE6FF", roughness: 0.1 })); s.visible = false; R.add(s); return s; });
  return { ...N, hill, oak, rope, knot, mb, lake, G, swing, seats, cats, laundry, glowS, puffs, sweat };
};
type Sets = ReturnType<typeof buildSets>;

// ---------------------------------------------------------------- staging helpers
type Ctx = { X: Sets; R: Record<string, Rig2>; f: number; pi: { i: number }; rope: THREE.Vector3[] | null; knot: number };
const showW = (c: Ctx, H: Walker, p: WP) => { H.blob.visible = true; poseWalker(H, p); };
const showP = (c: Ctx, n: string, p: P2) => { const r = c.R[n]; pose2(r, p); const b = (r as any).shadowB as THREE.Mesh; b.visible = true; b.position.set(p.x, 0.05 + (p.y ?? 0), p.z); };
const puff = (c: Ctx, pos: THREE.Vector3, s: number, o: number) => { const sp = c.X.puffs[c.pi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.setScalar(s); (sp.material as THREE.SpriteMaterial).opacity = o; };
const dust = (c: Ctx, p: THREE.Vector3, t0: number, n = 10, rad = 2.6) => { const t = c.f - t0; if (t < 0 || t > 26) return; for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2, r = rad + t * 0.14; puff(c, V3(p.x + Math.cos(a) * r, p.y + 0.4 + t * 0.03, p.z + Math.sin(a) * r), 1 + t * 0.06, 0.45 * (1 - t / 26)); } };
const homes = (c: Ctx, litF = 1, skip: number[] = []) => c.X.walkers.forEach((H, i) => { if (skip.includes(i)) return; const h = homeAt(i);
  showW(c, H, { x: h.x, z: h.z, ry: h.side < 0 ? 0 : Math.PI, legs: 0, lit: (random("hl" + i) > 0.35 ? 2.4 : 0.25) * litF, blink: 0, A: 0 }); });
const door = (i: number) => { const h = homeAt(i); return V3(h.x, 0, h.z - h.side * 3.2); }; // spot in front of the door
const handW = (r: Rig2, i: number) => r.hand[i].getWorldPosition(V3(0, 0, 0));
const sag = (a: THREE.Vector3, b: THREE.Vector3, s: number, n = 12) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return a.clone().lerp(b, t).add(V3(0, -Math.sin(Math.PI * t) * s, 0)); });
const onHill = (x: number, z: number) => gY(x, z);
// pull pose (facing ry), phase ph drives the hand-over-hand cycle
const pullP = (ph: number, A = 1): Partial<P2> => { const s = Math.sin(ph); return { lean: -0.32 - 0.1 * A * s, twist: 0.1 * A * s, aR: [-1.35 + 0.35 * A * s, 0.12, -0.5 - 0.3 * A * Math.max(0, s)], aL: [-1.35 - 0.35 * A * s, -0.12, -0.5 - 0.3 * A * Math.max(0, -s)], lL: [-0.55, 0.3], lR: [0.4, 0.2], hairV: 0.3 * s }; };
const cheerP = (ph: number): Partial<P2> => { const s = Math.sin(ph); return { aR: [-2.9 + 0.2 * s, 0.3, -0.3], aL: [-2.9 - 0.2 * s, -0.3, -0.3], bob: 0.12 * Math.abs(s), lL: [0, 0.05], lR: [0, 0.05], hairV: s }; };
// moon rope from the sky moon down to the oak knot (night/day "hanging" state)
const skyRope = (mp: THREE.Vector3, r: number) => [KNOT.clone(), V3(-29.6, KNOT.y + 0.9, -46), V3(-28, KNOT.y + 4.5, -54), mp.clone().add(V3(0, -r * 0.98, 0))];

// ---------------------------------------------------------------- stage
type St = { cam: Cam; mood: Mood; post: Post; shake: number; roll: number; speed: number; glowAll: number };
const NPOST: Post = { ...POST0, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
const SPOST: Post = { ...POST0, bloom: 0.45, thr: 1.2 };
const stage = (c: Ctx): St => {
  const { X, f } = c; const { k, v, t, u, st, su } = shotAt(f);
  let cam: Cam = C([0, 3, 10], [0, 2, 0], 50), mood: Mood = NIGHT, post: Post = { ...NPOST }, shake = 0, roll = 0, speed = 0, glowAll = 0;
  const foc = (p: THREE.Vector3, ap = 0.0015, mb = 0.006) => { post = { ...post, focus: cam.p.distanceTo(p), ap, maxb: mb }; };
  const dusk = () => { mood = SUNSET; post = { ...SPOST }; };
  const F = (p: P2) => showP(c, "finn", p), G = (p: P2) => showP(c, "grim", p);
  const M0 = X.mb; const bright = (e: number, h: number) => { (M0.ball.material as THREE.MeshStandardMaterial).emissiveIntensity = e; (M0.halo.material as THREE.SpriteMaterial).opacity = h; };
  const moonSky = (h: number, sc = 2) => { bright(0.95, 0.32); const p = skyPos(h); M0.light.position.set(0, 0, 0); M0.g.visible = true; M0.g.position.copy(p); M0.g.scale.setScalar(sc); M0.light.intensity = 0; M0.ball.rotation.set(0, 0, 0); c.rope = skyRope(p, RM * sc); return p; };
  const moonRoll = (s: number) => { const { p, d } = atS(s); const pos = p.clone().add(V3(0, RM, 0)); bright(0.55, 0.1); M0.light.position.set(0, 0, 0); M0.g.visible = true; M0.g.position.copy(pos); M0.g.scale.setScalar(1); M0.light.intensity = 22 * (1 - 0.75 * sm(PLEN - 14, PLEN - 4, s));
    const ax = V3(d.z, 0, -d.x); M0.ball.quaternion.setFromAxisAngle(ax.normalize(), s / RM); return { pos, d }; };
  // rope trailing behind the rolling moon, lying on the ground; optional holder hand at the end
  const trail = (s: number, len: number, hand?: THREE.Vector3) => { const pts: THREE.Vector3[] = []; const { pos } = moonRoll(s); pts.push(pos.clone().add(V3(0, -RM * 0.55, 0)));
    for (let q = 1; q <= 8; q++) { const ss = s - (len * q) / 8; const a = atS(ss).p; pts.push(V3(a.x + Math.sin(q * 1.3 + f * 0.05) * 0.25, a.y + 0.08, a.z + Math.cos(q * 1.1) * 0.25)); }
    if (hand) { pts.splice(pts.length - 2, 2); pts.push(hand); } c.rope = pts; };
  const runF = (s: number, back: number, extra: Partial<P2> = {}) => { const a = atS(s - back); const ry = Math.atan2(a.d.x, a.d.z); F({ x: a.p.x - a.d.z * 0.6, z: a.p.z + a.d.x * 0.6, y: a.p.y, ry, ...runP(f * 0.42, 1), ...extra }); return a; };

  if (k === "OPEN") { homes(c, 0.9); const mp = moonSky(1); M0.light.intensity = 0;
    cam = lc(C([2, 7, 30], [-24, 18, -55], 48), C([0, 9, 22], [-25, 22, -60], 46), ez(u)); foc(mp, 0.0004, 0.002); }
  if (k === "REAL") { moonSky(1); homes(c);
    cam = C([KNOT.x + 2.2, KNOT.y + 0.3, KNOT.z + 3.6], [KNOT.x - 0.3, KNOT.y + 0.4, KNOT.z - 1], 38); foc(KNOT, 0.002, 0.007); shake = 0.02; }
  if (k === "SUNSET") { dusk(); homes(c, 0.3); moonSky(0.02);
    const z = lerp(-22, -36.5, u), x = -28.5; G({ x, z, y: onHill(x, z), ry: Math.PI, ...walkP(f * 0.2, 0.8), lean: 0.2, expr: "tired" });
    cam = v === 0 ? C([-21, 2.2, -14], [-29, onHill(x, z) + 2, z - 3], 40) : C([-22.5, onHill(x, z) + 2.4, z + 5.5], [x, onHill(x, z) + 1.6, z], 40); foc(V3(x, onHill(x, z) + 1.5, z)); }
  const grimPull = (h: number) => { const x = -28.6, z = -38.6, y = onHill(x, z); G({ x, z, y, ry: Math.PI - 0.15, ...pullP(f * 0.28), expr: "tired" }); const mp = moonSky(h, 1.6);
    const hr = handW(c.R.grim, 1); c.rope = [mp.clone().add(V3(0, -RM * 1.6 * 0.98, 0)), V3(-27.6, KNOT.y + 4, -52), hr, hr.clone().add(V3(0.2, -0.6, 0.6)), V3(-29.2, y + 0.1, -38.4), KNOT.clone()]; return { x, z, y, mp }; };
  if (k === "PULLS") { dusk(); homes(c, 0.4); const q = grimPull(lerp(0.05, 0.45, u));
    cam = C([q.x + 5, gY(q.x + 5, q.z - 4.5) + 1.9, q.z - 4.5], [q.x - 0.2, q.y + 1.9, q.z], 40); foc(V3(q.x, q.y + 1.5, q.z)); }
  if (k === "TIES") { dusk(); homes(c, 0.6); const mp = moonSky(lerp(0.6, 1, ez(Math.min(1, u * 1.5))), 2); const x = -29.2, z = -40.0;
    G({ x, z, y: onHill(x, z), ry: Math.PI, aR: [-1.3 + 0.25 * Math.sin(f * 0.5), 0.2, -1.2], aL: [-1.3 - 0.25 * Math.sin(f * 0.5), -0.2, -1.2], nod: 0.3, expr: "happy" });
    cam = v === 0 ? C([-24.5, KNOT.y + 0.6, -35.5], [-29.8, KNOT.y + 0.3, -41], 42) : C([-20, KNOT.y + 2, -30], [-28, KNOT.y + 6, -50], 46); foc(V3(-29.5, KNOT.y, -40.6)); }
  if (k === "SLEEP") { homes(c, 1 - sm(0.1, 0.8, u)); moonSky(1);
    cam = lc(C([-6, 5, 24], [-12, 3, -6], 46), C([-6, 6.5, 20], [-12, 4.5, -8], 44), ez(u)); foc(V3(-10, 2, -10), 0.0008, 0.003); }
  if (k === "FINN" || k === "NEXT") { dusk(); homes(c, 0.5); moonSky(0.02); const fd = door(FH), gd = door(GH);
    if (k === "FINN") { F({ x: fd.x + 0.4, z: fd.z + 0.4, ry: -0.25, aR: [-2.6 + 0.35 * Math.sin(f * 0.35), 0.5, -0.5], expr: "grin" }); cam = lc(C([fd.x + 1.8, 2.0, fd.z + 6.3], [fd.x + 0.4, 1.95, fd.z], 34), C([fd.x + 1.3, 1.95, fd.z + 5.2], [fd.x + 0.4, 1.95, fd.z], 34), ez(u)); foc(V3(fd.x + 0.4, 1.8, fd.z + 0.4)); }
    else { F({ x: -13.5, z: -7.0, ry: 0.9, aL: [-0.4, -0.2, -0.3], aR: [-2.5 + 0.3 * Math.sin(f * 0.3), 0.5, -0.5], turn: 0.3, expr: "happy" }); G({ x: -10.8, z: -7.3, ry: -0.8, aR: [-2.4 + 0.3 * Math.sin(f * 0.3 + 1), 0.4, -0.6], expr: "happy" });
      cam = lc(C([-12.1, 2.4, 3.6], [-12.1, 1.9, -7.2], 40), C([-12.1, 2.3, 2.4], [-12.1, 1.9, -7.2], 40), ez(u)); foc(V3(-12.1, 1.9, -7.1)); } }
  const gd = door(GH);
  if (k === "SNEEZE") { dusk(); homes(c, 0.5); moonSky(0.02); const sn = sm(0.35, 0.5, u), rec = sm(0.5, 0.65, u);
    G({ x: gd.x, z: gd.z + 0.6, ry: 0, lean: lerp(-0.25, 0.55, sn) * (1 - 0.4 * rec), nod: lerp(-0.3, 0.4, sn), aR: [-1.6, 0.2, -1.4], aL: [-0.3, -0.2, -0.3], expr: sn < 0.5 ? "worried" : "shocked" });
    cam = C([gd.x + 0.6, 2.1, gd.z + 5.6], [gd.x, 2.0, gd.z], 36); foc(V3(gd.x, 2, gd.z + 0.6)); shake = u > 0.4 && u < 0.6 ? 0.06 : 0; }
  if (k === "BACK") { dusk(); homes(c, 0.5); moonSky(0.02);
    G({ x: gd.x, z: gd.z + 0.6, ry: 0.2, lean: 0.85, nod: -0.5, aR: [0.8, 0.5, -1.6], aL: [-0.6, -0.4, -0.6], lL: [0.1, 0.3], lR: [-0.1, 0.3], expr: "shocked", sq: 1 - 0.04 * Math.sin(t * 0.6) });
    cam = C([gd.x + 5.2, 2.3, gd.z + 6.8], [gd.x, 1.6, gd.z + 0.6], 40); foc(V3(gd.x, 1.5, gd.z + 0.6)); }
  if (k === "YOU") { dusk(); homes(c, 0.5); moonSky(0.02); const pt = t > 44;
    G({ x: gd.x, z: gd.z + 0.6, ry: 0.5, lean: 0.75, nod: -0.25, aR: pt ? [-1.5, 0.1, 0] : [0.8, 0.5, -1.6], aL: [-0.4, -0.3, -0.4], lL: [0.1, 0.3], lR: [-0.1, 0.3], expr: "grumpy" });
    F({ x: gd.x + 3.2, z: gd.z + 3.0, ry: -2.2, expr: pt ? "shocked" : "worried", aL: [-0.2, -0.2, -0.3], aR: [-0.2, 0.2, -0.3] });
    cam = !pt ? C([gd.x - 2.2, 2.2, gd.z + 8.5], [gd.x + 0.1, 1.6, gd.z + 0.6], 36) : C([gd.x - 0.5, 2.1, gd.z + 2.4], [gd.x + 3.2, 1.95, gd.z + 3.0], 36);
    foc(pt ? V3(gd.x + 3.2, 2, gd.z + 3) : V3(gd.x, 1.6, gd.z + 0.6)); }
  const finnPull = (h: number, A = 1, wob = 0) => { const x = -28.6, z = -38.6, y = onHill(x, z); const pp = pullP(f * 0.3, A); if (wob) { pp.aR = [pp.aR![0] + 0.25 * Math.sin(f * 1.1), 0.12, -0.4 - 0.5 * (0.5 + 0.5 * Math.sin(f * 0.9))]; pp.aL = [pp.aL![0] + 0.25 * Math.sin(f * 1.2 + 1), -0.12, -0.4 - 0.5 * (0.5 + 0.5 * Math.sin(f * 0.8 + 2))]; }
    F({ x, z, y, ry: Math.PI - 0.15, ...pp, expr: wob ? "tired" : "grumpy" }); const mp = moonSky(h, 1.6);
    const hr = handW(c.R.finn, 1); c.rope = [mp.clone().add(V3(0, -RM * 1.6 * 0.98, 0)), V3(-27.6, KNOT.y + 4, -52), hr, hr.clone().add(V3(0.2, -0.6, 0.6)), V3(-29.2, y + 0.1, -38.4), KNOT.clone()]; return { x, z, y, mp }; };
  if (k === "PULL2") { dusk(); homes(c, 0.4); const q = finnPull(lerp(0.05, 0.25, u));
    cam = C([q.x + 5, gY(q.x + 5, q.z - 4.5) + 1.9, q.z - 4.5], [q.x - 0.2, q.y + 1.9, q.z], 40); foc(V3(q.x, q.y + 1.5, q.z)); }
  if (k === "NOODLE") { dusk(); homes(c, 0.4); const q = finnPull(lerp(0.25, 0.45, u), 0.6, 1);
    const sw = X.sweat; sw.forEach((s, i) => { const ph = ((f * 0.04 + i / sw.length) % 1); s.visible = true; s.position.set(q.x + (i % 2 ? 0.45 : -0.45), q.y + 2.65 - ph * 0.6, q.z - 0.1 + ph * 0.3); s.scale.setScalar(1 - ph * 0.5); });
    cam = C([q.x + 1.3, q.y + 2.0, q.z - 3.6], [q.x, q.y + 1.9, q.z], 34); foc(V3(q.x, q.y + 1.9, q.z)); }
  if (k === "DIDIT") { dusk(); homes(c, 0.6); const mp = moonSky(lerp(0.5, 1, ez(u)), 2);
    if (v === 1) { cam = C([-14, 2.2, 8], [-24, 16, -50], 48); foc(mp, 0.0004, 0.002); }
    else if (v === 2) { ["n0", "n1", "n2", "n3", "baker", "mayor"].forEach((n, i) => showP(c, n, { x: -16 + i * 2.6, z: (i % 2 ? 2.2 : -1.2), ry: Math.PI - 0.35 + 0.15 * i, ...cheerP(f * 0.35 + i), expr: "grin" }));
      cam = C([-8, 2.4, 9], [-10, 4.5, -4], 46); foc(V3(-9, 2, 0)); }
    else { const x = -28.6, z = -38.6, y = onHill(x, z); F({ x, z, y, ry: 0.25, ...cheerP(f * 0.4), expr: "grin" }); c.rope = skyRope(mp, RM * 2);
      cam = C([x + 1.5, y + 2.2, z + 6.5], [x - 0.6, y + 2.4, z - 4], 44); foc(V3(x, y + 1.5, z)); } }
  if (k === "KNOT") { dusk(); homes(c, 0.6); moonSky(1); const x = -29.2, z = -39.8;
    F({ x, z, y: onHill(x, z), ry: Math.PI - 0.4, aR: t < 40 ? [-1.2 + 0.3 * Math.sin(f * 0.6), 0.2, -1.2] : [-2.5, 0.4, -0.4], aL: [-1.2, -0.2, -1.2], nod: 0.25, expr: "grin" });
    cam = v === 0 ? C([-26.5, KNOT.y + 0.2, -37.4], [-29.9, KNOT.y + 0.1, -41.2], 34) : C([-25.8, KNOT.y + 0.6, -36.4], [x, KNOT.y + 0.3, z - 0.6], 40); foc(KNOT, 0.0025, 0.008); }
  if (k === "SNAP") { homes(c, 0.3); const brk = t >= 44; const mp = moonSky(1); c.knot = brk ? 2 : 1;
    if (brk) { const a = sm(44, 58, t); c.rope = [KNOT.clone().add(V3(0.3, 1.2 * a + 0.2, -0.6 - a * 2)), V3(-29.4, KNOT.y + 2 + a * 3, -48), V3(-28, KNOT.y + 5 + a * 4, -55), mp.clone().add(V3(0, -RM * 1.96, 0))]; }
    cam = C([KNOT.x + 2.4, KNOT.y + 0.5, KNOT.z + 3.4], [KNOT.x - 0.2, KNOT.y + 0.6, KNOT.z - 0.8], 36); foc(KNOT, 0.0025, 0.008); shake = brk && t < 58 ? 0.06 : 0; }
  if (k === "DROP" || k === "BOUNCE") { homes(c, 0.3); const top = atS(0).p.clone().add(V3(0, RM, 0));
    let pos: THREE.Vector3; if (k === "DROP") { const a = sm(8, 34, t); pos = skyPos(1).lerp(top, a * a); M0.g.scale.setScalar(lerp(2, 1, a)); dust(c, atS(0).p, B0("DROP") + 34, 12, 2.8); if (t >= 34 && t < 46) shake = 0.12; }
    else { const b = Math.sin(Math.PI * Math.min(1, t / 20)); pos = top.clone().add(V3(0, 3.2 * b, 0)); M0.g.scale.setScalar(1); dust(c, atS(0).p, B0("BOUNCE") + 20, 10, 2.6); }
    bright(0.6, 0.12); M0.g.visible = true; M0.g.position.copy(pos); M0.light.intensity = 22; c.rope = [pos.clone().add(V3(0, -RM * 0.6, 0)), V3(pos.x + 1, gY(pos.x + 1, pos.z + 2) + 0.1, pos.z + 2.5), V3(-29.4, gY(-29.4, -40.5) + 0.1, -40.5), KNOT.clone().add(V3(0.2, -0.4, 0.2))]; c.knot = 2;
    cam = C([-21, gY(-21, -26) + 3, -26], [-30, top.y + (k === "DROP" ? 3 : 1.5), -37.5], 46); foc(top, 0.0008, 0.003); }
  if (k === "ROLL") { homes(c, 0.3); const s = moonS(f); trail(s, 9);
    const p = M0.g.position; cam = v === 0 ? C([-14, 8, -26], [p.x, p.y, p.z], 38) : C([-24, 3.2, 8], [p.x, p.y, p.z], 42); foc(p, 0.0012, 0.005); shake = 0.03; }
  if (k === "PARK" || k === "SWINGS" || k === "CATS" || k === "LAUNDRY") { homes(c, 0.3); const s = moonS(f); trail(s, 9); const p = M0.g.position.clone();
    if (k === "PARK") { cam = v === 0 ? C([p.x - 24, 4.5, p.z - 3], [p.x, 2.2, p.z], 36) : C([p.x + 18, 7.5, p.z + 2], [p.x, 2.0, p.z], 40); foc(p); }
    if (k === "SWINGS") { cam = C([15.4, 2.4, 22], [16, 2.0, 12], 40); foc(V3(16, 1.6, 13)); }
    if (k === "CATS") { cam = C([24.5, 2.0, 19.0], [24.5, 1.2, 13.2], 34); foc(V3(24.5, 1.2, 13.2), 0.002, 0.007); }
    if (k === "LAUNDRY") { cam = C([33.4, 2.3, 21.5], [33, 1.9, 12.5], 40); foc(V3(33, 2, 13.5)); } }
  if (k === "GRAB" || k === "FAST") { homes(c, 0.3); const s = moonS(f);
    if (k === "GRAB" && v === 0) { const ss = s; const a = atS(ss - 9.5); const grab = sm(0.2, 0.45, su); const fx = a.p.x - a.d.z * 1.2, fz = a.p.z + a.d.x * 1.2;
      F({ x: fx, z: fz, ry: Math.atan2(a.d.x, a.d.z) - 0.6 * (1 - grab), lean: 0.4 * grab, aR: [-1.2 - 0.6 * grab, 0.2, -0.3], aL: [-0.6, -0.2, -0.4], lL: [-0.4 * grab, 0.2], lR: [0.3 * grab, 0.3], expr: "shocked" });
      trail(s, 9.3, grab > 0.5 ? handW(c.R.finn, 1) : undefined); cam = C([fx - a.d.x * 7 + a.d.z * 1.2, 2.6, fz - a.d.z * 7 - a.d.x * 1.2], [fx + a.d.x * 3, 1.7, fz + a.d.z * 3], 42); foc(V3(fx, 1.3, fz)); }
    else { const a = runF(s, 8.5, { expr: "shocked", aR: [-1.4, 0.2, -0.3] }); trail(s, 8.3, handW(c.R.finn, 1)); speed = k === "FAST" ? 0.8 : 0.5;
      const pf = V3(a.p.x, 1.6, a.p.z); const mp = M0.g.position; cam = v === 1 ? C([mp.x + a.d.x * 17 + a.d.z * 3, 11, mp.z + a.d.z * 17 - a.d.x * 3], [pf.x, 1.0, pf.z], 40) : C([pf.x - a.d.x * 6.5 + a.d.z * 0.5, 2.6, pf.z - a.d.z * 6.5 - a.d.x * 0.5], [pf.x + a.d.x * 4, 1.9, pf.z + a.d.z * 4], 44);
      foc(pf); shake = 0.03; } }
  if (k === "LAKE") { homes(c, 0.3); const s = moonS(f); const a = runF(s, 8.5, { expr: "shocked", aR: [-1.4, 0.2, -0.3] }); trail(s, 8.3, handW(c.R.finn, 1)); speed = 0.4;
    const mp = M0.g.position; cam = v === 0 ? C([a.p.x - a.d.x * 9, 8, a.p.z - a.d.z * 9], [LAKE.x, 0, LAKE.z - 2], 44) : C([LAKE.x + 1, 3.2, LAKE.z + LAKE.r + 6], [mp.x, 1.8, mp.z], 40); foc(v === 0 ? mp : V3(mp.x, 2, mp.z), 0.0008, 0.004); }
  if (k === "SWIM") { homes(c, 0.3); const s = moonS(f); trail(s, 8.3); const a = atS(s - 8.5); const sc = V3(a.p.x + a.d.z * 4.6 + a.d.x * 1.5, 2.05, a.p.z - a.d.x * 4.6 + a.d.z * 1.5); F({ x: a.p.x, z: a.p.z, ry: Math.atan2(sc.x - a.p.x, sc.z - a.p.z), expr: t < 30 ? "worried" : "grin", tilt: t > 30 ? 0.25 : 0, aR: [-0.3, 0.6, -0.5], aL: [-0.3, -0.6, -0.5] });
    trail(s, 8.3, handW(c.R.finn, 1)); cam = C([sc.x, sc.y, sc.z], [a.p.x, 1.95, a.p.z], 34); foc(V3(a.p.x, 2, a.p.z)); }
  if (k === "KNOCK") { homes(c, 0.6); const s = moonS(f); moonRoll(s); const d = door(v === 2 ? 5 : 6);
    if (v === 2) { const x = lerp(d.x - 10, d.x - 1.5, Math.min(1, st / 16)); F({ x, z: d.z + 0.6, ry: st < 16 ? Math.PI / 2 : Math.PI, ...(st < 16 ? runP(f * 0.42, 1) : { aR: [-1.6 + 0.5 * Math.abs(Math.sin(f * 0.6)), 0.1, -1.1], lean: 0.1 }), expr: "grumpy" });
      cam = C([d.x + 4.5, 2.0, d.z + 6], [d.x - 1.5, 1.8, d.z], 40); foc(V3(d.x - 1.5, 1.8, d.z)); }
    else { const x = lerp(d.x - 14, d.x + 2, su); F({ x, z: d.z + 1.2, ry: Math.PI / 2, ...runP(f * 0.42, 1), expr: "grumpy" }); speed = 0.5; cam = C([x + 3, 1.9, d.z + 7.5], [x, 1.8, d.z + 1.2], 44); foc(V3(x, 1.8, d.z + 1.2)); } }
  if (k === "LOOSE") { homes(c, 0.8); const d = door(6); F({ x: d.x - 2, z: d.z + 2, ry: 0.3, aR: [-2.4, 0.3, -1.6], aL: [-2.4, -0.3, -1.6], nod: -0.25, expr: "shocked", bob: 0.04 * Math.sin(f * 0.8) });
    cam = C([d.x - 1.4, 2.0, d.z + 6.2], [d.x - 2, 2.1, d.z + 2], 32); foc(V3(d.x - 2, 2.1, d.z + 2)); }
  const comeOut = (n: string, hi: number, extra: Partial<P2> = {}) => { const d = door(hi); const z = d.z + lerp(0, 5, Math.min(1, t / 30)); showP(c, n, { x: d.x, z, ry: homeAt(hi).side < 0 ? 0 : Math.PI, ...runP(f * 0.42, 1), ...extra }); return { x: d.x, z }; };
  if (k === "BAKER") { homes(c, 0.8); const q = comeOut("baker", 5, { expr: "shocked" }); cam = C([q.x + 1.5, 1.9, q.z + 7], [q.x, 2.0, q.z], 38); foc(V3(q.x, 2, q.z)); }
  if (k === "MAYOR") { homes(c, 0.8); const q = comeOut("mayor", 1, { expr: "worried" }); cam = C([q.x + 1.5, 1.9, q.z + 7], [q.x, 2.0, q.z], 38); foc(V3(q.x, 2, q.z)); }
  if (k === "KID") { homes(c, 0.8); const q = comeOut("kid", 2, { expr: "grumpy" }); cam = C([q.x - 1.2, 1.9, q.z + 7], [q.x, 2.0, q.z], 38); foc(V3(q.x, 2, q.z)); }
  // tug of war: the whole town on the rope behind the moon
  const tug = (s: number, pullA = 1) => { const { pos, d } = moonRoll(s); const names = ["finn", "kid", "baker", "mayor", "n0", "n1", "n2", "n3"]; const hands: THREE.Vector3[] = [];
    names.forEach((n, i) => { const a = atS(s - 7 - i * 1.7); const ry = Math.atan2(a.d.x, a.d.z); const sd = i % 2 ? 0.45 : -0.45; showP(c, n, { x: a.p.x + a.d.z * sd, z: a.p.z - a.d.x * sd, y: gY(a.p.x + a.d.z * sd, a.p.z - a.d.x * sd), ry, ...pullP(f * 0.3 + i * 0.7, pullA), expr: n === "finn" ? "grumpy" : i % 3 ? "worried" : "grumpy" }); hands.push(handW(c.R[n], i % 2 ? 0 : 1)); });
    c.rope = [pos.clone().add(V3(0, -RM * 0.55, 0)), ...hands, hands[hands.length - 1].clone().add(V3(-d.x * 1.5, -0.9, -d.z * 1.5))]; return { pos, d }; };
  if (k === "WE") { homes(c, 0.8); const s = moonS(f); const q = tug(s); const mid = atS(s - 12).p;
    const fa = atS(s - 7); cam = v === 0 ? C([66, 15, 3], [50, 0.5, 4.5], 44) : C([fa.p.x + fa.d.x * 4.2 + fa.d.z * 3.2, 2.3, fa.p.z + fa.d.z * 4.2 - fa.d.x * 3.2], [fa.p.x, 1.7, fa.p.z], 38); foc(v === 0 ? V3(mid.x, 1.5, mid.z) : V3(fa.p.x, 1.8, fa.p.z), 0.0008, 0.004); }
  if (k === "STOP") { homes(c, 0.8); const q = tug(PLEN, 0.4); cam = C([q.pos.x + q.d.x * 15 + 1.5, 2.0, q.pos.z + q.d.z * 15], [q.pos.x - q.d.x * 4, 1.6, q.pos.z - q.d.z * 4], 40); foc(q.pos); }
  if (k === "FACE") { homes(c, 0.8); const q = tug(PLEN, 0.2); const fp = handW(c.R.finn, 1); void fp;
    const a = atS(PLEN - 3.7); F({ x: a.p.x, z: a.p.z, ry: Math.atan2(-a.d.x, -a.d.z), nod: -0.1, tilt: 0.12, aR: [-0.4, 0.3, -0.4], aL: [-0.4, -0.3, -0.4], expr: "grin" }); c.rope = null;
    const cpos = V3(a.p.x - a.d.x * 3.2 + a.d.z * 0.5, 2.05, a.p.z - a.d.z * 3.2 - a.d.x * 0.5); cam = C([cpos.x, cpos.y, cpos.z], [a.p.x, 2.15, a.p.z], 36); M0.light.position.copy(cpos).sub(M0.g.position).add(V3(0, 0.6, 0)); M0.light.intensity = 5; foc(V3(a.p.x, 2.1, a.p.z)); post = { ...post, bloom: 0.8 }; }
  if (k === "UPHILL") { dusk(); homes(c, 0.4); const s = lerp(S_ST * 0.6, 4, ez(u)); const q = tug(s, 1); const mid = atS(s - 10).p;
    cam = v === 0 ? C([-23, 12, -7], [-30, mid.y + 1, mid.z - 2], 40) : C([q.pos.x + 4.5, q.pos.y + 0.6, q.pos.z + 3], [mid.x, mid.y + 1.6, mid.z], 40); foc(V3(mid.x, mid.y + 1.5, mid.z), 0.0008, 0.003); }
  if (k === "UP") { dusk(); homes(c, 0.5); const mp = moonSky(lerp(0.15, 1, ez(u)), 2); ["finn", "kid", "baker", "mayor", "n0", "n1", "n2", "n3"].forEach((n, i) => { const x = -29.9 + i * 0.95, z = -33 - (i % 2) * 1.3; showP(c, n, { x, z, y: onHill(x, z), ry: Math.PI + 0.2, ...cheerP(f * 0.35 + i), expr: "grin" }); });
    cam = C([-24.2, onHill(-24.2, -25) + 2.2, -25], [-26.2, 15, -60], 46); foc(mp, 0.0005, 0.002); }
  if (k === "TEACH" || k === "TERR") { dusk(); homes(c, 0.6); moonSky(1); const xg = -28.4, zg = -40.2, xf = -30.5, zf = -39.0;
    G({ x: xg, z: zg, y: onHill(xg, zg), ry: -2.4, lean: 0.25, aR: k === "TERR" ? [-0.5, 0.3, -0.5] : [-1.4 + 0.3 * Math.sin(f * 0.5), 0.2, -1.0], aL: [0.6, -0.4, -1.4], turn: k === "TERR" ? 0.4 * Math.sin(f * 0.35) : 0, expr: k === "TERR" ? "grumpy" : "happy" });
    F({ x: xf, z: zf, y: onHill(xf, zf), ry: 2.6, aR: k === "TERR" && t > 40 ? [-0.3, 0.7, -0.6] : [-0.5, 0.2, -0.4], aL: k === "TERR" && t > 40 ? [-0.3, -0.7, -0.6] : [-0.4, -0.2, -0.4], tilt: k === "TERR" && t > 40 ? 0.2 : 0, nod: 0.2, expr: k === "TERR" && t > 40 ? "grin" : "happy" });
    const mid = V3((xg + xf) / 2, onHill(xg, zg), (zg + zf) / 2); cam = C([mid.x + 1.0, mid.y + 2.4, mid.z + 10.5], [mid.x - 0.2, mid.y + 1.6, mid.z - 0.6], 42); foc(V3(mid.x, mid.y + 1.6, mid.z)); }
  if (k === "PULLER") { dusk(); homes(c, 0.6); const mp = moonSky(1); const x = -28.4, z = -38.4, y = onHill(x, z);
    F({ x, z, y, ry: -0.35, aR: [-2.2, 0.3, -0.6], aL: [-0.4, -0.3, -1.6], expr: "grin", nod: -0.1 }); const hr = handW(c.R.finn, 1); c.rope = [KNOT.clone(), hr, hr.clone().add(V3(0.3, 1.2, -1)), V3(-28.4, KNOT.y + 4.5, -54), mp.clone().add(V3(0, -RM * 1.96, 0))];
    cam = lc(C([x + 1.5, y + 1.3, z + 6.5], [x, y + 2.3, z], 38), C([x + 1.1, y + 1.2, z + 5.2], [x, y + 2.4, z], 36), ez(u)); foc(V3(x, y + 2, z)); }
  if (k === "SUN") { dusk(); homes(c, 0.6); const mp = moonSky(1); const x = -28.4, z = -36.6, y = onHill(x, z);
    F({ x, z, y, ry: 0.15, aR: [-1.0, 0.5, -0.9], aL: [-0.3, -0.2, -0.4], turn: -0.25, nod: -0.15, tilt: 0.12, expr: "grin" }); void mp;
    cam = lc(C([x + 0.8, y + 2.6, z + 5.6], [x - 0.3, y + 0.9, z - 3], 42), C([x + 0.9, y + 2.7, z + 6.6], [x - 0.3, y + 1.0, z - 3], 44), ez(u)); foc(V3(x, y + 1.8, z), 0.001, 0.004); }
  // things the moon rolled past keep glowing
  const ms = moonS(f), rolled = ["PARK", "SWINGS", "CATS", "LAUNDRY", "GRAB", "FAST", "LAKE", "SWIM", "KNOCK"].includes(k);
  glowAll = rolled ? 1 : 0;
  X.G.forEach((m) => (m.emissiveIntensity = 0)); if (rolled) { const gl = (s0: number) => sm(s0 - 3, s0 + 1, ms) * 0.9; X.swing.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m && X.G.includes(m)) m.emissiveIntensity = gl(X.glowS.swing); });
    X.cats.forEach((cg) => cg.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m && X.G.includes(m)) m.emissiveIntensity = gl(X.glowS.bench); }));
    X.laundry.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial; if (m && X.G.includes(m)) m.emissiveIntensity = gl(X.glowS.laundry); }); }
  return { cam, mood, post, shake, roll, speed, glowAll };
};

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const X = buildSets(); const R: Record<string, Rig2> = { finn: makeRig2(FINN), grim: makeRig2(GRIMBLE), baker: makeRig2(BAKER), mayor: makeRig2(MAYOR), kid: makeRig2(KIDL) }; NPCL.forEach((l, i) => (R["n" + i] = makeRig2(l)));
    Object.values(R).forEach((r) => { X.R.add(r.root); (r as any).shadowB = blob(X.R, 0, 0, 1.6, 1.3, 0.8); });
    { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.55, 16), M("#FFFFFF", 0.6)); hat.position.y = 0.95; R.baker.neck.add(hat); const puffH = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10), M("#FFFFFF", 0.6)); puffH.position.y = 1.25; puffH.scale.y = 0.6; R.baker.neck.add(puffH); }
    { const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.9, 16), M("#8FB8FF", 0.7)); cap.position.set(0, 1.05, -0.05); cap.rotation.x = -0.35; R.mayor.neck.add(cap); const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), M("#FFFFFF", 0.6)); pom.position.set(0, 1.42, -0.25); R.mayor.neck.add(pom); }
    { const capK = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), M("#1D3557", 0.6)); capK.position.y = 0.72; R.kid.neck.add(capK); const brim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.4), M("#1D3557", 0.6)); brim.position.set(0, 0.63, -0.42); R.kid.neck.add(brim); }
    X.R.add(skyDome());
    const moonL = new THREE.DirectionalLight("#9DB0FF", 1); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); const sc = moonL.shadow.camera as THREE.OrthographicCamera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 240;
    moonL.shadow.bias = -0.0005; moonL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#7C8CFF", "#3A2E6A", 0.75); const rim = new THREE.DirectionalLight("#B48CFF", 1.0);
    return { X, R, moonL, hemi, rim }; }, []);
  const { X, R, moonL, hemi, rim } = B;
  [...X.walkers, X.leoH].forEach((H) => { H.g.visible = false; H.blob.visible = false; });
  Object.values(R).forEach((r) => { r.root.visible = false; ((r as any).shadowB as THREE.Mesh).visible = false; });
  X.puffs.forEach((s) => (s.visible = false)); X.sweat.forEach((s) => (s.visible = false)); X.mb.g.visible = false; X.moon.visible = false; X.rope.visible = false;
  const c: Ctx = { X, R, f, pi: { i: 0 }, rope: null, knot: 1 };
  const S = stage(c); const { cam, mood } = S;
  if (c.rope && c.rope.length > 1) { X.rope.geometry.dispose(); X.rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.rope), 96, 0.075, 8, false); X.rope.visible = true; }
  X.knot.position.copy(KNOT).add(V3(0, 0, -0.7)); X.knot.visible = c.knot === 1; X.knot.scale.setScalar(1);
  const night = mood === NIGHT; (X.ground.material as THREE.MeshStandardMaterial).color.set(night ? "#8E96CC" : "#F0DCE0"); ((X.hill.material as THREE.MeshStandardMaterial).color).set(night ? "#8E96CC" : "#F0DCE0");
  X.lampMs.forEach((m) => (m.emissiveIntensity = night ? 2.2 : 0.5));
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize();
  moonL.color.set(mood.sunC); moonL.intensity = mood.sun; moonL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); moonL.target.position.copy(cam.l); moonL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); rim.color.set(night ? "#B48CFF" : "#FFC9A0"); }
  { const near = X.posts.map((p) => ({ p, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); X.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = night && near[q].d < 40 ? 4 : 0; }); }
  (X.stars.material as THREE.PointsMaterial).opacity = 0.9 * mood.stars;
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), night ? 50 : 70, night ? 320 : 380);
  const cm = camera as THREE.PerspectiveCamera; const sx = S.shake * 0.5 * Math.sin(f * 0.62), sy = S.shake * 0.5 * Math.sin(f * 0.83 + 1.3);
  cm.position.copy(cam.p).add(V3(sx, sy, 0)); cm.lookAt(cam.l.clone().add(V3(sx * 0.6, sy * 0.6, 0))); if (S.roll) cm.rotateZ(S.roll); cm.fov = cam.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={moonL} /><primitive object={moonL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={X.R} /><PostFX p={S.post} f={f} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["moon", "rope", "grimble", "hill", "oak", "pulls", "finn", "knot", "midnight", "park", "playground", "swings", "cats", "laundry", "glowing", "lake", "fast", "downhill", "baker", "mayor", "pajamas", "sunrise", "puller", "sun", "real", "hundred", "fifty", "town"]);
const REDW = new Set(["snapped", "sneezed", "back", "noodles", "loose", "can't", "swim", "terrible", "pull", "rolling", "dropped", "mean", "stopped"]);
const LOWK = ["SUN", "REAL", "FINN", "SNEEZE", "BACK", "YOU", "NOODLE", "KNOT", "SNAP", "SWIM", "LOOSE", "BAKER", "MAYOR", "KID", "FACE", "TEACH", "PULLER", "TERR", "CATS", "TIES"];
const capTop = (k: string) => (LOWK.includes(k) ? 1540 : 1220);
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : MOON_T, cutN = [...BCUTS, MOON_T].find((c) => c > s) ?? MOON_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/\.\.\.|…/g, "").replace(/[.,?!:"“”]/g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#FFD23A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Chip: React.FC<{ f: number; a: number; b: number; txt: string; red?: boolean }> = ({ f, a, b, txt, red }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f));
  return <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center", opacity: o, transform: `translateY(${lerp(-20, 0, sm(a, a + 6, f))}px)` }}>
    <span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: red ? "#C81E2E" : "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40, letterSpacing: 1 }}>{txt}</span></div>; };
// pull counter (Grimble 1→200 during PULLS, Finn 1→50 during PULL2/NOODLE then →200 in DIDIT)
const cntAt = (f: number): [number, boolean] | null => { const seg: [number, number, number, number][] = [[B0("PULLS"), B0("TIES"), 1, 200], [B0("PULL2"), B0("NOODLE"), 1, 37], [B0("NOODLE"), B0("DIDIT"), 38, 50], [B0("DIDIT"), B0("DIDIT") + 40, 51, 200]];
  for (const [a, b, va, vb] of seg) if (f >= a && f < b) return [Math.round(lerp(va, vb, (f - a) / Math.max(1, b - a))), f >= B0("DIDIT")]; return null; };
const Counter: React.FC<{ f: number }> = ({ f }) => { const c = cntAt(f); if (!c) return null; const [n, done] = c;
  return <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center" }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 88, color: n >= 200 ? "#FFFFFF" : "#FFD23A", background: n >= 200 ? "#2E9B4F" : "rgba(14,16,28,0.86)", border: "6px solid #FFFFFF", padding: "4px 36px", borderRadius: 60, letterSpacing: 2 }}>{n} / 200{done && n >= 200 ? " ✓" : ""}</span></div>; };
const Ask: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => { if (f < a || f >= b) return null; const o = sm(a, a + 4, f) * (1 - sm(b - 4, b, f)), sc = lerp(0.6, 1, ease(sm(a, a + 8, f)));
  return <div style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", opacity: o, transform: `scale(${sc})` }}>
    <span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 80, lineHeight: 1.1, color: "#14141C", background: "#FFD23A", border: "8px solid #14141C", padding: "18px 40px", borderRadius: 50, boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>SHOULD I PULL<br />UP THE SUN?</span></div>; };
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
export const MoonEp: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const endO = sm(END0, END0 + 30, f);
  const speed = k === "FAST" ? 0.8 : ["GRAB", "LAKE", "ROLL"].includes(k) ? 0.4 : k === "KNOCK" ? 0.35 : 0;
  const sn = B0("SNEEZE") + Math.round((B0("BACK") - B0("SNEEZE")) * 0.42), snap = B0("SNAP") + 46, drop = B0("DROP") + 34;
  const kn = B0("KNOCK"); const knocks = [74, 93].map((d) => kn + d);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><EpScene f={f} /></ThreeCanvas> : null}
    {cover ? null : <Speed f={f} o={speed} />}
    {cover ? null : ([["EVERY NIGHT · SUNSET", W(11), W(25) - 3], ["FINN", W(44), W(48) - 3], ["MIDNIGHT", W(103), W(108) - 3, true], ["MRS. PATEL'S LAUNDRY", W(138), W(143) - 3], ["MOONS CAN'T SWIM?", W(169), W(174) - 3, true], ["THE NEW MOON PULLER", W(270), W(275) - 3]] as [string, number, number, boolean?][]).map(([t, a, b, red]) => <Chip key={t} f={f} a={a} b={b} txt={t} red={red} />)}
    {cover ? null : <Counter f={f} />}
    {cover ? null : <><Ask f={f} a={W(285)} b={MOON_T} /><DownArrow f={f} a={W(292)} b={END0 + 20} /></>}
    {cover ? null : <>
      <Burst f={f} a={sn} txt="ACHOO!" x={560} y={420} rot={-7} col="#FFFFFF" bg="#3DB7FF" />
      <Burst f={f} a={B0("BACK") + 32} txt="CRACK!" x={540} y={400} rot={6} col="#FFE14D" bg="#FF4D3D" />
      <Burst f={f} a={snap} txt="SNAP!" x={540} y={380} rot={-5} col="#FFE14D" bg="#FF4D3D" />
      <Burst f={f} a={drop} txt="BOOM!" x={540} y={380} rot={6} col="#FFE14D" bg="#7A4AD8" />
      {knocks.map((a, q) => <Burst key={q} f={f} a={a} txt="KNOCK" x={[280, 800][q]} y={[700, 560][q]} rot={[-10, 8][q]} col="#FFE14D" bg="#7A4A22" />)}
    </>}
    {flash(snap, "#FFFFFF", 6, 0.35)}{flash(drop, "#FFFFFF", 8, 0.4)}
    {ok && !cover ? <Word f={f} k={k} /> : null}
    {cover ? <div style={{ position: "absolute", top: 150, left: 50, right: 50, textAlign: "center" }}><span style={{ display: "inline-block", fontFamily: CAPF, fontSize: 112, lineHeight: 1.08, color: "#FFD23A", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" }}>THE MOON IS<br /><span style={{ color: "#FF4D4D" }}>ON A ROPE</span></span></div> : null}
    {cut && !cover ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {f >= END0 ? <AbsoluteFill style={{ background: "#000", opacity: endO }} /> : null}
  </AbsoluteFill>);
};
export const MoonCover: React.FC = () => <MoonEp still={1486} cover />;
