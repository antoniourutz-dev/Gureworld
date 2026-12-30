import { useEffect, useMemo } from 'react';
import { groundAt, villageIds } from '../land';
import { fieldGeometry, shoreGeometry, townGeometry } from './buildings';
import { stuffMaterial } from './kit';

export function Buildings() {
  const g = useMemo(() => [...villageIds.map((id) => townGeometry(id, groundAt)), fieldGeometry(groundAt), shoreGeometry(groundAt)], []);
  useEffect(() => () => g.forEach((x) => x.dispose()), [g]);
  const m = stuffMaterial();
  return (
    <>
      {g.map((x, i) => (
        <mesh key={i} geometry={x} material={m} castShadow receiveShadow />
      ))}
    </>
  );
}
