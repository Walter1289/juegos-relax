/* base.js — lo mínimo para construir piezas (halo, sprite de luz y material pintado), sin renderizador ni escena.
   Por eso las piezas de los lugares (casas, faroles, rocas, torii…) sirven igual en Río 3D y en Cabaña 3D. */
import {toonGrad} from '../style.js';
import {acabado} from '../relieve.js';
import * as THREE from 'three';
export const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
export const spr=(col,sz)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));s.scale.set(sz,sz,1);return s};
export const MT=(c,o)=>acabado(new THREE.MeshToonMaterial(Object.assign({gradientMap:toonGrad,color:c},o||{})),c);
