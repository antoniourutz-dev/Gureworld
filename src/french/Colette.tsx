import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { P } from '../saber/parts';

/** A hen with a beret. About one and a half units tall, looking to +z. */
export function Colette({ talk = false, happy = false }: { talk?: boolean; happy?: boolean }) {
  const all = useRef<Group>(null),
    head = useRef<Group>(null),
    jaw = useRef<Group>(null),
    wings = useRef<Group>(null),
    eyes = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    all.current!.position.y = happy ? Math.abs(Math.sin(t * 6)) * 0.22 : 0;
    all.current!.rotation.z = Math.sin(t * 1.4) * 0.03;
    // Hens move their heads in little jerks.
    head.current!.rotation.y = Math.round(Math.sin(t * 0.9) * 3) * 0.09;
    head.current!.rotation.x = talk ? Math.sin(t * 9) * 0.07 : 0;
    head.current!.position.z = 0.16 + (Math.sin(t * 2.6) > 0.86 ? 0.07 : 0);
    jaw.current!.rotation.x = talk ? 0.25 + Math.sin(t * 16) * 0.2 : happy ? 0.3 : 0.02;
    eyes.current!.scale.y = Math.sin(t * 1.7) > 0.985 ? 0.1 : 1;
    wings.current!.children.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (happy ? 1.1 + Math.sin(t * 18) * 0.5 : talk && i ? 0.7 + Math.sin(t * 7) * 0.2 : 0.18)));
  });
  return (
    <group ref={all}>
      {[-0.14, 0.14].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <P is="rod" c="#e39a2c" s={[0.055, 0.3, 0.055]} position-y={0.15} />
          <P c="#e39a2c" s={[0.16, 0.035, 0.24]} position={[0, 0.02, 0.05]} />
        </group>
      ))}
      <P is="ball" c="#c9713a" f="matt" s={[0.82, 0.78, 0.98]} position={[0, 0.62, -0.02]} />
      <P is="ball" c="#e8b27a" f="matt" s={[0.62, 0.6, 0.6]} position={[0, 0.6, 0.24]} />
      {[-0.35, 0, 0.35].map((a) => (
        <group key={a} position={[0, 0.72, -0.38]} rotation={[-0.75, 0, a]}>
          <P is="ball" c={a ? '#7a3d1d' : '#96502a'} f="matt" s={[0.17, 0.72, 0.1]} position-y={0.3} />
        </group>
      ))}
      <group ref={wings}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.36, 0.8, 0]}>
            <P is="ball" c="#a65829" f="matt" s={[0.17, 0.52, 0.6]} position={[s * 0.05, -0.2, -0.02]} />
          </group>
        ))}
      </group>
      <P is="rod" c="#2f5fd0" s={[0.47, 0.13, 0.47]} position={[0, 0.98, 0.14]} />
      <P is="ball" c="#2f5fd0" s={0.17} position={[0.13, 0.95, 0.38]} />
      <P c="#2f5fd0" s={[0.13, 0.3, 0.05]} position={[0.17, 0.78, 0.45]} rotation-z={0.2} />
      <group ref={head} position={[0, 1.18, 0.16]}>
        <P is="ball" c="#c9713a" f="matt" s={[0.5, 0.52, 0.5]} />
        <group ref={eyes}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.15, 0.05, 0.19]}>
              <P is="ball" c="#ffffff" s={0.15} />
              <P is="ball" c="#17202c" s={0.09} position={[0, 0, 0.05]} />
            </group>
          ))}
        </group>
        <P is="cone" c="#f2a92c" s={[0.16, 0.2, 0.12]} rotation-x={Math.PI / 2} position={[0, -0.02, 0.33]} />
        <group ref={jaw} position={[0, -0.08, 0.24]}>
          <P is="cone" c="#d98a1f" s={[0.12, 0.14, 0.08]} rotation-x={Math.PI / 2} position-z={0.06} />
        </group>
        <P is="ball" c="#e0322c" s={[0.09, 0.17, 0.09]} position={[0, -0.2, 0.25]} />
        <P is="rod" c="#c9242f" f="matt" s={[0.56, 0.1, 0.56]} position={[0.05, 0.27, 0]} rotation-z={-0.2} />
        <P is="ball" c="#c9242f" f="matt" s={[0.5, 0.16, 0.5]} position={[0.07, 0.32, 0]} rotation-z={-0.2} />
        <P is="rod" c="#c9242f" s={[0.035, 0.1, 0.035]} position={[0.1, 0.42, 0]} />
      </group>
    </group>
  );
}
