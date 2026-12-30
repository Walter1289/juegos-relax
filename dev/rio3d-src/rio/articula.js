/* articula.js — animales, botes y canoa en una o dos órdenes de dibujo sin perder sus articulaciones.
   Cada pieza (cuello, cola, brazo, remo…) sigue en su sitio de la jerarquía y se anima como siempre, pero ya no se dibuja: sus vértices pasan a una malla común
   que recuerda de qué pieza es cada uno. Las posiciones de todas las piezas de todos los animales van en una sola textura de 32×32, que se sube una vez por cuadro.
   Es el esqueleto de three con dos cambios: un hueso por vértice (no hay mezcla) y matrices relativas al animal, que lejos del origen no pierden precisión. */
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toonGrad,firma,enBlanco,colorAVertice} from '../style.js';
import {serMat} from '../escultura.js';
import {det} from '../nivel.js';
const SC=THREE.ShaderChunk;
{const p=(k,a,b)=>{if(!SC[k].includes(a))throw new Error('articula.js: cambió '+k+' de three');SC[k]=b};
 p('skinbase_vertex','boneMatW','#ifdef USE_SKINNING\nmat4 boneMatX=getBoneMatrix(skinIndex.x);\n#endif\n');
 p('skinnormal_vertex','skinMatrix','#ifdef USE_SKINNING\n{mat3 B=mat3(boneMatX);objectNormal=B*(objectNormal/max(vec3(dot(B[0],B[0]),dot(B[1],B[1]),dot(B[2],B[2])),vec3(1e-8)));}\n#endif\n');
 p('skinning_vertex','skinVertex','#ifdef USE_SKINNING\ntransformed=(boneMatX*vec4(transformed,1.)).xyz;\n#endif\n')}
const LADO=32,MAX=LADO*LADO/4,D=new Float32Array(LADO*LADO*4),T=new THREE.DataTexture(D,LADO,LADO,THREE.RGBAFormat,THREE.FloatType);T.needsUpdate=true;
const G=[];let nh=0,tic=0,hecho=-1;/* de lejos se dibuja un segundo índice con los vértices agrupados por celda dentro de cada pieza (como aligera en lm-parts.js) */
const LJ=[];export const ticArticula=c=>{tic++;if(!c)return;const k=det();for(const o of LJ){const d=o.g.position.distanceTo(c),l=d>o.d*k*(o.l?.9:1);if(l!==o.l){o.l=l;o.G.setDrawRange(l?o.n:0,l?o.m:o.n)}}};
function ligero(G,CEL){const p=G.attributes.position.array,b=G.attributes.skinIndex.array,I=G.index.array,n=I.length,M=new Map(),nv=p.length/3,rep=new Uint32Array(nv),cel=new Float64Array(nv);
  for(let i=0;i<nv;i++){const j=i*3,c=((b[i*4]*256+Math.round(p[j]/CEL)+128)*256+Math.round(p[j+1]/CEL)+128)*256+Math.round(p[j+2]/CEL)+128;cel[i]=c;const r=M.get(c);if(r===undefined){M.set(c,i);rep[i]=i}else rep[i]=r}
  const O=[];for(let i=0;i<n;i+=3){const a=I[i],b2=I[i+1],c=I[i+2];if(cel[a]!==cel[b2]&&cel[b2]!==cel[c]&&cel[a]!==cel[c])O.push(rep[a],rep[b2],rep[c])}const J=new Uint32Array(n+O.length);J.set(I);J.set(O,n);G.setIndex(new THREE.BufferAttribute(J,1));G.setDrawRange(0,n);return[n,O.length]}
const m4=new THREE.Matrix4();
/* la llama three justo después de actualizar la jerarquía, y solo si algún animal cae en pantalla */
const E={bones:[],boneTexture:T,computeBoneTexture(){return this},dispose(){},update(){if(hecho===tic)return;hecho=tic;
  for(const {g,P,h0} of G){if(!g.visible||!g.parent)continue;for(let i=0;i<P.length;i++){const o=(h0+i)*16;let q=P[i],v=q.visible;m4.copy(q.matrix);for(q=q.parent;q!==g;q=q.parent){if(!q.visible)v=false;m4.premultiply(q.matrix)}if(v)m4.toArray(D,o);else D.fill(0,o,o+16)}}T.needsUpdate=true}};
const vacia=new THREE.BufferGeometry();
/* g: grupo del animal. une: todo lo opaco sin textura pasa a un solo acabado mate. fuera: subgrupos que siguen aparte. radio: esfera de recorte en metros locales. celda y lejos: tamaño de celda y distancia de la versión ligera */
export function articula(g,{une=false,fuera=[],radio,celda=0,lejos=0}={}){const F=new Set(fuera),P=[],B=new Map();let R=0;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),p=new THREE.Vector3();
  (function ve(q){if(F.has(q))return;if(q.isMesh&&!q.isInstancedMesh&&!q.isSkinnedMesh&&!q.material.isShaderMaterial)P.push(q);q.children.forEach(ve)})(g);if(P.length<2||nh+P.length>MAX)return g;
  P.forEach((o,i)=>{const mt=o.material,u=une&&!mt.map&&!mt.transparent&&(mt.isMeshToonMaterial||mt.isMeshBasicMaterial),k=(u?'une':firma(mt))+'|'+o.layers.mask+'|'+o.renderOrder+'|'+(o.receiveShadow?1:0);let q=o.geometry.clone();const n=q.attributes.position.count;
    if(!q.index){const a=new Uint32Array(n);for(let j=0;j<n;j++)a[j]=j;q.setIndex(new THREE.BufferAttribute(a,1))}if(!q.attributes.normal)q.computeVertexNormals();
    colorAVertice(q,mt);const rug=u||mt.defines&&'RUG'in mt.defines;if(rug&&!q.attributes.aRug)q.setAttribute('aRug',new THREE.BufferAttribute(new Float32Array(n).fill(.75),1));if(!u&&mt.map&&!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
    for(const a of Object.keys(q.attributes))if(!(a==='position'||a==='normal'||a==='color'||a==='uv'&&!u&&mt.map||a==='aRug'&&rug))q.deleteAttribute(a);
    q.setAttribute('skinIndex',new THREE.BufferAttribute(new Float32Array(n*4).fill(nh+i),4));
    m4.multiplyMatrices(inv,o.matrixWorld);for(let j=0;j<n;j+=5)R=Math.max(R,p.fromBufferAttribute(q.attributes.position,j).applyMatrix4(m4).length());
    let b=B.get(k);if(!b)B.set(k,b={o,Q:[],doble:false,m:u?null:enBlanco(mt),rug});if(u&&mt.side===THREE.DoubleSide)b.doble=true;b.Q.push(q)});
  for(const b of B.values()){const rugs=b.Q.map(q=>q.attributes.aRug).filter(Boolean);if(rugs.length)for(const q of b.Q)if(!(q.attributes.aRug.array instanceof Float32Array)||q.attributes.aRug.normalized){const a=q.attributes.aRug,z=new Float32Array(a.count);for(let i=0;i<a.count;i++)z[i]=a.getX(i);q.setAttribute('aRug',new THREE.BufferAttribute(z,1))}
    for(const q of b.Q)for(const a of['position','normal','uv'])if(q.attributes[a]&&(q.attributes[a].normalized||!(q.attributes[a].array instanceof Float32Array))){const s=q.attributes[a],z=new Float32Array(s.count*s.itemSize);for(let i=0;i<s.count;i++)for(let j=0;j<s.itemSize;j++)z[i*s.itemSize+j]=s.getComponent(i,j);q.setAttribute(a,new THREE.BufferAttribute(z,s.itemSize))}
    const m=b.m||serMat(toonGrad,b.doble?{side:THREE.DoubleSide}:{}),w=new THREE.SkinnedMesh(mergeVertices(mergeGeometries(b.Q),1e-4),m);w.bindMode='detached';w.skeleton=E;w.boundingSphere=new THREE.Sphere(new THREE.Vector3(),radio||R*1.35+.2);
    w.layers.mask=b.o.layers.mask;w.renderOrder=b.o.renderOrder;w.receiveShadow=b.o.receiveShadow;w.castShadow=b.o.castShadow;w.raycast=()=>{};g.add(w);if(celda){const [n,m]=ligero(w.geometry,celda);if(m<n*.8)LJ.push({g,G:w.geometry,n,m,d:lejos,l:false})}b.Q.forEach(q=>q.dispose())}
  for(const o of P){o.isMesh=false;o.geometry=vacia}G.push({g,P,h0:nh});nh+=P.length;return g}
export const huesos=()=>nh;
