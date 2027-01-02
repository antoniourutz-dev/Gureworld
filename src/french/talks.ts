import { tx, type Text } from '../grand/logic/util';

export const spots = ['cafe', 'metro', 'marche'] as const;
export type SpotId = (typeof spots)[number];
export type Level = 0 | 1 | 2;
export interface Line {
  /** What the French person says. */
  hear: string;
  means: Text;
  /** What the pupil answers. */
  reply: string;
  want: Text;
  /** Other answers that are just as good. */
  or?: string[];
  /** Words that do not belong. */
  extra: string[];
  tip: Text;
}
export interface Talk {
  lines: [Line, Line, Line];
  ask: Text;
  options: [Text, Text, Text];
  /** The first option is the right one; they are shuffled on screen. */
  why: Text;
}
const L = (hear: string, means: Text, reply: string, want: Text, extra: string[], tip: Text, or: string[] = []): Line => ({ hear, means, reply, want, extra, tip, or });
const same = (s: string) => tx(s, s, s);
const nasal = tx('«on», «an» e «in» salen por la nariz: no pronuncies la n al final.', '«on», «an» eta «in» sudurretik ateratzen dira: ez ahoskatu amaierako n-a.', '“on”, “an” and “in” go through your nose: do not say the n at the end.');
const silent = tx('Muchas letras finales no suenan: «s’il vous plaît» termina en «plé».', 'Amaierako letra asko ez dira entzuten: «s’il vous plaît» «plé» amaitzen da.', 'Many final letters are silent: “s’il vous plaît” ends like “play”.');
const ruu = tx('La r francesa se hace en la garganta, como una gárgara suave.', 'Frantsesezko r-a eztarrian egiten da, gargara leun bat bezala.', 'The French r is made in the throat, like a gentle gargle.');
const youu = tx('Para la «u» de «une» pon la boca de «u» y di «i».', '«une» hitzeko «u» egiteko, jarri ahoa «u» esateko bezala eta esan «i».', 'For the “u” in “une”, shape your lips for “oo” and say “ee”.');
const liaison = tx('Se unen: «vous allez» suena «vu-salé», con una s suave.', 'Lotu egiten dira: «vous allez» «vu-zale» entzuten da.', 'They join up: “vous allez” sounds like “voo-zalay”.');

export const talks: Record<SpotId, [Talk, Talk, Talk]> = {
  cafe: [
    {
      lines: [
        L('Bonjour ! Vous désirez ?', tx('¡Hola! ¿Qué desea?', 'Kaixo! Zer nahi duzu?', 'Hello! What would you like?'), 'Un chocolat chaud, s’il vous plaît.', tx('Pide un chocolate caliente, por favor.', 'Eskatu txokolate bero bat, mesedez.', 'Ask for a hot chocolate, please.'), ['froid', 'une'], silent, ['Bonjour, un chocolat chaud, s’il vous plaît.', 'Un chocolat chaud s’il te plaît']),
        L('Avec un croissant ?', tx('¿Con un cruasán?', 'Kruasan batekin?', 'With a croissant?'), 'Oui, avec un croissant.', tx('Di que sí, con un cruasán.', 'Esan baietz, kruasan batekin.', 'Say yes, with a croissant.'), ['non', 'sans'], nasal, ['Oui, merci.', 'Oui, s’il vous plaît.']),
        L('Voilà ! Bon appétit !', tx('¡Aquí tiene! ¡Que aproveche!', 'Hemen duzu! On egin!', 'Here you are! Enjoy your meal!'), 'Merci beaucoup !', tx('Dale muchas gracias.', 'Eman eskerrik asko.', 'Say thank you very much.'), ['bonjour', 'pardon'], ruu, ['Merci !']),
      ],
      ask: tx('¿Qué te han traído?', 'Zer ekarri dizute?', 'What did they bring you?'),
      options: [tx('Chocolate caliente y un cruasán', 'Txokolate beroa eta kruasan bat', 'Hot chocolate and a croissant'), tx('Leche fría y una tostada', 'Esne hotza eta ogi xigortua', 'Cold milk and toast'), tx('Dos cruasanes', 'Bi kruasan', 'Two croissants')],
      why: tx('«Chaud» es caliente y «avec» es con.', '«Chaud» beroa da eta «avec» -(r)ekin.', '“Chaud” means hot and “avec” means with.'),
    },
    {
      lines: [
        L('Qu’est-ce que vous prenez ?', tx('¿Qué va a tomar?', 'Zer hartuko duzu?', 'What will you have?'), 'Je voudrais une crêpe au sucre.', tx('Quisieras una crepe con azúcar.', 'Azukredun krepe bat nahi zenuke.', 'You would like a pancake with sugar.'), ['un', 'sel'], youu, ['Je voudrais une crêpe au sucre, s’il vous plaît.', 'Une crêpe au sucre, s’il vous plaît.']),
        L('Et comme boisson ?', tx('¿Y para beber?', 'Eta edateko?', 'And to drink?'), 'Un jus d’orange, sans glaçons.', tx('Un zumo de naranja, sin hielo.', 'Laranja-zuku bat, izotzik gabe.', 'An orange juice, without ice.'), ['avec', 'une'], nasal, ['Un jus d’orange sans glaçons, s’il vous plaît.', 'Je voudrais un jus d’orange, sans glaçons.']),
        L('C’est tout ?', tx('¿Eso es todo?', 'Hori da dena?', 'Is that all?'), 'Oui. L’addition, s’il vous plaît.', tx('Di que sí y pide la cuenta.', 'Esan baietz eta eskatu kontua.', 'Say yes and ask for the bill.'), ['non', 'carte'], silent, ['L’addition, s’il vous plaît.']),
      ],
      ask: tx('¿Cómo quieres el zumo?', 'Nola nahi duzu zukua?', 'How do you want your juice?'),
      options: [tx('Sin hielo', 'Izotzik gabe', 'Without ice'), tx('Con mucho hielo', 'Izotz askorekin', 'With lots of ice'), tx('Con azúcar', 'Azukrearekin', 'With sugar')],
      why: tx('«Sans» es sin. Lo contrario es «avec».', '«Sans» gabe da. Kontrakoa «avec» da.', '“Sans” means without. The opposite is “avec”.'),
    },
    {
      lines: [
        L('Je suis désolée, il n’y a plus de crêpes.', tx('Lo siento, ya no quedan crepes.', 'Sentitzen dut, ez da kreperik geratzen.', 'I am sorry, there are no more pancakes.'), 'Qu’est-ce que vous me conseillez ?', tx('Pregunta qué te aconseja.', 'Galdetu zer gomendatzen dizun.', 'Ask what she recommends.'), ['combien', 'mangez'], tx('«Qu’est-ce que» se dice de un tirón: «kes-ke».', '«Qu’est-ce que» batera esaten da: «kes-ke».', '“Qu’est-ce que” is said in one go: “kess-kuh”.'), ['Que me conseillez-vous ?']),
        L('La tarte aux pommes est délicieuse.', tx('La tarta de manzana está deliciosa.', 'Sagar-tarta goxo-goxoa dago.', 'The apple tart is delicious.'), 'Alors, je vais prendre une tarte.', tx('Entonces vas a tomar una tarta.', 'Orduan, tarta bat hartuko duzu.', 'Then you will have a tart.'), ['prends', 'un'], tx('«Je vais» + verbo cuenta lo que vas a hacer.', '«Je vais» + aditza: egingo duzuna.', '“Je vais” + verb tells what you are going to do.'), ['Je vais prendre une tarte.', 'Alors je vais prendre une tarte aux pommes.']),
        L('Sur place ou à emporter ?', tx('¿Para tomar aquí o para llevar?', 'Hemen hartzeko ala eramateko?', 'To eat here or to take away?'), 'À emporter, parce que je prends le métro.', tx('Para llevar, porque coges el metro.', 'Eramateko, metroa hartuko duzulako.', 'To take away, because you are taking the metro.'), ['mais', 'sur'], nasal, ['À emporter, s’il vous plaît, parce que je prends le métro.']),
      ],
      ask: tx('¿Por qué te llevas la tarta?', 'Zergatik eramango duzu tarta?', 'Why do you take the tart away?'),
      options: [tx('Vas a coger el metro', 'Metroa hartuko duzu', 'You are taking the metro'), tx('Está cerrado', 'Itxita dago', 'It is closed'), tx('No te gusta', 'Ez zaizu gustatzen', 'You do not like it')],
      why: tx('«Parce que» introduce la razón.', '«Parce que» hitzek arrazoia ematen dute.', '“Parce que” gives the reason.'),
    },
  ],
  metro: [
    {
      lines: [
        L('Bonjour ! Vous cherchez quelque chose ?', tx('¡Hola! ¿Busca algo?', 'Kaixo! Zerbaiten bila zabiltza?', 'Hello! Are you looking for something?'), 'Où est la tour Eiffel ?', tx('Pregunta dónde está la torre Eiffel.', 'Galdetu non dagoen Eiffel dorrea.', 'Ask where the Eiffel Tower is.'), ['qui', 'le'], tx('«Où», con acento, es dónde. «Ou», sin él, es o.', '«Où», azentuarekin, non da. «Ou», gabe, edo da.', '“Où” with an accent is where. “Ou” without it is or.'), ['Bonjour, où est la tour Eiffel ?', 'Je cherche la tour Eiffel.']),
        L('C’est tout droit.', tx('Todo recto.', 'Zuzen-zuzen.', 'It is straight ahead.'), 'C’est loin ?', tx('Pregunta si está lejos.', 'Galdetu urrun dagoen.', 'Ask if it is far.'), ['près', 'bien'], nasal, ['Est-ce que c’est loin ?']),
        L('Non, cinq minutes à pied.', tx('No, cinco minutos a pie.', 'Ez, bost minutu oinez.', 'No, five minutes on foot.'), 'Merci, au revoir !', tx('Da las gracias y despídete.', 'Eman eskerrak eta agurtu.', 'Say thank you and goodbye.'), ['bonjour', 'pardon'], ruu, ['Merci beaucoup, au revoir !']),
      ],
      ask: tx('¿Cómo vas a llegar?', 'Nola iritsiko zara?', 'How will you get there?'),
      options: [tx('Andando cinco minutos', 'Bost minutu oinez', 'Walking for five minutes'), tx('En autobús, media hora', 'Autobusez, ordu erdi', 'By bus, half an hour'), tx('En barco', 'Itsasontziz', 'By boat')],
      why: tx('«À pied» es a pie.', '«À pied» oinez da.', '“À pied” means on foot.'),
    },
    {
      lines: [
        L('Où allez-vous ?', tx('¿Adónde va?', 'Nora zoaz?', 'Where are you going?'), 'Je vais au musée du Louvre.', tx('Vas al museo del Louvre.', 'Louvre museora zoaz.', 'You are going to the Louvre museum.'), ['à', 'la'], liaison, ['Au musée du Louvre.', 'Je vais au Louvre.']),
        L('Prenez la ligne une.', tx('Coja la línea uno.', 'Hartu lehen linea.', 'Take line one.'), 'Où est-ce que je descends ?', tx('Pregunta dónde te bajas.', 'Galdetu non jaitsi behar duzun.', 'Ask where to get off.'), ['quand', 'monte'], tx('«Descendre» es bajar y «monter», subir.', '«Descendre» jaistea da eta «monter», igotzea.', '“Descendre” is to get off and “monter” to get on.'), ['Je descends où ?', 'Où je descends ?']),
        L('À la station Palais-Royal.', tx('En la estación Palais-Royal.', 'Palais-Royal geltokian.', 'At Palais-Royal station.'), 'D’accord, je descends à Palais-Royal.', tx('De acuerdo: repite dónde te bajas.', 'Ados: errepikatu non jaitsiko zaren.', 'Agree, and repeat where you get off.'), ['monte', 'mais'], ruu, ['D’accord, à Palais-Royal.']),
      ],
      ask: tx('¿Qué línea coges?', 'Zein linea hartuko duzu?', 'Which line do you take?'),
      options: [tx('La uno', 'Lehena', 'Line one'), tx('La once', 'Hamaikagarrena', 'Line eleven'), tx('La dos', 'Bigarrena', 'Line two')],
      why: tx('«Une» es uno en femenino, porque «ligne» es femenino.', '«Une» bat da, femeninoan: «ligne» femeninoa delako.', '“Une” is the feminine one, because “ligne” is feminine.'),
    },
    {
      lines: [
        L('Attention, la ligne une est fermée aujourd’hui.', tx('Atención, la línea uno está cerrada hoy.', 'Kontuz, lehen linea itxita dago gaur.', 'Careful, line one is closed today.'), 'Comment est-ce que je peux y aller ?', tx('Pregunta cómo puedes ir.', 'Galdetu nola joan zaitezkeen.', 'Ask how you can get there.'), ['pourquoi', 'veux'], tx('La «y» quiere decir «allí»: «y aller», ir allí.', '«y» hitzak «hara» esan nahi du: «y aller», hara joan.', 'The “y” means “there”: “y aller”, to go there.'), ['Comment je peux y aller ?', 'Comment y aller ?']),
        L('Vous pouvez prendre le bus ou marcher.', tx('Puede coger el autobús o ir andando.', 'Autobusa har dezakezu, edo oinez joan.', 'You can take the bus or walk.'), 'Je préfère marcher s’il ne pleut pas.', tx('Prefieres andar si no llueve.', 'Oinez joan nahiago duzu, euririk ez badu.', 'You prefer to walk if it is not raining.'), ['neige', 'quand'], tx('La negación abraza al verbo: «ne» pleut «pas».', 'Ezezkoak aditza besarkatzen du: «ne» pleut «pas».', 'The negative hugs the verb: “ne” pleut “pas”.')),
        L('Alors, traversez le pont et tournez à gauche.', tx('Entonces cruce el puente y gire a la izquierda.', 'Orduan, zeharkatu zubia eta biratu ezkerrera.', 'Then cross the bridge and turn left.'), 'Je traverse le pont, puis je tourne à gauche.', tx('Repite: cruzas el puente y luego giras a la izquierda.', 'Errepikatu: zubia zeharkatu eta gero ezkerrera biratu.', 'Repeat: you cross the bridge, then turn left.'), ['droite', 'avant'], ruu, ['Je traverse le pont et je tourne à gauche.']),
      ],
      ask: tx('Después del puente, ¿hacia dónde?', 'Zubiaren ondoren, nora?', 'After the bridge, which way?'),
      options: [tx('A la izquierda', 'Ezkerrera', 'Left'), tx('A la derecha', 'Eskuinera', 'Right'), tx('Todo recto', 'Zuzen', 'Straight on')],
      why: tx('«À gauche» es a la izquierda; «à droite», a la derecha.', '«À gauche» ezkerrera da; «à droite», eskuinera.', '“À gauche” is left; “à droite” is right.'),
    },
  ],
  marche: [
    {
      lines: [
        L('Bonjour ! Je vous écoute.', tx('¡Hola! Dígame.', 'Kaixo! Esan.', 'Hello! How can I help?'), 'Je voudrais des pommes.', tx('Quisieras manzanas.', 'Sagarrak nahi zenituzke.', 'You would like some apples.'), ['une', 'poires'], tx('«Je voudrais» es más amable que «je veux».', '«Je voudrais» «je veux» baino adeitsuagoa da.', '“Je voudrais” is more polite than “je veux”.'), ['Bonjour, je voudrais des pommes.', 'Je voudrais des pommes, s’il vous plaît.', 'Des pommes, s’il vous plaît.']),
        L('Combien ?', tx('¿Cuántas?', 'Zenbat?', 'How many?'), 'Trois pommes, s’il vous plaît.', tx('Tres manzanas, por favor.', 'Hiru sagar, mesedez.', 'Three apples, please.'), ['deux', 'treize'], ruu, ['Trois, s’il vous plaît.']),
        L('Et avec ceci ?', tx('¿Y algo más?', 'Eta beste zerbait?', 'Anything else?'), 'C’est tout, merci.', tx('Eso es todo, gracias.', 'Hori da dena, eskerrik asko.', 'That is all, thank you.'), ['non', 'encore'], tx('La t final de «tout» no suena: «tu».', '«tout» hitzaren amaierako t-a ez da entzuten: «tu».', 'The last t of “tout” is silent: “too”.'), ['Non, c’est tout, merci.']),
      ],
      ask: tx('¿Cuántas manzanas llevas?', 'Zenbat sagar daramatzazu?', 'How many apples do you have?'),
      options: [same('3'), same('13'), same('2')],
      why: tx('«Trois» es tres; «treize», trece.', '«Trois» hiru da; «treize», hamahiru.', '“Trois” is three; “treize”, thirteen.'),
    },
    {
      lines: [
        L('Goûtez ce fromage !', tx('¡Pruebe este queso!', 'Dastatu gazta hau!', 'Taste this cheese!'), 'Il est très bon !', tx('Di que está muy bueno.', 'Esan oso ona dagoela.', 'Say it is very good.'), ['mauvais', 'elle'], tx('«Fromage» es masculino: por eso «il» y «bon».', '«Fromage» maskulinoa da: horregatik «il» eta «bon».', '“Fromage” is masculine: that is why “il” and “bon”.'), ['C’est très bon !', 'Il est bon !']),
        L('Vous en voulez un morceau ?', tx('¿Quiere un trozo?', 'Zati bat nahi duzu?', 'Do you want a piece?'), 'Oui, un petit morceau.', tx('Sí, un trozo pequeño.', 'Bai, zati txiki bat.', 'Yes, a small piece.'), ['grand', 'une'], silent, ['Oui, un petit morceau, s’il vous plaît.']),
        L('Ça fait quatre euros.', tx('Son cuatro euros.', 'Lau euro dira.', 'That is four euros.'), 'Voici cinq euros.', tx('Aquí tiene cinco euros.', 'Hona hemen bost euro.', 'Here are five euros.'), ['quinze', 'voilà'], tx('«Cinq euros» se une: «sen-keuro».', '«Cinq euros» lotu egiten da: «sen-keuro».', '“Cinq euros” joins up: “san-kuro”.'), ['Voilà cinq euros.']),
      ],
      ask: tx('¿Cuánto te devuelven?', 'Zenbat itzuliko dizute?', 'How much change do you get?'),
      options: [same('1 €'), same('9 €'), same('11 €')],
      why: tx('Cinco menos cuatro: «un euro».', 'Bost ken lau: «un euro».', 'Five minus four: “un euro”.'),
    },
    {
      lines: [
        L('Qu’est-ce que vous préparez ce soir ?', tx('¿Qué va a preparar esta noche?', 'Zer prestatuko duzu gaur gauean?', 'What are you cooking tonight?'), 'Je fais une soupe pour ma famille.', tx('Haces una sopa para tu familia.', 'Zopa bat egingo duzu zure familiarentzat.', 'You are making a soup for your family.'), ['mon', 'gâteau'], tx('«Famille» es femenino: «ma famille».', '«Famille» femeninoa da: «ma famille».', '“Famille” is feminine: “ma famille”.'), ['Je prépare une soupe pour ma famille.', 'Une soupe pour ma famille.']),
        L('Il vous faut des carottes et des poireaux.', tx('Le hacen falta zanahorias y puerros.', 'Azenarioak eta porruak behar dituzu.', 'You need carrots and leeks.'), 'Vous avez aussi des oignons ?', tx('Pregunta si también tiene cebollas.', 'Galdetu tipulak ere baduen.', 'Ask if she has onions too.'), ['pas', 'oranges'], liaison, ['Est-ce que vous avez aussi des oignons ?', 'Avez-vous aussi des oignons ?']),
        L('Bien sûr ! Ils viennent de ma ferme.', tx('¡Claro! Vienen de mi granja.', 'Noski! Nire baserritik datoz.', 'Of course! They come from my farm.'), 'Super, j’en prends quatre.', tx('Genial, te llevas cuatro.', 'Bikain, lau hartuko dituzu.', 'Great, you will take four.'), ['quarante', 'donne'], tx('«En» evita repetir «oignons»: «j’en prends quatre».', '«En» hitzak «oignons» ez errepikatzeko balio du.', '“En” saves repeating “oignons”: “j’en prends quatre”.'), ['J’en prends quatre.']),
      ],
      ask: tx('¿De dónde son las cebollas?', 'Nongoak dira tipulak?', 'Where are the onions from?'),
      options: [tx('De la granja de la vendedora', 'Saltzailearen baserrikoak', 'From the seller’s farm'), tx('De España', 'Espainiakoak', 'From Spain'), tx('De otro mercado', 'Beste azoka batekoak', 'From another market')],
      why: tx('«Ma ferme» es mi granja.', '«Ma ferme» nire baserria da.', '“Ma ferme” means my farm.'),
    },
  ],
};
export const spotNames: Record<SpotId, Text> = { cafe: same('Le Café'), metro: same('Le Métro'), marche: same('Le Marché') };
export const spotHints: Record<SpotId, Text> = {
  cafe: tx('Pide algo en francés', 'Eskatu zerbait frantsesez', 'Order something in French'),
  metro: tx('Encuentra el camino en francés', 'Aurkitu bidea frantsesez', 'Find the way in French'),
  marche: tx('Haz la compra en francés', 'Egin erosketak frantsesez', 'Go shopping in French'),
};
export const hosts: Record<SpotId, string> = { cafe: 'Colette', metro: 'Hugo', marche: 'Zoé' };
export const phraseKey = (s: SpotId, l: number, i: number) => `${s}.${l}.${i}`;

/** Words as they sound the same: no capitals, stops or curly quotes. */
export function words(s: string) {
  return s
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/-/g, ' ')
    .replace(/[^a-zàâäçéèêëîïôöùûüœæ0-9' ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}
const bare = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const flat = (s: string) => words(s).map(bare).join(' ');
/** Accents can be forgotten when typing: the right spelling is shown afterwards. */
export const matches = (line: Line, said: string) => [line.reply, ...(line.or ?? [])].some((x) => flat(x) === flat(said));
/** How much of the sentence was heard, from 0 to 1. */
export function heard(line: Line, said: string) {
  const mine = flat(said).replace(/'/g, ' ').split(' ');
  return Math.max(
    ...[line.reply, ...(line.or ?? [])].map((x) => {
      const target = flat(x).replace(/'/g, ' ').split(' ').filter((w) => w.length > 1);
      // Compare in spoken order. A reversed sentence must not score like the model.
      const phrase = mine.filter(w => w.length > 1);
      const scores = new Array<number>(target.length + 1).fill(0);
      for (const word of phrase) {
        let diag = 0;
        for (let j = 1; j <= target.length; j++) {
          const old = scores[j];
          scores[j] = word === target[j-1] ? diag + 1 : Math.max(old, scores[j-1]);
          diag = old;
        }
      }
      return scores[target.length] / Math.max(1, target.length, phrase.length);
    }),
  );
}
export const enough = 0.7;
/** The pieces to put in order: each keeps its apostrophe and its comma. */
export const pieces = (line: Line) => line.reply.split(' ').filter((w) => !/^[!?.,]+$/.test(w));
