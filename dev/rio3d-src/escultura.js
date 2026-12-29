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
/* ---------- seres: tallas con tres tintas ----------
   En las piezas de seres.mjs el color guardado es cuánta tinta 1, 2 y 3 lleva cada vértice (por su oclusión); aquí se cambian por la paleta de cada personaje. */
const _c=new THREE.Color();
export function tinta(n,pal,o){o=o||{};const g=talla(n).clone(),C=g.attributes.color,K=pal.map(h=>(_c.set(h),[_c.r,_c.g,_c.b]));while(K.length<3)K.push(K[0]);
  for(let i=0;i<C.count;i++){const a=C.getX(i),b=C.getY(i),c=C.getZ(i);C.setXYZ(i,a*K[0][0]+b*K[1][0]+c*K[2][0],a*K[0][1]+b*K[1][1]+c*K[2][1],a*K[0][2]+b*K[1][2]+c*K[2][2])}
  if(o.mate){const q=g.attributes.aRug;for(let i=0;i<q.count;i++)q.setX(i,q.getX(i)+(1-q.getX(i))*o.mate)}   /* mate: 0 deja el pulido tallado, 1 lo quita (lana, plumón, algodón) */
  if(o.pos)g.translate(...o.pos);if(o.sc)g.scale(...o.sc);
  if(o.espejo){g.scale(-1,1,1);const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}
  return o.tela?envuelve(g,o.tela):g}
/* coordenadas de textura en cilindro alrededor de y, para que la trama de la tela siga el cuerpo; n: vueltas de la textura, k: repeticiones por metro.
   Los triángulos que cruzan la costura llevan vértices propios */
function envuelve(g,[n,k]){const P=g.attributes.position,I=Array.from(g.index.array),u=[],v=[],ex=[],nv=P.count,dup=new Map();
  for(let i=0;i<nv;i++){u.push((Math.atan2(P.getX(i),P.getZ(i))/(2*Math.PI)+.5)*n);v.push(P.getY(i)*k)}
  for(let t=0;t<I.length;t+=3){const m=Math.max(u[I[t]],u[I[t+1]],u[I[t+2]]);for(let q=0;q<3;q++){const i=I[t+q];if(m-u[i]>n*.5){let d=dup.get(i);if(d===undefined){d=nv+ex.length;ex.push(i);dup.set(i,d)}I[t+q]=d}}}
  const G=new THREE.BufferGeometry(),tot=nv+ex.length;for(const [nm,a] of Object.entries(g.attributes)){if(nm==='uv')continue;const s=a.itemSize,A=new Float32Array(tot*s);A.set(a.array);ex.forEach((i,j)=>{for(let q=0;q<s;q++)A[(nv+j)*s+q]=a.array[i*s+q]});G.setAttribute(nm,new THREE.BufferAttribute(A,s))}
  const U=new Float32Array(tot*2);for(let i=0;i<nv;i++){U[i*2]=u[i];U[i*2+1]=v[i]}ex.forEach((i,j)=>{U[(nv+j)*2]=u[i]+n;U[(nv+j)*2+1]=v[i]});G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setIndex(I);return G}
/* une tallas y piezas sencillas (ojos, cejas) en una malla con color y rugosidad por vértice. Cada entrada: [geometría, color o null, matriz opcional, rugosidad] */
export function junta(L){let nv=0,ni=0;const R=L.map(([g0,c,m,ru])=>{const g=g0.clone();if(m)g.applyMatrix4(m);const n=g.attributes.position.count;nv+=n;ni+=g.index?g.index.count:n;return{g,c,n,ru:ru===undefined?.6:ru}});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),Q=new Float32Array(nv),I=new Uint16Array(ni);let o=0,q=0;
  for(const {g,c,n,ru} of R){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(c===null||c===undefined)C.set(g.attributes.color.array,o*3);else{_c.set(c);for(let i=0;i<n;i++){C[(o+i)*3]=_c.r;C[(o+i)*3+1]=_c.g;C[(o+i)*3+2]=_c.b}}
    if(g.attributes.aRug)Q.set(g.attributes.aRug.array,o);else Q.fill(ru,o,o+n);if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+o;else for(let i=0;i<n;i++)I[q++]=o+i;o+=n}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setAttribute('aRug',new THREE.BufferAttribute(Q,1));G.setIndex(new THREE.BufferAttribute(I,1));return G}
/* material común de las tallas de seres */
export const serMat=(grad,o)=>{const m=new THREE.MeshToonMaterial(Object.assign({gradientMap:grad,color:0xffffff,vertexColors:true},o||{}));m.defines=Object.assign({},m.defines,{RUG:''});return m};
