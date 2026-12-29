/* salto.js — saltos de agua: mapas de flujo, bruma y salpicaduras.
   · Mapa de flujo: textura que guarda hacia dónde y con qué fuerza corre el agua en cada punto. No se pinta: se sueltan miles de gotas
     que caen y esquivan salientes (cortina), o se suma una fuente, un desagüe y las piedras que estorban (poza y arroyo).
     El sombreador arrastra el ruido por ese mapa en dos fases que se relevan, así el dibujo fluye sin estirarse nunca del todo.
   · Bruma: pocos velos grandes que nacen al pie, suben, se abren y los lleva el aire.
   · Salpicaduras: gotas con tiro parabólico calculado entero en la GPU; la CPU no toca nada por fotograma.
   Sin destellos: brillos con tope y movimiento continuo; con «menos movimiento» todo va más lento (WCAG 2.3.1). */
import * as THREE from 'three';
import {NU,gn} from '../noise.js';
import {FLUYE} from '../flujo.js';
import {glowTex} from './core.js';
import {hash} from './util.js';
/* t: tiempo · luz: color de la luz ambiente · bru: color de la bruma · nie: color de la niebla del fondo */
export const SAL={t:{value:0},luz:{value:new THREE.Color(1,1,1)},nie:{value:new THREE.Color(0xdde4ee)},n:{value:1}};
const DT=(d,w,h,rep)=>{const mr=Math.random;let q=.417+w*.0013+h*.0007;Math.random=()=>(q=(q*997.13+.731)%1);let t;try{t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat)}finally{Math.random=mr}
  t.magFilter=t.minFilter=THREE.LinearFilter;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
const b8=v=>Math.max(0,Math.min(255,Math.round(v*255)));
/* ---------- cortina: rg = rumbo · b = caudal · a = espuma ---------- */
const CW=64,CH=96,memo=new Map();
/* salientes que parten la cortina: x de lado a lado, y desde arriba, a medio ancho. Los usan el mapa y las piedras que se ven */
export const salientes=sem=>{const r=i=>hash(sem,i+.5);return Array.from({length:7},(_,i)=>({x:.12+.76*r(i),y:.16+.68*r(i+20),a:.05+.07*r(i+40)}))};
export const mapaCortina=sem=>{const g=cortinaPorPartes(sem);let r;do r=g.next();while(!r.done);return r.value};
export function* cortinaPorPartes(sem){if(memo.has(sem))return memo.get(sem);
  const n=CW*CH,q=new Float32Array(n),vx=new Float32Array(n),es=new Float32Array(n),r=i=>hash(sem,i+.5),pie=salientes(sem);
  for(let i=0;i<2600;i++){if(i%130===129)yield;const h=r(i+100),c=[.24,.5,.77][i%3];let x=i%5?c+(h-.5)*.36*(.5+r(i+3000)):.06+.88*h,u=0;
    for(let y=0;y<1;y+=1/CH){let choca=0;for(const p of pie){const dy=p.y-y,dx=x-p.x;if(dy>0&&dy<.09&&Math.abs(dx)<p.a){u+=(dx<0?-1:1)*(1-Math.abs(dx)/p.a)*.0032;choca=1-dy/.09}}
      u+=(c-x)*.00016;u*=.965;x+=u;if(x<.01||x>.99)break;const k=(y*CH|0)*CW+(x*CW|0);q[k]++;vx[k]+=u;es[k]+=choca}}
  const bl=(a,s)=>{for(let e=0;e<s;e++){const o=a.slice();for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){let t=0,w=0;for(const [i,j,m] of[[0,0,4],[1,0,2],[-1,0,2],[0,1,1.5],[0,-1,1.5]]){const X=x+i,Y=y+j;if(X<0||Y<0||X>=CW||Y>=CH)continue;t+=o[Y*CW+X]*m;w+=m}a[y*CW+x]=t/w}}};
  for(const a of[q,vx,es])for(let i=0;i<3;i++){bl(a,1);yield}let mx=0;for(const v of q)mx=Math.max(mx,v);const d=new Uint8Array(n*4);
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const k=y*CW+x,o=((CH-1-y)*CW+x)*4,m=q[k]||1e-3;d[o]=b8(.5+vx[k]/m*38);d[o+1]=b8(.35+.65*Math.sqrt(y/CH));d[o+2]=b8(Math.pow(q[k]/mx*2.1,.6));d[o+3]=b8(es[k]/m*1.5)}
  const t=DT(d,CW,CH);memo.set(sem,t);return t}
const FLUJO='uniform sampler2D noiseTex;'+FLUYE;
export const AGUACAE=new Map();
/* w,h: tamaño en metros */
export function matCortina(sem,w,h){const key=[sem,w,h].join();let m=AGUACAE.get(key);if(m)return m;
  m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:SAL.t,luz:SAL.luz,nie:SAL.nie,noiseTex:NU,flT:{value:mapaCortina(sem)},tam:{value:new THREE.Vector2(w,h)}},
   vertexShader:'varying vec2 vU;varying float vD;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
   fragmentShader:`varying vec2 vU;varying float vD;uniform float t;uniform vec3 luz,nie;uniform vec2 tam;${FLUJO}
   void main(){vec4 m=texture2D(flT,vU);float ca=1.-vU.y;vec2 q=vU*tam;
    vec2 f=vec2((m.r-.5)*1.1,-(.35+m.g*1.5));                       /* rumbo: se abre en los salientes y acelera al bajar */
    vec4 A=fluye(vec2(q.x*.55,q.y*.075),vec2(f.x*.5,f.y*.16),t*.85),B=fluye(vec2(q.x*1.7+.3,q.y*.17),vec2(f.x*1.1,f.y*.34),t*1.15+.3);
    float hilo=A.r*.6+B.r*.55-.08,ed=min(vU.x,1.-vU.x);
    float dens=m.b*1.15+(hilo-.5)*1.5;                               /* donde el caudal es poco, la cortina se rompe en hilos */
    float al=smoothstep(.18,.72,dens)*smoothstep(0.,.05+.09*A.g,ed);
    float labio=smoothstep(.9,1.,vU.y),pie=(1.-smoothstep(0.,.2,vU.y))*(.55+.45*B.r),es=clamp(m.a*(.4+B.g)+pie+labio*.45,0.,1.);
    al=clamp(max(al*.88,(es*.85)*smoothstep(0.,.1,ed)),0.,.95);
    vec3 c=mix(vec3(.42,.68,.76),vec3(.8,.92,.96),smoothstep(.35,.95,hilo+m.b*.2));c=mix(c,vec3(1.),es*.85);c*=luz;
    float fg=smoothstep(60.,210.,vD);gl_FragColor=vec4(mix(c,nie,fg*.85),al*(1.-fg*.45));
#include <colorspace_fragment>
   }`});m.userData.comp=true;AGUACAE.set(key,m);return m}
/* ---------- poza y arroyo: rg = rumbo · b = espuma · a = calado ---------- */
/* los mapas se calculan por filas (generadores): unos milisegundos por fotograma */
const poner=function*(W,H,f){const d=new Uint8Array(W*H*4);for(let y=0;y<H;y++){if(y%6===5)yield;for(let x=0;x<W;x++){const [a,b,e,c]=f((x+.5)/W,(y+.5)/H),o=(y*W+x)*4;d[o]=b8(a*.5+.5);d[o+1]=b8(b*.5+.5);d[o+2]=b8(e);d[o+3]=b8(c)}}return DT(d,W,H)};
/* campo = fuente + desagüe + piedras que apartan la corriente (dipolos) y dejan espuma detrás */
const campo=(P,base,F,S,O)=>{let u=base[0],v=base[1],e=0;for(const [x,y,k] of F){const dx=P[0]-x,dy=P[1]-y,r=dx*dx+dy*dy+.03;u+=dx/r*k;v+=dy/r*k}for(const [x,y,k] of S){const dx=x-P[0],dy=y-P[1],r=dx*dx+dy*dy+.05;u+=dx/r*k;v+=dy/r*k}
  for(const [x,y,R] of O){const dx=P[0]-x,dy=P[1]-y,r=Math.hypot(dx,dy)||1e-3,a=R*R/Math.max(r*r,R*R*.6),n=(u*dx+v*dy)/r;u-=2*n*dx/r*a*.55;v-=2*n*dy/r*a*.55;const l=Math.hypot(u,v)||1,de=(dx*u+dy*v)/l,la=Math.abs(dx*v-dy*u)/l;e+=Math.exp(-Math.pow((r-R)/(R*.35),2))*.6+(de>0?Math.exp(-de/(R*2.6))*Math.max(0,1-la/(R*1.05))*.7:0)}
  return[u,v,e]};
/* poza en coordenadas -1..1. fu: pies del salto · de: desagüe · pi: piedras [x,y,r] */
export const mapaPoza=(fu,de,pi)=>poner(64,64,(U,V)=>{const P=[U*2-1,V*2-1],r=Math.hypot(...P),[u,v,e]=campo(P,[0,0],fu.map(f=>[f[0],f[1],.2]),[[...de,.3]],pi),l=Math.hypot(u,v),k=Math.min(1,l*.75)/(l||1);
  let b=e;for(const f of fu){const d=Math.hypot(P[0]-f[0],P[1]-f[1]);b+=Math.exp(-d*d*11)*.95+Math.exp(-Math.pow((d-.42)/.09,2))*.28}b+=Math.max(0,(r-.86)/.14)*.4+Math.max(0,.4-Math.hypot(P[0]-de[0],P[1]-de[1]))*.7;return[u*k,v*k,Math.min(1,b),1-r*.8]});
/* arroyo: u de orilla a orilla, v aguas abajo. L/W: largo y ancho en metros */
export const mapaArroyo=(W,L,pi)=>poner(48,160,(U,V)=>{const P=[(U-.5)*W,V*L],[u,v,e]=campo(P,[0,1],[],[],pi),b=1-Math.pow(Math.abs(U*2-1),3),n=gn(U*3,V*L*.8)*.5;return[u*.5*b,(.25+.6*v)*b,Math.min(1,e+(1-b)*.35+Math.max(0,n)*.25),b]});
/* ---------- bruma ---------- */
const ROT=`mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}`;
const cuadros=(n,f)=>{const q=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry(),A=new Float32Array(n*3),B=new Float32Array(n*4);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  for(let i=0;i<n;i++){const [a,b]=f(i);A.set(a,i*3);B.set(b,i*4)}g.setAttribute('iP',new THREE.InstancedBufferAttribute(A,3));g.setAttribute('iR',new THREE.InstancedBufferAttribute(B,4));g.instanceCount=n;return g};
const BRM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:SAL.t,luz:SAL.luz,nie:SAL.nie,noiseTex:NU},
  vertexShader:`attribute vec3 iP;attribute vec4 iR;uniform float t;varying vec2 vU,vN;varying float vA;${ROT}
  void main(){float v=fract(t*(.045+.03*iR.x)+iR.y);vU=uv;                                    /* nace pequeño y denso, sube y se abre */
   vec3 c=iP+vec3(sin(t*.21+iR.y*6.3)*.5+v*(iR.x-.5)*2.4,v*(1.3+2.6*iR.z)*(.5+iR.w*.22),(iR.z-.5)*v*3.4);float s=iR.w*(.55+1.05*v);
   vN=uv*.32+vec2(iR.x,iR.y)+vec2(t*.012,-t*.03);vec4 mv=modelViewMatrix*vec4(c,1.);mv.xy+=gira(iR.y*6.3+t*.04*(iR.x-.5))*position.xy*s;
   vA=smoothstep(0.,.16,v)*(1.-smoothstep(.35,1.,v))*smoothstep(1.2,4.,-mv.z)*(1.-smoothstep(45.,120.,-mv.z));gl_Position=vA<.004?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D noiseTex;uniform vec3 luz,nie;varying vec2 vU,vN;varying float vA;
  void main(){float r=length(vU-.5)*2.;if(r>1.)discard;float n=texture2D(noiseTex,vN).r;float a=(1.-r)*(1.-r)*(1.+.6*r)*smoothstep(.22,.75,n+.28*(1.-r))*vA*.8;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.93,.97,1.)*luz,nie,.3),a);
#include <colorspace_fragment>
  }`});BRM.userData.comp=true;
/* pies: [x,y,z,medio ancho en z,fuerza] en el marco del lugar */
export function bruma(h,pies,n,sem=1){let s=0;for(const p of pies)s+=p[4];const m=new THREE.Mesh(cuadros(n,i=>{let q=(i+.5)/n*s,p=pies[0];for(const e of pies){p=e;if((q-=e[4])<=0)break}const r=j=>hash(sem*9+j,i+.5);return[[p[0]+(r(1)-.5)*.8,p[1],p[2]+(r(2)*2-1)*p[3]],[r(3),r(4),r(5),1.6+2.2*r(6)*Math.sqrt(p[4])]]}),BRM);
  m.frustumCulled=false;m.renderOrder=3;m.layers.set(1);m.userData.noMerge=true;m.userData.salto=1;h.add(m);return m}
/* ---------- salpicaduras: cada gota es un cuadro que mira a la cámara y se alarga según su velocidad ---------- */
const GOT=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:SAL.t,luz:SAL.luz,map:{value:glowTex}},
  vertexShader:`attribute vec3 iP;attribute vec4 iR;uniform float t;varying vec2 vU;varying float vA;
  float h(float n){return fract(sin(n)*43758.5453);}
  void main(){float vida=.55+.5*iR.w,q=t/vida+iR.x*7.,v=fract(q),k=floor(q)*3.1+iR.y*50.;                    /* cada vuelta sale con otro tiro */
   float a=h(k)*6.2832,e=.5+1.1*h(k+1.7),u=1.5+2.3*h(k+4.1)*iR.z;vec3 v0=vec3(cos(a)*e,u,sin(a)*e);float s=v*vida;
   vec3 c=iP+vec3((h(k+7.)-.5)*.5,0.,(h(k+9.)-.5)*iR.z)+v0*s-vec3(0.,4.9*s*s,0.);vec3 vel=v0-vec3(0.,9.8*s,0.);
   vec4 mv=modelViewMatrix*vec4(c,1.);vec2 d=(modelViewMatrix*vec4(vel,0.)).xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);
   float r=(.022+.03*h(k+2.3))*(1.-.35*v);mv.xy+=vec2(d.y,-d.x)*position.x*r*2.+d*position.y*r*(2.+min(l,5.)*.9);vU=uv;
   vA=smoothstep(0.,.06,v)*(1.-smoothstep(.72,1.,v))*step(iP.y-.12,c.y)*(1.-smoothstep(28.,46.,-mv.z));gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 luz;varying vec2 vU;varying float vA;void main(){float r=length(vU-.5)*2.;float a=(1.-smoothstep(.35,1.,r))*vA*.8;if(a<.02)discard;gl_FragColor=vec4(vec3(.95,.985,1.)*luz,a);
#include <colorspace_fragment>
  }`});GOT.userData.comp=true;
/* lineas: [x,y,z,medio ancho en z,ímpetu 0..1.4] */
export function salpica(h,lineas,n,sem=1){let s=0;for(const p of lineas)s+=p[3]*p[4];const m=new THREE.Mesh(cuadros(n,i=>{let q=(i+.5)/n*s,p=lineas[0];for(const e of lineas){p=e;if((q-=e[3]*e[4])<=0)break}const r=j=>hash(sem*13+j,i+.5);return[[p[0]+(r(1)-.5)*.5,p[1],p[2]+(r(2)*2-1)*p[3]],[r(3),r(4),p[4],r(5)]]}),GOT);
  m.frustumCulled=false;m.renderOrder=3;m.layers.set(1);m.userData.noMerge=true;m.userData.salto=2;h.add(m);return m}
/* por fotograma: tiempo, luz y cuánto se ve. fx: 0..2 nivel de efectos */
const _p=new THREE.Vector3();
export function saltoPaso(dt,lugares,cam,niebla,noche,tinte,fx,calma){SAL.t.value+=dt*(calma?.45:1);SAL.nie.value.copy(niebla);const k=1-.68*noche;SAL.luz.value.setRGB(k*(.86+.14*tinte.r),k*(.88+.12*tinte.g),k*(.95+.05*tinte.b)+.05*noche);
  for(const [,g] of lugares){const L=g.userData.saltos;if(!L)continue;for(const m of L){m.getWorldPosition(_p);const d=Math.hypot(_p.x-cam.position.x,_p.z-cam.position.z),g2=m.userData.salto===2;m.visible=g2?fx>0&&d<62:d<130;if(m.visible){const N=m.userData.n||(m.userData.n=m.geometry.instanceCount);m.geometry.instanceCount=Math.max(1,Math.round(N*(fx>1?1:fx>0?.6:.5)*(calma&&g2?.5:1)))}}}}
