import { tx, type Text } from '../grand/logic/util';
import type { Idea } from './lamps';
import { cablePosts, cableZ } from '../world/villagePlan';

export type Who = 'kimu' | 'itziar' | 'ibon' | 'leire' | 'ane';
export const names: Record<Who, string> = { kimu: 'Kimu', itziar: 'Itziar', ibon: 'Ibon', leire: 'Leire', ane: 'Ane' };
export interface Step {
  id: string;
  who: Who;
  /** Where it happens. Without it, it starts right away. */
  at?: [number, number];
  /** What the pupil reads while walking there. */
  goal: Text;
  lines: Text[];
  machine?: 'wire' | 'reel' | 'mill' | 'share' | 'lights' | 'word';
  idea?: Idea;
  /** The one thing to keep, once it is done. */
  learnt?: Text;
}
/** The line runs along the east trail, over the bridge and up to the mill. */
export { cableZ };
export const posts = cablePosts.map(([x]) => x);
/** Between which posts it is broken. */
export const breaks = [1, 6] as const;
export const itziarAt: [number, number] = [18.6, 2.4];
export const chapterName = tx('La plaza a oscuras', 'Plaza ilunpetan', 'The square goes dark');
export const nextName = tx('El puente roto', 'Zubi hautsia', 'The broken bridge');
export const steps: Step[] = [
  {
    id: 'dark',
    who: 'kimu',
    goal: tx('Habla con Kimu', 'Hitz egin Kimurekin', 'Talk to Kimu'),
    lines: [
      tx('¡Menos mal que has venido! Se ha apagado toda la plaza.', 'Eskerrak etorri zaren! Plaza osoa itzali da.', 'Thank goodness you came! The whole square has gone dark.'),
      tx('Y mira qué niebla. Nunca había bajado tanto.', 'Eta begira zer lainoa. Inoiz ez da hainbeste jaitsi.', 'And look at that fog. It has never come down so low.'),
      tx('Itziar está en la puerta del este. Ella entiende de luces.', 'Itziar ekialdeko atean dago. Hark argiez badaki.', 'Itziar is at the east gate. She knows about lights.'),
    ],
  },
  {
    id: 'gate',
    who: 'itziar',
    at: [16.6, 1.2],
    goal: tx('Busca a Itziar en la puerta del este', 'Bilatu Itziar ekialdeko atean', 'Find Itziar at the east gate'),
    lines: [
      tx('Las farolas están bien. Lo que no llega es la electricidad.', 'Farolak ondo daude. Elektrizitatea da iristen ez dena.', 'The lamps are fine. It is the electricity that is not arriving.'),
      tx('Viene del molino viejo, al otro lado del río, por este cable.', 'Errota zaharretik dator, ibaiaren beste aldetik, kable honetatik.', 'It comes from the old mill, across the river, along this cable.'),
      tx('La corriente necesita un camino entero, sin cortes. Síguelo y busca dónde se ha roto.', 'Korronteak bide osoa behar du, etenik gabe. Jarraitu kableari eta bilatu non hautsi den.', 'The current needs a whole path with no cuts. Follow it and find where it is broken.'),
    ],
  },
  {
    id: 'wire',
    who: 'kimu',
    at: [29, 1.7],
    goal: tx('Sigue el cable hasta el corte', 'Jarraitu kableari eten arte', 'Follow the cable to the cut'),
    machine: 'wire',
    idea: 'eroale',
    lines: [tx('¡Aquí está! Hay que unir las dos puntas con algo que deje pasar la corriente.', 'Hemen dago! Bi muturrak lotu behar dira, korrontea pasatzen uzten duen zerbaitekin.', 'Here it is! We must join both ends with something that lets the current through.')],
    learnt: tx('Los metales conducen la electricidad. La madera seca, el cristal y la goma no.', 'Metalek elektrizitatea eroaten dute. Egur lehorrak, kristalak eta gomak ez.', 'Metals conduct electricity. Dry wood, glass and rubber do not.'),
  },
  {
    id: 'reel',
    who: 'ibon',
    at: [66, 0.6],
    goal: tx('El cable sigue hacia el puente. Pregunta a Ibon', 'Kablea zubirantz doa. Galdetu Iboni', 'The cable goes to the bridge. Ask Ibon'),
    machine: 'reel',
    idea: 'zati',
    lines: [tx('El viento se llevó un trozo entero. Tengo cables sueltos, pero tienen que encajar justos: ni cortos ni largos.', 'Haizeak zati oso bat eraman zuen. Kable solteak ditut, baina zehatz sartu behar dira: ez labur, ez luze.', 'The wind took a whole piece. I have spare cables, but they must fit exactly: not short, not long.')],
    learnt: tx('Varios trozos juntos pueden medir lo mismo que uno entero.', 'Hainbat zatik elkarrekin osoak adina neur dezakete.', 'Several pieces together can measure the same as a whole one.'),
  },
  {
    id: 'mill',
    who: 'leire',
    at: [88.4, 9.4],
    goal: tx('Cruza el puente hasta el molino', 'Gurutzatu zubia errotaraino', 'Cross the bridge to the mill'),
    machine: 'mill',
    idea: 'errota',
    lines: [
      tx('¡Kaixo! Cerré la compuerta cuando bajó la niebla, y la rueda se paró.', 'Kaixo! Lainoa jaitsi zenean uhatea itxi nuen, eta gurpila gelditu zen.', 'Kaixo! I closed the gate when the fog came down, and the wheel stopped.'),
      tx('El agua cae y empuja la rueda. La rueda mueve la dinamo, y la dinamo hace electricidad.', 'Ura erori eta gurpila bultzatzen du. Gurpilak dinamoa mugitzen du, eta dinamoak elektrizitatea egiten du.', 'Water falls and pushes the wheel. The wheel turns the dynamo, and the dynamo makes electricity.'),
      tx('Ábrela tú. Pero calcula antes: si pasa demasiada, salta el freno.', 'Ireki zuk. Baina kalkulatu lehenago: gehiegi pasatzen bada, balaztak salto egiten du.', 'You open it. But work it out first: too much, and the brake comes on.'),
    ],
    learnt: tx('Más agua o más altura dan más energía. El doble de altura, el doble de energía.', 'Ur gehiagok edo altuera handiagoak energia gehiago ematen du. Altuera bikoitza, energia bikoitza.', 'More water or more height gives more energy. Twice the height, twice the energy.'),
  },
  {
    id: 'share',
    who: 'ane',
    at: [0, 9.6],
    goal: tx('Vuelve a la plaza: Ane te espera', 'Itzuli plazara: Ane zain duzu', 'Go back to the square: Ane is waiting'),
    machine: 'share',
    idea: 'watt',
    lines: [
      tx('¡Ya llega corriente! Las farolas gastan muy poquito, así que esas seguro.', 'Badator korrontea! Farolek oso gutxi gastatzen dute, beraz horiek bai.', 'The current is coming! The street lamps use very little, so those are safe.'),
      tx('Para lo demás no alcanza todo a la vez. Reparte tú: alguien tendrá que esperar a mañana.', 'Besterako ez da dena batera iristen. Banatu zuk: norbaitek bihar arte itxaron beharko du.', 'For the rest there is not enough at once. You share it out: someone will have to wait until tomorrow.'),
    ],
    learnt: tx('Lo que gastan todos juntos no puede pasar de la potencia que llega.', 'Denek batera gastatzen dutenak ezin du iristen den potentzia gainditu.', 'What everyone uses together cannot be more than the power that arrives.'),
  },
  {
    id: 'lights',
    who: 'kimu',
    goal: tx('Enciende la plaza', 'Piztu plaza', 'Light the square'),
    machine: 'lights',
    lines: [tx('Te toca a ti. ¡Dale al interruptor!', 'Zure txanda da. Eman etengailuari!', 'It is your turn. Flip the switch!')],
  },
  {
    id: 'word',
    who: 'kimu',
    goal: tx('Mira qué ha traído Kimu', 'Begiratu Kimuk zer ekarri duen', 'See what Kimu has brought'),
    machine: 'word',
    idea: 'goiztiri',
    lines: [
      tx('Espera… En la rueda del molino había una chapa enganchada. Tiene una palabra escrita.', 'Itxaron… Errotako gurpilean txapa bat zegoen itsatsita. Hitz bat du idatzita.', 'Wait… There was a metal plate stuck in the mill wheel. It has a word on it.'),
      tx('He preguntado a toda la plaza. Nadie se acuerda de qué significa.', 'Plaza osoari galdetu diot. Inork ez du gogoratzen zer esan nahi duen.', 'I asked the whole square. Nobody remembers what it means.'),
    ],
    learnt: tx('«Goiztiri» es la primera luz del día. «Goiz» quiere decir mañana.', '«Goiztiri» eguneko lehen argia da. «Goiz» dauka barruan.', '“Goiztiri” is the first light of the day. “Goiz” means morning.'),
  },
];
export const last = steps.length;
export const stepIndex = (id: string) => steps.findIndex((s) => s.id === id);
/** The neighbours remember what was decided. */
export const after: Record<'oven' | 'school', Text> = {
  oven: tx('¡Mañana, pan caliente para todos! La escuela esperará un día, y nadie ha llorado mucho.', 'Bihar, ogi beroa denontzat! Eskolak egun bat itxarongo du, eta inork ez du negar handirik egin.', 'Warm bread for everyone tomorrow! School will wait a day, and nobody cried much.'),
  school: tx('Mañana hay clase con luz. El pan será de ayer, pero tostado está buenísimo.', 'Bihar argiarekin izango da eskola. Ogia atzokoa izango da, baina txigortuta oso ona dago.', 'There will be lessons with light tomorrow. The bread will be yesterday’s, but it is great toasted.'),
};
export const memories: Record<'oven' | 'school', Text> = {
  oven: tx('Gracias a ti el horno no se apagó. Hoy ya hay luz también en la escuela.', 'Zuri esker labea ez zen itzali. Gaur eskolan ere badago argia.', 'Thanks to you the oven never went out. Today the school has light too.'),
  school: tx('Gracias a ti hubo clase con luz. Hoy ya hay pan recién hecho otra vez.', 'Zuri esker eskola argiarekin izan genuen. Gaur berriro ogi egin berria dago.', 'Thanks to you we had lessons with light. Today there is fresh bread again.'),
};
export const teaser = tx('¿Quién escribió «goiztiri»? Y otra cosa: anoche alguien cruzó el puente dentro de la niebla. Hoy al puente le falta un trozo.', 'Nork idatzi zuen «goiztiri»? Eta beste gauza bat: bart norbaitek zubia gurutzatu zuen laino barruan. Gaur zati bat falta zaio zubiari.', 'Who wrote “goiztiri”? And another thing: last night someone crossed the bridge inside the fog. Today a piece of the bridge is missing.');
