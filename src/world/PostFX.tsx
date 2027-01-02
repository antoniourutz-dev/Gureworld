import { useEffect, useMemo, type RefObject } from 'react';
import type { Gate } from '../engine/warm';
import { useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { N8AOPass } from 'n8ao';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const grade = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, 1.08);
      c.rgb += (vec3(1.02, 1.0, 0.95) - 1.0) * smoothstep(0.45, 1.0, l) + (vec3(0.97, 0.99, 1.05) - 1.0) * (1.0 - smoothstep(0.0, 0.4, l)) * 0.35;
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.16);
      vec2 q = vUv - 0.5;
      c.rgb *= 1.0 - dot(q, q) * 0.34;
      gl_FragColor = c;
    }`,
};

/** Glow, a light colour grade and multisampled edges. Used at high quality only. */
export function PostFX({ gate }: { gate?: RefObject<Gate> }) {
  const { gl, scene, camera, size, viewport } = useThree();
  const composer = useMemo(() => {
    const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    // Contact shade where things touch: it renders the scene itself, so it stands in for the plain pass.
    const ao = new N8AOPass(scene, camera, 256, 256);
    Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: 0.8, intensity: 2.4, halfRes: true, depthAwareUpsampling: true, gammaCorrection: false, color: new T.Color('#1b1430') });
    ao.setQualityMode('Low');
    c.addPass(ao);
    c.addPass(new UnrealBloomPass(new T.Vector2(256, 256), 0.24, 0.42, 1.0));
    c.addPass(new OutputPass());
    c.addPass(new ShaderPass(grade));
    return c;
  }, [gl, scene, camera]);
  useEffect(() => {
    composer.setPixelRatio(viewport.dpr);
    composer.setSize(size.width, size.height);
  }, [composer, size, viewport.dpr]);
  useEffect(() => () => composer.dispose(), [composer]);
  // A positive priority hands the final draw to the composer.
  useFrame((_, dt) => void (gate?.current.hold || composer.render(dt)), 1);
  useEffect(() => {
    const g = gate?.current;
    if (!g) return;
    g.fx = true;
    g.draw = () => composer.render(1 / 60);
    return () => {
      g.fx = false;
      g.draw = null;
    };
  }, [gate, composer]);
  return null;
}
