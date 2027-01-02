import { useId } from 'react';

// Each chapter shares the same geography. The village changes from morning to night.
const palettes = [
  ['#429cbe','#ffefa4','#6599a2','#327f83','#185956','#89dcec'],
  ['#7566a5','#ffc586','#ac7077','#774f71','#433860','#e4a6a0'],
  ['#112754','#537ab2','#3b6090','#274873','#142b52','#439db6'],
];

export function Scene({ chapter }: { chapter: number }) {
  const uid=useId();
  const [sky,haze,mountain,hills,trees,river]=palettes[chapter];
  return (
    <svg className="air-scene" viewBox="0 0 640 164" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={uid+'sky'} x2="0" y2="1">
          <stop stopColor={sky}/><stop offset="1" stopColor={haze}/>
        </linearGradient>
        <linearGradient id={uid+'glass'} x2=".3" y2="1">
          <stop stopColor="#9bf4ff"/><stop offset=".5" stopColor="#377ca6"/><stop offset="1" stopColor="#173755"/>
        </linearGradient>
        <path id={uid+'fir'} d="M0 0l-7 14h4l-8 12h6l-9 13h28L5 26h6L3 14h4Z"/>
        <g id={uid+'house'}>
          <path fill="#fff1cd" d="M0 2v-17l10-9 10 9V2Z"/>
          <path fill="#824952" d="M-4-14l14-13 13 13z"/>
          <path fill="#bd7967" d="M20 2h12v-17l-12-1z"/>
          <path fill="#f3744b" d="M24-14h11L22-27H10z"/>
          <path fill={chapter===2?'#ffe786':trees} d="M7 2v-10h6V2zm16-6h5v-6h-5z"/>
        </g>
      </defs>
      <rect width="640" height="164" fill={'url(#'+uid+'sky)'}/>
      <circle cx="478" cy="50" r="44" fill="#ffefbe" opacity=".17"/>
      <circle cx="478" cy="50" r="32" fill={chapter===2?'#e4faff':'#fff5b4'}/>
      {chapter===2 ? Array.from({length:34},(_,i)=>
        <circle key={i} cx={(i*137)%640} cy={4+(i*83)%73} r={i%3===0?1.4:.75} fill="#fcf5c2"/>)
        : <path fill="#fffbea" opacity=".65" d="M27 53q8-11 20-8 11-27 33-9 14-9 26 5 15-3 23 12ZM368 32q8-12 22-10 14-19 31 1 11-3 23 9zm145 38q9-9 19-9 18-21 34 1 16-5 24 8z"/>}
      <path d="M0 108L58 65l15 5 64-43 97 66 40-28 57 29 94-45 54 34 39-12 73-36 49 24v88H0" fill={mountain}/>
      <path fill="#fff6e3" opacity=".78" d="M100 52l37-25 46 32-32-12 3 10-17-12-14 17 2-17zm280 19 45-22 25 16-24-9-5 8-7-4z"/>
      <path fill={hills} d="M0 71q85-6 166 32t148 3q85-49 170-9t156-32v84H0"/>
      <path fill={river} d="M0 117h640v47H0z"/>
      <path d="M380 127h54m-97 11h81m-121 13h48m-81-21h38m153-10h34m-137 36h35" stroke="#fff9cd" opacity=".65" strokeWidth="3" strokeLinecap="round"/>
      <path fill={trees} d="M0 74q65 12 96 33t125 5l115 9-110 9q111 8 44 34H0zm640 20-243 23 104 8q-109 8-117 39h256z"/>
      {[14,52,80,111,130,570,601,625,559].map((x,i)=><use key={x} href={'#'+uid+'fir'} fill={trees} transform={'translate('+x+' '+(76+(i*7)%29)+') scale('+(1+i%3*.38)+')'}/>)}
      {[101,140,188,532,561].map((x,i)=><use key={x} href={'#'+uid+'house'} transform={'translate('+x+' '+(124+i%2*4)+') scale('+(1+i%2*.16)+')'}/>)}
      {chapter===0 && <g transform="translate(405 106)">
        <path d="M0 35V9l18-15h47L83 9v26z" fill="#a2e3cc" stroke={trees} strokeWidth="3"/>
        <path d="M0 9h83M18-6l18 15v26m-18 0V10m16 0L19-5M60 35V10L44-5" fill="none" stroke="#fffbea" strokeWidth="3"/>
        <path d="M-14 49q28-20 87-19t96 19" fill="#689947"/>
        {[7,27,47,67,87,107].map((x,i)=><g key={x} transform={'translate('+x+' '+(42-i%3*3)+')'}>
          <path fill="#316638" d="M0 2Q-10 2-9-6Q-1-6 0 2Q9-6 10-3T0 2"/>
          <circle r="4" fill={i%2?'#ffc634':'#ff9676'} cy="-8"/>
        </g>)}
      </g>}
      {chapter===1 && <g transform="translate(454 48)">
        <path d="M-21 85V5H21V85Z" fill="#edb46e"/><path d="M4 5h17v80H4Z" fill="#cb795c"/>
        <path fill="#322f56" d="M-28 6L0-33 28 6ZM-26 43H26V49H-26ZM-7 85V62q7-11 14 0v23"/>
        <circle cy="25" r="13" stroke="#714250" strokeWidth="3" fill="#fff5c3"/>
        <path d="M0 15v10l7-3" stroke="#432e4a" strokeWidth="3" fill="none" strokeLinecap="round"/>
      </g>}
      {chapter===2 && <g transform="translate(450 70)">
        <path fill="#fff5a9" opacity=".4" d="M0 0l-220-31v36z"/>
        <path d="M-17 68L-9 0H9l8 68Z" fill="#ffe2c4"/>
        <path d="M-14 44l27-19 2 17-31 19zM-10 11h20L-12 27Z" fill="#da523b"/>
        <path d="M-16 0L0-15 16 0ZM-16 6h32v6h-32z" fill="#1e3755"/>
        <rect x="-7" y="-2" width="14" height="9" rx="2" fill="#fff180"/>
        <path d="M-37 75h141" stroke="#ffe180" strokeWidth="3" strokeDasharray="5 8"/>
      </g>}
      <g className="air-bob">
        <g transform="translate(286 64) rotate(4)">
          <path d="M-20 22v31m38-31v31" fill="none" stroke="#273452" strokeWidth="2"/>
          <g stroke="#713f37" strokeWidth="2.5" strokeLinejoin="round">
            <rect x="-23" y="46" width="46" height="29" rx="4" fill="#fff4c4"/>
            <path d="M-21 48 0 63 21 48" fill="#ffdc8a"/>
            <circle cy="62" r="4" fill="#db5342" stroke="none"/>
          </g>
          <path d="M-22 18l-7 16h-9 73q6 0 9-6m-20 5-7-15M-3-19v-15" fill="none" stroke="#203452" strokeLinecap="round" strokeWidth="5"/>
          <path d="M-86-34H81" stroke="#17304c" strokeWidth="4" strokeLinecap="round"/>
          <ellipse cx="0" cy="-34" rx="96" ry="5" fill="#fff" opacity=".32"/>
          <path d="M-20-10l-80-2-9-18-9 1 5 33 93 9z" fill="#f66433" stroke="#642e38" strokeWidth="2"/>
          <path d="M-106-7l89 5" stroke="#ffda66" strokeWidth="5"/>
          <circle cx="-106" cy="-6" r="16" stroke="#fff" strokeWidth="3" opacity=".8" fill="#2a3d6066"/>
          <path d="M-115-16l18 20m1-19-20 18" stroke="#263753" strokeWidth="4"/>
          <path d="M-45 0q1-25 28-25H8Q45-25 52 6q4 21-40 21H-9Q-41 27-45 0Z" fill="#f66c32" stroke="#5b3645" strokeWidth="3"/>
          <path d="M-43 2q44 22 94 7-5 14-47 15-41 0-47-22" fill="#ffc549"/>
          <path d="M7-20Q36-21 47 5H8ZM-3-20v24h-27V-9q1-11 11-11Z" fill={'url(#'+uid+'glass)'} stroke="#28314a" strokeWidth="3"/>
          <path d="M15-13q11-1 18 7m-55-8h8" stroke="white" opacity=".74" strokeWidth="4" fill="none" strokeLinecap="round"/>
        </g>
      </g>
    </svg>
  );
}
