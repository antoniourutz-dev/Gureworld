import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Flower2,
  Home,
  Lightbulb,
  Moon,
  Mountain,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Star,
  TreePine,
  Undo2,
  Wheat,
} from 'lucide-react';
import type { WorldId, AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import {
  beam,
  directions,
  gardens,
  initialBoard,
  loads,
  neighbour,
  rhythms,
  routes,
  solvedFinale,
  voyages,
  weight,
} from './finales';
import { Mosaic } from './GlassEditor';
import { mismatch, size } from './mosaic';
import { translator } from './puzzles';
import type { Path } from './stories';

interface Props {
  lang: AppLanguage;
  id: WorldId;
  path: Path;
  previous?: number[];
  onWin: (board: number[]) => void;
}

export function Finale({ lang, id, path, previous, onWin }: Props) {
  const t = translator(lang);
  const [board, setBoard] = useState(() => previous ?? initialBoard(id));
  const [hint, setHint] = useState(false);
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (error || hint) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [error, hint, attempts]);
  const [beat, setBeat] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number[]>([]);
  const [slow, setSlow] = useState(false);
  const timers = useRef<number[]>([]);
  const busy = beat !== null;
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function play(pattern: number[]) {
    const ms = slow ? 720 : 430;
    setPlaying(pattern);
    setBeat(-1);
    timers.current = Array.from({ length: 9 }, (_, i) =>
      window.setTimeout(() => {
        setBeat(i === 8 ? null : i);
        if (pattern.includes(i))
          AudioManager.playPianoNote(i % 4 === 0 ? 392 : 523.25, 0.28, 0.36, 'crystal');
      }, i * ms),
    );
  }
  function change(next: number[]) {
    setBoard(next);
    setError(false);
    AudioManager.playUiClick();
  }
  const toggle = (n: number) => change(board.includes(n) ? board.filter((x) => x !== n) : [...board, n]);
  const check = () => {
    if (solvedFinale(id, path, board)) onWin(board);
    else {
      AudioManager.playError();
      setError(true);
      setAttempts((n) => n + 1);
    }
  };
  const last = board[board.length - 1];
  const walk = id === 'natura' || id === 'bira';
  let task: string, tip: string, solution: string, content: React.ReactNode;
  let correction = t('Prueba otra vez.', 'Saiatu berriro.', 'Try again.');
  switch (id) {
    case 'arte': {
      task = path
        ? t(
            'Crea un reflejo de arriba abajo. Usa 8 piezas o más y al menos dos colores.',
            'Sortu isla goitik behera. Erabili gutxienez 8 pieza eta bi kolore.',
            'Reflect top to bottom. Use at least 8 tiles and two colours.',
          )
        : t(
            'Crea dos alas en espejo. Usa 8 piezas o más y al menos dos colores.',
            'Sortu bi hego simetriko. Erabili gutxienez 8 pieza eta bi kolore.',
            'Make mirror wings. Use at least 8 tiles and two colours.',
          );
      tip = t(
        'Cada pieza debe tener una pareja del mismo color a igual distancia del eje.',
        'Pieza bakoitzak kolore bereko bikotea behar du ardatzetik distantzia berera.',
        'Each tile needs a matching colour at the same distance across the axis.',
      );
      const errorAt = mismatch(board, path);
      correction =
        errorAt < 0
          ? t(
              'Comprueba la cantidad de piezas y colores.',
              'Begiratu pieza eta kolore kopurua.',
              'Check the number of tiles and colours.',
            )
          : t(
              'Revisa la pareja de la casilla',
              'Begiratu gelaxka honen bikotea',
              'Check the partner of cell',
            ) +
            ' (' +
            (Math.floor(errorAt / size) + 1) +
            ', ' +
            ((errorAt % size) + 1) +
            ').';
      solution = path ? '1 ↔ 6 · 2 ↔ 5 · 3 ↔ 4 ↕' : '1 ↔ 6 · 2 ↔ 5 · 3 ↔ 4 ↔';
      content = <Mosaic lang={lang} axis={path} cells={board} change={change} />;
      break;
    }
    case 'historia': {
      const years = 1969 - voyages[path];
      task = t(
        `La llegada a la Luna fue en 1969. Retrocede ${years} años para ver ${path ? 'el vuelo de los Wright' : 'el regreso de Elcano'}.`,
        `Ilargira 1969an iritsi ziren. Egin ${years} urte atzera ${path ? 'Wright anaien hegaldia' : 'Elkanoren itzulera'} ikusteko.`,
        `The Moon landing was in 1969. Go back ${years} years to see ${path ? 'the Wright brothers fly' : 'Elcano return'}.`,
      );
      tip = path ? '1969 − 60 = 1909 → 1909 − 6' : '1969 − 400 = 1569 → 1569 − 47';
      solution = `1969 − ${years} = ${voyages[path]}`;
      const adjust = (i: number, d: number) => change(board.map((v, j) => (i === j ? (v + d + 10) % 10 : v)));
      content = (
        <div className="f-date">
          {board.map((digit, i) => (
            <div key={i}>
              <button
                aria-label={t('Subir cifra', 'Igo zifra', 'Increase digit') + ' ' + (i + 1)}
                onClick={() => adjust(i, 1)}
              >
                <ChevronUp />
              </button>
              <output>{digit}</output>
              <button
                aria-label={t('Bajar cifra', 'Jaitsi zifra', 'Decrease digit') + ' ' + (i + 1)}
                onClick={() => adjust(i, -1)}
              >
                <ChevronDown />
              </button>
            </div>
          ))}
        </div>
      );
      break;
    }
    case 'zientzia': {
      const { points, hit } = beam(path, board);
      const Target = path ? Star : Moon;
      const y = path ? 100 : 20;
      task = t(
        'Gira los espejos para que el rayo llegue al farol.',
        'Biratu ispiluak izpia farolera iristeko.',
        'Turn the mirrors to send the beam to the lantern.',
      );
      tip = t(
        'Cada espejo desvía la luz un cuarto de vuelta. Haz que el primer rayo llegue al segundo espejo.',
        'Ispilu bakoitzak bira laurdena aldatzen du argiaren norabidea. Bidali lehen izpia bigarren ispilura.',
        'Each mirror turns the light a quarter turn. Aim the first beam at the second mirror.',
      );
      correction =
        board[0] === path
          ? t(
              'El rayo sale por la izquierda. Gira el segundo espejo.',
              'Izpia ezkerretik atera da. Biratu bigarren ispilua.',
              'The beam exits on the left. Turn the second mirror.',
            )
          : t(
              'El rayo aún no toca el segundo espejo.',
              'Izpiak ez du oraindik bigarren ispilua ukitu.',
              'The beam misses the second mirror.',
            );
      solution = path ? '→ ↓ →' : '→ ↑ →';
      content = (
        <div className="f-optics">
          <svg viewBox="0 0 160 120" aria-hidden="true">
            <polyline
              points={points.map((p) => p.join(',')).join(' ')}
              stroke="#ffe47a"
              strokeWidth="2"
              fill="none"
            />
            <circle cx="4" cy="60" r="5" fill="#ffb02e" />
            <Target
              x="140"
              y={y - 10}
              width="20"
              height="20"
              color="#ffdf72"
              fill={hit ? '#ffdf72' : '#203650'}
            />
          </svg>
          {[60, y].map((cy, i) => (
            <button
              key={i}
              style={{ top: (cy / 120) * 100 + '%' }}
              onClick={() => change(board.map((n, j) => (i === j ? 1 - n : n)))}
              aria-label={
                t('Girar espejo', 'Biratu ispilua', 'Rotate mirror') +
                ' ' +
                (i + 1) +
                ' · ' +
                (board[i] ? '↘' : '↗')
              }
            >
              <i style={{ transform: 'rotate(' + (board[i] ? 45 : -45) + 'deg)' }} />
            </button>
          ))}
          <span className="sr-only" role="status">
            {solution[0]} {board[0] ? '↓' : '↑'} {board[0] === path ? (board[1] === path ? '→' : '←') : ''} ·{' '}
            {t('Destino', 'Helmuga', 'Target')} {path ? '↘' : '↗'}
          </span>
        </div>
      );
      break;
    }
    case 'natura':
    case 'bira': {
      const nature = id === 'natura';
      const { flowers, rocks } = gardens[path];
      const width = nature ? 4 : 3;
      const route = routes[path];
      const goal = nature ? 3 : route.at(-1)!;
      const Goal = !nature && path ? TreePine : Home;
      const moves = route.slice(1).map((v, i) => v - route[i]);
      const arrows: Record<number, string> = { '-3': '↑', '3': '↓', '-1': '←', '1': '→' };
      task = nature
        ? t(
            'Visita las tres flores y llega a la colmena sin repetir casilla. Avanza en horizontal o vertical.',
            'Bisitatu hiru loreak eta iritsi erlauntzera laukirik errepikatu gabe. Mugitu horizontalean edo bertikalean.',
            'Visit all three flowers and reach the hive without revisiting a tile. Move across or up and down.',
          )
        : t(
            'Lleva la carta paso a paso. Sigue las instrucciones en euskera.',
            'Eraman gutuna pausoz pauso. Jarraitu euskarazko argibideei.',
            'Deliver the letter one step at a time. Follow the directions in Basque.',
          );
      tip = nature
        ? t(
            'Las abejas llevan polen de una flor a otra. Si te quedas sin salida, deshaz uno o más pasos.',
            'Erleek polena eramaten dute lore batetik bestera. Irteerarik ez baduzu, desegin urrats batzuk.',
            'Bees carry pollen between flowers. At a dead end, undo one or more steps.',
          )
        : 'gora ↑ · ezkerrera ← · eskuinera →';
      solution = nature ? (path ? '→ ↑ → ↓ → ↑ ↑' : '→ ↑ ← ↑ → → →') : moves.map((v) => arrows[v]).join(' ');
      const mismatch = board.findIndex((v, i) => v !== route[i]);
      const missing = flowers.filter((f) => !board.includes(f)).length;
      correction = nature
        ? missing
          ? t(
              `Faltan ${missing} de las tres flores.`,
              `Hiru loreetatik ${missing} falta dira.`,
              `${missing} of the three flowers left.`,
            )
          : t('Ahora ve a la colmena.', 'Orain joan erlauntzera.', 'Head to the hive now.')
        : mismatch > 0
          ? t(`Revisa el paso ${mismatch}.`, `Berrikusi ${mismatch}. urratsa.`, `Check step ${mismatch}.`)
          : t(
              'Sigue la siguiente indicación.',
              'Jarraitu hurrengo argibideari.',
              'Follow the next direction.',
            );
      const done = nature ? last === goal : board.length === route.length;
      const cells = Array.from({ length: nature ? 12 : 9 }, (_, i) => i);
      content = (
        <>
          {nature ? (
            <div className="f-pollen">
              <Flower2 /> {flowers.filter((f) => board.includes(f)).length} / 3
            </div>
          ) : (
            <div className="f-instructions" lang="eu">
              {moves.map((d, i) => (
                <span className={i === board.length - 1 ? 'current' : ''} key={i}>
                  {directions[d]}
                </span>
              ))}
            </div>
          )}
          <div className={'f-grid ' + (nature ? 'garden' : 'village')}>
            {cells.map((i) => {
              const rock = nature && rocks.includes(i);
              const visited = board.includes(i);
              const disabled = done || rock || !neighbour(last, i, width) || (nature && visited);
              const [mark, label] =
                i === last
                  ? [nature ? '🐝' : '✉️', t('Aquí', 'Hemen', 'Here')]
                  : rock
                    ? [<Mountain />, t('Roca', 'Harria', 'Rock')]
                    : i === goal
                      ? [<Goal />, t('Meta', 'Helmuga', 'Goal')]
                      : nature && flowers.includes(i)
                        ? [<Flower2 />, t('Flor', 'Lorea', 'Flower')]
                        : [visited ? <Check /> : '·', ''];
              return (
                <button
                  key={i}
                  disabled={disabled}
                  onClick={() => change([...board, i])}
                  aria-label={
                    t('Fila', 'Errenkada', 'Row') +
                    ' ' +
                    (Math.floor(i / width) + 1) +
                    ' · ' +
                    t('columna', 'zutabea', 'column') +
                    ' ' +
                    ((i % width) + 1) +
                    ' ' +
                    label
                  }
                  className={
                    i === last ? 'here' : visited ? 'visited' : i === goal ? 'goal' : rock ? 'rock' : ''
                  }
                >
                  {mark}
                </button>
              );
            })}
          </div>
        </>
      );
      break;
    }
    case 'ku': {
      const { left, right } = weight(path, board);
      task = t(
        'Toca los paquetes para pasarlos de una alforja a otra. Las dos deben pesar lo mismo.',
        'Ukitu paketeak zorro batetik bestera eramateko. Pisu bera izan behar dute biek.',
        'Tap parcels to move them between saddlebags. Make both sides weigh the same.',
      );
      tip =
        t(
          'Suma los dos pesos y divide entre dos.',
          'Batu bi pisuak eta zatitu bitan.',
          'Add both weights and divide by two.',
        ) +
        ' ' +
        (left + right) +
        ' ÷ 2 = ' +
        (left + right) / 2 +
        ' kg';
      solution = path ? '4 + 9 = 2 + 3 + 8' : '2 + 8 = 1 + 3 + 6';
      content = (
        <div className="f-scale">
          <output>
            {left} kg {left === right ? '=' : left > right ? '>' : '<'} {right} kg
          </output>
          <div className="f-beam" style={{ transform: 'rotate(' + (right - left) * 0.32 + 'deg)' }} />
          {[false, true].map((side) => (
            <div key={String(side)} className="f-pan">
              {loads[path].map(
                (n, i) =>
                  board.includes(i) === side && (
                    <button key={i} onClick={() => toggle(i)}>
                      <Wheat size={17} />
                      {n} kg
                    </button>
                  ),
              )}
            </div>
          ))}
        </div>
      );
      break;
    }
    case 'doinu': {
      task = t(
        'Escucha o mira ocho pulsos. Marca solo los que suenan y deja los silencios en blanco.',
        'Entzun edo ikusi zortzi pultsu. Markatu entzuten direnak eta utzi isiluneak hutsik.',
        'Watch or listen to eight beats. Mark the ones that sound and leave the rests blank.',
      );
      tip = t(
        'Cuenta dos grupos de cuatro. La nota suena y la pausa guarda silencio.',
        'Zenbatu lauko bi talde. Nota entzuten da eta pausak isilunea adierazten du.',
        'Count two groups of four. A note sounds and a pause is silent.',
      );
      const first =
        Array.from({ length: 8 }, (_, i) => i).find((i) => board.includes(i) !== rhythms[path].includes(i)) ??
        0;
      correction = t(
        `Revisa el pulso ${first + 1}.`,
        `Berrikusi ${first + 1}. pultsua.`,
        `Check beat ${first + 1}.`,
      );
      solution = rhythms[path].map((i) => i + 1).join(' · ');
      content = (
        <>
          <div className="f-player">
            <button disabled={busy} onClick={() => play(rhythms[path])}>
              <Play size={16} />
              {t('Modelo', 'Eredua', 'Model')}
            </button>
            <button disabled={busy} onClick={() => play(board)}>
              <Play size={16} />
              {t('Mi ritmo', 'Nire erritmoa', 'My beat')}
            </button>
            <button
              disabled={busy}
              aria-label={t('Ritmo lento', 'Erritmo motela', 'Slow tempo')}
              aria-pressed={slow}
              onClick={() => setSlow(!slow)}
            >
              ×{slow ? '0.6' : '1'}
            </button>
          </div>
          <div className="f-beats">
            {Array.from({ length: 8 }, (_, i) => (
              <button
                key={i}
                disabled={busy}
                aria-pressed={board.includes(i)}
                className={beat === i ? 'pulse' : ''}
                onClick={() => {
                  toggle(i);
                  if (!board.includes(i))
                    AudioManager.playPianoNote(i % 4 === 0 ? 392 : 523.25, 0.28, 0.36, 'crystal');
                }}
              >
                {i + 1}
                {beat === i ? (
                  playing.includes(i) ? (
                    <Music2 />
                  ) : (
                    <Pause />
                  )
                ) : board.includes(i) ? (
                  <Music2 />
                ) : (
                  '·'
                )}
              </button>
            ))}
          </div>
          <output>
            {busy && beat >= 0
              ? beat +
                1 +
                ' · ' +
                (playing.includes(beat) ? t('Nota', 'Nota', 'Note') : t('Silencio', 'Isilunea', 'Rest'))
              : '1 · 2 · 3 · 4'}
          </output>
        </>
      );
    }
  }
  return (
    <section className="f-game">
      <h2>{task}</h2>
      {content}
      <div ref={feedback} role="status">
        {(error || hint) && (
          <div className="v-help">
            {error && <b>{correction} </b>}
            {tip}
            {attempts >= 2 && <strong>{solution}</strong>}
          </div>
        )}
      </div>
      <div className="v-actions">
        <button onClick={() => setHint(!hint)} aria-pressed={hint}>
          <Lightbulb />
          {t('Pista', 'Pista', 'Hint')}
        </button>
        {walk && (
          <button
            disabled={board.length === 1}
            aria-label={t('Deshacer', 'Desegin', 'Undo')}
            onClick={() => change(board.slice(0, -1))}
          >
            <Undo2 />
          </button>
        )}
        <button
          disabled={busy}
          aria-label={t('Reiniciar', 'Berrabiarazi', 'Reset')}
          onClick={() => change(initialBoard(id))}
        >
          <RotateCcw />
        </button>
        <button className="primary" disabled={busy} onClick={check}>
          {id === 'arte' ? t('Exponer', 'Erakutsi', 'Exhibit') : t('Comprobar', 'Egiaztatu', 'Check')}
          <Check />
        </button>
      </div>
    </section>
  );
}
