import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Model } from '../../grand/Kit';
import { AudioManager } from '../../systems/AudioManager';
import { arch, coded, decode, eras, roman } from '../logic/historia';
import { Label, Bar, Many, Move, P, paint, Plate, useChange, useGlide, type SceneProps } from '../parts';

function Arkua({ v }: SceneProps) {
  const [n, key, scaffold, load] = v,
    s = arch(v),
    R = 1.75,
    wedge = useMemo(() => {
      const sh = new T.Shape(),
        a = Math.PI / 11 / 2 - 0.012;
      sh.moveTo(Math.cos(-a) * (R - 0.32), Math.sin(-a) * (R - 0.32));
      sh.lineTo(Math.cos(-a) * (R + 0.36), Math.sin(-a) * (R + 0.36));
      sh.lineTo(Math.cos(a) * (R + 0.36), Math.sin(a) * (R + 0.36));
      sh.lineTo(Math.cos(a) * (R - 0.32), Math.sin(a) * (R - 0.32));
      sh.closePath();
      return new T.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2 });
    }, []);
  useChange([s.stands], () => (s.stands ? undefined : [0, 1, 2].forEach((i) => AudioManager.playPianoNote(90 - i * 12, 0.5, 0.45, 'txalaparta', i * 0.11))));
  return (
    <group position-y={0.35}>
      {[-1, 1].map((k) => (
        <group key={k} position-x={k * (R + 0.02)}>
          {[0, 1].map((i) => (
            <P key={i} c={i ? '#d8c39a' : '#c9b085'} s={[0.98, 0.55, 1.5]} position-y={0.28 + i * 0.55} />
          ))}
        </group>
      ))}
      <group position={[0, 1.12, -0.65]}>
        {Array.from({ length: 11 }, (_, i) => {
          const isKey = i === 5,
            // Stones go up from both sides
            order = i < 5 ? i * 2 : (10 - i) * 2 + 1,
            on = isKey ? key === 1 : order < n,
            a = ((i + 0.5) / 11) * Math.PI,
            low = Math.min(i, 10 - i) < 2;
          const fall = on && !s.stands && !low;
          return (
            <Move key={i} p={!on ? [Math.cos(a) * 2, 3.6, 0] : fall ? [Math.cos(a) * 0.9 + (i % 2) * 0.3, -Math.sin(a) * R - 0.75 + (i % 3) * 0.25, 0.3 * (i % 3)] : [0, 0, 0]} r={fall ? [0.3 * (i % 3), 0.2, (i - 5) * 0.3] : [0, 0, 0]} s={on ? 1 : 0} k={fall ? 5 : 7}>
              <mesh geometry={wedge} material={paint(isKey ? '#ffc53d' : i % 2 ? '#e3cfa6' : '#d0b98c')} rotation-z={a} castShadow receiveShadow />
            </Move>
          );
        })}
      </group>
      <Move p={[0, scaffold ? 0 : -0.2, 0]} s={scaffold ? 1 : 0}>
        <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={paint('#b9834a', 'matt')} castShadow>
          <cylinderGeometry args={[R - 0.35, R - 0.35, 1.1, 40, 1, false, Math.PI / 2, Math.PI]} />
        </mesh>
        {[-1.05, -0.35, 0.35, 1.05].map((x) => (
          <P key={x} c="#8a5a30" s={[0.16, 1.1, 0.9]} position={[x, 0.55, 0]} />
        ))}
      </Move>
      {/* The cart */}
      <Move p={[0, s.stands && s.whole ? 3.28 + load * 0.012 : 0.1, s.stands && s.whole ? 0 : 1.6]} s={load > 0 ? 0.55 + load * 0.05 : 0}>
        <P c="#8a5a30" s={[1.7, 0.3, 1]} position-y={0.55} />
        {[-0.5, 0.5].map((x) => (
          <P key={x} is="rod" c="#5f3d22" s={[0.7, 1.16, 0.7]} rotation-x={Math.PI / 2} position={[x, 0.35, 0]} />
        ))}
        {Array.from({ length: Math.ceil(load / 2) }, (_, i) => (
          <P key={i} is="ball" c="#97a0a8" s={0.62} position={[-0.5 + (i % 3) * 0.5, 0.95 + Math.floor(i / 3) * 0.4, 0]} />
        ))}
      </Move>
      {/* The push runs down the curve */}
      {s.whole && !scaffold && (
        <Many
          n={22}
          c="#ff5a3c"
          f="flat"
          tick
          at={(i, o, _c, t) => {
            const side = i % 2 ? 1 : -1,
              u = (Math.floor(i / 2) / 11 + t * 0.35) % 1,
              a = Math.PI / 2 - side * u * (Math.PI / 2);
            o.position.set(Math.cos(a) * (R + 0.02), 1.12 + Math.sin(a) * (R + 0.02), 0.78);
            o.scale.setScalar(0.1 + load * 0.014);
          }}
        />
      )}
      <Label text={s.stands ? (s.whole && !scaffold ? `${load} t ✓` : `${n + key}/11`) : '¡Crac!'} bg={s.stands ? '#d9652f' : '#c22f2f'} size={0.8} position={[0, 5.15, 0]} />
    </group>
  );
}
const abc = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
function Ring({ r, bg, fg, size }: { r: number; bg: string; fg: string; size: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const g = c.getContext('2d')!;
    g.translate(512, 512);
    g.fillStyle = bg;
    g.beginPath();
    g.arc(0, 0, 510, 0, 7);
    g.fill();
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${size}px Fredoka, Nunito, sans-serif`;
    abc.forEach((l, i) => {
      g.save();
      g.rotate((i / 26) * Math.PI * 2);
      g.fillText(l, 0, -455);
      g.restore();
    });
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [bg, fg, size]);
  return (
    <mesh>
      <circleGeometry args={[r, 72]} />
      <meshStandardMaterial map={map} roughness={0.5} />
    </mesh>
  );
}
function Zifra({ v: [msg, back] }: SceneProps) {
  const turn = useGlide((back / 26) * Math.PI * 2, 6),
    inner = useRef<T.Group>(null);
  useFrame(() => void (inner.current!.rotation.z = turn.current));
  const plain = decode(msg, back);
  return (
    <group position-y={0.35}>
      <P c="#5c3a22" s={[1.2, 1.2, 1.2]} position={[0, 0.5, -0.5]} />
      <group position={[0, 2.75, 0]} rotation-x={-0.1}>
        <P is="rod" c="#c99a3a" f="metal" s={[4.7, 0.3, 4.7]} rotation-x={Math.PI / 2} position-z={-0.2} />
        <Ring r={2.2} bg="#f3e3c0" fg="#7a2f22" size={82} />
        <group ref={inner} position-z={0.09}>
          <P is="rod" c="#7a2f22" s={[3.5, 0.12, 3.5]} rotation-x={Math.PI / 2} position-z={-0.05} />
          <group position-z={0.03}>
            <Ring r={1.72} bg="#a8402c" fg="#ffeccb" size={90} />
          </group>
          <P is="ball" c="#ffd23e" f="metal" s={0.5} />
        </group>
        <P is="cone" c="#ffd23e" f="glow" s={[0.4, 0.42, 0.2]} rotation-z={Math.PI} position={[0, 2.42, 0.1]} />
      </group>
      <group position={[0, 5.55, 0]}>
        {[...coded[msg]].map((_, i, all) => (
          <group key={i + '-' + all.length} position={[(i - (all.length - 1) / 2) * 0.62, 0, 0]}>
            <Plate text={coded[msg][i]} w={0.56} h={0.56} bg="#7a2f22" position-y={0.62} />
            <Plate text={plain[i]} w={0.56} h={0.56} bg="#fffaf0" fg="#17324b" />
          </group>
        ))}
      </group>
    </group>
  );
}
function Zenbakiak({ v: [m, c, d, u] }: SceneProps) {
  const n = m * 1000 + c * 100 + d * 10 + u,
    s = roman(n);
  const size = Math.min(0.95, 4.3 / Math.max(1, s.length));
  const gable = useMemo(() => {
    const g = new T.Shape();
    g.moveTo(-2.6, 0);
    g.lineTo(2.6, 0);
    g.lineTo(0, 1.3);
    g.closePath();
    return new T.ExtrudeGeometry(g, { depth: 0.9, bevelEnabled: false });
  }, []);
  const hammer = useRef<T.Group>(null),
    knock = useRef(0);
  useChange([n], () => {
    knock.current = 1;
    AudioManager.playPianoNote(520, 0.12, 0.25, 'txalaparta');
  });
  useFrame((_, dt) => {
    knock.current *= Math.exp(-Math.min(dt, 0.05) * 6);
    hammer.current!.rotation.z = -0.5 + knock.current * 0.9;
  });
  return (
    <group position-y={0.35}>
      <P c="#cbb48a" s={[5.3, 0.6, 1.7]} position-y={0.3} />
      <P c="#e8d8b4" s={[4.9, 3.6, 0.9]} position-y={2.35} />
      <P c="#d6c298" s={[5.2, 0.4, 1.15]} position-y={4.3} />
      <mesh geometry={gable} position={[0, 4.5, -0.45]} material={paint('#e8d8b4', 'matt')} castShadow />
      <P is="ball" c="#d9652f" s={[0.7, 0.7, 0.2]} position={[0, 4.95, 0.48]} />
      {[...s].map((l, i) => (
        <Plate key={i + l} text={l} w={size} h={size * 1.15} bg="none" fg="#7a2f22" position={[(i - (s.length - 1) / 2) * size, 2.6, 0.47]} />
      ))}
      <Label text={n ? String(n) : '0 = ?'} bg="#d9652f" size={0.72} position={[0, 1.15, 0.7]} />
      <group ref={hammer} position={[2.9, 1.6, 0.8]}>
        <P c="#8a5a30" s={[0.14, 1.5, 0.14]} position-y={0.75} />
        <P c="#7d8790" f="metal" s={[0.8, 0.38, 0.38]} position-y={1.5} />
      </group>
    </group>
  );
}
/** Rings that spin up while the platform changes age. */
function Denbora({ v: [era], lang, open }: SceneProps) {
  const rings = useRef<T.Group>(null),
    rush = useRef(0);
  useChange([era], () => {
    rush.current = 1;
    [0, 1, 2, 3, 4, 5].forEach((i) => AudioManager.playPianoNote(260 * 1.19 ** i, 0.3, 0.16, 'crystal', i * 0.05));
  });
  const lever = useGlide(era, 6),
    arm = useRef<T.Group>(null);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    rush.current *= Math.exp(-dt * 1.5);
    rings.current!.children.forEach((g, i) => {
      g.rotation.x += dt * (0.18 + rush.current * 7) * (i % 2 ? 1 : -0.8);
      g.rotation.y += dt * (0.13 + rush.current * 5) * (i === 1 ? -1 : 1);
    });
    arm.current!.rotation.z = 0.9 - lever.current * 0.3 + Math.sin(clock.elapsedTime * 30) * rush.current * 0.03;
  });
  const e = eras[era],
    grounds = ['#8a8f98', '#ecca86', '#d9c08a', '#6fae48', '#3f9fc4', '#7f8f98', '#c9ced6'];
  return (
    <group position-y={0.3}>
      <P is="rod" c="#5a4636" s={[11, 0.4, 11]} position-y={0.15} />
      <P is="rod" c="#c99a3a" f="metal" s={[10.3, 0.44, 10.3]} position-y={0.15} />
      <P is="rod" c={grounds[era]} s={[9.6, 0.48, 9.6]} position-y={0.15} />
      <group ref={rings} position-y={5.2}>
        {[5.1, 4.75, 4.4].map((r, i) => (
          <group key={r} rotation={[i * 0.9, i * 0.7, 0]}>
            <mesh material={paint(['#e8b93c', '#d9803a', '#f4d57a'][i], 'metal')} castShadow>
              <torusGeometry args={[r, 0.13, 12, 120]} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <P key={k} is="ball" c="#ffcf5a" f="glow" s={0.34} position={[Math.cos(k * 1.047) * r, Math.sin(k * 1.047) * r, 0]} />
            ))}
          </group>
        ))}
      </group>
      {eras.map((x, i) => (
        <Move key={x.model} p={[0, i === era ? 0.4 : -1.5, 0]} s={i === era ? 3 : 0} k={i === era ? 5 : 11}>
          <Model id={x.model} />
        </Move>
      ))}
      {/* Extras that make each age a place */}
      <Move s={era === 1 ? 1 : 0}>
        <Model id="pyramid" position={[-3, 0.4, -1.6]} scale={1.4} />
        <Model id="sphinx" position={[2.8, 0.4, 1.8]} scale={0.9} />
      </Move>
      <Move s={era === 0 ? 1 : 0}>
        <Model id="fire" position={[2.6, 0.4, 2.2]} scale={1.1} />
        <Model id="harri" position={[-3, 0.4, 0.4]} scale={0.8} />
      </Move>
      <Move s={era === 3 ? 1 : 0}>
        <Model id="zuhaitz" position={[-3.3, 0.4, 0]} scale={0.75} />
        <Model id="barrel" position={[2.9, 0.4, 2]} scale={0.7} />
      </Move>
      <Many
        n={26}
        c="#8fd6f0"
        tick
        at={(i, o, _c, t) => {
          o.position.set(Math.cos(i * 2.4) * (1.6 + (i % 5) * 0.65), 0.42 + Math.sin(t * 2 + i) * 0.06, Math.sin(i * 2.4) * (1.6 + (i % 5) * 0.65));
          o.scale.set(era === 4 ? 1 : 0, 0.14, era === 4 ? 0.3 : 0);
        }}
      />
      {/* The lever */}
      <group position={[4.4, 0.3, 4]}>
        <P c="#5a4636" s={[1.7, 0.9, 0.9]} position-y={0.45} />
        <group ref={arm} position-y={0.8}>
          <P is="rod" c="#d7dde2" f="metal" s={[0.16, 1.9, 0.16]} position-y={0.95} />
          <P is="ball" c="#e8412f" f="glow" s={0.55} position-y={1.95} />
        </group>
      </group>
      {open && (
        <>
          <Label text={`${e.when[lang]} · ${e.name[lang]}`} bg="#d9652f" size={0.95} position={[0, 11.1, 0]} />
          <Label text={e.about[lang].split(/(?<=\.) /)[0]} bg="#fffaf0" fg="#17324b" size={0.52} position={[0, 0.9, 5.6]} />
        </>
      )}
      <Bar a={[4.4, 0.4, 3.6]} b={[2.4, 0.4, 2.4]} w={0.12} c="#c99a3a" f="metal" />
    </group>
  );
}
export default [Arkua, Zifra, Zenbakiak, Denbora];
