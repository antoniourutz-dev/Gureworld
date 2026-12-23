import { SVG_EXPANSION_ASSETS } from './svgExpansionPack';
import { ACCESSORIES_AND_PROPS_ASSETS } from './accessoriesPack';
import { GUREWORLD_VALLEY_ASSETS } from './gureworldPack';

export type AssetCategory =
  | 'trees'
  | 'ornaments'
  | 'accessories'
  | 'stars'
  | 'garlands'
  | 'gifts'
  | 'candles'
  | 'bells'
  | 'bows'
  | 'snowflakes'
  | 'snowmen'
  | 'reindeer'
  | 'elves'
  | 'santa'
  | 'basque'
  | 'nativity'
  | 'landscapes'
  | 'houses'
  | 'animals'
  | 'sleighs'
  | 'sweets'
  | 'frames'
  | 'elegant'
  | 'stamps'
  | 'crafts';

export type CharacterArtStyle =
  | 'storybook'
  | 'belen'
  | 'cartoon'
  | 'kawaii'
  | 'watercolor'
  | 'nordic'
  | 'craft';

export interface CharacterStyleGroupMeta {
  id: CharacterArtStyle;
  es: string;
  eu: string;
  en: string;
  shortEs: string;
  shortEu: string;
  shortEn: string;
  subtitleEs: string;
  subtitleEu: string;
  subtitleEn: string;
  tileBg: string;
  tileBorder: string;
  tileTextLight: boolean;
}

export const CHARACTER_STYLE_GROUPS: CharacterStyleGroupMeta[] = [
  {
    id: 'storybook',
    es: 'Cuento clásico',
    eu: 'Ipuin klasikoa',
    en: 'Classic Storybook',
    shortEs: 'Cuento',
    shortEu: 'Ipuina',
    shortEn: 'Storybook',
    subtitleEs: 'Gouache cálido de álbum ilustrado',
    subtitleEu: 'Ipuin-liburuko gouache beroa',
    subtitleEn: 'Warm illustrated gouache',
    tileBg: '#102B22',
    tileBorder: 'rgba(223,192,117,0.38)',
    tileTextLight: true,
  },
  {
    id: 'belen',
    es: 'Belén y Reyes Magos',
    eu: 'Jaiotza eta Erregeak',
    en: 'Nativity & Wise Men',
    shortEs: 'Belén',
    shortEu: 'Jaiotza',
    shortEn: 'Nativity',
    subtitleEs: 'Portal, Sagrada Familia y los Reyes de Oriente',
    subtitleEu: 'Estalpea, Familia Santua eta Errege Magoak',
    subtitleEn: 'Holy Family, shepherds & Three Kings',
    tileBg: '#162442',
    tileBorder: 'rgba(232,197,107,0.45)',
    tileTextLight: true,
  },
  {
    id: 'cartoon',
    es: 'Cartoon infantil',
    eu: 'Marrazki bizidunak',
    en: 'Kids Cartoon',
    shortEs: 'Cartoon',
    shortEu: 'Cartoon',
    shortEn: 'Cartoon',
    subtitleEs: 'Dibujos animados alegres para peques',
    subtitleEu: 'Txikientzako marrazki alaiak',
    subtitleEn: 'Playful 2D cartoon fun for kids',
    tileBg: '#1C3F59',
    tileBorder: 'rgba(130,218,240,0.42)',
    tileTextLight: true,
  },
  {
    id: 'watercolor',
    es: 'Acuarela artística',
    eu: 'Akuarela artistikoa',
    en: 'Artistic Watercolor',
    shortEs: 'Acuarela',
    shortEu: 'Akuarela',
    shortEn: 'Watercolor',
    subtitleEs: 'Tinta sepia y veladuras luminosas',
    subtitleEu: 'Sepia tinta eta akuarela argitsua',
    subtitleEn: 'Luminous washes & fine ink',
    tileBg: '#FAF5EB',
    tileBorder: 'rgba(181,148,88,0.45)',
    tileTextLight: false,
  },
  {
    id: 'kawaii',
    es: 'Kawaii ilustrado',
    eu: 'Kawaii ilustratua',
    en: 'Illustrated Kawaii',
    shortEs: 'Kawaii',
    shortEu: 'Kawaii',
    shortEn: 'Kawaii',
    subtitleEs: 'Dulce, expresivo y entrañable',
    subtitleEu: 'Goxoa, alaia eta adierazkorra',
    subtitleEn: 'Sweet, joyful & expressive',
    tileBg: '#251C38',
    tileBorder: 'rgba(240,188,208,0.38)',
    tileTextLight: true,
  },
  {
    id: 'nordic',
    es: 'Nórdico folk',
    eu: 'Iparraldeko folk',
    en: 'Nordic Folk',
    shortEs: 'Nórdico',
    shortEu: 'Iparraldea',
    shortEn: 'Nordic',
    subtitleEs: 'Grabado escandinavo y motivos de invierno',
    subtitleEu: 'Eskandinaviar grabatua eta neguko motiboak',
    subtitleEn: 'Scandinavian folk winter motifs',
    tileBg: '#17323B',
    tileBorder: 'rgba(174,210,206,0.36)',
    tileTextLight: true,
  },
  {
    id: 'craft',
    es: 'Artesanal',
    eu: 'Eskuz egina',
    en: 'Handcrafted',
    shortEs: 'Artesanal',
    shortEu: 'Eskulana',
    shortEn: 'Craft',
    subtitleEs: 'Madera pintada, fieltro y taller',
    subtitleEu: 'Egur margotua, feltroa eta tailerra',
    subtitleEn: 'Painted wood, felt & workshop',
    tileBg: '#F3ECE0',
    tileBorder: 'rgba(176,136,84,0.42)',
    tileTextLight: false,
  },
];

export interface SvgAssetManifestEntry {
  id: string;
  name: string;
  nameEu: string;
  nameEn: string;
  category: AssetCategory;
  isCharacter?: boolean;
  artStyle?: CharacterArtStyle;
  darkPreview?: boolean;
  hasFaceSlot?: boolean;
  faceSlot?: { cx: number; cy: number; r: number }; // In 0..200 viewBox coords
  tags: string[];
  style: 'classic' | 'nordic' | 'basque' | 'playful' | 'elegant' | 'craft';
  format: 'svg';
  imageUrl?: string;
  author: string;
  license: string;
  defaultColors: Record<string, string>;
  viewBox: string;
  renderSvg: (colors: Record<string, string>) => string;
}

export const SVG_ASSET_MANIFEST: SvgAssetManifestEntry[] = [
  ...GUREWORLD_VALLEY_ASSETS,
  // ================= DELUXE PROPS & DRESS-UP ACCESSORIES =================
  ...ACCESSORIES_AND_PROPS_ASSETS,

  // ================= TREES =================
  {
    id: 'tree_classic_fir',
    name: 'Abeto clásico nevado',
    nameEu: 'Izei klasiko elurtua',
    nameEn: 'Classic snowy fir',
    category: 'trees',
    tags: ['arbol', 'abeto', 'navidad', 'nieve', 'zuhaitza'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#16523B', secondary: '#0E3828', trunk: '#6B3E26', star: '#E8C56B', snow: '#F7FAFC' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <defs>
          <linearGradient id="tcf_bough" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="${c.secondary}" />
          </linearGradient>
          <radialGradient id="tcf_star_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.95" />
            <stop offset="55%" stop-color="${c.star}" stop-opacity="0.38" />
            <stop offset="100%" stop-color="${c.star}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="227" rx="54" ry="9" fill="rgba(7,20,16,0.28)" />
        <rect x="85" y="190" width="30" height="36" rx="5" fill="${c.trunk}" stroke="#3D2212" stroke-width="2" />
        <line x1="94" y1="194" x2="94" y2="222" stroke="#8C583A" stroke-width="2" opacity="0.55" />
        <path d="M100 30 L170 194 Q136 206 100 198 Q64 206 30 194 Z" fill="${c.secondary}" stroke="#0A271C" stroke-width="2" stroke-linejoin="round" />
        <path d="M100 28 L158 156 Q130 168 100 160 Q70 168 42 156 Z" fill="url(#tcf_bough)" stroke="#0A271C" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M100 28 L144 116 Q122 126 100 120 Q78 126 56 116 Z" fill="${c.secondary}" stroke="#0A271C" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M100 26 L130 80 Q114 90 100 84 Q86 90 70 80 Z" fill="url(#tcf_bough)" stroke="#0A271C" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M100 27 L119 59 Q108 66 100 58 Q91 66 81 59 Z" fill="${c.snow}" stroke="#C7DCEB" stroke-width="1.2" />
        <path d="M68 104 Q84 115 100 107 Q116 115 132 104 L141 116 Q122 125 100 119 Q78 125 59 116 Z" fill="${c.snow}" stroke="#C7DCEB" stroke-width="1.2" />
        <path d="M50 147 Q75 161 100 151 Q125 161 150 147 L157 157 Q128 168 100 160 Q72 168 43 157 Z" fill="${c.snow}" stroke="#C7DCEB" stroke-width="1.2" />
        <circle cx="88" cy="96" r="4.4" fill="#F8D26A" /><circle cx="114" cy="100" r="4" fill="#D93848" />
        <circle cx="76" cy="138" r="4.6" fill="#D93848" /><circle cx="104" cy="136" r="4.2" fill="#F8D26A" /><circle cx="126" cy="142" r="4.6" fill="#F8D26A" />
        <circle cx="64" cy="178" r="5" fill="#F8D26A" /><circle cx="96" cy="176" r="5" fill="#D93848" /><circle cx="132" cy="180" r="4.8" fill="#E8C56B" />
        <circle cx="100" cy="22" r="24" fill="url(#tcf_star_glow)" />
        <polygon points="100,5 105,18 119,18 108,26 112,39 100,31 88,39 92,26 81,18 95,18" fill="${c.star}" stroke="#9C7220" stroke-width="1.2" />
      </svg>`,
  },
  {
    id: 'tree_nordic_gold',
    name: 'Abeto nórdico elegante',
    nameEu: 'Iparraldeko izei dotorea',
    nameEn: 'Nordic elegant fir',
    category: 'trees',
    tags: ['arbol', 'nordico', 'minimalista', 'dorado'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#1F513F', accent: '#DFC075', trunk: '#8C6239' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <defs>
          <linearGradient id="tng_left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2D6E56" />
            <stop offset="100%" stop-color="${c.primary}" />
          </linearGradient>
          <linearGradient id="tng_right" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#102C22" />
          </linearGradient>
          <linearGradient id="tng_gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#B08732" />
            <stop offset="50%" stop-color="#FBE6A4" />
            <stop offset="100%" stop-color="#B08732" />
          </linearGradient>
          <radialGradient id="tng_halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF6D6" stop-opacity="0.9" />
            <stop offset="60%" stop-color="${c.accent}" stop-opacity="0.3" />
            <stop offset="100%" stop-color="${c.accent}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="228" rx="44" ry="7" fill="rgba(8,22,18,0.25)" />
        <rect x="92" y="192" width="16" height="36" rx="4" fill="${c.trunk}" stroke="#593B1F" stroke-width="1.5" />
        <polygon points="100,28 164,196 100,196" fill="url(#tng_right)" />
        <polygon points="100,28 100,196 36,196" fill="url(#tng_left)" />
        <polygon points="100,28 164,196 36,196" fill="none" stroke="url(#tng_gold)" stroke-width="2" stroke-linejoin="round" />
        <path d="M77 90 Q100 104 123 90" stroke="url(#tng_gold)" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M62 128 Q100 146 138 128" stroke="url(#tng_gold)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M48 166 Q100 186 152 166" stroke="url(#tng_gold)" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <circle cx="88" cy="76" r="4.2" fill="#FBE5A2" stroke="#9B7322" stroke-width="1" />
        <circle cx="114" cy="108" r="4.4" fill="#FBE5A2" stroke="#9B7322" stroke-width="1" />
        <circle cx="78" cy="146" r="4.8" fill="#FBE5A2" stroke="#9B7322" stroke-width="1" />
        <circle cx="126" cy="152" r="4.5" fill="#FBE5A2" stroke="#9B7322" stroke-width="1" />
        <circle cx="100" cy="182" r="5.2" fill="#FBE5A2" stroke="#9B7322" stroke-width="1" />
        <circle cx="100" cy="22" r="22" fill="url(#tng_halo)" />
        <path d="M100 4 L104.5 17.5 L118 22 L104.5 26.5 L100 40 L95.5 26.5 L82 22 L95.5 17.5 Z" fill="url(#tng_gold)" stroke="#8F691E" stroke-width="1" />
      </svg>`,
  },
  {
    id: 'tree_bare_decorator',
    name: 'Abeto frondoso para decorar',
    nameEu: 'Apaintzeko izei hostotsua',
    nameEn: 'Lush decorator tree',
    category: 'trees',
    tags: ['arbol', 'decorar', 'taller'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#1A5E44', secondary: '#0E3B29', trunk: '#5C3317', pot: '#A6232C' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <defs>
          <linearGradient id="tbd_pot" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6F141B" />
            <stop offset="35%" stop-color="${c.pot}" />
            <stop offset="70%" stop-color="#D13B47" />
            <stop offset="100%" stop-color="#6E131A" />
          </linearGradient>
          <linearGradient id="tbd_foliage" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#277959" />
            <stop offset="55%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="${c.secondary}" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="242" rx="46" ry="7" fill="rgba(8,20,16,0.28)" />
        <path d="M70 204 L130 204 L121 242 L79 242 Z" fill="url(#tbd_pot)" stroke="#520F14" stroke-width="1.6" />
        <line x1="76" y1="222" x2="124" y2="222" stroke="#E8C56B" stroke-width="3" opacity="0.85" />
        <rect x="64" y="195" width="72" height="12" rx="5" fill="url(#tbd_pot)" stroke="#520F14" stroke-width="1.5" />
        <rect x="89" y="175" width="22" height="22" fill="${c.trunk}" stroke="#3A1E0C" stroke-width="1.5" />
        <path d="M100 16 C118 45 132 62 146 74 C133 77 125 76 119 74 C137 98 153 114 168 126 C151 131 137 130 129 127 C149 152 166 168 182 182 C137 195 63 195 18 182 C34 168 51 152 71 127 C63 130 49 131 32 126 C47 114 63 98 81 74 C75 76 67 77 54 74 C68 62 82 45 100 16 Z" fill="${c.secondary}" stroke="#092419" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M100 22 C114 46 126 60 137 70 C125 72 117 71 112 70 C128 92 142 108 155 120 C140 123 128 122 120 120 C138 144 152 160 166 174 C128 184 72 184 34 174 C48 160 62 144 80 120 C72 122 60 123 45 120 C58 108 72 92 88 70 C83 71 75 72 63 70 C74 60 86 46 100 22 Z" fill="url(#tbd_foliage)" />
        <path d="M72 72 Q100 84 128 72" stroke="#318A67" stroke-width="2" fill="none" opacity="0.5" />
        <path d="M52 122 Q100 138 148 122" stroke="#318A67" stroke-width="2" fill="none" opacity="0.45" />
        <path d="M40 170 Q100 186 160 170" stroke="#318A67" stroke-width="2" fill="none" opacity="0.4" />
      </svg>`,
  },

  // ================= ORNAMENTS & BAUBLES =================
  {
    id: 'bauble_red_gold',
    name: 'Bola navideña cereza',
    nameEu: 'Gabonetako bola gorria',
    nameEn: 'Cherry Christmas bauble',
    category: 'ornaments',
    tags: ['bola', 'adorno', 'rojo', 'dorado'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B91C2E', accent: '#DFC075', highlight: '#F8D7DA' },
    viewBox: '0 0 140 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160">
        <defs>
          <radialGradient id="brg_sphere" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#F25C69" />
            <stop offset="48%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#690B16" />
          </radialGradient>
          <linearGradient id="brg_gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9F7825" />
            <stop offset="50%" stop-color="#F7DF9C" />
            <stop offset="100%" stop-color="#9F7825" />
          </linearGradient>
        </defs>
        <path d="M70 6 C60 6 58 20 70 24 C82 20 80 6 70 6 Z" fill="none" stroke="url(#brg_gold)" stroke-width="4" />
        <rect x="55" y="21" width="30" height="17" rx="4" fill="url(#brg_gold)" stroke="#6B4D12" stroke-width="1.2" />
        <circle cx="70" cy="92" r="56" fill="url(#brg_sphere)" stroke="#520810" stroke-width="1.6" />
        <path d="M18 82 Q70 108 122 82" stroke="${c.accent}" stroke-width="5.5" fill="none" />
        <path d="M21 104 Q70 128 119 104" stroke="${c.accent}" stroke-width="3" fill="none" stroke-dasharray="6 6" />
        <circle cx="70" cy="95" r="5.5" fill="#FBE5A2" stroke="#8C6219" stroke-width="1.2" />
        <circle cx="44" cy="88" r="4.2" fill="#FBE5A2" />
        <circle cx="96" cy="88" r="4.2" fill="#FBE5A2" />
        <ellipse cx="47" cy="64" rx="13" ry="22" transform="rotate(-24 47 64)" fill="${c.highlight}" opacity="0.42" />
        <circle cx="38" cy="54" r="5" fill="#FFFFFF" opacity="0.72" />
      </svg>`,
  },
  {
    id: 'bauble_midnight_star',
    name: 'Bola azul noche estrellada',
    nameEu: 'Gau-urdineko izar bola',
    nameEn: 'Midnight starry bauble',
    category: 'ornaments',
    tags: ['bola', 'azul', 'estrellas', 'elegante'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#13294B', accent: '#E8C56B', highlight: '#8FB3E0' },
    viewBox: '0 0 140 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160">
        <defs>
          <radialGradient id="bms_sphere" cx="34%" cy="28%" r="70%">
            <stop offset="0%" stop-color="#305A94" />
            <stop offset="52%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#071124" />
          </radialGradient>
          <linearGradient id="bms_cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9A7222" />
            <stop offset="50%" stop-color="#FFF0B8" />
            <stop offset="100%" stop-color="#9A7222" />
          </linearGradient>
          <radialGradient id="bms_star_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.8" />
            <stop offset="100%" stop-color="${c.accent}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path d="M70 6 C60 6 58 20 70 24 C82 20 80 6 70 6 Z" fill="none" stroke="url(#bms_cap)" stroke-width="4" />
        <rect x="55" y="21" width="30" height="16" rx="4" fill="url(#bms_cap)" stroke="#6B4D12" stroke-width="1.2" />
        <circle cx="70" cy="92" r="56" fill="url(#bms_sphere)" stroke="#060E1C" stroke-width="1.6" />
        <circle cx="70" cy="92" r="46" fill="none" stroke="${c.accent}" stroke-width="1.2" stroke-dasharray="2 6" opacity="0.5" />
        <circle cx="70" cy="90" r="28" fill="url(#bms_star_glow)" />
        <path d="M70 55 L75.5 83 L103 89 L75.5 95 L70 123 L64.5 95 L37 89 L64.5 83 Z" fill="${c.accent}" stroke="#FFF8DC" stroke-width="0.9" />
        <circle cx="40" cy="68" r="3" fill="#FFF3C4" />
        <circle cx="101" cy="70" r="2.6" fill="#FFF3C4" />
        <circle cx="98" cy="116" r="3.2" fill="#FFF3C4" />
        <circle cx="44" cy="118" r="2.6" fill="#FFF3C4" />
        <ellipse cx="46" cy="64" rx="12" ry="20" transform="rotate(-24 46 64)" fill="${c.highlight}" opacity="0.28" />
        <circle cx="38" cy="54" r="4.5" fill="#FFFFFF" opacity="0.65" />
      </svg>`,
  },
  {
    id: 'bauble_gold_filigree',
    name: 'Bola dorada champán',
    nameEu: 'Urrezko xanpain bola',
    nameEn: 'Champagne gold bauble',
    category: 'ornaments',
    tags: ['bola', 'dorado', 'champan', 'lujo'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#C9A24D', secondary: '#8E6B23', highlight: '#FFF6DC' },
    viewBox: '0 0 140 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160">
        <defs>
          <radialGradient id="bgf_sphere" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#FFF2C2" />
            <stop offset="45%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#6F5013" />
          </radialGradient>
          <linearGradient id="bgf_cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6B4D12" />
            <stop offset="50%" stop-color="#F7DF9C" />
            <stop offset="100%" stop-color="#6B4D12" />
          </linearGradient>
        </defs>
        <path d="M70 6 C60 6 58 20 70 24 C82 20 80 6 70 6 Z" fill="none" stroke="url(#bgf_cap)" stroke-width="4" />
        <rect x="55" y="21" width="30" height="16" rx="4" fill="url(#bgf_cap)" stroke="#593E0D" stroke-width="1.2" />
        <circle cx="70" cy="92" r="56" fill="url(#bgf_sphere)" stroke="#6B4D12" stroke-width="1.6" />
        <circle cx="70" cy="92" r="46" fill="none" stroke="${c.highlight}" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.82" />
        <path d="M32 92 Q70 54 108 92 Q70 130 32 92 Z" fill="none" stroke="${c.highlight}" stroke-width="2.2" opacity="0.9" />
        <path d="M70 46 Q104 92 70 138 Q36 92 70 46 Z" fill="none" stroke="${c.secondary}" stroke-width="1.5" opacity="0.65" />
        <polygon points="70,80 78,92 70,104 62,92" fill="${c.highlight}" stroke="${c.secondary}" stroke-width="1.2" />
        <ellipse cx="47" cy="63" rx="12" ry="20" transform="rotate(-25 47 63)" fill="${c.highlight}" opacity="0.52" />
        <circle cx="38" cy="54" r="4.8" fill="#FFFFFF" opacity="0.85" />
      </svg>`,
  },

  // ================= STARS =================
  {
    id: 'star_bethlehem',
    name: 'Estrella de Belén',
    nameEu: 'Gabonetako izarra',
    nameEn: 'Star of Bethlehem',
    category: 'stars',
    darkPreview: true,
    tags: ['estrella', 'dorado', 'brillo', 'izarra'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#E8C56B', secondary: '#FFF4CC' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <radialGradient id="sb_halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF9DF" stop-opacity="0.95" />
            <stop offset="45%" stop-color="${c.primary}" stop-opacity="0.38" />
            <stop offset="100%" stop-color="${c.primary}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="80" r="72" fill="url(#sb_halo)" />
        <path d="M40 40 L74 74 M120 40 L86 74 M40 120 L74 86 M120 120 L86 86" stroke="${c.primary}" stroke-width="3.5" stroke-linecap="round" opacity="0.9" />
        <path d="M80 6 L92 64 L154 80 L92 96 L80 154 L68 96 L6 80 L68 64 Z" fill="${c.primary}" stroke="#A67D24" stroke-width="1.2" />
        <path d="M80 28 L88 71 L132 80 L88 89 L80 132 L72 89 L28 80 L72 71 Z" fill="${c.secondary}" opacity="0.94" />
        <circle cx="80" cy="80" r="9" fill="#FFFFFF" opacity="0.95" />
      </svg>`,
  },
  {
    id: 'star_classic_five',
    name: 'Estrella dorada clásica',
    nameEu: 'Urrezko izar klasikoa',
    nameEn: 'Classic gold star',
    category: 'stars',
    darkPreview: true,
    tags: ['estrella', 'dorado', 'arbol'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#E2B857', highlight: '#FFF3C4' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <radialGradient id="scf_halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF5CC" stop-opacity="0.7" />
            <stop offset="100%" stop-color="${c.primary}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="80" r="72" fill="url(#scf_halo)" />
        <polygon points="80,10 100,56 150,60 112,92 124,142 80,116 36,142 48,92 10,60 60,56" fill="${c.primary}" stroke="#9C711B" stroke-width="1.8" stroke-linejoin="round" />
        <!-- Faceted 3D origami faces -->
        <polygon points="80,10 80,82 60,56" fill="${c.highlight}" opacity="0.88" />
        <polygon points="150,60 80,82 100,56" fill="${c.highlight}" opacity="0.72" />
        <polygon points="10,60 80,82 48,92" fill="#B28425" opacity="0.5" />
        <polygon points="124,142 80,82 112,92" fill="#A1741B" opacity="0.58" />
        <polygon points="36,142 80,82 80,116" fill="#B88B2B" opacity="0.45" />
        <circle cx="80" cy="82" r="4" fill="#FFFDF2" opacity="0.9" />
      </svg>`,
  },

  // ================= GARLANDS & WREATHS =================
  {
    id: 'wreath_holly',
    name: 'Corona de acebo y lazo',
    nameEu: 'Gorosti koroa eta begizta',
    nameEn: 'Holly wreath with bow',
    category: 'garlands',
    tags: ['corona', 'acebo', 'guirnalda', 'puerta'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#144D36', secondary: '#267857', bow: '#B91C2E', berry: '#E02438', gold: '#E8C56B' },
    viewBox: '0 0 200 200',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <defs>
          <radialGradient id="wh_ring" cx="50%" cy="50%" r="55%">
            <stop offset="68%" stop-color="#0B2E20" />
            <stop offset="85%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#0C3022" />
          </radialGradient>
          <linearGradient id="wh_bow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E6394A" />
            <stop offset="55%" stop-color="${c.bow}" />
            <stop offset="100%" stop-color="#700D18" />
          </linearGradient>
        </defs>
        <!-- Layered evergreen foliage ring -->
        <circle cx="100" cy="96" r="65" fill="none" stroke="#0C2E20" stroke-width="30" />
        <circle cx="100" cy="96" r="65" fill="none" stroke="${c.primary}" stroke-width="24" stroke-dasharray="14 6" />
        <circle cx="100" cy="96" r="65" fill="none" stroke="${c.secondary}" stroke-width="15" stroke-dasharray="10 12" stroke-linecap="round" />
        <circle cx="100" cy="96" r="65" fill="none" stroke="${c.gold}" stroke-width="3.2" stroke-dasharray="2 16" stroke-linecap="round" />
        <!-- Holly berry clusters with glossy specular dots -->
        <g>
          <circle cx="52" cy="54" r="5.5" fill="${c.berry}" stroke="#750E19" stroke-width="1" /><circle cx="50" cy="52" r="1.6" fill="#FFD6DB" />
          <circle cx="62" cy="48" r="5" fill="${c.berry}" stroke="#750E19" stroke-width="1" /><circle cx="60" cy="46" r="1.4" fill="#FFD6DB" />
          <circle cx="148" cy="54" r="5.5" fill="${c.berry}" stroke="#750E19" stroke-width="1" /><circle cx="146" cy="52" r="1.6" fill="#FFD6DB" />
          <circle cx="138" cy="48" r="5" fill="${c.berry}" stroke="#750E19" stroke-width="1" />
          <circle cx="40" cy="118" r="5.5" fill="${c.berry}" stroke="#750E19" stroke-width="1" /><circle cx="38" cy="116" r="1.5" fill="#FFD6DB" />
          <circle cx="160" cy="118" r="5.5" fill="${c.berry}" stroke="#750E19" stroke-width="1" /><circle cx="158" cy="116" r="1.5" fill="#FFD6DB" />
          <circle cx="100" cy="31" r="5.2" fill="${c.gold}" stroke="#8C6419" stroke-width="1" />
        </g>
        <!-- Sculpted crimson velvet bow -->
        <path d="M96 154 L72 194 L89 185 L97 195 Z" fill="url(#wh_bow)" stroke="#5E0A13" stroke-width="1.3" />
        <path d="M104 154 L128 194 L111 185 L103 195 Z" fill="url(#wh_bow)" stroke="#5E0A13" stroke-width="1.3" />
        <path d="M100 156 C76 136 56 148 64 166 C72 178 88 170 100 160 Z" fill="url(#wh_bow)" stroke="#5E0A13" stroke-width="1.4" />
        <path d="M100 156 C124 136 144 148 136 166 C128 178 112 170 100 160 Z" fill="url(#wh_bow)" stroke="#5E0A13" stroke-width="1.4" />
        <rect x="91" y="148" width="18" height="18" rx="6" fill="url(#wh_bow)" stroke="${c.gold}" stroke-width="2" />
      </svg>`,
  },
  {
    id: 'garland_lights_banner',
    name: 'Guirnalda de luces cálidas',
    nameEu: 'Argi beroen girlanda',
    nameEn: 'Warm fairy lights garland',
    category: 'garlands',
    darkPreview: true,
    tags: ['guirnalda', 'luces', 'bombillas', 'brillo'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cord: '#1B382C', bulb1: '#F7D070', bulb2: '#E04850', bulb3: '#5CC99B' },
    viewBox: '0 0 320 90',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 90">
        <defs>
          <radialGradient id="glb_1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${c.bulb1}" stop-opacity="0.85" /><stop offset="100%" stop-color="${c.bulb1}" stop-opacity="0" /></radialGradient>
          <radialGradient id="glb_2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${c.bulb2}" stop-opacity="0.8" /><stop offset="100%" stop-color="${c.bulb2}" stop-opacity="0" /></radialGradient>
          <radialGradient id="glb_3" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${c.bulb3}" stop-opacity="0.8" /><stop offset="100%" stop-color="${c.bulb3}" stop-opacity="0" /></radialGradient>
        </defs>
        <path d="M8 22 Q80 66 160 34 Q240 66 312 22" fill="none" stroke="${c.cord}" stroke-width="4.5" stroke-linecap="round" />
        <g>
          <circle cx="46" cy="52" r="24" fill="url(#glb_1)" />
          <rect x="42" y="34" width="8" height="7" rx="1.5" fill="#C9A24D" />
          <ellipse cx="46" cy="52" rx="8" ry="11" fill="${c.bulb1}" stroke="#A67A1E" stroke-width="1" />
          <ellipse cx="43" cy="49" rx="2.2" ry="4" fill="#FFFFFF" opacity="0.8" />
        </g>
        <g>
          <circle cx="102" cy="56" r="24" fill="url(#glb_2)" />
          <rect x="98" y="38" width="8" height="7" rx="1.5" fill="#C9A24D" />
          <ellipse cx="102" cy="56" rx="8" ry="11" fill="${c.bulb2}" stroke="#871820" stroke-width="1" />
          <ellipse cx="99" cy="53" rx="2.2" ry="4" fill="#FFFFFF" opacity="0.75" />
        </g>
        <g>
          <circle cx="160" cy="46" r="24" fill="url(#glb_1)" />
          <rect x="156" y="28" width="8" height="7" rx="1.5" fill="#C9A24D" />
          <ellipse cx="160" cy="46" rx="8" ry="11" fill="${c.bulb1}" stroke="#A67A1E" stroke-width="1" />
          <ellipse cx="157" cy="43" rx="2.2" ry="4" fill="#FFFFFF" opacity="0.8" />
        </g>
        <g>
          <circle cx="218" cy="56" r="24" fill="url(#glb_3)" />
          <rect x="214" y="38" width="8" height="7" rx="1.5" fill="#C9A24D" />
          <ellipse cx="218" cy="56" rx="8" ry="11" fill="${c.bulb3}" stroke="#196647" stroke-width="1" />
          <ellipse cx="215" cy="53" rx="2.2" ry="4" fill="#FFFFFF" opacity="0.75" />
        </g>
        <g>
          <circle cx="274" cy="52" r="24" fill="url(#glb_2)" />
          <rect x="270" y="34" width="8" height="7" rx="1.5" fill="#C9A24D" />
          <ellipse cx="274" cy="52" rx="8" ry="11" fill="${c.bulb2}" stroke="#871820" stroke-width="1" />
          <ellipse cx="271" cy="49" rx="2.2" ry="4" fill="#FFFFFF" opacity="0.75" />
        </g>
      </svg>`,
  },

  // ================= GIFTS =================
  {
    id: 'gift_red_gold',
    name: 'Regalo cereza y oro',
    nameEu: 'Opari gorri eta urrea',
    nameEn: 'Cherry & gold gift box',
    category: 'gifts',
    tags: ['regalo', 'caja', 'lazo', 'oparia'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { box: '#B91C2E', lid: '#D82E42', ribbon: '#E6C26A' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <linearGradient id="grg_box" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D92B3E" />
            <stop offset="55%" stop-color="${c.box}" />
            <stop offset="100%" stop-color="#700D18" />
          </linearGradient>
          <linearGradient id="grg_rib" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#AE832B" />
            <stop offset="50%" stop-color="#FFF0B8" />
            <stop offset="100%" stop-color="#AE832B" />
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="148" rx="58" ry="7" fill="rgba(16,12,12,0.24)" />
        <rect x="25" y="64" width="110" height="82" rx="8" fill="url(#grg_box)" stroke="#5C0A14" stroke-width="1.8" />
        <rect x="25" y="64" width="110" height="8" fill="rgba(40,4,8,0.3)" />
        <rect x="19" y="42" width="122" height="25" rx="6" fill="${c.lid}" stroke="#5C0A14" stroke-width="1.8" />
        <rect x="24" y="46" width="112" height="5" rx="2.5" fill="rgba(255,255,255,0.2)" />
        <rect x="69" y="42" width="22" height="104" fill="url(#grg_rib)" stroke="#856019" stroke-width="1.2" />
        <rect x="25" y="96" width="110" height="18" fill="url(#grg_rib)" stroke="#856019" stroke-width="1.2" />
        <path d="M80 42 C50 8 28 28 54 44 Z" fill="url(#grg_rib)" stroke="#7F5B15" stroke-width="1.5" />
        <path d="M80 42 C110 8 132 28 106 44 Z" fill="url(#grg_rib)" stroke="#7F5B15" stroke-width="1.5" />
        <circle cx="80" cy="43" r="9" fill="url(#grg_rib)" stroke="#7F5B15" stroke-width="1.6" />
      </svg>`,
  },
  {
    id: 'gift_fir_stripes',
    name: 'Regalo abeto rayado',
    nameEu: 'Opari berde marraduna',
    nameEn: 'Fir striped gift',
    category: 'gifts',
    tags: ['regalo', 'verde', 'navidad'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { box: '#19543E', ribbon: '#C82333', stripe: '#2B7558' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <linearGradient id="gfs_box" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#256E53" />
            <stop offset="100%" stop-color="#0E3426" />
          </linearGradient>
          <linearGradient id="gfs_rib" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8A121E" />
            <stop offset="50%" stop-color="#EA3E4F" />
            <stop offset="100%" stop-color="#8A121E" />
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="148" rx="54" ry="7" fill="rgba(10,20,16,0.24)" />
        <rect x="29" y="58" width="102" height="88" rx="7" fill="url(#gfs_box)" stroke="#0A241B" stroke-width="1.8" />
        <rect x="42" y="59" width="10" height="86" fill="${c.stripe}" opacity="0.65" />
        <rect x="108" y="59" width="10" height="86" fill="${c.stripe}" opacity="0.65" />
        <rect x="29" y="58" width="102" height="7" fill="rgba(0,0,0,0.26)" />
        <rect x="23" y="40" width="114" height="23" rx="6" fill="${c.box}" stroke="#0A241B" stroke-width="1.8" />
        <rect x="71" y="40" width="18" height="106" fill="url(#gfs_rib)" stroke="#6B0C16" stroke-width="1.2" />
        <path d="M80 40 C56 14 34 28 58 42 Z" fill="url(#gfs_rib)" stroke="#6B0C16" stroke-width="1.5" />
        <path d="M80 40 C104 14 126 28 102 42 Z" fill="url(#gfs_rib)" stroke="#6B0C16" stroke-width="1.5" />
        <circle cx="80" cy="40" r="8" fill="#E8C56B" stroke="#7E5B14" stroke-width="1.5" />
      </svg>`,
  },

  // ================= CANDLES, BELLS, BOWS, SNOWFLAKES =================
  {
    id: 'candle_warm',
    name: 'Vela navideña cálida',
    nameEu: 'Gabonetako kandela beroa',
    nameEn: 'Warm holiday candle',
    category: 'candles',
    tags: ['vela', 'llama', 'luz', 'calido'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { wax: '#FAF3E0', holder: '#C9A24D', flame: '#F59E0B', holly: '#1B5E42' },
    viewBox: '0 0 140 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 180">
        <defs>
          <radialGradient id="cw_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF5C4" stop-opacity="0.95" />
            <stop offset="48%" stop-color="${c.flame}" stop-opacity="0.4" />
            <stop offset="100%" stop-color="${c.flame}" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="cw_wax" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#DFD1B5" />
            <stop offset="35%" stop-color="${c.wax}" />
            <stop offset="70%" stop-color="#FFFDF7" />
            <stop offset="100%" stop-color="#CFC0A1" />
          </linearGradient>
          <linearGradient id="cw_brass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#87631D" />
            <stop offset="45%" stop-color="#F8E2A2" />
            <stop offset="100%" stop-color="#7B5816" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="34" r="34" fill="url(#cw_glow)" />
        <path d="M70 10 C82 28 82 43 70 48 C58 43 58 28 70 10 Z" fill="${c.flame}" />
        <path d="M70 21 C76 32 76 42 70 45 C64 42 64 32 70 21 Z" fill="#FFFBE6" />
        <rect x="68.2" y="45" width="3.6" height="9" rx="1.5" fill="#2E231D" />
        <ellipse cx="70" cy="160" rx="48" ry="8" fill="rgba(16,12,8,0.22)" />
        <rect x="46" y="53" width="48" height="98" rx="8" fill="url(#cw_wax)" stroke="#B8A889" stroke-width="1.4" />
        <path d="M46 67 Q56 80 61 64 Q69 78 77 62 Q86 80 94 65 L94 56 Q70 48 46 56 Z" fill="#FFFDF8" opacity="0.95" />
        <ellipse cx="70" cy="152" rx="46" ry="12" fill="url(#cw_brass)" stroke="#6B4D12" stroke-width="1.5" />
        <ellipse cx="70" cy="149" rx="34" ry="7" fill="#E8C978" opacity="0.45" />
        <ellipse cx="36" cy="148" rx="16" ry="8" transform="rotate(-22 36 148)" fill="${c.holly}" stroke="#0D3423" stroke-width="1.2" />
        <ellipse cx="104" cy="148" rx="16" ry="8" transform="rotate(22 104 148)" fill="${c.holly}" stroke="#0D3423" stroke-width="1.2" />
        <circle cx="51" cy="151" r="4.5" fill="#D62839" stroke="#750E19" stroke-width="1" />
        <circle cx="59" cy="155" r="4" fill="#D62839" stroke="#750E19" stroke-width="1" />
      </svg>`,
  },
  {
    id: 'bells_gold',
    name: 'Campanas doradas',
    nameEu: 'Urrezko kanpaiak',
    nameEn: 'Golden holiday bells',
    category: 'bells',
    tags: ['campana', 'dorado', 'lazo', 'musica'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { bell: '#DFC075', shade: '#A67A22', bow: '#B91C2E' },
    viewBox: '0 0 180 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160">
        <defs>
          <linearGradient id="bg_metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9A701E" />
            <stop offset="35%" stop-color="#FFF0B8" />
            <stop offset="68%" stop-color="${c.bell}" />
            <stop offset="100%" stop-color="#7B5612" />
          </linearGradient>
          <linearGradient id="bg_bow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E6394A" />
            <stop offset="100%" stop-color="#7A0F1A" />
          </linearGradient>
        </defs>
        <g transform="rotate(-18 72 80)">
          <path d="M52 44 C36 66 36 102 26 116 L112 116 C102 102 102 66 86 44 Z" fill="url(#bg_metal)" stroke="#6B4A10" stroke-width="1.6" stroke-linejoin="round" />
          <ellipse cx="69" cy="116" rx="43" ry="8.5" fill="${c.shade}" stroke="#593C0B" stroke-width="1.4" />
          <circle cx="69" cy="123" r="9" fill="url(#bg_metal)" stroke="#593C0B" stroke-width="1.4" />
        </g>
        <g transform="rotate(18 112 84)">
          <path d="M92 48 C76 70 76 106 66 120 L152 120 C142 106 142 70 126 48 Z" fill="url(#bg_metal)" stroke="#6B4A10" stroke-width="1.6" stroke-linejoin="round" />
          <ellipse cx="109" cy="120" rx="43" ry="8.5" fill="${c.shade}" stroke="#593C0B" stroke-width="1.4" />
          <circle cx="109" cy="127" r="9" fill="url(#bg_metal)" stroke="#593C0B" stroke-width="1.4" />
        </g>
        <!-- Holly leaves & crimson ribbon bow -->
        <ellipse cx="62" cy="48" rx="16" ry="7" transform="rotate(-30 62 48)" fill="#1B5E42" stroke="#0C3022" stroke-width="1.2" />
        <ellipse cx="120" cy="48" rx="16" ry="7" transform="rotate(30 120 48)" fill="#1B5E42" stroke="#0C3022" stroke-width="1.2" />
        <path d="M91 38 C64 16 46 32 58 48 C68 58 82 48 91 42 Z" fill="url(#bg_bow)" stroke="#5E0A13" stroke-width="1.4" />
        <path d="M91 38 C118 16 136 32 124 48 C114 58 100 48 91 42 Z" fill="url(#bg_bow)" stroke="#5E0A13" stroke-width="1.4" />
        <circle cx="91" cy="40" r="8.5" fill="url(#bg_bow)" stroke="#F5D782" stroke-width="1.8" />
      </svg>`,
  },
  {
    id: 'bow_velvet',
    name: 'Lazo de terciopelo',
    nameEu: 'Belusezko begizta',
    nameEn: 'Velvet holiday bow',
    category: 'bows',
    tags: ['lazo', 'rojo', 'decoracion'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B91C2E', accent: '#E8C56B' },
    viewBox: '0 0 160 120',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">
        <defs>
          <linearGradient id="bv_red" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E6394A" />
            <stop offset="50%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#6B0B16" />
          </linearGradient>
        </defs>
        <path d="M74 56 L38 110 L57 100 L66 112 L79 66 Z" fill="url(#bv_red)" stroke="#590811" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M86 56 L122 110 L103 100 L94 112 L81 66 Z" fill="url(#bv_red)" stroke="#590811" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M80 48 C46 12 12 32 24 62 C35 84 65 70 80 56 Z" fill="url(#bv_red)" stroke="#590811" stroke-width="1.6" />
        <path d="M80 48 C114 12 148 32 136 62 C125 84 95 70 80 56 Z" fill="url(#bv_red)" stroke="#590811" stroke-width="1.6" />
        <path d="M74 50 C54 32 34 38 38 54" stroke="${c.accent}" stroke-width="1.6" fill="none" stroke-dasharray="4 3" opacity="0.75" />
        <path d="M86 50 C106 32 126 38 122 54" stroke="${c.accent}" stroke-width="1.6" fill="none" stroke-dasharray="4 3" opacity="0.75" />
        <rect x="67" y="37" width="26" height="26" rx="9" fill="url(#bv_red)" stroke="${c.accent}" stroke-width="2.4" />
      </svg>`,
  },
  {
    id: 'snowflake_crystal',
    name: 'Copo cristalino',
    nameEu: 'Elur-maluta kristalinoa',
    nameEn: 'Crystal snowflake',
    category: 'snowflakes',
    darkPreview: true,
    tags: ['copo', 'nieve', 'invierno', 'elurra'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#EEF6FC' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <radialGradient id="sc_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55" />
            <stop offset="65%" stop-color="#9BD0F5" stop-opacity="0.2" />
            <stop offset="100%" stop-color="#9BD0F5" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="80" r="70" fill="url(#sc_glow)" />
        <g stroke="${c.primary}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <line x1="80" y1="12" x2="80" y2="148" />
          <line x1="21" y1="46" x2="139" y2="114" />
          <line x1="139" y1="46" x2="21" y2="114" />
          <polyline points="66,30 80,45 94,30" />
          <polyline points="71,48 80,58 89,48" stroke-width="3" />
          <polyline points="66,130 80,115 94,130" />
          <polyline points="71,112 80,102 89,112" stroke-width="3" />
          <polyline points="34,70 54,65 49,45" />
          <polyline points="126,90 106,95 111,115" />
          <polyline points="111,45 106,65 126,70" />
          <polyline points="49,115 54,95 34,90" />
          <polygon points="80,60 97,70 97,90 80,100 63,90 63,70" fill="rgba(255,255,255,0.22)" stroke-width="3.2" />
        </g>
        <circle cx="80" cy="80" r="6" fill="#FFFFFF" />
      </svg>`,
  },

  // ================= CHARACTERS: STORYBOOK CLASSIC (GOUACHE) =================
  {
    id: 'char_olentzero',
    name: 'Olentzero tradicional',
    nameEu: 'Olentzero tradizionala',
    nameEn: 'Traditional Olentzero',
    category: 'basque',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['olentzero', 'euskadi', 'vasca', 'gabonak', 'personaje', 'txapela', 'cuento'],
    style: 'basque',
    format: 'svg',
    imageUrl: '/postals/stickers/char_olentzero_storybook_1797151328252.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { txapela: '#1F2A38', coat: '#32506A', scarf: '#B91C2E', beard: '#463224', lantern: '#F6CB5C' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <ellipse cx="146" cy="134" rx="34" ry="44" fill="#A6825B" />
        <path d="M52 132 C46 176 48 214 56 226 L144 226 C152 214 154 176 148 132 Z" fill="${c.coat}" />
        <rect x="52" y="180" width="96" height="16" rx="4" fill="${c.scarf}" />
        <circle cx="100" cy="86" r="34" fill="#F2C9A5" />
        <path d="M66 90 C66 132 134 132 134 90 C124 102 112 98 100 98 C88 98 76 102 66 90 Z" fill="${c.beard}" />
        <path d="M56 66 C60 40 140 36 146 64 C122 56 80 56 56 66 Z" fill="${c.txapela}" />
      </svg>`,
  },
  {
    id: 'char_mari_domingi',
    name: 'Mari Domingi',
    nameEu: 'Mari Domingi',
    nameEn: 'Mari Domingi',
    category: 'basque',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['mari domingi', 'euskadi', 'vasca', 'gabonak', 'personaje', 'cuento'],
    style: 'basque',
    format: 'svg',
    imageUrl: '/postals/stickers/char_mari_domingi_storybook_1797151329203.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { skirt: '#8C1D2C', shawl: '#1E4A3B', headwrap: '#FAF5EC', apron: '#2D3A45' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <path d="M62 126 L138 126 L158 228 L42 228 Z" fill="${c.skirt}" />
        <path d="M62 118 Q100 156 138 118 L146 154 Q100 174 54 154 Z" fill="${c.shawl}" />
        <circle cx="100" cy="84" r="30" fill="#F4CEAC" />
        <path d="M66 80 C64 42 136 42 134 80 C122 58 78 58 66 80 Z" fill="${c.headwrap}" />
      </svg>`,
  },
  {
    id: 'char_santa',
    name: 'Papá Noel clásico',
    nameEu: 'Bizarzuri klasikoa',
    nameEn: 'Classic Santa Claus',
    category: 'santa',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['papa noel', 'santa', 'personaje', 'navidad', 'cuento'],
    style: 'classic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_santa_storybook_1797151330100.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { suit: '#C41E3A', trim: '#FAF7F2', belt: '#1E242B', buckle: '#DFC075' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <ellipse cx="100" cy="172" rx="56" ry="54" fill="${c.suit}" />
        <circle cx="100" cy="90" r="34" fill="#F8D2B4" />
        <path d="M62 94 C62 152 138 152 138 94 C122 106 78 106 62 94 Z" fill="${c.trim}" />
      </svg>`,
  },
  {
    id: 'char_snowman',
    name: 'Muñeco de nieve alegre',
    nameEu: 'Elur-panpin alaia',
    nameEn: 'Cheerful snowman',
    category: 'snowmen',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['muneco', 'nieve', 'bufanda', 'personaje', 'cuento'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_snowman_storybook_1797151333360.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { snow: '#F7FAFC', scarf: '#C82333', hat: '#1A242F', carrot: '#E67E22' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <circle cx="100" cy="184" r="46" fill="${c.snow}" />
        <circle cx="100" cy="130" r="34" fill="${c.snow}" />
        <circle cx="100" cy="82" r="26" fill="${c.snow}" />
      </svg>`,
  },
  {
    id: 'char_reindeer',
    name: 'Reno navideño',
    nameEu: 'Gabonetako elur-oreina',
    nameEn: 'Festive reindeer',
    category: 'reindeer',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['reno', 'animal', 'nariz roja', 'personaje', 'cuento'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_reindeer_storybook_1797151332340.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { fur: '#8D5B3E', belly: '#D8B598', nose: '#D62839', scarf: '#1D5B42' },
    viewBox: '0 0 200 220',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220">
        <ellipse cx="100" cy="164" rx="42" ry="44" fill="${c.fur}" />
        <ellipse cx="100" cy="96" rx="34" ry="38" fill="${c.fur}" />
        <circle cx="100" cy="108" r="9" fill="${c.nose}" />
      </svg>`,
  },
  {
    id: 'char_elf',
    name: 'Duende artesano',
    nameEu: 'Tailerreko iratxoa',
    nameEn: 'Workshop elf',
    category: 'elves',
    isCharacter: true,
    artStyle: 'storybook',
    tags: ['duende', 'taller', 'personaje', 'magia', 'cuento'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_elf_storybook_1797151333556.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { tunic: '#1E6045', collar: '#C82333', gold: '#DFC075' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <path d="M66 130 L134 130 L146 218 L54 218 Z" fill="${c.tunic}" />
        <circle cx="100" cy="96" r="30" fill="#F5CBA7" />
      </svg>`,
  },

  // ================= CHARACTERS: ARTISTIC WATERCOLOR =================
  {
    id: 'char_olentzero_watercolor',
    name: 'Olentzero en acuarela',
    nameEu: 'Olentzero akuarelan',
    nameEn: 'Watercolor Olentzero',
    category: 'basque',
    isCharacter: true,
    artStyle: 'watercolor',
    tags: ['olentzero', 'acuarela', 'vasca', 'euskadi', 'personaje', 'artistico'],
    style: 'basque',
    format: 'svg',
    imageUrl: '/postals/stickers/char_olentzero_watercolor_1797152718854.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { txapela: '#25323F', coat: '#3B5C78', scarf: '#B93440' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <ellipse cx="100" cy="170" rx="48" ry="58" fill="${c.coat}" opacity="0.88" />
        <circle cx="100" cy="86" r="32" fill="#F4D4B4" />
        <path d="M58 64 C66 40 134 38 142 64 Z" fill="${c.txapela}" />
      </svg>`,
  },
  {
    id: 'char_angel_watercolor',
    name: 'Ángel navideño acuarela',
    nameEu: 'Gabonetako aingerua akuarelan',
    nameEn: 'Watercolor Christmas angel',
    category: 'elegant',
    isCharacter: true,
    artStyle: 'watercolor',
    tags: ['angel', 'acuarela', 'estrella', 'elegante', 'personaje', 'navidad'],
    style: 'elegant',
    format: 'svg',
    imageUrl: '/postals/stickers/char_angel_watercolor_1797152718419.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { gown: '#FAF4E8', gold: '#DFC075', wings: '#EBF2F7' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <path d="M100 100 L150 226 L50 226 Z" fill="${c.gown}" stroke="${c.gold}" stroke-width="2" />
        <circle cx="100" cy="76" r="26" fill="#F5D3B3" />
        <ellipse cx="100" cy="40" rx="22" ry="6" fill="none" stroke="${c.gold}" stroke-width="3" />
      </svg>`,
  },

  // ================= CHARACTERS: KAWAII ILLUSTRATED =================
  {
    id: 'char_penguin_kawaii',
    name: 'Pingüino kawaii',
    nameEu: 'Pinguino kawaii alaia',
    nameEn: 'Kawaii winter penguin',
    category: 'animals',
    isCharacter: true,
    artStyle: 'kawaii',
    tags: ['pinguino', 'kawaii', 'infantil', 'animal', 'invierno', 'personaje'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_penguin_kawaii_1797152719625.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { body: '#27384C', belly: '#FAF7F2', scarf: '#D63447' },
    viewBox: '0 0 200 230',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
        <ellipse cx="100" cy="130" rx="58" ry="72" fill="${c.body}" />
        <ellipse cx="100" cy="142" rx="40" ry="52" fill="${c.belly}" />
      </svg>`,
  },
  {
    id: 'char_gingerbread_kawaii',
    name: 'Galleta jengibre kawaii',
    nameEu: 'Jengibre gaileta kawaii',
    nameEn: 'Kawaii gingerbread friend',
    category: 'sweets',
    isCharacter: true,
    artStyle: 'kawaii',
    tags: ['galleta', 'jengibre', 'kawaii', 'dulce', 'infantil', 'personaje'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_gingerbread_kawaii_1797152719132.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cookie: '#C67B42', icing: '#FFF8F0', bow: '#D62839' },
    viewBox: '0 0 200 230',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
        <circle cx="100" cy="70" r="38" fill="${c.cookie}" />
        <rect x="66" y="106" width="68" height="84" rx="22" fill="${c.cookie}" />
      </svg>`,
  },

  // ================= CHARACTERS: NORDIC FOLK =================
  {
    id: 'char_fox_nordic',
    name: 'Zorro nórdico invernal',
    nameEu: 'Iparraldeko azeria',
    nameEn: 'Nordic folk winter fox',
    category: 'animals',
    isCharacter: true,
    artStyle: 'nordic',
    tags: ['zorro', 'nordico', 'folk', 'bosque', 'animal', 'personaje'],
    style: 'nordic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_fox_nordic_1797152721344.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { fur: '#C8522A', cream: '#FAF4EA', sweater: '#1E5442' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <ellipse cx="100" cy="156" rx="44" ry="52" fill="${c.sweater}" />
        <polygon points="100,44 138,94 100,118 62,94" fill="${c.fur}" />
      </svg>`,
  },
  {
    id: 'animal_robin',
    name: 'Petirrojo nórdico',
    nameEu: 'Neguko txantxangorria',
    nameEn: 'Nordic winter robin',
    category: 'animals',
    isCharacter: true,
    artStyle: 'nordic',
    tags: ['pajaro', 'animal', 'petirrojo', 'invierno', 'nordico', 'personaje'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { body: '#6D5241', breast: '#D6452F', wing: '#473326' },
    viewBox: '0 0 180 150',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150">
        <defs>
          <radialGradient id="ar_body" cx="42%" cy="34%" r="65%">
            <stop offset="0%" stop-color="#8A6A56" />
            <stop offset="65%" stop-color="${c.body}" />
            <stop offset="100%" stop-color="#3E2A1E" />
          </radialGradient>
          <radialGradient id="ar_breast" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#F26E4B" />
            <stop offset="60%" stop-color="${c.breast}" />
            <stop offset="100%" stop-color="#9B2618" />
          </radialGradient>
        </defs>
        <!-- Pine twig & holly berries -->
        <path d="M18 128 Q86 116 160 124" stroke="#5A3924" stroke-width="5.5" stroke-linecap="round" fill="none" />
        <ellipse cx="136" cy="116" rx="14" ry="6" transform="rotate(-24 136 116)" fill="#1E5F44" stroke="#0E3424" stroke-width="1.2" />
        <circle cx="122" cy="121" r="4.5" fill="#D62839" /><circle cx="130" cy="126" r="4" fill="#D62839" />
        <!-- Legs -->
        <path d="M78 104 L71 124 M94 104 L100 123" stroke="#3D2B1F" stroke-width="3.5" stroke-linecap="round" />
        <!-- Tail & plump body -->
        <polygon points="122,82 162,62 154,90 120,94" fill="${c.wing}" stroke="#2E1E14" stroke-width="1.5" stroke-linejoin="round" />
        <ellipse cx="86" cy="76" rx="46" ry="36" fill="url(#ar_body)" stroke="#342217" stroke-width="1.8" />
        <path d="M41 72 C44 106 80 116 100 96 C84 85 66 68 41 72 Z" fill="url(#ar_breast)" />
        <!-- Layered wing with Nordic folk dots -->
        <path d="M76 68 C102 60 126 70 124 84 C112 94 86 92 74 82 Z" fill="${c.wing}" stroke="#2E1E14" stroke-width="1.4" />
        <path d="M84 76 Q102 74 114 80" stroke="#DFC075" stroke-width="1.6" stroke-dasharray="3 4" fill="none" stroke-linecap="round" />
        <!-- Beak & expressive eye -->
        <polygon points="41,66 22,72 41,78" fill="#E6A13C" stroke="#8C5912" stroke-width="1.2" stroke-linejoin="round" />
        <circle cx="57" cy="62" r="4.8" fill="#181818" />
        <circle cx="55.5" cy="60.5" r="1.7" fill="#FFFFFF" />
      </svg>`,
  },

  // ================= CHARACTERS: HANDCRAFTED / CRAFT =================
  {
    id: 'char_nutcracker_craft',
    name: 'Cascanueces artesanal',
    nameEu: 'Eskuz egindako intxaur-hauslea',
    nameEn: 'Handcrafted nutcracker',
    category: 'crafts',
    isCharacter: true,
    artStyle: 'craft',
    tags: ['cascanueces', 'artesanal', 'madera', 'fieltro', 'personaje', 'clasico'],
    style: 'craft',
    format: 'svg',
    imageUrl: '/postals/stickers/char_nutcracker_craft_1797152722671.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { jacket: '#B91C2E', gold: '#DFC075', hat: '#1A242F' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <rect x="66" y="112" width="68" height="90" rx="8" fill="${c.jacket}" />
        <rect x="74" y="64" width="52" height="48" rx="6" fill="#F4D3B2" />
        <rect x="68" y="20" width="64" height="44" rx="6" fill="${c.hat}" />
      </svg>`,
  },
  {
    id: 'char_face_elf_frame',
    name: 'Duende porta-foto de cara',
    nameEu: 'Aurpegi-argazkidun iratxoa',
    nameEn: 'Face-photo elf cutout',
    category: 'elves',
    isCharacter: true,
    artStyle: 'craft',
    hasFaceSlot: true,
    faceSlot: { cx: 100, cy: 104, r: 30 },
    tags: ['foto', 'cara', 'duende', 'divertido', 'familia', 'artesanal'],
    style: 'craft',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { suit: '#185940', accent: '#B91C2E', gold: '#E8C56B' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <defs>
          <linearGradient id="cfe_tunic" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#257656" />
            <stop offset="100%" stop-color="${c.suit}" />
          </linearGradient>
          <linearGradient id="cfe_red" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E03244" />
            <stop offset="100%" stop-color="${c.accent}" />
          </linearGradient>
        </defs>
        <!-- Elf ears behind medallion -->
        <polygon points="62,100 42,88 64,114" fill="#F3C9A3" stroke="#9B6E4A" stroke-width="1.5" stroke-linejoin="round" />
        <polygon points="138,100 158,88 136,114" fill="#F3C9A3" stroke="#9B6E4A" stroke-width="1.5" stroke-linejoin="round" />
        <!-- Stitched felt tunic & belt -->
        <path d="M62 136 L138 136 L150 226 L50 226 Z" fill="url(#cfe_tunic)" stroke="#0D3424" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M60 142 L140 142 L146 218 L54 218 Z" fill="none" stroke="#FAF3E0" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.55" />
        <rect x="57" y="182" width="86" height="14" rx="3" fill="#232B32" />
        <rect x="89" y="179" width="22" height="20" rx="4" fill="none" stroke="${c.gold}" stroke-width="4" />
        <polygon points="62,136 80,160 100,140 120,160 138,136" fill="url(#cfe_red)" stroke="#6B0E18" stroke-width="1.5" stroke-linejoin="round" />
        <!-- Gold medallion face cutout -->
        <circle cx="100" cy="104" r="34" fill="#FAF7F0" stroke="${c.gold}" stroke-width="4.5" stroke-dasharray="6 4" />
        <!-- Festive jingle-bell elf hat -->
        <path d="M64 80 C82 16 134 14 156 46 C132 56 126 68 136 80 Z" fill="url(#cfe_tunic)" stroke="#0D3424" stroke-width="1.8" stroke-linejoin="round" />
        <rect x="61" y="71" width="78" height="15" rx="7" fill="url(#cfe_red)" stroke="#6B0E18" stroke-width="1.5" />
        <circle cx="156" cy="46" r="10" fill="${c.gold}" stroke="#8C6318" stroke-width="1.5" />
        <circle cx="153" cy="43" r="2.6" fill="#FFF8DC" />
      </svg>`,
  },

  // ================= BASQUE HOUSE, CABIN, LANDSCAPES, SLEIGHS, SWEETS =================
  {
    id: 'char_baserri',
    name: 'Caserío vasco nevado',
    nameEu: 'Baserri elurtua',
    nameEn: 'Snowy Basque farmhouse',
    category: 'basque',
    tags: ['caserio', 'baserri', 'casa', 'vasca', 'nieve', 'euskadi'],
    style: 'basque',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { wall: '#F6F1E7', timber: '#9E232A', roof: '#4A2C2A', window: '#F7CE68', snow: '#FFFFFF' },
    viewBox: '0 0 240 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 190">
        <defs>
          <linearGradient id="bas_wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${c.wall}" />
            <stop offset="100%" stop-color="#DDD3C0" />
          </linearGradient>
          <radialGradient id="bas_win_glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#FFF5C2" />
            <stop offset="60%" stop-color="${c.window}" />
            <stop offset="100%" stop-color="#D9822B" />
          </radialGradient>
          <linearGradient id="bas_snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="100%" stop-color="#D7E6F4" />
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="176" rx="94" ry="8" fill="rgba(10,18,30,0.32)" />
        <rect x="164" y="26" width="24" height="48" rx="2" fill="url(#bas_wall)" stroke="#5A332A" stroke-width="2"/>
        <rect x="160" y="23" width="32" height="7" rx="2" fill="${c.roof}" />
        <path d="M176 20 Q184 12 178 6 Q192 4 198 10" stroke="#E8EFF7" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65" />
        <circle cx="192" cy="11" r="7" fill="#EEF4FA" opacity="0.55" />
        <polygon points="34,88 120,32 206,88 206,174 34,174" fill="url(#bas_wall)" stroke="#4A2B21" stroke-width="2.2" stroke-linejoin="round" />
        <rect x="34" y="156" width="172" height="18" fill="#B9AE9C" opacity="0.55" />
        <line x1="34" y1="118" x2="206" y2="118" stroke="${c.timber}" stroke-width="6.5" />
        <line x1="72" y1="68" x2="72" y2="174" stroke="${c.timber}" stroke-width="5.5" />
        <line x1="168" y1="68" x2="168" y2="174" stroke="${c.timber}" stroke-width="5.5" />
        <line x1="120" y1="36" x2="120" y2="118" stroke="${c.timber}" stroke-width="5.5" />
        <line x1="72" y1="118" x2="96" y2="90" stroke="${c.timber}" stroke-width="4" />
        <line x1="168" y1="118" x2="144" y2="90" stroke="${c.timber}" stroke-width="4" />
        <path d="M96 174 L96 140 A24 24 0 0 1 144 140 L144 174 Z" fill="#8C8073" />
        <path d="M101 174 L101 142 A19 19 0 0 1 139 142 L139 174 Z" fill="#522F1A" stroke="#331B0E" stroke-width="2" />
        <circle cx="120" cy="146" r="7.5" fill="none" stroke="#1E6045" stroke-width="4" />
        <circle cx="120" cy="153" r="2.6" fill="#C82333" />
        <rect x="44" y="128" width="20" height="24" rx="2.5" fill="url(#bas_win_glow)" stroke="${c.timber}" stroke-width="3" />
        <line x1="54" y1="128" x2="54" y2="152" stroke="${c.timber}" stroke-width="1.8" /><line x1="44" y1="140" x2="64" y2="140" stroke="${c.timber}" stroke-width="1.8" />
        <rect x="176" y="128" width="20" height="24" rx="2.5" fill="url(#bas_win_glow)" stroke="${c.timber}" stroke-width="3" />
        <line x1="186" y1="128" x2="186" y2="152" stroke="${c.timber}" stroke-width="1.8" /><line x1="176" y1="140" x2="196" y2="140" stroke="${c.timber}" stroke-width="1.8" />
        <rect x="85" y="83" width="22" height="24" rx="2.5" fill="url(#bas_win_glow)" stroke="${c.timber}" stroke-width="3" />
        <line x1="96" y1="83" x2="96" y2="107" stroke="${c.timber}" stroke-width="1.8" /><line x1="85" y1="95" x2="107" y2="95" stroke="${c.timber}" stroke-width="1.8" />
        <rect x="133" y="83" width="22" height="24" rx="2.5" fill="url(#bas_win_glow)" stroke="${c.timber}" stroke-width="3" />
        <line x1="144" y1="83" x2="144" y2="107" stroke="${c.timber}" stroke-width="1.8" /><line x1="133" y1="95" x2="155" y2="95" stroke="${c.timber}" stroke-width="1.8" />
        <polygon points="14,96 120,24 226,96 213,104 120,40 27,104" fill="${c.roof}" stroke="#2B1715" stroke-width="2" stroke-linejoin="round" />
        <path d="M14 92 L120 20 L226 92 Q212 103 196 90 Q176 96 162 84 L120 34 L78 84 Q64 96 44 90 Q28 103 14 92 Z" fill="url(#bas_snow)" stroke="#B7CFE2" stroke-width="1.5" />
      </svg>`,
  },
  {
    id: 'house_snowy_cabin',
    name: 'Cabaña nevada iluminada',
    nameEu: 'Elurpeko etxola argitsua',
    nameEn: 'Lit snowy cabin',
    category: 'houses',
    tags: ['casa', 'cabana', 'nieve', 'navidad'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { wall: '#7C4D32', roof: '#3B2317', window: '#F7D070', snow: '#F7FAFC' },
    viewBox: '0 0 220 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 180">
        <defs>
          <linearGradient id="cab_wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${c.wall}" />
            <stop offset="100%" stop-color="#54311E" />
          </linearGradient>
          <radialGradient id="cab_win" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#FFF8D2" />
            <stop offset="65%" stop-color="${c.window}" />
            <stop offset="100%" stop-color="#D9822B" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="170" rx="82" ry="7" fill="rgba(10,18,28,0.28)" />
        <rect x="148" y="26" width="22" height="46" rx="2" fill="#7D4132" stroke="#422017" stroke-width="2" />
        <circle cx="163" cy="16" r="7" fill="#EDF3F9" opacity="0.6" />
        <circle cx="174" cy="9" r="5" fill="#EDF3F9" opacity="0.45" />
        <rect x="44" y="84" width="132" height="84" rx="5" fill="url(#cab_wood)" stroke="#381E11" stroke-width="2" />
        <line x1="46" y1="104" x2="174" y2="104" stroke="#4A2A18" stroke-width="1.6" opacity="0.5" />
        <line x1="46" y1="124" x2="174" y2="124" stroke="#4A2A18" stroke-width="1.6" opacity="0.5" />
        <line x1="46" y1="144" x2="174" y2="144" stroke="#4A2A18" stroke-width="1.6" opacity="0.5" />
        <rect x="94" y="120" width="32" height="48" rx="4" fill="#462717" stroke="#29140B" stroke-width="2" />
        <circle cx="110" cy="136" r="6" fill="none" stroke="#1E6045" stroke-width="3.5" />
        <circle cx="110" cy="142" r="2" fill="#C82333" />
        <rect x="57" y="105" width="26" height="26" rx="3" fill="url(#cab_win)" stroke="#3D2212" stroke-width="3" />
        <line x1="70" y1="105" x2="70" y2="131" stroke="#3D2212" stroke-width="2" /><line x1="57" y1="118" x2="83" y2="118" stroke="#3D2212" stroke-width="2" />
        <rect x="137" y="105" width="26" height="26" rx="3" fill="url(#cab_win)" stroke="#3D2212" stroke-width="3" />
        <line x1="150" y1="105" x2="150" y2="131" stroke="#3D2212" stroke-width="2" /><line x1="137" y1="118" x2="163" y2="118" stroke="#3D2212" stroke-width="2" />
        <polygon points="22,92 110,26 198,92" fill="${c.roof}" stroke="#24130B" stroke-width="2" stroke-linejoin="round" />
        <path d="M20 88 L110 20 L200 88 Q186 100 174 86 L110 35 L46 86 Q34 100 20 88 Z" fill="${c.snow}" stroke="#BDD4E6" stroke-width="1.5" />
      </svg>`,
  },
  {
    id: 'landscape_mountains',
    name: 'Montañas nevadas',
    nameEu: 'Mendi elurtuak',
    nameEn: 'Snowy winter peaks',
    category: 'landscapes',
    tags: ['montanas', 'paisaje', 'bosque', 'invierno'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { mountain: '#264653', shade: '#1B3440', snow: '#F4F9FD' },
    viewBox: '0 0 320 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160">
        <defs>
          <linearGradient id="lm_left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${c.mountain}" />
            <stop offset="100%" stop-color="${c.shade}" />
          </linearGradient>
          <linearGradient id="lm_snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="100%" stop-color="#D4E4F2" />
          </linearGradient>
        </defs>
        <polygon points="8,154 96,34 186,154" fill="url(#lm_left)" />
        <polygon points="96,34 186,154 96,154" fill="${c.shade}" opacity="0.55" />
        <polygon points="116,154 220,18 314,154" fill="url(#lm_left)" />
        <polygon points="220,18 314,154 220,154" fill="${c.shade}" opacity="0.5" />
        <polygon points="96,34 71,72 86,65 96,77 110,64 123,72" fill="url(#lm_snow)" />
        <polygon points="220,18 189,64 206,55 220,69 235,57 251,64" fill="url(#lm_snow)" />
        <!-- Misty pine ridge along foot -->
        <path d="M12 154 L26 132 L40 154 L54 128 L68 154 M254 154 L268 130 L282 154 L296 134 L310 154" fill="#133329" opacity="0.65" />
      </svg>`,
  },
  {
    id: 'sleigh_gold',
    name: 'Trineo mágico con regalos',
    nameEu: 'Opariak dituen lera magikoa',
    nameEn: 'Magical gift sleigh',
    category: 'sleighs',
    tags: ['trineo', 'regalos', 'papa noel', 'dorado'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { body: '#A81C2C', runner: '#DFC075', gift: '#1E5B42' },
    viewBox: '0 0 240 150',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">
        <defs>
          <linearGradient id="sg_body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D92B3E" />
            <stop offset="55%" stop-color="${c.body}" />
            <stop offset="100%" stop-color="#690C16" />
          </linearGradient>
          <linearGradient id="sg_gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#9A7222" />
            <stop offset="50%" stop-color="#FFF0B8" />
            <stop offset="100%" stop-color="#9A7222" />
          </linearGradient>
        </defs>
        <!-- Overflowing gifts & velvet sack -->
        <ellipse cx="70" cy="56" rx="22" ry="26" fill="#7D5636" stroke="#4A301C" stroke-width="1.5" />
        <rect x="82" y="30" width="38" height="38" rx="4" fill="${c.gift}" stroke="#0D3424" stroke-width="1.5" />
        <rect x="98" y="30" width="6.5" height="38" fill="url(#sg_gold)" />
        <rect x="122" y="38" width="32" height="32" rx="4" fill="#23486E" stroke="#10253B" stroke-width="1.5" />
        <rect x="135" y="38" width="6" height="32" fill="#E0384A" />
        <!-- Ornate Victorian crimson sleigh body -->
        <path d="M40 58 C50 98 72 110 166 110 C190 110 202 84 206 64 C180 74 162 66 152 56 L62 58 Z" fill="url(#sg_body)" stroke="#590912" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M48 64 C66 88 92 98 164 98 C180 98 190 86 196 74" fill="none" stroke="url(#sg_gold)" stroke-width="3.5" stroke-linecap="round" />
        <!-- Scrolled golden brass runners -->
        <path d="M32 130 L196 130 C216 130 228 112 216 98 C208 90 198 96 202 104" fill="none" stroke="url(#sg_gold)" stroke-width="6.5" stroke-linecap="round" />
        <line x1="78" y1="108" x2="72" y2="130" stroke="url(#sg_gold)" stroke-width="5.5" stroke-linecap="round" />
        <line x1="156" y1="108" x2="162" y2="130" stroke="url(#sg_gold)" stroke-width="5.5" stroke-linecap="round" />
      </svg>`,
  },
  {
    id: 'sweet_candy_cane',
    name: 'Bastón de caramelo',
    nameEu: 'Gozoki-makila',
    nameEn: 'Peppermint candy cane',
    category: 'sweets',
    tags: ['dulce', 'caramelo', 'navidad', 'rojo'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { base: '#FAF7F2', stripe: '#CC2233' },
    viewBox: '0 0 120 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 180">
        <path d="M76 164 L76 54 A26 26 0 0 0 24 54 L24 68" fill="none" stroke="#8C1824" stroke-width="25" stroke-linecap="round" />
        <path d="M76 164 L76 54 A26 26 0 0 0 24 54 L24 68" fill="none" stroke="${c.base}" stroke-width="21" stroke-linecap="round" />
        <path d="M76 164 L76 54 A26 26 0 0 0 24 54 L24 68" fill="none" stroke="${c.stripe}" stroke-width="21" stroke-dasharray="14 14" stroke-linecap="butt" />
        <!-- Glossy sugar glaze highlight -->
        <path d="M70 160 L70 54 A20 20 0 0 0 30 54 L30 66" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.55" />
        <!-- Small festive green bow -->
        <ellipse cx="64" cy="96" rx="14" ry="7" transform="rotate(-18 64 96)" fill="#1B6346" stroke="#0C3424" stroke-width="1.2" />
        <ellipse cx="88" cy="96" rx="14" ry="7" transform="rotate(18 88 96)" fill="#1B6346" stroke="#0C3424" stroke-width="1.2" />
        <circle cx="76" cy="96" r="5.5" fill="#E8C56B" stroke="#856019" stroke-width="1.2" />
      </svg>`,
  },
  {
    id: 'sweet_gingerbread',
    name: 'Galleta de jengibre',
    nameEu: 'Jengibre gaileta',
    nameEn: 'Gingerbread cookie',
    category: 'sweets',
    tags: ['galleta', 'dulce', 'jengibre', 'infantil'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cookie: '#BC703A', icing: '#FFF8F0', buttons: '#D62839' },
    viewBox: '0 0 160 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 190">
        <defs>
          <radialGradient id="sgb_bake" cx="42%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#D98B4F" />
            <stop offset="65%" stop-color="${c.cookie}" />
            <stop offset="100%" stop-color="#87471C" />
          </radialGradient>
        </defs>
        <g stroke="#6E3914" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
          <path d="M30 88 L130 88" stroke="#6E3914" stroke-width="29" />
          <path d="M64 128 L52 168 M96 128 L108 168" stroke="#6E3914" stroke-width="27" />
          <path d="M30 88 L130 88" stroke="url(#sgb_bake)" stroke-width="25" />
          <path d="M64 128 L52 168 M96 128 L108 168" stroke="url(#sgb_bake)" stroke-width="23" />
          <rect x="55" y="72" width="50" height="62" rx="18" fill="url(#sgb_bake)" />
          <circle cx="80" cy="46" r="29" fill="url(#sgb_bake)" />
        </g>
        <!-- Piped royal icing cuffs -->
        <path d="M36 78 Q42 88 36 98 M124 78 Q118 88 124 98" stroke="${c.icing}" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <path d="M46 154 Q55 159 62 154 M98 154 Q105 159 114 154" stroke="${c.icing}" stroke-width="3.5" fill="none" stroke-linecap="round" />
        <!-- Sweet face & rosy cheeks -->
        <circle cx="69" cy="41" r="4" fill="#2A1A10" /><circle cx="67.8" cy="39.8" r="1.4" fill="#FFFFFF" />
        <circle cx="91" cy="41" r="4" fill="#2A1A10" /><circle cx="89.8" cy="39.8" r="1.4" fill="#FFFFFF" />
        <circle cx="61" cy="49" r="4.5" fill="#E87A7A" opacity="0.55" />
        <circle cx="99" cy="49" r="4.5" fill="#E87A7A" opacity="0.55" />
        <path d="M68 54 Q80 65 92 54" stroke="${c.icing}" stroke-width="3.8" fill="none" stroke-linecap="round" />
        <!-- Bow tie & glossy gumdrop buttons -->
        <polygon points="80,75 68,69 68,81" fill="#1D6347" /><polygon points="80,75 92,69 92,81" fill="#1D6347" />
        <circle cx="80" cy="75" r="3.5" fill="#E8C56B" />
        <circle cx="80" cy="96" r="5.5" fill="${c.buttons}" stroke="#7A101B" stroke-width="1" /><circle cx="78.5" cy="94.5" r="1.5" fill="#FFD6DB" />
        <circle cx="80" cy="114" r="5.5" fill="#1D6347" stroke="#0C3424" stroke-width="1" /><circle cx="78.5" cy="112.5" r="1.5" fill="#BCE8D3" />
      </svg>`,
  },

  // ================= FRAMES, ELEGANT, STAMPS, CRAFTS =================
  {
    id: 'frame_gold_deco',
    name: 'Marco dorado elegante',
    nameEu: 'Urrezko marko dotorea',
    nameEn: 'Elegant gold frame',
    category: 'frames',
    darkPreview: true,
    tags: ['marco', 'dorado', 'elegante', 'borde'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#DFC075' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <defs>
          <linearGradient id="fgd_gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF0BA" />
            <stop offset="45%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#9A7222" />
          </linearGradient>
        </defs>
        <rect x="14" y="14" width="372" height="272" fill="none" stroke="url(#fgd_gold)" stroke-width="3.2" />
        <rect x="24" y="24" width="352" height="252" fill="none" stroke="${c.primary}" stroke-width="1.3" opacity="0.78" />
        <path d="M14 48 L48 14 M352 14 L386 48 M14 252 L48 286 M352 286 L386 252" stroke="url(#fgd_gold)" stroke-width="2.6" />
        <circle cx="24" cy="24" r="4" fill="#FFF0BA" />
        <circle cx="376" cy="24" r="4" fill="#FFF0BA" />
        <circle cx="24" cy="276" r="4" fill="#FFF0BA" />
        <circle cx="376" cy="276" r="4" fill="#FFF0BA" />
        <path d="M200 4 L204 12 L212 14 L204 16 L200 24 L196 16 L188 14 L196 12 Z" fill="url(#fgd_gold)" />
        <path d="M200 276 L204 284 L212 286 L204 288 L200 296 L196 288 L188 286 L196 284 Z" fill="url(#fgd_gold)" />
      </svg>`,
  },
  {
    id: 'elegant_divider',
    name: 'Filigrana dorada navideña',
    nameEu: 'Urrezko filigrana',
    nameEn: 'Golden filigree divider',
    category: 'elegant',
    darkPreview: true,
    tags: ['decoracion', 'dorado', 'elegante', 'separador'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#DFC075' },
    viewBox: '0 0 320 50',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 50">
        <defs>
          <linearGradient id="ed_gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${c.primary}" stop-opacity="0.2" />
            <stop offset="50%" stop-color="#FFF2C2" />
            <stop offset="100%" stop-color="${c.primary}" stop-opacity="0.2" />
          </linearGradient>
        </defs>
        <line x1="12" y1="25" x2="128" y2="25" stroke="url(#ed_gold)" stroke-width="2.2" />
        <line x1="192" y1="25" x2="308" y2="25" stroke="url(#ed_gold)" stroke-width="2.2" />
        <path d="M110 25 Q122 14 134 25 Q122 36 110 25" fill="none" stroke="${c.primary}" stroke-width="1.6" />
        <path d="M210 25 Q198 14 186 25 Q198 36 210 25" fill="none" stroke="${c.primary}" stroke-width="1.6" />
        <path d="M160 4 L165.5 19.5 L181 25 L165.5 30.5 L160 46 L154.5 30.5 L139 25 L154.5 19.5 Z" fill="${c.primary}" stroke="#FFF7DA" stroke-width="0.8" />
        <circle cx="128" cy="25" r="3.2" fill="#FFF2C2" />
        <circle cx="192" cy="25" r="3.2" fill="#FFF2C2" />
      </svg>`,
  },
  {
    id: 'stamp_gabon_post',
    name: 'Sello postal Gabonak',
    nameEu: 'Gabonak posta-zigilua',
    nameEn: 'Gabonak postage stamp',
    category: 'stamps',
    tags: ['sello', 'postal', 'vintage', 'gabonak'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { ink: '#B91C2E', paper: '#FAF5E8' },
    viewBox: '0 0 160 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
        <defs>
          <radialGradient id="sgp_paper" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${c.paper}" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#EAE0CA" stop-opacity="0.85" />
          </radialGradient>
        </defs>
        <circle cx="80" cy="80" r="70" fill="url(#sgp_paper)" stroke="${c.ink}" stroke-width="3.5" stroke-dasharray="8 4" />
        <circle cx="80" cy="80" r="59" fill="none" stroke="${c.ink}" stroke-width="2" />
        <circle cx="80" cy="80" r="53" fill="none" stroke="${c.ink}" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.7" />
        <polygon points="80,38 86,55 104,55 89,65 95,82 80,72 65,82 71,65 56,55 74,55" fill="${c.ink}" />
        <text x="80" y="106" text-anchor="middle" font-family="serif" font-weight="700" font-size="15" letter-spacing="2.5" fill="${c.ink}">GABONAK</text>
        <text x="80" y="122" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="10" letter-spacing="1.6" fill="${c.ink}">POSTA · 2026</text>
      </svg>`,
  },
  {
    id: 'craft_washi_tape',
    name: 'Cinta decorativa washi',
    nameEu: 'Washi zinta apaingarria',
    nameEn: 'Festive washi tape',
    category: 'crafts',
    tags: ['manualidades', 'cinta', 'washi', 'papel'],
    style: 'craft',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#C82333', pattern: '#F6E3B4' },
    viewBox: '0 0 220 54',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 54">
        <defs>
          <linearGradient id="cwt_bg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${c.primary}" stop-opacity="0.92" />
            <stop offset="50%" stop-color="#D93646" stop-opacity="0.88" />
            <stop offset="100%" stop-color="${c.primary}" stop-opacity="0.92" />
          </linearGradient>
        </defs>
        <polygon points="8,7 212,7 204,17 214,27 204,37 212,47 8,47 16,37 6,27 16,17" fill="url(#cwt_bg)" stroke="rgba(90,12,18,0.28)" stroke-width="1" />
        <g stroke="${c.pattern}" stroke-width="2.8" opacity="0.72">
          <line x1="28" y1="9" x2="18" y2="45" />
          <line x1="56" y1="9" x2="46" y2="45" />
          <line x1="84" y1="9" x2="74" y2="45" />
          <line x1="112" y1="9" x2="102" y2="45" />
          <line x1="140" y1="9" x2="130" y2="45" />
          <line x1="168" y1="9" x2="158" y2="45" />
          <line x1="196" y1="9" x2="186" y2="45" />
        </g>
        <line x1="14" y1="12" x2="206" y2="12" stroke="#FFFFFF" stroke-width="1.2" opacity="0.28" />
      </svg>`,
  },
  {
    id: 'craft_felt_heart',
    name: 'Corazón de fieltro cosido',
    nameEu: 'Josita dagoen feltrozko bihotza',
    nameEn: 'Stitched felt heart',
    category: 'crafts',
    tags: ['manualidades', 'fieltro', 'corazon', 'recorte'],
    style: 'craft',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B91C2E', stitch: '#FAF3E0' },
    viewBox: '0 0 160 150',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 150">
        <defs>
          <radialGradient id="cfh_puff" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#E33B4D" />
            <stop offset="55%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#740E1A" />
          </radialGradient>
        </defs>
        <path d="M80 137 C34 105 14 76 14 48 C14 26 32 12 52 12 C65 12 75 20 80 30 C85 20 95 12 108 12 C128 12 146 26 146 48 C146 76 126 105 80 137 Z" fill="url(#cfh_puff)" stroke="#5E0A13" stroke-width="2" />
        <path d="M80 124 C42 96 24 72 24 48 C24 32 37 22 52 22 C63 22 73 29 80 40 C87 29 97 22 108 22 C123 22 136 32 136 48 C136 72 118 96 80 124 Z" fill="none" stroke="${c.stitch}" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" />
        <!-- Wooden craft button & holly accent -->
        <ellipse cx="96" cy="54" rx="12" ry="6" transform="rotate(-24 96 54)" fill="#1E6045" stroke="#0C3022" stroke-width="1" />
        <circle cx="80" cy="60" r="10" fill="#C48F5A" stroke="#7A522B" stroke-width="1.5" />
        <circle cx="77" cy="58" r="1.6" fill="#543518" /><circle cx="83" cy="58" r="1.6" fill="#543518" />
        <circle cx="77" cy="63" r="1.6" fill="#543518" /><circle cx="83" cy="63" r="1.6" fill="#543518" />
      </svg>`,
  },
  ...SVG_EXPANSION_ASSETS,
];

export function getAssetById(id: string): SvgAssetManifestEntry | undefined {
  return SVG_ASSET_MANIFEST.find((a) => a.id === id);
}

export function getCharactersByStyle(style?: CharacterArtStyle): SvgAssetManifestEntry[] {
  const chars = SVG_ASSET_MANIFEST.filter((a) => a.isCharacter);
  if (!style) return chars;
  return chars.filter((a) => a.artStyle === style);
}

export function buildAssetDataUrl(assetId: string, colorOverrides?: Record<string, string>): string {
  const asset = getAssetById(assetId);
  if (!asset) return '';
  const colors = { ...asset.defaultColors, ...(colorOverrides || {}) };
  const svgStr = asset.renderSvg(colors).trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
}
