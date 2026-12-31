/* tramo.js — lo que pasa entre un lugar y el siguiente. Cada tramo de ~260 m tiene dos momentos fijos: uno cada 40 o 50 segundos a la deriva, más seguido si se rema.
   0 flores de luz: ocho lotos encendidos sobre el agua; al rozar cada uno suena la nota siguiente de una frase, y al final las que se tocaron suben al cielo
   1 garzas que cruzan el río · 2 cuerda de campanillas de viento de orilla a orilla · 3 carpas que saltan delante de la proa
   4 un barquero que toca el shakuhachi al cruzarse · 5 una racha que levanta pétalos u hojas
   Nada se puede fallar ni perder. El orden es fijo por vuelta (nunca dos iguales seguidos) y no usa azar del escenario. Todo son piezas compartidas: como mucho tres dibujos más. */
import * as THREE from 'three';
import {A} from '../audio-rio.js';
import {TONO} from '../tono.js';
import {olaY} from '../olas.js';
import {hash,clamp} from './util.js';
import {P,S} from './state.js';
import {lmPos,lmType,cx,hw,tanAng} from './world.js';
import {scene,glowTex,MT} from './core.js';
import {env} from './env.js';
import {W} from './weather.js';
import {lotM} from './props.js';
import {glowMat,haloGeo} from './lm-parts.js';
import {Acopio} from './farol.js';
import {rockAt,RCELL,farBoats} from './scenery.js';
import {fish,launchHeron,garzasListas,flierPool} from './fauna.js';
import {spawnRipple} from './ripples.js';
import {toast} from './hud.js';
import {CTL} from './input.js';
import {splash} from './shore.js';
import {calienta} from '../calienta.js';
import {RACHA} from './moments.js';
const TX=[['Sigue las flores de luz: cada una guarda una nota','Follow the flowers of light: each one holds a note','光の花をたどってください。ひとつずつ音を宿しています'],
 ['Tu melodía sube al cielo','Your melody rises to the sky','あなたの旋律が空へのぼります'],
 ['Campanillas de viento: el río suena a tu paso','Wind chimes: the river rings as you pass','風鈴が、あなたの通り道で鳴ります'],
 ['Un barquero toca para quien pasa','A boatman plays for whoever passes','船頭が、通りすがりの人へ笛を吹いています'],
 ['Las carpas saltan delante de la proa','The carp leap ahead of the bow','鯉が舳先の前で跳ねます'],
 ['Desliza el dedo hacia adelante para remar; suelta para dejarte llevar','Slide your finger forward to paddle; let go to drift','指を前へ押して漕ぎ、離すと流れに身をまかせます'],
 ['Empuja el joystick hacia adelante para remar; suelta para dejarte llevar','Push the joystick forward to paddle; let go to drift','スティックを前へ倒して漕ぎ、離すと流れに身をまかせます'],
 ['Mantén W, ↑ o el clic para remar; suelta para dejarte llevar','Hold W, ↑ or the click to paddle; let go to drift','W、↑、またはクリックを押し続けて漕ぎ、離すと流れに身をまかせます']];
try{UX.add(TX)}catch(e){}
const KV='rio3d-tramo',visto=(()=>{try{return JSON.parse(localStorage.getItem(KV)||'{}')||{}}catch(e){return{}}})();
const unaVez=(k,i)=>{if(visto[k])return;visto[k]=1;try{localStorage.setItem(KV,JSON.stringify(visto))}catch(e){}toast(TX[i][0])};
export const remoVisto=()=>{if(!visto.remo){visto.remo=1;try{localStorage.setItem(KV,JSON.stringify(visto))}catch(e){}}};
/* ---------- guion ---------- */
const LISTA=[0,4,2,3,1,0,5,2,4,3,0,1,5,2,0,4,3,1,5,0,2,4],MED=/[?&]medir=/.test(location.search);
export const sitio=e=>{const k=Math.floor(e/2)-1;return lmPos(k)+(e%2?176:92)+hash(e,71)*14-7};
export const tipo=e=>{const v=Math.floor(e/22);let t=LISTA[(e+v*7)%22];if(t===2&&[-1,0,1].some(d=>{const k=Math.floor(e/2)-1+d;return k>=0&&lmType(k)===10}))t=3;return t};   /* junto al castillo ya cuelgan los gallardetes */
const Q=[];const luego=(t,f)=>Q.push([t,f]);const ahora=()=>A.ctx?A.ctx.currentTime:0,lado=x=>clamp((x-P.px)/7,-3,3);
/* línea amable del río: la misma S que dibujan las linternas */
const curva=s=>hw(s)*(.34*Math.sin(s*.0175+1.1)+.1*Math.sin(s*.0071));
/* ---------- 0 · flores de luz ---------- */
const NF=8,FR=[293.66,349.23,440,466.16,440,587.33,698.46,880],florMat=(()=>{const m=lotM.material.clone();m.onBeforeCompile=lotM.material.onBeforeCompile;m.customProgramCacheKey=lotM.material.customProgramCacheKey;m.emissive=new THREE.Color(0xff6f98);m.emissiveIntensity=.3;return m})(),flor=new THREE.InstancedMesh(lotM.geometry,florMat,NF),L=[];
flor.frustumCulled=false;flor.visible=false;for(let i=0;i<NF;i++)flor.setColorAt(i,new THREE.Color(1,1,1));scene.add(flor);
const hal=(()=>{const q=haloGeo(),g=new THREE.InstancedBufferGeometry(),B=(n,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(NF*s),s).setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const C=B('iC',3),T=B('iS',1),K=B('iCol',3),V=B('iB',1),m=glowMat.clone();m.uniforms={map:{value:glowTex},k:{value:1},tmP:TONO.P};m.depthTest=false;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=5;g.instanceCount=NF;scene.add(o);return{o,C,T,K,V}})();
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color(),Y=new THREE.Vector3(0,1,0);
function flores(s0){L.length=0;for(let j=0;j<NF;j++){const s=s0+(j-3.5)*6.6;let e=curva(s)+1.7*Math.sin(j*.95+s0);
    for(let c=Math.floor(s/RCELL)-1;c<=Math.floor(s/RCELL)+1;c++){const r=rockAt(c);if(r&&Math.abs(r.s-s)<r.r+3.2){const d=cx(s)+e-r.x;if(Math.abs(d)<r.r+3)e+=(d>=0?1:-1)*(r.r+3-Math.abs(d))}}
    L.push({x:cx(s)+e,z:-s,s,on:0,k:0,a:hash(j,s0|0)*6.28})}}
let fin=-1,toc=0;
function flores_(dt){if(!L.length){flor.visible=hal.o.visible=false;return}
  const t=P.t,up=fin<0?0:t-fin,vive=fin<0?1:clamp(1-(up-5.5)/2.5);if(vive<=0){L.length=0;fin=-1;return}
  for(let j=0;j<NF;j++){const f=L[j];if(!f.on&&fin<0&&Math.hypot(f.x-P.px,f.z-P.pz)<3.6){f.on=1;const n=Math.min(toc,NF-1);toc++;const x=lado(f.x);try{A.pluck(FR[n],.17,ahora()+.02,x,-2);A.bell(FR[n]*2,ahora()+.05,.035,false,x,-2)}catch(e){}spawnRipple(f.x,f.z,.8,3.4,.9);unaVez('nota',0)}
    f.k+=(f.on-f.k)*Math.min(1,dt*2.5);const sube=f.on?Math.pow(Math.max(0,up-j*.18),1.55)*.42:0,ap=clamp((P.dist-(f.s-125))/15),g=1.9*(1+.18*f.k),y=olaY(f.x,f.z)+.03+sube;
    _p.set(f.x+Math.sin(up*.9+j)*sube*.10,y,f.z);_q.setFromAxisAngle(Y,f.a+t*.05+sube*.3);const e=g*ap*(f.on?vive:1);_m.compose(_p,_q,_s.set(e,e,e));flor.setMatrixAt(j,_m);_c.setRGB(1,.90-.02*f.k,.92-.30*f.k).multiplyScalar(1+.25*f.k);flor.setColorAt(j,_c);
    hal.C.setXYZ(j,_p.x,y+.30,f.z);hal.T.setX(j,(2.0+1.2*f.k)*ap*(1+.05*Math.sin(t*1.3+j)));_c.set(f.k>.3?0xffc98a:0xffb0c4);hal.K.setXYZ(j,_c.r,_c.g,_c.b);hal.V.setX(j,(.55+.30*f.k)*vive*(.5+.5*S.glowK)*clamp((Math.hypot(f.x-P.px,f.z-P.pz)-1)/2.6,.2,1)/* pegada a la canoa se atenúa: el halo se pinta por encima y tapaba al lanchero */)}
  florMat.emissiveIntensity=.10+.30*S.glowK;flor.visible=hal.o.visible=true;flor.instanceMatrix.needsUpdate=flor.instanceColor.needsUpdate=true;for(const a of[hal.C,hal.T,hal.K,hal.V])a.needsUpdate=true;
  if(fin<0&&P.dist>L[NF-1].s+2.5){fin=P.t;if(toc>=5){try{const c=ahora();[293.66,440,587.33].forEach((f,i)=>A.pluck(f,.13,c+.5+i*.16,(i-1)*1.2,-2));A.bell(587.33,c+1.1,.05,true,0,-3)}catch(e){}if(toc>=6)unaVez('sube',1)}}}
/* ---------- 2 · cuerda de campanillas ---------- */
let cuerda=null;const REF=17;
function hazCuerda(){const C=new Acopio(),y=u=>5.3+2.7*u*u,col=[0x9fd8e6,0xf5b8c8,0xbfe6b0,0xf3e0a0,0xc9b8f0],N=26;
  for(const s of[-1,1]){const X=s*(REF+.7);for(let j=0;j<6;j++)C.torno([[.115-j*.008,-1.2+j*1.62],[.110-j*.008,.36+j*1.62],[.125-j*.008,.40+j*1.62],[.112-j*.008,.42+j*1.62]],j%2?0x8fa05a:0x9caf66,9,X,0);C.liston([X,7.2,0],[X-s*.9,8.05,0],.05,.05,[0,0,1],0x6b5a44)}
  for(let i=0;i<N;i++){const a=i/N*2-1,b=(i+1)/N*2-1;C.liston([a*(REF+.6),y(a),0],[b*(REF+.6),y(b),0],.05,.05,[0,0,1],0xcdb97a)}
  const Z=1.55;for(let i=0;i<11;i++){const u=(i-5)/5.7,X=u*(REF+.6),Y0=y(u)-.04,d=.30+.22*(i%3),c=col[i%5],n=11,P0=[[.02,0],[.10,-.035],[.155,-.10],[.165,-.18],[.145,-.25]].map(([r,h])=>[r*Z,Y0-d+h*Z]);C.liston([X,Y0,0],[X,Y0-d-.95*Z,0],.014,.014,[0,0,1],0x4a3a28);
    C.torno([...P0].reverse(),c,n,X,0);C.torno([[0,Y0-d-.06*Z],[.10*Z,Y0-d-.12*Z],[.142*Z,Y0-d-.25*Z]],c,n,X,0);
    const w=.08*Z,h0=Y0-d-.55*Z,h1=Y0-d-.98*Z,q=i%2?0xfbf6ea:c;C.cara([[X-w,h1,.004],[X+w,h1,.004],[X+w,h0,.004],[X-w,h0,.004]],q);C.cara([[X+w,h1,-.004],[X-w,h1,-.004],[X-w,h0,-.004],[X+w,h0,-.004]],q)}
  const m=new THREE.Mesh(C.geo(),MT(0xffffff,{vertexColors:true,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;m.receiveShadow=true;scene.add(m);return m}
/* ---------- marcha ---------- */
let ev=-1,est=0,s0=0,ty=0,ult=-1e9,bq=null;
const elige=ps=>{let e=Math.max(0,Math.floor((ps-lmPos(0))/260)*2);while(sitio(e)<ps+12)e++;ev=e;est=0;s0=sitio(e);ty=tipo(e)};
export function tramoPaso(dt){if(MED||!S.started)return;const ps=P.dist||-P.pz;
  if(ev<0||Math.abs(ps-ult)>40){L.length=0;fin=-1;if(cuerda)cuerda.visible=false;elige(ps)}ult=ps;
  for(let i=Q.length-1;i>=0;i--)if((Q[i][0]-=dt)<=0){const f=Q[i][1];Q.splice(i,1);try{f()}catch(e){}}
  flores_(dt);
  if(RACHA.t>=0){RACHA.t+=dt;const u=RACHA.t/9;RACHA.k=u>=1?0:Math.sin(u*Math.PI)**1.3;if(u>=1)RACHA.t=-1}
  if(cuerda&&cuerda.visible){cuerda.rotation.x=Math.sin(P.t*1.1)*.012;if(ps>-cuerda.position.z+34)cuerda.visible=false}
  if(ty===1&&s0-ps<150)garzasListas(4);
  const d=s0-ps;
  if(est===0&&d<130){est=1;const no=env.night>.55;if(ty===1&&no||ty===5&&(W.rain||0)>.5)ty=3;
    if(ty===0){flores(s0);toc=0;fin=-1}
    else if(ty===2){cuerda=cuerda||hazCuerda();cuerda.position.set(cx(s0),0,-s0);cuerda.rotation.set(0,-tanAng(s0),0);cuerda.scale.x=(hw(s0)+.6)/REF;cuerda.visible=true}
    else if(ty===4){bq=null;let m=-1;for(const b of farBoats){const z=-b.position.z-ps,q=z<-8?200:z;if(q>m&&(z<-8||z>85)){m=q;bq=b}}if(bq){const e=curva(s0);bq.position.set(cx(s0)-(e>=0?1:-1)*Math.min(6.5,hw(s0)-5),0,-s0);bq.userData.hd=tanAng(s0)+Math.PI;bq.userData.dg=0}}}
  if(est===1){const dis=ty===0?34:ty===1?9:ty===2?5:ty===3?9:ty===4?24:12;if(d<dis){est=2;dispara()}}
  if(est===2&&ps>s0+30&&!(ty===0&&L.length)){elige(ps)}}
function dispara(){const ps=P.dist;
  if(ty===0)unaVez('nota',0);
  else if(ty===1){const lz=hash(ev,3)>.5?1:-1;for(let i=0;i<4;i++)luego(i*.42,()=>{const s=P.dist+10+i*2.2,x=cx(s)+lz*(hw(s)*.72+i*.4);launchHeron(x,-.4,-s,tanAng(s)-lz*(1.25-.07*i),1)})}
  else if(ty===2){const F=[1174.7,1396.9,1760,1864.7,2349.3],c=ahora();for(let i=0;i<10;i++){const a=.1+i*.38+hash(ev,i+20)*.3;try{A.bell(F[(hash(ev,i+40)*5)|0],c+a,.022+.014*hash(ev,i),false,(hash(ev,i+60)-.5)*5,-1.5)}catch(e){}}unaVez('furin',2)}
  else if(ty===3){let n=0;for(const f of fish){if(n>2||f.userData.st!==0)continue;const i=n++;luego(i*.75,()=>{const u=f.userData,sd=i%2?1:-1,D=7.5+i*1.5,sp=Math.sin(P.psi),cp=Math.cos(P.psi),h=P.psi-sd*1.15;f.position.set(P.px+sp*D+cp*sd*2.6,-.05,P.pz-cp*D+sp*sd*2.6);u.hd=h;u.st=1;u.j=0;u.vx=Math.sin(h)*2.9+sp*P.v*.5;u.vz=-Math.cos(h)*2.9-cp*P.v*.5;f.scale.setScalar(u.bs||f.scale.x);f.visible=true;splash(f.position.x,.1,f.position.z,8);try{A.plop(lado(f.position.x)/4)}catch(e){}})}unaVez('koi',4)}
  else if(ty===4){if(!bq)return;const M=[[587.33,1.5],[698.46,.8],[587.33,1.0],[466.16,1.4],[440,2.6]];A.espera=ahora()+13;let t=ahora()+.2;const x=lado(bq.position.x);for(const [f,l] of M){try{A.flute(f,t,l*.96,.07,x,-2.5)}catch(e){}t+=l}for(const [f,o] of[[293.66,.3],[440,.9],[587.33,1.5]])try{A.pluck(f,.09,t+o,0,-2)}catch(e){}unaVez('barquero',3)}
  else if(ty===5){RACHA.t=0;try{A.breathTone(1,4)}catch(e){}}}
/* lo que estrenan estos momentos se deja listo al empezar, para que la primera vez no dé un tirón */
export function* tramoListo(op){yield;cuerda=cuerda||hazCuerda();yield;garzasListas(1);const g={updateMatrixWorld(){},traverse:f=>{[flor,hal.o,cuerda].forEach(f);if(flierPool[0])flierPool[0].traverse(f)}};yield* calienta(g,op)}
/* quien no ha remado nunca lo descubre a los 25 s */
let avT=0;export function avisoRemo(dt){if(visto.remo||MED||!S.started||S.visit||S.walk)return;avT+=dt;if(avT>25){avT=-1e9;toast(TX[!matchMedia('(pointer:coarse)').matches?7:CTL.scheme==='std'?6:5][0])}}
export const _tramo=()=>({ev,est,s0,ty,toc,flores:L.length,cuerda:!!(cuerda&&cuerda.visible)});

