import React from 'react';
import { Check, Compass, Footprints, Sparkles, Star, Wind, X } from 'lucide-react';
import type { AppLanguage } from '../types/world';

export interface OnboardingProgress {
  moved: boolean;
  collectedStar: boolean;
  usedSkill: boolean;
  enteredPortal: boolean;
}

interface OnboardingGuideProps {
  language: AppLanguage;
  progress: OnboardingProgress;
  isTouch: boolean;
  nearestStarMeters: number | null;
  onTriggerHoverboard: () => void;
  onSkip: () => void;
}

import { usePhone } from './usePhone';

const COPY: Record<
  AppLanguage,
  {
    badge: string;
    skip: string;
    tryHover: string;
    steps: {
      move: { title: string; desktop: string; touch: string };
      star: { title: string; hint: string; distPrefix: string };
      skill: { title: string; hint: string };
      portal: { title: string; hint: string };
    };
  }
> = {
  es: {
    badge: 'Primer día en el Valle · Guía de Kimu',
    skip: 'Saltar',
    tryHover: 'Subir al patinete (V)',
    steps: {
      move: {
        title: 'Da tus primeros pasos',
        desktop: 'Muévete con WASD o flechas y salta con Espacio.',
        touch: 'Usa el mando izquierdo para caminar y desliza a la derecha para mirar.',
      },
      star: {
        title: 'Recoge una Estrella del Saber',
        hint: 'Camina hacia una estrella dorada flotante en Kimu Plaza.',
        distPrefix: 'Estrella más cercana a',
      },
      skill: {
        title: 'Súbete a un vehículo',
        hint: 'El valle es enorme. Abre «Vehículo» y elige con qué viajar.',
      },
      portal: {
        title: 'Cruza tu primer Portal',
        hint: 'Sigue un sendero de color y recoge sus chispas hasta llegar al arco.',
      },
    },
  },
  eu: {
    badge: 'Lehen eguna Haranean · Kimuren Gida',
    skip: 'Saltatu',
    tryHover: 'Probatu Patinetea (V)',
    steps: {
      move: {
        title: 'Eman zure lehen pausoak',
        desktop: 'Mugitu WASD edo geziekin eta egin salto Zuriunearekin.',
        touch: 'Erabili ezkerreko agintea ibiltzeko eta eskuinaldea ingurura begiratzeko.',
      },
      star: {
        title: 'Bildu Jakintza Izar bat',
        hint: 'Hurbildu Kimu Plazan hegan dagoen urrezko izar batera.',
        distPrefix: 'Izar hurbilena',
      },
      skill: {
        title: 'Igo ibilgailu batera',
        hint: 'Harana oso handia da. Ireki «Ibilgailua» eta aukeratu nola bidaiatu.',
      },
      portal: {
        title: 'Zeharkatu zure lehen Ataria',
        hint: 'Jarraitu koloretako bide bati eta bildu haren txinpartak ataria aurkitu arte.',
      },
    },
  },
  en: {
    badge: 'First Day in the Valley · Kimu Guide',
    skip: 'Skip',
    tryHover: 'Try Hoverboard (V)',
    steps: {
      move: {
        title: 'Take your first steps',
        desktop: 'Move with WASD or arrow keys and jump with Space.',
        touch: 'Use the left stick to walk and swipe on the right to look around.',
      },
      star: {
        title: 'Collect a Knowledge Star',
        hint: 'Walk up to a glowing golden star floating in Kimu Plaza.',
        distPrefix: 'Nearest star is',
      },
      skill: {
        title: 'Hop on a ride',
        hint: 'The valley is huge. Open “Ride” and choose how to travel.',
      },
      portal: {
        title: 'Step through your first Portal',
        hint: 'Follow a coloured trail and collect its sparks until you reach the arch.',
      },
    },
  },
};

/** One line for small screens. */
const SHORT: Record<AppLanguage, string[]> = {
  es: ['Anda con el mando izquierdo', 'Busca una estrella dorada', 'Toca el viento y elige vehículo', 'Sigue un sendero hasta su portal'],
  eu: ['Ibili ezkerreko agintearekin', 'Bilatu urrezko izar bat', 'Ukitu haizea eta aukeratu ibilgailua', 'Jarraitu bide bati atariraino'],
  en: ['Walk with the left stick', 'Find a golden star', 'Tap the wind and pick a ride', 'Follow a trail to its portal'],
};

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({
  language,
  progress,
  isTouch,
  nearestStarMeters,
  onTriggerHoverboard,
  onSkip,
}) => {
  const copy = COPY[language];
  const phone = usePhone();
  const stepStates = [
    {
      id: 'move',
      done: progress.moved,
      title: copy.steps.move.title,
      hint: isTouch ? copy.steps.move.touch : copy.steps.move.desktop,
      Icon: Footprints,
    },
    {
      id: 'star',
      done: progress.collectedStar,
      title: copy.steps.star.title,
      hint:
        nearestStarMeters !== null
          ? `${copy.steps.star.distPrefix} ${nearestStarMeters} m · ${copy.steps.star.hint}`
          : copy.steps.star.hint,
      Icon: Star,
    },
    {
      id: 'skill',
      done: progress.usedSkill,
      title: copy.steps.skill.title,
      hint: copy.steps.skill.hint,
      Icon: Wind,
    },
    {
      id: 'portal',
      done: progress.enteredPortal,
      title: copy.steps.portal.title,
      hint: copy.steps.portal.hint,
      Icon: Compass,
    },
  ];

  const doneCount = stepStates.filter((s) => s.done).length;
  const activeStep = stepStates.find((s) => !s.done);
  if (!activeStep) return null;
  const ActiveIcon = activeStep.Icon;
  if (phone)
    return (
      <aside key={activeStep.id} className={'ph-first' + (activeStep.id === 'move' ? '' : ' brief')} data-testid="onboarding-guide" aria-live="polite">
        <ActiveIcon size={20} />
        <strong>{SHORT[language][stepStates.indexOf(activeStep)]}</strong>
        <button type="button" onClick={onSkip} aria-label={copy.skip}>
          <X size={19} />
        </button>
      </aside>
    );

  return (
    <aside
      data-testid="onboarding-guide"
      aria-live="polite"
      className="onboarding-guide fixed top-4 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,420px)] pointer-events-auto"
    >
      <div className="storybook-card px-4 py-3 text-[#fff8df]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            {copy.badge}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold font-mono-num text-emerald-300">
              {doneCount}/4
            </span>
            <button
              type="button"
              onClick={onSkip}
              aria-label={copy.skip}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-3 h-3" />
              {copy.skip}
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/50 flex items-center justify-center shrink-0 text-emerald-200">
            <ActiveIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-sm font-bold leading-tight text-[#fff8df]">
              {activeStep.title}
            </div>
            <p className="text-xs text-slate-200/90 leading-snug mt-0.5">{activeStep.hint}</p>
            {activeStep.id === 'skill' && (
              <button
                type="button"
                onClick={onTriggerHoverboard}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-400 text-slate-950 text-xs font-bold shadow-sm hover:brightness-110 transition"
              >
                <Wind className="w-3.5 h-3.5" />
                {copy.tryHover}
              </button>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
          {stepStates.map((s) => (
            <div
              key={s.id}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 flex items-center justify-end ${
                s.done
                  ? 'bg-emerald-400'
                  : s.id === activeStep.id
                    ? 'bg-amber-300/85'
                    : 'bg-white/15'
              }`}
            >
              {s.done && <Check className="w-2.5 h-2.5 text-slate-950 sr-only" />}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
