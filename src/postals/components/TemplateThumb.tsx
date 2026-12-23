import { useEffect, useRef } from 'react';
import type { TemplateDefinition } from '../templates/templatesCatalog';
import type { Language } from '../types/document';
import { renderDocumentToCanvas, sharedImageCache } from '../engine/renderer';

interface TemplateThumbProps {
  template: TemplateDefinition;
  width?: number;
  height?: number;
  className?: string;
  lang?: Language;
}

export function TemplateThumb({ template, width = 320, height = 240, className = '', lang }: TemplateThumbProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let active = true;
    const draw = async () => {
      const doc = template.build(lang);
      await sharedImageCache.preloadDocument(doc);
      const ctx = canvas.getContext('2d');
      if (!ctx || !active) return;
      ctx.save();
      ctx.setTransform(width / doc.width, 0, 0, height / doc.height, 0, 0);
      renderDocumentToCanvas(ctx, doc, 0, { isPlaying: false });
      ctx.restore();
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void draw();
    }, { rootMargin: '220px' });
    observer.observe(canvas);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [template, width, height, lang]);

  return <canvas ref={ref} width={width} height={height} aria-hidden="true"
    className={`block w-full h-full object-cover ${className}`} />;
}
