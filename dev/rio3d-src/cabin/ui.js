/* ui.js — interfaz: avisos (toast), chips de objetos, colección, HUD de progreso, guía "siguiente", sonido y respiración guiada */
import {RT} from './core.js';
import {datosBtn} from '../datos.js';
import {ayudaBtn} from '../guia.js';
import {CAB} from '../guia-pasos.js';
import {A} from '../audio.js';
import {el,sT} from './util.js';
import {papiro,toaster} from '../papiro.js';
import {ITEMS,TIERS} from './items.js';
import {state,avail,missing} from './state.js';
import {measure,progress,status} from './dirt.js';
import {TOOLS,MATS,canCraft,nextTool,stageGoal} from './tools.js';
let toastT=0;
let tq=null;
export function toast(m){if(!tq)tq=toaster(el('toast'),{show:e=>e.classList.add('show'),hide:e=>e.classList.remove('show'),sound:()=>{}});tq(m)}
const chipEls={};
const lootBox=document.createElement('div');lootBox.className='grp';
// onPick(o): lo que ocurre al tocar el chip de un objeto (inyectado: enfocar + intentar reparar)
export function buildChips(onPick){
  TIERS.forEach((tn,ti)=>{
    const grp=document.createElement('div');grp.className='grp';
    const lab=document.createElement('span');lab.className='lab';lab.textContent=tn;grp.appendChild(lab);
    ITEMS.filter(o=>o.tier===ti).forEach(o=>{
      const b=document.createElement('button');b.type='button';b.className='chip';b.innerHTML='<b></b><small></small>';b.firstChild.textContent=o.name;
      b.onclick=()=>onPick(o);grp.appendChild(b);chipEls[o.id]=b});
    el('chips').appendChild(grp)});
  el('chips').appendChild(lootBox);
  const pn=el('panel'),rb=el('repB');let on=false;try{on=localStorage.getItem('tomo-rep')==='1'}catch(e){}
  const set=v=>{on=v;pn.classList.toggle('off',!v);document.body.classList.toggle('rep-off',!v);rb.setAttribute('aria-expanded',String(v));try{localStorage.setItem('tomo-rep',v?'1':'0')}catch(e){}addEventListener('resize',()=>{});dispatchEvent(new Event('resize'))};
  rb.onclick=()=>set(!on);set(on);
}
if(!document.getElementById('lpk')){const s=document.createElement('style');s.id='lpk';s.textContent='@keyframes lootpulse{50%{box-shadow:0 0 0 5px rgba(230,190,110,.35)}}';document.head.appendChild(s)}
export const UIH={craft:null};     // lo inyecta app.js (abre el taller sin dependencia circular)
export function updateLoot(){
  lootBox.textContent='';const lab=document.createElement('span');lab.className='lab';lab.textContent='Herramientas';lootBox.appendChild(lab);
  const nx=nextTool();
  TOOLS.forEach(t=>{const own=!!state.tools[t.id],can=canCraft(t),cur=t===nx,e=document.createElement(can?'button':'span');
    e.className='loot'+(own?' on':'');e.title=t.why;
    if(own)e.textContent='✓ '+t.name;
    else if(can){e.textContent='Fabricar: '+t.name;e.style.cssText='border:1px solid var(--lamp);background:rgba(230,190,110,.55);color:var(--ink);cursor:pointer;font-weight:600';e.onclick=()=>UIH.craft&&UIH.craft(t.id);e.style.animation='lootpulse 2.2s ease-in-out infinite'}
    else if(cur)e.textContent='Siguiente: '+t.name+' · '+t.cond.toLowerCase();
    else e.textContent='🔒 '+t.name;
    lootBox.appendChild(e)});
  const mm=Object.keys(MATS).filter(k=>state.mat[k]).map(k=>MATS[k]+' ×'+state.mat[k]).join(' · ');
  if(mm){const m=document.createElement('span');m.className='loot';m.textContent='Materiales: '+mm;lootBox.appendChild(m)}}
export function updateUI(){
  measure();const p=progress();
  el('fill').style.width=(p*100).toFixed(1)+'%';sT(el('pct'),Math.round(p*100)+'%');
  sT(el('mats'),'Tablas: '+Math.max(0,avail()));
  ITEMS.forEach(o=>{const s=status(o),b=chipEls[o.id],c='chip '+s.k;if(b.className!==c)b.className=c;sT(b.lastChild,s.t)});
  {const rb=el('repB');if(rb)rb.classList.toggle('lista',ITEMS.some(o=>status(o).k==='ready'))}
}
// guía del siguiente paso
let nextB,nextP,nextO=null;const sNext=t=>nextP.set(t);
export function makeNext(onFocus){
  nextB=document.createElement('button');nextB.type='button';nextB.style.cssText='position:fixed;top:158px;left:50%;transform:translateX(-50%);z-index:6;cursor:pointer;opacity:0;transition:opacity .5s;pointer-events:none';nextB.id='nextb';document.body.appendChild(nextB);nextP=papiro(nextB,{sm:true});
  nextB.onclick=()=>{if(nextO)onFocus(nextO)};
}
export function updateNext(){
  const g=stageGoal();
  if(g&&RT.started){nextO=g.o;const n=g.o.name.toLowerCase();
    sNext('Para '+g.tool.name.toLowerCase()+': '+(g.kind==='repair'?'repara '+n+' (toca su botón)':g.kind==='clean'?'limpia '+n+' ('+g.pct+'%) · toca aquí para verlo':'junta '+Math.max(1,g.o.cost-avail())+' tablas limpiando'));
    nextB.style.opacity=.92;nextB.style.pointerEvents='auto';return}
  const o=ITEMS.find(o=>!state.repaired[o.id]&&!missing(o).length);
  nextO=o||null;
  if(!o||!RT.started){nextB.style.opacity=0;nextB.style.pointerEvents='none';return}
  const st=status(o);
  sNext('Siguiente: '+(st.k==='ready'?'repara ':'limpia ')+o.name.toLowerCase()+(st.k==='ready'?' (toca su botón)':''));
  nextB.style.opacity=.92;nextB.style.pointerEvents='auto'}
/* respiración guiada */
let breathOn=false,breathTm=0,breathEnd=null;
function breathStep(i,n){n=n||0;const t=['Inhala','Sostén','Exhala'],d=[4000,1000,6000],c=el('bcircle');if(!breathOn)return;
  if(n>=15){{const f=breathEnd;breathEnd=null;try{f&&f()}catch(e){}}el('btxt').textContent='Gracias por respirar';c.style.transform='scale(.7)';breathTm=setTimeout(()=>{breathOn=false;el('breath').hidden=true},2800);return}
  el('btxt').textContent=t[i];try{if(i===0)A.breathTone(true,5);if(i===2)A.breathTone(false,6)}catch(e){}
  c.style.transition='transform '+d[i]/1000+'s ease-in-out';c.style.transform=i===0?'scale(1.5)':i===2?'scale(.7)':c.style.transform;breathTm=setTimeout(()=>breathStep((i+1)%3,n+1),d[i])}
/* arranca la respiración guiada desde otro sitio (té de noche); onEnd se llama solo si se completa */
export function startBreath(onEnd){if(breathOn)return false;breathEnd=onEnd||null;breathOn=true;el('breath').hidden=false;clearTimeout(breathTm);el('bcircle').style.transform='scale(.7)';breathStep(0);return true}
// enlaza botones del HUD superior: menú "más", sonido, reinicio (onReset) y respiración
export function bindHud(onReset){
  PZ.more(el('top'),[el('brt'),el('snd'),el('rst')].concat(UX.btns('',{hand:true,wear:true})));
  datosBtn(document.getElementById('pzMore'));ayudaBtn(document.getElementById('pzMore'),CAB,'tomo-guia-cab');
  el('snd').onclick=()=>{A.on=!A.on;if(A.ctx)A.setOn(A.on);el('snd').textContent='Sonido: '+(A.on?'sí':'no')};
  el('rst').onclick=onReset;
  el('brt').onclick=()=>{breathEnd=null;breathOn=!breathOn;el('breath').hidden=!breathOn;clearTimeout(breathTm);if(breathOn){el('bcircle').style.transform='scale(.7)';breathStep(0)}};
}
// altura del panel inferior para el modo una mano (CSS --ph)
export function trackPanelHeight(){const pn=el('panel'),setPH=()=>document.documentElement.style.setProperty('--ph',pn.offsetHeight+'px');setPH();addEventListener('resize',setPH);try{new ResizeObserver(setPH).observe(pn)}catch(e){}}
