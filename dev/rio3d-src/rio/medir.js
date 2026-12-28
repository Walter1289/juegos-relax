/* medir.js — prueba de rendimiento guiada (?medir=1): recorre cuatro escenas con resolución fija y muestra un resumen para copiar.
   index.html deja el almacenamiento en modo de solo lectura, así que la partida del jugador no se toca. */
import {S,P} from './state.js';
import {lmPos,cx,tanAng} from './world.js';
import {lmMade} from './lm-data.js';
import {R} from './core.js';
import {W} from './weather.js';
import {MOJ} from '../relieve.js';
import {aoOpc} from '../oclusion.js';
import * as THREE from 'three';
const ESC=[{n:'Aldea, de día',k:2,t:.42},{n:'Templo, noche con lluvia',k:4,t:.95,w:1},{n:'Igual, sin oclusión',k:4,t:.95,w:1,sin:1},{n:'Jardín de sakura, de día',k:9,t:.42}];
const PREP=7,MIDE=8;let i=-1,t=0,ms=[],res=[],caja=null,fin=false;
export const medir=/[?&]medir=1/.test(location.search);
const _e=new THREE.Vector3(),_l=new THREE.Vector3();
function ui(){const st=document.createElement('style');st.textContent='body.medir>*:not(canvas):not(#medir):not(script):not(style){visibility:hidden!important}#medir{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;width:min(92vw,430px);background:#e6dabf;color:#2a231c;border:1px solid #a8926a;border-radius:14px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif}#medir pre{white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;margin:8px 0;user-select:text;-webkit-user-select:text}#medir button{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #a8382f;background:#a8382f;color:#f6efe1;font:600 15px system-ui}';
  document.head.appendChild(st);document.body.classList.add('medir');caja=document.createElement('div');caja.id='medir';document.body.appendChild(caja)}
function pon(e){const s=lmPos(e.k)-12;P.v=0;P.pz=-s;P.px=cx(s);P.psi=tanAng(s);P.dist=s}
function sigue(){i++;t=0;ms=[];if(i>=ESC.length){fin=true;window.__fc=null;texto();return}pon(ESC[i])}
function texto(){const c=R.getContext(),x=c.getExtension('WEBGL_debug_renderer_info'),gpu=x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):'';
  const tx='Tomoshibi · Río 3D\n'+res.map(r=>r.n+': '+r.fps+' fps · lento '+r.p95+' ms').join('\n')+'\n'+innerWidth+'×'+innerHeight+' · ratio '+R.getPixelRatio().toFixed(2)+' (dpr '+devicePixelRatio+')\n'+gpu;
  caja.innerHTML='<b>Medición terminada</b><pre></pre><button type="button">Copiar resultado</button>';caja.querySelector('pre').textContent=tx;
  const b=caja.querySelector('button');b.onclick=()=>{const ok=()=>{b.textContent='Copiado'};const a=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(caja.querySelector('pre'));s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok()}catch(e){b.textContent='Mantén pulsado el texto para copiarlo'}};navigator.clipboard?navigator.clipboard.writeText(tx).then(ok,a):a()};
  window.__medido=res}
/* se llama una vez por fotograma con el tiempo real transcurrido (s) */
export function medirStep(real){if(!medir||fin||!S.started)return;if(!caja){ui();sigue()}
  if(document.hidden){t=0;ms=[];return}
  const e=ESC[i];pon(e);S.tod=e.t;S.cine=null;aoOpc.on=!e.sin;W.rain=W.target=e.w?.8:0;W.t=99;if(e.w)MOJ.value.x=1;else MOJ.value.x=0;
  const g=lmMade.get(e.k),v=g&&g.userData.visit;if(v&&!window.__fcM){window.__fcM=1;window.__fc=()=>{const q=lmMade.get(ESC[Math.min(i,ESC.length-1)].k),d=q&&q.userData.visit;if(!d)return;const w=d.views[0];w.ref.updateWorldMatrix(true,false);_e.fromArray(w.eye);_l.fromArray(w.look);w.ref.localToWorld(_e);w.ref.localToWorld(_l);window.__medCam(_e,_l)}}
  t+=real;if(t>PREP)ms.push(real*1000);
  caja.textContent='Midiendo '+(i+1)+' de '+ESC.length+': '+e.n+'. Faltan '+Math.max(0,Math.ceil((ESC.length-i)*(PREP+MIDE)-t))+' s';
  if(t>PREP+MIDE&&ms.length>5){const o=[...ms].sort((a,b)=>a-b),m=ms.reduce((a,b)=>a+b,0)/ms.length;res.push({n:e.n,fps:Math.round(1000/m),p95:Math.round(o[Math.floor(o.length*.95)])});sigue()}}
