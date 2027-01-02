import { useRef, useState, type PointerEvent } from 'react';
import { Download, Undo2, Trash2 } from 'lucide-react';
import type { GameProps } from './Studio';
import { symmetry } from './model';
import './art.css';

export interface Stroke {
  color: string;
  size: number;
  d: string;
  copies: string[];
}
// Only count marks that remain visible. Stamp an offscreen ID mask in paint order,
 // including non-qualifying strokes so that painting over a mark hides its credit.
function visibleInk(strokes: Stroke[], level: number) {
  const valid = strokes.map(p =>
    p.copies.length === [2,4,12][level] && p.copies.some(s => s.includes('scale')) === (level !== 1)
  );
  const tag = (p: Stroke) => level === 1 ? String(p.size) : p.color;
  const keys = [...new Set(strokes.filter((_,i)=>valid[i]).map(tag))];
  if (!keys.length) return 0;
  const mask = document.createElement('canvas');
  mask.width = mask.height = 220;
  const ctx = mask.getContext('2d',{willReadFrequently:true});
  if (!ctx || typeof Path2D === 'undefined') return keys.length;
  ctx.lineCap = ctx.lineJoin = 'round';
  strokes.forEach((s,i) => {
    const code = valid[i] ? keys.indexOf(tag(s)) + 1 : 0;
    ctx.strokeStyle = 'rgb(' + code * 26 + ',0,' + (code % 2 ? 255 : 0) + ')';
    ctx.lineWidth=s.size;
    const path = new Path2D(s.d);
    for(const copy of s.copies) {
      ctx.setTransform(.5,0,0,.5,110,110);
      ctx.rotate(parseFloat(copy.slice(7)) * Math.PI / 180);
      if (copy.includes('scale')) ctx.scale(-1,1);
      ctx.stroke(path);
    }
  });
  const data = ctx.getImageData(0,0,220,220).data;
  const counts = keys.map(()=>0);
  for(let i=0;i<data.length;i+=4) {
    const code = data[i]/26;
    if(data[i+3] >= 175 && Number.isInteger(code) && code > 0 && code <= keys.length && data[i+2]===(code%2?255:0)) counts[code-1]++;
  }
  return counts.filter(n=>n>=2).length;
}
const palette = ['#ffbb36', '#ff6248', '#fb75bf', '#ab99ff', '#56b7fe', '#35edd8', '#d7fa6a', '#ffffff'];
export function Art({ level, finish, t, won }: GameProps) {
  const [ink, setInk] = useState(0);
  const [size, setSize] = useState(8);
  const [mirror, setMirror] = useState(level !== 1);
  const [turns, setTurns] = useState([1, 4, 6][level]);
  const [paths, setPaths] = useState<Stroke[]>([]);
  const [draft, setDraft] = useState<Stroke>();
  const [pen, setPen] = useState([60, 60]);
  const pointer = useRef<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const start = useRef<[number, number]>([0, 0]);
  const transforms = symmetry(turns, mirror);
  const colors = t(
    'Oro,Rojo,Rosa,Violeta,Azul,Turquesa,Lima,Blanco',
    'Urrea,Gorria,Arrosa,Morea,Urdina,Turkesa,Lima,Zuria',
    'Gold,Red,Pink,Violet,Blue,Turquoise,Lime,White',
  ).split(',');
  const task = [
    t(
      'Dibuja con dos colores y un espejo. Observa los dos lados.',
      'Marraztu bi kolorerekin eta ispilu batekin. Begiratu bi aldeak.',
      'Draw in two colours with one mirror. Compare the two sides.',
    ),
    t(
      'Crea una figura de cuatro brazos sin espejo. Usa dos grosores.',
      'Sortu lau besoko irudia ispilurik gabe. Erabili bi lodiera.',
      'Make four arms without a mirror. Use two brush sizes.',
    ),
    t(
      'Usa seis giros con espejo y tres colores para crear un rosetón.',
      'Erabili sei biraketa, ispilua eta hiru kolore arrosa leihoa sortzeko.',
      'Use six rotations, a mirror and three colours for a rose window.',
    ),
  ][level];
  function point(e: PointerEvent<SVGSVGElement>): [number, number] {
    const box = e.currentTarget.getBoundingClientRect();
    return [
      Math.round((440 * (e.clientX - box.left)) / box.width - 220),
      Math.round((440 * (e.clientY - box.top)) / box.height - 220),
    ];
  }
  function stroke(d: string) {
    return { d, size, color: palette[ink], copies: transforms };
  }
  const [inkCount, setCount] = useState(0);
  function paint(next: Stroke[]) {
    setPaths(next);
    const count = visibleInk(next,level);
    setCount(count);
    return count;
  }
  function add(line: Stroke) {
    const next = [...paths, line].slice(-150);
    const count = paint(next);
    if (count >= (level === 2 ? 3 : 2))
      finish(
        [
          t(
            'El reflejo invierte la orientación y conserva la distancia al eje.',
            'Islak orientazioa aldatzen du eta ardatzerako distantzia mantentzen du.',
            'Reflection reverses orientation and keeps the distance to the axis.',
          ),
          t(
            'Cada brazo gira 90°. Cuatro giros completan 360°.',
            'Beso bakoitza 90° biratzen da. Lau biraketek 360° osatzen dituzte.',
            'Each arm rotates 90°. Four turns make 360°.',
          ),
          t(
            'Seis giros y un espejo crean doce copias por trazo.',
            'Sei biraketak eta ispilu batek hamabi kopia sortzen dituzte.',
            'Six rotations with reflection give twelve copies.',
          ),
        ][level],
      );
  }
  function download() {
    const picture = svg.current!.cloneNode(true) as SVGSVGElement;
    picture.querySelector('.guides')?.remove();
    picture.removeAttribute('tabindex');
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(picture)], { type: 'image/svg+xml' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'IkasiGune-' + (level + 1) + '.svg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <>
      <div className="st-task">{task}</div>
      <div className="art-wrap">
        <svg
          className="art-board"
          width="880"
          height="880"
          viewBox="-220 -220 440 440"
          ref={svg}
          tabIndex={0}
          role="application"
          aria-label={t(
            'Lienzo. Mueve el pincel con las flechas y dibuja con Espacio.',
            'Oihala. Mugitu pintzela geziekin eta marraztu zuriunearekin.',
            'Canvas. Move the brush with arrows and draw with Space.',
          )}
          onKeyDown={(e) => {
            const dir: Record<string, number[]> = {
              ArrowLeft: [-10, 0],
              ArrowRight: [10, 0],
              ArrowDown: [0, 10],
              ArrowUp: [0, -10],
              ' ': [0, 0],
            };
            if (!Object.hasOwn(dir, e.key)) return;
            e.preventDefault();
            e.stopPropagation();
            const next = pen.map((v, i) => Math.max(-210, Math.min(210, v + dir[e.key][i])));
            if (e.key === ' ' || e.shiftKey)
              add(stroke('M' + pen.join(' ') + 'L' + next.join(' ') + 'l.1 0'));
            setPen(next);
          }}
          onPointerDown={(e) => {
            if (pointer.current !== null || e.button !== 0) return;
            pointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = point(e);
            start.current = p;
            setPen(p);
            setDraft(stroke('M' + p.join(' ') + 'l.1 0'));
          }}
          onPointerMove={(e) => {
            if (pointer.current !== e.pointerId) return;
            const p = point(e);
            if (Math.hypot(p[0] - start.current[0], p[1] - start.current[1]) < 2) return;
            start.current = p;
            setPen(p);
            setDraft((line) =>
              line && line.d.length < 12000 ? { ...line, d: line.d + 'L' + p.join(' ') } : line,
            );
          }}
          onLostPointerCapture={(e) => {
            if (pointer.current === e.pointerId) {
              pointer.current = null;
              if (draft) add(draft);
              setDraft(undefined);
            }
          }}
        >
          <defs>
            <radialGradient id="art-bg">
              <stop stopColor="#383863" />
              <stop offset="1" stopColor="#102039" />
            </radialGradient>
          </defs>
          <rect x="-220" y="-220" width="440" height="440" fill="url(#art-bg)" />
          <g className="guides" fill="none" stroke="#fff" strokeWidth="1">
            {[50, 100, 150, 200].map((r) => (
              <circle key={r} r={r} opacity=".18" />
            ))}
            {Array.from({ length: turns }, (_, i) => (
              <path
                key={i}
                d={mirror ? 'M0 -220V220' : 'M0 -220V0'}
                strokeDasharray="4 6"
                opacity=".48"
                transform={'rotate(' + (360 * i) / turns + ')'}
              />
            ))}
            <circle className="art-pen" cx={pen[0]} cy={pen[1]} r={size / 2 + 3} />
          </g>
          {(draft ? [...paths, draft] : paths).map((p, i) => (
            <g
              key={i}
              fill="none"
              stroke={p.color}
              strokeWidth={p.size}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <defs>
                <path id={'paint' + i} d={p.d} />
              </defs>
              {p.copies.map((copy) => (
                <use key={copy} href={'#paint' + i} transform={copy} />
              ))}
            </g>
          ))}
        </svg>
        <div className="art-tools">
          <div className="art-colors">
            {palette.map((c, i) => (
              <button
                key={c}
                aria-label={colors[i]}
                aria-pressed={ink === i}
                style={{ background: c }}
                onClick={() => setInk(i)}
              />
            ))}
          </div>
          <div className="st-controls">
            {[4, 8, 16].map((width) => (
              <button
                key={width}
                aria-label={width + ' px'}
                aria-pressed={size === width}
                onClick={() => setSize(width)}
              >
                <i style={{ width, height: width }} />
              </button>
            ))}
          </div>
          <div className="st-controls">
            {[1, 3, 4, 6].map((n) => (
              <button key={n} aria-pressed={turns === n} onClick={() => setTurns(n)}>
                {n}×
              </button>
            ))}
          </div>
          <button className="st-btn" aria-pressed={mirror} onClick={() => setMirror(!mirror)}>
            {t('Espejo', 'Ispilua', 'Mirror')} · {mirror ? 'ON' : 'OFF'}
          </button>
          <div className="st-controls">
            <button
              aria-label={t('Deshacer', 'Desegin', 'Undo')}
              disabled={!paths.length}
              onClick={() => paint(paths.slice(0, -1))}
            >
              <Undo2 size={18} />
            </button>
            <button
              aria-label={t('Borrar todo', 'Ezabatu dena', 'Clear all')}
              disabled={!paths.length}
              onClick={() => paint([])}
            >
              <Trash2 size={18} />
            </button>
            <button className="st-primary" disabled={!paths.length} onClick={download}>
              <Download size={18} />
              SVG
            </button>
          </div>
        </div>
      </div>
      {!won && (
        <div role="status" className="st-trace">
          <b>
            {level === 1 ? t('Grosores', 'Lodierak', 'Sizes') : t('Colores', 'Koloreak', 'Colours')}{' '}
            {inkCount}/{level === 2 ? 3 : 2}
          </b>
          <span>
            {turns} × {mirror ? 2 : 1} = {transforms.length}
          </span>
          <span>
            {t('Giro', 'Biraketa', 'Rotation')} · 360° ÷ {turns} = {360 / turns}°
          </span>
        </div>
      )}
      {!won && (
        <div className="st-help">
          {t(
            'Deja espacio entre las marcas para que se vean. Copias por trazo ',
            'Utzi tartea marken artean, ikus daitezen. Lerro bakoitzaren kopiak ',
            'Leave space between marks so they stay visible. Copies per stroke ',
          )}
          {transforms.length} · {360 / turns}°
        </div>
      )}
    </>
  );
}
