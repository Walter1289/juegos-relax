/* tools.js — herramientas y accesorios que el lanchero fabrica a medida que avanza la reparación.
   Los materiales se encuentran al limpiar cada zona (una sola vez por zona); cada herramienta pide unos cuantos y se fabrica en el taller (workshop.js). */
import {state,save,CLEAN_MIN} from './state.js';
import {cur} from './dirt.js';
import {ITEMS} from './items.js';
import {Y0} from './util.js';
import {toast} from './ui.js';
export const MATS={tela:'tela vieja',cuerda:'cuerda',bambu:'bambú',madera:'madera',barro:'barro'};
export const TOOLS=[
  {id:'pano',name:'Paño',rec:{},why:'Para limpiar'},
  {id:'mazo',name:'Mazo',rec:{madera:1,cuerda:1},why:'Para reparar'},
  {id:'escoba',name:'Escoba larga',rec:{bambu:2,cuerda:1},why:'Para limpiar lo alto'},
  {id:'escalera_m',name:'Escalera de mano',rec:{madera:3,cuerda:1},why:'Para reparar el techo'},
  {id:'tetera',name:'Tetera',rec:{barro:2},why:'Para el té'},
  {id:'tazas',name:'Tazas',rec:{barro:1},why:'Para el té'},
  {id:'regadera',name:'Regadera',rec:{bambu:1,barro:1},why:'Para regar'}];
export const toolById=id=>TOOLS.find(t=>t.id===id);
const FIND={piso:{madera:4,cuerda:3,bambu:2},escalera:{madera:3,cuerda:1},barandal:{bambu:2,barro:2},techo:{madera:2,barro:2,tela:1},panel:{barro:1,cuerda:1},
  ventana:{tela:1},librero:{madera:1},cama:{tela:2},lampara:{cuerda:1},luces:{cuerda:1},cuadro:{tela:1},plantas:{barro:1},nichos:{madera:1}};
export const has=id=>!!state.tools[id];
export const canCraft=t=>!has(t.id)&&Object.keys(t.rec).every(k=>(state.mat[k]||0)>=t.rec[k]);
export const lacking=t=>Object.keys(t.rec).filter(k=>(state.mat[k]||0)<t.rec[k]).map(k=>MATS[k]+' ×'+(t.rec[k]-(state.mat[k]||0)));
export const repairTools=o=>['mazo'].concat(o.focus[1]-Y0>2.4?['escalera_m']:[]);
/** true si están todas; si no, avisa de cuál falta y de dónde sacar materiales */
export function gate(ids){
  const miss=ids.filter(id=>!has(id));if(!miss.length)return true;
  const t=toolById(miss[0]);toast('Necesitas fabricar: '+t.name+'. '+(canCraft(t)?'Ya tienes los materiales: ábrela en Herramientas.':'Te faltan '+lacking(t).join(', ')+': sigue limpiando.'));
  try{const b=document.getElementById('chips');b&&b.scrollTo&&b.scrollTo({left:b.scrollWidth,behavior:'smooth'})}catch(e){}
  return false}
/** reparte los materiales de las zonas ya limpiadas; devuelve true si hubo hallazgos */
export function grantMats(){
  const got=[];
  ITEMS.forEach(o=>{if(state.found[o.id]||!FIND[o.id])return;if(!(state.repaired[o.id]||(cur.items[o.id]||0)>=CLEAN_MIN))return;
    state.found[o.id]=true;const f=FIND[o.id],parts=[];
    for(const k in f){state.mat[k]=(state.mat[k]||0)+f[k];parts.push(MATS[k]+' ×'+f[k])}got.push(parts.join(', ')+' ('+o.name.toLowerCase()+')')});
  if(!got.length)return false;
  toast('Encuentras: '+got[0]+(got.length>1?' y más':'')+'. Mira Herramientas.');save();return true}
export function craft(t){
  if(!canCraft(t))return false;for(const k in t.rec)state.mat[k]-=t.rec[k];state.tools[t.id]=true;save();return true}
