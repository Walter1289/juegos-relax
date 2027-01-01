/* Río 3D: entrada fina — arranque, bucle de fotogramas y enlace entre módulos y extras. */
/* OJO: el orden de estos imports es el orden de creación del escenario (afecta al orden de la escena y a la secuencia de Math.random/UUID); no reordenar. */
import {marcaBote,boteSombra} from '../sombrabote.js';
import '../fogfx.js';
import {A} from '../audio-rio.js';
import {addVignette,addPaper,windTick} from '../style.js';
import {SEAS,seasonIdx} from '../season.js';
import {initExtras} from '../extras.js';
import '../pause.js';
import {tr,initI18n} from '../i18n.js';
import {el,hash} from './util.js';
import {P,S,goAt} from './state.js';
import {lmPos,LMS,cx,hw,lmType} from './world.js';
import {scene,R,cam,canvas,glowTex} from './core.js';
import {applyEnv,water,env,todName,sky,sunS,moonS,stars} from './env.js';
import {swayU} from './props.js';
import {plantasEspejo,ensureTerrain,cullInstances,completa} from './terrain.js';
import {iniciaSombras,silueta,sombrasPaso,sombrasListas,SHU} from '../sombras.js';
import {reedM,LEJ,LEJ2,sakM,pineM,crownM,trunkM,umbM,bushM,bambM,bleafM,padM,lotM} from './props.js';
import {causticas,causeRio,causeEstanque} from '../caustica.js';
import {SU} from './skyfx.js';
import {espejo,espejoAlaVista,sinEspejo,AT,aguaNiebla} from '../reflejo.js';
import {dir} from './core.js';
import {boat} from './boat.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {sm} from './util.js';
import {updateFireflies} from './fireflies.js';
import {placeBoat,updatePaddles,updateCharacter,bowLight,blGlow,bl,lanchero,uneCanoa} from './boat.js';
import {ticArticula} from './articula.js';
import {det} from '../nivel.js';
import {updateRipples,spawnRipple} from './ripples.js';
import './input.js';
import {cuadroListo,cubierto} from '../carga.js';
import {pollPad} from './ctlui.js';
import {pulse,rewardTick} from './rewards.js';
import {calendarioTick} from './calendario.js';
import {updateHud,toast,savePos} from './hud.js';
import {proaDorada} from '../lightmsg.js';
import {updateLanterns,collectLanterns,mkLantern,updateDayLamp} from './lanterns.js';
import {weather,W,ALTO} from './weather.js';
import {stepPlayer} from './player.js';
import {initPad,addPadTexts} from '../steerpad.js';
import {skipCine} from './state.js';
import {LM,lmFound,lmMade} from './lm-data.js';
import {calienta} from '../calienta.js';
import {avanza} from '../traza.js';
import {farolesCerca,MOJ} from '../relieve.js';
import {aoRio,aoOpc} from '../oclusion.js';
import {NV} from '../niebla.js';
import {SONDA,sondaPaso,sondaMide} from './sonda.js';
import {medir,medirStep,quita,medirAntes,medirDespues,medirInicio,sinReflejo} from './medir.js';
import './lm-parts.js';
import './lm-build.js';
import {cineStep} from './cine.js';
import {updateCamera,setCam} from './camera.js';
import {updateLandmarks,lugaresEspejo} from './landmarks.js';
import {buildFoam,foamMat,foam} from './shore.js';
import {updateCritters,updateFish,updateFauna,fish,wbirds} from './fauna.js';
import {updateOrilla,updateRocks,updateFarBoats,updateMassifs,massMistMat,rockAt,RCELL,farBoats} from './scenery.js';
import {nuevoCuadro,TZ} from '../traza.js';
import {sumergido} from '../sumergido.js';
import {olasPaso} from '../olas.js';
import {tonoPaso} from '../tono.js';
import {ondasPaso,ondasFin} from '../ondas.js';
import {updatePetals,updateFW,updateAur,RACHA} from './moments.js';
import {tramoPaso,avisoRemo,tramoListo} from './tramo.js';
import {installDebug} from './debug.js';
import {walkStep} from './walk.js';
import {ordena} from './orden.js';
import {visitStep,enCuarto} from './visit.js';
import {CERR,cerradoPaso,siempre} from './cerrado.js';
import {ceremonyStep} from './ceremony.js';
const _pr=[];let _prS=1e9;
const tierraEn=(x,z)=>{const s=-z;if(Math.abs(x-cx(s))-hw(s)>-1.3)return true;if(Math.abs(s-_prS)>12){_prS=s;_pr.length=0;const c=Math.round(s/RCELL);for(let k=c-2;k<=c+2;k++){const o=rockAt(k);if(o)_pr.push([o.x,o.z,(o.r*.95)**2])}}
  for(const [a,b,r] of _pr)if((x-a)*(x-a)+(z-b)*(z-b)<r)return true;return false};
let last=performance.now();
/* cada cuántos fotogramas se rehace el espejo: lejos de la orilla el agua ocupa poco y cambia despacio */
const cadencia=(q,pz)=>{const d=pz?0:Math.abs(cam.position.x-cx(-cam.position.z))-hw(-cam.position.z);return(q===2?3:4)+(det()<.6?1:0)+(d>9?3:d>3?1:0)};
/* ¿se ve algo de agua? Estanque: su esfera. Río: puntos de la lámina, apretados cerca y espaciados lejos, con un 15 % de margen fuera de pantalla.
   (Esferas no sirven: parado en la orilla y de espaldas, la más cercana envuelve la cámara) */
const _vf=new THREE.Frustum(),_vm=new THREE.Matrix4(),_ve=new THREE.Sphere(),LEJ_A=[0,1.5,3,5,8,12,17,24,34,48,66,90,120,140];
function hayAgua(pz,y){cam.updateMatrixWorld();const e=_vm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
  if(pz)return _vf.setFromProjectionMatrix(_vm).intersectsSphere(_ve.set(_pv.set(pz[0],y,pz[1]),pz[2]+1));
  const s0=-cam.position.z;for(const d of LEJ_A)for(let g=-1;g<2;g+=2){const s=s0+d*g,h=hw(s)+.5,c=cx(s);for(let u=-1;u<=1;u+=.125){const x=c+u*h,z=-s,w=e[3]*x+e[11]*z+e[15];if(w<=.1)continue;
    if(Math.abs(e[0]*x+e[8]*z+e[12])<w*1.15&&Math.abs(e[1]*x+e[9]*z+e[13])<w*1.15)return true}}
  return false}
const enEspejo=si=>{plantasEspejo(si);lugaresEspejo(si)};
function* lejanos(){yield* lmMade.values();for(const b of farBoats.values())yield b&&b.isObject3D?b:null}
const velo=addVignette(scene);addPaper();siempre(velo);cam.layers.enable(1);const _pv=new THREE.Vector3();let botF=false;
/* lo que no va en el espejo del agua */
[sky,sunS,moonS,stars,water,boat,padM,lotM,foam].forEach(sinEspejo);
/* siluetas para el mapa de sombras: mismas proporciones que cada árbol, con muy pocos triángulos */
iniciaSombras(R,dir);
{const ico=(r,x,y,z,sy=1)=>new THREE.IcosahedronGeometry(r,0).scale(1,sy,1).translate(x,y,z),cil=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,4,1,true).toNonIndexed().translate(0,h/2,0),cono=(r,h,y)=>new THREE.ConeGeometry(r,h,6).toNonIndexed().translate(0,y+h/2,0),J=a=>mergeGeometries(a);
 const de=m=>()=>completa(m);
 silueta(scene,J([cil(.2,.25,1.2),cono(2,3.4,.7),cono(1.35,4.2,2.9)]),700,de(pineM),70);
 silueta(scene,J([ico(2.1,.1,4.5,0),ico(1.4,1.2,4.8,.4),ico(1.4,-1.1,4.8,-.4)]),700,de(crownM),70);
 silueta(scene,cil(.2,.3,4),700,de(trunkM),70);
 for(const q of sakM)silueta(scene,J([cil(.16,.3,3.2),ico(1.7,0,4.7,0,.62),ico(1.4,1.7,4.1,.6,.62),ico(1.4,-1.5,4.1,-.8,.62),ico(1.2,.3,4.2,1.8,.62)]),300,de(q),70);
 silueta(scene,J([cil(.16,.26,4),ico(2.7,0,4.3,0,.3),ico(1.9,1.6,3.7,.6,.3),ico(1.7,-1.5,3.3,-.8,.3)]),300,de(umbM),70);
 silueta(scene,new THREE.OctahedronGeometry(.95).translate(0,.3,0),500,de(bushM),45);
 silueta(scene,cil(.17,.17,1),900,de(bambM),45);
 silueta(scene,new THREE.OctahedronGeometry(.8).scale(1,.6,1),900,de(bleafM),45)}
marcaBote(lanchero,2);{const q=lanchero.parent;q.remove(lanchero);marcaBote(q,1);q.add(lanchero)}uneCanoa();
/* lo que flota cerca también recibe la sombra de los árboles */
for(const o of [...farBoats,...fish,...wbirds])o.traverse(m=>{if(m.isMesh&&m.material.isMeshToonMaterial&&!m.material.transparent)m.receiveShadow=true});
if(medir)window.__medCam=(e,l)=>{cam.position.copy(e);cam.lookAt(l);cam.updateMatrixWorld()};
/* plantas que no se ven al empezar (el bambú, el follaje lejano): sus programas y mallas se preparan en los primeros segundos y no cuando asoman */
let previa=(function*(){const L=[bambM,bleafM,reedM,umbM,bushM,pineM,crownM,trunkM,...sakM,...LEJ.values(),...LEJ2.values()];for(const m of L)if(!m.instanceColor&&(m===bambM||m===bleafM))m.setColorAt(0,new THREE.Color(1,1,1));yield* calienta({updateMatrixWorld(){},traverse:f=>L.forEach(f)},{});if(!/[?&]medir=/.test(location.search))yield* tramoListo({});yield* calienta(boat,{})})();   /* la canoa y el lanchero vistos desde fuera se estrenan en la primera escena de cámara */
/* ---------- bucle ---------- */
function frame(now,manual){
  if(!manual)requestAnimationFrame(frame);
  if(PZ.on&&!manual){last=now;return}
  if(!manual&&X.salta(now-last))return;
  nuevoCuadro(cubierto()?45:S.started&&!S.visit?2.5:4);ticArticula(cam.position);if(medir)medirInicio();if(SONDA&&!manual)sondaPaso(Math.max(0,(now-last)/1000));
  const dt=Math.max(0,Math.min(.05,(now-last)/1000));X.tick(Math.max(0,(now-last)/1000));if(medir&&!manual)medirStep(Math.max(0,(now-last)/1000));last=now;P.t+=dt;pollPad(dt);
  const s=-P.pz;
  stepPlayer(dt,s);
  // canoa, pétalos, remos, personaje y cámara
  const bob=placeBoat();
  if(!S.visit){tramoPaso(dt);avisoRemo(dt)}updatePetals(dt);
  updatePaddles();
  updateCharacter(dt);
  updateCamera(dt,bob);
  cineStep(dt);walkStep(dt);visitStep(dt);ceremonyStep(dt);if(window.__fc)window.__fc();
  cerradoPaso(window.__sinCerr||X.photo?null:window.__cuarto||enCuarto());const cr=CERR.on;   /* cuarto sin vista afuera: nada del paisaje se dibuja ni se prepara */
  // mundo
  if(S.started&&!X.photo)S.tod=(S.tod+dt/900)%1;
  applyEnv(P.px,P.pz);weather(dt,s);
  ensureTerrain(P.px,P.pz+(ALTO.k>.5?84:0),buildFoam);
  swayU.value=P.t;windTick(dt,((window.UX&&UX.calm&&UX.calm())?.35:1)*(1+.7*(W.rain||0)+.9*RACHA.k));water.position.set(cam.position.x,0,cam.position.z);olasPaso(P.t,-cam.position.z,cx,hw,((window.UX&&UX.calm&&UX.calm())?.45:1)*(W.snow?.7:1+.35*(W.rain||0)));water.material.uniforms.t.value=P.t;
  const night=env.night;
  rewardTick(dt);calendarioTick();const pk=1+.7*Math.min(1,pulse.t/2);bowLight.intensity=S.glowK*3.2*pk;if(!window.__bd&&proaDorada()){window.__bd=1;bowLight.color.set(0xffd27a)}blGlow.material.opacity=Math.min(1,(.3+.35*S.glowK)*pk);
  bl.material.color.set(0xffe2a8);
  updateRocks(dt,P.dist||s);updateOrilla(P.dist||s);updateFarBoats(dt,P.dist||s);updateMassifs(P.dist||s);massMistMat.color.copy(scene.fog.color).multiplyScalar(1.05);updateCritters(dt,P.dist||s);updateFish(dt,P.dist||s);updateFauna(dt,P.dist||s);foamMat.opacity=.55+.15*Math.sin(P.t*.8);foam.position.y=Math.sin(P.t*.9)*.01;
  updateLanterns(P.t,P.dist||s);updateLandmarks(P.dist||s);
  if(previa&&S.started&&avanza(previa,'plantas nuevas').done)previa=null;
  collectLanterns();updateDayLamp(P.t,P.dist||s);
  updateRipples(dt);
  /* ondas: la rejilla va delante de la canoa, o donde esté la cámara al bajar a tierra; las orillas y las piedras las devuelven */
  if(cr);else if((X.fx&&X.fx()===0)||(cam.position.y>16))ondasFin();
  else{const lejos=Math.hypot(cam.position.x-P.px,cam.position.z-P.pz)>14,fx=lejos?cam.position.x:P.px,fz=lejos?cam.position.z:P.pz,yaw=lejos?0:P.psi,hx=fx+Math.sin(yaw)*2.5,hz=fz-Math.cos(yaw)*2.5;
    if(!medir||!quita('ondas3'))ondasPaso(dt,hx,hz,lejos||!S.started?null:{x:P.px,z:P.pz,psi:P.psi,v:P.v},(window.UX&&UX.calm&&UX.calm())?.35:.78,tierraEn)}
  updateFW(dt,night);updateAur(night);
  updateFireflies(night);
  A.update(P.v+Math.abs(P.steer)*1.5,night,P.t);
  updateHud(dt,s);
  {const q=X.fx&&X.fx()<2?1:0,r=Math.min(1,dt*1.2);NV.B.value.w+=(q-NV.B.value.w)*r;if(Math.abs(q-NV.B.value.w)<.005)NV.B.value.w=q;MOJ.value.w=NV.B.value.w;aoOpc.on=!X.fx||X.fx()>0}
  aoRio(dt,lmMade.values(),cam);
  farolesCerca(dt,lmMade.values(),cam,Math.max(S.indoor?.8:0,(S.glowK-.3)*1.4));   /* bajo techo, el fuego y las lámparas alumbran también de día */
  X.camAdjust();X.update(dt,P.dist||s);
  ordena();
  cam.updateMatrixWorld();if(!cr)cullInstances(cam,scene.fog.far);
  /* fuerza de la sombra: nace y se apaga con la altura del sol o la luna; llovizna y bruma la diluyen; en calidad baja se quita */
  if(!cr){const e=Math.abs(Math.sin(Math.PI*2*(S.tod-.12)));sombrasPaso(R,cam,X.low&&X.low()?0:.92*sm(.07,.24,e)*(1-.7*(W.rain||0))*(1-.3*(W.fog||0)))}
  boteSombra(boat,SU.sunI.value>.05?SU.sunDir.value:SU.moonDir.value,Math.min(1,SHU.shK.value*1.25),lanchero.visible);
  water.visible=!!SHU.shMap.value||!!manual;
  /* la canoa propia se refleja vista desde fuera (3ª persona o en tierra); en 1ª persona su casco taparía el espejo */
  {const f=Math.hypot(cam.position.x-P.px,cam.position.z-P.pz)>3;if(f!==botF){botF=f;boat.traverse(o=>{if(!o.isLight){if(f)o.layers.enable(0);else o.layers.set(1)}})}}
  /* reflejo planar: el estanque más próximo si se está a su lado; si no, el río. En interiores no hace falta */
  tonoPaso(dt,{noche:env.night,niebla:W.fog||0,bajo:Math.max(0,1-Math.abs(Math.sin(Math.PI*2*(S.tod-.12)))*2.2)},!/[?&]sintono/.test(location.search)&&!window.__sinTono);
  velo.visible=!X.photo;AT.value=P.t;aguaNiebla(scene.fog);
  if(!cr)causticas(dt,SU.sunI.value>.05?SU.sunDir.value:SU.moonDir.value,SU.sunI.value,SU.moonI.value,Math.min(1,(W.rain||0)+.5*(W.fog||0)),X.fx&&X.fx()<1?0:1,window.UX&&UX.calm&&UX.calm());
  if(medir)medirAntes();
  if(!cr&&(!manual||window.__rfTest)){let y=0,dm=17,pz=null;for(const [,g] of lmMade){const A=g.userData.plano;if(!A||g.userData.job)continue;for(const m of A){m.getWorldPosition(_pv);const d=Math.hypot(_pv.x-cam.position.x,_pv.z-cam.position.z);if(d<dm&&cam.position.y>_pv.y&&cam.position.y-_pv.y<9){dm=d;y=_pv.y;pz=[_pv.x,_pv.z,Math.max(m.scale.x,m.scale.z)]}}}
    if(pz)causeEstanque(pz[0],pz[1],pz[2],y);else causeRio(-cam.position.z,cx,hw,0);
    espejoAlaVista(hayAgua(pz,y));
    const q=X.fx?X.fx():2;espejo(R,scene,cam,dt,q===0||window.__sinRf||(medir&&sinReflejo())||!SHU.shMap.value?null:y,cadencia(q,pz),dir,det()<.8?95:130,lejanos(),enEspejo)}
  if(!cr&&(!manual||window.__rfTest)&&SHU.shMap.value)sumergido(R,scene,cam,dt,(!X.fx||X.fx()>0)&&!window.__sinRfr,dir);
  if(!manual){X.render();cuadroListo();X.valla();sombrasListas();if(medir)medirDespues();if(SONDA)sondaMide(()=>sumergido(R,scene,cam,0,true,dir),()=>espejo(R,scene,cam,0,0,1,dir,130,lejanos(),enEspejo))}
}
/* ---------- enlace con los extras (calidad, modo foto, diario con fotos, ajustes) ---------- */
const X=initExtras({R,scene,cam,canvas,el,toast,P,LM,lmFound,lmPos,LMS,mkLantern,cx,hw,lmType,A,hash,spawnRipple,SEAS,seasonIdx,
  started:()=>S.started,getTod:()=>S.tod,setTod:v=>{S.tod=v},todName,getCount:()=>S.count,setCount:v=>{S.count=v;try{localStorage.setItem('rio3d-lant',String(v))}catch(e){}el('n').textContent=v},
  glowK:()=>S.glowK,restart:()=>{S.cine=null;S.cineW=0;try{localStorage.removeItem('rio3d-pos')}catch(e){}goAt(0);P.v=2.6;P.dist=0;P.pitch=0;S.savedS=0;toast('De vuelta al inicio del río')},setCam,getCam:()=>S.camMode,savePos,nearLM:ps=>{const k=Math.round((ps-240)/LMS);for(const kk of[k,k-1,k+1])if(Math.abs(lmPos(kk)-ps)<130&&kk>=0)return LM[lmType(kk)];return ''}});
S.X=X;
el('n').textContent=S.count;
PZ.ctx=()=>A.ctx;PZ.started=()=>S.started;
requestAnimationFrame(frame);
{const capEl=el('cap');let capT=0;
  const subsOn=()=>{try{return localStorage.getItem('rio3d-subs')==='1'}catch(e){return false}};
  A.onCap=k=>{if(!subsOn()||!capEl)return;capEl.textContent='['+tr(k)+']';capEl.style.opacity=1;clearTimeout(capT);capT=setTimeout(()=>capEl.style.opacity=0,2600)};
  try{const h=localStorage.getItem('rio3d-hand');if(h==='r'||h==='l')document.body.classList.add('hand-'+h)}catch(e){}
  initI18n()}
/* simulación por pasos para las pruebas */
const sim=(n,dt,fn)=>{window.__lastT=window.__lastT||last;for(let i=0;i<n;i++){window.__lastT+=dt*1000;if(fn)fn(i);frame(window.__lastT,true)}last=window.__lastT};
installDebug(sim);
initPad({set:(n,v)=>{if(n==='p')P.key.up=v;else P.key[n]=v},started:()=>S.started&&!S.X.photo,paddle:true,steerPaddles:true,onPress:skipCine});
try{addPadTexts(window.UX)}catch(e){}
