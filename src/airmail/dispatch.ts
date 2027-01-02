import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import type { StopId } from './logbook';

export type Task = {
  story: string;
  prompt: string;
  clue: string;
  why: string;
  /** A tile is used at most once, even when two words have the same spelling. */
  tiles: string[];
  solution: number[];
  kind: 'choose' | 'sequence' | 'map' | 'pair' | 'mosaic' | 'rhythm';
  source?: number[];
  voice?: 'eu'|'en'|'fr';
  legend?: string;
};
export function accepts(q: Task, picked: number[]) {
  if(picked.length!==q.solution.length || new Set(picked).size!==picked.length ||
    picked.some(n=>!Number.isInteger(n) || n<0 || n>=q.tiles.length)) return false;
  return q.solution.every((n,i)=>q.kind==='pair'||q.kind==='mosaic'||q.kind==='rhythm' ? picked.includes(n) : q.tiles[picked[i]]===q.tiles[n]);
}

export function dispatch(id:StopId, step:number, lang:AppLanguage):Task {
  const t=translator(lang);
  const a=step;
  if (!Number.isInteger(a) || a<0 || a>2) throw new RangeError('airmail step');
  const squares = Array.from({length:9},(_,i)=>'ABC'[i%3]+(1+Math.floor(i/3)));
  switch (id) {
    case 'ku': {
      const [n,d,kg]=[[1,2,12],[2,3,18],[3,4,24]][a];
      const unit=kg/d, load=unit*n;
      const options=[[3,6,9],[12,6,9],[8,16,18]][a];
      return {
        kind:'choose', story:t('El río ha cubierto el camino. Kimu lleva semillas en helicóptero.','Ibaiak bidea estali du. Kimuk haziak daramatza helikopteroz.','The river has flooded the path. Kimu is flying in seeds.'),
        prompt:t('Elige el saco que pesa ','Aukeratu zaku egokia. Pisua ','Choose the sack weighing ')+n+'/'+d+t(' de ',' × ',' of ')+kg+' kg.',
        tiles:options.map(v=>v+' kg'), solution:[options.indexOf(load)],
        clue:t('Divide el total en partes iguales. Cuenta solo las que pide el numerador.','Banatu guztizkoa zati berdinetan. Hartu zenbakitzaileak adierazitako zatiak.','Divide the total into equal parts. Take as many as the numerator says.'),
        legend:Array(d).fill('□').join('   ')+'   =   '+kg+' kg',
        why:kg+' ÷ '+d+' = '+unit+' kg. '+n+' × '+unit+' = '+load+' kg.',
      };
    }
    case 'natura': {
      // Only one pair differs in the variable named, and no other measured condition.
      const pots = [[2,3,18],[5,3,18],[2,6,18],[5,6,22]];
      const factor = t('luz,agua,temperatura','argia,ura,tenperatura','light,water,temperature').split(',')[a];
      if (a===2) pots[3]=[2,6,22];
      return {
        kind:'pair',
        story:t('El vivero recibe las semillas. Lur necesita comparar dos macetas de la misma especie.', 'Haztegira haziak iritsi dira. Lurrek espezie bereko bi loreontzi alderatu behar ditu.', 'The seeds have arrived. Lur needs two pots of the same species for a fair test.'),
        prompt:t('Elige dos macetas en las que solo cambie este factor','Hautatu faktore hau bakarrik aldatzen duten bi loreontziak','Choose two pots differing only in')+' · '+factor,
        legend:t('Horas de luz · riego diario · temperatura','Argi orduak · eguneko ura · tenperatura','Hours of light · daily water · temperature'),
        tiles:pots.map(([l,w,c],i)=>'ABCD'[i]+'   '+l+' h  ·  '+w*10+' ml  ·  '+c+' °C'),
        solution:[[0,1],[0,2],[2,3]][a],
        clue:t('Compara las otras dos columnas. Deben coincidir en ambas macetas.', 'Alderatu beste bi zutabeak. Bi loreontzietan berdinak izan behar dute.', 'Check the other two columns. Both must match across the pots.'),
        why:t('Si cambian dos condiciones, no podemos atribuir la diferencia a una sola.', 'Bi baldintza aldatuz gero, ezin dugu aldea bakar baten bidez azaldu.', 'When two conditions change, we cannot tell which one caused the difference.'),
      };
    }
    case 'bira': {
      const lines=['Utzi haziak goiko ezkerreko laukian.','Eraman haziak beheko ilarako erdiko laukira.','Jarri haziak B2 laukiaren eskuinean, ilara berean.'];
      return {
        kind:'map', voice:'eu', tiles:squares, solution:[[0],[7],[5]][a], prompt:lines[a],
        story:t('La entrega acaba en la huerta. Sigue la nota de Lur.', 'Entrega baratzean amaituko da. Jarraitu Lurren oharrari.', 'The last delivery is to the garden. Follow Lur’s note.'),
        clue:[t('Goiko indica la fila de arriba.','Goiko ilara lehenengoa da.','Goiko means the top row.'),t('Beheko indica la fila inferior.','Beheko ilara azkena da.','Beheko means the bottom row.'),t('Ilara berean significa sin cambiar de fila.','Eutsi ilara berari.','Ilara berean means in the same row.')][a],
        why:[t('Arriba y a la izquierda es A1.', 'Goian eta ezkerrean A1 dago.', 'Top left is A1.'),t('La columna central de la fila inferior es B3.', 'Beheko ilararen erdian B3 dago.', 'The middle of the bottom row is B3.'),t('A la derecha de B2 está C2.', 'B2ren eskuinean C2 dago.', 'C2 is to the right of B2.')][a],
      };
    }
    case 'historia': {
      const dates=[[-310,-120,50],[-760,-90,-430],[1926,1875,1918,1806]][a];
      const label=(n:number)=>Math.abs(n)+(n<0?t(' a. C.',' K.a.',' BC'):t(' d. C.',' K.o.',' AD'));
      const tiles=dates.map(label), solution=dates.map((_,i)=>i).sort((i,j)=>dates[i]-dates[j]);
      if (a===0) { tiles.reverse(); solution.forEach((v,i)=>solution[i]=2-v); }
      return {
        kind:'sequence', tiles,solution,
        story:t('El agua mezcló las fichas del archivo ficticio de la torre. Cada ficha conserva su fecha.', 'Urak dorreko fikziozko artxiboko fitxak nahasi ditu. Fitxa bakoitzak data du.', 'Water mixed up the cards in the tower’s fictional archive. The dates survived.'),
        prompt:t('Reconstruye la cronología de la ficha más antigua a la más reciente.', 'Ordenatu fitxak zaharrenetik berrienera.', 'Put the cards in order from earliest to latest.'),
        clue:a<2?t('Antes de Cristo, el año con el número mayor es anterior.', 'Kristo aurretik, zenbakirik handiena da zaharrena.', 'The larger BC number is earlier.'):t('Compara primero los siglos y luego las décadas.', 'Lehenik mendeak alderatu eta gero hamarkadak.', 'Compare centuries first and then decades.'),
        why:solution.map(i=>tiles[i]).join(' → '),
      };
    }
    case 'arte': {
      const moves=[(i:number)=>Math.floor(i/3)*3+2-i%3,(i:number)=>(i%3)*3+2-Math.floor(i/3),(i:number)=>8-i];
      const source=[[0,3,4],[0,2,3,6],[1,2,3,7]][a];
      return {
        kind:'mosaic',tiles:squares,source,solution:source.map(moves[a]),
        story:t('Una ficha describe la vidriera perdida de la torre. Reproduce el dibujo en la ventana vacía.', 'Fitxa batek dorreko beirate galdua deskribatzen du. Egin marrazkia leiho hutsean.', 'One card describes the tower’s lost stained glass. Rebuild the design in the empty window.'),
        prompt:[t('Refleja el dibujo de izquierda a derecha.', 'Islatu marrazkia ezkerretik eskuinera.', 'Reflect the design left to right.'),t('Gira el dibujo 90° en sentido horario.', 'Biratu irudia 90° erlojuaren noranzkoan.', 'Rotate the picture 90° clockwise.'),t('Gira el dibujo media vuelta.', 'Eman irudiari bira erdi bat.', 'Turn the design through half a turn.')][a],
        clue:[t('La columna central se queda en su sitio.', 'Erdiko zutabea bere lekuan geratzen da.', 'The centre column stays put.'),t('La fila superior pasa al lado derecho.', 'Goiko ilara eskuineko zutabera doa.', 'The top row moves to the right side.'),t('Cada esquina pasa a la opuesta.', 'Izkinak aurkako izkinetara doaz.', 'Each corner goes to its opposite.')][a],
        why:t('Los cuadrados mantienen su distancia al centro.', 'Laukiek erdigunerako distantziari eusten diote.', 'The squares keep their distance from the centre.'),
      };
    }
    case 'doinu': {
      const source=[[0,2,3],[0,1],[0,1,3]][a];
      const shift=[1,-1,2][a];
      const tiles=['1','2','3','4'];
      const solution=source.map(i=>(i+4+shift)%4);
      return {
        kind:'rhythm',source,tiles,solution,
        story:t('La torre se ilumina. Envía la señal de salida con sus cuatro campanas.', 'Dorrea piztu da. Bidali irteteko seinalea lau kanpaiekin.', 'The tower lights up. Send the departure signal with its four bells.'),
        prompt:[t('Desplaza los golpes un pulso a la derecha.', 'Mugitu kolpeak pultsu bat eskuinera.', 'Shift the hits one beat right.'),t('Desplaza los golpes un pulso a la izquierda.', 'Mugitu kolpeak pultsu bat ezkerrera.', 'Shift the hits one beat left.'),t('Intercambia las dos mitades del compás.', 'Trukatu konpasaren bi erdiak.', 'Swap the two halves of the bar.')][a],
        legend:t('Marca los pulsos que sonarán. Deja los silencios vacíos.', 'Markatu entzungo diren pultsuak. Utzi isiluneak hutsik.', 'Mark the beats that sound. Leave rests empty.'),
        clue:t('El compás se repite en círculo. Después del 4 viene el 1.', 'Konpasa biribilean errepikatzen da. 4aren ondoren 1 dator.', 'The bar loops. Beat 1 follows beat 4.'),
        why:source.map((v,i)=>tiles[v]+' → '+tiles[solution[i]]).join('     ·     '),
      };
    }
    case 'zientzia': {
      const r=[6,12,3][a], v=[3,3,1.5][a];
      const lamps=[t('Una lámpara de 6 Ω.', '6 Ω-eko lanpara bat.', 'One 6 Ω lamp.'),t('Dos lámparas de 6 Ω en serie.', '6 Ω-eko bi lanpara seriean.', 'Two 6 Ω lamps in series.'),t('Dos lámparas de 6 Ω en paralelo.', '6 Ω-eko bi lanpara paraleloan.', 'Two 6 Ω lamps in parallel.')][a];
      const amp=(i:number)=>String(i).replace('.',t(',',',','.'))+' A';
      const opts=[[.25,.75,.5],[.5,.25,1],[.5,1,.25]][a];
      return {
        kind:'choose', tiles:opts.map(amp),solution:[opts.indexOf(v/r)],
        story:t('Ha caído la noche. Calcula la corriente de las luces de la pista.', 'Gaua heldu da. Kalkulatu pistako argien korrontea.', 'Night has fallen. Calculate the current for the landing lights.'),
        prompt:lamps+' '+t('¿Qué corriente total entrega la pila?', 'Zer korronte ematen du pilak guztira?', 'What total current does the cell supply?'),
        legend:String(v).replace('.',t(',',',','.'))+' V   ·   '+['6 Ω','6 Ω + 6 Ω','6 Ω ∥ 6 Ω'][a],
        clue:[t('Divide el voltaje por la resistencia.', 'Zatitu tentsioa erresistentziaz.', 'Divide voltage by resistance.'),t('En serie, suma las resistencias antes de dividir.', 'Seriean, batu erresistentziak zatitu aurretik.', 'In series, add resistances before dividing.'),t('Calcula la corriente de cada rama y suma las dos.', 'Kalkulatu adar bakoitzeko korrontea eta batu biak.', 'Find each branch current and add both.')][a],
        why:a===2 ? amp(.25)+' + '+amp(.25)+' = '+amp(.5) : v+' V ÷ '+r+' Ω = '+amp(v/r),
      };
    }
    case 'english':
      return {
        kind:'map', voice:'en', tiles:squares,solution:[[2],[3],[7]][a],
        story:t('Pip guía al piloto por radio. Marca la zona de aterrizaje.', 'Pipek irratiz gidatuko du pilotua. Markatu lurreratzeko tokia.', 'Pip is guiding the pilot by radio. Mark the landing spot.'),
        prompt:['Land in the top right corner.','Start at B2. Move one square left.','Start at C1. Go down two squares, then one square left.'][a],
        clue:[t('Top significa arriba.', 'Top goian da.', 'Look in row 1.'),t('Left indica izquierda.', 'Left ezkerrera da.', 'Keep the row number.'),t('Primero baja dos filas. Luego cambia de columna.', 'Lehenik bi ilara jaitsi. Gero zutabez aldatu.', 'First change rows, then columns.')][a],
        why:['Top right → C1','B2 → A2','C1 → C3 → B3'][a],
      };
    case 'french': {
      const tiles=[['vous plaît.','Un billet,','s’il'],['la gare','Où','?','est'],['à midi.','Le train','demain','part']][a];
      return {
        kind:'sequence',voice:'fr',tiles,solution:[[1,2,0],[1,3,0,2],[1,3,0]][a],
        story:t('El helicóptero ha llegado. Colette lleva el último paquete en tren.', 'Helikopteroa iritsi da. Colette trenaz doa azken paketearekin.', 'The helicopter has landed. Colette takes the last parcel by train.'),
        prompt:[t('Pide un billete por favor.', 'Eskatu txartel bat, mesedez.', 'Ask for one ticket politely.'),t('Pregunta dónde está la estación.', 'Galdetu non dagoen geltokia.', 'Ask where the station is.'),t('Di «El tren sale a mediodía». Sobra una pieza.', 'Esan «Trena eguerdian ateratzen da». Pieza bat soberan dago.', 'Say “The train leaves at noon.” One piece is extra.')][a],
        clue:[t('Empieza por lo que necesitas.', 'Hasi behar duzunarekin.', 'Start with what you need.'),t('Où introduce una pregunta de lugar.', 'Où lekuari buruz galdetzeko da.', 'Où introduces a question about place.'),t('Demain significa mañana.', 'Demain bihar da.', 'Demain means tomorrow.')][a],
        why:['Un billet, s’il vous plaît.','Où est la gare ?','Le train part à midi.'][a],
      };
    }
  }
}
