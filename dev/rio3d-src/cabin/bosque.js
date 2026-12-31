/* bosque.js — los árboles del Río 3D en la ladera de la cabaña: mismas especies (rio/plantas.js, rio/cerezo.js), mismas paletas por estación.
   La cámara orbita siempre alrededor de la terraza, así que cada planta tiene su nivel de detalle fijo según lo lejos que esté: cerca, lejana o remota. */
import * as THREE from 'three';
import {scene} from './core.js';
import {pineGeo,pineLej,pineRem,pineMat,crownGeo,crownLej,crownRem,crownMat,troncoGeo,trunkMat,umbGeo,umbLej,umbRem,umbMat,bushGeo,bushLej,bushRem,bushMat,bambGeo,bambMat,bleafGeo,bleafMat,bladeGeo,reedMat} from '../rio/plantas.js';
import {CEREZOS,SAKM} from '../rio/cerezo.js';
import {SEAS,SAKURA} from '../season.js';
const OJO=[4,14],CERCA={pino:27,copa:38,parasol:33,mata:26,cerezo0:33,cerezo1:33},MEDIO=78;
const BAMB=['#8fc58a','#9fd194','#7bb87f','#a9d89a'],BLEAF=['#b7e08f','#a4d68a','#c4e89b','#92cc86'],JUN=['#ffffff','#f0e0b0','#e6c98a','#d6b070'];
/* color de cada especie en cada estación (los mismos valores que props.js) */
const PAL={pino:s=>s.pine,copa:s=>s.brd,parasol:s=>s.umb||['#5d7a64','#4f6b5c','#6a8a6e','#566f5d'],mata:s=>s.bush||['#6fa383','#7fb592','#5f957a','#8cc09a'],flor:s=>s.bblos,cerezo:()=>SAKURA.blos,cana:s=>s.snow?['#b9cdb4','#c7d8c0','#aac2a8','#d2e0cc']:BAMB,hoja:s=>s.snow?['#dbe8d6','#e6efe2','#cfe0c9','#eef4ea']:BLEAF,junco:s=>s.snow?['#ffffff','#f2ead8','#e9dcc0','#ddd0b8']:JUN};
let L={},mats=null;const hechas=[];
/* e: especie; k: 0..1 elige el tono; sx,sy: escala; ladeo: inclinación */
export const planta=(e,x,y,z,sx,sy,ry,k,o={})=>{(L[e]||(L[e]=[])).push([x,y,z,sx,sy,ry,k,o.ladeo||0,o.pal])};
const nivel=(e,x,z)=>{const d=Math.hypot(x-OJO[0],z-OJO[1]);return d<(CERCA[e]||30)?0:d<MEDIO?1:2};
export function siembra(par=scene){const sk=CEREZOS();mats=mats||{pino:pineMat(),copa:crownMat(),tronco:trunkMat(),parasol:umbMat(),mata:bushMat(),cana:bambMat(),hoja:bleafMat(),junco:reedMat(),cerezo:SAKM()};mats.parasol.defines.VEG_A='';
  const G={pino:[pineGeo,pineLej,pineRem()],copa:[crownGeo,crownLej,crownRem()],parasol:[umbGeo,umbLej,umbRem()],mata:[bushGeo,bushLej,bushRem()],cana:[bambGeo],hoja:[bleafGeo],junco:[bladeGeo],cerezo0:[sk[0].cerca,sk[0].lejos,sk[0].remoto],cerezo1:[sk[1].cerca,sk[1].lejos,sk[1].remoto]};
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3();
  const malla=(g,m,l,e,sombra)=>{const q=new THREE.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,sx,sy,ry,,la],i)=>{Q.setFromEuler(E.set(0,ry,la,'ZYX'));M.compose(P.set(x,y,z),Q,S.set(sx,sy,sx));q.setMatrixAt(i,M)});q.frustumCulled=false;q.castShadow=!!sombra;par.add(q);if(e)hechas.push({q,l,e});return q};
  for(const e in L){const base=e.replace(/\d$/,''),N=[[],[],[]];for(const p of L[e])N[Math.min(G[e].length-1,nivel(e,p[0],p[2]))].push(p);
    N.forEach((l,n)=>{if(!l.length)return;malla(G[e][n],mats[base],l,base,n===0&&base!=='junco');if(e==='copa'&&n<2){const t=malla(troncoGeo,mats.tronco,l,null,n===0);t.count=l.length}})}
  L={};tinta(estacion)}
let estacion=0;const _c=new THREE.Color();
export function tinta(se){estacion=se;const s=SEAS[se];for(const {q,l,e} of hechas){l.forEach((p,i)=>{const a=PAL[p[8]||e](s);q.setColorAt(i,_c.set(a[Math.min(a.length-1,(p[6]*a.length)|0)]))});q.instanceColor.needsUpdate=true}}
