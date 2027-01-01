import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyRound, Play, X } from 'lucide-react';
import type { AppLanguage, HeroId } from '../types/world';
import { cleanName, heroById, heroes, nameLimit } from '../systems/heroes';
import { LANGUAGE_META } from '../systems/i18n';
import { AudioManager } from '../systems/AudioManager';
import { translator } from '../valley/puzzles';
import { HeroFace } from './HeroFace';
import './hero.css';

const HeroStage = lazy(() => import('./HeroStage'));
const gear = { hat: 'none', backpack: 'classic', hoverboardSkin: 'cyan' } as const;

function Portraits() {
  return (
    <div className="hero-flat">
      {heroes.map((h) => (
        <HeroFace key={h.id} avatar={{ ...h.avatar, ...gear }} />
      ))}
    </div>
  );
}

/** Portraits stand in when the device cannot draw 3D. */
class StageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Portraits /> : this.props.children;
  }
}

export function HeroPicker({
  lang,
  heroId,
  playerName,
  onLanguage,
  onConfirm,
  onClose,
  onCode,
}: {
  lang: AppLanguage;
  heroId?: HeroId;
  playerName?: string;
  onLanguage: (lang: AppLanguage) => void;
  onConfirm: (id: HeroId, name: string) => void;
  /** Only when a hero already exists. The first choice cannot be skipped. */
  onClose?: () => void;
  /** For whoever already has a game somewhere else. */
  onCode?: () => void;
}) {
  const t = translator(lang);
  const ref = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<HeroId>(heroId ?? 'rubia');
  const [name, setName] = useState(playerName ?? '');
  const hero = heroById(id)!;
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const pick = (next: HeroId) => {
    AudioManager.playUiClick();
    setId(next);
  };
  return (
    <dialog
      ref={ref}
      className="hero-picker"
      data-testid="character-select"
      aria-labelledby="hero-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose?.();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          AudioManager.playSuccess();
          onConfirm(id, cleanName(name));
        }}
      >
        <header>
          <div className="hero-langs" role="group" aria-label={t('Idioma', 'Hizkuntza', 'Language')}>
            {(['es', 'eu', 'en'] as const).map((l) => (
              <button type="button" key={l} aria-pressed={l === lang} title={LANGUAGE_META[l].nativeName} onClick={() => onLanguage(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          {onClose && (
            <button type="button" className="hero-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={onClose}>
              <X />
            </button>
          )}
          <h2 id="hero-title">{t('¿Quién quieres ser?', 'Nor izan nahi duzu?', 'Who do you want to be?')}</h2>
        </header>

        <div className="hero-stage">
          <StageBoundary>
            <Suspense fallback={null}>
              <HeroStage value={id} />
            </Suspense>
          </StageBoundary>
          <div className="hero-options" role="radiogroup" aria-labelledby="hero-title">
            {heroes.map((h, i) => (
              <button
                type="button"
                role="radio"
                key={h.id}
                data-testid={'hero-' + h.id}
                aria-checked={h.id === id}
                aria-label={`${h.look[lang]}, ${h.age} ${t('años', 'urte', 'years old')}`}
                tabIndex={h.id === id ? 0 : -1}
                style={{ '--tint': h.avatar.jacketColor } as React.CSSProperties}
                onClick={() => pick(h.id)}
                onKeyDown={(e) => {
                  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                  if (!step) return;
                  e.preventDefault();
                  const next = (i + step + heroes.length) % heroes.length;
                  pick(heroes[next].id);
                  (e.currentTarget.parentElement!.children[next] as HTMLElement).focus();
                }}
              >
                <span>
                  {h.age} {t('años', 'urte', 'years')}
                </span>
              </button>
            ))}
          </div>
        </div>

        <footer>
          <label>
            <span>{t('¿Cómo te llamas?', 'Nola duzu izena?', 'What’s your name?')}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={nameLimit}
              placeholder={hero.name}
              autoComplete="off"
              spellCheck={false}
              data-testid="hero-name"
            />
            <small>
              {t('Puedes inventarte un apodo.', 'Ezizen bat asma dezakezu.', 'You can make up a nickname.')}
            </small>
          </label>
          <button className="hero-go" data-testid="character-confirm">
            <Play fill="currentColor" />
            {t('¡A jugar!', 'Goazen jolastera!', 'Let’s play!')}
          </button>
          {onCode && (
            <button type="button" className="hero-code" onClick={onCode} data-testid="hero-code">
              <KeyRound size={20} aria-hidden /> {t('Ya tengo un código', 'Badut kode bat', 'I have a code')}
            </button>
          )}
        </footer>
      </form>
    </dialog>
  );
}
