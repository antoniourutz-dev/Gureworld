import { useEffect } from 'react';
import { tellQuarter } from '../quarter/store';
import { ArrowRight, CheckCircle, Footprints, Gamepad2, MessagesSquare } from 'lucide-react';
import type { SavedGameState, InteractableTarget } from '../types/world';
import { InteractionSystem, localizeInteractable } from '../systems/InteractionSystem';
import { Sheet } from '../valley/Map';
import { translator } from '../valley/puzzles';
import { quarterNames, type QuarterId } from '../quarter/plan';
import { crops } from '../quarter/logic/natura';
import { workshopIds } from '../quarter/logic/ku';
import { exhibitAt } from '../quarter/content';
import { bits } from '../sky/progress';
import { funIds } from '../grand/progress';
import { WorldCrest } from './WorldCrest';
import './field-guide.css';

export default function FieldGuide({ id, game, close, choose, walk }: {
  id:QuarterId|'arcade'; game:SavedGameState; close:()=>void;
  choose:(target:InteractableTarget)=>void; walk:()=>void;
}) {
  useEffect(()=>{
    if(id==='arcade')return;
    tellQuarter({browsing:true});
    return ()=>tellQuarter({browsing:false});
  },[id]);
  const lang=game.preferences.language, p=game.pedagogical, t=translator(lang);
  const title=id==='arcade'?t('Salón recreativo','Jolas aretoa','Arcade'):quarterNames[id][lang];
  const all=InteractionSystem.getInteractablesForScene(id);
  const main=all.filter(x=>x.type==='quarter' || (x.type==='arcade_game'&&!funIds.some(key=>key===x.payload)));
  const chats=all.filter(x=>x.type==='talk');
  return <Sheet title={title} className="field-guide" onClose={close} lang={lang}>
    <div className="v-head">{id==='arcade'?<Gamepad2/>:<WorldCrest id={id}/>}{title}</div>
    <div className="field-body">
      {id!=='arcade' && <button className="field-walk" onClick={()=>{close();walk();}} data-testid="quarter-walk">
        <Footprints size={22}/>{t('Explorar a pie','Oinez esploratu','Explore on foot')}<ArrowRight size={20}/>
      </button>}
      {chats.length>0 && <div className="field-talks">{chats.map(x=>
        <button key={x.id} data-testid={x.id} onClick={()=>choose(x)}><MessagesSquare size={18}/>{x.label}</button>
      )}</div>}
      <div className="field-stops">
        {main.map((target,i)=>{
          const machine=id==='arcade'?null:exhibitAt(id,i);
          const bed=id==='natura'&&i<12;
          const crop=bed ? p.quarters.garden.plots[i]?.crop : null;
          const name=bed ? (crop ? crops[crop].name[lang] : t('Parcela libre','Lursail librea','Empty plot')) : localizeInteractable(target,lang)!.label.replace(/^Arcade:\s*/i,'');
          const progress=machine?bits(p.sky.exhibits[machine.key]):
            id==='ku'&&i<workshopIds.length?[0,1,2].filter(l=>p.quarters.workshop[workshopIds[i]+'.'+l]).length:null;
          return <button key={target.id} data-testid={target.id} onClick={()=>choose(target)}>
            <b>{bed ? 'ABC'[Math.floor(i/4)]+(1+i%4) : String(i+1).padStart(2,'0')}</b>
            <span>{name}</span>
            {progress===null ? <ArrowRight size={17}/> :
              <small>{progress===3&&<CheckCircle size={14}/>}{progress}/3</small>}
          </button>
        })}
      </div>
    </div>
  </Sheet>;
}
