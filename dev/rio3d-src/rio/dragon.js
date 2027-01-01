/* dragon.js — la piedra del dragón: un monolito a la orilla con un dragón en relieve que sube entre nubes, unos 200–360 m antes del castillo.
   Está quieto, como cualquier estatua. Es una sola talla (esculpido/ryu.mjs, pieza 'ryu'), rocas con musgo al pie y dos faroles de piedra.
   De noche la luz de los faroles va calculada por vértice (aLuz) y sube con el resto de faroles: no añade luces a la escena. */
import * as THREE from 'three';
import {talla} from '../escultura.js';
import {toonGrad} from '../style.js';
import {hash} from './util.js';
import {H,cx,hw,tanAng,dragonS,SE} from './world.js';
import {roca} from './rocas.js';
import {tourou,fundeLM,aligeraTodo} from './lm-parts.js';
export const dragonLuz={value:0};
let _m=null;const mat=()=>{if(_m)return _m;const m=_m=new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true});m.color.multiplyScalar(1.22);m.defines=Object.assign({},m.defines,{RUG:''});m.userData.comp=m.userData.fijo=true;
  m.onBeforeCompile=sh=>{sh.uniforms.uLuzD=dragonLuz;sh.vertexShader='attribute float aLuz;varying float vLuzD;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLuzD=aLuz;');
    sh.fragmentShader='varying float vLuzD;uniform float uLuzD;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.34)*(vLuzD*uLuzD);')};m.customProgramCacheKey=()=>'dragonPiedra';return m};
const ESC=1.08,GIRO=.95,FAR=[[-4.1,3.1],[3.5,3.5]];   /* faroles: en el marco de la piedra, delante y a los lados */
export function* buildDragon(k){
  const s=dragonS(k),a=tanAng(s),side=hash(k,9)>.5?1:-1,hwv=hw(s),g=new THREE.Group();g.position.set(cx(s),0,-s);g.rotation.y=-a;
  const gy=(lx,lz)=>{const th=-a;return H(cx(s)+lx*Math.cos(th)+lz*Math.sin(th),s-(-lx*Math.sin(th)+lz*Math.cos(th)))};
  const X0=side*(hwv+5.6),ry=-side*GIRO,cr=Math.cos(ry),sr=Math.sin(ry),W=(x,z)=>[X0+(x*cr+z*sr)*ESC,(-x*sr+z*cr)*ESC];
  /* se hunde hasta el punto más bajo del suelo que pisa: ninguna esquina queda en el aire */
  let y0=9;for(const [x,z] of[[-3.6,1.2],[3.6,1.2],[0,1.3],[-3,-1],[3,-1],[0,0]])y0=Math.min(y0,gy(...W(x,z)));y0-=.12;yield;
  const q=talla('ryu').clone(),p=q.attributes.position,n=q.attributes.normal,L=new Float32Array(p.count),F=FAR.map(([x,z])=>{const [lx,lz]=W(x,z);return[x,(gy(lx,lz)+1.9-y0)/ESC,z]});yield;
  for(let i=0;i<p.count;i++){let l=0;for(const [x,y,z] of F){const dx=x-p.getX(i),dy=y-p.getY(i),dz=z-p.getZ(i),d=Math.hypot(dx,dy,dz),c=(n.getX(i)*dx+n.getY(i)*dy+n.getZ(i)*dz)/d;l+=Math.max(0,c*.85+.15)*8/(3+d*d)}L[i]=Math.min(.95,l);if(i%4000===3999)yield}
  if(SE.snow){const c=q.attributes.color;for(let i=0;i<c.count;i++){const t=Math.min(1,Math.max(0,(n.getY(i)-.45)/.3));if(t>0)c.setXYZ(i,c.getX(i)+(.72-c.getX(i))*t,c.getY(i)+(.76-c.getY(i))*t,c.getZ(i)+(.80-c.getZ(i))*t)}yield}
  q.setAttribute('aLuz',new THREE.BufferAttribute(L,1));
  const m=new THREE.Mesh(q,mat());m.position.set(X0,y0,0);m.rotation.y=ry;m.scale.setScalar(ESC);m.userData.noMerge=m.userData.sinPatina=true;yield;
  /* al pie: peñascos medio enterrados que cosen la piedra con la orilla */
  const h=new THREE.Group();g.add(h);let i=0;for(const [x,z,r,sy] of[[-3.9,.9,.95,.8],[-2.3,2.0,.55,.7],[.2,1.75,.7,.55],[2.1,2.0,.5,.7],[4.1,.5,.85,.8],[-.9,2.9,.30,.7],[1.2,-1.9,1.2,.8]]){const [lx,lz]=W(x,z);roca(h,r*ESC,[0x8f8e88,0x989690,0x85847f][i%3],lx,gy(lx,lz)+r*.10,lz,k*3+i*5,{sy,musgo:.5});i++;yield}
  for(const [x,z] of FAR){const [lx,lz]=W(x,z);tourou(h,gy,lx,lz,.82);yield}
  yield* fundeLM(h);m.castShadow=m.receiveShadow=true;g.add(m);
  g.userData.dragon={k,s,roared:false};g.updateMatrixWorld(true);yield* aligeraTodo(g);return g}
