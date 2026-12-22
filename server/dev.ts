import type { Connect } from 'vite';
import { makeSpeech, maxBytes } from './azure.ts';
export function speechDev(env: Record<string, string>): Connect.NextHandleFunction {
  const speech = makeSpeech({ key: env.AZURE_SPEECH_KEY, region: env.AZURE_SPEECH_REGION });
  return async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/speech') return next();
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBytes) {
          res.writeHead(413);
          res.end();
          return;
        }
        chunks.push(chunk);
      }
      const headers = new Headers();
      for (const k of ['content-type', 'origin', 'sec-fetch-site'])
        if (req.headers[k]) headers.set(k, String(req.headers[k]));
      const request = new Request('http://' + req.headers.host + req.url, {
        method: req.method,
        headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      const result = await speech(request);
      result.headers.forEach((v, k) => res.setHeader(k, v));
      res.statusCode = result.status;
      res.end(Buffer.from(await result.arrayBuffer()));
    } catch {
      res.writeHead(400);
      res.end();
    }
  };
}
