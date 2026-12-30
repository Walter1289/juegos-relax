/* Piezas de los lugares: cajas/cilindros/brillos, objetos japoneses tradicionales, garza, materiales y fusión de mallas (optimizeLM/disposeLM). */
import {TONO,TONOGLSL} from '../tono.js';
import {pon,tinta,serMat} from '../escultura.js';
import {veg} from '../pbr.js';
import {proyecta} from '../sombras.js';
import {aoSuelta} from '../oclusion.js';
import {natural} from '../noise.js';
import {bordes} from '../sdf.js';
import {formaUV,roca,malSoga,shide} from './rocas.js';
import {patina,yukimi} from './monumentos.js';
import {firma,colorAVertice,enBlanco,toonGrad,bake,tex,DENS,lumpy,n3,tierGeo} from '../style.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MT,spr,glowTex} from './core.js';
import {reedM} from './props.js';
import {lmG,lmAnim} from './lm-data.js';
import {hash} from './util.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
const _UPH=new THREE.Vector3(0,1,0);
/* ---- primitivas ---- */
/* madera y piedra lisas: por su color se reconoce el material y recibe textura (y con ella relieve, ver relieve.js) a escala real.
   Va por color y no por tamaño: así las piezas de un mismo color siguen fundiéndose en una sola malla. */
const _hs={},_kc=new Map(),_c0=new THREE.Color();
const kindOf=c=>{let k=_kc.get(c);if(k===undefined){_c0.set(c).getHSL(_hs,THREE.SRGBColorSpace);const{h,s,l}=_hs;k=s<.1&&l>.36&&l<.76?'hewn':h>.012&&h<.12&&s>.12&&s<.42&&l>.14&&l<.62?'wood':null;_kc.set(c,k)}return k};
/* la textura oscurece un poco: se compensa para conservar el color elegido */
const matK=(c,k)=>{const m=MT(c,{map:tex(k)});m.color.multiplyScalar(k==='hewn'?1.2:1.14);return m};
/* UV en metros, con la veta siempre a lo largo del lado más largo de cada cara; el corrimiento evita que dos piezas salgan iguales */
export const grainUV=(g,w,h,d,dens,sh)=>{const uv=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++){const[a,b]=D[f],sw=b>a;for(let i=0;i<4;i++){const q=f*4+i,u=uv.getX(q)*a*dens,v=uv.getY(q)*b*dens;uv.setXY(q,(sw?v:u)+sh,(sw?u:v)+sh*1.7)}}};
const cylUV=(g,r,h,dens,sh)=>{const uv=g.attributes.uv,n=g.parameters.radialSegments+1,cu=Math.max(1,Math.round(6.283*r*dens));for(let i=0;i<n*2;i++)uv.setXY(i,uv.getY(i)*h*dens+sh,uv.getX(i)*cu)};
export const bx=(g,w,h,d,c,x,y,z,o)=>{const k=o?null:kindOf(c),q=bordes(new THREE.BoxGeometry(w,h,d).clone(),w,h,d,(!!o&&h>1&&(o.map===tex('rock')||o.map===tex('stone')))||(k==='hewn'&&h>1.1&&Math.max(w,d)>2.4));if(k)grainUV(q,w,h,d,DENS[k],hash(x*1.3+z,y+w));const m=new THREE.Mesh(q,k?matK(c,k):MT(c,o));m.position.set(x,y,z);g.add(m);return m};
export const cyl=(g,r1,r2,h,c,x,y,z,seg=7,o)=>{const k=o?null:kindOf(c),q=new CylinderGeometry(r1,r2,h,seg);if(k)cylUV(q,Math.max(r1,r2),h,DENS[k],hash(x*1.3+z,y+h));const m=new THREE.Mesh(q,k?matK(c,k):MT(c,o));m.position.set(x,y,z);g.add(m);return m};
export const gl=(g,col,sz,x,y,z,base=.7)=>{const s=spr(col,sz);s.position.set(x,y,z);s.userData.base=base;g.add(s);lmG.push(s);return s};
const kTex=new Map();
export function kanjiTex(ch,bg,fg,wp=64,hp=256){const key=ch+bg+wp;if(kTex.has(key))return kTex.get(key);const c=document.createElement('canvas');c.width=wp;c.height=hp;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,wp,hp);x.fillStyle=fg;x.fillRect(0,0,wp,5);x.fillRect(0,hp-5,wp,5);
  const fs=Math.min(wp*.72,hp/Math.max(1,[...ch].length)*.8);x.font='bold '+fs+'px "Hiragino Mincho ProN","Noto Serif CJK JP","Yu Mincho","MS Mincho",serif';x.textAlign='center';x.textBaseline='middle';
  const n=[...ch].length;[...ch].forEach((cc,i)=>x.fillText(cc,wp/2,hp/(n*2)+i*hp/n));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;kTex.set(key,t);return t}
export function nobori(g,gy,x,z,ch,bg){const y=gy(x,z),h=new THREE.Group();h.position.set(x,y,z);g.add(h);cyl(h,.07,.09,6.4,0x4a3a32,0,3.2,0,5);bx(h,1.3,.09,.09,0x4a3a32,.62,6.0,0);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(1.15,4.4),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:kanjiTex(ch,bg,'#f6efe0'),side:THREE.DoubleSide}));b.userData.noMerge=true;b.position.set(.62,3.75,0);h.add(b);h.userData.sw=1;lmAnim.push({b,ph:x});return h}
/* piedra labrada para las tallas: picado fino y liquen */
export const piedra=(c=0xa8a6a2)=>veg(MT(c),'roca',1.2);
export function tourou(g,gy,x,z,sc=1,tipo){const h=new THREE.Group(),S=Math.round(x*17+z*31),az=i=>hash(S,i+700);h.position.set(x,gy(x,z),z);h.scale.setScalar(sc*(.95+az(1)*.1));g.add(h);const st=0xa8a6a2;
  if(tipo==='yukimi'){const LZ=new THREE.MeshBasicMaterial({color:0xffd9a0}),[,hl]=yukimi(h,0,0,0,1.25,S,()=>piedra(st),LZ);patina(h,{edad:.45+az(2)*.5,seed:S%97,alto:2});gl(h,0xffc77a,2.2,0,hl*1.25,0,.8);return h}
  h.rotation.set((az(3)-.5)*.045,Math.floor(az(4)*4)*Math.PI/2,(az(5)-.5)*.045);   /* el suelo cede un poco con los años */
  pon(h,'farol',piedra(st));   /* tallado: esculpido/piezas.mjs */
  bx(h,.34,.34,.5,0xffd9a0,0,2.06,0).material=new THREE.MeshBasicMaterial({color:0xffd9a0});bx(h,.5,.34,.34,0xffd9a0,0,2.06,0).material=new THREE.MeshBasicMaterial({color:0xffd9a0});
  patina(h,{edad:.3+az(2)*.65,seed:S%97,alto:2.6});gl(h,0xffc77a,2.6,0,2.05,0,.8);return h}
function shimenawa(g,gy,hwv,z){for(const sd of[-1,1])cyl(g,.22,.3,10,0x6a4a3a,sd*(hwv+1.6),gy(sd*(hwv+1.6),z)+4.6,z,7);
  const L=hwv*2+3.2;const rp=cyl(g,.12,.12,L,0xe6d8a0,0,8.6,z,6);rp.rotation.z=Math.PI/2;
  for(let i=0;i<12;i++){const t=(i+.5)/12,x=-L/2+t*L;const sh=new THREE.Mesh(new THREE.PlaneGeometry(.42,1),new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,side:THREE.DoubleSide}));sh.position.set(x,7.9,z);sh.rotation.set(0,0,(i%2?.18:-.18));g.add(sh)}
  for(const sd of[-1,1]){const tl=new THREE.Mesh(new ConeGeometry(.3,1,6),MT(0xe6d8a0));tl.position.set(sd*(hwv*.5),7.8,z);tl.rotation.x=Math.PI;g.add(tl)}}
export function signs(g,gy,hwv,ch,rope,bg){for(const sd of[-1,1]){nobori(g,gy,sd*(hwv+1.6),54,ch,bg);nobori(g,gy,sd*(hwv+3.6),49,ch,bg);tourou(g,gy,sd*(hwv+2.8),42)}if(rope)shimenawa(g,gy,hwv,37)}
/* ---- tejado japonés: faldón cóncavo (suave en el alero, empinado arriba), esquinas levantadas, canto con grosor y cumbrera.
   w×d es la planta del alero, h la altura; con w≠d sale a cuatro aguas con cumbrera. Se ve por debajo (doble cara). ---- */
export function roofGeo(w,d,h,o={}){const ns=o.ns||4,nv=o.nv||3,lift=o.lift==null?h*.3:o.lift,th=o.th==null?Math.min(.22,h*.12):o.th,cc=o.concave||1.7,
  rl=Math.max(0,(w-d)/2)*(o.ridge==null?.85:o.ridge),rz=Math.max(0,(d-w)/2)*(o.ridge==null?.85:o.ridge),top=o.top||0;
  const per=[];for(const [x0,z0,x1,z1] of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])for(let i=0;i<ns;i++){const t=i/ns;per.push([(x0+(x1-x0)*t)*w/2,(z0+(z1-z0)*t)*d/2])}
  const n=per.length,pos=[],uv=[],idx=[];let acc=0;
  for(let i=0;i<=n;i++){const [ex,ez]=per[i%n],c=Math.abs(ex)/(w/2)*Math.abs(ez)/(d/2),c2=c*c;if(i>0){const q=per[i-1];acc+=Math.hypot(ex-q[0],ez-q[1])}
    const tx=Math.max(-rl-top,Math.min(rl+top,ex)),tz=Math.max(-rz-top,Math.min(rz+top,ez)),k=1+.05*c2;
    pos.push(ex*k,-th+lift*c2,ez*k);uv.push(acc*.5,-.1);                                             // canto inferior del alero
    for(let j=0;j<=nv;j++){const v=j/nv;pos.push(ex*k+(tx-ex*k)*v,h*Math.pow(v,cc)+lift*c2*Math.pow(1-v,3),ez*k+(tz-ez*k)*v);uv.push(acc*.5,v*Math.hypot(w,d)*.35)}}
  const R=nv+2;for(let i=0;i<n;i++)for(let j=0;j<R-1;j++){const a=i*R+j,b=(i+1)*R+j;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
export const roofMat=(col,kind='shingle')=>MT(col,{side:THREE.DoubleSide,map:tex(kind)});
/* tejado apoyado en y (base del alero); cumbrera con remates si la planta es alargada */
export function hipRoof(g,w,d,h,y,col,o={}){const m=new THREE.Mesh(roofGeo(w,d,h,o),roofMat(col,o.kind));m.position.set(o.x||0,y,o.z||0);g.add(m);
  const rl=Math.max(0,(w-d)/2)*(o.ridge==null?.85:o.ridge),rz=Math.max(0,(d-w)/2)*(o.ridge==null?.85:o.ridge),rc=o.ridgeCol==null?0x3a3640:o.ridgeCol;
  if(rl>0||rz>0){const L=(rl||rz)*2+.5,b=bx(g,rl?L:.32,.26,rl?.32:L,rc,o.x||0,y+h+.06,o.z||0);void b;
    /* onigawara: el ogro que cierra la cumbrera y aleja lo malo */
    for(const sd of[-1,1])pon(g,'oni',MT(rc),(o.x||0)+(rl?sd*(L/2+.02):0),y+h-.1,(o.z||0)+(rl?0:sd*(L/2+.02)),.92,rl?sd*Math.PI/2:sd>0?0:Math.PI)}
  return m}
/* compatibilidad: R y hh como el cono de antes (R = radio de un cono de 4 lados girado 45°, centrado en y) */
export function roof(g,R,hh,y,col,sq=1){return hipRoof(g,R*1.414,R*1.414*sq,hh,y-hh/2,col,{lift:hh*.3})}
/* viga curva (se levanta hacia las puntas) para torii y aleros */
export function beamGeo(len,h,d,rise,flare=.2){const g=new THREE.BoxGeometry(len,h,d,10,1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),t=2*x/len,y=p.getY(i);p.setXY(i,x+Math.sign(x)*(y+h/2)*flare*Math.abs(t),y+rise*t*t)}g.computeVertexNormals();return g}
/* cojín de musgo o nieve: bulto redondo */
function bulto(r,seed=0,det=1,sy=1){const g=lumpy(new THREE.IcosahedronGeometry(r,det),.26,1.25/r,seed,.9),p=g.attributes.position,st=r*.42;
  for(let i=0;i<p.count;i++){const y=p.getY(i);p.setY(i,(y*.45+Math.round(y/st)*st*.55)*sy)}g.computeVertexNormals();return g}
/* solo la forma (rocas.js), con UV, para materiales con textura propia */
export const rockGeo=(r,seed=0,det,sy=1)=>formaUV(r,seed,{sy,tipo:sy<.45?'laja':'penasco'});
/* las rocas verdes son cojines de musgo; las casi blancas, de nieve */
const verde=c=>{const q=new THREE.Color(c);return q.g>q.r*1.12&&q.g>q.b*1.12};
const nevada=c=>(c>>16&255)>232&&(c&255)>232;
export const rock=(g,r,c,x,y,z,seed=0,sy=1,det=1)=>{if(!verde(c)&&!nevada(c))return roca(g,r,c,x,y,z,seed,{sy,tipo:sy<.45?'laja':'penasco',musgo:sy<.45?0:.25});
  const m=new THREE.Mesh(bulto(r,seed,det,sy),verde(c)?veg(MT(c),'musgo'):MT(c));m.position.set(x,y,z);m.rotation.y=seed*1.7;g.add(m);return m};
/* torii estilo myōjin: pilares que se inclinan hacia dentro y se afinan arriba, nuki con cuñas, placa central,
   y shimagi + kasagi curvos que se levantan en las puntas. o.w: medio ancho entre pilares; o.water: sin basa (pies en el agua); o.rope: shimenawa */
/* pilar con éntasis: engorda hacia el pie en curva y conserva las hachuelas de la labra (diez caras, varios anillos para la pátina) */
const fuste=(h,W,sd,col)=>{const m=cyl(h,.24,.34,6.3,col,sd*(W+.1),3.05,0,10),g=new THREE.CylinderGeometry(1,1,6.3,10,7,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=.5-p.getY(i)/6.3,r=.235+.055*Math.sin(t*1.5)+.055*t*t*t;p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)}g.computeVertexNormals();m.geometry.dispose();m.geometry=g;return m};
export function torii(g,x,y,z,sc,col,o={}){const h=new THREE.Group(),W=o.w||2.2,dk=0x2c2a2e;h.position.set(x,y,z);h.scale.setScalar(sc);g.add(h);
  [-1,1].forEach(sd=>{const p=fuste(h,W,sd,col);p.rotation.z=sd*.035;
    if(o.water){cyl(h,.37,.39,1.5,dk,sd*(W+.2),.2,0,10)}else{cyl(h,.5,.58,.34,0xb9b5ad,sd*(W+.2),.17,0,10);cyl(h,.4,.44,.36,0xa6a29a,sd*(W+.2),.5,0,10)}
    for(const q of[-1,1])bx(h,.12,.22,.5,col,sd*W+q*.42,4.75,0)});
  bx(h,W*2+1.7,.34,.34,col,0,4.75,0);bx(h,.46,.82,.3,col,0,5.33,0);bx(h,.74,.96,.07,dk,0,5.33,.19);bx(h,.56,.78,.03,0xd9a85a,0,5.33,.235);
  const sm=new THREE.Mesh(beamGeo(W*2+2.5,.36,.5,.34,.25),MT(col));sm.position.y=5.92;h.add(sm);
  const ks=new THREE.Mesh(beamGeo(W*2+3.3,.3,.74,.46,.4),MT(dk));ks.position.y=6.27;h.add(ks);
  const kc=new THREE.Mesh(beamGeo(W*2+3.5,.07,.86,.5,.4),MT(0x45414a));kc.position.y=6.47;h.add(kc);
  patina(h,{edad:o.edad==null?.25+hash(Math.round(x*7+z*13),770)*.6:o.edad,seed:Math.round(x*3+z*5)%89,alto:6.4,suelo:o.water?.6:0});
  if(o.rope){const V=[];for(let i=0;i<=8;i++){const t=i/8*2-1;V.push(new THREE.Vector3(t*W,4.2-.45*(1-t*t),0))}malSoga(h,V,.085);
    for(const t of[-.6,-.2,.2,.6])shide(h,t*W,4.12-.45*(1-t*t),.03,0,.5)}
  return h}
/* garceta de ~1,05 m a escala 1 (antes medía 3 m): patas con rodilla, cuerpo inclinado con alas plegadas y plumas de cola,
   cuello en S, cabeza con pico de daga, ojo y penacho. El cuello y la cabeza van en una sola malla animable (nk). */
const GARM=serMat(toonGrad);
export function mkHeron(sc,ph){const h=new THREE.Group(),w=0xf6f3ee,w2=0xe2ddd2,dk=0x3d3a36;
  const sp=(par,c,r,sx,sy,sz,x,y,z,rx)=>{const m=new THREE.Mesh(new SphereGeometry(r,10,8),MT(c));m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(rx)m.rotation.x=rx;par.add(m);return m};
  const sg=(par,c,a,b,r0,r1,n)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=new THREE.Mesh(new CylinderGeometry(r1,r0,A.distanceTo(B),n||5,1),MT(c));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_UPH,B.sub(A).normalize());par.add(m);return m};
  [-1,1].forEach(sd=>{sg(h,dk,[sd*.045,-.1,.03],[sd*.045,.22,-.03],.012,.014,4);sg(h,dk,[sd*.045,.22,-.03],[sd*.05,.46,.03],.014,.022,4)});
  h.add(new THREE.Mesh(tinta('garzaCuerpo',[w,w2],{mate:.7}),GARM));
  const nk=new THREE.Group();nk.userData.noMerge=true;nk.position.set(0,.64,.2);h.add(nk);
  {const c=new THREE.Mesh(tinta('garzaCuello',[w,0xe3a24a,0x1c1a1a],{mate:.55}),GARM);c.userData.noMerge=true;nk.add(c)}
  h.scale.setScalar(sc);lmAnim.push({nk,ph});return h}
/* cortina de la cascada: lámina que se abomba hacia fuera y se ensancha al caer */
export function fallGeo(w,h,bulge=.5,spread=.18){const g=new THREE.PlaneGeometry(w,h,8,10),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),f=.5-y/h,u=2*x/w;p.setXYZ(i,x*(1+spread*f),y,bulge*(1-u*u)*(.35+.65*f)+f*f*bulge*.8)}g.computeVertexNormals();return g}
/* halos: el color de cada uno es parejo (la textura solo aporta la transparencia), así que su conversión y su mapeo tonal se hacen por vértice y no por píxel.
   Y son octógonos: las esquinas del cuadrado eran un 17 % de píxeles transparentes */
export const haloGeo=()=>{const P=[],U=[],I=[];for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,x=Math.cos(a)*.541196,y=Math.sin(a)*.541196;P.push(x,y,0);U.push(x+.5,y+.5);if(i>1)I.push(0,i-1,i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
export const glowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{map:{value:glowTex},k:{value:1},tmP:TONO.P},
  vertexShader:'attribute vec3 iC;attribute float iS;attribute vec3 iCol;attribute float iB;uniform float k;varying vec2 vU;varying vec3 vCol;varying float vA;'+TONOGLSL+'void main(){vU=uv;vCol=tono(mix(pow(iCol,vec3(.41666))*1.055-.055,iCol*12.92,vec3(lessThanEqual(iCol,vec3(.0031308)))));vA=iB*(.3+.7*k);vec4 mv=modelViewMatrix*vec4(iC,1.);vA*=smoothstep(.12,.55,-mv.z/iS);/* un halo que casi toca la cámara se cortaría en línea recta contra el suelo */mv.xy+=position.xy*iS;gl_Position=projectionMatrix*mv;if(vA<.004)gl_Position=vec4(2.,2.,2.,1.);}',
  fragmentShader:'uniform sampler2D map;varying vec2 vU;varying vec3 vCol;varying float vA;void main(){gl_FragColor=vec4(vCol,texture2D(map,vU).a*vA);}'});
const _inv=new THREE.Matrix4(),_v=new THREE.Vector3();
export function optimizeLM(g){const f=fundeLM(g);while(!f.next().done);return g}
const nat0=m=>!!m.userData.nat;
/* une los vértices repetidos (misma posición, normal y color). El follaje y el musgo nacen sin índice: así cuestan entre un tercio y un sexto */
function suelda(g){const N=Object.keys(g.attributes).map(k=>[k,g.attributes[k]]),n=g.attributes.position.count,Z=N.map(([k,a])=>[k,a.array,a.itemSize,k==='position'?1e3:k==='normal'?60:200]),T=new Int32Array(n*2+17).fill(-1),M=T.length,I=new Uint32Array(n),U=[];
  const igual=(a,b)=>{for(const [,q,s,e] of Z)for(let c=0;c<s;c++)if(Math.round(q[a*s+c]*e)!==Math.round(q[b*s+c]*e))return false;return true};
  for(let i=0;i<n;i++){let h=0;const p=Z[0];for(const [,q,s,e] of Z)for(let c=0;c<s;c++)h=(Math.imul(h,31)+Math.round(q[i*s+c]*e))|0;let j=(h>>>0)%M;while(T[j]>=0&&!igual(U[T[j]],i))j=(j+1)%M;if(T[j]<0){T[j]=U.length;U.push(i)}I[i]=T[j]}
  const r=new THREE.BufferGeometry();for(const [k,q,s] of Z){const a=new Float32Array(U.length*s);for(let i=0;i<U.length;i++)for(let c=0;c<s;c++)a[i*s+c]=q[U[i]*s+c];r.setAttribute(k,new THREE.BufferAttribute(a,s))}r.setIndex(new THREE.BufferAttribute(I,1));return r}
/* une mallas con los mismos atributos copiando unos miles de vértices por paso; mergeGeometries lo haría todo en uno */
function* une(G){const K=Object.keys(G[0].attributes);if(G.some(x=>!x.index||Object.keys(x.attributes).length!==K.length||K.some(k=>!x.attributes[k])))return mergeGeometries(G);
  let n=0,m=0;for(const x of G){n+=x.attributes.position.count;m+=x.index.count}const r=new THREE.BufferGeometry(),I=n>65535?new Uint32Array(m):new Uint16Array(m),D=K.map(k=>{const a=G[0].attributes[k];return[k,new Float32Array(n*a.itemSize),a.itemSize]});yield;
  let o=0,q=0,c=0;for(const x of G){const v=x.attributes.position.count,ix=x.index.array;for(const [k,d,s] of D){const a=x.attributes[k];if(a.normalized||!(a.array instanceof Float32Array)){for(let i=0;i<v;i++)for(let j=0;j<s;j++)d[(o+i)*s+j]=a.getComponent(i,j)}else d.set(a.array.length===v*s?a.array:a.array.subarray(0,v*s),o*s)}
    for(let i=0;i<ix.length;i++)I[q+i]=ix[i]+o;o+=v;q+=ix.length;if((c+=v)>5000){c=0;yield}}
  for(const [k,d,s] of D)r.setAttribute(k,new THREE.BufferAttribute(d,s));r.setIndex(new THREE.BufferAttribute(I,1));return r}
/* grupo pequeño que se mueve entero (campanilla, pez, rana, flecha): sus piezas opacas pasan a una malla por acabado. quedan: las que se animan aparte.
   Tampoco dan sombra: son demasiado pequeñas para el mapa y cada una costaba otra orden de dibujo */
export function compacta(g,quedan=[]){const B=new Map();for(const o of [...g.children]){if(!o.isMesh||quedan.includes(o)||!o.material.isMeshToonMaterial||o.material.transparent)continue;o.updateMatrix();let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal'&&!(k==='color'&&o.material.vertexColors))q.deleteAttribute(k);if(o.material.map)continue;
    q.applyMatrix4(o.matrix);colorAVertice(q,o.material);const k=firma(o.material);let b=B.get(k);if(!b)B.set(k,b={m:enBlanco(o.material),G:[]});b.G.push(q);g.remove(o);o.geometry.dispose();o.material.dispose()}
  for(const {m,G} of B.values()){const w=new THREE.Mesh(mergeGeometries(G),m);w.userData.noMerge=true;g.add(w);G.forEach(q=>q.dispose())}g.userData.sinSombra=true;return g}
export function* fundeLM(g){
  g.updateMatrixWorld(true);_inv.copy(g.matrixWorld).invert();
  const buckets=new Map(),glows=[],gone=[],todos=[];g.traverse(o=>todos.push(o));let nv=0;
  obj:for(const o of todos){
    if(o.isSprite&&o.userData.base!=null){glows.push(o);continue}
    if(!o.isMesh||o.isInstancedMesh||o.material.isShaderMaterial||!o.material.isMaterial)continue;
    for(let p=o;p&&p!==g;p=p.parent)if(p.userData.noMerge)continue obj;
    const mt=o.material,key=firma(mt),nat=!!mt.userData.nat;
    let geo=o.geometry;geo=geo.clone();if(!geo.index&&mt.defines&&'VEG'in mt.defines&&!mt.map&&geo.attributes.normal&&geo.attributes.position.count>90){geo.deleteAttribute('uv');geo=suelda(geo)}if(!geo.index){const n=geo.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;geo.setIndex(new THREE.BufferAttribute(a,1))}   /* con índice: los vértices compartidos se calculan una vez */
    for(const n of Object.keys(geo.attributes))if(n!=='position'&&n!=='normal'&&n!=='uv'&&!(n==='color'&&mt.vertexColors)&&!(n==='aRug'&&mt.defines&&'RUG'in mt.defines)&&n!=='aBor'&&!(n==='aHoja'&&mt.defines&&'HOJA'in mt.defines))geo.deleteAttribute(n);
    if(!geo.attributes.normal)geo.computeVertexNormals();if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    geo.applyMatrix4(_inv.clone().multiply(o.matrixWorld));if(!nat)colorAVertice(geo,mt);
    if(geo.attributes.aBor){_v.setFromMatrixScale(o.matrixWorld);const e=Math.cbrt(Math.abs(_v.x*_v.y*_v.z)),a=geo.attributes.aBor.array;if(Math.abs(e-1)>.02)for(let i=0;i<a.length;i++)if(Math.abs(a[i])<98)a[i]*=e}
    let b=buckets.get(key);if(!b){b={mat:nat?mt:enBlanco(mt),geos:[]};buckets.set(key,b)}b.geos.push(geo);gone.push(o);if((nv+=geo.attributes.position.count)>600){nv=0;yield}}
  for(const o of gone){if(o.parent)o.parent.remove(o);o.geometry.dispose();if(o.material.dispose&&!o.material.userData.fijo&&![...buckets.values()].some(b=>b.mat===o.material))o.material.dispose()}
  for(const b of buckets.values()){yield;if(b.geos.some(x=>x.attributes.aBor)){if(!nat0(b.mat)&&b.mat.isMeshToonMaterial){b.mat.defines=Object.assign({},b.mat.defines,{SDF:''});for(const x of b.geos)if(!x.attributes.aBor)x.setAttribute('aBor',new THREE.BufferAttribute(new Float32Array(x.attributes.position.count*4).fill(99),4))}else for(const x of b.geos)x.deleteAttribute('aBor')}
    const mg=yield* une(b.geos);b.geos.forEach(x=>x.dispose());if(!mg)continue;const me=new THREE.Mesh(mg,b.mat);g.add(me);(g.userData.solido||(g.userData.solido=[])).push(me)}
  if(glows.length){const n=glows.length,q=haloGeo(),ig=new THREE.InstancedBufferGeometry();ig.index=q.index;ig.setAttribute('position',q.attributes.position);ig.setAttribute('uv',q.attributes.uv);
    const C=new Float32Array(n*3),S=new Float32Array(n),L=new Float32Array(n*3),B=new Float32Array(n);
    glows.forEach((s,i)=>{_v.setFromMatrixPosition(s.matrixWorld).applyMatrix4(_inv);C.set([_v.x,_v.y,_v.z],i*3);S[i]=s.scale.x;L.set([s.material.color.r,s.material.color.g,s.material.color.b],i*3);B[i]=s.userData.base;
      if(s.parent)s.parent.remove(s);s.material.dispose()});
    ig.setAttribute('iC',new THREE.InstancedBufferAttribute(C,3));ig.setAttribute('iS',new THREE.InstancedBufferAttribute(S,1));ig.setAttribute('iCol',new THREE.InstancedBufferAttribute(L,3));ig.setAttribute('iB',new THREE.InstancedBufferAttribute(B,1));ig.instanceCount=n;
    const gm=new THREE.Mesh(ig,glowMat);gm.userData.halos={C,S,B};gm.frustumCulled=false;gm.renderOrder=4;g.add(gm)}
  yield;proyecta(g);yield* aligera(g);return g}
/* Versión para lejos: los vértices que caen en la misma celda (22 cm; 75 cm en musgo y matas, que son bultos blandos) y miran al mismo lado se juntan en uno, y las caras que quedan sin área se van
   (barandas, hojas, molduras que a 100 m miden menos de un píxel). Usa los mismos vértices: solo añade otro índice detrás del completo, y landmarks.js elige
   qué tramo se dibuja. Ni mallas ni órdenes nuevas. */
function* aligera(g,L=g.userData.solido||[]){const T=[];for(const m of L){T.push(...yield* parte(g,m));yield}for(const m of T){const G=m.geometry,ix=G.index,n0=ix?ix.count:0;if(n0<4500||m.material.transparent||m.userData.lod)continue;yield;
  const CEL=m.material.defines&&'VEG'in m.material.defines?.75:.22,p=G.attributes.position.array,q=G.attributes.normal.array,nv=p.length/3,M=new Map(),rep=new Uint32Array(nv),cel=new Float64Array(nv),I=ix.array;
  for(let e=0;e<n0;e++){if(e%9000===8999)yield;const i=I[e];if(cel[i])continue;const j=i*3,c=(Math.round(p[j]/CEL)+2048)*16777216+(Math.round(p[j+1]/CEL)+2048)*4096+Math.round(p[j+2]/CEL)+2049,x=q[j],y=q[j+1],z=q[j+2],a=Math.abs(x),b=Math.abs(y),d=Math.abs(z),k=c*8+(b>=a&&b>=d?(y>0?0:1):a>d?(x>0?2:3):z>0?4:5);
    cel[i]=c;const r=M.get(k);if(r===undefined){M.set(k,i);rep[i]=i}else rep[i]=r}
  yield;const out=[];for(let i=0;i<n0;i+=3){if(i%24000===0)yield;const a=I[i],b=I[i+1],c=I[i+2],A=cel[a],B=cel[b],C=cel[c];if(A!==B&&B!==C&&A!==C)out.push(rep[a],rep[b],rep[c])}
  if(out.length>n0*.75)continue;const J=new Uint32Array(n0+out.length);J.set(I);J.set(out,n0);G.setIndex(new THREE.BufferAttribute(J,1));G.setDrawRange(0,n0);if(!G.boundingSphere)G.computeBoundingSphere();
  m.userData.lod={n:n0,l:out.length,lejos:false};(g.userData.lods||(g.userData.lods=[])).push(m)}}
/* una malla grande y larga (la aldea entera, el castillo) nunca queda fuera de cámara ni "lejos": se reparte en tramos de unos 28 m a lo largo.
   Cada tramo lleva su índice y su caja, y comparten los vértices en la GPU; lo que queda a la espalda deja de calcularse */
function* parte(g,m){const G=m.geometry,ix=G.index;if(!ix||ix.count<30000||m.userData.lod||m.userData.tramo||m.material.transparent)return[m];if(!G.boundingBox)G.computeBoundingBox();const B=G.boundingBox,sx=B.max.x-B.min.x,sz=B.max.z-B.min.z,e=sx>sz?0:2,l=Math.max(sx,sz),K=Math.min(4,Math.round(l/32));if(K<2)return[m];
  const p=G.attributes.position.array,I=ix.array,o0=e?B.min.z:B.min.x,S=Array.from({length:K},()=>[]);for(let i=0;i<ix.count;i+=3){if(i%24000===23997)yield;const c=(p[I[i]*3+e]+p[I[i+1]*3+e]+p[I[i+2]*3+e])/3;S[Math.max(0,Math.min(K-1,(c-o0)/l*K|0))].push(I[i],I[i+1],I[i+2])}
  const R=[];for(const s of S){if(!s.length)continue;yield;const n=new THREE.BufferGeometry();for(const a of Object.keys(G.attributes))n.setAttribute(a,G.attributes[a]);n.setIndex(new THREE.BufferAttribute(new Uint32Array(s),1));const b=new THREE.Box3();{let n=0;for(const i of s){b.expandByPoint(_v.set(p[i*3],p[i*3+1],p[i*3+2]));if(++n%24000===0)yield}}n.boundingBox=b;n.boundingSphere=b.getBoundingSphere(new THREE.Sphere());
    const w=R.length?new THREE.Mesh(n,m.material):m;if(R.length){w.position.copy(m.position);w.quaternion.copy(m.quaternion);w.scale.copy(m.scale);w.layers.mask=m.layers.mask;w.castShadow=m.castShadow;w.receiveShadow=m.receiveShadow;w.renderOrder=m.renderOrder;w.frustumCulled=m.frustumCulled;w.visible=m.visible;Object.assign(w.userData,m.userData);m.parent.add(w)}else m.geometry=n;w.userData.tramo=true;R.push(w)}
  const so=g.userData.solido;if(so&&so.includes(m))so.push(...R.slice(1));return R}
/* también las mallas grandes que no pasan por fundeLM (el castillo llega fundido de batch.js) */
export function* aligeraTodo(g){const L=[],F=a=>a&&a.array instanceof Float32Array;g.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!m.material.isShaderMaterial&&m.geometry.index&&F(m.geometry.attributes.normal)&&F(m.geometry.attributes.position))L.push(m)});yield* aligera(g,L)}
export function disposeLM(g){aoSuelta(g);const sh=new Set([glowMat,reedM.material]);
  g.traverse(o=>{if(o.isInstancedMesh&&o.userData.keep){o.dispose();return}
    if(o.geometry)o.geometry.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(x=>{if(!sh.has(x)&&!x.userData.comp)x.dispose()})});
  for(let i=lmAnim.length-1;i>=0;i--){const q=lmAnim[i],ob=q.b||q.nk;let p=ob;while(p&&p!==g)p=p.parent;if(p===g)lmAnim.splice(i,1)}
  for(let i=lmG.length-1;i>=0;i--){let p=lmG[i];while(p&&p!==g)p=p.parent;if(p===g)lmG.splice(i,1)}}

/* la cabaña del acantilado a escala de paisaje: risco, terraza sobre pilotes, ventanas encendidas, pinos y un cerezo */
export function farCabin(c,k,crag=true){
if(crag){/* risco: columna de roca con estratos y cornisas, más ancha abajo, con un sombrero de hierba irregular */
  const rk=new CylinderGeometry(5.3,9.2,12,11,6),p=rk.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),rr=Math.hypot(x,z);if(rr<.01)continue;const band=Math.floor((y+6)/1.9),f=1+.13*n3(x*.22,y*.3,z*.22,k)+.06*Math.sin(band*2.7+k)+(Math.abs(y)<5.9?.05*Math.sin(Math.atan2(z,x)*5+band):0);p.setXYZ(i,x*f,y,z*f)}
  rk.computeVertexNormals();const rm=new THREE.Mesh(rk,MT(0x8f6e60,{map:tex('rock')}));rm.position.y=4;c.add(rm);
  for(const [a,yy,r] of[[.4,1.2,2.6],[2.5,3.4,2.1],[4.4,.4,3],[5.6,5,1.7]])rock(c,r,0x86685b,Math.cos(a)*7,yy,Math.sin(a)*7,a+k,.8);
  const gr=new THREE.Mesh(lumpy(new CylinderGeometry(5.9,5.5,.9,11,1),.12,.5,k,1),veg(MT(0x7a9a62),'musgo'));gr.position.y=10.2;c.add(gr);
  for(const [a,r] of[[1,5.6],[3.2,5.7],[5.1,5.5]]){const t=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1,1),.25,1.6,a,.6),veg(MT(0x6f9460),'musgo'));t.position.set(Math.cos(a)*r,9.9,Math.sin(a)*r);t.scale.set(1.3,.8,1.3);c.add(t)}}
for(const [x,z] of[[-2.6,-1.6],[2.6,-1.6],[-2.6,1.6],[2.6,1.6]])cyl(c,.14,.18,3,0x4b342a,x,10,z,5);
bx(c,7.4,.3,4.6,0xb8946c,0,11.5,0);
bx(c,5.4,2.4,3.4,0xe8d3b6,0,12.8,-.2);for(const x of[-2.7,2.7])bx(c,.2,2.4,.2,0x4b342a,x,12.8,1.4);
bx(c,2.2,1.4,.1,0xffd9a0,-.9,12.9,1.55).material=new THREE.MeshBasicMaterial({color:0xffd9a0});bx(c,1.4,1.4,.1,0xffd9a0,1.6,12.9,1.55).material=new THREE.MeshBasicMaterial({color:0xffe6b8});
hipRoof(c,8.4,5.6,1.9,13.95,0x4f4a58,{z:-.2,lift:.5});

gl(c,0xffc77a,12,0,12.8,2.4,.8);
for(let i=0;i<5;i++){for(const [r,hh,yy] of[[1.25,2,0],[.85,1.9,1.3]]){const pn=new THREE.Mesh(tierGeo(r,hh,6,i+yy,{zig:.2,droop:.15}),veg(MT(i%2?0x5c7a58:0x6d8466),'aguja'));pn.position.set(-3.6+i*.5+(i>2?5.6:0),10.4+yy+hash(k,i+210)*.6,-1.4+(hash(k,i+220)-.5)*3);c.add(pn)}}

  const bl=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1.5,1),.22,1.3,3,.7),veg(MT(0xf3bccb),'hoja'));bl.position.set(-4.4,10.4,.8);bl.scale.y=.9;c.add(bl)}
