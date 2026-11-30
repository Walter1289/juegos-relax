/* tod.js — hora del día de la Cabaña 3D (estado compartido, sin dependencias de escena).
   D.tod = hora del cielo (la misma escala que el Río: sol sale en .12, se pone en .62) · D.night = oscuridad 0..1 · D.glowK = cuánto se notan las luces propias.
   El reloj de la cabaña (c, 0..1) avanza despacio y se detiene más en el crepúsculo y la noche, porque esta es la cabaña de las lámparas. */
import * as THREE from 'three';
export const D={c:0,len:1200,tod:.55,night:0,glowK:.5};
export const TINT=[];            // materiales sin iluminación (montañas, castillo lejano…) que deben oscurecerse y teñirse con la hora
export const regTint=(m)=>{TINT.push({m,b:m.color.clone()});return m};
/* reloj → hora del cielo (valores >1 = el día siguiente): tarde dorada → atardecer → hora azul → noche larga → alba → mañana → mediodía */
const BP=[[0,.55],[.10,.63],[.20,.71],[.45,1.0],[.62,1.115],[.70,1.2],[.85,1.37],[1,1.55]];
export function todOf(c){c=((c%1)+1)%1;for(let i=0;i<BP.length-1;i++){const a=BP[i],b=BP[i+1];if(c<=b[0]){const k=(c-a[0])/(b[0]-a[0]);return(a[1]+(b[1]-a[1])*k)%1}}return .55}
