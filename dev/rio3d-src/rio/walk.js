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
import {camino} from '../lightmsg.js';
const T3=(a)=>a[lang()]||a.es;
let btn=null,back=null,enter=null,W=null,wasStill=false,pt=[],tempG=null,vel=0,arrived=false;
const V=new THREE.Vector3();
S.walk=false;
const mkBtn=(id,css)=>{const b=document.createElement('button');b.type='button';b.id=id;b.style.cssText='position:fixed;z-index:58;min-height:44px;padding:8px 18px;border-radius:99px;border:1px solid #a8926a;background:rgba(230,218,191,.92);color:#2a231c;font:600 .88rem system-u'+'i,sans-serif;display:none;'+css;document.body.appendChild(b);return b};
function init(){
  btn=mkBtn('walkBtn','left:50%;transform:translateX(-50%);bottom:max(150px,calc(env(safe-area-inset-bottom) + 142px));');
  back=mkBtn('walkBack','left:50%;transform:translateX(-50%);bottom:max(96px,calc(env(safe-area-inset-bottom) + 88px));');
  enter=mkBtn('walkEnter','left:50%;transform:translateX(-50%);bottom:max(204px,calc(env(safe-area-inset-bottom) + 196px));background:rgba(120,70,40,.92);');enter.onclick=()=>{location.href='../cabana3d/'};
  btn.onclick=start;back.onclick=stop;
}
/* temple con camino cercano (en coordenadas del río) */
function templeNear(ps){for(const [k,g] of lmMade){if(lmType(k)===5&&g.userData.path&&Math.abs(-g.position.z-ps)<90)return g}return null}
const velo=()=>{let f=document.getElementById('walkVelo');if(!f){f=document.createElement('div');f.id='walkVelo';f.style.cssText='position:fixed;inset:0;z-index:57;background:#1d1a22;opacity:0;pointer-events:none;transition:opacity .55s ease';document.body.appendChild(f)}return f};
let ocupado=false;const cruza=fn=>{if(ocupado)return;ocupado=true;const f=velo();f.style.opacity=1;setTimeout(()=>{try{fn()}finally{f.style.opacity=0;setTimeout(()=>{ocupado=false},450)}},600)};
function start(){const g=tempG;if(!g||!g.userData.senda)return;cruza(()=>{
  g.updateMatrixWorld(true);pt=g.userData.path.map(([x,z])=>[x,z]);
  const a=pt[0],b=pt[4];W={g,x:a[0],z:a[1],hd:Math.atan2(b[0]-a[0],-(b[1]-a[1])),i:0,y:null,yp:0,pit:0,paso:0,pie:1,q:0,qa:0};
  wasStill=STILL.on;STILL.on=true;S.walk=true;arrived=false;vel=0;LOOK.yaw=LOOK.pitch=0;RATON.pie=true;
  toast(T3({es:'Empuja el joystick hacia adelante (o W) para caminar · a los lados giras · suelta para detenerte',en:'Push the joystick forward (or W) to walk · sideways to turn · release to stop',ja:'スティックを前へ（または W で）歩く · 横で向きを変える · 離すと止まります'}))})}
function stop(){cruza(()=>{S.walk=false;W=null;STILL.on=wasStill;RATON.pie=false;LOOK.yaw=LOOK.pitch=0})}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
/* tramo del sendero más cercano a (x,z): busca alrededor de donde ibas */
function cerca(x,z,i0){let d2=1e9,bi=0,bt=0;for(let i=Math.max(0,i0-12);i<Math.min(pt.length-1,i0+13);i++){const p=pt[i],q=pt[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=lim(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1),u=x-p[0]-dx*t,v=z-p[1]-dz*t,d=u*u+v*v;if(d<d2){d2=d;bi=i;bt=t}}return[Math.sqrt(d2),bi,bt]}
const VW=new THREE.Vector3(),suelo=(x,z)=>{const p=W.g.userData.senda.piso(x,z);if(p!=null)return p;W.g.localToWorld(VW.set(x,0,z));return H(VW.x,-VW.z)};
export function walkStep(dt){
  if(!btn&&typeof document!=='undefined')init();if(!btn)return;
  const show=S.started&&camino()&&!S.walk&&!S.visit&&!S.X.photo;
  tempG=show?templeNear(P.dist||-P.pz):null;
  btn.style.display=tempG?'block':'none';if(tempG)btn.textContent=T3({es:'Caminar hacia la colina',en:'Walk to the hill',ja:'丘へ歩く'});
  back.style.display=S.walk?'block':'none';if(S.walk)back.textContent=T3({es:'Volver a la canoa',en:'Back to the canoe',ja:'カヌーに戻る'});
  enter.style.display=S.walk&&arrived?'block':'none';if(S.walk&&arrived)enter.textContent=T3({es:'Entrar a la cabaña',en:'Enter the cabin',ja:'小屋に入る'});
  if(!S.walk||!W)return;
  /* se camina como en los demás lugares: tú llevas el rumbo y el paso. Todo en el marco del lugar */
  const w=W,D=w.g.userData.senda,cm=(window.UX&&UX.calm&&UX.calm())?.25:1,f=P.key.up||RATON.rema?1:P.hold?Math.max(.35,IN.ade):0,giro=IN.steer+IN.pad+(P.key.r?1:0)-(P.key.l?1:0),raton=RATON.on&&RATON.vivo;
  let [d,i,t]=cerca(w.x,w.z,w.i);w.i=i;
  /* rumbo: gira con inercia; si no diriges, el cuerpo sigue la curva del sendero mirando unos metros adelante (hacia el lado al que ya ibas) */
  w.q+=(giro*1.25-w.q)*Math.min(1,dt*7);w.hd+=w.q*dt;if(raton){w.hd+=RATON.giro*dt;w.hd-=LOOK.yaw*Math.min(1,vel)*.6*dt}
  const libre=D.libre(w.x,w.z);let au=0;
  if(vel>.15&&Math.abs(giro)<.12&&!libre){const p=pt[i],q=pt[i+1],s=Math.cos(wrap(Math.atan2(q[0]-p[0],-(q[1]-p[1]))-w.hd))>=0?1:-1,m=pt[lim(i+s*7,0,pt.length-1)],dx=m[0]-w.x,dz=m[1]-w.z;if(Math.hypot(dx,dz)>1){const e=wrap(Math.atan2(dx,-dz)-w.hd);if(Math.abs(e)<1.6)au=lim(e*(raton?.6:1.3),-.6,.6)*Math.min(1,vel)}}
  w.qa+=(au-w.qa)*(1-Math.exp(-dt*3));w.hd+=w.qa*dt;
  /* paso: arranca y frena sin tirones, y sube más despacio de lo que anda en llano */
  const y0=suelo(w.x,w.z),sx=Math.sin(w.hd),sz=-Math.cos(w.hd),pe=lim((suelo(w.x+sx*.9,w.z+sz*.9)-y0)/.9,-.6,.6);
  vel+=(f*1.9*(1-Math.min(.32,Math.abs(pe)*.8))-vel)*(1-Math.exp(-dt*(f?2.4:4.2)));if(vel<.004)vel=0;
  let x=w.x+sx*vel*dt,z=w.z+sz*vel*dt;
  /* borde: no hay un muro; el sendero te devuelve con suavidad */
  if(!D.libre(x,z)){[d,i,t]=cerca(x,z,w.i);const an=D.ancho(i);if(d>an){const p=pt[i],q=pt[i+1],cx=p[0]+(q[0]-p[0])*t,cz=p[1]+(q[1]-p[1])*t,e=(d-an)/d*(d>an+.5?1:1-Math.exp(-dt*9));x+=(cx-x)*e;z+=(cz-z)*e}}
  const mov=Math.hypot(x-w.x,z-w.z);w.x=x;w.z=z;
  /* altura: los escalones se sienten, pero no golpean */
  const yg=suelo(x,z);if(w.y==null)w.y=yg;w.y+=(yg-w.y)*(1-Math.exp(-dt*8));w.pit+=(lim(pe,-.4,.4)*.42-w.pit)*(1-Math.exp(-dt*1.6));
  /* un paso cada .74 m: cabeceo, vaivén y sonido van juntos */
  const antes=Math.floor(w.paso);w.paso+=mov/(.74-.16*Math.min(1,Math.abs(pe)*2));if(Math.floor(w.paso)!==antes&&vel>.3){w.pie=-w.pie;try{A.paso(D.tipo(x,z),w.pie)}catch(e){}}
  const kp=Math.min(1,vel/1.2)*cm,fa=w.paso*Math.PI,by=(Math.abs(Math.sin(fa))-.64)*.042*kp+Math.sin((P.t||0)*.8)*.006*cm,la=Math.cos(fa)*.018*kp;
  w.g.localToWorld(V.set(x,0,z));const gi=w.g.rotation.y,yaw=w.hd-gi;
  cam.position.set(V.x+Math.cos(yaw)*la,w.y+1.62+by,V.z+Math.sin(yaw)*la);
  cam.rotation.set(w.pit+LOOK.pitch*.85-IN.pitch*.1,-yaw+LOOK.yaw,Math.cos(fa)*-.0022*kp,'YXZ');
  const pu=Math.hypot(x-D.puerta[0],z-D.puerta[1])<3.4;
  if(pu&&!w.llego){w.llego=true;toast(T3({es:'Llegaste a la cabaña de la colina. Aquí el camino descansa.',en:'You reached the hill cabin. The path rests here.',ja:'丘の小屋に着きました。道はここで休みます。'}))}
  arrived=pu;
}
