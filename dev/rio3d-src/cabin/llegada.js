/* llegada.js — vuelta desde el templo: si el río avisó ('tomo-llegada'), la cabaña abre sola con un fundido y recibe la práctica de hoy
   (meditar en el templo, entrenar en el dojo): cada una suma un recuerdo, una vez al día. */
import {RT} from './core.js';
import {toast} from './ui.js';
import {addMem} from './habitar.js';
import {practica,guardaPractica} from '../lightmsg.js';
import {lang} from '../i18n.js';
const T=a=>a[lang()]||a.es;
(function(){
  let f=null;try{f=localStorage.getItem('tomo-llegada');localStorage.removeItem('tomo-llegada')}catch(e){}
  if(f!=='templo'||typeof document==='undefined')return;
  const ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;z-index:99;background:#14100d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#e8d9b4;font:600 1rem Georgia,serif;opacity:1;transition:opacity 1.2s ease;pointer-events:all';
  ov.innerHTML='<div style="font-size:3.4rem">家</div><div>'+T({es:'Subes la colina hacia la cabaña…',en:'Walking up the hill to the cabin…',ja:'丘をのぼって小屋へ…'})+'</div>';
  document.body.appendChild(ov);
  let n=0,went=false;
  const iv=setInterval(()=>{n++;
    if(!RT.started){const go=document.getElementById('go');if(go&&!went){went=true;try{go.click()}catch(e){}}if(n>40){clearInterval(iv);ov.style.opacity=0;setTimeout(()=>ov.remove(),1400)}return}
    clearInterval(iv);ov.style.opacity=0;setTimeout(()=>ov.remove(),1400);
    const o=practica();let ganado=0;
    if(o.med>0&&!o.pm){o.pm=1;ganado++;addMem(1)}
    if(o.dojo>0&&!o.pd){o.pd=1;ganado++;addMem(1)}
    guardaPractica(o);
    setTimeout(()=>toast(ganado?T({es:'Subiste con la calma del templo: la cabaña guarda '+(ganado>1?'dos recuerdos':'un recuerdo')+' de tu práctica de hoy',en:'You came up with the calm of the temple: the cabin keeps '+(ganado>1?'two memories':'a memory')+' of today’s practice',ja:'寺の静けさとともに戻りました。今日の稽古の思い出を小屋が'+(ganado>1?'ふたつ':'ひとつ')+'しまいました'}):T({es:'De vuelta en la cabaña. El templo queda al pie de la colina, cuando quieras volver',en:'Back at the cabin. The temple waits at the foot of the hill whenever you want to go back',ja:'小屋に戻りました。寺は丘のふもとで、いつでも待っています'})),1600)},250);
})();
