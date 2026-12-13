/* sign.js — el cartel de la entrada: botón y toque para acercarse y leerlo; avisa cuando el Río descifró una frase nueva. */
import * as THREE from 'three';
import {canvas,cam,RT} from './core.js';
import {C} from './camera.js';
import {lang} from '../i18n.js';
import {lines,found,ceremonias,liberadas,cartaUmbral,ofrendas,PALABRAS,camino,pedirTemplo,practica} from '../lightmsg.js';
export const SIGN={g:null};
const T=a=>a[lang()]||a.es;
let panel=null,btn=null,tw=null;
const SEEN='tomo-cartel-n';
const seen=()=>{try{return +localStorage.getItem(SEEN)||0}catch(e){return 0}};
const setSeen=n=>{try{localStorage.setItem(SEEN,String(n))}catch(e){}};
export const signNew=()=>found()>seen();
function focus(){const g=SIGN.g;if(!g)return;C.gx=g.position.x;C.gy=g.position.y+2;C.gz=g.position.z;C.tr=Math.min(C.tr,12);C.focusT=4.5;C.tth=-.35;C.tph=.12}
function open(){
  if(!panel)return;focus();setSeen(found());if(btn)btn.style.outline='none';
  const n=found(),L=lines(),done=n>=8;
  const cs=[];for(let c=1;c<=Math.min(4,ceremonias());c++){const o=ofrendas().find(x=>x[0]===c),w=o&&PALABRAS[o[1]];cs.push('<div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(246,227,180,.25);font-size:.92em;font-style:italic;opacity:.92">'+cartaUmbral(c)+(w?'<div style="font-style:normal;font-size:.8em;opacity:.7;margin-top:4px">· '+(w[lang()]||w.es)+'</div>':'')+'</div>')}
  panel.querySelector('.lines').innerHTML=L.map(t=>'<div>'+t+'</div>').join('')+cs.join('');
  panel.querySelector('.meta').textContent=T({es:'Fragmentos descifrados: '+n+' / 8 · ceremonias: '+ceremonias()+' · luces liberadas: '+liberadas(),en:'Fragments deciphered: '+n+' / 8 · ceremonies: '+ceremonias()+' · lights released: '+liberadas(),ja:'解読した断片：'+n+' / 8 ・儀式：'+ceremonias()+' ・放った灯：'+liberadas()});
  panel.querySelector('.hint').textContent=done?T({es:'El cartel está completo. Gracias por cada luz que liberaste al cielo.',en:'The sign is complete. Thank you for every light you released into the sky.',ja:'看板が完成しました。空へ放ったすべての灯に感謝します。'}):T({es:'Cada vuelta completa al Río termina con una ceremonia de liberación que descifra una línea. Sigue el agua y deja que te lleve.',en:'Each full lap of the River ends with a release ceremony that deciphers one line. Follow the water and let it carry you.',ja:'川を一周するたびに放灯の儀式が行われ、一行が解読されます。水の流れに身をまかせましょう。'});
  if(tw){const pr=practica(),ok=n=>n>0?'✓':'·';tw.style.display=camino()?'flex':'none';
    {const m=pr.med>0,d=pr.dojo>0,q=tw.querySelector('.pr');q.style.display=(m||d)?'block':'none';
    q.textContent=T(m&&d?{es:'Hoy meditaste y entrenaste en el templo.',en:'Today you meditated and trained at the temple.',ja:'今日は寺で瞑想し、稽古をした。'}:m?{es:'Hoy meditaste en el templo.',en:'Today you meditated at the temple.',ja:'今日は寺で瞑想した。'}:{es:'Hoy entrenaste en el dojo del templo.',en:'Today you trained at the temple dojo.',ja:'今日は寺の道場で稽古をした。'})}
    tw.querySelector('.dn').textContent=T({es:'Bajar al Templo de la campana',en:'Go down to the Bell Temple',ja:'鐘の寺へ下りる'})}
  panel.style.display='flex';
}
export function initSign(toast){
  btn=document.createElement('button');btn.type='button';btn.id='signB';btn.textContent=T({es:'Cartel',en:'Sign',ja:'看板'});
  btn.style.cssText='position:fixed;right:max(10px,env(safe-area-inset-right));top:216px;z-index:6;min-height:44px;padding:8px 14px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:600 .85rem system-ui;cursor:pointer;touch-action:manipulation';
  btn.onclick=e=>{e.stopPropagation();open()};document.body.appendChild(btn);
  panel=document.createElement('div');panel.style.cssText='position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(30,20,28,.55);padding:20px';
  panel.innerHTML='<div style="max-width:420px;width:100%;max-height:88vh;overflow:auto;background:#5a3d2e;border:6px solid #3b261b;border-radius:10px;padding:22px 20px;color:#f6e3b4;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.45)"><div class="lines" style="font:italic 600 1.45rem/1.5 Georgia,serif;margin-bottom:14px"></div><div class="meta" style="font:600 .78rem system-ui;opacity:.8;margin-bottom:6px"></div><div class="hint" style="font:.82rem/1.4 system-ui;opacity:.85;margin-bottom:14px"></div><button type="button" class="x" style="min-height:44px;padding:8px 22px;border-radius:99px;border:1px solid #b8996a;background:#3b261b;color:#f6e3b4;font:600 .9rem system-ui;cursor:pointer"></button></div>';
  panel.querySelector('.x').textContent=T({es:'Cerrar',en:'Close',ja:'閉じる'});
  /* el cartel también abre el camino de vuelta: bajar al templo de la campana (meditar, entrenar en el dojo) y volver a subir cuando quieras */
  tw=document.createElement('div');tw.style.cssText='margin:14px 0;padding:12px 0;border-top:1px solid rgba(246,227,180,.25);border-bottom:1px solid rgba(246,227,180,.25);display:none;flex-direction:column;gap:10px;align-items:center';
  tw.innerHTML='<div class="pr" style="font-size:.88em;opacity:.9"></div><button type="button" class="dn" style="min-height:44px;padding:8px 20px;border-radius:99px;border:1px solid #c9a35a;background:#8a3a2c;color:#f6e3b4;font:600 .95rem system-ui;cursor:pointer;touch-action:manipulation"></button>';
  {const x=panel.querySelector('.x');x.parentNode.insertBefore(tw,x)}
  tw.querySelector('.dn').onclick=e=>{e.stopPropagation();pedirTemplo();const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99;background:#14100d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e8d9b4;font:600 1rem Georgia,serif;opacity:0;transition:opacity .8s ease';
    ov.innerHTML='<div style="font-size:3.4rem">寺</div><div>'+T({es:'Bajas la colina hacia el templo…',en:'Heading down the hill to the temple…',ja:'丘を下って寺へ…'})+'</div>';document.body.appendChild(ov);requestAnimationFrame(()=>{ov.style.opacity=1});setTimeout(()=>{location.href='../rio3d/'},950)};
  panel.onclick=e=>{if(e.target===panel||e.target.classList.contains('x'))panel.style.display='none'};
  document.body.appendChild(panel);
  /* un toque sobre el cartel en la escena también lo abre */
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let dn=null;
  canvas.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:performance.now()}});
  canvas.addEventListener('pointerup',e=>{if(!dn||!SIGN.g||!RT.started)return;const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y),dt=performance.now()-dn.t;dn=null;if(mv>8||dt>450)return;
    const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);
    if(ray.intersectObject(SIGN.g,true).length)open()});
  /* al empezar: avisa si hay frases nuevas (sin mover la cámara); resalta el botón con un contorno fijo */
  return ()=>{if(signNew()){btn.style.outline='2px solid #ffc27a';btn.style.outlineOffset='2px';setTimeout(()=>toast(T({es:'El cartel de la entrada descifró algo nuevo · toca «Cartel» para leerlo',en:'The entrance sign deciphered something new · tap “Sign” to read it',ja:'入口の看板に新しい言葉が現れました ・「看板」をタップして読みましょう'})),3200)}
    if(camino()&&!localStorage.getItem('tomo-bajar-hint')){try{localStorage.setItem('tomo-bajar-hint','1')}catch(e){}setTimeout(()=>toast(T({es:'Desde el cartel puedes bajar al Templo de la campana: meditar o entrenar en el dojo también es vivir aquí',en:'From the sign you can go down to the Bell Temple: meditating or training at the dojo is part of living here',ja:'看板から鐘の寺へ下りられます。瞑想や稽古も、ここでの暮らしの一部です'})),7200)}
    else if(ceremonias()===0)setTimeout(()=>toast(T({es:'Junto a la entrada hay un cartel. Toca «Cartel» para leerlo',en:'There is a sign by the entrance. Tap “Sign” to read it',ja:'入口のそばに看板があります。「看板」をタップして読みましょう'})),3600)}
}
