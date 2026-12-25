import * as THREE from 'three';
import { seeded } from './logic/util';

const W = 720,
  H = 500;
type C = CanvasRenderingContext2D;
type R = () => number;
const hsl = (h: number, s: number, l: number, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`;
const pick = <T,>(r: R, l: T[]) => l[Math.floor(r() * l.length)];
const stroke = (c: C, x: number, y: number, a: number, len: number, w: number, col: string, bend = 0) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  const dx = Math.cos(a) * len * 0.5,
    dy = Math.sin(a) * len * 0.5;
  c.moveTo(x - dx, y - dy);
  c.quadraticCurveTo(x - dy * bend, y + dx * bend, x + dx, y + dy);
  c.stroke();
};
/** A scene as colour regions. Several artists paint the same kind of view in their own way. */
function shore(x: number, y: number, k: number) {
  const hill = 210 + Math.sin(x * 0.012 + k) * 34 + Math.sin(x * 0.03 + k * 2) * 10;
  if (Math.hypot(x - 540, y - 95) < 44) return [46, 92, 72];
  if (y < hill - 60 + Math.sin(x * 0.02 + k) * 22) return [205, 58, 76 - y * 0.06];
  if (y < hill) return [255, 26, 58];
  if (y < 350) return [198, 48, 52 + (y - 210) * 0.09];
  return [86 + Math.sin(x * 0.05) * 18, 48, 44];
}
/**
 * Original pictures, invented for this game. Each one uses an artist's way of working;
 * none is a copy of a real work.
 */
const by: Record<string, (c: C, r: R) => void> = {
  vangogh(c, r) {
    c.fillStyle = '#1d3a6b';
    c.fillRect(0, 0, W, H);
    c.lineCap = 'round';
    const suns = [[170 + r() * 60, 120, 1], [540, 90 + r() * 40, -1]];
    for (let i = 0; i < 3400; i++) {
      const x = r() * W,
        y = r() * H,
        field = y > 290 + Math.sin(x * 0.01) * 24;
      if (field) {
        const f = (y - 290) / 210;
        stroke(c, x, y, -1.35 + Math.sin(x * 0.02 + y * 0.01) * 0.5, 26 + f * 20, 5, hsl(pick(r, [42, 48, 36, 78]), 78, 40 + r() * 30));
      } else {
        let a = Math.sin(y * 0.02) * 0.4,
          near = 999;
        for (const [sx, sy, s] of suns) {
          const d = Math.hypot(x - sx, y - sy);
          if (d < near) {
            near = d;
            if (d < 190) a = Math.atan2(y - sy, x - sx) + (Math.PI / 2) * s + d * 0.004;
          }
        }
        stroke(c, x, y, a, 30, 5.5, near < 42 ? hsl(48, 95, 62 + r() * 18) : near < 84 ? hsl(52 + r() * 20, 72, 66) : hsl(205 + r() * 30, 60, 30 + r() * 34), 0.25);
      }
    }
    for (let i = 0; i < 260; i++) stroke(c, 330 + (r() - 0.5) * 60 * (1 - i / 330), 460 - i, -1.57 + Math.sin(i * 0.05) * 0.5, 34, 6, hsl(140 + r() * 20, 45, 14 + r() * 14), 0.4);
  },
  monet(c, r) {
    const k = r() * 6;
    c.fillStyle = '#9fc3d6';
    c.fillRect(0, 0, W, H);
    c.lineCap = 'round';
    for (let i = 0; i < 5200; i++) {
      const x = r() * W,
        y = r() * H;
      const water = y > 170 + Math.sin(x * 0.02 + k) * 14;
      const h = water ? pick(r, [198, 212, 262, 168, 330]) : pick(r, [110, 130, 92, 205]);
      c.globalAlpha = 0.5;
      stroke(c, x, y, water ? (r() - 0.5) * 0.3 : -1.2 + r() * 0.8, water ? 26 : 16, 7, hsl(h, water ? 38 : 34, (water ? 62 : 46) + r() * 24));
    }
    c.globalAlpha = 0.9;
    for (let i = 0; i < 26; i++) {
      const x = r() * W,
        y = 240 + r() * 240,
        s = 18 + (y - 240) * 0.13;
      for (let j = 0; j < 12; j++) stroke(c, x + (r() - 0.5) * s * 2.2, y + (r() - 0.5) * s * 0.5, 0, s, 7, hsl(120 + r() * 40, 34, 42 + r() * 22));
      if (i % 2) for (let j = 0; j < 8; j++) stroke(c, x + (r() - 0.5) * s * 0.7, y - 6 - r() * s * 0.5, -1.57 + (r() - 0.5), s * 0.4, 6, hsl(335, 62, 76 + r() * 18));
    }
    c.globalAlpha = 1;
  },
  seurat(c, r) {
    const k = r() * 6;
    c.fillStyle = '#f3ecd8';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) {
      const x = r() * W,
        y = r() * H;
      let [h, s, l] = shore(x, y, k);
      const boat = Math.abs(x - 230) < 74 - Math.abs(y - 282) * 1.6 && y > 276 && y < 296,
        sail = x > 226 && x < 226 + (y - 170) * 0.55 && y > 172 && y < 274;
      if (boat) [h, s, l] = [12, 60, 40];
      if (sail) [h, s, l] = [40, 40, 92];
      if (y > 372 && Math.hypot((x - 590) * 0.9, y - 372) < 84) [h, s, l] = [150, 46, 30];
      c.fillStyle = hsl(h + (r() < 0.24 ? (r() < 0.5 ? 150 : 40) : (r() - 0.5) * 24), Math.min(95, s + 24), l + (r() - 0.5) * 20);
      c.beginPath();
      c.arc(x, y, 2.5, 0, 7);
      c.fill();
    }
  },
  mondrian(c, r) {
    c.fillStyle = '#f6f3ea';
    c.fillRect(0, 0, W, H);
    const xs = [0, 90 + r() * 60, 250 + r() * 70, 470 + r() * 60, 620 + r() * 40, W],
      ys = [0, 70 + r() * 50, 210 + r() * 50, 380 + r() * 40, H];
    const cells: number[][] = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) cells.push([i, j]);
    const col = ['#d8231f', '#1f4fa8', '#f4c414', '#d8231f', '#f4c414', '#17181c'];
    for (const q of col) {
      const [i, j] = cells.splice(Math.floor(r() * cells.length), 1)[0];
      c.fillStyle = q;
      c.fillRect(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
    }
    c.fillStyle = '#15161a';
    xs.slice(1, -1).forEach((x, i) => c.fillRect(x - 6, i % 2 ? ys[1] : 0, 12, H));
    ys.slice(1, -1).forEach((y, i) => c.fillRect(i % 2 ? xs[1] : 0, y - 6, W, 12));
  },
  kandinsky(c, r) {
    c.fillStyle = '#f2ead6';
    c.fillRect(0, 0, W, H);
    const tone = ['#e2402f', '#2456b8', '#f4bd1f', '#1f8f6b', '#7a3fa8', '#17181c', '#f08a34', '#74c0dc'];
    const rings = (x: number, y: number, s: number) => {
      for (let i = 4; i > 0; i--) {
        c.fillStyle = pick(r, tone);
        c.globalAlpha = i === 4 ? 0.35 : 0.92;
        c.beginPath();
        c.arc(x, y, (s * i) / 3.4, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    };
    rings(170 + r() * 60, 150, 92);
    for (let i = 0; i < 9; i++) rings(r() * W, r() * H, 12 + r() * 26);
    c.strokeStyle = '#17181c';
    for (let i = 0; i < 15; i++) {
      c.lineWidth = 1.5 + r() * 5;
      const x = r() * W,
        y = r() * H,
        a = r() * 3.14;
      c.beginPath();
      c.moveTo(x - Math.cos(a) * 170, y - Math.sin(a) * 170);
      c.lineTo(x + Math.cos(a) * 170, y + Math.sin(a) * 170);
      c.stroke();
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = pick(r, tone);
      c.globalAlpha = 0.78;
      const x = r() * W,
        y = r() * H,
        s = 40 + r() * 70;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + s, y + s * 0.4);
      c.lineTo(x + s * 0.2, y + s);
      c.fill();
    }
    c.globalAlpha = 1;
    for (let k = 0; k < 2; k++) {
      const x = 440 + k * 120,
        y = 330 - k * 190;
      for (let i = 0; i < 20; i++) {
        c.fillStyle = (i + Math.floor(i / 5)) % 2 ? '#17181c' : pick(r, tone);
        c.fillRect(x + (i % 5) * 18, y + Math.floor(i / 5) * 18, 18, 18);
      }
    }
    c.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(560 + i * 4, 380, 40 + i * 17, 3.4, 5.8);
      c.stroke();
    }
  },
  hokusai(c, r) {
    const g = c.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, '#2f5d8c');
    g.addColorStop(0.35, '#cfdcd4');
    g.addColorStop(1, '#efe3c4');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const peak = 300 + r() * 160;
    c.beginPath();
    c.moveTo(peak - 330, 330);
    c.quadraticCurveTo(peak - 90, 262, peak - 26, 96);
    c.lineTo(peak + 26, 96);
    c.quadraticCurveTo(peak + 90, 262, peak + 330, 330);
    c.closePath();
    const m = c.createLinearGradient(0, 96, 0, 330);
    m.addColorStop(0, '#24466f');
    m.addColorStop(1, '#7f9fa6');
    c.fillStyle = m;
    c.fill();
    c.strokeStyle = '#1b2c44';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = '#f7f1e0';
    c.beginPath();
    c.moveTo(peak - 26, 96);
    c.lineTo(peak + 26, 96);
    c.lineTo(peak + 62, 178);
    for (let i = 0; i < 7; i++) c.lineTo(peak + 50 - i * 17, i % 2 ? 176 : 146);
    c.closePath();
    c.fill();
    c.stroke();
    for (let b = 0; b < 6; b++) {
      const y = 318 + b * 32;
      c.fillStyle = ['#a9c6cc', '#5f93ad', '#e9e2cb', '#33658f', '#a9c6cc', '#234a75'][b];
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 6) c.lineTo(x, y - Math.abs(Math.sin(x * 0.018 + b * 1.7)) * 17);
      c.lineTo(W, H);
      c.fill();
      c.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const x = 130 + i * 390,
        y = 380 + i * 30;
      c.fillStyle = '#c79a5a';
      c.beginPath();
      c.moveTo(x - 70, y - 14);
      c.quadraticCurveTo(x, y + 26, x + 80, y - 20);
      c.quadraticCurveTo(x, y + 4, x - 70, y - 14);
      c.fill();
      c.stroke();
      c.fillStyle = '#efe3c4';
      c.fillRect(x - 6, y - 92, 58, 84);
      c.strokeRect(x - 6, y - 92, 58, 84);
    }
    c.fillStyle = '#b8322a';
    c.fillRect(26, 26, 24, 62);
  },
  picasso(c, r) {
    const pal = ['#d9a066', '#5b7f95', '#e8d9b5', '#a8452f', '#2f4858', '#c9b18a', '#7f9a72'];
    c.fillStyle = '#8a8f80';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#1c1a1a';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    const poly = (pts: number[][], col: string) => {
      c.fillStyle = col;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
      c.stroke();
    };
    for (let i = 0; i < 12; i++) {
      const x = (i % 4) * 190 - 20,
        y = Math.floor(i / 4) * 180 - 20;
      poly([[x, y], [x + 150 + r() * 60, y + r() * 40], [x + 180, y + 190], [x - 10 + r() * 40, y + 170]], pick(r, pal));
    }
    poly([[230, 130], [360, 60], [370, 250], [340, 420], [240, 360]], '#e8c79a');
    poly([[360, 60], [480, 120], [520, 260], [440, 400], [340, 420], [370, 250]], '#b9705a');
    poly([[225, 135], [300, 40], [440, 36], [500, 130], [480, 122], [360, 62]], '#26323c');
    // Nose in profile across a face seen from the front
    poly([[352, 130], [430, 270], [346, 286]], '#f2dcb8');
    for (const [x, y, s] of [[300, 180, 1], [440, 198, 0.86]]) {
      c.fillStyle = '#fbf6e8';
      c.beginPath();
      c.ellipse(x, y, 38 * s, 22 * s, s === 1 ? 0.1 : -0.5, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#1c1a1a';
      c.beginPath();
      c.arc(x + 6, y, 11, 0, 7);
      c.fill();
    }
    poly([[300, 334], [380, 318], [420, 344], [350, 366]], '#a8322a');
    poly([[210, 420], [340, 400], [470, 390], [540, 500], [170, 500]], '#38627a');
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(235 + i * 48, 418);
      c.lineTo(215 + i * 56, 500);
      c.stroke();
    }
  },
  miro(c, r) {
    c.fillStyle = pick(r, ['#2d6cb4', '#e9d9b0', '#dfb54a']);
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.12;
    for (let i = 0; i < 90; i++) {
      c.fillStyle = r() < 0.5 ? '#fff' : '#000';
      c.beginPath();
      c.arc(r() * W, r() * H, 20 + r() * 60, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    const tone = ['#e0281f', '#f6c915', '#121212', '#2b9a53', '#ffffff'];
    c.strokeStyle = '#121212';
    c.lineCap = 'round';
    const star = (x: number, y: number, s: number) => {
      c.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        c.beginPath();
        c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
        c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
        c.stroke();
      }
    };
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(60, 380);
    c.bezierCurveTo(200, 60, 330, 520, 480, 190);
    c.bezierCurveTo(540, 60, 640, 180, 660, 330);
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const x = 70 + r() * 580,
        y = 60 + r() * 380,
        s = 22 + r() * 42;
      c.fillStyle = tone[i % tone.length];
      c.beginPath();
      c.ellipse(x, y, s, s * (0.55 + r() * 0.4), r() * 3, 0, 7);
      c.fill();
      if (i % 2) {
        c.fillStyle = tone[(i + 1) % tone.length];
        c.beginPath();
        c.ellipse(x, y, s, s * 0.8, r() * 3, 0, 3.14);
        c.fill();
      }
    }
    for (const [x, y] of [[250, 170], [520, 330]]) {
      c.fillStyle = '#ffffff';
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(x, y, 52, 29, -0.2, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = '#e0281f';
      c.beginPath();
      c.arc(x, y, 17, 0, 7);
      c.fill();
      c.fillStyle = '#121212';
      c.beginPath();
      c.arc(x, y, 8, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 8; i++) star(40 + r() * 640, 30 + r() * 440, 12 + r() * 14);
    c.lineWidth = 5;
    c.beginPath();
    c.arc(610, 90, 40, 0.9, 4.6);
    c.stroke();
  },
  klimt(c, r) {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#c9962e');
    g.addColorStop(0.5, '#eac665');
    g.addColorStop(1, '#a8741d');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 1700; i++) {
      c.fillStyle = hsl(42 + r() * 8, 74, 42 + r() * 36, 0.7);
      const s = 2 + r() * 7;
      c.fillRect(r() * W, r() * H, s, s);
    }
    // A tree of spirals
    c.strokeStyle = '#6b451a';
    c.lineCap = 'round';
    c.lineWidth = 26;
    c.beginPath();
    c.moveTo(360, 500);
    c.bezierCurveTo(350, 400, 380, 330, 360, 250);
    c.stroke();
    for (let i = 0; i < 13; i++) {
      const s = i % 2 ? 1 : -1,
        x0 = 362,
        y0 = 270 + (i % 5) * 16,
        cx = 360 + s * (80 + (i % 4) * 78),
        cy = 60 + ((i * 53) % 210);
      c.lineWidth = 9 - (i % 3) * 1.6;
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(x0 + s * 30, cy + 40, cx - s * 44, cy + 34);
      for (let a = 0; a < 13; a += 0.25) c.lineTo(cx + Math.cos(2.6 * 1 + a * -s) * (52 - a * 3.8) * 1, cy + Math.sin(2.6 + a * -s) * (52 - a * 3.8));
      c.stroke();
    }
    for (let i = 0; i < 92; i++) {
      const x = 150 + r() * 420,
        y = 372 + r() * 128,
        s = 14 + r() * 20;
      c.fillStyle = pick(r, ['#1c1b22', '#f3ead0', '#c0392b', '#2c7a6b', '#3b5ba5', '#e9b93b']);
      if (i % 3) c.fillRect(x, y, s, s * (0.6 + r()));
      else {
        c.beginPath();
        c.arc(x, y, s * 0.7, 0, 7);
        c.fill();
        c.fillStyle = '#e9c45a';
        c.beginPath();
        c.arc(x, y, s * 0.32, 0, 7);
        c.fill();
      }
    }
  },
  matisse(c, r) {
    const back = ['#f3ead7', '#1f6fb5', '#f0b323', '#e55b76', '#2c8f63', '#f3ead7'];
    for (let i = 0; i < 6; i++) {
      c.fillStyle = back[(i + Math.floor(r() * 6)) % 6];
      c.fillRect((i % 3) * 240, Math.floor(i / 3) * 250, 242, 252);
    }
    const frond = (x: number, y: number, s: number, rot: number, col: string) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, s);
      for (const k of [1, -1])
        for (let i = 0; i < 6; i++) {
          const q = k > 0 ? i : 5 - i,
            yy = s * 0.75 - q * s * 0.3,
            w = s * (0.62 - Math.abs(q - 2.2) * 0.1);
          c.quadraticCurveTo(k * w * 1.25, yy - s * 0.02, k * w, yy - s * 0.17);
          c.quadraticCurveTo(k * w * 0.4, yy - s * 0.1, k * s * 0.09, yy - s * 0.14 * k);
        }
      c.closePath();
      c.fill();
      c.restore();
    };
    const tone = ['#17181c', '#e0432e', '#1d4fa0', '#ffffff', '#2c8f63', '#7a3fa8'];
    for (let i = 0; i < 6; i++) frond(120 + (i % 3) * 240, 125 + Math.floor(i / 3) * 250, 92, (r() - 0.5) * 0.9 + (i % 2 ? 0.3 : -0.3), tone[i]);
    for (let i = 0; i < 5; i++) frond(r() * W, r() * H, 34, r() * 6, tone[(i + 2) % 6]);
  },
  sorolla(c, r) {
    c.lineCap = 'round';
    c.fillStyle = '#7fb3cc';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const x = r() * W,
        y = r() * H;
      const sea = y < 250,
        edge = y < 300;
      c.globalAlpha = 0.7;
      stroke(c, x, y, sea ? (r() - 0.5) * 0.2 : 0.12 + (r() - 0.5) * 0.3, sea ? 46 : 58, sea ? 9 : 13, sea ? hsl(pick(r, [200, 208, 268, 188]), 46, 46 + r() * 26) : edge ? hsl(42, 34, 84 + r() * 14) : hsl(pick(r, [36, 30, 270]), 42, 70 + r() * 16));
    }
    c.globalAlpha = 1;
    for (const [x, s] of [[270, 1], [440, 0.86]]) {
      const y = 420 - (1 - s) * 90;
      stroke(c, x + 60 * s, y + 8, 0.05, 150 * s, 18, '#9a86a8cc');
      for (let i = 0; i < 90; i++) stroke(c, x + (r() - 0.5) * 46 * s + i * 0.35 * s, y - 10 - i * 2 * s, -1.45 + (r() - 0.5) * 0.5, 44 * s, 11 * s, pick(r, ['#ffffff', '#fff6e2', '#dfe6f4', '#ffe9c4', '#c9cfe6']), 0.2);
      c.fillStyle = '#8a5a3c';
      c.beginPath();
      c.arc(x + 24 * s, y - 214 * s, 17 * s, 0, 7);
      c.fill();
      for (let i = 0; i < 16; i++) stroke(c, x + 24 * s + (r() - 0.5) * 60 * s, y - 226 * s + (r() - 0.5) * 12, 0.1, 34 * s, 8 * s, pick(r, ['#f3e2b0', '#fff3cf', '#d9bd7a']));
      for (let i = 0; i < 26; i++) stroke(c, x + (50 + i * 3.2) * s, y - 170 * s + Math.sin(i * 0.4) * 14, -0.2, 40 * s, 9 * s, pick(r, ['#ffffff', '#eef1fb', '#fff1d4']), 0.3);
    }
  },
  chillida(c, r) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b9c4c9');
    g.addColorStop(0.62, '#dfe2df');
    g.addColorStop(0.63, '#6f868f');
    g.addColorStop(1, '#94a3a6');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#7b7468';
    c.beginPath();
    c.moveTo(0, H);
    c.lineTo(0, 380);
    c.lineTo(160, 356);
    c.lineTo(420, 392);
    c.lineTo(W, 366);
    c.lineTo(W, H);
    c.fill();
    const iron = (x: number, y: number, s: number, flip: number) => {
      c.save();
      c.translate(x, y);
      c.scale(s * flip, s);
      for (const [col, w] of [['#2b201b', 56], ['#5a3a29', 40]] as const) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.lineCap = 'butt';
        c.lineJoin = 'miter';
        c.beginPath();
        c.moveTo(0, 150);
        c.lineTo(0, 0);
        c.stroke();
        for (const [a, b, d] of [[-120, -80, -1], [130, -96, 1], [20, -176, 1]]) {
          c.beginPath();
          c.moveTo(0, 10);
          c.bezierCurveTo(0, -60, a * 0.9, 20, a, b);
          c.bezierCurveTo(a * 1.05, b - 60, a - d * 60, b - 74, a - d * 74, b - 18);
          c.stroke();
        }
      }
      c.restore();
    };
    iron(260 + r() * 40, 290, 1.05, r() < 0.5 ? 1 : -1);
    iron(560, 330, 0.62, 1);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = hsl(20, 30, 30 + r() * 50, 0.08);
      c.fillRect(r() * W, r() * H, 3, 3);
    }
  },
};
export const painters = Object.keys(by);
export function painting(id: string, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  by[id](canvas.getContext('2d')!, seeded(seed + 1));
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
