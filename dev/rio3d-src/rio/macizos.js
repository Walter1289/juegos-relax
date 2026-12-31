/* macizos.js — las montañas kársticas (forma y material), comunes a Río 3D y Cabaña 3D */
import * as THREE from 'three';
import {ridge,fbm} from '../noise.js';
import {vn,sm} from './util.js';
export const massGeos=[0,1,2,3].map(v=>{const NA=56,NR=34,pos=[],col=[],idx=[];
  for(let r=0;r<=NR;r++){const t=r/NR;for(let a=0;a<NA;a++){const th=a/NA*6.283,CX=Math.cos(th),SX=Math.sin(th),
      /* barrancos verticales (crestas estiradas en altura) y repisas; ruido sobre el círculo: cierra sin costura */
      cr=(ridge(CX*1.9+v*9,SX*1.9+t*.55,4)-.62)*1.5+fbm(CX*2.6+SX*1.7+v*5,t*6.5,3)*.35,n=1+(vn(Math.cos(th)*2.2+v*7,Math.sin(th)*2.2+t*3)-.5)*.5+(vn(Math.cos(th)*7+v,t*9)-.5)*.14+cr*.2;
    const prof=Math.pow(Math.max(0,1-Math.pow(t,2.2)),.62)*(1+.38*(1-t)*(1-t)),ry=t;const lean=(vn(v*3,t*2)-.5)*.5*t;
    pos.push(Math.cos(th)*prof*n+lean,ry,Math.sin(th)*prof*n);
    const g=vn(Math.cos(th)*5+v,t*14),veg=sm(.18,.5,vn(Math.cos(th)*9,t*20+v));const base=.45+.2*t+.12*g+cr*.2;
    col.push(base*(.75+.2*veg),base*(.9+.12*veg),base*(.82+.1*veg))}}
  for(let r=0;r<NR;r++)for(let a=0;a<NA;a++){const a2=(a+1)%NA,i0=r*NA+a,i1=r*NA+a2,i2=(r+1)*NA+a,i3=(r+1)*NA+a2;idx.push(i0,i2,i1,i1,i2,i3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g});
/* sin niebla propia: las manchas van en los vértices, no en natural() */
export const massMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xb9c6c0,fog:false});
