/* tools.js — herramientas que el lanchero fabrica por etapas, una a la vez, según el avance real de la cabaña.
   Cada etapa se cumple al terminar una tarea (limpiar o reparar la parte baja o la alta); entonces aparecen sus materiales y se puede fabricar esa herramienta en el taller (workshop.js). */
import {state,save,CLEAN_MIN,missing,itemById,avail} from './state.js';
import {cur,status} from './dirt.js';
import {ITEMS} from './items.js';
import {Y0} from './util.js';
import {IT} from './core.js';
import * as THREE from 'three';
import {toast} from './ui.js';
export const MATS={tela:'Tela',cuerda:'Cuerda',bambu:'Bambú',madera:'Madera',barro:'Barro'};
const _hv=new THREE.Vector3(),_hc={};
/** «alto» = sus manchas quedan a más de 2,4 u sobre la terraza (techo, lucernario, farol, luces y también paredes: shoji, librero, pergamino): limpiar pide escoba larga y reparar pide escalera */
export const isHigh=o=>{if(o.id in _hc)return _hc[o.id];const b=IT[o.id]&&IT[o.id].blobs;
  if(!b||!b.length)return o.focus[1]-Y0>2.4;
  const y=b.reduce((a,m)=>a+m.getWorldPosition(_hv).y,0)/b.length;return(_hc[o.id]=y-Y0>2.4)};
const LOW=()=>ITEMS.filter(o=>!isHigh(o)),HIGH=()=>ITEMS.filter(isHigh);
const clean=o=>!!state.repaired[o.id]||(cur.items[o.id]||0)>=CLEAN_MIN;
export const TOOLS=[
  {id:'pano',name:'Paño (zōkin)',rec:{},why:'Para limpiar',cond:'',when:()=>true},
  {id:'mazo',name:'Kozuchi (mazo de madera)',rec:{madera:1,cuerda:1},why:'Para reparar',cond:'Termina de limpiar a nivel de suelo (terraza e interior)',when:()=>LOW().every(clean)},
  {id:'escoba',name:'Hōki (escoba larga)',rec:{bambu:2,cuerda:1},why:'Para limpiar lo alto',cond:'Repara el piso',when:()=>!!state.repaired.piso},
  {id:'escalera_m',name:'Hashigo (escalera de mano)',rec:{madera:3,cuerda:1},why:'Para reparar lo alto',cond:'Termina de limpiar la parte alta',when:()=>HIGH().every(clean)},
  {id:'te',name:'Chadōgu (juego de té)',rec:{barro:3},why:'Para preparar té',cond:'Repara el techo',when:()=>!!state.repaired.techo},
  {id:'regadera',name:'Jōro (regadera)',rec:{bambu:1,barro:1},why:'Para regar',cond:'Repara las plantas',when:()=>!!state.repaired.plantas}];
export const toolById=id=>TOOLS.find(t=>t.id===id);
export const has=id=>!!state.tools[id];
/** la herramienta de la etapa actual (la primera que aún no tienes): se fabrica de una en una */
export const nextTool=()=>TOOLS.find(t=>!has(t.id));
export const canCraft=t=>t===nextTool()&&!!state.found[t.id]&&Object.keys(t.rec).every(k=>(state.mat[k]||0)>=t.rec[k]);
export const lacking=t=>Object.keys(t.rec).filter(k=>(state.mat[k]||0)<t.rec[k]).map(k=>MATS[k].toLowerCase()+' ×'+(t.rec[k]-(state.mat[k]||0)));
export const repairTools=o=>['mazo'].concat(isHigh(o)?['escalera_m']:[]);
/** true si están todas; si no, avisa de cuál falta y qué etapa la desbloquea */
export function gate(ids){
  const miss=ids.filter(id=>!has(id));if(!miss.length)return true;
  const t=toolById(miss[0]),n=nextTool();
  toast('Aún no tienes '+t.name+'. '+(t===n?(canCraft(t)?'Ya puedes hacerla en Herramientas.':t.cond+'.'):'Antes haz '+n.name.toLowerCase()+'.'));
  try{const b=document.getElementById('chips');b&&b.scrollTo&&b.scrollTo({left:b.scrollWidth,behavior:'smooth'})}catch(e){}
  return false}
/** al cumplir la etapa de la herramienta actual aparecen sus materiales; true si hubo hallazgo */
export function grantMats(){
  if(!state.found._v2){state.found={_v2:true};state.mat={}}                       // reparte de nuevo con el sistema por etapas
  const t=nextTool();if(!t||state.found[t.id]||!t.when())return false;
  state.found[t.id]=true;for(const k in t.rec)state.mat[k]=(state.mat[k]||0)+t.rec[k];
  toast('Al limpiar, la cabaña te devuelve lo que guardaba: '+Object.keys(t.rec).map(k=>MATS[k].toLowerCase()+' ×'+t.rec[k]).join(', ')+'. Ya puedes hacer: '+t.name);save();return true}
export function craft(t){
  if(!canCraft(t))return false;for(const k in t.rec)state.mat[k]-=t.rec[k];state.tools[t.id]=true;save();return true}

/** lo que falta para cumplir la etapa actual: {o: objeto, kind:'clean'|'repair'|'tablas', pct, tool}; null si ya se puede fabricar */
export function stageGoal(){
  const t=nextTool();if(!t||t.when())return null;
  const resolve=o=>{const m=missing(o)[0];return m?resolve(itemById(m)):o};
  let o;
  if(t.id==='mazo')o=LOW().filter(x=>!clean(x)).sort((a,b)=>(cur.items[a.id]||0)-(cur.items[b.id]||0))[0];
  else if(t.id==='escalera_m')o=HIGH().filter(x=>!clean(x)).sort((a,b)=>(cur.items[a.id]||0)-(cur.items[b.id]||0))[0];
  else{const list=[itemById(t.id==='escoba'?'piso':t.id==='te'?'techo':'plantas')];o=list.length&&resolve(list[0])}
  if(!o)return null;
  const c=cur.items[o.id]||0,st=status(o);
  const kind=st.k==='ready'?'repair':c<CLEAN_MIN?'clean':'tablas';
  return{o,kind,pct:Math.round(Math.min(1,c/CLEAN_MIN)*100),tool:t}}
