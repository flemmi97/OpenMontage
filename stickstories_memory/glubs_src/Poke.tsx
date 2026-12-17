import React from "react";
import { AbsoluteFill, useCurrentFrame, Audio, staticFile, interpolate, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { World, Glub, GlubPose, GLUB_AQUA, GLUB_LIME, GLUB_PINK, DISPLAY, useFonts } from "./Aero";

export const POKE_T = 390;
type V3 = [number, number, number];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const L = (f: number, a: number, b: number, x: number, y: number, e = io) => interpolate(f, [a, b], [x, y], { ...cl, easing: e });
// damped jelly wobble after an impact
const wob = (f: number, p: number, amp: number, k = 10, w = 2.1) => (f < p ? 0 : amp * Math.exp(-(f - p) / k) * Math.cos((f - p) / w));

const SKIN = "#F7C8A6";
const Skin: React.FC = () => <meshPhysicalMaterial color={SKIN} roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.2} sheen={0.5} sheenColor="#FFD9C4" />;
const Finger: React.FC<{ tip: V3; dir: V3; spin?: number }> = ({ tip, dir, spin = 0 }) => {
  const q = React.useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...dir).normalize()), [dir[0], dir[1], dir[2]]);
  return (<group position={tip} quaternion={q}><group rotation={[spin, 0, spin * 0.6]}>
    <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.13, 0.66, 12, 32]} /><Skin /></mesh>
    <mesh position={[0.17, 0.085, 0]} scale={[0.1, 0.04, 0.095]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#FFE6EE" roughness={0.15} clearcoat={1} /></mesh>
    <mesh position={[1.1, -0.12, 0]} scale={[0.42, 0.36, 0.3]} castShadow><sphereGeometry args={[1, 32, 24]} /><Skin /></mesh>
    {[-0.12, 0, 0.12].map((z, i) => <mesh key={i} position={[0.82, -0.3, z * 1.6]} rotation={[0, 0, 0.3]}><capsuleGeometry args={[0.11, 0.18, 8, 16]} /><Skin /></mesh>)}
    <mesh position={[2.6, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.3, 2.6, 12, 24]} /><Skin /></mesh>
  </group></group>);
};

// main glub belly contact point (world)
const T: V3 = [0.3, 0.45, 1.25];
const D: V3 = [1, 0.28, 0.75];
const fingerDist = (f: number) => {
  if (f < 14) return L(f, 0, 14, 0.35, -0.08, Easing.in(Easing.quad));
  if (f < 36) return L(f, 14, 36, -0.08, 0.9);
  if (f < 80) return 0.9 + Math.sin(f / 6) * 0.03;
  if (f < 92) return L(f, 80, 92, 0.9, -0.14, Easing.in(Easing.quad));
  if (f < 116) return L(f, 92, 116, -0.14, 0.9);
  if (f < 160) return 0.9 + Math.sin(f / 6) * 0.03;
  if (f < 180) return L(f, 160, 180, 0.9, -0.05, Easing.in(Easing.quad));
  if (f < 200) return L(f, 180, 200, -0.05, -0.28, Easing.out(Easing.quad));
  if (f < 240) { const t = f - 200; return -0.28 + t * 0.12 + t * t * 0.012; }
  if (f < 330) return 30;
  return L(f, 330, 390, 4, 0.35, Easing.out(Easing.cubic));
};

const mainPose = (f: number): { pose: GlubPose; off: V3 } => {
  const press3 = L(f, 180, 200, 0, 1, Easing.in(Easing.quad)) * (f < 202 ? 1 : 0);
  let sq = wob(f, 12, 0.12) + wob(f, 92, 0.2, 12) + press3 * 0.28 + (f >= 180 && f < 202 ? Math.sin(f * 2.3) * 0.02 : 0);
  if (f >= 202) sq += -0.32 * Math.exp(-(f - 202) / 5) + wob(f, 222, 0.16, 11);
  let lookX = 0, lookY = 0;
  if (f >= 16 && f < 62) { lookX = L(f, 16, 24, 0, 1); lookY = L(f, 16, 24, 0, -0.7); }
  if (f >= 62 && f < 92) { lookX = L(f, 62, 70, 1, 0); lookY = L(f, 62, 70, -0.7, 0); }
  if (f >= 94 && f < 120) { lookX = L(f, 94, 100, 0, 1); lookY = L(f, 94, 100, 0, -0.7); }
  if (f >= 120 && f < 165) { lookX = L(f, 120, 128, 1, 0); lookY = L(f, 120, 128, -0.7, 0); }
  if (f >= 165 && f < 200) { lookX = 1; lookY = -0.7; }
  if (f >= 330 && f < 380) { lookX = L(f, 336, 346, 0, 1); lookY = L(f, 336, 346, 0, -0.4); }
  if (f >= 380) { lookX = L(f, 380, 389, 1, 0); lookY = L(f, 380, 389, -0.4, 0); }
  const squint = f < 100 ? 0 : f < 200 ? L(f, 100, 112, 0, 0.45) + L(f, 170, 190, 0, 0.4) : f < 232 ? 0.85 : 0;
  const tint = 0;
  const happy = f >= 236 && f < 330;
  // arms
  const hipL: V3 = [-0.52, 0.86, 0.16], hipR: V3 = [0.52, 0.86, 0.16], downL: V3 = [-0.58, 0.68, 0.06], downR: V3 = [0.6, 0.6, 0.08];
  const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  let armL = downL, armR = downR;
  const akimbo = f < 128 ? 0 : f < 160 ? L(f, 128, 138, 0, 1) : f < 300 ? (f < 236 ? 0 : L(f, 236, 246, 0, 1)) : L(f, 300, 312, 1, 0);
  armL = mix(downL, hipL, akimbo); armR = mix(downR, hipR, akimbo);
  if (f >= 160 && f < 236) armL = mix(hipL, downL, L(f, 160, 170, 0, 1));
  if (f >= 196 && f < 236) armR = mix(downR, [0.98, 1.15, 0.42], L(f, 196, 203, 0, 1, Easing.out(Easing.back(2))) * L(f, 222, 236, 1, 0));
  // lunge + hop
  const hop = f >= 200 && f < 224 ? Math.sin(((f - 200) / 24) * Math.PI) * 0.18 : 0;
  const lunge = f >= 198 && f < 240 ? Math.sin(Math.min(1, (f - 198) / 20) * Math.PI) * 0.22 : 0;
  const lean = (f >= 198 && f < 230 ? -Math.sin(((f - 198) / 32) * Math.PI) * 0.22 : 0) + (f >= 180 && f < 200 ? 0.06 * press3 : 0);
  return { pose: { sq, lookX, lookY, squint, tint, happy, armL, armR, lean }, off: [lunge, hop, 0] };
};

const sideGlub = (f: number, ph: number, side: number): { pose: GlubPose; y: number } => {
  const cheer = f >= 214 && f < 300;
  const hop = cheer ? Math.abs(Math.sin(((f - 214 + ph) / 13) * Math.PI)) * 0.28 * L(f, 280, 300, 1, 0) : 0;
  const up: V3 = [side * -0.1, 0, 0];
  const pose: GlubPose = { lookX: side < 0 ? 0.6 : -0.3, lookY: -0.3, happy: cheer,
    armL: cheer ? [-0.62, 1.85, 0.05] : undefined, armR: cheer ? [0.62, 1.85, 0.05] : undefined, sq: cheer ? wob(f, 214, 0.1) : 0 };
  void up; return { pose, y: hop };
};

const Lbl: React.FC<{ f: number; a: number; b: number; text: string; x: number; y: number; size?: number; rot?: number; col?: string }> = ({ f, a, b, text, x, y, size = 92, rot = -8, col = "#FFFFFF" }) => {
  if (f < a || f > b) return null;
  const s = interpolate(f, [a, a + 5, a + 8], [0.3, 1.15, 1], cl), o = interpolate(f, [b - 6, b], [1, 0], cl);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o, fontFamily: DISPLAY, fontWeight: 700, fontSize: size, color: col,
    WebkitTextStroke: "10px #0B4FA8", paintOrder: "stroke fill", textShadow: "0 8px 18px rgba(0,40,110,0.45)", whiteSpace: "nowrap" }}>{text}</div>;
};

export const Poke: React.FC<{ still?: number; audio?: boolean }> = ({ still, audio = true }) => {
  useFonts();
  const fr = useCurrentFrame(), f = still ?? fr;
  const fd = fingerDist(f), dn = new THREE.Vector3(...D).normalize();
  const flyUp = f >= 200 && f < 240 ? (f - 200) * 0.06 : 0;
  const tip: V3 = [T[0] + dn.x * fd, T[1] + dn.y * fd + flyUp, T[2] + dn.z * fd];
  const spin = f >= 200 && f < 240 ? (f - 200) * 0.25 : 0;
  const m = mainPose(f), gl = sideGlub(f, 0, -1), gp = sideGlub(f, 6, 1);
  const shake = f >= 182 && f < 200 ? Math.sin(f * 3.1) * 3 : f >= 202 && f < 212 ? Math.sin(f * 2.7) * 10 * (212 - f) / 10 : 0;
  const cta = interpolate(f, [262, 272, 322, 332], [0, 1, 1, 0], cl);
  return (<AbsoluteFill style={{ background: "#3C9BF0" }}>
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, position: [0, 1.45, 10], rotation: [-0.03, 0, 0] }} gl={{ antialias: true }}>
        <World f={f} clouds={[[-8.5, 5, -60, 2], [8.5, 7.5, -66, 2.4], [-7, 12, -75, 2.2]]}>
          <group position={[0, -0.9, 0]}>
            <Glub f={f} pos={[-1.35, gl.y, -2.6]} rotY={0.4} s={0.95} look={GLUB_LIME} ph={20} pose={gl.pose} />
            <Glub f={f} pos={[1.4, gp.y, -2.8]} rotY={-0.4} s={0.95} look={GLUB_PINK} ph={45} pose={gp.pose} />
            <Glub f={f} pos={[m.off[0], m.off[1], 0.55]} s={1.4} look={GLUB_AQUA} ph={5} pose={m.pose} />
          </group>
          {fd < 20 && <Finger tip={tip} dir={D} spin={spin} />}
        </World>
      </ThreeCanvas>
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "14px 46px 18px", borderRadius: 60, background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(200,240,255,0.75))", border: "3px solid rgba(255,255,255,0.9)", boxShadow: "0 10px 30px rgba(0,60,140,0.35), inset 0 -8px 16px rgba(80,170,255,0.35)",
        fontFamily: DISPLAY, fontWeight: 700, fontSize: 80, color: "#0B5BB5" }}>don't touch the glub 🫧</div>
    </div>
    <Lbl f={f} a={12} b={40} text="boop." x={830} y={1080} />
    <Lbl f={f} a={92} b={120} text="boop." x={840} y={1060} size={104} rot={6} />
    <Lbl f={f} a={180} b={200} text="boop…" x={830} y={1060} size={84} />
    <Lbl f={f} a={203} b={222} text="nope." x={260} y={520} size={150} rot={-6} col="#FFE14D" />
    {f >= 104 && f < 202 && <div style={{ position: "absolute", left: 770 + (f >= 182 ? Math.sin(f * 3) * 6 : 0), top: 470, fontSize: 110 * Math.min(1, (f - 104) / 6) * (f >= 170 ? 1.25 : 1), transform: "translate(-50%,-50%)" }}>💢</div>}
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 230, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * 30}px)` }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 60, color: "#FFFFFF", WebkitTextStroke: "8px #0B4FA8", paintOrder: "stroke fill" }}>follow if you'd poke him too</div>
      <div style={{ display: "inline-block", marginTop: 22, padding: "10px 32px 14px", borderRadius: 50, background: "rgba(255,255,255,0.9)", fontFamily: DISPLAY, fontWeight: 600, fontSize: 42, color: "#0B5BB5" }}>send this to someone who pokes everything ↗</div>
    </div>
    {audio && still === undefined && <Audio src={staticFile("poke.wav")} />}
  </AbsoluteFill>);
};
