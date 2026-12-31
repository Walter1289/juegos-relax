/* struct.js — estructura fija de la cabaña con las piezas del Río (farol.js Acopio, lm-colina.js): pilotes, muros, armazón, faroles, macetas y escalera */
import {pon} from '../escultura.js';
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {scene} from './core.js';
import {Y0,spr,glowTex} from './util.js';
import {mat,box,cyl} from './mats.js';
import {toonGrad,windify,bake,tex} from '../style.js';
import {W,makeRoot,S} from './kit.js';
import {Acopio,mats,chaf,rect,globo,globoMat} from '../rio/farol.js';
import {chochin,tsukubai} from '../rio/lm-deco.js';
import {MAD,MADO,TABL,PIE,YESO} from '../rio/lm-colina.js';
import {copaLM} from '../follaje.js';
import {LT} from './lights.js';
import {lang} from '../i18n.js';
import {lines,stairLit} from '../lightmsg.js';
import {ground} from './terrain.js';
import {SIGN} from './sign.js';
import {BoxGeometry} from '../smooth.js';
export function buildStruct(){
makeRoot();scene.add(W);
/* ---- estructura fija ---- */
const L=new Acopio(),P=new Acopio(),Y=new Acopio(),T0=new Acopio(),X0=-3.98,X1=8.2,ZF=4.0,ZB=-3.0,D=Y0-.14,h=(i,j=0)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
/* pilotes sobre basas, vigas, cruces de san Andrés y viguetas: la misma armadura que la casa de la colina */
const xs=[-3.6,1,4.8,7.7],pie=(x,z)=>Math.max(-13.9,ground(x,z));
for(const x of xs)for(const z of[3.7,-2.7]){if(x<-3&&z<0)continue;const y=pie(x,z);P.prisma(rect(.27,.27,.05),[[y-.9,1.15],[y+.28,1],[y+.36,.9]],PIE[1],{x,z});L.prisma(chaf(.36),[[y+.2,1.08],[D-.5,.9]],MAD,{x,z,tapa:0})}
for(const z of[3.7,-2.7])for(let i=0;i<3;i++){const a=xs[i],b=xs[i+1],t=D-.75;for(const [ya,yb,o] of[[-3.4,0,.1],[0,-3.4,-.1]])L.liston([a,t+ya,z+o],[b,t+yb,z+o],.17,.11,[0,0,1],MADO);L.liston([a,t-3.7,z],[b,t-3.7,z],.18,.16,[0,1,0],MADO);if(i)L.liston([a,t-7.2,z],[b,t-7.2,z],.18,.16,[0,1,0],MADO)}
for(const x of xs.slice(1))for(const y of[D-4.4,D-7.9])L.liston([x,y,-2.7],[x,y,3.7],.16,.14,[0,1,0],MADO);
for(const z of[3.7,.5,-2.7])L.liston([X0-.05,D-.33,z],[X1+.05,D-.33,z],.26,.28,[0,1,0],MADO);
for(let i=0;i<=11;i++){const x=X0+.12+i*(X1-X0-.24)/11;L.liston([x,D-.11,ZB],[x,D-.11,ZF],.14,.18,[0,1,0],MADO)}
L.liston([X0-.04,D-.02,ZF+.05],[X1+.04,D-.02,ZF+.05],.1,.27,[0,1,0],MAD);L.liston([X1+.05,D-.02,ZF],[X1+.05,D-.02,ZB],.1,.27,[0,1,0],MAD);
box(12,.06,6.8,'#2a211d',2.1,D-.26,.5,W);                       // penumbra entre viguetas (se ve por los huecos)
/* muros: yeso con zócalo de sillares por fuera; por dentro, arrimadero de tablas de cedro. El frente queda abierto */
const A0=-2.6,A1=5.6,BZ=-3.0,FZ=1.0,AL=Y0+3.02,CU=Y0+5.0,G=.16;
const quad=(q,c,v=1)=>Y.cara(q,c,v);
quad([[A0,Y0,BZ+G],[A1,Y0,BZ+G],[A1,AL+.9,BZ+G],[A0,AL+.9,BZ+G]],YESO);quad([[A1,Y0,BZ],[A0,Y0,BZ],[A0,AL+.1,BZ],[A1,AL+.1,BZ]],YESO);
for(const s of[-1,1]){const xo=s<0?A0:A1,xi=xo-s*G,pf=[[FZ,Y0],[BZ,Y0],[BZ,AL],[-1,CU],[FZ,AL+.1]],o=pf.map(([z,y])=>[xo,y,z]),q=pf.map(([z,y])=>[xi,y,z]);quad(s>0?o:[...o].reverse(),YESO);quad(s>0?[...q].reverse():q,YESO,.97)}
const zoc=(ax,az,bx_,bz)=>{const l=Math.hypot(bx_-ax,bz-az),ux=(bx_-ax)/l,uz=(bz-az)/l,nx=-uz,nz=ux,p=(t,y,e)=>[ax+ux*t+nx*e,Y0+y,az+uz*t+nz*e];for(let f=0;f<3;f++){let t=0,j=0;while(t<l-.02){let w=.42+h(j*5+f,l)*.4;if(l-t-w<.25)w=l-t;P.cara([p(t+.012,f*.29+.012,.09),p(t+w-.012,f*.29+.012,.09),p(t+w-.012,f*.29+.278,.09),p(t+.012,f*.29+.278,.09)],PIE[(h(j+f*9,ax+l)*4)|0],.86+.2*h(j,f+7));t+=w;j++}}
  P.cara([p(0,0,.066),p(l,0,.066),p(l,.87,.066),p(0,.87,.066)],0x77746e,.8);P.cara([p(0,.87,.1),p(l,.87,.1),p(l,.87,-.02),p(0,.87,-.02)],PIE[2],.95)};
zoc(A1,BZ,A0,BZ);zoc(A0,BZ,A0,FZ-.2);zoc(A1,FZ-.2,A1,BZ);
/* arrimadero interior: tablas verticales con tapeta */
{const n=30;for(let i=0;i<n;i++){const x=A0+G+(i+.5)*(A1-A0-2*G)/n;L.liston([x,Y0,BZ+G+.02],[x,Y0+.92,BZ+G+.02],(A1-A0-2*G)/n-.012,.03,[0,0,1],TABL[(h(i,2)*4)|0],.72+.2*h(i,3),1)}
 for(const s of[-1,1])for(let i=0;i<14;i++){const z=BZ+G+(i+.5)*(FZ-BZ-G)/14,x=s<0?A0+G+.02:A1-G-.02;L.liston([x,Y0,z],[x,Y0+.92,z],(FZ-BZ-G)/14-.012,.03,[-s,0,0],TABL[(h(i,s+5)*4)|0],.72+.2*h(i,s+7),1)}
 L.liston([A0+G,Y0+.95,BZ+G+.04],[A1-G,Y0+.95,BZ+G+.04],.08,.07,[0,0,1],MADO);for(const s of[-1,1]){const x=s<0?A0+G+.04:A1-G-.04;L.liston([x,Y0+.95,BZ+G],[x,Y0+.95,FZ],.08,.07,[-s,0,0],MADO)}}
/* armazón visto: postes, dinteles y viga de alero, dentro y fuera */
for(const x of[A0+.1,-.35,1.35,3.5,A1-.1])for(const z of[BZ+G+.03,BZ-.03])L.liston([x,Y0,z],[x,AL+.8,z],.18,.14,[0,0,z>BZ?1:-1],MADO,1,1);
for(const y of[Y0+3.05,Y0+3.78])for(const z of[BZ+G+.04,BZ-.04])L.liston([A0,y,z],[A1,y,z],.17,.14,[0,0,z>BZ?1:-1],MADO,1,1);
for(const s of[-1,1]){const xo=s<0?A0:A1;for(const e of[.03,-G-.03]){const x=xo+s*e,r=[e>0?s:-s,0,0];for(const z of[BZ+.1,-1,FZ-.1])L.liston([x,Y0,z],[x,z===-1?CU-.1:AL,z],.18,.14,r,MADO,1,1);L.liston([x,Y0+2.3,BZ],[x,Y0+2.3,FZ],.13,.13,r,MADO,1,1);L.liston([x,AL-.02,BZ],[x,AL-.02,FZ],.18,.14,r,MADO,1,1);L.liston([x,Y0+3.95,-2.4],[x,Y0+3.95,.4],.13,.13,r,MADO,1,1)}}
/* ventana redonda de papel en cada costado (por fuera) */
for(const s of[-1,1]){const x=(s<0?A0:A1)+s*.05,z=-1,y=Y0+1.62,R=.52,m=new THREE.Mesh(new THREE.CircleGeometry(R,24),mat('#f6ecd4',{emissive:'#ffcf8a',emissiveIntensity:.55}));m.position.set(x,y,z);m.rotation.y=s*Math.PI/2;W.add(m);const a=new THREE.Mesh(new THREE.TorusGeometry(R,.06,6,24),mat('#4b342a'));a.position.copy(m.position);a.rotation.y=Math.PI/2;W.add(a);
  for(const o of[-.26,0,.26]){const c=Math.sqrt(R*R-o*o);L.liston([x+s*.03,y-c,z+o],[x+s*.03,y+c,z+o],.03,.03,[s,0,0],MADO,1,1);L.liston([x+s*.03,y+o,z-c],[x+s*.03,y+o,z+c],.03,.03,[s,0,0],MADO,1,1)}}
/* pilares del frente sobre basa, ménsulas y viga (toda la carga del alero) */
for(const x of[-2.5,5.5]){P.prisma(rect(.24,.24,.05),[[Y0-.02,1.08],[Y0+.14,1],[Y0+.18,.9]],PIE[0],{x,z:FZ});L.prisma(chaf(.3),[[Y0+.14,1],[AL+.15,.94]],MADO,{x,z:FZ,tapa:0});L.liston([x-.4,AL-.1,FZ],[x+.4,AL-.1,FZ],.2,.14,[0,0,1],MADO);L.liston([x-.62,AL+.05,FZ],[x+.62,AL+.05,FZ],.22,.14,[0,0,1],MADO)}
L.liston([A0-.7,AL+.27,FZ],[A1+.7,AL+.27,FZ],.3,.26,[0,0,1],MADO);L.liston([A0-.7,AL-.12,2.05],[A1+.7,AL-.12,2.05],.16,.16,[0,0,1],MADO);
for(const x of[-2.5,5.5])L.liston([x,AL+.05,FZ],[x,AL-.12,2.1],.15,.17,[0,1,0],MADO);
/* largueros de la escalera, descansillo y pasamanos de obra */
{const a=[8.2,Y0-.35],b=[15.1,Y0-6.2];for(const z of[2.1,3.5])L.liston([a[0],a[1],z],[b[0],b[1],z],.1,.3,[0,1,0],MADO);for(let i=0;i<8;i++){const z=1.75+i*.3;L.liston([14.75,Y0-6.1,z],[17.05,Y0-6.1,z],.27,.09,[0,1,0],TABL[(i*3)%4],.85+.05*(i%4))}for(const x of[14.9,16.9])L.liston([x,Y0-6.23,1.7],[x,Y0-6.23,3.95],.14,.16,[0,1,0],MADO)
 for(const u of[.35,.7]){const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;for(const z of[2.1,3.5]){const g0=ground(x,z);if(y-g0>.4)L.prisma(chaf(.2),[[g0-.6,1],[y-.1,1]],MAD,{x,z,tapa:0})}}}
/* mallas: el yeso y la madera tapan lo de atrás al tocar */
{const M=mats(),me=(q,m)=>{const o=new THREE.Mesh(q.geo(),m);W.add(o);return S(o)};me(Y,new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,map:tex('cal'),vertexColors:true}));me(L,M.L);me(P,M.S)}
// faroles del porche
[-2.6,5.6].forEach(x=>{const g=new THREE.Group();g.position.set(x,6.5,2.1);W.add(g);
  chochin(g,0,0,0,0xf0d8a0,1.05,false);const body=g.children.find(o=>o.material.isMeshBasicMaterial);body.userData.dyn=true;body.material=body.material.clone();body.userData.c0=body.material.color.clone();
  const gl=spr(glowTex,0xffc27a,3.2,0,true);g.add(gl);const pl=new THREE.PointLight(0xffc27a,0,11,1.5);g.add(pl);LT.porchL.push({body,gl,L:pl,g,b:g.position.clone(),a:0,av:0})});
// hortensias en macetas de gres
[[-3.2,0x2f4a74,0xf5c9d9],[-2.4,0x8a6248,0x9fb4e6],[-1.6,0x5f7350,0xf3efe8],[-.8,0x9a7b3f,0xd9a6d8]].forEach(([x,pc,fc],i)=>{const O=new Acopio();O.torno([[.17,0],[.25,.1],[.28,.26],[.25,.38],[.29,.42]].map(([r,y])=>[r,Y0+y]),pc,16,x,3.3);const m=new THREE.Mesh(O.geo(),mats().T);W.add(m);
  const t=new THREE.Mesh(new THREE.CircleGeometry(.25,14).rotateX(-Math.PI/2),mat('#4a3a2e'));t.position.set(x,Y0+.39,3.3);W.add(t);
  copaLM(W,[[.33,x,Y0+.62,3.3,.8,0x6f9f6a],[.15,x+.14,Y0+.82,3.38,.85,fc],[.14,x-.15,Y0+.78,3.42,.85,fc],[.14,x+.02,Y0+.92,3.26,.85,fc]],{n:230,l:.13,gor:.42,cae:.2,seed:i+3,nuc:.8,osc:.5})});
// farol de piedra (tōrō) y cuenco de agua con caño de bambú
{const tg=new THREE.Group();tg.position.set(7.3,Y0,-.2);W.add(tg);const sm='#aaa59d';
 {const m=mat(sm).clone();m.defines=Object.assign({},mat(sm).defines);m.userData.propio=1;pon(tg,'farol',veg(m,'roca',1.2),0,0,0,.83);S(tg.children[0])}
 const lb=new THREE.Mesh(new BoxGeometry(.36,.3,.36),mat('#ffe6b0',{emissive:'#ff9a4a',emissiveIntensity:0}));lb.position.y=1.7;tg.add(lb);
 const gl=spr(glowTex,0xffc27a,3,0,true);gl.position.y=1.7;tg.add(gl);LT.porchL.push({body:lb,gl,L:{intensity:0}});
 const bg=new THREE.Group();bg.position.set(6.4,Y0,-2.2);W.add(bg);tsukubai(bg,0,0,0,4)}
/* cartel de madera a la entrada: un mensaje enigmático que se descubrirá más adelante */
{const MSG=lines();
 const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d');
 g.fillStyle='#6b4a36';g.fillRect(0,0,512,320);
 for(let i=0;i<46;i++){g.fillStyle='rgba(40,22,14,'+(.05+Math.random()*.08)+')';g.fillRect(0,Math.random()*320,512,1+Math.random()*2)}
 g.strokeStyle='#3b261b';g.lineWidth=10;g.strokeRect(5,5,502,310);
 g.textAlign='center';g.font='italic 600 40px "Noto Serif JP","Georgia",serif';
 MSG.forEach((t,i)=>{g.fillStyle=t.includes('···')?'#b8996a':'#f6e3b4';g.fillText(t,256,86+i*58)});
 
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
 const sg=new THREE.Group();sg.position.set(17.6,ground(17.6,6.6),6.6);sg.rotation.y=.3;sg.scale.setScalar(1.4);W.add(sg);SIGN.g=sg;
 [-.95,.95].forEach(x=>{const p=new THREE.Mesh(new BoxGeometry(.16,1.9,.16),mat('#4b342a'));p.position.set(x,.95,0);sg.add(p)});
 const bd=new THREE.Mesh(new BoxGeometry(2.4,1.5,.1),mat('#6b4a36'));bd.position.set(0,1.45,0);sg.add(bd);
 const fc=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.44),new THREE.MeshBasicMaterial({map:tx}));fc.position.set(0,1.45,.056);sg.add(fc);
 const rf=new THREE.Mesh(new BoxGeometry(2.7,.1,.5),mat('#3b2a24'));rf.position.set(0,2.28,0);rf.rotation.x=.1;sg.add(rf);
 const lt=spr(glowTex,0xffc27a,2.2,.35,true);lt.position.set(0,1.6,.6);sg.add(lt)}
/* farolillos de ofrenda en la escalera: se encienden con las luces que traes del Río */
{const n=stairLit(),x0=8.2,y0=Y0,x1=15.1,y1=Y0-5.9;
 for(let i=0;i<8;i++){const u=(i+.7)/8.6,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,on=i<n;
  box(.08,1.25,.08,'#4b342a',x,y+.1,3.8,W);box(.3,.05,.05,'#4b342a',x-.1,y+.72,3.8,W);
  const ln=new THREE.Mesh(globo(.13,.32),globoMat(on?0xffd9a0:0x8a7a6c));ln.position.set(x-.2,y+.5,3.8);W.add(ln);
  if(on){const L=spr(glowTex,0xffc27a,1.8,.5,true);L.position.set(x-.2,y+.5,3.8);W.add(L)}}}
// peldaños de piedra al pie y farol
{const L=spr(glowTex,0xffc27a,2.6,.55,true);L.position.set(16.6,Y0-5.0,3.75);W.add(L);box(.1,1.5,.1,'#4b342a',16.75,Y0-5.4,3.85,W);box(.34,.05,.05,'#4b342a',16.65,Y0-4.72,3.85,W);const q=new THREE.Mesh(globo(.15,.36),globoMat(0xffd9a0));q.position.set(16.52,Y0-4.98,3.85);W.add(q)}
/* noren corto (mizuhiki) bajo la viga del frente: paños añil con mon blanco, como el hanten del lanchero, que ondean con el viento */
{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.fillStyle='#2b4a82';q.fillRect(0,0,64,64);q.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<64;i+=3)q.fillRect(i,0,1,64);
 q.strokeStyle='#f2efe6';q.lineWidth=5;q.beginPath();q.arc(32,34,13,0,7);q.stroke();q.fillStyle='#f2efe6';q.beginPath();q.arc(32,34,4,0,7);q.fill();q.fillStyle='#1f3866';q.fillRect(0,0,64,5);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
 const N=10,nm=new THREE.InstancedMesh(new THREE.PlaneGeometry(.72,.34,3,3).translate(0,.17,0),windify(new THREE.MeshToonMaterial({gradientMap:toonGrad,map:tx,side:THREE.DoubleSide}),{H:.34,amp:.15,pow:1.3,fl:.018}),N),M=new THREE.Matrix4();
 for(let i=0;i<N;i++){M.makeScale(1,-1,1);M.setPosition(-1.92+i*.76,7.4,1.15);nm.setMatrixAt(i,M)}nm.frustumCulled=false;nm.userData.dyn=true;W.add(nm);
 const rod=cyl(.02,.02,7.8,'#9a6a3c',1.5,7.4,1.15,W,6);rod.rotation.z=Math.PI/2}
/* estructura fija fundida por material: decenas de cajas pasan a ser unas pocas mallas (las que tapan toques o cambian de brillo quedan sueltas) */
W.children.forEach(c=>{if(c.isGroup&&c!==SIGN.g)bake(c,{col:true})});bake(W,{col:true});
}
