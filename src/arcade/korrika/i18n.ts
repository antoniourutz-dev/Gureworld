import type { AppLanguage } from '../../types/world';
import type { GuardianId } from './game/guardians';
import type { MathDifficulty } from './game/mathEngine';
import type { QuestionSubject } from './game/questionEngine';
import type { SpeedPreset } from './game/rules';

export interface KorrikaCopy {
  exitArcade: string;
  backToArcade: string;
  level: string;
  record: string;
  accessories: string;
  muteSound: string;
  unmuteSound: string;
  muteMusic: string;
  unmuteMusic: string;
  howToPlay: string;
  rotate: string;
  rotateHint: string;
  action: string;
  stop: string;
  pickGuardian: string;
  modeAdventure: string;
  modeFree: string;
  phases: string;
  configureRace: string;
  startRun: string;
  startTrain: string;
  sheetRace: string;
  sheetLocker: string;
  sheetHelp: string;
  close: string;
  paceTitle: string;
  paceDesc: Record<SpeedPreset, string>;
  speedLabels: Record<SpeedPreset, string>;
  difficultyTitle: string;
  difficultyLabels: Record<MathDifficulty, string>;
  guardianShort: Record<GuardianId, string>;
  guardianBonus: Record<GuardianId, string>;
  subjectLabels: Record<QuestionSubject, string>;
  startsIn: string;
  challenges: string;
  correctCount: string;
  remaining: string;
  myRecords: string;
  points: string;
  streakOf: string;
  missions: string;
  help1Title: string;
  help1Body: string;
  help2Title: string;
  help2Body: string;
  help3Title: string;
  help3Body: string;
  help4Title: string;
  help4Body: string;
  done: string;
  // HUD
  trainingBadge: string;
  mistakes: string;
  pts: string;
  streak: string;
  review: string;
  phase: string;
  drone: string;
  great: string;
  mastered: string;
  solution: string;
  minusLife: string;
  missionComplete: string;
  board: string;
  pauseAria: string;
  replayAudio: string;
  // Pause & Game Over
  pausedTitle: string;
  solved: string;
  xpEarned: string;
  resume: string;
  restart: string;
  viewSummary: string;
  returnTitleSave: string;
  greatRunWith: string;
  maxStreak: string;
  completedWord: string;
  explorerLevel: string;
  missionLabel: string;
  scoreLabel: string;
  bestLabel: string;
  ofChallenges: string;
  accuracyLabel: string;
  coinsLabel: string;
  gureworldRewardTitle: string;
  masteryTitle: string;
  playAgain: string;
  changeGuardian: string;
  practiceTitle: string;
  practiceDone: string;
  listenAgain: string;
  chosenInRun: string;
  finishPractice: string;
  nextChallenge: string;
}

const COPY: Record<AppLanguage, KorrikaCopy> = {
  es: {
    exitArcade: 'Salón Arcade',
    backToArcade: 'Volver al Salón Arcade',
    level: 'Nivel',
    record: 'Récord',
    accessories: 'Accesorios',
    muteSound: 'Silenciar sonido',
    unmuteSound: 'Activar sonido',
    muteMusic: 'Silenciar música',
    unmuteMusic: 'Activar música',
    howToPlay: 'Cómo jugar',
    rotate: 'Girar',
    rotateHint: 'Arrastra para girar o usa las flechas',
    action: 'Acción',
    stop: 'Parar',
    pickGuardian: 'Elige tu guardián',
    modeAdventure: 'Aventura',
    modeFree: 'Libre',
    phases: 'fases',
    configureRace: 'Configurar carrera',
    startRun: '¡A correr!',
    startTrain: '¡A entrenar!',
    sheetRace: 'Configura tu carrera',
    sheetLocker: 'Mi guardián',
    sheetHelp: 'Cómo jugar',
    close: 'Cerrar',
    paceTitle: 'Ritmo',
    paceDesc: {
      entrenamiento: 'Vidas infinitas y pistas para practicar.',
      tranquilo: 'Más tiempo para pensar y esquivar.',
      normal: 'El ritmo aumenta mientras corres.',
      rapido: 'Máxima velocidad desde la salida.',
    },
    speedLabels: {
      entrenamiento: 'Entreno',
      tranquilo: 'Tranquilo',
      normal: 'Normal',
      rapido: 'Rápido',
    },
    difficultyTitle: 'Nivel de las preguntas',
    difficultyLabels: {
      basico: 'Básico',
      medio: 'Medio',
      avanzado: 'Avanzado',
    },
    guardianShort: {
      ku: 'Mates',
      kimu: 'Mix',
      doinu: 'Música',
      bira: 'Euskara',
    },
    guardianBonus: {
      ku: 'Un escudo para empezar',
      kimu: 'Atrae monedas desde más lejos',
      doinu: 'Más tiempo para escuchar',
      bira: 'Más tiempo para leer',
    },
    subjectLabels: {
      math: 'Matemáticas',
      music: 'Música',
      euskara: 'Euskara',
    },
    startsIn: 'Empiezas en',
    challenges: 'retos',
    correctCount: 'aciertos',
    remaining: 'Faltan',
    myRecords: 'Mis marcas',
    points: 'puntos',
    streakOf: 'Racha de',
    missions: 'misiones',
    help1Title: '1. Elige el carril correcto',
    help1Body: 'Toca una respuesta o pulsa 1, 2 o 3 para cambiar de carril. Cuenta el carril por el que cruzas el portal.',
    help2Title: '2. Esquiva los obstáculos',
    help2Body: 'Desliza el dedo o usa las flechas. Arriba para saltar y abajo para agacharte. Con tres aciertos seguidos duplicas los puntos.',
    help3Title: '3. Usa tus poderes',
    help3Body: 'La tabla (Mayús) protege de un choque. La poción (E) te da velocidad. Pulsa Q para repetir una melodía y P para hacer una pausa.',
    help4Title: '¿Quieres practicar?',
    help4Body: 'Elige Entreno en los ajustes de ritmo. Tus puntos, monedas y XP se suman directamente a tu perfil de Gureworld.',
    done: 'Listo',
    trainingBadge: '∞ Entreno',
    mistakes: 'Fallos',
    pts: 'pts',
    streak: 'Racha',
    review: 'Repaso',
    phase: 'Fase',
    drone: 'Dron',
    great: '¡Bien! ',
    mastered: '¡Dominado! ',
    solution: 'Solución · ',
    minusLife: ' · −1 vida',
    missionComplete: '¡Misión completada!',
    board: 'Tabla',
    pauseAria: 'Pausar juego (P)',
    replayAudio: 'Repetir melodía (Q)',
    pausedTitle: 'Juego en pausa',
    solved: 'Resueltas',
    xpEarned: 'XP ganada',
    resume: 'Reanudar',
    restart: 'Reiniciar',
    viewSummary: 'Ver resumen',
    returnTitleSave: 'Cambiar guardián y guardar',
    greatRunWith: '¡Buena carrera con',
    maxStreak: 'Racha máx',
    completedWord: 'completadas',
    explorerLevel: 'Explorador Nivel',
    missionLabel: 'Misión',
    scoreLabel: 'Puntuación',
    bestLabel: 'Mejor',
    ofChallenges: 'retos',
    accuracyLabel: 'Precisión',
    coinsLabel: 'monedas',
    gureworldRewardTitle: 'Sumado a Gureworld',
    masteryTitle: 'Tu dominio por materia',
    playAgain: 'Volver a jugar',
    changeGuardian: 'Cambiar Guardián o Nivel',
    practiceTitle: 'Repaso sin tiempo',
    practiceDone: '¡Repaso terminado!',
    listenAgain: 'Escuchar de nuevo',
    chosenInRun: 'En carrera elegiste',
    finishPractice: 'Terminar repaso',
    nextChallenge: 'Siguiente reto',
  },
  eu: {
    exitArcade: 'Arcade Aretoa',
    backToArcade: 'Itzuli Arcade Aretora',
    level: 'Maila',
    record: 'Marka',
    accessories: 'Osagarriak',
    muteSound: 'Soinua isildu',
    unmuteSound: 'Soinua aktibatu',
    muteMusic: 'Musika isildu',
    unmuteMusic: 'Musika aktibatu',
    howToPlay: 'Nola jokatu',
    rotate: 'Biratu',
    rotateHint: 'Arrastatu biratzeko edo erabili geziak',
    action: 'Ekintza',
    stop: 'Gelditu',
    pickGuardian: 'Aukeratu zure zaindaria',
    modeAdventure: 'Abentura',
    modeFree: 'Librea',
    phases: 'fase',
    configureRace: 'Lasterketa konfiguratu',
    startRun: 'Korrika egitera!',
    startTrain: 'Entrenatzera!',
    sheetRace: 'Konfiguratu lasterketa',
    sheetLocker: 'Nire zaindaria',
    sheetHelp: 'Nola jokatu',
    close: 'Itxi',
    paceTitle: 'Erritmoa',
    paceDesc: {
      entrenamiento: 'Bizitza amaigabeak eta pistak praktikatzeko.',
      tranquilo: 'Denbora gehiago pentsatzeko eta saihesteko.',
      normal: 'Erritmoa handitzen da korrika egin ahala.',
      rapido: 'Abiadura gorena irteeratik.',
    },
    speedLabels: {
      entrenamiento: 'Entrenoa',
      tranquilo: 'Lasai',
      normal: 'Normala',
      rapido: 'Azkarra',
    },
    difficultyTitle: 'Galderen maila',
    difficultyLabels: {
      basico: 'Oinarrizkoa',
      medio: 'Ertaina',
      avanzado: 'Aurreratua',
    },
    guardianShort: {
      ku: 'Mate',
      kimu: 'Nahasia',
      doinu: 'Musika',
      bira: 'Euskara',
    },
    guardianBonus: {
      ku: 'Ezkutu bat hasteko',
      kimu: 'Txanponak urrunagotik erakartzen ditu',
      doinu: 'Denbora gehiago entzuteko',
      bira: 'Denbora gehiago irakurtzeko',
    },
    subjectLabels: {
      math: 'Matematika',
      music: 'Musika',
      euskara: 'Euskara',
    },
    startsIn: 'Hemen hasten zara:',
    challenges: 'erronka',
    correctCount: 'asmatze',
    remaining: 'Falta dira',
    myRecords: 'Nire markak',
    points: 'puntu',
    streakOf: 'Bolada:',
    missions: 'misio',
    help1Title: '1. Aukeratu bide zuzena',
    help1Body: 'Ukitu erantzuna edo sakatu 1, 2 edo 3 bidez aldatzeko. Ataria zeharkatzen duzun bideak balio du.',
    help2Title: '2. Saihestu oztopoak',
    help2Body: 'Irristatu hatza edo erabili geziak. Gora salto egiteko eta behera makurtzeko. Hiru jarraian asmatuta puntuak bikoizten dira.',
    help3Title: '3. Erabili zure botereak',
    help3Body: 'Taulak (Shift) kolpe batetik babesten zaitu. Edabeak (E) abiadura ematen du. Q melodia errepikatzeko eta P pausatzeko.',
    help4Title: 'Praktikatu nahi duzu?',
    help4Body: 'Aukeratu Entrenoa erritmo-ezarpenetan. Irabazitako puntuak, txanponak eta XP zuzenean Gureworld-era gehitzen dira.',
    done: 'Prest',
    trainingBadge: '∞ Entrenoa',
    mistakes: 'Akatsak',
    pts: 'pt',
    streak: 'Bolada',
    review: 'Errepasoa',
    phase: 'Fasea',
    drone: 'Drona',
    great: 'Oso ondo! ',
    mastered: 'Menderatuta! ',
    solution: 'Erantzuna · ',
    minusLife: ' · −1 bizitza',
    missionComplete: 'Misioa osatuta!',
    board: 'Taula',
    pauseAria: 'Pausatu jokoa (P)',
    replayAudio: 'Errepikatu melodia (Q)',
    pausedTitle: 'Jokoa pausatuta',
    solved: 'Ebatziak',
    xpEarned: 'Irabazitako XP',
    resume: 'Jarraitu',
    restart: 'Berrabiarazi',
    viewSummary: 'Ikusi laburpena',
    returnTitleSave: 'Aldatu zaindaria eta gorde',
    greatRunWith: 'Lasterketa bikaina',
    maxStreak: 'Bolada max',
    completedWord: 'osatuta',
    explorerLevel: 'Esploratzaile Maila',
    missionLabel: 'Misioa',
    scoreLabel: 'Puntuazioa',
    bestLabel: 'Onena',
    ofChallenges: 'erronkatik',
    accuracyLabel: 'Zehaztasuna',
    coinsLabel: 'txanpon',
    gureworldRewardTitle: 'Gureworld-era gehituta',
    masteryTitle: 'Zure maila gaika',
    playAgain: 'Berriro jokatu',
    changeGuardian: 'Aldatu Zaindaria edo Maila',
    practiceTitle: 'Denborarik gabeko errepasoa',
    practiceDone: 'Errepasoa amaituta!',
    listenAgain: 'Berriro entzun',
    chosenInRun: 'Lasterketan aukeratu zenuen:',
    finishPractice: 'Amaitu errepasoa',
    nextChallenge: 'Hurrengo erronka',
  },
  en: {
    exitArcade: 'Arcade Hall',
    backToArcade: 'Back to Arcade Hall',
    level: 'Level',
    record: 'Best',
    accessories: 'Gear',
    muteSound: 'Mute sound',
    unmuteSound: 'Unmute sound',
    muteMusic: 'Mute music',
    unmuteMusic: 'Enable music',
    howToPlay: 'How to play',
    rotate: 'Spin',
    rotateHint: 'Drag to rotate or use arrow keys',
    action: 'Action',
    stop: 'Stop',
    pickGuardian: 'Choose your guardian',
    modeAdventure: 'Adventure',
    modeFree: 'Free Run',
    phases: 'stages',
    configureRace: 'Configure run',
    startRun: 'Start Run!',
    startTrain: 'Train Now!',
    sheetRace: 'Run Settings',
    sheetLocker: 'My Guardian',
    sheetHelp: 'How to Play',
    close: 'Close',
    paceTitle: 'Pace',
    paceDesc: {
      entrenamiento: 'Infinite lives and hints for stress-free practice.',
      tranquilo: 'More time to think and dodge obstacles.',
      normal: 'Speed ramps up naturally as you run.',
      rapido: 'Maximum arcade speed right from the start.',
    },
    speedLabels: {
      entrenamiento: 'Practice',
      tranquilo: 'Chill',
      normal: 'Normal',
      rapido: 'Turbo',
    },
    difficultyTitle: 'Question Level',
    difficultyLabels: {
      basico: 'Basic',
      medio: 'Medium',
      avanzado: 'Advanced',
    },
    guardianShort: {
      ku: 'Math',
      kimu: 'Mix',
      doinu: 'Music',
      bira: 'Basque',
    },
    guardianBonus: {
      ku: 'Starts with an energy shield',
      kimu: 'Attracts coins from farther away',
      doinu: 'Extra time to listen to melodies',
      bira: 'Extra time to read clues',
    },
    subjectLabels: {
      math: 'Math',
      music: 'Music',
      euskara: 'Basque',
    },
    startsIn: 'Starting in',
    challenges: 'gates',
    correctCount: 'solved',
    remaining: 'Need',
    myRecords: 'Personal Bests',
    points: 'points',
    streakOf: 'Best streak',
    missions: 'missions',
    help1Title: '1. Pick the right lane',
    help1Body: 'Tap an answer or press 1, 2, or 3 to switch lanes. The lane you cross the portal in counts as your answer.',
    help2Title: '2. Dodge obstacles',
    help2Body: 'Swipe or use Arrow keys / WASD. Up to jump, Down to slide. Three right answers in a row activates 2× Fever!',
    help3Title: '3. Trigger powers',
    help3Body: 'Hoverboard (Shift) absorbs one crash. Potion (E) triggers turbo rush. Press Q to replay music cues and P to pause.',
    help4Title: 'Want to practice?',
    help4Body: 'Pick Practice pace in settings. Your score, coins, and XP sync directly to your Gureworld profile.',
    done: 'Ready',
    trainingBadge: '∞ Practice',
    mistakes: 'Misses',
    pts: 'pts',
    streak: 'Streak',
    review: 'Review',
    phase: 'Stage',
    drone: 'Boss',
    great: 'Nice! ',
    mastered: 'Mastered! ',
    solution: 'Answer · ',
    minusLife: ' · −1 life',
    missionComplete: 'Mission Complete!',
    board: 'Board',
    pauseAria: 'Pause game (P)',
    replayAudio: 'Replay melody (Q)',
    pausedTitle: 'Game Paused',
    solved: 'Solved',
    xpEarned: 'XP Earned',
    resume: 'Resume',
    restart: 'Restart',
    viewSummary: 'View Summary',
    returnTitleSave: 'Switch Guardian & Save',
    greatRunWith: 'Great run with',
    maxStreak: 'Best streak',
    completedWord: 'cleared',
    explorerLevel: 'Explorer Level',
    missionLabel: 'Mission',
    scoreLabel: 'Score',
    bestLabel: 'Best',
    ofChallenges: 'gates',
    accuracyLabel: 'Accuracy',
    coinsLabel: 'coins',
    gureworldRewardTitle: 'Added to Gureworld',
    masteryTitle: 'Subject Mastery',
    playAgain: 'Play Again',
    changeGuardian: 'Change Guardian or Pace',
    practiceTitle: 'Untimed Review',
    practiceDone: 'Review Complete!',
    listenAgain: 'Listen again',
    chosenInRun: 'During the run you picked',
    finishPractice: 'Finish Review',
    nextChallenge: 'Next Gate',
  },
};

export function getKorrikaCopy(language: AppLanguage): KorrikaCopy {
  return COPY[language] ?? COPY.es;
}
