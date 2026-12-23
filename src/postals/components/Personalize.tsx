import { useEffect, useRef, useState } from 'react';
import { Brush, Hand, Snowflake, Sparkles, Sticker, Type, WandSparkles } from 'lucide-react';
import type { ActiveCanvasMode, Language, ProjectDocument, TextItem } from '../types/document';
import { getAssetById, type SvgAssetManifestEntry } from '../assets/svgLibrary';
import { TRANSLATIONS } from '../i18n/translations';
import type { BrushSettings } from './CanvasStage';
import { AssetPreviewImg } from './AssetPreviewImg';

type DocActions = {
  doc: ProjectDocument;
  lang: Language;
  onUpdateDocument: (update: (prev: ProjectDocument) => ProjectDocument) => void;
};

export function Personalize({ doc, lang, onUpdateDocument }: DocActions) {
  const fields = doc.items.filter((item): item is TextItem => item.type === 'text' && !item.locked && item.visible);
  if (!fields.length) return null;
  const label = { es: 'Personaliza tu mensaje', eu: 'Pertsonalizatu mezua', en: 'Make it yours' }[lang];
  return <section className="personalize">
    <h3>{label}</h3>
    {fields.map((item, index) => <textarea key={item.id} data-item={item.id} rows={Math.min(4, item.text.split('\n').length)}
      value={item.text} aria-label={`${TRANSLATIONS[lang].tabText} ${index + 1}`}
      onChange={event => {
        const text = event.currentTarget.value;
        onUpdateDocument(prev => ({ ...prev, items: prev.items.map(it => it.id === item.id && it.type === 'text'
          ? { ...it, text, name: text.slice(0, 24) || TRANSLATIONS[lang].tabText } : it) }));
      }} />)}
  </section>;
}

type KidsProps = DocActions & {
  brush: BrushSettings;
  selectedId?: string;
  onMode: (mode: ActiveCanvasMode) => void;
  onBrush: (patch: Partial<BrushSettings>) => void;
  onSticker: (sticker: SvgAssetManifestEntry) => void;
  onText: (settings: Partial<TextItem>) => void;
};

const colors = ['#d93444', '#fc8627', '#ffcf32', '#198357', '#3084d5', '#993fbe', '#ffffff', '#182f40'];
const stickers = ['char_penguin_kawaii', 'char_reindeer', 'char_santa', 'char_gingerbread_kawaii', 'char_snowman',
  'char_olentzero', 'char_mari_domingi', 'char_fox_nordic', 'gift_red_gold', 'tree_classic_fir', 'star_bethlehem',
  'sweet_candy_cane', 'snowflake_crystal', 'craft_felt_heart', 'bauble_red_gold', 'bells_gold'];
const copy = {
  es: ['Mover', 'Pegatinas', 'Luces', 'Nieve', 'Añadir texto', '¡Feliz Navidad!', 'Grosor'],
  eu: ['Mugitu', 'Eranskailuak', 'Argiak', 'Elurra', 'Gehitu testua', 'Gabon zoriontsuak!', 'Lodiera'],
  en: ['Move', 'Stickers', 'Lights', 'Snow', 'Add text', 'Merry Christmas!', 'Size'],
};

export function KidsTools({ lang, doc, selectedId, onMode, brush, onBrush, onSticker, onText, onUpdateDocument }: KidsProps) {
  const [tab, setTab] = useState<'stickers' | 'draw' | 'magic' | 'text'>('stickers');
  const tray = useRef<HTMLDivElement>(null);
  const selectedText = doc.items.find(item => item.id === selectedId && item.type === 'text')?.id;
  useEffect(() => {
    if (selectedText) setTab('text');
  }, [selectedText]);
  useEffect(() => {
    const area = tray.current;
    if (!area) return;
    const field = Array.from(area.querySelectorAll('textarea')).find(input => input.dataset.item === selectedText);
    if (field) {
      field.scrollIntoView({ block: 'nearest', inline: 'center' });
      field.focus({ preventScroll: true });
      field.select();
    } else {
      area.scrollLeft = 0;
    }
  }, [tab, selectedText]);
  const [move, sticker, lights, snow, add, greeting, size] = copy[lang];
  const t = TRANSLATIONS[lang];
  const tools = [
    { id: 'stickers', name: sticker, Icon: Sticker },
    { id: 'draw', name: t.tabDraw, Icon: Brush },
    { id: 'magic', name: lights, Icon: WandSparkles },
    { id: 'text', name: t.tabText, Icon: Type },
  ] as const;
  return <section className="kids-tools">
    <div ref={tray} className="kids-tray">
      {tab === 'stickers' && stickers.map(id => {
        const asset = getAssetById(id)!;
        const name = lang === 'eu' ? asset.nameEu : lang === 'en' ? asset.nameEn : asset.name;
        return <button key={id} title={name} onClick={() => onSticker(asset)}>
          <AssetPreviewImg asset={asset} alt={name} />
        </button>;
      })}
      {(tab === 'draw' || tab === 'magic') && <>
        {colors.map(color => <button key={color} aria-pressed={brush.color === color}
          aria-label={color} className="kids-color" style={{ backgroundColor: color }}
          onClick={() => { onBrush({ color }); onMode(tab); }} />)}
        <input type="range" min="4" max="60" aria-label={size} value={brush.size}
          onChange={e => { onBrush({ size: e.currentTarget.valueAsNumber }); onMode(tab); }} />
      </>}
      {tab === 'text' && <>
        <button className="kids-add" onClick={() => onText({ text: greeting, fill: '#fff8e4', fontFamily: 'Fredoka',
          strokeColor: '#0e4639', strokeWidth: 7, width: doc.width * 0.8 })}><Sparkles size={18}/>{add}</button>
        <Personalize lang={lang} doc={doc} onUpdateDocument={onUpdateDocument} />
      </>}
    </div>
    <div className="kids-buttons">
      <button onClick={() => { setTab('stickers'); onMode('select'); }}><Hand />{move}</button>
      {tools.map(({ id, name, Icon }) =>
        <button key={id} aria-pressed={tab === id} onClick={() => {
          setTab(id);
          onMode(id === 'draw' || id === 'magic' ? id : 'select');
          if (id === 'draw') onBrush({ drawTool: 'crayon', opacity: 1, symmetric: false });
          if (id === 'magic') onBrush({ magicBrush: 'garland', lightsOn: true });
        }}><Icon />{name}</button>)}
      <button aria-pressed={doc.effects.snow > 0} onClick={() => onUpdateDocument(prev => ({
        ...prev, effects: { ...prev.effects, snow: prev.effects.snow ? 0 : 0.8 },
      }))}><Snowflake />{snow}</button>
    </div>
  </section>;
}
