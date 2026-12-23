import type { AppLanguage, PedagogicalProgress } from '../types/world';
import { currentStreak, dateKey, studyDay } from '../valley/learning';
import { translator } from '../valley/puzzles';

type Recall = { variant: number; assisted: boolean; due: number; interval: number; independent?: boolean };
export type SongProgress = {
  results: boolean[];
  reviews: Record<number, Recall>;
  assisted: boolean;
  tracking: boolean;
};
export const cast = {
  ane: {
    id: 'npc_ane_plaza',
    name: 'Ane',
    x: -4.6,
    z: 3.3,
    shirt: '#17695f',
    scarf: '#fc9650',
    hair: '#512724',
  },
  ibon: {
    id: 'npc_ibon_bridge',
    name: 'Ibon',
    x: 35,
    z: 1.75,
    shirt: '#235b86',
    scarf: '#ffcd39',
    hair: '#71442a',
  },
  leire: {
    id: 'npc_leire_mill',
    name: 'Leire',
    x: 53.4,
    z: 11,
    shirt: '#b13d2a',
    scarf: '#ffc754',
    hair: '#452219',
  },
  aitor: {
    id: 'npc_aitor_parkea',
    name: 'Aitor',
    x: 15.8,
    z: -7.2,
    shirt: '#ca8a04',
    scarf: '#38bdf8',
    hair: '#452b1d',
  },
  lur: {
    id: 'npc_lur_music',
    name: 'Oier',
    x: -16.5,
    z: 1.2,
    shirt: '#673d91',
    scarf: '#ff8a80',
    hair: '#26172b',
  },
};
export const concert = [0, 2, 1, 0, 1, 3, 2, 1, 0, 2, 3, 4, 3, 2, 1, 0];
export const beatMs = 455;
export const route = [cast.ane, cast.ibon, cast.leire, cast.aitor, cast.lur, cast.ane];
// Landing points leave room for the actor, the camera and the bridge parapet.
export const landings = [
  [-2.7, 5.55],
  [32.6, 0.1],
  [54.1, 8.35],
  [13.2, -7.2],
  [-13.85, 1.9],
  [-2.7, 5.55],
];
export const songName = (lang: AppLanguage) =>
  translator(lang)('La canción del agua', 'Uraren kantua', 'The water song');
export const chapter = (n: number, lang: AppLanguage) => {
  const t = translator(lang);
  return [
    t('La nota mojada', 'Ohar bustia', 'The soaked note'),
    t('El molino parado', 'Errota geldirik', 'The silent mill'),
    t('El eco de la plaza', 'Plazako oihartzuna', 'The plaza echo'),
  ][Math.floor(n / 2)];
};
export function restoreSong(value?: SongProgress): SongProgress {
  const results =
    Array.isArray(value?.results) &&
    value.results.length <= route.length &&
    value.results.every((x) => typeof x === 'boolean')
      ? [...value.results]
      : [];
  const reviews: SongProgress['reviews'] = {};
  for (const n of [1, 3, 5]) {
    if (n >= results.length) continue;
    const r = value?.reviews?.[n];
    reviews[n] =
      r &&
      Number.isSafeInteger(r.variant) &&
      r.variant >= 0 &&
      Number.isSafeInteger(r.due) &&
      Number.isInteger(r.interval) &&
      r.interval >= 0 &&
      r.interval <= 14 &&
      typeof r.assisted === 'boolean' &&
      (r.independent === undefined || typeof r.independent === 'boolean')
        ? r
        : { variant: 0, assisted: false, due: 0, interval: 0 };
  }
  return { results, reviews, assisted: value?.assisted === true, tracking: value?.tracking !== false };
}
export function songTask(n: number, lang: AppLanguage) {
  const t = translator(lang);
  const places = [
    t('Plaza', 'Plaza', 'Square'),
    t('Molino', 'Errota', 'Mill'),
    t('Puente', 'Zubia', 'Bridge'),
  ];
  const valves = [places[1], t('Huerto', 'Baratzea', 'Garden'), t('Río', 'Ibaia', 'River')];
  const notes = lang === 'en' ? ['C', 'D', 'E', 'G', 'A'] : ['Do', 'Re', 'Mi', 'Sol', 'La'];
  return [
    {
      kind: 'trail',
      line: t(
        'La fuente siempre cantaba antes de la fiesta. Hoy solo he oído un «cloc». Y mira lo que ha salido del caño…',
        'Festaren aurretik iturriak beti kantatzen zuen. Gaur «klok» baino ez dut entzun. Begira zer atera den tututik…',
        'The fountain always sang before the festival. Today I only heard a clunk. Look what came out of the spout…',
      ),
      clue: 'Plazatik zubira',
      prompt: t(
        'Marca el origen y después el destino.',
        'Markatu abiapuntua eta gero helmuga.',
        'Pick the starting point, then the destination.',
      ),
      labels: places,
      answer: [0, 2],
      hint: t(
        '«-tik» indica de dónde salimos. «-ra» indica adónde vamos. Zubi es puente.',
        '«-tik» atzizkiak abiapuntua adierazten du eta «-ra» atzizkiak helmuga.',
        'The ending -tik marks the start and -ra marks the destination. Zubi means bridge.',
      ),
      end: t(
        '¡De la plaza al puente! Ibon recoge allí todo lo que trae el río. Igual ha encontrado la otra mitad.',
        'Plazatik zubira! Ibonek ibaiak dakarren guztia jasotzen du han. Beharbada beste erdia aurkitu du.',
        'From the square to the bridge! Ibon collects whatever the river brings. Maybe he found the other half.',
      ),
    },
    {
      kind: 'trail',
      line: t(
        'He pescado una bota, dos cucharas y media carta. Mi mejor día. La tinta se ha corrido, pero aún se ve el dibujo.',
        'Bota bat, bi koilara eta gutun erdi bat arrantzatu ditut. Nire egunik onena! Tinta zabaldu da, baina marrazkia ikusten da.',
        'I caught one boot, two spoons and half a letter. Best day yet! The ink ran but the drawing survived.',
      ),
      clue: places[2] + ' → ' + places[1],
      prompt: t(
        'Reconstruye la ruta en euskera.',
        'Osatu ibilbidea euskaraz.',
        'Rebuild the route in Basque.',
      ),
      labels: ['Errotatik', 'Zubira', 'Zubitik', 'Errotara'],
      answer: [2, 3],
      hint: t(
        'El puente es ahora el origen. Cambia su terminación. Errota significa molino.',
        'Zubia da orain abiapuntua. Aldatu hitzaren amaiera.',
        'The bridge is now the starting point. Change its ending. Errota means mill.',
      ),
      end: t(
        'Zubitik errotara. El puente ha pasado de destino a origen. Cruza y busca a Leire junto a la rueda.',
        'Zubitik errotara. Lehen helmuga zena orain abiapuntua da. Zeharkatu zubia eta bilatu Leire gurpilaren ondoan.',
        'Zubitik errotara. The bridge went from destination to starting point. Cross it and find Leire by the wheel.',
      ),
    },
    {
      kind: 'flow',
      line: t(
        'Reconozco mi letra. ¡La carta ha llegado por la tubería! Cerré las compuertas para limpiarlas y se borraron las marcas.',
        'Nire letra da! Gutuna hoditik iritsi da! Uhateak itxi nituen garbitzeko eta markak ezabatu ziren.',
        'That’s my handwriting! The pipe delivered my letter! I closed the gates to clean them and the markings washed off.',
      ),
      clue: '12 L',
      prompt: t(
        'La mitad al molino, un tercio al huerto y el resto al río.',
        'Erdia errotara, herena baratzera eta gainerakoa ibaira.',
        'Send half to the mill, a third to the garden and the rest to the river.',
      ),
      labels: valves,
      answer: [6, 4, 2],
      hint: t(
        'Calcula ambas partes sobre los 12 litros iniciales. Divide 12 entre 2 y entre 3.',
        'Kalkulatu bi zatiak hasierako 12 litroekin. Zatitu 12 bi eta hiru artean, bereizita.',
        'Use the original 12 litres for both fractions. Divide 12 by 2, then 12 by 3.',
      ),
      end: t(
        '¡Ya gira! 6 + 4 + 2 = 12. La rueda mueve el fuelle que da aire a la fuente. Falta ajustar el riego con Aitor.',
        'Badabil! 6 + 4 + 2 = 12. Gurpilak iturriari airea ematen dion hauspoa mugitzen du. Doitu ureztaketa Aitorrekin.',
        'It turns! 6 + 4 + 2 = 12. The wheel drives the bellows that feed air to the fountain. Help Aitor adjust the irrigation.',
      ),
    },
    {
      kind: 'flow',
      line: t(
        'Iba a regar a ojo, pero las lechugas ya están aprendiendo a nadar. Ha llovido y ahora tenemos más agua.',
        'Begiz ureztatu nahi nuen, baina urazak igerian ikasten ari dira! Euria egin du eta ur gehiago dugu.',
        'I was guessing how much to water. Now the lettuces are learning to swim! It rained and we have more water.',
      ),
      clue: '20 L',
      prompt: t(
        'Reserva un cuarto para el huerto y la mitad para el molino. Devuelve el resto al río.',
        'Gorde laurdena baratzerako eta erdia errotarako. Itzuli gainerakoa ibaira.',
        'Keep a quarter for the garden and half for the mill. Return the rest to the river.',
      ),
      labels: valves,
      answer: [10, 5, 5],
      hint: t(
        'Un cuarto es la mitad de la mitad. Busca dos cantidades iguales en el reparto.',
        'Laurdena erdiaren erdia da. Bilatu bi kopuru berdin.',
        'A quarter is half of a half. Find two equal amounts.',
      ),
      end: t(
        '10 + 5 + 5 = 20. Si el total cambia, la mitad también. ¡Mira las flores de la fuente! Oier te espera en las piedras musicales.',
        '10 + 5 + 5 = 20. Guztizkoa aldatuz gero, erdia ere aldatzen da. Begira iturriko loreei! Oier musika-harrietan dago.',
        '10 + 5 + 5 = 20. When the total changes, so does its half. Look at those flowers! Oier is by the musical stones.',
      ),
    },
    {
      kind: 'echo',
      line: t(
        'Chis… Ahora sí se oye el aire en los tubos. Mi abuela decía que la fuente era una flauta gigante. ¿Probamos su llamada?',
        'Ixo… Orain airea entzuten da hodietan. Amonak esaten zuen iturria txirula erraldoia zela. Deia probatuko dugu?',
        'Shh… I hear air in the pipes. Grandma called the fountain a giant flute. Shall we try her call?',
      ),
      clue: '',
      prompt: t(
        'Escucha o mira las teclas y repite la llamada.',
        'Entzun edo begiratu teklei eta errepikatu deia.',
        'Listen or watch the keys and repeat the call.',
      ),
      labels: notes,
      answer: [0, 2, 1, 0],
      sample: [0, 2, 1, 0],
      hint: t(
        'Salta una tecla al subir y vuelve bajando de una en una.',
        'Igotzean saltatu tekla bat. Itzuli banan-banan jaitsiz.',
        'Skip a key going up, then come down one at a time.',
      ),
      end: t(
        'Subes dos teclas y bajas una dos veces. Ane conoce la respuesta de la fuente. ¡Vuelve a la plaza!',
        'Bi tekla igo eta banaka bi jaitsi dituzu. Anek badaki iturriaren erantzuna. Itzuli plazara!',
        'Up two keys, then down one twice. Ane knows the answer. Back to the square!',
      ),
    },
    {
      kind: 'echo',
      line: t(
        'La fuente nunca repetía la llamada tal cual. Contestaba un poco más arriba, como si nos hiciera una pregunta.',
        'Iturriak ez zuen deia berdin errepikatzen. Pixka bat gorago erantzuten zuen, galdera bat egingo baligu bezala.',
        'The fountain never echoed the call exactly. It answered a little higher, as if asking us a question.',
      ),
      clue: '',
      prompt: t(
        'Desplaza cada nota de la llamada una tecla a la derecha.',
        'Mugitu deiaren nota bakoitza tekla bat eskuinera.',
        'Move every note of the call one key to the right.',
      ),
      labels: notes,
      answer: [1, 3, 2, 1],
      sample: [0, 2, 1, 0],
      hint: t(
        'Empieza en Re. Conserva los saltos entre las cinco teclas de Oier.',
        'Hasi Ren. Mantendu jauziak Oierren bost tekletan.',
        'Start on D. Keep the jumps on Oier’s five keys.',
      ),
      end: t(
        '¡Ahí está! La rueda sopla, los tubos cantan y las luces vuelven a la plaza. Dejemos un mensaje para quien venga mañana.',
        'Horra! Gurpilak putz egiten du, hodiek kantatzen dute eta argiak plazara itzuli dira. Utz dezagun mezua biharko.',
        'There it is! The wheel blows, the pipes sing and the lights return. Let’s leave a message for tomorrow.',
      ),
    },
  ][n];
}
export function checkSong(n: number, values: number[]) {
  const expected = songTask(n, 'es')?.answer;
  return !!expected && expected.length === values.length && expected.every((v, i) => v === values[i]);
}
export function attemptSong(
  p: PedagogicalProgress,
  n: number,
  answer: number[] | null,
  day = studyDay(),
): PedagogicalProgress {
  const song = p.waterSong;
  if (n !== song.results.length || !route[n]) return p;
  if (!answer || !checkSong(n, answer))
    return song.assisted ? p : { ...p, waterSong: { ...song, assisted: true } };
  const results = [...song.results, !song.assisted];
  const finished = results.length === route.length;
  const reviews = { ...song.reviews };
  if (n % 2 === 1) {
    const interval = results[n - 1] && results[n] ? 3 : 1;
    reviews[n] = { variant: 0, assisted: false, due: day + interval, interval };
  }
  return {
    ...p,
    waterSong: { results, reviews, tracking: !finished, assisted: false },
    studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
    lastStudyDate: dateKey(day),
    totalPoints: p.totalPoints + (finished ? 80 : 25),
    coins: p.coins + (finished ? 30 : 5),
    earnedBadges:
      finished && !p.earnedBadges.includes('water_song') ? [...p.earnedBadges, 'water_song'] : p.earnedBadges,
  };
}

// Each pair unlocks a new situation. Keep recall evidence apart from the first playthrough.
export function recallTask(n: number, lang: AppLanguage, variant: number) {
  const t = translator(lang);
  const task = songTask(n, lang);
  if (n === 1) {
    const places = songTask(0, lang).labels;
    const start = ['Plazatik', 'Errotatik', 'Zubitik'],
      end = ['Plazara', 'Errotara', 'Zubira'];
    const [from, to] = [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 2],
    ][variant % 4];
    const labels = [end[from], start[to], start[from], end[to]];
    const shift = variant % 4;
    return {
      ...task,
      clue: places[from] + ' → ' + places[to],
      labels: labels.slice(shift).concat(labels.slice(0, shift)),
      answer: [(6 - shift) % 4, (7 - shift) % 4],
      line: t(
        'Una golondrina lleva una nueva carta. Indícale la ruta.',
        'Enara batek beste gutun bat darama. Erakutsi bidea.',
        'A swallow has a new letter. Show it the way.',
      ),
      hint: songTask(0, lang).hint,
      end: start[from] + ' ' + end[to].toLowerCase() + '. ' + places[from] + ' → ' + places[to] + '.',
    };
  }
  if (n === 3) {
    const total = [16, 24, 8, 12][variant % 4];
    const answer = [total / 4, total / 2, total / 4];
    return {
      ...task,
      clue: total + ' L',
      answer,
      line: t(
        'Hace calor. Esta vez el huerto necesita más agua que el molino.',
        'Bero dago. Oraingoan baratzeak errotak baino ur gehiago behar du.',
        'It’s hot. The garden needs more water than the mill today.',
      ),
      prompt: t(
        'Un cuarto al molino, la mitad al huerto y el resto al río.',
        'Laurdena errotara, erdia baratzera eta gainerakoa ibaira.',
        'A quarter for the mill, half for the garden and the rest for the river.',
      ),
      end:
        answer.join(' + ') +
        ' = ' +
        total +
        ' L. ' +
        t(
          'Dos cuartos juntos hacen otra mitad.',
          'Bi laurdenek beste erdi bat osatzen dute.',
          'Two quarters make another half.',
        ),
    };
  }
  const sample = [
    [3, 1, 2, 3],
    [2, 3, 1, 2],
    [1, 2, 4, 3],
    [4, 2, 3, 1],
  ][variant % 4];
  const answer = sample.map((k) => k - 1);
  return {
    ...task,
    sample,
    answer,
    line: t(
      'Oier ha encontrado un eco nuevo bajo el puente.',
      'Oierrek beste oihartzun bat aurkitu du zubi azpian.',
      'Oier found a new echo beneath the bridge.',
    ),
    prompt: t(
      'Desplaza cada nota una tecla a la izquierda.',
      'Mugitu nota bakoitza tekla bat ezkerrera.',
      'Move each note one key to the left.',
    ),
    hint:
      task.labels[sample[0]] +
      ' → ' +
      task.labels[answer[0]] +
      '. ' +
      t('Haz lo mismo con las demás.', 'Egin gauza bera gainerakoekin.', 'Do the same for the rest.'),
    end:
      sample.map((i) => task.labels[i]).join(' · ') +
      ' → ' +
      answer.map((i) => task.labels[i]).join(' · ') +
      '.',
  };
}
export function recallSong(
  p: PedagogicalProgress,
  n: number,
  variant: number,
  answer: number[] | null,
  day = studyDay(),
) {
  const song = p.waterSong,
    r = song.reviews[n];
  if (!r || r.variant !== variant) return p;
  const expected = recallTask(n, 'es', variant).answer;
  const correct = answer && answer.length === expected.length && answer.every((v, i) => v === expected[i]);
  const independent = !r.assisted;
  const interval = independent ? Math.min(14, 2 * r.interval + 1) : 1;
  const next: Recall = correct
    ? {
        variant: variant + 1,
        assisted: false,
        independent,
        ...(independent && day < r.due
          ? { due: r.due, interval: r.interval }
          : { due: day + interval, interval }),
      }
    : { ...r, assisted: true };
  return {
    ...p,
    ...(correct && p.lastStudyDate !== dateKey(day)
      ? { lastStudyDate: dateKey(day), studyStreakDays: currentStreak(p, day) + 1 }
      : {}),
    waterSong: { ...song, reviews: { ...song.reviews, [n]: next } },
  };
}
