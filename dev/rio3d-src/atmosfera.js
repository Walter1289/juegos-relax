/* atmosfera.js — dispersión atmosférica (Rayleigh + Mie + ozono), compartida por los dos juegos.
   El color del cielo se integra de verdad: cada rayo recorre la atmósfera y suma la luz que el aire desvía hacia el ojo, menos la que se pierde en el camino.
   · Rayleigh (moléculas): el azul se desvía mucho más que el rojo → cielo azul de día, sol y horizonte rojos cuando la luz cruza más aire.
   · Mie (polvo y humedad): halo ancho y blanco alrededor del sol. · Ozono: absorbe el naranja y deja el violeta del crepúsculo.
   Hacerlo por píxel sería caro; se calcula en una tabla de 48×32 (rumbo respecto al sol × altura) en la CPU, dos filas por fotograma, y el cielo y el agua la leen.
   Se mezcla con la paleta pintada del juego: la física pone cómo cambia el color hacia el sol y el horizonte; la paleta, el ánimo de cada hora. */
import {marca} from './traza.js';
import * as THREE from 'three';
const W=48,H=32,Rt=6360,Ra=6430,BR=[.0058,.0135,.0331],BM=.0024,OZ=[.00065,.00188,.00009],HR=8,HM=1.3,{exp,sqrt,max,min,cos,sin,PI,pow,abs}=Math;
/* tabla de transmitancia hacia fuera: altura × coseno cenital (una vez al arrancar) */
const TH=16,TM=64,TT=new Float32Array(TH*TM*3);
const largo=(r,mu,R)=>{const d=r*r*(mu*mu-1)+R*R;return d<0?-1:-r*mu+sqrt(d)};
for(let i=0;i<TH;i++)for(let j=0;j<TM;j++){const h=(Ra-Rt)*pow(i/(TH-1),2),r=Rt+h,mu=j/(TM-1)*1.35-.35,L=largo(r,mu,Ra),g=r*r*(mu*mu-1)+Rt*Rt,suelo=mu<0&&g>0&&-r*mu-sqrt(g)>0;let a=0,b=0,o=0;
  for(let k=0;k<24;k++){const t=(k+.5)/24*L,z=max(0,sqrt(r*r+t*t+2*r*mu*t)-Rt);a+=exp(-z/HR);b+=exp(-z/HM);o+=max(0,1-abs(z-25)/15)}a*=L/24;b*=L/24;o*=L/24;
  for(let c=0;c<3;c++)TT[(i*TM+j)*3+c]=suelo?exp(-(BR[c]*a+BM*1.1*b+OZ[c]*o))*max(0,1+(mu+sqrt(max(0,1-Rt*Rt/(r*r))))*40):exp(-(BR[c]*a+BM*1.1*b+OZ[c]*o))}
const tr=(h,mu,c)=>{const y=min(TH-1.001,sqrt(max(0,h)/(Ra-Rt))*(TH-1)),x=min(TM-1.001,max(0,(mu+.35)/1.35*(TM-1))),i=y|0,j=x|0,u=x-j,v=y-i,q=(i*TM+j)*3+c,p=q+TM*3;return(TT[q]*(1-u)+TT[q+3]*u)*(1-v)+(TT[p]*(1-u)+TT[p+3]*u)*v};
const col=[0,0,0];
/* luz que llega por un rayo de altura sy (seno) y rumbo az respecto al sol; sol = altura angular */
function rayo(sy,az,sol){const cv=sqrt(1-sy*sy),ss=sin(sol),sc=cos(sol),nu=cv*sc*cos(az)+sy*ss,r0=Rt+.4,L=largo(r0,sy,Ra),N=14,pr=.0597*(1+nu*nu),g=.76,pm=.1194*(1-g*g)*(1+nu*nu)/((2+g*g)*pow(1+g*g-2*g*nu,1.5));let a=0,b=0,o=0,p=0;col[0]=col[1]=col[2]=0;
  for(let k=1;k<=N;k++){const t=L*pow(k/N,2.2),d=t-p,m=(t+p)/2;p=t;const r=sqrt(r0*r0+m*m+2*r0*sy*m),h=r-Rt,eR=exp(-h/HR)*d,eM=exp(-h/HM)*d;a+=eR/2;b+=eM/2;const eO=max(0,1-abs(h-25)/15)*d;o+=eO/2;
    const ms=(r0*ss+m*nu)/r;   // coseno cenital del sol en el punto
    for(let c=0;c<3;c++){const T=exp(-(BR[c]*a+BM*1.1*b+OZ[c]*o)),s=tr(h,ms,c);
      /* + dispersión múltiple aproximada: luz que ya rebotó y llega de todas partes */
      col[c]+=T*(s*(BR[c]*eR*pr+BM*eM*pm)+tr(h,min(1,ms+.22),c)*(BR[c]*eR+BM*eM*.6)*.034)}
    a+=eR/2;b+=eM/2;o+=eO/2}}
const dat=new Uint16Array(W*H*4),val=new Float32Array(W*H*3),hf=THREE.DataUtils.toHalfFloat;
const tex=(()=>{const mr=Math.random;let q=.631;Math.random=()=>(q=(q*997.13+.731)%1);try{const t=new THREE.DataTexture(dat,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}finally{Math.random=mr}})();
/* atK: x mezcla con la paleta, y densidad de la perspectiva aérea (1/m) · atC: color del aire entre la cámara y lo lejano */
export const AT3={T:{value:tex},K:{value:new THREE.Vector2(0,0)},C:{value:new THREE.Color()}};
export const ATU={atT:AT3.T,atK:AT3.K,atC:AT3.C};
function fila(j,sol){const v=j/(H-1),sy=max(.004,v*v);for(let i=0;i<W;i++){rayo(sy,i/(W-1)*PI,sol);const q=j*W+i;const Q=[0,1,2].map(c=>1-exp(-col[c]*EXPO)),y=Q[0]*.3+Q[1]*.55+Q[2]*.15;for(let c=0;c<3;c++){const l=max(0,y+(Q[c]-y)*1.4);val[q*3+c]=l;dat[q*4+c]=hf(l)}   /* algo más de saturación: el estilo es de acuarela */dat[q*4+3]=15360}}
let EXPO=13,ult=9,f=0;const A=new THREE.Color(),B=new THREE.Color(),D=new THREE.Color();
const prom=(o,j0,j1)=>{let r=0,g=0,b=0,n=0;for(let j=j0;j<=j1;j++)for(let i=4;i<W;i+=4){const q=(j*W+i)*3;r+=val[q];g+=val[q+1];b+=val[q+2];n++}return o.setRGB(r/n,g/n,b/n)};
/* sy: altura del sol (seno) · env: paleta de la hora, que se acerca a la física · turbio: 0..1 lluvia y bruma */
export function atmosfera(sy,env,turbio=0){
  /* bajo el horizonte el sol del juego se hunde muy rápido: se frena para que el crepúsculo dure lo que dura en la paleta */
  const sol=sy>0?Math.asin(sy)*1.05:Math.max(-.16,sy*.3);EXPO=13+20*max(0,min(1,(.12-sy)*3));
  if(abs(sol-ult)>.03){marca('cielo entero');for(let j=0;j<H;j++)fila(j,sol);ult=sol;f=0;tex.needsUpdate=true}
  else{fila(f,sol);fila(f+1,sol);f+=2;if(f>=H){f=0;ult=sol;tex.needsUpdate=true;marca('cielo')}}
  const dia=1-env.night,k=dia*dia*(1-.75*turbio);/* al alba y al ocaso manda más la paleta: sus rosas y violetas son del juego */
  const ras=1-.6*max(0,1-abs(sy-.02)/.3);AT3.K.value.x=.62*k*ras;
  prom(A,1,5);prom(B,18,27);env.hor.lerp(A,.34*k*ras);env.top.lerp(B,.4*k*ras);env.fog.lerp(D.copy(A).lerp(env.fog,.35),.3*k);
  /* aire: azulado de día, del color del horizonte al atardecer */
  AT3.C.value.copy(env.hor).lerp(env.top,.45);AT3.K.value.y=(.0014+.0016*k)*(1-.6*env.night)}
/* para el cielo y su reflejo */
export const ATGLSL=`uniform sampler2D atT;uniform vec2 atK;
 vec3 cieloAtm(vec3 d,vec3 pal){if(atK.x<.01)return pal;vec2 sa=normalize(sunDir.xz),da=normalize(d.xz+vec2(1e-5));float az=acos(clamp(dot(sa,da),-1.,1.))/3.14159;
  vec3 a=texture2D(atT,vec2(az*${((W-1)/W).toFixed(5)}+${(.5/W).toFixed(5)},sqrt(clamp(d.y,0.,1.))*${((H-1)/H).toFixed(5)}+${(.5/H).toFixed(5)})).rgb;return mix(pal,a,atK.x);}`;
/* perspectiva aérea: el azul se dispersa antes que el rojo, así lo lejano pierde calidez y se vuelve azulado antes de entrar en la niebla */
export const AEREA=`{vec3 aeT=exp(-aeL*atK.y*vec3(.42,1.,2.1));COL=COL*aeT+atC*(1.-aeT);}`;
