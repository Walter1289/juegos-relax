/* smooth.js — formas más orgánicas con el mismo código: cajas con aristas biseladas, cilindros/conos/esferas con más lados.
   Las geometrías se guardan en caché por medidas, así que repetir una pieza no cuesta nada extra. */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const up=n=>n>=5&&n<12?12:n;            // 4 se queda (pirámides y tejados); 5–11 lados pasan a 12
export class CylinderGeometry extends T.CylinderGeometry{constructor(rt,rb,h,rs=8,...r){super(rt,rb,h,up(rs),...r)}}
export class ConeGeometry extends T.ConeGeometry{constructor(r,h,rs=8,...q){super(r,h,up(rs),...q)}}
export class SphereGeometry extends T.SphereGeometry{constructor(r,ws=32,hs=16,...q){super(r,ws<12?12:ws,hs<8?8:hs,...q)}}
const cache=new Map();
/** caja con aristas redondeadas; las muy finas (<4,5 cm) quedan como caja normal. Mismo orden de caras que BoxGeometry */
export function BoxGeometry(w,h,d,ws,hs,ds){
  if(ws!==undefined||hs!==undefined||ds!==undefined)return new T.BoxGeometry(w,h,d,ws,hs,ds);
  const m=Math.min(w,h,d);if(m<.045)return new T.BoxGeometry(w,h,d);
  const r=Math.min(.05,m*.28),seg=m>.3?2:1,k=[w,h,d,r,seg].map(v=>v.toFixed(3)).join('|');
  let g=cache.get(k);if(!g){g=new RoundedBoxGeometry(w,h,d,seg,r);cache.set(k,g)}
  return g.clone()}
/** escala la textura por cara como style.boxUV, pero para la caja redondeada (sin índice: cada cara ocupa un sexto) */
export function roundUV(g,w,h,d,dens){const uv=g.attributes.uv,n=uv.count/6,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  if(!g.index&&n>4)for(let f=0;f<6;f++)for(let i=0;i<n;i++){const k=f*n+i;uv.setXY(k,uv.getX(k)*dims[f][0]*dens,uv.getY(k)*dims[f][1]*dens)}
  uv.needsUpdate=true}
