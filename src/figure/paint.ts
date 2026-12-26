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
const prints = ['none', 'stripes', 'dots', 'stars', 'checks', 'waves', 'rainbow'];
/** Patterns printed on the cloth. `u` goes around the body or the sleeve and `v` goes up, both in metres. */
export function printed<T extends THREE.MeshStandardMaterial>(m: T) {
  const kind = { value: 0 },
    ink = { value: new THREE.Color('#fff') },
    base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.uniforms.uPrint = kind;
    s.uniforms.uInk = ink;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uPrint; uniform vec3 uInk;
float starInk(vec2 p, float r) { float a = atan(p.x, p.y); float k = 1.2566; a = mod(a + k * .5, k) - k * .5; p = length(p) * vec2(sin(abs(a)), cos(a));
  vec2 tip = vec2(0., r), dent = r * .45 * vec2(sin(k * .5), cos(k * .5)); vec2 e = dent - tip; float d = e.x * (p.y - tip.y) - e.y * (p.x - tip.x); return smoothstep(-.00002, .00002, d); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (uPrint > .5) {
        float arm = step(.94, vRest.y) * step(.2, abs(vRest.x));
        float u = mix(atan(vRest.x, vRest.z) * .19, atan(vRest.x - sign(vRest.x) * .262, vRest.z) * .08, arm), v = vRest.y;
        vec3 ink = uInk; float k = 0.; float aa = fwidth(v) * 1.2 + .0006;
        if (uPrint < 1.5) k = smoothstep(-aa, aa, abs(fract(v / .09) - .5) * .09 - .0225);
        else if (uPrint < 3.5) {
          float n = mix(12., 5., arm), w = 6.28318 * mix(.19, .08, arm) / n; vec2 c = vec2(u / w, v / .1); float row = floor(c.y); c.x += .5 * mod(row, 2.);
          vec2 q = (fract(c) - .5) * vec2(w, .1);
          k = uPrint < 2.5 ? 1. - smoothstep(-aa, aa, length(q) - .021) : starInk(q, .036);
        } else if (uPrint < 4.5) { float n = mix(8., 4., arm), w = 6.28318 * mix(.19, .08, arm) / n; float a = smoothstep(-aa, aa, abs(fract(u / w) - .5) * w - w * .25), b = smoothstep(-aa, aa, abs(fract(v / .12) - .5) * .12 - .03); k = (a + b) * .42; }
        else if (uPrint < 5.5) { float y = v + sin(u * 6.28318 / mix(.1492, .1005, arm)) * .014; k = smoothstep(-aa, aa, abs(fract(y / .08) - .5) * .08 - .026); }
        else { float b = clamp(floor((1.36 - v) / .082), 0., 6.); ink = b < .5 ? vec3(.8, .05, .06) : b < 1.5 ? vec3(.95, .25, .03) : b < 2.5 ? vec3(.95, .62, .04) : b < 3.5 ? vec3(.1, .5, .12) : b < 4.5 ? vec3(.05, .42, .75) : b < 5.5 ? vec3(.09, .14, .6) : vec3(.35, .1, .55); k = 1.; }
        diffuseColor.rgb = mix(diffuseColor.rgb, ink, clamp(k, 0., 1.));
      }`);
  };
  const key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '-print';
  m.userData.print = (id: string, color: THREE.ColorRepresentation) => {
    kind.value = Math.max(0, prints.indexOf(id));
    ink.value.set(color);
    // Ink that would vanish on the cloth turns white or navy
    const c = m.color;
    if (Math.abs(c.r - ink.value.r) + Math.abs(c.g - ink.value.g) + Math.abs(c.b - ink.value.b) < 0.35) ink.value.set(c.r + c.g + c.b > 1.2 ? '#1d3350' : '#fff6e2');
  };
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
