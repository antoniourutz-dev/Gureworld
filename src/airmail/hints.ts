import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import type { Task } from './dispatch';
import type { StopId } from './logbook';

/** A second prompt focuses on one comparison, leaving the last move to the learner. */
export function scaffold(id:StopId, step:number, q:Task, wrong:number[], lang:AppLanguage) {
  const t=translator(lang);
  switch(id) {
    case 'ku': {
      const n=step+1;
      const weight=parseInt(q.tiles[wrong[0]]);
      return t('Cada parte pesa 6 kg. Has elegido ', 'Zati bakoitzak 6 kg pisatzen du. Hautatu duzun pisua ', 'Each part weighs 6 kg. Your choice was ')+weight+
        t(' kg. Suma 6 kg ', ' kg da. Batu 6 kg ', ' kg. Add 6 kg ')+n+
        (n===1?t(' vez.', ' aldiz.', ' time.'):t(' veces.', ' aldiz.', ' times.'));
    }
    case 'natura': {
      const row=(i:number)=>q.tiles[i].match(/\d+/g)!;
      const a=row(wrong[0]),b=row(wrong[1]);
      const changed=t('luz,agua,temperatura','argia,ura,tenperatura','light,water,temperature').split(',').filter((_,j)=>a[j]!==b[j]);
      return t('En las macetas que elegiste cambia lo siguiente','Aukeratutako loreontzietan hau aldatu da','These conditions changed in your selection')+' · '+changed.join(' + ')+'.';
    }
    case 'historia':
    case 'french': {
      const i=wrong.findIndex((v,j)=>v!==q.solution[j]);
      return t('Revisa la pieza en la posición ', 'Berrikusi kokapen hau ', 'Check position ')+(i+1)+' · '+q.tiles[wrong[i]]+'.';
    }
    case 'bira':
    case 'english': {
      const target=q.solution[0], hit=wrong[0];
      return Math.floor(target/3)===Math.floor(hit/3)
        ? t('La fila es correcta. Cambia la columna.', 'Ilara egokia da. Aldatu zutabea.', 'The row is correct. Change columns.')
        : hit%3===target%3
          ? t('La columna es correcta. Cambia de fila.', 'Zutabea egokia da. Aldatu ilara.', 'The column is correct. Change rows.')
          : t('Revisa tanto la fila como la columna.', 'Berrikusi ilara eta zutabea.', 'Check both the row and the column.');
    }
    case 'arte':
    case 'doinu': {
      const hits=wrong.filter(i=>q.solution.includes(i)).length;
      const i=wrong.find(i=>!q.solution.includes(i))!;
      return t('Coincidencias','Bat datozenak','Matches')+' · '+hits+'/'+q.solution.length+'. '+
        t('Revisa primero ', 'Berrikusi lehenik ', 'Start by checking ')+q.tiles[i]+'.';
    }
    case 'zientzia':
      return [t('Usa I = V ÷ R. La unidad de corriente es el amperio.', 'Erabili I = V ÷ R. Korrontearen unitatea amperea da.', 'Use I = V ÷ R. Current is measured in amperes.'),
        t('Por las dos lámparas pasa la misma corriente. La resistencia total es 12 Ω.', 'Bi lanparetatik korronte bera igarotzen da. Erresistentzia osoa 12 Ω da.', 'The same current passes through both lamps. Their total resistance is 12 Ω.'),
        t('Cada rama recibe 1,5 V. Divide por 6 Ω y duplica esa corriente.', 'Adar bakoitzak 1,5 V jasotzen du. Zatitu 6 Ω-ez eta bikoiztu korronte hori.', 'Each branch has 1.5 V across it. Divide by 6 Ω and double that current.')][step];
  }
}
