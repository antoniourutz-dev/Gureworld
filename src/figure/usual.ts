import type { AvatarCustomization } from '../types/world';

type Worn = Pick<Partial<AvatarCustomization>, 'cut' | 'gender' | 'neck'>;
/** What somebody wears when nothing else has been chosen. */
export const cutOf = (a: Worn) => a.cut ?? (a.gender === 'chico' ? 'jacket' : 'tunic');
/** Winter clothes come with a scarf. */
export const warm = (cut: NonNullable<AvatarCustomization['cut']>) => ['tunic', 'jacket', 'dress', 'coat', 'gown'].includes(cut);
export const neckOf = (a: Worn) => a.neck ?? (warm(cutOf(a)) ? 'scarf' : 'none');
