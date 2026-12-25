import React from 'react';
import { Camera, Download, Sparkles, X } from 'lucide-react';
import type { AppLanguage } from '../types/world';

interface PhotoPostcardModalProps {
  dataUrl: string;
  zoneTitle: string;
  level: number;
  levelTitle: string;
  language: AppLanguage;
  onOpenInPostalStudio?: (dataUrl: string, zoneTitle: string) => void;
  onClose: () => void;
}

/**
 * Composes a warm Basque Storybook souvenir postcard PNG from the active WebGL canvas.
 */
export function captureStorybookPostcard(
  zoneTitle: string,
  level: number,
  levelTitle: string
): string | null {
  if (typeof document === 'undefined') return null;
  const webglCanvas = document.querySelector('canvas');
  if (!webglCanvas || webglCanvas.width === 0 || webglCanvas.height === 0) return null;

  const outW = 1280;
  const outH = 820;
  const pad = 34;
  const footerH = 104;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm parchment postcard frame
  ctx.fillStyle = '#fff8df';
  ctx.fillRect(0, 0, outW, outH);

  // Subtle brass inner border
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, outW - 28, outH - 28);

  // Cover-fit WebGL capture inside framed photo window
  const imgX = pad;
  const imgY = pad;
  const imgW = outW - pad * 2;
  const imgH = outH - pad - footerH;

  const srcRatio = webglCanvas.width / webglCanvas.height;
  const dstRatio = imgW / imgH;
  let sx = 0;
  let sy = 0;
  let sw = webglCanvas.width;
  let sh = webglCanvas.height;
  if (srcRatio > dstRatio) {
    sw = webglCanvas.height * dstRatio;
    sx = (webglCanvas.width - sw) / 2;
  } else {
    sh = webglCanvas.width / dstRatio;
    sy = (webglCanvas.height - sh) / 2;
  }

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgW, imgH, 16);
  ctx.clip();
  ctx.drawImage(webglCanvas, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
  ctx.restore();

  ctx.strokeStyle = '#183244';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgW, imgH, 16);
  ctx.stroke();

  // Caption & stamp bar
  const textY = imgY + imgH + 42;
  ctx.fillStyle = '#142b3c';
  ctx.font = '700 28px Fredoka, Nunito, system-ui, sans-serif';
  ctx.fillText(`Gureworld · ${zoneTitle}`, pad + 8, textY);

  ctx.fillStyle = '#476273';
  ctx.font = '600 18px Nunito, system-ui, sans-serif';
  ctx.fillText(`Nv. ${level} · ${levelTitle}`, pad + 8, textY + 30);

  // Right postal stamp badge
  const dateStr = new Date().toLocaleDateString();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0d7a5b';
  ctx.font = '700 18px Nunito, system-ui, sans-serif';
  ctx.fillText('POSTAL DEL VALLE', outW - pad - 8, textY - 2);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px Nunito, system-ui, sans-serif';
  ctx.fillText(dateStr, outW - pad - 8, textY + 26);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export const PhotoPostcardModal: React.FC<PhotoPostcardModalProps> = ({
  dataUrl,
  zoneTitle,
  level,
  levelTitle,
  language,
  onOpenInPostalStudio,
  onClose,
}) => {
  const title =
    language === 'eu'
      ? 'Haraneko Postal 3D'
      : language === 'en'
        ? '3D Valley Postcard'
        : 'Postal 3D del Valle';
  const downloadLabel =
    language === 'eu'
      ? 'Deskargatu PNG'
      : language === 'en'
        ? 'Download PNG'
        : 'Descargar postal PNG';
  const decorateLabel =
    language === 'eu'
      ? 'Apaindu eta animatu Postal Tailerrean'
      : language === 'en'
        ? 'Decorate & animate in Postcard Studio'
        : 'Decorar y animar en Taller de Postales';
  const closeLabel = language === 'eu' ? 'Itxi' : language === 'en' ? 'Close' : 'Cerrar';

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = dataUrl;
    const slug = zoneTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'gureworld';
    link.download = `gureworld-${slug}.png`;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#041936]/70 backdrop-blur-sm p-4 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl rounded-[28px] border-4 border-[#10283d] bg-[#fffaf0] game-sheet text-[#10283d] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#10283d]/15">
          <div className="flex items-center gap-2 font-display font-bold text-[17px] text-[#10283d]">
            <Camera className="w-4 h-4 text-amber-800" />
            <span>{title}</span>
            <span className="text-[14px] font-normal text-[#35495c]">
              · {zoneTitle} (Nv.{level} {levelTitle})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-8 h-8 rounded-full bg-[#10283d]/10 hover:bg-[#10283d]/10 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 bg-[#fbf1da]">
          <img
            src={dataUrl}
            alt={`${title} - ${zoneTitle}`}
            className="w-full h-auto rounded-2xl shadow-lg border border-amber-600/60"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#10283d]/15">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#35495c] transition-colors"
          >
            {closeLabel}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[14px] font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {downloadLabel}
          </button>
          {onOpenInPostalStudio && (
            <button
              type="button"
              data-testid="photo-open-postal-studio"
              onClick={() => onOpenInPostalStudio(dataUrl, zoneTitle)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-400 hover:from-rose-400 hover:to-amber-300 text-slate-950 text-[14px] font-extrabold shadow-lg transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {decorateLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
