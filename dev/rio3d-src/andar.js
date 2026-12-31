/* andar.js — ciclo de la marcha de una persona, en metros y sin deslizar los pies.
   u: fase de una pierna 0..1 (0 = el talón toca). Apoyo: talón → planta → el talón se despega y la puntera queda en el suelo → empuje. Vuelo: la rodilla recoge el pie y llega de talón.
   Devuelve en r: z y altura del tobillo, giro del pie (positivo = punta arriba) y giro contrario de la puntera. */
const e=x=>x*x*(3-2*x),TALON=[.045,-.070],BOLA=[-.128,-.066],TOB=.07;
export const zancada=v=>Math.min(1.75,Math.max(.62,.55+.38*v)),apoyo=v=>Math.min(.64,Math.max(.42,.68-.075*v));
const pivota=(r,zc,p,g)=>{const c=Math.cos(g),s=Math.sin(g),z=-p[0],y=-p[1];r.z=zc+p[0]+z*c+y*s;r.y=TOB+p[1]+y*c-z*s};   /* el tobillo gira alrededor del punto que está en el suelo */
export function pisada(r,u,largo,duty,am){u=((u%1)+1)%1;const rec=largo*duty,za=-rec*.46,des=.98;r.punta=0;
  const en=s=>{const zc=za+rec*s;if(s<.16){r.giro=.34*(1-s/.16);pivota(r,zc,TALON,r.giro)}else if(s>.55){r.giro=-des*e((s-.55)/.45);pivota(r,zc,BOLA,r.giro);r.punta=-r.giro*.92}else{r.giro=0;r.z=zc;r.y=TOB}};
  if(u<duty)en(u/duty);
  else{const w=(u-duty)/(1-duty);en(1);const z1=r.z,y1=r.y;en(0);const z0=r.z,y0=r.y,k=e(w);r.z=z1+(z0-z1)*k;r.y=y1+(y0-y1)*k+Math.sin(Math.PI*Math.pow(w,.8))*.075;r.giro=w<.5?-des*(1-e(w/.5)):.34*e((w-.5)/.5);r.punta=w<.3?des*.92*(1-w/.3):0}
  r.z*=am;r.y=TOB+(r.y-TOB)*am;r.giro*=am;r.punta*=am;return r}
