export interface Input {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  /** Set for one frame when pressed. */
  tap: Set<'left' | 'right' | 'up' | 'down' | 'a'>;
  /** Pointer across the board, 0 to 1, or null when it is not in use. */
  px: number | null;
}
export const newInput = (): Input => ({ left: false, right: false, up: false, down: false, tap: new Set(), px: null });
export type Cue = 'move' | 'turn' | 'drop' | 'line' | 'big' | 'hit' | 'coin' | 'lose' | 'spring' | 'level';
/** A two-dimensional game: rules in `update`, picture in `draw`. */
export interface Game2D {
  readonly w: number;
  readonly h: number;
  score: number;
  over: boolean;
  level: number;
  lives?: number;
  cues: Cue[];
  update(dt: number, input: Input): void;
  draw(c: CanvasRenderingContext2D, t: number): void;
}
export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
export class Sparks {
  list: Spark[] = [];
  burst(x: number, y: number, color: string, n = 10, force = 190) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283,
        v = force * (0.35 + Math.random() * 0.75);
      this.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - force * 0.4, life: 0.55 + Math.random() * 0.35, color, size: 2.5 + Math.random() * 4 });
    }
    if (this.list.length > 260) this.list.splice(0, this.list.length - 260);
  }
  update(dt: number) {
    for (const s of this.list) {
      s.life -= dt;
      s.vy += 620 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.list = this.list.filter((s) => s.life > 0);
  }
  draw(c: CanvasRenderingContext2D) {
    for (const s of this.list) {
      c.globalAlpha = Math.min(1, s.life * 2.4);
      c.fillStyle = s.color;
      c.beginPath();
      c.arc(s.x, s.y, s.size, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
}
export function round(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
