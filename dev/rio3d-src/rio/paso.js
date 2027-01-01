/* paso.js — cómo se camina en tierra, en un solo sitio: lo usan el sendero de la colina (walk.js) y todas las visitas (visit.js).
   o es quien anda: {hd rumbo, q giro, qa ayuda del sendero, vel, ya altura suavizada, pit cabeceo por la pendiente, paso pasos dados, pie}.
   El paso, el vaivén y el sonido salen de los metros recorridos de verdad: contra una pared no se «camina» en el sitio. */
import {A} from '../audio-rio.js';
export const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const andante=(hd=0)=>({hd,q:0,qa:0,vel:0,ya:null,pit:0,paso:0,pie:1});
/* rumbo con inercia */
export function gira(o,dt,giro){o.q+=(giro*1.25-o.q)*Math.min(1,dt*7);o.hd+=o.q*dt}
/* la ayuda del sendero entra y sale despacio. au: rad/s */
export function acompana(o,dt,au){o.qa+=(au-o.qa)*(1-Math.exp(-dt*3));o.hd+=o.qa*dt}
/* arranca y frena sin tirones; en pendiente se anda más despacio */
export function marcha(o,dt,f,max,pe){o.vel+=(f*max*(1-Math.min(.32,Math.abs(pe)*.8))-o.vel)*(1-Math.exp(-dt*(f?2.4:4.2)));if(o.vel<.004)o.vel=0;return o.vel}
/* altura: los escalones se sienten, pero no golpean */
export function sube(o,dt,y,pe){if(o.ya==null)o.ya=y;o.ya+=(y-o.ya)*(1-Math.exp(-dt*8));o.pit+=(lim(pe,-.4,.4)*.42-o.pit)*(1-Math.exp(-dt*1.6))}
/* un paso cada .74 m (más corto en cuesta). tipo: 0 hierba, 1 piedra, 2 madera, 3 tatami */
export function pisa(o,mov,pe,tipo){const a=Math.floor(o.paso);o.paso+=mov/(.74-.16*Math.min(1,Math.abs(pe)*2));if(Math.floor(o.paso)!==a&&o.vel>.3){o.pie=-o.pie;try{A.paso(tipo(),o.pie)}catch(e){}}}
/* vaivén de la cabeza: cm baja con «menos movimiento» */
export function vaiven(o,t,cm,real=o.vel){const k=Math.min(1,real/1.2)*cm,f=o.paso*Math.PI;return{by:(Math.abs(Math.sin(f))-.64)*.042*k+Math.sin(t*.8)*.006*cm,la:Math.cos(f)*.018*k,rz:Math.cos(f)*-.0022*k}}
/* ayuda de un sendero de puntos [x,z]: si no diriges, el cuerpo mira unos metros adelante por la curva, hacia el lado al que ya ibas.
   Devuelve rad/s, o 0 lejos del trazado (más de ra metros) */
export function curva(pt,x,z,hd,vel,ade=3.4,ra=1.5){if(vel<.15)return 0;let b=1e9,bi=0,bt=0;const n=pt.length-1;
  for(let i=0;i<n;i++){const p=pt[i],q=pt[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=lim(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(d<b){b=d;bi=i;bt=t}}
  if(b>ra)return 0;const p=pt[bi],q=pt[bi+1],s=Math.cos(wrap(Math.atan2(q[0]-p[0],-(q[1]-p[1]))-hd))>=0?1:-1;
  let i=bi,r=ade,cx=p[0]+(q[0]-p[0])*bt,cz=p[1]+(q[1]-p[1])*bt;for(;;){const e=s>0?pt[i+1]:pt[i];if(!e)break;const l=Math.hypot(e[0]-cx,e[1]-cz);if(l>=r){cx+=(e[0]-cx)*r/l;cz+=(e[1]-cz)*r/l;break}r-=l;cx=e[0];cz=e[1];i+=s;if(i<0||i>=n)break}
  const dx=cx-x,dz=cz-z;if(Math.hypot(dx,dz)<1)return 0;const e=wrap(Math.atan2(dx,-dz)-hd);return Math.abs(e)<1.3?lim(e*1.3,-.6,.6)*Math.min(1,vel):0}
