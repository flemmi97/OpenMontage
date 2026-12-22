import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAPF, sm, lerp, V3, M, box, prism, tex, rb, part, useFredoka, GF, faceMat, clothMat, pantsMat, tree } from "./Town";
import type { Expr } from "./Town";
import { once, shade, sidingM, brickM, roofM, woodM, grassM, asphM, walkM, softT, blobT, SKY, skyDome, blob, bush, NIGHT, PostFX, C, lc, ez, POST0 } from "./Look2";
import type { Mood, Post, Cam } from "./Look2";

// "The night my house ran away" — rig v2 (elbows, knees, chest twist, hair spring, ground lock) + walking houses, Look v2 night.

// ---------------------------------------------------------------- rig v2
export type Look2 = { skin: string; hair: string; shirt: string; pants: string; shoe: string; iris: string; bolt?: string; curls?: boolean; lamp?: boolean; shorts?: boolean; style?: "curly" | "short" | "bun" | "none"; beard?: boolean; pat?: "hoodie" | "stripe" | "plaid" | "plain" };
export type Rig2 = { root: THREE.Group; body: THREE.Group; chest: THREE.Group; hip: THREE.Group[]; knee: THREE.Group[]; sh: THREE.Group[]; el: THREE.Group[]; hand: THREE.Group[]; foot: THREE.Object3D[];
  neck: THREE.Group; face: THREE.Mesh; hair: THREE.Group; curls: THREE.Group; beam?: THREE.Mesh; spot?: THREE.SpotLight; lens?: THREE.MeshBasicMaterial; look: Look2; shadow?: THREE.Mesh };
const SPH = new THREE.SphereGeometry(1, 12, 9);
const hoodieFront = (c: string, bolt: string) => once("hf" + c + bolt, () => new THREE.MeshStandardMaterial({ roughness: 0.78, map: tex(256, 256, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.fillStyle = shade(c, -0.1); g.fillRect(52, 168, 152, 70); g.fillStyle = shade(c, -0.16); g.fillRect(52, 168, 152, 5);
  g.strokeStyle = "#F4F4F4"; g.lineWidth = 6; g.beginPath(); g.moveTo(104, 4); g.lineTo(100, 70); g.moveTo(152, 4); g.lineTo(156, 70); g.stroke();
  g.fillStyle = bolt; g.strokeStyle = "#1E1A22"; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); g.moveTo(140, 62); g.lineTo(96, 128); g.lineTo(126, 128); g.lineTo(110, 176); g.lineTo(162, 104); g.lineTo(132, 104); g.lineTo(150, 62); g.closePath(); g.stroke(); g.fill();
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.07)"); gr.addColorStop(1, "rgba(0,0,0,0.14)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }) }));
export const makeRig2 = (L: Look2): Rig2 => {
  const root = new THREE.Group(), body = new THREE.Group(), chest = new THREE.Group(); root.add(body); body.add(chest); root.rotation.order = "YXZ";
  const G = (p: THREE.Object3D, x: number, y: number, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const PT = L.pat ?? "hoodie"; const skin = M(L.skin, 0.42), pm = pantsMat(L.pants), shoe = M(L.shoe, 0.35), sole = M("#F4F1EA", 0.6), sleeve = clothMat(L.shirt, PT, "s"), cuff = M(shade(L.shirt, -0.12), 0.8);
  const hip: THREE.Group[] = [], knee: THREE.Group[] = [], foot: THREE.Object3D[] = [];
  [-1, 1].forEach((sd) => { const h = G(body, sd * 0.23, 0.9); hip.push(h);
    part(h, rb(L.shorts ? 0.5 : 0.45, 0.46, 0.5, 0.06), pm, 0, -0.2, 0); if (L.shorts) part(h, rb(0.1, 0.18, 0.24, 0.03), M(shade(L.pants, -0.1), 0.8), sd * 0.27, -0.24, 0);
    const k = G(h, 0, -0.42); knee.push(k);
    part(k, rb(L.shorts ? 0.36 : 0.44, 0.3, L.shorts ? 0.36 : 0.45, 0.06), L.shorts ? skin : pm, 0, -0.14, 0);
    if (L.shorts) part(k, rb(0.39, 0.09, 0.39, 0.03), M("#F4F4F4", 0.7), 0, -0.31, 0);
    part(k, rb(0.47, 0.17, 0.58, 0.06), shoe, 0, -0.39, 0.05); part(k, rb(0.49, 0.06, 0.6, 0.02), sole, 0, -0.455, 0.05);
    const fm = G(k, 0, -0.48, 0.05); foot.push(fm); });
  { const sd = clothMat(L.shirt, PT, "s"); part(chest, rb(0.94, 0.98, 0.5, 0.08), [sd, sd, sd, sd, L.bolt ? hoodieFront(L.shirt, L.bolt) : clothMat(L.shirt, PT), clothMat(L.shirt, PT, "b")] as any, 0, 1.37, 0);
    if (PT === "hoodie") part(chest, rb(0.8, 0.26, 0.22, 0.1), M(shade(L.shirt, -0.06), 0.8), 0, 1.86, -0.24); }
  const sh: THREE.Group[] = [], el: THREE.Group[] = [], hand: THREE.Group[] = [];
  [-1, 1].forEach((sd) => { const s = G(chest, sd * 0.69, 1.78); sh.push(s); part(s, rb(0.42, 0.46, 0.44, 0.07), sleeve, 0, -0.2, 0);
    const e = G(s, 0, -0.4); el.push(e); part(e, rb(0.4, 0.28, 0.42, 0.06), sleeve, 0, -0.12, 0); part(e, rb(0.42, 0.07, 0.44, 0.02), cuff, 0, -0.28, 0);
    part(e, rb(0.37, 0.2, 0.39, 0.08), skin, 0, -0.4, 0); hand.push(G(e, 0, -0.42)); });
  const neck = G(chest, 0, 1.85);
  part(neck, rb(0.66, 0.62, 0.62, 0.17), skin, 0, 0.34, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.58), faceMat(L.iris, "happy")); face.position.set(0, 0.32, 0.316); neck.add(face);
  const hair = G(neck, 0, 0.6), curls = G(hair, 0, 0.02); const hm = M(L.hair, 0.55), hm2 = M(shade(L.hair, 0.06), 0.5);
  const st = L.style ?? "short";
  if (st === "curly") {
    // base cap hugging the skull + back/side curls (static) and a big springy top
    part(hair, rb(0.72, 0.16, 0.7, 0.07), hm, 0, 0.04, -0.02);
    for (let k = 0; k < 9; k++) { const a = -1.25 + (k / 8) * 2.5; const o = part(hair, SPH, k % 2 ? hm : hm2, Math.sin(a) * 0.36, -0.12 + 0.05 * Math.cos(k * 2.1), Math.cos(a) * -0.3 - 0.02); o.scale.setScalar(0.15 + 0.03 * random("hb" + k)); }
    for (let k = 0; k < 6; k++) { const a = -1 + (k / 5) * 2; const o = part(hair, SPH, k % 2 ? hm2 : hm, a * 0.3, -0.33, -0.31); o.scale.setScalar(0.13); }
    for (let k = 0; k < 34; k++) { const a = random("ha" + k) * Math.PI * 2, r = Math.sqrt(random("hr" + k)) * 0.37, y = 0.1 + (0.36 - r) * 0.55 + random("hy" + k) * 0.06;
      const o = part(curls, SPH, k % 3 ? hm : hm2, Math.cos(a) * r, y, Math.sin(a) * r * 0.95 - 0.02); o.scale.set(0.14 + 0.04 * random("hs" + k), 0.13 + 0.03 * random("ht" + k), 0.14 + 0.04 * random("hs" + k)); }
    for (let k = 0; k < 5; k++) { const a = -1 + (k / 4) * 2; const o = part(curls, SPH, k % 2 ? hm2 : hm, a * 0.27, 0.06 - 0.03 * Math.abs(a), 0.29); o.scale.set(0.12, 0.1, 0.1); }
  } else if (st === "bun") { part(hair, rb(0.72, 0.2, 0.7, 0.08), hm, 0, 0.06, -0.02); part(hair, rb(0.74, 0.5, 0.18, 0.07), hm, 0, -0.16, -0.31); const b = part(curls, SPH, hm, 0, 0.24, -0.12); b.scale.setScalar(0.2); }
  else if (st === "short") { part(hair, rb(0.72, 0.16, 0.7, 0.07), hm, 0, 0.06, -0.02); part(hair, rb(0.74, 0.42, 0.18, 0.07), hm, 0, -0.14, -0.31); [-1, 1].forEach((sd) => part(hair, rb(0.08, 0.2, 0.34, 0.03), hm, sd * 0.36, -0.06, -0.13)); }
  if (L.beard) part(neck, rb(0.6, 0.18, 0.12, 0.05), hm, 0, 0.1, 0.3);
  const R: Rig2 = { root, body, chest, hip, knee, sh, el, hand, foot, neck, face, hair, curls, look: L };
  if (L.lamp) { part(neck, rb(0.7, 0.08, 0.66, 0.03), M("#22252E", 0.5), 0, 0.6, 0);
    part(neck, rb(0.2, 0.15, 0.1, 0.03), M("#E8ECF2", 0.3), 0, 0.6, 0.33);
    const lens = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.0, 2.4), toneMapped: false }); const lm = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), lens); lm.position.set(0, 0.6, 0.386); neck.add(lm);
    const bm = new THREE.Mesh(new THREE.ConeGeometry(1.1, 7, 20, 1, true), new THREE.MeshBasicMaterial({ map: once("beamT", () => tex(16, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(1, "rgba(255,240,200,1)"); g.fillStyle = gr; g.fillRect(0, 0, 16, 128); })),
      transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    bm.rotation.x = -Math.PI / 2; bm.position.set(0, 0.6, 0.39 + 3.5); bm.renderOrder = 5; neck.add(bm);
    const sp = new THREE.SpotLight("#FFF1D0", 0, 22, 0.32, 0.6, 1.4); sp.position.set(0, 0.6, 0.4); neck.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, 0.2, 6); neck.add(tg); sp.target = tg;
    R.beam = bm; R.spot = sp; R.lens = lens; }
  return R;
};
// pose: angles in radians. arm [shoulderX, shoulderZ, elbowX], leg [hipX, kneeX]. +x hip = leg back, -x shoulder = arm forward, -x elbow = forearm forward, +x knee = shin back.
export type P2 = { x: number; z: number; y?: number; ry: number; rx?: number; rz?: number; lean?: number; roll?: number; twist?: number; bob?: number; nod?: number; turn?: number; tilt?: number;
  aL?: [number, number, number]; aR?: [number, number, number]; lL?: [number, number]; lR?: [number, number]; expr?: Expr; ground?: boolean; hairV?: number; hairX?: number; lamp?: number; sq?: number };
export const runP = (ph: number, A = 1, sprint = 1): Partial<P2> => { const s = Math.sin(ph), c = Math.cos(ph);
  const leg = (p: number): [number, number] => { const sp = Math.sin(p); return [-0.95 * A * sprint * sp, A * (0.25 + 1.15 * sm(-0.2, 1, Math.sin(p - 1.1)))]; };
  return { lean: 0.26 * A * sprint, twist: 0.16 * A * s, bob: 0.13 * A * Math.abs(c), lL: leg(ph), lR: leg(ph + Math.PI),
    aL: [1.05 * A * s * sprint, -0.12, -1.55 - 0.25 * A * Math.max(0, -s)], aR: [-1.05 * A * s * sprint, 0.12, -1.55 - 0.25 * A * Math.max(0, s)], hairV: A * Math.sin(2 * ph - 0.9), turn: -0.1 * A * s }; };
export const walkP = (ph: number, A = 1): Partial<P2> => { const s = Math.sin(ph);
  const leg = (p: number): [number, number] => [-0.5 * A * Math.sin(p), A * 0.55 * sm(0, 1, Math.sin(p - 1.3))];
  return { lean: 0.05 * A, twist: 0.08 * A * s, bob: 0.05 * A * Math.abs(Math.cos(ph)), lL: leg(ph), lR: leg(ph + Math.PI), aL: [0.5 * A * s, -0.08, -0.35], aR: [-0.5 * A * s, 0.08, -0.35], hairV: 0.5 * A * Math.sin(2 * ph - 0.9) }; };
const TMPV = new THREE.Vector3();
export const pose2 = (r: Rig2, p: P2) => {
  r.root.visible = true; r.root.position.set(p.x, 0, p.z); r.root.rotation.set(p.rx ?? 0, p.ry, p.rz ?? 0);
  const sd = (r.root.id * 37) % 100, idle = !p.lL && !p.aL;
  r.body.rotation.set(p.lean ?? 0, 0, p.roll ?? 0); r.chest.rotation.set(0, p.twist ?? 0, 0);
  // never fully idle: breathing + weight shift
  r.body.position.set(idle ? 0.03 * Math.sin(GF.f * 0.045 + sd) : 0, 0, 0);
  r.chest.scale.set(1, 1 + (idle ? 0.014 * Math.sin(GF.f * 0.16 + sd) : 0), 1);
  const sq = p.sq ?? 1; r.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  const aL = p.aL ?? [0.05 * Math.sin(GF.f * 0.06 + sd), -0.1, -0.18], aR = p.aR ?? [-0.05 * Math.sin(GF.f * 0.06 + sd), 0.1, -0.18];
  r.sh[0].rotation.set(aL[0], 0, aL[1]); r.el[0].rotation.set(aL[2], 0, 0); r.sh[1].rotation.set(aR[0], 0, aR[1]); r.el[1].rotation.set(aR[2], 0, 0);
  const lL = p.lL ?? [0, 0.04], lR = p.lR ?? [0, 0.04];
  r.hip[0].rotation.set(lL[0], 0, 0.03); r.knee[0].rotation.set(lL[1], 0, 0); r.hip[1].rotation.set(lR[0], 0, -0.03); r.knee[1].rotation.set(lR[1], 0, 0);
  // head leads: counter the lean, small look turn
  r.neck.rotation.set((p.nod ?? 0) - (p.lean ?? 0) * 0.55, (p.turn ?? 0) - (p.twist ?? 0) * 0.6, (p.tilt ?? 0) + (idle ? 0.035 * Math.sin(GF.f * 0.05 + sd * 0.7) : 0));
  // hair spring (deterministic secondary motion): hairV = vertical bounce signal, hairX = sideways/backwards drag
  const hv = p.hairV ?? 0.25 * Math.sin(GF.f * 0.09 + sd), hx = p.hairX ?? 0;
  r.curls.scale.set(1 + 0.05 * hv, 1 - 0.09 * hv, 1 + 0.05 * hv); r.curls.position.y = 0.02 - 0.035 * hv; r.curls.rotation.set(-0.12 * (p.lean ?? 0) - 0.18 * hx, 0, 0.05 * hv * Math.sin(GF.f * 0.07));
  const ex = p.expr ?? "happy", blink = (GF.f + sd * 7) % 96 < 3 && ex !== "tired" && ex !== "none" && ex !== "shocked";
  r.face.material = faceMat(r.look.iris, ex, false, blink);
  if (r.beam && r.spot && r.lens) { const on = p.lamp ?? 0; r.beam.visible = on > 0.01; (r.beam.material as THREE.MeshBasicMaterial).opacity = 0.05 * on; r.spot.intensity = 26 * on; r.lens.color.setRGB(0.3 + 2.9 * on, 0.3 + 2.7 * on, 0.3 + 2.1 * on); }
  // ground lock: lowest sole on y (+ optional offset)
  r.root.updateMatrixWorld(true);
  if (p.ground !== false) { const y0 = Math.min(r.foot[0].getWorldPosition(TMPV).y, r.foot[1].getWorldPosition(TMPV.clone()).y); r.root.position.y = (p.y ?? 0) - y0 + (p.bob ?? 0); }
  else r.root.position.y = p.y ?? 0;
  r.root.updateMatrixWorld(true);
};

// ---------------------------------------------------------------- walking house
export type Walker = { g: THREE.Group; body: THREE.Group; hip: THREE.Group[]; knee: THREE.Group[]; foot: THREE.Object3D[]; legs: THREE.Group[]; lids: THREE.Group[]; pupils: THREE.Mesh[];
  door: THREE.Group; glass: THREE.MeshStandardMaterial; chimneyTop: THREE.Object3D; roofTop: THREE.Object3D; w: number; d: number; h: number; blob: THREE.Mesh };
const LEGH = 2.75;
export const makeWalker = (o: { w: number; d: number; col: string; roof: string; door: string; trim?: string; seed: string; floors?: number; sign?: THREE.Material }): Walker => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.rotation.order = "YXZ";
  const { w, d } = o, fl = o.floors ?? 1, h = 2.7 * fl, glass = new THREE.MeshStandardMaterial({ color: "#2A2440", emissive: new THREE.Color("#FFB760"), emissiveIntensity: 0, roughness: 0.2, metalness: 0.1 });
  // frame beam + walls (pivot of body = middle of the floor beam)
  box(body, w + 0.3, 0.36, d + 0.3, 0, 0.18, 0, woodM() as any);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), sidingM(o.col)); wall.position.y = 0.36 + h / 2; wall.castShadow = true; wall.receiveShadow = true; body.add(wall);
  const trim = o.trim ?? "#FFFFFF"; [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(body, 0.16, h, 0.16, sx * w / 2, 0.36 + h / 2, sz * d / 2, trim, false)));
  // eyes = windows (with lids and pupils), mouth = door
  const lids: THREE.Group[] = [], pupils: THREE.Mesh[] = []; const ey = 0.36 + h - 1.15, fz = d / 2 + 0.02;
  [-1, 1].forEach((sd) => { const x = sd * w * 0.27, ww = Math.min(1.3, w * 0.24), wh = 1.15;
    box(body, ww + 0.22, wh + 0.22, 0.1, x, ey, fz, trim, false);
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glass); gm.position.set(x, ey, fz + 0.06); body.add(gm);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: "#2A1A2E" })); pu.position.set(x, ey - 0.1, fz + 0.07); body.add(pu); pupils.push(pu);
    const lid = new THREE.Group(); lid.position.set(x, ey + wh / 2, fz + 0.09); body.add(lid); const lb = box(lid, ww + 0.02, wh, 0.05, 0, -wh / 2, 0, shade(o.col, -0.22), false); lb.castShadow = false; box(lid, ww + 0.06, 0.09, 0.07, 0, -wh + 0.04, 0.01, "#2A1A2E", false); lid.scale.y = 0.18; lids.push(lid);
    box(body, ww + 0.5, 0.12, 0.3, x, ey - wh / 2 - 0.14, fz + 0.1, trim, false); });
  [-1, 1].forEach((sd) => { const sx = sd * (w / 2 + 0.03); box(body, 0.1, 1.2, 1.3, sx, 0.36 + h - 1.3, 0, trim, false); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.95), glass); sg.position.set(sx + sd * 0.06, 0.36 + h - 1.3, 0); sg.rotation.y = sd * Math.PI / 2; body.add(sg); });
  const door = new THREE.Group(); door.position.set(-0.45, 0.36, fz + 0.05); body.add(door);
  box(door, 0.9, 1.75, 0.1, 0.45, 0.875, 0, o.door); box(door, 0.1, 0.1, 0.08, 0.78, 0.9, 0.07, "#F4D35E", false);
  box(body, 1.15, 0.12, 0.25, 0, 0.36 + 1.82, fz + 0.08, trim, false);
  if (o.sign) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, w * 0.2), o.sign); sg.position.set(0, 0.36 + h + 0.32, d / 2 + 0.47); body.add(sg); }
  // roof + chimney
  const rh = 1.4 + w * 0.12, rm = new THREE.Mesh(prism(w + 0.8, rh, d + 0.8), roofM(o.roof)); rm.position.y = 0.36 + h; rm.castShadow = true; body.add(rm);
  const chx = w * 0.26, chy = 0.36 + h + rh * 0.55; const ch = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.5, 0.7), brickM()); ch.position.set(chx, chy, -d * 0.1); ch.castShadow = true; body.add(ch);
  box(body, 0.9, 0.16, 0.9, chx, chy + 0.8, -d * 0.1, "#5A4A44");
  const chimneyTop = new THREE.Object3D(); chimneyTop.position.set(chx, chy + 0.9, -d * 0.1); body.add(chimneyTop);
  const roofTop = new THREE.Object3D(); roofTop.position.set(0, 0.36 + h + rh, 0); body.add(roofTop);
  // legs: log thigh, knee ball, log shin, plank foot
  const hip: THREE.Group[] = [], knee: THREE.Group[] = [], foot: THREE.Object3D[] = [], legs: THREE.Group[] = []; const wm = woodM(), dk = M("#6E4524", 0.8);
  [-1, 1].forEach((sd) => { const lg = new THREE.Group(); lg.position.set(sd * w * 0.27, 0.05, 0); body.add(lg); legs.push(lg);
    const hp = new THREE.Group(); lg.add(hp); hip.push(hp); const j0 = new THREE.Mesh(SPH, dk); j0.scale.setScalar(0.36); hp.add(j0);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 1.35, 10), wm); th.position.y = -0.68; th.castShadow = true; hp.add(th);
    const kn = new THREE.Group(); kn.position.y = -1.35; hp.add(kn); knee.push(kn); const kb = new THREE.Mesh(SPH, dk); kb.scale.setScalar(0.34); kb.castShadow = true; kn.add(kb);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 1.12, 10), wm); sh.position.y = -0.56; sh.castShadow = true; kn.add(sh);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 1.5), wm); ft.position.set(0, -1.2, 0.28); ft.castShadow = true; kn.add(ft);
    const fm = new THREE.Object3D(); fm.position.set(0, -1.33, 0.28); kn.add(fm); foot.push(fm); });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT(), transparent: true, depthWrite: false, opacity: 0.9 })); bl.rotation.x = -Math.PI / 2; bl.renderOrder = 1;
  return { g, body, hip, knee, foot, legs, lids, pupils, door, glass, chimneyTop, roofTop, w, d, h, blob: bl };
};
export type WP = { x: number; z: number; ry: number; ph?: number; A?: number; run?: number; legs?: number; sit?: number; lean?: number; roll?: number; blink?: number; lookX?: number; lookY?: number; shake?: number; lit?: number; sq?: number; y?: number; ground?: boolean };
const TV2 = new THREE.Vector3();
export const poseWalker = (H: Walker, p: WP) => {
  H.g.visible = true; H.g.position.set(p.x, 0, p.z); H.g.rotation.set(0, p.ry, 0);
  const ph = p.ph ?? 0, A = p.A ?? 0, run = p.run ?? 0, ls = p.legs ?? 1, sit = p.sit ?? 0;
  const amp = lerp(0.55, 0.95, run) * A;
  const leg = (q: number): [number, number] => [-amp * Math.sin(q) + sit * -1.2, A * lerp(0.5, 1.2, run) * sm(-0.1, 1, Math.sin(q - 1.1)) + sit * 2.3];
  const L = leg(ph), R = leg(ph + Math.PI);
  H.hip[0].rotation.set(L[0], 0, 0); H.knee[0].rotation.set(L[1], 0, 0); H.hip[1].rotation.set(R[0], 0, 0); H.knee[1].rotation.set(R[1], 0, 0);
  H.legs.forEach((lg) => { lg.scale.set(Math.max(0.3, ls), Math.max(0.001, ls), Math.max(0.3, ls)); lg.visible = ls > 0.02; });
  const sq = p.sq ?? 1; H.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  H.body.rotation.set((p.lean ?? 0.1 * run * A), 0, (p.roll ?? 0.06 * A * Math.sin(ph)));
  const bl = p.blink ?? 0; H.lids.forEach((l) => (l.scale.y = lerp(0.18, 1, bl)));
  H.pupils.forEach((pu, i) => { pu.position.x = (i ? 1 : -1) * H.w * 0.27 + (p.lookX ?? 0) * 0.28; pu.position.y = 0.36 + H.h - 1.15 - 0.1 + (p.lookY ?? 0) * 0.22; pu.visible = bl < 0.7; });
  const sh = p.shake ?? 0; H.door.rotation.set(0, -0.12 * sh * (0.5 + 0.5 * Math.sin(GF.f * 0.9)), 0.03 * sh * Math.sin(GF.f * 0.75)); H.door.position.x = -0.45 + 0.02 * sh * Math.sin(GF.f * 0.6);
  H.glass.emissiveIntensity = p.lit ?? 2.6;
  H.g.updateMatrixWorld(true);
  if (p.ground !== false) { const y0 = ls > 0.02 ? Math.min(H.foot[0].getWorldPosition(TV2).y, H.foot[1].getWorldPosition(TV2.clone()).y) : H.g.position.y; H.g.position.y = (p.y ?? 0) - (y0 - H.g.position.y) + 0.1 * run * A * Math.abs(Math.cos(ph)); }
  else H.g.position.y = p.y ?? 0;
  H.g.updateMatrixWorld(true);
  H.blob.position.set(p.x, 0.04, p.z); H.blob.scale.set(H.w + 3, H.d + 3, 1); H.blob.rotation.z = p.ry;
};

// ---------------------------------------------------------------- world (night town at the cliff)
export const CLIFF = 70;
const HCOL: [string, string, string][] = [["#FF9F6B", "#B23A48", "#3D5A80"], ["#7DD3FC", "#3D5A80", "#FF6B6B"], ["#FFD166", "#8D5A97", "#2A9D8F"], ["#C3A6FF", "#5C4B51", "#FFB4A2"], ["#F7B2D9", "#2A9D8F", "#4361EE"], ["#9BE7A0", "#B23A48", "#F4A261"], ["#FFF1E0", "#3D5A80", "#E63946"]];
const seaM = () => once("sea", () => new THREE.MeshStandardMaterial({ color: "#2A3A8A", emissive: new THREE.Color("#18206A"), emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.2, map: (() => { const t = tex(256, 256, (g) => { g.fillStyle = "#3A4AA0"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(200,210,255,${0.08 + random("sw" + i) * 0.12})`; g.fillRect(random("sx" + i) * 256, random("sy" + i) * 256, 10 + random("sl" + i) * 26, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); return t; })() }));
const rockM = () => once("rock", () => new THREE.MeshStandardMaterial({ color: "#5A5470", roughness: 1, flatShading: true }));
export const buildNight = () => {
  const R = new THREE.Group();
  const gw = CLIFF + 330; const ground = new THREE.Mesh(new THREE.PlaneGeometry(gw, 700), grassM()); ground.rotation.x = -Math.PI / 2; ground.position.x = CLIFF - gw / 2; ground.receiveShadow = true; R.add(ground); (ground.material as THREE.MeshStandardMaterial).color.set("#8E96CC");
  const rl = CLIFF - 6 + 300; const road = box(R, rl, 0.04, 6, CLIFF - 6 - rl / 2, 0.02, 0, asphM() as any, false); road.receiveShadow = true;
  for (let x = -298; x < CLIFF - 8; x += 4) box(R, 1.8, 0.05, 0.2, x, 0.05, 0, "#FFF3C4", false);
  [4.25, -4.25].forEach((z) => { const s = box(R, rl, 0.22, 2.5, CLIFF - 6 - rl / 2, 0.11, z, walkM() as any, false); s.receiveShadow = true; });
  // cliff: jagged rock wall + sea + lone fence + sign
  for (let k = 0; k < 18; k++) { const z = -60 + k * 7; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), rockM()); const s = 4 + random("ck" + k) * 2.5; r.scale.set(s * 0.8, 14, s); r.position.set(CLIFF + 0.6 + random("cx" + k) * 1.2, -12.5, z); r.rotation.y = random("cr" + k) * 3; r.receiveShadow = true; R.add(r); }
  const cw = box(R, 2, 26, 160, CLIFF + 0.4, -13, 0, rockM() as any, false); cw.receiveShadow = true;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), seaM()); sea.rotation.x = -Math.PI / 2; sea.position.set(CLIFF + 450, -16, 0); R.add(sea);
  const glit = new THREE.Mesh(new THREE.PlaneGeometry(26, 420), new THREE.MeshBasicMaterial({ map: once("glit", () => tex(64, 512, (g) => { for (let i = 0; i < 260; i++) { const y = random("gy" + i) * 512, a = 1 - Math.abs(y / 512 - 0.5) * 0.3; g.fillStyle = `rgba(255,240,210,${(0.25 + random("ga" + i) * 0.6) * a})`; const w = 6 + random("gw" + i) * 30 * (y / 512); g.fillRect(32 - w / 2 + (random("gx" + i) - 0.5) * 40 * (y / 512), y, w, 2 + y / 300); } })),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, color: new THREE.Color(1.4, 1.35, 1.2) })); glit.rotation.x = -Math.PI / 2; glit.rotation.z = Math.PI / 2; glit.position.set(CLIFF + 230, -15.9, 0); R.add(glit);
  [-1, 1].forEach((sd) => { for (let z = 6; z <= 22; z += 1.6) box(R, 0.12, 0.9, 0.12, CLIFF - 1.2, 0.45, sd * z, "#E9E3D6"); [0.75, 0.4].forEach((yy) => box(R, 0.08, 0.1, 16, CLIFF - 1.2, yy, sd * 14, "#E9E3D6", false)); });
  // trees, bushes along the street
  for (let x = -110; x < CLIFF - 10; x += 11) [-1, 1].forEach((sd) => { if (random("tr" + x + sd) > 0.55) tree(R, x + 4, sd * 15.5, "nt" + x + sd, 0.9 + random("ts" + x + sd) * 0.4); else bush(R, x + 3, sd * 7.4, 0.8, "nb" + x + sd); });
  // lamp posts
  const lampMs: THREE.MeshStandardMaterial[] = [], posts: THREE.Vector3[] = [];
  for (let x = -104; x <= CLIFF - 12; x += 16) [-5.4, 5.4].forEach((z) => { box(R, 0.16, 4.2, 0.16, x, 2.1, z, "#2E3440"); const lm = new THREE.MeshStandardMaterial({ color: "#FFF4D6", emissive: new THREE.Color("#FFC870"), emissiveIntensity: 2.2 });
    box(R, 0.5, 0.55, 0.5, x, 4.45, z, lm, false); box(R, 0.7, 0.12, 0.7, x, 4.78, z, "#2E3440"); lampMs.push(lm); posts.push(V3(x, 4.2, z)); });
  // background hills
  [[-60, -140, 70, 26, "#3B3A78"], [40, -160, 90, 34, "#34336E"], [-140, -120, 60, 22, "#3E3C7C"], [-30, 150, 80, 28, "#3B3A78"]].forEach(([x, z, r, hh, c]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), new THREE.MeshStandardMaterial({ color: c as string, roughness: 1 })); m.scale.set(r as number, hh as number, (r as number) * 0.6); m.position.set(x as number, -2, z as number); R.add(m); });
  // sky stuff
  const moon = new THREE.Group(); { const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.15, 1.9), toneMapped: false, fog: false, map: once("moonT", () => tex(256, 256, (g) => { g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill(); g.fillStyle = "rgba(190,185,210,0.55)"; [[90, 100, 26], [160, 150, 34], [150, 70, 14], [80, 170, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); })), transparent: true }));
    moon.add(disc); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(0.9, 0.95, 1.4), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.4 })); glow.scale.setScalar(3.2); glow.position.z = -0.1; moon.add(glow); }
  R.add(moon);
  const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#FFFFFF", size: 2, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
  { const pos: number[] = []; for (let k = 0; k < 700; k++) { const a = random("sa" + k) * Math.PI * 2, e = 0.08 + random("se" + k) * 1.2; pos.push(Math.cos(a) * Math.cos(e) * 400, Math.sin(e) * 400, Math.sin(a) * Math.cos(e) * 400); } stars.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); }
  R.add(stars);
  const pl = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight("#FFB65C", 0, 16, 1.6); R.add(l); return l; });
  // walkers: town houses (all walk at night)
  const walkers: Walker[] = []; const homes: { x: number; z: number; side: number }[] = [];
  for (let i = 0; i < 14; i++) { const c = HCOL[i % HCOL.length], r = (k: string) => random("w" + i + k);
    const H = makeWalker({ w: 4.6 + r("w") * 1.4, d: 4.2 + r("d") * 0.8, col: c[0], roof: c[1], door: c[2], seed: "w" + i, floors: r("f") > 0.75 ? 2 : 1 }); R.add(H.g); R.add(H.blob); walkers.push(H); }
  const leoH = makeWalker({ w: 5.4, d: 4.8, col: "#8FD3FF", roof: "#E63946", door: "#FFD166", seed: "leo" }); R.add(leoH.g); R.add(leoH.blob);
  return { R, ground, walkers, leoH, moon, stars, pl, lampMs, posts, homes };
};

// ---------------------------------------------------------------- looks
export const LEO: Look2 = { skin: "#C98B5E", hair: "#3B2416", shirt: "#35B85A", pants: "#9A8A5E", shoe: "#E53935", iris: "#5A3A1E", bolt: "#FFD23F", style: "curly", lamp: true, shorts: true };

// ---------------------------------------------------------------- scene (comparison stills for now)
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const W = buildNight(); const leo = makeRig2(LEO); W.R.add(leo.root); const lb = blob(W.R, 0, 0, 1.6, 1.3, 0.8);
    const sky = skyDome(); W.R.add(sky);
    const moonL = new THREE.DirectionalLight("#9DB0FF", 1); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); const sc = moonL.shadow.camera as THREE.OrthographicCamera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 220;
    moonL.shadow.bias = -0.0005; moonL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#7C8CFF", "#3A2E6A", 0.75); const rim = new THREE.DirectionalLight("#B48CFF", 1.0);
    return { W, leo, lb, moonL, hemi, rim }; }, []);
  const { W, leo, lb, moonL, hemi, rim } = B;
  const mood: Mood = NIGHT; let post: Post = { ...POST0, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
  let cam: Cam = C([0, 3, 10], [0, 2, 0], 50);
  W.walkers.forEach((H) => { H.g.visible = false; H.blob.visible = false; }); W.leoH.g.visible = false; W.leoH.blob.visible = false; leo.root.visible = false; lb.visible = false;
  const showW = (H: Walker, p: WP) => { H.blob.visible = true; poseWalker(H, p); };
  const showLeo = (p: P2) => { pose2(leo, p); lb.visible = true; lb.position.set(p.x, 0.05, p.z); };
  // background crowd of running houses (deterministic lanes)
  const crowd = (t: number, x0: number) => W.walkers.forEach((H, i) => { const lane = [-1.6, 1.6, -11, 11, -16, 16][i % 6], sp = 0.16 + random("sp" + i) * 0.06, x = x0 - 8 - i * 7.5 + t * sp + random("o" + i) * 3;
    showW(H, { x, z: lane + (random("z" + i) - 0.5) * 2, ry: Math.PI / 2, ph: t * 0.42 + i * 1.7, A: 1, run: 1, lit: random("l" + i) > 0.3 ? 2.6 : 0.2, blink: (t + i * 13) % 70 < 4 ? 1 : 0 }); });
  if (f === 0) { // Leo hero shot
    crowd(40, 18); showLeo({ x: 0, z: 0, ry: -0.45, ...runP(0.35, 1), expr: "grin", lamp: 1 });
    cam = C([2.6, 2.4, 7.2], [0.2, 1.75, 0], 36); post = { ...post, focus: 7.5, ap: 0.002, maxb: 0.007 }; }
  if (f === 1) { // running house
    crowd(10, -6); showW(W.leoH, { x: 0, z: 0, ry: Math.PI / 2, ph: 1.6, A: 1, run: 1, blink: 0, lookX: 0.6, lookY: 0.4, shake: 1, lit: 2.8 });
    showLeo({ x: -1.4, z: 0.3, ry: Math.PI / 2, y: W.leoH.roofTop.getWorldPosition(new THREE.Vector3()).y - 0.95, ...runP(0.4, 0.8), expr: "shocked", lamp: 1, ground: true });
    cam = C([5.5, 2.4, 12.5], [0.5, 4.2, 0], 48); post = { ...post, focus: 13, ap: 0.0012, maxb: 0.005 }; }
  if (f === 2) { // wide: whole town running to the cliff
    crowd(160, 40); showW(W.leoH, { x: 52, z: 0, ry: Math.PI / 2, ph: 2.2, A: 1, run: 1, lit: 2.8 });
    cam = C([24, 13, 13], [95, -7, -3], 50); post = { ...post, focus: 45, ap: 0.0006, maxb: 0.003 }; }
  // moon placement in view direction
  W.moon.position.set(CLIFF + 330, 62, -6); W.moon.scale.setScalar(15); W.moon.lookAt(cam.p);
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize();
  moonL.color.set(mood.sunC); moonL.intensity = mood.sun; moonL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); moonL.target.position.copy(cam.l); moonL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); }
  { const near = W.posts.map((p, q) => ({ p, q, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); W.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = 4; }); }
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), 45, 300);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={moonL} /><primitive object={moonL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={W.R} /><PostFX p={post} f={f} />
  </>);
};
export const HouseTest: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
  </AbsoluteFill>);
};
