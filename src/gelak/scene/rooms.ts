import type { GelaId } from '../plan';
import { put, type S } from './build';
import { arched, awning, bed, bench, bunting, casks, column, counter, crates, desk, drape, fireplace, gears, globe, hanging, ivy, ladder, lamp, lens, mill, ovens, picture, pipes, plant, press, reactorCore, reeds, round, rug, sacks, sconce, sea, seats, sheets, shelf, skeleton, telescope, train, tun, wardrobe, windowed } from './props';

export interface RoomLook {
  floor: string;
  wall: string;
  trim: string;
  /** Light from above and below, how strong, and the colour and strength of the sun. */
  up: string;
  down: string;
  air: number;
  sun: string;
  power: number;
  back: string;
  build: (r: Place) => void;
}
type Q = (p: S) => void;
/** Where things go: along the back wall, on the left, on the right, or anywhere. */
export interface Place {
  n: (x: number, f: Q) => void;
  w: (z: number, f: Q) => void;
  e: (z: number, f: Q) => void;
  at: (x: number, z: number, f: Q, yaw?: number, y?: number) => void;
}
export const placeIn = (p: S, w: number, d: number): Place => ({
  n: (x, f) => void put(p, x, 0, -d + 0.02, 0, f),
  w: (z, f) => void put(p, -w + 0.02, 0, z, Math.PI / 2, f),
  e: (z, f) => void put(p, w - 0.02, 0, z, -Math.PI / 2, f),
  at: (x, z, f, yaw = 0, y = 0) => void put(p, x, y, z, yaw, f),
});
const day = { up: '#f4fbff', down: '#c8ad90', air: 1.65, sun: '#fff0d2', power: 2.5, back: '#9fcfe8' };
const warm = { up: '#fff3e2', down: '#b8947a', air: 1.75, sun: '#ffe2b4', power: 2.5, back: '#4a3a38' };
const night = { up: '#d5dcff', down: '#7a76a4', air: 2.1, sun: '#cdd8ff', power: 1.9, back: '#0c1232' };
const flags = ['#d8432f', '#f0b63a', '#2f8a5a', '#2f6fd0', '#f6f0e0'];
const paint = (...c: string[]): [string, number, number, number][] => c.map((x, i) => [x, Math.sin(i * 2.3) * 0.55, Math.cos(i * 1.7) * 0.5, 0.13 + (i % 3) * 0.05]);

export const rooms: Record<GelaId, RoomLook[]> = {
  ku: [
    { ...day, floor: 'tiles:#d9b98a', wall: 'plaster:#f2dfb8', trim: 'wood:#8a5a34', build: (r) => {
      r.n(-4.9, awning(3.2, '#d8432f', '#fff4e0')); r.n(-4.9, counter(2.8, 'wood:#a5743f', 'wood:#7a5030', 'bread')); r.n(-0.6, awning(3.4, '#2f8a5a', '#fff4e0')); r.n(-1.3, crates(['#e8852c', '#f0c93a', '#6fa83a'])); r.n(0.5, crates(['#d5342c', '#8a3a6a', '#f0c93a']));
      r.w(-2.6, crates(['#6fa83a', '#d5342c', '#e8852c'])); r.w(0.2, windowed(1.7, 2, '#cdeeff')); r.w(0.2, sacks); r.w(3, casks(2)); r.e(-1.8, shelf(2.2, ['jars', 'bread', 'bottles', 'plates'])); r.e(1, windowed(1.7, 2, '#cdeeff')); r.e(1, plant()); r.e(3.4, sacks);
      r.at(0, -5.3, bunting(13.5, flags)); r.at(0, 1.6, round(3.6, 'tiles:#efd7a6', 'tiles:#c98f52')); } },
    { ...warm, floor: 'planks:#8a6a4a', wall: 'brick:#b87a5a', trim: 'metal:#4a5058', build: (r) => {
      r.n(-4.6, gears); r.n(-0.9, windowed(2.6, 1.8, '#ffe2b0', 'metal:#3c4148', 3.2, [4, 3])); r.n(2.3, windowed(1.5, 1.8, '#ffe2b0', 'metal:#3c4148', 3.2, [2, 3])); r.w(-1.5, pipes(5)); r.w(2.8, crates()); r.e(-2.2, pipes(3.6)); r.e(1.2, gears); r.e(3.6, casks(2));
      for (const x of [-4, 0, 4]) r.at(x, -1.5, hanging('#ffd98a', 0.8)); r.at(0, 1.6, rug(9.5, 3.4, '#4a5a6a', '#d9a83a')); } },
    { ...warm, floor: 'tiles:#c97a56', wall: 'plaster:#f4e7cd', trim: 'wood:#6a4528', build: (r) => {
      r.n(-4.9, ovens); r.n(-1.5, shelf(2, ['plates', 'jars', 'plates', 'jars'])); r.n(1.5, windowed(1.9, 1.8, '#d5f0ff')); r.n(1.5, counter(2.4, 'wood:#5f8a84', 'wood:#a5743f', 'jars')); r.w(-1.4, counter(3, 'wood:#5f8a84', 'wood:#a5743f', 'plates')); r.w(2.4, sacks); r.w(2.4, windowed(1.5, 1.7, '#d5f0ff')); r.e(-1.5, shelf(2.4, ['bottles', 'jars', 'bread', 'plates'])); r.e(1.4, casks(2)); r.e(3.6, plant());
      r.at(0, 1.8, rug(9, 3.4, '#e8c07a', '#a8442c')); for (const x of [-3, 2]) r.at(x, -1, hanging()); } },
    { ...day, floor: 'planks:#a8794a', wall: 'plaster:#cfdcd6', trim: 'wood:#4f3a2a', build: (r) => {
      r.n(-5.6, column('plaster:#efe6d2')); r.n(2.6, column('plaster:#efe6d2')); r.n(-3.3, arched(1.5, 2.6, '#bfe6ff')); r.n(-1.4, arched(1.5, 2.6, '#bfe6ff')); r.n(0.6, arched(1.5, 2.6, '#bfe6ff')); r.w(-2, shelf(2.6, ['books', 'books', 'boxes', 'books'])); r.w(1.4, desk()); r.w(3.9, globe); r.e(-1.8, shelf(2.4, ['books', 'jars', 'books', 'books'])); r.e(1.3, picture(1.8, 1.3, '#f4e7c8', paint('#d8432f', '#2f6fd0', '#f0b63a'))); r.e(1.3, bench(2)); r.e(3.7, plant());
      r.at(-1, -2.6, round(2.6, 'rock:#d8d2c4', 'rock:#a89c86')); r.at(0, 1.7, rug(12, 2.4, '#35586a', '#d9b25a')); } },
    { ...day, floor: 'planks:#7a5a44', wall: 'plaster:#e6ddf0', trim: 'wood:#3f3a5a', build: (r) => {
      r.w(-2.2, shelf(2.4, ['books', 'boxes', 'mail', 'books'], 'wood:#4f4468')); r.w(1, arched(1.8, 2.6, '#ffe9c4')); r.w(1, desk('mail')); r.w(3.8, lamp()); r.e(-2, shelf(2.2, ['mail', 'books', 'boxes', 'mail'], 'wood:#4f4468')); r.e(0.9, arched(1.8, 2.6, '#ffe9c4')); r.e(0.9, desk('books')); r.e(3.8, plant('#5f9a7a')); r.n(-6.3, lamp(2.2)); r.at(0, 1.7, rug(8, 2.8, '#4f4f92', '#f0b63a')); } },
    { ...night, floor: 'tiles:#3f4a78', wall: 'plaster:#33407a', trim: 'metal:#c9a04a', build: (r) => {
      r.w(-2.2, telescope); r.w(-2.2, arched(1.9, 2.9, '#1d2f78', 'metal:#c9a04a')); r.w(1.2, shelf(2.4, ['books', 'flasks', 'books', 'boxes'], 'wood:#3a3458')); r.w(3.8, globe); r.e(-2, globe); r.e(-2, arched(1.9, 2.9, '#1d2f78', 'metal:#c9a04a')); r.e(1.3, desk()); r.e(3.7, lamp(2, '#bfe0ff')); r.n(-6.2, column('plaster:#5a68a8')); r.n(3.1, column('plaster:#5a68a8'));
      r.at(0, 1.8, round(3.9, 'cloth:#24306a', 'cloth:#d9b25a')); } },
  ],
  zientzia: [
    { ...day, floor: 'rock:#8fa86a', wall: 'plaster:#cfe8e0', trim: 'wood:#6a7a4a', build: (r) => {
      for (const x of [-5.2, -2.6, 0, 2.3]) r.n(x, arched(1.9, 3, '#c9f2ff', 'metal:#f0f4f4', 1)); r.n(-6.3, reeds); r.n(2.6, reeds); r.w(-2.4, plant('#3f8a4a')); r.w(-1, reeds); r.w(1, windowed(2.4, 2.4, '#c9f2ff', 'metal:#f0f4f4')); r.w(1, bench(2.2, 'wood:#9a7a4a')); r.w(3.4, plant('#5fa050', 'gloss:#3f7fa0')); r.e(-2.6, reeds); r.e(-0.6, plant('#77a83a')); r.e(1.4, windowed(2.4, 2.4, '#c9f2ff', 'metal:#f0f4f4')); r.e(1.4, shelf(1.8, ['jars', 'flasks'])); r.e(3.6, plant());
      r.n(-1.5, ivy(11)); r.at(0, 2, round(3.3, 'tiles:#dfe6c8', 'rock:#a8b08a')); } },
    { ...day, floor: 'tiles:#e4ecec', wall: 'plaster:#d8ecf0', trim: 'wood:#3f7f8a', build: (r) => {
      r.n(-5.9, skeleton); r.n(-3.6, windowed(1.5, 2, '#e6fbff')); r.n(2.4, shelf(1.5, ['flasks', 'books', 'jars', 'flasks'], 'wood:#5f98a0')); r.w(-1.8, counter(3, 'plain:#f2f6f4', 'gloss:#3f7f8a', 'flasks')); r.w(-1.8, picture(1.8, 1.3, '#fbf7ea', paint('#d8434a', '#e59aa4', '#e8c46a', '#4f74c4'), 'wood:#3f7f8a', 2.5)); r.w(2, bed('#5fb0b8')); r.e(-1.8, shelf(2.4, ['books', 'flasks', 'books', 'jars'], 'wood:#5f98a0')); r.e(1.2, desk('flasks')); r.e(3.7, plant());
      r.at(0, 1.9, rug(9, 3, '#8fc8cc', '#f4fbfa')); } },
    { ...night, floor: 'planks:#3a3a5e', wall: 'plaster:#232c63', trim: 'metal:#b9a05a', build: (r) => {
      r.w(-2.3, telescope); r.w(0.6, shelf(2.4, ['books', 'books', 'boxes', 'books'], 'wood:#2f2c50')); r.w(3.2, seats(2, '#7a2f4a')); r.e(-2.2, globe); r.e(0.4, seats(3, '#7a2f4a')); r.e(3.2, lamp(2, '#9fc8ff')); r.n(-6.4, column('plaster:#3f4a8a')); r.n(3.1, column('plaster:#3f4a8a'));
      for (let i = 0; i < 46; i++) r.n(-6.6 + ((i * 7.31) % 9.8), (p) => void p.add(i % 5 ? 'glow:#dfe8ff' : 'glow:#ffe2a0', starDot(i), [0, 1.9 + ((i * 3.77) % 2.9), 0.03])); r.at(0, 1.9, round(3.7, 'cloth:#1c2354', 'cloth:#8a7ad0')); } },
    { ...warm, floor: 'tiles:#4a4058', wall: 'plaster:#6a4f78', trim: 'metal:#d9b25a', back: '#1c1428', build: (r) => {
      for (const x of [-5.6, -3.2, -0.8, 1.6]) r.n(x, picture(1.2, 2.1, '#cfe2ea', [['#eef8fb', -0.3, 0.4, 0.2], ['#eef8fb', 0.3, -0.3, 0.14]], 'metal:#d9b25a', 2.7)); r.w(-2.4, drape(2.4, '#8a2f5a')); r.w(0.6, picture(1.6, 2.2, '#cfe2ea', [['#eef8fb', -0.3, 0.4, 0.24]], 'metal:#d9b25a')); r.w(3, drape(2.2, '#8a2f5a')); r.e(-2.2, drape(2.4, '#8a2f5a')); r.e(0.7, picture(1.6, 2.2, '#cfe2ea', [['#eef8fb', 0.3, 0.4, 0.24]], 'metal:#d9b25a')); r.e(3.1, drape(2.2, '#8a2f5a')); r.e(0.7, bench(2, 'wood:#5a3a4a'));
      for (const z of [-0.9, 2]) (r.w(z, sconce(2.3)), r.e(z, sconce(2.3))); } },
    { ...day, floor: 'tiles:#b8c4cc', wall: 'plaster:#e4e9ee', trim: 'metal:#5a7f9a', build: (r) => {
      r.n(-5.9, reactorCore('#4fd0e0', 3)); r.n(2.7, reactorCore('#f0b63a', 3)); r.w(-2, pipes(4, 'metal:#7f98aa')); r.w(1.6, counter(2.6, 'metal:#8aa0b0', 'gloss:#f2f6f8', 'flasks')); r.w(3.8, plant()); r.e(-2, pipes(3.6, 'metal:#7f98aa')); r.e(1.2, shelf(2.4, ['flasks', 'boxes', 'flasks', 'books'], 'metal:#8aa0b0')); r.e(3.6, lamp(2, '#d5f2ff')); r.at(0, 1.8, round(4.6, 'gloss:#dfe8ee', 'gloss:#4f8fb8')); } },
    { ...warm, floor: 'tiles:#5a636e', wall: 'brick:#7a8490', trim: 'metal:#d98a3a', back: '#161b22', build: (r) => {
      r.n(-6, reactorCore('#ff8a3a', 3.4)); r.n(2.8, reactorCore('#5fe08a', 3.4)); r.n(-1.6, pipes(6.4, 'metal:#c98a4a')); r.w(-2, pipes(4.4, 'metal:#c98a4a')); r.w(2.4, reactorCore('#5fb8ff', 3)); r.e(-2, pipes(3.8, 'metal:#c98a4a')); r.e(1.4, counter(2.6, 'metal:#58626c', 'gloss:#d98a3a', 'flasks')); r.e(3.7, casks(1)); r.at(0, 1.7, rug(12.4, 2.6, '#38424c', '#f0b63a')); } },
  ],
  bira: [
    { ...warm, floor: 'tiles:#a8684a', wall: 'plaster:#f4ead6', trim: 'wood:#5a3a22', build: (r) => {
      r.n(-5, fireplace); r.n(-2, shelf(1.9, ['plates', 'plates', 'jars', 'jars'], 'wood:#5a3a22')); r.n(1, windowed(1.9, 1.8, '#d6f0dc', 'wood:#3f6f4a')); r.n(1, counter(2.6, 'wood:#7a5030', 'rock:#c8c0b0', 'jars')); r.w(-1.6, bench(2.6, 'wood:#5a3a22')); r.w(-1.6, picture(1.6, 1.1, '#cfe3c0', paint('#3f7a4a', '#8fb86a', '#d8432f'), 'wood:#5a3a22')); r.w(1.6, windowed(1.7, 1.7, '#d6f0dc', 'wood:#3f6f4a')); r.w(2.4, sacks); r.e(-1.6, shelf(2.4, ['bread', 'jars', 'bottles', 'plates'], 'wood:#5a3a22')); r.e(1.2, casks(2)); r.e(3.6, plant());
      r.at(0, 1.8, rug(9, 3.2, '#3f7a52', '#f0e2c0')); for (const x of [-3, 2]) r.at(x, -1, hanging()); } },
    { ...day, floor: 'planks:#8f6a48', wall: 'planks:#b98f62', trim: 'wood:#5a3a22', build: (r) => {
      r.n(-5.4, wardrobe()); r.n(1.8, windowed(1.5, 1.5, '#d9f2ff', 'wood:#5a3a22', 3)); r.n(-1.7, windowed(1.7, 1.5, '#d9f2ff', 'wood:#5a3a22', 3.1)); r.w(-2.2, ladder()); r.w(0, crates()); r.w(2.6, shelf(2, ['hats', 'boxes', 'books'])); r.e(-2, shelf(2, ['boxes', 'hats', 'boxes'])); r.e(0.8, globe); r.e(3.1, bed('#b8452f')); r.at(0, 2, rug(8.5, 3, '#a8442c', '#e8cf9a')); } },
    { ...warm, floor: 'planks:#6a4a34', wall: 'rock:#b8ac98', trim: 'wood:#4a2f1e', build: (r) => {
      r.n(-5.8, sconce()); r.n(2.9, sconce()); r.w(-1.8, gears); r.w(2, ladder()); r.w(3.8, casks(1)); r.e(-1.6, gears); r.e(1.6, windowed(1.5, 2, '#ffe6b4', 'wood:#4a2f1e')); r.e(3, crates()); r.at(0, 1.8, round(3.3, 'planks:#8f6a48', 'metal:#b98f42')); } },
    { ...warm, floor: 'rock:#9a8a74', wall: 'rock:#c4b69c', trim: 'wood:#5a3a22', build: (r) => {
      r.n(3.0, sconce()); r.n(-6.2, sconce()); r.w(-2.2, mill); r.w(2.4, tun); r.e(-1.6, tun); r.e(0.9, tun); r.e(3.5, crates(['#c73a2c', '#a9b83c', '#c73a2c'])); for (const x of [-3.6, 0, 3.6]) r.at(x, -1.2, hanging('#ffcf7a', 0.9)); r.at(0, 1.2, round(3, 'rock:#b5a68c', 'rock:#85775f')); } },
    { ...warm, floor: 'planks:#7f5f42', wall: 'plaster:#e9dcc0', trim: 'wood:#4f3524', build: (r) => {
      r.w(-1.8, press()); r.w(1.8, shelf(2.4, ['mail', 'books', 'mail', 'boxes'])); r.w(3.9, lamp()); r.e(-1.6, shelf(2.4, ['books', 'mail', 'books', 'mail'])); r.e(1.3, desk('mail')); r.e(1.3, windowed(1.6, 1.6, '#ffedc8', 'wood:#4f3524', 2.9)); r.e(3.7, sacks); r.n(-6.1, lamp(2.1)); r.at(0, 1.9, rug(9, 3, '#35586a', '#e8cf9a')); } },
    { ...day, floor: 'rock:#b8a88c', wall: 'rock:#d0c2a4', trim: 'wood:#6a3a24', build: (r) => {
      r.n(-6.2, column('rock:#c9b998')); r.n(3.1, column('rock:#c9b998')); r.w(-2, bench(2.6)); r.w(-2, arched(1.7, 2.5, '#bfe6ff', 'rock:#a89878')); r.w(1.4, bench(2.6)); r.w(3.8, plant()); r.e(-2, bench(2.4)); r.e(1.3, arched(1.7, 2.5, '#bfe6ff', 'rock:#a89878')); r.e(1.3, bench(2.6)); r.e(3.8, plant()); r.w(0.2, bunting(11, ['#d8432f', '#f6f0e0', '#2f8a5a'])); r.e(0.2, bunting(11, ['#d8432f', '#f6f0e0', '#2f8a5a'])); r.at(0, 1.6, round(3.9, 'wood:#a5743f', 'wood:#6a4526')); } },
  ],
  french: [
    { ...warm, floor: 'tiles:#e4d6c0', wall: 'plaster:#f3dccb', trim: 'wood:#3f5f9a', build: (r) => {
      r.n(-4.9, ovens); r.n(-1.6, shelf(2, ['bread', 'bread', 'bread', 'bread'], 'wood:#3f5f9a')); r.n(1.5, windowed(2, 2, '#dcefff', 'wood:#3f5f9a')); r.n(1.5, counter(2.5, 'wood:#3f5f9a', 'rock:#f0ece4', 'bread')); r.w(-1.4, counter(3.2, 'wood:#3f5f9a', 'rock:#f0ece4', 'bread')); r.w(-1.4, picture(1.9, 1.2, '#fff4e0', paint('#d8432f', '#c98a45', '#3f5f9a'), 'metal:#c9a04a')); r.w(2.4, windowed(1.7, 2.1, '#dcefff', 'wood:#3f5f9a')); r.w(2.4, sacks); r.e(-1.5, shelf(2.4, ['bread', 'jars', 'bread', 'jars'], 'wood:#3f5f9a')); r.e(1.2, windowed(1.7, 2.1, '#dcefff', 'wood:#3f5f9a')); r.e(1.2, sacks); r.e(3.6, plant());
      r.at(0, 1.8, round(3.4, 'tiles:#f4ecdc', 'tiles:#4f6fa8')); } },
    { ...day, floor: 'planks:#a5754c', wall: 'plaster:#c9d6ee', trim: 'wood:#f0ead8', build: (r) => {
      r.n(-5.3, arched(1.8, 3.1, '#e6f4ff', 'wood:#f4efe2', 0.9)); r.n(-3, drape(0.9, '#3458b8')); r.n(-6.6, drape(0.7, '#3458b8')); r.n(1.9, picture(1.3, 1.6, '#f6e8cf', paint('#d8432f', '#3458b8', '#f0b63a', '#2f8a5a'), 'metal:#d9b25a')); r.w(-0.6, wardrobe('wood:#e6dcc6')); r.w(2.4, bed('#3458b8')); r.e(-2, desk()); r.e(-2, picture(1.5, 1.1, '#dcefff', sea, 'metal:#d9b25a')); r.e(0.9, arched(1.7, 2.7, '#e6f4ff', 'wood:#f4efe2', 0.9)); r.e(3.2, plant()); r.at(0, 2, rug(8.6, 3.2, '#8a2f4a', '#ecd9a8')); r.at(0, -1, hanging('#fff0c8', 1)); } },
    { ...day, floor: 'tiles:#b4b2ac', wall: 'plaster:#e6dcc4', trim: 'metal:#2f5d46', build: (r) => {
      r.w(-1.2, train); r.w(2.8, bench(2.2, 'wood:#7a4f2c')); r.e(-1.8, shelf(2.2, ['boxes', 'boxes', 'hats'])); r.e(1, arched(1.8, 2.8, '#dff2ff', 'metal:#2f5d46')); r.e(1, bench(2.2, 'wood:#7a4f2c')); r.e(3.6, crates()); r.n(-6, column('metal:#2f5d46')); r.n(2.9, column('metal:#2f5d46')); for (const x of [-4, 4]) r.at(x, 0, hanging('#fff2c8', 1)); } },
    { ...warm, floor: 'tiles:#cbb79a', wall: 'brick:#e0b894', trim: 'wood:#7a3a2a', build: (r) => {
      r.w(-2, shelf(2.8, ['cheese', 'cheese', 'cheese', 'cheese'])); r.w(1.4, counter(2.8, 'wood:#7a3a2a', 'rock:#f0ece4', 'cheese')); r.w(3.9, casks(1)); r.e(-1.8, shelf(2.4, ['cheese', 'bottles', 'cheese', 'bottles'])); r.e(1.2, windowed(1.8, 2, '#ffeecb', 'wood:#7a3a2a')); r.e(1.2, counter(2.2, 'wood:#7a3a2a', 'rock:#f0ece4', 'bottles')); r.e(3.7, casks(1)); for (const x of [-3.6, 0, 3.6]) r.at(x, -1.2, hanging('#ffe0a0', 0.9)); } },
    { ...warm, floor: 'planks:#6f5140', wall: 'plaster:#d9dce6', trim: 'wood:#2f3a5a', build: (r) => {
      r.w(-1.8, press('metal:#2f3a5a')); r.w(1.6, sheets(3, 4)); r.w(1.6, counter(2.6, 'wood:#2f3a5a', 'wood:#a5743f', 'mail')); r.w(3.9, lamp()); r.e(-1.6, shelf(2.4, ['mail', 'books', 'mail', 'books'], 'wood:#3f4a6a')); r.e(1.6, arched(1.8, 2.6, '#e6f0ff', 'wood:#2f3a5a')); r.e(1.6, desk('mail')); r.e(3.9, plant()); r.n(-6.1, lamp(2.1)); r.at(0, 1.9, rug(9, 3, '#8a2f3a', '#e6dcc6')); } },
    { ...warm, floor: 'planks:#8a5638', wall: 'plaster:#8a2f3a', trim: 'metal:#d9b25a', back: '#1a0c12', build: theatre('#a8202f', '#3458b8') },
  ],
  english: [
    { ...warm, floor: 'planks:#a5744a', wall: 'planks:#d8e6e6', trim: 'wood:#2f5f7a', build: (r) => {
      r.n(-5, fireplace); r.n(-2, shelf(1.9, ['plates', 'plates', 'jars', 'bottles'], 'wood:#2f5f7a')); r.n(1.1, windowed(1.9, 1.9, '#bfeaff', 'wood:#f6f3ea')); r.n(1.1, counter(2.6, 'wood:#2f5f7a', 'wood:#c99a62', 'plates')); r.w(-1.6, picture(1.9, 1.3, '#cfeaf4', sea, 'wood:#c99a62')); r.w(-1.6, bench(2.4, 'wood:#2f5f7a')); r.w(1.6, windowed(1.7, 1.9, '#bfeaff', 'wood:#f6f3ea')); r.w(2.6, casks(2)); r.e(-1.6, shelf(2.4, ['bottles', 'jars', 'bread', 'plates'], 'wood:#2f5f7a')); r.e(1.2, windowed(1.7, 1.9, '#bfeaff', 'wood:#f6f3ea')); r.e(1.2, crates(['#e8852c', '#f0c93a', '#6fa83a'])); r.e(3.6, sacks);
      r.at(0, 1.8, rug(9, 3.2, '#c8492f', '#f6f0e0')); for (const x of [-3, 2]) r.at(x, -1, hanging()); } },
    { ...warm, floor: 'planks:#7a4f30', wall: 'planks:#8f6038', trim: 'metal:#c9a04a', build: (r) => {
      for (const x of [-5.6, -3.4, -1.2, 1]) r.n(x, windowed(1.7, 1.5, '#a8e0f4', 'metal:#c9a04a', 3.1, [3, 2])); r.w(-2, globe); r.w(0.2, shelf(2.2, ['books', 'boxes', 'books'])); r.w(3, bed('#2f5f7a')); r.e(-2, desk('books')); r.e(-2, picture(1.8, 1.2, '#f0e0ba', paint('#2f7fb8', '#c8492f', '#6fa83a'), 'metal:#c9a04a')); r.e(1.1, telescope); r.e(3.3, casks(1)); r.at(0, 2, rug(8.6, 3.1, '#2f4f6a', '#e0b85a')); } },
    { ...day, floor: 'tiles:#d6dfe0', wall: 'plaster:#f2f2ea', trim: 'gloss:#c8492f', build: (r) => {
      r.w(-1.8, lens); r.w(-1.8, windowed(3.4, 2.4, '#bfeaff', 'metal:#f6f6f0', 2.6, [4, 2])); r.w(2.2, gears); r.e(-1.8, gears); r.e(1.4, windowed(2.6, 2.2, '#bfeaff', 'metal:#f6f6f0', 2.6, [3, 2])); r.e(1.4, bench(2.2, 'wood:#2f5f7a')); r.e(3.7, lamp()); r.at(0, 1.8, round(3.4, 'gloss:#f6f6f0', 'gloss:#c8492f')); } },
    { ...day, floor: 'planks:#96683f', wall: 'plaster:#e8dcc4', trim: 'gloss:#b8322c', build: (r) => {
      r.w(-2, shelf(2.8, ['mail', 'mail', 'mail', 'boxes'], 'wood:#7a3a2a')); r.w(1.4, counter(2.8, 'gloss:#b8322c', 'wood:#c99a62', 'mail')); r.w(3.8, sacks); r.e(-1.8, shelf(2.4, ['boxes', 'mail', 'mail', 'mail'], 'wood:#7a3a2a')); r.e(1.2, windowed(1.8, 2, '#d0ecff', 'gloss:#b8322c')); r.e(1.2, crates()); r.e(3.6, sacks); for (const x of [-3.6, 0, 3.6]) r.at(x, -1.2, hanging('#ffe7b0', 0.9)); r.at(0, 1.2, rug(11, 2.4, '#35586a', '#e8cf9a')); } },
    { ...warm, floor: 'planks:#6a4a34', wall: 'brick:#a87a62', trim: 'metal:#3c4148', build: (r) => {
      r.w(-1.8, press()); r.w(1.6, sheets(3, 4)); r.w(1.6, counter(2.6, 'wood:#5a3a24', 'wood:#a5743f', 'mail')); r.w(3.9, lamp()); r.e(-1.6, shelf(2.4, ['books', 'mail', 'books', 'mail'])); r.e(1.4, windowed(1.9, 2, '#ffeccb', 'metal:#3c4148')); r.e(1.4, desk('mail')); r.e(3.8, casks(1)); r.n(-6.1, lamp(2.1)); r.at(0, 1.9, rug(9, 3, '#2f5f7a', '#f0e2c0')); } },
    { ...warm, floor: 'planks:#7f5234', wall: 'plaster:#2f4f6a', trim: 'metal:#d9b25a', back: '#0c121c', build: theatre('#2f6a5a', '#c8492f') },
  ],
};
/** A stage with its curtains, and seats along the sides. */
function theatre(curtain: string, seat: string): RoomLook['build'] {
  return (r) => {
    r.n(-6, drape(1.9, curtain));
    r.n(2.5, drape(1.5, curtain));
    r.w(-1.6, seats(4, seat));
    r.w(1.8, seats(4, seat));
    r.e(-1.6, seats(4, seat));
    r.e(1.8, seats(4, seat));
    for (const z of [-2.6, 0.1, 2.8]) (r.w(z, sconce(2.5)), r.e(z, sconce(2.5)));
    r.at(-1.7, -4.5, (p) => {
      for (let i = 0; i < 9; i++) p.add('glow:#ffe0a0', starDot(20), [-3.6 + i * 0.9, 0.1, 1.5]);
    });
    r.at(0, 1.9, rug(9.5, 3, curtain, '#d9b25a'));
  };
}
function starDot(i: number) {
  return new SphereGeometry(i === 20 ? 0.09 : 0.018 + (i % 4) * 0.009, 8, 6);
}
import { SphereGeometry } from 'three';
