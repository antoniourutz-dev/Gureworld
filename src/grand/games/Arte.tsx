import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { AudioManager } from '../../systems/AudioManager';
import { artePiece, blank, finished, given, grid, matched, paintCell, paints, spoiled } from '../logic/arte';
import { tx, type Text } from '../logic/util';
import { burst, cheer, Deck, FloorText, Label, Model, oops, useLanding, useLater, type GameProps } from '../Kit';
import { openStage } from '../stage';
import { show } from '../store';

const size = 1.72;
const at = (i: number) => [((i % grid) - 3.5) * size, (Math.floor(i / grid) - 3.5) * size] as const;
const names: Record<number, Text> = {
  1: tx('Rojo', 'Gorria', 'Red'),
  2: tx('Amarillo', 'Horia', 'Yellow'),
  4: tx('Azul', 'Urdina', 'Blue'),
  3: tx('Naranja', 'Laranja', 'Orange'),
  5: tx('Morado', 'Morea', 'Purple'),
  6: tx('Verde', 'Berdea', 'Green'),
  7: tx('Marrón', 'Marroia', 'Brown'),
  8: tx('Agua', 'Ura', 'Water'),
};
const buckets = [
  { id: 1, x: -9, z: 0 },
  { id: 2, x: 0, z: 9 },
  { id: 4, x: 9, z: 0 },
  { id: 8, x: 0, z: -9 },
];
const pieces = 3;
/** Paint with your feet: finish the other half of a symmetric picture. */
export function Arte({ rt, level, round }: GameProps) {
  const [n, setN] = useState(0);
  const [piece, setPiece] = useState(() => artePiece(level, Math.random));
  const [cells, setCells] = useState(() => blank(piece));
  const [brush, setBrush] = useState(0);
  const landed = useLanding(rt);
  const later = useLater();
  const busy = useRef(false);
  const live = useRef({ cells, brush });
  live.current = { cells, brush };
  const colour = (b: number) => (b === 8 ? '#8fe0f5' : paints[b]);
  const total = piece.target.filter((c, i) => c && !given(i)).length;
  /** Squares that only water can fix. The picture cannot be finished while one is left. */
  const bad = (c: number, i: number) => !given(i) && spoiled(c, piece.target[i]);
  const dirty = cells.filter(bad).length;
  useEffect(() => openStage({ rim: 11.3, spawn: [0, 7.2], lift: 3 }), []);
  useEffect(() => {
    const b = brush ? round.t(names[brush]) : '—';
    show({
      prompt: dirty
        ? round.t(
            brush === 8
              ? tx('Salta en las casillas con una equis para lavarlas', 'Egin salto ikurra duten laukietan garbitzeko', 'Jump on the squares with a cross to wash them')
              : tx('Hay pintura de más: coge agua y lava las casillas con una equis', 'Margo gehiegi dago: hartu ura eta garbitu ikurra duten laukiak', 'There is extra paint: fetch water and wash the squares with a cross'),
          )
        : brush
        ? round.t(piece.turn === 'mirror' ? tx('Salta para pintar el reflejo', 'Egin salto isla margotzeko', 'Jump to paint the reflection') : tx('Salta para pintar el dibujo girado media vuelta', 'Egin salto marrazkia bira erdi eginda margotzeko', 'Jump to paint the picture turned half way round'))
        : round.t(tx('Moja los pies en un cubo de pintura', 'Busti oinak pintura-ontzi batean', 'Dip your feet in a paint bucket')),
      step: n,
      total: pieces,
      row: [{ label: b, color: brush ? colour(brush) : '#7b8794', on: !!brush }, { label: `${matched(piece, cells)}/${total}`, color: '#e0568f', on: true }, ...(dirty ? [{ label: `✗ ${dirty}`, color: '#1c8aa8', on: true }] : [])],
    });
  }, [brush, cells, piece]);
  useFrame(() => {
    const p = rt.current.playerPos,
      now = live.current;
    const b = buckets.find((k) => Math.hypot(k.x - p.x, k.z - p.z) < 1.5);
    if (b && now.brush !== b.id) {
      setBrush(b.id);
      AudioManager.playBouncePad();
      burst(rt, b.x, b.z, colour(b.id), 'bounce');
    }
    if (!landed() || !now.brush || busy.current) return;
    const cx = Math.round(p.x / size + 3.5),
      cz = Math.round(p.z / size + 3.5);
    if (cx < 0 || cz < 0 || cx >= grid || cz >= grid) return;
    const i = cz * grid + cx;
    if (given(i)) {
      if (now.brush !== 8) round.note(false, round.t(tx('Esa mitad ya está hecha. Pinta en la derecha.', 'Erdi hori eginda dago. Margotu eskuinean.', 'That half is done. Paint on the right.')));
      return;
    }
    const was = now.cells[i],
      next = paintCell(was, now.brush);
    if (next === was) return;
    const all = now.cells.map((c, k) => (k === i ? next : c));
    setCells(all);
    burst(rt, ...at(i), colour(now.brush), 'bounce', 0.2);
    if (now.brush === 8) return AudioManager.playUiClick();
    if (spoiled(next, piece.target[i])) {
      if (spoiled(was, piece.target[i])) return;
      oops();
      const t = piece.target[i];
      round.bad(
        t ? 'mix' + t : piece.turn,
        t
          ? round.t(tx(`Aquí va ${names[t].es.toLowerCase()}. Límpialo con agua y prueba otra mezcla.`, `Hemen ${names[t].eu.toLowerCase()} behar da. Garbitu urarekin eta saiatu berriro.`, `This one should be ${names[t].en.toLowerCase()}. Wash it with water and try again.`))
          : piece.turn === 'mirror'
            ? round.t(tx('Esa casilla va en blanco. Cuenta a qué distancia del eje está cada color.', 'Lauki hori zuria da. Zenbatu kolore bakoitza ardatzetik zer distantziara dagoen.', 'That square stays white. Count how far each colour is from the axis.'))
            : round.t(tx('Esa casilla va en blanco. En media vuelta, lo de arriba pasa abajo y al otro lado.', 'Lauki hori zuria da. Bira erdian, goikoa behera doa eta beste aldera.', 'That square stays white. In a half turn, the top goes to the bottom on the other side.')),
      );
      return;
    }
    if (next === piece.target[i]) {
      AudioManager.playPianoNote(392 * 1.12 ** matched(piece, all), 0.75, 0.3, 'crystal');
      if (next in names && ![1, 2, 4].includes(next)) round.note(true, `${round.t(names[was])} + ${round.t(names[now.brush])} = ${round.t(names[next])}`);
    }
    if (!finished(piece, all)) return;
    busy.current = true;
    round.good(piece.turn);
    cheer(rt, true);
    for (const [x, z] of [[-4, -4], [4, -4], [4, 4], [-4, 4]]) burst(rt, x, z, paints[1 + ((x + z + 8) % 6)], 'star', 1);
    later(2.4, () => {
      if (n + 1 === pieces) return round.end();
      const p2 = artePiece(level, Math.random);
      setPiece(p2);
      setCells(blank(p2));
      busy.current = false;
      setN(n + 1);
    });
  });
  return (
    <>
      <Deck id="arte" />
      <mesh position-y={0.02} receiveShadow>
        <boxGeometry args={[grid * size + 0.3, 0.06, grid * size + 0.3]} />
        <meshStandardMaterial color="#5a3a4c" />
      </mesh>
      {cells.map((c, i) => {
        const [x, z] = at(i);
        return (
          <mesh key={i} position={[x, 0.07, z]} receiveShadow>
            <boxGeometry args={[size - 0.1, 0.07, size - 0.1]} />
            <meshStandardMaterial color={c ? paints[c] : given(i) ? '#e9dccb' : '#fffaf0'} roughness={c ? 0.3 : 0.75} />
            {bad(c, i) && <FloorText text="✗" size={1.3} fg="#17324b" y={0.05} />}
          </mesh>
        );
      })}
      {piece.turn === 'mirror' ? (
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.12, 0.05, grid * size + 0.3]} />
          <meshBasicMaterial color="#e0568f" />
        </mesh>
      ) : (
        <mesh position={[0, 0.16, 0]} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[0.42, 0.09, 8, 28, Math.PI * 1.6]} />
          <meshBasicMaterial color="#e0568f" />
        </mesh>
      )}
      {buckets.map((b) => (
        <group key={b.id} position={[b.x, 0, b.z]}>
          <Model id="bucket" />
          <mesh position-y={1.12} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.6, 28]} />
            <meshStandardMaterial color={colour(b.id)} roughness={0.15} />
          </mesh>
          <Label text={round.t(names[b.id])} position-y={2.1} bg={b.id === 2 ? '#b98500' : b.id === 8 ? '#1c8aa8' : colour(b.id)} />
        </group>
      ))}
    </>
  );
}
export const arteHow = tx(
  'La mitad izquierda ya está pintada. Moja los pies en un cubo y salta en las casillas para completar la otra mitad.',
  'Ezkerreko erdia margotuta dago. Busti oinak ontzi batean eta egin salto laukietan beste erdia osatzeko.',
  'The left half is already painted. Dip your feet in a bucket and jump on the squares to complete the other half.',
);
