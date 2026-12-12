/* arrival.js — llegada desde la cabaña: si la cabaña pidió bajar al templo ('rio3d-arrive'), el río arranca solo, deja la canoa junto al templo
   y entra a la visita a pie, con un fundido de entrada. Así el paso cabaña → templo es continuo, sin pantalla de inicio. */
import {S} from './state.js';
import {lmPos,lmType} from './world.js';
import {lapK,camino} from '../lightmsg.js';
import {lang} from '../i18n.js';
const T3=a=>a[lang()]||a.es;
(function(){
  let f=null;try{f=localStorage.getItem('rio3d-arrive');localStorage.removeItem('rio3d-arrive')}catch(e){}
  if(f!=='templo'||typeof document==='undefined'||!camino())return;
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:90;background:#14100d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e8d9b4;font:600 1rem Georgia,serif;opacity:1;transition:opacity 1.1s ease;pointer-events:all';
  ov.innerHTML='<div style="font-size:3.4rem">寺</div><div>'+T3({es:'Bajas al Templo de la campana…',en:'Heading down to the Bell Temple…',ja:'鐘の寺へ下ります…'})+'</div>';
  document.body.appendChild(ov);
  const out=()=>{ov.style.opacity=0;setTimeout(()=>ov.remove(),1300)};
  let k=lapK();if(k<0||lmType(k)!==5){k=0;while(lmType(k)!==5&&k<40)k++}
  const target=Math.max(160,Math.round(lmPos(k)-14));
  let n=0,went=false;
  const iv=setInterval(()=>{n++;
    const go=document.getElementById('go');
    if(!S.started){if(go&&!went){went=true;S.savedS=target;try{go.onclick()}catch(e){}}if(n>40){clearInterval(iv);out()}return}
    const v=window.__visit;
    if(v&&v.near&&v.near.userData.visit&&v.near.userData.visit.kind===5){clearInterval(iv);try{v.enter()}catch(e){}setTimeout(out,900)}
    else if(n>70){clearInterval(iv);out()}},250);
})();
