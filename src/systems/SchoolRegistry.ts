import { DistrictId, SchoolDefinition } from '../types/world';

/**
 * SchoolRegistry: Central data-driven registry for all spaces, academies,
 * fun parks, and expansion districts in IkasiGune World.
 */
export const SCHOOL_REGISTRY: Record<DistrictId, SchoolDefinition> = {
  kimu_plaza: {
    id: 'kimu_plaza',
    name: 'Kimu Plaza',
    subtitle: 'Plaza Central y Plaza Sonora',
    category: 'plaza',
    accentColor: '#2ea873',
    position: [0, 0, 0],
    exteriorReturnPosition: [0, 0, 8.5],
    discoveryRadius: 16,
    description:
      'El corazón verde de IkasiGune World, con su fuente central, jardines, piedras musicales interactivas y caminos a todas las academias.',
    kimuIntro:
      'Ongi etorri a Kimu Plaza. Prueba a caminar sobre las piedras musicales del lado oeste o sigue los senderos hacia las academias.',
    hasInterior: false,
  },
  ku: {
    id: 'ku',
    name: 'Portal Ku — Archipiélago Geométrico',
    subtitle: 'Mundo de Matemáticas',
    category: 'academy',
    accentColor: '#2b82d9',
    position: [-28, 0, -22],
    doorPosition: [-26.5, 0, -20.5],
    exteriorReturnPosition: [-23.5, 0, -17.5],
    interiorSceneId: 'ku',
    discoveryRadius: 19,
    description:
      'Portal dimensional hacia un archipiélago flotante de geometría pura con retos de puentes, torre de cálculo y mates reales.',
    kimuIntro:
      '¡Has encontrado el Portal de Ku! Atraviésalo para viajar al Archipiélago Geométrico de las Matemáticas.',
    activityId: 'ku',
    hasInterior: true,
  },
  doinu: {
    id: 'doinu',
    name: 'Portal Doinu — Islas Sinfónicas',
    subtitle: 'Mundo de Música',
    category: 'academy',
    accentColor: '#d97b2b',
    position: [26, 0, -22],
    doorPosition: [24.5, 0, -20.5],
    exteriorReturnPosition: [21.5, 0, -17.5],
    interiorSceneId: 'doinu',
    discoveryRadius: 19,
    description:
      'Portal armónico hacia un anfiteatro dorado sobre las nubes con piano gigante, partituras vivas y juegos de oído musical.',
    kimuIntro:
      '¡Este es el Portal de Doinu! Crúzalo para viajar a las Islas Sinfónicas donde la música cobra vida.',
    activityId: 'doinu',
    hasInterior: true,
  },
  bira: {
    id: 'bira',
    name: 'Portal Bira — Bosque de las Leyendas',
    subtitle: 'Mundo de Euskera y Mitología',
    category: 'academy',
    accentColor: '#369964',
    position: [-26, 0, 24],
    doorPosition: [-24.5, 0, 22.5],
    exteriorReturnPosition: [-21.5, 0, 19.5],
    interiorSceneId: 'bira',
    discoveryRadius: 19,
    description:
      'Crómlech mágico que abre el paso al bosque encantado vasco con mitología interactiva, memoria mágica y taller de euskera.',
    kimuIntro:
      '¡Has descubierto el Portal de Bira! Crúzalo para adentrarte en el Bosque de las Leyendas del Euskera.',
    activityId: 'bira',
    hasInterior: true,
  },
  jolas_parkea: {
    id: 'jolas_parkea',
    name: 'Jolas Parkea',
    subtitle: 'Parque de Saltos y Plataformas',
    category: 'fun',
    accentColor: '#eab308',
    position: [23, 0, -3],
    exteriorReturnPosition: [18.5, 0, -2.5],
    discoveryRadius: 13,
    description:
      'Zona divertida de trampolines de impulso, plataformas flotantes de madera y estrellas coleccionables sobre el prado.',
    kimuIntro:
      '¡Has encontrado Jolas Parkea! Salta sobre los trampolines brillantes para impulsarte por las plataformas aéreas.',
    hasInterior: false,
  },
  zientzia_gunea: {
    id: 'zientzia_gunea',
    name: 'Portal Zientzia — Observatorio Cósmico',
    subtitle: 'Mundo de Ciencia y Energía',
    category: 'district',
    accentColor: '#1f9aa8',
    position: [63, 0, 0],
    doorPosition: [60.8, 0, 0],
    exteriorReturnPosition: [56.8, 0, 0],
    interiorSceneId: 'zientzia',
    discoveryRadius: 18,
    description:
      'Portal cuántico al otro lado del puente que te teletransporta a una estación espacial con auroras, planetas y laboratorios vivos.',
    kimuIntro:
      '¡Llegaste al Portal de Zientzia! Crúzalo para viajar al Observatorio Cósmico de Ciencia y Energía Limpia.',
    activityId: 'zientzia',
    hasInterior: true,
  },
  natura: {
    id: 'natura',
    name: 'Portal Natura — Valle de la Biosfera',
    subtitle: 'Mundo de Naturaleza y Ecosistemas',
    category: 'academy',
    accentColor: '#10b981',
    position: [0, 0, 32],
    doorPosition: [0, 0, 29.8],
    exteriorReturnPosition: [0, 0, 25.8],
    interiorSceneId: 'natura',
    discoveryRadius: 18,
    description:
      'Portal vivo al sur de la plaza que abre un santuario natural con fotosíntesis, ciclo del agua, cadenas tróficas y fauna.',
    kimuIntro:
      '¡Has descubierto el Portal de Natura! Atraviésalo para viajar al Valle de la Biosfera y explorar los secretos de la naturaleza.',
    activityId: 'natura',
    hasInterior: true,
  },
  historia: {
    id: 'historia',
    name: 'Portal Historia — Ciudadela del Tiempo',
    subtitle: 'Mundo de Historia y Civilizaciones',
    category: 'academy',
    accentColor: '#d97706',
    position: [0, 0, 56],
    doorPosition: [0, 0, 53.8],
    exteriorReturnPosition: [0, 0, 49.8],
    interiorSceneId: 'historia',
    discoveryRadius: 17,
    description:
      'Arco clásico al sur del valle que abre la Ciudadela del Tiempo: Prehistoria, Antigüedad, Edad Media, Edad Moderna y Edad Contemporánea.',
    kimuIntro:
      '¡Has encontrado el Portal de Historia! Crúzalo para viajar a la Ciudadela del Tiempo junto a Hipatia de Alejandría.',
    activityId: 'historia',
    hasInterior: true,
  },
  english:{id:'english',name:'English Harbour',subtitle:'Speak with Pip',category:'academy',accentColor:'#ff7049',position:[0,0,-22],doorPosition:[0,0,-19.8],exteriorReturnPosition:[0,0,-16.3],interiorSceneId:'english',discoveryRadius:7,description:'Aprende inglés hablando con Pip en el puerto.',kimuIntro:'Pip te espera en el puerto de Inglés.',hasInterior:true},
  arte: {
    id: 'arte',
    name: 'Galería del Puente',
    subtitle: 'Luz y composición',
    category: 'academy',
    accentColor: '#f34e91',
    position: [20, 0, 0],
    doorPosition: [17.8, 0, 0],
    exteriorReturnPosition: [14.5, 0, 0],
    interiorSceneId: 'arte',
    discoveryRadius: 8,
    description: 'Crea y expón vidrieras en el taller de Margo.',
    kimuIntro: '¡El portal rosa lleva a la galería del puente!',
    hasInterior: true,
  },
  arcade: {
    id: 'arcade',
    name: 'Portal Arcade — Salón Neo-Retro',
    subtitle: 'Juegos Arcade Educativos',
    category: 'fun',
    accentColor: '#e879f9',
    position: [-36, 0, 0],
    doorPosition: [-33.8, 0, 0],
    exteriorReturnPosition: [-29.8, 0, 0],
    interiorSceneId: 'arcade',
    discoveryRadius: 11.5,
    description:
      'Mundo neo-retro con 6 cabinas arcade jugables en tiempo real dedicadas a Matemáticas, Música, Euskera, Ciencia, Naturaleza e Historia.',
    kimuIntro:
      '¡Al oeste tras la Plaza Sonora brilla el Portal Arcade! Crúzalo para jugar a 6 cabinas arcade educativas y ganar monedas.',
    hasInterior: true,
  },
  ikasigune_arena: {
    id: 'ikasigune_arena',
    name: 'IkasiGune Arena',
    subtitle: 'Estadio y Circuito de Anillos',
    category: 'arena',
    accentColor: '#c9564a',
    position: [0, 0, -52],
    exteriorReturnPosition: [0, 0, -33.5],
    discoveryRadius: 20,
    description:
      'Estadio abierto de piedra y madera donde puedes lanzar la Carrera de Anillos contrarreloj y batir tu propio récord.',
    kimuIntro:
      '¡Estás en IkasiGune Arena! Activa el tótem central para competir en el circuito contrarreloj de anillos luminosos.',
    hasInterior: false,
  },
  nire_etxea: {
    id: 'nire_etxea',
    name: 'Nire Etxea',
    subtitle: 'Tu Casa y Sala de Trofeos',
    category: 'home',
    accentColor: '#b8834b',
    position: [24, 0, 26],
    doorPosition: [24, 0, 20.8],
    exteriorReturnPosition: [24, 0, 18.2],
    interiorSceneId: 'etxea',
    discoveryRadius: 14,
    description:
      'Tu refugio de piedra y madera en el valle donde se exhiben en 3D tus trofeos, insignias y estrellas.',
    kimuIntro:
      'Esta es Nire Etxea, tu casa en IkasiGune. Entra cuando quieras para admirar tus trofeos y colección.',
    hasInterior: true,
  },
};

export const ALL_DISTRICTS: SchoolDefinition[] = Object.values(SCHOOL_REGISTRY);

export const ACADEMY_IDS: ('ku' | 'doinu' | 'bira')[] = ['ku', 'doinu', 'bira'];

export function getSchoolById(id: DistrictId): SchoolDefinition {
  return SCHOOL_REGISTRY[id];
}
