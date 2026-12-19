import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V3, tex, useFredoka, GF } from "./Town";
import { once, grassM, softT, SKY, skyDome, blob, NIGHT, SUNSET, PostFX, C, POST0 } from "./Look2";
import type { Mood, Post, Cam } from "./Look2";
import { makeRig2, pose2, runP, buildNight, poseWalker } from "./House";
import type { Look2, P2, Walker, WP } from "./House";

// "The moon is on a rope" — comparison stills (hero Finn, Mr. Grimble, rolling moon). Rig v2 + Look v2.

export const FINN: Look2 = { skin: "#F2C6A0", hair: "#C8642B", shirt: "#3D7DD8", pants: "#33415C", shoe: "#FFD23F", iris: "#3E7A46", style: "short", pat: "stripe" };
export const GRIMBLE: Look2 = { skin: "#E7B38C", hair: "#DADADA", shirt: "#8A5A34", pants: "#4A4A50", shoe: "#3B2A1E", iris: "#4A5A7A", style: "short", beard: true, pat: "plaid" };

// glowing moon ball: crater texture, overbright, own light + halo
export const makeMoonBall = (r = 2.4) => {
  const g = new THREE.Group();
  const map = once("moonBall", () => tex(512, 256, (c) => { c.fillStyle = "#F4F1E4"; c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) { const x = (i * 97.3) % 512, y = (i * 53.7) % 256, rr = 6 + ((i * 31) % 22); c.fillStyle = `rgba(150,150,170,${0.18 + ((i * 7) % 10) / 40})`; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2; c.beginPath(); c.arc(x - 1, y - 1, rr, Math.PI, Math.PI * 1.6); c.stroke(); } }));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ map, color: "#FFFFFF", emissive: new THREE.Color("#FFF6D8"), emissiveMap: map, emissiveIntensity: 0.95, roughness: 1 }));
  g.add(ball);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT(), color: new THREE.Color(1.0, 0.95, 0.8), transparent: true, depthWrite: false, opacity: 0.32, toneMapped: false }));
  halo.scale.setScalar(r * 4.2); g.add(halo);
  const light = new THREE.PointLight("#FFF1C8", 25, 40, 1.4); light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.002; g.add(light);
  return { g, ball, halo, light, r };
};
const rope = (pts: THREE.Vector3[], rad = 0.07) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, rad, 8, false);
const ropeM = new THREE.MeshStandardMaterial({ color: "#C9A36A", roughness: 0.9 });

const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; (scene as any).environmentIntensity = 0.3; }, [gl, scene]);
  GF.f = f;
  const B = React.useMemo(() => {
    const W = buildNight(); W.R.add(skyDome());
    const finn = makeRig2(FINN), grim = makeRig2(GRIMBLE); W.R.add(finn.root); W.R.add(grim.root);
    const fb = blob(W.R, 0, 0, 1.6, 1.3, 0.8), gb = blob(W.R, 0, 0, 1.6, 1.3, 0.8);
    // hill with the oak (behind the street, -z side)
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), grassM()); hill.scale.set(34, 9, 26); hill.position.set(-30, -2.5, -46); hill.receiveShadow = true; W.R.add(hill);
    const oakG = new THREE.Group(); oakG.position.set(-30, 6.4, -42); W.R.add(oakG); { const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 5, 9), new THREE.MeshStandardMaterial({ color: "#6B4A2E", roughness: 1 })); trunk.position.y = 2.5; trunk.castShadow = true; oakG.add(trunk);
      [[0, 6.2, 0, 3.4], [-2.6, 5.4, 0.6, 2.4], [2.5, 5.6, -0.4, 2.5], [0.4, 7.6, -0.6, 2.4], [-1.2, 6.6, -2, 2.2], [1.4, 6.4, 2, 2.2]].forEach(([x, y, z, r], q) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: ["#2F7D3A", "#3A8F45", "#2A6E35"][q % 3], roughness: 0.95, flatShading: true })); m.position.set(x, y, z); m.castShadow = true; oakG.add(m); }); }
    const moon = makeMoonBall(); W.R.add(moon.g);
    const ropeMesh = new THREE.Mesh(rope([V3(0, 0, 0), V3(1, 1, 0)]), ropeM); ropeMesh.castShadow = true; W.R.add(ropeMesh);
    const moonL = new THREE.DirectionalLight("#9DB0FF", 1); moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); const sc = moonL.shadow.camera as THREE.OrthographicCamera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 240;
    moonL.shadow.bias = -0.0005; moonL.shadow.normalBias = 0.04; const hemi = new THREE.HemisphereLight("#7C8CFF", "#3A2E6A", 0.75); const rim = new THREE.DirectionalLight("#B48CFF", 1.0);
    return { W, finn, grim, fb, gb, hill, oakG, moon, ropeMesh, moonL, hemi, rim }; }, []);
  const { W, finn, grim, fb, gb, moon, ropeMesh, moonL, hemi, rim } = B;
  let mood: Mood = NIGHT; let post: Post = { ...POST0, bloom: 0.6, thr: 1.3, sat: 1.15, con: 1.12, tint: [0.96, 0.97, 1.06], lift: [0, 0, 0.025] };
  let cam: Cam = C([0, 3, 10], [0, 2, 0], 50);
  W.walkers.forEach((H) => { H.g.visible = false; H.blob.visible = false; }); W.leoH.g.visible = false; W.leoH.blob.visible = false;
  finn.root.visible = false; grim.root.visible = false; fb.visible = false; gb.visible = false; W.moon.visible = false;
  const showW = (H: Walker, p: WP) => { H.blob.visible = true; poseWalker(H, p); };
  const showF = (p: P2) => { pose2(finn, p); fb.visible = true; fb.position.set(p.x, (p.y ?? 0) + 0.05, p.z); };
  const showG = (p: P2) => { pose2(grim, p); gb.visible = true; gb.position.set(p.x, (p.y ?? 0) + 0.05, p.z); };
  // sleeping town: houses stand still (legs retracted), windows lit
  const town = () => W.walkers.forEach((H, i) => { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); showW(H, { x: -40 + k * 13, z: side * 11, ry: side > 0 ? Math.PI : 0, legs: 0, lit: i % 3 ? 2.4 : 0.3, blink: 0 }); });
  const hand = (r: typeof finn, s = 1) => r.hand[s].getWorldPosition(new THREE.Vector3());
  if (f === 0) { // hero: Finn on the hill, rope up to the moon in the sky
    town(); const fx = -27.5, fz = -36.4, fy = 6.15;
    showF({ x: fx, z: fz, y: fy, ry: -0.35, ground: false, lean: -0.15, aR: [-2.5, 0.25, -0.5], aL: [-2.2, -0.2, -0.7], lL: [-0.35, 0.2], lR: [0.3, 0.15], expr: "grin", nod: -0.2 });
    moon.g.position.set(-19, 27, -66); moon.g.scale.setScalar(2.0); moon.light.intensity = 0;
    const h = hand(finn, 1); ropeMesh.geometry.dispose(); ropeMesh.geometry = rope([h, h.clone().add(V3(1.5, 6, -6)), V3(-20, 19, -58), V3(-19, 27 - 4.8, -66)]);
    cam = C([fx - 1.5, fy + 0.5, fz + 9.5], [fx + 1.2, fy + 5.2, fz - 4], 48); post = { ...post, focus: 9.5, ap: 0.0018, maxb: 0.006 }; }
  if (f === 1) { // the moon rolls down the street, Finn chasing with the rope
    town(); const mx = 4, mz = 0.4; moon.g.position.set(mx, moon.r, mz); moon.g.scale.setScalar(1); moon.ball.rotation.z = -2.1; moon.light.intensity = 25;
    showF({ x: mx - 7.5, z: -0.6, ry: Math.PI / 2 - 0.15, ...runP(0.5, 1), aR: [-1.4, 0.2, -0.3], expr: "shocked" });
    const h = hand(finn, 1); ropeMesh.geometry.dispose(); ropeMesh.geometry = rope([h, V3(mx - 4.5, 0.5, -0.4), V3(mx - 2.2, 0.15, 0), V3(mx - moon.r * 0.95, moon.r * 0.6, mz)]);
    cam = C([mx - 15, 1.7, 2.2], [mx - 2.5, 1.8, -0.3], 46); post = { ...post, focus: 9.5, ap: 0.0016, maxb: 0.006, bloom: 0.75 }; }
  if (f === 2) { // sunset: Mr. Grimble pulls the moon up next to the oak
    mood = SUNSET; post = { ...POST0, bloom: 0.45, thr: 1.2 }; town(); const gx = -28.5, gz = -38.6, gy = 6.0;
    showG({ x: gx, z: gz, y: gy, ry: 0.5, ground: false, lean: -0.35, aR: [-2.0, 0.15, -0.6], aL: [-1.7, -0.15, -0.9], lL: [-0.5, 0.25], lR: [0.45, 0.2], expr: "tired" });
    moon.g.position.set(-25, 16, -55); moon.g.scale.setScalar(1.3); moon.light.intensity = 0;
    const h = hand(grim, 1); ropeMesh.geometry.dispose(); ropeMesh.geometry = rope([h, V3(-27, 10, -47), V3(-25, 16 - 3.1, -55)]);
    cam = C([gx + 3.2, gy + 1.0, gz + 11.5], [gx + 0.6, gy + 4.2, gz - 4], 48); post = { ...post, focus: 12, ap: 0.0009, maxb: 0.004 }; }
  SKY.top.value.set(mood.top); SKY.hor.value.set(mood.hor); SKY.bot.value.set(mood.bot);
  const sd = V3(...mood.sunDir).normalize();
  moonL.color.set(mood.sunC); moonL.intensity = mood.sun; moonL.position.copy(cam.l).add(sd.clone().multiplyScalar(60)); moonL.target.position.copy(cam.l); moonL.target.updateMatrixWorld();
  hemi.color.set(mood.hemiS); hemi.groundColor.set(mood.hemiG); hemi.intensity = mood.hemi;
  { const back = cam.l.clone().sub(cam.p).setY(0).normalize(); rim.position.copy(cam.l).add(back.multiplyScalar(14)).add(V3(0, 8, 0)); rim.target.position.copy(cam.l); rim.target.updateMatrixWorld(); }
  { const near = W.posts.map((p) => ({ p, d: p.distanceTo(cam.l) })).sort((a, b) => a.d - b.d).slice(0, 4); W.pl.forEach((l, q) => { l.position.copy(near[q].p); l.intensity = 4 * mood.lamp; }); }
  W.lampMs.forEach((m) => (m.emissiveIntensity = 2.2 * mood.lamp));
  (W.stars.material as THREE.PointsMaterial).opacity = 0.9 * mood.stars;
  gl.toneMappingExposure = mood.exp; scene.fog = new THREE.Fog(new THREE.Color(mood.fog), 50, 320);
  const cm = camera as THREE.PerspectiveCamera; cm.position.copy(cam.p); cm.lookAt(cam.l); cm.fov = cam.fov; cm.near = 0.1; cm.far = 900; cm.updateProjectionMatrix();
  return (<>
    <primitive object={hemi} /><primitive object={moonL} /><primitive object={moonL.target} /><primitive object={rim} /><primitive object={rim.target} />
    <primitive object={W.R} /><PostFX p={post} f={f} />
  </>);
};
export const MoonTest: React.FC<{ still?: number }> = ({ still }) => {
  const ok = useFredoka(); const fr = useCurrentFrame(), f = still ?? fr;
  return (<AbsoluteFill style={{ background: "#000" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 50, near: 0.1, far: 900 }} gl={{ antialias: false }}><Scene f={f} /></ThreeCanvas> : null}
  </AbsoluteFill>);
};
