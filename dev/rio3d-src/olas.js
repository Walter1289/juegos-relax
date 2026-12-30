/* olas.js — olas de Gerstner del río. Cuatro trenes que bajan con la corriente en abanico: cada punto gira en un pequeño círculo (a .72 de la velocidad real: con la mitad se sentían en cámara lenta), por eso la cresta
   se afila y el valle se tiende. Son sutiles a propósito (unos 9 cm entre valle y cresta en el centro) y mueren en la orilla y a lo lejos.
   La misma cuenta está en el sombreador y en JS: la canoa, las linternas, los patos y los nenúfares suben con la ola que se ve.
   El nivel medio baja lo justo para que ninguna cresta pase de y=0: nada de lo que flota queda bajo el agua. */
import * as THREE from 'three';
/* rumbo (respecto a la corriente, rad) · longitud (m) · amplitud (m) */
const T=[[.12,9.5,.021],[-.42,6.1,.014],[.55,3.9,.009],[-.16,2.7,.005]].map(([a,L,A])=>{const k=6.2832/L;return{dx:Math.sin(a),dz:-Math.cos(a),k,A,w:Math.sqrt(9.8*k)*.72,L}}),SUM=T.reduce((s,o)=>s+o.A,0);
export const OL={P:{value:new THREE.Vector4(0,0,0,0)},R:{value:new THREE.Vector4()},S:{value:new THREE.Vector3()}};
export const OLU={olP:OL.P,olR:OL.R,olS:OL.S};
const f=v=>{const s=v.toFixed(5);return s.includes('.')?s:s+'.'};
/* olP.x fuerza · olP.y tiempo */
export const OLGLSL=`
#ifndef U_OLAS
#define U_OLAS
uniform vec4 olP,olR;uniform vec3 olS;
float olMar(vec2 p){float u=clamp(-p.y-olS.x,-60.,60.),d=abs(p.x-(olR.x+u*(olR.y+u*(olR.z+u*olR.w))))-olS.y-olS.z*u;return smoothstep(-.3,-5.,d)*olP.x;}
/* desplazamiento con cresta afilada; L: distancia a la cámara (cada tren se apaga donde la malla ya no lo puede dibujar) */
vec3 ola(vec2 p,float L){float m=olMar(p);vec3 o=vec3(0.,${f(-SUM)},0.);if(m<.001)return vec3(0.);${T.map(q=>`{float h=${f(q.k)}*dot(vec2(${f(q.dx)},${f(q.dz)}),p)-${f(q.w)}*olP.y,a=${f(q.A)}*(1.-smoothstep(${f(q.L*2.5)},${f(q.L*7)},L));o+=vec3(${f(q.dx)}*a*.85*cos(h),a*sin(h),${f(q.dz)}*a*.85*cos(h));}`).join('')}return o*m;}
vec3 olaN(vec2 p){float m=olMar(p);vec3 g=vec3(0.);if(m<.001)return g;${T.map(q=>`{float h=${f(q.k)}*dot(vec2(${f(q.dx)},${f(q.dz)}),p)-${f(q.w)}*olP.y;g+=vec3(${f(q.dx)}*${f(q.A*q.k)}*cos(h),${f(q.dz)}*${f(q.A*q.k)}*cos(h),${f(q.A/SUM)}*sin(h));}`).join('')}return g*m;}
#endif
`;
/* nenúfares: suben y bajan enteros con la ola de su centro (define OLA en el material) */
const SC=THREE.ShaderChunk;
SC.common+='\n#ifdef OLA\n'+OLGLSL+'\n#endif\n';
SC.project_vertex+='\n#if defined(OLA)&&defined(USE_INSTANCING)\n{vec3 oc=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 od=ola(oc.xz,distance(oc,cameraPosition));mvPosition.xyz+=(viewMatrix*vec4(od.x,od.y,od.z,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}\n#endif\n';
const mar=(x,z)=>{const R=OL.R.value,S=OL.S.value,u=Math.max(-60,Math.min(60,-z-S.x)),d=Math.abs(x-(R.x+u*(R.y+u*(R.z+u*R.w))))-S.y-S.z*u,t=Math.max(0,Math.min(1,(d+.3)/-4.7));return t*t*(3-2*t)*OL.P.value.x};
/* altura del agua en (x,z) */
export const olaY=(x,z)=>{const m=mar(x,z);if(m<.001)return 0;let h=-SUM;for(const q of T)h+=q.A*Math.sin(q.k*(q.dx*x+q.dz*z)-q.w*OL.P.value.y);return h*m};
/* curva del cauce alrededor de s, igual que en las cáusticas */
export function olasPaso(t,s,cx,hw,fuerza){const h=20,a=cx(s-3*h),b=cx(s-h),c=cx(s+h),d=cx(s+3*h),R=OL.R.value,e1=(b+c)/2,e3=(a+d)/2,o1=(c-b)/(2*h),o3=(d-a)/(6*h);R.z=(e3-e1)/(8*h*h);R.x=e1-R.z*h*h;R.w=(o3-o1)/(8*h*h);R.y=o1-R.w*h*h;
  OL.S.value.set(s,hw(s),(hw(s+h)-hw(s-h))/(2*h));const P=OL.P.value;P.x+=(fuerza-P.x)*.03;P.y=t}
/* malla del agua: anillos cada vez más anchos alrededor de la cámara, densa cerca y hasta el horizonte */
export function mallaAgua(){const A=80,r=[0];let q=.55;while(r[r.length-1]<520){r.push(r[r.length-1]+q);q*=r[r.length-1]<62?1.065:2}   /* donde ya no hay ola, pocos triángulos: muchos muy finos repiten el sombreador en sus cantos */
  const P=[0,0,0],I=[];
  for(let i=1;i<r.length;i++)for(let j=0;j<A;j++){const a=(j+(i%2)*.5)/A*6.2832;P.push(Math.cos(a)*r[i],Math.sin(a)*r[i],0)}
  for(let j=0;j<A;j++)I.push(0,1+j,1+(j+1)%A);
  for(let i=1;i<r.length-1;i++)for(let j=0;j<A;j++){const a=1+(i-1)*A+j,b=1+(i-1)*A+(j+1)%A,k=i%2?0:1,c=1+i*A+(j+(k?0:0))%A,d=1+i*A+(j+1)%A;/* las filas van alternadas medio paso */
    if(i%2)I.push(a,d,b,a,c,d);else I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);return g}
