import React from "react";
import { AbsoluteFill, Img, Audio, CalculateMetadataFunction, Easing, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { AdultPerson, AdultDog, SCARF, sitDrop, armHand, CREAM, SKIN, INKD } from "./Characters";
import { StreetWorld, ParkWorld, CarRear, FoxCurl, Bench, Hydrant, TrafficLight, at, personS, dogS, deerS, Item } from "./World";
import { Layer, CamT, Sky, Sun, Stars, Fog, Rays, Skyline, Tree, Bush, Grass, Street, Facade, CarBack, CarSide, Deer, FoxSleep, FlyBird, Flock, PerchBird, Leaves, Dust, mix } from "./Kit";

// "the mountain" — text-only stickstories short (no voice, no music)
const FPS = 30, W = 1080, H = 1920, G = 1460;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const HAND = "InkHand, cursive", DISPLAY = "Fredoka, sans-serif", GOLD = "#F5C451";
export interface Word { word: string; startMs: number; endMs: number; pageBreakAfter?: boolean }
export interface SceneSpan { id: string; start: number; end: number }
export interface SceneProps { totalSeconds: number; audio: string; scenes: SceneSpan[]; captions: Word[]; cues: Record<string, number>; beats: number[] }
const sec = (s: number) => Math.round(s * FPS);
const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    let done = false; const rel = () => { if (!done) { done = true; continueRender(h); } };
    const t = setTimeout(rel, 8000);
    Promise.all([
      ...["600", "700"].map((w) => new FontFace("Fredoka", `url(${staticFile(`fredoka-latin-${w}-normal.woff2`)})`, { weight: w }).load()),
      new FontFace("InkHand", `url(${staticFile("patrickhand.ttf")})`).load(),
    ]).then((fs) => fs.forEach((x) => (document.fonts as any).add(x))).then(rel, rel);
    return () => clearTimeout(t);
  }, [h]);
};
const kf = (f: number, keys: number[][]): number[] => {
  if (f <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const t = io((f - keys[i - 1][0]) / Math.max(1, keys[i][0] - keys[i - 1][0]));
      return keys[i].slice(1).map((v, k) => keys[i - 1][k + 1] + (v - keys[i - 1][k + 1]) * t);
    }
  }
  return keys[keys.length - 1].slice(1);
};
const ik = (px: number, py: number, s: number, tx: number, ty: number, face = 1, sit = 0): [number, number] => {
  const drop = sit > 0 ? sitDrop(sit) : 0;
  const lx = ((tx - px) * face) / s - 4, ly = (ty - py) / s - drop + 340, L1 = 78, L2 = 70;
  const d = Math.min(Math.hypot(lx, ly), L1 + L2 - 0.5), phi = Math.atan2(lx, ly);
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const a1 = phi - al, ex = Math.sin(a1) * L1, ey = Math.cos(a1) * L1;
  return [a1, Math.atan2(lx - ex, ly - ey)];
};
const pop = (f: number, at: number, d = 12) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });
const fadeIn = (f: number, at: number, d = 10) => interpolate(f, [at, at + d], [0, 1], clamp);
const fadeOut = (f: number, at: number, d = 10) => interpolate(f, [at, at + d], [1, 0], clamp);
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ opacity: 0.1, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <svg width={W} height={H}><filter id={`g${f % 9}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 9} /></filter><rect width={W} height={H} filter={`url(#g${f % 9})`} /></svg>
  </AbsoluteFill>
);
const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(110% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />;
const Cam: React.FC<{ s: number; x: number; y: number; children: React.ReactNode }> = ({ s, x, y, children }) => (
  <div style={{ position: "absolute", inset: 0, transform: `translate(${W / 2 - x * s}px,${H * 0.5 - y * s}px) scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
);
const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <svg width={W} height={H} style={{ position: "absolute", top: 0, left: 0, overflow: "visible", ...style }}><defs><radialGradient id="warmGlow"><stop offset="0" stopColor="#FFD27A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFD27A" stopOpacity={0} /></radialGradient></defs>{children}</svg>;
const Hand: React.FC<{ text: string; x: number; y: number; o: number; size?: number; rot?: number; color?: string; center?: boolean }> = ({ text, x, y, o, size = 56, rot = -4, color = "#F1E8D6", center }) => (
  <div style={{ position: "absolute", left: center ? 0 : x, width: center ? W : undefined, textAlign: center ? "center" : undefined, top: y, fontFamily: HAND, fontSize: size, color, opacity: o, transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * o})`, textShadow: "0 3px 14px rgba(0,0,0,0.75)", whiteSpace: "pre" }}>{text}</div>
);
const Big: React.FC<{ text: string; top: number; o: number; size?: number; color?: string }> = ({ text, top, o, size = 150, color = GOLD }) => (
  <div style={{ position: "absolute", top, width: W, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: size, color, opacity: Math.min(1, o * 1.3), transform: `scale(${0.6 + 0.4 * o})`,
    textShadow: `0 0 30px ${color}88, 0 6px 20px rgba(0,0,0,0.85)` }}>{text}</div>
);
const Tag: React.FC<{ text: string; x: number; y: number; o: number }> = ({ text, x, y, o }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${0.6 + 0.4 * o})`, opacity: Math.min(1, o * 1.4), padding: "6px 26px", borderRadius: 999, background: "rgba(252,250,244,0.96)", fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: "#141A2A", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>{text}</div>
);
const OldStars: React.FC<{ f: number; n?: number; y1?: number; o?: number }> = ({ f, n = 120, y1 = 1100, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={random(`sx${i}`) * W} cy={random(`sy${i}`) * y1} r={1.4 + random(`sr${i}`) * 2.6} fill="#FFF6DA" opacity={0.5 + 0.5 * Math.sin(f / (6 + random(`st${i}`) * 10) + i)} />)}</g>
);
const Sparkles: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number; color?: string }> = ({ x, y, t, n = 16, spread = 170, color = "#FFE9A8" }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const a = random(`pa${i}`) * Math.PI * 2, r = spread * (0.3 + random(`pr${i}`) * 0.7), k = Math.max(0, Math.min(1, t * 1.3 - random(`pd${i}`) * 0.3));
    const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * 0.7 - 80 * k;
    return k > 0 && k < 1 ? <path key={i} d={`M${px} ${py - 11} L${px + 3} ${py - 3} L${px + 11} ${py} L${px + 3} ${py + 3} L${px} ${py + 11} L${px - 3} ${py + 3} L${px - 11} ${py} L${px - 3} ${py - 3} Z`} fill={color} opacity={1 - k} /> : null;
  })}</g>
);
// cast
const AS = 1.4, KS = 0.68, KH = 1.55;
type PP = React.ComponentProps<typeof AdultPerson>;
const Hero: React.FC<PP> = (p) => <Stick {...p} />;
const Mom: React.FC<PP> = (p) => <AdultPerson scarf={false} hair="#CFCAD3" bun smile={0.8} {...p} />;
const Dad: React.FC<PP> = (p) => <AdultPerson scarf={false} hair="#9E99A6" glasses smile={0.6} {...p} />;
const Kid: React.FC<PP> = (p) => <AdultPerson smile={1} headK={KH} {...p} s={p.s * KS} />;
const House: React.FC<{ x: number; y: number; s: number; lit?: boolean; gold?: boolean; o?: number }> = ({ x, y, s, lit = true, gold, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    {gold && <circle cx={0} cy={-28} r={46} fill={GOLD} opacity={0.35} style={{ filter: "blur(8px)" }} />}
    <path d="M-28 0 V-32 L0 -56 L28 -32 V0 Z" fill={gold ? GOLD : "#2E3A5E"} stroke={gold ? "#FFF0B8" : "#8FA3D6"} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-8} y={-22} width={16} height={22} rx={2} fill={lit ? "#FFD27A" : "#151B33"} />
  </g>
);
const NightBg: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #070B22 0%, #142456 60%, #263A78 100%)" }} />
    {warm > 0 && <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 60%, rgba(255,190,110,0.35), transparent 70%)", opacity: warm }} />}
    <Svg><OldStars f={f} /></Svg>
  </>
);
type SP = { f: number; dur: number; c: (k: string) => number };

// ---------------------------------------------------------------- house grid (sc1, sc5, sc11)

// ================================================================ "your dog waits for you all day"

// ================================================================ "your dad never says i love you"
// generic arm solver: face, sitting (body drop) and bend (torso rotation around the hip)
const armTo = (px: number, py: number, s: number, tx: number, ty: number, o: { face?: number; sit?: number; bend?: number } = {}): [number, number] => {
  const face = o.face ?? 1, drop = o.sit ? sitDrop(o.sit) : 0, bend = o.bend ?? 0;
  let lx = ((tx - px) * face) / s, ly = (ty - py) / s - drop;
  const r = (-bend * Math.PI) / 180, dx = lx, dy = ly + 205;
  lx = dx * Math.cos(r) - dy * Math.sin(r); ly = -205 + dx * Math.sin(r) + dy * Math.cos(r);
  lx -= 4; ly += 340;
  const L1 = 78, L2 = 70, d = Math.min(Math.hypot(lx, ly), L1 + L2 - 0.5), phi = Math.atan2(lx, ly);
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const a1 = phi - al, ex = Math.sin(a1) * L1, ey = Math.cos(a1) * L1;
  return [a1, Math.atan2(lx - ex, ly - ey)];
};
// world position of a body-local point (person-local units), honouring face/sit/bend
const bodyPt = (px: number, py: number, s: number, lx: number, ly: number, o: { face?: number; sit?: number; bend?: number } = {}): [number, number] => {
  const face = o.face ?? 1, drop = o.sit ? sitDrop(o.sit) : 0, r = ((o.bend ?? 0) * Math.PI) / 180;
  const dx = lx, dy = ly + 205;
  const rx = dx * Math.cos(r) - dy * Math.sin(r), ry = -205 + dx * Math.sin(r) + dy * Math.cos(r);
  return [px + face * s * rx, py + s * (ry + drop)];
};
const mouth = (px: number, py: number, s: number, o: { face?: number; sit?: number; bend?: number } = {}) => bodyPt(px, py, s, 36, -392, o);
const lerp2 = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const REST: [number, number] = [0.15, 0.3];
const GREY = "#A9A4AE";
const Pa: React.FC<PP> = (p) => <AdultPerson scarf={false} hair={GREY} glasses smile={0.5} {...p} />;
const Ma: React.FC<PP> = (p) => <AdultPerson scarf={false} hair="#B9A8B8" bun smile={0.8} {...p} />;

// speech bubble that flips over to a gold "I love you"
const FlipBubble: React.FC<{ x: number; y: number; w: number; h: number; o: number; flip?: number; text: string; back?: string; tail: [number, number]; size?: number; gold?: boolean }> =
  ({ x, y, w, h, o, flip = 0, text, back = "I love you", tail, size = 60, gold = false }) => {
    if (o <= 0.001) return null;
    const fl = Math.min(1, Math.max(0, flip)), sx = Math.abs(Math.cos(fl * Math.PI)), showBack = gold || fl >= 0.5, sc = 0.6 + 0.4 * Math.min(1.2, o);
    const fill = showBack ? GOLD : "#FCFAF4", stroke = showBack ? "#C9952E" : "#C9C2B0";
    const bx = Math.max(-w * 0.3, Math.min(w * 0.3, tail[0] - x)), by = tail[1] > y ? h / 2 - 6 : -h / 2 + 6;
    const lines = (showBack ? back : text).split("\n");
    return (
      <g opacity={Math.min(1, o * 1.5)}>
        <g transform={`translate(${x},${y}) scale(${sc})`}>
          <path d={`M${bx - 26} ${by} L${(tail[0] - x) / sc} ${(tail[1] - y) / sc} L${bx + 26} ${by} Z`} fill={fill} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
          <g transform={`scale(${gold ? 1 : Math.max(0.02, sx)},1)`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(h / 2, 46)} fill={fill} stroke={stroke} strokeWidth={4}
              style={{ filter: showBack ? "drop-shadow(0 0 26px rgba(245,196,81,0.75))" : "drop-shadow(0 8px 18px rgba(0,0,0,0.25))" }} />
            <rect x={bx - 22} y={by - 8} width={44} height={14} fill={fill} />
            {lines.map((l, i) => (
              <text key={i} y={(i - (lines.length - 1) / 2) * size * 1.05 + size * 0.34} textAnchor="middle" fontFamily={showBack ? DISPLAY : HAND} fontWeight={showBack ? 700 : 400}
                fontSize={showBack ? size * 0.95 : size} fill={showBack ? "#4A2A08" : "#141A2A"}>{l}</text>
            ))}
          </g>
        </g>
      </g>
    );
  };
const Hearts: React.FC<{ x: number; y: number; f: number; on: boolean; n?: number }> = ({ x, y, f, on, n = 4 }) => !on ? null : (
  <>{Array.from({ length: n }, (_, i) => { const t = ((f + i * 11) % 44) / 44; return <text key={i} x={x + (i % 2 ? 46 : -54) + Math.sin(f / 6 + i) * 10} y={y - t * 200} fontSize={44} opacity={1 - t}>❤️</text>; })}</>
);

// ---------------------------------------------------------------- sets
const Kitchen: React.FC<{ night?: boolean; lamp?: boolean; children?: React.ReactNode }> = ({ night = false, lamp = true, children }) => (
  <Svg>
    <rect x={-400} y={-400} width={W + 800} height={G + 400} fill={night ? "#5E5070" : "#EED9BC"} />
    <rect x={-400} y={G - 24} width={W + 800} height={24} fill="#8A6A50" />
    <rect x={-400} y={G} width={W + 800} height={800} fill={night ? "#4A3A44" : "#B08A64"} />
    {/* upper cabinets */}
    {[0, 1, 2].map((k) => <rect key={k} x={-60 + k * 170} y={430} width={160} height={230} rx={8} fill={night ? "#6E5A66" : "#C9A27A"} stroke={night ? "#4A3A44" : "#9A7650"} strokeWidth={5} />)}
    {[0, 1, 2].map((k) => <circle key={k} cx={-60 + k * 170 + (k % 2 ? 22 : 138)} cy={640} r={7} fill="#7A5A40" />)}
    {/* counter */}
    <rect x={-80} y={G - 330} width={560} height={330} fill={night ? "#6E5A66" : "#C9A27A"} stroke={night ? "#4A3A44" : "#9A7650"} strokeWidth={5} />
    <rect x={-90} y={G - 350} width={580} height={26} rx={6} fill={night ? "#857A88" : "#E8E2D6"} />
    {[0, 1, 2].map((k) => <line key={k} x1={-80 + k * 186} y1={G - 324} x2={-80 + k * 186} y2={G} stroke={night ? "#4A3A44" : "#9A7650"} strokeWidth={4} />)}
    <path d={`M150 ${G - 350} L150 ${G - 420} Q150 ${G - 450} 190 ${G - 450} L215 ${G - 450}`} stroke="#8A8F9A" strokeWidth={9} fill="none" strokeLinecap="round" />
    {/* window */}
    <rect x={640} y={420} width={330} height={360} fill={night ? "#1C2A5A" : "#BFE0F5"} />
    {!night && <rect x={660} y={650} width={290} height={130} fill="#9CC08A" />}
    {night && <circle cx={880} cy={500} r={20} fill="#FFF3C8" />}
    <path d="M640 420 h330 v360 h-330 Z M805 420 v360 M640 600 h330" stroke="#5A4234" strokeWidth={14} fill="none" />
    <rect x={626} y={780} width={358} height={16} rx={4} fill="#6E5040" />
    {/* hanging lamp */}
    {lamp && <><line x1={540} y1={-100} x2={540} y2={330} stroke="#3A2E3A" strokeWidth={5} />
    <path d="M480 380 L600 380 L570 330 L510 330 Z" fill={night ? "#F2D27E" : "#3A4150"} />
    {night && <circle cx={540} cy={430} r={300} fill="url(#warmGlow)" />}</>}
    {children}
  </Svg>
);
const Table: React.FC<{ x1: number; x2: number; top: number }> = ({ x1, x2, top }) => (
  <g>
    <rect x={x1} y={top} width={x2 - x1} height={20} rx={6} fill="#7A5236" />
    <rect x={x1 + 24} y={top + 20} width={16} height={G - top - 20} fill="#6A4630" /><rect x={x2 - 40} y={top + 20} width={16} height={G - top - 20} fill="#6A4630" />
  </g>
);
const Chair: React.FC<{ x: number; hip: number; flip?: boolean }> = ({ x, hip, flip }) => (
  <g transform={`translate(${x},0) scale(${flip ? -1 : 1},1)`}>
    <rect x={-80} y={hip + 6} width={150} height={16} rx={6} fill="#5A4030" /><rect x={-90} y={hip - 170} width={14} height={G - hip + 170} rx={6} fill="#5A4030" /><rect x={56} y={hip + 22} width={12} height={G - hip - 22} fill="#5A4030" />
  </g>
);
const Plate: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={0} rx={62} ry={12} fill="#F4F1EA" stroke="#C9C2B0" strokeWidth={4} />
    <path d="M-34 -4 Q-20 -36 6 -30 Q30 -40 36 -6 Z" fill="#E0A458" /><circle cx={-6} cy={-20} r={9} fill="#C8604A" /><circle cx={14} cy={-18} r={7} fill="#7FA05A" />
    <path d="M-20 -46 q6 -10 0 -20 M0 -50 q6 -10 0 -20 M20 -46 q6 -10 0 -20" stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);
// side-view car (front = left), wheels touch y
const Car: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x},${y - 30 * s}) scale(${s})`}>
    <path d="M-150 0 L-150 -60 Q-140 -80 -100 -84 L-60 -130 Q-50 -140 -20 -140 L70 -140 Q100 -140 120 -110 L140 -84 Q170 -80 170 -50 L170 0 Z" fill={color} stroke="#1E2230" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-50 -122 L-14 -122 L-14 -88 L-84 -88 Z M0 -122 L64 -122 L100 -88 L0 -88 Z" fill="#CFE6FF" />
    <rect x={-150} y={-56} width={14} height={10} rx={3} fill="#FFE9A8" />
    {[-90, 110].map((wx) => <g key={wx}><circle cx={wx} cy={0} r={30} fill="#1A1E27" /><circle cx={wx} cy={0} r={13} fill="#9AA0AA" /></g>)}
  </g>
);
const Driveway: React.FC<{ evening?: boolean; children?: React.ReactNode }> = ({ evening = false, children }) => (
  <Svg>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={evening ? "#E8A27A" : "#9CCBEA"} /><stop offset="1" stopColor={evening ? "#F6D3A0" : "#E4F2FA"} /></linearGradient></defs>
    <rect x={-400} y={-400} width={W + 800} height={G + 400} fill="url(#sky)" />
    <rect x={-400} y={560} width={760} height={G - 560} fill="#D8C2A2" />
    <path d="M-420 580 L-40 330 L380 580 Z" fill="#8A5A4A" />
    <rect x={-60} y={760} width={300} height={G - 760} fill="#B8A488" stroke="#8C7A62" strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={-60} y1={820 + k * 120} x2={240} y2={820 + k * 120} stroke="#8C7A62" strokeWidth={4} />)}
    <rect x={-400} y={G} width={W + 800} height={800} fill="#9A9690" />
    <rect x={360} y={G - 40} width={W + 400} height={40} fill="#7FA05A" />
    <circle cx={900} cy={1200} r={130} fill="#6E9A54" /><circle cx={1010} cy={1250} r={100} fill="#7FA05A" /><rect x={890} y={1240} width={20} height={220} fill="#6A4A34" />
    {children}
  </Svg>
);
const Sofa: React.FC<{ x: number; seat: number }> = ({ x, seat }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-250} y={seat - 230} width={500} height={240} rx={40} fill="#7A5A8A" />
    <rect x={-270} y={seat - 10} width={540} height={110} rx={26} fill="#8A6A9A" />
    <rect x={-300} y={seat - 110} width={80} height={220} rx={30} fill="#6A4A7A" /><rect x={220} y={seat - 110} width={80} height={220} rx={30} fill="#6A4A7A" />
    <rect x={-250} y={seat + 100} width={20} height={G - seat - 100} fill="#3A2A3A" /><rect x={230} y={seat + 100} width={20} height={G - seat - 100} fill="#3A2A3A" />
  </g>
);

const Thought: React.FC<{ x: number; y: number; o: number; w?: number; h?: number; tail?: [number, number]; children: React.ReactNode }> = ({ x, y, o, w = 300, h = 170, tail, children }) => {
  // tail: absolute point (head top) the thought rises from
  const tx = tail ? tail[0] - x : -w * 0.4, ty = tail ? tail[1] - y : h;
  const ang = Math.atan2(ty / (h / 2), tx / (w / 2)), ex = Math.cos(ang) * w / 2, ey = Math.sin(ang) * h / 2;
  const P = (k: number) => [ex + (tx - ex) * k, ey + (ty - ey) * k];
  const [ax, ay] = P(0.3), [bx, by] = P(0.62), [qx, qy] = P(0.88);
  const sc = 0.7 + 0.3 * Math.min(1, o);
  return (
    <g opacity={Math.min(1, o * 1.4)}>
      <circle cx={x + qx} cy={y + qy} r={7} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={3} />
      <circle cx={x + bx} cy={y + by} r={11} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={4} />
      <circle cx={x + ax} cy={y + ay} r={17} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={4} />
      <g transform={`translate(${x},${y}) scale(${sc})`}>
        <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={4} />
        {children}
      </g>
    </g>
  );
};

// ================================================================ "what if time stopped for one hour"
const Bubble: React.FC<{ text: string; x: number; y: number; o: number; size?: number; side?: 1 | -1 }> = ({ text, x, y, o, size = 46, side = 1 }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(${side > 0 ? -12 : -88}%, -100%) translateY(-22px) scale(${0.75 + 0.25 * Math.min(1, o)})`, transformOrigin: side > 0 ? "12% 100%" : "88% 100%", opacity: Math.min(1, o * 1.4) }}>
    <div style={{ position: "relative", background: "rgba(252,250,244,0.97)", borderRadius: 28, padding: "12px 26px 14px", fontFamily: HAND, fontSize: size, lineHeight: 1.05, color: "#141A2A", whiteSpace: "pre", textAlign: "center", boxShadow: "0 12px 34px rgba(0,0,0,0.45)" }}>
      {text}
      <div style={{ position: "absolute", bottom: -18, [side > 0 ? "left" : "right"]: 30, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: "22px solid rgba(252,250,244,0.97)", transform: `skewX(${side > 0 ? -20 : 20}deg)` }} />
    </div>
  </div>
);


// ================================================================ premium stickstories scenes (all hand-built vector)
const Stick: React.FC<React.ComponentProps<typeof AdultPerson>> = (p) => (
  <g>
    <ellipse cx={p.x} cy={p.y + 4} rx={90 * p.s} ry={13 * p.s} fill="#000" opacity={0.28} />
    <g style={{ filter: "drop-shadow(0 0 2px rgba(20,14,24,0.95))" }}><AdultPerson {...p} /></g>
  </g>
);
const Dog: React.FC<React.ComponentProps<typeof AdultDog>> = (p) => (
  <g>
    <ellipse cx={p.x + 20 * p.s * (p.face ?? 1)} cy={p.y + 4} rx={110 * p.s} ry={12 * p.s} fill="#000" opacity={0.26} />
    <g style={{ filter: "drop-shadow(0 0 2px rgba(20,14,24,0.95))" }}><AdultDog {...p} /></g>
  </g>
);
const camAt = (f: number, dur: number, a: CamT, b: CamT): CamT => { const t = io(Math.max(0, Math.min(1, f / Math.max(1, dur)))); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t }; };
const Pill: React.FC<{ text: string; top?: number; o: number }> = ({ text, top = 200, o }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", opacity: Math.min(1, o * 1.3), transform: `translateY(${(1 - Math.min(1, o)) * -16}px) scale(${0.85 + 0.15 * Math.min(1, o)})` }}>
    <div style={{ padding: "14px 34px 18px", borderRadius: 999, background: "rgba(252,248,238,0.95)", boxShadow: "0 12px 34px rgba(0,0,0,0.35)", fontFamily: HAND, fontSize: 58, color: "#2A2236" }}>{text}</div>
  </div>
);
const Title: React.FC<{ a: string; b: string; o: number; top?: number }> = ({ a, b, o, top = 200 }) => (
  <div style={{ position: "absolute", top, width: W, textAlign: "center", opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 84, color: "#FFFFFF", textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>{a}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 92, color: GOLD, textShadow: "0 0 30px rgba(245,196,81,0.45), 0 6px 24px rgba(0,0,0,0.6)" }}>{b}</div>
  </div>
);
const Shade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,18,0.4) 0%, transparent 20%, transparent 74%, rgba(8,8,18,0.6) 100%)", pointerEvents: "none" }} />;
const Cone: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(-14) scale(${s})`}>
    <path d="M-14 0 L14 0 L0 40 Z" fill="#D8A45A" stroke="#8A6030" strokeWidth={2} />
    <circle cx={0} cy={-8} r={15} fill="#F6C8D8" /><circle cx={-6} cy={-20} r={11} fill="#FCEFD8" /><circle cx={7} cy={-18} r={10} fill="#8A5A3A" />
    <path d={`M-12 -6 q2 ${8 + 2 * Math.sin(f / 9)} 4 ${10 + 3 * Math.sin(f / 9)}`} stroke="#F6C8D8" strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);
const VX = 540, HY = 1120;   // street vanishing point

// ================================================================ "what if everyone could read minds"
const seqO = (f: number, a: number, next?: number) => fadeIn(f, a, 8) * (next === undefined ? 1 : fadeOut(f, next - 10, 6));
const SIT = 205 - sitDrop(1); // hip height above the feet when seated (person units)
const headTop = (x: number, y: number, s: number, sit = 0): [number, number] => [x + 8 * s, y - (470 - (sit ? sitDrop(sit) : 0)) * s + 6];
// thought cloud with hand-lettered text; style: plain | gold | blue | grey
const TB: React.FC<{ x: number; y: number; o: number; w?: number; h?: number; tail: [number, number]; text: string; size?: number; tone?: "plain" | "gold" | "blue" | "grey" }> =
  ({ x, y, o, w = 340, h = 150, tail, text, size = 46, tone = "plain" }) => {
    if (o <= 0.01) return null;
    const pal = { plain: ["#FCFAF4", "#C9C2B0", "#141A2A"], gold: ["#F5C451", "#C9952E", "#4A2A08"], blue: ["#DCE6F4", "#9AA8C4", "#2A3550"], grey: ["#E4E2E6", "#A9A4AE", "#4A4656"] }[tone];
    const tx = tail[0] - x, ty = tail[1] - y;
    const ang = Math.atan2(ty / (h / 2), tx / (w / 2)), ex = (Math.cos(ang) * w) / 2, ey = (Math.sin(ang) * h) / 2;
    const P = (k: number) => [ex + (tx - ex) * k, ey + (ty - ey) * k];
    const [ax, ay] = P(0.32), [bx, by] = P(0.62), [qx, qy] = P(0.86);
    const sc = 0.6 + 0.4 * Math.min(1, o), lines = text.split("\n");
    // scalloped cloud outline
    const n = 14, pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [(Math.cos(a) * w) / 2, (Math.sin(a) * h) / 2]; });
    const cloud = pts.map(([px, py], i) => { const [nx, ny] = pts[(i + 1) % n]; const mx = (px + nx) / 2 * 1.16, my = (py + ny) / 2 * 1.22; return `${i === 0 ? `M${px} ${py}` : ""} Q${mx} ${my} ${nx} ${ny}`; }).join(" ") + " Z";
    return (
      <g opacity={Math.min(1, o * 1.4)}>
        <circle cx={x + qx} cy={y + qy} r={7} fill={pal[0]} stroke={pal[1]} strokeWidth={3} />
        <circle cx={x + bx} cy={y + by} r={11} fill={pal[0]} stroke={pal[1]} strokeWidth={4} />
        <circle cx={x + ax} cy={y + ay} r={17} fill={pal[0]} stroke={pal[1]} strokeWidth={4} />
        <g transform={`translate(${x},${y}) scale(${sc})`}>
          <path d={cloud} fill={pal[0]} stroke={pal[1]} strokeWidth={5} strokeLinejoin="round" style={{ filter: tone === "gold" ? "drop-shadow(0 0 24px rgba(245,196,81,0.7))" : "drop-shadow(0 8px 16px rgba(0,0,0,0.25))" }} />
          {lines.map((l, i) => (
            <text key={i} y={(i - (lines.length - 1) / 2) * size * 1.05 + size * 0.34} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={pal[2]}>{l}</text>
          ))}
        </g>
      </g>
    );
  };
// little "..." murmur cloud
const Murmur: React.FC<{ x: number; y: number; o: number; f: number }> = ({ x, y, o, f }) => o <= 0.01 ? null : (
  <g opacity={Math.min(1, o * 1.4)} transform={`translate(${x},${y + Math.sin(f / 7 + x) * 4})`}>
    <ellipse cx={0} cy={0} rx={46} ry={28} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={3} />
    {[-16, 0, 16].map((dx, i) => <circle key={i} cx={dx} cy={0} r={5} fill="#141A2A" opacity={0.4 + 0.6 * ((Math.floor(f / 5) + i) % 3 === 0 ? 1 : 0)} />)}
    <circle cx={-22} cy={34} r={6} fill="#FCFAF4" stroke="#C9C2B0" strokeWidth={3} />
  </g>
);
// mind-reading sparkle ring around a head
const MindGlow: React.FC<{ x: number; y: number; o: number; f: number; r?: number }> = ({ x, y, o, f, r = 70 }) => o <= 0.01 ? null : (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 1.6} fill="url(#warmGlow)" />
    {Array.from({ length: 6 }, (_, i) => { const a = f / 18 + (i * Math.PI) / 3, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.55;
      return <path key={i} d={`M${px} ${py - 10} L${px + 3} ${py - 3} L${px + 10} ${py} L${px + 3} ${py + 3} L${px} ${py + 10} L${px - 3} ${py + 3} L${px - 10} ${py} L${px - 3} ${py - 3} Z`} fill="#FFE9A8" />; })}
  </g>
);
const Person: React.FC<React.ComponentProps<typeof AdultPerson>> = (p) => <Stick scarf={false} {...p} />;

// stage zoom: people + the furniture they use are drawn bigger than the set (backgrounds keep their size)
const Stage: React.FC<{ k: number; ax?: number; ay?: number; children: React.ReactNode }> = ({ k, ax = 540, ay = G, children }) => (
  <g transform={`translate(${ax},${ay}) scale(${k}) translate(${-ax},${-ay})`}>{children}</g>
);
const zpt = (k: number, p: [number, number], ax = 540, ay = G): [number, number] => [ax + (p[0] - ax) * k, ay + (p[1] - ay) * k];
const zix = (k: number, X: number, ax = 540) => ax + (X - ax) / k;

const BusSeat: React.FC<{ x: number; hip: number }> = ({ x, hip }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-95} y={hip + 4} width={190} height={36} rx={14} fill="#3E6FB0" />
    <rect x={-112} y={hip - 230} width={34} height={270} rx={14} fill="#355F9A" />
    <rect x={-20} y={hip + 40} width={40} height={G - hip - 40} fill="#4A4F5A" />
  </g>
);
const Panel: React.FC<{ y: number; h: number; o: number; children: React.ReactNode; id: string; bg: string; x?: number; w?: number }> = ({ y, h, o, children, id, bg, x = 50, w = W - 100 }) => (
  <g opacity={o} transform={`translate(0,${(1 - o) * 40})`}>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={36} /></clipPath>
    <rect x={x} y={y} width={w} height={h} rx={36} fill={bg} />
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect x={x} y={y} width={w} height={h} rx={36} fill="none" stroke="#FCFAF4" strokeWidth={10} />
  </g>
);
const Park: React.FC<{ f: number; warm: number; children: React.ReactNode }> = ({ f, warm, children }) => (
  <Svg>
    <Sky top={mix("#6A7AA8", "#E8A27A", warm)} mid={mix("#A8A8C0", "#F6C89A", warm)} bot={mix("#C8C4CC", "#FCE2C0", warm)} id={"pk" + Math.round(warm * 10)} />
    <Sun x={780} y={1020} r={60} color="#FFE2A8" glow={0.4 + 0.6 * warm} />
    <Skyline seed="pk1" y={1180} hMin={120} hMax={280} color={mix("#8A8AA0", "#C8A0A0", warm)} x0={-100} x1={1200} wMin={60} wMax={110} />
    <rect x={-100} y={1160} width={W + 200} height={800} fill={mix("#5E7A5A", "#7A9A5A", warm)} />
    <Tree x={60} y={1200} s={0.8} f={f} c={mix("#4E6A4A", "#5E8A4A", warm)} />
    <Tree x={1030} y={1205} s={0.75} f={f + 30} c={mix("#4E6A4A", "#6E9A54", warm)} />
    <path d={`M-100 ${G + 40} Q540 ${G - 60} 1180 ${G + 40} L1180 2000 L-100 2000 Z`} fill={mix("#8A8478", "#C8B090", warm)} />
    <Flock f={f} n={3} y0={500} y1={700} speed={1.2} seed="pkb" s={0.5} color="#4A4050" />
    {children}
  </Svg>
);
const ParkBench: React.FC<{ x: number; hip: number; w?: number }> = ({ x, hip, w = 520 }) => (
  <g>
    <rect x={x - w / 2} y={hip + 6} width={w} height={24} rx={8} fill="#8A5A3A" />
    <rect x={x - w / 2} y={hip - 120} width={w} height={22} rx={8} fill="#8A5A3A" /><rect x={x - w / 2} y={hip - 80} width={w} height={22} rx={8} fill="#8A5A3A" />
    {[-1, 1].map((sd) => <rect key={sd} x={x + sd * (w / 2 - 30) - 8} y={hip - 130} width={16} height={G - hip + 130} fill="#3A3A40" />)}
  </g>
);
// ================================================================ "the number above everyone you love"
// gold counter above a head (svg coords; x,y = point just above the head)
const NumTag: React.FC<{ x: number; y: number; n: string; o: number; size?: number; warm?: number; dim?: number }> = ({ x, y, n, o, size = 64, warm = 0, dim = 0 }) => {
  if (o <= 0.01) return null;
  const sc = 0.6 + 0.4 * Math.min(1, o), w = Math.max(110, n.length * size * 0.62 + 56), h = size * 1.35;
  const fill = mix("#141A2A", "#3A2A0A", warm), col = mix(GOLD, "#FFE9A8", warm);
  return (
    <g opacity={Math.min(1, o * 1.3) * (1 - 0.45 * dim)} transform={`translate(${x},${y}) scale(${sc})`}>
      <ellipse cx={0} cy={-h / 2 - 10} rx={w * 0.9} ry={h * 0.9} fill="url(#warmGlow)" opacity={0.5 + 0.5 * warm} />
      <rect x={-w / 2} y={-h - 18} width={w} height={h} rx={h / 2} fill={fill} stroke={col} strokeWidth={5} />
      <path d={`M-14 -20 L14 -20 L0 -2 Z`} fill={col} />
      <text x={0} y={-18 - h / 2 + size * 0.36} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={size} fill={col}>{n}</text>
    </g>
  );
};
const PlusOne: React.FC<{ x: number; y: number; f: number; at: number }> = ({ x, y, f, at }) => {
  const t = (f - at) / 24; if (t < 0 || t > 1) return null;
  return <text x={x} y={y - t * 90} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={54} fill="#8FE08A" opacity={1 - t} style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.6))" }}>+1</text>;
};
const tagAt = (K: number, x: number, s: number, sit = 0, ax = 540, ay = G): [number, number] => { const [hx, hy] = zpt(K, headTop(x, G, s, sit), ax, ay); return [hx, hy - 18]; };
const XmasTree: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <g>
    <rect x={x - 14} y={G - 90} width={28} height={90} fill="#6A4630" />
    {[0, 1, 2].map((k) => <path key={k} d={`M${x - 150 + k * 30} ${G - 70 - k * 120} L${x} ${G - 260 - k * 120} L${x + 150 - k * 30} ${G - 70 - k * 120} Z`} fill={["#2E6A3E", "#357A46", "#3E8A4E"][k]} />)}
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={x + (random(`xt${i}`) - 0.5) * (220 - (i % 5) * 30)} cy={G - 110 - (i % 5) * 80 - random(`xy${i}`) * 30} r={9} fill={["#F5C451", "#E5484D", "#8FC0FF"][i % 3]} opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 10 + i))} />)}
    <path d={`M${x} ${G - 520} l10 22 24 2 -18 15 6 24 -22 -13 -22 13 6 -24 -18 -15 24 -2 Z`} fill="#F5C451" />
  </g>
);
const Clock: React.FC<{ x: number; y: number; text: string; o?: number }> = ({ x, y, text, o = 1 }) => (
  <g opacity={o}><rect x={x - 130} y={y - 50} width={260} height={90} rx={14} fill="#11131F" />
    <text x={x} y={y + 14} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={50} fill="#FF6B4A" style={{ filter: "drop-shadow(0 0 8px rgba(255,107,74,0.8))" }}>{text}</text></g>
);
const FrontDoor: React.FC<{ open: boolean; dark: number }> = ({ open, dark }) => (
  <g>
    <rect x={-70} y={750} width={430} height={G - 750} fill="#D8C2A2" />
    <rect x={40} y={800} width={320} height={G - 800} fill="#6E5040" />
    {!open && <><rect x={60} y={820} width={280} height={G - 820} fill="#8A5A3A" /><rect x={90} y={850} width={100} height={150} rx={6} fill="#7A4E32" /><rect x={210} y={850} width={100} height={150} rx={6} fill="#7A4E32" /><circle cx={300} cy={G - 330} r={12} fill="#C8A050" /></>}
    <rect x={-70} y={750} width={430} height={G - 750} fill="#0A0C24" opacity={dark} />
    {open ? <><rect x={60} y={820} width={280} height={G - 820} fill="#F6D9A0" /><circle cx={200} cy={1150} r={420} fill="url(#warmGlow)" opacity={0.9} />
      <path d={`M60 ${G} L-120 ${G + 260} L520 ${G + 260} L340 ${G} Z`} fill="#F6D9A0" opacity={0.25} /></>
      : <><rect x={130} y={870} width={140} height={110} rx={8} fill="#F6D9A0" /><path d="M200 870 v110 M130 925 h140" stroke="#6E5040" strokeWidth={6} />
        <circle cx={-20} cy={900} r={16} fill="#FFE2A0" /><circle cx={-20} cy={900} r={140} fill="url(#warmGlow)" /></>}
  </g>
);
// ================================================================ "what if every lie cost you a day"
const BASE = 18262;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const RED = "#FF6B5A";
const mixH = (a: string, b: string, t: number) => { const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b), k = Math.max(0, Math.min(1, t));
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
// days-left counter above the hero (svg coords; x,y = point just above the head)
const DayTag: React.FC<{ x: number; y: number; n: number; o: number; hit?: number; warm?: number; size?: number; pulse?: number }> = ({ x, y, n, o, hit = 0, warm = 0, size = 62, pulse = 0 }) => {
  if (o <= 0.01) return null;
  const txt = fmt(n), w = Math.max(240, txt.length * size * 0.6 + 70), h = size * 1.75;
  const col = mixH(mixH(GOLD, RED, hit), "#FFE9A8", warm), sc = (0.6 + 0.4 * Math.min(1, o)) * (1 + 0.08 * hit + 0.05 * pulse);
  return (
    <g opacity={Math.min(1, o * 1.3)} transform={`translate(${x},${y}) scale(${sc})`}>
      <ellipse cx={0} cy={-h / 2 - 10} rx={w * 0.85} ry={h * 0.85} fill="url(#warmGlow)" opacity={0.35 + 0.5 * warm + 0.3 * hit} />
      <rect x={-w / 2} y={-h - 18} width={w} height={h} rx={h / 2.4} fill={mixH("#141A2A", "#3A0E0E", hit * 0.7)} stroke={col} strokeWidth={5} />
      <path d={`M-14 -20 L14 -20 L0 -2 Z`} fill={col} />
      <text x={0} y={-18 - h + size * 0.98} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={size} fill={col}>{txt}</text>
      <text x={0} y={-18 - h + size * 1.52} textAnchor="middle" fontFamily={HAND} fontSize={size * 0.42} fill={col} opacity={0.85}>days left</text>
    </g>
  );
};
const MinusDay: React.FC<{ x: number; y: number; f: number; at: number; text?: string }> = ({ x, y, f, at, text = "-1 day" }) => {
  const t = (f - at) / 30; if (t < 0 || t > 1) return null;
  return <text x={x + 150} y={y - 120 - t * 110} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={60} fill={RED} opacity={1 - t * t} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.7))" }}>{text}</text>;
};
const hitAt = (f: number, at: number) => (f >= at ? Math.exp(-(f - at) / 9) : 0);
const step = (f: number, at: number) => (f >= at ? 1 : 0);
// counter value over the whole film (global seconds) — the story's arithmetic
const Bedroom: React.FC<{ morning?: number; children?: React.ReactNode }> = ({ morning = 1, children }) => (
  <Svg>
    <rect x={-400} y={-400} width={W + 800} height={G + 400} fill={mix("#4A4466", "#D9C6B0", morning)} />
    <rect x={-400} y={G} width={W + 800} height={800} fill={mix("#3A3040", "#9A7A60", morning)} />
    <rect x={-400} y={G - 20} width={W + 800} height={20} fill={mix("#2A2232", "#7A5A44", morning)} />
    <rect x={620} y={430} width={340} height={400} fill={mix("#1C2A5A", "#CFE6F5", morning)} />
    <rect x={620} y={430} width={340} height={400} fill="#FFE7B0" opacity={0.25 * morning} />
    <path d="M620 430 h340 v400 h-340 Z M790 430 v400 M620 630 h340" stroke="#5A4234" strokeWidth={14} fill="none" />
    <path d={`M560 400 Q600 640 590 860 L640 860 Q630 620 640 400 Z`} fill={mix("#6A4A6A", "#B8746A", morning)} opacity={0.9} />
    {children}
  </Svg>
);
const Bed: React.FC<{ x: number; top: number; w?: number }> = ({ x, top, w = 620 }) => (
  <g>
    <rect x={x - w / 2 - 30} y={top - 250} width={40} height={G - top + 250} rx={14} fill="#6A4630" />
    <rect x={x - w / 2} y={top} width={w} height={90} rx={20} fill="#E8E2D6" />
    <rect x={x - w / 2} y={top + 90} width={w} height={G - top - 90} fill="#7A5236" />
    <ellipse cx={x - w / 2 + 110} cy={top - 10} rx={100} ry={36} fill="#F6F1E7" stroke="#C9C2B0" strokeWidth={4} />
  </g>
);
const Blanket: React.FC<{ hx: number; bx: number; top: number; w?: number; s: number }> = ({ hx, bx, top, w = 620, s }) => (
  <path d={`M${hx - 70 * s} ${top - 6} Q${hx + 20 * s} ${top - 40 * s} ${hx + 140 * s} ${top - 115 * s} Q${hx + 200 * s} ${top - 130 * s} ${hx + 250 * s} ${top - 60 * s} L${bx + w / 2 + 10} ${top - 10} Q${bx + w / 2 + 24} ${top + 200} ${bx + w / 2 + 14} ${G - 6} L${hx - 90 * s} ${G - 6} Q${hx - 100 * s} ${top + 150} ${hx - 80 * s} ${top + 70} Z`} fill="#5E7AB8" stroke="#3E5A98" strokeWidth={5} strokeLinejoin="round" />
);
const Living: React.FC<{ night?: number; children?: React.ReactNode }> = ({ night = 0, children }) => (
  <Svg>
    <rect x={-400} y={-400} width={W + 800} height={G + 400} fill={mix("#D8C8B0", "#3E3656", night)} />
    <rect x={-400} y={G} width={W + 800} height={800} fill={mix("#8A6A50", "#2E2636", night)} />
    <rect x={720} y={460} width={260} height={320} fill={mix("#BFE0F5", "#16204A", night)} /><path d="M720 460 h260 v320 h-260 Z M850 460 v320" stroke="#4A3A34" strokeWidth={12} fill="none" />
    {night > 0.5 && <><rect x={110} y={-100} width={6} height={700} fill="#2A2232" /><path d="M70 600 L156 600 L140 550 L86 550 Z" fill="#F2D27E" /><circle cx={113} cy={640} r={300} fill="url(#warmGlow)" opacity={0.8} /></>}
    {children}
  </Svg>
);
const Ring: React.FC<{ x: number; y: number; f: number; o: number }> = ({ x, y, f, o }) => o <= 0.01 ? null : (
  <g opacity={o}>{[0, 1, 2].map((i) => { const t = ((f + i * 10) % 30) / 30; return <path key={i} d={`M${x + 30 + t * 40} ${y - 30 - t * 30} q${20 + t * 20} ${30 + t * 25} 0 ${60 + t * 55}`} stroke="#FFE9A8" strokeWidth={6} fill="none" opacity={1 - t} strokeLinecap="round" />; })}</g>
);
// big phone screen overlay with chat bubbles
const PhoneUI: React.FC<{ o: number; f: number; msgs: { t: string; me?: boolean; at: number }[]; name: string; typing?: [number, number] }> = ({ o, f, msgs, name, typing }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 230, top: 230, width: 620, height: 560, borderRadius: 60, background: "#10131C", padding: 22, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", opacity: Math.min(1, o * 1.3), transform: `translateY(${(1 - o) * 60}px) scale(${0.9 + 0.1 * o}) rotate(-3deg)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 42, background: "#EEF1F6", overflow: "hidden", position: "relative" }}>
      <div style={{ height: 90, background: "#DDE3EC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: "#2A3348" }}>{name}</div>
      <div style={{ padding: "26px 26px", display: "flex", flexDirection: "column", gap: 20 }}>
        {msgs.map((m, i) => { const k = pop(f, m.at, 10); return k <= 0.01 ? null : (
          <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "80%", padding: "16px 26px", borderRadius: 30, background: m.me ? "#3E8BFF" : "#FFFFFF", color: m.me ? "#FFFFFF" : "#1A2233",
            fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, opacity: Math.min(1, k * 1.3), transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: m.me ? "100% 100%" : "0 100%", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>{m.t}</div>); })}
        {typing && f >= typing[0] && f < typing[1] && <div style={{ alignSelf: "flex-end", padding: "14px 24px", borderRadius: 30, background: "#C8D8F0", fontSize: 40, letterSpacing: 6, color: "#3E5A88" }}>{".".repeat(1 + (Math.floor(f / 6) % 3))}</div>}
      </div>
    </div>
  </div>
);
// speech-bubble anchor right next to a head (side 1 = bubble to the right, -1 = to the left)
const beside = (K: number, x: number, s: number, sit = 0, side = 1): [number, number] => { const [tx, ty] = zpt(K, headTop(x, G, s, sit)); return [tx + side * 52 * s * K, ty + 100 * s * K]; };
const besideR = (K: number, x: number, s: number, sit = 0): [number, number] => { const [bx, by] = beside(K, x, s, sit, 1); return [bx + 70 * s * K, by - 40]; };
const Say: React.FC<{ text: string; x: number; y: number; o: number; size?: number; side?: 1 | -1 }> = (p) => <Bubble {...p} />;

// ================================================================ "what if every 'tomorrow' stole a day"
const PhoneUI2: React.FC<{ o: number; f: number; msgs: { t: string; me?: boolean; at: number }[]; name: string; draft?: string; draftK?: number; hover?: number; calling?: number }> = ({ o, f, msgs, name, draft = "", draftK = 0, hover = 0, calling = 0 }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 210, top: 250, width: 660, height: 640, borderRadius: 64, background: "#10131C", padding: 22, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", opacity: Math.min(1, o * 1.3), transform: `translateY(${(1 - o) * 60}px) scale(${0.9 + 0.1 * o}) rotate(-3deg)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#EEF1F6", overflow: "hidden", position: "relative" }}>
      <div style={{ height: 96, background: "#DDE3EC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 42, color: "#2A3348" }}>{name}</div>
      <div style={{ padding: "26px 26px", display: "flex", flexDirection: "column", gap: 20 }}>
        {msgs.map((m, i) => { const k = pop(f, m.at, 10); return k <= 0.01 ? null : (
          <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "84%", padding: "16px 26px", borderRadius: 30, background: m.me ? "#3E8BFF" : "#FFFFFF", color: m.me ? "#FFFFFF" : "#1A2233",
            fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, lineHeight: 1.2, opacity: Math.min(1, k * 1.3), transform: `scale(${0.7 + 0.3 * k})`, transformOrigin: m.me ? "100% 100%" : "0 100%", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>{m.t}</div>); })}
      </div>
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 24, height: 92, borderRadius: 46, background: "#FFFFFF", boxShadow: "0 2px 10px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", padding: "0 18px 0 32px" }}>
        <div style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 600, fontSize: 42, color: draft.length && draftK > 0 ? "#1A2233" : "#9AA3B5" }}>
          {draftK > 0 ? draft.slice(0, Math.round(draft.length * Math.min(1, draftK))) : "message"}{draftK > 0 && draftK < 1.01 && Math.floor(f / 8) % 2 ? "|" : ""}</div>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: draftK > 0.99 ? "#3E8BFF" : "#C8D2E2", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 38, fontWeight: 700, transform: `scale(${1 + 0.12 * hover})` }}>↑</div>
      </div>
      {hover > 0.01 && <div style={{ position: "absolute", right: 6, bottom: -40 + 40 * (1 - hover), width: 120, height: 150, borderRadius: "60px 60px 40px 40px", background: "#F6F1E7", border: "6px solid #141A2A", opacity: hover, transform: "rotate(-18deg)" }} />}
      {calling > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(30,140,90,${0.96 * Math.min(1, calling)})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ width: 170, height: 170, borderRadius: 85, background: "#F6F1E7", border: "6px solid #141A2A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 96 }}>👵</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: "#fff" }}>grandma</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 38, color: "#DFF5E8" }}>calling{".".repeat(1 + (Math.floor(f / 8) % 3))}</div></div>}
    </div>
  </div>
);
const Alarm: React.FC<{ o: number; f: number; snooze: number }> = ({ o, f, snooze }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 230, top: 280, width: 620, borderRadius: 50, background: "rgba(16,19,28,0.94)", padding: "36px 40px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", opacity: Math.min(1, o * 1.3),
    transform: `translateY(${(1 - o) * 60}px) rotate(${snooze > 0 ? 0 : Math.sin(f * 1.6) * 2}deg)` }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 130, color: "#FFFFFF", textAlign: "center", lineHeight: 1 }}>6:30</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 46, color: "#C8D2E2", textAlign: "center", marginTop: 10 }}>gym 💪</div>
    <div style={{ display: "flex", gap: 24, marginTop: 34 }}>
      <div style={{ flex: 1, padding: "22px 0", borderRadius: 30, background: snooze > 0 ? "#F5C451" : "#3A4050", color: snooze > 0 ? "#1A1A1A" : "#FFFFFF", fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, textAlign: "center", transform: `scale(${1 - 0.08 * Math.sin(Math.min(1, snooze) * Math.PI)})` }}>snooze</div>
      <div style={{ flex: 1, padding: "22px 0", borderRadius: 30, background: "#3A4050", color: "#FFFFFF", fontFamily: DISPLAY, fontWeight: 700, fontSize: 44, textAlign: "center" }}>stop</div>
    </div>
  </div>
);
const Note: React.FC<{ o: number; text: string; icon: string }> = ({ o, text, icon }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 90, right: 90, top: 250, padding: "26px 30px", borderRadius: 40, background: "rgba(246,247,250,0.96)", boxShadow: "0 18px 50px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", gap: 24,
    opacity: Math.min(1, o * 1.3), transform: `translateY(${(1 - Math.min(1, o)) * -80}px)` }}>
    <div style={{ width: 96, height: 96, borderRadius: 24, background: "#DDE6F4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 58 }}>{icon}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 44, color: "#1A2233", lineHeight: 1.15 }}>{text}</div>
  </div>
);
const Dishes: React.FC<{ x: number }> = ({ x }) => {
  const y = G - 350; // same height as the kitchen counter, standing on the floor
  return (
  <g>
    <rect x={x - 190} y={y + 20} width={380} height={G - y - 20} fill="#C9A27A" stroke="#9A7650" strokeWidth={5} />
    <rect x={x - 190} y={y + 20} width={190} height={G - y - 20} fill="none" stroke="#9A7650" strokeWidth={4} />
    <rect x={x - 200} y={y} width={400} height={26} rx={6} fill="#E8E2D6" />
    {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={x - 60 + (i % 2) * 12} cy={y - 10 - i * 16} rx={72} ry={13} fill={i % 3 ? "#F4F1EA" : "#E8E2D4"} stroke="#9A9488" strokeWidth={3} />)}
    {[0, 1, 2].map((i) => <rect key={`c${i}`} x={x + 50 + i * 34} y={y - 42 - (i % 2) * 18} width={30} height={42 + (i % 2) * 18} rx={6} fill={["#C8423B", "#5A7FC8", "#E8B840"][i]} stroke="#3A3040" strokeWidth={3} />)}
  </g>
  );
};
const Desk: React.FC<{ x: number; top: number }> = ({ x, top }) => (
  <g>
    <rect x={x - 170} y={top} width={340} height={20} rx={5} fill="#7A5236" /><rect x={x - 155} y={top + 20} width={16} height={G - top - 20} fill="#5A3A26" /><rect x={x + 139} y={top + 20} width={16} height={G - top - 20} fill="#5A3A26" />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={x - 130 + (i % 2) * 6} y={top - 9 - i * 8} width={130} height={9} rx={2} fill={i % 2 ? "#F4F1EA" : "#E8E4DA"} stroke="#B8B0A0" strokeWidth={2} transform={`rotate(${(i % 3 - 1) * 3} ${x - 65} ${top - 6 - i * 8})`} />)}
    <rect x={x + 30} y={top - 44} width={100} height={44} rx={5} fill="#C8423B" /><text x={x + 80} y={top - 14} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={22} fill="#FFF">TAXES</text>
  </g>
);
const Grandma: React.FC<PP> = (p) => <AdultPerson scarf={false} hair="#D8D4DC" bun glasses smile={0.9} {...p} />;
const GrandmaPanel: React.FC<{ f: number; o: number; smile?: number; phone?: boolean }> = ({ f, o, smile = 0.9, phone = true }) => (
  <Svg><Panel y={230} h={640} o={o} id="gmp" bg="#F0DCC0">
    <rect x={50} y={230} width={980} height={640} fill="#F0DCC0" />
    <rect x={640} y={330} width={260} height={280} fill="#CFE6F5" /><path d="M640 330 h260 v280 h-260 Z M770 330 v280" stroke="#5A4234" strokeWidth={10} fill="none" />
    <rect x={150} y={380} width={120} height={150} rx={6} fill="#C8A878" stroke="#6A4A30" strokeWidth={6} /><circle cx={210} cy={440} r={30} fill="#F6F1E7" />
    <rect x={50} y={800} width={980} height={80} fill="#B08A64" />
    <Stick x={420} y={800} s={0.9} f={f} face={1} scarf={false} hair="#D8D4DC" bun glasses smile={smile} hold={phone ? "phone" : undefined} arm={phone ? armTo(420, 800, 0.9, 420 + 70 * 0.9, 800 - 420 * 0.9) : undefined} />
  </Panel></Svg>
);
// ================================================================ "the day you notice your dad getting old"
const OldDad: React.FC<PP> = (p) => <Stick scarf={false} hair="#C9C4CC" glasses smile={0.5} {...p} />;
const YoungDad: React.FC<PP> = (p) => <Stick scarf={false} hair="#3A2A2A" smile={0.8} {...p} />;
const Son: React.FC<PP> = (p) => <Stick {...p} />;
const handAt = (x: number, s: number, a: [number, number], o: { face?: number; sit?: number } = {}) => { const h = armHand(a[0], a[1]); return bodyPt(x, G, s, h.hx, h.hy, o); };
const Jar: React.FC<{ x: number; y: number; lid?: number }> = ({ x, y, lid = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-34} y={-70} width={68} height={86} rx={14} fill="#F6E7C8" stroke="#8A6A40" strokeWidth={5} opacity={0.95} />
    <rect x={-26} y={-40} width={52} height={50} rx={8} fill="#D94A3A" opacity={0.85} />
    <rect x={-38} y={-88 - lid * 60} width={76} height={22} rx={6} fill="#C8A040" stroke="#7A5A20" strokeWidth={4} transform={`rotate(${lid * 40} 0 ${-77 - lid * 60})`} />
  </g>
);
const TV: React.FC<{ x: number; y: number; f: number; on?: number }> = ({ x, y, f, on = 1 }) => {
  const fl = 0.75 + 0.25 * Math.sin(f / 3) * Math.sin(f / 7);
  return (<g>
    <rect x={x - 150} y={y - 100} width={300} height={190} rx={12} fill="#15161E" />
    <rect x={x - 135} y={y - 86} width={270} height={162} rx={6} fill={on ? `rgb(${Math.round(120 * fl)},${Math.round(160 * fl)},${Math.round(230 * fl)})` : "#1A1C24"} />
    <rect x={x - 12} y={y + 90} width={24} height={60} fill="#15161E" /><rect x={x - 80} y={y + 145} width={160} height={14} rx={6} fill="#15161E" />
    {on > 0 && <circle cx={x} cy={y} r={420} fill="#8AB8FF" opacity={0.08 * fl} />}
  </g>);
};
const Bike: React.FC<{ x: number; y: number; s?: number; f: number; v?: number }> = ({ x, y, s = 1, f, v = 0 }) => {
  const r = 70 * s, rot = (f * v * 6) % 360;
  const wheel = (cx: number) => (<g key={cx}><circle cx={cx} cy={y - r} r={r} fill="none" stroke="#2A2632" strokeWidth={9 * s} />
    {[0, 60, 120].map((d) => <line key={d} x1={cx} y1={y - r} x2={cx + Math.cos(((d + rot) * Math.PI) / 180) * r} y2={y - r + Math.sin(((d + rot) * Math.PI) / 180) * r} stroke="#6A6670" strokeWidth={3 * s} />)}</g>);
  return (<g>
    {wheel(x - 95 * s)}{wheel(x + 95 * s)}
    <path d={`M${x - 95 * s} ${y - r} L${x - 20 * s} ${y - r - 70 * s} L${x + 60 * s} ${y - r - 70 * s} L${x + 95 * s} ${y - r} M${x - 20 * s} ${y - r - 70 * s} L${x + 5 * s} ${y - r} L${x + 60 * s} ${y - r - 70 * s}`} stroke="#D94A3A" strokeWidth={10 * s} fill="none" strokeLinejoin="round" />
    <path d={`M${x - 30 * s} ${y - r - 78 * s} h${-40 * s}`} stroke="#2A2632" strokeWidth={12 * s} strokeLinecap="round" />
    <path d={`M${x + 60 * s} ${y - r - 70 * s} L${x + 70 * s} ${y - r - 115 * s} h${30 * s}`} stroke="#2A2632" strokeWidth={8 * s} fill="none" strokeLinecap="round" />
  </g>);
};
const Sepia: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <AbsoluteFill style={{ filter: `sepia(${0.55 * o}) saturate(${1 + 0.25 * o}) contrast(1.02)` }}>{children}
    <AbsoluteFill style={{ background: "radial-gradient(75% 60% at 50% 45%, rgba(255,214,150,0.18), rgba(60,30,10,0.45) 100%)", opacity: o, pointerEvents: "none" }} />
  </AbsoluteFill>
);
const Confetti: React.FC<{ f: number; n?: number }> = ({ f, n = 40 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const x = (random(`cx${i}`) * W * 1.1) - 40 + Math.sin(f / 20 + i) * 30, y = ((f * (2 + random(`cs${i}`) * 3) + random(`cy${i}`) * 1600) % 1600) - 100;
    return <rect key={i} x={x} y={y} width={14} height={22} rx={3} fill={["#F5C451", "#D94A3A", "#4FA3E0", "#7BC67A", "#E07AB0"][i % 5]} transform={`rotate(${f * 4 + i * 37} ${x + 7} ${y + 11})`} />; })}</g>
);
const CallCard: React.FC<{ o: number; f: number; name: string; sub: string }> = ({ o, f, name, sub }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 90, right: 90, top: 210, padding: "28px 32px", borderRadius: 44, background: "rgba(30,140,90,0.96)", boxShadow: "0 18px 50px rgba(0,0,0,0.45)", display: "flex", alignItems: "center", gap: 26,
    opacity: o, transform: `translateY(${(1 - o) * -70}px) rotate(${Math.sin(f / 2) * 0.6 * o}deg)` }}>
    <div style={{ width: 100, height: 100, borderRadius: 50, background: "#F6F1E7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>👴</div>
    <div><div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, color: "#fff" }}>{name}</div><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 36, color: "#DFF5E8" }}>{sub}</div></div>
  </div>
);

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const s = (d: number) => interpolate(f, [d, d + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [0, 14], [0, 1], clamp) }}>
      <AbsoluteFill style={{ background: "rgba(4,10,18,0.82)" }} />
      <div style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, letterSpacing: 6, color: "#E6EEF5", opacity: s(6) }}>follow for more</div>
      <div style={{ position: "absolute", top: 785, width: "100%", textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 120, letterSpacing: 3, color: GOLD, textShadow: "0 0 24px rgba(245,196,81,0.5)", transform: `scale(${0.7 + 0.3 * s(14)})`, opacity: s(14) }}>STORIES</div>
      <div style={{ position: "absolute", top: 960, width: "100%", textAlign: "center", fontFamily: HAND, fontSize: 52, color: SCARF, opacity: s(24) }}>stickstories</div>
    </AbsoluteFill>
  );
};
const Local: React.FC<{ render: (f: number) => React.ReactNode }> = ({ render }) => <>{render(useCurrentFrame())}</>;

// ================================================================ "4 years. nothing grew." — the bamboo story, text-only
const Txt: React.FC<{ f: number; lines: { t: string; at: number; gold?: boolean; size?: number; out?: number }[]; top?: number }> = ({ f, lines, top = 200 }) => (
  <div style={{ position: "absolute", top, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    {lines.map((l, i) => { const o = Math.min(1, pop(f, l.at, 11)) * (l.out !== undefined ? fadeOut(f, l.out, 8) : 1); const k = pop(f, l.at, 11);
      return <div key={i} style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: l.size ?? 86, lineHeight: 1.1, textAlign: "center", color: l.gold ? GOLD : "#FFFFFF", opacity: Math.min(1, o * 1.4),
        transform: `translateY(${(1 - Math.min(1, k)) * 30}px) scale(${0.85 + 0.15 * k})`, textShadow: l.gold ? "0 0 30px rgba(245,196,81,0.5), 0 6px 22px rgba(0,0,0,0.85)" : "0 6px 22px rgba(0,0,0,0.85)" }}>{l.t}</div>; })}
  </div>
);
const TopShade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,18,0.72) 0%, rgba(8,8,18,0.35) 24%, transparent 36%, transparent 80%, rgba(8,8,18,0.5) 100%)", pointerEvents: "none" }} />;
const hx2 = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixX = (a: string, b: string, t: number) => { const A = hx2(a), B = hx2(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, "0")).join(""); };
const PX = 600;   // the seed spot
const HX0 = 400;  // the man
// field: sky + hills + soil; tone 0 day, 1 dusk, 2 night/rain
const Field: React.FC<{ f: number; tone?: number; rain?: number; children?: React.ReactNode; k?: number; soil?: boolean }> = ({ f, tone = 0, rain = 0, children, k = 1, soil = true }) => {
  const n = Math.min(1, tone / 2);
  return (
    <Svg>
      <Sky top={mixX(mixX("#7FB2E8", "#E89A6A", Math.min(1, tone)), "#0E1636", Math.max(0, tone - 1))} mid={mixX(mixX("#B8D8F2", "#F6C08A", Math.min(1, tone)), "#26305E", Math.max(0, tone - 1))} bot={mixX(mixX("#E6F0F6", "#FCE0B8", Math.min(1, tone)), "#3A4470", Math.max(0, tone - 1))} id={"fs" + Math.round(tone * 10)} />
      {tone < 1.5 && <Sun x={820} y={760} r={70} color="#FFF0C0" glow={0.7} />}
      {tone > 1.5 && <Stars f={f} n={80} y1={900} />}
      <Stage k={k}>
        <path d={`M-3000 1170 L-800 1180 Q-200 1060 300 1150 Q760 1060 1300 1160 Q1700 1080 1900 1170 L4000 1170 L4000 ${G + 10} L-3000 ${G + 10} Z`} fill={mix("#7FA860", "#2E4434", n)} />
        <rect x={-1200} y={G} width={W + 2400} height={1400} fill={mix("#8A6A44", "#3A2C22", n)} />
        <rect x={-1200} y={G} width={W + 2400} height={16} fill={mix("#6E9A54", "#2E4A30", n)} />
        {soil && <ellipse cx={PX} cy={G + 6} rx={110} ry={20} fill={mix("#5A3E26", "#2A1E16", n)} />}
        {children}
      </Stage>
      {rain > 0 && <g opacity={rain}>{Array.from({ length: 110 }, (_, i) => { const x = (random(`rx${i}`) * (W + 300) - f * 6) % (W + 300), y = (random(`ry${i}`) * H + f * 46) % H; const X = x < 0 ? x + W + 300 : x;
        return <line key={i} x1={X} y1={y} x2={X - 14} y2={y + 46} stroke="#B8C8E0" strokeWidth={3} opacity={0.6} />; })}</g>}
    </Svg>
  );
};
// watering can held at a target point; pour 0..1 tilts and drips
const Can: React.FC<{ x: number; y: number; pour: number; f: number; s?: number }> = ({ x, y, pour, f, s = 1 }) => (
  <g>
    <g transform={`translate(${x},${y}) rotate(${pour * 28}) scale(${s})`}>
      <path d="M-10 -10 Q-10 -46 22 -46 Q54 -46 54 -10" stroke="#5A7A9A" strokeWidth={8} fill="none" />
      <rect x={-16} y={-14} width={78} height={64} rx={12} fill="#7FA6C8" stroke="#4E6E8E" strokeWidth={5} />
      <path d="M58 6 L112 -18 L116 -10 L62 20 Z" fill="#7FA6C8" stroke="#4E6E8E" strokeWidth={4} />
    </g>
    {pour > 0.5 && Array.from({ length: 7 }, (_, i) => { const t = ((f * 1.6 + i * 9) % 60) / 60, sx = x + 100 * s * Math.cos(pour * 0.5) + 6, sy = y + 30 * s;
      return <ellipse key={i} cx={sx + t * 14} cy={sy + t * (G - sy)} rx={5} ry={9} fill="#9CCBF0" opacity={0.85} />; })}
  </g>
);
const Waterer: React.FC<{ f: number; x?: number; tired?: number; pour?: number; s?: number; smile?: number; frown?: number }> = ({ f, x = HX0, tired = 0, pour = 1, s = 0.95, smile = 0.4, frown = 0 }) => {
  const tx = x + 150 * s, ty = G - 250 * s;
  return <g><Hero x={x} y={G} s={s} f={f} face={1} arm={armTo(x, G, s, tx, ty)} tired={tired} smile={smile} frown={frown} look={0.6} /><Can x={tx - 10} y={ty + 6} pour={pour} f={f} s={s} /></g>;
};
// a bamboo grove: n stalks growing to height h
const Bamboo: React.FC<{ x: number; h: number; f: number; w?: number; seed?: string }> = ({ x, h, f, w = 30, seed = "b" }) => {
  if (h <= 2) return null;
  if (h < 70) return <path d={`M${x - 16} ${G} Q${x} ${G - h * 1.4} ${x + 16} ${G} Z`} fill="#7DBA4E" stroke="#4E8A34" strokeWidth={4} />;
  const sway = Math.sin(f / 34 + x) * h * 0.012, top = G - h, segs = Math.floor(h / 120);
  const px = (y: number) => x + sway * ((G - y) / h) ** 2;
  return (<g>
    <path d={`M${x - w / 2} ${G} Q${x - w / 2} ${top + h / 2} ${px(top) - w / 3} ${top} L${px(top) + w / 3} ${top} Q${x + w / 2} ${top + h / 2} ${x + w / 2} ${G} Z`} fill="#7DBA4E" stroke="#4E8A34" strokeWidth={4} />
    {Array.from({ length: segs }, (_, i) => { const y = G - (i + 1) * 120; return <path key={i} d={`M${px(y) - w / 2 - 2} ${y} Q${px(y)} ${y + 8} ${px(y) + w / 2 + 2} ${y}`} stroke="#3E7428" strokeWidth={5} fill="none" />; })}
    {Array.from({ length: Math.min(14, Math.floor(h / 160)) }, (_, i) => { const y = top + 40 + i * 110 + random(`${seed}ly${i}`) * 40, sd = i % 2 ? 1 : -1, L = 70 + random(`${seed}ll${i}`) * 50;
      return <path key={i} d={`M${px(y)} ${y} q${sd * L * 0.5} ${-30} ${sd * L} ${10} q${-sd * L * 0.5} ${6} ${-sd * L} ${-10} Z`} fill="#5E9E3A" />; })}
  </g>);
};
const Grove: React.FC<{ f: number; h: number }> = ({ f, h }) => (<g>
  {[[-70, 0.82, "a"], [90, 0.9, "c"], [0, 1, "b"], [170, 0.7, "d"], [-150, 0.66, "e"]].map(([dx, k, sd]) => <Bamboo key={sd as string} x={PX + (dx as number)} h={h * (k as number)} f={f} seed={sd as string} w={h > 1500 ? 40 : 30} />)}
</g>);
const DayPill: React.FC<{ text: string; o: number; top?: number }> = ({ text, o, top = 120 }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", opacity: o }}>
    <div style={{ padding: "10px 32px 12px", borderRadius: 999, background: SCARF, fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, color: "#FFF6EA", boxShadow: "0 10px 0 #7A2622" }}>{text}</div>
  </div>
);

// ================================================================ "the last meter" v2 — text-only, full rig animation
type V = [number, number];
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const rot = (p: V, a: number): V => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const DEG = Math.PI / 180;
const DQ = 1500, GY0 = DQ + 120, FL2 = GY0 + 22, SW = 150, LX = 540 + SW - 39, RUNG = 50, MX = 470, S0 = 0.62;
const ik2 = (A: V, T: V, L1: number, L2: number, pref: V) => {
  const dx = T[0] - A[0], dy = T[1] - A[1], d0 = Math.hypot(dx, dy) || 1, d = Math.min(Math.max(d0, Math.abs(L1 - L2) + 2), L1 + L2 - 0.5);
  const base = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const cand = [base + c, base - c].map((a) => [A[0] + Math.cos(a) * L1, A[1] + Math.sin(a) * L1] as V);
  const sc = (m: V) => (m[0] - A[0]) * pref[0] + (m[1] - A[1]) * pref[1];
  return { m: sc(cand[0]) >= sc(cand[1]) ? cand[0] : cand[1], e: [A[0] + (dx / d0) * d, A[1] + (dy / d0) * d] as V };
};
type Pose = { hip: V; t: number; tilt?: number; hF?: V; hB?: V; fF: V; fB: V; elb?: V };
type Expr = { smile?: number; frown?: number; grin?: boolean; open?: number; brow?: number; closed?: boolean; look?: number; tired?: number; sweat?: number };
type PickS = { G: V; a: number };
const solve = (p: Pose) => {
  const u: V = [Math.sin(p.t), -Math.cos(p.t)], ht = p.t + (p.tilt ?? 0);
  const sh: V = [p.hip[0] + u[0] * 140 + 4, p.hip[1] + u[1] * 140], nk: V = [p.hip[0] + u[0] * 160 + 6, p.hip[1] + u[1] * 160];
  const hc = add(nk, rot([4, -46], ht)), lamp = add(nk, rot([56, -72], ht)), ld = rot([0.94, 0.34], ht);
  return { sh, nk, hc, ht, lamp, ld };
};
const pickPts = (k: PickS) => { const d: V = [Math.cos(k.a * DEG), Math.sin(k.a * DEG)], n: V = [-d[1], d[0]];
  return { d, n, E: add(k.G, [-d[0] * 55, -d[1] * 55]) as V, T: add(k.G, [d[0] * 170, d[1] * 170]) as V }; };
const PickL: React.FC<{ k: PickS; o?: number }> = ({ k, o = 1 }) => {
  const { d, n, E, T } = pickPts(k), hw = 64;
  const head = `M${T[0] + n[0] * hw - d[0] * 10} ${T[1] + n[1] * hw - d[1] * 10} Q${T[0] + d[0] * 22} ${T[1] + d[1] * 22} ${T[0] - n[0] * hw - d[0] * 10} ${T[1] - n[1] * hw - d[1] * 10}`;
  return (<g opacity={o}>
    <line x1={E[0]} y1={E[1]} x2={T[0]} y2={T[1]} stroke="#3A2414" strokeWidth={17} strokeLinecap="round" />
    <line x1={E[0]} y1={E[1]} x2={T[0]} y2={T[1]} stroke="#9A6634" strokeWidth={11} strokeLinecap="round" />
    <path d={head} stroke="#2A2C34" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={head} stroke="#A8B0BC" strokeWidth={15} fill="none" strokeLinecap="round" />
    <path d={head} stroke="#E4E9F0" strokeWidth={4} fill="none" strokeLinecap="round" transform={`translate(${-d[0] * 4},${-d[1] * 4})`} />
    <rect x={T[0] - 11} y={T[1] - 11} width={22} height={22} rx={5} fill="#5A5E68" transform={`rotate(${k.a} ${T[0]} ${T[1]})`} />
  </g>);
};
// the character rig: two-bone IK for arms + legs, helmet with lamp
// ================================================================ "the mountain" — rig v3 (eye shine, mitts, beanie, pack, pole, rim light, squash, breath)
type Look = { hat?: string; hair?: string; pack?: string; mitt?: string; scarf?: boolean; pole?: boolean };
const Rig2: React.FC<{ x: number; y: number; s?: number; face?: number; f: number; p: Pose; ex?: Expr; lk?: Look; wind?: number; rim?: number; rimDir?: number; sq?: number; rotB?: number; breath?: number; shadow?: number; dim?: number; glowHand?: number }> =
  ({ x, y, s = S0, face = 1, f, p, ex = {}, lk = {}, wind = 0, rim = 0, rimDir = -1, sq = 1, rotB = 0, breath = 0, shadow = 1, dim = 0 }) => {
  const { sh, nk, hc, ht } = solve(p);
  const hF = p.hF ?? [sh[0] + 14, sh[1] + 150], hB = p.hB ?? [sh[0] - 8, sh[1] + 150];
  const ep = p.elb ?? [-0.25, 1];
  const aF = ik2(sh, hF, 84, 78, ep), aB = ik2(sh, hB, 84, 78, ep);
  const lF = ik2([p.hip[0] + 6, p.hip[1]], p.fF, 106, 102, [1, 0.1]), lB = ik2([p.hip[0] - 6, p.hip[1]], p.fB, 106, 102, [1, 0.1]);
  const st = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 12 };
  const blink = ((f + 37) % 140) < 4 ? 0.12 : 1, br = ex.brow ?? 0, lkx = ex.look ?? 0;
  const mitt = lk.mitt ?? "#3A6EA8", hat = lk.hat, pack = lk.pack, BACK = "#C9BEAA";
  const foot = (l: { e: V }, c: string) => <path d={`M${l.e[0] - 6} ${l.e[1] - 2} l26 0`} stroke={c} {...st} strokeWidth={15} />;
  const hand = (m: V, e: V, back: boolean) => { const a = Math.atan2(e[1] - m[1], e[0] - m[0]);
    return <g transform={`translate(${e[0]},${e[1]}) rotate(${a / DEG})`}><ellipse cx={4} cy={0} rx={13} ry={11} fill={back ? mixX(mitt, "#000000", 0.25) : mitt} stroke="#141A2A" strokeWidth={2.5} /><ellipse cx={0} cy={-10} rx={5} ry={6} fill={back ? mixX(mitt, "#000000", 0.25) : mitt} stroke="#141A2A" strokeWidth={2.5} /></g>; };
  const scarfTail = (w: number) => `M${nk[0] - 10} ${nk[1] + 16} Q${nk[0] - 30 - 50 * w - 6 * Math.sin(f / 9)} ${nk[1] + 44 - 30 * w + 8 * w * Math.sin(f / 2.2)} ${nk[0] - 36 - 110 * w - 8 * Math.sin(f / 7)} ${nk[1] + 78 - 66 * w + 14 * w * Math.sin(f / 1.7)}`;
  const rimF = rim > 0 ? ` drop-shadow(${rimDir * face * 5}px -2px 1px rgba(255,196,120,${0.9 * rim}))` : "";
  const sx = 1 + (1 - sq) * 0.8;
  return (
    <g opacity={1 - dim * 0.35}>
      {shadow > 0 && <ellipse cx={x} cy={y + 3} rx={80 * s} ry={11 * s} fill="#000" opacity={0.3 * shadow} />}
      <g transform={`translate(${x},${y}) rotate(${rotB}) scale(${s * face * sx},${s * sq})`} style={{ filter: `drop-shadow(0 0 2.5px rgba(12,8,14,0.95))${rimF}` }}>
        <path d={`M${p.hip[0] - 6} ${p.hip[1]} L${lB.m[0]} ${lB.m[1]} L${lB.e[0]} ${lB.e[1]}`} stroke={BACK} {...st} />{foot(lB, "#5A4636")}
        <path d={`M${sh[0]} ${sh[1]} L${aB.m[0]} ${aB.m[1]} L${aB.e[0]} ${aB.e[1]}`} stroke={BACK} {...st} />{hand(aB.m, aB.e, true)}
        {pack && <g transform={`translate(${p.hip[0]},${p.hip[1]}) rotate(${p.t / DEG})`}>
          <rect x={-62} y={-150} width={56} height={118} rx={16} fill={pack} stroke="#141A2A" strokeWidth={4} />
          <rect x={-58} y={-96} width={44} height={30} rx={8} fill={mixX(pack, "#000000", 0.2)} />
          <rect x={-66} y={-166} width={60} height={26} rx={12} fill="#6A8A5A" stroke="#141A2A" strokeWidth={3} />
        </g>}
        {lk.pole && <line x1={aF.e[0]} y1={aF.e[1]} x2={aF.e[0] + 40} y2={Math.max(aF.e[1] + 60, -4)} stroke="#8A8E98" strokeWidth={6} strokeLinecap="round" />}
        <path d={`M${p.hip[0]} ${p.hip[1]} Q${(p.hip[0] + sh[0]) / 2 + 10 * Math.cos(p.t)} ${(p.hip[1] + sh[1]) / 2 + 6 * Math.sin(p.t)} ${sh[0]} ${sh[1]} L${nk[0]} ${nk[1]}`} stroke={CREAM} {...st} strokeWidth={14} />
        {pack && <path d={`M${sh[0] - 6} ${sh[1] - 4} Q${sh[0] + 10} ${(sh[1] + p.hip[1]) / 2} ${p.hip[0] - 4} ${p.hip[1] - 30}`} stroke="#2A3A4A" strokeWidth={7} fill="none" strokeLinecap="round" />}
        <path d={`M${p.hip[0] + 6} ${p.hip[1]} L${lF.m[0]} ${lF.m[1]} L${lF.e[0]} ${lF.e[1]}`} stroke={CREAM} {...st} />{foot(lF, "#6A5442")}
        {lk.scarf !== false && <path d={`M${nk[0] - 18} ${nk[1] + 10} Q${nk[0]} ${nk[1] + 24} ${nk[0] + 20} ${nk[1] + 8}`} stroke={SCARF} strokeWidth={16} fill="none" strokeLinecap="round" />}
        {lk.scarf !== false && <path d={scarfTail(wind)} stroke={SCARF} strokeWidth={13} fill="none" strokeLinecap="round" />}
        <g transform={`translate(${hc[0]},${hc[1]}) rotate(${ht / DEG})`}>
          <ellipse cx={0} cy={0} rx={40} ry={46} fill={SKIN} stroke={CREAM} strokeWidth={5} />
          {!hat && <path d="M-40 -12 Q-34 -52 4 -48 Q36 -46 40 -16 Q14 -32 -40 -12 Z" fill={lk.hair ?? "#4A4256"} />}
          <ellipse cx={24} cy={12} rx={9} ry={6} fill="#F2A6A0" opacity={0.45} />
          {[-1, 1].map((k) => { const ex0 = 2 + k * 15 + lkx * 4;
            return (<g key={k}>
              {ex.closed ? <path d={`M${ex0 - 7} 0 Q${ex0} 7 ${ex0 + 7} 0`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                : <g><ellipse cx={ex0} cy={0} rx={5.2} ry={7 * blink} fill={INKD} />{blink > 0.5 && <circle cx={ex0 + 1.6} cy={-2.6} r={1.9} fill="#FFFFFF" />}</g>}
              <path d={k < 0 ? `M${ex0 - 8} -14 L${ex0 + 7} ${-14 + br * 5}` : `M${ex0 - 7} ${-14 + br * 5} L${ex0 + 8} -14`} stroke={INKD} strokeWidth={3.8} strokeLinecap="round" />
              {(ex.tired ?? 0) > 0 && <path d={`M${ex0 - 8} 10 Q${ex0} 15 ${ex0 + 8} 10`} stroke="#7B6A9E" strokeWidth={2 + 2.5 * (ex.tired ?? 0)} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * (ex.tired ?? 0)} />}
            </g>); })}
          {ex.grin ? <g><path d="M-10 16 Q6 44 26 16 Z" fill="#fff" stroke={INKD} strokeWidth={3.5} strokeLinejoin="round" /><path d="M-7 20 Q6 26 23 20" stroke={INKD} strokeWidth={2} fill="none" /></g>
            : (ex.open ?? 0) > 0.05 ? <ellipse cx={6} cy={24} rx={6 + 2 * (ex.open ?? 0)} ry={3 + 7 * (ex.open ?? 0)} fill="#5B1E25" stroke={INKD} strokeWidth={3} />
            : (ex.frown ?? 0) > 0.05 ? <path d={`M-4 26 Q6 ${26 - 8 * (ex.frown ?? 0)} 16 26`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            : <path d={`M-4 22 Q6 ${22 + 9 * (ex.smile ?? 0.3)} 16 22`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
          {hat && <g>
            <path d="M-45 -12 Q-44 -70 2 -70 Q48 -70 47 -12 Z" fill={hat} stroke="#141A2A" strokeWidth={3.5} />
            {[-26, -10, 6, 22, 36].map((xx) => <path key={xx} d={`M${xx} -18 Q${xx + 2} -44 ${xx * 0.6} -64`} stroke={mixX(hat, "#000000", 0.22)} strokeWidth={3} fill="none" />)}
            <path d="M-48 -14 L50 -14" stroke={mixX(hat, "#FFFFFF", 0.3)} strokeWidth={15} strokeLinecap="round" />
            <circle cx={-6 - 8 * wind} cy={-78 + 2 * Math.sin(f / 4)} r={13} fill="#F6F1E7" stroke="#141A2A" strokeWidth={3} />
          </g>}
          {breath > 0 && [0, 1, 2].map((i) => { const ph = ((f + i * 17) % 50) / 50;
            return <circle key={i} cx={40 + ph * 70} cy={22 - ph * 20} r={6 + ph * 16} fill="#FFFFFF" opacity={breath * 0.45 * (1 - ph) * sm(0, 0.15, ph)} />; })}
        </g>
        <path d={`M${sh[0]} ${sh[1]} L${aF.m[0]} ${aF.m[1]} L${aF.e[0]} ${aF.e[1]}`} stroke={CREAM} {...st} />{hand(aF.m, aF.e, false)}
      </g>
    </g>
  );
};
// --- walking on any ground function (feet IK onto the terrain)
type GY = (x: number) => number;
const walkP = (x: number, dist: number, s: number, face: number, gy: GY, o: { lean?: number; stride?: number; lift?: number; arm?: number; tilt?: number } = {}): { y: number; p: Pose } => {
  const L = o.stride ?? 44, cyc4 = 4 * L * s, ph = dist / cyc4, rootY = gy(x);
  const foot = (off: number): V => { const u = (((ph + off) % 1) + 1) % 1; let lx: number, lift: number;
    if (u < 0.5) { lx = L - (u / 0.5) * 2 * L; lift = 0; } else { const v = (u - 0.5) / 0.5; lx = -L + sm(0, 1, v) * 2 * L; lift = Math.sin(Math.PI * v) * (o.lift ?? 24); }
    const wx = x + face * s * lx; return [lx, (gy(wx) - rootY) / s - lift]; };
  const fF = foot(0), fB = foot(0.5), a = Math.sin(ph * Math.PI * 2) * (o.arm ?? 40);
  const avg = (fF[1] + fB[1]) / 2, bob = -Math.abs(Math.cos(ph * Math.PI * 2)) * 6;
  const t = 0.12 + (o.lean ?? 0);
  return { y: rootY, p: { hip: [t * 30, -198 + avg * 0.7 + bob], t, tilt: o.tilt ?? -0.05, fF, fB, hF: [30 + t * 120 + a, -190 + avg * 0.5], hB: [t * 120 - a, -192 + avg * 0.5] } };
};
const mixP = (a: Pose, b: Pose, t: number): Pose => ({ hip: lv(a.hip, b.hip, t), t: lerp(a.t, b.t, t), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, t), fF: lv(a.fF, b.fF, t), fB: lv(a.fB, b.fB, t),
  hF: lv(a.hF ?? [24, -190], b.hF ?? [24, -190], t), hB: lv(a.hB ?? [0, -190], b.hB ?? [0, -190], t), elb: t < 0.5 ? a.elb : b.elb });
const STAND2 = (o: Partial<Pose> = {}): Pose => ({ hip: [0, -203], t: 0.03, tilt: 0, fF: [38, 0], fB: [-30, 0], hF: [26, -196], hB: [-4, -196], ...o });
// climbing on a wall (holds every HOLD px)
const HOLD = 50;
const climb2 = (c: number, ybase: number, s = S0): { y: number; p: Pose } => {
  const rootY = ybase - c * HOLD;
  const limb = (o: number, base: number, lx: number): V => { const u = (c + o) / 2, k = Math.floor(u), fr = u - k, r = 2 * k + 2 * sm(0.45, 1, fr); return [lx, (ybase - (r + base) * HOLD - rootY) / s]; };
  const hop = (o: number) => { const u = (c + o) / 2, fr = u - Math.floor(u); return Math.sin(Math.PI * sm(0.45, 1, fr)) * 26; };
  const hF = limb(0, 5, 70), hB = limb(1, 5, 62), fF = limb(1, 0, 58), fB = limb(0, 0, 52);
  return { y: rootY, p: { hip: [-6, -200], t: 0.1, tilt: -0.32, hF, hB, fF: [fF[0] - hop(1) * 0.5, fF[1] - hop(1)], fB: [fB[0] - hop(0) * 0.5, fB[1] - hop(0)], elb: [-0.6, 0.6] } };
};
// --- word-by-word text with weight
type WL = { t: string; at: number; gold?: boolean; size?: number; out?: number; shake?: boolean };
const TxtW: React.FC<{ f: number; lines: WL[]; top?: number }> = ({ f, lines, top = 230 }) => (
  <div style={{ position: "absolute", top, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    {lines.map((l, i) => { const words = l.t.split(" "), out = l.out !== undefined ? fadeOut(f, l.out, 8) : 1, sz = l.size ?? 86;
      const lineK = sm(l.at, l.at + 6, f), shake = l.shake && f > l.at + words.length * 4 && f < l.at + words.length * 4 + 10 ? Math.sin(f * 3.1) * 4 * (1 - (f - l.at - words.length * 4) / 10) : 0;
      return (<div key={i} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: sz * 0.26, opacity: out, transform: `translateX(${shake}px)` }}>
        {words.map((w, j) => { const at = l.at + j * 4, k = Math.min(1, pop(f, at, 10)), o = Math.min(1, sm(at, at + 4, f) * 1.2);
          return <span key={j} style={{ display: "inline-block", fontFamily: DISPLAY, fontWeight: 700, fontSize: sz, lineHeight: 1.08, color: l.gold ? GOLD : "#FFFFFF", opacity: o * (lineK > 0 || at < 0 ? 1 : 0),
            transform: `translateY(${(1 - k) * 34}px) scale(${0.7 + 0.3 * pop(f, at, 10)}) rotate(${(1 - k) * (j % 2 ? 6 : -6)}deg)`,
            textShadow: l.gold ? `0 0 ${26 + 10 * Math.sin(f / 6)}px rgba(245,196,81,0.55), 0 6px 22px rgba(0,0,0,0.85)` : "0 6px 22px rgba(0,0,0,0.85)" }}>{w}</span>; })}
      </div>); })}
  </div>
);
// --- palettes per act
type Pal = { top: string; bot: string; far: string; mid: string; near: string; ground: string; rock: string; snow: number; grass: number; stars: number; sun?: [number, number, number]; moon?: [number, number]; haze: string };
const PAL: Record<string, Pal> = {
  morning: { top: "#7DB6EA", bot: "#EAF4F8", far: "#A9C2DA", mid: "#7F9CB8", near: "#5E7A92", ground: "#6E8A4E", rock: "#7A6A58", snow: 0, grass: 1, stars: 0, sun: [880, 420, 1], haze: "#EAF4F8" },
  high: { top: "#5F9EE0", bot: "#D6EBF6", far: "#B8CCE0", mid: "#8CA6C0", near: "#687F96", ground: "#8A7A66", rock: "#6A5C4C", snow: 0.45, grass: 0, stars: 0, sun: [860, 300, 1], haze: "#D6EBF6" },
  storm: { top: "#2E3644", bot: "#6A7482", far: "#4E5868", mid: "#3E4756", near: "#323A46", ground: "#C8D0DA", rock: "#4A4E58", snow: 1, grass: 0, stars: 0, haze: "#7A8492" },
  night: { top: "#070C22", bot: "#202A52", far: "#2A3666", mid: "#1E2850", near: "#161E3E", ground: "#8E9CC0", rock: "#2E3450", snow: 1, grass: 0, stars: 1, moon: [820, 330], haze: "#2A3666" },
  dawn: { top: "#1C2250", bot: "#E89A8C", far: "#6A5A8A", mid: "#4E4470", near: "#3A3458", ground: "#B8B4D0", rock: "#4A4260", snow: 1, grass: 0, stars: 0.4, haze: "#E8A896" },
  sunrise: { top: "#3A5A9A", bot: "#FFC88A", far: "#C89AA0", mid: "#9A7A92", near: "#6A5A7A", ground: "#F2E2D2", rock: "#6A5468", snow: 1, grass: 0, stars: 0, sun: [330, 1080, 1], haze: "#FFD8A8" },
};
const mixPal = (a: Pal, b: Pal, t: number): Pal => ({ ...b, top: mixX(a.top, b.top, t), bot: mixX(a.bot, b.bot, t), far: mixX(a.far, b.far, t), mid: mixX(a.mid, b.mid, t), near: mixX(a.near, b.near, t), ground: mixX(a.ground, b.ground, t), rock: mixX(a.rock, b.rock, t), haze: mixX(a.haze, b.haze, t), stars: lerp(a.stars, b.stars, t), snow: lerp(a.snow, b.snow, t) });
const ridge = (seed: string, x0: number, x1: number, base: number, amp: number, step = 110): string => {
  let d = `M${x0} ${base + 900}`; for (let x = x0, i = 0; x <= x1; x += step, i++) { const h = random(`${seed}${i}`), pk = h > 0.72 ? 1.6 : 1; d += ` L${x} ${base - h * amp * pk}`; } return d + ` L${x1} ${base + 900} Z`;
};
// ground noise baked into terrain functions so feet match drawing
const gN = (x: number) => 7 * Math.sin(x / 53) + 4 * Math.sin(x / 21 + 1.3);
// --- the world: parallax sky + ranges + terrain + weather
const Mount: React.FC<{ f: number; pal: Pal; camX: number; camY: number; k?: number; terrain?: React.ReactNode; children?: React.ReactNode; top?: React.ReactNode; snowFall?: number; wind?: number; clouds?: number; cloudY?: number; flash?: number; fg?: number; sunUp?: number; rays?: number; peak?: number; near?: boolean; birds?: number }> =
  ({ f, pal, camX, camY, k = 1, terrain, children, top, snowFall = 0, wind = 0, clouds = 0, cloudY = 1250, flash = 0, fg = 1, sunUp = 0, rays = 0, peak = 1, near = true, birds = 0 }) => {
  const px = (pf: number) => -camX * pf, py = (pf: number) => -camY * pf * 0.25;
  const sunY = pal.sun ? lerp(pal.sun[1], pal.sun[1] - 420, sunUp) : 0;
  return (
    <Svg>
      <defs>
        <linearGradient id="skyMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.top} /><stop offset="1" stopColor={pal.bot} /></linearGradient>
        <radialGradient id="sunG"><stop offset="0" stopColor="#FFF3C8" stopOpacity={1} /><stop offset="0.25" stopColor="#FFD890" stopOpacity={0.7} /><stop offset="1" stopColor="#FFB060" stopOpacity={0} /></radialGradient>
        <linearGradient id="hazeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.haze} stopOpacity={0} /><stop offset="1" stopColor={pal.haze} stopOpacity={0.75} /></linearGradient>
        <linearGradient id="rayG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFE6B0" stopOpacity={0.5} /><stop offset="1" stopColor="#FFE6B0" stopOpacity={0} /></linearGradient>
        <filter id="blur2"><feGaussianBlur stdDeviation="2" /></filter><filter id="blur8"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#skyMt)" />
      {pal.stars > 0 && Array.from({ length: 90 }, (_, i) => <circle key={i} cx={random(`st${i}`) * W} cy={random(`sy${i}`) * 900} r={1.4 + random(`sr${i}`) * 2.2} fill="#fff" opacity={pal.stars * (0.45 + 0.55 * Math.sin(f / 6 + i * 1.7) ** 2)} />)}
      {pal.moon && <g><circle cx={pal.moon[0]} cy={pal.moon[1]} r={120} fill="#C8D4FF" opacity={0.12} /><circle cx={pal.moon[0]} cy={pal.moon[1]} r={56} fill="#EEF1FA" /><circle cx={pal.moon[0] - 16} cy={pal.moon[1] - 8} r={9} fill="#D6DCEC" /><circle cx={pal.moon[0] + 14} cy={pal.moon[1] + 16} r={6} fill="#D6DCEC" /></g>}
      {pal.sun && <g><circle cx={pal.sun[0]} cy={sunY} r={420} fill="url(#sunG)" opacity={0.85} /><circle cx={pal.sun[0]} cy={sunY} r={78} fill="#FFF6DA" /></g>}
      {rays > 0 && pal.sun && <g opacity={rays} style={{ mixBlendMode: "screen" }}>{Array.from({ length: 9 }, (_, i) => { const a = -150 + i * 15 + Math.sin(f / 40 + i) * 3; return <g key={i} transform={`translate(${pal.sun![0]},${sunY}) rotate(${-a})`}><path d={`M0 0 L1700 -70 L1700 70 Z`} fill="url(#rayG)" opacity={0.5 + 0.5 * Math.sin(f / 13 + i * 2)} /></g>; })}</g>}
      <g transform={`translate(${px(0.1)},${py(0.1)})`} filter="url(#blur2)">
        <path d={ridge("fa", -2400, 4200, 1060, 300, 140)} fill={pal.far} />
        {peak > 0 && <g><path d="M560 1100 L800 560 L870 640 L930 600 L1180 1100 Z" fill={mixX(pal.far, pal.mid, 0.5)} /><path d="M760 650 L800 560 L870 640 L846 668 L820 640 L796 676 Z" fill="#FFFFFF" opacity={0.85} /></g>}
      </g>
      <path d={ridge("mi", -2400, 4200, 1180, 240, 120)} fill={pal.mid} transform={`translate(${px(0.22)},${py(0.22)})`} />
      {near && <path d={ridge("ne", -3000, 5200, 1330, 170, 90)} fill={mixX(pal.mid, pal.near, 0.6)} transform={`translate(${px(0.45)},${py(0.45)})`} />}
      {birds > 0 && Array.from({ length: 5 }, (_, i) => { const bx = ((i * 140 + f * (2.2 + i * 0.15)) % 1500) - 200 + px(0.15), by = 560 + i * 26 + Math.sin(f / 9 + i) * 10, w = Math.sin(f / 3 + i * 1.3) * 8;
        return <path key={"bd" + i} d={`M${bx - 16} ${by - w} Q${bx - 8} ${by - 6} ${bx} ${by} Q${bx + 8} ${by - 6} ${bx + 16} ${by - w}`} stroke="#2A3A4A" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={birds} />; })}
      <rect width={W} height={H} fill="url(#hazeG)" opacity={0.6} />
      {clouds > 0 && <g opacity={clouds}>{Array.from({ length: 16 }, (_, i) => { const cx = ((random(`cl${i}`) * 1800 + f * (0.3 + random(`cv${i}`) * 0.4) + px(0.3)) % 1800) - 300, cy = cloudY + random(`cy${i}`) * 260 + py(0.3);
        return <g key={i}><ellipse cx={cx} cy={cy} rx={220 + random(`cr${i}`) * 160} ry={70 + random(`cq${i}`) * 40} fill={mixX(pal.haze, "#FFFFFF", 0.55)} /><ellipse cx={cx + 90} cy={cy - 40} rx={130} ry={60} fill={mixX(pal.haze, "#FFFFFF", 0.7)} /></g>; })}
        <rect x={0} y={cloudY + 160 + py(0.3)} width={W} height={H} fill={mixX(pal.haze, "#FFFFFF", 0.55)} /></g>}
      <g transform={`translate(540,960) scale(${k}) translate(${-camX},${-camY})`}>
        {terrain}
        {children}
        {top}
      </g>
      {snowFall > 0 && <g>{Array.from({ length: 160 }, (_, i) => { const sp = 0.6 + random(`sp${i}`), xx = ((random(`sx${i}`) * (W + 400) + f * (wind * 1.6 * sp + 0.6)) % (W + 400)) - 200, yy = (random(`sy${i}`) * H + f * (3 + 3 * sp)) % H, r = 2 + sp * 3;
        return wind > 6 ? <line key={i} x1={xx} y1={yy} x2={xx - wind * 2.4 * sp} y2={yy - 6} stroke="#FFFFFF" strokeWidth={r * 0.8} strokeLinecap="round" opacity={snowFall * 0.75} /> : <circle key={i} cx={xx} cy={yy} r={r} fill="#FFFFFF" opacity={snowFall * 0.85} />; })}</g>}
      {wind > 6 && Array.from({ length: 7 }, (_, i) => { const ph = ((f * 1.4 + i * 37) % 80) / 80, yy = 500 + random(`wg${i}`) * 1100, xx = -400 + ph * (W + 800);
        return <path key={i} d={`M${xx} ${yy} q120 -24 240 0 t240 0`} stroke="#E8EEF6" strokeWidth={4} fill="none" opacity={0.35 * Math.sin(Math.PI * ph)} strokeLinecap="round" />; })}
      {fg > 0 && <g filter="url(#blur8)" opacity={fg}>
        <path d={`M${-200 + ((-camX * 1.5) % 900 + 900) % 900 - 300} ${H + 40} l140 -330 l90 120 l120 -200 l160 410 Z`} fill={mixX(pal.near, "#000000", 0.55)} />
        <path d={`M${700 + ((-camX * 1.5) % 1100 + 1100) % 1100 - 300} ${H + 40} l120 -260 l80 90 l140 -240 l140 410 Z`} fill={mixX(pal.near, "#000000", 0.6)} />
      </g>}
      {flash > 0 && <rect width={W} height={H} fill="#EAF2FF" opacity={flash} />}
    </Svg>
  );
};
// terrain: a slope + rocks/snow/grass, using the terrain function
type Step = { x: number; age: number };
// footfalls in world space: foot plants at x0 + face*(d + s*L) for each stance start
const stepsOf = (x0: number, dist: number, v: number, s: number, face: number, L = 44): Step[] => {
  const cyc4 = 4 * L * s, out: Step[] = [];
  for (const off of [0, 0.5]) { const nMax = Math.floor(dist / cyc4 + off); for (let n = Math.max(0, nMax - 40); n <= nMax; n++) { const d = (n - off) * cyc4; if (d < -cyc4) continue; out.push({ x: x0 + face * (d + s * L), age: (dist - d) / Math.max(0.01, v) }); } }
  return out;
};
const Puffs: React.FC<{ steps: Step[]; gy: GY; color: string; big?: number }> = ({ steps, gy, color, big = 1 }) => (<g>
  {steps.filter((st) => st.age >= 0 && st.age < 16).map((st, i) => { const t = st.age / 16, y = gy(st.x);
    return <g key={i} opacity={(1 - t) * 0.55}>{[-1, 0, 1].map((k) => <circle key={k} cx={st.x + k * (10 + 22 * t) * big} cy={y - 6 - 14 * t * (k === 0 ? 1.4 : 1)} r={(5 + 12 * t) * big} fill={color} />)}</g>; })}
</g>);
const Slope: React.FC<{ gy: GY; x0: number; x1: number; pal: Pal; seed?: string; prints?: [number, number][]; steps?: Step[] }> = ({ gy, x0: a0, x1: a1, pal, seed = "s", prints = [], steps = [] }) => {
  const x0 = Math.floor(a0 / 20) * 20, x1 = Math.ceil(a1 / 20) * 20;
  const pts: string[] = []; for (let x = x0; x <= x1; x += 20) pts.push(`${x} ${gy(x).toFixed(1)}`);
  const top = "M" + pts.join(" L");
  const grid = (step: number, fn: (i: number) => React.ReactNode) => { const out: React.ReactNode[] = []; for (let i = Math.floor(x0 / step) - 1; i <= Math.ceil(x1 / step) + 1; i++) out.push(fn(i)); return out; };
  const R = (k: string, i: number) => random(`${seed}${k}${i}`);
  const dark = mixX(pal.rock, "#000000", 0.35), lite = mixX(pal.rock, "#FFFFFF", 0.25);
  return (<g>
    {/* trees behind the trail (morning only) */}
    {pal.grass > 0 && grid(260, (i) => { if (R("tk", i) < 0.45) return null; const x = i * 260 + R("tx", i) * 140, h = 150 + R("th", i) * 130, y = gy(x) + 4;
      return <g key={"t" + i}><rect x={x - 8} y={y - h * 0.3} width={16} height={h * 0.3} fill="#5A3E26" />{[0, 1, 2].map((j) => <path key={j} d={`M${x - (h * 0.32 - j * 12)} ${y - h * 0.22 - j * h * 0.22} L${x} ${y - h * 0.62 - j * h * 0.2} L${x + (h * 0.32 - j * 12)} ${y - h * 0.22 - j * h * 0.22} Z`} fill={j % 2 ? "#3E6A3A" : "#4A7A42"} stroke="#24402A" strokeWidth={3} />)}</g>; })}
    <path d={`${top} L${x1} ${gy(x1) + 3000} L${x0} ${gy(x0) + 3000} Z`} fill={pal.ground} />
    <path d={`${top} L${x1} ${gy(x1) + 3000} L${x0} ${gy(x0) + 3000} Z`} fill={pal.rock} opacity={0.3} transform="translate(0,70)" />
    {grid(70, (i) => { const x = i * 70 + R("rx", i) * 50, y = gy(x) + 40 + R("ry", i) * 500;
      return <ellipse key={"r" + i} cx={x} cy={y} rx={14 + R("rr", i) * 30} ry={9 + R("rq", i) * 16} fill={pal.rock} opacity={0.55} />; })}
    {pal.snow > 0 && <path d={top} stroke="#F4F8FF" strokeWidth={26 * pal.snow} fill="none" strokeLinecap="round" opacity={0.95} />}
    {pal.snow > 0 && grid(140, (i) => { const x = i * 140 + R("sn", i) * 80; return <ellipse key={"sn" + i} cx={x} cy={gy(x) + 22} rx={50} ry={12} fill="#F4F8FF" opacity={0.8 * pal.snow} />; })}
    {pal.grass > 0 && grid(45, (i) => { const x = i * 45 + R("g", i) * 30, y = gy(x);
      return <path key={"g" + i} d={`M${x - 8} ${y + 2} l4 -18 l4 14 l5 -22 l4 24`} stroke="#4E7A34" strokeWidth={4} fill="none" strokeLinejoin="round" />; })}
    {/* boulders sitting on the trail */}
    {grid(230, (i) => { if (R("bk", i) < 0.4) return null; const x = i * 230 + R("bx", i) * 120, r = 16 + R("br", i) * 26, y = gy(x) + 4;
      const pts2 = Array.from({ length: 7 }, (_, j) => { const a = Math.PI + (j / 6) * Math.PI, rr = r * (0.75 + 0.4 * R(`bp${j}`, i)); return `${x + Math.cos(a) * rr * 1.3},${y + Math.sin(a) * rr}`; }).join(" ");
      return <g key={"b" + i}><polygon points={pts2} fill={pal.rock} stroke={dark} strokeWidth={4} strokeLinejoin="round" /><path d={`M${x - r * 0.7} ${y - r * 0.55} Q${x - r * 0.1} ${y - r * 0.95} ${x + r * 0.4} ${y - r * 0.7}`} stroke={lite} strokeWidth={4} fill="none" strokeLinecap="round" />{pal.snow > 0.5 && <ellipse cx={x} cy={y - r * 0.82} rx={r * 0.9} ry={r * 0.25} fill="#F4F8FF" />}</g>; })}
    {/* trail markers + cairns */}
    {grid(640, (i) => { const x = i * 640 + 210, y = gy(x);
      return <g key={"m" + i}><rect x={x - 6} y={y - 96} width={12} height={100} rx={3} fill={pal.snow > 0.5 ? "#2A2A30" : "#8A5A30"} stroke="#141A2A" strokeWidth={3} /><rect x={x - 6} y={y - 96} width={12} height={16} fill={pal.snow > 0.5 ? "#F08A2A" : "#D43A32"} /><rect x={x - 6} y={y - 80} width={12} height={12} fill="#F6F1E7" /></g>; })}
    {grid(910, (i) => { const x = i * 910 + 520, y = gy(x);
      return <g key={"c" + i}>{[[0, 0, 30, 14], [-3, -24, 24, 12], [2, -44, 18, 10], [0, -60, 11, 8]].map(([dx, dy, rx, ry], j) => <ellipse key={j} cx={x + dx} cy={y + dy - 8} rx={rx} ry={ry} fill={j % 2 ? lite : pal.rock} stroke={dark} strokeWidth={3} />)}</g>; })}
    {prints.map(([x, o], i) => <ellipse key={"p" + i} cx={x} cy={gy(x) + 2} rx={11} ry={4} fill="#7A86A8" opacity={o} />)}
    {pal.snow > 0.5 && steps.filter((st) => st.age > 2).map((st, i) => <ellipse key={"fp" + i} cx={st.x + 4} cy={gy(st.x) + 3} rx={12} ry={4.5} fill="#7A86A8" opacity={0.55 * Math.max(0, 1 - st.age / 600)} />)}
    <path d={top} stroke={mixX(pal.ground, "#000000", 0.35)} strokeWidth={5} fill="none" />
  </g>);
};
const AltPill: React.FC<{ m: number; o?: number }> = ({ m, o = 1 }) => <DayPill text={`⛰ ${Math.round(m).toLocaleString("en-US")} m`} o={o} />;
const Grade: React.FC<{ c: string; o: number; mode?: string }> = ({ c, o, mode = "soft-light" }) => o <= 0 ? null : <AbsoluteFill style={{ background: c, opacity: o, mixBlendMode: mode as any, pointerEvents: "none" }} />;
const HIKERS: Look[] = [{ hat: "#3E7CC0", pack: "#C88A3A", mitt: "#2A2A3A", scarf: false, hair: "#2A2A3A" }, { hat: "#7A5AA8", pack: "#4E8A5E", mitt: "#5A3A2A", scarf: false }, { hat: "#E0A030", pack: "#3E6E9E", mitt: "#3A3A3A", scarf: false }, { hat: "#4E9E8A", pack: "#A85A4A", mitt: "#2A3A5A", scarf: false }, { hat: "#C86A9A", pack: "#5A6A8A", mitt: "#3A2A2A", scarf: false }];
const HERO: Look = { hat: SCARF, pack: "#3E5E8A", mitt: "#E0A030", scarf: true, pole: true };

// 1 · 100 started (hook on frame 0)
const T1 = (x: number) => 1300 - x * 0.42 + gN(x);
const N1: React.FC<SP> = ({ f, dur }) => {
  const v = 3.4, hx = 300 + f * v, k = 0.78, cx = 380 + f * v * 0.8;
  const crowd = [-560, -420, -280, -140, 0, 150].map((dx, i) => ({ dx, i }));
  return (<AbsoluteFill>
    <Mount f={f} pal={PAL.morning} camX={cx} camY={T1(cx) - 200 + Math.sin(f / 40) * 6} k={k} birds={1} terrain={<Slope gy={T1} x0={cx - 1700} x1={cx + 1700} pal={PAL.morning} />}
      top={<g>{crowd.map(({ dx, i }) => <Puffs key={i} steps={stepsOf(300 + dx - i * 37, f * v + i * 37, v, S0, 1)} gy={T1} color="#C8B48A" />)}</g>}>
      {crowd.map(({ dx, i }) => { const x = hx + dx, w = walkP(x, f * v + i * 37, S0, 1, T1, { lean: 0.06 }); const hero = dx === 0;
        return <Rig2 key={i} x={x} y={w.y} f={f + i * 11} p={w.p} lk={hero ? HERO : HIKERS[i % 5]} ex={{ smile: hero ? 0.7 : 0.5, brow: hero ? 0.5 : 0 }} dim={hero ? 0 : 0.1} />; })}
    </Mount>
    <TopShade />
    <AltPill m={interpolate(f, [0, dur], [0, 400])} />
    <TxtW f={f} top={240} lines={[{ t: "100 people", at: -30, size: 96 }, { t: "started the climb.", at: -30, size: 84 }, { t: "only 1 reached the top.", at: 70, gold: true, size: 80, shake: true }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 2 · half turn back — they pass him going down
const T2 = (x: number) => 1300 - x * 0.5 + gN(x);
const N2: React.FC<SP> = ({ f, dur }) => {
  const v = 2.8, hx = 400 + f * v, cx = 470 + f * v * 0.8;
  const downs = [0, 1, 2].map((i) => { const x = hx + 520 + i * 170 - f * (v + 2.4); return { x, i }; });
  const bx = downs[0].x, b = scr([bx, T2(bx) - 330], T2(cx) - 220, 0.9, cx);
  return (<AbsoluteFill>
    <Mount f={f} pal={PAL.high} camX={cx} camY={T2(cx) - 220 + Math.sin(f / 40) * 6} k={0.9} birds={0.6} terrain={<Slope gy={T2} x0={cx - 1600} x1={cx + 1700} pal={PAL.high} seed="t2" />}
      top={<g><Puffs steps={stepsOf(400, f * v, v, S0, 1)} gy={T2} color="#C8B49A" />{[0, 1, 2].map((i) => <Puffs key={i} steps={stepsOf(920 + i * 170 - i * 50, f * (v + 2.4) + i * 50, v + 2.4, S0, -1)} gy={T2} color="#C8B49A" />)}</g>}>
      {downs.map(({ x, i }) => { const w = walkP(x, f * (v + 2.4) + i * 50, S0, -1, T2, { lean: -0.05, tilt: 0.25 }); return <Rig2 key={i} x={x} y={w.y} face={-1} f={f + i * 9} p={w.p} lk={HIKERS[(i + 1) % 5]} ex={{ frown: 0.3, brow: -0.3 }} />; })}
      {(() => { const w = walkP(hx, f * v, S0, 1, T2, { lean: 0.1 }); return <Rig2 x={hx} y={w.y} f={f} p={w.p} lk={HERO} ex={{ brow: 0.8, smile: 0.2, look: bx < hx ? -0.6 : 0.4 }} />; })()}
    </Mount>
    <Bubble text={"it's not worth it."} x={b[0]} y={b[1]} o={fadeIn(f, 22, 8) * fadeOut(f, 80, 8)} size={42} side={-1} />
    <TopShade />
    <AltPill m={interpolate(f, [0, dur], [1000, 1800])} />
    <TxtW f={f} top={240} lines={[{ t: "at 1,000 m…", at: 4, size: 80 }, { t: "half of them", at: 30, gold: true, size: 86 }, { t: "turned back.", at: 38, gold: true, size: 86 }, { t: "he kept going.", at: 104, size: 80 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 3 · the storm — leaning into the wind, a gust knocks him down
const T3 = (x: number) => 1300 - x * 0.55 + gN(x);
const N3: React.FC<SP> = ({ f, dur }) => {
  const GUST = 84; let x = 500 + Math.min(f, GUST) * 1.3, y: number, p: Pose, rotB = 0, ex: Expr = { brow: 1, frown: 0.5, open: 0.4, tired: 0.4 };
  if (f < GUST) { const w = walkP(x, f * 1.3, S0, 1, T3, { lean: 0.28, stride: 30, lift: 14, tilt: 0.15 }); y = w.y; p = w.p; }
  else { const t = f - GUST, slide = 150 * sm(0, 18, t); x = x - slide; y = T3(x);
    const sitP: Pose = { hip: [-10, -88], t: -0.25, tilt: 0.2, fF: [110, 0], fB: [86, 0], hF: [-40, -30], hB: [-70, -30] };
    const kneeP: Pose = { hip: [0, -118], t: 0.42, tilt: 0.6, fF: [74, 0], fB: [-118, -2], hF: [96, -14], hB: [84, -14] };
    const knock = sm(0, 6, t); p = mixP(mixP(walkP(x, GUST * 1.3, S0, 1, T3, { lean: 0.28, stride: 30 }).p, STAND2({ t: -0.4, tilt: -0.3, hF: [60, -420], hB: [-30, -400] }), knock), sitP, sm(5, 18, t));
    if (t > 30) p = mixP(p, kneeP, sm(30, 52, t));
    rotB = -14 * Math.sin(Math.PI * sm(0, 20, t)); ex = { frown: 0.8, brow: -0.8, open: t < 18 ? 0.8 : 0, tired: 0.8, closed: t > 6 && t < 16 }; }
  const shake = f > GUST && f < GUST + 12 ? (1 - (f - GUST) / 12) * 14 : 0;
  const flash = f > GUST - 2 && f < GUST + 6 ? (f < GUST + 1 ? 0.8 : 0.8 * (1 - (f - GUST) / 6)) : 0;
  const away = [0, 1].map((i) => { const xx = 230 - i * 150 - f * 1.8; const w = walkP(xx, f * 1.8 + i * 40, S0 * 0.9, -1, T3, { lean: 0.05 }); return <Rig2 key={i} x={xx} y={w.y} s={S0 * 0.9} face={-1} f={f} p={w.p} lk={HIKERS[i + 2]} dim={0.6} />; });
  return (<AbsoluteFill style={{ transform: `translate(${shake * (random(`a${f}`) - 0.5) * 2}px,${shake * (random(`b${f}`) - 0.5) * 2}px)` }}>
    <Mount f={f} pal={PAL.storm} camX={560} camY={T3(560) - 240} k={0.95} snowFall={1} wind={f > GUST - 4 && f < GUST + 20 ? 24 : 14} flash={flash} peak={0}
      terrain={<Slope gy={T3} x0={-1200} x1={2200} pal={PAL.storm} seed="t3" steps={stepsOf(500, Math.min(f, GUST) * 1.3, 1.3, S0, 1, 30).map((st) => ({ ...st, age: st.age + Math.max(0, f - GUST) }))} />}
      top={<Puffs steps={f < GUST ? stepsOf(500, f * 1.3, 1.3, S0, 1, 30) : []} gy={T3} color="#FFFFFF" big={1.2} />}>
      {away}
      <Rig2 x={x} y={y} f={f} p={p} lk={HERO} ex={ex} wind={1} rotB={rotB} breath={0.8} />
    </Mount>
    <Grade c="#3A5A8A" o={0.35} />
    <TopShade />
    <AltPill m={interpolate(f, [0, GUST], [3000, 3120], clamp)} />
    <TxtW f={f} top={240} lines={[{ t: "at 3,000 m", at: 4, size: 80 }, { t: "the storm came.", at: 14, size: 80 }, { t: "everyone else", at: 44, gold: true, size: 84 }, { t: "turned back.", at: 52, gold: true, size: 84 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 4 · night — on his knees, looks up, gets up (squash & stretch)
const T4 = (x: number) => 1300 - x * 0.5 + gN(x);
const N4: React.FC<SP> = ({ f, dur }) => {
  const x0 = 520, kneeP: Pose = { hip: [0, -118], t: 0.42, tilt: 0.6, fF: [74, 0], fB: [-118, -2], hF: [96, -14], hB: [84, -14] };
  const lookUp: Pose = { ...kneeP, t: 0.1, tilt: -0.55, hF: [70, -110], hB: [50, -116] };
  const pushP: Pose = { hip: [10, -150], t: 0.75, tilt: -0.1, fF: [74, 0], fB: [-40, 0], hF: [100, -120], hB: [40, -10] };
  let p: Pose, x = x0, sq = 1, ex: Expr = { frown: 0.8, brow: -1, tired: 1, closed: f < 30 };
  if (f < 104) { p = mixP(kneeP, lookUp, sm(34, 54, f)); if (f > 54) ex = { frown: 0.2, brow: -0.2, tired: 1, look: 0.5 }; }
  else if (f < 124) { p = mixP(lookUp, pushP, sm(104, 116, f)); sq = 1 - 0.12 * sm(108, 118, f); ex = { brow: 1, open: 0.5, tired: 0.8 }; }
  else if (f < 138) { const u = sm(124, 134, f); p = mixP(pushP, STAND2({ t: 0.05, tilt: -0.2 }), u); sq = 1 + 0.1 * Math.sin(Math.PI * sm(124, 138, f)) - 0.12 * (1 - sm(122, 126, f)); ex = { brow: 1, smile: 0.2, tired: 0.6 }; }
  else { const w = walkP(x0 + (f - 138) * 2.2, (f - 138) * 2.2, S0, 1, T4, { lean: 0.15 }); x = x0 + (f - 138) * 2.2; p = w.p; ex = { brow: 1, smile: 0.3, tired: 0.6 }; }
  const k = interpolate(f, [0, dur], [1.15, 1.0]);
  const prints: [number, number][] = Array.from({ length: 24 }, (_, i) => [x0 - 60 - i * 42, 0.55]);
  return (<AbsoluteFill>
    <Mount f={f} pal={PAL.night} camX={x0 + 40} camY={T4(x0) - 250} k={k} snowFall={0.35} wind={3} terrain={<Slope gy={T4} x0={-1400} x1={2400} pal={PAL.night} seed="t4" prints={prints} steps={f > 138 ? stepsOf(x0, (f - 138) * 2.2, 2.2, S0, 1) : []} />}
      top={<Puffs steps={f > 138 ? stepsOf(x0, (f - 138) * 2.2, 2.2, S0, 1) : []} gy={T4} color="#E8EEFF" />}>
      <Rig2 x={x} y={T4(x)} f={f} p={p} lk={HERO} ex={ex} breath={1} sq={sq} wind={0.25} />
    </Mount>
    <Grade c="#2A4AA0" o={0.4} />
    <TopShade />
    <AltPill m={3400} />
    <TxtW f={f} top={240} lines={[{ t: "he could have", at: 4, size: 82, out: 96 }, { t: "turned back too.", at: 14, size: 82, out: 96 }]} />
    <TxtW f={f} top={240} lines={[{ t: "but he got up.", at: 118, gold: true, size: 104, shake: true }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// summit block: vertical wall at WX, plateau at y=0
const WX = 640;
// pebbles knocked loose by the climber's hands, falling with gravity
const Pebbles: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (<g>
  {Array.from({ length: 4 }, (_, j) => { const per = 46, t0 = Math.floor((f + j * 11) / per) * per - j * 11, t = f - t0, i = Math.floor((f + j * 11) / per);
    if (t > 40) return null; const dx = (random(`pb${i}${j}`) - 0.2) * 40, r = 3 + random(`pr${i}${j}`) * 4;
    return <g key={j} opacity={1 - t / 40}><circle cx={x + dx + t * 0.8} cy={y + 40 + 0.35 * t * t} r={r} fill="#5A4E44" stroke="#1E1A20" strokeWidth={1.5} /></g>; })}
</g>);
const wallX = (y: number) => WX + 5 * Math.sin(y / 37) + 3 * Math.sin(y / 13 + 1);
const Summit: React.FC<{ pal: Pal; f: number }> = ({ pal, f }) => {
  const dark = mixX(pal.rock, "#000000", 0.42), lite = mixX(pal.rock, "#FFFFFF", 0.22), face = mixX(pal.rock, "#000000", 0.12);
  const edge: string[] = []; for (let y = 2600; y >= 0; y -= 25) edge.push(`${wallX(y).toFixed(1)} ${y}`);
  return (<g>
    <path d={`M${edge.join(" L")} L${WX + 30} -14 L${WX + 90} -30 L${WX + 170} -22 L${WX + 230} 10 L${WX + 520} 380 L${WX + 900} 900 L${WX + 1400} 2600 Z`} fill={pal.rock} stroke={dark} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${edge.join(" L")} L${WX + 70} 2600 L${WX + 60} 0 Z`} fill={face} opacity={0.7} />
    {/* strata + cracks */}
    {Array.from({ length: 26 }, (_, i) => { const y = 90 + i * 100 + random(`sl${i}`) * 40; return <path key={"s" + i} d={`M${WX + 10} ${y} q${60 + random(`sm${i}`) * 80} ${-14 + random(`sn${i}`) * 28} ${160 + random(`so${i}`) * 140} ${6}`} stroke={dark} strokeWidth={3} fill="none" opacity={0.45} />; })}
    {Array.from({ length: 18 }, (_, i) => { const x = WX + 40 + random(`wc${i}`) * 300, y = 140 + i * 140; return <path key={"k" + i} d={`M${x} ${y} l${10 + random(`wd${i}`) * 20} ${30 + random(`we${i}`) * 30} l${-14 + random(`wf${i}`) * 10} ${30 + random(`wg${i}`) * 30}`} stroke={dark} strokeWidth={4} fill="none" strokeLinejoin="round" />; })}
    {/* small ledges with snow on the face */}
    {Array.from({ length: 14 }, (_, i) => { const x = WX + 60 + random(`lx${i}`) * 260, y = 220 + i * 170 + random(`ly${i}`) * 60, w = 40 + random(`lw${i}`) * 60;
      return <g key={"l" + i}><path d={`M${x} ${y} l${w} -4 l-8 12 l${-w + 12} 4 Z`} fill={lite} stroke={dark} strokeWidth={3} /><ellipse cx={x + w / 2} cy={y - 3} rx={w / 2} ry={5} fill="#F4F8FF" opacity={0.9} /></g>; })}
    {/* climbing holds: irregular rocky knobs exactly on the hold grid */}
    {Array.from({ length: 52 }, (_, i) => { const y = (i + 1) * HOLD, x = wallX(y) - 8, r = 16 + random(`hr${i}`) * 8;
      const pts = Array.from({ length: 6 }, (_, j) => { const a = Math.PI * 0.5 + (j / 5) * Math.PI, rr = r * (0.7 + 0.5 * random(`hp${i}${j}`)); return `${x + Math.cos(a) * rr * 0.9},${y + Math.sin(a) * rr * 0.75}`; }).join(" ");
      return <g key={"h" + i}><polygon points={pts} fill={lite} stroke={dark} strokeWidth={3} strokeLinejoin="round" />{random(`hs${i}`) > 0.55 && <ellipse cx={x - r * 0.3} cy={y - r * 0.62} rx={r * 0.7} ry={3.5} fill="#F4F8FF" />}</g>; })}
    <path d={`M${WX - 6} 0 L${WX + 30} -16 L${WX + 90} -32 L${WX + 170} -24 L${WX + 236} 12 L${WX + 330} 130`} stroke="#F6F9FF" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>);
};
// 5 · the final wall before dawn
const N5: React.FC<SP> = ({ f, dur }) => {
  const base = 1200, c = f * 0.11, cl = climb2(c, base), x = WX - 70 * S0 - 6;
  const camY = cl.y - 170;
  return (<AbsoluteFill>
    <Mount f={f} pal={PAL.dawn} camX={WX - 60} camY={camY} k={1} clouds={1} cloudY={1450 - (camY - 600) * 0.05} snowFall={0.25} wind={4} peak={0} fg={0.6} near={false} terrain={<Summit pal={PAL.dawn} f={f} />}
      top={<Pebbles f={f} x={WX - 20} y={cl.y - 60} />}>
      <Rig2 x={x} y={cl.y} f={f} p={cl.p} lk={{ ...HERO, pole: false }} ex={{ brow: 1, open: 0.3 + 0.3 * Math.abs(Math.sin(f / 9)), tired: 0.7 }} breath={0.8} wind={0.4} rim={0.4} rimDir={1} shadow={0} />
    </Mount>
    <Grade c="#C86A9A" o={0.18} />
    <TopShade />
    <AltPill m={interpolate(f, [0, dur], [4700, 4980])} />
    <TxtW f={f} top={240} lines={[{ t: "one step.", at: 8, size: 92 }, { t: "then another.", at: 52, size: 92 }, { t: "then another.", at: 100, gold: true, size: 100, shake: true }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 6 · summit: mantle, stand, sunrise over the sea of clouds
const N6: React.FC<SP> = ({ f, dur }) => {
  const SUN = 84, sun = sm(SUN - 20, SUN + 50, f);
  const cTop = 3.6, base = 4 * HOLD + 0;
  let x = WX - 70 * S0 - 6, y: number, p: Pose, sq = 1, ex: Expr = { brow: 1, open: 0.5, tired: 0.7 };
  if (f < 30) { const cl = climb2(cTop * sm(0, 30, f), base); y = cl.y; p = cl.p; }
  else if (f < 58) { const u = sm(30, 58, f), cl = climb2(cTop, base); const crouch: Pose = { hip: [0, -120], t: 0.7, tilt: -0.2, fF: [50, 0], fB: [-36, 0], hF: [90, -14], hB: [70, -12] };
    x = lerp(x, WX + 70, u); y = lerp(cl.y, -20, sm(30, 50, f)); p = mixP(cl.p, crouch, u); sq = 1 - 0.1 * sm(50, 58, f); }
  else if (f < 100) { x = WX + 70; y = -20; const crouch: Pose = { hip: [0, -120], t: 0.7, tilt: -0.2, fF: [50, 0], fB: [-36, 0], hF: [90, -14], hB: [70, -12] };
    p = mixP(crouch, STAND2({ t: 0.0, tilt: -0.15 }), sm(58, 72, f)); sq = 1 + 0.08 * Math.sin(Math.PI * sm(58, 76, f)) - 0.1 * (1 - sm(56, 60, f)); ex = { brow: 0.4, look: -0.8, smile: 0.4 + 0.5 * sun, tired: 0.4 }; }
  else { x = WX + 70; y = -20; const up = sm(100, 112, f); const arms: Pose = STAND2({ t: -0.04, tilt: -0.35, hF: [56, -520], hB: [-40, -500] });
    p = mixP(STAND2({ t: 0.0, tilt: -0.15 }), arms, up); sq = 1 - 0.1 * Math.sin(Math.PI * sm(96, 104, f)) + 0.06 * Math.sin(Math.PI * sm(104, 116, f)); ex = { grin: up > 0.5, smile: 1, brow: 0.3, look: -0.6 }; }
  const z = sm(86, 190, f), k = lerp(1.05, 0.5, z), camX = lerp(WX - 20, WX + 160, z), camY = lerp(y - 220, 40, z);
  const pal = mixPal(PAL.dawn, PAL.sunrise, sun);
  return (<AbsoluteFill>
    <Mount f={f} pal={pal} camX={camX} camY={camY} k={k} clouds={1} cloudY={lerp(1500, 1180, z)} sunUp={sun} rays={sun} peak={0} fg={0.5 * (1 - z)} near={false} terrain={<Summit pal={pal} f={f} />}>
      <Rig2 x={x} y={y} f={f} p={p} lk={{ ...HERO, pole: false }} ex={ex} breath={0.6 * (1 - sun)} wind={0.6} rim={sun} rimDir={-1} sq={sq} shadow={sm(52, 62, f)} />
    </Mount>
    <Grade c="#FF9A40" o={0.28 * sun} />
    <AbsoluteFill style={{ background: "#FFF0C8", opacity: 0.45 * Math.max(0, Math.sin(Math.PI * sm(SUN - 6, SUN + 24, f))), mixBlendMode: "screen", pointerEvents: "none" }} />
    <TopShade />
    <AltPill m={interpolate(f, [0, 60], [4990, 5000], clamp)} o={1 - sm(90, 104, f)} />
    <TxtW f={f} top={230} lines={[{ t: "the view is only", at: 108, size: 78 }, { t: "for those who", at: 120, size: 78 }, { t: "didn't turn back.", at: 136, gold: true, size: 94, shake: true }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 7 · CTA
const N7: React.FC<SP> = ({ f }) => {
  const arms: Pose = STAND2({ t: -0.04, tilt: -0.35, hF: [56 + 8 * Math.sin(f / 8), -520], hB: [-40, -500 + 8 * Math.sin(f / 9)] });
  return (<AbsoluteFill>
    <Mount f={f + 200} pal={PAL.sunrise} camX={WX + 160} camY={-330} k={interpolate(f, [0, 150], [0.5, 0.46])} clouds={1} cloudY={1180} sunUp={1} rays={1} peak={0} fg={0} near={false} terrain={<Summit pal={PAL.sunrise} f={f} />}>
      <Rig2 x={WX + 70} y={-20} f={f} p={arms} lk={{ ...HERO, pole: false }} ex={{ grin: true, look: -0.6 }} wind={0.6} rim={1} rimDir={-1} />
    </Mount>
    <Grade c="#FF9A40" o={0.28} />
    <AbsoluteFill style={{ background: "rgba(8,8,18,0.22)" }} />
    <TopShade />
    <TxtW f={f} top={220} lines={[{ t: "your mountain", at: 2, size: 80 }, { t: "is waiting.", at: 2, size: 80 }, { t: "keep climbing.", at: 36, gold: true, size: 100, shake: true }]} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 580, padding: "22px 20px", borderRadius: 999, background: SCARF, fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: "#FFF6EA", textAlign: "center",
      opacity: Math.min(1, pop(f, 76) * 1.3), transform: `scale(${0.7 + 0.3 * pop(f, 76)}) rotate(-2deg)`, boxShadow: "0 14px 0 #7A2622, 0 24px 50px rgba(0,0,0,0.5)" }}>
      follow if you're still climbing 🏔️
    </div>
    <Hand text="send this to someone who needs it ↗" x={0} center y={720} o={fadeIn(f, 96, 10)} size={50} color="#FFFFFF" rot={-1} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
const scr = (w: V, camY: number, k = 1, camX = 540): V => [540 + (w[0] - camX) * k, 960 + (w[1] - camY) * k];

const SCN: [React.FC<SP>, number][] = [[N1, 150], [N2, 150], [N3, 150], [N4, 165], [N5, 180], [N6, 195], [N7, 150]];
const OUTRO = 60;
export const TOTAL = SCN.reduce((a, [, d]) => a + d, 0) + OUTRO;
export const MountShort: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); let acc = 0;
  const starts = SCN.map(([, d]) => { const s0 = acc; acc += d; return s0; });
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {SCN.map(([C, d], i) => <Sequence key={i} from={starts[i]} durationInFrames={d}><Local render={(f) => <C f={f} dur={d} c={() => 0} />} /></Sequence>)}
      {starts.slice(1).map((t, i) => { const o = interpolate(frame, [t - 6, t, t + 6], [0, 0.85, 0], clamp); return o > 0 ? <AbsoluteFill key={i} style={{ background: "#05070F", opacity: o, pointerEvents: "none" }} /> : null; })}
      <Sequence from={acc}><Local render={(f) => <Outro f={f} />} /></Sequence>
      <AbsoluteFill style={{ background: "#000", pointerEvents: "none", opacity: interpolate(frame, [TOTAL - 10, TOTAL], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};
export const MountCover: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <N6 f={107} dur={195} c={() => 0} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0B0C16 0%, #0B0C16 20%, rgba(11,12,22,0.5) 30%, transparent 40%)" }} />
      <div style={{ position: "absolute", top: 150, width: W, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 100, lineHeight: 1.06, color: "#FFFFFF", textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>
        100 STARTED.<br /><span style={{ color: GOLD }}>ONLY 1</span><br />MADE IT.
      </div>
    </AbsoluteFill>
  );
};
