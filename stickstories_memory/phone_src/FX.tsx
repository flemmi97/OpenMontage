import React from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

// cinematic post: bloom + colour grade (saturation, contrast, split-tone, vignette, soft haze)
export type Grade = { sat?: number; con?: number; warm?: number; vig?: number; bloom?: number; thr?: number; lift?: [number, number, number]; gain?: [number, number, number] };
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.15 }, con: { value: 1.06 }, vig: { value: 0.28 }, lift: { value: new THREE.Vector3(0.02, 0.01, 0.04) }, gain: { value: new THREE.Vector3(1.04, 1.0, 0.96) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, con, vig; uniform vec3 lift, gain; varying vec2 vUv;
  void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,sat);
    c=(c-0.5)*con+0.5; c=c*gain+lift*(1.0-c); vec2 d=vUv-0.5; d.x*=0.75; c*=1.0-vig*smoothstep(0.25,0.85,length(d)*1.4);
    gl_FragColor=vec4(clamp(c,0.0,1.0),1.0); }`,
};
export const FX: React.FC<{ g?: Grade }> = ({ g = {} }) => {
  const { gl, scene, camera, size } = useThree();
  const P = React.useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio(), { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(gl, rt); comp.setPixelRatio(gl.getPixelRatio()); comp.setSize(size.width, size.height);
    const rp = new RenderPass(scene, camera); const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.25, 0.5, 1.3);
    const grade = new ShaderPass(GradeShader); comp.addPass(rp); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(grade);
    return { comp, rp, bloom, grade };
  }, [gl, scene, size.width, size.height]);
  P.rp.camera = camera;
  const u = P.grade.uniforms; u.sat.value = g.sat ?? 1.3; u.con.value = g.con ?? 1.1; u.vig.value = g.vig ?? 0.22;
  u.lift.value.set(...(g.lift ?? [0, 0, 0])); u.gain.value.set(...(g.gain ?? [1.02, 1.0, 1.0]));
  P.bloom.strength = g.bloom ?? 0.18; P.bloom.threshold = g.thr ?? 3.0;
  useFrame(() => { P.comp.render(); }, 1);
  return null;
};
