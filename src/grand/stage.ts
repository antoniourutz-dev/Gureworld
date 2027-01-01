/**
 * Physics bridge between the big games and the character controller.
 * A big game is played on its own platform high above the island, so nothing in the world is in the way.
 */
export const stageY = 24;
export interface Stage {
  on: boolean;
  /** Walkers cannot leave this radius. Zero lets them fall off. */
  rim: number;
  /** Solid ground at a point. Without it the whole platform is solid. */
  solid: ((x: number, z: number) => boolean) | null;
  /** Half width and half depth of a room with straight walls. */
  box: [number, number] | null;
  /** Places with several floors: the height of the one that can be reached from `y`, and the walls at that height. Both measured from the stage. */
  floor: ((x: number, z: number, y: number) => number) | null;
  wall: ((x: number, z: number, y: number) => { x: number; z: number }) | null;
  posts: { x: number; z: number; r: number }[];
  spawn: [number, number];
  /** How much of the player's movement the camera follows, so the whole board stays in view. */
  follow: number;
  /** How far above the player to look. Higher moves the board down, clear of the question panel. */
  lift: number;
  /** A fixed shot: what to look at, from how far and from which side. */
  look: { x: number; y: number; z: number; d: number; yaw: number; pitch: number; centre?: boolean; /** Two people talking: Kimu keeps out of the picture. */ talk?: boolean } | null;
  /** Counts falls, so a game can react to one. */
  falls: number;
}
export const stage: Stage = { on: false, rim: 12, solid: null, box: null, floor: null, wall: null, posts: [], spawn: [0, 4], follow: 0.68, lift: 1.2, look: null, falls: 0 };

export function openStage(patch: Partial<Stage> = {}) {
  Object.assign(stage, { on: true, rim: 12, solid: null, box: null, floor: null, wall: null, posts: [], spawn: [0, 4], follow: 0.68, lift: 1.2, look: null }, patch);
}
export function closeStage() {
  Object.assign(stage, { on: false, solid: null, box: null, floor: null, wall: null, posts: [], look: null });
}
/** Someone already falling past the edge does not pop back up onto it. */
export const stageGround = (x: number, z: number, y = stageY) =>
  stage.floor ? stageY + stage.floor(x, z, y - stageY) : y > stageY - 0.7 && (!stage.solid || stage.solid(x, z)) ? stageY : -200;
export function stageWalls(x: number, z: number, radius: number, y = stageY) {
  // Things on the deck are not in the way of those who walk above or below it.
  for (const p of stage.floor && Math.abs(y - stageY) > 1.5 ? [] : stage.posts) {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz) || 0.001,
      min = p.r + radius;
    if (d < min) {
      x = p.x + (dx / d) * min;
      z = p.z + (dz / d) * min;
    }
  }
  if (stage.wall) ({ x, z } = stage.wall(x, z, y - stageY));
  if (stage.box) {
    x = Math.max(-stage.box[0], Math.min(stage.box[0], x));
    z = Math.max(-stage.box[1], Math.min(stage.box[1], z));
  }
  const d = Math.hypot(x, z);
  if (stage.rim && d > stage.rim) {
    x *= stage.rim / d;
    z *= stage.rim / d;
  }
  return { x, z };
}
