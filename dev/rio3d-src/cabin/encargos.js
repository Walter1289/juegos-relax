/* encargos.js — gestos de la cabaña según la estación y la hora del día (como los del río, pero en casa).
   Un solo gesto se ofrece a la vez: primero el de la hora (alba, tarde, noche) y, si no hay o ya está hecho hoy, el de la estación.
   Se hacen tocando el aviso (sin cuentas ni tiempos); cada uno se puede repetir una vez al día y da un recuerdo.
   Cada gesto tiene su propio sitio y ninguno coincide con otro. El té de noche con meditación NO está aquí: es un ritual del modo Habitar. */
import {RT} from './core.js';
import {state,save} from './state.js';
import {toast} from './ui.js';
import {heroDo,heroBusy} from './hero.js';
import {burst,puff} from './fx.js';
import {Y0,el} from './util.js';
import {D} from './tod.js';
import {has} from './tools.js';
import {A} from '../audio.js';
import {seasonNow} from '../story.js';
import {secreto} from '../lightmsg.js';
import {addMem} from './habitar.js';
import {wsActive} from './workshop.js';
import {soltarFarol,farolesExtra} from './secret.js';
/* ph: 'alba' · 'tarde' · 'noche' (por hora) — s: estación 0 primavera, 1 verano, 2 otoño, 3 invierno (por temporada) */
export const ENC=[
 {id:'ventanas',ph:'alba',seal:'窓',req:()=>!!state.repaired.ventana,kind:'reach',at:[2.4,Y0+1.4,-2.8],
  t:['Abrir las ventanas al amanecer','Open the windows at dawn','夜明けに窓を開ける'],
  ok:['Entra el aire fresco y una luz todavía tímida.','Fresh air comes in, with a light that is still shy.','ひんやりした風と、まだ控えめな光が入ってきます。']},
 {id:'lamparas',ph:'tarde',seal:'灯',req:()=>!!state.repaired.lampara,kind:'reach',at:[1.5,Y0+1.5,-1],fx:[1.5,7,-1],
  t:['Encender las lámparas de la tarde','Light the evening lamps','夕方のあかりをともす'],
  ok:['La luz amarilla se queda en las paredes como un abrazo.','The yellow light settles on the walls like a hug.','黄色い光が、抱きしめるように壁にとどまります。']},
 {id:'farol',ph:'noche',seal:'灯',req:()=>secreto(),kind:'reach',at:[-4.4,Y0+.45,.6],
  t:['Encender un farol en el mini río','Light a lantern on the mini river','ミニ川にランタンをともす'],
  ok:['Un farol más navega el estanque, despacio y sin destino.','One more lantern drifts across the pond, slowly and with nowhere to go.','ランタンがもうひとつ、行き先もなくゆっくり池をわたります。']},
 {id:'brotes',s:0,seal:'芽',req:()=>!!state.repaired.plantas&&has('regadera'),kind:'water',at:[-2.4,Y0+1.2,3.3],
  t:['Regar los brotes nuevos','Water the new sprouts','新しい芽に水をやる'],
  ok:['Los brotes beben despacio. Mañana habrá uno más.','The sprouts drink slowly. Tomorrow there will be one more.','芽はゆっくり水を飲みます。明日にはもうひとつ増えるでしょう。']},
 {id:'tefrio',s:1,seal:'茶',req:()=>has('te'),kind:'tea',at:[6,Y0,2.2],
  t:['Preparar té frío','Make cold tea','冷たいお茶をいれる'],
  ok:['El té frío tintinea con el hielo. El verano se detiene un momento.','The cold tea clinks with ice. Summer pauses for a moment.','冷たいお茶が氷と小さく鳴ります。夏がしばし足を止めます。']},
 {id:'hojas',s:2,seal:'掃',req:()=>!!state.repaired.piso&&has('escoba'),kind:'sweep',at:[-2.9,Y0,2],col:0xe8803a,
  t:['Barrer las hojas del porche','Sweep the leaves off the porch','ポーチの落ち葉をはく'],
  ok:['Las hojas quedan en un montoncito. Huele a otoño.','The leaves gather in a little pile. It smells like autumn.','葉が小さな山になりました。秋の匂いがします。']},
 {id:'nieve',s:3,seal:'雪',req:()=>!!state.repaired.piso&&has('escoba'),kind:'sweep',at:[6,Y0,2.2],col:0xffffff,
  t:['Quitar la nieve del porche','Clear the snow off the porch','ポーチの雪をのける'],
  ok:['El porche queda despejado. Los pasos suenan distinto sobre la madera limpia.','The porch is clear. Footsteps sound different on clean wood.','ポーチがきれいになりました。足音が、清らかな木の上では違って聞こえます。']}
];
export function addEncTexts(ux){const o=[];for(const e of ENC){o.push(e.t);o.push(e.ok)}o.push(['Toca para hacerlo','Tap to do it','タップして実行'],['Té de noche con meditación','Night tea with meditation','夜のお茶と瞑想'],['Respiraste con el té. La noche se asienta.','You breathed with the tea. The night settles.','お茶と一緒に呼吸しました。夜が静かに落ち着きます。'],['Respira con el vapor: la noche no tiene prisa','Breathe with the steam: the night is in no hurry','湯気と一緒に呼吸しましょう。夜は急ぎません']);ux.add(o)}
const dayK=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const reg=()=>{const c=state.cnt||(state.cnt={}),o=c.enc||(c.enc={});if(o.day!==dayK()){o.day=dayK();o.t={}}return o};
/* momento del día de la cabaña (su propio reloj): alba, tarde dorada, noche */
export function momento(){const t=D.tod;if(t>=.075&&t<=.2)return'alba';if(t>=.57&&t<=.7)return'tarde';if(D.night>.6)return'noche';return null}
/* el gesto que se ofrece ahora (o null). Primero el de la hora, luego el de la estación; los hechos hoy no se repiten. */
export function pickC(ph,se){
  const o=reg();const ok=e=>!o.t[e.id]&&e.req();
  return ENC.find(e=>e.ph&&e.ph===ph&&ok(e))||ENC.find(e=>e.s===se&&ok(e))||null}
let btn=null,cur=null,busy=false,acc=0;
function mk(){
  const st=document.createElement('style');st.textContent=`#encBtn{position:fixed;left:50%;bottom:calc(var(--ph,90px) + 14px);transform:translateX(-50%);z-index:6;display:none;align-items:center;gap:10px;max-width:min(92vw,420px);padding:8px 16px 8px 8px;border:0;border-radius:14px;cursor:pointer;
 color:#3b2a1a;font:inherit;background:radial-gradient(120% 140% at 20% 0%,#f6ead0,#ecdbb4 55%,#e0c995);box-shadow:0 6px 12px rgba(40,24,10,.32),inset 0 0 18px rgba(150,110,50,.25);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#encBtn .s{flex:none;width:40px;height:40px;border-radius:9px 12px 10px 13px;display:grid;place-items:center;background:#b3382b;color:#f8e9d0;font:700 19px/1 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;transform:rotate(-4deg)}
#encBtn .b{display:flex;flex-direction:column;text-align:left;min-width:0}#encBtn .t{font:600 .98rem/1.25 "Hiragino Mincho ProN","Yu Mincho",Georgia,serif}#encBtn .h{font:.72rem/1.2 system-ui,sans-serif;letter-spacing:.04em;color:rgba(70,46,22,.72)}`;
  document.head.appendChild(st);
  btn=document.createElement('button');btn.type='button';btn.id='encBtn';btn.innerHTML='<span class="s"></span><span class="b"><span class="t"></span><span class="h">Toca para hacerlo</span></span>';document.body.appendChild(btn);
  btn.onclick=()=>{if(cur)hacer(cur)}}
function hacer(e){
  if(busy||heroBusy())return;busy=true;reg().t[e.id]=1;save();btn.style.display='none';
  const spec={kind:e.kind,at:e.at,fx:e.col!=null?e.col:null,done:()=>fin(e)};
  heroDo(spec)}
function fin(e){
  busy=false;addMem(1);toast(e.ok[0]);save();
  const p=e.at,c=e.fx||[p[0],p[1]+.6,p[2]];
  try{
    if(e.id==='lamparas'||e.id==='ventanas')burst(c);
    if(e.id==='ventanas')A.creak();
    if(e.id==='farol'){soltarFarol();const o=state.cnt;o.fl=Math.min(5,(o.fl||0)+1);burst([p[0],p[1]+.3,p[2]])}
    if(e.id==='brotes')burst([p[0],p[1]-.4,p[2]]);
    if(e.id==='tefrio')puff(p[0],p[1]+1,p[2],8,0xdff3ff,.6,.4);
    A.chime(.2,e.id==='lamparas'?3:e.id==='farol'?2:1)}catch(x){}
  try{UX.hap([8,40,8])}catch(x){}
}
let inited=false;try{window.__enc={pickC,momento,ENC}}catch(e){}
export function initEncargos(){if(inited)return;inited=true;try{addEncTexts(UX)}catch(e){}try{farolesExtra((state.cnt||{}).fl||0)}catch(e){}}
export function encargosStep(dt){
  if(!RT.started)return;acc+=dt;if(acc<.5)return;acc=0;
  if(!inited)initEncargos();
  const hide=wsActive()||busy||heroBusy()||!el('breath').hidden;
  cur=hide?null:pickC(momento(),seasonNow());
  if(!cur){if(btn)btn.style.display='none';return}
  if(!btn)mk();
  if(btn.dataset.id!==cur.id){btn.dataset.id=cur.id;btn.querySelector('.t').textContent=UX.tr?UX.tr(cur.t[0]):cur.t[0];btn.querySelector('.s').textContent=cur.seal}
  btn.style.display='flex'}
