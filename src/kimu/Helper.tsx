import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Footprints, Gamepad2, Lightbulb, ListChecks, Map as MapIcon, MessageCircleQuestion, Mic, Scissors, Search, Volume2, X } from 'lucide-react';
import { say } from '../grand/store';
import type { Text } from '../grand/logic/util';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { Kimu } from '../valley/Map';
import { translator } from '../valley/puzzles';
import { consult, example, lampNames, lessons, lost, type Answer } from './brain';
import { Sketch } from './Sketch';
import { kimu, useKimu } from './store';
import type { LampId } from '../aventura/lamps';
import './kimu.css';

const voices = { es: 'es-ES', eu: 'eu-ES', en: 'en-GB' } as const;
type Page = { at: 'home' } | { at: 'hint' } | { at: 'example'; lamp: LampId; n: number } | { at: 'lesson'; lamp: LampId } | { at: 'goal' } | { at: 'how' } | { at: 'found'; q: string; list: Answer[] };
interface Ear {
  lang: string;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  abort(): void;
}
/** Kimu's window: hints for what is on the screen, short lessons, and a place to ask anything. */
export default function Helper({ lang }: { lang: AppLanguage }) {
  const t = translator(lang),
    { topic } = useKimu();
  const [page, setPage] = useState<Page>({ at: 'home' }),
    [q, setQ] = useState(''),
    [shown, setShown] = useState(1),
    [mute, setMute] = useState(false),
    [ear, setEar] = useState(false);
  const box = useRef<HTMLElement>(null),
    top = useRef<HTMLDivElement>(null),
    hearing = useRef<Ear | null>(null);
  const Listen = typeof window === 'undefined' ? undefined : ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => Ear) | undefined;
  useEffect(() => {
    AudioManager.playKimuChirp();
    box.current?.focus({ preventScroll: true });
    // The world must not move while somebody is writing here.
    const keep = (e: KeyboardEvent) => {
      if (e.key === 'Escape') kimu.close();
      e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', keep, true);
    return () => {
      window.removeEventListener('keydown', keep, true);
      hearing.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  useEffect(() => {
    top.current?.scrollTo({ top: 0 });
  }, [page, shown]);
  const go = (p: Page) => {
    AudioManager.playUiClick();
    window.speechSynthesis?.cancel();
    setShown(1);
    setPage(p);
  };
  const sample = useMemo(() => (page.at === 'example' ? example(page.lamp, topic.level ?? 0, topic.text?.[lang], page.n, lang) : null), [page, lang]);
  function ask(text: string) {
    if (!text.trim()) return;
    go({ at: 'found', q: text.trim(), list: consult(text) });
  }
  function listen() {
    if (!Listen || ear) return hearing.current?.abort();
    const e = new Listen();
    e.lang = voices[lang];
    e.onresult = (r) => {
      const s = r.results[0][0].transcript;
      setQ(s);
      ask(s);
    };
    e.onend = e.onerror = () => setEar(false);
    hearing.current = e;
    setEar(true);
    try {
      e.start();
    } catch {
      setEar(false);
    }
  }
  const lamp = topic.lamp,
    lesson = page.at === 'lesson' ? lessons[page.lamp] : null;
  const line: Text | null =
    page.at === 'home'
      ? topic.text
        ? { es: '¿Se te resiste? Vamos a pensarlo juntos.', eu: 'Zaila egiten zaizu? Pentsa dezagun elkarrekin.', en: 'Is it tricky? Let’s think it through together.' }
        : { es: '¡Aquí estoy! ¿Qué necesitas?', eu: 'Hemen nago! Zer behar duzu?', en: 'Here I am! What do you need?' }
      : page.at === 'hint'
        ? (topic.hint ?? null)
        : page.at === 'goal'
          ? (topic.goal ?? null)
          : page.at === 'lesson'
            ? lesson!.what
            : page.at === 'example'
              ? { es: 'Mira cómo hago yo uno parecido.', eu: 'Begira nola egiten dudan nik antzeko bat.', en: 'Watch how I do one like it.' }
              : page.at === 'found' && !page.list.length
                ? lost
                : null;
  const speech = page.at === 'lesson' ? `${lesson!.what[lang]} ${lesson!.trick[lang]}` : page.at === 'example' ? [sample!.text[lang], ...sample!.steps.slice(0, shown).map((s) => s[lang])].join('. ') : page.at === 'found' && page.list.length ? page.list.map((a) => `${a.title[lang]}. ${a.text[lang]}`).join(' ') : page.at === 'how' ? topic.how!.map((h) => h[lang]).join('. ') : line?.[lang];
  const icons: Record<string, React.ReactNode> = { notebook: <BookOpen size={21} />, tales: <MapIcon size={21} />, missions: <ListChecks size={21} /> };
  return (
    <div className="km" data-testid="kimu-helper" onPointerDown={(e) => e.target === e.currentTarget && kimu.close()}>
      <section ref={box} tabIndex={-1} className="km-box" role="dialog" aria-label={t('Kimu te ayuda', 'Kimuk lagunduko dizu', 'Kimu helps you')}>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => kimu.close()} data-testid="km-close">
          <X size={22} />
        </button>
        <header>
          <span className="km-face">
            <Kimu />
          </span>
          <div className="km-say" aria-live="polite">
            {page.at === 'lesson' && <h2>{lampNames[page.lamp][lang]}</h2>}
            {page.at === 'found' && page.list.length > 0 && <h2>{page.q}</h2>}
            {page.at === 'how' && <h2>{t('Cómo se maneja', 'Nola erabiltzen den', 'How it works')}</h2>}
            {line && <p>{line[lang]}</p>}
          </div>
        </header>
        <div className="km-body" ref={top}>
          {page.at === 'home' && (
            <div className="km-list">
              {topic.hint && (
                <button onClick={() => go({ at: 'hint' })} data-testid="km-hint">
                  <Lightbulb size={21} /> {t('Dame una pista', 'Emadazu pista bat', 'Give me a hint')}
                </button>
              )}
              {topic.lamp && topic.text && (
                <button onClick={() => go({ at: 'example', lamp: topic.lamp!, n: 1 })} data-testid="km-example">
                  <MessageCircleQuestion size={21} /> {t('Enséñame uno parecido', 'Erakutsi antzeko bat', 'Show me one like it')}
                </button>
              )}
              {lamp && (
                <button onClick={() => go({ at: 'lesson', lamp })} data-testid="km-lesson">
                  <BookOpen size={21} /> {t('Explícamelo', 'Azaldu', 'Explain it')}
                  <small>{lampNames[lamp][lang]}</small>
                </button>
              )}
              {topic.lead && !topic.text && (
                <button
                  className="main"
                  onClick={() => {
                    kimu.close();
                    topic.lead!.go();
                  }}
                  data-testid="km-lead"
                >
                  <Footprints size={21} /> {topic.lead.label[lang]}
                </button>
              )}
              {topic.goal && !topic.text && (
                <button onClick={() => go({ at: 'goal' })} data-testid="km-goal">
                  <Compass size={21} /> {t('¿Qué tengo que hacer?', 'Zer egin behar dut?', 'What do I have to do?')}
                </button>
              )}
              {!!topic.how?.length && (
                <button onClick={() => go({ at: 'how' })} data-testid="km-how">
                  <Gamepad2 size={21} /> {t('¿Cómo se maneja?', 'Nola erabiltzen da?', 'How does it work?')}
                </button>
              )}
              {!topic.text &&
                topic.more?.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      kimu.close();
                      m.go();
                    }}
                    data-testid={'km-' + m.id}
                  >
                    {icons[m.id] ?? <BookOpen size={21} />} {m.label[lang]}
                  </button>
                ))}
            </div>
          )}
          {page.at === 'hint' && (
            <div className="km-list">
              {topic.lamp && (
                <button onClick={() => go({ at: 'example', lamp: topic.lamp!, n: 1 })} data-testid="km-example">
                  <MessageCircleQuestion size={21} /> {t('Enséñame uno parecido', 'Erakutsi antzeko bat', 'Show me one like it')}
                </button>
              )}
              {topic.drop && (
                <button
                  onClick={() => {
                    topic.drop!();
                    kimu.close();
                  }}
                  data-testid="km-drop"
                >
                  <Scissors size={21} /> {t('Quita una que no es', 'Kendu okerreko bat', 'Take a wrong one away')}
                </button>
              )}
            </div>
          )}
          {page.at === 'goal' && topic.lead && (
            <div className="km-list">
              <button
                className="main"
                onClick={() => {
                  kimu.close();
                  topic.lead!.go();
                }}
              >
                <Footprints size={21} /> {topic.lead.label[lang]}
              </button>
            </div>
          )}
          {page.at === 'how' && (
            <ul className="km-how">
              {topic.how!.map((h, i) => (
                <li key={i}>{h[lang]}</li>
              ))}
            </ul>
          )}
          {lesson && page.at === 'lesson' && (
            <>
              <Sketch draw={lesson.draw} lang={lang} />
              <p className="km-trick">
                <Lightbulb size={22} /> {lesson.trick[lang]}
              </p>
              {!['doinu', 'english', 'french'].includes(page.lamp) && (
                <div className="km-list">
                  <button onClick={() => go({ at: 'example', lamp: page.lamp, n: 2 })}>
                    <MessageCircleQuestion size={21} /> {t('Ver un ejemplo', 'Ikusi adibide bat', 'See an example')}
                  </button>
                </div>
              )}
            </>
          )}
          {page.at === 'example' && sample && (
            <div className="km-example">
              <b>{sample.text[lang]}</b>
              <ol>
                {sample.steps.slice(0, shown).map((s, i) => (
                  <li key={i}>{s[lang]}</li>
                ))}
              </ol>
              {shown > sample.steps.length && <strong data-testid="km-solved">→ {sample.options[sample.right][lang]}</strong>}
              <div className="km-list">
                {shown <= sample.steps.length ? (
                  <button className="main" onClick={() => (AudioManager.playUiClick(), setShown(shown + 1))} data-testid="km-next">
                    {shown < sample.steps.length ? t('¿Y después?', 'Eta gero?', 'And then?') : t('¿Y sale…?', 'Eta emaitza…?', 'And the answer…?')}
                  </button>
                ) : (
                  <>
                    {topic.text && (
                      <button className="main" onClick={() => kimu.close()} data-testid="km-mine">
                        {t('Ya lo tengo. Pruebo yo', 'Ulertu dut. Orain nik', 'Got it. My turn')}
                      </button>
                    )}
                    <button onClick={() => go({ at: 'example', lamp: page.lamp, n: page.n + 1 })}>{t('Otro ejemplo', 'Beste adibide bat', 'Another example')}</button>
                  </>
                )}
              </div>
            </div>
          )}
          {page.at === 'found' && (
            <div className="km-found">
              {page.list.map((a, i) => (
                <article key={i}>
                  <h3>{a.title[lang]}</h3>
                  <p>{a.text[lang]}</p>
                  {a.lamp && (
                    <button className="q-soft" onClick={() => go({ at: 'lesson', lamp: a.lamp! })}>
                      {t('Verlo con un dibujo', 'Marrazki batekin ikusi', 'See it with a picture')}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
        <footer>
          {page.at !== 'home' && (
            <button className="km-round" aria-label={t('Atrás', 'Atzera', 'Back')} onClick={() => go({ at: 'home' })} data-testid="km-back">
              <ArrowLeft size={22} />
            </button>
          )}
          {!mute && speech && (
            <button className="km-round" aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => setMute(!say(speech, voices[lang]))}>
              <Volume2 size={21} />
            </button>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              maxLength={80}
              enterKeyHint="search"
              autoComplete="off"
              placeholder={ear ? t('Te escucho…', 'Entzuten…', 'Listening…') : t('Pregúntame algo', 'Galdetu zerbait', 'Ask me something')}
              aria-label={t('Pregunta a Kimu', 'Galdetu Kimuri', 'Ask Kimu')}
              data-testid="km-ask"
            />
            {Listen && (
              <button type="button" className={'km-in' + (ear ? ' on' : '')} aria-label={t('Preguntar hablando', 'Hitz eginez galdetu', 'Ask by speaking')} onClick={listen}>
                <Mic size={20} />
              </button>
            )}
            <button className="km-in" aria-label={t('Buscar', 'Bilatu', 'Search')} disabled={!q.trim()} data-testid="km-search">
              <Search size={20} />
            </button>
          </form>
        </footer>
      </section>
    </div>
  );
}
