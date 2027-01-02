import { WorldCrest } from '../ui/WorldCrest';
import { MailDoor } from '../airmail/MailDoor';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Ear, HelpCircle, Lock, Mic, RotateCcw, Snail, Volume2, X } from 'lucide-react';
import { hand } from '../grand/store';
import { shuffle } from '../grand/logic/util';
import { useSpeech } from '../labs/useSpeech';
import { Stars } from '../quarter/Workshop';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { spotAt } from './plan';
import { phraseKey, enough, heard, hosts, matches, pieces, spotHints, spotNames, spots, talks, type Level } from './talks';
import { scoreSaid, scoreTalk, talkOpen } from './progress';
import { tellTalk } from './store';
import './talk.css';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
/** One mistake is free; then a star goes for every two. */
export const talkStars = (slips: number) => (slips <= 1 ? 3 : slips <= 3 ? 2 : 1);

/** A conversation in French: listen, answer with the pieces, and say it aloud if the device can hear. */
export function TalkPlay({ i, p, lang, rt, commit, close }: { i: number; p: P; lang: AppLanguage; rt: React.RefObject<WorldRuntimeState>; commit: Commit; close: () => void }) {
  const t = translator(lang),
    id = spots[i],
    f = p.french;
  const [level, setLevel] = useState<Level | null>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const [shown, setShown] = useState(false);
  const [tries, setTries] = useState(0);
  const [slips, setSlips] = useState(0);
  const [voice, setVoice] = useState<'' | 'good' | 'near'>('');
  const [off, setOff] = useState<number[]>([]);
  const [end, setEnd] = useState<{ stars: number; xp: number; coins: number } | null>(null);
  const [round, setRound] = useState(0);
  const go = useRef<HTMLButtonElement>(null);
  const talk = level === null ? null : talks[id][level],
    line = talk && at < 3 ? talk.lines[at] : null;
  const lineRef = useRef(line);
  lineRef.current = line;
  const speech = useSpeech(
    lang,
    (said) => {
      const now = lineRef.current;
      if (!now) return;
      const ok = heard(now, said) >= enough;
      setVoice(ok ? 'good' : 'near');
      if (!ok) return AudioManager.playError();
      AudioManager.playSuccess();
      commit((q) => scoreSaid(q, phraseKey(id, level!, at)));
      setRight(true);
      tellTalk({ mood: 'happy' });
    },
    'fr-FR',
  );
  const bits = useMemo(() => (line ? shuffle(Math.random, [...pieces(line), ...line.extra]) : []), [line, round]);
  const options = useMemo(() => (talk ? shuffle(Math.random, [0, 1, 2]) : []), [talk, round]);

  useEffect(() => {
    const s = spotAt[id],
      r = rt.current!,
      face = Math.atan2(s.host[0] - s.you[0], s.host[1] - s.you[1]);
    AudioManager.playDiscovery();
    r.hoverboardActive = false;
    // The camera looks from the square; the pupil stands to the left, so both faces are seen.
    const yaw = Math.atan2(-s.host[0], -s.host[1]),
      x = s.host[0] - Math.cos(yaw) * 2.1 + Math.sin(yaw) * 0.7,
      z = s.host[1] + Math.sin(yaw) * 2.1 + Math.cos(yaw) * 0.7;
    r.teleportQueue = { x, y: 0, z, yaw: Math.atan2(s.host[0] - x, s.host[1] - z) };
    r.shot = { x: s.host[0] - Math.cos(yaw) * 0.8, y: 1.9, z: s.host[1] + Math.sin(yaw) * 0.8, d: 6.8, yaw, pitch: 0.12 };
    tellTalk({ open: id, mood: '' });
    hand.pause = close;
    return () => {
      hand.pause = null;
      r.shot = null;
      r.teleportQueue = { x: s.you[0], y: 0, z: s.you[1], yaw: face };
      r.cameraYaw = face + Math.PI;
      r.talking = null;
      tellTalk({ open: null, mood: '' });
    };
  }, [id]);
  const tell = (slow = false) => {
    if (!line) return;
    tellTalk({ mood: 'talk' });
    if (id !== 'cafe') rt.current!.talking = 'french_' + id;
    speech.speak(line.hear, slow);
  };
  useEffect(() => {
    if (!line) return;
    const a = setTimeout(() => tell(), 450),
      b = setTimeout(() => (tellTalk({ mood: '' }), (rt.current!.talking = null)), 3600);
    return () => (clearTimeout(a), clearTimeout(b));
  }, [line, round]);
  useEffect(() => {
    if (right || end) go.current?.focus({ preventScroll: true });
  }, [right, end]);

  function fresh() {
    setPicked([]);
    setRight(false);
    setShown(false);
    setTries(0);
    setVoice('');
    setOff([]);
  }
  function start(l: Level) {
    AudioManager.playUiClick();
    setLevel(l);
    setAt(0);
    setSlips(0);
    setEnd(null);
    setRound((n) => n + 1);
    fresh();
  }
  function check() {
    if (!line || !picked.length) return;
    if (matches(line, picked.map((k) => bits[k]).join(' '))) {
      AudioManager.playSuccess();
      setRight(true);
      tellTalk({ mood: 'happy' });
      setTimeout(() => speech.speak(line.reply), 350);
      return;
    }
    AudioManager.playError();
    setTries(tries + 1);
    setSlips(slips + 1);
    if (tries >= 1) {
      // Model the answer, then require the learner to rebuild it.
      setPicked([]);
      setTimeout(() => speech.speak(line.reply), 350);
    }
  }
  function next() {
    speech.reset();
    fresh();
    tellTalk({ mood: '' });
    setAt(at + 1);
  }
  function answer(k: number) {
    if (k) {
      AudioManager.playError();
      setOff([...off, k]);
      return setSlips(slips + 1);
    }
    const stars = talkStars(slips),
      out = commit((q) => scoreTalk(q, id, level!, stars));
    AudioManager.playSuccess();
    tellTalk({ mood: 'happy' });
    setEnd({ stars, xp: out.xp, coins: out.coins });
  }
  const busy = speech.status !== 'ready';
  return (
    <div className="saber" data-testid="talk">
      <section className="saber-panel q-panel talk" role="dialog" aria-label={spotNames[id][lang]} style={{ '--c': '#3f6fe0' } as React.CSSProperties}>
        <div className="saber-identity"><WorldCrest id="french" /><h2>{spotNames[id][lang]}</h2></div>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
          <X size={22} />
        </button>
        {end ? (
          <div className="q-end">
            <Stars n={end.stars} size={44} />
            <p>{talk!.why[lang]}</p>
            <p className="q-pay">+{end.xp} XP · +{end.coins} {t('monedas', 'txanpon', 'coins')}</p>
            {level! < 2 && (
              <button ref={go} className="saber-go" onClick={() => start((level! + 1) as Level)} data-testid="talk-on">
                {t('Siguiente conversación', 'Hurrengo elkarrizketa', 'Next conversation')} <ArrowRight size={22} />
              </button>
            )}
            <button ref={level! < 2 ? undefined : go} className="q-soft" onClick={() => start(level!)}>
              {t('Repetirla', 'Errepikatu', 'Do it again')}
            </button>
          </div>
        ) : !talk ? (
          <>
            <p className="q-lead">{hosts[id]} · {spotHints[id][lang]}</p>
            <MailDoor id="french" lang={lang} p={p} update={next => commit(() => ({next}))} />
            {([0, 1, 2] as const).map((l) => (
              <button key={l} className="q-level" disabled={!talkOpen(f, id, l)} onClick={() => start(l)} data-testid={'talk-' + l}>
                <b>{talkOpen(f, id, l) ? l + 1 : <Lock size={18} />}</b>
                {[t('Para empezar', 'Hasteko', 'To start'), t('Un poco más', 'Pixka bat gehiago', 'A bit more'), t('Como en Francia', 'Frantzian bezala', 'Just like in France')][l]}
                <Stars n={f.talks[`${id}.${l}`] ?? 0} />
              </button>
            ))}
          </>
        ) : line ? (
          <>
            <div className="q-dots">{[0, 1, 2, 3].map((k) => <i key={k} className={k < at ? 'done' : k === at ? 'now' : ''} />)}</div>
            <div className="talk-hear">
              <p lang="fr" data-testid="talk-hear">{line.hear}</p>
              <button className="q-say" aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => tell()}><Volume2 size={20} /></button>
              <button className="q-say" aria-label={t('Más despacio', 'Polikiago', 'Slower')} onClick={() => tell(true)}><Snail size={20} /></button>
              <button className="q-say" aria-label={t('Qué significa', 'Zer esan nahi du', 'What it means')} aria-pressed={shown} onClick={() => setShown(!shown)}><HelpCircle size={20} /></button>
              {shown && <small>{line.means[lang]}</small>}
            </div>
            <p className="talk-want">{line.want[lang]}</p>
            <div className={'talk-line' + (right ? ' ok' : '')} lang="fr" data-testid="talk-line">
              {right ? line.reply : picked.length ? picked.map((k) => <button key={k} onClick={() => setPicked(picked.filter((x) => x !== k))}>{bits[k]}</button>) : <em>…</em>}
            </div>
            {!right && (
              <div className="talk-bits" lang="fr">
                {bits.map((w, k) => (
                  <button key={k} disabled={picked.includes(k)} data-testid="talk-bit" onClick={() => (AudioManager.playUiClick(), setPicked([...picked, k]))}>{w}</button>
                ))}
              </div>
            )}
            {right && <p className="talk-tip">{line.tip[lang]}</p>}
            {!right && tries > 0 && <div className="saber-note" role="status">
              {tries === 1 ? t('Revisa el orden y las palabras que sobran.', 'Berrikusi ordena eta soberako hitzak.', 'Check word order and look for extra words.')
                : <>{t('Vuelve a formar la respuesta', 'Osatu berriro erantzuna', 'Build the reply again')} · <strong lang="fr">{line.reply}</strong></>}
            </div>}
            {voice && <div className={'saber-note' + (voice === 'good' ? ' good' : '')} role="status">{voice === 'good' ? t('¡Te he entendido muy bien!', 'Oso ondo ulertu dizut!', 'I understood you very well!') : t('No te he entendido. Escucha y repite.', 'Ez dizut ulertu. Entzun eta errepikatu.', 'I did not catch that. Listen and repeat.')}</div>}
            {speech.note && !voice && <p className="talk-tip">{speech.note}</p>}
            <div className="talk-go">
              {right ? (
                <button ref={go} className="saber-go" onClick={next} data-testid="talk-next">{t('Seguir', 'Jarraitu', 'Continue')} <ArrowRight size={22} /></button>
              ) : (
                <button className="saber-go" disabled={!picked.length} onClick={check} data-testid="talk-check"><Check size={22} strokeWidth={3} /> {t('Responder', 'Erantzun', 'Answer')}</button>
              )}
              {speech.recognition && (
                <button className={'talk-mic' + (speech.status === 'listening' ? ' on' : '')} disabled={busy && speech.status !== 'listening'} aria-label={t('Decirlo en voz alta', 'Ozen esan', 'Say it aloud')} onClick={() => (setVoice(''), speech.status === 'listening' ? speech.stop() : speech.listen())}>
                  {speech.status === 'listening' ? <Ear size={24} /> : <Mic size={24} />}
                </button>
              )}
              {right && !speech.recognition && speech.canRecord && (
                <button className={'talk-mic' + (speech.status === 'recording' ? ' on' : '')} aria-label={t('Grabarme y escucharme', 'Nire burua grabatu eta entzun', 'Record and hear myself')} onClick={() => (speech.status === 'recording' ? speech.stop() : void speech.record())}>
                  <Mic size={24} />
                </button>
              )}
            </div>
            {speech.audio && <audio controls src={speech.audio} />}
          </>
        ) : (
          <>
            <div className="q-dots">{[0, 1, 2, 3].map((k) => <i key={k} className={k < 3 ? 'done' : 'now'} />)}</div>
            <p className="q-ask">{talk.ask[lang]}</p>
            <div className="q-options">
              {options.map((k) => (
                <button key={k} disabled={off.includes(k)} data-testid={'talk-option-' + k} onClick={() => answer(k)}>{talk.options[k][lang]}</button>
              ))}
            </div>
            <button className="q-soft" onClick={() => start(level!)}><RotateCcw size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> {t('Volver a escuchar todo', 'Dena berriro entzun', 'Hear it all again')}</button>
          </>
        )}
      </section>
    </div>
  );
}
