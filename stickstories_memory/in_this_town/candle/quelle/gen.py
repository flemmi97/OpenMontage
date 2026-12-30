import re
H=open('HG.tsx').read().split('\n')
def ln(st):
    q=[l for l in H if l.lstrip().startswith(st)]; assert len(q)>=1,st; return q[0].replace('CAST[n][2]','SC[n]')
actl=[i for i,l in enumerate(H) if l.startswith('  const act = ')][0]
act='\n'.join(H[actl:actl+3]).replace('CAST[n][2]','SC[n]')
act=act.replace('const r = R[n], sc = SC[n], Y = o.Y ?? 0;','const r = R[n], sc = SC[n], Y = o.Y ?? 0; r.root.scale.setScalar(sc);')
fc=ln('const fc = ').replace('n === "reed" ? -0.2 : -0.1','["gramps", "crane", "wife"].includes(n) ? -0.22 : -0.1')
top='''import React from "react";
import { AbsoluteFill, useCurrentFrame, random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAPF, sm, lerp, V3, GF } from "./Town";
import { makeRig2, pose2, runP } from "./House";
import type { Rig2, Look2, P2 } from "./House";
import { C, lc, ez, POST0, SKY, skyDome } from "./Look2";
import { live, applyCam, PostFX3, Cap3 } from "./Look3";
import { useFonts4 } from "./LY";
import { skyEnv, hair4, face4 } from "./Look4";
import type { Expr4, Face4, Hair4 } from "./Look4";
import { lowest } from "./Phys";
import { wetG, street, crowdS, breathS, mistG, mk, glowS, LX } from "./CDStreet";
import { darken, TZ, jar, tower, rain, umbrella, slipper, shadow, mailbox, UL, UR } from "./CDWorld";
import type { Roof } from "./CDWorld";
import { KW, CD_T } from "./CDWords";
const { exp, sin, cos, PI, max, min, abs, floor, hypot, acos, atan2, sqrt } = Math;
// "I Blew Out Everyone's Candle": the black figures are the loved ones who died. As long as the candle burns, they can stand next to you.
export { CD_T };
const T = CD_T; type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number }; type A3 = [number, number, number]; type V = THREE.Vector3;
export const SH: [string, number][] = [["HOOK", 0], ["RELAX", 108], ["HOUR", 192], ["GROWN", 334], ["CLUB", 393], ["SNZ", 452], ["CLK", 530], ["S5", 545], ["S3", 560], ["S1", 575], ["MOMS", 620], ["PUFF", 700], ["SLIP", 726], ["LOOK", 796], ["GRAN", 852], ["WET", 930], ["UMB", 976], ["RUN", 1062], ["Q1", 1140], ["Q2", 1166], ["Q3", 1187], ["DRY", 1232], ["END", 1336]];
'''
top+=ln('const shotAt')+'\n'+ln('const L = (skin')+'\n'
top+='''const CAST: Record<string, [Look2, Hair4, number]> = { max: [{ skin: "#FFD6AE", hair: "#F0421F", shirt: "#1F78F0", pants: "#2B3358", shoe: "#FFFFFF", iris: "#2E8BFF", style: "none", pat: "hoodie", bolt: "#FFD21F" }, "swept", 1], mom: [L("#FFD6AE", "#9E3216", "#8A4B6A", "#3A3E58", "plain", "#4A7A5A", "#5A3A3A"), "bob", 1.24], gramps: [{ ...L("#F6CDA6", "#E4E2DC", "#4E7A58", "#5A4A3E", "plain", "#3E6E9A", "#5A3A3A") }, "flat", 1.5], crane: [L("#EFC3A0", "#B9BAC2", "#4A6A8A", "#3A3A48", "plaid", "#5A4A3A", "#2A2630"), "none", 1.26], wife: [L("#F2C8A8", "#D8D6DE", "#8A5AA8", "#4A3A58", "plain", "#4A6A5A", "#5A3A58"), "bob", 1.36], a: [L("#FFD8B8", "#8A4A2A", "#C8843E", "#40384A", "plain", "#3A5A8A"), "bob", 1.22], b: [L("#8A5434", "#1E1A22", "#4F8290", "#2B3350", "hoodie", "#3A2418"), "swept", 1.28], c: [L("#C98A5C", "#241816", "#A84A4A", "#3A4258", "plaid", "#4A2E1A"), "swept", 1.26] };
const NOP = () => {}; const SC: Record<string, number> = {}; const GHO = ["gramps", "wife"];
'''
top+=ln('const TS = ')+'\n'+ln('const hitA')+'\n'+ln('// flat walk')+'\n'+ln('const gait')+'\n'
scene='''const Scene: React.FC<{ f: number; cover?: boolean }> = ({ f, cover }) => { const { scene, camera, gl } = useThree(); const { k, t, u, i: si } = shotAt(f); GF.f = f; const s = sin;
  const B = React.useMemo(() => { gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.environment = skyEnv(gl); const G = new THREE.Group(); const dome = skyDome(), ST = street(), W = wetG(60, 50), CR = crowdS(8), GH = crowdS(10), uG = { value: 0 }, BR = breathS(70), MI = mistG(), TW = tower(), RA = rain(), UM = umbrella(), MB = mailbox(); G.add(dome, ST.G, W.m, CR.g, GH.g, BR.G, MI.G, TW.G, RA.G, UM.g, MB);
'''+[l for l in H if l.startswith('    const R: Record')][0]+'''
    GH.mats().forEach((m) => darken(m, uG)); const add = (n: string, p: "chest" | "neck", fn: Parameters<typeof mk>[0]) => R[n][p].add(mk(fn)); add("mom", "chest", (m) => { m.rbox("#E8DCC8", 0.3, 0.92, 0.05, 0, 1.4, 0.24, 0.02); m.sph("#FFD98A", 0, 1.72, 0.28, 0.05); });
    const specs = (c: string) => (m: Parameters<Parameters<typeof mk>[0]>[0]) => { [-1, 1].forEach((q) => { m.geo(new THREE.TorusGeometry(0.115, 0.017, 8, 24), c, q * 0.148, 0.31, 0.345); m.box(c, 0.02, 0.02, 0.4, q * 0.3, 0.33, 0.16); }); m.box(c, 0.07, 0.02, 0.02, 0, 0.33, 0.35); }; add("gramps", "neck", specs("#B98A3A")); add("gramps", "neck", (m) => { m.rbox("#F2F0EA", 0.6, 0.15, 0.16, 0, 0.045, 0.27, 0.06); [-1, 1].forEach((q) => m.rbox("#F2F0EA", 0.09, 0.26, 0.2, q * 0.32, 0.12, 0.2, 0.04)); }); add("wife", "neck", (m) => { m.sph("#D8D6DE", 0, 0.78, -0.14, 0.19, 0.17, 0.19); }); add("wife", "chest", (m) => { m.rbox("#F0E4D0", 0.5, 0.2, 0.54, 0, 1.82, 0, 0.07); });
    add("gramps", "chest", (m) => { m.rbox("#F0E8DA", 0.26, 0.5, 0.04, 0, 1.6, 0.245, 0.02); [0.98, 1.16, 1.34].forEach((y) => m.sph("#C8A25A", 0, y, 0.262, 0.035)); }); add("crane", "neck", (m) => { [-1, 1].forEach((q) => m.rbox("#B9BAC2", 0.1, 0.24, 0.42, q * 0.34, 0.36, -0.1, 0.05)); m.rbox("#B9BAC2", 0.68, 0.24, 0.1, 0, 0.32, -0.32, 0.05); [-1, 1].forEach((q) => m.geo(new THREE.SphereGeometry(1, 16, 12), "#B9BAC2", q * 0.085, 0.225, 0.335, 0.105, 0.045, 0.04, 0, 0, -q * 0.25)); });
    const SL = R.gramps.ank.map((a, i) => { a.children.forEach((m) => (m.visible = false)); const q = slipper(i ? 1 : -1); a.add(q.g); return q; });
    const SHD: Record<string, ReturnType<typeof shadow>> = {}, AU: Record<string, [THREE.Sprite, THREE.Sprite]> = {}; GHO.forEach((n) => { SHD[n] = shadow(R[n]); }); [...GHO, "g0", "g1", "g2", "g3", "g4", "g5", "g6"].forEach((n) => { const gd = glowS("#FFB050", 5, 0.3), dk = new THREE.Sprite(new THREE.SpriteMaterial({ map: (gd.material as THREE.SpriteMaterial).map, color: "#020308", transparent: true, opacity: 0.6, depthWrite: false, fog: false })); gd.scale.set(4.6, 6.4, 1); dk.scale.set(4.2, 6.2, 1); G.add(gd, dk); AU[n] = [gd, dk]; });
    const J = Array.from({ length: 12 }, () => { const j = jar(); G.add(j.g); return j; }); const sp = inst2(G); const spark = glowS("#FFD890", 0.5, 0); G.add(spark);
    return { G, dome, ST, W, CR, GH, uG, BR, MI, TW, RA, UM, MB, R, SL, SHD, AU, J, sp, spark }; }, [scene, gl]);
  const Lg = React.useMemo(() => { const hemi = new THREE.HemisphereLight("#FFF", "#FFF", 1), sun = new THREE.DirectionalLight("#FFF", 1), P = (d = 14) => new THREE.PointLight("#FFF", 0, d, 1.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; const na = P(11); na.castShadow = true; na.shadow.mapSize.set(1024, 1024); na.shadow.bias = -0.002; na.shadow.normalBias = 0.05; na.shadow.camera.near = 0.35; return { hemi, sun, a: P(20), b: P(20), na, nb: P(), nc: P(), fill: P() }; }, []);
  const { R, CR, GH, BR } = B; Object.entries(R).forEach(([n, r]) => { r.root.visible = false; SC[n] = CAST[n][2]; }); CR.reset(); GH.reset(); BR.reset(); B.J.forEach((j) => (j.g.visible = false)); B.sp.forEach((m) => (m.visible = false)); B.UM.set(0, 0, 0); B.MB.visible = false; Object.values(B.AU).forEach(([a, b]) => { a.visible = b.visible = false; }); (B.spark.material as THREE.SpriteMaterial).opacity = 0;
  const lo: Record<string, number> = {}, fl: Record<string, number> = {}; const roofs: Roof[] = [], heads: { p: V; w: number }[] = [];
'''
scene+=fc+'\n'+ln('const hand = ')+'\n'+act+'\n'+ln('const run = ').replace('const r = R[n], P =','const r = R[n]; r.root.scale.setScalar(SC[n]); const P =')+'\n'+ln('const headP')+'\n'
scene=scene.replace('  // two-bone','  // two-bone')
open('CD.tsx','w').write(top+'const inst2 = (G: THREE.Group) => Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: "#DCEBFF", transparent: true, opacity: 0.85 })); G.add(m); return m; });\n'+scene+open('/tmp/claude-0/s/756142612128/scratchpad/cd/shots.txt').read())
