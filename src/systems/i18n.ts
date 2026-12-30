import { AcademyId, AppLanguage, DistrictId, SceneId } from '../types/world';

export const LANGUAGE_META: Record<AppLanguage, { code: string; nativeName: string }> = {
  es: { code: 'ES', nativeName: 'Español' },
  eu: { code: 'EU', nativeName: 'Euskara' },
  en: { code: 'EN', nativeName: 'English' },
};

export const LANGUAGE_ORDER: AppLanguage[] = ['es', 'eu', 'en'];

export function nextLanguage(current: AppLanguage): AppLanguage {
  const idx = LANGUAGE_ORDER.indexOf(current);
  return LANGUAGE_ORDER[(idx + 1) % LANGUAGE_ORDER.length];
}

export interface UiCopy {
  // HUD & Zones
  levelPrefix: string;
  missionLabel: string;
  completedShort: string;
  hideHud: string;
  showHud: string;
  // Dock
  dockMissions: string;
  dockBlitz: string;
  dockLearn: string;
  dockStyle: string;
  dockShop: string;
  dockStories: string;
  dockMap: string;
  dockHover: string;
  dockSky: string;
  dockPause: string;
  dockHide: string;
  // Sky labels
  skyMorning: string;
  skySunset: string;
  skyNight: string;
  // Interact & Dialogue
  clickOrPressE: string;
  continueBtn: string;
  // Arena Race
  arenaRaceTitle: string;
  arenaRings: string;
  // Minimap
  valleyLabel: string;
  // Mobile
  mobileRun: string;
  mobileJump: string;
  // Menus tabs
  menuMissions: string;
  menuProgress: string;
  menuStyle: string;
  menuShop: string;
  menuMap: string;
  menuSettings: string;
  // Menus content
  menuTitleMissions: string;
  menuTitleProgress: string;
  menuTitleStyle: string;
  menuTitleMap: string;
  menuTitleSettings: string;
  menuSubtitleMissions: string;
  menuSubtitleProgress: string;
  menuSubtitleStyle: string;
  menuSubtitleMap: string;
  menuSubtitleSettings: string;
  activeMissionTag: string;
  completedMissionTag: string;
  availableMissionTag: string;
  missionDone: string;
  missionActive: string;
  pauseMission: string;
  resumeMission: string;
  activateMission: string;
  pauseMissionNotice: string;
  // Progress tab
  levelExplorerLabel: string;
  academiesLabel: string;
  starsLabel: string;
  badgesLabel: string;
  earnedBadgesTitle: string;
  academyProgressTitle: string;
  completedStatus: string;
  pendingStatus: string;
  bestScore: string;
  attempts: string;
  inventoryTitle: string;
  emptyInventory: string;
  // Style tab
  avatarStyleTitle: string;
  avatarStyleDesc: string;
  jacketColor: string;
  backpackColor: string;
  companionTitle: string;
  homeThemeTitle: string;
  homeThemeDesc: string;
  hoverboardTitle: string;
  hoverboardDesc: string;
  hoverboardOn: string;
  hoverboardOff: string;
  // Map tab
  mapIntro: string;
  quickBlitzTitle: string;
  quickBlitzDesc: string;
  openBlitzBtn: string;
  discoveredLabel: string;
  toDiscoverLabel: string;
  goBtn: string;
  // Settings tab
  languageTitle: string;
  languageDesc: string;
  skyTitle: string;
  skyDesc: string;
  graphicsTitle: string;
  graphicsDesc: string;
  qualityLow: string;
  qualityMedium: string;
  qualityHigh: string;
  qualityLowDesc: string;
  qualityMediumDesc: string;
  qualityHighDesc: string;
  audioTitle: string;
  soundEffects: string;
  volume: string;
  controlsTitle: string;
  controlsMove: string;
  controlsCamera: string;
  controlsJumpSprint: string;
  controlsInteract: string;
  controlsMenus: string;
  safeRespawnBtn: string;
  resetProgressBtn: string;
  resetConfirmText: string;
  resetCancel: string;
  resetConfirm: string;
  // Pause
  pauseTitle: string;
  pauseSubtitle: string;
  resumeGame: string;
  openMap: string;
  openSettings: string;
  safeRespawnPlaza: string;
  // Shared modal actions
  closeLabel: string;
  backToWorld: string;
  backToValley: string;
  playAgain: string;
  nextBtn: string;
  checkBtn: string;
  clearBtn: string;
  hintBtn: string;
  roundLabel: string;
  streakLabel: string;
  phaseLabel: string;
  // Explainers modal
  explainerSubtitle: string;
  explainerDoneTitle: string;
  explainerDoneBody: string;
  explainerMarkDone: string;
  explainerOpenChallenge: string;
  // Daily Blitz
  blitzTitle: string;
  blitzSubtitle: string;
  blitzQuestion: string;
  blitzExact: string;
  blitzReview: string;
  blitzNextQuestion: string;
  blitzSeeResult: string;
  blitzCompletedTitle: string;
  blitzPlayAnother: string;
  blitzXpEarned: string;
  // Mini-game modal
  minigameTag: string;
  minigameCompletedTitle: string;
  minigameAttempts: string;
  minigamePairs: string;
  minigameListenAgain: string;
  // WebGL fallback
  webglLostTitle: string;
  webglLostBody: string;
  webglRetry: string;
  // Kimu & World toasts
  kimuWelcome: string;
  kimuReturnPlaza: string;
  kimuHoverOn: string;
  kimuHoverOff: string;
  kimuRespawn: string;
  kimuReset: string;
  kimuQuestPaused: string;
  kimuQuestResumed: string;
  kimuNewQuestPrefix: string;
  kimuEnterPortalPrefix: string;
  kimuStarCollected: string;
  kimuAllStars: string;
  kimuArenaStart: string;
  kimuArenaFinish: string;
  kimuBlitzGood: string;
  kimuBlitzTry: string;
  kimuExplainerXp: string;
  kimuHomeWelcome: string;
  // Celebrations
  celebLevelUpSub: string;
  celebLevelUpTitle: string;
  celebMissionSub: string;
  celebBadgeSub: string;
  celebRewardPrefix: string;
}

const UI_COPY: Record<AppLanguage, UiCopy> = {
  es: {
    levelPrefix: 'Nv.',
    missionLabel: 'Misión',
    completedShort: 'Completada',
    hideHud: 'Ocultar HUD',
    showHud: 'Mostrar HUD',
    dockMissions: 'Misiones',
    dockBlitz: 'Reto',
    dockLearn: 'Aprender',
    dockStyle: 'Vestidor',
    dockShop: 'Tienda',
    dockStories: 'Historias',
    dockMap: 'Mapa',
    dockHover: 'Patinete',
    dockSky: 'Luz',
    dockPause: 'Pausa',
    dockHide: 'Ocultar',
    skyMorning: 'Mañana',
    skySunset: 'Atardecer',
    skyNight: 'Estrellas',
    clickOrPressE: 'Haz clic o pulsa',
    continueBtn: 'Continuar',
    arenaRaceTitle: 'Carrera del Arena',
    arenaRings: 'Aros',
    valleyLabel: 'Valle IkasiGune',
    mobileRun: 'Correr',
    mobileJump: 'Saltar',
    menuMissions: 'Misiones',
    menuProgress: 'Progreso',
    menuStyle: 'Estilo y Casa',
    menuShop: 'Tienda',
    menuMap: 'Mapa',
    menuSettings: 'Ajustes',
    menuTitleMissions: 'Diario de Misiones',
    menuTitleProgress: 'Insignias y Progreso Educativo',
    menuTitleStyle: 'Personalización y Casa',
    menuTitleMap: 'Acceso Rápido por Mundos',
    menuTitleSettings: 'Idioma, Gráficos y Controles',
    menuSubtitleMissions: 'Elige una misión o explora los 8 mundos a tu ritmo.',
    menuSubtitleProgress: 'Tu avance pedagógico, XP y recompensas de exploración.',
    menuSubtitleStyle: 'Cambia el aspecto de tu avatar, tu compañero y Nire Etxea.',
    menuSubtitleMap: 'Viaja al instante a cualquier portal o espacio del valle.',
    menuSubtitleSettings: 'Idioma de la app, iluminación, rendimiento y sonido.',
    activeMissionTag: 'Activa',
    completedMissionTag: 'Completada',
    availableMissionTag: 'Disponible',
    missionDone: 'Completada',
    missionActive: 'Misión activa',
    pauseMission: 'Pausar misión',
    resumeMission: 'Reanudar misión',
    activateMission: 'Activar misión',
    pauseMissionNotice:
      'Misión pausada temporalmente: puedes explorar el valle y los 8 mundos libremente.',
    levelExplorerLabel: 'Nivel explorador',
    academiesLabel: 'Mundos superados',
    starsLabel: 'Estrellas',
    badgesLabel: 'Insignias',
    earnedBadgesTitle: 'Insignias conseguidas',
    academyProgressTitle: 'Progreso por mundo',
    completedStatus: 'Completada',
    pendingStatus: 'Pendiente',
    bestScore: 'Mejor puntuación',
    attempts: 'Intentos',
    inventoryTitle: 'Mochila y Trofeos',
    emptyInventory: 'Completa desafíos en los portales para ganar trofeos y herramientas.',
    avatarStyleTitle: 'Aspecto del explorador',
    avatarStyleDesc: 'Personaliza tu chaqueta y mochila en tiempo real en 3D.',
    jacketColor: 'Color de chaqueta',
    backpackColor: 'Color de mochila',
    companionTitle: 'Estilo de Kimu',
    homeThemeTitle: 'Decoración de Nire Etxea',
    homeThemeDesc: 'Cambia la luz y los acabados de tu casa personal.',
    hoverboardTitle: 'Aeropatín IkasiGune',
    hoverboardDesc: 'Actívalo para deslizarte rápido por caminos y portales.',
    hoverboardOn: 'Aeropatín activado',
    hoverboardOff: 'Activar aeropatín',
    mapIntro: 'Pulsa «Ir» para teletransportarte al instante frente a cualquier portal o zona.',
    quickBlitzTitle: 'Desafío Relámpago de Estudio',
    quickBlitzDesc: 'Cinco pruebas diarias adaptadas a lo que necesitas repasar.',
    openBlitzBtn: 'Jugar ahora',
    discoveredLabel: 'Descubierto',
    toDiscoverLabel: 'Por descubrir',
    goBtn: 'Ir',
    languageTitle: 'Idioma de la aplicación',
    languageDesc: 'Cambia al instante todos los menús, carteles 3D, misiones, guías y juegos.',
    skyTitle: 'Iluminación del valle',
    skyDesc: 'Elige entre mañana soleada, atardecer dorado o cielo estrellado.',
    graphicsTitle: 'Calidad gráfica',
    graphicsDesc: 'Ajusta el rendimiento para ordenador, tablet o móvil.',
    qualityLow: 'Bajo',
    qualityMedium: 'Medio',
    qualityHigh: 'Alto',
    qualityLowDesc: 'Máxima fluidez en tablets y móviles',
    qualityMediumDesc: 'Equilibrio entre detalle y fluidez',
    qualityHighDesc: 'Sombras suaves y vegetación completa',
    audioTitle: 'Audio y música',
    soundEffects: 'Efectos de sonido y notas',
    volume: 'Volumen',
    controlsTitle: 'Controles',
    controlsMove: 'Moverse: WASD o Flechas',
    controlsCamera: 'Cámara: Arrastrar ratón + rueda zoom · Centrar: C',
    controlsJumpSprint: 'Saltar: Espacio · Correr: Shift · Patinete: V · Gestos: G',
    controlsInteract: 'Interactuar / Entrar al portal: E o clic',
    controlsMenus: 'Volver a plaza: R · Pausa: Esc',
    safeRespawnBtn: 'Respawn seguro en Kimu Plaza',
    resetProgressBtn: 'Reiniciar todo el progreso',
    resetConfirmText: '¿Seguro que quieres borrar tus insignias, XP y progreso local?',
    resetCancel: 'Cancelar',
    resetConfirm: 'Sí, reiniciar',
    pauseTitle: 'Juego en pausa',
    pauseSubtitle: 'IkasiGune World · Ciudad Educativa 3D',
    resumeGame: 'Continuar aventura',
    openMap: 'Mapa y portales',
    openSettings: 'Idioma y ajustes',
    safeRespawnPlaza: 'Volver a Kimu Plaza',
    closeLabel: 'Cerrar',
    backToWorld: 'Volver al mundo 3D',
    backToValley: 'Volver al valle',
    playAgain: 'Jugar otra vez',
    nextBtn: 'Siguiente',
    checkBtn: 'Comprobar',
    clearBtn: 'Limpiar',
    hintBtn: 'Pista de Kimu',
    roundLabel: 'Ronda',
    streakLabel: 'Racha',
    phaseLabel: 'Fase',
    explainerSubtitle: 'Máquina Interactiva · Aprende experimentando',
    explainerDoneTitle: '¡Lección explorada!',
    explainerDoneBody: 'Has descubierto cómo funciona en la vida real (+55 XP).',
    explainerMarkDone: '¡Entendido! (+55 XP)',
    explainerOpenChallenge: 'Ir al reto práctico',
    blitzTitle: 'Desafío Relámpago de Estudio',
    blitzSubtitle: '5 preguntas mixtas · Mates, Música, Euskera, Ciencia, Natura e Historia',
    blitzQuestion: 'Pregunta',
    blitzExact: '¡Exacto!',
    blitzReview: 'Repaso:',
    blitzNextQuestion: 'Siguiente pregunta',
    blitzSeeResult: 'Ver resultado',
    blitzCompletedTitle: '¡Desafío Relámpago completado!',
    blitzPlayAnother: 'Jugar otra ronda',
    blitzXpEarned: 'XP ganados',
    minigameTag: 'Minijuego del Mundo',
    minigameCompletedTitle: '¡Minijuego completado!',
    minigameAttempts: 'Intentos',
    minigamePairs: 'parejas',
    minigameListenAgain: 'Escuchar de nuevo',
    webglLostTitle: 'Contexto gráfico 3D pausado',
    webglLostBody: 'El navegador pausó el motor WebGL. Pulsa para restaurar el mundo.',
    webglRetry: 'Restaurar mundo 3D',
    kimuWelcome:
      '¡Kaixo! Bienvenido a IkasiGune World. Explora los 8 mundos del valle: Matemáticas, Música, Euskera, Ciencia, Naturaleza, Historia, Arte e Inglés.',
    kimuReturnPlaza: 'Has regresado al Valle de IkasiGune.',
    kimuHoverOn: '¡Aeropatín activado! Deslízate a toda velocidad por el valle.',
    kimuHoverOff: 'Aeropatín guardado en la mochila.',
    kimuRespawn: '¡De vuelta en Kimu Plaza sano y salvo!',
    kimuReset: 'Progreso reiniciado. ¡Una nueva aventura comienza en Kimu Plaza!',
    kimuQuestPaused: 'Misión en pausa. ¡Explora el valle y los 8 mundos a tu aire!',
    kimuQuestResumed: '¡Misión reanudada! Sigue el faro dorado en el cielo.',
    kimuNewQuestPrefix: 'Nueva misión activa:',
    kimuEnterPortalPrefix: '¡Viajando al mundo',
    kimuStarCollected: '¡Estrella del valle conseguida! (+20 XP)',
    kimuAllStars: '¡Increíble! Has reunido todas las estrellas del valle (+100 XP).',
    kimuArenaStart: '¡Empieza la Carrera de Aros! Atraviesa los 8 anillos luminosos.',
    kimuArenaFinish: '¡Carrera completada! Has ganado la insignia Corredor del Arena.',
    kimuBlitzGood: '¡Genial! Gran dominio en el Desafío Relámpago.',
    kimuBlitzTry: '¡Buen repaso! Cada ronda te hace más fuerte.',
    kimuExplainerXp: '¡Fantástico! Has aprendido explorando la máquina interactiva (+55 XP).',
    kimuHomeWelcome: 'Bienvenido a Nire Etxea. Aquí lucen todos tus trofeos del valle.',
    celebLevelUpSub: '¡Nuevo nivel de explorador!',
    celebLevelUpTitle: 'Nivel alcanzado',
    celebMissionSub: '¡Misión completada!',
    celebBadgeSub: '¡Nueva insignia desbloqueada!',
    celebRewardPrefix: 'Recompensa',
  },

  eu: {
    levelPrefix: 'M.',
    missionLabel: 'Misioa',
    completedShort: 'Osatuta',
    hideHud: 'Ezkutatu HUD',
    showHud: 'Erakutsi HUD',
    dockMissions: 'Misioak',
    dockBlitz: 'Erronka',
    dockLearn: 'Ikasi',
    dockStyle: 'Aldagela',
    dockShop: 'Denda',
    dockStories: 'Istorioak',
    dockMap: 'Mapa',
    dockHover: 'Patinetea',
    dockSky: 'Argia',
    dockPause: 'Pausa',
    dockHide: 'Ezkutatu',
    skyMorning: 'Goiza',
    skySunset: 'Ilunabarra',
    skyNight: 'Izarrak',
    clickOrPressE: 'Egin klik edo sakatu',
    continueBtn: 'Jarraitu',
    arenaRaceTitle: 'Arenako Lasterketa',
    arenaRings: 'Eraztunak',
    valleyLabel: 'IkasiGune Harana',
    mobileRun: 'Korrika',
    mobileJump: 'Salto',
    menuMissions: 'Misioak',
    menuProgress: 'Aurrerapena',
    menuStyle: 'Estiloa eta Etxea',
    menuShop: 'Denda',
    menuMap: 'Mapa',
    menuSettings: 'Ezarpenak',
    menuTitleMissions: 'Misioen Egunkaria',
    menuTitleProgress: 'Dominak eta Ikaskuntza',
    menuTitleStyle: 'Pertsonalizazioa eta Etxea',
    menuTitleMap: 'Mundu Guztietarako Sarbidea',
    menuTitleSettings: 'Hizkuntza, Grafikoak eta Kontrolak',
    menuSubtitleMissions: 'Aukeratu misio bat edo esploratu 8 munduak zure erritmoan.',
    menuSubtitleProgress: 'Zure ikaskuntza-aurrerapena, XP eta esplorazio-sariak.',
    menuSubtitleStyle: 'Aldatu zure abatarraren itxura, Kimu laguna eta Nire Etxea.',
    menuSubtitleMap: 'Bidaiatu berehala haraneko edozein atari edo gunetara.',
    menuSubtitleSettings: 'Aplikazioaren hizkuntza, argia, errendimendua eta soinua.',
    activeMissionTag: 'Aktiboa',
    completedMissionTag: 'Osatuta',
    availableMissionTag: 'Eskuragarri',
    missionDone: 'Osatuta',
    missionActive: 'Misio aktiboa',
    pauseMission: 'Pausatu misioa',
    resumeMission: 'Jarraitu misioa',
    activateMission: 'Aktibatu misioa',
    pauseMissionNotice:
      'Misioa aldi baterako pausatuta: harana eta 8 munduak libre esploratu ditzakezu.',
    levelExplorerLabel: 'Esploratzaile maila',
    academiesLabel: 'Osatutako munduak',
    starsLabel: 'Izarrak',
    badgesLabel: 'Dominak',
    earnedBadgesTitle: 'Lortutako dominak',
    academyProgressTitle: 'Munduen aurrerapena',
    completedStatus: 'Osatuta',
    pendingStatus: 'Egiteke',
    bestScore: 'Puntuaziorik onena',
    attempts: 'Saiakerak',
    inventoryTitle: 'Motxila eta Garaikurrak',
    emptyInventory: 'Osatu atarietako erronkak garaikurrak eta tresnak irabazteko.',
    avatarStyleTitle: 'Esploratzailearen itxura',
    avatarStyleDesc: 'Pertsonalizatu zure jaka eta motxila denbora errealean 3Dn.',
    jacketColor: 'Jakaren kolorea',
    backpackColor: 'Motxilaren kolorea',
    companionTitle: 'Kimuren estiloa',
    homeThemeTitle: 'Nire Etxeko dekorazioa',
    homeThemeDesc: 'Aldatu zure etxe pertsonaleko argia eta estiloa.',
    hoverboardTitle: 'IkasiGune Aeropatinetea',
    hoverboardDesc: 'Aktibatu bideetatik eta atarietatik azkar irristatzeko.',
    hoverboardOn: 'Aeropatinetea aktibatuta',
    hoverboardOff: 'Aktibatu aeropatinetea',
    mapIntro: 'Sakatu «Joan» edozein atari edo gunera berehala joateko.',
    quickBlitzTitle: 'Ikasketa Erronka Azkarra',
    quickBlitzDesc: 'Egunero bost proba, berrikusi behar duzuna lantzeko.',
    openBlitzBtn: 'Jokatu orain',
    discoveredLabel: 'Aurkitua',
    toDiscoverLabel: 'Aurkitzeko',
    goBtn: 'Joan',
    languageTitle: 'Aplikazioaren hizkuntza',
    languageDesc: 'Aldatu berehala menu, 3D kartel, misio, gida eta joko guztiak.',
    skyTitle: 'Haranaren argiztapena',
    skyDesc: 'Aukeratu goiz eguzkitsua, urrezko ilunabarra edo zeru izartsua.',
    graphicsTitle: 'Kalitate grafikoa',
    graphicsDesc: 'Doitu errendimendua ordenagailu, tablet edo mugikorrerako.',
    qualityLow: 'Baxua',
    qualityMedium: 'Ertaina',
    qualityHigh: 'Altua',
    qualityLowDesc: 'Arintasun handiena tablet eta mugikorretan',
    qualityMediumDesc: 'Xehetasunaren eta arintasunaren arteko oreka',
    qualityHighDesc: 'Itzal leunak eta landaretza osoa',
    audioTitle: 'Audioa eta musika',
    soundEffects: 'Soinu-efektuak eta notak',
    volume: 'Bolumena',
    controlsTitle: 'Kontrolak',
    controlsMove: 'Mugitu: WASD edo Geziak',
    controlsCamera: 'Kamera: Arrastatu sagua + gurpila zoom · Zentratu: C',
    controlsJumpSprint: 'Salto: Zuriunea · Korrika: Shift · Patinetea: V · Keinuak: G',
    controlsInteract: 'Elkarreragin / Atarian sartu: E edo klik',
    controlsMenus: 'Itzuli plazara: R · Pausa: Esc',
    safeRespawnBtn: 'Itzuli seguru Kimu Plazara',
    resetProgressBtn: 'Berrezarri aurrerapen guztia',
    resetConfirmText: 'Ziur zaude zure dominak, XP eta gordetako aurrerapena ezabatu nahi dituzula?',
    resetCancel: 'Utzi',
    resetConfirm: 'Bai, berrezarri',
    pauseTitle: 'Jokoa pausatuta',
    pauseSubtitle: 'IkasiGune World · 3D Hiri Hezitzailea',
    resumeGame: 'Jarraitu abentura',
    openMap: 'Mapa eta atariak',
    openSettings: 'Hizkuntza eta ezarpenak',
    safeRespawnPlaza: 'Itzuli Kimu Plazara',
    closeLabel: 'Itxi',
    backToWorld: 'Itzuli 3D mundura',
    backToValley: 'Itzuli haranera',
    playAgain: 'Jokatu berriro',
    nextBtn: 'Hurrengoa',
    checkBtn: 'Egiaztatu',
    clearBtn: 'Garbitu',
    hintBtn: 'Kimuren pista',
    roundLabel: 'Txanda',
    streakLabel: 'Bolada',
    phaseLabel: 'Fasea',
    explainerSubtitle: 'Makina Interaktiboa · Ikasi esperimentatuz',
    explainerDoneTitle: 'Ikasgaia esploratuta!',
    explainerDoneBody: 'Benetako bizitzan nola funtzionatzen duen ikasi duzu (+55 XP).',
    explainerMarkDone: 'Ulertuta! (+55 XP)',
    explainerOpenChallenge: 'Joan erronka praktikora',
    blitzTitle: 'Ikasketa Erronka Azkarra',
    blitzSubtitle: '5 galdera nahasi · Matematika, Musika, Euskara, Zientzia, Natura eta Historia',
    blitzQuestion: 'Galdera',
    blitzExact: 'Bikain!',
    blitzReview: 'Berrikuspena:',
    blitzNextQuestion: 'Hurrengo galdera',
    blitzSeeResult: 'Ikusi emaitza',
    blitzCompletedTitle: 'Erronka Azkarra osatuta!',
    blitzPlayAnother: 'Beste txanda bat jokatu',
    blitzXpEarned: 'XP irabazita',
    minigameTag: 'Munduko Minijokoa',
    minigameCompletedTitle: 'Minijokoa osatuta!',
    minigameAttempts: 'Saiakerak',
    minigamePairs: 'bikote',
    minigameListenAgain: 'Entzun berriro',
    webglLostTitle: '3D grafikoak pausatuta',
    webglLostBody: 'Nabigatzaileak WebGL motorra pausatu du. Sakatu mundua berreskuratzeko.',
    webglRetry: 'Berreskuratu 3D mundua',
    kimuWelcome:
      'Kaixo! Ongi etorri IkasiGune World-era. Esploratu haraneko 8 munduak: Matematika, Musika, Euskara, Zientzia, Natura, Historia, Artea eta Ingelesa.',
    kimuReturnPlaza: 'IkasiGune Haranera itzuli zara.',
    kimuHoverOn: 'Aeropatinetea aktibatuta! Irristatu abiadura bizian haranean zehar.',
    kimuHoverOff: 'Aeropatinetea motxilan gordeta.',
    kimuRespawn: 'Onik eta salbu Kimu Plazan berriro!',
    kimuReset: 'Aurrerapena berrezarrita. Abentura berri bat hasi da Kimu Plazan!',
    kimuQuestPaused: 'Misioa pausatuta. Esploratu harana eta 8 munduak libre!',
    kimuQuestResumed: 'Misioa martxan berriro! Jarraitu zeruko urrezko faroari.',
    kimuNewQuestPrefix: 'Misio aktibo berria:',
    kimuEnterPortalPrefix: 'Bidaiatzen mundu honetara:',
    kimuStarCollected: 'Haraneko izarra lortuta! (+20 XP)',
    kimuAllStars: 'Ikaragarria! Haraneko izar guztiak bildu dituzu (+100 XP).',
    kimuArenaStart: 'Hasi da Eraztunen Lasterketa! Zeharkatu 8 eraztun argitsuak.',
    kimuArenaFinish: 'Lasterketa osatuta! Arenako Korrikalaria domina irabazi duzu.',
    kimuBlitzGood: 'Bikain! Maila bikaina Erronka Azkarrean.',
    kimuBlitzTry: 'Berrikuspen ona! Txanda bakoitzak indartsuago egiten zaitu.',
    kimuExplainerXp: 'Primeran! Makina interaktiboa esploratuz ikasi duzu (+55 XP).',
    kimuHomeWelcome: 'Ongi etorri Nire Etxera. Hemen daude haraneko zure garaikur guztiak.',
    celebLevelUpSub: 'Esploratzaile maila berria!',
    celebLevelUpTitle: 'Maila lortuta',
    celebMissionSub: 'Misioa osatuta!',
    celebBadgeSub: 'Domina berria desblokeatuta!',
    celebRewardPrefix: 'Saria',
  },

  en: {
    levelPrefix: 'Lv.',
    missionLabel: 'Quest',
    completedShort: 'Completed',
    hideHud: 'Hide HUD',
    showHud: 'Show HUD',
    dockMissions: 'Quests',
    dockBlitz: 'Blitz',
    dockLearn: 'Learn',
    dockStyle: 'Wardrobe',
    dockShop: 'Shop',
    dockStories: 'Stories',
    dockMap: 'Map',
    dockHover: 'Hover',
    dockSky: 'Sky',
    dockPause: 'Pause',
    dockHide: 'Hide',
    skyMorning: 'Morning',
    skySunset: 'Sunset',
    skyNight: 'Starlight',
    clickOrPressE: 'Click or press',
    continueBtn: 'Continue',
    arenaRaceTitle: 'Arena Ring Race',
    arenaRings: 'Rings',
    valleyLabel: 'IkasiGune Valley',
    mobileRun: 'Sprint',
    mobileJump: 'Jump',
    menuMissions: 'Quests',
    menuProgress: 'Progress',
    menuStyle: 'Style & Home',
    menuShop: 'Shop',
    menuMap: 'Map',
    menuSettings: 'Settings',
    menuTitleMissions: 'Quest Journal',
    menuTitleProgress: 'Badges & Learning Progress',
    menuTitleStyle: 'Avatar & Home Studio',
    menuTitleMap: 'Fast Travel Across Worlds',
    menuTitleSettings: 'Language, Graphics & Controls',
    menuSubtitleMissions: 'Pick an active quest or explore all 8 worlds freely.',
    menuSubtitleProgress: 'Your learning scores, XP, and explorer rewards.',
    menuSubtitleStyle: 'Customize your explorer, Kimu companion, and Nire Etxea.',
    menuSubtitleMap: 'Teleport instantly to any portal or valley landmark.',
    menuSubtitleSettings: 'App language, lighting, performance, and audio.',
    activeMissionTag: 'Active',
    completedMissionTag: 'Done',
    availableMissionTag: 'Available',
    missionDone: 'Completed',
    missionActive: 'Active quest',
    pauseMission: 'Pause quest',
    resumeMission: 'Resume quest',
    activateMission: 'Activate quest',
    pauseMissionNotice:
      'Quest temporarily paused: you can freely explore the valley and all 8 worlds.',
    levelExplorerLabel: 'Explorer level',
    academiesLabel: 'Worlds cleared',
    starsLabel: 'Stars',
    badgesLabel: 'Badges',
    earnedBadgesTitle: 'Unlocked Badges',
    academyProgressTitle: 'Progress by World',
    completedStatus: 'Completed',
    pendingStatus: 'Pending',
    bestScore: 'Best score',
    attempts: 'Attempts',
    inventoryTitle: 'Backpack & Trophies',
    emptyInventory: 'Complete challenges inside the portals to earn trophies and gear.',
    avatarStyleTitle: 'Explorer Look',
    avatarStyleDesc: 'Customize your jacket and backpack live in 3D.',
    jacketColor: 'Jacket color',
    backpackColor: 'Backpack color',
    companionTitle: 'Kimu Style',
    homeThemeTitle: 'Nire Etxea Decor',
    homeThemeDesc: 'Change the lighting and finish inside your personal home.',
    hoverboardTitle: 'IkasiGune Hoverboard',
    hoverboardDesc: 'Turn it on to glide swiftly along pathways and portals.',
    hoverboardOn: 'Hoverboard active',
    hoverboardOff: 'Activate hoverboard',
    mapIntro: 'Click "Go" to teleport straight in front of any portal or landmark.',
    quickBlitzTitle: 'Quick Study Blitz',
    quickBlitzDesc: 'Five daily challenges tailored to what you need to review.',
    openBlitzBtn: 'Play now',
    discoveredLabel: 'Discovered',
    toDiscoverLabel: 'Undiscovered',
    goBtn: 'Go',
    languageTitle: 'Application Language',
    languageDesc: 'Instantly switch all menus, 3D signs, quests, guides, and games.',
    skyTitle: 'Valley Lighting',
    skyDesc: 'Switch between sunny morning, golden sunset, or starry night.',
    graphicsTitle: 'Graphics Quality',
    graphicsDesc: 'Tune visuals for desktop, tablet, or mobile devices.',
    qualityLow: 'Low',
    qualityMedium: 'Medium',
    qualityHigh: 'High',
    qualityLowDesc: 'Highest smoothness on tablets & phones',
    qualityMediumDesc: 'Balanced detail and frame rate',
    qualityHighDesc: 'Soft shadows & full forest density',
    audioTitle: 'Audio & Music',
    soundEffects: 'Sound effects & musical notes',
    volume: 'Volume',
    controlsTitle: 'Controls',
    controlsMove: 'Move: WASD or Arrow keys',
    controlsCamera: 'Camera: Drag mouse + scroll zoom · Recenter: C',
    controlsJumpSprint: 'Jump: Space · Sprint: Shift · Hoverboard: V · Gestures: G',
    controlsInteract: 'Interact / Enter portal: E or Click',
    controlsMenus: 'Return to plaza: R · Pause: Esc',
    safeRespawnBtn: 'Safe respawn at Kimu Plaza',
    resetProgressBtn: 'Reset all progress',
    resetConfirmText: 'Are you sure you want to clear your local badges, XP, and progress?',
    resetCancel: 'Cancel',
    resetConfirm: 'Yes, reset',
    pauseTitle: 'Game Paused',
    pauseSubtitle: 'IkasiGune World · 3D Educational City',
    resumeGame: 'Resume adventure',
    openMap: 'Map & Portals',
    openSettings: 'Language & Settings',
    safeRespawnPlaza: 'Return to Kimu Plaza',
    closeLabel: 'Close',
    backToWorld: 'Return to 3D world',
    backToValley: 'Return to valley',
    playAgain: 'Play again',
    nextBtn: 'Next',
    checkBtn: 'Check',
    clearBtn: 'Clear',
    hintBtn: 'Kimu hint',
    roundLabel: 'Round',
    streakLabel: 'Streak',
    phaseLabel: 'Stage',
    explainerSubtitle: 'Interactive Machine · Learn by experimenting',
    explainerDoneTitle: 'Lesson explored!',
    explainerDoneBody: 'You discovered how it works in the real world (+55 XP).',
    explainerMarkDone: 'Got it! (+55 XP)',
    explainerOpenChallenge: 'Jump to challenge',
    blitzTitle: 'Quick Study Blitz',
    blitzSubtitle: '5 mixed questions · Math, Music, Basque, Science, Nature & History',
    blitzQuestion: 'Question',
    blitzExact: 'Spot on!',
    blitzReview: 'Review:',
    blitzNextQuestion: 'Next question',
    blitzSeeResult: 'See results',
    blitzCompletedTitle: 'Study Blitz Complete!',
    blitzPlayAnother: 'Play another round',
    blitzXpEarned: 'XP earned',
    minigameTag: 'World Mini-Game',
    minigameCompletedTitle: 'Mini-Game Complete!',
    minigameAttempts: 'Moves',
    minigamePairs: 'pairs',
    minigameListenAgain: 'Listen again',
    webglLostTitle: '3D graphics paused',
    webglLostBody: 'Your browser paused the WebGL context. Click below to restore the world.',
    webglRetry: 'Restore 3D world',
    kimuWelcome:
      'Kaixo! Welcome to IkasiGune World. Explore all 8 valley worlds: Math, Music, Basque, Science, Nature, History, Art, and English!',
    kimuReturnPlaza: 'Welcome back to IkasiGune Valley.',
    kimuHoverOn: 'Hoverboard active! Glide across the valley at full speed.',
    kimuHoverOff: 'Hoverboard stowed in your backpack.',
    kimuRespawn: 'Safe and sound back in Kimu Plaza!',
    kimuReset: 'Progress reset. A brand-new adventure starts in Kimu Plaza!',
    kimuQuestPaused: 'Quest paused. Explore the valley and all 8 worlds at your own pace!',
    kimuQuestResumed: 'Quest resumed! Follow the golden sky beacon.',
    kimuNewQuestPrefix: 'Active quest:',
    kimuEnterPortalPrefix: 'Traveling to',
    kimuStarCollected: 'Valley star collected! (+20 XP)',
    kimuAllStars: 'Incredible! You collected every valley star (+100 XP).',
    kimuArenaStart: 'Arena Ring Race started! Dash through all 8 glowing rings.',
    kimuArenaFinish: 'Race complete! You unlocked the Arena Runner badge.',
    kimuBlitzGood: 'Awesome! Great mastery in the Study Blitz.',
    kimuBlitzTry: 'Nice review! Every round makes you sharper.',
    kimuExplainerXp: 'Fantastic! You learned with the interactive machine (+55 XP).',
    kimuHomeWelcome: 'Welcome to Nire Etxea. All your valley trophies shine here.',
    celebLevelUpSub: 'New explorer level!',
    celebLevelUpTitle: 'Level reached',
    celebMissionSub: 'Quest completed!',
    celebBadgeSub: 'New badge unlocked!',
    celebRewardPrefix: 'Reward',
  },
};

export function getUiCopy(lang: AppLanguage): UiCopy {
  return UI_COPY[lang] ?? UI_COPY.es;
}

export function getSceneTitle(scene: SceneId, lang: AppLanguage): string {
  const map: Record<SceneId, Record<AppLanguage, string>> = {
    english: {es:'English Harbour',eu:'English Harbour',en:'English Harbour'},
    french: { es: 'Place des Amis', eu: 'Place des Amis', en: 'Place des Amis' },
    arte: { es: 'Galería del Puente', eu: 'Zubiko galeria', en: 'Bridge gallery' },
    exterior: {
      es: 'Valle de IkasiGune · Kimu Plaza',
      eu: 'IkasiGune Harana · Kimu Plaza',
      en: 'IkasiGune Valley · Kimu Plaza',
    },
    ku: {
      es: 'Mundo Ku · Archipiélago Matemático',
      eu: 'Ku Mundua · Artxipelago Matematikoa',
      en: 'Ku World · Geometric Archipelago',
    },
    doinu: {
      es: 'Mundo Doinu · Islas Sinfónicas',
      eu: 'Doinu Mundua · Uharte Sinfonikoak',
      en: 'Doinu World · Symphonic Isles',
    },
    bira: {
      es: 'Mundo Bira · Bosque de las Leyendas',
      eu: 'Bira Mundua · Kondairaren Basoa',
      en: 'Bira World · Forest of Legends',
    },
    zientzia: {
      es: 'Mundo Zientzia · Observatorio Cósmico',
      eu: 'Zientzia Mundua · Behatoki Kosmikoa',
      en: 'Zientzia World · Cosmic Observatory',
    },
    natura: {
      es: 'Mundo Natura · Valle de la Biosfera',
      eu: 'Natura Mundua · Biosferaren Harana',
      en: 'Natura World · Biosphere Valley',
    },
    historia: {
      es: 'Mundo Historia · Ciudadela del Tiempo',
      eu: 'Historia Mundua · Denboraren Ziudadela',
      en: 'History World · Citadel of Time',
    },
    arcade: {
      es: 'Mundo Arcade · Salón Neo-Retro',
      eu: 'Arcade Mundua · Neo-Retro Aretoa',
      en: 'Arcade World · Neo-Retro Hall',
    },
    etxea: {
      es: 'Nire Etxea · Tu Casa Personal',
      eu: 'Nire Etxea · Zure Etxe Pertsonala',
      en: 'Nire Etxea · Your Personal Home',
    },
  };
  return map[scene][lang];
}

export function getDistrictCopy(
  id: DistrictId,
  lang: AppLanguage
): { name: string; subtitle: string; description: string } {
  const data: Record<
    DistrictId,
    Record<AppLanguage, { name: string; subtitle: string; description: string }>
  > = {
    english:{
     es:{name:'English Harbour',subtitle:'Inglés',description:'Habla con Pip en el café, por la calle y en la radio.'},
     eu:{name:'English Harbour',subtitle:'Ingelesa',description:'Hitz egin Pipekin kafetegian, kalean eta irratian.'},
     en:{name:'English Harbour',subtitle:'English',description:'Talk to Pip at the café, in town and on the radio.'}},
   french:{
     es:{name:'Place des Amis',subtitle:'Francés',description:'Habla con Colette en el café, en el metro y en el mercado.'},
     eu:{name:'Place des Amis',subtitle:'Frantsesa',description:'Hitz egin Coletterekin kafetegian, metroan eta azokan.'},
     en:{name:'Place des Amis',subtitle:'French',description:'Talk to Colette at the café, in the métro and at the market.'}},
    arte: {
      es: {
        name: 'Galería del Puente',
        subtitle: 'Arte',
        description: 'Experimenta con la luz, la profundidad y la simetría. Expón tus vidrieras.',
      },
      eu: {
        name: 'Zubiko galeria',
        subtitle: 'Artea',
        description: 'Landu argia, sakontasuna eta simetria. Erakutsi zure beirateak.',
      },
      en: {
        name: 'Bridge gallery',
        subtitle: 'Art',
        description: 'Explore light, depth and symmetry. Exhibit your stained glass.',
      },
    },
    kimu_plaza: {
      es: {
        name: 'Kimu Plaza',
        subtitle: 'Corazón del Valle',
        description: 'Plaza central con fuente, jardines y acceso a los 8 mundos del valle.',
      },
      eu: {
        name: 'Kimu Plaza',
        subtitle: 'Haranaren Bihotza',
        description: 'Erdiko plaza iturriarekin, lorategiekin eta haraneko 8 munduetara sarbidearekin.',
      },
      en: {
        name: 'Kimu Plaza',
        subtitle: 'Heart of the Valley',
        description: 'Central square with fountain, gardens, and gateways to all 8 valley worlds.',
      },
    },
    ku: {
      es: {
        name: 'Portal Ku — Matemáticas',
        subtitle: 'Archipiélago Geométrico',
        description: 'Cruza el portal azul hacia el archipiélago de puentes, geometría y cálculo.',
      },
      eu: {
        name: 'Ku Ataria — Matematika',
        subtitle: 'Artxipelago Geometrikoa',
        description: 'Zeharkatu atari urdina zubi, geometria eta kalkulu artxipelagora joateko.',
      },
      en: {
        name: 'Ku Portal — Mathematics',
        subtitle: 'Geometric Archipelago',
        description: 'Step through the sapphire portal into floating bridges, geometry, and calculation.',
      },
    },
    doinu: {
      es: {
        name: 'Portal Doinu — Música',
        subtitle: 'Islas Sinfónicas',
        description: 'Viaja por el portal dorado al conservatorio flotante de piano, txalaparta y ritmo.',
      },
      eu: {
        name: 'Doinu Ataria — Musika',
        subtitle: 'Uharte Sinfonikoak',
        description: 'Bidaiatu urrezko ataritik piano, txalaparta eta erritmoaren kontserbatoriora.',
      },
      en: {
        name: 'Doinu Portal — Music',
        subtitle: 'Symphonic Isles',
        description: 'Enter the golden portal to the floating conservatory of piano, txalaparta, and rhythm.',
      },
    },
    bira: {
      es: {
        name: 'Portal Bira — Euskera',
        subtitle: 'Bosque de las Leyendas',
        description: 'Atraviesa el portal esmeralda hacia la mitología vasca y los juegos de euskera.',
      },
      eu: {
        name: 'Bira Ataria — Euskara',
        subtitle: 'Kondairaren Basoa',
        description: 'Zeharkatu esmeralda ataria euskal mitologiara eta euskarazko jokoetara joateko.',
      },
      en: {
        name: 'Bira Portal — Basque',
        subtitle: 'Forest of Legends',
        description: 'Cross the emerald portal into Basque mythology, words, and language quests.',
      },
    },
    zientzia_gunea: {
      es: {
        name: 'Portal Zientzia — Ciencia',
        subtitle: 'Observatorio Cósmico',
        description: 'Cruza el puente del río hacia astronomía, órbitas y energía renovable.',
      },
      eu: {
        name: 'Zientzia Ataria — Zientzia',
        subtitle: 'Behatoki Kosmikoa',
        description: 'Zeharkatu ibaiko zubia astronomia, orbitak eta energia berriztagarriak esploratzeko.',
      },
      en: {
        name: 'Zientzia Portal — Science',
        subtitle: 'Cosmic Observatory',
        description: 'Cross the river bridge for astronomy, planetary orbits, and clean energy labs.',
      },
    },
    natura: {
      es: {
        name: 'Portal Natura — Naturaleza',
        subtitle: 'Valle de la Biosfera',
        description: 'Explora la fotosíntesis, el ciclo del agua, ecosistemas y fauna en un santuario vivo.',
      },
      eu: {
        name: 'Natura Ataria — Natura',
        subtitle: 'Biosferaren Harana',
        description: 'Esploratu fotosintesia, uraren zikloa, ekosistemak eta fauna santutegi bizian.',
      },
      en: {
        name: 'Natura Portal — Nature',
        subtitle: 'Biosphere Valley',
        description:
          'Explore photosynthesis, the water cycle, ecosystems, and wildlife in a living sanctuary.',
      },
    },
    historia: {
      es: {
        name: 'Portal Historia — Historia',
        subtitle: 'Ciudadela del Tiempo',
        description:
          'Recorre las 5 edades de la Historia, excava reliquias reales y conoce a Hipatia de Alejandría.',
      },
      eu: {
        name: 'Historia Ataria — Historia',
        subtitle: 'Denboraren Ziudadela',
        description:
          'Ezagutu historiako 5 aroak, induskatu errelikiak eta hitz egin Hipatia Alexandriakoarekin.',
      },
      en: {
        name: 'History Portal — History',
        subtitle: 'Citadel of Time',
        description:
          'Journey through 5 historical eras, excavate real relics, and meet Hypatia of Alexandria.',
      },
    },
    arcade: {
      es: {
        name: 'Portal Arcade — Juegos',
        subtitle: 'Salón Neo-Retro Educativo',
        description:
          '6 cabinas arcade en tiempo real de Mates, Música, Euskera, Ciencia, Naturaleza e Historia.',
      },
      eu: {
        name: 'Arcade Ataria — Jokoak',
        subtitle: 'Neo-Retro Areto Hezitzailea',
        description:
          '6 arcade kabina denbora errealean: Matematika, Musika, Euskara, Zientzia, Natura eta Historia.',
      },
      en: {
        name: 'Arcade Portal — Games',
        subtitle: 'Neo-Retro Learning Hall',
        description:
          '6 real-time playable arcade cabinets for Math, Music, Basque, Science, Nature & History.',
      },
    },
    jolas_parkea: {
      es: {
        name: 'Jolas Parkea',
        subtitle: 'Parque de Saltos y Plataformas',
        description: 'Trampolines de impulso, plataformas aéreas y estrellas coleccionables sobre el prado.',
      },
      eu: {
        name: 'Jolas Parkea',
        subtitle: 'Salto eta Plataformen Parkea',
        description: 'Bultzada-tranpolinak, plataforma hegalariak eta belardian bildutako izarrak.',
      },
      en: {
        name: 'Jolas Parkea',
        subtitle: 'Jump & Platform Park',
        description: 'Bounce pads, sky platforms, and collectible stars above the sunny meadow.',
      },
    },
    ikasigune_arena: {
      es: {
        name: 'IkasiGune Arena',
        subtitle: 'Estadio de Retos',
        description: 'Estadio educativo al norte para carreras de aros y futuros retos cooperativos.',
      },
      eu: {
        name: 'IkasiGune Arena',
        subtitle: 'Erronken Estadioa',
        description: 'Iparraldeko estadio hezitzailea eraztun-lasterketetarako eta erronketarako.',
      },
      en: {
        name: 'IkasiGune Arena',
        subtitle: 'Challenge Stadium',
        description: 'Northern educational arena for ring races and cooperative competitions.',
      },
    },
    nire_etxea: {
      es: {
        name: 'Nire Etxea',
        subtitle: 'Tu Casa Personal',
        description: 'Caserío personal donde se exponen tus trofeos y decoras tu espacio.',
      },
      eu: {
        name: 'Nire Etxea',
        subtitle: 'Zure Etxe Pertsonala',
        description: 'Zure baserri pertsonala, garaikurrak erakusteko eta zure gustura apaintzeko.',
      },
      en: {
        name: 'Nire Etxea',
        subtitle: 'Your Personal Home',
        description: 'Your cozy Basque cottage displaying every trophy you unlock.',
      },
    },
  };
  return data[id][lang];
}

export function getPortalSignCopy(
  theme: AcademyId | 'arte' | 'arcade' | 'etxea' | 'arena' | 'misiones' | 'shop' | 'stories',
  lang: AppLanguage
): { title: string; subtitle: string } {
  const table: Record<
    AcademyId | 'arte' | 'arcade' | 'etxea' | 'arena' | 'misiones' | 'shop' | 'stories',
    Record<AppLanguage, { title: string; subtitle: string }>
  > = {
    arte: {
      es: { title: 'ARTE', subtitle: 'Galería del Puente' },
      eu: { title: 'ARTEA', subtitle: 'Zubiko galeria' },
      en: { title: 'ART', subtitle: 'Bridge gallery' },
    },
    ku: {
      es: { title: 'MATEMÁTICAS', subtitle: 'El mundo de Ku' },
      eu: { title: 'MATEMATIKA', subtitle: 'Kuren mundua' },
      en: { title: 'MATHS', subtitle: 'The world of Ku' },
    },
    doinu: {
      es: { title: 'MÚSICA', subtitle: 'El mundo de Doinu' },
      eu: { title: 'MUSIKA', subtitle: 'Doinuren mundua' },
      en: { title: 'MUSIC', subtitle: 'The world of Doinu' },
    },
    bira: {
      es: { title: 'EUSKERA', subtitle: 'El mundo de Bira' },
      eu: { title: 'EUSKARA', subtitle: 'Biraren mundua' },
      en: { title: 'BASQUE', subtitle: 'The world of Bira' },
    },
    zientzia: {
      es: { title: 'CIENCIAS', subtitle: 'Observatorio Cósmico' },
      eu: { title: 'ZIENTZIAK', subtitle: 'Behatoki Kosmikoa' },
      en: { title: 'SCIENCE', subtitle: 'Cosmic Observatory' },
    },
    natura: {
      es: { title: 'NATURALEZA', subtitle: 'Valle de la Biosfera' },
      eu: { title: 'NATURA', subtitle: 'Biosferaren Harana' },
      en: { title: 'NATURE', subtitle: 'Biosphere Valley' },
    },
    historia: {
      es: { title: 'HISTORIA', subtitle: 'Ciudadela del Tiempo' },
      eu: { title: 'HISTORIA', subtitle: 'Denboraren Ziudadela' },
      en: { title: 'HISTORY', subtitle: 'Citadel of Time' },
    },
    arcade: {
      es: { title: 'ARCADE', subtitle: 'Sala de juegos' },
      eu: { title: 'ARCADE', subtitle: 'Joko-aretoa' },
      en: { title: 'ARCADE', subtitle: 'Games hall' },
    },
    shop: {
      es: { title: 'DENDA', subtitle: 'La tienda' },
      eu: { title: 'DENDA', subtitle: 'Jantziak' },
      en: { title: 'SHOP', subtitle: 'Outfits' },
    },
    stories: {
      es: { title: 'CUENTOS', subtitle: 'Historias del valle' },
      eu: { title: 'IPUINAK', subtitle: 'Haraneko Istorio Biziak' },
      en: { title: 'STORIES', subtitle: 'Living Valley Stories' },
    },
    etxea: {
      es: { title: 'NIRE ETXEA', subtitle: 'Tu Espacio Personal' },
      eu: { title: 'NIRE ETXEA', subtitle: 'Zure Etxe Pertsonala' },
      en: { title: 'NIRE ETXEA', subtitle: 'Your Personal Home' },
    },
    arena: {
      es: { title: 'ARENA', subtitle: 'Carrera de anillos' },
      eu: { title: 'ARENA', subtitle: 'Eraztun lasterketa' },
      en: { title: 'ARENA', subtitle: 'Ring race' },
    },
    misiones: {
      es: { title: 'MISIONES', subtitle: 'Los 8 Mundos de IkasiGune' },
      eu: { title: 'MISIOAK', subtitle: 'IkasiGuneko 8 Munduak' },
      en: { title: 'QUESTS', subtitle: 'The 8 Worlds of IkasiGune' },
    },
  };
  return table[theme][lang];
}

export function getExplorerLevelTitle(level: number, lang: AppLanguage): string {
  const ranks: Record<AppLanguage, string[]> = {
    es: [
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
    ],
    eu: [
      'Bidaiari Hasiberria',
      'Kimuren Esploratzailea',
      '8 Munduetako Ikaslea',
      'Haraneko Eraikitzailea',
      'Kantauriko Nabigatzailea',
      'Denbora eta Biosferaren Zaindaria',
      'Doinu eta Bertsoen Ehulea',
      'Aitzindarien Maisua',
      'IkasiGuneko Jakintsua',
      'Itsasoren Kondaira',
    ],
    en: [
      'Newcomer Traveler',
      'Kimu Explorer',
      'Apprentice of the 8 Worlds',
      'Valley Builder',
      'Cantabrian Navigator',
      'Guardian of Time & Biosphere',
      'Weaver of Melodies & Verses',
      'Master of the Pioneers',
      'Sage of IkasiGune',
      'Legend of Itsaso',
    ],
  };
  const list = ranks[lang];
  const clamped = Math.max(1, Math.min(30, Math.floor(level)));
  const tierIdx = Math.min(list.length - 1, Math.floor((clamped - 1) / 3));
  return list[tierIdx];
}
