import { useState } from 'react';
import { BatteryCharging, Power } from 'lucide-react';
import type { GameProps } from './Studio';
import { circuit } from './model';
import './lab.css';

function Wire({ path, amps }: { path: string; amps: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} stroke="#071a2c" strokeWidth="17" />
      <path d={path} stroke={amps ? '#138b96' : '#65778e'} strokeWidth="10" />
      {amps > 0 && (
        <path
          className="lab-flow"
          d={path}
          stroke="#91fff1"
          strokeWidth="6"
          strokeDasharray="1 23"
          style={{ animationDuration: 0.22 / amps + 's' }}
        />
      )}
    </g>
  );
}
function Lamp({
  x,
  y,
  watts,
  label,
  number,
}: {
  x: number;
  y: number;
  watts: number;
  label: string;
  number: (v: number) => string;
}) {
  const intensity = Math.min(1, Math.sqrt(watts / 3.375));
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle cy="-30" r="95" opacity={intensity} fill="url(#lab-light)" />
      <path
        d="M-19 -5C-18 -26 -38 -28 -38 -52A38 38 0 0 1 38 -52C38 -28 18 -26 19 -5Z"
        fill={watts ? '#ffd645' : '#95b3d546'}
        fillOpacity={watts ? 0.26 + 0.74 * intensity : 1}
        stroke={watts ? '#fff5b4' : '#c3d6e5'}
        strokeWidth="4"
      />
      <path
        d="M-27 -56Q-24 -72 -11 -76"
        stroke="white"
        opacity=".8"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-11 -7L-17 -46L-9 -38L0 -47L9 -38L17 -46L11 -7"
        fill="none"
        stroke={watts ? 'white' : '#7390ab'}
        strokeWidth="4"
      />
      <rect
        x="-24"
        y="-10"
        width="48"
        height="28"
        rx="8"
        fill="url(#lab-metal)"
        stroke="#0f243c"
        strokeWidth="3"
      />
      <path d="M-21 -1h42M-21 8h42" stroke="#435572" strokeWidth="3" />
      <text y="46" textAnchor="middle" fill="#fff5c3">
        {label} · {number(watts)} W
      </text>
    </g>
  );
}
export function Circuit({ t, level, finish, won }: GameProps) {
  const [cells, setCells] = useState(1);
  const [a, setA] = useState(level === 2),
    [b, setB] = useState(false);
  const { V, ia, ib, total, watts } = circuit(level, cells, a, b);
  const parallel = level === 2;
  const y = parallel ? 118 : 190;
  const number = (v: number) => String(+v.toFixed(2)).replace('.', t(',', ',', '.'));
  const task = [
    t(
      'Cierra el interruptor para encender la bombilla.',
      'Itxi etengailua bonbilla pizteko.',
      'Close the switch to light the bulb.',
    ),
    t(
      'Consigue 0,25 A con dos bombillas en serie. Cada pila aporta 1,5 V.',
      'Lortu 0,25 A serieko bi bonbillarekin. Pila bakoitzak 1,5 V ematen du.',
      'Reach 0.25 A with two bulbs in series. Each cell adds 1.5 V.',
    ),
    t(
      'Enciende solo B con 0,5 A. Usa las dos ramas independientes.',
      'Piztu B bakarrik 0,5 A-rekin. Erabili bi adarrak.',
      'Light only B at 0.5 A. Use the independent branches.',
    ),
  ][level];
  const target = level === 1 ? .25 : .5;
  const branchCurrent = parallel ? ib : ia;
  const guide = parallel && a
    ? t('A sigue encendida. Ábrela y observa qué ocurre en B.', 'A piztuta dago. Ireki eta begiratu zer gertatzen den B adarrean.', 'A is still on. Open it and watch what happens in B.')
    : branchCurrent === 0
      ? t('El camino está abierto. Sigue el cable desde el polo + y localiza el corte.', 'Bidea irekita dago. Jarraitu hariari + polotik eta bilatu etena.', 'The path is open. Trace the wire from + to find the gap.')
      : t('Compara la corriente con el objetivo. ', 'Alderatu korrontea helburuarekin. ', 'Compare the current with your target. ') +
        number(branchCurrent) + (branchCurrent < target ? ' < ' : ' > ') + number(target) + ' A · ' +
        t('Con la misma resistencia, más voltaje produce más corriente.', 'Erresistentzia bera bada, tentsio handiagoak korronte handiagoa sortzen du.', 'At the same resistance a higher voltage gives more current.');
  function change(n: number, left: boolean, right: boolean) {
    setCells(n);
    setA(left);
    setB(right);
    if (circuit(level, n, left, right).solved)
      finish(
        [
          t(
            'El camino cerrado deja pasar la corriente. Prueba a añadir pilas.',
            'Bidea itxita, korrontea igarotzen da. Gehitu pilak.',
            'Current flows in a closed loop. Try adding cells.',
          ),
          t(
            'En serie se suman las resistencias. 3 V ÷ 12 Ω = 0,25 A.',
            'Seriean erresistentziak batzen dira. 3 V ÷ 12 Ω = 0,25 A.',
            'In series, resistances add up. 3 V ÷ 12 Ω = 0.25 A.',
          ),
          t(
            'Cada rama recibe 3 V. Cierra también A y observa la corriente total.',
            'Adar bakoitzak 3 V jasotzen ditu. Itxi A ere eta begiratu guztizko korrontea.',
            'Each branch gets 3 V. Close A too and watch the total current.',
          ),
        ][level],
      );
  }
  const toggle = (second: boolean) => (second ? change(cells, a, !b) : change(cells, !a, b));
  const switchName = (second: boolean) =>
    t('Interruptor', 'Etengailua', 'Switch') + ' ' + (second ? 'B' : 'A');
  function branch(second: boolean) {
    const row = second ? 298 : y,
      closed = second ? b : a,
      amps = second ? ib : ia;
    return (
      <g>
        <Wire path={'M160 ' + row + 'H242'} amps={amps} />
        <Wire path={'M322 ' + row + 'H698'} amps={amps} />
        <g
          transform={'translate(242 ' + row + ')'}
          style={{ cursor: 'pointer' }}
          onClick={() => toggle(second)}
        >
          <rect x="-25" y="-75" width="132" height="114" fill="transparent" />
          <path
            d="M0 0H80"
            stroke={closed ? '#64ffe3' : '#ffa868'}
            strokeWidth="13"
            strokeLinecap="round"
            style={{ transform: closed ? 'rotate(0)' : 'rotate(-34deg)', transition: 'transform .22s' }}
          />
          {[0, 80].map((x) => (
            <circle key={x} cx={x} r="11" fill="#ffd572" stroke="#713e2e" strokeWidth="4" />
          ))}
          <text x="40" y="39" textAnchor="middle">
            {second ? 'B' : 'A'}
          </text>
        </g>
        <Lamp
          number={number}
          x={level === 1 ? 438 : 510}
          y={row}
          watts={watts[Number(second)]}
          label={second ? 'B' : 'A'}
        />
        {level === 1 && <Lamp number={number} x={614} y={row} watts={watts[1]} label="B" />}
      </g>
    );
  }
  return (
    <>
      <div className="st-task">{task}</div>
      <div className="st-stage lab">
        <svg
          viewBox="0 0 800 440"
          role="img"
          aria-label={t(
            'Esquema de corriente convencional',
            'Korronte konbentzionalaren eskema',
            'Conventional current diagram',
          )}
        >
          <defs>
            <pattern id="lab-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="#b9f4ff30" />
            </pattern>
            <linearGradient id="lab-metal">
              <stop stopColor="#96adc4" />
              <stop offset=".45" stopColor="#f4f4ff" />
              <stop offset="1" stopColor="#738695" />
            </linearGradient>
            <radialGradient id="lab-light">
              <stop stopColor="#fffa83" />
              <stop offset="1" stopColor="#ffad2a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="440" fill="url(#lab-grid)" />
          <Wire path={'M65 220V' + y + 'H160'} amps={total} />
          <Wire path={'M698 ' + (parallel ? 298 : y) + 'V395H65V316'} amps={total} />
          {parallel && (
            <>
              <Wire path="M160 118V298" amps={ib} />
              <Wire path="M698 118V298" amps={ia} />
            </>
          )}
          {branch(false)}
          {parallel && branch(true)}
          <g
            transform="translate(65 262)"
            onClick={() => change((cells % 3) + 1, a, b)}
            style={{ cursor: 'pointer' }}
          >
            <rect x="-15" y="-57" width="30" height="18" rx="6" fill="url(#lab-metal)" />
            <rect
              x="-34"
              y="-46"
              width="68"
              height="106"
              rx="13"
              fill="#ec8240"
              stroke="#17202c"
              strokeWidth="5"
            />
            <rect x="-32" y="-10" width="64" height="68" rx="10" fill="#122436" />
            <text textAnchor="middle" y="-20">
              +
            </text>
            <text textAnchor="middle" y="49">
              −
            </text>
            {Array.from({ length: cells }, (_, i) => (
              <rect key={i} x={-9 * cells + i * 18 + 2} y="-2" width="14" height="24" rx="4" fill="#83fed9" />
            ))}
          </g>
          <text x="68" y="358" textAnchor="middle" stroke="#142f46" strokeWidth="5" paintOrder="stroke">
            {number(V)} V
          </text>
          {total > 0 && (
            <path
              d="M388 379L363 395L388 411"
              fill="none"
              stroke="#fff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
          {!parallel && (
            <text x="380" y="324" textAnchor="middle" fill="#a2ffe5">
              {a
                ? number(V) + ' V ÷ ' + (level ? 12 : 6) + ' Ω = ' + number(total) + ' A'
                : t('Circuito abierto', 'Zirkuitu irekia', 'Open circuit') + ' · 0 A'}
            </text>
          )}
        </svg>
        <div className="lab-read">
          {t('Total', 'Guztira', 'Total')} <b>{number(total)} A</b>
          {parallel && (
            <>
              {' '}
              · A {number(ia)} A · B {number(ib)} A
            </>
          )}
        </div>
      </div>
      <div className="st-controls">
        {[false, ...(parallel ? [true] : [])].map((second) => (
          <button key={String(second)} aria-pressed={second ? b : a} onClick={() => toggle(second)}>
            <Power size={18} />
            {switchName(second)} {(second ? b : a) ? 'ON' : 'OFF'}
          </button>
        ))}
        <div className="lab-cells">
          <BatteryCharging />
          {[1, 2, 3].map((n) => (
            <button key={n} aria-pressed={cells === n} onClick={() => change(n, a, b)}>
              {number(1.5 * n)} V
            </button>
          ))}
        </div>
      </div>
      <div role="status" className="st-trace">
        <b>
          {level === 1
            ? t('En serie', 'Seriean', 'In series')
            : parallel
              ? t('En paralelo', 'Paraleloan', 'In parallel')
              : t('Corriente', 'Korrontea', 'Current')}
        </b>
        <span>
          {total === 0
            ? t('Camino abierto · 0 A', 'Bidea irekita · 0 A', 'Open path · 0 A')
            : parallel
              ? number(ia) + ' A + ' + number(ib) + ' A = ' + number(total) + ' A'
              : number(V) + ' V ÷ ' + (level === 1 ? 12 : 6) + ' Ω = ' + number(total) + ' A'}
        </span>
      </div>
      {!won && (
        <div className="st-help" aria-live="polite">
          <strong>{guide}</strong><br/>
          {t(
            'Cada bombilla tiene 6 Ω. Los puntos indican la corriente de + a −. Más potencia significa más luz.',
            'Bonbilla bakoitzak 6 Ω ditu. Puntuek korrontea adierazten dute + polotik − polora. Potentzia handiagoak argi gehiago ematen du.',
            'Each bulb has 6 Ω resistance. Dots show current from + to −. More power means more light.',
          )}
        </div>
      )}
    </>
  );
}
