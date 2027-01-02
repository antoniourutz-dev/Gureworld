import { scaffold } from './hints';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, MailCheck, RotateCcw, Send } from 'lucide-react';
import { Sheet } from '../valley/Map';
import { translator, names } from '../valley/puzzles';
import type { DoorProps } from './MailDoor';
import { Scene } from './Scene';
import { accepts, dispatch } from './dispatch';
import { delivered, letters, post, stops, type StopId } from './logbook';
import './mail.css';

export default function AirMail({ id: start, close, p, update, lang }: DoorProps & { close: () => void }) {
  const t = translator(lang);
  const title = t('Correo aéreo', 'Aireko posta', 'Air mail');
  const labels = { ...names(lang), english:t('Inglés','Ingelesa','English'), french:t('Francés','Frantsesa','French') };
  const chapters = [
    t('Semillas tras la riada','Haziak uholdearen ondoren','Seeds after the flood'),
    t('El secreto de la torre','Dorrearen sekretua','The tower’s secret'),
    t('Luces en la niebla','Argiak laino artean','Lights in the fog'),
  ];
  const first = start ?? stops.find(s => delivered(p,s)<3) ?? stops[0];
  const [id, setId] = useState<StopId>(first);
  const [step, setStep] = useState(() => delivered(p,first)%3);
  const chapter = Math.floor(stops.indexOf(id)/3);
  function visit(next:StopId) {
    setId(next);
    setStep(delivered(p,next)%3);
  }
  function next() {
    if (step<2) return setStep(step+1);
    const i=stops.indexOf(id);
    const rest=[...stops.slice(i+1),...stops.slice(0,i)];
    const pending=rest.find(s => delivered(p,s)<3);
    if (pending) visit(pending);
    else close();
  }
  return (
    <Sheet title={title} className={'mail-sheet mail-'+chapter} onClose={close} lang={lang}>
      <div className="air-head">
        <div><small>{title} · {letters(p)}/27</small><h2>{chapters[chapter]}</h2></div>
        <div className="air-track">{chapters.map((name,i) => {
          const part=stops.slice(3*i,3*i+3);
          const n=part.reduce((sum,s)=>sum+delivered(p,s),0);
          return <button key={i} title={name} aria-label={name+' · '+n+'/9'}
            aria-pressed={i===chapter} onClick={()=>visit(part.find(s=>delivered(p,s)<3)??part[0])}>
            {n===9?<Check size={18}/>:i+1}
          </button>;
        })}</div>
      </div>
      <Scene chapter={chapter}/>
      <div className="air-body">
        <div className="air-nav">
          <select aria-label={t('Destino','Helmuga','Destination')} value={id} onChange={e=>visit(e.target.value as StopId)}>
            {chapters.map((name,i)=><optgroup label={name} key={i}>
              {stops.slice(i*3,i*3+3).map(s=><option key={s} value={s}>{labels[s]} · {delivered(p,s)}/3</option>)}
            </optgroup>)}
          </select>
          <div className="air-steps">
            {[0,1,2].map(n=><button key={n} aria-pressed={step===n} onClick={()=>setStep(n)}
              aria-label={t('Carta ','Gutuna ','Letter ')+(n+1)} disabled={n>delivered(p,id)}>
              {n<delivered(p,id)?<MailCheck size={18}/>:n+1}
            </button>)}
          </div>
        </div>
        <Letter key={id+step} {...{id,step,p,update,lang,next,chapter}}/>
      </div>
    </Sheet>
  );
}

function Letter({id,step,p,lang,update,next,chapter}: DoorProps & {
  id:StopId; step:number; chapter:number; next:()=>void;
}) {
  const t=translator(lang);
  const q=dispatch(id,step,lang);
  const [picked,pick]=useState<number[]>([]);
  const [mistake,miss]=useState(false);
  const [attempts,setAttempts]=useState(0);
  const [hint,show]=useState(false);
  const [result,finish]=useState<null|'passed'|'review'>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const action=useRef<HTMLButtonElement>(null);
  const full=picked.length===q.solution.length;
  const single=q.solution.length===1;
  const sequence=q.kind==='sequence';
  const complete=letters(p)===27;
  const chapterDone=step===2 && stops.slice(chapter*3,chapter*3+3).every(s=>delivered(p,s)===3);
  const ending=[
    t('Lur nos manda una foto del primer brote. Bajo la tierra encontró una llave de la torre.', 'Lurrek lehen kimuaren argazkia bidali digu. Lurpean dorreko giltza aurkitu du.', 'Lur sends a photo of the first sprout. A key to the tower was buried underneath.'),
    t('Las campanas responden al otro lado del río. El piloto ya sabe dónde buscar la pista.', 'Ibaiaren bestaldetik erantzun dute kanpaiek. Pilotuak badaki non bilatu pista.', 'Bells answer from across the river. The pilot knows where to look for the runway.'),
    t('El tren cruza la niebla. Al abrir el paquete, Colette encuentra semillas para todo el pueblo.', 'Trenak lainoa zeharkatu du. Paketean herri osorako haziak aurkitu ditu Colettek.', 'The train crosses the fog. Colette opens the parcel to find seeds for the whole village.'),
  ][chapter];
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    heading.current?.closest('dialog')?.scrollTo(0,0);
  },[]);
  useEffect(()=>{
    if (result) action.current?.focus({preventScroll:true});
    if (result || mistake) action.current?.scrollIntoView({block:'nearest'});
  },[result,mistake]);
  function toggle(i:number) {
    if(result) return;
    miss(false);
    if(picked.includes(i)) pick(picked.filter(n=>n!==i));
    else if(single) pick([i]);
    else if(!full) pick([...picked,i]);
  }
  function check() {
    if(!full || result) return;
    if(!accepts(q,picked)) { setAttempts(n=>n+1); miss(true); show(true); return; }
    const saved=post(p,id,step);
    finish(saved===p?'review':'passed');
    if(saved!==p) update(saved);
  }
  return (
    <div className={'air-task air-'+q.kind} data-testid={'mail-'+id+'-'+step}>
      <p className="air-story">{q.story}</p>
      <h3 ref={heading} tabIndex={-1} lang={id==='french'?lang:q.voice??lang}>{q.prompt}</h3>
      {q.legend && <div className="air-legend">{q.legend}</div>}
      {sequence && <div aria-live="polite" className="air-phrase" lang={id==='french'?'fr':lang}>
        {picked.length ? picked.map(i=>q.tiles[i]).join(id==='french'?' ':' → ') :
          t('Toca las piezas en orden.','Ukitu piezak ordenan.','Tap the tiles in order.')}
      </div>}
      <div className="air-puzzle">
        {q.source && <div className="air-source">
          <small>{t('Modelo','Eredua','Model')}</small>
          <div className="air-grid" role="img" aria-label={t('Marcados','Markatuak','Marked')+' '+q.source.map(i=>q.tiles[i]).join(', ')}>
            {q.tiles.map((v,i)=><span key={i} className={q.source!.includes(i)?'marked':''}>{v}</span>)}
          </div>
        </div>}
        <div className="air-target">
          {q.source && <small>{t('Tu respuesta','Zure erantzuna','Your answer')}</small>}
          <div className="air-grid" lang={id==='french'?'fr':lang}>
            {q.tiles.map((v,i)=>{
              const on=picked.includes(i);
              return <button key={i} aria-pressed={on} data-piece={i} disabled={!!result||(!single && full && !on)} onClick={()=>toggle(i)}>
                {on && (sequence?<b>{picked.indexOf(i)+1}</b>:<Check size={16}/>)} {v}
              </button>;
            })}
          </div>
        </div>
      </div>
      <div role="status" aria-live="polite">
        {result ? <div className="air-reason">
          <b>{result==='passed' ? t('¡Entregada!','Entregatuta!','Delivered!')+' +10 XP'+(step===2?' · +5 '+t('monedas','txanpon','coins'):'') :
            t('Repaso completado','Berrikusketa osatuta','Review complete')}</b>
          <div lang={id==='french'?'fr':lang}>{q.why}</div>
          {chapterDone && <div>{ending}</div>}
          {complete && <b>{t('¡Han llegado las 27 cartas!','27 gutunak iritsi dira!','All 27 letters have arrived!')}</b>}
        </div> : hint && <div className="air-clue">
          {mistake && <b>{t('Revisa tu elección. ','Berrikusi erantzuna. ','Check your choice. ')}</b>}{q.clue}
          {mistake && attempts>1 && <div>{scaffold(id,step,q,picked,lang)}</div>}
        </div>}
      </div>
      <div className="air-actions">
        {result ? <button ref={action} className="air-submit" onClick={next} data-testid="mail-next">
          {complete && step===2 ? t('Terminar','Amaitu','Finish') : t('Continuar','Jarraitu','Continue')} <ArrowRight size={18}/>
        </button> : <>
          <button aria-pressed={hint} onClick={()=>show(!hint)} aria-label={t('Pista','Laguntza','Hint')}><Lightbulb size={20}/></button>
          <button disabled={!picked.length} aria-label={t('Reiniciar','Berrabiarazi','Reset')} onClick={()=>{pick([]);miss(false);}}><RotateCcw size={18}/></button>
          <button className="air-submit" ref={action} onClick={check} disabled={!full} data-testid="mail-check">
            <Send size={17}/> {t('Comprobar','Egiaztatu','Check')} {!single && picked.length+'/'+q.solution.length}
          </button>
        </>}
      </div>
    </div>
  );
}
