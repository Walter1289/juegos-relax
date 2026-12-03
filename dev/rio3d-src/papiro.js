/* papiro.js — el arte del aviso de papiro con sello (el de los encargos de Mara), compartido por Río y Cabaña.
   Es solo arte: no pide mantener pulsado. Cada aviso lleva un sello con un kanji según de qué habla (lugar, herramienta, carta…). */
const CSS=`.pp{display:block;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:#3b2a1a;font:inherit;text-align:left;max-width:min(92vw,430px);filter:drop-shadow(0 5px 9px rgba(40,24,10,.3));-webkit-tap-highlight-color:transparent}
.pp .p{position:relative;display:flex;align-items:center;gap:12px;margin:0 14px;padding:10px 18px 11px 12px;overflow:hidden;background:radial-gradient(120% 140% at 20% 0%,#f6ead0 0%,#ecdbb4 55%,#e0c995 100%);border-top:1px solid rgba(120,88,40,.28);border-bottom:1px solid rgba(120,88,40,.28);box-shadow:inset 0 0 20px rgba(150,110,50,.26),inset 0 -8px 14px rgba(130,90,40,.12)}
.pp .p::before{content:"";position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(8deg,rgba(120,90,40,.06) 0 2px,transparent 2px 7px);mix-blend-mode:multiply;pointer-events:none}
.pp .r{position:absolute;top:2px;bottom:2px;width:18px;border-radius:9px;background:linear-gradient(90deg,#b98d4f,#e7cd98 35%,#f3e3bd 50%,#d3b27a 72%,#a67a3f);box-shadow:inset 0 0 6px rgba(70,40,10,.4)}
.pp .r.l{left:2px}.pp .r.d{right:2px}
.pp .s{flex:none;width:40px;height:40px;border-radius:9px 12px 10px 13px;display:grid;place-items:center;background:#b3382b;color:#f8e9d0;font:700 18px/1 "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;letter-spacing:-1px;box-shadow:inset 0 0 0 2px rgba(248,233,208,.28),0 1px 0 rgba(255,255,255,.4);transform:rotate(var(--rot,-4deg))}
.pp .s.w{font-size:13px;letter-spacing:-2px}
.pp .b{display:flex;flex-direction:column;gap:2px;min-width:0}
.pp .t{font:500 .95rem/1.3 "Shippori Mincho","Hiragino Mincho ProN","Yu Mincho",Georgia,serif}
.pp .t:not(:only-child){font-weight:700}
.pp .h{font:.72rem/1.2 system-ui,sans-serif;letter-spacing:.04em;color:rgba(70,46,22,.72)}
.pp.in .p{animation:ppUnroll .5s cubic-bezier(.2,.8,.3,1) both}.pp.in .r{animation:ppFade .5s ease both}.pp.in .s{animation:ppStamp .55s .22s cubic-bezier(.2,1.6,.4,1) both}
@keyframes ppUnroll{from{transform:scaleX(.7);opacity:0}to{transform:scaleX(1);opacity:1}}
@keyframes ppFade{from{opacity:0}to{opacity:1}}
@keyframes ppStamp{0%{transform:rotate(calc(var(--rot,-4deg) - 12deg)) scale(1.9);opacity:0}45%{opacity:1}70%{transform:rotate(var(--rot,-4deg)) scale(.92)}100%{transform:rotate(var(--rot,-4deg)) scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.pp.in .p,.pp.in .r,.pp.in .s{animation:none}}
.pp.sm .p{padding:5px 14px 6px 8px;gap:8px;margin:0 10px}.pp.sm .r{width:12px}.pp.sm .s{width:26px;height:26px;font-size:12px}.pp.sm .s.w{font-size:9px}.pp.sm .t{font-size:.78rem}`;
let injected=false;
const inject=()=>{if(injected)return;injected=true;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)};
/* kanji del sello según el texto (en español, el idioma de origen) */
const RULES=[[/castillo/i,'城'],[/puente/i,'橋'],[/torii|portal/i,'鳥居'],[/sakura|cerezo|p[eé]talo/i,'桜'],[/gar[zc]a|ca[ñn]averal/i,'鷺'],[/templo|campana/i,'鐘'],[/cascad/i,'滝'],[/bamb[uú]/i,'竹'],[/loto|estanque/i,'蓮'],
  [/casa de t[eé]|\bt[eé]\b|tetera|chad/i,'茶'],[/aldea|farol|linterna|l[aá]mpara/i,'灯'],[/escoba|h[oō]ki|barr/i,'掃'],[/regad|riego|riegas|j[oō]ro|plantas/i,'水'],[/escalera|hashigo/i,'梯'],[/mazo|kozuchi|repar/i,'修'],[/z[oō]kin|pa[ñn]o|limpi/i,'拭'],
  [/mara|carta|diario|nota|cartel/i,'文'],[/ceremonia|libera|vuelta|estampa|sello/i,'印']];
export const sello=t=>{for(const [re,k] of RULES)if(re.test(t))return k;return'灯'};
/* Convierte un elemento en aviso de papiro. opts: {sm: versión pequeña, hint: texto fijo bajo el título}. Devuelve {set(texto, kanji?), t, s}. */
export function papiro(box,opts){
  inject();opts=opts||{};box.classList.add('pp');if(opts.sm)box.classList.add('sm');
  box.innerHTML='<span class="r l"></span><span class="r d"></span><span class="p"><span class="s"></span><span class="b"><span class="t"></span>'+(opts.hint?'<span class="h"></span>':'')+'</span></span>';
  const s=box.querySelector('.s'),t=box.querySelector('.t'),h=box.querySelector('.h');if(h)h.textContent=opts.hint;let last=null;
  /* borde del papel irregular (deckle) y sello algo distinto cada vez: se sortea a partir del texto, así el mismo aviso se ve igual */
  const jit=seed=>{let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}const r=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%1000)/1000};
    const e=(y)=>{const a=[];for(let i=0;i<=16;i++)a.push((i/16*100).toFixed(1)+'% '+y(r()))  ;return a};
    const top=e(v=>(v*2.4).toFixed(1)+'px'),bot=e(v=>'calc(100% - '+(v*2.4).toFixed(1)+'px)').reverse();
    p.style.clipPath='polygon('+top.concat(bot).join(',')+')';box.style.setProperty('--rot',(-7+r()*6).toFixed(1)+'deg')};
  const p=box.querySelector('.p');
  return{el:box,t,s,jit,set(txt,k){if(txt!==last){last=txt;t.textContent=txt}const g=k||sello(txt);if(s.textContent!==g){s.textContent=g;s.classList.toggle('w',g.length>1)}}}}

/* Cola de avisos: se muestra un solo papiro a la vez (los demás esperan su turno, sin apilarse). opts: {show(box), hide(box), sound()} para el vaivén de cada juego. */
export function toaster(box,opts){
  const pp=papiro(box),q=[];let busy=false,cur=null;
  const calm=()=>{try{return window.UX&&UX.calm&&UX.calm()}catch(e){return false}};
  const dur=m=>Math.max(1700,(2500+m.length*42)/(1+q.length*.45));
  function next(){
    if(!q.length){busy=false;cur=null;return}
    busy=true;cur=q.shift();const m=cur;pp.set(m);pp.jit(m);
    if(!calm()){box.classList.remove('in');void box.offsetWidth;box.classList.add('in')}else box.classList.remove('in');
    opts.show(box);if(opts.sound&&!calm())try{opts.sound()}catch(e){}
    setTimeout(()=>{opts.hide(box);setTimeout(next,520)},Math.min(7000,dur(m)))}
  return m=>{if(m===cur||q.includes(m))return;q.push(m);if(q.length>4)q.shift();if(!busy)next()}}
