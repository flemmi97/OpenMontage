import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CAPF, sm, lerp, V3, useFredoka, GF } from "./Town";
import { SKY, skyDome, blob, NIGHT, PostFX, C, lc, ez, POST0 } from "./Look2";
import type { Post } from "./Look2";
import { makeRig2, pose2, poseWalker, buildNight } from "./House";
import type { Rig2 } from "./House";
import { FINN, GRIMBLE } from "./MoonTest";
import { qaProbe, live, whip, applyCam, PostFX3, G3, face3, makeSign, poseSign, makeMotes, poseMotes, makeCar, poseCar, tree3, Cap3 } from "./Look3";
import type { Expr3 } from "./Look3";

// v2 ↔ v3 comparison: same three shots (drone establishing, two-shot, close-up), toggled by `v3`.
export const V3_T = 180;
const CUTS = [60, 120];
const NPOST: Post = { ...POST0, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
const HX = [-42, -28, -14, 0, 14, 28, 42];

const Scene: React.FC<{ f: number; v3: boolean }> = ({ f, v3 }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => { const X = buildNight(); X.R.add(skyDome());
    const finn = makeRig2(FINN), grim = makeRig2(GRIMBLE); [finn, grim].forEach((r) => { X.R.add(r.root); (r as any).sb = blob(X.R, 0, 0, 1.6, 1.3, 0.8); });
    const sign = makeSign("Finn", "new moon puller", "#FFD23A"), signG = makeSign("Mr. Grimble", "retired puller", "#7FC8FF"); X.R.add(sign.g); X.R.add(signG.g);
    const motes = makeMotes(160, "#FFE2A0", 0.14), dustM = makeMotes(90, "#B9C8FF", 0.08); X.R.add(motes); X.R.add(dustM);
    const cars = ["#E63946", "#FFD166", "#4CC9F0", "#F4F1EA"].map((c) => { const k = makeCar(c); X.R.add(k.g); return k; });
    const aut = new THREE.Group(); X.R.add(aut); for (let x = -60; x <= 60; x += 9) [-1, 1].forEach((sd) => tree3(aut, x + (sd > 0 ? 4 : 0), sd * 16.5, "a" + x + sd, 0.85 + 0.15 * Math.sin(x)));
    const moonL = new THREE.DirectionalLight("#9DB0FF", 1); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); const sc = moonL.shadow.camera as THREE.OrthographicCamera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 240;
    moonL.shadow.bias = -0.0005; moonL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#7C8CFF", "#3A2E6A", 0.75); const rim = new THREE.DirectionalLight("#B48CFF", 1.0);
    const key = new THREE.PointLight("#FFC27A", 0, 14, 1.5);
    return { X, finn, grim, sign, signG, motes, dustM, cars, aut, moonL, hemi, rim, key }; }, []);
  const { X, finn, grim, sign, signG, motes, dustM, cars, aut, moonL, hemi, rim, key } = B;
  // static world
  X.leoH.g.visible = false; X.leoH.blob.visible = false;
  X.walkers.forEach((H, i) => { const vis = i < 14; H.g.visible = vis; H.blob.visible = vis; if (!vis) return; const sd = i < 7 ? -1 : 1, x = HX[i % 7] + (sd > 0 ? 7 : 0);
    poseWalker(H, { x, z: sd * 11, ry: sd < 0 ? 0 : Math.PI, legs: 0, lit: v3 ? 2.6 : (Math.sin(i * 2.3) > -0.3 ? 2.4 : 0.25), blink: 0, A: 0 }); });
  X.moon.position.set(-70, 70, -220); X.moon.scale.setScalar(16); X.moon.lookAt(V3(0, 0, 0));
  aut.visible = v3; cars.forEach((c) => (c.g.visible = false)); motes.visible = false; dustM.visible = false; sign.g.visible = false; signG.g.visible = false;
  // shots
  const shot = f < CUTS[0] ? 0 : f < CUTS[1] ? 1 : 2, s0 = [0, ...CUTS][shot], s1 = [...CUTS, V3_T][shot], st = f - s0, su = st / (s1 - s0);
  const fp = { x: -0.9, z: -6.6 }, gp = { x: 1.1, z: -6.9 };
  let ef: Expr3 = "happy", eg: Expr3 = "smug", sweat = false;
  let cam = C([0, 0, 0], [0, 0, 1], 40), push = 0.12, foc = V3(0, 2, -6.6);
  if (shot === 0) { cam = C([-26, 15, 15], [2, 1.5, -6], 40); push = 0.25; foc = V3(0, 1, -5); }
  if (shot === 1) { cam = C([4.8, 1.25, -0.2], [0.1, 2.25, -6.7], 38); push = 0.16; ef = "grin"; eg = "worried"; }
  if (shot === 2) { cam = C([-0.2, 1.35, -3.3], [-0.85, 2.55, -6.6], 40); push = 0.2; ef = "shocked"; sweat = true; foc = V3(-0.9, 2.6, -6.6); }
  const c3 = v3 ? live(cam, st, su, shot * 3.1 + 1, push, 1) : { ...cam, roll: 0 };
  const w = v3 ? whip(f, CUTS) : { yaw: 0, blur: [0, 0] as [number, number] };
  // characters
  pose2(finn, { x: fp.x, z: fp.z, ry: 0.35, turn: shot === 2 ? -0.1 : 0.15, expr: "happy", aR: shot === 1 ? [-2.5 + 0.3 * Math.sin(f * 0.3), 0.4, -0.5] : undefined, hairV: 0.3 * Math.sin(f * 0.2) });
  pose2(grim, { x: gp.x, z: gp.z, ry: -0.45, turn: -0.2, expr: "grumpy", lean: -0.05 });
  if (v3) { face3(finn, ef, f, sweat); face3(grim, eg, f); }
  [finn, grim].forEach((r) => { const b = (r as any).sb as THREE.Mesh; b.position.set(r.root.position.x, 0.05, r.root.position.z); });
  if (v3) {
    poseSign(sign, finn, c3.p, f, shot === 1 ? CUTS[0] + 8 : 1e9); if (shot === 1) poseSign(signG, grim, c3.p, f, CUTS[0] + 14);
    poseMotes(motes, V3(0, 0.2, -6), [18, 6, 12], f, "fm", 0.003); poseMotes(dustM, V3(-8, 0, -2), [50, 14, 30], f, "dm", 0.002);
    // cars: two lanes, looping along x
    if (shot === 0) cars.forEach((c, i) => { const dir = i % 2 ? -1 : 1, sp = 0.32 + 0.05 * i; const x = [-16, 10, -4, 20][i] + dir * sp * (f - 30); poseCar(c, x, dir > 0 ? 1.55 : -1.55, dir > 0 ? Math.PI / 2 : -Math.PI / 2, f * sp, f); });
  }
  // light / mood (night)
  const mood = NIGHT; SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  (X.ground.material as THREE.MeshStandardMaterial).color.set("#8E96CC"); X.lampMs.forEach((m) => (m.emissiveIntensity = 2.2));
  const sd = V3(...mood.sunDir).normalize(); moonL.color.set(mood.sunC); moonL.intensity = mood.sun; moonL.position.copy(c3.l).add(sd.multiplyScalar(60)); moonL.target.position.copy(c3.l); moonL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = c3.l.clone().sub(c3.p).setY(0).normalize(); rim.position.copy(c3.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(c3.l); rim.target.updateMatrixWorld();
    rim.color.set(v3 ? "#FFB070" : "#B48CFF"); rim.intensity = v3 ? 2.6 : 1.0; }
  key.position.set(-2.5, 3.2, -3.2); key.intensity = v3 ? 4 : 0;
  { const near = X.posts.map((p) => ({ p, d: p.distanceTo(c3.l) })).sort((a, b) => a.d - b.d).slice(0, 4); X.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = near[q].d < 40 ? 4 : 0; }); }
  (X.stars.material as THREE.PointsMaterial).opacity = 0.9; gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), 50, 320);
  applyCam(camera as THREE.PerspectiveCamera, c3, w.yaw);
  qaProbe(f, camera as THREE.PerspectiveCamera, X.R, [{ name: "finn", obj: finn.root, head: finn.neck, feet: finn.foot, main: shot > 0 }, { name: "grim", obj: grim.root, head: grim.neck, feet: grim.foot, main: shot === 1 },
    { name: "signF", obj: sign.g, main: true }, { name: "signG", obj: signG.g, main: true }], [...X.walkers.map((H) => H.g), ...cars.map((c) => c.g)], () => 0);
  const fd = c3.p.distanceTo(foc);
  const post = v3 ? { ...G3.night, focus: fd, maxb: shot === 0 ? 0.004 : 0.011, blur: w.blur } : { ...NPOST, focus: fd, ap: 0.0015 };
  return (<>
    <primitive object={hemi} /><primitive object={moonL} /><primitive object={moonL.target} /><primitive object={rim} /><primitive object={rim.target} /><primitive object={key} />
    <primitive object={X.R} />{v3 ? <PostFX3 p={post} f={f} /> : <PostFX p={post} f={f} />}
  </>);
};

const WORDS: [string, number, string][] = [["IN", 6, "#FFFFFF"], ["THIS", 14, "#FFFFFF"], ["TOWN", 22, "#FFD23A"], ["THE", 34, "#FFFFFF"], ["MOON", 42, "#FFD23A"], ["HANGS", 64, "#FFFFFF"], ["ON", 76, "#FFFFFF"], ["A", 84, "#FFFFFF"], ["ROPE", 92, "#FFD23A"], ["AND", 124, "#FFFFFF"], ["I", 134, "#FFFFFF"], ["TIED", 142, "#FFFFFF"], ["THE", 152, "#FFFFFF"], ["KNOT", 160, "#FF4D4D"]];
export const V3Test: React.FC<{ v3?: boolean; still?: number }> = ({ v3 = true, still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  let wi = -1; WORDS.forEach((x, q) => { if (f >= x[1]) wi = q; }); const W = wi >= 0 ? WORDS[wi] : null;
  const chip = !v3 && f >= 64 && f < 180;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} v3={v3} /></ThreeCanvas> : null}
    {chip ? <div style={{ position: "absolute", top: 62, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: CAPF, fontSize: 46, color: "#FFFFFF", background: "rgba(14,16,28,0.86)", border: "4px solid rgba(255,255,255,0.9)", padding: "8px 28px", borderRadius: 40 }}>FINN</span></div> : null}
    {ok && W ? (v3 ? <Cap3 txt={W[0]} t={f - W[1]} col={W[2]} /> :
      <div style={{ position: "absolute", top: 1220, left: 0, right: 0, textAlign: "center" }}><span style={{ fontFamily: CAPF, fontSize: 122, color: W[2], WebkitTextStroke: "14px #000000", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.5)", letterSpacing: 2 }}>{W[0]}</span></div>) : null}
    <div style={{ position: "absolute", bottom: 40, left: 40, fontFamily: CAPF, fontSize: 54, color: "#FFFFFF", background: v3 ? "#2E9B4F" : "#555A66", padding: "6px 24px", borderRadius: 20 }}>{v3 ? "LOOK V3" : "LOOK V2"}</div>
  </AbsoluteFill>);
};
export const V3TestV2: React.FC = () => <V3Test v3={false} />;
