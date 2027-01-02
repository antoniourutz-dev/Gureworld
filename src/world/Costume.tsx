import * as THREE from 'three';
import type { EraId } from '../denbora/plan';
import { tx, type Text } from '../grand/logic/util';
import { sweep } from './shapes';
import type { Look } from './HeroBody';

/** What the player wears in each place of the past. Their own clothes wait for them at home. */
type Wear = Pick<Look, 'cut' | 'jacketColor' | 'scarfColor' | 'legs' | 'sole' | 'trim' | 'cord'>;
const wear: Record<EraId, { chica: Wear; chico: Wear; name: Text; /** Tall hair is pressed down under these hats. */ covers?: boolean }> = {
  ekain: {
    name: tx('Vistes piel cosida con agujas de hueso y un collar de conchas.', 'Hezurrezko orratzekin jositako larrua eta maskor-lepokoa daramatzazu.', 'You are wearing hide sewn with bone needles and a shell necklace.'),
    chica: { cut: 'dress', jacketColor: '#8a5f3a', scarfColor: '#5f3f26', legs: '#6d4a2e', sole: '#5a3b24', trim: '#4d3320', cord: '#4d3320' },
    chico: { cut: 'tunic', jacketColor: '#7d5433', scarfColor: '#5a3b24', legs: '#6d4a2e', sole: '#5a3b24', trim: '#4d3320', cord: '#4d3320' },
  },
  erroma: {
    name: tx('Vistes túnica y corona de laurel: en Roma era señal de victoria.', 'Tunika eta erramu-koroa daramatzazu: Erroman garaipenaren ikurra zen.', 'You are wearing a tunic and a laurel wreath: in Rome it stood for victory.'),
    chica: { cut: 'gown', jacketColor: '#f6eedc', scarfColor: '#b03a2c', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e' },
    chico: { cut: 'dress', jacketColor: '#f6eedc', scarfColor: '#b03a2c', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e' },
  },
  guanahani: {
    name: tx('Vistes algodón y plumas de loro. Los taínos cultivaban e hilaban algodón.', 'Kotoia eta loro-lumak daramatzazu. Tainoek kotoia landu eta iruten zuten.', 'You are wearing cotton and parrot feathers. The Taíno grew and spun cotton.'),
    chica: { cut: 'dress', jacketColor: '#f1e6ca', scarfColor: '#d8572f', legs: 'skin', sole: 'skin', trim: 'skin', cord: '#c9a36a' },
    chico: { cut: 'dress', jacketColor: '#e9dbb8', scarfColor: '#2f8a7a', legs: 'skin', sole: 'skin', trim: 'skin', cord: '#c9a36a' },
  },
  victoria: {
    name: tx('Vistes como un grumete: camisa ancha para trepar y bonete de lana contra el frío.', 'Mutil-marinel baten jantzia daramazu: igotzeko alkandora zabala eta hotzerako artilezko txanoa.', 'You are dressed as a ship’s boy: a loose shirt for climbing and a wool cap against the cold.'),
    covers: true,
    chica: { cut: 'tunic', jacketColor: '#e0d2ae', scarfColor: '#9a6a3c', legs: '#7a6246', sole: '#4f3626', trim: '#cbbb92' },
    chico: { cut: 'jacket', jacketColor: '#e0d2ae', scarfColor: '#9a6a3c', legs: '#7a6246', sole: '#4f3626', trim: '#cbbb92' },
  },
  harresia: {
    name: tx('Vistes chaqueta cruzada y sombrero de bambú, para el sol y para la lluvia.', 'Jaka gurutzatua eta banbuzko kapela daramatzazu, eguzkirako eta eurirako.', 'You are wearing a crossed jacket and a bamboo hat, for the sun and for the rain.'),
    covers: true,
    chica: { cut: 'coat', jacketColor: '#b5483a', scarfColor: '#e0b44c', legs: '#39404a', sole: '#22252b', trim: '#23262d' },
    chico: { cut: 'coat', jacketColor: '#2f6a86', scarfColor: '#e0b44c', legs: '#39404a', sole: '#22252b', trim: '#23262d' },
  },
  galileo: {
    name: tx('Llevas gorguera: un cuello de tela plegada. Cuanto más grande, más rico parecías.', 'Lepo tolesduna daramazu. Zenbat eta handiagoa, orduan eta aberatsagoa zirudien jendeak.', 'You are wearing a ruff, a collar of folded cloth. The bigger it was, the richer you looked.'),
    covers: true,
    chica: { cut: 'gown', jacketColor: '#6d2f4f', scarfColor: '#d9b25a', legs: '#efe6d4', sole: '#3a2a22', trim: '#cfa850' },
    chico: { cut: 'coat', jacketColor: '#3b3566', scarfColor: '#d9b25a', legs: '#efe6d4', sole: '#3a2a22', trim: '#cfa850' },
  },
  ada: {
    name: tx('Vistes para pasear por Londres: en 1843 casi nadie salía a la calle sin sombrero.', 'Londresen paseatzeko jantzita zaude: 1843an ia inor ez zen kalera kapelarik gabe irteten.', 'You are dressed for a walk in London: in 1843 hardly anyone went out without a hat.'),
    covers: true,
    chica: { cut: 'gown', jacketColor: '#4f86a0', scarfColor: '#f0e3ee', legs: '#f2ebe0', sole: '#2c2320', trim: '#2c2a30' },
    chico: { cut: 'coat', jacketColor: '#3a4456', scarfColor: '#b9a06a', legs: '#8a8478', sole: '#1f1b1a', trim: '#2c2a30' },
  },
  curie: {
    name: tx('Llevas delantal de trabajo. Marie Curie usó en el laboratorio su vestido de boda, azul oscuro.', 'Laneko amantala daramazu. Marie Curiek bere ezkontzako soineko urdin iluna erabili zuen laborategian.', 'You are wearing a work apron. Marie Curie wore her dark blue wedding dress in the laboratory.'),
    covers: true,
    chica: { cut: 'gown', jacketColor: '#55607a', scarfColor: '#dfe4ea', legs: '#2c3038', sole: '#221c1a', trim: '#26282e' },
    chico: { cut: 'coat', jacketColor: '#6a5440', scarfColor: '#dfe4ea', legs: '#3a3a3c', sole: '#221c1a', trim: '#26282e' },
  },
};
export const outfit = (era: EraId) => wear[era].name;
export const covers = (era?: EraId | null) => !!era && !!wear[era].covers;
/** The player, dressed for the time. Face, hair and height stay their own. */
export function dressFor<A extends Look>(avatar: A, era: EraId | null): A {
  if (!era) return avatar;
  return { ...avatar, ...wear[era][avatar.gender === 'chico' ? 'chico' : 'chica'], era, hat: 'none', extra: 'none', face: avatar.face === 'none' ? 'none' : undefined, hand: 'none', print: 'none', trail: 'none', shoes: 'none', bottom: 'trousers', neck: 'none' };
}

const paints = new Map<string, THREE.MeshStandardMaterial>();
const m = (color: string, rough = 0.85, metal = 0) => {
  const k = color + rough + metal;
  let x = paints.get(k);
  if (!x) paints.set(k, (x = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: THREE.DoubleSide })));
  return x;
};
const kept = new Map<string, THREE.BufferGeometry>();
const g = (k: string, f: () => THREE.BufferGeometry) => { let x = kept.get(k); if (!x) kept.set(k, (x = f())); return x; };
type V = [number, number, number];
const M = ({ k, f, c, p, r, s, rough, metal }: { k: string; f: () => THREE.BufferGeometry; c: string; p?: V; r?: V; s?: V | number; rough?: number; metal?: number }) => <mesh geometry={g(k, f)} material={m(c, rough, metal)} position={p} rotation={r} scale={s} castShadow dispose={null} />;
const lathe = (list: [number, number][], n = 40, from = 0) => new THREE.LatheGeometry(list.map(([x, y]) => new THREE.Vector2(x, y)), n, from, Math.PI * 2 - from * 2);
const ball = () => new THREE.SphereGeometry(1, 16, 12);
/** A band that goes round the shoulders and the chest, following an oval. */
const band = (pts: [number, number, number, number, number][]) => () => sweep(pts, 10, 6);

/** Pieces that hang from the chest: collars, sashes, aprons, necklaces. */
export function CostumeChest({ era, chico, tint }: { era: EraId; chico: boolean; tint: string }) {
  if (era === 'ekain' || era === 'guanahani') {
    const sea = era === 'guanahani';
    return (
      <>
        {!sea && Array.from({ length: 78 }, (_, i) => { const row = i % 3, a = (i / 78) * Math.PI * 2 + Math.sin(i * 7.3) * 0.05, q = [0.86, 1, 1.13][row]; return <M key={i} k="tuft" f={() => new THREE.ConeGeometry(0.028, 0.13, 6)} c={['#c79a66', '#a97b4c', '#b98a58'][(i * 5) % 3]} p={[Math.sin(a) * 0.19 * q, 1.345 - row * 0.032, Math.cos(a) * 0.145 * q]} r={[Math.cos(a) * -0.95 + Math.PI, 0, Math.sin(a) * 0.95]} />; })}
        {sea && Array.from({ length: 7 }, (_, i) => <M key={'z' + i} k="zig" f={() => new THREE.OctahedronGeometry(0.026)} c={i % 2 ? '#3fb6a8' : tint} p={[0, 1.15 - i * 0.034, 0.198]} s={[1, 0.8, 0.3]} />)}
        {Array.from({ length: 13 }, (_, i) => { const a = -1.25 + (i / 12) * 2.5; return <M key={i} k="shell" f={ball} c={(sea ? ['#f7efe0', '#d8572f', '#3fb6a8'] : ['#f4ead4', '#e2cfa8', '#c9a878'])[i % 3]} rough={0.4} p={[Math.sin(a) * 0.15, 1.27 - Math.cos(a) * 0.1, 0.13 + Math.cos(a) * 0.085]} s={[0.019, 0.025, 0.014]} />; })}
      </>
    );
  }
  if (era === 'erroma')
    return (
      <>
        <M k="clavus" f={band([[0, 1.335, 0.135, 0.02, 0.006], [0, 1.2, 0.196, 0.02, 0.006], [0, 1.05, 0.2, 0.02, 0.006], [0, 0.93, 0.198, 0.02, 0.006]])} c={tint} />
        {/* A red cloth from the left shoulder to the right hip */}
        <M k="palla" f={band([[0.17, 1.33, -0.11, 0.05, 0.02], [0.2, 1.37, 0.0, 0.06, 0.022], [0.14, 1.26, 0.15, 0.065, 0.02], [0.0, 1.1, 0.2, 0.065, 0.02], [-0.15, 0.95, 0.165, 0.06, 0.02], [-0.235, 0.88, 0.02, 0.055, 0.02], [-0.14, 0.95, -0.15, 0.055, 0.02], [0.04, 1.14, -0.17, 0.055, 0.02], [0.17, 1.33, -0.11, 0.05, 0.02]])} c={tint} />
        <M k="bulla" f={() => new THREE.CylinderGeometry(0.035, 0.035, 0.016, 22)} c="#e2b04a" metal={0.8} rough={0.3} p={[-0.045, 1.2, 0.2]} r={[Math.PI / 2 - 0.1, 0, 0]} />
      </>
    );
  if (era === 'victoria')
    return (
      <>
        <M k="kerchief" f={() => lathe([[0.1, 0.05], [0.135, 0.03], [0.165, -0.02], [0.15, -0.035], [0.1, 0]])} c="#b5322a" p={[0, 1.36, 0]} s={[1, 1, 0.9]} />
        {[-1, 1].map((s) => <M key={s} k="knot" f={() => new THREE.ConeGeometry(0.03, 0.12, 4)} c="#b5322a" p={[s * 0.035, 1.25, 0.18]} r={[0.1, 0, s * 0.35]} s={[1, 1, 0.5]} />)}
        <M k="sash" f={() => lathe([[0.226, -0.05], [0.238, 0], [0.222, 0.05]])} c="#7a4a2a" p={[0, 0.868, 0]} s={[1, 1, 0.84]} />
      </>
    );
  if (era === 'harresia')
    return (
      <>
        <M k="sash2" f={() => lathe([[0.215, -0.05], [0.227, 0], [0.215, 0.05]])} c={tint} p={[0, 0.95, 0]} s={[1, 1, 0.84]} />
        {/* The jacket crosses over to the right side */}
        <M k="cross" f={band([[0.09, 1.38, 0.1, 0.022, 0.012], [0.04, 1.28, 0.19, 0.022, 0.012], [-0.06, 1.12, 0.205, 0.022, 0.012], [-0.15, 0.98, 0.165, 0.022, 0.012]])} c={tint} />
        <M k="cross2" f={band([[-0.09, 1.38, 0.1, 0.022, 0.012], [-0.045, 1.3, 0.175, 0.022, 0.012], [0.0, 1.22, 0.2, 0.018, 0.01]])} c={tint} />
      </>
    );
  if (era === 'galileo')
    return (
      <>
        {Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; return <M key={i} k="pleat" f={() => new THREE.TorusGeometry(0.03, 0.007, 6, 14)} c="#fdfaf2" rough={0.6} p={[Math.sin(a) * 0.17, 1.4, Math.cos(a) * 0.15]} r={[0, a + Math.PI / 2, 0]} s={[1.5, 1, 1]} />; })}
        <M k="ruff" f={() => lathe([[0.09, 0], [0.21, 0.012], [0.21, -0.012], [0.09, -0.008]])} c="#f3eee2" p={[0, 1.4, 0]} s={[1, 1, 0.9]} />
        {[1.24, 1.14, 1.04].map((y, i) => <M key={y} k="stud" f={ball} c="#e2b04a" metal={0.8} rough={0.3} p={[0, y, 0.195 + i * 0.004]} s={0.014} />)}
      </>
    );
  if (era === 'ada')
    return chico ? (
      <>
        <M k="cravat" f={ball} c="#f5efe2" p={[0, 1.3, 0.165]} s={[0.055, 0.06, 0.035]} />
        {[-1, 1].map((s) => <M key={s} k="bowend" f={ball} c="#f5efe2" p={[s * 0.055, 1.345, 0.15]} r={[0, 0, s * 0.3]} s={[0.05, 0.026, 0.022]} />)}
      </>
    ) : (
      <>
        <M k="shawl" f={() => lathe([[0.105, 0.07], [0.2, 0.0], [0.27, -0.12], [0.285, -0.2], [0.27, -0.19], [0.19, -0.02], [0.1, 0.05]])} c={tint} p={[0, 1.33, 0]} s={[1, 1, 0.8]} />
        <M k="brooch" f={ball} c="#e2b04a" metal={0.7} rough={0.3} p={[0, 1.28, 0.19]} s={[0.026, 0.032, 0.014]} />
      </>
    );
  return (
    <>
      {/* Apron: a bib, a skirt and its straps */}
      <M k="bib" f={() => new THREE.CylinderGeometry(0.212, 0.228, 0.32, 16, 1, true, -0.62, 1.24)} c="#f4f5f2" p={[0, 1.1, 0.008]} s={[1, 1, 0.9]} />
      <M k={chico ? 'skirt' : 'skirtlong'} f={() => new THREE.CylinderGeometry(0.235, chico ? 0.29 : 0.355, 0.42, 20, 1, true, -0.95, 1.9)} c="#f4f5f2" p={[0, 0.74, 0.012]} s={[1, 1, 0.9]} />
      <M k="tie" f={() => lathe([[0.222, -0.02], [0.23, 0], [0.222, 0.02]])} c="#e2e5e2" p={[0, 0.945, 0]} s={[1, 1, 0.86]} />
      {[-1, 1].map((s) => <M key={s} k={'strap' + s} f={band([[s * 0.1, 1.24, 0.17, 0.018, 0.006], [s * 0.12, 1.38, 0.06, 0.018, 0.006], [s * 0.11, 1.34, -0.1, 0.018, 0.006], [s * 0.06, 1.0, -0.18, 0.018, 0.006]])} c="#e9ebe7" />)}
    </>
  );
}
const capShape = () => lathe([[0.205, -0.055], [0.235, -0.05], [0.25, -0.03], [0.3, -0.005], [0.318, 0.02], [0.3, 0.045], [0.2, 0.068], [0.1, 0.078], [0, 0.08]]);
const feather = () => sweep([[0, 0, 0, 0.004], [0.02, 0.1, -0.02, 0.026, 0.006], [0.05, 0.2, -0.06, 0.03, 0.006], [0.1, 0.27, -0.12, 0.003]], 8, 6);
/** What goes on the head. */
export function CostumeHead({ era, chico }: { era: EraId; chico: boolean }) {
  switch (era) {
    case 'erroma':
      return (
        <group position={[0, 0.125, -0.018]} rotation-x={-0.16} scale={[1.05, 1, 1.12]}>
          {Array.from({ length: 24 }, (_, i) => { const s = i % 2 ? 1 : -1, a = s * (0.22 + Math.floor(i / 2) * 0.235); return <M key={i} k="laurel" f={ball} c={i % 3 ? '#5d8a3a' : '#7dab4c'} rough={0.5} p={[Math.sin(a) * 0.258, (i % 4 < 2 ? 0.02 : -0.012), Math.cos(a) * 0.262]} r={[0, a + (s * Math.PI) / 2, s * 0.35]} s={[0.05, 0.02, 0.008]} />; })}
          <M k="wreath" f={() => new THREE.TorusGeometry(0.25, 0.009, 7, 40, Math.PI * 1.9)} c="#6a5a34" r={[Math.PI / 2, 0, -Math.PI / 2 + 0.16]} />
        </group>
      );
    case 'guanahani':
      return (
        <group position={[0, 0.1, -0.02]} rotation-x={-0.1} scale={[1.05, 1, 1.13]}>
          <M k="headband" f={() => lathe([[0.252, -0.024], [0.26, 0], [0.252, 0.024]])} c="#d8572f" s={[1, 1, 1.02]} />
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <M key={i} k="bead" f={ball} c={i % 2 ? '#f7efe0' : '#3fb6a8'} p={[Math.sin(a) * 0.262, 0, Math.cos(a) * 0.266]} s={0.013} />; })}
          {[-0.55, -0.25, 0.05].map((a, i) => <group key={a} position={[-0.16 - i * 0.03, 0.01, -0.16 + i * 0.09]} rotation={[-0.25, 0.4, 0.35 + a * 0.3]} scale={1 - i * 0.14}><M k="feather" f={feather} c={['#2f9a4a', '#d8372a', '#f2c230'][i]} /></group>)}
        </group>
      );
    case 'ekain':
      return <M k="thong" f={() => lathe([[0.25, -0.012], [0.256, 0], [0.25, 0.012]])} c="#5a3b24" p={[0, 0.1, -0.02]} r={[-0.1, 0, 0]} s={[1.05, 1, 1.13]} />;
    case 'victoria':
      return (
        <group position={[0, 0.115, -0.012]} rotation-x={-0.16}>
          <M k="bonnet" f={() => lathe([[0.27, -0.005], [0.272, 0.06], [0.245, 0.14], [0.17, 0.2], [0.08, 0.232], [0, 0.24]])} c="#b5322a" />
          <M k="roll" f={() => new THREE.TorusGeometry(0.262, 0.032, 10, 44)} c="#9a2822" r={[Math.PI / 2, 0, 0]} />
        </group>
      );
    case 'harresia':
      return (
        <group position={[0, 0.17, 0]} rotation-x={-0.07}>
          <M k="douli" f={() => lathe([[0.47, -0.03], [0.475, -0.02], [0.3, 0.085], [0.13, 0.2], [0.03, 0.262], [0, 0.265]])} c="#d9b96a" rough={0.95} />
          {[0.43, 0.31, 0.19].map((r, i) => <M key={r} k={'rib' + i} f={() => new THREE.TorusGeometry(r, 0.006, 6, 44)} c="#a8823c" p={[0, [0.012, 0.085, 0.165][i], 0]} r={[Math.PI / 2, 0, 0]} />)}
          {[-1, 1].map((s) => <M key={s} k={'cord' + s} f={() => sweep([[s * 0.24, 0, 0.03, 0.006], [s * 0.225, -0.2, 0.06, 0.006], [s * 0.1, -0.4, 0.13, 0.006], [0, -0.43, 0.15, 0.006]], 6, 5)} c="#7a2f22" />)}
        </group>
      );
    case 'galileo':
      return (
        <group position={[0.02, 0.205, -0.01]} rotation={[0.04, 0, -0.12]}>
          <M k="flatcap" f={capShape} c={chico ? '#3b3566' : '#5a2440'} />
          <group position={[0.22, 0.0, 0.1]} rotation={[-0.75, 0, -0.25]} scale={1.5}><M k="feather" f={feather} c="#f6f1e4" /></group>
        </group>
      );
    case 'ada':
      return chico ? (
        <group position={[0, 0.195, -0.01]} rotation-x={-0.06}>
          <M k="tophat" f={() => lathe([[0.34, 0.012], [0.335, -0.004], [0.24, -0.012], [0.222, 0.02], [0.2, 0.17], [0.222, 0.32], [0.2, 0.335], [0, 0.338]])} c="#20242c" rough={0.45} />
          <M k="ribbon" f={() => lathe([[0.228, 0.012], [0.221, 0.07]])} c="#8a6a3a" />
        </group>
      ) : (
        <group position={[0, 0.03, -0.03]}>
          <M k="poke" f={() => new THREE.SphereGeometry(0.305, 34, 20, 0, Math.PI * 2, 0, Math.PI * 0.56).rotateX(-1.25)} c="#e9d6b0" rough={0.95} />
          <M k="brim" f={() => lathe([[0.282, 0], [0.33, 0.06], [0.385, 0.1], [0.39, 0.094], [0.335, 0.05], [0.288, -0.008]], 40, 1).rotateX(Math.PI / 2 - 1.25 + 0.32)} c="#e0c894" p={[0, 0.02, 0.045]} rough={0.95} />
          {[-1, 1].map((s) => <M key={s} k={'tie' + s} f={() => sweep([[s * 0.265, 0.02, 0.06, 0.02, 0.006], [s * 0.2, -0.18, 0.1, 0.02, 0.006], [s * 0.02, -0.285, 0.15, 0.016, 0.006]], 7, 6)} c="#4f86a0" />)}
          {[0, 1, 2].map((i) => <M key={i} k="rose" f={ball} c={['#e58aa0', '#f6e6ea', '#d86a86'][i]} p={[-0.25 + i * 0.03, 0.17 + i * 0.045, 0.1 - i * 0.03]} s={0.036} />)}
        </group>
      );
    default:
      return chico ? (
        <group position={[0, 0.2, 0]} rotation-x={-0.05}>
          <M k="flatcap" f={capShape} c="#6b5a48" />
          <M k="peak" f={() => new THREE.SphereGeometry(0.19, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)} c="#5a4a3a" p={[0, -0.05, 0.17]} s={[1, 0.18, 0.9]} />
        </group>
      ) : (
        <group position={[0, 0.2, -0.005]} rotation-x={-0.07}>
          <M k="boater" f={() => lathe([[0.38, 0.006], [0.38, -0.008], [0.24, -0.012], [0.226, 0.0], [0.222, 0.105], [0.21, 0.115], [0, 0.118]])} c="#ead9a6" rough={0.95} />
          <M k="boaterband" f={() => lathe([[0.231, 0.004], [0.228, 0.062]])} c="#2f3a52" />
        </group>
      );
  }
}
