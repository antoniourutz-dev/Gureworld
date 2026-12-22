import { Eraser, Undo2 } from 'lucide-react';
import { useState } from 'react';
import type { AppLanguage } from '../types/world';
import { translator } from './puzzles';
import { palette, size } from './mosaic';
import type { Path } from './stories';

export function Mosaic({
  lang,
  cells,
  change,
  axis,
  study = false,
  disabled = false,
}: {
  lang: AppLanguage;
  cells: number[];
  change: (b: number[]) => void;
  axis: Path;
  study?: boolean;
  disabled?: boolean;
}) {
  const t = translator(lang);
  const [ink, setInk] = useState(1);
  const [history, setHistory] = useState<number[][]>([]);
  const colors = [
    t('Borrar', 'Ezabatu', 'Erase'),
    t('Azul', 'Urdina', 'Blue'),
    t('Rojo', 'Gorria', 'Red'),
    t('Ámbar', 'Anbarra', 'Amber'),
    t('Verde', 'Berdea', 'Green'),
    t('Violeta', 'Morea', 'Violet'),
  ];
  const symbols = ['', '●', '▲', '◆', '■', '✦'];
  const painted = cells.filter(Boolean);
  return (
    <div className="mosaic">
      <div className="paints">
        {palette.map((color, i) => (
          <button
            key={i}
            style={{ background: color }}
            aria-pressed={ink === i}
            disabled={disabled}
            title={colors[i]}
            aria-label={colors[i]}
            onClick={() => setInk(i)}
          >
            {i ? symbols[i] : <Eraser size={18} />}
          </button>
        ))}
      </div>
      <div className={'glass axis-' + axis}>
        {cells.map((color, i) => {
          const x = i % size,
            y = Math.floor(i / size);
          return (
            <button
              key={i}
              disabled={disabled || (study && x < size / 2)}
              aria-label={
                t('Fila', 'Errenkada', 'Row') +
                ' ' +
                (y + 1) +
                ', ' +
                t('columna', 'zutabea', 'column') +
                ' ' +
                (x + 1) +
                ' · ' +
                colors[color]
              }
              style={{ backgroundColor: palette[color] }}
              onClick={() => {
                const next = cells.slice();
                next[i] = color === ink ? 0 : ink;
                setHistory([...history.slice(-59), cells]);
                change(next);
              }}
            >
              {symbols[color]}
            </button>
          );
        })}
      </div>
      <div className="glass-info">
        <button
          disabled={disabled || !history.length}
          onClick={() => {
            change(history.at(-1)!);
            setHistory(history.slice(0, -1));
          }}
        >
          <Undo2 size={16} />
          {t('Deshacer', 'Desegin', 'Undo')}
        </button>
        {!study && (
          <span>
            {painted.length} {t('piezas', 'pieza', 'tiles')} · {new Set(painted).size}{' '}
            {t('colores', 'kolore', 'colours')}
          </span>
        )}
      </div>
    </div>
  );
}

// A self-contained, printable copy. Only numeric cell indices from the saved gallery are used.
export function Prints({ gallery, lang }: { gallery: import('./mosaic').Gallery; lang: AppLanguage }) {
  const t = translator(lang);
  return (
    <div className="prints">
      {([0, 1] as const).map((path) => {
        const cells = gallery[path];
        if (!cells) return null;
        const frames = cells
          .map(
            (v, i) =>
              '<rect x="' +
              ((i % size) * 100 + 2) +
              '" y="' +
              (Math.floor(i / size) * 100 + 2) +
              '" width="96" height="96" rx="4" fill="' +
              palette[v] +
              '"/>',
          )
          .join('');
        const svg =
          '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#192e44"/>' +
          frames +
          '</svg>';
        const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        return (
          <a key={path} download={'ikasi-' + (path ? 'rio' : 'alas') + '.svg'} href={src}>
            <img
              alt={path ? t('Reflejo', 'Isla', 'Reflection') : t('Alas', 'Hegoak', 'Wings')}
              src={src}
              width="94"
              height="94"
            />
            {t('Guardar', 'Gorde', 'Save')} SVG ↓
          </a>
        );
      })}
    </div>
  );
}
