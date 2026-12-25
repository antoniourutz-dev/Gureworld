import * as THREE from 'three';

/** Fine weave and a soft edge light, so cloth and skin read as different things. */
export function dress<T extends THREE.MeshStandardMaterial>(m: T, { rim = 0.34, weave = 0, glow = '#dff0ff' }: { rim?: number; weave?: number; glow?: string } = {}) {
  const light = new THREE.Color(glow);
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = { value: light };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest;\nuniform vec3 uRim;')
      .replace(
        '#include <color_fragment>',
        weave
          ? `#include <color_fragment>
          { float a = atan(vRest.x, vRest.z) * 46.0, b = vRest.y * 260.0;
            float fade = 1.0 - smoothstep(4.0, 11.0, length(vViewPosition));
            diffuseColor.rgb *= 1.0 + ${weave.toFixed(3)} * fade * (sin(a) * sin(b) + 0.35 * sin(vRest.y * 41.0 + vRest.x * 17.0)); }`
          : '#include <color_fragment>',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        { float edge = 1.0 - saturate(dot(normalize(vViewPosition), normal));
          totalEmissiveRadiance += (diffuseColor.rgb * 0.75 + 0.05) * uRim * pow(edge, 3.0) * ${rim.toFixed(3)}; }`,
      );
  };
  m.customProgramCacheKey = () => `figure-${rim}-${weave}`;
  return m;
}
/** Hair that swings: the further below the scalp, the more it follows `sway`. */
export function hairPaint(color: THREE.ColorRepresentation) {
  const m = new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: 0.4, metalness: 0.04, side: THREE.DoubleSide });
  const sway = { value: new THREE.Vector3() };
  m.userData.sway = sway.value;
  m.onBeforeCompile = (s) => {
    s.uniforms.uSway = sway;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSway;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float hang = max(0.0, 0.04 - position.y); float k = pow(hang, 1.35) * 2.2;
          transformed += uSway * k; transformed.y += dot(uSway, uSway) * k * 0.35; }`);
    s.fragmentShader = s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      { float edge = 1.0 - saturate(dot(normalize(vViewPosition), normal));
        totalEmissiveRadiance += (diffuseColor.rgb + 0.05) * pow(edge, 2.4) * 0.4 + (diffuseColor.rgb * 0.5 + vec3(0.05, 0.055, 0.075)) * smoothstep(0.98, 1.3, vColor.r) * 0.75; }`,
    );
  };
  m.customProgramCacheKey = () => 'figure-hair';
  return m;
}
