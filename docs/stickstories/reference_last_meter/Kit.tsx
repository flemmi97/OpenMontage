import React from "react";
import { random } from "remotion";

// ================================================================ stickstories premium kit
// Hand-built vector world: layered depth, light, and line-art animals in the same cream-line family as the stickman.
export const CREAM = "#F1E8D6", LINE = "#F1E8D6", FUR = "#E9DEC8", INK = "#141A2A";
const GLOW = "drop-shadow(0 0 7px rgba(255,214,150,0.35)) drop-shadow(0 0 2px rgba(20,14,24,0.9))";
export const mix = (a: string, b: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b), k = Math.max(0, Math.min(1, t));
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};

// ---------------------------------------------------------------- parallax camera
// depth 0 = sky (barely moves), 1 = foreground. cam = {x, y, z} (z = zoom, 1 = none)
export type CamT = { x: number; y: number; z: number };
export const Layer: React.FC<{ cam: CamT; d: number; children: React.ReactNode; W?: number; H?: number }> = ({ cam, d, children, W = 1080, H = 1920 }) => {
  const z = 1 + (cam.z - 1) * d, ox = W / 2, oy = H * 0.62;
  return <g transform={`translate(${-cam.x * d + ox - ox * z},${-cam.y * d + oy - oy * z}) scale(${z})`}>{children}</g>;
};

// ---------------------------------------------------------------- sky, sun, light
export const Sky: React.FC<{ top: string; mid: string; bot: string; id: string; H?: number }> = ({ top, mid, bot, id, H = 1920 }) => (
  <>
    <defs><linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.55" stopColor={mid} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
    <rect x={-600} y={-600} width={2400} height={H + 1200} fill={`url(#sky${id})`} />
  </>
);
export const Sun: React.FC<{ x: number; y: number; r?: number; color?: string; glow?: number }> = ({ x, y, r = 90, color = "#FFE7B0", glow = 1 }) => (
  <g>
    <defs><radialGradient id={`sg${x}${y}`}><stop offset="0" stopColor={color} stopOpacity={0.9 * glow} /><stop offset="0.35" stopColor={color} stopOpacity={0.35 * glow} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r * 5} fill={`url(#sg${x}${y})`} />
    <circle cx={x} cy={y} r={r} fill={color} />
  </g>
);
export const Stars: React.FC<{ f: number; n?: number; y1?: number; o?: number; seed?: string }> = ({ f, n = 120, y1 = 900, o = 1, seed = "st" }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={random(`${seed}x${i}`) * 1200 - 60} cy={random(`${seed}y${i}`) * y1} r={1.2 + random(`${seed}r${i}`) * 2.4} fill="#FFF6DA" opacity={0.45 + 0.55 * Math.sin(f / (6 + random(`${seed}t${i}`) * 10) + i)} />)}</g>
);
export const Fog: React.FC<{ y: number; h: number; color: string; o: number }> = ({ y, h, color, o }) => (
  <g opacity={o}>
    <defs><linearGradient id={`fog${y}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0} /><stop offset="0.5" stopColor={color} stopOpacity={1} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
    <rect x={-600} y={y - h / 2} width={2400} height={h} fill={`url(#fog${y})`} />
  </g>
);
export const Rays: React.FC<{ x: number; y: number; o: number; color?: string; f?: number }> = ({ x, y, o, color = "#FFE7B0", f = 0 }) => (
  <g opacity={o} style={{ mixBlendMode: "screen" }}>
    {[-38, -22, -8, 6, 20, 34].map((a, i) => { const w = 60 + (i % 3) * 30, r = ((a + Math.sin(f / 40 + i) * 2) * Math.PI) / 180;
      return <path key={i} d={`M${x} ${y} L${x + Math.sin(r - 0.04) * 2600} ${y + Math.cos(r - 0.04) * 2600} L${x + Math.sin(r + 0.04 + w / 2600) * 2600} ${y + Math.cos(r + 0.04 + w / 2600) * 2600} Z`} fill={color} opacity={0.08 + 0.05 * (i % 2)} />; })}
  </g>
);

// ---------------------------------------------------------------- city
// a row of flat buildings on a baseline; windows can be lit (fraction) and grow plants (green)
export const Skyline: React.FC<{ seed: string; y: number; n?: number; x0?: number; x1?: number; hMin: number; hMax: number; color: string; win?: string; lit?: number; litColor?: string; green?: number; ruin?: number; wMin?: number; wMax?: number; f?: number; out?: number }> =
  ({ seed, y, n = 10, x0 = -300, x1 = 1380, hMin, hMax, color, win, lit = 0, litColor = "#FFD27A", green = 0, ruin = 0, wMin = 110, wMax = 200, f = 0, out = 1 }) => {
    let x = x0; const B: React.ReactNode[] = []; let i = 0;
    while (x < x1 && i < n * 3) {
      const w = wMin + random(`${seed}w${i}`) * (wMax - wMin), h = hMin + random(`${seed}h${i}`) * (hMax - hMin), top = y - h;
      const roof = random(`${seed}r${i}`), cut = ruin * random(`${seed}c${i}`) * 0.35 * h;
      const path = ruin > 0.2 ? `M${x} ${y} L${x} ${top + cut} L${x + w * 0.3} ${top + cut + 25} L${x + w * 0.55} ${top + cut - 10} L${x + w * 0.8} ${top + cut + 30} L${x + w} ${top + cut + 8} L${x + w} ${y} Z` : `M${x} ${y} L${x} ${top} L${x + w} ${top} L${x + w} ${y} Z`;
      const cols = Math.max(2, Math.floor(w / 34)), rows = Math.max(2, Math.floor((h - cut - 30) / 46));
      B.push(<g key={i}>
        <path d={path} fill={color} />
        {roof > 0.7 && ruin < 0.2 && <rect x={x + w * 0.45} y={top - 40} width={6} height={40} fill={color} />}
        {roof > 0.5 && roof <= 0.7 && ruin < 0.2 && <rect x={x + w * 0.2} y={top - 22} width={w * 0.35} height={22} fill={color} />}
        {win && Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, cc) => {
          const k = `${seed}${i}-${r}-${cc}`, on = random(`l${k}`) < lit * (random(`o${k}`) < out ? 1 : 0);
          const wx = x + (w - cols * 34) / 2 + cc * 34 + 8, wy = top + cut + 26 + r * 46;
          return <rect key={k} x={wx} y={wy} width={18} height={26} rx={2} fill={on ? litColor : win} opacity={on ? 0.95 : 0.8} />;
        }))}
        {green > 0 && <g>
          <path d={`M${x + w * 0.08} ${y} q${w * 0.12} ${-h * green * 0.18} ${w * 0.02} ${-h * green * 0.32}`} stroke="#4E7A44" strokeWidth={5} fill="none" opacity={0.85} />
          <ellipse cx={x + w * 0.5} cy={y - 6} rx={w * 0.55 * green} ry={20 * green} fill="#4E7A44" opacity={0.9} />
          {green > 0.4 && <Tree x={x + w * (0.3 + 0.4 * random(`${seed}t${i}`))} y={top + cut + 6} s={0.35 + 0.3 * green} f={f} c={mix("#4E7A44", "#3E6A3C", random(`${seed}tc${i}`))} />}
        </g>}
      </g>);
      x += w + random(`${seed}g${i}`) * 14; i++;
    }
    return <g>{B}</g>;
  };
// a soft-edged tree; sways gently
export const Tree: React.FC<{ x: number; y: number; s: number; f?: number; c?: string; c2?: string; trunk?: string }> = ({ x, y, s, f = 0, c = "#4E8A4A", c2, trunk = "#5A4030" }) => {
  const sw = Math.sin(f / 40 + x * 0.01) * 2;
  const hi = c2 ?? mix(c.startsWith("#") ? c : "#4E8A4A", "#FFFFFF", 0.18);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-9 0 L-6 -120 L6 -120 L9 0 Z" fill={trunk} />
      <g transform={`rotate(${sw} 0 -120)`}>
        <circle cx={0} cy={-190} r={86} fill={c} /><circle cx={-62} cy={-140} r={60} fill={c} /><circle cx={62} cy={-142} r={64} fill={c} />
        <circle cx={-20} cy={-222} r={46} fill={hi} opacity={0.6} /><circle cx={36} cy={-170} r={34} fill={hi} opacity={0.35} />
      </g>
    </g>
  );
};
export const Bush: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#5A8A4A" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><circle cx={-40} cy={-26} r={40} fill={c} /><circle cx={10} cy={-40} r={50} fill={c} /><circle cx={56} cy={-24} r={36} fill={c} /><circle cx={0} cy={-56} r={22} fill={mix("#5A8A4A", "#FFFFFF", 0.2)} opacity={0.5} /></g>
);
export const Grass: React.FC<{ x0: number; x1: number; y: number; f: number; n?: number; h?: number; c?: string; seed?: string; flowers?: number }> = ({ x0, x1, y, f, n = 40, h = 40, c = "#6E9A54", seed = "gr", flowers = 0 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const x = x0 + (x1 - x0) * random(`${seed}${i}`), hh = h * (0.5 + random(`${seed}h${i}`)), sw = Math.sin(f / 22 + i) * 5;
    return <g key={i}><path d={`M${x - 6} ${y} Q${x + sw * 0.5} ${y - hh * 0.6} ${x + sw} ${y - hh} Q${x + 2} ${y - hh * 0.5} ${x + 6} ${y} Z`} fill={c} />
      {random(`${seed}f${i}`) < flowers && <circle cx={x + sw} cy={y - hh} r={6} fill={["#F5C451", "#F2A6B8", "#FCFAF4", "#B8A0E8"][i % 4]} />}</g>;
  })}</g>
);
// street in one-point perspective: road, sidewalks, centre dashes, kerb lines
export const Street: React.FC<{ vx: number; hy: number; y1?: number; road?: string; walk?: string; dash?: string; cracks?: number; green?: number; f?: number }> = ({ vx, hy, y1 = 1920, road = "#5A5A66", walk = "#8A8494", dash = "#E8E2C8", cracks = 0, green = 0, f = 0 }) => (
  <g>
    <path d={`M${vx - 40} ${hy} L${vx + 40} ${hy} L${1500} ${y1} L${-420} ${y1} Z`} fill={road} />
    <path d={`M${vx - 40} ${hy} L${-420} ${y1} L-600 ${y1} L-600 ${hy} Z`} fill={walk} /><path d={`M${vx + 40} ${hy} L${1500} ${y1} L1700 ${y1} L1700 ${hy} Z`} fill={walk} />
    {Array.from({ length: 9 }, (_, k) => { const t0 = Math.pow((k + 0.2) / 9, 2), t1 = Math.pow((k + 0.6) / 9, 2); const y0 = hy + (y1 - hy) * t0, yy = hy + (y1 - hy) * t1;
      return <path key={k} d={`M${vx - 3 - 10 * t0} ${y0} L${vx + 3 + 10 * t0} ${y0} L${vx + 3 + 10 * t1} ${yy} L${vx - 3 - 10 * t1} ${yy} Z`} fill={dash} opacity={1 - green} />; })}
    {cracks > 0 && <g stroke="#2A2A30" strokeWidth={5} fill="none" opacity={cracks}><path d={`M${vx - 200} 1500 l60 -40 l-30 -60 l80 -30 M${vx + 260} 1650 l-50 -80 l70 -40 M${vx - 60} 1820 l40 -70 l-60 -50`} /></g>}
    {green > 0 && <Grass x0={-200} x1={1280} y={y1 - 40} f={f} n={70} h={70 * green} flowers={0.3} seed="st" />}
  </g>
);
// side facade receding to the vanishing point (left side = -1, right = 1)
export const Facade: React.FC<{ side: number; vx: number; hy: number; xn: number; topN: number; color: string; win: string; lit?: number; litColor?: string; green?: number; seed: string; shops?: boolean; open?: number }> =
  ({ side, vx, hy, xn, topN, color, win, lit = 0, litColor = "#FFD27A", green = 0, seed, shops = false, open = 0 }) => {
    const groundN = 1920, P = (t: number, yN: number) => [xn + (vx - xn) * t, yN + (hy - yN) * t] as [number, number];
    const far = 0.86, [xf, tf] = P(far, topN), [, gf] = P(far, groundN);
    const cols = 7, rows = 7;
    return (
      <g>
        <path d={`M${xn} ${groundN} L${xn} ${topN} L${xf} ${tf} L${xf} ${gf} Z`} fill={color} />
        {Array.from({ length: cols }, (_, cI) => Array.from({ length: rows }, (_, r) => {
          const t0 = Math.pow(cI / cols, 0.7) * far, t1 = Math.pow((cI + 0.55) / cols, 0.7) * far;
          const fy0 = 0.08 + r * 0.11, fy1 = fy0 + 0.065;
          const q = (t: number, fy: number) => { const [x, yt] = P(t, topN), [, yg] = P(t, groundN); return [x, yt + (yg - yt) * fy] as [number, number]; };
          const a = q(t0, fy0), b = q(t1, fy0), cc = q(t1, fy1), d = q(t0, fy1);
          const k = `${seed}${cI}-${r}`, on = random(`l${k}`) < lit;
          if (shops && r === rows - 1) return null;
          return <path key={k} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${cc[0]} ${cc[1]} L${d[0]} ${d[1]} Z`} fill={on ? litColor : win} opacity={0.85} />;
        }))}
        {shops && Array.from({ length: 4 }, (_, cI) => {
          const t0 = Math.pow(cI / 4, 0.7) * far, t1 = Math.pow((cI + 0.7) / 4, 0.7) * far;
          const q = (t: number, fy: number) => { const [x, yt] = P(t, topN), [, yg] = P(t, groundN); return [x, yt + (yg - yt) * fy] as [number, number]; };
          const a = q(t0, 0.82), b = q(t1, 0.82), c = q(t1, 0.99), d = q(t0, 0.99), aw = q(t0, 0.79), bw = q(t1, 0.79);
          const awn = ["#C8423B", "#3A7A9A", "#D8A040", "#6A9A5A"][cI % 4];
          return <g key={`s${cI}`}><path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]} L${d[0]} ${d[1]} Z`} fill={mix("#3A2E3A", "#FFD9A0", 0.55 + 0.4 * open)} />
            <path d={`M${aw[0]} ${aw[1]} L${bw[0]} ${bw[1]} L${b[0] - 30 * side} ${b[1] + 18} L${a[0] - 40 * side} ${a[1] + 22} Z`} fill={awn} /></g>;
        })}
        {green > 0 && Array.from({ length: 5 }, (_, i) => { const t = i * 0.16; const [x, yt] = P(t, topN), [, yg] = P(t, groundN); const len = (yg - yt) * (0.25 + 0.3 * random(`${seed}v${i}`)) * green;
          return <g key={`v${i}`} opacity={0.9}><path d={`M${x} ${yg} q${-side * 30} ${-len * 0.5} ${side * 10} ${-len}`} stroke="#3E6A3C" strokeWidth={8 * (1 - t)} fill="none" strokeLinecap="round" />
            {Array.from({ length: 5 }, (_, j) => <ellipse key={j} cx={x - side * 10 + Math.sin(j * 2) * 14} cy={yg - len * (j + 1) / 6} rx={16 * (1 - t)} ry={9 * (1 - t)} fill="#5A8A4A" />)}</g>; })}
      </g>
    );
  };
// car seen from behind (on a perspective street)
export const CarBack: React.FC<{ x: number; y: number; s: number; color: string; rust?: number; open?: boolean }> = ({ x, y, s, color, rust = 0, open }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={130} ry={14} fill="#000" opacity={0.25} />
    <rect x={-120} y={-40} width={30} height={40} rx={8} fill="#1E1E24" /><rect x={90} y={-40} width={30} height={40} rx={8} fill="#1E1E24" />
    <path d="M-130 -30 L-130 -90 Q-128 -110 -100 -112 L100 -112 Q128 -110 130 -90 L130 -30 Z" fill={mix(color, "#8A5A3A", rust)} />
    <path d="M-95 -112 L-70 -170 Q-64 -180 -50 -180 L50 -180 Q64 -180 70 -170 L95 -112 Z" fill={mix(color, "#8A5A3A", rust)} />
    <path d="M-80 -116 L-60 -164 L60 -164 L80 -116 Z" fill="#2A3040" opacity={0.85} />
    <rect x={-122} y={-88} width={36} height={16} rx={4} fill="#C83A3A" /><rect x={86} y={-88} width={36} height={16} rx={4} fill="#C83A3A" />
    <rect x={-40} y={-70} width={80} height={22} rx={3} fill="#E8E2D6" />
    {open && <path d="M130 -100 L180 -140 L180 -40 L130 -40 Z" fill={mix(color, "#000000", 0.2)} />}
  </g>
);
// car side view (for the convertible etc.)
export const CarSide: React.FC<{ x: number; y: number; s: number; color: string; convertible?: boolean; face?: number }> = ({ x, y, s, color, convertible, face = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
    <ellipse cx={0} cy={4} rx={230} ry={16} fill="#000" opacity={0.25} />
    <path d="M-220 -30 L-220 -80 Q-210 -104 -170 -108 L-80 -112 L-30 -150 Q-10 -162 30 -162 L90 -160 Q120 -156 150 -116 L200 -108 Q228 -100 228 -70 L228 -30 Z" fill={color} />
    {convertible ? <path d="M-60 -112 L-20 -146 L0 -146 L-30 -112 Z" fill="#CFE6FF" opacity={0.8} /> : <path d="M-60 -116 L-20 -150 L20 -152 L20 -116 Z M34 -116 L34 -152 L84 -150 L120 -116 Z" fill="#2A3040" opacity={0.85} />}
    <path d="M-220 -64 L228 -64" stroke="#FFFFFF" strokeWidth={4} opacity={0.25} />
    <rect x={204} y={-92} width={22} height={14} rx={4} fill="#FFE9A8" /><rect x={-220} y={-90} width={14} height={14} rx={3} fill="#C83A3A" />
    {[-130, 140].map((wx) => <g key={wx}><circle cx={wx} cy={-28} r={42} fill="#1A1E27" /><circle cx={wx} cy={-28} r={20} fill="#9AA0AA" /></g>)}
  </g>
);

// ---------------------------------------------------------------- line-art animals (same family as the dog)
const st = (w = 8) => ({ stroke: LINE, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
// deer: feet at (0,0), faces right, ~340 units tall
export const Deer: React.FC<{ x: number; y: number; s: number; f: number; walk?: number; face?: number; graze?: number; look?: number }> = ({ x, y, s, f, walk = 0, face = 1, graze = 0, look = 0 }) => {
  const p = (f / 30) * Math.PI * 2 * 1.05 * (walk > 0 ? 1 : 0);
  const leg = (bx: number, ph: number, front: boolean, back: boolean) => {
    const th = Math.sin(p + ph) * 0.42 * walk, L1 = 62, L2 = 66, by = -120;
    const kx = bx + Math.sin(th) * L1, ky = by + Math.cos(th) * L1;
    const a2 = th + (front ? -0.12 : 0.22) + Math.max(0, Math.sin(p + ph + (front ? -0.9 : 0.9))) * 0.8 * walk * (front ? 1 : -1);
    return <path d={`M${bx} ${by} L${kx} ${ky} L${kx + Math.sin(a2) * L2} ${ky + Math.cos(a2) * L2} l${front ? 8 : 6} 0`} {...st(7)} stroke={back ? "#CFC5B2" : LINE} />;
  };
  const bob = -Math.abs(Math.cos(p)) * 4 * walk;
  const hd = graze * 1, tail = Math.sin(f / 7) * 0.3;
  const hx = 120 - 10 * hd, hy = -250 + 150 * hd;
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={12} fill="#000" opacity={0.22} />
      <g transform={`translate(0,${bob})`} style={{ filter: GLOW }}>
        {leg(-62, Math.PI, false, true)}{leg(66, 0, true, true)}
        <path d="M-92 -150 Q-60 -176 40 -172 Q86 -170 100 -148 Q110 -120 90 -110 Q20 -100 -60 -108 Q-100 -114 -92 -150 Z" fill="#C8A07A" stroke={LINE} strokeWidth={5} />
        <path d={`M-92 -150 Q${-110} ${-168 + tail * 20} ${-104} ${-176 + tail * 10}`} {...st(10)} stroke="#FCFAF4" />
        {leg(-70, 0, false, false)}{leg(74, Math.PI, true, false)}
        <path d={`M80 -160 Q${96 + 10 * hd} ${-190 + 60 * hd} ${hx - 14} ${hy + 22}`} stroke="#C8A07A" strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={`M80 -160 Q${96 + 10 * hd} ${-190 + 60 * hd} ${hx - 14} ${hy + 22}`} {...st(4)} opacity={0.6} />
        <g transform={`translate(${hx},${hy}) rotate(${-10 + 70 * hd + look * 6})`}>
          <g {...st(6)} stroke="#E8D8B8">
            <path d="M-4 -26 Q-14 -70 -40 -96 M-14 -60 L-40 -62 M-24 -80 L-12 -104 M10 -24 Q14 -66 40 -92 M14 -56 L36 -54 M24 -74 L46 -100" />
          </g>
          <ellipse cx={0} cy={0} rx={30} ry={24} fill="#C8A07A" stroke={LINE} strokeWidth={5} />
          <path d="M18 -8 Q48 -4 54 10 Q52 22 34 22 Q20 20 16 10 Z" fill="#C8A07A" stroke={LINE} strokeWidth={5} />
          <ellipse cx={53} cy={8} rx={6} ry={5} fill={INK} /><ellipse cx={8} cy={-6} rx={4} ry={4.5} fill={INK} />
          <path d="M-20 -14 Q-44 -30 -36 -4 Q-30 0 -18 -4 Z" fill="#B8906A" stroke={LINE} strokeWidth={3} />
        </g>
      </g>
    </g>
  );
};
// fox, curled up asleep (breathing) or awake sitting
export const FoxSleep: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => {
  const br = 1 + Math.sin(f / 24) * 0.035, ear = Math.floor(f / 90) % 4 === 0 && (f % 90) < 6 ? -12 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={150} ry={14} fill="#000" opacity={0.22} />
      <g style={{ filter: GLOW }} transform={`scale(1,${br})`} >
        <path d="M-120 -10 Q-130 -110 -20 -120 Q90 -126 120 -50 Q130 -6 90 0 L-110 0 Q-122 -2 -120 -10 Z" fill="#D8824A" stroke={LINE} strokeWidth={6} />
        <path d="M110 -20 Q150 -60 120 -100 Q100 -120 70 -96 Q100 -70 60 -20 Z" fill="#D8824A" stroke={LINE} strokeWidth={6} />
        <path d="M100 -92 Q116 -112 128 -94 Q120 -84 108 -86 Z" fill="#FCFAF4" />
        <path d="M-100 -12 Q-140 -60 -80 -64 Q-40 -60 -30 -24 Q-60 -6 -100 -12 Z" fill="#E89A5A" stroke={LINE} strokeWidth={5} />
        <path d="M-60 -24 Q-80 -14 -100 -18" stroke="#FCFAF4" strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform={`rotate(${ear} -70 -64)`}><path d="M-82 -60 L-74 -92 L-58 -62 Z" fill="#D8824A" stroke={LINE} strokeWidth={4} /></g>
        <path d="M-66 -40 q6 4 12 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        <circle cx={-102} cy={-30} r={5} fill={INK} />
      </g>
      {Math.floor(f / 45) % 2 === 0 && <text x={-40} y={-150 - (f % 45)} fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize={46} fill="#FCFAF4" opacity={1 - (f % 45) / 45}>z</text>}
    </g>
  );
};
// flying bird (line-art, flaps); perched bird (hops, looks around, pecks)
export const FlyBird: React.FC<{ x: number; y: number; s: number; f: number; color?: string; dir?: number }> = ({ x, y, s, f, color = LINE, dir = 1 }) => {
  const w = Math.sin(f / 2.4);
  return <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} style={{ filter: color === LINE ? GLOW : undefined }}>
    <path d={`M-34 ${-10 - 22 * w} Q-16 ${-14 - 8 * w} 0 0 Q16 ${-14 - 8 * w} 34 ${-10 - 22 * w}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={4} cy={2} rx={12} ry={6} fill={color} />
  </g>;
};
export const Flock: React.FC<{ f: number; n?: number; y0?: number; y1?: number; speed?: number; seed?: string; o?: number; color?: string; dir?: number; s?: number }> = ({ f, n = 8, y0 = 300, y1 = 800, speed = 3, seed = "fl", o = 1, color = LINE, dir = 1, s = 1 }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => {
    const sp = speed * (0.75 + 0.5 * random(`${seed}v${i}`)), sc = s * (0.55 + 0.6 * random(`${seed}s${i}`));
    const xx = ((random(`${seed}x${i}`) * 1500 + f * sp) % 1500 + 1500) % 1500 - 210;
    return <FlyBird key={i} x={dir > 0 ? xx : 1080 - xx} y={y0 + random(`${seed}y${i}`) * (y1 - y0) + Math.sin(f / 16 + i) * 12} s={sc} f={f + i * 7} color={color} dir={dir} />;
  })}</g>
);
export const PerchBird: React.FC<{ x: number; y: number; s: number; f: number; seed: number; color?: string }> = ({ x, y, s, f, seed, color = "#5A4A5A" }) => {
  const ph = (f + seed * 41) % 120, hop = ph > 100 && ph < 110 ? -16 * Math.sin(((ph - 100) / 10) * Math.PI) : 0;
  const peck = ph > 40 && ph < 56 ? Math.sin(((ph - 40) / 16) * Math.PI) : 0, turn = Math.floor((f + seed * 50) / 80) % 2 ? -1 : 1;
  return <g transform={`translate(${x},${y + hop}) scale(${s * turn},${s})`}>
    <path d="M-6 0 l-4 10 M6 0 l4 10" stroke="#E8A040" strokeWidth={3} />
    <ellipse cx={0} cy={-16} rx={22} ry={15} fill={color} stroke={LINE} strokeWidth={3} />
    <g transform={`rotate(${peck * 40} 10 -20)`}><circle cx={18} cy={-30} r={10} fill={color} stroke={LINE} strokeWidth={3} /><path d="M27 -31 l10 3 l-10 3 Z" fill="#E8A040" /><circle cx={20} cy={-32} r={2.2} fill="#FFF" /></g>
    <path d="M-20 -14 l-18 8 l16 -1 Z" fill={color} stroke={LINE} strokeWidth={2} />
  </g>;
};
export const Leaves: React.FC<{ f: number; n?: number; o?: number }> = ({ f, n = 18, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => {
    const x = (random(`lx${i}`) * 1200 + Math.sin(f / 20 + i) * 70 + f * 0.9) % 1200 - 60, y = ((random(`ly${i}`) * 2000 + f * (2 + random(`lv${i}`) * 2)) % 2000) - 80;
    return <path key={i} d={`M${x - 12} ${y} Q${x} ${y - 9} ${x + 12} ${y} Q${x} ${y + 9} ${x - 12} ${y} Z`} fill={["#D8823A", "#C8602A", "#E8A84A"][i % 3]} transform={`rotate(${f * 3 + i * 40} ${x} ${y})`} />;
  })}</g>
);
export const Dust: React.FC<{ f: number; n?: number; o?: number; color?: string }> = ({ f, n = 26, o = 1, color = "#FFF3D6" }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={(random(`dx${i}`) * 1100 + Math.sin(f / 30 + i) * 30) % 1100} cy={(random(`dy${i}`) * 1800 - f * (0.3 + random(`dv${i}`) * 0.4) + 2000) % 1800} r={1.5 + random(`dr${i}`) * 3} fill={color} opacity={0.35 + 0.4 * Math.sin(f / 10 + i)} />)}</g>
);
