import React from "react";
import { random, getInputProps } from "remotion";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { CAPF, sm, lerp, V3, M, tex, rb, part } from "./Town";
import { once, softT, GradeShader, ICO, ICO1, shade, POST0 } from "./Look2";
import type { Post, Cam } from "./Look2";
import type { Rig2 } from "./House";
// Look v3 kit: living camera (push-in + handheld), whip-pan transitions with motion blur, hanging name signs,
// bigger expressive faces, floating particles, per-scene grades, cars, autumn trees, smaller captions.

// ---------------------------------------------------------------- living camera
// st = frames since shot start, su = 0..1 shot progress. push = fraction of the distance to dolly in over the shot.
const n1 = (t: number, s: number) => Math.sin(t * 0.071 + s) * 0.6 + Math.sin(t * 0.163 + s * 2.3) * 0.3 + Math.sin(t * 0.37 + s * 4.1) * 0.1;
export const live = (c: Cam, st: number, su: number, seed = 1, push = 0.14, hand = 1): Cam & { roll: number } => {
  const d = c.l.clone().sub(c.p), dist = d.length(), fw = d.clone().normalize();
  const rt = new THREE.Vector3().crossVectors(fw, V3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(rt, fw);
  const k = sm(0, 1, su) * 0.7 + su * 0.3; const a = hand * Math.min(0.06, 0.012 * Math.sqrt(dist));
  const p = c.p.clone().add(fw.clone().multiplyScalar(dist * push * k)).add(rt.clone().multiplyScalar(a * n1(st, seed))).add(up.clone().multiplyScalar(a * 0.8 * n1(st, seed + 7)));
  const l = c.l.clone().add(rt.clone().multiplyScalar(a * 0.5 * n1(st, seed + 3))).add(up.clone().multiplyScalar(a * 0.5 * n1(st, seed + 11)));
  return { p, l, fov: c.fov, roll: hand * 0.006 * n1(st, seed + 5) };
};
// whip pan around a cut: yaw offset (radians) + screen-space blur vector. side alternates per cut.
export const WHIP_N = 4;
export const whip = (f: number, cuts: number[], strength = 1) => {
  for (let i = 0; i < cuts.length; i++) { const c = cuts[i], t = f - c + 0.5; if (Math.abs(t) > WHIP_N) continue; const sd = i % 2 ? -1 : 1;
    const x = 1 - Math.abs(t) / WHIP_N; // 0 far from the cut .. 1 at the cut
    const yaw = (t < 0 ? 1 : -1) * sd * strength * 0.2 * x * x; // out of shot A to one side, into shot B from the other side
    const blur = sd * strength * 0.26 * Math.pow(x, 1.6);
    return { yaw, blur: [blur, 0] as [number, number], on: true }; }
  return { yaw: 0, blur: [0, 0] as [number, number], on: false };
};
export const applyCam = (cm: THREE.PerspectiveCamera, c: Cam & { roll?: number }, yaw = 0) => {
  cm.position.copy(c.p); cm.lookAt(c.l); if (yaw) cm.rotateY(yaw); if (c.roll) cm.rotateZ(c.roll); cm.fov = c.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix(); };

// ---------------------------------------------------------------- post FX v3 (DOF + directional blur + bloom + grade)
const MBlurShader = { uniforms: { tDiffuse: { value: null }, dir: { value: new THREE.Vector2() } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 dir; varying vec2 vUv;
  void main(){ vec4 c=vec4(0.0); float w=0.0; for(int i=0;i<40;i++){ float t=float(i)/39.0-0.5; float k=1.0-abs(t); c+=texture2D(tDiffuse, vUv+dir*t)*k; w+=k; } gl_FragColor=c/w; }` };
// broken pixels (NaN / overflow from bump or clearcoat) would bloom into a white flash: take a good neighbour, cap the rest
const SafeShader = { uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2(1 / 1080, 1 / 1920) } }, vertexShader: MBlurShader.vertexShader,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 px; varying vec2 vUv; bool ok(vec3 c){ float s=c.r+c.g+c.b; return s>=0.0 && s<24.0; }
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(!ok(c)){ c=texture2D(tDiffuse,vUv+vec2(px.x*2.0,0.0)).rgb; if(!ok(c)) c=texture2D(tDiffuse,vUv-vec2(px.x*2.0,0.0)).rgb; if(!ok(c)) c=texture2D(tDiffuse,vUv+vec2(0.0,px.y*3.0)).rgb; if(!ok(c)) c=vec3(0.3); } gl_FragColor=vec4(clamp(c,0.0,6.0),1.0); }` };
export type Post3 = Post & { blur?: [number, number] };
export const PostFX3: React.FC<{ p: Post3; f: number }> = ({ p, f }) => {
  const { gl, scene, camera, size } = useThree();
  const P = React.useMemo(() => { const rt = new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(gl, rt); comp.setPixelRatio(1); comp.setSize(size.width, size.height);
    const rp = new RenderPass(scene, camera), bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.001, maxblur: 0.006 }), mb = new ShaderPass(MBlurShader);
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.6, 0.55, 1.0), grade = new ShaderPass(GradeShader);
    comp.addPass(rp); comp.addPass(new ShaderPass(SafeShader)); comp.addPass(bokeh); comp.addPass(mb); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(grade); return { comp, rp, bokeh, mb, bloom, grade }; }, [gl, scene, size.width, size.height]);
  P.rp.camera = camera; (P.bokeh as any).camera = camera; const bu = (P.bokeh as any).uniforms; bu.focus.value = p.focus; bu.aperture.value = p.ap; bu.maxblur.value = p.maxb;
  bu.nearClip.value = (camera as THREE.PerspectiveCamera).near; bu.farClip.value = (camera as THREE.PerspectiveCamera).far; bu.aspect.value = size.width / size.height;
  P.bokeh.enabled = p.maxb > 0; const bl = p.blur ?? [0, 0]; P.mb.enabled = Math.abs(bl[0]) + Math.abs(bl[1]) > 0.001; P.mb.uniforms.dir.value.set(bl[0], bl[1]);
  P.bloom.strength = p.bloom; P.bloom.threshold = p.thr; P.bloom.radius = 0.6;
  const u = P.grade.uniforms; u.sat.value = p.sat; u.con.value = p.con; u.vig.value = p.vig; u.tint.value.set(...p.tint); u.lift.value.set(...p.lift); u.grain.value = f * 0.37;
  useFrame(() => { P.comp.render(); }, 1);
  return null;
};
// per-scene grades (stronger than v2, more DOF)
export const G3 = {
  night: { ...POST0, ap: 0.0026, maxb: 0.011, bloom: 0.6, thr: 1.25, sat: 1.22, con: 1.16, vig: 0.45, tint: [0.94, 0.98, 1.1], lift: [0.0, 0.01, 0.04] } as Post3,
  warm: { ...POST0, ap: 0.0026, maxb: 0.011, bloom: 0.7, thr: 1.1, sat: 1.25, con: 1.14, vig: 0.4, tint: [1.1, 1.0, 0.86], lift: [0.03, 0.01, 0.0] } as Post3,
  drama: { ...POST0, ap: 0.003, maxb: 0.012, bloom: 0.8, thr: 1.0, sat: 1.1, con: 1.22, vig: 0.55, tint: [1.12, 0.9, 0.9], lift: [0.04, 0.0, 0.01] } as Post3,
  mystery: { ...POST0, ap: 0.003, maxb: 0.012, bloom: 0.75, thr: 1.05, sat: 1.05, con: 1.2, vig: 0.55, tint: [0.88, 1.0, 1.06], lift: [0.0, 0.03, 0.04] } as Post3,
};

// ---------------------------------------------------------------- faces v3: bigger eyes, double highlights, thick brows, sweat, teeth
export type Expr3 = "happy" | "grin" | "smug" | "angry" | "shocked" | "worried" | "sad" | "tired" | "none";
const F3: Record<string, THREE.MeshStandardMaterial> = {};
export const faceMat3 = (iris: string, e: Expr3, blink = false, sweat = false) => { const key = iris + e + blink + sweat; if (F3[key]) return F3[key];
  const map = tex(512, 512, (g) => { g.clearRect(0, 0, 512, 512); if (e === "none") return; g.scale(2, 2);
    const ink = "#15111A"; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = ink; g.fillStyle = ink;
    const brow = (x0: number, y0: number, x1: number, y1: number, th: number) => { const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 6; g.fillStyle = ink; g.beginPath(); g.moveTo(x0, y0 - th / 2);
      g.quadraticCurveTo(mx, my - th / 2, x1, y1 - th * 0.2); g.quadraticCurveTo(mx, my + th / 2, x0, y0 + th / 2); g.closePath(); g.fill(); };
    if (e !== "angry" && e !== "tired") [70, 186].forEach((cx) => { const gr = g.createRadialGradient(cx, 166, 2, cx, 166, 22); gr.addColorStop(0, "rgba(255,110,120,0.36)"); gr.addColorStop(1, "rgba(255,110,120,0)"); g.fillStyle = gr; g.fillRect(cx - 24, 142, 48, 48); });
    const O: Record<Expr3, [number, number, number]> = { happy: [1, 1, 0], grin: [0.85, 1, 0], smug: [0.62, 0.95, 0.15], angry: [0.7, 0.85, -0.25], shocked: [1.2, 0.55, 0], worried: [1.05, 0.9, 0.2], sad: [0.95, 1, 0.3], tired: [0.3, 1, 0], none: [0, 0, 0] };
    const [op, pu, lid] = O[e];
    const eye = (cx: number, dir: number) => { const rx = 27, ry = 34 * op, cy = 122;
      if (op > 0.2 && !blink) { g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip();
        const c0 = new THREE.Color(iris), ix = cx + dir * 3, iy = cy + 6; const gi = g.createRadialGradient(ix, iy + 6, 2, ix, iy, 22 * pu);
        gi.addColorStop(0, `#${c0.clone().offsetHSL(0, 0.05, 0.28).getHexString()}`); gi.addColorStop(0.7, iris); gi.addColorStop(1, `#${c0.clone().offsetHSL(0, 0, -0.22).getHexString()}`);
        g.fillStyle = gi; g.beginPath(); g.ellipse(ix, iy, 21 * pu, 26 * pu, 0, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(ix, iy + 1, 10 * pu, 13 * pu, 0, 0, 7); g.fill();
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(ix - 8, iy - 11, 8, 9, -0.4, 0, 7); g.fill(); g.beginPath(); g.arc(ix + 7, iy + 9, 3.6, 0, 7); g.fill();
        if (lid) { g.fillStyle = "#00000000"; g.globalCompositeOperation = "destination-out"; const ly = cy - ry + 2 * ry * Math.abs(lid); g.beginPath(); g.moveTo(cx - rx - 2, cy - ry - 4);
          g.lineTo(cx + rx + 2, cy - ry - 4); g.lineTo(cx + rx + 2, lid < 0 ? ly + dir * 10 : ly); g.lineTo(cx - rx - 2, lid < 0 ? ly - dir * 10 : ly); g.closePath(); g.fill(); g.globalCompositeOperation = "source-over"; }
        g.restore(); g.strokeStyle = "rgba(60,40,50,0.55)"; g.lineWidth = 1.6; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke(); }
      else { g.lineWidth = 6.5; g.beginPath(); g.arc(cx, 112, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } };
    eye(78, 1); eye(178, -1);
    const B: Record<Expr3, number[][]> = { happy: [[56, 80, 104, 74, 12], [200, 80, 152, 74, 12]], grin: [[54, 78, 104, 78, 13], [202, 68, 152, 80, 13]], smug: [[56, 84, 104, 84, 12], [200, 66, 152, 76, 12]],
      angry: [[106, 96, 52, 72, 15], [150, 96, 204, 72, 15]], shocked: [[104, 56, 54, 62, 11], [152, 56, 202, 62, 11]], worried: [[104, 70, 56, 88, 12], [152, 70, 200, 88, 12]],
      sad: [[104, 74, 56, 92, 12], [152, 74, 200, 92, 12]], tired: [[104, 98, 58, 100, 10], [152, 98, 198, 100, 10]], none: [] };
    B[e].forEach(([a, b, c, d, th]) => brow(a, b, c, d, th));
    const mouth = (pts: () => void, fillTeeth: boolean, tongue: boolean) => { g.fillStyle = "#3A1418"; g.beginPath(); pts(); g.fill(); g.save(); g.clip();
      if (fillTeeth) { g.fillStyle = "#FFFFFF"; g.fillRect(60, 150, 140, 22); } if (tongue) { g.fillStyle = "#E8676F"; g.beginPath(); g.ellipse(128, 222, 30, 14, 0, 0, 7); g.fill(); } g.restore();
      g.lineWidth = 5; g.strokeStyle = ink; g.beginPath(); pts(); g.stroke(); };
    if (e === "happy") mouth(() => { g.moveTo(96, 174); g.quadraticCurveTo(128, 180, 160, 174); g.quadraticCurveTo(128, 224, 96, 174); }, true, true);
    if (e === "grin") mouth(() => { g.moveTo(84, 172); g.quadraticCurveTo(128, 182, 172, 164); g.quadraticCurveTo(132, 222, 84, 172); }, true, true);
    if (e === "smug") { g.lineWidth = 6; g.beginPath(); g.moveTo(102, 186); g.quadraticCurveTo(136, 194, 162, 172); g.stroke(); }
    if (e === "angry") mouth(() => { g.moveTo(92, 186); g.lineTo(164, 186); g.lineTo(158, 204); g.lineTo(98, 204); g.closePath(); }, false, false);
    if (e === "angry") { g.save(); g.beginPath(); g.moveTo(92, 186); g.lineTo(164, 186); g.lineTo(158, 204); g.lineTo(98, 204); g.closePath(); g.clip(); g.fillStyle = "#FFFFFF"; g.fillRect(90, 186, 76, 18);
      g.strokeStyle = ink; g.lineWidth = 2.5; for (let x = 104; x < 160; x += 12) { g.beginPath(); g.moveTo(x, 186); g.lineTo(x, 204); g.stroke(); } g.beginPath(); g.moveTo(92, 195); g.lineTo(164, 195); g.stroke(); g.restore(); }
    if (e === "shocked") mouth(() => { g.ellipse(128, 196, 17, 24, 0, 0, 7); }, false, true);
    if (e === "worried") { g.lineWidth = 6; g.beginPath(); g.moveTo(100, 192); g.bezierCurveTo(112, 180, 122, 200, 134, 188); g.bezierCurveTo(144, 178, 152, 196, 158, 190); g.stroke(); }
    if (e === "sad") { g.lineWidth = 6; g.beginPath(); g.arc(128, 214, 26, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
    if (e === "tired") { g.lineWidth = 6; g.beginPath(); g.moveTo(108, 194); g.lineTo(148, 194); g.stroke(); }
    if (sweat) { g.fillStyle = "#9FDBFF"; g.strokeStyle = "#2A6FB0"; g.lineWidth = 3; g.beginPath(); g.moveTo(222, 46); g.bezierCurveTo(214, 64, 208, 74, 214, 84); g.arc(222, 82, 9, Math.PI, 0, true);
      g.bezierCurveTo(236, 74, 230, 64, 222, 46); g.fill(); g.stroke(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.ellipse(218, 76, 2.5, 5, 0.3, 0, 7); g.fill(); }
  });
  return (F3[key] = new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, map }));
};
export const face3 = (r: Rig2, e: Expr3, f: number, sweat = false) => { const sd = (r.root.id * 37) % 100; const blink = (f + sd * 7) % 96 < 3 && e !== "tired" && e !== "shocked"; r.face.material = faceMat3(r.look.iris, e, blink, sweat); };

// ---------------------------------------------------------------- hanging name sign (on a short stick above the head)
export type Sign = { g: THREE.Group; board: THREE.Group };
export const makeSign = (name: string, role: string, acc = "#FFD23A") => {
  const g = new THREE.Group(), board = new THREE.Group(); g.add(board);
  const W = 1024, H = 360; const t = tex(W, H, (x) => { const r = 60; const rr = (a: number, b: number, w: number, h: number, q: number) => { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + w, b, a + w, b + h, q); x.arcTo(a + w, b + h, a, b + h, q); x.arcTo(a, b + h, a, b, q); x.arcTo(a, b, a + w, b, q); x.closePath(); };
    x.fillStyle = "#15131C"; rr(6, 6, W - 12, H - 12, r); x.fill(); x.fillStyle = acc; rr(22, 22, W - 44, H - 44, r - 14); x.fill(); x.fillStyle = "#FFFFFF"; rr(40, 40, W - 80, H - 80, r - 24); x.fill();
    x.fillStyle = "#15131C"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `400 ${name.length > 9 ? 120 : 150}px ${CAPF}`; x.fillText(name.toUpperCase(), W / 2, role ? 150 : H / 2 + 6);
    if (role) { x.fillStyle = shade(acc, -0.25); x.font = `400 72px ${CAPF}`; x.fillText(role.toUpperCase(), W / 2, 262); } });
  t.anisotropy = 8; const bw = 1.25, bh = (bw * H) / W, base = 0.42; // board sits on top of a short post (post fully behind the board)
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissive: new THREE.Color("#FFFFFF"), emissiveMap: t, emissiveIntensity: 0.1, transparent: true }));
  pl.position.set(0, base + bh / 2, 0.001); board.add(pl);
  const back = new THREE.Mesh(rb(bw * 0.985, bh * 0.985, 0.07, 0.03), M("#15131C", 0.6)); back.position.set(0, base + bh / 2, -0.04); board.add(back);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, base + bh * 0.5, 8), M("#8A5A34", 0.7)); stick.position.set(0, (base + bh * 0.5) / 2, -0.12); board.add(stick);
  return { g, board } as Sign;
};
// place sign over the rig's head, face the camera (yaw only), pop in at frame a, pendulum swing
export const poseSign = (s: Sign, r: Rig2, cam: THREE.Vector3, f: number, a: number, b = 1e9) => {
  const t = f - a; s.g.visible = t >= 0 && f < b; if (!s.g.visible) return; const top = r.neck.localToWorld(V3(0, 0.72, 0)); s.g.position.copy(top);
  s.g.rotation.set(0, Math.atan2(cam.x - top.x, cam.z - top.z), 0); const pop = t < 6 ? lerp(0.2, 1.1, t / 6) : t < 10 ? lerp(1.1, 1, (t - 6) / 4) : 1; const ko = 1 - sm(b - 5, b, f);
  s.g.scale.setScalar(pop * ko); s.board.rotation.z = 0.12 * Math.exp(-t / 18) * Math.sin(t * 0.35) + 0.025 * Math.sin(f * 0.08); };

// ---------------------------------------------------------------- floating particles (fireflies / dust / sparks)
export const makeMotes = (n: number, col = "#FFE6A8", size = 0.12) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: softT(), color: new THREE.Color(col).multiplyScalar(2.2), size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  pts.frustumCulled = false; (pts as any).n = n; return pts; };
export const poseMotes = (pts: THREE.Points, c: THREE.Vector3, ext: [number, number, number], f: number, seed = "m", rise = 0.004) => { const n = (pts as any).n as number, a = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const r = (k: string) => random(seed + k + i); const ph = r("p") * 6.28, sp = 0.4 + r("s");
    const y = (((r("y") + f * rise * sp) % 1) + 1) % 1; a.setXYZ(i, c.x + (r("x") - 0.5) * ext[0] + 0.35 * Math.sin(f * 0.03 * sp + ph), c.y + y * ext[1], c.z + (r("z") - 0.5) * ext[2] + 0.35 * Math.cos(f * 0.025 * sp + ph)); }
  a.needsUpdate = true; pts.visible = true; };

// ---------------------------------------------------------------- cars (toy style, glowing head/tail lights)
export type Car = { g: THREE.Group; wheels: THREE.Mesh[]; beam: THREE.Mesh };
const wheelG = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 16);
export const makeCar = (col: string): Car => { const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const paint = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.15 }), glass = new THREE.MeshStandardMaterial({ color: "#1C2440", roughness: 0.1, metalness: 0.3, emissive: new THREE.Color("#30406A"), emissiveIntensity: 0.25 });
  part(body, rb(2.0, 0.7, 4.2, 0.18), paint, 0, 0.72, 0); part(body, rb(1.76, 0.62, 2.2, 0.2), paint, 0, 1.36, -0.25); part(body, rb(1.8, 0.48, 2.0, 0.12), glass, 0, 1.38, -0.25);
  part(body, rb(2.06, 0.2, 0.2, 0.06), M("#D8DCE4", 0.3), 0, 0.5, 2.1); part(body, rb(2.06, 0.2, 0.2, 0.06), M("#D8DCE4", 0.3), 0, 0.5, -2.1);
  const hl = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.9, 2.4), toneMapped: false }), tl = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.25, 0.2), toneMapped: false });
  [-0.68, 0.68].forEach((x) => { part(body, rb(0.4, 0.2, 0.06, 0.04), hl, x, 0.82, 2.11); part(body, rb(0.36, 0.16, 0.06, 0.04), tl, x, 0.84, -2.11); });
  const wheels: THREE.Mesh[] = []; [[-0.95, 1.35], [0.95, 1.35], [-0.95, -1.35], [0.95, -1.35]].forEach(([x, z]) => { const w = new THREE.Mesh(wheelG, M("#1A1A1F", 0.8)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); w.castShadow = true; g.add(w); wheels.push(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 10), M("#C9CED8", 0.3)); hub.rotation.z = Math.PI / 2; hub.position.set(x, 0.42, z); g.add(hub); });
  body.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 20, 1, true), new THREE.MeshBasicMaterial({ map: once("cbeam", () => tex(16, 128, (x) => { const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(1, "rgba(255,240,200,1)"); x.fillStyle = gr; x.fillRect(0, 0, 16, 128); })),
    transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(0, 0.8, 2.1 + 4.5); g.add(beam);
  return { g, wheels, beam }; };
export const poseCar = (c: Car, x: number, z: number, ry: number, dist: number, f: number) => { c.g.visible = true; c.g.position.set(x, 0.04 * Math.abs(Math.sin(f * 0.9)), z); c.g.rotation.y = ry; c.wheels.forEach((w) => (w.rotation.x = dist / 0.42)); };

// ---------------------------------------------------------------- autumn tree (orange / red / yellow crowns)
const AUT = ["#E8742A", "#D9442E", "#F2B134", "#C9562B", "#F08A24"];
export const tree3 = (p: THREE.Object3D, x: number, z: number, seed: string, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 3.2, 7), M("#6B4430", 0.9)); tr.position.y = 1.6; tr.castShadow = true; g.add(tr);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28 + random(seed + k), r = k ? 1.1 : 0; const c = new THREE.Mesh(k % 2 ? ICO : ICO1, new THREE.MeshStandardMaterial({ color: AUT[Math.floor(random(seed + "c" + k) * AUT.length)], roughness: 0.85, flatShading: true }));
    c.scale.setScalar(1.3 + random(seed + "s" + k) * 0.6); c.position.set(Math.cos(a) * r, 3.7 + random(seed + "y" + k) * 1.0 + (k ? 0 : 0.6), Math.sin(a) * r); c.castShadow = true; g.add(c); }
  return g; };

// ---------------------------------------------------------------- captions v3: smaller, calmer (one word, yellow keyword / white)
export const Cap3: React.FC<{ txt: string; t: number; col?: string; top?: number }> = ({ txt, t, col = "#FFFFFF", top = 1480 }) => {
  const sc = t < 3 ? lerp(0.85, 1.04, t / 3) : t < 6 ? lerp(1.04, 1, (t - 3) / 3) : 1;
  return (<div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", transform: `scale(${sc})` }}>
    <span style={{ fontFamily: CAPF, fontSize: txt.length > 9 ? 70 : 82, color: col, WebkitTextStroke: "10px #000000", paintOrder: "stroke fill", textShadow: "0 4px 0 rgba(0,0,0,0.45)", letterSpacing: 1.5 }}>{txt.toUpperCase()}</span></div>);
};

// ---------------------------------------------------------------- automatic staging check (runs only with inputProps {qa:true}; logs "DBG QA {...}")
// items: things to check. main = must be fully in frame + not occluded. obst = solid objects nobody may stand in. groundY = terrain height for sink check.
export type QAItem = { name: string; obj: THREE.Object3D; head?: THREE.Object3D; feet?: THREE.Object3D[]; main?: boolean };
const shown = (o: THREE.Object3D | null): boolean => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
const solid = (h: THREE.Intersection) => { const o = h.object as any; if (o.isPoints || o.isSprite || o.isLine || !shown(o)) return false; const m = o.material as THREE.Material & { opacity?: number };
  if (!m || Array.isArray(m)) return true; if (m.blending === THREE.AdditiveBlending) return false; if (m.transparent && (m.opacity ?? 1) < 0.5) return false; if ((m as any).side === THREE.BackSide) return false; return true; };
const inside = (o: THREE.Object3D, root: THREE.Object3D) => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q === root) return true; return false; };
export const qaProbe = (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Object3D, items: QAItem[], obst: THREE.Object3D[] = [], groundY?: (x: number, z: number) => number) => {
  if (!(getInputProps() as any).qa) return; cam.updateMatrixWorld(); scene.updateMatrixWorld(true);
  const out: any = { f, it: [] as any[] }; const ray = new THREE.Raycaster(); ray.camera = cam; const fw = new THREE.Vector3(); cam.getWorldDirection(fw);
  ray.set(cam.position, fw); ray.far = 0.7; const bh = ray.intersectObject(scene, true).filter(solid)[0]; if (bh) out.blocked = bh.object.name || bh.object.type;
  const ob = obst.filter(shown).map((o) => new THREE.Box3().setFromObject(o).expandByScalar(-0.15));
  for (const it of items) { if (!shown(it.obj)) continue; const r: any = { n: it.name };
    const b = new THREE.Box3().setFromObject(it.obj); const c = [b.min, b.max]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = false;
    for (let k = 0; k < 8; k++) { const v = V3(c[k & 1].x, c[(k >> 1) & 1].y, c[(k >> 2) & 1].z).project(cam); if (v.z > 1) behind = true; x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    r.box = [x0, y0, x1, y1].map((v) => +v.toFixed(3)); if (behind) r.behind = 1;
    if (it.head) { const hp = it.head.localToWorld(V3(0, 0.34, 0)), hv = hp.clone().project(cam); r.h = [+hv.x.toFixed(3), +hv.y.toFixed(3)];
      const d = hp.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L - 0.45; const oc = ray.intersectObject(scene, true).filter((h) => solid(h) && !inside(h.object, it.obj))[0];
      if (oc) r.occ = (oc.object.name || oc.object.type) + "@" + oc.distance.toFixed(1); }
    if (it.main) r.main = 1;
    const ib = b.clone().expandByScalar(-0.1); ob.forEach((o, q) => { if (o.intersectsBox(ib)) r.hit = (r.hit ?? "") + "obst" + q + " "; });
    if (groundY && it.feet) { const fy = Math.min(...it.feet.map((ft) => ft.getWorldPosition(V3(0, 0, 0)).y)), p = it.obj.getWorldPosition(V3(0, 0, 0)); const g = groundY(p.x, p.z); if (fy < g - 0.12) r.sink = +(g - fy).toFixed(2); if (fy > g + 0.25 && !(it as any).air) r.float = +(fy - g).toFixed(2); }
    out.it.push(r); }
  console.log("DBG QA " + JSON.stringify(out));
};
