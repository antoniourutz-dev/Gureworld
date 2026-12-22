import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';

// A page is earned on a completed trail. Calendar gaps never skip part of a story.
export const pagesPerTale = 6;
export const letterCount = 3 * pagesPerTale;
export function starLetter(page: number, lang: AppLanguage) {
  const t = translator(lang);
  const index = Math.max(0, Math.min(letterCount - 1, Math.trunc(page)));
  const step = index % pagesPerTale;
  const tales = [
    {
      title: t('El segundo cielo', 'Bigarren zerua', 'The second sky'),
      points: [
        [10, 54],
        [28, 74],
        [74, 74],
        [92, 54],
        [48, 54],
        [48, 9],
      ],
      // A paper sailboat on the river.
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [4, 5],
        [5, 3],
        [5, 0],
      ],
      text: [
        t(
          'Anoche se cayó una estrella al río. Iratxo metió la pata para rescatarla. ¡Ahora había cien!',
          'Bart izar bat ibaira erori zen. Iratxok hanka sartu zuen hura ateratzeko. Orain ehun zeuden!',
          'A star fell into the river. Iratxo dipped a paw in to rescue it. Now there were a hundred!',
        ),
        t(
          '«¡Quieto!», susurró Luma. Las ondas se apagaron. Las cien luces volvieron a ser una.',
          '«Geldi!», esan zuen Lumak isilka. Uhinak baretu ziren. Ehun argiak berriz ere bakarra ziren.',
          '“Hold still,” whispered Luma. The ripples faded. A hundred lights became one again.',
        ),
        t(
          'Lau contó dos lunas. Una encima del puente, otra debajo. Las dos tenían el mismo mordisco.',
          'Lauk bi ilargi zenbatu zituen. Bata zubiaren gainean, bestea azpian. Biei puska bera falta zitzaien.',
          'Lau counted two moons. One above the bridge, one below. Both had the same bite missing.',
        ),
        t(
          'Una nube tapó la luna de arriba. Txio, que vigilaba la de abajo, gritó «¡La mía también se ha ido!».',
          'Hodei batek goiko ilargia estali zuen. Txiok behekoari begira oihukatu zuen: «Nirea ere joan da!».',
          'A cloud covered the moon above. Txio watched the water. “Mine is gone too!”',
        ),
        t(
          'Ortz puso un espejo junto al río. Apareció una tercera luna. ¿Cuántas habría de verdad?',
          'Ortzek ispilu bat jarri zuen ibaiertzean. Hirugarren ilargi bat agertu zen. Benetan zenbat zeuden?',
          'Ortz set a mirror beside the river. A third moon appeared. How many were real?',
        ),
        t(
          '«¡Una! El agua y el espejo reflejan su luz». Izar soltó un barco de papel. Aquella noche navegó entre estrellas.',
          '«Bakarra! Urak eta ispiluak haren argia islatzen dute». Izarrek paperezko ontzi bat askatu zuen. Izarren artean ibili zen gau hartan.',
          '“One! Water and mirrors reflect its light.” Izar launched a paper boat. That night it sailed among stars.',
        ),
      ],
    },
    {
      title: t('La montaña que contesta', 'Erantzuten duen mendia', 'The answering mountain'),
      points: [
        [6, 72],
        [34, 21],
        [55, 52],
        [72, 10],
        [96, 72],
        [44, 72],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 0],
        [2, 5],
      ],
      text: [
        t(
          '«¿Quién vive ahí?», gritó Txio al otro lado del valle. Una voz contestó «…vive ahí».',
          '«Nor bizi da hor?», oihukatu zuen Txiok. Ahots batek «…bizi da hor» erantzun zuen.',
          '“Who lives there?” called Txio. A voice across the valley replied, “…lives there.”',
        ),
        t(
          'Luma inventó una palabra imposible. «¡Trikitrakato!». La voz la sabía decir. ¿Cómo la había aprendido?',
          'Lumak hitz bat asmatu zuen. «Trikitrakato!». Ahotsak bazekien esaten. Nola ikasi zuen?',
          'Luma made up a word. “Trikitrakato!” The voice knew it too. How had it learned it?',
        ),
        t(
          'Iratxo dio dos palmadas. La montaña dio dos. Dio tres. La montaña también.',
          'Iratxok bi txalo jo zituen. Mendiak bi. Hiru jo zituen. Mendiak ere hiru.',
          'Iratxo clapped twice. The mountain clapped twice. Three times. The mountain did too.',
        ),
        t(
          'Lau repitió la prueba más lejos de la pared de roca. Esta vez la respuesta tardó más.',
          'Lauk proba errepikatu zuen harkaitzetik urrunago. Oraingoan erantzuna beranduago iritsi zen.',
          'Lau tried farther from the cliff. This time the reply took longer.',
        ),
        t(
          '«Si el sonido fuera una pelota…», pensó Ortz. La lanzó contra la pared. ¿Hacia dónde volvió?',
          '«Soinua pilota bat balitz…», pentsatu zuen Ortzek. Pilota hormara bota zuen. Nora itzuli zen?',
          '“If sound were a ball…” Ortz threw a ball at the wall. Which way did it bounce?',
        ),
        t(
          'Era el eco. El sonido viajaba hasta la roca y volvía. Txio le cantó a la montaña y, por fin, cantaron a dúo.',
          'Oihartzuna zen. Soinua harkaitzeraino joan eta itzuli egiten zen. Txiok mendiari abestu zion eta biek batera kantatu zuten.',
          'An echo! Sound traveled to the cliff and back. Txio sang to the mountain. At last they sang a duet.',
        ),
      ],
    },
    {
      title: t('El hilo invisible', 'Hari ikusezina', 'The invisible thread'),
      points: [
        [23, 36],
        [48, 6],
        [81, 24],
        [57, 57],
        [73, 69],
        [62, 84],
      ],
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [1, 3],
        [0, 2],
        [3, 4],
        [4, 5],
      ],
      text: [
        t(
          'El barco de papel ha vuelto. Trae una nota de Izar. «Quiero navegar por el cielo».',
          'Paperezko ontzia itzuli da. Izarren ohar bat dakar. «Zeruan nabigatu nahi dut».',
          'The paper boat is back. It carries a note from Izar. “I want to sail across the sky.”',
        ),
        t(
          'Luma desplegó el papel. Dentro había dos palitos cruzados y un carrete de hilo. ¿Qué quería construir Izar?',
          'Lumak papera zabaldu zuen. Barruan bi makilatxo gurutzatuta eta hari bobina bat zeuden. Zer egin nahi zuen Izarrek?',
          'Luma unfolded the paper. Inside were two crossed sticks and a spool of thread. What was Izar building?',
        ),
        t(
          'Lau dobló el papel por el centro. Los dos lados coincidían. «¡Una línea de simetría!».',
          'Lauk papera erditik tolestu zuen. Bi aldeak bat zetozen. «Simetria ardatza!».',
          'Lau folded the paper down the middle. Both halves matched. “A line of symmetry!”',
        ),
        t(
          'En el prado no se movía ni una hoja. El invento se quedó en el suelo. Faltaba algo que nadie podía ver.',
          'Belardian hosto bat ere ez zen mugitzen. Asmakizuna lurrean geratu zen. Ikusi ezin zen zerbait falta zen.',
          'Not a leaf stirred in the meadow. The invention stayed on the ground. Something invisible was missing.',
        ),
        t(
          'Iratxo soltó su semilla alada. Salió volando hacia el puente. ¿Qué la empujó?',
          'Iratxok hazi hegoduna askatu zuen. Hegan joan zen zubirantz. Zerk bultzatu zuen?',
          'Iratxo let go of a winged seed. It drifted toward the bridge. What pushed it?',
        ),
        t(
          '¡El viento! El aire en movimiento levantó la cometa. Bajo su cola, Izar había escrito tu nombre.',
          'Haizeak! Mugitzen ari zen aireak kometa altxatu zuen. Isatsaren azpian Izarrek zure izena idatzi zuen.',
          'The wind! Moving air lifted the kite. Under the tail Izar had written your name.',
        ),
      ],
    },
  ];
  const tale = tales[Math.floor(index / pagesPerTale)];
  return { ...tale, step, text: tale.text[step] };
}
