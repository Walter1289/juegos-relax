/* workshop.js — taller en primera persona. Una mesa de trabajo junto al porche; la cámara se acerca a los ojos del lanchero y ves sus manos.
   Dos joysticks flotantes, uno por mano: el que pones en el lado izquierdo de la pantalla mueve la mano izquierda y el del lado derecho la derecha (teclado: WASD = izquierda, flechas = derecha).
   «Tomar» lo hace la mano que está sobre un material; «Soltar» deja lo que sostiene la mano que esté sobre el paño (o la que lleva algo).
   Coloca en el paño de trabajo lo que pide la receta y pulsa «Armar»: la otra mano sostiene la pieza mientras la unes. Nada corre solo: cada paso lo haces tú. */
import {palmaT,dedoT,flexiona} from '../persona.js';
import * as THREE from 'three';
import {scene,cam,RT} from './core.js';
import {toonGrad,tex} from '../style.js';
import {Y0,clamp,lerp} from './util.js';
import {state} from './state.js';
import {MATS,toolById,canCraft,craft,nextTool} from './tools.js';
import {toast,updateLoot,updateUI} from './ui.js';
import {HF} from './hero.js';
import {puff} from './fx.js';
import {A} from '../audio.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
import {BoxGeometry} from '../smooth.js';
const MT=(c,o)=>new THREE.MeshToonMaterial(Object.assign({gradientMap:toonGrad,color:c},o||{}));
const BX=1.5,BZ=2.0,TOP=.8,WA=[.05,.22],WR=.3;           // mesa: centro, altura del tablero, paño de trabajo (centro local, radio)
const SLOT={tela:[-.62,-.3],cuerda:[-.31,-.3],bambu:[0,-.3],madera:[.31,-.3],barro:[.62,-.3]};
const XL=.8,ZN=-.42,ZF=.46;                               // límites de la mano (local)
const W=new THREE.Group();W.position.set(BX,Y0,BZ);W.visible=false;
const mkH=x=>({x,z:.34,y:.15,curl:.1,held:null,vx:0,vz:0});
const S={on:false,wk:0,j:[{vx:0,vz:0},{vx:0,vz:0}],act:1,hs:[mkH(-.5),mkH(.5)],tool:null,asm:-1,done:-1,step:0,sp:0,hit:0,hf:true,fin:-1,pa:null,cnt:0,go:[null,null]};   // hs[0] = mano izquierda, hs[1] = derecha; j[i] = joystick de esa mano
const labels={};
function label(g,a,b){g.clearRect(0,0,256,96);g.fillStyle='rgba(247,238,218,.92)';g.beginPath();g.roundRect(6,10,244,76,22);g.fill();g.strokeStyle='rgba(60,45,30,.5)';g.lineWidth=3;g.stroke();g.fillStyle='#3a2c1e';g.textAlign='center';g.font='700 34px system-ui,sans-serif';g.fillText(a,128,b?46:60);if(b){g.font='600 26px system-ui,sans-serif';g.fillStyle='#7a5a2a';g.fillText(b,128,76)}}
function paintLabels(){for(const t in labels){const n=M.filter(m=>m.t===t&&m.st==='tray').length,l=labels[t];label(l.c.getContext('2d'),(window.UX?UX.tr(MATS[t]):MATS[t]),'× '+n);l.sp.material.map.needsUpdate=true;l.sp.visible=!!(state.mat[t]||0)||n>0}}
let M=[],markers=[],padM=null,built=false,hands=[],ui=null,card=null,btnGrab=null,btnArm=null,joys=[],keys={},prod=null;
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_D=new THREE.Vector3(0,-1,0);
const e=(dt,k)=>Math.min(1,dt*k),ease=x=>x*x*(3-2*x);
/* ---------- modelos ---------- */
const wood=()=>MT(0xb98a56,{map:tex('woodV')}),woodD=()=>MT(0x7b5742,{map:tex('woodV')}),cloth=()=>MT(0xe9e0cc,{map:tex('cloth')}),indigo=()=>MT(0x2b4a82,{map:tex('cloth')});
const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);return o};
function matModel(t){const g=new THREE.Group();
  if(t==='tela'){g.add(mesh(new BoxGeometry(.17,.035,.13),cloth()),mesh(new BoxGeometry(.15,.03,.11),MT(0xcdbf9c,{map:tex('cloth')}),0,.03,0))}
  else if(t==='cuerda'){const m=MT(0xb79a5e,{map:tex('straw')});for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(.065,.013,6,16),m,0,.014+i*.022,0);r.rotation.x=Math.PI/2;g.add(r)}}
  else if(t==='bambu'){const m=MT(0x7f9a54),n=MT(0x5f7a3c);g.add(mesh(new CylinderGeometry(.018,.02,.34,8).rotateZ(Math.PI/2),m,0,.02,0));[-.1,.08].forEach(x=>{g.add(mesh(new CylinderGeometry(.023,.023,.012,8).rotateZ(Math.PI/2),n,x,.02,0))})}
  else if(t==='madera'){g.add(mesh(new BoxGeometry(.3,.025,.07),wood(),0,.012,0))}
  else{const b=mesh(new SphereGeometry(.07,10,8),MT(0x9a6a3c),0,.035,0);b.scale.set(1.15,.7,1);g.add(b)}
  return g}
function toolModel(id){const g=new THREE.Group(),w=wood(),wd=woodD(),cl=MT(0x9a6a3c),tea=MT(0x4f6f8a),st=MT(0xc9a45a,{map:tex('straw')});
  if(id==='mazo'){g.add(mesh(new CylinderGeometry(.018,.02,.42,6).rotateZ(Math.PI/2),w,0,.03,0),mesh(new CylinderGeometry(.05,.05,.15,10),wd,.17,.06,0))}
  else if(id==='escoba'){g.add(mesh(new CylinderGeometry(.016,.018,.9,6).rotateZ(Math.PI/2),w,0,.03,0));const b=mesh(new ConeGeometry(.1,.3,9,1,true).rotateZ(-Math.PI/2),st,.5,.05,0);b.material.side=THREE.DoubleSide;g.add(b)}
  else if(id==='escalera_m'){[-.06,.06].forEach(z=>g.add(mesh(new BoxGeometry(.8,.025,.025),w,0,.03,z)));for(let i=0;i<5;i++)g.add(mesh(new BoxGeometry(.022,.022,.14),wd,-.32+i*.16,.03,0))}
  else if(id==='tetera'){const b=mesh(new SphereGeometry(.1,12,10),tea,0,.09,0);b.scale.set(1.1,.9,1.1);g.add(b);const sp=mesh(new CylinderGeometry(.012,.024,.13,6),tea,.12,.11,0);sp.rotation.z=-1;g.add(sp,mesh(new SphereGeometry(.03,8,6),tea,0,.19,0));const h=mesh(new THREE.TorusGeometry(.06,.011,5,10,3.4),tea,-.11,.1,0);h.rotation.z=1.6;g.add(h)}
  else if(id==='tazas'){[-.07,.07].forEach(x=>g.add(mesh(new CylinderGeometry(.05,.037,.065,10),cloth(),x,.032,0)))}
  else if(id==='regadera'){g.add(mesh(new CylinderGeometry(.1,.11,.2,10),cl,0,.1,0));const sp=mesh(new CylinderGeometry(.012,.025,.28,6),cl,.2,.17,0);sp.rotation.z=-1;g.add(sp);const h=mesh(new THREE.TorusGeometry(.08,.012,5,12,3.4),MT(0x8a8a90),-.1,.17,0);h.rotation.z=1.6;g.add(h)}
  return g}
function build(){built=true;scene.add(W);
  const w=wood(),wd=woodD();
  W.add(mesh(new BoxGeometry(1.8,.07,1.05),w,0,TOP-.035,0));
  [[-.82,-.45],[.82,-.45],[-.82,.45],[.82,.45]].forEach(([x,z])=>W.add(mesh(new CylinderGeometry(.05,.06,TOP-.07,8),wd,x,(TOP-.07)/2,z)));
  W.add(mesh(new BoxGeometry(1.7,.04,.07),wd,0,.25,.45));                                    // travesaño
  const pad=mesh(new CylinderGeometry(WR,WR,.012,28),MT(0xd9cfae,{map:tex('cloth')}),WA[0],TOP+.006,WA[1]);W.add(pad);
  padM=pad;
  const ring=mesh(new THREE.TorusGeometry(WR,.008,5,34).rotateX(Math.PI/2),MT(0x9a8458),WA[0],TOP+.014,WA[1]);W.add(ring);
  const tr=mesh(new BoxGeometry(1.5,.012,.26),MT(0xa57a4a,{map:tex('woodV')}),0,TOP+.006,-.3);W.add(tr);   // bandeja de materiales
  for(const t in SLOT)W.add(mesh(new CylinderGeometry(.09,.09,.008,16),MT(0x7b5742),SLOT[t][0],TOP+.014,SLOT[t][1]));
  for(const t in SLOT){const c=document.createElement('canvas');c.width=256;c.height=96;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));sp.scale.set(.27,.1,1);sp.position.set(SLOT[t][0],TOP+.115,SLOT[t][1]-.17);W.add(sp);labels[t]={c,sp}}
  {const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');label(g,(window.UX?UX.tr('Paño de trabajo'):'Paño de trabajo'),'');const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));sp.scale.set(.3,.11,1);sp.position.set(WA[0]+WR+.2,TOP+.09,WA[1]-.05);W.add(sp)}
  /* manos: manga añil, tekkō claro y piel; los dedos se curvan al agarrar */
  const skin=MT(0xdcae88),sl=indigo(),wr=MT(0xe2dac6,{map:tex('cloth')});
  [-1,1].forEach(sd=>{const hand=new THREE.Group(),arm=new THREE.Mesh(new CylinderGeometry(.04,.03,1,10).translate(0,-.5,0),sl),cuff=mesh(new CylinderGeometry(.044,.044,.05,10).rotateX(Math.PI/2),wr,0,0,.07);
    hand.add(cuff);palmaT(hand);
    const fing=[];[-.027,-.009,.009,.027].forEach((x,i)=>{const f=new THREE.Group();f.position.set(x,0,-.085);f.userData.d=dedoT(f,[[1,1,1.02],[1.04,1.04,1.14],[1.04,1.04,1.1],[.88,.9,.88]][sd<0?i:3-i]);hand.add(f);fing.push(f)});
    const th=new THREE.Group();th.position.set(-sd*.042,0,-.02);th.rotation.y=sd*.7;th.userData.d=dedoT(th,[1.2,1.15,.92]);hand.add(th);
    W.add(arm,hand);hands.push({sd,hand,arm,fing,th,sh:new THREE.Vector3()})});
  markers=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.035,.05,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe7b0,transparent:true,opacity:.5,depthWrite:false}));m.renderOrder=2;W.add(m);return m});   // marca sobre la mesa dónde está cada mano
  /* interfaz */
  ui=document.createElement('div');ui.id='wsui';ui.style.cssText='position:fixed;inset:0;z-index:45;display:none;touch-action:none;user-select:none;-webkit-user-select:none';
  const css=document.createElement('style');css.textContent='#wsui button{font:600 .95rem system-ui;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);padding:12px 20px;cursor:pointer;touch-action:manipulation;position:absolute}#wsui button.big{padding:18px 26px;font-size:1.05rem}#wsui button.pulse{animation:wsp 1.4s ease-in-out infinite;background:#e6c07a}@keyframes wsp{50%{transform:translateX(-50%) scale(1.06)}}#wsui .wsj,.wsj{position:fixed;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:2px solid rgba(255,248,230,.55);background:rgba(40,34,26,.25);pointer-events:none;display:none}.wsj b{position:absolute;left:0;right:0;top:-22px;text-align:center;font:700 .72rem system-ui;color:rgba(255,248,230,.85)}.wsj i{position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:rgba(255,226,168,.7);border:1px solid rgba(42,35,28,.6)}body.ws-on>*:not(#c):not(#wsui):not(.wsj):not(#toast):not(style):not(script){visibility:hidden!important}#wscard{position:absolute;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:9px 14px;color:var(--ink);font:500 .88rem/1.35 system-ui;text-align:center;max-width:min(92vw,520px)}#wscard b{font-weight:700}#wscard .ok{color:#3f7a3f}';
  document.head.appendChild(css);
  card=document.createElement('div');card.id='wscard';ui.appendChild(card);
  const mk=(txt,fn,st,cls)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText=st;if(cls)b.className=cls;b.onpointerdown=ev=>ev.stopPropagation();b.onclick=ev=>{ev.stopPropagation();fn()};ui.appendChild(b);return b};
  mk('Salir',close,'left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top))');
  btnGrab=mk('Tomar',grabToggle,'right:max(18px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom))','big');
  btnArm=mk('Armar',startAsm,'left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none','big pulse');
  [0,1].forEach(i=>{const j=document.createElement('div');j.className='wsj';j.innerHTML='<b>'+(i?'mano der.':'mano izq.')+'</b><i></i>';document.body.appendChild(j);joys.push(j)});
  const P=[{id:null,sx:0,sy:0},{id:null,sx:0,sy:0}];                       // un puntero por mano: el lado de la pantalla decide la mano
  ui.addEventListener('pointerdown',ev=>{if(ev.target!==ui)return;const i=ev.clientX<innerWidth/2?0:1,p=P[i];if(p.id!==null)return;
    p.id=ev.pointerId;p.sx=ev.clientX;p.sy=ev.clientY;p.mv=0;p.t0=ev.timeStamp;try{ui.setPointerCapture(ev.pointerId)}catch(e){}S.act=i;const j=joys[i];j.style.display='block';j.style.left=p.sx+'px';j.style.top=p.sy+'px'});
  ui.addEventListener('pointermove',ev=>{const i=P[0].id===ev.pointerId?0:P[1].id===ev.pointerId?1:-1;if(i<0)return;const p=P[i],dx=ev.clientX-p.sx,dy=ev.clientY-p.sy,L=Math.hypot(dx,dy);p.mv=Math.max(p.mv||0,L);const k=L>8?Math.min(1,(L-8)/62)/L:0;S.j[i].vx=dx*k;S.j[i].vz=dy*k;if(k)S.act=i;
    const r=Math.min(34,L);joys[i].querySelector('i').style.transform='translate('+(L?dx/L*r:0)+'px,'+(L?dy/L*r:0)+'px)'});
  const rel=ev=>{const i=P[0].id===ev.pointerId?0:P[1].id===ev.pointerId?1:-1;if(i<0)return;const tp=ev.type==='pointerup'&&(P[i].mv||0)<10&&ev.timeStamp-(P[i].t0||0)<350;P[i].id=null;S.j[i].vx=S.j[i].vz=0;joys[i].style.display='none';joys[i].querySelector('i').style.transform='';if(tp)tap(ev,i)};
  ui.addEventListener('pointerup',rel);ui.addEventListener('pointercancel',rel);
  S.releaseAll=()=>{P.forEach((p,i)=>{p.id=null;S.j[i].vx=S.j[i].vz=0;joys[i].style.display='none'})};
  document.body.appendChild(ui);
  addEventListener('keydown',ev=>{if(!S.on)return;const k=ev.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))ev.preventDefault();
    if(k===' '||k==='e'){if(!ev.repeat)grabToggle()}else if(k==='enter'){startAsm()}else if(k==='escape')close();else keys[k]=true},true);
  addEventListener('keyup',ev=>{delete keys[ev.key.toLowerCase()]},true);
}
/* ---------- piezas ---------- */
function spawn(){M.forEach(m=>W.remove(m.o));M=[];
  for(const t in SLOT){const n=Math.min(state.mat[t]||0,6);for(let i=0;i<n;i++){const o=matModel(t);const hx=SLOT[t][0]+((i%3)-1)*.045,hz=SLOT[t][1]+(Math.floor(i/3)-.5)*.07;o.position.set(hx,TOP+.02,hz);o.rotation.y=(i*1.7)%.6-.3;W.add(o);M.push({t,o,hx,hz,st:'tray',px:0,pz:0,ry:o.rotation.y})}}
  paintLabels()}
const placedOf=t=>M.filter(m=>m.st==='placed'&&m.t===t).length;
const complete=()=>S.tool&&Object.keys(S.tool.rec).every(k=>placedOf(k)>=S.tool.rec[k]);
function paint(){if(!card)return;const t=S.tool;if(!t){card.textContent='No hay nada por fabricar ahora.';return}
  const need=Object.keys(t.rec).map(k=>{const n=placedOf(k),r=t.rec[k];return '<span class="'+(n>=r?'ok':'')+'">'+MATS[k]+' '+n+'/'+r+(n>=r?' ✓':'')+'</span>'}).join(' · ');
  card.innerHTML='<b>'+t.name+'</b> — '+t.why.toLowerCase()+'<br>'+need+'<br><small>Joystick del lado izquierdo = mano izquierda · del lado derecho = mano derecha. Toca un material y la mano irá a tomarlo; toca el paño con algo en la mano y lo soltará. «Tomar» usa la mano que esté sobre el material</small>'}
function home(m){m.st='tray';m.o.position.set(m.hx,TOP+.02,m.hz);m.o.rotation.y=m.ry;m.o.scale.setScalar(1)}
function place(m){const k=placedOf(m.t),a=(M.indexOf(m)*2.4+k*1.3),r=.12+(k%2)*.05;m.st='placed';m.px=WA[0]+Math.cos(a)*r*.9;m.pz=WA[1]+Math.sin(a)*r*.9;m.o.position.set(m.px,TOP+.03,m.pz)}
const REACH=.22;
const posOf=m=>m.st==='tray'?[m.o.position.x,m.o.position.z]:[m.px,m.pz];
const overPad=h=>Math.hypot(h.x-WA[0],h.z-WA[1])<WR;
/** material más cercano a la mano h (hasta REACH) */
function nearest(h,r){let best=null,bd=r||REACH;M.forEach(m=>{if(m.st==='held')return;const p=posOf(m),d=Math.hypot(p[0]-h.x,p[1]-h.z);if(d<bd){bd=d;best=m}});return best?{m:best,d:bd}:null}
/** qué haría «Tomar/Soltar» ahora: la mano que lleva algo sobre el paño suelta; si no, toma la mano que esté sobre un material; si no queda nada que tomar, suelta la que lleva algo */
function plan(){
  const full=S.hs.map((h,i)=>({h,i})).filter(x=>x.h.held);
  const onPad=full.find(x=>overPad(x.h));if(onPad)return{act:'drop',i:onPad.i};
  let best=null;S.hs.forEach((h,i)=>{if(h.held)return;const n=nearest(h);if(n&&(!best||n.d<best.d||(n.d===best.d&&i===S.act)))best={act:'take',i,m:n.m,d:n.d}});
  if(best)return best;
  if(full.length)return{act:'drop',i:(full.find(x=>x.i===S.act)||full[0]).i};
  return null}
/* tocar la pantalla: sobre un material, la mano (la del lado tocado si está libre) va y lo toma; sobre el paño con algo en la mano, va y lo suelta; en otro punto de la mesa, la mano va allí */
const RAY=new THREE.Raycaster(),_n=new THREE.Vector2(),PLANE=new THREE.Plane(new THREE.Vector3(0,1,0),0),_p=new THREE.Vector3();
function arrive(i,g){const h=S.hs[i];
  if(g.act==='take'&&!h.held&&g.m&&g.m.st!=='held'){h.held=g.m;g.m.st='held';g.m.o.scale.setScalar(1);paintLabels();paint()}
  else if(g.act==='drop'&&h.held)drop(h,false)}
function tap(ev,side){
  if(!S.on||S.asm>=0||S.done>=0)return;
  _n.set(ev.clientX/innerWidth*2-1,-(ev.clientY/innerHeight)*2+1);RAY.setFromCamera(_n,cam);
  const free=i=>!S.hs[i].held,other=i=>1-i;
  const hit=RAY.intersectObjects(M.filter(m=>m.st!=='held').map(m=>m.o),true)[0];
  if(hit){const m=M.find(x=>{let q=hit.object;while(q&&q!==W){if(q===x.o)return true;q=q.parent}return false});
    if(m){const i=free(side)?side:free(other(side))?other(side):-1;if(i<0)return;const pp=posOf(m);S.go[i]={x:pp[0],z:pp[1],act:'take',m};S.act=i;return}}
  PLANE.constant=-(Y0+TOP);if(!RAY.ray.intersectPlane(PLANE,_p))return;
  const x=clamp(_p.x-BX,-XL,XL),z=clamp(_p.z-BZ,ZN,ZF),onPad=Math.hypot(x-WA[0],z-WA[1])<WR;
  const holder=S.hs[side].held?side:S.hs[other(side)].held?other(side):-1;
  if(onPad&&holder>=0){S.go[holder]={x,z,act:'drop'};S.act=holder;return}
  S.go[side]={x,z,act:'move'};S.act=side}
function grabToggle(){
  if(S.asm>=0){strike();return}
  if(S.done>=0)return;const p=plan();if(!p)return;const h=S.hs[p.i];
  if(p.act==='drop'){drop(h,false);return}
  h.held=p.m;p.m.st='held';p.m.o.scale.setScalar(1);paintLabels();paint()}
function drop(h,silent){const m=h.held;if(!m)return;h.held=null;
  const inWA=Math.hypot(h.x-WA[0],h.z-WA[1])<WR;
  if(inWA&&S.tool&&placedOf(m.t)<(S.tool.rec[m.t]||0)){place(m)}
  else{home(m);if(!silent&&inWA)toast(S.tool&&S.tool.rec[m.t]?'Ya hay suficiente '+MATS[m.t].toLowerCase():'Eso no hace falta para '+(S.tool?S.tool.name.toLowerCase():'esto'))}
  paint();paintLabels()}
function startAsm(){S.go=[null,null];if(S.asm>=0||S.done>=0||S.hs.some(h=>h.held)||!complete())return;S.asm=0;S.step=0;S.sp=0;S.hit=0;S.hf=true;S.fin=-1;S.pa=null;S.cnt=0;paintAsm()}
/* ---------- el gesto de oficio ----------
   Armar ya no es un botón que corre solo: cada herramienta se hace con 2–3 gestos sobre el paño, a tu ritmo y sin tiempo ni error posible.
   frotar = ir y venir con la mano que muevas · girar = dar vueltas despacio con ella · golpear = tocar «Golpear» (o espacio) con la mano sobre la pieza. La otra mano sostiene. */
const WD=0xd8b98a,CL=0xb98a5c,RP=0xe2cf9a;
const GESTOS={
  mazo:[{k:'frotar',t:'Pule la madera: frota de lado a lado',c:WD},{k:'girar',t:'Ata la cuerda: gira la mano alrededor',c:RP},{k:'golpear',n:3,t:'Ajusta la cabeza con tres golpes suaves',c:WD}],
  escoba:[{k:'frotar',t:'Alisa el bambú: frota de lado a lado',c:WD},{k:'girar',t:'Ata las cerdas: gira la mano alrededor',c:RP}],
  escalera_m:[{k:'frotar',t:'Pule los peldaños: frota de lado a lado',c:WD},{k:'golpear',n:4,t:'Encaja cada peldaño: golpea suave',c:WD},{k:'girar',t:'Ata los largueros: gira la mano alrededor',c:RP}],
  te:[{k:'girar',t:'Modela el barro: gira la mano despacio',c:CL},{k:'frotar',t:'Alisa la superficie: frota de lado a lado',c:CL}],
  regadera:[{k:'girar',t:'Modela el barro: gira la mano despacio',c:CL},{k:'frotar',t:'Alisa el bambú: frota de lado a lado',c:WD},{k:'golpear',n:2,t:'Une el pico con dos golpes suaves',c:CL}]};
const gesto=()=>{const G=S.tool&&GESTOS[S.tool.id];return G?G[Math.min(S.step,G.length-1)]:null};
function paintAsm(){const G=GESTOS[S.tool.id];card.textContent='';const b=document.createElement('b'),d=document.createElement('span'),t=document.createElement('span');
  b.textContent=S.tool.name;d.textContent=G.map((g,i)=>i<S.step?'●':i===S.step?'◐':'○').join(' ')+'  ';t.textContent=gesto().t;card.append(b,document.createElement('br'),d,t)}
function strike(){const g=gesto();if(S.asm<0||S.fin>=0||!g||g.k!=='golpear'||S.hit>0)return;S.hit=.3;S.hf=false}
/* ---------- abrir / cerrar ---------- */
export function openWorkshop(id){
  if(!RT.started||S.on)return;if(!built)build();
  const t=nextTool();if(!t||(id&&id!==t.id)||!canCraft(t)){toast(t?'Aún no: '+t.cond.toLowerCase():'Ya tienes todas las herramientas');return}
  S.on=true;S.hs=[mkH(-.5),mkH(.5)];S.act=1;S.j.forEach(j=>{j.vx=j.vz=0});S.asm=-1;S.done=-1;S.tool=t;spawn();paint();W.visible=true;ui.style.display='block';document.body.classList.add('ws-on');btnArm.style.display='none'}
export function close(){if(!S.on)return;try{A.scrub(0)}catch(e){}if(prod){W.remove(prod);prod=null}S.asm=-1;S.hs.forEach(h=>drop(h,true));S.on=false;ui.style.display='none';S.releaseAll&&S.releaseAll();keys={};document.body.classList.remove('ws-on')}
export const wsActive=()=>S.on;
/* ---------- cuadro a cuadro ---------- */
const fpPos=new THREE.Vector3(),fpQ=new THREE.Quaternion(),TGT=new THREE.Vector3(BX,Y0+TOP-.02,BZ-.12),UP=new THREE.Vector3(0,1,0);
function limb(h,hx,hy,hz,curl,T){
  const wx=hx,wy=TOP+hy,wz=hz+.07;                                   // muñeca (local de la mesa)
  _a.set(h.sd*.26,-.3,-.22);cam.localToWorld(_a);W.worldToLocal(_a);                  // hombro, pegado a la cámara
  _b.set(wx,wy,wz).sub(_a);const L=_b.length()||1e-3;h.arm.position.copy(_a);h.arm.quaternion.setFromUnitVectors(_D,_b.divideScalar(L));h.arm.scale.set(1,L,1);
  h.hand.position.set(wx,wy,hz);h.hand.rotation.set(.12,h.sd*(.12-hx*.15),0);
  /* nudillo, falange media y punta: cada una pone su parte, y los dedos no cierran todos a la vez */
  h.fing.forEach((f,i)=>{const o=h.sd<0?i:3-i,c=clamp(curl*(1.06-.05*o)+.05);f.rotation.x=-c*.72-.04;flexiona(f.userData.d,-c*.95,-c*.62)});h.th.rotation.x=-curl*.38;flexiona(h.th.userData.d,-curl*.30,-curl*.55)}
export function workshopStep(dt,T){
  S.wk+=((S.on?1:0)-S.wk)*e(dt,3.2);if(S.wk<.004&&!S.on){if(W.visible){W.visible=false;HF.hide=false}return}
  if(!W.visible)W.visible=true;HF.hide=S.wk>.55;
  const s=ease(clamp(S.wk));
  fpPos.set(BX+Math.sin(T*.5)*.006,Y0+TOP+.78+Math.sin(T*1.1)*.004,BZ+1.1);_m.lookAt(fpPos,TGT,UP);fpQ.setFromRotationMatrix(_m);
  cam.position.lerp(fpPos,s);cam.quaternion.slerp(fpQ,s);cam.updateMatrixWorld(true);
  if(!S.on&&S.done<0)return;
  /* entrada: cada mano tiene su joystick (lado izquierdo/derecho de la pantalla) o sus teclas (WASD / flechas); se mueven a la vez */
  const kk=[[(keys['d']?1:0)-(keys['a']?1:0),(keys['s']?1:0)-(keys['w']?1:0)],[(keys['arrowright']?1:0)-(keys['arrowleft']?1:0),(keys['arrowdown']?1:0)-(keys['arrowup']?1:0)]];
  const busy=S.asm>=0||S.done>=0,inp=[0,1].map(i=>busy?[0,0]:[S.j[i].vx||kk[i][0],S.j[i].vz||kk[i][1]]);
  [0,1].forEach(i=>{if(Math.hypot(inp[i][0],inp[i][1])>.2)S.act=i});
  /* movimiento: la palanca responde en curva (poco empuje = mano lenta y precisa), con un poco de inercia; cerca de un material o del paño la mano frena y es atraída suavemente */
  if(!busy)S.hs.forEach((h,i)=>{
    const ix=inp[i][0],iz=inp[i][1],mag=Math.hypot(ix,iz),man=mag>.2;let tx=0,tz=0;
    if(man){S.go[i]=null;const k=Math.pow(Math.min(1,mag),1.5)/mag;tx=ix*k;tz=iz*k}
    else if(S.go[i]){const g=S.go[i],dx=g.x-h.x,dz=g.z-h.z,d=Math.hypot(dx,dz);
      if(d<.02){arrive(i,g);S.go[i]=null}else{const k=Math.min(1,d/.25+.3);tx=dx/d*k;tz=dz/d*k}}
    let slow=1,tg=null;
    if(h.held){const d=Math.hypot(h.x-WA[0],h.z-WA[1]);if(d<WR+.12)tg=[WA[0],WA[1],Math.max(0,d-WR*.45)]}
    else{const n=nearest(h,.17);if(n){const q=posOf(n.m);tg=[q[0],q[1],n.d]}}
    if(tg&&mag<.7){const k=1-Math.min(1,tg[2]/.17);slow=1-.4*k;
      if(!man&&!S.go[i]&&i===S.act&&tg[2]>.012){const dx=tg[0]-h.x,dz=tg[1]-h.z,d=Math.hypot(dx,dz)||1;tx+=dx/d*.24*k;tz+=dz/d*.24*k}}
    const sp=.95*(h.held?.85:1)*slow;h.vx+=(tx*sp-h.vx)*e(dt,10);h.vz+=(tz*sp-h.vz)*e(dt,10);
    h.x=clamp(h.x+h.vx*dt,-XL,XL);h.z=clamp(h.z+h.vz*dt,ZN,ZF)});
  if(!busy){const a=S.hs[0],b=S.hs[1],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);   // las manos no se atraviesan
    if(d<.13){const m=inp[0][0]||inp[0][1]?0:inp[1][0]||inp[1][1]?1:-1,nx=d>1e-3?dx/d:1,nz=d>1e-3?dz/d:0,push=(.13-d);
      if(m===0){b.x=clamp(b.x+nx*push,-XL,XL);b.z=clamp(b.z+nz*push,ZN,ZF)}else{a.x=clamp(a.x-nx*push,-XL,XL);a.z=clamp(a.z-nz*push,ZN,ZF)}}}
  const mov=inp.map(v=>Math.hypot(v[0],v[1])>.2);
  const hov=S.hs.map(h=>busy||h.held?null:nearest(h)),H=S.hs[S.act];
  M.forEach(m=>{if(m.st==='held'||S.asm>=0||S.done>=0)return;const on=hov.some(x=>x&&x.m===m);m.o.scale.setScalar(m.o.scale.x+((on?1.18:1)-m.o.scale.x)*e(dt,14))});   // el material al alcance de una mano se agranda un poco
  const drawn=[0,1].map(i=>{const h=S.hs[i];return{x:h.x,z:h.z,ty:h.held?.075:hov[i]?.1:mov[i]?.15:.12,curl:h.held?1:hov[i]?.35:.1}});
  /* armado: la mano que muevas trabaja sobre el paño y la otra sostiene la pieza; el material se va fundiendo en la herramienta según avanzas */
  if(S.asm>=0){S.asm+=dt;const st=gesto(),n=GESTOS[S.tool.id].length;let gain=0,moved=0;
    const raw=[0,1].map(i=>[S.j[i].vx||kk[i][0],S.j[i].vz||kk[i][1]]);[0,1].forEach(i=>{if(Math.hypot(raw[i][0],raw[i][1])>.2)S.act=i});
    [0,1].forEach(i=>{const h=S.hs[i],sd=i?1:-1,d=drawn[i],work=i===S.act&&S.fin<0;
      if(work){const ox=h.x,oz=h.z;
        if(st.k==='golpear'){h.x+=(WA[0]-h.x)*e(dt,5);h.z+=(WA[1]-h.z)*e(dt,5)}
        else{h.x+=raw[i][0]*.8*dt;h.z+=raw[i][1]*.8*dt}
        let rx=h.x-WA[0],rz=h.z-WA[1];const r=Math.hypot(rx,rz),R=WR*.85;if(r>R){rx*=R/r;rz*=R/r;h.x=WA[0]+rx;h.z=WA[1]+rz}
        moved=Math.hypot(h.x-ox,h.z-oz);
        if(st.k==='frotar')gain=moved/1.1;
        else if(st.k==='girar'){if(Math.hypot(rx,rz)>.05){const an=Math.atan2(rz,rx);if(S.pa!=null){let da=an-S.pa;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;gain=Math.abs(da)/(2*Math.PI*1.1)}S.pa=an}else S.pa=null}
        d.ty=moved>0?.082:.11;d.curl=.55}
      else{h.x+=(WA[0]+sd*.15-h.x)*e(dt,5);h.z+=(WA[1]+.03-h.z)*e(dt,5);d.ty=S.fin>=0?.2:.095;d.curl=.85}
      d.x=h.x;d.z=h.z});
    if(S.hit>0){const w=drawn[S.act],t=1-S.hit/.3;S.hit-=dt;w.ty=t<.55?.1+.16*(t/.55):.26-.21*Math.min(1,(t-.55)/.45);
      if(t>=.55&&!S.hf){S.hf=true;gain=1/st.n;const hx=BX+S.hs[S.act].x,hz=BZ+S.hs[S.act].z;puff(hx,Y0+TOP+.06,hz,5,st.c,.9,.7);try{A.chime(.35,(S.step+S.cnt++)%5)}catch(x){}UX.hap(8)}}
    try{A.scrub(st.k!=='golpear'&&S.fin<0&&moved>0?Math.min(.55,moved/dt/.8*.55):0)}catch(x){}
    if(moved>0&&st.k!=='golpear'&&Math.random()<.35){const h=S.hs[S.act];puff(BX+h.x,Y0+TOP+.05,BZ+h.z,1,st.c,.5,.6)}
    if(S.fin<0&&gain>0){S.sp+=gain;if(S.sp>=1){S.sp=0;S.step++;S.pa=null;S.cnt=0;try{A.chime(.5,S.step%5)}catch(x){}UX.hap([6,40,6]);
      if(S.step>=n){S.fin=0;try{A.scrub(0);A.sparkle()}catch(x){}}else paintAsm()}}
    const u=S.fin>=0?1:(S.step+Math.min(1,S.sp))/n;
    M.forEach(m=>{if(m.st==='placed'){m.o.scale.setScalar(Math.max(.01,1-ease(clamp((u-.2)/.7))));if(moved>0)m.o.rotation.y+=dt*.8}});
    if(u>.4&&!prod){prod=toolModel(S.tool.id);prod.position.set(WA[0],TOP+.02,WA[1]);prod.scale.setScalar(.01);W.add(prod)}
    if(prod)prod.scale.setScalar(Math.max(.01,ease(clamp((u-.4)/.6))));
    if(S.fin>=0){S.fin+=dt;if(S.fin>1){const t=S.tool;if(craft(t)){toast('Fabricaste: '+t.name);try{updateLoot();updateUI()}catch(e){}}S.asm=-1;S.fin=-1;S.done=0;card.innerHTML='<b>'+t.name+'</b> lista'}}}
  if(S.done>=0){S.done+=dt;if(prod)prod.rotation.y+=dt*.8;drawn.forEach(d=>d.ty=.22);if(S.done>1.8){S.done=-1;if(prod){W.remove(prod);prod=null}close()}}
  S.hs.forEach((h,i)=>{h.y+=(drawn[i].ty-h.y)*e(dt,10);h.curl+=(drawn[i].curl-h.curl)*e(dt,12);
    limb(hands[i],drawn[i].x,h.y,drawn[i].z,h.curl,T);
    if(h.held){const o=h.held.o;o.position.set(drawn[i].x,TOP+h.y-.02,drawn[i].z-.06);o.rotation.y=Math.sin(T*2)*.04}});
  markers.forEach((m,i)=>{const h=S.hs[i],hv=hov[i],off=S.asm>=0||S.done>=0;m.visible=!off;m.position.set(h.x,TOP+.017,h.z);
    const k=h.held?1.25:hv?1.6:1;m.scale.setScalar(m.scale.x+(k-m.scale.x)*e(dt,12));m.material.opacity=(i===S.act?.7:.4)*(hv?1:.85)});
  if(padM)padM.material.color.setHex(S.hs.some(h=>h.held)&&!busy?0xeedfae:0xd9cfae);
  if(S.asm>=0){const g=gesto(),gp=!!g&&g.k==='golpear'&&S.fin<0;btnGrab.style.display=gp?'block':'none';btnGrab.textContent='Golpear';btnGrab.style.opacity=S.hit>0?.5:1}
  else btnGrab.style.display='block';
  const pl=busy?null:plan();if(S.asm<0)btnGrab.textContent=pl?(pl.act==='drop'?'Soltar':'Tomar')+(pl.i?' · mano der.':' · mano izq.'):'Tomar';if(S.asm<0)btnGrab.style.opacity=busy||!pl?.45:1;
  const full=!busy&&!S.hs.some(h=>h.held)&&complete();btnArm.style.display=full?'block':'none';
}
export const wsState=S;
export const wsDebug=()=>({get M(){return M},place,complete,startAsm,strike});   // ganchos para las pruebas
