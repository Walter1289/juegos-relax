/* carga.js — enlace con shared/carga.js (barra de avance y telón entre juegos) */
const C=()=>window.CARGA;
/* avisa tras unos fotogramas ya dibujados */
let n=0;export const dibujado=()=>n<0;
export const cuadroListo=()=>{if(n<0)return;if(++n>2){n=-1;try{C().listo()}catch(e){}}};
/* con el telón echado nadie ve los fotogramas: se puede armar el lugar con mucho más tiempo por cuadro */
let tapado=!!(typeof window!=='undefined'&&window.CARGA&&window.CARGA.llega);export const cubierto=()=>tapado;
export const abreTelon=()=>{tapado=false;try{C().abre()}catch(e){}};
export const saleHacia=url=>{if(C())C().sale(url);else location.href=url};
/* va trayendo el otro juego mientras caminas, para que al llegar casi todo esté en casa */
const ya=new Set();export const adelanta=url=>{if(ya.has(url))return;ya.add(url);for(const f of['','app.js']){const l=document.createElement('link');l.rel='prefetch';l.href=url+f;document.head.appendChild(l)}};
