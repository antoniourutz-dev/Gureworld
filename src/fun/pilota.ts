import { round, Sparks, type Cue, type Game2D, type Input } from './engine';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface Stone {
  x: number;
  y: number;
  w: number;
  hits: number;
  tone: number;
  shake: number;
}
interface Gift {
  x: number;
  y: number;
  kind: 'wide' | 'balls' | 'life';
}
/** Wall patterns, one letter per stone: number of hits, dot for a gap. */
export const walls = [
  ['.111111.', '11222211', '12333321', '.111111.'],
  ['1.1.1.1.', '.2.2.2.2', '1.1.1.1.', '22222222', '1.1.1.1.'],
  ['...33...', '..2222..', '.111111.', '11111111', '2.2..2.2'],
  ['3......3', '13.22.31', '11222211', '.111111.', '..1111..', '...33...'],
];
const tones = ['#e8d6b0', '#ff9a62', '#5fb4f0', '#d9597f', '#6fc98a'];
export class Pilota implements Game2D {
  w = 480;
  h = 680;
  score = 0;
  level = 1;
  lives = 3;
  over = false;
  cues: Cue[] = [];
  x = 240;
  wide = 0;
  balls: Ball[] = [];
  stones: Stone[] = [];
  private gifts: Gift[] = [];
  private sparks = new Sparks();
  private wait = 1;
  private run = 0;
  private trail: { x: number; y: number }[] = [];
  constructor(private rng: () => number = Math.random) {
    this.build();
    this.serve();
  }
  half() {
    return this.wide > 0 ? 82 : 54;
  }
  pace() {
    return Math.min(720, 400 + this.level * 34);
  }
  private build() {
    const p = walls[(this.level - 1) % walls.length],
      w = (this.w - 40) / 8;
    this.stones = p.flatMap((r, j) => [...r].flatMap((c, i) => (c === '.' ? [] : [{ x: 20 + i * w, y: 82 + j * 31, w, hits: +c, tone: (j + this.level) % tones.length, shake: 0 }])));
  }
  private serve() {
    const v = this.pace();
    this.balls = [{ x: this.x, y: this.h - 130, vx: (this.rng() - 0.5) * v * 0.7, vy: -v * 0.9 }];
    this.wait = 1;
  }
  update(dt: number, k: Input) {
    this.sparks.update(dt);
    if (this.over) return;
    const half = this.half();
    if (k.left !== k.right) this.x += (k.left ? -1 : 1) * 620 * dt;
    else if (k.px !== null) this.x += (k.px * this.w - this.x) * Math.min(1, dt * 22);
    this.x = Math.max(half + 8, Math.min(this.w - half - 8, this.x));
    this.wide = Math.max(0, this.wide - dt);
    for (const s of this.stones) s.shake = Math.max(0, s.shake - dt * 5);
    if (this.wait > 0) {
      this.wait -= dt;
      this.balls[0].x = this.x;
      return;
    }
    // Small steps, so a fast ball never tunnels through a stone.
    const n = Math.max(1, Math.ceil((this.pace() * dt) / 7));
    for (let i = 0; i < n; i++) for (const b of this.balls) this.step(b, dt / n);
    if (this.balls[0]) {
      this.trail.unshift({ x: this.balls[0].x, y: this.balls[0].y });
      this.trail.length = Math.min(9, this.trail.length);
    }
    this.balls = this.balls.filter((b) => b.y < this.h + 20);
    for (const g of this.gifts) {
      g.y += 165 * dt;
      if (Math.abs(g.x - this.x) < half + 14 && Math.abs(g.y - (this.h - 58)) < 20) {
        g.y = 9999;
        this.cues.push('coin');
        this.score += 50;
        this.sparks.burst(g.x, this.h - 60, '#ffe066', 14);
        if (g.kind === 'wide') this.wide = 14;
        else if (g.kind === 'life') this.lives = Math.min(5, this.lives + 1);
        else this.balls.push(...this.balls.slice(0, 2).map((b) => ({ ...b, vx: -b.vx || 120 })));
      }
    }
    this.gifts = this.gifts.filter((g) => g.y < this.h + 20);
    if (!this.balls.length) {
      this.run = 0;
      this.trail = [];
      if (--this.lives <= 0) {
        this.over = true;
        this.cues.push('lose');
      } else {
        this.cues.push('drop');
        this.serve();
      }
    }
    if (!this.stones.length) {
      this.level++;
      this.score += 250;
      this.cues.push('big');
      this.gifts = [];
      this.build();
      this.serve();
    }
  }
  private step(b: Ball, dt: number) {
    const r = 10;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < r + 6 || b.x > this.w - r - 6) {
      b.x = Math.max(r + 6, Math.min(this.w - r - 6, b.x));
      b.vx *= -1;
      this.cues.push('move');
    }
    if (b.y < 70) {
      b.y = 70;
      b.vy = Math.abs(b.vy);
      this.cues.push('move');
    }
    const top = this.h - 66,
      half = this.half();
    if (b.vy > 0 && b.y > top - r && b.y < top + 14 && Math.abs(b.x - this.x) < half + r) {
      // Where the hand meets the ball decides the angle.
      const a = ((b.x - this.x) / (half + r)) * 1.08,
        v = this.pace();
      b.vx = Math.sin(a) * v;
      b.vy = -Math.cos(a) * v;
      b.y = top - r;
      this.run = 0;
      this.cues.push('hit');
      this.sparks.burst(b.x, top, '#ffffff', 5, 90);
    }
    for (const s of this.stones) {
      const nx = Math.max(s.x + 2, Math.min(s.x + s.w - 2, b.x)),
        ny = Math.max(s.y + 2, Math.min(s.y + 27, b.y));
      const dx = b.x - nx,
        dy = b.y - ny;
      if (dx * dx + dy * dy > r * r) continue;
      if (Math.abs(dx) > Math.abs(dy)) b.vx = Math.abs(b.vx) * Math.sign(dx || 1);
      else b.vy = Math.abs(b.vy) * Math.sign(dy || 1);
      s.hits--;
      s.shake = 1;
      this.run++;
      this.score += 10 * Math.min(8, this.run);
      this.cues.push(s.hits ? 'hit' : 'line');
      this.sparks.burst(b.x, b.y, tones[s.tone], s.hits ? 5 : 13);
      if (!s.hits) {
        this.stones.splice(this.stones.indexOf(s), 1);
        const g = this.rng();
        if (g < 0.13) this.gifts.push({ x: s.x + s.w / 2, y: s.y, kind: g < 0.055 ? 'wide' : g < 0.115 ? 'balls' : 'life' });
      }
      break;
    }
    // Never let it settle into a flat, endless rally.
    if (Math.abs(b.vy) < 90) b.vy = 90 * Math.sign(b.vy || 1);
  }
  draw(c: CanvasRenderingContext2D, t: number) {
    // The fronton: green wall, white lines and a wooden court
    const g = c.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, '#1f7a5c');
    g.addColorStop(0.72, '#155743');
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);
    c.strokeStyle = '#ffffff12';
    c.lineWidth = 2;
    for (let y = 0; y < 15; y++)
      for (let x = -1; x < 7; x++) {
        round(c, x * 82 + (y % 2) * 41, y * 36, 82, 36, 3);
        c.stroke();
      }
    c.fillStyle = '#c98f54';
    c.fillRect(0, this.h - 112, this.w, 112);
    c.fillStyle = '#b87d44';
    for (let i = 0; i < 9; i++) c.fillRect(i * 56 + 20, this.h - 112, 2, 112);
    c.fillStyle = '#f4f1e6';
    c.fillRect(0, this.h - 116, this.w, 6);
    c.fillRect(0, 56, this.w, 6);
    for (const s of this.stones) {
      const x = s.x + Math.sin(s.shake * 26) * s.shake * 4;
      c.fillStyle = '#0c2f25';
      round(c, x + 2, s.y + 4, s.w - 4, 26, 7);
      c.fill();
      c.fillStyle = tones[s.tone];
      round(c, x + 2, s.y, s.w - 4, 26, 7);
      c.fill();
      c.fillStyle = '#ffffff66';
      round(c, x + 6, s.y + 3, s.w - 12, 5, 3);
      c.fill();
      if (s.hits > 1) {
        c.fillStyle = '#17324b';
        for (let i = 0; i < s.hits; i++) {
          c.beginPath();
          c.arc(x + s.w / 2 + (i - (s.hits - 1) / 2) * 11, s.y + 15, 3.3, 0, 7);
          c.fill();
        }
      }
    }
    for (const q of this.gifts) {
      const tone = { wide: '#5fb4f0', balls: '#ffd23e', life: '#ff6f8f' }[q.kind];
      c.save();
      c.translate(q.x, q.y);
      c.rotate(Math.sin(t * 5 + q.x) * 0.25);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(0, 0, 17, 0, 7);
      c.fill();
      c.fillStyle = tone;
      if (q.kind === 'wide') {
        round(c, -11, -4, 22, 8, 4);
        c.fill();
      } else if (q.kind === 'balls')
        for (const [a, b] of [[-5, 4], [5, 4], [0, -5]]) {
          c.beginPath();
          c.arc(a, b, 4.6, 0, 7);
          c.fill();
        }
      else {
        c.beginPath();
        c.moveTo(0, 9);
        c.bezierCurveTo(-17, -3, -7, -14, 0, -5);
        c.bezierCurveTo(7, -14, 17, -3, 0, 9);
        c.fill();
      }
      c.restore();
    }
    // The open hand, taped like a pelotari's
    const half = this.half(),
      y = this.h - 66;
    c.fillStyle = '#00000033';
    c.beginPath();
    c.ellipse(this.x, this.h - 30, half * 0.95, 8, 0, 0, 7);
    c.fill();
    c.fillStyle = '#a8322d';
    round(c, this.x - half, y + 5, half * 2, 17, 9);
    c.fill();
    c.fillStyle = '#e2483f';
    round(c, this.x - half, y, half * 2, 17, 9);
    c.fill();
    c.fillStyle = '#fff6e3';
    for (const s of [-1, 1]) c.fillRect(this.x + s * half * 0.62 - 5, y, 10, 17);
    this.trail.forEach((p, i) => {
      c.globalAlpha = 0.24 * (1 - i / 9);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(p.x, p.y, 10 - i * 0.8, 0, 7);
      c.fill();
    });
    c.globalAlpha = 1;
    for (const b of this.balls) {
      c.fillStyle = '#fffdf5';
      c.beginPath();
      c.arc(b.x, b.y, 10, 0, 7);
      c.fill();
      c.strokeStyle = '#a89f86';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(b.x - 7, b.y, 9, -0.9, 0.9);
      c.stroke();
    }
    this.sparks.draw(c);
    for (let i = 0; i < this.lives; i++) {
      c.fillStyle = '#ff6f8f';
      c.save();
      c.translate(28 + i * 30, 32);
      c.beginPath();
      c.moveTo(0, 11);
      c.bezierCurveTo(-20, -4, -8, -17, 0, -6);
      c.bezierCurveTo(8, -17, 20, -4, 0, 11);
      c.fill();
      c.restore();
    }
  }
}
