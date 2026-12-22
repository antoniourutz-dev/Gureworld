import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';

export type Illustration = 'hedy' | 'rosalind' | 'katherine' | 'oak' | 'txalaparta' | 'astrolabe';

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
