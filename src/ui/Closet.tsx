import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Coins, Home, Lock, Users, X } from 'lucide-react';
import { HeroFace } from '../hero/HeroFace';
import { AudioManager } from '../systems/AudioManager';
import { barred, buy, closet, colours, dressWith, have, purse, shelves, wearing, type Garment, type Shelf } from '../systems/closet';
import { getLocalizedHomeThemeName, HOME_THEME_CATALOG, SHOP_CATALOG } from '../systems/InventorySystem';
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
const icon = (id: Shelf) => ({ hat: '🎩', face: '🕶️', jacket: '👕', back: '🎒', hand: '🎈', shoes: '🥾', hair: '💇', extra: '🏅', trail: '✨', ride: '🛹' })[id];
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
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const seen = trying ? dressWith(avatar, trying.wear) : avatar;
  const list = closet.filter((g) => g.shelf === shelf);
  const go = (s: Shelf | 'home') => {
    AudioManager.playUiClick();
    setShelf(s);
    setTrying(null);
    setNews('');
  };
  function pick(g: Garment) {
    setNews('');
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
    if (!trying || !buy(state, trying.id)) return;
    AudioManager.playSuccess();
    onChange((s) => buy(s, trying.id) ?? s);
    setNews(t(`¡${trying.name.es}, para ti!`, `${trying.name.eu}, zuretzat!`, `${trying.name.en}: it is yours!`));
    setTrying(null);
  }
  const why = trying && barred(trying, w);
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
        <Mirror avatar={seen}>
          <Suspense fallback={null}>
            <Fitting avatar={seen} shelf={shelf} />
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
          {shelf === 'home' ? (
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
              {(shelf === 'jacket' ? (['jacketColor', 'scarfColor'] as const) : shelf === 'hair' ? (['hairColor'] as const) : []).map((key) => (
                <div key={key} className="cl-paints" role="group" aria-label={key === 'jacketColor' ? t('Color de la ropa', 'Arroparen kolorea', 'Clothes colour') : key === 'scarfColor' ? t('Color del pañuelo', 'Zapiaren kolorea', 'Scarf colour') : t('Color del pelo', 'Ilearen kolorea', 'Hair colour')}>
                  <small>{key === 'jacketColor' ? t('Ropa', 'Arropa', 'Clothes') : key === 'scarfColor' ? t('Pañuelo', 'Zapia', 'Scarf') : t('Color', 'Kolorea', 'Colour')}</small>
                  {colours[key].map((c) => (
                    <button key={c.color} className="dot" aria-pressed={avatar[key] === c.color} aria-label={c.name[lang]} title={c.name[lang]} onClick={() => pick({ id: 'colour', shelf: 'jacket', name: c.name, wear: { [key]: c.color } })}>
                      <i style={{ background: c.color }} />
                    </button>
                  ))}
                </div>
              ))}
              <div className="cl-grid">
                {list.map((g) => {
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
            </>
          )}
        </div>
        <footer aria-live="polite">
          {trying ? (
            <>
              <div>
                <b>{trying.name[lang]}</b>
                <small>{why ? why[lang] : coins < trying.price! ? t(`Te faltan ${trying.price! - coins} monedas. Se ganan aprendiendo.`, `${trying.price! - coins} txanpon falta zaizkizu. Ikasiz irabazten dira.`, `You need ${trying.price! - coins} more coins. You earn them by learning.`) : t('Te lo estás probando', 'Probatzen ari zara', 'You are trying it on')}</small>
              </div>
              {!why && coins >= trying.price! ? (
                <button className="cl-buy" onClick={pay} data-testid="closet-buy">
                  {t('Comprar', 'Erosi', 'Buy')} <Coins size={19} /> {trying.price}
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
