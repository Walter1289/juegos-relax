/* cerrado.js — cuartos sin vista al exterior (taller de faroles, casa de té, salón del señor).
   Desde dentro no se ve el río, pero el recorte por cámara no lo sabe: el paisaje está delante, tapado por una pared, y se dibujaba entero.
   Aquí la cámara pasa a ver solo la capa CAPA y se apuntan en ella las piezas del cuarto. main.js salta mientras tanto lo que solo sirve al paisaje:
   espejo, refracción, cáusticas, ondas, recorte de plantas y mapa de sombras (se queda el del momento de entrar). */
import {scene,cam} from './core.js';
const CAPA=4,ESPERA=5;   /* unos fotogramas normales al entrar, aún bajo el fundido, para que el mapa de sombras quede centrado aquí */
export const CERR={on:false};
let act=null,n=0,L=[];
const luces=()=>scene.traverse(o=>{if(o.isLight)o.layers.enable(CAPA)});   /* si cambiara el número de luces habría que compilar otros programas */
function apunta({g,v}){/* en el castillo, el cascarón de la torre queda detrás de las paredes del salón */const fuera=new Set(g.userData.cas?Object.values(g.userData.cas.mats):[]),pon=o=>{if(fuera.has(o.material)||o.isInstancedMesh)return;if(!o.isLight&&(o.isMesh||o.isSprite||o.isPoints||o.isLine)&&!(o.layers.mask&1<<CAPA)){o.layers.enable(CAPA);L.push(o)}for(const c of o.children)pon(c)};pon(v.solo==='ref'?v.ref:g)}
function sal(){for(const o of L)o.layers.disable(CAPA);L=[];if(CERR.on){cam.layers.set(0);cam.layers.enable(1)}CERR.on=false;n=0;act=null}
/* c: {g,v} del cuarto en que se está, o null */
export function cerradoPaso(c){if(!c||act&&act.v!==c.v){if(act)sal();if(!c)return}
  if(!act)act={g:c.g,v:c.v};if(++n<ESPERA)return;if(n===ESPERA)luces();if(n===ESPERA||n%30===0)apunta(act);   /* de vez en cuando aparece algo nuevo: una vela, una tablilla */
  if(!CERR.on){cam.layers.set(CAPA);CERR.on=true}}
export const siempre=o=>{if(o)o.layers.enable(CAPA)};
