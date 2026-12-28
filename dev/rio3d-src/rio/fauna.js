/* Fauna: carpas koi, patos, libélulas, garzas y sus encuentros con la canoa (curiosidad, huida, aterrizaje). */
import {A} from '../audio-rio.js';
import {albumSee} from '../album.js';
import {toonGrad,bake} from '../style.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {clamp,angD} from './util.js';
import {P,S} from './state.js';
import {hw,cx,tanAng,lmType} from './world.js';
import {MT,scene} from './core.js';
import {env} from './env.js';
import {UP} from './props.js';
import {boat} from './boat.js';
import {spawnRipple} from './ripples.js';
import {toast} from './hud.js';
import {W} from './weather.js';
import {lmAnim,lmMade} from './lm-data.js';
import {mkHeron} from './lm-parts.js';
import {splash,spawnWake,updateShoreFx} from './shore.js';
export const FISH=5,fish=[];
const fishCols=[[0xf0884a,0xfff1e0],[0xe8a24a,0xf6d9a0],[0xe2603f,0xffe9d2],[0xd9c9a0,0xf0884a]];
const FISHM=new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true,side:THREE.DoubleSide});
/* koi de ~0,85 m (antes 1,4 m): cuerpo en tres tramos encadenados (cabeza, lomo, cola) para que la ondulación viaje de la cabeza a la cola */
function mkFish(i){const g=new THREE.Group(),cs=fishCols[i%fishCols.length],m0=MT(cs[0]),m1=MT(cs[1]),mf=MT(cs[0],{side:THREE.DoubleSide});
  const front=new THREE.Group();g.add(front);
  const b1=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8),m0);b1.scale.set(.3,.25,.62);b1.position.z=-.12;front.add(b1);
  const p1=new THREE.Mesh(new THREE.SphereGeometry(.5,10,6),m1);p1.scale.set(.27,.1,.3);p1.position.set(.03,.115,-.2);front.add(p1);
  const dor=new THREE.Mesh(new THREE.ConeGeometry(.07,.26,3),mf);dor.scale.set(.3,1,1);dor.position.set(0,.22,-.02);dor.rotation.x=-.9;front.add(dor);
  const fins=[-1,1].map(sd=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.09,.24,4).translate(0,-.12,0),mf);f.scale.set(1,1,.2);f.position.set(sd*.13,-.03,-.22);f.rotation.set(-.5,0,sd*1.1);front.add(f);return f});
  const mid=new THREE.Group();mid.position.z=.12;g.add(mid);
  const b2=new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),m0);b2.scale.set(.25,.21,.56);b2.position.z=.14;mid.add(b2);
  const p2=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),m1);p2.scale.set(.18,.09,.2);p2.position.set(-.03,.09,.24);mid.add(p2);
  const tail=new THREE.Group();tail.position.z=.4;mid.add(tail);
  [-1,1].forEach(sd=>{const tf=new THREE.Mesh(new THREE.ConeGeometry(.13,.4,4).translate(0,-.2,0),mf);tf.rotation.order='YXZ';tf.rotation.set(-Math.PI/2,sd*.38,0);tf.scale.set(1,1,.14);tail.add(tf)});
  front.position.y=mid.position.y=.06;                     // el lomo asoma del agua y la silueta se lee desde arriba
  [front,mid,tail].forEach(q=>bake(q,{vc:true,mat:FISHM}));
  g.scale.setScalar(.62);
  g.userData={tail,mid,front,fins,sw:Math.random()*6,hd0:0,bank:0,st:0,t:0,ph:Math.random()*6,sp:.7+Math.random()*.6,tx:0,tz:0,jt:0};scene.add(g);return g}
/* nado: la frecuencia sube con la velocidad, la cabeza compensa la cola y el cuerpo se ladea al virar */
function swimFish(f,u,dt,k){u.sw+=dt*(3.2+u.sp*3.4)*k;const a=(.2+Math.min(.22,u.sp*.07))*Math.min(1.6,k),w=u.sw;
  u.front.rotation.y=-a*.4*Math.sin(w);u.mid.rotation.y=a*Math.sin(w-1.1);u.tail.rotation.y=a*1.35*Math.sin(w-2.2);
  let dh=u.hd-u.hd0;u.hd0=u.hd;if(dt>0){dh=Math.max(-3,Math.min(3,dh/dt));u.bank+=(dh*.22-u.bank)*Math.min(1,dt*4)}}
for(let i=0;i<FISH;i++)fish.push(mkFish(i));
const GROW=new Set();
function appear(o){if(o.userData.bs==null)o.userData.bs=o.scale.x;o.userData.born=P.t;o.scale.setScalar(o.userData.bs*.02);GROW.add(o)}
export function growTick(){for(const o of GROW){const k=Math.min(1,(P.t-o.userData.born)/1.8);o.scale.setScalar(o.userData.bs*Math.max(.02,k*k*(3-2*k)));if(k>=1)GROW.delete(o)}}
function _placeFish(f,ps){const s=ps+14+Math.random()*70,e=(Math.random()*2-1)*(hw(s)-3);f.position.set(cx(s)+e,-.05,-s);f.userData.st=0;f.userData.rest=0;f.userData.fol=0;f.userData.fmax=0;f.userData.hd=tanAng(s)+(Math.random()-.5)*1.2;f.userData.jt=2+Math.random()*10;f.rotation.set(0,0,0);f.visible=true}
const placeFish=(o,ps)=>{_placeFish(o,ps);appear(o)},placeWB=(o,ps)=>{_placeWB(o,ps);appear(o)},placeBird=(o,ps)=>{_placeBird(o,ps);appear(o)},placeDf=(o,ps)=>{_placeDf(o,ps);appear(o)};
fish.forEach(f=>placeFish(f,30+Math.random()*60));
export function updateFish(dt,ps){
  growTick();
  for(const f of fish){const u=f.userData;u.t+=dt;
    const dz=f.position.z-P.pz,s=-f.position.z;
    if(s<ps-12||s>ps+120){placeFish(f,ps);continue}
    if(u.st===0){ // nado en superficie
      u.hd+=Math.sin(u.t*.6+u.ph)*.5*dt;
      const e=f.position.x-cx(s),lim=hw(s)-3;if(Math.abs(e)>lim)u.hd+=(tanAng(s)+(e>0?-1:1)*.9-u.hd)*dt*1.5;
      f.position.x+=Math.sin(u.hd)*u.sp*dt;f.position.z-=Math.cos(u.hd)*u.sp*dt;f.position.y=-.02+Math.sin(u.t*2+u.ph)*.01;
      swimFish(f,u,dt,1);f.rotation.set(0,-u.hd,u.bank);
      if(Math.random()<dt*.03&&dz<-6&&dz>-45){f.userData.st=1;u.j=0;u.vx=Math.sin(u.hd)*2.6;u.vz=-Math.cos(u.hd)*2.6;splash(f.position.x,.1,f.position.z,5);A.plop((f.position.x-P.px)/25)}
      else if(Math.random()<dt*.05&&Math.abs(dz)<30&&Math.abs(dz)>5)spawnRipple(f.position.x,f.position.z,.6,3.2,.8);
    }else{ // salto
      u.j+=dt;const T=.95,k=u.j/T,h=Math.sin(Math.PI*k)*1.25;
      f.position.x+=u.vx*dt;f.position.z+=u.vz*dt;f.position.y=-.02+h;
      const slope=Math.cos(Math.PI*k)*1.25*Math.PI/T;f.rotation.set(0,-u.hd,0);f.rotateX(Math.atan2(slope,2.6));
      swimFish(f,u,dt,3.2);
      if(u.j>=T){f.userData.st=0;f.position.y=-.02;f.rotation.set(0,-u.hd,0);splash(f.position.x,.1,f.position.z,9);A.plop((f.position.x-P.px)/25)}}
  }
  updateShoreFx(dt)
}
/* ====== aves y libélulas ====== */
export const birds=[],dfs=[];
/* garza/garceta en vuelo: cuello recogido en S, patas estiradas hacia atrás y alas de dos tramos (la punta llega tarde al aleteo).
   Envergadura ~2,4 m (antes 3,5–4,7 m), acorde con las garzas de la orilla. */
const wingGeo=pts=>{const g=new THREE.BufferGeometry(),v=[];[[0,1,2],[0,2,3]].forEach(t=>t.forEach(i=>v.push(pts[i][0],0,pts[i][1])));g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g};
const WING_IN=wingGeo([[0,-.2],[0,.2],[.6,.15],[.6,-.15]]),WING_OUT=wingGeo([[0,-.15],[0,.15],[.4,.1],[.55,-.05]]);
function mkBird(i){const g=new THREE.Group(),white=i%3!==2,c=white?0xf6f3ee:0x8d98a8,c2=white?0xe9e4da:0x6f7a8c,ct=white?0xd6d1c8:0x3f4654,bd=new THREE.Group();g.add(bd);
  const sg=(col,a,b,r0,r1,n)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,A.distanceTo(B),n||5,1),MT(col));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UP,B.sub(A).normalize());bd.add(m)};
  const body=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),MT(c));body.scale.set(.62,.6,1.7);bd.add(body);
  sg(c,[0,.0,-.28],[0,.13,-.4],.06,.045);sg(c,[0,.13,-.4],[0,.1,-.56],.045,.04);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),MT(c));hd.scale.set(.9,.9,1.35);hd.position.set(0,.1,-.6);bd.add(hd);
  sg(0xe3a24a,[0,.095,-.66],[0,.07,-.93],.026,.003,4);
  [-1,1].forEach(sd=>{sg(0x3d3a36,[sd*.04,-.05,.28],[sd*.03,-.07,.98],.014,.01,4);const e=new THREE.Mesh(new THREE.SphereGeometry(.012,5,4),MT(0x1c1a1a));e.position.set(sd*.05,.115,-.64);bd.add(e)});
  const tl=new THREE.Mesh(new THREE.ConeGeometry(.1,.34,4),MT(c2));tl.scale.set(1,1,.3);tl.rotation.x=Math.PI/2;tl.position.z=.5;bd.add(tl);
  bake(bd,{vc:true,mat:FISHM});
  const tips=[],wings=[-1,1].map(sd=>{const p=new THREE.Group();p.position.set(sd*.07,.06,-.06);p.scale.x=sd;g.add(p);
    p.add(new THREE.Mesh(WING_IN,MT(c2,{side:THREE.DoubleSide})));const t=new THREE.Group();t.position.x=.6;t.add(new THREE.Mesh(WING_OUT,MT(ct,{side:THREE.DoubleSide})));p.add(t);tips.push(t);return p});
  g.userData={wings,tips,ph:Math.random()*6,fl:0,sp:5+Math.random()*2.5,hd:0,h:7+Math.random()*7,off:(Math.random()-.5)*20};scene.add(g);return g}
function mkDf(i){const g=new THREE.Group(),cols=[0x3fc1c9,0xe0524a,0x4f8fd9,0x7bd66a],c=cols[i%4];
  const bd=new THREE.Mesh(new THREE.CylinderGeometry(.025,.018,.5,6),MT(c,{emissive:c,emissiveIntensity:.35}));bd.rotation.x=Math.PI/2;g.add(bd);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),MT(c));hd.position.z=-.27;g.add(hd);
  const wm=new THREE.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true});
  const wings=[];[[-1,-.1],[-1,.06],[1,-.1],[1,.06]].forEach(([sd,z])=>{const p=new THREE.Group();p.position.set(0,.02,z);g.add(p);const w=new THREE.Mesh(new THREE.PlaneGeometry(.38,.1).rotateX(-Math.PI/2),wm);w.position.x=sd*.2;p.add(w);wings.push([p,sd])});
  g.scale.setScalar(.8);g.userData={wings,tx:0,ty:1,tz:0,t:0,ph:Math.random()*6,sp:4};scene.add(g);return g}
for(let i=0;i<8;i++)dfs.push(mkDf(i));
/* aves pequeñas nadando: flotan, picotean la superficie buscando peces */
export const wbirds=[];
/* oshidori (pato mandarín): macho con sus «velas» naranjas y ceja blanca, hembra gris de anillo ocular y patitos amarillos.
   Cuerpo con pecho, alas plegadas y cola respingona; cabeza con pico plano y ojos. */
const DUCK=[{b:0x8a6a4e,ch:0x6b3f4a,wg:0xd9a55a,hd:0x2f5a4a,bk:0xd8523c,sail:0xe58a3a,st:0xf6f1e6,ck:0xd9853a},
  {b:0x8f877b,ch:0xa39887,wg:0x6f6a62,hd:0x7d776e,bk:0x5a5a5e,st:0xf6f1e6},
  {b:0xdcc67e,ch:0xead99a,wg:0xb89a5a,hd:0xa98a4e,bk:0x6a5a4a}];
function mkWB(i){const g=new THREE.Group(),k=DUCK[i>=2?2:i%2];
  const sph=(par,c,r,sx,sy,sz,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,r>.2?16:10,r>.2?12:8),MT(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);par.add(m);return m};
  sph(g,k.b,.3,.84,.58,1.3,0,.12,.02);sph(g,k.ch,.3,.72,.57,.72,0,.13,-.2);
  [-1,1].forEach(sd=>{const w=sph(g,k.wg,.3,.2,.38,.95,sd*.2,.2,.08);w.rotation.set(.12,0,-sd*.4)});
  if(k.sail)[-1,1].forEach(sd=>{const v=new THREE.Mesh(new THREE.SphereGeometry(.1,8,6),MT(k.sail));v.scale.set(.16,.95,1.15);v.position.set(sd*.075,.34,.2);v.rotation.set(-.55,0,-sd*.3);g.add(v)});
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.1,.24,7).translate(0,.12,0),MT(k.b));tail.scale.set(1,1,.4);tail.rotation.x=1.15;tail.position.set(0,.2,.34);g.add(tail);
  const neck=new THREE.Group();neck.position.set(0,.3,-.22);g.add(neck);
  const nk=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,.28,7),MT(k.ch));nk.position.set(0,.12,-.02);nk.rotation.x=-.15;neck.add(nk);
  sph(neck,k.hd,.1,1,.95,1.15,0,.3,-.05);sph(neck,k.bk,.05,.75,.42,1.5,0,.285,-.165);
  if(k.sail)sph(neck,k.hd,.07,.8,.8,1.6,0,.33,.06);
  [-1,1].forEach(sd=>{sph(neck,0x1c1a1a,.014,1,1,1,sd*.078,.32,-.1);if(k.st)sph(neck,k.st,.022,.4,.8,2.4,sd*.09,.338,-.02);if(k.ck)sph(neck,k.ck,.06,.45,1,1.2,sd*.072,.26,.0)});
  tail.userData.dyn=true;bake(neck,{vc:true,mat:FISHM});bake(g,{vc:true,mat:FISHM});g.rotation.order='YXZ';g.scale.setScalar(.82);g.userData={neck,tail,pd:Math.random()*6,wg:3+Math.random()*6,t:Math.random()*6,dip:0,nd:3+Math.random()*5,hd:Math.random()*6.28,tx:0,tz:0};scene.add(g);return g}
function _placeWB(b,ps){const s=ps+14+Math.random()*60,e=(Math.random()*2-1)*(hw(s)-6);b.position.set(cx(s)+e,0,-s);b.userData.hd=tanAng(s)+(Math.random()-.5)*2}
for(let i=0;i<4;i++){const b=mkWB(i);if(i>=2)b.scale.setScalar(.5);wbirds.push(b)}wbirds.forEach(b=>placeWB(b,30));
function _placeBird(b,ps){const s=ps+30+Math.random()*130;b.position.set(cx(s)+b.userData.off,b.userData.h,-s);b.userData.hd=tanAng(s)+(Math.random()-.5)*.5;b.userData.fl=Math.random()*3}
function _placeDf(d,ps){const s=ps+8+Math.random()*60,e=(Math.random()*2-1)*(hw(s)+2);d.position.set(cx(s)+e,.6+Math.random()*1.1,-s);d.userData.tx=d.position.x;d.userData.ty=d.position.y;d.userData.tz=d.position.z}
dfs.forEach(d=>placeDf(d,30));
export function updateFauna(dt,ps){
  const day=1-clamp(env.night*1.5,0,1)*1,vis=day>.15&&W.rain<.6;
  for(const b of wbirds){b.visible=day>.1;const u=b.userData;u.t+=dt;const s=-b.position.z,dz=s-ps;
    if(!u.follow&&!(u.flee>0)&&(dz<-14||dz>110)){placeWB(b,ps);continue}
    if(u.follow&&dz<-70){u.follow=0;placeWB(b,ps);continue}
    u.nd-=dt;if(u.nd<=0&&u.dip<=0&&!u.follow&&!(u.flee>0)){u.dip=1.3;u.nd=5+Math.random()*7;u.rip=false}
    if(u.dip>0){u.dip-=dt;const k=Math.sin(Math.PI*clamp(1-u.dip/1.3));u.neck.rotation.x=1.2*k;b.rotation.x=.9*k*.5;b.position.y=-.05*k;if(k>.9&&!u.rip){u.rip=true;spawnRipple(b.position.x,b.position.z-.4,.7,3.2,.9);A.plop((b.position.x-P.px)/25)}}
    else{/* nado: cada patada empuja el cuerpo y la cabeza va y vuelve al compás; de vez en cuando sacude la cola */
      const sp=u.spd||.35,k=Math.min(1,sp*.9);u.pd+=dt*(3.2+sp*3.6);u.wg-=dt;if(u.wg<-.55)u.wg=4+Math.random()*8;
      u.neck.rotation.x=Math.sin(u.t*1.1)*.06+Math.sin(u.pd)*.13*k;u.neck.rotation.y=Math.sin(u.t*.37+u.pd*.03)*.25;
      u.tail.rotation.y=u.wg<0?Math.sin(u.t*26)*.35:0;u.rp=(u.rp||1)-dt*(.4+sp);if(u.rp<=0){u.rp=.9+Math.random()*.6;if(Math.abs(dz)<45)spawnRipple(b.position.x,b.position.z,.42*(b.scale.x>.6?1:.7),2.4,.55)}
      b.rotation.x=Math.sin(u.pd-.6)*.035*k;b.rotation.z=Math.sin(u.pd*.5)*.045*k+Math.sin(u.t*.9)*.015;b.position.y=Math.sin(u.t*1.3)*.012+Math.abs(Math.sin(u.pd))*.006*k;
      u.hd+=Math.sin(u.t*.4)*.3*dt;const e=b.position.x-cx(s);if(Math.abs(e)>hw(s)-5)u.hd+=(tanAng(s)+(e>0?-1:1)*.8-u.hd)*dt*1.2;
      b.position.x+=Math.sin(u.hd)*(u.spd||.35)*dt;b.position.z-=Math.cos(u.hd)*(u.spd||.35)*dt}
    b.rotation.y=-u.hd}
  for(const d of dfs){d.visible=vis;if(!vis)continue;const u=d.userData;u.t-=dt;if(dfLand(d,u,dt))continue;
    const dz=-d.position.z-ps;if(dz<-12||dz>90){placeDf(d,ps);continue}
    d.visible=dz<38;   /* más lejos mide menos de un píxel */
    if(u.t<=0){u.t=.8+Math.random()*2.2;const s=-d.position.z+(Math.random()-.5)*8,e=d.position.x-cx(s);
      u.tx=d.position.x+(Math.random()-.5)*7;u.tz=d.position.z+(Math.random()-.5)*7-1.5;u.ty=.5+Math.random()*1.4;
      const ee=u.tx-cx(-u.tz);if(Math.abs(ee)>hw(-u.tz)+3)u.tx=cx(-u.tz)+Math.sign(ee)*(hw(-u.tz)+1)}
    const k=Math.min(1,dt*3.2);const ox=d.position.x,oz=d.position.z;
    d.position.x+=(u.tx-d.position.x)*k;d.position.z+=(u.tz-d.position.z)*k;d.position.y+=(u.ty-d.position.y)*k+Math.sin(P.t*9+u.ph)*.004;
    const vx=d.position.x-ox,vz=d.position.z-oz;if(Math.hypot(vx,vz)>.002)d.rotation.y=Math.atan2(-vx,-vz);
    d.rotation.x=-Math.min(.5,Math.hypot(vx,vz)*20)*.5;
    u.wings.forEach(([p,sd],i)=>{p.rotation.z=sd*Math.sin(P.t*70+i*1.7+u.ph)*.45})}
}

/* ====== interacción de los animales con la canoa ====== */
export const ENC=(()=>{try{return JSON.parse(localStorage.getItem('rio3d-enc')||'{}')||{}}catch(e){return{}}})();
const ALB_MAP={heron:'garza',koi:'koi',duck:'pato',dragonfly:'libelula',festival:'festival'};
export function encounter(k,msg){try{ALB_MAP[k]&&albumSee(ALB_MAP[k])}catch(e){}if(ENC[k])return;ENC[k]=Date.now();try{localStorage.setItem('rio3d-enc',JSON.stringify(ENC))}catch(e){}toast(msg)}
// garza en vuelo: geometría fusionada de una garza, usada para las garzas «vivas» de la reserva
const heronGeo=(()=>{const h=mkHeron(1,0);lmAnim.pop();h.updateMatrixWorld(true);const gs=[];
  h.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.deleteAttribute('uv');if(!g.attributes.color){const c=o.material.color,n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3))}gs.push(g.index?g.toNonIndexed():g)});
  return mergeGeometries(gs)})();
export const liveH=new THREE.InstancedMesh(heronGeo,new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true}),24);liveH.frustumCulled=false;liveH.count=0;scene.add(liveH);
export const fliers=[],flierPool=[];
function launchHeron(x,y,z,hdAway){
  const b=flierPool.pop()||mkBird(0);b.rotation.order='YXZ';b.scale.setScalar(1);b.visible=true;b.position.set(x,y+1.2,z);
  b.userData.fl2={t:0,hd:hdAway,vy:3.2,sp:2.2,ph:Math.random()*6,wp:0};scene.add(b);fliers.push(b);
  try{A.flap((x-P.px)/25)}catch(e){}
  encounter('heron','Las garzas alzan el vuelo a tu paso')}
const _hv=new THREE.Vector3(),_hq=new THREE.Quaternion(),_hs=new THREE.Vector3(),_hm=new THREE.Matrix4();
export function updateCritters(dt,ps){
  if(!S.started){return}
  const abrupt=!window.__noScare&&(Math.abs(P.steer)>.8||P.t-P.bumpT<.8);S.scareT=abrupt?2.5:Math.max(0,S.scareT-dt);
  const sp=Math.sin(P.psi),cp=Math.cos(P.psi),calm=S.scareT<=0;
  // carpas: se acercan con curiosidad y nadan a tu lado; se espantan con maniobras bruscas
  for(const f of fish){const u=f.userData;if(u.st!==0)continue;if(u.sp0==null)u.sp0=u.sp;
    const dx=f.position.x-P.px,dz=f.position.z-P.pz,dist=Math.hypot(dx,dz);
    if(!calm&&dist<11){u.hd+=angD(Math.atan2(dx,-dz),u.hd)*Math.min(1,dt*6);u.sp=3.4;u.cur=0;continue}
    if(u.rest>0){ // ya se cansó de seguir a la canoa: nada a lo suyo y se queda atrás
      u.rest-=dt;u.sp=u.sp0;u.cur=0;
      if(u.aw>0){u.aw-=dt;u.hd+=angD(Math.atan2(dx,-dz),u.hd)*Math.min(1,dt*1.1)}
      continue}
    if(calm&&dist<26){
      u.fol=(u.fol||0)+dt;if(!u.fmax)u.fmax=16+Math.random()*22;
      if(u.fol>u.fmax){u.rest=60+Math.random()*60;u.aw=4;u.fol=0;u.fmax=0;u.dir=0;u.cur=0;continue}
      if(!u.dir)u.dir=Math.random()<.5?-1:1;
      const lon=-.4+Math.sin(P.t*.5+u.ph)*1.3,tx=P.px+cp*u.dir*2.7+sp*lon,tz=P.pz+sp*u.dir*2.7-cp*lon,ex=tx-f.position.x,ez=tz-f.position.z,d2=Math.hypot(ex,ez);
      u.hd+=angD(Math.atan2(ex,-ez),u.hd)*Math.min(1,dt*3.2);u.sp=Math.max(.7,Math.min(4,P.v+d2*.9));u.cur=1;
      if(dist<5.5){encounter('koi','Los peces se acercan a nadar contigo');
        if(Math.random()<dt*.35){spawnWake(f.position.x+Math.sin(u.hd)*.4,f.position.z-Math.cos(u.hd)*.4,0,0,.55);try{A.plop((f.position.x-P.px)/25)}catch(e){}}}
      if(dist<6.5&&Math.random()<dt*.06){u.st=1;u.j=0;u.vx=Math.sin(u.hd)*2.6;u.vz=-Math.cos(u.hd)*2.6;splash(f.position.x,.1,f.position.z,6);try{A.plop((f.position.x-P.px)/25)}catch(e){}}
    }else{u.sp=u.sp0;u.cur=0}}
  // patos: te siguen en fila (los patitos al final); huyen si los asustas
  wbirds.forEach((b,i)=>{const u=b.userData;if(!b.visible)return;
    const dx=b.position.x-P.px,dz=b.position.z-P.pz,dist=Math.hypot(dx,dz);
    if(u.flee>0){u.flee-=dt;u.hd+=angD(Math.atan2(dx,-dz),u.hd)*Math.min(1,dt*4);u.spd=2.6;return}
    if(!calm&&dist<16){u.follow=0;u.flee=3;return}
    if(calm&&(u.follow||dist<17)){
      if(!u.follow){u.follow=1;u.qT=1+Math.random()*3;if(i<2)encounter('duck','Un pato decide acompañarte')}
      const back=3.8+i*1.7,lat=Math.sin(P.t*.4+i*2)*1.1+(i%2?1:-1)*.9,tx=P.px-sp*back+cp*lat,tz=P.pz+cp*back+sp*lat,ex=tx-b.position.x,ez=tz-b.position.z,d2=Math.hypot(ex,ez);
      u.hd+=angD(Math.atan2(ex,-ez),u.hd)*Math.min(1,dt*2.6);u.spd=Math.max(.1,Math.min(3.4,(d2>.8?P.v*1.05:P.v*.9)+d2*.5));
      u.qT-=dt;if(u.qT<=0&&dist<12){u.qT=5+Math.random()*9;try{A.quack((b.position.x-P.px)/25)}catch(e){}}
    }else u.spd=0})
  // garzas de la reserva: se espantan y salen volando
  for(const [k,g] of lmMade){const hp=g.userData.hp;if(!hp||lmType(k)!==4)continue;
    for(const h of hp){const st=h[5];
      if(st.gone>0){st.gone-=dt;if(st.gone>0)continue}
      _hv.set(h[0],h[1],h[2]);g.localToWorld(_hv);const dx=_hv.x-P.px,dz=_hv.z-P.pz,d=Math.hypot(dx,dz);
      if(d<(S.scareT>0?22:13)&&P.t>(st.cd||0)){st.gone=70;st.cd=P.t+4;launchHeron(_hv.x,_hv.y,_hv.z,Math.atan2(dx,-dz)+(Math.random()-.5)*.8)}}}
  // instancias vivas (solo las garzas posadas)
  let n=0;
  for(const [k,g] of lmMade){const hp=g.userData.hp;if(!hp||lmType(k)!==4)continue;
    for(const h of hp){if(h[5].gone>0||n>=24)continue;_hv.set(h[0],h[1],h[2]);g.localToWorld(_hv);
      _hq.setFromAxisAngle(UP,g.rotation.y+h[3]);_hs.setScalar(h[4]);_hm.compose(_hv,_hq,_hs);liveH.setMatrixAt(n++,_hm)}}
  liveH.count=n;liveH.instanceMatrix.needsUpdate=true;
  // garzas en vuelo
  for(let i=fliers.length-1;i>=0;i--){const b=fliers[i],f=b.userData.fl2;f.t+=dt;
    f.vy=Math.max(.6,f.vy-dt*.35);if(b.position.y>11)f.vy=Math.min(f.vy,.2);f.sp=Math.min(6.2,f.sp+dt*1.6);
    const s=-b.position.z;f.hd+=angD(tanAng(s)+(Math.sin(f.ph)*.3),f.hd)*dt*.6;
    b.position.x+=Math.sin(f.hd)*f.sp*dt;b.position.z-=Math.cos(f.hd)*f.sp*dt;b.position.y+=f.vy*dt;
    b.rotation.y=-f.hd;b.rotation.x=Math.min(.5,f.vy*.12);
    /* aleteo: fase acumulada (sin saltos al cambiar de ritmo), bajada más rápida que la subida, y planeos entre tandas una vez en el aire */
    {const k1=clamp((f.t-3)/3),k2=clamp((f.t-6)/3),env=(.8*(1-k2)+k2*(.2+.5*clamp(.5+Math.sin(f.t*.7+f.ph)*1.2)));f.wp+=dt*(10-4.5*k1*k1*(3-2*k1));
      const w=f.wp+f.ph,a=Math.sin(w+.4*Math.sin(w))*env;b.userData.wings.forEach((p,j)=>{p.rotation.z=(j?1:-1)*a;p.rotation.x=Math.cos(w)*.16*env});
      {const tz=Math.sin(w-1+.4*Math.sin(w-1))*env*.6-.12*(1-env);(b.userData.tips||[]).forEach(t=>{t.rotation.z=tz})}
      b.position.y-=Math.cos(w)*env*.012;b.rotation.z=Math.sin(f.t*.5+f.ph)*.08*k2}
    if(f.t>16||Math.hypot(b.position.x-P.px,b.position.z-P.pz)>230){scene.remove(b);flierPool.push(b);fliers.splice(i,1)}}
}
const _bw=new THREE.Vector3();
function dfLand(d,u,dt){
  if(u.land>0){u.land-=dt;
    if(u.land<=0||S.scareT>0||!d.visible){u.land=0;u.app=0;u.t=.2;u.ty=2.4;u.tx=d.position.x+(Math.random()-.5)*5;u.tz=d.position.z-4;return false}
    boat.localToWorld(_bw.set(u.lx,u.ly,u.lz));d.position.copy(_bw);d.quaternion.copy(boat.quaternion);
    u.wings.forEach(([p,sd])=>{p.rotation.z=sd*.12});return true}
  if(!S.started||!d.visible||S.scareT>0)return false;
  if(u.app){u.t=3;boat.localToWorld(_bw.set(u.lx,u.ly,u.lz));u.tx=_bw.x;u.ty=_bw.y;u.tz=_bw.z;
    if(!(u.app-=dt>0?dt:0)||u.app<=0){u.app=0;return false}
    if(d.position.distanceTo(_bw)<.45){u.app=0;u.land=14+Math.random()*18;encounter('dragonfly','Una libélula se posó en la proa de tu canoa')}
    return false}
  if(Math.random()<dt*.18){boat.localToWorld(_bw.set(0,.5,-3));if(d.position.distanceTo(_bw)<7){let n=0;for(const q of dfs)if(q.userData.land>0||q.userData.app>0)n++;
    if(n<2){u.lx=(Math.random()-.5)*.3;u.ly=.62;u.lz=-3.05+Math.random()*.25;u.app=5}}}
  return false}

