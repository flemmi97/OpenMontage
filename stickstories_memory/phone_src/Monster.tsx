import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GF, rb, part, CAPF, sm, lerp, V3, FONT, M, box, prism, tex, makeRig, pose, buildWorld, useFredoka, GU, ease } from "./Town";
import type { Look, Rig, Pose } from "./Town";
import { MW } from "./MonsterWords";

// "in this town, every night at 3 AM, the monster picks one house." — own blocky world, no third-party assets.
const LAST = MW[MW.length - 1];
const END0 = LAST[2] + 14;
export const MONSTER_T = END0 + 75;
const LX = 250, PS = -150; // Leo's house interior, police station
const TZ = -4.2, CHZ = -5.45, FAMX = [-1.45, 0, 1.45]; // kitchen table z, chair z, family seats (wide enough that nobody overlaps)
const SHOTS: [string, number][] = [["OPEN", 0], ["PICK", 8], ["MINE", 13], ["HOW", 17], ["LIGHTS", 21], ["WALK", 30], ["KNOCKA", 37], ["NOBODY", 44], ["PETERS", 61], ["LEE", 81], ["MAYOR", 95],
  ["WIN", 115], ["KNOCKX", 130], ["KNOCK", 132], ["RULE1", 133], ["RULE2", 140], ["RULE3", 148], ["BROKE", 156], ["THERE", 160], ["TEETH", 166], ["EYES", 170], ["PAST", 174], ["WHISPER", 188],
  ["TURN", 197], ["FAMILY", 200], ["DARKF", 209], ["SMILE", 215], ["UNDER", 220], ["PETERS2", 224], ["LEE2", 234], ["MAYOR2", 244], ["NEVER", 260], ["MOVED", 268], ["HAND", 278], ["CHAIR", 289],
  ["MOM", 294], ["CLOSE", 304], ["END", -1]];
const W = (i: number) => MW[Math.max(0, Math.min(MW.length - 1, i))][1];
const SH = SHOTS.map(([k, i]) => [k, i < 0 ? END0 : i === 0 ? 0 : W(i) - 3] as [string, number]);
const CUTS = SH.map((x) => x[1]).filter((x) => x > 0);
const shotAt = (f: number) => { let i = 0; for (let q = 0; q < SH.length; q++) if (f >= SH[q][1]) i = q;
  const s = SH[i][1], e = i + 1 < SH.length ? SH[i + 1][1] : MONSTER_T; return { k: SH[i][0], s, e, t: f - s, u: Math.min(1, (f - s) / Math.max(1, e - s)) }; };

// ---------------------------------------------------------------- helpers
const GLOWT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const BEAMT = tex(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.5, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); });
const DISCT = tex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 90, 128, 128, 128); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const glow = (c: string, s: number, o = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWT, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sp.scale.set(s, s, 1); return sp; };
const signTex = (t: string, bg: string, fg: string, w = 512, h = 128, fs = 76) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, w / 2, h / 2 + 4); });
const plane = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
const SKYC: Record<string, THREE.Texture> = {};
const skyTex = (top: string, hor: string) => SKYC[top + hor] ?? (SKYC[top + hor] = (() => { const t = tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.62, hor); gr.addColorStop(1, hor); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }); t.colorSpace = THREE.SRGBColorSpace; return t; })());
const garageT = tex(64, 96, (g) => { g.fillStyle = "#E3D7B4"; g.fillRect(0, 0, 64, 96); g.fillStyle = "#A8987A"; for (let y = 30; y < 96; y += 32) g.fillRect(0, y, 64, 3); const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, "rgba(90,60,30,0.45)"); gr.addColorStop(0.5, "rgba(90,60,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 96); g.fillStyle = "rgba(60,40,20,0.5)"; g.fillRect(8, 30, 3, 40); g.fillRect(44, 10, 2, 30); });

// ---------------------------------------------------------------- cast
const LK: Record<string, Look> = {
  leo: { skin: "#F2C9A0", hair: "#2B1B12", shirt: "#7FB8FF", pants: "#4A6FA5", shoe: "#F5F5F5", style: "messy", pat: "stripe", iris: "#3A7BD5" },
  mom: { skin: "#EFC29C", hair: "#6B3E26", shirt: "#E58FB0", pants: "#3A3A55", long: true, style: "long", pat: "plain", iris: "#4A3020" },
  dad: { skin: "#E2B48F", hair: "#3B2A20", shirt: "#4FA3A5", pants: "#2D3142", style: "short", pat: "plaid", iris: "#4A3020" },
  sis: { skin: "#F2C9A0", hair: "#E0B341", shirt: "#F472B6", pants: "#475569", style: "bob", long: true, pat: "hoodie", iris: "#3A7BD5" },
  peters: { skin: "#EFC29C", hair: "#A0A0A0", shirt: "#F4F4F4", pants: "#3D7FBF", style: "short", glasses: true, pat: "plain", cap: "#FF8FC8" },
  lee: { skin: "#F1C7A5", hair: "#EDEDED", shirt: "#34D399", pants: "#6C5B7B", long: true, style: "bob", glasses: true, pat: "plaid" },
  mayor: { skin: "#EFC29C", hair: "#9A9A9A", shirt: "#2E3550", pants: "#22283A", shoe: "#111111", pat: "suit", style: "short", glasses: true },
  cop: { skin: "#C68F65", hair: "#222222", shirt: "#23395B", pants: "#1B2333", cap: "#1B2333", pat: "plain" },
  c0: { skin: "#C9CDD4", hair: "#16161C", shirt: "#2A2A33", pants: "#1B1B22", shoe: "#111111", style: "short", pat: "plain", iris: "#16161C" },
  c1: { skin: "#C9CDD4", hair: "#16161C", shirt: "#3A2A33", pants: "#1B1B22", shoe: "#111111", style: "long", long: true, pat: "plain", iris: "#16161C" },
  c2: { skin: "#C9CDD4", hair: "#16161C", shirt: "#2A3340", pants: "#1B1B22", shoe: "#111111", style: "messy", pat: "plain", iris: "#16161C" },
  c3: { skin: "#C9CDD4", hair: "#16161C", shirt: "#33302A", pants: "#1B1B22", shoe: "#111111", style: "bob", long: true, pat: "plain", iris: "#16161C" },
};

// ---------------------------------------------------------------- the monster
// rig: root > hips (legs, spine > chest (ribs, arms, neck > head)). legs + arms are solved with 2-bone IK so feet stay planted and hands really touch things.
type Mon = { root: THREE.Group; hips: THREE.Group; spine: THREE.Group; chest: THREE.Group; ribs: THREE.Group; neck: THREE.Group; head: THREE.Group; jaw: THREE.Group;
  sh: THREE.Group[]; el: THREE.Group[]; wr: THREE.Group[]; hip: THREE.Group[]; kn: THREE.Group[]; an: THREE.Group[]; eyes: THREE.Sprite[]; spots: THREE.SpotLight[]; fingers: THREE.Group[][][]; beams: THREE.Mesh[] };
const makeMonster = (): Mon => {
  const root = new THREE.Group();
  const blk = new THREE.MeshPhysicalMaterial({ color: "#0C0B11", roughness: 0.16, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.6 });
  const blkH = new THREE.MeshPhysicalMaterial({ color: "#09080D", roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.2 });
  const chrome = new THREE.MeshStandardMaterial({ color: "#C9CED6", metalness: 1, roughness: 0.18 });
  const beams: THREE.Mesh[] = [];
  const blk2 = new THREE.MeshPhysicalMaterial({ color: "#16141C", roughness: 0.3, metalness: 0.1, clearcoat: 0.6 });
  const gum = new THREE.MeshStandardMaterial({ color: "#2A0408", emissive: "#9A0C18", emissiveIntensity: 0.9, roughness: 0.6 });
  const piv = (p: THREE.Object3D, x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const ball = (p: THREE.Object3D, r: number, x: number, y: number, z: number, m: THREE.Material = blk) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); b.position.set(x, y, z); p.add(b); return b; };
  const bone = (p: THREE.Object3D, r0: number, r1: number, L: number, m: THREE.Material = blk) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, L, 12), m); c.position.y = -L / 2; p.add(c); return c; };
  const hips = piv(root, 0, 3.7, 0);
  const pel = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), blk); pel.scale.set(1.2, 0.55, 0.7); pel.position.y = 0.05; hips.add(pel);
  const hip: THREE.Group[] = [], kn: THREE.Group[] = [], an: THREE.Group[] = [];
  [-0.45, 0.45].forEach((x) => { const h = piv(hips, x, 0, 0); ball(h, 0.22, 0, 0, 0); bone(h, 0.16, 0.12, 2.0); const k = piv(h, 0, -2.0, 0); ball(k, 0.2, 0, 0, 0); bone(k, 0.12, 0.08, 2.0);
    const a = piv(k, 0, -2.0, 0); ball(a, 0.14, 0, 0, 0); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.8, 10), blk); ft.rotation.x = Math.PI / 2; ft.position.set(0, -0.09, 0.36); a.add(ft);
    [-0.09, 0, 0.09].forEach((dx) => { const t = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.32, 8), blk); t.rotation.x = Math.PI / 2; t.position.set(dx, -0.12, 0.88); t.rotation.z = dx * 2; a.add(t); });
    hip.push(h); kn.push(k); an.push(a); });
  const spine = piv(hips, 0, 0, 0);
  for (let k = 0; k < 10; k++) ball(spine, 0.12 - k * 0.003, 0, 0.3 + k * 0.22, -0.12);
  const chest = piv(spine, 0, 2.45, 0);
  const ribs = piv(chest, 0, -0.15, 0);
  for (let k = 0; k < 5; k++) { const w = 0.72 - Math.abs(k - 1.2) * 0.09; [1, -1].forEach((sd) => { const g = new THREE.Group(); g.position.set(0, 0.8 - k * 0.3, 0.0); g.rotation.x = 0.42; g.scale.set(sd, 0.75, 1); ribs.add(g);
    const yg = new THREE.Group(); yg.rotation.y = Math.PI / 2; g.add(yg); const r = new THREE.Mesh(new THREE.TorusGeometry(w, 0.05, 8, 24, Math.PI * 0.88), blk); r.rotation.x = Math.PI / 2; yg.add(r); }); }
  const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.4, 0.1), blk); st.position.set(0, 0.1, 0.56); ribs.add(st);
  const clav = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 10), blk); clav.rotation.z = Math.PI / 2; clav.position.set(0, 0.55, 0.1); chest.add(clav);
  const sh: THREE.Group[] = [], el: THREE.Group[] = [], wr: THREE.Group[] = [], fingers: THREE.Group[][][] = [];
  [-1, 1].forEach((sd, i) => { const sg = piv(chest, sd * 0.98, 0.55, 0.1); ball(sg, 0.2, 0, 0, 0); bone(sg, 0.11, 0.09, 2.5); const e = piv(sg, 0, -2.5, 0); ball(e, 0.15, 0, 0, 0); bone(e, 0.09, 0.07, 2.4);
    const h = piv(e, 0, -2.4, 0); ball(h, 0.17, 0, 0, 0); const fs: THREE.Group[][] = [];
    [-0.22, -0.08, 0.06, 0.2, -sd * 0.28].forEach((dx, k) => { const th = k === 4, fg = piv(h, dx, -0.1, th ? 0.15 : 0.05); fg.rotation.z = dx * 1.2 + (th ? -sd * 0.6 : 0); fg.userData.rz = fg.rotation.z;
      ball(fg, 0.055, 0, 0, 0); bone(fg, 0.045, 0.04, th ? 0.5 : 0.75); const j = piv(fg, 0, th ? -0.5 : -0.75, 0); ball(j, 0.048, 0, 0, 0); bone(j, 0.04, 0.034, th ? 0.4 : 0.6);
      const j2 = piv(j, 0, th ? -0.4 : -0.6, 0); ball(j2, 0.04, 0, 0, 0); const cl = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.42, 8), blk); cl.rotation.x = Math.PI; cl.position.y = -0.21; j2.add(cl); fs.push([fg, j, j2]); });
    sh.push(sg); el.push(e); wr.push(h); fingers.push(fs); void i; });
  const neck = piv(chest, 0, 0.62, 0.2); for (let k = 0; k < 4; k++) ball(neck, 0.11, 0, 0.12 + k * 0.2, 0);
  const head = new THREE.Group(); head.position.y = 0.55; neck.add(head);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.75, 40, 30), blkH); egg.scale.set(1, 1.35, 0.95); egg.position.set(0, 1.05, 0); head.add(egg);
  const eyes: THREE.Sprite[] = [], spots: THREE.SpotLight[] = [];
  [-0.3, 0.3].forEach((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: "#FFFCEB" })); e.position.set(x, 1.35, 0.62); e.scale.set(1.3, 0.5, 0.5); e.rotation.z = x > 0 ? 0.38 : -0.38; head.add(e);
    const bz = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), chrome); bz.position.set(x, 1.35, 0.66); bz.scale.set(1.25, 0.62, 1); bz.rotation.set(-0.15, x * 0.9, x > 0 ? 0.38 : -0.38); head.add(bz);
    const gs = glow("#FFF1B8", 0.55, 0.45); gs.position.set(x, 1.35, 0.8); head.add(gs); eyes.push(gs);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.9, 13, 24, 1, true), new THREE.MeshBasicMaterial({ map: BEAMT, color: "#FFF3CC", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    bm.rotation.x = -Math.PI / 2 + 0.32; bm.position.set(x, 1.35 - 2.05, 0.7 + 6.17); head.add(bm); beams.push(bm);
    const sp = new THREE.SpotLight("#FFF2C8", 0, 45, 0.42, 0.55, 1.2); sp.position.set(x, 1.35, 1.05); const tg = new THREE.Object3D(); tg.position.set(x * 6, -2.5, 12); head.add(sp, tg); sp.target = tg; spots.push(sp); });
  const gumM = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.42, 28, 1, true, -0.78, 1.56), gum); gum.side = THREE.DoubleSide; gumM.position.set(0, 0.64, -0.04); gumM.scale.z = 0.98; head.add(gumM);
  const toothM = new THREE.MeshStandardMaterial({ map: garageT, roughness: 0.45 });
  const arcTooth = (p: THREE.Object3D, th: number, y: number, h: number, r: number, w: number) => { const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), toothM); t.position.set(Math.sin(th) * r, y, Math.cos(th) * r - 0.04); t.rotation.y = th; p.add(t); return t; };
  [[-0.58, 0.17], [-0.29, 0.22], [0, 0.2], [0.29, 0.23], [0.58, 0.16]].forEach(([th, h]) => arcTooth(head, th, 0.84 - h / 2, h, 0.69, 0.19));
  const jaw = piv(head, 0, 0.44, 0.0); [[-0.44, 0.15], [-0.15, 0.18], [0.15, 0.17], [0.44, 0.14]].forEach(([th, h]) => arcTooth(jaw, th, 0.02 + h / 2, h, 0.67, 0.18));
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !((o as THREE.Mesh).material as THREE.Material).transparent) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, hips, spine, chest, ribs, neck, head, jaw, sh, el, wr, hip, kn, an, eyes, spots, fingers, beams };
};
const NY = new THREE.Vector3(0, -1, 0), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
// two-bone IK: rotate `up` and `lo` (bones pointing -y) so the end of `lo` reaches world point tW; the middle joint bends toward world direction poleW
const ik2 = (up: THREE.Object3D, lo: THREE.Object3D, tW: THREE.Vector3, L1: number, L2: number, poleW: THREE.Vector3) => {
  const par = up.parent!; par.updateMatrixWorld(true);
  const pq = par.getWorldQuaternion(new THREE.Quaternion()).invert();
  const t = par.worldToLocal(tW.clone()).sub(up.position); const D = clamp(t.length(), Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.004); const n = t.normalize();
  const p = poleW.clone().applyQuaternion(pq); p.sub(n.clone().multiplyScalar(p.dot(n))); if (p.lengthSq() < 1e-8) p.set(0, 0, 1); p.normalize();
  const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  const dU = n.clone().multiplyScalar(Math.cos(a)).add(p.multiplyScalar(Math.sin(a)));
  up.quaternion.setFromUnitVectors(NY, dU);
  const dL = n.clone().multiplyScalar(D).sub(dU.clone().multiplyScalar(L1)).normalize().applyQuaternion(up.quaternion.clone().invert());
  lo.quaternion.setFromUnitVectors(NY, dL);
};
// orient `o` so its world rotation equals qW
const orientW = (o: THREE.Object3D, qW: THREE.Quaternion) => { o.parent!.updateMatrixWorld(true); o.quaternion.copy(o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qW)); };
const rotX = (a: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
const LC = 4.0, STN = 0.62; // gait cycle length (local units) and stance fraction
const footAt = (u: number, off: number) => { const ph = u + off, n = Math.floor(ph), q = ph - n, P = (k: number) => (k + 0.31 - off) * LC;
  if (q < STN) return { z: P(n) - u * LC, lift: 0, pitch: 0 };
  const s = (q - STN) / (1 - STN), e = s * s * (3 - 2 * s); return { z: lerp(P(n), P(n + 1), e) - u * LC, lift: Math.sin(Math.PI * s) * 0.6, pitch: 0.5 * Math.sin(2 * Math.PI * s) }; };
// jerky "snap and hold" noise for creepy head twitches
const twitch = (f: number, seed: string, per = 19) => { const i = Math.floor(f / per), fr = f / per - i; return lerp(random(seed + i) * 2 - 1, random(seed + (i + 1)) * 2 - 1, sm(0.0, 0.18, fr)); };
type MP = { x: number; z: number; y?: number; ry: number; walk?: number; bow?: number; nod?: number; turn?: number; tilt?: number; jaw?: number;
  reachR?: THREE.Vector3; reachL?: THREE.Vector3; handR?: number; handL?: number; curlR?: number; curlL?: number; poleR?: THREE.Vector3; poleL?: THREE.Vector3; eye?: number; sc?: number; beam?: number; spot?: number; twitchA?: number };
const poseM = (m: Mon, p: MP) => { const f = GF.f, sc = p.sc ?? 1, b = p.bow ?? 0; m.root.visible = true; m.root.position.set(p.x, p.y ?? 0, p.z); m.root.rotation.set(0, p.ry, 0); m.root.scale.setScalar(sc);
  const walking = p.walk !== undefined, u = walking ? (p.walk as number) / sc / LC : 0, cyc = 2 * Math.PI * u;
  const breath = Math.sin(f * 0.09);
  // hips + spine
  const bob = walking ? 0.11 * Math.cos(2 * cyc - 2 * Math.PI * 0.62) : 0.03 * breath;
  m.hips.position.set(walking ? -0.13 * Math.cos(cyc - 2 * Math.PI * 0.31) : 0, lerp(3.68, 1.2, b) + bob, lerp(0, -0.2, b));
  m.hips.rotation.set(0, walking ? 0.1 * Math.sin(cyc) : 0, walking ? 0.05 * Math.cos(cyc - 2 * Math.PI * 0.31) : 0);
  m.spine.rotation.set(lerp(0.3, 0.7, b) + (walking ? 0.04 * Math.cos(2 * cyc) : 0.02 * breath), walking ? -0.17 * Math.sin(cyc) : 0, walking ? -0.07 * Math.cos(cyc - 2 * Math.PI * 0.31) : 0);
  m.chest.rotation.set(lerp(0.0, 0.25, b), walking ? -0.08 * Math.sin(cyc) : 0, 0);
  m.ribs.scale.set(1 + 0.025 * breath, 1 + 0.02 * breath, 1 + 0.03 * breath);
  const ta = p.twitchA ?? 1, nP = lerp(0.05, 1.2, b);
  m.neck.rotation.set(nP + 0.03 * Math.sin(f * 0.11), (p.turn ?? 0) * 0.5 + 0.12 * ta * twitch(f, "nt"), 0.05 * ta * twitch(f, "nz", 23));
  const totP = m.spine.rotation.x + m.chest.rotation.x + m.neck.rotation.x;
  m.head.rotation.set(-totP + (p.nod ?? 0) + 0.06 * ta * twitch(f, "hx", 29), (p.turn ?? 0) * 0.5 + 0.1 * ta * twitch(f, "hy", 17), (p.tilt ?? 0) + 0.16 * ta * twitch(f, "hz", 31));
  m.jaw.rotation.x = (p.jaw ?? 0.1) + 0.04 * Math.sin(f * 0.11);
  m.root.updateMatrixWorld(true);
  const rq = m.root.getWorldQuaternion(new THREE.Quaternion()), L2W = (v: THREE.Vector3) => m.root.localToWorld(v.clone()), D2W = (v: THREE.Vector3) => v.clone().applyQuaternion(rq).normalize();
  // legs: planted feet
  const fz: number[] = [];
  [0, 1].forEach((i) => { const sd = i ? 1 : -1; let t: THREE.Vector3, pitch = 0;
    if (walking) { const fa = footAt(u, i * 0.5); t = V3(sd * 0.5, 0.19 + fa.lift, fa.z); pitch = fa.pitch; fz.push(fa.z); }
    else { t = V3(sd * lerp(0.5, 0.8, b), 0.19, lerp(i ? -0.1 : 0.12, i ? 0.35 : 0.6, b)); fz.push(0); }
    ik2(m.hip[i], m.kn[i], L2W(t), 2.0, 2.0, D2W(V3(sd * lerp(0.12, 0.9, b), 0, 1)));
    orientW(m.an[i], rq.clone().multiply(rotX(pitch))); });
  // arms
  [0, 1].forEach((i) => { const sd = i ? 1 : -1, reach = i ? p.reachR : p.reachL;
    let tW: THREE.Vector3;
    if (reach) tW = reach.clone();
    else { m.sh[i].updateMatrixWorld(true); const s = m.root.worldToLocal(m.sh[i].getWorldPosition(new THREE.Vector3()));
      const sw = walking ? -0.65 * fz[1 - i] : 0.05 * Math.sin(f * 0.05 + i);
      tW = L2W(V3(s.x + sd * lerp(0.35, 0.2, b), Math.max(0.6, s.y - lerp(4.3, 3.6, b)), s.z + 0.3 + sw)); }
    const pole = (i ? p.poleR : p.poleL) ?? D2W(V3(sd * 0.6, 0, -1));
    ik2(m.sh[i], m.el[i], tW, 2.5, 2.4, pole);
    const hp = i ? p.handR : p.handL; if (hp !== undefined) orientW(m.wr[i], rq.clone().multiply(rotX(-hp))); else m.wr[i].quaternion.identity();
    const cu = (i ? p.curlR : p.curlL) ?? 0.35; m.fingers[i].forEach((fg, k) => { const tw = 0.15 * Math.sin(f * 0.13 + k * 1.3 + i * 2); fg[0].rotation.x = -(cu + tw); fg[1].rotation.x = -(cu + tw * 0.7); fg[2].rotation.x = -(cu * 0.9 + tw * 0.5); }); });
  const e = p.eye ?? 1; m.eyes.forEach((g) => ((g.material as THREE.SpriteMaterial).opacity = 0.5 * e)); m.beams.forEach((bm) => { bm.visible = e > 0.05 && (p.beam ?? 1) > 0; (bm.material as THREE.MeshBasicMaterial).opacity = 0.16 * e * (p.beam ?? 1); }); m.spots.forEach((sp) => (sp.intensity = 90 * e * (p.spot ?? 1))); };

// ---------------------------------------------------------------- sets
type X = { root: THREE.Group; wins: { m: THREE.MeshStandardMaterial; x: number }[]; leoWin: THREE.MeshStandardMaterial; door: THREE.Group; pdoor: THREE.Group; chairM: THREE.Group; moon: THREE.Sprite; fx: THREE.Sprite[]; roller: THREE.Group; hallLamp: THREE.PointLight; kitLamp: THREE.PointLight };
const house = (p: THREE.Object3D, x: number, z: number, ry: number, col: string, roof: string, w = 7, h = 5.2, d = 5.5) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  box(g, w, h, d, 0, h / 2, 0, col); const r = new THREE.Mesh(prism(w + 0.7, 2.0, d + 0.7), M(roof, 0.8)); r.position.set(0, h, 0); r.castShadow = true; g.add(r);
  box(g, 1.3, 0.2, 1.4, -1.2, 0.1, d / 2 + 0.7, "#B9B4AA"); return g; };
const buildSets = (world: THREE.Group): X => {
  const R0 = new THREE.Group();
  // per-window materials on the generic houses so lights can go out in a wave
  const wins: { m: THREE.MeshStandardMaterial; x: number }[] = []; const winBase = M("#9EDCFF", 0.25), lampBase = M("#FFF2B3");
  world.updateMatrixWorld(true);
  world.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; if (me.material === winBase || me.material === lampBase) { const m = new THREE.MeshStandardMaterial({ color: "#3A4A66", emissive: "#FFB54D", emissiveIntensity: 0, roughness: 0.3 }); me.material = m; const v = new THREE.Vector3(); me.getWorldPosition(v); wins.push({ m, x: v.x }); } });
  // Leo's house (street, side +1 at x 4)
  const lh = house(R0, 4, 10, Math.PI, "#8FA3B8", "#3D5A80"); const leoWin = new THREE.MeshStandardMaterial({ color: "#3A4A66", emissive: "#FFC870", emissiveIntensity: 1.6 });
  box(lh, 1.1, 2.1, 0.12, -1.2, 1.05, 2.8, "#5B3A22"); box(lh, 1.4, 1.1, 0.12, 1.6, 3.5, 2.8, "#FFFFFF"); box(lh, 1.2, 0.9, 0.14, 1.6, 3.5, 2.82, leoWin); box(lh, 1.4, 1.1, 0.12, 1.6, 1.4, 2.8, "#FFFFFF"); box(lh, 1.2, 0.9, 0.14, 1.6, 1.4, 2.82, M("#2A3346", 0.3));
  // Peters' pink house (side -1 at x -19), with an opening door
  const ph = house(R0, -19, -10, 0, "#FF8FC8", "#B23A48"); box(ph, 1.4, 1.1, 0.12, 1.6, 3.5, 2.8, "#FFFFFF"); box(ph, 1.2, 0.9, 0.14, 1.6, 3.5, 2.82, M("#2A3346", 0.3)); box(ph, 1.4, 1.1, 0.12, 1.6, 1.4, 2.8, "#FFFFFF"); box(ph, 1.2, 0.9, 0.14, 1.6, 1.4, 2.82, M("#2A3346", 0.3));
  box(ph, 1.2, 2.2, 0.1, -1.2, 1.1, 2.76, "#0A0A0E", false); const pdoor = new THREE.Group(); pdoor.position.set(-1.75, 0, 2.82); ph.add(pdoor); box(pdoor, 1.1, 2.1, 0.12, 0.55, 1.05, 0, "#7A4A2C"); box(pdoor, 0.12, 0.12, 0.1, 0.95, 1.05, 0.1, "#FFD166");
  const roller = new THREE.Group(); box(roller, 0.06, 0.9, 0.06, 0, -0.35, 0.18, "#3A3F4B"); box(roller, 0.6, 0.18, 0.18, 0, -0.8, 0.3, "#FF8FC8"); roller.visible = false;
  // Mrs. Lee's mint house (side +1 at x 23) with a porch
  const lhh = house(R0, 23, 10, Math.PI, "#9BE3C6", "#2A9D8F"); box(lhh, 4.2, 0.25, 2.4, 0.6, 0.12, 3.9, "#C9A27A"); [-1.3, 2.5].forEach((x) => box(lhh, 0.16, 2.8, 0.16, x, 1.4, 5.0, "#FFFFFF")); box(lhh, 4.4, 0.18, 2.6, 0.6, 2.85, 3.9, "#2A9D8F");
  box(lhh, 1.1, 2.1, 0.12, -1.2, 1.05, 2.8, "#3A6B5C"); box(lhh, 1.4, 1.1, 0.12, 1.6, 1.6, 2.8, "#FFFFFF"); box(lhh, 1.2, 0.9, 0.14, 1.6, 1.6, 2.82, M("#2A3346", 0.3));
  // ---- interior of Leo's house (front wall with a real door hole + window hole)
  const I = new THREE.Group(); I.position.set(LX, 0, 0); R0.add(I);
  box(I, 10, 0.1, 16, 0, 0.05, 0, "#9C7550", false); for (let k = -4; k <= 4; k++) box(I, 0.03, 0.11, 12, k * 1.1, 0.06, -2, "#8A6545", false);
  box(I, 12, 0.1, 30, 0, 0.0, 12, M("#2E3B2A", 0.95), false);
  // front wall: big door hole x -0.95..0.95 (3.3 high), window hole x 2.4..3.8; walls 4.0 high
  const WC = "#C8B8A0", WZ = 4, WH = 4.0; box(I, 4.05, WH, 0.25, -2.975, WH / 2, WZ, WC); box(I, 1.45, WH, 0.25, 1.675, WH / 2, WZ, WC); box(I, 1.2, WH, 0.25, 4.4, WH / 2, WZ, WC); box(I, 1.9, WH - 3.3, 0.25, 0, (WH + 3.3) / 2, WZ, WC);
  box(I, 1.4, 1.3, 0.25, 3.1, 0.65, WZ, WC); box(I, 1.4, WH - 2.6, 0.25, 3.1, (WH + 2.6) / 2, WZ, WC); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.3), new THREE.MeshStandardMaterial({ color: "#9FB8D8", transparent: true, opacity: 0.18, roughness: 0.05 })); gl.position.set(3.1, 1.95, WZ + 0.05); I.add(gl);
  box(I, 0.12, 3.35, 0.32, -1.0, 1.675, WZ, "#EDE6D6"); box(I, 0.12, 3.35, 0.32, 1.0, 1.675, WZ, "#EDE6D6"); box(I, 2.12, 0.12, 0.32, 0, 3.36, WZ, "#EDE6D6");
  box(I, 10.4, 3.2, 0.25, 0, 1.6, WZ + 0.2, "#8FA3B8", false).scale.set(1, 1, 0.2); // (thin outside skin is merged visually)
  I.remove(I.children[I.children.length - 1]);
  [-1, 1].forEach((s) => box(I, 0.25, WH, 12, s * 5, WH / 2, -2, "#D9CBB0")); box(I, 10, WH, 0.25, 0, WH / 2, -8, "#D9CBB0"); box(I, 10, 0.2, 12.4, 0, WH + 0.1, -2, "#BFB19A");
  box(I, 0.25, WH, 4.4, -2.1, WH / 2, 1.6, "#D9CBB0"); box(I, 0.25, WH, 4.4, 2.1, WH / 2, 1.6, "#D9CBB0");
  for (let k = 0; k < 3; k++) box(I, 0.7, 0.9, 0.05, 1.96, 2.0, 2.9 - k * 1.3, ["#B23A48", "#3D5A80", "#2A9D8F"][k], false);
  // door hinged on the right (x +0.95), opens inward (rotation.y < 0) along the right half of the hall
  const door = new THREE.Group(); door.position.set(0.95, 0, WZ - 0.05); I.add(door); box(door, 1.9, 3.3, 0.1, -0.95, 1.65, 0, "#6E4A2F"); box(door, 0.1, 0.1, 0.12, -1.7, 1.45, -0.08, "#FFD166"); box(door, 0.1, 0.1, 0.12, -1.7, 1.45, 0.08, "#FFD166"); box(door, 0.08, 0.14, 0.04, -1.7, 1.75, -0.06, "#1B1B22");
  [[-0.95, 2.4], [-0.95, 0.9]].forEach(([x, y]) => box(door, 1.4, 1.1, 0.04, x, y, 0.06, "#5E3F27", false));
  // outside: porch, steps, yard
  box(I, 4, 0.2, 2.2, 0, 0.1, WZ + 1.2, "#B9B4AA"); box(I, 2.2, 0.1, 0.8, 0, 0.05, WZ + 2.6, "#B9B4AA");
  box(I, 10.4, 3.4, 0.15, 0, 1.7, WZ + 0.2, "#8FA3B8").visible = false;
    // kitchen
  box(I, 4.6, 0.1, 1.4, 0, 0.95, TZ, "#8B5E3C"); [[-2.15, -0.6], [2.15, -0.6], [-2.15, 0.6], [2.15, 0.6]].forEach(([a, b]) => box(I, 0.1, 0.9, 0.1, a, 0.45, TZ + b, "#6E4A2F"));
  box(I, 0.3, 0.32, 0.3, 0.75, 1.16, TZ + 0.1, "#E9E2CF"); FAMX.forEach((x) => { box(I, 0.55, 0.04, 0.55, x, 1.02, TZ - 0.25, "#FFFFFF"); box(I, 0.08, 0.04, 0.4, x + 0.4, 1.02, TZ - 0.25, "#C9CED6"); });
  const chair = (x: number, z: number) => { const c = new THREE.Group(); c.position.set(x, 0, z); I.add(c); box(c, 0.6, 0.08, 0.6, 0, 0.6, 0, "#6E4A2F"); box(c, 0.6, 0.8, 0.08, 0, 1.0, -0.3, "#6E4A2F");
    [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([a, b]) => box(c, 0.06, 0.6, 0.06, a, 0.3, b, "#5A3A22")); return c; };
  const chairM = chair(FAMX[0], CHZ); chair(FAMX[1], CHZ); chair(FAMX[2], CHZ);
  box(I, 3.0, 1.0, 0.8, -3.2, 0.5, -7.4, "#E9E2CF"); box(I, 3.0, 0.08, 0.85, -3.2, 1.02, -7.4, "#5B6B7A"); box(I, 1.2, 2.2, 0.7, 3.6, 1.1, -7.4, "#DDE3EA");
  const hallLamp = new THREE.PointLight("#FFC98A", 0, 5, 1.6); hallLamp.position.set(0, 3.5, 1.5); I.add(hallLamp);
  const kitLamp = new THREE.PointLight("#9FB8FF", 0, 7, 1.4); kitLamp.position.set(0, 3.4, -3.5); I.add(kitLamp);
  // police station cell
  const P = new THREE.Group(); P.position.set(PS, 0, 0); R0.add(P);
  box(P, 12, 0.1, 10, 0, 0.05, 1, "#8E98A4", false); box(P, 12, 4, 0.2, 0, 2, -3, "#B9C2CC"); [-1, 1].forEach((s) => box(P, 0.2, 4, 10, s * 6, 2, 1, "#AEB8C3")); box(P, 12, 0.2, 10, 0, 4.0, 1, "#9AA4AF");
  box(P, 0.2, 4, 3, -2.2, 2, -1.5, "#AEB8C3"); box(P, 0.2, 4, 3, 2.2, 2, -1.5, "#AEB8C3");
  for (let x = -2.0; x <= 2.01; x += 0.32) box(P, 0.07, 3.8, 0.07, x, 1.9, 0.05, "#4A505C"); [0.3, 3.7].forEach((y) => box(P, 4.4, 0.12, 0.12, 0, y, 0.05, "#4A505C"));
  box(P, 2.4, 0.35, 1.0, -0.6, 0.55, -2.3, "#6C7682"); box(P, 2.2, 0.15, 0.9, -0.6, 0.8, -2.3, "#E9EEF3"); box(P, 0.6, 0.12, 0.5, -1.4, 0.92, -2.3, "#FFFFFF");
  plane(P, 2.2, 0.5, 0, 3.4, -2.88, new THREE.MeshBasicMaterial({ map: signTex("CELL 1", "#2E3550", "#FFFFFF", 512, 110, 70) }));
  box(P, 2.4, 1.0, 1.0, 3.6, 0.5, 2.6, "#5B6B7A"); box(P, 0.5, 0.35, 0.05, 3.6, 1.2, 2.3, "#2B2B33");
  // fx pool + moon
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: DISCT, color: "#E8EEFF", fog: false, depthWrite: false })); moon.scale.set(14, 14, 1); R0.add(moon);
  const fx: THREE.Sprite[] = []; for (let k = 0; k < 60; k++) { const s = glow("#FFFFFF", 1, 1); s.visible = false; R0.add(s); fx.push(s); }
  return { root: R0, wins, leoWin, door, pdoor, chairM, moon, fx, roller, hallLamp, kitLamp };
};

// ---------------------------------------------------------------- env
type Env = { top: string; hor: string; sun: number; sunC: string; hemi: number; hemiC: string; fogN: number; fogF: number; sd: [number, number, number]; exp: number };
const NIGHT: Env = { top: "#05081A", hor: "#1C2A52", sun: 0.55, sunC: "#9FB8FF", hemi: 0.38, hemiC: "#7F9BFF", fogN: 25, fogF: 110, sd: [-16, 24, -10], exp: 1.0 };
const INDOOR: Env = { ...NIGHT, sun: 0.0, hemi: 0.16, fogN: 40, fogF: 140 };
const DAY: Env = { top: "#3E95EA", hor: "#BFE6FF", sun: 2.4, sunC: "#FFF4DE", hemi: 1.1, hemiC: "#E8F6FF", fogN: 50, fogF: 210, sd: [14, 26, 12], exp: 1.08 };
const CELL: Env = { ...DAY, sun: 0.6, hemi: 1.0, sd: [4, 30, 10] };
const CELLN: Env = { ...NIGHT, sun: 0.2, hemi: 0.3 };
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const C = (px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov = 40): Cam => ({ p: V3(px, py, pz), l: V3(lx, ly, lz), fov });
const CL = (a: Cam, b: Cam, t: number): Cam => ({ p: a.p.clone().lerp(b.p, t), l: a.l.clone().lerp(b.l, t), fov: lerp(a.fov, b.fov, t) });
type PX = Pose & { rx?: number; rz?: number; sc?: number; prop?: string };
type Ctx = { R: Record<string, Rig>; X: X; Mo: Mon; f: number; fxi: { i: number } };
const show = (r: Rig, p: PX) => { r.root.visible = true; pose(r, { batO: 0, ...p } as Pose); r.root.rotation.x = p.rx ?? 0; r.root.rotation.z = p.rz ?? 0; r.root.scale.setScalar(p.sc ?? 1);
  r.hR.children.forEach((c) => (c.visible = c.name === p.prop)); };
const emit = (c: Ctx, pos: THREE.Vector3, col: string, s: number, o = 1) => { const sp = c.X.fx[c.fxi.i++]; if (!sp) return; sp.visible = true; sp.position.copy(pos); sp.scale.set(s, s, 1); const m = sp.material as THREE.SpriteMaterial; m.color.set(col); m.opacity = o; };
const walkP = (f: number) => ({ ph: f * 0.3, A: 0.45, arm: 0.6, bob: 0.05 });
const sitY = 0.64 - 0.67;
const headW = (m: Mon, off: THREE.Vector3) => { m.root.updateMatrixWorld(true); return m.head.localToWorld(off.clone()); };

// ---------------------------------------------------------------- staging
const DZ = 2.6, KD = 1.08; // monster root distance from a door face when bowing (sc 0.8); wrist-to-claw-tip reach
// wrist offset for a knock: 0 at contact, `back` between hits (fast hit, slower pull back)
const knockOff = (f: number, hits: number[], back = 0.75) => { let pz = 1; hits.forEach((a) => { const d = f - a; pz = Math.min(pz, 1 - (d < 0 ? Math.exp(-(d * d) / 12) : Math.exp(-(d * d) / 7))); }); return back * pz; };
const stage = (c: Ctx): { cam: Cam; env: Env; k: string } => {
  const { R, X, Mo, f } = c; const sh = shotAt(f), { k, t, u, s } = sh; let env: Env = NIGHT; let cam: Cam = C(0, 2, 6, 0, 2, 0);
  const leo = R.leo, mom = R.mom, dad = R.dad, sis = R.sis;
  const lightsOutF = W(24); // "every light"
  const day = ["PETERS", "LEE"].includes(k);
  X.wins.forEach((w) => { const off = f >= lightsOutF + (40 - w.x) * 0.25; w.m.emissiveIntensity = day ? 0 : off ? 0 : 2.6; w.m.color.set(day ? "#9EDCFF" : "#3A4A66"); });
  X.leoWin.emissiveIntensity = day ? 0 : 1.6;
  X.door.rotation.y = 0; X.pdoor.rotation.y = 0; X.chairM.position.set(FAMX[0], 0, CHZ); X.hallLamp.intensity = 0; X.kitLamp.intensity = 0; X.moon.visible = !day; X.moon.position.set(-60, 55, -120);
  const seat = (r: Rig, x: number, ex: any, stand = false) => show(r, { x: LX + x, y: stand ? 0 : sitY, z: CHZ, ry: 0, sit: !stand, pct: 0, expr: ex, shL: stand ? [-0.15, -0.1] : [-0.75, -0.12], shR: stand ? [-0.15, 0.1] : [-0.75, 0.12] });
  const family = (ex: any, stand = false) => { seat(mom, FAMX[0], ex, stand); seat(sis, FAMX[1], ex); seat(dad, FAMX[2], ex); };
  // the monster bowing down in front of a door: face just outside the door, left claw braced on the wall, right arm free (knock / reach)
  const monAt = (dx: number, zFace: number, p: Partial<MP> = {}) => poseM(Mo, { x: dx, z: zFace + DZ, ry: Math.PI, bow: 1, sc: 0.72, nod: 0.1, beam: 0, spot: 0,
    reachL: V3(dx + 1.5, 2.2, zFace + 1.0), handL: 1.25, curlL: 0.55, poleL: V3(1, 0.7, 0.5), ...p } as MP);
  const monDoor = (p: Partial<MP> = {}) => monAt(LX, 4.13, p);
  const LZ = 1.9, LXO = LX - 0.4; // Leo's spot in the hall once the door is open (clear of the door swing)
  if (k === "OPEN") { env = NIGHT; poseM(Mo, { sc: 1.1, nod: 0.25, x: 50 - t * 0.06, z: 0.5, ry: -Math.PI / 2, walk: t * 0.06, eye: 1 });
    cam = CL(C(-22, 11, 0, 20, 2.5, 0), C(-16, 9, 0, 24, 3.5, 0), ease(u)); cam.fov = 50; }
  else if (k === "PICK") { const x = 32 - t * 0.06; poseM(Mo, { sc: 1.1, nod: 0.25, x, z: 0.4, ry: -Math.PI / 2, walk: t * 0.06, eye: 1 }); cam = C(x - 14, 0.7, 3.6, x, 6.6, 0, 54); X.moon.position.set(x + 60, 40, -40); }
  else if (k === "MINE") { show(leo, { x: LX + 3.1, z: 3.35, ry: 0, pct: 0, expr: "shocked", shL: [-0.4, -0.2], shR: [-0.4, 0.2] }); X.hallLamp.intensity = 2; X.hallLamp.position.set(3.1, 3.0, 2.0);
    cam = CL(C(LX + 3.25, 2.1, 8.4, LX + 3.1, 2.0, 3.6), C(LX + 3.2, 2.1, 7.6, LX + 3.1, 2.05, 3.6), ease(u)); cam.fov = 40; }
  else if (k === "HOW" || k === "LIGHTS") { if (k === "HOW") cam = CL(C(-26, 7, 0, 10, 2.5, 0), C(-22, 6.5, 0, 12, 2.5, 0), ease(u)); else cam = C(38, 6, 0, 0, 3.0, 0, 50); cam.fov = 50; }
  else if (k === "WALK") { const x = 12 - t * 0.07; poseM(Mo, { sc: 1.1, nod: 0.25, x, z: 0.2, ry: -Math.PI / 2, walk: t * 0.07, eye: 1 });
    cam = C(x - 8, 0.6, 5.0, x, 3.4, 0, 55); }
  else if (k === "KNOCKA") { const hits = [0, 1, 2].map((q) => W(38) + 4 + q * 9), zf = -7.12;
    monAt(-20.2, zf, { eye: 1, reachR: V3(-20.45, 1.7, zf + KD + knockOff(f, hits)), handR: 1.5, curlR: 0.95, poleR: V3(-1, 0.6, 0.4), x: -20.2 });
    for (const a of hits) if (f >= a && f < a + 3) X.pdoor.rotation.y = 0.02;
    cam = C(-12.5, 2.2, -1.5, -19.8, 2.4, -6.2, 50); }
  else if (k === "NOBODY") { X.pdoor.rotation.y = lerp(0, -1.2, ease(sm(s + 6, e0(sh), f))); cam = CL(C(-19.6, 1.8, -2.2, -20.3, 1.6, -7.4), C(-19.8, 1.8, -3.4, -20.3, 1.7, -7.4), ease(u)); cam.fov = 42; }
  else if (k === "PETERS") { env = DAY; const ph = Math.sin(f * 0.25); show(R.peters, { x: -17.4, z: -6.0, ry: 0.15, pct: 0, expr: "grin", shR: [-2.4 + 0.3 * ph, 0.2], prop: "roller" });
    cam = C(-16.9, 2.1, -2.0, -17.5, 1.9, -6.2, 44); }
  else if (k === "LEE") { env = DAY; show(R.lee, { x: 22.3, y: 0.25, z: 6.4, ry: Math.PI, pct: 0, expr: "happy", shR: [-0.3, 2.3 + 0.3 * Math.sin(f * 0.5)] }); cam = C(21.6, 2.2, 3.0, 22.3, 2.1, 6.4, 42); }
  else if (k === "MAYOR") { env = CELL; show(R.mayor, { x: PS - 0.3, z: -0.7, ry: 0.15, pct: 0, expr: "grin", shR: [-1.5, 0.2], shL: [-0.2, -0.1] }); show(R.cop, { x: PS + 2.6, z: 1.6, ry: -0.6, pct: 0, expr: "tired", shL: [-0.6, -0.9], shR: [-0.6, 0.9] });
    cam = CL(C(PS + 0.8, 2.1, 4.4, PS + 0.4, 1.8, -0.4), C(PS + 0.7, 2.1, 3.8, PS + 0.4, 1.85, -0.4), ease(u)); cam.fov = 44; }
  else if (k === "WIN") { const d = 11.22 * sm(s, s + 105, f); poseM(Mo, { sc: 1.1, nod: 0.2, x: -9 + d, z: 0.3, ry: Math.PI / 2 + 0.6 * sm(s + 100, s + 122, f), walk: d, eye: 1 }); cam = C(13, 1.6, -6.5, 1.5, 4.0, 5, 56); }
  else if (k === "KNOCKX") { env = NIGHT; const hits = [W(130), W(131), W(132)];
    monDoor({ eye: 1, reachR: V3(LX - 0.3, 1.75, 4.05 + KD + knockOff(f, hits)), handR: 1.5, curlR: 0.95, poleR: V3(-1, 0.6, 0.4) });
    if (hits.some((a) => f >= a && f < a + 3)) X.door.rotation.y = 0.02;
    cam = CL(C(LX - 7.0, 1.7, 10.8, LX - 0.4, 2.5, 5.0), C(LX - 6.4, 1.7, 10.2, LX - 0.4, 2.5, 5.0), ease(u)); cam.fov = 48; }
  else if (["KNOCK", "RULE1", "RULE2", "RULE3", "BROKE"].includes(k)) { env = INDOOR; monDoor({ eye: 1 });
    const kn = [W(130), W(131), W(132)].some((a) => f >= a && f < a + 4); X.door.rotation.y = kn ? 0.02 : 0;
    for (let i = 0; i < 8; i++) emit(c, V3(LX - 0.8 + i * 0.23, 0.06, 4.05), "#FFF1B8", 0.5, 0.5);
    if (k === "KNOCK") { show(leo, { x: LX, z: 1.8, ry: 0, pct: 0, expr: "shocked" }); if (kn) for (let i = 0; i < 6; i++) emit(c, V3(LX - 0.6 + random(`d${i}${f}`) * 1.2, 3.2 + random(`e${i}`) * 0.4, 3.85), "#BBAA99", 0.12, 0.6);
      cam = C(LX - 0.9, 2.3, -2.4, LX, 1.8, 3.8, 48); }
    else if (k === "RULE1") { show(leo, { x: LX, z: 2.4, ry: Math.PI, pct: 0, expr: "worried", turnHead: 0.25 }); cam = CL(C(LX + 0.2, 2.1, -0.2, LX, 2.1, 2.4), C(LX + 0.15, 2.12, 0.2, LX, 2.12, 2.4), ease(u)); }
    else if (k === "RULE2") { show(leo, { x: LX - 0.6, z: 3.05, ry: 0, pct: 0, expr: "worried", lean: 0.28, nod: 0.15 }); cam = C(LX + 1.6, 2.0, -0.5, LX - 0.6, 1.8, 3.3, 40); }
    else if (k === "RULE3") { show(leo, { x: LX - 0.45, z: 3.15, ry: 0, pct: 0, expr: "worried", shR: [-1.3, 0.15], shL: [-1.3, -0.15] }); cam = C(LX + 1.6, 1.9, -0.2, LX - 0.45, 1.6, 3.4, 42); }
    else { X.door.rotation.y = -lerp(0, 1.5, ease(sm(s + 4, s + 30, f))); show(leo, { x: LXO, z: LZ, ry: 0, pct: 0, expr: "shocked" }); cam = C(LX - 0.6, 1.8, -2.4, LX, 2.1, 6, 46); } }
  else if (["THERE", "TEETH", "EYES", "PAST", "WHISPER"].includes(k)) { env = NIGHT; X.door.rotation.y = -1.5; X.hallLamp.intensity = 1.2;
    const look = k === "PAST" ? sm(W(176), W(182), f) * 0.5 : 0, close = ["TEETH", "EYES", "WHISPER"].includes(k);
    monDoor({ eye: 1, jaw: k === "WHISPER" ? 0.12 + 0.18 * sm(s, s + 30, f) : 0.05, turn: look, nod: 0.1 + (k === "PAST" ? 0.08 : 0), twitchA: close ? 0.35 : 1 });
    if (!close) show(leo, { x: LXO, z: LZ, ry: 0, pct: 0, expr: "shocked", nod: -0.35 }); family("creepy");
    const mo = headW(Mo, V3(0, 0.65, 0.75)), ey = headW(Mo, V3(0, 1.3, 0.7));
    if (k === "THERE") cam = CL(C(LX - 13.5, 2.4, 6.4, LX, 3.0, 6.0), C(LX - 12.5, 2.4, 6.4, LX, 3.0, 6.0), ease(u));
    else if (k === "TEETH") cam = { p: mo.clone().add(V3(0.4, -0.3, -2.9)), l: mo.clone().add(V3(0, 0.2, 0)), fov: 44 };
    else if (k === "EYES") cam = { p: ey.clone().add(V3(-0.25, -0.25, -2.7)), l: ey.clone().add(V3(0, -0.15, 0)), fov: 44 };
    else if (k === "PAST") cam = CL(C(LX + 12.5, 3.0, 6.5, LX - 0.3, 3.0, 5.8), C(LX + 12.0, 3.0, 6.4, LX - 0.3, 3.0, 5.8), ease(u));
    else cam = { p: mo.clone().add(V3(0.55, 0.1, -2.6)), l: mo.clone().add(V3(0, 0.25, 0)), fov: 44 };
    if (k === "THERE" || k === "PAST") cam.fov = 54; }
  else if (["TURN", "FAMILY", "DARKF", "SMILE", "UNDER", "HAND", "CHAIR", "MOM", "CLOSE"].includes(k)) { env = INDOOR; X.door.rotation.y = -1.5; X.kitLamp.intensity = 2.2;
    const afterHand = ["CHAIR", "MOM"].includes(k), reachIn = (a: number) => ({ reachR: V3(LX + 0.15, 1.95, lerp(5.9, 4.75, a)), handR: lerp(0.4, 1.5, a), curlR: lerp(0.35, 0.12, a), poleR: V3(-1, 0.3, 0.6) });
    if (k !== "CLOSE") monDoor({ eye: 1, ...(afterHand ? reachIn(1) : {}) });
    if (k === "TURN") { const tr = ease(sm(s + 4, s + 22, f)); show(leo, { x: LXO, z: LZ, ry: lerp(0, Math.PI, tr), pct: 0, expr: "worried" }); family("creepy"); cam = C(LXO - 0.15, 2.1, -0.6, LXO, 2.1, LZ, 40); }
    else if (k === "FAMILY" || k === "DARKF") { family("creepy"); show(leo, { x: LXO, z: LZ, ry: Math.PI, pct: 0, expr: "shocked" });
      cam = k === "FAMILY" ? CL(C(LX + 0.3, 2.2, 1.2, LX, 1.6, CHZ + 0.6), C(LX + 0.25, 2.1, 0.0, LX, 1.6, CHZ + 0.6), ease(u)) : CL(C(LX - 3.9, 1.9, -1.6, LX, 1.6, CHZ + 0.3), C(LX - 3.7, 1.9, -1.9, LX, 1.65, CHZ + 0.3), ease(u)); cam.fov = k === "FAMILY" ? 56 : 48; }
    else if (k === "SMILE") { family("creepy"); const who = f < W(216) ? FAMX[0] : f < W(218) ? FAMX[2] : FAMX[1];
      cam = CL(C(LX + who + 0.1, 2.1, CHZ + 2.3, LX + who, 2.08, CHZ), C(LX + who + 0.08, 2.1, CHZ + 1.9, LX + who, 2.08, CHZ), ease(sm(s, e0(sh), f))); cam.fov = 40; }
    else if (k === "UNDER") { show(leo, { x: LXO, z: LZ, ry: Math.PI, pct: 0, expr: "shocked" }); family("creepy"); cam = CL(C(LXO + 0.15, 2.15, -0.6, LXO, 2.15, LZ), C(LXO + 0.1, 2.15, -0.3, LXO, 2.15, LZ), ease(u)); }
    else if (k === "HAND") { show(leo, { x: LXO, z: LZ, ry: 0, pct: 0, expr: "shocked", turnHead: 0.3 }); family("creepy");
      monDoor({ eye: 1, ...reachIn(ease(sm(s + 6, s + 50, f))) }); cam = CL(C(LX + 0.9, 2.2, -0.9, LX - 0.1, 2.1, 5.0), C(LX + 0.8, 2.2, -0.4, LX - 0.1, 2.1, 5.0), ease(u)); cam.fov = 48; }
    else if (k === "CHAIR") { const mv = ease(sm(s + 2, s + 14, f)); X.chairM.position.set(FAMX[0], 0, CHZ - 0.55 * mv); family("creepy", mv > 0.5); show(leo, { x: LXO, z: LZ, ry: Math.PI, pct: 0, expr: "shocked" });
      cam = C(LX + 1.1, 1.6, -1.9, LX + FAMX[0], 0.9, CHZ, 50); }
    else if (k === "MOM") { const a = sm(s, e0(sh), f), x = lerp(-2.85, -1.5, sm(0.3, 1, a)), z = lerp(CHZ + 0.3, -2.2, a);
      show(mom, { x: LX + x, z, ry: 0.25 * (1 - a), pct: 0, expr: "creepy", ...walkP(f * 0.5) }); seat(sis, FAMX[1], "creepy"); seat(dad, FAMX[2], "creepy");
      cam = C(LX + x + 0.2, 2.1, z + 2.0, LX + x, 2.15, z, 40); }
    else { const cl = sm(W(305), W(307) + 4, f); show(leo, { x: LXO, z: LZ, ry: 0, pct: 0, expr: "shocked" }); show(mom, { x: LX - 1.0, z: 0.6, ry: 0.2, pct: 0, expr: "creepy" });
      X.door.rotation.y = -lerp(1.5, 0, Math.pow(cl, 2)); cam = C(LX + 0.15, 2.1, 7.4, LX - 0.2, 2.0, 2.5, 44); } }
  else if (["PETERS2", "LEE2", "MAYOR2", "NEVER", "MOVED"].includes(k)) { env = NIGHT;
    if (k === "PETERS2") { const rc = ease(sm(s, s + 24, f)); show(R.c0, { x: -17.6, z: lerp(-6.4, -5.2, rc), ry: 0.1, pct: 0, expr: "creepy", shL: [-0.9, -0.5], shR: [-0.9, 0.5], lean: -0.2 * rc }); cam = C(-17.0, 2.1, -1.8, -17.6, 1.9, -5.6, 44); }
    else if (k === "LEE2") { show(R.lee, { x: 22.3, y: 0.25, z: 6.4, ry: Math.PI, pct: 0, expr: "worried" }); show(R.c1, { x: 20.9, y: 0.25, z: 6.6, ry: Math.PI - 0.3, pct: 0, expr: "creepy", shR: [-0.8, 0.1] }); cam = C(21.4, 2.2, 2.4, 21.6, 2.0, 6.5, 44); }
    else if (k === "MAYOR2") { env = CELLN; show(R.mayor, { x: PS - 0.6, y: 0.2, z: -2.3, ry: Math.PI / 2, rx: -Math.PI / 2, pct: 0, expr: "tired" }); R.mayor.root.position.set(PS - 1.7, 1.0, -2.3);
      show(R.c2, { x: PS + 0.3, z: 0.75, ry: Math.PI, pct: 0, expr: "creepy", shL: [-1.5, -0.2], shR: [-1.5, 0.2] }); cam = C(PS + 1.5, 1.5, -2.3, PS + 0.2, 2.0, 0.8, 50); }
    else if (k === "NEVER") { poseM(Mo, { sc: 1.1, nod: 0.25, x: 2, z: 0.3, ry: 0.4, eye: 1 }); [[R.c0, -19.8, -6.0], [R.c1, 22.6, 6.4], [R.c2, 12.5, -6.2], [R.c3, -6.5, 6.4]].forEach(([r, x, z]) => show(r as Rig, { x: x as number, z: z as number, ry: (z as number) > 0 ? Math.PI : 0, pct: 0, expr: "creepy" }));
      cam = CL(C(-34, 15, 0, 4, 0, 0), C(-30, 13, 0, 6, 0.5, 0), ease(u)); cam.fov = 55; }
    else { show(R.c3, { x: -6.5, z: 6.4, ry: Math.PI, pct: 0, expr: "creepy" }); cam = CL(C(-6.4, 2.15, 4.2, -6.5, 2.15, 6.4), C(-6.42, 2.15, 4.6, -6.5, 2.15, 6.4), ease(u)); } }
  else if (k === "END") { // open ending: outside Leo's house. The window light goes out. The monster keeps standing there... then its eyes go dark too.
    env = NIGHT; const off = f >= END0 + 26; X.leoWin.emissiveIntensity = off ? 0 : 1.6; const eo = 1 - sm(END0 + 46, END0 + 62, f);
    poseM(Mo, { sc: 1.1, nod: 0.3 + 0.1 * sm(END0 + 26, END0 + 40, f), tilt: 0.25 * sm(END0 + 28, END0 + 44, f), x: 3.2, z: 3.2, ry: 0.12, eye: eo, beam: 0.6, twitchA: 0.5 });
    cam = CL(C(-1.5, 1.2, -6.5, 3.0, 4.6, 8.0), C(-1.2, 1.2, -5.8, 3.0, 4.6, 8.0), sm(END0, MONSTER_T, f)); cam.fov = 58; }
  return { cam, env, k };
};

const e0 = (sh: { e: number }) => sh.e - 6;

// ---------------------------------------------------------------- scene
const EpScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const built = React.useMemo(() => {
    const world = buildWorld((side, x) => (side > 0 && x > 0 && x < 10) || (side < 0 && x > -24 && x < -14) || (side > 0 && x > 18 && x < 28)), X = buildSets(world);
    const R: Record<string, Rig> = {}; Object.entries(LK).forEach(([n, l]) => (R[n] = makeRig(l)));
    Object.values(R).forEach((r) => { r.root.rotation.order = "YXZ"; const ro = new THREE.Group(); ro.name = "roller"; box(ro, 0.06, 0.9, 0.06, 0, -0.35, 0.18, "#3A3F4B"); box(ro, 0.7, 0.2, 0.2, 0, -0.82, 0.3, "#FF8FC8"); ro.visible = false; r.hR.add(ro); });
    const Mo = makeMonster();
    const root = new THREE.Group(); root.add(world, X.root, Mo.root, ...Object.values(R).map((r) => r.root));
    const light = new THREE.DirectionalLight("#9FB8FF", 0.5); light.castShadow = true; light.shadow.mapSize.set(2048, 2048);
    const c = light.shadow.camera as THREE.OrthographicCamera; c.left = -22; c.right = 22; c.top = 22; c.bottom = -22; c.near = 1; c.far = 140; light.shadow.bias = -0.0006; light.shadow.normalBias = 0.03; light.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#8FA8FF", 1.2); const hemi = new THREE.HemisphereLight("#7F9BFF", "#1A2030", 0.4);
    return { root, X, R, Mo, light, rim, hemi };
  }, []);
  const { root, X, R, Mo, light, rim, hemi } = built;
  Object.values(R).forEach((r) => (r.root.visible = false)); Mo.root.visible = false; Mo.spots.forEach((s) => (s.intensity = 0)); X.fx.forEach((s) => (s.visible = false));
  const ctx: Ctx = { R, X, Mo, f, fxi: { i: 0 } };
  const { cam, env } = stage(ctx);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.05; cm.far = 500; cm.updateProjectionMatrix();
  gl.toneMappingExposure = env.exp;
  light.position.copy(cam.l).add(V3(env.sd[0], env.sd[1], env.sd[2])); light.target.position.copy(cam.l); light.target.updateMatrixWorld(); light.intensity = env.sun; light.color.set(env.sunC);
  hemi.intensity = env.hemi * 0.85; hemi.color.set(env.hemiC);
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(12)).add(V3(0, 9, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld();
    rim.intensity = env === DAY || env === CELL ? 1.2 : 0.9; rim.color.set(env === DAY || env === CELL ? "#FFE9C8" : "#8FA8FF"); }
  GU.gK.value = 0; GU.gR.value = 0;
  scene.background = skyTex(env.top, env.hor); scene.fog = new THREE.Fog(new THREE.Color(env.hor), env.fogN, env.fogF);
  return (<>
    <primitive object={hemi} /><ambientLight intensity={env === INDOOR ? 0.05 : 0.12} />
    <primitive object={light} /><primitive object={light.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={root} />
  </>);
};

// ---------------------------------------------------------------- overlays
const KEYW = new Set(["monster", "mine", "3", "am", "three", "pink", "rhymes", "mayor", "cell", "knew", "knock", "open", "keyhole", "answer", "broke", "teeth", "eyes", "headlights", "family", "smiling", "blinking", "they", "moved", "hand", "chair", "mom", "leo", "door"]);
const REDW = new Set(["mine", "knock", "behind", "you", "smiling", "blinking", "they", "moved", "hers", "door", "never", "dark", "broke"]);
const capTop = (k: string) => ["MINE", "RULE1", "SMILE", "UNDER", "MOM", "MOVED", "TEETH", "EYES", "WHISPER"].includes(k) ? 1480 : 1220;
const Word: React.FC<{ f: number; k: string }> = ({ f, k }) => {
  let i = -1; for (let q = 0; q < MW.length; q++) if (f >= MW[q][1]) i = q; if (i < 0) return null;
  const [w, s] = MW[i], nxt = i + 1 < MW.length ? MW[i + 1][1] : MONSTER_T, cutN = [...CUTS, MONSTER_T].find((c) => c > s) ?? MONSTER_T;
  const end = Math.min(nxt, MW[i][2] + 12, cutN); if (f >= end || f < s) return null;
  const t = f - s, sc = t < 3 ? lerp(0.75, 1.08, t / 3) : t < 6 ? lerp(1.08, 1, (t - 3) / 3) : 1;
  const txt = w.replace(/[.,?!:"]/g, "").replace(/\.\.\./g, ""), c0 = txt.toLowerCase(); const col = REDW.has(c0) ? "#FF4D4D" : KEYW.has(c0) ? "#D4FF3A" : "#FFFFFF";
  return (<div style={{ position: "absolute", top: capTop(k), left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontWeight: 400, fontSize: txt.length > 9 ? 100 : 122, color: col, WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{txt.toUpperCase()}</span></div>);
};
const Pill: React.FC<{ txt: string; o: number; top?: number; red?: boolean; fs?: number }> = ({ txt, o, top = 300, red, fs = 62 }) => o <= 0.01 ? null : <div style={{ position: "absolute", top, left: 40, right: 40, textAlign: "center", opacity: o, transform: `scale(${lerp(0.85, 1, Math.min(1, o))})` }}>
  <span style={{ fontFamily: CAPF, fontSize: fs, color: "#fff", background: red ? "#C81E2E" : "rgba(10,12,20,0.8)", padding: "10px 32px", borderRadius: 30, boxShadow: "0 8px 0 rgba(0,0,0,0.35)", lineHeight: 1.4 }}>{txt}</span></div>;
const Clock: React.FC<{ f: number }> = ({ f }) => { const a = W(5), b = W(13); if (f < 0 || f >= b) return null; const tt = f < a ? "2:59" : "3:00"; const blink = f >= a && Math.floor((f - a) / 8) % 2 === 0;
  return <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 150, color: f >= a ? "#FF3B3B" : "#FF8A8A", background: "rgba(0,0,0,0.7)", padding: "6px 40px", borderRadius: 24, textShadow: "0 0 30px rgba(255,40,40,0.8)", opacity: blink ? 1 : 0.85 }}>{tt}<span style={{ fontSize: 70 }}> AM</span></span></div>; };
export const Monster: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr, { k } = shotAt(f);
  const cut = CUTS.some((c) => f >= c && f < c + 2);
  const pills: [string, number, number, boolean?, number?][] = [["RULE #1: DON'T OPEN THE DOOR", W(133), W(140)], ["RULE #2: DON'T LOOK THROUGH THE KEYHOLE", W(140), W(148)], ["RULE #3: DON'T ANSWER", W(148), W(156)],
    ["♪ The sun is bright, I'm feeling right! ♪", W(91), W(95), false, 50], ["♪ Not today, now go away! ♪", W(236), W(244), false, 50], ["❌", W(156), W(160), true, 90]];
  const flash = (a: number, col: string, n = 8, o = 0.5) => f >= a && f < a + n ? <AbsoluteFill style={{ background: col, opacity: o * (1 - (f - a) / n) }} /> : null;
  const dayV = ["PETERS", "LEE", "MAYOR"].includes(k);
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas style={{ filter: dayV ? "saturate(1.2) contrast(1.06)" : "saturate(1.1) contrast(1.12)" }} width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 500 }} gl={{ antialias: true }}><EpScene f={f} /></ThreeCanvas> : null}
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) ${dayV ? 50 : 38}%, rgba(2,4,12,${dayV ? 0.22 : 0.7}) 100%)` }} />
    {true ? <AbsoluteFill style={{ opacity: 0.07, background: `repeating-linear-gradient(${(f * 37) % 180}deg, rgba(255,255,255,0.5) 0px, rgba(0,0,0,0.5) 2px, rgba(255,255,255,0.3) 3px)` }} /> : null}
    <Clock f={f} />
    {pills.map(([txt, a, b, red, fs]) => <Pill key={txt} txt={txt} red={red ?? txt.startsWith("RULE")} fs={fs} o={sm(a, a + 4, f) * (1 - sm(b - 4, b, f))} top={txt === "❌" ? 520 : 330} />)}
    {[W(130), W(131), W(132)].map((a) => <React.Fragment key={a}>{flash(a, "#FFFFFF", 4, 0.25)}</React.Fragment>)}
    {flash(W(156) + 6, "#FFF6D0", 10, 0.6)}{flash(W(197), "#000000", 6, 0.6)}
    {ok ? <Word f={f} k={k} /> : null}
    {cut ? <AbsoluteFill style={{ background: "rgba(255,255,255,0.08)" }} /> : null}
    {k === "END" ? <AbsoluteFill style={{ background: "#000", opacity: sm(END0 + 58, END0 + 72, f) }} /> : null}
  </AbsoluteFill>);
};
export const MonsterCover: React.FC = () => <Monster still={W(16)} />;
