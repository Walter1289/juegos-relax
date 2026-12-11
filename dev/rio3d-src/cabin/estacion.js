/* estacion.js — paisaje de la Cabaña 3D según la estación (se aplica en vivo al cambiar de estación).
   Cada pieza registrada guarda su color original y se mezcla hacia el tinte de la estación: otoño cálido, invierno nevado. */
import * as THREE from 'three';
import {seasonNow} from '../story.js';
const reg=[],c1=new THREE.Color(),c2=new THREE.Color();let cur=-1;
// tinte por tipo y estación [primavera, verano, otoño, invierno]: [color, fuerza]
const T={veg:[null,null,['#d98a3f',.4],['#f1f5f8',.78]],rock:[null,null,null,['#f1f5f9',.45]],ground:[null,['#9ccf7a',.12],['#c9a060',.38],['#f4f8fc',.93]]};
/* atributo de color (instanceColor o color de la malla); w = pesos por vértice opcionales (camino y orilla se cubren menos) */
export const regAttr=(attr,kind,w)=>{if(attr)reg.push({attr,kind,w,base:null})};
export const regMat=(m,kind)=>{reg.push({m,kind,base:m.color.clone()})};
export const isSnow=()=>cur===3;
export function estacionStep(){
  const se=seasonNow();if(se===cur)return false;cur=se;
  for(const e of reg){const tt=T[e.kind][se];
    if(e.m){e.m.color.copy(e.base);if(tt)e.m.color.lerp(c2.set(tt[0]),tt[1]);continue}
    const a=e.attr.array;if(!e.base)e.base=a.slice();
    if(!tt){a.set(e.base)}else{c2.set(tt[0]);const k=tt[1],n=a.length/3;
      for(let i=0;i<n;i++){const kk=k*(e.w?e.w[i]:1);const o=i*3;a[o]=e.base[o]+(c2.r-e.base[o])*kk;a[o+1]=e.base[o+1]+(c2.g-e.base[o+1])*kk;a[o+2]=e.base[o+2]+(c2.b-e.base[o+2])*kk}}
    e.attr.needsUpdate=true}
  return true;
}
