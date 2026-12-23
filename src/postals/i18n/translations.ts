import type { Language } from '../types/document';

export interface TranslationStrings {
  brandSub: string;
  welcomeHeroTitle: string;
  welcomeHeroDesc: string;
  actionCreateCard: string;
  actionStartTemplate: string;
  actionFreeDraw: string;
  actionDecorateTree: string;
  actionSnowglobe: string;
  actionPhotoCard: string;
  actionMyProjects: string;
  workshopsTitle: string;
  workshopTree: string;
  workshopSnowman: string;
  workshopSnowglobe: string;
  workshopSurprise: string;
  workshopCrafts: string;
  featuredTemplates: string;
  openEditorNow: string;
  noAccountNeeded: string;
  modeMagic: string;
  modeElegant: string;
  undo: string;
  redo: string;
  save: string;
  saved: string;
  preview: string;
  export: string;
  fitScreen: string;
  fullscreen: string;
  magicButton: string;
  home: string;
  tabTemplates: string;
  tabBackgrounds: string;
  tabDraw: string;
  tabMagic: string;
  tabElements: string;
  tabCharacters: string;
  tabPhotos: string;
  tabText: string;
  tabFrames: string;
  tabAnimate: string;
  tabEffects: string;
  tabMusic: string;
  inspectorTitle: string;
  canvasSettings: string;
  layers: string;
  timeline: string;
  play: string;
  pause: string;
  duration: string;
  audio: string;
  shakeGlobe: string;
  toggleLights: string;
  openGiftPreview: string;
  searchPlaceholder: string;
  favoritesOnly: string;
  allCategories: string;
  uploadPhoto: string;
  localProcessingNote: string;
  recordVoice: string;
  stopRecording: string;
  importAudio: string;
  gabonBeatsNote: string;
  exportTitle: string;
  exportDownload: string;
  exportShare: string;
  exportCancel: string;
  exportRendering: string;
  projectsTitle: string;
  projectsEmpty: string;
  importProject: string;
  exportProjectJson: string;
  duplicate: string;
  rename: string;
  delete: string;
  open: string;
  surpriseMe: string;
  changeStyle: string;
  changeColors: string;
  addSnow: string;
  turnOnLights: string;
  improveComp: string;
  nightView: string;
  autoDecorate: string;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  es: {
    brandSub: 'Sortu magia · Crea magia',
    welcomeHeroTitle: 'Diseña, pinta y anima felicitaciones navideñas inolvidables',
    welcomeHeroDesc:
      'Un taller creativo completo para niños, familias y diseñadores: pinceles mágicos, ilustraciones originales, fotografías, animaciones y música listos para exportar.',
    actionCreateCard: 'Crear una postal',
    actionStartTemplate: 'Empezar desde plantilla',
    actionFreeDraw: 'Dibujar libremente',
    actionDecorateTree: 'Decorar un árbol',
    actionSnowglobe: 'Crear bola de nieve',
    actionPhotoCard: 'Postal con fotografías',
    actionMyProjects: 'Abrir mis proyectos',
    workshopsTitle: 'Talleres especiales',
    workshopTree: 'Decora tu árbol',
    workshopSnowman: 'Crea tu muñeco de nieve',
    workshopSnowglobe: 'Bola de nieve',
    workshopSurprise: 'Postal sorpresa',
    workshopCrafts: 'Taller de manualidades',
    featuredTemplates: 'Plantillas editables destacadas',
    openEditorNow: 'Entrar al editor',
    noAccountNeeded: 'Sin registro · Todo se procesa localmente en tu dispositivo',
    modeMagic: 'Magic Mode',
    modeElegant: 'Elegant Mode',
    undo: 'Deshacer',
    redo: 'Rehacer',
    save: 'Guardar',
    saved: 'Guardado',
    preview: 'Vista previa',
    export: 'Exportar',
    fitScreen: 'Ajustar',
    fullscreen: 'Pantalla completa',
    magicButton: 'Magia Navideña',
    home: 'Inicio',
    tabTemplates: 'Plantillas',
    tabBackgrounds: 'Fondos',
    tabDraw: 'Dibujar',
    tabMagic: 'Pinceles',
    tabElements: 'Elementos',
    tabCharacters: 'Personajes',
    tabPhotos: 'Fotos',
    tabText: 'Texto',
    tabFrames: 'Marcos',
    tabAnimate: 'Animar',
    tabEffects: 'Efectos',
    tabMusic: 'Música',
    inspectorTitle: 'Propiedades',
    canvasSettings: 'Lienzo',
    layers: 'Capas',
    timeline: 'Línea temporal',
    play: 'Reproducir',
    pause: 'Pausar',
    duration: 'Duración',
    audio: 'Audio',
    shakeGlobe: 'Agitar bola',
    toggleLights: 'Luces',
    openGiftPreview: 'Abrir regalo',
    searchPlaceholder: 'Buscar recursos...',
    favoritesOnly: 'Favoritos',
    allCategories: 'Todo',
    uploadPhoto: 'Importar foto desde dispositivo',
    localProcessingNote: 'Tus fotos permanecen 100% en tu dispositivo.',
    recordVoice: 'Grabar voz',
    stopRecording: 'Detener grabación',
    importAudio: 'Importar canción',
    gabonBeatsNote: 'Preparado para conectar con Gabon Beats',
    exportTitle: 'Exportar creación',
    exportDownload: 'Generar y descargar',
    exportShare: 'Compartir',
    exportCancel: 'Cancelar',
    exportRendering: 'Renderizando...',
    projectsTitle: 'Mis proyectos',
    projectsEmpty: 'Todavía no tienes proyectos guardados. Crea tu primera postal para verla aquí.',
    importProject: 'Importar proyecto (.json)',
    exportProjectJson: 'Exportar editable',
    duplicate: 'Duplicar',
    rename: 'Renombrar',
    delete: 'Borrar',
    open: 'Abrir',
    surpriseMe: 'Sorpréndeme',
    changeStyle: 'Cambiar estilo',
    changeColors: 'Cambiar colores',
    addSnow: 'Añadir nieve',
    turnOnLights: 'Encender luces',
    improveComp: 'Mejorar composición',
    nightView: 'Vista nocturna',
    autoDecorate: 'Decoración automática',
  },
  eu: {
    brandSub: 'Sortu magia · Crea magia',
    welcomeHeroTitle: 'Diseinatu, margotu eta animatu Gabonetako postal ahaztezinak',
    welcomeHeroDesc:
      'Haur, familia eta sortzaileentzako tailer osoa: pintzel magikoak, ilustrazio originalak, argazkiak, animazioak eta musika, zuzenean esportatzeko prest.',
    actionCreateCard: 'Sortu postal bat',
    actionStartTemplate: 'Hasi txantiloi batetik',
    actionFreeDraw: 'Marraztu libreki',
    actionDecorateTree: 'Apaindu zuhaitz bat',
    actionSnowglobe: 'Sortu elur-bola',
    actionPhotoCard: 'Argazki-postala',
    actionMyProjects: 'Ireki nire proiektuak',
    workshopsTitle: 'Tailer bereziak',
    workshopTree: 'Apaindu zure zuhaitza',
    workshopSnowman: 'Sortu elur-panpina',
    workshopSnowglobe: 'Elur-bola',
    workshopSurprise: 'Sorpresa-postala',
    workshopCrafts: 'Eskulan tailerra',
    featuredTemplates: 'Txantiloi editagarri nabarmenduak',
    openEditorNow: 'Sartu editorean',
    noAccountNeeded: 'Erregistrorik gabe · Dena lokalean prozesatzen da',
    modeMagic: 'Magic Mode',
    modeElegant: 'Elegant Mode',
    undo: 'Desegin',
    redo: 'Berregin',
    save: 'Gorde',
    saved: 'Gordeta',
    preview: 'Aurrebista',
    export: 'Esportatu',
    fitScreen: 'Doitu',
    fullscreen: 'Pantaila osoa',
    magicButton: 'Gabon Magia',
    home: 'Hasiera',
    tabTemplates: 'Txantiloiak',
    tabBackgrounds: 'Atzeko planoak',
    tabDraw: 'Marraztu',
    tabMagic: 'Pintzelak',
    tabElements: 'Elementuak',
    tabCharacters: 'Pertsonaiak',
    tabPhotos: 'Argazkiak',
    tabText: 'Testua',
    tabFrames: 'Markoak',
    tabAnimate: 'Animatu',
    tabEffects: 'Efektuak',
    tabMusic: 'Musika',
    inspectorTitle: 'Propietateak',
    canvasSettings: 'Mihisea',
    layers: 'Geruzak',
    timeline: 'Denbora-lerroa',
    play: 'Erreproduzitu',
    pause: 'Pausatu',
    duration: 'Iraupena',
    audio: 'Audioa',
    shakeGlobe: 'Astindu bola',
    toggleLights: 'Argiak',
    openGiftPreview: 'Ireki oparia',
    searchPlaceholder: 'Bilatu baliabideak...',
    favoritesOnly: 'Gogokoak',
    allCategories: 'Guztiak',
    uploadPhoto: 'Inportatu argazkia gailutik',
    localProcessingNote: 'Zure argazkiak gailuan bertan gordetzen dira.',
    recordVoice: 'Grabatu ahotsa',
    stopRecording: 'Gelditu grabazioa',
    importAudio: 'Inportatu abestia',
    gabonBeatsNote: 'Gabon Beats aplikazioarekin konektatzeko prest',
    exportTitle: 'Esportatu sorkuntza',
    exportDownload: 'Sortu eta deskargatu',
    exportShare: 'Partekatu',
    exportCancel: 'Utzi',
    exportRendering: 'Renderizatzen...',
    projectsTitle: 'Nire proiektuak',
    projectsEmpty: 'Oraindik ez duzu gordetako proiekturik. Sortu lehen postala hemen ikusteko.',
    importProject: 'Inportatu proiektua (.json)',
    exportProjectJson: 'Esportatu editagarria',
    duplicate: 'Bikoiztu',
    rename: 'Berrizendatu',
    delete: 'Ezabatu',
    open: 'Ireki',
    surpriseMe: 'Harritu nazazu',
    changeStyle: 'Aldatu estiloa',
    changeColors: 'Aldatu koloreak',
    addSnow: 'Gehitu elurra',
    turnOnLights: 'Piztu argiak',
    improveComp: 'Hobetu konposizioa',
    nightView: 'Gaueko ikuspegia',
    autoDecorate: 'Apainketa automatikoa',
  },
  en: {
    brandSub: 'Sortu magia · Create magic',
    welcomeHeroTitle: 'Design, paint, and animate unforgettable Christmas cards',
    welcomeHeroDesc:
      'A complete creative workshop for kids, families, and designers: magic brushes, original illustrations, photos, animations, and music ready to export.',
    actionCreateCard: 'Create a card',
    actionStartTemplate: 'Start from template',
    actionFreeDraw: 'Draw freely',
    actionDecorateTree: 'Decorate a tree',
    actionSnowglobe: 'Create snowglobe',
    actionPhotoCard: 'Photo postcard',
    actionMyProjects: 'Open my projects',
    workshopsTitle: 'Special workshops',
    workshopTree: 'Decorate your tree',
    workshopSnowman: 'Build your snowman',
    workshopSnowglobe: 'Snowglobe',
    workshopSurprise: 'Surprise card',
    workshopCrafts: 'Crafts workshop',
    featuredTemplates: 'Featured editable templates',
    openEditorNow: 'Open editor',
    noAccountNeeded: 'No sign-up required · Everything runs locally on your device',
    modeMagic: 'Magic Mode',
    modeElegant: 'Elegant Mode',
    undo: 'Undo',
    redo: 'Redo',
    save: 'Save',
    saved: 'Saved',
    preview: 'Preview',
    export: 'Export',
    fitScreen: 'Fit',
    fullscreen: 'Fullscreen',
    magicButton: 'Holiday Magic',
    home: 'Home',
    tabTemplates: 'Templates',
    tabBackgrounds: 'Backgrounds',
    tabDraw: 'Draw',
    tabMagic: 'Brushes',
    tabElements: 'Elements',
    tabCharacters: 'Characters',
    tabPhotos: 'Photos',
    tabText: 'Text',
    tabFrames: 'Frames',
    tabAnimate: 'Animate',
    tabEffects: 'Effects',
    tabMusic: 'Music',
    inspectorTitle: 'Properties',
    canvasSettings: 'Canvas',
    layers: 'Layers',
    timeline: 'Timeline',
    play: 'Play',
    pause: 'Pause',
    duration: 'Duration',
    audio: 'Audio',
    shakeGlobe: 'Shake globe',
    toggleLights: 'Lights',
    openGiftPreview: 'Open gift',
    searchPlaceholder: 'Search assets...',
    favoritesOnly: 'Favorites',
    allCategories: 'All',
    uploadPhoto: 'Import photo from device',
    localProcessingNote: 'Your photos stay 100% locally on your device.',
    recordVoice: 'Record voice',
    stopRecording: 'Stop recording',
    importAudio: 'Import song',
    gabonBeatsNote: 'Ready for future Gabon Beats integration',
    exportTitle: 'Export creation',
    exportDownload: 'Render & download',
    exportShare: 'Share',
    exportCancel: 'Cancel',
    exportRendering: 'Rendering...',
    projectsTitle: 'My projects',
    projectsEmpty: 'You have no saved projects yet. Create your first holiday card to see it here.',
    importProject: 'Import project (.json)',
    exportProjectJson: 'Export editable',
    duplicate: 'Duplicate',
    rename: 'Rename',
    delete: 'Delete',
    open: 'Open',
    surpriseMe: 'Surprise me',
    changeStyle: 'Switch style',
    changeColors: 'Change colors',
    addSnow: 'Add snow',
    turnOnLights: 'Turn on lights',
    improveComp: 'Refine layout',
    nightView: 'Night view',
    autoDecorate: 'Auto-decorate',
  },
};

export interface PresetGreeting {
  lang: Language;
  title: string;
  subtitle: string;
}

export const PRESET_GREETINGS: PresetGreeting[] = [
  { lang: 'es', title: '¡Saludos desde Gureworld!', subtitle: 'Un abrazo luminoso desde Kimu Plaza y el Valle Vasco' },
  { lang: 'eu', title: 'Agurrak Gure Haranetik!', subtitle: 'Kimu Plazako magia eta musika bihotzez bidaltzen' },
  { lang: 'en', title: 'Greetings from Gureworld!', subtitle: 'Sending warmth, music, and adventure from our Valley' },
  { lang: 'eu', title: 'Zorionak eta Urte Berri On!', subtitle: 'Bihotzez gure etxetik zuenera' },
  { lang: 'eu', title: 'Eguberri On!', subtitle: 'Bakea, argia eta maitasuna Gabon hauetan' },
  { lang: 'eu', title: 'Olentzero eta Mari Domingi', subtitle: 'Gure mendietatik magia eta poza dakarte' },
  { lang: 'es', title: '¡Feliz Navidad!', subtitle: 'Que la magia ilumine cada rincón de vuestro hogar' },
  { lang: 'es', title: 'Felices Fiestas', subtitle: 'Con todo nuestro cariño para este nuevo año' },
  { lang: 'es', title: '¡Zorionak y Felicidades!', subtitle: 'Brindemos por los momentos inolvidables en el valle' },
  { lang: 'en', title: 'Merry Christmas!', subtitle: 'Wishing you warmth, wonder, and quiet joy' },
  { lang: 'en', title: 'Season’s Greetings', subtitle: 'May your days glow with love, curiosity, and laughter' },
  { lang: 'en', title: 'Happy New Year!', subtitle: 'Sending festive magic from our home to yours' },
];

export type FontCategory = 'script' | 'serif' | 'playful' | 'handwritten' | 'modern';

export interface CardFontEntry {
  id: string;
  label: string;
  style: string;
  category: FontCategory;
}

export const FONT_CATEGORIES: Array<{ id: 'all' | FontCategory; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'script', label: 'Caligráfica' },
  { id: 'serif', label: 'Elegante' },
  { id: 'playful', label: 'Divertida' },
  { id: 'handwritten', label: 'Manuscrita' },
  { id: 'modern', label: 'Moderna' },
];

export const CARD_FONTS: CardFontEntry[] = [
  // Caligráfica / Script
  { id: 'Great Vibes', label: 'Great Vibes', style: 'Caligráfica gala', category: 'script' },
  { id: 'Dancing Script', label: 'Dancing Script', style: 'Caligráfica viva', category: 'script' },
  // Elegante / Serif & Display
  { id: 'Fraunces', label: 'Fraunces', style: 'Cuento del Valle', category: 'serif' },
  { id: 'Playfair Display', label: 'Playfair Display', style: 'Editorial clásica', category: 'serif' },
  { id: 'Cinzel Decorative', label: 'Cinzel Decorative', style: 'Diploma & Gala', category: 'serif' },
  // Divertida e Infantil
  { id: 'Fredoka', label: 'Fredoka', style: 'Storybook Gureworld', category: 'playful' },
  { id: 'Baloo 2', label: 'Baloo 2', style: 'Alegre redondeada', category: 'playful' },
  // Manuscrita y Artesanal
  { id: 'Caveat', label: 'Caveat', style: 'Carta a mano', category: 'handwritten' },
  { id: 'Patrick Hand', label: 'Patrick Hand', style: 'Rotulador limpio', category: 'handwritten' },
  { id: 'Amatic SC', label: 'Amatic SC', style: 'Cartel artesanal', category: 'handwritten' },
  // Moderna y Limpia
  { id: 'Nunito', label: 'Nunito', style: 'Suave y legible', category: 'modern' },
];

export const FONT_PAIRINGS = [
  { name: 'Valle Storybook', title: 'Fraunces', subtitle: 'Nunito' },
  { name: 'Caligrafía Mágica', title: 'Great Vibes', subtitle: 'Playfair Display' },
  { name: 'Taller Infantil', title: 'Fredoka', subtitle: 'Caveat' },
  { name: 'Aventura Divertida', title: 'Baloo 2', subtitle: 'Nunito' },
  { name: 'Carta Ilustrada', title: 'Dancing Script', subtitle: 'Patrick Hand' },
  { name: 'Diploma de Gala', title: 'Cinzel Decorative', subtitle: 'Playfair Display' },
  { name: 'Pizarra Artesanal', title: 'Amatic SC', subtitle: 'Caveat' },
];

export const CHRISTMAS_PALETTES = [
  { name: 'Valle de Gureworld', colors: ['#0D3B32', '#2EA873', '#FBBF24', '#FFF8DF', '#1B5E7A'] },
  { name: 'Gabon Clásico', colors: ['#0E2F24', '#B91C2E', '#DFC075', '#FAF7F0', '#1E4D3B'] },
  { name: 'Noche Sinfónica', colors: ['#191336', '#5B2A63', '#FBBF24', '#F4F7FA', '#38BDF8'] },
  { name: 'Nórdico Invierno', colors: ['#F2EDE4', '#C44536', '#283D3B', '#D6B88D', '#772E25'] },
  { name: 'Bosque de Bira', colors: ['#0A2C22', '#1C5E44', '#D9E5E0', '#E5B869', '#DC2626'] },
  { name: 'Champán Minimal', colors: ['#181B20', '#2D323B', '#C9A24D', '#F5F2EB', '#8E7540'] },
];
