import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';

export type Illustration =
  | 'hedy'
  | 'rosalind'
  | 'katherine'
  | 'oak'
  | 'txalaparta'
  | 'astrolabe'
  | 'bertsolaritza'
  | 'galtzagorri'
  | 'flysch'
  | 'txalupa';

// Optional, unscored experiments. Both choices give an observation to take into the next page.
export function ReadingLab({ kind, lang }: { kind: Illustration; lang: AppLanguage }) {
  const t = translator(lang);
  const [picked, setPicked] = useState<number | null>(null);
  const lab = {
    hedy: {
      question: t(
        '¿Cómo harías que dos pianos lejanos tocasen la misma melodía a la vez?',
        'Nola joko lukete urrun dauden bi pianok doinu bera aldi berean?',
        'How could two distant pianos play the same tune together?',
      ),
      choices: [
        t('El mismo volumen', 'Bolumen bera', 'Same volume'),
        t('La misma partitura y pulso', 'Partitura eta pultsu bera', 'Same score and beat'),
      ],
      results: [
        t(
          'Suenan igual de fuerte, pero uno ya ha terminado y el otro sigue en el estribillo.',
          'Ozen berdin entzuten dira, baina bat amaitu da eta bestea leloan dabil.',
          'Both sound equally loud, yet one has finished while the other is still on the chorus.',
        ),
        t(
          'Con un inicio común, cada nota coincide. Esa coordinación también sirve para cambiar de frecuencia.',
          'Batera hasita, notak bat datoz. Koordinazio hori maiztasuna aldatzeko ere erabil daiteke.',
          'Start them together and the notes line up. That coordination can also guide frequency changes.',
        ),
      ],
    },
    rosalind: {
      question: t(
        'Una escalera de caracol proyecta una sombra. ¿Cómo averiguarías si gira?',
        'Eskailera kiribil batek itzala sortu du. Nola jakin biratzen den?',
        'A spiral staircase casts a shadow. How would you check whether it twists?',
      ),
      choices: [
        t('Mirar desde otro ángulo', 'Beste angelu batetik begiratu', 'Change the angle'),
        t('Ampliar la sombra', 'Itzala handitu', 'Enlarge the shadow'),
      ],
      results: [
        t(
          'Otra vista revela escalones que se ocultaban entre sí. Varias pistas ayudan a reconstruir una forma.',
          'Beste ikuspegiak ezkutuko mailak erakusten ditu. Hainbat aztarnak forma berreraikitzen laguntzen dute.',
          'A new view reveals steps hidden behind others. Multiple clues help us reconstruct a shape.',
        ),
        t(
          'Ahora ves mejor el contorno, pero los escalones ocultos siguen ocultos. Prueba otro ángulo.',
          'Orain ertza hobeto ikusten duzu, baina maila batzuk ezkutuan daude oraindik. Aldatu angelua.',
          'The outline is clearer, but hidden steps stay hidden. Try a new angle.',
        ),
      ],
    },
    katherine: {
      question: t(
        'Dos equipos calculan la misma ruta. Uno obtiene 48 km y el otro 84 km. ¿Qué comprobarías?',
        'Bi taldek bide bera kalkulatu dute. Batek 48 km lortu ditu eta besteak 84 km. Zer egiaztatuko zenuke?',
        'Two teams calculate the same route. One gets 48 km, the other 84 km. What do you check?',
      ),
      choices: [
        t('Hacer la media', 'Batezbestekoa egin', 'Take the mean'),
        t('Revisar cada paso', 'Urratsak berrikusi', 'Retrace the steps'),
      ],
      results: [
        t(
          'La media es 66 km. Aún ignoramos dónde se separan los cálculos.',
          'Batezbestekoa 66 km da. Oraindik ez dakigu non aldatu den kalkulua.',
          'The mean is 66 km. We still don’t know where the calculations diverge.',
        ),
        t(
          'En la primera línea alguien invirtió las cifras. Una segunda revisión ha descubierto el error.',
          'Lehen lerroan norbaitek zifrak alderantzikatu ditu. Bigarren berrikuspenak akatsa aurkitu du.',
          'Someone reversed the digits on line one. An independent check caught the mistake.',
        ),
      ],
    },
    oak: {
      question: t(
        'El roble envejece. ¿Qué guardarías para el futuro de la plaza?',
        'Haritza zahartzen ari da. Zer gordeko zenuke plazaren etorkizunerako?',
        'The oak is ageing. What would you keep for the future of the square?',
      ),
      choices: [
        t('Una bellota', 'Ezkur bat', 'An acorn'),
        t('Una hoja prensada', 'Hosto prentsatu bat', 'A pressed leaf'),
      ],
      results: [
        t(
          'La bellota puede germinar. Dentro de años, otro roble dará sombra a la plaza.',
          'Ezkurra erne daiteke. Urte batzuen buruan beste haritz batek itzala emango du plazan.',
          'The acorn can germinate. Years from now another oak may shade the square.',
        ),
        t(
          'La hoja conserva su forma en el cuaderno. Para tener otro árbol necesitaremos también una semilla.',
          'Hostoak bere itxura gordeko du koadernoan. Beste zuhaitz bat izateko hazia ere behar dugu.',
          'The leaf keeps its shape in your notebook. For another tree we also need a seed.',
        ),
      ],
    },
    txalaparta: {
      question: t(
        'Yo golpeo en el primer y tercer pulso. ¿Cuándo me contestas?',
        'Lehen eta hirugarren pultsuetan jotzen dut. Noiz erantzungo didazu?',
        'I strike on beats one and three. When do you answer?',
      ),
      choices: ['1 · 3', '2 · 4'],
      results: [
        t(
          'Nuestros golpes coinciden y quedan dos huecos. Prueba a llenarlos.',
          'Gure kolpeak batera doaz eta bi hutsune geratu dira. Saiatu betetzen.',
          'Our beats land together, leaving two gaps. Try filling them.',
        ),
        t(
          'Yo, tú, yo, tú. ¡Entre los dos mantenemos el pulso!',
          'Ni, zu, ni, zu. Bion artean pultsuari eutsi diogu!',
          'Me, you, me, you. Together we keep the beat!',
        ),
      ],
    },
    astrolabe: {
      question: t(
        'Estás en cubierta. ¿Qué dato quieres anotar en el cuaderno de viaje?',
        'Ontzian zaude. Zer idatzi nahi duzu bidaia koadernoan?',
        'You’re on deck. What will you record in the log?',
      ),
      choices: [
        t('Altura de una estrella', 'Izar baten altuera', 'Height of a star'),
        t('Rumbo de la nave', 'Ontziaren norabidea', 'Ship’s heading'),
      ],
      results: [
        t(
          'El astrolabio permite medir el ángulo entre el horizonte y el astro.',
          'Astrolabioarekin zerumugaren eta astroaren arteko angelua neur dezakezu.',
          'An astrolabe lets you measure the angle between a star and the horizon.',
        ),
        t(
          'La brújula te orienta con respecto al norte. Para observar las estrellas hace falta otro instrumento.',
          'Iparrorratzak iparra non dagoen adierazten du. Izarrak behatzeko beste tresna bat behar duzu.',
          'A compass shows direction relative to north. You need another instrument to study the stars.',
        ),
      ],
    },
    bertsolaritza: {
      question: t(
        'El bertsolari empieza cantando: «Goizean goiz jaiki eta / haranera noa...». ¿Qué cierre mantiene la rima en -oa?',
        'Bertsolariak kantatu du: «Goizean goiz jaiki eta / haranera noa...». Zein amaierak eusten dio -oa errimari?',
        'A bertsolari sings two lines ending in "-oa". Which closing word keeps the rhyme?',
      ),
      choices: [
        t('«...doinu goxoa!»', '«...doinu goxoa!»', '"...doinu goxoa!" (sweet tune)'),
        t('«...egun polita!»', '«...egun polita!»', '"...egun polita!" (nice day)'),
      ],
      results: [
        t(
          '¡Clavado! «noa / goxoa» enlazan el sonido final mientras la trikitixa marca el compás.',
          'Bikain! «noa / goxoa» amaierak ederki errimatzen dute trikitixaren erritmoan.',
          'Spot on! "noa / goxoa" lock the rhyme cleanly while the trikitixa accordion keeps the pulse.',
        ),
        t(
          'Tiene un bonito sentido, pero rompe la rima en «-oa». En bertsolaritza se piensa primero el último verso.',
          'Esanahi polita du, baina «-oa» errima hausten du. Bertsolaritzan azken puntua pentsatzen da lehenik.',
          'Lovely meaning, yet it breaks the "-oa" rhyme. Bertsolaris craft the closing punchline first!',
        ),
      ],
    },
    galtzagorri: {
      question: t(
        'Los galtzagorris gritan «Zer egin? Zer egin?» («¿Qué hacemos?»). Si les pides algo demasiado fácil, volverán enseguida. ¿Qué encargo les darías?',
        'Galtzagorriek «Zer egin? Zer egin?» oihukatzen dute. Zeregin errazegia emanez gero berehala itzuliko dira. Zer eskatuko zenieke?',
        'The galtzagorris shout "Zer egin?" ("What shall we do?"). What clever task keeps them happily busy?',
      ),
      choices: [
        t('Recoger tres manzanas', 'Hiru sagar biltzea', 'Pick three apples'),
        t('Contar cada ola del Cantábrico', 'Kantauriko olatu guztiak zenbatzea', 'Count every wave in the sea'),
      ],
      results: [
        t(
          '¡En un abrir y cerrar de ojos ya han traído un cesto entero y vuelven a pedir más trabajo!',
          'Begi-kliska batean saski osoa ekarri dute eta lan gehiago eskatzen ari dira berriro!',
          'In the blink of an eye they brought a whole basket—and are already asking for another job!',
        ),
        t(
          '¡Ingenioso! Igual que en los cuentos tradicionales, un reto imposible los mantiene riendo hasta el amanecer.',
          'Burutsua! Ipuin zaharretan bezala, erronka amaigabe batek barrez mantentzen ditu egunsentira arte.',
          'Clever! Just like in traditional Basque tales, an endless riddle keeps them laughing till dawn.',
        ),
      ],
    },
    flysch: {
      question: t(
        'En el acantilado del Flysch de Zumaia hay dos capas de roca apiladas: una abajo y otra arriba. ¿Cuál es más antigua?',
        'Zumaiako Flyscheko labarrean bi harri-geruza daude bata bestearen gainean. Zein da zaharragoa?',
        'In the Zumaia Flysch cliffs, two sedimentary layers sit stacked. Which layer is older?',
      ),
      choices: [
        t('La capa inferior', 'Beheko geruza', 'The lower layer'),
        t('La capa superior', 'Goiko geruza', 'The upper layer'),
      ],
      results: [
        t(
          '¡Exacto! Las rocas sedimentarias se depositan como páginas de un libro: lo que cayó primero queda debajo.',
          'Zuzen! Harri sedimentarioak liburu baten orriak bezala pilatzen dira: lehenengo jalkitakoa behean geratzen da.',
          'Right! Sedimentary rock builds up like pages in a stone book—earlier deposits lie underneath.',
        ),
        t(
          'La capa de arriba llegó millones de años después, cubriendo los fósiles que ya estaban en el fondo marino.',
          'Goiko geruza milioika urte geroago iritsi zen, itsas hondoan zeuden fosilak estaliz.',
          'The upper layer arrived millions of years later, burying earlier seabed fossils beneath it.',
        ),
      ],
    },
    txalupa: {
      question: t(
        'Dos marineros de costas distintas quieren intercambiar madera y pescado sin compartir diccionario. ¿Qué ayuda primero?',
        'Bi kostalde ezberdinetako marinelek egurra eta arraina trukatu nahi dituzte hiztegirik gabe. Zerk laguntzen du lehenik?',
        'Sailors from two distant shores want to trade timber and fish without a dictionary. What helps first?',
      ),
      choices: [
        t('Señalar objetos y pactar palabras cortas comunes', 'Objektuak seinalatu eta hitz labur komunak adostu', 'Point to items and agree on shared short words'),
        t('Hablar muy rápido cada uno en su idioma', 'Bakoitzak bere hizkuntzan oso azkar hitz egin', 'Speak very fast in separate languages'),
      ],
      results: [
        t(
          '¡Así nació el pidgin vasco-algonquino en Terranova! Palabras compartidas como «kapitaina» o «anai» unieron dos culturas.',
          'Horrela sortu zen euskal-algonkin pidgina Ternuan! «Kapitaina» edo «anai» bezalako hitzek bi kultura lotu zituzten.',
          'That is how the Basque-Algonquian pidgin was born in Newfoundland—shared words bridged two oceans!',
        ),
        t(
          'Hablar deprisa solo confunde más. Escuchar con paciencia y usar gestos claros siempre abre el entendimiento.',
          'Azkar hitz egiteak nahasmena handitzen du. Pazientziaz entzuteak eta keinu argiek irekitzen dute bidea.',
          'Rushing only adds confusion. Patient listening and clear gestures always build understanding.',
        ),
      ],
    },
  }[kind];
  return (
    <div className="rounded-xl bg-sky-950/60 p-4 border border-sky-300/25 space-y-3">
      <p className="font-bold text-sky-100">
        <Lightbulb className="inline mr-2 text-amber-300" size={18} />
        {lab.question}
      </p>
      <div className="flex flex-wrap gap-2">
        {lab.choices.map((choice, i) => (
          <button
            type="button"
            className="min-h-11 px-3 py-2 rounded-lg text-sm font-bold border border-sky-200/30 hover:bg-sky-900 aria-pressed:bg-sky-200 aria-pressed:text-slate-950"
            key={i}
            aria-pressed={i === picked}
            onClick={() => {
              setPicked(i);
              if (kind === 'txalaparta') AudioManager.playPianoNote(i ? 392 : 260, 0.5, 0.5, 'txalaparta');
              else AudioManager.playKimuChirp();
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      <p role="status" className="text-sm text-sky-100 empty:hidden">
        {picked !== null && lab.results[picked]}
      </p>
    </div>
  );
}
