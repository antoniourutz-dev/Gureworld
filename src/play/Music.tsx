import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Drum,
  Guitar,
  Piano,
  Play,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  Undo2,
  Ear,
  Circle,
} from 'lucide-react';
import type { UserPreferences } from '../types/world';
import type { GameProps } from './Studio';
import { Band, renderSong } from './audio';
import { melody, followsMelody, backbeat, matchedBeats, hasBeat, hasBand, emptyScore, type Score } from './model';
import './music.css';

const keys = 'awsedftgyhujk';
const white = [0, 2, 4, 5, 7, 9, 11, 12];
const example: Score = {
  bpm: 104,
  tracks: [
    [...melody, 0, 2, 4, 7, 5, 4, 2, 0].map((n) => 1 << n),
    [1, 0, 128, 0, 512, 0, 16, 0, 32, 0, 128, 0, 4, 128, 1, 0],
    [17, 4, 6, 4, 5, 4, 6, 8, 5, 4, 6, 4, 5, 8, 6, 4],
  ],
};
type Props = GameProps & {
  preferences: UserPreferences;
  onPrefs: (p: Partial<UserPreferences>) => void;
  song: Score;
  save: (s: Score) => void;
};
export function Music({ level, t, won, finish, preferences, onPrefs, song, save }: Props) {
  const [track, setTrack] = useState(level === 1 ? 2 : 0);
  const [cursor, setCursor] = useState(0);
  const [head, setHead] = useState(-1);
  const [mode, setMode] = useState<'play' | 'demo' | null>(null);
  const [record, setRecord] = useState(level !== 0);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState(false);
  /** The tablet gave no sound: the light still walks, so the task can be finished. */
  const [mute, setMute] = useState(false);
  const [guided, guideNotes] = useState(true);
  const [sequence, setSequence] = useState<number[]>([]);
  const [flash, setFlash] = useState(0);
  const [undo, setUndo] = useState<Score[]>([]);
  const band = useRef<Band | null>(null),
    score = useRef(song),
    pressed = useRef(new Map<number, number>());
  const fade = useRef(0);
  const enabled = preferences.soundEnabled && preferences.masterVolume > 0;
  const names = ['Piano', t('Bajo', 'Baxua', 'Bass'), t('Batería', 'Bateria', 'Drums')];
  const notes = t(
    'Do Do♯ Re Re♯ Mi Fa Fa♯ Sol Sol♯ La La♯ Si Do↑',
    'Do Do♯ Re Re♯ Mi Fa Fa♯ Sol Sol♯ La La♯ Si Do↑',
    'C C♯ D D♯ E F F♯ G G♯ A A♯ B C↑',
  ).split(' ');
  const drums = [t('Bombo', 'Bonboa', 'Kick'), t('Caja', 'Kaxa', 'Snare'), 'Hi-hat', 'Tom', 'Crash'];
  const labels = track === 2 ? drums : notes;
  const demo = mode === 'demo';
  const visible = demo ? example : song;
  const hint = [
    t(
      'Toca esta melodía al piano. Sigue la luz.',
      'Jo doinu hau pianoan. Jarraitu argiari.',
      'Play this piano melody. Follow the light.',
    ),
    t(
      'En un solo compás, alterna bombo y caja en 1, 2, 3 y 4. Los «+» son los pasos intermedios.',
      'Konpas berean, txandakatu bonboa eta kaxa 1, 2, 3 eta 4 pultsuetan. «+» ikurrak tarteko urratsak dira.',
      'In one bar, alternate kick and snare on 1, 2, 3 and 4. The “+” steps fall between beats.',
    ),
    t(
      'Graba al menos dos pasos por instrumento. Haz coincidir los tres en uno y reproduce tu mezcla.',
      'Grabatu gutxienez bi urrats tresnako. Elkartu hirurak urrats batean eta entzun nahasketa.',
      'Record at least two steps per instrument. Overlap all three on one step and play your mix.',
    ),
  ][level];
  function stop() {
    band.current?.stop();
    setMode(null);
    setHead(-1);
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      clearTimeout(fade.current);
      band.current?.dispose();
    };
  }, []);
  async function sound(action: (engine: Band) => void) {
    if (!enabled) return;
    try {
      const engine = (band.current ??= new Band());
      if (await engine.ready(preferences.masterVolume)) {
        setError(false);
        setMute(false);
        action(engine);
      } else setMute(true);
    } catch {
      setMute(true);
      setError(true);
    }
  }
  async function download() {
    setRendering(true);
    try {
      const url = URL.createObjectURL(await renderSong(song));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'IkasiGune-' + song.bpm + 'bpm.wav';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      setError(true);
    } finally {
      setRendering(false);
    }
  }
  function playback(preview: boolean) {
    stop();
    const next = preview ? 'demo' : 'play';
    if (mode === next) return;
    setMode(next);
    if (enabled) void sound((engine) => engine.play(() => (preview ? example : score.current), setHead));
  }
  // A silent visual playhead makes the same score playable with audio switched off.
  useEffect(() => {
    if ((enabled && !mute) || !mode) return;
    let index = 0;
    setHead(0);
    const timer = window.setInterval(() => {
      index = (index + 1) % 16;
      setHead(index);
    }, 30000 / visible.bpm);
    return () => window.clearInterval(timer);
  }, [mode, enabled, mute, visible.bpm]);
  useEffect(() => {
    if (!won && mode === 'play' && head >= 0 && level === 2 && hasBand(song)) {
      finish(
        t(
          '¡Las tres pistas coinciden en un paso!',
          'Hiru pistak batera daude urrats batean!',
          'All three tracks overlap on one step!',
        ),
      );
    }
  }, [mode, head, song, won, level, finish, t]);
  function edit(next: Score) {
    const previous = score.current;
    setUndo((history) => [...history.slice(-39), previous]);
    score.current = next;
    save(next);
  }
  function changeStep(index: number, mask: number) {
    const next = score.current.tracks.map((row, i) =>
      i === track ? row.map((v, j) => (j === index ? mask : v)) : row,
    );
    edit({ ...score.current, tracks: next });
  }
  // A separate effect observes the persisted score, so unlocking a badge never overwrites a note.
  useEffect(() => {
    if (!won && level === 1 && hasBeat(song.tracks[2]))
      finish(
        t(
          'La caja acentúa los pulsos 2 y 4.',
          'Kaxak 2. eta 4. pultsuak nabarmentzen ditu.',
          'The snare accents beats 2 and 4.',
        ),
      );
    if (!won && level === 0 && sequence.length === melody.length)
      finish(
        t(
          'Has llegado al do agudo y has vuelto al do inicial. Los dos están a una octava.',
          'Do alturaino igo eta hasierako dora itzuli zara. Zortzidun bateko tartea dago bien artean.',
          'You reached high C and came back to the starting C. They are an octave apart.',
        ),
      );
  }, [level, won, sequence, song, finish, t]);
  function hit(n: number) {
    void sound((engine) => engine.strike(track, n));
    clearTimeout(fade.current);
    setFlash((v) => v | (1 << n));
    fade.current = window.setTimeout(() => setFlash(0), 200);
    if (level === 0 && track === 0 && !won) setSequence((history) => followsMelody(history, n));
    if (record && !demo) {
      const index = mode && head >= 0 ? head : cursor;
      const row = score.current.tracks[track];
      const mask = row[index] ^ (1 << n);
      changeStep(index, mask);
      if (!mode) setCursor((index + (level === 1 ? 2 : 1)) % 16);
    }
  }
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (!(e.target instanceof Element) || !e.target.closest('dialog.studio') ||
          e.target.closest('input, textarea, [contenteditable], dialog:not(.studio)')) return;
      const n = keys.indexOf(e.key.toLowerCase());
      if (n < 0 || n >= labels.length) return;
      e.preventDefault();
      e.stopPropagation();
      hit(n);
    };
    window.addEventListener('keydown', keydown, true);
    return () => window.removeEventListener('keydown', keydown, true);
  });
  function pad(n: number) {
    const black = track === 0 && !white.includes(n);
    const lit = (flash | (head >= 0 ? visible.tracks[track][head] : 0)) & (1 << n);
    const guide = guided && level === 0 && track === 0 && !won && melody[sequence.length] === n;
    return (
      <button
        key={n}
        data-note={n}
        aria-label={labels[n]}
        className={['note', black ? 'sharp' : '', lit ? 'lit' : '', guide ? 'cue' : ''].join(' ')}
        style={black ? { left: white.filter((v) => v < n).length * 12.5 + '%' } : undefined}
        onPointerDown={(e) => {
          if (e.button === 0) {
            pressed.current.set(e.pointerId, n);
            e.currentTarget.setPointerCapture(e.pointerId);
            hit(n);
          }
        }}
        onLostPointerCapture={(e) => pressed.current.delete(e.pointerId)}
        onPointerMove={(e) => {
          if (!pressed.current.has(e.pointerId)) return;
          const btn = document.elementFromPoint(e.clientX, e.clientY)?.closest('button[data-note]');
          if (!btn) return;
          const note = Number(btn.getAttribute('data-note'));
          if (pressed.current.get(e.pointerId) !== note) {
            pressed.current.set(e.pointerId, note);
            hit(note);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) hit(n);
        }}
      >
        {track === 2 && <i aria-hidden="true" />}
        <kbd>{keys[n].toUpperCase()}</kbd>
        <span>{labels[n]}</span>
      </button>
    );
  }
  const any = song.tracks.some((row) => row.some(Boolean));
  const clear = t('Vaciar pista', 'Hustu pista', 'Clear track');
  return (
    <>
      <div className="st-task">
        {!guided && level === 0
          ? t('Toca el motivo de memoria.', 'Jo motiboa buruz.', 'Play the motif from memory.')
          : hint}
      </div>
      {level === 0 ? (
        !won && (
          <button
            className="mu-memory"
            aria-pressed={!guided}
            onClick={() => {
              guideNotes(!guided);
              setSequence([]);
              setTrack(0);
            }}
          >
            {guided
              ? t('Probar de memoria', 'Saiatu buruz', 'Try from memory')
              : t('Volver a la guía', 'Itzuli gidara', 'Show guide')}
          </button>
        )
      ) : (
        <div className="st-trace" role="status">
          {level === 1 ? (
            <>
              <b>{t('Pulsos correctos', 'Pultsu zuzenak', 'Matching beats')}</b>
              {[0, 8].map((start) => (
                <span key={start} className="mu-bar-check">
                  {t('Compás', 'Konpasa', 'Bar')} {start / 8 + 1}
                  {matchedBeats(song.tracks[2],start).map((ok,i) =>
                    <b key={i} className={ok ? 'hit' : ''}>{ok ? '✓ ' : ''}{drums[backbeat[i]-1]}</b>)}
                </span>
              ))}
            </>
          ) : (
            <>
              {names.map((label, j) => (
                <span key={j}>
                  {label} {Math.min(2, song.tracks[j].filter(Boolean).length)}/2
                </span>
              ))}
              <b>
                {t('Juntos', 'Batera', 'Together')}{' '}
                {song.tracks[0].some((v, i) => v && song.tracks[1][i] && song.tracks[2][i]) ? '✓' : '…'}
              </b>
            </>
          )}
        </div>
      )}
      {level === 0 && (
        <div className="mu-tune">
          {melody.map((n, i) => (
            <span key={i} className={i < sequence.length ? 'done' : i === sequence.length ? 'cue' : ''}>
              {guided || i < sequence.length ? notes[n] : '?'}
            </span>
          ))}
        </div>
      )}
      <div className="mu-desk">
        <div className="mu-tabs">
          {[Piano, Guitar, Drum].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={i === track}
              onClick={() => {
                setTrack(i);
                setFlash(0);
                setCursor(0);
              }}
            >
              <Icon size={20} />
              {names[i]}
            </button>
          ))}
          <button
            className="mu-wav"
            disabled={demo || rendering || !any}
            onClick={download}
            aria-label={t(
              'Descargar canción WAV',
              'Deskargatu abestia WAV formatuan',
              'Download song as WAV',
            )}
          >
            <Download size={17} />
            {rendering ? '…' : 'WAV'}
          </button>
          <button
            aria-label={t('Sonido', 'Soinua', 'Sound')}
            aria-pressed={enabled}
            onClick={() => {
              stop();
              onPrefs({ soundEnabled: !enabled, masterVolume: preferences.masterVolume || 0.65 });
            }}
          >
            {enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
        {!enabled && (
          <button
            className="mu-alert"
            onClick={() => {
              stop();
              onPrefs({ soundEnabled: true, masterVolume: preferences.masterVolume || 0.65 });
            }}
          >
            {t('Activar sonido', 'Aktibatu soinua', 'Enable sound')}
          </button>
        )}
        {error && (
          <div role="alert">
            {t(
              'No se pudo iniciar el audio. Vuelve a tocar una tecla.',
              'Ezin da audioa abiarazi. Jo tekla berriro.',
              'Audio failed to start. Try playing a key again.',
            )}
          </div>
        )}
        <div key={track} className={'mu-pad inst' + track}>
          {track === 2
            ? drums.map((_, n) => pad(n))
            : track === 1
              ? notes.map((_, n) => pad(n))
              : [...white, 1, 3, 6, 8, 10].map(pad)}
        </div>
        <div className="mu-transport">
          <button className="mu-play" disabled={!any} onClick={() => playback(false)}>
            {mode === 'play' ? <Square size={16} /> : <Play size={16} />}{' '}
            {mode === 'play' ? t('Parar', 'Gelditu', 'Stop') : t('Tocar', 'Jo', 'Play')}
          </button>
          <button
            className="mu-rec"
            aria-pressed={record && !demo}
            disabled={demo}
            onClick={() => setRecord(!record)}
          >
            <Circle size={12} />
            {t('Grabar', 'Grabatu', 'Record')}
          </button>
          <button onClick={() => playback(true)} aria-pressed={demo}>
            {demo ? <Square size={15} /> : <Ear size={17} />}
            {demo ? t('Parar', 'Gelditu', 'Stop') : t('Ejemplo', 'Adibidea', 'Demo')}
          </button>
          <label>
            <input
              aria-label="BPM"
              type="range"
              min="60"
              max="160"
              disabled={demo}
              value={visible.bpm}
              onChange={(e) => {
                score.current = { ...song, bpm: +e.target.value };
                save(score.current);
              }}
            />
            {visible.bpm} BPM
          </label>
          <button
            disabled={!undo.length || demo}
            aria-label={t('Deshacer', 'Desegin', 'Undo')}
            onClick={() => {
              score.current = undo.at(-1)!;
              save(score.current);
              setUndo(undo.slice(0, -1));
            }}
          >
            <Undo2 size={17} />
          </button>
          <button
            disabled={!song.tracks[track].some(Boolean) || demo}
            title={clear}
            aria-label={clear}
            onClick={() => {
              const tracks = song.tracks.slice();
              tracks[track] = emptyScore().tracks[track];
              edit({ ...song, tracks });
              setCursor(0);
            }}
          >
            <Trash2 size={17} />
          </button>
        </div>
        <div className="mu-grid">
          {visible.tracks[track].map((mask, i) => {
            const values = labels.filter((_, n) => mask & (1 << n));
            return (
              <button
                key={i}
                disabled={demo}
                className={[
                  mask ? 'filled' : '',
                  cursor === i && record && !mode ? 'selected' : '',
                  head === i ? 'now' : '',
                ].join(' ')}
                aria-label={[names[track], t('Compás','Konpasa','Bar') + ' ' + (1 + Math.floor(i/8)),
                  t('Pulso','Pultsua','Beat') + ' ' + (1 + (Math.floor(i/2)%4)) + (i%2 ? ' +' : ''), values.join(' + ')].join(' · ')}
                onClick={() => {
                  setCursor(i);
                  setRecord(true);
                  if (mask)
                    void sound((engine) =>
                      labels.forEach((_, n) => {
                        if (mask & (1 << n)) engine.strike(track, n);
                      }),
                    );
                }}
              >
                <small>{i % 2 ? '+' : ((i / 2) % 4) + 1}</small>
                <span>
                  {mask
                    ? (track === 2 ? values[0].slice(0, 2) : values[0]) + (values.length > 1 ? '+' : '')
                    : '·'}
                </span>
                <i>
                  {visible.tracks.map((row, k) => (
                    <b key={k} className={row[i] ? 'full' : ''} />
                  ))}
                </i>
              </button>
            );
          })}
        </div>
        <div className="mu-help">
          {demo
            ? t(
                'Escucha el ejemplo. Tu canción sigue guardada.',
                'Entzun adibidea. Zure abestia gordeta dago.',
                'Listen to the demo. Your song is still saved.',
              )
            : record
              ? t(
                  'Elige un paso y toca. Repite la nota en ese paso para quitarla.',
                  'Hautatu urratsa eta jo. Errepikatu nota urrats horretan kentzeko.',
                  'Pick a step and play. Repeat a note on that step to remove it.',
                )
              : t(
                  'Toca con los dedos o con el teclado. Activa Grabar para componer.',
                  'Jo hatzekin edo teklatuarekin. Aktibatu Grabatu konposatzeko.',
                  'Play by touch or keyboard. Turn on Record to compose.',
                )}
        </div>
      </div>
    </>
  );
}
