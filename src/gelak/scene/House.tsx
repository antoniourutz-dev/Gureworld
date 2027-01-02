import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Colette } from '../../french/Colette';
import { Goal, Label } from '../../grand/Kit';
import { closeStage, openStage, stageY } from '../../grand/stage';
import { Round, say, show, useView } from '../../grand/store';
import { Pip } from '../../labs/Models';
import type { AppLanguage } from '../../types/world';
import { Neighbour } from '../../world/NPCMesh';
import { createProceduralTextureSet } from '../../world/ProceduralTextures';
import type { WorldRuntimeState } from '../../world/RuntimeBridge';
import { hosts } from '../hosts';
import { tasksOf } from '../logic';
import { centre, gates, hall, keepIn, roomCount, type GelaId, type RoomNo } from '../plan';
import { useGelak } from '../saved';
import { gela, tellGela, useGela } from '../store';
import { Game } from './Games';
import { solid } from './hands';
import { Room } from './Room';
import { rooms } from './rooms';

type Rt = RefObject<WorldRuntimeState>;
function Play({ id, room, misses, rt, lang }: { id: GelaId; room: RoomNo; misses: string[]; rt: Rt; lang: AppLanguage }) {
  const round = useMemo(() => new Round(lang), []),
    tasks = useMemo(() => tasksOf(id, room, lang, misses), []),
    [i, setI] = useState(0),
    t = tasks[i];
  useEffect(() => {
    show({ prompt: round.t(t.ask), help: t.help ? round.t(t.help) : '', voice: t.voice ?? null, step: i, total: tasks.length, errors: round.errors });
    // Short sentences are said aloud, since they are to be understood by ear too.
    if (t.voice && t.key && (t.kind === 'dials' || (t.kind === 'carry' && t.mode !== 'slots'))) say(round.t(t.ask), t.voice);
  }, [i]);
  return <Game key={i} t={t} c={centre(room)} rt={rt} lang={lang} round={round} done={() => (i + 1 < tasks.length ? setI(i + 1) : round.end())} />;
}
/** A house of rooms in a row. Only the one in use is there, and the next once its door is open. */
export function HouseScene({ id, rt, lang, low }: { id: GelaId; rt: Rt; lang: AppLanguage; low: boolean }) {
  const saved = useGelak().stars[id],
    now = useGela(),
    view = useView(),
    room = now.room,
    won = now.phase === 'won' || now.phase === 'end',
    open = now.phase !== 'door' && room + 1 < roomCount && (won || saved[room] > 0),
    late = useRef(false),
    door = useRef(open);
  door.current = open;
  const spawn = (i: number) => ({ x: centre(i).x, y: stageY, z: centre(i).z + 4.9, yaw: Math.PI });
  // The floor must exist before the controller's next frame.
  useMemo(() => {
    openStage({
      rim: 0,
      spawn: [centre(gela().room).x, centre(gela().room).z + 4.9],
      follow: 1,
      lift: 1.55,
      wall: (x, z) => keepIn(gela().room, door.current, solid.posts, x, z, 0.4, late.current),
    });
  }, []);
  useEffect(() => {
    const r = rt.current!,
      before = { d: r.cameraDistance, p: r.cameraPitch };
    r.hoverboardActive = false;
    r.perch = null;
    return () => {
      closeStage();
      solid.posts = [];
      r.carrying = false;
      r.cameraDistance = before.d;
      r.cameraPitch = before.p;
      const g = gates[id];
      r.cameraYaw = g.yaw;
      r.teleportQueue = { x: g.x + Math.sin(g.yaw) * 3.4, y: 0, z: g.z + Math.cos(g.yaw) * 3.4, yaw: g.yaw };
    };
  }, []);
  // A room chosen on the card, or started again.
  useEffect(() => {
    if (late.current) return;
    const r = rt.current!,
      tall = innerHeight > innerWidth;
    r.cameraDistance = tall ? 7.8 : 7.6;
    r.cameraPitch = tall ? 0.38 : 0.36;
    r.cameraYaw = 0;
    r.teleportQueue = spawn(room);
  }, [now.n, now.phase === 'door']);
  const sun = useRef<T.DirectionalLight>(null),
    shadow = useMemo(() => createProceduralTextureSet(1), []),
    look = rooms[id][room],
    c = centre(room),
    host = hosts[id];
  useEffect(() => () => shadow.dispose(), [shadow]);
  useFrame(() => {
    const p = rt.current!.playerPos,
      m = centre(gela().room);
    if (late.current && p.z < m.z + hall.d - 0.6) late.current = false;
    if (door.current && p.z < m.z - hall.d + 0.25 && Math.abs(p.x - m.x - hall.door) < hall.span) {
      late.current = true;
      solid.posts = [];
      show({ result: null, note: null, act: null, row: [], errors: 0, step: 0 });
      tellGela({ room: (gela().room + 1) as RoomNo, n: gela().n + 1, phase: 'play' });
    }
  });
  useEffect(() => {
    sun.current!.target.position.set(c.x, 0, c.z);
    sun.current!.target.updateMatrixWorld();
  }, [room]);
  const person = useMemo(() => ({ x: c.x + 5.6, z: c.z - 1.9, yaw: -0.95, job: 'think' as const, seed: 5 }), [room]);
  const happy = won || !!view.note?.good;
  return (
    <group position-y={stageY}>
      <fog attach="fog" args={[look.back, 26, 90]} />
      <mesh frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[220, 20, 12]} />
        <meshBasicMaterial color={look.back} side={T.BackSide} fog={false} />
      </mesh>
      <hemisphereLight args={[look.up, look.down, look.air * 1.3]} key={'h' + look.up + look.air} />
      <directionalLight ref={sun} color={look.sun} intensity={look.power} position={[c.x - 5, 13, c.z + 7]} castShadow={!low} shadow-mapSize={[1536, 1536]} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-camera-far={34} />
      <Room key={id + room} id={id} i={room} open={open} here />
      {open && <Room key={id + (room + 1)} id={id} i={room + 1} open={false} here={false} />}
      {host.look ? (
        <Neighbour key={room} id={'gela_' + id} look={host.look} person={person} runtimeRef={rt as never} shadow={shadow.contactShadow} height={host.tall} base={stageY} scarf={false}>
          <Label text={host.name} bg="#17324b" size={0.3} position={[0, 2.5 * host.tall, 0]} />
        </Neighbour>
      ) : (
        <group position={[c.x + 5.6, 0, c.z - 1.9]} rotation-y={-0.95} scale={id === 'english' ? 0.62 : 1.15}>
          {id === 'french' ? <Colette happy={happy} /> : <Pip happy={happy} />}
          <Label text={host.name} bg="#17324b" size={id === 'english' ? 0.5 : 0.28} position-y={id === 'english' ? 3.6 : 2.1} />
        </group>
      )}
      <group position={[c.x, 0, c.z]}>
        {now.phase === 'play' && <Play key={now.n} id={id} room={room} misses={now.misses} rt={rt} lang={lang} />}
        {won && room + 1 < roomCount && <Goal x={hall.door} z={-hall.d + 1.3} r={0.9} color="#7dff9a" strong />}
      </group>
    </group>
  );
}
