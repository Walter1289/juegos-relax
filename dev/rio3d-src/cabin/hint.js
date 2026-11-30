/* hint.js — destello leve que indica dónde falta limpiar o reparar. No insiste: aparece tras unos segundos sin tocar nada,
   se apaga en cuanto el jugador actúa o el personaje está ocupado, y late despacio (sin parpadeos bruscos).
   Objetivo: la mancha más sucia del siguiente objeto por limpiar; si ya está limpio, el objeto listo para reparar. */
import * as THREE from 'three';
import {scene,RT} from './core.js';
import {ITEMS} from './items.js';
import {IT} from './core.js';
import {state,missing} from './state.js';
import {status} from './dirt.js';
import {stageGoal} from './tools.js';
import {cam} from './core.js';
import {glowTex,spr,clamp} from './util.js';
import {heroBusy} from './hero.js';
import {wsActive} from './workshop.js';
const WAIT=6;                                   // segundos de calma antes de sugerir
const H={idle:0,a:0,t:0,tg:new THREE.Vector3(),has:false,kind:''};
let halo,core,arrow;const _v=new THREE.Vector3();
export function makeHint(){
  halo=spr(glowTex,0xffd98f,1.1,0,true);core=spr(glowTex,0xfff4d6,.38,0,true);
  [halo,core].forEach(s=>{s.material.depthTest=false;s.renderOrder=30;s.visible=false;scene.add(s)});
  arrow=document.createElement('div');arrow.textContent='➤';arrow.style.cssText='position:fixed;z-index:7;pointer-events:none;font-size:30px;color:#ffd98f;text-shadow:0 0 10px rgba(255,200,110,.9),0 0 3px #000;display:none;margin:-15px 0 0 -15px';document.body.appendChild(arrow);
  const touch=()=>{H.idle=0};addEventListener('pointerdown',touch,true);addEventListener('keydown',touch,true);addEventListener('wheel',touch,true)}
const dirtiest=(ids)=>{let best=null,bs=.05;ids.forEach(id=>IT[id].blobs.forEach(m=>{if(m.visible&&m.userData.s>bs){bs=m.userData.s;best=m}}));return best};
function retarget(){
  H.has=false;const g=stageGoal();
  if(g){const o=g.o;
    if(g.kind==='repair'){H.tg.set(o.focus[0],o.focus[1],o.focus[2]);H.has=true;return}
    const m=dirtiest(g.kind==='clean'?[o.id]:ITEMS.filter(x=>!state.repaired[x.id]).map(x=>x.id));
    if(m){m.getWorldPosition(_v);H.tg.copy(_v);H.tg.y+=.12}else H.tg.set(o.focus[0],o.focus[1],o.focus[2]);   // sin mancha visible: señala el objeto
    H.has=true;return}
  const o=ITEMS.find(o=>!state.repaired[o.id]&&!missing(o).length);if(!o)return;
  if(status(o).k==='ready'){H.tg.set(o.focus[0],o.focus[1],o.focus[2]);H.has=true;return}
  const m=dirtiest([o.id]);if(m){m.getWorldPosition(_v);H.tg.copy(_v);H.tg.y+=.12;H.has=true}}
export function hintStep(dt,T){
  if(!halo)return;H.idle+=dt;H.t-=dt;
  const quiet=RT.started&&!wsActive()&&!heroBusy()&&H.idle>WAIT;
  if(H.t<=0){H.t=.6;retarget()}
  H.a+=((quiet&&H.has?1:0)-H.a)*Math.min(1,dt*(quiet?1.2:6));
  const on=H.a>.02;halo.visible=core.visible=on;if(!on){arrow.style.display='none';return}
  /* si el objetivo queda fuera de la pantalla, una flecha suave en el borde indica hacia dónde mirar */
  _v.copy(H.tg).project(cam);const behind=_v.z>1,ox=behind?-_v.x:_v.x,oy=behind?-_v.y:_v.y,off=behind||Math.abs(_v.x)>.94||Math.abs(_v.y)>.9;
  if(off){const L=Math.hypot(ox,oy)||1,k=.86/Math.max(Math.abs(ox)/.94,Math.abs(oy)/.9,.001),px=(ox*k*.5+.5)*innerWidth,py=(-oy*k*.5+.5)*innerHeight;arrow.style.display='block';arrow.style.left=px+'px';arrow.style.top=py+'px';arrow.style.opacity=H.a*(.55+.35*Math.sin(T*2.1));arrow.style.transform='rotate('+Math.atan2(-oy,ox)+'rad)'}else arrow.style.display='none';
  const k=.5+.5*Math.sin(T*2.1),k2=.5+.5*Math.sin(T*3.3+1);
  halo.position.copy(H.tg);core.position.copy(H.tg);
  halo.material.opacity=H.a*(.34+.4*k);halo.scale.setScalar(.95+.55*k);
  core.material.opacity=H.a*(.5+.5*k2);core.scale.setScalar(.26+.16*k2)}
export const hintState=H;
