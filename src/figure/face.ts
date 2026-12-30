import * as THREE from 'three';

/**
 * Eyes and mouth are drawn by the graphics card from a few numbers, so lids can close, pupils can travel
 * and lips can move between any two shapes. Each person owns their numbers.
 */
export interface EyeSet {
  /** 0 open, 1 closed. x is the person's left eye. */
  shut: THREE.Vector2;
  /** 0 to 1: the lower lid pushed up by the cheeks. */
  joy: number;
  /** 0 to 1: surprise. */
  wide: number;
  /** Where the pupils point, -1 to 1. */
  look: THREE.Vector2;
}
export interface LipSet {
  /** Half width. */
  w: number;
  /** How far the jaw drops. */
  open: number;
  /** Corners: positive smiles, negative frowns. */
  curl: number;
  /** Sideways shift, for doubt. */
  slant: number;
}
const paper = `
  #include <common>
  float seg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - mix(r0, r1, h); }`;

function patchMaterial(uniforms: Record<string, THREE.IUniform>, head: string, body: string, key: string, roughness: number) {
  const m = new THREE.MeshStandardMaterial({ transparent: true, roughness, envMapIntensity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  m.defines = { ...m.defines, USE_UV: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = sign(position.x);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `${paper}\nvarying float vSide;\n${head}`)
      .replace('#include <map_fragment>', body);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

const eyeHead = `
  uniform vec4 uLid; uniform vec2 uGaze; uniform vec3 uIris; uniform float uLash;
  // The arc of a lid at one point across the eye: 0 at both corners, 1 in the middle.
  float arc(float x){ return pow(max(0.0, 1.0 - pow(abs(x), 2.25)), 0.6); }
  float corner(float x){ return 148.0 - 7.0 * x; }
  float shutNow(){ return vSide > 0.0 ? uLid.x : uLid.y; }
  float seam(float x){ return corner(x) + mix(36.0, -30.0, uLid.z) * arc(x); }
  float topLid(float x){ return mix(corner(x) - (101.0 + 9.0 * uLid.w) * arc(x), seam(x), shutNow()); }
  float lowLid(float x){ return max(topLid(x), mix(corner(x) + (67.0 + 3.0 * uLid.w) * arc(x), corner(x) + mix(36.0, -26.0, uLid.z) * arc(x), max(shutNow(), uLid.z * 0.36))); }
  vec4 over(vec4 a, vec3 c, float k){ float o = k + a.a * (1.0 - k); return vec4(o > 0.0 ? (c * k + a.rgb * a.a * (1.0 - k)) / o : c, o); }`;
const eyeBody = `
  { vec2 p = vec2(vUv.x, 1.0 - vUv.y) * 256.0; float px = max(fwidth(p.x), fwidth(p.y)) * 0.75 + 0.2;
    float x = (p.x - 129.0) / 85.0, xc = clamp(x, -1.0, 1.0);
    float up = topLid(xc), dn = lowLid(xc);
    float sUp = (topLid(min(1.0, xc + 0.02)) - topLid(max(-1.0, xc - 0.02))) / (85.0 * (min(1.0, xc + 0.02) - max(-1.0, xc - 0.02)));
    float side = abs(x) > 1.0 ? (abs(x) - 1.0) * 85.0 : 0.0;
    float dUp = length(vec2((p.y - up) / sqrt(1.0 + sUp * sUp), side));
    float in0 = smoothstep(-px, px, p.y - up) * smoothstep(-px, px, dn - p.y) * step(abs(x), 1.0);
    vec4 c = vec4(1.0, 0.985, 0.965, in0);
    // Iris, pupil and two lights. The gaze moves all but the lights, which belong to the sky.
    vec2 e = p - vec2(125.0, 135.0) - uGaze * vec2(vSide * 21.0, 17.0);
    float r = length(e / vec2(60.0, 75.0)); float aa = px / 60.0;
    vec3 deep = uIris * 0.3, light = mix(uIris, vec3(1.0), 0.45);
    float y = e.y / 75.0;
    vec3 ir = mix(deep, uIris, smoothstep(-1.0, -0.12, y)); ir = mix(ir, light, smoothstep(0.0, 1.0, y));
    float a = atan(e.y, e.x); ir *= 1.0 + 0.16 * sin(a * 23.0 + 2.0 * sin(a * 7.0)) * smoothstep(0.42, 0.62, r) * smoothstep(0.98, 0.8, r);
    ir += light * 0.32 * exp(-pow((r - 0.74) / 0.12, 2.0)) * smoothstep(0.1, 0.9, y);
    ir = mix(ir, deep * 0.55, smoothstep(0.84, 0.97, r));
    c.rgb = mix(c.rgb, ir, smoothstep(1.0 + aa, 1.0 - aa, r));
    c.rgb = mix(c.rgb, vec3(0.012, 0.012, 0.022), smoothstep(1.0 + aa * 2.0, 1.0 - aa * 2.0, length(e / vec2(27.0, 37.0))));
    // The lid throws a shade on the eye below it.
    c.rgb *= mix(vec3(0.42, 0.45, 0.6), vec3(1.0), smoothstep(0.0, 46.0, p.y - up));
    vec2 h = e * vec2(1.0, 1.0) + uGaze * vec2(vSide * 9.0, 7.0);
    c.rgb = mix(c.rgb, vec3(1.0), smoothstep(1.0 + aa * 3.0, 1.0 - aa * 3.0, length((h - vec2(vSide * -23.0, -33.0)) / vec2(18.0, 23.0))));
    c.rgb = mix(c.rgb, vec3(1.0), 0.8 * smoothstep(1.0 + aa * 5.0, 1.0 - aa * 5.0, length((h - vec2(vSide * 25.0, 35.0)) / vec2(9.0, 11.0))));
    // Crease above the lid, lash line and lashes, and a thin lower line.
    float open = 1.0 - shutNow();
    float fold = topLid(xc * 0.94) - 17.0 * open - 5.0;
    c = over(c, vec3(0.36, 0.15, 0.1), 0.34 * open * smoothstep(px + 2.2, 0.0, abs(p.y - fold)) * smoothstep(0.98, 0.72, abs(x)));
    vec3 ink = vec3(0.018, 0.012, 0.014);
    float thick = mix(3.2, 6.6, smoothstep(-1.0, 0.8, x)) + uLash * 1.2; thick *= mix(0.4, 1.0, smoothstep(0.0, 0.6, arc(xc)));
    float k = smoothstep(px, -px, dUp - thick);
    if (uLash > 0.5) for (int i = 0; i < 3; i++) {
      float q = 0.52 + float(i) * 0.22; vec2 b = vec2(129.0 + q * 85.0, topLid(q)); vec2 t = b + mix(vec2(23.0, 13.0), vec2(16.0 + float(i) * 8.0, -27.0 + float(i) * 7.0), open);
      k = max(k, smoothstep(px, -px, seg(p, b, t, 5.0, 1.2)));
    }
    c = over(c, vec3(0.24, 0.1, 0.075), 0.75 * open * smoothstep(px + 1.6, 0.0, abs(p.y - dn)) * smoothstep(0.62, 0.3, abs(x)));
    c = over(c, ink, k);
    diffuseColor = c; if (c.a < 0.004) discard; }`;

export function eyesMaterial(color: string, lashes: boolean) {
  const u = { uLid: { value: new THREE.Vector4(0, 0, 0, 0) }, uGaze: { value: new THREE.Vector2() }, uIris: { value: new THREE.Color(color) }, uLash: { value: +lashes } };
  const m = patchMaterial(u, eyeHead, eyeBody, 'figure-eye', 0.5);
  m.userData.u = u;
  m.userData.set = (e: EyeSet) => {
    u.uLid.value.set(e.shut.x, e.shut.y, e.joy, e.wide);
    u.uGaze.value.copy(e.look);
  };
  return m;
}

const lipHead = `
  uniform vec4 uLips;
  float bow(float x){ return pow(max(0.0, 1.0 - pow(abs(x), 2.1)), 0.72); }
  float upLip(float x){ float o = smoothstep(2.0, 22.0, uLips.y); return -uLips.z * 0.42 + uLips.z * mix(1.0, 0.36, o) * (1.0 - x * x) - uLips.y * 0.16 * bow(x); }
  float lowLip(float x){ return -uLips.z * 0.42 + uLips.z * (1.0 - x * x) * mix(1.0, 0.75, smoothstep(2.0, 22.0, uLips.y)) + uLips.y * 0.84 * bow(x); }`;
const lipBody = `
  { vec2 p = vec2(vUv.x * 128.0 - 64.0 - uLips.w, (1.0 - vUv.y) * 96.0 - 44.0); float px = max(fwidth(p.x), fwidth(p.y)) * 0.75 + 0.1;
    float x = p.x / uLips.x, xc = clamp(x, -1.0, 1.0), w = 0.03;
    float a = upLip(xc), b = lowLip(xc);
    float x0 = max(-1.0, xc - w), x1 = min(1.0, xc + w), run = uLips.x * (x1 - x0);
    float sa = (upLip(x1) - upLip(x0)) / run, sb = (lowLip(x1) - lowLip(x0)) / run;
    float side = max(0.0, abs(p.x) - uLips.x);
    float da = length(vec2((p.y - a) / sqrt(1.0 + sa * sa), side)), db = length(vec2((p.y - b) / sqrt(1.0 + sb * sb), side));
    float inside = smoothstep(-px, px, p.y - a) * smoothstep(-px, px, b - p.y) * step(abs(x), 1.0);
    vec3 c = mix(vec3(0.2, 0.018, 0.03), vec3(0.1, 0.008, 0.018), smoothstep(0.0, 0.7, (p.y - a) / max(1.0, b - a)));
    c = mix(c, vec3(0.82, 0.2, 0.24), smoothstep(1.0 + px * 0.06, 1.0 - px * 0.06, length((p - vec2(0.0, b + 4.0)) / vec2(uLips.x * 0.58, max(3.0, uLips.y * 0.5)))));
    c = mix(c, vec3(0.98, 0.97, 0.94), smoothstep(px, -px, p.y - a - min(9.0, uLips.y * 0.3)) * smoothstep(6.0, 13.0, uLips.y));
    float line = smoothstep(px, -px, min(da, db) - mix(2.7, 2.1, smoothstep(0.0, 20.0, uLips.y)));
    c = mix(c, vec3(0.2, 0.045, 0.048), line);
    diffuseColor = vec4(c, max(inside, line)); if (diffuseColor.a < 0.004) discard; }`;
export function lipsMaterial() {
  const u = { uLips: { value: new THREE.Vector4(29, 0, 21, 0) } };
  const m = patchMaterial(u, lipHead, lipBody, 'figure-lips', 0.62);
  m.userData.set = (l: LipSet) => void u.uLips.value.set(l.w, l.open, l.curl, l.slant);
  return m;
}

/** Named mouths. The rig glides from one to the next. */
export const lips = {
  smile: { w: 29, open: 0, curl: 21, slant: 0 },
  laugh: { w: 35, open: 33, curl: 17, slant: 0 },
  grin: { w: 34, open: 17, curl: 19, slant: 0 },
  aa: { w: 23, open: 25, curl: 7, slant: 0 },
  ee: { w: 29, open: 11, curl: 10, slant: 0 },
  oh: { w: 13, open: 24, curl: 0, slant: 0 },
  mm: { w: 23, open: 0, curl: 8, slant: 0 },
  hm: { w: 15, open: 0, curl: 2, slant: 7 },
  sad: { w: 21, open: 0, curl: -15, slant: 0 },
  puff: { w: 19, open: 9, curl: 0, slant: 0 },
} satisfies Record<string, LipSet>;
export type Lips = keyof typeof lips;
/** Syllables, in an order that never sounds like a machine. */
const babble: Lips[] = ['aa', 'mm', 'ee', 'oh', 'aa', 'ee', 'mm', 'aa', 'oh', 'mm', 'smile', 'aa', 'ee', 'oh', 'mm', 'ee', 'smile'];
export const syllable = (t: number) => babble[Math.floor(t * 7.5 + Math.sin(t * 2.1) * 0.8 + 1000) % babble.length];
