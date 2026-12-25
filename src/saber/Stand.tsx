import { P, paint } from './parts';

/** The stand of a machine: stone, a lit rim and a lamp for each challenge. */
export function Stand({ r, color, solved, flat }: { r: number; color: string; solved: number; flat: boolean }) {
  return (
    <>
      {!flat && (
        <>
          <mesh position-y={0.13} material={paint('#efe6d2', 'matt')} receiveShadow castShadow>
            <cylinderGeometry args={[r + 0.42, r + 0.62, 0.26, 64]} />
          </mesh>
          <mesh position-y={0.24} material={paint('#fffaf0')} receiveShadow>
            <cylinderGeometry args={[r + 0.2, r + 0.3, 0.12, 64]} />
          </mesh>
        </>
      )}
      <mesh position-y={flat ? 0.05 : 0.28} rotation-x={Math.PI / 2} material={paint(color, 'glow')}>
        <torusGeometry args={[r + (flat ? 0.5 : 0.36), 0.055, 10, 96]} />
      </mesh>
      <group>
        {[-1, 0, 1].map((k) => {
          const on = solved & (1 << (k + 1)),
            a = Math.PI / 2 - k * (1.5 / (r + 1));
          return (
            <group key={k} position={[Math.cos(a) * (r + 0.95), 0, Math.sin(a) * (r + 0.95)]}>
              <P is="rod" c="#d9cdb4" s={[0.34, 0.5, 0.34]} position-y={0.25} />
              <P is="ball" c={on ? '#ffd23e' : '#aeb7bd'} f={on ? 'glow' : 'satin'} s={0.4} position-y={0.62} />
            </group>
          );
        })}
      </group>
    </>
  );
}
