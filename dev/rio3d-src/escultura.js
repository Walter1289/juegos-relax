/* escultura.js — mallas esculpidas. No se modelan aquí: se tallan fuera del juego con funciones de distancia (esculpido/), de cientos de miles de
   triángulos se reducen a unos cientos conservando la silueta, y cada vértice guarda la normal de la talla fina y su oclusión y su rugosidad. El juego solo las lee. */
import * as THREE from 'three';
import {DATOS} from './escultura-datos.js';
const hechas=new Map();
/* geometría compartida: clonar antes de transformar */
export function talla(n){let g=hechas.get(n);if(g)return g;const [nv,ni,e,x,y,z,b64]=DATOS[n],s=atob(b64),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);
  const d=new DataView(b.buffer),o=[x,y,z],P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint16Array(ni);
  for(let i=0;i<nv*3;i++){P[i]=d.getUint16(i*2,true)*e+o[i%3];N[i]=d.getInt8(nv*6+i)/127;const c=b[nv*9+i]/255;C[i]=c*c}
  for(let i=0;i<ni;i++)I[i]=d.getUint16(nv*13+(nv&1)+i*2,true);const Ru=new Float32Array(nv);for(let i=0;i<nv;i++)Ru[i]=b[nv*12+i]/255;
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  g.setAttribute('aRug',new THREE.BufferAttribute(Ru,1));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nv*2),2));g.setIndex(new THREE.BufferAttribute(I,1));hechas.set(n,g);return g}
/* pone una talla en un grupo; el material debe tener vertexColors para que se vea la oclusión */
export function pon(g,n,mat,x=0,y=0,z=0,sc=1,ry=0){mat.vertexColors=true;mat.defines=Object.assign({},mat.defines,{RUG:''});   /* RUG: rugosidad por vértice, tallada con la pieza */
  const m=new THREE.Mesh(talla(n).clone(),mat);m.position.set(x,y,z);m.scale.setScalar(sc);m.rotation.y=ry;g.add(m);return m}
