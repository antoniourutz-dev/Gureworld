import { useEffect, useMemo } from 'react';
import * as T from 'three';
import { clear, glow, mat, type Kind } from '../../denbora/scene/stuff';
import { Parts, type P3 } from '../../world/shapes';

export { Parts, type P3 };
export type S = Parts<string>;
/** Materials are written where they are used: 'wood:#8a5a34', 'glow:#ffe9a8', 'clear'. */
const veils = new Map<string, T.Material>();
export function stuff(name: string): T.Material {
  if (name === 'clear') return clear;
  const [kind, color] = name.split(':');
  if (kind === 'glow') return glow(color);
  if (kind === 'veil') {
    let m = veils.get(color);
    if (!m) veils.set(color, (m = new T.MeshStandardMaterial({ color, transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false })));
    return m;
  }
  return mat(kind as Kind, color);
}
export function useParts(f: (p: S) => void, deps: unknown[]) {
  const made = useMemo(() => {
    const p: S = new Parts<string>();
    f(p);
    return p.done();
  }, deps);
  useEffect(() => () => made.forEach((x) => x.g.dispose()), [made]);
  return made;
}
export function Draw({ of, still = false }: { of: ReturnType<S['done']>; still?: boolean }) {
  return (
    <>
      {of.map(({ m, g }) => {
        const k = stuff(m),
          solid = !k.transparent && !still && !m.startsWith('glow');
        return <mesh key={m} geometry={g} material={k} castShadow={solid} receiveShadow={!k.transparent} dispose={null} />;
      })}
    </>
  );
}
/** Puts a piece, drawn around the origin and facing +z, somewhere else. */
export function put(p: S, x: number, y: number, z: number, yaw: number, f: (q: S) => void, size = 1) {
  const q: S = new Parts<string>();
  f(q);
  for (const { m, g } of q.done()) {
    p.add(m, g, [x, y, z], [0, yaw, 0], size);
    g.dispose();
  }
  return p;
}
