/* caustica.js — cáusticas: la red de luz que las ondas enfocan.
   La textura no está dibujada a mano: se lanzan ~260 mil rayos a través de una superficie ondulada que se repite sin costura y se cuenta dónde caen.
   En el sombreador una segunda copia, más grande y con otro rumbo, tuerce a la primera; así la red se estira y se cierra sin repetirse.
   Solo se ve bajo el agua: en el fondo del río y de los estanques. Lo que está fuera (canoa, rocas, pilares, muelles) se ilumina con sol, cielo y sombras suaves.
   Movimiento lento, media constante y tope de brillo: nada destella (WCAG 2.3.1). */
import * as THREE from 'three';
const N=256;
let media=.39;
function crea(){const O=[[1,2,.9],[2,-1,2.1],[-3,1,4.4],[3,2,.3],[-2,-3,5.2],[4,-1,1.7],[1,-4,3.3],[-4,-3,2.8],[5,2,.6],[-2,5,4.9]],Q=512,f=new Float32Array(N*N),W=6.28318;
  /* cada onda desvía el rayo según su pendiente; las tablas por eje evitan calcular un seno por rayo y onda */
  const T=O.map(([a,b,p])=>{const X=new Float32Array(Q*2),Y=new Float32Array(Q*2);for(let i=0;i<Q;i++){const u=i/Q*W;X[i*2]=Math.cos(a*u+p);X[i*2+1]=Math.sin(a*u+p);Y[i*2]=Math.cos(b*u);Y[i*2+1]=Math.sin(b*u)}const k=Math.hypot(a,b);return[X,Y,a/k,b/k,.021/Math.pow(k,.55)]});
  for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){let gx=0,gy=0;for(const [X,Y,a,b,m] of T){const c=(X[x*2]*Y[y*2]-X[x*2+1]*Y[y*2+1])*m;gx+=c*a;gy+=c*b}
    const px=((x/Q+gx)%1+1)%1*N,py=((y/Q+gy)%1+1)%1*N,ix=px|0,iy=py|0,fx=px-ix,fy=py-iy,jx=(ix+1)%N,jy=(iy+1)%N,i=ix%N,j=iy%N;
    f[j*N+i]+=(1-fx)*(1-fy);f[j*N+jx]+=fx*(1-fy);f[jy*N+i]+=(1-fx)*fy;f[jy*N+jx]+=fx*fy}
  const e=N*N/(Q*Q),d=new Uint8Array(N*N),at=(x,y)=>f[((y+N)%N)*N+(x+N)%N];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=(at(x,y)*4+(at(x+1,y)+at(x-1,y)+at(x,y+1)+at(x,y-1))*2+at(x+1,y+1)+at(x-1,y-1)+at(x+1,y-1)+at(x-1,y+1))/16*e;d[y*N+x]=Math.min(255,255*(1-Math.exp(-v*.55)))}
  let s=0;for(let i=0;i<N*N;i++)s+=d[i];media=s/(N*N)/255;
  const t=new THREE.DataTexture(d,N,N,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
/* K: fuerza de la luz, tiempo, altura del agua, fuerza sobre objetos · R,S: cauce junto a la cámara (cúbica del centro; origen, semiancho, su pendiente, media de la textura)
   P: estanque activo (x,z,radio; radio 0 = se usa el río) · L: hacia la luz */
export const CA={T:{value:crea()},K:{value:new THREE.Vector4(0,0,0,0)},R:{value:new THREE.Vector4()},S:{value:new THREE.Vector4(0,1,0,media)},P:{value:new THREE.Vector4()},L:{value:new THREE.Vector3(0,1,0)}};
export const CAU={caT:CA.T,caK:CA.K,caR:CA.R,caS:CA.S,caP:CA.P,caL:CA.L};
export const CAGLSL=`
#ifndef U_CAUS
#define U_CAUS
uniform sampler2D caT;uniform vec4 caK,caR,caS,caP;uniform vec3 caL;
 vec2 caA(vec2 p){return p*.17+caK.y*vec2(.013,.008);}
 vec2 caB(vec2 p){return vec2(p.y,-p.x)*.09+caK.y*vec2(-.008,.010)+.37;}
 vec2 caT2(vec2 p,float b){return caA(p)+(b-caS.w)*vec2(.13,-.11);}
 /* cuánto se aparta la luz de su media (−, 0, +); lejos los mipmaps la llevan sola a cero */
 float caus(vec2 p){return texture2D(caT,caT2(p,texture2D(caT,caB(p)).r)).r-caS.w;}
 /* distancia a la orilla: negativa dentro del cauce */
 float orilla(vec3 w){float u=clamp(-w.z-caS.x,-60.,60.);return abs(w.x-(caR.x+u*(caR.y+u*(caR.z+u*caR.w))))-caS.y-caS.z*u;}
#endif
`;
const suav=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* luz: hacia el sol o la luna · sol/luna: 0..1 · nubes: 0..1 · calma: movimiento reducido */
export function causticas(dt,luz,sol,luna,nubes,obj,calma){const K=CA.K.value,y=Math.max(luz.y,0);K.x=(sol*suav(.02,.3,y)+luna*.25*suav(.05,.4,y))*(1-.75*nubes);K.y+=dt*(calma?.35:1.5);K.w+=(obj-K.w)*Math.min(1,dt*1.5);if(K.w<.004)K.w=0;
  CA.L.value.copy(luz).normalize()}
/* río: cúbica por cuatro puntos del cauce alrededor de la cámara */
export function causeRio(s,cx,hw,y){const h=20,a=cx(s-3*h),b=cx(s-h),c=cx(s+h),d=cx(s+3*h),R=CA.R.value;
  const e1=(b+c)/2,e3=(a+d)/2,o1=(c-b)/(2*h),o3=(d-a)/(6*h);R.z=(e3-e1)/(8*h*h);R.x=e1-R.z*h*h;R.w=(o3-o1)/(8*h*h);R.y=o1-R.w*h*h;
  CA.S.value.x=s;CA.S.value.y=hw(s);CA.S.value.z=(hw(s+h)-hw(s-h))/(2*h);CA.P.value.z=0;CA.K.value.z=y}
export function causeEstanque(x,z,r,y){CA.P.value.set(x,z,r,0);CA.K.value.z=y}
