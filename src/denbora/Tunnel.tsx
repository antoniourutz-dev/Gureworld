import { useEffect, useRef } from 'react';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { past } from './store';
import './denbora.css';

const marks: [number, string][] = [[2007, '📱'], [1969, '🚀'], [1928, '💊'], [1903, '✈️'], [1879, '💡'], [1825, '🚂'], [1796, '💉'], [1687, '🍎'], [1605, '📖'], [1492, '⛵'], [1440, '🖨️'], [1100, '🏰'], [476, '🏛️'], [-500, '🎭'], [-2500, '🔺'], [-3300, '✍️'], [-8000, '🌾'], [-12000, '❄️']];
const seconds = 3.6;
/** Going through time: hours fly past and the years count down, or up on the way back. */
export function Tunnel({ from, to, lang, middle, end }: { from: number; to: number; lang: AppLanguage; middle: () => void; end: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null),
    year = useRef<HTMLOutputElement>(null),
    t = translator(lang);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext('2d')!,
      calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      start = performance.now();
    let f = 0,
      half = false,
      calmly = 0;
    const home = to > from;
    const seen = marks.filter(([y]) => y > Math.min(from, to) && y < Math.max(from, to)).sort((a, b) => (b[0] - a[0]) * Math.sign(from - to));
    [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => AudioManager.playPianoNote(196 * 2 ** ((to < from ? 24 - n : n) / 12), 0.9, 0.2, 'crystal', i * 0.38));
    const size = () => ((c.width = innerWidth * Math.min(2, devicePixelRatio)), (c.height = innerHeight * Math.min(2, devicePixelRatio)));
    size();
    addEventListener('resize', size);
    const run = () => {
      const s = (performance.now() - start) / 1000,
        k = Math.min(1, s / seconds),
        e = k * k * (3 - 2 * k),
        w = c.width,
        h = c.height,
        R = Math.hypot(w, h) / 2,
        go = calm ? 0 : s * (to < from ? 1 : -1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      const back = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R);
      back.addColorStop(0, '#fff3cf');
      back.addColorStop(0.12, '#f0b04a');
      back.addColorStop(0.42, '#2b6a8c');
      back.addColorStop(1, '#0b1c33');
      g.fillStyle = back;
      g.fillRect(0, 0, w, h);
      g.translate(w / 2, h / 2);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const hours = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      for (let i = 0; i < 9; i++) {
        const z = (((i / 9 - go * 0.42) % 1) + 1) % 1,
          r = R * 0.05 * 24 ** z;
        g.globalAlpha = Math.min(1, z * 3) * (1 - z * 0.35) * 0.85;
        g.save();
        g.rotate(go * 0.5 + i * 0.7);
        g.strokeStyle = i % 2 ? '#ffe2a0' : '#8fd3ea';
        g.lineWidth = r * 0.02;
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = '#fff6df';
        g.font = `700 ${r * 0.16}px Georgia, serif`;
        for (let q = 0; q < 12; q++) {
          g.save();
          g.rotate((q / 12) * Math.PI * 2);
          g.fillText(hours[q], 0, -r * 0.87);
          g.restore();
        }
        g.restore();
      }
      // What was happening at each time goes by
      seen.forEach(([y, icon], i) => {
        const at = (i + 0.6) / (seen.length + 0.6),
          z = (k - at) * 3.2 + 0.5;
        if (z < 0.02 || z > 1) return;
        const a = i * 2.4 + 0.5,
          r = R * 0.06 * 15 ** z;
        g.globalAlpha = Math.sin(z * Math.PI);
        g.font = `${R * (0.04 + z * 0.1)}px system-ui, sans-serif`;
        g.fillText(icon, Math.cos(a) * r, Math.sin(a) * r * 0.8);
        g.font = `700 ${R * (0.018 + z * 0.026)}px Fredoka, sans-serif`;
        g.fillStyle = '#ffffff';
        g.fillText(y < 0 ? `${-y} ${t('a. C.', 'K.a.', 'BC')}` : String(y), Math.cos(a) * r, Math.sin(a) * r * 0.8 + R * (0.04 + z * 0.075));
      });
      g.globalAlpha = 1;
      const y = Math.round(from + (to - from) * e);
      if (year.current) year.current.textContent = y < 0 ? `${(-y).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES')} ${t('a. C.', 'K.a.', 'BC')}` : String(y);
      if (!half && k > 0.5) ((half = true), middle());
      // The other side has to be drawn before the tunnel opens.
      if (k >= 1 && ((home ? !past().era : past().seen) || s > 25)) {
        if (++calmly > (home ? 14 : 2)) return end();
      }
      f = requestAnimationFrame(run);
    };
    run();
    return () => {
      cancelAnimationFrame(f);
      removeEventListener('resize', size);
    };
  }, []);
  return (
    <div className="tunnel" data-testid="tunnel" role="status">
      <canvas ref={ref} aria-hidden />
      <output ref={year} />
    </div>
  );
}
