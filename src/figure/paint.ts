import * as THREE from 'three';

/** Sculpted people bring where each point rests, how hidden it is and how rosy. Anything else falls back to its own shape. */
const sculptIn = `#include <common>
  attribute vec4 ease; attribute float shade; attribute float tint; varying vec3 vRest; varying vec3 vMade;`,
  sculptOn = `#include <begin_vertex>
  { bool own = dot(ease.xyz, ease.xyz) == 0.0; vRest = own ? position : ease.xyz; vMade = vec3(shade, tint, own ? step(0.94, position.y) * step(0.2, abs(position.x)) : ease.w); }`;
/** Height of the cloth in metres: it gathers inside elbows, waist and knees, and is stitched along the seams. */
const cloth = `
  float hn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 a = vec4(0.0, 1.0, 57.0, 58.0) + i.x + i.y * 57.0; vec4 r = fract(sin(a) * 43758.5453); return mix(mix(r.x, r.y, f.x), mix(r.z, r.w, f.x), f.y); }
  float gather(float a, float y, float n, float s){ return 0.65 * hn(vec2(a * n + s, y * 26.0 + sin(a * 2.0 + s) * 1.3)) + 0.35 * hn(vec2(a * n * 1.7 - s, y * 51.0 + a * 1.4)); }
  float near(float y, float at, float w){ float d = (y - at) / w; return exp(-d * d); }`;
const creases = {
  1: `${cloth}
  float clothHeight(vec3 p){
    float arm = vMade.z;
    float a = atan(p.x - sign(p.x) * 0.262 * arm, p.z), h = 0.0;
    h += arm * (0.0035 * near(p.y, 1.05, 0.055) + 0.002 * near(p.y, 0.915, 0.04)) * gather(a, p.y, 1.4, sign(p.x) * 3.0);
    h += (1.0 - arm) * (0.003 * near(p.y, 0.86, 0.06) + 0.0015 * near(p.y, 1.24, 0.08)) * gather(a, p.y, 2.2, 7.0);
    float seam = arm * smoothstep(0.005, 0.0, abs(p.z)) + (1.0 - arm) * smoothstep(0.005, 0.0, abs(p.z)) + (1.0 - arm) * step(0.05, p.y - 1.2) * smoothstep(0.0035, 0.0, abs(p.y - 1.262));
    return h - 0.0022 * min(1.0, seam);
  }`,
  2: `${cloth}
  float clothHeight(vec3 p){
    float a = atan(p.x - sign(p.x) * 0.115, p.z);
    return (0.0035 * near(p.y, 0.405, 0.05) + 0.003 * near(p.y, 0.3, 0.035) + 0.002 * near(p.y, 0.6, 0.08)) * gather(a, p.y, 1.5, sign(p.x) * 5.0) - 0.002 * smoothstep(0.004, 0.0, abs(p.z)) * step(0.0, abs(p.x) - 0.115);
  }`,
};
const foldNormal = `#include <normal_fragment_maps>
  { float far = 1.0 - smoothstep(7.0, 13.0, length(vViewPosition));
    if (far > 0.0) {
      float h = clothHeight(vRest); vec2 dh = vec2(clothHeight(vRest + dFdx(vRest)) - h, clothHeight(vRest + dFdy(vRest)) - h) * far;
      vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
      normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2));
    } }`;
/** Fine weave and a soft edge light, so cloth and skin read as different things. */
export function dress<T extends THREE.MeshStandardMaterial>(m: T, { rim = 0.34, weave = 0, glow = '#dff0ff', folds = 0 }: { rim?: number; weave?: number; glow?: string; folds?: 0 | 1 | 2 } = {}) {
  const light = new THREE.Color(glow);
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = { value: light };
    s.vertexShader = s.vertexShader.replace('#include <common>', sculptIn).replace('#include <begin_vertex>', sculptOn);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRest;\nvarying vec3 vMade;\nuniform vec3 uRim;${folds ? creases[folds] : ''}`)
      .replace('#include <normal_fragment_maps>', folds ? foldNormal : '#include <normal_fragment_maps>')
      .replace(
        '#include <color_fragment>',
        weave
          ? `#include <color_fragment>
          { float a = atan(vRest.x, vRest.z) * 46.0, b = vRest.y * 260.0;
            float fade = 1.0 - smoothstep(4.0, 11.0, length(vViewPosition));
            diffuseColor.rgb *= 1.0 + ${weave.toFixed(3)} * fade * (sin(a) * sin(b) + 0.35 * sin(vRest.y * 41.0 + vRest.x * 17.0)); }`
          : '#include <color_fragment>',
      )
      .replace('#include <roughnessmap_fragment>', `diffuseColor.rgb *= mix(vec3(1.0), vec3(1.02, 0.7, 0.66), vMade.y) * mix(vec3(1.0), vec3(0.3, 0.24, 0.3), vMade.x);
#include <roughnessmap_fragment>`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        { float edge = 1.0 - saturate(dot(normalize(vViewPosition), normal));
          totalEmissiveRadiance += (diffuseColor.rgb * 0.75 + 0.05) * uRim * pow(edge, 3.0) * ${rim.toFixed(3)}; }`,
      );
  };
  m.customProgramCacheKey = () => `figure2-${rim}-${weave}-${folds}`;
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
        float arm = smoothstep(.4, .6, vMade.z);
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
/** Hair that swings, with strands, and a band of light that runs across them as it does on real hair. */
export function hairPaint(color: THREE.ColorRepresentation) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, envMapIntensity: 0.4 });
  const sway = { value: new THREE.Vector3() },
    pack = { value: 0 },
    skin = { value: new THREE.Color('#ffdcc3') };
  /** What shows between the hairs where the clippers went through. */
  m.userData.skin = skin.value;
  m.userData.sway = sway.value;
  /** Long hair falls over a backpack instead of through it. */
  m.userData.pack = pack;
  m.onBeforeCompile = (s) => {
    s.uniforms.uSway = sway;
    s.uniforms.uPack = pack;
    s.uniforms.uSkin = skin;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSway;\nuniform float uPack;\nattribute vec3 flow; attribute vec3 lock; attribute float shade; varying vec3 vFlow; varying vec4 vLock;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFlow = normalMatrix * (dot(flow, flow) < 0.1 ? vec3(0.0, -1.0, 0.0) : flow); vLock = vec4(lock.x * 2.0 - 1.0, lock.yz, shade);
        { float hang = max(0.0, 0.04 - position.y); float k = pow(hang, 1.35) * 2.2;
          transformed += uSway * k; transformed.y += dot(uSway, uSway) * k * 0.35;
          transformed.z -= uPack * smoothstep(-0.13, -0.3, position.y) * smoothstep(0.02, -0.1, position.z); }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vFlow; varying vec4 vLock; uniform vec3 uSkin;
        float h1(float n){ return fract(sin(n * 91.345) * 47453.5453); }
        float n1(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float strand = n1(vLock.x * 6.0 + vLock.y * 91.0) * 0.55 + n1(vLock.x * 15.0 + vLock.y * 37.0 + vLock.z * 0.7) * 0.45;
        strand = mix(0.5, strand, 1.0 - smoothstep(5.0, 15.0, length(vViewPosition)));
        diffuseColor.rgb *= (0.86 + 0.24 * vLock.y) * (0.8 + 0.4 * strand) * (0.9 + 0.2 * vLock.z) * mix(vec3(1.0), vec3(0.2, 0.17, 0.2), vLock.w);
        float clipped = step(0.985, vLock.y) * (1.0 - vLock.z);
        diffuseColor.rgb = mix(diffuseColor.rgb, uSkin * mix(vec3(1.0), vec3(0.3, 0.24, 0.3), vLock.w), clipped * (0.82 + 0.3 * strand));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 v = normalize(vViewPosition); float edge = 1.0 - saturate(dot(v, normal));
          totalEmissiveRadiance += (diffuseColor.rgb + 0.02) * pow(edge, 2.6) * 0.35;
          #if NUM_DIR_LIGHTS > 0
            vec3 l = directionalLights[0].direction, h = normalize(l + v); float lit = smoothstep(-0.25, 0.45, dot(normal, l)) * (1.0 - vLock.w) * smoothstep(0.08, 0.3, vLock.z);
            float a = dot(normalize(normalize(vFlow) + normal * (0.16 + (strand - 0.5) * 0.3)), h), b = dot(normalize(normalize(vFlow) - normal * (0.1 - (strand - 0.5) * 0.3)), h);
            float one = pow(sqrt(max(0.0, 1.0 - a * a)), 90.0), two = pow(sqrt(max(0.0, 1.0 - b * b)), 22.0);
            totalEmissiveRadiance += directionalLights[0].color * lit * ((diffuseColor.rgb * 0.6 + 0.026) * one * 0.4 + diffuseColor.rgb * two * 0.2);
          #endif
        }`);
  };
  m.customProgramCacheKey = () => 'figure-hair-4';
  return m;
}
