/* mats.js — materiales con caché (clasificados por tipo de textura) y helper box() */
import * as THREE from 'three';
import {acabado} from '../relieve.js';
import {veg} from '../pbr.js';
import {hoja} from '../translucidez.js';
import {toon,boxUV,DENS,windify} from '../style.js';
import {BoxGeometry,roundUV} from '../smooth.js';
const mc=new Map();
const KIND=new Map();
const kindFor=(list,k)=>list.forEach(c=>KIND.set(c.toLowerCase(),k));
kindFor(['#dcae92','#c89479','#d4a98c','#c49a7d','#d2a58a'],'wood');
kindFor(['#b0806a','#d9b995','#a1918c','#dcbc98','#d4b290','#e0c19e','#a8978c','#9d8c82','#b0a095','#ecc9ae','#f1d3bb','#e0c2a2','#b3a398','#8f6f66','#9a7a70','#8e7f7a','#f2d6c0','#e7c9ae'],'wood');
kindFor(['#a9a4c6','#8f8ab0','#aaa5c8','#9a95bb','#b4afd2','#8e89b0'],'hewn');
kindFor(['#e7a293','#9b8b88'],'kawara');
/* maderas oscuras de muebles y herrajes, y la estera: como en las casas del río */
kindFor(['#4b342a','#6b4a36','#3b2a24','#5a3d2e','#7a4a34','#5a3524','#8e5a3a','#573d31','#6a4a38','#7b5742'],'wood');kindFor(['#d2c58e','#56633f'],'straw');
kindFor(['#9fb9a0'],'grass');
/* paleta del antiguo Japón: hinoki cálido, vigas oscuras, tejas pizarra, laca bermellón y piedra gris (se aplica a todo el color antiguo de la cabaña) */
const JP={'#dcae92':'#a87f5e','#c89479':'#93704f','#d4a98c':'#9a7355','#c49a7d':'#8a664b','#d2a58a':'#93704f',
 '#b0806a':'#43302a','#8f6f66':'#43302a','#9a7a70':'#6a4a38','#d9b995':'#a87f5e','#dcbc98':'#a87f5e','#d4b290':'#9a7355','#e0c19e':'#b08a66','#e0c2a2':'#93704f',
 '#ecc9ae':'#8e3d2e','#f1d3bb':'#a14a38','#e7c9ae':'#d9bf92','#f2d6c0':'#e6d3ae','#f6c3b4':'#707c96','#e7a293':'#4a5262','#9b8b88':'#3e4659',
 '#a9a4c6':'#aaa59d','#8f8ab0':'#8c877f','#aaa5c8':'#b1aca3','#9a95bb':'#9b968d','#b4afd2':'#bdb8ae','#8e89b0':'#837e76',
 '#e6a091':'#2f4a74','#7fc3bd':'#9a6a3c','#d9a9cb':'#6a7f58','#a6cf92':'#c9a14a','#a1918c':'#8d7f74'};
/* copas sueltas del jardín: arces, cerezos y hojas de bambú, por color exacto */
const HOJAS=new Set(['#d9573a','#e8793a','#c9432f','#f3bccb','#eea9bd','#f8d0da','#e99fb4','#a6c47a']);
export const mat=(c,o)=>{const k=c+(o?JSON.stringify(o):'');if(!mc.has(k))mc.set(k,acabado(toon(JP[String(c).toLowerCase()]||c,KIND.get(String(c).toLowerCase()),Object.assign({},o||{})),JP[String(c).toLowerCase()]||c));if(HOJAS.has(String(c).toLowerCase())&&!mc.get(k).defines?.TRANSL)hoja(mc.get(k));return mc.get(k)};
/* la veta corre a lo largo del lado más largo de cada cara, y cada pieza empieza en otro punto del dibujo (como grainUV del río) */
function veta(g,w,h,d,dens,sh){const uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]],n=uv.count/6;for(let f=0;f<6;f++){const [a,b]=D[f],sw=b>a;for(let i=0;i<n;i++){const k=f*n+i,u=uv.getX(k)*a*dens,v=uv.getY(k)*b*dens;uv.setXY(k,(sw?v:u)+sh,(sw?u:v)+sh*1.7)}}uv.needsUpdate=true}
export function box(w,h,d,c,x,y,z,p,o){const mt=typeof c==='string'?mat(c,o):c;const g=BoxGeometry(w,h,d);const kd=mt.userData&&mt.userData.kind;if(kd){if(kd==='wood')veta(g,w,h,d,DENS.wood,Math.abs(Math.sin(x*12.9+z*7.3+y)*9.7)%1);else if(g.index)boxUV(g,w,h,d,DENS[kd]);else roundUV(g,w,h,d,DENS[kd])}const m=new THREE.Mesh(g,mt);m.position.set(x,y,z);if(p)p.add(m);return m}

/* material blanco (el color lo pone cada instancia) con viento y, si se pide, textura pintada: para el bosque y las matas */
const blanco=()=>{const m=toon('#ffffff');m.userData.propio=1;return m};
export const windMat=(w,kind)=>windify(kind==='leaf'?veg(hoja(blanco(),.8),'hoja'):kind==='needle'?veg(hoja(blanco(),.35),'aguja'):toon('#ffffff',kind),w);

/* cilindro (pilares, troncos, macetas) con la textura a escala real, como box() */
export function cyl(rt,rb,h,c,x,y,z,p,seg){const mt=typeof c==='string'?mat(c):c,g=new THREE.CylinderGeometry(rt,rb,h,seg&&seg>=12?seg:Math.max(seg||10,12)),kd=mt.userData&&mt.userData.kind;
  if(kd){const uv=g.attributes.uv,ku=Math.max(1,Math.round(6.283*Math.max(rt,rb)*DENS[kd])),n=(g.parameters.radialSegments)+1;for(let i=0;i<n*2;i++)uv.setXY(i,uv.getX(i)*ku,uv.getY(i)*h*DENS[kd])}
  const m=new THREE.Mesh(g,mt);m.position.set(x,y,z);if(p)p.add(m);return m}
