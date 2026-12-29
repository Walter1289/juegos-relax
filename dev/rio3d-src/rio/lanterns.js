/* Linternas flotantes: colocación a lo largo del río, brillo, recogida y contador. */
import {A} from '../audio-rio.js';
import * as THREE from 'three';
import {olaY} from '../olas.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash,el} from './util.js';
import {S,P} from './state.js';
import {hw,cx} from './world.js';
import {spr,glowTex,scene} from './core.js';
import {spawnRipple} from './ripples.js';
import {toast} from './hud.js';
import {dayPending,dayTake,dayRand} from '../daylamp.js';
import {camino,UMBRAL,iman,acto,ofrendas,PALABRAS} from '../lightmsg.js';
import {lang} from '../i18n.js';
import {reward} from './rewards.js';
import {glowEvento} from './calendario.js';
/* ---------- linternas flotantes ---------- */
const LSP=38;const lanterns=new Map(),pool=[];let collected=new Set();try{JSON.parse(localStorage.getItem('rio3d-coll')||'[]').forEach(i=>collected.add(i))}catch(e){}try{S.count=+localStorage.getItem('rio3d-lant')||0}catch(e){}
/* Las linternas dibujan un camino suave de lado a lado (una S larga, ~360 m por onda): seguirlas es dejarse llevar por la mejor línea del río,
   sin giros bruscos. Cada una se desvía solo un poco de esa línea. */
export const lanternPos=k=>{const s=70+k*LSP+hash(k,1)*8,h=hw(s),e=h*(.34*Math.sin(s*.0175+1.1)+.1*Math.sin(s*.0071))+(hash(k,2)-.5)*.1*h;return[cx(s)+e,-s]};
export function mkLantern(){
  const g=new THREE.Group();
  /* tōrō nagashi: farol cuadrado de papel (36 cm) con armazón de madera sobre una balsita; el armazón va fusionado en una sola malla */
  const body=new THREE.Mesh(new THREE.BoxGeometry(.34,.42,.34),new THREE.MeshBasicMaterial({color:0xffd9a0}));body.position.y=.31;
  const fr=[new THREE.BoxGeometry(.52,.05,.52).translate(0,.065,0),new THREE.BoxGeometry(.4,.035,.4).translate(0,.54,0)];
  [-1,1].forEach(a=>[-1,1].forEach(b=>fr.push(new THREE.BoxGeometry(.03,.46,.03).translate(a*.175,.31,b*.175))));
  const cap=new THREE.Mesh(mergeGeometries(fr),new THREE.MeshBasicMaterial({color:0x8a5a48})),base=new THREE.Object3D();
  const glow=spr(0xffc77a,3.2);glow.position.y=.45;glow.material.depthTest=false;glow.renderOrder=5;
  const refl=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xffc77a,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}));
  refl.layers.set(1);refl.scale.set(5,1,5);refl.position.y=.04;
  g.add(body,cap,base,glow,refl);g.userData={glow,refl,body,cap};return g;
}
let hint0=false;
export function updateLanterns(t,ps){
  if(!hint0&&S.started&&S.count===0&&t>40){hint0=true;toast(({es:'Pasa cerca de una linterna del agua para recogerla: cada una guarda un poco de luz',en:'Pass close to a lantern on the water to collect it: each one holds a little light',ja:'水面のランタンに近づくと集められます。ひとつひとつが小さな灯を宿しています'}[lang()])||'')}
  const k0=Math.max(0,Math.floor((ps-120)/LSP)),k1=Math.floor((ps+320)/LSP);
  for(const [k,o] of lanterns)if(k<k0||k>k1){scene.remove(o);pool.push(o);lanterns.delete(k)}
  for(let k=k0;k<=k1;k++){
    if(collected.has(k)||lanterns.has(k))continue;
    const o=pool.pop()||mkLantern();o.userData.fade=1;o.scale.setScalar(1);scene.add(o);lanterns.set(k,o);
  }
  /* primer minuto: quien aún no ha recogido ninguna ve la más cercana más grande y dorada, para entender sin texto qué hacer */
  let gk=-1;if(collected.size===0&&S.count===0){for(const [k] of lanterns)if(lanternPos(k)[1]<-ps+4&&(gk<0||k<gk))gk=k}
  for(const [k,o] of lanterns){
    const [x,z]=lanternPos(k);{const u=o.userData,v=Math.abs(z-P.pz)<scene.fog.far;u.body.visible=u.cap.visible=u.refl.visible=v}   /* tras la niebla solo queda su luz */
    o.position.set(x,Math.sin(t*1.1+k)*.025+olaY(x,z)+.03,z);o.rotation.z=Math.sin(t*.8+k*2)*.08;
    {const g=o.userData.glow,on=k===gk;if(g.userData.gd!==on){g.userData.gd=on;g.scale.set(on?6:3.2*glowEvento,on?6:3.2*glowEvento,1);g.material.color.set(on?0xffd27a:0xffc77a)}}
    o.userData.glow.material.opacity=(.5+.25*S.glowK)*(.8+.2*Math.sin(t*3+k));o.userData.refl.material.opacity=(.25+.3*S.glowK)*(.85+.15*Math.sin(t*2+k));
    if(o.userData.collecting){o.userData.fade-=.016;o.scale.setScalar(1+(1-o.userData.fade)*.6);o.userData.glow.material.opacity*=Math.max(0,o.userData.fade);o.userData.refl.material.opacity*=Math.max(0,o.userData.fade);
      if(o.userData.fade<=0){scene.remove(o);lanterns.delete(k);pool.push(o);o.userData.collecting=false}}
  }
}

/* recoge las linternas cercanas (antes dentro del bucle de fotogramas) */
const reenc=v=>{try{if(v){localStorage.setItem('rio3d-reenc','1');return 1}return localStorage.getItem('rio3d-reenc')==='1'}catch(e){return false}};
export function collectLanterns(){
  for(const [k,o] of lanterns){if(o.userData.collecting)continue;const [x,z]=lanternPos(k);const dx=x-P.px,dz=z-P.pz;
    if(dx*dx+dz*dz<iman()){collected.add(k);S.count++;try{localStorage.setItem('rio3d-lant',String(S.count));localStorage.setItem('rio3d-coll',JSON.stringify([...collected]))}catch(e){}o.userData.collecting=true;
      const ang=Math.atan2(dx,-dz)-P.psi;A.lantern(Math.sin(ang));spawnRipple(x,z);el('n').textContent=S.count;
      if(S.count===5&&acto()===3&&!reenc()){reenc(1);const w=(ofrendas().find(x=>x[0]===1)||[])[1],W=w&&PALABRAS[w];
        reward({pulse:6,audio:true,n:3,msg:W?{es:'Reconoces esta luz: es la de «'+W.es+'», la que dejaste al salir',en:'You know this light: the one of “'+W.en+'” you left when you set out',ja:'この灯に見覚えがあります。歩き出すときに置いた「'+W.ja+'」の灯です'}:{es:'Reconoces esta luz: es de las primeras que soltaste',en:'You know this light: one of the first you let go',ja:'この灯に見覚えがあります。最初のころに流した灯です'}})}
      else if(S.count===UMBRAL&&!camino()){toast(({es:'Llevas 33 luces, como los 33 templos de Kannon. Cierra tu vuelta en el templo de la campana',en:'You carry 33 lights, like the 33 temples of Kannon. Close your lap at the bell temple',ja:'33の灯を携えました。観音霊場三十三所のように。鐘の寺で一周を締めくくりましょう'}[lang()])||'')}
      else if(S.count===1)toast('Cada linterna es una nota. Déjate guiar por ellas: marcan el camino más suave del río.')
      else if(S.count===11)reward({pulse:8,audio:true,n:1,msg:{es:'11 luces: tu proa respira con más fuerza',en:'11 lights: your bow glows a little stronger',ja:'11の灯。舳先の灯が少し強くなりました'}})
      else if(S.count===22)reward({pulse:8,audio:true,n:2,msg:{es:'22 luces: ya casi llevas las que el templo espera',en:'22 lights: you almost carry what the temple awaits',ja:'22の灯。寺が待つ数にあと少しです'}})
      else if(S.count===3)toast(({es:'Las linternas guardan luz. Reúnelas: quizá tengan un destino',en:'Lanterns hold light. Gather them: perhaps they have a destination',ja:'ランタンは灯を宿します。集めてみましょう。行き先があるかもしれません'}[lang()])||'')}}
}

/* Farolillo del día: uno dorado y más grande, una vez por día real (aparece delante de ti al empezar) */
let dl,dlPos=null;export const dayLampAt=()=>dlPos;
export function updateDayLamp(t,ps){
  if(dl===undefined||!dl&&dlPos===null&&!updateDayLamp.init){updateDayLamp.init=1;if(dayPending()){const s=ps+55+dayRand(1)*55;dlPos=[cx(s)+(dayRand(2)*2-1)*.25*hw(s),-s];dl=mkLantern();dl.scale.setScalar(1.7);dl.userData.glow.material.color.set(0xffd27a);scene.add(dl)}else dl=null}
  if(!dl)return;const [x,z]=dlPos;dl.position.set(x,Math.sin(t*1.1)*.06,z);dl.rotation.z=Math.sin(t*.8)*.08;
  const u=dl.userData;if(dl.userData.fade===undefined){u.glow.material.opacity=.75+.2*Math.sin(t*2.2);u.refl.material.opacity=.5+.15*Math.sin(t*2)}
  if(u.taken){u.fade-=.012;dl.scale.setScalar(1.7+(1-u.fade)*.9);u.glow.material.opacity*=Math.max(0,u.fade);u.refl.material.opacity*=Math.max(0,u.fade);if(u.fade<=0){scene.remove(dl);dl=null;dlPos=null}return}
  const dx=x-P.px,dz=z-P.pz;if(dx*dx+dz*dz<26&&dayTake()){u.taken=1;u.fade=1;const ang=Math.atan2(dx,-dz)-P.psi;A.lantern(Math.sin(ang));spawnRipple(x,z)}
}
