import type { AppLanguage } from '../types/world';
import type { Stop } from '../valley/learning';
import { translator } from '../valley/puzzles';
import { archive, letter } from './language';
import {
  artwork,
  cost,
  distances,
  field,
  habitat,
  keys,
  optics,
  phrase,
  plot,
  projection,
  reflectionError,
  reserve,
  side,
} from './models';

export type Lesson = {
  title: string;
  task: string;
  hint: string;
  why: string;
  initial: number[];
  answer: number[];
  // An empty diagnosis means the submitted construction meets all constraints.
  diagnose: (board: number[]) => string;
};
export function species(lang: AppLanguage) {
  const t = translator(lang);
  return [
    t('Flores', 'Loreak', 'Flowers'),
    t('Abeja', 'Erlea', 'Bee'),
    t('Roble', 'Haritza', 'Oak'),
    t('Oruga', 'Beldarra', 'Caterpillar'),
    t('Herrerillo', 'Amilotxa', 'Blue tit'),
    t('Gavilán', 'Gabiraia', 'Sparrowhawk'),
    t('Charca', 'Urmaela', 'Pond'),
    t('Rana', 'Igela', 'Frog'),
  ];
}
export function lesson(stop: Stop, lang: AppLanguage): Lesson {
  const { subject, level } = stop;
  const t = translator(lang);
  const invalid = t(
    'Revisa las fichas del tablero.',
    'Begiratu taulako fitxak.',
    'Check the pieces on the board.',
  );
  const selection = (b: number[], limit: number) =>
    new Set(b).size === b.length && b.every((n) => Number.isInteger(n) && n >= 0 && n < limit);
  switch (subject) {
    case 'ku': {
      const { answer, area, border } = field(stop);
      return {
        title: t('El huerto del molino', 'Errotako baratzea', 'Mill garden'),
        task:
          [
            t(
              'Planta una parcela de una sola pieza. Cada casilla mide 1 m².',
              'Landatu zati bakarreko baratzea. Lauki bakoitzak 1 m² du.',
              'Plant one connected plot. Each square is 1 m².',
            ),
            t(
              'Une los cultivos usando exactamente la valla disponible.',
              'Lotu laboreak erabilgarri dagoen hesi osoa erabiliz.',
              'Connect the crops using exactly the available fence.',
            ),
            t(
              'Diseña una parcela conectada con un entrante. Cuenta también los bordes interiores.',
              'Diseinatu lotutako lursail bat, barrurantz sartzen den ertz batekin. Zenbatu barneko ertzak ere.',
              'Design one connected plot with an indentation. Count the inside edges too.',
            ),
          ][level] +
          ' ' +
          area +
          ' m²' +
          (level ? ' · ' + border + ' m' : ''),
        initial: [],
        answer,
        hint: t(
          'Dos casillas que comparten un lado ahorran dos tramos de valla. Las esquinas no las unen.',
          'Aldea partekatzeak bi hesi zati aurrezten ditu. Erpinek ez dituzte laukiak lotzen.',
          'Sharing one edge saves two lengths of fence. Corners do not connect squares.',
        ),
        why: t(
          'El área cuenta casillas. El perímetro cuenta lados expuestos. Cambiar la forma puede cambiar el perímetro sin cambiar el área.',
          'Azalerak laukiak neurtzen ditu eta perimetroak kanpoko aldeak. Forma aldatzeak perimetroa alda dezake azalera aldatu gabe.',
          'Area counts squares. Perimeter counts exposed edges. Reshaping can change perimeter while preserving area.',
        ),
        diagnose: (b) => {
          if (!selection(b, side * side)) return invalid;
          const p = plot(b);
          if (p.area !== area)
            return (
              t('Ajusta el área en ', 'Aldatu azalera ', 'Adjust area by ') +
              (area > p.area ? '+' : '') +
              (area - p.area) +
              ' m².'
            );
          if (!p.joined)
            return t(
              'Hay parcelas separadas. Únelas por un lado.',
              'Zati solteak daude. Lotu alde batetik.',
              'Separate patches remain. Connect them along edges.',
            );
          if (level && p.border !== border)
            return p.border > border
              ? t(
                  'Sobra valla en el dibujo. Agrupa las casillas.',
                  'Marrazkian hesi gehiegi dago. Elkartu laukiak.',
                  'Too much fence. Pack the squares closer.',
                )
              : t(
                  'Falta borde. Mueve una casilla hacia fuera.',
                  'Ertza falta da. Eraman lauki bat kanpora.',
                  'You need more edges. Move a square outwards.',
                );
          return '';
        },
      };
    }
    case 'zientzia': {
      const { answer, height, target } = optics(stop);
      return {
        title: t('Teatro de sombras', 'Itzalen antzerkia', 'Shadow theatre'),
        initial: level === 0 ? [1, 4] : [height, 6],
        answer,
        task:
          [
            t(
              'Ajusta la altura de la figura para proyectar una sombra de',
              'Aldatu irudiaren altuera itzal hau lortzeko',
              'Adjust the figure height to cast a shadow of',
            ),
            t(
              'Mueve la figura sin cambiar su altura. Busca una sombra de',
              'Mugitu irudia altuera aldatu gabe. Bilatu itzal hau',
              'Move the figure without resizing it. Make a shadow of',
            ),
            t(
              'Amplía la sombra inicial tres veces cambiando solo la distancia. Objetivo',
              'Hirukoiztu hasierako itzala distantzia soilik aldatuz. Helburua',
              'Triple the starting shadow by changing distance alone. Target',
            ),
          ][level] +
          ' ' +
          target +
          ' cm.',
        hint: t(
          'La pantalla está a 12 cm del foco puntual. Multiplica la altura por 12 y divide por la distancia al foco.',
          'Pantaila fokutik 12 cm-ra dago. Biderkatu altuera 12z eta zatitu fokurainoko distantziaz.',
          'The screen is 12 cm from the point light. Multiply height by 12 and divide by distance to the light.',
        ),
        why:
          t(
            'Los rayos forman triángulos semejantes. A la mitad de distancia del foco, la sombra mide el doble.',
            'Izpiek antzeko triangeluak osatzen dituzte. Fokurainoko distantzia erdira murriztean, itzala bikoizten da.',
            'Light rays form similar triangles. Halving the distance to the light doubles the shadow.',
          ) +
          ' ' +
          height +
          ' × 12 ÷ ' +
          answer[1] +
          ' = ' +
          target +
          ' cm.',
        diagnose: (b) => {
          if (b.length !== 2 || !Number.isInteger(b[0]) || b[0] < 1 || b[0] > 4 || !distances.includes(b[1]))
            return invalid;
          if (level && b[0] !== height)
            return (
              t(
                'La altura debe quedar fija. Recupera su valor inicial.',
                'Altuera finkoa da. Itzuli hasierako altuerara.',
                'Keep the height fixed. Restore its starting value.',
              ) +
              ' ' +
              height +
              ' cm.'
            );
          if (!level && b[1] !== 4) return invalid;
          if (projection(b) === target) return '';
          return projection(b) > target
            ? t(
                'La sombra sobrepasa la marca.',
                'Itzalak marka gainditu du.',
                'The shadow overshoots the mark.',
              )
            : t(
                'La sombra aún no alcanza la marca.',
                'Itzala ez da markara iritsi.',
                'The shadow falls short of the mark.',
              );
        },
      };
    }
    case 'natura': {
      const { goal, budget, answer } = reserve(stop);
      const list = species(lang);
      return {
        title: t('La reserva viva', 'Erreserba bizia', 'Living reserve'),
        initial: [],
        answer,
        task:
          t(
            'Recupera estos elementos y todo lo que necesitan sin superar el presupuesto.',
            'Berreskuratu elementu hauek eta behar duten guztia aurrekontua gainditu gabe.',
            'Restore these features and everything they need within budget.',
          ) +
          ' ' +
          goal.map((i) => list[i]).join(' + ') +
          '.',
        hint: t(
          'En este modelo, cada tarjeta indica sus necesidades. Sigue las conexiones hasta las plantas o el agua.',
          'Eredu honetan txartel bakoitzak beharrak adierazten ditu. Jarraitu loturei landareetara edo uretara iritsi arte.',
          'In this model each card lists its needs. Follow the links back to plants or water.',
        ),
        why: [
          t(
            'Las flores dan néctar a la abeja y la abeja transporta polen entre ellas.',
            'Loreek nektarra ematen diote erleari eta erleak polena garraiatzen du.',
            'Flowers feed the bee nectar and the bee carries pollen between them.',
          ),
          t(
            'El roble da alimento a la oruga y refugio al ave. Una especie puede cumplir varias funciones.',
            'Haritzak janaria ematen dio beldarrari eta babesa hegaztiari. Espezie batek hainbat funtzio izan ditzake.',
            'The oak feeds the caterpillar and shelters the bird. A species can serve several roles.',
          ),
          t(
            'Un cambio en las plantas afecta incluso al depredador de la cima a través de la red alimentaria.',
            'Landareen aldaketak goiko harrapariari ere eragiten dio elikadura sarearen bidez.',
            'Changes in plants reach even the top predator through the food web.',
          ),
        ][level],
        diagnose: (b) => {
          if (!selection(b, list.length)) return invalid;
          const missing = goal.find((i) => !b.includes(i));
          if (missing !== undefined)
            return t('Falta un objetivo', 'Helburu bat falta da', 'Missing target') + ' · ' + list[missing];
          for (const i of b)
            for (const n of habitat[i].needs)
              if (!b.includes(n))
                return list[i] + ' → ' + t('necesita', 'behar du', 'needs') + ' ' + list[n] + '.';
          return cost(b) > budget
            ? t(
                'Has gastado de más. Retira lo que no sostiene ningún objetivo.',
                'Gehiegi gastatu duzu. Kendu helburuei laguntzen ez diena.',
                'Over budget. Remove features that support no target.',
              )
            : '';
        },
      };
    }
    case 'bira': {
      const data = letter(stop, lang);
      return {
        ...data,
        initial: data.rows.map(() => -1),
        diagnose: (b) => {
          if (b.length !== data.rows.length) return invalid;
          const i = data.answer.findIndex((a, i) => a !== b[i]);
          if (i === -1) return '';
          if (i === b.length - 1)
            return t(
              'Revisa si viaja una persona o más de una.',
              'Begiratu bidaiari bat edo gehiago diren.',
              'Check whether one or several people travel.',
            );
          return (
            data.rows[i].label +
            ' · ' +
            (b[i] < 0
              ? invalid
              : t('Tu forma responde a', 'Zure formaren galdera', 'Your form answers') +
                ' ' +
                ['Nondik?', 'Non?', 'Nora?'][b[i]])
          );
        },
      };
    }
    case 'historia': {
      const data = archive(stop, lang);
      return {
        ...data,
        initial: [],
        diagnose: (b) => {
          if (!selection(b, 4) || b.length !== 2)
            return t(
              'Elige exactamente dos fuentes.',
              'Aukeratu bi iturri zehazki.',
              'Choose exactly two sources.',
            );
          if (data.answer.every((n) => b.includes(n))) return '';
          const wrong = b.find((i) => !data.answer.includes(i))!;
          return (
            '«' +
            data.docs[wrong][1] +
            '» · ' +
            [
              t(
                '¿Demuestra que ya había reloj o que faltaba?',
                'Erlojua bazegoela edo falta zela frogatzen du?',
                'Does it establish presence or absence?',
              ),
              t(
                '¿Cuenta lo que vio por sí mismo?',
                'Bere begiekin ikusi zuena kontatzen du?',
                'Does it give a firsthand observation?',
              ),
              t(
                '¿Identifica un reloj realmente instalado?',
                'Jarritako erloju bat identifikatzen du?',
                'Does it identify an installed clock?',
              ),
            ][level]
          );
        },
      };
    }
    case 'doinu': {
      const { answer } = phrase(stop);
      return {
        title: t('El estudio de Txio', 'Txioren estudioa', 'Txio’s studio'),
        initial: answer.map(() => -1),
        answer,
        task: [
          t(
            'Escucha u observa el motivo. Escribe una nota por columna para repetirlo.',
            'Entzun edo ikusi motiboa. Idatzi nota bat zutabe bakoitzean errepikatzeko.',
            'Listen or look at the motif. Write one note per column to repeat it.',
          ),
          t(
            'Sube todo el motivo dos filas en la escala de do mayor.',
            'Igo motibo osoa bi lerro do maiorreko eskalan.',
            'Move the whole motif up two rows in the C major scale.',
          ),
          t(
            'Invierte el motivo desde la nota marcada. Cada subida se convierte en una bajada del mismo número de filas.',
            'Alderantzikatu motiboa markatutako notatik. Igoera bakoitza lerro kopuru bereko jaitsiera bihurtzen da.',
            'Invert the motif from the marked note. Each rise becomes a fall by the same number of rows.',
          ),
        ][level],
        hint: t(
          'Compara dos columnas seguidas. Cuenta pasos entre notas, también cuando se repiten.',
          'Konparatu ondoz ondoko bi zutabe. Zenbatu noten arteko urratsak, errepikatzean ere bai.',
          'Compare neighbouring columns. Count steps between notes, including repeats.',
        ),
        why: [
          t(
            'El tiempo avanza de izquierda a derecha. Las filas representan grados consecutivos de la escala.',
            'Denbora ezkerretik eskuinera doa. Lerroek eskalako mailak erakusten dituzte.',
            'Time moves from left to right. Rows show consecutive scale degrees.',
          ),
          t(
            'Has hecho una transposición diatónica. Cambia la nota inicial y se conserva el recorrido en grados.',
            'Transposizio diatonikoa egin duzu. Hasiera aldatu da baina mailen ibilbidea mantendu da.',
            'You made a diatonic transposition. The starting pitch changed but the pattern of scale steps stayed.',
          ),
          t(
            'La inversión refleja la dirección de los intervalos. Las notas repetidas siguen repitiéndose.',
            'Alderantzikatzeak tarteen norabidea islatzen du. Errepikapenak mantentzen dira.',
            'Inversion reflects the direction of intervals. Repeated notes still repeat.',
          ),
        ][level],
        diagnose: (b) => {
          if (b.length !== answer.length) return invalid;
          const i = answer.findIndex((a, i) => a !== b[i]);
          if (i === -1) return '';
          return (
            t('Pulso', 'Pultsua', 'Beat') +
            ' ' +
            (i + 1) +
            ' · ' +
            (!keys[b[i]]
              ? t('Falta una nota.', 'Nota bat falta da.', 'Missing note.')
              : b[i] > answer[i]
                ? t('Baja la nota.', 'Jaitsi nota.', 'Lower the note.')
                : t('Sube la nota.', 'Igo nota.', 'Raise the note.'))
          );
        },
      };
    }
    case 'arte': {
      const { initial, answer } = artwork(stop);
      return {
        initial,
        answer,
        title: [
          t('Pintar con luz', 'Argiarekin margotu', 'Painting with light'),
          t('Planos del paisaje', 'Paisaiaren planoak', 'Landscape depth'),
          t('El espejo de cristal', 'Beirazko ispilua', 'Glass mirror'),
        ][level],
        task: [
          t(
            'Mezcla luz roja, verde y azul hasta igualar la muestra. Cada punto representa un paso.',
            'Nahasi argi gorria, berdea eta urdina lagina lortu arte. Puntu bakoitza urrats bat da.',
            'Mix red, green and blue light to match the sample. Each dot is one step.',
          ),
          t(
            'Da profundidad al paisaje. Haz que el mismo árbol se vea más pequeño y pálido cuanto más lejos esté.',
            'Eman sakontasuna paisaiari. Urrunago dagoen zuhaitz bera txikiago eta argiago ikusi behar da.',
            'Give the scene depth. Make the same tree appear smaller and paler with distance.',
          ),
          t(
            'Refleja la mitad izquierda al otro lado de la línea. Elige un color y pinta cada cristal.',
            'Islatu ezkerreko erdia marraren beste aldean. Aukeratu kolorea eta margotu beira bakoitza.',
            'Reflect the left half across the line. Pick a colour and paint each pane.',
          ),
        ][level],
        hint: [
          t(
            'Cuenta los puntos de cada canal. Sin luz hay negro. Con todos al máximo hay blanco.',
            'Zenbatu kanal bakoitzeko puntuak. Argirik gabe beltza dago. Denak topera jarrita zuria.',
            'Count the dots for each channel. No light gives black. All channels at full power give white.',
          ),
          t(
            'Separa los tamaños. El primer plano debe tener la silueta más grande y oscura.',
            'Bereizi tamainak. Lehen planoan jarri siluetarik handiena eta ilunena.',
            'Vary the sizes. Give the foreground the largest, darkest silhouette.',
          ),
          t(
            'Empieza junto al eje. Las columnas 3 y 4 son vecinas en el espejo.',
            'Hasi ardatzaren ondoan. 3. eta 4. zutabeak ispiluaren bi aldeetan daude.',
            'Start near the axis. Columns 3 and 4 face one another.',
          ),
        ][level],
        why: [
          t(
            'En una pantalla, los canales RGB suman luz. Los pigmentos se mezclan de otra manera.',
            'Pantailan RGB kanalek argia batzen dute. Pigmentuak beste modu batean nahasten dira.',
            'On a screen RGB channels add light. Paint pigments mix differently.',
          ),
          t(
            'El tamaño aparente y la pérdida de contraste con la distancia crean profundidad en una superficie plana.',
            'Itxurazko tamainak eta urruneko kontraste txikiagoak sakontasuna sortzen dute azal lauan.',
            'Apparent size and reduced contrast in the distance create depth on a flat surface.',
          ),
          t(
            'En una simetría axial las partes cambian de orientación y conservan la distancia al eje.',
            'Simetria axialean orientazioa aldatu arren ardatzerako distantzia mantentzen da.',
            'In a reflection shapes reverse orientation while keeping their distance from the axis.',
          ),
        ][level],
        diagnose: (b) => {
          if (
            b.length !== answer.length ||
            b.some((n) => !Number.isInteger(n) || n < 0 || n > (level === 2 ? 5 : 4))
          )
            return invalid;
          if (level === 2) {
            if (initial.some((n, i) => i % 6 < 3 && n !== b[i])) return invalid;
            const at = reflectionError(b);
            return at
              ? t('Revisa fila y columna', 'Begiratu errenkada eta zutabea', 'Check row and column') +
                  ' · ' +
                  at.join(', ')
              : '';
          }
          if (level === 1)
            return b[0] && b[0] < b[1] && b[1] < b[2]
              ? ''
              : t(
                  'Compara cada árbol con el que tiene delante.',
                  'Konparatu zuhaitz bakoitza aurrean duenarekin.',
                  'Compare each tree with the one in front.',
                );
          const i = answer.findIndex((n, i) => n !== b[i]);
          return i < 0
            ? ''
            : ['R', 'G', 'B'][i] +
                ' · ' +
                (b[i] < answer[i]
                  ? t('Falta luz.', 'Argia falta da.', 'Add light.')
                  : t('Hay demasiada luz.', 'Argi gehiegi.', 'Reduce light.'));
        },
      };
    }
  }
}
