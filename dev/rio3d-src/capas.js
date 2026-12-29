/* capas.js — interruptores de las capas del sombreado, para comparar y para medir.
   Cada capa mira una definición SIN_…; se apaga en todo el juego con ?sin=relieve,brillo,sdf,oclusion (una o varias), o en caliente con capa(). */
import * as THREE from 'three';
export const CAPAS={relieve:'SIN_REL',brillo:'SIN_BRI',sdf:'SIN_SDF',oclusion:'SIN_AO'};
export const SIN=new Set((((/[?&]sin=([\w,]+)/.exec(typeof location==='undefined'?'':location.search)||[])[1])||'').split(',').filter(k=>k));
{const d=[...SIN].map(k=>CAPAS[k]).filter(Boolean);if(d.length)THREE.ShaderChunk.common=d.map(k=>'#define '+k+'\n').join('')+THREE.ShaderChunk.common}
/* apaga capas en los materiales de una escena y devuelve cómo encenderlas (los programas quedan guardados) */
export function capa(scene,ks){const D=ks.map(k=>CAPAS[k]),M=new Set();scene.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&m.isMeshToonMaterial)M.add(m)});
  for(const m of M){m.defines=Object.assign({},m.defines);for(const d of D)m.defines[d]='';m.needsUpdate=true}
  return()=>{for(const m of M){for(const d of D)delete m.defines[d];m.needsUpdate=true}}}
