import { currentStreak, dateKey, studyDay } from '../valley/learning';
import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { translator } from '../valley/puzzles';

export const worlds = ['ku', 'doinu', 'zientzia', 'bira', 'natura', 'historia', 'arte'] as const;
export const steps = 16;
export type Score = { bpm: number; tracks: number[][] };
export type StudioProgress = { badges: Partial<Record<WorldId, number>>; song: Score };
export const emptyScore = (): Score => ({
  bpm: 104,
  tracks: Array.from({ length: 3 }, () => Array(steps).fill(0)),
});
export function restoreStudio(source?: Partial<StudioProgress>): StudioProgress {
  const badges: StudioProgress['badges'] = {};
  for (const id of worlds) {
    const b = source?.badges?.[id];
    if (typeof b === 'number' && Number.isInteger(b) && b > 0 && b <= 7) badges[id] = b;
  }
  const song = source?.song;
  if (
    song &&
    Number.isInteger(song.bpm) &&
    song.bpm >= 60 &&
    song.bpm <= 160 &&
    Array.isArray(song.tracks) &&
    song.tracks.length === 3 &&
    song.tracks.every(
      (track, i) =>
        Array.isArray(track) &&
        track.length === steps &&
        track.every((v) => Number.isInteger(v) && v >= 0 && v < 1 << (i === 2 ? 5 : 13)),
    )
  ) {
    return { badges, song };
  }
  return { badges, song: emptyScore() };
}
export function completeStudio(p: PedagogicalProgress, id: WorldId, level: number): PedagogicalProgress {
  const mask = p.studio.badges[id] ?? 0;
  if (!Number.isInteger(level) || level < 0 || level > 2 || mask & (1 << level)) return p;
  const day = studyDay();
  return {
    ...p,
    studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
    lastStudyDate: dateKey(day),
    totalPoints: p.totalPoints + 15,
    studio: { ...p.studio, badges: { ...p.studio.badges, [id]: mask | (1 << level) } },
  };
}

export function studioInfo(lang: AppLanguage) {
  const t = translator(lang);
  return {
    ku: [
      t('El puente de las fracciones', 'Zatikien zubia', 'Fraction bridge'),
      t('Mitades', 'Erdiak', 'Halves'),
      t('Equivalencias', 'Baliokideak', 'Equivalence'),
      t('Suma mixta', 'Batuketa mistoa', 'Mixed sum'),
    ],
    doinu: [
      t('Estudio de música', 'Musika estudioa', 'Music studio'),
      t('Melodía', 'Doinua', 'Melody'),
      t('Ritmo', 'Erritmoa', 'Rhythm'),
      t('Banda', 'Taldea', 'Band'),
    ],
    zientzia: [
      t('Laboratorio eléctrico', 'Elektrizitate laborategia', 'Electric lab'),
      t('Circuito', 'Zirkuitua', 'Circuit'),
      t('En serie', 'Seriean', 'Series'),
      t('En paralelo', 'Paraleloan', 'Parallel'),
    ],
    bira: [
      t('Secretos de las leyendas', 'Kondairen sekretuak', 'Secrets of legend'),
      'Mari',
      'Basajaun',
      'Lamia',
    ],
    natura: [
      t('El invernadero', 'Negutegia', 'Greenhouse'),
      t('Girasol', 'Ekilorea', 'Sunflower'),
      t('Helecho', 'Iratzea', 'Fern'),
      t('Cactus', 'Kaktusa', 'Cactus'),
    ],
    historia: [
      t('Ventanas al pasado', 'Iraganeko leihoak', 'Windows into the past'),
      t('Prehistoria', 'Historiaurrea', 'Prehistory'),
      t('Edad Media', 'Erdi Aroa', 'Middle Ages'),
      t('Industria', 'Industria', 'Industry'),
    ],
    arte: [
      t('Caleidoscopio', 'Kaleidoskopioa', 'Kaleidoscope'),
      t('Espejo', 'Ispilua', 'Mirror'),
      t('Giro', 'Biraketa', 'Rotation'),
      t('Rosetón', 'Arrosa leihoa', 'Rose window'),
    ],
  } satisfies Record<WorldId, string[]>;
}

// A step is a bit set of simultaneous notes. Two bars of eighth notes in 4/4.
export const melody = [0, 4, 7, 12, 7, 4, 2, 0];
export function followsMelody(history: number[], note: number) {
  const attempt = [...history, note];
  for (let i = Math.min(attempt.length, melody.length); i > 0; i--) {
    const tail = attempt.slice(-i);
    if (tail.every((n, k) => n === melody[k])) return tail;
  }
  return [];
}
/** Count the downbeats within a single bar. Subdivisions are free for embellishments. */
export const backbeat = [1, 2, 1, 2] as const;
export const matchedBeats = (track: number[], start: number) =>
  backbeat.map((v, k) => (track[start + 2 * k] & 3) === v);
export function hasBeat(track: number[]) {
  return [0, 8].some(start => matchedBeats(track, start).every(Boolean));
}
export function hasBand(song: Score) {
  return (
    song.tracks.every((track) => track.filter(Boolean).length >= 2) &&
    song.tracks[0].some((v, i) => v && song.tracks[1][i] && song.tracks[2][i])
  );
}

// Ideal cells, closed switches and identical fixed 6 Ω loads. Conventional current.
export function circuit(level: number, cells: number, a: boolean, b: boolean) {
  const V = 1.5 * cells;
  const series = level === 1;
  const parallel = level === 2;
  const ia = a ? V / (series ? 12 : 6) : 0;
  const ib = parallel ? (b ? V / 6 : 0) : series ? ia : 0;
  const total = ia + (parallel ? ib : 0);
  return {
    V,
    ia,
    ib,
    total,
    watts: [6 * ia ** 2, 6 * ib ** 2],
    solved: [ia > 0, ia === 0.25, ia === 0 && ib === 0.5][level],
  };
}

// One unit spans 12 ticks, so every cut is exact.
export const bridges = [
  { ticks: 4, pieces: [6, 3], goal: 2 },
  { ticks: 6, pieces: [6, 4, 2], goal: 3 },
  { ticks: 12, pieces: [6, 4, 3, 2, 1], goal: 4 },
];
export const sum = (pieces: number[]) => pieces.reduce((s, n) => s + n, 0);
export function fits(level: number, pieces: number[]) {
  return (
    sum(pieces) === 12 &&
    pieces.length === bridges[level].goal &&
    (level === 0 || new Set(pieces).size === pieces.length) &&
    pieces.every((n) => bridges[level].pieces.includes(n))
  );
}

/** Probe the *remaining* planks. Filling the gap alone does not ensure a legal solution. */
export function canComplete(level: number, used: number[]): boolean {
  const {goal,pieces} = bridges[level];
  if (used.length >= goal || sum(used) >= 12) return fits(level, used);
  if (level && new Set(used).size !== used.length) return false;
  return pieces.some(n => (!level || !used.includes(n)) && canComplete(level,[...used,n]));
}

export const crops = [
  { sun: 3, range: [3, 5], loss: 2 },
  { sun: 1, range: [4, 6], loss: 1 },
  { sun: 3, range: [1, 2], loss: 1 },
];
export function grow(level: number, sun: number, water: number) {
  const plant = crops[level];
  const issue =
    water < plant.range[0]
      ? 'dry'
      : water > plant.range[1]
        ? 'wet'
        : sun < plant.sun
          ? 'dark'
          : sun > plant.sun
            ? 'hot'
            : 'ok';
  return { issue, water: Math.max(0, water - plant.loss) } as const;
}

export function swap(order: number[], i: number, j: number) {
  const next = [...order];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
export function tilesFor(level: number) {
  const size = [6, 8, 12][level];
  // Different row and column offsets keep every tile out of place.
  return Array.from({ length: size }, (_, i) => (i * 5 + 3) % size);
}
export function symmetry(turns: number, mirror: boolean) {
  return Array.from({ length: turns }, (_, i) => 'rotate(' + (360 * i) / turns + ')').flatMap((rotation) =>
    mirror ? [rotation, rotation + ' scale(-1 1)'] : [rotation],
  );
}

// The studio builds the skill. The lighthouse asks the learner to use it elsewhere.
export function studioGoal(id: WorldId, level: number, lang: AppLanguage) {
  const t = translator(lang);
  return {
    ku: [
      t('Unir dos mitades para cruzar', 'Bi erdi elkartu zubia zeharkatzeko', 'Join two halves to cross'),
      t(
        'Completar el puente con tres fracciones distintas',
        'Zubia hiru zatiki desberdinekin osatu',
        'Complete the bridge with three different fractions',
      ),
      t(
        'Combinar cuatro fracciones hasta sumar uno',
        'Lau zatiki batu unitatea osatzeko',
        'Combine four fractions to make one',
      ),
    ],
    zientzia: [
      t(
        'Cerrar el circuito para que circule corriente',
        'Zirkuitua itxi korrontea igarotzeko',
        'Close the loop so current flows',
      ),
      t('Conectar dos bombillas en serie', 'Bi bonbilla seriean konektatu', 'Connect two lamps in series'),
      t('Controlar dos ramas en paralelo', 'Bi adar paralelo kontrolatu', 'Control two parallel branches'),
    ],
    natura: [
      t(
        'Dar al girasol la luz y el agua que necesita',
        'Ekiloreari behar dituen argia eta ura eman',
        'Give the sunflower enough light and water',
      ),
      t(
        'Mantener el helecho húmedo y a la sombra',
        'Iratzea heze eta itzalean mantendu',
        'Keep the fern moist and shaded',
      ),
      t(
        'Regar el cactus sin encharcarlo',
        'Kaktusa ureztatu lurra blaitu gabe',
        'Water the cactus without flooding it',
      ),
    ],
    bira: Array<string>(3).fill(
      t(
        'Encontrar y recordar tres palabras de la leyenda',
        'Kondairako hiru hitz aurkitu eta gogoratu',
        'Find and recall three words from the legend',
      ),
    ),
    doinu: [
      t('Tocar una melodía de ocho notas', 'Zortzi notako doinua jo', 'Play an eight-note melody'),
      t('Alternar el bombo y la caja', 'Bonboa eta kaxa txandakatu', 'Alternate kick and snare'),
      t(
        'Coordinar tres instrumentos en un pulso',
        'Hiru tresna pultsu berean elkartu',
        'Bring three instruments together on one beat',
      ),
    ],
    historia: [
      t(
        'Buscar huellas de pintura en la cueva',
        'Pintura aztarnak bilatu haitzuloan',
        'Find traces of cave painting',
      ),
      t(
        'Reconstruir la escena medieval y buscar una pista',
        'Erdi Aroko irudia osatu eta arrasto bat bilatu',
        'Rebuild the medieval scene and find a clue',
      ),
      t(
        'Reconstruir la escena industrial y buscar una pista',
        'Industria garaiko irudia osatu eta arrasto bat bilatu',
        'Rebuild the industrial scene and find a clue',
      ),
    ],
    arte: [
      t('Reflejar trazos de dos colores', 'Bi koloretako trazuak islatu', 'Reflect strokes in two colours'),
      t(
        'Girar una figura sin usar el espejo',
        'Irudi bat biratu ispilurik gabe',
        'Rotate a shape without a mirror',
      ),
      t(
        'Combinar giros y reflejos en el rosetón',
        'Biraketak eta islapenak arrosa leihoan uztartu',
        'Combine rotations and reflections in a rose window',
      ),
    ],
  }[id][level];
}
