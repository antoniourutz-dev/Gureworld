import {
  AppLanguage,
  AvatarBackpackId,
  AvatarHairStyle,
  AvatarHatId,
  BadgeDefinition,
  HoverboardSkinId,
  InventoryItem,
} from '../types/world';

export const BADGE_CATALOG: Record<string, BadgeDefinition> = {
  ku_architect: {
    id: 'ku_architect',
    title: 'Ku Arkitektoa',
    subtitle: 'Matematikaren Akademia',
    schoolId: 'ku',
    description: 'Construiste el puente matemático calculando dimensiones y operaciones con precisión.',
    color: '#2b82d9',
  },
  doinu_musician: {
    id: 'doinu_musician',
    title: 'Doinu Musikaria',
    subtitle: 'Musika Akademia',
    schoolId: 'doinu',
    description: 'Interpretaste las secuencias melódicas en el estudio interactivo de Doinu.',
    color: '#d97b2b',
  },
  bira_speaker: {
    id: 'bira_speaker',
    title: 'Bira Hizlaria',
    subtitle: 'Euskararen Akademia',
    schoolId: 'bira',
    description: 'Dominaste la construcción de frases en euskera dentro de la biblioteca de Bira.',
    color: '#369964',
  },
  zientzia_innovator: {
    id: 'zientzia_innovator',
    title: 'Zientzia Berritzailea',
    subtitle: 'Zientzia Gunea',
    schoolId: 'zientzia',
    description: 'Equilibraste la red eólica, solar e hidráulica para alimentar la ciudad con energía limpia.',
    color: '#1f9aa8',
  },
  arena_athlete: {
    id: 'arena_athlete',
    title: 'Atleta del Arena',
    subtitle: 'IkasiGune Arena',
    description: 'Completaste el circuito contrarreloj de los 8 anillos luminosos en el estadio.',
    color: '#c9564a',
  },
  star_hunter: {
    id: 'star_hunter',
    title: 'Cazador de Estrellas',
    subtitle: 'Exploración del Valle',
    description: 'Reuniste al menos 6 Estrellas del Saber repartidas por montes, puentes y plataformas.',
    color: '#eab308',
  },
  ikasigune_explorer: {
    id: 'ikasigune_explorer',
    title: 'IkasiGune Esploratzailea',
    subtitle: 'Misión 1 · Bienvenida',
    description: 'Exploraste las tres academias, completaste sus desafíos y regresaste a Kimu Plaza.',
    color: '#2ea873',
  },
  melody_keeper: {
    id: 'melody_keeper',
    title: 'Oído del Valle',
    subtitle: 'Plaza Sonora',
    description: 'Tocaste la melodía secreta Do-Mi-Sol-La saltando sobre las Piedras Musicales.',
    color: '#a855f7',
  },
  valley_guardian: {
    id: 'valley_guardian',
    title: 'Guardián del Valle',
    subtitle: 'Misión 2 · Valle Vivo',
    description: 'Equilibraste Zientzia Gunea, descubriste Jolas Parkea y reuniste Estrellas del Saber.',
    color: '#06b6d4',
  },
  island_crew:{id:'island_crew',title:'Itsaso',subtitle:'La isla dormida',description:'Reuniste a las ocho criaturas y descubriste el secreto de la isla.',color:'#1a8c82'},
  pip_echo:{id:'pip_echo',title:'Echo',subtitle:'English Harbour',description:'Superaste las 27 frases de las misiones orales de Pip.',color:'#18569b'},
  harbour_voice: {id:'harbour_voice', title:'English Harbour',subtitle:'Radio Pip',description:'Completaste las nueve conversaciones y sus pruebas de comprensión.',color:'#1ea195'},
  lab_explorer:{id:'lab_explorer',title:'Itsasargi Lab',subtitle:'Diez sellos',description:'Restauraste el puerto con los diez sellos de laboratorio.',color:'#e67c34'},
  itsasargi: { id: 'itsasargi', title: 'Itsasargi', subtitle: 'El faro de Lur', description: 'Reuniste los siete tesoros y guiaste el barco hasta el puerto.', color: '#ffc34c' },
  eguzki: { id: 'eguzki', title: 'Eguzki', subtitle: 'El regreso del sol', description: 'Encontraste las seis letras y reuniste a los guardianes del amanecer.', color: '#ffc34c' },
  water_song: {
    id: 'water_song',
    title: 'Uraren kantua',
    subtitle: 'La canción del agua',
    description: 'Descifraste la carta, repartiste el agua y devolviste su voz a la fuente.',
    color: '#18b6b0',
  },
  valley_keeper: {
    id: 'valley_keeper',
    title: 'Haraneko Zaindaria',
    subtitle: 'Guardián del valle',
    description: 'Has completado todas las escenas de tu recorrido por el valle.',
    color: '#ffc234',
  },
  blitz_champion: {
    id: 'blitz_champion',
    title: 'Mente Relámpago',
    subtitle: 'Reto Diario de Estudio',
    description: 'Resolviste al menos tres pruebas del reto diario a la primera y sin pistas.',
    color: '#f59e0b',
  },
  curious_mind: {
    id: 'curious_mind',
    title: 'Mente Curiosa',
    subtitle: '6 Máquinas Interactivas',
    description: 'Experimentaste con las máquinas vivas de Energía, Partituras, Mates Reales, Mitología, Natura e Historia.',
    color: '#38bdf8',
  },
  portal_voyager: {
    id: 'portal_voyager',
    title: 'Viajero de los Mundos',
    subtitle: 'Portales Dimensionales',
    description: 'Atravesaste los portales hacia el Archipiélago, las Islas, el Bosque, el Observatorio, la Biosfera y la Ciudadela.',
    color: '#a855f7',
  },
  astronomy_navigator: {
    id: 'astronomy_navigator',
    title: 'Astrónomo del Cosmos',
    subtitle: 'Observatorio Cósmico · Astronomía',
    schoolId: 'zientzia',
    description: 'Ordenaste los 8 planetas del Sistema Solar, dominaste las Fases Lunares y calibraste el telescopio.',
    color: '#818cf8',
  },
  energy_architect: {
    id: 'energy_architect',
    title: 'Maestro de la Red Limpia',
    subtitle: 'Observatorio Cósmico · Energía 24h',
    schoolId: 'zientzia',
    description: 'Mantuviste el valle iluminado 24 horas combinando sol, viento, río y baterías limpias sin apagones.',
    color: '#34d399',
  },
  natura_guardian: {
    id: 'natura_guardian',
    title: 'Guardián de la Biosfera',
    subtitle: 'Valle de la Biosfera · Natura',
    schoolId: 'natura',
    description: 'Dominaste la fotosíntesis, el ciclo del agua, las cadenas tróficas y los ecosistemas en el Mundo Natura.',
    color: '#10b981',
  },
  historia_chronicler: {
    id: 'historia_chronicler',
    title: 'Cronista del Tiempo',
    subtitle: 'Ciudadela del Tiempo · Historia',
    schoolId: 'historia',
    description: 'Ordenaste las 5 grandes eras de la Historia y sus inventos clave en la Ciudadela del Tiempo.',
    color: '#d97706',
  },
  ikasigune_master: {
    id: 'ikasigune_master',
    title: 'Leyenda de IkasiGune',
    subtitle: 'Misión 3 · Maestría',
    description: 'Dominaste el Nivel Avanzado, completaste el Arena y personalizaste tu estilo.',
    color: '#eab308',
  },
  pioneers_chronicle: {
    id: 'pioneers_chronicle',
    title: 'Voces de Pioneras',
    subtitle: 'Misión 4 · Mujeres en la Historia',
    description: 'Escuchaste las historias de Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall e Hipatia.',
    color: '#f472b6',
  },
  hands_on_scientist: {
    id: 'hands_on_scientist',
    title: 'Creador de Laboratorio',
    subtitle: 'Talleres Prácticos Interactivos',
    description: 'Completaste al menos 3 laboratorios prácticos construyendo, componiendo, excavando y experimentando.',
    color: '#38bdf8',
  },
  grand_expedition: {
    id: 'grand_expedition',
    title: 'Gran Expedicionario',
    subtitle: 'Misión 5 · Expedición Práctica',
    description: 'Reuniste reliquias 3D por los mundos y completaste experimentos prácticos interdisciplinares.',
    color: '#f59e0b',
  },
  cronicas_historia_badge: {
    id: 'cronicas_historia_badge',
    title: 'Guardián de la Memoria',
    subtitle: 'Misión 6 · Crónicas de Historia',
    description: 'Conociste a Hipatia de Alejandría, excavaste estratos históricos y ordenaste la Línea del Tiempo.',
    color: '#f59e0b',
  },
  arcade_champion: {
    id: 'arcade_champion',
    title: 'Campeón Neo-Retro',
    subtitle: 'Mundo Arcade · 6 Cabinas',
    description: 'Jugaste y puntuaste en al menos 3 cabinas educativas del Mundo Arcade.',
    color: '#e879f9',
  },
  treasure_finder: {
    id: 'treasure_finder',
    title: 'Buscador de Cofres',
    subtitle: 'Tesoros del Valle',
    description: 'Abriste al menos 3 cofres del tesoro interactivos escondidos en el valle.',
    color: '#fbbf24',
  },
  story_keeper: {
    id: 'story_keeper',
    title: 'Cronista del Valle',
    subtitle: 'Historias de IkasiGune',
    description: 'Leíste y exploraste 3 historias interactivas en el Tótem de Crónicas.',
    color: '#fb7185',
  },
};

export const INVENTORY_CATALOG: Record<string, InventoryItem> = {
  brujula_kimu: {
    id: 'brujula_kimu',
    name: 'Brújula de Kimu',
    category: 'tool',
    description: 'Guía tus pasos por los senderos de IkasiGune World y sincroniza el minimapa.',
    accentColor: '#2ea873',
  },
  cuaderno_campo: {
    id: 'cuaderno_campo',
    name: 'Cuaderno de Estudio',
    category: 'tool',
    description: 'Registra lugares descubiertos, estrellas del saber, notas y tu nivel de explorador.',
    accentColor: '#94a3b8',
  },
  eco_patinete: {
    id: 'eco_patinete',
    name: 'Eco-Patinete Volador (V)',
    category: 'tool',
    description: 'Deslizador eléctrico de Zientzia Gunea: pulsa V o el botón de la barra para volar a ras de suelo.',
    accentColor: '#22d3ee',
  },
  trofeo_ku: {
    id: 'trofeo_ku',
    name: 'Maqueta del Puente Ku',
    category: 'trophy',
    description: 'Trofeo geométrico de cristal azul exhibible en Nire Etxea.',
    accentColor: '#2b82d9',
  },
  trofeo_doinu: {
    id: 'trofeo_doinu',
    name: 'Diapasón de Bronce Doinu',
    category: 'trophy',
    description: 'Trofeo acústico del conservatorio exhibible en Nire Etxea.',
    accentColor: '#d97b2b',
  },
  trofeo_bira: {
    id: 'trofeo_bira',
    name: 'Libro Tallado de Bira',
    category: 'trophy',
    description: 'Trofeo literario de madera de roble exhibible en Nire Etxea.',
    accentColor: '#369964',
  },
  trofeo_zientzia: {
    id: 'trofeo_zientzia',
    name: 'Turbina de Zientzia',
    category: 'trophy',
    description: 'Maqueta de energía renovable exhibible en Nire Etxea.',
    accentColor: '#1f9aa8',
  },
  trofeo_natura: {
    id: 'trofeo_natura',
    name: 'Terrario de la Biosfera',
    category: 'trophy',
    description: 'Ecosistema en miniatura con roble vivo y cristal exhibible en Nire Etxea.',
    accentColor: '#10b981',
  },
  trofeo_historia: {
    id: 'trofeo_historia',
    name: 'Reloj Solar de la Ciudadela',
    category: 'trophy',
    description: 'Esfera armilar dorada de las 5 eras de la Historia exhibible en Nire Etxea.',
    accentColor: '#d97706',
  },
  trofeo_esploratzailea: {
    id: 'trofeo_esploratzailea',
    name: 'Estela de IkasiGune',
    category: 'trophy',
    description: 'Emblema conmemorativo otorgado por Kimu al completar la misión de bienvenida.',
    accentColor: '#e2b749',
  },
  trofeo_pioneras: {
    id: 'trofeo_pioneras',
    name: 'Medallón de Pioneras',
    category: 'trophy',
    description: 'Homenaje a Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall, Hipatia y Elbira Zipitria.',
    accentColor: '#f472b6',
  },
  trofeo_expedicion: {
    id: 'trofeo_expedicion',
    name: 'Astrolabio Interdisciplinar',
    category: 'trophy',
    description: 'Trofeo de expedición logrado al reunir reliquias 3D y superar laboratorios prácticos.',
    accentColor: '#f59e0b',
  },
  trofeo_cronicas: {
    id: 'trofeo_cronicas',
    name: 'Códice Dorado del Tiempo',
    category: 'trophy',
    description: 'Reliquia otorgada por Kimu al completar las Crónicas de Historia.',
    accentColor: '#f59e0b',
  },
};

export const AVATAR_JACKET_SWATCHES = [
  { label: 'Bosque', color: '#1f6f63' },
  { label: 'Cantábrico', color: '#2563a8' },
  { label: 'Terracota', color: '#b85038' },
  { label: 'Pizarra', color: '#334155' },
  { label: 'Violeta', color: '#6d3fb5' },
  { label: 'Ocre', color: '#b4741f' },
];

export const AVATAR_SCARF_SWATCHES = [
  { label: 'Ámbar', color: '#d98a36' },
  { label: 'Esmeralda', color: '#2ea873' },
  { label: 'Carmesí', color: '#dc4c4c' },
  { label: 'Cielo', color: '#38bdf8' },
  { label: 'Crema', color: '#e9e4d8' },
];

export const AVATAR_HAIR_SWATCHES = [
  { label: 'Castaño', color: '#2e221d' },
  { label: 'Avellana', color: '#6e472d' },
  { label: 'Dorado', color: '#c49445' },
  { label: 'Azabache', color: '#16181f' },
  { label: 'Cobrizo', color: '#8f3b24' },
];

export const AVATAR_HAIR_STYLES: {
  id: AvatarHairStyle;
  label: Record<AppLanguage, string>;
}[] = [
  { id: 'short', label: { es: 'Corto Deportivo', eu: 'Motza', en: 'Short Crop' } },
  { id: 'bob', label: { es: 'Media Melena', eu: 'Ile Ertaina', en: 'Classic Bob' } },
  { id: 'ponytail', label: { es: 'Coleta Alta', eu: 'Mototsa', en: 'High Ponytail' } },
  { id: 'curly', label: { es: 'Rizado', eu: 'Kizkurra', en: 'Curly Afro' } },
  { id: 'braids', label: { es: 'Dos Trenzas', eu: 'Bi Txirikorda', en: 'Twin Braids' } },
];

export interface HatOption {
  id: AvatarHatId;
  label: string;
  hint: string;
  requiredBadge?: string;
  shopItemId?: string;
}

export const AVATAR_HATS: HatOption[] = [
  { id: 'none', label: 'Sin sombrero', hint: 'Estilo clásico de aventura' },
  { id: 'txapela', label: 'Txapela Vasca', hint: 'Disponible desde el inicio' },
  { id: 'explorer_cap', label: 'Gorra Explorador', hint: 'Disponible desde el inicio' },
  {
    id: 'beret_artist',
    label: 'Boina Artista',
    hint: 'Disponible en IkasiGune Denda',
    shopItemId: 'shop_hat_beret',
  },
  {
    id: 'arcade_headphones',
    label: 'Cascos Neo-Arcade',
    hint: 'Disponible en IkasiGune Denda',
    shopItemId: 'shop_hat_headphones',
  },
  {
    id: 'zientzia_visor',
    label: 'Visor Zientzia',
    hint: 'Desbloqueado con Zientzia Berritzailea o Tienda',
    requiredBadge: 'zientzia_innovator',
    shopItemId: 'shop_hat_visor',
  },
  {
    id: 'star_crown',
    label: 'Corona Estelar',
    hint: 'Desbloqueada con Cazador de Estrellas o Tienda',
    requiredBadge: 'star_hunter',
    shopItemId: 'shop_hat_crown',
  },
  {
    id: 'laurel_crown',
    label: 'Corona de Laurel',
    hint: 'Disponible en IkasiGune Denda · Mundo Historia',
    shopItemId: 'shop_hat_laurel',
  },
];

export interface BackpackOption {
  id: AvatarBackpackId;
  label: Record<AppLanguage, string>;
  shopItemId?: string;
  accentColor: string;
}

export const AVATAR_BACKPACKS: BackpackOption[] = [
  {
    id: 'classic',
    label: { es: 'Mochila Clásica', eu: 'Motxila Klasikoa', en: 'Classic Pack' },
    accentColor: '#9c7853',
  },
  {
    id: 'nature_pack',
    label: { es: 'Mochila Botánica', eu: 'Motxila Botanikoa', en: 'Botanical Pack' },
    shopItemId: 'shop_pack_nature',
    accentColor: '#34d399',
  },
  {
    id: 'music_lute',
    label: { es: 'Laúd Sinfónico', eu: 'Laute Sinfonikoa', en: 'Symphonic Lute' },
    shopItemId: 'shop_pack_lute',
    accentColor: '#f59e0b',
  },
  {
    id: 'astro_pack',
    label: { es: 'Mochila Cósmica', eu: 'Motxila Kosmikoa', en: 'Cosmic Astro Pack' },
    shopItemId: 'shop_pack_astro',
    accentColor: '#38bdf8',
  },
  {
    id: 'scroll_pack',
    label: { es: 'Pergamino y Astrolabio', eu: 'Pergaminoa eta Astrolabioa', en: 'Scroll & Astrolabe Pack' },
    shopItemId: 'shop_pack_scroll',
    accentColor: '#d97706',
  },
  {
    id: 'jet_wings',
    label: { es: 'Alas Propulsoras', eu: 'Hego Propultsatzaileak', en: 'Solar Jet Wings' },
    shopItemId: 'shop_pack_wings',
    accentColor: '#e879f9',
  },
];

export interface HoverboardSkinOption {
  id: HoverboardSkinId;
  label: Record<AppLanguage, string>;
  primaryColor: string;
  glowColor: string;
  shopItemId?: string;
}

export const HOVERBOARD_SKINS: HoverboardSkinOption[] = [
  {
    id: 'cyan',
    label: { es: 'Eco-Cian', eu: 'Eko-Ziana', en: 'Eco-Cyan' },
    primaryColor: '#1e293b',
    glowColor: '#22d3ee',
  },
  {
    id: 'emerald',
    label: { es: 'Biosfera Verde', eu: 'Biosfera Berdea', en: 'Biosphere Emerald' },
    primaryColor: '#14532d',
    glowColor: '#4ade80',
    shopItemId: 'shop_hover_emerald',
  },
  {
    id: 'gold',
    label: { es: 'Rayo Dorado', eu: 'Urrezko Tximista', en: 'Solar Gold' },
    primaryColor: '#78350f',
    glowColor: '#fbbf24',
    shopItemId: 'shop_hover_gold',
  },
  {
    id: 'neon',
    label: { es: 'Pulso Neo-Arcade', eu: 'Neo-Arcade Pultsua', en: 'Neo-Arcade Pulse' },
    primaryColor: '#3b0764',
    glowColor: '#e879f9',
    shopItemId: 'shop_hover_neon',
  },
];

export interface ShopItemDef {
  id: string;
  category: 'outfit' | 'hat' | 'backpack' | 'hoverboard';
  price: number;
  accentColor: string;
  requiredTreasures?: number; // Stars + Relics + Chests
  requiredQuests?: number; // Completed quests
  name: Record<AppLanguage, string>;
  description: Record<AppLanguage, string>;
  applyPatch: {
    jacketColor?: string;
    scarfColor?: string;
    hairColor?: string;
    hat?: AvatarHatId;
    backpack?: AvatarBackpackId;
    hoverboardSkin?: HoverboardSkinId;
  };
}

export const SHOP_CATALOG: ShopItemDef[] = [
  {
    id: 'shop_outfit_sakura',
    category: 'outfit',
    price: 50,
    accentColor: '#f472b6',
    name: { es: 'Chaqueta Sakura & Marfil', eu: 'Sakura eta Boli Jaka', en: 'Sakura & Ivory Jacket' },
    description: {
      es: 'Conjunto vibrante de primavera para pasear por Kimu Plaza.',
      eu: 'Udaberriko jantzi bizia Kimu Plazan ibiltzeko.',
      en: 'Vibrant spring explorer jacket with cream scarf.',
    },
    applyPatch: { jacketColor: '#db2777', scarfColor: '#fef3c7' },
  },
  {
    id: 'shop_outfit_royal',
    category: 'outfit',
    price: 70,
    accentColor: '#38bdf8',
    name: { es: 'Capa Estelar Azul', eu: 'Izarretako Jaka Urdina', en: 'Starlight Cobalt Suit' },
    description: {
      es: 'Uniforme inspirado en los astrónomos del Observatorio Cósmico.',
      eu: 'Behatoki Kosmikoko astronomoetan inspiratutako jantzia.',
      en: 'Uniform inspired by Cosmic Observatory navigators.',
    },
    applyPatch: { jacketColor: '#1d4ed8', scarfColor: '#38bdf8' },
  },
  {
    id: 'shop_outfit_emerald',
    category: 'outfit',
    price: 85,
    accentColor: '#10b981',
    requiredTreasures: 2,
    name: { es: 'Túnica Guardián del Bosque', eu: 'Basoko Zaindariaren Tunika', en: 'Forest Guardian Tunic' },
    description: {
      es: 'Tejido esmeralda y dorado reservado a exploradores con tesoros.',
      eu: 'Altxorrak bildu dituzten esploratzaileentzako esmeralda tunika.',
      en: 'Emerald & gold tunic for seasoned treasure finders.',
    },
    applyPatch: { jacketColor: '#047857', scarfColor: '#fbbf24' },
  },
  {
    id: 'shop_hat_beret',
    category: 'hat',
    price: 60,
    accentColor: '#fb7185',
    name: { es: 'Boina de Artista', eu: 'Artistaren Txapela', en: 'Artist Beret' },
    description: {
      es: 'Boina creativa ideal para músicos de Doinu y escritores de Bira.',
      eu: 'Doinuko musikari eta Birako idazleentzako txapel sortzailea.',
      en: 'Creative crimson beret for Doinu musicians & Bira poets.',
    },
    applyPatch: { hat: 'beret_artist' },
  },
  {
    id: 'shop_hat_headphones',
    category: 'hat',
    price: 90,
    accentColor: '#e879f9',
    name: { es: 'Cascos Neo-Arcade', eu: 'Neo-Arcade Entzungailuak', en: 'Neo-Arcade Headphones' },
    description: {
      es: 'Auriculares luminosos con luces neón para dominar el Mundo Arcade.',
      eu: 'Neon argidun entzungailuak Arcade Munduan distira egiteko.',
      en: 'Glowing neon headphones tuned for Arcade World.',
    },
    applyPatch: { hat: 'arcade_headphones' },
  },
  {
    id: 'shop_pack_nature',
    category: 'backpack',
    price: 80,
    accentColor: '#34d399',
    name: { es: 'Mochila Botánica Viva', eu: 'Motxila Botaniko Bizia', en: 'Living Botanical Pack' },
    description: {
      es: 'Lleva un brote de roble vasco vivo a tu espalda en 3D.',
      eu: 'Eraman euskal haritzaren kimu bizia bizkarrean 3Dn.',
      en: 'Carry a sprouting Basque oak terrarium on your back in 3D.',
    },
    applyPatch: { backpack: 'nature_pack' },
  },
  {
    id: 'shop_pack_lute',
    category: 'backpack',
    price: 100,
    accentColor: '#f59e0b',
    requiredTreasures: 3,
    name: { es: 'Laúd Sinfónico de Madera', eu: 'Egurrezko Laute Sinfonikoa', en: 'Crafted Symphonic Lute' },
    description: {
      es: 'Instrumento de concierto tallado a mano para llevar a la espalda.',
      eu: 'Eskuz landutako kontzertu-instrumentua bizkarrean eramateko.',
      en: 'Hand-carved wooden concert lute worn across your back.',
    },
    applyPatch: { backpack: 'music_lute' },
  },
  {
    id: 'shop_pack_astro',
    category: 'backpack',
    price: 130,
    accentColor: '#38bdf8',
    requiredTreasures: 4,
    name: { es: 'Mochila Propulsora Cósmica', eu: 'Motxila Kosmikoa', en: 'Cosmic Astro Thruster Pack' },
    description: {
      es: 'Doble tanque espacial con núcleo luminoso de Zientzia.',
      eu: 'Zientziako nukleo argitsua duen espazio-motxila bikoitza.',
      en: 'Twin orbital tanks with a glowing Zientzia crystal core.',
    },
    applyPatch: { backpack: 'astro_pack' },
  },
  {
    id: 'shop_pack_wings',
    category: 'backpack',
    price: 180,
    accentColor: '#e879f9',
    requiredQuests: 1,
    name: { es: 'Alas Solares de Energía', eu: 'Eguzki Hego Energetikoak', en: 'Solar Energy Jet Wings' },
    description: {
      es: 'Alas luminosas desplegables en 3D tras completar al menos 1 misión.',
      eu: 'Gutxienez misio 1 osatzean desblokeatzen diren 3D hego argitsuak.',
      en: 'Luminous 3D energy wings unlocked after completing 1 quest.',
    },
    applyPatch: { backpack: 'jet_wings' },
  },
  {
    id: 'shop_hover_emerald',
    category: 'hoverboard',
    price: 75,
    accentColor: '#4ade80',
    name: { es: 'Patinete Biosfera', eu: 'Biosfera Patinetea', en: 'Biosphere Hoverboard' },
    description: {
      es: 'Chasis esmeralda con propulsión verde luminosa.',
      eu: 'Esmeralda koloreko patinetea argi berde biziekin.',
      en: 'Emerald hoverboard deck with glowing green thrusters.',
    },
    applyPatch: { hoverboardSkin: 'emerald' },
  },
  {
    id: 'shop_hover_neon',
    category: 'hoverboard',
    price: 110,
    accentColor: '#e879f9',
    requiredTreasures: 3,
    name: { es: 'Patinete Pulso Neo-Arcade', eu: 'Neo-Arcade Patinetea', en: 'Neo-Arcade Hoverboard' },
    description: {
      es: 'Edición ultravioleta con halo magenta del salón arcade.',
      eu: 'Arcade aretoko magenta argidun edizio ultramorea.',
      en: 'Ultraviolet arcade edition with neon magenta underglow.',
    },
    applyPatch: { hoverboardSkin: 'neon' },
  },
  {
    id: 'shop_hover_gold',
    category: 'hoverboard',
    price: 150,
    accentColor: '#fbbf24',
    requiredQuests: 1,
    name: { es: 'Patinete Rayo Dorado', eu: 'Urrezko Tximista Patinetea', en: 'Solar Gold Hoverboard' },
    description: {
      es: 'Acabado dorado de campeón para volar sobre el valle vasco.',
      eu: 'Txapeldunaren urrezko akabera euskal haranean hegan egiteko.',
      en: 'Champion gold finish to glide across the Basque valley.',
    },
    applyPatch: { hoverboardSkin: 'gold' },
  },
  {
    id: 'shop_outfit_historian',
    category: 'outfit',
    price: 90,
    accentColor: '#d97706',
    name: { es: 'Túnica de Cronista Imperial', eu: 'Kronikari Inperialaren Tunika', en: 'Imperial Chronicler Tunic' },
    description: {
      es: 'Elegante atuendo púrpura y dorado de la Ciudadela del Tiempo.',
      eu: 'Denboraren Ziudadelako jantzi purpura eta urreztatua.',
      en: 'Regal crimson-gold tunic from the Citadel of Time.',
    },
    applyPatch: { jacketColor: '#9f1239', scarfColor: '#fde68a' },
  },
  {
    id: 'shop_hat_laurel',
    category: 'hat',
    price: 85,
    accentColor: '#fbbf24',
    requiredTreasures: 2,
    name: { es: 'Corona de Laurel Dorado', eu: 'Urrezko Ereñotz Koroa', en: 'Golden Laurel Wreath' },
    description: {
      es: 'Símbolo clásico de sabiduría en Grecia, Roma y la Ciudadela.',
      eu: 'Grezia eta Erromako jakituriaren ikur klasikoa.',
      en: 'Classical wreath worn by scholars of Alexandria and Rome.',
    },
    applyPatch: { hat: 'laurel_crown' },
  },
  {
    id: 'shop_pack_scroll',
    category: 'backpack',
    price: 115,
    accentColor: '#d97706',
    requiredTreasures: 3,
    name: { es: 'Mochila de Pergaminos y Astrolabio', eu: 'Pergamino eta Astrolabio Motxila', en: 'Scroll & Astrolabe Pack' },
    description: {
      es: 'Lleva mapas antiguos y un astrolabio dorado a tu espalda en 3D.',
      eu: 'Eraman mapa zaharrak eta urrezko astrolabioa bizkarrean 3Dn.',
      en: 'Wear ancient parchment scrolls and a golden astrolabe in 3D.',
    },
    applyPatch: { backpack: 'scroll_pack' },
  },
];

export const HOME_THEME_CATALOG = {
  bosque: {
    id: 'bosque' as const,
    name: 'Bosque Vasco',
    rugColor: '#3c6e5b',
    sofaColor: '#2f7a53',
    wallTint: '#f2ece1',
    accentLight: '#fff7eb',
  },
  costa: {
    id: 'costa' as const,
    name: 'Costa Cantábrica',
    rugColor: '#255c85',
    sofaColor: '#2b82d9',
    wallTint: '#e8f1f7',
    accentLight: '#e0f2fe',
  },
  atardecer: {
    id: 'atardecer' as const,
    name: 'Atardecer Dorado',
    rugColor: '#8c4932',
    sofaColor: '#c27029',
    wallTint: '#f7eadc',
    accentLight: '#ffedd5',
  },
};

export interface ExplorerLevelInfo {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
}

const LEVEL_TIERS = [
  { xp: 0, title: 'Aprendiz del Valle' },
  { xp: 150, title: 'Explorador Curioso' },
  { xp: 350, title: 'Ingeniero Joven' },
  { xp: 650, title: 'Maestro de Academias' },
  { xp: 1000, title: 'Sabio de IkasiGune' },
  { xp: 1450, title: 'Leyenda del Valle' },
];

export class InventorySystem {
  static getStarterItemIds(): string[] {
    return ['brujula_kimu', 'cuaderno_campo', 'eco_patinete'];
  }

  static getItems(ids: string[]): InventoryItem[] {
    return ids
      .map((id) => INVENTORY_CATALOG[id])
      .filter((item): item is InventoryItem => Boolean(item));
  }

  static getBadges(ids: string[]): BadgeDefinition[] {
    return ids
      .map((id) => BADGE_CATALOG[id])
      .filter((badge): badge is BadgeDefinition => Boolean(badge));
  }

  static getAllBadges(): BadgeDefinition[] {
    return Object.values(BADGE_CATALOG);
  }

  static getExplorerLevel(totalPoints: number): ExplorerLevelInfo {
    let idx = 0;
    for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
      if (totalPoints >= LEVEL_TIERS[i].xp) {
        idx = i;
        break;
      }
    }
    const currentMin = LEVEL_TIERS[idx].xp;
    const nextTier = LEVEL_TIERS[idx + 1];
    const nextLevelXp = nextTier ? nextTier.xp : currentMin + 400;
    const progressPct = nextTier
      ? Math.min(100, Math.round(((totalPoints - currentMin) / (nextLevelXp - currentMin)) * 100))
      : 100;

    return {
      level: idx + 1,
      title: LEVEL_TIERS[idx].title,
      currentXp: totalPoints,
      nextLevelXp,
      progressPct,
    };
  }
}
