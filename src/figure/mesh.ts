import * as THREE from 'three';

/** Bones of every person in the world. Resting places are in model space, feet at y = 0. */
export const joints = {
  body: [0, 0, 0],
  chest: [0, 0, 0],
  legL: [-0.115, 0.716, 0],
  kneeL: [-0.115, 0.407, 0],
  footL: [-0.115, 0.112, 0],
  legR: [0.115, 0.716, 0],
  kneeR: [0.115, 0.407, 0],
  footR: [0.115, 0.112, 0],
  armL: [-0.262, 1.279, 0],
  elbowL: [-0.262, 1.045, 0],
  armR: [0.262, 1.279, 0],
  elbowR: [0.262, 1.045, 0],
  // The hand: wrist, first finger, the other three together, and the thumb. Fingers have two bones.
  handL: [-0.262, 0.85, 0],
  indexL: [-0.267, 0.744, 0.046],
  tipL: [-0.2695, 0.7, 0.047],
  gripL: [-0.267, 0.744, -0.012],
  curlL: [-0.2695, 0.697, -0.012],
  thumbL: [-0.25, 0.808, 0.04],
  handR: [0.262, 0.85, 0],
  indexR: [0.267, 0.744, 0.046],
  tipR: [0.2695, 0.7, 0.047],
  gripR: [0.267, 0.744, -0.012],
  curlR: [0.2695, 0.697, -0.012],
  thumbR: [0.25, 0.808, 0.04],
} as const;
export type Joint = keyof typeof joints;
export const jointNames = Object.keys(joints) as Joint[];

/** The body was sculpted with arms and legs away from each other, by these angles. */
export const pose = { arm: 0.56, leg: 0.1 };
/** Undoes the place each bone had while the body was sculpted. */
export const inverses = jointNames.map((j) => {
  const limb = /^leg|^knee|^foot/.test(j) ? 'leg' : j === 'body' || j === 'chest' ? null : 'arm',
    s = j.endsWith('L') ? -1 : 1,
    [x, y, z] = joints[j];
  if (!limb) return new THREE.Matrix4();
  const [ox, oy] = joints[`${limb}${s < 0 ? 'L' : 'R'}`];
  return new THREE.Matrix4()
    .makeTranslation(ox, oy, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(s * pose[limb]))
    .multiply(new THREE.Matrix4().makeTranslation(x - ox, y - oy, z))
    .invert();
});
/** From the sculpted pose to standing at ease, for each bone. */
export const atEase = jointNames.map((j, i) => new THREE.Matrix4().makeTranslation(joints[j][0], joints[j][1], joints[j][2]).multiply(inverses[i]));

/** What each stretch of the body is made of, in the order of its groups. */
export type Cloth = 'jacket' | 'trousers' | 'boots' | 'skin' | 'trim' | 'leather' | 'accent' | 'metal';
export const cloths: Cloth[] = ['jacket', 'trousers', 'boots', 'skin', 'trim', 'leather', 'accent', 'metal'];
export type Cut = 'tunic' | 'jacket' | 'dress' | 'coat' | 'gown' | 'hoodie' | 'tee' | 'shirt' | 'bomber' | 'puffer' | 'overalls' | 'sash' | 'gi';
/** What goes from the waist down. `trousers` and `boots` are part of every sculpted body; the rest are pieces of their own. */
export type Legs = 'trousers' | 'jeans' | 'shorts' | 'cargo' | 'joggers' | 'skirt';
export type Feet = 'boots' | 'sneaker' | 'espartina' | 'bare';
