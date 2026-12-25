import { arteHow } from './games/Arte';
import { biraHow } from './games/Bira';
import { doinuHow } from './games/Doinu';
import { englishHow } from './games/English';
import { historiaHow } from './games/Historia';
import { kuHow } from './games/Ku';
import { naturaHow } from './games/Natura';
import { zientziaHow } from './games/Zientzia';
import { tx, type Text } from './logic/util';
import type { GrandId } from './progress';

export const how: Record<GrandId, Text> = { ku: kuHow, doinu: doinuHow, bira: biraHow, zientzia: zientziaHow, natura: naturaHow, historia: historiaHow, arte: arteHow, english: englishHow };
export const levels: Record<GrandId, [Text, Text, Text]> = {
  ku: [tx('Tablas', 'Biderketa-taulak', 'Times tables'), tx('Fracciones y porcentajes', 'Zatikiak eta ehunekoak', 'Fractions and percentages'), tx('Divisores, primos y cuadrados', 'Zatitzaileak, lehenak eta karratuak', 'Factors, primes and squares')],
  doinu: [tx('De oído', 'Belarriz', 'By ear'), tx('Con partitura', 'Partiturarekin', 'From the staff'), tx('Al revés y transportada', 'Atzekoz aurrera eta mailaz aldatuta', 'Backwards and shifted')],
  bira: [tx('Cosas y colores', 'Gauzak eta koloreak', 'Things and colours'), tx('Delante, detrás, entre', 'Aurrean, atzean, artean', 'In front, behind, between'), tx('Cantidades', 'Kopuruak', 'Amounts')],
  zientzia: [tx('Un hueco', 'Hutsune bat', 'One gap'), tx('Dos huecos', 'Bi hutsune', 'Two gaps'), tx('Dos bombillas en serie', 'Bi bonbilla seriean', 'Two bulbs in series')],
  natura: [tx('Cadenas cortas', 'Kate laburrak', 'Short chains'), tx('Desde el Sol', 'Eguzkitik hasita', 'Starting at the Sun'), tx('Del cazador al Sol', 'Ehiztaritik Eguzkira', 'From hunter to Sun')],
  historia: [tx('Grandes saltos', 'Jauzi handiak', 'Big leaps'), tx('Paso a paso', 'Urratsez urrats', 'Step by step'), tx('Muy cerca en el tiempo', 'Denboran oso hurbil', 'Close in time')],
  arte: [tx('Reflejo', 'Isla', 'Reflection'), tx('Reflejo con mezclas', 'Isla eta nahasketak', 'Reflection with mixing'), tx('Media vuelta', 'Bira erdia', 'Half turn')],
  english: [tx('Run, jump, freeze', 'Run, jump, freeze', 'Run, jump, freeze'), tx('Behind, in front of, between', 'Behind, in front of, between', 'Behind, in front of, between'), tx('First, before, after', 'First, before, after', 'First, before, after')],
};
/** Camera distance and tilt that show the whole board of each game. */
export const lens: Record<GrandId, [number, number]> = { ku: [14, 0.82], doinu: [12.5, 0.5], bira: [13.5, 0.62], zientzia: [14, 0.84], natura: [13.5, 0.66], historia: [11, 0.48], arte: [14.5, 0.92], english: [13, 0.52] };
