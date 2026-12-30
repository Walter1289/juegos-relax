/* lm-edo.js — detalles de la era Edo para los lugares de vida cotidiana del río, en la misma línea que el puente y el torii:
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
import {barca} from './lm-muelle.js';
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

/* ¿(lx,lz) cae en un claro del cañaveral (cabaña, muelle, estacas, capillita, cañizo)? Las cañas no se plantan ahí. */
export function canalClaro(k,hwv,lx,lz){
  const sd=hash(k,19)>.5?1:-1,H=Math.hypot;
  if(H(lx-sd*(hwv+3.6),lz+17.6)<5.6)return true;                                    // cabaña
  if(Math.sign(lx)===sd&&Math.abs(lx)>hwv-7.6&&Math.abs(lz+14.4)<3.1)return true;    // muelle y barca
  if(Math.sign(lx)===-sd){
    if(H(lx+sd*(hwv+4.5),lz+3)<4)return true;                                       // capillita
    if(Math.abs(lx)>hwv-7.5&&Math.abs(lx)<hwv-1.5&&lz>-8&&lz<10)return true;        // estacas con cormoranes
    if(Math.abs(lx)>hwv&&lz>10&&lz<21)return true}                                  // cañizo
  return false}
