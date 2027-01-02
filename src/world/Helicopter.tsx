import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Parts, shell } from './shapes';
import type { Stuff } from './garage';
import type { WorldRuntimeState } from './RuntimeBridge';
import { Build, useStuff } from './VehicleModels';
import { helipad } from './villagePlan';
import { aboard, fits } from './heli';
import { groundHeightAt } from '../systems/CollisionSystem';
import { AudioManager } from '../systems/AudioManager';

const box = (w: number, h: number, d: number, r = .02) => new RoundedBoxGeometry(w, h, d, 2, r);
const lens = new T.SphereGeometry(1, 16, 10);
const half = Math.PI / 2;
// Modelled along +Z in the same frame as the pilot. Merge the static detail by material.
function assemble() {
  const p = new Parts<Stuff>();
  const hull = (profile: number[][]) => shell(profile.map(([z,w,y0,y1]) => ({ z,w,y0,y1,p:2.25 })), 24, 3);
  p.add('paint', hull([
    [-1.56,.09,1,1.3],[-1.02,.46,.59,1.74],[-.65,.62,.4,1.84],[-.34,.69,.32,1.55],
    [-.16,.71,.3,.93],[.38,.71,.3,.84],[.93,.56,.4,.85],[1.3,.24,.63,.94],[1.39,.02,.78,.85],
  ]));
  const glass = hull([[-.48,.5,.8,1.93],[-.15,.675,.72,2.1],[.27,.685,.71,2.09],
    [.76,.6,.7,1.92],[1.14,.41,.76,1.54],[1.34,.22,.8,1.15],[1.39,.025,.81,.9]]);
  p.add('cream', hull([[-1.13,.14,1.49,1.65],[-.81,.38,1.47,2.08],[-.41,.4,1.75,2.19],
    [-.05,.34,2,2.22],[.34,.12,2.06,2.13]]));
  p.add('dark', box(.6,.64,.18,.085), [0,1.18,-.21], [-.13,0,0]);
  p.add('leather', box(.58,.13,.55,.06), [0,.9,.03]);
  p.add('deck', box(.9,.19,.25,.07), [0,.99,.75], [.28,0,0]);
  for (const x of [-.24,0,.24]) p.bar('glow',[x,1.01,.636],[x,1.015,.616],.057);
  p.bar('dark',[.09,.71,.46],[.09,1.2,.37],.032);
  p.bar('dark',[-.27,.77,.08],[-.27,1.07,.27],.033);
  for (const s of [-1,1]) {
    const x = s * .63;
    p.tube('chrome',[[x,.12,-1.13],[x,.087,-.79],[x,.087,.83],[x,.12,1.02],[x,.23,1.19]],.055);
    for (const z of [-.59,.63]) p.bar('deck',[s*.38,.59,z],[x,.09,z],.05);
    p.tube('cream',[[s*.34,1.97,-.38],[s*.57,1.76,-.28],[s*.68,1.25,-.25],[s*.69,.87,-.25]],.038);
    p.tube('trim',[[s*.37,1.21,-1.17],[s*.625,.97,-.62],[s*.7,.83,-.2],[s*.68,.74,.43],[s*.48,.75,1.09],[s*.14,.83,1.36]],.052);
    p.add(s<0?'green':'red',lens,[s*.704,.82,.22],[0,0,0],[.055,.046,.09]);
    p.add('dark', box(.11,.2,.4,.045), [s*.39,1.87,-.65]);
    for (let j=0;j<4;j++) p.add('chrome',box(.018,.19,.02),[s*.447,1.87,-.78+j*.091],[.21,0,0]);
    p.bar('chrome',[s*.25,1.8,-.81],[s*.25,1.88,-1.25],.104,.092);
    p.bar('dark',[s*.25,1.88,-1.24],[s*.25,1.89,-1.26],.072);
  }
  p.tube('cream', [[0,2.12,.25],[0,2.03,.59],[0,1.73,1],[0,1.25,1.31],[0,.86,1.38]], .022);
  p.bar('deck',[0,.54,1.12],[0,.49,1.22],.14);
  p.bar('lamp',[0,.49,1.22],[0,.48,1.25],.11);
  p.bar('paint',[0,1.14,-1],[0,1.47,-3.84],.255,.087,16);
  p.bar('cream',[0,1.36,-2.91],[0,1.385,-3.11],.15,.138,16);
  p.add('trim',box(.105,1.13,.4,.05),[0,1.59,-3.66],[-.36,0,0]);
  p.add('red',lens,[0,2.13,-3.85],[0,0,0],.065);
  p.add('cream',box(1.37,.065,.37),[0,1.36,-3.15]);
  p.bar('chrome',[-.12,1.56,-3.7],[.22,1.56,-3.7],.072);
  p.bar('deck',[0,2.14,0],[0,2.36,0],.22,.11);
  p.bar('chrome',[0,2.34,0],[0,2.58,0],.069);
  const rotor = new Parts<Stuff>();
  for (let i=0;i<3;i++) {
    const a = i * Math.PI*2/3, dx=Math.sin(a), dz=Math.cos(a);
    rotor.bar('chrome',[0,0,0],[dx*.49,0,dz*.49],.036);
    rotor.add('deck',box(.16,.039,2.39),[dx*1.52,0,dz*1.52],[0,a,.07]);
    rotor.add('trim',box(.16,.04,.22),[dx*2.82,0,dz*2.82],[0,a,.07]);
  }
  rotor.add('chrome',lens,[0,0,0],[0,0,0],[.17,.085,.17]);
  const tail = new Parts<Stuff>();
  tail.add('deck',box(.055,1,.087),[0,0,0]);
  for (const s of [-1,1]) tail.add('trim',box(.056,.097,.088),[0,s*.49,0]);
  tail.add('cream',lens,[.025,0,0],[0,0,0],.079);
  return { body:p.done(), glass, blades:rotor.done(), tail:tail.done() };
}
const blades = { turn: 0 };
let shared: ReturnType<typeof assemble> | undefined;
type Props = { rt: RefObject<WorldRuntimeState>; parked?: boolean };
/** With `parked` it stands in the world where it was left. Without it, it goes with the player. */
export function Helicopter({rt,parked=false}: Props) {
  const kit = useMemo(() => shared ??= assemble(), []);
  const m = useStuff('#e95536','#ffca45');
  const root = useRef<T.Group>(null), main = useRef<T.Group>(null), tail = useRef<T.Group>(null);
  const disc = useRef<T.Mesh>(null);
  useFrame((_,raw)=>{
    const g=root.current!, r=rt.current;
    const h = r.heli;
    g.visible = aboard(r) !== parked;
    if (!g.visible) return;
    const dt=Math.min(.05,raw);
    // Both copies share the turn, so the blades do not jump when the pilot gets out.
    const turn = h.rpm*h.rpm;
    blades.turn = (blades.turn + dt*28*turn) % (Math.PI*2);
    main.current!.rotation.y = blades.turn;
    tail.current!.rotation.x = -blades.turn*3;
    disc.current!.visible = turn>.55;
    if (parked) {
      g.position.set(h.x,h.y+.05,h.z);
      g.rotation.set(0,h.yaw,h.to?Math.sin(performance.now()*.0016)*.05:0);
      return;
    }
    const forward = r.flying ? Math.min(1,Math.hypot(r.playerVel.x,r.playerVel.z)/17) : 0;
    g.rotation.x=T.MathUtils.damp(g.rotation.x,forward*.13,5,dt);
    g.rotation.z=T.MathUtils.damp(g.rotation.z,-r.steer*.24*forward,6,dt);
    g.position.y = .05 + forward*.08;
  });
  return (
    <group ref={root} name="Hegaz · 01" visible={parked} rotation-order="YXZ">
      <Build of={kit.body} m={m}/>
      <mesh geometry={kit.glass} material={m.glass} renderOrder={4} dispose={null}/>
      <group ref={main} position-y={2.56}><Build of={kit.blades} m={m}/></group>
      <group ref={tail} position={[.22,1.56,-3.7]}><Build of={kit.tail} m={m}/></group>
      <mesh ref={disc} position-y={2.56} rotation-x={-half} visible={false}>
        <ringGeometry args={[.34,2.94,48]}/>
        <meshBasicMaterial color="#ffefc3" opacity={.11} transparent side={T.DoubleSide} depthWrite={false}/>
      </mesh>
    </group>
  );
}

/** Rings on the ground below the pilot: green where there is room to leave it, orange where there is not. */
function LandingLight({rt}:Props) {
  const root = useRef<T.Group>(null), air = useRef<T.Mesh>(null), at = useRef({wait:0,ok:true,hum:0});
  const ink = useMemo(() => {
    const m = (opacity:number) => new T.MeshBasicMaterial({color:'#5dffa0',transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
    return { ring:m(.85), fill:m(.16), air:m(.3) };
  }, []);
  useEffect(() => () => Object.values(ink).forEach(m => m.dispose()), [ink]);
  useFrame(({clock},raw) => {
    const r=rt.current, g=root.current!, a=at.current, dt=Math.min(.05,raw);
    const d = Math.hypot(r.heli.x-r.playerPos.x,r.heli.y-r.playerPos.y,r.heli.z-r.playerPos.z);
    a.hum -= dt;
    if (a.hum<=0 && r.heli.rpm>.05 && !r.controlsLocked) {
      a.hum=.12;
      AudioManager.rotor(r.heli.rpm*Math.max(0,1-d/45), r.heli.rpm*(1+Math.min(.25,Math.hypot(r.playerVel.x,r.playerVel.z)*.01)));
    }
    const on = aboard(r), p = r.playerPos;
    g.visible = false;
    if (!on || !r.flying) return;
    const ground = groundHeightAt(p.x,p.z,'exterior',p.y), over = p.y-ground;
    if (over>13) return;
    g.visible = true;
    a.wait -= dt;
    if (a.wait<=0) {
      a.wait=.15;
      a.ok=fits(p.x,p.z,p.y);
      for (const m of Object.values(ink)) m.color.set(a.ok?'#5dffa0':'#ff9a3c');
    }
    const fade = Math.min(1,(13-over)/4);
    ink.ring.opacity=.85*fade; ink.fill.opacity=.16*fade;
    g.position.set(p.x,ground+.13,p.z);
    // The air pushed down by the blades spreads over the grass.
    const k=(clock.elapsedTime*1.3)%1;
    air.current!.scale.setScalar(1+k*1.1);
    ink.air.opacity=.3*(1-k)*Math.max(0,1-over/8);
  });
  return (
    <group ref={root} visible={false} rotation-x={-half}>
      <mesh material={ink.ring} renderOrder={3}><ringGeometry args={[2.12,2.32,48]}/></mesh>
      <mesh material={ink.fill} renderOrder={3}><circleGeometry args={[2.12,40]}/></mesh>
      <mesh ref={air} material={ink.air} renderOrder={3}><ringGeometry args={[2.2,2.5,40]}/></mesh>
    </group>
  );
}
export function Hegaz({rt}:Props) {
  return <><Helicopter rt={rt} parked/><LandingLight rt={rt}/></>;
}

export function LandingPad({y}:{y:number}) {
  return (
    <group position={[helipad.x,y+.052,helipad.z]}>
      <mesh rotation-x={-half} receiveShadow>
        <circleGeometry args={[3.56,48]}/><meshStandardMaterial color="#204454" roughness={.95}/>
      </mesh>
      <mesh rotation-x={-half} position-y={.012}>
        <ringGeometry args={[2.85,3.04,48]}/><meshBasicMaterial color="#ffcc58"/>
      </mesh>
      <mesh rotation-x={-half} position-y={.013}>
        <ringGeometry args={[3.22,3.42,48]}/><meshBasicMaterial color="#56ffe2"/>
      </mesh>
      {[-1,0,1].map(s=><mesh key={s} position={[s*.92,.012,0]}>
        <boxGeometry args={s?[.44,.015,3.36]:[1.9,.015,.44]}/><meshBasicMaterial color="#fff4dd"/>
      </mesh>)}
      {[0,1,2,3].map(i=><group key={i} rotation-y={Math.PI/4+i*half}>
        <mesh position={[0,.11,3.48]}>
          <cylinderGeometry args={[.092,.14,.22,8]}/>
          <meshStandardMaterial color="#ffca41" emissive="#ff9e22" emissiveIntensity={1.3}/>
        </mesh>
      </group>)}
    </group>
  );
}
