import { useId } from 'react';
import { colours } from './progress';
const ears = [
  'M26 56 Q6 27 14 12 Q31 17 45 38Z',
  'M28 52Q1 38 14 9 Q36 10 41 40Z',
  'M28 56Q2 54 9 32Q8 21 24 25Q28 4 43 23L45 44Z',
  'M24 57 Q6 48 10 32L12 14L21 23Q39 23 43 41Z',
  'M31 65Q-5 51 9 22 Q30 12 41 44Z',
  'M27 60Q9 30 24 8L31 5Q43 10 41 46Z',
  'M21 55L8 24L28 30L42 9L46 46Z',
  'M30 59Q10 56 5 41L18 37L9 22Q29 19 43 45Z',
];
export function Sprite({ i, locked = false }: { i: number; locked?: boolean }) {
  const ref = useId(),
    fill = 'url(#' + ref + ')';
  return (
    <svg viewBox="0 0 120 112" className={'vo-friend' + (locked ? ' vo-shadow' : '')} aria-hidden="true">
      <defs>
        <radialGradient id={ref} cx=".38" cy=".23" r=".82">
          <stop stopColor="#fff5c1" />
          <stop offset=".44" stopColor={colours[i]} />
          <stop offset=".87" stopColor={colours[i]} />
          <stop offset="1" stopColor="#223151" />
        </radialGradient>
      </defs>
      <g fill={fill} stroke="#132e49" strokeWidth="3.3" strokeLinejoin="round">
        {[0, 1].map((s) => (
          <g key={s} transform={s ? 'translate(120 0) scale(-1 1)' : ''}>
            <path d={ears[i]} />
            <path d="M22 30 Q31 30 37 43L27 52Z" fill="#ffb5a1" stroke="none" />
            <ellipse cx="39" cy="97" rx="14" ry="9" fill="#ffe4ac" />
          </g>
        ))}
        <path d="M60 26C26 22 17 46 12 64C8 88 34 99 60 99S112 89 108 64C105 44 93 23 60 26Z" />
        <path fill="#fff5d8" stroke="none" d="M23 67Q25 37 60 57Q95 37 97 67Q100 91 60 93Q20 91 23 67" />
        <g fill="#18324a" stroke="none">
          {[39, 81].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="67" rx="7.5" ry="10" />
              <circle fill="white" cx={x - 2} cy="63" r="3.4" />
              <ellipse fill="#ff9d90" cx={x === 39 ? 29 : 91} cy="79" rx="7" ry="3.4" />
            </g>
          ))}
          <path d="M54 68Q60 64 66 68 Q60 79 54 68Z" />
          <path
            d="M52 77Q56 82 60 76Q64 82 68 77"
            stroke="#18324a"
            fill="none"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        <path d="M60 19L65 32L77 36L65 41L60 51L55 41L43 36L55 32Z" fill="#ffe06b" strokeWidth="2" />
        <path d="M57 35L60 30L63 35L60 40Z" fill="white" stroke="none" />
      </g>
    </svg>
  );
}

export function Sea({ n, night }: { n: number; night: boolean }) {
  return (
    <svg className="vo-sea" viewBox="0 0 420 268" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="turtle" x2="0" y2="1">
          <stop stopColor="#8ee795" />
          <stop offset=".7" stopColor="#238e70" />
          <stop offset="1" stopColor="#09596a" />
        </linearGradient>
      </defs>
      <circle cx="301" cy="96" r="61" fill="#fffac4" opacity=".14" />
      <circle cx="301" cy="96" r="48" fill="#fffcd0" opacity=".2" />
      <circle cx="301" cy="96" r="36" fill={night ? '#e1faff' : '#ffe6a1'} />
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          transform={
            'translate(' +
            ((i * 47) % 408) +
            ' ' +
            (21 + ((i * 37) % 98)) +
            ') scale(' +
            (0.4 + (i % 4) * 0.19) +
            ')'
          }
          d="M0 -6L1 -1L5 0L1 1L0 6L-1 1L-5 0L-1 -1Z"
          fill="white"
        />
      ))}
      <path d="M-5 187L55 98L104 148L170 75L235 153L274 129L298 148L395 81L460 204Z" fill="#336c8d" />
      <path
        d="M35 128L55 98L80 124L54 116L52 125L49 118ZM126 124L170 75L210 121L176 103L164 113L161 98Z"
        fill="#a2d8e6"
      />
      <path d="M0 128 Q58 112 125 178Q221 113 340 164L425 105V221H0Z" fill="#1c526b" />
      <path d="M0 162Q112 178 215 160T425 166V280H0Z" fill="#198d9e" />
      <g className="vo-turtle">
        <path
          d="M81 180Q169 107 291 174L318 201Q131 260 65 193Z"
          fill="#f3b66b"
          stroke="#123b55"
          strokeWidth="5"
        />
        <path
          d="M230 193Q275 196 287 235Q235 241 219 205M119 193Q116 231 63 217Q75 195 119 193M253 196Q286 177 310 148C343 100 399 164 368 188Q333 209 262 211"
          fill="#63c69a"
          stroke="#0f455d"
          strokeWidth="5"
        />
        <path
          d="M324 169q8 8 16 0M352 183q13 5 20 -3"
          fill="none"
          stroke="#143550"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {n === 8 && <circle cx="333" cy="168" r="6" fill="#0c3150" />}
        <path
          d="M56 185Q114 101 232 144L290 178Q237 216 56 185"
          fill="url(#turtle)"
          stroke="#123951"
          strokeWidth="5"
        />
        <path d="M80 166Q120 139 163 137T277 174Q199 198 80 166" fill="#bed762" />
        {Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (92 + i * 21) +
              ' ' +
              (166 - Math.sin(i * 0.42) * 12) +
              ') scale(' +
              (i < n ? 1 : 0.6) +
              ')'
            }
          >
            <rect x="-2" y="-17" width="4" height="19" fill="#794248" />
            <path d="M-14 -7L0 -47L14 -7Z" fill={i < n ? '#08705d' : '#2f9171'} />
            <path d="M0 -47L14 -7L0 -16Z" fill="#79d367" />
            {i < n && <circle cy="-46" r="4" fill="#ffe275" />}
          </g>
        ))}
        <g transform="translate(203 90)">
          <path d="M-15 65L-9 10L10 10L16 65Z" fill="#fff1cd" />
          <path d="M-13 40L14 27L15 41L-14 54Z" fill="#e85a42" />
          <path fill="#1e465c" d="M-14 14V-7L0 -22L14 -7V14Z" />
          <rect x="-8" y="-4" width="16" height="12" fill={n > 3 ? '#ffe75e' : '#72bfd8'} />
        </g>
      </g>
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          d="M0 0q14 6 36 0"
          transform={'translate(' + ((i * 79) % 419) + ' ' + (202 + ((i * 13) % 65)) + ')'}
          stroke="#a2ffde"
          opacity=".56"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </svg>
  );
}
