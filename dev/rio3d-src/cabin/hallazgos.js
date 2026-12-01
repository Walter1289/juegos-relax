/* hallazgos.js — dos pequeños gustos para que cada tarea tenga su momento, sin metas ni contadores:
   1) primerUso(id): la primera vez que usas cada herramienta, la cabaña lo reconoce con una frase, un sonido y un destello. La cámara no se toca: el control es siempre del jugador.
   2) hallazgosStep: a veces, al dejar casi limpia una zona, aparece algo que alguien guardó (moneda, nota de Mara, omamori…). Qué zonas guardan algo lo decide una semilla de cada partida. */
import {ITEMS} from './items.js';
import {state,save} from './state.js';
import {cur} from './dirt.js';
import {isHigh} from './tools.js';
import {toast} from './ui.js';
import {hero} from './hero.js';
import {puff,burst} from './fx.js';
import {addMem} from './habitar.js';
import {A} from '../audio.js';

/* ---------- 1) primer uso de cada herramienta ---------- */
const FU={
  pano:{t:'Zōkin: el paño toca la madera y el polvo se deja ir, sin resistirse.',n:0,c:0xffffff,s:'chime'},
  mazo:{t:'Kozuchi: un golpe suave, y la madera recuerda su forma.',n:2,c:0xffe9b0,s:'creak'},
  escoba:{t:'Hōki: el polvo de lo alto baja despacio, como nieve ligera.',n:4,c:0xf2f0ff,s:'chime'},
  escalera_m:{t:'Hashigo: un peldaño a la vez, y el techo se acerca sin prisa.',n:1,c:0xffe9b0,s:'creak'},
  te:{t:'Chadōgu: sube el vapor y, por un momento, el tiempo se detiene.',n:3,c:0xfff4dc,s:'chime'},
  regadera:{t:'Jōro: el agua cae despacio y las hojas la reciben.',n:2,c:0xcfe8ff,s:'chime'}};
const q=[];let qBusy=false;
function drain(){
  if(qBusy||!q.length)return;qBusy=true;const id=q.shift(),e=FU[id];
  setTimeout(()=>{toast(e.t);const p=hero.position;puff(p.x,p.y+1.1,p.z+.2,14,e.c,3,1.6);
    try{A.chime(.4,e.n);if(e.s==='creak')A.creak()}catch(x){}UX.hap([8,50,8]);
    setTimeout(()=>{qBusy=false;drain()},3800)},800)}
/** la primera vez que se usa la herramienta: una escena breve (se avisa una sola vez por partida) */
export function primerUso(id){
  if(!FU[id])return;const f=state.found.fu||(state.found.fu={});if(f[id])return;f[id]=1;save();q.push(id);drain()}
export const visto=id=>!!(state.found.fu&&state.found.fu[id]);
/** ¿alguna de las manchas bajo el pincel es de lo alto? */
export const hayAlto=(near,itemById)=>near.some(x=>{const o=itemById(x.m.userData.item);return o&&isHigh(o)});

/* ---------- 2) lo que alguien guardó bajo la suciedad ---------- */
const NOTAS=['«Si limpias despacio, la casa te cuenta sus cosas.» — nota doblada, firmada con una M.',
  '«Dejé una taza de té junto a la ventana por si alguien volvía.» — letra de Mara.',
  '«El mejor remiendo es el que se nota y brilla.» — letra de Mara, al margen de un dibujo.',
  '«Hoy llovió sobre el tejado y no tuve prisa por nada.» — letra de Mara.',
  '«Cuando la montaña calla, escucho la casa respirar.» — letra de Mara.'];
const COSAS=[
  {k:'moneda',t:'Bajo la suciedad brilla una moneda antigua, con su agujero cuadrado. La guardas como recuerdo.',m:1,n:0},
  {k:'omamori',t:'Una bolsita de omamori, descolorida y aún atada con hilo rojo. Alguien pidió protección para esta casa.',m:2,n:3},
  {k:'concha',t:'Una concha pequeña y lisa, olvidada tras el rincón. Huele un poco a mar lejano.',m:1,n:1},
  {k:'ginkgo',t:'Una hoja de ginkgo prensada, todavía amarilla. Alguien la guardó para el otoño.',m:1,n:4},
  {k:'nota',t:'Entre la mugre aparece una nota doblada. La guardas en la libreta de la cabaña.',m:0,n:2}];
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0)};
const roll=(seed,id)=>hash(seed+':'+id);
export {guarda};
const GUARDA=.45,LIMPIO=.82;                 // fracción de zonas que guardan algo · limpieza a partir de la cual aparece
let t=0,pend=false;
/** cosa guardada en la zona o 0: depende de la semilla de la partida, no del jugador (no se puede «forzar») */
function guarda(seed,o){const r=roll(seed,o.id);return(r%1000)/1000<GUARDA?1+((r>>>10)%COSAS.length):0}
/** partidas ya empezadas: las herramientas que ya se usaron no repiten su escena (se marcan en silencio) */
function veterano(f){
  const fu=f.fu||(f.fu={}),rep=o=>!!state.repaired[o.id];
  if(state.best>.02)fu.pano=1;
  if(ITEMS.some(rep))fu.mazo=1;
  if(ITEMS.some(o=>isHigh(o)&&(cur.items[o.id]||0)>.08))fu.escoba=1;
  if(ITEMS.some(o=>isHigh(o)&&rep(o)))fu.escalera_m=1;
  if(state.mem>0||state.notes.length)fu.te=1;
  f.fuInit=1}
export function hallazgosStep(dt,started){
  t-=dt;if(t>0||!started)return;t=1;
  const f=state.found;if(!f.fuInit)veterano(f);if(!f.seed)f.seed=String((Math.random()*1e9)|0);if(!f.sr)f.sr={};const first=!f.srInit;
  for(const o of ITEMS){if(f.sr[o.id]||(cur.items[o.id]||0)<LIMPIO)continue;
    const k=guarda(f.seed,o);f.sr[o.id]=k||-1;                         // -1: esa zona no guardaba nada
    if(first||!k||pend)continue;                                       // partidas ya empezadas: se marca en silencio
    pend=true;setTimeout(()=>{pend=false;revela(o,k)},2600)             // tras el aviso de purificación, sin pisarlo
    break}
  f.srInit=1}
function revela(o,k){
  let c=COSAS[k-1];
  if(c.k==='nota'){const n=NOTAS.find(x=>!state.notes.includes(x));if(n)state.notes.push(n);else c=COSAS[0]}
  if(c.m)addMem(c.m);
  toast(c.t);burst(o.focus);UX.hap([10,50,10,50,10]);try{A.chime(.5,c.n);setTimeout(()=>A.sparkle(),260)}catch(e){}save()}
