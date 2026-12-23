import { SizeDialog } from './DesignTools';
import { QuickLook } from './QuickLook';
import { studioCopy } from '../i18n/studio';
import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Layers,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Globe2,
  Heart,
  Moon,
  Plus,
  Search,
  Smile,
  Sun,
  X,
  SlidersHorizontal,
  Sparkles,
  Scissors,
} from 'lucide-react';
import type { Language, StudioTheme, ProjectDocument, StoredProjectMeta } from '../types/document';
import {
  TEMPLATE_CATEGORIES,
  TEMPLATES_CATALOG,
  type TemplateDefinition,
  type TemplateCategory,
} from '../templates/templatesCatalog';
import { TemplateThumb } from './TemplateThumb';

interface WelcomeScreenProps {
  lang: Language;
  theme: StudioTheme;
  onChangeLang: (l: Language) => void;
  onChangeTheme: (th: StudioTheme) => void;
  savedProjects: StoredProjectMeta[];
  onCreateBlank: (width: number, height: number, color: string) => void;
  onOpenProject: (id: string) => void;
  onStartFreeDraw: () => void;
  onStartWorkshop: (w: 'tree' | 'snowman' | 'snowglobe' | 'surprise' | 'crafts') => void;
  onStartPhotoCard: () => void;
  onOpenProjects: () => void;
  onSelectTemplate: (tpl: TemplateDefinition, kids?: boolean, design?: ProjectDocument) => void;
  onExit: () => void;
}

const labels = {
  es: {
    brand: 'Taller de Postales',
    exit: 'Galería 3D',
    home: 'Inicio',
    templates: 'Plantillas',
    workshops: 'Talleres',
    favorites: 'Favoritas',
    projects: 'Mis postales',
    headline: 'Crea postales mágicas del',
    holiday: 'Valle y Gabon',
    intro: 'Diseña con tus fotos 3D del valle, stickers de Gureworld, Olentzero, música y efectos animados.',
    create: 'Crear desde cero',
    kids: 'Modo peques',
    gallery: 'Postales del Valle y Gabon',
    tools: ['Con tu foto', 'Dibujo libre', 'Decora el árbol', 'Bola de nieve', 'Regalo sorpresa', 'Muñeco de nieve'],
    search: 'Buscar plantillas',
    all: 'Todas',
    more: 'Más estilos',
    favorite: 'Favorita',
    noResults: 'No hay plantillas para esta búsqueda.',
    empty: 'Pulsa el corazón de una plantilla para guardarla aquí.',
    reset: 'Ver todas las plantillas',
    theme: 'Cambiar tema',
    language: 'Idioma',
    clear: 'Borrar búsqueda',
    easy: 'Elige una postal para pintar y añadir pegatinas del Valle.',
    filters: ['Valle Gureworld', 'Euskal Gabonak', 'Con foto', 'Elegantes', 'Infantiles', 'Belén y Reyes', 'Acuarela'],
  },
  eu: {
    brand: 'Postalen Tailerra',
    exit: '3D Galeria',
    home: 'Hasiera',
    templates: 'Txantiloiak',
    workshops: 'Tailerrak',
    favorites: 'Gogokoak',
    projects: 'Nire postalak',
    headline: 'Sortu postal magikoak',
    holiday: 'Haranetik',
    intro: 'Diseinatu zure 3D argazkiekin, Gureworld eranskailuekin, Olentzerorekin, musikarekin eta animazioekin.',
    create: 'Hutsetik hasi',
    kids: 'Haurrentzat',
    gallery: 'Haraneko eta Gabonetako txantiloiak',
    tools: ['Argazkiarekin', 'Marraztu libreki', 'Apaindu zuhaitza', 'Elur-bola', 'Opari sorpresa', 'Elur-panpina'],
    search: 'Bilatu txantiloiak',
    all: 'Guztiak',
    more: 'Estilo gehiago',
    favorite: 'Gogokoa',
    noResults: 'Ez dago emaitzarik.',
    empty: 'Sakatu bihotza txantiloia hemen gordetzeko.',
    reset: 'Ikusi txantiloi guztiak',
    theme: 'Aldatu gaia',
    language: 'Hizkuntza',
    clear: 'Garbitu bilaketa',
    easy: 'Aukeratu postal bat margotzeko eta Haraneko eranskailuak jartzeko.',
    filters: ['Gure Harana', 'Euskal Gabonak', 'Argazkiarekin', 'Dotoreak', 'Haurrentzat', 'Jaiotza eta Erregeak', 'Akuarela'],
  },
  en: {
    brand: 'Postcard Studio',
    exit: '3D Gallery',
    home: 'Home',
    templates: 'Templates',
    workshops: 'Workshops',
    favorites: 'Favorites',
    projects: 'My postcards',
    headline: 'Craft animated postcards from',
    holiday: 'Our Valley',
    intro: 'Design with your 3D valley photos, Gureworld stickers, Basque Gabon art, music, and magical animations.',
    create: 'Start from scratch',
    kids: 'Kids mode',
    gallery: 'Valley & Gabon Templates',
    tools: ['Photo card', 'Free drawing', 'Decorate a tree', 'Snow globe', 'Surprise gift', 'Snowman'],
    search: 'Search templates',
    all: 'All',
    more: 'More styles',
    favorite: 'Favorite',
    noResults: 'No matching templates.',
    empty: 'Tap the heart on a template to save it here.',
    reset: 'View all templates',
    theme: 'Switch theme',
    language: 'Language',
    clear: 'Clear search',
    easy: 'Pick a card to paint and decorate with Valley stickers.',
    filters: ['Gureworld Valley', 'Basque Gabon', 'Photo', 'Elegant', 'Playful', 'Nativity & Kings', 'Watercolor'],
  },
};

const mainCategories: TemplateCategory[] = [
  'valle',
  'vasca',
  'fotografica',
  'elegante',
  'divertida',
  'belen',
  'acuarela',
];
const moreCategories = TEMPLATE_CATEGORIES.filter((c) => !mainCategories.includes(c.id));
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
type Page = 'home' | 'templates' | 'workshops' | 'favorites' | 'kids';

export function WelcomeScreen({
  lang,
  theme,
  onChangeLang,
  onChangeTheme,
  savedProjects,
  onCreateBlank,
  onOpenProject,
  onStartFreeDraw,
  onStartWorkshop,
  onStartPhotoCard,
  onOpenProjects,
  onSelectTemplate,
  onExit,
}: WelcomeScreenProps) {
  const t = labels[lang];
  const l = studioCopy[lang];
  const rootRef = useRef<HTMLDivElement>(null);
  const [quick, setQuick] = useState<TemplateDefinition>();
  const [creating, setCreating] = useState(false);
  const [page, setPage] = useState<Page>('home');
  const [category, setCategory] = useState<TemplateCategory | 'all' | 'album'>('all');
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('gureworld_postal_favorites') || '[]');
      if (Array.isArray(ids)) return ids;
    } catch {
      /* Local storage may be unavailable. */
    }
    return [];
  });

  function navigate(next: Page) {
    setPage(next);
    setQuery('');
    setCategory('all');
    rootRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleFavorite(id: string) {
    const ids = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(ids);
    try {
      localStorage.setItem('gureworld_postal_favorites', JSON.stringify(ids));
    } catch {
      /* Keep in memory. */
    }
  }

  const kids = page === 'kids';
  const workshop = page === 'workshops';
  const actions = [
    onStartPhotoCard,
    onStartFreeDraw,
    () => onStartWorkshop('tree'),
    () => onStartWorkshop('snowglobe'),
    () => onStartWorkshop('surprise'),
    () => onStartWorkshop('snowman'),
  ];
  const keywords = normalize(query.trim()).split(/\s+/);
  const matches = TEMPLATES_CATALOG.filter((tpl) => {
    if (kids && tpl.category === 'fotografica') return false;
    if (page === 'favorites' && !favorites.includes(tpl.id)) return false;
    if (category === 'album' ? !tpl.hasInside : category !== 'all' && tpl.category !== category) return false;
    const cat = TEMPLATE_CATEGORIES.find((c) => c.id === tpl.category)!;
    const haystack = normalize(
      [
        tpl.name,
        tpl.nameEu,
        tpl.nameEn,
        tpl.categoryLabel,
        cat.es,
        cat.eu,
        cat.en,
        tpl.hasInside ? l.albums : '',
        t.filters[mainCategories.indexOf(tpl.category)],
        tpl.id.replaceAll('_', ' '),
      ].join(' ')
    );
    return keywords.every((k) => haystack.includes(k));
  });
  if (kids) {
    matches.sort(
      (a, b) =>
        Number(b.category === 'valle' || b.category === 'divertida') -
        Number(a.category === 'valle' || a.category === 'divertida')
    );
  }
  const other = moreCategories.find((c) => c.id === category);

  return (
    <div ref={rootRef} className="welcome h-full overflow-y-auto" lang={lang}>
      <header className="home-header">
        <div className="home-shell home-head">
          <button type="button" className="home-logo" onClick={() => navigate('home')}>
            <img src="/postals/mark.svg" alt="" width="38" height="38" />
            {t.brand}
          </button>
          <nav aria-label={t.brand}>
            {(['home', 'templates', 'workshops', 'favorites'] as const).map((item) => (
              <button
                type="button"
                key={item}
                aria-current={page === item ? 'page' : undefined}
                onClick={() => navigate(item)}
              >
                {item === 'favorites' && <Heart size={16} />}
                {t[item]}
              </button>
            ))}
          </nav>
          <div className="home-options">
            <label className="home-select language">
              <Globe2 size={17} />
              {lang.toUpperCase()}
              <ChevronDown size={14} />
              <select
                aria-label={t.language}
                value={lang}
                onChange={(e) => onChangeLang(e.target.value as Language)}
              >
                <option value="es">Español</option>
                <option value="eu">Euskara</option>
                <option value="en">English</option>
              </select>
            </label>
            <button
              type="button"
              aria-label={t.theme}
              title={t.theme}
              onClick={() => onChangeTheme(theme === 'magic' ? 'elegant' : 'magic')}
            >
              {theme === 'magic' ? <Moon size={19} /> : <Sun size={19} />}
            </button>
            <button
              type="button"
              className="home-projects"
              onClick={onOpenProjects}
              aria-label={t.projects}
              title={t.projects}
            >
              <FolderOpen size={19} />
              <span>{t.projects}</span>
              {!!savedProjects.length && <b>{savedProjects.length}</b>}
            </button>
            <button
              type="button"
              className="postal-back-btn"
              data-testid="postal-exit-gallery"
              onClick={onExit}
              aria-label={t.exit}
            >
              <ArrowLeft size={16} />
              <span>{t.exit}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="home-shell">
        {page !== 'home' && !workshop && (
          <button type="button" className="new-design" onClick={() => setCreating(true)}>
            <Plus size={18} />
            {l.create}
          </button>
        )}
        {page === 'home' && (
          <section className="winter-banner">
            <div className="snowfall" aria-hidden="true" />
            <h1>
              {t.headline}
              <br />
              <em>{t.holiday}</em>
            </h1>
            <p>{t.intro}</p>
            <div className="banner-actions">
              <button type="button" onClick={() => setCreating(true)}>
                <Plus size={21} strokeWidth={2.5} />
                {t.create}
              </button>
              <button type="button" onClick={() => navigate('kids')}>
                <Smile size={20} />
                {t.kids}
              </button>
            </div>
          </section>
        )}

        {workshop && <h1 className="home-title">{t.workshops}</h1>}
        {(page === 'home' || workshop) && (
          <section className={workshop ? 'activity-list expanded' : 'activity-list'} aria-label={t.workshops}>
            {actions.map((action, i) => (
              <button type="button" key={i} onClick={action}>
                <span
                  className="activity-art"
                  style={{ backgroundPosition: `${(i % 3) * 50}% ${i < 3 ? 0 : 100}%` }}
                />
                {t.tools[i]}
                <ChevronRight size={16} />
              </button>
            ))}
            {workshop && (
              <>
                <button type="button" onClick={() => onStartWorkshop('crafts')}>
                  <Scissors />
                  {TEMPLATE_CATEGORIES.find((c) => c.id === 'manualidades')![lang]}
                  <ChevronRight />
                </button>
                <button type="button" onClick={() => navigate('kids')}>
                  <Smile />
                  {t.kids}
                  <ChevronRight />
                </button>
                <button type="button" onClick={() => setCreating(true)}>
                  <Plus />
                  {t.create}
                  <ChevronRight />
                </button>
              </>
            )}
          </section>
        )}

        {page === 'home' && savedProjects.length > 0 && (
          <section className="recent-section">
            <div className="gallery-heading">
              <h2 className="home-title">{l.recent}</h2>
              <button type="button" onClick={onOpenProjects}>
                {l.more}
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="recent-row">
              {savedProjects.slice(0, 6).map((project) => (
                <button type="button" key={project.id} onClick={() => onOpenProject(project.id)}>
                  {project.thumbnailDataUrl ? <img alt="" src={project.thumbnailDataUrl} /> : <FolderOpen />}
                  <span>
                    <strong>{project.name || l.create}</strong>
                    <small>
                      {new Date(project.updatedAt).toLocaleDateString(lang, { day: 'numeric', month: 'short' })} ·{' '}
                      {project.pageCount} {project.pageCount === 1 ? l.page : l.pages}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="home-gallery">
          <div className="gallery-heading">
            <h2 className="home-title">{page === 'favorites' ? t.favorites : kids ? t.kids : t.gallery}</h2>
            <label className="home-search">
              <Search size={18} />
              <input
                ref={search}
                type="search"
                placeholder={t.search}
                aria-label={t.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  aria-label={t.clear}
                  onClick={() => {
                    setQuery('');
                    search.current?.focus();
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </label>
          </div>
          {kids && (
            <p className="kids-help">
              <Sparkles size={18} />
              {t.easy}
            </p>
          )}
          <div className="home-filters">
            <button type="button" onClick={() => setCategory('all')} aria-pressed={category === 'all'}>
              {t.all}
            </button>
            {!kids && (
              <button
                type="button"
                className="album-btn"
                onClick={() => setCategory('album')}
                aria-pressed={category === 'album'}
              >
                <Layers size={15} />
                {l.filters[2]}
              </button>
            )}
            {mainCategories.map(
              (cat, i) =>
                !(kids && cat === 'fotografica') && (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCategory(cat)}
                    aria-pressed={category === cat}
                  >
                    {t.filters[i]}
                  </button>
                )
            )}
            <label className="home-select" data-selected={!!other}>
              <SlidersHorizontal size={15} />
              {other?.[lang] || t.more}
              <ChevronDown size={15} />
              <select
                value={other?.id || ''}
                aria-label={t.more}
                onChange={(e) => setCategory((e.target.value as TemplateCategory) || 'all')}
              >
                <option value="">{t.all}</option>
                {moreCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c[lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="card-library">
            {matches.map((tpl) => {
              const name = lang === 'eu' ? tpl.nameEu : lang === 'en' ? tpl.nameEn : tpl.name;
              const favorite = favorites.includes(tpl.id);
              return (
                <article key={tpl.id} data-template-id={tpl.id}>
                  <button type="button" className="choose-card" onClick={() => onSelectTemplate(tpl, kids)}>
                    <span className="card-print" style={{ backgroundColor: tpl.previewBg }}>
                      <TemplateThumb template={tpl} lang={lang} width={640} height={480} />
                    </span>
                    <span className="card-name">{name}</span>
                    {tpl.hasInside && (
                      <span className="inside-badge">
                        <Layers size={13} />2 {l.pages.toLowerCase()}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="card-peek"
                    title={l.quick}
                    aria-label={l.quick + ' · ' + name}
                    onClick={() => setQuick(tpl)}
                  >
                    <Eye size={16} />
                    <span>{l.quick}</span>
                  </button>
                  <button
                    type="button"
                    className="save-heart"
                    onClick={() => toggleFavorite(tpl.id)}
                    aria-pressed={favorite}
                    aria-label={`${t.favorite} · ${name}`}
                  >
                    <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
                  </button>
                </article>
              );
            })}
          </div>
          {!matches.length && (
            <div className="gallery-empty" role="status">
              {page === 'favorites' && !favorites.length ? t.empty : t.noResults}
              <button type="button" onClick={() => navigate(kids ? 'kids' : 'templates')}>
                {t.reset}
              </button>
            </div>
          )}
        </section>
      </main>
      {creating && <SizeDialog lang={lang} onClose={() => setCreating(false)} onApply={onCreateBlank} />}
      {quick && (
        <QuickLook
          template={quick}
          lang={lang}
          onClose={() => setQuick(undefined)}
          onEdit={(design) => onSelectTemplate(quick, kids, design)}
        />
      )}
    </div>
  );
}
