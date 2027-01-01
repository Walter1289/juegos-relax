/* Esculpe todas las piezas y las guarda en rio3d-src/escultura-datos.js. Uso: node dev/rio3d-src/esculpido/esculpir.mjs [pieza,pieza]  (sin argumentos: todas)
   Vértice: 3×uint16 posición, 3×int8 normal, 3×uint8 color lineal (oclusión incluida; raíz cuadrada para no perder sombras), uint8 rugosidad. Índices uint16 */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
import {esculpe} from './sdf.mjs';import {PIEZAS as P0} from './piezas.mjs';import {SERES} from './seres.mjs';import {PRYU} from './ryu.mjs';
const PIEZAS={...P0,...SERES,...PRYU};
const D=path.dirname(fileURLToPath(import.meta.url)),OUT=path.join(D,'../escultura-datos.js'),solo=process.argv[2]&&process.argv[2].split(',');
let prev={};if(solo&&fs.existsSync(OUT))prev=(await import('file://'+OUT+'?'+Date.now())).DATOS;const S={};let tot=0,T=0;
for(const [n,p] of Object.entries(PIEZAS)){if(solo&&!solo.includes(n)){S[n]=prev[n];continue}
  const m=esculpe(n,p),nv=m.pos.length/3,lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<nv*3;i++){lo[i%3]=Math.min(lo[i%3],m.pos[i]);hi[i%3]=Math.max(hi[i%3],m.pos[i])}
  const e=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/65535,b=Buffer.alloc(nv*13+(nv&1)+m.ix.length*2);
  for(let i=0;i<nv;i++)for(let k=0;k<3;k++){b.writeUInt16LE(Math.round((m.pos[i*3+k]-lo[k])/e),i*6+k*2);b.writeInt8(Math.round(m.nor[i*3+k]*127),nv*6+i*3+k);b.writeUInt8(Math.round(Math.sqrt(m.col[i*3+k])*255),nv*9+i*3+k)}
  for(let i=0;i<nv;i++)b.writeUInt8(Math.round(m.rug[i]*255),nv*12+i);
  const o=nv*13+(nv&1);m.ix.forEach((v,i)=>b.writeUInt16LE(v,o+i*2));S[n]=[nv,m.ix.length,e,...lo.map(v=>+v.toFixed(5)),b.toString('base64')]}
for(const v of Object.values(S)){tot+=v[6].length;T+=v[1]/3}
fs.writeFileSync(OUT,'/* generado por dev/esculpido/esculpir.mjs — no editar a mano */\nexport const DATOS='+JSON.stringify(S)+';\n');console.log('triángulos',T,'· base64',(tot/1024|0)+' KB');
