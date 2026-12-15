import React from "react";
import { AbsoluteFill, Img, Audio, CalculateMetadataFunction, Easing, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { AdultPerson, AdultDog, SCARF, sitDrop, armHand, CREAM, SKIN, INKD } from "./Characters";
import { StreetWorld, ParkWorld, CarRear, FoxCurl, Bench, Hydrant, TrafficLight, at, personS, dogS, deerS, Item } from "./World";
import { Layer, CamT, Sky, Sun, Stars, Fog, Rays, Skyline, Tree, Bush, Grass, Street, Facade, CarBack, CarSide, Deer, FoxSleep, FlyBird, Flock, PerchBird, Leaves, Dust, mix } from "./Kit";

// "the 1% rule" — text-only stickstories short (no voice, no music)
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
type Pose = { hip: V; t: number; tilt?: number; hF?: V; hB?: V; fF: V; fB: V; elb?: V; elbB?: V; kn?: V };
type Expr = { smile?: number; frown?: number; grin?: boolean; open?: number; brow?: number; closed?: boolean; look?: number; tired?: number; sweat?: number; up?: number };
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
const Rig: React.FC<{ x: number; y: number; s?: number; face?: number; f: number; p: Pose; ex?: Expr; helmet?: boolean; hair?: string; scarf?: boolean; bandage?: boolean; pick?: PickS; ghosts?: PickS[]; nugget?: number; shadow?: number; wind?: number; band?: string }> =
  ({ x, y, s = S0, face = 1, f, p, ex = {}, helmet = true, hair = "#4A4256", scarf = true, bandage, pick, ghosts = [], nugget = 0, shadow = 1, wind = 0, band }) => {
  const wv = Math.max(-0.4, Math.min(1.3, wind)), eu = -(ex.up ?? 0) * 6;
  const { sh, nk, hc, ht } = solve(p);
  const hF = p.hF ?? [sh[0] + 14, sh[1] + 150], hB = p.hB ?? [sh[0] - 8, sh[1] + 150];
  const ep = p.elb ?? [-0.25, 1];
  const aF = ik2(sh, hF, 84, 78, ep), aB = ik2(sh, hB, 84, 78, p.elbB ?? ep);
  const lF = ik2([p.hip[0] + 6, p.hip[1]], p.fF, 106, 102, p.kn ?? [1, 0.1]), lB = ik2([p.hip[0] - 6, p.hip[1]], p.fB, 106, 102, p.kn ?? [1, 0.1]);
  const st = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 12 };
  const blink = ((f + 37) % 140) < 4 ? 0.12 : 1, br = ex.brow ?? 0, lk = ex.look ?? 0;
  const foot = (l: { e: V }, c: string) => <path d={`M${l.e[0] - 4} ${l.e[1]} l22 0`} stroke={c} {...st} strokeWidth={13} />;
  const hand = (e: V, c: string) => (<g><circle cx={e[0]} cy={e[1]} r={8} fill={c} />{bandage && <g><rect x={e[0] - 10} y={e[1] - 7} width={20} height={14} rx={5} fill="#FFFFFF" /><circle cx={e[0] + 3} cy={e[1]} r={3.5} fill="#C8323A" /></g>}</g>);
  return (
    <g>
      {shadow > 0 && <ellipse cx={x} cy={y + 3} rx={80 * s} ry={11 * s} fill="#000" opacity={0.35 * shadow} />}
      <g transform={`translate(${x},${y}) scale(${s * face},${s})`} style={{ filter: "drop-shadow(0 0 2.5px rgba(12,8,14,0.95))" }}>
        <path d={`M${p.hip[0] - 6} ${p.hip[1]} L${lB.m[0]} ${lB.m[1]} L${lB.e[0]} ${lB.e[1]}`} stroke="#C9BEAA" {...st} />{foot(lB, "#C9BEAA")}
        <path d={`M${sh[0]} ${sh[1]} L${aB.m[0]} ${aB.m[1]} L${aB.e[0]} ${aB.e[1]}`} stroke="#C9BEAA" {...st} />{hand(aB.e, "#C9BEAA")}
        {ghosts.map((g, i) => <PickL key={i} k={g} o={0.22 - i * 0.08} />)}
        {pick && <PickL k={pick} />}
        <path d={`M${p.hip[0]} ${p.hip[1]} Q${(p.hip[0] + sh[0]) / 2 + 10 * Math.cos(p.t)} ${(p.hip[1] + sh[1]) / 2 + 6 * Math.sin(p.t)} ${sh[0]} ${sh[1]} L${nk[0]} ${nk[1]}`} stroke={CREAM} {...st} strokeWidth={14} />
        <path d={`M${p.hip[0] + 6} ${p.hip[1]} L${lF.m[0]} ${lF.m[1]} L${lF.e[0]} ${lF.e[1]}`} stroke={CREAM} {...st} />{foot(lF, CREAM)}
        {scarf && <path d={`M${nk[0] - 18} ${nk[1] + 10} Q${nk[0]} ${nk[1] + 24} ${nk[0] + 20} ${nk[1] + 8}`} stroke={SCARF} strokeWidth={14} fill="none" strokeLinecap="round" />}
        {scarf && <path d={`M${nk[0] - 10} ${nk[1] + 16} Q${nk[0] - 28 - 6 * Math.sin(f / 9) - 40 * wv} ${nk[1] + 46 - 26 * wv} ${nk[0] - 34 - 8 * Math.sin(f / 7) - 84 * wv} ${nk[1] + 78 - 70 * wv + 10 * wv * Math.sin(f * 1.7)}`} stroke={SCARF} strokeWidth={12} fill="none" strokeLinecap="round" />}
        <g transform={`translate(${hc[0]},${hc[1]}) rotate(${ht / DEG})`}>
          <ellipse cx={0} cy={0} rx={40} ry={46} fill={SKIN} stroke={CREAM} strokeWidth={5} />
          {!helmet && <path d="M-40 -12 Q-34 -52 4 -48 Q36 -46 40 -16 Q14 -32 -40 -12 Z" fill={hair} />}
          {band && <g><path d="M-36 -2 q-26 4 -40 26" stroke={band} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M-36 -4 q-30 -6 -46 6" stroke={band} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M-41 -20 Q2 -34 42 -22" stroke={band} strokeWidth={12} fill="none" strokeLinecap="round" /></g>}
          {[-1, 1].map((k) => { const ex0 = 2 + k * 15 + lk * 4;
            return (<g key={k}>
              {ex.closed ? <path d={`M${ex0 - 7} ${eu} Q${ex0} ${7 + eu} ${ex0 + 7} ${eu}`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                : <ellipse cx={ex0} cy={eu} rx={4.8} ry={6.4 * blink} fill={INKD} />}
              <path d={k < 0 ? `M${ex0 - 8} -13 L${ex0 + 7} ${-13 + br * 5}` : `M${ex0 - 7} ${-13 + br * 5} L${ex0 + 8} -13`} stroke={INKD} strokeWidth={3.6} strokeLinecap="round" />
              {(ex.tired ?? 0) > 0 && <path d={`M${ex0 - 8} 10 Q${ex0} 15 ${ex0 + 8} 10`} stroke="#7B6A9E" strokeWidth={2 + 2.5 * (ex.tired ?? 0)} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * (ex.tired ?? 0)} />}
            </g>); })}
          {ex.grin ? <g><path d="M-10 16 Q6 44 26 16 Z" fill="#fff" stroke={INKD} strokeWidth={3.5} strokeLinejoin="round" /><path d="M-7 20 Q6 26 23 20" stroke={INKD} strokeWidth={2} fill="none" /></g>
            : (ex.open ?? 0) > 0.05 ? <ellipse cx={6} cy={24} rx={6 + 2 * (ex.open ?? 0)} ry={3 + 7 * (ex.open ?? 0)} fill="#5B1E25" stroke={INKD} strokeWidth={3} />
            : (ex.frown ?? 0) > 0.05 ? <path d={`M-4 26 Q6 ${26 - 8 * (ex.frown ?? 0)} 16 26`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            : <path d={`M-4 22 Q6 ${22 + 9 * (ex.smile ?? 0.3)} 16 22`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
          {(ex.sweat ?? 0) > 0 && [0, 1].map((i) => { const ph = ((f * 1.3 + i * 23) % 46) / 46;
            return <path key={i} d={`M${i ? 44 : -40} ${-14 + ph * 60} q-6 10 0 14 q6 -4 0 -14 Z`} fill="#BFE4FF" stroke="#5A8AB0" strokeWidth={1.5} opacity={(ex.sweat ?? 0) * (1 - ph)} />; })}
          {helmet && <g>
            <path d="M-47 -6 Q-47 -68 2 -68 Q51 -68 51 -6 Z" fill="#F2B630" stroke="#9A6E10" strokeWidth={4} />
            <path d="M-30 -18 Q-26 -54 4 -58" stroke="#FFE08A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
            <path d="M-54 -4 L62 -4" stroke="#C8901C" strokeWidth={10} strokeLinecap="round" />
            <rect x={38} y={-40} width={18} height={18} rx={4} fill="#3A3A40" /><circle cx={56} cy={-31} r={7.5} fill="#FFF6D0" />
          </g>}
        </g>
        <path d={`M${sh[0]} ${sh[1]} L${aF.m[0]} ${aF.m[1]} L${aF.e[0]} ${aF.e[1]}`} stroke={CREAM} {...st} />{hand(aF.e, CREAM)}
        {nugget > 0 && <g transform={`translate(${aF.e[0]},${aF.e[1] - 26})`}><circle r={70} fill="url(#goldG)" opacity={nugget} /><Nugget x={0} y={0} r={26} seed="hold" /></g>}
      </g>
    </g>
  );
};
const toW = (x: number, y: number, s: number, face: number, l: V): V => [x + face * s * l[0], y + s * l[1]];
// --- poses
const STAND = (o: Partial<Pose> = {}): Pose => ({ hip: [0, -203], t: 0.03, tilt: 0, fF: [38, 0], fB: [-30, 0], ...o });
type SwK = [number, number, V, number];
const SWK: [number, SwK][] = [[0, [0.42, 30, [104, -196], 76]], [0.1, [0.44, 33, [102, -193], 77]], [0.36, [0.12, 8, [58, -300], 5]], [0.72, [-0.2, -4, [-26, -426], -150]], [0.88, [-0.26, -6, [-38, -430], -163]], [1, [0.42, 30, [104, -196], 76]]];
const swingK = (ph: number): SwK => {
  let i = 0; while (i < SWK.length - 2 && ph >= SWK[i + 1][0]) i++;
  const [a, A] = SWK[i], [b, B] = SWK[i + 1], u = (ph - a) / (b - a), e = i === 4 ? u * u * u : 0.5 - 0.5 * Math.cos(Math.PI * u);
  return [lerp(A[0], B[0], e), lerp(A[1], B[1], e), lv(A[2], B[2], e), lerp(A[3], B[3], e)];
};
const swingPose = (ph: number, tired = 0) => {
  const [t, drop, G, a] = swingK(ph), d: V = [Math.cos(a * DEG), Math.sin(a * DEG)];
  const pose: Pose = { hip: [t * 8, -205 + drop * (1 + 0.4 * tired)], t: t + 0.1 * tired, tilt: (t > 0.3 ? 0.12 : -t * 0.4) + 0.2 * tired, fF: [64, 0], fB: [-58, 0], hF: G, hB: add(G, [-d[0] * 42, -d[1] * 42]), elb: t < 0 ? [0.4, 0.3] : [-0.25, 1] };
  return { pose, pick: { G, a } as PickS };
};
const cyc = (f: number, per: number, off = 0) => { const x = f / per + off; const n = Math.floor(x), ph = x - n; return { ph, n, since: ph * per }; };
// local contact point of the pick tip at impact
const HIT: V = [150, -6];
// --- climbing (world-snapped rungs)
const rungY = (i: number) => -40 + i * RUNG;
const climbPose = (c: number, ybase: number, s = S0, up = 1): { y: number; p: Pose } => {
  const rootY = ybase - c * RUNG;
  const limb = (o: number, base: number, lx: number): V => { const u = (c + o) / 2, k = Math.floor(u), fr = u - k, r = 2 * k + 2 * sm(0.45, 1, fr);
    const wy = ybase - (r + base) * RUNG; return [lx, (wy - rootY) / s - (o ? 0 : 0)]; };
  const hop = (o: number) => { const u = (c + o) / 2, fr = u - Math.floor(u); return Math.sin(Math.PI * sm(0.45, 1, fr)) * 26; };
  const hF = limb(0, 5, 70), hB = limb(1, 5, 62), fF = limb(1, 0, 58), fB = limb(0, 0, 52);
  return { y: rootY, p: { hip: [-6, -200], t: 0.1, tilt: up > 0 ? -0.3 : 0.35, hF: [hF[0], hF[1]], hB: [hB[0], hB[1]], fF: [fF[0] - hop(1) * 0.5, fF[1] - hop(1)], fB: [fB[0] - hop(0) * 0.5, fB[1] - hop(0)], elb: [-0.6, 0.6] } };
};
// --- FX
const Nugget: React.FC<{ x: number; y: number; r: number; seed: string }> = ({ x, y, r, seed }) => {
  const pts = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2, rr = r * (0.72 + 0.42 * random(`${seed}${i}`)); return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr * 0.8}`; }).join(" ");
  return (<g><polygon points={pts} fill="#F5C451" stroke="#A8700E" strokeWidth={4} strokeLinejoin="round" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.2} fill="#FFF8DC" /></g>);
};
const Glint: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => o <= 0.02 ? null : (
  <path d={`M${x} ${y - r} Q${x + r * 0.12} ${y - r * 0.12} ${x + r} ${y} Q${x + r * 0.12} ${y + r * 0.12} ${x} ${y + r} Q${x - r * 0.12} ${y + r * 0.12} ${x - r} ${y} Q${x - r * 0.12} ${y - r * 0.12} ${x} ${y - r} Z`} fill="#FFFBE8" opacity={o} />
);
const GOLD_N = Array.from({ length: 46 }, (_, i) => ({ x: 200 + random(`gx${i}`) * 680, y: GY0 + 18 + random(`gy${i}`) * 150 + Math.abs(random(`gx${i}`) - 0.5) * 70, r: 15 + random(`gr${i}`) * 24 }));
const Debris: React.FC<{ x: number; y: number; floor: number; t: number; seed: number; power?: number; spark?: boolean }> = ({ x, y, floor, t, seed, power = 1, spark }) => {
  if (t < 0 || t > 40) return null;
  return (<g>
    {Array.from({ length: 6 }, (_, i) => { const r = 6 + random(`dr${seed}${i}`) * 8 + t * 1.8; return <circle key={"p" + i} cx={x + (random(`dx${seed}${i}`) - 0.4) * 60 + t * (random(`dv${seed}${i}`) - 0.3) * 3} cy={y - 8 - t * 1.1 * random(`du${seed}${i}`)} r={r} fill="#C8B090" opacity={0.2 * power * Math.max(0, 1 - t / 26)} />; })}
    {Array.from({ length: 11 }, (_, i) => { const vx = (random(`cv${seed}${i}`) - 0.35) * 8 * power, vy = -(3 + random(`cu${seed}${i}`) * 8) * power, g = 0.85;
      const yy = Math.min(floor - 4, y + vy * t + 0.5 * g * t * t), xx = x + vx * Math.min(t, (yy >= floor - 4 ? t * 0.7 : t)), r = 4 + random(`cr${seed}${i}`) * 7;
      return <polygon key={"c" + i} points={`${xx - r},${yy} ${xx - r * 0.2},${yy - r} ${xx + r},${yy - r * 0.3} ${xx + r * 0.5},${yy + r * 0.7}`} fill={i % 3 ? "#7A5634" : "#5A3E26"} transform={`rotate(${t * 18 * (random(`cw${seed}${i}`) - 0.5)} ${xx} ${yy})`} opacity={Math.max(0, 1 - Math.max(0, t - 26) / 14)} />; })}
    {spark && t < 7 && Array.from({ length: 8 }, (_, i) => { const a = -Math.PI * random(`sa${seed}${i}`), L = 20 + t * 9;
      return <line key={"s" + i} x1={x + Math.cos(a) * L * 0.5} y1={y + Math.sin(a) * L * 0.5} x2={x + Math.cos(a) * L} y2={y + Math.sin(a) * L} stroke="#FFE7A0" strokeWidth={4} strokeLinecap="round" opacity={1 - t / 7} />; })}
  </g>);
};
// a digging character with all swing secondary motion
const useSwing = (f: number, x: number, y: number, per: number, off: number, tired = 0, s = S0) => {
  const { ph, n, since } = cyc(f, per, off), { pose, pick } = swingPose(ph, tired);
  const ghosts = ph > 0.9 ? [swingPose(ph - 0.04, tired).pick, swingPose(ph - 0.08, tired).pick] : ph < 0.05 ? [swingPose(0.97, tired).pick, swingPose(0.93, tired).pick] : [];
  const hit = toW(x, y, s, 1, HIT);
  const shake = since < 7 ? (1 - since / 7) * 9 : 0;
  return { pose, pick, ghosts, hit, since, n, shake, effort: ph > 0.86 || ph < 0.12 ? 1 : 0 };
};
// --- world
type Light = { x: number; y: number; r: number; o?: number };
const Mine: React.FC<{ f: number; D: number; camY: number; k?: number; gold?: number; glow?: number; reveal?: number; tl?: number; dark?: number; lights?: Light[]; beams?: { p: V; d: V; o?: number }[]; shake?: number; children?: React.ReactNode; top?: React.ReactNode; lamp?: boolean; pile?: number; ladder?: boolean }> =
  ({ f, D, camY, k = 1, gold = 0, glow = 0, reveal, tl = 0.25, dark = 0, lights = [], beams = [], shake = 0, children, top, lamp = true, pile = 1, ladder = true }) => {
  const day = 0.5 + 0.5 * Math.sin(tl * Math.PI * 2);
  const sx = shake * (random(`shx${f}`) - 0.5) * 2, sy = shake * (random(`shy${f}`) - 0.5) * 2;
  const T = (w: V): V => [540 + (w[0] - 540) * k, 960 + (w[1] - camY) * k];
  const sa = tl * Math.PI * 2, sun: V = [540 - Math.cos(sa) * 760, -260 - Math.sin(sa) * 520], moon: V = [540 + Math.cos(sa) * 760, -260 + Math.sin(sa) * 520];
  const lampP: V = [540 - SW + 40, D - 262], fl = 0.88 + 0.12 * Math.sin(f / 2.7) * Math.sin(f / 5.3);
  const allLights: Light[] = [...(lamp ? [{ x: lampP[0], y: lampP[1], r: 330 * fl, o: 1 }] : []), ...lights, ...beams.map((b) => ({ x: b.p[0] + b.d[0] * 170, y: b.p[1] + b.d[1] * 170, r: 230, o: b.o ?? 1 }))];
  const motes = Array.from({ length: 26 }, (_, i) => ({ x: lampP[0] - 160 + ((random(`mx${i}`) * 400 + f * (0.3 + random(`mv${i}`) * 0.5)) % 420), y: lampP[1] - 200 + ((random(`my${i}`) * 420 - f * 0.4 * random(`mw${i}`) + 4200) % 420), r: 1.5 + random(`mr${i}`) * 2.5 }));
  return (
    <Svg>
      <defs>
        <radialGradient id="lampG"><stop offset="0" stopColor="#FFC870" stopOpacity={0.5} /><stop offset="1" stopColor="#FFC870" stopOpacity={0} /></radialGradient>
        <radialGradient id="goldG"><stop offset="0" stopColor="#FFE08A" stopOpacity={0.95} /><stop offset="0.45" stopColor="#F5C451" stopOpacity={0.4} /><stop offset="1" stopColor="#F5C451" stopOpacity={0} /></radialGradient>
        <radialGradient id="hole"><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#222" /><stop offset="1" stopColor="#fff" /></radialGradient>
        <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixX("#0B1230", "#4F86CC", day)} /><stop offset="1" stopColor={mixX("#2A3260", "#D4E9F6", day)} /></linearGradient>
        <linearGradient id="shaftG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1C120B" /><stop offset="0.5" stopColor="#2E2015" /><stop offset="1" stopColor="#1C120B" /></linearGradient>
        <linearGradient id="beamL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF2C4" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF2C4" stopOpacity={0} /></linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
        {reveal !== undefined && <clipPath id="xr"><circle cx={540} cy={DQ} r={Math.max(0.1, reveal)} /></clipPath>}
        <mask id="dk" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect width={W} height={H} fill="#fff" />
          {allLights.map((l, i) => { const p = T([l.x, l.y]); return <circle key={i} cx={p[0]} cy={p[1]} r={l.r * k} fill="url(#hole)" opacity={l.o ?? 1} style={{ mixBlendMode: "multiply" }} />; })}</mask>
      </defs>
      <g transform={`translate(${sx},${sy})`}>
      <rect width={W} height={H} fill="#140D08" />
      <g transform={`translate(540,960) scale(${k}) translate(-540,${-camY})`}>
        <rect x={-3000} y={-4000} width={7000} height={4000} fill="url(#skyM)" />
        {day < 0.5 && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-600 + random(`st${i}`) * 2300} cy={-1400 + random(`su${i}`) * 1300} r={2 + random(`sv${i}`) * 2} fill="#fff" opacity={(0.5 - day) * 2 * (0.5 + 0.5 * Math.sin(f / 5 + i))} />)}
        <circle cx={sun[0]} cy={sun[1]} r={150} fill="#FFE9A8" opacity={0.25} /><circle cx={sun[0]} cy={sun[1]} r={70} fill="#FFF0C0" />
        <circle cx={moon[0]} cy={moon[1]} r={50} fill="#EDEFF7" /><circle cx={moon[0] + 18} cy={moon[1] - 10} r={44} fill={mixX("#0B1230", "#4F86CC", day)} />
        <path d="M-3000 -40 Q-800 -200 -200 -60 Q300 -190 700 -50 Q1200 -210 1800 -60 L4000 -60 L4000 10 L-3000 10 Z" fill={mixX("#2E4A34", "#7FA860", day)} />
        {[[60, 1.1], [990, 0.9], [-160, 0.8]].map(([tx, ts], i) => <g key={i} transform={`translate(${tx},0) scale(${ts})`}><rect x={-14} y={-200} width={28} height={200} fill="#5A3E26" /><circle cx={0} cy={-230} r={90} fill={mixX("#24402A", "#5E9A48", day)} /><circle cx={-50} cy={-190} r={60} fill={mixX("#203A26", "#548E40", day)} /><circle cx={52} cy={-185} r={58} fill={mixX("#203A26", "#548E40", day)} /></g>)}
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-3000} y={i * 230} width={7000} height={232} fill={mixX("#8A6440", "#2E2016", i / 12)} />)}
        {Array.from({ length: 15 }, (_, i) => <path key={"w" + i} d={`M-3000 ${i * 230 + 230} ${Array.from({ length: 30 }, (_, j) => `Q${-3000 + j * 240 + 120} ${i * 230 + 230 + (random(`wv${i}${j}`) - 0.5) * 40} ${-3000 + (j + 1) * 240} ${i * 230 + 230}`).join(" ")}`} stroke={mixX("#5E4028", "#1E140C", i / 12)} strokeWidth={6} fill="none" opacity={0.7} />)}
        {Array.from({ length: 130 }, (_, i) => { const x = -1400 + random(`rx${i}`) * 3900, y = 40 + random(`ry${i}`) * 3300; return <ellipse key={i} cx={x} cy={y} rx={10 + random(`rr${i}`) * 26} ry={7 + random(`rq${i}`) * 16} fill={mixX("#6E5038", "#2A1C12", y / 2800)} />; })}
        {Array.from({ length: 14 }, (_, i) => { const x = -200 + i * 110 + random(`ro${i}`) * 60; return <path key={"rt" + i} d={`M${x} 10 q${(random(`rp${i}`) - 0.5) * 60} 50 ${(random(`rq${i}`) - 0.5) * 90} ${70 + random(`rs${i}`) * 80}`} stroke="#4A3220" strokeWidth={4} fill="none" strokeLinecap="round" />; })}
        <g transform="translate(230,720) rotate(-20)" opacity={0.85}><path d="M-46 0 L46 0" stroke="#D8CCB4" strokeWidth={12} strokeLinecap="round" /><circle cx={-48} cy={-7} r={9} fill="#D8CCB4" /><circle cx={-48} cy={7} r={9} fill="#D8CCB4" /><circle cx={48} cy={-7} r={9} fill="#D8CCB4" /><circle cx={48} cy={7} r={9} fill="#D8CCB4" /></g>
        <rect x={-3000} y={-6} width={7000} height={20} fill={mixX("#3E5E3A", "#6E9A54", day)} />
        {/* gold vein */}
        {gold > 0 && <g opacity={gold} clipPath={reveal !== undefined ? "url(#xr)" : undefined}>
          {GOLD_N.map((n, i) => <Nugget key={i} x={n.x} y={n.y} r={n.r} seed={`n${i}`} />)}
        </g>}
        {/* shaft */}
        <rect x={540 - SW} y={-10} width={SW * 2} height={D + 10} fill="url(#shaftG)" />
        {Array.from({ length: Math.ceil(D / 120) }, (_, i) => <line key={"pl" + i} x1={540 - SW} y1={i * 120 + 60} x2={540 + SW} y2={i * 120 + 60} stroke="#1A100A" strokeWidth={3} opacity={0.5} />)}
        <path d={`M${540 - SW} -10 ${Array.from({ length: Math.ceil(D / 60) }, (_, i) => `L${540 - SW - 6 + random(`le${i}`) * 12} ${Math.min(D, i * 60 + 60)}`).join(" ")}`} stroke="#120A06" strokeWidth={10} fill="none" />
        <path d={`M${540 + SW} -10 ${Array.from({ length: Math.ceil(D / 60) }, (_, i) => `L${540 + SW - 6 + random(`re${i}`) * 12} ${Math.min(D, i * 60 + 60)}`).join(" ")}`} stroke="#120A06" strokeWidth={10} fill="none" />
        {Array.from({ length: Math.floor(D / 300) }, (_, i) => <g key={i}><rect x={540 - SW} y={i * 300 + 150} width={SW * 2} height={18} fill="#6A4A2A" stroke="#3A2414" strokeWidth={3} /><rect x={540 - SW} y={i * 300 + 90} width={16} height={140} fill="#5A3E22" stroke="#3A2414" strokeWidth={3} /><rect x={540 + SW - 16} y={i * 300 + 90} width={16} height={140} fill="#5A3E22" stroke="#3A2414" strokeWidth={3} /></g>)}
        {ladder && <g><line x1={LX - 21} y1={-70} x2={LX - 21} y2={D} stroke="#7A5530" strokeWidth={9} /><line x1={LX + 21} y1={-70} x2={LX + 21} y2={D} stroke="#7A5530" strokeWidth={9} />
          {Array.from({ length: Math.floor((D + 40) / RUNG) + 1 }, (_, i) => rungY(i) <= D - 10 ? <line key={i} x1={LX - 21} y1={rungY(i)} x2={LX + 21} y2={rungY(i)} stroke="#9A7040" strokeWidth={7} /> : null)}</g>}
        <ellipse cx={540} cy={D + 2} rx={SW} ry={12} fill="#3A2818" />
        {D > DQ + 10 && Array.from({ length: 10 }, (_, i) => <Nugget key={"bn" + i} x={405 + i * 30} y={D - 2 - (i % 2) * 8} r={16} seed={`bn${i}`} />)}
        {lamp && <g><line x1={540 - SW + 6} y1={D - 312} x2={lampP[0]} y2={lampP[1] - 20} stroke="#222" strokeWidth={4} /><rect x={lampP[0] - 15} y={lampP[1] - 20} width={30} height={38} rx={7} fill="#FFD27A" stroke="#3A2A1A" strokeWidth={4} /><rect x={lampP[0] - 6} y={lampP[1] - 10} width={12} height={20} rx={4} fill="#FFF6D8" /></g>}
        {/* dirt pile */}
        <g transform={`translate(230,4) scale(${0.3 + 0.7 * pile},${pile}) translate(-230,-4)`}><path d="M80 4 Q200 -150 300 -168 Q340 -150 380 4 Z" fill="#7A5634" /><path d="M150 -60 Q220 -120 290 -140" stroke="#8E6A44" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
        {children}
      </g>
      {dark > 0 && <rect width={W} height={H} fill="#07040A" opacity={dark} mask="url(#dk)" />}
      <g transform={`translate(540,960) scale(${k}) translate(-540,${-camY})`} style={{ mixBlendMode: "screen" }}>
        {lamp && <circle cx={lampP[0]} cy={lampP[1]} r={300} fill="url(#lampG)" opacity={fl} />}
        {beams.map((b, i) => { const L = 460, a = Math.atan2(b.d[1], b.d[0]); return <g key={i} transform={`translate(${b.p[0]},${b.p[1]}) rotate(${a / DEG})`} opacity={b.o ?? 1}><path d={`M0 -6 L${L} -150 L${L} 150 L0 6 Z`} fill="url(#beamL)" filter="url(#soft)" /></g>; })}
        {lamp && motes.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#FFE6B0" opacity={0.5 * (1 - Math.hypot(m.x - lampP[0], m.y - lampP[1]) / 300)} />)}
        {gold > 0 && glow > 0 && <g opacity={gold} clipPath={reveal !== undefined ? "url(#xr)" : undefined}><ellipse cx={540} cy={GY0 + 90} rx={460} ry={200} fill="url(#goldG)" opacity={0.45 * glow} />
          {GOLD_N.slice(0, 18).map((n, i) => <Glint key={i} x={n.x - n.r * 0.3} y={n.y - n.r * 0.4} r={14 + n.r * 0.5} o={glow * Math.max(0, Math.sin(f / 7 + i * 2.1)) ** 6} />)}</g>}
        {top}
      </g>
      {reveal !== undefined && reveal > 1 && reveal < 900 && <g transform={`translate(540,960) scale(${k}) translate(-540,${-camY})`}><circle cx={540} cy={DQ} r={reveal} fill="none" stroke="#FFE08A" strokeWidth={6} opacity={0.8 * (1 - reveal / 900)} style={{ filter: "drop-shadow(0 0 12px #F5C451)" }} /></g>}
      </g>
    </Svg>
  );
};
const camFor = (D: number) => D - 260;
const scr = (w: V, camY: number, k = 1): V => [540 + (w[0] - 540) * k, 960 + (w[1] - camY) * k];
const beamOf = (x: number, y: number, s: number, face: number, p: Pose, o = 1) => { const { lamp, ld } = solve(p); return { p: toW(x, y, s, face, lamp), d: [face * ld[0], ld[1]] as V, o }; };

// 1 · day 1 — hook visible at frame 0 (time-lapse sky)
const M1: React.FC<SP> = ({ f, dur }) => {
  const D = interpolate(f, [0, dur], [150, 540]), day = Math.max(1, Math.round(interpolate(f, [6, dur - 10], [1, 120], clamp)));
  const sw = useSwing(f, MX, D, 24, 0.55), camY = Math.max(camFor(D), 200);
  return (<AbsoluteFill>
    <Mine f={f} D={D} camY={camY} tl={0.25 + f / 75} dark={interpolate(D, [150, 540], [0.05, 0.4])} beams={[beamOf(MX, D, S0, 1, sw.pose, 0.7)]} shake={sw.shake * 0.6}>
      <Rig x={MX} y={D} f={f} p={sw.pose} pick={sw.pick} ghosts={sw.ghosts} ex={{ smile: 0.7, brow: 0.5, open: sw.effort * 0.6 }} />
      <Debris x={sw.hit[0]} y={D} floor={D} t={sw.since} seed={sw.n} spark={sw.n % 3 === 0} />
    </Mine>
    <TopShade />
    <DayPill text={`day ${day}`} o={1} />
    <Txt f={f} top={250} lines={[{ t: "he spent 3 years", at: -20, size: 92 }, { t: "digging for gold.", at: -20, size: 92 }, { t: "nothing.", at: 100, gold: true, size: 100 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 2 · people at the top say stop — camera dives down to him, hands bandaged
const M2: React.FC<SP> = ({ f, dur }) => {
  const D = interpolate(f, [0, dur], [700, 1150]), day = Math.round(interpolate(f, [0, dur - 10], [121, 700], clamp));
  const dive = interpolate(f, [44, 92], [0, 1], { ...clamp, easing: io }), camY = lerp(-150, camFor(D), dive);
  const sw = useSwing(f, MX, D, 28, 0.3, 0.4);
  const P1: V = [330, 0], P2: V = [790, 0], b1 = scr([P1[0] + 30, -300], camY), b2 = scr([P2[0] - 20, -300], camY);
  return (<AbsoluteFill>
    <Mine f={f} D={D} camY={camY} tl={0.3} dark={lerp(0.1, 0.62, dive)} beams={[beamOf(MX, D, S0, 1, sw.pose, 0.8)]} shake={sw.shake * dive}>
      <Person x={P1[0]} y={0} s={S0} f={f} face={1} hair="#2A2A3A" look={0.6} smile={-0.2} armUp={0.35 + 0.15 * Math.sin(f / 4)} />
      <Person x={P2[0]} y={0} s={S0} f={f + 9} face={-1} hair="#8A5A3A" glasses look={0.6} smile={-0.1} />
      <Rig x={MX} y={D} f={f} p={sw.pose} pick={sw.pick} ghosts={sw.ghosts} bandage ex={{ frown: 0.4, brow: 0.9, open: sw.effort * 0.8, tired: 0.4, sweat: 0.7 }} />
      <Debris x={sw.hit[0]} y={D} floor={D} t={sw.since} seed={sw.n + 50} spark={sw.n % 2 === 0} />
    </Mine>
    <Bubble text={"just give up!"} x={b1[0]} y={b1[1]} o={fadeIn(f, 6, 8) * fadeOut(f, 52, 8)} size={44} />
    <Bubble text={"there's nothing\ndown there."} x={b2[0]} y={b2[1]} o={fadeIn(f, 20, 8) * fadeOut(f, 52, 8)} size={40} side={-1} />
    <TopShade />
    <DayPill text={`day ${day}`} o={1} />
    <Txt f={f} top={250} lines={[{ t: "people said: \"stop.\"", at: 4, size: 80 }, { t: "his hands bled.", at: 78, size: 80 }, { t: "he kept digging.", at: 108, gold: true, size: 88 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 3 · last swings, the pick slips, he sinks to his knees, climbs out
const M3: React.FC<SP> = ({ f, dur }) => {
  const D = interpolate(f, [0, 46], [1455, DQ], clamp), day = Math.round(interpolate(f, [0, 46], [980, 1095], clamp));
  let x = MX, y = D, p: Pose, pick: PickS | undefined, ghosts: PickS[] = [], ex: Expr = {}, shake = 0, deb: React.ReactNode = null;
  const camY = lerp(camFor(DQ), camFor(DQ) - 300, sm(118, dur, f));
  // dropped pick on the floor
  const pickFloor: PickS = { G: [MX + 30, DQ - 14], a: 8 };
  const fall = sm(50, 60, f), bounce = f > 60 ? Math.abs(Math.sin((f - 60) / 3)) * Math.exp(-(f - 60) / 5) * 14 : 0;
  if (f < 50) {
    const sw = useSwing(f, MX, D, 34, 0.62, 1); p = sw.pose; pick = sw.pick; ghosts = sw.ghosts; shake = sw.shake * 0.7;
    ex = { frown: 0.7, brow: -0.6, open: sw.effort * 0.5, tired: 1, sweat: 1 };
    deb = <Debris x={sw.hit[0]} y={D} floor={D} t={sw.since} seed={sw.n + 90} power={0.7} />;
  } else if (f < 100) {
    const kneel = sm(64, 84, f), slump = sm(50, 62, f);
    const base = swingPose(0.08, 1).pose;
    const standSlump = STAND({ t: 0.2, tilt: 0.5, hip: [0, -200] });
    const kn: Pose = { hip: [0, -118], t: 0.32, tilt: 0.55, fF: [74, 0], fB: [-118, -2], hF: [70, -122], hB: [58, -128] };
    const mixP = (a: Pose, b: Pose, t: number): Pose => ({ hip: lv(a.hip, b.hip, t), t: lerp(a.t, b.t, t), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, t), fF: lv(a.fF, b.fF, t), fB: lv(a.fB, b.fB, t),
      hF: lv(a.hF ?? [24, -40], b.hF ?? [24, -40], t), hB: lv(a.hB ?? [0, -40], b.hB ?? [0, -40], t) });
    const sS = { ...standSlump, hF: [30, -62] as V, hB: [10, -60] as V };
    p = kneel > 0 ? mixP(sS, kn, kneel) : mixP(base, sS, slump);
    if (f > 88) p = mixP(kn, sS, sm(88, 100, f));
    ex = { frown: 0.9, brow: -1, tired: 1, closed: f > 70 && f < 92 };
  } else {
    // walk to the ladder, then climb
    const walk = sm(100, 110, f), c = Math.max(0, (f - 110) * 0.2);
    x = lerp(MX, LX - 40, walk);
    if (f < 110) { const ph = f / 3; p = STAND({ t: 0.12, tilt: 0.3, fF: [30 + 24 * Math.sin(ph), -Math.max(0, Math.cos(ph)) * 18], fB: [-24 - 24 * Math.sin(ph), -Math.max(0, -Math.cos(ph)) * 18] }); }
    else { const cl = climbPose(c, rungY(Math.floor((DQ + 40) / RUNG)), S0, 1); y = cl.y; p = cl.p; }
    ex = { frown: 0.8, brow: -1, tired: 1 };
  }
  const pk: PickS = { G: [pickFloor.G[0], lerp(DQ - 130, pickFloor.G[1], fall) - bounce], a: lerp(-80, pickFloor.a, fall) };
  return (<AbsoluteFill>
    <Mine f={f} D={D} camY={camY} dark={0.68} beams={[beamOf(x, y, S0, 1, p, 0.8)]} shake={shake}>
      {f >= 50 && <g transform={`translate(${pk.G[0]},${pk.G[1]}) scale(${S0}) translate(${-pk.G[0]},${-pk.G[1]})`}><PickL k={pk} /></g>}
      <Rig x={x} y={y} f={f} p={p} pick={pick} ghosts={ghosts} bandage ex={ex} />
      {deb}
      {f > 60 && f < 75 && <Debris x={MX + 40} y={DQ} floor={DQ} t={f - 60} seed={777} power={0.4} spark />}
    </Mine>
    <TopShade />
    <DayPill text={`day ${day}`} o={1} />
    <Txt f={f} top={250} lines={[{ t: "still nothing.", at: 4, size: 86 }, { t: "so he gave up.", at: 66, gold: true, size: 96 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 4 · the reveal: x-ray scan, one meter below
const M4: React.FC<SP> = ({ f }) => {
  const pan = interpolate(f, [16, 70], [0, 1], { ...clamp, easing: io }), rv = interpolate(f, [44, 104], [0, 900], { ...clamp, easing: Easing.out(Easing.quad) });
  const br = sm(96, 112, f), camY = camFor(DQ) + pan * 310, k = 1 - 0.06 * pan;
  const lab = scr([540 + SW + 70, DQ + 60], camY, k);
  return (<AbsoluteFill>
    <Mine f={f} D={DQ} camY={camY} k={k} gold={1} glow={sm(60, 100, f) * (0.75 + 0.25 * Math.sin(f / 6))} reveal={rv} dark={0.62} lights={[{ x: 540, y: GY0 + 80, r: 520 * sm(50, 110, f) }]}
      top={<g opacity={br}>
        <path d={`M${540 + SW + 70} ${DQ} L${540 + SW + 70} ${GY0 + 18}`} stroke={GOLD} strokeWidth={8} strokeDasharray={140} strokeDashoffset={140 * (1 - br)} />
        <line x1={540 + SW + 44} y1={DQ} x2={540 + SW + 96} y2={DQ} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        <line x1={540 + SW + 44} y1={GY0 + 18} x2={540 + SW + 96} y2={GY0 + 18} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        <line x1={540 - SW} y1={DQ} x2={540 + SW + 44} y2={DQ} stroke={GOLD} strokeWidth={3} strokeDasharray="10 10" opacity={0.7} />
      </g>}>
      <g transform={`translate(${MX + 30},${DQ - 14}) scale(${S0}) translate(${-(MX + 30)},${-(DQ - 14)})`}><PickL k={{ G: [MX + 30, DQ - 14], a: 8 }} /></g>
    </Mine>
    <Hand text="1 meter" x={lab[0] + 24} y={lab[1] - 46} o={br} size={66} color={GOLD} rot={-4} />
    <TopShade />
    <Txt f={f} top={250} lines={[{ t: "what he didn't know…", at: 4, size: 80, out: 74 }]} />
    <Txt f={f} top={250} lines={[{ t: "he was 1 meter away.", at: 84, gold: true, size: 96 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// cracks running down from the floor toward the gold
const CRACKS = Array.from({ length: 6 }, (_, i) => { let x = 470 + i * 34 + (random(`ck${i}`) - 0.5) * 20, y = DQ; const pts: V[] = [[x, y]];
  for (let j = 0; j < 6; j++) { x += (random(`cj${i}${j}`) - 0.5) * 50; y += 20 + random(`ck2${i}${j}`) * 6; pts.push([x, Math.min(GY0 + 6, y)]); } return pts; });
const CHUNKS = Array.from({ length: 8 }, (_, i) => { const x0 = 540 - SW + (i % 4) * (SW / 2), y0 = DQ + Math.floor(i / 4) * 60; return { x0, y0, w: SW / 2, h: 60, seed: i }; });
// 5 · someone else: climbs down, picks up the pick, 3 strikes, the floor breaks
const M5: React.FC<SP> = ({ f }) => {
  const s = S0, HAIR2 = "#C8803A";
  const COL = 116, open = f >= COL;
  let x = MX, y = DQ, p: Pose = STAND(), pick: PickS | undefined, ghosts: PickS[] = [], ex: Expr = { smile: 0.5, brow: 0.6 }, shake = 0, deb: React.ReactNode = null, nug = 0;
  const pickFloor: PickS = { G: [MX + 30, DQ - 14], a: 8 };
  let floorPick = f < 60;
  if (f < 40) { const c = Math.max(0, 7 - f * 0.18); const cl = climbPose(c, rungY(Math.floor((DQ + 40) / RUNG)), s, -1); x = LX - 40; y = cl.y; p = cl.p; }
  else if (f < 52) { const w = sm(40, 52, f), ph = f / 3; x = lerp(LX - 40, MX - 10, w); p = STAND({ t: 0.1, fF: [30 + 24 * Math.sin(ph) * (1 - w), -Math.max(0, Math.cos(ph)) * 18 * (1 - w)], fB: [-24 - 24 * Math.sin(ph) * (1 - w), -Math.max(0, -Math.cos(ph)) * 18 * (1 - w)] }); ex = { smile: 0.2, brow: 0.2, look: 0.8 }; x = lerp(LX - 40, MX, w); }
  else if (f < 66) { const b = Math.sin(Math.PI * sm(52, 66, f)); p = { hip: [-20 * b, -205 + 70 * b], t: 1.2 * b + 0.05, tilt: 0.2 * b, fF: [64, 0], fB: [-50, 0], hF: lv([28, -60], [118, -24], b), hB: lv([10, -60], [96, -30], b) };
    floorPick = f < 59; if (!floorPick) pick = { G: lv([28, -60], [118, -24], b), a: lerp(8, -40, sm(59, 66, f)) }; ex = { smile: 0.4, brow: 0.6, look: 0.6 }; }
  else if (!open) { const sw = useSwing(f - 66, MX, DQ, 17, 0.5); p = sw.pose; pick = sw.pick; ghosts = sw.ghosts; shake = sw.shake * 1.2; ex = { open: sw.effort, brow: 1, frown: 0.2 };
    deb = <Debris x={sw.hit[0]} y={DQ} floor={DQ} t={sw.since} seed={sw.n + 300} power={1.3} spark />; }
  else { const t = f - COL, fallY = Math.min(FL2 - 8, DQ + 0.5 * 2.2 * t * t), land = t > 8 ? Math.exp(-(t - 8) / 5) : 0;
    const jump = f > 132 ? Math.max(0, Math.sin((f - 132) / 7)) * 70 : 0; y = fallY;
    const up = sm(128, 136, f);
    p = { hip: [0, -205 + 60 * land + (t <= 8 ? 20 : 0) - jump * 0.0], t: 0.05 + 0.3 * land, tilt: -0.35 * up, fF: [40, -jump / s * 0.0], fB: [-34, 0], hF: lv([60, -280], [50, -520], up), hB: lv([-10, -270], [-34, -500], up) };
    y = fallY - jump; nug = up; ex = { grin: true, brow: 0.3, look: -0.4 }; shake = t < 10 ? 14 * (1 - t / 10) : 0; }
  // crack progress = completed strikes
  const strikes = f < 66 ? 0 : Math.min(3, cyc(f - 66, 17, 0.5).n);
  const crk = open ? 1 : sm(0, 1, strikes / 3);
  const burst = open ? Math.exp(-(f - COL) / 16) : 0;
  const camY = camFor(DQ) + 120 + (open ? sm(COL, COL + 20, f) * 60 : 0);
  const beam = beamOf(x, y, s, 1, p, 0.8);
  return (<AbsoluteFill>
    <Mine f={f} D={open ? FL2 : DQ} camY={camY} k={0.96} gold={1} glow={open ? 1 : 0.35 * crk} dark={0.66 * (1 - 0.6 * (open ? sm(COL, COL + 30, f) : 0))} shake={shake}
      lights={[{ x: 540, y: GY0 + 40, r: open ? 700 : 260 * crk, o: 1 }]} beams={[beam]}
      top={<g>
        {!open && CRACKS.map((c, i) => { const n = c.length - 1, show = Math.max(0, Math.min(1, crk * 1.3 - i * 0.05)); if (show <= 0) return null;
          const d = "M" + c.map((q) => q.join(" ")).join(" L"); const L = 160;
          return <g key={i}><path d={d} stroke="#1A0E06" strokeWidth={9} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - show)} /><path d={d} stroke="#FFD27A" strokeWidth={4} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - show)} style={{ filter: "drop-shadow(0 0 8px #F5C451)" }} /></g>; })}
        {open && <rect x={540 - SW} y={-200} width={SW * 2} height={GY0 + 200} fill="#FFE08A" opacity={0.35 * burst} />}
        {open && <circle cx={540} cy={GY0} r={200 + 600 * (1 - burst)} fill="url(#goldG)" opacity={burst} />}
      </g>}>
      {floorPick && <g transform={`translate(${pickFloor.G[0]},${pickFloor.G[1]}) scale(${S0}) translate(${-pickFloor.G[0]},${-pickFloor.G[1]})`}><PickL k={pickFloor} /></g>}
      {open && CHUNKS.map((c) => { const t = f - COL, dy = 0.5 * 1.6 * t * t + 6 * t, r = (random(`chr${c.seed}`) - 0.5) * t * 6, o = Math.max(0, 1 - t / 22);
        return o > 0 ? <rect key={c.seed} x={c.x0 + (random(`chx${c.seed}`) - 0.5) * t * 4} y={c.y0 + dy} width={c.w - 4} height={c.h - 4} rx={8} fill="#5A3E26" stroke="#3A2414" strokeWidth={4} opacity={o} transform={`rotate(${r} ${c.x0 + c.w / 2} ${c.y0 + dy + c.h / 2})`} /> : null; })}
      <Rig x={x} y={y} f={f} p={p} pick={pick} ghosts={ghosts} hair={HAIR2} ex={ex} nugget={nug} scarf={false} />
      {deb}
    </Mine>
    {open && <AbsoluteFill style={{ background: "#FFF1C4", opacity: burst * 0.6, pointerEvents: "none" }} />}
    <Svg>{open && <Sparkles x={540} y={scr([540, GY0], camY, 0.96)[1] - 60} t={interpolate(f, [COL, COL + 45], [0, 1], clamp)} n={28} spread={420} />}</Svg>
    <TopShade />
    <Txt f={f} top={250} lines={[{ t: "then someone else came.", at: 4, size: 74 }, { t: "dug 1 more meter…", at: 66, size: 80 }, { t: "and found it all.", at: COL + 4, gold: true, size: 100 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 6 · the lesson — wide view: one sits by the pile, one stands on gold
const M6: React.FC<SP> = ({ f }) => {
  const z = interpolate(f, [0, 70], [0, 1], { ...clamp, easing: io }), k = lerp(0.96, 0.5, z), camY = lerp(camFor(DQ) + 180, 520, z);
  const jump = Math.max(0, Math.sin(f / 7)) * 40;
  const sitP: Pose = { hip: [0, -96], t: 0.55, tilt: 0.5, fF: [96, 0], fB: [74, 0], hF: [92, -150], hB: [80, -150] };
  const winP: Pose = { hip: [0, -205], t: 0.02, tilt: -0.35, fF: [40, 0], fB: [-34, 0], hF: [50, -520], hB: [-34, -500] };
  return (<AbsoluteFill>
    <Mine f={f} D={FL2} camY={camY} k={k} gold={1} glow={0.7 + 0.3 * Math.sin(f / 6)} tl={0.18} dark={0.55 * (1 - 0.5 * z)} lights={[{ x: 540, y: GY0, r: 500 }, { x: 330, y: -150, r: 420 * z }]} lamp={false}>
      <Rig x={330} y={-8} f={f} p={sitP} ex={{ frown: 0.9, brow: -1, tired: 1, closed: true }} bandage />
      <Rig x={MX} y={FL2 - 8 - jump} f={f} p={winP} hair="#C8803A" scarf={false} ex={{ grin: true, look: -0.4 }} nugget={1} />
    </Mine>
    <AbsoluteFill style={{ background: "rgba(8,8,18,0.18)" }} />
    <TopShade />
    <Txt f={f} top={220} lines={[{ t: "most people don't fail.", at: 4, size: 76 }, { t: "they quit 1 meter", at: 55, gold: true, size: 96 }, { t: "too early.", at: 55, gold: true, size: 96 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
// 7 · you + CTA
const M7: React.FC<SP> = ({ f }) => {
  const D = DQ - 60, sw = useSwing(f, MX, D, 22, 0.4), camY = camFor(DQ) - 170;
  return (<AbsoluteFill>
    <Mine f={f} D={D} camY={camY} gold={0.6} glow={0.5 + 0.3 * Math.sin(f / 7)} dark={0.6} beams={[beamOf(MX, D, S0, 1, sw.pose, 0.8)]} shake={sw.shake * 0.6} lights={[{ x: 540, y: GY0 + 60, r: 300 }]}>
      <Rig x={MX} y={D} f={f} p={sw.pose} pick={sw.pick} ghosts={sw.ghosts} ex={{ brow: 1, smile: 0.5, open: sw.effort * 0.7 }} />
      <Debris x={sw.hit[0]} y={D} floor={D} t={sw.since} seed={sw.n + 500} spark={sw.n % 2 === 0} />
    </Mine>
    <AbsoluteFill style={{ background: "rgba(8,8,18,0.2)" }} />
    <TopShade />
    <Txt f={f} top={220} lines={[{ t: "you might be", at: 2, size: 80 }, { t: "1 meter away.", at: 2, gold: true, size: 104 }, { t: "keep digging.", at: 45, size: 84 }]} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 760, padding: "22px 20px", borderRadius: 999, background: SCARF, fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: "#FFF6EA", textAlign: "center",
      opacity: Math.min(1, pop(f, 85) * 1.3), transform: `scale(${0.7 + 0.3 * pop(f, 85)}) rotate(-2deg)`, boxShadow: "0 14px 0 #7A2622, 0 24px 50px rgba(0,0,0,0.5)" }}>
      follow if you're not quitting ⛏️
    </div>
    <Hand text="send this to someone about to give up ↗" x={0} center y={900} o={fadeIn(f, 105, 10)} size={48} color="#FFFFFF" rot={-1} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};

const SCN: [React.FC<SP>, number][] = [[M1, 150], [M2, 150], [M3, 150], [M4, 165], [M5, 165], [M6, 150], [M7, 165]];
const OUTRO = 60;
export const TOTAL = SCN.reduce((a, [, d]) => a + d, 0) + OUTRO;
export const OneShort: React.FC = () => {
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
export const OneCover: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <M4 f={130} dur={165} c={() => 0} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0B0C16 0%, #0B0C16 22%, rgba(11,12,22,0.5) 32%, transparent 42%)" }} />
      <div style={{ position: "absolute", top: 150, width: W, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, lineHeight: 1.06, color: "#FFFFFF", textShadow: "0 8px 30px rgba(0,0,0,0.8)" }}>
        HE QUIT<br /><span style={{ color: GOLD }}>1 METER</span><br />FROM GOLD
      </div>
    </AbsoluteFill>
  );
};

// ================================================================ series: "trapped in your phone" — ep. 1
export const PH1_T = 924 + 30 + 250 + 12 + 22 + 24 + 16 + 40 + 45;
const FL = 1500, SP = 1.0, EDGE = 26;                 // floor, figure scale, glass inset
const DOOR = { x: 600, w: 210, top: 1150 };            // door rect (world), centre x
const HAIR_P = "#3A3346";
const ICONS = ["#3B5BDB", "#2F9E77", "#E8590C", "#AE3EC9", "#1C7ED6", "#F08C00", "#C2255C", "#0CA678"];
const CW0 = { k: 1.5, x: 540, y: 1220 }, CW1 = { k: 1.5, x: 420, y: 1220 };
const X_IMP = CW1.x + (EDGE + 8 - 540) / CW1.k + 56;           // head touches the left glass
const Y_IMP = FL - Math.sin(Math.PI * 0.9) * 300 - 80;
type Cam = { k: number; x: number; y: number };
const camLerp = (f: number, keys: [number, Cam][]): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i], t = io(Math.max(0, Math.min(1, (f - a) / (b - a)))); return { k: lerp(A.k, B.k, t), x: lerp(A.x, B.x, t), y: lerp(A.y, B.y, t) }; }
  return keys[keys.length - 1][1];
};
const toS = (c: Cam, w: V): V => [540 + (w[0] - c.x) * c.k, 960 + (w[1] - c.y) * c.k];
// walk with planted feet: body slides, each foot only moves during its own swing
const walkAt = (f: number, a: number, b: number, xa: number, xb: number, n: number, face: number) => {
  const T = b - a, u = Math.max(0, Math.min(1, (f - a) / T)), x = lerp(xa, xb, u), half = 22;
  const footW = (j: number) => { // j=0 front, j=1 back; foot j steps on steps k with k%2===j
    let pos = (j === 0 ? xa + face * half : xa - face * half), lift = 0;
    for (let k = 0; k < n; k++) { if (k % 2 !== j) continue;
      const s0 = a + (k / n) * T, s1 = a + ((k + 1) / n) * T, tgt = lerp(xa, xb, (k + 1) / n) + face * (k === n - 1 || k === n - 2 ? (j === 0 ? half : -half) : half * 1.6);
      if (f >= s1) pos = tgt; else if (f > s0) { const q = (f - s0) / (s1 - s0); lift = Math.sin(Math.PI * q) * 36; pos = lerp(pos, tgt, 0.5 - 0.5 * Math.cos(Math.PI * q)); break; } else break; }
    return { x: pos, lift };
  };
  const F = footW(0), B = footW(1), bob = Math.abs(Math.sin(u * n * Math.PI)) * 6;
  const loc = (q: { x: number; lift: number }): V => [((q.x - x) / SP) * face, -q.lift];
  const swing = Math.sin(u * n * Math.PI);
  return { x, p: STAND({ hip: [0, -201 + bob], t: 0.08 + 0.02 * Math.abs(swing), fF: loc(F), fB: loc(B), hF: [12 + Math.sin(0.42 * swing) * 158, -341 + Math.cos(0.42 * swing) * 158], hB: [12 - Math.sin(0.42 * swing) * 158, -341 + Math.cos(0.42 * swing) * 158] }) };
};
const RoomBg: React.FC<{ f: number; light: number; doorOpen: number }> = ({ f, light, doorOpen }) => {
  const dl = DOOR.x - DOOR.w / 2, dh = FL - DOOR.top;
  return (<g>
    <rect x={-800} y={-400} width={2700} height={2900} fill="#121A38" />
    {Array.from({ length: 30 }, (_, i) => Array.from({ length: 34 }, (_, j) => <circle key={`${i}-${j}`} cx={-300 + i * 60} cy={200 + j * 60} r={2.2} fill="#2E3A6A" opacity={0.7} />))}
    {Array.from({ length: 7 }, (_, i) => Array.from({ length: 4 }, (_, j) => { const cx = -230 + i * 190, cy = 660 + j * 190, c = ICONS[(i * 3 + j * 5) % ICONS.length], g = (i + j * 2) % 4;
      return <g key={`ic${i}-${j}`} opacity={0.13 + 0.3 * light}><rect x={cx - 64} y={cy - 64} width={128} height={128} rx={32} fill={c} />
        {g === 0 ? <circle cx={cx} cy={cy} r={30} fill="none" stroke="#fff" strokeWidth={10} opacity={0.6} /> : g === 1 ? <path d={`M${cx - 34} ${cy - 24} h68 v40 h-40 l-18 16 v-16 h-10 Z`} fill="#fff" opacity={0.6} /> : g === 2 ? <path d={`M${cx - 10} ${cy + 26} a14 12 0 1 1 0 -1 V${cy - 34} l30 -8 v12 l-26 7`} fill="#fff" opacity={0.6} /> : <path d={`M${cx - 30} ${cy - 22} h60 v44 h-60 Z M${cx - 12} ${cy - 22} v-8 h24 v8`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} />}</g>; }))}
    <rect x={-800} y={FL} width={2700} height={800} fill="#0B1028" /><line x1={-800} y1={FL} x2={1900} y2={FL} stroke="#3A4A8A" strokeWidth={4} />
    {/* door: hidden in the dark until the light comes on */}
    <g opacity={light}>
      <circle cx={DOOR.x} cy={DOOR.top - 60} r={420} fill="#5A7AE8" opacity={0.12 * light} />
      <rect x={dl - 16} y={DOOR.top - 16} width={DOOR.w + 32} height={dh + 16} rx={10} fill="#232C54" stroke="#4A5AA0" strokeWidth={6} />
      <rect x={dl} y={DOOR.top} width={DOOR.w} height={dh} fill="#FFF4C8" />
      <g transform={`translate(${dl},0) scale(${1 - 0.22 * doorOpen},1) translate(${-dl},0)`}>
        <rect x={dl} y={DOOR.top} width={DOOR.w} height={dh} fill="#3A4680" stroke="#141A2A" strokeWidth={6} />
        <rect x={dl + 24} y={DOOR.top + 24} width={DOOR.w - 48} height={120} rx={8} fill="none" stroke="#2A3466" strokeWidth={5} />
        <rect x={dl + 24} y={DOOR.top + 170} width={DOOR.w - 48} height={150} rx={8} fill="none" stroke="#2A3466" strokeWidth={5} />
      </g>
      <g transform={`translate(${DOOR.x},${DOOR.top - 64})`}><rect x={-70} y={-30} width={140} height={56} rx={10} fill="#1E8A4E" stroke="#141A2A" strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={38} fill="#EFFFF4">exit</text></g>
    </g>
  </g>);
};
const LockSign: React.FC<{ f: number; n: number; light: number; shake: number; bump: number }> = ({ f, n, light, shake, bump }) => (
  <g transform={`translate(${DOOR.x + Math.sin(f * 2.3) * shake * 6},${DOOR.top + 190}) scale(${1 + 0.18 * bump})`} opacity={light}>
    <path d="M-34 -40 L-34 -66 Q-34 -104 0 -104 Q34 -104 34 -66 L34 -40" stroke="#C9CED8" strokeWidth={14} fill="none" />
    <rect x={-86} y={-44} width={172} height={124} rx={18} fill="#F5C451" stroke="#141A2A" strokeWidth={6} />
    <text x={0} y={22} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={58} fill="#141A2A">{n}/100</text>
    <text x={0} y={60} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={24} fill="#5A3A06">followers</text>
  </g>
);
// palm print / breath on the glass (screen space)
const Palm: React.FC<{ x: number; y: number; o: number; s?: number }> = ({ x, y, o, s = 1 }) => o <= 0.01 ? null : (
  <g opacity={o} transform={`translate(${x},${y}) scale(${s})`} style={{ filter: "blur(1.5px)" }}>
    <ellipse cx={0} cy={0} rx={30} ry={34} fill="#DCEBFF" opacity={0.28} />
    {[-24, -9, 7, 22].map((dx, i) => <ellipse key={i} cx={dx} cy={-44 - (i === 1 || i === 2 ? 8 : 0)} rx={8} ry={17} fill="#DCEBFF" opacity={0.24} />)}
    <ellipse cx={36} cy={-4} rx={8} ry={16} fill="#DCEBFF" opacity={0.22} transform="rotate(40 36 -4)" />
  </g>
);
const Ripple: React.FC<{ x: number; y: number; f: number; at: number; r?: number }> = ({ x, y, f, at, r = 90 }) => {
  const t = f - at; if (t < 0 || t > 18) return null;
  return <g>{[0, 1].map((i) => <circle key={i} cx={x} cy={y} r={r * (0.3 + (t + i * 5) / 18)} fill="none" stroke="#CFE6FF" strokeWidth={5 - i * 2} opacity={0.7 * (1 - t / 18)} />)}</g>;
};
const Glass: React.FC<{ f: number; flash: number }> = ({ f, flash }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs><linearGradient id="refl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.07} /><stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.04} /></linearGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#refl)" />
      <path d={`M${-200 + ((f * 2) % 1600)} 0 l140 0 l-520 ${H} l-140 0 Z`} fill="#FFFFFF" opacity={0.035} />
      <rect x={EDGE} y={EDGE} width={W - EDGE * 2} height={H - EDGE * 2} rx={56} fill="none" stroke="#9EC8FF" strokeWidth={5} opacity={0.28 + 0.6 * flash} style={{ filter: "drop-shadow(0 0 10px #7AB0FF)" }} />
    </svg>
  </AbsoluteFill>
);
const Arrow: React.FC<{ o: number; f: number }> = ({ o, f }) => o <= 0.01 ? null : (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o }}>
    <path d={`M700 860 Q900 840 ${948 + Math.sin(f / 4) * 6} ${990 + Math.sin(f / 4) * 6}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - Math.min(1, o))} />
    <path d={`M${948 + Math.sin(f / 4) * 6} ${990 + Math.sin(f / 4) * 6} l-44 -6 M${948 + Math.sin(f / 4) * 6} ${990 + Math.sin(f / 4) * 6} l-6 -44`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={Math.min(1, o * 2 - 1)} />
  </svg>
);
// ---------- v2 motion library: run cycle, plank fall, sit-up, squash & stretch
const O1 = 24;                                         // everything after attempt #1 is shifted by this
const CR = { k: 1.5, x: 440, y: 1220 };                // run-up camera
const GLX = CR.x + (EDGE + 6 - 540) / CR.k;            // world x of the left glass
const XR = 700;                                         // run-up spot
const SPL: Pose = { hip: [0, -203], t: 0.1, tilt: 0, fF: [20, 0], fB: [0, 0], hF: [-96, -226], hB: [-118, -214], elb: [-0.3, 1] };
const X_HIT = GLX + (solve(SPL).hc[0] + 40) * SP;      // face flat on the glass
const XL = 450;                                         // spot at the lock
const FE = { fF: [22, 0] as V, fB: [-22, 0] as V };
const armAt = (a: number, t: number, hipY: number, hipX = 0) => { const sh: V = [hipX + Math.sin(t) * 140 + 4, hipY - Math.cos(t) * 140], d: V = [Math.sin(a), Math.cos(a)], e = add(sh, [d[0] * 84, d[1] * 84]);
  return { h: add(e, [Math.cos(a) * 74, -Math.sin(a) * 74]) as V, d }; };
const runP = (ph: number): Pose => {
  const L = 62, leg = (j: number): V => { const q = (((ph + j * 0.5) % 1) + 1) % 1;
    if (q < 0.5) return [L - (q / 0.5) * 2 * L, 0];
    const r = (q - 0.5) / 0.5; return [-L + 2 * L * (0.5 - 0.5 * Math.cos(Math.PI * r)), -Math.sin(Math.PI * r) * 74]; };
  const c = Math.cos(2 * Math.PI * ph), bob = 8 * Math.cos(4 * Math.PI * ph), hip: V = [10, -190 + bob], t = 0.34;
  const sh: V = [hip[0] + Math.sin(t) * 140 + 4, hip[1] - Math.cos(t) * 140];
  // sprint arm: elbow bent ~90°, whole arm swings from the shoulder
  const arm = (a: number) => { const d: V = [Math.sin(a), Math.cos(a)], e = add(sh, [d[0] * 84, d[1] * 84]); return { h: add(e, [Math.cos(a) * 74, -Math.sin(a) * 74]) as V, d }; };
  const F = arm(-1.0 * c), B = arm(1.0 * c);
  return { hip, t, tilt: -0.12, fF: leg(0), fB: leg(1), hF: F.h, hB: B.h, elb: F.d, elbB: B.d };
};
const fallP = (th: number, f: number, flop: number): Pose => {
  const sn = Math.sin(th), cs = Math.cos(th), hip: V = [10 - 196 * sn, -196 * cs - 14 * sn], t = -th;
  const sh: V = [hip[0] + Math.sin(t) * 140 + 4, hip[1] - Math.cos(t) * 140];
  return { hip, t, tilt: 0, fF: [20, 0], fB: [0, 0], kn: [0.3, -1], elb: [0.4, -1],
    // rigid plank: arms straight along the body (slightly apart so both read), then they flop onto the floor
    hF: lv(add(sh, [-Math.sin(t - 0.22) * 158, Math.cos(t - 0.22) * 158]), add(sh, [160, 4]), flop),
    hB: lv(add(sh, [-Math.sin(t + 0.12) * 158, Math.cos(t + 0.12) * 158]), add(sh, [154, 10]), flop), elbB: [0.4, -1] };
};
const SITP: Pose = { hip: [-150, -40], t: -0.25, tilt: 0.1, fF: [20, 0], fB: [0, 0], hF: [-215, -8], hB: [-230, -8], kn: [0.3, -1], elb: [0.4, -1] };
type St = { x: number; y: number; face: number; p: Pose; ex: Expr; sq: number; spl: number };
const phSt = (f: number): St => {
  const KN = [6, 18, 30, 62, 72, 82];
  const knockK = (t: number) => KN.reduce((a, k) => a + (t >= k - 4 && t < k + 4 ? Math.sin(Math.PI * (t - k + 4) / 8) : 0), 0);
  const breathe = Math.sin(f / 9) * 2.5;
  let x = 540, y = FL, face = 1, p: Pose = STAND(), ex: Expr = {}, sq = 0, spl = 0;
  if (f < 120) {
    const kk = knockK(f);
    p = STAND({ hF: [74 + 14 * kk, -436 - 10 * kk], hB: [-44, -428], elb: [0.2, 1], t: 0.02 });
    ex = f < 40 ? { open: 0.6, brow: -0.9, sweat: 0.5, look: Math.sin(f / 5) > 0.6 ? -0.8 : 0 } : f < 92 ? { open: 0.35 + 0.3 * Math.abs(Math.sin(f / 3)), brow: -0.9, sweat: 0.5 } : { open: 0.2, brow: -0.6 };
  } else if (f < 236) { // steps back, talks, shrugs
    const k = sm(120, 132, f), shrug = sm(176, 186, f) * (1 - sm(206, 216, f));
    const talk = STAND({ hip: [0, -203 + breathe], hF: [30 + 14 * Math.sin(f / 5), -196], hB: [-2, -186], elb: [-0.6, 1] });
    p = mixQ(mixQ(STAND({ hF: [74, -436], hB: [-44, -428], elb: [0.2, 1] }), talk, k), STAND({ hip: [0, -203 + breathe], t: 0.0, hF: [78, -196], hB: [-56, -198], elb: [-0.2, 1] }), shrug);
    if (k > 0 && k < 1) { const o = 90 * Math.sin(Math.PI * k); p = { ...p, hF: add(p.hF!, [o, 0]), hB: add(p.hB!, [-o, 0]), elb: [0.6, 1], elbB: [-0.6, 1] }; } // arms swing down OUTSIDE the body
    ex = { open: 0.2 + 0.35 * Math.abs(Math.sin(f / 3.2)) * (f > 144 && f < 222 ? 1 : 0), brow: -0.5 - 0.3 * shrug, look: 0 };
  } else if (f < 262) { // walks right for a run-up
    const w = walkAt(f, 236, 262, 540, XR, 3, 1); x = w.x; p = w.p; ex = { smile: 0.5, brow: 0.2, look: -1 };
  } else if (f < 280) { // turns, scuffs the floor like a bull
    x = XR; face = -1; const c = sm(262, 268, f), sc = f > 268 ? Math.max(0, Math.sin((f - 268) / 6 * Math.PI)) : 0;
    p = STAND({ hip: [0, -203 + 28 * c], t: 0.03 + 0.32 * c, fF: [22, 0], fB: [-22 - 40 * sc, -6 * sc], hF: armAt(-0.75, 0.03 + 0.32 * c, -203 + 28 * c).h, hB: armAt(0.9, 0.03 + 0.32 * c, -203 + 28 * c).h, elb: armAt(-0.75, 0, 0).d, elbB: armAt(0.9, 0, 0).d });
    ex = { grin: f > 270, smile: 0.4, brow: 0.6 }; sq = 0.06 * c;
  } else if (f < 308) { // sprint
    const u = (f - 280) / 28, D = XR - X_HIT, d = D * (0.35 * u * u + 0.65 * u);
    x = XR - d; face = -1; p = runP(d / (4 * 62) + 0.25); ex = { grin: true, brow: 0.7 };
  } else if (f < 312) { // hit-stop, face on the glass
    x = X_HIT; face = -1; p = SPL; ex = { closed: true, open: 0.6 }; spl = 1;
  } else if (f < 340) { // plank fall backwards, bounce
    x = X_HIT; face = -1; const u = Math.min(1, (f - 312) / 18), th = (Math.PI / 2) * u * u;
    p = fallP(th, f, sm(332, 340, f));
    if (f < 318) { const k = io((f - 312) / 6); p = { ...p, hF: lv(SPL.hF!, p.hF!, k), hB: lv(SPL.hB!, p.hB!, k) }; }
    if (f >= 330) p = { ...p, hip: [p.hip[0], p.hip[1] - 12 * Math.max(0, Math.sin(Math.PI * (f - 330) / 8))] };
    ex = { closed: true, frown: 0.6 }; spl = f < 318 ? 1 - (f - 312) / 6 : 0;
  } else if (f < 380) { x = X_HIT; face = -1; p = fallP(Math.PI / 2, f, 1); ex = { closed: f < 360, frown: 0.6, tired: 0.6 };
  } else if (f < 420) { // sits up, rubs his head
    x = X_HIT; face = -1; const k = io(sm(380, 398, f));
    p = mixQ(fallP(Math.PI / 2, f, 1), SITP, k);
    if (f >= 396) { const hc = solve(p).hc; p = { ...p, hB: add(hc, [-6 + 10 * Math.sin(f / 1.8), -52]), elb: [-1, -0.3] }; }
    ex = { frown: 0.7, brow: -0.6, tired: 0.5, closed: f < 390 };
  } else if (f < 470) { // gets up, dazed
    x = X_HIT; face = -1; const k = io(sm(420, 442, f)), stand = STAND({ fF: [20, 0], fB: [-30, 0], hip: [0, -203 + breathe] });
    p = mixQ(SITP, stand, k); p = { ...p, t: p.t + 0.5 * Math.sin(Math.PI * k), fB: [lerp(0, -30, k), -20 * Math.sin(Math.PI * k)], hF: lv([-215, -8], [16, -186], k), hB: lv([-230, -8], [-2, -186], k) };
    p = { ...p, t: p.t + 0.04 * Math.sin(f / 5) };
    ex = { frown: 0.5, brow: -0.6, tired: 0.4 };
    const g = f - O1;
    if (g >= 424) { face = 1; const hop = g >= 430 && g < 440 ? Math.sin(Math.PI * (g - 430) / 10) : 0; y = FL - 26 * hop;
      p = STAND({ fF: [30, 0], fB: [-20, 0], hF: lv([16, -186], [96, -176], sm(428, 434, g)), hB: lv([-2, -186], [-78, -180], sm(428, 434, g)), hip: [0, -203 + breathe], elb: [0.6, 1] });
      ex = { open: g < 440 ? 0.85 : 0.4, brow: -0.8, look: 1 }; sq = -0.1 * hop; }
  } else {
    const g = f - O1;
    if (g < 496) { const w = walkAt(g, 446, 496, X_HIT, XL, 4, 1); x = w.x; p = w.p; ex = { smile: 0.4, brow: -0.2, look: 1 };
    } else if (g < 572) { // grabs the lock and pulls 3x with the whole body
      x = XL; const reach = sm(496, 506, g), pull = g >= 510 && g < 550 ? Math.sin(Math.PI * 3 * (g - 510) / 40) ** 2 : 0, rel = sm(552, 566, g);
      const BR: Pose = { hip: [0, -185], t: 0.05, ...FE, hF: [116, -235], hB: [108, -228], elb: [-0.2, 1] };
      const LN: Pose = { hip: [-16, -180], t: -0.1, tilt: 0.12, ...FE, hF: [116, -235], hB: [108, -228], elb: [-0.2, 1] };
      p = mixQ(mixQ(mixQ(STAND({ ...FE, hF: [16, -186], hB: [-2, -186] }), BR, reach), LN, pull), STAND({ ...FE, hip: [0, -203 + breathe], hF: [16, -186], hB: [-2, -186] }), rel);
      ex = pull > 0.5 ? { closed: true, frown: 0.8, sweat: 0.8 } : { frown: 0.5, brow: -0.4, open: 0.3, look: 1, sweat: g > 520 ? 0.6 : 0 };
    } else { // turns to you, points + jabs, celebrates
      x = XL; const point = sm(600, 612, g), jab = g >= 612 && g < 648 ? Math.max(0, Math.sin((g - 612) / 2.6)) : 0, toe = g >= 612 && g < 648 ? Math.abs(Math.sin(g / 4)) : 0;
      if (g < 650) { p = mixQ(STAND({ ...FE, hip: [0, -203 + breathe], hF: [16, -186], hB: [-2, -186] }), STAND({ ...FE, hip: [0, -203 - 7 * toe], hF: [168 + 16 * jab, -330 - 6 * jab], hB: [-2, -186], elb: [-0.2, 1], t: 0.04 }), point);
        ex = g < 600 ? { open: 0.5, brow: -0.8, look: 0 } : { smile: 0.6, brow: -0.3, look: 0.3, open: g > 612 && g < 640 ? 0.3 + 0.3 * Math.abs(Math.sin(g / 3)) : 0 };
      } else {
        const crouch = sm(650, 656, g) * (1 - sm(656, 659, g)), j1 = g >= 656 && g < 674 ? Math.sin(Math.PI * (g - 656) / 18) : 0, j2 = g >= 682 && g < 694 ? Math.sin(Math.PI * (g - 682) / 12) : 0;
        const land = (g >= 674 && g < 682 ? Math.sin(Math.PI * (g - 674) / 8) : 0) + (g >= 694 && g < 700 ? 0.6 * Math.sin(Math.PI * (g - 694) / 6) : 0);
        const air = Math.max(j1, j2);
        y = FL - 120 * j1 - 50 * j2;
        const up = STAND({ hip: [0, -203 + 30 * land + 26 * crouch], t: 0.03 + 0.2 * (crouch + land), fF: [22 + 18 * air, -60 * air], fB: [-22 - 10 * air, -48 * air], hF: [146, -462], hB: [-150, -450], elb: [1, 0.1] });
        const rest = STAND({ ...FE, hip: [0, -203 + breathe], hF: [16, -186], hB: [-2, -186] });
        p = mixQ(up, rest, sm(716, 736, g));
        sq = 0.16 * land - 0.1 * (g >= 656 && g < 662 ? 1 - (g - 656) / 6 : 0);
        ex = g < 794 ? { grin: true, look: 0 } : g < 824 ? { open: 0.45, brow: -0.7, look: 0, up: 1 } : { grin: true, brow: 0.15, look: 0 };
      }
    }
  }
  return { x, y, face, p, ex, sq, spl };
};
// ---------- the plan (inserted before attempt #1 so the viewer knows what's coming)
// story-time holds: [story frame, raw length]. The plan scene is a hold with its own animation (planSt).
const P0 = 226, PD = 250;
const HOLDS: [number, number][] = [[200, 30], [P0, PD], [590, 12], [616, 22], [640, 24], [725, 16], [760, 40]];
const remapP = (r: number) => { let t = r; for (const [s0, d] of HOLDS) { if (t < s0) return t; if (t < s0 + d) return s0; t -= d; } return t; };
const rawOf = (story: number) => story + HOLDS.reduce((a, [s0, d]) => a + (s0 < story ? d : 0), 0);
const PR0 = rawOf(P0);                                    // raw frame where the plan starts
const holdAt = (r: number) => { let t = r; for (const [s0, d] of HOLDS) { if (t < s0) return false; if (t < s0 + d) return s0 !== P0; t -= d; } return false; };
const GLX0 = CW0.x + (EDGE + 6 - 540) / CW0.k;
const planSt = (r: number): St => {
  const pr = r - PR0, x = 540, breathe = Math.sin(r / 9) * 2.5;
  const face = pr >= 244 ? 1 : pr >= 3 ? -1 : 1;
  const HG = STAND({ hip: [0, -203 + breathe], hF: [16, -186], hB: [-2, -186] });
  let p: Pose = HG, ex: Expr = {}, y = FL, sq = 0;
  if (pr < 112) { // points at the glass edge
    const k = sm(6, 14, pr) * (1 - sm(104, 112, pr));
    p = mixQ(HG, STAND({ hip: [0, -203 + breathe], hF: [176, -318], hB: [-2, -186], elb: [-0.2, 1], t: 0.04 }), k);
    ex = { open: pr > 10 && pr < 100 ? 0.25 + 0.3 * Math.abs(Math.sin(r / 3)) : 0, brow: -0.2, look: 0.6 };
  } else if (pr < 196) { // "if i hit it fast enough…" — bounces on his toes like a boxer, fists ready
    const b = Math.abs(Math.sin(r / 4)), r0 = sm(112, 120, pr) * (1 - sm(192, 196, pr));
    p = mixQ(HG, STAND({ hip: [0, -203 - 8 * b], t: 0.12, hF: armAt(-0.7, 0.12, -203).h, hB: armAt(0.8, 0.12, -203).h, elb: armAt(-0.7, 0, 0).d, elbB: armAt(0.8, 0, 0).d }), r0);
    ex = { smile: 0.3, brow: 0.5, open: pr > 118 && pr < 180 ? 0.2 + 0.25 * Math.abs(Math.sin(r / 3)) : 0, look: 0.6 };
  } else { // "…i'm OUT." — little hop, grin
    const hop = pr >= 204 && pr < 216 ? Math.sin(Math.PI * (pr - 204) / 12) : 0;
    y = FL - 40 * hop; sq = -0.08 * hop + (pr >= 216 && pr < 222 ? 0.1 * Math.sin(Math.PI * (pr - 216) / 6) : 0);
    p = STAND({ hip: [0, -203 + breathe], hF: [16 + 40 * hop, -186 - 30 * hop], hB: [-2 - 40 * hop, -186 - 30 * hop], fF: [38, -20 * hop], fB: [-30, -20 * hop] });
    ex = { grin: true, brow: 0.3 };
  }
  return { x, y, face, p, ex, sq, spl: 0 };
};
// during plain holds the figure keeps breathing / talking on raw time
const TALK_HOLDS = [200, 616, 640];
const stAt = (r: number): St => {
  if (r >= PR0 && r < PR0 + PD) return planSt(r);
  const f = remapP(r), st = phSt(f);
  if (!holdAt(r)) return st;
  const br = Math.sin(r / 9) * 2.5, talk = TALK_HOLDS.includes(f);
  return { ...st, p: { ...st.p, hip: [st.p.hip[0], st.p.hip[1] + br] }, ex: talk ? { ...st.ex, grin: false, open: 0.2 + 0.3 * Math.abs(Math.sin(r / 3)) } : st.ex };
};
export const PhoneEp1: React.FC<{ still?: number }> = ({ still }) => {
  useFonts();
  const fr = useCurrentFrame(), raw = still ?? fr, f = remapP(raw), g = f - O1, inPlan = raw >= PR0 && raw < PR0 + PD;
  const KNOCKS = [6, 18, 30, 62, 72, 82];
  const knockK = (t: number) => KNOCKS.reduce((a, k) => a + (t >= k - 4 && t < k + 4 ? Math.sin(Math.PI * (t - k + 4) / 8) : 0), 0);
  const S0t = stAt(raw), S1t = stAt(raw - 1);
  const { x, y, face, p, ex, sq, spl } = S0t;
  const wind = face === S1t.face ? ((x - S1t.x) * face) / 14 + Math.max(0, (S1t.y - y)) / 30 : 0;
  // ---------- camera
  const headW = toW(540, FL, SP, 1, [15, -409]);
  const cam = camLerp(f, [[0, { k: 2.9, x: headW[0] + 10, y: headW[1] + 40 }], [118, { k: 2.9, x: headW[0] + 10, y: headW[1] + 40 }], [150, CW0],
    [232, CW0], [256, CR], [444, CR], [494, { k: 1.5, x: 470, y: 1220 }], [564, { k: 1.65, x: 520, y: 1235 }], [624, { k: 1.5, x: 520, y: 1220 }], [794, { k: 1.5, x: 520, y: 1220 }], [830, { k: 1.42, x: 520, y: 1165 }]]);
  const light = sm(448, 462, f) * (0.85 + 0.15 * (g < 446 ? (Math.sin(f * 3) > 0 ? 1 : 0.3) : 1));
  const count = g >= 652 ? 9 : 8, bump = g >= 652 ? Math.exp(-(g - 652) / 6) : 0, doorOpen = g >= 652 ? 0.25 * sm(652, 680, g) : 0;
  const HIT = 308, bonk = f >= HIT && f < HIT + 16 ? 1 - (f - HIT) / 16 : 0;
  const shake = (f >= HIT && f < HIT + 16 ? 18 * (1 - (f - HIT) / 16) : 0) + (f >= 330 && f < 338 ? 8 * (1 - (f - 330) / 8) : 0) + KNOCKS.reduce((a, k) => a + (f >= k && f < k + 5 ? 5 * (1 - (f - k) / 5) : 0), 0);
  const sx = shake * (random(`sx${f}`) - 0.5) * 2, sy = shake * (random(`sy${f}`) - 0.5) * 2;
  const hcL = solve(p).hc, hW = toW(x, y, SP, face, hcL);
  const hS = toS(cam, hW), hand = toS(cam, toW(x, y, SP, face, p.hF ?? [0, 0])), handB = toS(cam, toW(x, y, SP, face, p.hB ?? [0, 0]));
  const hitS = toS(cam, [GLX, FL - 407]);
  // squash & stretch around the feet; splat squash around the glass contact
  const xf = spl > 0 ? `translate(${GLX},${FL - 407}) scale(${1 - 0.16 * spl},${1 + 0.05 * spl}) translate(${-GLX},${-(FL - 407)})` : `translate(${x},${y}) scale(${1 + 0.5 * sq},${1 - sq}) translate(${-x},${-y})`;
  const runSp = f >= 280 && f < 308 ? sm(280, 290, f) : 0;
  const puff = (at: number, px: number, py: number, n = 5) => f >= at && f < at + 22 ? [...Array(n)].map((_, i) => { const t = (f - at) / 22, a = Math.PI * (0.1 + 0.8 * i / (n - 1));
    return <circle key={`${at}-${i}`} cx={px - Math.cos(a) * 90 * t} cy={py - Math.sin(a) * 34 * t - 6} r={12 + 22 * t} fill="#AFC0F0" opacity={0.35 * (1 - t)} />; }) : null;
  return (<AbsoluteFill style={{ background: "#121A38", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540,960) scale(${cam.k}) translate(${-cam.x},${-cam.y})`}>
          <RoomBg f={f} light={light} doorOpen={doorOpen} />
          {doorOpen > 0 && <g opacity={sm(652, 680, g)}><ellipse cx={DOOR.x + DOOR.w / 2 - 20} cy={FL} rx={220} ry={30} fill="#FFF4C8" opacity={0.25} style={{ filter: "blur(10px)" }} /><rect x={DOOR.x + DOOR.w / 2 - DOOR.w * 0.22 * (doorOpen / 0.25) - 4} y={DOOR.top} width={8} height={FL - DOOR.top} fill="#FFFBE8" style={{ filter: "drop-shadow(0 0 14px #FFE9A0)" }} /></g>}
          <LockSign f={f} n={count} light={light} shake={g >= 510 && g < 550 ? 1 : 0} bump={bump} />
          {runSp > 0 && [0, 1, 2, 3].map((i) => <line key={i} x1={x + 70 + i * 14} y1={FL - 110 - i * 70} x2={x + 200 + i * 40 + 60 * random(`ln${i}${f}`)} y2={FL - 110 - i * 70} stroke="#CFE0FF" strokeWidth={6} strokeLinecap="round" opacity={0.35 * runSp} />)}
          {puff(280, XR, FL)}{puff(330, X_HIT + 260, FL, 7)}{puff(674 + O1, XL, FL)}
          <g transform={xf}><Rig x={x} y={y} s={SP} face={face} f={raw} p={p} ex={ex} helmet={false} hair={HAIR_P} shadow={y < FL - 5 ? 0.3 : 1} wind={wind} /></g>
          {f >= 334 && f < 432 && [0, 1, 2].map((i) => { const a = f / 6 + i * 2.09, o = Math.min(1, (f - 334) / 6) * (1 - sm(420, 432, f));
            return <path key={i} transform={`translate(${hW[0] + Math.cos(a) * 70},${hW[1] - (f < 384 ? 80 : 60) + Math.sin(a) * 22}) scale(${0.8 + 0.2 * Math.sin(a)})`} d="M0 -16 L5 -5 L16 -4 L7 3 L10 15 L0 8 L-10 15 L-7 3 L-16 -4 L-5 -5 Z" fill={GOLD} stroke="#5A3A06" strokeWidth={2.5} opacity={o} />; })}
        </g>
      </svg>
    </AbsoluteFill>
    {/* things ON the glass */}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {f < 126 && <Palm x={hand[0]} y={hand[1]} o={(1 - sm(118, 126, f)) * Math.min(1, 0.6 + knockK(f))} s={1.2} />}
      {f < 126 && <Palm x={handB[0]} y={handB[1]} o={(1 - sm(118, 126, f)) * 0.8} s={-1.1} />}
      {f < 126 && <ellipse cx={hS[0] + 40} cy={hS[1] + 120} rx={90 + 20 * Math.sin(f / 6)} ry={60} fill="#DCEBFF" opacity={0.1 * (1 - sm(110, 126, f))} style={{ filter: "blur(14px)" }} />}
      {KNOCKS.map((k) => <Ripple key={k} x={hand[0]} y={hand[1]} f={f} at={k} />)}
      <Ripple x={EDGE + 10} y={hitS[1]} f={f} at={HIT} r={220} />
      {f >= HIT && f < 456 && <g opacity={1 - sm(436, 456, f)}>{[-70, -38, -8, 22, 52, 80].map((a, i) => { const r = 70 + 50 * random(`cr${i}`), d = a * DEG;
        return <path key={i} d={`M${EDGE + 4} ${hitS[1]} l${Math.cos(d) * r * 0.6} ${Math.sin(d) * r * 0.6} l${Math.cos(d + 0.3) * r * 0.5} ${Math.sin(d + 0.3) * r * 0.5}`} stroke="#E6F2FF" strokeWidth={3.5} fill="none" opacity={0.75} />; })}
        <circle cx={EDGE + 4} cy={hitS[1]} r={14} fill="none" stroke="#E6F2FF" strokeWidth={3} opacity={0.7} /></g>}
      {f >= HIT && f < HIT + 6 && <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" opacity={0.18 * (1 - (f - HIT) / 6)} />}
    </svg>
    <Glass f={raw} flash={bonk} />
    {/* the plan: glowing glass edge + dashed run path */}
    {inPlan && (() => { const pr = raw - PR0, glow = sm(8, 16, pr) * (1 - sm(224, 238, pr)), path = sm(116, 134, pr) * (1 - sm(224, 238, pr));
      const gx = toS(CW0 as Cam, [GLX0, 0])[0], a0 = toS(CW0 as Cam, [500, FL - 30]), a1: V = [gx + 40, toS(CW0 as Cam, [0, FL - 380])[1]];
      return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <rect x={EDGE} y={EDGE + 300} width={22} height={H - 2 * EDGE - 600} rx={11} fill="#BFE0FF" opacity={glow * (0.35 + 0.25 * Math.sin(raw / 3))} style={{ filter: "blur(6px)" }} />
        {path > 0 && <g opacity={path}><path d={`M${a0[0]} ${a0[1]} Q${(a0[0] + a1[0]) / 2} ${a0[1] - 40} ${a1[0]} ${a1[1]}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="22 18" strokeDashoffset={-raw * 3} strokeLinecap="round" />
          <text x={a1[0] + 10} y={a1[1] + 20} fontSize={90} textAnchor="middle" style={{ transform: `scale(${0.8 + 0.2 * Math.sin(raw / 4)})`, transformOrigin: `${a1[0]}px ${a1[1]}px` }}>💥</text></g>}
      </svg>; })()}
    {KNOCKS.slice(0, 3).map((k, i) => f >= k && f < k + 16 ? <div key={k} style={{ position: "absolute", left: 640 + i * 40, top: 1180 + i * 50, fontFamily: DISPLAY, fontWeight: 700, fontSize: 64, color: "#FFFFFF", opacity: 1 - (f - k) / 16, transform: `rotate(${-8 + i * 6}deg)`, textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>knock</div> : null)}
    {f >= HIT && f < 336 && <div style={{ position: "absolute", left: 150, top: hitS[1] - 60, fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, color: GOLD, opacity: 1 - sm(328, 336, f), transform: `rotate(-10deg) scale(${0.6 + 0.4 * pop(f, HIT, 6)})`, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>BONK</div>}
    <TopShade />
    <Txt f={f} top={230} lines={[{ t: "help.", at: -20, gold: true, size: 130, out: 112 }, { t: "i'm stuck inside your phone.", at: -20, size: 64, out: 112 }]} />
    <Bubble text={"i've been in here since\nyou opened this app."} x={hS[0] + 30} y={hS[1] - 120} o={fadeIn(f, 144, 8) * fadeOut(raw, 244, 8)} size={46} />
    <Txt f={raw} top={230} lines={[{ t: "escape attempt #1:", at: PR0 + 4, size: 70, out: rawOf(440) }, { t: "just run through it.", at: PR0 + 4, gold: true, size: 76, out: rawOf(440) }, { t: "❌ failed", at: rawOf(336), size: 70, out: rawOf(440) }]} />
    <Bubble text={"this glass is all that's\nbetween me and you."} x={hS[0] + 20} y={hS[1] - 110} o={fadeIn(raw, PR0 + 8, 6) * fadeOut(raw, PR0 + 106, 6)} size={46} />
    <Bubble text={"if i hit it fast enough…"} x={hS[0] + 20} y={hS[1] - 110} o={fadeIn(raw, PR0 + 116, 6) * fadeOut(raw, PR0 + 194, 6)} size={50} />
    <Bubble text={"…i'm OUT."} x={hS[0] + 20} y={hS[1] - 120} o={fadeIn(raw, PR0 + 200, 6) * fadeOut(raw, PR0 + 244, 6)} size={60} />
    <Txt f={f} top={230} lines={[{ t: "then he saw it.", at: 452, size: 80, out: 524 }]} />
    <Txt f={f} top={230} lines={[{ t: "the door only opens", at: 530, size: 74, out: 618 }, { t: "at 100 followers.", at: 530, gold: true, size: 84, out: 618 }]} />
    <Bubble text={"wait…"} x={hS[0] + 20} y={hS[1] - 110} o={fadeIn(g, 580, 6) * fadeOut(g, 604, 6)} size={56} />
    <Bubble text={"YOU can open it."} x={hS[0] + 20} y={hS[1] - 110} o={fadeIn(g, 606, 6) * fadeOut(g, 648, 6)} size={56} />
    <Txt f={f} top={230} lines={[{ t: "tap follow.", at: 636, gold: true, size: 100, out: 724 }]} />
    <Arrow o={sm(616, 636, g) * (1 - sm(694, 702, g))} f={f} />
    <Bubble text={"it worked!!"} x={hS[0] + 20} y={hS[1] - 130} o={fadeIn(g, 676, 6) * fadeOut(g, 712, 6)} size={60} />
    <Txt f={f} top={230} lines={[{ t: "every follower opens", at: 728, size: 70, out: 784 }, { t: "the door a little more.", at: 728, size: 70, out: 784 }]} />
    <Notif f={f} at={794} />
    <Txt f={f} top={470} lines={[{ t: "follow if you want", at: 830, size: 66 }, { t: "to see attempt #2.", at: 830, gold: true, size: 78 }, { t: "how should he escape? 👇", at: 860, size: 58 }]} />
    <Grain f={raw} /><Vignette />
  </AbsoluteFill>);
};

const Notif: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  if (f < at) return null;
  const k = Math.min(1, spring({ frame: f - at, fps: 30, config: { damping: 14, stiffness: 120 } }));
  const ding = f - at < 10 ? 1 + 0.04 * Math.sin((f - at) * 1.6) * (1 - (f - at) / 10) : 1;
  return <div style={{ position: "absolute", left: 40, right: 40, top: -260 + 400 * k, transform: `scale(${ding})`, borderRadius: 44, padding: "26px 30px", background: "rgba(245,247,255,0.94)", boxShadow: "0 18px 50px rgba(0,0,0,0.55)", display: "flex", gap: 24, alignItems: "center" }}>
    <svg width={104} height={104} viewBox="0 0 104 104" style={{ flexShrink: 0 }}>
      <rect width={104} height={104} rx={26} fill="#121A38" />
      <circle cx={52} cy={44} r={22} fill="#F4EEDF" /><path d="M30 40 Q52 12 74 40 Q52 30 30 40Z" fill={HAIR_P} />
      <path d="M36 70 Q52 78 68 70 L64 92 L56 80 Z" fill={SCARF} />
    </svg>
    <div style={{ flex: 1, fontFamily: DISPLAY, color: "#141A30" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 600, opacity: 0.55 }}><span>stickstories</span><span>now</span></div>
      <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.15 }}>escape attempt #2 🔓</div>
      <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.2, opacity: 0.82 }}>tomorrow he climbs out through your notifications.</div>
    </div>
  </div>;
};
const mixQ = (a: Pose, c: Pose, t: number): Pose => ({ hip: lv(a.hip, c.hip, t), t: lerp(a.t, c.t, t), tilt: lerp(a.tilt ?? 0, c.tilt ?? 0, t), fF: lv(a.fF, c.fF, t), fB: lv(a.fB, c.fB, t), hF: lv(a.hF ?? [24, -40], c.hF ?? [24, -40], t), hB: lv(a.hB ?? [0, -40], c.hB ?? [0, -40], t), elb: t < 0.5 ? a.elb : c.elb, elbB: t < 0.5 ? a.elbB : c.elbB, kn: t < 0.5 ? a.kn : c.kn });
export const PhoneEp1Cover: React.FC = () => <PhoneEp1 still={40} />;

export { Rig, runP, fallP, SITP, STAND, mixQ, walkAt, solve, armAt, toW, Bubble, Txt, useFonts, Grain, Vignette, sm, lerp, lv, add, io, pop, fadeIn, fadeOut, DISPLAY, HAND, GOLD, CREAM };
export { RoomBg, LockSign, Glass, Ripple, Palm, TopShade, CW0, FL, SP, EDGE, DOOR, HAIR_P, toS, camLerp, SPL, DEG, armAt as armAt2 };
export type { Pose, Expr, V, Cam };
