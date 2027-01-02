import * as THREE from 'three';

/** What the player sees first depends on these: whether the picture is held back, and which parts have arrived. */
export interface Gate {
  /** Nothing is drawn yet: the world is still being prepared. */
  hold: boolean;
  /** The world that has finished mounting. */
  world: string | null;
  /** The effects are in place. */
  fx: boolean;
  /** Draws one picture through the effects. */
  draw: (() => void) | null;
  /** The batches should gather their pieces without waiting. */
  rush: boolean;
}
export const gate = (): Gate => ({ hold: true, world: null, fx: false, draw: null, rush: true });

/** Shaders differ when the picture goes through the effects, so they are prepared against a target like theirs. */
let stand: THREE.WebGLRenderTarget | null = null;
const target = () => (stand ??= new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType }));

const drawn = (o: THREE.Object3D) => (o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine || (o as THREE.Sprite).isSprite;

/**
 * Prepares every shader of the scene while the game goes on: a few pieces per turn, and the graphics card compiles them by itself.
 * `fx` says whether they will be drawn through the effects or straight to the screen.
 */
export async function prepare(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, fx: boolean, turn: () => Promise<unknown>, going: () => boolean, batch = 60) {
  const all: THREE.Object3D[] = [],
    met = new Set<string>();
  scene.traverse((o) => {
    if (!drawn(o)) return;
    const mesh = o as THREE.InstancedMesh & THREE.SkinnedMesh & THREE.BatchedMesh,
      ids = ([] as THREE.Material[]).concat(mesh.material ?? []).map((m) => m.uuid);
    // The same material needs another shader for each kind of piece and set of attributes.
    const key = [ids, mesh.isInstancedMesh && (mesh.instanceColor ? 2 : 1), mesh.isSkinnedMesh, mesh.isBatchedMesh, mesh.receiveShadow, Object.keys(mesh.geometry?.attributes ?? {})].join('|');
    if (met.has(key)) return;
    met.add(key);
    all.push(o);
  });
  const waits: Promise<unknown>[] = [];
  for (let i = 0; i < all.length && going(); i += batch) {
    const some = all.slice(i, i + batch),
      // Only these pieces are prepared, under the lights of the whole scene.
      part = { traverse: (f: (o: THREE.Object3D) => void) => some.forEach(f), traverseVisible: () => {} } as unknown as THREE.Object3D,
      before = gl.getRenderTarget();
    gl.setRenderTarget(fx ? target() : null);
    try {
      waits.push(gl.compileAsync(part, camera, scene));
    } finally {
      gl.setRenderTarget(before);
    }
    await turn();
  }
  await Promise.all(waits);
}

/** Sends shapes and pictures to the graphics card at once, also those behind the camera, so that turning round costs nothing. */
export function upload(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, fx: boolean) {
  const back: THREE.Object3D[] = [],
    before = gl.getRenderTarget();
  scene.traverseVisible((o) => {
    if (!drawn(o) || !o.frustumCulled) return;
    o.frustumCulled = false;
    back.push(o);
  });
  try {
    gl.shadowMap.needsUpdate = true;
    // Straight to the screen only when that is how it will be drawn: the curtain covers it.
    gl.setRenderTarget(fx ? target() : null);
    gl.render(scene, camera);
  } finally {
    gl.setRenderTarget(before);
    for (const o of back) o.frustumCulled = true;
  }
}
