/* lm-edo.js — detalles de la era Edo para los lugares de vida cotidiana del río, en la misma línea que el puente y el torii:
   · casaEdo: cada casa de la aldea con zócalo de tablas negras, noren, celosía (koshi), farol chōchin, letrero, tendedero y barril.
   · aldeaEdo: torre de vigía contra incendios (hinomi yagura) con campana, pozo con techo, jizō con baberos rojos, redes secándose, pacas de arroz.
   · canaveralEdo: cabaña de pescador con redes, muelle y barca, pescadores con cormoranes sobre estacas, cañizo (yoshizu) y capillita (hokora).
   · lotosEdo: islote de Benzaiten con capilla, puente curvo de madera, pinos y faroles; pabellón (azumaya) en la orilla; lotos erguidos o secos.
   Marco local g del lugar: x a través del río, z a lo largo, y arriba (agua en y=0). Estacional: nieve, hojas/caquis (otoño), pétalos (primavera). */
import {pon} from '../escultura.js';
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {tex,lumpy} from '../style.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {lmAnim} from './lm-data.js';
import {bx,cyl,gl,rock,rockGeo,tourou,piedra,hipRoof,roofGeo,kanjiTex,torii} from './lm-parts.js';
import {niwaki,chochin,moss} from './lm-deco.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';

const NM=SE.name,SN=!!SE.snow,AUT=NM==='Otoño',SPR=NM==='Primavera',SUM=NM==='Verano';
const SNOW=0xf4f8fb,WD=0x5a3d32,WDD=0x3f2b25,INDIGO=0x26396b,STRAW=0xc9b27a;
const KAN=['酒','宿','茶','米','魚','味','湯'];
const dbl=c=>MT(c,{side:THREE.DoubleSide});
const snowRoof=(g,w,d,h,y,o)=>{if(!SN)return;const m=new THREE.Mesh(roofGeo(w,d,h,o),MT(SNOW,{side:THREE.DoubleSide}));m.position.set(o&&o.x||0,y+.06,o&&o.z||0);m.scale.set(.97,.99,.97);g.add(m)};

/* ---- una casa de la aldea (marco h: x ancho, z fondo, frente en +z) ---- */
export function casaEdo(h,o){
  const {w,d,ht,thatch,seed}=o,fz=d/2;
  /* zócalo de tablas ennegrecidas y base de piedra */
  bx(h,w+.05,.75,d+.05,0x34343a,0,.5,0,{map:tex('plank')});
  bx(h,w+.35,.22,d+.35,0x6b6a66,0,.03,0,{map:tex('stone')});
  /* noren: tres paños añil sobre la puerta, con un trazo claro */
  bx(h,.9,.05,.06,WDD,0,1.78,fz+.14);
  for(const dx of[-.3,0,.3]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.27,.62),dbl(hash(seed,3)>.5?INDIGO:0x7a3a32));p.position.set(dx,1.45,fz+.15);h.add(p);
    bx(h,.05,.2,.012,0xe9e0cf,dx,1.5,fz+.16)}
  /* celosía en las ventanas */
  for(const sx of[-1,1])for(let i=-1;i<=1;i++)bx(h,.035,.92,.035,WDD,sx*w*.22+i*.2,ht*.55,fz+.1);
  /* farol chōchin y, en algunas casas, letrero vertical con un kanji */
  chochin(h,w/2-.2,ht*.62,fz+.45,0xd9453a,1.05);bx(h,.03,.03,.3,WDD,w/2-.2,ht*.62+.38,fz+.3);
  if(seed%3<1.2){const ch=KAN[Math.floor(hash(seed,9)*KAN.length)],sg=new THREE.Mesh(new THREE.PlaneGeometry(.34,1.0),new THREE.MeshBasicMaterial({map:kanjiTex(ch,'#e9e0cf','#2a211d',64,192),side:THREE.DoubleSide}));
    sg.position.set(-w/2+.05,1.9,fz+.5);h.add(sg);bx(h,.05,1.3,.05,WDD,-w/2+.28,1.8,fz+.5);bx(h,.3,.04,.04,WDD,-w/2+.15,2.45,fz+.5)}
  /* tendedero de caquis o rábanos, barril con agua y escoba */
  if(Math.floor(seed)%2===0){const rx=-w/2-.7;for(const z of[-.5,.5])cyl(h,.05,.05,1.9,WDD,rx,.95,fz-.6+z,5);bx(h,.06,.06,1.2,WDD,rx,1.85,fz-.6);
    for(let i=0;i<5;i++){const c=AUT||SN?0xe8803a:0xf2ead8,it=new THREE.Mesh(AUT||SN?new SphereGeometry(.1,6,5):new ConeGeometry(.06,.45,5),MT(c));it.position.set(rx+(i%2?.06:-.06),1.62-(AUT||SN?0:.2),fz-1.1+i*.22);if(!AUT&&!SN)it.rotation.x=Math.PI;h.add(it)}}
  cyl(h,.3,.26,.5,0x6a4a3a,w/2+.5,.27,fz-.1,10);const wt=cyl(h,.26,.26,.02,0x7fb6c4,w/2+.5,.5,fz-.1,10);void wt;
  cyl(h,.03,.03,.9,0x8a6a3a,w/2+.95,.5,fz-.2,5).rotation.z=.25;
  if(SN)snowRoof(h,w+1.7,d+1.6,ht*.66,ht-.03,{lift:.45});
}

/* ---- aldea: torre de vigía, pozo, jizō, redes y pacas ---- */
export function* aldeaEdo(g,o){
  yield;const {k,hwv,gy,side}=o;
  /* torre de vigía contra incendios con campana, detrás de las casas del lado contrario a la plaza */
  yield;{const x=-side*(hwv+22),z=-6,y=gy(x,z),t=new THREE.Group();t.position.set(x,y-.2,z);g.add(t);const H=9.5;
    yield;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){const p=cyl(t,.2,.14,H,WD,a*1.35,H/2,b*1.35,6);p.rotation.z=-a*.05;p.rotation.x=b*.05;bx(t,.7,.35,.7,0x6b6a66,a*1.45,.1,b*1.45)}
    yield;for(const hh of[2.6,5.2,7.6])for(const [dx,dz,L,ry] of[[0,-1.2,2.5,0],[0,1.2,2.5,0],[-1.2,0,2.5,Math.PI/2],[1.2,0,2.5,Math.PI/2]]){bx(t,ry?.12:L,.14,ry?L:.12,WD,dx,hh,dz)}
    yield;for(const [i,hh] of[[0,1.3],[1,3.9],[2,6.4]])for(const [dx,dz,ry] of[[0,-1.25,0],[0,1.25,0],[-1.25,0,1],[1.25,0,1]]){const br=bx(t,ry?.1:3.3,.1,ry?3.3:.1,WDD,dx,hh,dz);br.rotation[ry?'x':'z']=.78}
    yield;bx(t,3.3,.2,3.3,0x7a5a46,0,H,0,{map:tex('plank')});
    yield;for(const [a,b,w2,d2] of[[0,-1.6,3.4,.1],[0,1.6,3.4,.1],[-1.6,0,.1,3.2],[1.6,0,.1,3.2]]){bx(t,w2,.12,d2,0x8a2f28,a,H+1.0,b);for(const q of[-1,0,1])bx(t,w2>1?.08:.1,.9,w2>1?.1:.08,0x8a2f28,w2>1?q*1.4:a,H+.5,w2>1?b:q*1.4)}
    yield;for(const [a,b] of[[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]])cyl(t,.1,.1,2.4,0x8a2f28,a,H+1.2,b,6);
    yield;hipRoof(t,4.8,4.8,1.5,H+2.4,0x4a4952,{lift:.55,ridgeCol:0x2d2a30});snowRoof(t,4.8,4.8,1.5,H+2.4,{lift:.55});
    yield;const bell=cyl(t,.3,.42,.8,0x7a6a3a,0,H+1.55,0,10);bell.scale.z=1;bx(t,.1,.1,2.6,WDD,0,H+2.05,0);
    yield;const hh=bx(t,.9,.08,.12,0x8a2f28,0,H-.2,0);void hh;
    yield;for(let i=0;i<8;i++)bx(t,.5,.08,.2,0x7a5a46,-.8,1.3+i*1.0,-1.35-.2).rotation.z=0;   // escalera (peldaños)
    yield;chochin(t,1.1,H+1.6,1.6,0xd9453a,1.3);gl(t,0xffc77a,5,1.1,H+1.6,1.6,.7)}
  /* pozo con techadito, en la ribera del lado de las casas */
  yield;{const x=side*(hwv+3.2),z=-14,y=gy(x,z),w=new THREE.Group();w.position.set(x,y,z);g.add(w);
    yield;cyl(w,.9,.95,.8,0x8f918c,0,.4,0,10,{map:tex('stone')});cyl(w,.62,.62,.04,0x2f4650,0,.78,0,10);
    yield;for(const s of[-1,1])cyl(w,.07,.07,2.1,WD,s*.85,1.4,0,5);bx(w,.12,.1,2.0,WD,0,2.4,0).rotation.y=Math.PI/2;
    yield;hipRoof(w,2.5,1.9,.7,2.4,0x4a4952,{lift:.25,ridgeCol:0x2d2a30});snowRoof(w,2.5,1.9,.7,2.4,{lift:.25});
    yield;cyl(w,.18,.18,.34,0x6a4a3a,.5,.75,0,8)}
  /* jizō con baberos rojos junto a un farol de piedra */
  yield;{const x=-side*(hwv+3.6),z=-24,y=gy(x,z),j=new THREE.Group();j.position.set(x,y,z);g.add(j);
    yield;bx(j,2.2,.28,1,0x8d8b88,0,.14,0,{map:tex('stone')});
    yield;for(let i=0;i<3;i++){const px=(i-1)*.6,sc=1-Math.abs(i-1)*.12;
      pon(j,'jizo',piedra(0xaaa8a2),px,.28,0,.86*sc);pon(j,'babero',MT(0xc4302b),px,.28,0,.86*sc);
      if(SN){const s=new THREE.Mesh(new SphereGeometry(.17*sc,8,5,0,6.28,0,1.2),MT(SNOW));s.position.set(px,.28+.88*sc,0);j.add(s)}}
    yield;tourou(g,gy,x+1.6,z,.8)}
  /* redes de pesca secándose entre postes, junto a la orilla */
  yield;for(const [sd,z] of[[-1,-18],[1,13]]){const x=sd*(hwv+2.4),y=gy(x,z);
    yield;for(const dz of[-1.9,1.9])cyl(g,.07,.09,2.4,WD,x,y+1.2,z+dz,5);bx(g,.1,.1,4,WD,x,y+2.35,z);
    yield;const net=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.7,9,4),new THREE.MeshBasicMaterial({color:0x6f7676,wireframe:true,side:THREE.DoubleSide}));net.rotation.y=Math.PI/2;net.position.set(x,y+1.5,z);g.add(net);
    yield;for(let i=0;i<5;i++)cyl(g,.04,.04,.12,0xd9d4c2,x,y+.7+(i%2)*.4,z-1.4+i*.7,5)}
  /* pacas de arroz apiladas junto a dos casas */
  yield;for(const [sd,z] of[[side,-8],[-side,20]]){const x=sd*(hwv+5.4),y=gy(x,z);
    yield;for(let i=0;i<5;i++){const row=i<3?0:1,px=(row?(i-3)*.9+.45:(i-1)*.9),b=cyl(g,.36,.36,.9,STRAW,x+px*.0,y+.4+row*.72,z+px,9,{map:tex('straw')});b.rotation.x=Math.PI/2;b.rotation.z=0;b.rotation.y=.2}
    yield;if(SN)bx(g,.8,.1,2.6,SNOW,x,y+1.2,z)}
}

/* ---- cañaveral: cabaña de pescador, muelle, barca, cormoranes, cañizo y capilla ---- */
export function* canaveralEdo(g,o){
  yield;const {k,hwv,gy}=o,sd=hash(k,19)>.5?1:-1;
  /* cabaña de pescador con techo de paja, redes colgadas y farol */
  yield;{const x=sd*(hwv+3.4),z=-17,y=gy(x,z),h=new THREE.Group();h.position.set(x,y-.15,z);h.rotation.y=sd>0?-Math.PI/2:Math.PI/2;g.add(h);
    yield;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])cyl(h,.12,.14,.7,WD,a*1.9,.3,b*1.5,6);
    yield;bx(h,4.4,.18,3.5,0x7a5a46,0,.7,0,{map:tex('plank')});bx(h,4,2.2,3.1,0x6a5646,0,1.9,0,{map:tex('plank')});bx(h,.95,1.55,.12,0x2a211d,-.8,1.65,1.58);
    yield;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])bx(h,.16,2.3,.16,WDD,a*2,1.9,b*1.55);
    yield;hipRoof(h,5.8,4.9,2.3,3.0,0xb59a6a,{lift:.5,kind:'straw',ridgeCol:0x6f5a40});snowRoof(h,5.8,4.9,2.3,3.0,{lift:.5});
    yield;chochin(h,1.2,1.9,1.9,0xd9453a,1.1);gl(h,0xffc77a,3,1.2,1.9,1.9,.7);
    /* red colgada y pescado secándose */
    yield;const net=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3,7,4),new THREE.MeshBasicMaterial({color:0x6f7676,wireframe:true,side:THREE.DoubleSide}));net.position.set(-2.12,1.6,.2);net.rotation.y=Math.PI/2;h.add(net);
    yield;for(let i=0;i<6;i++){const f=new THREE.Mesh(new SphereGeometry(.14,6,4),MT(0xc9ccd0));f.scale.set(.5,.35,1.4);f.position.set(1.0+i*.14*0,2.4-.05,-1.6+i*.0);f.position.set(-1.6+i*.55,2.55,1.7);h.add(f)}
    yield;bx(h,3.6,.06,.06,WDD,0,2.62,1.7)}
  /* muelle de tablas hacia el agua con una barca amarrada */
  yield;{const x0=sd*(hwv+.6),d=new THREE.Group();d.position.set(x0,.35,-17);g.add(d);
    yield;for(let i=0;i<8;i++)bx(d,.9,.12,1.9,0x8f6c52,-sd*(i*.92),0,0,{map:tex('plank')});
    yield;for(const q of[0,3,6])for(const z of[-.9,.9])cyl(d,.08,.1,1.6,WD,-sd*(q*.92+.4),-.1,z,5);
    yield;chochin(d,-sd*7.1,1.05,.9,0xd9453a,.9);cyl(d,.04,.05,1.0,WDD,-sd*7.1,.55,.9,5);gl(d,0xffc77a,3.2,-sd*7.1,1.05,.9,.8);
    yield;const bt=new THREE.Mesh(new SphereGeometry(1,10,6),MT(0x6a4a3a));bt.scale.set(.65,.28,2.1);bt.position.set(-sd*4.4,-.2,2.2);d.add(bt);
    yield;const rim=new THREE.Mesh(new THREE.TorusGeometry(1,.04,4,14),MT(0x3f2b25));rim.rotation.x=Math.PI/2;rim.scale.set(.65,2.1,1);rim.position.set(-sd*4.4,-.07,2.2);d.add(rim);
    yield;bx(d,.5,.3,.5,0x8f6c52,-sd*4.4,.0,2.8);cyl(d,.01,.01,1.4,0x3f2b25,-sd*4.4,.7,1.2,4)}
  /* estacas de bambú en el agua con cormoranes (ukai) */
  yield;{const bz=[-6,-3.5,-1,2,5,8];for(let i=0;i<bz.length;i++){const x=-sd*(hwv-4.2-hash(k,i+300)*1.2),z=bz[i]+hash(k,i+310),hh=1.4+hash(k,i+320)*.9;
      cyl(g,.05,.07,hh,0x9aa86a,x,hh/2-.2,z,5);
      if(i%2===0){const b=new THREE.Group();b.position.set(x,hh-.2,z);b.rotation.y=hash(k,i+330)*6;g.add(b);
        const bo=new THREE.Mesh(new SphereGeometry(.17,7,6),MT(0x23252b));bo.scale.set(.8,.8,1.6);bo.position.y=.18;b.add(bo);const nk=cyl(b,.045,.06,.3,0x23252b,0,.4,.2,5);nk.rotation.x=.4;
        const hd=new THREE.Mesh(new SphereGeometry(.08,6,5),MT(0x23252b));hd.position.set(0,.58,.27);b.add(hd);const bk=cyl(b,.012,.03,.14,0xd9b46a,0,.57,.38,4);bk.rotation.x=Math.PI/2+.3}}}
  /* cañizo (yoshizu): paneles de cañas atadas junto a la orilla */
  yield;for(let i=0;i<5;i++){const x=-sd*(hwv+2.2),z=12+i*1.45,y=gy(x,z);bx(g,.16,2.1,1.3,0xb7a35a,x,y+1.05,z,{map:tex('straw')});for(const hh of[.5,1.6])bx(g,.2,.06,1.34,WDD,x,y+hh,z)}
  /* capillita (hokora) con farol de piedra entre las cañas */
  yield;{const x=-sd*(hwv+4.5),z=-3,y=gy(x,z),h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=sd>0?Math.PI/2:-Math.PI/2;g.add(h);
    yield;bx(h,1.5,.4,1.4,0x8d8b88,0,.2,0,{map:tex('stone')});bx(h,.9,.9,.8,0xa04030,0,.85,0);hipRoof(h,1.5,1.3,.6,1.3,0x4a4952,{lift:.2,ridgeCol:0x2d2a30});snowRoof(h,1.5,1.3,.6,1.3,{lift:.2});
    yield;bx(h,.4,.6,.06,0x2a211d,0,.8,.42);
    yield;torii(h,0,0,2.2,.42,0xc4452f);tourou(g,gy,x-sd*1.9*0,z+1.9,.8);tourou(g,gy,x,z-1.9,.8)}
}

/* ---- estanque de lotos: islote de Benzaiten, puente curvo, pabellón y lotos erguidos o secos ---- */
export function* lotosEdo(g,o){
  yield;const {k,hwv,gy}=o,sd=hash(k,23)>.5?1:-1,obs=[];
  /* islote con capilla, torii pequeño, pinos y dos faroles; puente curvo de madera desde la orilla */
  yield;{const cx=sd*(hwv-6.2),cz=-5,r=3.6,y0=0;
    yield;const isl=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.1,1.6/r,5,.5),veg(MT(SN?0xe6edf2:0x6a9a4a),'musgo'));isl.scale.set(1,.28,.82);isl.position.set(cx,y0,cz);g.add(isl);
    yield;for(let i=0;i<14;i++){const a=i/14*6.283,rr=.5+hash(k,i+400)*.4;rock(g,rr,0x7c7e7c,cx+Math.cos(a)*r*1.02,y0+rr*.05,cz+Math.sin(a)*r*.82,i+400,.7);
      if(SN)rock(g,rr*.8,SNOW,cx+Math.cos(a)*r*1.02,y0+rr*.38,cz+Math.sin(a)*r*.82,i+400,.3);else moss(g,cx+Math.cos(a)*r*1.02,y0+rr*.38,cz+Math.sin(a)*r*.82,rr*.8,i+400,0x6f9f4e)}
    yield;const h=new THREE.Group();h.position.set(cx,.45,cz-.4);h.rotation.y=sd>0?Math.PI/2+.2:-Math.PI/2-.2;g.add(h);
    yield;bx(h,2.2,.5,1.9,0x8d8b88,0,.25,0,{map:tex('stone')});bx(h,1.5,1.3,1.2,0xa04030,0,1.15,0);for(const s of[-1,1])bx(h,.14,1.4,.14,0x7a2a22,s*.78,1.2,.62);
    yield;hipRoof(h,2.6,2.3,1.0,1.85,0x4a4952,{lift:.35,ridgeCol:0x2d2a30});snowRoof(h,2.6,2.3,1.0,1.85,{lift:.35});bx(h,.5,.8,.06,0x2a211d,0,1.1,.62);
    yield;chochin(h,0,1.62,.8,0xd9453a,.9);gl(h,0xffc77a,3,0,1.62,.8,.7);torii(h,0,.05,2.1,.5,0xc4452f);
    yield;tourou(g,()=>.35,cx+Math.cos(1.9)*2.3,cz+Math.sin(1.9)*1.8,.9);tourou(g,()=>.35,cx+Math.cos(1.2)*2.6,cz-2,.9);
    yield;const pn=niwaki(g,cx-sd*1.6,.3,cz+1.1,k+4,1.5);void pn;
    /* puente curvo de madera: tablones sobre un arco bajo, con pasamanos rojo */
    {const xa=sd*(hwv+.4),xb=cx+sd*(r*.95),L=Math.abs(xb-xa),N=10,ar=1.0;
      for(let i=0;i<N;i++){const t=(i+.5)/N,x=xa+(xb-xa)*t,y=.55+ar*Math.sin(t*Math.PI),a=Math.atan(ar*Math.PI*Math.cos(t*Math.PI)/(xb-xa));
        const pl=bx(g,L/N+.08,.16,1.5,0xb0876c,x,y,cz-.4,{map:tex('plank')});pl.rotation.z=a;
        for(const z of[-.72,.72]){bx(g,.1,.7,.1,0x9a2f28,x,y+.45,cz-.4+z);const rl=bx(g,L/N+.06,.08,.1,0x7e241f,x,y+.8,cz-.4+z);rl.rotation.z=a}}}
    yield;obs.push([cx,cz,r*1.05])}
  /* azumaya (pabellón abierto) en la orilla opuesta, con banco y farol */
  yield;{const x=-sd*(hwv+3.2),z=3,y=gy(x,z),h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=sd>0?-Math.PI/2:Math.PI/2;g.add(h);
    yield;bx(h,4.4,.35,3.2,0x8d8b88,0,.17,0,{map:tex('stone')});for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])cyl(h,.13,.15,2.8,0x6a3a2a,a*1.8,1.75,b*1.2,6);
    yield;bx(h,3.8,.12,.5,0xb0876c,0,.62,-1.1,{map:tex('plank')});bx(h,3.9,.14,.2,WD,0,2.55,-1.2);bx(h,3.9,.14,.2,WD,0,2.55,1.2);
    yield;hipRoof(h,5.2,4.2,1.7,3.1,0xb59a6a,{lift:.45,kind:'straw',ridgeCol:0x6f5a40});snowRoof(h,5.2,4.2,1.7,3.1,{lift:.45});
    yield;chochin(h,0,2.3,0,0xd9453a,1);gl(h,0xffc77a,3.4,0,2.3,0,.75);tourou(g,gy,x,z-3.4,.9);obs.push([x,z,2.1])}
  /* lotos erguidos con capullos (primavera-verano) o tallos secos con vainas (otoño-invierno) */
  yield;for(let i=0;i<16;i++){const lx=(hash(k,i+500)>.5?1:-1)*(hwv*.38+hash(k,i+520)*hwv*.32),lz=(hash(k,i+540)-.5)*30;if(Math.abs(lx-sd*(hwv-6.2))<5.2&&Math.abs(lz+5)<5)continue;
    yield;const hh=1.0+hash(k,i+560)*.9,lean=(hash(k,i+580)-.5)*.3,s=new THREE.Group();s.position.set(lx,0,lz);g.add(s);
    yield;const dry=AUT||SN;cyl(s,.025,.03,hh,dry?0x7a6a4a:0x5f9a54,0,hh/2,0,5).rotation.z=lean;
    yield;if(dry){const pod=new THREE.Mesh(new CylinderGeometry(.14,.05,.12,7),MT(0x6a5a3c));pod.position.set(Math.sin(-lean)*hh*.5,hh,0);pod.rotation.z=lean+.9;s.add(pod)}
    else{const lf=new THREE.Mesh(new CylinderGeometry(.5,.12,.12,9,1,true),MT(0x6fae7e,{side:THREE.DoubleSide}));lf.position.set(Math.sin(-lean)*hh*.5,hh*.9,0);s.add(lf);
      if(i%2===0){const b=new THREE.Mesh(new ConeGeometry(.12,.38,6),MT(i%4===0?0xf5a4bd:0xfff1f4));b.position.set(.3,hh+.15,.1);s.add(b)}}}
  return obs;
}

/* ¿(lx,lz) cae en un claro del cañaveral (cabaña, muelle, estacas, capillita, cañizo)? Las cañas no se plantan ahí. */
export function canalClaro(k,hwv,lx,lz){
  const sd=hash(k,19)>.5?1:-1,H=Math.hypot;
  if(H(lx-sd*(hwv+3.4),lz+17)<6.5)return true;                                    // cabaña
  if(Math.sign(lx)===sd&&Math.abs(lx)>hwv-7.6&&Math.abs(lz+17)<2.4)return true;    // muelle y barca
  if(Math.sign(lx)===-sd){
    if(H(lx+sd*(hwv+4.5),lz+3)<4)return true;                                       // capillita
    if(Math.abs(lx)>hwv-7.5&&Math.abs(lx)<hwv-1.5&&lz>-8&&lz<10)return true;        // estacas con cormoranes
    if(Math.abs(lx)>hwv&&lz>10&&lz<21)return true}                                  // cañizo
  return false}
