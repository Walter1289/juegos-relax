/* orden.js — orden de dibujo de lo opaco en computadoras.
   Las tarjetas de escritorio (AMD, Intel, NVIDIA) calculan cada pieza según llega, aunque otra la tape después; las de iPad y teléfono descartan solas lo tapado.
   three agrupa por material, y como cada lugar viene fundido en mallas con el mismo origen no puede saber cuál está delante. Aquí se le dice:
   primero los edificios, del más próximo al más lejano (distancia de la cámara a su caja), luego la vegetación y al final el terreno. */
import * as THREE from 'three';
import {R,cam} from './core.js';
import {lmMade} from './lm-data.js';
import {terrain} from './props.js';
const PC=!matchMedia('(hover:none) and (pointer:coarse)').matches,v=new THREE.Vector3(),Z=new WeakMap();
const z=o=>{const q=Z.get(o);return q===undefined?1e4:q};
if(PC){Z.set(terrain,1e5);
  R.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(window.__sinOrden?0:z(a.object)-z(b.object))||a.material.id-b.material.id||a.z-b.z||a.id-b.id)}
let n=0;
export function ordena(){if(!PC||n++%8)return;for(const g of lmMade.values()){if(!g.visible||Math.abs(g.position.z-cam.position.z)>160)continue;
  for(const o of g.children){if(!o.isMesh||!o.geometry||o.isInstancedMesh)continue;const b=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox);if(b)Z.set(o,b.distanceToPoint(o.worldToLocal(v.copy(cam.position))))}}}
