/* ondas.js — simulación de ondas en el agua alrededor de la canoa.
   Ecuación de onda en una rejilla de 160×160 celdas (26 m de lado) que acompaña a la cámara: cada celda acelera hacia la altura media de sus vecinas.
   Con esa sola regla salen solos la estela en V, los anillos de remos, gotas, peces y patos, sus cruces, y el rebote en orillas y piedras.
   Corre en la CPU (unas 25 mil celdas, 60 pasos por segundo) y manda a la GPU la pendiente como textura: sin pasadas extra de dibujo. */
import * as THREE from 'three';
export const N=160,CEL=.1625,LADO=N*CEL;
const C2=Math.pow(1.45/60/CEL,2),AMORT=.9935;
let a=new Float32Array(N*N),b=new Float32Array(N*N),ox=0,oz=0,listo=false,ac=0,activo=false,energia=0,fase=0;
let muro=new Uint8Array(N*N);const borde=new Float32Array(N),px=new Uint8Array(N*N*4).fill(128);
for(let i=0;i<N;i++){const d=Math.min(i,N-1-i)/14;borde[i]=d>=1?1:.86+.14*d*d*(3-2*d)}   // esponja: en el borde de la rejilla la onda se apaga y no rebota
const tex=(()=>{const mr=Math.random;let q=.283;Math.random=()=>(q=(q*997.13+.731)%1);try{const t=new THREE.DataTexture(px,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}finally{Math.random=mr}})();
/* onP: esquina x,z · 1/lado · fuerza */
export const ON={T:{value:tex},P:{value:new THREE.Vector4(0,0,1/LADO,0)}};
export const ONU={onT:ON.T,onP:ON.P};
export const ONGLSL=`uniform sampler2D onT;uniform vec4 onP;
 /* xy: pendiente · z: altura (crestas +, valles −) */
 vec3 ondas(vec2 w){if(onP.w<.01)return vec3(0.);vec2 q=(w-onP.xy)*onP.z;vec2 e=min(q,1.-q);float m=min(e.x,e.y);if(m<=0.)return vec3(0.);
  /* dos lecturas en diagonal: disimulan la rejilla */
  vec3 g=texture2D(onT,q+.0014).rgb*.5+texture2D(onT,q-.0014).rgb*.5-.50196;return g*2.*onP.w*smoothstep(0.,.07,m);}`;
/* empuja el agua en (x,z): r radio (m), f fuerza. Devuelve false si queda fuera de la rejilla */
export function empuja(x,z,r,f){if(!activo)return false;const i=(x-ox)/CEL,j=(z-oz)/CEL;if(i<4||j<4||i>N-5||j>N-5)return false;const R=Math.max(1.5,r/CEL),n=Math.ceil(R);
  for(let v=-n;v<=n;v++)for(let u=-n;u<=n;u++){const X=Math.round(i)+u,Y=Math.round(j)+v;if(X<1||Y<1||X>N-2||Y>N-2)continue;const d=Math.hypot(X-i,Y-j)/R;if(d<1){const c=.5+.5*Math.cos(d*Math.PI);b[Y*N+X]-=f*c;a[Y*N+X]-=f*c*.5}}
  energia=1;return true}
/* onda suelta (remo, gota, pez): la simulación la hace suya si cae dentro */
export const gota=(x,z,size,amp)=>empuja(x,z,.2+.16*size,(.042+.055*size)*amp);
/* tierra(x,z) → true si ahí no hay agua. Al correr la rejilla (di,dj celdas) solo se preguntan las celdas que entran: rehacer las 25 mil eran 6 ms
   de golpe cada dos metros, un tironcito periódico al navegar */
let mu2=new Uint8Array(N*N),libre=new Float32Array(N*N);
function mapa(tierra,di=N,dj=N){const v=mu2;mu2=muro;muro=v;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const p=i+di,q=j+dj;if(p>=0&&q>=0&&p<N&&q<N){muro[j*N+i]=mu2[q*N+p];continue}const m=tierra(ox+i*CEL,oz+j*CEL)?1:0;muro[j*N+i]=m;if(m){a[j*N+i]=b[j*N+i]=0}}}
function mueve(nx,nz,tierra){const di=Math.round((nx-ox)/CEL),dj=Math.round((nz-oz)/CEL);
  if(!listo||Math.abs(di)>=N||Math.abs(dj)>=N){a.fill(0);b.fill(0);ox=nx;oz=nz;listo=true;mapa(tierra)}
  else{for(const k of[0,1]){const s=k?b:a,d=libre;d.fill(0);for(let j=0;j<N;j++){const q=j+dj;if(q<0||q>=N)continue;const i0=Math.max(0,-di),i1=Math.min(N,N-di);if(i1>i0)d.set(s.subarray(q*N+i0+di,q*N+i1+di),j*N+i0)}libre=s;if(k)b=d;else a=d}ox+=di*CEL;oz+=dj*CEL;mapa(tierra,di,dj)}}
function paso(){for(let j=1;j<N-1;j++){const by=borde[j]*AMORT;for(let i=1,q=j*N+1;i<N-1;i++,q++){if(muro[q])continue;const h=b[q],
    /* pared: la celda de tierra devuelve la misma altura, y la onda rebota */
    l=muro[q-1]?h:b[q-1],r=muro[q+1]?h:b[q+1],u=muro[q-N]?h:b[q-N],d=muro[q+N]?h:b[q+N];a[q]=(2*h-a[q]+C2*(l+r+u+d-4*h))*1}
    for(let i=1,q=j*N+1;i<N-1;i++,q++)a[q]=b[q]+(a[q]-b[q])*by*borde[i]}
  const t=a;a=b;b=t}
/* fuera: apaga y olvida (calidad baja, interiores) */
export function ondasFin(){activo=false;listo=false;ON.P.value.w=0}
/* cx,cz: centro deseado · casco: {x,z,psi,v} o null · fuerza: 0..1 */
export function ondasPaso(dt,cx,cz,casco,fuerza,tierra){activo=true;const nx=cx-LADO/2,nz=cz-LADO/2;if(!listo||Math.hypot(nx-ox,nz-oz)>2)mueve(nx,nz,tierra);
  ac=Math.min(ac+dt,.068);let n=0;while(ac>=1/60&&n<4){ac-=1/60;n++;
    /* el casco hunde el agua donde está: al avanzar, la presión se mueve con él y deja la estela */
    if(casco&&casco.v>.12){const s=Math.sin(casco.psi),c=-Math.cos(casco.psi),k=Math.min(casco.v,4.5)*Math.min(1,.45+casco.v*.2)*.0031*(.45+.75*Math.sin(fase+=.155));   /* el casco cabecea: en vez de un solo frente salen crestas sucesivas */
      for(const [d,w,f] of[[2.7,.3,1.5],[1.6,.42,.7],[.2,.5,.35],[-1.4,.45,-.5],[-2.5,.34,-1.1]])empuja(casco.x+s*d,casco.z+c*d,w,k*f)}
    if(energia>0)paso()}
  /* La simulación va a 60 pasos fijos y la pantalla no: sin mezclar, unos cuadros avanzan un paso, otros dos y otros ninguno, y la estela camina a saltos.
     Se dibuja el estado intermedio entre los dos últimos pasos, en todos los cuadros */
  if(energia>0){const al=Math.min(1,ac*60),B=libre;for(let i=0;i<N*N;i++)B[i]=a[i]+(b[i]-a[i])*al;
    let e=0;for(let j=1;j<N-1;j++)for(let i=1,q=j*N+1;i<N-1;i++,q++){let gx=0,gz=0;if(!muro[q]){const h=B[q];gx=(muro[q+1]?h:B[q+1])-(muro[q-1]?h:B[q-1]);gz=(muro[q+N]?h:B[q+N])-(muro[q-N]?h:B[q-N]);e+=Math.abs(gx)+Math.abs(gz)}
      /* raíz con signo: las ondas suaves se ven y las fuertes no saturan */
      const x=gx*24,z=gz*24,p=q*4,y=muro[q]?0:B[q]*45;px[p+2]=128+127*y/(1+Math.abs(y));px[p]=128+127*x/(1+Math.abs(x));px[p+1]=128+127*z/(1+Math.abs(z))}
    if(e<.4){energia=0;a.fill(0);b.fill(0);px.fill(128)}tex.needsUpdate=true}
  ON.P.value.set(ox+CEL/2,oz+CEL/2,1/LADO,fuerza)}
export const _ondas={get e(){return energia},get max(){let m=0;for(const v of b)m=Math.max(m,Math.abs(v));return m}};
