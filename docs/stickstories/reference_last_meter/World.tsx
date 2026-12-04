import React from "react";
import { random } from "remotion";

// ================================================================ stickstories 3D-correct street world
// Everything is placed in metres on a real ground plane and projected (one-point perspective),
// so cars sit on the road, trees on the sidewalk, buildings behind the sidewalk, and sizes shrink correctly.
export const V = { VX: 540, HY: 1040, F: 1150, HC: 1.6 };
export type Cam3 = { x: number; z: number };
type P2 = [number, number];
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mixH = (a: string, b: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = cl(t, 0, 1);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
export const pj = (c: Cam3, X: number, Y: number, Z: number): P2 => { const z = Math.max(0.3, Z - c.z); return [V.VX + ((X - c.x) * V.F) / z, V.HY + ((V.HC - Y) * V.F) / z]; };
export const ppm = (c: Cam3, Z: number) => V.F / Math.max(0.3, Z - c.z);
export const at = (c: Cam3, X: number, Z: number) => { const [x, y] = pj(c, X, 0, Z); return { x, y, k: ppm(c, Z) }; };
export const personS = (k: number) => (1.75 * k) / 470;
export const dogS = (k: number) => (0.62 * k) / 194;
export const deerS = (k: number) => (1.9 * k) / 350;
const PP = (c: Cam3, v: number[][]) => v.map(([x, y, z]) => pj(c, x, y, z)).map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
export const ROAD = 3.6, FAC = 7.2, ZF = 160;
export type Fog = (col: string, Z: number) => string;
export type Item = { Z: number; el: React.ReactNode };

// ---------------------------------------------------------------- props
export const STree: React.FC<{ c: Cam3; X: number; Z: number; f: number; fog: Fog; big?: number; seed: string; autumn?: boolean }> = ({ c, X, Z, f, fog, big = 0, seed, autumn }) => {
  if (Z - c.z < 0.7) return null;
  const k = ppm(c, Z), [bx, by] = pj(c, X, 0, Z), sw = Math.sin(f / 45 + X + Z) * 0.8;
  const base = autumn ? ["#C8743A", "#D8923A", "#B85A2E"] : ["#5E8E4E", "#6A9A56", "#567E48"];
  const g1 = fog(base[Math.floor(random(`${seed}c`) * 3)], Z), g2 = fog(autumn ? "#E8B050" : "#86B46A", Z), g0 = fog(autumn ? "#9A4A26" : "#456E3E", Z), tr = fog("#5A4434", Z);
  const R = (1.2 + big * 0.55) * k, cy = by - (3.9 + big * 0.9) * k;
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={1.0 * k} ry={0.2 * k} fill="#000" opacity={0.18} />
      <path d={`M${bx - 0.14 * k} ${by} L${bx - 0.09 * k} ${by - 3 * k} L${bx + 0.09 * k} ${by - 3 * k} L${bx + 0.14 * k} ${by} Z`} fill={tr} />
      <g transform={`rotate(${sw} ${bx} ${by - 2.6 * k})`}>
        <circle cx={bx} cy={cy + 0.3 * R} r={R} fill={g0} />
        <circle cx={bx - 0.62 * R} cy={cy + 0.35 * R} r={0.72 * R} fill={g1} />
        <circle cx={bx + 0.62 * R} cy={cy + 0.3 * R} r={0.75 * R} fill={g1} />
        <circle cx={bx} cy={cy - 0.25 * R} r={0.86 * R} fill={g1} />
        <circle cx={bx - 0.28 * R} cy={cy - 0.48 * R} r={0.42 * R} fill={g2} opacity={0.75} />
        <circle cx={bx + 0.45 * R} cy={cy + 0.05 * R} r={0.3 * R} fill={g2} opacity={0.5} />
      </g>
    </g>
  );
};
export const Lamp: React.FC<{ c: Cam3; X: number; Z: number; fog: Fog; on?: number; lean?: number }> = ({ c, X, Z, fog, on = 0, lean = 0 }) => {
  if (Z - c.z < 0.7) return null;
  const k = ppm(c, Z), s = Math.sign(X), [bx, by] = pj(c, X, 0, Z), col = fog("#3A3E48", Z), top = by - 5.4 * k, ax = bx - s * 1.0 * k;
  return (
    <g transform={`rotate(${lean} ${bx} ${by})`}>
      <rect x={bx - 0.07 * k} y={top} width={0.14 * k} height={5.4 * k} fill={col} />
      <rect x={bx - 0.12 * k} y={by - 0.6 * k} width={0.24 * k} height={0.6 * k} fill={col} />
      <path d={`M${bx} ${top + 0.1 * k} Q${bx - s * 0.5 * k} ${top - 0.45 * k} ${ax} ${top - 0.05 * k}`} stroke={col} strokeWidth={0.09 * k} fill="none" />
      {on > 0 && <circle cx={ax} cy={top + 0.1 * k} r={2.4 * k} fill="url(#lampglow)" opacity={on} />}
      <path d={`M${ax - 0.32 * k} ${top + 0.05 * k} L${ax + 0.32 * k} ${top + 0.05 * k} L${ax + 0.18 * k} ${top - 0.12 * k} L${ax - 0.18 * k} ${top - 0.12 * k} Z`} fill={col} />
      <ellipse cx={ax} cy={top + 0.07 * k} rx={0.2 * k} ry={0.05 * k} fill={on > 0 ? "#FFE9A8" : fog("#D8D8C8", Z)} />
    </g>
  );
};
export const TrafficLight: React.FC<{ c: Cam3; X: number; Z: number; fog: Fog; f: number }> = ({ c, X, Z, fog, f }) => {
  const k = ppm(c, Z), [bx, by] = pj(c, X, 0, Z), col = fog("#2E323C", Z), ph = Math.floor(f / 60) % 3;
  return (
    <g>
      <rect x={bx - 0.07 * k} y={by - 3.4 * k} width={0.14 * k} height={3.4 * k} fill={col} />
      <rect x={bx - 0.22 * k} y={by - 4.4 * k} width={0.44 * k} height={1.1 * k} rx={0.1 * k} fill={col} />
      {["#E8453A", "#F2C14A", "#4AD07A"].map((cc, i) => <circle key={i} cx={bx} cy={by - (4.22 - i * 0.34) * k} r={0.12 * k} fill={i === ph ? cc : mixH(cc, "#1A1A20", 0.7)} />)}
    </g>
  );
};
export const Hydrant: React.FC<{ c: Cam3; X: number; Z: number; fog: Fog }> = ({ c, X, Z, fog }) => {
  const k = ppm(c, Z), [bx, by] = pj(c, X, 0, Z), col = fog("#C8423B", Z);
  return <g><rect x={bx - 0.13 * k} y={by - 0.6 * k} width={0.26 * k} height={0.6 * k} rx={0.05 * k} fill={col} /><ellipse cx={bx} cy={by - 0.62 * k} rx={0.16 * k} ry={0.08 * k} fill={col} /><rect x={bx - 0.22 * k} y={by - 0.42 * k} width={0.44 * k} height={0.1 * k} fill={col} /></g>;
};
export const Bench: React.FC<{ c: Cam3; X: number; Z: number; fog: Fog }> = ({ c, X, Z, fog }) => {
  const k = ppm(c, Z), [bx, by] = pj(c, X, 0, Z), w = fog("#7A5236", Z), m = fog("#2E2A2E", Z);
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={1.0 * k} ry={0.12 * k} fill="#000" opacity={0.18} />
      {[-0.75, 0.75].map((d) => <rect key={d} x={bx + d * k - 0.04 * k} y={by - 0.9 * k} width={0.08 * k} height={0.9 * k} fill={m} />)}
      <rect x={bx - 0.9 * k} y={by - 0.48 * k} width={1.8 * k} height={0.08 * k} rx={0.02 * k} fill={w} />
      <rect x={bx - 0.9 * k} y={by - 0.56 * k} width={1.8 * k} height={0.06 * k} rx={0.02 * k} fill={mixH("#7A5236", "#FFFFFF", 0.15)} />
      {[0.68, 0.8].map((y) => <rect key={y} x={bx - 0.9 * k} y={by - y * k - 0.07 * k} width={1.8 * k} height={0.08 * k} rx={0.02 * k} fill={w} />)}
    </g>
  );
};
// detailed car seen from behind; 260 units wide = 1.8 m
export const CarRear: React.FC<{ x: number; y: number; s: number; color: string; rust?: number; convertible?: boolean; moss?: number }> = ({ x, y, s, color, rust = 0, convertible, moss = 0 }) => {
  const body = mixH(color, "#7A4A2E", rust), dark = mixH(body, "#000000", 0.32), lite = mixH(body, "#FFFFFF", 0.28);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={160} ry={18} fill="#000" opacity={0.32} />
      <rect x={-124} y={-48} width={42} height={50} rx={12} fill="#16161C" /><rect x={82} y={-48} width={42} height={50} rx={12} fill="#16161C" />
      <path d="M-134 -34 Q-138 -98 -118 -114 L118 -114 Q138 -98 134 -34 Q132 -20 116 -18 L-116 -18 Q-132 -20 -134 -34 Z" fill={body} />
      <path d="M-128 -62 Q0 -56 128 -62" stroke={lite} strokeWidth={3} fill="none" opacity={0.55} />
      <rect x={-130} y={-42} width={260} height={20} rx={9} fill={dark} />
      <rect x={-34} y={-78} width={68} height={20} rx={3} fill="#EDE8DC" /><rect x={-26} y={-72} width={52} height={8} rx={2} fill="#8A8A94" />
      <path d="M-126 -104 L-80 -104 L-82 -82 L-128 -84 Z" fill="#D8323A" /><path d="M126 -104 L80 -104 L82 -82 L128 -84 Z" fill="#D8323A" />
      <path d="M-120 -100 L-96 -100" stroke="#FFB0A0" strokeWidth={4} /><path d="M120 -100 L96 -100" stroke="#FFB0A0" strokeWidth={4} />
      <path d="M-104 -114 L104 -114" stroke={dark} strokeWidth={3} />
      <ellipse cx={-142} cy={-118} rx={12} ry={8} fill={dark} /><ellipse cx={142} cy={-118} rx={12} ry={8} fill={dark} />
      {convertible ? (
        <g>
          <path d="M-100 -114 L-84 -168 L84 -168 L100 -114" stroke={dark} strokeWidth={7} fill="#CFE6FF" fillOpacity={0.25} strokeLinejoin="round" />
          <rect x={-66} y={-154} width={38} height={40} rx={12} fill="#3A2A2E" /><rect x={28} y={-154} width={38} height={40} rx={12} fill="#3A2A2E" />
          <path d="M-60 -150 L-36 -150" stroke="#5A4448" strokeWidth={4} /><path d="M34 -150 L58 -150" stroke="#5A4448" strokeWidth={4} />
        </g>
      ) : (
        <g>
          <path d="M-108 -114 Q-100 -180 -66 -186 L66 -186 Q100 -180 108 -114 Z" fill={body} />
          <path d="M-88 -120 Q-82 -168 -58 -173 L58 -173 Q82 -168 88 -120 Z" fill="#2E3644" />
          <path d="M-62 -168 L-22 -168 L-52 -126 L-76 -126 Z" fill="#FFFFFF" opacity={0.13} />
          <path d="M-66 -186 L66 -186" stroke={lite} strokeWidth={3} opacity={0.6} />
        </g>
      )}
      {rust > 0.3 && [[-80, -60], [60, -90], [100, -50]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={14} ry={9} fill="#6A3A22" opacity={0.6} />)}
      {moss > 0 && <g>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-140 + i * 25} 0 q${4} ${-30 * moss} ${10} ${-46 * moss * (0.6 + 0.4 * ((i * 7) % 3) / 2)} q4 ${30 * moss} 8 ${46 * moss}`} fill="#5E8A4A" />)}</g>}
    </g>
  );
};
// fox curled up asleep, line-art family (~280 units long ≈ 0.9 m)
export const FoxCurl: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const br = 1 + Math.sin(f / 24) * 0.03, ear = f % 110 < 5 ? -14 : 0, tw = Math.sin(f / 30) * 3;
  const O = { stroke: "#F1E8D6", strokeWidth: 5, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={160} ry={16} fill="#000" opacity={0.25} />
      <g style={{ filter: "drop-shadow(0 0 2px rgba(20,14,24,0.9))" }}>
        <g transform={`scale(1,${br})`}>
          <path d="M-130 0 Q-150 -120 -30 -132 Q80 -138 118 -70 Q132 -30 112 0 Z" fill="#D9793C" {...O} />
          <path d="M-90 -102 Q-20 -128 60 -112" stroke="#E8955A" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
        <path d={`M-118 -20 Q-150 30 -40 26 Q80 26 132 ${-4 + tw} Q152 -22 124 -38 Q90 -2 -30 -2 Q-100 -2 -96 -40 Z`} fill="#D9793C" {...O} />
        <path d={`M104 ${2 + tw * 0.6} Q144 ${-6 + tw} 134 -32 Q120 -18 98 -10 Z`} fill="#FCFAF4" />
        <g transform="translate(64,-48)">
          <g transform={`rotate(${ear} -14 -38)`}><path d="M-30 -30 L-18 -78 L2 -34 Z" fill="#D9793C" {...O} /><path d="M-24 -38 L-18 -64 L-8 -40 Z" fill="#3A2A2A" /></g>
          <path d="M6 -34 L28 -76 L36 -30 Z" fill="#C8692E" {...O} />
          <path d="M-40 -6 Q-42 -46 0 -46 Q40 -46 50 -18 L92 2 Q96 14 80 16 L10 16 Q-36 16 -40 -6 Z" fill="#D9793C" {...O} />
          <path d="M20 4 L80 16 L10 18 Q-20 16 -24 0 Q0 10 20 4 Z" fill="#FCFAF4" />
          <ellipse cx={92} cy={6} rx={8} ry={6} fill="#141A2A" />
          <path d="M10 -20 q10 7 20 0" stroke="#141A2A" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      </g>
      {Math.floor(f / 45) % 2 === 0 && <text x={40} y={-150 - (f % 45) * 1.5} fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={50} fill="#FCFAF4" opacity={1 - (f % 45) / 45}>z</text>}
    </g>
  );
};

// ---------------------------------------------------------------- street world
type Seg = { z0: number; z1: number; h: number; col: string; door: number; i: number };
const makeSegs = (seed: string, pal: string[]) => {
  const out: Seg[] = []; let z = 1.2, i = 0;
  while (z < ZF) { const L = 10 + random(`${seed}L${i}`) * 9; out.push({ z0: z, z1: z + L, h: 12 + random(`${seed}h${i}`) * 22, col: pal[Math.floor(random(`${seed}c${i}`) * pal.length)], door: random(`${seed}d${i}`), i }); z += L + (random(`${seed}g${i}`) < 0.15 ? 5 : 0.35); i++; }
  return out;
};
const PAL_L = ["#C89A84", "#D6B08C", "#BCA69A", "#CDAE92", "#C08E7C"], PAL_R = ["#8E9AAE", "#9CA4B2", "#A39A92", "#8C98A8", "#A69CA8"];
const AWN = ["#C8423B", "#3A7A9A", "#D8A040", "#5E8A4A", "#8A4A7A"];
const Facades: React.FC<{ c: Cam3; s: number; fog: Fog; wild: number; shops: boolean; lit: number; seed: string }> = ({ c, s, fog, wild, shops, lit, seed }) => {
  const X = s * FAC, zmin = c.z + 0.45, els: React.ReactNode[] = [];
  const segs = makeSegs(seed, s < 0 ? PAL_L : PAL_R);
  for (const g of [...segs].reverse()) {
    if (g.z1 < zmin) continue;
    const z0 = Math.max(g.z0, zmin), zm = Math.max(zmin + 2, (g.z0 + g.z1) / 2), key = `${seed}${g.i}`;
    const base = wild ? mixH(g.col, "#8A9488", 0.42 * wild) : g.col;
    const col = fog(base, zm), dark = fog(mixH(base, "#1E1A24", 0.3), zm), glass = fog(mixH(base, "#DCE8F4", 0.5), zm), gf = fog(mixH(base, "#2A2430", 0.18), zm), litC = fog("#FFD58A", zm);
    if (g.z0 >= zmin) els.push(<polygon key={`e${key}`} points={PP(c, [[X, 0, g.z0], [X, g.h, g.z0], [s * (FAC + 14), g.h, g.z0], [s * (FAC + 14), 0, g.z0]])} fill={dark} />);
    els.push(<polygon key={`f${key}`} points={PP(c, [[X, 0, z0], [X, g.h, z0], [X, g.h, g.z1], [X, 0, g.z1]])} fill={col} />);
    els.push(<polygon key={`g${key}`} points={PP(c, [[X, 0, z0], [X, 4, z0], [X, 4, g.z1], [X, 0, g.z1]])} fill={gf} />);
    els.push(<polygon key={`c${key}`} points={PP(c, [[X, g.h - 0.8, z0], [X, g.h, z0], [X, g.h, g.z1], [X, g.h - 0.8, g.z1]])} fill={dark} />);
    els.push(<polygon key={`b${key}`} points={PP(c, [[X, 4, z0], [X, 4.3, z0], [X, 4.3, g.z1], [X, 4, g.z1]])} fill={dark} />);
    for (let zz = g.z0 + 1.2, j = 0; zz + 1.3 < g.z1 - 0.5; zz += 2.7, j++) {
      if (zz < zmin + 0.3) continue;
      const w = pj(c, X, 6, zz + 1.3)[0] - pj(c, X, 6, zz)[0];
      if (Math.abs(w) < 1.2) continue;
      for (let y0 = 5.0, r = 0; y0 + 1.8 < g.h - 1.1; y0 += 3.2, r++) {
        const rk = random(`${key}w${j}-${r}`), on = rk < lit, broken = wild > 0 && rk > 1 - 0.45 * wild;
        els.push(<polygon key={`w${key}${j}${r}`} points={PP(c, [[X, y0, zz], [X, y0 + 1.8, zz], [X, y0 + 1.8, zz + 1.3], [X, y0, zz + 1.3]])} fill={broken ? fog("#2A2C30", zm) : on ? litC : glass} />);
        els.push(<polygon key={`s${key}${j}${r}`} points={PP(c, [[X, y0 - 0.16, zz - 0.1], [X, y0, zz - 0.1], [X, y0, zz + 1.4], [X, y0 - 0.16, zz + 1.4]])} fill={dark} />);
      }
    }
    if (shops) {
      for (let zz = g.z0 + 0.8, j = 0; zz + 3 < g.z1 - 0.4; zz += 4.2, j++) {
        if (zz < zmin) continue;
        const a = AWN[(g.i + j) % AWN.length];
        els.push(<polygon key={`sh${key}${j}`} points={PP(c, [[X, 0.3, zz], [X, 3.0, zz], [X, 3.0, zz + 3], [X, 0.3, zz + 3]])} fill={fog("#F6D8A8", zm)} />);
        els.push(<polygon key={`sd${key}${j}`} points={PP(c, [[X, 0.3, zz + 1.1], [X, 2.4, zz + 1.1], [X, 2.4, zz + 1.9], [X, 0.3, zz + 1.9]])} fill={fog("#E8B878", zm)} />);
        els.push(<polygon key={`aw${key}${j}`} points={PP(c, [[X, 3.7, zz - 0.15], [s * (FAC - 1.2), 3.15, zz - 0.15], [s * (FAC - 1.2), 3.15, zz + 3.15], [X, 3.7, zz + 3.15]])} fill={fog(a, zm)} />);
        els.push(<polygon key={`al${key}${j}`} points={PP(c, [[s * (FAC - 1.2), 3.15, zz - 0.15], [s * (FAC - 1.2), 2.95, zz - 0.15], [s * (FAC - 1.2), 2.95, zz + 3.15], [s * (FAC - 1.2), 3.15, zz + 3.15]])} fill={fog(mixH(a, "#000000", 0.25), zm)} />);
      }
    } else {
      const zz = g.z0 + 2 + g.door * (g.z1 - g.z0 - 5);
      if (zz > zmin) els.push(<polygon key={`d${key}`} points={PP(c, [[X, 0, zz], [X, 2.5, zz], [X, 2.5, zz + 1.4], [X, 0, zz + 1.4]])} fill={fog("#5A3E2E", zm)} />);
    }
    if (wild > 0) {
      els.push(<polygon key={`m${key}`} points={PP(c, [[X, 0, z0], [X, 1.4 * wild, z0], [X, 0.9 * wild, g.z1], [X, 0, g.z1]])} fill={fog("#4E7A44", zm)} opacity={0.65} />);
      for (let v = 0; v < 3; v++) {
        const zz = g.z0 + 1 + random(`${key}v${v}`) * (g.z1 - g.z0 - 2), vh = g.h * (0.25 + 0.5 * random(`${key}vh${v}`)) * wild;
        if (zz < zmin + 0.5) continue;
        els.push(<polygon key={`v${key}${v}`} points={PP(c, [[X, 0, zz], [X, vh, zz], [X, vh, zz + 0.7], [X, 0, zz + 0.7]])} fill={fog("#3E6A3C", zz)} />);
        for (let l = 0; l < 6; l++) { const [lx, ly] = pj(c, X, vh * (l + 0.5) / 6, zz + 0.35 + (l % 2 ? 0.4 : -0.4)); els.push(<circle key={`l${key}${v}${l}`} cx={lx} cy={ly} r={0.45 * ppm(c, zz)} fill={fog("#5A8A4A", zz)} />); }
      }
    }
  }
  return <g>{els}</g>;
};
const Ground: React.FC<{ c: Cam3; f: number; fog: Fog; wild: number; fogC: string; shadeR: number; seed: string }> = ({ c, f, fog, wild, fogC, shadeR, seed }) => {
  const zn = c.z + 0.4, road = wild ? mixH("#55555F", "#66705E", wild) : "#55555F";
  const walkL = wild ? mixH("#B8ACA0", "#8A9478", wild) : "#B8ACA0", walkR = mixH(walkL, "#5A5868", shadeR);
  const els: React.ReactNode[] = [];
  els.push(<polygon key="road" points={PP(c, [[-ROAD, 0, zn], [ROAD, 0, zn], [ROAD, 0, ZF], [-ROAD, 0, ZF]])} fill={road} />);
  [-1, 1].forEach((s) => {
    els.push(<polygon key={`w${s}`} points={PP(c, [[s * ROAD, 0, zn], [s * FAC, 0, zn], [s * FAC, 0, ZF], [s * ROAD, 0, ZF]])} fill={s < 0 ? walkL : walkR} />);
    els.push(<polygon key={`k${s}`} points={PP(c, [[s * ROAD, 0, zn], [s * (ROAD + 0.22), 0, zn], [s * (ROAD + 0.22), 0, ZF], [s * ROAD, 0, ZF]])} fill={mixH(s < 0 ? walkL : walkR, "#FFFFFF", 0.25)} />);
    els.push(<polygon key={`kd${s}`} points={PP(c, [[s * (ROAD - 0.12), 0, zn], [s * ROAD, 0, zn], [s * ROAD, 0, ZF], [s * (ROAD - 0.12), 0, ZF]])} fill={mixH(road, "#000000", 0.3)} />);
    for (let z = Math.ceil(zn / 2.5) * 2.5; z < 70; z += 2.5) { const a = pj(c, s * (ROAD + 0.22), 0, z), b = pj(c, s * FAC, 0, z); els.push(<line key={`sl${s}${z}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={mixH(s < 0 ? walkL : walkR, "#000000", 0.12)} strokeWidth={Math.max(0.6, 0.03 * ppm(c, z))} />); }
  });
  for (let z = Math.ceil((zn + 0.5) / 6) * 6; z < ZF; z += 6) els.push(<polygon key={`d${z}`} points={PP(c, [[-0.08, 0, z], [0.08, 0, z], [0.08, 0, z + 3], [-0.08, 0, z + 3]])} fill="#E8E2C8" opacity={1 - 0.7 * wild} />);
  if (wild > 0) {
    for (let i = 0; i < 10; i++) {
      const X = -3 + random(`${seed}cx${i}`) * 6, Z = 4 + random(`${seed}cz${i}`) * 40; if (Z < zn + 0.5) continue;
      const pts = [0, 1, 2, 3].map((t) => pj(c, X + (t % 2 ? 0.5 : -0.3) * t * 0.6, 0, Z + t * 1.2)); const k = ppm(c, Z);
      els.push(<polyline key={`cr${i}`} points={pts.map((p) => p.join(",")).join(" ")} stroke="#3A3A3A" strokeWidth={Math.max(0.6, 0.04 * k)} fill="none" opacity={0.6} />);
    }
    for (let i = 0; i < 16; i++) { const X = -6.8 + random(`${seed}mx${i}`) * 13.6, Z = 3 + random(`${seed}mz${i}`) * 50; if (Z < zn + 0.5) continue; const [x, y] = pj(c, X, 0, Z), k = ppm(c, Z);
      if (Z - c.z > 7) els.push(<ellipse key={`ms${i}`} cx={x} cy={y} rx={1.1 * k} ry={0.2 * k} fill="#6E9A54" opacity={0.45 * wild} />); }
    for (let i = 0; i < 120; i++) { const X = -6.9 + random(`${seed}tx${i}`) * 13.8, Z = 2 + Math.pow(random(`${seed}tz${i}`), 1.6) * 50; if (Z < zn + 0.5) continue; const [x, y] = pj(c, X, 0, Z), k = ppm(c, Z), h = (0.25 + 0.35 * random(`${seed}th${i}`)) * k * wild, sw = Math.sin(f / 22 + i) * h * 0.15;
      els.push(<path key={`t${i}`} d={`M${x - 0.12 * k} ${y} Q${x - 0.05 * k + sw} ${y - h * 0.8} ${x + sw} ${y - h} Q${x + 0.03 * k} ${y - h * 0.5} ${x + 0.02 * k} ${y} Q${x + 0.1 * k} ${y - h * 0.6} ${x + 0.2 * k + sw} ${y - h * 0.75} Q${x + 0.16 * k} ${y - h * 0.3} ${x + 0.14 * k} ${y} Z`} fill={fog(i % 3 ? "#5E8A4A" : "#6E9A54", Z)} />);
      if (random(`${seed}fl${i}`) < 0.18) els.push(<circle key={`fl${i}`} cx={x + sw} cy={y - h} r={0.07 * k} fill={["#F5C451", "#F2A6B8", "#FCFAF4", "#B8A0E8"][i % 4]} />); }
  }
  els.push(<rect key="hfog" x={-200} y={V.HY - 6} width={1500} height={220} fill={`url(#gfog${seed})`} />);
  return <g><defs><linearGradient id={`gfog${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={fogC} stopOpacity={0.95} /><stop offset="1" stopColor={fogC} stopOpacity={0} /></linearGradient></defs>{els}</g>;
};
export const Backdrop: React.FC<{ fogC: string; color: string; ruin?: number; seed: string; hMin?: number; hMax?: number }> = ({ fogC, color, ruin = 0, seed, hMin = 140, hMax = 560 }) => {
  const els: React.ReactNode[] = []; let x = V.VX - 560, i = 0;
  while (x < V.VX + 560) {
    const w = 40 + random(`${seed}w${i}`) * 70, h = hMin + random(`${seed}h${i}`) * (hMax - hMin), top = V.HY + 10 - h, col = mixH(color, fogC, 0.25 + 0.4 * random(`${seed}f${i}`));
    const d = ruin > 0.2 ? `M${x} ${V.HY + 10} L${x} ${top + 30} L${x + w * 0.3} ${top + 8} L${x + w * 0.5} ${top + 40} L${x + w * 0.75} ${top} L${x + w} ${top + 26} L${x + w} ${V.HY + 10} Z` : `M${x} ${V.HY + 10} L${x} ${top} L${x + w} ${top} L${x + w} ${V.HY + 10} Z`;
    els.push(<path key={i} d={d} fill={col} />);
    if (random(`${seed}a${i}`) > 0.8 && ruin < 0.2) els.push(<rect key={`a${i}`} x={x + w * 0.45} y={top - 40} width={4} height={40} fill={col} />);
    x += w + 2; i++;
  }
  return <g>{els}</g>;
};
export const StreetWorld: React.FC<{ c: Cam3; f: number; wild?: number; shops?: boolean; lit?: number; items?: Item[]; sky: [string, string, string]; fogC: string; seed: string; sun?: [number, number]; trees?: boolean; lamps?: number; autumn?: boolean }> =
  ({ c, f, wild = 0, shops = false, lit = 0, items = [], sky, fogC, seed, sun = [V.VX + 30, V.HY - 170], trees = true, lamps = 0, autumn }) => {
    const fog: Fog = (col, Z) => mixH(col, fogC, cl((Z - c.z - 6) / 120, 0, 0.82));
    const all: Item[] = [...items];
    if (trees) for (let z = 7; z < 120; z += 12) [-1, 1].forEach((s, si) => { const Z = z + si * 6; if (Z - c.z > 0.7) all.push({ Z, el: <STree key={`tr${s}${z}`} c={c} X={s * 5.5} Z={Z} f={f} fog={fog} big={wild * 0.7} seed={`${seed}${s}${z}`} autumn={autumn} /> }); });
    for (let z = 12; z < 140; z += 18) [-1, 1].forEach((s, si) => { const Z = z + si * 9; if (Z - c.z > 0.7) all.push({ Z, el: <Lamp key={`lp${s}${z}`} c={c} X={s * 4.0} Z={Z} fog={fog} on={lamps} lean={wild > 0.5 && random(`${seed}ln${z}${s}`) < 0.3 ? s * 4 : 0} /> }); });
    all.sort((a, b) => b.Z - a.Z);
    return (
      <g>
        <defs>
          <linearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="0.6" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} /></linearGradient>
          <radialGradient id={`sun${seed}`}><stop offset="0" stopColor="#FFF1C8" stopOpacity={0.95} /><stop offset="0.3" stopColor="#FFE2A0" stopOpacity={0.4} /><stop offset="1" stopColor="#FFE2A0" stopOpacity={0} /></radialGradient>
          <radialGradient id="lampglow"><stop offset="0" stopColor="#FFD58A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-300} y={-300} width={1700} height={2600} fill={`url(#sky${seed})`} />
        <circle cx={sun[0]} cy={sun[1]} r={420} fill={`url(#sun${seed})`} /><circle cx={sun[0]} cy={sun[1]} r={64} fill="#FFF1C8" opacity={0.9} />
        <Backdrop fogC={fogC} color={wild ? "#8A9890" : "#A89CB4"} ruin={wild} seed={`${seed}bd`} />
        <Ground c={c} f={f} fog={fog} wild={wild} fogC={fogC} shadeR={0.28} seed={seed} />
        <Facades c={c} s={-1} fog={fog} wild={wild} shops={shops} lit={lit} seed={`${seed}L`} />
        <Facades c={c} s={1} fog={(col, Z) => fog(mixH(col, "#4A4A60", 0.15), Z)} wild={wild} shops={shops} lit={lit} seed={`${seed}R`} />
        {all.map((it, i) => <g key={i}>{it.el}</g>)}
      </g>
    );
  };
// park world: lawn ground plane, path, tree rows, distant skyline (no trees on roofs)
export const ParkWorld: React.FC<{ c: Cam3; f: number; items?: Item[]; fogC: string; sky: [string, string, string]; seed: string }> = ({ c, f, items = [], fogC, sky, seed }) => {
  const fog: Fog = (col, Z) => mixH(col, fogC, cl((Z - c.z - 6) / 90, 0, 0.85));
  const zn = c.z + 0.4, all: Item[] = [...items];
  const TREES: [number, number][] = [[-5.5, 9], [5, 12], [-8, 17], [7.5, 21], [-4, 27], [3.8, 31], [-9, 34], [9, 38], [-2.5, 44], [6, 48]];
  TREES.forEach(([X, Z], i) => all.push({ Z, el: <STree key={`pt${i}`} c={c} X={X} Z={Z} f={f} fog={fog} big={0.6} seed={`${seed}p${i}`} /> }));
  for (let X = -30; X <= 30; X += 3.2) all.push({ Z: 58 + (Math.abs(X) % 5), el: <STree key={`pl${X}`} c={c} X={X} Z={58 + (Math.abs(X) % 5)} f={f} fog={fog} big={0.9} seed={`${seed}l${X}`} /> });
  all.push({ Z: 14, el: <Lamp key="pl1" c={c} X={1.6} Z={14} fog={fog} /> }, { Z: 30, el: <Lamp key="pl2" c={c} X={-1.6} Z={30} fog={fog} /> });
  all.sort((a, b) => b.Z - a.Z);
  const tufts: React.ReactNode[] = [];
  for (let i = 0; i < 140; i++) { const X = -12 + random(`${seed}tx${i}`) * 24, Z = 2 + Math.pow(random(`${seed}tz${i}`), 1.7) * 45; if (Z < zn + 0.5 || Math.abs(X) < 1.1) continue; const [x, y] = pj(c, X, 0, Z), k = ppm(c, Z), h = (0.2 + 0.25 * random(`${seed}th${i}`)) * k, sw = Math.sin(f / 22 + i) * h * 0.15;
    tufts.push(<path key={i} d={`M${x - 0.1 * k} ${y} Q${x + sw} ${y - h} ${x + sw * 1.4} ${y - h * 1.05} Q${x + 0.02 * k} ${y - h * 0.4} ${x + 0.1 * k} ${y} Z`} fill={fog(i % 2 ? "#5E8A4A" : "#6E9A54", Z)} />);
    if (random(`${seed}fl${i}`) < 0.22) tufts.push(<circle key={`f${i}`} cx={x + sw * 1.4} cy={y - h} r={0.06 * k} fill={["#F5C451", "#F2A6B8", "#FCFAF4", "#B8A0E8"][i % 4]} />); }
  return (
    <g>
      <defs><linearGradient id={`psky${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="0.6" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} /></linearGradient>
        <linearGradient id={`pg${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixH("#7EA05A", fogC, 0.55)} /><stop offset="0.3" stopColor="#7EA05A" /><stop offset="1" stopColor="#5E8A44" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1700} height={2600} fill={`url(#psky${seed})`} />
      <Backdrop fogC={fogC} color="#9AA6A8" ruin={0.6} seed={`${seed}bd`} hMin={120} hMax={420} />
      <rect x={-300} y={V.HY + 4} width={1700} height={1700} fill={`url(#pg${seed})`} />
      <polygon points={PP(c, [[-1.0, 0, zn], [1.0, 0, zn], [1.0, 0, 70], [-1.0, 0, 70]])} fill="#C8B898" opacity={0.85} />
      <polygon points={PP(c, [[-1.0, 0, zn], [-0.85, 0, zn], [-0.85, 0, 70], [-1.0, 0, 70]])} fill="#A8987A" opacity={0.85} />
      {tufts}
      {all.map((it, i) => <g key={i}>{it.el}</g>)}
    </g>
  );
};
