import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { stageY } from '../../grand/stage';
import { AudioManager } from '../../systems/AudioManager';
import { euclid, intervals, noteNames, stringRatio } from '../logic/doinu';
import { Label, Bar, Many, Move, P, paint, useChange, useGlide, type SceneProps } from '../parts';

const hit = (f: number, long = 0.9, vol = 0.32, voice: 'piano' | 'crystal' | 'txalaparta' = 'piano', at = 0) => AudioManager.playPianoNote(f, long, vol, voice, at);

/** Two loudspeakers and the air between them. */
function Uhina({ v: [hz, amp] }: SceneProps) {
  const f = useGlide(hz, 5),
    a = useGlide(amp, 5),
    cone = useRef<T.Group>(null),
    phase = useRef(0);
  useChange([hz, amp], () => hit(hz, 0.7, amp * 0.05, 'crystal'));
  useFrame((_, dt) => {
    phase.current += Math.min(dt, 0.05) * 7;
    cone.current!.position.z = Math.sin(phase.current * 3) * 0.02 * a.current;
  });
  return (
    <group position-y={0.35}>
      <group position={[-1.95, 1.75, 0]} rotation-y={0.62}>
        <P c="#4a2f6e" s={[1.8, 3.4, 1.3]} />
        <P c="#2a1c40" s={[1.55, 3.1, 0.1]} position-z={0.64} />
        <group ref={cone}>
          {[
            [0.65, -0.55],
            [0.42, 0.85],
          ].map(([r, y], i) => (
            <group key={i} position={[0, y, 0.7]}>
              <mesh rotation-x={Math.PI / 2} material={paint('#f0872c')}>
                <torusGeometry args={[r, 0.08, 12, 40]} />
              </mesh>
              <P is="ball" c="#3a2a50" s={[r * 1.8, r * 1.8, 0.3]} />
              <P is="ball" c="#ffd23e" s={r * 0.7} position-z={0.12} />
            </group>
          ))}
        </group>
      </group>
      {/* The wave: a ribbon of beads */}
      <Many
        n={72}
        c="#ffffff"
        f="glow"
        tick
        at={(i, o, c) => {
          const x = -0.9 + (i / 71) * 3.7,
            w = f.current / 110,
            y = Math.sin(x * w * 1.7 - phase.current) * a.current * 0.13;
          o.position.set(x, 2.1 + y, 0.9);
          o.scale.setScalar(0.17);
          c.setHSL(0.86 - (y / 2.6 + 0.5) * 0.75, 0.9, 0.6);
        }}
      />
      {/* Air: crowded and empty bands */}
      <Many
        n={150}
        c="#d9c6ff"
        tick
        at={(i, o) => {
          const x0 = -0.8 + ((i % 30) / 29) * 3.6,
            w = f.current / 110,
            push = Math.cos(x0 * w * 1.7 - phase.current) * a.current * 0.03 * (4 / (w + 2));
          o.position.set(x0 + push, 0.42 + Math.floor(i / 30) * 0.17, 0.9 + ((i * 7) % 5) * 0.05);
          o.scale.setScalar(0.09);
        }}
      />
      <Label text={`${hz} Hz`} bg="#7b3fae" size={0.85} position={[0.6, 4.55, 0]} />
      <Label text={`${(1000 / hz).toFixed(1).replace('.', ',')} ms`} bg="#f0872c" size={0.6} position={[2.2, 3.85, 0]} />
    </group>
  );
}
function Soka({ v: [len, kg], lang }: SceneProps) {
  const part = useGlide(len / 12, 7),
    hum = useRef(0),
    m = useRef<T.InstancedMesh>(null),
    o = useMemo(() => new T.Object3D(), []);
  const ratio = stringRatio(len, kg);
  useChange([len, kg], () => {
    hum.current = 1;
    hit(196 * ratio, 1.6, 0.4);
  });
  useFrame(({ clock }, dt) => {
    hum.current = Math.max(0.12, hum.current * Math.exp(-Math.min(dt, 0.05) * 1.5));
    const L = 4.3;
    for (let i = 0; i < 90; i++) {
      const k = i / 89,
        on = k < part.current,
        amp = on ? Math.sin((k / part.current) * Math.PI) * 0.3 * hum.current : 0;
      o.position.set(-2.15 + k * L, 2.6 + amp * Math.sin(clock.elapsedTime * 40), 0.55 + amp * Math.cos(clock.elapsedTime * 33) * 0.6);
      o.scale.set(0.07, on ? 0.085 : 0.05, on ? 0.085 : 0.05);
      o.updateMatrix();
      m.current!.setMatrixAt(i, o.matrix);
    }
    m.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position-y={0.35}>
      <P c="#9a5a2c" s={[5.1, 0.7, 1.7]} position={[0, 1.7, 0.3]} />
      <P c="#c98348" s={[4.9, 0.12, 1.5]} position={[0, 2.08, 0.3]} />
      <P is="disc" c="#3a1f10" s={0.95} position={[0.1, 2.15, 0.45]} rotation-x={-Math.PI / 2} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P c="#5c3216" s={[0.16, 0.42, 1.1]} position={[s * 2.15, 2.35, 0.45]} />
          <Bar a={[s * 1.9, 1.4, 0]} b={[s * 2.2, 0, -0.2]} w={0.2} c="#5c3216" />
          <Bar a={[s * 1.9, 1.4, 0.7]} b={[s * 2.2, 0, 1]} w={0.2} c="#5c3216" />
        </group>
      ))}
      {Array.from({ length: 13 }, (_, i) => (
        <P key={i} c={[0, 3, 4, 6].includes(12 - i) ? '#ffd23e' : '#fff3d8'} s={[0.035, 0.03, i % 3 ? 0.35 : 0.6]} position={[-2.15 + (i / 12) * 4.3, 2.16, 1]} />
      ))}
      <instancedMesh ref={m} args={[undefined, paint('#fff6d6', 'glow'), 90]} frustumCulled={false}>
        <boxGeometry />
      </instancedMesh>
      {/* The finger that shortens it */}
      <Move p={[-2.15 + (len / 12) * 4.3, 3.05, 0.55]} k={7}>
        <P is="ball" c="#ff6f7d" s={[0.42, 0.9, 0.42]} />
        <P is="ball" c="#ffb0b8" s={[0.26, 0.34, 0.12]} position={[0, -0.2, 0.18]} />
      </Move>
      <Bar a={[2.15, 2.6, 0.55]} b={[2.75, 2.35, 0.55]} w={0.05} c="#fff6d6" />
      <Bar a={[2.75, 2.35, 0.55]} b={[2.75, 1.2, 0.55]} w={0.05} c="#fff6d6" />
      <Move p={[2.75, 1.15 - kg * 0.03, 0.55]} s={0.4 + kg * 0.075}>
        <P is="rod" c="#51606e" f="metal" s={[0.9, 1, 0.9]} />
      </Move>
      <Label text={`× ${ratio.toFixed(2).replace('.', ',')}`} bg="#7b3fae" size={0.85} position={[0, 4.9, 0]} />
      <Label text={ratio === 1 ? { es: 'nota de partida', eu: 'abiapuntuko nota', en: 'starting note' }[lang] : Math.abs(ratio - 2) < 0.01 ? intervals[12][lang] : Math.abs(ratio - 1.5) < 0.01 ? intervals[7][lang] : Math.abs(ratio - 4 / 3) < 0.01 ? intervals[5][lang] : '…'} bg="#f0872c" size={0.6} position={[0, 4.15, 0]} />
    </group>
  );
}
/** A turning drum whose pegs strike wooden planks. */
function Erritmoa({ v: [k, n], open }: SceneProps) {
  const arm = useRef<T.Group>(null),
    last = useRef(-1),
    flash = useRef(0),
    plank = useRef<T.Group>(null),
    pat = useMemo(() => euclid(k, n), [k, n]);
  useFrame(({ clock }, dt) => {
    const speed = Math.min(6.4, 3.2 + n * 0.2),
      at = (clock.elapsedTime * speed) % n,
      i = Math.floor(at);
    if (i !== last.current) {
      last.current = i;
      if (pat[i]) {
        flash.current = 1;
        if (open) hit(i ? 294 : 196, 0.3, 0.42, 'txalaparta');
      }
    }
    flash.current *= Math.exp(-Math.min(dt, 0.05) * 9);
    arm.current!.rotation.z = -(at / n) * Math.PI * 2;
    plank.current!.position.y = 0.55 - flash.current * 0.14;
  });
  return (
    <group position-y={0.35}>
      <group position={[0, 2.75, 0]}>
        <P is="rod" c="#7a4a26" s={[4.5, 0.35, 4.5]} rotation-x={Math.PI / 2} position-z={-0.2} />
        <P is="rod" c="#f3dcb4" s={[4.1, 0.36, 4.1]} rotation-x={Math.PI / 2} position-z={-0.18} />
        {pat.map((on, i) => {
          const a = Math.PI / 2 - (i / n) * Math.PI * 2;
          return (
            <Move key={i + '-' + n} p={[Math.cos(a) * 1.62, Math.sin(a) * 1.62, on ? 0.2 : 0.02]} s={on ? 0.56 : 0.24}>
              <P is="ball" c={on ? (i ? '#f0872c' : '#e8412f') : '#a98c64'} f={on ? 'glow' : 'satin'} />
            </Move>
          );
        })}
        <group ref={arm}>
          <P c="#2f2140" s={[0.12, 1.75, 0.1]} position={[0, 0.85, 0.4]} />
          <P is="ball" c="#ffd23e" f="glow" s={0.32} position={[0, 1.68, 0.42]} />
        </group>
        <P is="ball" c="#7b3fae" s={0.5} position-z={0.38} />
      </group>
      <group ref={plank} position={[0, 0.55, 1.35]}>
        <P c="#c98348" s={[3.6, 0.2, 0.55]} />
      </group>
      {[-1.4, 1.4].map((x) => (
        <P key={x} is="rod" c="#e8dcc0" s={[0.3, 0.5, 0.3]} position={[x, 0.18, 1.35]} />
      ))}
      <Label text={`${Math.min(k, n)} / ${n}`} bg="#7b3fae" size={0.85} position={[0, 5.6, 0]} />
    </group>
  );
}
/** Twenty-five keys to walk on, and the chord of the dials. */
const black = [1, 3, 6, 8, 10];
const keyW = 0.93;
const whiteAt = (s: number) => Math.floor(s / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][s % 12];
const hues = ['#ff5a5f', '#ff9a3d', '#ffd23e', '#7ed957', '#35c5b0', '#3fa7f5', '#7a6cff', '#c76bff', '#ff6fb5', '#ff5a5f', '#ff9a3d', '#ffd23e'];
function Pianoa({ v: [root, b, c], rt, lang, open }: SceneProps) {
  const keys = useRef<(T.Group | null)[]>([]),
    glow = useRef<number[]>(Array(25).fill(0)),
    mats = useMemo(() => Array.from({ length: 25 }, (_, i) => new T.MeshStandardMaterial({ color: black.includes(i % 12) ? '#262130' : '#fffaf0', roughness: 0.28, emissive: hues[i % 12], emissiveIntensity: 0 })), []);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  const under = useRef(-1),
    notes = useRef<T.Group>(null),
    fly = useRef<{ x: number; t: number; c: string }[]>([]);
  const play = (i: number, at = 0) => {
    hit(261.63 * 2 ** (i / 12), 1.5, 0.4, 'piano', at);
    window.setTimeout(() => {
      glow.current[i] = 1;
      fly.current.push({ x: (whiteAt(i) - 7) * keyW, t: 0, c: hues[i % 12] });
      if (fly.current.length > 10) fly.current.shift();
    }, at * 1000);
  };
  const chord = [...new Set([root, root + b, root + c])].filter((i) => i < 25);
  useChange([root, b, c, open], () => {
    if (!open) return;
    chord.forEach((i, k) => play(i, k * 0.24));
    chord.forEach((i) => play(i, chord.length * 0.24 + 0.12));
  });
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      p = rt.current.playerPos,
      x = p.x,
      z = p.z + 12;
    let on = -1;
    if (!open && rt.current.isGrounded && Math.abs(z) < 3.2 && p.y < stageY + 0.6) {
      for (let i = 0; i < 25; i++) {
        const dark = black.includes(i % 12),
          kx = (whiteAt(i) - 7 + (dark ? 0.5 : 0)) * keyW;
        if (dark ? z < 0.4 && Math.abs(x - kx) < 0.28 : Math.abs(x - kx) < keyW / 2 && on < 0) on = i;
      }
    }
    if (on !== under.current) {
      under.current = on;
      if (on >= 0) play(on);
    }
    glow.current.forEach((g, i) => {
      glow.current[i] = i === on ? Math.max(0.6, g * Math.exp(-dt * 2)) : g * Math.exp(-dt * 2.2);
      const held = open && chord.includes(i) ? 0.55 : 0;
      mats[i].emissiveIntensity = Math.max(glow.current[i], held) * 0.95;
      const k = keys.current[i];
      if (k) k.position.y = -Math.max(glow.current[i], held) * 0.05;
    });
    notes.current!.children.forEach((s, i) => {
      const n = fly.current[i];
      s.visible = !!n && n.t < 2.4;
      if (!n) return;
      n.t += dt;
      s.position.set(n.x + Math.sin(n.t * 3 + i) * 0.4, 0.8 + n.t * 2.6, -3.2);
      s.scale.setScalar(Math.max(0.01, 1 - n.t / 2.4) * 0.7);
      ((s.children[0] as T.Mesh).material as T.MeshStandardMaterial).color.set(n.c);
    });
  });
  return (
    <group>
      <P c="#4a2f6e" s={[15 * keyW + 0.8, 0.12, 7.2]} position={[0, 0.03, 0]} />
      {Array.from({ length: 25 }, (_, i) => {
        const dark = black.includes(i % 12);
        return (
          <group key={i} position={[(whiteAt(i) - 7 + (dark ? 0.5 : 0)) * keyW, 0, dark ? -1.35 : 0]}>
            <group ref={(g) => void (keys.current[i] = g)}>
              <mesh material={mats[i]} position-y={dark ? 0.17 : 0.1} receiveShadow>
                <boxGeometry args={dark ? [0.52, 0.16, 3.6] : [keyW * 0.95, 0.12, 6.4]} />
              </mesh>
            </group>
          </group>
        );
      })}
      {/* Pipes that light up behind the keys */}
      {Array.from({ length: 15 }, (_, i) => (
        <group key={i} position={[(i - 7) * keyW, 0, -4.6]}>
          <P is="rod" c={i % 2 ? '#e8b93c' : '#f4d57a'} f="metal" s={[0.62, 7 - Math.abs(i - 7) * 0.42, 0.62]} position-y={3.5 - Math.abs(i - 7) * 0.21} />
          <P is="ball" c="#4a2f6e" s={0.5} position-y={0.5} />
        </group>
      ))}
      <P c="#4a2f6e" s={[15.2, 0.7, 1.5]} position={[0, 0.35, -4.6]} />
      <group ref={notes}>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} visible={false}>
            <mesh rotation-z={0.4} scale={[0.5, 0.36, 0.3]}>
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#fff" roughness={0.3} />
            </mesh>
            <P c="#2a1c40" s={[0.1, 1.7, 0.1]} position={[0.42, 0.85, 0]} />
            <P c="#2a1c40" s={[0.6, 0.2, 0.1]} position={[0.66, 1.6, 0]} rotation-z={-0.4} />
          </group>
        ))}
      </group>
      {open && <Label text={chord.map((i) => noteNames[i % 12][lang]).join(' · ')} bg="#7b3fae" size={1.3} position={[0, 8.4, -4]} />}
    </group>
  );
}
export default [Uhina, Soka, Erritmoa, Pianoa];
