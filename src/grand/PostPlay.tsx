import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Check, Lightbulb, MailOpen, Pause, Play, RotateCcw, X } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import { getPortalSignCopy } from '../systems/i18n';
import type { AppLanguage } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { placeIds, places, trails, type PlaceId } from '../world/villagePlan';
import './grand.css';
import { cell, pay, postRound, timeFor, type Letter } from './logic/post';
import type { Grand, PostResult } from './progress';
import { hand } from './store';
import { postTitle } from './titles';

const ring = 3.4;
export const doorstep = (id: PlaceId) => places[id].at(5.2);
const sentence = (s: string) => s[0] + s.slice(1).toLowerCase();
const placeName = (id: PlaceId, lang: AppLanguage) => (id === 'english' ? 'English Harbour' : id === 'french' ? 'Français' : sentence(getPortalSignCopy(id, lang).title));
type Shown = { n: number; good: boolean; text: string } | null;

/** North-up map with squared-paper coordinates. The player finds the way; nothing points at the answer. */
function Chart({ x, z, yaw, lang }: { x: number; z: number; yaw: number; lang: AppLanguage }) {
  const lines = Array.from({ length: 13 }, (_, i) => (i - 6) * 20);
  return (
    <svg viewBox="-142 -142 284 284" className="post-chart" aria-hidden="true">
      <rect x="-142" y="-142" width="284" height="284" rx="22" fill="#cfe8b4" />
      <rect x="71" y="-142" width="14" height="284" fill="#7cc7e0" />
      {lines.map((l) => (
        <g key={l} stroke={l ? '#ffffffa8' : '#17324b'} strokeWidth={l ? 1 : 2.4}>
          <line x1={l} x2={l} y1="-142" y2="142" />
          <line y1={l} y2={l} x1="-142" x2="142" />
        </g>
      ))}
      {trails.map((t) => (
        <line key={t.id} x1={t.from[0]} y1={t.from[1]} x2={t.to[0]} y2={t.to[1]} stroke="#b98f5a" strokeWidth="5" strokeLinecap="round" />
      ))}
      {[-100, -50, 50, 100].map((v) => (
        <g key={v} fontSize="14" fontWeight="800" fill="#17324b" textAnchor="middle">
          <text x={v} y="-4">{v / 10}</text>
          <text x="-10" y={v + 5}>{-v / 10}</text>
        </g>
      ))}
      {placeIds.map((id) => (
        <g key={id}>
          <circle cx={places[id].x} cy={places[id].z} r="8" fill={places[id].color} stroke="#fff" strokeWidth="3" />
          <text x={Math.max(-104, Math.min(id === 'french' ? 106 : 100, places[id].x + (id === 'french' ? 8 : 0)))} y={places[id].z + (id === 'bira' || id === 'doinu' || id === 'historia' || id === 'french' ? -14 : 25)} textAnchor="middle" fontSize="17" fontWeight="900" fill="#17324b" stroke="#ffffffcc" strokeWidth="4" paintOrder="stroke">
            {placeName(id, lang).split(' ')[0]}
          </text>
        </g>
      ))}
      <g transform={`translate(${x} ${z}) rotate(${180 - (yaw * 180) / Math.PI})`}>
        <path d="M0 -15 L10 11 L0 5 L-10 11 Z" fill="#e2403a" stroke="#fff" strokeWidth="3" />
      </g>
      <text x="126" y="-120" textAnchor="middle" fontSize="20" fontWeight="900" fill="#17324b">N</text>
    </svg>
  );
}

/** Letters whose address is a question. Works out subjects, bearings and coordinates on the move. */
export function PostPlay({ grand, lang, rt, touch, lock, leave, score }: {
  grand: Grand;
  lang: AppLanguage;
  rt: React.MutableRefObject<WorldRuntimeState>;
  touch: boolean;
  lock: (v: boolean) => void;
  leave: () => void;
  score: (r: PostResult) => { xp: number; coins: number; record: boolean };
}) {
  const t = translator(lang);
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>('intro');
  const [paused, setPaused] = useState(false);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [n, setN] = useState(0);
  const [note, setNote] = useState<Shown>(null);
  const [me, setMe] = useState({ x: 0, z: 0, yaw: 0, left: 0 });
  const [prize, setPrize] = useState<{ xp: number; coins: number; record: boolean } | null>(null);
  const s = useRef({ left: 0, wrong: 0, on: '' as PlaceId | '', total: 0, missed: new Set<string>(), solved: new Set<string>(), hold: false });
  const letter = letters[n];
  const running = phase === 'play' && !paused;

  /** The handover runs on a timer, so it cannot be paused halfway. */
  const pause = () => setPaused((p) => phase === 'play' && !s.current.hold && !p);
  function start() {
    const list = postRound(grand.post.misses, Math.random);
    const r = rt.current;
    r.teleportQueue = { x: 0, y: 0.1, z: 9.2, yaw: Math.PI };
    r.cameraDistance = 9;
    r.cameraPitch = 0.3;
    r.hoverboardActive = true;
    s.current = { left: timeFor(0, 0, list[0].to), wrong: 0, on: '', total: 0, missed: new Set(), solved: new Set(), hold: false };
    setLetters(list);
    setN(0);
    setNote(null);
    setPrize(null);
    setPhase('play');
    AudioManager.playDiscovery();
  }
  useEffect(() => {
    lock(!running);
    return () => lock(false);
  }, [running, lock]);
  useEffect(() => {
    hand.pause = pause;
    return () => {
      hand.pause = null;
    };
  }, [phase]);
  useEffect(() => {
    if (!running || !letter) return;
    let last = performance.now();
    const waits: number[] = [];
    const id = window.setInterval(() => {
      const now = performance.now(),
        r = rt.current,
        q = s.current,
        p = r.playerPos;
      if (!q.hold) q.left -= (now - last) / 1000;
      last = now;
      setMe({ x: p.x, z: p.z, yaw: r.playerYaw, left: q.left });
      if (q.hold || r.teleportQueue) return;
      const here = placeIds.find((k) => {
        const [x, , z] = doorstep(k);
        return Math.hypot(p.x - x, p.z - z) < ring;
      });
      if (here === (q.on || undefined)) return;
      q.on = here ?? '';
      if (!here) return;
      if (here !== letter.to) {
        q.wrong++;
        if (letter.kind === 'clue') q.missed.add(letter.id);
        AudioManager.playError();
        const [a, b] = cell(places[here].x, places[here].z);
        const name = placeName(here, lang);
        setNote({
          n: now,
          good: false,
          text:
            letter.kind === 'grid'
              ? t(`Esto es la casilla (${a}, ${b}). Mira tu mapa y corrige.`, `Hau (${a}, ${b}) laukia da. Begiratu mapa eta zuzendu.`, `This is square (${a}, ${b}). Check your map and correct your course.`)
              : t(`Esta carta no es para ${name}. Vuelve a leerla.`, `Gutun hau ez da ${name} lekurako. Irakurri berriro.`, `This letter is not for ${name}. Read it again.`),
        });
        return;
      }
      q.hold = true;
      if (!q.wrong) q.solved.add(letter.id);
      q.total += pay(q.left, q.wrong);
      r.emoteTimer = 1.6;
      r.kimuCelebrateTimer = 2;
      r.fxQueue.push({ x: p.x, y: 1.4, z: p.z, color: places[here].color, kind: 'star' }, { x: p.x, y: 0.5, z: p.z, color: '#ffe066', kind: 'ring' });
      AudioManager.playSuccess();
      setNote({ n: now, good: true, text: letter.why[lang] });
      waits.push(
        window.setTimeout(() => {
          const next = letters[n + 1];
          q.hold = false;
          if (!next) {
            const all = { score: q.total, stamps: letters.map((l) => l.to), missed: [...q.missed], solved: [...q.solved] };
            setPrize(score(all));
            setPhase('end');
            return;
          }
          q.left = timeFor(p.x, p.z, next.to);
          q.wrong = 0;
          setN(n + 1);
        }, 3200),
      );
    }, 90);
    return () => {
      clearInterval(id);
      waits.forEach(clearTimeout);
    };
  }, [running, n, letters]);
  const [cx, cz] = cell(me.x, me.z);
  const stamps = useMemo(() => new Set(grand.post.stamps), [grand.post.stamps]);
  const album = (
    <div className="post-album" aria-label={t('Sellos', 'Zigiluak', 'Stamps')}>
      {placeIds.map((id) => (
        <span key={id} className={stamps.has(id) ? 'on' : ''} style={{ '--c': places[id].color } as React.CSSProperties}>
          {placeName(id, lang).split(' ')[0]}
        </span>
      ))}
    </div>
  );
  return (
    <div className="grand" data-testid="post-play">
      {phase === 'play' && letter && (
        <>
          <div className="grand-top">
            <button className="grand-round" aria-label={t('Pausa', 'Pausa', 'Pause')} onClick={pause}>
              <Pause size={22} />
            </button>
            <div className="grand-ask post">
              <div className="grand-steps" role="img" aria-label={`${n + 1}/${letters.length}`}>
                {letters.map((_, i) => (
                  <i key={i} className={i < n ? 'done' : i === n ? 'now' : ''} />
                ))}
              </div>
              <p data-testid="post-letter" aria-live="polite">{letter.text[lang]}</p>
            </div>
            <div className={'grand-now time' + (me.left < 8 ? ' low' : '')}>{Math.max(0, Math.ceil(me.left))}</div>
          </div>
          <div className="post-map">
            <Chart {...me} lang={lang} />
            <b data-testid="post-cell">
              <ArrowUp size={16} style={{ rotate: `${180 - (me.yaw * 180) / Math.PI}deg` }} />
              {t('Tu casilla', 'Zure laukia', 'Your square')} ({cx}, {cz})
            </b>
          </div>
          {note && (
            <div key={note.n} className={'grand-note ' + (note.good ? 'good' : 'bad')} role="status">
              {note.good ? <Check size={22} /> : <Lightbulb size={22} />}
              <span>{note.text}</span>
            </div>
          )}
          {touch && !paused && <MobileControls language={lang} runtimeRef={rt} hasInteractable={false} onInteract={() => {}} />}
        </>
      )}
      {(phase !== 'play' || paused) && (
        <div className="grand-back dim">
          <section className="grand-card" role="dialog" aria-label={postTitle[lang]}>
            <button className="grand-round close" aria-label={t('Salir', 'Irten', 'Exit')} onClick={leave} data-testid="grand-leave">
              <X size={22} />
            </button>
            {phase === 'play' ? (
              <>
                <h2>{t('En pausa', 'Pausan', 'Paused')}</h2>
                <button className="grand-go" onClick={() => setPaused(false)}>
                  <Play size={24} /> {t('Seguir repartiendo', 'Jarraitu banatzen', 'Keep delivering')}
                </button>
              </>
            ) : phase === 'end' ? (
              <>
                <h2>{t('¡Reparto completo!', 'Banaketa osatuta!', 'All delivered!')}</h2>
                <strong className="post-score">{s.current.total}</strong>
                {prize && (
                  <p className="grand-prize">
                    {prize.record && t('¡Nuevo récord! ', 'Errekor berria! ', 'New record! ')}+{prize.xp} XP · +{prize.coins} {t('monedas', 'txanpon', 'coins')}
                  </p>
                )}
                {album}
                <button className="grand-go" onClick={start}>
                  <RotateCcw size={22} /> {t('Otro reparto', 'Beste banaketa bat', 'Another round')}
                </button>
                <button className="grand-soft" onClick={leave}>
                  {t('Volver al valle', 'Itzuli haranera', 'Back to the valley')}
                </button>
              </>
            ) : (
              <>
                <h2>{postTitle[lang]}</h2>
                <p>{t('Reparte cuatro cartas con tu vehículo. Cada dirección es un acertijo, un rumbo o una coordenada. Piensa a qué mundo va y entrégala en su puerta.', 'Banatu lau gutun zure ibilgailuarekin. Helbide bakoitza asmakizun bat, norabide bat edo koordenatu bat da. Pentsatu zein mundutara doan eta eman atean.', 'Deliver four letters with your vehicle. Each address is a riddle, a bearing or a coordinate. Work out which world it belongs to and take it to the door.')}</p>
                <div className="post-intro">{album}</div>
                <button className="grand-go" onClick={start} data-testid="post-start">
                  <MailOpen size={24} /> {t('Empezar el reparto', 'Hasi banaketa', 'Start the round')}
                </button>
                {grand.post.best > 0 && <p className="grand-hint">{t('Tu récord', 'Zure errekorra', 'Your record')}: {grand.post.best}</p>}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
