import { useEffect, useState } from 'react';
import { BookOpen, Check, Eye, Lightbulb, Search, Volume2 } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { UserPreferences } from '../types/world';
import type { GameProps } from './Studio';
import { tilesFor, swap } from './model';
import './picture.css';

type Clue = [number, number, string, string, string, string, string];
function legends(t: GameProps['t']): Clue[][] {
  return [
    [
      [
        87,
        38,
        'mendia',
        'montaña',
        'mountain',
        'Anboto mendia ilun dago. Mari haitzulotik atera da.',
        t('Anboto está a oscuras. Mari sale de la cueva.', '', 'Anboto is dark. Mari comes out of the cave.'),
      ],
      [
        73,
        20,
        'sua',
        'fuego',
        'fire',
        'Marik sua piztu du eskuan, gaua argitzeko.',
        t(
          'Mari enciende fuego en su mano para iluminar la noche.',
          '',
          'Mari lights a fire in her hand to brighten the night.',
        ),
      ],
      [
        86,
        80,
        'herria',
        'pueblo',
        'village',
        'Suak bidea erakutsi digu. Herria argiz bete da!',
        t(
          'El fuego nos ha mostrado el camino. ¡El pueblo se ha llenado de luz!',
          '',
          'The fire showed us the way. The village is full of light!',
        ),
      ],
    ],
    [
      [
        90,
        28,
        'ekaitza',
        'tormenta',
        'storm',
        'Ekaitza dator! Basajaunek txistu egin du.',
        t(
          '¡Llega una tormenta! Basajaun silba para avisar.',
          '',
          'A storm is coming! Basajaun whistles a warning.',
        ),
      ],
      [
        64,
        78,
        'arkumea',
        'cordero',
        'lamb',
        'Arkumea galdu da. Basajaunek eskua luzatu dio.',
        t(
          'El cordero se ha perdido. Basajaun le tiende la mano.',
          '',
          'The lamb is lost. Basajaun reaches out his hand.',
        ),
      ],
      [
        60,
        22,
        'basoa',
        'bosque',
        'forest',
        'Basoa da babeslekua. Han, arkumea amarekin elkartu da.',
        t(
          'El bosque es su refugio. Allí el cordero se reúne con su madre.',
          '',
          'The forest is a refuge. There the lamb finds its mother.',
        ),
      ],
    ],
    [
      [
        13,
        38,
        'orrazia',
        'peine',
        'comb',
        'Lamiak urrezko orrazia aurkitu du ilean.',
        t(
          'La lamia encuentra el peine de oro en su pelo.',
          '',
          'The lamia finds the golden comb in her hair.',
        ),
      ],
      [
        74,
        84,
        'ibaia',
        'río',
        'river',
        'Ibaia hazi egin da. Nola itzuliko gara etxera?',
        t('El río ha crecido. ¿Cómo volveremos a casa?', '', 'The river has risen. How will we get home?'),
      ],
      [
        81,
        26,
        'zubia',
        'puente',
        'bridge',
        'Lamiak harrizko zubia eraiki du gau bakarrean!',
        t(
          '¡La lamia ha construido el puente de piedra en una sola noche!',
          '',
          'The lamia built the stone bridge in a single night!',
        ),
      ],
    ],
  ];
}
export function Legends({
  level,
  t,
  finish,
  won,
  preferences,
}: GameProps & { preferences: UserPreferences }) {
  const clues = legends(t)[level];
  const [step, setStep] = useState(0),
    [miss, setMiss] = useState<number>();
  const [help, setHelp] = useState(false);
  const recall = step >= 3;
  const current = recall ? (level + (step - 3) * 2 + 1) % 3 : step;
  const [, , word, es, en, line, translation] = clues[current];
  const [voice, setVoice] = useState(() =>
    window.speechSynthesis?.getVoices().find((v) => v.lang.startsWith('eu')),
  );
  const helpText = t(es, word, en);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const update = () => setVoice(synth.getVoices().find((v) => v.lang.startsWith('eu')));
    synth.addEventListener('voiceschanged', update);
    return () => {
      synth.removeEventListener('voiceschanged', update);
      if (synth.speaking) synth.cancel();
    };
  }, []);
  function choose(i: number) {
    if (i !== current) {
      AudioManager.playError();
      setMiss(i);
      return;
    }
    setMiss(undefined);
    setHelp(false);
    if (step === 5) {
      finish(
        t(
          '¡Has recuperado las tres palabras!',
          'Hiru hitzak berreskuratu dituzu!',
          'You recovered the three words!',
        ) +
          ' ' +
          clues.map((c) => c[2]).join(' · '),
      );
    } else {
      setStep(step + 1);
      setVoice(window.speechSynthesis?.getVoices().find((v) => v.lang.startsWith('eu')));
      AudioManager.playDiscovery();
    }
  }
  return (
    <>
      <div className="st-task">
        {recall
          ? t(
              '¿Qué palabra corresponde al círculo dorado?',
              'Zein hitz dagokio urrezko zirkuluari?',
              'Which word matches the golden circle?',
            )
          : t('Encuentra en la escena', 'Bilatu irudian', 'Find in the picture') + ' · ' + word}
      </div>
      <div
        className="st-stage pic-scene pic-myths"
        style={{ backgroundPosition: 'center ' + level * 50 + '%' }}
        role="group"
        aria-label={['Mari', 'Basajaun', 'Lamia'][level]}
      >
        {clues.map(
          ([x, y, name, s, e], i) =>
            (!recall || i === current) && (
              <button
                key={i}
                style={{ left: x + '%', top: y + '%' }}
                disabled={recall || i < step}
                aria-label={t(s, name, e)}
                className={
                  'pic-spot ' +
                  (recall || (help && current === i)
                    ? 'gold'
                    : i < step
                      ? 'found'
                      : miss === i
                        ? 'wrong'
                        : '')
                }
                onClick={() => choose(i)}
              >
                {!recall && i < step ? <Check /> : <Search />}
              </button>
            ),
        )}
        <div className="pic-count">{(step % 3) + 1} / 3</div>
      </div>
      {recall ? (
        <div className="st-controls">
          {[2, 0, 1]
            .map((j) => (j + level) % 3)
            .map((i) => (
              <button key={i} disabled={won || miss === i} lang="eu" onClick={() => choose(i)}>
                {clues[i][2]}
              </button>
            ))}
        </div>
      ) : (
        <div className="pic-line">
          <BookOpen size={24} />
          <div>
            <div lang="eu">{line}</div>
            {(help || miss !== undefined) && (
              <small>
                {translation} {t('Busca ', 'Bilatu ', 'Find ')}
                {helpText}.
              </small>
            )}
          </div>
          {preferences.soundEnabled && voice && (
            <button
              aria-label={t('Escuchar', 'Entzun', 'Listen')}
              onClick={() => {
                const speech = new SpeechSynthesisUtterance(line);
                speech.volume = preferences.masterVolume;
                speech.voice = voice;
                speech.lang = 'eu-ES';
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(speech);
              }}
            >
              <Volume2 />
            </button>
          )}
          <button aria-pressed={help} onClick={() => setHelp(!help)}>
            <Lightbulb size={18} />
            {t('Pista', 'Pista', 'Hint')}
          </button>
        </div>
      )}
      {miss !== undefined && (
        <div className="st-help" aria-live="polite">
          {(recall
            ? t('Otra vez · ', 'Saiatu berriro · ', 'Try again · ')
            : t('Eso es ', 'Hori da ', 'That is ')) +
            clues[miss][2] +
            ' · ' +
            t(clues[miss][3], 'Saiatu berriro', clues[miss][4])}
        </div>
      )}
    </>
  );
}

export function History({ level, finish, won, t }: GameProps) {
  const [order, setOrder] = useState(() => tilesFor(level));
  const [selected, select] = useState<number>();
  const [peek, setPeek] = useState(false);
  const [miss, setMiss] = useState<number>();
  const cols = level ? 4 : 3,
    rows = order.length / cols;
  const solved = order.every((v, i) => v === i);
  const points = [
    [
      [16, 44],
      [83, 17],
      [40, 84],
    ],
    [
      [89, 27],
      [19, 75],
      [66, 72],
    ],
    [
      [43, 42],
      [13, 50],
      [84, 64],
    ],
  ][level];
  const objects = [
    [t('Valle', 'Harana', 'Valley'), t('Bisonte', 'Bisontea', 'Bison'), t('Hoguera', 'Sua', 'Fire')],
    [t('Torre', 'Dorrea', 'Tower'), t('Manzanas', 'Sagarrak', 'Apples'), t('Carro', 'Gurdia', 'Cart')],
    [
      t('Puente', 'Zubia', 'Bridge'),
      t('Fábrica', 'Fabrika', 'Factory'),
      t('Locomotora', 'Lokomotora', 'Locomotive'),
    ],
  ][level];
  const question = [
    t(
      '¿Qué prueba que alguien representó animales en la roca?',
      'Zerk erakusten du norbaitek animaliak margotu zituela harkaitzean?',
      'What shows that someone depicted animals on the rock?',
    ),
    t(
      'Localiza la construcción que permitía vigilar el mercado.',
      'Aurkitu merkatua zaintzeko balio zuen eraikina.',
      'Find the building that allowed guards to watch over the market.',
    ),
    t(
      '¿Qué máquina movía mercancías por raíles usando vapor?',
      'Zer makinak garraiatzen zituen salgaiak errailen gainean lurrunari esker?',
      'Which machine moved goods by rail using steam?',
    ),
  ][level];
  function move(i: number) {
    if (selected === undefined) {
      select(i);
      AudioManager.playUiClick();
      return;
    }
    const next = swap(order, selected, i);
    if (next.every((v, j) => v === j)) AudioManager.playDiscovery();
    else AudioManager.playUiClick();
    setOrder(next);
    select(undefined);
  }
  function reveal(i: number) {
    if (i !== [1, 0, 2][level]) {
      setMiss(i);
      AudioManager.playError();
      return;
    }
    setMiss(undefined);
    finish(
      [
        t(
          'La pintura rupestre nos habla de los animales que conocían.',
          'Labar-pinturek ezagutzen zituzten animaliak erakusten dizkigute.',
          'Cave paintings tell us about the animals people knew.',
        ),
        t(
          'Desde las torres medievales se vigilaban los caminos y los accesos.',
          'Erdi Aroko dorreetatik bideak eta sarrerak zaintzen zituzten.',
          'Medieval towers gave a clear view of roads and entrances.',
        ),
        t(
          'En el siglo XIX el ferrocarril conectó las fábricas con los puertos.',
          'XIX. mendean trenbideak lantegiak eta portuak lotu zituen.',
          'In the 19th century, railways connected factories to ports.',
        ),
      ][level],
    );
  }
  return (
    <>
      <div className="st-task">
        {solved
          ? question
          : t(
              'Restaura la escena. Toca dos piezas para intercambiarlas.',
              'Berregin irudia. Sakatu bi pieza elkarrekin trukatzeko.',
              'Restore the scene. Tap two pieces to swap them.',
            )}
      </div>
      <div
        className="st-stage pic-scene"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}
      >
        {order.map((v, i) => {
          const tile = peek ? i : v;
          return (
            <button
              key={i}
              disabled={solved || peek}
              onClick={() => move(i)}
              aria-pressed={i === selected}
              aria-label={t('Pieza', 'Pieza', 'Tile') + ' ' + (v + 1) + ' · ' + (i + 1)}
              className={'pic-tile ' + (v === i ? 'placed' : '')}
              style={{
                backgroundSize: cols * 100 + '% ' + rows * 300 + '%',
                backgroundPosition:
                  ((tile % cols) * 100) / (cols - 1) +
                  '% ' +
                  ((level * rows + Math.floor(tile / cols)) * 100) / (rows * 3 - 1) +
                  '%',
              }}
            />
          );
        })}
        {solved &&
          points.map(([x, y], i) => (
            <button
              key={i}
              disabled={won}
              aria-label={objects[i]}
              className={'pic-spot ' + (miss === i ? 'wrong' : won ? 'found' : '')}
              style={{ left: x + '%', top: y + '%' }}
              onClick={() => reveal(i)}
            >
              <Search />
            </button>
          ))}
      </div>
      {!solved ? (
        <div className="st-controls">
          <button
            aria-pressed={peek}
            onClick={() => {
              setPeek(!peek);
              select(undefined);
            }}
          >
            <Eye size={17} />
            {peek
              ? t('Volver a montar', 'Jarraitu', 'Resume')
              : t('Ver original', 'Ikusi jatorrizkoa', 'See original')}
          </button>
          <output>
            {order.filter((v, j) => v === j).length} / {order.length} ·{' '}
            {t('En su sitio', 'Bere lekuan', 'In place')}
          </output>
        </div>
      ) : miss !== undefined ? (
        <div className="st-help" role="status">
          {objects[miss]} ·{' '}
          {
            [
              t(
                'Busca la silueta pintada. Una hoguera demuestra el uso del fuego.',
                'Bilatu margotutako silueta. Sutondoko errautsek sua erabiltzen zutela erakusten dute.',
                'Find the painted outline. The hearth is evidence of fire.',
              ),
              t(
                'Desde un lugar alto se ve el mercado entero.',
                'Toki garai batetik merkatu osoa ikusten da.',
                'A high point gives a view over the market.',
              ),
              t(
                'Busca las ruedas que se apoyan en los raíles.',
                'Bilatu errailen gaineko gurpilak.',
                'Find the wheels that run on the rails.',
              ),
            ][level]
          }
        </div>
      ) : null}
    </>
  );
}
