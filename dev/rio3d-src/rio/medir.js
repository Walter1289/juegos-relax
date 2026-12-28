/* ?medir=2: diagnóstico del amanecer. Dibuja a 3× (para pasar de los 60 fps que limita la pantalla y parecerse a la carga de un iPad)
   y repite la escena quitando una pieza cada vez; la que más tiempo ahorra es la que pesa. */
/* medir.js — prueba de rendimiento guiada (?medir=1): recorre cuatro escenas con resolución fija y muestra un resumen para copiar.
   index.html deja el almacenamiento en modo de solo lectura, así que la partida del jugador no se toca. */
import {S,P} from './state.js';
import {lmPos,cx,tanAng} from './world.js';
import {lmMade} from './lm-data.js';
import {R} from './core.js';
import {W} from './weather.js';
import {MOJ} from '../relieve.js';
import {scene} from './core.js';
import {water,sky} from './env.js';
import {pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM,terrain} from './props.js';
import {NV} from '../niebla.js';
import {SHU} from '../sombras.js';
import {dir} from './core.js';
import * as THREE from 'three';
const DIAG=/[?&]medir=2/.test(location.search),AMA={k:3,t:.16,rio:1};
const ESC=DIAG?[{n:'Todo'},{n:'Sin niebla volumétrica',q:'niebla'},{n:'Sin sombras',q:'sombra'},{n:'Sin halos ni brumas',q:'halos'},{n:'Sin reflejo del agua',q:'reflejo'},{n:'Sin agua',q:'agua'},{n:'Sin cielo',q:'cielo'},{n:'Sin árboles ni juncos',q:'hojas'},{n:'Sin terreno',q:'suelo'},{n:'Todo, otra vez'},{n:'Todo, a 2×',r:2}].map(e=>Object.assign({},AMA,e)):[{n:'Aldea, de día',k:2,t:.42},{n:'Templo, noche con lluvia',k:4,t:.95,w:1},{n:'Río al amanecer, con niebla',k:3,t:.16,rio:1},{n:'Jardín de sakura, de día',k:9,t:.42}];
const PREP=DIAG?2.2:7,MIDE=DIAG?4:8;let cpu=[],c0=0;let i=-1,t=0,ms=[],res=[],caja=null,fin=false;
export const medir=/[?&]medir=[12]/.test(location.search);
const _e=new THREE.Vector3(),_l=new THREE.Vector3();
function ui(){const st=document.createElement('style');st.textContent='body.medir>*:not(canvas):not(#medir):not(script):not(style){visibility:hidden!important}#medir{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;width:min(92vw,430px);background:#e6dabf;color:#2a231c;border:1px solid #a8926a;border-radius:14px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif}#medir pre{white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;margin:8px 0;user-select:text;-webkit-user-select:text}#medir button{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #a8382f;background:#a8382f;color:#f6efe1;font:600 15px system-ui}';
  document.head.appendChild(st);document.body.classList.add('medir');caja=document.createElement('div');caja.id='medir';document.body.appendChild(caja)}
function pon(e){const s=lmPos(e.k)-12;P.v=0;P.pz=-s;P.px=cx(s);P.psi=tanAng(s);P.dist=s}
function sigue(){i++;t=i===0&&DIAG?-8:0;ms=[];cpu=[];if(i>=ESC.length){fin=true;window.__fc=null;texto();return}pon(ESC[i])}
function texto(){const c=R.getContext(),x=c.getExtension('WEBGL_debug_renderer_info'),gpu=x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):'';
  const tx='Tomoshibi · '+(DIAG?'Diagnóstico del amanecer':'Río 3D')+'\n'+res.map(r=>DIAG?r.n+': '+r.med.toFixed(1)+' ms · cpu '+r.cpu.toFixed(1):r.n+': '+r.fps+' fps · lento '+r.p95+' ms').join('\n')+'\n'+innerWidth+'×'+innerHeight+' · ratio '+R.getPixelRatio().toFixed(2)+' (dpr '+devicePixelRatio+')\n'+gpu;
  caja.innerHTML='<b>Medición terminada</b><pre></pre><button type="button">Copiar resultado</button>';caja.querySelector('pre').textContent=tx;
  const b=caja.querySelector('button');b.onclick=()=>{const ok=()=>{b.textContent='Copiado'};const a=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(caja.querySelector('pre'));s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok()}catch(e){b.textContent='Mantén pulsado el texto para copiarlo'}};navigator.clipboard?navigator.clipboard.writeText(tx).then(ok,a):a()};
  window.__medido=res}
/* se llama una vez por fotograma con el tiempo real transcurrido (s) */
export function medirStep(real){if(!medir||fin||!S.started)return;if(!caja){ui();sigue()}
  if(document.hidden){t=0;ms=[];return}
  const e=ESC[i];pon(e);S.tod=e.t;S.cine=null;W.rain=W.target=e.w?.8:0;W.t=99;if(e.w)MOJ.value.x=1;else MOJ.value.x=0;
  const g=lmMade.get(e.k),v=g&&g.userData.visit;if(v&&!window.__fcM){window.__fcM=1;window.__fc=()=>{const q=lmMade.get(ESC[Math.min(i,ESC.length-1)].k),d=q&&q.userData.visit;if(!d||ESC[Math.min(i,ESC.length-1)].rio)return;const w=d.views[0];w.ref.updateWorldMatrix(true,false);_e.fromArray(w.eye);_l.fromArray(w.look);w.ref.localToWorld(_e);w.ref.localToWorld(_l);window.__medCam(_e,_l)}}
  t+=real;if(t>PREP)ms.push(real*1000);
  caja.textContent='Midiendo '+(i+1)+' de '+ESC.length+': '+e.n+'. Faltan '+Math.max(0,Math.ceil((ESC.length-i)*(PREP+MIDE)-t))+' s';
  if(t>PREP+MIDE&&ms.length>5){const o=[...ms].sort((a,b)=>a-b),m=ms.reduce((a,b)=>a+b,0)/ms.length;res.push({n:e.n,med:m,cpu:cpu.length?cpu.reduce((a,b)=>a+b,0)/cpu.length:0,fps:Math.round(1000/m),p95:Math.round(o[Math.floor(o.length*.95)])});sigue()}}

/* antes de dibujar: aplica lo que se quita en esta vuelta. Devuelve true si hay que restaurar después */
const HOJ=[pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM];let ocultos=[];
export const sinReflejo=()=>DIAG&&!fin&&i>=0&&ESC[i].q==='reflejo';
export function medirAntes(){if(!DIAG||fin||i<0)return;const e=ESC[i],q=e.q,r=e.r||3;if(R.getPixelRatio()!==r){R.setPixelRatio(r);R.setSize(innerWidth,innerHeight,false)}
  ocultos=[];const oc=o=>{if(o.visible){o.visible=false;ocultos.push(o)}};
  if(q==='niebla')NV.A.value.x=0;else if(q==='sombra'){dir.shadow.intensity=0;SHU.shK.value=0}else if(q==='agua')oc(water);else if(q==='cielo')oc(sky);else if(q==='suelo')oc(terrain);else if(q==='hojas')HOJ.forEach(oc);
  else if(q==='halos')scene.traverseVisible(o=>{if(o.isSprite||o.isPoints||(o.material&&o.material.blending===THREE.AdditiveBlending))ocultos.push(o)}),ocultos.forEach(o=>{o.visible=false})}
export function medirDespues(){if(!DIAG||fin||i<0)return;for(const o of ocultos)o.visible=true;if(t>PREP)cpu.push(performance.now()-c0)}
export const medirInicio=()=>{c0=performance.now()};
