/* Clip del encargo: pequeño gesto visible sobre el lugar mientras la cámara lo rodea (se puede saltar con un toque, como al descubrirlo).
   'rise': destellos que suben (linternas, luciérnagas, deseos) · 'fall': hojas, pétalos o nieve que caen. Un solo grupo de sprites, reutilizado. */
import * as THREE from 'three';
import {glowTex,scene} from './core.js';
const N=26;let pool=null,on=false;
const _o=[];for(let i=0;i<N;i++){const a=i*2.399963,r=1.2+((i*37)%100)/100*4.2;_o.push({x:Math.cos(a)*r,z:Math.sin(a)*r,ph:((i*61)%100)/100,sz:.55+((i*29)%100)/100*.7,dr:i*1.7})}
function build(){pool=_o.map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true,opacity:0}));s.visible=false;s.renderOrder=9;scene.add(s);return s})}
/* c: S.cine (con c.err = datos del encargo); f: punto del lugar en el mundo; w: fundido de entrada y salida (0..1) */
export function errandFx(c,f,w){
  if(!pool)build();on=true;const e=c.err,n=Math.min(N,e.n||14),rise=e.mode==='rise',col=((e.col[0]<<16)|(e.col[1]<<8)|e.col[2]);
  for(let i=0;i<N;i++){const s=pool[i];if(i>=n){s.visible=false;continue}
    const o=_o[i],L=(c.t*(rise?.22:.3)+o.ph)%1,a=Math.sin(Math.PI*L);
    s.visible=true;s.layers.set(rise?0:1);s.material.color.setHex(col);s.material.opacity=Math.min(1,a*(rise?.95:.85)*w);
    const drift=Math.sin(c.t*.8+o.dr)*(rise?.5:.9);
    s.position.set(f.x+o.x+drift,f.y+(rise?.3+L*6.5:7.5-L*7.5),f.z+o.z+Math.cos(c.t*.7+o.dr)*.5);
    s.scale.setScalar(o.sz*(rise?.9:.7)*(rise?1:1.1))}
}
export function errandFxOff(){if(!on)return;on=false;if(pool)for(const s of pool)s.visible=false}
