import { Component, Fragment, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Coins, Home, Lock, Scissors, Users, X } from 'lucide-react';
import { HeroFace } from '../hero/HeroFace';
import { AudioManager } from '../systems/AudioManager';
import { barred, buy, closet, colours, costs, dressWith, have, parts, purse, shelves, wearing, type Garment, type Shelf } from '../systems/closet';
import { getLocalizedHomeThemeName, HOME_THEME_CATALOG, SHOP_CATALOG } from '../systems/InventorySystem';
import { outfits, shuffled } from '../systems/outfits';
import { onHead } from '../systems/wardrobe';
import type { AppLanguage, AvatarCustomization, HomeThemeId, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import './closet.css';

const Fitting = lazy(() => import('../hero/Fitting'));
class Mirror extends Component<{ children: ReactNode; avatar: AvatarCustomization }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <HeroFace avatar={this.props.avatar} className="cl-flat" /> : this.props.children;
  }
}
const icon = (id: Shelf) => ({ hat: '🎩', face: '🕶️', outfit: '🥋', jacket: '👕', legs: '👖', back: '🎒', hand: '🎈', shoes: '🥾', hair: '💇', extra: '🏅', trail: '✨', ride: '🛹' })[id];
const order = Object.keys(parts);
/** One place to try, buy and change everything: what is seen in the mirror costs nothing until it is bought. */
export function Closet({ state, lang, onChange, onBuyHome, onTheme, onPickHero, onHome, onClose, start = 'hat' }: {
  state: SavedGameState;
  lang: AppLanguage;
  onChange: (f: (s: SavedGameState) => SavedGameState) => void;
  onBuyHome: (id: string) => void;
  onTheme: (id: HomeThemeId) => void;
  onPickHero: () => void;
  onHome: () => void;
  onClose: () => void;
  start?: Shelf | 'home';
}) {
  const t = translator(lang),
    avatar = state.narrative.avatar,
    w = purse(state),
    coins = state.pedagogical.coins;
  const [shelf, setShelf] = useState<Shelf | 'home'>(start);
  const [trying, setTrying] = useState<Garment | null>(null);
  const [news, setNews] = useState('');
  // The tailor's question: the outfit, and what was answered.
  const [ask, setAsk] = useState<{ id: string; pick: number | null } | null>(null);
  const [half, setHalf] = useState<string[]>([]);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const seen = trying ? dressWith(avatar, trying.wear) : avatar;
  // A haircut is chosen with the hat off.
  const mirror = shelf === 'hair' ? { ...seen, hat: 'none' as const, extra: onHead.includes(seen.extra) ? ('none' as const) : seen.extra } : seen;
  const list = closet.filter((g) => g.shelf === shelf);
  const go = (s: Shelf | 'home') => {
    AudioManager.playUiClick();
    setShelf(s);
    setTrying(null);
    setAsk(null);
    setNews('');
  };
  const setOf = (g: Garment | null) => outfits.find((o) => 'set_' + o.id === g?.id);
  function pick(g: Garment) {
    setAsk(null);
    setNews((have(g, w) && setOf(g)?.why[lang]) || '');
    if (have(g, w)) {
      AudioManager.playUiClick();
      setTrying(null);
      onChange((s) => ({ ...s, narrative: { ...s.narrative, customizedStyleOnce: true, avatar: dressWith(s.narrative.avatar, g.wear) } }));
      return;
    }
    AudioManager.playUiClick();
    setTrying(g);
  }
  function pay() {
    const cheap = !!trying && half.includes(trying.id);
    if (!trying || !buy(state, trying.id, cheap)) return;
    AudioManager.playSuccess();
    onChange((s) => buy(s, trying.id, cheap) ?? s);
    setAsk(null);
    setNews(t(`¡${trying.name.es}, para ti!`, `${trying.name.eu}, zuretzat!`, `${trying.name.en}: it is yours!`));
    setTrying(null);
  }
  function answer(i: number) {
    if (!ask || ask.pick !== null) return;
    if (i === 0) {
      AudioManager.playSuccess();
      setHalf((h) => [...h, ask.id]);
    } else AudioManager.playUiClick();
    setAsk({ ...ask, pick: i });
  }
  const why = trying && barred(trying, w);
  const quiz = ask && setOf(trying);
  const price = trying ? costs(trying, half.includes(trying.id)) : 0;
  const homes = SHOP_CATALOG.filter((s) => s.category === 'home');
  return (
    <dialog
      ref={ref}
      className="closet"
      data-testid="closet"
      aria-label={t('Vestidor', 'Aldagela', 'Dressing room')}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <header>
        <h2>{t('Vestidor', 'Aldagela', 'Dressing room')}</h2>
        <span className="cl-coins" aria-label={`${coins} ${t('monedas', 'txanpon', 'coins')}`}>
          <Coins size={20} /> {coins}
        </span>
        <button aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={onClose} data-testid="closet-close">
          <X size={24} />
        </button>
      </header>
      <div className="cl-room">
        <Mirror avatar={mirror}>
          <Suspense fallback={null}>
            <Fitting avatar={mirror} shelf={shelf} />
          </Suspense>
        </Mirror>
        <button className="cl-who" onClick={onPickHero} data-testid="closet-hero">
          <Users size={18} /> {state.narrative.playerName ?? t('Personaje', 'Pertsonaia', 'Character')}
        </button>
      </div>
      <div className="cl-side">
        <nav aria-label={t('Secciones', 'Atalak', 'Sections')}>
          {shelves.map((s) => (
            <button key={s.id} aria-pressed={s.id === shelf} onClick={(e) => (go(s.id), e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }))} data-testid={'shelf-' + s.id}>
              <span aria-hidden="true">{icon(s.id)}</span>
              {s.name[lang]}
            </button>
          ))}
          <button aria-pressed={shelf === 'home'} onClick={() => go('home')} data-testid="shelf-home">
            <span aria-hidden="true"><Home size={24} /></span>
            {t('Casa', 'Etxea', 'Home')}
          </button>
        </nav>
        <div className="cl-list">
          {quiz ? (
            <section className="cl-ask" data-testid="closet-ask">
              <h3><Scissors size={22} /> {t('El reto del sastre', 'Jostunaren erronka', 'The tailor’s challenge')}</h3>
              <p>{quiz.ask[lang]}</p>
              {shuffled(quiz).map((i) => (
                <button key={i} onClick={() => answer(i)} disabled={ask.pick !== null && i !== 0 && i !== ask.pick} className={ask.pick === null ? '' : i === 0 ? 'right' : i === ask.pick ? 'wrong' : ''} data-testid={'ask-' + i}>
                  {quiz.options[i][lang]} {ask.pick !== null && i === 0 && <Check size={22} />}
                </button>
              ))}
              {ask.pick !== null && (
                <div role="status" ref={(el) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}>
                  <b>{ask.pick === 0 ? t('¡Eso es! Te lo llevas a mitad de precio.', 'Hori da! Prezio erdian eramango duzu.', 'That’s it! It is half price for you.') : t('Esta vez no. Pruébatelo otra vez y podrás volver a intentarlo.', 'Oraingoan ez. Probatu berriro jantzia eta beste aukera bat izango duzu.', 'Not this time. Try the outfit on again for another go.')}</b>
                  <p>{quiz.why[lang]}</p>
                </div>
              )}
            </section>
          ) : shelf === 'home' ? (
            <>
              <div className="cl-paints">
                {(Object.keys(HOME_THEME_CATALOG) as HomeThemeId[]).map((id) => (
                  <button key={id} aria-pressed={state.narrative.homeTheme === id} onClick={() => onTheme(id)}>
                    <i style={{ background: `linear-gradient(135deg, ${HOME_THEME_CATALOG[id].rugColor} 50%, ${HOME_THEME_CATALOG[id].sofaColor} 50%)` }} />
                    {getLocalizedHomeThemeName(id, lang)}
                  </button>
                ))}
              </div>
              {homes.map((h) => {
                const mine = state.pedagogical.ownedShopIds.includes(h.id),
                  shut = (h.requiredTreasures ?? 0) > w.treasures || (h.requiredQuests ?? 0) > w.quests;
                return (
                  <article key={h.id} className="cl-home">
                    <i style={{ background: h.accentColor }} />
                    <div>
                      <b>{h.name[lang]}</b>
                      <p>{h.description[lang]}</p>
                    </div>
                    {mine ? (
                      <button onClick={onHome}>
                        <Check size={18} /> {t('Verlo', 'Ikusi', 'See it')}
                      </button>
                    ) : (
                      <button disabled={shut || coins < h.price} onClick={() => onBuyHome(h.id)}>
                        {shut ? <Lock size={16} /> : <Coins size={18} />} {shut ? (h.requiredTreasures ? t(`${h.requiredTreasures} tesoros`, `${h.requiredTreasures} altxor`, `${h.requiredTreasures} treasures`) : t('Misiones', 'Misioak', 'Missions')) : h.price}
                      </button>
                    )}
                  </article>
                );
              })}
            </>
          ) : (
            <>
              {(shelf === 'jacket' ? (['jacketColor', 'scarfColor'] as const) : shelf === 'legs' ? (['legs'] as const) : shelf === 'hair' ? (['hairColor'] as const) : []).map((key) => (
                <div key={key} className="cl-paints" role="group" aria-label={key === 'jacketColor' ? t('Color de la ropa', 'Arroparen kolorea', 'Clothes colour') : key === 'legs' ? t('Color del pantalón o la falda', 'Praken edo gonaren kolorea', 'Trousers or skirt colour') : key === 'scarfColor' ? t('Segundo color', 'Bigarren kolorea', 'Second colour') : t('Color del pelo', 'Ilearen kolorea', 'Hair colour')}>
                  <small>{key === 'jacketColor' ? t('Ropa', 'Arropa', 'Clothes') : key === 'scarfColor' ? t('Detalles', 'Xehetasunak', 'Details') : t('Color', 'Kolorea', 'Colour')}</small>
                  {colours[key].map((c) => (
                    <button key={c.color} className="dot" aria-pressed={(avatar[key] || (key === 'legs' ? colours.legs[0].color : '')) === c.color} aria-label={c.name[lang]} title={c.name[lang]} onClick={() => pick({ id: 'colour', shelf: 'jacket', name: c.name, wear: { [key]: c.color } })}>
                      <i style={{ background: c.color }} />
                    </button>
                  ))}
                </div>
              ))}
              {[...new Set(list.map((g) => g.part))].sort((a, b) => order.indexOf(a!) - order.indexOf(b!)).map((part) => (
                <Fragment key={part ?? 'all'}>
                  {part && <h3 className="cl-part">{parts[part][lang]}</h3>}
                  <div className={shelf === 'outfit' ? 'cl-grid tall' : 'cl-grid'}>
                    {list.filter((g) => g.part === part).map((g) => {
                      const mine = have(g, w),
                        on = mine && wearing(g, avatar);
                      return (
                        <button key={g.id} aria-pressed={trying ? trying.id === g.id : on} className={mine ? 'mine' : ''} onClick={() => pick(g)} data-testid={g.id}>
                          {g.swatch ? <i style={{ background: g.swatch }} /> : <img src={`/wear/${g.id}.webp`} alt="" loading="lazy" width={96} height={96} />}
                          <span>{g.name[lang]}</span>
                          {on && !trying ? (
                            <em className="on"><Check size={15} /></em>
                          ) : !mine ? (
                            <em>{barred(g, w) ? <Lock size={13} /> : <><Coins size={14} /> {g.price}</>}</em>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </Fragment>
              ))}
            </>
          )}
        </div>
        <footer aria-live="polite">
          {trying ? (
            <>
              <div>
                <b>{trying.name[lang]}</b>
                <small>{why ? why[lang] : coins < price ? t(`Te faltan ${price - coins} monedas. Se ganan aprendiendo.`, `${price - coins} txanpon falta zaizkizu. Ikasiz irabazten dira.`, `You need ${price - coins} more coins. You earn them by learning.`) : t('Te lo estás probando', 'Probatzen ari zara', 'You are trying it on')}</small>
              </div>
              {setOf(trying) && !half.includes(trying.id) && !ask && (
                <button className="cl-dare" onClick={() => (AudioManager.playUiClick(), setAsk({ id: trying.id, pick: null }))} data-testid="closet-dare">
                  <Scissors size={19} /> {t('Reto: a mitad', 'Erronka: erdian', 'Quiz: half price')}
                </button>
              )}
              {!why && coins >= price ? (
                <button className="cl-buy" onClick={pay} data-testid="closet-buy">
                  {t('Comprar', 'Erosi', 'Buy')} <Coins size={19} /> {price}
                </button>
              ) : (
                <button className="cl-back" onClick={() => (AudioManager.playUiClick(), setTrying(null))}>{t('Quitar', 'Kendu', 'Take off')}</button>
              )}
            </>
          ) : (
            <p>{news || t('Toca algo para probártelo.', 'Ukitu zerbait probatzeko.', 'Tap something to try it on.')}</p>
          )}
        </footer>
      </div>
    </dialog>
  );
}
