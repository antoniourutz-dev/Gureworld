import { tx, type Text } from '../../grand/logic/util';

/** The players of the auditorium. The first ten can be played; the rest only join the band. */
export const instrumentIds = ['piano', 'guitar', 'violin', 'cello', 'harp', 'flute', 'clarinet', 'saxophone', 'trumpet', 'xylophone'] as const;
export type InstrumentId = (typeof instrumentIds)[number];
export type VoiceId = InstrumentId | 'bass' | 'drums' | 'synth' | 'pad';
export interface Note {
  /** Beats from the start, and how long. */
  t: number;
  d: number;
  /** MIDI number. For drums: 0 kick, 1 snare, 2 hat, 3 clap, 4 cymbal, 5 low drum, 6 shaker. */
  n: number;
  v: number;
}
export interface Track {
  by: VoiceId;
  notes: Note[];
  gain?: number;
}
export interface Piece {
  id: string;
  title: Text;
  by: string;
  year: string;
  style: Text;
  bpm: number;
  /** Tempo at the end, for pieces that speed up. */
  to?: number;
  beats: number;
  tracks: Track[];
  fact: Text;
  color: string;
}
const steps: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name: string) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error('note ' + name);
  return steps[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
}
/** "C4 E4+G4:2 R:.5" is a note of one beat, a chord of two and half a beat of rest. The length stays until it is changed with a bar: "/.5". */
export function line(text: string, at = 0, v = 0.8, up = 0, legato = 0.94): Note[] {
  const out: Note[] = [];
  let t = at,
    len = 1;
  for (const w of text.trim().split(/\s+/)) {
    if (w === '|') continue;
    if (w[0] === '/') {
      len = +w.slice(1);
      continue;
    }
    const [what, l] = w.split(':'),
      d = l ? +l : len;
    if (what !== 'R') for (const n of what.split('+')) out.push({ t, d: d * legato, n: midi(n) + up, v });
    t += d;
  }
  return out;
}
export const lengthOf = (text: string) => {
  let len = 1,
    t = 0;
  for (const w of text.trim().split(/\s+/)) {
    if (w === '|') continue;
    if (w[0] === '/') len = +w.slice(1);
    else t += w.includes(':') ? +w.split(':')[1] : len;
  }
  return t;
};
const again = (notes: Note[], every: number, times: number) => Array.from({ length: times }, (_, k) => notes.map((n) => ({ ...n, t: n.t + k * every }))).flat();
const later = (notes: Note[], by: number) => notes.map((n) => ({ ...n, t: n.t + by }));
/** One letter for each step of a sixteenth: k kick, s snare, h hat, c clap, x cymbal, d low drum, m shaker. Rows share the bar. */
function beat(rows: string[], bars: number, at = 0, barBeats = 4, v = 0.75): Note[] {
  const kit: Record<string, number> = { k: 0, s: 1, h: 2, c: 3, x: 4, d: 5, m: 6 };
  const out: Note[] = [];
  for (let b = 0; b < bars; b++)
    for (const row of rows) {
      const g = row.replace(/\s/g, ''),
        step = barBeats / g.length;
      [...g].forEach((ch, i) => ch in kit && out.push({ t: at + b * barBeats + i * step, d: 0.2, n: kit[ch], v: v * (ch === 'h' || ch === 'm' ? (i % 4 ? 0.45 : 0.7) : 1) }));
    }
  return out;
}
/** Chords as roots and shapes, for strumming, pads and basses. */
const shape: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], sus: [0, 5, 7] };
function chord(name: string, oct: number) {
  const m = /^([A-G][#b]?)(m7|M7|m|7|sus)?$/.exec(name)!;
  const root = midi(m[1] + oct);
  return shape[m[2] ?? ''].map((s) => root + s);
}
const chords = (names: string[], each: number, oct: number, v = 0.5, at = 0): Note[] => names.flatMap((c, i) => chord(c, oct).map((n) => ({ t: at + i * each, d: each * 0.97, n, v })));
/** The same rhythm on the root of each chord. */
const roots = (names: string[], each: number, oct: number, rhythm: [number, number, number][], v = 0.8, at = 0): Note[] => names.flatMap((c, i) => rhythm.map(([t, d, up]) => ({ t: at + i * each + t, d, n: chord(c, oct)[0] + up, v })));
const strum = (names: string[], each: number, oct: number, hits: [number, number][], v = 0.45, at = 0): Note[] => names.flatMap((c, i) => hits.flatMap(([t, d]) => chord(c, oct).map((n, k) => ({ t: at + i * each + t + k * 0.012, d, n, v }))));

const classic = tx('Clásica', 'Klasikoa', 'Classical');
const ours = 'Gureworld';
const joy = 'F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | F#4:1.5 E4:.5 E4:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2';
const joyB = 'E4 E4 F#4 D4 | E4 F#4:.5 G4:.5 F#4 D4 | E4 F#4:.5 G4:.5 F#4 E4 | D4 E4 A3:2 | F#4 F#4 G4 A4 | A4 G4 F#4 E4 | D4 D4 E4 F#4 | E4:1.5 D4:.5 D4:2';
const joyBass = 'D3:2 A2:2 | D3:2 A2:2 | B2:2 A2:1 D3:1 | A2:4 | D3:2 A2:2 | D3:2 A2:2 | B2:2 A2:1 D3:1 | A2:2 D3:2';
const joyBassB = 'A2:2 D3:2 | A2:2 D3:2 | A2:2 B2:2 | E3:2 A2:2 | D3:2 A2:2 | D3:2 A2:2 | B2:2 A2:1 D3:1 | A2:2 D3:2';
const joyAlto = 'D4 D4 E4 F#4 | F#4 E4 D4 C#4 | B3 B3 C#4 D4 | D4:1.5 C#4:.5 C#4:2 | D4 D4 E4 F#4 | F#4 E4 D4 C#4 | B3 B3 C#4 D4 | C#4:1.5 D4:.5 D4:2';
const joyAltoB = 'C#4 C#4 D4 D4 | C#4 D4:.5 E4:.5 D4 D4 | C#4 D4:.5 E4:.5 D#4 B3 | B3 G#3 A3:2 | D4 D4 E4 F#4 | F#4 E4 D4 C#4 | B3 B3 C#4 D4 | C#4:1.5 D4:.5 D4:2';

const cave1 = '/.5 B3 C#4 D4 E4 F#4 D4 F#4:1 | F4 C#4 F4:1 E4 C4 E4:1 | B3 C#4 D4 E4 F#4 D4 F#4 B4 | A4 F#4 D4 F#4 A4:2';
const cave2 = '/.5 F#4 G#4 A#4 B4 C#5 A#4 C#5:1 | D5 A#4 D5:1 C#5 A#4 C#5:1 | F#4 G#4 A#4 B4 C#5 A#4 C#5:1 | D5 A#4 D5:1 C#5:2';
const caveBass = (r: string, f: string) => Array.from({ length: 8 }, () => `${r} ${f}`).join(' ');

const night = 'G4 R:.5 D4:.5 G4 R:.5 D4:.5 | /.5 G4 D4 G4 B4 D5:1 R:1 | C5:1 R A4 C5:1 R A4 | C5 A4 F#4 A4 D4:1 R:1 | G4 R G4:1.5 B4 A4 G4 | G4 F#4 F#4:1 R:.5 A4 C5 F#4 | A4 G4 G4:1 R:.5 G4:.5 B4 A4 G4 | G4 F#4 F#4:1 R:.5 A4 C5 F#4 | G4 G4 G4 G4 G4:1 R:1';
const nightBass = 'G2 R G2 R | G2 G2 G2 R | D3 R D3 R | D3 D3 D3 R | G2:4 | D3:4 | G2:4 | D3:4 | G2 D3 G2 R';

const canonBass = '/2 D3 A2 B2 F#2 G2 D2 G2 A2';
const canonLine = [
  '/2 F#5 E5 D5 C#5 B4 A4 B4 C#5',
  '/2 D5 C#5 B4 A4 G4 F#4 G4 E4',
  '/1 D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4',
  'A5:1 F#5:.5 G5:.5 A5:1 F#5:.5 G5:.5 /.5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5:1 D5 E5 F#5:1 F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4',
  'G4:1 B4:.5 A4:.5 G4:1 F#4:.5 E4:.5 /.5 F#4 E4 D4 E4 F#4 G4 A4 B4 G4:1 B4 A4 B4:1 C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5',
].join(' ');

const spring = (() => {
  const a = 'E5:.5 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 G#5:.5 G#5:.5 F#5:.25 E5:.25 B5:1.5 B5:.25 A5:.25 | G#5:.5 A5:.25 B5:.25 A5:.5 G#5:.5 F#5:1.5';
  const b = 'E5:.5 | B5:.5 A5:.25 G#5:.25 A5:.5 B5:.5 C#6:.5 B5:1 E5:.5 | B5:.5 A5:.25 G#5:.25 A5:.5 B5:.5 C#6:.5 B5:1 E5:.5 | C#6:.5 B5:.5 A5:.5 G#5:.25 F#5:.25 E5:.5 F#5:1 E5:1.5';
  return { a, b };
})();
const springBassA = 'R:.5 E3:.5 E3 E3 E3 E3 E3 E3 E3 E3 E3 E3 B2:1.5';
const springBassB = 'R:.5 E3 E3 A2:.5 E3:1 R:.5 E3 E3 A2:.5 E3:1 R:.5 A2 A2 E3:.5 B2:1 E3:1.5';

const bells = 'B4 B4 B4:2 | B4 B4 B4:2 | B4 D5 G4:1.5 A4:.5 | B4:4 | C5 C5 C5:1.5 C5:.5 | C5 B4 B4 B4:.5 B4:.5 | B4 A4 A4 B4 | A4:2 D5:2 | B4 B4 B4:2 | B4 B4 B4:2 | B4 D5 G4:1.5 A4:.5 | B4:4 | C5 C5 C5:1.5 C5:.5 | C5 B4 B4 B4:.5 B4:.5 | D5 D5 C5 A4 | G4:4';
const bellChords = ['G', 'G', 'G', 'G', 'C', 'G', 'A7', 'D7', 'G', 'G', 'G', 'G', 'C', 'G', 'D7', 'G'];

/** Bach wrote one hand shape for each bar: five notes that ripple twice. */
const prelude = 'C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4'.split('|').map((b) => b.split(' '));
const ripple: Note[] = [
  ...prelude.flatMap((b, i) => [0, 2].flatMap((h) => [0, 1, 2, 3, 4, 2, 3, 4].map((k, j) => ({ t: i * 4 + h + j * 0.25, d: j < 2 ? 2 - j * 0.25 : 0.3, n: midi(b[k]), v: j ? 0.55 : 0.7 })))),
  ...['C2', 'C3', 'E3', 'G3', 'C4'].map((n) => ({ t: 76, d: 4, n: midi(n), v: 0.6 })),
];

const neon = ['Am', 'F', 'C', 'G'];
const neonTune = 'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 D5:1 | C5:.5 A4:.5 A4:2 R:1 | G4:.5 C5:.5 E5:1 G5:.5 E5:.5 D5:1 | D5:.5 B4:.5 G4:2 R:1 | A4:.5 C5:.5 E5:1 A5:.5 G5:.5 E5:1 | F5:.5 E5:.5 C5:2 R:1 | E5:.5 E5:.5 D5:.5 C5:.5 D5:.5 E5:1 C5:.5 | B4:.5 D5:.5 G4:1 A4:2';
const rockRiff = '/.5 E3 E3 G3 E3 A3 E3 G3 F#3 | E3 E3 G3 E3 B3 A3 G3 F#3';
const rockTune = 'E5:1.5 D5:.5 B4:1 G4:1 | A4:1.5 B4:.5 A4:1 E4:1 | G4:.5 A4:.5 B4:1 D5:1 E5:1 | B4:3 R:1 | E5:1.5 G5:.5 F#5:1 E5:1 | D5:1.5 B4:.5 A4:2 | G4:.5 A4:.5 B4:.5 D5:.5 B4:.5 A4:.5 G4:1 | E4:4';
const rain = ['Dm7', 'G7', 'CM7', 'Am7'];
const rainTune = 'R:1 F5:.5 E5:.5 D5:1 C5:1 | B4:1.5 A4:.5 G4:2 | R:1 E5:.5 D5:.5 C5:1 B4:.5 G4:.5 | A4:3 R:1 | R:.5 A4:.5 D5:.5 F5:.5 E5:1 D5:1 | F5:1 E5:.5 D5:.5 B4:2 | R:.5 G4:.5 C5:.5 E5:.5 D5:1 C5:1 | A4:4';
const sea = ['Dm', 'Bb', 'F', 'C'];
const seaTune = 'D5:.75 D5:.75 F5:.5 E5:.75 D5:.75 C5:.5 | D5:1.5 Bb4:.5 Bb4:1 R:1 | A4:.75 A4:.75 C5:.5 D5:.75 C5:.75 A4:.5 | G4:1.5 E4:.5 G4:1 R:1 | D5:.75 F5:.75 A5:.5 G5:.75 F5:.75 E5:.5 | F5:1.5 D5:.5 Bb4:1 R:1 | C5:.75 C5:.75 F5:.5 E5:.75 F5:.75 G5:.5 | E5:1 C5:1 G4:1 C5:1';
const blues = ['G7', 'C7', 'G7', 'G7', 'C7', 'C7', 'G7', 'G7', 'D7', 'C7', 'G7', 'D7'];
const bluesTune = 'R:1 Bb4:.67 B4:.33 D5:1 G5:1 | E5:.67 D5:.33 Bb4:1 G4:2 | R:1 D5:.67 F5:.33 G5:1 F5:.67 D5:.33 | B4:3 R:1 | R:1 Bb4:.67 C5:.33 Eb5:1 G5:1 | E5:.67 C5:.33 Bb4:1 G4:2 | R:.67 G4:.33 B4:.67 D5:.33 E5:.67 D5:.33 B4:1 | G4:3 R:1 | A4:.67 C5:.33 F#5:1 A5:.67 F#5:.33 D5:1 | G5:.67 E5:.33 C5:1 Bb4:.67 G4:.33 E4:1 | G4:.67 Bb4:.33 B4:1 D5:.67 B4:.33 G4:1 | A4:1 F#4:1 D4:2';
/** Five quavers to the bar, with the second and the fourth dotted: that is the limp of a zortziko. */
const limp = 'A4:.5 D5:.75 E5:.25 F#5:.75 D5:.25 | E5:.5 C#5:.75 A4:.25 E5:1 | D5:.5 B4:.75 D5:.25 G5:.75 F#5:.25 | E5:.5 A4:.75 B4:.25 C#5:1 | A4:.5 D5:.75 E5:.25 F#5:.75 D5:.25 | E5:.5 C#5:.75 A4:.25 E5:1 | G5:.5 F#5:.75 E5:.25 D5:.75 C#5:.25 | D5:2.5';
const limpBass = '/.5 D3 A3:1 A3:1 | A2 E3:1 E3:1 | G2 D3:1 D3:1 | A2 E3:1 E3:1 | D3 A3:1 A3:1 | A2 E3:1 E3:1 | G2 D3:1 A2:1 | D3 A3:1 D3:1';

const swing = (bars: number, v = 0.5): Note[] => again([0, 1, 1.67, 2, 3, 3.67].map((t) => ({ t, d: 0.2, n: 2, v: v * (t % 1 ? 0.6 : 0.9) })).concat([0, 2].map((t) => ({ t, d: 0.2, n: 0, v: 0.6 })), [1, 3].map((t) => ({ t, d: 0.2, n: 1, v: 0.45 }))), 4, bars);

export const pieces: Piece[] = [
  {
    id: 'alegria', title: tx('Himno a la alegría', 'Alaitasunaren himnoa', 'Ode to Joy'), by: 'Ludwig van Beethoven', year: '1824', style: classic, bpm: 126, beats: 100, color: '#c98a12',
    fact: tx('Beethoven ya estaba casi sordo cuando la estrenó. Empiezan violonchelos solos, muy bajito, y cada vuelta se une alguien más. Hoy es el himno de Europa.', 'Beethoven ia gor zegoen estreinatu zuenean. Biolontxeloak bakarrik hasten dira, oso baxu, eta itzuli bakoitzean norbait gehiago batzen da. Gaur Europako himnoa da.', 'Beethoven was almost deaf when it was first played. Cellos begin alone, very softly, and someone else joins each time round. Today it is the anthem of Europe.'),
    tracks: [
      { by: 'cello', notes: [...line(joy, 0, 0.6, -12), ...line(joyBass, 32, 0.7), ...line(joyBassB, 64, 0.85), ...line('D2+D3:4', 96, 0.9)] },
      { by: 'clarinet', notes: [...line(joyAlto, 32, 0.45), ...line(joyAltoB, 64, 0.5), ...line('A4:4', 96, 0.6)] },
      { by: 'violin', notes: [...line(joy, 32, 0.6, 12), ...line(joyB, 64, 0.75, 12), ...line('D6:4', 96, 0.7)] },
      { by: 'trumpet', notes: [...line(joyB, 64, 0.85), ...line('F#4:4', 96, 0.9)] },
      { by: 'drums', notes: [...beat(['d... d... d... d...'], 7, 64, 4, 0.55), ...beat(['dddd dddd dddd dddd'], 1, 92, 4, 0.5), { t: 96, d: 1, n: 4, v: 0.7 }, { t: 96, d: 1, n: 5, v: 0.9 }] },
    ],
  },
  {
    id: 'montana', title: tx('En la gruta del rey de la montaña', 'Mendiko erregearen haitzuloan', 'In the Hall of the Mountain King'), by: 'Edvard Grieg', year: '1875', style: classic, bpm: 104, to: 208, beats: 102, color: '#5b3f8f',
    fact: tx('Los trolls descubren a Peer Gynt y salen detrás de él. La melodía es siempre la misma: solo cambian la velocidad, el volumen y cuántos tocan. ¿Notas cómo te acelera?', 'Trollek Peer Gynt aurkitu eta atzetik irteten dira. Doinua beti bera da: abiadura, bolumena eta zenbatek jotzen duten baino ez dira aldatzen. Sentitzen duzu nola bizkortzen zaituen?', 'The trolls find Peer Gynt and run after him. The tune never changes: only the speed, the volume and how many play. Can you feel it speeding you up?'),
    tracks: [
      { by: 'cello', notes: [...line(cave1, 0, 0.45, -12, 0.5), ...line(cave2, 16, 0.5, -12, 0.5), ...later(line(caveBass('B2', 'F#3'), 0, 0.6, 0, 0.5), 32), ...later(line(caveBass('F#2', 'C#3'), 0, 0.65, 0, 0.5), 48), ...later(line(caveBass('B2', 'F#3') + ' ' + caveBass('F#2', 'C#3'), 0, 0.8, 0, 0.5), 64), ...line('B2:.5 R:1.5 B2:.5 R:1.5 B2:2', 96, 0.95)] },
      { by: 'clarinet', notes: [...line(cave1, 32, 0.5, 0, 0.5), ...line(cave2, 48, 0.55, 0, 0.5), ...line(cave1, 64, 0.5, 0, 0.5), ...line(cave2, 80, 0.55, 0, 0.5)] },
      { by: 'xylophone', notes: [...line(cave1, 32, 0.4, 12, 0.5), ...line(cave2, 48, 0.45, 12, 0.5)] },
      { by: 'violin', notes: [...line(cave1, 64, 0.75, 12, 0.6), ...line(cave2, 80, 0.8, 12, 0.6), ...line('B5+D5:.5 R:1.5 B5+D5:.5 R:1.5 B5+F#5+B4:2', 96, 0.95)] },
      { by: 'trumpet', notes: [...line('/.5 B3+F#4 R R R B3+F#4 R R R', 64, 0.7), ...again(line('/.5 R F#4 R F#4 R F#4 R F#4', 0, 0.45, 0, 0.6), 4, 8).map((n) => ({ ...n, t: n.t + 64 })), ...line('B4:.5 R:1.5 B4:.5 R:1.5 B4+F#4:2', 96, 0.9)] },
      { by: 'drums', notes: [...beat(['k... h... k... h...'], 8, 32, 4, 0.35), ...beat(['k... s... k... s...', 'h.h. h.h. h.h. h.h.'], 8, 64, 4, 0.65), ...[96, 98, 100].flatMap((t) => [{ t, d: 1, n: 4, v: 0.8 }, { t, d: 1, n: 5, v: 1 }])] },
    ],
  },
  {
    id: 'serenata', title: tx('Pequeña serenata nocturna', 'Gaueko serenata txikia', 'A Little Night Music'), by: 'Wolfgang Amadeus Mozart', year: '1787', style: classic, bpm: 132, beats: 72, color: '#a83f6f',
    fact: tx('Una serenata era música para una fiesta al aire libre. Empieza con todos tocando lo mismo, como un «¡atención!», y luego responde bajito.', 'Serenata bat kanpoko festa baterako musika zen. Denek gauza bera joz hasten da, «adi!» esango balute bezala, eta gero baxu erantzuten du.', 'A serenade was music for an outdoor party. It starts with everyone playing the same, like a “listen!”, and then answers softly.'),
    tracks: [
      { by: 'violin', notes: again([...line(night, 0, 0.8, 0, 0.72)], 36, 2) },
      { by: 'flute', notes: line(night, 36, 0.5, 12, 0.72) },
      { by: 'cello', notes: again(line(nightBass, 0, 0.7, 0, 0.7), 36, 2) },
      { by: 'harp', notes: again([...strum(['G', 'D', 'G', 'D'], 4, 3, [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.5], [3.5, 0.5]], 0.28, 16)], 36, 2) },
    ],
  },
  {
    id: 'canon', title: tx('Canon en re', 'Kanona re-n', 'Canon in D'), by: 'Johann Pachelbel', year: '~1690', style: classic, bpm: 92, beats: 100, color: '#2f7f8f',
    fact: tx('Los tres tocan exactamente la misma melodía, pero cada uno entra más tarde que el anterior. Debajo, el violonchelo repite ocho notas sin parar. Millones de canciones pop usan esos acordes.', 'Hirurek doinu bera jotzen dute, baina bakoitza aurrekoa baino beranduago sartzen da. Azpian, biolontxeloak zortzi nota errepikatzen ditu etengabe. Milioika pop abestik erabiltzen dituzte akorde horiek.', 'All three play exactly the same tune, but each comes in later than the last. Below, the cello repeats eight notes without stopping. Millions of pop songs use those chords.'),
    tracks: [
      { by: 'cello', notes: [...again(line(canonBass, 0, 0.6), 16, 6), ...line('D2+D3:4', 96, 0.6)] },
      { by: 'violin', notes: [...line(canonLine, 16, 0.65), ...line('D5:4', 96, 0.6)] },
      { by: 'flute', notes: [...line(canonLine, 32, 0.45).filter((n) => n.t < 96), ...line('F#5:4', 96, 0.45)] },
      { by: 'clarinet', notes: [...line(canonLine, 48, 0.4).filter((n) => n.t < 96), ...line('A4:4', 96, 0.4)] },
      { by: 'harp', notes: again(['D3', 'A2', 'B2', 'F#2', 'G2', 'D2', 'G2', 'A2'].flatMap((r, i) => { const m = i === 2 || i === 3 ? 'm' : ''; const c = chord(r.replace(/\d/, '') + m, 4); return [0, 1, 2, 1].map((k, j) => ({ t: i * 2 + j * 0.5, d: 0.6, n: c[k], v: 0.35 })); }), 16, 6) },
    ],
  },
  {
    id: 'primavera', title: tx('La primavera', 'Udaberria', 'Spring'), by: 'Antonio Vivaldi', year: '1725', style: classic, bpm: 100, beats: 60, color: '#3f8f3a',
    fact: tx('Es el primero de los cuatro conciertos de «Las cuatro estaciones». Cada frase suena fuerte y después suave, como un eco. Más adelante los violines imitan pájaros y una tormenta.', '«Lau urtaroak» laneko lau kontzertuetako lehena da. Esaldi bakoitza indartsu entzuten da, eta gero leun, oihartzun bat bezala. Aurrerago, biolinek txoriak eta ekaitz bat imitatzen dituzte.', 'It is the first of the four concertos in “The Four Seasons”. Each phrase is loud and then soft, like an echo. Later the violins imitate birds and a storm.'),
    tracks: [
      { by: 'violin', notes: [0, 1, 2, 3].flatMap((k) => line(k < 2 ? spring.a : spring.b, k < 2 ? 0.5 + k * 14 : 0.5 + 28 + (k - 2) * 14, k % 2 ? 0.4 : 0.8, 0, 0.85)) },
      { by: 'flute', notes: [1, 3].flatMap((k) => line(k < 2 ? spring.a : spring.b, 0.5 + (k < 2 ? 14 : 42), 0.35, 0, 0.85)) },
      { by: 'cello', notes: [0, 1, 2, 3].flatMap((k) => line(k < 2 ? springBassA : springBassB, k * 14 + 0.5, k % 2 ? 0.4 : 0.7, 0, 0.7)) },
      { by: 'harp', notes: [...again(line('E4+G#4+B4:1', 0, 0.25), 2, 24).map((n) => ({ ...n, t: n.t + 1 })), ...line('E3+B3+E4+G#4:4', 56, 0.4)] },
    ],
  },
  {
    id: 'preludio', title: tx('Preludio en do', 'Preludioa do-n', 'Prelude in C'), by: 'Johann Sebastian Bach', year: '1722', style: classic, bpm: 72, beats: 80, color: '#3a5f9f',
    fact: tx('No hay melodía: solo acordes tocados nota a nota, como una ola. Bach lo escribió para enseñar a sus hijos y alumnos. Aquí suena más o menos la mitad.', 'Ez dago doinurik: akordeak baino ez, notaz nota joak, olatu bat bezala. Bachek bere seme-alabei eta ikasleei irakasteko idatzi zuen. Hemen erdia inguru entzuten da.', 'There is no tune: only chords played one note at a time, like a wave. Bach wrote it to teach his children and pupils. Here you hear about half of it.'),
    tracks: [{ by: 'piano', notes: ripple }],
  },
  {
    id: 'cascabeles', title: tx('Cascabeles', 'Txintxarriak', 'Jingle Bells'), by: 'James Lord Pierpont', year: '1857', style: tx('Popular', 'Herrikoia', 'Popular'), bpm: 184, beats: 132, color: '#c9392b',
    fact: tx('Su autor pensaba en carreras de trineos, no en la Navidad. En 1965 la tocaron dos astronautas de la Gemini 6: fue la primera canción tocada en el espacio.', 'Egileak lera-lasterketak zituen buruan, ez Eguberriak. 1965ean Gemini 6ko bi astronautak jo zuten: espazioan jotako lehen abestia izan zen.', 'Its author was thinking of sleigh races, not Christmas. In 1965 two Gemini 6 astronauts played it: the first song ever played in space.'),
    tracks: [
      { by: 'xylophone', notes: [...line(bells, 0, 0.7, 12), ...line(bells, 64, 0.5, 12), ...line('G6+B5:4', 128, 0.7)] },
      { by: 'trumpet', notes: [...line(bells, 64, 0.75), ...line('G4+B4:4', 128, 0.7)] },
      { by: 'piano', notes: [...strum([...bellChords, ...bellChords], 4, 3, [[1, 0.6], [3, 0.6]], 0.45), ...line('G3+B3+D4+G4:4', 128, 0.6)] },
      { by: 'bass', notes: [...roots([...bellChords, ...bellChords], 4, 2, [[0, 0.9, 0], [2, 0.9, -5]], 0.75), ...line('G1:4', 128, 0.8)] },
      { by: 'drums', notes: [...beat(['m.m. m.m. m.m. m.m.'], 16, 0, 4, 0.7), ...beat(['k... s... k... s...', 'm.m. m.m. m.m. m.m.'], 16, 64, 4, 0.7), { t: 128, d: 1, n: 4, v: 0.7 }] },
    ],
  },
  {
    id: 'neon', title: tx('Luces de neón', 'Neoi argiak', 'Neon Lights'), by: ours, year: '2026', style: tx('Electrónica', 'Elektronikoa', 'Electronic'), bpm: 122, beats: 132, color: '#d9308f',
    fact: tx('Cuatro acordes que dan vueltas: la menor, fa, do y sol. El bombo suena en cada pulso; se llama «cuatro por cuatro» y es el corazón de la música de baile.', 'Biraka dabiltzan lau akorde: la minorra, fa, do eta sol. Danbor handiak pultsu bakoitzean jotzen du; «lau lautik» deritzo, eta dantza-musikaren bihotza da.', 'Four chords going round: A minor, F, C and G. The bass drum hits on every beat; it is called “four on the floor” and it is the heart of dance music.'),
    tracks: [
      { by: 'synth', notes: [...line(neonTune, 32, 0.7), ...line(neonTune, 96, 0.75)] },
      { by: 'pad', notes: [...chords([...neon, ...neon, ...neon, ...neon, ...neon, ...neon, ...neon, ...neon], 4, 4, 0.4), ...line('A3+C4+E4+A4:4', 128, 0.4)] },
      { by: 'piano', notes: [...again(neon.flatMap((c, i) => { const k = chord(c, 4); return [0, 1, 2, 1, 2, 1, 0, 1].map((x, j) => ({ t: i * 4 + j * 0.5, d: 0.45, n: k[x] + (j > 3 ? 12 : 0), v: 0.4 })); }), 16, 2), ...later(again(neon.flatMap((c, i) => chord(c, 4).flatMap((n) => [0, 0.75, 1.5, 2.5, 3].map((t) => ({ t: i * 4 + t, d: 0.35, n, v: 0.42 })))), 16, 2), 64)] },
      { by: 'bass', notes: [...roots(Array.from({ length: 28 }, (_, i) => neon[i % 4]), 4, 1, [[0.5, 0.4, 12], [1, 0.4, 0], [1.5, 0.4, 12], [2.5, 0.4, 12], [3, 0.4, 0], [3.5, 0.4, 12]], 0.8, 16), ...line('A1:4', 128, 0.8)] },
      { by: 'drums', notes: [...beat(['k... k... k... k...'], 4, 16), ...beat(['k... k... k... k...', '.... c... .... c...', '..h. ..h. ..h. ..h.'], 8, 32), ...beat(['..h. ..h. ..h. ..h.'], 7, 64), ...beat(['s.s. s.s. ssss ssss'], 1, 92, 4, 0.5), ...beat(['k... k... k... k...', '.... c... .... c...', '.hh. .hh. .hh. .hh.'], 8, 96), { t: 128, d: 1, n: 4, v: 0.8 }, { t: 128, d: 1, n: 0, v: 0.9 }] },
    ],
  },
  {
    id: 'fronton', title: tx('Rock del frontón', 'Frontoiko rocka', 'Fronton Rock'), by: ours, year: '2026', style: tx('Rock', 'Rock', 'Rock'), bpm: 138, beats: 116, color: '#b3261e',
    fact: tx('La guitarra repite un «riff»: una frase corta y pegadiza que sostiene toda la canción. En el rock, la caja golpea en los tiempos dos y cuatro. ¡Da palmas ahí!', 'Gitarrak «riff» bat errepikatzen du: abesti osoari eusten dion esaldi labur eta itsaskorra. Rockean, danbor txikiak bigarren eta laugarren pultsuetan jotzen du. Egin txalo hor!', 'The guitar repeats a “riff”: a short, catchy phrase that holds up the whole song. In rock, the snare hits on beats two and four. Clap there!'),
    tracks: [
      { by: 'guitar', gain: 0.62, notes: [...again(line(rockRiff, 0, 0.8, 0, 0.8), 8, 4), ...strum(['Em', 'D', 'C', 'B7', 'Em', 'D', 'C', 'Em'], 4, 3, [[0, 1.4], [1.5, 0.45], [2, 0.9], [3, 0.45], [3.5, 0.45]], 0.55, 32), ...later(again(line(rockRiff, 0, 0.8, 0, 0.8), 8, 2), 64), ...strum(['Em', 'D', 'C', 'B7', 'Em', 'D', 'C', 'Em'], 4, 3, [[0, 1.4], [1.5, 0.45], [2, 0.9], [3, 0.45], [3.5, 0.45]], 0.6, 80), ...line('E2+B2+E3+G3+B3+E4:4', 112, 0.8)] },
      { by: 'saxophone', notes: [...line(rockTune, 32, 0.75), ...line(rockTune, 80, 0.85), ...line('E5:4', 112, 0.8)] },
      { by: 'bass', notes: [...again(line(rockRiff, 0, 0.8, -12, 0.85), 8, 2).map((n) => ({ ...n, t: n.t + 16 })), ...roots(['E', 'D', 'C', 'B', 'E', 'D', 'C', 'E'], 4, 2, Array.from({ length: 8 }, (_, i) => [i / 2, 0.45, 0] as [number, number, number]), 0.8, 32).map((n) => (n.n > 47 ? { ...n, n: n.n - 12 } : n)), ...again(line(rockRiff, 0, 0.8, -12, 0.85), 8, 2).map((n) => ({ ...n, t: n.t + 64 })), ...roots(['E', 'D', 'C', 'B', 'E', 'D', 'C', 'E'], 4, 2, Array.from({ length: 8 }, (_, i) => [i / 2, 0.45, 0] as [number, number, number]), 0.85, 80).map((n) => (n.n > 47 ? { ...n, n: n.n - 12 } : n)), ...line('E1:4', 112, 0.9)] },
      { by: 'drums', notes: [...beat(['h.h. h.h. h.h. h.h.'], 2, 8), ...beat(['k... s... k.k. s...', 'h.h. h.h. h.h. h.h.'], 11, 16), ...beat(['ssdd ssdd ssss dddd'], 1, 60, 4, 0.7), ...beat(['k... c... k... c...'], 4, 64), ...beat(['k... s... k.k. s...', 'h.h. h.h. h.h. h.h.', 'x... .... .... ....'], 8, 80, 4, 0.85), { t: 112, d: 1, n: 4, v: 0.9 }, { t: 112, d: 1, n: 0, v: 1 }] },
    ],
  },
  {
    id: 'lluvia', title: tx('Lluvia en la ventana', 'Euria leihoan', 'Rain on the Window'), by: ours, year: '2026', style: tx('Lo-fi', 'Lo-fi', 'Lo-fi'), bpm: 78, beats: 100, color: '#5a6f9f',
    fact: tx('Los acordes tienen cuatro notas en vez de tres: son séptimas, y vienen del jazz. El ritmo va lento y un poco perezoso. Mucha gente lo pone para estudiar.', 'Akordeek hiru nota izan beharrean lau dituzte: zazpidunak dira, eta jazzetik datoz. Erritmoa motela eta pixka bat alferra da. Jende askok ikasteko jartzen du.', 'The chords have four notes instead of three: they are sevenths, and come from jazz. The beat is slow and a little lazy. Many people play it while studying.'),
    tracks: [
      { by: 'piano', notes: [...strum(Array.from({ length: 24 }, (_, i) => rain[i % 4]), 4, 3, [[0, 2.4], [2.5, 1.2]], 0.45), ...line('A2+E3+G3+C4+E4:4', 96, 0.45)] },
      { by: 'guitar', notes: [...line(rainTune, 32, 0.7), ...line(rainTune, 64, 0.55)] },
      { by: 'flute', notes: line('R:2 A5:1 G5:1 | F5:2 D5:2 | R:2 G5:1 E5:1 | C5:4 | R:2 F5:1 A5:1 | G5:2 F5:2 | E5:3 D5:1 | C5:4', 64, 0.35) },
      { by: 'bass', notes: roots(Array.from({ length: 20 }, (_, i) => rain[i % 4]), 4, 2, [[0, 1.4, 0], [1.75, 0.7, 0], [2.75, 1, 7]], 0.75, 16).map((n) => (n.n > 47 ? { ...n, n: n.n - 12 } : n)) },
      { by: 'drums', notes: [...beat(['k... s... ..k. s...', 'h.h. h.hh h.h. h.h.'], 20, 16, 4, 0.5)] },
    ],
  },
  {
    id: 'ola', title: tx('Ola de verano', 'Udako olatua', 'Summer Wave'), by: ours, year: '2026', style: tx('Latina', 'Latinoa', 'Latin'), bpm: 96, beats: 100, color: '#e07b1f',
    fact: tx('Escucha el golpe «pum… pa-pum pa»: es el dembow, un ritmo que viajó de Jamaica a Panamá y Puerto Rico, y de ahí al mundo entero.', 'Entzun «pum… pa-pum pa» kolpea: dembow-a da, Jamaikatik Panamara eta Puerto Ricora bidaiatu zuen erritmoa, eta handik mundu osora.', 'Listen for “boom… ba-boom ba”: that is the dembow, a rhythm that travelled from Jamaica to Panama and Puerto Rico, and from there to the whole world.'),
    tracks: [
      { by: 'guitar', notes: [...strum(Array.from({ length: 24 }, (_, i) => sea[i % 4]), 4, 3, [[0.5, 0.4], [1.5, 0.4], [2.5, 0.4], [3.5, 0.4]], 0.5), ...line('D3+A3+D4+F4:4', 96, 0.6)] },
      { by: 'trumpet', notes: [...line(seaTune, 32, 0.7), ...line(seaTune, 64, 0.75)] },
      { by: 'xylophone', notes: line('/.5 D5 A5 F5 A5 D5 A5 F5 A5 | D5 Bb5 F5 Bb5 D5 Bb5 F5 Bb5 | C5 A5 F5 A5 C5 A5 F5 A5 | C5 G5 E5 G5 C5 G5 E5 G5 | D5 A5 F5 A5 D5 A5 F5 A5 | D5 Bb5 F5 Bb5 D5 Bb5 F5 Bb5 | C5 A5 F5 A5 C5 A5 F5 A5 | C5 G5 E5 G5 C5 G5 E5 G5', 64, 0.4) },
      { by: 'bass', notes: roots(Array.from({ length: 22 }, (_, i) => sea[i % 4]), 4, 1, [[0, 0.7, 12], [1.5, 0.4, 12], [2, 0.7, 12], [3, 0.4, 7], [3.5, 0.4, 12]], 0.85, 8) },
      { by: 'drums', notes: [...beat(['k... k... k... k...', '...s ..s. ...s ..s.', 'm.m. m.m. m.m. m.m.'], 22, 8, 4, 0.7), { t: 96, d: 1, n: 4, v: 0.7 }] },
    ],
  },
  {
    id: 'blues', title: tx('Blues de la ría', 'Itsasadarreko bluesa', 'Estuary Blues'), by: ours, year: '2026', style: tx('Blues', 'Blues', 'Blues'), bpm: 112, beats: 100, color: '#2f4f8f',
    fact: tx('El blues da la vuelta cada doce compases. Nació entre los afroamericanos del sur de Estados Unidos, y de él salieron el jazz, el rock y casi todo lo demás.', 'Bluesak hamabi konpasetik behin ematen du buelta. Estatu Batuen hegoaldeko afroamerikarren artean jaio zen, eta hortik atera ziren jazza, rocka eta ia gainerako guztia.', 'The blues goes round every twelve bars. It was born among African Americans in the southern United States, and jazz, rock and almost everything else came out of it.'),
    tracks: [
      { by: 'saxophone', notes: [...line(bluesTune, 0, 0.8), ...line('G4+D5:4', 96, 0.7)] },
      { by: 'trumpet', notes: line(bluesTune, 48, 0.65) },
      { by: 'piano', notes: [...strum([...blues, ...blues], 4, 3, [[0.67, 0.3], [2, 0.6], [2.67, 0.3]], 0.45), ...line('G3+B3+F4:4', 96, 0.5)] },
      { by: 'bass', notes: [...roots([...blues, ...blues], 4, 2, [[0, 0.95, 0], [1, 0.95, 4], [2, 0.95, 7], [3, 0.95, 9]], 0.75).map((n) => (n.n > 47 ? { ...n, n: n.n - 12 } : n)), ...line('G1:4', 96, 0.8)] },
      { by: 'drums', notes: [...swing(24), { t: 96, d: 1, n: 4, v: 0.6 }] },
    ],
  },
  {
    id: 'zortziko', title: tx('Zortziko del faro', 'Itsasargiko zortzikoa', 'Lighthouse Zortziko'), by: ours, year: '2026', style: tx('Aire vasco', 'Euskal airea', 'Basque style'), bpm: 76, beats: 62.5, color: '#2f7a4f',
    fact: tx('Un compás de cinco: uno, dos-tres, cuatro-cinco. Ese paso que cojea es el zortziko, un ritmo vasco de danzas y homenajes. La melodía es nueva; el ritmo tiene siglos.', 'Bosteko konpasa: bat, bi-hiru, lau-bost. Herrenka dabilen pauso hori zortzikoa da, dantza eta omenaldietako euskal erritmoa. Doinua berria da; erritmoak mendeak ditu.', 'A bar of five: one, two-three, four-five. That limping step is the zortziko, a Basque rhythm for dances and tributes. The tune is new; the rhythm is centuries old.'),
    tracks: [
      { by: 'flute', notes: [...line(limp, 0, 0.6), ...line(limp, 20, 0.65, 12).map((n) => (n.n > 86 ? { ...n, n: n.n - 12 } : n)), ...line(limp, 40, 0.7), ...line('D5:2.5', 60, 0.6)] },
      { by: 'violin', notes: [...line(limp, 20, 0.5), ...line('F#4:2.5 E4:2.5 G4:2.5 E4:2.5 F#4:2.5 E4:2.5 G4:2.5 F#4:2.5', 40, 0.5), ...line('F#4:2.5', 60, 0.5)] },
      { by: 'cello', notes: [...again(line(limpBass, 0, 0.6, 0, 0.8), 20, 3), ...line('D2+D3:2.5', 60, 0.7)] },
      { by: 'drums', notes: again([0, 0.5, 1.25, 1.5, 2.25].map((t, i) => ({ t, d: 0.2, n: i ? 1 : 5, v: i ? 0.22 : 0.45 })), 2.5, 24) },
    ],
  },
];
export const pieceById = (id: string) => pieces.find((p) => p.id === id);
/** Seconds from the start to a beat, with the tempo growing evenly along the beats. */
export const secondsAt = (p: Pick<Piece, 'bpm' | 'to' | 'beats'>, b: number) => {
  if (!p.to || p.to === p.bpm) return (b * 60) / p.bpm;
  const k = (p.to - p.bpm) / p.beats;
  return (60 / k) * Math.log(1 + (k * b) / p.bpm);
};
export const beatAt = (p: Pick<Piece, 'bpm' | 'to' | 'beats'>, s: number) => {
  if (!p.to || p.to === p.bpm) return (s * p.bpm) / 60;
  const k = (p.to - p.bpm) / p.beats;
  return (p.bpm / k) * (Math.exp((s * k) / 60) - 1);
};
/** Tunes to follow on ten notes, from do to mi an octave up. Each pair is the pad and the beats. */
export const tunes: { id: string; name: Text; notes: [number, number][] }[] = [
  { id: 'estrella', name: tx('Estrellita', 'Izartxoa', 'Twinkle, Twinkle'), notes: [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]] },
  { id: 'alegria', name: tx('Himno a la alegría', 'Alaitasunaren himnoa', 'Ode to Joy'), notes: [[2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [2, 1.5], [1, 0.5], [1, 2], [2, 1], [2, 1], [3, 1], [4, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 1], [0, 1], [1, 1], [2, 1], [1, 1.5], [0, 0.5], [0, 2]] },
  { id: 'cascabeles', name: tx('Cascabeles', 'Txintxarriak', 'Jingle Bells'), notes: [[2, 1], [2, 1], [2, 2], [2, 1], [2, 1], [2, 2], [2, 1], [4, 1], [0, 1.5], [1, 0.5], [2, 4], [3, 1], [3, 1], [3, 1.5], [3, 0.5], [3, 1], [2, 1], [2, 1], [2, 0.5], [2, 0.5], [4, 1], [4, 1], [3, 1], [1, 1], [0, 4]] },
];
export const padNotes = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
export interface Card {
  name: Text;
  family: Text;
  /** Lowest do of the ten pads, as MIDI. */
  low: number;
  how: Text;
  know: Text;
  color: string;
}
const strings = tx('cuerda', 'haria', 'strings'),
  wood = tx('viento madera', 'zurezko haizea', 'woodwind'),
  brass = tx('viento metal', 'metalezko haizea', 'brass'),
  hits = tx('percusión', 'perkusioa', 'percussion');
export const cards: Record<InstrumentId, Card> = {
  piano: { name: tx('Piano', 'Pianoa', 'Piano'), family: tx('cuerda percutida', 'hari kolpatua', 'struck strings'), low: 60, color: '#22262c', how: tx('Cada tecla lanza un martillito de fieltro contra unas cuerdas. Tiene más de 200 cuerdas y 88 teclas.', 'Tekla bakoitzak feltrozko mailutxo bat jaurtitzen du hari batzuen kontra. 200 hari baino gehiago eta 88 tekla ditu.', 'Each key throws a little felt hammer at some strings. It has over 200 strings and 88 keys.'), know: tx('Se llamaba «pianoforte», suave-fuerte: uno de los primeros teclados que cambiaban de volumen según cómo tocas.', '«Pianoforte» zuen izena, leun-indartsu: jotzeko moduaren arabera bolumena aldatzen zuen lehen teklatuetakoa izan zen.', 'It was called “pianoforte”, soft-loud: a keyboard whose volume changes with your touch.') },
  guitar: { name: tx('Guitarra', 'Gitarra', 'Guitar'), family: tx('cuerda pulsada', 'hari pultsatua', 'plucked strings'), low: 48, color: '#c9803a', how: tx('Al pulsar una cuerda, vibra. La caja hueca hace vibrar mucho más aire y por eso se oye.', 'Hari bat pultsatzean, dar-dar egiten du. Kaxa hutsak askoz aire gehiago dardararazten du, eta horregatik entzuten da.', 'When you pluck a string, it vibrates. The hollow box makes much more air vibrate, so you can hear it.'), know: tx('Si pisas la cuerda justo por la mitad, suena la misma nota una octava más aguda.', 'Haria erdi-erdian zapaltzen baduzu, nota bera entzuten da, zortzidun bat zorrotzago.', 'Press the string exactly halfway and you hear the same note one octave higher.') },
  violin: { name: tx('Violín', 'Biolina', 'Violin'), family: strings, low: 60, color: '#a84a1f', how: tx('El arco lleva crines de caballo con resina. Al rozar, engancha y suelta la cuerda cientos de veces por segundo.', 'Arkuak zaldi-zurdak ditu, erretxinarekin. Igurztean, haria segundoko ehunka aldiz harrapatu eta askatzen du.', 'The bow has horsehair with rosin. As it rubs, it catches and lets go of the string hundreds of times a second.'), know: tx('No tiene trastes: el dedo tiene que encontrar el sitio exacto de cada nota.', 'Ez du trasterik: hatzak nota bakoitzaren leku zehatza aurkitu behar du.', 'It has no frets: your finger must find the exact place of each note.') },
  cello: { name: tx('Violonchelo', 'Biolontxeloa', 'Cello'), family: strings, low: 48, color: '#7a3516', how: tx('Es como un violín grande que se toca sentado. Cuerdas más largas y gordas dan notas más graves.', 'Eserita jotzen den biolin handi bat bezalakoa da. Hari luzeago eta lodiagoek nota baxuagoak ematen dituzte.', 'It is like a big violin played sitting down. Longer, thicker strings give lower notes.'), know: tx('Mucha gente dice que es el instrumento que más se parece a la voz humana.', 'Jende askok dio giza ahotsaren antz handiena duen musika-tresna dela.', 'Many people say it is the instrument most like the human voice.') },
  harp: { name: tx('Arpa', 'Harpa', 'Harp'), family: tx('cuerda pulsada', 'hari pultsatua', 'plucked strings'), low: 60, color: '#e8b93c', how: tx('Tiene 47 cuerdas y cada una da una nota. Las rojas son do y las negras, fa: así no se pierde quien toca.', '47 hari ditu, eta bakoitzak nota bat ematen du. Gorriak do dira eta beltzak fa: horrela jotzailea ez da galtzen.', 'It has 47 strings, one for each note. The red ones are C and the black ones F, so the player does not get lost.'), know: tx('Siete pedales suben o bajan medio tono las cuerdas. ¡Se toca con las manos y con los pies!', 'Zazpi pedalek tonu erdi igotzen edo jaisten dituzte hariak. Eskuekin eta oinekin jotzen da!', 'Seven pedals raise or lower the strings by half a tone. You play it with your hands and your feet!') },
  flute: { name: tx('Flauta travesera', 'Zeharkako flauta', 'Flute'), family: wood, low: 72, color: '#c9d6e2', how: tx('Soplas contra el borde de un agujero, como al hacer sonar una botella. El aire de dentro vibra.', 'Zulo baten ertzaren kontra putz egiten duzu, botila bat joarazten denean bezala. Barruko aireak dar-dar egiten du.', 'You blow across the edge of a hole, like making a bottle whistle. The air inside vibrates.'), know: tx('Es de metal, pero se llama «viento madera» porque antes se hacía de madera.', 'Metalezkoa da, baina «zurezko haizea» deritzo, lehen zurezkoa zelako.', 'It is made of metal but counted as “woodwind”, because it used to be made of wood.') },
  clarinet: { name: tx('Clarinete', 'Klarinetea', 'Clarinet'), family: wood, low: 60, color: '#1d1f26', how: tx('En la boquilla hay una lengüeta de caña que tiembla cuando soplas. Igual que la alboka vasca.', 'Ahokoan kanaberazko mihi bat dago, putz egitean dar-dar egiten duena. Euskal alboka bezala.', 'In the mouthpiece there is a cane reed that trembles when you blow, just like the Basque alboka.'), know: tx('Tapar más agujeros alarga el tubo de aire, y el sonido baja.', 'Zulo gehiago estaltzeak aire-hodia luzatzen du, eta soinua jaitsi egiten da.', 'Covering more holes makes the column of air longer, and the sound goes lower.') },
  saxophone: { name: tx('Saxofón', 'Saxofoia', 'Saxophone'), family: wood, low: 60, color: '#e0a526', how: tx('Cuerpo de latón y lengüeta de caña: mezcla la fuerza del metal con la suavidad de la madera.', 'Letoizko gorputza eta kanaberazko mihia: metalaren indarra eta zuraren leuntasuna nahasten ditu.', 'A brass body and a cane reed: it mixes the power of metal with the softness of wood.'), know: tx('Lo inventó el belga Adolphe Sax hacia 1840. Es de los pocos instrumentos con el nombre de su inventor.', 'Adolphe Sax belgikarrak asmatu zuen 1840 inguruan. Asmatzailearen izena duten musika-tresna bakanetakoa da.', 'The Belgian Adolphe Sax invented it around 1840. It is one of the few instruments named after its inventor.') },
  trumpet: { name: tx('Trompeta', 'Tronpeta', 'Trumpet'), family: brass, low: 60, color: '#f2c230', how: tx('El sonido empieza en los labios: vibran como al hacer una pedorreta. El tubo lo convierte en música.', 'Soinua ezpainetan hasten da: dar-dar egiten dute, puzkerra ahoz egitean bezala. Hodiak musika bihurtzen du.', 'The sound starts in the lips: they buzz like blowing a raspberry. The tube turns it into music.'), know: tx('Con solo tres pistones salen todas las notas. Estirada, mediría casi metro y medio.', 'Hiru pistoirekin bakarrik ateratzen dira nota guztiak. Luzatuta, ia metro eta erdi neurtuko luke.', 'Just three valves give every note. Stretched out, it would be almost a metre and a half long.') },
  xylophone: { name: tx('Xilófono', 'Xilofonoa', 'Xylophone'), family: hits, low: 72, color: '#b8472f', how: tx('Golpeas láminas de madera. Las cortas vibran más deprisa y suenan más agudas.', 'Zurezko xaflak jotzen dituzu. Laburrek azkarrago egiten dute dar-dar eta zorrotzago jotzen dute.', 'You hit wooden bars. Short ones vibrate faster and sound higher.'), know: tx('Es pariente de la txalaparta: también son maderas que hablan. Su nombre viene del griego: «voz de madera».', 'Txalapartaren ahaidea da: hura ere hitz egiten duen egurra da. Izena grekotik dator: «zuraren ahotsa».', 'It is related to the txalaparta: that is talking wood too. Its name comes from Greek: “voice of wood”.') },
};
