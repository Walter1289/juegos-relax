/* Núcleo gráfico: renderizador, escena, cámara, luces base, textura de brillo y utilidades de sprite/material. */
import {lienzo} from '../lienzo.js';
import {A} from '../audio-rio.js';
import * as THREE from 'three';
/* ---------- renderer / escena ---------- */
export const canvas=document.getElementById('c');
export const R=new THREE.WebGLRenderer({canvas,context:lienzo(canvas),antialias:true,powerPreference:'high-performance'});
/* en el aparato no se piden los registros de cada programa (son llamadas que esperan a la GPU); al probar en local sí, para ver errores */
R.debug.checkShaderErrors=/^(localhost|127\.)/.test(location.hostname);
R.setPixelRatio(Math.min(devicePixelRatio||1,2));
export const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcccccc,22,250);
export const cam=new THREE.PerspectiveCamera(68,1,.25,900);
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?82:68;cam.updateProjectionMatrix()}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));resize();
document.addEventListener('visibilitychange',()=>{try{if(A.ctx){if(document.hidden)A.ctx.suspend();else if(A.on&&!PZ.on)A.ctx.resume()}}catch(e){}});
export const hemi=new THREE.HemisphereLight(0xffffff,0x8a9a88,1.2);scene.add(hemi);
export const dir=new THREE.DirectionalLight(0xffffff,1);scene.add(dir);
export {glowTex,spr,MT} from './base.js';
