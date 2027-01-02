import { WorldCrest } from '../ui/WorldCrest';
import { MailDoor } from '../airmail/MailDoor';
import { lazy, Suspense, useState, useRef, useEffect, Component, type ReactNode } from 'react';
import {
  ArrowRight,
  Plus,
  Minus,
  Lightbulb,
  Eye,
  Check,
  Volume2,
  Play,
  Mic,
  Square,
  Trash2,
  AudioLines,
  Turtle,
  Footprints,
  FlaskConical,
  Undo2,
  RefreshCw,
  Star,
} from 'lucide-react';
import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { Sheet } from '../valley/Map';
import { translator } from '../valley/puzzles';
import { studyDay } from '../valley/learning';
import { AudioManager } from '../systems/AudioManager';
import { experiment, adjust } from './experiments';
import {
  type LabId,
  type Port,
  isPort,
  ports,
  levels,
  labs,
  labRound,
  evidence,
  mark,
  plan,
  labName,
  stars,
  titles,
  medals,
  portStars,
} from './progress';
import type { Selected } from './Hub';
import { conversation, compare } from './english';
import { useSpeech } from './useSpeech';
import type { ModelProps } from './Models';
import './lab.css';
import './repeat.css';
import { voiceWins } from '../voyage/progress';
const Repeat = lazy(() => import('./Repeat'));

const Stage = lazy(() => import('./Stage'));
type T = ReturnType<typeof translator>;
type Props = {
  p: PedagogicalProgress;
  update: (p: PedagogicalProgress) => void;
  lang: AppLanguage;
  selection: Selected;
  close: () => void;
  open: (id: LabId, l?: number, speech?: boolean) => void;
  earn?: (p: PedagogicalProgress, fallback?: boolean) => void;
  complete?: (p: PedagogicalProgress, fallback?: boolean) => void;
  visit?: (id: WorldId | 'english') => void;
};
class SafeStage extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children;
  }
}
let available: boolean | undefined;
function canRender() {
  if (available !== undefined) return available;
  try {
    const c = document.createElement('canvas').getContext('webgl2');
    c?.getExtension('WEBGL_lose_context')?.loseContext();
    available = !!c;
  } catch {
    available = false;
  }
  return available;
}
function Theatre({ label, ...props }: ModelProps & { label: string }) {
  const [usable] = useState(canRender);
  const fallback = (
    <div className="lab-fallback">
      {isPort(props.id) ? (
        <>
          <svg viewBox="0 0 160 120" aria-hidden="true" style={{ width: 110, margin: 'auto' }}>
            <ellipse fill="#142d47" cx="80" cy="69" rx="54" ry="48" />
            <path fill="#fff6de" d="M37 78Q32 17 80 46Q128 17 123 78C124 118 36 118 37 78" />
            <path fill="#ff9636" d="M53 74Q80 49 107 74L80 96Z" />
            <circle cx="58" cy="59" r="7" fill="#192943" />
            <circle cx="102" cy="59" r="7" fill="#192943" />
            <path fill="#ffd45c" d="M38 31Q3 4 80 5Q157 4 122 31Z" />
            <path fill="#163456" d="M36 31H124Q80 47 36 31Z" />
          </svg>
        </>
      ) : (
        label
      )}
    </div>
  );
  return (
    <div className={'lab-stage lab-' + props.id} role="group" aria-label={label}>
      <div className="lab-waves" />
      {usable ? (
        <SafeStage fallback={fallback}>
          <Suspense fallback={<div className="lab-loading">✦</div>}>
            <Stage {...props} />
          </Suspense>
        </SafeStage>
      ) : (
        fallback
      )}
    </div>
  );
}
type Session = {
  l: number;
  r: number;
  lang: AppLanguage;
  t: T;
  help: () => void;
  finish: (draft?: number[]) => void;
  won: boolean;
};
type ChoiceProps = { title: string; options: string[]; correct: number; t: T; onPick: (ok: boolean) => void };
function Choice({ title, options, correct, onPick, t }: ChoiceProps) {
  const [bad, set] = useState<number[]>([]);
  return (
    <div className="lab-question">
      <h3>{title}</h3>
      <div>
        {options.map((s, i) => (
          <button
            key={i}
            disabled={bad.includes(i)}
            onClick={() => {
              if (i !== correct) set([...bad, i]);
              onPick(i === correct);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {bad.length > 0 && (
        <small role="status">{t('Prueba otra vez.', 'Saiatu berriro.', 'Have another go.')}</small>
      )}
    </div>
  );
}
function beat(n: number) {
  if (n & 1) AudioManager.playPianoNote(104, 0.32, 0.27, 'txalaparta');
  if (n & 2) AudioManager.playPianoNote(466, 0.2, 0.26, 'txalaparta');
}
function Experiment({ id, l, r, lang, t, help, finish, won }: Session & { id: WorldId }) {
  const q = experiment(id, l, r, lang);
  const [v, set] = useState(q.start),
    [predicted, predict] = useState(false),
    [feedback, tell] = useState(''),
    [errors, miss] = useState(0),
    [demo, show] = useState(false);
  const [pulse, setPulse] = useState(-1),
    [playing, start] = useState('');
  const timers = useRef<number[]>([]);
  const clear = () => timers.current.forEach((n) => clearTimeout(n));
  useEffect(() => clear, []);
  function play(seq: number[], name: string) {
    clear();
    start(name);
    timers.current = [0, 1, 2, 3, 4].map((i) =>
      window.setTimeout(() => {
        if (i === 4) {
          setPulse(-1);
          start('');
        } else {
          setPulse(i);
          beat(seq[i]);
        }
      }, i * 545),
    );
  }
  const cells = demo ? q.example : v;
  function change(i: number, n?: number) {
    if (!predicted || demo || won) return;
    if (id === 'bira' && i >= 2) {
      set([(i - 2) % 3, Math.floor((i - 2) / 3)]);
      tell('');
      return;
    }
    if (id === 'ku' && l < 2) i = l + 2;
    const count = q.controls[i].values.length;
    const next = adjust(id, q, v, i, n ?? (v[i] + 1) % count);
    set(next);
    tell('');
    if (id === 'doinu') beat(next[i]);
    else AudioManager.playUiClick();
  }
  const original = t('Modelo', 'Eredua', 'Model'),
    reply = t('Mi ritmo', 'Nire erritmoa', 'My beat');
  return (
    <>
      <Theatre
        id={id}
        v={cells}
        meta={q.meta}
        captions={q.controls[0].values}
        active={playing === reply ? pulse : -1}
        hit={change}
        won={won}
        label={q.title + ' · ' + q.read(cells)}
      />
      <div className="lab-panel">
        <small className="lab-kicker">
          {q.title} ·{' '}
          {predicted ? t('Experimenta', 'Esperimentatu', 'Test') : t('Predice', 'Aurreikusi', 'Predict')}
        </small>
        {!predicted ? (
          <>
            <Choice
              t={t}
              title={q.question}
              options={q.options}
              correct={q.correct}
              onPick={(ok) => {
                predict(true);
                if (!ok) help();
                tell(
                  ok
                    ? t('¡Buena predicción!', 'Aurreikuspen ona!', 'Good prediction!')
                    : t('Observa la respuesta', 'Ikusi erantzuna', 'Look at the answer') +
                        ' · ' +
                        q.options[q.correct] +
                        '.',
                );
              }}
            />
            <p>
              {t(
                'Toca las piezas o usa los controles. Cada laboratorio completo recupera una bandera para el puerto de Pip.',
                'Ukitu piezak edo erabili kontrolak. Osatutako laborategi bakoitzak bandera bat itzultzen dio Pipen portuari.',
                'Tap the pieces or use the controls. Each completed lab restores a flag in Pip’s harbour.',
              )}
            </p>
          </>
        ) : (
          <>
            <h3>{q.goal}</h3>
            <div className="lab-read" aria-live="polite">
              {q.read(cells)}
            </div>
            {id === 'doinu' && (
              <div className="lab-row">
                {[original, reply].map((s, i) => (
                  <button key={s} onClick={() => play(i ? cells : q.meta, s)}>
                    <Play size={14} />
                    {s} {playing === s && pulse >= 0 ? pulse + 1 : ''}
                  </button>
                ))}
              </div>
            )}
            <div className="lab-controls">
              {q.controls.map(({ name, values }, i) => {
                const index = cells[i],
                  fixed = !values.length;
                const value = fixed ? index + 1 + (i % 2 ? ' m' : ' kg') : values[index];
                return (
                  <div key={i} className={id === 'doinu' && i === pulse ? 'sounding' : ''}>
                    <label>{name}</label>
                    {fixed ? (
                      <b>{value}</b>
                    ) : (
                      <div>
                        <button
                          disabled={demo || won}
                          aria-label={name + ' −'}
                          onClick={() => change(i, (index + values.length - 1) % values.length)}
                        >
                          <Minus size={17} />
                        </button>
                        <output>{value}</output>
                        <button disabled={demo || won} aria-label={name + ' +'} onClick={() => change(i)}>
                          <Plus size={17} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {!won ? (
              <>
                <p role="status" className={errors && feedback ? 'lab-tip' : ''}>
                  {feedback} {errors && feedback ? '' : q.reason}
                </p>
                <div className="lab-row">
                  <button
                    className="lab-hint"
                    disabled={demo}
                    onClick={() => {
                      help();
                      tell(q.test(v) ? q.why : q.coach(v));
                      miss((n) => n + 1);
                    }}
                  >
                    <Lightbulb size={17} />
                    {t('Pista', 'Pista', 'Hint')}
                  </button>
                  {errors >= 2 && (
                    <button className="lab-demo" aria-pressed={demo} onClick={() => show(!demo)}>
                      <Eye size={16} />
                      {demo ? t('Volver', 'Itzuli', 'Back') : t('Ejemplo', 'Adibidea', 'Example')}
                    </button>
                  )}
                  <button
                    className="lab-primary lab-check"
                    disabled={demo}
                    onClick={() => {
                      if (q.test(v)) {
                        finish(v);
                      } else {
                        help();
                        tell(q.coach(v));
                        miss((n) => n + 1);
                        AudioManager.playError();
                      }
                    }}
                  >
                    {t('Comprobar', 'Egiaztatu', 'Check')}
                    <Check size={17} />
                  </button>
                </div>
              </>
            ) : (
              <p className="lab-tip">{q.why}</p>
            )}
          </>
        )}
      </div>
    </>
  );
}
function English({ id, l, r, lang, t, help, finish, won }: Session & { id: Port }) {
  const q = conversation(id, l, r, lang);
  const [index, next] = useState(0),
    [value, type] = useState(''),
    [hint, show] = useState(false),
    [message, tell] = useState(''),
    [asked, ask] = useState(false),
    [consent, agree] = useState(false);
  const [used, pick] = useState<number[]>([]),
    [received, hear] = useState(false);
  const [speakBack, auto] = useState(false);
  const turn = q.turns[index];
  const feedback = message && turn ? compare(turn, value) : undefined;
  const voice = useSpeech(lang, (s) => {
    type(s);
    hear(true);
    tell('');
    pick([]);
  });
  const audio = useRef<HTMLAudioElement>(null);
  const busy = voice.status !== 'ready',
    recording = voice.status === 'listening' || voice.status === 'recording';
  const check = () => {
    if (!turn || !value.trim() || busy) return;
    const m = compare(turn, value);
    if (!m.ok) {
      help();
      tell(
        (received
          ? t('Revisa la transcripción.', 'Berrikusi transkripzioa.', 'Check the transcript.')
          : t('Vamos palabra a palabra.', 'Goazen hitzez hitz.', 'Let’s try word by word.')) +
          ' ' +
          (m.next
            ? t('Prueba con', 'Saiatu honekin', 'Try') + ' «' + m.next + '» · ' + (m.i + 1)
            : t('Revisa el final.', 'Berrikusi amaiera.', 'Check the ending.')),
      );
      return;
    }
    voice.reset();
    voice.erase();
    type('');
    next((n) => n + 1);
    tell('');
    show(false);
    ask(false);
    pick([]);
    hear(false);
    if (speakBack) voice.speak(q.turns[index + 1]?.prompt ?? q.test);
    else AudioManager.playSuccess();
  };
  const speak = (line: string, slow = false) => {
    audio.current?.pause();
    voice.speak(line, slow);
  };
  const parts = turn?.model.split(' ') ?? [];
  const listen = t('Escuchar', 'Entzun', 'Listen'),
    slow = t('Despacio', 'Poliki', 'Slowly');
  const key = t('Mostrar modelo', 'Erakutsi eredua', 'Show model');
  return (
    <>
      <Theatre
        id={id}
        v={[]}
        meta={[]}
        active={voice.status === 'speaking' ? 1 : 0}
        hit={() => {}}
        won={won}
        label="Pip"
      />
      <div className="lab-panel">
        <small className="lab-kicker">
          {speakBack && (
            <button
              className="lab-auto"
              aria-pressed={speakBack}
              onClick={() => {
                auto(false);
                voice.reset();
              }}
            >
              <Volume2 size={15} />
              {t('Voz automática', 'Ahots automatikoa', 'Auto voice')} ×
            </button>
          )}{' '}
          Pip · {turn ? index + 1 + ' / 3' : t('Comprensión', 'Ulermena', 'Comprehension')}
        </small>
        {turn ? (
          <>
            <h3 lang="en">{turn.prompt}</h3>
            <div className="lab-row">
              <button
                disabled={busy}
                onClick={() => {
                  auto(true);
                  speak(turn.prompt);
                }}
              >
                <Volume2 size={17} />
                {listen}
              </button>
              <button
                disabled={busy}
                onClick={() => {
                  auto(true);
                  speak(turn.prompt, true);
                }}
              >
                <Turtle size={17} />
                {slow}
              </button>
              <button
                aria-pressed={hint}
                onClick={() => {
                  if (!hint) help();
                  show(!hint);
                }}
              >
                <Lightbulb size={17} />
                {hint ? t('Ocultar', 'Ezkutatu', 'Hide') : key}
              </button>
            </div>
            <p className="lab-task">
              {t('Responde', 'Erantzun', 'Your task')} · {turn.meaning}
            </p>
            {hint && (
              <div className="lab-tip">
                <button lang="en" disabled={busy} onClick={() => speak(turn.model, true)}>
                  <Volume2 size={17} />
                  {turn.model}
                </button>
                <p>{turn.tip}</p>
                <div className="lab-tiles">
                  {parts.map((_, j) => {
                    const i = (j + 1) % parts.length;
                    return (
                      <button
                        lang="en"
                        key={i}
                        disabled={busy || used.includes(i)}
                        onClick={() => {
                          pick([...used, i]);
                          type((value + ' ' + parts[i]).trim());
                          hear(false);
                          tell('');
                        }}
                      >
                        {parts[i]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <form
              className="lab-input"
              onSubmit={(e) => {
                e.preventDefault();
                check();
              }}
            >
              <input
                aria-label={t('Tu respuesta en inglés', 'Zure erantzuna ingelesez', 'Your answer in English')}
                lang="en"
                disabled={busy}
                maxLength={200}
                autoComplete="off"
                spellCheck={false}
                value={value}
                onChange={(e) => {
                  type(e.target.value);
                  hear(false);
                  tell('');
                  pick([]);
                }}
                placeholder={t(
                  'Habla o escribe en inglés',
                  'Hitz egin edo idatzi ingelesez',
                  'Speak or type in English',
                )}
              />
              {value && (
                <button
                  type="button"
                  aria-label={t('Borrar', 'Ezabatu', 'Clear')}
                  onClick={() => {
                    type('');
                    pick([]);
                    tell('');
                    hear(false);
                  }}
                >
                  <Undo2 size={16} />
                </button>
              )}
            </form>
            {received && !message && (
              <small>
                {t(
                  'Comprueba lo que se ha entendido antes de enviar.',
                  'Bidali aurretik egiaztatu transkripzioa.',
                  'Check the transcript before sending.',
                )}
              </small>
            )}
            {asked && !consent && (
              <div className="lab-tip">
                <p>
                  {t(
                    'Para transcribir, el navegador puede enviar tu voz a su proveedor. Di solo la frase del juego. IkasiWorld no guarda audio ni texto. Puedes escribir o grabarte solo en el dispositivo.',
                    'Transkribatzeko, nabigatzaileak ahotsa hornitzaileari bidal diezaioke. Esan soilik jokoko esaldia. IkasiWorldek ez du ez audiorik ez testurik gordetzen. Idatzi edo grabatu gailuan bertan.',
                    'Your browser may send audio to its provider for transcription. Say only the game sentence. IkasiWorld saves neither audio nor text. You can type or record locally.',
                  )}
                </p>
                <div className="lab-row">
                  <button onClick={() => ask(false)}>{t('Volver', 'Itzuli', 'Back')}</button>
                  <button
                    className="lab-consent"
                    onClick={() => {
                      audio.current?.pause();
                      auto(true);
                      agree(true);
                      voice.listen();
                    }}
                  >
                    {t(
                      'Activar en este diálogo',
                      'Aktibatu elkarrizketa honetan',
                      'Enable for this dialogue',
                    )}
                  </button>
                </div>
              </div>
            )}
            {voice.audio && !busy && (
              <div className="lab-row">
                <audio ref={audio} controls src={voice.audio} />
                <button
                  aria-label={t('Borrar audio', 'Audioa ezabatu', 'Delete audio')}
                  onClick={voice.erase}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
            <div role="status">
              {(message || voice.note) && (
                <div className="lab-tip">
                  <p>{message || voice.note}</p>
                  {feedback && value && (
                    <div className="lab-echo" lang="en">
                      {feedback.target.map((word, i) => {
                        const n = feedback.i;
                        return i <= n ? (
                          <button key={i} type="button" disabled={busy} onClick={() => speak(word, true)}>
                            {i === n ? <Volume2 size={15} /> : <Check size={15} />}
                            {word}
                          </button>
                        ) : null;
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="lab-row">
              {busy ? (
                <button className="lab-live" onClick={recording ? voice.stop : voice.reset}>
                  <Square size={13} fill="currentColor" />
                  {recording ? t('Detener', 'Gelditu', 'Stop') : t('Cancelar', 'Utzi', 'Cancel')}
                </button>
              ) : (
                <>
                  {voice.recognition && (
                    <button
                      className="lab-speak"
                      onClick={() => {
                        audio.current?.pause();
                        if (!consent) ask(true);
                        else voice.listen();
                      }}
                    >
                      <Mic size={17} />
                      {t('Hablar', 'Hitz egin', 'Speak')}
                    </button>
                  )}
                  {voice.canRecord && (
                    <button
                      className="lab-record"
                      onClick={() => {
                        audio.current?.pause();
                        voice.record();
                      }}
                    >
                      <AudioLines size={17} />
                      {t('Grabarme', 'Grabatu', 'Record')}
                    </button>
                  )}
                  <button className="lab-primary lab-send" disabled={!value.trim()} onClick={check}>
                    {t('Enviar', 'Bidali', 'Send')}
                    <ArrowRight size={17} />
                  </button>
                </>
              )}
            </div>
            {!voice.recognition && (
              <small>
                {t(
                  'Sin dictado en este navegador. Escribe o usa el modelo.',
                  'Nabigatzaile honetan ez dago diktaketarik. Idatzi edo erabili eredua.',
                  'No dictation here. Type or use the model.',
                )}
              </small>
            )}
            {voice.canRecord && (
              <small>
                {t(
                  'Grabarme guarda hasta 10 s solo durante este turno para que puedas escucharte.',
                  'Grabazioa txanda honetan soilik dago erabilgarri, gehienez 10 s.',
                  'Record keeps up to 10 seconds on this device for this turn only.',
                )}
              </small>
            )}
          </>
        ) : won ? (
          <p className="lab-tip" lang="en">
            {q.explain}
          </p>
        ) : (
          <>
            <button className="lab-listen" disabled={busy} onClick={() => speak(q.test)}>
              <Volume2 size={18} />
              {listen}
            </button>
            <Choice
              t={t}
              title={q.test}
              options={q.choices}
              correct={q.correct}
              onPick={(ok) => {
                if (ok) {
                  voice.reset();
                  finish();
                } else help();
              }}
            />
          </>
        )}
      </div>
    </>
  );
}
function SessionView({
  p,
  update,
  lang,
  id,
  l,
  open,
  complete,
  earn,
}: { id: LabId; l: number } & Pick<Props, 'p' | 'update' | 'lang' | 'open' | 'complete' | 'earn'>) {
  const [day] = useState(studyDay),
    e = evidence(p.labs, id, l),
    [r] = useState(() => labRound(e, day));
  const [won, success] = useState(false),
    [bonus, xp] = useState(0);
  const t = translator(lang),
    review = plan(p.labs, day, isPort(id) ? [...ports] : labs),
    target = review.find((x) => x.order < 5),
    free = r > e.wins;
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (won) end.current?.scrollIntoView({ block: 'nearest' });
  }, [won]);
  const session = {
    l,
    r,
    lang,
    t,
    won,
    help: () => {
      const next = mark(p, id, l, r, false, day);
      if (next !== p) update(next);
    },
    finish: (draft?: number[]) => {
      const next = mark(p, id, l, r, true, day, draft);
      if (earn) earn(next);
      else if (next !== p) update(next);
      xp(next.totalPoints - p.totalPoints);
      success(true);
      AudioManager.playMelodySolved();
    },
  };
  return (
    <>
      <div className="lab-work">
        {isPort(id) ? <English id={id} {...session} /> : <Experiment id={id} {...session} />}
      </div>
      {won && (
        <div className="lab-win" ref={end} role="status">
          <Star fill="#ffe182" />
          <div>
            <b>
              {free
                ? t('Práctica completada', 'Praktika osatuta', 'Practice complete')
                : bonus
                  ? t('¡Reto completado!', 'Erronka osatuta!', 'Task complete!') + ' +' + bonus + ' XP'
                  : t('Repaso completado', 'Berrikuspena eginda', 'Review complete')}
            </b>
            <small>
              {bonus > 0 && medals(p.labs).length === labs.length ? (
                <>
                  {t(
                    '¡Diez sellos! La flota ha vuelto. Visita English Harbour.',
                    'Hamar zigilu! Ontziak itzuli dira. Bisitatu English Harbour.',
                    'Ten stamps! The fleet is home. Visit English Harbour.',
                  )}{' '}
                  ·{' '}
                </>
              ) : bonus > 0 && isPort(id) && portStars(p.labs) === 9 ? (
                <>{t('¡Insignia de Radio Pip!', 'Radio Pip domina!', 'Radio Pip badge!')} · </>
              ) : (
                bonus > 0 &&
                stars(p.labs, id) === 3 && (
                  <>{t('¡Nueva bandera en el puerto!', 'Bandera berria portuan!', 'New harbour flag!')} · </>
                )
              )}
              {!free && !e.solo
                ? t(
                    'Mañana tendrás otra oportunidad sin ayuda.',
                    'Bihar berriro laguntzarik gabe.',
                    'Try again unaided tomorrow.',
                  )
                : t('Próximo repaso', 'Hurrengo berrikuspena', 'Next review') + ' · ' + (e.due - day) + ' d'}
            </small>
          </div>
          {complete ? (
            <button className="lab-primary" onClick={() => complete(p)}>
              {t('Volver a la isla', 'Itzuli uhartera', 'Return to the island')}
              <ArrowRight size={16} />
            </button>
          ) : target ? (
            <button className="lab-primary" onClick={() => open(target.id, target.l)}>
              {t('Continuar', 'Jarraitu', 'Continue')}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button onClick={() => open(id, l)}>
              <RefreshCw size={17} />
              {t('Practicar', 'Praktikatu', 'Practise')}
            </button>
          )}
        </div>
      )}
    </>
  );
}
export default function Lab({ p, update, lang, selection, close, open, visit, complete, earn }: Props) {
  const { id } = selection,
    english = isPort(id),
    t = translator(lang),
    book = p.labs;
  const [speech, mode] = useState(english && selection.speech !== false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [l] = useState(
    () =>
      selection.l ??
      (speech && english ? levels.find((x) => voiceWins(p.voyage, id, x) < 3) : undefined) ??
      plan(book, studyDay(), [id])[0].l,
  );
  const title = english ? 'English Harbour' : labName(lang);
  const es = t('Inglés', 'Ingelesa', 'English');
  const labels = titles(lang);
  const ids = english ? [...ports] : labs.filter((i) => !isPort(i));
  const e = evidence(book, id, l);
  return (
    <Sheet title={title} className="lab-sheet" lang={lang} onClose={close}>
      <header>
        <span><WorldCrest id={english ? 'english' : id} /></span>
        <div>
          <small>
            {english ? es : labels[id]} ·{' '}
            {english
              ? speech
                ? p.voyage.voice.filter((x) => x.best).length + '/27'
                : portStars(book) + '/9'
              : stars(book, id) + '/3'}
          </small>
          <h2>{title}</h2>
        </div>
        {complete && (
          <button className="voy-back" onClick={close}>
            {t('Volver', 'Itzuli', 'Return')}
          </button>
        )}
        {visit && !complete && (
          <button className="lab-visit" onClick={() => visit(english ? 'english' : id)}>
            <Footprints size={18} />
            {t('Explorar', 'Esploratu', 'Explore')}
          </button>
        )}
      </header>
      {english && !complete && <MailDoor id="english" p={p} lang={lang} update={update} />}
      {english && !complete && (
        <div className="echo-mode">
          <button aria-pressed={speech} onClick={() => mode(true)}>
            <Mic size={16} />
            {t('Repite y gana', 'Errepikatu eta irabazi', 'Repeat and win')}
          </button>
          <button aria-pressed={!speech} onClick={() => mode(false)}>
            {t('Conversación', 'Elkarrizketa', 'Conversation')}
          </button>
        </div>
      )}
      {!complete && (
        <nav className="lab-places">
          {english ? (
            ids.map((w) => (
              <button key={w} aria-pressed={id === w} onClick={() => open(w, undefined, speech)}>
                {labels[w]}{' '}
                <span>
                  {speech && isPort(w)
                    ? levels.filter((a) => voiceWins(p.voyage, w, a) === 3).length
                    : stars(book, w)}
                  /3
                </span>
              </button>
            ))
          ) : (
            <select aria-label={labName(lang)} value={id} onChange={(ev) => open(ev.target.value as LabId)}>
              {ids.map((w) => (
                <option key={w} value={w}>
                  {labels[w]} · {stars(book, w)}/3
                </option>
              ))}
            </select>
          )}
          {!english && (
            <button onClick={() => open('cafe')}>
              <Mic size={15} />
              English Harbour
            </button>
          )}
        </nav>
      )}
      <div className="lab-levels">
        {!complete &&
          levels.map((i) => (
            <button
              key={i}
              aria-pressed={i === l}
              onClick={() => {
                if (i !== l) open(id, i, speech);
              }}
            >
              {(speech && english ? voiceWins(p.voyage, id, i) === 3 : evidence(book, id, i).wins) ? (
                <Check size={15} />
              ) : null}
              {t('Reto', 'Erronka', 'Task')} {i + 1}
            </button>
          ))}
        <small>
          {complete
            ? labels[id] + ' · ' + (l + 1)
            : speech && english
              ? voiceWins(p.voyage, id, l) + '/3'
              : e.wins
                ? e.due <= studyDay()
                  ? t('Repaso', 'Berrikuspena', 'Review')
                  : t('Práctica libre', 'Praktika librea', 'Free practice')
                : t('Nuevo', 'Berria', 'New')}
        </small>
      </div>
      {speech && english ? (
        <Suspense fallback={<div className="lab-loading">✦</div>}>
          <Repeat
            id={id}
            l={l}
            p={p}
            update={earn ?? update}
            lang={lang}
            complete={complete}
            onFallback={
              complete
                ? () => {
                    setOfflineFallback(true);
                    mode(false);
                  }
                : undefined
            }
            stage={(talk, won) => (
              <Theatre id={id} v={[]} meta={[]} active={talk ? 1 : 0} hit={() => {}} won={won} label="Pip" />
            )}
          />
        </Suspense>
      ) : (
        <SessionView
          id={id}
          l={l}
          p={p}
          update={update}
          open={(k, n) => open(k, n, false)}
          lang={lang}
          complete={complete ? (next) => complete(next, offlineFallback) : undefined}
          earn={earn ? (next) => earn(next, offlineFallback) : undefined}
        />
      )}
      {!complete && (
        <footer>
          {english ? (
            <button onClick={() => open('ku')}>
              <FlaskConical size={16} />
              {labName(lang)}
            </button>
          ) : (
            <span>
              {t(
                '3 retos por sello del puerto',
                '3 erronka portuko zigilu bakoitzeko',
                '3 tasks per harbour stamp',
              )}
            </span>
          )}
          <b>★ {medals(book).length}/10</b>
        </footer>
      )}
    </Sheet>
  );
}
