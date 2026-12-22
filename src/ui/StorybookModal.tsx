import { ReadingLab, type Illustration } from './ReadingLab';
import { translator } from '../valley/puzzles';
import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Coins, Sparkles, X } from 'lucide-react';
import { AcademyId, AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';

interface StorybookModalProps {
  subject?: AcademyId;
  language: AppLanguage;
  readStories: string[];
  onCompleteStory: (storyId: string) => void;
  onClose: () => void;
}

interface InteractiveStory {
  id: string;
  accent: string;
  subject: Record<AppLanguage, string>;
  title: Record<AppLanguage, string>;
  pages: Record<AppLanguage, string[]>;
  question: Record<AppLanguage, string>;
  options: Record<AppLanguage, string[]>;
  correctIdx: number;
  illustration: Illustration;
}

export const INTERACTIVE_STORIES: InteractiveStory[] = [
  {
    id: 'story_hedy_lamarr',
    accent: '#e879f9',
    subject: { es: 'Ciencia y Tecnología', eu: 'Zientzia eta Teknologia', en: 'Science & Tech' },
    title: {
      es: 'Hedy Lamarr y la Señal Secreta',
      eu: 'Hedy Lamarr eta Seinale Sekretua',
      en: 'Hedy Lamarr and the Secret Signal',
    },
    pages: {
      es: [
        'En los años 40, todo el mundo conocía a Hedy Lamarr por sus películas en Hollywood. Pero al volver a casa, su verdadera pasión era inventar en su taller lleno de planos y herramientas.',
        'Junto al compositor George Antheil tuvo una idea genial inspirada en las 88 teclas de una pianola: hacer que una señal de radio saltara rápidamente de una frecuencia a otra para que una interferencia en un canal no cortara toda la conversación.',
        'La clave era que emisor y receptor cambiaran a la vez. A este baile coordinado se le llama «salto de frecuencia».',
      ],
      eu: [
        '1940ko hamarkadan mundu osoak ezagutzen zuen Hedy Lamarr zinemagatik. Baina etxera itzultzean, bere benetako pasioa asmakizunak diseinatzea zen plano eta tresnez betetako mahaian.',
        'George Antheil musikariarekin batera pianola baten 88 tekletan inspiratutako ideia bikaina izan zuen: irrati-seinale batek maiztasunez azkar salto egitea interferentziak murrizteko.',
        'Igorleak eta hartzaileak aldi berean aldatu behar zuten maiztasuna. Dantza koordinatu horri «maiztasun-jauzia» deritzo.',
      ],
      en: [
        'In the 1940s, the whole world knew Hedy Lamarr as a movie star. Yet back home, her greatest joy was drafting bold inventions at her workbench late into the night.',
        'Working with composer George Antheil, she drew inspiration from the 88 keys of a player piano: making a radio signal rapidly hop across frequencies to reduce interference.',
        'The trick was to make the sender and receiver change together. That coordinated dance is called frequency hopping.',
      ],
    },
    question: {
      es: '¿Qué instrumento musical inspiró el invento del salto de frecuencia de Hedy Lamarr?',
      eu: 'Zein musika-tresnak inspiratu zuen Hedy Lamarren maiztasun-jauzien asmakizuna?',
      en: 'Which musical instrument inspired Hedy Lamarr’s frequency-hopping invention?',
    },
    options: {
      es: ['Una pianola de 88 teclas', 'Una trompeta de bronce', 'Un tambor gigante'],
      eu: ['88 teklako pianola batek', 'Brontzezko tronpeta batek', 'Danbor erraldoi batek'],
      en: ['An 88-key player piano', 'A brass trumpet', 'A giant drum'],
    },
    correctIdx: 0,
    illustration: 'hedy',
  },
  {
    id: 'story_rosalind_franklin',
    accent: '#4ade80',
    subject: { es: 'Naturaleza y Biología', eu: 'Natura eta Biologia', en: 'Nature & Biology' },
    title: {
      es: 'Rosalind Franklin y la Foto 51',
      eu: 'Rosalind Franklin eta 51. Argazkia',
      en: 'Rosalind Franklin and Photo 51',
    },
    pages: {
      es: [
        'Todas las células vivas —desde un roble vasco hasta una abeja o tú mismo— guardan un libro de instrucciones microscópico llamado ADN. Pero en 1952 nadie sabía qué forma tenía.',
        'Rosalind Franklin y su equipo dirigieron rayos X hacia fibras de ADN. En la película apareció un patrón de manchas. Lo conocemos como «Foto 51».',
        'En el centro de la Foto 51 brillaba una equis perfecta: una pista esencial para descubrir la forma del ADN. Imagina una escalera que se retuerce sobre sí misma. Es la doble hélice.',
      ],
      eu: [
        'Zelula bizi guztiek —haritz batek, erle batek edo zuk zeuk— DNA izeneko jarraibide-liburu mikroskopikoa gordetzen dute. Baina 1952an inork ez zekien zer forma zuen.',
        'Rosalind Franklin kimikariak X izpien kamera oso zehatza hobetu zuen eta DNAren itzal kristalinoa argazkitan harrapatzea lortu zuen: «51. Argazkia» historikoa.',
        'Argazkiaren erdian X perfektu bat agertu zen: DNAren egitura ulertzeko aztarna garrantzitsua. Imajinatu eskailera kiribil bat, helize bikoitza.',
      ],
      en: [
        'Every living cell—from a Basque oak tree to a honeybee to you—carries a microscopic instruction book called DNA. Yet in 1952, nobody knew its three-dimensional shape.',
        'Rosalind Franklin and her team directed X-rays at DNA fibres. A pattern of spots appeared on the film. We know it as Photo 51.',
        'At the center of Photo 51 shone a crisp X pattern—a clue to the structure of DNA. Picture a twisting ladder, the double helix.',
      ],
    },
    question: {
      es: '¿Qué forma reveló la famosa Foto 51 tomada por Rosalind Franklin?',
      eu: 'Zer forma frogatu zuen Rosalind Franklinek ateratako 51. Argazkiak?',
      en: 'What shape did Rosalind Franklin’s famous Photo 51 reveal for DNA?',
    },
    options: {
      es: ['Un cubo plano', 'Una doble hélice en espiral', 'Una esfera hueca'],
      eu: ['Kubo laua', 'Helize bikoitz kiribila', 'Esfera hutsa'],
      en: ['A flat cube', 'A spiral double helix', 'A hollow sphere'],
    },
    correctIdx: 1,
    illustration: 'rosalind',
  },
  {
    id: 'story_katherine_johnson',
    accent: '#38bdf8',
    subject: { es: 'Matemáticas y Espacio', eu: 'Matematika eta Espazioa', en: 'Math & Space' },
    title: {
      es: 'Katherine Johnson y la Ruta a la Luna',
      eu: 'Katherine Johnson eta Ilargirako Bidea',
      en: 'Katherine Johnson and the Path to the Moon',
    },
    pages: {
      es: [
        'Desde niña, Katherine Johnson contaba todo lo que veía: los escalones de su calle, los platos de la cocina y las estrellas del cielo nocturno.',
        'Cuando llegó a la NASA, las primeras computadoras electrónicas todavía cometían errores. El astronauta John Glenn dijo antes de despegar: «Si Katherine revisa los números y dice que están bien, despego».',
        'Katherine también ayudó a calcular trayectorias para el programa Apolo. El reto era llegar a la Luna y encontrar el camino de vuelta a casa.',
      ],
      eu: [
        'Txikitatik, Katherine Johnsonek ikusten zuen guztia zenbatzen zuen: kaleko eskailerak, sukaldeko platerak eta gaueko zeruko izarrak.',
        'NASAra iritsi zenean, lehen ordenagailu elektronikoek akatsak egiten zituzten oraindik. John Glenn astronautak esan zuen: «Katherinek zenbakiak egiaztatzen baditu, aireratzeko prest nago».',
        'Katherinek Apollo programako ibilbideak kalkulatzen ere lagundu zuen. Erronka Ilargira iritsi eta etxerako bidea aurkitzea zen.',
      ],
      en: [
        'Even as a child, Katherine Johnson loved counting everything—steps down the road, dishes in the kitchen, and stars shimmering overhead.',
        'When she joined NASA, early electronic computers still made glitches. Astronaut John Glenn famously asked: "If Katherine says the numbers are good, then I’m ready to go."',
        'Katherine also helped calculate flight paths for the Apollo programme. The challenge was to reach the Moon and find the way home again.',
      ],
    },
    question: {
      es: '¿Qué calculó Katherine Johnson para ayudar a las misiones espaciales de la NASA?',
      eu: 'Zer kalkulatu zuen Katherine Johnsonek NASAko espazio-misioetan laguntzeko?',
      en: 'What did Katherine Johnson calculate to guide NASA’s space missions?',
    },
    options: {
      es: ['Las trayectorias orbitales de las naves', 'El sabor de la comida espacial', 'El color de los trajes'],
      eu: ['Espazio-ontzien ibilbide orbitalak', 'Espazioko janariaren zaporea', 'Jantzien kolorea'],
      en: ['Exact orbital flight trajectories', 'The flavor of space food', 'The color of spacesuits'],
    },
    correctIdx: 0,
    illustration: 'katherine',
  },
  {
    id: 'story_gernika_oak',
    accent: '#34d399',
    subject: { es: 'Euskera y Cultura Vasca', eu: 'Euskara eta Euskal Kultura', en: 'Basque Heritage' },
    title: {
      es: 'El Secreto del Roble de Gernika',
      eu: 'Gernikako Arbolaren Sekretua',
      en: 'The Secret of the Oak of Gernika',
    },
    pages: {
      es: [
        'En el corazón de Bizkaia crece un árbol muy especial llamado Gernikako Arbola, un roble (haritza) bajo cuya sombra la gente se reunía desde hace siglos para dialogar y acordar leyes justas.',
        'Cuando un roble envejece, sus bellotas (ezkurrak) se plantan con enorme cariño para que un roble hijo tome el relevo y siga dando sombra a las nuevas generaciones.',
        'Además de ser símbolo de paz y encuentro, un solo roble adulto cobija a cientos de insectos, pájaros y hongos: ¡es un verdadero puente entre la cultura vasca y la naturaleza viva!',
      ],
      eu: [
        'Bizkaiaren bihotzean zuhaitz berezi bat hazten da: Gernikako Arbola. Mendeetan zehar bere itzalpean bildu dira herritarrak hitz egiteko eta lege bidezkoak adosteko.',
        'Haritz zaharra ahultzen denean, bere ezkurretatik sortutako haritz semea landatzen da, belaunaldi berriei itzala eta indarra ematen jarrai dezan.',
        'Bakearen eta elkargunearen ikur izateaz gain, haritz heldu bakar batek ehunka txori, intsektu eta landare babesten ditu: kulturaren eta naturaren arteko zubi bizia da!',
      ],
      en: [
        'In the heart of Bizkaia stands Gernikako Arbola—a treasured Basque oak tree (haritza) beneath whose branches communities gathered for centuries to talk and agree on fair laws.',
        'Whenever an ancient oak grows old, acorns (ezkurrak) from its own branches are carefully sprouted so a new generation of oak continues the living tradition.',
        'Beyond symbolizing peace and community, a single mature oak shelters hundreds of birds, insects, and mosses—bridging Basque heritage and living biodiversity!',
      ],
    },
    question: {
      es: '¿Cómo se dice «roble» en euskera?',
      eu: 'Zertatik hazten da Gernikako Arbolaren ondorengoa?',
      en: 'What is the Basque word for an oak tree?',
    },
    options: {
      es: ['Haritza', 'Ibaia', 'Txoria'],
      eu: ['Bere ezkurretatik (bellotak)', 'Itsasoko hareatik', 'Hodei urdinetatik'],
      en: ['Haritza', 'Ibaia', 'Txoria'],
    },
    correctIdx: 0,
    illustration: 'oak',
  },
  {
    id: 'story_txalaparta_wind',
    accent: '#fbbf24',
    subject: { es: 'Música y Ritmo', eu: 'Musika eta Erritmoa', en: 'Music & Rhythm' },
    title: {
      es: 'La Txalaparta del Viento',
      eu: 'Haizearen Txalaparta',
      en: 'The Txalaparta of the Wind',
    },
    pages: {
      es: [
        'Hace generaciones, en los caseríos vascos, tras elaborar la sidra de manzana, dos personas golpeaban grandes tablones de madera con cuatro palos llamados makilak para avisar a los vecinos de la fiesta.',
        'Lo más mágico de la txalaparta es que nunca se toca solo: una persona propone un ritmo llamado «ttakun» y su compañera responde rellenando los silencios con el «herrena», como si conversaran sin palabras.',
        'Cada madera suena distinto —el aliso cálido, el castaño brillante o la piedra cristalina— demostrando que escuchar al otro es el secreto de toda gran música.',
      ],
      eu: [
        'Duela belaunaldi asko, Euskal Herriko baserrietan sagardoa egin ondoren, bi lagunek egurrezko ohol handiak jotzen zituzten lau makilarekin auzokoak festara deitzeko.',
        'Txalapartaren magiarik handiena da ezin dela bakarrik jo: batek «ttakun» erritmoa proposatzen du eta besteak isiluneak betetzen ditu «herrena» erantzunez, hitzik gabeko elkarrizketa batean.',
        'Egur bakoitzak tinbre desberdina du —haltza beroa, gaztainondo argia edo harri kristalinoa—, musika handiaren sekretua bestea entzutea dela erakutsiz.',
      ],
      en: [
        'Generations ago in Basque farmhouses, after pressing apples into cider, two musicians struck wooden planks with four batons called makilak to invite neighbors to celebrate.',
        'The magic of the txalaparta is that it is always a dialogue: one player sets a steady heartbeat called "ttakun" while the partner weaves answering beats ("herrena") into the spaces between.',
        'Different woods—warm alder, bright chestnut, or ringing stone—give each plank its own voice, proving that listening to each other is the heart of great music.',
      ],
    },
    question: {
      es: '¿Qué hace tan especial la forma de tocar la txalaparta?',
      eu: 'Zerk egiten du hain berezi txalaparta jotzeko modua?',
      en: 'What makes playing the txalaparta so special?',
    },
    options: {
      es: ['Se toca solo con los pies', 'Dos personas dialogan alternando golpes y silencios', 'Funciona con baterías eléctricas'],
      eu: ['Oinekin bakarrik jotzen da', 'Bi lagunek elkarrizketa musikala sortzen dute txandaka', 'Bateria elektrikoekin dabil'],
      en: ['It is played only with feet', 'Two players converse by alternating beats and spaces', 'It runs on electric batteries'],
    },
    correctIdx: 1,
    illustration: 'txalaparta',
  },
  {
    id: 'story_historia_voyage',
    accent: '#d97706',
    subject: { es: 'Historia Universal', eu: 'Historia Unibertsala', en: 'World History' },
    title: {
      es: 'Hipatia, Elkano y las Estrellas del Saber',
      eu: 'Hipatia, Elkano eta Jakintzaren Izarrak',
      en: 'Hypatia, Elkano & the Stars of Wisdom',
    },
    pages: {
      es: [
        'En el siglo IV, en la soleada Alejandría, la astrónoma y matemática Hipatia enseñaba a sus estudiantes a leer el cielo nocturno usando discos de latón grabados llamados astrolabios.',
        'Más de mil años después, en 1522, el navegante vasco Juan Sebastián Elkano miró esas mismas estrellas y brújulas para cruzar océanos desconocidos y completar la primera vuelta al mundo en la Nao Victoria.',
        'Así viaja la Historia: cada generación recoge las preguntas, mapas e inventos del pasado y abre nuevos caminos para comprender nuestro planeta.',
      ],
      eu: [
        'IV. mendean, Alexandriako eguzkipean, Hipatia astronomo eta matematikariak gaueko zerua irakurtzen irakasten zien ikasleei letoizko astrolabioak erabiliz.',
        'Mila urte baino gehiago geroago, 1522an, Juan Sebastian Elkano getariar nabigatzaileak izar haiei eta iparrorratzari begiratu zien ozeanoak zeharkatu eta Victoria Naoan munduari lehen bira osatzeko.',
        'Horrela bidaiatzen du Historiak: belaunaldi bakoitzak iraganeko mapak eta asmakizunak jasotzen ditu etorkizuneko bide berriak irekitzeko.',
      ],
      en: [
        'In the 4th century, beneath the skies of Alexandria, astronomer and mathematician Hypatia taught students how to read the heavens with engraved brass discs called astrolabes.',
        'Over a thousand years later, in 1522, Basque navigator Juan Sebastián Elkano followed those same stars and a magnetic compass across uncharted oceans to complete Earth’s first circumnavigation aboard Nao Victoria.',
        'That is how History connects us: every generation inherits questions, maps, and tools from the past to illuminate new horizons ahead.',
      ],
    },
    question: {
      es: '¿Qué instrumento usaba Hipatia para estudiar la posición de las estrellas?',
      eu: 'Zein tresna erabiltzen zuen Hipatiak izarren kokapena neurtzeko?',
      en: 'Which sky-measuring instrument did Hypatia use to chart the stars?',
    },
    options: {
      es: ['El astrolabio de latón', 'El microondas moderno', 'La locomotora de vapor'],
      eu: ['Letoizko astrolabioa', 'Mikrouhin labea', 'Lurrun-tren makina'],
      en: ['The brass astrolabe', 'The microwave oven', 'The steam locomotive'],
    },
    correctIdx: 0,
    illustration: 'astrolabe',
  },
];

const StoryIllustration: React.FC<{ kind: InteractiveStory['illustration']; accent: string }> = ({
  kind,
  accent,
}) => {
  return (
    <div className="w-full h-40 rounded-xl overflow-hidden border border-white/10 bg-[#0b1322] flex items-center justify-center relative">
      <svg viewBox="0 0 360 150" className="w-full h-full">
        <defs>
          <radialGradient id={`g-${kind}`} cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0b1322" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="150" fill="#0b1322" />
        <rect width="360" height="150" fill={`url(#g-${kind})`} />

        {kind === 'hedy' && (
          <g>
            {/* Piano keys + hopping radio sine waves */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <rect
                key={i}
                x={62 + i * 24}
                y={96}
                width={20}
                height={38}
                rx={3}
                fill="#f8fafc"
                stroke="#334155"
              />
            ))}
            {[0, 1, 3, 4, 5, 7, 8].map((i) => (
              <rect key={i} x={75 + i * 24} y={96} width={12} height={22} rx={2} fill="#1e1b4b" />
            ))}
            <path
              d="M 40 55 Q 85 18 130 55 T 220 45 T 320 50"
              fill="none"
              stroke="#e879f9"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="130" cy="55" r="6" fill="#38bdf8" />
            <circle cx="220" cy="45" r="6" fill="#fde047" />
            <circle cx="310" cy="50" r="6" fill="#e879f9" />
          </g>
        )}

        {kind === 'rosalind' && (
          <g>
            {/* Photo 51 X diffraction + Double Helix */}
            <circle cx="110" cy="75" r="46" fill="#0f172a" stroke="#4ade80" strokeWidth="2.5" />
            <line x1="78" y1="43" x2="142" y2="107" stroke="#86efac" strokeWidth="4" strokeDasharray="6 6" />
            <line x1="142" y1="43" x2="78" y2="107" stroke="#86efac" strokeWidth="4" strokeDasharray="6 6" />
            <path
              d="M 195 30 C 235 45, 235 65, 195 80 C 155 95, 235 110, 275 125"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
            />
            <path
              d="M 275 30 C 235 45, 235 65, 275 80 C 315 95, 235 110, 195 125"
              fill="none"
              stroke="#4ade80"
              strokeWidth="4"
            />
            {[42, 60, 78, 96, 114].map((y, idx) => (
              <line key={idx} x1="210" y1={y} x2="260" y2={y} stroke="#fde047" strokeWidth="2.5" />
            ))}
          </g>
        )}

        {kind === 'katherine' && (
          <g>
            {/* Earth, curved orbital trajectory, and Moon */}
            <circle cx="80" cy="108" r="28" fill="#0284c7" stroke="#7dd3fc" strokeWidth="2" />
            <path d="M 66 96 Q 82 90 92 104 Q 82 118 68 112 Z" fill="#22c55e" />
            <circle cx="285" cy="46" r="18" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
            <circle cx="280" cy="42" r="4" fill="#cbd5e1" />
            <circle cx="292" cy="52" r="3" fill="#cbd5e1" />
            <path
              d="M 96 86 C 140 28, 220 22, 268 46"
              fill="none"
              stroke="#fde047"
              strokeWidth="3"
              strokeDasharray="6 5"
            />
            <polygon points="196,28 212,34 198,42" fill="#ffffff" />
          </g>
        )}

        {kind === 'oak' && (
          <g>
            {/* Rolling Basque hill + lush Oak of Gernika */}
            <ellipse cx="180" cy="145" rx="170" ry="34" fill="#166534" />
            <rect x="168" y="80" width="24" height="50" rx="4" fill="#78350f" />
            <circle cx="180" cy="58" r="34" fill="#22c55e" />
            <circle cx="146" cy="70" r="24" fill="#16a34a" />
            <circle cx="214" cy="70" r="24" fill="#16a34a" />
            <circle cx="180" cy="42" r="22" fill="#4ade80" />
            <circle cx="122" cy="126" r="6" fill="#b45309" />
            <circle cx="240" cy="124" r="6" fill="#b45309" />
          </g>
        )}

        {kind === 'txalaparta' && (
          <g>
            {/* Wooden txalaparta planks + makilak batons + sound rings */}
            <rect x="70" y="92" width="220" height="14" rx="4" fill="#b45309" stroke="#fde68a" />
            <rect x="85" y="112" width="190" height="12" rx="4" fill="#92400e" />
            <line x1="130" y1="42" x2="146" y2="88" stroke="#fef3c7" strokeWidth="7" strokeLinecap="round" />
            <line x1="230" y1="42" x2="214" y2="88" stroke="#fef3c7" strokeWidth="7" strokeLinecap="round" />
            <path d="M 110 56 Q 180 18 250 56" fill="none" stroke="#fbbf24" strokeWidth="3" />
            <path d="M 130 68 Q 180 38 230 68" fill="none" stroke="#fde047" strokeWidth="2.5" opacity="0.7" />
          </g>
        )}

        {kind === 'astrolabe' && (
          <g>
            {/* Stars + Golden Brass Astrolabe + Nao Victoria Sail */}
            <circle cx="52" cy="34" r="2.5" fill="#fef08a" />
            <circle cx="95" cy="24" r="2" fill="#fef08a" />
            <circle cx="290" cy="32" r="2.5" fill="#fef08a" />
            <circle cx="115" cy="76" r="40" fill="none" stroke="#f59e0b" strokeWidth="4.5" />
            <circle cx="115" cy="76" r="27" fill="none" stroke="#fde68a" strokeWidth="2.5" />
            <circle cx="115" cy="76" r="12" fill="#d97706" />
            <line x1="72" y1="76" x2="158" y2="76" stroke="#fcd34d" strokeWidth="2" />
            <line x1="115" y1="33" x2="115" y2="119" stroke="#fcd34d" strokeWidth="2" />
            <rect x="195" y="116" width="110" height="18" fill="#0369a1" rx="4" />
            <path d="M 212 104 L 290 104 L 278 120 L 222 120 Z" fill="#92400e" stroke="#fde68a" strokeWidth="1.5" />
            <line x1="250" y1="46" x2="250" y2="104" stroke="#fef3c7" strokeWidth="3.5" />
            <path d="M 252 50 Q 284 72 252 94 Z" fill="#f8fafc" />
          </g>
        )}
      </svg>
    </div>
  );
};

const academyBook: Record<AcademyId, Illustration> = {
  historia:'astrolabe', ku:'katherine', natura:'rosalind', doinu:'txalaparta', zientzia:'hedy', bira:'oak',
};

export const StorybookModal: React.FC<StorybookModalProps> = ({
  language,
  readStories,
  subject,
  onCompleteStory,
  onClose,
}) => {
  const t=translator(language);
  const body=React.useRef<HTMLDivElement>(null);
  const [rewarded,setRewarded]=useState(false);
  const [selectedIdx, setSelectedIdx] = useState(()=> subject
    ? Math.max(0,INTERACTIVE_STORIES.findIndex(s=>s.illustration===academyBook[subject]))
    : 0);
  const currentTab=React.useRef<HTMLButtonElement>(null);
  React.useEffect(()=>{
    currentTab.current?.scrollIntoView({block:'nearest',inline:'nearest'});
  },[selectedIdx]);
  const [pageIdx, setPageIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [wrongMsg, setWrongMsg] = useState(false);

  const story = INTERACTIVE_STORIES[selectedIdx];
  const pages = story.pages[language];
  const isQuizPage = pageIdx === pages.length;
  const alreadyRead = readStories.includes(story.id);

  React.useEffect(()=>{
    body.current?.scrollTo(0,0);
  },[selectedIdx,pageIdx]);
  const switchStory = (idx: number) => {
    AudioManager.playUiClick();
    setRewarded(false);
    setSelectedIdx(idx);
    setPageIdx(0);
    setPickedOpt(null);
    setWrongMsg(false);
  };

  const handleAnswer = (optIdx: number) => {
    setPickedOpt(optIdx);
    if (optIdx === story.correctIdx) {
      setWrongMsg(false);
      AudioManager.playSuccess();
      if (!alreadyRead) {
        setRewarded(true);
        onCompleteStory(story.id);
      }
    } else {
      setWrongMsg(true);
      AudioManager.playPianoNote(196, 0.22, 0.75, 'txalaparta');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75">
      <div className="w-full max-w-3xl rounded-2xl border border-rose-400/35 bg-[#121927] text-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#162032]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {language === 'eu'
                  ? 'Haraneko Kronikak · Istorio Interaktiboak'
                  : language === 'en'
                    ? 'Valley Chronicles · Interactive Storybook'
                    : 'Crónicas del Valle · Historias Interactivas'}
              </h2>
              <p className="text-xs text-slate-300">
                {readStories.length}/{INTERACTIVE_STORIES.length}{' '}
                {language === 'eu' ? 'istorio osatuta' : language === 'en' ? 'stories completed' : 'historias completadas'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Cerrar','Itxi','Close')}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Story Selector Tabs */}
        <div className="px-5 pt-3 pb-2 flex gap-2 overflow-x-auto border-b border-white/10">
          {INTERACTIVE_STORIES.map((s, idx) => {
            const done = readStories.includes(s.id);
            const active = idx === selectedIdx;
            return (
              <button
                key={s.id}
                type="button"
                ref={active?currentTab:undefined}
                aria-pressed={active}
                onClick={() => switchStory(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{s.title[language]}</span>
              </button>
            );
          })}
        </div>

        {/* Story Body */}
        <div ref={body} className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-slate-950"
              style={{ backgroundColor: story.accent }}
            >
              {story.subject[language]}
            </span>
            <span className="text-xs text-slate-400">
              {isQuizPage
                ? language === 'eu'
                  ? 'Azken Galdera'
                  : language === 'en'
                    ? 'Discovery Check'
                    : 'Reto de la Historia'
                : `${pageIdx + 1} / ${pages.length}`}
            </span>
          </div>

          <h3 className="text-xl font-bold text-white">{story.title[language]}</h3>

          <StoryIllustration kind={story.illustration} accent={story.accent} />

          {!isQuizPage ? (
            <>
            <p className="text-sm sm:text-base leading-relaxed text-slate-200 bg-white/5 border border-white/10 rounded-xl p-4 min-h-[104px]">
              {pages[pageIdx]}
            </p>
            {pageIdx===1 && <ReadingLab key={story.id} kind={story.illustration} lang={language}/>}
            </>
          ) : (
            <div className="space-y-3 bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="text-sm font-semibold text-white">{story.question[language]}</div>
              <div className="grid gap-2">
                {story.options[language].map((opt, idx) => {
                  const isCorrect = idx === story.correctIdx;
                  const chosen = pickedOpt === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={pickedOpt===story.correctIdx}
                      onClick={() => handleAnswer(idx)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                        chosen && isCorrect
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                          : chosen && !isCorrect
                            ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                            : 'bg-[#172235] hover:bg-[#1e2d45] border-white/10 text-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {wrongMsg && <div role="status" className="text-sm text-rose-200">
                <button className="underline min-h-11" onClick={()=>{setPageIdx(({hedy:1,rosalind:2,katherine:2,oak:language==='eu'?1:0,txalaparta:1,astrolabe:0})[story.illustration]);setWrongMsg(false);setPickedOpt(null)}}>
                  {t('Busca la pista en el cuento','Bilatu pista ipuinean','Find the clue in the story')}
                </button>
              </div>}
              {pickedOpt===story.correctIdx && <div role="status" className="flex items-center gap-2 text-sm text-emerald-300 pt-1">
                <Sparkles size={18}/>
                {t('¡Historia completada!','Istorioa osatuta!','Story complete!')}
                {rewarded && <span className="inline-flex items-center gap-1">+40 XP · +35 <Coins size={16}/></span>}
              </div>}
            </div>
          )}

          {/* Page Navigation Footer */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={pageIdx === 0}
              onClick={() => {
                AudioManager.playUiClick();
                setPageIdx((p) => Math.max(0, p - 1));
              }}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-40 text-sm font-semibold text-white flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              {language === 'eu' ? 'Aurrekoa' : language === 'en' ? 'Previous' : 'Anterior'}
            </button>

            {!isQuizPage ? (
              <button
                type="button"
                onClick={() => {
                  AudioManager.playUiClick();
                  setPageIdx((p) => p + 1);
                }}
                className="px-5 py-2 rounded-lg text-sm font-bold text-slate-950 flex items-center gap-1.5 hover:brightness-110"
                style={{ backgroundColor: story.accent }}
              >
                {pageIdx === pages.length - 1
                  ? language === 'eu'
                    ? 'Erronka Ireki'
                    : language === 'en'
                      ? 'Answer Discovery Check'
                      : 'Responder Reto'
                  : language === 'eu'
                    ? 'Hurrengoa'
                    : language === 'en'
                      ? 'Next Page'
                      : 'Siguiente'}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchStory((selectedIdx + 1) % INTERACTIVE_STORIES.length)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-sm font-semibold text-white flex items-center gap-1.5"
              >
                {language === 'eu' ? 'Hurrengo Istorioa' : language === 'en' ? 'Next Story' : 'Siguiente Historia'}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
