import { tx, type Text } from '../grand/logic/util';
import type { AvatarCustomization, SavedGameState } from '../types/world';
import { AVATAR_BACKPACKS, AVATAR_HAIR_STYLES, AVATAR_HAIR_SWATCHES, AVATAR_HATS, AVATAR_JACKET_SWATCHES, AVATAR_SCARF_SWATCHES, getLocalizedHat, HOVERBOARD_SKINS, SHOP_CATALOG } from './InventorySystem';
import { over, told } from '../viaje/progress';
import { howTo, onHead, owned as wonPrize, prizes } from './wardrobe';

type P = SavedGameState['pedagogical'];
export type Shelf = 'hat' | 'face' | 'extra' | 'back' | 'hand' | 'hair' | 'jacket' | 'shoes' | 'trail' | 'ride';
export const shelves: { id: Shelf; name: Text }[] = [
  { id: 'hat', name: tx('Cabeza', 'Burua', 'Head') },
  { id: 'face', name: tx('Cara', 'Aurpegia', 'Face') },
  { id: 'jacket', name: tx('Ropa', 'Arropa', 'Clothes') },
  { id: 'back', name: tx('Espalda', 'Bizkarra', 'Back') },
  { id: 'hand', name: tx('Mano', 'Eskua', 'Hand') },
  { id: 'shoes', name: tx('Pies', 'Oinak', 'Feet') },
  { id: 'hair', name: tx('Pelo', 'Ilea', 'Hair') },
  { id: 'extra', name: tx('Premios', 'Sariak', 'Prizes') },
  { id: 'trail', name: tx('Estela', 'Arrastoa', 'Trail') },
  { id: 'ride', name: tx('Patinete', 'Patinetea', 'Scooter') },
];
export interface Garment {
  id: string;
  shelf: Shelf;
  name: Text;
  wear: Partial<AvatarCustomization>;
  /** Coins. Coins only come from learning and playing. */
  price?: number;
  /** Told when it cannot be bought: what has to be learnt first. */
  how?: Text;
  open?: (p: P) => boolean;
  swatch?: string;
}
const g = (shelf: Shelf, id: string, price: number, name: Text, wear: Garment['wear']): Garment => ({ id: 'w_' + shelf + '_' + id, shelf, price, name, wear });
/** Things that were not in the old shop. */
export const novelties: Garment[] = [
  g('hat', 'party', 25, tx('Gorro de fiesta', 'Festa-txanoa', 'Party hat'), { hat: 'party' }),
  g('hat', 'beanie', 40, tx('Gorro de lana', 'Artilezko txanoa', 'Woolly hat'), { hat: 'beanie' }),
  g('hat', 'straw', 45, tx('Sombrero de paja', 'Lastozko kapela', 'Straw hat'), { hat: 'straw' }),
  g('hat', 'chef', 50, tx('Gorro de cocina', 'Sukaldari-txanoa', 'Chef’s hat'), { hat: 'chef' }),
  g('hat', 'helmet', 55, tx('Casco de bici', 'Bizikletako kaskoa', 'Bike helmet'), { hat: 'helmet' }),
  g('hat', 'cat', 60, tx('Orejas de gato', 'Katu-belarriak', 'Cat ears'), { hat: 'cat' }),
  g('hat', 'bunny', 60, tx('Orejas de conejo', 'Untxi-belarriak', 'Bunny ears'), { hat: 'bunny' }),
  g('hat', 'miner', 75, tx('Casco de minero', 'Meatzari-kaskoa', 'Miner’s helmet'), { hat: 'miner' }),
  g('hat', 'pirate', 90, tx('Sombrero pirata', 'Pirata-kapela', 'Pirate hat'), { hat: 'pirate' }),
  g('hat', 'wizard', 110, tx('Sombrero de mago', 'Azti-kapela', 'Wizard’s hat'), { hat: 'wizard' }),
  g('hat', 'dragon', 140, tx('Capucha de dragón', 'Herensuge-txanoa', 'Dragon hood'), { hat: 'dragon' }),
  g('hat', 'space', 160, tx('Casco de astronauta', 'Astronauta-kaskoa', 'Space helmet'), { hat: 'space' }),
  g('face', 'clown', 20, tx('Nariz de payaso', 'Pailazo-sudurra', 'Clown nose'), { face: 'clown' }),
  g('face', 'moustache', 25, tx('Bigote de broma', 'Txantxetako bibotea', 'Joke moustache'), { face: 'moustache' }),
  g('face', 'patch', 30, tx('Parche pirata', 'Pirata-partxea', 'Eye patch'), { face: 'patch' }),
  g('face', 'sun', 45, tx('Gafas de sol', 'Eguzkitako betaurrekoak', 'Sunglasses'), { face: 'sun' }),
  g('face', 'heart', 50, tx('Gafas de corazón', 'Bihotz-betaurrekoak', 'Heart glasses'), { face: 'heart' }),
  g('face', 'star', 50, tx('Gafas de estrella', 'Izar-betaurrekoak', 'Star glasses'), { face: 'star' }),
  g('face', 'mask', 65, tx('Antifaz', 'Mozorro-maskara', 'Hero mask'), { face: 'mask' }),
  g('back', 'basket', 60, tx('Cesta de la huerta', 'Baratzeko saskia', 'Garden basket'), { backpack: 'basket' }),
  g('back', 'kite', 75, tx('Cometa', 'Kometa', 'Kite'), { backpack: 'kite' }),
  g('back', 'turtle', 90, tx('Caparazón de tortuga', 'Dortoka-oskola', 'Turtle shell'), { backpack: 'turtle' }),
  g('back', 'guitar', 120, tx('Guitarra eléctrica', 'Gitarra elektrikoa', 'Electric guitar'), { backpack: 'guitar' }),
  g('back', 'fairy', 130, tx('Alas de libélula', 'Sorgin-orratzaren hegoak', 'Dragonfly wings'), { backpack: 'fairy' }),
  g('back', 'rocket', 150, tx('Cohete', 'Kohetea', 'Rocket'), { backpack: 'rocket' }),
  g('hand', 'balloon', 30, tx('Globo', 'Puxika', 'Balloon'), { hand: 'balloon' }),
  g('hand', 'flag', 40, tx('Banderín', 'Banderatxoa', 'Little flag'), { hand: 'flag' }),
  g('hand', 'bouquet', 45, tx('Ramo de flores', 'Lore-sorta', 'Bunch of flowers'), { hand: 'bouquet' }),
  g('hand', 'lens', 55, tx('Lupa', 'Lupa', 'Magnifying glass'), { hand: 'lens' }),
  g('hand', 'wand', 80, tx('Varita de estrella', 'Izar-makila', 'Star wand'), { hand: 'wand' }),
  g('shoes', 'red', 30, tx('Botas rojas', 'Bota gorriak', 'Red boots'), { shoes: 'red' }),
  g('shoes', 'wellies', 35, tx('Botas de agua', 'Katiuskak', 'Wellies'), { shoes: 'wellies' }),
  g('shoes', 'light', 90, tx('Botas de luz', 'Argizko botak', 'Light-up boots'), { shoes: 'light' }),
  g('shoes', 'gold', 100, tx('Botas doradas', 'Urrezko botak', 'Golden boots'), { shoes: 'gold' }),
  g('shoes', 'winged', 120, tx('Botas con alas', 'Hegodun botak', 'Winged boots'), { shoes: 'winged' }),
  g('jacket', 'stripes', 40, tx('Rayas', 'Marrak', 'Stripes'), { print: 'stripes' }),
  g('jacket', 'dots', 40, tx('Lunares', 'Pikak', 'Dots'), { print: 'dots' }),
  g('jacket', 'checks', 45, tx('Cuadros', 'Koadroak', 'Checks'), { print: 'checks' }),
  g('jacket', 'waves', 50, tx('Olas', 'Olatuak', 'Waves'), { print: 'waves' }),
  g('jacket', 'stars', 55, tx('Estrellas', 'Izarrak', 'Stars'), { print: 'stars' }),
  g('jacket', 'rainbow', 90, tx('Arcoíris', 'Ortzadarra', 'Rainbow'), { print: 'rainbow' }),
  { ...g('hair', 'blue', 35, tx('Tinte azul', 'Tindu urdina', 'Blue dye'), { hairColor: '#2f6fe0' }), swatch: '#2f6fe0' },
  { ...g('hair', 'pink', 35, tx('Tinte rosa', 'Tindu arrosa', 'Pink dye'), { hairColor: '#f06fae' }), swatch: '#f06fae' },
  { ...g('hair', 'green', 35, tx('Tinte verde', 'Tindu berdea', 'Green dye'), { hairColor: '#2fae6c' }), swatch: '#2fae6c' },
  { ...g('hair', 'lilac', 35, tx('Tinte lila', 'Tindu lila', 'Lilac dye'), { hairColor: '#9a6fe0' }), swatch: '#9a6fe0' },
  g('trail', 'leaves', 60, tx('Hojas', 'Hostoak', 'Leaves'), { trail: 'leaves' }),
  g('trail', 'bubbles', 60, tx('Pompas', 'Burbuilak', 'Bubbles'), { trail: 'bubbles' }),
  g('trail', 'notes', 70, tx('Notas', 'Notak', 'Notes'), { trail: 'notes' }),
  g('trail', 'hearts', 70, tx('Corazones', 'Bihotzak', 'Hearts'), { trail: 'hearts' }),
  g('trail', 'stars', 80, tx('Estrellas', 'Izarrak', 'Stars'), { trail: 'stars' }),
  g('trail', 'sparks', 120, tx('Chispas', 'Txinpartak', 'Sparks'), { trail: 'sparks' }),
];
const all = (es: string, eu: string, en: string, shelf: Shelf, id: string, wear: Garment['wear']): Garment => ({ id, shelf, name: tx(es, eu, en), wear });
const shelfOf = { hat: 'hat', backpack: 'back', outfit: 'jacket', hoverboard: 'ride' } as const;
const need = (n: number, k: 'treasures' | 'quests') =>
  k === 'treasures'
    ? tx(`Encuentra ${n} tesoros`, `Aurkitu ${n} altxor`, `Find ${n} treasures`)
    : tx(`Completa ${n === 1 ? 'una misión' : n + ' misiones'}`, `Osatu ${n === 1 ? 'misio bat' : n + ' misio'}`, `Complete ${n === 1 ? 'a mission' : n + ' missions'}`);
export interface Purse {
  p: P;
  treasures: number;
  quests: number;
}
export const purse = (s: SavedGameState): Purse => ({
  p: s.pedagogical,
  treasures: s.narrative.collectedStars.length + (s.narrative.collectedRelics?.length ?? 0) + (s.narrative.collectedChests?.length ?? 0),
  quests: s.narrative.completedQuests.length,
});
/** Everything that can be worn, whatever the place it comes from. */
export const closet: Garment[] = [
  all('Nada', 'Ezer ez', 'Nothing', 'hat', 'hat_none', { hat: 'none' }),
  ...AVATAR_HATS.filter((h) => !h.shopItemId && h.id !== 'none').map((h): Garment => ({ id: 'hat_' + h.id, shelf: 'hat', name: tx(getLocalizedHat(h, 'es').label, getLocalizedHat(h, 'eu').label, getLocalizedHat(h, 'en').label), wear: { hat: h.id } })),
  all('Nada', 'Ezer ez', 'Nothing', 'face', 'face_none', { face: 'none' }),
  all('Nada', 'Ezer ez', 'Nothing', 'hand', 'hand_none', { hand: 'none' }),
  all('Botas de siempre', 'Betiko botak', 'Everyday boots', 'shoes', 'shoes_none', { shoes: 'none' }),
  all('Liso', 'Laua', 'Plain', 'jacket', 'print_none', { print: 'none' }),
  all('Sin estela', 'Arrastorik ez', 'No trail', 'trail', 'trail_none', { trail: 'none' }),
  all('Sin premio', 'Saririk ez', 'No prize', 'extra', 'extra_none', { extra: 'none' }),
  ...AVATAR_BACKPACKS.filter((b) => !b.shopItemId).map((b): Garment => ({ id: 'back_' + b.id, shelf: 'back', name: b.label, wear: { backpack: b.id } })),
  ...HOVERBOARD_SKINS.filter((b) => !b.shopItemId).map((b): Garment => ({ id: 'ride_' + b.id, shelf: 'ride', name: b.label, wear: { hoverboardSkin: b.id }, swatch: b.glowColor })),
  ...AVATAR_HAIR_STYLES.map((h): Garment => ({ id: 'hair_' + h.id, shelf: 'hair', name: h.label, wear: { hairStyle: h.id } })),
  ...prizes.map((z): Garment => ({
    id: 'prize_' + z.id,
    shelf: z.wear.hairStyle ? 'hair' : 'extra',
    name: z.name,
    wear: z.wear,
    how: tx(howTo(z, 'es'), howTo(z, 'eu'), howTo(z, 'en')),
    open: (p) => wonPrize(p.grand, z),
  })),
  { id: 'story_pilot', shelf: 'hat', name: tx('Gorro de piloto', 'Pilotu-txanoa', 'Pilot’s cap'), wear: { hat: 'pilot' }, how: tx('Devuelve los nombres a Haizealde', 'Itzuli izenak Haizealdera', 'Bring the names back to Haizealde'), open: (p) => over(p.viaje) },
  { id: 'story_captain', shelf: 'hat', name: tx('Gorra de capitanía', 'Kapitain-txanoa', 'Captain’s cap'), wear: { hat: 'captain' }, how: tx('Termina «La canción de la ballena»', 'Amaitu «Balearen kantua»', 'Finish “The whale’s song”'), open: (p) => told(p.viaje, 'whale') },
  { id: 'story_rescue', shelf: 'hat', name: tx('Casco de rescate', 'Erreskate-kaskoa', 'Rescue helmet'), wear: { hat: 'rescue' }, how: tx('Termina «Alerta en la cumbre»', 'Amaitu «Alerta gailurrean»', 'Finish “Alert at the summit”'), open: (p) => told(p.viaje, 'summit') },
  { id: 'story_sprout', shelf: 'hat', name: tx('Brote de Kimu', 'Kimuren kimua', 'Kimu’s sprout'), wear: { hat: 'sprout' }, how: tx('Descubre 12 cosas con Kimu en Haizealde', 'Aurkitu 12 gauza Kimurekin Haizealden', 'Discover 12 things with Kimu in Haizealde'), open: (p) => p.viaje.finds.length >= 12 },
  { id: 'story_lantern', shelf: 'hand', name: tx('Farol del molinero', 'Errotariaren farola', 'The miller’s lantern'), wear: { hand: 'lantern' }, how: tx('Termina el capítulo 1 de la aventura', 'Amaitu abenturaren 1. kapitulua', 'Finish chapter 1 of the adventure'), open: (p) => p.aventura.chapter > 0 },
  { id: 'story_clock', shelf: 'hand', name: tx('Reloj de Eneritz', 'Eneritzen erlojua', 'Eneritz’s watch'), wear: { hand: 'watch' }, how: tx('Haz andar el reloj de la máquina del tiempo', 'Jarri martxan denboraren makinako erlojua', 'Get the clock of the time machine running'), open: (p) => p.denbora.mine !== null },
  { id: 'story_spyglass', shelf: 'hand', name: tx('Catalejo de los siglos', 'Mendeetako kataloxa', 'Spyglass of the centuries'), wear: { hand: 'spyglass' }, how: tx('Encuentra 12 descubrimientos en el pasado', 'Aurkitu 12 gauza iraganean', 'Make 12 discoveries in the past'), open: (p) => p.denbora.finds.length >= 12 },
  ...novelties,
  ...SHOP_CATALOG.filter((s) => s.category !== 'home' && !s.id.startsWith('w_')).map((s): Garment => ({
    id: s.id,
    shelf: shelfOf[s.category as keyof typeof shelfOf],
    name: s.name,
    wear: s.applyPatch,
    price: s.price,
    swatch: s.category === 'hoverboard' || s.category === 'outfit' ? s.accentColor : undefined,
  })),
];
const badgeHats: Record<string, string> = Object.fromEntries(AVATAR_HATS.filter((h) => h.requiredBadge && h.shopItemId).map((h) => [h.shopItemId!, h.requiredBadge!]));
const gates = Object.fromEntries(SHOP_CATALOG.map((s) => [s.id, s]));
/** Whether it is already in the wardrobe. */
export const have = (g: Garment, { p }: Purse) => (g.open ? g.open(p) : g.price === undefined || p.ownedShopIds.includes(g.id) || p.earnedBadges.includes(badgeHats[g.id]));
/** Why it cannot be bought yet, apart from the price. */
export function barred(g: Garment, w: Purse): Text | null {
  if (have(g, w)) return null;
  if (g.how) return g.how;
  const s = gates[g.id];
  if (s?.requiredTreasures && w.treasures < s.requiredTreasures) return need(s.requiredTreasures, 'treasures');
  if (s?.requiredQuests && w.quests < s.requiredQuests) return need(s.requiredQuests, 'quests');
  return null;
}
export const wearing = (g: Garment, a: AvatarCustomization) => (Object.entries(g.wear) as [keyof AvatarCustomization, unknown][]).every(([k, v]) => (a[k] ?? (k === 'backpack' ? 'classic' : k === 'hoverboardSkin' ? 'cyan' : 'none')) === v);
/** Puts something on. There is only room for one thing on the head. */
export function dressWith(a: AvatarCustomization, wear: Garment['wear']): AvatarCustomization {
  const next = { ...a, ...wear };
  if (wear.hat && wear.hat !== 'none' && onHead.includes(next.extra)) next.extra = 'none';
  return next;
}
/** Buys and puts it on. Null when it is not possible. */
export function buy(s: SavedGameState, id: string): SavedGameState | null {
  const item = closet.find((x) => x.id === id),
    w = purse(s);
  if (!item?.price || have(item, w) || barred(item, w) || s.pedagogical.coins < item.price) return null;
  return {
    ...s,
    narrative: { ...s.narrative, customizedStyleOnce: true, avatar: dressWith(s.narrative.avatar, item.wear) },
    pedagogical: { ...s.pedagogical, coins: s.pedagogical.coins - item.price, ownedShopIds: [...s.pedagogical.ownedShopIds, id] },
  };
}
const same = (list: { label: Text; color: string }[]) => list.map((x) => ({ name: x.label, color: x.color }));
const more = (es: string, eu: string, en: string, color: string) => ({ name: tx(es, eu, en), color });
/** Free colours. */
export const colours = {
  jacketColor: [...same(AVATAR_JACKET_SWATCHES), more('Rojo', 'Gorria', 'Red', '#c9302c'), more('Rosa', 'Arrosa', 'Pink', '#e0609a'), more('Amarillo', 'Horia', 'Yellow', '#e3b21f'), more('Turquesa', 'Turkesa', 'Turquoise', '#17a2a8'), more('Verde lima', 'Lima berdea', 'Lime', '#7fb52e'), more('Negro', 'Beltza', 'Black', '#23262f')],
  scarfColor: [...same(AVATAR_SCARF_SWATCHES), more('Violeta', 'Morea', 'Violet', '#8a5fd0'), more('Rosa', 'Arrosa', 'Pink', '#f08ab8'), more('Marino', 'Itsas urdina', 'Navy', '#23406f')],
  hairColor: same(AVATAR_HAIR_SWATCHES),
} satisfies Partial<Record<keyof AvatarCustomization, { name: Text; color: string }[]>>;
