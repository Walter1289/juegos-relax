/* sonda.js — ?medir=4: cuánto cuesta de verdad cada cosa en una tableta.
   La versión anterior comparaba el ritmo de la pantalla, y eso engaña: el ritmo salta de 16 a 33 y a 50 ms, el chip baja su velocidad cuando le sobra tiempo
   y los programas que se compilan al arrancar caen encima de la primera escena. Aquí:
   · se espera a que no quede ningún lugar en obra ni programa compilándose;
   · cada dibujo se cronometra solo, vaciando antes la cola de la GPU y leyendo un píxel al final (obliga a terminar);
   · cada pieza se mide en cinco parejas con/sin, alternando el orden, y se da la mediana de la diferencia y su margen. */
import * as THREE from 'three';
import {R,scene,cam,dir} from './core.js';
import {S,P} from './state.js';
import {lmPos,cx,tanAng} from './world.js';
import {lmMade} from './lm-data.js';
import {W} from './weather.js';
import {MOJ} from '../relieve.js';
import {water,sky} from './env.js';
import {sakM,pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM,terrain,LEJ,LEJ2} from './props.js';
import {NV} from '../niebla.js';
import {SHU} from '../sombras.js';
import {AO} from '../oclusion.js';
import {ON} from '../ondas.js';
import {CA} from '../caustica.js';
import {RF} from '../reflejo.js';
import {TONO} from '../tono.js';
import {SG} from '../sumergido.js';
import {OL} from '../olas.js';
import {capa} from '../capas.js';
import {obrasPend,ligeros} from './landmarks.js';
import {cullInstances} from './terrain.js';
import {ticArticula} from './articula.js';
export const SONDA=/[?&]medir=4/.test(location.search);
const ES=[{n:'Amanecer',k:3,t:.16,rio:1},{n:'Templo',k:4,t:.95,w:1},{n:'Aldea',k:2,t:.42}],RB=Math.min(1.5,devicePixelRatio||1),NP=5;   /* 1,5×, o la nitidez propia de la pantalla si es menor (monitor de densidad normal) */
/* cada pieza: quita algo y devuelve cómo ponerlo de nuevo */
const pon1=(o,c,v)=>{const a=o[c];o[c]=v;return()=>{o[c]=a}},junta=(...f)=>()=>{const r=f.map(q=>q());return()=>{for(let i=r.length-1;i>=0;i--)r[i]()}},ocul=l=>()=>{const h=[];for(const o of l())if(o&&o.visible){o.visible=false;h.push(o)}return()=>{for(const o of h)o.visible=true}};
const razon=r=>()=>{R.setPixelRatio(r);R.setSize(innerWidth,innerHeight,false);return()=>{R.setPixelRatio(RB);R.setSize(innerWidth,innerHeight,false)}};
/* cambia el detalle por distancia y rehace ya mismo lo que depende de él */
const nivel=k=>()=>{const pon=v=>{window.__det=v;cullInstances(cam,scene.fog.far);ligeros(true);ticArticula(cam.position)};pon(k);return()=>pon(1)};
const PZ=[
 ['Mapeo tonal',()=>pon1(TONO.P.value,'x',0)],
 ['Niebla volumétrica',()=>pon1(NV.A.value,'x',0)],
 ['Sombras (leerlas)',junta(()=>pon1(dir.shadow,'intensity',0),()=>pon1(SHU.shK,'value',0))],
 ['Oclusión, brillo y niebla cercana',junta(()=>pon1(MOJ.value,'w',1),()=>pon1(AO.P.value,'x',0),()=>pon1(NV.B.value,'w',1))],
 ['Cáusticas',()=>pon1(CA.K.value,'x',0)],
 ['Ondas y olas',junta(()=>pon1(ON.P.value,'w',0),()=>pon1(OL.P.value,'x',0))],
 ['Refracción (fondo)',()=>pon1(SG.P.value,'w',0)],
 ['Leer el reflejo',()=>pon1(RF.P.value,'x',0)],
 ['Agua entera',ocul(()=>[water])],
 ['Cielo',ocul(()=>[sky])],
 ['Halos y brumas',ocul(()=>{const l=[];scene.traverseVisible(o=>{if(o.isSprite||o.isPoints||(o.material&&o.material.blending===THREE.AdditiveBlending))l.push(o)});return l})],
 ['Árboles y juncos',ocul(()=>[pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM,...sakM,...LEJ.values(),...LEJ2.values()])],
 ['Terreno',ocul(()=>[terrain])],
 ['Lugares (edificios)',ocul(()=>[...lmMade.values()])],
 ['Todo lo transparente',ocul(()=>{const l=[];scene.traverseVisible(o=>{if(o.material&&o.material.transparent)l.push(o)});return l})],
 ['Brillo y faroles',()=>capa(scene,['brillo'])],['Cantos y grietas (SDF)',()=>capa(scene,['sdf'])],['Solo la oclusión',()=>capa(scene,['oclusion'])],['Esas tres juntas',()=>capa(scene,['brillo','sdf','oclusion'])],
 ['Detalle medio (.7)',nivel(.7)],['Detalle bajo (.5)',nivel(.5)],
 ['Todo oculto',ocul(()=>scene.children.filter(o=>!o.isLight))],
 [`De ${+RB.toFixed(2)}× a ${+(RB/1.2).toFixed(2)}×`,razon(RB/1.2)],[`De ${+RB.toFixed(2)}× a ${+(RB/1.5).toFixed(2)}×`,razon(RB/1.5)],['Casi sin píxeles (0.12×)',razon(.12)]];
let caja=null,e=-1,t=0,pz=0,vuelta=0,fin=false,listo=0,rit=[],js=[],js0=0;const res=ES.map(()=>({base:[],d:PZ.map(()=>[]),esp:[],sum:[],som:[]}));
const gl=()=>R.getContext(),px=new Uint8Array(4),med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[s.length>>1]:0},F=x=>x.toFixed(1);
const vacia=()=>{const g=gl();g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)};
/* un dibujo completo, terminado: el mapa de sombras se mide aparte */
function dibujo(){const su=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;R.setRenderTarget(null);vacia();const a=performance.now();R.render(scene,cam);vacia();const d=performance.now()-a;R.shadowMap.needsUpdate=su;return d}
function con(f){const r=f();dibujo();const d=dibujo();r();return d}   /* el primero se descarta: paga cambios de tamaño y tablas */
function marco(){const s=document.createElement('style');s.textContent='body.medir>*:not(canvas):not(#medir):not(script):not(style){visibility:hidden!important}#medir{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;width:min(92vw,470px);max-height:86vh;overflow:auto;background:#e6dabf;color:#2a231c;border:1px solid #a8926a;border-radius:14px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif}#medir pre{white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;margin:8px 0;user-select:text;-webkit-user-select:text}#medir button{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #a8382f;background:#a8382f;color:#f6efe1;font:600 15px system-ui}';
  document.head.appendChild(s);document.body.classList.add('medir');caja=document.createElement('div');caja.id='medir';document.body.appendChild(caja)}
const _a=new THREE.Vector3(),_b=new THREE.Vector3();
function mira(){const E=ES[e];if(!E||E.rio||fin)return;const g=lmMade.get(E.k),v=g&&g.userData.visit;if(!v)return;const w=v.views[0];w.ref.updateWorldMatrix(true,false);_a.fromArray(w.eye);_b.fromArray(w.look);w.ref.localToWorld(_a);w.ref.localToWorld(_b);cam.position.copy(_a);cam.lookAt(_b);cam.updateMatrixWorld()}
const compila=()=>R.info.programs.some(p=>p.isReady&&!p.isReady())||obrasPend()>0;
/* al empezar el fotograma: coloca la escena */
export function sondaPaso(real){js0=performance.now();if(!SONDA||fin||!S.started)return;if(!caja){window.__det=1;marco();window.__fc=mira;e=0;R.setPixelRatio(RB);R.setSize(innerWidth,innerHeight,false)}
  const E=ES[e],s=lmPos(E.k)-12;P.v=0;P.pz=-s;P.px=cx(s);P.psi=tanAng(s);P.dist=s;S.tod=E.t;S.cine=null;W.rain=W.target=E.w?.8:0;W.t=99;MOJ.value.x=E.w?1:0;t+=real;
  if(t>3&&listo===0&&(!compila()||t>45)){listo=1;t=0;rit=[];js=[]}
  if(listo===1&&t>1){rit.push(real*1000);if(t>4){listo=2;pz=vuelta=0}}
  const tot=ES.length*PZ.length,va=e*PZ.length+(listo===2?pz:0);caja.textContent=listo===0?E.n+': preparando la escena'+(compila()?' (compilando)':''):listo===1?E.n+': ritmo normal':'Midiendo '+E.n+': '+PZ[pz][0]+' ('+Math.round(100*va/tot)+' %)'}
/* al terminar el fotograma: una pareja */
export function sondaMide(sumer,espejo){if(!SONDA||fin||e<0)return;if(listo===1)js.push(performance.now()-js0);if(listo!==2||document.hidden)return;const r=res[e],f=PZ[pz][1];let a,b;
  if((vuelta+pz)%2){b=con(f);dibujo();a=dibujo()}else{dibujo();a=dibujo();b=con(f)}r.base.push(a);r.d[pz].push(a-b);
  if(pz<6){vacia();let c=performance.now();espejo();vacia();r.esp.push(performance.now()-c);c=performance.now();sumer();vacia();r.sum.push(performance.now()-c);R.shadowMap.needsUpdate=true;c=performance.now();R.render(scene,cam);vacia();r.som.push(performance.now()-c-a)}
  dibujo();   /* lo que llega a la pantalla es siempre la escena completa: nada parpadea al medir */
  if(++vuelta>=NP){vuelta=0;if(++pz>=PZ.length){r.rit=med(rit);r.js=med(js);r.dib=R.info.render.calls;pz=0;t=0;listo=0;if(++e>=ES.length){fin=true;window.__fc=null;texto()}}}}
function texto(){const q=(f)=>res.map(f).join(' / '),x=gl().getExtension('WEBGL_debug_renderer_info');
  const tx=['Tomoshibi · Sonda de tableta v'+VER,'('+ES.map(o=>o.n).join(' / ')+', ms)','Ritmo normal: '+q(r=>F(r.rit)),'JS por fotograma: '+q(r=>F(r.js)),'Dibujo principal: '+q(r=>F(med(r.base))),'  · al empezar / al terminar de medir: '+res.map(r=>F(med(r.base.slice(0,12)))+' → '+F(med(r.base.slice(-12)))).join(' / '),'Espejo del agua (1 de cada 3 a 6): '+q(r=>F(med(r.esp))),'Bajo el agua (cada cuadro): '+q(r=>F(med(r.sum))),'Rehacer sombras: '+q(r=>F(med(r.som))),'Peldaño que usa al jugar: '+(S.X&&S.X.peldano?S.X.peldano():'?'),'Lo que ahorra quitar (± margen):',
   ...PZ.map(([n],k)=>n+': '+q(r=>{const m=med(r.d[k]);return F(m)+' ±'+F(med(r.d[k].map(v=>Math.abs(v-m))))})),innerWidth+'×'+innerHeight+' · dibujos '+q(r=>r.dib)+' · dpr '+devicePixelRatio+' · programas '+R.info.programs.length,x?gl().getParameter(x.UNMASKED_RENDERER_WEBGL):''].join('\n');
  caja.innerHTML='<b>Medición terminada</b><pre></pre><button type="button">Copiar resultado</button>';const pre=caja.querySelector('pre'),b=caja.querySelector('button');pre.textContent=tx;
  b.onclick=()=>{const ok=()=>{b.textContent='Copiado'},alt=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(pre);s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok()}catch(_){b.textContent='Mantén pulsado el texto para copiarlo'}};navigator.clipboard?navigator.clipboard.writeText(tx).then(ok,alt):alt()};window.__medido=tx}
