/* gift.js — el «regalo» de cada encargo del río: durante el clip aparece un objeto propio del lugar (pétalo de loto, frasco de la cascada, farolillo, pluma…)
   que viaja hasta la lancha, se posa en ella un rato y se disuelve. La cámara del clip lo sigue. Un solo objeto a la vez; se crea y se libera cada vez (es raro).
   El tiempo es el del clip (c.t): al saltar el clip con un toque, el objeto llega de una vez. */
import * as THREE from 'three';
import {scene,MT,spr} from './core.js';
import {boat} from './boat.js';
import {A} from '../audio-rio.js';
import {S} from './state.js';
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const SPH=new THREE.SphereGeometry(1,8,6),CYL=new THREE.CylinderGeometry(1,1,1,10),BOX=new THREE.BoxGeometry(1,1,1),TOR=new THREE.TorusGeometry(1,.18,6,10);
const mesh=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.scale.set(x,y,z);return o};
const glow=c=>new THREE.MeshBasicMaterial({color:c});
const ad=(g,o,x,y,z)=>{o.position.set(x||0,y||0,z||0);g.add(o);return o};
/* constructores: todo a escala real en metros; luego se agranda un poco (sc) para que se vea desde la cámara */
const B={
  petal:(c,n,s)=>{const g=new THREE.Group();for(let i=0;i<n;i++){const p=ad(g,mesh(SPH,MT(c),.2*s,.025*s,.12*s),(i-(n-1)/2)*.15*s,(i%2)*.01,((i*7)%3-1)*.07*s);p.rotation.y=i*1.3}return g},
  leaf:(c,l,w)=>{const g=new THREE.Group();ad(g,mesh(SPH,MT(c),w,.012,l));return g},
  paper:(c,w,h,c2)=>{const g=new THREE.Group();ad(g,mesh(BOX,MT(c),w,h,.012));if(c2!=null)ad(g,mesh(BOX,MT(c2),w*.22,h*.18,.016),0,h*.28,.002);return g},
  ball:(c,r)=>{const g=new THREE.Group();ad(g,mesh(SPH,glow(c),r,r,r));return g},
  beans:()=>{const g=new THREE.Group();for(let i=0;i<4;i++)ad(g,mesh(SPH,MT(0xd9c08a),.045,.035,.035),(i%2-.5)*.1,0,(i>>1)*.09-.04).rotation.y=i;return g},
  lantern:c=>{const g=new THREE.Group();ad(g,mesh(BOX,glow(c),.2,.26,.2));ad(g,mesh(BOX,MT(0x3a2a1c),.24,.03,.24),0,.145,0);ad(g,mesh(BOX,MT(0x3a2a1c),.24,.03,.24),0,-.145,0);return g},
  jar:()=>{const g=new THREE.Group();ad(g,mesh(CYL,MT(0xbfe6f2,{transparent:true,opacity:.55}),.11,.26,.11));ad(g,mesh(CYL,MT(0x4aa7c9),.095,.17,.095),0,-.04,0);ad(g,mesh(CYL,MT(0x8a6a44),.115,.04,.115),0,.15,0);return g},
  cup:()=>{const g=new THREE.Group();ad(g,mesh(BOX,MT(0x7a5a3a),.34,.02,.26));ad(g,mesh(CYL,MT(0xe8e2d2),.08,.09,.08),0,.055,0);ad(g,mesh(CYL,MT(0x9a8a3a),.07,.005,.07),0,.1,0);return g},
  bell:()=>{const g=new THREE.Group();ad(g,mesh(SPH,MT(0xe0b84a),.1,.1,.1));ad(g,mesh(TOR,MT(0xe0b84a),.05,.05,.05),0,.12,0);return g},
  feather:()=>{const g=new THREE.Group();ad(g,mesh(SPH,MT(0xf6f2ea),.03,.01,.2));ad(g,mesh(BOX,MT(0xd9d2c0),.006,.006,.22));return g}
};
/* id → {mk, mode: fall (cae meciéndose) · float (flota en el agua y salta a la lancha) · arc (arco) · air (revolotea),
         col: halo, snd: 'plop' al caer en agua / 'note' nota suave, up: no gira, sc: tamaño} */
const GF={
  lantern:{mk:()=>B.lantern(0xffc66a),mode:'fall',col:0xffc66a,snd:'note',up:1,sc:2.4},
  chochin:{mk:()=>B.lantern(0xff7a4a),mode:'float',col:0xff8a50,snd:'plop',up:1,sc:2.4},
  ema:{mk:()=>B.paper(0xc9a06a,.16,.2,0xb83a2a),mode:'fall',col:0xffd9a0,snd:'note',sc:2.8},
  tanzaku:{mk:()=>B.paper(0xa8d8ff,.07,.3,null),mode:'fall',col:0xb0d0ff,snd:'note',sc:2.8},
  petal:{mk:()=>B.petal(0xffc2d4,3,1),mode:'fall',col:0xffc2d4,snd:'note',sc:3},
  flower:{mk:()=>B.petal(0xfff0f4,5,.9),mode:'fall',col:0xffe0ea,snd:'note',sc:3},
  lotus:{mk:()=>B.petal(0xffd6e4,1,1.8),mode:'fall',col:0xffd6e4,snd:'note',sc:3},
  feather:{mk:()=>B.feather(),mode:'fall',col:0xffffff,snd:'note',sc:3},
  bell:{mk:()=>B.bell(),mode:'arc',col:0xffd878,snd:'bell',up:1,sc:2.6},
  jar:{mk:()=>B.jar(),mode:'float',col:0xa8e4f4,snd:'plop',up:1,sc:2.6},
  cup:{mk:()=>B.cup(),mode:'float',col:0xfff0c8,snd:'plop',up:1,sc:2.6},
  leaf:{mk:()=>B.leaf(0x7fae5a,.2,.045),mode:'fall',col:0xc8f0a0,snd:'note',sc:3},
  reed:{mk:()=>B.leaf(0x9ab868,.3,.025),mode:'fall',col:0xd8f0a8,snd:'note',sc:3},
  redleaf:{mk:()=>B.leaf(0xd9552a,.14,.1),mode:'fall',col:0xff9a5a,snd:'note',sc:3},
  spark:{mk:()=>B.ball(0xffe29a,.07),mode:'fall',col:0xffd070,snd:'note',up:1,sc:2.6},
  firefly:{mk:()=>B.ball(0xe6ff8a,.05),mode:'air',col:0xd8ff70,snd:'note',up:1,sc:2.6},
  drop:{mk:()=>B.ball(0xbfe8ff,.08),mode:'float',col:0xa8e0ff,snd:'plop',up:1,sc:2.6},
  snow:{mk:()=>B.ball(0xffffff,.1),mode:'fall',col:0xeaf4ff,snd:'note',up:1,sc:2.6},
  bean:{mk:()=>B.beans(),mode:'fall',col:0xf0dca8,snd:'note',sc:3}
};
const BYT=['lantern','ema','chochin','petal','feather','bell','jar','cup','leaf','lotus','spark'];
const BYEV={omisoka:'bell',shogatsu:'ema',setsubun:'bean',tanabata:'tanzaku',obon:'chochin'};
const BYS={'0-0':'flower','0-2':'flower','0-7':'petal','1-6':'drop','1-8n':'firefly','1-8d':'leaf','1-4':'reed','2-0':'redleaf','2-1':'redleaf','2-5':'redleaf','3-1':'snow','3-2':'snow','3-7':'cup'};
/* qué regalo toca según el encargo (f = datos del encargo): fecha → temporada → lugar */
export function giftId(f){
  if(f.ev&&BYEV[f.ev])return BYEV[f.ev];
  if(f.kind==='s'){const g=BYS[f.season+'-'+f.type+(f.ph||'')]||BYS[f.season+'-'+f.type];if(g)return g}
  return BYT[f.type]||'petal'}
/* tiempos (segundos del clip): aparece, viaja, se posa, descansa, se disuelve */
const T0=1.4,FL=4,REST=3.4,OUT=1.2,MAXD=30;
let G=null;const tv=new THREE.Vector3(),tw=new THREE.Vector3(),out=new THREE.Vector3();
function kill(){if(!G)return;if(G.o.parent)G.o.parent.remove(G.o);G.o.traverse(m=>{if(m.material&&m.material.dispose)m.material.dispose()});G=null}
const deck=v=>boat.localToWorld(v.set(0,.55,-1.15));
/* se llama una vez al empezar el clip del encargo; src = punto del lugar en el mundo */
export function giftInit(c,src){
  if(c.gi)return;c.gi=1;kill();
  const id=giftId(c.err),d=GF[id];if(!d)return;
  const o=new THREE.Group(),it=d.mk();o.add(it);const h=spr(d.col,1.6);h.material.opacity=.55;o.add(h);o.visible=false;scene.add(o);
  const wy=boat.position.y,s0=src.clone();
  const T=deck(tv);let dx=s0.x-T.x,dz=s0.z-T.z;const dist=Math.hypot(dx,dz);
  if(dist>MAXD){s0.x=T.x+dx/dist*MAXD;s0.z=T.z+dz/dist*MAXD}
  if(d.mode==='fall')s0.y=Math.max(src.y+3,wy+7);else if(d.mode==='float')s0.y=wy+.12;else if(d.mode==='arc')s0.y=Math.max(src.y,wy+2);else s0.y=wy+1.6;
  G={o,it,h,d,s0,t:0,landed:false,ph:Math.random()*6,fin:false}}
/* avanza el tiempo del regalo (sincronizado con el clip mientras dura) */
export function giftStep(dt){
  if(!G)return;const c=S.cine;G.t+=dt;if(c&&c.err&&c.gi)G.t=Math.max(G.t,c.t);
  const t=G.t,d=G.d,o=G.o;
  if(t<T0){o.visible=false;return}
  o.visible=true;const si=sm(0,.5,t-T0),s=Math.min(1,(t-T0)/FL),e=sm(0,1,s);
  if(s<1){
    const T=deck(tv),S0=G.s0,wy=boat.position.y;
    let x=S0.x+(T.x-S0.x)*e,z=S0.z+(T.z-S0.z)*e,y;
    if(d.mode==='fall'){y=T.y+(S0.y-T.y)*Math.pow(1-s,1.6);const a=.7*(1-e);x+=Math.sin(s*9+G.ph)*a;z+=Math.cos(s*7+G.ph)*a}
    else if(d.mode==='float'){const k=sm(.8,1,s);y=(wy+.12+Math.sin(t*2.2+G.ph)*.05)*(1-k)+T.y*k+Math.sin(Math.PI*k)*.6}
    else if(d.mode==='arc')y=S0.y+(T.y-S0.y)*e+Math.sin(Math.PI*s)*5;
    else{y=S0.y+(T.y-S0.y)*e+Math.sin(s*13+G.ph)*.28;x+=Math.sin(s*8+G.ph)*.5*(1-e);z+=Math.cos(s*6)*.5*(1-e)}
    o.position.set(x,y,z);
    if(!d.up)G.it.rotation.set(Math.sin(t*1.9+G.ph)*.6*(1-e),t*.8,Math.cos(t*1.5+G.ph)*.6*(1-e));
    o.scale.setScalar(d.sc*si);G.h.scale.setScalar(1.6*(1+.12*Math.sin(t*6)));return}
  if(!G.landed){G.landed=true;boat.add(o);o.position.set(0,.55,-1.15);G.it.rotation.set(0,G.ph,0);
    try{if(d.snd==='plop')A.plop(0);else if(d.snd==='bell')A.bell(220,A.ctx.currentTime,.12,false,0,-1);else A.lantern(0)}catch(x){}
    try{UX.hap([8,40,8])}catch(x){}}
  const tl=t-T0-FL,pulse=1+1.1*Math.max(0,1-tl/.7),f=1-sm(REST,REST+OUT,tl);
  o.position.y=.55+Math.sin(t*1.8+G.ph)*.025;if(d.up)G.it.rotation.y+=0;else G.it.rotation.y=G.ph+Math.sin(t*.9)*.3;
  o.scale.setScalar(d.sc*f);G.h.scale.setScalar(1.6*pulse*(1+.06*Math.sin(t*3)));G.h.material.opacity=.55*f;
  if(f<=0)kill()}
/* posición en el mundo del regalo (para que la cámara del clip lo siga); null si aún no aparece */
export function giftPos(){if(!G||!G.o.visible)return null;return G.o.getWorldPosition(out)}
