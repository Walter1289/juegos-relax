/* ?medir=2: diagnóstico del amanecer. Dibuja a 3× (para pasar de los 60 fps que limita la pantalla y parecerse a la carga de un iPad)
   y repite la escena quitando una pieza cada vez; la que más tiempo ahorra es la que pesa. */
/* ?medir=3: tirones. En las dos escenas que se quedaban en 56 fps, a la resolución normal (2×), compara por parejas el porcentaje de fotogramas tarde
   con todo puesto y quitando una pieza, y además qué trabajos ocasionales (traza.js) caen justo antes de un fotograma tarde. */
/* medir.js — prueba de rendimiento guiada (?medir=1): recorre cuatro escenas con resolución fija y muestra un resumen para copiar.
   index.html deja el almacenamiento en modo de solo lectura, así que la partida del jugador no se toca. */
import {TZ} from '../traza.js';
import {ON} from '../ondas.js';
import {AO} from '../oclusion.js';
import {CA} from '../caustica.js';
import {S,P} from './state.js';
import {lmPos,cx,tanAng} from './world.js';
import {lmMade} from './lm-data.js';
import {R} from './core.js';
import {W} from './weather.js';
import {MOJ} from '../relieve.js';
import {scene} from './core.js';
import {water,sky} from './env.js';
import {pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM,terrain,LEJ} from './props.js';
import {NV} from '../niebla.js';
import {SHU} from '../sombras.js';
import {dir} from './core.js';
import * as THREE from 'three';
import {lotesOn} from '../lotes.js';
import {TONO} from '../tono.js';
/* ?medir=4: para tabletas. Las mismas parejas de ?medir=2 pero a 1.5× y en tres escenas (amanecer, templo de noche, aldea de día) */
const PAD=/[?&]medir=4/.test(location.search),DIAG=PAD||/[?&]medir=2/.test(location.search),TIR=/[?&]medir=3/.test(location.search),AMA={k:3,t:.16,rio:1},TEM={k:4,t:.95,w:1};
/* diagnóstico por parejas: cada pieza se mide pegada a una vuelta con todo puesto, tres veces repartidas; así el calor del teléfono afecta igual a las dos */
const PZS=[['Niebla volumétrica','niebla'],['Sombras','sombra'],['Halos y brumas','halos'],['Reflejo del agua','reflejo'],['Cáusticas','caus'],['Ondas','ondas'],['Agua entera','agua'],['Cielo','cielo'],['Árboles y juncos','hojas'],['Terreno','suelo'],...(PAD?[['Oclusión, brillo y niebla cercana','det'],['Lugares (edificios)','lugar'],['Todo oculto','todo'],['Separar los lotes (negativo = juntarlos ayuda)','lotes'],['Mapeo tonal','tono'],['Bajar de 1.5× a 1×','x2']]:[['Bajar de 3× a 2×','x2']])];
const RB=PAD?1.5:3;
const PZT=[['Reflejo del agua','reflejo'],['Rehacer sombras','sombras3'],['Bajar de 2× a 1.5×','x15'],['Bajar de 2× a 1.25×','x125'],['Efectos medios','fx1'],['Efectos bajos','fx0']];
const ESC=TIR?[0,1].flatMap(v=>[['Templo',TEM],['Amanecer',AMA]].flatMap(([z,E],m)=>PZT.flatMap(([n,q],k)=>{const a={...E,n:z+' · '+n,base:1,z:k,m,r:2},b={...E,n:z+' · '+n,q,z:k,m,r:q==='x125'?1.25:q==='x15'?1.5:2};return (v+k)%2?[b,a]:[a,b]}))):DIAG?[0,1,2].flatMap(v=>PZS.flatMap(([n,q],k)=>{const a={n:n,base:1,z:k},b={n:n,q,z:k,v,r:q==='x2'?(PAD?1:2):RB};a.v=v;a.r=RB;return (v+k)%2?[b,a]:[a,b]})).map(e=>Object.assign({},PAD?[AMA,TEM,{k:2,t:.42}][e.v]:AMA,e)):[{n:'Aldea, de día',k:2,t:.42},{n:'Templo, noche con lluvia',k:4,t:.95,w:1},{n:'Río al amanecer, con niebla',k:3,t:.16,rio:1},{n:'Jardín de sakura, de día',k:9,t:.42}];
const PREP0=TIR?.7:PAD?.5:DIAG?.45:7,MIDE=TIR?2.8:PAD?1.7:DIAG?1.35:8,TARDE=21;const MK={};let mkA=null,todos=0,tard=0,racha=[];let cpu=[],c0=0;let i=-1,t=0,ms=[],res=[],caja=null,fin=false;
export const medir=/[?&]medir=[1-4]/.test(location.search);
const _e=new THREE.Vector3(),_l=new THREE.Vector3();
function ui(){const st=document.createElement('style');st.textContent='body.medir>*:not(canvas):not(#medir):not(script):not(style){visibility:hidden!important}#medir{position:fixed;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;width:min(92vw,430px);background:#e6dabf;color:#2a231c;border:1px solid #a8926a;border-radius:14px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif}#medir pre{white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace;margin:8px 0;user-select:text;-webkit-user-select:text}#medir button{min-height:44px;padding:0 18px;border-radius:99px;border:1px solid #a8382f;background:#a8382f;color:#f6efe1;font:600 15px system-ui}';
  document.head.appendChild(st);document.body.classList.add('medir');caja=document.createElement('div');caja.id='medir';document.body.appendChild(caja)}
function pon(e){const s=lmPos(e.k)-12;P.v=0;P.pz=-s;P.px=cx(s);P.psi=tanAng(s);P.dist=s}
function sigue(){i++;t=i===0&&(DIAG||TIR)||(PAD&&i&&i<ESC.length&&ESC[i].v!==ESC[i-1].v)||(TIR&&i&&i<ESC.length&&ESC[i].m!==ESC[i-1].m)?-7:0;mkA=null;ms=[];cpu=[];if(i>=ESC.length){fin=true;window.__fc=null;texto();return}pon(ESC[i])}
function resumenP(){const m=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),F=x=>x.toFixed(1),Z=['Amanecer','Templo','Aldea'],B=res.filter(r=>r.base),V=v=>B.filter(r=>r.v===v);
  return ['Todo puesto (1.5×, efectos altos): '+Z.map((z,v)=>z+' '+F(m(V(v).map(r=>r.med)))+' ms').join(' · ')+' · cpu '+F(m(B.map(r=>r.cpu))),'Lo que ahorra quitar cada pieza ('+Z.join(' / ')+'):',
   ...PZS.map(([n],k)=>n+': '+[0,1,2].map(v=>{const f=b=>res.find(r=>r.v===v&&r.z===k&&!!r.base===b);return F(f(true).med-f(false).med)}).join(' / ')+' ms')]}
function resumen(){if(PAD)return resumenP();const B=res.filter(r=>r.base),m=a=>a.reduce((x,y)=>x+y,0)/a.length,v=B.length/3,F=(x)=>x.toFixed(1);
  return ['Todo puesto: '+F(m(B.map(r=>r.med)))+' ms · cpu '+F(m(B.map(r=>r.cpu))),'De principio a fin: '+F(m(B.slice(0,v).map(r=>r.med)))+' → '+F(m(B.slice(-v).map(r=>r.med)))+' ms','Lo que cuesta cada pieza:',
   ...PZS.map(([n],k)=>{const a=res.filter(r=>r.z===k&&r.base),b=res.filter(r=>r.z===k&&!r.base),d=a.map((r,i)=>r.med-b[i].med);return n+': '+F(m(d))+' ms (de '+F(Math.min(...d))+' a '+F(Math.max(...d))+')'})]}
const pc=x=>(100*x).toFixed(1)+' %';
function resumenT(){const m=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),o=[];['Templo, noche con lluvia','Amanecer'].forEach((z,e)=>{const B=res.filter(r=>r.m===e&&r.base);o.push(z+': '+pc(m(B.map(r=>r.tar)))+' tarde · '+m(B.map(r=>1000/r.med)).toFixed(1)+' fps · cpu '+m(B.map(r=>r.cpu)).toFixed(1)+' ms, pico '+Math.max(...B.map(r=>r.pico)).toFixed(0));
   PZT.forEach(([n],k)=>{const q=PZT[k][1],f=(b,c)=>m(res.filter(r=>r.m===e&&r.z===k&&!!r.base===b).map(r=>r[c]));o.push('  '+(/^(x|fx)/.test(q)?n:'Sin '+n[0].toLowerCase()+n.slice(1))+': '+f(true,'med').toFixed(1)+' → '+f(false,'med').toFixed(1)+' ms · tarde '+pc(f(true,'tar'))+' → '+pc(f(false,'tar')))})});
  o.push('Tarde en general: '+pc(tard/Math.max(1,todos))+' de '+todos);for(const [k,v] of Object.entries(MK))if(v.n>8)o.push('  tras '+k+' (×'+v.n+'): '+pc(v.t/v.n));o.push('Duraciones: '+['<12','12-15','15-18','18-21','21-27','27-35','>35'].map((n,i)=>n+' '+(racha[i]||0)).join(' · '));return o}
function texto(){const c=R.getContext(),x=c.getExtension('WEBGL_debug_renderer_info'),gpu=x?c.getParameter(x.UNMASKED_RENDERER_WEBGL):'';
  const tx='Tomoshibi · '+(TIR?'Tirones':PAD?'Diagnóstico de tableta':DIAG?'Diagnóstico del amanecer':'Río 3D')+'\n'+(TIR?resumenT():DIAG?resumen():res.map(r=>r.n+': '+r.fps+' fps · lento '+r.p95+' ms')).join('\n')+'\n'+innerWidth+'×'+innerHeight+' · v'+VER+(PAD?' · dibujos '+DIB.join('/'):'')+' · ratio '+R.getPixelRatio().toFixed(2)+' (dpr '+devicePixelRatio+')\n'+gpu;
  caja.innerHTML='<b>Medición terminada</b><pre></pre><button type="button">Copiar resultado</button>';caja.querySelector('pre').textContent=tx;
  const b=caja.querySelector('button');b.onclick=()=>{const ok=()=>{b.textContent='Copiado'};const a=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(caja.querySelector('pre'));s.removeAllRanges();s.addRange(r);try{document.execCommand('copy');ok()}catch(e){b.textContent='Mantén pulsado el texto para copiarlo'}};navigator.clipboard?navigator.clipboard.writeText(tx).then(ok,a):a()};
  window.__medido=res}
/* se llama una vez por fotograma con el tiempo real transcurrido (s) */
export function medirStep(real){if(!medir||fin||!S.started)return;if(!caja){ui();sigue()}
  if(document.hidden){t=0;ms=[];return}
  const e=ESC[i],PREP=TIR&&PZT[e.z][1].startsWith('fx')?3.5:PREP0;pon(e);if(TIR)window.__fxM=e.q==='fx1'?1:e.q==='fx0'?0:2;S.tod=e.t;S.cine=null;W.rain=W.target=e.w?.8:0;W.t=99;if(e.w)MOJ.value.x=1;else MOJ.value.x=0;
  const g=lmMade.get(e.k),v=g&&g.userData.visit;if(v&&!window.__fcM){window.__fcM=1;window.__fc=()=>{const q=lmMade.get(ESC[Math.min(i,ESC.length-1)].k),d=q&&q.userData.visit;if(!d||ESC[Math.min(i,ESC.length-1)].rio)return;const w=d.views[0];w.ref.updateWorldMatrix(true,false);_e.fromArray(w.eye);_l.fromArray(w.look);w.ref.localToWorld(_e);w.ref.localToWorld(_l);window.__medCam(_e,_l)}}
  t+=real;if(t>PREP)ms.push(real*1000);
  if(TIR){if(t>PREP&&mkA&&e.base){const d=real*1000,l=d>TARDE?1:0;todos++;tard+=l;const h=d<12?0:d<15?1:d<18?2:d<21?3:d<27?4:d<35?5:6;racha[h]=(racha[h]||0)+1;const ks=Object.keys(mkA);for(const k of ks.length?ks:['nada especial']){const q=MK[k]||(MK[k]={n:0,t:0});q.n++;q.t+=l}}mkA=TZ.act={}}
  caja.textContent='Midiendo '+(i+1)+' de '+ESC.length+': '+e.n+'. Faltan '+Math.max(0,Math.ceil((ESC.length-i)*((TIR?1.8:PREP0)+MIDE)-t))+' s';
  if(t>PREP+MIDE&&ms.length>5){const o=[...ms].sort((a,b)=>a-b),m=ms.reduce((a,b)=>a+b,0)/ms.length;res.push({v:e.v,m:e.m,tar:ms.filter(x=>x>TARDE).length/ms.length,pico:cpu.length?Math.max(...cpu):0,n:e.n,z:e.z,base:e.base,med:m,cpu:cpu.length?cpu.reduce((a,b)=>a+b,0)/cpu.length:0,fps:Math.round(1000/m),p95:Math.round(o[Math.floor(o.length*.95)])});sigue()}}

/* antes de dibujar: aplica lo que se quita en esta vuelta. Devuelve true si hay que restaurar después */
let fueR=null;
const HOJ=[pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,reedM,padM,lotM,...LEJ.values()];let ocultos=[];
export const sinReflejo=()=>(DIAG||TIR)&&!fin&&i>=0&&ESC[i].q==='reflejo';
export const quita=q=>TIR&&!fin&&i>=0&&ESC[i].q===q;
export function medirAntes(){TZ.sinSombras=quita('sombras3');if(TIR&&!fin&&i>=0&&R.getPixelRatio()!==ESC[i].r){R.setPixelRatio(ESC[i].r);R.setSize(innerWidth,innerHeight,false)}
  if(!DIAG||fin||i<0)return;const e=ESC[i],q=e.q,r=e.r||3;fueR=null;if(R.getPixelRatio()!==r){R.setPixelRatio(r);R.setSize(innerWidth,innerHeight,false)}
  lotesOn(q!=='lotes');if(q==='tono')TONO.P.value.x=0;ocultos=[];const oc=o=>{if(o.visible){o.visible=false;ocultos.push(o)}};
  if(q==='niebla')NV.A.value.x=0;else if(q==='caus')CA.K.value.x=0;else if(q==='ondas')ON.P.value.w=0;else if(q==='sombra'){dir.shadow.intensity=0;SHU.shK.value=0}else if(q==='agua')oc(water);else if(q==='cielo')oc(sky);else if(q==='suelo')oc(terrain);else if(q==='hojas')HOJ.forEach(oc);
  else if(q==='det'){fueR=[MOJ.value.w,AO.P.value.x,NV.B.value.w];MOJ.value.w=1;AO.P.value.x=0;NV.B.value.w=1}
  else if(q==='lugar')lmMade.forEach(oc);else if(q==='todo')scene.children.forEach(o=>{if(!o.isLight)oc(o)});
  else if(q==='halos')scene.traverseVisible(o=>{if(o.isSprite||o.isPoints||(o.material&&o.material.blending===THREE.AdditiveBlending))ocultos.push(o)}),ocultos.forEach(o=>{o.visible=false})}
export function medirDespues(){if(!(DIAG||TIR)||fin||i<0)return;for(const o of ocultos)o.visible=true;if(fueR){MOJ.value.w=fueR[0];AO.P.value.x=fueR[1];NV.B.value.w=fueR[2];fueR=null}if(t>(TIR?1:PREP0)){cpu.push(performance.now()-c0);if(ESC[i].base&&PAD)DIB[ESC[i].v]=R.info.render.calls}}
const DIB=[];export const medirInicio=()=>{c0=performance.now()};
