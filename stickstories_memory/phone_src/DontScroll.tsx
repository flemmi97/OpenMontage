import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Rig, fallP, SITP, STAND, mixQ, walkAt, solve, toW, Bubble, Txt, useFonts, Grain, Vignette, sm, lerp, add, io, pop, fadeIn, fadeOut, DISPLAY, GOLD,
  Glass, TopShade, Ripple, HAIR_P, toS, camLerp } from "./Phone";
import type { Pose, Expr, V, Cam } from "./Phone";

// ================================================================ stickstories single: "don't scroll." (loops back into its own start)
export const DS_T = 1200;
const W = 1080, H = 1920;
const LY = 1300, EX = 700;           // ledge top, ledge end (cliff on the right)
const XS = EX - 36;                  // edge spot: heels at the edge
const HX = EX + 42, HY = LY + 498;   // rig origin while hanging (front hand on the corner)
const CAM0: Cam = { k: 1.3, x: 540, y: 1077 }, CAMH: Cam = { k: 1.45, x: 660, y: 1330 };
const cl = (t: number) => Math.max(0, Math.min(1, t));
const e3 = (t: number) => io(cl(t));
const tk = (f: number, a: number, b: number, base = 0) => (f > a && f < b ? 0.22 + 0.3 * Math.abs(Math.sin(f / 3)) : base);
const keyAt = (f: number, ks: number[][]): number[] => {
  if (f <= ks[0][0]) return ks[0].slice(1);
  for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) { const a = ks[i - 1], b = ks[i], t = e3((f - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], t)); }
  return ks[ks.length - 1].slice(1);
};

// ---------- poses
const wobP = (g: number): Pose => { // windmilling on the edge, leaning backwards
  const a = g * 0.38, lean = -0.12 - 0.08 * Math.sin(g * 0.21), hip: V = [0, -203];
  const sh: V = [hip[0] + Math.sin(lean) * 140 + 4, hip[1] - Math.cos(lean) * 140], R = 128;
  return STAND({ hip, t: lean, hF: add(sh, [R * Math.cos(a), R * Math.sin(a)]), hB: add(sh, [R * Math.cos(a + 2.5), R * Math.sin(a + 2.5)]), elb: [0, -1], elbB: [0, -1], fF: [34, 0], fB: [-26, -14 * Math.max(0, Math.sin(g * 0.21))] });
};
const PLEA = (br: number): Pose => STAND({ hip: [0, -203 + br], t: 0.06, hF: [58, -300 + br], hB: [52, -296 + br], elb: [0.2, 1], elbB: [0.2, 1] });
const SLIDE = (f: number): Pose => STAND({ hip: [0, -200], t: 0.35, hF: [160 + 26 * Math.sin(f / 2), -330 + 36 * Math.cos(f / 2)], hB: [130 - 26 * Math.sin(f / 2.3), -290], elb: [1, -0.3], elbB: [1, -0.3], fF: [50, 0], fB: [-10, 0] });
const HANG2 = (k: number): Pose => STAND({ hip: [0, -203], t: 0.02, hF: [40, -498], hB: [52, -494], elb: [1, 0.3], elbB: [1, 0.3], fF: [30 + 18 * k, -6], fB: [10 - 18 * k, -14], kn: [1, 0.2] });
const HANG1 = (k: number): Pose => STAND({ hip: [0, -203], t: 0.05, hF: [40, -498], hB: [-56, -250 + 10 * k], elb: [1, 0.3], elbB: [-0.4, 1], fF: [24 + 14 * k, -4], fB: [-14 * k, -12], kn: [1, 0.2] });
const CHIN = (k: number): Pose => STAND({ hip: [0, -203], t: 0.08, hF: [40, -(498 - 200 * k)], hB: [52, -(494 - 200 * k)], elb: [0.6, 1], elbB: [0.6, 1], fF: [30, -10 - 30 * k], fB: [0, -20 - 30 * k], kn: [1, 0.3] });
const CROUCH: Pose = STAND({ hip: [0, -140], t: 0.35, hF: [90, -130], hB: [70, -140], elb: [0.3, 1], elbB: [0.3, 1], fF: [34, 0], fB: [-30, 0] });
const HG = (br: number) => STAND({ hip: [0, -203 + br], hF: [16, -186], hB: [-2, -186] });
const HIPS = (br: number): Pose => STAND({ hip: [0, -203 + br], hF: [44, -214 + br], hB: [-30, -214 + br], elb: [1, -0.1], elbB: [-1, -0.1] });
const LIE = (f: number): Pose => { const p = fallP(Math.PI / 2, f, 1), h = 5 * Math.abs(Math.sin(f / 4)); return { ...p, hip: [p.hip[0], p.hip[1] - h] }; };
// walking backwards (feet land behind him)
const backWalk = (f: number, a: number, b: number, xa: number, xb: number, n: number) => {
  const w = walkAt(f, a, b, xa, xb, n, 1);
  return { x: w.x, p: { ...w.p, t: -0.04, fF: [-w.p.fF[0], w.p.fF[1]] as V, fB: [-w.p.fB[0], w.p.fB[1]] as V } };
};

type St = { x: number; y: number; face: number; p: Pose; ex: Expr; sq: number; rot: number; piv: V; sh: number };
// climb from the hang back onto the ledge: chin-up, then hop. flop=true lands flat on his back instead of a crouch
const climb = (f: number, a: number, endX: number, flop: boolean): Partial<St> => {
  if (f < a + 14) { const k = e3((f - a) / 14); return { x: HX, y: HY - 200 * k, face: -1, p: CHIN(k), sh: 0 }; }
  if (f < a + 28) { const u = (f - a - 14) / 14, e = e3(u);
    const face = flop && u > 0.5 ? 1 : -1, p = flop ? (u < 0.5 ? mixQ(CHIN(1), CROUCH, u * 2) : mixQ(CROUCH, LIE(f), (u - 0.5) * 2)) : mixQ(CHIN(1), CROUCH, e);
    return { x: lerp(HX, endX, e), y: lerp(HY - 200, LY, e) - 90 * Math.sin(Math.PI * u), face, p, sh: u }; }
  if (flop) return { x: endX, y: LY, face: 1, p: LIE(f), sh: 1 };
  const k = sm(a + 28, a + 36, f); return { x: endX, y: LY, face: -1, p: mixQ(CROUCH, STAND(), k), sq: 0.1 * (1 - k), sh: 1 };
};

const stD = (f: number): St => {
  const br = Math.sin(f / 9) * 2.5, g = f >= 1172 ? f - DS_T : f;
  let s: St = { x: XS, y: LY, face: -1, p: STAND(), ex: {}, sq: 0, rot: 0, piv: [0, 0], sh: 1 };
  const set = (o: Partial<St>) => { s = { ...s, ...o }; };
  const scared: Expr = { open: 0.7, brow: 1, sweat: 1, look: -0.3 };
  if (f < 96) set({ p: wobP(g), ex: scared });
  else if (f < 116) { const w = walkAt(f, 96, 116, XS, EX - 130, 2, -1); set({ x: w.x, p: mixQ(wobP(g), w.p, sm(96, 102, f)), ex: { open: 0.4, brow: 0.8, sweat: 0.8 } }); }
  else if (f < 206) set({ x: EX - 130, p: mixQ(HG(br), PLEA(br), sm(118, 128, f)), ex: { brow: 0.9, look: 0.9, sweat: 0.6, frown: 0.3, open: tk(f, 124, 182) } });
  else if (f < 222) set({ x: lerp(EX - 130, EX - 12, e3((f - 206) / 16)), p: SLIDE(f), ex: { open: 1, brow: 1, sweat: 1 } });
  else if (f < 234) { const u = (f - 222) / 12; set({ x: lerp(EX - 12, HX, u), y: lerp(LY, HY, u * u), p: mixQ(SLIDE(f), HANG2(0), Math.min(1, u * 1.5)), ex: { open: 1, brow: 1, sweat: 1 }, sh: 1 - u }); }
  else if (f < 318) set({ x: HX, y: HY, p: HANG2(Math.sin(f / 3)), ex: { open: tk(f, 212, 290, 0.5), brow: 1, sweat: 1, look: 0.4 }, sh: 0 });
  else if (f < 352) set({ ...climb(f, 318, EX - 100, false), ex: { brow: 0.6, open: 0.4, sweat: 0.6 } });
  else if (f < 410) { // "wait. i can be entertaining." finger up
    const k = sm(352, 362, f); set({ x: EX - 100, face: 1, p: mixQ(HG(br), STAND({ hip: [0, -203 + br], t: 0.04, hF: [70 + 6 * Math.sin(f / 3), -470], hB: [-2, -186], elb: [1, -0.2] }), k), ex: { smile: 0.6, brow: 0.7, open: tk(f, 358, 404) } });
  } else if (f < 486) { // juggling
    const ph = (f - 410) / 17; set({ x: EX - 100, face: 1, p: STAND({ hip: [0, -203 + br], t: 0.04, hF: [110, -300 + 14 * Math.sin(ph * Math.PI)], hB: [-50, -300 + 14 * Math.cos(ph * Math.PI)], elb: [0.3, 1], elbB: [-0.3, 1] }), ex: { grin: true, look: 0.4, up: 0.5 } });
  } else if (f < 506) set({ x: EX - 100, face: 1, p: STAND({ hip: [0, -203], t: -0.06, hF: [90, -380], hB: [-70, -380], elb: [1, -0.2], elbB: [-1, -0.2] }), ex: { open: 0.6, up: 1, brow: 1 } });
  else if (f < 530) { const w = Math.sin((f - 506) / 3) * Math.exp(-(f - 506) / 14);
    set({ x: EX - 100, face: 1, p: STAND({ hip: [6 * w, -203], t: 0.06 * w, tilt: 0.25 * w, hF: [20, -190], hB: [-6, -190] }), ex: { closed: true, open: 0.3 }, sq: f < 512 ? 0.12 * Math.sin(Math.PI * (f - 506) / 6) : 0 }); }
  else if (f < 596) set({ x: EX - 100, face: 1, p: mixQ(HG(br), HIPS(br), sm(530, 540, f)), ex: { smile: 0.7, brow: -0.4, look: 0.6, open: tk(f, 534, 590) } });
  else if (f < 664) { const k = sm(598, 610, f); set({ x: EX - 100, face: 1, p: mixQ(HIPS(br), STAND({ hip: [0, -203 + br], t: 0.06, hF: [150, -330], hB: [-2, -186], elb: [0.3, 1] }), k), ex: { smile: 0.8, brow: 0.6, look: 0.4, open: tk(f, 614, 658) } }); }
  else if (f < 680) set({ x: EX - 100, face: 1, p: STAND({ hip: [0, -203], t: -0.05, hF: [96, -280], hB: [-2, -186], elb: [0.3, 1] }), ex: { open: 0.7, brow: 1 } });
  else if (f < 744) set({ x: EX - 100, face: 1, p: mixQ(STAND({ hip: [0, -203], t: -0.05, hF: [96, -280], hB: [-2, -186], elb: [0.3, 1] }), HG(br), sm(680, 690, f)), ex: { frown: 0.3, tired: 0.6, brow: -0.6, look: 0.8, open: tk(f, 684, 728) } });
  else if (f < 758) set({ x: lerp(EX - 100, EX - 24, e3((f - 744) / 14)), face: 1, p: wobP(f), ex: { open: 1, brow: 1, sweat: 1 } });
  else if (f < 770) { const u = (f - 758) / 12; set({ x: lerp(EX - 24, HX, u), y: lerp(LY, HY, u * u), face: -1, p: mixQ(wobP(f), HANG1(0), u), ex: { open: 1, brow: 1, sweat: 1 }, sh: 1 - u }); }
  else if (f < 906) { const r = 7 * Math.sin((f - 770) / 10) * Math.exp(-(f - 770) / 70);
    set({ x: HX, y: HY, p: HANG1(0.5 * Math.sin(f / 6)), rot: r, piv: [EX + 2, LY], ex: { sweat: 1, brow: 1, look: 0.5, up: 0.4, open: tk(f, 814, 870, 0.25) }, sh: 0 }); }
  else if (f < 912) set({ x: HX, y: HY, p: mixQ(HANG1(0), HANG2(0), sm(906, 912, f)), ex: { brow: 1, open: 0.5 }, sh: 0 });
  else if (f < 976) set({ ...climb(f, 912, EX - 120, true), ex: f < 940 ? { brow: 0.8, open: 0.5 } : { closed: true, tired: 0.6, open: 0.35 + 0.3 * Math.abs(Math.sin(f / 4)) } });
  else if (f < 1000) { const k1 = e3((f - 976) / 10), k2 = e3((f - 986) / 10);
    set({ x: EX - 120, face: 1, p: f < 986 ? mixQ(LIE(f), SITP, k1) : mixQ(SITP, HG(br), k2), ex: { tired: 0.5, smile: 0.3 } }); }
  else if (f < 1086) set({ x: EX - 120, face: -1, p: HG(br), ex: { smile: 0.8, brow: 0.5, look: 0.9, open: tk(f, 1006, 1080) } });
  else if (f < 1148) { const k = sm(1086, 1096, f) * (1 - sm(1140, 1148, f)); set({ x: EX - 120, face: -1, p: mixQ(HG(br), STAND({ hip: [0, -203 + br], t: 0, hF: [40, -488], hB: [-8, -488], elb: [1, -0.6], elbB: [-1, -0.6] }), k), ex: { grin: true, closed: true } }); }
  else if (f < 1172) { const w = backWalk(f, 1150, 1170, EX - 120, XS, 2); set({ x: w.x, face: -1, p: f < 1150 ? HG(br) : w.p, ex: { smile: 0.7, closed: true } }); }
  else set({ x: XS, face: -1, p: mixQ(STAND(), wobP(g), sm(1172, 1178, f)), ex: f < 1176 ? { open: 0.5, brow: 0.8 } : scared });
  return s;
};

// ---------- props
const ICONC = ["#3B5BDB", "#E8590C", "#2F9E77"];
const AppIcon: React.FC<{ p: V; i: number; r: number; o?: number; s?: number }> = ({ p, i, r, o = 1, s = 1 }) => (
  <g transform={`translate(${p[0]},${p[1]}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-36} y={-36} width={72} height={72} rx={18} fill={ICONC[i]} stroke="#0B1028" strokeWidth={4} />
    {i === 0 ? <circle r={16} fill="none" stroke="#fff" strokeWidth={6} /> : i === 1 ? <path d="M-18 -12 h36 v22 h-22 l-10 9 v-9 h-4 Z" fill="#fff" /> : <path d="M-6 16 a8 7 0 1 1 0 -1 V-18 l18 -5 v8 l-15 4" fill="#fff" />}
  </g>
);
const Cookie: React.FC<{ p: V; s: number; sq?: number }> = ({ p, s, sq = 0 }) => s <= 0.01 ? null : (
  <g transform={`translate(${p[0]},${p[1]}) scale(${s * (1 + 0.6 * sq)},${s * (1 - 0.6 * sq)})`}>
    <circle r={34} fill="#C98B4A" stroke="#6A3E16" strokeWidth={4} />
    {[[-12, -10], [10, -14], [14, 8], [-6, 12], [-16, 4]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={5} fill="#4A2A10" />)}
  </g>
);
const Star: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0 -20 L6 -6 L21 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-21 -6 L-6 -6 Z" fill="#FFE45A" stroke="#8A6A00" strokeWidth={2} />
);
const Heart: React.FC<{ x: number; y: number; s: number; o?: number; c?: string }> = ({ x, y, s, o = 1, c = "#FF4F7A" }) => s <= 0.01 ? null : (
  <path transform={`translate(${x},${y}) scale(${s})`} opacity={o} d="M0 30 C-60 -10 -40 -60 0 -30 C40 -60 60 -10 0 30 Z" fill={c} stroke="#7A1030" strokeWidth={4} style={{ filter: `drop-shadow(0 0 18px ${c})` }} />
);
// your thumb (screen space), tip at (x,y), seen from the back with the nail
const Thumb: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs><linearGradient id="skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F3C9A6" /><stop offset="0.6" stopColor="#E6AE88" /><stop offset="1" stopColor="#C98A66" /></linearGradient></defs>
    <g transform={`translate(${x},${y}) rotate(-30) scale(${1.06 - 0.06 * press})`} style={{ filter: `drop-shadow(${30 - 22 * press}px ${40 - 30 * press}px ${30 - 16 * press}px rgba(0,0,0,0.55))` }}>
      <path d="M-128 70 Q-136 -46 0 -46 Q136 -46 128 70 L150 1100 L-150 1100 Z" fill="url(#skin)" stroke="#8A5A40" strokeWidth={6} />
      <path d="M-74 14 Q-76 -26 0 -28 Q76 -26 74 14 L70 128 Q0 148 -70 128 Z" fill="#F7DCCC" stroke="#B07A60" strokeWidth={4} />
      <path d="M-50 -6 Q-40 -18 -10 -20" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} fill="none" />
      <path d="M-60 120 Q0 104 60 120" stroke="#E8BCA8" strokeWidth={5} fill="none" opacity={0.8} />
      {[300, 330, 360].map((yy, i) => <path key={i} d={`M${-70 + i * 6} ${yy} Q0 ${yy + 22} ${70 - i * 6} ${yy}`} stroke="#B8805E" strokeWidth={4} fill="none" opacity={0.7} />)}
    </g>
  </svg>
);
// the next video, waiting down in the gap (world)
const NextVid: React.FC<{ f: number; glow: number }> = ({ f, glow }) => (
  <g opacity={0.5 + 0.5 * glow}>
    <defs><linearGradient id="nv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FF5E8A" /><stop offset="0.5" stopColor="#FFB054" /><stop offset="1" stopColor="#7A5AF8" /></linearGradient>
      <clipPath id="nvc"><rect x={170} y={LY + 150} width={740} height={1200} rx={56} /></clipPath></defs>
    <rect x={170} y={LY + 150} width={740} height={1200} rx={56} fill="url(#nv)" />
    <g clipPath="url(#nvc)" style={{ filter: "blur(22px)" }}>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={300 + 120 * i + 60 * Math.sin(f / 23 + i)} cy={LY + 330 + 80 * Math.cos(f / 19 + i * 1.7)} r={90 + 30 * i % 70} fill={["#FFF3A0", "#5AE0FF", "#FF3A6A", "#FFFFFF", "#3AFF9A"][i]} opacity={0.65} />)}
    </g>
    <path d={`M${510} ${LY + 330} l60 36 l-60 36 Z`} fill="#FFFFFF" opacity={0.55} />
    <rect x={170} y={LY + 150} width={740} height={1200} rx={56} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.25 + 0.4 * glow} />
  </g>
);
const HomeBg: React.FC<{ f: number }> = () => {
  const IC = ["#3B5BDB", "#2F9E77", "#E8590C", "#AE3EC9", "#1C7ED6", "#F08C00", "#C2255C", "#0CA678"];
  return (<g>
    <rect x={-800} y={-600} width={2700} height={LY + 700} fill="#121A38" />
    {Array.from({ length: 30 }, (_, i) => Array.from({ length: 30 }, (_, j) => (200 + j * 60 < LY) ? <circle key={`${i}-${j}`} cx={-300 + i * 60} cy={200 + j * 60} r={2.2} fill="#2E3A6A" opacity={0.7} /> : null))}
    {Array.from({ length: 7 }, (_, i) => Array.from({ length: 3 }, (_, j) => { const cx = -230 + i * 190, cy = 660 + j * 190, c = IC[(i * 3 + j * 5) % IC.length], gl = (i + j * 2) % 4;
      return <g key={`ic${i}-${j}`} opacity={0.4}><rect x={cx - 64} y={cy - 64} width={128} height={128} rx={32} fill={c} />
        {gl === 0 ? <circle cx={cx} cy={cy} r={30} fill="none" stroke="#fff" strokeWidth={10} opacity={0.6} /> : gl === 1 ? <path d={`M${cx - 34} ${cy - 24} h68 v40 h-40 l-18 16 v-16 h-10 Z`} fill="#fff" opacity={0.6} /> : gl === 2 ? <circle cx={cx} cy={cy} r={22} fill="#fff" opacity={0.6} /> : <path d={`M${cx - 30} ${cy - 22} h60 v44 h-60 Z`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} />}</g>; }))}
    {/* the drop: everything below the ledge and right of the cliff */}
    <rect x={EX} y={LY - 40} width={1400} height={2000} fill="url(#gapG)" />
    <rect x={-800} y={LY} width={2900} height={2000} fill="#04060E" />
  </g>);
};

export const DontScroll: React.FC<{ still?: number; cover?: boolean }> = ({ still, cover }) => {
  useFonts();
  const fr = useCurrentFrame(), f = still ?? fr;
  const S = stD(f), S1 = stD(f - 1);
  const { x, y, face, p, ex, sq, rot, piv, sh } = S;
  const wind = face === S1.face && rot === 0 ? ((x - S1.x) * face) / 14 + Math.max(0, (S1.y - y)) / 30 : 0;
  const cam = camLerp(f, [[0, CAM0], [770, CAM0], [800, CAMH], [906, CAMH], [940, CAM0]]);
  const dy = keyAt(f, [[0, 0], [206, 0], [228, -160], [300, -160], [312, 12], [318, 0], [740, 0], [764, -170], [884, -170], [900, 8], [906, 0]])[0];
  const camT = `translate(540,960) scale(${cam.k}) translate(${-cam.x},${-cam.y})`;
  const { hc, ht } = solve(p), hW0 = toW(x, y, 1, face, hc);
  const rr = (rot * Math.PI) / 180, hW: V = rot ? [piv[0] + (hW0[0] - piv[0]) * Math.cos(rr) - (hW0[1] - piv[1]) * Math.sin(rr), piv[1] + (hW0[0] - piv[0]) * Math.sin(rr) + (hW0[1] - piv[1]) * Math.cos(rr)] : hW0;
  const hS = toS(cam, [hW[0], hW[1] + dy]);
  void ht;
  // thumb
  const CK = toS(CAM0, toW(EX - 100, LY, 1, 1, [150, -330]));
  const th = keyAt(f, [[0, 1250, 2350, 0], [186, 1250, 2350, 0], [204, 930, 1760, 0], [207, 920, 1740, 1], [228, 920, 1532, 1], [300, 920, 1532, 1], [316, 960, 1730, 0],
    [636, 960, 1730, 0], [658, CK[0] + 6, CK[1] + 4, 0], [664, CK[0], CK[1], 1], [672, CK[0], CK[1], 1], [692, 980, 1740, 0],
    [734, 930, 1760, 0], [740, 920, 1740, 1], [764, 920, 1519, 1], [880, 920, 1519, 1], [916, 1250, 2350, 0]]);
  const TAPS = [430, 446, 462, 478];
  const tap = TAPS.reduce((a, t) => a + (f >= t - 3 && f < t + 5 ? Math.sin(Math.PI * (f - t + 3) / 8) : 0), 0);
  const tX = th[0] - 14 * tap, tY = th[1] - 22 * tap, press = Math.max(th[2], tap);
  // hands / props in world
  const hand = toW(x, y, 1, face, p.hF ?? [0, 0]);
  const jug = (i: number, t: number): V => { const q = (((t - 410) / 34 + i / 3) % 1 + 1) % 1, hl: V = [EX - 150, LY - 300], hr: V = [EX + 10, LY - 300];
    if (q < 0.5) { const u = q / 0.5; return [lerp(hl[0], hr[0], u), hl[1] - 300 * Math.sin(Math.PI * u)]; }
    const u = (q - 0.5) / 0.5; return [lerp(hr[0], hl[0], u), hr[1] - 110 * Math.sin(Math.PI * u)]; };
  const fallTo = (s0: V, vx: number, t: number): V => { const g = 2.0, tf = Math.sqrt(Math.max(0, 2 * (LY - 34 - s0[1]) / g)); if (t < tf) return [s0[0] + vx * t, s0[1] + 0.5 * g * t * t];
    const t2 = t - tf; return [s0[0] + vx * Math.min(t, tf + 14), LY - 34 - (t2 < 14 ? 40 * Math.sin(Math.PI * t2 / 14) : 0)]; };
  const HEAD_B: V = [EX - 90, LY - 470];
  const icons = f < 410 || f >= 722 ? [] : [0, 1, 2].map((i) => {
    const o = f < 700 ? 1 : 1 - (f - 700) / 22, s0 = pop(f, 410 + i * 4, 10);
    if (f < 486) return { p: jug(i, f), r: (f - 410) * 9 + i * 120, o, s: s0 };
    const st = jug(i, 486);
    if (i === 0) { if (f < 506) { const u = (f - 486) / 20; return { p: [lerp(st[0], HEAD_B[0], u), lerp(st[1], HEAD_B[1], u) - 420 * Math.sin(Math.PI * u)] as V, r: (f - 410) * 9, o, s: 1 }; }
      const u = Math.min(1, (f - 506) / 18); return { p: [lerp(HEAD_B[0], EX - 260, u), lerp(HEAD_B[1], LY - 34, u * u) - 120 * Math.sin(Math.PI * u)] as V, r: 900 + 400 * u, o, s: 1 }; }
    return { p: fallTo(st, i === 1 ? -3 : 2.4, f - 486), r: (f - 410) * 9 + i * 120 + Math.min(f - 486, 30) * 8, o, s: 1 };
  });
  const cookieP = toW(EX - 100, LY, 1, 1, [150, -330]);
  const crumbs = f >= 664 && f < 744 ? [...Array(12)].map((_, i) => { const t = f - 664, vx = (random(`cx${i}`) - 0.5) * 14, vy = -6 - 8 * random(`cy${i}`);
    return <circle key={i} cx={cookieP[0] + vx * Math.min(t, 30)} cy={Math.min(LY - 6, cookieP[1] + vy * t + 0.9 * t * t)} r={5 + 5 * random(`cr${i}`)} fill={i % 3 ? "#C98B4A" : "#4A2A10"} opacity={1 - sm(724, 744, f)} />; }) : null;
  const glow = sm(780, 860, f) * (1 - sm(890, 910, f));
  const beat = f >= 826 && f < 884 ? Math.max(0, Math.sin(((f - 826) / 16) * Math.PI * 2)) ** 6 : 0;
  const puff = (at: number, px: number, py: number, nn = 6, col = "#AFC0F0") => f >= at && f < at + 22 ? [...Array(nn)].map((_, i) => { const t = (f - at) / 22, a = Math.PI * (0.1 + 0.8 * i / (nn - 1));
    return <circle key={`${at}-${i}`} cx={px - Math.cos(a) * 110 * t} cy={py - Math.sin(a) * 40 * t - 6} r={12 + 22 * t} fill={col} opacity={0.4 * (1 - t)} />; }) : null;
  const xf = `translate(${x},${y}) scale(${1 + 0.5 * sq},${1 - sq}) translate(${-x},${-y})`;
  const rotT = rot ? `rotate(${rot} ${piv[0]} ${piv[1]})` : "";
  const heartS = pop(f, 1092, 12) * (1 - sm(1140, 1148, f));
  const bonkS = f >= 506 && f < 524 ? pop(f, 506, 6) : 0;
  return (<AbsoluteFill style={{ background: "#121A38", overflow: "hidden" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs><linearGradient id="gapG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#121A38" stopOpacity={0} /><stop offset="0.04" stopColor="#0A0E20" stopOpacity={0.6} /><stop offset="1" stopColor="#04060E" /></linearGradient></defs>
      <g transform={camT}><g transform={`translate(0,${dy})`}>
        <HomeBg f={f} />
        <NextVid f={f} glow={glow} />
        {/* the ledge */}
        <rect x={-800} y={LY} width={EX + 800} height={46} fill="#2A3566" />
        <rect x={-800} y={LY + 46} width={EX + 800} height={40} fill="#0B1028" opacity={0.9} />
        <line x1={-800} y1={LY} x2={EX} y2={LY} stroke="#6E86E0" strokeWidth={6} style={{ filter: "drop-shadow(0 0 10px #5A7AE8)" }} />
        <line x1={EX} y1={LY} x2={EX} y2={LY + 46} stroke="#6E86E0" strokeWidth={6} />
        {icons.map((ic, i) => <AppIcon key={i} p={ic.p} i={i} r={ic.r} o={ic.o} s={ic.s} />)}
        {crumbs}
        <g transform={rotT}><g transform={xf}>
          <Rig x={x} y={y} s={1} face={face} f={f} p={p} ex={ex} helmet={false} hair={HAIR_P} shadow={sh} wind={wind} />
        </g></g>
        {f >= 604 && f < 672 && <Cookie p={cookieP} s={pop(f, 604, 10)} sq={f >= 664 ? Math.min(1, (f - 664) / 4) : 0} />}
        {f >= 506 && f < 570 && [0, 1, 2].map((i) => { const a = f / 5 + i * 2.1; return <Star key={i} x={hW[0] + Math.cos(a) * 70} y={hW[1] - 60 + Math.sin(a) * 18} s={0.9 * (1 - sm(560, 570, f))} />; })}
        <Heart x={hW[0] + 6 * face} y={hW[1] - 150} s={1.6 * heartS} />
        {f >= 1096 && f < 1150 && [0, 1, 2, 3, 4].map((i) => { const t = (f - 1096 - i * 8) / 40; if (t < 0 || t > 1) return null; return <Heart key={i} x={hW[0] + (i % 2 ? 1 : -1) * (60 + 30 * i) + 20 * Math.sin(t * 6)} y={hW[1] - 120 - 260 * t} s={0.45} o={1 - t} />; })}
        {puff(346, EX - 100, LY)}{puff(940, EX - 220, LY, 8)}
      </g></g>
    </svg>
    {beat > 0 && <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, transparent 45%, rgba(140,0,20,0.55) 100%)", opacity: beat, pointerEvents: "none" }} />}
    {f >= 186 && f < 918 && <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{[207, 740, 664, ...TAPS].map((t) => <Ripple key={t} x={t === 664 ? CK[0] : t >= 430 && t <= 478 ? 946 : 920} y={t === 664 ? CK[1] : t >= 430 && t <= 478 ? 1708 : 1740} f={f} at={t} r={120} />)}</svg>
      <Thumb x={tX} y={tY} press={press} />
    </>}
    {f >= 506 && f < 530 && <div style={{ position: "absolute", left: hS[0] - 260, top: hS[1] - 260, fontFamily: DISPLAY, fontWeight: 700, fontSize: 96, color: GOLD, opacity: 1 - sm(522, 530, f), transform: `rotate(-10deg) scale(${0.6 + 0.4 * bonkS})`, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>BONK</div>}
    <Glass f={f} flash={0} />
    <TopShade />
    <Txt f={cover ? 40 : f} top={210} lines={[{ t: "if you scroll,", at: -20, size: 92, out: cover ? 9999 : 150 }, { t: "he falls.", at: -20, gold: true, size: 110, out: cover ? 9999 : 150 }]} />
    {!cover && <>
      <Bubble text={"please.\ndon't."} x={hS[0] + 10} y={hS[1] - 110} o={fadeIn(f, 122, 6) * fadeOut(f, 184, 6)} size={60} />
      <Bubble text={"NO NO NO NO"} x={hS[0] - 20} y={hS[1] - 110} o={fadeIn(f, 212, 4) * fadeOut(f, 292, 6)} size={60} side={-1} />
      <Bubble text={"wait.\ni can be\nentertaining."} x={hS[0] + 10} y={hS[1] - 120} o={fadeIn(f, 358, 6) * fadeOut(f, 404, 6)} size={52} side={-1} />
      <Bubble text={"…that was\npart of it."} x={hS[0] + 10} y={hS[1] - 120} o={fadeIn(f, 534, 6) * fadeOut(f, 590, 6)} size={54} side={-1} />
      <Bubble text={"cookie?"} x={hS[0] + 10} y={hS[1] - 110} o={fadeIn(f, 614, 6) * fadeOut(f, 658, 6)} size={60} side={-1} />
      <Bubble text={"ok.\nno cookie."} x={hS[0] + 10} y={hS[1] - 110} o={fadeIn(f, 684, 6) * fadeOut(f, 730, 6)} size={56} side={-1} />
      <Bubble text={"you're still\nhere… right?"} x={hS[0] - 20} y={hS[1] - 110} o={fadeIn(f, 814, 8) * fadeOut(f, 872, 8)} size={42} side={-1} />
      <Bubble text={"…you stayed."} x={hS[0] + 10} y={hS[1] - 110} o={fadeIn(f, 1006, 6) * fadeOut(f, 1080, 6)} size={60} side={-1} />
      <Bubble text={"oh no—"} x={hS[0] - 10} y={hS[1] - 110} o={fadeIn(f, 1176, 4) * fadeOut(f, 1196, 3)} size={60} side={-1} />
      <Txt f={f} top={230} lines={[{ t: "he's holding on for you.", at: 784, size: 72, out: 900 }]} />
      <Txt f={f} top={230} lines={[{ t: "you watched till the end. 🫶", at: 1094, size: 64, gold: true, out: 1150 }]} />
    </>}
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
export const DontScrollCover: React.FC = () => <DontScroll still={820} cover />;
