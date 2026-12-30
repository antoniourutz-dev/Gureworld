import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, Check, Droplets, Hand, Lightbulb, Minus, Plus, Timer, X } from 'lucide-react';
import { AskBox } from '../aventura/AskBox';
import { askFor } from '../aventura/lamps';
import { levelOf, practise, today } from '../aventura/progress';
import { subjectOf } from '../aventura/lamps';
import { hand } from '../grand/store';
import { tx, type Text } from '../grand/logic/util';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useTopic } from '../kimu/store';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { live, tell, useLive } from './live';
import { appleTask, inPark, leverTask, period, pumpTask, push, ropes, spots, torque, toyNames, toys, type ToyId } from './plan';
import './park.css';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
const views: Record<ToyId, { at: [number, number, number]; d: number; yaw: number; pitch: number }> = {
  kulunka: { at: [-3.4, 1.7, -2.4], d: 10, yaw: 0.3, pitch: 0.1 },
  palanka: { at: [3.5, 1.0, -3.2], d: 8, yaw: -0.42, pitch: 0.17 },
  ponpa: { at: [3.7, 0.9, 3.1], d: 4.6, yaw: 0.35, pitch: 0.2 },
  sagar: { at: [-4.3, 1.35, 3.6], d: 7, yaw: 0.62, pitch: 0.2 },
};
/** One machine of the playground: use it, find out how it works, and answer with your hands. */
export function ParkPlay({ i, p, lang, rt, commit, close }: { i: number; p: P; lang: AppLanguage; rt: RefObject<WorldRuntimeState>; commit: Commit; close: () => void }) {
  const id = toys[i],
    t = translator(lang),
    v = useLive(),
    level = levelOf(p.aventura, subjectOf(id));
  const [round, setRound] = useState(0);
  const [won, setWon] = useState<{ xp: number; coins: number; fresh: boolean } | null>(null);
  const [slips, setSlips] = useState(0);
  const [note, setNote] = useState<{ good: boolean; lines: string[] } | null>(null);
  const [n, setN] = useState(1);
  const busy = useRef(0);
  const ask = useMemo(() => askFor(id, level, Math.random), [id, round]);
  useEffect(() => {
    const r = rt.current!,
      w = views[id],
      [x, z] = inPark(w.at[0], w.at[2]);
    AudioManager.playDiscovery();
    r.hoverboardActive = false;
    r.shot = { x, y: w.at[1], z, d: w.d, yaw: w.yaw, pitch: w.pitch };
    tell({ open: id });
    hand.pause = close;
    return () => {
      clearTimeout(busy.current);
      hand.pause = null;
      r.shot = null;
      r.perch = null;
      const [a, b] = inPark(...spots[id].you);
      r.teleportQueue = { x: a, y: 0.1, z: b, yaw: Math.PI };
      tell({ open: null, lever: null, pump: null, apples: null, litres: 0, strokes: 0, stroke: 0, shared: 0, fallen: false, held: true });
    };
  }, [id]);
  // A new task each round
  useEffect(() => {
    const r = Math.random;
    setSlips(0);
    setWon(null);
    setNote(null);
    setN(1);
    if (id === 'palanka') {
      const lever = leverTask(level, r);
      tell({ lever, held: true, at: lever.set?.at === 1 ? 2 : 1 });
    }
    if (id === 'ponpa') {
      const pump = pumpTask(level, r);
      tell({ pump, litres: pump.start, strokes: 0, stroke: 0 });
    }
    if (id === 'sagar') tell({ apples: appleTask(level, r), fallen: false, shared: 0, shake: 0 });
  }, [id, round]);
  const num = (x: number) => {
    const s = String(Math.round(x * 100) / 100);
    return lang === 'en' ? s : s.replace('.', ',');
  };
  const solve = (bad: number) => {
    const out = commit((q) => practise(q, id, Math.min(2, bad), today()));
    setWon({ xp: out.xp, coins: out.coins, fresh: out.kind === 'new' });
    rt.current!.kimuCelebrateTimer = 2.2;
  };
  const right = (lines: string[]) => {
    AudioManager.playSuccess();
    setNote({ good: true, lines });
    solve(slips);
  };
  const wrong = (lines: string[]) => {
    AudioManager.playError();
    setNote({ good: false, lines });
    setSlips(slips + 1);
    kimu.nudge('stuck');
  };
  const lever = v.lever,
    pump = v.pump,
    apples = v.apples;
  const task: Text | null =
    id === 'palanka' && lever
      ? lever.set
        ? tx(`Pesas ${lever.me} kg y estás en la marca ${lever.mine}. Al otro lado ya hay ${lever.set.kg} kg en la ${lever.set.at}. ¿Dónde pones el saco de ${lever.kg} kg?`, `${lever.me} kg dituzu eta ${lever.mine}. markan zaude. Beste aldean ${lever.set.kg} kg daude ${lever.set.at}. markan. Non jarriko duzu ${lever.kg} kg-ko zakua?`, `You weigh ${lever.me} kg and sit on mark ${lever.mine}. On the other side there are ${lever.set.kg} kg on mark ${lever.set.at}. Where does the ${lever.kg} kg sack go?`)
        : tx(`Pesas ${lever.me} kg y estás en la marca ${lever.mine}. Coloca el saco de ${lever.kg} kg para quedar en equilibrio.`, `${lever.me} kg dituzu eta ${lever.mine}. markan zaude. Jarri ${lever.kg} kg-ko zakua orekan gelditzeko.`, `You weigh ${lever.me} kg and sit on mark ${lever.mine}. Place the ${lever.kg} kg sack so that it balances.`)
      : id === 'ponpa' && pump
        ? tx(`Cada bombeo da ${num(pump.each)} L.${pump.start ? ` En el cubo ya hay ${pump.start} L.` : ''} Llénalo hasta ${num(pump.goal)} L justos.`, `Ponpaldi bakoitzak ${num(pump.each)} L ematen ditu.${pump.start ? ` Ontzian ${pump.start} L daude jada.` : ''} Bete ${num(pump.goal)} L-raino, zehatz.`, `Each stroke gives ${num(pump.each)} L.${pump.start ? ` There are already ${pump.start} L in the bucket.` : ''} Fill it to exactly ${num(pump.goal)} L.`)
        : id === 'sagar' && apples
          ? v.fallen
            ? tx(`Han caído ${apples.apples} manzanas y hay ${apples.baskets} cestos. ¿Cuántas pones en cada uno, a partes iguales?${apples.left ? ' Quizá sobre alguna.' : ''}`, `${apples.apples} sagar erori dira eta ${apples.baskets} otarre daude. Zenbat jarriko dituzu bakoitzean, berdin?${apples.left ? ' Agian batzuk soberan geratuko dira.' : ''}`, `${apples.apples} apples have fallen and there are ${apples.baskets} baskets. How many go in each, in equal parts?${apples.left ? ' Some may be left over.' : ''}`)
            : tx('Sacude el árbol para que caigan las manzanas maduras.', 'Astindu zuhaitza sagar helduak erortzeko.', 'Shake the tree so that the ripe apples fall.')
          : null;
  const hint = id === 'palanka' ? tx('Multiplica peso por marca en tu lado. En el otro tiene que salir lo mismo.', 'Biderkatu pisua markarekin zure aldean. Bestean berdina atera behar da.', 'Multiply weight by mark on your side. The other side must give the same.') : id === 'ponpa' ? tx('¿Cuántas veces cabe un bombeo en lo que falta?', 'Zenbat aldiz sartzen da ponpaldi bat falta denean?', 'How many times does one stroke fit into what is missing?') : tx('Pon una en cada cesto y da otra vuelta. ¿Cuántas vueltas salen?', 'Jarri bana otarre bakoitzean eta eman beste buelta bat. Zenbat buelta ateratzen dira?', 'Put one in each basket and go round again. How many rounds are there?');
  useTopic(id === 'kulunka' || won ? null : { lamp: id, level, text: task ?? undefined, hint, calm: false }, [id, round, won, v.fallen]);

  function letGo() {
    if (!lever || !v.held) return;
    const load = torque(lever, v.at),
      mine = lever.me * lever.mine;
    tell({ held: false });
    AudioManager.playPianoNote(196, 0.4, 0.3, 'txalaparta');
    busy.current = window.setTimeout(() => {
      const other = (lever.set ? `${lever.set.kg} × ${lever.set.at} + ` : '') + `${lever.kg} × ${v.at} = ${lever.kg * v.at + (lever.set ? lever.set.kg * lever.set.at : 0)}`;
      if (load === 0) return right([`${lever.me} × ${lever.mine} = ${mine}`, other]);
      wrong([`${lever.me} × ${lever.mine} = ${mine}`, other, load > 0 ? t('Tu lado pesa más. Aleja el saco.', 'Zure aldeak gehiago pisatzen du. Urrundu zakua.', 'Your side is heavier. Move the sack away.') : t('Su lado pesa más. Acerca el saco.', 'Beste aldeak gehiago pisatzen du. Hurbildu zakua.', 'The other side is heavier. Bring the sack closer.')]);
      busy.current = window.setTimeout(() => tell({ held: true }), 1500);
    }, 1100);
  }
  function stroke() {
    if (!pump || v.stroke > 0.25 || won) return;
    setNote(null);
    AudioManager.playPianoNote(147, 0.25, 0.18, 'txalaparta');
    tell({ stroke: 1, strokes: v.strokes + 1, litres: v.litres + pump.each });
  }
  function check() {
    if (!pump) return;
    const sum = `${pump.start ? pump.start + ' + ' : ''}${v.strokes} × ${num(pump.each)} = ${num(v.litres)} L`;
    if (v.strokes === pump.strokes) return right([sum]);
    wrong([sum, v.strokes < pump.strokes ? t(`Faltan ${num(pump.goal - v.litres)} L. Sigue.`, `${num(pump.goal - v.litres)} L falta dira. Jarraitu.`, `${num(pump.goal - v.litres)} L to go. Keep on.`) : t('Te has pasado. Vacío el cubo y lo intentas otra vez.', 'Pasa zara. Ontzia hustu eta berriro saiatu.', 'Too much. I empty the bucket and you try again.')]);
    if (v.strokes > pump.strokes) busy.current = window.setTimeout(() => tell({ litres: pump.start, strokes: 0 }), 1100);
  }
  function shakeIt() {
    if (v.shake > 0) return;
    tell({ shake: 1.5 });
    [0, 180, 360, 560].forEach((d, k) => setTimeout(() => AudioManager.playFootstep(k % 2 === 0, 'grass'), d));
    busy.current = window.setTimeout(() => tell({ fallen: true }), 850);
  }
  function share() {
    if (!apples) return;
    if (n !== apples.each) {
      const need = n * apples.baskets;
      return wrong([`${apples.baskets} × ${n} = ${need}`, need > apples.apples ? t(`No hay tantas: solo ${apples.apples}.`, `Ez daude hainbeste: ${apples.apples} bakarrik.`, `There are not that many: only ${apples.apples}.`) : t(`Quedarían ${apples.apples - need}. ¿Llega para otra vuelta?`, `${apples.apples - need} geratuko lirateke. Iristen da beste buelta baterako?`, `${apples.apples - need} would be left. Is that enough for another round?`)]);
    }
    tell({ shared: 0.0001 });
    right([`${apples.apples} ÷ ${apples.baskets} = ${apples.each}${apples.left ? t(` y sobran ${apples.left}`, ` eta ${apples.left} soberan`, ` with ${apples.left} left`) : ''}`, `${apples.baskets} × ${apples.each}${apples.left ? ` + ${apples.left}` : ''} = ${apples.apples}`]);
  }
  // Space does the main thing of each machine.
  const act = useRef<() => void>(() => {});
  act.current = () => {
    if (id === 'kulunka') pushNow();
    if (won) return;
    if (id === 'palanka') letGo();
    if (id === 'ponpa') stroke();
    if (id === 'sagar') v.fallen ? share() : shakeIt();
  };
  const pushNow = () => {
    const l = ropes[v.seat].l;
    if (push(v.swings[v.seat], l)) AudioManager.playPianoNote(262 * (2.4 / l), 0.3, 0.2, 'crystal');
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) (e.preventDefault(), act.current());
      if (id === 'palanka' && live.held && live.lever) {
        const way = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0;
        if (way) slide(way);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [id]);
  const slide = (way: number) => {
    let at = live.at + way;
    if (live.lever?.set?.at === at) at += way;
    if (at < 1 || at > 4 || !live.held) return;
    AudioManager.playUiClick();
    setNote(null);
    tell({ at });
  };
  // The stopwatch of the swing
  const clock = useRef<HTMLOutputElement>(null),
    arc = useRef<HTMLElement>(null);
  useEffect(() => {
    if (id !== 'kulunka') return;
    let f = 0;
    const run = () => {
      const s = live.swings[live.seat],
        whole = period(ropes[live.seat].l);
      if (clock.current) clock.current.textContent = s.took ? `${num(Math.round(s.took * 10) / 10)} s` : '…';
      if (arc.current) arc.current.style.width = `${Math.min(100, (s.since / whole) * 100)}%`;
      f = requestAnimationFrame(run);
    };
    run();
    return () => cancelAnimationFrame(f);
  }, [id, lang]);

  return (
    <div className="saber park" data-testid="park-play">
      <section className={'saber-panel q-panel' + (won ? ' done' : '')}>
        <button className="saber-close" aria-label={t('Bajar', 'Jaitsi', 'Get off')} onClick={close} data-testid="park-close">
          <X size={22} />
        </button>
        <h2>{toyNames[id][lang]}</h2>
        {id === 'kulunka' ? (
          <>
            <div className="park-ropes" role="group" aria-label={t('Elige columpio', 'Aukeratu kulunka', 'Choose a swing')}>
              {ropes.map((q, k) => (
                <button key={k} aria-pressed={v.seat === k} onClick={() => (AudioManager.playUiClick(), tell({ seat: k }))} data-testid={'park-seat-' + k}>
                  <i style={{ height: 8 + q.l * 9 }} />
                  {num(q.l)} m
                </button>
              ))}
            </div>
            <div className="park-time">
              <Timer size={22} />
              <span>
                {t('Ida y vuelta', 'Joan-etorria', 'There and back')}
                <i><i ref={arc} /></i>
              </span>
              <output ref={clock} />
            </div>
            <button className="park-push" onClick={pushNow} data-testid="park-act">
              {t('Coger impulso', 'Bultzada hartu', 'Swing higher')}
            </button>
            <AskBox key={round} ask={ask} lang={lang} lamp={id} level={level} done={solve} next={() => setRound(round + 1)} />
          </>
        ) : (
          <>
            {task && <p className="q-ask" data-testid="park-task">{task[lang].replace(/(\d) (L|kg)\b/g, '$1\u00a0$2')}</p>}
            {!won && id === 'palanka' && lever && (
              <>
                <div className="park-slide">
                  <button aria-label={t('Acercar', 'Hurbildu', 'Closer')} disabled={!v.held || v.at === 1} onClick={() => slide(-1)}><ArrowLeft size={26} /></button>
                  <output>{t('Marca', 'Marka', 'Mark')} <b data-testid="park-at">{v.at}</b></output>
                  <button aria-label={t('Alejar', 'Urrundu', 'Further')} disabled={!v.held || v.at === 4} onClick={() => slide(1)} data-testid="park-more"><ArrowRight size={26} /></button>
                </div>
                <button className="saber-go" disabled={!v.held} onClick={letGo} data-testid="park-act">{t('Soltar el balancín', 'Zabua askatu', 'Let go')}</button>
              </>
            )}
            {!won && id === 'ponpa' && pump && (
              <>
                <button className="park-push" onClick={stroke} data-testid="park-act"><Droplets size={24} /> {t('Bombear', 'Ponpatu', 'Pump')} <b>{v.strokes}</b></button>
                <button className="saber-go" disabled={!v.strokes} onClick={check} data-testid="park-check"><Check size={22} strokeWidth={3} /> {t('¡Ya está!', 'Listo!', 'That is it!')}</button>
              </>
            )}
            {!won && id === 'sagar' && apples && (v.fallen ? (
              <>
                <div className="park-slide">
                  <button aria-label={t('Una menos', 'Bat gutxiago', 'One less')} disabled={n < 2} onClick={() => (AudioManager.playUiClick(), setNote(null), setN(n - 1))}><Minus size={26} /></button>
                  <output><b data-testid="park-n">{n}</b> {t('en cada cesto', 'otarre bakoitzean', 'in each basket')}</output>
                  <button aria-label={t('Una más', 'Bat gehiago', 'One more')} disabled={n > 11} onClick={() => (AudioManager.playUiClick(), setNote(null), setN(n + 1))} data-testid="park-more"><Plus size={26} /></button>
                </div>
                <button className="saber-go" onClick={share} data-testid="park-act">{t('Repartir', 'Banatu', 'Share out')}</button>
              </>
            ) : (
              <button className="park-push" disabled={v.shake > 0} onClick={shakeIt} data-testid="park-act"><Hand size={24} /> {t('Sacudir', 'Astindu', 'Shake')}</button>
            ))}
            <div aria-live="polite" className="av-help">
              {note && (
                <div className={'saber-note' + (note.good ? ' good' : '')}>
                  {note.good ? <Check size={24} /> : <Lightbulb size={24} />}
                  <ol className="av-steps">{note.lines.map((l) => <li key={l}>{l}</li>)}</ol>
                </div>
              )}
            </div>
            {!won && <KimuButton lang={lang} inline />}
            {won && <button className="saber-go" onClick={() => setRound(round + 1)} data-testid="park-next">{t('Otro reto', 'Beste erronka bat', 'Another one')} <ArrowRight size={22} /></button>}
          </>
        )}
        {won && <p className="q-pay park-pay">+{won.xp} XP · +{won.coins} 🪙{won.fresh ? ` · ${t('¡Luz nueva!', 'Argi berria!', 'New light!')}` : ''}</p>}
      </section>
    </div>
  );
}
