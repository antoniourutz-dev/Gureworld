import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/** Steps quality down when the device cannot hold about 33 frames per second. */
export function Guard({ onSlow }: { onSlow: () => void }) {
  const s = useRef({ wait: 4, n: 0, sum: 0 });
  useFrame((_, dt) => {
    const q = s.current;
    if (dt > 0.4) return; // tab switch or scene load
    if ((q.wait -= dt) > 0) return;
    q.sum += dt;
    if (++q.n < 100) return;
    if (q.sum / q.n > 0.03) {
      onSlow();
      q.wait = 3;
    }
    q.n = q.sum = 0;
  });
  return null;
}
