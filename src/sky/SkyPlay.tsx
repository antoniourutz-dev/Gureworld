import { ringGuide } from './flight';
import { useEffect, useRef, useState } from 'react';
import { MapPinned, Plane, X } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { isleLook } from './look';
import { courseNames, isleNames } from './names';
import { courses, skyIds, type SkyId } from './plan';
import { dragonAge, scales, type Sky } from './progress';
import { useTouch } from '../ui/useTouch';
import './sky.css';
import { tellSky, useSkyView } from './store';
import { dragonName, egg, finale, traitNames, traitOf, traits, type Trait } from './story';

const Scale = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
    <path d="M16 2c7 4 11 8 11 15 0 6-5 10-11 13C10 27 5 23 5 17 5 10 9 6 16 2Z" />
    <path d="M16 8c3.600 2.400 5.600 5 5.600 8.800 0 3.300-2.500 5.700-5.600 7.600" style={{ fill: 'none', stroke: '#ffffffb0', strokeWidth: 2.2, strokeLinecap: 'round' }} />
  </svg>
);
/** The egg fills with colour, one slice per scale. */
export const EggDial = ({ sky, size = 38 }: { sky: Sky; size?: number }) => (
  <span className="sky-ring" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      {skyIds.map((id, i) => {
        const p = (k: number, r: number) => [20 + Math.sin((k / 8) * Math.PI * 2) * r, 20 - Math.cos((k / 8) * Math.PI * 2) * r].map((n) => n.toFixed(2)).join(' ');
        return <path key={id} d={`M${p(i + 0.08, 18)} A18 18 0 0 1 ${p(i + 0.92, 18)}`} fill="none" stroke={sky.dragon.choices[id] !== undefined ? isleLook[id].hue : '#ffffff3a'} strokeWidth="3.6" />;
      })}
      <path d="M20 9c5 0 8 7 8 12.500S24.500 31 20 31s-8-4-8-9.500S15 9 20 9Z" fill={dragonAge(sky) ? '#ffb52e' : '#2fae8c'} />
      <circle cx="17.500" cy="18" r="1.900" fill="#fff6" />
      <circle cx="22.500" cy="24" r="1.500" fill="#fff6" />
    </svg>
  </span>
);

type Page = 'card' | 'found' | 'end0' | 'end1' | 'end2';
export function SkyPlay({ sky, lang, rt, hidden, outdoors, nest, closeNest, lock, begin, crown, travel, fly, riding }: {
  sky: Sky;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  hidden: boolean;
  outdoors: boolean;
  /** Raised by the nest itself. */
  nest: boolean;
  closeNest: () => void;
  lock: (v: boolean) => void;
  begin: () => void;
  crown: () => void;
  travel: (id: SkyId | 'habia') => void;
  fly: () => void;
  riding: string | null;
}) {
  const t = translator(lang);
  const touch = useTouch();
  const v = useSkyView();
  const [page, setPage] = useState<Page | null>(null);
  const [now, setNow] = useState(0);
  const [told, setTold] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const n = scales(sky),
    trait = traitOf(sky) as Trait,
    ready = n === 8 && !sky.dragon.crowned;
  useEffect(() => {
    if (!nest) return;
    AudioManager.playDiscovery();
    if (!sky.dragon.begun) {
      begin();
      setPage('found');
    } else setPage(ready ? 'end0' : 'card');
    closeNest();
  }, [nest]);
  useEffect(() => {
    lock(page !== null);
    button.current?.focus();
    return () => lock(false);
  }, [page, lock]);
  useEffect(() => {
    if (!v.course) return;
    const id = window.setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [v.course]);
  useEffect(() => {
    if (!v.done) return;
    const id = window.setTimeout(() => tellSky({ done: null }), 5500);
    return () => clearTimeout(id);
  }, [v.done]);
  // The keys for flying are shown until the player has flown for a while.
  const flying = riding === 'helikoptero' || riding === 'hegazkina' || riding === 'herensuge';
  useEffect(() => {
    if (!flying || told) return;
    const id = window.setTimeout(() => setTold(true), 14000);
    return () => clearTimeout(id);
  }, [flying, told]);

  useEffect(() => {
    tellSky({ finale: page === 'end0' ? 1 : page === 'end1' ? 2 : page === 'end2' ? 3 : 0 });
    return () => tellSky({ finale: 0 });
  }, [page]);
  // On a phone the card is opened from the menu.
  useEffect(() => {
    const open = () => setPage('card');
    window.addEventListener('sky-card', open);
    return () => window.removeEventListener('sky-card', open);
  }, []);
  const next = skyIds.find((id) => sky.dragon.choices[id] === undefined);
  const close = () => setPage(null);
  const course = courses.find((c) => c.id === (v.course ?? v.done?.id));
  const ring = course?.rings[v.at];
  const guide = course?.rotorOnly && v.course && ring && rt.current
    ? ringGuide(rt.current.playerPos, rt.current.cameraYaw, ring) : null;
  return (
    <>
      {!hidden && !page && (
        <button className={'sky-chip' + (ready ? ' ready' : '')} data-testid="sky-chip" aria-label={sky.dragon.begun ? dragonName : egg.title[lang]} onClick={() => setPage('card')}>
          <EggDial sky={sky} />
          <span>
            {n ? dragonName : egg.title[lang]}
            <small>{sky.dragon.crowned ? t('Herensuge del valle', 'Haraneko Herensugea', 'Herensuge of the valley') : t(`${n}/8 escamas`, `${n}/8 ezkata`, `${n}/8 scales`)}</small>
          </span>
        </button>
      )}
      {course && v.course && (
        <div className="sky-race" style={{ '--c': course.color } as React.CSSProperties} role="status">
          <b>{courseNames[course.id][lang]}</b>
          <span>{t('Aro', 'Uztaia', 'Ring')} {v.at}/{v.total}</span>
          <span aria-live="off">{Math.max(0, (now - v.since) / 1000).toFixed(1)} s</span>
          {guide && <div className="sky-guide" aria-live="off" data-testid="ring-guide">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
              style={{transform:'rotate('+guide.angle+'rad)'}}>
              {guide.near ? <circle cx="12" cy="12" r="6" fill="currentColor"/> :
                <path d="M12 1 22 22 12 17 2 22Z" fill="currentColor"/>}
            </svg>
            {guide.metres} m
            <span>{guide.lift===0 ? t('Mantén la altura','Eutsi altuerari','Hold altitude') :
              (guide.lift>0 ? t('Sube ','Igo ','Climb ') : t('Baja ','Jaitsi ','Descend ')) + Math.abs(guide.lift)+' m'}</span>
          </div>}
        </div>
      )}
      {course && !v.course && v.done && (
        <div className="sky-race won" style={{ '--c': course.color } as React.CSSProperties} role="status">
          <b>{'★'.repeat(v.done.stars)}{'☆'.repeat(3 - v.done.stars)}</b>
          <span>{v.done.seconds.toFixed(1)} s</span>
          {course.id === 'posta' ? <span>{t('¡Correo entregado! Sigue el aro naranja río arriba.', 'Posta entregatuta! Jarraitu uztai laranjari ibaian gora.', 'Mail delivered! Follow the orange ring upriver.')}</span>
            : course.id === 'soros' ? <span>{t('¡El equipo está a salvo!', 'Taldea salbu dago!', 'The team is safe!')}</span>
            : <span>{v.done.record ? t('¡Mejor tiempo!', 'Denborarik onena!', 'Best time!') : t('¡Vuelta completa!', 'Itzuli osoa!', 'Lap complete!')}</span>}
        </div>
      )}
      {!hidden && !page && flying && !told && outdoors && !touch && (
        <div className="sky-keys">
          <kbd>{t('Espacio', 'Zuriunea', 'Space')}</kbd> {t('subir', 'igo', 'climb')} · <kbd>Q</kbd> {t('bajar', 'jaitsi', 'dive')} · <kbd>{t('Mayús', 'Maius', 'Shift')}</kbd> {t('más rápido', 'azkarrago', 'faster')}
        </div>
      )}
      {page && (
        <div className={'sky-back' + (page.startsWith('end') ? ' show' : '')} onKeyDown={(e) => e.key === 'Escape' && close()}>
          <section className="sky-card" role="dialog" aria-label={egg.title[lang]} data-testid="sky-card">
            {page !== 'end1' && page !== 'end2' && (
              <button className="sky-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
                <X size={22} />
              </button>
            )}
            {page === 'found' && (
              <>
                <h2>{egg.title[lang]}</h2>
                <p>{egg.found[lang]}</p>
                <button ref={button} className="sky-go" onClick={() => setPage('card')}>
                  {t('Cuidaré de él', 'Zainduko dut', 'I will look after it')}
                </button>
              </>
            )}
            {page === 'card' && (
              <>
                <h2>{n ? dragonName : egg.title[lang]}</h2>
                <p>
                  {!sky.dragon.begun
                    ? egg.far[lang]
                    : sky.dragon.crowned
                      ? t(`Es ${traitNames[trait].es}, como lo que decidiste. Súbete a él desde «Vehículo».`, `${traitNames[trait].eu} da, zure erabakiak bezala. Igo haren gainera «Ibilgailua» botoitik.`, `It is ${traitNames[trait].en}, like your decisions. Climb on it from “Ride”.`)
                      : ready
                        ? egg.ready[lang]
                        : t('En cada isla del cielo un guardián tiene una escama. Pon en marcha la gran máquina de la isla, supera dos retos y ayúdale a decidir.', 'Zeruko uharte bakoitzean zaindari batek ezkata bat dauka. Martxan jarri uharteko makina handia, gainditu bi erronka eta lagundu erabakitzen.', 'On each sky island a guardian keeps a scale. Start up the island’s great machine, pass two challenges and help the guardian decide.')}
                </p>
                {sky.dragon.begun && (
                  <div className="sky-scales">
                    {skyIds.map((id) => (
                      <button key={id} className={sky.dragon.choices[id] !== undefined ? 'got' : ''} style={{ '--c': isleLook[id].hue } as React.CSSProperties} onClick={() => (close(), travel(id))}>
                        <Scale />
                        {isleNames[id][lang]}
                      </button>
                    ))}
                  </div>
                )}
                {n > 0 && (
                  <p className="hint">
                    {(['brave', 'curious', 'kind'] as const).map((k) => `${traitNames[k][lang]} ${traits(sky)[k]}`).join(' · ')}
                  </p>
                )}
                <button ref={button} className="sky-go" data-testid="sky-go" onClick={() => (close(), !sky.dragon.begun || ready ? travel('habia') : sky.dragon.crowned ? fly() : travel(next!))}>
                  <MapPinned size={22} />
                  {!sky.dragon.begun || ready
                    ? t('Llévame al Nido', 'Eraman nazazu Habiara', 'Take me to the Nest')
                    : sky.dragon.crowned
                      ? t('¡A volar!', 'Hegan egitera!', 'Let’s fly!')
                      : t(`Ir a: ${isleNames[next!].es}`, `Hona joan: ${isleNames[next!].eu}`, `Go to: ${isleNames[next!].en}`)}
                </button>
                {!sky.dragon.crowned && outdoors && (
                  <button className="sky-soft" onClick={() => (close(), fly())}>
                    <Plane size={19} style={{ display: 'inline', verticalAlign: '-4px', marginRight: 8 }} />
                    {t('Prefiero ir volando', 'Nahiago dut hegan joan', 'I would rather fly there')}
                  </button>
                )}
              </>
            )}
            {(page === 'end0' || page === 'end1' || page === 'end2') && (
              <>
                <h2>{page === 'end2' ? 'Herensuge' : dragonName}</h2>
                <p>{page === 'end0' ? finale.open[lang] : page === 'end1' ? finale.deed[trait][lang] : finale.end[lang]}</p>
                <button
                  ref={button}
                  className="sky-go"
                  data-testid="sky-end"
                  onClick={() => {
                    if (page === 'end0') setPage('end1');
                    else if (page === 'end1') {
                      AudioManager.playMelodySolved();
                      rt.current.kimuCelebrateTimer = 3;
                      crown();
                      setPage('end2');
                    } else {
                      close();
                      fly();
                    }
                  }}
                >
                  {page === 'end0' ? t('¡Vuela, Txingar!', 'Hegan, Txingar!', 'Fly, Txingar!') : page === 'end1' ? t('Seguir', 'Jarraitu', 'Go on') : t('¡Volamos!', 'Hegan!', 'We fly!')}
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
