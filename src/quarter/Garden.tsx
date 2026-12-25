import { useEffect, useState } from 'react';
import { Bug, Check, Clock, Droplets, Scissors, ShoppingBasket, Sprout, X } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import { canCook, care, cropIds, crops, dishes, grow, milpa, minutesLeft, pickCrop, rotated, sow, stageOf, stages, type Care, type CropId } from './logic/natura';
import { gather, serve, setPlot } from './progress';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
/** The time, every so often. Plants do not hurry. */
export function useNow(ms = 1000) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    const id = window.setInterval(() => set(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
const hue = { '--c': '#3aa845' } as React.CSSProperties;
export function PlotPanel({ i, p, lang, commit, close }: { i: number; p: P; lang: AppLanguage; commit: Commit; close: () => void }) {
  const t = translator(lang),
    now = useNow(),
    { plots, basket } = p.quarters.garden,
    friends = milpa(plots, i),
    plot = grow(plots[i], now, friends),
    crop = plot.crop && crops[plot.crop];
  const [chosen, setChosen] = useState<CropId | null>(null);
  const [ask, setAsk] = useState<number | null>(null);
  const [wrong, setWrong] = useState(false);
  const [won, setWon] = useState<{ id: CropId; got: number; xp: number; coins: number; right: boolean } | null>(null);
  const tend = (what: Care) => {
    AudioManager.playPianoNote({ water: 660, weed: 240, feed: 330, ladybird: 880 }[what], 0.2, 0.14, 'crystal');
    commit((p) => ({ next: setPlot(p, i, care(grow(p.quarters.garden.plots[i], Date.now(), friends), what)) }));
  };
  function plant(id: CropId) {
    AudioManager.playSuccess();
    commit((p) => ({ next: setPlot(p, i, sow(grow(p.quarters.garden.plots[i], Date.now(), friends), id, Date.now())) }));
    setChosen(null);
    setWon(null);
  }
  function collect(right: boolean) {
    const id = plot.crop!,
      { got, plot: left } = pickCrop(plot, right),
      out = commit((p) => gather(p, i, id, got, left));
    AudioManager.playSuccess();
    setAsk(null);
    setWrong(false);
    setWon({ id, got, xp: out.xp, coins: out.coins, right });
  }
  const pickFacts = chosen && crops[chosen];
  const bar = (label: string, value: number, color: string, zone?: [number, number]) => (
    <div className="q-bar" role="img" aria-label={`${label}: ${Math.round(value)} %`}>
      <span>{label}</span>
      <div>
        {zone && <u style={{ left: zone[0] + '%', width: zone[1] - zone[0] + '%' }} />}
        <i style={{ width: value + '%', background: color }} />
      </div>
    </div>
  );
  const mood = !crop ? '' : plot.water <= 0 ? t('Tiene sed: espera a que la riegues.', 'Egarri da: ureztatu zain dago.', 'It is thirsty and waits for water.') : plot.bug === 1 ? t('¡Pulgones! Suelta una mariquita: se los come.', 'Zorriak! Askatu marigorringo bat: jan egiten ditu.', 'Greenfly! Let a ladybird loose: it eats them.') : plot.weeds > 50 ? t('Las hierbas le quitan luz y comida.', 'Belarrek argia eta janaria kentzen dizkiote.', 'Weeds are taking its light and food.') : plot.water > crop.wet[1] ? t('Tiene demasiada agua: las raíces respiran mal.', 'Ur gehiegi du: sustraiek gaizki hartzen dute arnasa.', 'Too much water: the roots cannot breathe well.') : plot.water < crop.wet[0] ? t('Un poco de agua le vendría bien.', 'Ur pixka bat ondo etorriko litzaioke.', 'A little water would do it good.') : friends ? t('¡Tiene buenas vecinas! Maíz, alubia y calabaza se ayudan.', 'Auzokide onak ditu! Artoak, babarrunak eta kalabazak elkarri laguntzen diote.', 'It has good neighbours! Maize, beans and pumpkins help each other.') : t('Está a gusto.', 'Gustura dago.', 'It is happy.');
  const title = won ? crops[won.id].name[lang] : crop ? crop.name[lang] : t('Huerta libre', 'Baratze librea', 'Empty bed');
  return (
    <section className="saber-panel q-panel" role="dialog" aria-label={title} style={hue} data-testid="plot">
      <h2>{title}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      {won ? (
        <div className="q-end">
          <strong className="q-big">{crops[won.id].icon} × {won.got}</strong>
          <p>{won.right ? t('Buena respuesta: una pieza más.', 'Erantzun ona: pieza bat gehiago.', 'Good answer: one more piece.') : ''} {crops[won.id].fact[lang]}</p>
          <p className="q-pay">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')} · {t('En la cesta', 'Saskian', 'In the basket')}: {basket[won.id] ?? 0}</p>
          <button className="saber-go" onClick={() => setWon(null)} data-testid="plot-again">{t('Sembrar otra vez', 'Berriro erein', 'Sow again')}</button>
        </div>
      ) : !crop ? (
        <>
          <p className="q-lead">{plot.last ? t(`Aquí hubo ${crops[plot.last].name.es.toLowerCase()}. Cambia de familia y la tierra te lo agradecerá.`, `Hemen ${crops[plot.last].name.eu.toLowerCase()} egon da. Aldatu familiaz eta lurrak eskertuko dizu.`, `There was ${crops[plot.last].name.en.toLowerCase()} here. Change family and the soil will thank you.`) : t('¿Qué quieres sembrar?', 'Zer erein nahi duzu?', 'What would you like to sow?')}</p>
          <div className="q-crops">
            {cropIds.map((id) => (
              <button key={id} aria-pressed={chosen === id} onClick={() => setChosen(id)} data-testid={'crop-' + id}>
                <span aria-hidden>{crops[id].icon}</span>
                {crops[id].name[lang]}
              </button>
            ))}
          </div>
          {pickFacts && (
            <>
              <p className="q-facts">
                <Clock size={17} /> {pickFacts.mins} min · {t('Familia', 'Familia', 'Family')}: {pickFacts.family[lang]} · {t('Se siembra', 'Noiz erein', 'Sown')}: {pickFacts.when[lang]}
              </p>
              <button className="saber-go" onClick={() => plant(chosen!)} data-testid="plant">{t('Sembrar', 'Erein', 'Sow')}</button>
            </>
          )}
          {bar(t('Comida en la tierra', 'Lurreko janaria', 'Food in the soil'), plot.soil, '#8a5a2c')}
        </>
      ) : ask !== null ? (
        <>
          <p className="q-ask">{crop.asks[ask][0][lang]}</p>
          <div className="q-options">
            {crop.asks[ask][1].map((o, k) => ({ o, k })).sort((a, b) => a.o.es.length * 7 % 11 - b.o.es.length * 7 % 11).map(({ o, k }) => (
              <button key={k} disabled={wrong} data-right={import.meta.env.DEV ? k === crop.asks[ask][2] : undefined} onClick={() => (k === crop.asks[ask][2] ? collect(true) : (AudioManager.playError(), setWrong(true)))}>{o[lang]}</button>
            ))}
          </div>
          {wrong && (
            <>
              <div className="saber-note" role="status">{t('Era', 'Hau zen', 'It was')}: {crop.asks[ask][1][crop.asks[ask][2]][lang]}</div>
              <button className="saber-go" onClick={() => collect(false)} data-testid="pick-anyway">{t('Recoger', 'Bildu', 'Pick')}</button>
            </>
          )}
        </>
      ) : (
        <>
          <p className="q-stage">
            <b aria-hidden>{crop.icon}</b>
            <span>
              {stages[stageOf(plot.grown)][lang]}
              <small>{plot.grown < 1 ? t(`Unos ${minutesLeft(plot, friends)} min si la cuidas`, `${minutesLeft(plot, friends)} min inguru, zainduz gero`, `About ${minutesLeft(plot, friends)} min if you look after it`) : rotated(plot) ? t('Has cambiado de familia: una pieza más.', 'Familiaz aldatu duzu: pieza bat gehiago.', 'You changed family: one more piece.') : ''}</small>
            </span>
          </p>
          {bar(t('Crece', 'Hazten', 'Growing'), plot.grown * 100, '#3aa845')}
          {bar(t('Agua', 'Ura', 'Water'), plot.water, '#2f8fe6', crop.wet)}
          {bar(t('Hierbas', 'Belarrak', 'Weeds'), plot.weeds, plot.weeds > 50 ? '#d9652f' : '#9bb36a')}
          {plot.grown >= 1 ? (
            <button className="saber-go" onClick={() => setAsk((p.quarters.garden.picked[plot.crop!] ?? 0) % crop.asks.length)} data-testid="pick">{t('¡A recoger!', 'Biltzera!', 'Let’s pick!')}</button>
          ) : (
            <>
              <p className="q-mood" aria-live="polite">{mood}</p>
              <div className="q-care">
                <button onClick={() => tend('water')} data-testid="care-water"><Droplets size={22} />{t('Regar', 'Ureztatu', 'Water')}</button>
                <button onClick={() => tend('weed')} disabled={plot.weeds < 8} data-testid="care-weed"><Scissors size={22} />{t('Quitar hierbas', 'Belarrak kendu', 'Weed')}</button>
                <button onClick={() => tend('feed')} disabled={plot.fed} data-testid="care-feed"><Sprout size={22} />{t('Compost', 'Konposta', 'Compost')}</button>
                <button onClick={() => tend('ladybird')} disabled={plot.bug !== 1} data-testid="care-ladybird"><Bug size={22} />{t('Mariquita', 'Marigorringoa', 'Ladybird')}</button>
              </div>
            </>
          )}
          <p className="q-facts">{crop.fact[lang]}</p>
        </>
      )}
    </section>
  );
}
export function ShedPanel({ p, lang, commit, close }: { p: P; lang: AppLanguage; commit: Commit; close: () => void }) {
  const t = translator(lang),
    { basket, dishes: made } = p.quarters.garden;
  const [won, setWon] = useState<{ id: string; xp: number; coins: number } | null>(null);
  const title = t('La cocina de la huerta', 'Baratzeko sukaldea', 'The garden kitchen');
  return (
    <section className="saber-panel q-panel" role="dialog" aria-label={title} style={hue} data-testid="shed">
      <h2>{title}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      <div className="q-basket">
        <ShoppingBasket size={22} />
        {cropIds.filter((c) => basket[c]).map((c) => (
          <span key={c} title={crops[c].name[lang]}>{crops[c].icon} {basket[c]}</span>
        ))}
        {!cropIds.some((c) => basket[c]) && <small>{t('La cesta está vacía. ¡Siembra algo!', 'Saskia hutsik dago. Erein zerbait!', 'The basket is empty. Sow something!')}</small>}
      </div>
      {dishes.map((d) => {
        const ok = canCook(d, basket);
        return (
          <div key={d.id} className="q-dish">
            <button disabled={!ok} data-testid={'dish-' + d.id} onClick={() => {
              const out = commit((p) => serve(p, d.id));
              AudioManager.playSuccess();
              setWon({ id: d.id, ...out });
            }}>
              <b aria-hidden>{d.icon}</b>
              <span>
                {d.name[lang]}
                <small>{Object.entries(d.needs).map(([k, n]) => `${crops[k as CropId].icon} ${Math.min(basket[k as CropId] ?? 0, n!)}/${n}`).join('  ')}</small>
              </span>
              {made[d.id] ? <em><Check size={16} strokeWidth={3} />{made[d.id]}</em> : null}
            </button>
            {won?.id === d.id && <p role="status">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')}. {d.fact[lang]}</p>}
          </div>
        );
      })}
    </section>
  );
}
