import { useEffect } from 'react';
import { hand } from '../grand/store';
import { Panel, type Out } from '../saber/Panel';
import { isleLook } from '../sky/look';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { witnesses } from './logic/historia';
import { InstrumentPanel, StagePanel } from './Music';
import { instrumentIds } from './music/pieces';
import { exhibitAt, shedAt, stageAt } from './content';
import { PlotPanel, ShedPanel } from './Garden';
import { Workshop } from './Workshop';
import './quarter.css';
import { standsOf, type QuarterId } from './plan';
import { facing, fromStand, quarter, setQuarterDial, tellQuarter, useQuarter } from './store';

type P = SavedGameState['pedagogical'];
/** Whoever works at a stand is put beside it, and the camera in front. */
export function sitAt(rt: React.RefObject<WorldRuntimeState>, id: QuarterId, i: number) {
  const s = standsOf[id][i],
    r = rt.current!,
    bed = !s.r,
    big = s.r > 3.4,
    r0 = s.r || 2.4,
    a = facing(id, i);
  const spot = fromStand(id, i, -(r0 + 1.5) * 0.74, (r0 + 1.3) * 0.72);
  r.hoverboardActive = false;
  r.teleportQueue = { x: spot.x, y: 0, z: spot.z, yaw: Math.atan2(s.x - spot.x, s.z - spot.z) };
  const map = id === 'french' && big;
  r.shot = map ? { x: s.x, y: 1.6, z: s.z, d: 14.5, yaw: a, pitch: 0.52 } : { x: s.x, y: id === 'doinu' && big ? 3 : big ? 4.3 : bed ? 1.1 : 2.6, z: s.z, d: id === 'doinu' && big ? 13.4 : big ? 17 : 9.2, yaw: a, pitch: big ? 0.17 : bed ? 0.42 : 0.2 };
}
export function leaveStand(rt: React.RefObject<WorldRuntimeState>, id: QuarterId, i: number) {
  const s = standsOf[id][i],
    spot = fromStand(id, i, 0, (s.r || 2.4) + 2),
    r = rt.current!;
  r.shot = null;
  r.teleportQueue = { x: spot.x, y: 0, z: spot.z, yaw: facing(id, i) + Math.PI };
  r.cameraYaw = facing(id, i);
}
export function QuarterPlay({ id, stand, p, lang, rt, close, solve, commit }: {
  id: QuarterId;
  stand: number;
  p: P;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  close: () => void;
  solve: (key: string, goal: 0 | 1 | 2) => Out;
  commit: <T extends { next: P }>(f: (p: P) => T) => T;
}) {
  const at = exhibitAt(id, stand);
  useEffect(() => {
    AudioManager.playDiscovery();
    sitAt(rt, id, stand);
    tellQuarter({ open: stand });
    hand.pause = close;
    return () => {
      hand.pause = null;
      tellQuarter({ open: null });
      leaveStand(rt, id, stand);
    };
  }, [id, stand]);
  // A panel can open before the square behind it has been drawn.
  const v = useQuarter().dials[stand] ?? at?.e.dials.map((d) => d.start);
  let panel: React.ReactNode = null;
  if (at)
    panel = <Panel subject={id} key={at.key} e={at.e} had={p.sky.exhibits[at.key] ?? 0} v={v} hue={isleLook[id].hue} lang={lang} set={(i, x) => setQuarterDial(stand, i, x)} start={() => tellQuarter({ runs: quarter().runs.map((r, i) => (i === stand ? r + 1 : r)) })} solve={(g) => solve(at.key, g)} close={close} wide={innerWidth > innerHeight} tale={id === 'historia' && witnesses[stand] ? { who: witnesses[stand].who, text: witnesses[stand].tale } : undefined} />;
  else if (id === 'ku') panel = <Workshop stand={stand} p={p} lang={lang} commit={commit} close={close} />;
  else if (id === 'natura') panel = stand === shedAt ? <ShedPanel p={p} lang={lang} commit={commit} close={close} /> : <PlotPanel i={stand} p={p} lang={lang} commit={commit} close={close} />;
  else if (id === 'doinu') panel = stand === stageAt ? <StagePanel p={p} lang={lang} commit={commit} close={close} /> : <InstrumentPanel by={instrumentIds[stand]} p={p} lang={lang} commit={commit} close={close} />;
  return (
    <div className="saber" data-testid="quarter">
      {panel}
    </div>
  );
}
