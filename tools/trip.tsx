import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ProgressManager } from '../src/systems/ProgressManager';
import { heroes } from '../src/systems/heroes';
import Viaje from '../src/viaje/Viaje';
import '../src/index.css';
const q = new URLSearchParams(location.search);
function Host() {
  const [p, setP] = useState<any>(() => { const s = ProgressManager.loadSync().pedagogical; return { ...s, aventura: { ...s.aventura, grade: Number(q.get('grade') ?? 5) as 5 }, viaje: { ...s.viaje, step: Number(q.get('step') ?? 0), errands: Number(q.get('errands') ?? 0), flights: 0, tale: (q.get('tale') ?? 'names') as any, whale: Number(q.get('whale') ?? 0), summit: Number(q.get('summit') ?? 0), vela: Number(q.get('vela') ?? 0), cups: (q.get('cups') ?? '0,0,0').split(',').map(Number), cloth: Number(q.get('cloth') ?? 0), finds: q.get('finds')?.split(',') ?? [] } }; });
  const ref = useRef(p); ref.current = p;
  (window as any).__p = p;
  return <Viaje switches={[]} p={p} lang={(q.get('lang') ?? 'es') as 'es'} avatar={{ ...heroes[Number(q.get('hero') ?? 0)].avatar, ...(q.get('hat') ? { hat: q.get('hat') } : {}) } as any} quality={(q.get('q') ?? 'medium') as 'medium'} volume={0} commit={(f) => { const o = f(ref.current); ref.current = o.next; setP(o.next); return o; }} close={() => ((window as any).__closed = true)} />;
}
createRoot(document.getElementById('r')!).render(<Host />);
