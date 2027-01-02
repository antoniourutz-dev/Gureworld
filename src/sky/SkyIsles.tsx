import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { calm, Dragon, tones } from '../figure/Dragon';
import { Label, Model } from '../grand/Kit';
import { seeded } from '../grand/logic/util';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { IslandGround } from '../world/Finish';
import { Leaves, type Crown } from '../world/Nature';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { isleLook } from './look';
import { courseNames, isleNames } from './names';
import { courses, isleDoor, isles, ringR, rootDepth, skyIds, type Course, type Isle } from './plan';
import { courseStars, dragonAge, solvedAt, type Sky } from './progress';
import { tellSky, useSkyView } from './store';
import { chapters, traitOf } from './story';

type Rt = RefObject<WorldRuntimeState>;

/** A lump of grass over hanging rock, radius one. Colours live in the vertices. */
export function islandGeometry(look: (typeof isleLook)[Isle['id']], seed: number, depth: number) {
  const seg = 56,
    rand = seeded(seed),
    wave = [rand() * 6, rand() * 6, rand() * 6];
  const wob = (a: number, k: number) => Math.sin(a * 3 + wave[0]) * 0.035 + Math.sin(a * 7 + wave[1] + k * 5) * 0.028 + Math.sin(a * 13 + wave[2] - k * 9) * 0.02;
  // radius, height, how much colour goes from grass to rock
  const rows: [number, number, number][] = [
    [0, 0, 0], [0.34, 0.004, 0], [0.68, 0.002, 0], [0.92, 0, 0], [1.0, -0.018, 0.05], [1.03, -0.07, 0.25], [0.985, -0.12, 0.62], [0.95, -0.17, 1], [0.93, -0.3, 1],
    [0.82, -0.42, 1], [0.76, -0.56, 1], [0.6, -0.7, 1], [0.5, -0.86, 1], [0.33, -1.0, 1], [0.2, -1.14, 1], [0.04, -1.3, 1],
  ];
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const g0 = new T.Color(look.grass[0]),
    g1 = new T.Color(look.grass[1]),
    r0 = new T.Color(look.rock[0]),
    r1 = new T.Color(look.rock[1]),
    c = new T.Color(),
    d = new T.Color();
  rows.forEach(([r, y, k], j) => {
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2,
        rr = r * (1 + wob(a, y) * (j > 3 ? 1 + Math.min(2.4, -y * 3.6) : 0));
      pos.push(Math.cos(a) * rr, y * depth + (j > 6 ? Math.sin(a * 5 + j * 1.7 + wave[1]) * 0.035 : 0), Math.sin(a) * rr);
      const n = 0.5 + 0.5 * Math.sin(a * 4 + j * 2 + wave[2]) * Math.cos(a * 9 + j);
      c.copy(g0).lerp(g1, n);
      d.copy(r0).lerp(r1, Math.min(1, -y * 0.8 + (j % 2) * 0.28 + n * 0.2));
      c.lerp(d, k);
      col.push(c.r, c.g, c.b);
    }
  });
  const w = seg + 1;
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < seg; i++) {
      const a = j * w + i,
        b = a + w;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
export const land = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: T.DoubleSide });
const stone = new T.MeshStandardMaterial({ color: '#ece2cd', roughness: 0.7 });
const bark = new T.MeshStandardMaterial({ color: '#6f4a2c', roughness: 0.9 });
const straw = new T.MeshStandardMaterial({ color: '#b98a4a', roughness: 0.95 });

/** Falling water that thins into mist. */
const fallMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: T.DoubleSide,
  uniforms: { t: { value: 0 } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float t; varying vec2 u;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ float s = n(vec2(u.x * 9.0, u.y * 3.0 + t * 2.4)) * 0.6 + n(vec2(u.x * 24.0, u.y * 7.0 + t * 4.0)) * 0.4;
      float edge = smoothstep(0.0, 0.2, u.x) * smoothstep(1.0, 0.8, u.x); float a = edge * smoothstep(0.0, 0.55, u.y) * (0.35 + s * 0.65);
      gl_FragColor = vec4(mix(vec3(0.55, 0.82, 0.93), vec3(1.0), s), a * 0.85);
      #include <colorspace_fragment>
    }`,
});

const block = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => new T.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z);
/** The whole stone ring in one piece: eight of them hang in the sky at once. */
const ringStones = mergeGeometries([
  ...Array.from({ length: 13 }, (_, i) => {
    const a = -0.72 + (i / 12) * (Math.PI + 1.44);
    return block(0.52, 0.66, 0.72, Math.cos(a) * 2.05, 2.15 + Math.sin(a) * 2.05, 0, a);
  }),
  block(4.2, 0.32, 1.5, 0, 0.16, 0),
])!;
const twigs = (() => {
  const r = seeded(4),
    make = (skip: number) =>
      mergeGeometries(
        Array.from({ length: 64 }, (_, i) => {
          const a = (i / 64) * Math.PI * 6,
            tilt = (r() - 0.5) * 0.7,
            d = 2.35 + (i / 64) * 0.55 + r() * 0.16;
          return new T.BoxGeometry(0.13, 0.13, 1.5 + r() * 1.1).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt * 0.5, -a, tilt)).setPosition(Math.cos(a) * d, 0.2 + (i / 64) * 0.62 + r() * 0.12, Math.sin(a) * d));
        }).filter((_, i) => (i % 3 === 0) === !!skip),
      )!;
  return [make(0), make(1)];
})();

/** The door of an island: a stone ring with its colour turning inside. */
function Gate({ isle, lang, solved }: { isle: Isle; lang: AppLanguage; solved: number }) {
  const hue = isleLook[isle.id].hue;
  const core = useRef<T.Mesh>(null);
  const m = useMemo(
    () =>
      new T.ShaderMaterial({
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        uniforms: { t: { value: 0 }, hue: { value: new T.Color(hue) } },
        vertexShader: 'varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float t; uniform vec3 hue; varying vec2 u;
          void main(){ float r = length(u), a = atan(u.y, u.x); float s = sin(a * 3.0 + r * 9.0 - t * 1.6) * 0.5 + 0.5; float w = sin(a * 5.0 - r * 14.0 + t * 2.3) * 0.5 + 0.5;
            vec3 c = mix(hue, vec3(1.0), s * 0.45 + pow(1.0 - r, 2.0) * 0.8 + w * 0.12); gl_FragColor = vec4(c, smoothstep(1.0, 0.93, r) * 0.93);
            #include <colorspace_fragment>
          }`,
      }),
    [hue],
  );
  useEffect(() => () => m.dispose(), [m]);
  useFrame(({ clock }) => void (m.uniforms.t.value = clock.elapsedTime));
  const [x, , z] = isleDoor(isle);
  return (
    <group position={[x - isle.x, 0, z - isle.z]}>
      <mesh geometry={ringStones} material={stone} castShadow dispose={null} />
      <mesh ref={core} position-y={2.15} material={m}>
        <circleGeometry args={[1.85, 48]} />
      </mesh>
      {/* One lamp for every three challenges solved inside */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-1.2 + i * 0.8, 0.36, 0.62]}>
          <sphereGeometry args={[0.13, 14, 10]} />
          <meshStandardMaterial color={solved > i * 3 ? '#ffe28a' : '#b9b1a2'} emissive={solved > i * 3 ? '#ffb52e' : '#000000'} emissiveIntensity={1.2} />
        </mesh>
      ))}
      <Label text={isleNames[isle.id][lang]} bg={hue} size={1.05} position-y={5.3} />
    </group>
  );
}
function Nest({ sky, near }: { sky: Sky; near: RefObject<number> }) {
  const { finale } = useSkyView();
  const age = dragonAge(sky),
    motion = useRef(calm()),
    eggRef = useRef<T.Group>(null),
    glow = useRef<T.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (eggRef.current) {
      // It stirs more when someone comes close.
      const k = near.current < 12 ? 1 : 0.25,
        beat = Math.max(0, Math.sin(t * 2.1)) ** 6;
      eggRef.current.rotation.z = Math.sin(t * 11) * 0.09 * beat * k;
      if (glow.current) glow.current.emissiveIntensity = 0.22 + beat * 0.6 * k;
    }
  });
  const got = skyIds.filter((id) => sky.dragon.choices[id] !== undefined);
  return (
    <group position-z={-3.4}>
      <mesh geometry={twigs[0]} material={straw} castShadow dispose={null} />
      <mesh geometry={twigs[1]} material={bark} castShadow dispose={null} />
      <mesh position-y={0.32} material={straw} receiveShadow>
        <cylinderGeometry args={[2.3, 2, 0.35, 28]} />
      </mesh>
      {age === 0 && (
        <group ref={eggRef} position-y={0.7} scale={1.6}>
          <mesh position-y={0.95} scale={[0.86, 1.18, 0.86]} castShadow>
            <sphereGeometry args={[0.9, 40, 28]} />
            <meshStandardMaterial ref={glow} color="#2fae8c" emissive="#ffb52e" emissiveIntensity={0.25} roughness={0.28} metalness={0.2} />
          </mesh>
          {Array.from({ length: 26 }, (_, i) => {
            const y = 1 - (2 * (i + 0.5)) / 26,
              s = Math.sqrt(1 - y * y),
              a = i * 2.4;
            return (
              <mesh key={i} position={[Math.cos(a) * s * 0.78, 0.95 + y * 1.06, Math.sin(a) * s * 0.78]} scale={0.1 + (i % 3) * 0.03}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#ffe08a" emissive="#ffcf5a" emissiveIntensity={0.35} roughness={0.3} />
              </mesh>
            );
          })}
        </group>
      )}
      {age === 3 && !finale && (
        <group position={[0, 0.5, 0]}>
          <Dragon age={3} tone={tones[traitOf(sky)]} motion={motion} scale={1.25} />
        </group>
      )}
      {/* Memories of what was decided */}
      {got.map((id) => {
        const a = (skyIds.indexOf(id) / 8) * Math.PI * 2 + 0.39,
          w = chapters[id].ways[sky.dragon.choices[id]!];
        return (
          <group key={id} position={[Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6]} rotation-y={Math.PI / 2 - a}>
            <mesh position-y={0.22} material={stone} castShadow receiveShadow>
              <cylinderGeometry args={[0.5, 0.6, 0.44, 20]} />
            </mesh>
            <Model id={w.token} color={w.tint} position-y={0.44} scale={0.56} />
          </group>
        );
      })}
    </group>
  );
}
function Clouds({ count }: { count: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!,
      r = seeded(3);
    for (let i = 0; i < 22; i++) {
      const a = r() * 6.28,
        d = r() * 30,
        s = 16 + r() * 22,
        x = 64 + Math.cos(a) * d,
        y = 66 + Math.sin(a) * d * 0.6,
        k = g.createRadialGradient(x, y, 0, x, y, s);
      k.addColorStop(0, 'rgba(255,255,255,0.32)');
      k.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = k;
      g.fillRect(0, 0, 128, 128);
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  const root = useRef<T.Group>(null);
  // Every puff in a single draw: a quad that always faces the camera.
  const { geo, mat } = useMemo(() => {
    const r = seeded(11),
      at: number[] = [];
    for (let i = 0; i < count; i++) {
      const c = Math.floor(i / 6),
        a = c * 2.4,
        d = 30 + ((c * 29) % 96);
      at.push(Math.cos(a) * d + (r() - 0.5) * 15, 34 + ((c * 13) % 54) + r() * 3, Math.sin(a) * d + (r() - 0.5) * 9, 9 + r() * 9);
    }
    const plane = new T.PlaneGeometry(),
      geo = new T.InstancedBufferGeometry();
    geo.index = plane.index;
    geo.setAttribute('position', plane.getAttribute('position'));
    geo.setAttribute('uv', plane.getAttribute('uv'));
    geo.setAttribute('at', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    geo.instanceCount = count;
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { map: { value: map } },
      vertexShader: 'attribute vec4 at; varying vec2 u; varying float near; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(at.xyz, 1.0); near = smoothstep(2.0, 16.0, -p.z); p.xy += position.xy * vec2(1.5, 0.82) * at.w; gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform sampler2D map; varying vec2 u; varying float near; void main(){ vec4 c = texture2D(map, u); gl_FragColor = vec4(vec3(1.0), c.a * 0.74 * near);
        #include <colorspace_fragment>
      }`,
    });
    return { geo, mat };
  }, [count, map]);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame(({ clock }) => void (root.current!.rotation.y = clock.elapsedTime * 0.0035));
  return (
    <group ref={root}>
      <mesh geometry={geo} material={mat} frustumCulled={false} dispose={null} />
    </group>
  );
}

const ringGeo = new T.TorusGeometry(ringR, 0.24, 12, 60);
/** Rings hang facing the way through. */
const facing = (c: Course, i: number) => {
  const a = c.rings[Math.max(0, i - 1)],
    b = c.rings[Math.min(c.rings.length - 1, i + 1)];
  return Math.atan2(b[0] - a[0], b[2] - a[2]);
};
function Rings({ rt, sky, lang, finish }: { rt: Rt; sky: Sky; lang: AppLanguage; finish: (c: Course, seconds: number) => void }) {
  const { course: activeCourse } = useSkyView();
  const groups = useRef<Record<string, T.Group | null>>({});
  const run = useRef<{ c: Course; at: number; start: number; last: number } | null>(null);
  const needle = useRef<T.Group>(null);
  const rest = useRef(0);
  const open = courses.filter((c) => {
    switch (c.id) {
      case 'posta': case 'haizea': return true;
      case 'soros': return !!sky.courses.posta;
      case 'hodeiak': return courseStars(courses[0], sky.courses.haizea) > 0;
      case 'herensuge': return sky.dragon.crowned;
    }
  });
  const mats = useMemo(() => Object.fromEntries(courses.map((c) => [c.id, [1.3, 0.12].map((e) => new T.MeshStandardMaterial({ color: c.color, emissive: c.color, emissiveIntensity: e, roughness: 0.3, transparent: e < 1, opacity: e < 1 ? 0.4 : 1 }))])), []);
  useEffect(
    () => () => {
      Object.values(mats).flat().forEach((m) => m.dispose());
      tellSky({ course: null });
    },
    [mats],
  );
  useFrame(({ clock }) => {
    const r = rt.current,
      t = clock.elapsedTime,
      now = performance.now(),
      p = r.playerPos;
    const k = run.current;
    const inside = (c: Course, i: number) => {
      const [x, y, z] = c.rings[i];
      return Math.hypot(p.x - x, p.y + 1 - y, p.z - z) < ringR + 0.7;
    };
    const chime = (c: Course, i: number) => {
      const [x, y, z] = c.rings[i];
      AudioManager.playPianoNote(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31][i] / 12), 0.5, 0.34, 'crystal');
      r.fxQueue.push({ x, y, z, color: c.color, kind: 'star' });
    };
    if (!k) {
      if (r.flying && now > rest.current)
        for (const c of open)
          if ((!c.rotorOnly || r.vehicle === 'helikoptero') && inside(c, 0)) {
            run.current = { c, at: 1, start: now, last: now };
            tellSky({ course: c.id, at: 1, total: c.rings.length, since: now, done: null });
            chime(c, 0);
            break;
          }
    } else if (!r.hoverboardActive || (k.c.rotorOnly && r.vehicle !== 'helikoptero') || now - k.last > (k.c.rotorOnly ? 60000 : 26000)) {
      run.current = null;
      rest.current = now + 2500;
      tellSky({ course: null });
    } else if (inside(k.c, k.at)) {
      chime(k.c, k.at);
      k.at++;
      k.last = now;
      if (k.at === k.c.rings.length) {
        run.current = null;
        rest.current = now + 4000;
        r.kimuCelebrateTimer = 2.4;
        finish(k.c, (now - k.start) / 1000);
      } else tellSky({ at: k.at });
    }
    for (const c of courses) {
      const g = groups.current[c.id];
      if (!g) continue;
      if (c.rotorOnly && g.parent) g.parent.visible = r.vehicle === 'helikoptero' && r.hoverboardActive;
      const on = run.current?.c === c;
      g.children.forEach((o, i) => {
        o.visible = on ? i >= run.current!.at && i < run.current!.at + 3 : !run.current && i === 0;
        const next = i === (on ? run.current!.at : 0);
        (o as T.Mesh).material = mats[c.id][next ? 0 : 1];
        o.scale.setScalar(next ? 1 + Math.sin(t * 5) * 0.045 : 0.94);
      });
    }
    const n = needle.current!;
    n.visible = !!run.current;
    if (run.current) {
      const [x, y, z] = run.current.c.rings[run.current.at];
      n.position.set(p.x, p.y + 4.3, p.z);
      n.lookAt(x, y + 3.3, z);
    }
  });
  return (
    <>
      {open.map((c) => (
        <group key={c.id}>
          <group ref={(g) => void (groups.current[c.id] = g)}>
            {c.rings.map((p, i) => (
              <mesh key={i} position={p} rotation-y={facing(c, i)} geometry={ringGeo} dispose={null} />
            ))}
          </group>
          {activeCourse === null && <Label text={courseNames[c.id][lang]} bg={c.color} fg="#1b2b3a" size={1.5} position={[c.rings[0][0], c.rings[0][1] + ringR + 1.7, c.rings[0][2]]} />}
        </group>
      ))}
      <group ref={needle} visible={false}>
        <mesh rotation-x={Math.PI / 2} position-z={0.4}>
          <coneGeometry args={[0.32, 0.9, 18]} />
          <meshBasicMaterial color="#ffe066" toneMapped={false} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-z={-0.3}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 12]} />
          <meshBasicMaterial color="#ffe066" toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}
/** Young Txingar walks, runs or flies after its friend. */
export function Follower({ rt, sky }: { rt: Rt; sky: Sky }) {
  const hidden = useSkyView().finale > 1;
  const age = dragonAge(sky),
    g = useRef<T.Group>(null),
    motion = useRef(calm()),
    at = useRef<T.Vector3 | null>(null);
  useFrame((_, raw) => {
    const r = rt.current,
      dt = Math.min(raw, 0.05),
      p = r.playerPos;
    if (!g.current) return;
    const big = age === 2,
      gap = big ? 2.9 : 1.75;
    if (!at.current || at.current.distanceTo(p) > 30) at.current = new T.Vector3(p.x - Math.sin(r.playerYaw) * gap, p.y, p.z - Math.cos(r.playerYaw) * gap);
    const me = at.current,
      air = !r.isGrounded || r.hoverboardActive || Math.abs(p.y - me.y) > 0.6;
    const a = r.playerYaw + 1.85,
      tx = p.x + Math.sin(a) * gap,
      tz = p.z + Math.cos(a) * gap,
      dx = tx - me.x,
      dz = tz - me.z,
      d = Math.hypot(dx, dz);
    const x0 = me.x,
      z0 = me.z,
      y0 = me.y;
    const step = d < 0.5 && !air ? 0 : Math.min(1, dt * (air ? 4.4 : 3.2));
    me.x += dx * step;
    me.z += dz * step;
    me.y = T.MathUtils.damp(me.y, p.y + (air ? 1.1 : 0), air ? 4 : 7, dt);
    const vx = (me.x - x0) / dt,
      vz = (me.z - z0) / dt,
      v = Math.hypot(vx, vz);
    const want = v > 0.5 ? Math.atan2(vx, vz) : Math.atan2(p.x - me.x, p.z - me.z);
    let turn = want - g.current.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    g.current.rotation.y += turn * Math.min(1, dt * 6);
    g.current.position.copy(me);
    const k = motion.current;
    k.speed = v;
    k.air = T.MathUtils.damp(k.air, air ? 1 : 0, 6, dt);
    k.vy = (me.y - y0) / dt;
    k.turn = T.MathUtils.clamp(turn, -1, 1);
    k.joy = r.kimuCelebrateTimer > 0 || r.emoteTimer > 0 ? 1 : 0;
  });
  // Once grown it is ridden, or waits at the nest.
  if (age === 0 || age === 3 || hidden) return null;
  return (
    <group ref={g}>
      <Dragon age={age} tone={tones[traitOf(sky)]} motion={motion} scale={age === 2 ? 0.74 : 0.9} />
    </group>
  );
}

/** The last chapter, seen from the nest: fog rolls in, and the dragon opens the sky. */
function Finale({ rt, sky }: { rt: Rt; sky: Sky }) {
  const { finale } = useSkyView(),
    fly = useRef<T.Group>(null),
    fog = useRef<T.Group>(null),
    motion = useRef({ ...calm(), air: 1, speed: 16 }),
    began = useRef(0),
    thick = useRef(0);
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!,
      k = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    k.addColorStop(0, 'rgba(236,241,248,0.9)');
    k.addColorStop(1, 'rgba(236,241,248,0)');
    g.fillStyle = k;
    g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  const nest = isles[8];
  useFrame(({ clock }, raw) => {
    const t = clock.elapsedTime,
      dt = Math.min(raw, 0.05);
    if (!finale) return void (began.current = 0);
    if (!began.current) began.current = t;
    rt.current.cameraDistance = T.MathUtils.damp(rt.current.cameraDistance, 10, 2, dt);
    rt.current.cameraPitch = T.MathUtils.damp(rt.current.cameraPitch, 0.1, 2, dt);
    thick.current = T.MathUtils.damp(thick.current, finale === 1 ? 1 : 0, finale === 1 ? 1.2 : 0.9, dt);
    fog.current!.children.forEach((s, i) => {
      const a = i * 2.4 + t * 0.05,
        d = 5 + (i % 9) * 2.1 + (1 - thick.current) * 14;
      s.position.set(Math.cos(a) * d, 0.5 + (i % 5) * 1.3, Math.sin(a) * d - 4);
      ((s as T.Sprite).material as T.SpriteMaterial).opacity = thick.current * 0.95;
    });
    if (fly.current) {
      const a = t * 0.95,
        d = 9.5;
      fly.current.position.set(Math.sin(a) * d, 4.6 + Math.sin(t * 0.8) * 1.1, Math.cos(a) * d * 0.55 - 17);
      fly.current.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a) * 0.55);
      motion.current.turn = 0.5;
      motion.current.vy = Math.cos(t * 0.8) * 1.6;
      if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) rt.current.fxQueue.push({ x: nest.x + fly.current.position.x, y: nest.y + fly.current.position.y, z: nest.z + fly.current.position.z, color: '#ffd23e', kind: 'star' });
    }
  });
  if (!finale) return null;
  return (
    <group position={[nest.x, nest.y, nest.z]}>
      <group ref={fog}>
        {Array.from({ length: 46 }, (_, i) => (
          <sprite key={i} scale={[9, 5.5, 1]}>
            <spriteMaterial map={map} transparent opacity={0} depthWrite={false} />
          </sprite>
        ))}
      </group>
      {finale > 1 && (
        <group ref={fly}>
          <Dragon age={3} tone={tones[traitOf(sky)]} motion={motion} scale={1.25} />
        </group>
      )}
    </group>
  );
}

/** Everything over the valley: nine islands, clouds to cross and rings to race through. */
export function SkyIsles({ rt, sky, lang, low, finish }: { rt: Rt; sky: Sky; lang: AppLanguage; low: boolean; finish: (c: Course, seconds: number) => void }) {
  const lands = useMemo(() => isles.map((i, n) => islandGeometry(isleLook[i.id], 40 + n, rootDepth(i) / i.r)), []);
  useEffect(() => () => lands.forEach((g) => g.dispose()), [lands]);
  const groups = useRef<(T.Group | null)[]>([]);
  const near = useRef(99);
  const plants = useMemo(() => {
    const trees: { x: number; y: number; z: number; s: number }[] = [],
      crown: Crown[] = [],
      rocks: { x: number; y: number; z: number; s: number; a: number }[] = [];
    isles.forEach((i, n) => {
      const r = seeded(90 + n);
      for (let k = 0; k < 5; k++) {
        const a = 2.2 + k * 0.5 + r() * 0.2 + (k > 2 ? 2.1 : 0),
          d = i.r * (0.72 + r() * 0.12),
          s = 0.62 + r() * 0.4;
        const x = i.x + Math.cos(a) * d,
          z = i.z - Math.abs(Math.sin(a)) * d * (k % 2 ? 1 : -0.35);
        trees.push({ x, y: i.y, z, s });
        crown.push({ x, y: i.y + 3 * s, z, r: 1.75 * s, h: 1.6 * s, leaves: 64, tones: isleLook[i.id].leaf });
        rocks.push({ x: i.x + Math.cos(a + 0.7) * i.r * 0.9, y: i.y, z: i.z + Math.sin(a + 0.7) * i.r * 0.9, s: 0.3 + r() * 0.5, a: r() * 6 });
      }
    });
    return { trees, crown, rocks };
  }, []);
  const trunks = useRef<T.InstancedMesh>(null),
    rocks = useRef<T.InstancedMesh>(null);
  useEffect(() => {
    const o = new T.Object3D();
    plants.trees.forEach((t, i) => {
      o.position.set(t.x, t.y + 1.2 * t.s, t.z);
      o.rotation.set(0, i, 0.05);
      o.scale.setScalar(t.s);
      o.updateMatrix();
      trunks.current!.setMatrixAt(i, o.matrix);
    });
    plants.rocks.forEach((t, i) => {
      o.position.set(t.x, t.y + t.s * 0.2, t.z);
      o.rotation.set(t.a, t.a * 2, 0);
      o.scale.set(t.s * 1.3, t.s, t.s);
      o.updateMatrix();
      rocks.current!.setMatrixAt(i, o.matrix);
    });
    trunks.current!.instanceMatrix.needsUpdate = rocks.current!.instanceMatrix.needsUpdate = true;
  }, [plants]);
  useFrame(({ clock }) => {
    fallMaterial.uniforms.t.value = clock.elapsedTime;
    const p = rt.current.playerPos,
      n = isles[8];
    near.current = Math.hypot(p.x - n.x, p.y - n.y, p.z - n.z);
    // Details are only drawn from close by.
    isles.forEach((i, k) => {
      const g = groups.current[k];
      if (g) g.visible = Math.hypot(p.x - i.x, p.z - i.z) < (low ? 80 : 130);
    });
  });
  return (
    <group>
      {isles.map((i, k) => (
        <group key={i.id} position={[i.x, i.y, i.z]}>
          <mesh geometry={lands[k]} material={land} scale={i.r} dispose={null} castShadow={!low} receiveShadow />
          <mesh position={[i.r * 0.9, -i.r * 0.72, i.r * 0.42]} rotation-y={1.13} material={fallMaterial}>
            <planeGeometry args={[1.7, i.r * 1.44, 1, 6]} />
          </mesh>
          <IslandGround kind={i.id === 'habia' ? 'sand' : 'meadow'} r={i.r * 0.93} y={0.03} />
          <group ref={(g) => void (groups.current[k] = g)}>
            {i.id === 'habia' ? (
              <>
                <Nest sky={sky} near={near} />
                <Label text={isleNames.habia[lang]} bg={isleLook.habia.hue} fg="#3a2408" size={1.1} position={[0, 6.4, -3.4]} />
              </>
            ) : (
              <Gate isle={i} lang={lang} solved={solvedAt(sky, i.id)} />
            )}
          </group>
        </group>
      ))}
      <instancedMesh ref={trunks} args={[undefined, bark, plants.trees.length]} castShadow={!low} frustumCulled={false}>
        <cylinderGeometry args={[0.14, 0.26, 2.6, 9]} />
      </instancedMesh>
      <instancedMesh ref={rocks} args={[undefined, stone, plants.rocks.length]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <Leaves list={plants.crown} density={low ? 0.5 : 1} />
      <Clouds count={low ? 60 : 132} />
      <Finale rt={rt} sky={sky} />
      <Rings rt={rt} sky={sky} lang={lang} finish={finish} />
    </group>
  );
}
