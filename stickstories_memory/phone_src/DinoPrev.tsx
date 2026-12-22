import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V3, M, rb, part, tex, useFredoka, GF, CAPF } from "./Town";
import { SKY, skyDome, blob, grassM, asphM, walkM, once, ICO, ICO1, softT, C } from "./Look2";
import { makeRig2, pose2, makeWalker, poseWalker } from "./House";
import type { Look2 } from "./House";
import { live, applyCam, PostFX3, G3, faceMat3, makeSign, poseSign, makeMotes, poseMotes, Cap3, qaProbe } from "./Look3";
import type { Expr3, Post3 } from "./Look3";

// "The fence" – preview stills (frame = scene 0..3). Hero Milo, own toy dinosaurs, Look v3.
export const MILO: Look2 = { skin: "#D9A27A", hair: "#3A2418", shirt: "#FF8A3D", pants: "#C9B27A", shoe: "#E63946", iris: "#6A4524", style: "short", pat: "plain", shorts: true };

// ---------------------------------------------------------------- jungle props
export const leafM = (c: string) => once("leaf" + c, () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.7, map: tex(128, 256, (g) => {
  const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, c); gr.addColorStop(1, `#${new THREE.Color(c).offsetHSL(0.02, 0.05, 0.12).getHexString()}`); g.fillStyle = gr;
  g.beginPath(); g.moveTo(64, 256); g.bezierCurveTo(-10, 190, 6, 60, 64, 0); g.bezierCurveTo(122, 60, 138, 190, 64, 256); g.fill();
  g.strokeStyle = "rgba(255,255,220,0.45)"; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 256); g.lineTo(64, 12); g.stroke(); g.lineWidth = 2;
  for (let y = 40; y < 240; y += 22) { g.beginPath(); g.moveTo(64, y + 14); g.lineTo(26, y); g.moveTo(64, y + 14); g.lineTo(102, y); g.stroke(); } }) }));
export const LEAFG = new THREE.PlaneGeometry(1, 2); LEAFG.translate(0, 1, 0);
export const LC = ["#2E8B3E", "#3FA34D", "#24753A", "#4DB352"];
export const fern = (p: THREE.Object3D, x: number, z: number, s: number, seed: string, n = 9) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.veg = 1; p.add(g);
  for (let k = 0; k < n; k++) { const l = new THREE.Mesh(LEAFG, leafM(LC[k % 4])); const a = (k / n) * 6.28 + random(seed + k); l.rotation.set(0, a, 0); l.rotateX(0.55 + random(seed + "t" + k) * 0.5);
    l.scale.setScalar(s * (0.8 + random(seed + "s" + k) * 0.5)); l.castShadow = true; g.add(l); } return g; };
export const jtree = (p: THREE.Object3D, x: number, z: number, s: number, seed: string) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.veg = 1; g.scale.setScalar(s); p.add(g);
  const h = 11 + random(seed) * 5; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.8, h, 8), M("#7A5A3C", 0.95)); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
  for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.4, 5), M("#6B4C32", 0.95)); const a = (k / 4) * 6.28; r.position.set(Math.cos(a) * 0.8, 0.8, Math.sin(a) * 0.8); r.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(r); }
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(ICO1, new THREE.MeshStandardMaterial({ color: LC[(k + 1) % 4], roughness: 0.85, flatShading: true })); const a = (k / 5) * 6.28;
    c.scale.set(3.2, 2.2, 3.2); c.position.set(Math.cos(a) * 2.4 * (k ? 1 : 0), h + 0.6 + random(seed + "c" + k), Math.sin(a) * 2.4 * (k ? 1 : 0)); c.castShadow = true; g.add(c); }
  for (let k = 0; k < 10; k++) { const l = new THREE.Mesh(LEAFG, leafM(LC[k % 4])); l.position.y = h + 0.6; l.rotation.set(0, (k / 10) * 6.28, 0); l.rotateX(1.9); l.scale.setScalar(2.6); g.add(l); }
  for (let k = 0; k < 3; k++) { const len = 4 + random(seed + "v" + k) * 5, a = random(seed + "va" + k) * 6.28; const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 5), M("#3E7A2E", 0.9)); v.position.set(Math.cos(a) * 3, h - len / 2, Math.sin(a) * 3); g.add(v); }
  return g; };
export const rock = (p: THREE.Object3D, x: number, z: number, s: number) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#7D8A78", roughness: 1, flatShading: true })); r.scale.set(s * 1.4, s, s); r.position.set(x, s * 0.5, z); r.castShadow = true; r.receiveShadow = true; r.userData.veg = 1; p.add(r); };
export const rays = (p: THREE.Object3D, x: number, z: number, n: number) => { for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2.6, 30, 12, 1, true), new THREE.MeshBasicMaterial({ map: once("rayT", () => tex(16, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,245,200,0.9)"); gr.addColorStop(1, "rgba(255,245,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 16, 128); })),
  transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.set(x + (k - n / 2) * 6, 13, z + random("rz" + k) * 10); m.rotation.set(0.35, 0, 0.25); p.add(m); } };

// ---------------------------------------------------------------- dinosaurs (own rounded toy design)
export const eyeBall = (p: THREE.Object3D, x: number, y: number, z: number, r: number, iris: string, side: number) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  part(g, new THREE.SphereGeometry(r, 20, 14), M("#FFFFFF", 0.25), 0, 0, 0); const ir = part(g, new THREE.SphereGeometry(r * 0.62, 16, 12), M(iris, 0.3), side * r * 0.12, 0, r * 0.52);
  const pu = part(g, new THREE.SphereGeometry(r * 0.36, 14, 10), M("#111015", 0.2), side * r * 0.16, 0, r * 0.82); part(g, new THREE.SphereGeometry(r * 0.15, 10, 8), new THREE.MeshBasicMaterial({ color: "#FFFFFF" }), side * r * 0.05 - r * 0.2, r * 0.28, r * 0.93);
  return { g, ir, pu }; };
export type Dino = { g: THREE.Group; body: THREE.Group; neck: THREE.Group; jaw: THREE.Group; tail: THREE.Group[]; legs: THREE.Group[] };
// Dino arm with visible hand + claws (user 22.12.: "Der Dino hat keine Hände" → always build upper arm, forearm, hand, fingers)
export const dinoArm = (body: THREE.Object3D, sd: number, k: number, x: number, y: number, z: number, skin: THREE.Material, fingers = 2) => {
  const sh = new THREE.Group(); sh.position.set(sd * x, y, z); sh.rotation.set(0.5, 0, sd * 0.15); body.add(sh);
  part(sh, rb(0.55 * k, 1.1 * k, 0.55 * k, 0.24 * k), skin, 0, -0.45 * k, 0);
  const el = new THREE.Group(); el.position.set(0, -0.95 * k, 0); el.rotation.x = -1.2; sh.add(el);
  part(el, rb(0.45 * k, 1.0 * k, 0.45 * k, 0.2 * k), skin, 0, -0.42 * k, 0);
  const hd = new THREE.Group(); hd.position.set(0, -0.92 * k, 0); hd.rotation.x = 0.35; el.add(hd);
  part(hd, rb(0.62 * k, 0.4 * k, 0.5 * k, 0.18 * k), skin, 0, -0.12 * k, 0);
  const cm = M("#F4EBD8", 0.4);
  for (let q = 0; q < fingers; q++) { const fx = (q - (fingers - 1) / 2) * 0.24 * k; part(hd, rb(0.17 * k, 0.42 * k, 0.17 * k, 0.07 * k), skin, fx, -0.45 * k, 0.04 * k);
    const c = part(hd, new THREE.ConeGeometry(0.08 * k, 0.32 * k, 6), cm, fx, -0.78 * k, 0.1 * k); c.rotation.x = Math.PI + 0.35; }
  return sh; };
export const makeTRex = (): Dino => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = 6.2;
  const skin = new THREE.MeshStandardMaterial({ color: "#3FAE6A", roughness: 0.6 }), belly = M("#F3E3A1", 0.7), spike = M("#FF8A3D", 0.6), dark = M("#2C7A4B", 0.7);
  part(body, rb(4.6, 4.4, 7.2, 1.4), skin, 0, 0.6, 0); part(body, rb(3.4, 3.0, 5.0, 1.2), belly, 0, -0.2, 1.4);
  const legs: THREE.Group[] = []; [-1, 1].forEach((sd) => { const l = new THREE.Group(); l.position.set(sd * 1.9, 0, -0.6); body.add(l); legs.push(l);
    part(l, rb(1.9, 3.6, 2.8, 0.8), skin, 0, -1.6, 0); part(l, rb(1.4, 2.8, 1.5, 0.6), skin, 0, -4.4, -0.5); part(l, rb(1.9, 0.9, 3.0, 0.4), dark, 0, -5.8, 0.5);
    [-0.6, 0, 0.6].forEach((cx) => { const c = part(l, new THREE.ConeGeometry(0.18, 0.5, 6), M("#F4EBD8", 0.4), cx, -5.9, 2.05); c.rotation.x = Math.PI / 2; }); });
  [-1, 1].forEach((sd) => dinoArm(body, sd, 1.3, 1.75, 0.9, 3.3, skin, 2));
  const neck = new THREE.Group(); neck.position.set(0, 1.8, 3.2); body.add(neck); part(neck, rb(2.8, 2.6, 2.4, 1.0), skin, 0, 0.6, 0.3);
  const head = new THREE.Group(); head.position.set(0, 2.0, 1.2); neck.add(head);
  part(head, rb(3.4, 2.4, 4.2, 1.0), skin, 0, 0.3, 1.2); part(head, rb(3.0, 1.4, 2.2, 0.6), skin, 0, -0.1, 3.6);
  [-1, 1].forEach((sd) => { part(head, new THREE.SphereGeometry(0.12, 8, 6), M("#1D4D30", 0.6), sd * 0.6, 0.35, 4.7); eyeBall(head, sd * 1.2, 0.75, 2.75, 0.78, "#3E7A46", sd);
    const br = part(head, rb(1.1, 0.3, 0.5, 0.14), dark, sd * 1.15, 1.6, 2.95); br.rotation.z = sd * 0.12; });
  const jaw = new THREE.Group(); jaw.position.set(0, -0.8, 0.2); head.add(jaw); part(jaw, rb(2.9, 0.8, 4.6, 0.4), skin, 0, -0.2, 2.4); part(jaw, rb(2.5, 0.3, 4.1, 0.15), M("#5A1E2A", 0.8), 0, 0.2, 2.4); part(jaw, rb(1.4, 0.25, 2.2, 0.12), M("#E8677A", 0.6), 0, 0.35, 2.2);
  for (let k = 0; k < 7; k++) [-1, 1].forEach((sd) => { const t = part(head, new THREE.ConeGeometry(0.22, 0.7, 5), M("#FFFFFF", 0.3), sd * (1.2 - k * 0.03), -0.98, 1.6 + k * 0.5); t.rotation.x = Math.PI; });
  for (let k = 0; k < 6; k++) { const s = part(body, new THREE.ConeGeometry(0.45, 1.1, 5), spike, 0, 3.1 - k * 0.15, 2.4 - k * 1.2); s.rotation.x = -0.2; }
  const tail: THREE.Group[] = []; let par: THREE.Object3D = body; let z = -3.4;
  for (let k = 0; k < 6; k++) { const t = new THREE.Group(); t.position.set(0, k ? 0 : 0.6, z); par.add(t); tail.push(t); const w = 3.4 * (1 - k * 0.14);
    part(t, rb(w, w * 0.85, 2.0, w * 0.3), skin, 0, -0.1 * k, -0.9); const s = part(t, new THREE.ConeGeometry(0.3 * (1 - k * 0.1), 0.8, 5), spike, 0, w * 0.45, -0.9); s.rotation.x = -0.3; par = t; z = -1.8; }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, body, neck, jaw, tail, legs }; };
export const makeRaptor = (col: string): Dino => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body); body.position.y = 1.9;
  const skin = M(col, 0.55), belly = M("#FFE9C2", 0.7), stripe = M(new THREE.Color(col).offsetHSL(0, 0, -0.22).getStyle(), 0.6);
  part(body, rb(1.3, 1.3, 2.6, 0.5), skin, 0, 0, 0); part(body, rb(1.0, 0.8, 1.8, 0.35), belly, 0, -0.35, 0.3);
  [-0.6, 0, 0.6].forEach((sz) => part(body, rb(1.34, 0.22, 0.3, 0.1), stripe, 0, 0.5, sz));
  const legs: THREE.Group[] = []; [-1, 1].forEach((sd) => { const l = new THREE.Group(); l.position.set(sd * 0.5, -0.2, -0.3); body.add(l); legs.push(l); part(l, rb(0.5, 1.1, 0.8, 0.2), skin, 0, -0.5, 0); part(l, rb(0.35, 1.0, 0.4, 0.15), skin, 0, -1.2, -0.2); part(l, rb(0.5, 0.25, 0.9, 0.1), stripe, 0, -1.65, 0.15); });
  const neck = new THREE.Group(); neck.position.set(0, 0.6, 1.3); body.add(neck); part(neck, rb(0.7, 1.0, 0.7, 0.3), skin, 0, 0.4, 0.1);
  const head = new THREE.Group(); head.position.set(0, 1.0, 0.2); neck.add(head); part(head, rb(1.0, 0.85, 1.5, 0.35), skin, 0, 0.1, 0.5); part(head, rb(0.8, 0.5, 0.9, 0.2), skin, 0, -0.05, 1.4);
  [-1, 1].forEach((sd) => eyeBall(head, sd * 0.46, 0.24, 0.85, 0.3, "#F2B134", sd));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.3, 0.4); head.add(jaw); part(jaw, rb(0.75, 0.25, 1.4, 0.1), skin, 0, -0.05, 0.6);
  [-1, 1].forEach((sd) => dinoArm(body, sd, 0.5, 0.62, 0.05, 1.15, skin, 3));
  const tail: THREE.Group[] = []; let par: THREE.Object3D = body; let z = -1.2;
  for (let k = 0; k < 5; k++) { const t = new THREE.Group(); t.position.set(0, 0, z); par.add(t); tail.push(t); const w = 0.9 * (1 - k * 0.16); part(t, rb(w, w * 0.9, 1.0, w * 0.3), k % 2 ? stripe : skin, 0, 0, -0.5); par = t; z = -0.9; }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } });
  return { g, body, neck, jaw, tail, legs }; };
export const poseDino = (d: Dino, x: number, z: number, ry: number, o: { pitch?: number; neck?: number; tilt?: number; jaw?: number; wag?: number; f: number }) => {
  d.g.position.set(x, 0, z); d.g.rotation.set(0, ry, 0); d.body.rotation.x = o.pitch ?? 0; d.neck.rotation.set(o.neck ?? 0, 0, o.tilt ?? 0); d.jaw.rotation.x = o.jaw ?? 0;
  d.tail.forEach((t, k) => { t.rotation.set(0.05, (o.wag ?? 0.15) * Math.sin(o.f * 0.35 - k * 0.6), 0); }); };

// ---------------------------------------------------------------- fence + town
export const fenceT = () => once("fenceT", () => { const t = tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "#C9CED8"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 128); g.moveTo(128, 0); g.lineTo(0, 128); g.stroke(); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(110, 8); return t; });
export const signT = () => once("dsign", () => tex(512, 320, (g) => { g.fillStyle = "#15131C"; g.fillRect(0, 0, 512, 320); g.fillStyle = "#FFD23A"; g.fillRect(14, 14, 484, 292);
  for (let x = -40; x < 520; x += 56) { g.fillStyle = "#15131C"; g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 28, 14); g.lineTo(x + 8, 50); g.lineTo(x - 20, 50); g.fill(); }
  g.fillStyle = "#15131C"; g.textAlign = "center"; g.font = `400 86px ${CAPF}`; g.fillText("DANGER", 256, 140); g.font = `400 54px ${CAPF}`; g.fillText("DINOSAURS", 256, 205); g.fillStyle = "#D7263D"; g.fillText("DO NOT CROSS", 256, 270); }));

type Sets = ReturnType<typeof buildSets>;
const buildSets = () => { const R = new THREE.Group(); R.add(skyDome());
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), grassM()); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; R.add(ground);
  // town side (z > 0): street ends at the fence
  const road = new THREE.Mesh(new THREE.BoxGeometry(7, 0.04, 80), asphM()); road.position.set(0, 0.02, 42); road.receiveShadow = true; R.add(road);
  [-4.8, 4.8].forEach((x) => { const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 80), walkM()); s.position.set(x, 0.11, 42); s.receiveShadow = true; R.add(s); });
  const homes: THREE.Group[] = []; [["#FF9F6B", "#B23A48", "#3D5A80"], ["#7DD3FC", "#3D5A80", "#FF6B6B"], ["#FFD166", "#8D5A97", "#2A9D8F"], ["#F7B2D9", "#2A9D8F", "#4361EE"]].forEach((c, i) => {
    const H = makeWalker({ w: 5, d: 4.6, col: c[0], roof: c[1], door: c[2], seed: "dh" + i }); R.add(H.g); R.add(H.blob); const sd = i % 2 ? 1 : -1;
    poseWalker(H, { x: sd * 12, z: 10 + Math.floor(i / 2) * 14, ry: sd > 0 ? -Math.PI / 2 : Math.PI / 2, legs: 0, lit: 0.3, blink: 0, A: 0 }); homes.push(H.g); });
  // fence at z = 0
  for (let x = -40; x <= 40; x += 4) { const p = part(R, rb(0.3, 6.4, 0.3, 0.06), M("#5A6170", 0.5), x, 3.2, 0); p.castShadow = true; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(80, 6), new THREE.MeshStandardMaterial({ map: fenceT(), alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 })); mesh.position.set(0, 3.1, 0); R.add(mesh);
  part(R, rb(80, 0.18, 0.18, 0.05), M("#5A6170", 0.5), 0, 6.3, 0); part(R, rb(80, 0.18, 0.18, 0.05), M("#5A6170", 0.5), 0, 0.3, 0);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshStandardMaterial({ map: signT(), roughness: 0.5 })); sg.position.set(-2.6, 3.4, 0.08); R.add(sg);
  // jungle (z < 0)
  const jg = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ color: "#3E7F34", roughness: 1 })); jg.rotation.x = -Math.PI / 2; jg.position.set(0, 0.015, -60); jg.receiveShadow = true; R.add(jg);
  const pathM = new THREE.MeshStandardMaterial({ color: "#8A6A44", roughness: 1 }); for (let k = 0; k < 14; k++) { const pth = new THREE.Mesh(new THREE.CircleGeometry(3.2, 10), pathM); pth.rotation.x = -Math.PI / 2; pth.position.set(Math.sin(k * 0.5) * 1.5, 0.03, -4 - k * 4.5); pth.scale.set(1, 1.4, 1); pth.receiveShadow = true; R.add(pth); }
  for (let k = 0; k < 46; k++) { const x = (random("tx" + k) - 0.5) * 90, z = -6 - random("tz" + k) * 80; if (Math.abs(x - Math.sin(-z / 9) * 1.5) < 7) continue; jtree(R, x, z, 0.9 + random("ts" + k) * 0.6, "jt" + k); }
  for (let k = 0; k < 120; k++) { const x = (random("fx" + k) - 0.5) * 80, z = -2 - random("fz" + k) * 78; if (Math.abs(x) < 3.2 && z < -10) continue; if (x > 3 && x < 14 && z > -47 && z < -36) continue; fern(R, x, z, 1.0 + random("fs" + k) * 1.4, "f" + k); }
  for (let k = 0; k < 14; k++) { const x = (random("rx" + k) - 0.5) * 60, z = -8 - random("rz" + k) * 70; if (x > -3 && x < 14 && z > -50 && z < -15) continue; rock(R, x, z, 0.6 + random("rs" + k) * 1.4); }
  // long-neck silhouette far in the jungle
  const ln = new THREE.Group(); ln.name = "longneck"; ln.position.set(-26, 0, -95); R.add(ln); const lm = M("#5E8F7A", 0.8); part(ln, rb(10, 7, 16, 3), lm, 0, 8, 0); const nk = part(ln, rb(2.4, 18, 2.4, 1), lm, 0, 18, 7); nk.rotation.x = 0.35; part(ln, rb(3, 2.2, 4, 1), lm, 0, 26.5, 10.5);
  rays(R, -4, -36, 5);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), new THREE.MeshStandardMaterial({ roughness: 0.4, map: tex(256, 128, (g) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#15131C";
    for (let k = 0; k < 12; k++) { const x = (k % 6) * 44 + (k > 5 ? 22 : 0) + 10, y = k > 5 ? 92 : 36; g.beginPath(); for (let q = 0; q < 5; q++) { const a = (q / 5) * 6.28 - 1.57; g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); } g.fill(); } }) }));
  ball.castShadow = true; R.add(ball);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 180, (g) => { g.fillStyle = "rgba(60,40,20,0.55)";
    g.beginPath(); g.ellipse(64, 120, 36, 46, 0, 0, 7); g.fill(); [[28, 40, -0.4], [64, 24, 0], [100, 40, 0.4]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 13, 34, 0, 0, 7); g.fill(); g.restore(); }); }) }));
  print.rotation.x = -Math.PI / 2; R.add(print);
  return { R, ground, homes, ball, print }; };

// ---------------------------------------------------------------- scene
const SCN: { w: string; col: string; grade: Post3 }[] = [{ w: "FENCE", col: "#FFD23A", grade: { ...G3.warm, bloom: 0.35, thr: 1.6 } }, { w: "RAPTORS", col: "#FF4D4D", grade: { ...G3.mystery, bloom: 0.45, thr: 1.5 } }, { w: "BOOM", col: "#FF4D4D", grade: { ...G3.drama, bloom: 0.45, thr: 1.5 } }, { w: "FETCH", col: "#FFD23A", grade: { ...G3.warm, bloom: 0.35, thr: 1.6 } }];
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.4; }, [gl, scene]);
  GF.f = f * 7;
  const B = React.useMemo(() => { const X = buildSets(); const milo = makeRig2(MILO); X.R.add(milo.root); const sb = blob(X.R, 0, 0, 1.6, 1.3, 0.8);
    const rex = makeTRex(); X.R.add(rex.g); const rap = ["#E8742A", "#7A5BD8", "#2A9D8F"].map((c) => { const r = makeRaptor(c); X.R.add(r.g); return r; });
    const sign = makeSign("Milo", "ball kicker", "#FF8A3D"); X.R.add(sign.g); const motes = makeMotes(140, "#FFF2B0", 0.12); X.R.add(motes);
    const sun = new THREE.DirectionalLight("#FFE2B8", 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 200;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#CFE6FF", "#5A7A3A", 1.0); const rim = new THREE.DirectionalLight("#FFC9A0", 1.6);
    return { X, milo, sb, rex, rap, sign, motes, sun, hemi, rim }; }, []);
  const { X, milo, sb, rex, rap, sign, motes, sun, hemi, rim } = B; const s = Math.min(3, Math.max(0, Math.round(f)));
  rap.forEach((r) => (r.g.visible = false)); rex.g.visible = false; X.print.visible = false; sign.g.visible = false; motes.visible = false;
  let cam = C([0, 2, 10], [0, 2, 0], 40), ex: Expr3 = "happy", sweat = false, fogC = "#BFD8F2", fogN = 60, fogF = 260, foc = V3(0, 2, 0);
  let sky = ["#5AA8FF", "#FFC8E0", "#9AD17A"]; const ballAt = V3(0, 0.36, 0);
  if (s === 0) { pose2(milo, { x: 0.6, z: 3.6, ry: -0.12, turn: 0.1, nod: -0.05, aR: [-0.5, 0.35, -1.5], aL: [0.1, -0.1, -0.2] }); ex = "grin"; ballAt.copy(milo.hand[1].getWorldPosition(V3(0, 0, 0))).add(V3(0.15, 0.25, 0.3));
    cam = C([2.2, 1.7, 15.5], [-0.4, 3.3, 0], 38); foc = V3(0.6, 2.6, 3.6); }
  if (s === 1) { pose2(milo, { x: 0.8, z: -24, ry: 0.15, turn: 0.45, nod: 0.05, lean: 0.08, lL: [-0.35, 0.6], lR: [-0.2, 0.4], aR: [-0.7, 0.2, -1.9], aL: [-0.7, -0.2, -1.9] }); ex = "worried"; sweat = true;
    [[-3.0, -31, 0.95, 0.35], [0.6, -38, 0.2, -0.35], [3.4, -30.5, -0.9, 0.3]].forEach(([x, z, ry, tl], k) => poseDino(rap[k], x, z, ry, { neck: 0.1, tilt: tl, wag: 0.12, f: f + k }));
    rap.forEach((r) => (r.g.visible = true)); cam = C([2.0, 2.2, -12.5], [0.2, 2.6, -28], 44); foc = V3(0.8, 2.3, -24); fogC = "#7FA88E"; fogN = 6; fogF = 46; sky = ["#7FB3A0", "#CFE3C8", "#3E7F34"]; ballAt.set(-6, -5, 0); }
  if (s === 2) { pose2(milo, { x: 0.5, z: -49, ry: Math.PI + 0.1, turn: -0.15, aL: [-0.9, -0.2, -1.7], aR: [0.2, 0.3, -0.3] }); ex = "shocked";
    rex.g.visible = true; poseDino(rex, -0.4, -61, 0.08, { pitch: 0.12, neck: 0.35, jaw: 0.55, wag: 0.1, f }); ballAt.copy(milo.hand[0].getWorldPosition(V3(0, 0, 0))).add(V3(0, 0.1, -0.3));
    cam = C([3.6, 1.5, -37.5], [-0.4, 7.5, -58], 48); foc = V3(-0.2, 10, -55); fogC = "#C9B79A"; fogN = 30; fogF = 160; sky = ["#6E7FC8", "#FFB08A", "#5E7A3A"]; }
  if (s === 3) { pose2(milo, { x: 2.1, z: -47.5, ry: 0.75, turn: -0.2, aR: [-2.6, 0.4, -0.4], aL: [-0.2, -0.2, -0.3] }); ex = "grin";
    rex.g.visible = true; poseDino(rex, -1.2, -58, 0.25, { pitch: 0.42, neck: 0.55, jaw: 0.25, wag: 0.55, f }); ballAt.set(2.2, 0.36, -49.2);
    cam = C([9.5, 2.6, -40.5], [0.6, 3.9, -51.0], 46); foc = V3(1.4, 2.6, -48); fogC = "#FFD9A8"; fogN = 40; fogF = 200; sky = ["#5AA8FF", "#FFC8A0", "#7FB069"]; }
  (X.R.getObjectByName("longneck") as THREE.Object3D).visible = s === 0;
  X.ball.position.copy(ballAt); X.ball.rotation.set(0.4, f, 0);
  if (s === 2) { X.print.visible = false; }
  milo.face.material = faceMat3(MILO.iris, ex, false, sweat); // stills: never mid-blink sb.position.set(milo.root.position.x, 0.05, milo.root.position.z);
  const c3 = live(cam, 12, 0.5, s * 2.3 + 1, 0.0, 1);
  if (s === 0) poseSign(sign, milo, c3.p, 40, 0);
  if (s >= 1) poseMotes(motes, V3(cam.l.x, 0.3, cam.l.z), [16, 8, 16], f * 9, "dm" + s, 0.002);
  SKY.top.value.set(sky[0]); SKY.hor.value.set(sky[1]); SKY.bot.value.set(sky[2]); scene.fog = new THREE.Fog(new THREE.Color(fogC), fogN, fogF);
  const sd = V3(-0.5, 0.75, 0.45).normalize(); sun.position.copy(c3.l).add(sd.multiplyScalar(70)); sun.target.position.copy(c3.l); sun.target.updateMatrixWorld(); sun.intensity = s === 1 ? 1.2 : 2.6;
  hemi.intensity = s === 1 ? 0.9 : 1.1; { const back = c3.l.clone().sub(c3.p).setY(0).normalize(); rim.position.copy(c3.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(c3.l); rim.target.updateMatrixWorld(); rim.intensity = s === 1 ? 2.2 : 1.6; }
  gl.toneMappingExposure = s === 1 ? 1.0 : 1.05;
  applyCam(camera as THREE.PerspectiveCamera, c3, 0);
  qaProbe(s, camera as THREE.PerspectiveCamera, X.R, [{ name: "milo", obj: milo.root, head: milo.neck, feet: milo.foot, main: s !== 2 }, { name: "sign", obj: sign.g, main: true }, { name: "ball", obj: X.ball, main: s !== 1 },
    { name: "rex", obj: rex.g, head: rex.neck, main: s >= 2 }, ...rap.map((r, k) => ({ name: "rap" + k, obj: r.g, head: r.neck, main: s === 1 }))], X.homes, () => 0);
  const post = { ...SCN[s].grade, focus: c3.p.distanceTo(foc), maxb: s === 2 ? 0.006 : 0.01 };
  return (<><primitive object={hemi} /><primitive object={sun} /><primitive object={sun.target} /><primitive object={rim} /><primitive object={rim.target} /><primitive object={X.R} /><PostFX3 p={post} f={f} /></>);
};
export const DinoPrev: React.FC = () => { const ok = useFredoka(); const f = useCurrentFrame(); const S = SCN[Math.min(3, f)];
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
    {ok ? <Cap3 txt={S.w} t={10} col={S.col} /> : null}
  </AbsoluteFill>); };
