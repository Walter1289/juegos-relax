import {DET} from './nivel.js';
import * as THREE from 'three';
import {openAlbum} from './album.js';
import {openSellos,sellosCount} from './sellos.js';
import {padOn,setPad} from './steerpad.js';
import {tr,lang,setLang} from './i18n.js';

/* Extras de Río 3D: calidad adaptativa, modo foto, diario con fotos propias,
   linternas que se sueltan y ajustes. Se mantiene aparte de main.js para no inflarlo. */
export function initExtras(C){
  const {R,scene,cam,canvas,el,toast,P,LM,lmFound,lmPos,LMS,mkLantern,cx,hw,A,SEAS,seasonIdx}=C;
  const X={photo:false,want:null};if(window.__r3d)window.__r3d.X=X;else window.__xDep=X;
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
  const SE=SEAS[seasonIdx()];

  /* ---------- estilos ---------- */
  const st=document.createElement('style');
  st.textContent=`
  .xp{position:fixed;z-index:9;background:var(--panel);border:1px solid var(--line);color:var(--ink);font:500 .85rem system-ui,sans-serif}
  .xm{inset:0;display:grid;place-items:center;background:rgba(220,207,177,.62);padding:16px;border:0;border-radius:0}
  .xm>div{width:min(640px,100%);max-height:88vh;overflow:auto;background:rgba(230,218,191,.97);border:1px solid var(--line);border-radius:18px;padding:16px 18px}
  .xm h2{margin:0 0 10px;font:700 1.25rem 'Hiragino Mincho ProN','Iowan Old Style','Palatino Linotype',Georgia,serif;letter-spacing:.02em}   .xm .row>button{background:rgba(42,35,28,.08);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 14px;font:600 .85rem system-ui,sans-serif;cursor:pointer;min-height:36px}
  .xm .row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:10px 0}
  .xm select,.xm button.q{background:rgba(42,35,28,.08);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:600 .85rem system-ui,sans-serif}
  .xm .close{position:sticky;top:0;float:right;background:transparent;border:1px solid var(--line);color:var(--ink);border-radius:99px;padding:5px 12px;cursor:pointer}
  .xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
  .xcard{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:rgba(42,35,28,.04)}
  .xcard .im{aspect-ratio:16/10;background:#3a3d70 center/cover;display:grid;place-items:center;font-size:2rem;color:#7d82b8}
  .xcard .tx{padding:7px 9px;font-size:.78rem;line-height:1.35;color:var(--muted)}
  .xcard b{display:block;color:var(--ink);font-size:.85rem}
  .xcard.no{opacity:.55}
  #lantB{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:6;background:var(--panel);border:1px solid var(--lamp);color:var(--lamp);border-radius:99px;padding:9px 16px;font:700 .85rem system-ui,sans-serif;cursor:pointer}
  #xph{background:rgba(230,218,191,.55);left:0;right:0;bottom:0;padding:10px max(12px,env(safe-area-inset-right)) calc(12px + env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));border-radius:18px 18px 0 0;display:flex;flex-direction:column;gap:9px;align-items:center}
  #xph .fr{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}
  #xph .chip2{padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:rgba(42,35,28,.06);color:var(--muted);font:600 .8rem system-ui,sans-serif;cursor:pointer}
  #xph .chip2.on{color:#f6efe1;background:var(--lamp);border-color:var(--lamp)}
  #xph label{display:flex;gap:8px;align-items:center;font-size:.78rem;color:var(--muted)}
  #xph input[type=range]{width:min(34vw,200px);accent-color:#a8382f}
  #xshut{width:64px;height:64px;border-radius:50%;border:4px solid #fff;background:rgba(255,255,255,.28);cursor:pointer;flex:none}
  #xshut:active{background:#fff}
  #xclose{position:fixed;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));z-index:9;background:var(--panel);border:1px solid var(--line);color:var(--ink);border-radius:99px;padding:8px 16px;font:700 .85rem system-ui,sans-serif;cursor:pointer}
  #xflash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:12;transition:opacity .45s}
  body.photo canvas{cursor:grab}
  `;
  document.head.appendChild(st);

  /* ---------- 1. calidad adaptativa ---------- */
  const dpr=Math.min(devicePixelRatio||1,2),LV=[.85,1,1.25,1.5,1.75,2];
  /* Meta: 30 cuadros parejos con el paisaje completo, no 60 a costa de quitar sombras y reflejos.
     Escalera de mejor a peor: primero cede solo nitidez, hasta 1×; luego el brillo fino y la niebla cercana (1). Sombras, reflejo, refracción y transparencia del agua no se quitan nunca:
     el efecto 0 queda solo para pruebas. */
  /* cada peldaño: [nitidez, efectos, detalle por distancia (nivel.js)]. Entre 1,5× y 1,25× se acercan las versiones ligeras: ahorra geometría, que en una
     tableta es la mitad del tiempo, y se nota menos que perder píxeles */
  const ESCA=[];for(const [r,k] of[[2,1],[1.75,1],[1.5,1],[1.5,.7],[1.25,.7]])if(r<=dpr+.001)ESCA.push([r,2,k]);if(!ESCA.length)ESCA.push([Math.min(1.1,dpr),2,1],[Math.min(1.1,dpr),2,.6]);else ESCA.push([1.25,1,.6],[1.1,1,.5]);ESCA.push([1,1,.5],[.85,1,.5],[.72,1,.5]);
  let qmode=ls.get('rio3d-q','auto'),paso=0,techo=0,ema=1/60,tAcc=0,cool=5,good=0,bad=0,subio=-1e9,curRatio=0,quieto=0;
  /* punto de partida: una tableta tiene unas tres veces los píxeles de un teléfono, así que se empieza por cantidad de píxeles y no por densidad.
     Lo que cada equipo aguantó la última vez se recuerda (por tamaño de pantalla) para no empezar siempre lento */
  const pant=[innerWidth,innerHeight].sort((a,b)=>a-b).join('x');
  while(paso<ESCA.length-1&&ESCA[paso+1][1]===2&&(ESCA[paso][0]>1.75||innerWidth*innerHeight*ESCA[paso][0]**2>1.5e6))paso++;
  try{const g=JSON.parse(ls.get('rio3d-auto33','null'));if(g&&g.p===pant&&g.i>=0&&g.i<ESCA.length)paso=g.i}catch(e){}
  const recuerda=()=>{ls.set('rio3d-auto33',JSON.stringify({p:pant,i:paso}))};
  const TACTIL=matchMedia('(hover:none) and (pointer:coarse)').matches;   /* el tope de «Alta» es para tabletas y teléfonos: una computadora la recibe entera */
  /* en tableta y teléfono «Alta» puede ceder dos pasos si no llega a 30 cuadros: nitidez ×.83 y luego el brillo fino. No vuelve a subir sola hasta cambiar la calidad o recargar */
  let cede=0,cedeA=0,eraD=false;/* X.denso (landmarks.js): cerca del templo, el lugar más pesado, la nitidez baja un paso antes de llegar y se recupera al salir */const hiT=()=>TACTIL&&qmode==='hi'?cede:0;
  const FIX={hi:2,mid:1.25,lo:.85},FXF={hi:2,mid:1,lo:1};
  X.fx=()=>X.photo?2:window.__fxM!=null?window.__fxM:qmode==='auto'?ESCA[paso][1]:hiT()>1?1:FXF[qmode]!=null?FXF[qmode]:2;
  X.low=()=>X.fx()===0;
  const ratioFor=()=>X.photo?Math.min(dpr,1.75):qmode==='auto'?ESCA[paso][0]:Math.min(FIX[qmode]||1,dpr,TACTIL?Math.max(1,Math.sqrt(1.9e6/(innerWidth*innerHeight))):2)*(hiT()||TACTIL&&qmode==='hi'&&X.denso?.83:1);
  const DETF={hi:1,mid:.7,lo:.5};X.det=()=>X.photo?1:qmode==='auto'?ESCA[paso][2]:DETF[qmode]||1;X.peldano=()=>qmode==='auto'?paso+1+' de '+ESCA.length+' ('+ESCA[paso][0]+'×, detalle '+ESCA[paso][2]+')':'fijo '+qmode+(hiT()?' (cedió '+cede+')':'');
  function applyRatio(){DET.k=X.det();const r=ratioFor();if(Math.abs(r-curRatio)>.01){curRatio=r;R.setPixelRatio(r);R.setSize(innerWidth,innerHeight,false);rtSize()}}
  /* Ritmo: un equipo que tarda entre 17 y 33 ms alterna cuadros de 16 y de 33 y se siente a tirones; se fija en uno de cada dos.
     En ese modo, la vuelta que se salta sirve para mirar si la GPU ya había terminado: si casi siempre es así, sobra tiempo. */
  let cu=0,la=0,espera=10,solto=-1e9,fijo=false,cerca=null,nV=0,nL=0;const gl2=R.getContext(),medible=!/[?&]medir=/.test(location.search);
  X.salta=ms=>{if(!fijo||X.photo||ms>=28)return false;if(cerca){nV++;const st=gl2.getSyncParameter(cerca,gl2.SYNC_STATUS);if(st===gl2.SIGNALED)nL++;gl2.deleteSync(cerca);cerca=null}return true};
  X.valla=()=>{if(!fijo||!gl2.fenceSync)return;if(cerca)gl2.deleteSync(cerca);cerca=gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE,0);gl2.flush()};
  const mueve=n=>{const v=Math.max(techo,Math.min(ESCA.length-1,paso+n));if(v===paso)return false;paso=v;quieto=bad=good=0;nV=nL=0;applyRatio();return true};
  let tTecho=0;
  X.tick=function(d){if(/[?&]medir=4/.test(location.search))return;
    if(document.hidden||!C.started()||X.photo)return;
    d=Math.min(d,.1);ema+=(d-ema)*.05;tAcc+=d;cu++;if(d>.024)la++;if(tAcc<1)return;const tr=la/cu;la=cu=0;const t=tAcc;tAcc=0;
    /* con la calidad fijada a mano la nitidez no se toca, pero el ritmo parejo de 30 sí: es lo que quita los tirones */
    if(qmode!=='auto'){if(!!X.denso!==eraD){eraD=!!X.denso;if(eraD)cedeA=cede;else if(cede>cedeA)cede=cedeA;bad=0;cool=3}applyRatio();if(cool>0){cool--;return}if(TACTIL&&qmode==='hi'&&cede<2){if(ema>.0355){if(++bad>=4){bad=0;cede++;cool=8;ema=.033;applyRatio();return}}else bad=0}if(!fijo){if(medible&&(ema>.0195||tr>.08)){fijo=true;good=0;nV=nL=0;espera=performance.now()-solto<90000?Math.min(240,espera*4):30}}else{good=nV>=20&&nL/nV>.93?good+1:0;nV=nL=0;if(good>=espera){fijo=false;good=0;solto=performance.now()}}return}
    if(cool>0){cool--;if(!curRatio)applyRatio();return}
    if(techo&&(tTecho-=t)<=0)techo=0;
    const holg=fijo?nV>=20&&nL/nV>.93:ema<.0185;nV=nL=0;
    if(ema>.0355){bad++;good=0}else if(holg){good++;bad=0}else{bad=0;good=Math.max(0,good-1)}
    if(bad>=2){/* si lo que acaba de subir no cabe, no se intenta otra vez en un buen rato */if(performance.now()-subio<25000){techo=Math.min(ESCA.length-1,paso+1);tTecho=180}
      if(!mueve(ema>.048?2:1))bad=0;cool=3;ema=Math.min(ema,.034);return}
    if(!bad&&++quieto===20)recuerda();
    /* mezclar cuadros de 16 y de 33 se siente peor que 30 parejos: con uno de cada doce largos ya se fija */
    if(!fijo&&medible&&(ema>.0195||tr>.08)&&ema<.0355){fijo=true;good=0;espera=performance.now()-solto<90000?Math.min(240,espera*4):15;return}
    if(good>=(fijo&&paso<=techo?espera:10)){good=0;subio=performance.now();cool=20;if(!mueve(-1)&&fijo){fijo=false;solto=subio}}
  };
  const qLabel=()=>qmode==='auto'?'Auto (ahora '+ESCA[paso][0].toFixed(2)+'×)':'Fija';

  /* ---------- 2. modo foto ---------- */
  const filters={
    none:{n:'Sin filtro'},
    nat:{n:'Natural',t:[1,1,1],sat:1.06,con:1.04,lift:0,vig:.35,glow:.2,grain:0},
    warm:{n:'Cálido',t:[1.1,1,.86],sat:1.12,con:1.05,lift:.02,vig:.4,glow:.3,grain:.02},
    mist:{n:'Bruma',t:[.97,1,1.04],sat:.92,con:.92,lift:.07,vig:.3,glow:.5,grain:.02},
    ink:{n:'Tinta',t:[1,.97,.9],sat:0,con:1.28,lift:.05,vig:.55,glow:.2,grain:.05},
    moon:{n:'Noche azul',t:[.74,.9,1.18],sat:.85,con:1.08,lift:0,vig:.5,glow:.55,grain:.03}
  };
  let fk=ls.get('rio3d-filter','nat');if(!filters[fk])fk='nat';
  let frameOn=ls.get('rio3d-frame','1')==='1';
  let rt=null;const qScene=new THREE.Scene(),qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const qMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,
    uniforms:{tex:{value:null},px:{value:new THREE.Vector2()},tint:{value:new THREE.Vector3(1,1,1)},sat:{value:1},con:{value:1},lift:{value:0},vig:{value:0},glow:{value:0},grain:{value:0},time:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 vUv;uniform sampler2D tex;uniform vec2 px;uniform vec3 tint;uniform float sat,con,lift,vig,glow,grain,time;
    vec3 g(vec3 c){return pow(max(c,0.),vec3(.4545));}
    void main(){
      vec3 c=g(texture2D(tex,vUv).rgb),b=vec3(0.);
      for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a))*px;b+=g(texture2D(tex,vUv+o*7.).rgb)+g(texture2D(tex,vUv+o*16.).rgb);}
      b/=16.;c+=max(b-.5,0.)*glow;
      c*=tint;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);
      c=(c-.5)*con+.5;c=mix(c,vec3(.86,.88,.95),lift);
      vec2 q=vUv-.5;c*=1.-vig*smoothstep(.22,.82,length(q*vec2(1.,.9)));
      float n=fract(sin(dot(vUv*vec2(1243.,987.)+time,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*grain;
      c=pow(max(c,0.),vec3(2.2));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  qScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qMat));
  const _v=new THREE.Vector2();
  function rtSize(){if(!rt)return;R.getDrawingBufferSize(_v);if(rt.width!==_v.x||rt.height!==_v.y)rt.setSize(_v.x,_v.y)}
  function ensureRT(){
    if(rt){rtSize();return}
    R.getDrawingBufferSize(_v);
    try{rt=new THREE.WebGLRenderTarget(_v.x,_v.y,{samples:4,type:THREE.HalfFloatType,depthBuffer:true})}
    catch(e){rt=new THREE.WebGLRenderTarget(_v.x,_v.y,{samples:4,depthBuffer:true})}
  }
  /* Contador de rendimiento opcional: abre el juego con ?perf=1 (útil para medir en el iPad real). */
  let PERF=/[?&]perf=1/.test(location.search)||ls.get('rio3d-perf','0')==='1';let pEl=null,pT=performance.now(),pN=0,pMax=0,pLast=performance.now();
  function perfTick(){
    const n=performance.now(),d=n-pLast;pLast=n;pN++;if(d>pMax)pMax=d;
    if(n-pT<1000)return;
    if(pEl)pEl.style.display='';if(!pEl){pEl=document.createElement('div');pEl.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99999;font:12px/1.35 monospace;color:#fff;background:rgba(0,0,0,.55);padding:6px 8px;border-radius:6px;pointer-events:none;white-space:pre';document.body.appendChild(pEl)}
    const i=R.info.render;
    pEl.textContent=Math.round(pN*1000/(n-pT))+' fps · peor '+Math.round(pMax)+' ms\n'+i.calls+' llamadas · '+Math.round(i.triangles/1000)+'k tri\nratio '+R.getPixelRatio().toFixed(2)+' · '+R.info.memory.geometries+' geo';
    pT=n;pN=0;pMax=0;
  }
  X.render=function(){
    const f=filters[fk];
    if(X.photo&&f.t){
      ensureRT();R.setRenderTarget(rt);R.render(scene,cam);R.setRenderTarget(null);
      const u=qMat.uniforms;u.tex.value=rt.texture;u.px.value.set(1/rt.width,1/rt.height);u.tint.value.set(f.t[0],f.t[1],f.t[2]);
      u.sat.value=f.sat;u.con.value=f.con;u.lift.value=f.lift;u.vig.value=f.vig;u.glow.value=f.glow;u.grain.value=f.grain;u.time.value=P.t%10;
      R.render(qScene,qCam);
    }else R.render(scene,cam);
    if(PERF)perfTick();
    if(X.want){const w=X.want;X.want=null;try{w()}catch(e){console.error('want',e&&e.message)}}
  };

  // cámara libre
  const UPV=new THREE.Vector3(0,1,0),RV=new THREE.Vector3(1,0,0),qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
  let yaw=0,pitch=0,zoom=1,yS=0,pS=0,zS=1;
  X.camAdjust=function(){
    yS+=(yaw-yS)*.25;pS+=(pitch-pS)*.25;zS+=(zoom-zS)*.25;
    if(Math.abs(yS)>1e-4||Math.abs(pS)>1e-4){qa.setFromAxisAngle(UPV,yS);qb.setFromAxisAngle(RV,pS);cam.quaternion.premultiply(qa).multiply(qb)}
    if(Math.abs(zS-1)>1e-3){cam.fov=Math.max(18,Math.min(110,cam.fov*zS));cam.updateProjectionMatrix()}
  };
  const ptrs=new Map();let pd=0;
  canvas.addEventListener('pointerdown',e=>{if(!X.photo)return;canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);if(ptrs.size===2){const a=[...ptrs.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  canvas.addEventListener('pointermove',e=>{
    if(!X.photo||!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
    if(ptrs.size===1){const k=.0045*zoom;yaw-=dx*k;pitch=Math.max(-1.05,Math.min(1.05,pitch-dy*k))}
    else if(ptrs.size===2){const a=[...ptrs.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd>0)zoom=Math.max(.35,Math.min(1.35,zoom*pd/d));pd=d;zSl.value=zoom}
  });
  const pup=e=>{ptrs.delete(e.pointerId);pd=0};canvas.addEventListener('pointerup',pup);canvas.addEventListener('pointercancel',pup);
  canvas.addEventListener('wheel',e=>{if(!X.photo)return;zoom=Math.max(.35,Math.min(1.35,zoom*(1+Math.sign(e.deltaY)*.06)));zSl.value=zoom;e.preventDefault()},{passive:false});

  // interfaz del modo foto
  const hud=el('hud');
  const hr=el('hr'),menu=el('menu'),more=el('more');
  const mkBtn=(id,txt,toMenu,before)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=txt;if(toMenu){menu.insertBefore(b,before||null)}else hr.insertBefore(b,before||el('cam'))
    return b};
  more.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))};
  document.addEventListener('click',e=>{if(!menu.hidden&&!hr.contains(e.target)){menu.hidden=true;more.setAttribute('aria-expanded','false')}else if(!menu.hidden&&menu.contains(e.target)&&e.target.tagName==='BUTTON'&&e.target.id!=='snd'){menu.hidden=true;more.setAttribute('aria-expanded','false')}});
  const pauseB=mkBtn('pauseB','Pausa');pauseB.dataset.pz='1';
  const photoB=mkBtn('photoB','Foto'),diaryB=mkBtn('diaryB','Diario',true,el('snd')),setB=mkBtn('setB','Ajustes',true,el('snd')),restB=mkBtn('restB','Reiniciar',true);
  const ph=document.createElement('div');ph.id='xph';ph.className='xp';ph.hidden=true;
  ph.innerHTML=`<div class="fr" id="xfl"></div>
  <div class="fr"><label>Hora <input id="xhr" type="range" min="0" max="1" step=".002"></label><label>Zoom <input id="xzm" type="range" min=".35" max="1.35" step=".01"></label>
  <button class="chip2" id="xvw">Vista</button><button class="chip2" id="xfm">Marco</button></div>
  <button id="xshut" aria-label="Tomar foto"></button>`;
  document.body.appendChild(ph);
  const xclose=document.createElement('button');xclose.id='xclose';xclose.textContent='Salir de foto';xclose.hidden=true;document.body.appendChild(xclose);
  const flash=document.createElement('div');flash.id='xflash';document.body.appendChild(flash);
  const zSl=ph.querySelector('#xzm'),hSl=ph.querySelector('#xhr'),flRow=ph.querySelector('#xfl'),fmB=ph.querySelector('#xfm');
  const fchips={};
  Object.keys(filters).forEach(k=>{const b=document.createElement('button');b.className='chip2';b.textContent=filters[k].n;b.onclick=()=>{fk=k;ls.set('rio3d-filter',k);markF()};flRow.appendChild(b);fchips[k]=b});
  function markF(){for(const k in fchips)fchips[k].classList.toggle('on',k===fk);fmB.classList.toggle('on',frameOn)}
  fmB.onclick=()=>{frameOn=!frameOn;ls.set('rio3d-frame',frameOn?'1':'0');markF()};
  ph.querySelector('#xvw').onclick=()=>C.setCam(1-C.getCam());
  zSl.oninput=()=>{zoom=+zSl.value};hSl.oninput=()=>C.setTod(+hSl.value);
  const hideIds=['hud','next','hint','toast','lantB'],vigEls=()=>[...document.body.children].filter(e=>e.tagName==='DIV'&&/pointer-events:none/.test(e.style.cssText)&&e.id!=='xflash');
  function setPhoto(on){
    if(on===X.photo)return;
    if(on&&!C.started())return;
    X.photo=on;document.body.classList.toggle('photo',on);
    hideIds.forEach(id=>{const e=el(id)||document.getElementById(id);if(e)e.style.visibility=on?'hidden':''});
    vigEls().forEach(e=>e.style.visibility=on?'hidden':'');
    ph.hidden=!on;xclose.hidden=!on;
    if(on){yaw=pitch=0;zoom=1;zSl.value=1;hSl.value=C.getTod();markF();applyRatio();toast('Arrastra para mirar · pellizca para acercar')}
    else{yaw=pitch=0;zoom=1;ptrs.clear();applyRatio();lantVis()}
  }
  photoB.onclick=()=>setPhoto(true);xclose.onclick=()=>setPhoto(false);
  addEventListener('keydown',e=>{if(e.code==='KeyP')setPhoto(!X.photo);if(e.code==='Escape'&&X.photo)setPhoto(false);if(e.code==='Enter'&&X.photo)shoot()});
  function shoot(){
    X.want=()=>{
      /* WCAG 2.3.1: como mucho un destello cada 1,5 s aunque se mantenga pulsado Enter, y más suave (.22) */
      const nowF=performance.now();
      if(!UX.calm()&&nowF-(X._fl||-9999)>1500){X._fl=nowF;flash.style.transition='none';flash.style.opacity=.22;requestAnimationFrame(()=>{flash.style.transition='opacity .6s';flash.style.opacity=0})};
      const w=canvas.width,h=canvas.height;let out=canvas;
      if(frameOn){
        const m=Math.round(w*.03),band=Math.round(w*.065),c2=document.createElement('canvas');c2.width=w+2*m;c2.height=h+m+band;
        const g=c2.getContext('2d');g.fillStyle='#f3ead6';g.fillRect(0,0,c2.width,c2.height);g.drawImage(canvas,m,m,w,h);
        const place=C.nearLM(P.dist||0),fs=Math.round(band*.4);g.fillStyle='#5a4a3c';g.font=fs+'px Georgia,serif';g.textBaseline='middle';
        g.fillText('Río 3D'+(place?'  ·  '+tr(place):''),m,h+m+band*.52);
        g.textAlign='right';g.fillStyle='#8a7a68';g.fillText(Math.round(P.dist||0)+' m  ·  '+tr(SE.name)+'  ·  '+tr(C.todName(C.getTod())),c2.width-m,h+m+band*.52);out=c2;
      }
      out.toBlob(b=>{if(!b)return;const f=new File([b],'rio3d-'+Date.now()+'.jpg',{type:'image/jpeg'});
        const dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)};
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Río 3D'}).catch(e=>{if(e&&e.name!=='AbortError')dl()});else dl();
      },'image/jpeg',.92);
    };
  }
  ph.querySelector('#xshut').onclick=shoot;

  /* ---------- 3. diario con fotos propias ---------- */
  const snapKey=t=>'rio3d-snap-'+t,haveSnap=new Set();
  for(let t=0;t<LM.length;t++)if(ls.get(snapKey(t),null))haveSnap.add(t);
  X.hasSnap=t=>haveSnap.has(t);
  X.snap=function(t){
    X.want=()=>{const w=420,h=Math.round(w*canvas.height/canvas.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(canvas,0,0,w,h);
      /* leer la imagen y comprimirla de inmediato paraba el juego justo al descubrir el lugar: se espera a que la gráfica la termine y se comprime aparte */
      haveSnap.add(t);setTimeout(()=>c.toBlob(b=>{if(!b)return haveSnap.delete(t);const r=new FileReader();r.onload=()=>{if(ls.set(snapKey(t),r.result))ls.set('rio3d-snapd-'+t,new Date().toISOString().slice(0,10));else haveSnap.delete(t)};r.readAsDataURL(b)},'image/jpeg',.72),400)};
  };
  X.found=t=>{if(!ls.get('rio3d-snapd-'+t,null))ls.set('rio3d-snapd-'+t,new Date().toISOString().slice(0,10))};
  const fmtD=s=>{if(!s)return '';const d=new Date(s+'T12:00:00');return d.toLocaleDateString(lang(),{day:'numeric',month:'short'})};
  const modal=(html)=>{const m=document.createElement('div');m.className='xp xm';m.innerHTML='<div><button class="close">Cerrar</button>'+html+'</div>';m.onclick=e=>{if(e.target===m||e.target.classList.contains('close'))m.remove()};document.body.appendChild(m);return m};
  diaryB.onclick=()=>{
    const left=readLeft(),per=new Array(LM.length).fill(0);left.forEach(l=>{const k=Math.round((l.s-240)/LMS);per[C.lmType(k)]++});
    const best=+ls.get('rio3d-pos','0');
    let h='<h2>Diario del río</h2><p style="margin:0 0 12px;color:var(--muted)">'+lmFound.size+'/'+LM.length+' lugares · '+SE.name+' · llegaste hasta '+best+' m · linternas soltadas: '+left.length+'</p><div class="xgrid">';
    LM.forEach((n,i)=>{const f=lmFound.has(i),img=f&&ls.get(snapKey(i),null);
      h+='<div class="xcard'+(f?'':' no')+'"><div class="im"'+(img?' style="background-image:url('+img+')"':'')+'>'+(img?'':f?'?':'·')+'</div><div class="tx"><b>'+(f?n:'Aún por descubrir')+'</b>'+(f?(img?fmtD(ls.get('rio3d-snapd-'+i,'')):'Vuelve a pasar para fotografiarlo'):'Sigue río abajo')+(per[i]?'<br>Linternas dejadas: '+per[i]:'')+'</div></div>'});
    modal(h+'</div>');
  };

  /* ---------- linternas que sueltas ---------- */
  const readLeft=()=>{try{return JSON.parse(ls.get('rio3d-left','[]'))||[]}catch(e){return[]}};
  let left=readLeft();const meshes=new Map(),lpool=[],greeted=new Set();
  const lantB=document.createElement('button');lantB.id='lantB';document.body.appendChild(lantB);lantB.hidden=true;
  function lantVis(){const n=C.getCount();lantB.hidden=!(C.started()&&n>0&&!X.photo);lantB.textContent='Soltar linterna ('+n+')'}
  lantB.onclick=()=>{
    if(C.getCount()<=0||X.photo)return;
    const s=(-P.pz)+7,e=Math.max(-hw(s)+4,Math.min(hw(s)-4,(P.px+Math.sin(P.psi)*7)-cx(s)));
    left.push({s:Math.round(s*10)/10,e:Math.round(e*10)/10,t:Date.now()});if(left.length>80)left.shift();ls.set('rio3d-left',JSON.stringify(left));
    C.setCount(C.getCount()-1);try{A.plop(0)}catch(err){}C.spawnRipple(cx(s)+e,-s);lantVis();
    if(left.length===1)toast('Tu linterna se queda aquí. Vuelve otro día y la encontrarás encendida.');
  };
  X.update=function(dt,ps){
    if(!C.started())return;
    onboard(dt);
    if(((X.update.n=(X.update.n||0)+1)&15)===0)lantVis();
    const t=P.t,gk=C.glowK();
    for(const [i,o] of meshes){const l=left[i];if(!l||l.s<ps-70||l.s>ps+280){scene.remove(o);lpool.push(o);meshes.delete(i)}}
    left.forEach((l,i)=>{
      if(l.s<ps-70||l.s>ps+280)return;
      let o=meshes.get(i);
      if(!o){o=lpool.pop()||mkLantern();o.scale.setScalar(1.25);o.userData.body.material=o.userData.body.material.clone();o.userData.body.material.color.set(0xfff0d0);scene.add(o);meshes.set(i,o)}
      o.position.set(cx(l.s)+l.e+Math.sin(t*.3+i)*.5,Math.sin(t*1.1+i)*.04,-l.s);o.rotation.z=Math.sin(t*.8+i*2)*.08;
      o.userData.glow.material.opacity=(.6+.3*gk)*(.85+.15*Math.sin(t*3+i));o.userData.refl.material.opacity=(.3+.3*gk)*(.9+.1*Math.sin(t*2+i));
      const dx=o.position.x-P.px,dz=o.position.z-P.pz;
      if(dx*dx+dz*dz<196&&!greeted.has(i)&&!X.photo){greeted.add(i);toast('Tu linterna del '+fmtD(new Date(l.t).toISOString().slice(0,10)))}
    });
  };

  restB.onclick=()=>{
    const m=modal('<h2>¿Volver al inicio del río?</h2><p style="color:var(--muted);margin:0 0 14px">Regresas al puente de madera. Conservas tu diario, tus fotos y las linternas que soltaste.</p><div class="row"><button class="q" id="xno">Cancelar</button><button class="q" id="xyes" style="background:#a8382f;color:#f6efe1">Reiniciar recorrido</button></div>');
    m.querySelector('#xno').onclick=()=>m.remove();m.querySelector('#xyes').onclick=()=>{m.remove();C.restart()};
  };
  /* ---------- ajustes ---------- */
  setB.onclick=()=>{
    const m=modal(`<h2>Ajustes</h2>
    <div class="row"><span>Calidad<br><small style="color:var(--muted)" id="xql"></small></span><select id="xq"><option value="auto">Automática</option><option value="hi">Alta</option><option value="mid">Media</option><option value="lo">Baja (más fluida)</option></select></div>
    <div class="row"><span>Volumen</span><input type="range" id="xv" min="0" max="1" step=".05" style="width:55%;accent-color:#a8382f"></div>
    <div class="row"><span>Controles táctiles<br><small style="color:var(--muted)">Estándar: izquierda dirige, derecha mira, ✕ ○ □ △ y Start. Clásico: el control anterior</small></span><select id="xctl"><option value="std">Estándar</option><option value="classic">Clásico</option></select></div>
    <div class="row" id="xratR"><span>Mirar con el ratón<br><small style="color:var(--muted)">Mueve la vista sin presionar. Mantén el clic para remar</small></span><select id="xrat"><option value="1">Activado</option><option value="0">Desactivado</option></select></div>
    <div class="row"><span>Mostrar rendimiento<br><small style="color:var(--muted)">Fps y carga, abajo a la izquierda</small></span><select id="xperf"><option value="0">No</option><option value="1">Sí</option></select></div>
    <div class="row"><span>Estación<br><small style="color:var(--muted)">Cambiarla recarga el río</small></span><select id="xs"><option value="auto">Según la fecha</option><option value="0">Primavera</option><option value="1">Verano</option><option value="2">Otoño</option><option value="3">Invierno</option></select></div>
    <div class="row"><span>Idioma</span><select id="xl"><option value="es">Español</option><option value="en">English</option><option value="ja">日本語</option></select></div>
    <div class="row"><span>Subtítulos de ambiente<br><small style="color:var(--muted)">Describe los sonidos con texto</small></span><select id="xsub"><option value="0">No</option><option value="1">Sí</option></select></div>
    <div class="row"><span>Vibración suave<br><small style="color:var(--muted)">Si tu dispositivo la permite</small></span><select id="xhp"><option value="1">Sí</option><option value="0">No</option></select></div>
    <div class="row"><span>Modo una mano<br><small style="color:var(--muted)">Botones al alcance del pulgar</small></span><select id="xh"><option value="0">No</option><option value="r">Derecha</option><option value="l">Izquierda</option></select></div>
    <div class="row"><span>Menos movimiento y destellos<br><small style="color:var(--muted)">Sin cámaras largas, destellos ni balanceo fuerte</small></span><select id="xcalm"><option value="0">No</option><option value="1">Sí</option></select></div>
    <div class="row"><span>Botones de dirección<br><small style="color:var(--muted)">Alternativa a arrastrar</small></span><select id="xpad"><option value="0">No</option><option value="1">Sí</option></select></div>
    <div class="row"><span>Acerca de<br><small style="color:var(--muted)">Privacidad, datos y créditos</small></span><button id="xabout" type="button">Abrir</button></div>
    <div class="row"><span>Cuaderno del río<br><small style="color:var(--muted)">Lo que has visto en el camino</small></span><button id="xalb" type="button">Abrir</button></div>
    <div class="row"><span>Pergamino de sellos<br><small style="color:var(--muted)">Lo que te llevas de cada lugar</small></span><button id="xsel" type="button">Abrir</button></div>
    <div class="row"><span>Tono suave<br><small style="color:var(--muted)">Suaviza los sonidos agudos</small></span><select id="xsoft"><option value="0">No</option><option value="1">Sí</option></select></div>
    <div class="row"><span>Dormir<br><small style="color:var(--muted)">Baja el sonido y la luz poco a poco</small></span><select id="xsl"><option value="0">No</option><option value="15">15 min</option><option value="30">30 min</option><option value="45">45 min</option></select></div>`);
    const q=m.querySelector('#xq'),s=m.querySelector('#xs'),ql=m.querySelector('#xql');
    const xv=m.querySelector('#xv');xv.value=A.vol;xv.oninput=()=>{A.setVol(+xv.value);ls.set('rio3d-vol',xv.value)};
    q.value=qmode;s.value=ls.get('rio3d-season','auto');ql.textContent=qLabel();
    q.onchange=()=>{qmode=q.value;cede=bad=0;ls.set('rio3d-q',qmode);cool=3;applyRatio();ql.textContent=qLabel()};
    const xr=m.querySelector('#xrat');if(window.__ctl&&matchMedia('(any-hover:hover) and (any-pointer:fine)').matches){xr.value=window.__ctl.RATON.on?'1':'0';xr.onchange=()=>window.__ctl.setRaton(xr.value==='1')}else m.querySelector('#xratR').remove();const xct=m.querySelector('#xctl');if(window.__ctl){xct.value=window.__ctl.CTL.scheme;xct.onchange=()=>window.__ctl.setScheme(xct.value)}
    const xpf=m.querySelector('#xperf');xpf.value=PERF?'1':'0';xpf.onchange=()=>{PERF=xpf.value==='1';ls.set('rio3d-perf',xpf.value);if(pEl)pEl.style.display=PERF?'':'none'};
    s.onchange=()=>{ls.set('rio3d-season',s.value);try{C.savePos()}catch(e){}location.reload()};
    const xl=m.querySelector('#xl');xl.value=lang();xl.onchange=()=>{setLang(xl.value);try{C.savePos()}catch(e){}location.reload()};
    const xs=m.querySelector('#xsub');xs.value=ls.get('rio3d-subs','0');xs.onchange=()=>ls.set('rio3d-subs',xs.value);
    const xp=m.querySelector('#xhp');xp.value=ls.get('rio3d-hap','1');xp.onchange=()=>ls.set('rio3d-hap',xp.value);
    const xso=m.querySelector('#xsoft');xso.value=UX.api.soft()?'1':'0';xso.onchange=()=>UX.api.setSoft(xso.value==='1');
    m.querySelector('#xalb').onclick=()=>openAlbum(UX.tr);m.querySelector('#xsel').onclick=()=>openSellos(UX.tr);m.querySelector('#xabout').onclick=()=>UX.about();const xpd=m.querySelector('#xpad');xpd.value=padOn()?'1':'0';xpd.onchange=()=>setPad(xpd.value==='1');const xcm=m.querySelector('#xcalm');xcm.value=UX.calm()?'1':'0';xcm.onchange=()=>UX.setCalm(xcm.value==='1');const xsl=m.querySelector('#xsl');xsl.value=String(UX.api.sleepMin());xsl.onchange=()=>UX.api.sleep(+xsl.value);
    const xh=m.querySelector('#xh');xh.value=ls.get('rio3d-hand','0');xh.onchange=()=>{ls.set('rio3d-hand',xh.value);document.body.classList.remove('hand-r','hand-l');if(xh.value!=='0')document.body.classList.add('hand-'+xh.value)};
  };

  {const v=parseFloat(ls.get('rio3d-vol','1'));if(v>=0&&v<=1)A.vol=v}
  /* primeros pasos: pistas suaves, una a la vez */
  let ob=ls.get('rio3d-ob','0')==='1'?9:0,obT=0;
  const hint=el('hint');
  function onboard(dt){
    if(ob>=9||!C.started())return;obT+=dt;
    if(ob===0&&obT>1){hint.hidden=false;hint.style.opacity=1;hint.textContent='Desliza a los lados para dirigir la canoa y hacia adelante para remar';ob=1;obT=0}
    else if(ob===1&&(Math.abs(P.steer)>.35||obT>40)){ob=2;obT=0;hint.textContent='Las luces sobre el agua son linternas: pasa cerca para recogerlas';}
    else if(ob===2&&(C.getCount()>0||obT>60)){ob=3;obT=0;hint.textContent='Con Foto puedes guardar un momento; con Diario ves tus lugares';}
    else if(ob===3&&obT>10){hint.style.opacity=0;ob=9;ls.set('rio3d-ob','1')}
  }
  qMat.uniforms.time.value=0;
  applyRatio();markF();
  addEventListener('resize',()=>setTimeout(rtSize,50));
  return X;
}
