/* sky.js — cielo y luz de la Cabaña 3D: el mismo cielo del Río (skyfx.js: degradado, nubes, sol, luna, Vía Láctea), su ciclo del día (daycycle.js)
   y su niebla con resplandor (fogfx.js). Cada fotograma reparte la hora entre el cielo, las luces, la niebla y los materiales sin iluminación. */
import {atmosfera} from '../atmosfera.js';
import {SSS,SSC} from '../translucidez.js';
import {NV,NVU,NVPARS} from '../niebla.js';
import * as THREE from 'three';
import {scene,R,RT} from './core.js';
import {clamp,lerp,spr,glowTex} from './util.js';
import {SU,SKYGLSL} from '../rio/skyfx.js';
import {FU,DITHER} from '../fogfx.js';
import {env,setEnv} from '../daycycle.js';
import {LS} from './lights.js';
import {WU} from './water.js';
import {D,TINT,todOf} from './tod.js';
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let sky,stars,starU,sunS,moonS,kx=99,kv=99;
const sunDir=new THREE.Vector3(),moonDir=new THREE.Vector3(),_c=new THREE.Color(),_t=new THREE.Color(),moonLight=new THREE.Color('#a9b8ff'),WARMG=new THREE.Color(0x7a6058),WHITE=new THREE.Color(1,1,1);
export function initSky(){
  sky=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{...SU,...NVU},
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vP;${SKYGLSL}${NVPARS}
    void main(){vec3 d=normalize(vP);vec3 c=skyBase(d);vec4 cl=cloudL(d,0.,.3);c+=celestial(d,cl.a);c=mix(c,cl.rgb,cl.a);if(d.y<.3)c=mix(c,nvC,nieblaVol(cameraPosition,d,130.));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    ${DITHER}
}`}));
  sky.renderOrder=-10;sky.layers.set(1);scene.add(sky);
  sunS=spr(glowTex,0xffe2b0,130,.5,true);moonS=spr(glowTex,0xdfe6ff,60,.5,true);sunS.material.fog=moonS.material.fog=false;sunS.layers.set(1);moonS.layers.set(1);scene.add(sunS,moonS);
  /* estrellas: mismo shader del Río (tamaño y brillo propios, parpadeo muy lento, las nubes las tapan) */
  const N=450,g=new THREE.BufferGeometry(),sp=new Float32Array(N*3),sab=new Float32Array(N*2),stc=new Float32Array(N*3);
  const sh=i=>{const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
  for(let i=0;i<N;i++){const u=sh(i+3.3)*6.283,v=sh(i+9.1)*.95+.05,r=Math.sqrt(1-v*v);sp.set([Math.cos(u)*r*560,v*560,Math.sin(u)*r*560],i*3);
    const b=sh(i+.5),big=b>.93?1:0;sab.set([1.8+b*1.4+big*1.1,.35+.65*sh(i+101.7)],i*2);const w=sh(i+203.1);stc.set([.86+.14*w,.9+.1*(1-w),1],i*3)}
  g.setAttribute('position',new THREE.BufferAttribute(sp,3));g.setAttribute('ab',new THREE.BufferAttribute(sab,2));g.setAttribute('tc',new THREE.BufferAttribute(stc,3));
  starU={...SU,pr:{value:1},time:{value:0},calm:{value:0}};
  stars=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:starU,
    vertexShader:`attribute vec2 ab;attribute vec3 tc;uniform float pr,time,calm;varying vec3 vC;varying float vA;${SKYGLSL}
    void main(){vec3 d=normalize(position);float h=smoothstep(0.,.22,d.y);
     float tw=1.-(1.-calm)*.18*(.5+.5*sin(time*(.35+ab.y*.5)+ab.x*40.));
     float occ=1.-cloudL(d,0.,.3).a;
     vA=clamp(night*1.1,0.,1.)*h*occ*(.8+.2*ab.y)*tw*(1.-moonI*pow(max(dot(d,moonDir),0.),30.));
     vC=tc;gl_PointSize=ab.x*pr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vC,a);
#include <colorspace_fragment>
}`}));
  stars.layers.set(1);scene.add(stars);
}
const calm=()=>{try{return !!(window.UX&&UX.calm&&UX.calm())}catch(e){return false}};
/* fija la hora a mano (pruebas y capturas) */
export function setTod(v){D.fixed=v==null?null:v}
export function skyStep(dt){
  const T=RT.T;
  if(RT.started&&D.fixed==null)D.c=(D.c+dt/D.len)%1;
  D.tod=D.fixed!=null?D.fixed:todOf(D.c);
  setEnv(D.tod);
  const el=Math.sin(Math.PI*2*(D.tod-.12));
  sunDir.set(.3,el,-.9).normalize();moonDir.set(-.25,-el*.9+.05,-.9).normalize();
  const sy=sunDir.y,my=moonDir.y;
  atmosfera(sy,env,.1);
  scene.fog.color.copy(env.fog);
  /* cielo (las nubes derivan muy despacio; con «menos movimiento» casi quietas) */
  SU.skyT.value+=dt*(calm()?.2:1);
  SU.top.value.copy(env.top);SU.hor.value.copy(env.hor);SU.hz.value.copy(env.hz);
  SU.sunDir.value.copy(sunDir);SU.moonDir.value.copy(moonDir);SU.sunCol.value.copy(env.sun);
  SU.sunI.value=sm(-.08,.04,sy);SU.moonI.value=sm(-.03,.1,my)*(1-.8*sm(-.05,.15,sy));
  SU.gI.value=sm(-.34,-.02,sy)*(1-sm(0,.42,sy));SU.night.value=env.night;
  SU.cover.value=clamp(.3+.12*Math.sin(T*.011));SU.mist.value=.14;
  {const sl=sm(-.3,.1,sy),ml=.3*SU.moonI.value*(1-sl);
   SU.lightDir.value.copy(sunDir).multiplyScalar(sl).addScaledVector(moonDir,ml+.001).normalize();
   SU.lightCol.value.setRGB(env.sun.r*sl+moonLight.r*ml,env.sun.g*sl+moonLight.g*ml,env.sun.b*sl+moonLight.b*ml)}
  starU.pr.value=R.getPixelRatio();starU.time.value=SU.skyT.value;starU.calm.value=calm()?1:0;
  sunS.position.copy(sunDir).multiplyScalar(560);moonS.position.copy(moonDir).multiplyScalar(560);
  sunS.material.opacity=clamp(el*4+.2,0,1)*.5;moonS.material.opacity=clamp(-el*4,0,1)*.45;
  /* luces: calibradas para que la tarde dorada se vea como siempre; de noche queda un mínimo para no perder la cabaña */
  LS.hemi.color.copy(env.hor).lerp(env.top,.4);LS.hemi.groundColor.copy(env.hg).multiplyScalar(.62).lerp(WARMG,.4);
  LS.hemi.intensity=Math.max(env.hi*.73,.66);
  LS.key.color.copy(env.sun);LS.key.intensity=clamp(env.si*1.4,.55,1.55);
  LS.warm.intensity=.3*(1-env.night);
  /* la luz recorre el frente de la casa a lo largo del día, de derecha a izquierda; la sombra se rehace solo cuando el ángulo cambia algo */
  {const p=D.tod>.1&&D.tod<.64?(D.tod-.12)/.5:.92;kx+=((13-27*clamp(p))-kx)*Math.min(1,dt*(kx>90?1e9:.6));if(kx>90)kx=13-27*clamp(p);LS.key.position.x=kx;if(Math.abs(kx-kv)>.09){kv=kx;R.shadowMap.needsUpdate=true}}
  /* agua del valle: refleja el mismo cielo y la misma luz */
  {const sd=el>0?sunDir:moonDir;WU.lDir.value.copy(sd);WU.lCol.value.copy(env.sun).multiplyScalar(clamp(el>0?el*3:-el*1.5,0,1));WU.t.value+=dt;WU.fog.value.copy(scene.fog.color);WU.fogN.value=scene.fog.near;WU.fogF.value=scene.fog.far}
  /* niebla con resplandor del sol (misma fórmula que el Río) */
  FU.sunDir.value.copy(sunDir);
  {const s=sunDir.y>-.02,q=s?sunDir:moonDir;SSS.value.set(q.x,q.y,q.z,s?env.si*sm(-.02,.12,sunDir.y)*(1.1-.5*sm(.25,.65,sunDir.y)):.2*SU.moonI.value);SSC.value.copy(env.sun)}
  _c.copy(env.sun).convertLinearToSRGB();FU.sunCol.value.set(_c.r,_c.g,_c.b);
  FU.misc.value.x=.55*(1-env.night)*clamp(1.25-Math.abs(sunDir.y)*1.3,.25,1);FU.misc.value.y=.06;FU.misc.value.z=.5;FU.misc.value.w=T;
  /* niebla del valle: se asienta sobre el río, espesa al amanecer y de noche, casi nada a mediodía */
  {const am=sm(.04,.13,D.tod)*(1-sm(.22,.36,D.tod));NV.A.value.set(.009+.045*am+.016*env.night+.01*sm(.5,.64,D.tod)*(1-env.night),3.4+2*am,NV.A.value.z+dt*(calm()?.3:1),.1);NV.B.value.x=-13.6;NV.C.value.copy(scene.fog.color)}
  D.night=env.night;D.glowK=clamp(env.night*1.2+.25,0,1);
  /* materiales sin iluminación (montañas, castillo lejano, bruma): se tiñen con el horizonte y se oscurecen de noche */
  _t.copy(env.hor).lerp(WHITE,.55).multiplyScalar(lerp(1,.38,env.night));
  for(const o of TINT)o.m.color.copy(o.b).multiply(_t);
}
