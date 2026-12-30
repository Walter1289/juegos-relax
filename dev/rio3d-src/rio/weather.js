/* Clima: niebla por tramos, bancos de niebla, llovizna, montañas de tinta del horizonte y ajuste de luz/niebla. */
import {AT3} from '../atmosfera.js';
import {SSS} from '../translucidez.js';
import {NV,NVU,NVPARS,PIE} from '../niebla.js';
import {MOJ,mojar} from '../relieve.js';
import {A} from '../audio-rio.js';
import * as THREE from 'three';
import {vn,sm,clamp,lerp,hash} from './util.js';
import {S,P} from './state.js';
import {mistAt,cx,hw,SE} from './world.js';
import {glowTex,scene,hemi,dir,cam} from './core.js';
import {env,water,sky} from './env.js';
import {spawnRipple,rippleMat} from './ripples.js';
import {toast} from './hud.js';
import {FU,DITHER} from '../fogfx.js';
import {SU} from './skyfx.js';
/* ====== AMBIENTE: niebla por tramos, llovizna, montañas ====== */
// bancos de niebla bajos
const MS=0,mists=[];for(let i=0;i<MS;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,fog:false,color:0xffffff}));m.scale.set(70,24,1);m.renderOrder=3;scene.add(m);mists.push(m)}
// lluvia
const RN=800,rainG=new THREE.BufferGeometry(),rainP=new Float32Array(RN*6),rv=[];
for(let i=0;i<RN;i++)rv.push([Math.random()*40-20,Math.random()*14,Math.random()*40-24]);
rainG.setAttribute('position',new THREE.BufferAttribute(rainP,3));
const rainM=new THREE.LineBasicMaterial({color:0xdde8ff,transparent:true,opacity:0,depthWrite:false});
const rainL=new THREE.LineSegments(rainG,rainM);rainL.frustumCulled=false;rainL.visible=false;rainL.layers.set(1);scene.add(rainL);
export const W={rain:0,target:0,t:50,on:false,snow:!!SE.wx.snow};
const WX=SE.wx;
// nieve (invierno): copos suaves que se mecen, en lugar de la lluvia
const SN=1500,snG=new THREE.BufferGeometry(),snP=new Float32Array(SN*3),sv=[];
for(let i=0;i<SN;i++)sv.push([Math.random()*44-22,Math.random()*14,Math.random()*44-26,Math.random()*6.28,.7+Math.random()*.9]);
snG.setAttribute('position',new THREE.BufferAttribute(snP,3));
const snTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
const snM=new THREE.PointsMaterial({map:snTex,color:0xffffff,size:.27,transparent:true,opacity:0,depthWrite:false,fog:false,sizeAttenuation:true});
const snL=new THREE.Points(snG,snM);snL.frustumCulled=false;snL.visible=false;snL.layers.set(1);scene.add(snL);
// montañas kársticas de tinta en el horizonte
const ridges=[[480,150,.55,3.1],[545,200,.4,7.7],[610,260,.28,12.9]].map(([r,hb,t,seed],nR)=>{
  const N=220,pos=new Float32Array((N+1)*2*3),idx=[];
  for(let i=0;i<=N;i++){const th=i/N*Math.PI*2,c=Math.cos(th),s=Math.sin(th);
    const n1=vn(c*2.2+seed,s*2.2+seed),n2=vn(c*8+seed*2,s*8+seed),sp=Math.pow(Math.max(0,n2-.5)/.5,1.4);
    const h=hb*(.3+.55*Math.pow(n1,1.5)+.9*sp);
    pos.set([c*r,-40,s*r,c*r,h,s*r],i*6);if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,
    uniforms:{col:{value:new THREE.Color()},hor:{value:new THREE.Color()},hm:{value:hb*1.3},...NVU},
    vertexShader:'varying float vY;varying vec3 vNW;void main(){vY=position.y;vNW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*'+(.99998-nR*.00001).toFixed(5)+';}',
    fragmentShader:`varying float vY;varying vec3 vNW;uniform vec3 col,hor;uniform float hm;${NVPARS}void main(){vec3 c=mix(hor,col,smoothstep(hm*.04,hm*.75,vY));c=mix(c,nvC,nieblaVol(cameraPosition,normalize(vNW-cameraPosition),130.));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
${DITHER}
}`}));
  m.renderOrder=2;/* tras lo opaco, pegadas al fondo del volumen: solo se calcula lo que queda a la vista */m.frustumCulled=false;m.layers.set(1);m.userData.t=t;scene.add(m);return m});
export const _c=new THREE.Color(),_c2=new THREE.Color();
let nvIni=0;
/* mirador alto (la torre del castillo): 0 a ras del río … 1 arriba. Desde ahí lo que importa es ver el valle: la bruma se abre hasta unos 150 m y solo
   cierra al fondo, antes de donde termina el terreno (unos 195 m a los lados). terrain.js centra entonces su ventana: igual de río a un lado que al otro */
export const ALTO={k:0};
export function weather(dt,s){
  // ciclo de llovizna
  if(S.started){W.t-=dt;if(W.t<=0){W.target=W.target?0:WX.max;const r=W.target?WX.on:WX.off;W.t=r[0]+Math.random()*r[1];if(W.target)toast(WX.msg)}}
  W.rain+=(W.target-W.rain)*Math.min(1,dt*.25);
  mojar(dt,W.snow||S.indoor?0:Math.min(1,W.rain*1.25));MOJ.value.y=0;
  const on=W.rain>.15;if(on!==W.on){W.on=on;A.rain(on,W.snow)}
  const dawn=1-sm(.08,.3,S.tod);
  const f=clamp(Math.max(mistAt(s)*.95,W.rain*(.4+WX.fog),dawn*.4,.2));W.fog=f;
  const al=S.visit?sm(12,26,cam.position.y):0,salta=Math.abs(al-ALTO.k)>.3;ALTO.k=PIE.value=al;const cla=al*(1-.25*W.rain);
  scene.fog.near=lerp(lerp(22,5,f),125,cla);scene.fog.far=lerp(lerp(250,85,f),240,cla);AT3.K.value.y*=1-.55*al;
  _c.set(0xe6e4ee).multiplyScalar(1-env.night*.7);scene.fog.color.copy(env.fog).lerp(_c,f*.55);
  const u=water.material.uniforms;u.fogN.value=scene.fog.near;u.fogF.value=scene.fog.far;u.fog.value.copy(scene.fog.color);u.ruf.value=W.snow?0:(W.rain||0);rippleMat.uniforms.fogF.value=scene.fog.far;
  sky.material.uniforms.hor.value.lerp(scene.fog.color,f*.8);sky.material.uniforms.top.value.lerp(scene.fog.color,f*.35);
  SU.mist.value=f;SU.cover.value=clamp(.24+.16*Math.sin(P.t*.012)+W.rain*.55+f*.2);   // nubes: cielo más cubierto con llovizna y bruma
  hemi.intensity*=1-.22*WX.dim*W.rain;dir.intensity*=1-.45*WX.dim*W.rain;SSS.value.w*=1-.75*W.rain;
  // niebla de calidad: parámetros compartidos por todos los materiales (ver fogfx.js)
  {const sd=sky.material.uniforms.sunDir.value;FU.sunDir.value.copy(sd).normalize();
    _c.copy(env.sun).convertLinearToSRGB();FU.sunCol.value.set(_c.r,_c.g,_c.b);
    FU.misc.value.x=.55*(1-env.night)*clamp(1.25-Math.abs(FU.sunDir.value.y)*1.3,.25,1);
    FU.misc.value.y=lerp(.15,.07,f);FU.misc.value.z=.5+.4*f;FU.misc.value.w=P.t}
  // montañas
  ridges.forEach(m=>{m.position.set(P.px,0,P.pz);const t=m.userData.t;
    _c.copy(env.hor);_c2.copy(env.top).multiplyScalar(.55).lerp(_c.set(0x7b86a8).multiplyScalar(1-env.night*.75),.45);
    m.material.uniforms.col.value.copy(env.hor).lerp(_c2,1-t).lerp(AT3.C.value,.4*t*(1-env.night)).lerp(scene.fog.color,f*.75).multiplyScalar(1-.2*AT3.K.value.x);
    m.material.uniforms.hor.value.copy(sky.material.uniforms.hor.value)});
  /* niebla volumétrica: bancos bajos y abiertos al amanecer, pareja y alta con lluvia, fina de noche; bajo techo casi no entra */
  {const T=S.tod,am=sm(.04,.13,T)*(1-sm(.22,.34,T)),at=sm(.52,.64,T)*(1-sm(.68,.76,T)),k=(.004+.062*am+.018*at+.014*env.night+.036*mistAt(s)+.016*W.rain)*(S.indoor?.12:1)*(1-.92*cla),r=salta?1:Math.min(1,dt*.8),A=NV.A.value;
   if(!nvIni){nvIni=1;A.x=k}A.x+=(k-A.x)*r;A.y+=(2.3+1.5*am+2.6*W.rain-A.y)*r;A.w+=(Math.min(.85,W.rain*.95)-A.w)*r;A.z+=dt*((window.UX&&UX.calm&&UX.calm())?.3:1);
   NV.B.value.z=.028+Math.min(.08,A.x*1.4);NV.C.value.copy(scene.fog.color).multiplyScalar(1.12)}
  if(MS){const base=Math.floor(s/25)-2;
  for(let j=0;j<MS;j++){const i=base+j,sp=mists[((i%MS)+MS)%MS],ss=i*25;
    const x=cx(ss)+(hash(i,3)-.5)*hw(ss)*1.5;sp.position.set(x+Math.sin(P.t*.05+i)*3,1.2+hash(i,4)*2.2,-ss);
    const dx=sp.position.x-P.px,dz=sp.position.z-P.pz,d=Math.hypot(dx,dz);
    sp.material.opacity=f*.38*(1-.85*cla)*sm(6,22,d)*(1-sm(300,380,d))*(.7+.3*hash(i,5));sp.material.color.copy(scene.fog.color).multiplyScalar(1.05)}}
  // nieve
  snL.visible=W.snow&&W.rain>.03&&!S.indoor;snM.opacity=.9*Math.min(1,W.rain*1.4)*(1-env.night*.25);
  if(snL.visible){for(let i=0;i<SN;i++){const v=sv[i];v[1]-=(.9+.7*v[4])*dt*(1+.5*(W.rain||0));if(v[1]<0){v[1]=13+Math.random()*2;v[0]=Math.random()*44-22;v[2]=Math.random()*44-26}
    snP[i*3]=P.px+v[0]+Math.sin(P.t*.55*v[4]+v[3])*.9;snP[i*3+1]=v[1];snP[i*3+2]=P.pz+v[2]+Math.cos(P.t*.4+v[3])*.6}snG.attributes.position.needsUpdate=true}
  // lluvia
  rainL.visible=!W.snow&&W.rain>.03;rainM.opacity=.3*W.rain;
  if(rainL.visible){for(let i=0;i<RN;i++){const v=rv[i];v[1]-=16*dt;if(v[1]<0){v[1]=13+Math.random()*2;v[0]=Math.random()*40-20;v[2]=Math.random()*40-24}
    const x=P.px+v[0],z=P.pz+v[2];rainP.set([x,v[1],z,x-.05,v[1]+.65,z],i*6)}rainG.attributes.position.needsUpdate=true;
    {let n=dt*26*W.rain;while(Math.random()<n){n-=1;spawnRipple(P.px+(Math.random()-.5)*26,P.pz-Math.random()*22+4,.26+Math.random()*.22,1.3+Math.random()*.6,1)}}}
}
