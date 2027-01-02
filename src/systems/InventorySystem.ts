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
  galtzagorri_finder: {
    id: 'galtzagorri_finder',
    title: 'Amigo de los Galtzagorris',
    subtitle: 'Mitología Viva del Valle',
    description: 'Encontraste a los 6 traviesos galtzagorris escondidos por los rincones de Kimu Plaza y el valle.',
    color: '#ef4444',
  },
  arena_gold: {
    id: 'arena_gold',
    title: 'Relámpago de Oro',
    subtitle: 'IkasiGune Arena · Medalla de Oro',
    description: 'Completaste el circuito de los 8 anillos en 22 segundos o menos con tu Eco-Patinete.',
    color: '#facc15',
  },
  korrika_runner: {
    id: 'korrika_runner',
    title: 'Corredor de Korrika',
    subtitle: 'Mundo Arcade · Korrika World 3D',
    description: 'Completaste tu primera carrera educativa en la cabina central Korrika World 3D.',
    color: '#38bdf8',
  },
  korrika_champion: {
    id: 'korrika_champion',
    title: 'Campeón de Korrika',
    subtitle: 'Mundo Arcade · Maestría Korrika',
    description: 'Alcanzaste 1.500 puntos, una racha de 6 portales o derrotaste al Dron-Jefe en Korrika World.',
    color: '#fbbf24',
  },
  postal_artist: {
    id: 'postal_artist',
    title: 'Artista Postal del Valle',
    subtitle: 'Mundo de Arte · Taller de Postales',
    description: 'Creaste y guardaste tu primera postal artística o foto 3D en la Galería del Puente.',
    color: '#f43f5e',
  },
  postal_master: {
    id: 'postal_master',
    title: 'Maestro del Correo Mágico',
    subtitle: 'Mundo de Arte · Maestría Postal',
    description: 'Exportaste una postal animada (GIF, vídeo o PDF) o creaste 3 obras en el Taller de Postales.',
    color: '#fbbf24',
  },
  daily_champion: {
    id: 'daily_champion',
    title: 'Espíritu del Valle',
    subtitle: 'Kimu Plaza · Aventura del Día',
    description: 'Completaste los 3 retos de una Aventura del Día de Kimu y abriste el Cofre Diario.',
    color: '#34d399',
  },
  wonder_explorer: {
    id: 'wonder_explorer',
    title: 'Explorador de Maravillas',
    subtitle: 'Biomas 3D · Juguetes del Valle',
    description: 'Activaste al menos 3 juguetes 3D interactivos repartidos por Ku, Natura, Zientzia e Historia.',
    color: '#38bdf8',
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

export const AVATAR_JACKET_SWATCHES: { label: Record<AppLanguage, string>; color: string }[] = [
  { label: { es: 'Bosque', eu: 'Basoa', en: 'Forest' }, color: '#1f6f63' },
  { label: { es: 'Cantábrico', eu: 'Kantauria', en: 'Ocean' }, color: '#2563a8' },
  { label: { es: 'Terracota', eu: 'Terrakota', en: 'Terracotta' }, color: '#b85038' },
  { label: { es: 'Pizarra', eu: 'Arbela', en: 'Slate' }, color: '#334155' },
  { label: { es: 'Violeta', eu: 'Morea', en: 'Violet' }, color: '#6d3fb5' },
  { label: { es: 'Ocre', eu: 'Okrea', en: 'Ochre' }, color: '#b4741f' },
];

export const AVATAR_SCARF_SWATCHES: { label: Record<AppLanguage, string>; color: string }[] = [
  { label: { es: 'Ámbar', eu: 'Anbarra', en: 'Amber' }, color: '#d98a36' },
  { label: { es: 'Esmeralda', eu: 'Esmeralda', en: 'Emerald' }, color: '#2ea873' },
  { label: { es: 'Carmesí', eu: 'Karmesina', en: 'Crimson' }, color: '#dc4c4c' },
  { label: { es: 'Cielo', eu: 'Zerua', en: 'Sky' }, color: '#38bdf8' },
  { label: { es: 'Crema', eu: 'Krema', en: 'Cream' }, color: '#e9e4d8' },
];

export const AVATAR_HAIR_SWATCHES: { label: Record<AppLanguage, string>; color: string }[] = [
  { label: { es: 'Castaño', eu: 'Gaztaina', en: 'Chestnut' }, color: '#2e221d' },
  { label: { es: 'Avellana', eu: 'Hurra', en: 'Hazel' }, color: '#6e472d' },
  { label: { es: 'Dorado', eu: 'Urrea', en: 'Golden' }, color: '#c49445' },
  { label: { es: 'Azabache', eu: 'Beltza', en: 'Jet Black' }, color: '#16181f' },
  { label: { es: 'Cobrizo', eu: 'Kobrea', en: 'Copper' }, color: '#8f3b24' },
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
  { id: 'long', label: { es: 'Melena Larga', eu: 'Ile Luzea', en: 'Long Hair' } },
  { id: 'long_fringe', label: { es: 'Larga con Flequillo', eu: 'Luzea Kopetarekin', en: 'Long with Fringe' } },
  { id: 'fade', label: { es: 'Degradado', eu: 'Degradatua', en: 'Fade' } },
  { id: 'quiff', label: { es: 'Tupé', eu: 'Tupea', en: 'Quiff' } },
  { id: 'curtain', label: { es: 'Cortina', eu: 'Erdiko marra', en: 'Curtains' } },
  { id: 'sidepart', label: { es: 'Raya al lado', eu: 'Alboko marra', en: 'Side Part' } },
  { id: 'buzz', label: { es: 'Rapado', eu: 'Arrasa', en: 'Buzz Cut' } },
  { id: 'pixie', label: { es: 'Pixie', eu: 'Pixie', en: 'Pixie' } },
  { id: 'wavy', label: { es: 'Ondas largas', eu: 'Uhin luzeak', en: 'Long Waves' } },
  { id: 'spacebuns', label: { es: 'Dos moños', eu: 'Bi moto', en: 'Space Buns' } },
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
  category: 'outfit' | 'hat' | 'backpack' | 'hoverboard' | 'home';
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
    id: 'shop_hat_visor',
    category: 'hat',
    price: 95,
    accentColor: '#38bdf8',
    name: { es: 'Visor Zientzia', eu: 'Zientzia Bisorea', en: 'Zientzia Visor' },
    description: {
      es: 'Visor óptico futurista del Observatorio Cósmico de Zientzia.',
      eu: 'Zientziako Behatoki Kosmikoko bisore optiko futurista.',
      en: 'Futuristic optical visor from the Zientzia Cosmic Observatory.',
    },
    applyPatch: { hat: 'zientzia_visor' },
  },
  {
    id: 'shop_hat_crown',
    category: 'hat',
    price: 120,
    accentColor: '#fbbf24',
    requiredTreasures: 3,
    name: { es: 'Corona Estelar', eu: 'Izarretako Koroa', en: 'Starlight Crown' },
    description: {
      es: 'Diadema luminosa reservada a grandes exploradores de estrellas.',
      eu: 'Izar-ehiztari handientzako koroa argitsua.',
      en: 'Luminous starlight crown for dedicated valley star hunters.',
    },
    applyPatch: { hat: 'star_crown' },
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
  // NIRE ETXEA 3D HOME DECOR ITEMS (Phase 3)
  {
    id: 'shop_home_gramophone',
    category: 'home',
    price: 75,
    accentColor: '#f59e0b',
    name: { es: 'Gramófono de Doinu', eu: 'Doinuko Gramofonoa', en: 'Doinu Brass Gramophone' },
    description: {
      es: 'Bocina de latón y disco giratorio que decora tu mesa en Nire Etxea.',
      eu: 'Letoizko bozgorailu eta disko birakaria zure Nire Etxea apaintzeko.',
      en: 'Spinning brass horn gramophone displayed on your desk in Nire Etxea.',
    },
    applyPatch: {},
  },
  {
    id: 'shop_home_oak_bonsai',
    category: 'home',
    price: 65,
    accentColor: '#22c55e',
    name: { es: 'Roble de Gernika en Maceta', eu: 'Gernikako Haritz Txikia', en: 'Mini Gernika Oak' },
    description: {
      es: 'Un brote vivo de haritza en cerámica artesanal junto al ventanal de tu casa.',
      eu: 'Zeramikazko loreontzian hazten den haritz kimu bizia zure etxean.',
      en: 'A sprouting Basque oak bonsai in handmade pottery by your window.',
    },
    applyPatch: {},
  },
  {
    id: 'shop_home_orrery',
    category: 'home',
    price: 110,
    accentColor: '#38bdf8',
    requiredTreasures: 2,
    name: { es: 'Planetario de Hipatia', eu: 'Hipatiaren Planetarioa', en: 'Hypatia’s Brass Orrery' },
    description: {
      es: 'Sistema solar mecánico en latón con planetas orbitando en vivo en Nire Etxea.',
      eu: 'Planetak zuzenean biraka dituen letoizko eguzki-sistema mekanikoa.',
      en: 'Animated mechanical brass solar system orbiting inside Nire Etxea.',
    },
    applyPatch: {},
  },
  {
    id: 'shop_home_flysch_fossil',
    category: 'home',
    price: 95,
    accentColor: '#a78bfa',
    name: { es: 'Amonite del Flysch de Zumaia', eu: 'Zumaiako Flyscheko Amonitea', en: 'Zumaia Flysch Ammonite' },
    description: {
      es: 'Vitrina geológica con una espiral fósil de 66 millones de años para tu hogar.',
      eu: '66 milioi urteko fosil kiribila beirazko erakusleihoan zure etxerako.',
      en: 'Illuminated display case holding a 66-million-year-old coastal fossil.',
    },
    applyPatch: {},
  },
  {
    id: 'shop_home_galtzagorri_lamp',
    category: 'home',
    price: 125,
    accentColor: '#ef4444',
    requiredTreasures: 3,
    name: { es: 'Farol de los Galtzagorris', eu: 'Galtzagorrien Farola', en: 'Galtzagorri Firefly Lantern' },
    description: {
      es: 'Lámpara flotante rojo-oro que baña el sofá de Nire Etxea en luz mágica.',
      eu: 'Nire Etxeko sofa argi magiko gorri-urrezkoz betetzen duen farol hegalaria.',
      en: 'Floating crimson-gold lantern bathing your cozy reading sofa in warm glow.',
    },
    applyPatch: {},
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

export type ArenaMedal = 'gold' | 'silver' | 'bronze' | null;

export function getArenaMedal(timeSec: number | null): ArenaMedal {
  if (timeSec === null || !Number.isFinite(timeSec) || timeSec <= 0) return null;
  if (timeSec <= 22) return 'gold';
  if (timeSec <= 32) return 'silver';
  if (timeSec <= 45) return 'bronze';
  return null;
}

export function getLocalizedArenaMedal(medal: Exclude<ArenaMedal, null>, lang: AppLanguage): string {
  const labels: Record<Exclude<ArenaMedal, null>, Record<AppLanguage, string>> = {
    gold: { es: 'Medalla de Oro', eu: 'Urrezko Domina', en: 'Gold Medal' },
    silver: { es: 'Medalla de Plata', eu: 'Zilarrezko Domina', en: 'Silver Medal' },
    bronze: { es: 'Medalla de Bronce', eu: 'Brontzezko Domina', en: 'Bronze Medal' },
  };
  return labels[medal][lang];
}

// Smooth 30-level progression curve (Lv.1 = 0 XP up to Lv.30 = 12,470 XP)
const LEVEL_RANK_NAMES = [
  'Viajero Recién Llegado',
  'Explorador de Kimu',
  'Aprendiz de los 8 Mundos',
  'Constructor del Valle',
  'Navegante del Cantábrico',
  'Guardián del Tiempo y Biosfera',
  'Tejedor de Melodías y Versos',
  'Maestro de las Pioneras',
  'Sabio de IkasiGune',
  'Leyenda de Itsaso',
];

const LEVEL_TIERS = Array.from({ length: 30 }, (_, idx) => {
  const xp = idx === 0 ? 0 : Math.round(idx * 120 + idx * idx * 10.6);
  const rankIdx = Math.min(LEVEL_RANK_NAMES.length - 1, Math.floor(idx / 3));
  return { xp, title: LEVEL_RANK_NAMES[rankIdx] };
});

const HAT_I18N: Partial<Record<AvatarHatId, Record<AppLanguage, { label: string; hint: string }>>> = {
  none: {
    es: { label: 'Sin sombrero', hint: 'Estilo clásico de aventura' },
    eu: { label: 'Txapelik gabe', hint: 'Abentura estilo klasikoa' },
    en: { label: 'No hat', hint: 'Classic explorer style' },
  },
  txapela: {
    es: { label: 'Txapela Vasca', hint: 'Disponible desde el inicio' },
    eu: { label: 'Euskal Txapela', hint: 'Hasieratik eskuragarri' },
    en: { label: 'Basque Txapela', hint: 'Available from the start' },
  },
  explorer_cap: {
    es: { label: 'Gorra Explorador', hint: 'Disponible desde el inicio' },
    eu: { label: 'Esploratzaile Txanoa', hint: 'Hasieratik eskuragarri' },
    en: { label: 'Explorer Cap', hint: 'Available from the start' },
  },
  beret_artist: {
    es: { label: 'Boina Artista', hint: 'Disponible en IkasiGune Denda' },
    eu: { label: 'Artistaren Txapela', hint: 'IkasiGune Dendan eskuragarri' },
    en: { label: 'Artist Beret', hint: 'Available in IkasiGune Shop' },
  },
  arcade_headphones: {
    es: { label: 'Cascos Neo-Arcade', hint: 'Disponible en IkasiGune Denda' },
    eu: { label: 'Neo-Arcade Entzungailuak', hint: 'IkasiGune Dendan eskuragarri' },
    en: { label: 'Neo-Arcade Headphones', hint: 'Available in IkasiGune Shop' },
  },
  zientzia_visor: {
    es: { label: 'Visor Zientzia', hint: 'Desbloqueado con Zientzia Berritzailea o Tienda' },
    eu: { label: 'Zientzia Bisorea', hint: 'Zientzia Berritzailea dominarekin edo Dendan' },
    en: { label: 'Zientzia Visor', hint: 'Unlocked via Science Innovator badge or Shop' },
  },
  star_crown: {
    es: { label: 'Corona Estelar', hint: 'Desbloqueada con Cazador de Estrellas o Tienda' },
    eu: { label: 'Izarretako Koroa', hint: 'Izar-Ehiztaria dominarekin edo Dendan' },
    en: { label: 'Starlight Crown', hint: 'Unlocked via Star Hunter badge or Shop' },
  },
  laurel_crown: {
    es: { label: 'Corona de Laurel', hint: 'Disponible en IkasiGune Denda · Mundo Historia' },
    eu: { label: 'Ereñotz Koroa', hint: 'IkasiGune Dendan · Historia Mundua' },
    en: { label: 'Golden Laurel Wreath', hint: 'Available in IkasiGune Shop · History World' },
  },
};

const HOME_THEME_I18N: Record<'bosque' | 'costa' | 'atardecer', Record<AppLanguage, string>> = {
  bosque: { es: 'Bosque Vasco', eu: 'Euskal Basoa', en: 'Basque Forest' },
  costa: { es: 'Costa Cantábrica', eu: 'Kantauri Kosta', en: 'Cantabrian Coast' },
  atardecer: { es: 'Atardecer Dorado', eu: 'Urrezko Ilunabarra', en: 'Golden Sunset' },
};

const BADGE_I18N: Record<string, { eu: { title: string; description: string }; en: { title: string; description: string } }> = {
  ku_architect: {
    eu: { title: 'Ku Arkitektoa', description: 'Matematikako zubia eraiki zenuen neurriak eta eragiketak zehaztasunez kalkulatuz.' },
    en: { title: 'Ku Architect', description: 'Built the math bridge by calculating lengths and operations accurately.' },
  },
  doinu_musician: {
    eu: { title: 'Doinu Musikaria', description: 'Doinuko estudio interaktiboan melodia-sekuentziak jo zenituen.' },
    en: { title: 'Doinu Musician', description: 'Performed melodic sequences inside the Doinu music studio.' },
  },
  bira_speaker: {
    eu: { title: 'Bira Hizlaria', description: 'Euskarazko esaldien eraikuntza menderatu zenuen Birako liburutegian.' },
    en: { title: 'Bira Speaker', description: 'Mastered Basque sentence building in the Bira library.' },
  },
  zientzia_innovator: {
    eu: { title: 'Zientzia Berritzailea', description: 'Energia eolikoa, eguzkia eta hidraulikoa orekatu zenituen hiria elikatzeko.' },
    en: { title: 'Science Innovator', description: 'Balanced wind, solar, and hydro power to supply clean energy.' },
  },
  arena_athlete: {
    eu: { title: 'Arenako Atleta', description: 'Estadioko 8 eraztun argitsuen lasterketa osatu zenuen.' },
    en: { title: 'Arena Athlete', description: 'Completed the timed 8-ring energy race at the stadium.' },
  },
  star_hunter: {
    eu: { title: 'Izar-Ehiztaria', description: 'Haraneko zubi, mendi eta plataformetan gutxienez 6 Jakintza Izar bildu zenituen.' },
    en: { title: 'Star Hunter', description: 'Collected at least 6 Knowledge Stars across bridges, hills, and platforms.' },
  },
  ikasigune_explorer: {
    eu: { title: 'IkasiGune Esploratzailea', description: 'Lehen hiru akademiak esploratu, erronkak gainditu eta Kimu Plazara itzuli zinen.' },
    en: { title: 'IkasiGune Explorer', description: 'Explored the three starter academies, completed their challenges, and returned to Kimu Plaza.' },
  },
  melody_keeper: {
    eu: { title: 'Haraneko Belarria', description: 'Harri Musikaletan Do-Mi-Sol-La melodia sekretua jo zenuen.' },
    en: { title: 'Valley Ear', description: 'Played the secret C-E-G-A melody on the Musical Stones.' },
  },
  valley_guardian: {
    eu: { title: 'Haraneko Zaindaria', description: 'Zientzia Gunea orekatu, Jolas Parkea aurkitu eta Jakintza Izarrak bildu zenituen.' },
    en: { title: 'Valley Guardian', description: 'Balanced Science Hub, discovered Jolas Parkea, and gathered Knowledge Stars.' },
  },
  island_crew: {
    eu: { title: 'Itsaso', description: 'Zortzi izakiak bildu eta uhartearen sekretua argitu zenuen.' },
    en: { title: 'Itsaso', description: 'Rescued all eight creatures and uncovered the island’s secret.' },
  },
  pip_echo: {
    eu: { title: 'Echo', description: 'Pipen ahozko misioetako 27 esaldiak gainditu zenituen.' },
    en: { title: 'Echo', description: 'Passed all 27 spoken lines across Pip’s English missions.' },
  },
  harbour_voice: {
    eu: { title: 'English Harbour', description: 'Bederatzi elkarrizketak eta ulermen probak osatu zenituen.' },
    en: { title: 'English Harbour', description: 'Completed all nine conversations and comprehension checks.' },
  },
  lab_explorer: {
    eu: { title: 'Itsasargi Lab', description: 'Hamar laborategiko zigiluak bildu eta portua berreskuratu zenuen.' },
    en: { title: 'Itsasargi Lab', description: 'Restored the harbour with all ten 3D lab stamps.' },
  },
  itsasargi: {
    eu: { title: 'Itsasargi', description: 'Zazpi altxorrak bildu eta ontzia portura gidatu zenuen.' },
    en: { title: 'Itsasargi', description: 'Collected all seven treasures and guided Lur’s ship home.' },
  },
  eguzki: {
    eu: { title: 'Eguzki', description: 'Sei letrak aurkitu eta egunsentiko zaindariak elkartu zenituen.' },
    en: { title: 'Eguzki', description: 'Found all six letters and reunited the dawn guardians.' },
  },
  water_song: {
    eu: { title: 'Uraren kantua', description: 'Gutuna argitu, ura banatu eta iturriari bere ahotsa itzuli zenion.' },
    en: { title: 'Water Song', description: 'Decoded the letter, balanced the water, and restored the fountain’s voice.' },
  },
  valley_keeper: {
    eu: { title: 'Haraneko Zaindaria', description: 'Haraneko ibilbideko eszena guztiak osatu dituzu.' },
    en: { title: 'Valley Keeper', description: 'Completed every scene along your valley adventure.' },
  },
  blitz_champion: {
    eu: { title: 'Tximista Burua', description: 'Eguneko erronkako gutxienez hiru proba lehen saiakeran eta pistarik gabe ebatzi zenituen.' },
    en: { title: 'Blitz Champion', description: 'Solved at least three daily challenge tasks unaided on the first try.' },
  },
  curious_mind: {
    eu: { title: 'Burmuin Jakin-mina', description: 'Mundu bakoitzeko makina interaktiboekin esperimentatu zenuen.' },
    en: { title: 'Curious Mind', description: 'Experimented with the interactive learning machines across the worlds.' },
  },
  portal_voyager: {
    eu: { title: 'Munduen Bidaiaria', description: 'Atari dimentsionalak zeharkatu zenituen haraneko munduak esploratzeko.' },
    en: { title: 'Portal Voyager', description: 'Crossed dimensional portals to explore the themed worlds.' },
  },
  astronomy_navigator: {
    eu: { title: 'Kosmoseko Astronomoa', description: 'Eguzki-sistemako 8 planetak ordenatu, Ilargiaren faseak menderatu eta teleskopioa kalibratu zenuen.' },
    en: { title: 'Cosmos Astronomer', description: 'Ordered all 8 planets, mastered lunar phases, and calibrated the telescope.' },
  },
  energy_architect: {
    eu: { title: 'Sare Garbiaren Maisua', description: 'Harana 24 orduz argituta mantendu zenuen energia berriztagarriak konbinatuz.' },
    en: { title: 'Clean Grid Architect', description: 'Kept the valley powered for 24 hours with clean renewable energy.' },
  },
  natura_guardian: {
    eu: { title: 'Biosferaren Zaindaria', description: 'Fotosintesia, uraren zikloa, kate trofikoak eta ekosistemak menderatu zenituen.' },
    en: { title: 'Biosphere Guardian', description: 'Mastered photosynthesis, the water cycle, food webs, and ecosystems.' },
  },
  historia_chronicler: {
    eu: { title: 'Denboraren Kronikaria', description: 'Historiako 5 aro handiak eta haien asmakizunak ordenatu zenituen.' },
    en: { title: 'Time Chronicler', description: 'Ordered the 5 great eras of history and their key inventions.' },
  },
  ikasigune_master: {
    eu: { title: 'IkasiGuneko Kondaira', description: 'Maila aurreratua, Arena lasterketa eta zure estiloaren pertsonalizazioa osatu zenituen.' },
    en: { title: 'IkasiGune Legend', description: 'Mastered advanced challenges, completed the Arena race, and customized your style.' },
  },
  pioneers_chronicle: {
    eu: { title: 'Aitzindarien Ahotsak', description: 'Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall eta Hipatiaren istorioak entzun zenituen.' },
    en: { title: 'Voices of Pioneers', description: 'Met Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall, and Hypatia.' },
  },
  hands_on_scientist: {
    eu: { title: 'Laborategiko Sortzailea', description: 'Gutxienez 3 laborategi praktiko osatu zenituen eraikiz, konposatuz eta esperimentatuz.' },
    en: { title: 'Hands-On Maker', description: 'Completed at least 3 hands-on labs by building, composing, digging, and experimenting.' },
  },
  grand_expedition: {
    eu: { title: 'Espedizio Handiko Bidaiaria', description: 'Munduetako 3D errelikiak bildu eta diziplinarteko esperimentuak osatu zenituen.' },
    en: { title: 'Grand Explorer', description: 'Gathered 3D field relics across worlds and completed cross-subject labs.' },
  },
  cronicas_historia_badge: {
    eu: { title: 'Memoriaren Zaindaria', description: 'Alexandriako Hipatia ezagutu, estratu historikoak induskatu eta Denbora-Lerroa ordenatu zenuen.' },
    en: { title: 'Keeper of Memory', description: 'Met Hypatia of Alexandria, excavated strata, and restored the timeline.' },
  },
  arcade_champion: {
    eu: { title: 'Neo-Retro Txapelduna', description: 'Arcade Munduko gutxienez 3 kabina hezitzailetan jokatu eta puntuatu zenuen.' },
    en: { title: 'Neo-Retro Champion', description: 'Played and scored on at least 3 learning cabinets in Arcade World.' },
  },
  treasure_finder: {
    eu: { title: 'Altxor-Bilatzailea', description: 'Haranean ezkutatutako gutxienez 3 altxor-kutxa ireki zenituen.' },
    en: { title: 'Treasure Finder', description: 'Unlocked at least 3 hidden treasure chests across the valley.' },
  },
  story_keeper: {
    eu: { title: 'Haraneko Kronikaria', description: 'Kroniken Totemean 3 istorio interaktibo irakurri eta esploratu zenituen.' },
    en: { title: 'Story Keeper', description: 'Read and explored 3 interactive stories at the Chronicles Totem.' },
  },
  galtzagorri_finder: {
    eu: { title: 'Galtzagorrien Laguna', description: 'Kimu Plazan eta haranean ezkutatutako 6 galtzagorri bihurriak aurkitu zenituen.' },
    en: { title: 'Friend of the Galtzagorris', description: 'Found all 6 mischievous Basque galtzagorris hiding across the valley.' },
  },
  arena_gold: {
    eu: { title: 'Urrezko Tximista', description: 'Arenako 8 eraztunen lasterketa 22 segundo edo gutxiagoan osatu zenuen.' },
    en: { title: 'Golden Lightning', description: 'Finished the 8-ring Arena race in 22 seconds or less on your hoverboard.' },
  },
  korrika_runner: {
    eu: { title: 'Korrika Korrikalaria', description: 'Zure lehen 3D lasterketa hezitzailea osatu zenuen Korrika World kabina nagusian.' },
    en: { title: 'Korrika Runner', description: 'Completed your first 3D educational run at the central Korrika World pod.' },
  },
  korrika_champion: {
    eu: { title: 'Korrika Txapelduna', description: '1.500 puntu, 6 atariko bolada edo Dron-Buruzagia garaitu zenuen Korrika World-en.' },
    en: { title: 'Korrika Champion', description: 'Reached 1,500 points, a 6-gate streak, or defeated the Boss Drone in Korrika World.' },
  },
  postal_artist: {
    eu: { title: 'Haraneko Postal Artista', description: 'Zure lehen postal artistikoa edo 3D argazkia sortu eta gorde zenuen Zubiko Galerian.' },
    en: { title: 'Valley Postcard Artist', description: 'Created and saved your first animated postcard or 3D valley photo in the Bridge Gallery.' },
  },
  postal_master: {
    eu: { title: 'Posta Magikoaren Maisua', description: 'Postal animatu bat esportatu (GIF, bideoa edo PDF) edo 3 obra sortu zenituen Postalen Tailerrean.' },
    en: { title: 'Master Postcard Maker', description: 'Exported an animated postcard (GIF, video, or PDF) or created 3 artworks in Postcard Studio.' },
  },
  daily_champion: {
    eu: { title: 'Haraneko Espiritua', description: 'Kimuren Eguneroko Abenturako 3 erronkak osatu eta Eguneroko Kutxa ireki zenuen.' },
    en: { title: 'Spirit of the Valley', description: 'Completed all 3 goals of Kimu’s Daily Adventure and opened the Daily Chest.' },
  },
  wonder_explorer: {
    eu: { title: 'Mirarien Esploratzailea', description: 'Ku, Natura, Zientzia eta Historiako gutxienez 3 3D jostailu interaktibo aktibatu zenituen.' },
    en: { title: 'Wonder Explorer', description: 'Activated at least 3 interactive 3D biome toys across Ku, Natura, Zientzia, and Historia.' },
  },
};

const ITEM_I18N: Record<string, { eu: { name: string; description: string }; en: { name: string; description: string } }> = {
  brujula_kimu: {
    eu: { name: 'Kimuren Iparrorratza', description: 'Zure pausoak gidatzen ditu haranean zehar eta minimapa sinkronizatzen du.' },
    en: { name: 'Kimu’s Compass', description: 'Guides your steps along the valley trails and syncs your minimap.' },
  },
  cuaderno_campo: {
    eu: { name: 'Ikasketa Koadernoa', description: 'Aurkitutako lekuak, jakintza izarrak eta zure esploratzaile maila gordetzen ditu.' },
    en: { name: 'Field Study Journal', description: 'Tracks discovered places, knowledge stars, notes, and explorer level.' },
  },
  eco_patinete: {
    eu: { name: 'Eko-Aeropatinetea (V)', description: 'Zientzia Guneko irristagailu elektrikoa: sakatu V azkar ibiltzeko.' },
    en: { name: 'Eco-Hoverboard (V)', description: 'Electric glider from Science Hub: press V to glide rapidly above ground.' },
  },
  trofeo_ku: {
    eu: { name: 'Ku Zubiaren Maketa', description: 'Nire Etxean erakusteko kristalezko garaikur geometrikoa.' },
    en: { name: 'Ku Bridge Model', description: 'Blue crystal geometric trophy displayed in Nire Etxea.' },
  },
  trofeo_doinu: {
    eu: { name: 'Doinu Brontzezko Diapasoia', description: 'Nire Etxean erakusteko kontserbatorioko garaikur akustikoa.' },
    en: { name: 'Doinu Bronze Tuning Fork', description: 'Acoustic conservatory trophy displayed in Nire Etxea.' },
  },
  trofeo_bira: {
    eu: { name: 'Birako Liburu Zizelkatua', description: 'Nire Etxean erakusteko haritz-egurrezko literatura garaikurra.' },
    en: { name: 'Carved Bira Book', description: 'Oak-wood literary trophy displayed in Nire Etxea.' },
  },
  trofeo_zientzia: {
    eu: { name: 'Zientzia Turbina', description: 'Nire Etxean erakusteko energia berriztagarriaren maketa.' },
    en: { name: 'Zientzia Turbine', description: 'Clean energy scale model displayed in Nire Etxea.' },
  },
  trofeo_natura: {
    eu: { name: 'Biosferako Terrarioa', description: 'Haritz biziarekin eta kristalekin egindako ekosistema txikia.' },
    en: { name: 'Biosphere Terrarium', description: 'Miniature living oak ecosystem displayed in Nire Etxea.' },
  },
  trofeo_historia: {
    eu: { name: 'Ziudadelako Eguzki-Erlojua', description: 'Historiako 5 aroen urrezko esfera armilarra.' },
    en: { name: 'Citadel Sundial', description: 'Golden armillary sphere of the 5 historical eras.' },
  },
  trofeo_esploratzailea: {
    eu: { name: 'IkasiGune Hilarria', description: 'Ongi-etorri misioa osatzean Kimuk emandako garaikurra.' },
    en: { name: 'IkasiGune Stele', description: 'Commemorative emblem awarded by Kimu for the welcome quest.' },
  },
  trofeo_pioneras: {
    eu: { name: 'Aitzindarien Domina', description: 'Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall, Hipatia eta Elbira Zipitriari omenaldia.' },
    en: { name: 'Pioneers Medallion', description: 'Tribute to Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall, Hypatia, and Elbira Zipitria.' },
  },
  trofeo_expedicion: {
    eu: { name: 'Astrolabio Diziplinartekoa', description: '3D errelikiak bildu eta laborategi praktikoak gainditzean lortutako garaikurra.' },
    en: { name: 'Interdisciplinary Astrolabe', description: 'Expedition trophy earned from 3D relics and hands-on labs.' },
  },
  trofeo_cronicas: {
    eu: { name: 'Denboraren Urrezko Kodizea', description: 'Historiako Kronikak osatzean Kimuk emandako errelikia.' },
    en: { name: 'Golden Codex of Time', description: 'Relic awarded by Kimu upon completing the Chronicles of History.' },
  },
};

export function getLocalizedHat(hat: HatOption, lang: AppLanguage): { label: string; hint: string } {
  return HAT_I18N[hat.id]?.[lang] ?? { label: hat.label, hint: hat.hint };
}

export function getLocalizedHomeThemeName(themeId: 'bosque' | 'costa' | 'atardecer', lang: AppLanguage): string {
  return HOME_THEME_I18N[themeId]?.[lang] ?? HOME_THEME_CATALOG[themeId].name;
}

export function getLocalizedBadge(badge: BadgeDefinition, lang: AppLanguage): { title: string; description: string } {
  if (lang === 'es') return { title: badge.title, description: badge.description };
  return BADGE_I18N[badge.id]?.[lang] ?? { title: badge.title, description: badge.description };
}

export function getLocalizedItem(item: InventoryItem, lang: AppLanguage): { name: string; description: string } {
  if (lang === 'es') return { name: item.name, description: item.description };
  return ITEM_I18N[item.id]?.[lang] ?? { name: item.name, description: item.description };
}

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
