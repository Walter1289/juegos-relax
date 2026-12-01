/* kintsugi.js — 金継ぎ: lo reparado no se oculta, se resalta. Donde había suciedad queda una veta dorada que brilla despacio.
   Una sola malla compartida por veta (geometría y material únicos), con tope por objeto para no pesar. */
import * as THREE from 'three';
import {IT} from './core.js';
import {ITEMS} from './items.js';
import {state} from './state.js';
const MAXV=10;
let geo=null,gold=null;const built={},fresh={};
const mk=()=>{if(geo)return;geo=new THREE.IcosahedronGeometry(1,0);gold=new THREE.MeshBasicMaterial({color:0xf0c860,transparent:true,opacity:.8,depthWrite:false,fog:true})};
function build(o){
  mk();const it=IT[o.id];if(!it||!it.blobs.length)return;const out=[],step=Math.max(1,Math.ceil(it.blobs.length/MAXV));
  for(let i=0,k=0;i<it.blobs.length&&out.length<MAXV;i+=step,k++){
    const b=it.blobs[i],base=b.userData.base,wall=base[2]<base[1];           // pared: delgada en z; suelo: delgada en y
    const m=new THREE.Mesh(geo,gold);m.position.copy(b.position);m.rotation.copy(b.rotation);
    const L=base[0]*.85,w=base[0]*.07;                                      // una veta larga y fina, con ángulo propio
    m.scale.set(L,wall?w*1.6:w*.5,wall?w*.5:w*1.6);m.userData.ph=(i*1.7)%6.28;m.userData.k=wall;
    m.rotateY(wall?0:((i*2.39)%1.6)-.8);if(wall)m.rotateZ(((i*2.39)%1.6)-.8);
    m.renderOrder=3;it.g.add(m);out.push(m)}
  built[o.id]=out}
function drop(id){(built[id]||[]).forEach(m=>m.parent&&m.parent.remove(m));delete built[id]}
/** al reparar: las vetas aparecen con un destello más intenso */
export function kinFresh(id){fresh[id]=1.6;if(!built[id]){const o=ITEMS.find(x=>x.id===id);o&&build(o)}}
let acc=0;
export function kinStep(dt,T){
  acc+=dt;if(acc>.5){acc=0;ITEMS.forEach(o=>{const r=!!state.repaired[o.id];if(r&&!built[o.id])build(o);else if(!r&&built[o.id])drop(o.id)})}   // también tras cargar o reiniciar la partida
  if(!gold)return;let f=0;for(const k in fresh){fresh[k]=Math.max(0,fresh[k]-dt);if(!fresh[k])delete fresh[k];else f=Math.max(f,fresh[k]/1.6)}
  gold.opacity=.62+.18*Math.sin(T*1.3)+.2*f;}
