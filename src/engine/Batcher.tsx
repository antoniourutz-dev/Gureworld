import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { batchable, glowing, glowOf, metal, rough, signature, uniform } from './signature';
import type { Gate } from './warm';

/** Pieces drawn by a batch stay in the scene, on a layer the camera does not see. */
const away = 31;
interface Piece {
  mesh: THREE.Mesh;
  batch: THREE.BatchedMesh;
  id: number;
  sig: string;
  at: Float32Array;
  color: number;
  glow: number;
  shown: boolean;
}
interface Seen {
  at: Float32Array;
  /** It has moved since it was first seen. */
  live: boolean;
  sig: string;
}
const same = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-5) return false;
  return true;
};
const paint = new THREE.Vector4();
const tone = (m: THREE.MeshStandardMaterial, own: boolean) => paint.set(m.color.r, m.color.g, m.color.b, 1 + (own ? glowOf(m) : 0));
/** 0 not in the scene any more, 1 hidden, 2 shown. */
function state(o: THREE.Object3D, scene: THREE.Object3D) {
  let shown = 2;
  let q: THREE.Object3D | null = o;
  while (q && q !== scene) {
    if (!q.visible) shown = 1;
    q = q.parent;
  }
  return q ? shown : 0;
}
/** A new exercise may replace its displayed pieces without a preceding animation. */
function liveGroup(mesh: THREE.Object3D) {
  for (let node: THREE.Object3D | null = mesh; node; node = node.parent) {
    if (node.userData.liveExercise) return true;
  }
  return false;
}
type Fibered = { __r3f?: { eventCount?: number } };

/**
 * Draws hundreds of loose pieces in a few calls. It watches the scene and joins the pieces by material.
 * What stays still is checked now and then; what moves is copied on every frame, right before it is drawn.
 * A piece that changes its material goes back to being drawn alone, so nobody has to say what is static.
 */
export function Batcher({ gate }: { gate?: RefObject<Gate> }) {
  const { scene } = useThree();
  const work = useRef({ wait: 1.6, idle: 0, seen: new WeakMap<THREE.Mesh, Seen>(), pieces: [] as Piece[], movers: [] as Piece[], next: 0, next2: 0, batches: [] as THREE.BatchedMesh[], back: new WeakMap<THREE.Mesh, number>() });
  useEffect(
    () => () => {
      const w = work.current;
      for (const p of [...w.pieces, ...w.movers]) p.mesh.layers.set(0);
      for (const b of w.batches) {
        scene.remove(b);
        (b.material as THREE.Material).dispose();
        b.dispose();
      }
      w.pieces = [];
      w.movers = [];
      w.batches = [];
    },
    [scene],
  );
  function gather() {
    const w = work.current,
      groups = new Map<string, { mesh: THREE.Mesh; sig: string; live: boolean }[]>();
    scene.traverseVisible((o) => {
      const mesh = o as THREE.Mesh & Fibered;
      if (!mesh.isMesh || mesh.layers.mask !== 1 || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || (mesh as unknown as THREE.SkinnedMesh).isSkinnedMesh || (mesh as unknown as THREE.BatchedMesh).isBatchedMesh) return;
      if (mesh.__r3f?.eventCount || (w.back.get(mesh) ?? 0) > 2) return;
      const sig = signature(mesh);
      if (!sig || !batchable(mesh.geometry)) return;
      const e = mesh.matrixWorld.elements,
        old = w.seen.get(mesh);
      if (!old || old.sig !== sig) {
        w.seen.set(mesh, { at: Float32Array.from(e), sig, live: liveGroup(mesh) });
        return;
      }
      if (!same(old.at, e)) old.live = true;
      // A mirrored piece would show its inside.
      if (mesh.matrixWorld.determinant() <= 0) return;
      const key = (old.live ? 'live' : '') + sig,
        list = groups.get(key) ?? groups.set(key, []).get(key)!;
      list.push({ mesh, sig, live: old.live });
    });
    let joined = 0;
    for (const list of groups.values()) {
      const { sig, live } = list[0];
      if (list.length < 3) continue;
      const shapes = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
      let points = 0,
        corners = 0;
      for (const { mesh } of list)
        if (!shapes.has(mesh.geometry)) {
          const g = uniform(mesh.geometry);
          shapes.set(mesh.geometry, g);
          points += g.attributes.position.count;
          corners += g.index!.count;
        }
      const first = list[0].mesh,
        from = first.material as THREE.MeshStandardMaterial,
        mat = from.clone();
      mat.color.set('#ffffff');
      const lit = from.type === 'MeshStandardMaterial' || from.type === 'MeshLambertMaterial',
        // The light of the group is in its material only when the signature names it.
        own = lit && sig.split('|')[4] === '';
      if (from.type === 'MeshStandardMaterial') {
        mat.roughness = rough(from.roughness);
        mat.metalness = metal(from.metalness);
      }
      if (own) {
        mat.emissive.set('#000000');
        glowing(mat);
      }
      const batch = new THREE.BatchedMesh(list.length, points, corners, mat);
      batch.name = 'batch';
      batch.castShadow = first.castShadow;
      batch.receiveShadow = true;
      batch.userData.own = own;
      batch.frustumCulled = false;
      batch.sortObjects = false;
      batch.matrixAutoUpdate = false;
      const ids = new Map<THREE.BufferGeometry, number>();
      for (const [g, u] of shapes) {
        ids.set(g, batch.addGeometry(u));
        u.dispose();
      }
      for (const { mesh } of list) {
        const id = batch.addInstance(ids.get(mesh.geometry)!),
          m = mesh.material as THREE.MeshStandardMaterial;
        batch.setMatrixAt(id, mesh.matrixWorld);
        batch.setColorAt(id, tone(m, own));
        mesh.layers.set(away);
        (live ? w.movers : w.pieces).push({ mesh, batch, id, sig, at: Float32Array.from(mesh.matrixWorld.elements), color: m.color.getHex(), glow: own ? glowOf(m) : 0, shown: true });
        joined++;
      }
      scene.add(batch);
      w.batches.push(batch);
    }
    return joined;
  }
  /** Colour, glow and whether it is shown. */
  function refresh(p: Piece, s: number) {
    if ((s === 2) !== p.shown) p.batch.setVisibleAt(p.id, (p.shown = s === 2));
    const m = p.mesh.material as THREE.MeshStandardMaterial,
      own = p.batch.userData.own as boolean,
      glow = own ? glowOf(m) : 0;
    if (m.color.getHex() !== p.color || Math.abs(glow - p.glow) > 0.02) {
      p.color = m.color.getHex();
      p.glow = glow;
      p.batch.setColorAt(p.id, tone(m, own));
    }
  }
  function release(list: Piece[], i: number) {
    const p = list[i];
    p.batch.setVisibleAt(p.id, false);
    p.mesh.layers.set(0);
    list[i] = list[list.length - 1];
    list.pop();
  }
  useEffect(() => {
    // The scene has just placed everything and nothing is drawn yet: movers never lag behind.
    const before = scene.onBeforeRender;
    scene.onBeforeRender = () => {
      for (const p of work.current.movers) {
        const e = p.mesh.matrixWorld.elements;
        const s = state(p.mesh, scene);
        refresh(p, s);
        if (s < 2 || same(p.at, e)) continue;
        p.at.set(e);
        p.batch.setMatrixAt(p.id, p.mesh.matrixWorld);
      }
    };
    return () => void (scene.onBeforeRender = before);
  }, [scene]);
  useFrame((_, raw) => {
    const w = work.current;
    w.wait -= Math.min(raw, 0.1);
    // Behind the curtain there is no need to spread the work out.
    if (gate?.current.rush) w.wait = Math.min(w.wait, gate.current.world ? 0.2 : 1);
    if (w.wait <= 0) {
      w.idle = gather() ? 0 : w.idle + 1;
      w.wait = w.idle > 4 ? 12 : 2.4;
    }
    // A few pieces every frame: twenty frames go through all of them.
    const n = Math.ceil(w.pieces.length / 20);
    for (let k = 0; k < n; k++) {
      if (!w.pieces.length) break;
      w.next = (w.next + 1) % w.pieces.length;
      const p = w.pieces[w.next],
        s = state(p.mesh, scene);
      const still = s > 0 && same(p.at, p.mesh.matrixWorld.elements) && signature(p.mesh) === p.sig;
      if (!still) {
        // What only moved joins the movers next time. What changed its looks is watched more closely.
        const seen = w.seen.get(p.mesh);
        if (signature(p.mesh) !== p.sig) w.back.set(p.mesh, (w.back.get(p.mesh) ?? 0) + 1);
        else if (seen) seen.live = true;
        release(w.pieces, w.next);
        w.idle = 0;
        continue;
      }
      refresh(p, s);
    }
    const m = w.movers.length;
    for (let k = 0; k < Math.ceil(m / 40) && w.movers.length; k++) {
      const i = (w.next2 = (w.next2 + 1) % w.movers.length),
        p = w.movers[i];
      if (state(p.mesh, scene) && signature(p.mesh) === p.sig) continue;
      if (p.mesh.parent) w.back.set(p.mesh, (w.back.get(p.mesh) ?? 0) + 1);
      release(w.movers, i);
      w.idle = 0;
    }
  });
  return null;
}
