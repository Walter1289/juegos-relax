/* harae.js — 祓: limpiar es purificar. Al dejar limpia una zona, la cabaña lo reconoce con una frase breve y una nota suave.
   Se avisa una sola vez por zona; en partidas ya empezadas se marcan en silencio las que ya estaban limpias. */
import {ITEMS} from './items.js';
import {state,CLEAN_MIN} from './state.js';
import {cur} from './dirt.js';
import {toast} from './ui.js';
import {A} from '../audio.js';
const FR=['El polvo se va y el lugar respira.','Algo antiguo vuelve a estar en calma.','Lo que pesaba se desvanece, sin ruido.','La zona queda limpia, como después de la lluvia.'];
let t=0;
export function haraeStep(dt,started){
  t-=dt;if(t>0||!started)return;t=1;
  const f=state.found;if(!f.hr)f.hr={};const first=!f.hrInit;
  for(const o of ITEMS){if(f.hr[o.id]||(cur.items[o.id]||0)<CLEAN_MIN)continue;f.hr[o.id]=1;
    if(!first){toast(o.name+': purificada. '+FR[ITEMS.indexOf(o)%FR.length]);try{A.chime(.4,(ITEMS.indexOf(o)+2)%5)}catch(e){}break}}   // una por segundo como mucho
  f.hrInit=1}
