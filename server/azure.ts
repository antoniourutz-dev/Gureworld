import { lines, isGrade, passed, type Grade } from '../shared/voice.js';
type Settings = { key?: string; region?: string };
type Metrics = {
  PronScore: number;
  AccuracyScore: number;
  CompletenessScore: number;
  FluencyScore: number;
  ErrorType?: string;
};
type Result = Metrics & {
  PronunciationAssessment?: Metrics;
  Words?: Array<Metrics & { Word: string; PronunciationAssessment?: Metrics }>;
};
export function normalize(top?: Result): Grade | null {
  if (!top || !Array.isArray(top.Words)) return null;
  const m = top.PronunciationAssessment ?? top;
  const result = {
    score: m.PronScore,
    accuracy: m.AccuracyScore,
    fluency: m.FluencyScore,
    completeness: m.CompletenessScore,
    words: top.Words.map((w) => {
      const v = w.PronunciationAssessment ?? w;
      return { word: w.Word, accuracy: v.AccuracyScore, missed: v.ErrorType === 'Omission' };
    }),
  };
  return isGrade(result) ? result : null;
}
export const maxBytes = 44 + 12 * 32000;
export function checkWave(data: ArrayBuffer) {
  if (data.byteLength < 44 + 6400 || data.byteLength > maxBytes || data.byteLength % 2) return false;
  const d = new DataView(data);
  return (
    d.getUint32(0) === 0x52494646 &&
    d.getUint32(4, true) === d.byteLength - 8 &&
    d.getUint32(8) === 0x57415645 &&
    d.getUint32(12) === 0x666d7420 &&
    d.getUint32(16, true) === 16 &&
    d.getUint16(20, true) === 1 &&
    d.getUint16(22, true) === 1 &&
    d.getUint32(24, true) === 16000 &&
    d.getUint32(28, true) === 32000 &&
    d.getUint16(32, true) === 2 &&
    d.getUint16(34, true) === 16 &&
    d.getUint32(36) === 0x64617461 &&
    d.getUint32(40, true) === d.byteLength - 44
  );
}
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (status: number) => reply({ error: status }, status);
export function makeSpeech(settings: Settings, send: typeof fetch = fetch) {
  const { key, region } = settings;
  const ready = !!key && !!region && /^[a-z0-9]{2,36}$/.test(region);
  const samples = new Map<number, Blob>();
  const counters = new Map<string, number[]>();
  let busy = 0;
  function limited(request: Request) {
    const addr = request.headers.get('x-vercel-forwarded-for')?.split(',')[0] ?? 'local';
    const now = Date.now();
    for (const [a, values] of counters) if (values.at(-1)! <= now - 60000) counters.delete(a);
    const times = (counters.get(addr) ?? []).filter((n) => n > now - 60000);
    if (times.length >= 24 || counters.size >= 2048 || busy >= 3) return true;
    counters.set(addr, [...times, now]);
    return false;
  }
  const audio = (blob: Blob) =>
    new Response(blob, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=604800',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  return async function handle(request: Request) {
    const url = new URL(request.url),
      params = url.searchParams;
    const get = request.method === 'GET';
    if (!get && request.method !== 'POST') return fail(405);
    if (
      request.headers.get('sec-fetch-site') === 'cross-site' ||
      (request.headers.has('origin') && request.headers.get('origin') !== url.origin)
    )
      return fail(403);
    if (get && !params.size) return reply({ ready });
    if (!ready) return fail(503);
    const value = params.get('line') ?? '';
    const i = Number(value);
    if (params.size !== 1 || !/^\d{1,2}$/.test(value) || !lines[i]) return fail(400);
    const phrase = lines[i];
    if (get && samples.has(i)) return audio(samples.get(i)!);
    if (!get && request.headers.get('content-type') !== 'audio/wav') return fail(415);
    if (Number(request.headers.get('content-length')) > maxBytes) return fail(413);
    if (limited(request)) return fail(429);
    busy++;
    try {
      const headers = new Headers({ 'Ocp-Apim-Subscription-Key': key! });
      const init = {
        method: 'POST',
        headers,
        redirect: 'error' as const,
        signal: AbortSignal.timeout(16000),
      };
      if (get) {
        headers.set('Content-Type', 'application/ssml+xml');
        headers.set('X-Microsoft-OutputFormat', 'audio-24khz-48kbitrate-mono-mp3');
        headers.set('User-Agent', 'IkasiWorld');
        const body =
          '<speak version="1.0" xml:lang="en-GB"><voice name="en-GB-SoniaNeural">' +
          phrase.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
          '</voice></speak>';
        const res = await send('https://' + region + '.tts.speech.microsoft.com/cognitiveservices/v1', {
          ...init,
          body,
        });
        if (!res.ok || !res.headers.get('content-type')?.startsWith('audio/mpeg'))
          return fail(res.status === 429 ? 429 : 502);
        const sample = await res.blob();
        if (!sample.size || sample.size > 300000) return fail(502);
        samples.set(i, sample);
        return audio(sample);
      }
      const wav = await request.arrayBuffer();
      if (!checkWave(wav)) return fail(400);
      const options = {
        ReferenceText: phrase,
        GradingSystem: 'HundredMark',
        Dimension: 'Comprehensive',
        Granularity: 'Word',
        EnableMiscue: true,
      };
      headers.set('Pronunciation-Assessment', Buffer.from(JSON.stringify(options)).toString('base64'));
      headers.set('Content-Type', 'audio/wav; codecs=audio/pcm; samplerate=16000');
      headers.set('Accept', 'application/json');
      const res = await send(
        'https://' +
          region +
          '.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-GB&format=detailed',
        { ...init, body: wav },
      );
      if (!res.ok) return fail(res.status === 429 ? 429 : 502);
      const result = await res.json();
      if (['NoMatch', 'InitialSilenceTimeout', 'BabbleTimeout'].includes(result.RecognitionStatus))
        return fail(422);
      const grade = result.RecognitionStatus === 'Success' && normalize(result.NBest?.[0]);
      if (!grade) return fail(502);
      if (!grade.completeness && !grade.accuracy) return fail(422);
      return reply({ ...grade, passed: passed(grade) });
    } catch {
      return fail(502);
    } finally {
      busy--;
    }
  };
}
