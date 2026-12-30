/* Props del terreno: mallas instanciadas (árboles, nenúfares, juncos, parasoles, arbustos, bambú) y paleta del suelo. */
import {hoja} from '../translucidez.js';
import {toonGrad,tex,windify,lumpy,tierGeo,trunkGeo,sprayGeo} from '../style.js';
import {natural} from '../noise.js';
import {Hojas,copa,conifera,conHoja} from '../follaje.js';
import {CEREZOS,SAKM} from './cerezo.js';
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash,clamp} from './util.js';
import {COLS,ROWS,SE} from './world.js';
import {SAKURA} from '../season.js';
import {scene} from './core.js';
/* ---------- terreno por ventana, siempre alineado a una malla fija ---------- */
export const tPos=new Float32Array(COLS*ROWS*3),tCol=new Float32Array(COLS*ROWS*3);
export const tGeo=new THREE.BufferGeometry();
tGeo.setAttribute('position',new THREE.BufferAttribute(tPos,3));tGeo.setAttribute('color',new THREE.BufferAttribute(tCol,3));export const tSue=new Float32Array(COLS*ROWS);tGeo.setAttribute('aSue',new THREE.BufferAttribute(tSue,1));
{const idx=new Uint16Array((COLS-1)*(ROWS-1)*6);let k=0;
 for(let j=0;j<ROWS-1;j++)for(let i=0;i<COLS-1;i++){const a=j*COLS+i,b=a+1,c=a+COLS,d=c+1;idx.set([a,b,c,b,d,c],k);k+=6}
 tGeo.setIndex(new THREE.BufferAttribute(idx,1))}
export const terrain=new THREE.Mesh(tGeo,natural(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),{amp:.42,bump:.75,nieve:SE.snow?1:0}));terrain.frustumCulled=false;terrain.receiveShadow=true;scene.add(terrain);
export const cSand=new THREE.Color('#eadcb9'),cG1=new THREE.Color('#b6dca3'),cG2=new THREE.Color('#8fc79b'),cHi=new THREE.Color('#bdd6c8'),cTop=new THREE.Color('#d3cce9'),cBed=new THREE.Color('#c8d6c0'),cGold=new THREE.Color('#d9b45f'),cGold2=new THREE.Color('#c8964a'),cPetal=new THREE.Color('#f6c9d8'),cGravel=new THREE.Color('#d9d2bf'),tmp=new THREE.Color();
/* árboles, nenúfares y flores: instancias reconstruidas junto con el terreno */
export const MAXT=2660;
function shadeGeo(g,uvs,lo,hi){g=g.index?g.toNonIndexed():g;const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*uvs[0],uv.getY(i)*uvs[1]);
  g.computeBoundingBox();const y0=g.boundingBox.min.y,y1=g.boundingBox.max.y,p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const k=lo+(hi-lo)*((p.getY(i)-y0)/(y1-y0||1));c[i*3]=c[i*3+1]=c[i*3+2]=k}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
/* pino, copa, parasol y arbusto: núcleo oscuro y hojas sueltas (follaje.js). Cada uno con su versión lejana: menos hojas y más grandes */
const PISOS=[[2.1,2.4,.7],[1.8,2.3,1.9],[1.45,2.2,3.1],[1.1,2.0,4.3],[.7,1.8,5.4]];
const pineGeo=conifera(new Hojas(),PISOS,{m:13,filas:3,seed:3}).geo(),pineLej=conifera(new Hojas(),PISOS,{m:5,filas:1,seg:5,gor:.58,seed:3}).geo();
const BUL=[[1.9,0,4.3,0],[1.4,1.3,4.9,.5],[1.35,-1.2,4.7,-.6],[1.2,.2,5.7,.3],[1.0,-.6,5.2,1.2],[1.05,.9,4.2,-1.1],[.8,1.7,4.1,.9]];
const crownGeo=copa(new Hojas(),BUL,{n:1150,l:.46,gor:.38,osc:.34,seed:5}).geo(),crownLej=copa(new Hojas(),BUL,{n:72,l:1.25,gor:.36,det:0,nuc:.95,osc:.74,seed:5}).geo();
const LEAFM=()=>veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.95),'hoja');
export const pineM=new THREE.InstancedMesh(pineGeo,windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.4),'aguja'),.05),{H:7.2,amp:.2,pow:2.2}),MAXT);
/* copa y tronco comparten la misma curva de viento (H, amp, pow): se doblan juntos y la copa no se despega del tronco */
export const crownM=new THREE.InstancedMesh(crownGeo,windify(conHoja(LEAFM(),.09),{H:6.5,amp:.3,pow:2}),MAXT);
export const trunkM=new THREE.InstancedMesh(trunkGeo(.17,.3,4.4,6,4,{bend:.16,seed:1,branches:[[2.5,1.15,4.7,.45,.085],[3,-1.05,4.5,-.55,.075]]}),windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0x8a6a5c,map:tex('bark')}),{H:6.5,amp:.3,pow:2}),MAXT);
/* nenúfar: hoja redonda con su muesca y nervios, de 0,5 a 1,2 m (antes un disco liso de hasta 2,2 m); loto: flor de dos coronas de pétalos con centro dorado */
const padGeo=(()=>{const g=new THREE.CircleGeometry(.38,15,.28,Math.PI*2-.56).rotateX(-Math.PI/2),n=g.attributes.position.count,c=new Float32Array(n*3);
  for(let i=0;i<n;i++){const k=i===0?1.1:(i%2?.94:.8);c[i*3]=k;c[i*3+1]=k;c[i*3+2]=k*.97}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
const lotGeo=(()=>{const gs=[],petal=(a,tilt,r,len,w)=>{const g=new THREE.ConeGeometry(w,len,4,1).toNonIndexed();g.scale(1,1,.38);g.translate(0,len/2,0);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=.8+.34*p.getY(i)/len;c[i*3]=k;c[i*3+1]=k;c[i*3+2]=k}g.setAttribute('color',new THREE.BufferAttribute(c,3));
    g.rotateX(tilt);g.translate(0,.03,r);g.rotateY(a);g.deleteAttribute('uv');return g};
  for(let i=0;i<7;i++)gs.push(petal(i/7*6.283,1.02,.035,.2,.07));
  for(let i=0;i<5;i++)gs.push(petal(i/5*6.283+.5,.5,.02,.17,.055));
  const ce=new THREE.IcosahedronGeometry(.05,0);ce.translate(0,.07,0);const cc=new Float32Array(ce.attributes.position.count*3);for(let i=0;i<cc.length;i+=3){cc[i]=1.1;cc[i+1]=.86;cc[i+2]=.34}ce.setAttribute('color',new THREE.BufferAttribute(cc,3));ce.deleteAttribute('uv');gs.push(ce);
  const g=mergeGeometries(gs);g.computeVertexNormals();return g})();
const OLA=m=>{m.defines=Object.assign({},m.defines,{OLA:''});return m};
export const padM=new THREE.InstancedMesh(padGeo,OLA(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true})),700);
export const lotM=new THREE.InstancedMesh(lotGeo,OLA(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),1)),224);
[pineM,crownM,trunkM,padM,lotM].forEach(m=>{m.frustumCulled=false;scene.add(m)});
/* versión lejana de las plantas grandes: misma silueta y mismo material, con los vértices soldados (unas cinco veces menos trabajo de vértices) y normales suaves.
   cullInstances reparte cada planta en una u otra según la distancia */
export const LEJ=new Map(),LEJ2=new Map();   /* LEJ2: a más de 80 m, solo la silueta y el color */
function lejana(m,q){if(!q){const g=m.geometry.clone();g.deleteAttribute('normal');g.deleteAttribute('uv');q=mergeVertices(g,1e-3);q.computeVertexNormals()}
  const l=new THREE.InstancedMesh(q,m.material,m.instanceMatrix.count);l.count=0;l.frustumCulled=false;LEJ.set(m,l);scene.add(l)}
function remota(m,q){const l=new THREE.InstancedMesh(q,m.material,m.instanceMatrix.count);l.count=0;l.frustumCulled=false;LEJ2.set(m,l);scene.add(l)}
/* ---- juncos dorados, árboles-parasol y macizos kársticos (estilo acuarela china) ---- */
export const swayU={value:0};
export const bladeGeo=(()=>{const gs=[];for(let i=0;i<14;i++){const a=i/14*6.28+hash(i,1),h=.8+hash(i,2)*1.7,l=.05,x=Math.cos(a)*.25*hash(i,3),z=Math.sin(a)*.25*hash(i,3),lean=(hash(i,4)-.5)*.9;
    const g=new THREE.BufferGeometry(),p=new Float32Array([-l,0,0,l,0,0,lean*.5-l*.5,h*.6,0,lean*.5+l*.5,h*.6,0,lean,h,0]);g.setAttribute('position',new THREE.BufferAttribute(p,3));
    g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();const col=new Float32Array(15);const cs=[[.28,.2,.12],[.28,.2,.12],[.62,.5,.24],[.62,.5,.24],[.92,.78,.4]];cs.forEach((c,k)=>col.set(c,k*3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.rotateY(a);g.translate(x,0,z);gs.push(g);
    if(i%4===0){/* espiga plumosa (susuki) en las briznas más altas */const e=new THREE.BufferGeometry(),w=.07,ph=.42;e.setAttribute('position',new THREE.BufferAttribute(new Float32Array([lean,h-.02,0,lean*1.12-w,h+ph*.45,0,lean*1.12+w,h+ph*.45,0,lean*1.12-w,h+ph*.45,0,lean*1.3+.06,h+ph,0,lean*1.12+w,h+ph*.45,0]),3));
      e.setIndex([0,1,2,3,4,5]);e.computeVertexNormals();const ec=new Float32Array(18);for(let q=0;q<6;q++)ec.set([1.12,1.02,.86],q*3);e.setAttribute('color',new THREE.BufferAttribute(ec,3));e.rotateY(a);e.translate(x,0,z);gs.push(e)}}return mergeGeometries(gs)})();
export const reedM=new THREE.InstancedMesh(bladeGeo,windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),.8),{H:2.3,amp:.36,pow:1.7,fl:.012}),1960);
const umb=(n,l,det,gor,rem)=>{const H=new Hojas(),tk=rem?trunkGeo(.15,.28,4.1,3,1,{bend:.2,seed:2}):trunkGeo(.13,.26,4.3,5,det?4:2,{bend:.2,seed:2,branches:[[2.3,1.5,3.6,.55,.09],[1.9,-1.4,3.2,-.75,.085]]});{const c=tk.attributes.color;if(c)for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.2,c.getY(i)*.135,c.getZ(i)*.10)}H.capa=7;H.pieza(tk,[.2,.135,.10]);H.capa=1;copa(H,[[2.8,0,4.3,0,.27],[1.9,1.6,3.7,.6,.27],[1.7,-1.5,3.3,-.8,.27]],{n,l,gor,det,nuc:det?.7:.9,lo:.6,hi:1.12,osc:det?.3:.66,cae:.12,seed:8});return H.geo(true)};
const umbGeo=umb(900,.36,1,.3),umbLej=umb(84,1.1,0,.34);
export const umbM=new THREE.InstancedMesh(umbGeo,windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.55),'aguja',2.2),.05),{H:4.6,amp:.2,pow:2}),560);
[reedM,umbM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
umbM.material.defines.VEG_A='';
export const UMB=SE.umb||['#5d7a64','#4f6b5c','#6a8a6e','#566f5d'],REED=['#ffffff','#f0e0b0','#e6c98a','#d6b070'];
export const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export const cSeasG=new THREE.Color(SE.gnd);
export const PINE=SE.pine,BLOS=SE.blos,SBLOS=SAKURA.blos,SBBLOS=SAKURA.bblos;
const BUA=[[.86,0,.4,0,.84],[.6,.56,.26,.22,.84],[.52,-.48,.24,-.4,.84]],bushGeo=copa(new Hojas(),BUA,{n:520,l:.19,gor:.36,seed:9,lo:.62,hi:1.16}).geo(),bushLej=copa(new Hojas(),BUA,{n:56,l:.42,gor:.42,det:0,nuc:.95,osc:.8,seed:9}).geo();
export const bushM=new THREE.InstancedMesh(bushGeo,windify(conHoja(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.7),'hoja',1.5),.05),{H:1.2,amp:.07,pow:1}),2380);bushM.frustumCulled=false;scene.add(bushM);
export const BUSH=SE.bush||['#6fa383','#7fb592','#5f957a','#8cc09a'],BBLOS=SE.bblos;
/* caña: redonda (normales suaves), con nudos, polvillo blanco bajo cada nudo y vetas en una textura; antes eran prismas de cinco caras */
const bambGeo=(()=>{const g=new THREE.CylinderGeometry(.078,.112,1,8,4,true).translate(0,.5,0),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=.72+.36*Math.min(1,y*2.2);c[i*3]=k*(1.04-.05*y);c[i*3+1]=k;c[i*3+2]=k*.92}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
const nudos=(()=>{const W=32,N=24,P=64,c=document.createElement('canvas');c.width=W;c.height=N*P;const x=c.getContext('2d');let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='#dcdcdc';x.fillRect(0,0,W,c.height);
  for(let i=0;i<150;i++){const v=195+r()*60|0;x.fillStyle=`rgba(${v},${v},${v*.95|0},.35)`;x.fillRect(r()*W,r()*c.height,1,20+r()*50)}
  for(let i=0;i<N;i++){const y=i*P+P*.5+(r()-.5)*10;let g=x.createLinearGradient(0,y,0,y+18);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,y,W,18);g=x.createLinearGradient(0,y-22,0,y);g.addColorStop(0,'rgba(110,112,90,0)');g.addColorStop(1,'rgba(110,112,90,.55)');x.fillStyle=g;x.fillRect(0,y-22,W,22);x.fillStyle='#6a6b52';x.fillRect(0,y-2,W,3);x.fillStyle='#f6f6ee';x.fillRect(0,y+1,W,2)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;return t})();
export const bambM=new THREE.InstancedMesh(bambGeo,windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,map:nudos,vertexColors:true}),{H:1,amp:.5,pow:2}),2800);
export const bleafM=new THREE.InstancedMesh(sprayGeo(10,1).scale(1.15,1,1.15),windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),1),{H:1,amp:.5,pow:1,base:1,fl:.05}),2800);
[bambM,bleafM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
[[bambM,(()=>{const g=new THREE.CylinderGeometry(.078,.112,1,4,2,true).translate(0,.5,0),n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(.96),3));return g})()],[pineM,pineLej],[crownM,crownLej],[umbM,umbLej],[bushM,bushLej]].forEach(a=>lejana(...a));remota(umbM,umb(24,2.0,0,.36,1));remota(crownM,copa(new Hojas(),BUL.slice(0,4),{n:26,l:2.0,gor:.40,det:0,nuc:1,osc:.80,seed:5}).geo());remota(pineM,conifera(new Hojas(),[[2.1,3.0,1.0],[1.7,3.0,2.9],[1.05,2.9,4.9]],{m:6,filas:1,seg:5,gor:.72,seed:3}).geo());remota(bushM,copa(new Hojas(),BUA,{n:15,l:.62,gor:.5,det:0,nuc:1,osc:.86,seed:9}).geo());
/* cerezos: dos árboles crecidos por colonización del espacio, tronco y flor en una sola malla */
export const sakM=CEREZOS().map(g=>{const m=new THREE.InstancedMesh(g.cerca,SAKM(),620);m.frustumCulled=false;scene.add(m);lejana(m,g.lejos);remota(m,g.remoto);return m});
/* juncos: a lo lejos, media mata con las briznas algo más anchas */
{const g=bladeGeo,ix=Array.from(g.index.array).slice(0,72),nv=Math.max(...ix)+1,q=new THREE.BufferGeometry();for(const a of['position','normal','color'])q.setAttribute(a,new THREE.BufferAttribute(g.attributes[a].array.slice(0,nv*3),3));q.setIndex(ix);q.scale(1.35,1,1.35);lejana(reedM,q)}
export const BAMB=['#8fc58a','#9fd194','#7bb87f','#a9d89a'],BLEAF=['#b7e08f','#a4d68a','#c4e89b','#92cc86'],BRD=SE.brd;export const cBam=new THREE.Color('#9ccf8a');
