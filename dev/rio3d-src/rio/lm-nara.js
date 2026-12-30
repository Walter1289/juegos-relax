/* lm-nara.js — Santuario del bosque de bambú, de inspiración en los santuarios escondidos entre los bosques de Nara:
   escalinata de piedra cubierta de musgo, torii de madera vieja con doble viga, linternas, komainu, una terraza de piedra
   y una pequeña choza-santuario con techo de paja. Todo en coordenadas locales del lugar (x con el lado, u = distancia al agua).
   El trazado (pasos, terraza, altura) lo calcula bambooPath() en world.js a partir del terreno. */
import {copaLM} from '../follaje.js';
import {pon} from '../escultura.js';
import {veg} from '../pbr.js';
import {hoja} from '../translucidez.js';
import * as THREE from 'three';
import {tex,lumpy,trunkGeo,tierGeo} from '../style.js';
import {MT,glowTex} from './core.js';
import {hash} from './util.js';
import {bx,cyl,rock,tourou,beamGeo} from './lm-parts.js';
import {moss} from './lm-deco.js';
import {muelle} from './lm-muelle.js';
import {escalera,terraza,capilla,torreCampana} from './lm-take.js';
import {SphereGeometry} from '../smooth.js';

const WOOD=0x6a5d4e,WOODD=0x4a4036,STN=0x7a7c76,STNL=0x9a9c96,MOSS=0x6f9a52,MOSS2=0x86ad5a;
const STX={map:tex('stone')};

/* torii de madera sin pintar, envejecido, con musgo en la base: poste cuadrado, nuki (viga baja), shimaki y kasagi curvo */
function toriiNara(g,x,y,z,ry,sc=1){
  const h=new THREE.Group(),W=1.95,PH=4.4;h.position.set(x,y,z);h.rotation.y=ry;h.scale.setScalar(sc);g.add(h);
  for(const s of[-1,1]){
    const p=cyl(h,.2,.27,PH,WOOD,s*W,PH/2+.12,0,4,{map:tex('bark')});p.rotation.y=Math.PI/4;p.rotation.z=-s*.018;
    bx(h,.86,.3,.86,STNL,s*W,.15,0,STX);bx(h,.14,.46,.12,WOODD,s*W,3.35,0);
    moss(h,s*W+.12,.34,.18,.3,3+s,MOSS);moss(h,s*W-.1,.38,-.16,.22,5+s,MOSS2);}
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

/* torre de la campana (kane): cuatro postes, techo de paja, campana de bronce con pátina y el tronco que la golpea (grupos animables) */
function kaneTower(g,x,y,z,ry){
  const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;g.add(h);
  torreCampana(h,7);
  const bell=new THREE.Group();bell.position.set(0,3.2,0);bell.userData.noMerge=true;h.add(bell);
  {const m=MT(0x6f7058,{emissive:0x10150c});m.defines=Object.assign({},m.defines,{METAL:'',PATINA:''});pon(bell,'campana',m,0,-1.55,0,.54)}
  cyl(bell,.05,.05,.5,0x3a3d44,0,-.2,0,8);bx(bell,.22,.1,.22,0x3a3d44,0,-.08,0);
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
  copaLM(h,[...Array(5)].map((_,i)=>{const a=i*1.27+seed;return[1.15+hash(seed,i)*.5,Math.cos(a)*1.1,3.7+hash(seed,i+9)*1.0,Math.sin(a)*1.0,.62,i%2?0x9ad06a:0xb4de78]}),{n:640,l:.33,gor:.4,osc:.3,cae:.3,seed});
  return h}
/* cedro (sugi): tronco alto y recto, copa en pisos al final */
function cedar(g,x,y,z,hh,seed){
  const h=new THREE.Group();h.position.set(x,y-.4,z);g.add(h);
  h.add(new THREE.Mesh(trunkGeo(.3,.62,hh,6,6,{bend:.22,seed}),MT(0x6b4a3a,{map:tex('bark')})));
  for(let i=0;i<5;i++){const pn=new THREE.Mesh(tierGeo(1.6-i*.24,2.8,7,seed+i,{zig:.18,droop:.14}),veg(MT(i%2?0x3f6240:0x4c7449),'aguja'));pn.position.set(0,hh*.62+i*hh*.085,0);h.add(pn)}
  return h}

/* embarcadero: el mismo de la aldea (lm-muelle.js), con su barca; devuelve la altura de la cubierta y sus extremos */
function* pier(g,k,B,gy){const sd=B.sd,w=B.w,z0=B.pts[0][1],dk=new THREE.Group();dk.position.set(sd*(w-1.5),.35,z0);g.add(dk);
  const DY=yield* muelle(dk,{sd,suelo:(u,z)=>gy(sd*(w-1.5+u),z0+sd*z)-.35,seed:k*31+77,mece:true}),[a,b]=dk.userData.muelle;return{yD:DY+.35,UA:b-1.5,UB:a-1.5,z0}}
/* devuelve {surf(x,z), rampY(u)} y construye escalinata, terraza, torii, linternas, komainu, santuario y árboles */
export function* buildNara(g,gy,k,B){
  const pr=yield* pier(g,k,B,gy),L=B.lay,sd=B.sd,w=B.w,zA=L.zA,lat=u=>sd*(w+u),th=-sd*Math.PI/2,{yb,rise,PY}=L;
  yield;const rampY=u=>u<=L.U0?yb:u<L.uL0?yb+(u-L.U0)/L.T1*rise:u<L.uL1?L.yL:u<L.uP0?L.yL+(u-L.uL1)/L.T2*rise:PY;
  yield;const surf=(x,z)=>{const u=sd*x-w,dz=Math.abs(z-zA);if(u>pr.UB-.3&&u<pr.UA&&Math.abs(z-pr.z0)<1.3)return pr.yD;if(u>L.U0&&u<L.uP0&&dz<2.2)return rampY(u);if(u>=L.uP0&&u<=L.uP0+L.TD&&dz<6.2)return PY;return gy(x,z)};
  /* escalinata y terraza en un marco girado: +x sube desde el río */
  yield;const hE=new THREE.Group();hE.position.set(sd*w,0,zA);hE.rotation.y=sd>0?0:Math.PI;g.add(hE);const sue=(u,z)=>gy(lat(u),zA+sd*z);
  yield* escalera(hE,L,k,sue);yield* terraza(hE,L,k,sue);const u0=L.uP0,u1=L.uP0+L.TD;
  /* rocas de contención a los lados de la escalinata, con musgo encima */
  yield;for(let u=L.U0-.6;u<L.uP0;u+=1.0)for(const sg of[-1,1]){const j=Math.round(u*10)+sg*7,y=rampY(u);
    yield;rock(g,.55+hash(k,j)*.3,hash(k,j+1)>.5?STN:STNL,lat(u),y-.2,zA+sg*(2.2+hash(k,j+2)*.12),j,.8);
    yield;if(hash(k,j+3)>.4)moss(g,lat(u),y+.12,zA+sg*2.35,.3,j,MOSS)}
  yield;const edge=(ua,za,ub,zb,sd2)=>{const n=Math.max(2,Math.round(Math.hypot(ub-ua,zb-za)/1.4));for(let i=0;i<=n;i++){const t=i/n,u=ua+(ub-ua)*t,z=za+(zb-za)*t,j=i+sd2;
    rock(g,.8+hash(k,j+600)*.35,hash(k,j+601)>.5?STN:STNL,lat(u),PY-.35,z,j+7,.8);if(i%2===0)moss(g,lat(u),PY+.12,z,.34,j,MOSS2)}};
  yield;edge(u0,zA-6,u1,zA-6,0);yield;edge(u0,zA+6,u1,zA+6,40);yield;edge(u1,zA-6,u1,zA+6,80);yield;edge(u0,zA-6,u0,zA-2.4,120);yield;edge(u0,zA+2.4,u0,zA+6,150);
  /* cerca de madera en los lados y el fondo de la terraza */
  yield;const rail=(ua,za,ub,zb)=>{const L2=Math.hypot(ub-ua,zb-za),n=Math.max(2,Math.round(L2/1.3));
    for(let i=0;i<=n;i++){const t=i/n;cyl(g,.05,.06,1.0,WOOD,lat(ua+(ub-ua)*t),PY+.5,za+(zb-za)*t,5)}
    for(const hy of[.35,.8]){const r=bx(g,L2,.07,.06,WOODD,lat((ua+ub)/2),PY+hy,(za+zb)/2);r.rotation.y=-Math.atan2(zb-za,sd*(ub-ua))}};
  yield;rail(u0+.4,zA-5.7,u1-.4,zA-5.7);rail(u0+.4,zA+5.7,u1-.4,zA+5.7);rail(u1-.4,zA-5.7,u1-.4,zA+5.7);
  /* —— torii, linternas, komainu —— */
  yield;const tor=(u,z,sc)=>toriiNara(g,lat(u),gy(lat(u),z),z,th,sc);
  yield;tor(L.U0-1.6,zA,1);
  yield;const lan=(u,z,sc)=>tourou(g,()=>rampY(u),lat(u),z,sc);
  yield;for(const sg of[-1,1]){lan(L.U0+.1,zA+sg*2.9,.95);lan(L.uL1-.4,zA+sg*2.7,.9);lan(L.uP0-.1,zA+sg*2.7,.9);lan(L.uP0+1.0,zA+sg*4.8,.9);
    yield;komainu(g,lat(L.uL0+.9),L.yL,zA+sg*2.35,th,1.05)}
  /* —— santuario al fondo de la terraza (la puerta mira hacia el río) —— */
  yield;const uS=L.uP0+8.6,sh=yield* capilla(g,lat(uS),PY+.03,zA,th,k);for(const s of[-1,1])tourou(g,()=>PY+.03,lat(uS-4.3),zA+s*3.3,.8);
  /* torre de la campana, a un lado de la terraza; cuerda del cascabel y campana son los puntos de acción */
  yield;const uK=L.uP0+2.6,zK=zA+5.0,kt=kaneTower(g,lat(uK),PY,zK,th);
  yield;const spots=[{x:lat(uS-3.95),z:zA,r:3.2,a:'suzu'},{x:lat(uK),z:zK,r:3.4,a:'kane'}];
  /* el arroyo que nunca calla: la fuente (shishi-odoshi) y el camino, donde se acerca el agua */
  /* —— árboles: cedros al fondo y a los lados, arces junto a la escalinata —— */
  yield;{let i=0;for(const [u,z] of [[L.uP0+3,-9.5],[L.uP0+8,9.5],[L.uP0+11,-8.5],[L.uP0+13.5,0],[L.uP0+13,5.5],[L.uP0+12.5,-5],[L.uP0+5,11],[L.uP0-4,-9]]){yield;const x=lat(u),zz=zA+z;cedar(g,x,gy(x,zz),zz,19+hash(k,i+700)*7,i+1);i++}}
  yield;{let i=0;for(const [u,z] of [[L.U0+6,-4.8],[L.U0+11,4.9],[L.uL1+2,-4.9]]){yield;const x=lat(u),zz=zA+z;momiji(g,x,gy(x,zz),zz,1.05+hash(k,i+720)*.3,i+3);i++}}
  return {surf,rampY,lat,uS,uK,zK,PY,pier:pr,spots,suzu:sh.userData.suzu,kane:kt.userData.bell,klog:kt.userData.log,mist:mistSprites(g,k,L,lat,gy)}}
