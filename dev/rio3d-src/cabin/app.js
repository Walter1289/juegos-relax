/* app.js — orquestador de la Cabaña 3D: construye la escena en orden, enlaza módulos y corre el bucle de animación */
import {MOJ} from '../relieve.js';
import {guia} from '../guia.js';
import {CAB} from '../guia-pasos.js';
import * as THREE from 'three';
import {R,RT,IT,scene,cam,resize} from './core.js';
import {aoCabana,aoOpc,AO} from '../oclusion.js';
import {A} from '../audio.js';
import {addVignette,bake} from '../style.js';
import './i18n.js';
import './i18n-tools.js';
import {kinStep} from './kintsugi.js';
import {haraeStep} from './harae.js';
import {hallazgosStep} from './hallazgos.js';
import * as HZ from './hallazgos.js';
import './i18n-hallazgos.js';
import {el,initTex,Y0} from './util.js';
import {ITEMS} from './items.js';
import {LS,initLights,makeHand,makeWin,lightStep} from './lights.js';
import {buildWorld,worldStep} from './world.js';
import {initSky,skyStep,setTod} from './sky.js';
import {D} from './tod.js';
import {initAmbient,ambientStep,initParts,partsStep} from './fx.js';
import {buildStruct} from './struct.js';
import {buildSecret,secretStep,SPX,SPZ} from './secret.js';
import {causticas,causeEstanque} from '../caustica.js';
import {SU} from '../rio/skyfx.js';
import {nuevoCuadro} from '../traza.js';
import {espejo,AT,aguaNiebla} from '../reflejo.js';
import {RY} from './terrain.js';
import {initSign} from './sign.js';
import {secreto,secretoVisto,setSecretoVisto} from '../lightmsg.js';
import {W} from './kit.js';
import {buildItemsA} from './items-a.js';
import {buildItemsB} from './items-b.js';
import {state,load,applyVisuals,doneCount} from './state.js';
import {refreshBlob} from './blobs.js';
import {cleanOf,measure,progress,dirtyNear} from './dirt.js';
import {C,resetCam,panBy,zoomBy,focusOn,makeCamUI,bindKeys,camStep} from './camera.js';
import {toast,buildChips,updateLoot,updateUI,makeNext,updateNext,bindHud,trackPanelHeight} from './ui.js';
import {cat,makeCat,catStep} from './cat.js';
import {openWorkshop,workshopStep,wsState,wsDebug} from './workshop.js';
import {UIH} from './ui.js';
import {makeHint,hintStep,hintState} from './hint.js';
import {grantMats} from './tools.js';
import * as TL from './tools.js';
import {makeHero,heroStep,heroReset,heroDo,heroScrub,hero,heroState} from './hero.js';
import {makeRing,bindInput,isIdle,handStep,pick} from './input.js';
import {attempt,askReset} from './actions.js';
import {encargosStep} from './encargos.js';
import {initHabitar,habStep,resetHab,addHabTexts,addStoryTexts,addSeasonTexts} from './habitar.js';
import {liberadas as luces,offered,setOffered} from '../lightmsg.js';
import {lang} from '../i18n.js';
import {star,fest,initSpecial,shootStar,starStep,startFest,festStep,fl2} from './special.js';
import './llegada.js';
import {cuadroListo} from '../carga.js';

/* ---- construcción de la escena (el orden fija la secuencia de Math.random y de materiales) ---- */
initLights();
initTex();
buildWorld();
initSky();
initAmbient();
buildStruct();
buildSecret();
buildItemsA();
buildItemsB();
/* piezas de cada objeto (versión dañada y reparada) fundidas por material; las manchas quedan aparte */
{const deep=g=>{g.children.forEach(c=>{if(c.isGroup)deep(c)});bake(g,{col:true})};Object.values(IT).forEach(it=>{deep(it.f);deep(it.b)})}
W.traverse(o=>{if(o.isMesh&&!o.userData.item){o.castShadow=true;o.receiveShadow=true}});
Object.values(IT).forEach(it=>it.blobs.forEach(m=>{m.castShadow=false}));
addVignette(scene);cam.layers.enable(1);
Object.values(IT).forEach(it=>it.blobs.forEach(refreshBlob));

/* ---- interfaz, estado guardado y entrada ---- */
buildChips(o=>{focusOn(o);attempt(o)});
initParts();
load(toast);applyVisuals();updateUI();updateLoot();
makeCamUI();makeRing();makeNext(focusOn);
makeCat();makeHand();makeHero();makeHint();UIH.craft=openWorkshop;window.__heroReset=heroReset;
bindInput();
PZ.ctx=()=>A.ctx;PZ.started=()=>RT.started;
bindHud(askReset);
el('go').onclick=()=>{try{A.init();A.resume();A.rain(RT.rainOn);A.setMood(progress(),1)}catch(e){}el('start').hidden=true;RT.started=true;
  {const n=luces(),o=offered();if(n>o){setOffered(n);const d=n-o;setTimeout(()=>toast(({es:'La cabaña recibió '+d+(d>1?' luces':' luz')+' del río',en:'The cabin received '+d+(d>1?' lights':' light')+' from the river',ja:'小屋は川から'+d+'つの灯を受け取りました'}[lang()])||''),1800)}}
  if(secreto()&&!secretoVisto()){setSecretoVisto();setTimeout(()=>toast(({es:'Tu llegada despertó un estanque en el jardín del acantilado: la maqueta del río',en:'Your arrival woke a pond in the cliff garden: a model of the river',ja:'あなたの到着で崖の庭に池が目覚めました：川の模型です'}[lang()])||''),4800)}
  signStart();setTimeout(()=>guia(CAB,'tomo-guia-cab'),3500);
  if(doneCount()===ITEMS.length)fest.armT=RT.T+3;
  setTimeout(()=>{el('hint').style.opacity=0},12000);};
bindKeys();
initSpecial();
makeWin();
const signStart=initSign(toast);addHabTexts(UX);addStoryTexts(UX);addSeasonTexts(UX);initHabitar();window.__habReset=resetHab;

/* ================= bucle ================= */
/* oclusión ambiental: caja de la casa y la terraza; no cuentan manchas ni lo que esté oculto (lo que falta reparar) */
const CAJA=new THREE.Box3(new THREE.Vector3(-5.2,3.3,-5),new THREE.Vector3(9.6,10.6,5));
const fijaCab=o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.item||!o.material.isMeshToonMaterial||o.material.transparent)return false;for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};
let last=performance.now(),hudT=0,perfAcc=0,perfN=0,slowN=0,pr=Math.min(devicePixelRatio||1,1.5);
function frame(now){
  requestAnimationFrame(frame);nuevoCuadro();
  if(PZ.on){last=now;return}
  const dt=Math.min(.05,(now-last)/1000);last=now;RT.T+=dt;
  // rendimiento: si el dispositivo va lento, baja la resolución de render poco a poco
  perfAcc+=dt;perfN++;if(perfAcc>3){const avg=perfAcc/perfN;perfAcc=0;perfN=0;slowN=avg>.027?slowN+1:0;if(slowN>=2&&pr>1){slowN=0;pr=Math.max(1,pr-.25);R.setPixelRatio(pr);resize()}}
  if(RT.started){star.next-=dt;if(star.next<=0){star.next=50+Math.random()*80;shootStar()}starStep(dt);
    if(!fest.on&&!fest.shown&&RT.T>fest.armT&&doneCount()===ITEMS.length)startFest();festStep(dt)}
  camStep(dt,isIdle());workshopStep(dt,RT.T);
  skyStep(dt);lightStep(dt);handStep(dt);heroStep(dt,RT.T);hintStep(dt,RT.T);kinStep(dt,RT.T);haraeStep(dt,RT.started);hallazgosStep(dt,RT.started);encargosStep(dt);
  ambientStep(dt,progress(),!!state.repaired.nichos);
  worldStep(dt);secretStep(RT.T);partsStep(dt);catStep(dt,RT.T);habStep(dt,RT.T);
  // refresco periódico de la interfaz y del ánimo del audio
  hudT-=dt;if(hudT<=0){hudT=.5;updateUI();if(grantMats())updateLoot();updateNext();A.setMood(progress(),1)}
  A.update(-3,1,RT.T);
  aoCabana(dt,W,CAJA,.14,fijaCab);
  /* reflejo planar: el estanque secreto si la cámara está cerca; si no, el río del valle. Si el equipo ya tuvo que bajar la nitidez, se quita */
  causeEstanque(SPX,SPZ,3.3,Y0+.313);causticas(dt,SU.sunI.value>.05?SU.sunDir.value:SU.moonDir.value,SU.sunI.value,SU.moonI.value,.15,secreto()?.8:0,window.UX&&UX.calm&&UX.calm());
  AT.value=RT.T;aguaNiebla(scene.fog);
  {const cerca=secreto()&&Math.hypot(cam.position.x-SPX,cam.position.z-SPZ)<9&&cam.position.y>Y0+.6;espejo(R,scene,cam,dt,pr<Math.min(devicePixelRatio||1,1.5)-.3||window.__sinRf?null:cerca?Y0+.313:RY,cerca?2:4,LS.key)}
  R.render(scene,cam);cuadroListo();
}
trackPanelHeight();
UX.init();
requestAnimationFrame(frame);
// ganchos para las pruebas
window.__cab={luzX:()=>LS.key.position.x,aoOpc,aoP:()=>AO.P.value,MOJ,wsDebug,HZ,TL,hintState,wsState,openWorkshop,heroState,heroDo,heroScrub,hero,D,setTod,A,R,scene,shoot:shootStar,celebrar:()=>{fest.shown=false;startFest()},star,fest,fl2,get T(){return RT.T},cat,dirtyNear,resetCam,panBy,zoomBy,state,IT,ITEMS,C,attempt,measure,cleanOf,applyVisuals,updateUI,pick,cam,toast,get started(){return RT.started}};
