import type { SvgAssetManifestEntry } from './svgLibrary';

export const SVG_EXPANSION_ASSETS: SvgAssetManifestEntry[] = [
  // ================= BELÉN Y REYES MAGOS (NATIVITY & THREE KINGS) =================
  {
    id: 'char_nativity_holy_family',
    name: 'Sagrada Familia (Belén)',
    nameEu: 'Familia Santua (Jaiotza)',
    nameEn: 'Nativity Holy Family',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['belen', 'sagrada familia', 'maria', 'jose', 'nino jesus', 'pesebre', 'portal', 'personaje'],
    style: 'classic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_nativity_holy_family_1797153441695.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { mary: '#495E8C', joseph: '#A57239', manger: '#7A4C24' },
    viewBox: '0 0 220 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 240">
        <path d="M36 206 C36 120 72 90 92 90 C106 90 118 118 118 206 Z" fill="${c.mary}" />
        <path d="M110 206 C110 100 132 70 156 70 C180 70 192 120 192 206 Z" fill="${c.joseph}" />
        <rect x="74" y="164" width="76" height="44" rx="8" fill="${c.manger}" />
      </svg>`,
  },
  {
    id: 'char_king_melchor',
    name: 'Rey Mago Melchor',
    nameEu: 'Meltxor Errege Magoa',
    nameEn: 'Wise Man King Melchor',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['reyes magos', 'melchor', 'belen', 'oro', 'corona', 'personaje'],
    style: 'classic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_king_melchor_1797153444733.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cloak: '#9E1B2A', gold: '#DFC075', beard: '#ECEEF2' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <path d="M62 110 L138 110 L158 232 L42 232 Z" fill="${c.cloak}" />
        <circle cx="100" cy="76" r="28" fill="#F2C8A4" />
        <path d="M72 80 C72 132 128 132 128 80 Z" fill="${c.beard}" />
        <polygon points="74,54 84,30 100,44 116,30 126,54" fill="${c.gold}" />
      </svg>`,
  },
  {
    id: 'char_king_gaspar',
    name: 'Rey Mago Gaspar',
    nameEu: 'Gaspar Errege Magoa',
    nameEn: 'Wise Man King Gaspar',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['reyes magos', 'gaspar', 'belen', 'incienso', 'corona', 'personaje'],
    style: 'classic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_king_gaspar_1797153444829.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cloak: '#1A5E42', gold: '#DFC075', beard: '#7C4224' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <path d="M62 110 L138 110 L156 232 L44 232 Z" fill="${c.cloak}" />
        <circle cx="100" cy="76" r="28" fill="#F2C8A4" />
        <path d="M74 84 C74 118 126 118 126 84 Z" fill="${c.beard}" />
        <polygon points="74,54 84,30 100,44 116,30 126,54" fill="${c.gold}" />
      </svg>`,
  },
  {
    id: 'char_king_baltasar',
    name: 'Rey Mago Baltasar',
    nameEu: 'Baltasar Errege Magoa',
    nameEn: 'Wise Man King Baltasar',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['reyes magos', 'baltasar', 'belen', 'mirra', 'turbante', 'personaje'],
    style: 'classic',
    format: 'svg',
    imageUrl: '/postals/stickers/char_king_baltasar_1797153447324.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cloak: '#1A3562', gold: '#DFC075', skin: '#6B4229' },
    viewBox: '0 0 200 250',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">
        <path d="M60 110 L140 110 L160 232 L40 232 Z" fill="${c.cloak}" />
        <circle cx="100" cy="78" r="27" fill="${c.skin}" />
        <ellipse cx="100" cy="52" rx="34" ry="20" fill="${c.gold}" />
      </svg>`,
  },
  {
    id: 'char_belen_shepherd',
    name: 'Pastorcillo con ovejita',
    nameEu: 'Artzaina eta arditxoa',
    nameEn: 'Nativity shepherd & lamb',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['belen', 'pastor', 'oveja', 'pesebre', 'portal', 'personaje'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { tunic: '#7A593E', vest: '#F4ECDD', scarf: '#B93E36', wool: '#FAF6EE' },
    viewBox: '0 0 220 230',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 230">
        <defs>
          <linearGradient id="bs_tunic" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#9A7250" />
            <stop offset="100%" stop-color="${c.tunic}" />
          </linearGradient>
          <radialGradient id="bs_wool" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="100%" stop-color="#DDD5C5" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="214" rx="76" ry="9" fill="rgba(22,16,12,0.22)" />
        <!-- Wooden shepherd crook -->
        <path d="M40 208 L40 62 A15 15 0 0 1 68 62" fill="none" stroke="#663E1E" stroke-width="6.5" stroke-linecap="round" />
        <!-- Shepherd figure -->
        <path d="M56 120 L118 120 L128 208 L46 208 Z" fill="url(#bs_tunic)" stroke="#3D2412" stroke-width="2" stroke-linejoin="round" />
        <path d="M62 120 L112 120 L114 166 L60 166 Z" fill="${c.vest}" stroke="#8C7B65" stroke-width="1.6" />
        <rect x="54" y="158" width="66" height="11" rx="4" fill="${c.scarf}" stroke="#6B1B16" stroke-width="1.2" />
        <!-- Head & headscarf -->
        <path d="M58 76 C58 46 116 46 116 76 L122 118 L52 118 Z" fill="#E8DBC5" stroke="#6E5A44" stroke-width="1.8" />
        <circle cx="87" cy="84" r="24" fill="#F3CBA8" stroke="#6B4426" stroke-width="1.8" />
        <path d="M63 68 Q87 56 111 68" stroke="#6E5A44" stroke-width="4" fill="none" stroke-linecap="round" />
        <circle cx="79" cy="81" r="2.8" fill="#231B15" /><circle cx="95" cy="81" r="2.8" fill="#231B15" />
        <circle cx="72" cy="88" r="4" fill="#E58383" opacity="0.55" /><circle cx="102" cy="88" r="4" fill="#E58383" opacity="0.55" />
        <path d="M80 94 Q87 101 94 94" stroke="#8C3B2B" stroke-width="2.4" fill="none" stroke-linecap="round" />
        <!-- Fluffy little lamb at shepherd's side -->
        <line x1="146" y1="186" x2="144" y2="210" stroke="#3D2B1F" stroke-width="5" stroke-linecap="round" />
        <line x1="162" y1="186" x2="162" y2="210" stroke="#3D2B1F" stroke-width="5" stroke-linecap="round" />
        <line x1="180" y1="186" x2="182" y2="210" stroke="#3D2B1F" stroke-width="5" stroke-linecap="round" />
        <g fill="url(#bs_wool)" stroke="#6E6355" stroke-width="1.8">
          <circle cx="152" cy="172" r="18" /><circle cx="170" cy="166" r="20" /><circle cx="186" cy="176" r="16" /><circle cx="166" cy="182" r="17" />
        </g>
        <ellipse cx="136" cy="166" rx="13" ry="15" fill="#473930" stroke="#241B15" stroke-width="1.6" />
        <ellipse cx="122" cy="161" rx="8" ry="4" transform="rotate(-24 122 161)" fill="#473930" />
        <ellipse cx="149" cy="161" rx="8" ry="4" transform="rotate(24 149 161)" fill="#473930" />
        <circle cx="136" cy="153" r="8" fill="url(#bs_wool)" stroke="#6E6355" stroke-width="1.2" />
        <circle cx="132" cy="165" r="2.2" fill="#FFFFFF" /><circle cx="140" cy="165" r="2.2" fill="#FFFFFF" />
      </svg>`,
  },
  {
    id: 'char_belen_ox_donkey',
    name: 'La Mula y el Buey',
    nameEu: 'Mandoa eta Idia',
    nameEn: 'Nativity ox & donkey',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['belen', 'mula', 'buey', 'animales', 'pesebre', 'portal', 'personaje'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { ox: '#8C4E2B', donkey: '#7A7D85', muzzle: '#E2C6A8' },
    viewBox: '0 0 260 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 190">
        <defs>
          <radialGradient id="bod_ox" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#AF683F" />
            <stop offset="100%" stop-color="${c.ox}" />
          </radialGradient>
          <radialGradient id="bod_donk" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#9A9EA8" />
            <stop offset="100%" stop-color="${c.donkey}" />
          </radialGradient>
        </defs>
        <ellipse cx="130" cy="174" rx="112" ry="10" fill="rgba(20,14,10,0.22)" />
        <!-- Cozy resting Ox (left) -->
        <ellipse cx="76" cy="136" rx="54" ry="34" fill="url(#bod_ox)" stroke="#4A2510" stroke-width="2" />
        <path d="M40 62 Q28 40 46 38 Q42 52 54 62" fill="#F2E4C8" stroke="#6B5434" stroke-width="1.6" />
        <path d="M90 62 Q102 40 84 38 Q88 52 76 62" fill="#F2E4C8" stroke="#6B5434" stroke-width="1.6" />
        <ellipse cx="65" cy="86" rx="28" ry="26" fill="url(#bod_ox)" stroke="#4A2510" stroke-width="2" />
        <ellipse cx="65" cy="100" rx="20" ry="13" fill="${c.muzzle}" stroke="#7A5236" stroke-width="1.4" />
        <circle cx="55" cy="82" r="3.4" fill="#1E1510" /><circle cx="75" cy="82" r="3.4" fill="#1E1510" />
        <circle cx="58" cy="99" r="2.2" fill="#5C3824" /><circle cx="72" cy="99" r="2.2" fill="#5C3824" />
        <path d="M58 106 Q65 111 72 106" stroke="#5C3824" stroke-width="2" fill="none" stroke-linecap="round" />
        <!-- Gentle Donkey / Mula (right) -->
        <ellipse cx="186" cy="138" rx="48" ry="31" fill="url(#bod_donk)" stroke="#3B3E45" stroke-width="2" />
        <ellipse cx="164" cy="48" rx="9" ry="26" transform="rotate(-18 164 48)" fill="url(#bod_donk)" stroke="#3B3E45" stroke-width="1.8" />
        <ellipse cx="198" cy="48" rx="9" ry="26" transform="rotate(18 198 48)" fill="url(#bod_donk)" stroke="#3B3E45" stroke-width="1.8" />
        <ellipse cx="182" cy="88" rx="24" ry="25" fill="url(#bod_donk)" stroke="#3B3E45" stroke-width="2" />
        <ellipse cx="182" cy="102" rx="17" ry="12" fill="#EAE6DF" stroke="#6E6B66" stroke-width="1.4" />
        <circle cx="173" cy="83" r="3.2" fill="#1E1E22" /><circle cx="191" cy="83" r="3.2" fill="#1E1E22" />
        <path d="M175 106 Q182 111 189 106" stroke="#4D4A45" stroke-width="2" fill="none" stroke-linecap="round" />
      </svg>`,
  },
  {
    id: 'char_belen_camel',
    name: 'Camello Real engalanado',
    nameEu: 'Erregeen Gamelu apaindua',
    nameEn: 'Royal adorned camel',
    category: 'nativity',
    isCharacter: true,
    artStyle: 'belen',
    tags: ['camello', 'reyes magos', 'belen', 'oriente', 'animal', 'personaje'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { fur: '#C79253', blanket: '#B91C2E', gold: '#E8C56B' },
    viewBox: '0 0 240 210',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 210">
        <defs>
          <linearGradient id="bc_fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DFAD6C" />
            <stop offset="100%" stop-color="${c.fur}" />
          </linearGradient>
        </defs>
        <ellipse cx="120" cy="196" rx="84" ry="8" fill="rgba(22,16,10,0.22)" />
        <!-- Legs -->
        <path d="M84 134 L76 192 M104 138 L108 192 M154 136 L148 192 M172 134 L184 192" stroke="#9B6C34" stroke-width="11" stroke-linecap="round" />
        <path d="M84 134 L76 192 M104 138 L108 192 M154 136 L148 192 M172 134 L184 192" stroke="url(#bc_fur)" stroke-width="7.5" stroke-linecap="round" />
        <!-- Body & hump -->
        <path d="M72 120 C72 86 106 56 130 56 C158 56 184 88 186 122 C188 144 166 150 128 150 C92 150 72 144 72 120 Z" fill="url(#bc_fur)" stroke="#6B461C" stroke-width="2" />
        <!-- Neck & proud friendly head -->
        <path d="M76 126 C52 122 46 92 50 64 C52 46 38 40 26 44 C18 48 18 62 30 66 C42 70 40 94 42 114 C44 136 62 144 82 140 Z" fill="url(#bc_fur)" stroke="#6B461C" stroke-width="2" stroke-linejoin="round" />
        <circle cx="38" cy="50" r="3" fill="#23180E" />
        <path d="M23 57 Q31 61 36 58" stroke="#6B461C" stroke-width="1.8" fill="none" stroke-linecap="round" />
        <!-- Royal embroidered crimson saddle blanket & tassels -->
        <path d="M90 78 C110 56 150 56 168 80 L172 132 Q130 144 86 132 Z" fill="${c.blanket}" stroke="${c.gold}" stroke-width="3" />
        <path d="M94 114 Q130 124 164 114" stroke="${c.gold}" stroke-width="3.5" fill="none" stroke-dasharray="5 5" />
        <circle cx="96" cy="136" r="4" fill="${c.gold}" /><circle cx="118" cy="140" r="4" fill="${c.gold}" /><circle cx="140" cy="140" r="4" fill="${c.gold}" /><circle cx="162" cy="136" r="4" fill="${c.gold}" />
        <!-- Royal bridle with golden bell -->
        <path d="M32 58 Q46 66 56 54" stroke="${c.gold}" stroke-width="2.5" fill="none" />
        <circle cx="52" cy="68" r="5" fill="${c.gold}" stroke="#7A5612" stroke-width="1.2" />
      </svg>`,
  },

  // ================= CARTOON INFANTIL (PLAYFUL KIDS CARTOON STYLE) =================
  {
    id: 'char_polar_bear_cartoon',
    name: 'Oso polar divertido',
    nameEu: 'Hartz zuri dibertigarria',
    nameEn: 'Joyful cartoon polar bear',
    category: 'animals',
    isCharacter: true,
    artStyle: 'cartoon',
    tags: ['oso', 'polar', 'cartoon', 'infantil', 'divertido', 'ninos', 'personaje'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_polar_bear_cartoon_1797153447896.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { fur: '#F7FAFC', scarf: '#1D8FA3', hat: '#D62839' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <ellipse cx="100" cy="158" rx="54" ry="62" fill="${c.fur}" stroke="#3D2618" stroke-width="3" />
        <circle cx="100" cy="84" r="42" fill="${c.fur}" stroke="#3D2618" stroke-width="3" />
        <rect x="64" y="114" width="72" height="16" rx="8" fill="${c.scarf}" />
      </svg>`,
  },
  {
    id: 'char_santa_cartoon',
    name: 'Papá Noel saltarín',
    nameEu: 'Bizarzuri saltaria',
    nameEn: 'Bouncy cartoon Santa',
    category: 'santa',
    isCharacter: true,
    artStyle: 'cartoon',
    tags: ['papa noel', 'santa', 'cartoon', 'infantil', 'divertido', 'ninos', 'personaje'],
    style: 'playful',
    format: 'svg',
    imageUrl: '/postals/stickers/char_santa_cartoon_1797153449408.webp',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { suit: '#D62839', beard: '#FFFFFF', gold: '#F4C44E' },
    viewBox: '0 0 200 240',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">
        <ellipse cx="100" cy="162" rx="54" ry="52" fill="${c.suit}" stroke="#3D1A1A" stroke-width="3" />
        <circle cx="100" cy="86" r="36" fill="#F9D2B4" stroke="#3D1A1A" stroke-width="3" />
        <path d="M64 90 C64 148 136 148 136 90 Z" fill="${c.beard}" stroke="#3D1A1A" stroke-width="2.5" />
      </svg>`,
  },
  {
    id: 'char_reindeer_comic',
    name: 'Reno esquiador cartoon',
    nameEu: 'Elur-orein eskiatzailea',
    nameEn: 'Cartoon ski reindeer',
    category: 'reindeer',
    isCharacter: true,
    artStyle: 'cartoon',
    tags: ['reno', 'cartoon', 'infantil', 'divertido', 'ninos', 'gafas', 'personaje'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { fur: '#A4643B', goggles: '#28A9C4', scarf: '#E63946', nose: '#E62E3D' },
    viewBox: '0 0 200 230',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
        <defs>
          <radialGradient id="rc_fur" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#C98354" />
            <stop offset="100%" stop-color="${c.fur}" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="214" rx="54" ry="8" fill="rgba(22,16,12,0.22)" />
        <!-- Chunky cartoon antlers -->
        <path d="M72 62 C62 34 42 22 44 16 M58 38 L38 36 M66 48 L74 26" stroke="#5E351B" stroke-width="9" stroke-linecap="round" fill="none" />
        <path d="M128 62 C138 34 158 22 156 16 M142 38 L162 36 M134 48 L126 26" stroke="#5E351B" stroke-width="9" stroke-linecap="round" fill="none" />
        <!-- Cozy sweater body -->
        <ellipse cx="100" cy="166" rx="44" ry="44" fill="#1D6B4E" stroke="#2D1B12" stroke-width="3.5" />
        <path d="M62 162 L75 152 L88 162 L100 152 L112 162 L125 152 L138 162" stroke="#F8D26A" stroke-width="4" fill="none" stroke-linejoin="round" />
        <!-- Expressive comic head -->
        <ellipse cx="52" cy="84" rx="18" ry="10" transform="rotate(-22 52 84)" fill="url(#rc_fur)" stroke="#2D1B12" stroke-width="3" />
        <ellipse cx="148" cy="84" rx="18" ry="10" transform="rotate(22 148 84)" fill="url(#rc_fur)" stroke="#2D1B12" stroke-width="3" />
        <ellipse cx="100" cy="96" rx="40" ry="42" fill="url(#rc_fur)" stroke="#2D1B12" stroke-width="3.5" />
        <ellipse cx="100" cy="116" rx="26" ry="20" fill="#F2D7BC" stroke="#2D1B12" stroke-width="2.2" />
        <!-- Bright turquoise ski goggles on forehead -->
        <rect x="64" y="56" width="32" height="22" rx="10" fill="${c.goggles}" stroke="#2D1B12" stroke-width="3" />
        <rect x="104" y="56" width="32" height="22" rx="10" fill="${c.goggles}" stroke="#2D1B12" stroke-width="3" />
        <line x1="96" y1="67" x2="104" y2="67" stroke="#2D1B12" stroke-width="4" />
        <line x1="72" y1="62" x2="84" y2="62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7" />
        <line x1="112" y1="62" x2="124" y2="62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7" />
        <!-- Big twinkling cartoon eyes & glowing red nose -->
        <circle cx="84" cy="92" r="5.5" fill="#1F1612" /><circle cx="82" cy="90" r="2" fill="#FFFFFF" />
        <circle cx="116" cy="92" r="5.5" fill="#1F1612" /><circle cx="114" cy="90" r="2" fill="#FFFFFF" />
        <circle cx="100" cy="110" r="12" fill="${c.nose}" stroke="#2D1B12" stroke-width="2.8" />
        <circle cx="96" cy="106" r="3.5" fill="#FFFFFF" opacity="0.75" />
        <path d="M88 124 Q100 135 112 124" stroke="#2D1B12" stroke-width="3" fill="none" stroke-linecap="round" />
        <!-- Fluttering red scarf -->
        <path d="M62 132 Q100 148 138 132 L134 150 Q100 162 66 150 Z" fill="${c.scarf}" stroke="#2D1B12" stroke-width="3" />
        <path d="M126 144 L154 170 L138 178 L116 150 Z" fill="${c.scarf}" stroke="#2D1B12" stroke-width="2.8" stroke-linejoin="round" />
      </svg>`,
  },
  {
    id: 'char_snowman_comic',
    name: 'Muñeco bailarín cartoon',
    nameEu: 'Elur-panpin dantzaria',
    nameEn: 'Dancing cartoon snowman',
    category: 'snowmen',
    isCharacter: true,
    artStyle: 'cartoon',
    tags: ['muneco', 'nieve', 'cartoon', 'infantil', 'divertido', 'ninos', 'personaje'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { snow: '#FFFFFF', earmuffs: '#E63946', scarf: '#F4A261' },
    viewBox: '0 0 200 230',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230">
        <defs>
          <radialGradient id="sc_ball" cx="35%" cy="30%" r="72%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="100%" stop-color="#DCEAF5" />
          </radialGradient>
        </defs>
        <ellipse cx="100" cy="214" rx="58" ry="8" fill="rgba(22,36,52,0.2)" />
        <!-- Waving stick arms -->
        <path d="M54 134 L22 96 M34 110 L20 116" stroke="#6B3E26" stroke-width="6.5" stroke-linecap="round" />
        <path d="M146 134 L178 96 M166 110 L180 116" stroke="#6B3E26" stroke-width="6.5" stroke-linecap="round" />
        <!-- Bouncy 3-ball snowman -->
        <circle cx="100" cy="174" r="44" fill="url(#sc_ball)" stroke="#293E52" stroke-width="3.2" />
        <circle cx="100" cy="126" r="33" fill="url(#sc_ball)" stroke="#293E52" stroke-width="3.2" />
        <circle cx="100" cy="76" r="28" fill="url(#sc_ball)" stroke="#293E52" stroke-width="3.2" />
        <!-- Cute red earmuffs -->
        <path d="M70 72 A31 31 0 0 1 130 72" fill="none" stroke="${c.earmuffs}" stroke-width="6" stroke-linecap="round" />
        <circle cx="69" cy="76" r="11" fill="${c.earmuffs}" stroke="#293E52" stroke-width="2.8" />
        <circle cx="131" cy="76" r="11" fill="${c.earmuffs}" stroke="#293E52" stroke-width="2.8" />
        <!-- Happy cartoon face -->
        <circle cx="89" cy="71" r="4.5" fill="#1C242B" /><circle cx="87.5" cy="69.5" r="1.6" fill="#FFFFFF" />
        <circle cx="111" cy="71" r="4.5" fill="#1C242B" /><circle cx="109.5" cy="69.5" r="1.6" fill="#FFFFFF" />
        <circle cx="81" cy="80" r="5" fill="#F28482" opacity="0.55" />
        <circle cx="119" cy="80" r="5" fill="#F28482" opacity="0.55" />
        <polygon points="100,76 132,84 100,88" fill="#F27D16" stroke="#293E52" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M88 90 Q100 100 112 90" stroke="#1C242B" stroke-width="2.8" fill="none" stroke-linecap="round" />
        <!-- Striped orange-red scarf & colorful candy buttons -->
        <rect x="66" y="96" width="68" height="14" rx="7" fill="${c.scarf}" stroke="#293E52" stroke-width="2.8" />
        <rect x="114" y="106" width="14" height="32" rx="5" fill="${c.scarf}" stroke="#293E52" stroke-width="2.8" />
        <circle cx="100" cy="128" r="5.5" fill="#E63946" stroke="#293E52" stroke-width="2" />
        <circle cx="100" cy="146" r="5.5" fill="#1D6B4E" stroke="#293E52" stroke-width="2" />
        <circle cx="100" cy="168" r="5.5" fill="#F4C44E" stroke="#293E52" stroke-width="2" />
      </svg>`,
  },

  // ================= 12 NEW STUDIO-GRADE ELEMENTS =================
  {
    id: 'elem_belen_stable',
    name: 'Portal de Belén con estrella',
    nameEu: 'Jaiotzako estalpea izarrarekin',
    nameEn: 'Nativity wooden stable',
    category: 'nativity',
    tags: ['belen', 'portal', 'pesebre', 'estrella', 'madera', 'navidad'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { wood: '#6B4226', darkWood: '#462814', straw: '#E8C56B', star: '#FBE5A2' },
    viewBox: '0 0 300 220',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220">
        <defs>
          <radialGradient id="ebs_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.9" />
            <stop offset="60%" stop-color="#DFC075" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#DFC075" stop-opacity="0" />
          </radialGradient>
        </defs>
        <!-- Back shadowy stable interior -->
        <polygon points="48,96 150,48 252,96 252,204 48,204" fill="#2A1910" opacity="0.72" />
        <!-- Wooden support pillars & crossbeams -->
        <rect x="44" y="92" width="18" height="114" rx="3" fill="${c.wood}" stroke="${c.darkWood}" stroke-width="2" />
        <rect x="238" y="92" width="18" height="114" rx="3" fill="${c.wood}" stroke="${c.darkWood}" stroke-width="2" />
        <line x1="60" y1="126" x2="94" y2="86" stroke="${c.wood}" stroke-width="9" stroke-linecap="round" />
        <line x1="240" y1="126" x2="206" y2="86" stroke="${c.wood}" stroke-width="9" stroke-linecap="round" />
        <!-- Golden straw floor -->
        <path d="M36 204 Q90 190 150 198 Q210 190 264 204 L264 212 L36 212 Z" fill="${c.straw}" stroke="#9C7220" stroke-width="1.4" />
        <!-- Rustic gable timber roof -->
        <polygon points="18,104 150,36 282,104 270,116 150,56 30,116" fill="${c.wood}" stroke="${c.darkWood}" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M26 102 L150 42 L274 102" fill="none" stroke="#9C6B42" stroke-width="3" opacity="0.6" />
        <!-- Radiant Star of Bethlehem atop peak -->
        <circle cx="150" cy="30" r="30" fill="url(#ebs_glow)" />
        <path d="M150 4 L156 24 L176 30 L156 36 L150 56 L144 36 L124 30 L144 24 Z" fill="${c.star}" stroke="#B08420" stroke-width="1.2" />
      </svg>`,
  },
  {
    id: 'elem_comet_star',
    name: 'Estrella fugaz de Oriente',
    nameEu: 'Ekialdeko izar iheskorra',
    nameEn: 'Golden shooting star',
    category: 'stars',
    darkPreview: true,
    tags: ['estrella', 'belen', 'cometa', 'reyes magos', 'dorado', 'brillo'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { star: '#F5D276', tail: '#E6B84F' },
    viewBox: '0 0 280 120',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 120">
        <defs>
          <linearGradient id="ecs_tail" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${c.tail}" stop-opacity="0" />
            <stop offset="55%" stop-color="${c.star}" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#FFF9E0" stop-opacity="0.98" />
          </linearGradient>
          <radialGradient id="ecs_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFBE8" stop-opacity="0.95" />
            <stop offset="100%" stop-color="${c.star}" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path d="M10 88 Q106 76 218 56 Q116 58 24 62 Z" fill="url(#ecs_tail)" />
        <path d="M36 96 Q124 84 218 58" stroke="#FFF4C2" stroke-width="2" fill="none" stroke-dasharray="6 6" opacity="0.8" />
        <circle cx="88" cy="76" r="2.5" fill="#FFF8DC" /><circle cx="136" cy="64" r="3" fill="#FFF8DC" /><circle cx="164" cy="78" r="2" fill="#F5D276" />
        <circle cx="220" cy="56" r="38" fill="url(#ecs_glow)" />
        <path d="M220 14 L228 48 L264 56 L228 64 L220 98 L212 64 L176 56 L212 48 Z" fill="${c.star}" stroke="#A67A1E" stroke-width="1.2" />
        <circle cx="220" cy="56" r="7" fill="#FFFFFF" />
      </svg>`,
  },
  {
    id: 'elem_fireplace_cozy',
    name: 'Chimenea navideña encendida',
    nameEu: 'Gabonetako tximinia piztua',
    nameEn: 'Cozy lit Christmas fireplace',
    category: 'houses',
    tags: ['chimenea', 'fuego', 'calcetines', 'hogar', 'navidad'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { brick: '#8C382B', mantle: '#59331C', fire: '#F59E0B', garland: '#18593E' },
    viewBox: '0 0 240 200',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
        <defs>
          <radialGradient id="efc_fire" cx="50%" cy="68%" r="55%">
            <stop offset="0%" stop-color="#FFF5C4" />
            <stop offset="45%" stop-color="${c.fire}" />
            <stop offset="100%" stop-color="#B91C2E" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect x="26" y="46" width="188" height="142" rx="4" fill="${c.brick}" stroke="#4A1A13" stroke-width="2" />
        <!-- Subtle brick courses -->
        <g stroke="#69261C" stroke-width="1.5" opacity="0.6">
          <line x1="28" y1="76" x2="212" y2="76" /><line x1="28" y1="106" x2="212" y2="106" />
          <line x1="28" y1="136" x2="212" y2="136" /><line x1="28" y1="166" x2="212" y2="166" />
        </g>
        <!-- Arched hearth & glowing crackling fire -->
        <path d="M68 188 L68 118 A52 52 0 0 1 172 118 L172 188 Z" fill="#1F1412" stroke="#421C14" stroke-width="3" />
        <ellipse cx="120" cy="156" rx="44" ry="34" fill="url(#efc_fire)" />
        <path d="M120 112 C136 138 140 162 120 172 C100 162 104 138 120 112 Z" fill="#F59E0B" />
        <path d="M120 130 C130 146 130 164 120 170 C110 164 110 146 120 130 Z" fill="#FFF7D6" />
        <rect x="86" y="168" width="68" height="12" rx="5" fill="#4A2815" stroke="#241208" stroke-width="1.5" />
        <!-- Wooden mantelpiece + pine garland + 2 stockings -->
        <rect x="14" y="34" width="212" height="18" rx="5" fill="${c.mantle}" stroke="#2E180B" stroke-width="2" />
        <path d="M22 48 Q70 72 120 52 Q170 72 218 48" stroke="${c.garland}" stroke-width="11" stroke-linecap="round" fill="none" />
        <circle cx="58" cy="59" r="3.5" fill="#F7D070" /><circle cx="120" cy="52" r="4" fill="#D62839" /><circle cx="182" cy="59" r="3.5" fill="#F7D070" />
        <path d="M40 52 L54 52 L54 80 C54 88 38 92 34 86 C30 80 40 74 40 68 Z" fill="#C82333" stroke="#FAF3E0" stroke-width="1.5" />
        <path d="M186 52 L200 52 L200 80 C200 88 184 92 180 86 C176 80 186 74 186 68 Z" fill="#1E6045" stroke="#FAF3E0" stroke-width="1.5" />
        <rect x="10" y="184" width="220" height="12" rx="3" fill="#4A3B36" />
      </svg>`,
  },
  {
    id: 'elem_stocking_fireplace',
    name: 'Calcetín navideño bordado',
    nameEu: 'Gabonetako galtzerdia',
    nameEn: 'Embroidered Christmas stocking',
    category: 'gifts',
    tags: ['calcetin', 'chimenea', 'regalos', 'navidad'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B91C2E', cuff: '#FAF5EC', trim: '#1D6347', gold: '#E8C56B' },
    viewBox: '0 0 150 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 190">
        <defs>
          <linearGradient id="esf_red" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E03143" />
            <stop offset="100%" stop-color="#780E1A" />
          </linearGradient>
        </defs>
        <path d="M62 28 C62 12 78 12 78 28" fill="none" stroke="${c.gold}" stroke-width="4" stroke-linecap="round" />
        <!-- Peeking candy cane & tiny gift -->
        <path d="M98 46 L98 20 A11 11 0 0 1 120 20 L120 28" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" />
        <path d="M98 46 L98 20 A11 11 0 0 1 120 20 L120 28" fill="none" stroke="#C82333" stroke-width="9" stroke-dasharray="6 6" />
        <!-- Stocking silhouette -->
        <path d="M52 50 L114 50 L114 114 C114 148 90 174 54 174 C30 174 20 156 26 138 C32 122 52 118 52 104 Z" fill="url(#esf_red)" stroke="#590912" stroke-width="2" stroke-linejoin="round" />
        <path d="M30 144 C36 134 52 136 56 150 C52 164 34 170 28 158 Z" fill="${c.trim}" opacity="0.88" />
        <path d="M54 96 L64 88 L74 96 L84 88 L94 96 L104 88 L112 96" stroke="${c.gold}" stroke-width="2.6" fill="none" />
        <!-- Fluffy cream cuff -->
        <rect x="44" y="34" width="78" height="24" rx="10" fill="${c.cuff}" stroke="#CBBCA5" stroke-width="1.8" />
      </svg>`,
  },
  {
    id: 'elem_hot_cocoa',
    name: 'Taza de chocolate caliente',
    nameEu: 'Txokolate beroko katilua',
    nameEn: 'Hot cocoa mug with marshmallows',
    category: 'sweets',
    tags: ['chocolate', 'taza', 'dulce', 'invierno', 'nubes', 'caliente'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { mug: '#C42334', cocoa: '#59311A', cream: '#FFF9F0' },
    viewBox: '0 0 180 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <linearGradient id="ehc_mug" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8A1220" />
            <stop offset="35%" stop-color="#E6394A" />
            <stop offset="100%" stop-color="#7D0E1B" />
          </linearGradient>
        </defs>
        <!-- Soft rising steam curls -->
        <path d="M64 42 Q56 26 68 14 M88 38 Q98 22 86 10 M112 42 Q122 28 110 16" stroke="#EAE4DA" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.7" />
        <!-- Handle & mug body -->
        <path d="M126 88 C154 88 154 138 126 138" fill="none" stroke="${c.mug}" stroke-width="12" stroke-linecap="round" />
        <ellipse cx="86" cy="162" rx="52" ry="7" fill="rgba(20,12,10,0.22)" />
        <path d="M38 72 L134 72 L128 152 C126 160 112 164 86 164 C60 164 46 160 44 152 Z" fill="url(#ehc_mug)" stroke="#590912" stroke-width="2" />
        <!-- Snowflake emblem on mug -->
        <g stroke="#FAF3E0" stroke-width="2.4" stroke-linecap="round">
          <line x1="86" y1="102" x2="86" y2="134" /><line x1="72" y1="110" x2="100" y2="126" /><line x1="100" y1="110" x2="72" y2="126" />
        </g>
        <!-- Rich hot cocoa + whipped cream + marshmallows -->
        <ellipse cx="86" cy="72" rx="48" ry="13" fill="${c.cocoa}" stroke="#FAF5EC" stroke-width="3" />
        <path d="M52 70 C54 52 72 48 86 44 C100 48 118 52 120 70 Q86 80 52 70 Z" fill="${c.cream}" stroke="#DDD1BE" stroke-width="1.5" />
        <rect x="64" y="54" width="16" height="12" rx="4" transform="rotate(-12 72 60)" fill="#FFFDF9" stroke="#D4C5B0" stroke-width="1.2" />
        <rect x="92" y="52" width="16" height="12" rx="4" transform="rotate(14 100 58)" fill="#FFFDF9" stroke="#D4C5B0" stroke-width="1.2" />
      </svg>`,
  },
  {
    id: 'elem_poinsettia_flower',
    name: 'Flor de Pascua navideña',
    nameEu: 'Pazko-lorea',
    nameEn: 'Christmas poinsettia',
    category: 'garlands',
    tags: ['flor', 'pascua', 'poinsettia', 'rojo', 'decoracion'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { petal: '#C81E32', leaf: '#19543C', gold: '#F4C44E' },
    viewBox: '0 0 180 180',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
        <defs>
          <radialGradient id="epf_red" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#EB3D50" />
            <stop offset="100%" stop-color="#8A0E1C" />
          </radialGradient>
        </defs>
        <!-- Deep evergreen leaves underneath -->
        <g fill="${c.leaf}" stroke="#0B2E20" stroke-width="1.4">
          <path d="M90 90 Q124 34 152 38 Q144 74 90 90 Z" />
          <path d="M90 90 Q146 116 144 148 Q108 140 90 90 Z" />
          <path d="M90 90 Q56 146 28 142 Q36 106 90 90 Z" />
          <path d="M90 90 Q34 64 36 32 Q72 40 90 90 Z" />
        </g>
        <!-- Layered crimson poinsettia petals -->
        <g fill="url(#epf_red)" stroke="#690B15" stroke-width="1.5">
          <path d="M90 90 C68 54 74 22 90 12 C106 22 112 54 90 90 Z" />
          <path d="M90 90 C126 68 158 74 168 90 C158 106 126 112 90 90 Z" />
          <path d="M90 90 C112 126 106 158 90 168 C74 158 68 126 90 90 Z" />
          <path d="M90 90 C54 112 22 106 12 90 C22 74 54 68 90 90 Z" />
          <path d="M90 90 C84 58 112 36 134 40 C134 64 116 84 90 90 Z" opacity="0.92" />
          <path d="M90 90 C122 84 144 112 140 134 C116 134 96 116 90 90 Z" opacity="0.92" />
          <path d="M90 90 C96 122 68 144 46 140 C46 116 64 96 90 90 Z" opacity="0.92" />
          <path d="M90 90 C58 96 36 68 40 46 C64 46 84 64 90 90 Z" opacity="0.92" />
        </g>
        <!-- Golden berry cluster center -->
        <circle cx="90" cy="90" r="14" fill="#A67A1E" />
        <circle cx="84" cy="86" r="5" fill="${c.gold}" /><circle cx="96" cy="86" r="5" fill="${c.gold}" />
        <circle cx="90" cy="96" r="5" fill="${c.gold}" /><circle cx="90" cy="82" r="4.5" fill="#FFF2BA" />
      </svg>`,
  },
  {
    id: 'elem_lantern_vintage',
    name: 'Farolillo dorado iluminado',
    nameEu: 'Urrezko faroltxo argitsua',
    nameEn: 'Glowing vintage lantern',
    category: 'candles',
    darkPreview: true,
    tags: ['farol', 'luz', 'vela', 'dorado', 'noche'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { metal: '#C9A24D', glow: '#FFF1B8', dark: '#543A0E' },
    viewBox: '0 0 150 200',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 200">
        <defs>
          <radialGradient id="elv_halo" cx="50%" cy="54%" r="50%">
            <stop offset="0%" stop-color="#FFF9DC" stop-opacity="0.95" />
            <stop offset="50%" stop-color="#F4C44E" stop-opacity="0.4" />
            <stop offset="100%" stop-color="#F4C44E" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="75" cy="112" r="66" fill="url(#elv_halo)" />
        <circle cx="75" cy="24" r="13" fill="none" stroke="${c.metal}" stroke-width="5" />
        <path d="M44 64 L75 36 L106 64 Z" fill="${c.metal}" stroke="${c.dark}" stroke-width="2" />
        <rect x="38" y="62" width="74" height="10" rx="4" fill="${c.metal}" stroke="${c.dark}" stroke-width="1.8" />
        <!-- Glass chamber with glowing candle inside -->
        <polygon points="44,72 106,72 98,162 52,162" fill="${c.glow}" fill-opacity="0.72" stroke="${c.metal}" stroke-width="3.5" />
        <rect x="67" y="122" width="16" height="38" rx="3" fill="#FAF3E0" stroke="#CBBCA5" stroke-width="1.2" />
        <path d="M75 94 C82 108 82 118 75 122 C68 118 68 108 75 94 Z" fill="#F59E0B" />
        <path d="M75 103 C79 111 79 118 75 120 C71 118 71 111 75 103 Z" fill="#FFFFFF" />
        <line x1="75" y1="72" x2="75" y2="162" stroke="${c.metal}" stroke-width="2.5" opacity="0.65" />
        <rect x="42" y="160" width="66" height="12" rx="4" fill="${c.metal}" stroke="${c.dark}" stroke-width="1.8" />
        <rect x="34" y="172" width="82" height="10" rx="4" fill="${c.dark}" />
      </svg>`,
  },
  {
    id: 'elem_snowglobe_mini',
    name: 'Bola de nieve en miniatura',
    nameEu: 'Elur-bola txikia',
    nameEn: 'Miniature winter snowglobe',
    category: 'ornaments',
    tags: ['bola', 'nieve', 'cristal', 'abeto', 'invierno'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { sky: '#183C5C', base: '#7A232B', gold: '#E8C56B' },
    viewBox: '0 0 170 190',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 190">
        <defs>
          <radialGradient id="esm_glass" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#4A86B8" />
            <stop offset="60%" stop-color="${c.sky}" />
            <stop offset="100%" stop-color="#0B1E30" />
          </radialGradient>
        </defs>
        <circle cx="85" cy="82" r="66" fill="url(#esm_glass)" stroke="#C8E1F5" stroke-width="3" />
        <path d="M27 112 Q85 100 143 112 A66 66 0 0 1 27 112 Z" fill="#F2F8FC" />
        <!-- Tiny snowy fir inside globe -->
        <polygon points="85,38 114,106 56,106" fill="#1C6346" stroke="#0C3022" stroke-width="1.5" />
        <polygon points="85,32 88,40 96,40 90,44 92,52 85,47 78,52 80,44 74,40 82,40" fill="${c.gold}" />
        <circle cx="52" cy="56" r="2.5" fill="#FFFFFF" /><circle cx="116" cy="48" r="3" fill="#FFFFFF" />
        <circle cx="126" cy="82" r="2.2" fill="#FFFFFF" /><circle cx="44" cy="86" r="2.6" fill="#FFFFFF" />
        <!-- Glass reflection highlight -->
        <path d="M40 52 A52 52 0 0 1 78 28" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.52" />
        <!-- Pedestal base with gold plaque -->
        <path d="M36 142 L134 142 L144 176 L26 176 Z" fill="${c.base}" stroke="#4A0E14" stroke-width="2" />
        <rect x="62" y="152" width="46" height="14" rx="4" fill="${c.gold}" stroke="#7A5612" stroke-width="1.2" />
      </svg>`,
  },
  {
    id: 'elem_mittens_nordic',
    name: 'Manoplas nórdicas tejidas',
    nameEu: 'Iparraldeko eskularruak',
    nameEn: 'Nordic knitted mittens',
    category: 'crafts',
    tags: ['manoplas', 'lana', 'invierno', 'nordico', 'frio'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B92434', cream: '#FAF4E8', accent: '#1D5E44' },
    viewBox: '0 0 180 170',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 170">
        <path d="M62 42 Q90 8 118 42" fill="none" stroke="${c.cream}" stroke-width="4" stroke-dasharray="5 3" stroke-linecap="round" />
        <g transform="rotate(-14 58 100)">
          <rect x="34" y="42" width="46" height="22" rx="6" fill="${c.cream}" stroke="#B8A992" stroke-width="1.6" />
          <path d="M36 62 L78 62 L80 124 C80 144 68 154 57 154 C44 154 34 144 34 124 L34 106 L22 96 C16 90 22 78 30 82 L36 86 Z" fill="${c.primary}" stroke="#690E18" stroke-width="2" />
          <path d="M36 96 L46 88 L56 96 L66 88 L76 96" stroke="${c.cream}" stroke-width="3" fill="none" />
          <circle cx="57" cy="122" r="7" fill="none" stroke="${c.cream}" stroke-width="2" stroke-dasharray="3 3" />
        </g>
        <g transform="rotate(14 122 100)">
          <rect x="100" y="42" width="46" height="22" rx="6" fill="${c.cream}" stroke="#B8A992" stroke-width="1.6" />
          <path d="M102 62 L144 62 L144 86 L150 82 C158 78 164 90 158 96 L146 106 L146 124 C146 144 136 154 123 154 C112 154 100 144 100 124 Z" fill="${c.accent}" stroke="#0C3022" stroke-width="2" />
          <path d="M104 96 L114 88 L124 96 L134 88 L144 96" stroke="${c.cream}" stroke-width="3" fill="none" />
          <circle cx="123" cy="122" r="7" fill="none" stroke="${c.cream}" stroke-width="2" stroke-dasharray="3 3" />
        </g>
      </svg>`,
  },
  {
    id: 'elem_gift_stack',
    name: 'Torre de regalos festivos',
    nameEu: 'Opari pilo alaia',
    nameEn: 'Festive stacked gift tower',
    category: 'gifts',
    tags: ['regalos', 'torre', 'cajas', 'fiesta', 'navidad'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { box1: '#18543C', box2: '#B91C2E', box3: '#1E3A5F', gold: '#E8C56B' },
    viewBox: '0 0 180 200',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 200">
        <ellipse cx="90" cy="188" rx="68" ry="8" fill="rgba(16,12,10,0.24)" />
        <!-- Bottom large deep-fir box -->
        <rect x="26" y="124" width="128" height="62" rx="6" fill="${c.box1}" stroke="#0A271C" stroke-width="2" />
        <rect x="81" y="124" width="18" height="62" fill="${c.gold}" />
        <!-- Middle tilted cherry box -->
        <g transform="rotate(-4 90 100)">
          <rect x="42" y="74" width="96" height="50" rx="6" fill="${c.box2}" stroke="#590912" stroke-width="2" />
          <rect x="83" y="74" width="14" height="50" fill="#FAF4E8" />
        </g>
        <!-- Top midnight sapphire box + bow -->
        <g transform="rotate(5 90 52)">
          <rect x="58" y="34" width="64" height="40" rx="5" fill="${c.box3}" stroke="#0B192B" stroke-width="2" />
          <rect x="84" y="34" width="12" height="40" fill="${c.gold}" />
          <path d="M90 34 C72 12 58 24 76 34 Z" fill="${c.gold}" stroke="#7A5612" stroke-width="1.3" />
          <path d="M90 34 C108 12 122 24 104 34 Z" fill="${c.gold}" stroke="#7A5612" stroke-width="1.3" />
          <circle cx="90" cy="34" r="6" fill="${c.gold}" />
        </g>
      </svg>`,
  },
  {
    id: 'elem_mistletoe_sprig',
    name: 'Ramo de muérdago con lazo',
    nameEu: 'Mihura sorta begiztarekin',
    nameEn: 'Mistletoe sprig with bow',
    category: 'garlands',
    tags: ['muerdago', 'lazo', 'acebo', 'navidad', 'elegante'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { leaf: '#266B4F', bow: '#B91C2E', berry: '#FAF7F0' },
    viewBox: '0 0 160 170',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 170">
        <path d="M80 42 L80 132 M80 68 L44 114 M80 72 L116 116" stroke="#184733" stroke-width="3.5" stroke-linecap="round" />
        <g fill="${c.leaf}" stroke="#0E3022" stroke-width="1.4">
          <ellipse cx="52" cy="96" rx="22" ry="10" transform="rotate(-32 52 96)" />
          <ellipse cx="108" cy="96" rx="22" ry="10" transform="rotate(32 108 96)" />
          <ellipse cx="62" cy="128" rx="20" ry="9" transform="rotate(-18 62 128)" />
          <ellipse cx="98" cy="128" rx="20" ry="9" transform="rotate(18 98 128)" />
          <ellipse cx="80" cy="144" rx="12" ry="20" />
        </g>
        <!-- Pearlescent white mistletoe berries -->
        <circle cx="72" cy="98" r="6" fill="${c.berry}" stroke="#C5D4CC" stroke-width="1.2" />
        <circle cx="88" cy="102" r="6" fill="${c.berry}" stroke="#C5D4CC" stroke-width="1.2" />
        <circle cx="80" cy="112" r="6.5" fill="${c.berry}" stroke="#C5D4CC" stroke-width="1.2" />
        <!-- Crimson bow at top -->
        <path d="M80 38 C52 14 34 32 48 48 C60 58 72 48 80 42 Z" fill="${c.bow}" stroke="#590912" stroke-width="1.5" />
        <path d="M80 38 C108 14 126 32 112 48 C100 58 88 48 80 42 Z" fill="${c.bow}" stroke="#590912" stroke-width="1.5" />
        <circle cx="80" cy="40" r="7.5" fill="${c.bow}" stroke="#E8C56B" stroke-width="1.8" />
      </svg>`,
  },
  {
    id: 'elem_christmas_train',
    name: 'Tren navideño de juguete',
    nameEu: 'Gabonetako jostailuzko trena',
    nameEn: 'Holiday toy express train',
    category: 'sleighs',
    tags: ['tren', 'juguete', 'infantil', 'ninos', 'regalos', 'navidad'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { engine: '#C41E3A', cabin: '#19543E', gold: '#E8C56B' },
    viewBox: '0 0 260 150',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150">
        <!-- Soft steam puffs -->
        <circle cx="54" cy="24" r="11" fill="#EEF4FA" opacity="0.85" />
        <circle cx="72" cy="16" r="8" fill="#EEF4FA" opacity="0.7" />
        <circle cx="92" cy="12" r="6" fill="#EEF4FA" opacity="0.55" />
        <!-- Engine chimney & boiler -->
        <rect x="44" y="34" width="16" height="32" rx="3" fill="#232B32" />
        <rect x="40" y="30" width="24" height="8" rx="3" fill="${c.gold}" />
        <rect x="34" y="64" width="84" height="44" rx="8" fill="${c.engine}" stroke="#590912" stroke-width="2" />
        <polygon points="34,108 14,114 34,88" fill="${c.gold}" stroke="#7A5612" stroke-width="1.5" />
        <!-- Cabin -->
        <rect x="92" y="42" width="50" height="66" rx="5" fill="${c.cabin}" stroke="#0A271C" stroke-width="2" />
        <rect x="86" y="36" width="62" height="10" rx="4" fill="${c.engine}" />
        <rect x="102" y="54" width="30" height="24" rx="4" fill="#FFF3C4" stroke="${c.gold}" stroke-width="2" />
        <!-- Gift wagon -->
        <line x1="142" y1="96" x2="158" y2="96" stroke="#232B32" stroke-width="5" />
        <rect x="166" y="50" width="30" height="28" rx="3" fill="#E8C56B" stroke="#8C6219" stroke-width="1.5" />
        <rect x="200" y="44" width="32" height="34" rx="3" fill="#23486E" stroke="#0E2238" stroke-width="1.5" />
        <rect x="158" y="74" width="82" height="34" rx="5" fill="${c.engine}" stroke="#590912" stroke-width="2" />
        <line x1="160" y1="90" x2="238" y2="90" stroke="${c.gold}" stroke-width="3.5" />
        <!-- Wheels -->
        <g fill="#232B32" stroke="${c.gold}" stroke-width="3.5">
          <circle cx="54" cy="116" r="14" /><circle cx="88" cy="116" r="14" />
          <circle cx="122" cy="114" r="16" /><circle cx="178" cy="116" r="13" /><circle cx="220" cy="116" r="13" />
        </g>
      </svg>`,
  },

  // ================= 7 NEW DECORATIVE FRAMES (8 TOTAL FRAMES) =================
  {
    id: 'frame_holly_garland',
    name: 'Marco corona de acebo',
    nameEu: 'Gorosti koroa markoa',
    nameEn: 'Holly & pine corner frame',
    category: 'frames',
    tags: ['marco', 'acebo', 'navidad', 'clasico', 'borde'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { border: '#18543C', gold: '#DFC075', berry: '#D62839' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="18" y="18" width="364" height="264" rx="14" fill="none" stroke="${c.border}" stroke-width="5" />
        <rect x="26" y="26" width="348" height="248" rx="10" fill="none" stroke="${c.gold}" stroke-width="1.8" />
        <!-- Lush corner holly leaves & berries -->
        <g>
          <ellipse cx="34" cy="24" rx="18" ry="7" transform="rotate(-18 34 24)" fill="${c.border}" />
          <ellipse cx="24" cy="36" rx="18" ry="7" transform="rotate(68 24 36)" fill="#267355" />
          <circle cx="24" cy="24" r="5" fill="${c.berry}" /><circle cx="32" cy="28" r="4" fill="${c.berry}" />
          <ellipse cx="366" cy="24" rx="18" ry="7" transform="rotate(18 366 24)" fill="${c.border}" />
          <ellipse cx="376" cy="36" rx="18" ry="7" transform="rotate(-68 376 36)" fill="#267355" />
          <circle cx="376" cy="24" r="5" fill="${c.berry}" /><circle cx="368" cy="28" r="4" fill="${c.berry}" />
          <ellipse cx="34" cy="276" rx="18" ry="7" transform="rotate(18 34 276)" fill="${c.border}" />
          <ellipse cx="24" cy="264" rx="18" ry="7" transform="rotate(-68 24 264)" fill="#267355" />
          <circle cx="24" cy="276" r="5" fill="${c.berry}" /><circle cx="32" cy="272" r="4" fill="${c.berry}" />
          <ellipse cx="366" cy="276" rx="18" ry="7" transform="rotate(-18 366 276)" fill="${c.border}" />
          <ellipse cx="376" cy="264" rx="18" ry="7" transform="rotate(68 376 264)" fill="#267355" />
          <circle cx="376" cy="276" r="5" fill="${c.berry}" /><circle cx="368" cy="272" r="4" fill="${c.berry}" />
        </g>
      </svg>`,
  },
  {
    id: 'frame_winter_frost',
    name: 'Marco escarcha cristalina',
    nameEu: 'Izotz kristalino markoa',
    nameEn: 'Crystal winter frost frame',
    category: 'frames',
    darkPreview: true,
    tags: ['marco', 'escarcha', 'nieve', 'copos', 'invierno'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#E2F1FC', accent: '#9AD1F5' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="16" y="16" width="368" height="268" rx="18" fill="none" stroke="${c.primary}" stroke-width="3" stroke-dasharray="10 6" />
        <rect x="26" y="26" width="348" height="248" rx="12" fill="none" stroke="${c.accent}" stroke-width="1.4" opacity="0.85" />
        <!-- 4 Corner snowflake crystals -->
        <g stroke="${c.primary}" stroke-width="2.4" stroke-linecap="round">
          <g transform="translate(26,26)"><line x1="-12" y1="0" x2="12" y2="0"/><line x1="0" y1="-12" x2="0" y2="12"/><line x1="-8" y1="-8" x2="8" y2="8"/><line x1="8" y1="-8" x2="-8" y2="8"/></g>
          <g transform="translate(374,26)"><line x1="-12" y1="0" x2="12" y2="0"/><line x1="0" y1="-12" x2="0" y2="12"/><line x1="-8" y1="-8" x2="8" y2="8"/><line x1="8" y1="-8" x2="-8" y2="8"/></g>
          <g transform="translate(26,274)"><line x1="-12" y1="0" x2="12" y2="0"/><line x1="0" y1="-12" x2="0" y2="12"/><line x1="-8" y1="-8" x2="8" y2="8"/><line x1="8" y1="-8" x2="-8" y2="8"/></g>
          <g transform="translate(374,274)"><line x1="-12" y1="0" x2="12" y2="0"/><line x1="0" y1="-12" x2="0" y2="12"/><line x1="-8" y1="-8" x2="8" y2="8"/><line x1="8" y1="-8" x2="-8" y2="8"/></g>
        </g>
      </svg>`,
  },
  {
    id: 'frame_candy_striped',
    name: 'Marco bastón de caramelo',
    nameEu: 'Gozoki-makila markoa',
    nameEn: 'Peppermint candy frame',
    category: 'frames',
    tags: ['marco', 'caramelo', 'divertido', 'infantil', 'ninos', 'rojo'],
    style: 'playful',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { red: '#D62839', cream: '#FAF5EC', green: '#1B6346' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="14" y="14" width="372" height="272" rx="22" fill="none" stroke="${c.cream}" stroke-width="12" />
        <rect x="14" y="14" width="372" height="272" rx="22" fill="none" stroke="${c.red}" stroke-width="12" stroke-dasharray="18 18" />
        <rect x="24" y="24" width="352" height="252" rx="14" fill="none" stroke="${c.green}" stroke-width="2.4" />
      </svg>`,
  },
  {
    id: 'frame_fairylights_border',
    name: 'Marco de luces cálidas',
    nameEu: 'Argi beroen markoa',
    nameEn: 'Warm fairy lights frame',
    category: 'frames',
    darkPreview: true,
    tags: ['marco', 'luces', 'bombillas', 'brillo', 'fiesta'],
    style: 'classic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { cord: '#234A3A', bulb1: '#F7D070', bulb2: '#E04850', bulb3: '#5CC99B' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="20" y="20" width="360" height="260" rx="16" fill="none" stroke="${c.cord}" stroke-width="3" />
        <g>
          <circle cx="60" cy="20" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="60" cy="20" r="4" fill="${c.bulb1}"/>
          <circle cx="130" cy="20" r="8" fill="${c.bulb2}" opacity="0.35"/><circle cx="130" cy="20" r="4" fill="${c.bulb2}"/>
          <circle cx="200" cy="20" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="200" cy="20" r="4" fill="${c.bulb1}"/>
          <circle cx="270" cy="20" r="8" fill="${c.bulb3}" opacity="0.35"/><circle cx="270" cy="20" r="4" fill="${c.bulb3}"/>
          <circle cx="340" cy="20" r="8" fill="${c.bulb2}" opacity="0.35"/><circle cx="340" cy="20" r="4" fill="${c.bulb2}"/>
          <circle cx="60" cy="280" r="8" fill="${c.bulb2}" opacity="0.35"/><circle cx="60" cy="280" r="4" fill="${c.bulb2}"/>
          <circle cx="130" cy="280" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="130" cy="280" r="4" fill="${c.bulb1}"/>
          <circle cx="200" cy="280" r="8" fill="${c.bulb3}" opacity="0.35"/><circle cx="200" cy="280" r="4" fill="${c.bulb3}"/>
          <circle cx="270" cy="280" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="270" cy="280" r="4" fill="${c.bulb1}"/>
          <circle cx="340" cy="280" r="8" fill="${c.bulb2}" opacity="0.35"/><circle cx="340" cy="280" r="4" fill="${c.bulb2}"/>
          <circle cx="20" cy="95" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="20" cy="95" r="4" fill="${c.bulb1}"/>
          <circle cx="20" cy="195" r="8" fill="${c.bulb3}" opacity="0.35"/><circle cx="20" cy="195" r="4" fill="${c.bulb3}"/>
          <circle cx="380" cy="95" r="8" fill="${c.bulb3}" opacity="0.35"/><circle cx="380" cy="95" r="4" fill="${c.bulb3}"/>
          <circle cx="380" cy="195" r="8" fill="${c.bulb1}" opacity="0.35"/><circle cx="380" cy="195" r="4" fill="${c.bulb1}"/>
        </g>
      </svg>`,
  },
  {
    id: 'frame_nordic_knit',
    name: 'Marco tejido nórdico',
    nameEu: 'Iparraldeko puntu markoa',
    nameEn: 'Nordic knitted border frame',
    category: 'frames',
    tags: ['marco', 'nordico', 'escandinavo', 'punto', 'borde'],
    style: 'nordic',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { primary: '#B92434', accent: '#1D5B42' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="12" y="12" width="376" height="276" fill="none" stroke="${c.primary}" stroke-width="3" />
        <rect x="20" y="20" width="360" height="260" fill="none" stroke="${c.primary}" stroke-width="6" stroke-dasharray="4 8" />
        <rect x="28" y="28" width="344" height="244" fill="none" stroke="${c.accent}" stroke-width="2" />
        <polygon points="200,4 208,12 200,20 192,12" fill="${c.accent}" />
        <polygon points="200,280 208,288 200,296 192,288" fill="${c.accent}" />
      </svg>`,
  },
  {
    id: 'frame_vintage_stamp',
    name: 'Marco postal vintage',
    nameEu: 'Antzinako postal markoa',
    nameEn: 'Vintage postage stamp frame',
    category: 'frames',
    tags: ['marco', 'vintage', 'postal', 'sello', 'artesanal'],
    style: 'craft',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { ink: '#7D4E2D', gold: '#C9A24D' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <rect x="12" y="12" width="376" height="276" fill="none" stroke="${c.ink}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" />
        <rect x="24" y="24" width="352" height="252" fill="none" stroke="${c.ink}" stroke-width="2" />
        <rect x="30" y="30" width="340" height="240" fill="none" stroke="${c.gold}" stroke-width="1.2" />
        <path d="M24 54 A30 30 0 0 0 54 24 M346 24 A30 30 0 0 0 376 54 M24 246 A30 30 0 0 1 54 276 M346 276 A30 30 0 0 1 376 246" fill="none" stroke="${c.ink}" stroke-width="2" />
      </svg>`,
  },
  {
    id: 'frame_starlight_arch',
    name: 'Marco arco estrellado',
    nameEu: 'Izar-arku markoa',
    nameEn: 'Golden starlight arch frame',
    category: 'frames',
    darkPreview: true,
    tags: ['marco', 'arco', 'estrellas', 'dorado', 'belen', 'elegante'],
    style: 'elegant',
    format: 'svg',
    author: 'Gabon Studio',
    license: 'Gabon Studio Original',
    defaultColors: { gold: '#E8C56B' },
    viewBox: '0 0 400 300',
    renderSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
        <path d="M24 282 L24 140 A176 122 0 0 1 376 140 L376 282 Z" fill="none" stroke="${c.gold}" stroke-width="3" />
        <path d="M34 272 L34 142 A166 112 0 0 1 366 142 L366 272 Z" fill="none" stroke="${c.gold}" stroke-width="1.2" opacity="0.72" />
        <path d="M200 6 L204 17 L215 20 L204 23 L200 34 L196 23 L185 20 L196 17 Z" fill="${c.gold}" />
        <circle cx="110" cy="40" r="3" fill="${c.gold}" /><circle cx="290" cy="40" r="3" fill="${c.gold}" />
        <circle cx="52" cy="86" r="2.5" fill="${c.gold}" /><circle cx="348" cy="86" r="2.5" fill="${c.gold}" />
      </svg>`,
  },
];
