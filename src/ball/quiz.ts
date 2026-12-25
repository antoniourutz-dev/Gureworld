import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { SkyId } from '../sky/plan';

const same = (w: string): Text => tx(w, w, w);
type Pair = [ask: Text, answer: Text];
const list = (s: string): Pair[] => s.split('|').map((p) => p.split('=') as [string, string]).map(([a, b]) => [same(a), same(b)]);
/** Short questions whose answers fit on a ball. Mathematics makes up its own. */
export const banks: Record<Exclude<SkyId, 'ku'>, Pair[]> = {
  doinu: list('Do, Re, …=Mi|Mi, Fa, …=Sol|Fa, Sol, …=La|La, Si, …=Do|Do, Mi, …=Sol|Sol, Fa, …=Mi|Si, La, …=Sol|Do, Si, …=La|Sol, La, …=Si|Mi, Re, …=Do'),
  bira: list('handi ↔ ?=txiki|bero ↔ ?=hotz|egun ↔ ?=gau|zuri ↔ ?=beltz|gora ↔ ?=behera|azkar ↔ ?=motel|goiz ↔ ?=berandu|berri ↔ ?=zahar|ireki ↔ ?=itxi|alai ↔ ?=triste'),
  zientzia: [
    [tx('El planeta rojo', 'Planeta gorria', 'The red planet'), tx('Marte', 'Marte', 'Mars')],
    [tx('El de los grandes anillos', 'Eraztun handiak dituena', 'The one with big rings'), tx('Saturno', 'Saturno', 'Saturn')],
    [tx('El planeta más grande', 'Planetarik handiena', 'The biggest planet'), tx('Júpiter', 'Jupiter', 'Jupiter')],
    [tx('H₂O', 'H₂O', 'H₂O'), tx('agua', 'ura', 'water')],
    [tx('O₂', 'O₂', 'O₂'), tx('oxígeno', 'oxigenoa', 'oxygen')],
    [tx('Atrae el hierro', 'Burdina erakartzen du', 'It attracts iron'), tx('imán', 'imana', 'magnet')],
    [tx('La estrella más cercana', 'Izarrik hurbilena', 'The nearest star'), tx('Sol', 'Eguzkia', 'Sun')],
    [tx('Mide la temperatura', 'Tenperatura neurtzen du', 'It measures temperature'), tx('termómetro', 'termometroa', 'thermometer')],
  ],
  natura: [
    [tx('El renacuajo será…', 'Zapaburua izango da…', 'A tadpole becomes a…'), tx('rana', 'igela', 'frog')],
    [tx('La oruga será…', 'Beldarra izango da…', 'A caterpillar becomes a…'), tx('mariposa', 'tximeleta', 'butterfly')],
    [tx('La bellota será…', 'Ezkurra izango da…', 'An acorn becomes an…'), tx('roble', 'haritza', 'oak')],
    [tx('Hace miel', 'Eztia egiten du', 'It makes honey'), tx('abeja', 'erlea', 'bee')],
    [tx('Teje una red', 'Sarea ehuntzen du', 'It spins a web'), tx('araña', 'armiarma', 'spider')],
    [tx('Caza de noche y ulula', 'Gauez ehizatzen du eta ulu egiten', 'It hunts at night and hoots'), tx('búho', 'hontza', 'owl')],
    [tx('Hiberna y tiene púas', 'Hibernatu egiten du eta arantzak ditu', 'It hibernates and has spines'), tx('erizo', 'trikua', 'hedgehog')],
    [tx('Hija de la oveja', 'Ardiaren kumea', 'A baby sheep'), tx('cordero', 'arkumea', 'lamb')],
  ],
  historia: [
    [tx('Las pirámides', 'Piramideak', 'The pyramids'), tx('Egipto', 'Egipto', 'Egypt')],
    [tx('El Coliseo', 'Koliseoa', 'The Colosseum'), tx('Roma', 'Erroma', 'Rome')],
    [tx('Los primeros Juegos Olímpicos', 'Lehen Olinpiar Jokoak', 'The first Olympic Games'), tx('Grecia', 'Grezia', 'Greece')],
    [tx('La Gran Muralla', 'Harresi Handia', 'The Great Wall'), tx('China', 'Txina', 'China')],
    [tx('Machu Picchu', 'Machu Picchu', 'Machu Picchu'), tx('incas', 'inkak', 'Incas')],
    [tx('La imprenta en Europa', 'Inprenta Europan', 'The printing press in Europe'), tx('Gutenberg', 'Gutenberg', 'Gutenberg')],
    [tx('Completó la vuelta al mundo', 'Munduari itzulia osatu zion', 'Completed the voyage round the world'), tx('Elcano', 'Elkano', 'Elcano')],
    [tx('Barcos con cabeza de dragón', 'Herensuge-buruko ontziak', 'Ships with a dragon’s head'), tx('vikingos', 'bikingoak', 'Vikings')],
  ],
  arte: [
    [tx('azul + amarillo', 'urdina + horia', 'blue + yellow'), tx('verde', 'berdea', 'green')],
    [tx('rojo + amarillo', 'gorria + horia', 'red + yellow'), tx('naranja', 'laranja', 'orange')],
    [tx('rojo + azul', 'gorria + urdina', 'red + blue'), tx('morado', 'morea', 'purple')],
    [tx('rojo + blanco', 'gorria + zuria', 'red + white'), tx('rosa', 'arrosa', 'pink')],
    [tx('«El Guernica»', '«Guernica»', '“Guernica”'), tx('Picasso', 'Picasso', 'Picasso')],
    [tx('«La noche estrellada»', '«Gau izartsua»', '“The Starry Night”'), tx('Van Gogh', 'Van Gogh', 'Van Gogh')],
    [tx('«El Peine del Viento»', '«Haizearen orrazia»', '“The Comb of the Wind”'), tx('Chillida', 'Chillida', 'Chillida')],
    [tx('«Las Meninas»', '«Meninak»', '“Las Meninas”'), tx('Velázquez', 'Velázquez', 'Velázquez')],
  ],
  english: list('big ↔ ?=small|hot ↔ ?=cold|up ↔ ?=down|fast ↔ ?=slow|day ↔ ?=night|open ↔ ?=closed|happy ↔ ?=sad|old ↔ ?=new|wet ↔ ?=dry|loud ↔ ?=quiet'),
};
export interface Kick {
  ask: Text;
  balls: Text[];
  /** Index of the ball that belongs in the goal. */
  right: number;
}
export function nextKick(r: Rng, id: SkyId, scored: number, last = ''): Kick {
  let ask: Text, good: string, others: Text[], answer: Text;
  if (id === 'ku') {
    // Harder tables as goals add up
    const top = scored < 5 ? 5 : scored < 12 ? 9 : 12,
      a = 2 + Math.floor(r() * (top - 1)),
      b = 2 + Math.floor(r() * (top - 1));
    ask = same(`${a} × ${b}`);
    answer = same(String(a * b));
    others = [...new Set([a * b + a, a * b - b, a * b + b, a * b + 1, a + b, a * b + 10].filter((n) => n !== a * b && n > 0))].map((n) => same(String(n)));
  } else {
    const bank = banks[id].filter((p) => p[0].es !== last);
    [ask, answer] = pick(r, bank);
    others = [...new Map(banks[id].filter((p) => p[1].es !== answer.es).map((p) => [p[1].es, p[1]])).values()];
  }
  good = answer.es;
  const balls = shuffle(r, [answer, ...shuffle(r, others).slice(0, 3)]);
  return { ask, balls, right: balls.findIndex((b) => b.es === good) };
}
