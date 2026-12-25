import { useEffect, useRef, useState } from 'react';
import { Ear, Loader2, Music2, Play, Square, Volume2, X } from 'lucide-react';
import { say } from '../grand/store';
import { shuffle } from '../grand/logic/util';
import { voices } from '../saber/Panel';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import { load, nowPlaying, perform, pluck, silence } from './music/band';
import { cards, instrumentIds, padNotes, pieceById, pieces, tunes, type InstrumentId, type Piece, type VoiceId } from './music/pieces';
import { hear, scoreTune } from './progress';
import { quarter, tellQuarter, useQuarter } from './store';
import { Stars } from './Workshop';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
const solfa = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do', 're', 'mi'];
const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E'];
const padColors = ['#e8412f', '#f0872c', '#f2b91f', '#6fb43a', '#1fa58a', '#2f8fe6', '#8a55d0', '#e8412f', '#f0872c', '#f2b91f'];
export const voiceName = (v: VoiceId, lang: AppLanguage) => (v in cards ? cards[v as InstrumentId].name[lang] : { bass: { es: 'Bajo', eu: 'Baxua', en: 'Bass' }, drums: { es: 'Batería', eu: 'Bateria', en: 'Drums' }, synth: { es: 'Sintetizador', eu: 'Sintetizagailua', en: 'Synth' }, pad: { es: 'Sinte suave', eu: 'Sinte leuna', en: 'Soft synth' } }[v as 'bass'][lang]);
const noSound = (lang: AppLanguage) => translator(lang)('El sonido está apagado. Enciéndelo en Ajustes.', 'Soinua itzalita dago. Piztu Ezarpenetan.', 'Sound is off. Turn it on in Settings.');

export function InstrumentPanel({ by, p, lang, commit, close }: { by: InstrumentId; p: P; lang: AppLanguage; commit: Commit; close: () => void }) {
  const t = translator(lang),
    card = cards[by];
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tune, setTune] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [demo, setDemo] = useState(false);
  const [won, setWon] = useState<{ stars: number; xp: number; coins: number } | null>(null);
  const timers = useRef<number[]>([]);
  const song = tune === null ? null : tunes[tune];
  useEffect(() => {
    silence();
    tellQuarter({ playing: null });
    if (!AudioManager.getSharedContext()) return setFailed(true);
    let here = true;
    load(by).then(() => here && setReady(true), () => here && setFailed(true));
    return () => {
      here = false;
      timers.current.forEach(clearTimeout);
    };
  }, [by]);
  function flash(k: number, ms = 220) {
    setLit(k);
    timers.current.push(window.setTimeout(() => setLit((x) => (x === k ? null : x)), ms));
  }
  function press(k: number) {
    if (demo) return;
    void pluck(by, card.low + padNotes[k]);
    flash(k);
    if (!song || won) return;
    if (song.notes[step][0] !== k) return setMiss(miss + 1);
    if (step + 1 < song.notes.length) return setStep(step + 1);
    const stars = miss <= 1 ? 3 : miss <= 5 ? 2 : 1,
      out = commit((p) => scoreTune(p, `${by}_${song.id}`, stars));
    setWon({ stars, xp: out.xp, coins: out.coins });
    timers.current.push(window.setTimeout(() => AudioManager.playSuccess(), 500));
  }
  function choose(i: number | null) {
    timers.current.forEach(clearTimeout);
    setDemo(false);
    setLit(null);
    setTune(i);
    setStep(0);
    setMiss(0);
    setWon(null);
  }
  function listen() {
    if (!song || demo) return;
    setDemo(true);
    let at = 0;
    song.notes.forEach(([k, d]) => {
      timers.current.push(window.setTimeout(() => (void pluck(by, card.low + padNotes[k], d * 0.45), flash(k, d * 380)), at));
      at += d * 450;
    });
    timers.current.push(window.setTimeout(() => setDemo(false), at));
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key === '0' ? 9 : /^[1-9]$/.test(e.key) ? +e.key - 1 : -1;
      if (k < 0 || e.repeat) return;
      e.preventDefault();
      press(k);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const next = song && !won && !demo ? song.notes[step][0] : null;
  return (
    <section className="saber-panel q-panel" role="dialog" aria-label={card.name[lang]} style={{ '--c': '#f0872c' } as React.CSSProperties} data-testid="instrument">
      <h2>{card.name[lang]}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      {failed ? <p className="q-lead">{AudioManager.getSharedContext() ? t('No se han podido cargar los sonidos. Cierra y vuelve a abrir.', 'Ezin izan dira soinuak kargatu. Itxi eta ireki berriro.', 'The sounds could not be loaded. Close and open again.') : noSound(lang)}</p> : !ready ? <p className="q-lead q-load"><Loader2 size={22} />{t('Afinando…', 'Afinatzen…', 'Tuning up…')}</p> : (
        <>
          <div className="q-pads">
            {padNotes.map((_, k) => (
              <button key={k} className={(lit === k ? 'lit' : '') + (next === k ? ' next' : '')} style={{ '--p': padColors[k] } as React.CSSProperties} onPointerDown={(e) => (e.preventDefault(), press(k))} onClick={(e) => e.detail === 0 && press(k)} data-testid={'pad-' + k} data-next={next === k || undefined}>
                {(lang === 'en' ? letters : solfa)[k]}
              </button>
            ))}
          </div>
          {song ? (
            won ? (
              <div className="q-end">
                <Stars n={won.stars} size={38} />
                <p className="q-pay">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')}</p>
                <button className="saber-go" onClick={() => choose(null)} data-testid="tune-done">{t('Otra canción', 'Beste abesti bat', 'Another tune')}</button>
              </div>
            ) : (
              <>
                <p className="q-lead">{demo ? t('Escucha…', 'Entzun…', 'Listen…') : t('Toca la nota que brilla.', 'Jo distira egiten duen nota.', 'Play the note that glows.')}</p>
                <div className="q-track" role="img" aria-label={`${step}/${song.notes.length}`}><i style={{ width: (step / song.notes.length) * 100 + '%' }} /></div>
                <div className="q-row">
                  <button className="q-soft" onClick={listen} disabled={demo}>{t('Escucharla antes', 'Lehenago entzun', 'Hear it first')}</button>
                  <button className="q-soft" onClick={() => choose(null)}>{t('Tocar libre', 'Libre jo', 'Play freely')}</button>
                </div>
              </>
            )
          ) : (
            <div className="q-tunes">
              {tunes.map((x, i) => (
                <button key={x.id} onClick={() => choose(i)} data-testid={'tune-' + x.id}>
                  <Music2 size={19} />
                  {x.name[lang]}
                  <Stars n={p.quarters.music.tunes[`${by}_${x.id}`] ?? 0} size={16} />
                </button>
              ))}
            </div>
          )}
        </>
      )}
      <p className="q-facts">
        <b>{t('Familia', 'Familia', 'Family')}: {card.family[lang]}.</b> {card.how[lang]} {card.know[lang]}{' '}
        <button className="q-inline" aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => say(card.how[lang] + ' ' + card.know[lang], voices[lang])}><Volume2 size={18} /></button>
      </p>
    </section>
  );
}
const rounds = 6;
export function StagePanel({ p, lang, commit, close }: { p: P; lang: AppLanguage; commit: Commit; close: () => void }) {
  const t = translator(lang),
    heard = p.quarters.music.heard,
    playing = useQuarter().playing;
  const [open, setOpen] = useState<Piece | null>(() => pieceById(playing ?? '') ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [off, setOff] = useState<number[]>([]);
  const [k, setK] = useState(0);
  const [prize, setPrize] = useState<string | null>(null);
  // Ear game
  const [ear, setEar] = useState<{ n: number; right: number; who: InstrumentId; options: InstrumentId[]; said: InstrumentId | null; done?: { stars: number; xp: number; coins: number } } | null>(null);
  const alive = useRef(true);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
    };
  }, []);
  useEffect(() => {
    if (!playing) return setK(0);
    const id = window.setInterval(() => setK(nowPlaying()?.at() ?? 0), 200);
    return () => clearInterval(id);
  }, [playing]);
  async function play(piece: Piece) {
    if (!AudioManager.getSharedContext()) return setError(noSound(lang));
    setError('');
    setBusy(true);
    setOff([]);
    setPrize(null);
    // It keeps playing when the panel is closed, so the end is noted here and not in the panel.
    const run = await perform(piece, {
      done: () => {
        if (quarter().playing === piece.id) tellQuarter({ playing: null });
        const out = commit((p) => hear(p, piece.id));
        if (alive.current && out.fresh) setPrize(piece.id);
      },
    }).catch(() => null);
    if (alive.current) setBusy(false);
    if (!run) return alive.current && setError(t('No se ha podido cargar la música. Prueba otra vez.', 'Ezin izan da musika kargatu. Saiatu berriro.', 'The music could not be loaded. Try again.'));
    tellQuarter({ playing: piece.id });
  }
  const stop = () => (silence(), tellQuarter({ playing: null }));
  function melody(who: InstrumentId) {
    let at = 0;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    tunes[Math.floor(Math.random() * tunes.length)].notes.slice(0, 7).forEach(([n, d]) => {
      timers.current.push(window.setTimeout(() => void pluck(who, cards[who].low + padNotes[n], d * 0.4), at));
      at += d * 390;
    });
  }
  function round(n: number, right: number, last?: InstrumentId) {
    const who = shuffle(Math.random, instrumentIds.filter((x) => x !== last))[0],
      options = shuffle(Math.random, [who, ...shuffle(Math.random, instrumentIds.filter((x) => x !== who)).slice(0, 3)]);
    setEar({ n, right, who, options, said: null });
    void load(who).then(() => alive.current && melody(who), () => alive.current && (setEar(null), setError(t('No se ha podido cargar el sonido.', 'Ezin izan da soinua kargatu.', 'The sound could not be loaded.'))));
  }
  function guess(x: InstrumentId) {
    if (!ear || ear.said) return;
    const good = x === ear.who,
      right = ear.right + +good;
    good ? AudioManager.playSuccess() : AudioManager.playError();
    setEar({ ...ear, said: x, right });
    timers.current.push(window.setTimeout(() => {
      if (ear.n + 1 < rounds) return round(ear.n + 1, right, ear.who);
      const stars = right === rounds ? 3 : right >= 5 ? 2 : right >= 3 ? 1 : 0,
        out = commit((p) => scoreTune(p, 'oido', stars));
      setEar({ ...ear, right, said: x, done: { stars, xp: out.xp, coins: out.coins } });
    }, good ? 1300 : 2300));
  }
  const title = t('El escenario', 'Oholtza', 'The stage');
  return (
    <section className="saber-panel q-panel" role="dialog" aria-label={title} style={{ '--c': '#f0872c' } as React.CSSProperties} data-testid="stage">
      <h2>{ear ? t('¿Quién toca?', 'Nork jotzen du?', 'Who is playing?') : (open?.title[lang] ?? title)}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      {error && <p className="saber-note" role="alert">{error}</p>}
      {ear ? (
        ear.done ? (
          <div className="q-end">
            <Stars n={ear.done.stars} size={42} />
            <p>{t(`Has reconocido ${ear.right} de ${rounds}.`, `${rounds}tik ${ear.right} ezagutu dituzu.`, `You recognised ${ear.right} of ${rounds}.`)}</p>
            <p className="q-pay">+{ear.done.xp} XP · +{ear.done.coins} {t('monedas', 'txanpon', 'coins')}</p>
            <button className="saber-go" onClick={() => setEar(null)}>{t('Volver al concierto', 'Kontzertura itzuli', 'Back to the concert')}</button>
          </div>
        ) : (
          <>
            <div className="q-dots" role="img" aria-label={`${ear.n + 1}/${rounds}`}>
              {Array.from({ length: rounds }, (_, i) => <i key={i} className={i < ear.n ? 'done' : i === ear.n ? 'now' : ''} />)}
            </div>
            <button className="q-play" onClick={() => melody(ear.who)}><Ear size={24} />{t('Escuchar otra vez', 'Berriro entzun', 'Hear it again')}</button>
            <div className="q-options" data-who={import.meta.env.DEV ? ear.who : undefined} data-testid="ear">
              {ear.options.map((x) => (
                <button key={x} disabled={!!ear.said && x !== ear.who} className={ear.said && x === ear.who ? 'yes' : ''} onClick={() => guess(x)} data-testid={'ear-' + x}>{cards[x].name[lang]}</button>
              ))}
            </div>
          </>
        )
      ) : open ? (
        <>
          <p className="q-lead">{open.by} · {open.year} · {open.style[lang]}</p>
          <div className="q-track" role="img" aria-label={Math.round(k * 100) + ' %'}><i style={{ width: k * 100 + '%', background: open.color }} /></div>
          {playing === open.id ? (
            <button className="saber-go" onClick={stop} data-testid="music-stop"><Square size={18} fill="currentColor" /> {t('Parar', 'Gelditu', 'Stop')}</button>
          ) : (
            <button className="saber-go" onClick={() => play(open)} disabled={busy} data-testid="music-play">{busy ? <Loader2 size={20} className="q-spin" /> : <Play size={20} fill="currentColor" />} {busy ? t('Afinando…', 'Afinatzen…', 'Tuning up…') : t('Escuchar', 'Entzun', 'Listen')}</button>
          )}
          {prize === open.id && <p className="q-pay" role="status">{t('¡La has escuchado entera! +15 XP y +4 monedas', 'Osorik entzun duzu! +15 XP eta +4 txanpon', 'You heard it all! +15 XP and +4 coins')}</p>}
          {open.tracks.length > 1 && (
            <>
              <p className="q-facts">{t('Quita y pon músicos para oír qué hace cada uno:', 'Kendu eta jarri musikariak bakoitzak zer egiten duen entzuteko:', 'Take players out and in to hear what each one does:')}</p>
              <div className="q-mixer">
                {open.tracks.map((x, i) => (
                  <button key={x.by} aria-pressed={!off.includes(i)} disabled={playing !== open.id} data-testid={'mix-' + i} onClick={() => {
                    const gone = !off.includes(i);
                    nowPlaying()?.mute(i, gone);
                    setOff(gone ? [...off, i] : off.filter((o) => o !== i));
                  }}>{voiceName(x.by, lang)}</button>
                ))}
              </div>
            </>
          )}
          <p className="q-facts">{open.fact[lang]}</p>
          <button className="q-soft" onClick={() => setOpen(null)} data-testid="music-list">{t('Ver todas las piezas', 'Pieza guztiak ikusi', 'See every piece')}</button>
        </>
      ) : (
        <>
          <button className="q-play" onClick={() => (stop(), AudioManager.getSharedContext() ? round(0, 0) : setError(noSound(lang)))} data-testid="ear-start">
            <Ear size={24} />
            <span>{t('Reto: ¿quién toca?', 'Erronka: nork jotzen du?', 'Challenge: who is playing?')}</span>
            <Stars n={p.quarters.music.tunes.oido ?? 0} size={17} />
          </button>
          <div className="q-songs">
            {pieces.map((x) => (
              <button key={x.id} onClick={() => (setOpen(x), playing === x.id || void play(x))} data-testid={'piece-' + x.id}>
                <i style={{ background: x.color }}>{playing === x.id ? <Volume2 size={18} /> : <Play size={16} fill="currentColor" />}</i>
                <span>
                  {x.title[lang]}
                  <small>{x.by === 'Gureworld' ? x.style[lang] : `${x.by} · ${x.year}`}</small>
                </span>
                {heard.includes(x.id) && <b aria-label={t('Escuchada', 'Entzunda', 'Heard')}>✓</b>}
              </button>
            ))}
          </div>
          <p className="q-facts">{t('Instrumentos reales grabados. Autor de las muestras: N. P. Brosowsky (tonejs-instruments), CC BY 3.0. Las obras clásicas son de dominio público.', 'Grabatutako benetako musika-tresnak. Laginen egilea: N. P. Brosowsky (tonejs-instruments), CC BY 3.0. Lan klasikoak jabari publikokoak dira.', 'Recordings of real instruments. Samples by N. P. Brosowsky (tonejs-instruments), CC BY 3.0. The classical works are in the public domain.')}</p>
        </>
      )}
    </section>
  );
}
/** While walking about with the music on. */
export function NowPlaying({ lang, id }: { lang: AppLanguage; id: string }) {
  const x = pieceById(id);
  if (!x) return null;
  return (
    <button className="q-now" onClick={() => (silence(), tellQuarter({ playing: null }))} aria-label={translator(lang)('Parar la música', 'Gelditu musika', 'Stop the music')} data-testid="now-playing">
      <Music2 size={18} />
      <span>{x.title[lang]}</span>
      <X size={17} />
    </button>
  );
}
