import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// test clip: low-poly 3D battle — 1297, the bridge
export const BATTLE_T = 300;
const SERIF = "'Cormorant Garamond', serif", FELL = "'IM Fell English SC', serif";
export const useSerif = () => {
  const [h] = React.useState(() => delayRender("serif"));
  React.useEffect(() => {
    let done = false; const rel = () => { if (!done) { done = true; continueRender(h); } };
    const t = setTimeout(rel, 8000);
    Promise.all([
      new FontFace("Cormorant Garamond", `url(${staticFile("corm-600.woff2")})`, { weight: "600" }).load(),
      new FontFace("Cormorant Garamond", `url(${staticFile("corm-i500.woff2")})`, { weight: "500", style: "italic" }).load(),
      new FontFace("IM Fell English SC", `url(${staticFile("fell-sc.woff2")})`).load(),
    ]).then((fs) => fs.forEach((x) => (document.fonts as any).add(x))).then(rel, rel);
    return () => clearTimeout(t);
  }, [h]);
};
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------- terrain
const RIVER = (x: number) => 4 * Math.sin(x / 23) + 2 * Math.sin(x / 9 + 1);        // river centre z
const ROAD: [number, number][] = [[-70, -125], [-38, -78], [-12, -40], [0, -16], [0, 16], [2, 30], [6, 44]];
const roadLen = (() => { let L = 0; for (let i = 1; i < ROAD.length; i++) L += Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]); return L; })();
const roadAt = (s: number): { x: number; z: number; dx: number; dz: number } => {
  let r = Math.max(0, s);
  for (let i = 1; i < ROAD.length; i++) { const [ax, az] = ROAD[i - 1], [bx, bz] = ROAD[i], l = Math.hypot(bx - ax, bz - az);
    if (r <= l || i === ROAD.length - 1) { const t = r / l; return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / l, dz: (bz - az) / l }; } r -= l; }
  return { x: 0, z: 0, dx: 0, dz: 1 };
};
const distRoad = (x: number, z: number) => { let d = 1e9; for (let i = 1; i < ROAD.length; i++) { const [ax, az] = ROAD[i - 1], [bx, bz] = ROAD[i], vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
const HILL = { x: -62, z: -95 };
const height = (x: number, z: number) => {
  const dr = Math.abs(z - RIVER(x));
  let h = 1.6 * Math.sin(x / 31) * Math.cos(z / 27) + 0.9 * Math.sin(x / 13 + z / 17) + 0.04 * z;
  h += 16 * Math.exp(-((x - HILL.x) ** 2 + (z - HILL.z) ** 2) / 900);                // tower hill
  h += 9 * Math.exp(-((x + 120) ** 2 + (z + 60) ** 2) / 2500) + 7 * Math.exp(-((x - 110) ** 2 + (z + 110) ** 2) / 3000);
  h = h * sm(7, 26, dr) - 2.2 * (1 - sm(5, 8, dr)) + 0.4 * sm(7, 26, dr);                // carve the river valley
  return h;
};
const Terrain: React.FC = () => {
  const geo = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(420, 420, 150, 150); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col: number[] = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = height(x, z); p.setY(i, y);
      const dr = Math.abs(z - RIVER(x)), dRoad = distRoad(x, z), n = random(`t${i}`) * 0.06;
      if (dr < 8.5) c.set("#D9C68E"); else if (dRoad < 3) c.set("#B89A66"); else c.setHSL(0.25 + n * 0.4, 0.5, 0.34 + n * 0.8 + Math.min(0.07, y * 0.005));
      col.push(c.r, c.g, c.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g.toNonIndexed();
  }, []);
  React.useMemo(() => geo.computeVertexNormals(), [geo]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>;
};
const River: React.FC<{ f: number }> = ({ f }) => {
  const geo = React.useMemo(() => { const g = new THREE.PlaneGeometry(420, 14, 140, 1); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + RIVER(p.getX(i))); g.computeVertexNormals(); return g; }, []);
  return <mesh geometry={geo} position={[0, -0.9 + 0.03 * Math.sin(f / 20), 0]}><meshStandardMaterial color="#2F6FAE" roughness={0.2} metalness={0.15} emissive="#143E6E" emissiveIntensity={0.3} /></mesh>;
};
const Bridge: React.FC = () => {
  const planks = Array.from({ length: 26 }, (_, i) => -15 + i * 1.2);
  return (<group>
    <mesh position={[0, 0.25, 0]} castShadow receiveShadow><boxGeometry args={[3.4, 0.4, 32]} /><meshStandardMaterial color="#7A5634" roughness={1} flatShading /></mesh>
    {planks.map((z) => <mesh key={z} position={[0, 0.47, z]}><boxGeometry args={[3.6, 0.06, 1.0]} /><meshStandardMaterial color={random(`p${z}`) > 0.5 ? "#8C6640" : "#7E5A36"} roughness={1} /></mesh>)}
    {[-12, -6, 0, 6, 12].map((z) => [-1.5, 1.5].map((x) => <mesh key={`${z}${x}`} position={[x, -1, z]} castShadow><cylinderGeometry args={[0.22, 0.26, 3.2, 6]} /><meshStandardMaterial color="#5A3E24" flatShading /></mesh>))}
    {[-1.75, 1.75].map((x) => <mesh key={x} position={[x, 1.05, 0]} castShadow><boxGeometry args={[0.12, 0.12, 32]} /><meshStandardMaterial color="#6A4A2C" /></mesh>)}
  </group>);
};
const Tower: React.FC = () => { const y = height(HILL.x, HILL.z);
  return (<group position={[HILL.x, y - 0.5, HILL.z]}>
    <mesh position={[0, 6, 0]} castShadow receiveShadow><cylinderGeometry args={[4.2, 4.8, 12, 8]} /><meshStandardMaterial color="#B9B2A4" flatShading roughness={1} /></mesh>
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 4, 12.7, Math.sin(a) * 4]} castShadow><boxGeometry args={[1.4, 1.4, 1.4]} /><meshStandardMaterial color="#A9A294" flatShading /></mesh>; })}
    <mesh position={[7, 3.5, 2]} castShadow><boxGeometry args={[7, 7, 6]} /><meshStandardMaterial color="#ADA698" flatShading /></mesh>
    <mesh position={[7, 8.2, 2]} castShadow><coneGeometry args={[5.4, 3.5, 4]} /><meshStandardMaterial color="#6E4A3A" flatShading /></mesh>
  </group>); };
const Trees: React.FC = () => {
  const [trunks, tops] = React.useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; pts.length < 170 && i < 3000; i++) { const x = (random(`tx${i}`) - 0.5) * 320, z = (random(`tz${i}`) - 0.5) * 320;
      if (Math.abs(z - RIVER(x)) < 12 || distRoad(x, z) < 8 || (z > 10 && z < 75 && x > -55 && x < 60) || Math.hypot(x - HILL.x, z - HILL.z) < 14) continue;
      if (random(`cl${Math.round(x / 30)}${Math.round(z / 30)}`) < 0.45) continue;                 // clumps
      pts.push([x, z, 0.8 + random(`ts${i}`) * 0.9]); }
    const tg = new THREE.CylinderGeometry(0.25, 0.35, 2.4, 5), cg = new THREE.IcosahedronGeometry(2.2, 0);
    const T = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: "#5A3E26", flatShading: true }), pts.length);
    const C = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: "#2F6B34", flatShading: true, roughness: 1 }), pts.length);
    const d = new THREE.Object3D(), col = new THREE.Color();
    pts.forEach(([x, z, s], i) => { const y = height(x, z);
      d.position.set(x, y + 1.2 * s, z); d.scale.set(s, s, s); d.rotation.set(0, 0, 0); d.updateMatrix(); T.setMatrixAt(i, d.matrix);
      d.position.set(x, y + 3.6 * s, z); d.scale.set(s, s * 1.15, s); d.rotation.set(random(`r${i}`), random(`q${i}`) * 3, 0); d.updateMatrix(); C.setMatrixAt(i, d.matrix);
      col.setHSL(0.3 + random(`h${i}`) * 0.06, 0.45, 0.24 + random(`l${i}`) * 0.1); C.setColorAt(i, col); });
    T.castShadow = C.castShadow = true; return [T, C];
  }, []);
  return <><primitive object={trunks} /><primitive object={tops} /></>;
};

// ---------------- armies (instanced)
const BLUE = "#2F5FB0", RED = "#B8352E";
type Unit = { x: number; y: number; z: number; ry: number; fall: number; pike: number; team: 0 | 1; bob: number };
const RINGS = [{ x: -26, z: 46 }, { x: 18, z: 58 }, { x: 46, z: 40 }];
const RED_N = 2 * 110;
const units = (f: number): Unit[] => {
  const out: Unit[] = [];
  // the blue rings: hold, then advance towards the bridge head
  const adv = sm(150, 290, f), tgt = { x: 4, z: 26 };
  const rc = RINGS.map((r, i) => ({ x: lerp(r.x, tgt.x + (i - 1) * 15, adv * 0.82), z: lerp(r.z, tgt.z + 6 + Math.abs(i - 1) * 4, adv * 0.82) }));
  rc.forEach((c, k) => { [[7.2, 44], [5.6, 34], [3.8, 20]].forEach(([R, n], row) => { for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + row * 0.07;
    const x = c.x + Math.cos(a) * R, z = c.z + Math.sin(a) * R;
    out.push({ x, y: height(x, z), z, ry: -a + Math.PI / 2, fall: 0, pike: row < 2 ? 1 : 2, team: 0, bob: adv > 0 && adv < 1 ? Math.abs(Math.sin(f / 3 + j)) * 0.18 : 0 }); } }); });
  // the red column: marches along the road, over the bridge
  const head = 150 + f * 0.13;
  for (let i = 0; i < RED_N; i++) { const row = Math.floor(i / 2), col = (i % 2) - 0.5, s = head - row * 1.3;
    const p = roadAt(s), nx = -p.dz, nz = p.dx, x = p.x + nx * col * 1.15, z = p.z + nz * col * 1.15;
    const onBridge = Math.abs(z - RIVER(x)) < 9 && Math.abs(x) < 2.2;
    let fall = 0; rc.forEach((c) => { const d = Math.hypot(x - c.x, z - c.z); if (d < 9.5 && adv > 0.3) fall = Math.max(fall, Math.min(1, (9.5 - d) / 2.5)); });
    out.push({ x, y: onBridge ? 0.5 : height(x, z), z, ry: Math.atan2(p.dx, p.dz), fall, pike: 0, team: 1, bob: Math.abs(Math.sin(f / 3.2 + row * 0.9)) * 0.15 * (1 - fall) }); }
  return out;
};
const Armies: React.FC<{ f: number }> = ({ f }) => {
  const N = RINGS.length * 98 + RED_N;
  const parts = React.useMemo(() => {
    const mk = (g: THREE.BufferGeometry, m: THREE.Material) => { const im = new THREE.InstancedMesh(g, m, N); im.castShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return im; };
    return {
      body: mk(new THREE.CylinderGeometry(0.34, 0.46, 1.1, 6), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 })),
      legs: mk(new THREE.BoxGeometry(0.5, 0.75, 0.3), new THREE.MeshStandardMaterial({ color: "#3A3430", flatShading: true })),
      head: mk(new THREE.IcosahedronGeometry(0.26, 0), new THREE.MeshStandardMaterial({ color: "#E8C29C", flatShading: true })),
      helm: mk(new THREE.ConeGeometry(0.3, 0.36, 6), new THREE.MeshStandardMaterial({ color: "#8E9298", flatShading: true, metalness: 0.4, roughness: 0.5 })),
      pike: mk(new THREE.CylinderGeometry(0.04, 0.04, 1, 4), new THREE.MeshStandardMaterial({ color: "#6A5236" })),
      tip: mk(new THREE.ConeGeometry(0.09, 0.4, 4), new THREE.MeshStandardMaterial({ color: "#C8CCD2", metalness: 0.6, roughness: 0.4 })),
    };
  }, [N]);
  React.useMemo(() => {
    const U = units(f), d = new THREE.Object3D(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    const put = (im: THREE.InstancedMesh, i: number, local: THREE.Vector3, u: Unit, rx = 0, sc = new THREE.Vector3(1, 1, 1), extra?: THREE.Quaternion) => {
      const base = new THREE.Object3D(); base.position.set(u.x, u.y + u.bob, u.z); base.rotation.set(0, u.ry, 0); base.rotateX(u.fall * 1.45); base.updateMatrix();
      d.position.copy(local); d.rotation.set(rx, 0, 0); d.scale.copy(sc); if (extra) d.quaternion.premultiply(extra); d.updateMatrix();
      im.setMatrixAt(i, base.matrix.clone().multiply(d.matrix));
    };
    U.forEach((u, i) => {
      put(parts.legs, i, new THREE.Vector3(0, 0.38, 0), u);
      put(parts.body, i, new THREE.Vector3(0, 1.3, 0), u); c.set(u.team ? RED : BLUE); c.offsetHSL(0, 0, (random(`c${i}`) - 0.5) * 0.08); parts.body.setColorAt(i, c);
      put(parts.head, i, new THREE.Vector3(0, 2.1, 0), u);
      put(parts.helm, i, new THREE.Vector3(0, 2.36, 0), u, 0, u.team ? new THREE.Vector3(1, 1, 1) : new THREE.Vector3(0, 0, 0));
      // weapon: blue = long pike angled outwards (hedgehog), red = upright spear
      const L = u.team ? 3.4 : u.pike === 1 ? 6.2 : 5.2, ang = u.team ? 0.05 : u.pike === 1 ? 1.12 : 0.9;
      const dir = new THREE.Vector3(0, Math.cos(ang), Math.sin(ang)), mid = new THREE.Vector3(0.42, 1.3, 0.15).add(dir.clone().multiplyScalar(L * 0.35));
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
      put(parts.pike, i, mid, u, 0, new THREE.Vector3(1, L, 1), q);
      put(parts.tip, i, new THREE.Vector3(0.42, 1.3, 0.15).add(dir.clone().multiplyScalar(L * 0.85 + 0.2)), u, 0, new THREE.Vector3(1, 1, 1), q);
    });
    Object.values(parts).forEach((im) => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  }, [f, parts]);
  return <>{Object.values(parts).map((im, i) => <primitive key={i} object={im} />)}</>;
};
const flagTex = (kind: 0 | 1) => { const c = document.createElement("canvas"); c.width = 128; c.height = 86; const x = c.getContext("2d")!;
  if (kind === 0) { x.fillStyle = "#1F55A8"; x.fillRect(0, 0, 128, 86); x.strokeStyle = "#fff"; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 86); x.moveTo(128, 0); x.lineTo(0, 86); x.stroke(); }
  else { x.fillStyle = "#B8352E"; x.fillRect(0, 0, 128, 86); x.fillStyle = "#F2C640"; x.font = "bold 60px serif"; x.textAlign = "center"; x.fillText("⚜", 64, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const Flag: React.FC<{ x: number; z: number; y: number; kind: 0 | 1; f: number }> = ({ x, z, y, kind, f }) => {
  const tex = React.useMemo(() => flagTex(kind), [kind]);
  const geo = React.useMemo(() => new THREE.PlaneGeometry(2.4, 1.6, 8, 1), []);
  React.useMemo(() => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 1.2) / 2.4; p.setZ(i, Math.sin(u * 5 - f / 4) * 0.25 * u); } p.needsUpdate = true; }, [f, geo]);
  return (<group position={[x, y, z]}>
    <mesh position={[0, 3.2, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 6.4, 5]} /><meshStandardMaterial color="#4A3622" /></mesh>
    <mesh geometry={geo} position={[1.2, 5.6, 0]} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
  </group>);
};
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { scene.background = new THREE.Color("#BFD3E6"); scene.fog = new THREE.Fog("#C9D8E6", 170, 380); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95; }, [scene, gl]);
  // camera: high wide → slow push-in and descent
  const t = sm(0, 300, f), ang = lerp(0.62, 0.3, t), dist = lerp(150, 92, t), hgt = lerp(92, 44, t);
  const look = new THREE.Vector3(lerp(-4, 4, t), 0, lerp(-6, 22, t));
  camera.position.set(look.x + Math.sin(ang) * dist, hgt, look.z + Math.cos(ang) * dist); camera.lookAt(look); camera.updateProjectionMatrix();
  const adv = sm(150, 290, f), rc = RINGS.map((r, i) => ({ x: lerp(r.x, 4 + (i - 1) * 15, adv * 0.82), z: lerp(r.z, 32 + Math.abs(i - 1) * 4, adv * 0.82) }));
  const red = roadAt(150 + f * 0.13 - 6);
  return (<>
    <hemisphereLight args={["#DDEBFF", "#5A6B3A", 0.9]} />
    <directionalLight position={[-80, 120, 60]} intensity={2.3} color="#FFF1D8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-140} shadow-camera-right={140} shadow-camera-top={140} shadow-camera-bottom={-140} shadow-camera-far={400} shadow-bias={-0.0004} />
    <Terrain /><River f={f} /><Bridge /><Tower /><Trees />
    <Armies f={f} />
    {rc.map((c, i) => <Flag key={i} x={c.x} z={c.z} y={height(c.x, c.z)} kind={0} f={f + i * 13} />)}
    <Flag x={red.x + 1.5} z={red.z} y={Math.abs(red.z - RIVER(red.x)) < 9 ? 0.5 : height(red.x, red.z)} kind={1} f={f} />
  </>);
};
const Cap: React.FC<{ o: number; children: React.ReactNode; top: number }> = ({ o, children, top }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>);
export const Battle3D: React.FC<{ still?: number }> = ({ still }) => {
  useSerif();
  const fr = useCurrentFrame(), f = still ?? fr;
  const shadowTxt = "0 3px 16px rgba(20,24,30,0.65)";
  return (<AbsoluteFill style={{ background: "#BFD3E6" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 34, near: 0.5, far: 900 }} gl={{ antialias: true }}>
      <Scene f={f} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,22,0.82) 0%, rgba(10,14,22,0.55) 16%, rgba(10,14,22,0.0) 30%, rgba(14,18,26,0) 78%, rgba(14,18,26,0.45) 100%)" }} />
    <Cap top={150} o={1}><div style={{ fontFamily: FELL, fontSize: 64, color: "#F4EBDA", letterSpacing: 4, textShadow: shadowTxt }}>11 september 1297</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 46, color: "#E9DFC9", textShadow: shadowTxt }}>stirling bridge, scotland</div></Cap>
    <Cap top={330} o={sm(20, 34, f) * (1 - sm(140, 150, f))}><div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 66, lineHeight: 1.1, color: "#FFFFFF", textShadow: shadowTxt }}>the bridge only fit<br />two men side by side.</div></Cap>
    <Cap top={330} o={sm(152, 164, f) * (1 - sm(222, 230, f))}><div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 66, lineHeight: 1.1, color: "#FFFFFF", textShadow: shadowTxt }}>they waited until half<br />the army had crossed…</div></Cap>
    <Cap top={330} o={sm(232, 242, f)}><div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 76, lineHeight: 1.1, color: "#FFE3A6", textShadow: shadowTxt }}>…then they attacked.</div></Cap>
  </AbsoluteFill>);
};
