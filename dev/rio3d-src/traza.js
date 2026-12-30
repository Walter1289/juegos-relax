/* traza.js — qué trabajos ocasionales cayeron en cada fotograma. marca(nombre,ms) la llaman los módulos; el medidor la lee (?medir=3) y las pruebas también.
   presupuesto(): reparto común de tiempo para los trabajos por partes (terreno, lugares, oclusión): entre todos no pasan de unos milisegundos por fotograma. */
export const TZ={act:null,n:0};
export const marca=(k,ms=0)=>{if(TZ.act)TZ.act[k]=(TZ.act[k]||0)+ms};
let queda=4;
export const nuevoCuadro=(ms=4)=>{queda=ms;TZ.n++};
/* avanza un generador mientras quede tiempo; devuelve {done,value} como next().
   Si la obra dice 'espera' (la GPU está compilando) se deja para el fotograma siguiente: insistir solo quemaría el presupuesto. */
export function avanza(gen,k,max=99){const t0=performance.now(),tope=Math.min(max,queda-.3);if(queda<=.3)return{done:false};let r;let a=t0;do{r=gen.next();const b=performance.now();if(TZ.paso&&b-a>3)TZ.paso(k,b-a,gen);a=b}while(!r.done&&r.value!=='espera'&&a-t0<tope);const d=performance.now()-t0;queda-=d;marca(k,d);return r}
