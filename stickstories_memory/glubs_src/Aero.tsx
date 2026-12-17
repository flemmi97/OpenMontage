import React from "react";
import { AbsoluteFill, useCurrentFrame, staticFile, delayRender, continueRender, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const DISPLAY = "Fredoka, sans-serif";
export const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    let done = false; const rel = () => { if (!done) { done = true; continueRender(h); } };
    const t = setTimeout(rel, 8000);
    Promise.all(["600", "700"].map((w) => new FontFace("Fredoka", `url(${staticFile(`fredoka-latin-${w}-normal.woff2`)})`, { weight: w }).load()))
      .then((fs) => fs.forEach((x) => (document.fonts as any).add(x))).then(rel, rel);
    return () => clearTimeout(t);
  }, [h]);
};
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  React.useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.8; }, [gl, scene]);
  return null;
};
type V3 = [number, number, number];
const Glossy: React.FC<{ color: string; op?: number; rough?: number; emis?: number }> = ({ color, op = 1, rough = 0.08, emis = 0.08 }) => (
  <meshPhysicalMaterial color={color} transparent={op < 1} opacity={op} roughness={rough} clearcoat={1} clearcoatRoughness={0.04} metalness={0} envMapIntensity={0.7} emissive={color} emissiveIntensity={emis * 0.4} depthWrite={op >= 1} />
);
const Capsule: React.FC<{ a: V3; b: V3; r: number; color: string; op?: number }> = ({ a, b, r, color, op }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={mid} quaternion={q} castShadow><capsuleGeometry args={[r, len, 8, 24]} /><Glossy color={color} op={op} /></mesh>;
};
// little goldfish that swims inside the head bowl
const Fish: React.FC<{ f: number; r: number }> = ({ f, r }) => {
  const a = f / 26, x = Math.cos(a) * r * 1.2, z = -0.12 + Math.sin(a) * r * 0.5, y = 0.2 + Math.sin(f / 13) * r * 0.15, wig = Math.sin(f / 2.5) * 0.5;
  return (<group position={[x, y, z]} rotation={[0, -a - Math.PI / 2 * 0 + Math.PI, 0]}>
    <group rotation={[0, Math.PI / 2, 0]}>
      <mesh scale={[0.16, 0.11, 0.09]}><sphereGeometry args={[1, 24, 16]} /><meshBasicMaterial color="#FF5A00" toneMapped={false} /></mesh>
      <mesh position={[-0.19, 0, 0]} rotation={[0, wig, Math.PI / 2]} scale={[1, 1, 0.3]}><coneGeometry args={[0.09, 0.14, 16]} /><meshBasicMaterial color="#FF8A10" toneMapped={false} /></mesh>
      <mesh position={[0.07, 0.02, 0.045]}><sphereGeometry args={[0.014, 12, 8]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0.07, 0.02, -0.045]}><sphereGeometry args={[0.014, 12, 8]} /><meshBasicMaterial color="#111" /></mesh>
    </group>
  </group>);
};
export type GlubLook = { body: string; head: string; deep: string; fish?: boolean; sprout?: boolean };
// jelly glass: real transmission (refraction), tinted by attenuation
const Jelly: React.FC<{ color: string; deep: string; thick?: number; clear?: boolean }> = ({ color, deep, thick = 0.6, clear }) => (
  <meshPhysicalMaterial color={color} transmission={clear ? 0.9 : 0.35} thickness={thick * 0.8} ior={1.35} roughness={0.06} attenuationColor={deep} attenuationDistance={clear ? 3 : 0.6}
    emissive={deep} emissiveIntensity={clear ? 0.12 : 0.45} clearcoat={1} clearcoatRoughness={0.03} specularIntensity={1} envMapIntensity={1.0} sheen={0.3} sheenColor="#FFFFFF" />
);
const JCap: React.FC<{ a: V3; b: V3; r: number; look: GlubLook }> = ({ a, b, r, look }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={mid} quaternion={q} castShadow><capsuleGeometry args={[r, len, 12, 32]} /><Jelly color={look.body} deep={look.deep} thick={r * 2} /></mesh>;
};
const pear = (() => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = t * 1.0; const w = (0.44 - 0.12 * t) * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 2))); pts.push(new THREE.Vector2(Math.max(0.001, w), y)); } return new THREE.LatheGeometry(pts, 64); })();
export type GlubPose = { sq?: number; lean?: number; lookX?: number; lookY?: number; squint?: number; happy?: boolean; armL?: V3; armR?: V3; tint?: number };
export const Glub: React.FC<{ f: number; pos: V3; rotY?: number; s?: number; look: GlubLook; wave?: number; ph?: number; pose?: GlubPose }> = ({ f, pos, rotY = 0, s = 1, look, wave = 0, ph = 0, pose = {} }) => {
  const { sq = 0, lean = 0, lookX = 0, lookY = 0, squint = 0, happy = false, tint = 0 } = pose;
  const bob = Math.sin((f + ph) / 9) * 0.025, blink = ((f + ph * 7) % 100) < 4 ? 0.12 : 1;
  const armR: V3 = pose.armR ?? (wave ? [0.66, 1.62 + Math.sin(f / 4) * 0.08, 0.1] : [0.6, 0.6, 0.08]);
  const armL: V3 = pose.armL ?? [-0.58, 0.68, 0.06];
  const body = tint ? "#" + new THREE.Color(look.body).lerp(new THREE.Color("#FF3B3B"), tint).getHexString() : look.body;
  const deep = tint ? "#" + new THREE.Color(look.deep).lerp(new THREE.Color("#C0102A"), tint).getHexString() : look.deep;
  const lk = { ...look, body, deep };
  const eyeY = Math.max(0.08, blink * (1 - squint));
  return (<group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <JCap a={[-0.19, 0.17, 0.02]} b={[-0.2, 0.42, 0]} r={0.16} look={lk} />
    <JCap a={[0.19, 0.17, 0.02]} b={[0.2, 0.42, 0]} r={0.16} look={lk} />
    <group position={[0, bob + 0.3, 0]} rotation={[0, 0, lean]} scale={[1 + sq, 1 - sq * 0.85, 1 + sq * 0.6]}><group position={[0, -0.3, 0]}>
      <mesh geometry={pear} position={[0, 0.52, 0]} castShadow><Jelly color={body} deep={deep} thick={0.9} /></mesh>
      <JCap a={[-0.36, 1.25, 0]} b={armL} r={0.115} look={lk} />
      <JCap a={[0.36, 1.25, 0]} b={armR} r={0.115} look={lk} />
      <group position={[0, 1.9, 0]} scale={[1 / (1 + sq * 0.6), 1 / (1 - sq * 0.5), 1]}>
        <mesh position={[0, -0.43, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.06, 20, 48]} /><Jelly color={body} deep={deep} thick={0.15} /></mesh>
        <mesh scale={[0.5, 0.47, 0.48]} castShadow><sphereGeometry args={[1, 64, 48]} /><meshPhysicalMaterial color={look.head} transparent opacity={0.42} roughness={0.03} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.4} emissive={deep} emissiveIntensity={0.2} depthWrite={false} /></mesh>
        {[-0.16, 0.16].map((x) => <group key={x} position={[x + lookX * 0.07, 0.02 + lookY * 0.05, 0.45]} rotation={[0, x * 0.9 + lookX * 0.15, 0]}>
          {happy ? <mesh rotation={[0, 0, Math.PI]} position={[0, -0.02, 0]}><torusGeometry args={[0.055, 0.017, 10, 24, Math.PI]} /><meshPhysicalMaterial color="#0A1630" roughness={0.05} clearcoat={1} /></mesh> :
          <group scale={[1, eyeY, 1]}><mesh scale={[0.06, 0.1, 0.03]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#0A1630" roughness={0.05} clearcoat={1} /></mesh>
          <mesh position={[0.018, 0.04, 0.025]}><sphereGeometry args={[0.018, 12, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh></group>}
          {squint > 0.05 && !happy && <mesh position={[0, 0.1 - squint * 0.04, 0.02]} rotation={[0, 0, x < 0 ? -0.35 : 0.35]}><boxGeometry args={[0.15, 0.025, 0.02]} /><meshPhysicalMaterial color="#0A1630" /></mesh>}
        </group>)}
        {look.sprout && <group position={[0, 0.46, 0]}><mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.015, 0.02, 0.18, 8]} /><meshStandardMaterial color="#2E9A2A" /></mesh>
          <mesh position={[0.07, 0.19, 0]} rotation={[0, 0, -0.6]} scale={[0.09, 0.035, 0.05]}><sphereGeometry args={[1, 16, 12]} /><Glossy color="#56D03E" /></mesh>
          <mesh position={[-0.07, 0.19, 0]} rotation={[0, 0, 0.6]} scale={[0.09, 0.035, 0.05]}><sphereGeometry args={[1, 16, 12]} /><Glossy color="#56D03E" /></mesh></group>}
      </group>
    </group></group>
  </group>);
};
const skyTex = (() => { if (typeof document === "undefined") return null; const c = document.createElement("canvas"); c.width = 16; c.height = 512; const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0B5FD0"); gr.addColorStop(0.45, "#3C9BF0"); gr.addColorStop(0.75, "#A8DCFF"); gr.addColorStop(1, "#EAF7FF"); g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const Sky: React.FC = () => { const { scene } = useThree(); React.useMemo(() => { if (skyTex) scene.background = skyTex; }, [scene]); return null; };
const hillY = (x: number, z: number) => Math.sqrt(Math.max(0, 1600 - x * x - (z + 6) * (z + 6))) - 40;
const Grass: React.FC<{ f: number }> = () => {
  const N = 26000;
  const mesh = React.useMemo(() => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.018, 0, 0, 0.018, 0, 0, 0.004, 0.24, 0], 3)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(g, m, N); const d = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < N; i++) { const x = (random(`gx${i}`) - 0.5) * 16, z = 4.5 - Math.pow(random(`gz${i}`), 1.4) * 16;
      d.position.set(x, hillY(x, z) - 0.01, z); d.rotation.set((random(`ga${i}`) - 0.5) * 0.5, random(`gr${i}`) * Math.PI, (random(`gb${i}`) - 0.5) * 0.5);
      const sc = 0.7 + random(`gs${i}`) * 0.9; d.scale.set(sc, sc * (0.8 + random(`gh${i}`) * 0.8), sc); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      c.setHSL(0.28 + random(`gc${i}`) * 0.06, 0.9, 0.12 + random(`gl${i}`) * 0.2); im.setColorAt(i, c); }
    im.receiveShadow = true; return im; }, []);
  return <primitive object={mesh} />;
};
const Tree: React.FC<{ p: V3; s: number; f: number }> = ({ p, s, f }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.14, 0.24, 2.8, 12]} /><meshStandardMaterial color="#6B4A2E" roughness={0.9} /></mesh>
    {Array.from({ length: 34 }, (_, i) => { const a = random(`ta${i}`) * Math.PI * 2, rr = random(`tr${i}`) * 1.3, y = 3 + random(`ty${i}`) * 1.4 + Math.sin(f / 30 + i) * 0.02;
      return <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr * 0.8]} castShadow><sphereGeometry args={[0.5 + random(`ts${i}`) * 0.35, 24, 16]} /><meshPhysicalMaterial color={`hsl(${105 + random(`th${i}`) * 20},70%,${32 + random(`tl${i}`) * 14}%)`} roughness={0.45} clearcoat={0.5} /></mesh>; })}
  </group>
);
const Bubble: React.FC<{ p: V3; r: number }> = ({ p, r }) => (
  <mesh position={p}><sphereGeometry args={[r, 32, 24]} /><meshPhysicalMaterial color="#E8FBFF" transparent opacity={0.22} roughness={0} clearcoat={1} iridescence={1} iridescenceIOR={1.3} envMapIntensity={2} depthWrite={false} /></mesh>
);
const Cloud: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={[s, s * 0.8, s]}>{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, x = Math.cos(a) * (0.6 + random(`cx${i}${p[0]}`) * 0.7), y = Math.abs(Math.sin(a)) * 0.35 + random(`cy${i}${p[0]}`) * 0.3, r = 0.35 + random(`cr${i}${p[0]}`) * 0.4;
    return <mesh key={i} position={[x, y, random(`cz${i}`) * 0.4]}><sphereGeometry args={[r, 24, 16]} /><meshStandardMaterial color="#FFFFFF" emissive="#DDEFFF" emissiveIntensity={0.7} roughness={1} /></mesh>; })}</group>
);
export const World: React.FC<{ f: number; children?: React.ReactNode; clouds?: [number, number, number, number][] }> = ({ f, children, clouds }) => (<>
  <Env />
  <ambientLight intensity={0.25} />
  <directionalLight position={[4, 8, 6]} intensity={1.7} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
  <directionalLight position={[-5, 3, -4]} intensity={0.8} color="#BFE6FF" />
  <Sky />
  <mesh position={[0, -40, -6]} receiveShadow><sphereGeometry args={[40, 128, 96]} /><meshStandardMaterial color="#2E8F1E" roughness={0.8} /></mesh>
  <mesh position={[0, -2.2, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[400, 80]} /><meshStandardMaterial color="#0A6FD8" emissive="#0F7FE0" emissiveIntensity={0.35} roughness={0.15} metalness={0.2} /></mesh>
  <Grass f={f} />
  {(clouds ?? [[-9, 3.2, -60, 2.2], [9, 5, -70, 2.8], [0, 8, -80, 3]]).map(([x, y, z, sc], i) => <Cloud key={i} p={[x, y, z]} s={sc} />)}
  {Array.from({ length: 14 }, (_, i) => <Bubble key={i} p={[(random(`bx${i}`) - 0.5) * 7, 0.6 + ((random(`by${i}`) * 6 + f / 60) % 6), -random(`bz${i}`) * 4 + 1]} r={0.08 + random(`br${i}`) * 0.25} />)}
  {children}
</>);

export const GLUB_AQUA: GlubLook = { body: "#1FB4FF", head: "#9FE6FF", deep: "#0062D6" };
export const GLUB_LIME: GlubLook = { body: "#3EDB4E", head: "#C8FFC0", deep: "#0E9A28", sprout: true };
export const GLUB_PINK: GlubLook = { body: "#FF4FAE", head: "#FFCDEA", deep: "#D0157A" };
export const GlubSheet: React.FC<{ still?: number }> = ({ still }) => {
  useFonts();
  const fr = useCurrentFrame(), f = still ?? fr;
  return (<AbsoluteFill style={{ background: "#3C9BF0" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 30, position: [0, 2.2, 12.5], rotation: [-0.05, 0, 0] }} gl={{ antialias: true }}>
      <World f={f}>
        <group position={[0, -0.9, 0]}>
          <Glub f={f} pos={[0, 0, 1.2]} s={1.25} look={GLUB_AQUA} wave={1} />
          <Glub f={f} pos={[-1.55, 0, -0.6]} rotY={0.35} s={1.0} look={GLUB_LIME} ph={20} />
          <Glub f={f} pos={[1.55, 0, -0.5]} rotY={-0.35} s={1.0} look={GLUB_PINK} ph={45} />
        </group>
      </World>
    </ThreeCanvas>
    <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "14px 46px 18px", borderRadius: 60, background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(200,240,255,0.75))", border: "3px solid rgba(255,255,255,0.9)", boxShadow: "0 10px 30px rgba(0,60,140,0.35), inset 0 -8px 16px rgba(80,170,255,0.35)",
        fontFamily: DISPLAY, fontWeight: 700, fontSize: 82, color: "#0B5BB5" }}>meet the glubs 🫧</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 50, color: "#FFFFFF", marginTop: 22, textShadow: "0 4px 16px rgba(0,50,120,0.6)" }}>they have fish in their heads.</div>
    </div>
  </AbsoluteFill>);
};
