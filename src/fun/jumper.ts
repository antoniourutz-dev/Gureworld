import { round, Sparks, type Cue, type Game2D, type Input } from './engine';

export interface Step {
  x: number;
  y: number;
  w: number;
  kind: 'cloud' | 'slide' | 'leaf' | 'spring';
  vx: number;
  gone: number;
  coin: boolean;
}
const G = 1500,
  hop = 800;
/** Highest gap that a normal hop clears, with room to spare. */
export const reach = ((hop * hop) / (2 * G)) * 0.86;
/** Kimu hops from cloud to cloud, from the valley up to the stars. */
export class Jumper implements Game2D {
  w = 460;
  h = 700;
  score = 0;
  level = 1;
  over = false;
  cues: Cue[] = [];
  x = 230;
  /** Height grows upwards, in the same units as the screen. */
  y = 60;
  vx = 0;
  vy = hop;
  cam = 0;
  coins = 0;
  steps: Step[] = [];
  private top = 0;
  private face = 1;
  private squash = 0;
  private sparks = new Sparks();
  constructor(private rng: () => number = Math.random) {
    this.steps.push({ x: 230, y: 20, w: 460, kind: 'cloud', vx: 0, gone: 0, coin: false });
    this.top = 20;
    this.grow();
  }
  private grow() {
    while (this.top < this.cam + this.h * 1.6) {
      const hard = Math.min(1, this.top / 9000);
      this.top += 62 + this.rng() * (reach - 78) * (0.45 + hard * 0.55);
      const r = this.rng();
      const kind: Step['kind'] = r < 0.07 ? 'spring' : r < 0.1 + hard * 0.3 ? 'slide' : r < 0.12 + hard * 0.42 && this.top > 900 ? 'leaf' : 'cloud';
      const w = 104 - hard * 34;
      this.steps.push({ x: w / 2 + this.rng() * (this.w - w), y: this.top, w, kind, vx: kind === 'slide' ? (this.rng() < 0.5 ? -1 : 1) * (60 + hard * 90) : 0, gone: 0, coin: this.rng() < 0.2 });
      // A leaf breaks, so there is always firm footing within the same hop.
      if (kind === 'leaf') this.steps.push({ x: w / 2 + this.rng() * (this.w - w), y: this.top + 6, w, kind: 'cloud', vx: 0, gone: 0, coin: false });
    }
  }
  update(dt: number, k: Input) {
    this.sparks.update(dt);
    if (this.over) return;
    const want = k.left !== k.right ? (k.left ? -1 : 1) * 330 : k.px === null ? 0 : Math.max(-360, Math.min(360, (k.px * this.w - this.x) * 7));
    this.vx += (want - this.vx) * Math.min(1, dt * 10);
    if (Math.abs(this.vx) > 20) this.face = Math.sign(this.vx);
    this.x += this.vx * dt;
    if (this.x < -14) this.x = this.w + 14;
    if (this.x > this.w + 14) this.x = -14;
    const before = this.y;
    this.vy -= G * dt;
    this.y += this.vy * dt;
    this.squash = Math.max(0, this.squash - dt * 5);
    for (const s of this.steps) {
      s.x += s.vx * dt;
      if (s.x < s.w / 2 || s.x > this.w - s.w / 2) {
        s.x = Math.max(s.w / 2, Math.min(this.w - s.w / 2, s.x));
        s.vx *= -1;
      }
      if (s.gone) s.gone += dt;
      if (s.coin && Math.hypot(s.x - this.x, s.y + 46 - (this.y + 18)) < 34) {
        s.coin = false;
        this.coins++;
        this.score += 50;
        this.cues.push('coin');
        this.sparks.burst(s.x, this.h - (s.y + 46 - this.cam), '#ffd23e', 9);
      }
      if (this.vy < 0 && !s.gone && before >= s.y && this.y <= s.y && Math.abs(this.x - s.x) < s.w / 2 + 14) {
        this.y = s.y;
        this.vy = s.kind === 'spring' ? hop * 1.72 : hop;
        this.squash = 1;
        this.cues.push(s.kind === 'spring' ? 'spring' : 'move');
        if (s.kind === 'leaf') s.gone = 0.001;
        this.sparks.burst(this.x, this.h - (this.y - this.cam), s.kind === 'spring' ? '#ff86b3' : '#ffffff', s.kind === 'spring' ? 12 : 4, 90);
      }
    }
    const to = this.y - this.h * 0.42;
    if (to > this.cam) {
      this.score += Math.round((to - this.cam) / 10);
      this.cam = to;
    }
    this.level = 1 + Math.floor(this.cam / 3000);
    this.steps = this.steps.filter((s) => s.y > this.cam - 60 && s.gone < 0.6);
    this.grow();
    if (this.y < this.cam - 70) {
      this.over = true;
      this.cues.push('lose');
    }
  }
  draw(c: CanvasRenderingContext2D, t: number) {
    const high = Math.min(1, this.cam / 9000);
    const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
    const g = c.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, mix([64, 156, 232], [16, 14, 48], high));
    g.addColorStop(1, mix([206, 240, 255], [86, 50, 130], high));
    c.fillStyle = g;
    c.fillRect(0, 0, this.w, this.h);
    c.fillStyle = '#ffffff';
    if (high > 0.3)
      for (let i = 0; i < 60; i++) {
        c.globalAlpha = (high - 0.3) * (0.6 + 0.4 * Math.sin(t * 2 + i));
        c.fillRect((i * 97) % this.w, (((i * 131 + this.cam * 0.08) % this.h) + this.h) % this.h, 2.2, 2.2);
      }
    // Far clouds and hills drift slower than the steps.
    c.globalAlpha = 0.5 * (1 - high * 0.7);
    for (let i = 0; i < 7; i++) {
      const y = (((i * 173 + this.cam * 0.25) % (this.h + 160)) + this.h + 160) % (this.h + 160) - 80,
        x = (i * 131 + t * 6) % (this.w + 160) - 80;
      c.beginPath();
      for (const [a, b, r] of [[0, 0, 30], [30, 6, 24], [-30, 7, 22]]) c.ellipse(x + a, y + b, r * 1.3, r * 0.72, 0, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    const ground = this.h - (0 - this.cam * 0.6);
    if (ground < this.h + 260) {
      for (const [col, a, f, lift] of [['#4f9f68', 70, 0.012, 150], ['#6cbd5c', 40, 0.02, 84]] as const) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(0, this.h);
        for (let x = 0; x <= this.w; x += 12) c.lineTo(x, ground - lift - Math.sin(x * f + lift) * a * 0.5);
        c.lineTo(this.w, this.h + 400);
        c.lineTo(0, this.h + 400);
        c.fill();
      }
    }
    for (const s of this.steps) {
      const y = this.h - (s.y - this.cam) + s.gone * s.gone * 900;
      c.globalAlpha = s.gone ? Math.max(0, 1 - s.gone * 1.8) : 1;
      const tone = s.kind === 'cloud' ? ['#ffffff', '#c4dcf2'] : s.kind === 'slide' ? ['#ffe08a', '#d99a24'] : s.kind === 'leaf' ? ['#a5dc6c', '#5a9a35'] : ['#ffb3cf', '#d95a90'];
      c.fillStyle = tone[1];
      round(c, s.x - s.w / 2, y + 4, s.w, 18, 10);
      c.fill();
      c.fillStyle = tone[0];
      round(c, s.x - s.w / 2, y, s.w, 16, 9);
      c.fill();
      if (s.kind === 'cloud' && s.w < 200)
        for (const [a, r] of [[-0.28, 12], [0.02, 15], [0.29, 11]]) {
          c.beginPath();
          c.arc(s.x + a * s.w, y + 3, r, 0, 7);
          c.fill();
        }
      if (s.kind === 'spring') {
        c.strokeStyle = '#d95a90';
        c.lineWidth = 4;
        c.beginPath();
        for (let i = 0; i < 9; i++) c.lineTo(s.x + (i % 2 ? 9 : -9), y - i * 2.6);
        c.stroke();
      }
      if (s.kind === 'leaf') {
        c.strokeStyle = '#5a9a35';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(s.x - 8, y + 1);
        c.lineTo(s.x + 3, y + 9);
        c.lineTo(s.x - 2, y + 15);
        c.stroke();
      }
      if (s.coin) {
        const sx = Math.abs(Math.cos(t * 3 + s.x));
        c.fillStyle = '#d98f14';
        c.beginPath();
        c.ellipse(s.x, y - 45, 13 * sx + 1, 13, 0, 0, 7);
        c.fill();
        c.fillStyle = '#ffd23e';
        c.beginPath();
        c.ellipse(s.x, y - 46, 10 * sx + 1, 10.5, 0, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    this.sparks.draw(c);
    // Kimu
    c.save();
    c.translate(this.x, this.h - (this.y - this.cam));
    const stretch = 1 + Math.max(-0.12, Math.min(0.16, this.vy / 6000)) - this.squash * 0.22;
    c.scale((2 - stretch) * this.face, stretch);
    c.rotate((this.vx / 330) * 0.14 * this.face);
    c.strokeStyle = '#1b7a4c';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-8, -8);
    c.lineTo(-10, this.vy > 0 ? 3 : -1);
    c.moveTo(8, -8);
    c.lineTo(10, this.vy > 0 ? 3 : -1);
    c.stroke();
    const b = c.createRadialGradient(-6, -36, 4, 0, -26, 30);
    b.addColorStop(0, '#7ff0b4');
    b.addColorStop(1, '#23a567');
    c.fillStyle = b;
    c.beginPath();
    c.ellipse(0, -27, 22, 24, 0, 0, 7);
    c.fill();
    c.fillStyle = '#dcfae8';
    c.beginPath();
    c.ellipse(4, -20, 12, 12, 0, 0, 7);
    c.fill();
    c.fillStyle = '#4cd386';
    c.beginPath();
    c.ellipse(-3, -56, 5, 12, -0.5 + Math.sin(t * 9) * 0.1, 0, 7);
    c.ellipse(7, -55, 5, 11, 0.6, 0, 7);
    c.fill();
    c.fillStyle = '#17324b';
    c.beginPath();
    c.arc(3, -34, 3.7, 0, 7);
    c.arc(14, -34, 3.7, 0, 7);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(4.4, -35.4, 1.3, 0, 7);
    c.arc(15.4, -35.4, 1.3, 0, 7);
    c.fill();
    c.strokeStyle = '#17324b';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(9, -28, 4, 0.2, 2.9);
    c.stroke();
    c.restore();
    c.fillStyle = '#17324bd0';
    round(c, 12, 12, 116, 34, 17);
    c.fill();
    c.fillStyle = '#fff';
    c.font = '700 18px Fredoka, Nunito, sans-serif';
    c.fillText(Math.round(this.cam / 40) + ' m', 28, 35);
  }
}
