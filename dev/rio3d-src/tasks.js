/* Encargos de Mara: después de llegar al castillo, cada lugar del río propone un gesto pequeño (sin tiempo ni castigo).
   Cada encargo cumplido guarda un recuerdo del río: la Cabaña lo muestra como un párrafo extra en la carta de ese lugar y da recuerdos. Mismo módulo en Río 2D y 3D. */
import {foundTypes,seasonNow,SEAS_COL} from './story.js';
import {SB,sbKey,evKey,eventoDeHoy,sbPara,textosEstacion,textoDeClave} from './tasks-estacion.js';
export const TKEY='rio-tasks';
const T=[ // [encargo es,en,ja, margen es,en,ja]
['Dejar una linterna en el barandal','Leave a lantern on the railing','手すりにランタンを置く','Dejé una linterna en el barandal. Si cruzas de noche, ahí estará esperándote.','I left a lantern on the railing. If you cross at night, it will be waiting for you.','手すりにランタンを置きました。夜に渡るなら、そこで待っています。'],
['Pedir un deseo bajo el portal','Make a wish under the gate','鳥居の下で願いごとをする','Pedí otro deseo bajo el portal. Este no es mío: es para quien lea esto.','I made another wish under the gate. This one is not mine: it is for whoever reads this.','鳥居の下でもうひとつ願いました。私のではなく、これを読むあなたのために。'],
['Encender un farolillo','Light a lantern','ちょうちんをともす','Encendí un farolillo en la aldea. Dicen que dura hasta que alguien lo recuerda.','I lit a lantern in the village. They say it burns until someone remembers it.','村でちょうちんをともしました。誰かが思い出すあいだ、消えないそうです。'],
['Guardar un pétalo de sakura','Keep a sakura petal','桜の花びらをしまう','Guardé otro pétalo. Ya tengo suficientes para forrar una carta entera.','I kept another petal. I now have enough to line a whole letter.','もう一枚、花びらをしまいました。手紙を一通うめられるほどになりました。'],
['Quedarse quieto con las garzas','Stay still with the herons','サギと静かに待つ','Me quedé quieta con las garzas hasta que me olvidaron. Fue el mejor halago.','I stayed still with the herons until they forgot I was there. Best compliment ever.','サギのそばでじっとして、私の存在を忘れられるまで待ちました。最高のほめ言葉です。'],
['Tocar la campana','Ring the bell','鐘を鳴らす','Toqué la campana una vez más. Si la oyes desde el balcón, es mía.','I rang the bell once more. If you hear it from your balcony, it is mine.','もう一度鐘を鳴らしました。バルコニーで聞こえたら、それは私です。'],
['Llenar un frasco con agua de la cascada','Fill a jar with waterfall water','滝の水を瓶にくむ','Llené un frasco con agua de la cascada. Ponlo en el estantito: huele a tarde larga.','I filled a jar with waterfall water. Put it on the little shelf: it smells like a long afternoon.','滝の水を瓶にくみました。小さな棚に置いてください。長い午後の香りがします。'],
['Compartir una taza de té','Share a cup of tea','お茶をわかちあう','Compartí una taza de té. Pensé en la tuya, en la cabaña, humeando.','I shared a cup of tea. I thought of yours, steaming at the cabin.','お茶をわかちあいました。小屋で湯気を立てるあなたの一杯を思いました。'],
['Escuchar el bambú','Listen to the bamboo','竹の音に耳をすます','Escuché el bambú un buen rato. Suena a campanilla de viento sin dueño.','I listened to the bamboo a good while. It sounds like a wind chime with no owner.','竹の音をしばらく聞きました。持ち主のいない風鈴のようです。'],
['Dejar una flor en el estanque','Leave a flower on the pond','池に花を浮かべる','Dejé una flor en el estanque. Flota hacia donde tú ya estás.','I left a flower on the pond. It floats toward wherever you already are.','池に花を浮かべました。あなたがいる方へ流れていきます。'],
['Encender los fuegos para Mara','Light the fireworks for Mara','マラのために花火をあげる','Esta noche los fuegos del castillo son para ti. Gracias por seguirme hasta aquí.','Tonight the castle fireworks are for you. Thank you for following me all the way here.','今夜の城の花火はあなたのために。ここまでついてきてくれてありがとう。'],
];
/* Cartas de vuelta: cuando ya hiciste el primer encargo de un lugar, al volver (pasada otra vez) Mara te propone otro gesto; hasta 2 por día real, sin prisa.
   Se guarda como una segunda carta debajo de la primera en el diario de la cabaña. */
const V=[ // [encargo es,en,ja, carta es,en,ja]
['Escuchar el crujido del puente','Listen to the bridge creak','橋のきしむ音を聞く','Volví al puente: crujió con tu mismo ritmo al cruzar. Ya no suena a madera, suena a casa.','I came back to the bridge: it creaked in your same rhythm. It no longer sounds like wood; it sounds like home.','橋に戻ると、あなたと同じ歩幅できしみました。もう木の音ではなく、家の音です。'],
['Mirar el reflejo del portal','Watch the gate’s reflection','鳥居の映りを眺める','Esta vez miré el reflejo en lugar del portal. Se ve igual de bien, pero más tranquilo.','This time I looked at the reflection instead of the gate. It looks just as good, only calmer.','今回は鳥居ではなく水面の映りを見ました。同じくらいきれいで、もっと静かです。'],
['Saludar a quien pasa en la aldea','Greet someone passing in the village','村ですれちがう人にあいさつする','Una señora de la aldea me saludó como si fuera vecina. Le dije que tenía una cabaña lejos, y sonrió.','A woman in the village greeted me like a neighbor. I told her I had a cabin far away, and she smiled.','村の女性が隣人のようにあいさつしてくれました。遠くに小屋があると話すと、笑ってくれました。'],
['Atrapar un pétalo en el aire','Catch a petal in the air','舞う花びらをつかむ','Atrapé un pétalo en el aire sin intentarlo. Dicen que da suerte; te lo mando de regalo.','I caught a petal in mid-air without trying. They say it brings luck; I am sending it to you.','何気なく空中で花びらをつかみました。幸運のしるしだそうです。あなたに贈ります。'],
['Contar las garzas en silencio','Count the herons in silence','静かにサギを数える','Conté las garzas sin mover un dedo: siempre salen una más de las que creía.','I counted the herons without moving a finger: there is always one more than I thought.','指一本動かさずサギを数えました。思ったより、いつもひとつ多いのです。'],
['Escuchar cómo se apaga el eco de la campana','Listen to the bell’s echo fade','鐘の余韻が消えるのを聞く','Esperé a que el eco se apagara del todo. Dura más de lo que uno imagina, y es lo mejor de la campana.','I waited for the echo to fade completely. It lasts longer than you think, and it is the best part of the bell.','余韻が完全に消えるまで待ちました。思うより長く、それが鐘のいちばん好きなところです。'],
['Mojar los dedos en la cascada','Dip your fingers in the waterfall','滝に指をひたす','Mojé los dedos en la cascada: estaba fría y clara. Te mando un poco de ese frío para el verano.','I dipped my fingers in the waterfall: cold and clear. I am sending you a little of that chill for summer.','滝に指をひたしました。冷たくて澄んでいます。夏のために、少しその冷たさを送ります。'],
['Mirar cómo suben el vapor y la tarde','Watch the steam and the afternoon rise','湯気と夕方が立ちのぼるのを見る','El vapor del té subía despacio y la tarde con él. Anoté la hora: no se me va a olvidar.','The tea steam rose slowly and the afternoon with it. I wrote down the time: I will not forget it.','お茶の湯気がゆっくり昇り、夕方もいっしょに昇りました。時刻を書きとめたので、忘れません。'],
['Dejar que el viento mueva el bambú','Let the wind move the bamboo','風が竹をゆらすのにまかせる','No hice nada y el bambú hizo todo. Aprendí que a veces ayudar es apartarse.','I did nothing and the bamboo did everything. I learned that sometimes helping means stepping aside.','何もしないと、竹がすべてをやってくれました。ときには身を引くことが助けになると知りました。'],
['Ver cómo se cierra un loto','Watch a lotus close','蓮が閉じるのを見る','Vi cerrarse un loto al amanecer. No es un final: es el mismo descanso que el tuyo.','I watched a lotus close at dawn. It is not an ending: it is the same rest you take.','夜明けに蓮が閉じるのを見ました。終わりではなく、あなたの休みと同じ休みです。'],
['Mirar el castillo desde el agua','Look at the castle from the water','水の上から城を眺める','Miré el castillo desde el agua, como la primera vez. Sigue pareciéndose a las luces de tu terraza.','I looked at the castle from the water, like the first time. It still looks like the lights of your terrace.','最初のときのように、水の上から城を眺めました。やはりあなたのテラスの灯りに似ています。'],
];
export const VTXT=type=>V[type]||null;
export const V_KEY='rio-tasks2',V_PER_DAY=2;
const dayK=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const g2=()=>{try{const o=JSON.parse(localStorage.getItem(V_KEY)||'{}')||{};o.d=o.d||{};return o}catch(e){return{d:{}}}};
export const tasks2Done=()=>g2().d;
export const tasks2Left=()=>{const o=g2();return o.day===dayK()?Math.max(0,V_PER_DAY-(o.n||0)):V_PER_DAY};
/* Índice = tipo de lugar: 0 puente, 1 torii, 2 aldea, 3 jardín de sakura, 4 garzas, 5 templo, 6 cascada, 7 casa de té, 8 bambú, 9 loto, 10 castillo. */
export const TASK_TXT=type=>T[type]||null;
const get=()=>{try{return JSON.parse(localStorage.getItem(TKEY)||'{}')}catch(e){return{}}};
export const tasksDone=get;
/* Acto 2 (tras la primera ceremonia): los encargos de Mara se abren. En el Río 2D, que no tiene vueltas, se mantiene la regla antigua (llegar al castillo). */
const cerN=()=>{try{return +localStorage.getItem('rio3d-cer')||0}catch(e){return 0}},lapN=()=>{try{return localStorage.getItem('rio3d-lapk')!=null}catch(e){return false}};
export const tasksActive=()=>cerN()>=1||(!lapN()&&foundTypes().has(10));
/* Gestos de estación y de fecha (tasks-estacion.js): se guardan aparte. d = ya hechos (con el año), day/t = lugares hechos hoy. */
export const G3_KEY='rio-tasks3';
const g3=()=>{try{const o=JSON.parse(localStorage.getItem(G3_KEY)||'{}')||{};o.d=o.d||{};o.t=o.day===dayK()?(o.t||{}):{};return o}catch(e){return{d:{},t:{}}}};
export const tasks3Done=()=>g3().d;
export const STXT=textoDeClave;
const SEAL_COL=[255,214,150];
/* Un solo encargo por lugar y momento. Prioridad: fecha del calendario > primero del lugar > carta de vuelta > gesto de estación. */
export function pick(type,night){
  if(type==null||!T[type]||!tasksActive())return null;
  const o3=g3(),ev=eventoDeHoy();
  if(ev&&ev.t===type&&!o3.d[evKey(ev)])return{kind:'e',key:evKey(ev),type,title:ev.tx[0],fresh:true,col:ev.col,mode:'rise',n:26,ev:ev.id};
  if(!get()[type])return{kind:'t',key:'t'+type,type,title:T[type][0],fresh:true,col:SEAL_COL,mode:'rise',n:14};
  if(!tasks2Done()[type]&&tasks2Left()>0)return{kind:'v',key:'v'+type,type,title:V[type][0],fresh:true,col:SEAL_COL,mode:'rise',n:14};
  const se=seasonNow(),b=sbPara(type,se,night);
  if(b&&!o3.t[type]){const k=sbKey(b);return{kind:'s',key:k,type,title:b.tx[0],fresh:!o3.d[k],col:SEAS_COL[se],mode:se===1?'rise':'fall',n:se===3?22:18,season:se,ph:b.ph}}
  return null}
export function addTaskTexts(ux){ux.add(T.map(x=>[x[0],x[1],x[2]]));ux.add(T.map(x=>[x[3],x[4],x[5]]));ux.add(V.map(x=>[x[0],x[1],x[2]]));ux.add(V.map(x=>[x[3],x[4],x[5]]));ux.add([['Carta de vuelta','Letter back','返事の手紙'],['Hoy ya diste dos vueltas. Mañana, más.','You have already done two returns today. More tomorrow.','今日はもう二回ふり返りました。続きは明日。']]);ux.add(textosEstacion());ux.add([['Queda un poco más cuidado.','It stays a little better cared for.','少しだけ、ていねいに整いました。'],['Gestos de las estaciones','Gestures of the seasons','季節のしぐさ']]);ux.add([['Mantén pulsado para hacerlo','Press and hold to do it','長押しで実行'],['Hecho. Un recuerdo más para la cabaña.','Done. One more keepsake for the cabin.','できました。小屋に思い出がひとつ増えました。'],['Encargo de Mara','Mara’s errand','マラのお願い'],['En el margen','In the margin','余白に']])}
let box,ink,ttl,hint,seal,cur=null,inf=null,hold=0,raf=0,t0=0,did=false,chimeFn=null,doneFn=null,fin=0,pk=null,pkT=-9,pkTy=null;
/* sello (kanji) según el lugar: puente, torii, aldea, sakura, garzas, templo, cascada, casa de té, bambú, loto, castillo */
const SEAL=['橋','鳥居','灯','桜','鷺','鐘','滝','茶','竹','蓮','城'];
const CSS=`#taskBox{position:fixed;left:50%;bottom:max(150px,calc(env(safe-area-inset-bottom) + 144px));transform:translateX(-50%);z-index:60;display:none;max-width:min(92vw,430px);padding:0;border:0;background:none;cursor:pointer;
 -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;touch-action:none;font:inherit;color:#3b2a1a;filter:drop-shadow(0 6px 10px rgba(40,24,10,.32));transition:transform .18s ease,filter .18s ease}
#taskBox *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;pointer-events:none}
#taskBox .tb-p{position:relative;display:flex;align-items:center;gap:12px;margin:0 16px;padding:12px 20px 14px 14px;overflow:hidden;
 background:radial-gradient(120% 140% at 20% 0%,#f6ead0 0%,#ecdbb4 55%,#e0c995 100%);
 border-top:1px solid rgba(120,88,40,.28);border-bottom:1px solid rgba(120,88,40,.28);
 box-shadow:inset 0 0 22px rgba(150,110,50,.28),inset 0 -8px 14px rgba(130,90,40,.12)}
#taskBox .tb-p::before{content:"";position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(8deg,rgba(120,90,40,.06) 0 2px,transparent 2px 7px);mix-blend-mode:multiply}
#taskBox .tb-r{position:absolute;top:2px;bottom:2px;width:20px;border-radius:10px;background:linear-gradient(90deg,#b98d4f,#e7cd98 35%,#f3e3bd 50%,#d3b27a 72%,#a67a3f);box-shadow:inset 0 0 6px rgba(70,40,10,.4)}
#taskBox .tb-r.l{left:2px}#taskBox .tb-r.d{right:2px}
#taskBox .tb-s{flex:none;width:46px;height:46px;border-radius:9px 12px 10px 13px;display:grid;place-items:center;background:#b3382b;color:#f8e9d0;font:700 20px/1 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;letter-spacing:-1px;
 box-shadow:inset 0 0 0 2px rgba(248,233,208,.28),0 1px 0 rgba(255,255,255,.4);transform:rotate(-4deg);transition:transform .25s cubic-bezier(.3,1.6,.5,1),filter .25s}
#taskBox .tb-s.w{font-size:14px;letter-spacing:-2px}
#taskBox .tb-b{display:flex;flex-direction:column;gap:2px;text-align:left;min-width:0}
#taskBox .tb-t{font:600 1.02rem/1.25 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",Georgia,serif}
#taskBox .tb-h{font:.74rem/1.2 system-ui,sans-serif;letter-spacing:.04em;color:rgba(70,46,22,.72)}
#taskBox .tb-k{position:relative;height:5px;margin-top:6px;border-radius:3px;background:rgba(110,78,36,.16);overflow:hidden}
#taskBox .tb-k i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#7c2a22,#a8382f 70%,#c4544a);border-radius:3px;will-change:transform}
#taskBox.on{transform:translateX(-50%) scale(1.035);filter:drop-shadow(0 9px 14px rgba(40,24,10,.4))}
#taskBox.on .tb-s{transform:rotate(-4deg) scale(1.1);filter:brightness(1.12)}
#taskBox.ok .tb-s{animation:tbstamp .5s cubic-bezier(.2,1.7,.4,1) both}
#taskBox.ok{transition:opacity .5s ease .25s;opacity:0}
@keyframes tbstamp{0%{transform:rotate(-14deg) scale(2)}60%{transform:rotate(-4deg) scale(.92)}100%{transform:rotate(-4deg) scale(1)}}
@media (prefers-reduced-motion:reduce){#taskBox,#taskBox .tb-s{transition:none}#taskBox.ok .tb-s{animation:none}}
body.tb-hold,body.tb-hold *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}`;
function mk(){
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  box=document.createElement('button');box.type='button';box.id='taskBox';
  box.innerHTML='<span class="tb-r l"></span><span class="tb-r d"></span><span class="tb-p"><span class="tb-s"></span><span class="tb-b"><span class="tb-t"></span><span class="tb-h"></span><span class="tb-k"><i></i></span></span></span>';
  seal=box.querySelector('.tb-s');ttl=box.querySelector('.tb-t');hint=box.querySelector('.tb-h');ink=box.querySelector('.tb-k i');document.body.appendChild(box);
  const clr=()=>{try{getSelection().removeAllRanges()}catch(x){}};
  const start=e=>{if(cur==null||fin)return;e.preventDefault();clr();try{box.setPointerCapture(e.pointerId)}catch(x){}hold=1;t0=performance.now();box.classList.add('on');document.body.classList.add('tb-hold');try{UX.hap(6)}catch(x){}loop()},
    stop=()=>{hold=0;document.body.classList.remove('tb-hold');if(fin)return;ink.style.transform='scaleX(0)';box.classList.remove('on')};
  box.addEventListener('pointerdown',start);['pointerup','pointercancel','lostpointercapture'].forEach(n=>box.addEventListener(n,stop));
  ['contextmenu','selectstart','dragstart'].forEach(n=>box.addEventListener(n,e=>e.preventDefault()));
  box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish()}});
}
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!hold)return;const k=Math.min(1,(performance.now()-t0)/2200);ink.style.transform='scaleX('+k+')';if(k>=1){hold=0;finish();return}raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function mark(f){
  if(f.kind==='v'){const o=g2();o.d[f.type]=1;o.n=(o.day===dayK()?(o.n||0):0)+1;o.day=dayK();try{localStorage.setItem(V_KEY,JSON.stringify(o))}catch(e){}}
  else if(f.kind==='t'){const d=get();d[f.type]=1;try{localStorage.setItem(TKEY,JSON.stringify(d))}catch(e){}}
  else{const o=g3();o.d[f.key]=1;if(f.kind==='s'){o.day=dayK();o.t[f.type]=1}try{localStorage.setItem(G3_KEY,JSON.stringify(o))}catch(e){}}
}
function finish(){
  if(cur==null||fin)return;
  const f=inf,tp=cur;mark(f);pk=null;pkT=-9;
  cur=null;inf=null;fin=1;box.classList.remove('on');document.body.classList.remove('tb-hold');ink.style.transform='scaleX(1)';box.classList.add('ok');   // el sello se estampa y el pergamino se desvanece
  setTimeout(()=>{box.style.display='none';box.classList.remove('ok');ink.style.transform='scaleX(0)';fin=0},800);
  try{chimeFn&&chimeFn(tp,f)}catch(e){}try{doneFn&&doneFn(tp,f)}catch(e){}try{UX.hap([10,50,10])}catch(e){}try{UX.say(UX.tr(f.fresh?'Hecho. Un recuerdo más para la cabaña.':'Queda un poco más cuidado.'))}catch(e){}
}
/* type: tipo de lugar cercano o null. chime(type,info): sonido al cumplir. Llamar en cada cuadro (es barato: la elección se guarda 0,4 s).
   opts: {busy: hay una escena en curso (no se ofrece el encargo mientras tanto), night: es de noche, done(type,info): al cumplir (aquí arranca el clip)} */
export function taskTick(type,chime,opts){
  if(!did){did=true;try{addTaskTexts(window.UX)}catch(e){}}
  chimeFn=chime;doneFn=opts&&opts.done||null;
  const now=performance.now(),night=!!(opts&&opts.night),busy=!!(opts&&opts.busy);
  if(type!==pkTy||now-pkT>400){pkTy=type;pkT=now;pk=type!=null?pick(type,night):null}
  const f=busy&&!hold?null:pk;
  if(!f){if(cur!=null&&!hold){cur=null;inf=null;if(box&&!fin)box.style.display='none'}return}
  if(cur===type&&inf&&inf.key===f.key)return;
  if(!box)mk();if(fin)return;cur=type;inf=f;ttl.textContent=UX.tr(f.title);hint.textContent=UX.tr('Mantén pulsado para hacerlo');seal.textContent=SEAL[type]||'印';seal.classList.toggle('w',(SEAL[type]||'').length>1);box.style.display='block';
}
