import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import type { Language, ProjectDocument } from '../types/document';
import type { TemplateDefinition } from '../templates/templatesCatalog';
import { editPages, resizeProject } from '../engine/pages';
import { studioCopy } from '../i18n/studio';
import { StudioDialog } from './StudioDialog';
import { CardPreview } from './PageStrip';
import { Personalize } from './Personalize';
import { FormatOptions } from './DesignTools';

export function QuickLook({ template, lang, onClose, onEdit }: {
  template: TemplateDefinition; lang: Language; onClose: () => void; onEdit: (doc: ProjectDocument) => void;
}) {
  const [design, setDesign] = useState(() => template.build(lang));
  const [size, setSize] = useState([design.width, design.height]);
  const l = studioCopy[lang];
  const index = design.pageIndex ?? 0;
  const count = 1 + (design.otherPages?.length ?? 0);
  const resized = resizeProject(design, size[0], size[1]);
  return <StudioDialog title={l.quick} onClose={onClose} className="quick-look">
    <article>
      <div className="quick-proof">
        <CardPreview doc={resized} animate size={1152} />
        {count > 1 && <div>
          <button aria-label={l.previous} disabled={!index} onClick={() => setDesign(editPages(design, index - 1))}><ChevronLeft /></button>
          {l.page} {index + 1} / {count}
          <button aria-label={l.next} disabled={index === count - 1} onClick={() => setDesign(editPages(design, index + 1))}><ChevronRight /></button>
        </div>}
      </div>
      <div className="quick-settings">
        <header><h2>{design.name}</h2><button aria-label={l.close} onClick={onClose}><X size={20} /></button></header>
        <Personalize lang={lang} doc={design} onUpdateDocument={setDesign} />
        <h3>{l.format}</h3>
        <FormatOptions lang={lang} width={size[0]} height={size[1]} onPick={(w,h) => setSize([w,h])} />
        <button className="design-cta" onClick={() => onEdit(resized)}>{l.edit}<ArrowRight size={18}/></button>
        <button className="quick-reset" onClick={() => {
          const doc = template.build(lang);
          setDesign(doc);
          setSize([doc.width, doc.height]);
        }}><RotateCcw size={14} />{l.original}</button>
      </div>
    </article>
  </StudioDialog>;
}
