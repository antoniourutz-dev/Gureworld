import '../workshop/workshop.css';
import { Apply } from '../workshop/Apply';
import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, FlaskConical, X } from 'lucide-react';
import { AcademyId, AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import { getUiCopy } from '../systems/i18n';
import { ZientziaMachine } from './explainers/ZientziaMachine';
import { DoinuMachine } from './explainers/DoinuMachine';
import { KuMachine } from './explainers/KuMachine';
import { BiraMythologyMachine } from './explainers/BiraMythologyMachine';
import { NaturaMachine } from './explainers/NaturaMachine';
import { HistoriaMachine } from './explainers/HistoriaMachine';
import { DeepLessonLab } from './explainers/DeepLessonLab';

interface InteractiveExplainerModalProps {
  academyId: AcademyId;
  language: AppLanguage;
  initialTab?: 'machine' | 'lab';
  completedLabs?: AcademyId[];
  onCompleteLab?: (academyId: AcademyId) => void;
  onClose: () => void;
  onLaunchActivity?: (academyId: AcademyId) => void;
}

const META: Record<
  AcademyId,
  {
    accentClass: string;
    copy: Record<AppLanguage, { kicker: string; title: string; ctaLabel: string }>;
  }
> = {
  zientzia: {
    accentClass: 'text-cyan-800',
    copy: {
      es: {
        kicker: 'Zientzia Gunea · Enseñanza Interactiva',
        title: 'Energía Limpia, Cosmos y Rayos X',
        ctaLabel: 'Ir al Reto de Energía',
      },
      eu: {
        kicker: 'Zientzia Gunea · Irakaskuntza Interaktiboa',
        title: 'Energia Garbia, Kosmosa eta X Izpiak',
        ctaLabel: 'Joan Energia Erronkara',
      },
      en: {
        kicker: 'Zientzia World · Interactive Learning',
        title: 'Clean Energy, Cosmos & X-Rays',
        ctaLabel: 'Open Clean Energy Lab',
      },
    },
  },
  doinu: {
    accentClass: 'text-amber-800',
    copy: {
      es: {
        kicker: 'Doinu · Casa de la Música',
        title: 'Partitura Viva y Taller de Composición',
        ctaLabel: 'Ir al Estudio Musical',
      },
      eu: {
        kicker: 'Doinu · Musika Akademia',
        title: 'Partitura Bizia eta Konposizio Tailerra',
        ctaLabel: 'Joan Musika Estudiora',
      },
      en: {
        kicker: 'Doinu · Music Academy',
        title: 'Living Sheet Music & Composition Lab',
        ctaLabel: 'Open Music Studio',
      },
    },
  },
  ku: {
    accentClass: 'text-sky-800',
    copy: {
      es: {
        kicker: 'Ku · Matematikaren Akademia',
        title: 'Matemáticas Reales y Laboratorio de Simetría',
        ctaLabel: 'Ir al Reto de Puentes',
      },
      eu: {
        kicker: 'Ku · Matematikaren Akademia',
        title: 'Matematika Bizia eta Simetria Laborategia',
        ctaLabel: 'Joan Zubi Erronkara',
      },
      en: {
        kicker: 'Ku · Math Academy',
        title: 'Real-World Math & Symmetry Geoboard',
        ctaLabel: 'Open Bridge Challenge',
      },
    },
  },
  bira: {
    accentClass: 'text-emerald-800',
    copy: {
      es: {
        kicker: 'Bira · Euskararen Akademia',
        title: 'Mitología Vasca y Fábulas Vivas',
        ctaLabel: 'Ir al Taller de Euskera',
      },
      eu: {
        kicker: 'Bira · Euskararen Akademia',
        title: 'Euskal Mitologia eta Alegia Biziak',
        ctaLabel: 'Joan Euskara Tailerrera',
      },
      en: {
        kicker: 'Bira · Basque Academy',
        title: 'Basque Mythology & Living Fables',
        ctaLabel: 'Open Basque Workshop',
      },
    },
  },
  natura: {
    accentClass: 'text-emerald-800',
    copy: {
      es: {
        kicker: 'Natura · Valle de la Biosfera',
        title: 'Máquina Viva y Terrario de la Biosfera',
        ctaLabel: 'Jugar a Guardián de la Biosfera',
      },
      eu: {
        kicker: 'Natura · Biosferaren Harana',
        title: 'Natura Makina eta Biosfera Terrarioa',
        ctaLabel: 'Jokatu Biosferaren Zaindarian',
      },
      en: {
        kicker: 'Natura · Biosphere Valley',
        title: 'Living Nature & Terrarium Lab',
        ctaLabel: 'Play Biosphere Guardian',
      },
    },
  },
  historia: {
    accentClass: 'text-amber-800',
    copy: {
      es: {
        kicker: 'Historia · Ciudadela del Tiempo',
        title: 'Máquina de las 5 Eras y Excavación',
        ctaLabel: 'Ir al Telar del Tiempo',
      },
      eu: {
        kicker: 'Historia · Denboraren Gotorlekua',
        title: '5 Aroen Makina eta Indusketak',
        ctaLabel: 'Joan Denboraren Ehundegira',
      },
      en: {
        kicker: 'History · Citadel of Time',
        title: '5-Era Time Machine & Dig Site',
        ctaLabel: 'Open Timeline Loom',
      },
    },
  },
};

export const InteractiveExplainerModal: React.FC<InteractiveExplainerModalProps> = ({
  academyId,
  language,
  initialTab = 'machine',
  completedLabs = [],
  onCompleteLab,
  onClose,
  onLaunchActivity,
}) => {
  const [mode, setMode] = useState<'machine' | 'lab'>(initialTab);
  const entry = META[academyId];
  const info = entry.copy[language];
  const ui = getUiCopy(language);
  const labDone = completedLabs.includes(academyId);

  useEffect(() => {
    setMode(initialTab);
  }, [academyId, initialTab]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 14, 21, 0.84)' }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto ikasi-scroll rounded-[28px] border-4 border-[#10283d] shadow-2xl game-sheet text-[#35495c] p-6 space-y-5"
        style={{ backgroundColor: '#fffaf0' }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#10283d]/15 pb-4">
          <div>
            <p className={`text-[14px] font-semibold ${entry.accentClass}`}>{info.kicker}</p>
            <h2 className="text-2xl font-bold text-[#10283d] mt-0.5">{info.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onClose();
            }}
            className="p-2 rounded-lg text-[#536575] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors"
            aria-label={ui.closeLabel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean 2-Mode Switch: Interactive Machine vs Hands-On Practical Lab */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              setMode('machine');
            }}
            className={`py-2 px-3 rounded-lg text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors ${
              mode === 'machine'
                ? 'bg-[#2ea873] text-slate-950'
                : 'text-[#35495c] hover:text-[#10283d] hover:bg-[#10283d]/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            {language === 'eu'
              ? 'Makina Bisuala'
              : language === 'en'
                ? 'Visual Machine'
                : 'Máquina Visual'}
          </button>
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              setMode('lab');
            }}
            className={`py-2 px-3 rounded-lg text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors ${
              mode === 'lab'
                ? 'bg-sky-400 text-slate-950'
                : 'text-[#35495c] hover:text-[#10283d] hover:bg-[#10283d]/5'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            {language === 'eu'
              ? 'Laborategi Praktikoa'
              : language === 'en'
                ? 'Hands-On Pioneer Lab'
                : 'Laboratorio Práctico'}
            {labDone && <CheckCircle2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {mode === 'machine' ? (
          <>
            {academyId === 'zientzia' && <ZientziaMachine />}
            {academyId === 'doinu' && <DoinuMachine />}
            {academyId === 'ku' && <KuMachine />}
            {academyId === 'bira' && <BiraMythologyMachine />}
            {academyId === 'natura' && <NaturaMachine language={language} />}
            {academyId === 'historia' && <HistoriaMachine language={language} />}
          </>
        ) : (
          <DeepLessonLab
            academyId={academyId}
            language={language}
            alreadyCompleted={labDone}
            onCompleteLab={(id) => onCompleteLab?.(id)}
          />
        )}

        <Apply key={mode} id={academyId} lang={language}/>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#10283d]/15">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onClose();
            }}
            className="px-4 py-2 rounded-lg border border-[#10283d]/15 text-[14px] font-semibold text-[#35495c] hover:bg-[#10283d]/10 transition-colors"
          >
            {ui.backToWorld}
          </button>

          {onLaunchActivity && (
            <button
              type="button"
              onClick={() => {
                AudioManager.playUiClick();
                onLaunchActivity(academyId);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-[14px] transition-colors"
            >
              {info.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
