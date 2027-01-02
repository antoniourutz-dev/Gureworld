// Draws the pictures of the dressing room. In development, open /wear.html: `go(i)` shows item `i` of `list`, to be saved as public/wear/<id>.webp (160 px).
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { Lights, Model, type Frame } from '../src/hero/Fitting';
import { closet, dressWith } from '../src/systems/closet';
import { heroes } from '../src/systems/heroes';
import type { AvatarCustomization } from '../src/types/world';

const base = { ...heroes[1].avatar, hat: 'none', backpack: 'classic', hoverboardSkin: 'cyan', jacketColor: '#4fb0c6', scarfColor: '#ff8a5c', height: 1 } as AvatarCustomization;
const him = { ...base, ...heroes[3].avatar, hat: 'none', jacketColor: '#4fb0c6', scarfColor: '#ff8a5c' } as AvatarCustomization;
/** New clothes and haircuts are shown on both of them by turns. */
const whose = (g: (typeof closet)[number]) => (/^(hair_(fade|quiff|curtain|sidepart|buzz)|prize_hair_(topcurls|surfer|mullet|samurai|dreads)|cut_(tee|jacket)|w_jacket_(shirt|puffer|bomber|gi)|legs_(shorts|trousers)|w_legs|shoes_sneakers|w_shoes_(runners|skate)|w_hat_(cap_back|headband)|set_(pelotari|mendizale|errugbi|skate|judo|rock|kale_artista|arrantzale))/.test(g.id) ? him : base);
const near: Record<string, Frame> = { outfit: [1.06, 2.3, 0.3], legs: [0.52, 1.2, 0.35], hat: [1.84, 1.2, 0.3], face: [1.68, 0.95, 0.12], hair: [1.62, 1.3, 0.55], extra: [1.5, 1.45, 0.35], back: [1.2, 1.35, 2.6], hand: [1.22, 1.35, -0.6], trail: [0.5, 1.15, 1.1, -0.6], jacket: [1.12, 1.25, 0.25], shoes: [0.3, 0.85, 0.7] };
const own: Record<string, Frame> = { w_hand_balloon: [1.62, 2.1, -0.4], prize_brush: [1.35, 1.35, 2.6], prize_wings: [1.35, 1.6, 2.7], prize_cape: [1.05, 1.7, 2.6], trail_none: [0.9, 2, 1.5, -0.1] };
const list = closet.filter((g) => !g.swatch);
function Page() {
  const [i, set] = useState(0);
  const spin = useRef(0);
  useEffect(() => void Object.assign(window, { list: list.map((g) => g.id), go: set }), []);
  const g = list[i];
  return (
    <Canvas dpr={1} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
      <Lights />
      <Model key={i} avatar={dressWith(whose(g), { ...(g.wear.neck === 'kerchief' ? { cut: 'tee' } : g.wear.shoes || g.shelf === 'legs' ? { cut: g.shelf === 'legs' ? 'tee' : undefined } : {}), ...g.wear } as AvatarCustomization)} shelf={g.shelf} spin={spin} frame={own[g.id] ?? near[g.shelf]} still={g.shelf !== 'trail'} />
    </Canvas>
  );
}
createRoot(document.getElementById('r')!).render(<Page />);
