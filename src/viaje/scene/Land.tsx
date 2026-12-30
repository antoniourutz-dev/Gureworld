import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { surfaceTime, skyMaterial, type SkyLook } from '../../world/Finish';
import { groundAt, hash, isleBox, isleIds, isleOf, noise, onStrip, roadAt, roadHalf, roads, strips, villageIds, villages, yawOf, type IsleId } from '../land';
import { rocks, trees, walkable, type Kind } from '../towns';

const isles: IsleId[] = isleIds;
export const day: SkyLook = { top: '#1f6fc4', mid: '#6db8ec', horizon: '#dff1fb', sun: [0.52, 0.5, 0.42], glow: '#fff0c8', cloud: '#ffffff', shade: '#a9c3dc', cover: 0.46 };
export const dusk: SkyLook = { top: '#2f4f98', mid: '#c98aa8', horizon: '#ffd6a0', sun: [-0.62, 0.24, 0.5], glow: '#ffcf8a', cloud: '#ffe3c8', shade: '#a784a8', cover: 0.42 };

const glNoise = `
  float lh(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(lh(i), lh(i+vec2(1,0)), f.x), mix(lh(i+vec2(0,1)), lh(i+vec2(1,1)), f.x), f.y); }
  float lf(vec2 p){ return ln(p) * 0.55 + ln(p * 2.1 + 5.0) * 0.3 + ln(p * 4.3 + 9.0) * 0.15; }`;

/** Sky, and the light that everything receives from it. */
export function Heaven({ look }: { look: SkyLook }) {
  const { gl, scene } = useThree();
  const mat = useMemo(() => skyMaterial(look), [look]);
  const ref = useRef<T.Mesh>(null);
  useEffect(() => {
    // Paint and glass mirror this very sky, not the lamps of a studio.
    const pm = new T.PMREMGenerator(gl),
      s = new T.Scene(),
      ball = new T.Mesh(new T.SphereGeometry(40, 32, 20), mat),
      floor = new T.Mesh(new T.CircleGeometry(39, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#7d8f63' }));
    floor.position.y = -3;
    s.add(ball, floor);
    const env = pm.fromScene(s, 0.02, 0.1, 100),
      old = scene.environment;
    scene.environment = env.texture;
    scene.environmentIntensity = 0.62;
    return () => {
      scene.environment = old;
      env.dispose();
      pm.dispose();
      ball.geometry.dispose();
      floor.geometry.dispose();
    };
  }, [gl, scene, mat]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(({ camera }) => void ref.current!.position.copy(camera.position));
  return (
    <mesh ref={ref} material={mat} renderOrder={-9} frustumCulled={false}>
      <sphereGeometry args={[3600, 40, 22]} />
    </mesh>
  );
}

/** The sun follows the player in steps of one shadow texel, so shadows never shimmer. */
export function Sun({ look, eye, low }: { look: SkyLook; eye: RefObject<{ x: number; y: number; z: number; wide: number }>; low: boolean }) {
  const l = useRef<T.DirectionalLight>(null),
    size = low ? 1024 : 2048,
    dir = useMemo(() => new T.Vector3(...look.sun).normalize(), [look]),
    q = useMemo(() => {
      const m = new T.Matrix4().lookAt(dir, new T.Vector3(), new T.Vector3(0, 1, 0));
      return { m, i: m.clone().invert(), v: new T.Vector3() };
    }, [dir]);
  const last = useRef(0);
  useFrame(() => {
    const s = l.current!,
      e = eye.current,
      w = e.wide;
    if (Math.abs(w - last.current) > w * 0.12) {
      last.current = w;
      const c = s.shadow.camera;
      c.left = c.bottom = -w;
      c.right = c.top = w;
      c.updateProjectionMatrix();
    }
    const step = (last.current * 2) / size;
    q.v.set(e.x, e.y, e.z).applyMatrix4(q.i);
    q.v.x = Math.round(q.v.x / step) * step;
    q.v.y = Math.round(q.v.y / step) * step;
    q.v.applyMatrix4(q.m);
    s.target.position.copy(q.v);
    s.position.copy(q.v).addScaledVector(dir, 260);
    s.target.updateMatrixWorld();
  });
  return (
    <>
      <directionalLight ref={l} color={look === dusk ? '#ffc890' : '#fff0d4'} intensity={look === dusk ? 2.5 : 3} castShadow shadow-mapSize={[size, size]} shadow-camera-near={20} shadow-camera-far={620} shadow-bias={-0.0004} shadow-normalBias={0.05} shadow-radius={2.4} />
      <hemisphereLight args={[look === dusk ? '#c9b2d8' : '#cfe6fb', '#8a9a62', 0.95]} />
    </>
  );
}

const tone = {
  grass: new T.Color('#6d9f42'),
  dry: new T.Color('#a9b35a'),
  deep: new T.Color('#4b8038'),
  sand: new T.Color('#ecd9a4'),
  black: new T.Color('#4a444a'),
  rock: new T.Color('#8b8478'),
  lava: new T.Color('#4d4247'),
  snow: new T.Color('#f7fbff'),
  soil: new T.Color('#9c7f55'),
};
/** What grows at one point: colour, and how much grass, rock and snow. */
function coat(id: IsleId, x: number, y: number, z: number, slope: number, c: T.Color) {
  const n = noise(x * 0.021 + 7, z * 0.021 + 3),
    m = noise(x * 0.09, z * 0.09);
  c.copy(tone.grass).lerp(tone.dry, Math.max(0, n * 1.5 - 0.55)).lerp(tone.deep, Math.max(0, m * 1.2 - 0.6));
  let green = 1,
    rock = T.MathUtils.smoothstep(slope, 0.62, 1.0),
    snow = 0;
  const su = id === 'suharri';
  if (su) {
    const d = Math.hypot(x - 930, z + 1190);
    rock = Math.max(rock, T.MathUtils.smoothstep(150 - d + m * 26, 34, 70));
  } else if (id === 'haizealde') snow = T.MathUtils.smoothstep(y + (m - 0.5) * 16 + (n - 0.5) * 10, 54, 66) * (1 - T.MathUtils.smoothstep(slope, 1.0, 1.5));
  // Around Elurtza there is always some snow.
  if (id === 'haizealde') snow = Math.max(snow, T.MathUtils.smoothstep(villages.elurtza.r + 26 - Math.hypot(x - villages.elurtza.x, z - villages.elurtza.z) + (m - 0.5) * 34, 0, 16) * 0.96);
  c.lerp(su ? tone.lava : tone.rock, rock * 0.94);
  const beach = 1 - T.MathUtils.smoothstep(y + (m - 0.5) * 0.9, 1.0, 2.1);
  c.lerp(su ? tone.black : tone.sand, beach);
  c.lerp(tone.snow, snow);
  green *= (1 - rock) * (1 - beach) * (1 - snow);
  if (id === 'haizealde') {
    const r = roadAt(x, z);
    if (r) {
      const s = 1 - T.MathUtils.smoothstep(r.d, roadHalf + 0.4, roadHalf + 2.6);
      c.lerp(tone.soil, s * 0.7);
      green *= 1 - s;
    }
  }
  for (const k of villageIds) {
    const v = villages[k];
    if (v.isle !== id) continue;
    const s = 1 - T.MathUtils.smoothstep(Math.hypot(x - v.x, z - v.z) + (m - 0.5) * 9, 20, 28);
    green *= 1 - s;
    c.lerp(tone.soil, s * 0.35);
  }
  if (onStrip(x, z, 15)) green = 0;
  return { green, rock, snow };
}
function islandParts(id: IsleId, low: boolean) {
  const g = isleOf(id),
    jump = low ? 2 : 1,
    per = 34,
    tiles: T.BufferGeometry[] = [],
    cells = Math.floor((g.n - 1) / jump),
    c = new T.Color();
  const H = (i: number, j: number) => g.h[Math.max(0, Math.min(g.n - 1, j)) * g.n + Math.max(0, Math.min(g.n - 1, i))];
  for (let tj = 0; tj < cells; tj += per)
    for (let ti = 0; ti < cells; ti += per) {
      const nx = Math.min(per, cells - ti),
        nz = Math.min(per, cells - tj),
        p: number[] = [],
        nn: number[] = [],
        col: number[] = [],
        mix: number[] = [],
        idx: number[] = [];
      let top = -99;
      for (let b = 0; b <= nz; b++)
        for (let a = 0; a <= nx; a++) {
          const i = (ti + a) * jump,
            j = (tj + b) * jump,
            x = g.x - g.half + i * g.step,
            z = g.z - g.half + j * g.step,
            y = H(i, j),
            sx = (H(i + 1, j) - H(i - 1, j)) / (2 * g.step),
            sz = (H(i, j + 1) - H(i, j - 1)) / (2 * g.step),
            l = Math.hypot(sx, 1, sz);
          top = Math.max(top, y);
          // Big triangles must not cut through the tar.
          const road = low && id === 'haizealde' ? roadAt(x, z) : null;
          p.push(x, road && road.d < roadHalf + 6 ? y - 0.45 : y, z);
          nn.push(-sx / l, 1 / l, -sz / l);
          const k = coat(id, x, y, z, Math.hypot(sx, sz), c);
          col.push(c.r, c.g, c.b);
          mix.push(k.green, k.rock, k.snow);
        }
      if (top < -7) continue;
      const w = nx + 1;
      for (let b = 0; b < nz; b++)
        for (let a = 0; a < nx; a++) {
          const q = b * w + a;
          idx.push(q, q + w, q + 1, q + 1, q + w, q + w + 1);
        }
      const t = new T.BufferGeometry();
      t.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      t.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
      t.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      t.setAttribute('aMix', new T.Float32BufferAttribute(mix, 3));
      t.setIndex(idx);
      t.computeBoundingSphere();
      tiles.push(t);
    }
  return tiles;
}
function earth() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix; varying vec3 vMix; varying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix; vAt = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMix; varying vec3 vAt; vec3 eBump; ${glNoise}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        { vec2 q = vAt.xz; float d = length(vViewPosition); float near = 1.0 - smoothstep(18.0, 80.0, d), mid = 1.0 - smoothstep(120.0, 520.0, d);
          float a = lf(q * 0.23), b = lf(q * 1.7), g = ln(q * 13.0);
          vec3 c = diffuseColor.rgb;
          c *= 1.0 + (a - 0.5) * 0.36 * mid;
          vec3 turf = c * (0.80 + b * 0.36 + (g - 0.5) * 0.4 * near); turf = mix(turf, turf * vec3(1.16, 1.1, 0.72), smoothstep(0.56, 0.8, a) * 0.5);
          // Layers of stone, seen on the slopes
          float lay = lf(vec2(vAt.y * 0.55 + a * 2.4, (vAt.x + vAt.z) * 0.05)); vec3 stone = c * (0.62 + lay * 0.62 + (b - 0.5) * 0.34);
          vec3 other = c * (0.92 + b * 0.16 + (g - 0.5) * 0.12 * near);
          c = mix(mix(other, stone, vMix.y), turf, clamp(vMix.x, 0.0, 1.0)); c = mix(c, vec3(0.9, 0.95, 1.0) * (0.9 + b * 0.12), vMix.z);
          float e = 0.12; vec2 h1 = vec2(lf((q + vec2(e, 0.0)) * 1.7) - b, lf((q + vec2(0.0, e)) * 1.7) - b) / e;
          eBump = vec3(h1.x, 0.0, h1.y) * (0.16 + vMix.y * 0.5) * (1.0 - vMix.z * 0.6) * (1.0 - smoothstep(26.0, 130.0, d));
          diffuseColor.rgb = c; }`,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal - (viewMatrix * vec4(eBump, 0.0)).xyz);');
  };
  m.customProgramCacheKey = () => 'viaje-earth';
  return m;
}
/** Tar with its painted lines, following the hills. */
function tarGeometry() {
  const p: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    nn: number[] = [],
    across = [-roadHalf - 0.5, -roadHalf, 0, roadHalf, roadHalf + 0.5];
  for (const r of roads) {
    const base = p.length / 3;
    r.p.forEach((q, i) => {
      for (const o of across) {
        const edge = Math.abs(o) > roadHalf;
        p.push(q.x - q.tz * o, q.y + (edge ? -0.35 : 0.02), q.z + q.tx * o);
        nn.push(0, 1, 0);
        uv.push(o, q.s);
      }
      if (i < r.p.length - 1) for (let k = 0; k < 4; k++) {
        const a = base + i * 5 + k;
        idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
      }
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (g.getAttribute('normal').getY(2) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}
type Floor = 'tar' | 'strip' | 'square';
function floorMaterial(kind: Floor) {
  const m = new T.MeshStandardMaterial({ roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = uv;');
    const paint = {
      tar: `float a = ln(q * 9.0), b = lf(q * 0.4); c = vec3(0.115, 0.122, 0.138) * (0.86 + b * 0.32 + (a - 0.5) * 0.3 * near); float x = abs(vF.x);
        float wear = 0.75 + 0.25 * step(0.3, a); float dash = step(0.45, fract(vF.y / 6.0)); float aa = fwidth(vF.x) + 0.01;
        c = mix(c, vec3(0.93, 0.90, 0.80), wear * dash * (1.0 - smoothstep(0.08, 0.08 + aa, x)));
        c = mix(c, vec3(0.93, 0.90, 0.80), wear * (1.0 - smoothstep(0.07, 0.07 + aa, abs(x - ${(roadHalf - 0.42).toFixed(2)}))));
        c = mix(c, vec3(0.42, 0.36, 0.27) * (0.8 + a * 0.4), smoothstep(${(roadHalf - 0.12).toFixed(2)}, ${(roadHalf + 0.1).toFixed(2)}, x + (b - 0.5) * 0.4));`,
      strip: `float a = ln(q * 7.0), b = lf(q * 0.2); c = vec3(0.17, 0.18, 0.2) * (0.86 + b * 0.3 + (a - 0.5) * 0.24 * near); float aa = fwidth(vF.x) + 0.01; float half1 = uLong; float y = abs(vF.y);
        vec3 w = vec3(0.92); c = mix(c, w, step(0.4, fract(vF.y / 16.0)) * (1.0 - smoothstep(0.28, 0.28 + aa, abs(vF.x))) * step(y, half1 - 34.0));
        c = mix(c, w, 1.0 - smoothstep(0.18, 0.18 + aa, abs(abs(vF.x) - 10.2)));
        float bars = step(half1 - 16.0, y) * step(y, half1 - 5.0) * step(abs(vF.x), 8.8) * step(0.42, fract(abs(vF.x) / 2.2)); c = mix(c, w, bars);
        float aim = step(half1 - 44.0, y) * step(y, half1 - 30.0) * step(2.6, abs(vF.x)) * step(abs(vF.x), 5.0); c = mix(c, w, aim);
        c *= 1.0 - 0.35 * smoothstep(3.4, 0.0, abs(abs(vF.x) - 1.7)) * step(half1 - 70.0, y);`,
      square: `vec2 k = vF * 1.15; float r = length(vF); vec2 i = floor(k), f = fract(k); float t = lh(i + 3.0); float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)); float a = lf(q * 0.6);
        c = mix(vec3(0.50, 0.45, 0.37), vec3(0.70, 0.64, 0.53), t) * (0.8 + a * 0.35); float ring = floor(r / 3.0); float gold = 1.0 - smoothstep(0.0, 0.16, abs(r - 12.0)) ; c = mix(c * 0.62, c, smoothstep(0.0, 0.07 + fwidth(k.x), e)); c = mix(c, vec3(0.42, 0.34, 0.28), gold);
        float ed = r + (lf(q * 1.3) - 0.5) * 3.4; if (ed > 21.6) discard;`,
    }[kind];
    s.uniforms.uLong = m.userData.long ?? { value: 130 };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vF; uniform float uLong; ${glNoise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 q = vF; vec3 c; float near = 1.0 - smoothstep(16.0, 70.0, length(vViewPosition)); ${paint} diffuseColor.rgb = c; }`);
  };
  m.customProgramCacheKey = () => 'viaje-floor-' + kind;
  return m;
}
/** A round square paved over the ground, following every bump. */
function squareGeometry(cx: number, cz: number, r = 23) {
  const g = new T.RingGeometry(0.01, r, 48, 14).rotateX(-Math.PI / 2),
    p = g.getAttribute('position'),
    uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      road = roadAt(cx + x, cz + z);
    uv.setXY(i, x, z);
    p.setXYZ(i, cx + x, groundAt(cx + x, cz + z) + (road && road.d < roadHalf + 1 ? -0.2 : 0.05), cz + z);
  }
  g.computeVertexNormals();
  return g;
}

/** All dry land: hills, roads, runways and squares. */
export function Lands({ low }: { low: boolean }) {
  const parts = useMemo(() => {
    const tiles = isles.flatMap((id) => islandParts(id, low)),
      soil = earth(),
      tar = tarGeometry(),
      mats = { tar: floorMaterial('tar'), square: floorMaterial('square') },
      runs = Object.values(strips).map((s) => {
        const g = new T.PlaneGeometry(24, s.half * 2 + 6, 1, 1).rotateX(-Math.PI / 2),
          uv = g.getAttribute('uv'),
          p = g.getAttribute('position'),
          m = floorMaterial('strip');
        for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i));
        m.userData.long = { value: s.half };
        return { s, g, m };
      }),
      squares = villageIds.map((k) => squareGeometry(villages[k].x, villages[k].z, k === 'suharri' ? 17 : 23));
    return { tiles, soil, tar, mats, runs, squares };
  }, [low]);
  useEffect(
    () => () => {
      [...parts.tiles, parts.tar, ...parts.squares, ...parts.runs.map((r) => r.g)].forEach((g) => g.dispose());
      [parts.soil, parts.mats.tar, parts.mats.square, ...parts.runs.map((r) => r.m)].forEach((m) => m.dispose());
    },
    [parts],
  );
  return (
    <>
      {parts.tiles.map((g, i) => (
        <mesh key={i} geometry={g} material={parts.soil} receiveShadow matrixAutoUpdate={false} />
      ))}
      <mesh geometry={parts.tar} material={parts.mats.tar} receiveShadow />
      {parts.squares.map((g, i) => (
        <mesh key={i} geometry={g} material={parts.mats.square} receiveShadow />
      ))}
      {parts.runs.map(({ s, g, m }) => (
        <mesh key={s.id} geometry={g} material={m} position={[s.x, s.y + 0.06, s.z]} rotation-y={yawOf(s.course)} receiveShadow />
      ))}
    </>
  );
}

// ---- Sea ----
const seaBox = { x: -500, z: -350, half: 2100, n: 700 };
function depthMap() {
  const n = seaBox.n,
    d = new Uint16Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = seaBox.x - seaBox.half + ((i + 0.5) / n) * seaBox.half * 2,
        z = seaBox.z - seaBox.half + ((j + 0.5) / n) * seaBox.half * 2;
      d[j * n + i] = T.DataUtils.toHalfFloat(Math.max(-16, Math.min(4, isles.some((k) => Math.abs(x - isleBox[k].x) < isleBox[k].half - 8 && Math.abs(z - isleBox[k].z) < isleBox[k].half - 8) ? groundAt(x, z) : -16)));
    }
  const t = new T.DataTexture(d, n, n, T.RedFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
/** Clear water near the beach, deep blue further out, foam on the shore and the sun on the waves. */
export function Sea({ look }: { look: SkyLook }) {
  const [mat, geo, map] = useMemo(() => {
    const map = depthMap();
    const g = new T.RingGeometry(1, 3500, 72, 40, 0);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i)),
        k = (r / 3500) ** 1.6;
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    const m = new T.ShaderMaterial({
      transparent: true,
      fog: true,
      uniforms: {
        ...T.UniformsUtils.clone(T.UniformsLib.fog),
        uDepth: { value: map },
        uTime: surfaceTime,
        uSun: { value: new T.Vector3(...look.sun).normalize() },
        uSky: { value: new T.Color(look.mid) },
        uHorizon: { value: new T.Color(look.horizon) },
        uGlow: { value: new T.Color(look.glow) },
      },
      vertexShader: `varying vec3 vW; #include <fog_pars_vertex>
        void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; #include <fog_vertex>
        }`.replace(/; #include/g, ';\n#include').replace('mvPosition; #', 'mvPosition;\n#'),
      fragmentShader: `uniform sampler2D uDepth; uniform float uTime; uniform vec3 uSun, uSky, uHorizon, uGlow; varying vec3 vW;
        #include <fog_pars_fragment>
        ${glNoise}
        float wave(vec2 p){ return ln(p * 0.16 + vec2(uTime * 0.16, uTime * 0.1)) * 0.6 + ln(p * 0.43 - vec2(uTime * 0.3, -uTime * 0.17)) * 0.28 + ln(p * 1.3 + vec2(-uTime * 0.5, uTime * 0.62)) * 0.12; }
        void main(){
          vec2 q = vW.xz; vec2 uv = (q - vec2(${seaBox.x.toFixed(1)}, ${seaBox.z.toFixed(1)}) + ${seaBox.half.toFixed(1)}) / ${(seaBox.half * 2).toFixed(1)};
          float deep = uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ? -texture2D(uDepth, uv).r : 16.0;
          vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
          float e = 0.35 + dist * 0.004; float k = 1.0 / (1.0 + dist * 0.006); float h = wave(q);
          vec3 N = normalize(vec3((h - wave(q + vec2(e, 0.0))) / e * 1.5 * k, 1.0, (h - wave(q + vec2(0.0, e))) / e * 1.5 * k));
          float fres = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
          vec3 R = reflect(-V, N); vec3 sky = mix(uHorizon, uSky, smoothstep(0.0, 0.5, max(R.y, 0.0)));
          float t = smoothstep(0.0, 9.0, deep); vec3 body = mix(vec3(0.16, 0.62, 0.62), vec3(0.018, 0.17, 0.30), t); body = mix(body, vec3(0.012, 0.10, 0.22), smoothstep(8.0, 16.0, deep));
          body += vec3(0.02, 0.11, 0.10) * smoothstep(0.5, 0.75, h) * k;
          vec3 c = mix(body, sky, fres * 0.86);
          float sp = pow(max(dot(R, uSun), 0.0), 260.0); c += uGlow * sp * 3.0 + uGlow * pow(max(dot(R, uSun), 0.0), 24.0) * 0.12;
          float lace = lf(q * 0.55 + vec2(uTime * 0.12, -uTime * 0.08)); float run = sin(deep * 2.6 + uTime * 1.1 + lace * 5.0) * 0.5 + 0.5;
          float foam = (1.0 - smoothstep(0.0, 1.5, deep)) * smoothstep(0.42, 0.7, lace + run * 0.32) + (1.0 - smoothstep(0.0, 0.3, deep)) * 0.7;
          foam += smoothstep(0.80, 0.9, h + ln(q * 2.2) * 0.12) * 0.5 * k * smoothstep(6.0, 12.0, deep);
          c = mix(c, vec3(0.97), clamp(foam, 0.0, 0.92));
          float al = mix(0.55, 0.98, smoothstep(0.0, 3.4, deep)); al = max(al, max(foam, fres));
          gl_FragColor = vec4(c, al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    return [m, g, map] as const;
  }, [look]);
  useEffect(() => () => (mat.dispose(), geo.dispose(), map.dispose()), [mat, geo, map]);
  const ref = useRef<T.Mesh>(null);
  useFrame(({ camera }) => {
    ref.current!.position.set(Math.round(camera.position.x / 8) * 8, 0, Math.round(camera.position.z / 8) * 8);
  });
  return <mesh ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={1} />;
}

// ---- Trees ----
function painted(g: T.BufferGeometry, f: (x: number, y: number, z: number) => string, leaf: number) {
  const q = g.index ? g.toNonIndexed() : g,
    p = q.getAttribute('position'),
    c = new T.Color(),
    col: number[] = [],
    l: number[] = [];
  for (let i = 0; i < p.count; i++) {
    c.set(f(p.getX(i), p.getY(i), p.getZ(i)));
    col.push(c.r, c.g, c.b);
    l.push(leaf);
  }
  q.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  q.setAttribute('aLeaf', new T.Float32BufferAttribute(l, 1));
  q.deleteAttribute('uv');
  return q;
}
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
/** A lump of leaves: rough outline, soft shading as if it were one round crown. */
function lump(x: number, y: number, z: number, r: number, flat: number, tones: string[], seed: number, cy: number, det: number) {
  const g = new T.IcosahedronGeometry(1, det),
    p = g.getAttribute('position'),
    nn = g.getAttribute('normal'),
    a = new T.Color(tones[0]),
    b = new T.Color(tones[1]),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const w = 1 + (noise(v.x * 2.3 + seed, v.y * 2.3 + v.z * 1.9 + seed * 3) - 0.5) * 0.62;
    p.setXYZ(i, x + v.x * r * w, y + v.y * r * flat * w, z + v.z * r * w);
    const o = new T.Vector3(p.getX(i), (p.getY(i) - cy) * 1.1, p.getZ(i)).normalize().lerp(v, 0.45).normalize();
    nn.setXYZ(i, o.x, o.y, o.z);
  }
  const lo = y - r * flat,
    k = new T.Color();
  return painted(g, (_, h) => '#' + k.copy(a).lerp(b, T.MathUtils.clamp((h - lo) / (2 * r * flat), 0, 1)).getHexString(), 1);
}
function treeGeometry(kind: Kind, far: boolean) {
  const bark = (h: number, r0: number, r1: number, x = 0, z = 0) => {
      const g = new T.CylinderGeometry(r1, r0, h, far ? 5 : 8, 1, true).translate(x, h / 2, z);
      return painted(g, (_, y) => (y < h * 0.3 ? '#5a3f2b' : '#7a583c'), 0);
    },
    d = far ? 1 : 2;
  if (kind === 'pine') {
    const parts = [bark(2, 0.26, 0.2)];
    const n = far ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        r = 1.95 * (1 - t * 0.78),
        g = new T.ConeGeometry(r, 2.7 * (1 - t * 0.35) * (far ? 1.45 : 1), far ? 7 : 13, far ? 1 : 2, true),
        p = g.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const a = Math.atan2(p.getZ(k), p.getX(k)),
          q = 1 + Math.sin(a * 6 + i * 2) * 0.12,
          low = p.getY(k) < 0;
        p.setX(k, p.getX(k) * q);
        p.setZ(k, p.getZ(k) * q);
        if (low) p.setY(k, p.getY(k) - 0.18 + Math.sin(a * 6 + i * 2) * 0.12);
      }
      g.translate(0, 2.1 + t * 5.2, 0);
      g.computeVertexNormals();
      const y0 = 2.1 + t * 5.2;
      parts.push(painted(g, (_, y) => (y < y0 - 0.5 ? '#2b5f38' : y < y0 + 0.5 ? '#3a7a45' : '#4f9152'), 1));
    }
    return mergeGeometries(parts)!;
  }
  if (kind === 'palm') {
    const parts = [bark(5.6, 0.26, 0.17)];
    for (let i = 0; i < (far ? 6 : 10); i++) {
      const a = i * 2.39996,
        g = new T.PlaneGeometry(0.9, 3.2, 2, 5).translate(0, 1.6, 0),
        p = g.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k) / 3.2,
          x = p.getX(k) * Math.sin(Math.max(0.08, 1 - Math.abs(y - 0.45) * 1.5) * 1.57);
        p.setXYZ(k, x, 0.75 * Math.sin(y * 2.4) - y * y * 1.7 - Math.abs(x) * 0.5, y * 2.9);
      }
      g.rotateY(a);
      g.translate(0, 5.5, 0);
      g.computeVertexNormals();
      parts.push(painted(g, (x, _, z) => (Math.hypot(x, z) > 1.8 ? '#8fc04a' : '#4f9438'), 1));
    }
    return mergeGeometries(parts)!;
  }
  if (kind === 'apple') {
    const t = ['#4f8f34', '#93c84c'],
      parts = [bark(1.7, 0.2, 0.15), lump(0, 2.75, 0, 1.45, 0.8, t, 1, 2.6, d)];
    if (!far) {
      parts.push(lump(0.95, 2.35, 0.2, 0.86, 0.85, t, 4, 2.6, d), lump(-0.85, 2.45, -0.3, 0.92, 0.85, t, 7, 2.6, d));
      for (let i = 0; i < 15; i++) {
        const a = i * 2.39996,
          y = 1.95 + ((i * 0.41) % 1.5),
          r = 1.5 * Math.sqrt(Math.max(0.1, 1 - ((y - 2.7) / 1.3) ** 2));
        parts.push(painted(new T.IcosahedronGeometry(0.14, 1).translate(Math.cos(a) * r, y, Math.sin(a) * r), () => '#e0322a', 0));
      }
    }
    return mergeGeometries(parts)!;
  }
  const t = ['#35702c', '#83bb42'];
  return mergeGeometries(far ? [bark(2.6, 0.34, 0.24), lump(0, 5, 0, 1.95, 0.86, t, 2, 4.4, 1), lump(1.05, 4.1, 0.5, 1.5, 0.86, t, 5, 4.4, 1), lump(-1, 4.1, -0.5, 1.6, 0.86, t, 8, 4.4, 1)] : [bark(2.9, 0.36, 0.24), lump(0, 5.1, 0, 1.85, 0.86, t, 2, 4.4, 2), lump(1.35, 4.1, 0.4, 1.3, 0.86, t, 5, 4.4, 2), lump(-1.2, 4.3, 0.55, 1.35, 0.86, t, 8, 4.4, 2), lump(-0.1, 4.0, -1.3, 1.35, 0.86, t, 11, 4.4, 2)])!;
}
function leafy(far: boolean) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: T.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = surfaceTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLeaf; uniform float uTime; varying float vLeaf; varying vec3 vAt;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvLeaf = aLeaf; vAt = position;
        #ifdef USE_INSTANCING
          vec2 org = instanceMatrix[3].xz; float sw = sin(uTime * 1.3 + org.x * 0.07 + org.y * 0.05) * 0.5 + 0.5; float up = max(0.0, transformed.y - 1.5);
          transformed.xz += up * up * 0.0042 * (0.4 + sw) + aLeaf * sin(uTime * 3.1 + position.x * 3.0 + position.z * 2.7 + org.x) * 0.022; vAt += vec3(org.x, 0.0, org.y);
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vLeaf; varying vec3 vAt; ${glNoise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float near = 1.0 - smoothstep(20.0, 90.0, length(vViewPosition)); vec2 a = vAt.xy * 3.4 + vAt.z * 2.1, b = vAt.zy * 3.4 + vAt.x * 2.1; float n = ln(a) * 0.5 + ln(b) * 0.5; float f = ln(a * 3.1) * 0.5 + ln(b * 3.1) * 0.5;
          diffuseColor.rgb *= mix(1.0, 0.55 + n * 0.55 + f * 0.36, vLeaf * (0.35 + 0.65 * near)); ${far ? '' : 'if (vLeaf > 0.5 && near > 0.3 && f * 0.6 + n * 0.4 < 0.2) discard;'} }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.9, 1.0, 0.5) * vLeaf * 0.09;');
  };
  m.customProgramCacheKey = () => 'viaje-leaf' + far;
  return m;
}
/** Trees near the player are full; those far away are simple. The two sets change places as the player moves. */
export function Woods({ eye, low, reach = 95 }: { eye: RefObject<{ x: number; y: number; z: number; wide: number }>; low: boolean; reach?: number }) {
  const kinds: Kind[] = ['oak', 'pine', 'apple', 'palm'];
  const sets = useMemo(
    () =>
      kinds.map((kind) => {
        const list = trees.filter((t) => t.kind === kind),
          o = new T.Object3D(),
          mats = list.map((t) => {
            o.position.set(t.x, t.y, t.z);
            o.rotation.set(0, t.turn, 0);
            o.scale.set(t.s, t.s * (0.92 + hash(t.x | 0, 5) * 0.2), t.s);
            o.updateMatrix();
            return o.matrix.clone();
          }),
          hue = list.map((t) => new T.Color().setHSL(0.24, 0.0, 0.5).setRGB(0.86 + hash(t.x | 0, 1) * 0.3, 0.9 + hash(t.z | 0, 2) * 0.2, 0.84 + hash(t.x | 0, 3) * 0.24));
        return { kind, list, mats, hue, near: treeGeometry(kind, false), far: treeGeometry(kind, true) };
      }),
    [],
  );
  const mats = useMemo(() => [leafy(false), leafy(true)], []);
  const refs = useRef<(T.InstancedMesh | null)[]>([]);
  const last = useRef({ x: 1e9, z: 1e9 });
  useEffect(() => () => (sets.forEach((s) => (s.near.dispose(), s.far.dispose())), mats.forEach((m) => m.dispose())), [sets, mats]);
  useFrame(() => {
    const e = eye.current;
    if (Math.hypot(e.x - last.current.x, e.z - last.current.z) < 9) return;
    last.current = { x: e.x, z: e.z };
    const end = low ? 620 : 1500;
    sets.forEach((s, i) => {
      const a = refs.current[i * 2],
        b = refs.current[i * 2 + 1];
      if (!a || !b) return;
      let p = 0,
        q = 0;
      s.list.forEach((t, k) => {
        const d = Math.hypot(t.x - e.x, t.z - e.z);
        if (d > end) return;
        const m = d < reach ? a : b,
          n = d < reach ? p++ : q++;
        m.setMatrixAt(n, s.mats[k]);
        m.setColorAt(n, s.hue[k]);
      });
      for (const [m, n] of [[a, p], [b, q]] as const) {
        m.count = n;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
        m.computeBoundingSphere();
      }
    });
  });
  return (
    <>
      {sets.map((s, i) => [
        <instancedMesh key={s.kind} ref={(m) => void (refs.current[i * 2] = m)} args={[s.near, mats[0], s.list.length]} castShadow receiveShadow />,
        <instancedMesh key={s.kind + 'f'} ref={(m) => void (refs.current[i * 2 + 1] = m)} args={[s.far, mats[1], s.list.length]} receiveShadow />,
      ])}
    </>
  );
}
export function Rocks() {
  const ref = useRef<T.InstancedMesh>(null);
  const geo = useMemo(() => {
    const g = new T.IcosahedronGeometry(1, 2),
      p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)],
        w = 0.76 + noise(x * 1.7 + 4, y * 1.7 + z * 1.4 + 8) * 0.5;
      p.setXYZ(i, x * w, y * w * 0.78, z * w);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => {
    const o = new T.Object3D(),
      c = new T.Color();
    rocks.forEach((r, i) => {
      o.position.set(r.x, r.y + r.s * 0.2, r.z);
      o.rotation.set(0, r.turn, 0);
      o.scale.setScalar(r.s);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      ref.current!.setColorAt(i, c.set(r.x > 600 ? '#4a4247' : i % 3 ? '#9a938a' : '#877f74'));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, []);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, rocks.length]} castShadow receiveShadow>
      <meshStandardMaterial roughness={0.95} flatShading />
    </instancedMesh>
  );
}

/** Tufts around the player. The same blades move ahead as one walks, so the meadow never ends. */
export function Meadow({ eye, count }: { eye: RefObject<{ x: number; y: number; z: number; wide: number }>; count: number }) {
  const side = 72;
  const ref = useRef<T.InstancedMesh>(null);
  const geo = useMemo(() => {
    const p: number[] = [],
      c: number[] = [];
    for (let b = 0; b < 5; b++) {
      const a = b * 1.257,
        r = 0.1 + (b % 2) * 0.1,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        w = 0.05,
        h = 0.34 + (b % 3) * 0.1,
        lx = Math.cos(a) * 0.14,
        lz = Math.sin(a) * 0.14;
      p.push(x - w * Math.sin(a), 0, z + w * Math.cos(a), x + w * Math.sin(a), 0, z - w * Math.cos(a), x + lx, h, z + lz);
      c.push(0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 1.12, 1.12, 1.12);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    return g;
  }, []);
  const mat = useMemo(() => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = surfaceTime;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
          { vec2 o = instanceMatrix[3].xz; float w = sin(uTime * 1.7 + o.x * 0.21 + o.y * 0.16) + 0.4 * sin(uTime * 4.1 + o.x * 0.9); transformed.xz += position.y * position.y * vec2(0.42, 0.2) * w; }
          #endif`)
        // Blades take the light of the ground, not their own, so they melt into the meadow.
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);');
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'viaje-blade';
    return m;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  const cells = useMemo(() => Array.from({ length: count }, (_, i) => ({ u: hash(i, 1) * side, v: hash(i, 2) * side, x: 1e9, z: 1e9 })), [count]);
  const turn = useRef(0);
  useFrame(() => {
    const e = eye.current,
      m = ref.current!;
    m.visible = e.wide < 90;
    if (!m.visible) return;
    const o = dummy,
      c = shade;
    // A quarter of the blades is looked at in each frame.
    const from = turn.current++ % 4;
    let moved = false;
    for (let i = from; i < count; i += 4) {
      const q = cells[i],
        x = Math.floor((e.x - q.u) / side + 0.5) * side + q.u,
        z = Math.floor((e.z - q.v) / side + 0.5) * side + q.v;
      if (x === q.x && z === q.z) continue;
      q.x = x;
      q.z = z;
      moved = true;
      const y = groundAt(x, z),
        ok = y > 1.9 ? coat(x > 600 ? 'suharri' : x < -1500 ? 'harana' : z > 640 ? 'balea' : 'haizealde', x, y, z, 0, c).green : 0,
        s = ok > 0.55 ? (0.8 + hash(i, 5) * 0.7) * ok : 0;
      o.position.set(x, y - 0.03, z);
      o.rotation.set(0, i, 0);
      o.scale.set(s * 1.05, s * (0.42 + noise(x * 0.07, z * 0.07) * 0.62), s * 1.05);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const f = i % 41 === 0 ? 1 : 0;
      m.setColorAt(i, f ? bloom.set(['#fff3b0', '#ffffff', '#f3a6c4', '#b9a6f0'][i % 4]) : c.multiplyScalar(1.12));
    }
    if (moved) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} receiveShadow />;
}
const dummy = new T.Object3D(),
  shade = new T.Color(),
  bloom = new T.Color();
export { walkable };
/** Clouds one can fly through. */
export function Puffs({ look }: { look: SkyLook }) {
  const ref = useRef<T.InstancedMesh>(null);
  const list = useMemo(() => {
    const out: [number, number, number, number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const x = -2500 + hash(i, 21) * 4000,
        z = -1600 + hash(i, 22) * 2400,
        y = 205 + hash(i, 23) * 130,
        n = 5 + Math.floor(hash(i, 24) * 5);
      for (let k = 0; k < n; k++) out.push([x + (hash(i, k + 30) - 0.5) * 95, y + (hash(i, k + 50) - 0.3) * 13, z + (hash(i, k + 70) - 0.5) * 50, 15 + hash(i, k + 90) * 21, i]);
    }
    return out;
  }, []);
  const mat = useMemo(() => {
    const m = new T.MeshLambertMaterial({ color: look.cloud, transparent: true, depthWrite: false, emissive: look.shade, emissiveIntensity: 0.42 });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float f = max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0); diffuseColor.a = smoothstep(0.02, 0.72, f) * 0.62 * smoothstep(6.0, 60.0, length(vViewPosition)); }\n#include <opaque_fragment>`);
    };
    return m;
  }, [look]);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    const o = new T.Object3D();
    list.forEach(([x, y, z, s], i) => {
      o.position.set(x, y, z);
      o.scale.set(s * 1.3, s * 0.6, s);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <instancedMesh ref={ref} args={[undefined, mat, list.length]} frustumCulled={false} renderOrder={3}>
      <sphereGeometry args={[1, 16, 11]} />
    </instancedMesh>
  );
}
