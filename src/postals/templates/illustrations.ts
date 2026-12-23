export const scenes = {
  holly: { es: 'Acebo y oro', eu: 'Gorostia eta urrea', en: 'Holly and gold' },
  snowman: { es: 'Amigos de nieve', eu: 'Elur lagunak', en: 'Snow friends' },
  bethlehem: { es: 'Noche de Reyes', eu: 'Errege gaua', en: 'Three Kings night' },
  spruce: { es: 'Abeto en acuarela', eu: 'Izeia akuarelaz', en: 'Watercolor fir' },
  gabon: { es: 'Olentzero y Mari Domingi', eu: 'Olentzero eta Mari Domingi', en: 'Olentzero and Mari Domingi' },
  sled: { es: 'Trineo entre amigos', eu: 'Lagunak leran', en: 'Sled buddies' },
  deer: { es: 'Ciervos dorados', eu: 'Urrezko oreinak', en: 'Golden deer' },
  cookies: { es: 'Dulce foto familiar', eu: 'Familiako argazki gozoa', en: 'Gingerbread family photo' },
  road: { es: 'De vuelta a casa', eu: 'Etxera bidean', en: 'Driving home' },
  newyear: { es: 'Brindis de Año Nuevo', eu: 'Urte Berriko topa', en: 'New Year toast' },
  santa: { es: 'Papá Noel retro', eu: 'Bizarzuri', en: 'Retro Santa' },
  aurora: { es: 'Aurora boreal', eu: 'Ipar argiak', en: 'Northern lights' },
};

export type Scene = keyof typeof scenes;

export function sceneUrl(scene?: Scene) {
  return scene && Object.hasOwn(scenes, scene) ? `/postals/art/${scene}.webp` : undefined;
}
