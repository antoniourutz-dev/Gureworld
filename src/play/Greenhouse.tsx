import { useState } from 'react';
import { Droplet, Minus, Plus, Sun } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { GameProps } from './Studio';
import { grow, crops } from './model';
import './garden.css';

function Sprout({ level, day }: { level: number; day: number }) {
  return (
    <g transform="translate(270 296)">
      <g className="garden-plant" style={{ transform: 'scale(' + (0.28 + day * 0.24) + ')' }}>
        {level === 2 ? (
          <g stroke="#176548" strokeLinejoin="round" fill="url(#leaf)">
            <path
              d="M-39 4V-64Q-105 -62 -105 -113V-151A21 21 0 0 1 -63 -151V-121Q-63 -102 -39 -107V-187A39 39 0 0 1 39 -187V-135Q72 -128 72 -155V-182A20 20 0 0 1 112 -182V-145Q112 -90 39 -94V4Z"
              strokeWidth="5"
            />
            <path
              d="M2 -1V-213M-25 0V-198M25 -1V-199"
              fill="none"
              stroke="#ccf680"
              strokeWidth="4"
              strokeDasharray="3 15"
              strokeLinecap="round"
            />
            {day === 3 && (
              <g transform="translate(86 -204)">
                {[0, 60, 120].map((a) => (
                  <ellipse
                    key={a}
                    rx="10"
                    ry="28"
                    fill="#ff7895"
                    stroke="#ce4968"
                    transform={'rotate(' + a + ')'}
                  />
                ))}
                <circle r="10" fill="gold" />
              </g>
            )}
          </g>
        ) : level === 1 ? (
          <g>
            {[-55, -26, 18, 53, 0].map((deg, j) => (
              <g key={j} transform={'rotate(' + deg + ')scale(' + (deg === 0 ? 1 : 0.79) + ')'}>
                <path d="M0 0Q-16 -160 5 -226" fill="none" stroke="#3b7c3a" strokeWidth="6" />
                {Array.from({ length: 10 }, (_, i) => (
                  <g
                    key={i}
                    transform={
                      'translate(' +
                      (-7 + i * 0.55) +
                      ' ' +
                      (-30 - 19 * i) +
                      ')scale(' +
                      (1 - i * 0.065) +
                      ')'
                    }
                  >
                    {[1, -1].map((side) => (
                      <path
                        key={side}
                        transform={'scale(' + side + ' 1)'}
                        fill={j % 2 ? '#4caa55' : '#7bcc57'}
                        stroke="#22694e"
                        strokeWidth="2"
                        d="M0 0Q0 -24 60 -34Q48 0 0 0Z"
                      />
                    ))}
                  </g>
                ))}
              </g>
            ))}
          </g>
        ) : (
          <>
            <path d="M0 6Q-15 -114 0 -190" fill="none" stroke="#317a39" strokeWidth="12" />
            {[1, -1].map((side) => (
              <g key={side} transform={'translate(-6 ' + (side > 0 ? -41 : -88) + ')scale(' + side + ' 1)'}>
                <path d="M0 0Q16 -85 105 -54Q82 20 0 0Z" fill="url(#leaf)" stroke="#247149" strokeWidth="3" />
                <path d="M0 0L82 -46" stroke="#c6ef7d" strokeWidth="3" />
              </g>
            ))}
            <g transform="translate(0 -191)">
              {Array.from({ length: 16 }, (_, i) => (
                <ellipse
                  key={i}
                  rx={day === 3 ? 15 : 10}
                  ry={day === 3 ? 40 : 23}
                  cy={day === 3 ? -37 : -17}
                  transform={'rotate(' + i * 22.5 + ')'}
                  fill={day === 3 ? (i % 2 ? '#ffcd26' : '#ffae22') : '#a2d334'}
                  stroke={day === 3 ? '#df7116' : '#348444'}
                  strokeWidth="2"
                />
              ))}
              <circle r="33" fill={day === 3 ? '#763c1b' : '#9bcc35'} />
              {day === 3 && <circle r="29" fill="url(#seeds)" />}
            </g>
          </>
        )}
      </g>
    </g>
  );
}
export function Greenhouse({ t, level, finish, won }: GameProps) {
  const [water, setWater] = useState(2);
  const [sun, setSun] = useState(2);
  const [day, setDay] = useState(0);
  const [note, setNote] = useState('');
  const [log, setLog] = useState<number[]>([]);
  const [trial, setTrial] = useState<[number,number] | null>(null);
  const crop = crops[level];
  const result = grow(level, sun, water);
  const messages = {
    dry: t('La tierra está seca. Añade agua.', 'Lurra lehor dago. Gehitu ura.', 'Dry soil. Add water.'),
    wet: t(
      'Las raíces necesitan aire. Drena el exceso de agua.',
      'Sustraiek airea behar dute. Kendu soberako ura.',
      'Roots need air. Drain excess water.',
    ),
    hot: t(
      'Hay demasiada luz directa. Dale sombra.',
      'Argi zuzen gehiegi dago. Eman itzala.',
      'Too much direct sunlight. Add shade.',
    ),
    dark: t(
      'Necesita más luz para crecer.',
      'Argi gehiago behar du hazteko.',
      'It needs more light to grow.',
    ),
    ok: t(
      '¡Ha crecido! Comprueba cuánta agua queda.',
      'Hazi egin da! Begiratu zenbat ur geratu den.',
      'It grew! Check how much water is left.',
    ),
  };
  function advance() {
    setTrial(result.issue === 'ok' ? null : [sun,water]);
    setNote(messages[result.issue]);
    if (result.issue === 'ok') {
      setLog((values) => [...values, water]);
      setWater(result.water);
      setDay(day + 1);
      if (day < 2) {
        setSun(2);
        setNote(
          crop.sun === 1
            ? t(
                'Ha salido el sol. Busca sombra y revisa el agua.',
                'Eguzkia atera da. Bilatu itzala eta begiratu ura.',
                'Sunlight grew stronger. Find shade and check the water.',
              )
            : t(
                'Han llegado nubes. Ajusta la luz y revisa el agua.',
                'Hodeiak iritsi dira. Doitu argia eta begiratu ura.',
                'Clouds rolled in. Adjust the light and check the water.',
              ),
        );
      }
      if (day === 2)
        finish(
          [
            t(
              'El girasol ha florecido con sol y riego regular.',
              'Eguzkia eta ura jaso ditu ekiloreak, eta loratu da.',
              'Regular watering and sun helped the sunflower bloom.',
            ),
            t(
              'El helecho ha crecido a la sombra, en suelo húmedo.',
              'Iratzea itzalean eta lur hezean hazi da.',
              'Your fern grew in the shade in moist soil.',
            ),
            t(
              'El cactus almacena agua en el tallo y necesita poco riego.',
              'Kaktusak zurtoinean gordetzen du ura eta ur gutxi behar du.',
              'Cacti store water in their stems and need little watering.',
            ),
          ][level],
        );
      else AudioManager.playDiscovery();
    } else AudioManager.playError();
  }
  const light = t('Luz', 'Argia', 'Light'),
    soil = t('Agua', 'Ura', 'Water');
  return (
    <>
      <div className="st-task">
        {t(
          'Consigue tres etapas de crecimiento. Ajusta la luz y el agua antes de avanzar.',
          'Lortu hiru hazkunde fase. Doitu argia eta ura aurrera egin aurretik.',
          'Grow through three stages. Adjust light and water before advancing.',
        )}
      </div>
      <div className="garden-wrap">
        <div className="st-stage">
          <svg
            viewBox="0 0 540 430"
            aria-label={t('Planta y raíces', 'Landarea eta sustraiak', 'Plant and roots')}
            role="img"
          >
            <defs>
              <linearGradient id="garden-sky" x2="0" y2="1">
                <stop stopColor="#69cdeb" />
                <stop offset="1" stopColor="#feffbf" />
              </linearGradient>
              <linearGradient id="leaf" x2="1" y2="1">
                <stop stopColor="#c8e653" />
                <stop offset="1" stopColor="#29a364" />
              </linearGradient>
              <pattern id="seeds" width="9" height="9" patternUnits="userSpaceOnUse">
                <circle cx="4" cy="4" r="2" fill="#ffb041" />
              </pattern>
            </defs>
            <rect width="540" height="316" fill="url(#garden-sky)" />
            <circle r="48" cx="449" cy="75" fill="#ffde52" stroke="#fff9" strokeWidth="11" />
            <path d="M0 210Q136 106 285 234Q437 136 540 160V320H0" fill="#7fc283" />
            <path d="M0 170Q213 225 332 299Q425 207 540 220V320H0" fill="#479878" />
            <path d="M0 128H540M95 0V305M350 0V305M507 0V305" strokeWidth="11" stroke="#fff5" />
            <rect width="540" height="302" fill="#15354f" opacity={(3 - sun) * 0.2} />
            <g
              fill="#fff9"
              style={{ transform: 'translateX(' + (sun - 2) * 200 + 'px)', transition: 'transform .4s' }}
            >
              <path d="M320 84Q318 48 358 48Q406 -18 463 51Q520 43 518 84Z" />
            </g>
            <Sprout level={level} day={day} />
            <path fill="#734837" d="M0 291Q135 282 270 293T540 289V430H0Z" />
            <path fill="#956344" d="M0 291Q135 282 270 293T540 289V309Q425 326 270 308T0 312Z" />
            <g
              stroke="#f8dfa5"
              strokeLinecap="round"
              fill="none"
              strokeWidth="5"
              transform={'translate(270 294)scale(' + (0.5 + day * 0.16) + ')'}
            >
              <path d="M0 0Q0 41 -78 48L-126 90M-80 49L-144 53M0 0Q7 49 -20 77L-12 104M-20 77L-54 99M0 4Q13 38 86 57L116 85M44 43L43 70L69 100M86 57L155 58" />
            </g>
            <rect
              width="540"
              y={430 - water * 21}
              height={water * 21}
              fill="#32bbff"
              opacity=".42"
              style={{ transition: 'all .25s' }}
            />
            {Array.from({ length: water * 4 }, (_, i) => (
              <circle
                key={i}
                cx={((i * 89) % 500) + 22}
                cy={421 - 21 * Math.floor(i / 4)}
                r="5"
                fill="#a5f2ff"
              />
            ))}
          </svg>
          <div className="garden-days">
            {[1, 2, 3].map((i) => (
              <b className={i <= day ? 'grown' : ''} key={i}>
                {i}
              </b>
            ))}
          </div>
        </div>
        <div className="garden-tools">
          {[sun, water].map((value, i) => {
            const name = i ? soil : light,
              max = i ? 6 : 3,
              min = i ? 0 : 1,
              set = i ? setWater : setSun;
            return (
              <div key={i} className={'garden-range ' + (i ? 'water' : 'sun')}>
                <div>
                  {i ? <Droplet /> : <Sun />}
                  {name} · {value}/{max}
                </div>
                <div className="st-controls">
                  {[false, true].map((plus) => (
                    <button
                      key={String(plus)}
                      aria-label={name + (plus ? ' +' : ' −')}
                      disabled={won || (plus ? value === max : value === min)}
                      onClick={() => {
                        set(value + (plus ? 1 : -1));
                        setNote('');
                      }}
                    >
                      {plus ? <Plus /> : <Minus />}
                    </button>
                  ))}
                  <span>
                    {Array.from({ length: max }, (_, j) => (
                      <i key={j} className={j < value ? 'full' : ''} />
                    ))}
                  </span>
                </div>
                <small>
                  {t('Objetivo', 'Helburua', 'Target')} · {i ? crop.range.join('–') : crop.sun}
                </small>
              </div>
            );
          })}
          {trial && <output className="garden-prior">
            {t('Último intento', 'Azken saiakera', 'Last trial')} · {light} {trial[0]} · {soil} {trial[1]}
          </output>}
          <button className="st-btn st-primary" disabled={won} onClick={advance}>
            {t('Avanzar etapa', 'Hurrengo fasea', 'Grow')} · {day}/3
          </button>
        </div>
      </div>
      {log.length > 0 && (
        <div className="st-trace">
          <b>{t('Humedad al crecer', 'Hezetasuna haztean', 'Moisture during growth')}</b>
          {log.map((n, i) => (
            <span key={i}>
              <Droplet size={14} />
              {n} → {n - crop.loss}
            </span>
          ))}
        </div>
      )}
      {!won && (
        <div role="status" className="st-help">
          {note || (trial && trial[0] !== sun && trial[1] !== water
            ? t('Has cambiado dos cosas. Prueba a cambiar solo una para descubrir qué ha ayudado.',
                'Bi gauza aldatu dituzu. Aldatu bakarra zerk lagundu duen ikusteko.',
                'You changed two things. Change just one to see which helped.')
            : t(
              'El agua baja al crecer. Las marcas representan niveles de humedad.',
              'Haztean ur gutxiago geratzen da. Markek hezetasun mailak adierazten dituzte.',
              'Water decreases as the plant grows. The marks represent moisture levels.',
            ))}
          <div className="garden-loss">{t('En este modelo, el suelo pierde', 'Eredu honetan, lurrak galtzen duen ura', 'In this model, moisture drops by')} {crop.loss} {t('por etapa.', 'fase bakoitzean.', 'per stage.')}</div>
        </div>
      )}
    </>
  );
}
