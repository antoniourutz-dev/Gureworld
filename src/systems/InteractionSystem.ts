import { fieldOf } from '../ball/field';
import { isleDoor, isles, skyIds, type SkyId } from '../sky/plan';
import { inPark, spots as toySpots, toyHints, toyNames, toys, type ToyId } from '../parkea/plan';
import { quarterIds, standsOf, type QuarterId } from '../quarter/plan';
import { spotAt } from '../french/plan';
import { spotHints, spotNames, spots, type SpotId } from '../french/talks';
import { standName } from '../quarter/content';
import { isleNames } from '../sky/names';
import { translator } from '../valley/puzzles';
import { titles as grandTitles } from '../grand/titles';
import { festivalName, storyFor } from '../valley/stories';
import { subjects } from '../valley/learning';
import { WorldId, AcademyId, AppLanguage, InteractableTarget, SceneId } from '../types/world';
import { TREASURE_CHESTS } from './CollisionSystem';
import { NPCSystem, WORLD_NPCS } from './NPCSystem';
import { SCHOOL_REGISTRY } from './SchoolRegistry';
import { sonora, square, airfield, helipad, byClock } from '../world/villagePlan';

export interface WorldRelicDefinition {
  id: string;
  worldId: AcademyId;
  position: [number, number, number];
  color: string;
  shape: 'compass' | 'tuning_fork' | 'quill' | 'crystal' | 'seed_pod' | 'astrolabe';
  label: Record<AppLanguage, string>;
  hint: Record<AppLanguage, string>;
}

export const WORLD_RELICS: WorldRelicDefinition[] = [
  {
    id: 'relic_ku_compass',
    worldId: 'ku',
    position: [13.4, 1.25, 8.6],
    color: '#38bdf8',
    shape: 'compass',
    label: {
      es: 'Compás Áureo de Ada',
      eu: 'Adaren Urrezko Konpasa',
      en: 'Ada’s Golden Compass',
    },
    hint: {
      es: 'Recogido en el Archipiélago Geométrico',
      eu: 'Artxipelago Geometrikoan jasoa',
      en: 'Collected in the Geometric Archipelago',
    },
  },
  {
    id: 'relic_doinu_fork',
    worldId: 'doinu',
    position: [-13.6, 1.25, 8.4],
    color: '#fbbf24',
    shape: 'tuning_fork',
    label: {
      es: 'Diapasón Armónico de Clara',
      eu: 'Clararen Diapasoi Harmonikoa',
      en: 'Clara’s Harmonic Tuning Fork',
    },
    hint: {
      es: 'Recogido en las Islas Sinfónicas',
      eu: 'Uharte Sinfonikoetan jasoa',
      en: 'Collected in the Symphonic Isles',
    },
  },
  {
    id: 'relic_bira_quill',
    worldId: 'bira',
    position: [13.2, 1.25, -10.8],
    color: '#34d399',
    shape: 'quill',
    label: {
      es: 'Pluma de Fábulas de Bizenta',
      eu: 'Bizentaren Alegia Luma',
      en: 'Bizenta’s Fable Quill',
    },
    hint: {
      es: 'Recogida en el Bosque de las Leyendas',
      eu: 'Kondairaren Basoan jasoa',
      en: 'Collected in the Forest of Legends',
    },
  },
  {
    id: 'relic_zientzia_crystal',
    worldId: 'zientzia',
    position: [-13.4, 1.25, -10.8],
    color: '#22d3ee',
    shape: 'crystal',
    label: {
      es: 'Cristal Luminoso de Marie',
      eu: 'Marieren Kristal Argitsua',
      en: 'Marie’s Luminous Crystal',
    },
    hint: {
      es: 'Recogido en el Observatorio Cósmico',
      eu: 'Behatoki Kosmikoan jasoa',
      en: 'Collected in the Cosmic Observatory',
    },
  },
  {
    id: 'relic_natura_seed',
    worldId: 'natura',
    position: [13.5, 1.25, 8.4],
    color: '#4ade80',
    shape: 'seed_pod',
    label: {
      es: 'Semilla Viva de Jane',
      eu: 'Janeren Hazi Bizia',
      en: 'Jane’s Living Seed Pod',
    },
    hint: {
      es: 'Recogida en el Valle de la Biosfera',
      eu: 'Biosferaren Haranean jasoa',
      en: 'Collected in Biosphere Valley',
    },
  },
  {
    id: 'relic_historia_astrolabe',
    worldId: 'historia',
    position: [-13.4, 1.25, 8.2],
    color: '#fbbf24',
    shape: 'astrolabe',
    label: {
      es: 'Astrolabio de Hipatia',
      eu: 'Hipatiaren Astrolabioa',
      en: 'Hypatia’s Golden Astrolabe',
    },
    hint: {
      es: 'Recogido en la Ciudadela del Tiempo',
      eu: 'Denboraren Ziudadelan jasoa',
      en: 'Collected in the Citadel of Time',
    },
  },
];

export const beaconPosition:[number,number,number]=[4.4,0,10.2];
export const lanternPosition: [number, number, number] = [-3.4, 0, 10.4];
export const tablePosition:[number,number,number]=[2.1,0,2.25];
export const portStops=[
 {id:'cafe',name:'Harbour Café',p:[-1.42,0,-3.65]},
 {id:'route',name:'Town Trail',p:[-7,0,2.4]},
 {id:'radio',name:'Radio Pip',p:[7,0,2.4]}
] as const;
const STATIC_INTERACTABLES: InteractableTarget[] = [
  ...square.benches.map(([x, z, yaw], i): InteractableTarget => ({ id: 'seat_' + i, scene: 'exterior', type: 'seat', label: 'El banco de las curiosidades', sublabel: 'Siéntate y Kimu te cuenta una', position: [x + Math.sin(yaw) * 1.05, 0, z + Math.cos(yaw) * 1.05], radius: 1.5, payload: String(i) })),
  ...toys.map((id): InteractableTarget => {
    const [x, z] = inPark(...toySpots[id].you);
    return { id: 'toy_' + id, scene: 'exterior', type: 'toy', label: toyNames[id].es, sublabel: toyHints[id].es, position: [x, 0, z], radius: 1.9, payload: id };
  }),
  { id: 'time_machine', scene: 'exterior', type: 'time', label: 'La máquina del tiempo', sublabel: 'Viaja al pasado con Eneritz', position: [byClock(-1.4, 4.5)[0], 0, byClock(-1.4, 4.5)[1]], radius: 2.6 },
  { id: 'fountain_lamps', scene: 'exterior', type: 'lamps', label: 'Tus luces', sublabel: 'Lo que has aprendido', position: [0, 0, 4.6], radius: 2.3 },
  { id: 'door_french', scene: 'exterior', type: 'door_enter', label: 'Place des Amis', sublabel: 'Habla con Colette', position: SCHOOL_REGISTRY.french.doorPosition!, radius: 3.65, payload: 'french' },
  { id: 'exit_french', scene: 'french', type: 'door_exit', label: 'Volver al valle', position: [0, 0, 15.8], radius: 3.04, payload: 'french' },
  ...spots.map((id): InteractableTarget => ({ id: 'talk_' + id, scene: 'french', type: 'talk', label: spotNames[id].es, sublabel: spotHints[id].es, position: [spotAt[id].you[0], 0, spotAt[id].you[1]], radius: 3.6, payload: id })),
 {id:'door_english',scene:'exterior',type:'door_enter',label:'English Harbour',sublabel:'Speak with Pip',position:SCHOOL_REGISTRY.english.doorPosition!,radius:3.65,payload:'english'},
 {id:'exit_english',scene:'english',type:'door_exit',label:'Volver al valle',position:[0,0,15.8],radius:3.04,payload:'english'},
 ...portStops.map(({id,name,p}):InteractableTarget=>({id:'port_'+id,scene:'english',type:'workbench',label:name,sublabel:'Speak with Pip',position:[...p],radius:4.15,payload:id})),
 ...subjects.map((id):InteractableTarget=>({id:'lab_'+id,scene:id,type:'workbench',label:'Laboratorio 3D',sublabel:'Predice y experimenta',position:tablePosition,radius:4.6,payload:id})),
  ...subjects.map((id):InteractableTarget=>({
    id:'beacon_'+id,scene:id,type:'beacon',label:'Cofre del faro',sublabel:'Misiones y tesoros',
    position:beaconPosition,radius:3.2,payload:id
  })),
  ...subjects.map((id): InteractableTarget => ({
    id: 'lantern_' + id,
    scene: id,
    type: 'lantern',
    label: storyFor(id, 'es').title,
    sublabel: festivalName('es'),
    position: lanternPosition,
    radius: 3.55,
    payload: id,
  })),
  {
    id: 'door_arte',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Galería del Puente',
    sublabel: 'Arte · Taller de Margo',
    position: SCHOOL_REGISTRY.arte.doorPosition!,
    radius: 3.6,
    payload: 'arte',
  },
  {
    id: 'exit_arte',
    scene: 'arte',
    type: 'door_exit',
    label: 'Volver al valle',
    position: [0, 0, 15.8],
    radius: 3.4,
    payload: 'arte',
  },
  {
    id: 'postal_studio_arte',
    scene: 'arte',
    type: 'postal_studio',
    label: 'Taller de Postales Animadas',
    sublabel: 'Arte · Crea postales del Valle, Gabon, fotos 3D y vídeos',
    position: [-7.2, 0, 3.2],
    radius: 4.4,
    payload: 'arte',
  },
  // Exterior portals and personal home
  {
    id: 'door_ku',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Matemáticas',
    sublabel: 'Viajar al Archipiélago Geométrico (Ku)',
    position: SCHOOL_REGISTRY.ku.doorPosition!,
    radius: 4.2,
    payload: 'ku',
  },
  {
    id: 'door_doinu',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Música',
    sublabel: 'Viajar a las Islas Sinfónicas (Doinu)',
    position: SCHOOL_REGISTRY.doinu.doorPosition!,
    radius: 4.2,
    payload: 'doinu',
  },
  {
    id: 'door_bira',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Euskera',
    sublabel: 'Viajar al Bosque de las Leyendas (Bira)',
    position: SCHOOL_REGISTRY.bira.doorPosition!,
    radius: 4.2,
    payload: 'bira',
  },
  {
    id: 'door_zientzia',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Ciencia',
    sublabel: 'Viajar al Observatorio Cósmico (Zientzia)',
    position: SCHOOL_REGISTRY.zientzia_gunea.doorPosition!,
    radius: 4.4,
    payload: 'zientzia',
  },
  {
    id: 'door_natura',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Naturaleza',
    sublabel: 'Viajar al Valle de la Biosfera (Natura)',
    position: SCHOOL_REGISTRY.natura.doorPosition!,
    radius: 4.4,
    payload: 'natura',
  },
  {
    id: 'door_historia',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal de Historia',
    sublabel: 'Viajar a la Ciudadela del Tiempo (Historia)',
    position: SCHOOL_REGISTRY.historia.doorPosition!,
    radius: 4.4,
    payload: 'historia',
  },
  {
    id: 'door_arcade',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Cruzar Portal Arcade',
    sublabel: 'Viajar al Salón Neo-Retro de Minijuegos (6 materias)',
    position: SCHOOL_REGISTRY.arcade.doorPosition!,
    radius: 4.4,
    payload: 'arcade',
  },
  {
    id: 'door_etxea',
    scene: 'exterior',
    type: 'door_enter',
    label: 'Entrar en Nire Etxea',
    sublabel: 'Tu casa personal y vitrina de trofeos',
    position: SCHOOL_REGISTRY.nire_etxea.doorPosition!,
    radius: 3.5,
    payload: 'etxea',
  },
  // Exterior plaza, shop, stories & fun district interactables
  {
    id: 'plaza_shop_kiosk',
    scene: 'exterior',
    type: 'shop',
    label: 'Abrir IkasiGune Denda',
    sublabel: 'Tienda de trajes, alas 3D, sombreros y patinetes',
    position: [square.shop[0] - 2.4, 0, square.shop[2]],
    radius: 3.5,
    payload: 'shop',
  },
  {
    // It is wherever the last pilot left it. findNearest reads the live place.
    id: 'valley_heli',
    scene: 'exterior',
    type: 'flight',
    label: 'Subir al helicóptero',
    sublabel: 'Vuela y déjalo donde quieras',
    position: [helipad.x, 0, helipad.z],
    radius: helipad.radius,
    payload: 'helikoptero',
  },
  {
    // The empty H
    id: 'valley_helipad',
    scene: 'exterior',
    type: 'flight',
    label: 'Llamar al helicóptero',
    sublabel: 'Kimu lo trae por control remoto',
    position: [helipad.x, 0, helipad.z],
    radius: helipad.radius,
  },
  {
    id: 'valley_airfield',
    scene: 'exterior',
    type: 'flight',
    label: 'Volar a Haizealde',
    sublabel: 'Avión, pueblos, coche y recados',
    position: [airfield.x + 5.6, 0, airfield.z + 5],
    radius: 5,
  },
  {
    id: 'plaza_story_totem',
    scene: 'exterior',
    type: 'story',
    label: 'Leer Crónicas del Valle',
    sublabel: '6 Historias interactivas ilustradas de cultura, ciencia e historia',
    position: square.stories,
    radius: 3.5,
    payload: 'stories',
  },
  {
    id: 'plaza_mission_board',
    scene: 'exterior',
    type: 'board',
    label: 'Consultar Panel de Misiones',
    sublabel: 'Kimu Plaza · Diario y objetivos',
    position: square.board,
    radius: 3.4,
    payload: 'missions',
  },
  {
    id: 'plaza_signpost',
    scene: 'exterior',
    type: 'sign',
    label: 'Leer Señalización de Portales',
    sublabel: 'Mapa de los 8 Mundos y zonas divertidas',
    position: square.sign,
    radius: 3.3,
    payload: 'plaza_sign',
  },
  {
    id: 'arena_race_totem',
    scene: 'exterior',
    type: 'arena_race',
    label: 'Iniciar Carrera de Anillos',
    sublabel: 'IkasiGune Arena · Reto contrarreloj de 8 anillos',
    position: [0, 0, -91.5],
    radius: 4.0,
    payload: 'arena_race',
  },
  {
    id: 'plaza_sonora_totem',
    scene: 'exterior',
    type: 'sign',
    label: 'Leer Acertijo Musical',
    sublabel: 'Plaza Sonora · Melodía secreta de 4 piedras',
    position: [sonora.x + 3.4, 0, -2.6],
    radius: 4.4,
    payload: 'plaza_sonora_clue',
  },
  ...TREASURE_CHESTS.map<InteractableTarget>((chest) => ({
    id: chest.id,
    scene: 'exterior',
    type: 'chest',
    label: `Abrir ${chest.label.es}`,
    sublabel: `Cofre del tesoro · +${chest.coins} monedas · +${chest.xp} XP`,
    position: chest.position,
    radius: 4.4,
    payload: chest.id,
  })),

  // =========================================================================
  // MUNDO KU — ARCHIPIÉLAGO GEOMÉTRICO (MATEMÁTICAS)
  // =========================================================================
  {
    id: 'exit_ku',
    scene: 'ku',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'ku',
  },
  {
    id: 'activity_ku_terminal',
    scene: 'ku',
    type: 'activity',
    label: 'Puente Matemático (Reto Principal)',
    sublabel: 'Calcula vigas, decimales y perímetros',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'ku',
  },
  {
    id: 'activity_ku_geometry',
    scene: 'ku',
    type: 'explainer',
    label: 'Máquina de Mates en la Vida Real',
    sublabel: 'Puentes con camión, pizzas y GPS interactivo',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'ku',
  },
  {
    id: 'minigame_ku_tower',
    scene: 'ku',
    type: 'minigame',
    label: grandTitles.jauzi_ku.es,
    sublabel: 'Calcula y salta a la plataforma correcta',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'ku',
  },

  // =========================================================================
  // MUNDO DOINU — ISLAS SINFÓNICAS (MÚSICA)
  // =========================================================================
  {
    id: 'exit_doinu',
    scene: 'doinu',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'doinu',
  },
  {
    id: 'activity_doinu_piano',
    scene: 'doinu',
    type: 'activity',
    label: 'Piano Gigante y Estudio Musical',
    sublabel: 'Piano, Txalaparta y Retos Melódicos',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'doinu',
  },
  {
    id: 'activity_doinu_instruments',
    scene: 'doinu',
    type: 'explainer',
    label: 'Máquina de Partituras e Instrumentos',
    sublabel: 'Pentagrama vivo, ondas e instrumentos tocables',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'doinu',
  },
  {
    id: 'minigame_doinu_ear',
    scene: 'doinu',
    type: 'minigame',
    label: grandTitles.jauzi_doinu.es,
    sublabel: 'Escucha y salta a la respuesta',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'doinu',
  },

  // =========================================================================
  // MUNDO BIRA — BOSQUE DE LAS LEYENDAS (EUSKERA)
  // =========================================================================
  {
    id: 'exit_bira',
    scene: 'bira',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'bira',
  },
  {
    id: 'activity_bira_terminal',
    scene: 'bira',
    type: 'activity',
    label: 'Monolito de Frases en Euskera',
    sublabel: 'Taller de Euskera y Glosario Vivo',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'bira',
  },
  {
    id: 'activity_bira_library',
    scene: 'bira',
    type: 'explainer',
    label: 'Teatro de Mitología Vasca',
    sublabel: 'Mari de Anboto, Basajaun y las Lamiak',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'bira',
  },
  {
    id: 'minigame_bira_memory',
    scene: 'bira',
    type: 'minigame',
    label: grandTitles.jauzi_bira.es,
    sublabel: 'Vocabulario, lugares y verbos en euskera',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'bira',
  },

  // =========================================================================
  // MUNDO ZIENTZIA — OBSERVATORIO CÓSMICO (CIENCIA)
  // =========================================================================
  {
    id: 'exit_zientzia',
    scene: 'zientzia',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al puente del río',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'zientzia_gunea',
  },
  {
    id: 'activity_zientzia_console',
    scene: 'zientzia',
    type: 'activity',
    label: 'Laboratorio de Energía Limpia',
    sublabel: 'Simulador eólico, solar e hidráulico',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'zientzia',
  },
  {
    id: 'activity_zientzia_machine',
    scene: 'zientzia',
    type: 'explainer',
    label: 'Máquina de Energía y Astronomía',
    sublabel: 'Experimenta con viento, sol, agua y estaciones',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'zientzia',
  },
  {
    id: 'minigame_zientzia_lab',
    scene: 'zientzia',
    type: 'minigame',
    label: grandTitles.jauzi_zientzia.es,
    sublabel: 'Espacio, materia, cuerpo y energía',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'zientzia',
  },
  {
    id: 'minigame_zientzia_astronomy',
    scene: 'zientzia',
    type: 'minigame',
    label: 'Jugar: Planetario Solar y Fases Lunares',
    sublabel: 'Astronomía · Ordena planetas, gira la Luna y usa el telescopio',
    position: [-9.6, 0, 6.2],
    radius: 3.8,
    payload: 'zientzia_astronomy',
  },
  {
    id: 'minigame_zientzia_energy_grid',
    scene: 'zientzia',
    type: 'minigame',
    label: 'Jugar: Red Eléctrica Inteligente 24h',
    sublabel: 'Energía · Gestiona sol, viento, río y baterías todo el día',
    position: [9.6, 0, 6.2],
    radius: 3.8,
    payload: 'zientzia_energy_grid',
  },

  // =========================================================================
  // MUNDO NATURA — VALLE DE LA BIOSFERA (NATURALEZA)
  // =========================================================================
  {
    id: 'exit_natura',
    scene: 'natura',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'natura',
  },
  {
    id: 'activity_natura_biosphere',
    scene: 'natura',
    type: 'activity',
    label: 'Guardián de la Biosfera (Reto Principal)',
    sublabel: 'Equilibra cadenas tróficas, agua, fotosíntesis y hábitats',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'natura',
  },
  {
    id: 'activity_natura_machine',
    scene: 'natura',
    type: 'explainer',
    label: 'Máquina Viva de la Naturaleza',
    sublabel: 'Fotosíntesis, ciclo del agua, cadena trófica y polinización',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'natura',
  },
  {
    id: 'minigame_natura_wildlife',
    scene: 'natura',
    type: 'minigame',
    label: grandTitles.jauzi_natura.es,
    sublabel: 'Animales, plantas y ecosistemas',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'natura',
  },

  // =========================================================================
  // MUNDO HISTORIA — CIUDADELA DEL TIEMPO (HISTORIA)
  // =========================================================================
  {
    id: 'exit_historia',
    scene: 'historia',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'historia',
  },
  {
    id: 'activity_historia_timeline',
    scene: 'historia',
    type: 'activity',
    label: 'El Telar del Tiempo (Reto Principal)',
    sublabel: 'Ordena las grandes eras, inventos y momentos históricos',
    position: [0, 0, -10.4],
    radius: 3.8,
    payload: 'historia',
  },
  {
    id: 'activity_historia_machine',
    scene: 'historia',
    type: 'explainer',
    label: 'Máquina de las 5 Eras de la Historia',
    sublabel: 'Viaja desde la Prehistoria y Roma hasta el siglo XXI',
    position: [10.4, 0, -2.5],
    radius: 3.8,
    payload: 'historia',
  },
  {
    id: 'minigame_historia_relics',
    scene: 'historia',
    type: 'minigame',
    label: grandTitles.jauzi_historia.es,
    sublabel: 'De las cuevas a la llegada a la Luna',
    position: [-10.4, 0, -2.5],
    radius: 3.8,
    payload: 'historia',
  },

  // =========================================================================
  // NIRE ETXEA (PERSONAL HOME)
  // =========================================================================
  {
    id: 'exit_etxea',
    scene: 'etxea',
    type: 'door_exit',
    label: 'Salir al Jardín',
    sublabel: 'Regresar frente a Nire Etxea',
    position: [0, 0, 5.1],
    radius: 3.0,
    payload: 'nire_etxea',
  },
  {
    id: 'etxea_trophy_shelf',
    scene: 'etxea',
    type: 'trophy',
    label: 'Ver Vitrina de Trofeos e Insignias',
    sublabel: 'Tu colección personal de IkasiGune',
    position: [0, 0, -3.5],
    radius: 3.4,
    payload: 'trophies',
  },
  {
    id: 'etxea_wardrobe',
    scene: 'etxea',
    type: 'wardrobe',
    label: 'Abrir Armario y Estilo',
    sublabel: 'Personaliza tu avatar y la decoración de Nire Etxea',
    position: [-3.9, 0, 0.3],
    radius: 3.2,
    payload: 'style',
  },

  // =========================================================================
  // MUNDO ARCADE — SALÓN NEO-RETRO (6 MÁQUINAS EDUCATIVAS)
  // =========================================================================
  {
    id: 'exit_arcade',
    scene: 'arcade',
    type: 'door_exit',
    label: 'Regresar a Kimu Plaza',
    sublabel: 'Portal de retorno al Valle Vasco',
    position: [0, 0, 14.8],
    radius: 3.8,
    payload: 'arcade',
  },
  {
    id: 'arcade_cabinet_korrika',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Jugar: Korrika World 3D',
    sublabel: 'Atracción Central · Runner 3D con Ku, Doinu, Bira y Kimu',
    position: [0, 0, 0.35],
    radius: 3.85,
    payload: 'korrika',
  },
  {
    id: 'arcade_cabinet_ku',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Defensa Meteoro Matemático',
    sublabel: 'Matemáticas · Destruye meteoritos resolviendo operaciones',
    position: [-9.6, 0, -1.7],
    radius: 3.6,
    payload: 'ku',
  },
  {
    id: 'arcade_cabinet_doinu',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Lluvia de Estrellas Musicales',
    sublabel: 'Música · Atrapa notas al ritmo en 4 carriles luminosos',
    position: [-6.5, 0, -6.3],
    radius: 3.6,
    payload: 'doinu',
  },
  {
    id: 'arcade_cabinet_bira',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Sprint de Palabras en Euskera',
    sublabel: 'Euskera · Atrapa la palabra correcta antes de que caiga',
    position: [-2.3, 0, -8.9],
    radius: 3.6,
    payload: 'bira',
  },
  {
    id: 'arcade_cabinet_zientzia',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Caza-Átomos y Cosmos',
    sublabel: 'Ciencia · Pilota el dron y atrapa energías y planetas',
    position: [2.3, 0, -8.9],
    radius: 3.6,
    payload: 'zientzia',
  },
  {
    id: 'arcade_cabinet_natura',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Vuelo de la Abeja Polinizadora',
    sublabel: 'Naturaleza · Poliniza flores y esquiva nubes de humo',
    position: [6.5, 0, -6.3],
    radius: 3.6,
    payload: 'natura',
  },
  {
    id: 'arcade_cabinet_historia',
    scene: 'arcade',
    type: 'arcade_game',
    label: 'Arcade: Guardián de la Máquina del Tiempo',
    sublabel: 'Historia · Atrapa reliquias de cada época y esquiva anacronismos',
    position: [9.6, 0, -1.7],
    radius: 3.6,
    payload: 'historia',
  },

  ...(
    [
      ['blokeak', -8.9, 4.9, 'Bloques del caserío'],
      ['zerura', -5.4, 3.2, 'Kimu al cielo'],
      ['pilota', 5.4, 3.2, 'Frontón rompemuros'],
      ['rallya', 8.9, 4.9, 'Rally del valle'],
    ] as const
  ).map<InteractableTarget>(([id, x, z, label]) => ({
    id: 'arcade_cabinet_' + id,
    scene: 'arcade',
    type: 'arcade_game',
    label,
    sublabel: 'Solo por diversión · Se abre superando formaciones',
    position: [x, 0, z],
    radius: 2.7,
    payload: id,
  })),
  ...skyIds.map<InteractableTarget>((id) => ({
    id: 'balloon_' + id,
    scene: id,
    type: 'saber',
    label: isleNames[id].es,
    sublabel: 'Máquinas para entenderlo todo',
    position: fieldOf(id).balloon,
    radius: 4.4,
    payload: id,
  })),
  ...quarterIds.flatMap((id) =>
    standsOf[id].map<InteractableTarget>((s, i) => ({
      id: `quarter_${id}_${i}`,
      scene: id,
      type: 'quarter',
      label: standName(id, i).es,
      position: [s.x, 0, s.z],
      radius: s.r ? s.r + 3 : 2.9,
      payload: `${id}:${i}`,
    }))
  ),
  ...isles.map<InteractableTarget>((i) => ({
    id: 'isle_' + i.id,
    scene: 'exterior',
    type: i.id === 'habia' ? 'nest' : 'saber',
    label: isleNames[i.id].es,
    sublabel: i.id === 'habia' ? 'El nido del dragón' : 'Máquinas para entenderlo todo',
    position: isleDoor(i),
    radius: 3.6,
    payload: i.id,
  })),
  ...WORLD_NPCS.map<InteractableTarget>((npc) => ({
    id: `talk_${npc.id}`,
    scene: npc.scene,
    type: 'npc',
    label: `Hablar con ${npc.name}`,
    sublabel: npc.role,
    position: npc.position,
    radius: 3.4,
    payload: npc.id,
  })),
];

const LOCALIZED_TARGETS: Record<
  string,
  Record<'eu' | 'en', { label: string; sublabel?: string }>
> = {
  door_ku: {
    eu: { label: 'Zeharkatu Matematika Ataria', sublabel: 'Bidaiatu Artxipelago Geometrikora (Ku)' },
    en: { label: 'Enter Math Portal', sublabel: 'Travel to the Geometric Archipelago (Ku)' },
  },
  door_doinu: {
    eu: { label: 'Zeharkatu Musika Ataria', sublabel: 'Bidaiatu Uharte Sinfonikoetara (Doinu)' },
    en: { label: 'Enter Music Portal', sublabel: 'Travel to the Symphonic Isles (Doinu)' },
  },
  door_bira: {
    eu: { label: 'Zeharkatu Euskara Ataria', sublabel: 'Bidaiatu Kondairaren Basora (Bira)' },
    en: { label: 'Enter Basque Portal', sublabel: 'Travel to the Forest of Legends (Bira)' },
  },
  door_zientzia: {
    eu: { label: 'Zeharkatu Zientzia Ataria', sublabel: 'Bidaiatu Behatoki Kosmikora (Zientzia)' },
    en: { label: 'Enter Science Portal', sublabel: 'Travel to the Cosmic Observatory (Zientzia)' },
  },
  door_natura: {
    eu: { label: 'Zeharkatu Natura Ataria', sublabel: 'Bidaiatu Biosferaren Haranera (Natura)' },
    en: { label: 'Enter Nature Portal', sublabel: 'Travel to Biosphere Valley (Natura)' },
  },
  door_historia: {
    eu: { label: 'Zeharkatu Historia Ataria', sublabel: 'Bidaiatu Denboraren Ziudadelara (Historia)' },
    en: { label: 'Enter History Portal', sublabel: 'Travel to the Citadel of Time (History)' },
  },
  door_arte:{eu:{label:'Zubiko galeria',sublabel:'Artea · Margoren tailerra'},en:{label:'Bridge gallery',sublabel:'Art · Margo’s studio'}},
  exit_arte:{eu:{label:'Itzuli haranera'},en:{label:'Return to the valley'}},
  postal_studio_arte: {
    eu: {
      label: 'Postal Animatuen Tailerra',
      sublabel: 'Artea · Sortu Haraneko eta Gabonetako postalak, 3D argazkiak eta bideoak',
    },
    en: {
      label: 'Animated Postcard Studio',
      sublabel: 'Art · Create Valley & Gabon postcards, 3D photos, GIFs & videos',
    },
  },
  door_etxea: {
    eu: { label: 'Sartu Nire Etxean', sublabel: 'Zure etxe pertsonala eta garaikurrak' },
    en: { label: 'Enter Nire Etxea', sublabel: 'Your personal home & trophy display' },
  },
  plaza_mission_board: {
    eu: { label: 'Ikusi Misioen Taula', sublabel: 'Kimu Plaza · Egunkaria eta helburuak' },
    en: { label: 'Open Quest Board', sublabel: 'Kimu Plaza · Journal & goals' },
  },
  plaza_signpost: {
    eu: { label: 'Irakurri Atarien Seinaleak', sublabel: '8 Munduen eta jolas guneen mapa' },
    en: { label: 'Read Portal Signpost', sublabel: 'Guide to all 8 Learning Worlds & fun zones' },
  },
  arena_race_totem: {
    eu: { label: 'Hasi Eraztunen Lasterketa', sublabel: 'IkasiGune Arena · 8 eraztunen erronka' },
    en: { label: 'Start Ring Race', sublabel: 'IkasiGune Arena · 8-ring time trial' },
  },
  plaza_sonora_totem: {
    eu: { label: 'Irakurri Asmakizun Musikala', sublabel: 'Plaza Sonora · 4 harriko melodia sekretua' },
    en: { label: 'Read Musical Riddle', sublabel: 'Sound Plaza · Secret 4-stone melody' },
  },
  exit_ku: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  exit_doinu: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  exit_bira: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  exit_zientzia: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Ibaiko zubira itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the river bridge' },
  },
  exit_natura: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  exit_etxea: {
    eu: { label: 'Irten Lorategira', sublabel: 'Itzuli Nire Etxearen aurrera' },
    en: { label: 'Step Outside', sublabel: 'Return to Nire Etxea garden' },
  },
  activity_ku_terminal: {
    eu: { label: 'Zubi Matematikoa (Erronka Nagusia)', sublabel: 'Kalkulatu habeak, hamartarrak eta perimetroak' },
    en: { label: 'Math Bridge (Main Challenge)', sublabel: 'Calculate beams, decimals & perimeters' },
  },
  activity_ku_geometry: {
    eu: { label: 'Benetako Bizitzako Mates Makina', sublabel: 'Zubiak, pizzak eta GPS interaktiboa' },
    en: { label: 'Real-World Math Machine', sublabel: 'Bridges, pizzas & interactive GPS' },
  },
  minigame_ku_tower: {
    eu: { label: grandTitles.jauzi_ku.eu, sublabel: 'Kalkulatu eta egin salto plataforma zuzenera' },
    en: { label: grandTitles.jauzi_ku.en, sublabel: 'Work it out and leap to the right platform' },
  },
  activity_doinu_piano: {
    eu: { label: 'Piano Erraldoia eta Musika Estudioa', sublabel: 'Pianoa, Txalaparta eta Melodiak' },
    en: { label: 'Giant Piano & Music Studio', sublabel: 'Piano, Txalaparta & Melodic Challenges' },
  },
  activity_doinu_instruments: {
    eu: { label: 'Partitura eta Instrumentu Makina', sublabel: 'Pentagrama bizia, uhinak eta instrumentuak' },
    en: { label: 'Sheet Music & Instruments Machine', sublabel: 'Live staff, sound waves & playable voices' },
  },
  minigame_doinu_ear: {
    eu: { label: grandTitles.jauzi_doinu.eu, sublabel: 'Entzun eta egin salto erantzunera' },
    en: { label: grandTitles.jauzi_doinu.en, sublabel: 'Listen and leap to the answer' },
  },
  activity_bira_terminal: {
    eu: { label: 'Euskarazko Esaldien Monolitoa', sublabel: 'Euskara Tailerra eta Glosario Bizia' },
    en: { label: 'Basque Sentence Monolith', sublabel: 'Basque Workshop & Live Glossary' },
  },
  activity_bira_library: {
    eu: { label: 'Euskal Mitologiaren Antzokia', sublabel: 'Anbotoko Mari, Basajaun eta Lamiak' },
    en: { label: 'Basque Mythology Theater', sublabel: 'Mari of Anboto, Basajaun & the Lamiak' },
  },
  minigame_bira_memory: {
    eu: { label: grandTitles.jauzi_bira.eu, sublabel: 'Hitzak, lekuak eta aditzak' },
    en: { label: grandTitles.jauzi_bira.en, sublabel: 'Basque words, places and verbs' },
  },
  activity_zientzia_console: {
    eu: { label: 'Energia Garbiaren Laborategia', sublabel: 'Haize, eguzki eta ur simulatzailea' },
    en: { label: 'Clean Energy Laboratory', sublabel: 'Wind, solar & hydro simulator' },
  },
  activity_zientzia_machine: {
    eu: { label: 'Energia eta Astronomia Makina', sublabel: 'Esperimentatu haizea, eguzkia, ura eta urtaroak' },
    en: { label: 'Energy & Astronomy Machine', sublabel: 'Experiment with wind, sun, water & seasons' },
  },
  minigame_zientzia_lab: {
    eu: { label: grandTitles.jauzi_zientzia.eu, sublabel: 'Espazioa, materia, gorputza eta energia' },
    en: { label: grandTitles.jauzi_zientzia.en, sublabel: 'Space, matter, the body and energy' },
  },
  minigame_zientzia_astronomy: {
    eu: { label: 'Jokatu: Eguzki Planetarioa eta Ilargia', sublabel: 'Astronomia · Ordenatu planetak eta erabili teleskopioa' },
    en: { label: 'Play: Solar Planetarium & Moon Phases', sublabel: 'Astronomy · Order planets, spin the Moon & stargaze' },
  },
  minigame_zientzia_energy_grid: {
    eu: { label: 'Jokatu: 24h Sare Elektriko Adimenduna', sublabel: 'Energia · Kudeatu eguzkia, haizea, ibaia eta bateriak' },
    en: { label: 'Play: 24h Smart Clean Energy Grid', sublabel: 'Energy · Balance sun, wind, hydro & batteries all day' },
  },
  activity_natura_biosphere: {
    eu: { label: 'Biosferaren Zaindaria (Erronka Nagusia)', sublabel: 'Orekatu elikadura-kateak, ura, fotosintesia eta habitatak' },
    en: { label: 'Biosphere Guardian (Main Challenge)', sublabel: 'Balance food chains, water, photosynthesis & habitats' },
  },
  activity_natura_machine: {
    eu: { label: 'Naturaren Makina Bizia', sublabel: 'Fotosintesia, uraren zikloa, kate trofikoa eta polinizazioa' },
    en: { label: 'Living Nature Machine', sublabel: 'Photosynthesis, water cycle, food web & pollination' },
  },
  minigame_natura_wildlife: {
    eu: { label: grandTitles.jauzi_natura.eu, sublabel: 'Animaliak, landareak eta ekosistemak' },
    en: { label: grandTitles.jauzi_natura.en, sublabel: 'Animals, plants and ecosystems' },
  },
  exit_historia: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  activity_historia_timeline: {
    eu: { label: 'Denboraren Ehungailua (Erronka Nagusia)', sublabel: 'Ordenatu historiako aroak eta asmakizunak' },
    en: { label: 'Timeline Loom (Main Challenge)', sublabel: 'Order historical eras, inventions & milestones' },
  },
  activity_historia_machine: {
    eu: { label: 'Historiako 5 Aroen Makina', sublabel: 'Bidaiatu Historiaurretik XXI. mendera' },
    en: { label: '5-Era History Time Machine', sublabel: 'Explore from Prehistory & Rome to the 21st Century' },
  },
  minigame_historia_relics: {
    eu: { label: grandTitles.jauzi_historia.eu, sublabel: 'Kobazuloetatik Ilargira iritsi arte' },
    en: { label: grandTitles.jauzi_historia.en, sublabel: 'From the caves to the Moon landing' },
  },
  etxea_trophy_shelf: {
    eu: { label: 'Ikusi Garaikur eta Dominen Bitrina', sublabel: 'Zure IkasiGune bilduma pertsonala' },
    en: { label: 'View Trophy & Badge Showcase', sublabel: 'Your personal IkasiGune collection' },
  },
  etxea_wardrobe: {
    eu: { label: 'Ireki Armairua eta Estiloa', sublabel: 'Pertsonalizatu abatarra eta Nire Etxea' },
    en: { label: 'Open Wardrobe & Style', sublabel: 'Customize your explorer & home decor' },
  },
  door_arcade: {
    eu: { label: 'Zeharkatu Arcade Ataria', sublabel: 'Bidaiatu Neo-Retro Jolas Aretora (6 gai)' },
    en: { label: 'Enter Arcade Portal', sublabel: 'Travel to the Neo-Retro Arcade Hall (6 subjects)' },
  },
  plaza_shop_kiosk: {
    eu: { label: 'Ireki IkasiGune Denda', sublabel: 'Jantzi, 3D hego, txapel eta patinete denda' },
    en: { label: 'Open IkasiGune Shop', sublabel: 'Outfits, 3D wings, hats & hoverboard skins' },
  },
  plaza_story_totem: {
    eu: { label: 'Irakurri Haraneko Kronikak', sublabel: '6 Istorio interaktibo ilustratu' },
    en: { label: 'Read Valley Chronicles', sublabel: '6 Illustrated interactive educational stories' },
  },
  exit_arcade: {
    eu: { label: 'Itzuli Kimu Plazara', sublabel: 'Euskal Haranera itzultzeko ataria' },
    en: { label: 'Return to Kimu Plaza', sublabel: 'Portal back to the Basque Valley' },
  },
  arcade_cabinet_blokeak: { eu: { label: 'Baserriko blokeak', sublabel: 'Dibertitzeko · Prestakuntzak gaindituz irekitzen da' }, en: { label: 'Farmhouse Blocks', sublabel: 'Just for fun · Opens by passing trainings' } },
  arcade_cabinet_zerura: { eu: { label: 'Kimu zerura', sublabel: 'Dibertitzeko · Prestakuntzak gaindituz irekitzen da' }, en: { label: 'Kimu to the Sky', sublabel: 'Just for fun · Opens by passing trainings' } },
  arcade_cabinet_pilota: { eu: { label: 'Pilotaleku apurtzailea', sublabel: 'Dibertitzeko · Prestakuntzak gaindituz irekitzen da' }, en: { label: 'Fronton Breaker', sublabel: 'Just for fun · Opens by passing trainings' } },
  arcade_cabinet_rallya: { eu: { label: 'Haraneko rallya', sublabel: 'Dibertitzeko · Prestakuntzak gaindituz irekitzen da' }, en: { label: 'Valley Rally', sublabel: 'Just for fun · Opens by passing trainings' } },
  arcade_cabinet_ku: {
    eu: { label: 'Arcade: Meteoro Matematikoen Defentsa', sublabel: 'Matematika · Suntsitu meteoroak kalkulatuz' },
    en: { label: 'Arcade: Math Meteor Defense', sublabel: 'Math · Blast incoming meteors with quick mental math' },
  },
  arcade_cabinet_doinu: {
    eu: { label: 'Arcade: Musika Izarren Euria', sublabel: 'Musika · Harrapatu notak erritmoan 4 erreitan' },
    en: { label: 'Arcade: Rhythm Star Catcher', sublabel: 'Music · Catch falling musical notes across 4 lanes' },
  },
  arcade_cabinet_bira: {
    eu: { label: 'Arcade: Euskarazko Hitzen Sprinta', sublabel: 'Euskara · Harrapatu hitz zuzena erori aurretik' },
    en: { label: 'Arcade: Euskara Word Dash', sublabel: 'Basque · Catch the matching Basque word before it drops' },
  },
  arcade_cabinet_korrika: {
    eu: {
      label: 'Jokatu: Korrika World 3D',
      sublabel: 'Pista Nagusia · 3D lasterketa Ku, Doinu, Bira eta Kimurekin',
    },
    en: {
      label: 'Play: Korrika World 3D',
      sublabel: 'Central Attraction · 3D runner with Ku, Doinu, Bira & Kimu',
    },
  },
  arcade_cabinet_zientzia: {
    eu: { label: 'Arcade: Atomo eta Kosmos Ehiztaria', sublabel: 'Zientzia · Gidatu drona eta harrapatu energiak' },
    en: { label: 'Arcade: Atom & Cosmos Catcher', sublabel: 'Science · Pilot the lab drone to catch valid targets' },
  },
  arcade_cabinet_natura: {
    eu: { label: 'Arcade: Erle Polinizatzailearen Hegaldia', sublabel: 'Natura · Polinizatu loreak eta saihestu kea' },
    en: { label: 'Arcade: Biosphere Pollinator Flight', sublabel: 'Nature · Pollinate wildflowers and dodge smog puffs' },
  },
  arcade_cabinet_historia: {
    eu: { label: 'Arcade: Denboraren Makinaren Zaindaria', sublabel: 'Historia · Harrapatu aro bakoitzeko errelikiak' },
    en: { label: 'Arcade: Time Runner Relics', sublabel: 'History · Collect real era artifacts & dodge anachronisms' },
  },
  talk_kimu: {
    eu: { label: 'Hitz egin Kimurekin', sublabel: 'IkasiGuneko lagun gidaria' },
    en: { label: 'Talk to Kimu', sublabel: 'Your IkasiGune floating guide' },
  },
};

export function localizeInteractable(
  target: InteractableTarget | null,
  lang: AppLanguage
): InteractableTarget | null {
  if (!target) return target;
  if (target.id === 'door_english') {
    return {
      ...target,
      sublabel: lang === 'eu' ? 'Hitz egin Pip-ekin' : lang === 'en' ? 'Speak with Pip' : 'Habla con Pip',
    };
  }
  if (target.id === 'door_french') return { ...target, sublabel: translator(lang)('Habla con Colette', 'Hitz egin Coletterekin', 'Speak with Colette') };
  if (target.type === 'talk') return { ...target, sublabel: spotHints[target.payload as SpotId][lang] };
  if (target.id === 'exit_english' || target.id === 'exit_french') {
    return {
      ...target,
      label: lang === 'eu' ? 'Itzuli haranera' : lang === 'en' ? 'Return to the valley' : 'Volver al valle',
    };
  }
  if (target.type === 'workbench' && target.scene === 'english') {
    const sub =
      target.payload === 'cafe'
        ? lang === 'eu' ? 'Eskatu merienda ingelesez' : lang === 'en' ? 'Order a snack in English' : 'Pide algo en inglés'
        : target.payload === 'route'
          ? lang === 'eu' ? 'Aurkitu bidea ingelesez' : lang === 'en' ? 'Find the way in English' : 'Encuentra el camino en inglés'
          : lang === 'eu' ? 'Bidali mezua irratiz' : lang === 'en' ? 'Send a radio message' : 'Envía un mensaje por radio';
    return { ...target, sublabel: sub };
  }
  if (target.type === 'npc') {
    const npcName = target.label.replace(/^Hablar con\s+/, '');
    const role = target.payload ? NPCSystem.getLocalizedRole(target.payload, lang, target.sublabel ?? '') : target.sublabel;
    return {
      ...target,
      label: lang === 'eu' ? `Hitz egin ${npcName}(r)ekin` : lang === 'en' ? `Talk to ${npcName}` : target.label,
      sublabel: role,
    };
  }
  if (target.type === 'saber' || target.type === 'nest')
    return {
      ...target,
      label: isleNames[target.payload as SkyId | 'habia'][lang],
      sublabel: target.type === 'nest' ? translator(lang)('El nido del dragón', 'Herensugearen habia', 'The dragon’s nest') : translator(lang)('Máquinas para entenderlo todo', 'Dena ulertzeko makinak', 'Machines to understand it all'),
    };
  if (target.type === 'seat') return { ...target, label: { es: 'El banco de las curiosidades', eu: 'Bitxikerien eserlekua', en: 'The curiosity bench' }[lang], sublabel: { es: 'Siéntate y Kimu te cuenta una', eu: 'Eseri eta Kimuk bat kontatuko dizu', en: 'Sit down and Kimu tells you one' }[lang] };
  if (target.type === 'toy') return { ...target, label: toyNames[target.payload as ToyId][lang], sublabel: toyHints[target.payload as ToyId][lang] };
  if (target.type === 'time') return { ...target, label: translator(lang)('La máquina del tiempo', 'Denboraren makina', 'The time machine'), sublabel: translator(lang)('Viaja al pasado con Eneritz', 'Bidaiatu iraganera Eneritzekin', 'Travel to the past with Eneritz') };
  if (target.id === 'valley_heli') return {
    ...target, label: translator(lang)('Subir al helicóptero', 'Helikopterora igo', 'Get in the helicopter'),
    sublabel: translator(lang)('Vuela y déjalo donde quieras', 'Hegan egin eta utzi nahi duzun lekuan', 'Fly it and leave it anywhere'),
  };
  if (target.id === 'valley_helipad') return {
    ...target, label: translator(lang)('Llamar al helicóptero', 'Helikopteroari deitu', 'Call the helicopter'),
    sublabel: translator(lang)('Kimu lo trae por control remoto', 'Kimuk urrutiko agintez dakar', 'Kimu flies it here by remote'),
  };
  if (target.type === 'flight') return { ...target, label: translator(lang)('Volar a Haizealde', 'Haizealdera hegan', 'Fly to Haizealde'), sublabel: translator(lang)('Avión, pueblos, coche y recados', 'Hegazkina, herriak, autoa eta mandatuak', 'A plane, villages, a car and errands') };
  if (target.type === 'lamps') return { ...target, label: translator(lang)('Tus luces', 'Zure argiak', 'Your lights'), sublabel: translator(lang)('Lo que has aprendido', 'Ikasi duzuna', 'What you have learnt') };
  if (target.type === 'quarter') {
    const [id, i] = target.payload!.split(':');
    return { ...target, label: standName(id as QuarterId, +i)[lang] };
  }
  if (lang === 'es') return target;
  if (target.type === 'workbench') {
    return {
      ...target,
      label: lang === 'eu' ? '3D laborategia' : '3D lab',
      sublabel: lang === 'eu' ? 'Aurreikusi eta esperimentatu' : 'Predict and experiment',
    };
  }
  if (target.type === 'beacon') {
    return {
      ...target,
      label: lang === 'eu' ? 'Itsasargiko kutxa' : 'Lighthouse chest',
      sublabel: lang === 'eu' ? 'Misioak eta altxorrak' : 'Missions and treasures',
    };
  }
  if (target.type === 'lantern') {
    return {
      ...target,
      label: storyFor(target.payload as WorldId, lang).title,
      sublabel: festivalName(lang),
    };
  }
  if (target.type === 'chest') {
    const chest = TREASURE_CHESTS.find((c) => c.id === target.id);
    if (chest) {
      return {
        ...target,
        label: lang === 'eu' ? `Ireki: ${chest.label.eu}` : `Open ${chest.label.en}`,
        sublabel:
          lang === 'eu'
            ? `Altxor kutxa · +${chest.coins} txanpon · +${chest.xp} XP`
            : `Treasure chest · +${chest.coins} coins · +${chest.xp} XP`,
      };
    }
  }
  const override = LOCALIZED_TARGETS[target.id]?.[lang];
  if (!override) return target;
  return {
    ...target,
    label: override.label,
    sublabel: override.sublabel ?? target.sublabel,
  };
}

/** Doors, people and things of the valley, so that nothing lands on top of them. */
export const STATIC_SPOTS = STATIC_INTERACTABLES.filter((t) => t.scene === 'exterior' && !t.id.startsWith('valley_heli')).map((t) => t.position);

export class InteractionSystem {
  static getInteractablesForScene(scene: SceneId): InteractableTarget[] {
    return STATIC_INTERACTABLES.filter((target) => target.scene === scene);
  }

  static findNearest(
    scene: SceneId,
    playerX: number,
    playerZ: number,
    kimuPosition: { x: number; y: number; z: number },
    npcPositions?: Record<string, { x: number; y: number; z: number }>,
    playerY = 0,
    heli: { x: number; y: number; z: number; to?: unknown } = { x: helipad.x, y: 0, z: helipad.z }
  ): InteractableTarget | null {
    let best: InteractableTarget | null = null;
    let bestDistSq = Infinity;

    for (let i = 0; i < STATIC_INTERACTABLES.length; i++) {
      const target = STATIC_INTERACTABLES[i];
      if (target.scene !== scene) continue;
      let tx = target.position[0];
      let ty = target.position[1];
      let tz = target.position[2];
      if (target.type === 'npc' && target.payload && npcPositions?.[target.payload]) {
        const live = npcPositions[target.payload];
        tx = live.x;
        ty = live.y;
        tz = live.z;
      }
      if (target.id === 'valley_heli') {
        // Nobody gets in while it is landing by itself.
        if (heli.to || Math.abs(playerY - heli.y) >= 1.5) continue;
        tx = heli.x;
        ty = heli.y;
        tz = heli.z;
      }
      if (target.id === 'valley_helipad' && (heli.to || Math.abs(playerY) >= 1.5 || Math.hypot(heli.x - tx, heli.z - tz) < 6)) continue;
      if (Math.abs(playerY - ty) > 9) continue;
      const dx = playerX - tx;
      const dz = playerZ - tz;
      const distSq = dx * dx + dz * dz;
      const effectiveRadius = target.type === 'npc' ? Math.max(target.radius, 3.9) : target.radius;
      if (distSq <= effectiveRadius * effectiveRadius && distSq < bestDistSq) {
        best =
          tx === target.position[0] && tz === target.position[2]
            ? target
            : { ...target, position: [tx, ty, tz] };
        bestDistSq = distSq;
      }
    }

    if (!best) {
      const kdx = playerX - kimuPosition.x;
      const kdz = playerZ - kimuPosition.z;
      const kDistSq = kdx * kdx + kdz * kdz;
      if (kDistSq <= 4.8 * 4.8) {
        best = {
          id: 'talk_kimu',
          scene,
          type: 'kimu',
          label: 'Hablar con Kimu',
          sublabel: 'Compañero guía de IkasiGune',
          position: [kimuPosition.x, kimuPosition.y, kimuPosition.z],
          radius: 4.8,
          payload: 'kimu',
        };
      }
    }

    return best;
  }
}
