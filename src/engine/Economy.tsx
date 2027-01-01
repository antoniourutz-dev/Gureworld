import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/** A layer for what is too small to be seen from here. The batches use 31. */
export const unseen = 30;
/** Radius over distance. Below this a piece covers about four dots of a tablet, and it has to grow a little to come back. */
export const tiny = { hide: 0.0024, show: 0.003 };
export const tooSmall = (radius: number, distance: number, hidden: boolean) => radius < distance * (hidden ? tiny.show : tiny.hide);

const centre = new THREE.Vector3(),
  size = new THREE.Vector3();
/** Leaves out of the picture the loose pieces that would not even be noticed: rings, glows, labels, screws far away. */
export function Distant() {
  const { scene } = useThree();
  const hidden = useRef(new Set<THREE.Object3D>());
  const wait = useRef(3);
  useEffect(
    () => () => {
      hidden.current.forEach((o) => o.layers.set(0));
      hidden.current.clear();
    },
    [scene],
  );
  useFrame(({ camera }, raw) => {
    wait.current -= Math.min(raw, 0.1);
    if (wait.current > 0) return;
    wait.current = 0.5;
    // A long lens brings far things close.
    const lens = ((camera as THREE.PerspectiveCamera).fov ?? 52) / 52;
    const away = hidden.current;
    for (const o of away) if (!o.parent) away.delete(o);
    scene.traverseVisible((o) => {
      const mesh = o as THREE.Mesh,
        gone = away.has(o);
      if (!gone && o.layers.mask !== 1) return;
      const sprite = (o as THREE.Sprite).isSprite;
      if (!sprite && !mesh.isMesh) return;
      if (!sprite) {
        const m = mesh as unknown as THREE.InstancedMesh & THREE.BatchedMesh & THREE.SkinnedMesh;
        // What is never left out by its author has a shape that cannot be trusted: it may be moved by its shader.
        if (m.isInstancedMesh || m.isBatchedMesh || m.isSkinnedMesh || !mesh.frustumCulled) return;
        if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      }
      const ball = sprite ? null : mesh.geometry.boundingSphere!;
      if (ball && !(ball.radius > 0)) return;
      if (ball) centre.copy(ball.center).applyMatrix4(o.matrixWorld);
      else centre.setFromMatrixPosition(o.matrixWorld);
      size.setFromMatrixScale(o.matrixWorld);
      const small = tooSmall((ball ? ball.radius : 0.75) * Math.max(size.x, size.y, size.z), centre.distanceTo(camera.position) * lens, gone);
      if (small === gone) return;
      o.layers.set(small ? unseen : 0);
      if (small) away.add(o);
      else away.delete(o);
    });
  });
  return null;
}

/** Shadows are drawn once every few frames. They keep the place they were drawn for, so nothing swims. */
export function ShadowPace({ every }: { every: number }) {
  const { gl } = useThree();
  const n = useRef(0);
  useLayoutEffect(() => {
    gl.shadowMap.autoUpdate = every < 2;
    gl.shadowMap.needsUpdate = true;
    return () => void (gl.shadowMap.autoUpdate = true);
  }, [gl, every]);
  useFrame(() => {
    if (every > 1 && n.current++ % every === 0) gl.shadowMap.needsUpdate = true;
  });
  return null;
}

export interface Spot {
  matrix: THREE.Matrix4;
  color: string;
}
/** How far from the camera the fine shape is used, and how far it goes on when it is already there. */
export function near(at: ArrayLike<number>, cam: THREE.Vector3, reach: number, was: boolean) {
  const x = at[12] - cam.x,
    z = at[14] - cam.z,
    r = was ? reach * 1.12 : reach;
  return x * x + z * z < r * r;
}
/** One shape of a piece, used up to this distance. */
export interface Tier {
  shape: THREE.BufferGeometry;
  reach: number;
}
/** Which shape suits each piece. The one it already has is kept a little longer, so nothing flickers at the limit. */
export function tierOf(at: ArrayLike<number>, cam: THREE.Vector3, tiers: Tier[], size: number, was: number) {
  for (let k = 0; k < tiers.length - 1; k++) if (near(at, cam, tiers[k].reach * size, was <= k)) return k;
  return tiers.length - 1;
}
/** Many equal pieces: the fine shape close by and simpler ones further away. With `bySize`, the distances are for a piece one metre wide. */
export function Scattered({ spots, tiers, bySize, children, castShadow }: { spots: Spot[]; tiers: Tier[]; bySize?: boolean; children: React.ReactNode; castShadow?: boolean }) {
  const meshes = useRef<(THREE.InstancedMesh | null)[]>([]),
    was = useRef<Uint8Array>(new Uint8Array(0)),
    tick = useRef(Math.floor(Math.random() * 20));
  const sizes = useMemo(() => spots.map((s) => (bySize ? s.matrix.getMaxScaleOnAxis() : 1)), [spots, bySize]);
  const { camera } = useThree();
  const share = (first: boolean) => {
    if (was.current.length !== spots.length) was.current = new Uint8Array(spots.length).fill(tiers.length);
    let changed = first;
    for (let i = 0; i < spots.length; i++) {
      const k = tierOf(spots[i].matrix.elements, camera.position, tiers, sizes[i], was.current[i]);
      if (k !== was.current[i]) {
        was.current[i] = k;
        changed = true;
      }
    }
    if (!changed) return;
    const color = new THREE.Color(),
      n = tiers.map(() => 0);
    spots.forEach((s, i) => {
      const k = was.current[i],
        m = meshes.current[k]!;
      m.setMatrixAt(n[k], s.matrix);
      m.setColorAt(n[k]++, color.set(s.color));
    });
    meshes.current.forEach((m, k) => {
      if (!m) return;
      m.count = n[k];
      m.visible = n[k] > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      if (n[k]) m.computeBoundingSphere();
    });
  };
  useLayoutEffect(() => share(true), [spots, tiers]);
  useFrame(() => {
    if (tick.current++ % 24 === 0) share(false);
  });
  return (
    <>
      {tiers.map((t, i) => (
        <instancedMesh key={i} ref={(m) => void (meshes.current[i] = m)} args={[t.shape, undefined, spots.length]} castShadow={castShadow} receiveShadow dispose={null}>
          {children}
        </instancedMesh>
      ))}
    </>
  );
}
