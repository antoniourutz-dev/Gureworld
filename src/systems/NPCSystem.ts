import { memories } from '../aventura/chapter1';
import { cast } from './WaterSong';
import { translator } from '../valley/puzzles';
import {
  AcademyId,
  AppLanguage,
  DialogueSession,
  PedagogicalProgress,
  SceneId,
} from '../types/world';

export interface NPCDefinition {
  id: string;
  name: string;
  role: string;
  scene: SceneId;
  position: [number, number, number];
  yaw: number;
  shirtColor: string;
  scarfColor: string;
  hairColor: string;
  isPioneer?: boolean;
  accentColor?: string;
  labAcademyId?: AcademyId;
  patrolWaypoints?: [number, number, number][];
  patrolSpeed?: number;
}

export const WORLD_NPCS: NPCDefinition[] = [
  ...Object.values(cast).map((person):NPCDefinition=>({
    id:person.id,name:person.name,scene:'exterior',yaw:.58,
    role:'Uraren kantua',position:[person.x,0,person.z],
    shirtColor:person.shirt,scarfColor:person.scarf,hairColor:person.hair,
  })),
  {
    id: 'npc_gorka_zientzia',
    name: 'Gorka',
    role: 'Astro-Ingeniero · Observatorio Cósmico',
    scene: 'zientzia',
    position: [-5.8, 0, -5.5],
    yaw: 0.5,
    shirtColor: '#1f7a8c',
    scarfColor: '#f3cf8a',
    hairColor: '#2d2420',
  },
  {
    id: 'npc_miren_arena',
    name: 'Miren',
    role: 'Entrenadora · IkasiGune Arena',
    scene: 'exterior',
    position: [5.4, 0, -86.8],
    yaw: -0.65,
    shirtColor: '#b84239',
    scarfColor: '#fde047',
    hairColor: '#241c1a',
  },
  {
    id: 'npc_unai_ku',
    name: 'Unai',
    role: 'Arquitecto del Archipiélago · Ku',
    scene: 'ku',
    position: [-5.8, 0, -5.5],
    yaw: 0.5,
    shirtColor: '#2563a8',
    scarfColor: '#93c5fd',
    hairColor: '#25232b',
  },
  {
    id: 'npc_maialen_doinu',
    name: 'Maialen',
    role: 'Directora de las Islas Sinfónicas · Doinu',
    scene: 'doinu',
    position: [5.8, 0, -5.5],
    yaw: -0.5,
    shirtColor: '#b45c27',
    scarfColor: '#f3cf8a',
    hairColor: '#522c1b',
  },
  {
    id: 'npc_iker_bira',
    name: 'Iker',
    role: 'Guardián del Bosque de Leyendas · Bira',
    scene: 'bira',
    position: [-5.8, 0, -5.5],
    yaw: 0.55,
    shirtColor: '#2f7a53',
    scarfColor: '#d9c598',
    hairColor: '#40342b',
  },
  {
    id: 'npc_oihane_natura',
    name: 'Oihane',
    role: 'Bióloga de la Biosfera · Natura',
    scene: 'natura',
    position: [5.8, 0, -5.5],
    yaw: -0.55,
    shirtColor: '#15803d',
    scarfColor: '#fde047',
    hairColor: '#3f2718',
  },
  {
    id: 'npc_ander_historia',
    name: 'Ander',
    role: 'Historiador de la Ciudadela · Historia',
    scene: 'historia',
    position: [5.8, 0, -5.5],
    yaw: -0.55,
    shirtColor: '#92400e',
    scarfColor: '#fde68a',
    hairColor: '#2c1f16',
  },
  // =========================================================================
  // ROAMING WOMEN PIONEERS (Patrolling characters sharing inspiring stories!)
  // =========================================================================
  {
    id: 'npc_pioneer_marie_curie',
    name: 'Marie Curie',
    role: 'Pionera de la Física y la Química · 2 Premios Nobel',
    scene: 'zientzia',
    position: [5.8, 0, -2.5],
    yaw: -1.1,
    shirtColor: '#1e293b',
    scarfColor: '#38bdf8',
    hairColor: '#5c4b3c',
    isPioneer: true,
    accentColor: '#38bdf8',
    labAcademyId: 'zientzia',
    patrolSpeed: 1.55,
    patrolWaypoints: [
      [6.4, 0, -2.5],
      [4.2, 0, 5.2],
      [-4.2, 0, 4.8],
      [-6.2, 0, -1.8],
      [0.5, 0, -6.2],
    ],
  },
  {
    id: 'npc_pioneer_ada_lovelace',
    name: 'Ada Lovelace',
    role: 'Pionera de las Matemáticas y la Programación',
    scene: 'ku',
    position: [5.8, 0, -1.8],
    yaw: -1.2,
    shirtColor: '#312e81',
    scarfColor: '#f59e0b',
    hairColor: '#241a15',
    isPioneer: true,
    accentColor: '#60a5fa',
    labAcademyId: 'ku',
    patrolSpeed: 1.65,
    patrolWaypoints: [
      [6.2, 0, -1.6],
      [5.5, 0, 6.2],
      [-5.2, 0, 5.8],
      [-6.5, 0, -1.2],
      [0.6, 0, -6.4],
    ],
  },
  {
    id: 'npc_pioneer_clara_schumann',
    name: 'Clara Schumann',
    role: 'Pianista Virtuosa y Compositora Romántica',
    scene: 'doinu',
    position: [-5.8, 0, -1.5],
    yaw: 1.1,
    shirtColor: '#7c2d12',
    scarfColor: '#fde047',
    hairColor: '#3d2417',
    isPioneer: true,
    accentColor: '#fbbf24',
    labAcademyId: 'doinu',
    patrolSpeed: 1.5,
    patrolWaypoints: [
      [-6.0, 0, -1.5],
      [-5.2, 0, 6.5],
      [5.4, 0, 6.2],
      [6.2, 0, -1.2],
      [-0.4, 0, -6.5],
    ],
  },
  {
    id: 'npc_pioneer_bizenta_mogel',
    name: 'Bizenta Mogel',
    role: 'Primera Escritora Publicada en Euskera (1804)',
    scene: 'bira',
    position: [5.6, 0, -1.2],
    yaw: -1.0,
    shirtColor: '#065f46',
    scarfColor: '#f3cf8a',
    hairColor: '#291f1a',
    isPioneer: true,
    accentColor: '#34d399',
    labAcademyId: 'bira',
    patrolSpeed: 1.45,
    patrolWaypoints: [
      [5.8, 0, -1.2],
      [4.8, 0, 6.4],
      [-5.0, 0, 6.2],
      [-6.0, 0, -1.0],
      [0.0, 0, -6.4],
    ],
  },
  {
    id: 'npc_pioneer_jane_goodall',
    name: 'Jane Goodall',
    role: 'Primatóloga y Defensora de la Naturaleza',
    scene: 'natura',
    position: [-5.6, 0, -1.4],
    yaw: 1.0,
    shirtColor: '#4d7c0f',
    scarfColor: '#fef08a',
    hairColor: '#a68b67',
    isPioneer: true,
    accentColor: '#4ade80',
    labAcademyId: 'natura',
    patrolSpeed: 1.55,
    patrolWaypoints: [
      [-5.8, 0, -1.4],
      [-5.4, 0, 6.6],
      [5.2, 0, 6.2],
      [6.0, 0, -1.6],
      [0.2, 0, -6.2],
    ],
  },
  {
    id: 'npc_pioneer_elbira_zipitria',
    name: 'Elbira Zipitria',
    role: 'Pedagoga Pionera de las Ikastolas',
    scene: 'exterior',
    position: [8.4, 0, 4.2],
    yaw: -0.9,
    shirtColor: '#831843',
    scarfColor: '#fde68a',
    hairColor: '#3b3330',
    isPioneer: true,
    accentColor: '#f472b6',
    patrolSpeed: 1.55,
    patrolWaypoints: [
      [8.6, 0, 4.2],
      [6.2, 0, -5.5],
      [-1.5, 0, -9.2],
      [-6.8, 0, -4.6],
      [-7.4, 0, 7.2],
      [3.5, 0, 10.6],
    ],
  },
  {
    id: 'npc_maddalen_shop',
    name: 'Maddalen',
    role: 'Tendera de Estilo · IkasiGune Denda',
    scene: 'exterior',
    position: [9.2, 0, -7.6],
    yaw: -2.3,
    shirtColor: '#be185d',
    scarfColor: '#fde047',
    hairColor: '#3b2416',
  },
  {
    id: 'npc_pioneer_hedy_lamarr',
    name: 'Hedy Lamarr',
    role: 'Inventora del Salto de Frecuencia (Wi-Fi y Bluetooth)',
    scene: 'arcade',
    position: [4.6, 0, 3.6],
    yaw: -1.0,
    shirtColor: '#581c87',
    scarfColor: '#e879f9',
    hairColor: '#1f1614',
    isPioneer: true,
    accentColor: '#e879f9',
    patrolSpeed: 1.5,
    patrolWaypoints: [
      [5.2, 0, 3.8],
      [-5.2, 0, 3.8],
      [-4.6, 0, -3.2],
      [4.6, 0, -3.2],
    ],
  },
  {
    id: 'npc_pioneer_hypatia',
    name: 'Hipatia de Alejandría',
    role: 'Astrónoma, Matemática y Filósofa de la Antigüedad',
    scene: 'historia',
    position: [-5.6, 0, -1.6],
    yaw: 1.0,
    shirtColor: '#9f1239',
    scarfColor: '#fde68a',
    hairColor: '#3b2416',
    isPioneer: true,
    accentColor: '#f59e0b',
    labAcademyId: 'historia',
    patrolSpeed: 1.5,
    patrolWaypoints: [
      [-5.8, 0, -1.6],
      [-5.2, 0, 6.2],
      [5.2, 0, 6.0],
      [6.0, 0, -1.4],
      [0.2, 0, -6.2],
    ],
  },
];

const NPC_ROLES_I18N: Record<string, Record<AppLanguage, string>> = {
  npc_ane_plaza: { es: 'Guía de los Portales · Kimu Plaza', eu: 'Atarien Gida · Kimu Plaza', en: 'Portal Guide · Kimu Plaza' },
  npc_aitor_parkea: { es: 'Monitor · Jolas Parkea', eu: 'Begiralea · Jolas Parkea', en: 'Park Guide · Jolas Parkea' },
  npc_ibon_bridge: { es: 'Molinero del Puente · Uraren kantua', eu: 'Zubiko Errotaria · Uraren kantua', en: 'Bridge Miller · Water Song' },
  npc_leire_mill: { es: 'Guardiana del Molino · Uraren kantua', eu: 'Errotako Zaindaria · Uraren kantua', en: 'Mill Keeper · Water Song' },
  npc_lur_stones: { es: 'Músico de las Piedras · Uraren kantua', eu: 'Harri Musikalen Musikaria · Uraren kantua', en: 'Stone Musician · Water Song' },
  npc_gorka_zientzia: { es: 'Astro-Ingeniero · Observatorio Cósmico', eu: 'Astro-Ingeniaria · Behatoki Kosmikoa', en: 'Astro-Engineer · Cosmic Observatory' },
  npc_miren_arena: { es: 'Entrenadora · IkasiGune Arena', eu: 'Entrenatzailea · IkasiGune Arena', en: 'Coach · IkasiGune Arena' },
  npc_unai_ku: { es: 'Arquitecto del Archipiélago · Ku', eu: 'Artxipelagoko Arkitektoa · Ku', en: 'Archipelago Architect · Ku' },
  npc_maialen_doinu: { es: 'Directora de las Islas Sinfónicas · Doinu', eu: 'Uharte Sinfonikoen Zuzendaria · Doinu', en: 'Symphonic Isles Director · Doinu' },
  npc_iker_bira: { es: 'Guardián del Bosque de Leyendas · Bira', eu: 'Kondairaren Basoko Zaindaria · Bira', en: 'Forest of Legends Keeper · Bira' },
  npc_oihane_natura: { es: 'Bióloga de la Biosfera · Natura', eu: 'Biosferako Biologoa · Natura', en: 'Biosphere Biologist · Natura' },
  npc_ander_historia: { es: 'Historiador de la Ciudadela · Historia', eu: 'Ziudadelako Historialaria · Historia', en: 'Citadel Historian · History' },
  npc_maddalen_shop: { es: 'Tendera de Estilo · IkasiGune Denda', eu: 'Estilo Dendaria · IkasiGune Denda', en: 'Style Shopkeeper · IkasiGune Denda' },
  npc_pioneer_marie_curie: { es: 'Pionera de la Física y la Química · 2 Premios Nobel', eu: 'Fisika eta Kimikako Aitzindaria · 2 Nobel Sari', en: 'Physics & Chemistry Pioneer · 2× Nobel Laureate' },
  npc_pioneer_ada_lovelace: { es: 'Pionera de las Matemáticas y la Programación', eu: 'Matematika eta Programazioaren Aitzindaria', en: 'Mathematics & Programming Pioneer' },
  npc_pioneer_clara_schumann: { es: 'Pianista Virtuosa y Compositora Romántica', eu: 'Pianista Birtuoso eta Konpositore Erromantikoa', en: 'Virtuoso Pianist & Romantic Composer' },
  npc_pioneer_bizenta_mogel: { es: 'Primera Escritora Publicada en Euskera (1804)', eu: 'Euskaraz Argitaratutako Lehen Idazlea (1804)', en: 'First Published Basque Author (1804)' },
  npc_pioneer_jane_goodall: { es: 'Primatóloga y Defensora de la Naturaleza', eu: 'Primatologoa eta Naturaren Defendatzailea', en: 'Primatologist & Nature Conservationist' },
  npc_pioneer_elbira_zipitria: { es: 'Pedagoga Pionera de las Ikastolas', eu: 'Ikastolen Pedagogo Aitzindaria', en: 'Basque Ikastola Education Pioneer' },
  npc_pioneer_hedy_lamarr: { es: 'Inventora del Salto de Frecuencia (Wi-Fi y Bluetooth)', eu: 'Maiztasun-Jauziaren Asmatzailea (Wi-Fi eta Bluetooth)', en: 'Frequency-Hopping Inventor (Wi-Fi & Bluetooth)' },
  npc_pioneer_hypatia: { es: 'Astrónoma, Matemática y Filósofa de la Antigüedad', eu: 'Antzinaroko Astronomo, Matematikari eta Filosofoa', en: 'Ancient Astronomer, Mathematician & Philosopher' },
};

export const PIONEER_NPC_IDS: string[] = WORLD_NPCS.filter((n) => n.isPioneer).map((n) => n.id);
export const WORLD_PIONEER_IDS: string[] = WORLD_NPCS.filter(
  (n) => n.isPioneer && n.scene !== 'exterior'
).map((n) => n.id);

export class NPCSystem {
  static getNPCsForScene(scene: SceneId): NPCDefinition[] {
    return WORLD_NPCS.filter((npc) => npc.scene === scene);
  }

  static getById(npcId: string): NPCDefinition | undefined {
    return WORLD_NPCS.find((npc) => npc.id === npcId);
  }

  static getLocalizedRole(npcId: string, lang: AppLanguage, fallback = ''): string {
    return NPC_ROLES_I18N[npcId]?.[lang] ?? fallback;
  }

  static getDialogue(
    npcId: string,
    pedagogical: PedagogicalProgress,
    onOpenActivity?: (id: AcademyId) => void,
    language: AppLanguage = 'es',
    onOpenLab?: (id: AcademyId) => void,
    onOpenShop?: () => void
  ): DialogueSession {
    const t=translator(language);
    // The neighbours remember what was decided the night the square went dark.
    const kept=pedagogical.aventura.choices.share as keyof typeof memories|undefined;
    if(pedagogical.aventura.chapter>0){
      if(npcId===cast.ane.id&&kept&&memories[kept])return {speaker:'Ane',role:'Kimu Plaza',accentColor:'#ffd561',lines:[memories[kept][language]]};
      if(npcId===cast.leire.id)return {speaker:'Leire',role:t('El molino','Errota','The mill'),accentColor:'#ffd561',lines:[t('La rueda no para desde aquella noche. ¡Vaya compuerta abriste!','Gurpila ez da gelditu gau hartatik. Hura uhatea ireki zenuena!','The wheel has not stopped since that night. You sure opened that gate!')]};
    }
    switch (npcId) {
      case 'npc_leire_mill':
      case 'npc_lur_music':
      case 'npc_ibon_bridge': {
        const step=pedagogical.waterSong.results.length;
        const person = npcId===cast.ibon.id?cast.ibon:npcId===cast.lur.id?cast.lur:cast.leire;
        const line=person===cast.ibon?
          t('El río me trae historias. ¿Has oído la de la carta de Ane?', 'Ibaiak istorioak dakartza. Entzun duzu Aneren gutunarena?', 'The river brings me stories. Heard about Ane’s letter?'):
          person===cast.leire?(step>=3?t('¡Escucha ese tac, tac! La rueda vuelve a girar.', 'Entzun tak, tak hori! Gurpila berriro dabil.', 'Hear that clack? My wheel is turning again.'):
            t('Con la rueda quieta ni siquiera bailan los patos.', 'Gurpila geldirik dago eta ahateek ere ez dute dantza egiten.', 'Even the ducks stop dancing when my wheel is still.')):
            t('Pisa las piedras de colores. Cada una tiene su propia voz.', 'Zapaldu koloretako harriak. Bakoitzak bere ahotsa du.', 'Step on the coloured stones. Each one has its own voice.');
        return {speaker:person.name,role:'Uraren kantua',accentColor:'#5eead4',lines:[line]};
      }
      case 'npc_ane_plaza':
        return {
          speaker: 'Ane',
          role:
            language === 'eu'
              ? 'Atarien Gida · Kimu Plaza'
              : language === 'en'
                ? 'Portal Guide · Kimu Plaza'
                : 'Guía de los Portales · Kimu Plaza',
          accentColor: '#2ea873',
          lines:
            language === 'eu'
              ? [
                  'Kaixo! Haran honetan 8 mundu handi daude zain, bakoitza bere paisaia eta abenturarekin.',
                  'Zeharkatu Matematika (Ku), Musika (Doinu), Euskara (Bira), Zientzia, Natura, Historia, Zubiko Arte Galeria eta English Harbour!',
                ]
              : language === 'en'
                ? [
                    'Kaixo! Around Kimu Plaza you will find portals to 8 distinct open worlds across the valley.',
                    'Explore Math (Ku), Music (Doinu), Basque (Bira), Science, Nature, History, the Bridge Art Gallery, and English Harbour!',
                  ]
                : [
                    '¡Kaixo! Alrededor del valle te esperan 8 grandes mundos con paisajes y retos totalmente distintos.',
                    'Cruza hacia Matemáticas (Ku), Música (Doinu), Euskera (Bira), Ciencia, Naturaleza, Historia, la Galería de Arte y English Harbour.',
                  ],
        };
      case 'npc_miren_arena':
        return {
          speaker: 'Miren',
          role:
            language === 'eu'
              ? 'Entrenatzailea · IkasiGune Arena'
              : language === 'en'
                ? 'Coach · IkasiGune Arena'
                : 'Entrenadora · IkasiGune Arena',
          accentColor: '#c9564a',
          lines:
            language === 'eu'
              ? [
                  'Aupa atleta! Aktibatu erdiko totem gorria 8 eraztun argitsuen lasterketa hasteko.',
                  'Trikimailua: aktibatu zure Eco-Patinetea V teklarekin eta sakatu Shift errekorra hausteko.',
                ]
              : language === 'en'
                ? [
                    'Hey athlete! Activate the red center totem to start the 8-ring timed dash.',
                    'Pro tip: toggle your Eco-Hoverboard with the V key and hold Shift to shatter your best time.',
                  ]
                : [
                    '¡Aupa atleta! Activa el tótem rojo del centro para lanzar el circuito contrarreloj de 8 anillos luminosos.',
                    'Truco profesional: activa tu Eco-Patinete con la tecla V y mantén Shift para volar por el estadio y pulverizar tu récord.',
                  ],
        };
      case 'npc_aitor_parkea':
        return {
          speaker: 'Aitor',
          role:
            language === 'eu'
              ? 'Jolas Gida · Jolas Parkea'
              : language === 'en'
                ? 'Play Guide · Jolas Parkea'
                : 'Guía de Juegos · Jolas Parkea',
          accentColor: '#eab308',
          lines:
            language === 'eu'
              ? [
                  'Ongi etorri Jolas Parkera! Erabili tranpolin argitsuak gailurrera iritsi eta Jakintzaren Izarrak biltzeko.',
                  'Sekretu bat: plazaren mendebaldeko Harri Musikaletan Gorria (Do) → Berdea (Mi) → Urdina (Sol) → Morea (La) zapaltzen badituzu, domina ezkutu bat lortuko duzu.',
                ]
              : language === 'en'
                ? [
                    'Welcome to Jolas Parkea! Bounce on the glowing pads to reach the summit and collect Knowledge Stars.',
                    'A secret tip: on the Musical Stones west of the plaza, step in order Red (Do) → Green (Mi) → Blue (Sol) → Purple (La) to unlock a hidden badge!',
                  ]
                : [
                    '¡Bienvenido a Jolas Parkea! Usa los trampolines luminosos para alcanzar la cumbre y recoger las Estrellas del Saber.',
                    'Un secreto: en las Piedras Musicales al oeste de la plaza, si pisas en orden Rojo (Do) → Verde (Mi) → Azul (Sol) → Morado (La), desbloquearás una insignia oculta.',
                  ],
        };
      case 'npc_gorka_zientzia': {
        const done = pedagogical.activities.zientzia.completed;
        return {
          speaker: 'Gorka',
          role:
            language === 'eu'
              ? 'Astro-Ingeniaria · Behatoki Kosmikoa'
              : language === 'en'
                ? 'Astro-Engineer · Cosmic Observatory'
                : 'Astro-Ingeniero · Observatorio Cósmico',
          accentColor: '#1f9aa8',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Ikaragarria! Behatoki Kosmikoak 5 gune ditu: Energia Garbiaren Laborategia, Makina Interaktiboa, Espazioko jauzia, Eguzki Planetarioa eta 24h Sare Adimenduna.',
                    'Bisitatu hego-mendebaldeko teleskopioa planetak eta ilargi-faseak ordenatzeko, eta hego-ekialdeko bateria dorrea!',
                  ]
                : [
                    'Ongi etorri Zientziako Behatoki Kosmikora! Hemen Astronomia eta Energia Berriztagarriak esploratzen ditugu.',
                    '5 gune dituzu: Energia Simulatzailea iparraldean, Makina Interaktiboa ekialdean, Espazioko jauzia mendebaldean, Planetarioa hego-mendebaldean eta 24h Sarea hego-ekialdean.',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'Amazing work! The Cosmic Observatory features 5 stations: Clean Energy Lab, Interactive Machine, Space Leap, Solar Planetarium, and 24h Smart Grid.',
                      'Try the southwest telescope for planets & moon phases, and the southeast battery tower to balance a full 24-hour energy day!',
                    ]
                  : [
                      'Welcome to the Zientzia Cosmic Observatory! Here we explore both Astronomy and Clean Renewable Energy.',
                      'Try all 5 stations: Energy Simulator (North), Interactive Machine (East), Cosmos Quiz (West), Solar Planetarium (SW), and 24h Smart Grid (SE).',
                    ]
                : done
                  ? [
                      '¡Increíble! Ahora el Observatorio Cósmico tiene 5 estaciones: Simulador, Máquina de Energía y Estaciones, Planetario Solar y Red Eléctrica Inteligente 24h.',
                      'Visita el telescopio al suroeste para ordenar planetas y fases lunares, y la torre de batería al sureste para gestionar la energía todo el día.',
                    ]
                  : [
                      '¡Bienvenido al Observatorio Cósmico de Zientzia! Aquí exploramos tanto la Astronomía como las Energías Renovables.',
                      'Tienes 5 estaciones interactivas: Simulador de Energía al norte, Máquina al este, Explorador del Cosmos al oeste, Planetario al suroeste y Red 24h al sureste.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Energia Simulatzailea'
              : language === 'en'
                ? 'Open Clean Energy Lab'
                : 'Abrir Simulador de Energía',
          onAction: onOpenActivity ? () => onOpenActivity('zientzia') : undefined,
        };
      }
      case 'npc_oihane_natura': {
        const done = pedagogical.activities.natura.completed;
        return {
          speaker: 'Oihane',
          role:
            language === 'eu'
              ? 'Biosferako Biologoa · Natura'
              : language === 'en'
                ? 'Biosphere Biologist · Natura'
                : 'Bióloga de la Biosfera · Natura',
          accentColor: '#10b981',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Zorionak, Biosferaren Zaindaria! Zure esku-hartzeari esker haritzak, erleak eta ibaiak oreka perfektuan bizi dira.',
                    'Probatu berriro ekialdeko Naturaren Makina Bizia edo mendebaldeko Flora eta Fauna Erronka zure puntuazioa hobetzeko!',
                  ]
                : [
                    'Ongi etorri Naturaren Biosfera Haranera! Hemen landareek, urak eta animaliek nola elkarrekin bizitzen diren deskubrituko duzu.',
                    'Iparraldean Biosferaren Zaindaria jokoa duzu, ekialdean Naturaren Makina Bizia (fotosintesia, uraren zikloa, elikadura-katea eta polinizazioa) eta mendebaldean Flora eta Fauna minijokoa!',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'Congratulations, Biosphere Guardian! Thanks to you, oaks, bees, rivers, and wildlife thrive in harmony.',
                      'Feel free to experiment with the Living Nature Machine to the east or replay the Wildlife Explorer mini-game to the west!',
                    ]
                  : [
                      'Welcome to Biosphere Valley! Here you will discover how plants, water, food webs, and wildlife keep Earth alive.',
                      'Visit Biosphere Guardian to the north, the Living Nature Machine to the east (photosynthesis, water cycle, food chains & pollination), and the Wildlife Challenge to the west!',
                    ]
                : done
                  ? [
                      '¡Enhorabuena, Guardián de la Biosfera! Gracias a ti los robles, abejas, ríos y animales viven en perfecto equilibrio.',
                      'Vuelve a experimentar con la Máquina Viva de la Naturaleza al este o supera tu récord en Flora y Fauna al oeste.',
                    ]
                  : [
                      '¡Bienvenido al Valle de la Biosfera! Aquí descubrirás cómo las plantas, el agua, la cadena trófica y la fauna dan vida a nuestro planeta.',
                      'Al norte te espera el reto Guardián de la Biosfera, al este la Máquina Viva de la Naturaleza (fotosíntesis, ciclo del agua, ecosistemas y polinización) y al oeste el juego de Flora y Fauna.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Biosferaren Zaindaria'
              : language === 'en'
                ? 'Play Biosphere Guardian'
                : 'Abrir Guardián de la Biosfera',
          onAction: onOpenActivity ? () => onOpenActivity('natura') : undefined,
        };
      }
      case 'npc_ander_historia': {
        const done = pedagogical.activities.historia.completed;
        return {
          speaker: 'Ander',
          role:
            language === 'eu'
              ? 'Ziudadelako Historialaria · Historia'
              : language === 'en'
                ? 'Citadel Historian · Historia'
                : 'Historiador de la Ciudadela · Historia',
          accentColor: '#d97706',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Lan bikaina, Denboraren Kronikaria! Prehistoria, Antzinaroa, Erdi Aroa eta Aro Modernoa ordenatu dituzu.',
                    'Probatu berriro ekialdeko Denboraren Makina edo mendebaldeko Errelikien Detektibea!',
                  ]
                : [
                    'Ongi etorri Denboraren Ziudadelara! Hemen Historiaurretik espazioaren arora bidaiatuko duzu.',
                    'Iparraldean Denboraren Ehungailua duzu (kronologia), ekialdean Denboraren Makina eta mendebaldean Errelikien Detektibea!',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'Splendid work, Time Chronicler! You mapped every major era from Prehistory to Modernity.',
                      'Revisit the 5-Era Time Machine to the east or test your wits at Artifact Detective to the west!',
                    ]
                  : [
                      'Welcome to the Citadel of Time! Here you will journey from prehistoric caves and Roman aqueducts to modern spaceflight.',
                      'Explore the Timeline Loom (North), the 5-Era Time Machine (East), and Artifact Detective (West)!',
                    ]
                : done
                  ? [
                      '¡Magnífico trabajo, Cronista del Tiempo! Has conectado las 5 grandes edades de la humanidad.',
                      'Vuelve a explorar la Máquina de las Eras al este o supera tu récord en Saltos en el tiempo al oeste.',
                    ]
                  : [
                      '¡Bienvenido a la Ciudadela del Tiempo! Aquí recorrerás desde las cuevas de Santimamiñe y Roma hasta la Edad Contemporánea.',
                      'Al norte te espera el Telar del Tiempo (cronología), al este la Máquina de las Eras y al oeste el juego Saltos en el tiempo.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Denboraren Ehungailua'
              : language === 'en'
                ? 'Open Timeline Challenge'
                : 'Abrir Telar del Tiempo',
          onAction: onOpenActivity ? () => onOpenActivity('historia') : undefined,
        };
      }
      case 'npc_unai_ku': {
        const done = pedagogical.activities.ku.completed;
        return {
          speaker: 'Unai',
          role:
            language === 'eu'
              ? 'Artxipelagoko Arkitektoa · Ku'
              : language === 'en'
                ? 'Archipelago Architect · Ku'
                : 'Arquitecto del Archipiélago · Ku',
          accentColor: '#2b82d9',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Ingeniaritza bikaina! Ez galdu mendebaldeko «Kalkulua jauzika» jokoa edo ekialdeko Benetako Bizitzako Matematikak.',
                  ]
                : [
                    'Ongi etorri Kuren Artxipelago Geometrikora. Hemen matematikak zeruan flotatzen dute kristalen eta zubien artean.',
                    '3 gune dituzu: Zubi Matematikoa iparraldean, «Kalkulua jauzika» mendebaldean eta Benetako Mates Makina ekialdean.',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'Brilliant engineering! Don’t miss Leap and Count to the west or the Real-World Math Machine to the east.',
                    ]
                  : [
                      'Welcome to Ku’s Geometric Archipelago, where mathematics floats in the sky among crystals and bridges.',
                      'Explore 3 stations: the Math Bridge to the north, Calculation Tower to the west, and Real-World Math Machine to the east.',
                    ]
                : done
                  ? [
                      '¡Gran ingeniería! No te pierdas el juego Cálculo a saltos al oeste de la isla ni la Máquina de Mates Reales al este.',
                    ]
                  : [
                      'Ongi etorri al Archipiélago Geométrico de Ku. Aquí las matemáticas flotan en el cielo entre cristales y puentes.',
                      'Tienes 3 juegos y estaciones: el Puente Matemático al norte, la Torre de Cálculo al oeste y la Máquina de Mates Reales al este.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Zubi Tailerra'
              : language === 'en'
                ? 'Open Bridge Workshop'
                : 'Abrir Taller del Puente',
          onAction: onOpenActivity ? () => onOpenActivity('ku') : undefined,
        };
      }
      case 'npc_maialen_doinu': {
        const done = pedagogical.activities.doinu.completed;
        return {
          speaker: 'Maialen',
          role:
            language === 'eu'
              ? 'Uharte Sinfonikoetako Zuzendaria · Doinu'
              : language === 'en'
                ? 'Director of Symphonic Isles · Doinu'
                : 'Directora de las Islas Sinfónicas · Doinu',
          accentColor: '#d97b2b',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Zein belarri fina! Probatu orain «Belarri jauzilaria» jokoa mendebaldean edo sortu melodiak Partitura Makinan.',
                  ]
                : [
                    'Kaixo artista! Doinuren Uharte Sinfonikoetara iritsi zara, urrezko hodeien gaineko anfiteatro irekira.',
                    'Esploratu erdiko Piano Erraldoia, ekialdeko Partitura Makina eta mendebaldeko «Belarri jauzilaria» jokoa.',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'What a sharp musical ear! Try Leaping Ears to the west or compose melodies on the Sheet Music Machine to the east.',
                    ]
                  : [
                      'Hello artist! You have reached Doinu’s Symphonic Isles, a sunlit amphitheater floating above golden clouds.',
                      'Explore the Giant Piano (North), the Sheet Music & Instruments Machine (East), and Leaping Ears (West).',
                    ]
                : done
                  ? [
                      '¡Qué oído tan fino! Prueba ahora el juego de Oído saltarín al oeste del anfiteatro o crea melodías en la Máquina de Partituras.',
                    ]
                  : [
                      'Kaixo, artista. Has llegado a las Islas Sinfónicas de Doinu, un anfiteatro abierto sobre nubes doradas.',
                      'Explora el Piano Gigante central, la Máquina de Partituras al este y el juego de Oído saltarín al oeste.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Musika Estudioa'
              : language === 'en'
                ? 'Open Music Studio'
                : 'Abrir Estudio Musical',
          onAction: onOpenActivity ? () => onOpenActivity('doinu') : undefined,
        };
      }
      case 'npc_iker_bira': {
        const done = pedagogical.activities.bira.completed;
        return {
          speaker: 'Iker',
          role:
            language === 'eu'
              ? 'Kondairaren Basoko Zaindaria · Bira'
              : language === 'en'
                ? 'Keeper of the Forest of Legends · Bira'
                : 'Guardián del Bosque de Leyendas · Bira',
          accentColor: '#369964',
          lines:
            language === 'eu'
              ? done
                ? [
                    'Zorionak! Probatu orain mendebaldeko «Hitzak hodei gainean» jokoa edo bizi berriro Mari eta Basajaunen istorioak ekialdean.',
                  ]
                : [
                    'Ongi etorri Birako Kondairaren Basora, Euskal Herriko mendi magikoetan inspiratuta.',
                    'Hemen esaldiak eraiki ditzakezu iparraldeko monolitoan, Euskal Mitologiaren Antzokia ikusi ekialdean eta «Hitzak hodei gainean» jokatu mendebaldean.',
                  ]
              : language === 'en'
                ? done
                  ? [
                      'Zorionak! Try the Words on Clouds game to the west or relive the myths of Mari and Basajaun to the east.',
                    ]
                  : [
                      'Welcome to Bira’s Forest of Legends, inspired by the enchanted mountains of the Basque Country.',
                      'Build Basque sentences at the north monolith, visit the Basque Mythology Theater to the east, and play Magic Memory to the west.',
                    ]
                : done
                  ? [
                      '¡Zorionak! Prueba ahora el juego de Palabras sobre nubes al oeste del claro o revive las historias de Mari y Basajaun al este.',
                    ]
                  : [
                      'Ongi etorri al Bosque de las Leyendas de Bira, inspirado en los montes mágicos de Euskal Herria.',
                      'Aquí puedes construir frases en el monolito central, ver el Teatro de Mitología Vasca al este y jugar a Palabras sobre nubes al oeste.',
                    ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Euskara Tailerra'
              : language === 'en'
                ? 'Open Basque Workshop'
                : 'Abrir Taller de Euskera',
          onAction: onOpenActivity ? () => onOpenActivity('bira') : undefined,
        };
      }
      case 'npc_pioneer_marie_curie':
        return {
          speaker: 'Marie Curie',
          role:
            language === 'eu'
              ? 'Fisika eta Kimikako Aitzindaria · 2 Nobel Sari'
              : language === 'en'
                ? 'Physics & Chemistry Pioneer · 2 Nobel Prizes'
                : 'Pionera de Física y Química · 2 Premios Nobel',
          accentColor: '#38bdf8',
          lines:
            language === 'eu'
              ? [
                  'Kaixo ikertzaile! Marie Skłodowska Curie naiz. Polonian jaio eta Parisen ikasi nuen, emakumeek unibertsitatean sartzea zaila zenean.',
                  'Polonioa eta radioa aurkitu nituen, «erradioaktibitate» hitza sortu nuen eta bi zientzia-arlo desberdinetan (Fisika eta Kimika) Nobel Saria irabazi duen pertsona bakarra naiz!',
                  'Lehen Mundu Gerran X izpien anbulantzia mugikorrak («Petites Curies») eraiki nituen milaka zauritu sendatzeko. Etorri nire X izpien laborategi praktikora!',
                ]
              : language === 'en'
                ? [
                    'Hello, young scientist! I am Marie Skłodowska Curie. Born in Poland, I studied in Paris when women were rarely welcomed in laboratories.',
                    'I discovered polonium and radium, coined the word "radioactivity", and remain the only person ever to win Nobel Prizes in two different sciences: Physics and Chemistry!',
                    'I also built mobile X-ray ambulances ("Petites Curies") to help doctors see inside injured patients. Try my interactive Wavelength & X-Ray Lab!',
                  ]
                : [
                    '¡Hola, joven mente científica! Soy Marie Skłodowska Curie. Nací en Polonia y estudié en París cuando casi no dejaban investigar a las mujeres.',
                    'Descubrí dos elementos nuevos —el polonio y el radio—, acuñé la palabra «radiactividad» y sigo siendo la única persona con Premios Nobel en dos ciencias distintas: Física y Química.',
                    'Además, diseñé ambulancias con rayos X («Petites Curies») para salvar vidas viendo dentro del cuerpo sin operar. ¡Prueba mi Laboratorio Práctico de Ondas y Rayos X!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Marie Curieren Laborategia'
              : language === 'en'
                ? 'Open Marie Curie’s Lab'
                : 'Abrir Laboratorio de Marie Curie',
          onAction: onOpenLab ? () => onOpenLab('zientzia') : undefined,
        };
      case 'npc_pioneer_ada_lovelace':
        return {
          speaker: 'Ada Lovelace',
          role:
            language === 'eu'
              ? 'Matematikari eta Lehen Programatzailea (1843)'
              : language === 'en'
                ? 'Mathematician & First Programmer (1843)'
                : 'Matemática y Primera Programadora (1843)',
          accentColor: '#60a5fa',
          lines:
            language === 'eu'
              ? [
                  'Ongi etorri! Ada Lovelace naiz. XIX. mendean, ordenagailu elektronikorik existitzen ez zenean, Makina Analitikorako historiako lehen algoritmoa idatzi nuen.',
                  'Nik «zientzia poetikoa» deitzen nion matematikari: makinek zenbakiak ez ezik, musika, simetriak eta grafikoak ere sor zitzaketela aurreikusi nuen!',
                  'Gaur egun erabiltzen dituzun bideojoko guztiak patroi matematiko horietan oinarritzen dira. Probatu nire Geometria eta Simetria tailerra!',
                ]
              : language === 'en'
                ? [
                    'Greetings! I am Ada Lovelace. Back in 1843—long before electronic computers existed—I wrote the very first published computer algorithm for the Analytical Engine.',
                    'I called mathematics "poetical science" because I saw that machines could manipulate not just numbers, but music, symmetries, and art!',
                    'Every 3D video game you play today runs on those exact mathematical patterns. Step into my interactive Symmetry & Area Geoboard Lab!',
                  ]
                : [
                    '¡Saludos! Soy Ada Lovelace. En 1843, un siglo antes de que existieran los ordenadores electrónicos, escribí el primer algoritmo informático de la historia.',
                    'Llamaba a las matemáticas «ciencia poética» porque imaginé que las máquinas no solo calcularían números, sino que también crearían música, simetrías y dibujos.',
                    'Todo este mundo 3D existe gracias a patrones geométricos y algoritmos. ¡Ven a diseñar figuras en mi Laboratorio Práctico de Simetría y Área!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Adaren Geometria Laborategia'
              : language === 'en'
                ? 'Open Ada’s Geometry Lab'
                : 'Abrir Laboratorio de Ada Lovelace',
          onAction: onOpenLab ? () => onOpenLab('ku') : undefined,
        };
      case 'npc_pioneer_clara_schumann':
        return {
          speaker: 'Clara Schumann',
          role:
            language === 'eu'
              ? 'Pianista Birtuosoa eta Konpositorea (1819–1896)'
              : language === 'en'
                ? 'Virtuoso Pianist & Composer (1819–1896)'
                : 'Pianista Virtuosa y Compositora (1819–1896)',
          accentColor: '#fbbf24',
          lines:
            language === 'eu'
              ? [
                  'Kaixo musikari! Clara Wieck Schumann naiz. 9 urterekin eman nuen nire lehen kontzertua eta 60 urtez Europa osoan zehar jo nuen pianoa buruz, partiturarik gabe!',
                  'Garai hartan esaten zuten emakumeek ezin zutela musika konposatu, baina nik piano-kontzertuak, trioak eta abesti ederrak sortu nituen.',
                  'Musika esperimentatuz ikasten da: etorri nire 8 denborako Konposizio Estudiora zure melodia eta erritmo propioa sortzera!',
                ]
              : language === 'en'
                ? [
                    'Hello, young musician! I am Clara Wieck Schumann. I performed my first concert at age nine and pioneered playing entire piano recitals from memory across Europe!',
                    'People in my era claimed women could not compose great works, yet I wrote concertos, trios, and luminous piano pieces still played today.',
                    'True musical understanding comes from creating: open my 8-Beat Composition Studio and craft your own melody and txalaparta rhythm!',
                  ]
                : [
                    '¡Hola, artista! Soy Clara Wieck Schumann. Di mi primer recital con solo 9 años y revolucioné los conciertos tocando obras completas de memoria por toda Europa.',
                    'En mi época decían que las mujeres no podían ser compositoras, pero escribí conciertos, tríos y piezas maravillosas mientras enseñaba a nuevas generaciones.',
                    'La música se comprende mejor componiendo: ¡entra en mi Taller Práctico de Composición de 8 tiempos y crea tu propia melodía!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Clararen Konposizio Tailerra'
              : language === 'en'
                ? 'Open Clara’s Composition Lab'
                : 'Abrir Taller de Clara Schumann',
          onAction: onOpenLab ? () => onOpenLab('doinu') : undefined,
        };
      case 'npc_pioneer_bizenta_mogel':
        return {
          speaker: 'Bizenta Mogel',
          role:
            language === 'eu'
              ? 'Euskaraz Liburua Argitaratu Zuen Lehen Emakumea (1804)'
              : language === 'en'
                ? 'First Woman Published in Basque (1804)'
                : 'Primera Mujer Publicada en Euskera (1804)',
          accentColor: '#34d399',
          lines:
            language === 'eu'
              ? [
                  'Kaixo lagun! Bizenta Mogel Elgezabal naiz, Azkoitian jaioa. 22 urte besterik ez nituela «Ipui Onak» argitaratu nuen 1804an!',
                  'Euskaraz liburu bat argitaratu zuen lehen emakumea izan nintzen, latinera ikasi eta Esoporen alegiak euskara bizi eta ederrera ekarriz.',
                  'Hizkuntza bat istorioak kontatuz hazten da. Zatoz nire Alegien Tailerrera eta sortu zure euskarazko alegia ilustratua!',
                ]
              : language === 'en'
                ? [
                    'Kaixo, friend! I am Bizenta Mogel, born in Azkoitia in the Basque Country. At just 22 years old in 1804, I published "Ipui Onak" (Good Fables)!',
                    'I became the first woman to publish a book in Euskara, translating classical fables from Latin into vivid, everyday Basque so children and families could read them.',
                    'A language stays alive when we tell new stories. Step into my Living Fables Lab and craft your own illustrated Basque story!',
                  ]
                : [
                    '¡Kaixo, amigo! Soy Bizenta Mogel Elgezabal, nacida en Azkoitia. En 1804, con solo 22 años, publiqué «Ipui Onak» (Buenos Cuentos).',
                    'Fui la primera mujer en publicar un libro en euskera, aprendiendo latín y traduciendo fábulas para que niñas, niños y familias disfrutaran leyendo en su lengua.',
                    'Una lengua vive cuando inventamos historias nuevas con ella. ¡Entra en mi Taller Práctico de Fábulas Vivas en Euskera y crea la tuya!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Bizentaren Alegia Tailerra'
              : language === 'en'
                ? 'Open Bizenta’s Fables Lab'
                : 'Abrir Taller de Bizenta Mogel',
          onAction: onOpenLab ? () => onOpenLab('bira') : undefined,
        };
      case 'npc_pioneer_jane_goodall':
        return {
          speaker: 'Jane Goodall',
          role:
            language === 'eu'
              ? 'Primatologoa eta Naturaren Defendatzailea'
              : language === 'en'
                ? 'Primatologist & Conservation Pioneer'
                : 'Primatóloga y Defensora de la Biosfera',
          accentColor: '#4ade80',
          lines:
            language === 'eu'
              ? [
                  'Kaixo naturaren lagun! Jane Goodall naiz. 26 urterekin Tanzaniako Gombe basora joan nintzen txinpantze basatiak pazientziaz behatzera.',
                  'Ordura arte gizakiok bakarrik erabiltzen genituela tresnak uste zen, baina txinpantzeek adarrak erabiltzen zituztela eta emozio sakonak dituztela frogatu nuen!',
                  'Basoko zuhaitz, erle eta ibai bakoitzak axola du. Zatoz nire Terrario Biziaren Laborategira ekosistema orekatu bat sortzera!',
                ]
              : language === 'en'
                ? [
                    'Hello, friend of nature! I am Jane Goodall. At 26, I traveled to Gombe Forest in Tanzania with only a notebook, binoculars, and endless patience.',
                    'I discovered that wild chimpanzees make and use tools and share deep family bonds—changing how science sees all living creatures forever!',
                    'Every single tree, pollinator, and stream matters. Enter my Living Terrarium Lab and bring a real micro-ecosystem into balance!',
                  ]
                : [
                    '¡Hola, amante de la naturaleza! Soy Jane Goodall. Con 26 años viajé a los bosques de Gombe en Tanzania con solo un cuaderno, prismáticos y mucha paciencia.',
                    'Descubrí que los chimpancés fabrican y usan herramientas y tienen emociones y lazos familiares, cambiando para siempre cómo entendemos a los animales.',
                    'Cada árbol, abeja y gota de lluvia cuenta. ¡Ven a mi Laboratorio del Terrario Vivo y equilibra un micro-ecosistema real!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Janeren Terrario Laborategia'
              : language === 'en'
                ? 'Open Jane’s Terrarium Lab'
                : 'Abrir Laboratorio de Jane Goodall',
          onAction: onOpenLab ? () => onOpenLab('natura') : undefined,
        };
      case 'npc_pioneer_elbira_zipitria':
        return {
          speaker: 'Elbira Zipitria',
          role:
            language === 'eu'
              ? 'Ikastolen Aitzindaria eta Pedagogoa (1906–1982)'
              : language === 'en'
                ? 'Basque Educator & Ikastola Pioneer (1906–1982)'
                : 'Pedagoga Pionera de las Ikastolas (1906–1982)',
          accentColor: '#f472b6',
          lines:
            language === 'eu'
              ? [
                  'Kaixo! Elbira Zipitria naiz, Zumaian jaioa. Garai zailetan nire etxean bertan sortu nituen lehen ikastola modernoak, haurrek euskaraz, jolastuz eta pentsatuz ikas zezaten!',
                  'IkasiGuneko 6 munduetan historiako emakume aitzindari harrigarriak dabiltza oinez: Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall eta Hipatia Alexandriakoa (Historia).',
                  'Bilatu bakoitza bere munduan, entzun beren istorioak eta parte hartu laborategi praktikoetan «Aitzindarien Ahotsak» misioa osatzeko!',
                ]
              : language === 'en'
                ? [
                    'Kaixo! I am Elbira Zipitria. In difficult times I opened the first modern Basque ikastolas right inside my own home so children could learn actively, creatively, and in Euskara!',
                    'Walking across all 6 IkasiGune worlds are inspiring women pioneers: Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall, and Hypatia of Alexandria (History).',
                    'Seek them out as they stroll each world, hear their discoveries, and try their hands-on labs to complete the "Voices of Pioneers" quest!',
                  ]
                : [
                    '¡Kaixo! Soy Elbira Zipitria, nacida en Zumaia. En épocas muy difíciles fundé las primeras ikastolas modernas en mi propia casa, enseñando de forma activa, creativa y en euskera.',
                    'Paseando por los 6 mundos de IkasiGune encontrarás a grandes mujeres pioneras: Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall e Hipatia de Alejandría (Historia).',
                    '¡Búscalas mientras caminan por cada mundo, escucha sus historias y prueba sus laboratorios prácticos para completar la misión «Voces de Pioneras»!',
                  ],
        };
      case 'npc_maddalen_shop':
        return {
          speaker: 'Maddalen',
          role:
            language === 'eu'
              ? 'Estilo Dendaria · IkasiGune Denda'
              : language === 'en'
                ? 'Style Outfitter · IkasiGune Shop'
                : 'Tendera de Estilo · IkasiGune Denda',
          accentColor: '#f59e0b',
          lines:
            language === 'eu'
              ? [
                  'Kaixo! Ongi etorri IkasiGune Dendara. Haraneko kutxak irekiz, izarrak bilduz eta misioak osatuz txanponak eta objektu bereziak irabazten dituzu!',
                  'Hemen jantzi berriak, 3D hegoak, motxilak, entzungailuak eta patinete skin-ak desblokeatu ditzakezu. Gainera, zure pertsonaia mutila edo neska aukeratu eta orrazkera alda dezakezu!',
                ]
              : language === 'en'
                ? [
                    'Kaixo! Welcome to IkasiGune Denda. Opening treasure chests, collecting stars & relics, and completing missions earns coins and unlocks special gear!',
                    'Here you can unlock outfits, 3D wings, jetpacks, arcade headphones, and hoverboard skins—and customize gender and hairstyles anytime!',
                  ]
                : [
                    '¡Kaixo! Bienvenido a IkasiGune Denda. Al abrir cofres del valle, recoger tesoros y completar misiones ganas monedas y desbloqueas equipo exclusivo.',
                    'Aquí puedes cambiar tu vestuario, conseguir alas y mochilas 3D, cascos arcade y diseños de patinete. ¡También puedes elegir chico o chica y tu peinado!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki IkasiGune Denda'
              : language === 'en'
                ? 'Open IkasiGune Shop'
                : 'Abrir IkasiGune Denda',
          onAction: onOpenShop,
        };
      case 'npc_pioneer_hedy_lamarr':
        return {
          speaker: 'Hedy Lamarr',
          role:
            language === 'eu'
              ? 'Asmatzailea · Wi-Fi eta Bluetooth-aren Oinarria (1941)'
              : language === 'en'
                ? 'Inventor · Wi-Fi & Bluetooth Pioneer (1941)'
                : 'Inventora · Base del Wi-Fi y Bluetooth (1941)',
          accentColor: '#e879f9',
          lines:
            language === 'eu'
              ? [
                  'Kaixo jokalari! Hedy Lamarr naiz. Mundu osoan aktore ospetsua nintzen, baina filmaketen artean asmakizun zientifikoak diseinatzen nituen nire tailerrean!',
                  '1941ean, George Antheil musikariarekin batera, maiztasun-jauzien sistema asmatu nuen —piano automatiko baten 88 tekletan inspiratuta! Gaur egun teknologi horri esker funtzionatzen dute Wi-Fiak, GPSak eta Bluetoothak.',
                  'Probatu erdiko KORRIKA WORLD 3D pista nagusia Ku, Doinu, Bira eta Kimurekin, eta inguruko 6 Arcade Makina hezitzaileak puntuak eta txanponak biltzeko!',
                ]
              : language === 'en'
                ? [
                    'Hello, player! I am Hedy Lamarr. The world knew me as a famous film star, yet between scenes I invented ingenious machines at my drafting table!',
                    'In 1941, inspired by the 88 keys of a player piano, I co-invented frequency-hopping spread spectrum—the foundation of modern Wi-Fi, Bluetooth, and GPS!',
                    'Try the central KORRIKA WORLD 3D runner pod with Ku, Doinu, Bira, and Kimu, plus all 6 Neo-Retro Arcade Cabinets around this sky plaza!',
                  ]
                : [
                    '¡Hola, gamer! Soy Hedy Lamarr. Todos me conocían como estrella de cine, pero entre rodaje y rodaje pasaba las noches inventando tecnología en mi mesa de trabajo.',
                    'En 1941, inspirada en las 88 teclas de una pianola, inventé el sistema de salto de frecuencia: ¡la base matemática del Wi-Fi, el Bluetooth y el GPS modernos!',
                    'Prueba la cabina central KORRIKA WORLD 3D con Ku, Doinu, Bira y Kimu, y las 6 máquinas arcade del salón para ganar XP, monedas e insignias.',
                  ],
        };
      case 'npc_pioneer_hypatia':
        return {
          speaker: 'Hipatia de Alejandría',
          role:
            language === 'eu'
              ? 'Astronomoa, Matematikaria eta Filosofoa (c. 355–415)'
              : language === 'en'
                ? 'Astronomer, Mathematician & Philosopher (c. 355–415)'
                : 'Astrónoma, Matemática y Filósofa (c. 355–415)',
          accentColor: '#f59e0b',
          lines:
            language === 'eu'
              ? [
                  'Ongi etorri Alexandriako Jakintzaren Etxetik! Hipatia naiz. Antzinaroan zientzia, astronomia eta geometria irakatsi nituen mundu osotik etorritako ikasleei.',
                  'Astrolabioak hobetzen lagundu nuen izarrak neurtzeko eta jakintza zaharrak zaintzen aritu nintzen etorkizuneko belaunaldientzat.',
                  'Historia lur azpiko estratuetan eta objektuetan gordetzen da. Zatoz nire Indusketa Arkeologikoko Laborategira piezak garbitzera eta ordenatzera!',
                ]
              : language === 'en'
                ? [
                    'Greetings from ancient Alexandria! I am Hypatia. In Late Antiquity I taught astronomy, geometry, and philosophy to students from across the Mediterranean.',
                    'I crafted astronomical astrolabes to chart the heavens and fought to preserve scrolls of ancient wisdom for future centuries.',
                    'History lives inside the artifacts left beneath our feet. Step into my Archaeological Excavation Lab to brush away strata and date real relics!',
                  ]
                : [
                    '¡Saludos desde la antigua Alejandría! Soy Hipatia. En la Antigüedad enseñé astronomía, matemáticas y filosofía a estudiantes venidos de todo el Mediterráneo.',
                    'Ayudé a perfeccionar el astrolabio para medir el cielo y dediqué mi vida a proteger manuscritos y saberes antiguos para las generaciones futuras.',
                    'La Historia se lee en los estratos de la tierra. ¡Ven a mi Laboratorio Práctico de Excavación Arqueológica para descubrir y datar reliquias reales!',
                  ],
          actionLabel:
            language === 'eu'
              ? 'Ireki Hipatiaren Indusketa Laborategia'
              : language === 'en'
                ? 'Open Hypatia’s Excavation Lab'
                : 'Abrir Laboratorio de Hipatia',
          onAction: onOpenLab ? () => onOpenLab('historia') : undefined,
        };
      default:
        return {
          speaker: 'IkasiGune',
          role: language === 'eu' ? 'Esploratzailea' : language === 'en' ? 'Explorer' : 'Explorador',
          accentColor: '#2ea873',
          lines: [
            language === 'eu'
              ? 'Gozatu gure 3D hiri hezitzailearen txoko guztiak esploratzen!'
              : language === 'en'
                ? 'Enjoy exploring every corner of our 3D learning world!'
                : '¡Disfruta explorando cada rincón de nuestra ciudad educativa!',
          ],
        };
    }
  }
}
