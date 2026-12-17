import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSerif } from "./Battle";

// battle #1 — thermopylae, 480 bc. real elevation data (aws terrain tiles), reconstructed ancient shoreline.
export const THERMO_T = 1785;
const DEBUG = false;
const SERIF = "'Cormorant Garamond', serif", FELL = "'IM Fell English SC', serif";
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- shot list
export const SC = { HOOK: [0, 198], MAP: [198, 515], EST: [515, 720], ARROW: [720, 945], CLASH: [945, 1060], NIGHT: [1060, 1272], DAWN: [1272, 1420], LAST: [1420, 1590], END: [1590, 1785] } as const;
const DUR = (k: keyof typeof SC) => SC[k][1] - SC[k][0];
const inS = (f: number, k: keyof typeof SC) => f >= SC[k][0] && f < SC[k][1];
const loc = (f: number, k: keyof typeof SC) => f - SC[k][0];

// ---------------------------------------------------------------- data
type Grid = { w: number; h: number; px: number; ox: number; oz: number; d: Float32Array };
const DATA: { aeg?: any; aegH?: Float32Array; wide?: Grid; local?: Grid; routes?: { army: number[][]; fleet: number[][] }; img?: HTMLImageElement } = {};
const useThermoData = () => {
  const [h] = React.useState(() => delayRender("thermo-data", { timeoutInMilliseconds: 60000 }));
  const [ok, setOk] = React.useState(!!DATA.img);
  React.useEffect(() => {
    if (DATA.img) { continueRender(h); return; }
    const j = (n: string) => fetch(staticFile(`thermo/${n}`)).then((r) => r.json());
    const im = new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = staticFile("thermo/aegean_tex.jpg"); });
    Promise.all([j("aegean_h.json"), j("pass_wide.json"), j("pass_local.json"), j("routes.json"), im]).then(([a, w, l, r, i]) => {
      DATA.aeg = a; DATA.aegH = Float32Array.from(a.d);
      DATA.wide = { ...w, d: Float32Array.from(w.d) }; DATA.local = { ...l, d: Float32Array.from(l.d) };
      DATA.routes = r; DATA.img = i; setOk(true); continueRender(h);
    }).catch((e) => { console.error(e); });
  }, [h]);
  return ok;
};

// ================================================================= PASS TERRAIN (metres; x = east, z = south, origin = leonidas monument)
const SEA_LVL = 20, ROAD_T = 27, ROAD_H = 2.2;
const bil = (G: Grid, x: number, z: number): number | null => {
  const gx = (x - G.ox) / G.px, gz = (z - G.oz) / G.px;
  if (gx < 0 || gz < 0 || gx > G.w - 1.001 || gz > G.h - 1.001) return null;
  const i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, d = G.d, w = G.w;
  return (d[j * w + i] * (1 - u) + d[j * w + i + 1] * u) * (1 - v) + (d[(j + 1) * w + i] * (1 - u) + d[(j + 1) * w + i + 1] * u) * v;
};
const dem = (x: number, z: number) => bil(DATA.local!, x, z) ?? bil(DATA.wide!, x, z) ?? 0;
const hBase = (x: number, z: number) => dem(x, z) - SEA_LVL;
// road centre line: the (smoothed) 27 m contour = foot of the cliffs along the ancient shore
let ZC: { x0: number; dx: number; z: number[] } | null = null;
const zc = (x: number) => {
  if (!ZC) {
    const L = DATA.local!, raw: number[] = [];
    for (let i = 0; i < L.w; i++) { let jz = L.h - 1; for (let j = 0; j < L.h - 1; j++) if (L.d[j * L.w + i] > ROAD_T && L.d[(j + 1) * L.w + i] > ROAD_T) { jz = j; break; } raw.push(L.oz + jz * L.px); }
    const s = raw.map((_, i) => { let a = 0, n = 0; for (let k = -9; k <= 9; k++) { const q = raw[Math.max(0, Math.min(raw.length - 1, i + k))]; a += q; n++; } return a / n; });
    ZC = { x0: L.ox, dx: L.px, z: s };
  }
  const g = (x - ZC.x0) / ZC.dx, i = Math.max(0, Math.min(ZC.z.length - 2, Math.floor(g))), u = cl(g - i);
  return lerp(ZC.z[i], ZC.z[i + 1], u);
};
const zcd = (x: number) => (zc(x + 2) - zc(x - 2)) / 4;            // slope of the road line
const RW = (x: number) => 22 + 30 * sm(40, 420, Math.abs(x));      // road width: ~22 m at the middle gate
export const HILL = { x: 70, dz: 34, r: 26, h: 9 };                // the little hill of the last stand (kolonos)
const hillAt = (x: number, z: number) => { const c = zc(HILL.x) + HILL.dz; const d2 = ((x - HILL.x) ** 2 + (z - c) ** 2) / (HILL.r * HILL.r); return HILL.h * Math.exp(-d2 * 1.6); };
const nz = (x: number, z: number) => Math.sin(x * 0.21 + z * 0.13) * Math.sin(z * 0.27 - x * 0.07) + 0.5 * Math.sin(x * 0.61 + 1.3) * Math.sin(z * 0.53);
const hash = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b) * 2 - 1; };
export const fbm = (x: number, z: number, o = 4) => { let s = 0, a = 1, n = 0; for (let k = 0; k < o; k++) { s += a * vnoise(x, z); n += a; a *= 0.5; x = x * 2.03 + 17.1; z = z * 2.03 - 9.3; } return s / n; };
const LX = 520, LZ0 = -260, LZ1 = 480;                              // local detail window (relative to road line)
const wideRough = (x: number, z: number, b: number) => b > 0 ? sm(4, 120, b) * (14 * fbm(x / 160, z / 160) + 5 * fbm(x / 45 + 7, z / 45)) : 0;
const hPass = (x: number, z: number) => {
  const b = hBase(x, z), c = zc(x), w = RW(x) / 2, d = z - c;
  let h: number;
  if (d < -w) h = Math.min(Math.max(b, -14), ROAD_H - (-d - w) * 0.5);
  else if (d <= w) h = ROAD_H + 0.12 * nz(x * 3, z * 3);
  else { const m = sm(0, 18, d - w); h = Math.max(b, ROAD_H) + 11 * sm(0, 12, d - w) + m * (3.2 * fbm(x / 14, z / 14) + 1.3 * fbm(x / 4.5 + 9, z / 4.5) + 7 * fbm(x / 55 + 3, z / 55) * sm(30, 120, d - w)); }
  h += hillAt(x, z) * (d > -w ? 1 : 0);
  const k = Math.max(sm(380, LX, Math.abs(x)), sm(300, 420, d), sm(140, 220, -d));
  return lerp(h, b + wideRough(x, z, b), k);
};
export const groundY = (x: number, z: number) => hPass(x, z);

const terrainColor = (h: number, slope: number, d: number, w: number, c: THREE.Color, seed: number, x = 0, z = 0) => {
  const n = (seed - 0.5) * 0.06, p = fbm(x / 70, z / 70, 3), q = fbm(x / 18 + 5, z / 18, 2);
  if (h < -0.7) c.setHSL(0.1, 0.25, 0.36 + n);                                                // sea floor
  else if (h < 0.5) c.setHSL(0.1, 0.22, 0.5 + n * 0.5);                                         // wet sand
  else if (Math.abs(d) <= w + 1.5 && h < ROAD_H + 1.4) c.setHSL(0.085 + q * 0.01, 0.3, 0.5 + n * 1.6 + q * 0.05 - (Math.abs(Math.abs(d) - 3.5) < 1.2 ? 0.05 : 0));  // dusty road with ruts
  else if (slope > 1.25) c.setHSL(0.075, 0.13 + q * 0.04, 0.47 + n * 2.2 + p * 0.08);           // bare limestone
  else if (slope > 0.75) c.setHSL(0.11, 0.2, 0.44 + n + p * 0.05);                             // rock + scrub
  else if (p > 0.12) c.setHSL(0.2 + n * 0.5, 0.36, 0.27 + n * 0.8);                            // dark maquis
  else c.setHSL(0.15 + n * 0.5, 0.36, 0.43 + n + q * 0.04);                                     // dry grass
  return c;
};
let LOCAL_GEO: THREE.BufferGeometry | null = null, WIDE_GEO: THREE.BufferGeometry | null = null, TREES: THREE.InstancedMesh[] | null = null;
const localGeo = () => {
  if (LOCAL_GEO) return LOCAL_GEO;
  const S = 4, nx = Math.round((2 * LX) / S), nzn = Math.round((LZ1 - LZ0) / S);
  const pos: number[] = [], col: number[] = [], c = new THREE.Color();
  const P = (i: number, j: number) => { const x = -LX + i * S, z = zc(x) + LZ0 + j * S; return [x, hPass(x, z), z]; };
  const grid: number[][][] = [];
  for (let j = 0; j <= nzn; j++) { const row: number[][] = []; for (let i = 0; i <= nx; i++) row.push(P(i, j)); grid.push(row); }
  const push = (a: number[], bq: number[], cq: number[]) => {
    const ux = bq[0] - a[0], uy = bq[1] - a[1], uz = bq[2] - a[2], vx = cq[0] - a[0], vy = cq[1] - a[1], vz = cq[2] - a[2];
    const nxn = uy * vz - uz * vy, nyn = uz * vx - ux * vz, nzz = ux * vy - uy * vx, L = Math.hypot(nxn, nyn, nzz) || 1, slope = Math.sqrt(1 - (Math.abs(nyn) / L) ** 2) / Math.max(0.05, Math.abs(nyn) / L);
    const mx = (a[0] + bq[0] + cq[0]) / 3, my = (a[1] + bq[1] + cq[1]) / 3, mz = (a[2] + bq[2] + cq[2]) / 3;
    terrainColor(my, slope, mz - zc(mx), RW(mx) / 2, c, random(`lc${Math.round(mx / 3)},${Math.round(mz / 3)}`), mx, mz);
    for (const p of [a, bq, cq]) { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); }
  };
  for (let j = 0; j < nzn; j++) for (let i = 0; i < nx; i++) { const a = grid[j][i], b = grid[j][i + 1], d = grid[j + 1][i], e = grid[j + 1][i + 1]; push(a, d, b); push(b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return (LOCAL_GEO = g);
};
const wideGeo = () => {
  if (WIDE_GEO) return WIDE_GEO;
  const W = DATA.wide!, st = 2, nx = Math.floor((W.w - 1) / st), nzn = Math.floor((W.h - 1) / st), pos: number[] = [], col: number[] = [], c = new THREE.Color();
  const P = (i: number, j: number) => { const x = W.ox + i * st * W.px, z = W.oz + j * st * W.px; let y = W.d[j * st * W.w + i * st] - SEA_LVL; y = y < 0 ? Math.max(y * 1.5 - 3, -40) : y + wideRough(x, z, y);
    const inner = Math.abs(x) < LX - 70 && z > zc(x) + LZ0 + 60 && z < zc(x) + LZ1 - 70; if (inner) y = Math.min(y, -30); else if (Math.abs(x) < LX + 80 && z > zc(Math.max(-LX, Math.min(LX, x))) + LZ0 - 80 && z < zc(Math.max(-LX, Math.min(LX, x))) + LZ1 + 80) y -= 1.5; return [x, y, z]; };
  const grid: number[][][] = [];
  for (let j = 0; j <= nzn; j++) { const r: number[][] = []; for (let i = 0; i <= nx; i++) r.push(P(i, j)); grid.push(r); }
  const push = (a: number[], b: number[], d: number[]) => {
    const my = (a[1] + b[1] + d[1]) / 3, dy = Math.max(Math.abs(a[1] - b[1]), Math.abs(a[1] - d[1]), Math.abs(b[1] - d[1])) / (st * W.px);
    terrainColor(my, dy * 1.4, 999, 0, c, random(`wc${Math.round(a[0] / 60)},${Math.round(a[2] / 60)}`), a[0], a[2]);
    for (const p of [a, b, d]) { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); }
  };
  for (let j = 0; j < nzn; j++) for (let i = 0; i < nx; i++) { const a = grid[j][i], b = grid[j][i + 1], d = grid[j + 1][i], e = grid[j + 1][i + 1]; push(a, d, b); push(b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return (WIDE_GEO = g);
};
const trees = () => {
  if (TREES) return TREES;
  const pts: [number, number, number, number][] = [];
  for (let i = 0; pts.length < 1500 && i < 30000; i++) {
    const x = (random(`tx${i}`) - 0.5) * 2 * (LX - 30), d = 10 + random(`tz${i}`) ** 1.4 * 390, z = zc(x) + d;
    if (d < RW(x) / 2 + 3) continue; if (hillAt(x, z) > 1) continue; const shrub = d < RW(x) / 2 + 16;
    if (!shrub && random(`tcl${Math.round(x / 40)},${Math.round(z / 40)}`) < 0.4) continue;
    pts.push([x, z, shrub ? 0.3 + random(`ts${i}`) * 0.25 : 0.7 + random(`ts${i}`) * 0.9, random(`tk${i}`)]);
  }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.3, 2.2, 5), new THREE.MeshStandardMaterial({ color: "#5B4630", flatShading: true }), pts.length);
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.1, 0), new THREE.MeshStandardMaterial({ color: "#fff", flatShading: true, roughness: 1 }), pts.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  pts.forEach(([x, z, s, k], i) => { const y = hPass(x, z);
    o.position.set(x, y + 1.0 * s, z); o.scale.setScalar(s); o.rotation.set(0, 0, 0); o.updateMatrix(); trunk.setMatrixAt(i, o.matrix);
    o.position.set(x, y + 2.9 * s, z); o.scale.set(s * (k > 0.5 ? 1 : 0.8), s * (k > 0.5 ? 0.8 : 1.4), s); o.rotation.set(k * 2, k * 5, 0); o.updateMatrix(); crown.setMatrixAt(i, o.matrix);
    c.setHSL(0.22 + k * 0.06, 0.32, 0.22 + random(`tl${i}`) * 0.08); crown.setColorAt(i, c); });
  trunk.castShadow = crown.castShadow = true; trunk.receiveShadow = crown.receiveShadow = true;
  return (TREES = [trunk, crown]);
};
const PassTerrain: React.FC = () => {
  const lg = localGeo(), wg = wideGeo(), tr = trees();
  return (<>
    {DEBUG ? null : <mesh geometry={wg} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>}
    <mesh geometry={lg} receiveShadow castShadow><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>
    <primitive object={tr[0]} /><primitive object={tr[1]} />
  </>);
};
const WAVE = { g: null as THREE.BufferGeometry | null };
const Waves: React.FC<{ f: number; at: THREE.Vector3; night: number; size: number }> = ({ f, at, night, size }) => {
  const N = 120;
  const geo = React.useMemo(() => { const g = new THREE.PlaneGeometry(1, 1, N, N); g.rotateX(-Math.PI / 2); return g.toNonIndexed(); }, []);
  const cx = Math.round(at.x / (size / N)) * (size / N), cz = Math.round(at.z / (size / N)) * (size / N);
  React.useMemo(() => { const p = geo.attributes.position, base = (geo.userData.base ??= Float32Array.from(p.array as Float32Array));
    for (let i = 0; i < p.count; i++) { const x = cx + base[i * 3] * size, z = cz + base[i * 3 + 2] * size;
      p.setXYZ(i, x, 0.22 * Math.sin(x * 0.11 + f * 0.16) + 0.16 * Math.sin(z * 0.17 - f * 0.12 + x * 0.05) + 0.08 * Math.sin((x + z) * 0.37 + f * 0.3), z); }
    p.needsUpdate = true; geo.computeVertexNormals(); }, [f, geo, cx, cz, size]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color={night > 0.5 ? "#1A3550" : "#2A6F92"} roughness={0.35} metalness={0.05} flatShading emissive={night > 0.5 ? "#06101C" : "#0E3346"} emissiveIntensity={0.45} /></mesh>;
};
const Sea: React.FC<{ night: number }> = ({ night }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]} receiveShadow>
    <planeGeometry args={[40000, 40000]} />
    <meshStandardMaterial color={night > 0.5 ? "#1A3550" : "#2A6F92"} roughness={0.85} metalness={0} emissive={night > 0.5 ? "#06101C" : "#0E3346"} emissiveIntensity={0.5} />
  </mesh>);

// the phocian wall, rebuilt by the greeks across the road
export const WALL_X = 22;
const Wall: React.FC = () => {
  const stones = React.useMemo(() => {
    const out: { p: THREE.Vector3; s: THREE.Vector3; r: number; c: number }[] = [];
    const c = zc(WALL_X), w = RW(WALL_X) / 2 + 10;
    for (let k = 0; k < 4; k++) for (let z = c - w + 4; z < c + w; z += 1.25) {
      const y = hPass(WALL_X, z), s = 0.9 + random(`ws${k}${z}`) * 0.5;
      if (k === 3 && random(`wt${z}`) < 0.35) continue;
      out.push({ p: V3(WALL_X + (random(`wx${k}${z}`) - 0.5) * 0.4, Math.max(y, ROAD_H) + 0.42 + k * 0.62, z + (k % 2) * 0.6), s: V3(1.9, 0.62, s * 1.2), r: (random(`wr${k}${z}`) - 0.5) * 0.12, c: random(`wc${k}${z}`) });
    }
    return out;
  }, []);
  const im = React.useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), stones.length);
    const o = new THREE.Object3D(), c = new THREE.Color();
    stones.forEach((s, i) => { o.position.copy(s.p); o.scale.copy(s.s); o.rotation.set(0, s.r, s.r * 0.4); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.setHSL(0.09, 0.1, 0.52 + s.c * 0.12); m.setColorAt(i, c); });
    m.castShadow = m.receiveShadow = true; return m;
  }, [stones]);
  return <primitive object={im} />;
};
// persian camp (tents) out west on the plain
const Camp: React.FC = () => {
  const im = React.useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; pts.length < 260 && i < 4000; i++) { const x = -2600 + random(`cx${i}`) * 1500, z = zc(-1200) - 60 + random(`cz${i}`) * 160 + (x + 2000) * -0.05; if (hBase(x, z) < 1 || hBase(x, z) > 30) continue; pts.push([x, z]); }
    const m = new THREE.InstancedMesh(new THREE.ConeGeometry(4, 5, 6), new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), pts.length);
    const o = new THREE.Object3D(), c = new THREE.Color();
    pts.forEach(([x, z], i) => { o.position.set(x, hBase(x, z) + 2.4, z); o.rotation.set(0, i, 0); o.scale.setScalar(0.8 + random(`cs${i}`) * 0.7); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.setHSL(0.08 + random(`cc${i}`) * 0.05, 0.3, 0.72); m.setColorAt(i, c); });
    m.castShadow = true; return m;
  }, []);
  return <primitive object={im} />;
};

// ================================================================= SOLDIERS (instanced low-poly)
type U = { x: number; z: number; y?: number; ry: number; fall: number; walk: number; up: number; thrust: number; spearUp: number; id: number };
type Part = { geo: THREE.BufferGeometry; mat: THREE.MeshStandardMaterial; local: (u: U, side: number) => THREE.Matrix4; color?: (id: number, c: THREE.Color) => void; mult?: number };
const mtx = (p: THREE.Vector3, r: THREE.Euler, s = V3(1, 1, 1)) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(r), s);
const E = (x = 0, y = 0, z = 0) => new THREE.Euler(x, y, z);
const BRONZE = "#B98A3E", SKIN = "#D7A37A";
const UPY = V3(0, 1, 0);
const segM = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), L = d.length() || 1e-3; return new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(UPY, d.multiplyScalar(1 / L)), V3(1, L, 1)); };
const armGeo = (w: number) => { const g = new THREE.BoxGeometry(w, 1, w); g.translate(0, 0.5, 0); return g; };
const gSpear = (u: U) => { const a = lerp(Math.PI / 2 - 0.1, 0.12, u.spearUp); return { a, c: V3(0.3, lerp(1.5, 1.4, u.spearUp), lerp(0.55 + u.thrust * 0.5, 0.15, u.spearUp)) }; };
const gShield = (u: U) => V3(lerp(-0.14, 0, u.up), lerp(1.17, 2.02, u.up), lerp(0.34, 0.12, u.up));
const pSpear = (u: U) => { const a = lerp(Math.PI / 2 - 0.2, 0.1, u.spearUp); return { a, c: V3(0.3, 1.4, lerp(0.42 + u.thrust * 0.4, 0.12, u.spearUp)) }; };
const pShield = (u: U) => V3(lerp(-0.08, 0, u.up), lerp(1.02, 2.0, u.up), lerp(0.34, 0.1, u.up));
const grip = (sp: { a: number; c: THREE.Vector3 }, k: number) => sp.c.clone().add(V3(0, Math.cos(sp.a) * k, Math.sin(sp.a) * k));
const legPart = (color: string, colorFn?: (id: number, c: THREE.Color) => void): Part => ({
  geo: (() => { const g = new THREE.BoxGeometry(0.17, 0.82, 0.2); g.translate(0, -0.41, 0); return g; })(), mat: new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 }), mult: 2, color: colorFn,
  local: (u, side) => mtx(V3(side ? 0.12 : -0.12, 0.84, 0), E((side ? 1 : -1) * Math.sin(u.walk) * 0.5, 0, 0)),
});
const GREEK: Part[] = [
  legPart("#C29A6E"),
  { geo: new THREE.BoxGeometry(0.5, 0.66, 0.3), mat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.85 }), local: () => mtx(V3(0, 1.17, 0), E()),
    color: (id, c) => c.setHSL(0.995, 0.72, 0.42 + (random(`gt${id}`) - 0.5) * 0.06) },             // red tunic
  { geo: new THREE.BoxGeometry(0.56, 1.0, 0.06), mat: new THREE.MeshStandardMaterial({ color: "#A3221B", flatShading: true, roughness: 0.9 }), local: () => mtx(V3(0, 1.05, -0.2), E(0.1, 0, 0)) }, // cloak
  { geo: new THREE.BoxGeometry(0.46, 0.4, 0.32), mat: new THREE.MeshStandardMaterial({ color: BRONZE, flatShading: true, metalness: 0.55, roughness: 0.42 }), local: () => mtx(V3(0, 1.32, 0.01), E()) }, // cuirass
  { geo: new THREE.IcosahedronGeometry(0.13, 0), mat: new THREE.MeshStandardMaterial({ color: SKIN, flatShading: true }), local: () => mtx(V3(0, 1.63, 0), E()) },
  { geo: new THREE.SphereGeometry(0.165, 7, 5), mat: new THREE.MeshStandardMaterial({ color: BRONZE, flatShading: true, metalness: 0.6, roughness: 0.38 }), local: () => mtx(V3(0, 1.66, -0.01), E(), V3(1, 1.08, 1.12)) }, // helmet
  { geo: new THREE.BoxGeometry(0.05, 0.2, 0.46), mat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), local: () => mtx(V3(0, 1.88, -0.02), E()),
    color: (id, c) => c.set(random(`gc${id}`) < 0.5 ? "#2A1A14" : "#7A1E18") },                    // horsehair crest
  { geo: new THREE.CylinderGeometry(0.47, 0.47, 0.07, 14), mat: new THREE.MeshStandardMaterial({ color: "#C0903F", flatShading: true, metalness: 0.55, roughness: 0.4 }),
    local: (u) => mtx(V3(lerp(-0.14, 0, u.up), lerp(1.17, 2.02, u.up), lerp(0.34, 0.12, u.up)), E(lerp(Math.PI / 2, 0.08, u.up), 0, 0)) }, // aspis
  { geo: new THREE.CylinderGeometry(0.022, 0.022, 2.6, 4), mat: new THREE.MeshStandardMaterial({ color: "#6B5236" }),
    local: (u) => { const a = lerp(Math.PI / 2 - 0.1, 0.12, u.spearUp); return mtx(V3(0.3, lerp(1.5, 1.4, u.spearUp), lerp(0.55 + u.thrust * 0.5, 0.15, u.spearUp)), E(a, 0, 0)); } },
  { geo: new THREE.ConeGeometry(0.05, 0.26, 4), mat: new THREE.MeshStandardMaterial({ color: "#D6B064", metalness: 0.6, roughness: 0.35 }),
    local: (u) => { const a = lerp(Math.PI / 2 - 0.1, 0.12, u.spearUp), L = 1.42; return mtx(V3(0.3, lerp(1.5, 1.4, u.spearUp) + Math.cos(a) * L, lerp(0.55 + u.thrust * 0.5, 0.15, u.spearUp) + Math.sin(a) * L), E(a, 0, 0)); } },
  { geo: armGeo(0.11), mat: new THREE.MeshStandardMaterial({ color: SKIN, flatShading: true }), mult: 2,
    local: (u, side) => side ? segM(V3(0.26, 1.44, 0.02), grip(gSpear(u), -0.25)) : segM(V3(-0.26, 1.44, 0.02), gShield(u).add(V3(0.04, 0, -0.07))) },
];
const PCOL = ["#2F5E9E", "#C9A23A", "#5E7F3A", "#8A3E78", "#B8662E", "#3E8A86", "#D8CBB0"];
const PERSIAN: Part[] = [
  legPart("#fff", (id, c) => c.set(PCOL[Math.floor(random(`pl${id}`) * PCOL.length)]).offsetHSL(0, -0.1, -0.08)),
  { geo: (() => { const g = new THREE.CylinderGeometry(0.22, 0.33, 0.86, 7); return g; })(), mat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), local: () => mtx(V3(0, 1.12, 0), E()),
    color: (id, c) => c.set(PCOL[Math.floor(random(`pt${id}`) * PCOL.length)]).offsetHSL(0, 0, (random(`pv${id}`) - 0.5) * 0.08) },
  { geo: new THREE.IcosahedronGeometry(0.13, 0), mat: new THREE.MeshStandardMaterial({ color: "#C08E66", flatShading: true }), local: () => mtx(V3(0, 1.62, 0), E()) },
  { geo: new THREE.ConeGeometry(0.16, 0.3, 7), mat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 }), local: () => mtx(V3(0, 1.8, -0.02), E(-0.25, 0, 0)),
    color: (id, c) => c.set(random(`pc${id}`) < 0.6 ? "#E4D8BE" : "#C9A23A") },                    // soft felt cap
  { geo: new THREE.BoxGeometry(0.56, 1.1, 0.05), mat: new THREE.MeshStandardMaterial({ color: "#8C6B3C", flatShading: true, roughness: 1 }),
    local: (u) => mtx(V3(lerp(-0.08, 0, u.up), lerp(1.02, 2.0, u.up), lerp(0.34, 0.1, u.up)), E(lerp(0, -Math.PI / 2 + 0.1, u.up), 0, 0)) }, // wicker spara
  { geo: new THREE.CylinderGeometry(0.02, 0.02, 2.0, 4), mat: new THREE.MeshStandardMaterial({ color: "#6B5236" }),
    local: (u) => { const a = lerp(Math.PI / 2 - 0.2, 0.1, u.spearUp); return mtx(V3(0.3, 1.4, lerp(0.42 + u.thrust * 0.4, 0.12, u.spearUp)), E(a, 0, 0)); } },
  { geo: armGeo(0.12), mat: new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }), mult: 2,
    color: (id, c) => c.set(PCOL[Math.floor(random(`pt${id}`) * PCOL.length)]).offsetHSL(0, 0, -0.05),
    local: (u, side) => side ? segM(V3(0.25, 1.44, 0.02), grip(pSpear(u), -0.2)) : segM(V3(-0.25, 1.44, 0.02), pShield(u).add(V3(0.05, 0, -0.06))) },
];
const Crowd: React.FC<{ parts: Part[]; units: U[]; max: number }> = ({ parts, units, max }) => {
  const ims = React.useMemo(() => parts.map((p) => { const m = new THREE.InstancedMesh(p.geo, p.mat, max * (p.mult ?? 1)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }), [parts, max]);
  React.useMemo(() => {
    const c = new THREE.Color(), base = new THREE.Matrix4(), tmp = new THREE.Matrix4();
    ims.forEach((m, pi) => { m.count = Math.min(units.length, max) * (parts[pi].mult ?? 1); });
    units.slice(0, max).forEach((u, i) => {
      const y = u.y ?? groundY(u.x, u.z);
      // fall backwards: rotate about the feet, around the unit's own x axis
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, u.ry, 0)).multiply(new THREE.Quaternion().setFromEuler(E(-u.fall * 1.48, 0, 0)));
      base.compose(V3(u.x, y + 0.05 * u.fall + Math.abs(Math.sin(u.walk)) * 0.05 * (1 - u.fall), u.z), q, V3(1, 1, 1));
      parts.forEach((p, pi) => { const n = p.mult ?? 1; for (let s = 0; s < n; s++) { tmp.multiplyMatrices(base, p.local(u, s)); ims[pi].setMatrixAt(i * n + s, tmp);
        if (p.color) { p.color(u.id, c); ims[pi].setColorAt(i * n + s, c); } } });
    });
    ims.forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }, [units, ims, parts, max]);
  return <>{ims.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- choreography
const FACE_W = -Math.PI / 2, FACE_E = Math.PI / 2;            // ry for facing west / east
const roadPt = (x: number, lat: number) => ({ x, z: zc(x) + lat });
const PHALANX_X = -8;                                          // front rank of the greeks, just west of the wall
const greeks = (f: number): U[] => {
  const out: U[] = [];
  if (inS(f, "LAST")) {                                        // ring on the hill
    const t = loc(f, "LAST"), cz = zc(HILL.x) + HILL.dz, N = 96;
    for (let i = 0; i < N; i++) { const ring = i < 46 ? 0 : i < 78 ? 1 : 2, k = ring === 0 ? i : ring === 1 ? i - 46 : i - 78, n = ring === 0 ? 46 : ring === 1 ? 32 : 18, R = [8.6, 6.8, 4.9][ring];
      const a = (k / n) * Math.PI * 2 + ring * 0.2, x = HILL.x + Math.cos(a) * R, z = cz + Math.sin(a) * R;
      const tf = 42 + random(`gf${i}`) * 88 + ring * 14; const fall = sm(tf, tf + 10, t);
      out.push({ x, z, ry: Math.atan2(Math.cos(a), Math.sin(a)), fall, walk: 0, up: ring === 0 ? 0 : sm(40, 60, t) * (1 - fall), thrust: ring === 0 ? Math.max(0, Math.sin(t / 4 + i)) * (1 - fall) : 0, spearUp: ring === 0 ? 0 : 0.8, id: i }); }
    return out;
  }
  const W = RW(PHALANX_X), cols = Math.floor((W - 1.4) / 0.95), rows = 8;
  const leaving = inS(f, "DAWN") ? loc(f, "DAWN") : -1;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const id = r * cols + k, lat = -W / 2 + 0.7 + k * 0.95 + (r % 2) * 0.2;
    let x = PHALANX_X + r * 1.05 + (random(`gj${id}`) - 0.5) * 0.12, ry = FACE_W, walk = 0, up = 0, thrust = 0, spearUp = r < 3 ? 0 : 0.85, fall = 0;
    if (inS(f, "ARROW")) { const t = loc(f, "ARROW"); up = sm(30, 46, t) * (1 - sm(200, 222, t)); spearUp = r < 3 ? lerp(0, 0.9, up) : 0.85; }
    if (inS(f, "CLASH") && r < 2) thrust = Math.max(0, Math.sin(f / 3.2 + k * 1.7 + r)) ** 2;
    if (inS(f, "HOOK") && r < 2) thrust = 0;
    if (inS(f, "CLASH") && r === 0 && random(`gd${id}`) < 0.08) fall = sm(30 + random(`gdt${id}`) * 80, 40 + random(`gdt${id}`) * 80, loc(f, "CLASH"));
    if (leaving >= 0 && r >= 2) {                               // most of the army marches off east
      const go = Math.max(0, leaving - 6 - (r - 2) * 4); x = x + 2 + go * 0.7 + WALL_X + 6 - PHALANX_X; ry = FACE_E; walk = go > 0 ? go * 0.55 + k : 0; spearUp = 1;
    }
    const p = roadPt(x, lat); out.push({ x: p.x, z: p.z, ry, fall, walk, up, thrust, spearUp, id });
  }
  if (leaving < 0) {                                           // the rest of the ~7,000 waiting behind the wall
    let id = 2000;
    for (let b = 0; b < 4; b++) for (let r = 0; r < 9; r++) { const x = WALL_X + 7 + b * 16 + r * 1.15, W2 = RW(x), cols = Math.floor((W2 - 2) / 1.0);
      for (let k = 0; k < cols; k++) { id++; const lat = -W2 / 2 + 1 + k * 1.0 + (r % 2) * 0.25, q = roadPt(x + (random(`rj${id}`) - 0.5) * 0.2, lat);
        out.push({ x: q.x, z: q.z, ry: FACE_W + (random(`rr${id}`) - 0.5) * 0.2, fall: 0, walk: 0, up: 0, thrust: 0, spearUp: 0.92, id }); } }
  }
  return out;
};
const P_COLS = 19, P_ROWS = 150;
const persianFront = (f: number) => {
  if (inS(f, "HOOK")) return lerp(-74, -40, f / 198);
  if (inS(f, "EST")) return lerp(-260, -160, loc(f, "EST") / DUR("EST"));
  if (inS(f, "ARROW")) return -70;
  if (inS(f, "CLASH")) return lerp(-70, -11, sm(0, 26, loc(f, "CLASH")));
  if (inS(f, "DAWN")) return -95;
  return -60;
};
const persians = (f: number): U[] => {
  const out: U[] = []; const front = persianFront(f);
  if (inS(f, "LAST")) {                                         // surround the hill from both sides
    const t = loc(f, "LAST"), cz = zc(HILL.x) + HILL.dz;
    let id = 0;
    for (let ring = 0; ring < 13; ring++) { const R0 = 11.2 + ring * 1.15, n = Math.floor((2 * Math.PI * R0) / 1.05);
      for (let k = 0; k < n; k++) { id++; const a = (k / n) * Math.PI * 2 + ring * 0.37 + (random(`pa${id}`) - 0.5) * 0.04;
        const side = Math.cos(a) < 0 ? 0 : 1, delay = side ? 22 : 0, R = R0 + 34 * (1 - sm(delay, delay + 70, t)) + (random(`pr${id}`) - 0.5) * 0.4;
        const x = HILL.x + Math.cos(a) * R, z = cz + Math.sin(a) * R; if (z < zc(x) - RW(x) / 2 + 0.5) continue;
        const front = ring === 0 && R < R0 + 1, die = front && random(`pk${id}`) < 0.35;
        out.push({ x, z, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), fall: die ? sm(0, 10, t - 62 - random(`pq${id}`) * 70) : 0, walk: R > R0 + 0.5 ? t * 0.45 + id : 0, up: 0,
          thrust: front && !die ? Math.max(0, Math.sin(t / 3.4 + k)) : 0, spearUp: ring < 2 ? 0 : 0.55, id }); } }
    return out;
  }
  const clash = inS(f, "CLASH") ? loc(f, "CLASH") : -1, killed = clash > 24 ? (clash - 24) * 0.11 : 0;
  for (let r = 0; r < P_ROWS; r++) {
    const W = RW(front - r * 1.15), cols = Math.min(P_COLS, Math.floor((W - 1) / 1.05));
    for (let k = 0; k < cols; k++) {
      const id = r * P_COLS + k, lat = -((cols - 1) * 1.05) / 2 + k * 1.05 + (random(`pj${id}`) - 0.5) * 0.35;
      let x = front - r * 1.15 + (random(`pi${id}`) - 0.5) * 0.4, fall = 0, up = 0, walk = 0;
      const moving = inS(f, "HOOK") || inS(f, "EST") || (clash >= 0 && clash < 26);
      if (moving) walk = f * 0.42 + id * 0.7;
      if (clash >= 0) {
        if (r < killed) { fall = sm(0, 1, killed - r); x = -11.5 - 0.8 - (r % 4) * 0.7 + (random(`pf${id}`) - 0.5) * 1.2; }
        else x = Math.min(x, -11.5 - (r - Math.floor(killed)) * 1.15);
        up = r < 3 ? 0.0 : 0;
      }
      if (inS(f, "ARROW")) up = 0;
      const p = roadPt(x, lat); out.push({ x: p.x, z: p.z, ry: FACE_E + (random(`pr${id}`) - 0.5) * 0.15, fall, walk, up, thrust: clash > 20 && r === Math.ceil(killed) ? Math.max(0, Math.sin(f / 3 + k)) : 0, spearUp: r < 2 ? 0 : 0.6, id });
    }
  }
  return out;
};

// arrows: ballistic volleys from the persian archers onto the greek line
const Arrows: React.FC<{ f: number; mode: "volley" | "hill" }> = ({ f, mode }) => {
  const N = 1400;
  const im = React.useMemo(() => { const g = new THREE.CylinderGeometry(0.022, 0.022, 0.95, 3); g.rotateX(Math.PI / 2);
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: "#33281C" }), N); m.frustumCulled = false; return m; }, []);
  React.useMemo(() => {
    const o = new THREE.Object3D(); let n = 0; const cp = passCam(f).p;
    for (let i = 0; i < N; i++) {
      let t0: number, x0: number, z0: number, x1: number, z1: number, T = 44;
      if (mode === "volley") { const t = loc(f, "ARROW"); t0 = 20 + random(`at${i}`) * 150; x0 = -90 - random(`ax${i}`) * 50; const lat = (random(`al${i}`) - 0.5) * 18; z0 = zc(x0) + lat; x1 = PHALANX_X + random(`ah${i}`) * 9 - 1; z1 = zc(x1) + (random(`am${i}`) - 0.5) * 22;
        const u = (t - t0) / T; if (u < 0 || (u > 1 && t > 196)) continue;
        const uu = Math.min(u, 0.985), x = lerp(x0, x1, uu), z = lerp(z0, z1, uu), y = groundY(x0, z0) + 1.6 + (groundY(x1, z1) + (random(`ak${i}`) < 0.3 ? 1.95 : 0.35) - groundY(x0, z0) - 1.6) * uu + 4 * 34 * uu * (1 - uu);
        const vx = (x1 - x0), vy = (groundY(x1, z1) - groundY(x0, z0)) + 4 * 34 * (1 - 2 * uu), vz = (z1 - z0);
        if (cp.distanceTo(V3(x, y, z)) < 20) continue; o.position.set(x, y, z); o.lookAt(x + vx, y + vy, z + vz); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(n++, o.matrix);
      } else { const t = loc(f, "LAST"); t0 = 40 + random(`bt${i}`) * 120; const a = random(`ba${i}`) * 6.28, cz = zc(HILL.x) + HILL.dz;
        x0 = HILL.x - 80 + random(`bx${i}`) * 30; z0 = zc(x0) + (random(`bz${i}`) - 0.5) * 14; x1 = HILL.x + Math.cos(a) * 9 * Math.sqrt(random(`br${i}`)); z1 = cz + Math.sin(a) * 9 * Math.sqrt(random(`bs${i}`));
        if (i % 2) { x0 = HILL.x + 90 + random(`bx${i}`) * 30; z0 = zc(x0) + (random(`bz${i}`) - 0.5) * 14; }
        const u = (t - t0) / T; if (u < 0) continue;
        const uu = Math.min(u, 0.985), x = lerp(x0, x1, uu), z = lerp(z0, z1, uu), ya = groundY(x0, z0) + 1.6, yb = groundY(x1, z1) + 0.3, y = ya + (yb - ya) * uu + 4 * 26 * uu * (1 - uu);
        if (cp.distanceTo(V3(x, y, z)) < 10) continue; o.position.set(x, y, z); o.lookAt(x + (x1 - x0), y + (yb - ya) + 4 * 26 * (1 - 2 * uu), z + (z1 - z0)); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    }
    im.count = n; im.instanceMatrix.needsUpdate = true;
  }, [f, im, mode]);
  return <primitive object={im} />;
};

// the night march over the mountain (anopaea path — route approximate)
const PATH_PTS: [number, number][] = [[-2700, -60], [-2550, 650], [-2000, 1450], [-1100, 1850], [0, 1900], [800, 1700], [1300, 1100], [1550, 500], [1650, 40]];
let PATH_CURVE: THREE.CatmullRomCurve3 | null = null;
const pathCurve = () => PATH_CURVE ?? (PATH_CURVE = new THREE.CatmullRomCurve3(PATH_PTS.map(([x, dz]) => { const z = zc(Math.max(-500, Math.min(500, x))) + dz; return V3(x, 0, z); }), false, "centripetal"));
const pathPt = (t: number) => { const v = pathCurve().getPointAt(cl(t)); const W = DATA.wide!; const y = (bil(W, v.x, v.z) ?? 0) - SEA_LVL; return V3(v.x, Math.max(y, 1) + 8, v.z); };
let GLOW: THREE.Texture | null = null;
const glowTex = () => { if (GLOW) return GLOW; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.25, "rgba(255,170,60,0.9)"); gr.addColorStop(1, "rgba(255,120,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (GLOW = new THREE.CanvasTexture(c)); };
const Torches: React.FC<{ f: number }> = ({ f }) => {
  const t = loc(f, "NIGHT"), N = 220;
  const geo = React.useMemo(() => new THREE.BufferGeometry(), []);
  React.useMemo(() => { const pos: number[] = []; const head = sm(10, 190, t);
    for (let i = 0; i < N; i++) { const s = head - i * 0.0011; if (s < 0) continue; const p = pathPt(s); pos.push(p.x + (random(`tq${i}`) - 0.5) * 30, p.y + 4 * Math.sin(f / 3 + i), p.z + (random(`tw${i}`) - 0.5) * 30); }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeBoundingSphere(); }, [t, geo, f]);
  return <points geometry={geo}><pointsMaterial map={glowTex()} size={340} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} color="#FFC070" /></points>;
};
const PathLine: React.FC<{ f: number }> = ({ f }) => {
  const t = loc(f, "NIGHT"), head = sm(10, 190, t);
  const geo = React.useMemo(() => { if (head < 0.01) return null; const pts: THREE.Vector3[] = []; for (let i = 0; i <= 120; i++) pts.push(pathPt((i / 120) * head)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 30, 5, false); }, [head]);
  return geo ? <mesh geometry={geo}><meshBasicMaterial color="#FFB35C" transparent opacity={0.55} depthWrite={false} /></mesh> : null;
};
const Fires: React.FC = () => {
  const geo = React.useMemo(() => { const p: number[] = []; for (let i = 0; i < 40; i++) { const x = WALL_X + 10 + random(`fx${i}`) * 120; p.push(x, 6, zc(x) + (random(`fz${i}`) - 0.5) * 16); }
    for (let i = 0; i < 160; i++) { const x = -2600 + random(`gx${i}`) * 1500; const z = zc(-1200) - 60 + random(`gz${i}`) * 160 + (x + 2000) * -0.05; p.push(x, Math.max(0, hBase(x, z)) + 6, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g; }, []);
  return <points geometry={geo}><pointsMaterial map={glowTex()} size={160} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} color="#FFB060" /></points>;
};
const labelTex = (text: string, color: string) => { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const g = c.getContext("2d")!;
  g.font = "96px 'IM Fell English SC', serif"; g.textAlign = "center"; g.textBaseline = "middle"; (g as any).fontVariantLigatures = "none";
  g.lineWidth = 14; g.strokeStyle = "rgba(8,10,18,0.85)"; g.strokeText(text, 512, 80); g.fillStyle = color; g.fillText(text, 512, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const LBL: Record<string, THREE.Texture> = {};
const Label: React.FC<{ at: THREE.Vector3; text: string; color: string }> = ({ at, text, color }) => {
  const tex = LBL[text] ?? (LBL[text] = labelTex(text, color));
  return <sprite position={at} scale={[0.2, 0.031, 1]}><spriteMaterial map={tex} sizeAttenuation={false} depthTest={false} transparent fog={false} /></sprite>;
};
let DUST: THREE.Texture | null = null;
const dustTex = () => { if (DUST) return DUST; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(214,190,150,0.55)"); gr.addColorStop(1, "rgba(214,190,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (DUST = new THREE.CanvasTexture(c)); };
const Dust: React.FC<{ f: number; pts: (i: number) => THREE.Vector3; n: number; size?: number; op?: number }> = ({ f, pts, n, size = 5, op = 0.5 }) => {
  const geo = React.useMemo(() => new THREE.BufferGeometry(), []);
  React.useMemo(() => { const a: number[] = []; for (let i = 0; i < n; i++) { const life = ((f * 0.6 + random(`dl${i}`) * 100) % 100) / 100, p = pts(i);
      a.push(p.x + Math.sin(i + f * 0.03) * 1.5 * life, p.y + 0.4 + life * 3.2, p.z + Math.cos(i * 1.7 + f * 0.02) * 1.5 * life); }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); geo.computeBoundingSphere(); }, [f, geo, n, pts]);
  return <points geometry={geo}><pointsMaterial map={dustTex()} size={size} sizeAttenuation transparent opacity={op} depthWrite={false} /></points>;
};
const Stars: React.FC = () => {
  const geo = React.useMemo(() => { const p: number[] = []; for (let i = 0; i < 900; i++) { const a = random(`sa${i}`) * Math.PI * 2, e = 0.08 + random(`se${i}`) * 1.3; p.push(Math.cos(a) * Math.cos(e) * 30000, Math.sin(e) * 30000, Math.sin(a) * Math.cos(e) * 30000); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); return g; }, []);
  return <points geometry={geo}><pointsMaterial color="#E8EEFF" size={2.2} sizeAttenuation={false} fog={false} /></points>;
};

// ---------------------------------------------------------------- pass cameras
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const camOn = (x: number, lat: number, y: number) => V3(x, groundY(x, zc(x) + lat) + y, zc(x) + lat);
const passCam = (f: number): Cam => {
  if (inS(f, "HOOK")) {
    const K: [number, THREE.Vector3, THREE.Vector3, number][] = [
      [0, camOn(16, 6, 8), camOn(-40, -3, 0.5), 38], [78, camOn(12, 5, 10.5), camOn(-42, -3, 0), 39],
      [150, camOn(34, 7, 24), camOn(-36, -1, 0), 42], [198, camOn(40, 6, 33), camOn(-95, -2, 0), 42]];
    let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
    const [fa, pa, la, va] = K[i], [fb, pb, lb, vb] = K[i + 1], t = sm(fa, fb, f);
    return { p: pa.clone().lerp(pb, t), l: la.clone().lerp(lb, t), fov: lerp(va, vb, t) };
  }
  if (inS(f, "EST")) { const t = sm(0, 222, loc(f, "EST")); // high over the gulf → down towards the wall
    return { p: V3(lerp(-900, -60, t), lerp(520, 38, t), zc(-200) - lerp(1500, 120, t)), l: V3(lerp(-150, -10, t), lerp(40, 4, t), zc(-20) + lerp(220, 6, t)), fov: lerp(40, 44, t) }; }
  if (inS(f, "ARROW")) { const t = loc(f, "ARROW"); const a = sm(0, 60, t);
    return { p: camOn(lerp(14, 6, a), 9, lerp(3.2, 2.4, a)), l: camOn(-40, -2, lerp(6, 14, sm(10, 70, t)) - 6 * sm(150, 230, t)), fov: 46 }; }
  if (inS(f, "CLASH")) { const t = sm(0, 120, loc(f, "CLASH")); return { p: V3(lerp(-14, -6, t), ROAD_H + lerp(18, 22, t), zc(-10) - lerp(34, 38, t)), l: camOn(lerp(-12, -9, t), 2, 0), fov: 44 }; }
  if (inS(f, "NIGHT")) { const t = sm(0, 226, loc(f, "NIGHT")); return { p: V3(-480, lerp(10300, 9800, t), zc(0) - lerp(9500, 9100, t)), l: V3(-480, 200, zc(0) + lerp(1300, 1100, t)), fov: 42 }; }
  if (inS(f, "DAWN")) { const t = sm(0, 114, loc(f, "DAWN")); return { p: camOn(lerp(-70, -78, t), 10, lerp(20, 24, t)), l: camOn(lerp(40, 70, t), -4, 0), fov: 42 }; }
  const t = sm(0, 188, loc(f, "LAST")), a = lerp(-2.0, -1.35, t), cz = zc(HILL.x) + HILL.dz, R = lerp(30, 52, t);           // LAST: low → crane up
  return { p: V3(HILL.x + Math.cos(a) * R, groundY(HILL.x, cz) + lerp(9, 34, t), cz + Math.sin(a) * R), l: V3(HILL.x, groundY(HILL.x, cz) + lerp(2.5, 0.5, t), cz), fov: 42 };
};
const PassScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  const night = inS(f, "NIGHT") ? 1 : 0, dawn = inS(f, "DAWN") ? 1 : 0, dusk = inS(f, "CLASH") ? sm(40, 120, loc(f, "CLASH")) : 0, last = inS(f, "LAST") ? 1 : 0;
  const arrowDim = inS(f, "ARROW") ? sm(60, 110, loc(f, "ARROW")) * (1 - sm(190, 230, loc(f, "ARROW"))) * 0.3 : 0;
  const sky = night ? "#0B1424" : dawn ? "#E9C9A6" : last ? "#E7C79E" : dusk ? new THREE.Color("#C9DCEB").lerp(new THREE.Color("#E9B98B"), dusk).getStyle() : "#C9DCEB";
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; }, [gl]);
  scene.background = new THREE.Color(sky);
  const wideShot = inS(f, "EST") || night;
  scene.fog = new THREE.Fog(sky, night ? 9000 : wideShot ? 2500 : 260, night ? 40000 : wideShot ? 16000 : 1400);
  const c = passCam(f); const cam = camera as THREE.PerspectiveCamera;
  { const amp = wideShot ? 0 : (inS(f, "CLASH") ? 0.16 * sm(20, 30, loc(f, "CLASH")) : inS(f, "LAST") ? 0.1 : 0.035) * c.p.distanceTo(c.l) / 30;   // handheld drift + impact shake
    const sh = V3(fbm(f / 7, 3.1, 2), fbm(f / 7, 8.7, 2) * 0.6, fbm(f / 7, 15.2, 2)).multiplyScalar(amp); c.p.add(sh); c.l.add(sh.multiplyScalar(0.5)); }
  cam.position.copy(c.p); cam.lookAt(c.l); cam.fov = c.fov; cam.near = wideShot ? 3 : 0.3; cam.far = 40000; cam.updateProjectionMatrix();
  const G = React.useMemo(() => greeks(f), [f]), P = React.useMemo(() => persians(f), [f]);
  const sunI = night ? 1.1 : (2.6 - arrowDim * 4) * (dawn || last ? 0.85 : 1);
  const sunCol = night ? "#9FB6E8" : dawn ? "#FFC890" : last ? "#FFC27A" : new THREE.Color("#FFF0D6").lerp(new THREE.Color("#FFB070"), dusk).getStyle();
  const sunPos: [number, number, number] = night ? [-3000, 3000, -2000] : dawn ? [600, 160, -300] : last || dusk > 0.5 ? [-500, 180, -260] : [260, 400, 280];
  const focus = c.l, sh = wideShot ? 0 : 1;
  return (<>
    <hemisphereLight args={[night ? "#7088C0" : "#E8F0FF", night ? "#1A2234" : "#6B6A48", night ? 1.25 : 0.95 - arrowDim]} />
    <directionalLight position={[focus.x + sunPos[0], focus.y + sunPos[1], focus.z + sunPos[2]]} target-position={[focus.x, focus.y, focus.z]} intensity={sunI} color={sunCol}
      castShadow={!!sh} shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70}
      shadow-camera-near={10} shadow-camera-far={1400} shadow-bias={-0.0006} shadow-normalBias={0.04} />
    <TargetFix focus={focus} />
    <PassTerrain /><Sea night={night} /><Waves f={f} at={c.l} night={night} size={wideShot ? 4000 : 600} /><Wall /><Camp />
    {inS(f, "CLASH") ? <Dust f={f} n={90} size={6} op={0.55} pts={(i) => { const lat = (random(`dz${i}`) - 0.5) * 20, x = -12 - random(`dx${i}`) * 4; return V3(x, ROAD_H, zc(x) + lat); }} /> : null}
    {inS(f, "HOOK") ? <Dust f={f} n={110} size={7} op={0.4} pts={(i) => { const lat = (random(`dz${i}`) - 0.5) * 20, x = persianFront(f) - random(`dx${i}`) * 90; return V3(x, ROAD_H, zc(x) + lat); }} /> : null}
    {inS(f, "LAST") ? <Dust f={f} n={110} size={6} op={0.45} pts={(i) => { const a = random(`da${i}`) * 6.28, R = 10 + random(`dr${i}`) * 4, cz = zc(HILL.x) + HILL.dz, x = HILL.x + Math.cos(a) * R, z = cz + Math.sin(a) * R; return V3(x, groundY(x, z), z); }} /> : null}
    {night ? <><Stars /><Torches f={f} /><PathLine f={f} /><Fires />
      <Label at={V3(WALL_X, 160, zc(WALL_X))} text="the greeks" color="#FFE3A6" />
      <Label at={V3(-2000, 260, zc(-1200) + 40)} text="persian camp" color="#F4EBDA" />
      {loc(f, "NIGHT") > 40 ? <Label at={pathPt(Math.max(0.04, sm(10, 190, loc(f, "NIGHT")) - 0.05)).add(V3(0, 420, 0))} text="the immortals" color="#FFC070" /> : null}</> : null}
    {!night ? <><Crowd parts={GREEK} units={G} max={1100} /><Crowd parts={PERSIAN} units={P} max={P_COLS * P_ROWS} /></> : null}
    {inS(f, "ARROW") ? <Arrows f={f} mode="volley" /> : null}
    {inS(f, "LAST") ? <Arrows f={f} mode="hill" /> : null}
  </>);
};
// keep the directional light's target (and its shadow frustum) on the action
const TargetFix: React.FC<{ focus: THREE.Vector3 }> = ({ focus }) => {
  const { scene } = useThree();
  scene.traverse((o) => { if ((o as THREE.DirectionalLight).isDirectionalLight) { const l = o as THREE.DirectionalLight; l.target.position.copy(focus); l.target.updateMatrixWorld(); if (!l.target.parent) scene.add(l.target); } });
  return null;
};

// ================================================================= AEGEAN MAP
const MW = 100;
const mapDims = () => ({ D: MW * (DATA.img!.height / DATA.img!.width) });
const lonlatUV = (lon: number, lat: number) => {
  const a = DATA.aeg, X = (lon + 180) / 360 * 2 ** a.z * 256, Y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** a.z * 256;
  return [(X - a.mx0) / (a.mx1 - a.mx0), (Y - a.my0) / (a.my1 - a.my0)];
};
const mapH = (u: number, v: number) => {
  const a = DATA.aeg, H = DATA.aegH!, gx = cl(u) * (a.w - 1), gy = cl(v) * (a.h - 1), i = Math.min(a.w - 2, Math.floor(gx)), j = Math.min(a.h - 2, Math.floor(gy)), s = gx - i, t = gy - j;
  const e = (H[j * a.w + i] * (1 - s) + H[j * a.w + i + 1] * s) * (1 - t) + (H[(j + 1) * a.w + i] * (1 - s) + H[(j + 1) * a.w + i + 1] * s) * t;
  return Math.max(-0.05, e * 0.0016);
};
const uvW = (u: number, v: number, lift = 0) => { const D = mapDims().D; return V3((u - 0.5) * MW, mapH(u, v) + lift, (v - 0.5) * D); };
const llW = (lon: number, lat: number, lift = 0) => { const [u, v] = lonlatUV(lon, lat); return uvW(u, v, lift); };
const PLACES: { n: string; ll: [number, number]; dx: number; dy: number; big?: boolean; c?: string }[] = [
  { n: "", ll: [22.537, 38.797], dx: 0, dy: 0, big: true, c: "#7A1A12" },
  { n: "artemisium", ll: [23.23, 39.02], dx: 22, dy: -14 },
  { n: "athens", ll: [23.727, 37.984], dx: 20, dy: 10 },
  { n: "sparta", ll: [22.43, 37.075], dx: 20, dy: 10 },
  { n: "salamis", ll: [23.49, 37.93], dx: -150, dy: 36 },
  { n: "hellespont", ll: [26.40, 40.20], dx: -210, dy: 40 },
];
let MAP_TEX: THREE.CanvasTexture | null = null;
const mapTex = () => {
  if (MAP_TEX) return MAP_TEX;
  const img = DATA.img!, c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0); const S = c.width;
  const at = (lon: number, lat: number) => { const [u, v] = lonlatUV(lon, lat); return [u * c.width, v * c.height]; };
  g.textAlign = "center"; g.fillStyle = "rgba(70,52,34,0.55)";
  const region = (t: string, lon: number, lat: number, size: number, sp = 10) => { const [x, y] = at(lon, lat); g.font = `${size}px 'IM Fell English SC', serif`; (g as any).letterSpacing = `${sp}px`; g.fillText(t, x, y); };
  region("thrace", 25.3, 41.15, 46); region("macedonia", 22.1, 40.95, 46); region("thessaly", 22.0, 39.45, 42); region("aegean sea", 25.0, 38.9, 58, 16);
  region("peloponnese", 22.1, 37.55, 40); region("asia", 26.75, 39.5, 44, 12); region("euboea", 23.75, 38.62, 30, 6); region("attica", 23.95, 38.25, 30, 6);
  (g as any).letterSpacing = "0px";
  PLACES.forEach((p) => { const [x, y] = at(...p.ll);
    g.fillStyle = p.c ?? "#2C1E12"; g.beginPath(); g.arc(x, y, p.big ? 11 : 8, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#F3E7CC"; g.lineWidth = 3; g.stroke();
    g.font = `${p.big ? 60 : 46}px 'IM Fell English SC', serif`; g.textAlign = "left"; g.lineWidth = 9; g.strokeStyle = "rgba(240,229,203,0.85)"; g.strokeText(p.n, x + p.dx, y + p.dy); g.fillStyle = p.c ?? "#2C1E12"; g.fillText(p.n, x + p.dx, y + p.dy); });
  // compass rose
  const [cx, cy] = [S * 0.86, c.height * 0.88]; g.strokeStyle = "rgba(60,44,28,0.75)"; g.fillStyle = "rgba(60,44,28,0.75)"; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, 70, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(cx, cy - 110); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 110); g.lineTo(cx - 16, cy); g.closePath(); g.fill();
  g.font = "44px 'IM Fell English SC', serif"; g.textAlign = "center"; g.fillText("n", cx, cy - 122);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (MAP_TEX = t);
};
let MAP_GEO: THREE.BufferGeometry | null = null;
const mapGeo = () => {
  if (MAP_GEO) return MAP_GEO; const a = DATA.aeg, D = mapDims().D, nx = a.w - 1, ny = a.h - 1;
  const g = new THREE.PlaneGeometry(MW, D, nx, ny); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = 1 - uv.getY(i); p.setY(i, mapH(u, v)); }
  g.computeVertexNormals(); return (MAP_GEO = g);
};
const routeW = (pts: number[][], lift: number) => { const a = DATA.aeg; return pts.map(([gx, gy]) => uvW(gx / (a.w - 1), gy / (a.h - 1), lift)); };
const Route: React.FC<{ pts: number[][]; prog: number; color: string; dashed?: boolean; r: number }> = ({ pts, prog, color, dashed, r }) => {
  const curve = React.useMemo(() => new THREE.CatmullRomCurve3(routeW(pts, 0.18), false, "centripetal"), [pts]);
  const geos = React.useMemo(() => {
    if (prog < 0.005) return [];
    if (!dashed) { const n = Math.max(4, Math.round(300 * prog)); const sub = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt((i / n) * prog)); return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), n * 2, r, 6, false)]; }
    const out: THREE.BufferGeometry[] = []; const L = 0.012;
    for (let s = 0; s < prog; s += L * 1.8) { const e = Math.min(prog, s + L); const sub = [0, 0.5, 1].map((k) => curve.getPointAt(lerp(s, e, k))); out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 4, r, 5, false)); }
    return out;
  }, [curve, prog, dashed, r]);
  const head = prog > 0.005 ? curve.getPointAt(Math.min(prog, 1)) : null;
  return (<>
    {geos.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={color} roughness={0.7} /></mesh>)}
    {head && prog < 0.999 ? <mesh position={head}><sphereGeometry args={[r * 2.4, 12, 10]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} /></mesh> : null}
  </>);
};
const Pulse: React.FC<{ at: THREE.Vector3; t: number; color: string; s?: number }> = ({ at, t, color, s = 1 }) => {
  const k = (t % 40) / 40;
  return (<group position={at}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}><ringGeometry args={[0.5 * s + k * 2.2 * s, 0.75 * s + k * 2.2 * s, 40]} /><meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.9} depthWrite={false} /></mesh>
  </group>);
};
const mapCam = (f: number): Cam => {
  const army = DATA.routes!.army, a = DATA.aeg;
  if (f >= SC.END[0]) { const t = sm(SC.END[0], SC.END[0] + 120, f); const th = llW(22.537, 38.797), sa = llW(23.49, 37.93), mid = th.clone().lerp(sa, 0.5);
    return { p: mid.clone().add(V3(0, lerp(70, 78, t), lerp(30, 27, t))), l: mid.clone().add(V3(0, 0, lerp(-3, -2, t))), fov: 38 }; }
  const t = loc(f, "MAP");
  const prog = armyProg(f); const curve = new THREE.CatmullRomCurve3(routeW(army, 0.18), false, "centripetal");
  const head = curve.getPointAt(cl(prog)), centre = V3(-6, 0, -12);
  const look0 = head.clone().lerp(centre, 0.4);
  const th = llW(22.537, 38.797);
  const dive = sm(206, 304, t);
  const l = look0.clone().lerp(th, dive);
  const off = V3(lerp(4, 0.5, dive), lerp(84, 8, dive ** 0.8), lerp(62, 11, dive ** 0.9));
  return { p: l.clone().add(off), l, fov: lerp(40, 46, dive) };
};
const armyProg = (f: number) => sm(SC.MAP[0] + 12, SC.MAP[0] + 180, f);
const fleetProg = (f: number) => sm(SC.MAP[0] + 150, SC.MAP[0] + 250, f);
const MapScene: React.FC<{ f: number }> = ({ f }) => {
  const { scene, camera, gl } = useThree();
  React.useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }, [gl]);
  scene.background = new THREE.Color("#2A2119"); scene.fog = new THREE.Fog("#2A2119", 120, 320);
  const c = mapCam(f), cam = camera as THREE.PerspectiveCamera; cam.position.copy(c.p); cam.lookAt(c.l); cam.fov = c.fov; cam.near = 0.05; cam.far = 1000; cam.updateProjectionMatrix();
  const end = f >= SC.END[0];
  const tex = mapTex(), geo = mapGeo(); const R = DATA.routes!;
  return (<>
    <hemisphereLight args={["#FFF6E6", "#6B5A44", 0.9]} />
    <directionalLight position={[-60, 90, -40]} intensity={1.6} color="#FFF1DA" />
    <mesh geometry={geo}><meshStandardMaterial map={tex} roughness={1} flatShading={false} /></mesh>
    <Route pts={R.army} prog={end ? 1 : armyProg(f)} color="#9E2418" r={0.32} />
    <Route pts={R.fleet} prog={end ? 1 : fleetProg(f)} color="#1F3A78" r={0.22} dashed />
    <MapLabel at={llW(22.537, 38.797, 0.6)} o={end ? 1 : sm(190, 205, loc(f, "MAP")) * (1 - sm(262, 280, loc(f, "MAP")))} />
    {!end && loc(f, "MAP") > 185 ? <Pulse at={llW(22.537, 38.797, 0.05)} t={f} color="#9E2418" /> : null}
    {end ? <><Pulse at={llW(23.49, 37.93, 0.05)} t={f} color="#C8902C" s={1.3} />
      <XMark at={llW(22.537, 38.797, 0.3)} /></> : null}
  </>);
};
const MTEX: { t?: THREE.Texture } = {};
const MapLabel: React.FC<{ at: THREE.Vector3; o: number }> = ({ at, o }) => {
  const tex = MTEX.t ?? (MTEX.t = (() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const g = c.getContext("2d")!;
    g.font = "100px 'IM Fell English SC', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "rgba(243,231,204,0.95)";
    g.strokeText("thermopyla\u200ce", 512, 80); g.fillStyle = "#7A1A12"; g.fillText("thermopyla\u200ce", 512, 80); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  if (o <= 0.01) return null;
  return <sprite position={at} scale={[0.3, 0.047, 1]} center={new THREE.Vector2(-0.03, 1.25)}><spriteMaterial map={tex} sizeAttenuation={false} depthTest={false} transparent opacity={o} /></sprite>;
};
const XMark: React.FC<{ at: THREE.Vector3 }> = ({ at }) => (<group position={at}>
  {[Math.PI / 4, -Math.PI / 4].map((r) => <mesh key={r} rotation={[-Math.PI / 2, 0, r]}><planeGeometry args={[2.6, 0.45]} /><meshBasicMaterial color="#7A1A12" side={THREE.DoubleSide} /></mesh>)}
</group>);

// ================================================================= OVERLAY TEXT
// every caption: visible ≥ 1.2 s + 0.25 s per word (checked in qa)
export const TXT: { s: number; e: number; t: string; big?: boolean; q?: string }[] = [
  { s: 0, e: 212, t: "everyone says 300 spartans.\nthere were 7,000 greeks…\nand it still wasn’t enough.", big: true },
  { s: 212, e: 394, t: "480 bc. persia invades greece.\narmy by land. fleet by sea." },
  { s: 394, e: 526, t: "the only road south:\none narrow pass. thermopylae." },
  { s: 526, e: 629, t: "leonidas of sparta holds it\nwith 7,000 men." },
  { s: 629, e: 728, t: "xerxes waits 4 days.\nthen he attacks." },
  { s: 728, e: 863, t: "a spartan, dienekes, is warned:\npersian arrows will hide the sun." },
  { s: 863, e: 969, t: "“good,” he says.\n“then we fight in the shade.”", q: "herodotus 7.226" },
  { s: 969, e: 1077, t: "two days. wave after wave\nbreaks on their shields." },
  { s: 1077, e: 1193, t: "then a local, ephialtes, shows\nxerxes a mountain path." },
  { s: 1193, e: 1283, t: "by dawn, persians are\nbehind the greeks." },
  { s: 1283, e: 1433, t: "most greeks leave. 300 spartans\nand 700 thespians stay." },
  { s: 1433, e: 1603, t: "their last stand: a small hill.\nthey fall… but they buy greece time." },
  { s: 1603, e: 1785, t: "weeks later, greece wins\nat salamis…\nand thermopylae becomes a legend." },
];
const BADGE = (f: number) => f < SC.MAP[0] ? "battle #1 · thermopylae · 480 bc" : f < SC.EST[0] ? "480 bc" : f < SC.ARROW[0] ? "thermopylae · the “hot gates”" : f < SC.NIGHT[0] ? (f < SC.CLASH[0] ? "day 1" : "day 1 – 2") : f < SC.DAWN[0] ? "night" : f < SC.END[0] ? "day 3" : "september 480 bc";
const shadowTxt = "0 3px 18px rgba(12,10,8,0.75), 0 0 2px rgba(12,10,8,0.6)";
const Caption: React.FC<{ f: number }> = ({ f }) => (<>{TXT.map((x, i) => {
  const o = x.s === 0 ? 1 - sm(x.e - 4, x.e, f) : sm(x.s, x.s + 4, f) * (1 - (x.e >= THERMO_T ? 0 : sm(x.e - 4, x.e, f)));
  if (o <= 0.01) return null;
  return (<div key={i} style={{ position: "absolute", top: x.big ? 300 : 330, left: 50, right: 50, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: x.big ? 74 : 62, lineHeight: 1.12, color: "#FFFFFF", textShadow: shadowTxt, whiteSpace: "pre-line" }}>{x.t}</div>
    {x.q ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 40, color: "#EADFC8", marginTop: 14, textShadow: shadowTxt }}>— {x.q}</div> : null}
  </div>);
})}</>);
const CTA: React.FC<{ f: number }> = ({ f }) => { const o = sm(1696, 1706, f); if (o <= 0) return null;
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 960, textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 14}px)`, padding: "16px 10px", background: "radial-gradient(ellipse at center, rgba(12,10,8,0.55) 0%, rgba(12,10,8,0) 72%)" }}>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 56, color: "#FFE3A6", textShadow: shadowTxt, lineHeight: 1.15 }}>send this to someone<br />who would have stayed ↗</div>
  </div>); };

export const Thermo: React.FC<{ still?: number }> = ({ still }) => {
  useSerif(); const ok = useThermoData();
  const fr = useCurrentFrame(), f = still ?? fr;
  const isMap = inS(f, "MAP") || inS(f, "END");
  const flash = Math.max(1 - sm(SC.EST[0], SC.EST[0] + 14, f), 0) * sm(SC.EST[0] - 16, SC.EST[0], f) + (1 - sm(SC.MAP[0], SC.MAP[0] + 10, f)) * sm(SC.MAP[0] - 8, SC.MAP[0], f) * 0.8
    + (1 - sm(SC.END[0], SC.END[0] + 10, f)) * sm(SC.END[0] - 8, SC.END[0], f) * 0.8 + (1 - sm(SC.NIGHT[0], SC.NIGHT[0] + 8, f)) * sm(SC.NIGHT[0] - 8, SC.NIGHT[0], f) * 0.9
    + (1 - sm(SC.DAWN[0], SC.DAWN[0] + 8, f)) * sm(SC.DAWN[0] - 8, SC.DAWN[0], f) * 0.9;
  const flashCol = inS(f, "NIGHT") || (f >= SC.NIGHT[0] - 8 && f < SC.NIGHT[0] + 8) || (f >= SC.DAWN[0] - 8 && f < SC.DAWN[0] + 8) ? "0,0,0" : "246,238,222";
  return (<AbsoluteFill style={{ background: "#2A2119" }}>
    {ok ? <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.3, far: 40000 }} gl={{ antialias: true }}>
      {isMap ? <MapScene f={f} /> : <PassScene f={f} />}
    </ThreeCanvas> : null}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,9,8,0.84) 0%, rgba(10,9,8,0.6) 17%, rgba(10,9,8,0.0) 33%, rgba(10,9,8,0) 80%, rgba(10,9,8,0.45) 100%)" }} />
    <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: FELL, fontSize: 46, letterSpacing: 4, color: "#EADFC8", textShadow: shadowTxt }}>{BADGE(f)}</div>
    <Caption f={f} /><CTA f={f} />
    {ok && DEBUG ? <div style={{ position: "absolute", bottom: 40, left: 20, color: "#ff0", fontSize: 26, background: "#000a", whiteSpace: "pre" }}>{[-60, -30, 0].map((x) => `x${x} zc${zc(x).toFixed(0)} ` + [-40, -25, -12, -6, 0, 10].map((dd) => `${dd}:${hPass(x, zc(x) + dd).toFixed(1)}/${hBase(x, zc(x) + dd).toFixed(1)}`).join(" ")).join("\n")}</div> : null}
    {flash > 0.005 ? <AbsoluteFill style={{ background: `rgba(${flashCol},${cl(flash)})` }} /> : null}
  </AbsoluteFill>);
};
export const ThermoCover: React.FC = () => <Thermo still={60} />;
