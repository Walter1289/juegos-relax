/* Caminar el camino: tras liberar las luces en el templo, un botón deja bajar de la canoa y recorrer a pie el camino hasta la cabaña de la colina.
   Nada avanza solo: empuja hacia adelante para caminar, a los lados giras, suelta para detenerte. El sendero acompaña el rumbo, pero no lo impone; todo su trazado viene de world.js (colina) y lm-colina.js. */
import * as THREE from 'three';
import {S,P} from './state.js';
import {cam} from './core.js';
import {H,lmType} from './world.js';
import {lmMade} from './lm-data.js';
import {STILL} from '../still.js';
import {IN,LOOK,RATON} from './input.js';
import {toast} from './hud.js';
import {A} from '../audio-rio.js';
import {lang} from '../i18n.js';
import {camino,avisarSubida} from '../lightmsg.js';
import {lim,wrap,andante,gira,acompana,marcha,sube,pisa,vaiven,curva} from './paso.js';
import {enter} from './visit.js';
import {saleHacia,adelanta} from '../carga.js';
const T3=(a)=>a[lang()]||a.es;
let btn=null,back=null,W=null,wasStill=false,pt=[],tempG=null,entra=false;
const V=new THREE.Vector3();
S.walk=false;
const mkBtn=(id,css)=>{const b=document.createElement('button');b.type='button';b.id=id;b.style.cssText='position:fixed;z-index:58;min-height:44px;padding:8px 18px;border-radius:99px;border:1px solid #a8926a;background:rgba(230,218,191,.92);color:#2a231c;font:600 .88rem system-u'+'i,sans-serif;display:none;'+css;document.body.appendChild(b);return b};
function init(){
  btn=mkBtn('walkBtn','left:50%;transform:translateX(-50%);bottom:max(150px,calc(env(safe-area-inset-bottom) + 142px));');
  back=mkBtn('walkBack','left:50%;transform:translateX(-50%);bottom:max(96px,calc(env(safe-area-inset-bottom) + 88px));');
  btn.onclick=start;back.onclick=stop;
}
/* temple con camino cercano (en coordenadas del río) */
function templeNear(ps){for(const [k,g] of lmMade){if(lmType(k)===5&&g.userData.path&&Math.abs(-g.position.z-ps)<90)return g}return null}
const velo=()=>{let f=document.getElementById('walkVelo');if(!f){f=document.createElement('div');f.id='walkVelo';f.style.cssText='position:fixed;inset:0;z-index:57;background:#1d1a22;opacity:0;pointer-events:none;transition:opacity .55s ease';document.body.appendChild(f)}return f};
let ocupado=false;const cruza=fn=>{if(ocupado)return;ocupado=true;const f=velo();f.style.opacity=1;setTimeout(()=>{try{fn()}finally{f.style.opacity=0;setTimeout(()=>{ocupado=false},450)}},600)};
/* bajar: sales por la puerta de la cabaña y el sendero te lleva al templo. El telón ya está puesto: sin fundido propio */
export function bajaDesdeCabana(g){if(!g.userData.senda||S.walk)return false;if(!btn)init();g.updateMatrixWorld(true);pt=g.userData.path.map(([x,z])=>[x,z]);const D=g.userData.senda,n=pt.length;
  /* un paso delante de la puerta, mirando hacia donde empieza la bajada */
  const x=pt[n-1][0]*.5+D.puerta[0]*.5,z=D.puerta[1],a=pt[n-2];W=Object.assign(andante(Math.atan2(a[0]-x,-(a[1]-z))),{g,x,z,i:n-2,baja:true,pasea:true,llego:true});
  wasStill=STILL.on;STILL.on=true;S.walk=true;entra=false;LOOK.yaw=LOOK.pitch=0;RATON.pie=true;
  setTimeout(()=>toast(T3({es:'Empuja hacia adelante para bajar la colina: el sendero termina en el Templo de la campana',en:'Push forward to walk down the hill: the path ends at the Bell Temple',ja:'前へ押して丘を下りましょう。小道は鐘の寺へ続きます'})),1500);return true}
/* al pie del sendero: del paseo se pasa al templo sin botón */
function alTemplo(){const g=W.g;entra=true;cruza(()=>{S.walk=false;W=null;entra=false;STILL.on=wasStill;RATON.pie=false;LOOK.yaw=LOOK.pitch=0;enter(g,true)})}
function start(){const g=tempG;if(!g||!g.userData.senda)return;cruza(()=>{
  g.updateMatrixWorld(true);pt=g.userData.path.map(([x,z])=>[x,z]);
  const a=pt[0],b=pt[4];W=Object.assign(andante(Math.atan2(b[0]-a[0],-(b[1]-a[1]))),{g,x:a[0],z:a[1],i:0});
  wasStill=STILL.on;STILL.on=true;S.walk=true;entra=false;adelanta('../cabana3d/');LOOK.yaw=LOOK.pitch=0;RATON.pie=true;
  toast(T3({es:'Empuja el joystick hacia adelante (o W) para caminar · a los lados giras · suelta para detenerte',en:'Push the joystick forward (or W) to walk · sideways to turn · release to stop',ja:'スティックを前へ（または W で）歩く · 横で向きを変える · 離すと止まります'}))})}
function stop(){cruza(()=>{S.walk=false;W=null;STILL.on=wasStill;RATON.pie=false;LOOK.yaw=LOOK.pitch=0})}
/* tramo del sendero más cercano a (x,z): busca alrededor de donde ibas */
function cerca(x,z,i0){let d2=1e9,bi=0,bt=0;for(let i=Math.max(0,i0-12);i<Math.min(pt.length-1,i0+13);i++){const p=pt[i],q=pt[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=lim(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1),u=x-p[0]-dx*t,v=z-p[1]-dz*t,d=u*u+v*v;if(d<d2){d2=d;bi=i;bt=t}}return[Math.sqrt(d2),bi,bt]}
const VW=new THREE.Vector3(),suelo=(x,z)=>{const p=W.g.userData.senda.piso(x,z);if(p!=null)return p;W.g.localToWorld(VW.set(x,0,z));return H(VW.x,-VW.z)};
export function walkStep(dt){
  if(!btn&&typeof document!=='undefined')init();if(!btn)return;
  const show=S.started&&camino()&&!S.walk&&!S.visit&&!S.X.photo;
  tempG=show?templeNear(P.dist||-P.pz):null;
  btn.style.display=tempG?'block':'none';if(tempG)btn.textContent=T3({es:'Caminar hacia la colina',en:'Walk to the hill',ja:'丘へ歩く'});
  back.style.display=S.walk&&!entra?'block':'none';if(S.walk)back.textContent=T3({es:'Volver a la canoa',en:'Back to the canoe',ja:'カヌーに戻る'});
  if(!S.walk||!W)return;
  /* se camina como en los demás lugares: tú llevas el rumbo y el paso. Todo en el marco del lugar */
  const w=W,D=w.g.userData.senda,cm=(window.UX&&UX.calm&&UX.calm())?.25:1,f=entra?.8:P.key.up||RATON.rema?1:P.hold?Math.max(.35,IN.ade):0,giro=IN.steer+IN.pad+(P.key.r?1:0)-(P.key.l?1:0),raton=RATON.on&&RATON.vivo;
  let [d,i,t]=cerca(w.x,w.z,w.i);w.i=i;
  /* rumbo: gira con inercia; si no diriges, el cuerpo sigue la curva del sendero mirando unos metros adelante (hacia el lado al que ya ibas) */
  gira(w,dt,giro);if(raton){w.hd+=RATON.giro*dt;w.hd-=LOOK.yaw*Math.min(1,w.vel)*.6*dt}
  const libre=D.libre(w.x,w.z);let au=0;
  if(libre&&Math.abs(giro)>.3)w.pasea=true;   /* quien gira a mano en la terraza quiere pasear, no entrar */
  if(w.vel>.15&&libre&&!w.pasea){const e=wrap(Math.atan2(D.puerta[0]-w.x,-(D.puerta[1]-w.z))-w.hd);if(Math.abs(e)<2)au=lim(e*1.6,-1.1,1.1)}
  if(libre&&w.baja&&w.pasea&&Math.abs(giro)<.12)au=curva(pt,w.x,w.z,w.hd,w.vel,2.2,3)*1.6;   /* al salir de la casa, la terraza también lleva al sendero */
  if(w.vel>.15&&Math.abs(giro)<.12&&!libre){const p=pt[i],q=pt[i+1],s=Math.cos(wrap(Math.atan2(q[0]-p[0],-(q[1]-p[1]))-w.hd))>=0?1:-1,m=pt[lim(i+s*7,0,pt.length-1)],dx=m[0]-w.x,dz=m[1]-w.z;if(Math.hypot(dx,dz)>1){const e=wrap(Math.atan2(dx,-dz)-w.hd);if(Math.abs(e)<1.6)au=lim(e*(raton?.6:1.3),-.6,.6)*Math.min(1,w.vel)}}
  acompana(w,dt,au);
  /* paso: arranca y frena sin tirones, y sube más despacio de lo que anda en llano */
  const y0=suelo(w.x,w.z),sx=Math.sin(w.hd),sz=-Math.cos(w.hd),pe=lim((suelo(w.x+sx*.9,w.z+sz*.9)-y0)/.9,-.6,.6);
  const vel=marcha(w,dt,f,1.9,pe);
  let x=w.x+sx*vel*dt,z=w.z+sz*vel*dt;
  /* borde: no hay un muro; el sendero te devuelve con suavidad */
  if(!D.libre(x,z)){[d,i,t]=cerca(x,z,w.i);const an=D.ancho(i);if(d>an){const p=pt[i],q=pt[i+1],cx=p[0]+(q[0]-p[0])*t,cz=p[1]+(q[1]-p[1])*t,e=(d-an)/d*(d>an+.5?1:1-Math.exp(-dt*9));x+=(cx-x)*e;z+=(cz-z)*e}}
  const mov=Math.hypot(x-w.x,z-w.z);w.x=x;w.z=z;
  sube(w,dt,suelo(x,z),pe);pisa(w,mov,pe,()=>D.tipo(x,z));const {by,la,rz}=vaiven(w,P.t||0,cm);
  w.g.localToWorld(V.set(x,0,z));const gi=w.g.rotation.y,yaw=w.hd-gi;
  cam.position.set(V.x+Math.cos(yaw)*la,w.ya+1.62+by,V.z+Math.sin(yaw)*la);
  cam.rotation.set(w.pit+LOOK.pitch*.85-IN.pitch*.1,-yaw+LOOK.yaw,rz,'YXZ');
  /* la puerta: al llegar a la terraza avisa; si caminas hacia ella se abre sola, sin botón. Si solo paseas por la terraza, no pasa nada */
  if(w.baja&&!entra&&w.i<4&&w.vel>.1&&Math.hypot(x-pt[0][0],z-pt[0][1])<2.6){alTemplo();return}
  if(w.baja&&Math.hypot(D.puerta[0]-x,D.puerta[1]-z)>9)w.pasea=w.llego=false;   /* ya lejos: si decides volver, la puerta se abre de nuevo */
  const px=D.puerta[0]-x,pz=D.puerta[1]-z,pu=Math.hypot(px,pz);
  if(pu<4&&!w.llego){w.llego=true;toast(T3({es:'Llegaste a la cabaña de la colina. Camina hacia la puerta para entrar.',en:'You reached the hill cabin. Walk to the door to go in.',ja:'丘の小屋に着きました。戸口へ歩くと中に入れます。'}))}
  if(!entra&&pu<1.9&&f>0&&Math.cos(wrap(Math.atan2(px,-pz)-w.hd))>.55){entra=true;avisarSubida();saleHacia('../cabana3d/')}
}
