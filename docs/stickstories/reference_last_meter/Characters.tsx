import React from "react";

// Adult line-art characters (same family as design A, more mature proportions) + signature scarf/collar.
export const CREAM = "#F1E8D6", SKIN = "#F6F1E7", INKD = "#141A2A", SCARF = "#C8423B", HAIR = "#4A4256";
const GLOW = "drop-shadow(0 0 8px rgba(255,190,110,0.35))";

const leg = (hx: number, hy: number, th: number, bend: number, L1 = 104, L2 = 100) => {
  const kx = hx + Math.sin(th) * L1, ky = hy + Math.cos(th) * L1;
  const sh = th - bend; const fx = kx + Math.sin(sh) * L2, fy = ky + Math.cos(sh) * L2;
  return { kx, ky, fx, fy };
};

// Person: feet at (0,0), ~470 units tall. walk = 0..1 (blend), speed via f.
// hand position (person-local) for given upper/fore-arm angles (0 = hanging down, + = forward)
export const armHand = (a1: number, a2: number, bob = 0) => {
  const ex = 4 + Math.sin(a1) * 78, ey = -340 + bob + Math.cos(a1) * 78;
  return { ex, ey, hx: ex + Math.sin(a2) * 70, hy: ey + Math.cos(a2) * 70 };
};
export const AdultPerson: React.FC<{ x: number; y: number; s: number; f: number; walk?: number; face?: number; smile?: number; look?: number; armUp?: number; phone?: number; tilt?: number; shadow?: number;
  arm?: [number, number]; hold?: "phone" | "ball" | "film" | "mic" | "rocket"; holdK?: number; holdRot?: number; sit?: number; headK?: number; bun?: boolean; glasses?: boolean; hold2?: "suitcase" | "book"; backArm?: [number, number]; eyesClosed?: boolean; sing?: number; tired?: number; frown?: number; bend?: number; thumb?: boolean; grin?: boolean; scarf?: boolean; hair?: string; glowTint?: string; flash?: number }> =
  ({ x, y, s, f, walk = 0, face = 1, smile = 0.4, look = 0, armUp = 0, phone = 0, tilt = 0, shadow = 0, arm: armOverride, hold, holdK = 1, thumb = false, grin = false, scarf = true, hair = HAIR, glowTint, flash = 0, backArm, eyesClosed = false, sing = 0, tired = 0, frown = 0, bend = 0, sit = 0, headK = 1, holdRot = -15, bun = false, glasses = false, hold2 }) => {
  const p = (f / 30) * Math.PI * 2 * 0.95;           // ~0.95 strides per second
  const sw = walk;
  let thA = Math.sin(p) * 0.42 * sw - 0.07 * (1 - sw), thB = Math.sin(p + Math.PI) * 0.42 * sw + 0.07 * (1 - sw);
  let bendA = Math.max(0, Math.sin(p + 0.9)) * 0.75 * sw, bendB = Math.max(0, Math.sin(p + Math.PI + 0.9)) * 0.75 * sw;
  if (sit > 0) { thA += (1.42 - thA) * sit; thB += (1.48 - thB) * sit; bendA += (1.42 - bendA) * sit; bendB += (1.48 - bendB) * sit; }
  const bob = -Math.abs(Math.cos(p)) * 7 * sw;
  const hip = { x: 0, y: -205 + bob }, neck = { x: 6, y: -362 + bob }, sh = { x: 4, y: -340 + bob };
  const A = leg(hip.x - 6, hip.y, thA, bendA), B = leg(hip.x + 6, hip.y, thB, bendB);
  // arms swing OPPOSITE to the leg on the same side (far arm vs far leg A, near arm vs near leg B)
  const armSw = Math.sin(p) * 0.45 * sw;
  const swingArm = (swing: number) => { const a1 = swing + 0.06; return [a1, a1 + 0.25 + Math.max(0, swing) * 0.7] as [number, number]; };
  const [b1, b2] = backArm ?? swingArm(-armSw);
  const [f1, f2] = thumb ? [1.25, 3.0] as [number, number] : armOverride ?? (armUp > 0 ? [0.06 - armUp * 2.4, 0.31 - armUp * 2.7] : swingArm(armSw));
  const aBack = armHand(b1, b2, bob), aFront = armHand(f1, f2, bob);
  const blink = ((f + 60) % 130) < 4 ? 0.15 : 1;
  // keep the planted foot on the ground (no floating while knees bend)
  const plant = -Math.max(A.fy, B.fy);
  const st = { stroke: CREAM, strokeWidth: 11, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      {shadow > 0 && <ellipse cx={-60} cy={4} rx={150} ry={14} fill="#000" opacity={0.35 * shadow} transform="skewX(-35)" />}
      <g style={{ filter: GLOW }} transform={`translate(0,${plant})`}>
        {/* back limbs slightly dimmer for depth */}
        <path d={`M${hip.x - 6} ${hip.y} L${A.kx} ${A.ky} L${A.fx} ${A.fy} l16 0`} {...st} stroke="#CFC5B2" />
        <g transform={`rotate(${bend} ${hip.x} ${hip.y})`}><path d={`M${sh.x} ${sh.y} L${aBack.ex} ${aBack.ey} L${aBack.hx} ${aBack.hy}`} {...st} stroke="#CFC5B2" /></g>
        <g transform={`rotate(${bend} ${hip.x} ${hip.y})`}><path d={`M${hip.x} ${hip.y} Q${hip.x + 8} ${hip.y - 70} ${sh.x} ${sh.y} L${neck.x} ${neck.y}`} {...st} strokeWidth={13} /></g>
        <path d={`M${hip.x + 6} ${hip.y} L${B.kx} ${B.ky} L${B.fx} ${B.fy} l16 0`} {...st} />
        <g transform={`rotate(${bend} ${hip.x} ${hip.y})`}>
        <path d={`M${sh.x} ${sh.y} L${aFront.ex} ${aFront.ey} L${aFront.hx} ${aFront.hy}`} {...st} />
        {hold === "phone" && holdK > 0.02 && (
          <g transform={`translate(${aFront.hx},${aFront.hy - 8}) rotate(-18) scale(${holdK})`}>
            <rect x={-15} y={-30} width={30} height={52} rx={7} fill="#1A2233" stroke="#0B1018" strokeWidth={3} />
            <rect x={-11} y={-25} width={22} height={40} rx={3} fill="#9FD0FF" />
            <rect x={-7} y={-19} width={14} height={4} rx={2} fill="#E8F4FF" opacity={0.8} />
            <rect x={-7} y={-11} width={10} height={4} rx={2} fill="#E8F4FF" opacity={0.6} />
          </g>
        )}
        {hold === "film" && (
          <g transform={`translate(${aFront.hx + 6},${aFront.hy - 18})`}>
            <rect x={-18} y={-30} width={36} height={60} rx={7} fill="#1A2233" stroke="#0B1018" strokeWidth={3} />
            <rect x={-14} y={-25} width={28} height={50} rx={3} fill="#3B2A4A" />
            <rect x={-14} y={-2} width={28} height={27} rx={2} fill="#E8875A" />
            <circle cx={0} cy={-1} r={7} fill="#FFD27A" />
            <circle cx={8} cy={-19} r={3} fill="#FF3B3B" />
            {flash > 0 && <circle cx={0} cy={0} r={60 * flash} fill="#FFFFFF" opacity={0.8 * flash} />}
          </g>
        )}
        {hold === "mic" && (
          <g transform={`translate(${aFront.hx},${aFront.hy}) rotate(-35)`}>
            <rect x={-5} y={-4} width={10} height={36} rx={4} fill="#2A2F3A" />
            <circle cx={0} cy={-10} r={11} fill="#59606E" stroke="#1B1F27" strokeWidth={3} />
          </g>
        )}
        {hold2 === "suitcase" && <g transform={`translate(${aFront.hx},${aFront.hy})`}><path d="M-10 0 L-10 -10 L10 -10 L10 0" stroke="#3A2E2A" strokeWidth={5} fill="none" /><rect x={-38} y={0} width={76} height={58} rx={8} fill="#B5543E" stroke="#6E2F22" strokeWidth={5} /><path d="M-38 24 H38" stroke="#6E2F22" strokeWidth={4} /></g>}
        {hold2 === "book" && <g transform={`translate(${aFront.hx},${aFront.hy - 10}) rotate(-12)`}><rect x={-34} y={-26} width={68} height={48} rx={4} fill="#5A7FC8" stroke="#2E4A86" strokeWidth={4} /><path d="M0 -26 V22" stroke="#F4F1E8" strokeWidth={4} /></g>}
        {hold === "rocket" && holdK > 0.02 && (
          <g transform={`translate(${aFront.hx},${aFront.hy}) rotate(${holdRot}) scale(${holdK})`}>
            <path d="M-14 18 L-30 40 L-12 34 Z M14 18 L30 40 L12 34 Z" fill={SCARF} stroke="#7A2622" strokeWidth={3} strokeLinejoin="round" />
            <path d="M0 -66 Q20 -36 16 30 L-16 30 Q-20 -36 0 -66 Z" fill="#F3EEE2" stroke="#BDB29A" strokeWidth={4} strokeLinejoin="round" />
            <path d="M-17 4 L17 4" stroke={SCARF} strokeWidth={7} />
            <circle cx={0} cy={-22} r={8} fill="#7FB7E8" stroke="#BDB29A" strokeWidth={3} />
          </g>
        )}
        {hold === "ball" && holdK > 0.02 && <circle cx={aFront.hx + 4} cy={aFront.hy - 6} r={15 * holdK} fill="#E8D35A" stroke="#141A2A" strokeWidth={3} />}
        {thumb ? (
          <g transform={`translate(${aFront.hx},${aFront.hy})`}>
            <rect x={-13} y={-6} width={26} height={24} rx={9} fill={SKIN} stroke={CREAM} strokeWidth={4} />
            <path d="M-6 -4 L-6 -24 Q-6 -31 1 -30 Q6 -29 5 -22 L4 -6" fill={SKIN} stroke={CREAM} strokeWidth={4} strokeLinejoin="round" />
            <path d="M-11 4 L11 4 M-11 11 L11 11" stroke="#CFC5B2" strokeWidth={2.5} strokeLinecap="round" />
          </g>
        ) : <circle cx={aFront.hx} cy={aFront.hy} r={7} fill={CREAM} />}
        {/* scarf — the signature detail */}
        {scarf && <path d={`M${neck.x - 18} ${neck.y + 10} Q${neck.x} ${neck.y + 24} ${neck.x + 20} ${neck.y + 8}`} stroke={SCARF} strokeWidth={14} fill="none" strokeLinecap="round" />}
        {scarf && <path d={`M${neck.x - 10} ${neck.y + 16} Q${neck.x - 26 - sw * 10 * Math.sin(p * 0.5)} ${neck.y + 50} ${neck.x - 30 - sw * 14} ${neck.y + 80}`} stroke={SCARF} strokeWidth={12} fill="none" strokeLinecap="round" />}
        {/* head */}
        <g transform={`rotate(${tilt} ${neck.x} ${neck.y}) translate(${neck.x} ${neck.y}) scale(${headK}) translate(${-neck.x} ${-neck.y})`}>
          <ellipse cx={neck.x + 4} cy={neck.y - 46} rx={40} ry={46} fill={SKIN} stroke={CREAM} strokeWidth={5} />
          <path d={`M${neck.x - 36} ${neck.y - 58} Q${neck.x - 30} ${neck.y - 98} ${neck.x + 8} ${neck.y - 94} Q${neck.x + 40} ${neck.y - 92} ${neck.x + 44} ${neck.y - 62} Q${neck.x + 18} ${neck.y - 78} ${neck.x - 36} ${neck.y - 58} Z`} fill={hair} />
          {bun && <circle cx={neck.x - 38} cy={neck.y - 84} r={19} fill={hair} />}
          {[-1, 1].map((k) => (
            <g key={k}>
              {eyesClosed ? <path d={`M${neck.x + 6 + k * 15 - 7} ${neck.y - 47} Q${neck.x + 6 + k * 15} ${neck.y - 40} ${neck.x + 6 + k * 15 + 7} ${neck.y - 47}`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
                : <ellipse cx={neck.x + 6 + k * 15 + look * 3} cy={neck.y - 46} rx={4.5} ry={6 * blink} fill={INKD} />}
              <path d={`M${neck.x + 6 + k * 15 - 7} ${neck.y - 59 + (k > 0 ? 0 : 1)} L${neck.x + 6 + k * 15 + 7} ${neck.y - 60}`} stroke={INKD} strokeWidth={3.5} strokeLinecap="round" />
            </g>
          ))}
          {tired > 0 && [-1, 1].map((k) => <path key={`bag${k}`} d={`M${neck.x + 6 + k * 15 - 8} ${neck.y - 36} Q${neck.x + 6 + k * 15} ${neck.y - 31} ${neck.x + 6 + k * 15 + 8} ${neck.y - 36}`} stroke="#7B6A9E" strokeWidth={2 + 2.5 * tired} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * tired} />)}
          {frown > 0.05 && !(sing > 0.05) ? (
            <path d={`M${neck.x - 2} ${neck.y - 20} Q${neck.x + 8} ${neck.y - 20 - 8 * frown} ${neck.x + 18} ${neck.y - 20}`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          ) : sing > 0.05 ? (
            <ellipse cx={neck.x + 9} cy={neck.y - 22} rx={9 + 3 * sing} ry={3 + 10 * sing} fill="#5B1E25" stroke={INKD} strokeWidth={3.5} />
          ) : grin ? (
            <g>
              <path d={`M${neck.x - 8} ${neck.y - 28} Q${neck.x + 8} ${neck.y - 4} ${neck.x + 26} ${neck.y - 28} Z`} fill="#fff" stroke={INKD} strokeWidth={3.5} strokeLinejoin="round" />
              <path d={`M${neck.x - 5} ${neck.y - 24} Q${neck.x + 8} ${neck.y - 19} ${neck.x + 23} ${neck.y - 24}`} stroke={INKD} strokeWidth={2} fill="none" />
              {[0, 7, 14].map((dx) => <path key={dx} d={`M${neck.x + 1 + dx} ${neck.y - 27} L${neck.x + 1 + dx} ${neck.y - 21}`} stroke={INKD} strokeWidth={1.6} />)}
            </g>
          ) : <path d={`M${neck.x - 2} ${neck.y - 24} Q${neck.x + 8} ${neck.y - 24 + 8 * smile} ${neck.x + 18} ${neck.y - 24}`} stroke={INKD} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
          {glasses && <g stroke={INKD} strokeWidth={3} fill="none"><circle cx={neck.x - 9} cy={neck.y - 46} r={11} /><circle cx={neck.x + 21} cy={neck.y - 46} r={11} /><path d={`M${neck.x + 2} ${neck.y - 47} L${neck.x + 10} ${neck.y - 47}`} /></g>}
          {glowTint && <ellipse cx={neck.x + 10} cy={neck.y - 46} rx={42} ry={48} fill={glowTint} opacity={0.28} />}
          {hold === "phone" && holdK > 0.5 && <ellipse cx={neck.x + 14} cy={neck.y - 34} rx={30} ry={26} fill="#9FD0FF" opacity={0.18} />}
        </g>
        </g>
      </g>
    </g>
  );
};

// Dog: side profile facing +x, paws at (0,0), ~200 units tall.
export const AdultDog: React.FC<{ x: number; y: number; s: number; f: number; walk?: number; face?: number; wag?: number; hop?: number; tag?: number; look?: number; shadow?: number; gait?: number; ball?: boolean; lie?: number; sad?: number; ears?: number }> =
  ({ x, y, s, f, walk = 0, face = 1, wag = 0.5, hop = 0, tag = 0, look = 0, shadow = 0, gait = 1, ball = false, lie = 0, sad = 0, ears = 0 }) => {
  const p = (f / 30) * Math.PI * 2 * 1.9 * gait * (walk > 0 ? 1 : 0);
  const lg = (bx: number, ph: number, front: boolean) => {
    const th = Math.sin(p + ph) * (gait > 1.5 ? 0.7 : 0.45) * walk, bend = Math.max(0, Math.sin(p + ph + (front ? -0.8 : 0.8))) * 0.7 * walk * (front ? -1 : 1);
    const L1 = 46, L2 = 44, by = -78;
    const kx = bx + Math.sin(th) * L1, ky = by + Math.cos(th) * L1;
    const a2 = th + (front ? 0.08 : -0.25) + bend;
    return `M${bx} ${by} L${kx} ${ky} L${kx + Math.sin(a2) * L2} ${ky + Math.cos(a2) * L2} l${front ? 9 : 7} 0`;
  };
  const bob = -Math.abs(Math.sin(p)) * 4 * walk - Math.abs(Math.sin(f / 6)) * 60 * hop;
  const t = Math.sin(f / (wag > 0.7 ? 2.4 : 5)) * 0.5 * wag;
  const st = { stroke: CREAM, strokeWidth: 9, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x},${y}) scale(${s * face},${s})`}>
      {shadow > 0 && <ellipse cx={-50} cy={4} rx={120} ry={11} fill="#000" opacity={0.35 * shadow} transform="skewX(-35)" />}
      <g transform={`translate(0,${bob + lie * 62})`} style={{ filter: GLOW }}>
        {lie < 0.5 && <path d={lg(-50, Math.PI, false)} {...st} stroke="#CFC5B2" />}
        {lie < 0.5 && <path d={lg(52, 0, true)} {...st} stroke="#CFC5B2" />}
        {lie >= 0.5 && <><path d="M-52 -78 Q-34 -64 -8 -66" {...st} stroke="#CFC5B2" /><path d="M48 -80 L104 -68 l10 0" {...st} stroke="#CFC5B2" /></>}
        {/* body */}
        <path d="M-74 -112 Q-30 -128 40 -122 Q70 -122 82 -110 Q92 -90 76 -76 Q20 -66 -50 -74 Q-80 -80 -74 -112 Z" fill="#E9DEC8" stroke={CREAM} strokeWidth={5} />
        {/* tail */}
        <path d={`M-74 -110 Q${-104} ${-130 + t * 20 + sad * 40} ${-112 + t * 22 - sad * 8} ${-160 + Math.abs(t) * 10 + sad * 90}`} {...st} strokeWidth={8} />
        {lie < 0.5 && <path d={lg(-58, 0, false)} {...st} />}
        {lie < 0.5 && <path d={lg(60, Math.PI, true)} {...st} />}
        {lie >= 0.5 && <><path d="M-58 -76 Q-30 -60 -2 -64" {...st} /><path d="M56 -78 L118 -70 l10 0" {...st} /></>}
        {/* neck + head */}
        <path d="M66 -116 Q78 -150 96 -164 L118 -150 Q100 -130 88 -98 Z" fill="#E9DEC8" stroke={CREAM} strokeWidth={5} />
        <ellipse cx={110} cy={-170} rx={27} ry={23} fill={SKIN} stroke={CREAM} strokeWidth={5} />
        <path d="M126 -182 Q156 -176 164 -164 Q164 -152 146 -150 Q130 -150 124 -156 Z" fill={SKIN} stroke={CREAM} strokeWidth={5} />
        <ellipse cx={163} cy={-165} rx={6} ry={5} fill={INKD} />
        {/* smile sits on the snout */}
        {!ball && <path d="M158 -158 Q150 -152 141 -156 Q138 -158 137 -161" stroke={INKD} strokeWidth={3} fill="none" strokeLinecap="round" />}
        <ellipse cx={118 + look * 2} cy={-176} rx={4} ry={4.5} fill={INKD} />
        {sad > 0.3 && <path d="M110 -183 Q118 -188 126 -181" stroke={INKD} strokeWidth={3} fill="none" strokeLinecap="round" />}
        <g transform={`rotate(${ears * 28} 98 -184)`}><path d={`M98 -186 Q82 -184 84 ${-150 + Math.sin(f / 9) * 3} Q92 -146 100 -160 Z`} fill="#BFA98A" stroke="#A8936F" strokeWidth={3} /></g>
        {/* collar — matches the scarf */}
        <path d="M86 -132 Q100 -122 116 -138" stroke={SCARF} strokeWidth={9} fill="none" strokeLinecap="round" />
        <circle cx={100} cy={-120} r={6 + 3 * tag} fill="#F5C451" style={{ filter: tag > 0 ? "drop-shadow(0 0 10px #F5C451)" : undefined }} />
        {/* ball carried in the mouth */}
        {ball && <g><circle cx={156} cy={-149} r={14} fill="#E8D35A" stroke="#141A2A" strokeWidth={3} /><path d="M132 -156 Q146 -160 162 -158" stroke={CREAM} strokeWidth={5} fill="none" strokeLinecap="round" /></g>}
      </g>
    </g>
  );
};

// how far (person-local units) the body drops when seated, so IK targets can be corrected
export const sitDrop = (sit: number) => {
  const fy = (th: number, b: number) => -205 + Math.cos(th) * 104 + Math.cos(th - b) * 100;
  const tA = -0.07 + (1.42 + 0.07) * sit, tB = 0.07 + (1.48 - 0.07) * sit;
  return -Math.max(fy(tA, 1.42 * sit), fy(tB, 1.48 * sit)) ;
};
