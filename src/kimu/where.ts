import type { LampId } from '../aventura/lamps';
import { jauziWorlds, type JauziWorld } from '../grand/logic/jauzi';

/** The subject of a world, when it has one. */
export const subjectLamp = (scene: string): (LampId & JauziWorld) | null => ((jauziWorlds as readonly string[]).includes(scene) ? (scene as JauziWorld) : null);
