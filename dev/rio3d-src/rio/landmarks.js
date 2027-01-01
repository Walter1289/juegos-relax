import {det} from '../nivel.js';
import {calienta} from '../calienta.js';
import {avanza,marca} from '../traza.js';
import * as THREE from 'three';
/* Lugares: crea/descarta lugares según la distancia, detecta el descubrimiento y anima brillos, cascada y garzas. */
import {A} from '../audio-rio.js';
import {S,P} from './state.js';
import {LMS,lmPos,lmType,dragonS,setCaminoOn} from './world.js';
import {buildDragon,dragonLuz} from './dragon.js';
import {scene,cam} from './core.js';
import {toast,updateDiary} from './hud.js';
import {spawnRipple} from './ripples.js';
const ann=new Set();
import {lmMade,lmFound,retaken,lmSeen,LM,saveFound,lmG,lmAnim} from './lm-data.js';
import {disposeLM,glowMat} from './lm-parts.js';
import {saltoPaso} from './salto.js';
let tSal=0;
import {buildLM,obraLM} from './lm-build.js';
import {optimizeLM,aligeraTodo} from './lm-parts.js';
import {startCine} from './cine.js';
import {castleStep} from './castle.js';
import {env} from './env.js';
import {taskTick} from '../tasks.js';
import {albumSee} from '../album.js';
import {vueltas,sumaVuelta,disponibles,camino,UMBRAL,GRAN,ceremonia,ceremonias,lapK,setLapK,parts,joiner} from '../lightmsg.js';
import {lang} from '../i18n.js';
import {startCeremony} from './ceremony.js';
import {NL} from './world.js';
import {reward,hintStill} from './rewards.js';
import {openOfrenda} from './ofrenda.js';
import {sellar} from '../sellos.js';
import {setOfrendaPend,ofrendaPend} from '../lightmsg.js';
import {LETTER_FIRST} from '../story.js';
import {el} from './util.js';
const T3=a=>a[lang()]||a.es;
let fallNext=0;/* versión para lejos de las mallas de cada lugar. Una de cada ocho por cuadro; todo=true las revisa todas (sonda) */
export function ligeros(todo){nLod++;let il=0;const D=Math.max(55,100*det());for(const g of [...lmMade.values(),...dragons.values()]){const L=g.userData.lods;if(L)for(const m of L){if(!todo&&(il++&7)!==(nLod&7))continue;const o=m.userData.lod,e=m.geometry;if(!e.boundingBox)e.computeBoundingBox();const q=e.boundingBox.distanceToPoint(m.worldToLocal(_fv.copy(cam.position))),l=q>(o.lejos?D-6:D)||!!window.__lod;if(l!==o.lejos){o.lejos=l;l?e.setDrawRange(o.n,o.l):e.setDrawRange(0,o.n)}}}}
/* el espejo del agua es chico y ondulado: ahí todos los lugares van aligerados */
export function lugaresEspejo(si){for(const g of [...lmMade.values(),...dragons.values()]){const L=g.userData.lods;if(L)for(const m of L){const o=m.userData.lod;if(!o.lejos)si?m.geometry.setDrawRange(o.n,o.l):m.geometry.setDrawRange(0,o.n)}}}
let nLod=0;const _fv=new THREE.Vector3();
const dragons=new Map();try{window.__dragons=dragons}catch(e){}
const obra=new Map();let dObra=null;
/* obras en marcha (lugares, dragones y los que aún se funden): las consulta la sonda para medir en reposo */
export const obrasPend=()=>{let n=obra.size+(dObra?1:0);for(const g of lmMade.values())if(g.userData.job)n++;return n};
function updateDragons(ps,k0,k1){
  for(const [k,g] of dragons){const s=g.userData.dragon.s;if(s<ps-140||s>ps+380){scene.remove(g);disposeLM(g);dragons.delete(k)}}
  for(let k=Math.max(0,k0-1);k<=k1+2;k++){if(lmType(k)!==10||dragons.has(k))continue;const s=dragonS(k);if(s<ps-140||s>ps+380)continue;
    /* igual que los lugares: por partes si aún está lejos, de golpe si no */
    const cerca=Math.abs(s-ps)<175;if(!dObra||dObra.k!==k){if(dObra&&!cerca)continue;const op={prisa:false};dObra=(function*(){const g=yield* buildDragon(k);yield* calienta(g,op);return g})();dObra.op=op;dObra.k=k}
    let r;if(cerca){dObra.op.prisa=true;do r=dObra.next();while(!r.done)}else r=avanza(dObra,'dragón');if(!r.done)continue;dObra=null;const g=r.value;dragons.set(k,g);scene.add(g)}
  for(const [,g] of dragons){const d=g.userData.dragon;if(!d.roared&&ps>d.s-60&&ps<d.s+20){d.roared=true;try{A.roar()}catch(e){}toast('El dragón anuncia el Castillo de la Garza Blanca')}}}
export function updateLandmarks(ps){
  if(!window.__ofrChk&&S.started&&P.t>6){window.__ofrChk=1;const pn=ofrendaPend();if(pn)openOfrenda(pn)}
  const k0=Math.max(0,Math.floor((ps-140)/LMS)),k1=Math.floor((ps+340)/LMS);
  if(S.started&&!window.__goalT&&P.t>30){window.__goalT=1;let g0=1;try{g0=localStorage.getItem('rio3d-goal')}catch(e){}if(!g0){try{localStorage.setItem('rio3d-goal','1')}catch(e){}
    toast(T3({es:'Tu camino: reúne linternas hasta el Templo de la campana. Allí empieza tu vuelta; al volver, una ceremonia las libera y la cabaña de la colina te espera',en:'Your path: gather lanterns up to the Bell Temple. Your lap starts there; when you return, a ceremony releases them and the hill cabin awaits',ja:'旅の道すじ：鐘の寺までランタンを集めます。そこから一周が始まり、戻ると儀式で灯が放たれ、丘の小屋があなたを待ちます'}))}}
  /* sellos antes de empezar la vuelta: se anotan en la vuelta 1 al pasar por cada lugar */
  if(lapK()<0)for(let k=k0;k<=k1;k++){const t=lmType(k);if(lmPos(k)-ps>30||ps-lmPos(k)>25)continue;if(sellar(1,t))setTimeout(()=>toast(T3({es:'Estampa nueva: '+LM[t]+' · la ves en Start › Sellos',en:'New stamp: '+UX.tr(LM[t])+' · see it in Start › Stamps',ja:'新しい印：'+UX.tr(LM[t])+' · スタート › 印帳で見られます'})),4200)}
  /* la vuelta se cierra en el templo: aviso unos metros antes */
  {const lk=lapK();if(lk>=0){const kc=lk+NL;if(window.__clsK!==kc&&lmPos(kc)-ps<260&&lmPos(kc)-ps>60){window.__clsK=kc;toast(T3({es:'Se acerca el Templo de la campana: aquí cierras tu vuelta y tus linternas suben al cielo',en:'The Bell Temple is near: here you close your lap and your lanterns rise to the sky',ja:'鐘の寺が近づきます。ここで一周を締めくくり、ランタンが空へのぼります'}))}}}
  {let m=1e9;for(let k=k0;k<=k1;k++)if(lmType(k)===5)m=Math.min(m,Math.abs(lmPos(k)-ps));if(S.X)S.X.denso=m<(S.X.denso?150:125)}
  updateDragons(ps,k0,k1);
  for(const [k,g] of lmMade)if(k<k0||k>k1){if(g.parent)scene.remove(g);const t0=performance.now();disposeLM(g);marca('soltar lugar',performance.now()-t0);lmMade.delete(k)}
  for(const [k,o] of obra)if(k<k0||k>k1){const r=avanza(o,'lugar');if(r.done){disposeLM(r.value);obra.delete(k)}}   /* quedó atrás a medio armar: se termina y se suelta */
  for(let k=k0;k<=k1;k++){let g=lmMade.get(k);if(!g){
      /* lejos (más allá de la niebla) se arma por partes, uno a la vez; si ya está cerca (inicio, saltos) se termina de golpe */
      let o=obra.get(k);const cerca=Math.abs(lmPos(k)-ps)<175;if(!o&&!cerca){if(obra.size)continue;const op={prisa:false};o=obraLM(k,op);o.op=op;obra.set(k,o)}
      if(cerca){if(o){o.op.prisa=true;let r;do r=o.next();while(!r.done);g=r.value}else g=buildLM(k)}
      else{const r=avanza(o,'lugar');if(!r.done)continue;g=r.value}
      obra.delete(k);lmMade.set(k,g)}if(!g.parent)scene.add(g);
    {const t=lmType(k);if(lmFound.has(t)&&!ann.has(k)&&lmPos(k)-ps<(t===2?70:t===10?130:55)&&ps-lmPos(k)<25){ann.add(k);toast(LM[t])}if(lmPos(k)-ps<(t===2?70:t===10?130:55)&&ps-lmPos(k)<25&&(!lmFound.has(t)||(!S.X.hasSnap(t)&&!retaken.has(t)))){const first=!lmFound.has(t);lmFound.add(t);retaken.add(t);lmSeen.add(k);startCine(k);if(t===4)albumSee('garza');if(t===9)albumSee('loto');if(first){toast('Descubriste: '+LM[t]);try{A.chime(0,k%5)}catch(e){}saveFound();updateDiary(ps);S.X.found(t);const lf=LETTER_FIRST[t];if(lf)reward({msg:{es:'Mara: «'+lf.es+'»',en:'Mara: “'+lf.en+'”',ja:'マラ：「'+lf.ja+'」'},delay:3200})}}}}
  /* recompensas intermedias por lugar de la vuelta: mojón (3.º, 6.º y 9.º lugar) y descanso a mitad de camino (5.º) */
  {const lk=lapK();if(lk>=0)for(let k=Math.max(k0,lk+1);k<=k1;k++){
    if(k<=(window.__rwK||(window.__rwK=+(localStorage.getItem('rio3d-rwk')||-1))))continue;
    if(lmPos(k)-ps>30||ps-lmPos(k)>25)continue;
    window.__rwK=k;try{localStorage.setItem('rio3d-rwk',String(k))}catch(e){}
    const i=k-lk;
    if(sellar(Math.min(3,ceremonias()+1),lmType(k)))setTimeout(()=>toast(T3({es:'Estampa nueva en tu pergamino: '+LM[lmType(k)],en:'New print in your scroll: '+UX.tr(LM[lmType(k)]),ja:'御朱印帳に新しい印：'+UX.tr(LM[lmType(k)])})),4200);
    if(i===3||i===6||i===9)reward({audio:true,n:i/3,pulse:6,msg:{es:'Un mojón del camino: ya llevas '+i+' lugares de esta vuelta',en:'A waymarker on the road: '+i+' places of this lap behind you',ja:'道標です。この一周で'+i+'か所を過ぎました'},delay:1500});
    else if(i===5)reward({fx:hintStill,msg:{es:'Mitad del camino: un buen sitio para quedarse quieto un rato',en:'Halfway along: a good place to stay still for a while',ja:'道のなかば。しばらくじっとするのによい場所です'},delay:1500});
  }}
  /* vuelta al río: la primera vez que llegas al templo empieza tu vuelta; al regresar a un templo once lugares después, se celebra la ceremonia */
  for(let k=k0;k<=k1;k++){if(lmType(k)!==5||lmPos(k)-ps>30||ps-lmPos(k)>20||window.__cerK===k)continue;
    const lk=lapK();
    if(lk<0){window.__cerK=k;setLapK(k);reward({audio:true,pulse:9,n:1,delay:6000,msg:{es:'La campana suena por primera vez para ti. Tu peregrinación ha empezado',en:'The bell rings for you for the first time. Your pilgrimage has begun',ja:'鐘があなたのために初めて鳴りました。巡礼のはじまりです'}});toast(T3({es:'Aquí empieza tu vuelta al río. Vuelve a este templo tras recorrerlo entero y tus linternas se liberarán en una ceremonia',en:'Your lap of the river begins here. Return to this temple after travelling it all and your lanterns will be released in a ceremony',ja:'ここから川の一周が始まります。一周して寺に戻ると、ランタンは儀式で放たれます'}));continue}
    if(k<lk+NL)continue;
    window.__cerK=k;setLapK(k);const n=disponibles();{const v0=vueltas();sumaVuelta();if(v0<1)setTimeout(()=>toast(T3({es:'Desde ahora puedes bajar a tierra: la plaza de la aldea, el templo y la casa de té te esperan para meditar',en:'From now on you can step ashore: the village square, the temple and the tea house await you for meditation',ja:'これからは岸に上がれます。村の広場、寺、茶屋が瞑想の場として待っています'})),n<1?6000:24000)}
    if(n<1){toast(T3({es:'Vuelta completa. Sin linternas que liberar: la próxima vuelta llevará más luz',en:'Lap complete. No lanterns to release: the next lap will carry more light',ja:'一周しました。放つランタンがありません。次の一周は、もっと灯を運びましょう'}));continue}
    const abre=n>=UMBRAL&&!camino();ceremonia(n,abre);S.count=0;try{el('n').textContent=0}catch(e){}
    const gran=n>=GRAN;startCeremony(n,gran);{const cn=ceremonias();if(cn<=4){setOfrendaPend(cn);setTimeout(()=>openOfrenda(cn),gran?14000:9000)}}
    const cer=ceremonias(),p=parts(),fr=cer<=4?p[(cer-1)*2]+joiner()+p[(cer-1)*2+1]:'';
    let msg=T3({es:'Ceremonia de liberación: '+n+' linternas suben al cielo',en:'Release ceremony: '+n+' lanterns rise into the sky',ja:'放灯の儀式：'+n+'のランタンが空へのぼります'});
    if(fr&&(abre||camino()))msg+=T3({es:' · el cartel de la cabaña descifra: «'+fr+'»',en:' · the cabin sign deciphers: “'+fr+'”',ja:' · 小屋の看板が読み解いた言葉：「'+fr+'」'});
    toast(msg);setTimeout(()=>toast(T3({es:'Mara te dejó una carta en el cartel de la cabaña. Ve cuando quieras: ← Menú te lleva a casa',en:'Mara left you a letter on the cabin sign. Go whenever you like: ← Menu takes you home',ja:'マラが小屋の看板に手紙を残しました。いつでもどうぞ。← メニューで小屋へ'})),16000);
    if(gran)setTimeout(()=>toast(T3({es:'¡Gran ceremonia! '+n+' luces, 108 o más, como las campanadas del templo en Año Nuevo',en:'Great ceremony! '+n+' lights, one for each of the 108 bell strokes',ja:'大放灯！'+n+'の灯。除夜の鐘と同じ百八つ以上'})),4500);
    if(cer===2)setTimeout(()=>toast(T3({es:'Recompensa: la luz de tu proa ahora es dorada',en:'Reward: your bow light is now golden',ja:'褒美：舳先の灯が金色になりました'})),9500);
    if(cer===3)setTimeout(()=>toast(T3({es:'Recompensa: las linternas se acercan a ti desde más lejos',en:'Reward: lanterns are drawn to you from farther away',ja:'褒美：ランタンが遠くから寄ってきます'})),9500);
    if(abre){setCaminoOn(true);const g0=lmMade.get(k);if(g0){if(g0.parent)scene.remove(g0);disposeLM(g0);lmMade.delete(k)}
      setTimeout(()=>toast(T3({es:'33 luces, como los 33 templos del peregrinaje de Kannon: se abrió un camino hacia la colina',en:'33 lights, like the 33 temples of the Kannon pilgrimage: a path opened toward the hill',ja:'33の灯。観音霊場三十三所にちなみ、丘へ続く道が開きました'})),7500)}
    else if(!camino())setTimeout(()=>toast(T3({es:'Algo despertará si llegas con 33 luces en una misma vuelta, como los 33 templos de Kannon',en:'Something will awaken if you arrive with 33 lights in one lap, like the 33 temples of Kannon',ja:'一周で33の灯を携えて戻ると、何かが目覚めます。観音霊場三十三所にちなんで'})),7500)
    break}
  /* encargos de Mara: el lugar más cercano (los lugares distan >200 m y la zona es de 60 m: nunca coinciden dos). Al cumplirlo arranca un clip corto; mientras hay una escena en curso no se ofrece otro. */
  {let nt=null,nk=-1,nd=60;for(let k=k0;k<=k1;k++){const d=Math.abs(lmPos(k)-ps);if(d<nd){nd=d;nt=lmType(k);nk=k}}
    taskTick(nt,(tp,f)=>{try{A.chime(0,2);if(tp===5||(f&&f.ev==='omisoka'))A.bell(tp===5?146.83:220,A.ctx.currentTime+.4,.2,true,0,-3)}catch(e){}},
      {busy:!!S.cine||!!(S.X&&S.X.photo),night:env.night>.5,done:(tp,f)=>{if(nk>=0)startCine(nk,{err:f})}})}
  for(const [,g] of lmMade){if(g.userData.job){const r=avanza(g.userData.job,'lugar');if(r.done){g.userData.job=null;if(!g.userData.aligerado){g.userData.aligerado=true;const t0=performance.now();optimizeLM(g);marca('fundir lugar',performance.now()-t0);g.userData.job=aligeraTodo(g)}}}else if(g.userData.cas)castleStep(g,env.night,.016)}
  /* un lugar entero detrás de la niebla ya es del color de la niebla: se omiten sus mallas (los halos de los faroles siguen) */
  for(const [,g] of lmMade){const L=g.userData.solido;if(!L)continue;const v=Math.abs(g.position.z-P.pz)-62<scene.fog.far+6;if(v!==g.userData.cerca){g.userData.cerca=v;for(const m of L)m.visible=v}}
  /* a más de 100 m se dibuja el tramo aligerado del índice (aligera, en lm-parts.js) */
  /* distancia a la caja de cada malla, no a su esfera: el castillo mide más de 200 m. Una de cada ocho por cuadro */
  ligeros();
  /* detalle menudo de cada casa: solo a menos de 46 m (se quita a 50 para que no oscile) */
  for(const [,g] of lmMade){const L=g.userData.finos;if(L)for(const f of L){_fv.set(f.x,0,f.z);g.localToWorld(_fv);const q=Math.hypot(_fv.x-cam.position.x,_fv.z-cam.position.z),v=q<(f.r||46)*(.4+.6*det())+(f.m.visible?4:0);if(v!==f.m.visible)f.m.visible=v}}
  for(const s of lmG){s.material.opacity=s.userData.base*(.3+.7*S.glowK)}glowMat.uniforms.k.value=S.glowK;
  dragonLuz.value=Math.max(0,S.glowK-.3)*1.45;{const d=Math.min(.1,Math.max(0,P.t-tSal));tSal=P.t;saltoPaso(d,lmMade,cam,scene.fog.color,env.night,env.hor,S.X&&S.X.fx?S.X.fx():2,!!(window.UX&&UX.calm&&UX.calm()))}
  /* la cascada bate el agua: ondas que nacen al pie de la caída */
  if(P.t>fallNext){fallNext=P.t+.4+Math.random()*.4;for(const [,g] of lmMade){const f=g.userData.fall;if(f&&Math.abs(g.position.z-P.pz)<150){_fv.set(f[0]+(Math.random()-.5)*2.5,0,f[1]+(Math.random()-.5)*6);g.localToWorld(_fv);spawnRipple(_fv.x,_fv.z,1.2+Math.random()*.5,3.6,.75)}}}
  for(const q of lmAnim){if(q.fn)q.fn(P.t);else if(q.nk)q.nk.rotation.x=Math.sin(P.t*.5+q.ph)*.08+Math.pow(Math.max(0,Math.sin(P.t*.23+q.ph*3)),6)*.9;else q.b.rotation.y=Math.sin(P.t*1.1+q.ph)*.12}
}
