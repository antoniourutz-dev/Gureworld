import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Volume2 } from 'lucide-react';
import { AudioManager } from '../../systems/AudioManager';

interface MythWord {
  eu: string;
  es: string;
}

interface MythSlide {
  headline: string;
  caption: string;
  words: MythWord[];
}

interface MythStory {
  id: 'mari' | 'basajaun' | 'lamiak';
  title: string;
  subtitle: string;
  slides: MythSlide[];
  quizPrompt: string;
  quizOptions: { label: string; correct: boolean }[];
}

const MYTH_STORIES: MythStory[] = [
  {
    id: 'mari',
    title: 'Mari, Dama de Anboto',
    subtitle: 'Reina de la naturaleza y las cumbres vascas',
    slides: [
      {
        headline: '1. La cueva en la montaña',
        caption: 'Mari vive en una cueva alta del monte Anboto y cuida de los bosques y las nubes.',
        words: [
          { eu: 'Mendia', es: 'Montaña' },
          { eu: 'Haitzuloa', es: 'Cueva' },
        ],
      },
      {
        headline: '2. Viaja como un rayo de luz',
        caption: 'Cuando cambia de monte, cruza el cielo envuelta en una estrella brillante de fuego.',
        words: [
          { eu: 'Sua', es: 'Fuego' },
          { eu: 'Zerua', es: 'Cielo' },
        ],
      },
      {
        headline: '3. El valor de la verdad',
        caption: 'Las leyendas cuentan que Mari siempre ayuda a quien dice la verdad y cuida la tierra.',
        words: [
          { eu: 'Egia', es: 'Verdad' },
          { eu: 'Lurra', es: 'Tierra' },
        ],
      },
    ],
    quizPrompt: '¿Cómo se dice «Montaña» en euskera?',
    quizOptions: [
      { label: 'Mendia', correct: true },
      { label: 'Ibaia', correct: false },
      { label: 'Sua', correct: false },
    ],
  },
  {
    id: 'basajaun',
    title: 'Basajaun, Señor del Bosque',
    subtitle: 'El gigante amable que protege a los pastores',
    slides: [
      {
        headline: '1. Guardián de los robles',
        caption: 'En los bosques profundos del País Vasco camina Basajaun, alto, peludo y muy sabio.',
        words: [
          { eu: 'Basoa', es: 'Bosque' },
          { eu: 'Jauna', es: 'Señor' },
        ],
      },
      {
        headline: '2. El silbido de aviso',
        caption: 'Cuando se acerca una tormenta, lanza un fuerte silbido desde el monte para proteger los rebaños.',
        words: [
          { eu: 'Ekaitza', es: 'Tormenta' },
          { eu: 'Oihua', es: 'Grito / Aviso' },
        ],
      },
      {
        headline: '3. Maestro del molino',
        caption: 'Según la tradición, enseñó a los humanos a plantar trigo, usar la sierra y cuidar el bosque.',
        words: [
          { eu: 'Garia', es: 'Trigo' },
          { eu: 'Laguna', es: 'Amigo' },
        ],
      },
    ],
    quizPrompt: '¿Qué significa «Basoa» en el nombre de Basajaun?',
    quizOptions: [
      { label: 'Bosque', correct: true },
      { label: 'Puente', correct: false },
      { label: 'Nube', correct: false },
    ],
  },
  {
    id: 'lamiak',
    title: 'Las Lamiak del Río',
    subtitle: 'Seres mágicos de las aguas y puentes de piedra',
    slides: [
      {
        headline: '1. Junto a las aguas claras',
        caption: 'Las Lamiak viven cerca de los ríos y fuentes cristalinas, y tienen pies de pato.',
        words: [
          { eu: 'Ibaia', es: 'Río' },
          { eu: 'Ura', es: 'Agua' },
        ],
      },
      {
        headline: '2. El peine de oro',
        caption: 'Bajo la luz de la luna, peinan su larga melena con un peine de oro brillante.',
        words: [
          { eu: 'Ilargia', es: 'Luna' },
          { eu: 'Urrea', es: 'Oro' },
        ],
      },
      {
        headline: '3. Constructoras de puentes',
        caption: 'Se dice que construían puentes de piedra en una sola noche antes de que cantara el gallo.',
        words: [
          { eu: 'Zubia', es: 'Puente' },
          { eu: 'Gaua', es: 'Noche' },
        ],
      },
    ],
    quizPrompt: '¿Qué construían las Lamiak en una sola noche?',
    quizOptions: [
      { label: 'Zubia (Puente)', correct: true },
      { label: 'Sua (Fuego)', correct: false },
      { label: 'Garia (Trigo)', correct: false },
    ],
  },
];

const MythArtwork = ({story, page, title}: {story:number;page:number;title:string}) => {
  const focuses = [['23% 26%', '78% 15%'], ['30% 40%', '95% 35%'], ['44% 88%', '18% 20%']];
  return (
    <div className="overflow-hidden aspect-[2/1]" role="img" aria-label={title}>
      <div className="w-full h-full motion-safe:transition-transform duration-700"
        style={{
          background: "url('/myths.webp') center " + story * 50 + "% / 100% 300%",
          transformOrigin: focuses[story][page] ?? 'center',
          transform: page === 2 ? 'none' : 'scale(1.35)',
        }}
      />
    </div>
  );
};

/**
 * BiraMythologyMachine: Animated slide-by-slide Basque mythology storybook
 * with clickable Euskera magic words and a 1-tap mini word check.
 */
export const BiraMythologyMachine: React.FC = () => {
  const [storyIdx, setStoryIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [revealedWords, setRevealedWords] = useState<string[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  const story = MYTH_STORIES[storyIdx];
  const slide = story.slides[slideIdx];

  const selectStory = (idx: number) => {
    AudioManager.playUiClick();
    setStoryIdx(idx);
    setSlideIdx(0);
    setRevealedWords([]);
    setQuizFeedback(null);
  };

  const toggleWord = (eu: string) => {
    AudioManager.playPianoNote(587.33, 0.35, 0.22, 'crystal');
    setRevealedWords((prev) => (prev.includes(eu) ? prev : [...prev, eu]));
  };

  return (
    <div className="space-y-4">
      {/* Story selector */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
        {MYTH_STORIES.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => selectStory(idx)}
            className={`flex-1 min-w-[140px] px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors whitespace-nowrap ${
              storyIdx === idx
                ? 'bg-emerald-400 text-slate-950'
                : 'text-[#35495c] hover:bg-[#10283d]/10'
            }`}
          >
            {st.title}
          </button>
        ))}
      </div>

      {/* Illustrated Scene Canvas */}
      <div className="rounded-xl border border-[#10283d]/15 bg-[#fbf1da] overflow-hidden">
        <MythArtwork story={storyIdx} page={slideIdx} title={slide.headline} />
        <div className="p-4 space-y-3 border-t border-[#10283d]/15">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[14px] text-emerald-800 font-semibold">
                {story.title} · Escena {slideIdx + 1}/{story.slides.length}
              </div>
              <h3 className="text-lg font-bold text-[#10283d] mt-0.5">{slide.headline}</h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={slideIdx === 0}
                onClick={() => {
                  AudioManager.playUiClick();
                  setSlideIdx((i) => Math.max(0, i - 1));
                }}
                className="p-2 rounded-lg border border-[#10283d]/15 text-[#35495c] hover:bg-[#10283d]/10 disabled:opacity-35"
                aria-label="Escena anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={slideIdx === story.slides.length - 1}
                onClick={() => {
                  AudioManager.playUiClick();
                  setSlideIdx((i) => Math.min(story.slides.length - 1, i + 1));
                }}
                className="p-2 rounded-lg border border-[#10283d]/15 text-[#35495c] hover:bg-[#10283d]/10 disabled:opacity-35"
                aria-label="Siguiente escena"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-[16px] text-[#35495c] leading-relaxed">{slide.caption}</p>

          {/* Clickable Euskera Magic Words */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[14px] text-[#536575]">Pulsa las palabras en euskera:</span>
            {slide.words.map((w) => {
              const isOpen = revealedWords.includes(w.eu);
              return (
                <button
                  key={w.eu}
                  type="button"
                  onClick={() => toggleWord(w.eu)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[14px] font-semibold transition-colors ${
                    isOpen
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                      : 'bg-white border-[#10283d]/15 text-[#10283d] hover:border-emerald-600/60'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-800" />
                  <span>{w.eu}</span>
                  {isOpen && <span className="text-amber-800">= {w.es}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick 1-Tap Mythology Check on Last Slide */}
      {slideIdx === story.slides.length - 1 && (
        <div className="rounded-xl border border-emerald-600/60 bg-white p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-emerald-800">
            <Sparkles className="w-4 h-4" />
            <span>Mini-reto de la leyenda: {story.quizPrompt}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {story.quizOptions.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  if (opt.correct) {
                    AudioManager.playSuccess();
                    setQuizFeedback('correct');
                  } else {
                    AudioManager.playError();
                    setQuizFeedback('wrong');
                  }
                }}
                className="px-3.5 py-2 rounded-lg border border-[#10283d]/15 bg-white hover:border-emerald-400 text-[14px] font-semibold text-[#10283d] transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
          {quizFeedback && (
            <div
              className={`text-[14px] font-semibold ${
                quizFeedback === 'correct' ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {quizFeedback === 'correct'
                ? '¡Bikain! Has recordado perfectamente la palabra de esta leyenda.'
                : 'Casi… prueba otra opción o toca las palabras mágicas de la historia.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
