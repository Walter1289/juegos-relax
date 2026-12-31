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
import {COMUN} from './lm-data.js';
import {bladeGeo,pineGeo,pineLej,pineRem,pineMat,crownGeo,crownLej,crownRem,crownMat,troncoGeo,trunkMat,umbGeo,umbLej,umbRem,umbMat,bushGeo,bushLej,bushRem,bushMat,reedMat,bambGeo,bambMat,bleafGeo,bleafMat} from './plantas.js';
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
export const pineM=new THREE.InstancedMesh(pineGeo,pineMat(),MAXT);
/* copa y tronco comparten la misma curva de viento (H, amp, pow): se doblan juntos y la copa no se despega del tronco */
export const crownM=new THREE.InstancedMesh(crownGeo,crownMat(),MAXT);
export const trunkM=new THREE.InstancedMesh(troncoGeo,trunkMat(),MAXT);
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
export {bladeGeo} from './plantas.js';
export const swayU={value:0};
export const reedM=new THREE.InstancedMesh(bladeGeo,reedMat(),1960);
export const umbM=new THREE.InstancedMesh(umbGeo,umbMat(),560);
[reedM,umbM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
umbM.material.defines.VEG_A='';
export const UMB=SE.umb||['#5d7a64','#4f6b5c','#6a8a6e','#566f5d'],REED=['#ffffff','#f0e0b0','#e6c98a','#d6b070'];
export const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export const cSeasG=new THREE.Color(SE.gnd);
export const PINE=SE.pine,BLOS=SE.blos,SBLOS=SAKURA.blos,SBBLOS=SAKURA.bblos;
export const bushM=new THREE.InstancedMesh(bushGeo,bushMat(),2380);bushM.frustumCulled=false;scene.add(bushM);
export const BUSH=SE.bush||['#6fa383','#7fb592','#5f957a','#8cc09a'],BBLOS=SE.bblos;
/* caña: redonda (normales suaves), con nudos, polvillo blanco bajo cada nudo y vetas en una textura; antes eran prismas de cinco caras */
export const bambM=new THREE.InstancedMesh(bambGeo,bambMat(),2800);
export const bleafM=new THREE.InstancedMesh(bleafGeo,bleafMat(),2800);
[bambM,bleafM].forEach(o=>{o.frustumCulled=false;scene.add(o)});
[[bambM,(()=>{const g=new THREE.CylinderGeometry(.078,.112,1,4,2,true).translate(0,.5,0),n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(.96),3));return g})()],[pineM,pineLej],[crownM,crownLej],[umbM,umbLej],[bushM,bushLej]].forEach(a=>lejana(...a));remota(umbM,umbRem());remota(crownM,crownRem());remota(pineM,pineRem());remota(bushM,bushRem());
/* cerezos: dos árboles crecidos por colonización del espacio, tronco y flor en una sola malla */
export const sakM=CEREZOS().map(g=>{const m=new THREE.InstancedMesh(g.cerca,SAKM(),620);m.frustumCulled=false;scene.add(m);lejana(m,g.lejos);remota(m,g.remoto);return m});
/* juncos: a lo lejos, media mata con las briznas algo más anchas */
{const g=bladeGeo,ix=Array.from(g.index.array).slice(0,72),nv=Math.max(...ix)+1,q=new THREE.BufferGeometry();for(const a of['position','normal','color'])q.setAttribute(a,new THREE.BufferAttribute(g.attributes[a].array.slice(0,nv*3),3));q.setIndex(ix);q.scale(1.35,1,1.35);lejana(reedM,q)}
export const BAMB=['#8fc58a','#9fd194','#7bb87f','#a9d89a'],BLEAF=['#b7e08f','#a4d68a','#c4e89b','#92cc86'],BRD=SE.brd;export const cBam=new THREE.Color('#9ccf8a');

COMUN.add(reedM.material);
