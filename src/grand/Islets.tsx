import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { build, type Part } from './models';
import type { looks } from './Kit';

type Theme = keyof typeof looks;
type Tones = (typeof looks)[Theme];
const cream='#fff1ca', slate='#344b66', wood='#874935', red='#d34937', gold='#ffbd45', teal='#14878e';
const paint = new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.84, flatShading:true});
const box=(color:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0):Part=>
  ['b',color,[x,y,z],[w,h,d],[0,0,tilt]];
const pole=(color:string,x:number,y:number,z:number,w:number,h:number):Part=>
  ['c',color,[x,y,z],[w,h,w]];
const point=(color:string,x:number,y:number,z:number,w:number,h:number):Part=>
  ['k',color,[x,y,z],[w,h,w]];
const pine=(x:number,z:number,h:number):Part[]=>[
  pole(wood,x,h*.23,z,.07,h*.46),
  point('#176661',x,h*.49,z,h*.78,h*.67),
  point('#239473',x,h*.7,z,h*.63,h*.61),
  point('#73b94c',x,h*.91,z,h*.44,h*.48)
];
const mast=(x:number,y:number,z:number):Part[]=>[
  pole(slate,x,y+.23,z,.025,.5),box(red,x+.155,y+.38,z,.3,.16,.025,-.09),point(gold,x,y+.51,z,.07,.07)
];

function village(theme: Theme):Part[] {
  const tiles:Part[]=[];
  for(const s of [-1,1]){
    const x=s*.375, h=s===1?1.14:.84;
    const accent=theme==='french' ? slate : theme==='arte'||theme==='artistak' ? s===1?'#e35391':'#08a8ae' : red;
    tiles.push(box(s===1?cream:'#ffc681',x,h/2,0,.7,h,.72),
      box(wood,x,h*.46,.376,.72,.045,.055),box(wood,x,.19,.38,.16,.38,.05),
      box(wood,x+.21,h+.21,-.1,.105,.42,.12));
    for(const k of [-1,1]){
      tiles.push(box(accent,x+k*.2,h+.11,0,.53,.105,.89,-k*.57),
        box(slate,x+k*.15,h*.73,.37,.14,.21,.045),box(gold,x+k*.15,h*.73,.4,.095,.15,.02));
      if(theme==='bira')tiles.push(box(red,x+k*.305,h*.47,.39,.055,h*.94,.045));
    }
  }
  return tiles;
}

/** Each clifftop is a single cached, vertex-coloured mesh, including the little details. */
function landmark(id:Theme):Part[] {
  switch(id) {
    case 'english': return [
      ...[0,1,2,3].map((n)=>pole(n%2?red:cream,0,.2+n*.4,0,.82-.083*n,.406)),
      pole(slate,0,1.62,0,.86,.09), pole('#ffec87',0,1.84,0,.5,.38),
      ...[-1,1].map(s=>pole(slate,s*.22,1.84,.12,.04,.39)),
      point(red,0,2.14,0,.82,.39),pole(gold,0,2.4,0,.035,.23),box(slate,0,.23,.401,.21,.44,.03),
      ...pine(-.66,.08,.56)
    ];
    case 'french': {
      const lattice:Part[]=[];
      for(const s of [-1,1]){
        lattice.push(box(slate,s*.43,.49,0,.17,1.18,.27,s*.49),
          box(slate,s*.135,1.44,0,.12,1.12,.19,s*.145),
          box(wood,s*.3,.69,0,.075,.68,.26,-s*.75));
      }
      return [...lattice,box(slate,0,.54,0,1.13,.14,.46),box(gold,0,.62,.22,1.1,.04,.03),
        box(slate,0,1,0,.72,.095,.32),box(gold,0,1.95,0,.3,.17,.3),pole(slate,0,2.21,0,.041,.44),...pine(.73,.22,.52)];
    }
    case 'ku': return [pole(cream,0,.65,0,.9,1.32),point(red,0,1.53,0,1.13,.62),
      box(wood,0,.24,.45,.25,.49,.043),box(gold,.05,.22,.48,.045,.045,.035),...pine(.6,.32,.61)];
    case 'zientzia': return [pole('#dfdbf2',0,.39,0,1.3,.8),pole(blue,0,.79,0,1.47,.12),
      ['s',teal,[0,.82,0],[1.32,1.32,1.32]],
      ['c',slate,[.51,1.4,.15],[.28,1.16,.28],[.22,.04,-.82]],
      ['c',gold,[.91,1.77,.23],[.41,.2,.41],[.22,.04,-.82]],
      ...[-.36,0,.36].map(x=>box(blue,x,.42,Math.sqrt(.65**2-x*x),.16,.31,.05))];
    case 'historia': {
      const castle:Part[]=[box('#f6c184',0,.54,0,1.19,1.1,.78),box(wood,0,.27,.4,.3,.57,.04),...mast(-.59,1.8,0)];
      for(const s of [-1,1])castle.push(pole(cream,s*.59,.7,0,.54,1.4),point(slate,s*.59,1.65,0,.69,.66),
        box(wood,s*.59,1,.28,.089,.29,.02));
      for(let j=-1;j<2;j++)castle.push(box(cream,j*.31,1.15,.25,.16,.25,.23));
      return castle;
    }
    case 'natura': return [...pine(-.34,-.22,1.55),...pine(.43,-.11,1.02),...pine(-.62,.35,.59),
      box('#34d4df',.16,.018,.55,.49,.045,.87),...[-1,0,1].map(i=>box(i===0?'#abf7f6':'#41bace',.16+i*.147,-1.14,.984,.15,2.4+i*.52,.06))];
    case 'doinu': {
      const pipes:Part[]=[box(wood,0,.23,0,1.48,.46,.78),box(gold,0,.45,0,1.55,.09,.82)];
      for(let j=-3;j<=3;j++){
        const h=1.48-Math.abs(j)*.31;
        pipes.push(pole('#e39835',j*.208,.48+h/2,-.12,.18,h),pole(cream,j*.208,.48+h,-.12,.21,.09),
          box(cream,j*.203,.42,.44,.185,.07,.35));
        if(![-1,2,3].includes(j))pipes.push(box(slate,j*.203+.1,.51,.37,.095,.1,.2));
      }
      return pipes;
    }
    case 'arte':
    case 'artistak': {
      const pencils:Part[]=[];
      for(const [i,tone] of [teal,gold,'#e95f81',blue,'#b060cb'].entries()){
        const x=(i-2)*.31, h=1.53-((i*3)%5)*.16;
        pencils.push(pole(tone,x,h/2,0,.3,h),point(cream,x,h+.19,0,.3,.4),point(tone,x,h+.36,0,.11,.14),pole(cream,x,.26,0,.31,.061));
      }
      return pencils;
    }
    default: return village(id);
  }
}
const blue='#2f588a';
function island(id:Theme,p:Tones,type:number) {
  const cliff:Part[]=[pole(p.floor,0,-.074,0,2,.17),pole(p.edge,0,-.2,0,1.94,.11),
    ['k',p.rock,[0,-.91,0],[1.88,1.42,1.88],[Math.PI,0,0]]];
  for(let j=0;j<7;j++){
    const x=Math.sin(6.283*j/7)*.69,z=Math.cos(6.283*j/7)*.69;
    cliff.push(['g',j%3?p.rock:p.edge,[x,-.35,z],[.52,.68+j%3*.31,.53]],
      ['g',j%2?cream:gold,[x*1.21,.084,z*1.21],[.13,.19,.12]]);
  }
  if(type===0)cliff.push(...landmark(id));
  else if(type===1)cliff.push(...village(id));
  else cliff.push(...pine(-.25,.04,1.2),...pine(.45,-.03,.82),...pine(.1,.45,.53));
  return build('sky-isle-'+id+'-'+type,cliff);
}

/** A pair of continuous, folded ridgelines beyond the islands. Fade to the sky at the base. */
function ridges(p:Tones) {
  const pos:number[]=[], cols:number[]=[];
  const mist=new THREE.Color(p.low), base=new THREE.Color(p.deep), rock=new THREE.Color(p.rock);
  for(const layer of [0,1]) {
    const n=144,r=133-29*layer;
    const edge=(i:number)=>{
      const a=i/n*Math.PI*2;
      const y=-13-layer*15+7*Math.cos(a*7)+3*Math.sin(a*19)+3*Math.sin(a*39+layer);
      return [r*Math.sin(a),y,r*Math.cos(a)];
    };
    for(let i=0;i<n;i++) {
      const [x,y,z]=edge(i), [u,h,w]=edge(i+1);
      const ink=base.clone().lerp(rock,.14).lerp(mist,layer ? .29:.58);
      const light=ink.clone().lerp(mist,y>h ? .17:.025);
      const below=base.clone().lerp(mist,layer ? .04:.17);
      pos.push(x,y,z,u,h,w,x,-91,z, u,h,w,u,-91,w,x,-91,z);
      for(const c of [light,light,below,ink,below,below])cols.push(c.r,c.g,c.b);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
  return geo;
}
function sails() {
  const parts:Part[]=[['c',gold,[0,0,.03],[.21,.2,.21],[Math.PI/2,0,0]]];
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    parts.push(box(wood,.51*Math.sin(a),.51*Math.cos(a),0,.05,1.08,.054,-a),
      box(cream,.68*Math.sin(a)+.11*Math.cos(a),.68*Math.cos(a)-.11*Math.sin(a),0,.21,.64,.035,-a));
  }
  return build('sky-sails',parts);
}
export function Islets({id,p}:{id:Theme;p:Tones}) {
  const group=useRef<THREE.Group>(null);
  const relief=useMemo(()=>ridges(p),[p]);
  useEffect(()=>()=>relief.dispose(),[relief]);
  const models=useMemo(()=>[0,1,2].map(n=>island(id,p,n)),[id,p]);
  const wheel=useMemo(()=>id==='ku'?sails():null,[id]);
  useFrame(({clock})=>{
    group.current!.children.forEach((g,i)=>{
      g.position.y=-6+(i%3)*1.6+Math.sin(clock.elapsedTime*.42+i)*.75;
      if(g.children[1])g.children[1].rotation.z=.62+clock.elapsedTime*.35;
    });
  });
  return <>
    <mesh geometry={relief} renderOrder={-8}>
      <meshBasicMaterial vertexColors fog={false} side={THREE.DoubleSide} />
    </mesh>
    <group ref={group} dispose={null}>
      {[1,2,0,1,2,0].map((type,i)=>{
        const a=i*Math.PI/3+.46, r=34+i%3*3, s=type===2?3.6:4.7;
        return <group key={i} position={[Math.sin(a)*r,-6,Math.cos(a)*r]} rotation-y={Math.PI+a-.18} scale={s}>
          <mesh geometry={models[type]} material={paint}/>
          {type===0 && wheel && <mesh geometry={wheel} material={paint} position={[0,1.25,.62]}/>}
        </group>
      })}
    </group>
  </>;
}
