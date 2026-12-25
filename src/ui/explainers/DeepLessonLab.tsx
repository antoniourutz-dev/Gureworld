import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  FlaskConical,
  Landmark,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { AcademyId, AppLanguage } from '../../types/world';
import { AudioManager } from '../../systems/AudioManager';

interface DeepLessonLabProps {
  academyId: AcademyId;
  language: AppLanguage;
  alreadyCompleted: boolean;
  onCompleteLab: (academyId: AcademyId) => void;
}

function t(lang: AppLanguage, es: string, eu: string, en: string): string {
  return lang === 'eu' ? eu : lang === 'en' ? en : es;
}

/* ============================================================================
   1. KU MATH LAB — ADA LOVELACE GEOBOARD (SYMMETRY, AREA & PERIMETER)
   ============================================================================ */
const KuGeoboardLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  // 6x6 grid stored as 36 booleans (row 0..5, col 0..5)
  const [cells, setCells] = useState<boolean[]>(() => {
    const arr = Array(36).fill(false);
    // Starter 2x2 center square
    arr[2 * 6 + 2] = true;
    arr[2 * 6 + 3] = true;
    arr[3 * 6 + 2] = true;
    arr[3 * 6 + 3] = true;
    return arr;
  });
  const [mirrorMode, setMirrorMode] = useState(true);

  const toggleCell = (r: number, c: number) => {
    AudioManager.playUiClick();
    setCells((prev) => {
      const next = [...prev];
      const idx = r * 6 + c;
      const val = !next[idx];
      next[idx] = val;
      if (mirrorMode) {
        const mc = 5 - c;
        next[r * 6 + mc] = val;
      }
      return next;
    });
  };

  const metrics = useMemo(() => {
    let area = 0;
    let perimeter = 0;
    let symmetric = true;

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const active = cells[r * 6 + c];
        if (active !== cells[r * 6 + (5 - c)]) {
          symmetric = false;
        }
        if (!active) continue;
        area += 1;
        // Count exposed edges
        if (r === 0 || !cells[(r - 1) * 6 + c]) perimeter += 1;
        if (r === 5 || !cells[(r + 1) * 6 + c]) perimeter += 1;
        if (c === 0 || !cells[r * 6 + (c - 1)]) perimeter += 1;
        if (c === 5 || !cells[r * 6 + (c + 1)]) perimeter += 1;
      }
    }
    const goalMet = area === 8 && perimeter === 12 && symmetric;
    return { area, perimeter, symmetric, goalMet };
  }, [cells]);

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-sky-600/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-bold text-sky-800">
            {t(
              lang,
              'Taller de Ada Lovelace · Constructor de Simetrías y Áreas',
              'Ada Lovelaceren Tailerra · Simetria eta Azalera Eraikitzailea',
              'Ada Lovelace Workshop · Symmetry & Area Geoboard'
            )}
          </div>
          <p className="text-[14px] text-[#35495c] mt-0.5">
            {t(
              lang,
              'Esculpe en el plano una figura SIMÉTRICA con Área = 8 u² y Perímetro = 12 u exactos.',
              'Eraiki planoan irudi SIMETRIKO bat: Azalera = 8 u² eta Perimetroa = 12 u zehatz.',
              'Sculpt a SYMMETRIC blueprint shape with exact Area = 8 u² and Perimeter = 12 u.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            AudioManager.playUiClick();
            setCells(Array(36).fill(false));
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#35495c]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t(lang, 'Limpiar', 'Garbitu', 'Clear')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left Interactive Geoboard Stage */}
        <div className="md:col-span-7 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 flex flex-col items-center">
          <div className="relative grid grid-cols-6 gap-1.5 p-2 rounded-lg bg-white border border-sky-600/60">
            {/* Vertical symmetry axis guide */}
            <div className="pointer-events-none absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-0.5 bg-amber-100" />
            {Array.from({ length: 36 }, (_, idx) => {
              const r = Math.floor(idx / 6);
              const c = idx % 6;
              const on = cells[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCell(r, c)}
                  aria-label={`Tile ${r + 1},${c + 1}`}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-md border transition-all ${
                    on
                      ? 'bg-sky-100 border-sky-200 shadow-inner'
                      : 'bg-white border-[#10283d]/15 hover:border-sky-600/60'
                  }`}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center gap-3 text-[13px] text-[#536575]">
            <span className="text-amber-800 font-semibold">
              | {t(lang, 'Eje de simetría vertical', 'Simetria-ardatz bertikala', 'Vertical symmetry axis')}
            </span>
            <button
              type="button"
              onClick={() => setMirrorMode((v) => !v)}
              className={`px-2.5 py-1 rounded-md text-[13px] font-semibold border transition-colors ${
                mirrorMode
                  ? 'bg-amber-100 border-amber-600/60 text-amber-800'
                  : 'bg-[#10283d]/5 border-[#10283d]/15 text-[#35495c]'
              }`}
            >
              {t(lang, 'Espejo', 'Ispilua', 'Mirror')}: {mirrorMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Right Concept & Metrics Deck */}
        <div className="md:col-span-5 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-2.5">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#35495c]">{t(lang, 'Área actual', 'Azalera', 'Current Area')}</span>
              <span className="font-mono-num font-bold text-[#10283d]">
                {metrics.area} / 8 u²{' '}
                <span className={metrics.area === 8 ? 'text-emerald-800' : 'text-amber-800'}>
                  {metrics.area === 8 ? '● OK' : '▲'}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#35495c]">
                {t(lang, 'Perímetro actual', 'Perimetroa', 'Current Perimeter')}
              </span>
              <span className="font-mono-num font-bold text-[#10283d]">
                {metrics.perimeter} / 12 u{' '}
                <span className={metrics.perimeter === 12 ? 'text-emerald-800' : 'text-amber-800'}>
                  {metrics.perimeter === 12 ? '● OK' : '▲'}
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#35495c]">{t(lang, 'Simetría bilateral', 'Simetria', 'Symmetry')}</span>
              <span className="font-mono-num font-bold">
                {metrics.symmetric && metrics.area > 0 ? (
                  <span className="text-emerald-800">
                    ● {t(lang, 'SIMÉTRICA', 'SIMETRIKOA', 'SYMMETRIC')}
                  </span>
                ) : (
                  <span className="text-amber-800">
                    ▲ {t(lang, 'ASIMÉTRICA', 'ASIMETRIKOA', 'ASYMMETRIC')}
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 text-[14px] text-[#35495c] leading-relaxed">
            <div className="font-bold text-sky-800 mb-1">
              {t(lang, 'Idea de Ada Lovelace', 'Ada Lovelaceren ideia', 'Ada Lovelace’s Insight')}
            </div>
            {t(
              lang,
              'La misma área (8 cuadrados) puede tener distinto perímetro: una fila larga mide 18 u de borde, mientras que un bloque compacto 4×2 reduce el contorno a 12 u.',
              'Azalera berdinak (8 lauki) perimetro ezberdina izan dezake: lerro luze batek 18 u ditu, baina 4×2 bloke trinko batek 12 u-ra murrizten du ertza.',
              'The same area (8 tiles) can have very different perimeters: a long strip has perimeter 18 u, while a compact 4×2 rectangle minimizes the border to 12 u.'
            )}
          </div>

          <button
            type="button"
            disabled={!metrics.goalMet}
            onClick={() => {
              AudioManager.playSuccess();
              onComplete();
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-colors ${
              metrics.goalMet
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {completed
              ? t(lang, 'Plano Validado (+70 XP ya ganados)', 'Planoa Balioztatuta', 'Blueprint Verified')
              : metrics.goalMet
                ? t(
                    lang,
                    'Certificar Plano Geométrico (+70 XP)',
                    'Ziurtatu Planoa (+70 XP)',
                    'Certify Blueprint (+70 XP)'
                  )
                : t(
                    lang,
                    'Ajusta a Área 8 y Perímetro 12',
                    'Doitu Azalera 8 eta Perimetroa 12ra',
                    'Match Area 8 & Perimeter 12'
                  )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. DOINU MUSIC LAB — CLARA SCHUMANN 8-BEAT MELODY & TXALAPARTA SEQUENCER
   ============================================================================ */
const SEQUENCER_TRACKS = [
  { id: 'sol', label: 'Sol (G5)', freq: 783.99, color: '#38bdf8' },
  { id: 'mi', label: 'Mi (E5)', freq: 659.25, color: '#a78bfa' },
  { id: 'do', label: 'Do (C5)', freq: 523.25, color: '#34d399' },
  { id: 'txala', label: 'Txalaparta', freq: 220.0, color: '#f59e0b' },
];

const DoinuSequencerLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  // Compose from a blank score so the sample cannot earn the composition credit.
  const [grid, setGrid] = useState<boolean[][]>(() =>
    Array.from({ length: 4 }, () => Array<boolean>(8).fill(false))
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState<number>(-1);
  const [hasListened, setHasListened] = useState(false);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  useEffect(() => {
    if (!isPlaying) {
      setPlayStep(-1);
      return;
    }
    let step = 0;
    const playTick = () => {
      setPlayStep(step);
      const cur = gridRef.current;
      cur.forEach((row, rIdx) => {
        if (row[step]) {
          const track = SEQUENCER_TRACKS[rIdx];
          AudioManager.playPianoNote(
            track.freq,
            rIdx === 3 ? 0.25 : 0.45,
            0.32,
            rIdx === 3 ? 'txalaparta' : 'piano'
          );
        }
      });
      if (step === 7) setHasListened(true);
      step = (step + 1) % 8;
    };
    playTick();
    const id = window.setInterval(playTick, 310);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const toggleCell = (r: number, c: number) => {
    setIsPlaying(false);
    setHasListened(false);
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = !next[r][c];
      if (next[r][c]) {
        const track = SEQUENCER_TRACKS[r];
        AudioManager.playPianoNote(track.freq, r === 3 ? 0.25 : 0.42, 0.32, r === 3 ? 'txalaparta' : 'piano');
      }
      return next;
    });
  };

  const stats = useMemo(() => {
    let activeNotes = 0;
    let activeTracks = 0;
    grid.forEach((row) => {
      const count = row.filter(Boolean).length;
      activeNotes += count;
      if (count > 0) activeTracks += 1;
    });
    return { activeNotes, activeTracks, ready: activeNotes >= 6 && activeTracks >= 2 && hasListened };
  }, [grid, hasListened]);

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-amber-600/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[14px] font-bold text-amber-800">
            {t(
              lang,
              'Estudio de Clara Schumann · Secuenciador de 8 Tiempos',
              'Clara Schumannen Estudioa · 8 Denborako Sekuentziadorea',
              'Clara Schumann Studio · 8-Beat Melody & Rhythm Sequencer'
            )}
          </div>
          <p className="text-[14px] text-[#35495c] mt-0.5">
            {t(
              lang,
              'Activa al menos 6 notas en 2 o más pistas y reproduce los ocho pasos de tu obra.',
              'Aktibatu gutxienez 6 nota 2 pista edo gehiagotan eta entzun zortzi urratsak.',
              'Place at least 6 notes across 2+ tracks and play all eight steps.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[14px] font-bold transition-colors ${
              isPlaying
                ? 'bg-rose-400 text-slate-950 hover:bg-rose-300'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying
              ? t(lang, 'Detener', 'Gelditu', 'Stop')
              : t(lang, 'Reproducir', 'Erreproduzitu', 'Play Loop')}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setHasListened(false);
              setGrid(Array.from({ length: 4 }, () => Array(8).fill(false)));
            }}
            className="px-2.5 py-2 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#35495c]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive 4x8 Sequencer Matrix */}
      <div className="p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 overflow-x-auto">
        <div className="min-w-[460px] space-y-2">
          <div className="grid grid-cols-[110px_repeat(8,1fr)] gap-1.5 text-[10px] font-mono-num text-slate-400 text-center">
            <div className="text-left pl-1">{t(lang, 'Pista', 'Pista', 'Track')}</div>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((b) => (
              <div key={b} className={playStep === b - 1 ? 'text-amber-800 font-bold' : 'text-[#536575]'}>
                {b}
              </div>
            ))}
          </div>

          {SEQUENCER_TRACKS.map((track, rIdx) => (
            <div key={track.id} className="grid grid-cols-[110px_repeat(8,1fr)] gap-1.5 items-center">
              <div className="text-[14px] font-semibold text-[#35495c] flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: track.color }}
                />
                {track.label}
              </div>
              {grid[rIdx].map((active, cIdx) => {
                const isHead = playStep === cIdx;
                return (
                  <button
                    key={cIdx}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCell(rIdx, cIdx)}
                    className={`h-10 rounded-lg border transition-all ${
                      isHead ? 'ring-2 ring-amber-300/80' : ''
                    }`}
                    style={{
                      backgroundColor: active ? track.color : '#13202d',
                      borderColor: active ? '#ffffff88' : 'rgba(255,255,255,0.08)',
                      opacity: active ? 1 : 0.85,
                    }}
                    aria-label={`${track.label} beat ${cIdx + 1}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Status + Complete */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
        <div className="text-[14px] text-[#35495c] font-mono-num flex flex-wrap gap-3">
          <span>
            {t(lang, 'Notas', 'Notak', 'Notes')}:{' '}
            <strong className="text-[#10283d]">{stats.activeNotes}/6</strong>
          </span>
          <span>
            {t(lang, 'Pistas', 'Pistak', 'Tracks')}:{' '}
            <strong className="text-[#10283d]">{stats.activeTracks}/2</strong>
          </span>
          <span className={hasListened ? 'text-emerald-800' : 'text-amber-800'}>
            <Volume2 className="w-3.5 h-3.5 inline mr-1" />
            {hasListened
              ? t(lang, 'Escuchada', 'Entzunda', 'Listened')
              : t(lang, 'Pulsa Reproducir', 'Sakatu Erreproduzitu', 'Press Play')}
          </span>
        </div>

        <button
          type="button"
          disabled={!stats.ready}
          onClick={() => {
            setIsPlaying(false);
            AudioManager.playSuccess();
            onComplete();
          }}
          className={`px-4 py-2 rounded-xl text-[14px] font-bold inline-flex items-center gap-1.5 transition-colors ${
            stats.ready
              ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
              : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {completed
            ? t(lang, 'Obra Guardada', 'Lana Gordeta', 'Composition Saved')
            : t(
                lang,
                'Guardar Composición (+70 XP)',
                'Gorde Konposizioa (+70 XP)',
                'Save Composition (+70 XP)'
              )}
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   3. BIRA BASQUE LAB — BIZENTA MOGEL LIVING BASQUE FABLE BUILDER
   ============================================================================ */
interface FableChoice {
  id: string;
  eu: string;
  es: string;
  en: string;
  color: string;
}

const FABLE_HEROES: FableChoice[] = [
  { id: 'azeria', eu: 'Azeri argia', es: 'La zorra astuta', en: 'The clever fox', color: '#f97316' },
  { id: 'hontza', eu: 'Hontz jakintsua', es: 'El búho sabio', en: 'The wise owl', color: '#a78bfa' },
  { id: 'erlea', eu: 'Erle langilea', es: 'La abeja trabajadora', en: 'The hardworking bee', color: '#facc15' },
];

const FABLE_SETTINGS: FableChoice[] = [
  { id: 'zubia', eu: 'ibaiko zubi zaharrean', es: 'en el viejo puente del río', en: 'at the old river bridge', color: '#38bdf8' },
  { id: 'haritza', eu: 'haritz handiaren azpian', es: 'bajo el gran roble', en: 'beneath the ancient oak', color: '#34d399' },
  { id: 'mendia', eu: 'Anbotoko mendi tontorrean', es: 'en la cima del monte Anboto', en: 'atop Mount Anboto', color: '#f472b6' },
];

interface FableMoral extends FableChoice {
  meaning: Record<AppLanguage, string>;
}

const FABLE_MORALS: FableMoral[] = [
  {
    id: 'elkarlana',
    eu: '«Elkarrekin lan eginez, mendiak ere mugitzen dira.»',
    es: '«Trabajando juntos, hasta las montañas se mueven.»',
    en: '"Working together, even mountains can move."',
    color: '#34d399',
    meaning: {
      es: 'Cooperar en equipo logra metas enormes',
      eu: 'Taldean eta elkarlanean helburu handiak lortzen dira',
      en: 'Teamwork achieves giant goals together',
    },
  },
  {
    id: 'jakinmina',
    eu: '«Galdetzen duenak bidea aurkitzen du.»',
    es: '«Quien pregunta con curiosidad encuentra el camino.»',
    en: '"The one who asks with curiosity finds the path."',
    color: '#38bdf8',
    meaning: {
      es: 'Hacer preguntas y sentir curiosidad nos guía',
      eu: 'Galderak egiteak eta jakin-minak bidea argitzen dute',
      en: 'Asking curious questions lights the way forward',
    },
  },
  {
    id: 'pazientzia',
    eu: '«Pazientziaz eta bihotzez, hazi txikia haritz bihurtzen da.»',
    es: '«Con paciencia y corazón, la semilla pequeña se hace roble.»',
    en: '"With patience and heart, a tiny seed becomes a mighty oak."',
    color: '#fbbf24',
    meaning: {
      es: 'La constancia y el cariño hacen crecer lo pequeño',
      eu: 'Iraunkortasunez eta maitasunez txikia handi bihurtzen da',
      en: 'Steady patience and heart help small beginnings grow strong',
    },
  },
];

const BiraFableLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  const [heroId, setHeroId] = useState<string>('azeria');
  const [settingId, setSettingId] = useState<string>('haritza');
  const [moralId, setMoralId] = useState<string>('elkarlana');
  const [pickedMeaningId, setPickedMeaningId] = useState<string | null>(null);
  const interactedCount =
    Number(heroId !== 'azeria') + Number(settingId !== 'haritza') + Number(moralId !== 'elkarlana');

  const hero = FABLE_HEROES.find((h) => h.id === heroId) ?? FABLE_HEROES[0];
  const setting = FABLE_SETTINGS.find((s) => s.id === settingId) ?? FABLE_SETTINGS[0];
  const moral = FABLE_MORALS.find((m) => m.id === moralId) ?? FABLE_MORALS[0];
  const comprehensionSolved = completed || pickedMeaningId === moral.id;
  const wrongMeaning = pickedMeaningId !== null && pickedMeaningId !== moral.id;

  const basqueStory = `${hero.eu} ${setting.eu} ibili zen, eta lagunei hau irakatsi zien: ${moral.eu}`;
  const translatedStory =
    lang === 'en'
      ? `${hero.en} walked ${setting.en}, and taught friends this lesson: ${comprehensionSolved ? moral.en : '…'}`
      : `${hero.es} caminó ${setting.es}, y enseñó a sus amigos esta lección: ${comprehensionSolved ? moral.es : '…'}`;

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-emerald-600/60">
        <div className="text-[14px] font-bold text-emerald-800">
          {t(
            lang,
            'Taller de Bizenta Mogel · Crea tu Fábula Ilustrada en Euskera',
            'Bizenta Mogelen Tailerra · Sortu Zure Alegia Ilustratua',
            'Bizenta Mogel Workshop · Craft an Illustrated Basque Fable'
          )}
        </div>
        <p className="text-[14px] text-[#35495c] mt-0.5">
          {t(
            lang,
            'Personaliza tu fábula en euskera y demuestra qué enseña el proverbio (atsotitza) elegido antes de publicarla.',
            'Pertsonalizatu zure alegia euskaraz eta erakutsi aukeratutako atsotitzaren esanahia argitaratu aurretik.',
            'Customize your Basque fable and match the meaning of your chosen Basque proverb before publishing.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Live Illustrated SVG Basque Storybook Stage */}
        <div className="md:col-span-6 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
          <svg viewBox="0 0 320 175" className="w-full h-44 rounded-lg bg-white border border-[#10283d]/15">
            {/* Sky & Basque mountains */}
            <rect width="320" height="175" fill="#0d2229" />
            <circle cx="268" cy="36" r="18" fill="#fde68a" opacity="0.9" />
            <polygon points="0,135 75,55 150,135" fill="#134e4a" />
            <polygon points="105,135 205,40 310,135" fill="#115e59" />
            <rect y="132" width="320" height="43" fill="#166534" />

            {/* Setting motif */}
            {settingId === 'zubia' && (
              <g>
                <rect x="0" y="146" width="320" height="20" fill="#0284c7" opacity="0.85" />
                <path d="M 85 150 Q 160 105 235 150" stroke="#e2e8f0" strokeWidth="8" fill="none" />
                <line x1="85" y1="150" x2="235" y2="150" stroke="#94a3b8" strokeWidth="4" />
              </g>
            )}
            {settingId === 'haritza' && (
              <g>
                <rect x="214" y="88" width="18" height="52" rx="3" fill="#78350f" />
                <circle cx="223" cy="72" r="34" fill="#15803d" />
                <circle cx="198" cy="82" r="22" fill="#22c55e" />
                <circle cx="246" cy="84" r="20" fill="#16a34a" />
              </g>
            )}
            {settingId === 'mendia' && (
              <g>
                <polygon points="150,135 215,32 280,135" fill="#334155" />
                <polygon points="196,62 215,32 234,62" fill="#f8fafc" opacity="0.85" />
                <circle cx="215" cy="95" r="14" fill="#0f172a" />
              </g>
            )}

            {/* Protagonist badge */}
            <g transform="translate(88, 114)">
              <circle cx="0" cy="0" r="22" fill={hero.color} opacity="0.95" />
              <circle cx="-7" cy="-5" r="3" fill="#0f172a" />
              <circle cx="7" cy="-5" r="3" fill="#0f172a" />
              <path d="M -6 6 Q 0 11 6 6" stroke="#0f172a" strokeWidth="2.5" fill="none" />
              {heroId === 'azeria' && (
                <>
                  <polygon points="-18,-12 -8,-28 -2,-15" fill="#ea580c" />
                  <polygon points="18,-12 8,-28 2,-15" fill="#ea580c" />
                </>
              )}
              {heroId === 'hontza' && (
                <polygon points="0,-2 -4,5 4,5" fill="#facc15" />
              )}
              {heroId === 'erlea' && (
                <>
                  <ellipse cx="-16" cy="-16" rx="10" ry="6" fill="#e0f2fe" opacity="0.8" />
                  <ellipse cx="16" cy="-16" rx="10" ry="6" fill="#e0f2fe" opacity="0.8" />
                </>
              )}
            </g>
          </svg>

          <div className="p-3 rounded-lg bg-white border border-emerald-600/60 space-y-1.5">
            <div className="text-[14px] font-bold text-emerald-800">Ipui Onak · Euskara</div>
            <p className="text-[16px] font-semibold text-[#10283d] leading-snug">{basqueStory}</p>
            {lang !== 'eu' && (
              <p className="text-[14px] text-[#536575] italic leading-snug">{translatedStory}</p>
            )}
          </div>
        </div>

        {/* Controls Deck */}
        <div className="md:col-span-6 space-y-3">
          <div className="space-y-1.5">
            <label className="text-[13px] font-bold uppercase tracking-wider text-[#536575]">
              1. {t(lang, 'Protagonista', 'Protagonista', 'Hero')}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {FABLE_HEROES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setHeroId(item.id);
                  }}
                  className={`p-2 rounded-lg border text-left text-[14px] transition-colors ${
                    heroId === item.id
                      ? 'bg-emerald-100 border-emerald-400 text-[#10283d] font-bold'
                      : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                  }`}
                >
                  <div>{item.eu}</div>
                  {lang !== 'eu' && (
                    <div className="text-[13px] text-[#536575] mt-0.5">
                      {lang === 'en' ? item.en : item.es}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-bold uppercase tracking-wider text-[#536575]">
              2. {t(lang, 'Escenario del País Vasco', 'Euskal Herriko Lekua', 'Basque Setting')}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {FABLE_SETTINGS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setSettingId(item.id);
                  }}
                  className={`px-3 py-2 rounded-lg border text-left text-[14px] flex items-center justify-between gap-2 transition-colors ${
                    settingId === item.id
                      ? 'bg-emerald-100 border-emerald-400 text-[#10283d] font-bold'
                      : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                  }`}
                >
                  <span>{item.eu}</span>
                  {lang !== 'eu' && (
                    <span className="text-[13px] text-[#536575]">
                      {lang === 'en' ? item.en : item.es}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-bold uppercase tracking-wider text-[#536575]">
              3. {t(lang, 'Moraleja (Atsotitza)', 'Irakaspena (Atsotitza)', 'Basque Moral')}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              {FABLE_MORALS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setMoralId(item.id);
                    setPickedMeaningId(null);
                  }}
                  className={`px-3 py-2 rounded-lg border text-left text-[14px] transition-colors ${
                    moralId === item.id
                      ? 'bg-emerald-100 border-emerald-400 text-[#10283d] font-bold'
                      : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                  }`}
                >
                  <div>{item.eu}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Proverb Comprehension Check */}
          <div className="p-3 rounded-xl bg-[#fbf1da] border border-amber-600/60 space-y-2">
            <div className="text-[13px] font-bold uppercase tracking-wider text-amber-800">
              4.{' '}
              {t(
                lang,
                '¿Qué enseña tu moraleja en euskera?',
                'Zer irakasten du zure atsotitzak?',
                'What does your Basque proverb teach?'
              )}
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {[FABLE_MORALS[1], FABLE_MORALS[2], FABLE_MORALS[0]].map((opt) => {
                const selected = pickedMeaningId === opt.id;
                const isRight = opt.id === moral.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (isRight) AudioManager.playSuccess();
                      else AudioManager.playUiClick();
                      setPickedMeaningId(opt.id);
                    }}
                    className={`px-3 py-2 rounded-lg border text-left text-[14px] transition-colors ${
                      selected && isRight
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-800 font-bold'
                        : selected && !isRight
                          ? 'bg-rose-100 border-rose-400 text-rose-800'
                          : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                    }`}
                  >
                    {opt.meaning[lang]}
                  </button>
                );
              })}
            </div>
            {wrongMeaning && (
              <p className="text-[13px] text-rose-800">
                {t(
                  lang,
                  'Fíjate en las palabras clave del proverbio en euskera e inténtalo de nuevo.',
                  'Begiratu arretaz atsotitzaren hitz gakoei eta saiatu berriro.',
                  'Look closely at the key Basque words in the proverb and try again.'
                )}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={(interactedCount < 2 || !comprehensionSolved) && !completed}
            onClick={() => {
              AudioManager.playSuccess();
              onComplete();
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-colors ${
              (interactedCount >= 2 && comprehensionSolved) || completed
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {completed
              ? t(lang, 'Fábula Publicada (+70 XP)', 'Alegia Argitaratuta', 'Fable Published')
              : interactedCount < 2
                ? t(lang, 'Personaliza al menos 2 elementos', 'Pertsonalizatu gutxienez 2 elementu', 'Customize at least 2 parts')
                : !comprehensionSolved
                  ? t(lang, 'Responde el paso 4 para publicar', 'Erantzun 4. urratsa argitaratzeko', 'Solve step 4 to publish')
                  : t(lang, 'Publicar Fábula en Euskera (+70 XP)', 'Argitaratu Alegia (+70 XP)', 'Publish Basque Fable (+70 XP)')}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. ZIENTZIA SCIENCE LAB — MARIE CURIE SPECTRUM & SAFE X-RAY SCANNER
   ============================================================================ */
interface SpecimenDef {
  id: string;
  name: Record<AppLanguage, string>;
  densityClue: Record<AppLanguage, string>;
  hiddenFinding: Record<AppLanguage, string>;
  minEnergy: number;
  maxEnergy: number;
}

const CURIE_SPECIMENS: SpecimenDef[] = [
  {
    id: 'pitchblende',
    name: { es: 'Mineral Pechblenda', eu: 'Pekblenda Minerala', en: 'Pitchblende Mineral' },
    densityClue: {
      es: 'Densidad muy alta',
      eu: 'Dentsitate oso handia',
      en: 'Very high density',
    },
    hiddenFinding: {
      es: 'El mineral presenta zonas de distinta densidad. Una radiografía por sí sola no identifica los elementos.',
      eu: 'Mineralak dentsitate desberdineko eremuak ditu. Erradiografia batek bakarrik ezin ditu elementuak identifikatu.',
      en: 'The mineral has areas of different density. An X-ray alone cannot identify its elements.',
    },
    minEnergy: 76,
    maxEnergy: 96,
  },
  {
    id: 'fossil',
    name: { es: 'Roca con Fósil', eu: 'Fosildun Harria', en: 'Fossilized Stone' },
    densityClue: {
      es: 'Caliza · densidad media',
      eu: 'Kareharria · dentsitate ertaina',
      en: 'Limestone · medium density',
    },
    hiddenFinding: {
      es: 'Esqueleto de pez prehistórico visible gracias a rayos X penetrantes sin romper la roca.',
      eu: 'Historiaurreko arrainaren eskeletoa agerian harria hautsi gabe X izpiei esker.',
      en: 'Prehistoric fish skeleton revealed inside solid rock without cracking it open.',
    },
    minEnergy: 65,
    maxEnergy: 84,
  },
  {
    id: 'bone',
    name: {
      es: 'Estudio Médico (Petite Curie)',
      eu: 'Medikuntza Eskanerra',
      en: 'Medical Scan (Petite Curie)',
    },
    densityClue: {
      es: 'Hueso · densidad media-alta',
      eu: 'Hezurra · dentsitate ertain-handia',
      en: 'Bone · medium-high density',
    },
    hiddenFinding: {
      es: 'Radiografía clara del hueso: las ambulancias móviles de Curie ayudaron a curar a miles de personas.',
      eu: 'Hezurraren erradiografia argia: Curieren anbulantziek milaka pertsona sendatu zituzten.',
      en: 'Clear bone radiograph: Marie Curie’s mobile X-ray vans helped doctors save thousands.',
    },
    minEnergy: 70,
    maxEnergy: 92,
  },
];

const ZientziaCurieLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  const [energy, setEnergy] = useState(35); // 0..100
  const [selectedId, setSelectedId] = useState<string>('pitchblende');
  const [scannedIds, setScannedIds] = useState<string[]>([]);

  const specimen = CURIE_SPECIMENS.find((s) => s.id === selectedId) ?? CURIE_SPECIMENS[0];
  const inBand = energy >= specimen.minEnergy && energy <= specimen.maxEnergy;

  const bandLabel =
    energy < 25
      ? t(lang, 'Ondas de Radio (baja energía)', 'Irrati-uhinak', 'Radio Waves (low energy)')
      : energy < 52
        ? t(lang, 'Luz Visible (arcoíris)', 'Argi Ikusgaia', 'Visible Light (rainbow)')
        : energy < 65
          ? t(lang, 'Ultravioleta (UV)', 'Ultramorea (UV)', 'Ultraviolet (UV)')
          : t(lang, 'Rayos X (simulación)', 'X izpiak (simulazioa)', 'X-rays (simulation)');

  const wavePath = useMemo(() => {
    const cycles = 2 + (energy / 100) * 14;
    const pts: string[] = [];
    for (let x = 0; x <= 280; x += 4) {
      const y = 32 + Math.sin((x / 280) * Math.PI * 2 * cycles) * 18;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [energy]);

  const handleScan = () => {
    if (!inBand) return;
    AudioManager.playSuccess();
    if (scannedIds.includes(specimen.id)) return;
    const next = [...scannedIds, specimen.id];
    setScannedIds(next);
    if (next.length === 3) onComplete();
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-cyan-600/60">
        <div className="text-[14px] font-bold text-cyan-800">
          {t(
            lang,
            'Laboratorio de Marie Curie · Espectro de Ondas y Escáner de Rayos X',
            'Marie Curieren Laborategia · Uhin Espektroa eta X Izpi Eskanerra',
            'Marie Curie’s Lab · Electromagnetic Spectrum & Safe X-Ray Scanner'
          )}
        </div>
        <p className="text-[14px] text-[#35495c] mt-0.5">
          {t(
            lang,
            'Sube la energía de la onda hasta la banda de Rayos X y escanea las 3 muestras para ver su interior sin abrirlas.',
            'Igo uhinaren energia X Izpien bandara eta eskaneatu 3 laginak barrualdea ikusteko.',
            'Tune the wave energy slider into the X-Ray band and scan all 3 specimens to reveal what lies inside.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Interactive X-Ray Viewport & Live Wave Oscilloscope */}
        <div className="md:col-span-7 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
          {/* Live wave frequency */}
          <div className="p-2.5 rounded-lg bg-[#fbf1da] border border-cyan-600/60">
            <div className="flex items-center justify-between text-[13px] mb-1">
              <span className="text-cyan-800 font-semibold">{bandLabel}</span>
              <span className="font-mono-num text-[#10283d] font-bold">{energy} keV</span>
            </div>
            <svg viewBox="0 0 280 64" className="w-full h-14">
              <line x1="0" y1="32" x2="280" y2="32" stroke="#1e293b" strokeWidth="1" />
              <path
                d={wavePath}
                fill="none"
                stroke={energy >= 65 ? '#22d3ee' : energy >= 25 ? '#facc15' : '#f97316'}
                strokeWidth="2.5"
              />
            </svg>
          </div>

          {/* Specimen X-Ray viewer */}
          <div className="p-3 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 flex flex-col items-center">
            <svg viewBox="0 0 240 120" className="w-full h-28">
              <rect width="240" height="120" rx="8" fill="#060d14" />
              {/* Outer shell fades as X-ray energy increases */}
              <ellipse
                cx="120"
                cy="60"
                rx="78"
                ry="42"
                fill="#475569"
                opacity={Math.max(0.18, 1 - energy / 110)}
              />
              {/* Internal structure revealed inside X-ray band */}
              <g opacity={inBand || scannedIds.includes(specimen.id) ? 1 : 0.12}>
                {specimen.id === 'pitchblende' && (
                  <>
                    <circle cx="120" cy="60" r="14" fill="#22d3ee" />
                    <ellipse cx="120" cy="60" rx="38" ry="14" stroke="#67e8f9" strokeWidth="2" fill="none" />
                    <ellipse
                      cx="120"
                      cy="60"
                      rx="38"
                      ry="14"
                      transform="rotate(60 120 60)"
                      stroke="#a78bfa"
                      strokeWidth="2"
                      fill="none"
                    />
                    <ellipse
                      cx="120"
                      cy="60"
                      rx="38"
                      ry="14"
                      transform="rotate(-60 120 60)"
                      stroke="#34d399"
                      strokeWidth="2"
                      fill="none"
                    />
                  </>
                )}
                {specimen.id === 'fossil' && (
                  <g stroke="#e0f2fe" strokeWidth="3" fill="none">
                    <line x1="72" y1="60" x2="165" y2="60" />
                    <line x1="95" y1="42" x2="95" y2="78" />
                    <line x1="112" y1="38" x2="112" y2="82" />
                    <line x1="129" y1="42" x2="129" y2="78" />
                    <polygon points="165,60 184,45 184,75" fill="#bae6fd" />
                  </g>
                )}
                {specimen.id === 'bone' && (
                  <g fill="#e0f2fe">
                    <rect x="74" y="52" width="92" height="16" rx="6" />
                    <circle cx="74" cy="52" r="10" />
                    <circle cx="74" cy="68" r="10" />
                    <circle cx="166" cy="52" r="10" />
                    <circle cx="166" cy="68" r="10" />
                  </g>
                )}
              </g>
            </svg>
            <div className="text-[14px] text-center mt-2">
              {scannedIds.includes(specimen.id) ? (
                <span className="text-emerald-800 font-medium">{specimen.hiddenFinding[lang]}</span>
              ) : inBand ? (
                <span className="text-cyan-800 font-semibold">
                  ● {t(lang, '¡Señal enfocada! Pulsa Escanear Muestra.', 'Seinalea fokatuta! Sakatu Eskaneatu.', 'Signal locked! Press Scan Specimen.')}
                </span>
              ) : energy < specimen.minEnergy ? (
                <span className="text-amber-800">
                  ▲{' '}
                  {energy < 65
                    ? t(
                        lang,
                        'Ondas demasiado suaves: sube la energía hasta la banda de Rayos X.',
                        'Uhin leunegiak: igo energia X izpien bandaraino.',
                        'Waves too weak to penetrate: raise energy into the X-Ray band.'
                      )
                    : t(
                        lang,
                        'Casi enfocado: sube un poco más la energía para atravesar esta densidad.',
                        'Ia fokatuta: igo energia pixka bat gehiago dentsitate hau zeharkatzeko.',
                        'Getting close: increase energy slightly more to penetrate this density.'
                      )}
                </span>
              ) : (
                <span className="text-amber-800">
                  ▼{' '}
                  {t(
                    lang,
                    'Haz demasiado intenso: baja un poco la energía para enfocar con claridad.',
                    'Izpia biziegia da: jaitsi energia pixka bat garbi fokatzeko.',
                    'Beam too intense: lower the energy slightly to bring the interior into focus.'
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls Deck */}
        <div className="md:col-span-5 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-2">
            <label className="text-[14px] font-bold text-[#10283d] flex justify-between">
              <span>{t(lang, 'Energía de Onda', 'Uhin Energia', 'Wave Energy')}</span>
              <span className="font-mono-num text-cyan-800">{energy} keV</span>
            </label>
            <input
              type="range"
              min={5}
              max={100}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <div className="flex justify-between text-[13px] text-[#536575] font-mono-num">
              <span>{t(lang, 'Radio', 'Irratia', 'Radio')}</span>
              <span>{t(lang, 'Luz', 'Argia', 'Light')}</span>
              <span>UV</span>
              <span>{t(lang, 'Rayos X', 'X izpiak', 'X-Ray')}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            {CURIE_SPECIMENS.map((s) => {
              const done = scannedIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setSelectedId(s.id);
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl border text-left text-[14px] flex items-center justify-between gap-2 transition-colors ${
                    selectedId === s.id
                      ? 'bg-cyan-100 border-cyan-400 text-[#10283d] font-bold'
                      : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                  }`}
                >
                  <span>{s.name[lang]}</span>
                  <span className={done ? 'text-emerald-800 font-semibold font-mono-num' : 'text-[#536575] text-[13px]'}>
                    {done ? `● ${s.minEnergy}–${s.maxEnergy} keV` : s.densityClue[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!inBand}
            onClick={handleScan}
            className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-colors ${
              inBand
                ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            {completed || scannedIds.length >= 3
              ? t(lang, '3/3 Muestras Escaneadas (+70 XP)', '3/3 Laginak Eskaneatuta', '3/3 Specimens Scanned')
              : t(lang, `Escanear Muestra (${scannedIds.length}/3)`, `Eskaneatu Lagina (${scannedIds.length}/3)`, `Scan Specimen (${scannedIds.length}/3)`)}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   5. NATURA LAB — JANE GOODALL LIVING TERRARIUM ECOSYSTEM SIMULATOR
   ============================================================================ */
const NaturaTerrariumLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  const [trees, setTrees] = useState(35);
  const [rain, setRain] = useState(30);
  const [bees, setBees] = useState(25);
  const [herbivores, setHerbivores] = useState(80);

  const metrics = useMemo(() => {
    const oxygenOk = trees >= 55 && trees <= 85;
    const waterOk = rain >= 45 && rain <= 78;
    const pollOk = bees >= 50 && bees <= 85;
    const foodWebOk = herbivores >= 30 && herbivores <= 60 && trees >= herbivores;

    const score =
      (oxygenOk ? 25 : Math.max(0, 25 - Math.abs(trees - 70) * 0.6)) +
      (waterOk ? 25 : Math.max(0, 25 - Math.abs(rain - 62) * 0.6)) +
      (pollOk ? 25 : Math.max(0, 25 - Math.abs(bees - 68) * 0.6)) +
      (foodWebOk ? 25 : Math.max(0, 25 - Math.abs(herbivores - 45) * 0.6));

    const biodiversity = Math.round(Math.min(100, score));
    const balanced = oxygenOk && waterOk && pollOk && foodWebOk;
    return { oxygenOk, waterOk, pollOk, foodWebOk, biodiversity, balanced };
  }, [trees, rain, bees, herbivores]);

  const treeCount = Math.max(1, Math.round(trees / 14));
  const beeCount = Math.max(1, Math.round(bees / 18));

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-emerald-600/60">
        <div className="text-[14px] font-bold text-emerald-800">
          {t(
            lang,
            'Terrario de Jane Goodall · Equilibrio de un Micro-Ecosistema',
            'Jane Goodallen Terrarioa · Mikro-Ekosistemaren Oreka',
            'Jane Goodall’s Terrarium · Living Micro-Ecosystem Balance'
          )}
        </div>
        <p className="text-[14px] text-[#35495c] mt-0.5">
          {t(
            lang,
            'Regula árboles, lluvia, polinizadores y herbívoros hasta que los 4 indicadores alcancen armonía viva (● ÓPTIMO).',
            'Doitu zuhaitzak, euria, polinizatzaileak eta belarjaleak 4 adierazleek oreka lortu arte (● EGOKIA).',
            'Balance canopy trees, rainfall, pollinators, and herbivores until all 4 biosphere gauges reach living harmony.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Live SVG Terrarium Stage */}
        <div className="md:col-span-6 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
          <svg viewBox="0 0 300 175" className="w-full h-44 rounded-lg bg-white border border-[#10283d]/15">
            <rect width="300" height="175" fill={rain > 78 ? '#1e293b' : '#0f3045'} />
            {/* Sun */}
            <circle cx="255" cy="34" r="16" fill="#fde047" opacity={rain > 75 ? 0.35 : 0.95} />
            {/* Rain streaks */}
            {Array.from({ length: Math.round(rain / 12) }, (_, i) => (
              <line
                key={i}
                x1={30 + i * 32}
                y1={28 + (i % 3) * 14}
                x2={24 + i * 32}
                y2={44 + (i % 3) * 14}
                stroke="#38bdf8"
                strokeWidth="2"
                opacity="0.7"
              />
            ))}
            {/* Meadow ground + stream */}
            <rect y="128" width="300" height="47" fill={rain < 35 ? '#78716c' : '#15803d'} />
            <ellipse
              cx="150"
              cy="154"
              rx={35 + rain * 0.65}
              ry="12"
              fill="#0ea5e9"
              opacity={Math.min(0.95, rain / 65)}
            />
            {/* Dynamic trees */}
            {Array.from({ length: treeCount }, (_, i) => {
              const x = 35 + i * 38;
              return (
                <g key={i} transform={`translate(${x}, 102)`}>
                  <rect x="-4" y="0" width="8" height="28" fill="#78350f" />
                  <circle cx="0" cy="-6" r="18" fill="#22c55e" />
                </g>
              );
            })}
            {/* Dynamic pollinators */}
            {Array.from({ length: beeCount }, (_, i) => (
              <circle
                key={i}
                cx={60 + i * 40}
                cy={76 + (i % 2) * 18}
                r="4"
                fill="#facc15"
              />
            ))}
          </svg>

          {/* 4 explicit dual-coded health indicators */}
          <div className="grid grid-cols-2 gap-2 text-[13px] font-mono-num">
            <div className="p-2 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 flex justify-between">
              <span className="text-[#35495c]">O₂</span>
              <span className={metrics.oxygenOk ? 'text-emerald-800 font-bold' : 'text-amber-800 font-bold'}>
                {metrics.oxygenOk ? '● OK' : t(lang, '▲ AJUSTAR', '▲ DOITU', '▲ ADJUST')}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 flex justify-between">
              <span className="text-[#35495c]">{t(lang, 'Agua', 'Ura', 'Water')}</span>
              <span className={metrics.waterOk ? 'text-emerald-800 font-bold' : 'text-amber-800 font-bold'}>
                {metrics.waterOk ? '● OK' : t(lang, '▲ AJUSTAR', '▲ DOITU', '▲ ADJUST')}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 flex justify-between">
              <span className="text-[#35495c]">{t(lang, 'Polen', 'Polena', 'Pollen')}</span>
              <span className={metrics.pollOk ? 'text-emerald-800 font-bold' : 'text-amber-800 font-bold'}>
                {metrics.pollOk ? '● OK' : t(lang, '▲ AJUSTAR', '▲ DOITU', '▲ ADJUST')}
              </span>
            </div>
            <div className="p-2 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 flex justify-between">
              <span className="text-[#35495c]">{t(lang, 'Trófica', 'Trofikoa', 'Food Web')}</span>
              <span className={metrics.foodWebOk ? 'text-emerald-800 font-bold' : 'text-amber-800 font-bold'}>
                {metrics.foodWebOk ? '● OK' : t(lang, '▲ AJUSTAR', '▲ DOITU', '▲ ADJUST')}
              </span>
            </div>
          </div>
        </div>

        {/* Sliders Deck */}
        <div className="md:col-span-6 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-[14px]">
                <span className="text-[#35495c] font-semibold">{t(lang, 'Bosque (Árboles)', 'Basoa (Zuhaitzak)', 'Canopy Trees')}</span>
                <span className="font-mono-num text-emerald-800">{trees}%</span>
              </div>
              <input type="range" min={10} max={100} value={trees} onChange={(e) => setTrees(Number(e.target.value))} className="w-full accent-emerald-400" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[14px]">
                <span className="text-[#35495c] font-semibold">{t(lang, 'Lluvia y Ríos', 'Euria eta Ibaiak', 'Rainfall & Streams')}</span>
                <span className="font-mono-num text-sky-800">{rain} mm</span>
              </div>
              <input type="range" min={10} max={100} value={rain} onChange={(e) => setRain(Number(e.target.value))} className="w-full accent-sky-400" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[14px]">
                <span className="text-[#35495c] font-semibold">{t(lang, 'Abejas y Polinizadores', 'Erleak eta Polinizatzaileak', 'Pollinators')}</span>
                <span className="font-mono-num text-amber-800">{bees}%</span>
              </div>
              <input type="range" min={10} max={100} value={bees} onChange={(e) => setBees(Number(e.target.value))} className="w-full accent-amber-400" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[14px]">
                <span className="text-[#35495c] font-semibold">{t(lang, 'Herbívoros', 'Belarjaleak', 'Herbivores')}</span>
                <span className="font-mono-num text-purple-800">{herbivores}%</span>
              </div>
              <input type="range" min={10} max={100} value={herbivores} onChange={(e) => setHerbivores(Number(e.target.value))} className="w-full accent-purple-400" />
            </div>
          </div>

          <button
            type="button"
            disabled={!metrics.balanced}
            onClick={() => {
              AudioManager.playSuccess();
              onComplete();
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-colors ${
              metrics.balanced
                ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
                : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {completed
              ? t(lang, 'Biosfera Certificada (+70 XP)', 'Biosfera Ziurtatuta', 'Biosphere Certified')
              : metrics.balanced
                ? t(lang, `Certificar Ecosistema (${metrics.biodiversity}%) +70 XP`, `Ziurtatu Ekosistema (${metrics.biodiversity}%) +70 XP`, `Certify Ecosystem (${metrics.biodiversity}%) +70 XP`)
                : t(lang, `Equilibrio actual: ${metrics.biodiversity}% (logra 4/4 OK)`, `Uneko oreka: ${metrics.biodiversity}% (lortu 4/4 OK)`, `Current Balance: ${metrics.biodiversity}% (get 4/4 OK)`)}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   6. HISTORIA LAB — HIPATIA DE ALEJANDRÍA ARCHAEOLOGICAL EXCAVATION LAB
   ============================================================================ */
type HistoriaEraChoice = 'prehistory' | 'antiquity' | 'middle' | 'modern';

interface ExcavationStratum {
  id: string;
  depthLabel: string;
  eraId: HistoriaEraChoice;
  artifactName: Record<AppLanguage, string>;
  clue: Record<AppLanguage, string>;
  color: string;
}

const EXCAVATION_STRATA: ExcavationStratum[] = [
  {
    id: 'stratum_modern',
    depthLabel: '-0.8 m',
    eraId: 'modern',
    artifactName: {
      es: 'Brújula oceánica de la Nao Victoria',
      eu: 'Victoria Naoaren itsas iparrorratza',
      en: 'Nao Victoria Ocean Compass',
    },
    clue: {
      es: 'Aguja imantada grabada en latón del año 1522 · Navegación oceánica',
      eu: '1522ko letoizko orratz magnetizatua · Itsas nabigazioa',
      en: 'Magnetized brass needle dated 1522 · Global navigation',
    },
    color: '#38bdf8',
  },
  {
    id: 'stratum_middle',
    depthLabel: '-1.9 m',
    eraId: 'middle',
    artifactName: {
      es: 'Sello medieval de ferrería y pergamino',
      eu: 'Erdi Aroko burdinolako zigilua eta pergaminoa',
      en: 'Medieval Ironworks Seal & Parchment',
    },
    clue: {
      es: 'Escudo de un gremio de artesanos de piedra del siglo XII',
      eu: 'XII. mendeko hargin-gremio baten armarri zigilatua',
      en: '12th-century stonecutter guild seal and charter',
    },
    color: '#a78bfa',
  },
  {
    id: 'stratum_antiquity',
    depthLabel: '-3.4 m',
    eraId: 'antiquity',
    artifactName: {
      es: 'Astrolabio de Alejandría (Hipatia)',
      eu: 'Alexandriako Astrolabioa (Hipatia)',
      en: 'Alexandrian Brass Astrolabe (Hypatia)',
    },
    clue: {
      es: 'Discos astronómicos griegos para calcular estrellas y estaciones',
      eu: 'Izarrak eta urtaroak kalkulatzeko greziar disko astronomikoak',
      en: 'Greek astronomical discs used to chart stars and seasons',
    },
    color: '#f59e0b',
  },
  {
    id: 'stratum_prehistory',
    depthLabel: '-5.2 m',
    eraId: 'prehistory',
    artifactName: {
      es: 'Bifaz de sílex tallado',
      eu: 'Suharrizko bifaz landua',
      en: 'Knapped Flint Handaxe',
    },
    clue: {
      es: 'Piedra tallada por dos caras hace más de 15.000 años',
      eu: 'Duela 15.000 urte baino gehiago bi aldeetatik landutako harria',
      en: 'Stone tool flaked on both sides over 15,000 years ago',
    },
    color: '#fb923c',
  },
];

const ERA_BADGE_LABELS: { id: HistoriaEraChoice; label: Record<AppLanguage, string> }[] = [
  { id: 'prehistory', label: { es: 'Prehistoria', eu: 'Historiaurrea', en: 'Prehistory' } },
  { id: 'antiquity', label: { es: 'Edad Antigua', eu: 'Antzinaroa', en: 'Antiquity' } },
  { id: 'middle', label: { es: 'Edad Media', eu: 'Erdi Aroa', en: 'Middle Ages' } },
  { id: 'modern', label: { es: 'Edad Moderna', eu: 'Aro Modernoa', en: 'Early Modern' } },
];

const HistoriaExcavationLab: React.FC<{
  lang: AppLanguage;
  completed: boolean;
  onComplete: () => void;
}> = ({ lang, completed, onComplete }) => {
  const [dugIds, setDugIds] = useState<string[]>(['stratum_antiquity']);
  const [selectedId, setSelectedId] = useState<string>('stratum_antiquity');
  const [assignedEra, setAssignedEra] = useState<Record<string, HistoriaEraChoice | undefined>>({});

  const matchedCount = useMemo(
    () => EXCAVATION_STRATA.filter((s) => dugIds.includes(s.id) && assignedEra[s.id] === s.eraId).length,
    [dugIds, assignedEra]
  );

  const selectedStratum = EXCAVATION_STRATA.find((s) => s.id === selectedId) ?? EXCAVATION_STRATA[0];
  const isDug = dugIds.includes(selectedStratum.id);
  const allMatched = matchedCount === EXCAVATION_STRATA.length;

  const handleDig = (id: string) => {
    AudioManager.playUiClick();
    setSelectedId(id);
    if (!dugIds.includes(id)) {
      AudioManager.playStarCollect();
      setDugIds((prev) => [...prev, id]);
    }
  };

  const handleAssignEra = (era: HistoriaEraChoice) => {
    if (!isDug) return;
    setAssignedEra((prev) => ({ ...prev, [selectedStratum.id]: era }));
    if (era === selectedStratum.eraId) {
      AudioManager.playSuccess();
    } else {
      AudioManager.playError();
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-amber-600/60">
        <div className="text-[14px] font-bold text-amber-800">
          {t(
            lang,
            'Yacimiento de Hipatia de Alejandría · Estratigrafía Arqueológica',
            'Alexandriako Hipatiaren Aztarnategia · Estratigrafia Arkeologikoa',
            'Hypatia’s Excavation Site · Archaeological Stratigraphy'
          )}
        </div>
        <p className="text-[14px] text-[#35495c] mt-0.5">
          {t(
            lang,
            'Cuanto más profundo es el estrato de tierra, más antigua es la reliquia. Excava las 4 capas y clasifica cada hallazgo en su etapa histórica.',
            'Lur-geruza zenbat eta sakonagoa izan, orduan eta zaharragoa da erlikia. Induskatu 4 geruzak eta sailkatu aurkikuntza bakoitza.',
            'Deeper earth layers hold older relics. Unearth all 4 archaeological strata and match each artifact to its correct historical age.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive Stratigraphy Trench */}
        <div className="md:col-span-6 p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-2">
          <div className="flex items-center justify-between text-[13px] font-semibold text-[#536575]">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-800" />
              {t(lang, 'Corte del Yacimiento', 'Aztarnategiaren Ebakidura', 'Excavation Strata')}
            </span>
            <span className="font-mono-num text-amber-800">{matchedCount}/4 OK</span>
          </div>

          <div className="space-y-2">
            {EXCAVATION_STRATA.map((st) => {
              const unearthed = dugIds.includes(st.id);
              const isSelected = st.id === selectedId;
              const isCorrect = unearthed && assignedEra[st.id] === st.eraId;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleDig(st.id)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-white border-amber-300'
                      : unearthed
                        ? 'bg-white border-[#10283d]/15 hover:border-[#10283d]/30'
                        : 'bg-white border-amber-600/60 hover:border-amber-600/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-mono font-bold text-amber-800">
                      {st.depthLabel}
                    </span>
                    <span
                      className={`text-[13px] font-bold ${
                        isCorrect
                          ? 'text-emerald-800'
                          : unearthed
                            ? 'text-amber-800'
                            : 'text-[#536575]'
                      }`}
                    >
                      {isCorrect
                        ? '● OK'
                        : unearthed
                          ? t(lang, 'Desenterrado', 'Induskatua', 'Unearthed')
                          : t(lang, 'Clic para excavar', 'Klik induskatzeko', 'Click to dig')}
                    </span>
                  </div>
                  <div className="text-[14px] font-bold text-[#10283d] mt-0.5">
                    {unearthed
                      ? st.artifactName[lang]
                      : t(lang, 'Capa de tierra compacta...', 'Lur-geruza trinkoa...', 'Compacted soil layer...')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Artifact Inspector & Era Classifier */}
        <div className="md:col-span-6 p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
          <div className="flex items-center gap-2 text-[14px] font-bold text-amber-800">
            <Compass className="w-4 h-4" />
            {selectedStratum.depthLabel} ·{' '}
            {isDug
              ? selectedStratum.artifactName[lang]
              : t(lang, 'Sin excavar todavía', 'Oraindik induskatu gabe', 'Not yet unearthed')}
          </div>

          <div className="p-3 rounded-lg bg-[#fbf1da] border border-[#10283d]/15 min-h-[68px] text-[14px] text-[#35495c] leading-relaxed">
            {isDug
              ? selectedStratum.clue[lang]
              : t(
                  lang,
                  'Haz clic en el estrato de la izquierda para retirar la arena y analizar la pieza.',
                  'Sakatu ezkerreko geruzan harea kentzeko eta pieza aztertzeko.',
                  'Click the soil stratum on the left to brush away sand and inspect the artifact.'
                )}
          </div>

          <div className="space-y-1.5">
            <div className="text-[13px] font-semibold text-[#35495c]">
              {t(lang, 'Clasifica este hallazgo en su época:', 'Sailkatu aurkikuntza bere aroan:', 'Assign this artifact to its era:')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ERA_BADGE_LABELS.map((era) => {
                const picked = assignedEra[selectedStratum.id] === era.id;
                const right = picked && era.id === selectedStratum.eraId;
                return (
                  <button
                    key={era.id}
                    type="button"
                    disabled={!isDug}
                    onClick={() => handleAssignEra(era.id)}
                    className={`px-3 py-2 rounded-lg border text-[14px] font-bold transition-colors ${
                      !isDug
                        ? 'bg-[#efe4cc] border-[#10283d]/15 text-[#536575] cursor-not-allowed'
                        : right
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                          : picked
                            ? 'bg-rose-100 border-rose-400 text-rose-800'
                            : 'bg-white border-[#10283d]/15 hover:border-amber-600/60 text-[#10283d]'
                    }`}
                  >
                    {era.label[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!allMatched}
            onClick={() => {
              AudioManager.playSuccess();
              onComplete();
            }}
            className={`w-full py-2.5 px-4 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-colors ${
              allMatched
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-[#efe4cc] text-[#536575] cursor-not-allowed'
            }`}
          >
            <Landmark className="w-4 h-4" />
            {completed
              ? t(lang, 'Yacimiento Catalogado (+70 XP)', 'Aztarnategia Katalogatuta (+70 XP)', 'Excavation Catalogued (+70 XP)')
              : allMatched
                ? t(lang, 'Certificar Hallazgos (4/4 OK) +70 XP', 'Ziurtatu Aurkikuntzak (4/4 OK) +70 XP', 'Certify Artifacts (4/4 OK) +70 XP')
                : t(lang, `Clasificados: ${matchedCount}/4 estratos`, `Sailkatuak: ${matchedCount}/4 geruza`, `Classified: ${matchedCount}/4 strata`)}
          </button>
        </div>
      </div>
    </div>
  );
};

export const DeepLessonLab: React.FC<DeepLessonLabProps> = ({
  academyId,
  language,
  alreadyCompleted,
  onCompleteLab,
}) => {
  const handleDone = () => onCompleteLab(academyId);

  if (academyId === 'ku') {
    return <KuGeoboardLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
  }
  if (academyId === 'doinu') {
    return <DoinuSequencerLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
  }
  if (academyId === 'bira') {
    return <BiraFableLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
  }
  if (academyId === 'zientzia') {
    return <ZientziaCurieLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
  }
  if (academyId === 'historia') {
    return <HistoriaExcavationLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
  }
  return <NaturaTerrariumLab lang={language} completed={alreadyCompleted} onComplete={handleDone} />;
};
