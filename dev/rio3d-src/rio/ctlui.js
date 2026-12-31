/* Controles estándar: joystick flotante, botones ✕ ○ □ △, Start y soporte de mando (Gamepad API).
   Las acciones reutilizan los botones que ya existen (linterna, quedarme quieto, foto, vista, menú), así que el juego no cambia: solo cómo se alcanzan. */
import {IN,LOOK,CTL,RATON,setRaton,setScheme,relAll} from './input.js';
import {S} from './state.js';
import {clamp} from './util.js';

const $=id=>document.getElementById(id);
const tr=s=>{try{return UX.tr(s)}catch(e){return s}};
const PC=matchMedia('(hover:hover) and (pointer:fine)').matches,conRaton=()=>PC&&RATON.on;
const T_H='Mueve el ratón para mirar · mantén el clic para remar y arrastra para dirigir',T_D='mantén el clic y arrastra a los lados, o usa A / D. Para remar: W, ↑ o mantén el clic.',T_M='mueve el ratón, sin presionar. Al llegar al borde la vista sigue girando. Teclas: X soltar linterna, Q quedarme quieto, F foto, C cambiar vista, Enter menú.';
try{UX.add([[T_H,'Move the mouse to look · hold the click to paddle and drag to steer','マウスを動かして見回す · クリックしたまま漕ぎ、ドラッグで操作'],[T_D,'hold the click and drag sideways, or use A / D. To paddle: W, ↑ or hold the click.','クリックしたまま左右にドラッグ、または A / D。漕ぐには W、↑、またはクリックを押し続けます。'],[T_M,'move the mouse, no pressing. At the edge the view keeps turning. Keys: X release lantern, Q stay still, F photo, C change view, Enter menu.','マウスを動かすだけ。端に寄せると回り続けます。キー：X 灯籠を流す、Q 静止、F 写真、C 視点、Enter メニュー。'],
  ['La corriente te lleva · a la izquierda, mueve el dedo a los lados para dirigir y hacia adelante para remar · a la derecha, mira','The current carries you · on the left, slide sideways to steer and forward to paddle · on the right, look around','流れに身をまかせて · 左側は左右で進路、前へ押すと漕ぐ · 右側で見回す'],['La corriente te lleva · desliza a los lados para dirigir y hacia adelante para remar','The current carries you · slide sideways to steer and forward to paddle','流れに身をまかせて · 左右で進路、前へ押すと漕ぎます'],['desliza el dedo a los lados por la mitad izquierda de la pantalla. Para remar, empújalo hacia adelante. Con teclado: A / D y W o ↑.','slide your finger sideways on the left half of the screen. To paddle, push it forward. Keyboard: A / D and W or ↑.','画面の左半分で指を左右に動かします。漕ぐには前へ押します。キーボード：A / D と W または ↑。'],['mueve el dedo a los lados. Para remar, empújalo hacia adelante. Con teclado: A / D y W o ↑.','move your finger sideways. To paddle, push it forward. Keyboard: A / D and W or ↑.','指を左右に動かします。漕ぐには前へ押します。キーボード：A / D と W または ↑。'],
  ['Activado','On','オン'],['Desactivado','Off','オフ'],['Mirar con el ratón','Look with the mouse','マウスで見回す'],['Mueve la vista sin presionar. Mantén el clic para remar','Moves the view without pressing. Hold the click to paddle','押さずに視点を動かします。クリックを押し続けると漕ぎます'],['Soltar','Release','流す'],['Quieto','Still','静止'],['Seguir','Go on','進む'],['Vista','View','視点'],['Start','Start','スタート'],
  ['La corriente te lleva · desliza a la izquierda para dirigir y a la derecha para mirar','The current carries you · slide on the left to steer, on the right to look','流れに身をまかせて · 左側をスライドして操作、右側で見回す'],
  ['desliza el dedo por la mitad izquierda de la pantalla (o usa un mando, o A / D).','slide your finger on the left half of the screen (or use a gamepad, or A / D).','画面の左半分を指でスライド（ゲームパッドや A / D でも操作できます）。'],
  ['Mirar:','Look:','見回す:'],['desliza por la mitad derecha. Botones: ✕ soltar linterna, ○ quedarme quieto, □ foto, △ cambiar vista, Start para el menú.','slide on the right half. Buttons: ✕ release lantern, ○ stay still, □ photo, △ change view, Start for the menu.','右半分をスライド。ボタン: ✕ ランタンを流す、○ じっとする、□ 写真、△ 視点、スタートでメニュー。'],
  ['Controles','Controls','操作方法'],['Controles táctiles','Touch controls','タッチ操作'],['Estándar','Standard','標準'],['Clásico','Classic','クラシック'],
  ['Estándar: izquierda dirige, derecha mira, ✕ ○ □ △ y Start. Clásico: el control anterior','Standard: left steers, right looks, ✕ ○ □ △ and Start. Classic: the previous control','標準: 左で操作、右で見回し、✕ ○ □ △ とスタート。クラシック: 以前の操作']])}catch(e){}

const st=document.createElement('style');
st.textContent=`
#joy{position:fixed;z-index:27;width:104px;height:104px;margin:-52px 0 0 -52px;border-radius:50%;border:2px solid rgba(42,35,28,.35);background:rgba(230,218,191,.28);pointer-events:none;display:none}
#joy i{position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:rgba(255,226,168,.62);border:1px solid rgba(42,35,28,.6)}
#abox{position:fixed;z-index:28;right:max(14px,env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));width:190px;height:190px;display:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#abox button{position:absolute;width:60px;height:60px;border-radius:50%;border:1px solid #a8926a;background:rgba(230,218,191,.74);color:#2a231c;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font:600 24px/1 system-ui,sans-serif;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer}
#abox button small{font:600 9.5px/1.1 system-ui,sans-serif;margin-top:2px;opacity:.85;letter-spacing:.02em}
#abox button.press{background:rgba(168,56,47,.5)}
#abox button.off{opacity:.42}
#abox button.hint{box-shadow:0 0 0 3px rgba(168,56,47,.6)}
#abx{left:65px;top:130px}#abo{left:130px;top:65px}#abs{left:0;top:65px}#abt{left:65px;top:0}
body.ctl-std #look,body.ctl-std #cam,body.ctl-std #lantB,body.ctl-std #stillBtn{display:none!important}
body.photo #abox,body.photo #joy{display:none!important}
#pzMoreB,#more.start{letter-spacing:.04em}
`;
document.head.appendChild(st);

/* ---- joystick flotante ---- */
const joy=document.createElement('div');joy.id='joy';joy.innerHTML='<i></i>';document.body.appendChild(joy);
CTL.ui={
  joy(x,y,v,w=0){joy.style.display='block';joy.style.left=x+'px';joy.style.top=y+'px';joy.firstChild.style.transform=(()=>{const l=Math.max(1,Math.hypot(v,w));return'translate('+Math.round(v/l*34)+'px,'+Math.round(-w/l*34)+'px)'})()},
  joyOff(){joy.style.display='none'}
};

/* ---- botones ✕ ○ □ △ ---- */
const box=document.createElement('div');box.id='abox';box.setAttribute('role','group');box.setAttribute('aria-label','Acciones');
const ACT={
  x:()=>{const b=$('lantB');if(b)b.click()},
  o:()=>{const b=$('stillBtn');if(b)b.click()},
  s:()=>{const b=$('photoB');if(b)b.click()},
  t:()=>{const b=$('cam');if(b)b.click()}
};
const mk=(id,g,lab,act,aria)=>{
  const b=document.createElement('button');b.type='button';b.id=id;b.setAttribute('aria-label',aria);b.title=aria;b.innerHTML=g+'<small></small>';b._lab=lab;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('press');try{UX.hap(8)}catch(x){}if(S.started)act()});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('press')));
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();if(S.started)act()}});
  box.appendChild(b);return b};
const bx=mk('abx','✕','Soltar',ACT.x,'Soltar linterna'),bo=mk('abo','○','Quieto',ACT.o,'Quedarme quieto'),bs=mk('abs','□','Foto',ACT.s,'Foto'),bt=mk('abt','△','Vista',ACT.t,'Cambiar vista');
document.body.appendChild(box);
const setLab=(b,t)=>{const sm=b.querySelector('small');const v=tr(t);if(sm.textContent!==v)sm.textContent=v};

/* ---- ajuste de interfaz según esquema ---- */
function textFix(){
  const h=$('hint'),how=$('how'),how2=$('how2'),std=CTL.scheme==='std';
  if(h){const t=conRaton()?T_H:std?'La corriente te lleva · a la izquierda, mueve el dedo a los lados para dirigir y hacia adelante para remar · a la derecha, mira':'La corriente te lleva · desliza a los lados para dirigir y hacia adelante para remar';if(h.dataset.k!==t){h.dataset.k=t;h.textContent=tr(t)}}
  if(conRaton()){const pon=(q,a,b)=>{if(!q)return;q.hidden=false;const k=a+b+tr(a);if(q.dataset.r===k)return;q.dataset.r=k;q.innerHTML='<b></b> ';q.firstChild.textContent=tr(a);q.appendChild(document.createTextNode(tr(b)))};pon(how,'Dirigir:',T_D);pon(how2,'Mirar:',T_M);return}
  if(how)delete how.dataset.r;if(how2)delete how2.dataset.r;
  if(how){if(std){how.innerHTML='<b></b> ';how.firstChild.textContent=tr('Dirigir:');how.appendChild(document.createTextNode(tr('desliza el dedo a los lados por la mitad izquierda de la pantalla. Para remar, empújalo hacia adelante. Con teclado: A / D y W o ↑.')))}
    else{how.innerHTML='<b></b> ';how.firstChild.textContent=tr('Dirigir:');how.appendChild(document.createTextNode(tr('mueve el dedo a los lados. Para remar, empújalo hacia adelante. Con teclado: A / D y W o ↑.')))}}
  if(how2){how2.hidden=!std;if(std){how2.innerHTML='<b></b> ';how2.firstChild.textContent=tr('Mirar:');how2.appendChild(document.createTextNode(tr('desliza por la mitad derecha. Botones: ✕ soltar linterna, ○ quedarme quieto, □ foto, △ cambiar vista, Start para el menú.')))}}
}
function layout(){
  const std=CTL.scheme==='std';document.body.classList.toggle('ctl-std',std);
  const more=$('more'),menu=$('menu'),pz=$('pauseB'),ph=$('photoB'),snd=$('snd');
  if(more){const want=std?'Start':'Más';if(more.dataset.k!==want){more.dataset.k=want;more.textContent=tr(want);more.classList.toggle('start',std)}}
  if(menu&&pz&&ph&&snd){
    if(std){if(pz.parentNode!==menu)menu.insertBefore(pz,menu.firstChild);if(ph.parentNode!==menu)menu.insertBefore(ph,snd)}
    else{const hr=$('hr'),cam=$('cam');if(pz.parentNode===menu&&hr)hr.insertBefore(pz,cam);if(ph.parentNode===menu&&hr)hr.insertBefore(ph,cam)}
  }
  textFix();
}
CTL.onScheme=layout;

/* ---- estado visible de los botones (se actualiza 4 veces por segundo) ---- */
setInterval(()=>{
  layout();
  const std=CTL.scheme==='std';
  box.style.display=(std&&S.started&&!document.body.classList.contains('photo'))?'block':'none';
  if(!std)return;
  const lb=$('lantB'),n=lb?+(/\((\d+)\)/.exec(lb.textContent)||[0,0])[1]:0;
  bx.classList.toggle('off',n<=0);setLab(bx,n>0?tr('Soltar')+' '+n:'Soltar');
  setLab(bs,'Foto');setLab(bt,'Vista');
  const sb=$('stillBtn'),on=sb&&sb.textContent.trim()===tr('Seguir el río');setLab(bo,on?'Seguir':'Quieto');
  const pb=$('padBox');let lift=22;if(pb&&pb.style.display!=='none'&&pb.offsetHeight)lift=pb.offsetHeight+34;box.style.bottom='calc('+lift+'px + env(safe-area-inset-bottom))';
},250);

/* ---- teclado ---- */
addEventListener('keydown',e=>{
  if(!S.started||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA')return;
  if(e.code==='KeyX')ACT.x();else if(e.code==='KeyQ')ACT.o();else if(e.code==='KeyF')ACT.s();else if(e.code==='Enter'&&t!=='BUTTON'){const m=$('more');if(m)m.click()}
});

/* ---- mando (Gamepad API, mapa estándar): sticks, ✕ ○ □ △, Start/Select ---- */
let prev=[],padA=0;
const dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82;
export function pollPad(dt){
  const gl=navigator.getGamepads?navigator.getGamepads():[];let g=null;
  for(const x of gl){if(x&&x.connected){g=x;break}}
  if(!g){if(IN.pad)IN.pad=0;if(padA){padA=0;IN.ade=0;P.hold=false}prev=[];return}
  const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed);
  const edge=(i,fn)=>{const n=b(i);if(n&&!prev[i])fn();prev[i]=n};
  if(!S.started){IN.pad=0;edge(0,()=>{const go=$('go');if(go&&!$('start').hidden)go.click()});edge(9,()=>{const go=$('go');if(go&&!$('start').hidden)go.click()});return}
  if(window.PZ&&PZ.on){IN.pad=0;edge(9,()=>PZ.set(false));edge(1,()=>PZ.set(false));return}
  let st=dz(g.axes[0]||0);if(b(14))st=-1;else if(b(15))st=1;IN.pad=S.X&&S.X.photo?0:st;
  {const f=S.X&&S.X.photo?0:b(12)?1:Math.max(0,-dz(g.axes[1]||0));if(f>0||padA){IN.ade=f;P.hold=f>.05;padA=f}}
  const ax=dz(g.axes[2]||0),ay=dz(g.axes[3]||0);
  if(ax||ay){RATON.vivo=false;LOOK.yaw-=ax*2.4*dt;LOOK.pitch=clamp(LOOK.pitch-ay*1.5*dt,-1.15,1.15);LOOK.t=0;LOOK.vy=0}
  edge(0,ACT.x);edge(1,ACT.o);edge(2,ACT.s);edge(3,ACT.t);
  edge(9,()=>{const m=$('more');if(m)m.click()});edge(8,()=>{const p=$('pauseB');if(p)p.click()});
}
window.__ctl={CTL,RATON,setRaton,setScheme};
layout();
