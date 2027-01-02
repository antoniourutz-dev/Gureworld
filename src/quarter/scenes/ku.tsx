import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Float, Label, Model } from '../../grand/Kit';
import { Bar, Many, Move, P, paint, Plate, useGlide, type V3 } from '../../saber/parts';
import { Stand } from '../../saber/Stand';
import { clockHands, marketSlot, passengerTrain, workshopIds, workshopNames, workshopThemes, type Picture } from '../logic/ku';
import { workshopStars } from '../progress';
import { standsOf } from '../plan';
import { facing, useQuarter } from '../store';
import { useStagger, type QuarterProps } from '../Quarter';

const y0 = 0.3;
const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
type Pic<K extends Picture['is']> = Extract<Picture, { is: K }>;

function Awning({ c }: { c: string }) {
  return (
    <group>
      {[-1.9, 1.9].map((x) => [-1, 0.9].map((z) => <P key={x + '' + z} is="rod" c="#7a5230" s={[0.13, 3.3, 0.13]} position={[x, 1.65, z]} />))}
      {Array.from({ length: 9 }, (_, i) => (
        <P key={i} c={i % 2 ? '#fffaf0' : c} s={[0.46, 0.08, 2.5]} position={[-1.84 + i * 0.46, 3.4, 0]} rotation-x={0.2} />
      ))}
      <P c="#96683c" f="matt" s={[4, 0.95, 1.5]} position={[0, 0.48, 0]} />
      <P c="#b98350" f="matt" s={[4.2, 0.12, 1.7]} position={[0, 1, 0]} />
    </group>
  );
}
function Goods({ what }: { what: Pic<'market'>['what'] }) {
  if (what === 'sagar') return <Model id="sagar" color="#d8322a" scale={0.62} />;
  if (what === 'tomato') return (
    <>
      <P is="ball" c="#e23b2a" s={[0.5, 0.43, 0.5]} position-y={0.22} />
      <P is="cone" c="#3f8a35" s={[0.26, 0.1, 0.26]} position-y={0.45} />
    </>
  );
  if (what === 'honey') return (
    <>
      <P is="rod" c="#f0a51f" f="glow" s={[0.36, 0.44, 0.36]} position-y={0.24} />
      <P is="rod" c="#fffaf0" s={[0.4, 0.12, 0.4]} position-y={0.5} />
    </>
  );
  if (what === 'cheese') return (
    <>
      <P is="rod" c="#f2cf63" s={[0.62, 0.3, 0.62]} position-y={0.16} />
      <P is="rod" c="#c98a2f" s={[0.65, 0.05, 0.65]} position-y={0.33} />
    </>
  );
  return (
    <group position-y={0.5}>
      <P c="#e4488f" f="matt" s={[0.8, 0.85, 0.3]} />
      {[-1, 1].map((s) => (
        <P key={s} c="#e4488f" f="matt" s={[0.24, 0.8, 0.26]} position={[s * 0.52, -0.02, 0]} rotation-z={s * 0.28} />
      ))}
      <P c="#fffaf0" s={[0.82, 0.12, 0.32]} />
    </group>
  );
}
function Market({ pic }: { pic: Pic<'market'> | null }) {
  const p = pic ?? { is: 'market', n: 5, price: 3, what: 'sagar' as const };
  return (
    <group position-y={y0}>
      <Awning c="#e8412f" />
      {p.n>5 && <group position={[0,1.35,-.42]}>
        <P c="#855235" s={[3.5,.57,.65]} />
        <P c="#dea86a" s={[3.65,.07,.7]} position-y={.25}/>
      </group>}
      {Array.from({ length: p.n }, (_, i) => (
        <Move key={p.what + i} p={marketSlot(p.n,i)} from={[marketSlot(p.n,i)[0], 2.85, .35]}>
          <Goods what={p.what==='cheese' && i===1 ? 'honey':p.what} />
        </Move>
      ))}
      {pic && !p.hide && <Label text={(p.what === 'cheese'||p.what==='jersey' ? '' : p.what==='tomato'?p.n+' kg × ':p.n+' × ') + num(p.price) + (p.what==='tomato'?' €/kg':' €')} bg="#c2410c" size={0.56} position={[0, .56, .96]} />}
      {!!p.off && <Label text={`−${p.off} %`} bg="#2f8a4f" size={0.7} position={[1.5, 3.9, 0.6]} />}
      {!!p.pay && (
        <group position={[1.4, 1.14, 0.45]} rotation-x={-0.5}>
          <P c="#5f8fd6" s={[1, 0.03, 0.55]} />
          <Label text={p.pay + ' €'} bg="none" size={0.36} position={[0, 0.2, 0.1]} />
        </group>
      )}
    </group>
  );
}
function Site({ pic }: { pic: Pic<'build'> | null }) {
  const p: Pic<'build'> = pic ?? { is: 'build', w: 6, h: 4 },
    k = Math.min(3.7 / p.w, 3.3 / p.h, p.d ? 2 / p.d : 9),
    W = p.w * k,
    H = p.h * k;
  const at = (x: number): number => (x - (p.w - 1) / 2) * k;
  return (
    <group position-y={y0}>
      {/* A crane keeps an eye on it */}
      <P is="rod" c="#ffc21f" s={[0.18, 5.2, 0.18]} position={[2.15, 2.6, -1.1]} />
      <P c="#ffc21f" s={[3.2, 0.16, 0.16]} position={[1.1, 5.1, -1.1]} />
      <Bar a={[-0.2, 5.1, -1.1]} b={[-0.2, 4.4, -1.1]} w={0.04} c="#3a3f47" />
      <group position={[-0.3, 0.05, 0]}>
        {p.fence ? <>
          <P c="#7eb43e" s={[W,H,.12]} position-y={H/2}/>
          {[0,H].map(y=><P key={y} c="#754a28" s={[W+.08,.09,.16]} position={[0,y,.07]}/>)}
          {[-W/2,W/2].map(x=><P key={x} c="#754a28" s={[.09,H,.16]} position={[x,H/2,.07]}/>)}
          {Array.from({length:p.w},(_,i)=><P is="ball" key={i} c="#428039" s={k*.54} position={[at(i),H/2,.09]}/>)}
        </> : p.tri ? (
          <Triangle w={W} h={H} />
        ) : (
          <Many is="box" n={p.w * p.h * (p.d ?? 1)} c={p.d ? '#4fb6e8' : '#e58a5a'} f={p.d ? 'satin' : 'matt'} at={(i, o, tint) => {
            const x = i % p.w,
              y = Math.floor(i / p.w) % p.h,
              z = Math.floor(i / (p.w * p.h));
            o.position.set(at(x), (y + 0.5) * k, p.d ? (z - (p.d - 1) / 2) * k : 0);
            o.scale.set(k * 0.93, k * 0.93, p.d ? k * 0.93 : 0.22);
            // The door is not painted.
            if (p.cut && x >= 1 && x <= p.cut / 2 && y < 2) o.scale.z = 0.05;
            tint.setScalar(0.8 + ((x * 3 + y * 5 + z) % 4) * 0.08);
          }} />
        )}
        <P c="#ffd23e" f="flat" s={[W, 0.04, 0.04]} position={[0, 0.02, (p.d ? (p.d * k) / 2 : 0.15) + 0.32]} />
        <Label text={p.w + (p.d || p.tri || p.cut || p.fence ? ' m' : '')} bg="#17324b" size={0.5} position={[0, 0.2, (p.d ? (p.d * k) / 2 : 0.15) + 0.55]} />
        <P c="#ffd23e" f="flat" s={[0.04, H, 0.04]} position={[-W / 2 - 0.22, H / 2, 0.2]} />
        <Label text={p.h + (p.d || p.tri || p.cut || p.fence ? ' m' : '')} bg="#17324b" size={0.5} position={[-W / 2 - 0.45, H / 2, 0.3]} />
        {p.d && <Label text={p.d + ' m'} bg="#17324b" size={0.5} position={[W / 2 + 0.45, 0.35, 0.2]} />}
        {!!p.cut && <Label text={p.cut + ' m²'} bg="#7a5230" size={0.42} position={[at(1) + (p.cut / 4 - 0.5) * k, k, 0.35]} />}
      </group>
    </group>
  );
}
function Triangle({ w, h }: { w: number; h: number }) {
  const g = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
  }, [w, h]);
  useEffect(() => () => g.dispose(), [g]);
  return (
    <>
      <mesh geometry={g} material={paint('#f2f5f7', 'matt')} castShadow receiveShadow />
      <Bar a={[-w / 2, 0, 0.08]} b={[w / 2, h, 0.08]} w={0.1} c="#e8412f" />
      <P c="#b46d46" f="matt" s={[0.14, h + 0.3, 0.4]} position={[w / 2 + 0.08, h / 2, 0.08]} />
    </>
  );
}
function Train({ c, cars = 3, dir = 1 }: { c: string; cars?: number; dir?: 1 | -1 }) {
  return (
    <group scale={[dir, 1, 1]}>
      <P is="brick" c={c} s={[0.95, 0.6, 0.6]} position={[0, 0.42, 0]} />
      <P c="#dff3ff" s={[0.3, 0.26, 0.62]} position={[0.32, 0.55, 0]} />
      {Array.from({ length: cars - 1 }, (_, i) => (
        <group key={i} position-x={-(i + 1) * 0.9}>
          <P is="brick" c={i % 2 ? c : '#fffaf0'} s={[0.82, 0.56, 0.58]} position={[0, 0.4, 0]} />
          {[-0.22, 0.02, 0.26].map((x) => (
            <P key={x} c="#2f6fb5" s={[0.16, 0.2, 0.6]} position={[x, 0.48, 0]} />
          ))}
        </group>
      ))}
    </group>
  );
}
function Station({ pic }: { pic: Pic<'train'> | null }) {
  const a = useRef<T.Group>(null),
    b = useRef<T.Group>(null),
    p = pic ?? ({ is: 'train', cars: 3 } as Pic<'train'>);
  const train = passengerTrain(p.cars ?? 0);
  const hands = clockHands(p.from ?? '10:10');
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.35;
    if (p.w) {
      const k = (t % 1) * 1;
      a.current!.position.x = -2.6 + k * 1.9;
      b.current!.position.x = 2.6 - k * 1.9;
    } else a.current!.position.x = p.cars ? train.centre*train.scale + Math.sin(t)*.05 : Math.sin(t * 1.4) * 0.9 + 0.6;
  });
  return (
    <group position-y={y0}>
      <P c="#c9b48a" f="matt" s={[4.6, 0.3, 1.1]} position={[0, 0.15, -1.1]} />
      <P c="#a83f2f" f="matt" s={[3, 1.8, 0.8]} position={[0, 1.2, -1.4]} />
      <P c="#5b3a4a" f="matt" s={[3.5, 0.25, 1.4]} position={[0, 2.25, -1.2]} />
      <group position={[0, 3.35, -1.2]}>
        <P is="rod" c="#fffaf0" s={[1.7, 0.2, 1.7]} rotation-x={Math.PI / 2} />
        <P is="rod" c="#17324b" s={[1.85, 0.14, 1.85]} rotation-x={Math.PI / 2} position-z={-0.05} />
        {Array.from({length:12},(_,i)=><group key={i} rotation-z={i*Math.PI/6}>
          <P c="#234057" s={[.04,.10,.03]} position={[0,.73,.11]}/>
        </group>)}
        <group rotation-z={hands.minute} position-z={.14}><P c="#17324b" s={[.06,.7,.05]} position-y={.3}/></group>
        <group rotation-z={hands.hour} position-z={.18}><P c="#e8412f" s={[.08,.5,.05]} position-y={.2}/></group>
      </group>
      {[0.35, 1.05].map((z) => (
        <P key={z} c="#8d99a6" f="metal" s={[4.9, 0.08, 0.08]} position={[0, 0.08, z]} />
      ))}
      <Many is="box" n={14} c="#6b4426" f="matt" at={(i, o) => (o.position.set(-2.3 + i * 0.354, 0.03, 0.7), o.scale.set(0.16, 0.06, 1.1))} />
      <group ref={a} position={[0, .08, .7]} scale={train.scale}>
        <Train c="#c9392b" cars={p.cars ? train.wagons + 1 : p.w ? 1 : 3} />
      </group>
      {!!p.w && <group ref={b} position={[2, 0.08, 0.7]}><Train c="#1f7a5a" cars={1} dir={-1} /></group>}
      {!!p.perCar && <Label text={p.cars+' × '+p.perCar} bg="#17324b" size={.55} position={[0,1.6,1]}/>}
      {p.from && <Label text={`${p.from} → ${p.to}`} bg="#17324b" size={0.62} position={[0, 4.75, 0]} />}
      {!!p.v && <Label text={p.v + ' km/h'} bg="#c9392b" size={0.5} position={[p.w ? -1.6 : 0, 1.9, 1]} />}
      {!!p.w && <Label text={p.w + ' km/h'} bg="#1f7a5a" size={0.5} position={[1.6, 1.9, 1]} />}
      {!!p.km && !p.hide && <Label text={p.km + ' km'} bg="#17324b" size={0.6} position={[0, 4.75, 0]} />}
    </group>
  );
}
function Bakery({ pic }: { pic: Pic<'cake'> | null }) {
  const p = pic ?? ({ is: 'cake', parts: 8, done: 1 } as Pic<'cake'>),
    slice = useMemo(() => new T.CylinderGeometry(1.35, 1.35, 0.85, Math.max(3, Math.ceil(48 / p.parts)), 1, false, 0, (Math.PI * 2) / p.parts), [p.parts]);
  useEffect(() => () => slice.dispose(), [slice]);
  const out0 = p.hide ? 0 : p.done;
  const cols = Math.min(6, Math.ceil(Math.sqrt(p.parts * 1.5)));
  return (
    <group position-y={y0}>
      <P is="rod" c="#fffaf0" s={[3.6, 0.9, 3.6]} position-y={0.45} />
      <P is="rod" c="#e4488f" s={[3.75, 0.12, 3.75]} position-y={0.92} />
      {p.kind==='eggs' ? <group key="eggs" position-y={1.18}>
        {Array.from({length:p.parts},(_,i)=><group key={i} position={[(i-(p.parts-1)/2)*.71,0,0]}>
          <P is="ball" c="#ffe6bd" s={[.6,.82,.6]} position-y={.3}/>
          <P is="rod" c="#369097" s={[.58,.22,.58]}/>
        </group>)}
        <Label text={'4 → '+p.parts} bg="#a8326b" size={.6} position={[0,1.6,0]}/>
      </group> : p.kind === 'tray' ? (
        <group key="tray" position-y={1.98} rotation-x={.72}>
          <P c="#8d99a6" f="metal" s={[3.2, 0.08, 2.5]} />
          {Array.from({ length: p.parts }, (_, i) => (
            <Move key={i} p={[(i % cols - (cols - 1) / 2) * 0.5, i < out0 ? 1.6 : 0.14, (Math.floor(i / cols) - (Math.ceil(p.parts / cols) - 1) / 2) * 0.5]} s={i < out0 ? 0.62 : 1}>
              <P is="rod" c={i < out0 ? '#7fc24a' : '#d99a52'} f="matt" s={[0.42, 0.14, 0.42]} />
              <P is="ball" c={i < out0 ? '#3f8a35' : '#6b3a1a'} s={0.12} position-y={0.09} />
            </Move>
          ))}
        </group>
      ) : (
        <group key={'slices-'+p.parts} position-y={1.42}>
          {Array.from({ length: p.parts }, (_, i) => {
            const a = (i * Math.PI * 2) / p.parts,
              m = a + Math.PI / p.parts,
              out = i < p.done;
            return (
              <Move key={i} p={[Math.sin(m) * (out ? 0.6 : 0.03), out ? 1.5 : 0, Math.cos(m) * (out ? 0.6 : 0.03)]} s={out ? 0.75 : 1}>
                <group rotation-y={a}>
                  <mesh geometry={slice} material={paint(i % 2 ? '#f7d9a8' : '#f2c98c', 'matt')} castShadow />
                  <mesh geometry={slice} material={paint('#e4488f', 'satin')} position-y={0.45} scale={[1.02, 0.12, 1.02]} />
                </group>
                <P is="ball" c="#d32f2f" s={0.26} position={[Math.sin(m) * 0.95, 0.62, Math.cos(m) * 0.95]} />
              </Move>
            );
          })}
        </group>
      )}
      {(p.kind === 'tray' || !pic) && <Label text={out0 ? `${p.parts - out0} + ${out0}` : String(p.parts)} bg="#a8326b" size={0.6} position={[0, 4.4, 0]} />}
    </group>
  );
}
const barColors = ['#e8412f', '#f0872c', '#ffc93d', '#3aa845', '#2f8fe6'];
function Data({ pic }: { pic: Pic<'data'> | null }) {
  const bars = pic?.bars ?? [3, 6, 4, 8, 5];
  return (
    <group position-y={y0}>
      <P c="#17324b" s={[4.6, 0.18, 1.3]} position={[0, 0.09, 0]} />
      {[1, 2, 3, 4].map((k) => (
        <P key={k} c="#c9d8e4" f="flat" s={[4.4, 0.02, 0.02]} position={[0, 0.18 + k * 0.8, -0.5]} />
      ))}
      {bars.map((b, i) => (
        <group key={i} position={[-1.75 + i * 0.875, 0.18, 0]}>
          <Move s={[1, Math.max(0.01, b ?? 0) * 0.4, 1]}>
            <P c={barColors[i]} s={[0.62, 1, 0.62]} position-y={0.5} />
          </Move>
          <Label text={b === null ? '?' : String(b)} bg={b === null ? '#6b3fae' : '#17324b'} size={0.52} position={[0, (b ?? 1) * 0.4 + 0.4, 0]} />
        </group>
      ))}
    </group>
  );
}
function Scale({ pic }: { pic: Pic<'balance'> | Pic<'two'> | null }) {
  const p: Pic<'balance'> = pic?.is === 'balance' ? pic : { is: 'balance', left: [1, 3], right: [0, 7], x: 4 };
  const sway = useRef<T.Group>(null),
    k = useGlide(0);
  useFrame(({ clock }) => void (sway.current!.rotation.z = Math.sin(clock.elapsedTime * 1.3) * 0.02 + k.current));
  if (pic?.is === 'two')
    return (
      <group position-y={y0}>
        {[0, 1].map((i) => (
          <group key={i} position={[i ? 0.9 : -0.9, 0, 0]}>
            <P is="brick" c={i ? '#7b3fae' : '#2f8fe6'} s={[1.2, i ? 1.3 : 2.1, 1.2]} position-y={i ? 0.65 : 1.05} />
            <Label text="?" bg="none" size={1} position={[0, i ? 0.7 : 1.1, 0.8]} />
          </group>
        ))}
        <Label text={`+ = ${pic.sum}`} bg="#2f8a4f" size={0.62} position={[-1, 4, 0]} />
        <Label text={`− = ${pic.diff}`} bg="#c2410c" size={0.62} position={[1.1, 4, 0]} />
      </group>
    );
  const side = ([boxes, kg]: [number, number], s: 1 | -1) => (
    <group position={[s * 1.75, 0, 0]}>
      {[-0.5, 0.5].map((x) => (
        <Bar key={x} a={[0, 0, 0]} b={[x * 1.3, -1.35, 0]} w={0.035} c="#8d99a6" />
      ))}
      <P is="rod" c="#e8b93c" f="metal" s={[1.6, 0.1, 1.6]} position-y={-1.38} />
      {Array.from({ length: boxes }, (_, i) => (
        <Move key={i} p={[-0.28 + (i % 2) * 0.56, -1.06 + Math.floor(i / 2) * 0.55, 0.25]} from={[0, 1.4, 0.2]}>
          <P is="brick" c="#7b3fae" s={0.52} />
          <Label text="x" bg="none" size={0.5} position-z={0.35} />
        </Move>
      ))}
      {kg > 0 && (
        <Move key={'k' + kg} p={[boxes ? 0.1 : 0, -1.33, boxes ? -0.42 : 0]} from={[0, 1.2, 0]}>
          <P is="rod" c="#59606a" f="metal" s={[0.5 + kg * 0.012, 0.6 + kg * 0.012, 0.5 + kg * 0.012]} position-y={0.32} />
          <Label text={String(kg)} bg="#17324b" size={0.46} position={[0, boxes ? 1.35 : 1, 0.2]} />
        </Move>
      )}
    </group>
  );
  return (
    <group position-y={y0}>
      <P is="rod" c="#5b3a22" f="matt" s={[1.7, 0.26, 1.7]} position-y={0.13} />
      <P is="rod" c="#e8b93c" f="metal" s={[0.2, 3.2, 0.2]} position-y={1.7} />
      <P is="ball" c="#e8b93c" f="metal" s={0.42} position-y={3.35} />
      <group ref={sway} position-y={3.1}>
        <P c="#e8b93c" f="metal" s={[3.7, 0.13, 0.16]} />
        {side(p.left, -1)}
        {side(p.right, 1)}
      </group>
      <Label text="=" bg="#2f8a4f" size={0.7} position={[0, 4.4, 0]} />
    </group>
  );
}
function Tower({ floors, best, active }: { floors: number; best: number; active:boolean }) {
  const h = 0.92;
  const height = active ? floors : Math.max(1,Math.min(best||3,8));
  return (
    <group position-y={y0}>
      <P c="#d9cdb4" f="matt" s={[3.4, 0.4, 3.4]} position-y={0.2} />
      {/* Past eight floors the camera sees the top ones */}
      <group>
        {Array.from({ length: Math.min(height,8) }, (_, index) => {
          const i=index+Math.max(0,height-8);
          return (
          <Move key={i + (floors ? 'a' : 'b')} p={[0, 0.4 + index * h, 0]} from={[0, 12, 0]} k={5}>
            <P is="brick" c={barColors[i % 5]} s={[2.5, h * 0.96, 2.5]} position-y={h / 2} />
            {[-0.7, 0, 0.7].map((x) => (
              <P key={x} c="#ffe9a8" f="glow" s={[0.36, 0.44, 0.05]} position={[x, h / 2, 1.27]} />
            ))}
          </Move>
        )})}
        <Move p={[0, 0.4 + Math.min(height,8) * h, 0]}>
          <P is="cone" c="#17324b" s={[3, 1.2, 3]} position-y={0.6} />
          <P is="rod" c="#8d99a6" s={[0.07, 1.4, 0.07]} position-y={1.7} />
          <P c="#e8412f" s={[0.75, 0.42, 0.04]} position={[0.4, 2.15, 0]} />
        </Move>
      </group>
      <Label text={String(active?floors:best)} bg={floors ? '#17324b' : '#c98a12'} size={0.9} position={[2.7, 2, 0]} />
    </group>
  );
}
/** Coins of light when an answer is right. */
function Cheer({ n, y = 4 }: { n: number; y?: number }) {
  const born = useRef(-9),
    last = useRef(n);
  useFrame(({ clock }) => {
    if (n !== last.current) ((last.current = n), (born.current = clock.elapsedTime));
  });
  return (
    <Many n={28} c="#ffd23e" f="glow" tick at={(i, o, _, t) => {
      const k = (t - born.current) / 1.3;
      if (k > 1 || k < 0) return void o.scale.setScalar(0);
      const a = i * 2.4,
        v = 1.4 + (i % 5) * 0.4;
      o.position.set(Math.cos(a) * v * k * 1.7, y + k * 2.6 - k * k * 4.2, Math.sin(a) * v * k * 1.7);
      o.scale.setScalar(0.2 * (1 - k));
    }} />
  );
}
const scenes = [Market, Site, Station, Bakery, Data, Scale] as ((p: { pic: Picture | null }) => React.ReactNode)[];
const kinds: Picture['is'][][] = [['market'], ['build'], ['train'], ['cake'], ['data'], ['balance', 'two']];
export default function Workshops({ lang, p }: QuarterProps) {
  const view = useQuarter(),
    shown = useStagger(7),
    q = p.quarters;
  return (
    <>
      {standsOf.ku.map((s, i) => {
        if(i>=shown && view.open!==i) return null;
        const tower = i === 6,
          open = view.open === i,
          Scene = scenes[i],
          stars = tower ? 0 : workshopStars(q, workshopIds[i]);
        return (
          <group key={i} position={[s.x, 0, s.z]} rotation-y={facing('ku', i)}>
            <Stand r={s.r} color="#2f8fe6" solved={tower ? (q.tower >= 5 ? 1 : 0) | (q.tower >= 10 ? 2 : 0) | (q.tower >= 15 ? 4 : 0) : (stars >= 3 ? 1 : 0) | (stars >= 6 ? 2 : 0) | (stars >= 9 ? 4 : 0)} flat={false} />
            <group userData={{liveExercise:true}}>
              {tower ? <Tower active={open && !!view.pic} floors={view.floors} best={q.tower} /> :
                <Scene pic={open && view.pic && kinds[i].includes(view.pic.is) ? (view.told ? { ...view.pic, hide: false } as Picture : view.pic) : null} />}
            </group>
            {open && <Cheer n={view.cheers} y={tower ? 7 : 3.4} />}
            {view.open === null && (
              <>
                <Label text={workshopNames[i][lang]} bg={stars === 9 ? '#c98a12' : '#2f6fb5'} size={tower ? 1.15 : 0.85} position={[0, tower ? 9.6 : 6.7, 0]} />
                <Label text={workshopThemes[i][lang]} bg="#17324b" size={tower ? 0.62 : 0.5} position={[0, tower ? 8.5 : 5.9, 0]} />
              </>
            )}
          </group>
        );
      })}
      {/* Rules, set squares and numbers over the workshop */}
      {['+', '−', '×', '÷', '=', '%'].map((c, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        return (
          <Float key={c} y={9 + (i % 3)} position={[Math.sin(a) * 11, 0, standsOf.ku[6].z + Math.cos(a) * 11]} bob={0.4}>
            <Label text={c} bg={barColors[i % 5]} size={1.5} />
          </Float>
        );
      })}
    </>
  );
}
