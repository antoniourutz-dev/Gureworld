import { useState } from 'react';
import { ArrowRight, Check, ChevronDown, Keyboard, Maximize, MousePointer2, Hand, X, Bold, Italic, AlignLeft, AlignCenter, AlignRight, Snowflake } from 'lucide-react';
import type { ActiveCanvasMode, Language, ProjectDocument, TextItem } from '../types/document';
import { formats } from '../engine/layout';
import { resizeProject } from '../engine/pages';
import { studioCopy } from '../i18n/studio';
import { CARD_FONTS, FONT_PAIRINGS, TRANSLATIONS } from '../i18n/translations';
import { StudioDialog } from './StudioDialog';

type ToolProps = {
  lang: Language;
  doc: ProjectDocument;
  update: (fn: (previous: ProjectDocument) => ProjectDocument) => void;
};

export function FormatOptions({ lang, width, height, onPick }: {
  lang: Language; width: number; height: number; onPick: (width: number, height: number) => void;
}) {
  const l = studioCopy[lang];
  return <div className="formats">
    {formats.map(({ w, h }, i) => <button key={i} aria-pressed={width === w && height === h} onClick={() => onPick(w, h)}>
      <i><span style={{ width: 24 * w / Math.max(w, h), height: 24 * h / Math.max(w, h) }} /></i>
      <span>{l.sizes[i]}<small>{w} × {h}</small></span>{width === w && height === h && <Check size={16} />}
    </button>)}
  </div>;
}

export function SizeDialog({ lang, doc, onClose, onApply }: {
  lang: Language; doc?: ProjectDocument; onClose: () => void; onApply: (w: number, h: number, color: string) => void;
}) {
  const l = studioCopy[lang];
  const title = doc ? l.resize : l.create;
  const [size, setSize] = useState([doc?.width ?? 1200, doc?.height ?? 900]);
  const [color, setColor] = useState('#fffaf0');
  return <StudioDialog title={title} onClose={onClose} className="size-dialog">
    <article>
      <header><h2>{title}</h2><button aria-label={l.close} onClick={onClose}><X size={20} /></button></header>
      <FormatOptions lang={lang} width={size[0]} height={size[1]} onPick={(w,h) => setSize([w,h])} />
      {doc ? <p>{l.shared}</p> : <>
        <h3>{TRANSLATIONS[lang].tabBackgrounds}</h3>
        <div className="paper-colors">
          {['#fffaf0', '#ffffff', '#0d4739', '#a42036', '#152b49', '#d2e8e4', '#fac7bc', '#f9d783'].map(c =>
            <button key={c} aria-pressed={c === color} aria-label={c} style={{ background: c }} onClick={() => setColor(c)} />)}
          <input type="color" aria-label={TRANSLATIONS[lang].changeColors} value={color} onChange={e => setColor(e.target.value)} />
        </div>
      </>}
      <button className="design-cta" onClick={() => onApply(size[0], size[1], color)}>
        {doc ? l.apply : l.create}<ArrowRight size={18} />
      </button>
    </article>
  </StudioDialog>;
}

export function DesignBar({ doc, lang, update, mode, onMode, selectedIds, onText, onInspect }: ToolProps & {
  mode: ActiveCanvasMode; onMode: (mode: ActiveCanvasMode) => void; selectedIds: string[]; onText: () => void; onInspect: () => void;
}) {
  const [dialog, setDialog] = useState<'size' | 'keys'>();
  const t = TRANSLATIONS[lang];
  const l = studioCopy[lang];
  const text = doc.items.find((i): i is TextItem => i.type === 'text' && !i.locked && selectedIds.includes(i.id));
  const patch = (style: Partial<TextItem>) => update(prev => ({ ...prev, items: prev.items.map(item =>
    item.type === 'text' && selectedIds.includes(item.id) && !item.locked ? { ...item, ...style } : item) }));
  return <>
    <div className="design-bar">
      <button title={l.tools[0]} aria-label={l.tools[0]} aria-pressed={mode === 'select'} onClick={() => onMode('select')}><MousePointer2 /></button>
      <button title={l.tools[1]} aria-label={l.tools[1]} aria-pressed={mode === 'pan'} onClick={() => onMode('pan')}><Hand /></button>
      <i />
      {text ? <>
        <select value={text.fontFamily} style={{ fontFamily: text.fontFamily }} aria-label={l.styles} onChange={e => patch({ fontFamily: e.target.value })}>
          {CARD_FONTS.map(f => <option key={f.id} value={f.id} style={{ fontFamily: f.id }}>{f.label}</option>)}
        </select>
        <input aria-label="px" type="number" min={6} max={500} key={text.id + ':' + text.fontSize}
          defaultValue={Math.round(text.fontSize)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          onBlur={e => {
            const value = e.currentTarget.valueAsNumber;
            if (e.target.validity.valid && value && value !== Math.round(text.fontSize)) patch({ fontSize: value });
            else e.currentTarget.value = String(Math.round(text.fontSize));
          }} />
        <input type="color" value={text.fill} aria-label={t.changeColors} onChange={e => patch({ fill: e.target.value, textEffect: 'none' })} />
        <button aria-pressed={text.fontWeight === '700'} aria-label={l.tools[2]} onClick={() => patch({ fontWeight: text.fontWeight === '700' ? '400' : '700' })}><Bold /></button>
        <button aria-pressed={text.fontStyle === 'italic'} aria-label={l.tools[3]} onClick={() => patch({ fontStyle: text.fontStyle === 'italic' ? 'normal' : 'italic' })}><Italic /></button>
        {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([align, Icon], i) =>
          <button key={align} aria-pressed={text.align === align} aria-label={l.tools[i+4]} onClick={() => patch({ align })}><Icon /></button>)}
      </> : <>
        <button onClick={() => setDialog('size')} aria-label={l.resize}><Maximize />{doc.width} × {doc.height}<ChevronDown /></button>
        <i />
        <button aria-pressed={!!doc.effects.snow} onClick={() => update(prev => ({
          ...prev, effects: { ...prev.effects, snow: prev.effects.snow ? 0 : 0.5 },
        }))}><Snowflake />{{ es: 'Nieve', eu: 'Elurra', en: 'Snow' }[lang]}</button>
        <button className="bar-personalize" onClick={selectedIds.length ? onInspect : onText}>{selectedIds.length ? t.inspectorTitle : t.tabText}</button>
      </>}
      <button className="bar-keys" onClick={() => setDialog('keys')} title={l.shortcuts} aria-label={l.shortcuts}><Keyboard /></button>
    </div>
    {dialog === 'size' && <SizeDialog doc={doc} lang={lang} onClose={() => setDialog(undefined)} onApply={(w,h) => {
      if (doc.width !== w || doc.height !== h) update(prev => resizeProject(prev,w,h));
      setDialog(undefined);
    }} />}
    {dialog === 'keys' && <StudioDialog title={l.shortcuts} onClose={() => setDialog(undefined)} className="size-dialog">
      <article>
        <header><h2>{l.shortcuts}</h2><button onClick={() => setDialog(undefined)} aria-label={l.close}><X /></button></header>
        {[...l.commands, t.duplicate, t.undo, t.redo, t.save, t.play].map((name, i) => {
          const key = ['C', 'V', 'X', 'A', 'G', 'Shift + G', '↑ ↓ ← →', '0', 'D', 'Z', 'Shift + Z', 'S', 'P'][i];
          return <div className="hotkey" key={name}>{name}<kbd>{[6,7,12].includes(i) ? key : 'Ctrl / ⌘ + ' + key}</kbd></div>;
        })}
      </article>
    </StudioDialog>}
  </>;
}

const palettes = [
  ['#fff8df', '#ffcf80', '#164539', '#aa2437'],
  ['#fffaf1', '#bfe3fa', '#142c50', '#0c5471'],
  ['#fff0f2', '#ffd6aa', '#7b1735', '#582347'],
  ['#ffffff', '#f4dfb6', '#1d2434', '#75532d'],
];

export function isLight(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  return [1,3,5].reduce((sum, i, j) => sum + parseInt(hex.slice(i,i+2),16) * [0.299,0.587,0.114][j], 0) > 153;
}

export function TextStyles({ lang, doc, update }: ToolProps) {
  const l = studioCopy[lang];
  const fields = doc.items.filter((item): item is TextItem => item.type === 'text' && item.visible && !item.locked);
  if (!fields.length) return null;
  const largest = Math.max(...fields.map(i => i.fontSize));
  const style = (fn: (item: TextItem, title: boolean) => Partial<TextItem>) => update(prev => ({ ...prev,
    items: prev.items.map(i => i.type === 'text' && !i.locked && i.visible ? { ...i, ...fn(i, i.fontSize >= largest * .65) } : i) }));
  return <section className="text-styles">
    <h3>{l.styles}</h3>
    <div>{FONT_PAIRINGS.slice(0, 6).map(pair => (
      <button key={pair.name} type="button" title={pair.title + ' / ' + pair.subtitle} onClick={() => style((_, title) => ({
        fontFamily: title ? pair.title : pair.subtitle,
        fontWeight: title && (pair.title === 'Fraunces' || pair.title === 'Fredoka' || pair.title === 'Baloo 2') ? '700' : '400',
        fontStyle: 'normal', letterSpacing: 0,
      }))}>
        <strong style={{ fontFamily: pair.title }}>{{ es: 'Valle', eu: 'Harana', en: 'Valley' }[lang]}</strong>
        <span style={{ fontFamily: pair.subtitle }}>{pair.subtitle}</span>
      </button>
    ))}</div>
    <h3>{l.colors}</h3>
    <div>{palettes.map(colors => <button key={colors[0]} type="button" aria-label={colors.join(', ')} onClick={() => style((item, title) => ({
      fill: colors[(isLight(item.fill) ? 0 : 2) + (title ? 0 : 1)], textEffect: 'none',
    }))}>{colors.map(c => <i key={c} style={{background: c}} />)}</button>)}</div>
  </section>;
}
