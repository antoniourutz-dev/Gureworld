import { useEffect, useRef, useState } from 'react';
import { Music2, Square } from 'lucide-react';
import type { WorldId, AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import { pitches, names, translator } from './puzzles';
import { subjects } from './learning';
import { Lantern } from './Lantern';
import type { Lanterns } from './stories';

// Two bars per pair of worlds. The chosen ending changes each answering note.
const motifs = [
  [0, 1, 2],
  [2, 3, 4],
  [4, 2, 3],
  [3, 1, 2],
  [1, 2, 3],
  [2, 1, 3],
  [0, 4, 2],
];
export function Concert({ lanterns, lang }: { lanterns: Lanterns; lang: AppLanguage }) {
  const timers = useRef<number[]>([]);
  const [active, setActive] = useState<WorldId | null>(null);
  const t = translator(lang);
  const labels = names(lang);
  const complete = subjects.every((id) => lanterns[id] !== undefined);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function cancel() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setActive(null);
  }
  function perform() {
    if (active) {
      cancel();
      return;
    }
    const score = subjects.flatMap((id, i) => {
      if (lanterns[id] === undefined) return [];
      const [root, a, b] = motifs[i];
      return [
        { id, pitch: pitches[root] },
        { id, pitch: pitches[lanterns[id] === 0 ? a : b] },
      ];
    });
    if (!score.length) return;
    const play = (i: number) => {
      const { id, pitch } = score[i];
      setActive(id);
      AudioManager.playPianoNote(pitch, 0.61, 0.26, i % 2 === 0 ? 'piano' : 'crystal');
    };
    play(0);
    for (let i = 1; i < score.length; i++) timers.current.push(window.setTimeout(() => play(i), i * 380));
    timers.current.push(
      window.setTimeout(() => {
        if (complete) {
          AudioManager.playPianoNote(pitches[0], 1.2, 0.23, 'piano');
          AudioManager.playPianoNote(pitches[0] * 2, 1.2, 0.23, 'crystal');
        }
        cancel();
      }, score.length * 380),
    );
  }
  return (
    <div className="v-concert">
      <div>
        {subjects.map((id) => (
          <span key={id} className={id === active ? 'singing' : ''}>
            <Lantern lit={lanterns[id] !== undefined} />
          </span>
        ))}
      </div>
      <button onClick={perform} aria-pressed={active !== null}>
        {active ? <Square size={16} /> : <Music2 size={17} />}
        {active
          ? t('Parar', 'Gelditu', 'Stop') + ' · ' + labels[active]
          : t('Tocar mi melodía', 'Jo nire doinua', 'Play my tune')}
      </button>
      <small>
        {t(
          'Cada final cambia una nota.',
          'Amaiera bakoitzak nota bat aldatzen du.',
          'Each ending changes one note.',
        )}
      </small>
    </div>
  );
}
