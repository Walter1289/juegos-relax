/* daycycle.js — ciclo del día compartido (Río 3D y Cabaña 3D): fotogramas clave del cielo/luz/niebla y su interpolación. Sin dependencias del renderizador. */
import * as THREE from 'three';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* ---------- ciclo del día ---------- */
/* t: hora (0..1; el sol sale en .12 y se pone en .62) · top/hor: cielo · fog: niebla · sun: luz · hi/si: intensidad ambiente/directa · night · hg: suelo del hemisferio · hz: resplandor del crepúsculo */
const K=(t,top,hor,fog,sun,hi,si,night,hg,hz)=>({t,top:new THREE.Color(top),hor:new THREE.Color(hor),fog:new THREE.Color(fog),sun:new THREE.Color(sun),hi,si,night,hg:new THREE.Color(hg),hz:new THREE.Color(hz)});
const KEYS=[
  K(0,   '#1d2358','#4f4a88','#5b5a92','#9db0ff',.6, .25,1,  '#4a5a70','#6a5aa8'),   // noche
  K(.06, '#2d3a7c','#9a7fb0','#8c80a8','#b9b8ff',.8, .3, .8, '#56627a','#b98ac0'),   // hora azul previa al alba
  K(.115,'#8fa4d8','#f8c4b8','#efcfcf','#ffd2a8',1.35,.52,.3,'#c4ccc0','#ff9f7a'),   // amanecer
  K(.2,  '#86b2e2','#e9dcd6','#e2dcdc','#ffe8c4',1.7, 1,  .04,'#c8d2c0','#ffcfa0'),  // mañana
  K(.37, '#80b9e0','#d6edf0','#cfe7ea','#fff3d6',1.9, 1.3,0, '#c8d6c0','#fff0d0'),   // mediodía
  K(.52, '#82b0dc','#e8e6d8','#dfe2d6','#fff0cc',1.8, 1.15,0,'#c8d0b8','#ffe0b0'),   // tarde
  K(.595,'#8e88c8','#fbc79e','#ecc3b6','#ffbf8a',1.5, .85,.06,'#c8c4c0','#ffb070'),  // hora dorada
  K(.645,'#5f55a8','#f09a96','#c79aa8','#ff9b86',1.15,.5, .3,'#8a8aa0','#ff7f7a'),   // atardecer
  K(.70, '#2c3278','#8a66a6','#6f66a0','#a6b0ff',.85, .34,.7,'#58607e','#a874b8'),   // hora azul
  K(.77, '#1f2552','#4a4c88','#3b3f78','#9db0ff',.62, .28,1, '#4a5a70','#5a56a0'),   // noche
  K(1,   '#1d2358','#4f4a88','#5b5a92','#9db0ff',.6, .25,1,  '#4a5a70','#6a5aa8')];
export const env={top:new THREE.Color(),hor:new THREE.Color(),fog:new THREE.Color(),sun:new THREE.Color(),hg:new THREE.Color(),hz:new THREE.Color(),hi:1,si:1,night:0};
export function setEnv(t){
  let i=0;while(i<KEYS.length-2&&t>KEYS[i+1].t)i++;
  const a=KEYS[i],b=KEYS[i+1];let k=clamp((t-a.t)/(b.t-a.t));k=k*k*(3-2*k);
  ['top','hor','fog','sun','hg','hz'].forEach(n=>env[n].copy(a[n]).lerp(b[n],k));
  env.hi=lerp(a.hi,b.hi,k);env.si=lerp(a.si,b.si,k);env.night=lerp(a.night,b.night,k);
}
export const todName=t=>t<.1?'Madrugada':t<.2?'Amanecer':t<.5?'Día':t<.68?'Atardecer':t<.92?'Noche':'Madrugada';
