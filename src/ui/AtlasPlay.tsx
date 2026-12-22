import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Footprints,
  Lightbulb,
  Map,
  Music2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import {
  alphabet,
  dailyRun,
  ending,
  friends,
  indexOfRun,
  matchesRiddle,
  nests,
  pads,
  riddle,
  worlds,
  type Atlas,
  type Run,
} from '../systems/Atlas';
import type { AppLanguage } from '../types/world';
import { studyDay } from '../valley/learning';
import { names, pitches, translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { letterCount } from '../systems/StarLetters';
import { Portrait, Letter } from './AtlasBook';
import { MobileControls } from './MobileControls';

export function AtlasPlay({
  run,
  atlas,
  lang,
  rt,
  touch,
  book,
  leave,
  travel,
  submit,
  lock,
}: {
  run: Run;
  atlas: Atlas;
  lang: AppLanguage;
  rt: React.MutableRefObject<WorldRuntimeState>;
  touch: boolean;
  book: () => void;
  leave: () => void;
  travel: (r: Run) => void;
  submit: (value: number[] | null) => void;
  lock: (locked: boolean) => void;
}) {
  const i = indexOfRun(run),
    t = translator(lang),
    q = riddle(run, lang),
    f = friends[i],
    daily = run.day !== null,
    secret = run.n % 2 === 1;
  const solved = daily ? atlas.lastDay === run.day : atlas.results.length > run.n;
  const [inside, setInside] = useState(false),
    [error, setError] = useState(0),
    [distance, setDistance] = useState(0),
    [chosen, setChosen] = useState<number[]>([]);
  const assisted = daily ? atlas.hintDay === run.day : atlas.assisted;
  const [expired, setExpired] = useState(false);
  const [pulse, setPulse] = useState(-1);
  const heard = useRef<number[]>([]);
  const contact = useRef(-1);
  const recent = useRef(false);
  const [x, z] = nests[i];
  function play(pick: number) {
    if (q.music || q.tones) AudioManager.playPianoNote(pitches[q.tones?.[pick] ?? pick], 0.48);
    else AudioManager.playUiClick();
  }
  function check(answer: number[]) {
    if (solved || expired || recent.current) return;
    if (daily && run.day !== studyDay()) {
      setExpired(true);
      return;
    }
    if (matchesRiddle(run, answer)) {
      recent.current = true;
      rt.current.kimuCelebrateTimer = 2.6;
      if (secret) {
        rt.current.teleportQueue = { x: 0, y: 0, z: 8, yaw: 0 };
        rt.current.emoteTimer = 2.7;
      }
      AudioManager.playSuccess();
    } else {
      setError((v) => v + 1);
      setChosen([]);
      AudioManager.playError();
    }
    submit(answer);
  }
  function listen() {
    if (pulse !== -1) return;
    setPulse(-2);
    const sequence = q.tones ? [0, 1, 2] : [...q.answer].reverse();
    heard.current = sequence.flatMap((key, n) => [
      window.setTimeout(() => {
        play(key);
        setPulse(key);
      }, n * 510),
      window.setTimeout(() => setPulse(n === sequence.length - 1 ? -1 : -2), n * 510 + 410),
    ]);
  }
  useEffect(
    () => () => {
      heard.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );
  useEffect(() => {
    lock(solved || inside);
    return () => lock(false);
  }, [lock, solved, inside]);
  useEffect(() => {
    if (solved || inside) return;
    const id = window.setInterval(() => {
      const r = rt.current;
      if (r.controlsLocked || r.teleportQueue || r.scene !== worlds[i]) return;
      if (daily && studyDay() !== run.day) {
        setExpired(true);
        return;
      }
      const pos = r.playerPos;
      if (secret) {
        const d = Math.hypot(pos.x - x, pos.z - z);
        setDistance(Math.ceil(d));
        if (d < 1.6) {
          AudioManager.playDiscovery();
          setInside(true);
        }
      } else {
        const k = pads.findIndex(([a, b]) => Math.hypot(pos.x - a, pos.z - b) < 1.17);
        if (k !== -1 && contact.current !== k) check([k]);
        contact.current = k;
      }
    }, 70);
    return () => clearInterval(id);
  }, [run, solved, inside, expired, rt]);
  const full = run.n === 11 && !daily;
  useEffect(() => {
    if (!full || !solved) return;
    const timers = [0, 2, 3, 4, 3, 4, 7].map((note, j) =>
      window.setTimeout(
        () => {
          AudioManager.playPianoNote(
            pitches[note % 5] * (note >= 5 ? 2 : 1),
            j === 6 ? 1.5 : 0.7,
            0.2,
            'crystal',
          );
        },
        160 + j * 210,
      ),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [full, solved]);
  const next = () => travel({ n: run.n + 1, day: null });
  const back = t('Explorar', 'Esploratu', 'Explore');
  return (
    <>
      {touch && !inside && !solved && (
        <MobileControls language={lang} runtimeRef={rt} hasInteractable={false} onInteract={() => {}} />
      )}
      <div className="a-nav">
        <button onClick={book}>
          <Compass /> Atlas
        </button>
        <button onClick={leave}>
          <Map />
          {back}
        </button>
      </div>
      <div className={'a-task ' + (inside || solved ? 'panel' : 'top') + (solved ? ' result' : '')}>
        {expired ? (
          <button className="a-start" onClick={() => travel(dailyRun())}>
            {t('Nueva huella de hoy', 'Gaurko aztarna berria', 'New daily trail')}
            <ArrowRight />
          </button>
        ) : solved ? (
          <>
            <div className="a-rank">
              <Check />
              {full
                ? t('Los seis guardianes', 'Sei zaindariak', 'The six guardians')
                : daily
                  ? t('Huella encontrada', 'Aztarna aurkituta', 'Trail found')
                  : atlas.results[run.n]
                    ? t('Sin ayuda', 'Laguntzarik gabe', 'Unaided')
                    : t('Con apoyo', 'Laguntzarekin', 'With help')}
              {!full && <> · +{daily ? 20 : secret ? 40 : 15} XP</>}
            </div>
            {secret && <h2>{full ? 'EGUZKI' : f.name + ' · ' + alphabet[i]}</h2>}
            <p role="status">
              {q.why} {secret && ending(i, lang)}
            </p>
            {daily && atlas.discoveries > 0 && atlas.discoveries <= letterCount && (
              <Letter lang={lang} page={atlas.discoveries - 1} />
            )}
            {daily && (
              <p>
                {t('Mañana te espera ', 'Bihar zain izango duzu ', 'Tomorrow, meet ') +
                  friends[indexOfRun(dailyRun(run.day! + 1))].name +
                  '.'}
              </p>
            )}
            <button className="a-start" onClick={full || daily ? book : next}>
              {full || daily
                ? t('Ver mi colección', 'Ikusi bilduma', 'My collection')
                : secret
                  ? t('Viajar a ', 'Joan · ', 'Travel to ') + names(lang)[worlds[i + 1]]
                  : t('Buscar el secreto', 'Bilatu sekretua', 'Find the secret')}
              <ArrowRight />
            </button>
          </>
        ) : secret && !inside ? (
          <div className="a-chase">
            <Portrait i={i} />
            <div>
              <h2>
                {t('Busca la estrella', 'Bilatu izarra', 'Find the star')} · {distance} m
              </h2>
              <p>
                {t(
                  'Sigue el rastro dorado o pide ayuda.',
                  'Jarraitu urrezko arrastoari edo eskatu laguntza.',
                  'Follow the golden trail or ask for help.',
                )}
              </p>
              <button
                className="a-help"
                onClick={() => {
                  rt.current.teleportQueue = { x, y: 0, z: z + 1, yaw: Math.PI };
                }}
              >
                <Footprints />
                {t('Guíame', 'Gidatu', 'Guide me')}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="a-caption">
              <Portrait i={i} />
              <p>{q.line}</p>
            </div>
            <h2>{q.prompt}</h2>
            {secret ? (
              <div className="a-seq">
                {q.music && (
                  <button
                    disabled={pulse !== -1}
                    aria-label={t('Escuchar', 'Entzun', 'Listen')}
                    onClick={listen}
                  >
                    <Music2 />
                  </button>
                )}
                <span>{q.answer.map((_, j) => q.tiles[chosen[j]] ?? '…').join(' → ')}</span>
                <button
                  aria-label={t('Deshacer', 'Desegin', 'Undo')}
                  disabled={!chosen.length}
                  onClick={() => setChosen(chosen.slice(0, -1))}
                >
                  <Undo2 />
                </button>
              </div>
            ) : (
              <small>
                {t(
                  'Pisa una piedra o toca una respuesta.',
                  'Zapaldu harri bat edo sakatu erantzuna.',
                  'Step on a stone or tap an answer.',
                )}
              </small>
            )}
            <div className={'a-options ' + (q.music ? 'music' : '')}>
              {q.tiles.map((label, j) => (
                <button
                  key={j}
                  className={j === pulse ? 'pulse' : ''}
                  disabled={
                    pulse !== -1 || (secret && (chosen.includes(j) || chosen.length === q.answer.length))
                  }
                  onClick={() => {
                    if (!secret) {
                      check([j]);
                      return;
                    }
                    play(j);
                    setChosen([...chosen, j]);
                  }}
                >
                  {!secret && <b>{'ABC'[j]}</b>}
                  {label}
                </button>
              ))}
            </div>
            {assisted && (
              <aside aria-live="polite">
                {error > 0 && <RotateCcw size={15} />}{' '}
                {error >= 2 ? q.answer.map((k) => q.tiles[k]).join(' → ') : q.hint}
              </aside>
            )}
            <div className="a-actions">
              {q.tones && (
                <button className="a-help" onClick={listen} disabled={pulse !== -1}>
                  <Music2 />
                  {t('Escuchar', 'Entzun', 'Listen')}
                </button>
              )}
              {!assisted && (
                <button className="a-help" onClick={() => submit(null)}>
                  <Lightbulb />
                  {t('Pista', 'Pista', 'Hint')}
                </button>
              )}
              {secret && (
                <button
                  className="a-start"
                  disabled={chosen.length !== q.answer.length || pulse !== -1}
                  onClick={() => check(chosen)}
                >
                  {t('Descubrir', 'Aurkitu', 'Reveal')}
                  <Check />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
