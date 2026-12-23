import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Mic, Square, Volume2, Turtle, RefreshCw, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { AppLanguage, PedagogicalProgress as Progress } from '../types/world';
import type { Port } from './progress';
import { lines, isGrade, passed, passMark, minimumRead, type Grade } from '../../shared/voice';
import { translator } from '../valley/puzzles';
import { voiceStart, recordSpeech, voiceWins } from '../voyage/progress';
import { capture } from './capture';
import { AudioManager } from '../systems/AudioManager';

type Props = {
  p: Progress;
  lang: AppLanguage;
  update: (p: Progress) => void;
  id: Port;
  l: number;
  stage: (talk: boolean, won: boolean) => ReactNode;
  complete?: (p: Progress) => void;
  onFallback?: () => void;
};
export default function Repeat({ p, lang, id, l, update, stage, complete, onFallback }: Props) {
  const t = translator(lang),
    start = voiceStart(id, l);
  const saved = p.voyage.voice.slice(start, start + 3);
  const [offset, choose] = useState(() =>
    Math.max(
      0,
      saved.findIndex((x) => !x.best),
    ),
  );
  const i = start + offset;
  const [ready, setReady] = useState<boolean | null>(null);
  const [heard, listen] = useState(false);
  const [mode, set] = useState<'idle' | 'playing' | 'requesting' | 'recording' | 'waiting'>('idle');
  const [grade, show] = useState<Grade | null>(null);
  const [note, say] = useState('');
  const [local, source] = useState(false);
  const [sample, save] = useState('');
  const recording = useRef(''),
    cancel = useRef(() => {}),
    end = useRef(() => {}),
    myVoice = useRef<HTMLAudioElement>(null);
  const ok = !!grade && passed(grade),
    count = voiceWins(p.voyage, id, l);
  const busy = mode !== 'idle';
  const clear = () => {
    if (recording.current) URL.revokeObjectURL(recording.current);
    recording.current = '';
  };
  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/api/speech', {
      signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(6000)]),
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((data) => {
        if (!ctrl.signal.aborted) setReady(data.ready === true);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setReady(false);
      });
    return () => {
      ctrl.abort();
      cancel.current();
      clear();
    };
  }, []);
  function move(to: number) {
    cancel.current();
    clear();
    save('');
    choose(to);
    show(null);
    say('');
    listen(false);
    set('idle');
  }
  const issue = t(
    'No se pudo evaluar. Conservas tu progreso.',
    'Ezin izan da ebaluatu. Aurrerapena gordeta dago.',
    'Could not assess. Your progress is safe.',
  );
  const quiet = t(
    'No he oído la frase. Acércate al micrófono y repite.',
    'Ez dut esaldia entzun. Hurbildu mikrofonora eta errepikatu.',
    'I could not hear you. Move closer and repeat.',
  );
  const limit = t(
    'Pip está ocupado. Espera un minuto.',
    'Pip lanpetuta dago. Itxaron minutu bat.',
    'Pip is busy. Wait a minute.',
  );
  function play(slow: boolean) {
    cancel.current();
    myVoice.current?.pause();
    set('playing');
    say('');
    const controller = new AbortController(),
      audio = new Audio();
    const rate = slow ? 0.72 : 1;
    let device = false;
    const stop = () => {
      controller.abort();
      audio.pause();
      audio.removeAttribute('src');
      if (device) window.speechSynthesis?.cancel();
    };
    const timer = setTimeout(() => {
      stop();
      say(t('Prueba otra vez.', 'Saiatu berriro.', 'Try again.'));
      set('idle');
    }, 18000);
    cancel.current = () => {
      clearTimeout(timer);
      stop();
    };
    function done() {
      if (!controller.signal.aborted) {
        clearTimeout(timer);
        listen(true);
        set('idle');
      }
    }
    function unavailable() {
      if (!controller.signal.aborted) {
        clearTimeout(timer);
        say(t('No hay voz disponible.', 'Ahotsa ez dago erabilgarri.', 'Voice unavailable.'));
        set('idle');
      }
    }
    function fallback() {
      if (controller.signal.aborted || device) return;
      device = true;
      source(true);
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return unavailable();
      const u = new SpeechSynthesisUtterance(lines[i]);
      u.lang = 'en-GB';
      u.rate = rate;
      u.onend = done;
      u.onerror = unavailable;
      window.speechSynthesis.speak(u);
    }
    if (!ready) return fallback();
    source(false);
    audio.onended = done;
    audio.onerror = fallback;
    audio.src = '/api/speech?line=' + i;
    audio.playbackRate = rate;
    audio.play().catch(fallback);
  }
  async function startMic() {
    if (!heard || busy || !ready) return;
    myVoice.current?.pause();
    cancel.current();
    clear();
    save('');
    say('');
    show(null);
    const ctrl = new AbortController();
    cancel.current = () => ctrl.abort();
    set('requesting');
    let stage = 'mic';
    try {
      const wav = await capture(ctrl.signal, (stop) => {
        end.current = stop;
        set('recording');
      });
      ctrl.signal.throwIfAborted();
      if (!wav) {
        say(quiet);
        return;
      }
      recording.current = URL.createObjectURL(wav);
      save(recording.current);
      stage = 'score';
      set('waiting');
      const r = await fetch('/api/speech?line=' + i, {
        method: 'POST',
        body: wav,
        headers: { 'Content-Type': 'audio/wav' },
        signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(20000)]),
      });
      if (ctrl.signal.aborted) return;
      if (!r.ok) {
        say(r.status === 422 ? quiet : r.status === 429 ? limit : issue);
        return;
      }
      const data = await r.json();
      ctrl.signal.throwIfAborted();
      const clearLine = data?.passed;
      if (!isGrade(data) || clearLine !== passed(data)) {
        say(issue);
        return;
      }
      show(data);
      update(recordSpeech(p, i, data));
      if (passed(data)) AudioManager.playMelodySolved();
    } catch {
      if (!ctrl.signal.aborted)
        say(
          stage === 'mic'
            ? t(
                'No se pudo grabar. Comprueba los permisos del micrófono.',
                'Ezin izan da grabatu. Begiratu mikrofonoaren baimenak.',
                'Cannot record. Check microphone permissions.',
              )
            : issue,
        );
    } finally {
      if (!ctrl.signal.aborted) set('idle');
    }
  }
  const next = saved.findIndex((x) => !x.best);
  return (
    <div className="lab-work">
      {stage(mode === 'playing', ok)}
      <div className="lab-panel echo-panel">
        <div className="echo-dots">
          <b>{t('Escucha y repite', 'Entzun eta errepikatu', 'Listen and repeat')}</b>
          {saved.map((r, j) => (
            <button key={j} disabled={busy || !!complete} aria-pressed={j === offset} onClick={() => move(j)}>
              {r.best ? '✓' : j + 1}
            </button>
          ))}
        </div>
        <h2 lang="en">{lines[i]}</h2>
        <div className="echo-row">
          <button disabled={busy || ready === null} onClick={() => play(false)}>
            <Volume2 size={17} />
            {t('Escuchar', 'Entzun', 'Listen')}
          </button>
          <button disabled={busy || ready === null} onClick={() => play(true)}>
            <Turtle size={17} />
            {t('Despacio', 'Poliki', 'Slowly')}
          </button>
        </div>
        {local && <small>{t('Voz del dispositivo', 'Gailuaren ahotsa', 'Device voice')}</small>}
        {ready === false ? (
          <div className="echo-notice">
            <p>
              {onFallback
                ? t(
                    'El evaluador de voz Azure no está disponible ahora. Puedes completar esta misión en modo Conversación (con tu micrófono del navegador o escribiendo) para seguir el viaje.',
                    'Azure ahots-ebaluatzailea ez dago erabilgarri orain. Elkarrizketa moduan (nabigatzailearen mikrofonoarekin edo idatziz) osa dezakezu misio hau bidaiarekin jarraitzeko.',
                    'Azure speech assessment is offline right now. You can complete this mission in Conversation mode (with browser speech or typing) to continue the voyage.',
                  )
                : t(
                    'Azure no está conectado. Puedes escuchar y practicar. La victoria oral requiere evaluación.',
                    'Azure ez dago konektatuta. Entzun eta praktikatu. Irabazteko ebaluazioa behar da.',
                    'Azure is offline. Listen and practise. A voice win requires assessment.',
                  )}
            </p>
            {onFallback && (
              <button type="button" className="echo-mic" onClick={onFallback}>
                {t('Continuar en Conversación', 'Jarraitu Elkarrizketan', 'Continue in Conversation')}
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        ) : (
          <>
            <small>
              {t(
                'Al grabar, envías hasta 11 s de voz a Azure para evaluar esta frase. No digas datos personales. El juego solo guarda resultados.',
                'Grabatzean, gehienez 11 s bidaliko dituzu Azurera esaldia ebaluatzeko. Ez esan datu pertsonalik. Jokoak emaitzak bakarrik gordeko ditu.',
                'Recording sends up to 11 s to Azure to assess this line. Do not share personal details. Only results are saved in the game.',
              )}
            </small>
            {mode === 'recording' ? (
              <button className="echo-stop" onClick={() => end.current()}>
                <Square size={16} />
                {t('Parar y evaluar', 'Gelditu eta ebaluatu', 'Stop and score')}
              </button>
            ) : (
              <button className="echo-mic" onClick={startMic} disabled={busy || !heard || !ready}>
                <Mic size={18} />
                {mode === 'waiting'
                  ? t('Evaluando…', 'Ebaluatzen…', 'Scoring…')
                  : mode === 'requesting'
                    ? t('Abriendo micrófono…', 'Mikrofonoa irekitzen…', 'Opening mic…')
                    : t('Grabar y evaluar', 'Grabatu eta ebaluatu', 'Record and score')}
              </button>
            )}
          </>
        )}
        <small>
          Azure · ≥ {passMark}/100 · ≥ {minimumRead}% ·{' '}
          {t('Sin omitir palabras', 'Hitzik galdu gabe', 'No skipped words')}
        </small>
        {sample && (
          <audio
            ref={myVoice}
            src={sample}
            controls
            controlsList="nodownload"
            aria-label={t('Mi grabación', 'Nire grabazioa', 'My recording')}
          />
        )}
        <div role="status">
          {note}
          {grade && (
            <div className={'echo-grade ' + (ok ? 'clear' : '')}>
              <b>
                {ok ? <CheckCircle2 size={19} /> : <RefreshCw size={17} />} {Math.floor(grade.score)}/100 ·{' '}
                {ok
                  ? t('¡Conseguido!', 'Lortuta!', 'Passed!')
                  : t('Vuelve a intentarlo', 'Saiatu berriro', 'Try again')}
              </b>
              <small>
                {t('Precisión', 'Zehaztasuna', 'Accuracy')} {Math.floor(grade.accuracy)} ·{' '}
                {t('Fluidez', 'Jariotasuna', 'Fluency')} {Math.floor(grade.fluency)} ·{' '}
                {t('Frase', 'Esaldia', 'Coverage')} {Math.floor(grade.completeness)}%
              </small>
              <div lang="en">
                {grade.words.map((w, j) => (
                  <span key={j} className={w.missed || w.accuracy < passMark ? 'echo-low' : ''}>
                    {w.word} {w.missed ? '—' : Math.floor(w.accuracy)}
                  </span>
                ))}
              </div>
              {!ok && (
                <small>
                  {grade.words.some((w) => w.missed) || grade.completeness < minimumRead
                    ? t(
                        'Di todas las palabras, también las cortas.',
                        'Esan hitz guztiak, laburrak ere bai.',
                        'Include the short words too.',
                      )
                    : t(
                        'Escucha despacio. Practica primero la palabra con menos puntos.',
                        'Entzun poliki. Landu lehenik puntu gutxieneko hitza.',
                        'Listen slowly. Practise the lowest scoring word first.',
                      )}
                </small>
              )}
            </div>
          )}
        </div>
        {ok && next >= 0 && (
          <button className="echo-mic" disabled={busy} onClick={() => move(next)}>
            {t('Siguiente frase', 'Hurrengo esaldia', 'Next line')}
            <ArrowRight size={17} />
          </button>
        )}
        {count === 3 &&
          (complete ? (
            <button className="echo-mic" disabled={busy} onClick={() => complete(p)}>
              {t('Volver a la isla', 'Itzuli uhartera', 'Return to the island')}
              <ArrowRight size={17} />
            </button>
          ) : (
            <b>★ 3/3 · {t('Misión oral superada', 'Ahozko misioa gaindituta', 'Speech mission won')}</b>
          ))}
      </div>
    </div>
  );
}
