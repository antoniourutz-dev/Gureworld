import type { AppLanguage } from '../types/world';
import type { Draw } from './lessons';

const ink = '#17324b',
  f = 'Fredoka, Nunito, sans-serif';
const T = ({ x, y, s = 16, c = ink, a = 'middle', children }: { x: number; y: number; s?: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={f} fontWeight="700">
    {children}
  </text>
);
const times = (n: number) => Array.from({ length: n }, (_, i) => i);
/** One small drawing for each idea. They say with a picture what the text says with words. */
export function Sketch({ draw, lang }: { draw: Draw; lang: AppLanguage }) {
  const t = (es: string, eu: string, en: string) => ({ es, eu, en })[lang];
  return (
    <svg className="km-sketch" viewBox="0 0 320 130" aria-hidden="true">
      {draw === 'compass' && (
        <g transform="translate(160 65)">
          <circle r="54" fill="#fff" stroke={ink} strokeWidth="5" />
          {times(8).map((i) => <path key={i} d="M0 -49V-41" stroke={ink} strokeWidth={i % 2 ? 2 : 4} transform={`rotate(${i * 45})`} />)}
          <path d="M0 -36L10 0H-10Z" fill="#e0432f" />
          <path d="M0 36L10 0H-10Z" fill="#9fb2c0" />
          <T x={-86} y={6} s={20} c="#5a6f80">270°</T>
          <T x={86} y={6} s={20} c="#5a6f80">90°</T>
          <T x={44} y={-46} s={20} c="#c8352a">0°</T>
          <T x={52} y={58} s={20} c="#5a6f80">180°</T>
        </g>
      )}
      {draw === 'road' && (
        <g>
          <path d="M20 86H300" stroke="#4a5363" strokeWidth="24" strokeLinecap="round" />
          <path d="M28 86H296" stroke="#fff" strokeWidth="3" strokeDasharray="14 10" />
          {times(4).map((i) => <g key={i}><path d={`M${34 + i * 84} 62v12`} stroke={ink} strokeWidth="3" /><T x={34 + i * 84} y={118} s={16}>{i} km</T><T x={34 + i * 84} y={56} s={16} c="#b26a00">{i} min</T></g>)}
          <g transform="translate(118 80)"><rect x="-22" y="-14" width="44" height="17" rx="7" fill="#e0432f" /><path d="M-12 -14q4 -12 14 -12t14 12" fill="#cfeaf5" stroke="#e0432f" strokeWidth="4" /><circle cx="-12" cy="4" r="6" fill={ink} /><circle cx="12" cy="4" r="6" fill={ink} /></g>
          <T x={160} y={26} s={19}>60 km/h</T>
        </g>
      )}
      {draw === 'coins' && (
        <g>
          <path d="M30 78H290" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          {[[50, '13,80 €'], [110, '14 €'], [270, '20 €']].map(([x, l], i) => <g key={i}><circle cx={x as number} cy="78" r="8" fill="#e8941a" /><T x={x as number} y={106} s={16}>{lang === 'en' ? '€' + String(l).replace(',', '.').replace(' €', '') : l}</T></g>)}
          <path d="M52 66Q80 34 108 66" fill="none" stroke="#2f9d66" strokeWidth="4" /><T x={80} y={36} s={16} c="#2f7a52">+0{lang === 'en' ? '.' : ','}20</T>
          <path d="M112 66Q190 6 268 66" fill="none" stroke="#2f9d66" strokeWidth="4" /><T x={190} y={26} s={18} c="#2f7a52">+6</T>
        </g>
      )}
      {draw === 'boxes' && (
        <g>
          {times(4).map((i) => <g key={i} transform={`translate(${28 + i * 68} 24)`}><rect width="58" height="58" rx="8" fill="#d9ab6c" stroke="#8a5a2c" strokeWidth="4" />{times(i === 3 ? 2 : 6).map((k) => <circle key={k} cx={14 + (k % 3) * 15} cy={20 + Math.floor(k / 3) * 19} r="6.5" fill="#d8342a" />)}</g>)}
          <T x={128} y={112} s={18}>3 × 6 = 18</T><T x={261} y={112} s={18} c="#b26a00">+ 2</T>
        </g>
      )}
      {draw === 'volcano' && (
        <g>
          <path d="M0 92H320V130H0Z" fill="#7a5a48" /><path d="M70 92L138 26H182L250 92Z" fill="#5b4a50" /><ellipse cx="160" cy="118" rx="62" ry="17" fill="#ff7a2c" /><path d="M153 110V28h14v82Z" fill="#ff9d3c" /><path d="M142 26q18 12 36 0l8 26q-12 6 -14 -6q-10 12 -16 0q-8 10 -20 4Z" fill="#ffb12e" />
          <path d="M150 20q-16 -14 4 -18q22 -4 22 10q-6 12 -26 8Z" fill="#cfd3d8" />
          <T x={262} y={122} s={17} c="#fff">magma</T><T x={246} y={42} s={17} a="start">{t('lava', 'laba', 'lava')}</T><path d="M190 42H240" stroke={ink} strokeWidth="3" /><T x={36} y={76} s={17}>{t('basalto', 'basaltoa', 'basalt')}</T>
        </g>
      )}
      {draw === 'words' && (
        <g>
          <rect x="22" y="36" width="96" height="50" rx="14" fill="#ffd968" /><T x={70} y={69} s={24}>etxe</T><T x={133} y={70} s={26}>+</T>
          {[['-an', '#8fd8ee', t('dónde', 'non', 'where')], ['-ra', '#b9e6a0', t('adónde', 'nora', 'where to')], ['-tik', '#ffc0a8', t('desde', 'nondik', 'from')]].map(([a, c, l], i) => <g key={a}><rect x={152 + i * 54} y="36" width="50" height="50" rx="14" fill={c} /><T x={177 + i * 54} y={69} s={21}>{a}</T><T x={177 + i * 54} y={108} s={13}>{l}</T></g>)}
        </g>
      )}
      {draw === 'circuit' && (
        <g fill="none" stroke="#d98a1e" strokeWidth="6" strokeLinejoin="round">
          <path d="M70 100V30H142M178 30H250V100H70" /><rect x="46" y="54" width="48" height="26" rx="6" fill="#3f9d5a" stroke={ink} strokeWidth="3" /><T x={70} y={73} s={18} c="#fff">+ −</T>
          <circle cx="160" cy="30" r="19" fill="#ffe676" stroke={ink} strokeWidth="4" /><path d="M152 34l5 -9l6 9l5 -9" stroke={ink} strokeWidth="3" /><path d="M232 62l18 -8l0 0M250 62v-8" stroke="none" />
          {times(3).map((i) => <path key={i} d="M0 -6L11 0L0 6Z" fill="#d98a1e" stroke="none" transform={`translate(${110 + i * 46} 100) rotate(180)`} />)}
        </g>
      )}
      {draw === 'bar' && (
        <g>
          {times(8).map((i) => <rect key={i} x={24 + i * 34} y="40" width="34" height="38" fill={i < 5 ? '#e8941a' : '#fff'} stroke={ink} strokeWidth="3" />)}
          <T x={109} y={106} s={20} c="#b26a00">5/8</T><T x={245} y={106} s={20} c="#5a6f80">3/8</T><T x={160} y={28} s={17}>8 / 8 = 1</T>
        </g>
      )}
      {draw === 'mill' && (
        <g>
          <path d="M0 26H96V44H0Z" fill="#49b4e0" /><path d="M84 26q26 4 26 56v30H90V60Q88 44 80 44Z" fill="#6cc7ea" /><path d="M0 108H200V130H0Z" fill="#49b4e0" />
          <g transform="translate(140 76)"><circle r="34" fill="none" stroke="#8a5530" strokeWidth="7" />{times(8).map((i) => <path key={i} d="M0 0V-42" stroke="#8a5530" strokeWidth="5" transform={`rotate(${i * 45})`} />)}</g>
          <path d="M182 76H226" stroke={ink} strokeWidth="6" /><rect x="224" y="54" width="42" height="42" rx="8" fill="#5b6b78" stroke={ink} strokeWidth="3" /><path d="M250 58l-14 20h10l-6 14l16 -20h-10Z" fill="#ffd23e" /><circle cx="296" cy="44" r="15" fill="#ffe676" stroke={ink} strokeWidth="3" /><path d="M266 74h30V60" fill="none" stroke={ink} strokeWidth="3" />
        </g>
      )}
      {draw === 'plugs' && (
        <g>
          {[[60, '💡', '10 W'], [150, '📺', '90 W'], [240, '🔥', '2000 W']].map(([x, e, w]) => <g key={w}><rect x={(x as number) - 34} y="18" width="68" height="60" rx="14" fill="#fff" stroke={ink} strokeWidth="3" /><T x={x as number} y={58} s={30}>{e}</T><T x={x as number} y={102} s={17}>{w}</T></g>)}
          <T x={105} y={58} s={24}>+</T><T x={195} y={58} s={24}>+</T><T x={160} y={126} s={17} c="#b26a00">10 + 90 + 2000 = 2100 W</T>
        </g>
      )}
      {draw === 'sun' && (
        <g>
          <path d="M30 104H290" stroke={ink} strokeWidth="4" /><path d="M50 104A110 88 0 0 1 270 104" fill="none" stroke="#e8941a" strokeWidth="3" strokeDasharray="7 7" />
          {[[56, 84, 13], [160, 18, 17], [264, 84, 13]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#ffc21f" stroke="#e8941a" strokeWidth="4" />)}
          <T x={66} y={124} s={16}>goiz</T><T x={160} y={62} s={16}>eguerdi</T><T x={254} y={124} s={16}>arrats</T>
        </g>
      )}
      {draw === 'grid' && (
        <g>
          {times(7).map((i) => <path key={i} d={`M${100 + i * 20} 10V110M100 ${10 + i * (100 / 6)}H220`} stroke="#b9cbd6" strokeWidth="2" />)}
          <path d="M100 8V110H224" fill="none" stroke={ink} strokeWidth="4" /><path d="M100 110H180" stroke="#e0432f" strokeWidth="6" /><path d="M180 110V60" stroke="#2f7fd0" strokeWidth="6" /><circle cx="180" cy="60" r="8" fill="#ffc21f" stroke={ink} strokeWidth="3" />
          <T x={140} y={128} s={17} c="#c8352a">4 →</T><T x={196} y={92} s={17} c="#1f66ae" a="start">3 ↑</T><T x={262} y={46} s={23}>(<tspan fill="#c8352a">4</tspan>, <tspan fill="#1f66ae">3</tspan>)</T>
        </g>
      )}
      {draw === 'sail' && (
        <>
          <path d="M0 0H320V140H0Z" fill="#8fd0e6" opacity=".45" />
          <path d="M160 6V32M160 32l-9 -11M160 32l9 -11" stroke="#17324b" strokeWidth="6" fill="none" strokeLinecap="round" />
          <T x={206} y={24} s={15}>{t('viento', 'haizea', 'wind')}</T>
          <path d="M140 124L214 98L106 72L160 46" stroke="#e8941a" strokeWidth="5" strokeDasharray="9 8" fill="none" strokeLinejoin="round" />
          <g transform="translate(140 118) rotate(62)">
            <path d="M0 -20Q11 -2 8 15H-8Q-11 -2 0 -20Z" fill="#fffaf0" stroke="#17324b" strokeWidth="3" />
            <path d="M0 -8Q9 2 5 16" stroke="#c8352a" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
          <T x={256} y={103} s={15}>{t('vira', 'biratu', 'tack')}</T>
        </>
      )}
      {draw === 'whale' && (
        <g>
          <rect width="320" height="130" rx="16" fill="#bfe6f4" />
          {times(9).map((i) => <circle key={i} cx={26 + (i % 3) * 14} cy={48 + Math.floor(i / 3) * 14} r="3.4" fill="#3f9d5a" />)}<T x={40} y={108} s={14}>{t('plancton', 'planktona', 'plankton')}</T><path d="M74 62H98M91 55l8 7l-8 7" fill="none" stroke={ink} strokeWidth="4" />
          {times(4).map((i) => <path key={i} d={`M${112 + (i % 2) * 22} ${50 + Math.floor(i / 2) * 20}q9 -7 16 0q-7 7 -16 0`} fill="#ff8a5c" />)}<T x={132} y={108} s={14}>{t('kril', 'krilla', 'krill')}</T><path d="M164 62H188M181 55l8 7l-8 7" fill="none" stroke={ink} strokeWidth="4" />
          <path d="M202 68Q206 36 250 38Q286 40 296 58L310 46L306 70Q288 90 246 88Q210 88 202 68Z" fill="#35516a" /><path d="M206 74Q240 80 268 84Q220 94 206 74Z" fill="#e6eceb" /><circle cx="220" cy="62" r="3.4" fill="#fff" /><path d="M236 34q-4 -16 -14 -16M238 34q2 -16 14 -16" stroke="#fff" strokeWidth="4" fill="none" /><T x={256} y={112} s={14}>{t('ballena', 'balea', 'whale')}</T>
        </g>
      )}
      {draw === 'heights' && (
        <g>
          <path d="M0 80H320V130H0Z" fill="#6cc0e2" /><path d="M150 80L214 14L286 80Z" fill="#8cae5c" /><path d="M200 28L214 14L230 29L216 36Z" fill="#fff" /><path d="M60 6V126" stroke={ink} strokeWidth="4" />
          {[[14, '40'], [47, '20'], [80, '0'], [113, '−20']].map(([y, l]) => <g key={l}><path d={`M52 ${y}H68`} stroke={ink} strokeWidth="4" /><T x={44} y={(y as number) + 6} s={17} a="end" c={l === '0' ? '#c8352a' : ink}>{l}</T></g>)}
          <path d="M78 47V113M71 104l7 9l7 -9" fill="none" stroke="#e0432f" strokeWidth="4" /><T x={112} y={70} s={17} c="#c8352a">−40</T>
        </g>
      )}
      {draw === 'phone' && (
        <g>
          {[['🛑', t('Proteger', 'Babestu', 'Protect')], ['📞', '112'], ['🤝', t('Ayudar', 'Lagundu', 'Help')]].map(([e, l], i) => <g key={i}><circle cx={60 + i * 100} cy="50" r="36" fill="#fff" stroke={i === 1 ? '#e0432f' : ink} strokeWidth="4" /><T x={60 + i * 100} y={64} s={36}>{e}</T><T x={60 + i * 100} y={112} s={18}>{i + 1}. {l}</T>{i < 2 && <path d={`M${102 + i * 100} 50h14m-7 -7l7 7l-7 7`} fill="none" stroke={ink} strokeWidth="4" />}</g>)}
        </g>
      )}
      {draw === 'pie' && (
        <g>
          {times(4).map((i) => <path key={i} d="M0 0V-48A48 48 0 0 1 48 0Z" fill={i < 3 ? '#e8941a' : '#fff'} stroke={ink} strokeWidth="4" transform={`translate(92 65) rotate(${i * 90})`} />)}
          <T x={206} y={54} s={34} c="#b26a00">3</T><path d="M186 65H226" stroke={ink} strokeWidth="5" /><T x={206} y={100} s={34}>4</T><T x={236} y={50} s={15} a="start">{t('coges', 'hartzen dituzu', 'you take')}</T><T x={236} y={96} s={15} a="start">{t('partes', 'zati', 'parts')}</T>
        </g>
      )}
      {draw === 'numbers' && (
        <g>
          {[[t('Qué sé', 'Badakit', 'I know'), '#8fd8ee'], [t('Qué piden', 'Galdera', 'Question'), '#ffd968'], [t('Operación', 'Eragiketa', 'Sum'), '#b9e6a0']].map(([l, c], i) => <g key={i}><rect x={14 + i * 102} y="34" width="88" height="58" rx="15" fill={c} /><T x={58 + i * 102} y={69} s={16}>{l}</T>{i < 2 && <path d={`M${103 + i * 102} 63h10m-6 -6l6 6l-6 6`} fill="none" stroke={ink} strokeWidth="3.5" />}</g>)}
        </g>
      )}
      {draw === 'notes' && (
        <g>
          {['do', 're', 'mi', 'fa', 'sol', 'la', 'si'].map((n, i) => <g key={n}><rect x={34 + i * 36} y="36" width="35" height="80" rx="5" fill="#fff" stroke={ink} strokeWidth="3" /><T x={51 + i * 36} y={107} s={15}>{n}</T></g>)}
          {[0, 1, 3, 4, 5].map((i) => <rect key={i} x={58 + i * 36} y="36" width="21" height="46" rx="4" fill={ink} />)}<path d="M40 20H280M268 11l12 9l-12 9" fill="none" stroke="#e8941a" strokeWidth="5" />
        </g>
      )}
      {draw === 'talk' && (
        <g>
          <path d="M18 20H146a14 14 0 0 1 14 14V62a14 14 0 0 1 -14 14H60L40 96V76H18a14 14 0 0 1 -14 -14V34a14 14 0 0 1 14 -14Z" fill="#8fd8ee" /><T x={82} y={55} s={20}>I like apples.</T>
          <path d="M186 46H300a14 14 0 0 1 14 14V88a14 14 0 0 1 -14 14H290V122L268 102H186a14 14 0 0 1 -14 -14V60a14 14 0 0 1 14 -14Z" fill="#ffc0a8" /><T x={243} y={81} s={20}>J’aime ça !</T>
        </g>
      )}
      {draw === 'lens' && (
        <g>
          {[t('Mira', 'Begiratu', 'Look'), t('Piensa', 'Pentsatu', 'Think'), t('Prueba', 'Probatu', 'Test')].map((l, i) => <g key={i} transform={`translate(${62 + i * 98} 54)`}><circle r="34" fill={['#8fd8ee', '#ffd968', '#b9e6a0'][i]} />{i === 0 && <><circle r="13" cx="-3" cy="-3" fill="#fff" stroke={ink} strokeWidth="5" /><path d="M7 7L19 19" stroke={ink} strokeWidth="7" strokeLinecap="round" /></>}{i === 1 && <T x={0} y={13} s={38}>?</T>}{i === 2 && <path d="M-7 -20H7M-4 -20V-4L-17 17Q-18 22 -13 22H13Q18 22 17 17L4 -4V-20" fill="#fff" stroke={ink} strokeWidth="4" />}<T x={0} y={58} s={17}>{l}</T></g>)}
        </g>
      )}
      {draw === 'leaf' && (
        <g>
          <circle cx="50" cy="42" r="22" fill="#ffc21f" />{times(8).map((i) => <path key={i} d="M0 -28V-37" stroke="#ffc21f" strokeWidth="5" transform={`translate(50 42) rotate(${i * 45})`} />)}
          <path d="M160 118V62M160 88Q128 86 126 58Q156 56 160 84M160 78Q194 74 194 44Q162 44 160 72" fill="#6db34a" stroke="#3b7a2c" strokeWidth="5" strokeLinejoin="round" /><path d="M86 52L118 62" stroke="#e8941a" strokeWidth="5" strokeDasharray="8 6" />
          <path d="M206 78h26m-8 -7l8 7l-8 7" fill="none" stroke={ink} strokeWidth="4" /><ellipse cx="272" cy="78" rx="27" ry="18" fill="#f6f1e6" stroke={ink} strokeWidth="3" /><circle cx="298" cy="66" r="10" fill={ink} /><path d="M258 94v14M286 94v14" stroke={ink} strokeWidth="5" />
        </g>
      )}
      {draw === 'clock' && (
        <g>
          {[t('Prehistoria', 'Historiaurrea', 'Prehistory'), t('Antigua', 'Antzinaroa', 'Ancient'), t('Media', 'Erdi Aroa', 'Middle'), t('Moderna', 'Modernoa', 'Modern'), t('Hoy', 'Gaur', 'Today')].map((l, i) => <g key={i}><rect x={8 + i * 61} y="50" width="61" height="26" fill={['#c98a4a', '#f2c14e', '#8c5bd0', '#2f7fd0', '#e0432f'][i]} /><T x={38 + i * 61} y={i % 2 ? 100 : 40} s={13}>{l}</T><T x={38 + i * 61} y={72} s={21}>{['🔥', '🏛️', '🏰', '⛵', '💻'][i]}</T></g>)}
        </g>
      )}
      {draw === 'paint' && (
        <g style={{ mixBlendMode: 'multiply' }}>
          <circle cx="160" cy="46" r="38" fill="#f4412f" style={{ mixBlendMode: 'multiply' }} /><circle cx="134" cy="86" r="38" fill="#ffd61f" style={{ mixBlendMode: 'multiply' }} /><circle cx="186" cy="86" r="38" fill="#35a7ff" style={{ mixBlendMode: 'multiply' }} />
        </g>
      )}
      {draw === 'swing' && (
        <g>
          <path d="M22 16H298" stroke="#8a5a32" strokeWidth="9" strokeLinecap="round" />
          {([[70, 40, '#e0432f'], [160, 66, '#2f8fd8'], [250, 92, '#3aa845']] as const).map(([x, l, c], i) => (
            <g key={x}>
              <path d={`M${x} 18L${x - l * 0.42} ${18 + l * 0.9}`} stroke="#b9c6cf" strokeWidth="3" strokeDasharray="5 5" />
              <path d={`M${x} 18L${x + l * 0.42} ${18 + l * 0.9}`} stroke={ink} strokeWidth="4" />
              <circle cx={x + l * 0.42} cy={18 + l * 0.9} r="10" fill={c} stroke={ink} strokeWidth="3" />
              <T x={x - 40} y={44} s={17}>{['2,4 s', '3,1 s', '3,9 s'][i].replace(',', lang === 'en' ? '.' : ',')}</T>
            </g>
          ))}
        </g>
      )}
      {draw === 'lever' && (
        <g>
          <path d="M30 70H290" stroke="#c98a4a" strokeWidth="11" strokeLinecap="round" /><path d="M160 74L182 112H138Z" fill="#e0432f" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
          <rect x="66" y="28" width="38" height="36" rx="8" fill="#8fd8ee" stroke={ink} strokeWidth="4" /><rect x="252" y="42" width="24" height="22" rx="6" fill="#ffc21f" stroke={ink} strokeWidth="4" />
          <T x={85} y={52} s={17}>30</T><T x={264} y={59} s={14}>20</T><T x={72} y={106} s={20}>30 × 2</T><T x={252} y={106} s={20}>20 × 3</T>
        </g>
      )}
      {draw === 'bucket' && (
        <g>
          <path d="M34 28L48 116H120L134 28Z" fill="#e6f4fb" stroke={ink} strokeWidth="5" strokeLinejoin="round" /><path d="M42 74L48 113H120L126 74Z" fill="#4ab4e6" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${48 - i * 2.6} ${100 - i * 16}H64`} stroke={ink} strokeWidth="3" />)}
          {[0, 1, 2].map((i) => <g key={i}><path d={`M${178 + i * 46} 38q12 18 0 26q-12 -8 0 -26`} fill="#4ab4e6" stroke={ink} strokeWidth="3" /><T x={178 + i * 46} y={88} s={18}>3 L</T></g>)}
          <T x={224} y={118} s={21}>3 × 3 L = 9 L</T>
        </g>
      )}
      {draw === 'apples' && (
        <g>
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${62 + k * 98} 0)`}>
              <path d="M-36 56H36L28 98H-28Z" fill="#d9a55e" stroke={ink} strokeWidth="4" strokeLinejoin="round" />
              {[-22, -7, 8, 22].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 40 : 47} r="9" fill="#e0432f" stroke={ink} strokeWidth="2.5" />)}
            </g>
          ))}
          <T x={160} y={122} s={21}>12 ÷ 3 = 4</T>
        </g>
      )}
      {draw === 'ages' && (
        <g>
          <path d="M18 74H302" stroke={ink} strokeWidth="6" strokeLinecap="round" />
          {(['XVI', 'XVII', 'XVIII', 'XIX', 'XX'] as const).map((c, i) => (
            <g key={c}>
              <rect x={20 + i * 57} y={52} width={52} height={24} rx={6} fill={['#ffd98a', '#bfe6c8', '#cfe0ff', '#ffc4b8', '#e2d2ff'][i]} stroke={ink} strokeWidth="3" />
              <T x={46 + i * 57} y={69} s={15}>{c}</T>
            </g>
          ))}
          {([[33, '1522'], [83, '1610'], [213, '1843'], [246, '1898']] as const).map(([x, y], i) => (
            <g key={y}><path d={`M${x} ${i % 2 ? 80 : 48}V${i % 2 ? 94 : 34}`} stroke="#e0432f" strokeWidth="4" /><T x={x} y={i % 2 ? 110 : 28} s={16}>{y}</T></g>
          ))}
        </g>
      )}
      {draw === 'moons' && (
        <g>
          <circle cx="160" cy="65" r="21" fill="#e6b07a" stroke={ink} strokeWidth="4" /><path d="M140 60H180M142 71H178" stroke="#b9764a" strokeWidth="5" />
          {([[44, '#ffe27a', 12], [66, '#8fd0ff', -11], [96, '#ff9f5a', 15], [138, '#b79bff', -17]] as const).map(([r, c, y], i) => (
            <g key={r}><ellipse cx="160" cy="65" rx={r} ry={r * 0.3} fill="none" stroke={ink} strokeWidth="2" strokeDasharray="5 5" /><circle cx={160 + (i % 2 ? -1 : 1) * r * 0.88} cy={65 + y * 0.9} r="8" fill={c} stroke={ink} strokeWidth="3" /></g>
          ))}
        </g>
      )}
      {draw === 'loop' && (
        <g>
          <T x={52} y={72} s={26}>3</T>
          <rect x="84" y="42" width="78" height="48" rx="8" fill="#ffd98a" stroke={ink} strokeWidth="4" /><T x={123} y={75} s={25}>× 2</T>
          <path d="M150 34C150 8 96 8 96 32" fill="none" stroke="#2f8fd8" strokeWidth="5" /><path d="M88 24L96 36L105 25" fill="none" stroke="#2f8fd8" strokeWidth="5" />
          <T x={123} y={114} s={16}>{t('3 veces', '3 aldiz', '3 times')}</T>
          <T x={240} y={74} s={23}>6 → 12 → 24</T>
        </g>
      )}
      {draw === 'halves' && (
        <g>
          {[1, 0.5, 0.25, 0.125].map((k, i) => (
            <g key={k}>
              <rect x={26 + i * 74} y={14} width={46} height={82} rx={8} fill="#e6f4fb" stroke={ink} strokeWidth="4" />
              <rect x={30 + i * 74} y={18 + 74 * (1 - k)} width={38} height={74 * k} rx={4} fill="#37c79a" />
              <T x={49 + i * 74} y={118} s={18}>{['1', '1/2', '1/4', '1/8'][i]}</T>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
