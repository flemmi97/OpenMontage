import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Rig, runP, fallP, SITP, STAND, mixQ, walkAt, solve, toW, Bubble, useFonts, Grain, Vignette, sm, lerp, lv, add, io, pop, fadeIn, fadeOut, DISPLAY, GOLD } from "./Phone";
import type { Pose, Expr, V } from "./Phone";

// "motivated vs disciplined vs obsessed" — three lanes, same situations, side by side
const W = 1080, S = 0.62, LH = 462, FLY = 392, LT = [252, 728, 1204];
const COL = ["#FF9F43", "#4DABF7", "#FF5A5F"], NAME = ["motivated", "disciplined", "obsessed"];
const HAIR = "#2E2838";
const S1 = 0, S2 = 210, S3 = 420, S4 = 630, OUT = 900;
export const MDO_T = 1110;
const PER = [20, 20, 15];                                   // run cycle length (frames) per lane
const VEL = (per: number) => (248 * S) / per;              // ground px per frame that matches the feet exactly
const BED = { x0: 178, x1: 500, top: FLY - 26 };
const LIE_X = 439, LIE_Y = BED.top - 19;
const REACH: V = [-460, 60];                  // rig origin while lying (head ends up near the pillow)
const scene = (f: number) => (f < S2 ? 0 : f < S3 ? 1 : f < S4 ? 2 : 3);
const TAGS = ["5:00 am ⏰", "it's raining 🌧", "day 30", "1 year later"];

type St = { x: number; y: number; face: number; p: Pose; ex: Expr; sq?: number };
const lying = (f: number, o: Partial<Pose> = {}): Pose => ({ ...fallP(Math.PI / 2, f, 1), ...o });
const breathe = (f: number) => Math.sin(f / 9) * 2.5;
// ground scroll (px) as the integral of a speed curve
const integ = (f: number, v: (t: number) => number, a: number) => { let s = 0; for (let t = a; t < f; t++) s += v(t); return s; };

// ---------------- lane 1: motivated
const reachClock = (f: number, base: Pose, a: number, hit: number, back: number) => {
  const k = sm(a, hit, f) * (1 - sm(hit + 4, back, f));
  return { ...base, hF: lv(base.hF!, REACH, k), elb: k > 0.05 ? ([0, 1] as V) : base.elb };
};
const st1 = (f: number): St => {
  const sc = scene(f);
  if (sc === 0 || sc === 3) {
    const a = sc === 0 ? 0 : S4, hit = sc === 0 ? 44 : S4 + 132;
    let p = lying(f); p = reachClock(f, p, hit - 14, hit, hit + 16);
    const sleepy = f > hit + 30;
    return { x: LIE_X, y: LIE_Y, face: 1, p, ex: sc === 3 && f < hit - 20 && f > a + 14 ? { open: 0.25 + 0.3 * Math.abs(Math.sin(f / 3)) * (f > a + 20 && f < a + 100 ? 1 : 0), smile: 0.5, brow: 0.4 } : sleepy || f < hit - 18 ? { closed: true, smile: 0.2 } : { closed: true, frown: 0.6 } };
  }
  if (sc === 1) { // at the window, sees the rain, goes back to bed
    if (f < S2 + 128) return { x: 590, y: FLY, face: 1, p: STAND({ hip: [0, -203 + breathe(f)], hF: [16, -186], hB: [-2, -186] }), ex: f < S2 + 26 ? { look: 1, brow: 0.2 } : { look: 1, frown: 0.7, brow: -0.6, open: f > S2 + 30 && f < S2 + 110 ? 0.2 + 0.25 * Math.abs(Math.sin(f / 3)) : 0 } };
    if (f < S2 + 136) return { x: 590, y: FLY, face: -1, p: STAND({ hip: [0, -203], hF: [16, -186], hB: [-2, -186] }), ex: { frown: 0.6, closed: true } };
    const w = walkAt(f, S2 + 136, S2 + 196, 590 / S, 540 / S, 3, -1);
    if (f < S2 + 196) return { x: w.x * S, y: FLY, face: -1, p: { ...w.p, t: w.p.t + 0.14 }, ex: { frown: 0.6, tired: 0.6 } };
    return { x: 540, y: FLY, face: -1, p: STAND({ hip: [0, -205], t: 0.2, hF: [16, -186], hB: [-2, -186] }), ex: { frown: 0.6, tired: 0.6 } };
  }
  // day 30: in bed, scrolling motivation videos on his phone
  const scroll = Math.max(0, Math.sin(f / 5)) ** 3;
  return { x: LIE_X, y: LIE_Y, face: 1, p: lying(f, { hF: [-372, -150 - 8 * scroll], hB: [-410, -150], elb: [0.6, 0.6], elbB: [0.2, 1] }), ex: { smile: 0.15, up: 0, tired: 0.6, look: 0 } };
};

// ---------------- lane 2: disciplined
const v2 = (t: number) => { const s = scene(t); if (s === 0) return 0; if (s < 3) return VEL(PER[1]); return VEL(PER[1]) * (1 - sm(S4 + 96, S4 + 140, t)); };
const FIN2 = 470 + 40 + VEL(PER[1]) * 92;                 // finish line ground position (screen x at S4)
const st2 = (f: number): St => {
  const sc = scene(f);
  if (sc === 0) {
    if (f < 34) { let p = lying(f); p = reachClock(f, p, 12, 24, 34); return { x: LIE_X, y: LIE_Y, face: 1, p, ex: f < 12 ? { closed: f < 8 } : { brow: 0.1, smile: 0.1 } }; }
    if (f < 66) { const k = io(sm(34, 54, f)); return { x: LIE_X, y: LIE_Y, face: 1, p: mixQ(lying(f), SITP, k), ex: { brow: 0.1, smile: 0.1 } }; }
    if (f < 96) { const k = io(sm(66, 90, f)); let p = mixQ(SITP, STAND({ fF: [20, 0], fB: [-30, 0], hip: [0, -203] }), k);
      p = { ...p, t: p.t + 0.5 * Math.sin(Math.PI * k), fB: [lerp(0, -30, k), -20 * Math.sin(Math.PI * k)], hF: lv([-215, -8], [16, -186], k), hB: lv([-230, -8], [-2, -186], k) };
      return { x: LIE_X, y: lerp(LIE_Y, FLY, k), face: 1, p, ex: { brow: 0.1 } }; }
    if (f < 112) return { x: LIE_X, y: FLY, face: 1, p: STAND({ fF: [20, 0], fB: [-30, 0], hip: [0, -203 + breathe(f)], hF: [16, -186], hB: [-2, -186] }), ex: { brow: 0.1 } };
    const w = walkAt(f, 112, 200, LIE_X / S, 1240 / S, 8, 1);
    return { x: w.x * S, y: FLY, face: 1, p: w.p, ex: { brow: 0.1, smile: 0.1 } };
  }
  const D = integ(f, v2, S2), stopK = sc === 3 ? sm(S4 + 134, S4 + 146, f) : 0;
  let p = runP(D / (248 * S) + 0.1);
  if (stopK > 0) p = mixQ(p, STAND({ hip: [0, -203 + breathe(f)], fF: [26, 0], fB: [-26, 0], hF: [16, -186], hB: [-2, -186] }), stopK);
  if (sc === 3 && f > S4 + 150) { const proud = sm(S4 + 156, S4 + 166, f); p = { ...p, hip: [0, -203 + breathe(f) - 4 * proud], t: 0.03 - 0.06 * proud }; }
  const ex: Expr = sc === 3 && f > S4 + 140 ? { smile: f > S4 + 166 ? 0.8 : 0.3, brow: 0.1, sweat: 0.4 * (1 - sm(S4 + 170, S4 + 230, f)) } : { brow: 0.15, smile: 0.1, sweat: sc >= 2 ? 0.6 : 0 };
  return { x: 470, y: FLY, face: 1, p, ex };
};

// ---------------- lane 3: obsessed
const v3 = (t: number) => (t < S4 + 70 ? VEL(PER[2]) : 0);
const FIN3 = 470 + 40 + VEL(PER[2]) * 60;
const st3 = (f: number): St => {
  const sc = scene(f), V3 = VEL(PER[2]);
  const D = integ(f, v3, 0);
  if (sc === 3 && f >= S4 + 70) {
    if (f < S4 + 190) { const x = 470 + V3 * (f - S4 - 70); return { x, y: FLY, face: 1, p: runP((D + (x - 470)) / (248 * S) + 0.3), ex: { grin: true, brow: 0.7 } }; }
    const x = -120 + 17 * (f - S4 - 190); return { x, y: FLY, face: 1, p: { ...runP((x + 3000) / (248 * S * 1.1)), t: 0.42 }, ex: { grin: true, brow: 0.8 } };
  }
  return { x: 470, y: FLY, face: 1, p: { ...runP(D / (248 * S) + 0.3), t: sc === 1 ? 0.4 : 0.34 }, ex: { grin: true, brow: 0.7, sweat: sc === 2 ? 0.7 : 0 } };
};
const STS = [st1, st2, st3];

// ---------------- props
const Clock: React.FC<{ x: number; y: number; f: number; ring: boolean; squash?: number }> = ({ f, ring, squash = 0 }) => {
  const [x, y] = toW(LIE_X, LIE_Y, S, 1, REACH), sh = ring ? 3 * Math.sin(f * 2.4) : 0;
  return <g transform={`translate(${x + sh},${FLY}) scale(${1 + 0.2 * squash},${1 - 0.4 * squash})`}>
    {ring && <ellipse cx={0} cy={-6} rx={44} ry={20} fill="#9FD3FF" opacity={0.18 + 0.12 * Math.sin(f * 1.3)} />}
    <rect x={-24} y={-9} width={48} height={9} rx={3} fill="#141A2A" stroke="#4A5280" strokeWidth={2} />
    <rect x={-20} y={-10} width={40} height={3} rx={1.5} fill={ring ? "#BFE4FF" : "#2A3050"} />
    {ring && [[-30, -20, -42, -32], [30, -20, 42, -32], [0, -26, 0, -42]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#FFE08A" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 1.3 + i)} />)}
  </g>;
};
const OldClock: React.FC<{ x: number; y: number; f: number; ring: boolean; squash?: number }> = ({ x, y, f, ring, squash = 0 }) => {
  const sh = ring ? 4 * Math.sin(f * 2.4) : 0;
  return <g transform={`translate(${x + sh},${y}) scale(${1 + 0.25 * squash},${1 - 0.35 * squash})`}>
    <circle cx={-16} cy={-44} r={10} fill="#C9CED8" stroke="#141A2A" strokeWidth={3} /><circle cx={16} cy={-44} r={10} fill="#C9CED8" stroke="#141A2A" strokeWidth={3} />
    <circle cx={0} cy={-22} r={24} fill="#F1F3F8" stroke="#141A2A" strokeWidth={4} />
    <path d="M0 -22 L0 -36 M0 -22 L10 -18" stroke="#141A2A" strokeWidth={3} strokeLinecap="round" />
    {ring && [[-36, -56, -50, -66], [36, -56, 50, -66], [-40, -30, -56, -30], [40, -30, 56, -30]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#FFE08A" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 1.3 + i)} />)}
  </g>;
};
const Bedroom: React.FC<{ f: number; rain: number; clock: React.ReactNode; note?: number }> = ({ f, rain, clock, note = 0 }) => (<g>
  <rect x={0} y={0} width={W} height={LH} fill="#1A1F3E" />
  {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 170 - 20} y={0} width={4} height={FLY} fill="#222852" />)}
  <g transform="translate(660,70)">
    <rect x={-10} y={-10} width={240} height={200} rx={10} fill="#2C335E" />
    <rect x={0} y={0} width={220} height={180} fill={rain > 0 ? "#3A4A6A" : "#0E1430"} />
    {rain === 0 && <g><circle cx={160} cy={46} r={20} fill="#F4F0DC" opacity={0.9} /><circle cx={168} cy={40} r={18} fill="#0E1430" />{[[30, 30], [80, 70], [120, 24], [50, 130], [190, 120], [140, 150]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={2.4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f / 7 + i)} />)}</g>}
    {rain > 0 && Array.from({ length: 22 }, (_, i) => { const yy = ((f * 14 + i * 53) % 220) - 30, xx = (i * 37) % 230; return <line key={i} x1={xx} y1={yy} x2={xx - 8} y2={yy + 26} stroke="#BFD6FF" strokeWidth={2.5} opacity={0.6} />; })}
    <path d="M110 0 V180 M0 90 H220" stroke="#2C335E" strokeWidth={8} />
  </g>
  {note > 0 && <g transform={`translate(840,268) rotate(5) scale(${0.6 + 0.4 * note})`} opacity={note}><rect x={-80} y={-46} width={160} height={92} fill="#FFE066" /><text x={0} y={-6} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={26} fill="#4A3A06">starting</text><text x={0} y={26} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={26} fill="#4A3A06">monday 🔥</text></g>}
  <rect x={0} y={FLY} width={W} height={LH - FLY} fill="#11142A" /><line x1={0} y1={FLY} x2={W} y2={FLY} stroke="#2E3768" strokeWidth={3} />
  {/* nightstand + mattress */}
  {clock}
  <rect x={BED.x0} y={BED.top} width={BED.x1 - BED.x0} height={FLY - BED.top} rx={12} fill="#E6E9F2" stroke="#141A2A" strokeWidth={3} />
  <rect x={BED.x0 + 2} y={BED.top - 20} width={84} height={28} rx={13} fill="#F6F7FB" stroke="#141A2A" strokeWidth={3} />
</g>);
const Blanket: React.FC = () => <path d={`M${BED.x0 + 110} ${BED.top + 4} Q${BED.x0 + 126} ${BED.top - 46} ${BED.x0 + 200} ${BED.top - 40} L${BED.x1 + 20} ${BED.top - 34} Q${BED.x1 + 36} ${BED.top - 10} ${BED.x1 + 14} ${BED.top + 16} Z`} fill="#5B6FD6" stroke="#141A2A" strokeWidth={3} />;
const Road: React.FC<{ f: number; scroll: number; rain: number; dark?: number; flash?: number; fin?: { x: number; broken: number } }> = ({ f, scroll, rain, dark = 0, flash = 0, fin }) => (<g>
  <defs><linearGradient id={`sky${dark}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dark ? "#070A1C" : "#121A3E"} /><stop offset="1" stopColor={dark ? "#1A1838" : "#3A2E5E"} /></linearGradient></defs>
  <rect x={0} y={0} width={W} height={LH} fill={`url(#sky${dark})`} />
  {dark > 0 && [[120, 40], [300, 80], [520, 30], [760, 70], [980, 44], [640, 120]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={2.2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(f / 8 + i)} />)}
  {Array.from({ length: 9 }, (_, i) => { const w0 = 150, xx = ((i * w0 - scroll * 0.25) % (9 * w0) + 9 * w0) % (9 * w0) - w0, h = 90 + 70 * random(`b${i}`);
    return <g key={i}><rect x={xx} y={FLY - 30 - h} width={w0 - 14} height={h + 30} fill="#191A36" />{[0, 1, 2].map((j) => <rect key={j} x={xx + 20 + j * 36} y={FLY - h + 6} width={14} height={18} fill="#FFD27A" opacity={random(`w${i}${j}`) > 0.55 ? 0.5 : 0.08} />)}</g>; })}
  {Array.from({ length: 4 }, (_, i) => { const sp = 520, xx = ((i * sp - scroll) % (4 * sp) + 4 * sp) % (4 * sp) - 200;
    return <g key={i}><rect x={xx} y={FLY - 250} width={8} height={250} fill="#2A2E4C" /><path d={`M${xx + 4} ${FLY - 250} q0 -16 30 -16`} stroke="#2A2E4C" strokeWidth={8} fill="none" /><ellipse cx={xx + 36} cy={FLY - 262} rx={14} ry={7} fill="#FFE8A8" /><path d={`M${xx + 26} ${FLY - 258} L${xx - 30} ${FLY} L${xx + 100} ${FLY} L${xx + 46} ${FLY - 258} Z`} fill="#FFE8A8" opacity={0.07} /></g>; })}
  <rect x={0} y={FLY} width={W} height={LH - FLY} fill="#15182E" /><line x1={0} y1={FLY} x2={W} y2={FLY} stroke="#3A4270" strokeWidth={3} />
  {Array.from({ length: 10 }, (_, i) => { const sp = 160, xx = ((i * sp - scroll) % (10 * sp) + 10 * sp) % (10 * sp) - 80; return <rect key={i} x={xx} y={FLY + 30} width={70} height={7} rx={3} fill="#3A4270" />; })}
  {fin && fin.x > -200 && fin.x < W + 200 && <g>
    <rect x={fin.x - 4} y={FLY - 300} width={10} height={300} fill="#DDE2EE" /><rect x={fin.x + 214} y={FLY - 300} width={10} height={300} fill="#DDE2EE" />
    <rect x={fin.x - 10} y={FLY - 340} width={240} height={50} rx={6} fill="#1B1F38" stroke="#DDE2EE" strokeWidth={3} />
    <text x={fin.x + 110} y={FLY - 304} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={32} fill="#fff">FINISH</text>
    {fin.broken <= 0 ? <line x1={fin.x} y1={FLY - 170} x2={fin.x + 214} y2={FLY - 170} stroke="#FF5A5F" strokeWidth={6} />
      : <g><path d={`M${fin.x} ${FLY - 170} q${30} ${40 + 20 * fin.broken} ${20 - 30 * fin.broken} ${110}`} stroke="#FF5A5F" strokeWidth={6} fill="none" /><path d={`M${fin.x + 214} ${FLY - 170} q${-30} ${40 + 20 * fin.broken} ${-20 + 30 * fin.broken} ${110}`} stroke="#FF5A5F" strokeWidth={6} fill="none" /></g>}
  </g>}
  {rain > 0 && Array.from({ length: 70 }, (_, i) => { const yy = ((f * 22 + i * 61) % (LH + 60)) - 40, xx = ((i * 97 + f * 3) % (W + 80)) - 40; return <line key={i} x1={xx} y1={yy} x2={xx - 10} y2={yy + 34} stroke="#BFD6FF" strokeWidth={2.5} opacity={0.45} />; })}
  {flash > 0 && <rect x={0} y={0} width={W} height={LH} fill="#E8F0FF" opacity={0.35 * flash} />}
</g>);
const Tire: React.FC<{ x: number; y: number; rot: number; hip: V }> = ({ x, y, rot, hip }) => (<g>
  <path d={`M${hip[0]} ${hip[1]} Q${(hip[0] + x) / 2} ${(hip[1] + y) / 2 + 30} ${x + 20} ${y - 20}`} stroke="#C9B48A" strokeWidth={4} fill="none" />
  <g transform={`translate(${x},${y - 30}) rotate(${rot})`}><circle r={30} fill="#1C1C22" stroke="#0A0A0E" strokeWidth={3} /><circle r={13} fill="#3A3A44" />{[0, 60, 120].map((a) => <line key={a} x1={-30 * Math.cos(a * Math.PI / 180)} y1={-30 * Math.sin(a * Math.PI / 180)} x2={30 * Math.cos(a * Math.PI / 180)} y2={30 * Math.sin(a * Math.PI / 180)} stroke="#2A2A30" strokeWidth={4} />)}</g>
</g>);
const Zzz: React.FC<{ x: number; y: number; f: number; o: number }> = ({ x, y, f, o }) => o <= 0.01 ? null : <g opacity={o}>{[0, 1, 2].map((i) => { const ph = ((f + i * 18) % 54) / 54;
  return <text key={i} x={x + 30 * ph + i * 6} y={y - 70 * ph} fontFamily={DISPLAY} fontWeight={700} fontSize={26 + 14 * ph} fill="#DCE4FF" opacity={Math.sin(Math.PI * ph)}>z</text>; })}</g>;
const Medal: React.FC<{ nk: V; o: number }> = ({ nk, o }) => o <= 0.01 ? null : <g opacity={o} transform={`translate(${nk[0]},${nk[1]}) scale(${0.6 + 0.4 * o})`}>
  <path d="M-14 0 L0 46 L14 0" stroke="#4DABF7" strokeWidth={7} fill="none" /><circle cx={0} cy={58} r={16} fill={GOLD} stroke="#7A5A06" strokeWidth={3} /><text x={0} y={65} textAnchor="middle" fontFamily={DISPLAY} fontWeight={700} fontSize={18} fill="#7A5A06">1</text></g>;

// ---------------- one lane
const Lane: React.FC<{ i: number; f: number; fr: number }> = ({ i, f, fr }) => {
  const sc = scene(f), st = STS[i](f), prev = STS[i](f - 1);
  const wind = st.face === prev.face ? Math.max(0, (st.x - prev.x) * st.face) / 10 : 0;
  let bg: React.ReactNode = null, fg: React.ReactNode = null;
  if (i === 0) {
    const hit = sc === 0 ? 44 : S4 + 132, ring = (sc === 0 && f < hit) || (sc === 3 && f < hit && f > S4 + 4);
    const sq = f >= hit && f < hit + 8 ? 1 - (f - hit) / 8 : 0;
    bg = sc === 1 ? <Bedroom f={f} rain={1} clock={<Clock x={80} y={FLY - 70} f={f} ring={false} />} /> : <Bedroom f={f} rain={0} note={sc === 2 ? 1 : 0} clock={<Clock x={80} y={FLY - 70} f={f} ring={ring} squash={sq} />} />;
    if (sc !== 1) fg = <><Blanket />{sc === 2 && (() => { const h = toW(st.x, st.y, S, 1, [-392, -160]); return <g><rect x={h[0] - 26} y={h[1] - 44} width={52} height={88} rx={9} fill="#141A2A" stroke="#4A5280" strokeWidth={3} /><rect x={h[0] - 21} y={h[1] - 38} width={42} height={74} rx={5} fill="#FF9F43" opacity={0.55 + 0.45 * Math.sin(f / 4)} /><text x={h[0]} y={h[1] + 10} textAnchor="middle" fontSize={26}>🔥</text><ellipse cx={h[0]} cy={h[1] + 70} rx={46} ry={30} fill="#FFE2A8" opacity={0.08 + 0.04 * Math.sin(f / 4)} /></g>; })()}</>;
  } else if (i === 1) {
    if (sc === 0) bg = <Bedroom f={f} rain={0} clock={<Clock x={80} y={FLY - 70} f={f} ring={f < 24} squash={f >= 24 && f < 30 ? 0.5 : 0} />} />;
    else { const D = integ(f, v2, S2); bg = <Road f={f} scroll={D} rain={sc === 1 ? 1 : 0} fin={sc === 3 ? { x: FIN2 - integ(f, v2, S4), broken: sm(S4 + 92, S4 + 104, f) } : undefined} />; }
    if (sc === 0 && f < 66) fg = <Blanket />;
    if (sc === 0 && f >= 66 && f < 90) fg = <g opacity={1 - sm(66, 76, f)}><Blanket /></g>;
  } else {
    const D = integ(f, v3, 0);
    bg = <Road f={f} scroll={D} rain={sc === 1 ? 1 : 0} dark={sc === 0 ? 1 : 0} flash={sc === 1 && ((f > S2 + 90 && f < S2 + 96) || (f > S2 + 100 && f < S2 + 103)) ? 1 : 0} fin={sc === 3 ? { x: FIN3 - integ(f, v3, S4), broken: sm(S4 + 60, S4 + 70, f) } : undefined} />;
    if (sc === 2) { const hip = toW(st.x, st.y, S, 1, st.p.hip); fg = null; bg = <>{bg}<Tire x={st.x - 250} y={FLY + 2 - Math.abs(Math.sin(f / 4)) * 6} rot={-D * 1.9} hip={hip} /></>; }
  }
  const tilt = (i === 2 && sc === 1) ? 0 : 0;
  const nk = toW(st.x, st.y, S, st.face, solve(st.p).nk);
  return (<g>
    {bg}
    {i > 0 && sc > 0 && !(i === 1 && sc === 3 && f > S4 + 140) && [0, 1, 2].map((k) => <line key={k} x1={st.x - 70 - k * 20} y1={FLY - 150 - k * 46} x2={st.x - 150 - k * 30 - 40 * random(`sl${i}${k}${fr}`)} y2={FLY - 150 - k * 46} stroke="#CFE0FF" strokeWidth={4} strokeLinecap="round" opacity={i === 2 ? 0.35 : 0.15} />)}
    <g transform={`rotate(${tilt})`}><Rig x={st.x} y={st.y} s={S} face={st.face} f={fr + i * 40} p={st.p} ex={st.ex} helmet={false} hair={HAIR} scarf={false} band={COL[i]} shadow={st.y < FLY - 4 ? 0 : 1} wind={wind} /></g>
    {fg}
    {i === 1 && sc === 3 && <Medal nk={nk} o={sm(S4 + 150, S4 + 160, f)} />}
    {i === 0 && <Zzz x={st.x - 230} y={st.y - 90} f={f} o={sc === 0 ? sm(80, 96, f) : sc === 3 ? sm(S4 + 176, S4 + 190, f) : 0} />}
  </g>);
};

// head position of each lane's character in SCREEN space (for bubbles)
const headS = (i: number, f: number): V => { const st = STS[i](f), hc = solve(st.p).hc, w = toW(st.x, st.y, S, st.face, hc); return [w[0], LT[i] + w[1]]; };
const LaneTxt: React.FC<{ i: number; text: string; o: number; y?: number; size?: number; color?: string; right?: boolean }> = ({ i, text, o, y = 70, size = 50, color = "#fff", right }) => o <= 0.01 ? null : (
  <div style={{ position: "absolute", left: right ? undefined : 0, right: right ? 34 : 0, top: LT[i] + y, textAlign: right ? "right" : "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: size, color, opacity: Math.min(1, o * 1.3), transform: `scale(${0.85 + 0.15 * Math.min(1, o)})`, textShadow: "0 4px 18px rgba(0,0,0,0.9)", whiteSpace: "pre" }}>{text}</div>
);
const win = (f: number, a: number, b: number) => fadeIn(f, a, 6) * fadeOut(f, b, 6);

export const MdoShort: React.FC<{ still?: number }> = ({ still }) => {
  useFonts();
  const fr = useCurrentFrame(), f = still ?? fr, sc = scene(f), outK = sm(OUT, OUT + 14, f);
  const cut = [S2, S3, S4].some((c) => f >= c && f < c + 4) ? 1 - ((f - [S2, S3, S4].find((c) => f >= c && f < c + 4)!) / 4) : 0;
  const h = [0, 1, 2].map((i) => headS(i, f));
  const B = (i: number, text: string, a: number, b: number, size = 44, dx = 34, dy = -48) => <Bubble text={text} x={h[i][0] + dx} y={h[i][1] + dy} o={win(f, a, b)} size={size} />;
  return (<AbsoluteFill style={{ background: "#0A0D1E", overflow: "hidden" }}>
    <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>{LT.map((y, i) => <clipPath key={i} id={`ln${i}`}><rect x={0} y={0} width={W} height={LH} rx={26} /></clipPath>)}</defs>
      {LT.map((y, i) => <g key={i} transform={`translate(0,${y})`}>
        <g clipPath={`url(#ln${i})`}><Lane i={i} f={f} fr={fr} /><rect x={0} y={0} width={W} height={LH} fill="#05060F" opacity={0.62 * outK} /></g>
        <rect x={1.5} y={1.5} width={W - 3} height={LH - 3} rx={26} fill="none" stroke={COL[i]} strokeWidth={3} opacity={0.6} />
      </g>)}
      {cut > 0 && <rect x={0} y={0} width={W} height={1920} fill="#fff" opacity={0.25 * cut} />}
    </svg>
    {/* lane labels */}
    {LT.map((y, i) => <div key={i} style={{ position: "absolute", left: 22, top: y + 18, padding: "6px 22px 8px", borderRadius: 22, background: COL[i], fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: "#10131F", boxShadow: "0 6px 18px rgba(0,0,0,0.5)" }}>{NAME[i]}</div>)}
    {/* title + scene tag */}
    <div style={{ position: "absolute", top: 108, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.9)", opacity: 1 - sm(OUT + 80, OUT + 90, f) }}>
      <span style={{ color: COL[0] }}>motivated</span> vs <span style={{ color: COL[1] }}>disciplined</span> vs <span style={{ color: COL[2] }}>obsessed</span></div>
    {f < OUT && <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div key={sc} style={{ padding: "4px 26px 6px", borderRadius: 30, background: "rgba(255,255,255,0.95)", fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, color: "#10131F", transform: `scale(${sc === 0 ? 1 : 0.8 + 0.2 * pop(f, [S1, S2, S3, S4][sc], 10)})` }}>{TAGS[sc]}</div></div>}
    {/* lane 1 */}
    {B(0, "5 more minutes.", 50, 150, 44, 40, -40)}
    {B(0, "not today.", S2 + 30, S2 + 120, 48)}
    {B(0, "one more motivation\nvideo, then i start.", S3 + 20, S3 + 150, 40, 90, -70)}
    {B(0, "this time for real. 🔥", S4 + 20, S4 + 110, 44, 40, -40)}
    {B(0, "…5 more minutes.", S4 + 146, S4 + 250, 44, 40, -40)}
    {/* lane 2 */}
    {B(1, "ok.", 40, 104, 52)}
    {B(1, "ok.", S2 + 70, S2 + 150, 52)}
    <LaneTxt i={1} text={"day 30 ✓"} o={fadeIn(f, S3 + 10, 8) * (1 - sm(S4 - 4, S4, f))} y={20} size={46} color="#9FD3FF" right />
    {B(1, "…nice.", S4 + 168, S4 + 262, 52)}
    {/* lane 3 */}
    {B(2, "i've been up since 4.", 100, 200, 44)}
    {B(2, "PERFECT weather.", S2 + 110, S2 + 200, 46)}
    <LaneTxt i={2} text={"day 30?"} o={fadeIn(f, S3 + 10, 8) * (1 - sm(S4 - 4, S4, f))} y={20} size={46} color="#FFB0B2" right />
    {B(2, "i stopped counting.", S3 + 60, S3 + 200, 44, -60)}
    <LaneTxt i={2} text={"he didn't stop."} o={win(f, S4 + 140, S4 + 186)} y={150} size={58} />
    <LaneTxt i={2} text={"lap 2."} o={win(f, S4 + 214, S4 + 262)} y={24} size={58} color="#FFB0B2" />
    {/* outro */}
    <LaneTxt i={0} text={"motivation starts it."} o={fadeIn(f, OUT + 6, 10)} y={190} size={64} color={COL[0]} />
    <LaneTxt i={1} text={"discipline finishes it."} o={fadeIn(f, OUT + 30, 10)} y={190} size={64} color={COL[1]} />
    <LaneTxt i={2} text={"obsession never stops."} o={fadeIn(f, OUT + 54, 10)} y={190} size={64} color={COL[2]} />
    {f >= OUT + 90 && <div style={{ position: "absolute", top: 96, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontWeight: 700, textShadow: "0 4px 18px rgba(0,0,0,0.9)", opacity: fadeIn(f, OUT + 90, 8) }}>
      <div style={{ fontSize: 60, color: GOLD }}>which one are you? 👇</div><div style={{ fontSize: 44, color: "#fff" }}>follow if you're becoming #3.</div></div>}
    <Grain f={fr} /><Vignette />
  </AbsoluteFill>);
};
export const MdoCover: React.FC = () => <MdoShort still={S2 + 150} />;
