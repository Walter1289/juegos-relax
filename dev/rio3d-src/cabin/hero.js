/* hero.js — el lanchero del Río, ahora en su cabaña (la hereda de Mara). Mismo traje que en la canoa: hanten añil con mon blanco, hachimaki, tabi y kasa.
   Camina por el porche y el cuarto (cuadrícula de navegación) y hace lo que el jugador elige: friega donde friega el jugador, martilla al reparar,
   prepara el té, riega, coloca la decoración y acaricia al gato. Las acciones puntuales (heroDo) se confirman cuando él termina el gesto;
   el fregado (heroScrub) es continuo y nunca bloquea al jugador. Sin tareas descansa sentado mirando el río.
   Esqueleto y piel en ../cuerpo.js y marcha en ../andar.js, en metros; el grupo raíz se escala por HS. Delante = -z, derecha = +x.
   Aquí se decide qué hace: dónde van las manos, qué agarran (eje), hacia dónde mira la palma (pal) y cuánto se cierran los dedos (c). */
import {Cuerpo,FLOJA,PUNO} from '../cuerpo.js';
import {pisada,zancada,apoyo} from '../andar.js';
import * as THREE from 'three';
import {scene,RT} from './core.js';
import {toonGrad,tex,bake,gustAt} from '../style.js';
import {Y0,clamp,lerp,spr,glowTex} from './util.js';
import {state} from './state.js';
import {puff} from './fx.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
import {BoxGeometry} from '../smooth.js';
const HS=1.18;                                   // ~2 u de alto: cabe bajo el techo (3,9 u) y a escala del librero (2,7 u)
const MT=(c,o)=>new THREE.MeshToonMaterial(Object.assign({gradientMap:toonGrad,color:c},o||{}));
export const hero=new THREE.Group();
export const HF={hide:false};          // el taller en primera persona esconde al personaje (se ven sus manos)
const _Y=new THREE.Vector3(0,1,0),_F=new THREE.Vector3(0,0,-1);
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_m=new THREE.Matrix4();
let cu,torso,head,hatG,tails,shadow,eyes=[],tools={};
const ease=x=>x*x*(3-2*x),e=(dt,k)=>Math.min(1,dt*k);
/* ---------------- construcción ---------------- */
const ball=(par,p,r,m,sx,sy,sz,ws,hs)=>{const o=new THREE.Mesh(new SphereGeometry(r,ws||10,hs||8),m);o.position.set(p[0],p[1],p[2]);if(sx)o.scale.set(sx,sy,sz);par.add(o);return o};
const seg=(par,a,b,r0,r1,m,rs)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=new THREE.Mesh(new CylinderGeometry(r1,r0,A.distanceTo(B),rs||8,1),m);
  o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(_Y,B.sub(A).normalize());par.add(o);return o};
function kasaMesh(g,m,mD,cord){
  const ht=new THREE.Mesh(new ConeGeometry(.4,.2,30,1,true),m);ht.position.y=.1;g.add(ht);
  [.25,.5,.75].forEach(f=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.4*f+.006,.005,4,28),mD);r.rotation.x=Math.PI/2;r.position.y=.2-.2*f+.002;g.add(r)});
  const tp=new THREE.Mesh(new ConeGeometry(.04,.045,8),mD);tp.position.y=.215;g.add(tp);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.398,.011,5,30),mD);rim.rotation.x=Math.PI/2;g.add(rim);
  [-1,1].forEach(sd=>seg(g,[sd*.1,.02,0],[sd*.012,-.225,-.07],.005,.005,cord,4));ball(g,[0,-.228,-.072],.014,cord,1,1,1,6,5)}
function build(){
  const indigo=MT(0x2b4a82,{map:tex('cloth')}),indigoD=MT(0x223c6c,{map:tex('cloth')}),indigoL=MT(0x7c9bcc,{map:tex('cloth')}),pants=MT(0x2a3148,{map:tex('cloth')}),skin=MT(0xdcae88),skinD=MT(0xc99873),
    kasa=MT(0xe4c27e,{map:tex('straw'),side:THREE.DoubleSide}),kasaD=MT(0xb48a4a,{map:tex('straw')}),hair=MT(0x24212a),cord=MT(0xa83a2c),wrap=MT(0xe2dac6,{map:tex('cloth')}),wm=MT(0xf2efe6,{side:THREE.DoubleSide}),zori=MT(0x4b342a);
  cu=new Cuerpo(hero,{piernas:'pie'});torso=cu.torax;head=cu.cabeza;
  hatG=new THREE.Group();hatG.position.y=.15;head.add(hatG);
  tails=new THREE.Group();tails.position.set(0,.13,.127);head.add(tails);
  // cuello interior y mon blanco en la espalda
  {const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(-.05,.53,-.01),new THREE.Vector3(0,.455,-.085),new THREE.Vector3(.05,.53,-.01)]);torso.add(new THREE.Mesh(new THREE.TubeGeometry(cv,8,.013,5,false),wm))}
  const mon=new THREE.Mesh(new THREE.RingGeometry(.04,.078,22),wm);mon.position.set(0,.31,.1625);mon.rotation.x=-.04;torso.add(mon);
  const mon2=new THREE.Mesh(new THREE.CircleGeometry(.018,12),wm);mon2.position.set(0,.31,.1635);torso.add(mon2);
  [-1,1].forEach(sd=>{const ey=ball(head,[sd*.038,.1,-.0945],.013,hair,1.25,.85,.5,6,5);ey.userData.dyn=true;eyes.push(ey);
    const br=new THREE.Mesh(new BoxGeometry(.034,.006,.008),hair);br.position.set(sd*.04,.1225,-.1015);br.rotation.set(0,sd*.3,-sd*.16);head.add(br)});
  [-1,1].forEach(sd=>{const t=new THREE.Mesh(new BoxGeometry(.022,.12,.004).translate(0,-.06,0),wm);t.position.x=sd*.014;t.rotation.z=sd*.14;tails.add(t)});
  kasaMesh(hatG,kasa,kasaD,cord);
  // kasa de mano / de espalda no existe: al entrar al cuarto se cuelga (se encoge sobre la cabeza); aquí solo la sombra y las herramientas
  const sc=document.createElement('canvas');sc.width=sc.height=64;{const g=sc.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
  shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,fog:false,opacity:.5}));shadow.position.y=.02;hero.add(shadow);
  /* herramientas (en espacio de la raíz; se muestran solo si se usan) */
  const wood=MT(0xb98a56,{map:tex('woodV')}),woodD=MT(0x7b5742,{map:tex('woodV')}),straw=MT(0xc9a45a,{map:tex('straw')}),cloth=MT(0xe9e0cc,{map:tex('cloth')}),tea=MT(0x4f6f8a),clay=MT(0x9a6a3c),green=MT(0x6a7f58,{map:tex('cloth')}),metal=MT(0x8a8a90);
  const mk=(n,fn)=>{const g=new THREE.Group();fn(g);g.visible=false;hero.add(g);tools[n]=g};
  mk('pole',g=>{const p=new THREE.Mesh(new CylinderGeometry(.018,.02,2.4,6),wood);p.rotation.x=Math.PI/2;p.position.z=-1.05;g.add(p);
    const b=new THREE.Mesh(new ConeGeometry(.13,.42,9,1,true),straw);b.rotation.x=-Math.PI/2;b.position.z=-2.12;b.material.side=THREE.DoubleSide;g.add(b)});
  mk('mallet',g=>{const s=new THREE.Mesh(new CylinderGeometry(.02,.022,.34,6),wood);s.position.y=.12;g.add(s);const h=new THREE.Mesh(new CylinderGeometry(.055,.055,.15,10),woodD);h.rotation.z=Math.PI/2;h.position.y=.3;g.add(h)});
  mk('rag',g=>{const r=new THREE.Mesh(new BoxGeometry(.15,.035,.12),cloth);r.position.set(0,-.06,-.02);g.add(r)});
  mk('teapot',g=>{ball(g,[0,0,0],.1,tea,1.1,.9,1);const sp=new THREE.Mesh(new CylinderGeometry(.012,.022,.12,6),tea);sp.rotation.x=-.9;sp.position.set(0,.03,-.13);g.add(sp);
    ball(g,[0,.1,0],.03,tea);const hd=new THREE.Mesh(new THREE.TorusGeometry(.06,.011,5,10,3.4),tea);hd.position.set(0,.02,.1);hd.rotation.y=Math.PI/2;g.add(hd)});
  mk('cup',g=>{g.add(new THREE.Mesh(new CylinderGeometry(.05,.037,.065,10),cloth))});
  mk('can',g=>{const b=new THREE.Mesh(new CylinderGeometry(.1,.11,.2,10),clay);g.add(b);const sp=new THREE.Mesh(new CylinderGeometry(.012,.025,.28,6),clay);sp.rotation.x=-.9;sp.position.set(0,.06,-.2);g.add(sp);
    const hd=new THREE.Mesh(new THREE.TorusGeometry(.08,.012,5,12,3.4),metal);hd.position.set(0,.06,.1);hd.rotation.y=Math.PI/2;g.add(hd)});
  mk('bundle',g=>{ball(g,[0,0,0],.14,green,1.25,.85,1);ball(g,[0,.1,0],.04,green);const k=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,5,10),indigo);k.rotation.x=Math.PI/2;k.position.y=.1;g.add(k)});
  [torso,head,hatG,tails,...Object.values(tools)].forEach(g=>bake(g));
  hero.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=o!==shadow}});
  hero.scale.setScalar(HS);
}
/* ---------------- cuadrícula de navegación ---------------- */
const GX0=-4,GZ0=-2.8,CS=.4,NX=30,NZ=16;let G=new Uint8Array(NX*NZ);
const OBS=[ // [x0,x1,z0,z1] (cajas) · [x,z,r] (círculos), en la cabaña real; se inflan por el radio del personaje
  [-.13,1.23,-2.8,-2.2],[-2.3,-.5,-2.9,-2.2],[3.5,5.5,-3,-.2],[.65,2.35,-.72,.33],[-2.4,-1.7,.1,1.2],[6.19,6.81,2.75,3.25],[6.99,7.61,2.75,3.25],
  [3.05,-2.3,.3],[0,.95,.35],[-3.2,3.3,.35],[-2.4,3.3,.35],[-1.6,3.3,.35],[-.8,3.3,.35],[7.3,-.2,.6],[6.4,-2.2,.55],[-2.5,1,.3],[5.5,1,.3]];
const RAD=.34;
function buildGrid(){for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){const x=GX0+(ix+.5)*CS,z=GZ0+(iz+.5)*CS;let ok=x>-3.85&&x<7.85&&z>-2.6&&z<3.5;
  if(ok)for(const o of OBS){if(o.length===4){if(x>o[0]-RAD&&x<o[1]+RAD&&z>o[2]-RAD&&z<o[3]+RAD){ok=false;break}}else if(Math.hypot(x-o[0],z-o[1])<o[2]+RAD){ok=false;break}}
  G[iz*NX+ix]=ok?1:0}}
const cell=(x,z)=>[clamp(Math.floor((x-GX0)/CS),0,NX-1),clamp(Math.floor((z-GZ0)/CS),0,NZ-1)];
const free=(x,z)=>{const c=cell(x,z);return G[c[1]*NX+c[0]]===1&&x>GX0&&x<GX0+NX*CS&&z>GZ0&&z<GZ0+NZ*CS};
function snap(x,z){if(free(x,z))return[x,z];let best=null,bd=1e9;for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++)if(G[iz*NX+ix]){const cx=GX0+(ix+.5)*CS,cz=GZ0+(iz+.5)*CS,d=(cx-x)*(cx-x)+(cz-z)*(cz-z);if(d<bd){bd=d;best=[cx,cz]}}return best||[x,z]}
const los=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(CS*.5));for(let i=1;i<n;i++){const t=i/n;if(!free(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false}return true};
function findPath(a,b){ // BFS en 8 vecindades + suavizado por línea de vista
  const s=cell(a[0],a[1]),g=cell(b[0],b[1]),sI=s[1]*NX+s[0],gI=g[1]*NX+g[0];
  if(!G[gI])return[b];const prev=new Int16Array(NX*NZ).fill(-2);prev[sI]=-1;const q=[sI];let h=0;
  while(h<q.length){const c=q[h++];if(c===gI)break;const cx=c%NX,cz=(c/NX)|0;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(nx<0||nz<0||nx>=NX||nz>=NZ)continue;const n=nz*NX+nx;
      if(prev[n]!==-2||!G[n])continue;if(dx&&dz&&(!G[cz*NX+nx]||!G[nz*NX+cx]))continue;prev[n]=c;q.push(n)}}
  if(prev[gI]===-2)return[b];const pts=[];for(let c=gI;c!==-1;c=prev[c])pts.push([GX0+((c%NX)+.5)*CS,GZ0+(((c/NX)|0)+.5)*CS]);pts.reverse();pts[pts.length-1]=b;
  const out=[];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!los(pts[i],pts[j]))j--;out.push(pts[j]);i=j}return out.length?out:[b]}
/* ---------------- estado ---------------- */
const Q=[],SC={t:-9,p:new THREE.Vector3(),lastGo:0};
/* posturas: altura de la pelvis, tobillos, hacia dónde apuntan las rodillas y cómo se apoya cada pie */
const pieQ=(fx,fy,fz,ux,uy,uz)=>{const f=new THREE.Vector3(fx,fy,fz).normalize(),z=f.negate(),x=new THREE.Vector3(ux,uy,uz).cross(z).normalize(),y=new THREE.Vector3().crossVectors(z,x);return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x,y,z))};
const MODES={stand:{py:.895,pz:0,w:0,a:[[-.1,.07,0],[.1,.07,0]],k:[[-.2,0,-1],[.2,0,-1]],q:[pieQ(-.14,0,-1,0,1,0),pieQ(.14,0,-1,0,1,0)]},
  kneel:{py:.215,pz:.235,w:1,a:[[-.09,.058,.262],[.09,.058,.262]],k:[[-.32,0,-1],[.32,0,-1]],q:[pieQ(.12,-.12,1,0,-1,-.1),pieQ(-.12,-.12,1,0,-1,-.1)]},
  sit:{py:.10,pz:0,w:1,a:[[.06,.065,-.36],[-.07,.085,-.30]],k:[[-1,.06,-.35],[1,.06,-.35]],q:[pieQ(1,-.05,.12,.1,.35,-1),pieQ(-1,-.05,.12,-.1,.35,-1)]}};
const H={x:1.6,z:2.3,y:Y0,yaw:0,fy:0,v:0,path:[],dest:null,hurry:false,phase:'walk',py:.895,pz:0,w:0,tp:0,ty:0,gy:0,gp:0,gyT:0,gpT:0,gT:2,lk:false,blink:3,phi:0,amp:0,hw:[0,0],idle:0,act:null,at:0,committed:false,sit:false,hat:1,carry:false,
  k:[new THREE.Vector3(-.2,0,-1),new THREE.Vector3(.2,0,-1)],a:[new THREE.Vector3(-.1,.07,0),new THREE.Vector3(.1,.07,0)],q:[MODES.stand.q[0].clone(),MODES.stand.q[1].clone()]};
const SITSPOT=[7.1,1.5,-Math.PI/2];            // descansa en el extremo del porche mirando al valle del río
const yawTo=(dx,dz)=>Math.atan2(-dx,-dz),angD=(a,b)=>{let d=b-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d};
const TG=new THREE.Vector3(),LK=new THREE.Vector3(),P1=new THREE.Vector3(),P2=new THREE.Vector3(),P3=new THREE.Vector3(),P4=new THREE.Vector3(),P5=new THREE.Vector3();
const w2r=(v,o)=>{o.set(v.x-H.x,v.y-H.y,v.z-H.z);const c=Math.cos(H.yaw),s=Math.sin(H.yaw),x=o.x*c-o.z*s,z=o.x*s+o.z*c;o.x=x/HS;o.z=z/HS;o.y/=HS;return o};   // mundo → raíz
const r2w=(v,o)=>{const c=Math.cos(H.yaw),s=Math.sin(H.yaw),x=v.x*HS,z=v.z*HS;o.set(H.x+x*c+z*s,H.y+v.y*HS,H.z-x*s+z*c);return o};
function goTo(x,z,fx,fz,hurry){const d=snap(x,z);H.path=findPath([H.x,H.z],d);H.dest=d;H.hurry=!!hurry;if(fx!=null)H.fy=yawTo(fx-d[0],fz-d[1])}
/* ---------------- API ---------------- */
export function makeHero(){build();buildGrid();scene.add(hero);hero.visible=false;hero.position.set(H.x,H.y,H.z)}
/* tarea puntual: {kind:'repair'|'tea'|'water'|'place'|'pet'|'wave', at:[x,y,z] (punto de trabajo en el mundo), done:()=>void}. done se llama a mitad del gesto. */
export function heroDo(t){if(Q.length>5)Q.shift();Q.push(t);H.idle=0}
export function heroScrub(p){SC.t=performance.now();SC.p.copy(p);H.idle=0}
export const heroBusy=()=>!!H.act||Q.length>0;
export function heroReset(){Q.length=0;H.act=null;H.carry=false;SC.t=-9}
function startTask(t){
  const p=P1.set(t.at[0],t.at[1],t.at[2]),hy=p.y-Y0;let m='stand',tool='mallet',d=.7*HS,sx=null;
  switch(t.kind){
    case'repair':if(hy<.9){m='kneel';d=.5*HS}else if(hy>2.4){tool='pole';d=1.7*HS}break;
    case'tea':sx=[p.x+1,p.z];break;
    case'water':sx=[p.x,p.z-.9];break;
    case'place':d=(hy>.9?.9:.8)*HS;break;
    case'pet':m='kneel';sx=[p.x-.9,p.z];break;
    case'wave':sx=[H.x,H.z];break;
    case'sweep':d=.95*HS;break;
    case'reach':d=.75*HS;break;
  }
  if(!sx)sx=[p.x,p.z+d];
  t.mode=m;t.tool=tool;H.act=t;H.at=0;H.committed=false;H.phase='walk';H.carry=t.kind==='place';goTo(sx[0],sx[1],p.x,p.z,false)}
/* ---------------- poses (devuelven la herramienta, el punto de mira y la inclinación del torso) ---------------- */
const hands=[null,null],HP=[new THREE.Vector3(),new THREE.Vector3()],POSE={tool:null,look:null,tp:0};
/* o: {eje: varilla que agarra · pal: hacia dónde mira la palma · dir: hacia dónde apuntan los dedos · c: 0 abierta..1 puño} */
const setHand=(i,v,o)=>{HP[i].copy(v);hands[i]=HP[i];GR[i]=o||null};
const GR=[null,null],N=(x,y,z)=>new THREE.Vector3(x,y,z),ABAJO=N(0,-1,0),FRENTE=N(0,0,-1),ARRIBA=N(0,1,0),ADEN=[N(1,0,.12),N(-1,0,.12)],EJ=[N(0,1,0),N(0,1,0)],MA=[{p:N(0,0,0)},{p:N(0,0,0)}],
  PLANA={pal:ABAJO,dir:FRENTE,c:.12},PARED={pal:FRENTE,dir:ARRIBA,c:.10},CUENCO=[{pal:ADEN[0],dir:N(0,.45,-1),c:.42},{pal:ADEN[1],dir:N(0,.45,-1),c:.42}],MUSLO=[{pal:N(.1,-.35,1),dir:N(.25,-1,-.2),c:.10},{pal:N(-.1,-.35,1),dir:N(-.25,-1,-.2),c:.10}],RODILLA=[{pal:ABAJO,dir:N(.15,-.25,-1),c:.18},{pal:ABAJO,dir:N(-.15,-.25,-1),c:.18}];
/* nada flota: lo que se sostiene no se aleja más de lo que da el brazo */
const HO=N(0,0,0),cerca=(v,i,r=.50)=>{HO.set(i?.2:-.2,H.py+.44+Math.min(0,H.tp)*-.0,H.pz).add(P4.set(0,Math.cos(H.tp)-1,Math.sin(H.tp)).multiplyScalar(.44));P4.subVectors(v,HO);if(P4.length()>r)v.copy(HO).add(P4.setLength(r));return v};
const mango=(i,m)=>{EJ[i].set(0,1,0).applyEuler(m.rotation);return{eje:EJ[i],c:PUNO}};
/* escoba larga: manos sobre el palo; el palo parte de la cintura hacia el objetivo */
function poleTo(P0,d){EJ[0].copy(d);EJ[1].copy(d);setHand(0,P0,{eje:EJ[0],c:PUNO});setHand(1,P4.copy(P0).addScaledVector(d,.42),{eje:EJ[1],c:PUNO});const g=tools.pole;g.position.copy(P0).addScaledVector(d,-.13);g.quaternion.setFromUnitVectors(_F,d);g.visible=true;POSE.tool=g}
function aimPole(sw){P2.set(.13,1.0,-.27);P3.copy(TG).sub(P2).normalize();P3.y=Math.min(P3.y,.96);P3.x+=sw;P3.normalize();poleTo(P2,P3)}
function endTask(){H.act=null;H.carry=false}
/* ojigi (お辞儀): manos juntas sobre los muslos, torso inclinado hacia adelante y mirada baja; dura BOW s con subida y bajada suaves */
const BOW=1.0;
function bowPose(u,kn){const k=Math.sin(Math.PI*clamp(u/BOW)),y=kn?.225:.78-.14*k,z=kn?-.03-.06*k:-.14-.05*k;P2.set(.12,y,z);setHand(1,P2,kn?RODILLA[1]:MUSLO[1]);P3.set(-.12,y,z);setHand(0,P3,kn?RODILLA[0]:MUSLO[0]);POSE.tp=-.6*k;POSE.look=LK.set(0,.35,-.6)}
function actPose(dt){
  const t=H.act,u=H.at,K=t.kind;w2r(P1.set(t.at[0],t.at[1],t.at[2]),TG);POSE.look=LK.copy(TG);POSE.tool=null;POSE.tp=0;
  if(K==='repair'){
    if(u<BOW){bowPose(u,t.mode==='kneel');return}                  // ojigi: un saludo breve a lo que se va a reparar, antes del primer golpe
    const v=u-BOW;
    if(t.tool==='pole'){aimPole(0);const jab=Math.pow(Math.sin((v%.6)/.6*Math.PI),2);P3.y+=jab*.12}
    else{const ph=(v%.55)/.55,d=.5+.5*Math.cos(ph*6.2832),raise=Math.pow(d,1.6)*.24;
      P2.copy(TG);P2.y+=raise+.05;P2.z+=.16;P2.x+=.06;cerca(P2,1);const m=tools.mallet;m.position.copy(P2);m.rotation.set(-.35-1.2*(1-d),0,-.12);m.visible=true;setHand(1,P2,mango(1,m));P3.copy(TG);P3.x-=.2;P3.y+=.05;P3.z+=.07;setHand(0,P3,PLANA);
      POSE.tool=m;POSE.tp=t.mode==='kneel'?-.86:-.14}
    if(!H.committed&&v>=1.35){H.committed=true;t.done&&t.done()}
    if(v>=1.75)endTask();return}
  if(K==='tea'){
    if(u<1.7){P2.copy(TG);P2.y+=.34;P2.z+=.1;P2.x+=.14;cerca(P2,1,.60);const pour=ease(clamp((u-.3)/.9)),m=tools.teapot;m.position.copy(P2);m.rotation.set(-pour*.95,0,0);m.visible=true;POSE.tool=m;P5.set(0,.03,.155).applyEuler(m.rotation).add(P2);setHand(1,P5,mango(1,m));
      P5.set(-.05,.135,.02).applyEuler(m.rotation).add(P2);setHand(0,P5,{pal:ABAJO,c:.30});POSE.tp=-.30;
      if(u>.55&&u<1.5&&Math.random()<dt*14){P4.set(P2.x,P2.y-.03,P2.z-.12);r2w(P4,P3);puff(P3.x,P3.y,P3.z,1,0xdfe9f2,.3,.4)}}
    else{/* con las dos manos hasta la boca, un sorbo y baja */
      const k=ease(clamp((u-1.7)/.6))*(1-ease(clamp((u-3.05)/.35))),sip=Math.sin(Math.PI*clamp((u-2.3)/.8)),y=1.18+.27*k,z=-.30+.115*k;P2.set(.055,y,z);P3.set(-.055,y,z);setHand(1,P2,CUENCO[1]);setHand(0,P3,CUENCO[0]);const c=tools.cup;c.position.set(0,y,z-.01);c.rotation.set(.75*sip*k,0,0);c.visible=true;POSE.tool=c;POSE.tp=-.05;POSE.look=LK.set(0,1.42+.22*sip,-.6)}
    if(!H.committed&&u>=1.4){H.committed=true;t.done&&t.done()}
    if(u>=3.4)endTask();return}
  if(K==='water'){
    const pour=ease(clamp((u-.3)/.7))*(1-ease(clamp((u-1.9)/.4))),m=tools.can;P2.copy(TG);P2.y+=.5;P2.z+=.24;P2.x+=.06;cerca(P2,1,.62);
    m.position.copy(P2);m.rotation.set(-pour*.8,0,0);P5.set(0,.06,.175).applyEuler(m.rotation).add(P2);setHand(1,P5,mango(1,m));P5.set(-.05,-.115,-.02).applyEuler(m.rotation).add(P2);setHand(0,P5,{pal:ARRIBA,dir:N(.5,0,-1),c:.25});m.visible=true;POSE.tool=m;POSE.tp=-.1;
    if(pour>.5&&Math.random()<dt*18){P4.set(P2.x,P2.y-.12,P2.z-.28);r2w(P4,P3);puff(P3.x,P3.y,P3.z,1,0x9fd6ff,.5,-.2)}
    if(!H.committed&&u>=1.1){H.committed=true;t.done&&t.done()}
    if(u>=2.3)endTask();return}
  if(K==='place'){
    const k=ease(clamp((u-.15)/.75));P2.set(0,1.0,-.36);P3.copy(TG);P3.y=Math.max(P3.y,.15);P3.z=Math.min(P3.z,-.15);if(P3.length()>.78)P3.setLength(.78);
    P2.lerp(P3,k);cerca(P2,1,.50);P3.copy(P2);P3.x-=.165;P3.y-=.05;setHand(0,P3,CUENCO[0]);P3.x+=.33;setHand(1,P3,CUENCO[1]);const b=tools.bundle;b.position.copy(P2);b.visible=u<.95;POSE.tool=b;POSE.tp=t.mode==='kneel'?-.5:-.15*k;
    if(!H.committed&&u>=.9){H.committed=true;H.carry=false;t.done&&t.done()}
    if(u>=1.7)endTask();return}
  if(K==='pet'){
    P2.copy(TG);P2.y+=.28;P2.x+=Math.sin(u*5)*.10;cerca(P2,1,.53);setHand(1,P2,{pal:ABAJO,dir:N(-.3,0,-1),c:.16});P3.set(-.17,.21,-.10);setHand(0,P3,RODILLA[0]);POSE.tp=-.70;
    if(!H.committed&&u>=.35){H.committed=true;t.done&&t.done()}
    if(u>=2.3)endTask();return}
  if(K==='wave'){{const w=Math.sin(u*9)*ease(clamp(u*3));P2.set(.36+w*.05,1.60,-.17);setHand(1,P2,{pal:FRENTE,dir:EJ[1].set(w*.38,1,-.05),c:0})}POSE.look=LK.set(0,1.5,-3);if(u>=1.5)endTask();return}
  if(K==='sweep'){   // barrer o apartar con la escoba larga, de lado a lado; t.fx = color de lo que se levanta
    aimPole(Math.sin(u*5.4)*.34);
    if(Math.random()<dt*9&&t.fx!=null){r2w(TG,P3);puff(P3.x+(Math.random()-.5)*.7,P3.y+.05,P3.z+(Math.random()-.5)*.3,1,t.fx,.8,.5)}
    if(!H.committed&&u>=1.7){H.committed=true;t.done&&t.done()}
    if(u>=3.4)endTask();return}
  if(K==='reach'){   // llevar una mano hasta el punto (abrir una ventana, encender una luz, dejar un farol)
    const k=ease(clamp((u-.15)/.6));P2.set(0,1.0,-.3);P3.copy(TG);if(P3.length()>.8)P3.setLength(.8);P2.lerp(P3,k);P2.y+=Math.sin(u*3)*.015;setHand(1,P2,PARED);POSE.tp=-.1*k;
    if(!H.committed&&u>=.9){H.committed=true;t.done&&t.done()}
    if(u>=1.9)endTask();return}
  endTask()}
function scrubPose(T){
  w2r(SC.p,TG);const hy=SC.p.y-Y0;POSE.look=LK.copy(TG);POSE.tool=null;POSE.tp=0;
  if(hy<.9){P2.copy(TG);P2.x+=Math.cos(T*7)*.08;P2.z+=Math.sin(T*7)*.06;P2.y+=.045;P2.z+=.03;cerca(P2,1,.545);setHand(1,P2,PLANA);P3.copy(TG);P3.x-=.24;P3.y+=.03;P3.z+=.08;cerca(P3,0,.545);setHand(0,P3,PLANA);
    const r=tools.rag;r.position.copy(P2);r.position.y+=.025;r.rotation.set(0,0,0);r.visible=true;POSE.tool=r;POSE.tp=-1.02}
  else if(TG.y<1.75){P2.copy(TG);P2.x+=Math.cos(T*7)*.07;P2.y+=Math.sin(T*7)*.06;P2.z+=.05;cerca(P2,1,.53);setHand(1,P2,PARED);const r=tools.rag;r.position.copy(P2);r.position.z-=.095;r.position.y+=.045;r.rotation.set(-1.4,0,0);r.visible=true;POSE.tool=r;POSE.tp=-.08}
  else{aimPole(Math.sin(T*3.2)*.09);POSE.tp=.05}}
/* ---------------- bucle ---------------- */
const PZ_={pel:N(0,.86,0),pq:[0,0,0],tor:[0,0,0],cab:[0,0,0],br:0,man:MA,ank:[N(0,0,0),N(0,0,0)],rod:H.k,pie:[new THREE.Quaternion(),new THREE.Quaternion()],pun:[0,0]},PS={z:0,y:0,giro:0,punta:0},EX_=N(1,0,0);
export function heroStep(dt,T){
  if(!hero.parent)return;hero.visible=RT.started&&!HF.hide;if(!RT.started)return;dt=Math.min(dt,.05);
  const now=performance.now();
  if(!H.act&&Q.length)startTask(Q.shift());
  const scrubbing=!H.act&&now-SC.t<500,canWalk=H.py>.6;
  /* qué hace: tarea puntual > fregado > descanso */
  if(scrubbing){H.idle=0;H.sit=false;const hy=SC.p.y-Y0,d=(hy<.9?.5:hy<2.4?.54:1.7)*HS;
    if(now-SC.lastGo>250){SC.lastGo=now;const want=snap(SC.p.x,SC.p.z+d);
      if(Math.hypot(H.x-want[0],H.z-want[1])>.7&&(!H.path.length||Math.hypot(H.dest[0]-want[0],H.dest[1]-want[1])>.5))goTo(want[0],want[1],null,null,true)}
    H.fy=yawTo(SC.p.x-H.x,SC.p.z-H.z)}
  else if(!H.act){H.idle+=dt;if(H.idle>8&&!H.sit){H.sit=true;goTo(SITSPOT[0],SITSPOT[1],SITSPOT[0]+1,SITSPOT[1])}}
  else H.sit=false;
  /* movimiento por la ruta (solo de pie) */
  let moving=false;
  if(H.path.length&&canWalk){const p=H.path[0],dx=p[0]-H.x,dz=p[1]-H.z,dist=Math.hypot(dx,dz);
    if(dist<.06)H.path.shift();
    else{const vt=H.hurry?3.6:2.1;H.v+=(vt-H.v)*e(dt,6);const st=Math.min(dist,H.v*dt);H.x+=dx/dist*st;H.z+=dz/dist*st;moving=H.v>.15;H.yaw+=angD(H.yaw,yawTo(dx,dz))*e(dt,10)}}
  else{H.v+=(0-H.v)*e(dt,8);H.yaw+=angD(H.yaw,H.fy)*e(dt,7)}
  const arrived=!H.path.length,rise=H.path.length>0&&!canWalk;   // sin ruta pendiente = llegó; si debe caminar y está agachado, primero se levanta
  if(H.act&&H.phase==='walk'&&arrived&&Math.abs(angD(H.yaw,H.fy))<.25){H.phase='act';H.at=0}
  if(H.act&&H.phase==='act')H.at+=dt;
  /* pose del momento */
  for(const k in tools)tools[k].visible=false;
  hands[0]=hands[1]=null;POSE.tool=null;POSE.look=null;POSE.tp=0;let want='stand';
  if(H.act&&H.phase==='act'){actPose(dt);if(H.act)want=H.act.mode}
  else if(scrubbing&&arrived){scrubPose(T);want=(SC.p.y-Y0)<.9?'kneel':'stand'}
  else if(H.carry){P2.set(-.165,.92,-.32);setHand(0,P2,CUENCO[0]);P2.x=.165;setHand(1,P2,CUENCO[1]);tools.bundle.position.set(0,.97,-.33);tools.bundle.visible=true}
  else if(!H.act&&H.sit&&arrived&&Math.hypot(H.x-SITSPOT[0],H.z-SITSPOT[1])<.25){H.fy=SITSPOT[2];want='sit'}
  if(rise)want='stand';
  const M=MODES[want],kk=e(dt,6);
  H.py+=(M.py-H.py)*kk;H.pz+=(M.pz-H.pz)*kk;H.w+=(M.w-H.w)*kk;
  for(let i=0;i<2;i++){H.k[i].lerp(P4.set(...M.k[i]),kk);H.a[i].lerp(P4.set(...M.a[i]),kk);H.q[i].slerp(M.q[i],kk)}
  /* marcha: la fase avanza con los metros recorridos y el pie de apoyo retrocede justo lo que avanza el cuerpo, así que no patina */
  H.amp+=((moving?1:0)-H.amp)*e(dt,7);const vm=H.v/HS,ZL=zancada(vm),AP=apoyo(vm),am=H.amp*(1-H.w);if(moving)H.phi=(H.phi+dt*vm/ZL)%1;
  const c1=Math.cos(6.2832*H.phi),s1=Math.sin(6.2832*H.phi),c2=Math.cos(12.5664*(H.phi-.04)),co=vm>2.4?1:0;H.co=(H.co||0)+(co-(H.co||0))*e(dt,4);
  for(let i=0;i<2;i++){const sd=i?1:-1;pisada(PS,H.phi+(i?0:.5),ZL,AP,am);PZ_.ank[i].set(lerp(H.a[i].x,sd*.075,am),H.a[i].y+PS.y-.07,H.a[i].z+PS.z);
    PZ_.pie[i].copy(H.q[i]).multiply(_q.setFromAxisAngle(EX_,PS.giro));PZ_.pun[i]=PS.punta}
  /* pelvis: cae hacia el pie de apoyo, gira con la zancada y sube al pasar sobre la pierna; quieto, el peso pasa despacio de un pie al otro */
  const br=Math.sin(T*1.25),es=(1-H.amp)*(1-H.w),ps=Math.sin(T*.21)*.7+Math.sin(T*.083+1)*.5;
  H.tp+=((POSE.tp-(.035+.05*(H.co||0))*H.amp)-H.tp)*e(dt,6);
  PZ_.pel.set(am*-.020*Math.cos(6.2832*(H.phi-AP/2-.5))+es*ps*.022,H.py+.01-am*(.030+.018*c2*(1+.6*(H.co||0)))-es*.006*Math.abs(ps)-.02*es*Math.min(0,H.tp)*-1,H.pz-H.tp*.17*(1-H.w)*(1-H.amp));
  PZ_.pq[0]=H.tp*(H.w>.5?.30:.46);PZ_.pq[1]=am*.10*c1;PZ_.pq[2]=am*.05*s1+es*ps*.035;
  PZ_.tor[0]=H.tp+br*.008;PZ_.tor[1]=-am*.11*c1;PZ_.tor[2]=-am*.018*s1-es*ps*.022;PZ_.br=br;H.ty=PZ_.tor[1];
  /* manos: las que trabajan van a su sitio; las libres cuelgan de los hombros y se balancean al revés que las piernas, con el codo algo doblado al ir adelante */
  _q.setFromEuler(_e.set(PZ_.tor[0],PZ_.tor[1],PZ_.tor[2],'YXZ'));
  for(let i=0;i<2;i++){const sd=i?1:-1,m=MA[i];H.hw[i]+=((hands[i]?1:0)-H.hw[i])*e(dt,8);const sw=(i?1:-1)*c1*am*(.17+.05*(H.co||0)),ad=Math.max(0,-sw);
    m.eje=m.pal=m.dir=null;m.g=null;m.c=FLOJA;m.ya=H.hw[i]>.96;
    P5.set(sd*(.255-.03*ad),-.085+ad*.42+.16*(H.co||0)*am,-.035+sw-.10*(H.co||0)*am).applyQuaternion(_q).add(PZ_.pel);
    if(want==='sit'&&!hands[i]){P3.set(sd*.30,.235,-.25);P5.lerp(P3,H.w);if(H.w>.6)Object.assign(m,RODILLA[i])}
    else if(want==='kneel'&&!hands[i]){P3.set(sd*.13,.235,.0);P5.lerp(P3,H.w);if(H.w>.6)Object.assign(m,RODILLA[i])}
    if(hands[i]){P5.lerp(hands[i],H.hw[i]);if(GR[i]&&H.hw[i]>.25)Object.assign(m,GR[i])}
    m.p.copy(P5)}
  /* cabeza: mira la tarea o curiosea con rebote suave; el kasa «se cuelga» al entrar al cuarto */
  H.gT-=dt;if(H.gT<=0){H.gT=2.5+Math.random()*5;H.gyT=Math.random()<.55?(Math.random()-.5)*.3:(Math.random()<.5?-1:1)*(.4+Math.random()*.5);H.gpT=Math.random()*.1-.02;H.lk=H.sit&&Math.random()<.7}
  let gy=H.gyT,gp=H.gpT;
  if(POSE.look&&!moving){P2.copy(POSE.look);P2.y-=H.py+.73;gy=clamp(yawTo(P2.x,P2.z)-H.ty,-.9,.9);gp=clamp(Math.atan2(P2.y,Math.hypot(P2.x,P2.z))-H.tp*.6,-.6,.5)}
  else if(want==='sit'){gy=H.lk?.35:0;gp=-.03}
  H.gy+=(gy-H.gy)*e(dt,6);H.gp+=(gp-H.gp)*e(dt,6);
  PZ_.cab[0]=clamp(H.gp-H.tp*.55+Math.sin(T*.5)*.012,-.7,.75);PZ_.cab[1]=clamp(H.gy-H.ty+Math.sin(T*.35)*.025,-1.1,1.1);PZ_.cab[2]=-PZ_.tor[2]*.8;cu.pose(PZ_,dt);
  {const g=gustAt(H.x,H.z);tails.rotation.set(.25+g*.5+Math.sin(T*5.3)*.1*(.3+g),Math.sin(T*3.1)*.2*(.3+g),0)}
  H.blink-=dt;{const k=H.blink<.12?.15:1;eyes[0].scale.y=eyes[1].scale.y=.85*k;if(H.blink<=0)H.blink=2.5+Math.random()*4.5}
  const indoors=H.x>-2.4&&H.x<5.4&&H.z<.95;H.hat+=((indoors?0:1)-H.hat)*e(dt,6);hatG.scale.setScalar(Math.max(.001,H.hat));hatG.visible=H.hat>.02;
  /* altura del suelo (el tatami sube 7 cm al reparar el piso) y colocación */
  const gyT=Y0+((state.repaired.piso&&H.x>-2.3&&H.x<5.4&&H.z>-2.7&&H.z<1.07)?.07:0);H.y+=(gyT-H.y)*e(dt,12);
  hero.position.set(H.x,H.y,H.z);hero.rotation.y=H.yaw;
  shadow.scale.setScalar(want==='stand'?1:want==='kneel'?1.15:1.3);
}
export const heroState=H;export const cuerpoHero=()=>[cu,PZ_];
