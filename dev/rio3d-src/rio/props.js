/* Props del terreno: mallas instanciadas (árboles, nenúfares, juncos, parasoles, arbustos, bambú) y paleta del suelo. */
import {hoja} from '../translucidez.js';
import {toonGrad,tex,windify,lumpy,tierGeo,trunkGeo,sprayGeo} from '../style.js';
import {natural} from '../noise.js';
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
/* pino: pisos con falda en zigzag y punta ladeada, cada uno un poco descentrado; ya no son conos apilados perfectos */
const pineGeo=mergeGeometries([[2.1,2.4,.7],[1.8,2.3,1.9],[1.45,2.2,3.1],[1.1,2.0,4.3],[.7,1.8,5.4]].map(([r,h,y],i)=>{const g=tierGeo(r,h,11,i*1.7+.4,{hs:2,zig:.15,droop:.12}).toNonIndexed();g.rotateY(i*1.3);g.translate(Math.sin(i*2.1)*.13,y,Math.cos(i*1.7)*.13);return shadeGeo(g,[4,2],.64,1.26)}).map(g=>{g.deleteAttribute('normal');return g}));
pineGeo.computeVertexNormals();
const crownGeo=mergeGeometries([[1.9,0,4.3,0],[1.4,1.3,4.9,.5],[1.35,-1.2,4.7,-.6],[1.2,.2,5.7,.3],[1.0,-.6,5.2,1.2],[1.05,.9,4.2,-1.1],[.8,1.7,4.1,.9]].map(([r,x,y,z])=>{const g=lumpy(new THREE.IcosahedronGeometry(r,1),.2,1.9/r,x*3+z,.72);g.translate(x,y,z);g.deleteAttribute('normal');return shadeGeo(g,[3,3],.7,1.3)}));
crownGeo.computeVertexNormals();
const LEAFM=()=>veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.95),'hoja');
export const pineM=new THREE.InstancedMesh(pineGeo,windify(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.4),'aguja'),{H:7.2,amp:.2,pow:2.2,fl:.018}),MAXT);
/* copa y tronco comparten la misma curva de viento (H, amp, pow): se doblan juntos y la copa no se despega del tronco */
export const crownM=new THREE.InstancedMesh(crownGeo,windify(LEAFM(),{H:6.5,amp:.3,pow:2,fl:.035}),MAXT);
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
export const LEJ=new Map();
function lejana(m,q){if(!q){const g=m.geometry.clone();g.deleteAttribute('normal');g.deleteAttribute('uv');q=mergeVertices(g,1e-3);q.computeVertexNormals()}
  const l=new THREE.InstancedMesh(q,m.material,m.instanceMatrix.count);l.count=0;l.frustumCulled=false;LEJ.set(m,l);scene.add(l)}
/* ---- juncos dorados, árboles-parasol y macizos kársticos (estilo acuarela china) ---- */
export const swayU={value:0};
export const bladeGeo=(()=>{const gs=[];for(let i=0;i<14;i++){const a=i/14*6.28+hash(i,1),h=.8+hash(i,2)*1.7,l=.05,x=Math.cos(a)*.25*hash(i,3),z=Math.sin(a)*.25*hash(i,3),lean=(hash(i,4)-.5)*.9;
    const g=new THREE.BufferGeometry(),p=new Float32Array([-l,0,0,l,0,0,lean*.5-l*.5,h*.6,0,lean*.5+l*.5,h*.6,0,lean,h,0]);g.setAttribute('position',new THREE.BufferAttribute(p,3));
    g.setIndex([0,1,2,1,3,2,2,3,4]);g.computeVertexNormals();const col=new Float32Array(15);const cs=[[.28,.2,.12],[.28,.2,.12],[.62,.5,.24],[.62,.5,.24],[.92,.78,.4]];cs.forEach((c,k)=>col.set(c,k*3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    g.rotateY(a);g.translate(x,0,z);gs.push(g);
    if(i%4===0){/* espiga plumosa (susuki) en las briznas más altas */const e=new THREE.BufferGeometry(),w=.07,ph=.42;e.setAttribute('position',new THREE.BufferAttribute(new Float32Array([lean,h-.02,0,lean*1.12-w,h+ph*.45,0,lean*1.12+w,h+ph*.45,0,lean*1.12-w,h+ph*.45,0,lean*1.3+.06,h+ph,0,lean*1.12+w,h+ph*.45,0]),3));
      e.setIndex([0,1,2,3,4,5]);e.computeVertexNormals();const ec=new Float32Array(18);for(let q=0;q<6;q++)ec.set([1.12,1.02,.86],q*3);e.setAttribute('color',new THREE.BufferAttribute(ec,3));e.rotateY(a);e.translate(x,0,z);gs.push(e)}}return mergeGeometries(gs)})();
export const reedM=new THREE.InstancedMesh(bladeGeo,windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),.8),{H:2.3,amp:.36,pow:1.7,fl:.012}),1960);
const umbGeo=(()=>{const gs=[];const tk=trunkGeo(.13,.26,4.3,5,4,{bend:.2,seed:2,branches:[[2.3,1.5,3.6,.55,.09],[1.9,-1.4,3.2,-.75,.085]]});const tc=new Float32Array(tk.attributes.position.count*3).fill(.3);tk.setAttribute('color',new THREE.BufferAttribute(tc,3));gs.push(tk);
  [[0,4.3,0,2.8],[1.6,3.7,.6,1.9],[-1.5,3.3,-.8,1.7]].forEach(([x,y,z,r])=>{const g=lumpy(new THREE.SphereGeometry(1,9,5),.16,2.1,x+y,.6).toNonIndexed();g.scale(r,r*.3,r);g.setAttribute('aCapa',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(2),1));g.translate(x,y,z);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=.62+.4*clamp((p.getY(i)-y)/(r*.28)*.5+.5);c[i*3]=k*.9;c[i*3+1]=k;c[i*3+2]=k*.92}g.setAttribute('color',new THREE.BufferAttribute(c,3));
    g.deleteAttribute('uv');gs.push(g)});
  gs[0]=gs[0].toNonIndexed();gs[0].deleteAttribute('uv');gs[0].setAttribute('aCapa',new THREE.BufferAttribute(new Float32Array(gs[0].attributes.position.count).fill(7),1));gs.forEach(g=>g.deleteAttribute('normal'));const mg=mergeGeometries(gs);mg.computeVertexNormals();return mg})();
export const umbM=new THREE.InstancedMesh(umbGeo,windify(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.55),'musgo',2.2),{H:4.6,amp:.2,pow:2,fl:.02}),560);
[reedM,umbM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
umbM.material.defines.VEG_A='';
export const UMB=SE.umb||['#5d7a64','#4f6b5c','#6a8a6e','#566f5d'],REED=['#ffffff','#f0e0b0','#e6c98a','#d6b070'];
export const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export const cSeasG=new THREE.Color(SE.gnd);
export const PINE=SE.pine,BLOS=SE.blos,SBLOS=SAKURA.blos,SBBLOS=SAKURA.bblos;
/* arbusto: tres bultos irregulares (menos triángulos que la cúpula lisa de antes), más oscuros por abajo */
const bushGeo=(()=>{const g=mergeGeometries([[.86,0,.4,0,1],[.6,.56,.26,.22,2],[.52,-.48,.24,-.4,3]].map(([r,x,y,z,sd])=>lumpy(new THREE.IcosahedronGeometry(r,1),.2,1.8/r,sd*2.7,.7).scale(1,.84,1).translate(x,y,z))).toNonIndexed();
  const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=.7+.36*clamp((p.getY(i)+.2)/1.2);c[i*3]=c[i*3+1]=c[i*3+2]=k}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g})();
export const bushM=new THREE.InstancedMesh(bushGeo,windify(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.7),'hoja',1.5),{H:1.2,amp:.07,pow:1,fl:.03}),2380);bushM.frustumCulled=false;scene.add(bushM);
export const BUSH=SE.bush||['#6fa383','#7fb592','#5f957a','#8cc09a'],BBLOS=SE.bblos;
const bambGeo=(()=>{const g=new THREE.CylinderGeometry(.11,.15,1,5,8,true).translate(0,.5,0).toNonIndexed();const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=(Math.round(y*8)%3===0)?.68:1;c[i*3]=k;c[i*3+1]=k;c[i*3+2]=k*.95}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');g.computeVertexNormals();return g})();
export const bambM=new THREE.InstancedMesh(bambGeo,windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),{H:1,amp:.5,pow:2}),2800);
export const bleafM=new THREE.InstancedMesh(sprayGeo(10,1).scale(1.15,1,1.15),windify(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true,side:THREE.DoubleSide}),1),{H:1,amp:.5,pow:1,base:1,fl:.05}),2800);
[bambM,bleafM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
[pineM,crownM,umbM,bushM].forEach(m=>lejana(m));
/* juncos: a lo lejos, media mata con las briznas algo más anchas */
{const g=bladeGeo,ix=Array.from(g.index.array).slice(0,72),nv=Math.max(...ix)+1,q=new THREE.BufferGeometry();for(const a of['position','normal','color'])q.setAttribute(a,new THREE.BufferAttribute(g.attributes[a].array.slice(0,nv*3),3));q.setIndex(ix);q.scale(1.35,1,1.35);lejana(reedM,q)}
export const BAMB=['#8fc58a','#9fd194','#7bb87f','#a9d89a'],BLEAF=['#b7e08f','#a4d68a','#c4e89b','#92cc86'],BRD=SE.brd;export const cBam=new THREE.Color('#9ccf8a');
