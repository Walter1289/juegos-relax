/* Entrada del jugador: puntero (timón/cabeceo), teclado (P.key) y estado de dirección compartido (IN). */
import {A} from '../audio-rio.js';
import {clamp} from './util.js';
import {S,skipCine,P} from './state.js';
import {canvas} from './core.js';
/* dirección por puntero: steer (-1..1) y pitch (cabeceo de la mirada) */
export const IN={steer:0,pitch:0,pad:0,ade:0};   /* ade: cuánto se empuja hacia adelante (0–1): es lo que rema o camina */
const empuja=y=>{IN.ade=clamp((sy-y-12)/48,0,1);P.hold=IN.ade>.05};   /* tocar ya no rema: hay que mover el dedo hacia adelante */
/* mirada libre de 360°: arrastrar gira la vista sin tocar el rumbo de la canoa. auto: vuelve sola al frente tras unos segundos (esquema estándar) */
export const LOOK={on:false,drag:false,auto:true,yaw:0,pitch:0,vy:0,lx:0,ly:0,lt:0,t:99};
/* esquema táctil: 'std' = izquierda dirige (joystick flotante), derecha mira, botones ✕ ○ □ △ y Start; 'classic' = el control anterior */
export const CTL={scheme:'std',ui:null,onScheme:null};
try{const v=localStorage.getItem('rio3d-ctl');if(v==='classic'||v==='std')CTL.scheme=v}catch(e){}
LOOK.auto=CTL.scheme==='std';
/* mirar con el ratón sin presionar (computadora): la posición del cursor dice hacia dónde se mira. En el centro, al frente; hacia un lado, la vista gira hasta ~75°;
   pegado al borde sigue girando despacio, para poder mirar atrás. Presionar en cualquier parte rema y, arrastrando, dirige: mientras tanto la vista se queda quieta.
   No captura el cursor: los botones siguen a mano. Un toque o un mando lo apagan hasta que el ratón vuelva a moverse */
export const RATON={on:true,vivo:false,u:0,v:0,ou:0,ov:0,ex:0,giro:0,gy:0,gp:0,pie:false,rema:false};
try{RATON.on=localStorage.getItem('rio3d-raton')!=='0'}catch(e){}
export function setRaton(v){RATON.on=!!v;try{localStorage.setItem('rio3d-raton',v?'1':'0')}catch(e){}if(!v){RATON.vivo=false;RATON.rema=false;P.hold=false;IN.steer=0}}
let rx=0;const lim=v=>clamp(v,-1,1);
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!RATON.on||!S.started||S.X.photo)return;
  if(RATON.rema&&!S.visit&&!S.walk){const dx=e.clientX-rx;IN.steer=Math.abs(dx)<8?0:lim((dx-Math.sign(dx)*8)/110);return}
  if(e.target!==canvas&&!RATON.rema)return;   /* sobre un botón la vista espera */
  if(e.buttons&&!RATON.rema)return;
  const u=e.clientX/innerWidth*2-1,v=e.clientY/innerHeight*2-1;
  if(!RATON.vivo){if(!e.movementX&&!e.movementY)return;RATON.vivo=true;RATON.gy=RATON.gp=0;RATON.ou=u;RATON.ov=v;RATON.ex=0}   /* empieza sin salto: el sitio donde estaba el cursor cuenta como frente y se corrige al moverlo */
  else{const m=Math.min(1,Math.hypot(u-RATON.pu,v-RATON.pv)*1.6);RATON.ou*=1-m;RATON.ov*=1-m}
  RATON.pu=u;RATON.pv=v;RATON.u=u-RATON.ou;RATON.v=v-RATON.ov});
document.addEventListener('mouseleave',()=>{if(!RATON.rema)RATON.u=RATON.v=0});
const sueltaR=e=>{if(!RATON.rema||e&&e.pointerType!=='mouse')return;RATON.rema=false;P.hold=false;IN.steer=0;if(e&&RATON.vivo){const u=e.clientX/innerWidth*2-1,v=e.clientY/innerHeight*2-1;RATON.ou=u-RATON.u;RATON.ov=v-RATON.v;RATON.pu=u;RATON.pv=v}};
addEventListener('blur',()=>sueltaR());
/* por cuadro (camera.js): lleva la mirada hacia donde apunta el cursor. Devuelve false si el ratón no manda */
export function ratonPaso(dt,calma){const r=RATON;if(!r.on||!r.vivo||S.X.photo)return false;
  const a=Math.abs(r.u),s=Math.sign(r.u),q=clamp((a-.05)/.8,0,1),c=q*(.55+.45*q),b=r.rema&&!r.pie?0:clamp((a-.84)/.14,0,1);
  r.giro=s*b*b*(calma?.4:.68);
  if(r.pie)r.ex=0;else{r.ex-=r.giro*dt;if(a<.4)r.ex*=Math.exp(-dt*1.8);if(S.visit)r.ex=clamp(r.ex,-.6,.6);else if(r.ex>Math.PI)r.ex-=2*Math.PI;else if(r.ex<-Math.PI)r.ex+=2*Math.PI}
  const ty=-s*c*1.22+r.ex,p=Math.abs(r.v),tp=-Math.sign(r.v)*clamp((p-.06)/.94,0,1)*(r.v<0?.56:.47),w=calma?4.5:7.6,h=Math.min(dt,.05);
  let d=ty-LOOK.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));/* como una cabeza: arranca despacio, gira y frena sin pasarse (muelle amortiguado), en vez de salir disparada hacia el cursor */
  r.gy+=(d*w*w-2*w*r.gy)*h;r.gp+=((tp-LOOK.pitch)*w*w-2*w*r.gp)*h;LOOK.yaw+=r.gy*h;LOOK.pitch+=r.gp*h;LOOK.vy=0;return true}
let sId=null,lId=null,sx=0,sy=0;
const lookDown=e=>{LOOK.drag=true;LOOK.lx=e.clientX;LOOK.ly=e.clientY;LOOK.lt=e.timeStamp;LOOK.vy=0;LOOK.t=0};
const lookMove=e=>{const dx=e.clientX-LOOK.lx,dy=e.clientY-LOOK.ly,dt=Math.max(8,e.timeStamp-LOOK.lt)/1000;LOOK.lx=e.clientX;LOOK.ly=e.clientY;LOOK.lt=e.timeStamp;
  const k=.0052*(innerWidth/innerHeight<1?1.25:1);LOOK.yaw-=dx*k;LOOK.pitch=clamp(LOOK.pitch-dy*.0038,-1.15,1.15);LOOK.vy=LOOK.vy*.6+(-dx*k/dt)*.4;LOOK.t=0};
const lookUp=()=>{LOOK.drag=false;LOOK.t=0;if(Math.abs(LOOK.vy)>4)LOOK.vy=Math.sign(LOOK.vy)*4};
/* ---------- entrada ---------- */
canvas.addEventListener('pointerdown',e=>{
  if(!S.started||S.X.photo)return;skipCine();canvas.setPointerCapture(e.pointerId);A.resume();
  if(e.pointerType==='mouse'&&RATON.on){if(e.button)return;RATON.rema=true;P.hold=true;IN.steer=0;IN.pitch=0;rx=e.clientX;return}
  RATON.vivo=false;
  if(CTL.scheme==='std'){
    if(e.clientX<innerWidth/2){if(sId===null){sId=e.pointerId;sx=e.clientX;sy=e.clientY;P.hold=false;IN.ade=0;IN.steer=0;IN.pitch=0;if(CTL.ui)CTL.ui.joy(sx,sy,0,0)}}
    else if(lId===null){lId=e.pointerId;lookDown(e)}
    return}
  if(LOOK.on){LOOK.drag=true;LOOK.lx=e.clientX;LOOK.ly=e.clientY;LOOK.lt=e.timeStamp;LOOK.vy=0;return}
  sId=e.pointerId;sy=e.clientY;P.hold=false;IN.ade=0;upd(e)});
canvas.addEventListener('pointermove',e=>{
  if(S.X.photo||RATON.rema)return;
  if(CTL.scheme==='std'){
    if(e.pointerId===sId){const dx=e.clientX-sx,v=Math.abs(dx)<8?0:clamp((dx-Math.sign(dx)*8)/70,-1,1);IN.steer=v;empuja(e.clientY);if(CTL.ui)CTL.ui.joy(sx,sy,v,IN.ade)}
    else if(e.pointerId===lId)lookMove(e);
    return}
  if(LOOK.drag)lookMove(e);else if(e.pointerId===sId){upd(e);empuja(e.clientY)}});
export const relAll=()=>{RATON.rema=false;P.hold=false;IN.ade=0;IN.steer=0;IN.pitch=0;sId=null;lId=null;if(LOOK.drag)lookUp();if(CTL.ui)CTL.ui.joyOff()};
const rel=e=>{
  if(RATON.rema){sueltaR(e);return}
  if(CTL.scheme==='std'){
    if(e.pointerId===sId){sId=null;P.hold=false;IN.ade=0;IN.steer=0;if(CTL.ui)CTL.ui.joyOff()}
    else if(e.pointerId===lId){lId=null;lookUp()}
    return}
  if(e.pointerId===sId)sId=null;P.hold=false;IN.ade=0;IN.steer=0;IN.pitch=0;if(LOOK.drag)lookUp()};
canvas.addEventListener('pointerup',rel);canvas.addEventListener('pointercancel',rel);
export function setScheme(v){CTL.scheme=v==='classic'?'classic':'std';try{localStorage.setItem('rio3d-ctl',CTL.scheme)}catch(e){}relAll();LOOK.on=false;LOOK.auto=CTL.scheme==='std';if(CTL.onScheme)CTL.onScheme()}
function upd(e){const x=(e.clientX/innerWidth-.5)*2,y=(e.clientY/innerHeight-.5)*2;IN.steer=Math.abs(x)<.1?0:clamp((x-Math.sign(x)*.1)*1.4,-1,1);IN.pitch=y}
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){P.key.up=true;e.preventDefault()}if(e.code==='ArrowLeft'||e.code==='KeyA')P.key.l=true;if(e.code==='ArrowRight'||e.code==='KeyD')P.key.r=true});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')P.key.up=false;if(e.code==='ArrowLeft'||e.code==='KeyA')P.key.l=false;if(e.code==='ArrowRight'||e.code==='KeyD')P.key.r=false});
