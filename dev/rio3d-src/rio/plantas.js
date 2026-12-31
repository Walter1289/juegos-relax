/* plantas.js — geometría y material de cada especie (pino, copa, parasol, arbusto, junco, bambú) con sus versiones lejana (Lej) y remota (Rem).
   Sin escena: Río 3D las reparte por el terreno (props.js, terrain.js) y Cabaña 3D por su ladera (cabin/bosque.js). */
import {hoja} from '../translucidez.js';
import {toonGrad,tex,windify,trunkGeo,sprayGeo} from '../style.js';
import {Hojas,copa,conifera,conHoja} from '../follaje.js';
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash} from './util.js';
export const bladeGeo=(()=>{const gs=[];for(let i=0;i<14;i++){const a=i/14*6.28+hash(i,1),h=.8+hash(i,2)*1.7,l=.05,x=Math.cos(a)*.25*hash(i,3),z=Math.sin(a)*.25*hash(i,3),lean=(hash(i,4)-.5)*.9;
    const g=new THREE.BufferGeometry(),p=new Float32Array([-l,0,0,l,0,0,lean*.5-l*.5,h*.6,0,lean*.5+l*.5,h*.6,0,lean,h,0]);g.setAttribute('position',new THREE.BufferAttribute(p,3));
    g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();const col=new Float32Array(15);const cs=[[.28,.2,.12],[.28,.2,.12],[.62,.5,.24],[.62,.5,.24],[.92,.78,.4]];cs.forEach((c,k)=>col.set(c,k*3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.rotateY(a);g.translate(x,0,z);gs.push(g);
    if(i%4===0){/* espiga plumosa (susuki) en las briznas más altas */const e=new THREE.BufferGeometry(),w=.07,ph=.42;e.setAttribute('position',new THREE.BufferAttribute(new Float32Array([lean,h-.02,0,lean*1.12-w,h+ph*.45,0,lean*1.12+w,h+ph*.45,0,lean*1.12-w,h+ph*.45,0,lean*1.3+.06,h+ph,0,lean*1.12+w,h+ph*.45,0]),3));
      e.setIndex([0,1,2,3,4,5]);e.computeVertexNormals();const ec=new Float32Array(18);for(let q=0;q<6;q++)ec.set([1.12,1.02,.86],q*3);e.setAttribute('color',new THREE.BufferAttribute(ec,3));e.rotateY(a);e.translate(x,0,z);gs.push(e)}}return mergeGeometries(gs)})();
const PISOS=[[2.1,2.4,.7],[1.8,2.3,1.9],[1.45,2.2,3.1],[1.1,2.0,4.3],[.7,1.8,5.4]];
export const pineGeo=conifera(new Hojas(),PISOS,{m:13,filas:3,seed:3}).geo(),pineLej=conifera(new Hojas(),PISOS,{m:5,filas:1,seg:5,gor:.58,seed:3}).geo();
const BUL=[[1.9,0,4.3,0],[1.4,1.3,4.9,.5],[1.35,-1.2,4.7,-.6],[1.2,.2,5.7,.3],[1.0,-.6,5.2,1.2],[1.05,.9,4.2,-1.1],[.8,1.7,4.1,.9]];
export const crownGeo=copa(new Hojas(),BUL,{n:1150,l:.46,gor:.38,osc:.34,seed:5}).geo(),crownLej=copa(new Hojas(),BUL,{n:72,l:1.25,gor:.36,det:0,nuc:.95,osc:.74,seed:5}).geo();
const LEAFM=()=>veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.95),'hoja');
export const pineMat=()=>windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.4),'aguja'),.05),{H:7.2,amp:.2,pow:2.2});
export const crownMat=()=>windify(conHoja(LEAFM(),.09),{H:6.5,amp:.3,pow:2});
export const troncoGeo=trunkGeo(.17,.3,4.4,6,4,{bend:.16,seed:1,branches:[[2.5,1.15,4.7,.45,.085],[3,-1.05,4.5,-.55,.075]]});
export const trunkMat=()=>windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0x8a6a5c,map:tex('bark')}),{H:6.5,amp:.3,pow:2});
const umb=(n,l,det,gor,rem)=>{const H=new Hojas(),tk=rem?trunkGeo(.15,.28,4.1,3,1,{bend:.2,seed:2}):trunkGeo(.13,.26,4.3,5,det?4:2,{bend:.2,seed:2,branches:[[2.3,1.5,3.6,.55,.09],[1.9,-1.4,3.2,-.75,.085]]});{const c=tk.attributes.color;if(c)for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.2,c.getY(i)*.135,c.getZ(i)*.10)}H.capa=7;H.pieza(tk,[.2,.135,.10]);H.capa=1;copa(H,[[2.8,0,4.3,0,.27],[1.9,1.6,3.7,.6,.27],[1.7,-1.5,3.3,-.8,.27]],{n,l,gor,det,nuc:det?.7:.9,lo:.6,hi:1.12,osc:det?.3:.66,cae:.12,seed:8});return H.geo(true)};
export const umbGeo=umb(900,.36,1,.3),umbLej=umb(84,1.1,0,.34);
export const umbMat=()=>windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.55),'aguja',2.2),.05),{H:4.6,amp:.2,pow:2});
export const BUA=[[.86,0,.4,0,.84],[.6,.56,.26,.22,.84],[.52,-.48,.24,-.4,.84]],bushGeo=copa(new Hojas(),BUA,{n:520,l:.19,gor:.36,seed:9,lo:.62,hi:1.16}).geo(),bushLej=copa(new Hojas(),BUA,{n:56,l:.42,gor:.42,det:0,nuc:.95,osc:.8,seed:9}).geo();
export const bushMat=()=>windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.7),'hoja',1.5),.05),{H:1.2,amp:.07,pow:1});
export const reedMat=()=>windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),.8),{H:2.3,amp:.36,pow:1.7,fl:.012});
export const bambGeo=(()=>{const g=new THREE.CylinderGeometry(.078,.112,1,8,4,true).translate(0,.5,0),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=.72+.36*Math.min(1,y*2.2);c[i*3]=k*(1.04-.05*y);c[i*3+1]=k;c[i*3+2]=k*.92}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
const nudos=(()=>{const W=32,N=24,P=64,c=document.createElement('canvas');c.width=W;c.height=N*P;const x=c.getContext('2d');let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#dcdcdc';x.fillRect(0,0,W,c.height);
  for(let i=0;i<150;i++){const v=195+r()*60|0;x.fillStyle=`rgba(${v},${v},${v*.95|0},.35)`;x.fillRect(r()*W,r()*c.height,1,20+r()*50)}
  for(let i=0;i<N;i++){const y=i*P+P*.5+(r()-.5)*10;let g=x.createLinearGradient(0,y,0,y+18);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,y,W,18);g=x.createLinearGradient(0,y-22,0,y);g.addColorStop(0,'rgba(110,112,90,0)');g.addColorStop(1,'rgba(110,112,90,.55)');x.fillStyle=g;x.fillRect(0,y-22,W,22);x.fillStyle='#6a6b52';x.fillRect(0,y-2,W,3);x.fillStyle='#f6f6ee';x.fillRect(0,y+1,W,2)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;return t})();
export const bambMat=()=>windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,map:nudos,vertexColors:true}),{H:1,amp:.5,pow:2});
export const bleafGeo=sprayGeo(10,1).scale(1.15,1,1.15);
export const bleafMat=()=>windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),1),{H:1,amp:.5,pow:1,base:1,fl:.05});
export const umbRem=()=>umb(24,2.0,0,.36,1),crownRem=()=>copa(new Hojas(),BUL.slice(0,4),{n:26,l:2.0,gor:.40,det:0,nuc:1,osc:.80,seed:5}).geo(),
  pineRem=()=>conifera(new Hojas(),[[2.1,3.0,1.0],[1.7,3.0,2.9],[1.05,2.9,4.9]],{m:6,filas:1,seg:5,gor:.72,seed:3}).geo(),bushRem=()=>copa(new Hojas(),BUA,{n:15,l:.62,gor:.5,det:0,nuc:1,osc:.86,seed:9}).geo();
