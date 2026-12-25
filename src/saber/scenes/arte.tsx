import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { stageY } from '../../grand/stage';
import { paints } from '../logic/arte';
import { Label, Bar, Move, P, paint, useGlide, type SceneProps } from '../parts';

function Argiak({ v: [r, g, b] }: SceneProps) {
  const lamps = [
    { c: '#ff2a2a', x: -1.75, k: r },
    { c: '#25d84a', x: 0, k: g },
    { c: '#3a5bff', x: 1.75, k: b },
  ];
  const now = [useGlide(r / 10, 7), useGlide(g / 10, 7), useGlide(b / 10, 7)];
  const m = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms: { k: { value: new T.Vector3() } },
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 k; varying vec2 p;
          float d(vec2 c){ return smoothstep(1.08, 1.0, length(p - c)); }
          void main(){ vec3 l = vec3(d(vec2(-0.52, 0.32)) * k.x, d(vec2(0.52, 0.32)) * k.y, d(vec2(0.0, -0.55)) * k.z); vec3 c = l + vec3(0.02);
            gl_FragColor = vec4(pow(c, vec3(1.0)), 1.0); }`,
      }),
    [],
  );
  useEffect(() => () => m.dispose(), [m]);
  useFrame(() => void m.uniforms.k.value.set(now[0].current, now[1].current, now[2].current));
  const mix = `rgb(${r * 25.5}, ${g * 25.5}, ${b * 25.5})`;
  return (
    <group position-y={0.35}>
      <P c="#2a2230" s={[4.7, 4, 0.25]} position={[0, 2.55, -1.35]} />
      <P c="#e4488f" s={[4.95, 0.2, 0.4]} position={[0, 4.6, -1.35]} />
      <mesh position={[0, 2.65, -1.2]} material={m}>
        <planeGeometry args={[4.4, 3.6]} />
      </mesh>
      {lamps.map((l) => (
        <group key={l.c} position={[l.x, 0.4, 1.35]}>
          <P is="rod" c="#3a3f49" s={[0.7, 0.16, 0.7]} position-y={-0.32} />
          <Bar a={[0, -0.3, 0]} b={[0, 0.4, 0]} w={0.13} c="#3a3f49" />
          <group position-y={0.55} rotation-x={-1.05}>
            <P is="rod" c="#454b57" f="metal" s={[0.8, 1, 0.8]} rotation-x={Math.PI / 2} position-z={0.15} />
            <mesh position-z={-0.37} rotation-y={Math.PI}>
              <circleGeometry args={[0.34, 30]} />
              <meshBasicMaterial color={l.c} toneMapped={false} />
            </mesh>
          </group>
          <mesh position={[-l.x * 0.32, 1.35, -1.25]} rotation={[-0.92, 0, l.x * 0.16]} scale={[1, 1, 1]}>
            <cylinderGeometry args={[0.72, 0.3, 2.7, 26, 1, true]} />
            <meshBasicMaterial color={l.c} transparent opacity={0.03 + l.k * 0.018} depthWrite={false} side={T.DoubleSide} blending={T.AdditiveBlending} />
          </mesh>
        </group>
      ))}
      {/* The mix, as a big drop */}
      <group position={[0, 5.75, -1]}>
        <P is="ball" c="#ffffff" s={1.32} position-z={-0.12} />
        <mesh>
          <sphereGeometry args={[0.6, 32, 22]} />
          <meshBasicMaterial color={mix} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
function Ihesa({ v: [h, x], lang }: SceneProps) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 768;
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return { c, map };
  }, []);
  useEffect(() => () => canvas.map.dispose(), [canvas]);
  const gh = useGlide(h, 6),
    gx = useGlide(x, 6),
    last = useRef('');
  useFrame(() => {
    const key = gh.current.toFixed(2) + gx.current.toFixed(2);
    if (key === last.current) return;
    last.current = key;
    const g = canvas.c.getContext('2d')!,
      W = 1024,
      H = 768,
      hy = H * (0.9 - gh.current * 0.08),
      vx = W / 2 + gx.current * 92;
    const sky = g.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, '#4f8fe0');
    sky.addColorStop(1, '#ffe0c2');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, hy);
    g.fillStyle = '#ffd86b';
    g.beginPath();
    g.arc(vx + 150, hy - 60, 44, 0, 7);
    g.fill();
    g.fillStyle = '#8fa8c9';
    for (const [a, b, c] of [[-60, 260, 120], [200, 330, 90], [560, 300, 140], [820, 320, 100]]) {
      g.beginPath();
      g.moveTo(a, hy);
      g.lineTo(a + b / 2, hy - c);
      g.lineTo(a + b, hy);
      g.fill();
    }
    const land = g.createLinearGradient(0, hy, 0, H);
    land.addColorStop(0, '#a9cf72');
    land.addColorStop(1, '#5fa647');
    g.fillStyle = land;
    g.fillRect(0, hy, W, H - hy + 2);
    // Everything on the ground heads for the same point.
    const to = (px: number, t: number, up = 0) => [vx + (px - vx) * t, hy + (H + 60 - hy) * t - up * t] as const;
    g.fillStyle = '#e9d6b0';
    g.beginPath();
    g.moveTo(vx, hy);
    g.lineTo(...to(170, 1));
    g.lineTo(...to(854, 1));
    g.fill();
    g.fillStyle = '#fffaf0';
    for (let i = 0; i < 9; i++) {
      const a = 1 / (1 + i * 0.8),
        b = 1 / (1 + (i + 0.45) * 0.8);
      g.beginPath();
      g.moveTo(...to(497, a));
      g.lineTo(...to(527, a));
      g.lineTo(...to(527, b));
      g.lineTo(...to(497, b));
      g.fill();
    }
    for (let i = 11; i >= 0; i--) {
      const t = 1 / (1.06 + i * 0.62);
      for (const px of [40, 984]) {
        const [bx, by] = to(px, t),
          [, ty] = to(px, t, 430);
        g.fillStyle = '#6b4a2c';
        g.fillRect(bx - 15 * t, ty + 190 * t, 30 * t, by - ty - 190 * t);
        g.fillStyle = i % 2 ? '#e4488f' : '#ff9a3d';
        g.beginPath();
        g.ellipse(bx, ty + 120 * t, 105 * t, 150 * t, 0, 0, 7);
        g.fill();
      }
    }
    g.strokeStyle = '#ffffffb0';
    g.lineWidth = 3;
    g.setLineDash([14, 12]);
    for (const px of [40, 170, 854, 984]) {
      g.beginPath();
      g.moveTo(vx, hy);
      g.lineTo(...to(px, 1));
      g.stroke();
    }
    g.beginPath();
    g.moveTo(0, hy);
    g.lineTo(W, hy);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = '#e8412f';
    g.beginPath();
    g.arc(vx, hy, 13, 0, 7);
    g.fill();
    canvas.map.needsUpdate = true;
  });
  const who = h >= 9 ? { es: 'como un pájaro', eu: 'txori bat bezala', en: 'like a bird' } : h <= 2 ? { es: 'como una hormiga', eu: 'inurri bat bezala', en: 'like an ant' } : { es: 'como tú, de pie', eu: 'zu bezala, zutik', en: 'like you, standing' };
  return (
    <group position-y={0.35}>
      {[-1.5, 1.5].map((k) => (
        <Bar key={k} a={[k * 1.1, 0, 0.25]} b={[k * 0.75, 5, -0.6]} w={0.17} c="#8a5a30" />
      ))}
      <Bar a={[0, 0, -1.7]} b={[0, 4.6, -0.5]} w={0.15} c="#7a4a26" />
      <group position={[0, 2.95, 0.42]} rotation-x={-0.12}>
        <P c="#c98a3a" s={[5.1, 3.95, 0.2]} position-z={-0.08} />
        <mesh position-z={0.04}>
          <planeGeometry args={[4.76, 3.57]} />
          <meshBasicMaterial map={canvas.map} toneMapped={false} />
        </mesh>
      </group>
      <P c="#a56c3a" s={[5, 0.16, 0.5]} position={[0, 0.98, 0.7]} />
      <Label text={who[lang as 'es']} bg="#e4488f" size={0.7} position={[0, 5.65, 0]} />
    </group>
  );
}
/** A pelota player, bent into each drawing of the jump. */
function Zootropoa({ v: [fps, n] }: SceneProps) {
  const drum = useRef<T.Group>(null),
    actor = useRef<T.Group>(null),
    ball = useRef<T.Group>(null),
    legs = useRef<(T.Group | null)[]>([]);
  useFrame(({ clock }) => {
    // Only whole drawings are shown: few per second look like jumps.
    const i = Math.floor(clock.elapsedTime * fps) % n,
      k = i / n,
      y = Math.max(0, Math.sin(k * Math.PI * 2)) * 1.05,
      squash = k > 0.5 ? 1 - Math.sin((k - 0.5) * Math.PI * 2) * 0.22 : 1;
    actor.current!.position.y = 2.7 + y;
    actor.current!.scale.set(1 + (1 - squash) * 0.7, squash, 1);
    actor.current!.rotation.z = Math.sin(k * Math.PI * 2) * -0.16;
    legs.current.forEach((g, j) => g && (g.rotation.x = Math.sin(k * Math.PI * 2) * (j ? 0.9 : -0.9)));
    ball.current!.position.set(-1.15 + Math.cos(k * Math.PI * 2) * 0.35, 3.4 + Math.abs(Math.sin(k * Math.PI * 2)) * 1.35, 0.3);
    drum.current!.rotation.y = -(i / n) * Math.PI * 2;
  });
  return (
    <group position-y={0.35}>
      <P is="cone" c="#7a4a26" s={[1.8, 1, 1.8]} position-y={0.3} />
      <group ref={drum}>
        <mesh position-y={1.5} material={paint('#d63f86')} castShadow>
          <cylinderGeometry args={[2.35, 2.35, 1.3, 48, 1, true]} />
        </mesh>
        <P is="rod" c="#8f2a5c" s={[4.7, 0.1, 4.7]} position-y={0.88} />
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <group key={i} rotation-y={a}>
              <P c="#fff3e2" s={[Math.min(0.9, 10 / n), 0.95, 0.05]} position={[0, 1.45, 2.37]} />
              <P is="ball" c="#17324b" s={[0.2, 0.3, 0.04]} position={[0, 1.2 + Math.max(0, Math.sin((i / n) * Math.PI * 2)) * 0.45, 2.41]} />
              <P c="#ffd23e" s={[0.12, 0.42, 0.12]} position={[Math.min(0.55, 6.2 / n), 1.95, 2.33]} />
            </group>
          );
        })}
      </group>
      <P is="rod" c="#fff3e2" s={[3.2, 0.12, 3.2]} position-y={2.2} />
      <group ref={actor}>
        {[-0.2, 0.2].map((x, j) => (
          <group key={x} ref={(g) => void (legs.current[j] = g)} position={[x, 0, 0]}>
            <P is="rod" c="#ffffff" s={[0.26, 0.75, 0.26]} position-y={-0.18} />
            <P is="ball" c="#d9402f" s={[0.3, 0.2, 0.46]} position={[0, -0.52, 0.08]} />
          </group>
        ))}
        <P is="ball" c="#ffffff" s={[0.85, 1, 0.65]} position-y={0.55} />
        <P is="rod" c="#d9402f" s={[0.84, 0.16, 0.66]} position-y={0.28} />
        <P is="ball" c="#ffd2ac" s={0.72} position-y={1.35} />
        <P is="ball" c="#4a2f1c" s={[0.76, 0.5, 0.74]} position={[0, 1.55, -0.06]} />
        <Bar a={[-0.35, 0.85, 0]} b={[-0.95, 1.25, 0.2]} w={0.18} c="#ffd2ac" />
        <Bar a={[0.35, 0.85, 0]} b={[0.8, 0.45, 0.1]} w={0.18} c="#ffd2ac" />
      </group>
      <group ref={ball}>
        <P is="ball" c="#fff6d6" s={0.34} />
      </group>
      <Label text={`${(n / fps).toFixed(2).replace(/[.,]?0+$/, '').replace('.', ',')} s`} bg="#e4488f" size={0.78} position={[0, 6, 0]} />
    </group>
  );
}
/** The floor remembers every step, repeated round the middle. */
function Mandala({ v: [n, mirror, hue], rt, open }: SceneProps) {
  const art = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const g = c.getContext('2d')!;
    g.fillStyle = '#1d1a3a';
    g.fillRect(0, 0, 1024, 1024);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return { c, g, map };
  }, []);
  useEffect(() => () => art.map.dispose(), [art]);
  const R = 6.4,
    prev = useRef<[number, number] | null>(null),
    skip = useRef(0);
  const stroke = (x0: number, y0: number, x1: number, y1: number, w: number, color: string) => {
    const { g } = art;
    g.save();
    g.beginPath();
    g.arc(512, 512, 508, 0, 7);
    g.clip();
    g.strokeStyle = color;
    g.shadowColor = color;
    g.shadowBlur = 14;
    g.lineCap = 'round';
    g.lineWidth = w;
    for (let k = 0; k < n; k++)
      for (let m = 0; m <= mirror; m++) {
        g.save();
        g.translate(512, 512);
        g.rotate((k / n) * Math.PI * 2);
        if (m) g.scale(-1, 1);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1 + 0.01, y1);
        g.stroke();
        g.restore();
      }
    g.restore();
    art.map.needsUpdate = true;
  };
  const u = 512 / R;
  // Turning a dial draws a fresh sample, so the symmetry can be seen at once.
  useEffect(() => {
    const { g } = art;
    g.fillStyle = '#1d1a3a';
    g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = '#ffffff1c';
    g.lineWidth = 2;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2;
      g.beginPath();
      g.moveTo(512, 512);
      g.lineTo(512 + Math.cos(a) * 508, 512 + Math.sin(a) * 508);
      g.stroke();
    }
    let p: [number, number] = [0, -60];
    for (let i = 1; i <= 46; i++) {
      const t = i / 46,
        q: [number, number] = [Math.sin(t * 3.3) * 165 * t ** 0.6, -60 - t * 350 + Math.sin(t * 6) * 26];
      stroke(...p, ...q, 24 - t * 13, paints[(hue + (t > 0.6 ? 2 : 0)) % 8 === 8 ? 8 : hue === 8 ? 8 : (hue + (t > 0.6 ? 1 : 0)) % 8]);
      p = q;
    }
    prev.current = null;
    art.map.needsUpdate = true;
  }, [n, mirror, hue]);
  useFrame(({ clock }) => {
    const r = rt.current,
      x = r.playerPos.x * u,
      y = (r.playerPos.z + 12) * u,
      on = !open && r.isGrounded && r.playerPos.y < stageY + 0.4 && Math.hypot(x, y) < 500;
    if (!on) return void (prev.current = null);
    if (!prev.current) return void (prev.current = [x, y]);
    const d = Math.hypot(x - prev.current[0], y - prev.current[1]);
    if (d > 160) return void (prev.current = [x, y]);
    if (d < 5 || clock.elapsedTime - skip.current < 0.03) return;
    skip.current = clock.elapsedTime;
    stroke(...prev.current, x, y, 26, paints[hue]);
    prev.current = [x, y];
  });
  return (
    <group>
      <P is="rod" c="#f3e4ee" s={[R * 2 + 0.9, 0.08, R * 2 + 0.9]} position-y={0.02} />
      <mesh position-y={0.075} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[R, 80]} />
        <meshBasicMaterial map={art.map} toneMapped={false} />
      </mesh>
      {/* Giant brushes stand guard */}
      {paints.slice(0, 8).map((c, i) => {
        const a = Math.PI + (i / 7) * Math.PI;
        return (
          <group key={c} position={[Math.cos(a) * (R + 1.5), 0, Math.sin(a) * (R + 1.2)]}>
            <Move p={[0, i === hue ? 0.7 : 0, 0]}>
              <P is="rod" c="#c98a3a" s={[0.42, 4.2, 0.42]} position-y={2.1} />
              <P is="rod" c="#d7dde2" f="metal" s={[0.56, 0.7, 0.56]} position-y={4.4} />
              <P is="ball" c={c} f="glow" s={[0.72, 1.7, 0.72]} position-y={5.3} />
            </Move>
          </group>
        );
      })}
    </group>
  );
}
export default [Argiak, Ihesa, Zootropoa, Mandala];
