/* arrival.js — llegada desde la cabaña: si la cabaña pidió bajar al templo ('rio3d-arrive'), el río arranca solo, deja la canoa junto al templo
   y te pone en la puerta de la cabaña de la colina para bajar andando (walk.js); al pie del sendero se entra al templo. Así el paso cabaña → templo es continuo, sin pantalla de inicio. */
import {S} from './state.js';
import {lmPos,lmType} from './world.js';
import {lapK,camino} from '../lightmsg.js';
import {abreTelon} from '../carga.js';
import {bajaDesdeCabana} from './walk.js';
(function(){
  let f=null;try{f=localStorage.getItem('rio3d-arrive');localStorage.removeItem('rio3d-arrive')}catch(e){}
  if(f!=='templo'||typeof document==='undefined'||!camino())return;
  const out=abreTelon;   /* el telón lo puso shared/carga.js antes de la portada */
  let k=lapK();if(k<0||lmType(k)!==5){k=0;while(lmType(k)!==5&&k<40)k++}
  const target=Math.max(160,Math.round(lmPos(k)-14));
  let n=0,went=false;const t0=performance.now();
  const iv=setInterval(()=>{n++;
    const go=document.getElementById('go');
    if(!S.started){if(go&&!went){went=true;S.savedS=target;try{go.onclick()}catch(e){}}if(performance.now()-t0>30000){clearInterval(iv);out()}return}
    S.cine=null;S.cineW=0;   /* la escena de cámara del lugar se reproducía entera detrás del telón: aquí no hace falta */
    const v=window.__visit,g=v&&v.near;
    if(g&&g.userData.visit&&g.userData.visit.kind===5){clearInterval(iv);{const h=document.getElementById('hint');if(h)h.style.opacity=0}   /* el consejo de la canoa aquí estorba */if(!bajaDesdeCabana(g))try{v.enter()}catch(e){}setTimeout(out,g.userData.senda?700:1000)}
    else if(performance.now()-t0>60000){clearInterval(iv);out()}},250);
})();
