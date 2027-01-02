import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

/** Spreads the beats as evenly as they go. */
export const euclid = (beats: number, steps: number) => Array.from({ length: steps }, (_, i) => (i * Math.min(beats, steps)) % steps < Math.min(beats, steps));
/** How many times faster the string moves, compared with the whole string and the first weight. */
export const stringRatio = (twelfths: number, weight: number) => (12 / twelfths) * Math.sqrt(weight);
export const noteNames: Text[] = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'].map((n) => tx(n, n, n));
export const intervals: Text[] = [
  tx('la misma nota', 'nota bera', 'same note'), tx('segunda menor', 'bigarren txikia', 'minor second'), tx('segunda mayor', 'bigarren handia', 'major second'), tx('tercera menor', 'hirugarren txikia', 'minor third'), tx('tercera mayor', 'hirugarren handia', 'major third'), tx('cuarta', 'laugarrena', 'fourth'), tx('tritono', 'tritonoa', 'tritone'),
  tx('quinta', 'bosgarrena', 'fifth'), tx('sexta menor', 'seigarren txikia', 'minor sixth'), tx('sexta mayor', 'seigarren handia', 'major sixth'), tx('séptima menor', 'zazpigarren txikia', 'minor seventh'), tx('séptima mayor', 'zazpigarren handia', 'major seventh'), tx('octava', 'zortziduna', 'octave'),
];
export const doinu: Hall = [
  {
    id: 'uhina',
    name: tx('La ola del sonido', 'Soinuaren uhina', 'The sound wave'),
    dials: [dial(tx('Vibraciones por segundo', 'Bibrazioak segundoko', 'Vibrations per second'), 110, 880, 220, 10, (v) => v + ' Hz'), dial(tx('Fuerza', 'Indarra', 'Strength'), 1, 10, 5)],
    cards: [
      tx('El sonido es aire que tiembla. Si tiembla deprisa, es agudo. Si tiembla despacio, es grave.', 'Soinua dardar egiten duen airea da. Azkar egiten badu, zorrotza da. Astiro egiten badu, lodia.', 'Sound is air that trembles. If it trembles fast, it is high. If it trembles slowly, it is low.'),
      tx('Las vibraciones por segundo se miden en hercios (Hz). La altura de la ola es el volumen, no la nota.', 'Segundoko bibrazioak hertzetan (Hz) neurtzen dira. Uhinaren altuera bolumena da, ez nota.', 'Vibrations per second are measured in hertz (Hz). The height of the wave is the volume, not the note.'),
      tx('El periodo es lo que tarda una vibración: 1 dividido entre la frecuencia. A 1000 Hz, cada una dura 1 milisegundo.', 'Periodoa bibrazio batek irauten duena da: 1 zati maiztasuna. 1000 Hz-tan, bakoitzak milisegundo 1 irauten du.', 'The period is how long one vibration takes: 1 divided by the frequency. At 1000 Hz, each lasts 1 millisecond.'),
    ],
    goals: [
      goal(tx('Haz sonar el La con el que se afinan las orquestas: 440 Hz.', 'Jo orkestrak afinatzeko erabiltzen den La: 440 Hz.', 'Play the A that orchestras tune to: 440 Hz.'), [440, 5], ([f]) => f === 440),
      goal(tx('Una octava por debajo de 440 y suave: fuerza 3 o menos.', '440 baino zortzidun bat beherago eta leun: 3ko indarra edo gutxiago.', 'One octave below 440 and soft: strength 3 or less.'), [220, 3], ([f, a]) => f === 220 && a <= 3),
      goal(tx('Consigue un periodo de 2 milisegundos.', 'Lortu 2 milisegundoko periodoa.', 'Get a period of 2 milliseconds.'), [500, 5], ([f]) => f === 500),
    ],
  },
  {
    id: 'soka',
    name: tx('La cuerda mágica', 'Soka magikoa', 'The magic string'),
    dials: [dial(tx('Trozo que vibra', 'Dardar egiten duen zatia', 'Part that vibrates'), 6, 12, 12, 1, (v) => v + '/12'), dial(tx('Peso que la tensa', 'Tenkatzen duen pisua', 'Weight pulling it'), 1, 9, 1, 1, (v) => v + ' kg')],
    cards: [
      tx('Una cuerda corta suena más aguda que una larga. Por eso los violines son pequeños y los contrabajos, enormes.', 'Soka labur batek luze batek baino zorrotzago jotzen du. Horregatik dira biolinak txikiak eta kontrabaxuak erraldoiak.', 'A short string sounds higher than a long one. That is why violins are small and double basses are huge.'),
      tx('Con la mitad de cuerda suena la misma nota una octava más arriba. Con dos tercios suena la quinta.', 'Sokaren erdiarekin nota bera entzuten da, zortzidun bat gorago. Bi herenekin, bosgarrena.', 'With half the string you hear the same note an octave higher. With two thirds you hear the fifth.'),
      tx('Con más tensión también sube, pero despacio: para doblar la frecuencia hace falta cuatro veces más peso, porque depende de la raíz cuadrada.', 'Tentsio handiagoarekin ere igotzen da, baina astiro: maiztasuna bikoizteko lau aldiz pisu gehiago behar da, erro karratuaren mende baitago.', 'More tension raises it too, but slowly: to double the frequency you need four times the weight, because it depends on the square root.'),
    ],
    goals: [
      goal(tx('Con 1 kg, haz sonar una octava más arriba.', '1 kg-rekin, jo zortzidun bat gorago.', 'With 1 kg, sound one octave higher.'), [6, 1], ([l, w]) => l === 6 && w === 1),
      goal(tx('Con 1 kg, busca la quinta: dos tercios de la cuerda.', '1 kg-rekin, bilatu bosgarrena: sokaren bi herenak.', 'With 1 kg, find the fifth: two thirds of the string.'), [8, 1], ([l, w]) => l === 8 && w === 1),
      goal(tx('Con la cuerda entera, sube una octava solo con el peso.', 'Soka osoarekin, igo zortzidun bat pisuarekin bakarrik.', 'With the whole string, go up one octave using only the weight.'), [12, 4], ([l, w]) => l === 12 && w === 4),
    ],
  },
  {
    id: 'erritmoa',
    name: tx('La rueda del ritmo', 'Erritmoaren gurpila', 'The rhythm wheel'),
    dials: [dial(tx('Golpes', 'Kolpeak', 'Beats'), 1, 12, 4), dial(tx('Pasos de la vuelta', 'Itzuliaren urratsak', 'Steps in the wheel'), 4, 16, 16)],
    cards: [
      tx('Un ritmo es una vuelta que se repite. Unos pasos suenan y otros son silencio. ¡El silencio también es música!', 'Erritmoa errepikatzen den itzuli bat da. Urrats batzuek jotzen dute eta beste batzuk isiltasuna dira. Isiltasuna ere musika da!', 'A rhythm is a wheel that repeats. Some steps sound and others are silence. Silence is music too!'),
      tx('Esta máquina reparte los golpes lo más igual que puede. Así salen ritmos que se bailan en medio mundo.', 'Makina honek ahalik eta berdinen banatzen ditu kolpeak. Horrela ateratzen dira mundu erdian dantzatzen diren erritmoak.', 'This machine spreads the beats as evenly as it can. That gives rhythms danced to across half the world.'),
      tx('Mira las distancias entre golpes, contando también la vuelta al inicio. Si los pasos no se reparten por igual, unas distancias serán más largas que otras.', 'Begiratu kolpeen arteko tarteei, hasierara itzultzean ere bai. Urratsak berdin banatzen ez badira, tarte batzuk besteak baino luzeagoak izango dira.', 'Count the gaps between hits, including the return to the start. If the steps do not divide evenly, some gaps will be longer than others.'),
    ],
    goals: [
      goal(tx('Reparte 3 golpes en una vuelta de 8 pasos.', 'Banatu 3 kolpe 8 urratseko itzuli batean.', 'Spread 3 hits across 8 steps.'), [3, 8], ([k, n]) => k === 3 && n === 8),
      goal(tx('Deja 2 silencios en una vuelta de 5 pasos. ¿Cuántos golpes necesitas?', 'Utzi 2 isilune 5 urratseko itzulian. Zenbat kolpe behar dituzu?', 'Leave 2 rests in a loop of 5 steps. How many hits do you need?'), [3, 5], ([k, n]) => k === 3 && n === 5),
      goal(tx('Haz un ritmo de 12 pasos con un golpe cada 3.', 'Egin 12 urratseko erritmo bat, 3 urratsetik behin kolpe batekin.', 'Make a 12-step rhythm with a beat every 3.'), [4, 12], ([k, n]) => k === 4 && n === 12),
    ],
  },
  {
    id: 'pianoa',
    name: tx('El piano gigante', 'Piano erraldoia', 'The giant piano'),
    dials: [dial(tx('Primera nota', 'Lehen nota', 'First note'), 0, 11, 0, 1, (v) => noteNames[v]), dial(tx('Segunda nota, a', 'Bigarren nota', 'Second note, up'), 0, 12, 2, 1, (v) => intervals[v]), dial(tx('Tercera nota, a', 'Hirugarren nota', 'Third note, up'), 0, 12, 0, 1, (v) => intervals[v])],
    cards: [
      tx('Cierra este panel y camina por las teclas: ¡suenan al pisarlas! Las blancas son Do, Re, Mi, Fa, Sol, La y Si.', 'Itxi panel hau eta ibili teklen gainean: zapaltzean jotzen dute! Zuriak Do, Re, Mi, Fa, Sol, La eta Si dira.', 'Close this panel and walk on the keys: they play when you step on them! The white ones are C, D, E, F, G, A and B.'),
      tx('El intervalo es la distancia entre dos notas. Cada tecla, blanca o negra, es un semitono. Doce semitonos hacen una octava.', 'Tartea bi noten arteko distantzia da. Tekla bakoitza, zuria edo beltza, tonuerdi bat da. Hamabi tonuerdik zortziduna egiten dute.', 'An interval is the distance between two notes. Each key, white or black, is one semitone. Twelve semitones make an octave.'),
      tx('Un acorde mayor suma tercera mayor (4) y quinta (7). Baja la tercera un semitono y se vuelve menor: suena más triste.', 'Akorde maior batek hirugarren handia (4) eta bosgarrena (7) ditu. Jaitsi hirugarrena tonuerdi bat eta minor bihurtzen da: tristeago.', 'A major chord adds a major third (4) and a fifth (7). Lower the third one semitone and it turns minor: it sounds sadder.'),
    ],
    goals: [
      goal(tx('Haz sonar una octava.', 'Jo zortzidun bat.', 'Play an octave.'), [0, 12, 0], ([, a, b]) => a === 12 || b === 12),
      goal(tx('Haz sonar Re con su quinta.', 'Jo Re bere bosgarrenarekin.', 'Play D (Re) with its fifth.'), [2, 7, 0], ([r, a, b]) => r === 2 && (a === 7 || b === 7)),
      goal(tx('Construye un acorde mayor.', 'Eraiki akorde maior bat.', 'Build a major chord.'), [0, 4, 7], ([, a, b]) => (a === 4 && b === 7) || (a === 7 && b === 4)),
    ],
  },
];
