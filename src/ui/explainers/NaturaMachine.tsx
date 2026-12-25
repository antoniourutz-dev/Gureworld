import React, { useState } from 'react';
import { CloudRain, Droplets, Flower2, Leaf, Sparkles, Sun, Trees } from 'lucide-react';
import { AppLanguage } from '../../types/world';
import { AudioManager } from '../../systems/AudioManager';

interface NaturaMachineProps {
  language: AppLanguage;
}

type NatureTab = 'photosynthesis' | 'water' | 'foodweb' | 'biomes';

function pick(lang: AppLanguage, es: string, eu: string, en: string): string {
  return lang === 'eu' ? eu : lang === 'en' ? en : es;
}

/**
 * Interactive Visual Nature Machine — 4 hands-on labs explaining core Nature concepts:
 * 1. Photosynthesis (sunlight + water sliders -> live O2 bubbles & glucose energy)
 * 2. Water Cycle (heat slider -> evaporation, cloud condensation, mountain rain & river flow)
 * 3. Food Chain / Web (4 interactive trophic tiers of a Basque forest + balance simulator)
 * 4. Pollination & Biomes (tap flowers to guide a bee + compare Atlantic Forest, Coast & Alpine Peaks)
 */
export const NaturaMachine: React.FC<NaturaMachineProps> = ({ language }) => {
  const [tab, setTab] = useState<NatureTab>('photosynthesis');

  // 1. Photosynthesis state
  const [sunLevel, setSunLevel] = useState(75);
  const [waterLevel, setWaterLevel] = useState(70);

  // 2. Water cycle state
  const [solarHeat, setSolarHeat] = useState(65);

  // 3. Food chain state
  const [activeTier, setActiveTier] = useState<'producers' | 'herbivores' | 'carnivores' | 'decomposers'>('producers');

  // 4. Pollination & biomes state
  const [pollinatedFlowers, setPollinatedFlowers] = useState<number[]>([0]);
  const [biome, setBiome] = useState<'forest' | 'coast' | 'mountain'>('forest');

  // Photosynthesis output (limiting factor = min of sun & water)
  const photoRate = Math.round(Math.min(sunLevel, waterLevel));
  const oxygenBubbles = Math.max(1, Math.round(photoRate / 18));

  // Water cycle stage highlight
  const cycleStage =
    solarHeat < 30 ? 'collection' : solarHeat < 58 ? 'evaporation' : solarHeat < 82 ? 'condensation' : 'precipitation';

  const handlePollinate = (idx: number) => {
    AudioManager.playStarCollect();
    setPollinatedFlowers((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const tabs: { id: NatureTab; label: string; Icon: React.FC<{ className?: string }> }[] = [
    { id: 'photosynthesis', label: pick(language, 'Fotosíntesis', 'Fotosintesia', 'Photosynthesis'), Icon: Leaf },
    { id: 'water', label: pick(language, 'Ciclo del Agua', 'Uraren Zikloa', 'Water Cycle'), Icon: Droplets },
    { id: 'foodweb', label: pick(language, 'Cadena Trófica', 'Elikadura-katea', 'Food Web'), Icon: Trees },
    { id: 'biomes', label: pick(language, 'Polinización y Biomas', 'Polinizazioa eta Biomak', 'Pollination & Biomes'), Icon: Flower2 },
  ];

  const tierInfo = {
    producers: {
      title: pick(language, '1. Productores (Plantas y Robles)', '1. Ekoizleak (Landareak eta Haritzak)', '1. Producers (Plants & Oaks)'),
      color: '#22c55e',
      species: pick(language, 'Roble vasco · Helechos · Hierba · Algas', 'Haritza · Iratzea · Belarra · Algak', 'Basque Oak · Ferns · Meadow Grass · Algae'),
      role: pick(
        language,
        'Fabrican su propio alimento con luz solar y son la base de toda la vida del bosque.',
        'Eguzki-argiarekin beren elikagaia sortzen dute eta basoko bizitza guztiaren oinarria dira.',
        'They make their own food using sunlight and form the energy foundation for the whole forest.'
      ),
    },
    herbivores: {
      title: pick(language, '2. Herbívoros (Consumidores 1.º)', '2. Belarjaleak (1. Kontsumitzaileak)', '2. Herbivores (Primary Consumers)'),
      color: '#eab308',
      species: pick(language, 'Ciervo · Oveja latxa · Conejo · Oruga', 'Oreina · Ardi latxa · Untxia · Beldarra', 'Deer · Latxa Sheep · Rabbit · Caterpillar'),
      role: pick(
        language,
        'Comen hojas, frutos y pastos para transformar la energía de las plantas en movimiento.',
        'Hostoak, fruituak eta belarra jaten dituzte landareen energia mugimendu bihurtzeko.',
        'They eat leaves, berries, and grass, turning plant energy into active animal life.'
      ),
    },
    carnivores: {
      title: pick(language, '3. Carnívoros (Depredadores)', '3. Haragijaleak (Harrapariak)', '3. Carnivores (Predators)'),
      color: '#f97316',
      species: pick(language, 'Zorro rojo · Águila real · Búho · Nutria', 'Azeri gorria · Arrano beltza · Hontza · Igaraba', 'Red Fox · Golden Eagle · Owl · River Otter'),
      role: pick(
        language,
        'Mantienen equilibrada la población de herbívoros para que los bosques no se queden sin brotes.',
        'Belarjaleen kopurua orekan mantentzen dute basoetako kimu berriak babesteko.',
        'They keep herbivore populations balanced so young trees and meadows can grow.'
      ),
    },
    decomposers: {
      title: pick(language, '4. Descomponedores (Recicladores)', '4. Deskonposatzaileak (Birziklatzaileak)', '4. Decomposers (Nature’s Recyclers)'),
      color: '#a78bfa',
      species: pick(language, 'Hongos · Setas · Lombrices · Bacterias', 'Onddoak · Perretxikoak · Zizareak · Bakterioak', 'Fungi · Mushrooms · Earthworms · Bacteria'),
      role: pick(
        language,
        'Convierten hojas caídas y troncos en humus rico en minerales para que nazcan nuevos árboles.',
        'Hosto eroriak eta enborrak lur aberats bihurtzen dituzte zuhaitz berriak hazteko.',
        'They turn fallen leaves and wood back into mineral-rich soil so new plants can sprout.'
      ),
    },
  }[activeTier];

  const biomeData = {
    forest: {
      name: pick(language, 'Bosque Atlántico (Hayedo y Robledal)', 'Baso Atlantikoa (Pagadia eta Hariztia)', 'Atlantic Forest (Beech & Oak)'),
      climate: pick(language, 'Húmedo y templado · Lluvias suaves todo el año', 'Hezea eta epela · Euri leunak urte osoan', 'Humid & mild · Gentle rainfall all year'),
      flora: pick(language, 'Robles, hayas, musgo y helechos verdes', 'Haritzak, pagoak, goroldioa eta iratzeak', 'Oaks, beeches, soft moss & ferns'),
      fauna: pick(language, 'Jabalí (basurde), corzo, ardilla y pito real', 'Basurdea, orkatza, katagorria eta okila', 'Wild boar, roe deer, red squirrel & woodpecker'),
      bg: '#14532d',
      accent: '#4ade80',
    },
    coast: {
      name: pick(language, 'Costa Cantábrica y Marismas', 'Kantauri Kostaldea eta Padurak', 'Cantabrian Coast & Estuaries'),
      climate: pick(language, 'Brisa marina salada · Mareas altas y bajas', 'Itsas brisa gazia · Itsasgorak eta itsasbeherak', 'Salty sea breeze · Rising and falling tides'),
      flora: pick(language, 'Algas pardas, juncos y encinares costeros', 'Alga arreak, ihiak eta kostaldeko artadiak', 'Kelp forests, marsh reeds & coastal holm oaks'),
      fauna: pick(language, 'Gaviotas, garzas, cangrejos y delfines', 'Kaioak, lertxunak, karramarroak eta izurdeak', 'Seagulls, herons, crabs & bottlenose dolphins'),
      bg: '#0c4a6e',
      accent: '#38bdf8',
    },
    mountain: {
      name: pick(language, 'Alta Montaña (Cumbres y Prados)', 'Goi Mendia (Gailurrak eta Larreak)', 'Alpine Peaks & High Meadows'),
      climate: pick(language, 'Aire fresco y limpio · Nieve en invierno', 'Aire freskoa eta garbia · Elurra neguan', 'Crisp mountain air · Snow in winter'),
      flora: pick(language, 'Pastos alpinos, brezos y flores resistentes', 'Mendi-larreak, txilarrak eta lore gogorrak', 'Alpine grass, heather & hardy wildflowers'),
      fauna: pick(language, 'Buitre leonado, águila real y oveja latxa', 'Sai arrea, arrano beltza eta ardi latxa', 'Griffon vulture, golden eagle & mountain sheep'),
      bg: '#312e81',
      accent: '#c084fc',
    },
  }[biome];

  return (
    <div className="space-y-4">
      {/* Interactive Module Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {tabs.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                AudioManager.playUiClick();
                setTab(id);
              }}
              className={`px-3 py-2.5 rounded-xl border text-[14px] font-bold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                  : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-emerald-600/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: PHOTOSYNTHESIS ================= */}
      {tab === 'photosynthesis' && (
        <div className="rounded-2xl border border-emerald-600/60 bg-[#fbf1da] p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-4 items-center">
            <svg viewBox="0 0 360 220" className="w-full h-52 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
              {/* Sky glow based on sunlight */}
              <rect x="0" y="0" width="360" height="162" fill={sunLevel > 40 ? '#0c2d3e' : '#091522'} />
              {/* Sun */}
              <g transform="translate(56, 44)">
                <circle r={16 + sunLevel * 0.14} fill="#fde047" opacity={0.22 + sunLevel * 0.005} />
                <circle r="15" fill="#facc15" />
                {sunLevel > 15 && (
                  <g stroke="#fde047" strokeWidth="2.2" strokeDasharray="4 4" opacity={sunLevel / 100}>
                    <line x1="20" y1="12" x2="102" y2="54" />
                    <line x1="16" y1="22" x2="88" y2="76" />
                  </g>
                )}
              </g>
              {/* Soil & Roots */}
              <rect x="0" y="162" width="360" height="58" fill="#3f2b1d" />
              <rect x="0" y="160" width="360" height="6" fill="#22c55e" />
              {/* Water droplets in soil */}
              {Array.from({ length: Math.max(1, Math.round(waterLevel / 20)) }, (_, i) => (
                <circle
                  key={i}
                  cx={118 + i * 26}
                  cy={186 + (i % 2) * 14}
                  r="4.5"
                  fill="#38bdf8"
                  opacity={0.4 + waterLevel * 0.006}
                />
              ))}
              {/* Roots */}
              <g stroke="#a16207" strokeWidth="3" fill="none" strokeLinecap="round">
                <path d="M 180 164 Q 168 182 142 198" />
                <path d="M 180 164 Q 180 188 182 206" />
                <path d="M 180 164 Q 194 184 218 196" />
              </g>
              {/* Trunk & vibrant canopy */}
              <rect x="171" y="102" width="18" height="62" rx="4" fill="#7c4a26" />
              <circle
                cx="180"
                cy="84"
                r={36 + photoRate * 0.12}
                fill={photoRate > 55 ? '#22c55e' : photoRate > 25 ? '#4d7c0f' : '#64748b'}
              />
              <circle
                cx="154"
                cy="96"
                r="24"
                fill={photoRate > 55 ? '#16a34a' : '#3f6212'}
              />
              <circle
                cx="208"
                cy="96"
                r="24"
                fill={photoRate > 55 ? '#16a34a' : '#3f6212'}
              />
              {/* CO2 arrows entering right */}
              <text x="275" y="64" fill="#94a3b8" fontSize="12" fontWeight="700">CO₂ →</text>
              {/* Rising O2 oxygen bubbles */}
              {Array.from({ length: oxygenBubbles }, (_, i) => (
                <g key={i} transform={`translate(${146 + i * 22}, ${38 - (i % 2) * 14})`}>
                  <circle r="11" fill="#38bdf8" opacity="0.28" stroke="#7dd3fc" strokeWidth="1.4" />
                  <text x="0" y="3.5" textAnchor="middle" fill="#e0f2fe" fontSize="9" fontWeight="800">
                    O₂
                  </text>
                </g>
              ))}
              {/* Label */}
              <text x="180" y="213" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">
                H₂O ({waterLevel}%) + {pick(language, 'Luz', 'Argia', 'Light')} ({sunLevel}%) + CO₂ → O₂ +{' '}
                {pick(language, 'Energía', 'Energia', 'Energy')} ({photoRate}%)
              </text>
            </svg>

            <div className="space-y-3">
              <h3 className="text-[17px] font-bold text-[#10283d] flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-800" />
                {pick(language, 'Fábrica Solar de Oxígeno', 'Oxigenoaren Eguzki-Fabrika', 'Solar Oxygen Factory')}
              </h3>
              <p className="text-[14px] text-[#35495c] leading-relaxed">
                {pick(
                  language,
                  'Mueve el Sol y la Lluvia: si falta luz o agua, el árbol frena su fotosíntesis. Con ambos altos, ¡las hojas liberan oxígeno puro!',
                  'Mugitu Eguzkia eta Euria: argia edo ura falta bada, fotosintesia moteldu egiten da. Biak altu daudenean, hostoek oxigeno purua askatzen dute!',
                  'Slide Sunlight and Rain: if either is low, photosynthesis slows down. With both high, leaves release pure oxygen!'
                )}
              </p>

              <div className="space-y-2.5 bg-[#fbf1da] p-3 rounded-xl border border-[#10283d]/15">
                <label className="block text-[14px]">
                  <div className="flex justify-between font-semibold text-amber-800 mb-1">
                    <span>{pick(language, 'Luz solar', 'Eguzki-argia', 'Sunlight')}</span>
                    <span className="font-mono-num">{sunLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sunLevel}
                    onChange={(e) => setSunLevel(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="block text-[14px]">
                  <div className="flex justify-between font-semibold text-sky-800 mb-1">
                    <span>{pick(language, 'Agua en las raíces', 'Ura sustraietan', 'Water at roots')}</span>
                    <span className="font-mono-num">{waterLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={waterLevel}
                    onChange={(e) => setWaterLevel(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>
              </div>

              <div className="px-3 py-2 rounded-lg bg-emerald-100 border border-emerald-600/60 text-[14px] text-emerald-800 font-semibold">
                {photoRate >= 70
                  ? pick(language, '¡Fotosíntesis óptima! El bosque respira y crece con fuerza.', 'Fotosintesi bikaina! Basoa indarrez hazten ari da.', 'Peak photosynthesis! The forest is thriving and producing abundant O₂.')
                  : photoRate >= 35
                    ? pick(language, 'Ritmo moderado: sube un poco el recurso más bajo.', 'Erritmo ertaina: igo apur bat baliabide baxuena.', 'Moderate rate: boost the lower resource to maximize oxygen.')
                    : pick(language, '¡Falta luz o agua! La planta entra en ahorro de energía.', 'Argia edo ura falta da! Landarea energia aurrezten ari da.', 'Low light or water! The plant slows down to conserve energy.')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: WATER CYCLE ================= */}
      {tab === 'water' && (
        <div className="rounded-2xl border border-sky-600/60 bg-[#fbf1da] p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-4 items-center">
            <svg viewBox="0 0 360 220" className="w-full h-52 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
              {/* Sun */}
              <circle cx="304" cy="40" r={16 + solarHeat * 0.12} fill="#facc15" opacity="0.9" />
              {/* Basque Green Mountains */}
              <polygon points="0,175 68,80 148,175" fill="#2e6f40" />
              <polygon points="62,175 128,96 205,175" fill="#1e5631" />
              {/* Snow cap */}
              <polygon points="52,102 68,80 86,102" fill="#e2e8f0" opacity={solarHeat > 72 ? 0.95 : 0.45} />
              {/* River & Ocean */}
              <path d="M 110 155 Q 155 168 205 178 L 360 178 L 360 220 L 0 220 L 0 175 Z" fill="#0284c7" />
              <path d="M 95 142 Q 130 162 195 182" stroke="#38bdf8" strokeWidth="6" fill="none" strokeLinecap="round" />

              {/* Evaporation arrows */}
              {solarHeat >= 28 && (
                <g stroke="#7dd3fc" strokeWidth="2.5" strokeDasharray="4 4">
                  <line x1="250" y1="168" x2="250" y2="96" />
                  <line x1="285" y1="168" x2="285" y2="88" />
                  <line x1="318" y1="168" x2="318" y2="98" />
                </g>
              )}

              {/* Clouds (Condensation) */}
              <g opacity={Math.min(1, 0.25 + solarHeat / 95)}>
                <circle cx="105" cy="46" r="22" fill="#cbd5e1" />
                <circle cx="132" cy="42" r="26" fill="#e2e8f0" />
                <circle cx="160" cy="48" r="20" fill="#cbd5e1" />
              </g>

              {/* Rain drops (Precipitation) */}
              {solarHeat >= 58 && (
                <g stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="102" y1="72" x2="96" y2="92" />
                  <line x1="124" y1="74" x2="118" y2="98" />
                  <line x1="146" y1="72" x2="140" y2="94" />
                  <line x1="162" y1="76" x2="156" y2="96" />
                </g>
              )}

              {/* Step tags */}
              <text x="285" y="138" textAnchor="middle" fill="#bae6fd" fontSize="10" fontWeight="700">
                1. {pick(language, 'Evaporación', 'Lurrunketa', 'Evaporation')}
              </text>
              <text x="132" y="22" textAnchor="middle" fill="#f8fafc" fontSize="10" fontWeight="700">
                2. {pick(language, 'Condensación', 'Kondentsazioa', 'Condensation')}
              </text>
              <text x="68" y="122" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">
                3. {pick(language, 'Lluvia', 'Euria', 'Rain')}
              </text>
              <text x="180" y="205" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">
                4. {pick(language, 'Ríos de vuelta al mar', 'Ibaiak itsasora bueltan', 'Rivers flow to ocean')}
              </text>
            </svg>

            <div className="space-y-3">
              <h3 className="text-[17px] font-bold text-[#10283d] flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-sky-800" />
                {pick(language, 'El Viaje Infinito del Agua', 'Uraren Bidaia Amaigabea', 'Water’s Endless Journey')}
              </h3>
              <p className="text-[14px] text-[#35495c] leading-relaxed">
                {pick(
                  language,
                  'El agua del planeta nunca se acaba: el Sol la evapora del mar, el frío la convierte en nubes y la lluvia alimenta ríos y bosques.',
                  'Planetako ura ez da inoiz amaitzen: Eguzkiak itsasotik lurruntzen du, hotzak hodei bihurtzen du eta euriak ibaiak elikatzen ditu.',
                  'Earth recycles the same water forever: the Sun evaporates ocean water, cool sky air condenses clouds, and rain refills rivers and forests.'
                )}
              </p>

              <div className="bg-[#fbf1da] p-3 rounded-xl border border-[#10283d]/15">
                <div className="flex justify-between text-[14px] font-semibold text-amber-800 mb-1">
                  <span>{pick(language, 'Calor solar del motor del ciclo', 'Zikloaren eguzki-beroa', 'Solar Heat Power')}</span>
                  <span className="font-mono-num">{solarHeat}°</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={solarHeat}
                  onChange={(e) => setSolarHeat(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="px-3 py-2 rounded-lg bg-sky-100 border border-sky-600/60 text-[14px] text-sky-800 font-semibold">
                {cycleStage === 'collection' &&
                  pick(language, 'Calma fría: el agua reposa en ríos y océanos.', 'Lasaitasun hotza: ura ibai eta ozeanoetan dago.', 'Cool & calm: water rests in rivers and oceans.')}
                {cycleStage === 'evaporation' &&
                  pick(language, 'Evaporación activa: el agua sube en forma de vapor invisible.', 'Lurrunketa aktiboa: ura lurrun ikusezin bihurtuta igotzen da.', 'Evaporation active: liquid water rises as invisible vapor.')}
                {cycleStage === 'condensation' &&
                  pick(language, 'Condensación: el vapor se enfría arriba y forma grandes nubes.', 'Kondentsazioa: lurruna goian hoztu eta hodeiak sortzen ditu.', 'Condensation: rising vapor cools high up into dense clouds.')}
                {cycleStage === 'precipitation' &&
                  pick(language, '¡Precipitación! Las gotas caen en lluvia sobre los montes vascos y llenan los ríos.', 'Prezipitazioa! Euria mendietan erori eta ibaiak betetzen ditu.', 'Precipitation! Rain falls over the green peaks and refills the rivers.')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: FOOD WEB ================= */}
      {tab === 'foodweb' && (
        <div className="rounded-2xl border border-amber-600/60 bg-[#fbf1da] p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                ['producers', pick(language, '1. Productores', '1. Ekoizleak', '1. Producers'), '#22c55e'],
                ['herbivores', pick(language, '2. Herbívoros', '2. Belarjaleak', '2. Herbivores'), '#eab308'],
                ['carnivores', pick(language, '3. Carnívoros', '3. Haragijaleak', '3. Carnivores'), '#f97316'],
                ['decomposers', pick(language, '4. Descomponedores', '4. Deskonposatzaileak', '4. Decomposers'), '#a78bfa'],
              ] as const
            ).map(([id, label, color]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  AudioManager.playUiClick();
                  setActiveTier(id);
                }}
                className={`p-3 rounded-xl border text-[14px] font-bold text-left transition-all ${
                  activeTier === id ? 'bg-[#10283d]/10 text-[#10283d]' : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c]'
                }`}
                style={{ borderColor: activeTier === id ? color : undefined }}
              >
                <div className="w-3 h-3 rounded-full mb-1.5" style={{ backgroundColor: color }} />
                {label}
              </button>
            ))}
          </div>

          <div
            className="p-4 rounded-xl bg-[#fbf1da] border space-y-2"
            style={{ borderColor: `${tierInfo.color}66` }}
          >
            <div className="text-[17px] font-bold" style={{ color: tierInfo.color }}>
              {tierInfo.title}
            </div>
            <div className="text-[14px] font-semibold text-[#35495c]">{tierInfo.species}</div>
            <p className="text-[16px] text-[#35495c] leading-relaxed">{tierInfo.role}</p>
            <div className="pt-1 text-[14px] text-emerald-800 font-semibold">
              {pick(
                language,
                'Ciclo circular: Sol → Plantas → Herbívoros → Carnívoros → Hongos/Lombrices → Suelo fértil → ¡Nuevas plantas!',
                'Ziklo zirkularra: Eguzkia → Landareak → Belarjaleak → Haragijaleak → Onddoak → Lur aberatsa → Landare berriak!',
                'Living loop: Sun → Plants → Herbivores → Carnivores → Fungi/Worms → Rich Soil → New Plants!'
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: POLLINATION & BIOMES ================= */}
      {tab === 'biomes' && (
        <div className="rounded-2xl border border-pink-600/60 bg-[#fbf1da] p-4 space-y-4">
          {/* Interactive Pollination Mini-Widget */}
          <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[14px] font-bold text-amber-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {pick(
                  language,
                  'Polinización interactiva: pulsa las 5 flores para llevar polen con la abeja',
                  'Polinizazio interaktiboa: sakatu 5 loreak erlearekin polena eramateko',
                  'Interactive Pollination: tap all 5 flowers to carry pollen with the honeybee'
                )}
              </div>
              <span className="text-[14px] font-mono-num text-emerald-800 font-bold">
                {pollinatedFlowers.length}/5
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[0, 1, 2, 3, 4].map((idx) => {
                const done = pollinatedFlowers.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePollinate(idx)}
                    className={`py-2.5 rounded-xl border text-[14px] font-bold flex flex-col items-center gap-1 transition-all ${
                      done
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                        : 'bg-white border-[#10283d]/15 text-[#35495c] hover:border-amber-600/60'
                    }`}
                  >
                    <Flower2 className={`w-5 h-5 ${done ? 'text-amber-800' : 'text-pink-800'}`} />
                    <span>
                      {done
                        ? pick(language, '¡Fruto!', 'Fruitua!', 'Seed!')
                        : pick(language, 'Flor', 'Lorea', 'Bloom')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Basque Biomes Explorer */}
          <div className="space-y-2.5">
            <div className="flex gap-2">
              {(
                [
                  ['forest', pick(language, 'Bosque Atlántico', 'Baso Atlantikoa', 'Atlantic Forest')],
                  ['coast', pick(language, 'Costa Cantábrica', 'Kantauri Kostaldea', 'Cantabrian Coast')],
                  ['mountain', pick(language, 'Alta Montaña', 'Goi Mendia', 'Alpine Peaks')],
                ] as const
              ).map(([bId, label]) => (
                <button
                  key={bId}
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setBiome(bId);
                  }}
                  className={`flex-1 py-2 px-3 rounded-lg text-[14px] font-bold border transition-colors ${
                    biome === bId
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                      : 'bg-[#fbf1da] text-[#35495c] border-[#10283d]/15 hover:text-[#10283d]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div
              className="p-4 rounded-xl border text-[14px] space-y-1.5"
              style={{ backgroundColor: `${biomeData.bg}44`, borderColor: `${biomeData.accent}55` }}
            >
              <div className="text-[16px] font-bold text-[#10283d]">{biomeData.name}</div>
              <div className="text-[#35495c]">
                <strong style={{ color: biomeData.accent }}>
                  {pick(language, 'Clima:', 'Klima:', 'Climate:')}
                </strong>{' '}
                {biomeData.climate}
              </div>
              <div className="text-[#35495c]">
                <strong style={{ color: biomeData.accent }}>
                  {pick(language, 'Flora:', 'Flora:', 'Flora:')}
                </strong>{' '}
                {biomeData.flora}
              </div>
              <div className="text-[#35495c]">
                <strong style={{ color: biomeData.accent }}>
                  {pick(language, 'Fauna:', 'Fauna:', 'Wildlife:')}
                </strong>{' '}
                {biomeData.fauna}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
