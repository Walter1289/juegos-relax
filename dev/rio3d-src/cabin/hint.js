/* hint.js — destello leve que indica dónde falta limpiar o reparar. No insiste: aparece tras unos segundos sin tocar nada,
   se apaga en cuanto el jugador actúa o el personaje está ocupado, y late despacio (sin parpadeos bruscos).
   Objetivo: la mancha más sucia del siguiente objeto por limpiar; si ya está limpio, el objeto listo para reparar. */
import * as THREE from 'three';
import {scene,RT} from './core.js';
import {ITEMS} from './items.js';
import {IT} from './core.js';
import {state,missing} from './state.js';
import {status} from './dirt.js';
import {glowTex,spr,clamp} from './util.js';
import {heroBusy} from './hero.js';
import {wsActive} from './workshop.js';
const WAIT=6;                                   // segundos de calma antes de sugerir
const H={idle:0,a:0,t:0,tg:new THREE.Vector3(),has:false,kind:''};
let halo,core;const _v=new THREE.Vector3();
export function makeHint(){
  halo=spr(glowTex,0xffd98f,1.1,0,true);core=spr(glowTex,0xfff4d6,.38,0,true);
  [halo,core].forEach(s=>{s.material.depthTest=false;s.renderOrder=30;s.visible=false;scene.add(s)});
  const touch=()=>{H.idle=0};addEventListener('pointerdown',touch,true);addEventListener('keydown',touch,true);addEventListener('wheel',touch,true)}
function retarget(){
  H.has=false;const o=ITEMS.find(o=>!state.repaired[o.id]&&!missing(o).length);if(!o)return;
  const st=status(o);
  if(st.k==='ready'){H.tg.set(o.focus[0],o.focus[1],o.focus[2]);H.has=true;H.kind='repair';return}
  let best=null,bs=.1;IT[o.id].blobs.forEach(m=>{if(m.visible&&m.userData.s>bs){bs=m.userData.s;best=m}});
  if(best){best.getWorldPosition(_v);H.tg.copy(_v);H.tg.y+=.12;H.has=true;H.kind='clean'}}
export function hintStep(dt,T){
  if(!halo)return;H.idle+=dt;H.t-=dt;
  const quiet=RT.started&&!wsActive()&&!heroBusy()&&H.idle>WAIT;
  if(H.t<=0){H.t=.6;retarget()}
  H.a+=((quiet&&H.has?1:0)-H.a)*Math.min(1,dt*(quiet?1.2:6));
  const on=H.a>.02;halo.visible=core.visible=on;if(!on)return;
  const k=.5+.5*Math.sin(T*2.1),k2=.5+.5*Math.sin(T*3.3+1);
  halo.position.copy(H.tg);core.position.copy(H.tg);
  halo.material.opacity=H.a*(.34+.4*k);halo.scale.setScalar(.95+.55*k);
  core.material.opacity=H.a*(.5+.5*k2);core.scale.setScalar(.26+.16*k2)}
export const hintState=H;
