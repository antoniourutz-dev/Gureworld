import { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  LockKeyhole,
  ChevronLeft,
  ChevronRight,
  Map,
  Footprints,
  Music,
  Stars,
  Compass,
  BookOpen,
} from 'lucide-react';
import { Sheet, Kimu } from '../valley/Map';
import { translator, names } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, PedagogicalProgress as Progress } from '../types/world';
import { Sprite, Sea } from './Sprite';
import {
  islands,
  signal,
  tutor,
  unlock,
  namesakes,
  growth,
  pairs,
  type Assignment,
  type Island,
} from './progress';
import { tales, islandName } from './tales';
import './voyage.css';

type Props = {
  p: Progress;
  lang: AppLanguage;
  update: (p: Progress) => void;
  send: (task: Assignment) => void;
  close: () => void;
  atlas: () => void;
  visit: (id: Island) => void;
  music: boolean;
  toggle: () => void;
};
export default function Voyage({ p, lang, update, send, close, atlas, visit, music, toggle }: Props) {
  const t = translator(lang),
    v = p.voyage,
    n = v.chapter,
    story = tales(lang);
  const [found, setFound] = useState<number | null>(null);
  const [crew, pick] = useState<number | null>(null);
  const [code, setCode] = useState([0, 0]);
  const [feedback, tell] = useState(false);
  const at = crew ?? found ?? n,
    tale = story[at],
    home = islands[at];
  const labels = { ...names(lang), english: t('Inglés', 'Ingelesa', 'English') };
  const assignments = tutor(p),
    task = assignments[0];
  const title = islandName(lang);
  const reasons = {
    retry: t(
      'Se te resistió este reto. Lo retomamos juntos.',
      'Erronka hau zaila izan zen. Ekin diezaiogun elkarrekin.',
      'This was tricky last time. Let’s finish it together.',
    ),
    review: t(
      'Hoy toca recordar. Prueba sin mirar la pista.',
      'Gaur berrikusteko eguna da. Saiatu pistarik gabe.',
      'Time to review. Try without a hint.',
    ),
    support: t(
      'Usaste una pista. Practiquemos otra variante.',
      'Pista erabili zenuen. Probatu beste aldaera bat.',
      'You used a hint. Let’s try a new version.',
    ),
    advance: t(
      'Ya dominas la base. Subimos un nivel.',
      'Oinarria baduzu. Mailaz igoko gara.',
      'You have the basics. Let’s step up.',
    ),
    start: t(
      'Empecemos por el primer reto. Puedes pedir una pista.',
      'Hasi lehen erronkarekin. Pista eska dezakezu.',
      'Start with the first task. You can ask for a hint.',
    ),
    master: t(
      'Prueba a repetir el reto sin ayuda.',
      'Probatu erronka laguntzarik gabe.',
      'Try the challenge again without help.',
    ),
  };
  const heading = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.closest('dialog')?.scrollTo(0, 0);
  }, [crew, found, n, v.steps.length]);
  function attempt() {
    const correct = tale.dials.every((d, i) => d.solution === code[i]);
    update(unlock(p, n, correct));
    if (correct) {
      setFound(n);
      setCode([0, 0]);
      tell(false);
      AudioManager.playMelodySolved();
    } else {
      tell(true);
      AudioManager.playKimuChirp();
    }
  }
  const leave = () => {
    setFound(null);
    pick(null);
  };
  return (
    <Sheet title={title} className="vo" lang={lang} onClose={close}>
      <div className="vo-top" ref={heading}>
        <Compass size={23} />
        {title}
        <button
          className="vo-collection"
          aria-pressed={crew !== null}
          onClick={() => (crew === null ? pick(Math.min(n, 7)) : leave())}
        >
          <Stars size={17} />
          {t('Criaturas', 'Izakiak', 'Crew')} {n}/8
        </button>
      </div>
      <div className="vo-layout">
        <aside className={'vo-land ' + (v.ending === 'dawn' ? 'sun' : '')}>
          <Sea n={n} night={v.ending !== 'dawn'} />
          {at < 8 && (
            <div className="vo-mascot">
              <Sprite i={at} locked={crew !== null && at >= n} />
            </div>
          )}
          <div className="vo-word">
            {signal.split('').map((x, i) => (
              <b key={i} className={i < n ? 'got' : ''}>
                {i < n ? x : '·'}
              </b>
            ))}
          </div>
        </aside>
        <div className="vo-body">
          {crew !== null ? (
            <>
              <div className="vo-line">
                {t('Tu tripulación', 'Zure eskifaia', 'Your crew')} · {n}/8
              </div>
              <div className="vo-grid">
                {islands.map((key, i) => (
                  <button key={key} aria-pressed={crew === i} onClick={() => pick(i)}>
                    <Sprite i={i} locked={i >= n} />
                    {i < n ? namesakes[i] : <LockKeyhole size={15} />}
                  </button>
                ))}
              </div>
              <h2>
                {labels[home]} · {crew >= n ? '?' : namesakes[crew]}
              </h2>
              <div className="vo-level">
                {t('Crecimiento', 'Hazkundea', 'Growth')}
                {[1, 2, 3].map((i) => (
                  <i key={i} className={growth(p, home) >= i ? 'lit' : ''} />
                ))}{' '}
                {growth(p, home)}/3
              </div>
              <p>
                {crew < n
                  ? tale.reveal
                  : t(
                      'Rescata a esta criatura en el capítulo ',
                      'Salbatu izaki hau hurrengo atalean · ',
                      'Rescue this creature in chapter ',
                    ) +
                    (crew + 1)}
              </p>
              {crew < n && (
                <button
                  className="vo-main"
                  onClick={() => update({ ...p, voyage: { ...v, friend: v.friend === home ? null : home } })}
                >
                  {v.friend === home
                    ? t('Dejar descansar', 'Utzi atseden hartzen', 'Rest companion')
                    : t('Ven conmigo', 'Etorri nirekin', 'Travel with me')}
                </button>
              )}
              <button className="vo-sub" onClick={() => visit(home)}>
                <Footprints size={18} />
                {t('Visitar', 'Bisitatu', 'Visit')} · {labels[home]}
              </button>
              <button onClick={leave}>
                <ChevronLeft size={17} />
                {t('Historia', 'Istorioa', 'Story')}
              </button>
            </>
          ) : found !== null ? (
            <>
              <div className="vo-line">★ +50 XP · +10 {t('monedas', 'txanpon', 'coins')}</div>
              <h2>
                {namesakes[at]} {t('se une al viaje', 'zurekin dator', 'joins the crew')}
              </h2>
              <p>{tale.reveal}</p>
              <div className="vo-note">
                {t('Letra encontrada', 'Aurkitutako letra', 'Letter found')} · {signal[at]}　✦ {labels[home]}{' '}
                · {growth(p, home)}/3
              </div>
              <button className="vo-main" onClick={leave}>
                {n === 8 ? t('Despertar a Itsaso', 'Esnatu Itsaso', 'Wake Itsaso') : story[n].title}
                <ArrowRight size={19} />
              </button>
              <button className="vo-sub" onClick={() => visit(home)}>
                <Footprints size={17} />
                {t('Ver mi mundo en 3D', 'Ikusi nire mundua 3Dn', 'See my world in 3D')}
              </button>
            </>
          ) : n === 8 ? (
            <>
              <div className="vo-line">8/8 · ITSASOAK</div>
              <h2>{t('Un mar para Itsaso', 'Itsasorentzako itsasoa', 'An ocean for Itsaso')}</h2>
              <p>
                {v.ending === 'dawn'
                  ? t(
                      'Las crías siguen al sol. Al amanecer, la isla y su familia nadan hacia un nuevo hogar.',
                      'Kumeek eguzkiari jarraitu diote. Egunsentian, uhartea eta familia etxe berri batera doaz igerian.',
                      'The young follow the sun. At dawn, the island swims away with her family to a new home.',
                    )
                  : v.ending === 'stars'
                    ? t(
                        'Ocho estrellas guían a Itsaso. Cada noche las pequeñas dibujan en el agua un mapa del valle.',
                        'Zortzi izarrek gidatu dute Itsaso. Gauero kumeek ibarraren mapa marrazten dute uretan.',
                        'Eight stars guide Itsaso. Each night the little ones draw the valley in the water.',
                      )
                    : t(
                        'Las letras forman ITSASOAK, «los mares» en euskera. La familia espera tu señal. ¿Qué luz la guiará?',
                        'Letrek ITSASOAK osatu dute. Familia zure seinalearen zain dago. Zein argik gidatuko du?',
                        'The letters spell ITSASOAK, “the seas” in Basque. Which light will guide the family?',
                      )}
              </p>
              {(['dawn', 'stars'] as const).map((x) => (
                <button
                  key={x}
                  className={v.ending === x ? 'vo-main' : 'vo-sub'}
                  onClick={() => {
                    update({ ...p, voyage: { ...v, ending: x } });
                    AudioManager.playMelodySolved();
                  }}
                >
                  {x === 'dawn'
                    ? t('El amanecer', 'Egunsentia', 'Sunrise')
                    : t('Las estrellas', 'Izarrak', 'Starlight')}
                </button>
              ))}
              <button className="vo-sub" onClick={() => visit('english')}>
                <Footprints />
                English Harbour
              </button>
            </>
          ) : (
            <>
              <div className="vo-line">
                {n + 1}/8 · {namesakes[n]}　{pairs[n].map((i) => labels[i]).join(' + ')}
              </div>
              <h2>{tale.title}</h2>
              {task ? (
                <>
                  <p>{tale.tale}</p>
                  <div className="vo-tasks">
                    {[...v.steps, ...assignments.map((a) => a.subject)].map((s, i) => (
                      <span key={s}>
                        {v.steps.includes(s) ? <Check size={16} /> : i + 1} {labels[s]}
                      </span>
                    ))}
                    <LockKeyhole size={18} />
                  </div>
                  <div className="vo-tutor">
                    <Kimu />
                    <div>
                      <b>Kimu</b> · {reasons[task.reason]}
                    </div>
                  </div>
                  <button className="vo-main" onClick={() => send(task)}>
                    {task.subject === 'english'
                      ? t('Repite y gana', 'Errepikatu eta irabazi', 'Repeat and win')
                      : labels[task.subject]}{' '}
                    · {t('Reto', 'Erronka', 'Task')} {task.l + 1}
                    <ArrowRight size={18} />
                  </button>
                  {assignments[1] && (
                    <button className="vo-other" onClick={() => send(assignments[1])}>
                      {t('Empezar por', 'Hasi hemen', 'Start with')} {labels[assignments[1].subject]}{' '}
                      <ChevronRight size={15} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p>{tale.puzzle}</p>
                  <div className="vo-lock">
                    {tale.dials.map((d, i) => {
                      const change = (step: number) => {
                        tell(false);
                        setCode(
                          code.map((x, j) => (i === j ? (x + step + d.values.length) % d.values.length : x)),
                        );
                      };
                      return (
                        <div key={i}>
                          <label>{d.title}</label>
                          <div>
                            <button aria-label={'− ' + d.title} onClick={() => change(-1)}>
                              <ChevronLeft size={17} />
                            </button>
                            <output aria-live="polite">{d.values[code[i]]}</output>
                            <button aria-label={'+ ' + d.title} onClick={() => change(1)}>
                              <ChevronRight size={17} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {v.misses > 0 && (
                    <div className="vo-note" role="status">
                      {feedback && t('Aún no. ', 'Oraindik ez. ', 'Not yet. ')}
                      {tale.clue}{' '}
                      {v.misses > 1 &&
                        tale.dials[0].title + ' → ' + tale.dials[0].values[tale.dials[0].solution]}
                    </div>
                  )}
                  <button className="vo-main" onClick={attempt}>
                    <LockKeyhole size={19} />
                    {t('Abrir el cofre', 'Ireki kutxa', 'Unlock chest')}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
      <div className="vo-bottom">
        <button onClick={atlas}>
          <BookOpen size={16} />
          {t('Atlas clásico', 'Atlas klasikoa', 'Classic atlas')}
        </button>
        <button onClick={() => visit(islands[Math.min(7, n)])}>
          <Map size={16} />
          3D
        </button>
        <button onClick={toggle} aria-pressed={music}>
          <Music size={16} />
          {t('Música', 'Musika', 'Music')} · {music ? t('Sí', 'Bai', 'On') : t('No', 'Ez', 'Off')}
        </button>
      </div>
    </Sheet>
  );
}
