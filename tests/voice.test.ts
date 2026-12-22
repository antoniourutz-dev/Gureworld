/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSpeech, checkWave, normalize } from '../server/azure';
import { lines, passed, type Grade } from '../shared/voice';
import { pcm16 } from '../src/labs/capture';
import { createInitialGameState } from '../src/systems/ProgressManager';
import { spoken, recordSpeech, voiceCleared, restoreVoyage } from '../src/voyage/progress';

const grade: Grade = {
  score: 70,
  accuracy: 75,
  fluency: 81,
  completeness: 85,
  words: [{ word: 'water', accuracy: 78, missed: false }],
};
const azure = {
  PronScore: 70,
  AccuracyScore: 75,
  FluencyScore: 81,
  CompletenessScore: 85,
  Words: [{ Word: 'water', AccuracyScore: 78, ErrorType: 'None' }],
};
const body = pcm16(new Float32Array(8000).fill(0.25));
const conf = { key: 'test-only-key', region: 'francecentral' };
const target = 'https://example.test/api/speech';
function post(i = 0, blob = body) {
  return new Request(target + '?line=' + i, { method: 'POST', body: blob });
}
test('only full Azure evaluations pass, without rounding or skipped words', () => {
  assert.ok(passed(grade));
  for (const patch of [
    { score: 69.99 },
    { completeness: 84.99 },
    { score: 101 },
    { accuracy: NaN },
    { words: [] },
    { words: [{ ...grade.words[0], missed: true }] },
  ])
    assert.equal(passed({ ...grade, ...patch }), false);
  assert.deepEqual(normalize(azure as any), grade);
  assert.deepEqual(
    normalize({
      PronunciationAssessment: azure,
      Words: [{ Word: 'water', PronunciationAssessment: azure.Words[0] }],
    } as any),
    grade,
  );
  assert.equal(normalize({ ...azure, PronScore: NaN } as any), null);
});
test('browser and function agree on bounded PCM16 mono WAV format', async () => {
  const buf = await body.arrayBuffer();
  assert.equal(buf.byteLength, 16044);
  assert.ok(checkWave(buf));
  assert.equal(new DataView(buf).getInt16(44, true), 8192);
  for (const i of [0, 4, 8, 12, 16, 20, 22, 24, 28, 32, 34, 36, 40]) {
    const bad = buf.slice(0);
    new Uint8Array(bad)[i] ^= 1;
    assert.equal(checkWave(bad), false);
  }
  assert.equal(checkWave(new ArrayBuffer(44)), false);
  assert.equal(pcm16(new Float32Array(999999)).size, 384044);
});
test('server chooses the approved UK reference and returns grades only', async () => {
  let captured: Request | null = null;
  const service = makeSpeech(conf, async (url, init) => {
    captured = new Request(url, init);
    return Response.json({ RecognitionStatus: 'Success', DisplayText: 'discard', NBest: [azure] });
  });
  const response = await service(post());
  const req = captured as unknown as Request;
  assert.ok(req.url.startsWith('https://francecentral.stt.speech.microsoft.com/'));
  assert.equal(new URL(req.url).searchParams.get('language'), 'en-GB');
  const opts = JSON.parse(
    Buffer.from(req.headers.get('pronunciation-assessment')!, 'base64').toString('utf8'),
  );
  assert.equal(opts.ReferenceText, lines[0]);
  assert.equal(opts.EnableMiscue, true);
  assert.equal(req.headers.get('ocp-apim-subscription-key'), conf.key);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { ...grade, passed: true });
});
test('the reference recording is synthesized once per phrase, never for arbitrary text', async () => {
  let calls = 0;
  const service = makeSpeech(conf, async (url, init) => {
    calls++;
    assert.match(String(url), /tts\.speech\.microsoft\.com/);
    assert.ok(String(init?.body).includes(lines.at(-1)!));
    return new Response(new Blob(['test audio'], { type: 'audio/mpeg' }));
  });
  for (const value of ['line=-1', 'line=27', 'line=0&line=1', 'text=hello'])
    assert.equal((await service(new Request(target + '?' + value))).status, 400);
  for (let n = 0; n < 2; n++)
    assert.equal((await service(new Request(target + '?line=26'))).headers.get('content-type'), 'audio/mpeg');
  assert.equal(calls, 1);
});
test('missing configuration, noise, throttling or errors never award an assessment', async () => {
  let calls = 0;
  const send = async () => {
    calls++;
    return Response.json({ RecognitionStatus: 'NoMatch' });
  };
  assert.deepEqual(await (await makeSpeech({}, send)(new Request(target))).json(), { ready: false });
  assert.equal((await makeSpeech({}, send)(post())).status, 503);
  const service = makeSpeech(conf, send);
  const cross = post();
  cross.headers.set('Origin', 'https://other.example');
  assert.equal((await service(cross)).status, 403);
  assert.equal((await service(post(0, new Blob(['bad'], { type: 'audio/wav' })))).status, 400);
  assert.equal((await service(post(1, new Blob(['bad'])))).status, 415);
  assert.equal(calls, 0);
  assert.equal((await service(post())).status, 422);
  for (const result of [
    new Response(null, { status: 429 }),
    Response.json({ RecognitionStatus: 'Success' }),
    new Response('not json'),
  ]) {
    const response = await makeSpeech(conf, async () => result)(post());
    assert.equal(response.status, result.status === 429 ? 429 : 502);
    assert.equal('score' in (await response.json()), false);
  }
  for (let i = 0; i < 24; i++) await service(post());
  assert.equal((await service(post())).status, 429);
});
test('all 27 voice wins are idempotent and kept apart from written work and audio', () => {
  let p = createInitialGameState().pedagogical;
  p = recordSpeech(p, 0, { ...grade, score: 62 });
  assert.equal(spoken(p.voyage), 0);
  assert.equal(p.totalPoints, 0);
  for (let i = 0; i < lines.length; i++) for (let n = 0; n < 2; n++) p = recordSpeech(p, i, grade);
  assert.equal(spoken(p.voyage), 27);
  assert.equal(voiceCleared(p.voyage), 9);
  assert.equal(p.totalPoints, 270);
  assert.deepEqual(p.labs, {});
  assert.ok(p.earnedBadges.includes('pip_echo'));
  assert.ok(!JSON.stringify(p.voyage).includes('water'));
  assert.deepEqual(restoreVoyage(p.voyage), p.voyage);
});
