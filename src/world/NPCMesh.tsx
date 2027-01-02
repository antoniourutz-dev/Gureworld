import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { newMind, think, type Person } from '../figure/brain';
import { animate, type Act } from '../figure/rig';
import { gestureOf } from '../gestures/gestures';
import { talk } from '../gestures/store';
import { Label } from '../grand/Kit';
import type { NPCDefinition } from '../systems/NPCSystem';
import { HeroBody, useHeroMats, useHeroRig, type Look } from './HeroBody';
import type { WorldRuntimeState } from './RuntimeBridge';

/** Each neighbour's face, clothes and daily work. */
const cast: Record<string, Partial<Look> & { job?: Act }> = {
  npc_ane_plaza: { gender: 'chica', hairStyle: 'sidebraid', hat: 'txapela', job: 'clap', cut: 'sash', neck: 'kerchief', bottom: 'skirt', shoes: 'espartinak', eyeColor: '#5a8a4a' },
  npc_ibon_bridge: { gender: 'chico', beard: true, hairStyle: 'short', job: 'think', cut: 'coat' },
  npc_leire_mill: { gender: 'chica', hairStyle: 'bun', glasses: true, job: 'read' },
  npc_aitor_parkea: { gender: 'chico', hairStyle: 'topcurls', job: 'clap', cut: 'hoodie', bottom: 'joggers', legs: '#3a3f4b', shoes: 'skate', skinColor: '#c98f68' },
  npc_lur_music: { gender: 'chica', hairStyle: 'dreads', job: 'play', cut: 'bomber', bottom: 'jeans', legs: '#2f4f7d', shoes: 'sneakers', hat: 'arcade_headphones', skinColor: '#a8693f', eyeColor: '#3a2416' },
  npc_gorka_zientzia: { gender: 'chico', hairStyle: 'short', glasses: true, job: 'think', cut: 'coat' },
  npc_miren_arena: { gender: 'chica', hairStyle: 'spacebuns', job: 'clap', cut: 'tee', bottom: 'shorts', legs: '#23406f', shoes: 'runners' },
  npc_unai_ku: { gender: 'chico', hairStyle: 'curtain', job: 'read', cut: 'shirt', bottom: 'jeans', shoes: 'sneakers' },
  npc_maialen_doinu: { gender: 'chica', hairStyle: 'wavy', job: 'play' },
  npc_iker_bira: { gender: 'chico', beard: true, hairStyle: 'short', job: 'read', cut: 'coat' },
  npc_oihane_natura: { gender: 'chica', hairStyle: 'braids', job: 'think', skinColor: '#e0ab84' },
  npc_ander_historia: { gender: 'chico', beard: true, glasses: true, hairStyle: 'short', job: 'read', cut: 'coat' },
  npc_maddalen_shop: { gender: 'chica', hairStyle: 'halfup', job: 'clap', cut: 'bomber', bottom: 'skirt', shoes: 'sneakers' },
  npc_pioneer_marie_curie: { job: 'think' },
  npc_pioneer_ada_lovelace: { job: 'read' },
  npc_pioneer_clara_schumann: { job: 'play' },
  npc_pioneer_bizenta_mogel: { job: 'read' },
  npc_pioneer_jane_goodall: { hairStyle: 'ponytail', job: 'think', cut: 'jacket' },
  npc_pioneer_elbira_zipitria: { job: 'read' },
  npc_pioneer_hedy_lamarr: { hairStyle: 'long', job: 'think' },
  npc_pioneer_hypatia: { job: 'read', skinColor: '#d9a57c' },
};
const hello = ['Kaixo!', 'Egun on!', 'Aupa!', 'Epa!', 'Zer moduz?'];
const seedOf = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % 11;

export interface NeighbourProps {
  id: string;
  look: Look;
  person: Person;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  shadow: THREE.CanvasTexture;
  height?: number;
  scarf?: boolean;
  floor?: number;
  /** Height of the ground they stand on. */
  base?: number;
  children?: React.ReactNode;
}
/** A person with a body, a routine and manners. */
export function Neighbour({ id, look, person, runtimeRef, shadow, height = 1.06, scarf = true, floor = 0.03, base = 0, children }: NeighbourProps) {
  const mats = useHeroMats(look);
  const rig = useHeroRig();
  const root = useRef<THREE.Group>(null);
  const mind = useMemo(() => newMind(person), [person]);
  const eye = useMemo(() => ({ x: 0, y: base + 1.62 * height, z: 0, d: 0 }), [height, base]);
  const [words, setWords] = useState('');
  const mood = useRef(mind.mood);
  const skip = useRef(0);
  useEffect(() => {
    const map = runtimeRef.current.npcPositions;
    map[id] = { x: person.x, y: 0, z: person.z };
    return () => void delete map[id];
  }, [id, person, runtimeRef]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const rt = runtimeRef.current;
    const p = rt.playerPos;
    const all = rt.npcPositions;
    const d = Math.hypot(p.x - mind.x, p.z - mind.z);
    const g = root.current!;
    // Far away, nobody can tell a blink. Beyond the haze they are not drawn at all.
    g.visible = d < 62 && !(rt.closeUp && d > 12) && !(rt.only && rt.only !== id && rt.shot && d < 14);
    let friend: { x: number; z: number } | null = null;
    if (mind.chatted === 0)
      for (const k in all) {
        const o = all[k];
        if (k !== id && Math.hypot(o.x - mind.x, o.z - mind.z) < 2.6) friend = o;
      }
    const { act, lookY } = think(mind, person, { dt, px: p.x, pz: p.z, pace: Math.hypot(rt.playerVel.x, rt.playerVel.z), jumping: !rt.isGrounded, talking: rt.talking === id, party: rt.kimuCelebrateTimer > 1.6, friend, asked: rt.gesture && rt.gesture.age > 0.9 && rt.gesture.age < 4 ? { n: rt.gesture.n, back: gestureOf(rt.gesture.id).back } : null });
    const x = mind.x + mind.sideX,
      z = mind.z + mind.sideZ;
    const slot = all[id];
    if (slot) {
      slot.x = x;
      slot.z = z;
    }
    if (mind.mood !== mood.current) {
      mood.current = mind.mood;
      if (mind.mood === 'reply') talk.heard(mind.heard);
      setWords(mind.mood === 'reply' && rt.gesture ? gestureOf(rt.gesture.id).reply[rt.gesture.tongue] : mind.mood === 'greet' ? hello[(person.seed + Math.floor(mind.clock)) % hello.length] : mind.mood === 'bye' ? 'Agur!' : '');
    }
    if (!g.visible) return;
    skip.current += dt;
    if (d > 26 && skip.current < 0.05) return;
    const step = skip.current;
    skip.current = 0;
    if (d < 5.5) {
      eye.x = x;
      eye.z = z;
      eye.d = d;
      const now = rt.lookAt as typeof eye | null | undefined;
      if (!now || now.d === undefined || now.d > d) rt.lookAt = eye;
    }
    g.position.set(x, 0, z);
    g.rotation.y = mind.yaw;
    animate(rig, { speed: mind.speed, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act, lookY, lookX: 0, vx: Math.sin(mind.yaw) * mind.speed, vz: Math.cos(mind.yaw) * mind.speed, yaw: mind.yaw, seed: person.seed }, step, clock.elapsedTime);
  });
  return (
    <group ref={root} position={[person.x, 0, person.z]} rotation-y={person.yaw} name={`npc-${id}`}>
      <mesh rotation-x={-Math.PI / 2} position-y={floor}>
        <planeGeometry args={[1.3, 1.3]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} opacity={0.65} />
      </mesh>
      <group scale={height}>
        <HeroBody avatar={look} mats={mats} rig={rig} scarf={scarf} gear={false} />
      </group>
      {words && !runtimeRef.current.shot && <Label top text={words} position-y={2.55 * height} size={0.42} bg="#fffaf0" fg="#17324b" />}
      {children}
    </group>
  );
}

export const NPCMesh: React.FC<{ npc: NPCDefinition; runtimeRef: React.MutableRefObject<WorldRuntimeState>; contactShadowTex: THREE.CanvasTexture }> = ({ npc, runtimeRef, contactShadowTex }) => {
  const { look, person } = useMemo(() => {
    const { job = 'none', ...own } = cast[npc.id] ?? {};
    const seed = seedOf(npc.id);
    const look: Look = {
      jacketColor: npc.shirtColor,
      scarfColor: npc.scarfColor,
      hairColor: npc.hairColor,
      headScale: 1.24,
      eyeColor: ['#4a2f22', '#3f6f9a', '#4f7a4a', '#6a4526'][seed % 4],
      hat: 'none',
      ...(npc.isPioneer ? { gender: 'chica' as const, hairStyle: 'bun' as const, cut: 'dress' as const } : {}),
      ...own,
    };
    const person: Person = {
      x: npc.position[0],
      z: npc.position[2],
      yaw: npc.yaw,
      job,
      seed,
      pace: npc.patrolSpeed,
      route: npc.patrolWaypoints?.map(([x, , z]) => [x, z] as const),
    };
    return { look, person };
  }, [npc]);
  const crest = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (crest.current) crest.current.rotation.z = clock.elapsedTime * 1.2;
  });
  return (
    <Neighbour id={npc.id} look={look} person={person} runtimeRef={runtimeRef} shadow={contactShadowTex} scarf={!npc.isPioneer} height={npc.isPioneer ? 1.1 : 1.07} floor={npc.scene === 'exterior' ? 0.105 : 0.045}>
      {npc.isPioneer && (
        // A laurel tells the pioneers of science and culture apart from the neighbours.
        <mesh ref={crest} position-y={2.3} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.24, 0.022, 8, 28, Math.PI * 1.7]} />
          <meshStandardMaterial color={npc.accentColor ?? '#fbbf24'} emissive={npc.accentColor ?? '#f59e0b'} emissiveIntensity={0.9} roughness={0.25} metalness={0.5} />
        </mesh>
      )}
    </Neighbour>
  );
};
