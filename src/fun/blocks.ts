import { round, Sparks, type Cue, type Game2D, type Input } from './engine';

export const cols = 9,
  rows = 16;
const U = 40;
/** Pieces of three, four and five stones, each a different kind of wood or stone. */
export const pieces: { cells: [number, number][]; color: string; dark: string; mark: number }[] = [
  { cells: [[-1, 0], [0, 0], [1, 0]], color: '#ff8f5a', dark: '#c4522a', mark: 0 },
  { cells: [[0, 0], [1, 0], [0, 1]], color: '#ffd154', dark: '#c78d15', mark: 1 },
  { cells: [[-1, 0], [0, 0], [1, 0], [0, 1]], color: '#b98cff', dark: '#7446c4', mark: 2 },
  { cells: [[-1, 0], [0, 0], [1, 0], [1, 1]], color: '#5db4ff', dark: '#246fc0', mark: 3 },
  { cells: [[-1, 1], [-1, 0], [0, 0], [1, 0]], color: '#ff86b3', dark: '#c43f78', mark: 0 },
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: '#5fd9a2', dark: '#1f9464', mark: 1 },
  { cells: [[-1, 0], [0, 0], [0, 1], [1, 1]], color: '#ff6f6a', dark: '#b8322f', mark: 2 },
  { cells: [[1, 0], [0, 0], [0, 1], [-1, 1]], color: '#7fe0e6', dark: '#2b98a3', mark: 3 },
  { cells: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], color: '#f4f0e2', dark: '#a89f86', mark: 2 },
];
const turned = (cells: [number, number][], n: number) => {
  let out = cells;
  for (let i = 0; i < n; i++) out = out.map(([x, y]) => [-y, x]);
  return out;
};
export class Blocks implements Game2D {
  w = 560;
  h = rows * U + 24;
  score = 0;
  level = 1;
  over = false;
  lines = 0;
  cues: Cue[] = [];
  grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(-1));
  kind = 0;
  next: number;
  turn = 0;
  x = 0;
  y = 0;
  private fall = 0;
  private hold = 0;
  private rest = 0;
  private bag: number[] = [];
  private sparks = new Sparks();
  /** Rows being cleared and how long the flash has left. */
  private flash: { rows: number[]; left: number } | null = null;
  private shake = 0;
  private combo = 0;
  constructor(private rng: () => number = Math.random) {
    this.next = this.draft();
    this.spawn();
  }
  /** Every piece comes round once before any repeats. The awkward cross waits for level three. */
  private draft() {
    if (!this.bag.length) {
      this.bag = pieces.map((_, i) => i).filter((i) => i !== 8 || this.level > 2);
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop()!;
  }
  private spawn() {
    this.kind = this.next;
    this.next = this.draft();
    this.turn = 0;
    this.x = Math.floor(cols / 2);
    this.y = this.kind === 8 ? 1 : 0;
    this.rest = 0;
    if (!this.fits(this.x, this.y, 0)) {
      this.over = true;
      this.cues.push('lose');
    }
  }
  cells(x = this.x, y = this.y, turn = this.turn) {
    return turned(pieces[this.kind].cells, turn).map(([a, b]) => [a + x, b + y] as const);
  }
  fits(x: number, y: number, turn: number) {
    return this.cells(x, y, turn).every(([a, b]) => a >= 0 && a < cols && b < rows && (b < 0 || this.grid[b][a] < 0));
  }
  private shift(d: number) {
    if (!this.fits(this.x + d, this.y, this.turn)) return false;
    this.x += d;
    this.rest = 0;
    this.cues.push('move');
    return true;
  }
  rotate() {
    const t = (this.turn + 1) % 4;
    // Nudge off a wall or the floor instead of refusing the turn.
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]])
      if (this.fits(this.x + dx, this.y + dy, t)) {
        this.x += dx;
        this.y += dy;
        this.turn = t;
        this.rest = 0;
        this.cues.push('turn');
        return;
      }
  }
  floor() {
    let y = this.y;
    while (this.fits(this.x, y + 1, this.turn)) y++;
    return y;
  }
  drop() {
    const y = this.floor();
    this.score += (y - this.y) * 2;
    this.y = y;
    this.shake = 0.16;
    this.cues.push('drop');
    this.lock();
  }
  private lock() {
    for (const [a, b] of this.cells()) {
      if (b < 0) {
        this.over = true;
        this.cues.push('lose');
        return;
      }
      this.grid[b][a] = this.kind;
      this.sparks.burst(a * U + U / 2 + 12, b * U + U + 10, pieces[this.kind].color, 2, 80);
    }
    const full = this.grid.flatMap((r, i) => (r.every((v) => v >= 0) ? [i] : []));
    if (!full.length) {
      this.combo = 0;
      this.spawn();
      return;
    }
    this.combo++;
    this.lines += full.length;
    this.score += [0, 100, 260, 480, 800, 1200][full.length] * this.level + (this.combo - 1) * 50;
    this.flash = { rows: full, left: 0.34 };
    this.cues.push(full.length > 2 ? 'big' : 'line');
    for (const r of full) for (let c = 0; c < cols; c++) this.sparks.burst(c * U + U / 2 + 12, r * U + U / 2 + 12, pieces[this.grid[r][c]].color, 4);
    const lv = 1 + Math.floor(this.lines / 7);
    if (lv > this.level) {
      this.level = lv;
      this.cues.push('level');
    }
  }
  pace() {
    return Math.max(0.09, 0.78 * 0.84 ** (this.level - 1));
  }
  update(dt: number, k: Input) {
    this.sparks.update(dt);
    this.shake = Math.max(0, this.shake - dt);
    if (this.over) return;
    if (this.flash) {
      this.flash.left -= dt;
      if (this.flash.left <= 0) {
        const gone = this.flash.rows;
        this.grid = this.grid.filter((_, i) => !gone.includes(i));
        while (this.grid.length < rows) this.grid.unshift(Array(cols).fill(-1));
        this.flash = null;
        this.spawn();
      }
      return;
    }
    if (k.tap.has('up')) this.rotate();
    if (k.tap.has('left')) {
      this.shift(-1);
      this.hold = -0.2;
    }
    if (k.tap.has('right')) {
      this.shift(1);
      this.hold = -0.2;
    }
    if (k.left !== k.right) {
      this.hold += dt;
      while (this.hold > 0.055) {
        this.hold -= 0.055;
        this.shift(k.left ? -1 : 1);
      }
    }
    if (k.tap.has('a')) return this.drop();
    this.fall += dt;
    const every = k.down ? 0.045 : this.pace();
    while (this.fall > every) {
      this.fall -= every;
      if (this.fits(this.x, this.y + 1, this.turn)) {
        this.y++;
        if (k.down) this.score++;
      }
    }
    // A moment to slide the piece once it touches down.
    if (!this.fits(this.x, this.y + 1, this.turn)) {
      this.rest += dt;
      if (this.rest > 0.42) this.lock();
    }
  }
  private stone(c: CanvasRenderingContext2D, x: number, y: number, kind: number, size = U, alpha = 1) {
    const p = pieces[kind];
    c.globalAlpha = alpha;
    c.fillStyle = p.dark;
    round(c, x + 1, y + 1, size - 2, size - 2, size * 0.22);
    c.fill();
    const g = c.createLinearGradient(0, y, 0, y + size);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.16, p.color);
    g.addColorStop(1, p.color);
    c.fillStyle = g;
    round(c, x + 2, y + 1.5, size - 4, size - 8, size * 0.2);
    c.fill();
    // Carved mark: leaf, sun, cross or wave
    c.strokeStyle = p.dark;
    c.globalAlpha = alpha * 0.55;
    c.lineWidth = size * 0.065;
    c.lineCap = 'round';
    const m = x + size / 2,
      n = y + size / 2 - 2,
      s = size * 0.19;
    c.beginPath();
    if (p.mark === 0) {
      c.moveTo(m - s, n + s);
      c.quadraticCurveTo(m - s, n - s, m + s, n - s);
      c.quadraticCurveTo(m + s, n + s, m - s, n + s);
    } else if (p.mark === 1) c.arc(m, n, s * 0.9, 0, 7);
    else if (p.mark === 2) {
      c.moveTo(m - s, n);
      c.lineTo(m + s, n);
      c.moveTo(m, n - s);
      c.lineTo(m, n + s);
    } else {
      c.moveTo(m - s * 1.2, n);
      c.quadraticCurveTo(m - s * 0.6, n - s, m, n);
      c.quadraticCurveTo(m + s * 0.6, n + s, m + s * 1.2, n);
    }
    c.stroke();
    c.globalAlpha = 1;
  }
  draw(c: CanvasRenderingContext2D, t: number) {
    const bg = c.createLinearGradient(0, 0, 0, this.h);
    bg.addColorStop(0, '#3a2a63');
    bg.addColorStop(1, '#17324b');
    c.fillStyle = bg;
    c.fillRect(0, 0, this.w, this.h);
    c.save();
    if (this.shake) c.translate(0, Math.sin(this.shake * 90) * this.shake * 22);
    const W = cols * U;
    c.translate(12, 12);
    c.fillStyle = '#0d1c30';
    round(c, -6, -6, W + 12, rows * U + 12, 14);
    c.fill();
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        c.fillStyle = (x + y) % 2 ? '#14273f' : '#182d48';
        round(c, x * U + 1, y * U + 1, U - 2, U - 2, 7);
        c.fill();
        if (this.grid[y][x] >= 0) this.stone(c, x * U, y * U, this.grid[y][x]);
      }
    if (this.flash) {
      c.fillStyle = '#fffbe0';
      c.globalAlpha = Math.abs(Math.sin(this.flash.left * 18));
      for (const r of this.flash.rows) c.fillRect(0, r * U, W, U);
      c.globalAlpha = 1;
    } else if (!this.over) {
      const low = this.floor();
      for (const [a, b] of this.cells(this.x, low)) if (b >= 0) this.stone(c, a * U, b * U, this.kind, U, 0.22);
      const slip = this.fits(this.x, this.y + 1, this.turn) ? 0 : Math.sin(t * 16) * 0.6;
      for (const [a, b] of this.cells()) if (b >= 0) this.stone(c, a * U, b * U + slip, this.kind);
    }
    c.translate(-12, -12);
    this.sparks.draw(c);
    c.restore();
    // Side panel with the next piece
    const X = W + 34;
    c.fillStyle = '#ffffff14';
    round(c, X, 12, this.w - X - 12, 150, 16);
    c.fill();
    const next = pieces[this.next].cells;
    const mx = (Math.min(...next.map((q) => q[0])) + Math.max(...next.map((q) => q[0]))) / 2,
      my = (Math.min(...next.map((q) => q[1])) + Math.max(...next.map((q) => q[1]))) / 2;
    for (const [a, b] of next) this.stone(c, X + (this.w - X - 12) / 2 + (a - mx) * 32 - 16, 87 + (b - my) * 32 - 16, this.next, 32);
  }
}
