import { DistrictId, SchoolDefinition } from '../types/world';
import { arena, home, park, places, type PlaceId } from '../world/villagePlan';

/** Arches take their position, door and return point from the plan. */
const arch = (id: PlaceId): Pick<SchoolDefinition, 'position' | 'doorPosition' | 'exteriorReturnPosition'> => ({
  position: [places[id].x, 0, places[id].z],
  doorPosition: places[id].door,
  exteriorReturnPosition: places[id].back,
});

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
      'El corazón verde de IkasiGune World, con su fuente, la tienda y ocho senderos de colores que llevan a cada barrio.',
    kimuIntro:
      'Ongi etorri a Kimu Plaza. Cada sendero tiene el color del mundo al que lleva. ¡Elige uno y síguelo!',
    hasInterior: false,
  },
  ku: {
    id: 'ku',
    name: 'Portal Ku — Archipiélago Geométrico',
    subtitle: 'Mundo de Matemáticas',
    category: 'academy',
    accentColor: '#2b82d9',
    ...arch('ku'),
    interiorSceneId: 'ku',
    discoveryRadius: 13,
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
    ...arch('doinu'),
    interiorSceneId: 'doinu',
    discoveryRadius: 13,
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
    ...arch('bira'),
    interiorSceneId: 'bira',
    discoveryRadius: 13,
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
    position: [park.x, 0, park.z],
    exteriorReturnPosition: [-68, 0, -21],
    discoveryRadius: 10,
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
    ...arch('zientzia'),
    interiorSceneId: 'zientzia',
    discoveryRadius: 13,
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
    ...arch('natura'),
    interiorSceneId: 'natura',
    discoveryRadius: 13,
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
    ...arch('historia'),
    interiorSceneId: 'historia',
    discoveryRadius: 13,
    description:
      'Arco clásico al sur del valle que abre la Ciudadela del Tiempo: Prehistoria, Antigüedad, Edad Media, Edad Moderna y Edad Contemporánea.',
    kimuIntro:
      '¡Has encontrado el Portal de Historia! Crúzalo para viajar a la Ciudadela del Tiempo junto a Hipatia de Alejandría.',
    activityId: 'historia',
    hasInterior: true,
  },
  french: { id: 'french', name: 'Place des Amis', subtitle: 'Parle avec Colette', category: 'academy', accentColor: '#3f6fe0', ...arch('french'), interiorSceneId: 'french', discoveryRadius: 7, description: 'Aprende francés en el café, el metro y el mercado.', kimuIntro: 'Colette te espera en la plaza francesa.', hasInterior: true },
  english:{id:'english',name:'English Harbour',subtitle:'Speak with Pip',category:'academy',accentColor:'#ff7049',...arch('english'),interiorSceneId:'english',discoveryRadius:7,description:'Aprende inglés hablando con Pip en el puerto.',kimuIntro:'Pip te espera en el puerto de Inglés.',hasInterior:true},
  arte: {
    id: 'arte',
    name: 'Galería del Puente',
    subtitle: 'Luz y composición',
    category: 'academy',
    accentColor: '#f34e91',
    ...arch('arte'),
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
    ...arch('arcade'),
    interiorSceneId: 'arcade',
    discoveryRadius: 9,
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
    position: [0, 0, arena.z],
    exteriorReturnPosition: [0, 0, -79.5],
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
    position: [home.x, 0, home.z],
    doorPosition: home.door,
    exteriorReturnPosition: home.back,
    interiorSceneId: 'etxea',
    discoveryRadius: 10,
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
