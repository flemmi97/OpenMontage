import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame } from "remotion";
import { SCARF } from "./Characters";
import { Rig, runP, fallP, SITP, STAND, mixQ, walkAt, solve, armAt, toW, Bubble, Txt, useFonts, Grain, Vignette, sm, lerp, lv, add, io, pop, fadeIn, fadeOut, DISPLAY, GOLD,
  RoomBg, LockSign, Glass, Ripple, TopShade, CW0, FL, SP, EDGE, DOOR, HAIR_P, toS, camLerp, SPL, DEG } from "./Phone";
import type { Pose, Expr, V, Cam } from "./Phone";

// ================================================================ "trapped in your phone" — ep. 2: ride a notification out
export const PH2_T = 1300;
const W = 1080, H = 1920;
const X0 = 420;                                    // start spot
const XRU = 250;                                   // run-up spot
const BY = 110, BH = 230;                          // notification banner (screen): top, height
const GRIP_Y = 1220 + (BY + BH - 960) / CW0.k + 6; // world y of the hands while hanging
const HANG_Y = GRIP_Y + 470 * SP;                  // rig y while hanging
const J1 = 110, J2 = FL - HANG_Y;                  // jump heights: miss / grab
const GLXR = CW0.x + (W - EDGE - 6 - 540) / CW0.k; // world x of the right glass
const X_HR = GLXR - (solve(SPL).hc[0] + 40) * SP;  // rig x with the face flat on the right glass
const XG = 540;                                    // rig x at the grab
const N1 = 445, N2 = 612, GRAB = 662, SW0 = 742;   // notification 1, notification 2, grab, swipe start
const SWD = 22, OFF_MAX = 1300;
const swipeOff = (f: number) => (f < SW0 ? 0 : OFF_MAX * Math.min(1, (f - SW0) / SWD) ** 2);
const IMP = Math.ceil(SW0 + SWD * Math.sqrt(((X_HR - XG) * CW0.k) / OFF_MAX)); // face hits the right glass
const SL0 = IMP + 6, SL1 = SL0 + 46;               // slide down the glass
const XL2 = 745;                                   // spot next to the lock
const HANG: Pose = { hip: [0, -203], t: 0, tilt: 0, hF: [100, -470], hB: [-84, -470], elb: [1, -0.3], elbB: [-1, -0.3], fF: [14, 4], fB: [-10, -6] };
const HG = (br: number) => STAND({ hip: [0, -203 + br], hF: [16, -186], hB: [-2, -186] });
const arc = (p: Pose, k: number, a = 90): Pose => (k <= 0 || k >= 1 ? p : { ...p, hF: add(p.hF!, [a * Math.sin(Math.PI * k), 0]), hB: add(p.hB!, [-a * Math.sin(Math.PI * k), 0]), elb: [1, 0.2], elbB: [-1, 0.2] });
type St = { x: number; y: number; face: number; p: Pose; ex: Expr; sq: number; spl: number; rot: number };

const st2 = (f: number, n: number): St => {
  const br = Math.sin(f / 9) * 2.5;
  let x = X0, y = FL, face = 1, p: Pose = HG(br), ex: Expr = {}, sq = 0, spl = 0, rot = 0;
  if (f < 110) { // hook: looks up at the top of the screen, bouncing on his toes
    const toe = Math.abs(Math.sin(f / 5));
    p = STAND({ hip: [0, -203 - 6 * toe], t: -0.05, hF: [16, -186], hB: [-2, -186] }); y = FL;
    ex = { up: 1, grin: f > 30, smile: 0.5, brow: 0.4, look: 0.5 };
  } else if (f < 200) { // points up: "notifications come from outside your phone."
    const k = sm(112, 122, f) * (1 - sm(192, 200, f));
    p = mixQ(HG(br), STAND({ hip: [0, -203 + br], t: -0.02, hF: [126, -476], hB: [-2, -186], elb: [1, -0.2] }), k);
    ex = { up: 1, open: f > 120 && f < 186 ? 0.25 + 0.3 * Math.abs(Math.sin(f / 3)) : 0, brow: -0.1, look: 0.4 };
  } else if (f < 292) { // "so when the next one drops in…" — boxer bounce, fists ready
    const b = Math.abs(Math.sin(f / 4)), r0 = sm(200, 208, f) * (1 - sm(286, 292, f));
    p = mixQ(HG(br), STAND({ hip: [0, -203 - 8 * b], t: 0.12, hF: armAt(-0.7, 0.12, -203).h, hB: armAt(0.8, 0.12, -203).h, elb: armAt(-0.7, 0, 0).d, elbB: armAt(0.8, 0, 0).d }), r0);
    ex = { smile: 0.3, brow: 0.5, up: 0.6, open: f > 206 && f < 280 ? 0.2 + 0.25 * Math.abs(Math.sin(f / 3)) : 0 };
  } else if (f < 382) { // "…i grab it and ride it OUT." — little hop, grin
    const hop = f >= 300 && f < 312 ? Math.sin(Math.PI * (f - 300) / 12) : 0;
    y = FL - 40 * hop; sq = -0.08 * hop + (f >= 312 && f < 318 ? 0.1 * Math.sin(Math.PI * (f - 312) / 6) : 0);
    p = STAND({ hip: [0, -203 + br], hF: [16 + 40 * hop, -186 - 30 * hop], hB: [-2 - 40 * hop, -186 - 30 * hop], fF: [38, -20 * hop], fB: [-30, -20 * hop] });
    ex = { grin: true, brow: 0.3, up: 0.4 };
  } else if (f < 450) { // waiting, impatient toe taps
    const toe = Math.abs(Math.sin(f / 4));
    p = STAND({ hip: [0, -203 + br - 5 * toe], hF: [16, -186], hB: [-2, -186], fF: [38, -10 * toe] });
    ex = { up: 1, smile: 0.2, brow: -0.2, open: f > 386 && f < 430 ? 0.2 + 0.2 * Math.abs(Math.sin(f / 3)) : 0 };
    if (f >= 445) ex = { up: 1, open: 0.7, brow: 0.6 };
  } else if (f < 548) { // jump #1 — way too short
    const crouch = sm(450, 458, f) * (1 - sm(458, 461, f)), air = f >= 458 && f < 482 ? Math.sin(Math.PI * (f - 458) / 24) : 0;
    const land = f >= 482 && f < 492 ? Math.sin(Math.PI * (f - 482) / 10) : 0;
    y = FL - J1 * air;
    const reach = sm(456, 466, f) * (1 - sm(478, 490, f));
    const dh = 30 * crouch + 26 * land + br * (f > 492 ? 1 : 0), tt0 = 0.03 + 0.2 * (crouch + land);
    const base = STAND({ hip: [0, -203 + dh], t: tt0, fF: [22, -40 * air], fB: [-22, -30 * air], hF: [16 + 140 * Math.sin(tt0), -186 + dh], hB: [-2 + 140 * Math.sin(tt0), -186 + dh] });
    p = arc(mixQ(base, { ...HANG, hip: [0, -203], fF: [16, -30 * air], fB: [-14, -24 * air] }, reach), reach, 110);
    sq = 0.14 * land - 0.1 * (f >= 458 && f < 464 ? 1 - (f - 458) / 6 : 0);
    ex = f < 482 ? { up: 1, open: 0.5, brow: 0.7 } : f < 545 ? { up: 0.8, frown: 0.5, brow: -0.6, open: f > 494 && f < 530 ? 0.2 + 0.2 * Math.abs(Math.sin(f / 3)) : 0 } : { brow: -0.3, smile: 0.2 };
  } else if (f < 590) { // walks left for a run-up
    const w = walkAt(f, 548, 590, X0, XRU, 4, -1); x = w.x; face = -1; p = w.p; ex = { brow: 0.4, smile: 0.4 };
  } else if (f < 616) { // turns, scuffs like a bull
    x = XRU; face = 1; const c = sm(590, 596, f), sc = f > 598 ? Math.max(0, Math.sin((f - 598) / 6 * Math.PI)) : 0;
    p = STAND({ hip: [0, -203 + 28 * c], t: 0.03 + 0.32 * c, fF: [22, 0], fB: [-22 - 40 * sc, -6 * sc], hF: armAt(-0.75, 0.03 + 0.32 * c, -203 + 28 * c).h, hB: armAt(0.9, 0.03 + 0.32 * c, -203 + 28 * c).h, elb: armAt(-0.75, 0, 0).d, elbB: armAt(0.9, 0, 0).d });
    ex = { grin: f > 600, smile: 0.4, brow: 0.6, up: f >= N2 ? 0.6 : 0 }; sq = 0.06 * c;
  } else if (f < 640) { // sprint
    const u = (f - 616) / 24, D = 480 - XRU, d = D * (0.35 * u * u + 0.65 * u);
    x = XRU + d; p = runP(d / (4 * 62) + 0.25); ex = { grin: true, brow: 0.7 };
  } else if (f < GRAB) { // huge leap, arms up
    const u = (f - 640) / (GRAB - 640); x = lerp(480, XG, u); y = FL - J2 * Math.sin((Math.PI / 2) * u);
    const kk = io(Math.min(1, u * 1.6)); p = arc(mixQ(runP((480 - XRU) / (4 * 62) + 0.25), { ...HANG, fF: [20, -10], fB: [-30, -30] }, kk), kk, 120);
    sq = -0.1 * (1 - u); ex = { grin: true, brow: 0.8, up: 1 };
  } else if (f < IMP) { // hangs on the notification; the thumb swipes it away
    x = XG + swipeOff(f) / CW0.k; y = HANG_Y;
    const t = f - GRAB, kick = Math.sin(f / 3.5);
    p = { ...HANG, fF: [14 + 10 * kick, 4 - 8 * Math.max(0, kick)], fB: [-10 - 10 * kick, -6 - 8 * Math.max(0, -kick)] };
    rot = f < SW0 ? -0.32 * Math.exp(-t / 22) * Math.cos(t / 6.5) : 0.42 * sm(SW0, SW0 + 6, f);
    ex = f < SW0 - 6 ? { grin: true, brow: 0.6, up: 0.5 } : { open: 0.9, brow: 0.9, sweat: 0.6 };
  } else if (f < SL0) { // SPLAT on the right glass (hit-stop)
    x = X_HR; y = HANG_Y; p = SPL; spl = 1; ex = { closed: true, open: 0.6 };
  } else if (f < SL1) { // squeaky slide down the glass
    x = X_HR; const u = (f - SL0) / (SL1 - SL0); y = HANG_Y + (FL - HANG_Y) * u ** 1.6; p = SPL; spl = 0.75; ex = { closed: true, open: 0.35 };
  } else if (f < SL1 + 46) { // plank fall backwards, bounce, lie there
    x = X_HR; const u = Math.min(1, (f - SL1) / 18), th = (Math.PI / 2) * u * u;
    p = fallP(th, f, sm(SL1 + 20, SL1 + 28, f));
    if (f < SL1 + 6) { const k = io((f - SL1) / 6); p = { ...p, hF: lv(SPL.hF!, p.hF!, k), hB: lv(SPL.hB!, p.hB!, k) }; }
    if (f >= SL1 + 18 && f < SL1 + 26) p = { ...p, hip: [p.hip[0], p.hip[1] - 12 * Math.sin(Math.PI * (f - SL1 - 18) / 8)] };
    spl = f < SL1 + 6 ? 0.75 * (1 - (f - SL1) / 6) : 0;
    ex = { closed: true, frown: 0.6 };
  } else if (f < 935) { // sits up, rubs his head, glares: "…seriously?"
    x = X_HR; const a = SL1 + 46, k = io(sm(a, a + 18, f));
    p = mixQ(fallP(Math.PI / 2, f, 1), SITP, k);
    if (f >= a + 16 && f < 880) { const hc = solve(p).hc; p = { ...p, hB: add(hc, [-6 + 10 * Math.sin(f / 1.8), -52]), elb: [-1, -0.3] }; }
    if (f >= 880) p = { ...p, hip: [p.hip[0], p.hip[1] + br * 0.5] };
    ex = f < a + 10 ? { closed: true, frown: 0.6 } : f < 880 ? { frown: 0.7, brow: -0.6, tired: 0.5 } : { frown: 0.6, brow: -1, tired: 0.3, look: 0.2, open: f < 920 ? 0.2 + 0.25 * Math.abs(Math.sin(f / 3)) : 0 };
  } else if (f < 968) { // gets up
    x = X_HR; const k = io(sm(935, 957, f)), stand = STAND({ fF: [20, 0], fB: [-30, 0], hip: [0, -203 + br] });
    p = mixQ(SITP, stand, k); p = { ...p, t: p.t + 0.5 * Math.sin(Math.PI * k), fB: [lerp(0, -30, k), -20 * Math.sin(Math.PI * k)], hF: lv([-215, -8], [16, -186], k), hB: lv([-230, -8], [-2, -186], k) };
    ex = { frown: 0.5, brow: -0.6, tired: 0.3 };
  } else if (f < 1000) { // walks to the lock
    const w = walkAt(f, 968, 1000, X_HR, XL2, 3, -1); x = w.x; face = -1; p = w.p; ex = { frown: 0.3, brow: -0.3 };
  } else if (f < 1168) { // reads the counter
    x = XL2; face = -1;
    const shock = f >= 1003 && f < 1015 ? Math.sin(Math.PI * (f - 1003) / 12) : 0;
    y = FL - 30 * shock; sq = -0.06 * shock;
    const talk1 = f > 1008 && f < 1080, talk2 = f > 1094 && f < 1160;
    if (n < 10) { // tiktok: it went DOWN
      const stomp = f >= 1094 && f < 1130 ? Math.max(0, Math.sin((f - 1094) / 6 * Math.PI)) : 0, s2 = f >= 1094 && f < 1130 ? Math.floor((f - 1094) / 6) % 2 : 0;
      p = STAND({ hip: [0, -203 + br + 10 * stomp], t: 0.06, hF: [34, -188], hB: [-18, -188], fF: [38, s2 ? -26 * stomp : 0], fB: [-30, s2 ? 0 : -26 * stomp] });
      ex = f < 1090 ? { open: talk1 ? 0.4 + 0.35 * Math.abs(Math.sin(f / 3)) : 0.6, brow: 0.8, look: 0.6 } : { frown: 0.9, brow: -1, open: talk2 ? 0.3 + 0.3 * Math.abs(Math.sin(f / 3)) : 0, look: 0.3, sweat: 0.4 };
      sq += 0.05 * stomp;
    } else { // youtube: progress!
      const point = sm(1094, 1104, f);
      p = mixQ(STAND({ hip: [0, -203 + br], hF: [16, -186], hB: [-2, -186] }), STAND({ hip: [0, -203 + br], t: 0.04, hF: [158 + 10 * Math.sin(f / 2.6) * (f < 1140 ? 1 : 0), -268], hB: [-2, -186], elb: [-0.2, 1] }), point);
      ex = f < 1090 ? { open: talk1 ? 0.4 + 0.3 * Math.abs(Math.sin(f / 3)) : 0.6, brow: 0.8, look: 0.6 } : { grin: !talk2, smile: 0.7, brow: 0.3, open: talk2 ? 0.25 + 0.3 * Math.abs(Math.sin(f / 3)) : 0, look: 0.5 };
    }
  } else { // turns to you, points down at the comments
    x = XL2; face = 1; const k = sm(1172, 1182, f), jab = f > 1182 ? Math.max(0, Math.sin((f - 1182) / 2.8)) * (f < 1240 ? 1 : 0) : 0;
    p = mixQ(HG(br), STAND({ hip: [0, -203 + br], t: 0.05, hF: [150 + 10 * jab, -236 + 8 * jab], hB: [-2, -186], elb: [-0.2, 1] }), k);
    ex = { smile: 0.6, brow: 0.2, look: 0.6, grin: f > 1240 };
  }
  return { x, y, face, p, ex, sq, spl, rot };
};

// ---------- notification card (screen space)
type Card = { app: string; title: string; body: string; icon: "msg" | "time" };
const NOTI1: Card = { app: "messages", title: "mom", body: "call me when you see this.", icon: "msg" };
const NOTI2: Card = { app: "screen time", title: "weekly report 📈", body: "7h 12m a day. up 34%.", icon: "time" };
const Banner: React.FC<{ c: Card; top: number; dx?: number; s?: number }> = ({ c, top, dx = 0, s = 1 }) => (
  <div style={{ position: "absolute", left: 40 + dx, width: W - 80, top, height: BH, transform: `scale(${s})`, borderRadius: 44, padding: "0 30px", boxSizing: "border-box", background: "rgba(245,247,255,0.95)", boxShadow: "0 18px 50px rgba(0,0,0,0.55)", display: "flex", gap: 24, alignItems: "center" }}>
    <svg width={104} height={104} viewBox="0 0 104 104" style={{ flexShrink: 0 }}>
      {c.icon === "msg" ? <g><rect width={104} height={104} rx={26} fill="#2FB45A" /><path d="M24 30 h56 a10 10 0 0 1 10 10 v24 a10 10 0 0 1 -10 10 h-30 l-16 14 v-14 h-10 a10 10 0 0 1 -10 -10 v-24 a10 10 0 0 1 10 -10 Z" fill="#fff" /></g>
        : <g><rect width={104} height={104} rx={26} fill="#6E44D8" /><path d="M32 22 h40 M32 82 h40 M36 24 q0 22 16 28 q-16 6 -16 28 M68 24 q0 22 -16 28 q16 6 16 28" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /><path d="M42 74 q10 -10 20 0 Z" fill="#FFD25A" /></g>}
    </svg>
    <div style={{ flex: 1, fontFamily: DISPLAY, color: "#141A30" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 600, opacity: 0.55 }}><span>{c.app}</span><span>now</span></div>
      <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.15 }}>{c.title}</div>
      <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.2, opacity: 0.82 }}>{c.body}</div>
    </div>
  </div>
);
const dropK = (f: number, at: number) => (f < at ? 0 : Math.min(1, spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 130 } })));
// YOUR thumb, coming in from the right edge (outside the glass, slightly out of focus)
const Thumb: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <g transform={`translate(${x},${y + 6 * press}) rotate(-8) scale(${1 - 0.03 * press})`} style={{ filter: "blur(1.2px) drop-shadow(0 24px 30px rgba(0,0,0,0.5))" }}>
      <path d="M0 0 C0 -78 70 -96 150 -96 L900 -110 L900 110 L150 96 C70 96 0 78 0 0 Z" fill="#EDB993" />
      <path d="M14 0 C14 -58 60 -74 118 -74 L210 -72 C240 -70 250 -50 250 0 C250 50 240 70 210 72 L118 74 C60 74 14 58 14 0 Z" fill="#F7D9C6" stroke="#D99E7E" strokeWidth={4} />
      <path d="M40 -20 C90 -34 150 -34 200 -22 M40 10 C90 0 150 0 200 12" stroke="#E7BBA0" strokeWidth={3} fill="none" opacity={0.7} />
      <path d="M300 -60 Q330 0 300 60" stroke="#D69A78" strokeWidth={6} fill="none" opacity={0.6} />
      <path d="M150 -96 C120 -60 120 60 150 96" stroke="#000" strokeOpacity={0.06} strokeWidth={40} fill="none" />
    </g>
  </svg>
);

export const PhoneEp2: React.FC<{ n: number; still?: number }> = ({ n, still }) => {
  useFonts();
  const fr = useCurrentFrame(), f = still ?? fr;
  const S0t = st2(f, n), S1t = st2(f - 1, n);
  const { x, y, face, p, ex, sq, spl, rot } = S0t;
  const wind = face === S1t.face ? ((x - S1t.x) * face) / 14 + Math.max(0, (S1t.y - y)) / 30 : 0;
  const cam: Cam = camLerp(f, [[0, CW0], [966, CW0], [1000, { k: 1.8, x: 640, y: 1270 }], [1166, { k: 1.8, x: 640, y: 1270 }], [1196, { k: 1.5, x: 600, y: 1220 }]]);
  // banners
  const k1 = dropK(f, N1), up1 = sm(545, 562, f), k2 = dropK(f, N2), off = swipeOff(f);
  const top1 = -260 + (BY + 260) * k1 - 400 * up1, top2 = -260 + (BY + 260) * k2;
  // thumb
  const tIn = sm(718, 736, f), press = sm(736, 740, f) * (1 - sm(744, 750, f));
  const thumbX = lerp(1300, 300, tIn) + off, thumbOn = f >= 712 && thumbX < 1400;
  // fx
  const shake = (f >= IMP && f < IMP + 14 ? 18 * (1 - (f - IMP) / 14) : 0) + (f >= SL1 + 18 && f < SL1 + 26 ? 8 * (1 - (f - SL1 - 18) / 8) : 0) + (f >= GRAB && f < GRAB + 5 ? 4 : 0);
  const sx = shake * (random(`sx${f}`) - 0.5) * 2, sy = shake * (random(`sy${f}`) - 0.5) * 2;
  const hcL = solve(p).hc, hW = toW(x, y, SP, face, hcL), hS = toS(cam, hW);
  const gripW: V = [x + face * SP * 8, y - 470 * SP];
  const xf = spl > 0 ? `translate(${GLXR},${y - 407}) scale(${1 - 0.16 * spl},${1 + 0.05 * spl}) translate(${-GLXR},${-(y - 407)})` : `translate(${x},${y}) scale(${1 + 0.5 * sq},${1 - sq}) translate(${-x},${-y})`;
  const rotT = rot !== 0 ? `rotate(${rot / DEG} ${gripW[0]} ${gripW[1]})` : "";
  const doorOpen = 0.08 + 0.4 * Math.min(1, n / 100);
  const runSp = f >= 616 && f < 640 ? sm(616, 624, f) : 0;
  const puff = (at: number, px: number, py: number, nn = 5) => f >= at && f < at + 22 ? [...Array(nn)].map((_, i) => { const t = (f - at) / 22, a = Math.PI * (0.1 + 0.8 * i / (nn - 1));
    return <circle key={`${at}-${i}`} cx={px - Math.cos(a) * 90 * t} cy={py - Math.sin(a) * 34 * t - 6} r={12 + 22 * t} fill="#AFC0F0" opacity={0.35 * (1 - t)} />; }) : null;
  const tt = n < 10;
  const impS = toS(cam, [GLXR, HANG_Y - 407]), faceS = toS(cam, [GLXR, y - 407]);
  const camT = `translate(540,960) scale(${cam.k}) translate(${-cam.x},${-cam.y})`;
  // the plan overlay
  const ghost = sm(204, 214, f) * (1 - sm(374, 384, f)), outArrow = sm(296, 306, f) * (1 - sm(374, 384, f)), edgeGlow = sm(116, 126, f) * (1 - sm(196, 206, f));
  return (<AbsoluteFill style={{ background: "#121A38", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={camT}>
          <RoomBg f={f} light={1} doorOpen={doorOpen} />
          <g><ellipse cx={DOOR.x + DOOR.w / 2 - 20} cy={FL} rx={220} ry={30} fill="#FFF4C8" opacity={0.25} style={{ filter: "blur(10px)" }} /><rect x={DOOR.x + DOOR.w / 2 - DOOR.w * 0.22 * (doorOpen / 0.25) - 4} y={DOOR.top} width={8} height={FL - DOOR.top} fill="#FFFBE8" style={{ filter: "drop-shadow(0 0 14px #FFE9A0)" }} /></g>
          <LockSign f={f} n={n} light={1} shake={0} bump={f >= 1000 && f < 1020 ? Math.exp(-(f - 1000) / 6) : 0} />
          {runSp > 0 && [0, 1, 2, 3].map((i) => <line key={i} x1={x - 70 - i * 14} y1={FL - 110 - i * 70} x2={x - 200 - i * 40 - 60 * random(`ln${i}${f}`)} y2={FL - 110 - i * 70} stroke="#CFE0FF" strokeWidth={6} strokeLinecap="round" opacity={0.35 * runSp} />)}
          {puff(482, X0, FL)}{puff(616, XRU, FL)}{puff(SL1 + 18, X_HR - 260, FL, 7)}
        </g>
      </svg>
      {/* notifications live on the screen layer, between the room and him */}
      {f >= N1 && top1 > -250 && <Banner c={NOTI1} top={top1} />}
      {f >= N2 && off < 1250 && <Banner c={NOTI2} top={top2 + (press > 0 ? 6 * press : 0)} dx={off} />}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={camT}>
          <g transform={rotT}><g transform={xf}><Rig x={x} y={y} s={SP} face={face} f={f} p={p} ex={ex} helmet={false} hair={HAIR_P} shadow={y < FL - 5 ? 0.3 : 1} wind={wind} /></g></g>
          {f >= SL1 + 22 && f < 900 && [0, 1, 2].map((i) => { const a = f / 6 + i * 2.09, o = Math.min(1, (f - SL1 - 22) / 6) * (1 - sm(888, 900, f));
            return <path key={i} transform={`translate(${hW[0] + Math.cos(a) * 70},${hW[1] - (f < SL1 + 46 ? 80 : 60) + Math.sin(a) * 22}) scale(${0.8 + 0.2 * Math.sin(a)})`} d="M0 -16 L5 -5 L16 -4 L7 3 L10 15 L0 8 L-10 15 L-7 3 L-16 -4 L-5 -5 Z" fill={GOLD} stroke="#5A3A06" strokeWidth={2.5} opacity={o} />; })}
        </g>
      </svg>
    </AbsoluteFill>
    {/* things ON the glass */}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {f >= IMP && f < 960 && <path d={`M${W - EDGE - 8} ${impS[1] - 30} L${W - EDGE - 8} ${Math.max(impS[1], faceS[1]) + 30}`} stroke="#DCEBFF" strokeWidth={46} strokeLinecap="round" opacity={0.12 * (1 - sm(930, 960, f))} style={{ filter: "blur(6px)" }} />}
      <Ripple x={W - EDGE - 10} y={impS[1]} f={f} at={IMP} r={220} />
      {f >= IMP && f < IMP + 6 && <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" opacity={0.18 * (1 - (f - IMP) / 6)} />}
      {edgeGlow > 0 && <rect x={EDGE + 200} y={EDGE - 4} width={W - 2 * EDGE - 400} height={22} rx={11} fill="#BFE0FF" opacity={edgeGlow * (0.4 + 0.25 * Math.sin(f / 3))} style={{ filter: "blur(6px)" }} />}
      {ghost > 0 && <g opacity={ghost}>
        <rect x={40} y={BY} width={W - 80} height={BH} rx={44} fill="rgba(191,224,255,0.08)" stroke="#BFE0FF" strokeWidth={6} strokeDasharray="26 18" strokeDashoffset={-f * 2} />
        <text x={W / 2} y={BY + BH / 2 + 30} textAnchor="middle" fontSize={84} opacity={0.9}>🔔</text>
        <path d={`M${hS[0] + 60} ${hS[1] - 90} Q${hS[0] + 150} ${(hS[1] + BY + BH) / 2} ${hS[0] + 170} ${BY + BH + 16}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeDasharray="22 18" strokeDashoffset={-f * 3} strokeLinecap="round" />
      </g>}
      {outArrow > 0 && <g opacity={outArrow}>
        <path d={`M${W / 2 + 300} ${BY - 10} L${W / 2 + 300} ${-40}`} stroke={GOLD} strokeWidth={10} strokeDasharray="22 16" strokeDashoffset={f * 3} strokeLinecap="round" />
        <path d={`M${W / 2 + 270} 40 L${W / 2 + 300} 6 L${W / 2 + 330} 40`} stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={W / 2 + 200} y={84} textAnchor="end" fontFamily={DISPLAY} fontWeight={700} fontSize={56} fill={GOLD} style={{ filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.8))" }}>OUT 🔓</text>
      </g>}
    </svg>
    <Glass f={f} flash={f >= IMP && f < IMP + 16 ? 1 - (f - IMP) / 16 : 0} />
    {thumbOn && <Thumb x={thumbX} y={BY + 90} press={press} />}
    {f >= 742 && f < 762 && <div style={{ position: "absolute", left: 90, top: 400, fontFamily: DISPLAY, fontWeight: 700, fontSize: 78, color: "#FFFFFF", opacity: 1 - sm(754, 762, f), transform: `rotate(-6deg) translateX(${(f - 742) * 10}px)`, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>swipe</div>}
    {f >= IMP && f < IMP + 26 && <div style={{ position: "absolute", left: 560, top: impS[1] - 40, fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, color: GOLD, opacity: 1 - sm(IMP + 18, IMP + 26, f), transform: `rotate(8deg) scale(${0.6 + 0.4 * pop(f, IMP, 6)})`, textShadow: "0 6px 20px rgba(0,0,0,0.9)" }}>SPLAT</div>}
    {f >= SL0 + 4 && f < SL1 && <div style={{ position: "absolute", left: 300, top: faceS[1] + 70, fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: "#FFFFFF", opacity: 0.9 * (1 - sm(SL1 - 8, SL1, f)), transform: `rotate(${-8 + 4 * Math.sin(f)}deg)`, textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>squeeeak</div>}
    <TopShade />
    <Txt f={f} top={230} lines={[{ t: "he's stuck inside your phone.", at: -20, size: 58, out: 124 }, { t: "escape attempt #2:", at: -20, size: 70, out: 124 }, { t: "ride a notification out.", at: -20, gold: true, size: 76, out: 124 }]} />
    <Bubble text={"notifications come\nfrom outside."} x={hS[0] + 30} y={hS[1] - 110} o={fadeIn(f, 128, 6) * fadeOut(f, 196, 6)} size={46} />
    <Bubble text={"when the next\none drops…"} x={hS[0] + 30} y={hS[1] - 110} o={fadeIn(f, 206, 6) * fadeOut(f, 288, 6)} size={48} />
    <Bubble text={"…i grab it.\nand i'm OUT."} x={hS[0] + 30} y={hS[1] - 120} o={fadeIn(f, 296, 6) * fadeOut(f, 378, 6)} size={54} />
    <Bubble text={"any second…"} x={hS[0] + 30} y={hS[1] - 110} o={fadeIn(f, 386, 6) * fadeOut(f, 440, 6)} size={48} />
    <Bubble text={"too high…"} x={hS[0] + 30} y={hS[1] - 110} o={fadeIn(f, 494, 6) * fadeOut(f, 546, 6)} size={52} />
    <Bubble text={"GOT IT!!"} x={hS[0] + 100} y={hS[1] + 60} o={fadeIn(f, 668, 5) * fadeOut(f, 724, 6)} size={60} />
    <Txt f={f} top={230} lines={[{ t: "❌ failed", at: SL1 + 2, size: 70, out: 935 }, { t: "you swiped it away.", at: SL1 + 2, gold: true, size: 78, out: 935 }]} />
    <Bubble text={"…seriously?"} x={hS[0] - 60} y={hS[1] - 90} o={fadeIn(f, 882, 6) * fadeOut(f, 933, 6)} size={56} side={-1} />
    <Bubble text={tt ? "8?? it was 9\nyesterday." : `${n}?! you guys\nactually came.`} x={hS[0] - 30} y={hS[1] - 120} o={fadeIn(f, 1006, 6) * fadeOut(f, 1084, 6)} size={52} side={-1} />
    <Bubble text={tt ? "who unfollowed?? 😤" : `${100 - n} more.\nthen freedom.`} x={hS[0] - 30} y={hS[1] - 120} o={fadeIn(f, 1092, 6) * fadeOut(f, 1164, 6)} size={56} side={-1} />
    <Txt f={f} top={230} lines={[{ t: "how should he escape next? 👇", at: 1172, size: 62 }, { t: "best comment = attempt #3", at: 1180, gold: true, size: 74 }, { t: "follow if you want to see it.", at: 1204, size: 58 }]} />
    <Grain f={f} /><Vignette />
  </AbsoluteFill>);
};
export const PhoneEp2TT: React.FC = () => <PhoneEp2 n={8} />;
export const PhoneEp2YT: React.FC = () => <PhoneEp2 n={57} />;
export const PhoneEp2CoverTT: React.FC = () => <PhoneEp2 n={8} still={20} />;
export const PhoneEp2CoverYT: React.FC = () => <PhoneEp2 n={57} still={20} />;
export { SCARF as _S };
