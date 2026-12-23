import { useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, CopyPlus, Plus, Trash2, MailPlus } from 'lucide-react';
import type { Language, ProjectDocument } from '../types/document';
import { pagesOf, type PageAction } from '../engine/pages';
import { renderDocumentToCanvas, sharedImageCache } from '../engine/renderer';
import { studioCopy } from '../i18n/studio';
import { messagePage } from '../templates/templatesCatalog';

export function CardPreview({ doc, size = 180, animate = false }: {
  doc: ProjectDocument; size?: number; animate?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scale = size / Math.max(doc.width, doc.height);
  useEffect(() => {
    const canvas = ref.current!;
    let active = true;
    let frame = 0;
    const motion = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    sharedImageCache.preloadDocument(doc).then(() => {
      if (!active) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const start = performance.now();
      const draw = (now: number) => {
        ctx.save();
        ctx.scale(scale, scale);
        renderDocumentToCanvas(ctx, doc, motion ? ((now - start) / 1000) % doc.duration : 0, { isPlaying: motion });
        ctx.restore();
        if (motion) frame = requestAnimationFrame(draw);
      };
      draw(start);
    });
    return () => { active = false; cancelAnimationFrame(frame); };
  }, [doc.items, doc.background, doc.effects, doc.duration, doc.snowglobe, doc.surpriseGift, doc.width, doc.height, scale, animate]);
  return <canvas aria-hidden="true" ref={ref} width={Math.round(doc.width * scale)} height={Math.round(doc.height * scale)} />;
}

export function PageStrip({ lang, doc, onChange, simple }: {
  lang: Language; doc: ProjectDocument; simple?: boolean; onChange: (action: PageAction) => void;
}) {
  const t = studioCopy[lang];
  const pages = useMemo(() => pagesOf(doc), [doc]);
  const index = doc.pageIndex ?? 0;
  const active = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [index, pages.length]);
  return <section className="page-strip" aria-label={t.pages}>
    <span className="page-label">{t.page} {index + 1} / {pages.length}</span>
    <div className="page-thumbs">
      {pages.map((page, i) => <button key={i} ref={i === index ? active : null} aria-current={i === index ? 'page' : undefined}
        onClick={() => onChange(i)} aria-label={t.page + ' ' + (i + 1)}>
        <CardPreview doc={page} /><span>{i + 1}</span>
      </button>)}
    </div>
    {!simple && <>
    <button aria-label={t.add} title={t.add} onClick={() => onChange('blank')} className="page-add"><Plus /></button>
    {pages.length === 1 && <button className="message-add" title={t.inside} onClick={() => onChange(messagePage(lang, doc.background.scene))}>
      <MailPlus />{t.inside}</button>}
    {pages.length > 1 && <>
      <button aria-label={t.left} title={t.left} disabled={index === 0} onClick={() => onChange('previous')}><ArrowLeft /></button>
      <button aria-label={t.right} title={t.right} disabled={index === pages.length - 1} onClick={() => onChange('next')}><ArrowRight /></button>
    </>}
    <button aria-label={t.copy} title={t.copy} onClick={() => onChange('duplicate')}><CopyPlus /></button>
    {pages.length > 1 && <button aria-label={t.remove} title={t.remove} onClick={() => onChange('remove')}><Trash2 /></button>}
    </>}
  </section>;
}
