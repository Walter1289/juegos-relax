/* lm-nara.js — Santuario del bosque de bambú, de inspiración en los santuarios escondidos entre los bosques de Nara:
   escalinata de piedra cubierta de musgo, torii de madera vieja con doble viga, linternas, komainu, una terraza de piedra
   y una pequeña choza-santuario con techo de paja. Todo en coordenadas locales del lugar (x con el lado, u = distancia al agua).
   El trazado (pasos, terraza, altura) lo calcula bambooPath() en world.js a partir del terreno. */
import {veg} from '../pbr.js';
import {hoja} from '../translucidez.js';
import * as THREE from 'three';
import {tex,lumpy,trunkGeo,tierGeo} from '../style.js';
import {MT,glowTex} from './core.js';
import {hash} from './util.js';
import {bx,cyl,gl,rock,tourou,hipRoof,beamGeo,nobori} from './lm-parts.js';
import {moss} from './lm-deco.js';
import {SphereGeometry} from '../smooth.js';

const WOOD=0x6a5d4e,WOODD=0x4a4036,WOODL=0xb09070,STN=0x7a7c76,STNL=0x9a9c96,MOSS=0x6f9a52,MOSS2=0x86ad5a;
const STX={map:tex('stone')},PLK={map:tex('plank')};

/* torii de madera sin pintar, envejecido, con musgo en la base: poste cuadrado, nuki (viga baja), shimaki y kasagi curvo */
function toriiNara(g,x,y,z,ry,sc=1){
  const h=new THREE.Group(),W=1.95,PH=4.4;h.position.set(x,y,z);h.rotation.y=ry;h.scale.setScalar(sc);g.add(h);
  for(const s of[-1,1]){
    const p=cyl(h,.2,.27,PH,WOOD,s*W,PH/2+.12,0,4,{map:tex('bark')});p.rotation.y=Math.PI/4;p.rotation.z=-s*.018;
    bx(h,.86,.3,.86,STNL,s*W,.15,0,STX);bx(h,.14,.46,.12,WOODD,s*W,3.35,0);
    moss(h,s*W+.12,.34,.18,.3,3+s,MOSS);moss(h,s*W-.1,.38,-.16,.22,5+s,MOSS2);moss(h,s*W+.05,1.05,.2,.16,7+s,MOSS)}
  bx(h,W*2+.8,.24,.28,WOOD,0,3.35,0,{map:tex('bark')});
  bx(h,W*2+1.2,.22,.42,WOODD,0,4.3,0);
  const ks=new THREE.Mesh(beamGeo(W*2+2,.32,.56,.16,.1),MT(0x55493d,{map:tex('bark')}));ks.position.y=4.62;h.add(ks);
  const kc=new THREE.Mesh(beamGeo(W*2+2.1,.05,.64,.18,.1),MT(0x3e362f));kc.position.y=4.82;h.add(kc);
  moss(h,-1.3,4.86,0,.34,11,MOSS);moss(h,.9,4.86,.05,.26,12,MOSS2);moss(h,2.1,4.9,0,.2,13,MOSS);
  return h}

/* komainu de piedra sobre un pedestal (mira hacia +z del grupo) */
function komainu(g,x,y,z,ry,sc=1){
  const h=new THREE.Group(),m=()=>MT(0x8d8f89,{map:tex('rock')});h.position.set(x,y,z);h.rotation.y=ry;h.scale.setScalar(sc);g.add(h);
  bx(h,.95,.5,1.2,0x777a74,0,.25,0,STX);
  const part=(r,sx,sy,sz,px,py,pz)=>{const q=new THREE.Mesh(new SphereGeometry(r,9,7),m());q.scale.set(sx,sy,sz);q.position.set(px,py,pz);h.add(q);return q};
  part(.42,.8,.9,1.2,0,.95,-.1);part(.3,1,1,1,0,1.35,.28);part(.14,1.1,.7,1.3,0,1.26,.56);
  for(const s of[-1,1]){part(.24,.8,1.1,1,s*.27,.82,-.38);cyl(h,.07,.09,.5,0x8d8f89,s*.17,.78,.3,6);part(.09,1,.6,1,s*.19,.55,.4);part(.08,1,1.4,.6,s*.14,1.62,.2)}
  part(.2,.8,.8,1.5,0,1.1,-.62);for(let i=0;i<4;i++)part(.1,1,1,1,(i-1.5)*.1,1.58,.1);
  return h}

/* choza-santuario: plinto de piedra, suelo de tablas, paredes y puertas de madera, techo de paja a cuatro aguas, haisen con cascabel (suzu) */
function shrine(g,x,y,z,ry){
  const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;g.add(h);
  bx(h,5.8,.42,5.0,STN,0,.21,.5,STX);
  bx(h,4.5,.14,3.7,WOODL,0,.5,-.1,PLK);bx(h,4.5,.12,1.3,WOODL,0,.46,2.45,PLK);
  for(const px of[-2.05,2.05])for(const pz of[-1.8,1.75,2.95]){cyl(h,.11,.12,pz>2?2.2:2.4,WOOD,px,pz>2?1.65:1.75,pz,6,{map:tex('bark')})}
  bx(h,4.1,2.2,.14,0xa98a68,0,1.65,-1.8,PLK);for(const sx of[-1,1])bx(h,.14,2.2,3.5,0xa98a68,sx*2.05,1.65,0,PLK);
  for(const sx of[-1,1]){bx(h,1.8,2.05,.1,0x8c6a4a,sx*.98,1.58,1.72,PLK);for(let i=0;i<5;i++)bx(h,.045,2.05,.05,0x2e2620,sx*.98+(i-2)*.38,1.58,1.78)}
  bx(h,4.3,.26,.2,WOOD,0,2.72,1.75);bx(h,4.3,.22,.2,WOOD,0,2.68,2.95);bx(h,4.1,.2,.2,WOODD,0,.78,1.75);
  hipRoof(h,6.0,5.2,1.9,2.78,0x8b7a58,{lift:.55,kind:'straw',x:0,z:.75,ridgeCol:0x4a4036,ridge:.9});
  moss(h,-1.6,2.8,.2,.5,21,MOSS);moss(h,1.2,2.82,1.4,.4,22,MOSS2);moss(h,2.0,2.9,-1.2,.34,23,MOSS);
  /* escalones de entrada y haisen */
  bx(h,2.2,.2,.5,STNL,0,.12,3.55,STX);bx(h,1.9,.2,.46,STNL,0,.3,3.2,STX);
  bx(h,1.5,.5,.6,0x6a5a4a,0,.62,3.95,PLK);for(let i=0;i<6;i++)bx(h,.2,.03,.62,0x3e342b,-.62+i*.25,.9,3.95);
  /* cascabel y cuerda: cuelgan de un pivote en la viga y se mecen al sacudirlos (h.userData.suzu) */
  const sz=new THREE.Group();sz.position.set(0,2.62,3.05);sz.userData.noMerge=true;h.add(sz);
  const bl=new THREE.Mesh(new SphereGeometry(.17,9,7),MT(0xd9b04a,{emissive:0x3a2a08}));bl.position.y=-.27;sz.add(bl);
  cyl(sz,.045,.045,1.3,0xc9674f,0,-1.0,0,5);cyl(sz,.04,.04,1.2,0xf0e8d8,.09,-.95,0,5);h.userData.suzu=sz;
  gl(h,0xffc77a,2.6,0,1.55,1.95,.55);
  for(const sx of[-1,1])tourou(h,()=>.42,sx*3.45,3.4,.8);
  return h}

/* torre de la campana (kane): cuatro postes, techo de paja, campana de bronce con pátina y el tronco que la golpea (grupos animables) */
function kaneTower(g,x,y,z,ry){
  const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;g.add(h);
  bx(h,2.6,.3,2.4,STN,0,.15,0,STX);
  for(const px of[-.95,.95])for(const pz of[-.85,.85])cyl(h,.11,.13,3.0,WOOD,px,1.8,pz,6,{map:tex('bark')});
  bx(h,2.2,.16,.16,WOODD,0,3.2,-.85);bx(h,2.2,.16,.16,WOODD,0,3.2,.85);bx(h,.16,.16,1.8,WOODD,0,3.28,0);
  hipRoof(h,3.2,2.9,1.2,3.3,0x8b7a58,{lift:.4,kind:'straw',ridgeCol:0x4a4036});
  moss(h,.8,3.4,.4,.3,31,MOSS);moss(h,-.9,.34,-.9,.3,32,MOSS2);
  const bell=new THREE.Group();bell.position.set(0,3.2,0);bell.userData.noMerge=true;h.add(bell);
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(.42,.62,1.15,14,1,true),MT(0x6b6a52,{side:THREE.DoubleSide,emissive:0x10150c}));bm.position.y=-1.55;bell.add(bm);
  const cap=new THREE.Mesh(new SphereGeometry(.42,12,6,0,Math.PI*2,0,Math.PI/2),MT(0x6b6a52,{emissive:0x10150c}));cap.position.y=-.98;bell.add(cap);
  cyl(bell,.05,.05,.5,0x3a3d44,0,-.3,0,5);bx(bell,.22,.1,.22,0x3a3d44,0,-.08,0);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.62,.04,5,14).rotateX(Math.PI/2),MT(0x4f5640));rim.position.y=-2.12;bell.add(rim);
  const log=new THREE.Group();log.position.set(0,1.35,1.9);log.userData.noMerge=true;h.add(log);
  const lg=cyl(log,.13,.14,1.8,0x5a4a3c,0,0,0,7,{map:tex('bark')});lg.rotation.x=Math.PI/2;
  for(const dz of[-.4,.4]){const r=cyl(log,.02,.02,1.85,0x3a342e,0,.9,dz,4);void r;}
  h.userData.bell=bell;h.userData.log=log;
  return h}
/* neblina baja entre los cedros: sprites suaves, casi invisibles de día; crecen al atardecer y de noche (los anima visit.js) */
function mistSprites(g,k,L,lat,gy){
  const out=[];
  for(let i=0;i<10;i++){const u=L.U0+hash(k,i+800)*(L.uP0+L.TD+6-L.U0),z=L.zA+(hash(k,i+810)-.5)*17,x=lat(u),y=gy(x,z);
    const m=new THREE.SpriteMaterial({map:glowTex,color:0xb9c6dc,transparent:true,depthWrite:false,fog:false,opacity:0});const sp=new THREE.Sprite(m);
    const sc=9+hash(k,i+820)*9;sp.scale.set(sc*1.7,sc*.55,1);sp.position.set(x,Math.max(y,L.yb)+1.3+hash(k,i+830)*2.4,z);
    sp.userData.mist={x0:x,y0:sp.position.y,z0:z,ph:hash(k,i+840)*6.28,k:.55+hash(k,i+850)*.45};g.add(sp);out.push(sp)}
  return out}
/* arce japonés: tronco curvo y copa de bultos verdes claros */
function momiji(g,x,y,z,sc,seed){
  const h=new THREE.Group();h.position.set(x,y-.2,z);h.scale.setScalar(sc);g.add(h);
  h.add(new THREE.Mesh(trunkGeo(.1,.26,3.4,6,5,{bend:.4,seed,branches:[[2,.9,3.3,.3,.08],[2.4,-.8,3.7,-.4,.07]]}),MT(0x5a4a42,{map:tex('bark')})));
  for(let i=0;i<5;i++){const a=i*1.27+seed,r=1.15+hash(seed,i)*.5,c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,1),.3,1.3,seed+i,.5),veg(hoja(MT(i%2?0x9ad06a:0xb4de78)),'hoja'));c.scale.y=.7;c.position.set(Math.cos(a)*1.1,3.7+hash(seed,i+9)*1.0,Math.sin(a)*1.0);h.add(c)}
  return h}
/* cedro (sugi): tronco alto y recto, copa en pisos al final */
function cedar(g,x,y,z,hh,seed){
  const h=new THREE.Group();h.position.set(x,y-.4,z);g.add(h);
  h.add(new THREE.Mesh(trunkGeo(.3,.62,hh,6,6,{bend:.22,seed}),MT(0x6b4a3a,{map:tex('bark')})));
  for(let i=0;i<5;i++){const pn=new THREE.Mesh(tierGeo(1.6-i*.24,2.8,7,seed+i,{zig:.18,droop:.14}),veg(MT(i%2?0x3f6240:0x4c7449),'aguja'));pn.position.set(0,hh*.62+i*hh*.085,0);h.add(pn)}
  return h}

/* muelle pequeño de madera envejecida en el agua, con estandartes y faroles en la punta; devuelve la altura de la cubierta */
function pier(g,k,B,gy){
  const sd=B.sd,w=B.w,z0=B.pts[0][1],X=u=>sd*(w+u),yD=Math.max(.5,gy(X(1.2),z0)+.04),UA=2.6,UB=-4.4,len=UA-UB,uc=(UA+UB)/2;
  const wood=['8a7760','7d6b55','917d64','766550'];
  bx(g,len,.14,2.3,0x5e4f40,X(uc),yD-.2,z0);
  for(let i=0;i<Math.round(len/.55);i++){const u=UA-.28-i*.55;bx(g,.5,.1,2.3+(hash(k,i+900)-.5)*.22,parseInt(wood[i%4],16),X(u),yD-.05,z0+(hash(k,i+910)-.5)*.1,PLK)}
  for(const u of[2.2,-.3,-2.8])for(const sg of[-1,1])cyl(g,.11,.13,2.4,0x5a4a3c,X(u),yD-.9,z0+sg*1.05,5);
  for(const sg of[-1,1]){bx(g,len-.4,.1,.14,0x6a5a4a,X(uc),yD-.28,z0+sg*1.05);
    for(const u of[UB+.4,UA-.5])cyl(g,.07,.09,.9,0x4a3d32,X(u),yD+.4,z0+sg*1.05,5)}
  for(const sg of[-1,1])moss(g,X(UA-.3),yD,z0+sg*1.0,.26,60+sg,MOSS);
  /* faroles colgados en los postes de la punta y estandartes con el nombre del lugar */
  for(const sg of[-1,1]){const lx=X(UB+.4),lz=z0+sg*1.05,ln=new THREE.Mesh(new SphereGeometry(.22,8,6),new THREE.MeshBasicMaterial({color:0xffd59a}));ln.position.set(lx,yD+1.1,lz);g.add(ln);gl(g,0xffc77a,3.2,lx,yD+1.1,lz,.9);
    nobori(g,()=>yD,X(UB+1.5),z0+sg*1.45,'竹林','#4f8a5a')}
  return {yD,UA,UB,z0}}
/* devuelve {surf(x,z), rampY(u)} y construye escalinata, terraza, torii, linternas, komainu, santuario y árboles */
export function buildNara(g,gy,k,B){
  const pr=pier(g,k,B,gy),L=B.lay,sd=B.sd,w=B.w,zA=L.zA,lat=u=>sd*(w+u),th=-sd*Math.PI/2,{yb,rise,PY}=L;
  const rampY=u=>u<=L.U0?yb:u<L.uL0?yb+(u-L.U0)/L.T1*rise:u<L.uL1?L.yL:u<L.uP0?L.yL+(u-L.uL1)/L.T2*rise:PY;
  const surf=(x,z)=>{const u=sd*x-w,dz=Math.abs(z-zA);if(u>pr.UB-.3&&u<pr.UA&&Math.abs(z-pr.z0)<1.3)return pr.yD;if(u>L.U0&&u<L.uP0&&dz<2.2)return rampY(u);if(u>=L.uP0&&u<=L.uP0+L.TD&&dz<6.2)return PY;return gy(x,z)};
  const minG=(u0,u1,z0,z1)=>{let m=1e9;for(const u of[u0,(u0+u1)/2,u1])for(const z of[z0,(z0+z1)/2,z1])m=Math.min(m,gy(lat(u),z));return m};
  const tread=(u0,u1,top,i,wd=3.7)=>{const bot=minG(u0,u1,zA-wd/2,zA+wd/2)-.5,hh=Math.max(.4,top-bot),c=i%3===0?0x6a6d68:i%3===1?0x60635e:0x72746e;
    bx(g,u1-u0+.02,hh,wd+hash(k,i)*.16,c,lat((u0+u1)/2),bot+hh/2,zA,STX)};
  /* —— escalones: dos tramos con un descanso en medio —— */
  let si=0;
  for(let i=0;i<L.n1;i++){const u0=L.U0+i*L.T1,top=yb+(i+1)*rise;tread(u0,u0+L.T1,top,si++);
    moss(g,lat(u0+.05),top+.01,zA+(hash(k,i+300)-.5)*3,.3+hash(k,i+310)*.2,i+40,i%2?MOSS:MOSS2);
    for(const sg of[-1,1])moss(g,lat(u0+L.T1*.5),top+.02,zA+sg*(1.7+hash(k,i+320+sg)*.2),.32+hash(k,i+330)*.18,i*3+sg,MOSS)}
  tread(L.uL0,L.uL1,L.yL,si++);bx(g,L.LD-.4,.03,3.1,0x56704a,lat((L.uL0+L.uL1)/2),L.yL+.02,zA);
  for(let i=0;i<L.n2;i++){const u0=L.uL1+i*L.T2,top=L.yL+(i+1)*rise;tread(u0,u0+L.T2,top,si++);
    moss(g,lat(u0+.05),top+.01,zA+(hash(k,i+400)-.5)*3,.28+hash(k,i+410)*.2,i+90,i%2?MOSS2:MOSS);
    for(const sg of[-1,1])moss(g,lat(u0+L.T2*.5),top+.02,zA+sg*(1.7+hash(k,i+420+sg)*.2),.3+hash(k,i+430)*.18,i*3+sg+50,MOSS2)}
  /* rocas de contención a los lados de la escalinata, con musgo encima */
  for(let u=L.U0-.6;u<L.uP0;u+=1.0)for(const sg of[-1,1]){const j=Math.round(u*10)+sg*7,y=rampY(u);
    rock(g,.55+hash(k,j)*.3,hash(k,j+1)>.5?STN:STNL,lat(u),y-.2,zA+sg*(2.2+hash(k,j+2)*.12),j,.8);
    if(hash(k,j+3)>.4)moss(g,lat(u),y+.18,zA+sg*2.2,.3,j,MOSS)}
  /* —— terraza de piedra del santuario —— */
  const u0=L.uP0,u1=L.uP0+L.TD,tb=minG(u0,u1,zA-6,zA+6)-.6;
  bx(g,L.TD,PY-tb,12,0x85877f,lat((u0+u1)/2),(PY+tb)/2-.02,zA,STX);bx(g,L.TD-.5,.05,11.5,0xb7b2a4,lat((u0+u1)/2),PY+.02,zA);
  for(let i=0;i<8;i++)bx(g,.95,.06,.95,0x9a9a94,lat(u0+.8+i*.95),PY+.06,zA+(hash(k,i+500)-.5)*.2,STX);
  const edge=(ua,za,ub,zb,sd2)=>{const n=Math.max(2,Math.round(Math.hypot(ub-ua,zb-za)/1.4));for(let i=0;i<=n;i++){const t=i/n,u=ua+(ub-ua)*t,z=za+(zb-za)*t,j=i+sd2;
    rock(g,.8+hash(k,j+600)*.35,hash(k,j+601)>.5?STN:STNL,lat(u),PY-.35,z,j+7,.8);if(i%2===0)moss(g,lat(u),PY+.12,z,.34,j,MOSS2)}};
  edge(u0,zA-6,u1,zA-6,0);edge(u0,zA+6,u1,zA+6,40);edge(u1,zA-6,u1,zA+6,80);edge(u0,zA-6,u0,zA-2.4,120);edge(u0,zA+2.4,u0,zA+6,150);
  /* cerca de madera en los lados y el fondo de la terraza */
  const rail=(ua,za,ub,zb)=>{const L2=Math.hypot(ub-ua,zb-za),n=Math.max(2,Math.round(L2/1.3));
    for(let i=0;i<=n;i++){const t=i/n;cyl(g,.05,.06,1.0,WOOD,lat(ua+(ub-ua)*t),PY+.5,za+(zb-za)*t,5)}
    for(const hy of[.35,.8]){const r=bx(g,L2,.07,.06,WOODD,lat((ua+ub)/2),PY+hy,(za+zb)/2);r.rotation.y=-Math.atan2(zb-za,sd*(ub-ua))}};
  rail(u0+.4,zA-5.7,u1-.4,zA-5.7);rail(u0+.4,zA+5.7,u1-.4,zA+5.7);rail(u1-.4,zA-5.7,u1-.4,zA+5.7);
  /* —— torii, linternas, komainu —— */
  const tor=(u,z,sc)=>toriiNara(g,lat(u),gy(lat(u),z),z,th,sc);
  tor(L.U0-1.6,zA,1);
  const lan=(u,z,sc)=>tourou(g,()=>rampY(u),lat(u),z,sc);
  for(const sg of[-1,1]){lan(L.U0+.1,zA+sg*2.9,.95);lan(L.uL1-.4,zA+sg*2.7,.9);lan(L.uP0-.1,zA+sg*2.7,.9);lan(L.uP0+1.0,zA+sg*4.8,.9);
    komainu(g,lat(L.uL0+.9),L.yL,zA+sg*2.35,th,1.05)}
  /* —— santuario al fondo de la terraza (la puerta mira hacia el río) —— */
  const uS=L.uP0+8.6,sh=shrine(g,lat(uS),PY,zA,th);
  /* torre de la campana, a un lado de la terraza; cuerda del cascabel y campana son los puntos de acción */
  const uK=L.uP0+2.6,zK=zA+5.0,kt=kaneTower(g,lat(uK),PY,zK,th);
  const spots=[{x:lat(uS-3.95),z:zA,r:3.2,a:'suzu'},{x:lat(uK),z:zK,r:3.4,a:'kane'}];
  /* el arroyo que nunca calla: la fuente (shishi-odoshi) y el camino, donde se acerca el agua */
  /* —— árboles: cedros al fondo y a los lados, arces junto a la escalinata —— */
  [[L.uP0+3,-9.5],[L.uP0+8,9.5],[L.uP0+11,-8.5],[L.uP0+13.5,0],[L.uP0+13,5.5],[L.uP0+12.5,-5],[L.uP0+5,11],[L.uP0-4,-9]].forEach(([u,z],i)=>{const x=lat(u),zz=zA+z;cedar(g,x,gy(x,zz),zz,19+hash(k,i+700)*7,i+1)});
  [[L.U0+6,-4.8],[L.U0+11,4.9],[L.uL1+2,-4.9]].forEach(([u,z],i)=>{const x=lat(u),zz=zA+z;momiji(g,x,gy(x,zz),zz,1.05+hash(k,i+720)*.3,i+3)});
  return {surf,rampY,lat,uS,uK,zK,PY,pier:pr,spots,suzu:sh.userData.suzu,kane:kt.userData.bell,klog:kt.userData.log,mist:mistSprites(g,k,L,lat,gy)}}
