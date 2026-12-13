/* guia.js — guía de botones de los primeros ~30 s (Río y Cabaña). Un papiro por paso señala el botón con un halo suave.
   Se muestra una sola vez por juego (clave en localStorage) y se puede repetir desde «Más → Ayuda». */
import {papiro} from './papiro.js';
import {lang} from './i18n.js';
const css=document.createElement('style');
css.textContent='.guia-hl{outline:2px solid rgba(240,200,120,.95)!important;outline-offset:3px;border-radius:12px;animation:guiaP 1.6s ease-in-out infinite;position:relative;z-index:40}@keyframes guiaP{50%{outline-color:rgba(240,200,120,.25);box-shadow:0 0 0 8px rgba(240,200,120,.18)}}body.guiando #hint,body.guiando #toast{visibility:hidden!important}#guiaBox{width:min(90vw,400px);position:fixed;left:50%;top:36%;transform:translateX(-50%);z-index:60;cursor:pointer;transition:opacity .4s;pointer-events:auto}#guiaOm{display:block;margin:4px auto 0;background:rgba(242,230,203,.85);border:0;border-radius:99px;padding:4px 14px;font:600 .72rem system-ui;color:#3b2a1a;cursor:pointer}@media (prefers-reduced-motion:reduce){.guia-hl{animation:none}}';
document.head.appendChild(css);
const vis=s=>{for(const q of s.split(',')){const e=document.querySelector(q.trim());if(e){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden')return e}}return null};
let run=0;
export function guia(pasos,clave,forzar){
  try{if(!forzar&&localStorage.getItem(clave)==='1')return}catch(e){}
  const id=++run;let box=document.getElementById('guiaBox');if(box)box.remove();
  box=document.createElement('div');box.id='guiaBox';const pp=document.createElement('div');box.appendChild(pp);
  const om=document.createElement('button');om.id='guiaOm';om.type='button';om.textContent={es:'Omitir guía',en:'Skip guide',ja:'ガイドを閉じる'}[lang()]||'Omitir guía';box.appendChild(om);
  document.body.appendChild(box);document.body.classList.add('guiando');const P=papiro(pp,{sm:false});pp.classList.add('in');
  let i=0,hl=null,tm=0;
  const fin=()=>{clearTimeout(tm);document.body.classList.remove('guiando');if(hl)hl.classList.remove('guia-hl');box.style.opacity=0;setTimeout(()=>box.remove(),450);try{localStorage.setItem(clave,'1')}catch(e){}};
  const paso=()=>{
    if(id!==run)return;if(hl){hl.classList.remove('guia-hl');hl=null}
    while(i<pasos.length&&pasos[i].sel&&!vis(pasos[i].sel))i++;
    if(i>=pasos.length)return fin();
    const p=pasos[i++];const t=p[lang()]||p.es;P.set(t,p.k);P.jit(t);pp.classList.remove('in');void pp.offsetWidth;pp.classList.add('in');
    if(p.sel){hl=vis(p.sel);if(hl)hl.classList.add('guia-hl')}
    clearTimeout(tm);tm=setTimeout(paso,Math.max(4200,t.length*62));
  };
  pp.onclick=paso;om.onclick=e=>{e.stopPropagation();i=pasos.length;fin()};
  paso();
}
export function ayudaBtn(menu,pasos,clave){
  if(!menu||menu.querySelector('#ayudaB'))return;
  const b=document.createElement('button');b.type='button';b.id='ayudaB';b.textContent={es:'Ayuda de botones',en:'Button guide',ja:'ボタンの案内'}[lang()]||'Ayuda de botones';
  const first=menu.querySelector('button');if(first&&first.className)b.className=first.className;
  b.onclick=e=>{e.stopPropagation();menu.hidden=true;const m=document.getElementById('more');if(m)m.setAttribute('aria-expanded','false');guia(pasos,clave,true)};
  menu.appendChild(b);
}
