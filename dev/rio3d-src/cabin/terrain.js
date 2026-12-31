/* terrain.js — el suelo de la cabaña: la montaña continúa hacia la izquierda con bosque y, desde la escalera, un espolón de ladera baja en pendiente por un camino hasta el río. */
import * as THREE from 'three';
import {scene} from './core.js';
import {regAttr,regMat} from './estacion.js';
import {rng,spr,glowTex} from './util.js';
import {toonGrad} from '../style.js';
import {Acopio,chaf,globo,globoMat} from '../rio/farol.js';
import {cuelga} from '../rio/lm-take.js';
import {tourou,torii} from '../rio/lm-parts.js';
import {losa,MAD,MADO,TABL,PIE} from '../rio/lm-colina.js';
import {roca} from '../rio/rocas.js';
import {planta} from './bosque.js';
import {alCambiar} from './risco.js';
import {fbm,ridge,warp,natural} from '../noise.js';
export const RIV=z=>46+16*Math.sin(z*.021+.6)+8*Math.sin(z*.047),RY=-13.6;
export const riverW=z=>8+Math.max(0,(34-z)/3)*.16;
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/* camino: sale del pie de la escalera y serpentea por la ladera hasta la orilla */
export const PX0=17,PX1=44;
export const zc=x=>x<15.7?2.8:2.8+Math.sin((x-15.7)*.12)*5.2*sm(15.7,26,x);
const top=x=>x<8.2?3.7:x<15.7?3.7-(x-8.2)*(5.7/7.5):-2.0-(x-15.7)*.4;
export function ground(x,z){
  let g=-14;
  /* montaña: continúa a la izquierda del acantilado, sube hacia el fondo y se difumina en los bordes */
  {const xl=Math.max(0,-14-x),A=4.2+xl*.22+Math.max(0,-7-z)*.25,fade=(1-sm(-118,-140,x))*(1-sm(-56,-72,z)),t=sm(3,26,z);
    /* a la derecha del acantilado la ladera cae suave por detrás de la cabaña, sin muro */
    const side=x<=-14?1:(1-sm(-12,6,x))*sm(-4,-9,z);
    const base=(Math.min(A,30)+14)*(1-t)*fade*side;
    /* lomos y vaguadas: solo lejos de la cabaña (no toca acantilado, camino ni río) */
    const far=Math.max(sm(-24,-52,x),sm(-14,-34,z)*(1-sm(-14,4,x)))*sm(2,12,base);
    g=Math.max(g,-14+base+(far>0?((ridge(x*.024+3,z*.024,3)-.62)*11+fbm(x*.07,z*.07,2)*1.6)*far:0))}
  /* espolón de la escalera */
  if(x>=6&&x<=PX1+6){const c=zc(x),dz=Math.abs(z-c),hw=x<15.7?3.2:5.5,sl=x<15.7?.9:.65,n=(Math.sin(x*.5+z*.3)+Math.sin(z*.7-x*.2))*.12;
    let h=top(x)-Math.max(0,dz-hw)*sl+(x>16?n:0)-(x>PX1?(x-PX1)*.8:0);
    h=-14+(h+14)*sm(6,8.2,x);g=Math.max(g,h)}
  return g;
}
const PATH=[];for(let x=PX0;x<=PX1;x+=1)PATH.push([x,zc(x)]);
export const nearPath=(x,z,r)=>{for(const p of PATH){if(Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r&&Math.hypot(p[0]-x,p[1]-z)<r)return true}return false};
export function buildTerrain(){
  const X0=-140,X1=70,Z0=-72,Z1=50,S=3,nx=Math.round((X1-X0)/S),nz=Math.round((Z1-Z0)/S),pos=[],col=[],idx=[],wt=[],c=new THREE.Color();
  const cG=[new THREE.Color('#a4d29c'),new THREE.Color('#b6dca3'),new THREE.Color('#8fc79b'),new THREE.Color('#9ccf9c')],cD=new THREE.Color('#d8c8a0'),cR=new THREE.Color('#9a938a'),cF=new THREE.Color('#bdd6c8'),cA=new THREE.Color('#d9b45f'),cP=new THREE.Color('#f6c9d8');
  const hh=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+i*S,z=Z0+j*S,y=ground(x,z);pos.push(x,y,z);
    const sx=ground(x+S,z)-ground(x-S,z),sz=ground(x,z+S)-ground(x,z-S),slope=Math.hypot(sx,sz)/(2*S);
    const r=hh(i,j);wt.push(y<-13?.45:(x>PX0-1&&x<PX1+3&&Math.abs(z-zc(x))<1.6)?.6:1);{const q=Math.min(2.999,Math.max(0,1.5+warp(x*.035,(z-y*.8)*.035)*2.6)),k=q|0;c.copy(cG[k]).lerp(cG[k+1],q-k)}
    if(y>8)c.lerp(cF,Math.min(.8,(y-8)/16));
    {const f=fbm(x*.055+20,(z-y*.8)*.055,3),k=sm(.22,.5,Math.abs(f));if(k>0&&y>-12)c.lerp(f>0?cP:cA,k*.4)}   /* claros con flor u hojarasca, en manchas y no vértice a vértice */
    if(slope>1.25)c.lerp(cR,Math.min(.55,(slope-1.25)*1.2));
    if(y<-13)c.lerp(new THREE.Color('#c3d8b0'),.5);
    if(x>PX0-1&&x<PX1+3&&Math.abs(z-zc(x))<1.6)c.lerp(cD,.55);
    col.push(c.r,c.g,c.b)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;idx.push(a,d,b,b,d,e)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,natural(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),{amp:.42,bump:.75}));m.receiveShadow=true;m.position.y=.02;scene.add(m);regAttr(g.getAttribute('color'),'ground',wt);
}
/* canoa de tablas: casco en secciones, regala y farolillo a proa (−z) */
export function canoa(par,esc=1){const L=new Acopio(),N=10,sec=i=>{const t=i/N*2-1,w=.46*Math.pow(1-Math.pow(Math.abs(t),2.4),.7)+.02,k=.30*Math.pow(Math.abs(t),2.6),z=t*2.1;return[[-w,.36+k*1.2,z],[-w*.72,.02+k,z],[0,-.06+k,z],[w*.72,.02+k,z],[w,.36+k*1.2,z]]};
  for(let i=0;i<N;i++){const a=sec(i),b=sec(i+1);for(let j=0;j<4;j++){const q=[a[j],a[j+1],b[j+1],b[j]];L.cara(q,TABL[(i+j)%4],.85);L.cara([...q].reverse(),MAD,.9)}for(const j of[0,4])L.liston(a[j],b[j],.07,.06,[0,1,0],MADO,1,1)}
  for(const z of[-.8,.7])L.liston([-.4,.3,z],[.4,.3,z],.2,.05,[0,1,0],TABL[2]);const g=new THREE.Group();g.scale.setScalar(esc);par.add(g);cuelga(g,L);
  const m=new THREE.Mesh(globo(.17,.36),globoMat(0xffd9a0));m.position.set(0,.98,-1.5);g.add(m);return g}
/* losas, faroles de piedra, torii, matas y un muelle con canoa al final del camino */
export function buildPath(){
  const r=rng(41);
  alCambiar(G=>{const S=new Acopio(),h=(i)=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};
    let m=0;for(let x=PX0+.3;x<PX1+.6;x+=.78,m++){const a=Math.atan2(zc(x+.5)-zc(x-.5),1),dx=Math.cos(a),dz=Math.sin(a),o=(m%2?1:-1)*.22,px=x-dz*o,pz=zc(x)+dx*o;losa(S,px,pz,ground(px,pz)+.07,dx,dz,.38+.1*h(m),.54+.14*h(m+40),m*3,PIE[(h(m+80)*4)|0],.92+.16*h(m+7));
      if(h(m+9)>.5){const w=(h(m+11)>.5?1:-1)*(.95+.3*h(m+12)),qx=x-dz*w,qz=zc(x)+dx*w;losa(S,qx,qz,ground(qx,qz)+.05,dx,dz,.2+.1*h(m+13),.22,m*3+1,PIE[(h(m+14)*4)|0],.9)}}
    cuelga(G,null,S);
    for(let x=PX0+3,i=0;x<PX1-2;x+=6,i++)tourou(G,ground,x,zc(x)+(i%2?2.1:-2.1),.66);
    const t=torii(G,22,ground(22,zc(22))-.08,zc(22),.74,0xc23f33,{rope:true});t.rotation.y=Math.PI/2+.25;
    for(const [e,l,q] of[[19.4,3.4,.8],[20.3,3.9,.42],[27.5,-3.6,.95],[28.6,-3.1,.45],[33.2,3.5,.7],[39.5,-3.4,.9],[40.4,-3.9,.5],[13.6,4.6,.8],[12.4,-1.6,.95]]){const x=e,z=zc(e)+l;roca(G,q,0x958f86,x,ground(x,z)+q*.1,z,e*3,{sy:.8,det:4,musgo:.6})}});
  /* matas y arbustos en la ladera */
  for(let i=0,a=0;i<400&&a<46;i++){const x=9+r()*36,c=zc(Math.max(15.7,x)),z=c+(r()-.5)*15;if(Math.abs(z-c)<2.3)continue;const y=ground(x,z);if(y<-13)continue;planta('mata',x,y-.05,z,.55+r()*.7,.6+r()*.5,r()*6,r(),{pal:r()<.38?'flor':undefined});a++}
  /* muelle: tablas sobre pilotes atados */
  {const x=PX1+1,z=zc(PX1),y=-13.0,g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const L=new Acopio();
   for(let i=0;i<22;i++)L.liston([i*.3,.16,-1.05],[i*.3,.16,1.05],.27,.07,[0,1,0],TABL[(i*7)%4],.86+.05*(i%4));for(const s of[-.8,.8])L.liston([-.2,.04,s],[6.5,.04,s],.16,.18,[0,1,0],MADO);
   for(const dx of[.1,3.1,6.2])for(const s of[-1.12,1.12])L.prisma(chaf(.2),[[-1.4,1],[.62,1],[.68,.8]],MAD,{x:dx,z:s});cuelga(g,L);
   const f=new THREE.Mesh(globo(.2,.44),globoMat(0xffd9a0));f.position.set(6.2,1.05,1.12);g.add(f);const B=spr(glowTex,0xffc27a,2.6,.6,true);B.position.copy(f.position);g.add(B);
   const c=canoa(g,1.15);c.position.set(5.2,-.35,-2.6);c.rotation.y=.35;const B2=spr(glowTex,0xffb870,3,.8,true);B2.position.set(4.7,.8,-4.2);g.add(B2)}
}
