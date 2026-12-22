import { stars, type LabBook } from '../labs/progress';
import { experiment } from '../labs/experiments';
import { Disc, Orb, Model, Shadow } from '../labs/Models';
import type { AppLanguage, SceneId, InteractableTarget } from '../types/world';
import { coast } from '../beacon/progress';
import { InteractionSystem, tablePosition } from '../systems/InteractionSystem';
type Click = (target: InteractableTarget) => void;
const navy = '#114066',
  gold = '#ffc538';
export function Bench({
  scene,
  book,
  act,
  lang,
}: {
  lang: AppLanguage;
  scene: SceneId;
  book: LabBook;
  act: Click;
}) {
  const id = coast.find((x) => x === scene);
  if (!id) return null;
  const n = stars(book, id),
    entry = book[id]?.filter((x) => x.wins).at(-1);
  const l = entry ? book[id]!.indexOf(entry) : 0;
  const model = experiment(id, l, Math.max(0, (entry?.wins ?? 1) - 1), lang);
  const saved = entry?.draft;
  const safe =
    saved &&
    saved.length === model.start.length &&
    saved.every((x, j) => x < (model.controls[j].values.length || 4)) &&
    model.test(saved);
  const click = () => {
    const target = InteractionSystem.getInteractablesForScene(scene).find((x) => x.type === 'workbench');
    if (target) act(target);
  };
  return (
    <group
      position={tablePosition}
      onClick={(e) => {
        e.stopPropagation();
        click();
      }}
    >
      <Shadow w={2.25} d={1.91} />
      <Disc p={[0, 0.353, 0]} r={1.3} top={1.73} h={0.68} c={navy} />
      <Disc p={[0, 0.56, 0]} r={1.653} h={0.083} c={gold} />
      <Disc p={[0, 0.715, 0]} r={1.784} h={0.124} c={n === 3 ? '#8cffb6' : '#58b1ba'} />
      <group position-y={0.78} scale={0.492}>
        <Model
          id={id}
          meta={model.meta}
          captions={model.controls[0].values}
          v={safe ? saved : model.start}
          active={-1}
          won={n === 3}
          hit={click}
        />
      </group>
      {[-1, 0, 1].map((s, i) => (
        <Orb
          key={s}
          p={[s * 0.415, 0.35, 1.449 - 0.049 * Math.abs(s)]}
          size={[0.106, 0.108, 0.103]}
          c={n > i ? gold : '#3781a0'}
          light
        />
      ))}
    </group>
  );
}
