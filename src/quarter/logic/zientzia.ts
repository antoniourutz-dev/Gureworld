import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Exhibit } from '../../saber/types';

const kw = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + ' MW' : n >= 10 ? Math.round(n) + ' kW' : n.toFixed(1).replace('.', ',') + ' kW');
export { kw as asPower };
/** Fire needs wood and air in the same measure. A kilo of dry wood holds about 4 kWh. */
export const fire = (wood: number, air: number) => ({ burnt: Math.min(wood, air), smoke: Math.max(0, wood - air), heat: Math.min(wood, air) * 4 });
/** Kilowatts of a wooden wheel: litres a second, metres of fall, six tenths useful. */
export const mill = (litres: number, fall: number) => (9.81 * litres * fall * 0.6) / 1000;
export const steam = (coal: number, water: number, valve: number) => {
  const pressure = Math.min(coal, water);
  return { pressure, dry: coal > water, speed: (pressure * valve) / 10 };
};
export const dynamo = (turns: number, coils: number, magnet: number) => turns * coils * magnet;
export const fuels: { name: Text; co2: number; color: string }[] = [
  { name: tx('carbón', 'ikatza', 'coal'), co2: 0.95, color: '#2b2a2e' },
  { name: tx('gasóleo', 'gasolioa', 'fuel oil'), co2: 0.7, color: '#7a5a2a' },
  { name: tx('gas natural', 'gas naturala', 'natural gas'), co2: 0.4, color: '#4f8fe6' },
];
/** Tonnes of CO₂ an hour. Using the leftover heat in homes saves a quarter. */
export const chimney = (fuel: number, mw: number, reuse: number) => fuels[fuel].co2 * mw * (reuse ? 0.75 : 1);
export const damMW = (fall: number, flow: number) => (9.81 * fall * flow * 0.9) / 1000;
export const reactor = (rods: number, pumps: number) => {
  const mw = (100 - rods) * 10;
  return { mw, heat: Math.round(280 + (mw * 0.7) / (pumps + 1)) };
};
export const tooHot = 330;
/** Megawatts of a rotor. Under 3 m/s it does not start, over 25 it stops to save itself. */
export const turbine = (wind: number, blade: number) => (wind < 3 || wind > 25 ? 0 : (0.5 * 1.225 * Math.PI * blade ** 2 * wind ** 3 * 0.4) / 1e6);
/** Watts of a square metre of panel facing south, at 43° N, on an equinox. */
export function panel(hour: number, tilt: number, clouds: number) {
  const h = ((hour - 12) * 15 * Math.PI) / 180,
    lat = (43 * Math.PI) / 180,
    b = (tilt * Math.PI) / 180;
  const up = Math.cos(lat) * Math.cos(h),
    south = Math.sin(lat) * Math.cos(h);
  if (up <= 0) return 0;
  return Math.max(0, up * Math.cos(b) + south * Math.sin(b)) * 200 * (1 - clouds * 0.08);
}
/** Kilowatts in each metre of a wave front. */
export const wave = (height: number, period: number) => 0.5 * height * height * period;
/** The town asks for more when people wake up and when they come home. */
export const demand = (hour: number) => [5, 4, 4, 4, 4, 5, 6, 8, 9, 9, 8, 8, 9, 8, 8, 8, 8, 9, 10, 11, 12, 11, 9, 7][hour];
export const sunAt = (hour: number) => Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
export const grid = ([hour, sun, wind, dam, gas]: number[]) => {
  const solar = Math.round(sun * sunAt(hour)),
    made = solar + wind + dam + gas,
    need = demand(hour);
  return { solar, made, need, ok: made === need || made === need + 1, co2: gas };
};
const u = (s: string) => (v: number) => v + ' ' + s;
const deg = (v: number) => v + '°';

export const eras: Text[] = [
  tx('Hace 400 000 años', 'Duela 400 000 urte', '400,000 years ago'),
  tx('Hace 2000 años', 'Duela 2000 urte', '2,000 years ago'),
  tx('1776 · Watt', '1776 · Watt', '1776 · Watt'),
  tx('1831 · Faraday', '1831 · Faraday', '1831 · Faraday'),
  tx('1882 · Primeras centrales', '1882 · Lehen zentralak', '1882 · First power stations'),
  tx('1895 · Niágara', '1895 · Niagara', '1895 · Niagara'),
  tx('1954 · El átomo', '1954 · Atomoa', '1954 · The atom'),
  tx('1980 · Parques eólicos', '1980 · Parke eolikoak', '1980 · Wind farms'),
  tx('Hoy · Paneles solares', 'Gaur · Eguzki-panelak', 'Today · Solar panels'),
  tx('2011 · Mutriku', '2011 · Mutriku', '2011 · Mutriku'),
  tx('El reto', 'Erronka', 'The challenge'),
];
export const energy: Exhibit[] = [
  {
    id: 'sua',
    name: tx('La hoguera', 'Sua', 'The campfire'),
    dials: [dial(tx('Leña', 'Egurra', 'Wood'), 0, 10, 6, 1, u('kg')), dial(tx('Aire', 'Airea', 'Air'), 0, 10, 2)],
    cards: [
      tx('El fuego fue nuestra primera energía: luz, calor y comida cocinada. Necesita leña y también aire.', 'Sua izan zen gure lehen energia: argia, beroa eta janari prestatua. Egurra behar du, eta airea ere bai.', 'Fire was our first energy: light, warmth and cooked food. It needs wood, and air too.'),
      tx('Si falta aire, la leña no arde del todo y sale humo negro. Por eso se sopla o se ahueca la hoguera.', 'Airea falta bada, egurra ez da guztiz erretzen eta ke beltza ateratzen da. Horregatik puzten edo harrotzen da sua.', 'If there is too little air, the wood does not burn fully and black smoke comes out. That is why we blow on a fire.'),
      tx('Arder es una reacción química: el carbono y el hidrógeno de la madera se unen al oxígeno. Un kilo de leña seca guarda unos 4 kWh, que un día llegaron del Sol.', 'Erretzea erreakzio kimiko bat da: egurraren karbonoa eta hidrogenoa oxigenoarekin elkartzen dira. Kilo bat egur lehorrek 4 kWh inguru gordetzen ditu, egun batean Eguzkitik iritsiak.', 'Burning is a chemical reaction: the carbon and hydrogen in the wood join with oxygen. A kilo of dry wood holds about 4 kWh, which once came from the Sun.'),
    ],
    goals: [
      goal(tx('Haz un fuego sin humo con 3 kg de leña o más.', 'Egin kerik gabeko sua, 3 kg egur edo gehiagorekin.', 'Make a fire with no smoke, with 3 kg of wood or more.'), [4, 5], ([w, a]) => w >= 3 && a >= w),
      goal(tx('Consigue 20 kWh de calor, sin humo.', 'Lortu 20 kWh bero, kerik gabe.', 'Get 20 kWh of heat, with no smoke.'), [5, 5], ([w, a]) => w === 5 && a >= 5),
      goal(tx('Quema 8 kg con el aire justo: ni humo ni aire de sobra.', 'Erre 8 kg aire zehatzarekin: ez kerik, ez soberako airerik.', 'Burn 8 kg with exactly enough air: no smoke, none left over.'), [8, 8], ([w, a]) => w === 8 && a === 8),
    ],
  },
  {
    id: 'errota',
    name: tx('El molino de agua', 'Ur-errota', 'The water mill'),
    dials: [dial(tx('Agua que cae', 'Erortzen den ura', 'Falling water'), 50, 500, 100, 50, u('L/s')), dial(tx('Altura del salto', 'Ur-jauziaren altuera', 'Height of the fall'), 1, 8, 2, 1, u('m'))],
    cards: [
      tx('El agua empuja las palas y la rueda gira. Con esa fuerza se molía el trigo sin cansar a nadie.', 'Urak palak bultzatzen ditu eta gurpila biratzen da. Indar horrekin garia ehotzen zen, inor nekatu gabe.', 'Water pushes the paddles and the wheel turns. That force ground the wheat without tiring anyone.'),
      tx('Cuenta cuánta agua cae y desde qué altura. El doble de altura da el doble de potencia.', 'Zenbat ur eta zer altueratik erortzen den, horrek balio du. Altuera bikoitzak potentzia bikoitza ematen du.', 'What counts is how much water falls and from how high. Twice the height gives twice the power.'),
      tx('Potencia = agua × gravedad × altura. Una rueda de madera aprovecha más o menos la mitad: el resto se pierde en roces y salpicaduras. En las ferrerías vascas movía fuelles y martillos.', 'Potentzia = ura × grabitatea × altuera. Zurezko gurpil batek erdia inguru aprobetxatzen du: gainerakoa marruskaduran eta zipriztinetan galtzen da. Burdinoletan hauspoak eta gabiak mugitzen zituen.', 'Power = water × gravity × height. A wooden wheel uses roughly half: the rest is lost in friction and splashes. In Basque forges it drove bellows and hammers.'),
    ],
    goals: [
      goal(tx('Consigue 5 kW o más para mover la muela.', 'Lortu 5 kW edo gehiago errotarria mugitzeko.', 'Get 5 kW or more to turn the millstone.'), [300, 4], (v) => mill(v[0], v[1]) >= 5),
      goal(tx('Sequía: con 100 L/s o menos, llega a 4 kW.', 'Lehortea: 100 L/s edo gutxiagorekin, iritsi 4 kW-ra.', 'Drought: with 100 L/s or less, reach 4 kW.'), [100, 7], ([q, h]) => q <= 100 && mill(q, h) >= 4),
      goal(tx('La ferrería pide 12 kW y el salto no puede pasar de 5 m.', 'Burdinolak 12 kW behar ditu, eta ur-jauziak ezin du 5 m baino gehiago izan.', 'The forge needs 12 kW and the fall cannot be more than 5 m.'), [450, 5], ([q, h]) => h <= 5 && mill(q, h) >= 12),
    ],
  },
  {
    id: 'lurruna',
    name: tx('La máquina de vapor', 'Lurrun-makina', 'The steam engine'),
    dials: [dial(tx('Carbón', 'Ikatza', 'Coal'), 0, 10, 3), dial(tx('Agua en la caldera', 'Galdarako ura', 'Water in the boiler'), 0, 10, 8), dial(tx('Válvula', 'Balbula', 'Valve'), 0, 10, 2)],
    cards: [
      tx('El carbón calienta el agua, el agua se vuelve vapor y el vapor empuja un pistón. ¡Adelante y atrás, sin parar!', 'Ikatzak ura berotzen du, ura lurrun bihurtzen da eta lurrunak pistoi bat bultzatzen du. Aurrera eta atzera, gelditu gabe!', 'Coal heats the water, water turns into steam, and steam pushes a piston. Back and forth, without stopping!'),
      tx('Al volverse vapor, el agua ocupa unas 1700 veces más sitio. De ahí sale el empujón. Si la caldera se queda sin agua, se estropea.', 'Lurrun bihurtzean, urak 1700 bat aldiz leku gehiago hartzen du. Hortik dator bultzada. Galdara urik gabe geratzen bada, hondatu egiten da.', 'When it turns to steam, water takes up about 1,700 times more room. That is where the push comes from. If the boiler runs dry, it breaks.'),
      tx('Watt no inventó la máquina: le añadió un condensador aparte y gastaba mucho menos carbón. Movió fábricas y trenes, y con ella empezó a subir el CO₂ del aire.', 'Wattek ez zuen makina asmatu: kondentsadore bereizia gehitu zion, eta askoz ikatz gutxiago gastatzen zuen. Lantegiak eta trenak mugitu zituen, eta harekin hasi zen igotzen aireko CO₂-a.', 'Watt did not invent the engine: he added a separate condenser and it used much less coal. It drove factories and trains, and with it the CO₂ in the air began to rise.'),
    ],
    goals: [
      goal(tx('Sube la presión a 6 o más sin que la caldera se quede seca.', 'Igo presioa 6ra edo gehiagora, galdara lehortu gabe.', 'Raise the pressure to 6 or more without the boiler running dry.'), [6, 7, 2], (v) => steam(v[0], v[1], v[2]).pressure >= 6 && !steam(v[0], v[1], v[2]).dry),
      goal(tx('Haz girar el volante a velocidad 5 con presión 7 o menos, para ir seguros.', 'Biratu inertzia-gurpila 5eko abiaduran, 7ko presioarekin edo gutxiagorekin, seguru joateko.', 'Turn the flywheel at speed 5 with pressure 7 or less, to stay safe.'), [7, 8, 8], (v) => { const s = steam(v[0], v[1], v[2]); return s.speed >= 5 && s.pressure <= 7 && !s.dry; }),
      goal(tx('Como Watt: velocidad 5 gastando el mínimo carbón.', 'Watt bezala: 5eko abiadura, ahalik eta ikatz gutxienarekin.', 'Like Watt: speed 5 using as little coal as possible.'), [5, 6, 10], (v) => v[0] === 5 && v[2] === 10 && !steam(v[0], v[1], v[2]).dry),
    ],
  },
  {
    id: 'dinamoa',
    name: tx('La dinamo', 'Dinamoa', 'The dynamo'),
    dials: [dial(tx('Vueltas por segundo', 'Birak segundoko', 'Turns per second'), 0, 10, 2), dial(tx('Espiras de cobre', 'Kobrezko espirak', 'Copper coils'), 1, 10, 2), dial(tx('Fuerza del imán', 'Imanaren indarra', 'Strength of the magnet'), 1, 5, 1)],
    cards: [
      tx('Mueve un imán dentro de un cable enrollado y… ¡aparece electricidad! Así funciona la dinamo de una bici.', 'Mugitu iman bat kable kiribildu baten barruan eta… elektrizitatea agertzen da! Horrela dabil bizikletako dinamoa.', 'Move a magnet inside a coil of wire and… electricity appears! That is how a bicycle dynamo works.'),
      tx('Más vueltas, más cable o un imán más fuerte dan más voltios. Casi todas las centrales del mundo acaban en un imán que gira.', 'Bira gehiagok, kable gehiagok edo iman indartsuago batek volt gehiago ematen dituzte. Munduko ia zentral guztien amaieran biratzen den iman bat dago.', 'More turns, more wire or a stronger magnet give more volts. Nearly every power station in the world ends in a spinning magnet.'),
      tx('Es la inducción de Faraday: el voltaje depende de lo rápido que cambia el campo magnético en el cable. Al revés también funciona: si metes electricidad, gira. Eso es un motor.', 'Faradayren indukzioa da: tentsioa eremu magnetikoa kablean aldatzen den abiaduraren araberakoa da. Alderantziz ere badabil: elektrizitatea sartuz gero, biratu egiten da. Hori motor bat da.', 'This is Faraday’s induction: the voltage depends on how fast the magnetic field changes in the wire. It works backwards too: put electricity in and it spins. That is a motor.'),
    ],
    goals: [
      goal(tx('Enciende la bombilla de la bici: 6 voltios justos.', 'Piztu bizikletako bonbilla: 6 volt zehatz.', 'Light the bicycle bulb: exactly 6 volts.'), [3, 2, 1], (v) => dynamo(v[0], v[1], v[2]) === 6),
      goal(tx('Con el imán más flojo, llega a 80 voltios o más.', 'Imanik ahulenarekin, iritsi 80 voltera edo gehiagora.', 'With the weakest magnet, reach 80 volts or more.'), [9, 9, 1], (v) => v[2] === 1 && dynamo(v[0], v[1], v[2]) >= 80),
      goal(tx('Los enchufes de casa dan 230 voltios. Quédate entre 220 y 240 con solo 5 espiras.', 'Etxeko entxufeek 230 volt ematen dituzte. Geratu 220 eta 240 artean, 5 espirarekin bakarrik.', 'Sockets at home give 230 volts. Stay between 220 and 240 with only 5 coils.'), [9, 5, 5], (v) => v[1] === 5 && dynamo(v[0], v[1], v[2]) >= 220 && dynamo(v[0], v[1], v[2]) <= 240),
    ],
  },
  {
    id: 'termikoa',
    name: tx('La central térmica', 'Zentral termikoa', 'The thermal power station'),
    dials: [
      dial(tx('Combustible', 'Erregaia', 'Fuel'), 0, 2, 0, 1, (v) => fuels[v].name),
      dial(tx('Potencia', 'Potentzia', 'Power'), 100, 1000, 300, 100, u('MW')),
      dial(tx('Calor sobrante', 'Soberako beroa', 'Leftover heat'), 0, 1, 0, 1, (v) => (v ? tx('calienta casas', 'etxeak berotzen ditu', 'warms homes') : tx('se tira', 'alferrik galtzen da', 'thrown away'))),
    ],
    cards: [
      tx('Se quema algo, se hierve agua, el vapor mueve una turbina y la turbina mueve la dinamo. Es la máquina de vapor, en gigante.', 'Zerbait erretzen da, ura irakiten du, lurrunak turbina bat mugitzen du eta turbinak dinamoa. Lurrun-makina da, erraldoi bihurtuta.', 'You burn something, water boils, the steam turns a turbine and the turbine turns the dynamo. It is the steam engine, made giant.'),
      tx('El carbón, el petróleo y el gas son restos de seres vivos de hace millones de años. Al quemarlos sale CO₂, que calienta el planeta.', 'Ikatza, petrolioa eta gasa duela milioika urteko bizidunen hondarrak dira. Erretzean CO₂-a ateratzen da, eta planeta berotzen du.', 'Coal, oil and gas are the remains of living things from millions of years ago. Burning them gives off CO₂, which heats the planet.'),
      tx('Para la misma electricidad, el gas suelta menos de la mitad de CO₂ que el carbón. Y más de la mitad del calor se pierde. Si se usa para calentar casas se llama cogeneración.', 'Elektrizitate bererako, gasak ikatzak baino CO₂ erdia baino gutxiago askatzen du. Eta beroaren erdia baino gehiago galtzen da. Etxeak berotzeko erabiltzen bada, kogenerazioa deritzo.', 'For the same electricity, gas gives off less than half the CO₂ of coal. And more than half the heat is lost. Using it to warm homes is called cogeneration.'),
    ],
    goals: [
      goal(tx('Produce 500 MW soltando 200 toneladas de CO₂ por hora o menos.', 'Ekoitzi 500 MW, orduko 200 tona CO₂ edo gutxiago askatuta.', 'Produce 500 MW giving off 200 tonnes of CO₂ an hour or less.'), [2, 500, 0], ([f, p, r]) => p === 500 && chimney(f, p, r) <= 200),
      goal(tx('Con carbón, baja de 150 toneladas sin bajar de 200 MW.', 'Ikatzarekin, jaitsi 150 tonatik behera, 200 MW-tik behera jaitsi gabe.', 'With coal, go under 150 tonnes without dropping below 200 MW.'), [0, 200, 1], ([f, p, r]) => f === 0 && p >= 200 && chimney(f, p, r) < 150),
      goal(tx('¿Cuál es la mayor potencia con 240 toneladas o menos? Ponla.', 'Zein da potentziarik handiena 240 tona edo gutxiagorekin? Jarri.', 'What is the greatest power with 240 tonnes or less? Set it.'), [2, 800, 1], ([f, p, r]) => f === 2 && p === 800 && r === 1),
    ],
  },
  {
    id: 'urjauzia',
    name: tx('La presa', 'Presa', 'The dam'),
    dials: [dial(tx('Altura de la presa', 'Presaren altuera', 'Height of the dam'), 20, 200, 60, 20, u('m')), dial(tx('Agua', 'Ura', 'Water'), 0, 50, 10, 5, u('m³/s')), dial(tx('La máquina', 'Makina', 'The machine'), 0, 1, 0, 1, (v) => (v ? tx('sube agua', 'ura igotzen du', 'pumps up') : tx('baja agua', 'ura jaisten du', 'lets down')))],
    cards: [
      tx('El Sol evapora el mar, llueve en la montaña y la presa guarda el agua. Al soltarla, mueve una turbina.', 'Eguzkiak itsasoa lurruntzen du, mendian euria egiten du eta presak ura gordetzen du. Askatzean, turbina bat mugitzen du.', 'The Sun evaporates the sea, it rains on the mountain and the dam stores the water. When it is let go, it turns a turbine.'),
      tx('Es el molino de agua, pero mucho más alto. Se enciende en minutos y no echa humo, aunque cambia el río y sus peces.', 'Ur-errota da, baina askoz altuagoa. Minutu gutxitan pizten da eta ez du kerik botatzen, baina ibaia eta arrainak aldatzen ditu.', 'It is the water mill, but far higher. It starts in minutes and makes no smoke, though it changes the river and its fish.'),
      tx('Una central reversible es una pila gigante: de noche sube agua con la electricidad que sobra y de día la deja caer. Devuelve más o menos tres cuartas partes.', 'Zentral itzulgarri bat pila erraldoi bat da: gauez soberako elektrizitatearekin ura igotzen du eta egunez erortzen uzten du. Hiru laurden inguru itzultzen du.', 'A pumped-storage plant is a giant battery: at night it pumps water up with spare electricity and by day it lets it fall. It gives back about three quarters.'),
    ],
    goals: [
      goal(tx('Produce 40 MW o más para la ciudad.', 'Ekoitzi 40 MW edo gehiago hiriarentzat.', 'Produce 40 MW or more for the town.'), [160, 30, 0], ([h, q, m]) => m === 0 && damMW(h, q) >= 40),
      goal(tx('Es de noche y sobra electricidad. Guárdala.', 'Gaua da eta elektrizitatea sobera dago. Gorde ezazu.', 'It is night and there is spare electricity. Store it.'), [60, 20, 1], ([, q, m]) => m === 1 && q > 0),
      goal(tx('Con 15 m³/s, consigue más de 25 MW.', '15 m³/s-rekin, lortu 25 MW baino gehiago.', 'With 15 m³/s, get more than 25 MW.'), [200, 15, 0], ([h, q, m]) => m === 0 && q === 15 && damMW(h, q) > 25),
    ],
  },
  {
    id: 'nuklearra',
    name: tx('El reactor nuclear', 'Erreaktore nuklearra', 'The nuclear reactor'),
    dials: [dial(tx('Barras de control dentro', 'Kontrol-barrak barruan', 'Control rods in'), 0, 100, 60, 10, (v) => v + ' %'), dial(tx('Bombas de agua', 'Ur-ponpak', 'Water pumps'), 0, 10, 2)],
    cards: [
      tx('Dentro de los átomos de uranio hay muchísima energía. Al partirse uno, suelta calor y neutrones que parten a otros.', 'Uranio atomoen barruan energia izugarria dago. Bat zatitzean, beroa eta beste batzuk zatitzen dituzten neutroiak askatzen ditu.', 'Inside uranium atoms there is a huge amount of energy. When one splits, it gives off heat and neutrons that split others.'),
      tx('Las barras de control se comen neutrones: metidas frenan la reacción, sacadas la aceleran. El agua se lleva el calor. ¡Nunca puede faltar!', 'Kontrol-barrek neutroiak jaten dituzte: sartuta erreakzioa moteltzen dute, aterata azkartzen dute. Urak beroa eramaten du. Inoiz ezin da falta!', 'Control rods eat neutrons: pushed in they slow the reaction, pulled out they speed it up. Water carries the heat away. It must never run out!'),
      tx('No echa CO₂ al funcionar y ocupa poco, pero deja residuos peligrosos durante miles de años, y un fallo puede ser muy grave. Por eso la gente opina cosas distintas sobre ella.', 'Ez du CO₂-rik botatzen dabilenean eta leku gutxi hartzen du, baina milaka urtez arriskutsuak diren hondakinak uzten ditu, eta akats bat oso larria izan daiteke. Horregatik jendeak iritzi ezberdinak ditu.', 'It gives off no CO₂ while running and takes little space, but it leaves waste that is dangerous for thousands of years, and a failure can be very serious. That is why people have different opinions about it.'),
    ],
    goals: [
      goal(tx('Apágalo: todas las barras dentro. Pero no pares el agua: 3 bombas o más.', 'Itzali: barra guztiak barruan. Baina ez gelditu ura: 3 ponpa edo gehiago.', 'Shut it down: all rods in. But keep the water going: 3 pumps or more.'), [100, 4], ([r, p]) => r === 100 && p >= 3),
      goal(tx('Produce 500 MW sin pasar de 330 grados.', 'Ekoitzi 500 MW, 330 gradu gainditu gabe.', 'Produce 500 MW without going over 330 degrees.'), [50, 6], ([r, p]) => r === 50 && reactor(r, p).heat <= tooHot),
      goal(tx('Busca la mayor potencia que sigue siendo segura.', 'Bilatu segurua den potentziarik handiena.', 'Find the greatest power that is still safe.'), [30, 10], ([r, p]) => r === 30 && reactor(r, p).heat <= tooHot),
    ],
  },
  {
    id: 'haizea',
    name: tx('El aerogenerador', 'Aerosorgailua', 'The wind turbine'),
    dials: [dial(tx('Viento', 'Haizea', 'Wind'), 0, 30, 6, 1, u('m/s')), dial(tx('Largo de las palas', 'Palen luzera', 'Length of the blades'), 10, 80, 30, 10, u('m'))],
    cards: [
      tx('Es el nieto del molino de viento. El aire empuja las palas y dentro de la cabeza hay una dinamo.', 'Haize-errotaren biloba da. Aireak palak bultzatzen ditu, eta buruaren barruan dinamo bat dago.', 'It is the grandchild of the windmill. Air pushes the blades, and inside the head there is a dynamo.'),
      tx('Unas palas el doble de largas barren cuatro veces más aire. Por eso cada año se hacen más grandes.', 'Bi aldiz luzeagoak diren palek lau aldiz aire gehiago hartzen dute. Horregatik egiten dira urtero handiagoak.', 'Blades twice as long sweep four times more air. That is why they are made bigger every year.'),
      tx('La potencia crece con el cubo del viento: el doble de viento da ocho veces más. Con más de unos 25 m/s se para sola para no romperse. Y sin viento, no hay nada.', 'Potentzia haizearen kuboarekin hazten da: haize bikoitzak zortzi aldiz gehiago ematen du. 25 m/s ingurutik gora bere kabuz gelditzen da, ez hausteko. Eta haizerik gabe, ezer ez.', 'Power grows with the cube of the wind: twice the wind gives eight times more. Above about 25 m/s it stops by itself so as not to break. And with no wind, there is nothing.'),
    ],
    goals: [
      goal(tx('Con un viento de 10 m/s, consigue 2,5 MW o más.', '10 m/s-ko haizearekin, lortu 2,5 MW edo gehiago.', 'With a wind of 10 m/s, get 2.5 MW or more.'), [10, 60], ([w, b]) => w === 10 && turbine(w, b) >= 2.5),
      goal(tx('¡Temporal! Busca un viento con el que se pare sola para protegerse.', 'Ekaitza! Bilatu bere burua babesteko bere kabuz gelditzen den haize bat.', 'A gale! Find a wind at which it stops by itself for protection.'), [27, 40], ([w]) => w > 25),
      goal(tx('Con palas de 40 m, pasa de 5 MW.', '40 m-ko palekin, gainditu 5 MW.', 'With 40 m blades, go over 5 MW.'), [18, 40], ([w, b]) => b === 40 && turbine(w, b) > 5),
    ],
  },
  {
    id: 'eguzkia',
    name: tx('El panel solar', 'Eguzki-panela', 'The solar panel'),
    dials: [dial(tx('Hora solar', 'Eguzki-ordua', 'Solar time'), 6, 18, 8, 1, (v) => v + ':00'), dial(tx('Inclinación', 'Inklinazioa', 'Tilt'), 0, 90, 0, 10, deg), dial(tx('Nubes', 'Hodeiak', 'Clouds'), 0, 10, 4)],
    cards: [
      tx('El panel convierte la luz en electricidad, sin girar nada ni hacer ruido. Cuanto más de frente le da el Sol, mejor.', 'Panelak argia elektrizitate bihurtzen du, ezer biratu gabe eta zaratarik gabe. Eguzkiak zenbat eta aurrezago jo, orduan eta hobeto.', 'The panel turns light into electricity, with nothing spinning and no noise. The more squarely the Sun hits it, the better.'),
      tx('Con nubes también funciona, pero menos. De noche, nada: por eso hace falta guardar la energía en baterías o tener otras fuentes.', 'Hodeiekin ere badabil, baina gutxiago. Gauez, ezer ez: horregatik gorde behar da energia baterietan, edo beste iturri batzuk izan.', 'It works with clouds too, but less. At night, nothing: that is why you need to store energy in batteries or have other sources.'),
      tx('La luz arranca electrones del silicio: es el efecto fotovoltaico. Aquí, en primavera, la mejor inclinación al mediodía es parecida a la latitud: unos 43°.', 'Argiak elektroiak ateratzen ditu siliziotik: efektu fotovoltaikoa da. Hemen, udaberrian, eguerdiko inklinaziorik onena latitudearen antzekoa da: 43° inguru.', 'Light knocks electrons out of silicon: the photovoltaic effect. Here, in spring, the best tilt at midday is close to the latitude: about 43°.'),
    ],
    goals: [
      goal(tx('A mediodía y sin nubes, busca la mejor inclinación.', 'Eguerdian eta hodeirik gabe, bilatu inklinaziorik onena.', 'At midday with no clouds, find the best tilt.'), [12, 40, 0], ([h, t, c]) => h === 12 && t === 40 && c === 0),
      goal(tx('Con el cielo totalmente nublado (10), saca 35 vatios o más.', 'Zerua guztiz estalita dagoela (10), atera 35 watt edo gehiago.', 'With the sky completely cloudy (10), get 35 watts or more.'), [12, 40, 10], ([h, t, c]) => c === 10 && panel(h, t, c) >= 35),
      goal(tx('Son las 16:00. Consigue 95 vatios o más.', '16:00ak dira. Lortu 95 watt edo gehiago.', 'It is 16:00. Get 95 watts or more.'), [16, 40, 0], ([h, t, c]) => h === 16 && panel(h, t, c) >= 95),
    ],
  },
  {
    id: 'olatuak',
    name: tx('La central de olas', 'Olatu-zentrala', 'The wave power station'),
    dials: [dial(tx('Altura de la ola', 'Olatuaren altuera', 'Height of the wave'), 0, 6, 1, 0.5, (v) => String(v).replace('.', ',') + ' m'), dial(tx('Tiempo entre olas', 'Olatuen arteko denbora', 'Time between waves'), 6, 16, 8, 1, u('s'))],
    cards: [
      tx('En el dique de Mutriku las olas entran en unas cámaras, empujan el aire hacia arriba y el aire mueve una turbina.', 'Mutrikuko kai-muturrean olatuak ganbera batzuetan sartzen dira, airea gora bultzatzen dute eta aireak turbina bat mugitzen du.', 'In the breakwater at Mutriku the waves enter chambers, push the air up, and the air turns a turbine.'),
      tx('Cuando la ola se va, el aire vuelve a entrar y la turbina gira hacia el mismo lado. ¡Aprovecha la ida y la vuelta!', 'Olatua joaten denean, airea berriro sartzen da eta turbina alde berera biratzen da. Joana eta etorria aprobetxatzen ditu!', 'When the wave goes out, the air comes back in and the turbine spins the same way. It uses both directions!'),
      tx('La energía crece con el cuadrado de la altura: una ola el doble de alta lleva cuatro veces más. Mutriku, abierta en 2011, fue de las primeras del mundo en vender electricidad de las olas.', 'Energia altueraren karratuarekin hazten da: bi aldiz altuagoa den olatu batek lau aldiz gehiago darama. Mutrikukoa, 2011n irekia, munduan olatuen elektrizitatea saltzen lehenetakoa izan zen.', 'Energy grows with the square of the height: a wave twice as high carries four times more. Mutriku, opened in 2011, was one of the first in the world to sell wave electricity.'),
    ],
    goals: [
      goal(tx('Consigue 20 kW por metro de ola.', 'Lortu olatu-metroko 20 kW.', 'Get 20 kW per metre of wave.'), [2, 10], ([h, t]) => wave(h, t) >= 20 && wave(h, t) <= 24),
      goal(tx('Con olas de 2 m, llega a 28 kW por metro.', '2 m-ko olatuekin, iritsi metroko 28 kW-ra.', 'With 2 m waves, reach 28 kW per metre.'), [2, 14], ([h, t]) => h === 2 && wave(h, t) >= 28),
      goal(tx('Con 10 segundos entre olas, pasa de 20 a 80 kW. ¿Qué altura hace falta?', 'Olatuen artean 10 segundo daudela, pasa 20tik 80 kW-ra. Zer altuera behar da?', 'With 10 seconds between waves, go from 20 to 80 kW. What height do you need?'), [4, 10], ([h, t]) => h === 4 && t === 10),
    ],
  },
  {
    id: 'hiria',
    name: tx('Enciende la ciudad', 'Piztu hiria', 'Light up the town'),
    dials: [dial(tx('Hora', 'Ordua', 'Time'), 0, 23, 8, 1, (v) => v + ':00'), dial(tx('Paneles solares', 'Eguzki-panelak', 'Solar panels'), 0, 10, 2), dial(tx('Viento', 'Haizea', 'Wind'), 0, 5, 1), dial(tx('Presa', 'Presa', 'Dam'), 0, 4, 1), dial(tx('Gas', 'Gasa', 'Gas'), 0, 8, 0)],
    cards: [
      tx('La ciudad tiene que recibir en cada momento la electricidad que gasta: ni menos, ni mucho más.', 'Hiriak une bakoitzean gastatzen duen elektrizitatea jaso behar du: ez gutxiago, ez askoz gehiago.', 'At every moment the town must get the electricity it uses: no less, and not much more.'),
      tx('Se gasta más cuando la gente se levanta y, sobre todo, al volver a casa. Pero a esa hora el Sol ya se va.', 'Jendea esnatzean gehiago gastatzen da eta, batez ere, etxera itzultzean. Baina ordu horretan Eguzkia badoa.', 'More is used when people get up and, above all, when they come home. But by then the Sun is going down.'),
      tx('Ninguna fuente sirve sola para todo. Las redes mezclan sol, viento, agua, baterías y otras. En España, el operador de la red ajusta la mezcla cada segundo.', 'Iturri bakar batek ere ez du denerako balio. Sareek eguzkia, haizea, ura, bateriak eta beste batzuk nahasten dituzte. Espainian, sarearen operadoreak segundoro doitzen du nahasketa.', 'No single source works for everything. Grids mix sun, wind, water, batteries and others. In Spain, the grid operator adjusts the mix every second.'),
    ],
    goals: [
      goal(tx('Son las 13:00. Ilumina la ciudad sin quemar gas.', '13:00ak dira. Argitu hiria gasik erre gabe.', 'It is 13:00. Light the town without burning gas.'), [13, 5, 2, 1, 0], (v) => v[0] === 13 && v[4] === 0 && grid(v).ok),
      goal(tx('Son las 3 de la madrugada: lo justo, y sin gas.', 'Goizaldeko 3ak dira: behar dena, eta gasik gabe.', 'It is 3 in the morning: just enough, and no gas.'), [3, 0, 3, 1, 0], (v) => v[0] === 3 && v[4] === 0 && grid(v).ok),
      goal(tx('Las 20:00, la hora punta. Usa el mínimo gas posible.', '20:00ak, puntako ordua. Erabili ahalik eta gas gutxien.', '20:00, the peak hour. Use as little gas as possible.'), [20, 0, 5, 4, 3], (v) => v[0] === 20 && v[4] === 3 && grid(v).ok),
    ],
  },
];
