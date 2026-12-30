import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Ear, Lightbulb } from 'lucide-react';
import { say } from '../grand/store';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useTopic } from '../kimu/store';
import type { Ask, LampId } from './lamps';

const pitch = (semi: number) => 261.63 * 2 ** (semi / 12);
/** One question with help that grows: first a hint, then the whole way to the answer. Nothing is lost by failing. */
export function AskBox({ ask, lang, done, next, lamp, level }: { ask: Ask; lang: AppLanguage; done: (slips: number) => void; next: () => void; lamp?: LampId; level?: number }) {
  const t = translator(lang);
  const [off, setOff] = useState<number[]>([]);
  const [told, setTold] = useState<'' | 'good' | 'shown'>('');
  const go = useRef<HTMLButtonElement>(null);
  const listen = () => {
    if (ask.sound) ask.sound.forEach((s, k) => setTimeout(() => AudioManager.playPianoNote(pitch(s), 0.95, 0.5, 'piano'), k * 520));
    else if (ask.voice) say(ask.text[lang], ask.voice);
  };
  useEffect(() => {
    if (!ask.sound) return;
    const id = setTimeout(listen, 500);
    return () => clearTimeout(id);
  }, [ask]);
  useEffect(() => {
    if (told) go.current?.focus({ preventScroll: true });
  }, [told]);
  // Kimu can take one wrong answer away. It counts as a slip, like finding it out alone.
  const drop = off.length || ask.options.length < 3 ? null : () => setOff([ask.options.findIndex((_, i) => i !== ask.right)]);
  useTopic(told ? null : { lamp, level, text: ask.text, hint: ask.hint, drop, how: [] }, [ask, told, off.length]);
  function answer(i: number) {
    if (i === ask.right) {
      AudioManager.playSuccess();
      setTold(off.length < 2 ? 'good' : 'shown');
      return done(off.length);
    }
    AudioManager.playError();
    const all = [...off, i];
    setOff(all);
    kimu.nudge('stuck');
    if (all.length > 1 || ask.options.length < 3) {
      setTold('shown');
      done(2);
    }
  }
  return (
    <>
      <p className="q-ask" data-testid="av-ask">
        {ask.text[lang]}
        {ask.sound && (
          <button className="q-inline" aria-label={t('Escuchar otra vez', 'Berriro entzun', 'Listen again')} onClick={listen}>
            <Ear size={19} />
          </button>
        )}
      </p>
      <div className="q-options">
        {ask.options.map((o, i) => (
          <button key={i} disabled={!!told || off.includes(i)} className={told && i === ask.right ? 'yes' : ''} data-right={i === ask.right || undefined} onClick={() => answer(i)}>
            {o[lang]}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="av-help">
        {told ? (
          <div className={'saber-note' + (told === 'good' ? ' good' : '')}>
            {told === 'good' ? <Check size={24} /> : <Lightbulb size={24} />}
            <ol className="av-steps">
              {ask.steps.map((s, i) => (
                <li key={i}>{s[lang]}</li>
              ))}
            </ol>
          </div>
        ) : (
          off.length > 0 && (
            <div className="saber-note">
              <Lightbulb size={24} />
              {ask.hint[lang]}
            </div>
          )
        )}
      </div>
      {!told && <KimuButton lang={lang} inline />}
      {told && (
        <button ref={go} className="saber-go" onClick={next} data-testid="av-next">
          {t('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={22} />
        </button>
      )}
    </>
  );
}
