/* Datos a la vista: por defecto el juego no muestra contadores, porcentajes ni «siguiente paso».
   Un interruptor en el menú «Más» (compartido por río y cabaña) los muestra si se quieren. */
const K='tomo-datos';
const rd=()=>{try{return localStorage.getItem(K)==='1'}catch(e){return false}};
const css=document.createElement('style');
css.textContent='body:not(.datos) #hl .pill:nth-child(2),body:not(.datos) #next,body:not(.datos) #places-row,body:not(.datos) .bar,body:not(.datos) #pct,body:not(.datos) #mats,body:not(.datos) #nextb{display:none!important}';
document.head.appendChild(css);
const apply=on=>document.body.classList.toggle('datos',on);
const ini=()=>apply(rd());
document.body?ini():addEventListener('DOMContentLoaded',ini);
export function datosBtn(menu,cls){
  if(!menu||menu.querySelector('#datosB'))return;
  const b=document.createElement('button');b.type='button';b.id='datosB';if(cls)b.className=cls;
  const lab=()=>{b.textContent='Datos: '+(rd()?'sí':'no')};lab();
  b.onclick=e=>{e.stopPropagation();const on=!rd();try{localStorage.setItem(K,on?'1':'0')}catch(x){}apply(on);lab()};
  menu.appendChild(b);return b;
}
