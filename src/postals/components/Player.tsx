import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Snowflake, X } from 'lucide-react';
import type { Language, ProjectDocument } from '../types/document';
import { audioEngine } from '../audio/audioEngine';
import { renderDocumentToCanvas, sharedImageCache } from '../engine/renderer';
import { frameAt, pagesOf, totalDuration } from '../engine/pages';
import { TRANSLATIONS } from '../i18n/translations';
import { studioCopy } from '../i18n/studio';
import { StudioDialog } from './StudioDialog';

export function Player({ doc, lang, onClose }: { doc: ProjectDocument; lang: Language; onClose: () => void }) {
  const t = TRANSLATIONS[lang];
  const l = studioCopy[lang];
  const pages = useMemo(() => pagesOf(doc), [doc]);
  const duration = totalDuration(pages);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const shake = useRef(0);
  const [ready, setReady] = useState(false);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [seek, setSeek] = useState(0);
  const { index, page } = frameAt(pages, time);

  useEffect(() => {
    let active = true;
    Promise.all(pages.map(p => sharedImageCache.preloadDocument(p))).then(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [pages]);

  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const start = performance.now() - clock.current * 1000;
    if (playing) void audioEngine.startMixPlayback(doc.audio, duration, undefined, clock.current);
    const tick = (now: number) => {
      const elapsed = playing ? Math.min(duration, (now - start) / 1000) : clock.current;
      clock.current = elapsed;
      const frame = frameAt(pages, elapsed);
      const ctx = canvas.current?.getContext('2d');
      if (ctx) {
        ctx.save();
        renderDocumentToCanvas(ctx, frame.page, frame.time, { isPlaying: true, shakeBoost: shake.current });
        ctx.restore();
      }
      shake.current *= 0.975;
      setTime(elapsed);
      if (elapsed >= duration) setPlaying(false);
      else if (playing) raf = requestAnimationFrame(tick);
    };
    tick(performance.now());
    return () => { cancelAnimationFrame(raf); audioEngine.stopAll(); };
  }, [playing, ready, seek, pages, duration, doc.audio]);

  function jump(seconds: number, play = playing) {
    clock.current = seconds;
    shake.current = 0;
    setPlaying(play);
    setSeek(s => s + 1);
  }
  const go = (i: number) => jump(totalDuration(pages.slice(0, i)));

  return <StudioDialog title={t.preview} onClose={onClose} className="card-player">
    <article>
      <header><strong>{doc.name}</strong>
        <button aria-label={l.close} onClick={onClose}><X /></button>
      </header>
      <div className="player-canvas">
        {!ready && <p role="status">{l.loading}</p>}
        <canvas hidden={!ready} width={doc.width} height={doc.height} ref={canvas} />
      </div>
      <footer>
        <button aria-label={playing ? t.pause : t.play} onClick={() => time >= duration ? jump(0, true) : setPlaying(!playing)}>
          {playing ? <Pause /> : <Play />}
        </button>
        <button aria-label={l.replay} onClick={() => jump(0, true)}><RotateCcw /></button>
        <input aria-label={t.timeline} type="range" min={0} max={duration} step={0.05} value={time}
          onChange={e => jump(e.target.valueAsNumber, false)} />
        <span>{time.toFixed(1)} / {duration}s</span>
        {page.snowglobe?.enabled && <button aria-label={t.shakeGlobe} onClick={() => { shake.current = 1.25; setPlaying(true); }}><Snowflake /></button>}
        {pages.length > 1 && <>
          <button disabled={!index} aria-label={l.previous} onClick={() => go(index - 1)}><ChevronLeft /></button>
          <span>{index + 1}/{pages.length}</span>
          <button disabled={index === pages.length - 1} aria-label={l.next} onClick={() => go(index + 1)}><ChevronRight /></button>
        </>}
      </footer>
    </article>
  </StudioDialog>;
}
