import { useEffect, useMemo } from 'react';
import type { AppLanguage } from '../types/world';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { Arte } from './games/Arte';
import { Artistak } from './games/Artistak';
import { Bizia, Egipto, Makinak } from './games/Bidaia';
import { Bira } from './games/Bira';
import { Doinu } from './games/Doinu';
import { English, French } from './games/English';
import { Historia } from './games/Historia';
import { jauziGames } from './games/Jauzi';
import { Ku } from './games/Ku';
import { Natura } from './games/Natura';
import { Zientzia } from './games/Zientzia';
import { Deck, Float, Label, looks, Model, Sky, type GameProps } from './Kit';
import type { ModelId } from './models';
import type { GrandId } from './progress';
import { closeStage, openStage, stageY } from './stage';
import { Round, useView, type View } from './store';

const games: Record<GrandId, (p: GameProps) => React.ReactNode> = { ku: Ku, doinu: Doinu, bira: Bira, zientzia: Zientzia, natura: Natura, historia: Historia, arte: Arte, english: English, french: French, artistak: Artistak, egipto: Egipto, makinak: Makinak, bizia: Bizia, ...jauziGames };

/** What each game is about, on show behind the player while the menu is open. */
const cast: Record<GrandId, (ModelId | string)[]> = {
  ku: ['#7 × 8', '#¾', '#25 %', '#√49'],
  doinu: ['#Do', '#Mi', '#Sol', '#Si'],
  bira: ['lore', 'sagar', 'liburu', 'pilota'],
  zientzia: ['battery', 'block', 'web', 'telescope'],
  natura: ['frog', 'fox', 'owl', 'rabbit'],
  historia: ['wheel', 'pyramid', 'train', 'moon'],
  arte: ['bucket', 'bucket', 'bucket', 'bucket'],
  english: ['barrel', 'boat', 'anchor', 'crate'],
  french: ['crate', 'anchor', 'boat', 'barrel'],
  artistak: ['bucket', 'bucket', 'bucket', 'bucket'],
  egipto: ['mummy', 'sphinx', 'pyramid', 'nileboat'],
  makinak: ['robot', 'gears', 'chip', 'net'],
  bizia: ['butterfly', 'bigflower', 'fungi', 'nest'],
  jauzi_ku: ['#+', '#×', '#%', '#='],
  jauzi_doinu: ['#Do', '#Re', '#Mi', '#Fa'],
  jauzi_bira: ['#ardi', '#etxe', '#izar', '#ur'],
  jauzi_zientzia: ['telescope', 'battery', 'gears', 'moon'],
  jauzi_natura: ['frog', 'sprout', 'owl', 'fungi'],
  jauzi_historia: ['wheel', 'pyramid', 'train', 'moon'],
  jauzi_arte: ['bucket', 'bucket', 'bucket', 'bucket'],
  jauzi_english: ['#big', '#small', '#fast', '#slow'],
  jauzi_french: ['#le', '#la', '#un', '#une'],
};
/** Leaping games share the sky of their world. */
const lookOf = (id: GrandId) => id.replace('jauzi_', '') as keyof typeof looks;
const tints = ['#e8412f', '#ffc91f', '#2f7fe6', '#33b14c'];
function Showcase({ id }: { id: GrandId }) {
  return (
    <>
      {cast[id].map((c, i) => (
        <Float key={i} position={[-3 + i * 2.7, 0, -0.4 + Math.abs(i - 1.5) * 0.7]} y={0.3}>
          {c[0] === '#' ? <Label text={c.slice(1)} bg={tints[i]} size={1.25} position-y={1.3} /> : <Model id={c as ModelId} color={['bira', 'arte', 'artistak', 'jauzi_arte'].includes(id) ? tints[i] : undefined} scale={['english', 'egipto', 'makinak', 'bizia'].includes(id) ? 0.95 : 1.5} />}
        </Float>
      ))}
    </>
  );
}
function Play({ play, rt, lang }: { play: NonNullable<View['play']>; rt: GameProps['rt']; lang: AppLanguage }) {
  const round = useMemo(() => new Round(lang), []);
  const Game = games[play.id];
  return <Game rt={rt} level={play.level} lang={lang} misses={play.misses} round={round} />;
}
/** Replaces the island while a big game is open. Before the first round it shows the empty platform. */
export function GrandScene({ id, rt, lang, shadows }: { id: GrandId; rt: React.MutableRefObject<WorldRuntimeState>; lang: AppLanguage; shadows: boolean }) {
  const { play } = useView();
  // The floor must exist before the controller's next frame.
  useMemo(() => openStage(), []);
  useEffect(() => {
    const r = rt.current,
      before = { d: r.cameraDistance, p: r.cameraPitch };
    openStage();
    return () => {
      closeStage();
      r.cameraDistance = before.d;
      r.cameraPitch = before.p;
      r.teleportQueue = { x: 0, y: 0, z: 8, yaw: Math.PI };
    };
  }, []);
  return (
    <group position-y={stageY}>
      <Sky id={lookOf(id)} shadows={shadows} over={id.startsWith('jauzi_') ? 50 : id === 'ku' ? 20 : 0} />
      {play ? <Play key={play.key} play={play} rt={rt} lang={lang} /> : <><Deck id={lookOf(id)} bare={id === 'ku' || id.startsWith('jauzi_')} /><Showcase id={id} /></>}
    </group>
  );
}
