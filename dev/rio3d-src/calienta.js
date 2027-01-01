/* calienta.js — deja un objeto listo para dibujarse sin tirón: compila sus programas y sube sus mallas y texturas poco a poco, antes de que entre en escena.
   Lo normal en three es hacerlo todo en el primer fotograma en que se ve, y ahí se perdían varios fotogramas seguidos. */
import * as THREE from 'three';
import {R,scene,cam} from './rio/core.js';
const listos=new WeakSet(),mini=new THREE.WebGLRenderTarget(1,1),esc=new THREE.Scene(),mb=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false}),cm=new THREE.PerspectiveCamera(),tonto=new THREE.Mesh(new THREE.BufferGeometry(),mb);
tonto.frustumCulled=false;esc.add(tonto);esc.matrixWorldAutoUpdate=false;
/* subir una malla: se dibuja con un material sin color en un destino de 1 píxel */
const sube=geo=>{const a=R.getRenderTarget(),su=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;tonto.geometry=geo;R.setRenderTarget(mini);R.render(esc,cm);R.setRenderTarget(a);R.shadowMap.needsUpdate=su};
export function* calienta(g,op){if(op.prisa)return;const mats=new Map(),geos=new Set(),tx=new Set();g.updateMatrixWorld(true);
  g.traverse(o=>{if(!o.material)return;if(o.geometry&&!o.isSprite)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){const c=m.type+(o.isInstancedMesh?1:0)+m.uuid;if(!mats.has(c))mats.set(c,o);
    for(const v of Object.values(m))if(v&&v.isTexture)tx.add(v);if(m.uniforms)for(const u of Object.values(m.uniforms))if(u&&u.value&&u.value.isTexture&&!u.value.isRenderTargetTexture)tx.add(u.value)}});
  yield;for(const t of tx)if(op.prisa)return;else if(t.image&&t.version>0&&t.image.complete!==false){R.initTexture(t);yield}
  for(const x of geos){if(op.prisa)return;sube(x);yield}
  /* los programas enlazan en paralelo donde el navegador lo permite; se espera a que estén. En un teléfono, la primera vez, pueden pasar de diez segundos;
     el lugar se empieza 340 m antes, así que hay tiempo, y si se acerca de más `prisa` corta la espera */
  /* de uno en uno: se pide, se espera y se lee. Pedidos todos juntos, la primera lectura aguardaba a que terminara el lote entero (200–460 ms en un solo fotograma) */
  const t0=performance.now();
  for(const o of mats.values()){if(op.prisa)return;const p=new o.constructor(...(o.isInstancedMesh?[o.geometry,o.material,1]:o.isSprite?[o.material]:[o.geometry,o.material]));if(o.isInstancedMesh&&o.instanceColor)p.instanceColor=o.instanceColor;p.receiveShadow=o.receiveShadow;p.castShadow=o.castShadow;
    const M=o.material,n0=R.info.programs.length;let falta=true;R.compileAsync(p,cam,scene).then(()=>falta=false,()=>falta=false);
    const nuevos=R.info.programs.length>n0;
    while(nuevos&&falta&&!op.prisa&&performance.now()-t0<45000)yield 'espera';
    /* el primer uso de un programa le pregunta al controlador por cada uniforme, y en Safari cada pregunta cruza a otro proceso: aquí va uno por paso, antes de que el lugar asome */
    const P=R.properties.get(M).programs;if(P)for(const q of P.values()){if(op.prisa)return;if(listos.has(q)||q.isReady&&!q.isReady())continue;listos.add(q);q.usedTimes++;/* no se suelta al dejar atrás el lugar: si no, cada vuelta volvía a compilar todo */q.getUniforms();q.getAttributes();yield 'espera'}
    yield}
  yield* estrena(g,op)}
/* Compilar no basta: la gráfica arma su versión final de cada material la primera vez que lo dibuja (en el iPad, con Metal, es lo más caro). Como el lugar salía entero de una vez,
   caían todos en el mismo cuadro: 449 ms al asomar la aldea y 340 ms las garzas. Aquí se dibuja un solo triángulo de cada combinación, lejos bajo el suelo, dentro de la escena real
   (para que cuente en el dibujo principal, el reflejo y las sombras), y de una en una por cuadro. */
const estrenados=new Set(),AF=new THREE.Vector3(0,-900,0),VIVE=9;
function* estrena(g,op){const L=[],usa=new Set(),cola=[];scene.traverseVisible(o=>{if(o.geometry)usa.add(o.geometry)});
  g.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine)||o.isSkinnedMesh||o.isBatchedMesh||Array.isArray(o.material)||!o.material||!o.geometry||!o.geometry.attributes.position)return;const P=R.properties.get(o.material).currentProgram;if(!P)return;
    const q=o.geometry,k=[P.id,o.material.blending,o.material.side,o.layers.mask,o.castShadow?1:0,q.index?q.index.array.BYTES_PER_ELEMENT:0,...Object.keys(q.attributes).sort().map(n=>{const a=q.attributes[n];return n+a.itemSize+(a.array?a.array.BYTES_PER_ELEMENT:'')+(a.normalized?'n':'')})].join();
    if(!estrenados.has(k)){estrenados.add(k);L.push([o,k])}});
  const quita=c=>{scene.remove(c.p);c.q.setDrawRange(c.a,c.n)},fin=()=>{for(const c of cola)quita(c);cola.length=0};
  try{for(const [o,k] of L){if(op.prisa){estrenados.delete(k);continue}
      let q=o.geometry;if(usa.has(q)||cola.some(c=>c.q===q)){const n=q.isInstancedBufferGeometry?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();n.index=q.index;for(const a in q.attributes)n.setAttribute(a,q.attributes[a]);if(q.isInstancedBufferGeometry)n.instanceCount=1;q=n}   /* ya se está viendo: no se le recorta nada */
      const p=o.isInstancedMesh?new THREE.InstancedMesh(q,o.material,1):new o.constructor(q,o.material);if(o.isInstancedMesh){p.setMatrixAt(0,new THREE.Matrix4());if(o.instanceColor)p.setColorAt(0,new THREE.Color(1,1,1))}
      p.layers.mask=o.layers.mask;p.castShadow=o.castShadow;p.receiveShadow=o.receiveShadow;p.renderOrder=o.renderOrder;p.onBeforeRender=o.onBeforeRender;if(o.customDepthMaterial)p.customDepthMaterial=o.customDepthMaterial;p.userData.estreno=true;
      p.frustumCulled=false;p.position.copy(cam.position).add(AF);p.updateMatrixWorld(true);const d=q.drawRange;cola.push({p,q,a:d.start,n:d.count,t:VIVE});q.setDrawRange(d.start,3);scene.add(p);yield 'espera';
      for(let i=cola.length-1;i>=0;i--)if(--cola[i].t<=0){quita(cola[i]);cola.splice(i,1)}}
    for(let i=0;i<VIVE&&!op.prisa&&cola.length;i++)yield 'espera'}finally{fin()}}
