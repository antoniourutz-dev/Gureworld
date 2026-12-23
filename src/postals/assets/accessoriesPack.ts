import type { SvgAssetManifestEntry } from './svgLibrary';

const svgWrap = (body: string, vb = '0 0 200 200') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;

type RawAccessoryEntry = Omit<SvgAssetManifestEntry, 'style' | 'format' | 'author' | 'license'> & {
  style?: SvgAssetManifestEntry['style'];
};

const RAW_ACCESSORIES: RawAccessoryEntry[] = [
  // ======================================================
  // 1. STUDIO-ILLUSTRATED DELUXE PROPS (GOUACHE RASTER)
  // ======================================================
  {
    id: 'elem_christmas_tree_deluxe',
    name: 'Abeto de gala ilustrado',
    nameEu: 'Gabonetako izei ilustratua',
    nameEn: 'Deluxe Storybook Fir Tree',
    category: 'trees',
    darkPreview: true,
    imageUrl: '/postals/stickers/elem_christmas_tree_deluxe_1797402680451.webp',
    tags: ['arbol', 'abeto', 'ilustrado', 'lujo', 'luces', 'estrella', 'tree', 'deluxe'],
    viewBox: '0 0 300 400',
    defaultColors: { primary: '#18543C', gold: '#DFC075', red: '#B91C2E' },
    renderSvg: (c) =>
      svgWrap(
        `<polygon points="150,24 55,330 245,330" fill="${c.primary}"/><circle cx="150" cy="30" r="14" fill="${c.gold}"/>`,
        '0 0 300 400'
      ),
  },
  {
    id: 'elem_cozy_cabin_deluxe',
    name: 'Cabaña nevada ilustrada',
    nameEu: 'Elurretako txabola ilustratua',
    nameEn: 'Deluxe Snowy Timber Chalet',
    category: 'houses',
    darkPreview: true,
    imageUrl: '/postals/stickers/elem_cozy_cabin_deluxe_1797402680562.webp',
    tags: ['casa', 'cabana', 'nieve', 'chimenea', 'invierno', 'cabin', 'chalet'],
    viewBox: '0 0 400 300',
    defaultColors: { wood: '#6F4A2D', snow: '#FFFFFF', glow: '#F7C862' },
    renderSvg: (c) =>
      svgWrap(
        `<rect x="90" y="130" width="220" height="130" rx="8" fill="${c.wood}"/><polygon points="70,136 200,52 330,136" fill="${c.snow}"/>`,
        '0 0 400 300'
      ),
  },

  // ======================================================
  // 2. STUDIO-ILLUSTRATED DRESS-UP ACCESSORIES (GOUACHE RASTER)
  // ======================================================
  {
    id: 'acc_santa_hat_deluxe',
    name: 'Gorro de Papá Noel',
    nameEu: 'Aita Noelen txanoa',
    nameEn: 'Velvet Santa Hat',
    category: 'accessories',
    darkPreview: true,
    imageUrl: '/postals/stickers/acc_santa_hat_deluxe_1797402676419.webp',
    tags: ['accesorio', 'gorro', 'papa noel', 'disfraz', 'foto', 'hat', 'santa'],
    viewBox: '0 0 240 240',
    defaultColors: { red: '#B91C2E', fur: '#FAF5EB', gold: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M40 165 Q95 40 195 112 L175 165 Z" fill="${c.red}"/><rect x="30" y="155" width="155" height="36" rx="18" fill="${c.fur}"/>`,
        '0 0 240 240'
      ),
  },
  {
    id: 'acc_txapela_vasca',
    name: 'Txapela vasca festiva',
    nameEu: 'Euskal txapela gorostiarekin',
    nameEn: 'Festive Basque Txapela',
    category: 'accessories',
    darkPreview: false,
    imageUrl: '/postals/stickers/acc_txapela_vasca_1797402676405.webp',
    tags: ['accesorio', 'txapela', 'olentzero', 'vasco', 'boina', 'disfraz', 'foto'],
    viewBox: '0 0 240 240',
    defaultColors: { wool: '#242B34', holly: '#1F6A4A', berry: '#B91C2E' },
    renderSvg: (c) =>
      svgWrap(
        `<ellipse cx="120" cy="126" rx="88" ry="46" fill="${c.wool}"/><circle cx="165" cy="128" r="8" fill="${c.berry}"/>`,
        '0 0 240 240'
      ),
  },
  {
    id: 'acc_reindeer_antlers',
    name: 'Diadema cuernos de reno',
    nameEu: 'Elur-oreinaren diadema',
    nameEn: 'Reindeer Antlers Headband',
    category: 'accessories',
    darkPreview: true,
    imageUrl: '/postals/stickers/acc_reindeer_antlers_1797402680756.webp',
    tags: ['accesorio', 'reno', 'diadema', 'cuernos', 'disfraz', 'foto', 'antlers'],
    viewBox: '0 0 240 240',
    defaultColors: { antler: '#7B4A27', red: '#B91C2E', gold: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M62 200 C54 115 90 95 120 95 C150 95 186 115 178 200" fill="none" stroke="${c.red}" stroke-width="12" stroke-linecap="round"/>`,
        '0 0 240 240'
      ),
  },
  {
    id: 'acc_golden_crown',
    name: 'Corona real de Reyes',
    nameEu: 'Errege Magoen koroa',
    nameEn: 'Royal Three Kings Crown',
    category: 'accessories',
    darkPreview: true,
    imageUrl: '/postals/stickers/acc_golden_crown_1797402679256.webp',
    tags: ['accesorio', 'corona', 'reyes magos', 'oro', 'disfraz', 'foto', 'crown'],
    viewBox: '0 0 240 240',
    defaultColors: { gold: '#DFC075', velvet: '#9E1929', gem: '#2A78D4' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M40 165 L52 84 L95 118 L120 62 L145 118 L188 84 L200 165 Z" fill="${c.gold}" stroke="#6B4A14" stroke-width="4"/>`,
        '0 0 240 240'
      ),
  },

  // ======================================================
  // 3. CRISP VECTOR DRESS-UP & EDITORIAL ACCESSORIES (12)
  // ======================================================
  {
    id: 'acc_scarf_tartan',
    name: 'Bufanda escocesa roja',
    nameEu: 'Bufanda gorri koadroduna',
    nameEn: 'Tartan Holiday Scarf',
    category: 'accessories',
    tags: ['accesorio', 'bufanda', 'abrigo', 'disfraz', 'scarf'],
    viewBox: '0 0 220 150',
    defaultColors: { primary: '#B91C2E', stripe: '#18543C', gold: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<defs><linearGradient id="scRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D93648"/><stop offset="100%" stop-color="${c.primary}"/></linearGradient></defs>
        <path d="M22 42 Q110 72 198 42 Q204 62 192 78 Q110 105 28 78 Q16 62 22 42 Z" fill="url(#scRed)" stroke="#5E1019" stroke-width="3"/>
        <path d="M138 66 L176 62 L188 130 L146 136 Z" fill="${c.primary}" stroke="#5E1019" stroke-width="3"/>
        <path d="M42 54 Q110 76 178 54" fill="none" stroke="${c.stripe}" stroke-width="7" opacity="0.82"/>
        <path d="M42 64 Q110 86 178 64" fill="none" stroke="${c.gold}" stroke-width="2.5" stroke-dasharray="8 6"/>
        <line x1="152" y1="74" x2="160" y2="128" stroke="${c.stripe}" stroke-width="6"/>
        <line x1="168" y1="72" x2="176" y2="126" stroke="${c.gold}" stroke-width="2.5"/>
        <g stroke="#5E1019" stroke-width="2.5" stroke-linecap="round">
          <line x1="150" y1="135" x2="148" y2="145"/><line x1="160" y1="134" x2="159" y2="145"/>
          <line x1="170" y1="133" x2="170" y2="144"/><line x1="180" y1="131" x2="181" y2="142"/>
        </g>`,
        '0 0 220 150'
      ),
  },
  {
    id: 'acc_scarf_nordic',
    name: 'Bufanda nórdica tejida',
    nameEu: 'Bufanda nordiko ehundua',
    nameEn: 'Nordic Knitted Scarf',
    category: 'accessories',
    tags: ['accesorio', 'bufanda', 'nordico', 'invierno', 'scarf'],
    viewBox: '0 0 220 150',
    defaultColors: { primary: '#1E5245', cream: '#FAF5EB', red: '#C5303F' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M22 42 Q110 74 198 42 Q204 62 192 78 Q110 108 28 78 Q16 62 22 42 Z" fill="${c.primary}" stroke="#0F2D25" stroke-width="3"/>
        <path d="M48 68 L88 74 L74 138 L34 130 Z" fill="${c.primary}" stroke="#0F2D25" stroke-width="3"/>
        <path d="M36 58 Q110 84 184 58" fill="none" stroke="${c.cream}" stroke-width="6" stroke-dasharray="10 8"/>
        <path d="M38 70 Q110 96 182 70" fill="none" stroke="${c.red}" stroke-width="3" stroke-dasharray="6 6"/>
        <polygon points="62,92 69,102 62,112 55,102" fill="${c.cream}"/>
        <circle cx="62" cy="102" r="3" fill="${c.red}"/>
        <g stroke="${c.cream}" stroke-width="2.5" stroke-linecap="round">
          <line x1="39" y1="131" x2="36" y2="143"/><line x1="50" y1="133" x2="48" y2="145"/>
          <line x1="61" y1="135" x2="59" y2="146"/><line x1="71" y1="137" x2="70" y2="147"/>
        </g>`,
        '0 0 220 150'
      ),
  },
  {
    id: 'acc_sunglasses_festive',
    name: 'Gafas estrella festivas',
    nameEu: 'Izar-betaurreko dibertigarriak',
    nameEn: 'Festive Star Sunglasses',
    category: 'accessories',
    tags: ['accesorio', 'gafas', 'estrella', 'divertido', 'foto', 'sunglasses'],
    viewBox: '0 0 220 100',
    defaultColors: { frame: '#DFC075', lens: '#173A54', shine: '#FFFFFF' },
    renderSvg: (c) =>
      svgWrap(
        `<g stroke="#6B4A14" stroke-width="3" stroke-linejoin="round">
          <polygon points="56,14 68,38 96,41 74,58 80,86 56,72 32,86 38,58 16,41 44,38" fill="${c.frame}"/>
          <polygon points="164,14 176,38 204,41 182,58 188,86 164,72 140,86 146,58 124,41 152,38" fill="${c.frame}"/>
        </g>
        <path d="M88 46 Q110 38 132 46" fill="none" stroke="${c.frame}" stroke-width="7" stroke-linecap="round"/>
        <polygon points="56,24 64,42 84,44 69,56 73,76 56,66 39,76 43,56 28,44 48,42" fill="${c.lens}"/>
        <polygon points="164,24 172,42 192,44 177,56 181,76 164,66 147,76 151,56 136,44 156,42" fill="${c.lens}"/>
        <line x1="42" y1="45" x2="54" y2="33" stroke="${c.shine}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        <line x1="150" y1="45" x2="162" y2="33" stroke="${c.shine}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`,
        '0 0 220 100'
      ),
  },
  {
    id: 'acc_bowtie_velvet',
    name: 'Pajarita de terciopelo',
    nameEu: 'Belusezko tximeleta-begizta',
    nameEn: 'Crimson Velvet Bowtie',
    category: 'accessories',
    tags: ['accesorio', 'pajarita', 'lazo', 'gala', 'elegante', 'bowtie'],
    viewBox: '0 0 200 120',
    defaultColors: { primary: '#B91C2E', shade: '#6E101B', gold: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M100 60 L30 22 Q16 60 30 98 Z" fill="${c.primary}" stroke="${c.shade}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M100 60 L170 22 Q184 60 170 98 Z" fill="${c.primary}" stroke="${c.shade}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M44 46 L86 58 M44 74 L86 62 M156 46 L114 58 M156 74 L114 62" stroke="${c.shade}" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>
        <rect x="86" y="42" width="28" height="36" rx="10" fill="${c.gold}" stroke="#6B4A14" stroke-width="3"/>`,
        '0 0 200 120'
      ),
  },
  {
    id: 'acc_beard_santa',
    name: 'Barba y bigote de Noel',
    nameEu: 'Aita Noelen bizarra',
    nameEn: 'Fluffy Santa Beard',
    category: 'accessories',
    darkPreview: true,
    tags: ['accesorio', 'barba', 'bigote', 'papa noel', 'disfraz', 'foto', 'beard'],
    viewBox: '0 0 220 180',
    defaultColors: { fur: '#FAF7F0', shade: '#DED6C6', outline: '#5C4D42' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M28 42 Q20 105 56 142 Q110 176 164 142 Q200 105 192 42 Q175 68 152 62 Q132 54 110 66 Q88 54 68 62 Q45 68 28 42 Z" fill="${c.fur}" stroke="${c.outline}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M42 54 Q76 34 110 56 Q144 34 178 54 Q164 82 126 76 Q114 74 110 66 Q106 74 94 76 Q56 82 42 54 Z" fill="#FFFFFF" stroke="${c.outline}" stroke-width="3"/>
        <path d="M72 118 Q110 142 148 118" fill="none" stroke="${c.shade}" stroke-width="4" stroke-linecap="round"/>`,
        '0 0 220 180'
      ),
  },
  {
    id: 'acc_angel_halo',
    name: 'Aureola dorada brillante',
    nameEu: 'Urrezko aureola distiratsua',
    nameEn: 'Golden Angel Halo',
    category: 'accessories',
    darkPreview: true,
    tags: ['accesorio', 'aureola', 'angel', 'oro', 'halo'],
    viewBox: '0 0 220 100',
    defaultColors: { gold: '#F7D87C', glow: '#FFF3C4' },
    renderSvg: (c) =>
      svgWrap(
        `<defs><filter id="haloGlow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
        <ellipse cx="110" cy="52" rx="82" ry="22" fill="none" stroke="${c.glow}" stroke-width="14" opacity="0.45" filter="url(#haloGlow)"/>
        <ellipse cx="110" cy="52" rx="82" ry="22" fill="none" stroke="${c.gold}" stroke-width="8"/>
        <ellipse cx="110" cy="50" rx="82" ry="22" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.8"/>`,
        '0 0 220 100'
      ),
  },
  {
    id: 'acc_angel_wings',
    name: 'Alas de ángel perladas',
    nameEu: 'Aingeru hegoak',
    nameEn: 'Pearly Angel Wings',
    category: 'accessories',
    darkPreview: true,
    tags: ['accesorio', 'alas', 'angel', 'belen', 'wings'],
    viewBox: '0 0 260 150',
    defaultColors: { feather: '#FAF7F0', gold: '#DFC075', outline: '#8B7968' },
    renderSvg: (c) =>
      svgWrap(
        `<g fill="${c.feather}" stroke="${c.outline}" stroke-width="3" stroke-linejoin="round">
          <path d="M122 86 C86 30 34 12 16 32 C10 52 24 72 44 76 C22 84 22 104 42 110 C32 124 50 138 74 128 C94 120 112 104 122 86 Z"/>
          <path d="M138 86 C174 30 226 12 244 32 C250 52 236 72 216 76 C238 84 238 104 218 110 C228 124 210 138 186 128 C166 120 148 104 138 86 Z"/>
        </g>
        <path d="M36 46 Q74 56 108 82 M42 82 Q78 86 110 92 M224 46 Q186 56 152 82 M218 82 Q182 86 150 92" fill="none" stroke="${c.gold}" stroke-width="2.5" stroke-linecap="round"/>`,
        '0 0 260 150'
      ),
  },
  {
    id: 'acc_magic_wand',
    name: 'Varita estrella mágica',
    nameEu: 'Izar-makila magikoa',
    nameEn: 'Golden Star Magic Wand',
    category: 'accessories',
    darkPreview: true,
    tags: ['accesorio', 'varita', 'estrella', 'magia', 'wand'],
    viewBox: '0 0 200 200',
    defaultColors: { gold: '#F4C857', ribbon: '#C62839', stick: '#FAF5EB' },
    renderSvg: (c) =>
      svgWrap(
        `<line x1="36" y1="168" x2="128" y2="76" stroke="${c.stick}" stroke-width="10" stroke-linecap="round"/>
        <line x1="36" y1="168" x2="128" y2="76" stroke="${c.ribbon}" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
        <path d="M112 92 Q86 108 78 134 M114 96 Q132 118 122 142" fill="none" stroke="${c.ribbon}" stroke-width="4.5" stroke-linecap="round"/>
        <polygon points="140,22 152,54 186,56 159,77 168,110 140,91 112,110 121,77 94,56 128,54" fill="${c.gold}" stroke="#7A5212" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="140" cy="68" r="9" fill="#FFF8D8"/>`,
        '0 0 200 200'
      ),
  },
  {
    id: 'acc_speech_bubble',
    name: 'Bocadillo de cómic',
    nameEu: 'Komiki-bunbuiloa',
    nameEn: 'Comic Speech Bubble',
    category: 'accessories',
    tags: ['accesorio', 'bocadillo', 'comic', 'texto', 'dialogo', 'speech'],
    viewBox: '0 0 240 160',
    defaultColors: { fill: '#FFFDF8', border: '#183C2E', accent: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M36 22 H204 Q224 22 224 42 V98 Q224 118 204 118 H94 L54 146 L62 118 H36 Q16 118 16 98 V42 Q16 22 36 22 Z" fill="${c.fill}" stroke="${c.border}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M36 32 H204 Q214 32 214 42 V98 Q214 108 204 108 H36 Q26 108 26 98 V42 Q26 32 36 32 Z" fill="none" stroke="${c.accent}" stroke-width="2" stroke-dasharray="6 5"/>`,
        '0 0 240 160'
      ),
  },
  {
    id: 'acc_ribbon_banner',
    name: 'Cinta estandarte festiva',
    nameEu: 'Zinta apaingarria',
    nameEn: 'Festive Ribbon Banner',
    category: 'accessories',
    tags: ['accesorio', 'cinta', 'banner', 'cartel', 'texto', 'ribbon'],
    viewBox: '0 0 320 110',
    defaultColors: { primary: '#B91C2E', shade: '#74111D', gold: '#DFC075' },
    renderSvg: (c) =>
      svgWrap(
        `<polygon points="10,44 64,44 64,90 10,90 28,67" fill="${c.shade}"/>
        <polygon points="310,44 256,44 256,90 310,90 292,67" fill="${c.shade}"/>
        <path d="M46 28 Q160 12 274 28 L274 78 Q160 62 46 78 Z" fill="${c.primary}" stroke="#590B14" stroke-width="3"/>
        <path d="M56 36 Q160 22 264 36 M56 70 Q160 56 264 70" fill="none" stroke="${c.gold}" stroke-width="2.5" stroke-dasharray="8 5"/>`,
        '0 0 320 110'
      ),
  },
  {
    id: 'acc_wax_seal_gold',
    name: 'Sello de lacre dorado',
    nameEu: 'Urrezko lakre zigilua',
    nameEn: 'Gold Embossed Wax Seal',
    category: 'accessories',
    darkPreview: true,
    tags: ['accesorio', 'sello', 'lacre', 'oro', 'elegante', 'wax'],
    viewBox: '0 0 180 180',
    defaultColors: { wax: '#B91C2E', gold: '#DFC075', shade: '#6E0E18' },
    renderSvg: (c) =>
      svgWrap(
        `<defs><radialGradient id="waxG" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#DF3D4F"/><stop offset="70%" stop-color="${c.wax}"/><stop offset="100%" stop-color="${c.shade}"/></radialGradient></defs>
        <path d="M90 14 C112 10 132 20 148 34 C164 48 170 72 166 94 C162 118 154 142 132 156 C110 170 80 168 56 158 C32 148 16 124 14 96 C12 68 24 42 46 26 C62 16 74 16 90 14 Z" fill="url(#waxG)" stroke="${c.shade}" stroke-width="3"/>
        <circle cx="90" cy="90" r="54" fill="none" stroke="${c.gold}" stroke-width="3.5" opacity="0.9"/>
        <path d="M90 50 L98 78 L126 90 L98 102 L90 130 L82 102 L54 90 L82 78 Z" fill="${c.gold}"/>`,
        '0 0 180 180'
      ),
  },
  {
    id: 'acc_gift_tag_kraft',
    name: 'Etiqueta de regalo kraft',
    nameEu: 'Kraft opari-etiketa',
    nameEn: 'Kraft Paper Gift Tag',
    category: 'accessories',
    tags: ['accesorio', 'etiqueta', 'regalo', 'kraft', 'artesanal', 'tag'],
    viewBox: '0 0 240 130',
    defaultColors: { kraft: '#DEC196', border: '#8D693E', twine: '#B91C2E' },
    renderSvg: (c) =>
      svgWrap(
        `<path d="M18 65 L52 24 H222 V106 H52 Z" fill="${c.kraft}" stroke="${c.border}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M30 65 L56 34 H212 V96 H56 Z" fill="none" stroke="${c.border}" stroke-width="1.8" stroke-dasharray="6 4"/>
        <circle cx="52" cy="65" r="9" fill="#FAF5EB" stroke="${c.border}" stroke-width="3"/>
        <path d="M46 65 C28 52 14 26 6 12" fill="none" stroke="${c.twine}" stroke-width="4" stroke-linecap="round"/>
        <path d="M84 54 H192 M84 74 H168" stroke="${c.border}" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`,
        '0 0 240 130'
      ),
  },
];

export const ACCESSORIES_AND_PROPS_ASSETS: SvgAssetManifestEntry[] = RAW_ACCESSORIES.map((entry) => ({
  style: 'classic',
  format: 'svg',
  author: 'Gabon Studio',
  license: 'Gabon Studio Original',
  ...entry,
}));
