import React, { useState } from 'react';
import { Compass, Flame, Landmark, ScrollText, Sparkles, Train } from 'lucide-react';
import { AppLanguage } from '../../types/world';
import { AudioManager } from '../../systems/AudioManager';

interface HistoriaMachineProps {
  language: AppLanguage;
}

type EraId = 'prehistory' | 'antiquity' | 'middle' | 'modern' | 'contemporary';

function pick(lang: AppLanguage, es: string, eu: string, en: string): string {
  return lang === 'eu' ? eu : lang === 'en' ? en : es;
}

interface EraEntry {
  id: EraId;
  span: string;
  title: Record<AppLanguage, string>;
  turningPoint: Record<AppLanguage, string>;
  landmark: Record<AppLanguage, string>;
  color: string;
  pioneer: Record<AppLanguage, string>;
  artifactQuiz: {
    prompt: Record<AppLanguage, string>;
    correct: boolean;
  };
}

const ERAS: EraEntry[] = [
  {
    id: 'prehistory',
    span: '~2.5M a.C. – 3000 a.C.',
    title: { es: 'Prehistoria', eu: 'Historiaurrea', en: 'Prehistory' },
    turningPoint: {
      es: 'Desde el dominio del fuego y las herramientas de piedra hasta el nacimiento de la agricultura en el Neolítico.',
      eu: 'Suaren eta harrizko tresnen kontrolatik Neolitoko nekazaritzaren sorrerara arte.',
      en: 'From mastering fire and stone tools to the birth of Neolithic farming villages.',
    },
    landmark: {
      es: 'Cueva de Ekain y Dólmenes vascos · Arte rupestre con ocre y carbón',
      eu: 'Ekain kobazuloa eta Euskal Trikuharriak · Labar-artea okre eta ikatzarekin',
      en: 'Ekain Cave & Basque Dolmens · Ochre and charcoal rock art',
    },
    color: '#fb923c',
    pioneer: {
      es: 'Primeras comunidades recolectoras y artistas de cavernas',
      eu: 'Lehen bilatzaile-taldeak eta kobazuloko artistak',
      en: 'Early gatherer communities and cave muralists',
    },
    artifactQuiz: {
      prompt: {
        es: 'Pinturas rupestres de Ekain y bifaz de sílex',
        eu: 'Ekaingo labar-pinturak eta suharrizko bifaza',
        en: 'Ekain cave paintings & flint handaxe',
      },
      correct: true,
    },
  },
  {
    id: 'antiquity',
    span: '3000 a.C. – 476 d.C.',
    title: { es: 'Edad Antigua', eu: 'Antzinaroa', en: 'Antiquity' },
    turningPoint: {
      es: 'Comienza con la invención de la escritura en Mesopotamia y Egipto, y florecen Grecia y Roma con sus acueductos y leyes.',
      eu: 'Mesopotamian eta Egipton idazkera asmatzean hasten da; Grezia eta Erroma akueduktuekin loratzen dira.',
      en: 'Begins with the invention of writing in Sumer and Egypt, followed by Greek science and Roman engineering.',
    },
    landmark: {
      es: 'Biblioteca de Alejandría, Pirámides y Acueductos Romanos',
      eu: 'Alexandriako Liburutegia, Piramideak eta Erromako Akueduktuak',
      en: 'Library of Alexandria, Pyramids & Roman Aqueducts',
    },
    color: '#f59e0b',
    pioneer: {
      es: 'Hipatia de Alejandría · Astrónoma, matemática y maestra',
      eu: 'Alexandriako Hipatia · Astronomoa, matematikaria eta irakaslea',
      en: 'Hypatia of Alexandria · Astronomer, mathematician & teacher',
    },
    artifactQuiz: {
      prompt: {
        es: 'Astrolabio de latón y tablillas cuneiformes',
        eu: 'Letoizko astrolabioa eta taulatxo kuneiformeak',
        en: 'Brass astrolabe & cuneiform clay tablets',
      },
      correct: true,
    },
  },
  {
    id: 'middle',
    span: '476 – 1492',
    title: { es: 'Edad Media', eu: 'Erdi Aroa', en: 'Middle Ages' },
    turningPoint: {
      es: 'Castillos en las montañas, rutas de peregrinación, gremios de artesanos, ferrerías hidráulicas y primeras universidades.',
      eu: 'Mendiko gazteluak, erromesaldi bideak, artisauen gremioak, burdinolak eta lehen unibertsitateak.',
      en: 'Hilltop castles, pilgrimage roads, artisan guilds, water-powered ironworks, and early universities.',
    },
    landmark: {
      es: 'Ferrerías de Euskal Herria y Puentes Románicos',
      eu: 'Euskal Herriko Burdinolak eta Zubi Erromanikoak',
      en: 'Basque Water Ironworks & Romanesque Stone Bridges',
    },
    color: '#a78bfa',
    pioneer: {
      es: 'Maestros canteros, escribas iluminadores y ferrones',
      eu: 'Hargin maisuak, eskuizkribu ilustratzaileak eta olagizonak',
      en: 'Master stonecutters, manuscript illuminators & smiths',
    },
    artifactQuiz: {
      prompt: {
        es: 'Fuero escrito en pergamino y noria hidráulica',
        eu: 'Pergaminoan idatzitako forua eta ur-errota',
        en: 'Parchment guild charter & medieval waterwheel',
      },
      correct: true,
    },
  },
  {
    id: 'modern',
    span: '1492 – 1789',
    title: { es: 'Edad Moderna', eu: 'Aro Modernoa', en: 'Early Modern Age' },
    turningPoint: {
      es: 'La imprenta multiplica los libros, nace el Renacimiento y Juan Sebastián Elkano completa la primera vuelta al mundo.',
      eu: 'Inprentak liburuak zabaltzen ditu, Errenazimentua jaiotzen da eta Elkanok munduari lehen bira ematen dio.',
      en: 'The printing press spreads knowledge, the Renaissance blooms, and Elkano completes the first circumnavigation.',
    },
    landmark: {
      es: 'Nao Victoria (Getaria 1522) e Imprenta de Tipos Móviles',
      eu: 'Victoria Naoa (Getaria 1522) eta Tipo Mugikorreko Inprenta',
      en: 'Nao Victoria (Getaria 1522) & Movable-Type Printing Press',
    },
    color: '#38bdf8',
    pioneer: {
      es: 'Juan Sebastián Elkano · Navegante de Getaria',
      eu: 'Joan Sebastian Elkano · Getariako nabigatzailea',
      en: 'Juan Sebastián Elkano · Basque Navigator from Getaria',
    },
    artifactQuiz: {
      prompt: {
        es: 'Brújula magnética oceánica y tipos de imprenta',
        eu: 'Itsas iparrorratz magnetikoa eta inprentako tipoak',
        en: 'Ocean magnetic compass & movable metal type',
      },
      correct: true,
    },
  },
  {
    id: 'contemporary',
    span: '1789 – Hoy',
    title: { es: 'Edad Contemporánea', eu: 'Aro Garaikidea', en: 'Contemporary Age' },
    turningPoint: {
      es: 'Llegan la máquina de vapor, los derechos humanos, la electricidad, las vacunas y la exploración espacial.',
      eu: 'Lurrun-makina, giza eskubideak, elektrizitatea, txertoak eta espazioaren esplorazioa iristen dira.',
      en: 'Steam engines, human rights charters, electricity, vaccines, and space exploration transform daily life.',
    },
    landmark: {
      es: 'Ferrocarril de Vapor, Radio, Energía Limpia y Satélites',
      eu: 'Lurrun-trena, Irratia, Energia Garbia eta Sateliteak',
      en: 'Steam Locomotive, Radio, Clean Energy & Satellites',
    },
    color: '#34d399',
    pioneer: {
      es: 'Elbira Zipitria y científicas pioneras del siglo XX',
      eu: 'Elbira Zipitria eta XX. mendeko emakume zientzialariak',
      en: 'Elbira Zipitria & 20th-century educators and inventors',
    },
    artifactQuiz: {
      prompt: {
        es: 'Locomotora de vapor y telescopio espacial',
        eu: 'Lurrun-tren makina eta espazio-teleskopioa',
        en: 'Steam locomotive & orbital space telescope',
      },
      correct: true,
    },
  },
];

interface RelicMatchItem {
  id: string;
  label: Record<AppLanguage, string>;
  eraId: EraId;
}

const RELIC_TESTS: RelicMatchItem[] = [
  {
    id: 'ekain',
    label: { es: 'Bifaz de piedra y pintura de bisonte', eu: 'Harrizko bifaza eta bisonte-pintura', en: 'Flint handaxe & cave bison painting' },
    eraId: 'prehistory',
  },
  {
    id: 'aqueduct',
    label: { es: 'Acueducto romano y papiro egipcio', eu: 'Erromako akueduktua eta Egiptoko papiroa', en: 'Roman aqueduct & Egyptian papyrus' },
    eraId: 'antiquity',
  },
  {
    id: 'castle',
    label: { es: 'Pergamino iluminado y castillo de piedra', eu: 'Pergamino ilustratua eta harrizko gaztelua', en: 'Illuminated manuscript & stone fortress' },
    eraId: 'middle',
  },
  {
    id: 'nao',
    label: { es: 'Imprenta de Gutenberg y Nao Victoria', eu: 'Gutenberg inprenta eta Victoria Naoa', en: 'Gutenberg press & Nao Victoria ship' },
    eraId: 'modern',
  },
  {
    id: 'train',
    label: { es: 'Máquina de vapor y paneles solares', eu: 'Lurrun-makina eta eguzki-panelak', en: 'Steam engine & solar panels' },
    eraId: 'contemporary',
  },
];

export const HistoriaMachine: React.FC<HistoriaMachineProps> = ({ language }) => {
  const [selectedEra, setSelectedEra] = useState<EraId>('antiquity');
  const [testIdx, setTestIdx] = useState(0);
  const [testFeedback, setTestFeedback] = useState<'ok' | 'wrong' | null>(null);

  const eraIndex = ERAS.findIndex((e) => e.id === selectedEra);
  const currentEra = ERAS[eraIndex] ?? ERAS[0];
  const activeRelic = RELIC_TESTS[testIdx];

  const handleCheckEra = (guessEra: EraId) => {
    if (guessEra === activeRelic.eraId) {
      AudioManager.playSuccess();
      setTestFeedback('ok');
      setSelectedEra(guessEra);
      window.setTimeout(() => {
        setTestFeedback(null);
        setTestIdx((i) => (i + 1) % RELIC_TESTS.length);
      }, 1050);
    } else {
      AudioManager.playError();
      setTestFeedback('wrong');
    }
  };

  return (
    <div className="space-y-4">
      {/* 5-Era Interactive Selector Dial */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {ERAS.map((era, idx) => {
          const active = era.id === selectedEra;
          return (
            <button
              key={era.id}
              type="button"
              onClick={() => {
                AudioManager.playUiClick();
                setSelectedEra(era.id);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-amber-100 border-amber-300 text-[#10283d]'
                  : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
              }`}
            >
              <div className="text-[13px] font-mono font-bold" style={{ color: era.color }}>
                {idx + 1}. {era.span}
              </div>
              <div className="text-[14px] font-bold mt-0.5 truncate">{era.title[language]}</div>
            </button>
          );
        })}
      </div>

      {/* Interactive Era Visual Diorama + Milestone Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <div className="md:col-span-6 p-3 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 flex flex-col justify-between">
          <svg viewBox="0 0 320 175" className="w-full h-44 rounded-lg border border-[#10283d]/15 bg-white">
            <rect width="320" height="175" fill="#0d1924" />
            {/* Horizon glow */}
            <ellipse cx="160" cy="145" rx="150" ry="26" fill={currentEra.color} opacity="0.16" />

            {selectedEra === 'prehistory' && (
              <g>
                {/* Cave arch + camp fire + Ekain horse pictogram */}
                <path d="M 30 155 Q 160 12 290 155 Z" fill="#29201b" stroke="#78350f" strokeWidth="3" />
                <path d="M 88 92 Q 112 72 135 88 Q 145 102 128 112 L 96 110 Z" fill="#ea580c" opacity="0.85" />
                <circle cx="96" cy="84" r="5" fill="#fdba74" />
                <path d="M 192 146 L 210 112 L 228 146 Z" fill="#f97316" />
                <path d="M 200 146 L 210 122 L 220 146 Z" fill="#fde047" />
                <rect x="192" y="146" width="36" height="6" rx="2" fill="#7c2d12" />
              </g>
            )}

            {selectedEra === 'antiquity' && (
              <g>
                {/* Egyptian Pyramid + Roman Aqueduct Arches + Brass Astrolabe */}
                <polygon points="36,145 92,52 148,145" fill="#d97706" stroke="#fde68a" strokeWidth="1.5" />
                <polygon points="92,52 148,145 120,145" fill="#92400e" />
                <rect x="165" y="78" width="124" height="16" fill="#d6c29f" rx="2" />
                <rect x="172" y="94" width="14" height="51" fill="#c2aa84" />
                <rect x="218" y="94" width="14" height="51" fill="#c2aa84" />
                <rect x="264" y="94" width="14" height="51" fill="#c2aa84" />
                <path d="M 186 115 A 16 16 0 0 1 218 115" fill="#0d1924" />
                <path d="M 232 115 A 16 16 0 0 1 264 115" fill="#0d1924" />
                <circle cx="240" cy="40" r="18" fill="none" stroke="#facc15" strokeWidth="3" />
                <circle cx="240" cy="40" r="11" fill="none" stroke="#f59e0b" strokeWidth="2" />
                <line x1="224" y1="40" x2="256" y2="40" stroke="#fde047" strokeWidth="2" />
              </g>
            )}

            {selectedEra === 'middle' && (
              <g>
                {/* Medieval Stone Keep + Banners + Waterwheel */}
                <rect x="78" y="64" width="94" height="82" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
                <rect x="72" y="52" width="18" height="14" fill="#94a3b8" />
                <rect x="116" y="52" width="18" height="14" fill="#94a3b8" />
                <rect x="160" y="52" width="18" height="14" fill="#94a3b8" />
                <path d="M 110 146 L 110 108 A 15 15 0 0 1 140 108 L 140 146 Z" fill="#451a03" />
                <polygon points="125,22 125,52 148,32" fill="#a78bfa" />
                <circle cx="235" cy="118" r="28" fill="none" stroke="#d97706" strokeWidth="4" />
                <line x1="207" y1="118" x2="263" y2="118" stroke="#b45309" strokeWidth="3" />
                <line x1="235" y1="90" x2="235" y2="146" stroke="#b45309" strokeWidth="3" />
                <rect x="195" y="146" width="84" height="12" fill="#0284c7" rx="3" />
              </g>
            )}

            {selectedEra === 'modern' && (
              <g>
                {/* Nao Victoria Caravel + Sea + Compass Rose */}
                <rect y="128" width="320" height="47" fill="#0369a1" />
                <path d="M 70 112 L 195 112 L 178 136 L 88 136 Z" fill="#92400e" stroke="#fde68a" strokeWidth="1.5" />
                <line x1="132" y1="42" x2="132" y2="112" stroke="#fef3c7" strokeWidth="4" />
                <path d="M 134 48 Q 178 72 134 98 Z" fill="#f8fafc" />
                <path d="M 130 56 Q 94 76 130 96 Z" fill="#e2e8f0" />
                <circle cx="252" cy="64" r="22" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
                <polygon points="252,46 258,64 252,82 246,64" fill="#ef4444" />
              </g>
            )}

            {selectedEra === 'contemporary' && (
              <g>
                {/* Steam Locomotive + Clean Solar Array + Rocket */}
                <rect y="142" width="320" height="8" fill="#475569" />
                <rect x="46" y="96" width="86" height="32" rx="5" fill="#10b981" />
                <rect x="108" y="76" width="36" height="52" rx="3" fill="#047857" />
                <rect x="58" y="74" width="14" height="22" fill="#334155" />
                <circle cx="72" cy="134" r="10" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" />
                <circle cx="104" cy="134" r="10" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" />
                <circle cx="132" cy="134" r="10" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" />
                <circle cx="65" cy="58" r="9" fill="#cbd5e1" opacity="0.65" />
                <circle cx="80" cy="44" r="12" fill="#cbd5e1" opacity="0.45" />
                <polygon points="248,40 264,90 232,90" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
                <rect x="241" y="90" width="14" height="28" fill="#f8fafc" />
                <polygon points="241,118 255,118 248,136" fill="#fb923c" />
              </g>
            )}
          </svg>

          <div className="mt-2.5 flex items-center justify-between text-[13px] font-mono text-[#536575]">
            <span>{currentEra.span}</span>
            <span style={{ color: currentEra.color }} className="font-bold">
              {currentEra.title[language]}
            </span>
          </div>
        </div>

        <div className="md:col-span-6 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[14px] font-bold text-amber-800">
              {selectedEra === 'prehistory' ? (
                <Flame className="w-4 h-4" />
              ) : selectedEra === 'antiquity' ? (
                <Landmark className="w-4 h-4" />
              ) : selectedEra === 'middle' ? (
                <ScrollText className="w-4 h-4" />
              ) : selectedEra === 'modern' ? (
                <Compass className="w-4 h-4" />
              ) : (
                <Train className="w-4 h-4" />
              )}
              <span>
                {currentEra.title[language]} · {currentEra.span}
              </span>
            </div>

            <p className="text-[14px] sm:text-[16px] text-[#35495c] leading-relaxed">
              {currentEra.turningPoint[language]}
            </p>

            <div className="p-2.5 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 space-y-1">
              <div className="text-[13px] font-semibold text-amber-800">
                {pick(language, 'Hitos y Patrimonio', 'Mugarriak eta Ondarea', 'Landmarks & Heritage')}
              </div>
              <div className="text-[14px] text-[#35495c]">{currentEra.landmark[language]}</div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 space-y-1">
              <div className="text-[13px] font-semibold text-sky-800">
                {pick(language, 'Protagonistas del saber', 'Jakintzaren protagonistak', 'Key Pioneers')}
              </div>
              <div className="text-[14px] text-[#35495c]">{currentEra.pioneer[language]}</div>
            </div>
          </div>

          <div className="text-[13px] text-[#536575]">
            {pick(
              language,
              'Clave histórica: cada etapa nace de un gran invento —fuego, escritura, imprenta o vapor.',
              'Giltza historikoa: aro bakoitza asmakizun handi batekin hasten da —sua, idazkera, inprenta edo lurruna.',
              'Key rule: each age begins with a breakthrough — fire, writing, printing, or steam power.'
            )}
          </div>
        </div>
      </div>

      {/* Interactive Era Classifier Mini-Tester */}
      <div className="p-4 rounded-xl bg-[#fbf1da] border border-amber-600/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[14px] font-bold text-amber-800">
            <Sparkles className="w-4 h-4" />
            {pick(
              language,
              'Detector del Crononauta · ¿A qué etapa pertenece esta reliquia?',
              'Krononautaren Detektagailua · Zein arotakoa da erlikia hau?',
              'Chrono-Detector · Which era does this relic belong to?'
            )}
          </div>
          {testFeedback === 'ok' && (
            <span className="text-[14px] font-bold text-emerald-800">
              ● {pick(language, '¡Etapa exacta!', 'Aro zuzena!', 'Exact era!')}
            </span>
          )}
          {testFeedback === 'wrong' && (
            <span className="text-[14px] font-bold text-rose-800">
              ▲ {pick(language, 'Explora la línea temporal', 'Aztertu denbora-lerroa', 'Check the timeline dial')}
            </span>
          )}
        </div>

        <div className="text-[16px] font-bold text-[#10283d] bg-[#fbf1da] border border-[#10283d]/15 rounded-lg px-3.5 py-2.5">
          {activeRelic.label[language]}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ERAS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => handleCheckEra(era.id)}
              className="px-2.5 py-2 rounded-lg bg-white hover:bg-white border border-[#10283d]/15 text-[14px] font-semibold text-[#35495c] transition-colors"
            >
              {era.title[language]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
