// The server accepts an index into this finite curriculum, never caller supplied text.
export const scripts = [
  ['Can I have some water, please?', 'Cold, please.', 'No, thank you.'],
  ['I would like some apples, please.', 'Two, please.', 'How much is that?'],
  ['Could I have some water instead?', 'To take away, please.', 'I will come at five.'],
  ['Where is the museum?', 'At the bridge?', 'Thank you!'],
  ['I am going to the harbour.', 'Is it far from here?', 'Then I will walk.'],
  ['Where is the lighthouse?', 'Is there another way?', 'Turn left after the park.'],
  ['It is windy today.', 'I can see two boats.', 'See you tomorrow!'],
  ['The waves are high.', 'What time will the ferry arrive?', 'I will wait until six.'],
  ['The island is moving.', 'Can you hear the bells?', 'Please meet Pip at the bridge before six.'],
];
export const lines = scripts.flat();
export const passMark = 70,
  minimumRead = 85;
export type Grade = {
  score: number;
  accuracy: number;
  fluency: number;
  completeness: number;
  words: { word: string; accuracy: number; missed: boolean }[];
};
export const metric = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 100;
export function isGrade(x: unknown): x is Grade {
  const g = x as Grade;
  return (
    !!g &&
    [g.score, g.accuracy, g.fluency, g.completeness].every(metric) &&
    Array.isArray(g.words) &&
    g.words.length > 0 &&
    g.words.length <= 64 &&
    g.words.every(
      (w) =>
        !!w &&
        typeof w.word === 'string' &&
        w.word.length <= 80 &&
        metric(w.accuracy) &&
        typeof w.missed === 'boolean',
    )
  );
}
export const passed = (g: Grade) =>
  isGrade(g) && g.score >= passMark && g.completeness >= minimumRead && !g.words.some((w) => w.missed);
