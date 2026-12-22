import { Anchor, Compass, Feather, KeyRound, Music2, Shell, Telescope } from 'lucide-react';
import type { WorldId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { coast } from './progress';

export const paints = ['#ff9448', '#4394f4', '#40bc75', '#14b6ac', '#ab77ed', '#ed674d', '#ee608a'];
const icons = [Anchor, Telescope, Shell, Feather, Music2, KeyRound, Compass];
export function Medal({ id, lit }: { id: WorldId; lit: boolean }) {
  const i = coast.indexOf(id),
    Icon = icons[i];
  return (
    <i className={'be-medal' + (lit ? ' lit' : '')} style={{ backgroundColor: paints[i] }} aria-hidden="true">
      <Icon strokeWidth={2.25} />
    </i>
  );
}
export function cargo(id: WorldId, lang: AppLanguage) {
  const t = translator(lang);
  return {
    ku: [
      t('Ancla de cobre', 'Kobrezko aingura', 'Copper anchor'),
      t(
        'Lau ha encontrado un trozo de vela en el puente. Necesita medir los parches antes de coserla.',
        'Lauk bela zati bat aurkitu du zubian. Adabakiak neurtu behar ditu josi aurretik.',
        'Lau found a torn sail by the bridge. Measure the patches before stitching it.',
      ),
    ],
    zientzia: [
      t('Catalejo de Izar', 'Izarren katalejua', 'Izar’s spyglass'),
      t(
        'Una luz parpadea en el arrecife. Izar quiere saber qué lámparas seguirán encendidas.',
        'Argi bat keinuka ari da uharriko haitzetan. Zein lanparak jarraituko dute piztuta?',
        'A light flickers on the reef. Izar needs to know which lamps will stay on.',
      ),
    ],
    natura: [
      t('Caracola de jade', 'Jadezko maskorra', 'Jade shell'),
      t(
        'Iratxo lleva semillas a la isla. Antes de plantar, ayúdale a probar qué necesitan.',
        'Iratxok haziak daramatza uhartera. Landatu aurretik, probatu zer behar duten.',
        'Iratxo has seeds for the island. Help test what they need before planting.',
      ),
    ],
    bira: [
      t('Pluma del viento', 'Haizearen luma', 'Wind feather'),
      t(
        'Luma ha rescatado tres leyendas del agua. Las palabras que buscas también están en los mensajes del barco.',
        'Lumak hiru kondaira atera ditu uretatik. Bilatu hitzak itsasontziko mezuetan ere.',
        'Luma rescued three legends from the sea. Find their words in the ship’s messages too.',
      ),
    ],
    doinu: [
      t('Campana de niebla', 'Laino kanpaia', 'Fog bell'),
      t(
        'Txio oye golpes entre las olas. El barco espera una respuesta antes de acercarse.',
        'Txiok kolpeak entzun ditu olatu artean. Ontzia erantzunaren zain dago hurbildu aurretik.',
        'Txio hears a tapping through the waves. The boat is waiting for an answer.',
      ),
    ],
    historia: [
      t('Llave del puerto', 'Portuko giltza', 'Harbour key'),
      t(
        'Ortz ha abierto el archivo del puerto. ¿Qué pistas respaldan los relatos de sus habitantes?',
        'Ortzek portuko artxiboa ireki du. Zer aztarnak babesten dituzte bertakoen istorioak?',
        'Ortz opened the harbour archive. Which clues support the stories people tell?',
      ),
    ],
    arte: [
      t('Rosa de los vientos', 'Haize arrosa', 'Compass rose'),
      t(
        'Margo quiere restaurar los cristales de la torre. Una pieza mal girada desviaría el dibujo.',
        'Margok dorreko beirak konpondu nahi ditu. Gaizki biratutako pieza batek irudia aldatuko luke.',
        'Margo needs to restore the tower glass. A single wrong turn could change its pattern.',
      ),
    ],
  }[id];
}

export function Sea({ lit, count }: { lit: boolean; count: number }) {
  return (
    <svg
      viewBox="0 0 640 286"
      className={'be-sea' + (lit ? ' lit' : '')}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="skybe" x2="0" y2="1">
          <stop stopColor={lit ? '#375bad' : '#151d48'} />
          <stop offset=".52" stopColor={lit ? '#fa958e' : '#4457a1'} />
          <stop offset=".74" stopColor={lit ? '#ffe9a8' : '#d18aaa'} />
        </linearGradient>
        <linearGradient id="wbe" x2=".1" y2="1">
          <stop stopColor="#52b7c8" />
          <stop offset=".48" stopColor="#1974a3" />
          <stop offset="1" stopColor="#11324f" />
        </linearGradient>
        <linearGradient id="raybe">
          <stop stopColor="#fffaba" stopOpacity="0" />
          <stop offset="1" stopColor="#fff7a4" stopOpacity=".93" />
        </linearGradient>
        <radialGradient id="bbglow">
          <stop stopColor="#ffe884" stopOpacity=".84" />
          <stop offset="1" stopColor="#ffde73" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="286" fill="url(#skybe)" />
      {Array.from({ length: 44 }, (_, i) => (
        <circle
          key={i}
          cx={(347 * i + 80) % 640}
          cy={8 + ((i * 29) % 139)}
          r={i % 4 === 0 ? 1.7 : 0.8}
          fill="#fff2cd"
        />
      ))}
      <circle cx="181" cy="79" r="77" fill="url(#bbglow)" opacity=".4" />
      <circle cx="181" cy="79" r="30" fill="#ffefbc" />
      {!lit && <circle cx="194" cy="68" r="28" fill="#343d80" />}
      <path
        d="M0 164L44 133L78 155L126 127L203 170L304 155L373 174L419 143L489 170L567 124L640 157V199H0Z"
        fill="#483e79"
      />
      <path d="M0 181L101 156L195 181L260 166L341 191L411 179L528 182L640 149V209H0Z" fill="#2b3c70" />
      <rect y="188" width="640" height="100" fill="url(#wbe)" />
      {Array.from({ length: 58 }, (_, i) => (
        <rect
          key={i}
          x={i % 4 === 0 ? 160 + (i % 9) * 5 : ((i * 73) % 669) - 52}
          y={191 + ((17 * i) % 92)}
          width={i % 4 === 0 ? 20 + (i % 22) : 18 + (i % 53)}
          height={1 + (i % 3)}
          rx="2"
          fill={i % 4 === 0 ? '#ffebae' : '#93eeee'}
          opacity={i % 4 === 0 ? 0.73 : 0.45}
        />
      ))}
      <path
        d="M250 115q10 -8 19 2q6 -13 17 -10M282 92q6 -6 15 1q7 -10 14 -8"
        fill="none"
        stroke="#fff1d2"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className="be-boat">
        <g transform="translate(219,201)">
          <path d="M-45 0H43L24 15H-30Z" fill="#642d42" />
          <path d="M-41 2H36L29 7H-36Z" fill="#ed9347" />
          <path d="M0 0V-69" stroke="#462f46" strokeWidth="4" />
          <path d="M-5 -62L-5 -5L-40 -5Q-16 -23 -5 -62" fill="#fff5c3" />
          <path d="M4 -52L4 -6H35Z" fill="#ff9867" />
          <path d="M-2 -69L-21 -63L-2 -58" fill="#ff5c4d" />
          <path d="M-52 15Q-34 11 -19 15T8 15T43 15" fill="none" stroke="#acecee" strokeWidth="3" />
        </g>
      </g>
      <path
        d="M350 224L372 194L425 179L448 163L501 177L570 160L640 181V239L491 230L416 247Z"
        fill="#152749"
      />
      <path
        d="M365 203L389 177L422 176L448 162L506 169L553 155L593 165L640 150V180L536 178L479 181L426 189Z"
        fill="#469781"
      />
      <path d="M391 200L436 187L420 235L392 219M470 213L503 187L525 225L479 233" fill="#324778" />
      <g transform="translate(456,65)">
        <path d="M-21 25L-32 119H32L21 25Z" fill="#fff2d6" />
        <path d="M-24 44H24L27 65H-27ZM-29 86H29L31 105H-31Z" fill="#ee584d" />
        <path d="M8 25L12 119H32L21 25Z" fill="#4a2d68" opacity=".29" />
        <rect x="-7" y="95" width="14" height="24" rx="6" fill="#252954" />
        <path
          d="M0 9L-410 -50V114L0 22Z"
          fill="url(#raybe)"
          opacity={lit ? 1 : 0.05 + count * 0.068}
          className="be-beam"
        />
        <rect x="-21" y="-2" width="42" height="28" rx="3" fill="#1e284d" />
        <rect
          x="-16"
          y="2"
          width="32"
          height="19"
          fill={lit ? '#fff5b7' : '#ffc15a'}
          opacity={lit ? 1 : 0.36 + count * 0.08}
        />
        <path d="M-29 -2L0 -23L29 -2Z" fill="#fb6556" />
        <path d="M0 -21V-31M-31 25H31M-8 0V22M8 0V22" stroke="#172945" strokeWidth="4" />
        <circle cy="-33" r="4" fill="#ffcf57" />
        <circle cy="11" r={25 + count * 5} fill="url(#bbglow)" opacity={lit ? 1 : count * 0.13} />
        {[0, 1, 2].map((j) => (
          <rect
            key={j}
            x="-5"
            y={36 + j * 22}
            width="10"
            height="14"
            rx="5"
            fill={count > j * 2 ? '#ffdc69' : '#253257'}
          />
        ))}
      </g>
      {[-1, 0, 1, 2].map((j) => (
        <g key={j} transform={'translate(' + (552 + j * 25) + ' ' + (159 - (j % 2) * 7) + ')'}>
          <path d="M0 0V12" stroke="#312843" strokeWidth="4" />
          <path d="M-16 0L0 -47L16 0Z" fill={j % 2 ? '#1e5164' : '#166470'} />
        </g>
      ))}
      <path
        d="M0 271L75 244L155 267L198 286H0ZM387 286L425 261L463 267L564 223L640 251V286Z"
        fill="#132841"
      />
    </svg>
  );
}
