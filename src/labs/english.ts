import type { Port } from './progress';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
export type Turn = { prompt: string; model: string; meaning: string; alternatives: string[]; tip: string };
export type Talk = { turns: Turn[]; test: string; choices: string[]; correct: number; explain: string };
const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export function words(s: string) {
  return s
    .toLowerCase()
    .replace(/[’‘ʼ]/g, "'")
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bi'd\b/g, 'i would')
    .replace(/\bi'll\b/g, 'i will')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bthat's\b/g, 'that is')
    .replace(/\bwhere's\b/g, 'where is')
    .replace(/\bthere's\b/g, 'there is')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\b(\d+)\b/g, (_, n) => numbers[Number(n)] ?? n)
    .replace(/[^a-z0-9']+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}
export function compare(turn: Turn, value: string) {
  const answer = words(value);
  const matches = [turn.model, ...turn.alternatives].map((line) => {
    const target = words(line);
    let i = 0;
    while (i < target.length && answer[i] === target[i]) i++;
    return { ok: i === answer.length && i === target.length, i, next: target[i], target };
  });
  return matches.find((x) => x.ok) ?? matches.sort((a, b) => b.i - a.i)[0];
}
export function conversation(id: Port, l: number, round: number, lang: AppLanguage): Talk {
  const k = round % 3,
    t = translator(lang);
  const turn = (
    prompt: string,
    model: string,
    es: string,
    eu: string,
    tip: string,
    alternatives: string[] = [],
  ): Turn => ({ prompt, model, meaning: t(es, eu, model), tip, alternatives });
  const quiz = (turns: Turn[], test: string, choices: string[], explain: string): Talk => {
    // Instructions in English should support recall without printing the entire reply.
    if (lang === 'en') {
      const clues = {
        cafe: [
          [
            'Ask for ' + ['water', 'milk', 'tea'][k] + ' politely.',
            'Choose the cold drink.',
            'Decline politely.',
          ],
          [
            'Ask for ' + ['apples', 'pears', 'oranges'][k] + '.',
            'Ask for ' + (k + 2) + ' of them.',
            'Ask the price.',
          ],
          [
            'Ask for ' + ['water', 'milk', 'tea'][k] + ' instead.',
            'You want to take it away.',
            'Promise to collect it at ' + (k + 5) + '.',
          ],
        ],
        route: [
          [
            'Ask for directions to the ' + ['museum', 'market', 'station'][k] + '.',
            'Check the landmark.',
            'Thank Pip.',
          ],
          [
            'Tell Pip your destination is the ' + ['museum', 'market', 'station'][k] + '.',
            'Ask about the distance.',
            'Choose to go on foot.',
          ],
          [
            'Ask how to get to the ' + ['museum', 'market', 'station'][k] + '.',
            'Ask about an alternative route.',
            'Repeat the directions back.',
          ],
        ],
        radio: [
          [
            'Describe today’s ' + ['wind', 'rain', 'fog'][k] + '.',
            'Report ' + (k + 2) + ' boats.',
            'Say goodbye.',
          ],
          [
            'Report ' + ['wind', 'rain', 'fog'][k] + '.',
            'Ask about arrival time.',
            'Say you will wait until the new time.',
          ],
          [
            'Explain the delay. Think about ' + ['wind', 'rain', 'fog'][k] + '.',
            'Ask which message to send.',
            'Pass the exact message on to the captain.',
          ],
        ],
      };
      turns.forEach((v, i) => {
        v.meaning = clues[id][l][i];
      });
    }

    const shift = (k + l + (['cafe', 'route', 'radio'].indexOf(id) + 1)) % 3;
    return {
      turns,
      test,
      choices: choices.map((_, i) => choices[(i + shift) % 3]),
      correct: (3 - shift) % 3,
      explain,
    };
  };
  const th = t(
    'En «thank» deja pasar aire entre la lengua y los dientes.',
    '«Thank» esatean utzi airea mihiaren eta hortzen artean pasatzen.',
    'For “thank”, let air pass between tongue and teeth.',
  );
  const rising = t(
    'Haz una pequeña pausa antes de «please».',
    'Egin eten labur bat «please» esan aurretik.',
    'Pause briefly before “please”.',
  );
  const stress = t(
    'Destaca la palabra que cambia el mensaje.',
    'Nabarmendu mezua aldatzen duen hitza.',
    'Stress the word that changes the message.',
  );
  const link = t(
    'Une las palabras cortas al hablar sin perder el sonido final.',
    'Lotu hitz laburrak azken soinua galdu gabe.',
    'Join short words but keep their final sound.',
  );
  const yes = turn('Would you like anything else?', 'No, thank you.', 'No, gracias.', 'Ez, eskerrik asko.', th, [
    'No, thanks.',
    'No, I am fine, thank you.',
  ]);
  const fruit = ['apples', 'pears', 'oranges'][k],
    fr = ['manzanas', 'peras', 'naranjas'][k],
    eu = ['sagar', 'udare', 'laranja'][k],
    n = numbers[k + 2];
  const drink = ['water', 'milk', 'tea'][k],
    ds = ['agua', 'leche', 'té'][k],
    de = ['ura', 'esnea', 'tea'][k];
  const order = turn(
    'Hello! What would you like to drink?',
    'Can I have some ' + drink + ', please?',
    '¿Me das ' + ds + ', por favor?',
    de + ' nahi dut, mesedez.',
    rising,
    [
      "I'd like some " + drink + ', please.',
      drink + ', please.',
      'Could I have some ' + drink + ', please?',
      'Could I have ' + drink + ', please?',
      'May I have some ' + drink + ', please?',
      'May I have ' + drink + ', please?',
      'Can I please have some ' + drink + '?',
      'Can I have ' + drink + ' please?',
      'I would like ' + drink + ' please.',
    ],
  );
  const time = numbers[5 + k],
    after = numbers[6 + k];
  const bye = turn(
    'See you tomorrow!',
    'See you tomorrow!',
    '¡Hasta mañana!',
    'Bihar arte!',
    t(
      'Acentúa la segunda sílaba de «tomorrow».',
      'Nabarmendu «tomorrow» hitzaren bigarren silaba.',
      'Stress the second syllable of “tomorrow”.',
    ),
    ['See you!', 'Goodbye!', 'Bye!'],
  );
  if (id === 'cafe') {
    if (l === 0)
      return quiz(
        [
          order,
          turn('Hot or cold?', 'Cold, please.', 'Frío, por favor.', 'Hotza, mesedez.', rising, [
            'I would like it cold, please.',
            'Cold.',
          ]),
          yes,
        ],
        'What did you order?',
        [drink, 'juice', 'coffee'],
        'You asked for cold ' + drink + '.',
      );
    if (l === 1)
      return quiz(
        [
          turn(
            'What fruit do you need?',
            'I would like some ' + fruit + ', please.',
            'Quiero ' + fr + ', por favor.',
            eu + ' batzuk nahi ditut, mesedez.',
            rising,
            [fruit + ', please.', 'Can I have some ' + fruit + ', please?'],
          ),
          turn('How many?', n + ', please.', k + 2 + ', por favor.', k + 2 + ', mesedez.', stress, [
            n,
            n + ' ' + fruit + ', please.',
          ]),
          turn('Anything else?', 'How much is that?', '¿Cuánto es?', 'Zenbat da?', link, [
            'How much is it?',
            'How much does it cost?',
          ]),
        ],
        'You give Pip five coins. The fruit costs ' + n + '. How much change do you get?',
        [numbers[3 - k], numbers[4 - k], numbers[5 - k]],
        'Five minus ' + n + ' is ' + numbers[3 - k] + '.',
      );
    return quiz(
      [
        turn(
          'We have no juice today. Can I offer you something else?',
          'Could I have some ' + drink + ' instead?',
          '¿Podría tomar ' + ds + ' en su lugar?',
          de + ' hartzerik badut horren ordez?',
          stress,
          ['Can I have some ' + drink + ' instead?', 'Could I have ' + drink + ' instead?'],
        ),
        turn(
          'Sure. Is it for here?',
          'No, to take away, please.',
          'Para llevar, por favor.',
          'Eramateko, mesedez.',
          link,
          ['To take away, please.', 'To go, please.', 'No, to go, please.'],
        ),
        turn(
          'We close at ' + after + '. When will you collect it?',
          'I will come at ' + time + '.',
          'Vendré a las ' + (k + 5) + '.',
          k + 5 + 'etan etorriko naiz.',
          stress,
          ["I'll come at " + time + '.', 'At ' + time + '.', 'I will be here at ' + time + '.'],
        ),
      ],
      'How long before closing will you arrive?',
      ['One hour', 'Two hours', 'Three hours'],
      'You arrive at ' + time + ' and the café closes at ' + after + '.',
    );
  }
  const place = ['museum', 'market', 'station'][k],
    ps = ['museo', 'mercado', 'estación'][k],
    pe = ['museoa', 'azoka', 'geltokia'][k],
    way = ['left', 'right', 'left'][k];
  const find = turn(
    'Hello, are you lost?',
    'Where is the ' + place + '?',
    '¿Dónde está ' + (k === 2 ? 'la ' : 'el ') + ps + '?',
    'Non dago ' + pe + '?',
    link,
    ['Excuse me, where is the ' + place + '?', 'How do I get to the ' + place + '?',
     'Could you tell me where the ' + place + ' is?', 'Where is the ' + place + ', please?'],
  );
  const thanks = turn(
    'Can I help with anything else?',
    'No, thanks for your help.',
    'No, gracias por tu ayuda.',
    'Ez, eskerrik asko laguntzagatik.',
    th,
    ['No, thank you.', 'No, thanks.', 'Thanks for your help.'],
  );
  if (id === 'route') {
    if (l === 0)
      return quiz(
        [
          find,
          turn('Turn ' + way + ' at the bridge.', 'At the bridge?', '¿En el puente?', 'Zubian?', stress, [
            'Do I turn ' + way + ' at the bridge?',
          ]),
          turn('Yes, then go straight.', 'Thank you!', '¡Gracias!', 'Eskerrik asko!', th, [
            'Thanks.',
            'Thanks a lot!',
          ]),
        ],
        'Which way at the bridge?',
        [way, way === 'left' ? 'right' : 'left', 'back'],
        'Turn ' + way + ' at the bridge.',
      );
    if (l === 1)
      return quiz(
        [
          turn(
            'Where are you going?',
            'I am going to the ' + place + '.',
            'Voy ' + (k === 2 ? 'a la ' : 'al ') + ps + '.',
            ['Museora', 'Azokara', 'Geltokira'][k] + ' noa.',
            link,
            ['To the ' + place + '.'],
          ),
          turn(
            'It is opposite the park.',
            'Is it far from here?',
            '¿Está lejos de aquí?',
            'Hemendik urrun dago?',
            stress,
            ['Is it far?', 'How far is it?', 'How far is it from here?'],
          ),
          turn(
            'Only ' + n + ' minutes on foot.',
            'Then I will walk.',
            'Entonces iré andando.',
            'Orduan oinez joango naiz.',
            t(
              'La «l» de «walk» es muda.',
              '«Walk» hitzaren l ez da ahoskatzen.',
              'The l in “walk” is silent.',
            ),
            ['I will walk.', 'I will go on foot.', 'I will walk there.', 'Then I will go on foot.'],
          ),
        ],
        'What is opposite the park?',
        [place, 'the bridge', 'the school'],
        'The ' + place + ' is across from the park.',
      );
    return quiz(
      [
        find,
        turn(
          'The bridge is closed.',
          'Is there another way?',
          '¿Hay otro camino?',
          'Badago beste biderik?',
          link,
          ['Can I go another way?', 'Is there a different way?'],
        ),
        turn(
          'Yes. Go through the park and turn ' + way + '.',
          'So I turn ' + way + ' after the park.',
          'Entonces giro a la ' + (way === 'left' ? 'izquierda' : 'derecha') + ' después del parque.',
          'Beraz, parkearen ondoren ' + (way === 'left' ? 'ezkerrera' : 'eskuinera') + ' joko dut.',
          stress,
          ['Turn ' + way + ' after the park.', 'I turn ' + way + ' after the park.'],
        ),
      ],
      'Why take a different route?',
      ['The bridge is closed', 'The park is closed', 'It is late'],
      'The bridge is closed, but the park is open.',
    );
  }
  const weather = ['windy', 'rainy', 'foggy'][k],
    ws = ['viento', 'lluvia', 'niebla'][k],
    we = ['Haizea dago', 'Euria ari du', 'Lainoa dago'][k];
  const report = turn(
    'Harbour radio here! What is the weather like?',
    'It is ' + weather + ' today.',
    ['Hoy hace viento.', 'Hoy llueve.', 'Hoy hay niebla.'][k],
    we + ' gaur.',
    stress,
    ["It's " + weather, weather, 'Today it is ' + weather + '.'],
  );
  if (l === 0)
    return quiz(
      [
        report,
        turn(
          'Can you see any boats?',
          'I can see ' + n + ' boats.',
          'Veo ' + (k + 2) + ' barcos.',
          k + 2 + ' ontzi ikusten ditut.',
          link,
          ['Yes, ' + n + ' boats.', 'Yes, I can see ' + n + ' boats.', n + ' boats.'],
        ),
        bye,
      ],
      'How many boats did you see?',
      [n, numbers[k + 3], numbers[k + 1]],
      'You saw ' + n + ' boats.',
    );
  if (l === 1)
    return quiz(
      [
        report,
        turn(
          'The ferry is late.',
          'What time will it arrive?',
          '¿A qué hora llegará?',
          'Zer ordutan iritsiko da?',
          link,
          ['When will it arrive?', 'What time does it arrive?'],
        ),
        turn(
          'At ' + after + ', not at ' + time + '.',
          'I will wait until ' + after + '.',
          'Esperaré hasta las ' + (k + 6) + '.',
          k + 6 + 'ak arte itxarongo dut.',
          stress,
          ["I'll wait until " + after + '.', 'I will wait till ' + after + '.'],
        ),
      ],
      'What is the new arrival time?',
      [after, time, numbers[k + 4]],
      'The ferry now arrives at ' + after + '.',
    );
  return quiz(
    [
      turn(
        'Why is the ferry late?',
        'Because it is ' + weather + '.',
        'Porque hay ' + ws + '.',
        ['Haizea dagoelako.', 'Euria ari duelako.', 'Lainoa dagoelako.'][k],
        stress,
        [
          'It is ' + weather + '.',
          'Because it is ' + weather + ' today.',
          'Because of the ' + ['wind', 'rain', 'fog'][k] + '.',
        ],
      ),
      turn(
        'Could you pass a message to the captain?',
        'Of course. What should I say?',
        'Claro. ¿Qué debo decir?',
        'Noski. Zer esan behar dut?',
        link,
        ['What should I say?', 'What is the message?'],
      ),
      turn(
        'Meet me at the ' + place + ' before ' + after + '.',
        'Please meet Pip at the ' + place + ' before ' + after + '.',
        'Queda con Pip en ' + (k === 2 ? 'la ' : 'el ') + ps + ' antes de las ' + (k + 6) + '.',
        ['Museoan', 'Azokan', 'Geltokian'][k] + ' elkartu Pipekin ' + (k + 6) + 'ak baino lehen.',
        stress,
        ['Meet Pip at the ' + place + ' before ' + after + '.'],
      ),
    ],
    'Which time is early enough?',
    [time, after, numbers[k + 7]],
    'Before ' + after + ' means earlier than ' + after + ', for example ' + time + '.',
  );
}
