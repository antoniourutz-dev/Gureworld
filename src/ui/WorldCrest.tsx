import { useId } from 'react';
import type { StopId } from '../airmail/logbook';
import type { GrandId } from '../grand/progress';
import './crest.css';

export function worldOf(id:GrandId):StopId {
  if(id==='artistak') return 'arte';
  if(id==='egipto') return 'historia';
  if(id==='makinak') return 'zientzia';
  if(id==='bizia') return 'natura';
  return id.replace(/^jauzi_/,'') as StopId;
}

const tones: Record<StopId,string[]> = {
  ku:['#ffce53','#ca5829'], zientzia:['#4fc7f5','#214796'], natura:['#86e69b','#15775f'],
  bira:['#83eee8','#166076'], arte:['#ff9470','#9e337a'], doinu:['#d4a9ff','#653cb1'],
  historia:['#ffa962','#a3353b'], english:['#63dded','#0e6192'], french:['#9bb6ff','#444f9c'],
};

function SymbolArt({id}:{id:StopId}) {
  switch(id) {
    case 'ku': return <g transform="rotate(-12 36 36)">
      <path d="M12 52 49 14V52Zm13-6h17V28Z" fillRule="evenodd" fill="#ffef9f"/>
      <path d="M35 21 51 9l8 9-16 13z" fill="#f46a51" transform="translate(-8 3)"/>
      <path d="M23 18 42 46l9 5-2-10L30 13Z" fill="#fff8d8"/>
      <path d="M42 46l7-5M27 21l6-5M18 45h4m1-5h4" fill="none"/>
    </g>;
    case 'natura':return <>
      <path d="M36 58Q38 33 46 21" stroke="#ffe59e" strokeWidth="5" fill="none"/>
      <path d="M37 50Q10 51 12 26q23-1 25 24" fill="#7bd958"/>
      <path d="M37 39q-2-25 23-26 3 26-23 26" fill="#c6f073"/>
      <path d="m22 35 14 14m2-11 13-15" stroke="#39775c" fill="none"/>
      <path d="M19 11q-13 18 0 18t0-18" fill="#b9f4ff"/>
    </>;
    case 'bira':return <>
      <path d="M8 28Q23 22 36 31 50 22 64 28v27q-15-4-28 3-13-7-28-3Z" fill="#f99244"/>
      <path d="M12 24Q25 20 36 29 48 20 60 24v27q-13-4-24 3-10-7-24-3Z" fill="#fff7cf"/>
      <path d="M36 29v24M17 33q7-2 13 1m-13 6q7-2 13 1" stroke="#885339" fill="none"/>
      <path d="M38 43q12-36 25-32-3 23-25 32" fill="#ffda59"/>
      <path d="m38 44 14-19"/>
    </>;
    case 'historia':return <>
      <path d="M27 28 36 9l10 19v27H27Z" fill="#ffcf85"/>
      <path d="M14 54V28h15v9h14v-9h15v26Z" fill="#fff0bc"/>
      <path d="M9 29 21 10l12 19Zm30 0 12-19 12 19Z" fill="#367897"/>
      <path d="M31 54v-8a5 5 0 0 1 10 0v8M21 36v5m30-5v5M10 55h52" fill="#925452"/>
    </>;
    case 'arte':return <>
      <path d="M46 53C15 68 0 38 18 20 32 5 62 14 58 31 56 41 43 34 39 40 36 47 51 44 46 53Z" fill="#ffe1a3"/>
      {['#f6574e','#ffb82e','#50cb8b','#4a8fdb'].map((c,i)=><circle key={c} cx={[21,23,34,47][i]} cy={[40,27,21,24][i]} r="4.8" strokeWidth="1.6" fill={c}/>)}
      <path d="M32 54q1-9 10-10l18-25q5 1 3 6L46 48q-1 9-14 6" fill="#fff3c5"/>
      <path d="m42 44 4 4q-1 9-14 6 1-9 10-10" fill="#744fac"/>
    </>;
    case 'doinu':return <g transform="rotate(-10 36 36)">
      <path d="M13 26H59V49Q36 63 13 49Z" fill="#f97256"/>
      <path d="M15 31l9 21 11-17 11 17 11-21" fill="none" stroke="#ffda62" strokeWidth="3.7"/>
      <ellipse cx="36" cy="27" rx="23" ry="7" fill="#fff4c8"/>
      <path d="m19 9 14 15M55 8 41 27" strokeWidth="5"/>
      <path d="m19 9 14 15M55 8 41 27" stroke="#fff1bc" strokeWidth="2"/>
    </g>;
    case 'zientzia':return <>
      <path d="M28 49c0-10-11-10-11-23 0-22 38-22 38 0 0 12-10 14-10 23Z" fill="#ffdc61"/>
      <path d="m40 14-14 18h10l-4 12 15-19H37z" fill="white" strokeWidth="1.7"/>
      <path d="M27 49h18l-3 10H30Z" fill="#c4e6f4"/>
      <path d="m10 15 3 3m46 0 3-3M8 34l4-1m48 0 4 1" stroke="#fffcd6"/>
    </>;
    case 'english':return <>
      <path d="M34 10 13 41h21Z" fill="#fff9d6"/>
      <path d="M39 15q14 9 19 26H39Z" fill="#ff9e47"/>
      <path d="M9 45h54L52 57H20Z" fill="#ed6045"/>
      <path d="M32 13h12l-2 4H32Z" fill="#f65b41"/>
      <path d="M14 57q6-5 11 0t11 0 11 0 11 0" fill="none" strokeWidth="4" stroke="#beffff"/>
    </>;
    case 'french':return <>
      <path d="M15 27h42v28H15Z" fill="#ffe8be"/>
      <path d="M23 55V35h11v20m6-20h11v12H40Z" fill="#65c7e9"/>
      <path d="M19 15h34l9 13Q56 38 49 28 43 38 36 28 30 38 23 28 16 38 10 28Z" fill="#fff9de"/>
      <path d="M20 16h7l-4 12q-6 7-11 0zm13 0h6l3 13q-5 6-12 0zm12 0h7l8 12q-5 7-11 0z" fill="#ee6255" stroke="none"/>
    </>;
  }
}

export function WorldCrest({ id }: {id:StopId}) {
  const uid=useId();
  return <svg className="world-crest" aria-hidden="true" viewBox="0 0 72 72">
    <defs><linearGradient id={uid} x2=".28" y2="1">
      <stop stopColor={tones[id][0]}/><stop offset="1" stopColor={tones[id][1]}/>
    </linearGradient></defs>
    <circle cx="36" cy="36" r="34" fill={'url(#'+uid+')'} stroke="#ffedb8" strokeWidth="3"/>
    <path d="M9 26A29 29 0 0 1 48 10" fill="none" stroke="#fff" opacity=".58" strokeWidth="3" strokeLinecap="round"/>
    <g stroke="#183451" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round">
      <SymbolArt id={id}/>
    </g>
  </svg>;
}
