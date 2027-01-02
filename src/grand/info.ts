import { artistakHow } from './games/Artistak';
import { bidaiaHow } from './games/Bidaia';
import { arteHow } from './games/Arte';
import { biraHow } from './games/Bira';
import { doinuHow } from './games/Doinu';
import { englishHow, frenchHow } from './games/English';
import { historiaHow } from './games/Historia';
import { jauziHow } from './games/Jauzi';
import { kuHow } from './games/Ku';
import { naturaHow } from './games/Natura';
import { zientziaHow } from './games/Zientzia';
import { tx, type Text } from './logic/util';
import type { GrandId } from './progress';

export const how: Record<GrandId, Text> = { ku: kuHow, doinu: doinuHow, bira: biraHow, zientzia: zientziaHow, natura: naturaHow, historia: historiaHow, arte: arteHow, english: englishHow, french: frenchHow, artistak: artistakHow, egipto: bidaiaHow, makinak: bidaiaHow, bizia: bidaiaHow, jauzi_ku: jauziHow, jauzi_doinu: jauziHow, jauzi_bira: jauziHow, jauzi_zientzia: jauziHow, jauzi_natura: jauziHow, jauzi_historia: jauziHow, jauzi_arte: jauziHow, jauzi_english: jauziHow, jauzi_french: jauziHow };
const trip: [Text, Text, Text] = [tx('La visita', 'Bisita', 'The visit'), tx('Preguntas difíciles', 'Galdera zailak', 'Hard questions'), tx('¿Qué pasó antes?', 'Zer gertatu zen lehenago?', 'What came first?')];
export const levels: Record<GrandId, [Text, Text, Text]> = {
  ku: [tx('Tablas', 'Biderketa-taulak', 'Times tables'), tx('Fracciones y porcentajes', 'Zatikiak eta ehunekoak', 'Fractions and percentages'), tx('Divisores, primos y cuadrados', 'Zatitzaileak, lehenak eta karratuak', 'Factors, primes and squares')],
  doinu: [tx('De oído', 'Belarriz', 'By ear'), tx('Con partitura', 'Partiturarekin', 'From the staff'), tx('Al revés y transportada', 'Atzekoz aurrera eta mailaz aldatuta', 'Backwards and shifted')],
  bira: [tx('Cosas y colores', 'Gauzak eta koloreak', 'Things and colours'), tx('Delante, detrás, entre', 'Aurrean, atzean, artean', 'In front, behind, between'), tx('Cantidades', 'Kopuruak', 'Amounts')],
  zientzia: [tx('Un hueco', 'Hutsune bat', 'One gap'), tx('Dos huecos', 'Bi hutsune', 'Two gaps'), tx('Dos bombillas en serie', 'Bi bonbilla seriean', 'Two bulbs in series')],
  natura: [tx('Cadenas cortas', 'Kate laburrak', 'Short chains'), tx('Desde el Sol', 'Eguzkitik hasita', 'Starting at the Sun'), tx('Del cazador al Sol', 'Ehiztaritik Eguzkira', 'From hunter to Sun')],
  historia: [tx('Grandes saltos', 'Jauzi handiak', 'Big leaps'), tx('Paso a paso', 'Urratsez urrats', 'Step by step'), tx('Muy cerca en el tiempo', 'Denboran oso hurbil', 'Close in time')],
  arte: [tx('Reflejo', 'Isla', 'Reflection'), tx('Reflejo con mezclas', 'Isla eta nahasketak', 'Reflection with mixing'), tx('Media vuelta', 'Bira erdia', 'Half turn')],
  english: [tx('Run, jump, freeze', 'Run, jump, freeze', 'Run, jump, freeze'), tx('Behind, in front of, between', 'Behind, in front of, between', 'Behind, in front of, between'), tx('First, before, after', 'First, before, after', 'First, before, after')],
  french: [tx('Cours, saute, stop', 'Cours, saute, stop', 'Cours, saute, stop'), tx('Derrière, devant, entre', 'Derrière, devant, entre', 'Derrière, devant, entre'), tx('D’abord, avant, après', 'D’abord, avant, après', 'D’abord, avant, après')],
  artistak: [tx('Con pista', 'Pistarekin', 'With a clue'), tx('Solo la técnica', 'Teknika bakarrik', 'Technique only'), tx('Encuentra su cuadro', 'Aurkitu bere koadroa', 'Find the picture')],
  egipto: trip,
  makinak: trip,
  bizia: trip,
  jauzi_ku: [tx('Cálculo rápido', 'Kalkulu azkarra', 'Quick sums'), tx('Fracciones, áreas y %', 'Zatikiak, azalerak eta %', 'Fractions, areas and %'), tx('Ecuaciones y negativos', 'Ekuazioak eta negatiboak', 'Equations and negatives')],
  jauzi_doinu: [tx('¿Sube o baja?', 'Igo ala jaitsi?', 'Up or down?'), tx('Cuenta y compara', 'Zenbatu eta alderatu', 'Count and compare'), tx('Nombra la nota', 'Esan nota', 'Name the note')],
  jauzi_bira: [tx('Palabras', 'Hitzak', 'Words'), tx('¿Dónde, adónde, de dónde?', 'Non, nora, nondik?', 'In, to, from'), tx('El verbo correcto', 'Aditz zuzena', 'The right verb')],
  jauzi_zientzia: [tx('Explorador', 'Esploratzailea', 'Explorer'), tx('Investigador', 'Ikertzailea', 'Researcher'), tx('Maestría', 'Maisutasuna', 'Mastery')],
  jauzi_natura: [tx('Explorador', 'Esploratzailea', 'Explorer'), tx('Investigador', 'Ikertzailea', 'Researcher'), tx('Maestría', 'Maisutasuna', 'Mastery')],
  jauzi_historia: [tx('Explorador', 'Esploratzailea', 'Explorer'), tx('Investigador', 'Ikertzailea', 'Researcher'), tx('Maestría', 'Maisutasuna', 'Mastery')],
  jauzi_arte: [tx('Explorador', 'Esploratzailea', 'Explorer'), tx('Investigador', 'Ikertzailea', 'Researcher'), tx('Maestría', 'Maisutasuna', 'Mastery')],
  jauzi_english: [tx('Words', 'Words', 'Words'), tx('Opposites', 'Opposites', 'Opposites'), tx('Yesterday', 'Yesterday', 'Yesterday')],
  jauzi_french: [tx('Les mots', 'Les mots', 'Les mots'), tx('Le ou la ?', 'Le ou la ?', 'Le ou la ?'), tx('Les verbes', 'Les verbes', 'Les verbes')],
};
/** Camera distance and tilt that show the whole board of each game. */
export const lens: Record<GrandId, [number, number]> = { ku: [17.8, 0.86], doinu: [14.4, 0.52], bira: [15.8, 0.62], zientzia: [15.8, 0.84], natura: [17, 0.68], historia: [14.8, 0.55], arte: [15.6, 0.92], english: [15.9, 0.56], french: [15.9, 0.56], artistak: [11.5, 0.3], egipto: [11, 0.27], makinak: [11, 0.27], bizia: [11, 0.27], jauzi_ku: [12.5, 0.42], jauzi_doinu: [12.5, 0.42], jauzi_bira: [12.5, 0.42], jauzi_zientzia: [12.5, 0.42], jauzi_natura: [12.5, 0.42], jauzi_historia: [12.5, 0.42], jauzi_arte: [12.5, 0.42], jauzi_english: [12.5, 0.42], jauzi_french: [12.5, 0.42] };
