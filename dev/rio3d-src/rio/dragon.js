/* dragon.js — el dragón de piedra: una estatua en S sobre tres gradas, sostenida por nubes, unos 200–360 m antes del castillo.
   Está quieto, como cualquier estatua. Es una sola talla (esculpido/ryu.mjs, pieza 'ryu'), losas, helechos y dos faroles de piedra al pie.
   De noche la luz de los faroles va calculada por vértice (aLuz) y sube con el resto de faroles: no añade luces a la escena. */
import * as THREE from 'three';
import {talla} from '../escultura.js';
import {toonGrad,tuftGeo} from '../style.js';
import {hash} from './util.js';
import {H,cx,hw,tanAng,dragonS,SE} from './world.js';
import {roca} from './rocas.js';
import {tourou,fundeLM,aligeraTodo} from './lm-parts.js';
import {losaCuesta} from './lm-colina.js';
import {Acopio} from './farol.js';
import {cuelga} from './lm-take.js';
import {MT} from './base.js';

export const dragonLuz={value:0};
let _m=null;const mat=()=>{if(_m)return _m;const m=_m=new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true});m.color.multiplyScalar(1.22);m.defines=Object.assign({},m.defines,{RUG:''});m.userData.comp=m.userData.fijo=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uLuzD=dragonLuz;sh.vertexShader='attribute float aLuz;varying float vLuzD;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLuzD=aLuz;');
    sh.fragmentShader='varying float vLuzD;uniform float uLuzD;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.34)*(vLuzD*uLuzD);')};m.customProgramCacheKey=()=>'dragonPiedra';return m};
const ESC=.92,GIRO=.80,FAR=[[-4.9,1.5],[4.7,1.9]];   /* faroles: en el marco de la estatua, a los lados y un poco delante */
export function* buildDragon(k){
  const s=dragonS(k),a=tanAng(s),side=hash(k,9)>.5?1:-1,hwv=hw(s),g=new THREE.Group();g.position.set(cx(s),0,-s);g.rotation.y=-a;
  const gy=(lx,lz)=>{const th=-a;return H(cx(s)+lx*Math.cos(th)+lz*Math.sin(th),s-(-lx*Math.sin(th)+lz*Math.cos(th)))};
  const X0=side*(hwv+5.4),ry=-side*GIRO,cr=Math.cos(ry),sr=Math.sin(ry),W=(x,z)=>[X0+(x*cr+z*sr)*ESC,(-x*sr+z*cr)*ESC];
  /* la primera grada se entierra 1,5 m: se apoya a la altura media y ninguna esquina queda en el aire */
  let y0=0;{const L=[[-3.4,1.2],[3.4,1.2],[0,2.7],[-3,-1.2],[3,-1.2],[0,0]],V=L.map(q=>gy(...W(...q)));y0=Math.min(V.reduce((a,b)=>a+b)/V.length+.02,Math.min(...V)+1.1)}yield;
  const q=talla('ryu').clone();
  /* mira siempre hacia el río: en la otra orilla se talla en espejo */
  if(side<0){q.scale(-1,1,1);const I=q.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}yield;
  {const r=q.attributes.aRug;for(let i=0;i<r.count;i++)r.setX(i,r.getX(i)+(1-r.getX(i))*.75)}   /* piedra a la intemperie: sin brillo de pulido */
  const p=q.attributes.position,n=q.attributes.normal,L=new Float32Array(p.count),F=FAR.map(([x,z])=>{const [lx,lz]=W(x,z);return[x,(gy(lx,lz)+1.9-y0)/ESC,z]});
  for(let i=0;i<p.count;i++){let l=0;for(const [x,y,z] of F){const dx=x-p.getX(i),dy=y-p.getY(i),dz=z+1.2-p.getZ(i),d=Math.hypot(dx,dy,dz),c=(n.getX(i)*dx+n.getY(i)*dy+n.getZ(i)*dz)/d;l+=Math.max(0,c*.85+.15)*11/(5+d*d)}L[i]=Math.min(.95,l);if(i%4000===3999)yield}
  if(SE.snow){const c=q.attributes.color;for(let i=0;i<c.count;i++){const t=Math.min(1,Math.max(0,(n.getY(i)-.45)/.3));if(t>0)c.setXYZ(i,c.getX(i)+(.72-c.getX(i))*t,c.getY(i)+(.76-c.getY(i))*t,c.getZ(i)+(.80-c.getZ(i))*t)}yield}
  q.setAttribute('aLuz',new THREE.BufferAttribute(L,1));
  const m=new THREE.Mesh(q,mat());m.position.set(X0,y0,0);m.rotation.y=ry;m.scale.setScalar(ESC);m.userData.noMerge=m.userData.sinPatina=true;yield;
  /* al pie: losas del paseo, helechos contra las gradas y unas rocas bajas; nada tapa la talla */
  const h=new THREE.Group();g.add(h);{const A=new Acopio();let i=0;for(const [R,N] of[[4.55,15],[5.35,19]])for(let j=0;j<N;j++){const t=(j+(R>5?.5:0))/N*Math.PI*2,x=Math.sin(t)*R,z=Math.cos(t)*R*.80;if(z<-1.6||FAR.some(f=>Math.hypot(f[0]-x,f[1]-z)<.75))continue;const [lx,lz]=W(x,z);if(Math.abs(lx)<hwv+1.1)continue;losaCuesta(A,gy,lx,lz,.05,cr,-sr,.46+.08*hash(k,i),.40+.07*hash(k,i+30),k+i*7,[0x9a968c,0x8b8880,0xa8a397][i%3],.88+.2*hash(k,i+60));i++;if(i%6===5)yield}cuelga(h,null,A)}
  for(let i=0;i<13;i++){const t=-1.9+i*.32+hash(k,i+5)*.2,[lx,lz]=W(Math.sin(t)*3.95,Math.cos(t)*3.2);if(Math.abs(lx)<hwv+.4)continue;const f=new THREE.Mesh(tuftGeo(8,.42+.25*hash(k,i+9),.26,i),MT(SE.snow?0xdfe8ea:i%2?0x6fa04c:0x86b45c,{side:THREE.DoubleSide}));f.position.set(lx,gy(lx,lz),lz);h.add(f)}yield;
  {let i=0;for(const [x,z,r,sy] of[[-4.3,-1.0,.85,.75],[-5.3,-.3,.5,.7],[4.4,-1.1,.9,.8],[5.4,.3,.45,.7],[.6,-3.5,1.0,.7]]){const [lx,lz]=W(x,z);roca(h,r*ESC,[0x8f8e88,0x989690,0x85847f][i%3],lx,gy(lx,lz)+r*.10,lz,k*3+i*5,{sy,musgo:.5});i++;yield}}
  for(const [x,z] of FAR){const [lx,lz]=W(x,z);tourou(h,gy,lx,lz,.95);yield}
  yield* fundeLM(h);m.castShadow=m.receiveShadow=true;g.add(m);
  g.userData.dragon={k,s,roared:false};g.updateMatrixWorld(true);yield* aligeraTodo(g);return g}
