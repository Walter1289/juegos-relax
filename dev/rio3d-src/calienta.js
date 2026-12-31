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
  let faltan=0;for(const o of mats.values()){if(op.prisa)return;const p=new o.constructor(...(o.isInstancedMesh?[o.geometry,o.material,1]:o.isSprite?[o.material]:[o.geometry,o.material]));if(o.isInstancedMesh&&o.instanceColor)p.instanceColor=o.instanceColor;p.receiveShadow=o.receiveShadow;p.castShadow=o.castShadow;
    faltan++;R.compileAsync(p,cam,scene).then(()=>faltan--,()=>faltan--);yield}
  const t0=performance.now();while(!op.prisa&&faltan>0&&performance.now()-t0<45000)yield 'espera';
  /* el primer uso de un programa le pregunta al controlador por cada uniforme, y en Safari cada pregunta cruza a otro proceso. Si se deja para cuando
     el lugar asoma, caen veinte programas en el mismo fotograma: aquí va uno por paso */
  for(const m of new Set([...mats.values()].map(o=>o.material))){const P=R.properties.get(m).programs;if(P)for(const p of P.values()){if(op.prisa)return;if(listos.has(p)||p.isReady&&!p.isReady())continue;listos.add(p);p.usedTimes++;/* no se suelta al dejar atrás el lugar: si no, cada vuelta volvía a compilar todo */p.getUniforms();p.getAttributes();yield}}}
