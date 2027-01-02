import { memo } from 'react';

/** Artwork stays inside the moving hit areas. Only the wings and rotor accents animate. */
export const Bee = memo(function Bee() {
  return <svg viewBox="0 0 76 60" aria-hidden="true">
    <g stroke="#40243a" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round">
      <g className="bee-wings" stroke="#abdff0" fill="#eafffb">
        <path d="M37 33C30 5 54 -9 51 9Q50 22 37 33Z"/>
        <path d="M36 31C15 27 5 4 18 4Q31 4 36 31Z"/>
        <path d="M34 28L22 11M39 24L45 10" fill="none" strokeWidth="1.5"/>
      </g>
      <path d="M14 32L2 40L16 43" fill="#40243a"/>
      <ellipse cx="30" cy="36" rx="21" ry="15" fill="#ffb519"/>
      <path d="M17 25Q13 37 21 49L27 50Q18 36 25 22ZM34 22Q27 38 37 50L43 47Q35 35 41 25Z" stroke="none" fill="#412c43"/>
      <path d="M23 51L19 55M36 50L34 56M49 22Q53 10 60 12M57 25Q66 15 69 21" fill="none"/>
      <circle cx="53" cy="35" r="16" fill="#ffdd4d"/>
      <path d="M43 40Q54 51 65 38Q55 57 43 40Z" stroke="none" fill="#f3a229"/>
      <ellipse cx="57" cy="32" rx="3.3" ry="4.8" fill="#40243a"/>
      <circle cx="58" cy="30" r="1.7" fill="white" stroke="none"/>
      <circle cx="48" cy="38" r="3" fill="#fc8568" stroke="none"/>
      <path d="M56 41Q59 45 63 40" fill="none" strokeWidth="1.8"/>
    </g>
  </svg>;
});
export const Blossom=memo(function Blossom({color}:{color:string}) {
  return <svg viewBox="0 0 50 50" aria-hidden="true">
    <path d="M25 25Q49 22 49 45Q30 46 25 25" fill="#8fe468" stroke="#186044" strokeWidth="1.6"/>
    <g fill={color} stroke="#fff5da" strokeWidth="1.7">
      {[0,1,2,3,4,5].map(i=><ellipse key={i} cx="24" cy="12" rx="7.5" ry="10" transform={'rotate('+(i*60)+' 24 24)'}/>)}
    </g>
    <circle cx="24" cy="24" r="10" fill="#ffce30" stroke="#863f20" strokeWidth="2"/>
    <path d="M19 22Q21 17 26 19" fill="none" stroke="#fff9cd" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
});
export const Smog=memo(function Smog(){
  return <svg viewBox="0 0 58 42" aria-hidden="true">
    <path d="M12 35C0 35 -1 16 11 15C8 2 28 -3 32 10C37 2 51 8 47 17C62 19 57 38 46 35Z" fill="#515568" stroke="#ffb5a2" strokeWidth="2"/>
    <path d="M10 24Q22 34 29 28Q40 35 49 25" fill="none" stroke="#373a51" strokeWidth="4"/>
    <path d="M17 15L23 18M37 15L31 18M25 25Q28 22 31 25" fill="none" stroke="#ffede3" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>;
});
export const Drone=memo(function Drone(){
  return <svg viewBox="0 0 100 48" aria-hidden="true">
    <g fill="none" stroke="#bafcff" strokeWidth="4" strokeLinecap="round">
      <path d="M15 10V21L35 25M85 10V21L65 25M39 33L33 43H27M61 33L67 43H73"/>
      <path d="M3 9H27M73 9H97" className="drone-blades" stroke="#ffda5a"/>
    </g>
    <rect x="25" y="12" width="50" height="25" rx="12" stroke="#e1feff" strokeWidth="2.4" fill="#18c6da"/>
    <rect x="33" y="17" width="34" height="15" rx="8" fill="#0c3055"/>
    <path d="M43 22V27M57 22V27" stroke="#61ffdf" strokeWidth="4" strokeLinecap="round"/>
    <circle cx="15" cy="13" r="5" fill="#3fd6ed"/><circle cx="85" cy="13" r="5" fill="#3fd6ed"/>
  </svg>;
});
export const CompassShip=memo(function CompassShip(){
  return <svg viewBox="0 0 88 49" aria-hidden="true">
    <g stroke="#ffe8a6" strokeWidth="2" strokeLinejoin="round">
      <path d="M8 32L2 14L27 20L44 36L61 20L86 14L80 32L44 41Z" fill="#ab5929"/>
      <path d="M6 22L37 29L44 36L51 29L82 22" fill="none"/>
      <circle cx="44" cy="24" r="21" fill="#efb62c"/>
      <circle cx="44" cy="24" r="16" fill="#183c57"/>
      <path d="M44 9L50 24L44 39L38 24Z" fill="#fff5d6" stroke="none"/>
      <path d="M44 9L50 24H38Z" fill="#f34d42" stroke="none"/>
      <circle cx="44" cy="24" r="3" fill="#ffd348" stroke="none"/>
    </g>
  </svg>;
});
