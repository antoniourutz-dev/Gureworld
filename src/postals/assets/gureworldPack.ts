import type { SvgAssetManifestEntry } from './svgLibrary';

/**
 * Exclusive Gureworld Valley vector sticker & character pack
 * (Kimu, Galtzagorri, Gernika Oak, Golden Lauburu, Doinu Music, Ku Compass, Valley Stamp & Medal).
 */
export const GUREWORLD_VALLEY_ASSETS: SvgAssetManifestEntry[] = [
  {
    id: 'gw_kimu_guide',
    name: 'Kimu · Guardián del Valle',
    nameEu: 'Kimu · Haraneko Zaindaria',
    nameEn: 'Kimu · Valley Spirit',
    category: 'basque',
    tags: ['gureworld', 'kimu', 'valle', 'mascota', 'guardian', 'harana'],
    style: 'basque',
    artStyle: 'storybook',
    isCharacter: true,
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#2EA873', accent: '#FBBF24', eye: '#0E2433' },
    viewBox: '0 0 180 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
        <defs>
          <radialGradient id="kimu_body" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#6EE7B7" />
            <stop offset="55%" stop-color="${c.primary}" />
            <stop offset="100%" stop-color="#135E46" />
          </radialGradient>
        </defs>
        <!-- Orbiting golden halo ring -->
        <ellipse cx="90" cy="112" rx="74" ry="22" transform="rotate(-14 90 112)" fill="none" stroke="${c.accent}" stroke-width="6.5" opacity="0.92" />
        <!-- Sprouting leaves on crown -->
        <path d="M90 54 C84 28 60 16 46 28 C54 46 72 56 90 56 Z" fill="#4ADE80" stroke="#135E46" stroke-width="2.5" />
        <path d="M90 54 C98 22 126 12 138 26 C128 46 108 56 90 56 Z" fill="#22C55E" stroke="#135E46" stroke-width="2.5" />
        <!-- Luminous body orb -->
        <circle cx="90" cy="106" r="52" fill="url(#kimu_body)" stroke="#0E4B38" stroke-width="3" />
        <!-- Soft belly highlight -->
        <ellipse cx="74" cy="84" rx="18" ry="11" transform="rotate(-24 74 84)" fill="#FFFFFF" opacity="0.28" />
        <!-- Warm expressive eyes & smile -->
        <circle cx="72" cy="102" r="8.5" fill="${c.eye}" />
        <circle cx="108" cy="102" r="8.5" fill="${c.eye}" />
        <circle cx="75" cy="99" r="3" fill="#FFFFFF" />
        <circle cx="111" cy="99" r="3" fill="#FFFFFF" />
        <ellipse cx="58" cy="114" rx="8" ry="4.5" fill="#F472B6" opacity="0.52" />
        <ellipse cx="122" cy="114" rx="8" ry="4.5" fill="#F472B6" opacity="0.52" />
        <path d="M79 118 Q90 128 101 118" fill="none" stroke="${c.eye}" stroke-width="3.5" stroke-linecap="round" />
        <!-- Sparkles -->
        <path d="M150 56 L154 66 L164 70 L154 74 L150 84 L146 74 L136 70 L146 66 Z" fill="${c.accent}" />
        <circle cx="28" cy="76" r="4.5" fill="${c.accent}" />
      </svg>`,
  },
  {
    id: 'gw_galtzagorri',
    name: 'Galtzagorri del Valle',
    nameEu: 'Haraneko Galtzagorria',
    nameEn: 'Basque Galtzagorri',
    category: 'basque',
    tags: ['gureworld', 'galtzagorri', 'mitologia', 'vasco', 'euskara', 'duende'],
    style: 'basque',
    artStyle: 'storybook',
    isCharacter: true,
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#DC2626', accent: '#FBBF24', tunic: '#FAF3E0' },
    viewBox: '0 0 170 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 190">
        <!-- Pointed red Basque cap -->
        <path d="M52 72 C56 32 92 14 128 24 C108 38 112 58 118 72 Z" fill="${c.primary}" stroke="#7F1D1D" stroke-width="2.5" />
        <circle cx="128" cy="24" r="7" fill="${c.accent}" />
        <!-- Face -->
        <circle cx="85" cy="84" r="28" fill="#FBD5B5" stroke="#8C5A3C" stroke-width="2" />
        <circle cx="75" cy="82" r="4" fill="#1E293B" /><circle cx="95" cy="82" r="4" fill="#1E293B" />
        <circle cx="76.5" cy="80.5" r="1.4" fill="#FFF" /><circle cx="96.5" cy="80.5" r="1.4" fill="#FFF" />
        <path d="M77 95 Q85 102 93 95" fill="none" stroke="#8C3B2B" stroke-width="2.6" stroke-linecap="round" />
        <!-- Cream blouse + iconic red trousers (galtza gorriak) -->
        <rect x="64" y="110" width="42" height="24" rx="10" fill="${c.tunic}" stroke="#8C5A3C" stroke-width="2" />
        <path d="M64 130 L106 130 L110 166 L90 166 L85 148 L80 166 L60 166 Z" fill="${c.primary}" stroke="#7F1D1D" stroke-width="2.5" />
        <!-- Glowing golden lantern in hand -->
        <line x1="108" y1="120" x2="132" y2="114" stroke="#8C5A3C" stroke-width="4" stroke-linecap="round" />
        <circle cx="136" cy="126" r="15" fill="${c.accent}" opacity="0.32" />
        <rect x="129" y="116" width="14" height="19" rx="4" fill="${c.accent}" stroke="#92400E" stroke-width="2" />
      </svg>`,
  },
  {
    id: 'gw_gernika_oak',
    name: 'Roble de Gernika',
    nameEu: 'Gernikako Haritza',
    nameEn: 'Gernika Oak Tree',
    category: 'trees',
    tags: ['gureworld', 'roble', 'haritza', 'gernika', 'vasco', 'natura', 'valle'],
    style: 'basque',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#1E824C', highlight: '#4ADE80', trunk: '#6B4226' },
    viewBox: '0 0 200 200',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <!-- Rolling meadow base -->
        <ellipse cx="100" cy="176" rx="74" ry="14" fill="#86EFAC" opacity="0.55" />
        <!-- Sturdy Basque oak trunk -->
        <path d="M84 176 C86 142 88 120 82 96 L118 96 C112 120 114 142 118 176 Z" fill="${c.trunk}" stroke="#432818" stroke-width="2.5" />
        <path d="M92 120 L66 96 M108 118 L134 94" stroke="${c.trunk}" stroke-width="7" stroke-linecap="round" />
        <!-- Layered lush oak canopy -->
        <circle cx="66" cy="84" r="34" fill="${c.primary}" />
        <circle cx="134" cy="84" r="34" fill="${c.primary}" />
        <circle cx="100" cy="56" r="42" fill="#279B5C" />
        <circle cx="80" cy="70" r="24" fill="${c.highlight}" opacity="0.55" />
        <circle cx="122" cy="68" r="20" fill="${c.highlight}" opacity="0.45" />
        <!-- Golden acorns & valley sparkles -->
        <circle cx="72" cy="96" r="5" fill="#FBBF24" />
        <circle cx="126" cy="92" r="5" fill="#FBBF24" />
        <circle cx="102" cy="48" r="4.5" fill="#FDE68A" />
      </svg>`,
  },
  {
    id: 'gw_lauburu_gold',
    name: 'Lauburu Dorado',
    nameEu: 'Urrezko Lauburua',
    nameEn: 'Golden Lauburu',
    category: 'basque',
    tags: ['gureworld', 'lauburu', 'vasco', 'euskadi', 'oro', 'sello'],
    style: 'elegant',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#D4A64A', secondary: '#0E4B38' },
    viewBox: '0 0 180 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <circle cx="90" cy="90" r="78" fill="${c.secondary}" stroke="${c.primary}" stroke-width="5" />
        <circle cx="90" cy="90" r="68" fill="none" stroke="${c.primary}" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.7" />
        <g transform="translate(90 90)" fill="${c.primary}">
          <path d="M0 0 C0 -26 24 -44 42 -26 C56 -12 36 10 18 0 C10 -5 6 -12 0 0 Z" />
          <path d="M0 0 C0 -26 24 -44 42 -26 C56 -12 36 10 18 0 C10 -5 6 -12 0 0 Z" transform="rotate(90)" />
          <path d="M0 0 C0 -26 24 -44 42 -26 C56 -12 36 10 18 0 C10 -5 6 -12 0 0 Z" transform="rotate(180)" />
          <path d="M0 0 C0 -26 24 -44 42 -26 C56 -12 36 10 18 0 C10 -5 6 -12 0 0 Z" transform="rotate(270)" />
          <circle cx="0" cy="0" r="8" fill="#FFF8DC" />
        </g>
      </svg>`,
  },
  {
    id: 'gw_doinu_harp',
    name: 'Notas de Doinu',
    nameEu: 'Doinuko Notak',
    nameEn: 'Doinu Musical Notes',
    category: 'stars',
    tags: ['gureworld', 'doinu', 'musica', 'notas', 'concierto', 'melodia'],
    style: 'playful',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#F59E0B', accent: '#38BDF8' },
    viewBox: '0 0 180 160',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 160">
        <!-- Flowing golden staff ribbon -->
        <path d="M16 110 Q60 72 104 94 T166 56" fill="none" stroke="${c.accent}" stroke-width="4" opacity="0.55" />
        <path d="M16 122 Q60 84 104 106 T166 68" fill="none" stroke="${c.primary}" stroke-width="3" opacity="0.45" />
        <!-- Beamed eighth notes -->
        <path d="M54 114 L54 44 L118 30 L118 98" fill="none" stroke="${c.primary}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse cx="44" cy="116" rx="16" ry="11" transform="rotate(-18 44 116)" fill="${c.primary}" />
        <ellipse cx="108" cy="100" rx="16" ry="11" transform="rotate(-18 108 100)" fill="${c.primary}" />
        <!-- Sparkling accent notes -->
        <path d="M142 36 L146 46 L156 50 L146 54 L142 64 L138 54 L128 50 L138 46 Z" fill="#FDE047" />
        <circle cx="84" cy="70" r="5" fill="${c.accent}" />
      </svg>`,
  },
  {
    id: 'gw_ku_compass',
    name: 'Compás Áureo de Ku',
    nameEu: 'Kuren Urrezko Konpasa',
    nameEn: 'Ku Golden Compass',
    category: 'stars',
    tags: ['gureworld', 'ku', 'matematicas', 'estrella', 'brujula', 'explorador'],
    style: 'elegant',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#38BDF8', accent: '#FBBF24' },
    viewBox: '0 0 180 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <circle cx="90" cy="90" r="72" fill="#0F2942" stroke="${c.accent}" stroke-width="5" />
        <circle cx="90" cy="90" r="58" fill="none" stroke="${c.primary}" stroke-width="2" opacity="0.7" />
        <polygon points="90,16 106,74 164,90 106,106 90,164 74,106 16,90 74,74" fill="${c.accent}" />
        <polygon points="90,34 100,80 146,90 100,100 90,146 80,100 34,90 80,80" fill="${c.primary}" />
        <circle cx="90" cy="90" r="12" fill="#FFFBEB" stroke="#0F2942" stroke-width="3" />
      </svg>`,
  },
  {
    id: 'gw_valley_stamp',
    name: 'Sello Postal · Gureworld',
    nameEu: 'Gureworld Zigilua',
    nameEn: 'Gureworld Postmark Stamp',
    category: 'stamps',
    tags: ['gureworld', 'sello', 'postal', 'valle', 'ikasigune', 'correo'],
    style: 'classic',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#0D7A5B', accent: '#D4A64A', paper: '#FFF8DF' },
    viewBox: '0 0 190 150',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 150">
        <rect x="10" y="10" width="170" height="130" rx="10" fill="${c.paper}" stroke="${c.accent}" stroke-width="5" stroke-dasharray="10 6" />
        <rect x="22" y="22" width="146" height="106" rx="6" fill="none" stroke="${c.primary}" stroke-width="2.5" />
        <!-- Valley hills silhouette inside stamp -->
        <path d="M26 104 Q66 58 104 88 T164 84 L164 124 L26 124 Z" fill="${c.primary}" opacity="0.88" />
        <circle cx="134" cy="48" r="14" fill="${c.accent}" />
        <text x="95" y="114" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16" fill="#FFF8DF" letter-spacing="1.5">GUREWORLD</text>
      </svg>`,
  },
  {
    id: 'gw_explorer_medal',
    name: 'Medalla de Explorador',
    nameEu: 'Esploratzaile Domina',
    nameEn: 'Explorer Medal',
    category: 'elegant',
    tags: ['gureworld', 'medalla', 'diploma', 'premio', 'estrella', 'ikasigune'],
    style: 'elegant',
    format: 'svg',
    author: 'Gureworld',
    license: 'Gureworld Original',
    defaultColors: { primary: '#F59E0B', ribbon: '#0D7A5B' },
    viewBox: '0 0 160 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 190">
        <!-- Ribbons -->
        <polygon points="48,110 74,110 62,180 46,166 32,176" fill="${c.ribbon}" />
        <polygon points="112,110 86,110 98,180 114,166 128,176" fill="${c.ribbon}" />
        <!-- Gold medallion -->
        <circle cx="80" cy="76" r="54" fill="${c.primary}" stroke="#92400E" stroke-width="4" />
        <circle cx="80" cy="76" r="44" fill="#FEF3C7" stroke="${c.primary}" stroke-width="3" />
        <!-- Knowledge Star -->
        <polygon points="80,40 90,64 116,66 96,83 102,108 80,94 58,108 64,83 44,66 70,64" fill="${c.primary}" stroke="#B45309" stroke-width="2" />
      </svg>`,
  },
];
