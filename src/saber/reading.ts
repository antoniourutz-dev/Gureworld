import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { arms, hypotenuse } from './logic/ku';
import { moonLight, moonName, elementNames, year, rocketHeight } from './logic/zientzia';
import { daylight, sugar, oakStage, oakHasAcorns } from './logic/natura';
import { forms, formMeaning, basqueNumber, eaten, myths } from './logic/bira';
import { eras, roman } from './logic/historia';
import { stringRatio, noteNames } from './logic/doinu';
import { cities, clockLine, tense, train, spotLine } from './logic/english';
import * as fr from '../quarter/logic/french';
import * as power from '../quarter/logic/zientzia';
import * as past from '../quarter/logic/historia';
import { heap } from '../quarter/logic/natura';

/** Report the outcome of the student's actual settings. Never use a reference solution. */
export function reading(id: string, v: number[], lang: AppLanguage): string {
  const t = translator(lang);
  const [a,b,c,d] = v;
  const fmt = (n: number) => String(+n.toFixed(2)).replace('.',lang === 'en' ? '.' : ',');
  const label = (name:string, value:string|number) => name + ' ' + value;
  const pair = (left:string, right:string) => left + ' · ' + right;
  const ratio = (x:number,y:number) => x + '/' + y + (Number.isInteger(100*x/y) ? ' = ' : ' ≈ ') + fmt(x/y);
  switch (id) {
    case 'zatiak': return ratio(a,b);
    case 'azalera': return pair(label(t('Área','Azalera','Area'),a*b),label(t('Perímetro','Perimetroa','Perimeter'),2*(a+b)));
    case 'pitagoras': return a+'² + '+b+'² = '+(a*a+b*b)+' · c ≈ '+fmt(hypotenuse(a,b));
    case 'eguzkilorea': return pair(fmt(a)+'°',arms(a) ? label(t('Brazos','Besoak','Arms'),arms(a)) : t('Sin repetición en 12 giros','12 biratan ez da errepikatzen','No repeat in 12 turns'));
    case 'ilargia': return pair(moonName(a)[lang],Math.round(100*moonLight(a))+' % '+t('del disco iluminado','argituta','lit'));
    case 'atomoa': return pair(elementNames[a][lang],label(t('Carga','Karga','Charge'),a+' − '+c+' = '+(a-c)));
    case 'orbitak': return 'T² = '+fmt(a)+'³ / '+b+' · T ≈ '+fmt(year(a,b))+' '+t('años (Tierra)','urte (Lurra)','yr (Earth)');
    case 'suziria': return pair(label(t('Carga','Zama','Payload'),b+' t'),label(t('Altura','Altuera','Altitude'),'≈ '+fmt(rocketHeight(a,b))+' km'));
    case 'katea': return pair(label(t('Hierba necesaria','Behar den belarra','Grass needed'),b*10+' kg'),label(t('Conejos para los zorros','Untxiak azerientzat','Rabbits for the foxes'),c*10));
    case 'urtaroak': return label(t('Luz del día','Egun argia','Daylight'),'≈ '+fmt(daylight(a,b))+' h');
    case 'hostoa': return 'min('+v.join(', ')+') = '+sugar(a,b,c)+' · '+t('El recurso más escaso limita el azúcar.','Baliabide urrienak mugatzen du azukrea.','The scarcest resource limits sugar production.');
    case 'haritza': return pair(a >= 40 && !oakHasAcorns(a,b) ? t('Fuera de la época de bellotas','Ez da ezkur garaia','Outside acorn season') : oakStage(a)[lang],label(t('Anillos en el modelo','Ereduko eraztunak','Rings in this model'),a));
    case 'atzizkiak': return pair(forms[a][b],formMeaning(a,b)[lang]);
    case 'hogeiak': return a+' × 20 + '+b+' = '+(20*a+b)+' · '+basqueNumber(a,b);
    case 'sagarrak': return eaten(a,b);
    case 'mitologia': return pair(myths[a].name,myths[a].about[lang]);
    case 'arkua': return a+'/10 · '+(b?t('con clave','giltzarriarekin','keystone in place'):t('sin clave','giltzarririk gabe','keystone missing'))+' · '+(c?t('con andamio','aldamioarekin','supported'):t('sin andamio','aldamiorik gabe','unsupported'));
    case 'zenbakiak': {
      const n = a*1000+b*100+c*10+d;
      return n ? n+' = '+roman(n) : t('Aquí el cero no tiene símbolo romano.','Hemen zeroak ez du ikur erromatarrik.','Zero has no Roman symbol here.');
    }
    case 'denbora': return pair(eras[a].when[lang],eras[a].name[lang]);
    case 'uhina': return 'T = 1000 / '+a+' ≈ '+fmt(1000/a)+' ms';
    case 'soka': return label(t('Frecuencia inicial','Hasierako maiztasuna','Starting frequency'),'× '+fmt(stringRatio(a,b)));
    case 'erritmoa': return a>b ? t('Hay más golpes que pasos. Solo cabe uno en cada paso.','Urratsak baino kolpe gehiago daude. Urrats bakoitzean bat bakarrik sartzen da.','More hits than steps. Each step can hold only one hit.') : pair(label(t('Golpes','Kolpeak','Hits'),a),label(t('Silencios','Isiluneak','Rests'),b-a));
    case 'pianoa': return [...new Set([0,b,c])].map(x=>noteNames[(a+x)%12][lang]+(x?' (+'+x+')':'')).join(' · ');
    case 'argiak': return 'RGB · '+v.map(n=>n*10+' %').join(' / ');
    case 'ihesa': return pair(label(t('Horizonte','Zeruertza','Horizon'),a+'/10'),b===0?t('Centro','Erdia','Centre'):Math.abs(b)+' '+(b<0?t('izquierda','ezkerrera','left'):t('derecha','eskuinera','right')));
    case 'zootropoa': return label(t('Duración','Iraupena','Duration'),b+' ÷ '+a+' ≈ '+fmt(b/a)+' s');
    case 'mandala': return pair('360° ÷ '+a+' ≈ '+fmt(360/a)+'°',b?t('Con espejo','Ispiluarekin','With reflection'):t('Sin espejo','Ispilurik gabe','Without reflection'));
    case 'where': return spotLine(a,b);
    case 'train': return train(a,b).join(' ');
    case 'tenses': return tense(a,b);
    case 'globe': return pair('London '+(cities[b].shift<0?'−':'+')+Math.abs(cities[b].shift)+' h',clockLine(a,b));
    case 'horloge': return fr.time(a,b);
    case 'couleurs': return fr.thing(a,b,c);
    case 'nombres': return pair(fr.sum(10*a+b),fr.number(a*10+b));
    case 'phrases': return fr.sentence(a,b,c,d);
    case 'voyage': {
      const i=fr.here(a,b);
      return i<0?t('Entre destinos','Helmugen artean','Between destinations'):pair(fr.cities[i].name,fr.cities[i].fr);
    }
    case 'sua': return power.fire(a,b).heat+' kWh';
    case 'errota': return fmt(power.mill(a,b))+' kW';
    case 'lurruna': return label(t('Velocidad','Abiadura','Speed'),fmt(power.steam(a,b,c).speed));
    case 'dinamoa': return a+' × '+b+' × '+c+' = '+power.dynamo(a,b,c);
    case 'termikoa': return fmt(power.chimney(a,b,c))+' t CO₂/h';
    case 'urjauzia': return fmt(power.damMW(a,b))+' MW';
    case 'nuklearra': return power.reactor(a,b).mw+' MW · '+power.reactor(a,b).heat+' °C';
    case 'haizea': return fmt(power.turbine(a,b))+' MW';
    case 'eguzkia': return fmt(power.panel(a,b,c))+' W/m²';
    case 'olatuak': return fmt(power.wave(a,b))+' kW/m';
    case 'hiria': {
      const { made,need }=power.grid(v);
      return pair(label(t('Producción','Ekoizpena','Supply'),made),label(t('Demanda','Eskaria','Demand'),need));
    }
    case 'aldea': return pair(label(t('Sacos para comer','Jateko zakuak','Sacks for food'),10-b),label(t('Próxima cosecha','Hurrengo uzta','Next harvest'),past.harvest(a,b).next));
    case 'buztina': return a+' × 60 + '+b+' × 10 + '+c+' = '+past.sixty(a,b,c);
    case 'palanka': return '50 × '+b+' = '+(50*b)+(past.lever(a,b,c)?' ≥ ':' < ')+(a*c)+' = '+a+' × '+c;
    case 'akueduktua': return fmt(past.slope(a,b))+' cm/km';
    case 'burdinola': return past.forge(a,b,c).heat+' °C';
    case 'inprenta': return label(t('Libros en 10 h','Liburuak 10 ordutan','Books in 10 h'),fmt(past.press(a,b)));
    case 'trena': return b+' km ÷ '+a+' km/h ≈ '+fmt(past.trip(a,b))+' h';
    case 'ordenagailua': return v.join('')+'₂ = '+past.binary(v);
    case 'ibaia': return pair(past.century(b)[lang],((b-1)*100+1)+'–'+b*100);
    case 'konposta': return heap(a,b,c,d).heat+' °C';
    default: return '';
  }
}
