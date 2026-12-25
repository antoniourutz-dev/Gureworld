import React, { useState } from 'react';
import { Award, CheckCircle2, Droplets, Flame, Leaf, RotateCcw, Sparkles, Trees, X } from 'lucide-react';
import { AppLanguage, DifficultyLevel } from '../../types/world';
import { AudioManager } from '../../systems/AudioManager';

interface NaturaGameProps {
  language: AppLanguage;
  onClose: () => void;
  onComplete: (score: number, difficulty: DifficultyLevel) => void;
  onOpenExplainer: () => void;
}

function pick(lang: AppLanguage, es: string, eu: string, en: string): string {
  return lang === 'eu' ? eu : lang === 'en' ? en : es;
}

interface BiosphereChallenge {
  id: string;
  topic: { es: string; eu: string; en: string };
  prompt: { es: string; eu: string; en: string };
  options: { id: string; es: string; eu: string; en: string }[];
  correctId: string;
  takeaway: { es: string; eu: string; en: string };
}

const BIOSPHERE_CHALLENGES: BiosphereChallenge[] = [
  {
    id: 'photo_inputs',
    topic: { es: 'Fotosíntesis', eu: 'Fotosintesia', en: 'Photosynthesis' },
    prompt: {
      es: 'Un joven roble necesita crecer fuerte. ¿Qué combinación exacta usa para hacer la fotosíntesis?',
      eu: 'Haritz gazte batek indartsu hazi behar du. Zein konbinazio zehatz erabiltzen du fotosintesia egiteko?',
      en: 'A young oak needs to grow strong. Which exact ingredients does it use for photosynthesis?',
    },
    options: [
      {
        id: 'a',
        es: 'Luz solar + Agua (raíces) + CO₂ del aire',
        eu: 'Eguzki-argia + Ura (sustraiak) + aireko CO₂',
        en: 'Sunlight + Water (roots) + CO₂ from the air',
      },
      {
        id: 'b',
        es: 'Luz solar + agua de las raíces + oxígeno del aire',
        eu: 'Eguzki-argia + sustraietako ura + aireko oxigenoa',
        en: 'Sunlight + water from roots + oxygen from air',
      },
      {
        id: 'c',
        es: 'Luz solar + minerales del suelo + oxígeno del aire',
        eu: 'Eguzki-argia + lurreko mineralak + aireko oxigenoa',
        en: 'Sunlight + soil minerals + oxygen from air',
      },
    ],
    correctId: 'a',
    takeaway: {
      es: 'Las hojas transforman luz solar, agua y CO₂ en alimento vegetal y liberan el oxígeno que respiramos.',
      eu: 'Hostoek eguzki-argia, ura eta CO₂ landare-elikagai bihurtzen dituzte eta arnasten dugun oxigenoa askatzen dute.',
      en: 'Leaves turn sunlight, water, and CO₂ into plant food while releasing the oxygen we breathe.',
    },
  },
  {
    id: 'water_clouds',
    topic: { es: 'Ciclo del Agua', eu: 'Uraren Zikloa', en: 'Water Cycle' },
    prompt: {
      es: 'El Sol calienta el mar Cantábrico y el vapor sube al cielo frío. ¿Qué paso forma las nubes?',
      eu: 'Eguzkiak Kantauri itsasoa berotzen du eta lurruna zeru hotzera igotzen da. Zein urratsek sortzen ditu hodeiak?',
      en: 'The Sun warms the sea and water vapor rises into cool air. Which step creates clouds?',
    },
    options: [
      { id: 'a', es: 'Evaporación', eu: 'Lurrunketa', en: 'Evaporation' },
      { id: 'b', es: 'Condensación', eu: 'Kondentsazioa', en: 'Condensation' },
      { id: 'c', es: 'Precipitación', eu: 'Prezipitazioa', en: 'Precipitation' },
    ],
    correctId: 'b',
    takeaway: {
      es: 'En la condensación el vapor invisible se enfría y forma millones de gotitas diminutas que vemos como nubes.',
      eu: 'Kondentsazioan lurrun ikusezina hoztu eta hodei gisa ikusten ditugun milioika tantatxo sortzen ditu.',
      en: 'During condensation, invisible vapor cools into millions of tiny droplets forming clouds.',
    },
  },
  {
    id: 'food_chain_order',
    topic: { es: 'Cadena Trófica', eu: 'Elikadura-katea', en: 'Food Chain' },
    prompt: {
      es: '¿Qué orden muestra el flujo correcto de energía en un bosque vasco?',
      eu: 'Zein ordenak erakusten du energiaren fluxu zuzena euskal baso batean?',
      en: 'Which sequence shows the correct energy flow in a Basque forest?',
    },
    options: [
      {
        id: 'a',
        es: 'Hierba → Conejo → Zorro → Hongos',
        eu: 'Belarra → Untxia → Azeria → Onddoak',
        en: 'Grass → Rabbit → Fox → Fungi',
      },
      {
        id: 'b',
        es: 'Hongos → Zorro → Conejo → Hierba',
        eu: 'Onddoak → Azeria → Untxia → Belarra',
        en: 'Fungi → Fox → Rabbit → Grass',
      },
      {
        id: 'c',
        es: 'Hierba → Zorro → Conejo → Hongos',
        eu: 'Belarra → Azeria → Untxia → Onddoak',
        en: 'Grass → Fox → Rabbit → Fungi',
      },
    ],
    correctId: 'a',
    takeaway: {
      es: 'La hierba capta luz, el conejo come hierba y el zorro come conejos. Los hongos aprovechan restos de todos ellos. Los nutrientes se reciclan y parte de la energía se disipa como calor.',
      eu: 'Belarrak argia hartzen du, untxiak belarra jaten du eta azeriak untxiak. Onddoek guztien hondarrak baliatzen dituzte. Mantenugaiak birziklatzen dira eta energiaren zati bat bero gisa galtzen da.',
      en: 'Grass captures light, rabbits eat grass and foxes eat rabbits. Fungi break down remains from all three. Nutrients cycle and some energy dissipates as heat.',
    },
  },
  {
    id: 'pollinators',
    topic: { es: 'Polinización', eu: 'Polinizazioa', en: 'Pollination' },
    prompt: {
      es: '¿Por qué las abejas, mariposas y abejorros son vitales para bosques y huertas?',
      eu: 'Zergatik dira erleak eta tximeletak ezinbestekoak baso eta baratzetarako?',
      en: 'Why are bees, butterflies, and bumblebees vital for forests and orchards?',
    },
    options: [
      {
        id: 'a',
        es: 'Porque llevan polen de flor en flor para que nazcan frutos y semillas',
        eu: 'Lorez lore polena eramaten dutelako fruituak eta haziak sor daitezen',
        en: 'They carry pollen from flower to flower so fruits and seeds can grow',
      },
      {
        id: 'b',
        es: 'Porque llevan néctar al centro de cada flor para fecundarla',
        eu: 'Lorea ernaltzeko nektarra haren erdira eramaten dutelako',
        en: 'They fertilise each flower by bringing nectar to its centre',
      },
      {
        id: 'c',
        es: 'Porque transportan semillas de una flor a otra antes de que haya frutos',
        eu: 'Fruituak sortu aurretik haziak lore batetik bestera eramaten dituztelako',
        en: 'They transfer seeds between flowers before fruit develops',
      },
    ],
    correctId: 'a',
    takeaway: {
      es: 'El néctar sirve de alimento. El polen que viaja con el insecto puede llegar a otra flor de la misma especie y hacer posible la fecundación. Las semillas se forman después.',
      eu: 'Nektarra elikagaia da. Intsektuak daraman polena espezie bereko beste lore batera irits daiteke eta ernalketa ahalbidetu. Haziak gero sortzen dira.',
      en: 'Nectar provides food. Pollen carried by the insect can reach another flower of the same species and make fertilisation possible. Seeds develop later.',
    },
  },
  {
    id: 'habitat_rescue',
    topic: { es: 'Hábitats y Biodiversidad', eu: 'Habitatak eta Biodibertsitatea', en: 'Habitats & Biodiversity' },
    prompt: {
      es: 'El salmón atlántico (izokina) regresa desde el mar para desovar. ¿Qué hábitat limpio necesita?',
      eu: 'Izokin atlantikoa itsasotik itzultzen da arrautzak jartzera. Zein habitat garbi behar du?',
      en: 'Atlantic salmon swim back from the ocean to spawn. Which clean habitat do they need?',
    },
    options: [
      { id: 'a', es: 'Un brazo de río estancado y con poco oxígeno', eu: 'Oxigeno gutxiko ibaiadar geldia', en: 'A stagnant river channel with little oxygen' },
      {
        id: 'b',
        es: 'Un río de montaña limpio, oxigenado y sin obstáculos',
        eu: 'Mendiko ibai garbi, oxigenatu eta oztoporik gabea',
        en: 'A clean, oxygen-rich mountain river free of barriers',
      },
      { id: 'c', es: 'Un arroyo limpio tras una presa que impide el paso', eu: 'Igarobiderik gabeko presa baten atzeko erreka garbia', en: 'A clean stream above a dam that blocks all passage' },
    ],
    correctId: 'b',
    takeaway: {
      es: 'Proteger ríos limpios y bosques de ribera permite que peces, nutrias y aves prosperen juntos.',
      eu: 'Ibai garbiak eta ibaiertzeko basoak zaintzeak arrain, igaraba eta hegaztien bizitza babesten du.',
      en: 'Protecting clean rivers and riverbank forests keeps fish, otters, and birds thriving together.',
    },
  },
];

export const NaturaGame: React.FC<NaturaGameProps> = ({
  language,
  onClose,
  onComplete,
  onOpenExplainer,
}) => {
  // Keep the order stable during a retry and change it for the next round.
  const [offset, setOffset] = useState(() => Math.floor(Math.random() * 3));
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [assisted, setAssisted] = useState(false);
  const [misses,setMisses]=useState<string[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const stage = BIOSPHERE_CHALLENGES[idx];
  const shift = (offset + idx * 2) % stage.options.length;
  const options = stage.options.slice(shift).concat(stage.options.slice(0, shift));
  const isCorrect = selected === stage.correctId;

  const clue = [
    pick(language,'Piensa en lo que captan las hojas y absorben las raíces.','Pentsatu hostoek jasotzen dutenaz eta sustraiek xurgatzen dutenaz.','Think of what leaves capture and roots absorb.'),
    pick(language,'El vapor se enfría. ¿Qué aparece en un cristal frío?','Lurruna hoztu da. Zer agertzen da kristal hotzean?','Vapour cools. What forms on cold glass?'),
    pick(language,'Empieza por quien capta la energía del sol.','Hasi eguzkiaren energia hartzen duenetik.','Start with the living thing that captures sunlight.'),
    pick(language,'Al visitar flores llevan algo pegado al cuerpo.','Loreak bisitatzean zerbait daramate gorputzean itsatsita.','Something sticks to their bodies when they visit flowers.'),
    pick(language,'Debe poder nadar contra la corriente.','Korrontearen kontra igeri egin behar du.','It needs to swim upstream.'),
  ][idx];
  const handleChoose = (optId: string) => {
    if (selected) return;
    setSelected(optId);
    if (optId === stage.correctId) {
      AudioManager.playSuccess();
      if (!assisted) {
        setCorrectCount((c) => c + 1);
        setStreak((s) => s + 1);
      }
    } else {
      setMisses(prev=>[...prev,optId]);
      setAssisted(true);
      AudioManager.playError();
      setStreak(0);
    }
  };

  const handleNext = () => {
    AudioManager.playUiClick();
    if (!isCorrect) {
      setSelected(null);
      return;
    }
    setMisses([]);
    setAssisted(false);
    if (idx + 1 < BIOSPHERE_CHALLENGES.length) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      const score = Math.round((correctCount / BIOSPHERE_CHALLENGES.length) * 100);
      setFinished(true);
      if (score > 0) onComplete(score, score >= 60 ? 'avanzado' : 'basico');
    }
  };

  const handleRestart = () => {
    AudioManager.playUiClick();
    setOffset((n) => (n + 1) % 3);
    setIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setMisses([]);
    setAssisted(false);
    setStreak(0);
    setFinished(false);
  };

  const biosphereHealth = Math.round(((idx + (selected && isCorrect ? 1 : 0)) / BIOSPHERE_CHALLENGES.length) * 100);

  return (
    <div className="p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#10283d]/15 pb-4">
        <div>
          <p className="text-[14px] font-medium text-emerald-800">
            {pick(language, 'Natura · Valle de la Biosfera', 'Natura · Biosferaren Harana', 'Natura · Biosphere Valley')} ·{' '}
            {stage.topic[language]}
          </p>
          <h2 className="text-2xl font-bold text-[#10283d] mt-0.5">
            {pick(language, 'Guardián de la Biosfera', 'Biosferaren Zaindaria', 'Biosphere Guardian')}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onOpenExplainer();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-600/60 bg-emerald-100 hover:bg-emerald-100 text-[14px] font-semibold text-emerald-800 transition-colors"
          >
            <Leaf className="w-3.5 h-3.5" />
            {pick(language, 'Máquina Viva', 'Makina Bizia', 'Living Machine')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#536575] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors"
            aria-label={pick(language, 'Cerrar', 'Itxi', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Live Biosphere Health Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 h-2.5 rounded-full bg-[#efe4cc] overflow-hidden">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${Math.max(8, biosphereHealth)}%` }}
          />
        </div>
        <div className="flex items-center gap-3 text-[14px] font-mono-num shrink-0">
          <span className="text-emerald-800 font-semibold">
            {pick(language, 'Reto', 'Erronka', 'Stage')} {idx + 1}/{BIOSPHERE_CHALLENGES.length}
          </span>
          {streak > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-800 font-bold">
              <Flame className="w-3.5 h-3.5" /> ×{streak}
            </span>
          )}
        </div>
      </div>

      {finished ? (
        <div className="rounded-2xl border border-emerald-600/60 bg-[#fbf1da] p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl mx-auto bg-emerald-500 text-slate-950 flex items-center justify-center">
            <Award className="w-9 h-9" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-[#10283d]">
              {pick(language, '¡Biosfera en equilibrio!', 'Biosfera orekan!', 'Biosphere Restored!')}
            </h3>
            <p className="text-[16px] text-emerald-800 mt-1">
              {pick(
                language,
                `Has resuelto todos los retos. A la primera, ${correctCount} de ${BIOSPHERE_CHALLENGES.length}.`,
                `Erronka guztiak ebatzi dituzu. Lehen saiakeran, ${BIOSPHERE_CHALLENGES.length} erronkatik ${correctCount}.`,
                `You solved every challenge. First try, ${correctCount} out of ${BIOSPHERE_CHALLENGES.length}.`
              )}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[16px] font-semibold text-[#10283d] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              {pick(language, 'Jugar otra vez', 'Jokatu berriro', 'Play again')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-[16px] transition-colors"
            >
              {pick(language, 'Volver al Valle de la Biosfera', 'Itzuli Biosferaren Haranera', 'Back to Biosphere Valley')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#fbf1da] border border-emerald-600/60 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              {idx === 1 ? <Droplets className="w-5 h-5" /> : idx === 2 ? <Trees className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <h3 className="text-lg font-bold text-[#10283d] leading-snug">{stage.prompt[language]}</h3>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {options.map((opt) => {
              const chosen = selected === opt.id;
              const isAns = opt.id === stage.correctId;
              let cls = 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-emerald-600/60';
              if (selected) {
                if (isAns && (isCorrect || misses.length>1)) cls = 'bg-emerald-100 border-emerald-400 text-emerald-800';
                else if (chosen) cls = 'bg-rose-100 border-rose-400 text-rose-800';
                else cls = 'bg-[#fbf1da] border-[#10283d]/15 text-[#536575]';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={chosen}
                  style={misses.includes(opt.id) ? {textDecoration:'line-through',opacity:.65} : undefined}
                  disabled={Boolean(selected) || misses.includes(opt.id)}
                  onClick={() => handleChoose(opt.id)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-[16px] font-semibold transition-colors flex items-center justify-between gap-3 ${cls}`}
                >
                  <span>{opt[language]}</span>
                  {chosen && isAns && <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selected && (
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800'
                  : 'bg-amber-100 border-amber-600/60 text-amber-800'
              }`}
            >
              <div className="text-[14px] leading-relaxed">
                <strong className="mr-1.5">
                  {isCorrect
                    ? pick(language, '¡Excelente!', 'Bikain!', 'Spot on!')
                    : pick(language, 'Recuerda:', 'Gogoratu:', 'Remember:')}
                </strong>
                {isCorrect || misses.length>1 ? stage.takeaway[language] : clue}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-[14px] font-bold whitespace-nowrap shrink-0 transition-colors"
              >
                {!isCorrect ? pick(language,'Intentarlo de nuevo','Saiatu berriro','Try again') : idx + 1 < BIOSPHERE_CHALLENGES.length
                  ? pick(language, 'Siguiente reto', 'Hurrengo erronka', 'Next challenge')
                  : pick(language, 'Ver resultado', 'Ikusi emaitza', 'See result')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
