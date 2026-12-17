import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

// test clip: 3D parchment map with a route drawing itself
export const MAP_T = 300;
const SERIF = "'Cormorant Garamond', serif", FELL = "'IM Fell English SC', serif";
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const M = 120, TX = 2048;
type P = [number, number];
const ROUTE: P[] = [[-42, 46], [-34, 36], [-27, 25], [-17, 15], [-8, 9], [2, 5], [10, -1], [15, -8], [18, -15], [23, -24], [27, -32], [30, -39]];
const TOWNS = [{ n: "ashford", p: ROUTE[0], mile: 0 }, { n: "kelvane", p: ROUTE[4], mile: 138 }, { n: "the grey pass", p: ROUTE[8], mile: 271, pass: true }, { n: "port elin", p: ROUTE[11], mile: 380 }];
const PEAKS: [number, number, number, number][] = [[6, -21, 7, 6], [-3, -31, 6, 7], [31, -8, 8, 6], [39, -21, 6, 6], [11, -35, 5, 5], [45, -3, 6, 7], [-6, -15, 4, 5], [26, 4, 4, 5], [50, -30, 5, 6]];
const SEA = (x: number, z: number) => x > 24 + 6 * Math.sin(z / 7) && z < -38 + 4 * Math.sin(x / 5) ? 1 : x > 46 + 3 * Math.sin(z / 4) && z < -26 ? 1 : 0;
const DUNES = (x: number, z: number) => Math.exp(-(((x + 34) / 18) ** 2 + ((z - 4) / 14) ** 2));
const height = (x: number, z: number) => {
  let h = 0; for (const [px, pz, a, s] of PEAKS) h += a * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (2 * s * s));
  h += 0.6 * Math.sin(x / 4.3 + z / 6.1) * Math.min(1, h / 3);                              // ridges on the mountains
  h += 0.22 * Math.sin((x + z * 0.5) * 1.3) * DUNES(x, z);                                 // dune ripples
  return h;
};
const toC = (x: number, z: number): P => [((x + M / 2) / M) * TX, ((z + M / 2) / M) * TX];
const routeLen = (() => { let L = 0; const out = [0]; for (let i = 1; i < ROUTE.length; i++) { L += Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); out.push(L); } return out; })();
const curve = new THREE.CatmullRomCurve3(ROUTE.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
const pathPt = (t: number) => { const v = curve.getPointAt(Math.max(0, Math.min(1, t))); return new THREE.Vector3(v.x, height(v.x, v.z) + 0.3, v.z); };

const makeTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = TX; const g = c.getContext("2d")!;
  // parchment base from a coarse height/colour pass
  const R = 512, img = g.createImageData(R, R);
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) {
    const x = (i / R) * M - M / 2, z = (j / R) * M - M / 2, h = height(x, z), n = random(`n${i >> 1},${j >> 1}`) * 10 - 5, k = (i * R + j) * 0;
    let r = 232, gg = 214, b = 176;
    const mt = Math.min(1, Math.max(0, h - 1.2) / 6); r = lerp(r, 196, mt); gg = lerp(gg, 152, mt); b = lerp(b, 104, mt);
    const dn = DUNES(x, z); r = lerp(r, 224, dn * 0.6); gg = lerp(gg, 190, dn * 0.6); b = lerp(b, 132, dn * 0.6);
    if (h > 1.5 && (h % 1.3) < 0.09) { r -= 40; gg -= 40; b -= 36; }                                     // contour lines
    if (SEA(x, z)) { r = 176; gg = 190; b = 184; }
    const ed = Math.min(i, j, R - 1 - i, R - 1 - j) / R, vig = Math.min(1, ed * 9);
    const o = (j * R + i) * 4; img.data[o] = r * (0.82 + 0.18 * vig) + n; img.data[o + 1] = gg * (0.8 + 0.2 * vig) + n; img.data[o + 2] = b * (0.76 + 0.24 * vig) + n; img.data[o + 3] = 255; void k;
  }
  const tmp = document.createElement("canvas"); tmp.width = tmp.height = R; tmp.getContext("2d")!.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, TX, TX);
  const ink = "#5A3B22", P = (x: number, z: number) => toC(x, z);
  // dune hatching
  g.strokeStyle = "rgba(120,80,40,0.35)"; g.lineWidth = 3;
  for (let i = 0; i < 46; i++) { const cx = -34 + (random(`dx${i}`) - 0.5) * 30, cz = 4 + (random(`dz${i}`) - 0.5) * 22; if (DUNES(cx, cz) < 0.35) continue;
    const [a, b] = P(cx - 3, cz), [c2, d] = P(cx + 3, cz - 1.6); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c2) / 2, b - 30, c2, d); g.stroke(); }
  // sea waves
  g.strokeStyle = "rgba(70,90,95,0.45)"; g.lineWidth = 3;
  for (let i = 0; i < 40; i++) { const x = 28 + random(`sx${i}`) * 30, z = -58 + random(`sz${i}`) * 24; if (!SEA(x, z) || !SEA(x - 2, z)) continue; const [a, b] = P(x, z);
    g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 14, b - 10, a + 28, b); g.quadraticCurveTo(a + 42, b + 10, a + 56, b); g.stroke(); }
  // lake + river
  const [lx, lz] = P(-34, -24); g.fillStyle = "#BCCBC4"; g.strokeStyle = ink; g.lineWidth = 4;
  g.beginPath(); g.ellipse(lx, lz, 150, 92, -0.3, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#7E9AA0"; g.lineWidth = 9; g.beginPath(); { const pts: P[] = [[2, -40], [-4, -36], [-12, -33], [-18, -30], [-26, -27]]; const [a, b] = P(...pts[0]); g.moveTo(a, b); pts.slice(1).forEach((q) => { const [u, v] = P(...q); g.lineTo(u, v); }); } g.stroke();
  // white salt flat
  const [fx, fz] = P(16, 14); g.fillStyle = "#F4EEE0"; g.strokeStyle = ink; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.ellipse(fx, fz, 170, 96, 0.25, 0, Math.PI * 2); g.fill(); g.stroke(); g.setLineDash([]);
  // the planned route (faint dashes)
  g.strokeStyle = "rgba(90,59,34,0.55)"; g.lineWidth = 5; g.setLineDash([16, 14]); g.beginPath();
  for (let i = 0; i <= 200; i++) { const v = curve.getPointAt(i / 200), [a, b] = P(v.x, v.z); if (i === 0) g.moveTo(a, b); else g.lineTo(a, b); } g.stroke(); g.setLineDash([]);
  // side roads
  g.strokeStyle = "rgba(90,59,34,0.4)"; g.lineWidth = 3; g.setLineDash([6, 10]);
  [[[-8, 9], [-30, -12]], [[2, 5], [20, 30], [40, 40]], [[-42, 46], [-56, 30]]].forEach((ln) => { g.beginPath(); ln.forEach((q, i) => { const [a, b] = P(q[0], q[1]); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); });
  g.setLineDash([]);
  // labels
  const lab = (t: string, x: number, z: number, size: number, opts: { font?: string; sp?: number; rot?: number; col?: string } = {}) => {
    const [a, b] = P(x, z); g.save(); g.translate(a, b); g.rotate(opts.rot ?? 0); g.font = opts.font ? `italic 500 ${size}px ${SERIF}` : `${size}px ${FELL}`; g.fillStyle = opts.col ?? ink; g.textAlign = "center";
    (g as any).letterSpacing = `${opts.sp ?? 6}px`; g.fillText(t, 0, 0); g.restore(); };
  TOWNS.forEach((t) => { const [a, b] = P(t.p[0], t.p[1]); if (!t.pass) { g.fillStyle = "#fff"; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(a, b, 13, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(a, b, 5, 0, Math.PI * 2); g.fill(); } });
  lab("ASHFORD", -42, 52.5, 58, { sp: 10 }); lab("mile 0", -42, 55.5, 34, { font: "i", sp: 1 });
  lab("KELVANE", -2, 14.5, 52, { sp: 9 }); lab("mile 138", -2, 17.3, 32, { font: "i", sp: 1 });
  lab("the grey pass", 25, -15, 40, { font: "i", sp: 2, rot: -0.5 });
  lab("PORT ELIN", 35, -45, 56, { sp: 9 }); lab("mile 380", 35, -42.3, 32, { font: "i", sp: 1 });
  lab("the amber dunes", -36, 4, 50, { sp: 8, rot: -0.15, col: "rgba(110,70,30,0.8)" });
  lab("lake moira", -34, -23.4, 40, { font: "i", sp: 2 });
  lab("the white flat", 16, 14.8, 40, { font: "i", sp: 2 });
  lab("THE  IRON  MOUNTAINS", -10, -47, 44, { sp: 12, rot: -0.08, col: "rgba(90,59,34,0.85)" });
  lab("the quiet sea", 50, -55, 46, { font: "i", sp: 3, col: "rgba(60,80,85,0.9)" });
  // compass
  { const [a, b] = P(44, 38); g.save(); g.translate(a, b); g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.stroke();
    for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -95); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath(); k % 2 ? g.fill() : g.stroke(); }
    g.restore(); lab("N", 44, 30.6, 44, { sp: 0 }); }
  // border
  g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(40, 40, TX - 80, TX - 80); g.lineWidth = 3; g.strokeRect(62, 62, TX - 124, TX - 124);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const MapMesh: React.FC = () => {
  const tex = React.useMemo(makeTex, []);
  const geo = React.useMemo(() => { const g = new THREE.PlaneGeometry(M, M, 260, 260); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; }, []);
  return (<group>
    <mesh position={[0, -1.6, 0]} receiveShadow><boxGeometry args={[M + 0.6, 3, M + 0.6]} /><meshStandardMaterial color="#D9C49A" roughness={1} /></mesh>
    <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
  </group>);
};
const Route: React.FC<{ t: number }> = ({ t }) => {
  const geo = React.useMemo(() => { if (t < 0.003) return null; const n = Math.max(4, Math.round(220 * t)), pts = Array.from({ length: n + 1 }, (_, i) => pathPt((i / n) * t));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.32, 8, false); }, [t]);
  return geo ? <mesh geometry={geo} castShadow><meshStandardMaterial color="#B0232A" roughness={0.6} emissive="#5A0A0E" emissiveIntensity={0.3} /></mesh> : null;
};
const Pin: React.FC<{ p: THREE.Vector3; f: number }> = ({ p, f }) => {
  const bob = 0.35 * Math.abs(Math.sin(f / 7)), pulse = (f % 30) / 30;
  return (<group position={[p.x, p.y, p.z]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}><ringGeometry args={[0.8 + 3 * pulse, 1.1 + 3 * pulse, 40]} /><meshBasicMaterial color="#B0232A" transparent opacity={0.7 * (1 - pulse)} /></mesh>
    <mesh position={[0, 1.4 + bob, 0]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.55, 2.2, 16]} /><meshStandardMaterial color="#B0232A" roughness={0.4} /></mesh>
    <mesh position={[0, 2.6 + bob, 0]} castShadow><sphereGeometry args={[1.05, 24, 16]} /><meshStandardMaterial color="#C8262E" roughness={0.35} /></mesh>
    <mesh position={[0, 2.6 + bob, 0.6]}><sphereGeometry args={[0.42, 16, 12]} /><meshStandardMaterial color="#FFF6E6" /></mesh>
  </group>);
};
const prog = (f: number) => { const u = Math.max(0, Math.min(1, (f - 16) / 214)); return u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; };
const Scene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { scene.background = new THREE.Color("#2B2019"); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; }, [scene, gl]);
  const t = prog(f), head = pathPt(t);
  // follow cam (lags a little), then pull back to show the whole route
  const lagP = pathPt(Math.max(0, prog(f - 10))), wide = sm(236, 290, f);
  const look = new THREE.Vector3(lerp(lagP.x * 0.6 + head.x * 0.4 + 3, -6, wide), 0, lerp(lagP.z * 0.6 + head.z * 0.4 - 4, 3, wide));
  const dd = lerp(50, 118, wide), off = new THREE.Vector3(-0.62 * dd, lerp(58, 205, wide), 0.78 * dd);
  camera.position.copy(look.clone().add(off)); camera.lookAt(look); camera.updateProjectionMatrix();
  return (<>
    <hemisphereLight args={["#FFF4E0", "#5A4630", 0.85]} />
    <directionalLight position={[-70, 60, 30]} intensity={2.6} color="#FFE9C8" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} shadow-camera-far={300} shadow-bias={-0.0005} />
    <MapMesh /><Route t={t} /><Pin p={head} f={f} />
  </>);
};
export const Map3D: React.FC<{ still?: number }> = ({ still }) => {
  const [ready, setReady] = React.useState(false);
  const [h] = React.useState(() => delayRender("map fonts"));
  React.useEffect(() => {
    Promise.all([
      new FontFace("Cormorant Garamond", `url(${staticFile("corm-600.woff2")})`, { weight: "600" }).load(),
      new FontFace("Cormorant Garamond", `url(${staticFile("corm-i500.woff2")})`, { weight: "500", style: "italic" }).load(),
      new FontFace("IM Fell English SC", `url(${staticFile("fell-sc.woff2")})`).load(),
    ]).then((fs) => fs.forEach((x) => (document.fonts as any).add(x))).finally(() => { setReady(true); setTimeout(() => continueRender(h), 50); });
  }, [h]);
  const fr = useCurrentFrame(), f = still ?? fr, t = prog(f);
  // mile counter follows arc length along the route
  const L = routeLen[routeLen.length - 1], miles = Math.round(380 * Math.min(1, t));
  const sh = "0 3px 14px rgba(20,12,6,0.8)";
  const near = TOWNS.find((tw) => Math.abs(380 * t - tw.mile) < 22 && tw.mile > 0);
  void L;
  return (<AbsoluteFill style={{ background: "#2B2019" }}>
    {ready && <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 36, near: 0.5, far: 800 }} gl={{ antialias: true }}>
      <Scene f={f} />
    </ThreeCanvas>}
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 50%, transparent 55%, rgba(20,12,6,0.6) 100%), linear-gradient(180deg, rgba(20,12,6,0.75) 0%, rgba(20,12,6,0) 24%)" }} />
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: FELL, fontSize: 70, color: "#F3E6C8", letterSpacing: 6, textShadow: sh }}>ashford → port elin</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 48, color: "#E8D8B4", textShadow: sh }}>the last road across the amber dunes</div>
    </div>
    <div style={{ position: "absolute", left: 60, bottom: 330, fontFamily: FELL, fontSize: 62, color: "#F3E6C8", letterSpacing: 4, textShadow: sh }}>mile {miles}</div>
    {near && <div style={{ position: "absolute", left: 60, bottom: 400, fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 46, color: "#F3D9A0", textShadow: sh, opacity: 1 - Math.abs(380 * t - near.mile) / 22 }}>{near.n}</div>}
  </AbsoluteFill>);
};
