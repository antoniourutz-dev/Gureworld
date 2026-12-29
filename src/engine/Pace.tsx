import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { judge, type Beat } from './judge';

/** Keeps the game smooth: first it draws fewer pixels, and only then takes effects away. When there is room, the pixels come back. */
export function Pace({ res, setRes, onSlow }: { res: number; setRes: (n: number) => void; onSlow: () => void }) {
  const s = useRef<Beat>({ wait: 3.5, n: 0, sum: 0, easy: 0, ceiling: 1 });
  useFrame((_, dt) => {
    const out = judge(s.current, dt, res);
    if (out === 'slow') onSlow();
    else if (out !== null) setRes(out);
  });
  return null;
}
