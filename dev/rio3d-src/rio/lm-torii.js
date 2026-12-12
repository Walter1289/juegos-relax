/* lm-torii.js — adornos del torii sobre el agua: dos islotes de musgo con parejas de faroles de piedra, vallas rojas (tamagaki)
   a los lados de los postes, piedras de paso desde la orilla, nenúfares, juncos, un sauce llorón y bruma baja.
   El paso central (|x| < 4.5) queda libre. Marco local g del lugar: x a través del río, z a lo largo. Devuelve los obstáculos nuevos. */
import * as THREE from 'three';
import {tex,toonGrad,lumpy} from '../style.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {P} from './state.js';
import {hash} from './util.js';
import {bx,cyl,rockGeo,tourou} from './lm-parts.js';
import {lmAnim} from './lm-data.js';

const SN=!!SE.snow,NM=SE.name;
const MOSS=SN?[0xf1f5f8,0xe6edf2,0xf6f9fb]:[0x5f9a46,0x6fae52,0x558a3e,0x7cbb5a];
const REED=SN?0xd9d4b8:NM==='Otoño'?0xb7a35a:0x7fa04c;

export function toriiAdornos(g,k,hwv,gy){
  const obs=[],WY=0,RED=0xc9674f,DK=0x2c2a2e;
  const islet=(cx,cz,r,seed,sd)=>{
    const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.14,1.6/r,seed,.5),MT(MOSS[seed%MOSS.length]));m.scale.set(1.15,.2,.85);m.position.set(cx,WY+.04,cz);m.rotation.y=seed;g.add(m);
    /* anillo de rocas musgosas en el borde */
    for(let i=0;i<11;i++){const a=i/11*6.283+hash(k,seed+i)*.4,rr=.45+hash(k,seed+i+30)*.35,px=cx+Math.cos(a)*r*1.06,pz=cz+Math.sin(a)*r*.82;
      const b=new THREE.Mesh(rockGeo(rr,seed+i,1,.7),MT(0x7c7e7c,{map:tex('rock')}));b.position.set(px,WY+rr*.1,pz);b.rotation.y=i;g.add(b);
      const c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(rr*.8,1),rr*.12,2,seed+i+9,.4),MT(MOSS[(i+seed)%MOSS.length]));c.scale.set(1,.4,1);c.position.set(px,WY+rr*.55,pz);g.add(c)}
    /* pareja de faroles y un escalón de piedra hacia el torii */
    for(const dz of[-1,1])tourou(g,()=>WY+.34,cx,cz+dz*1.15,.95);
    cyl(g,.9,1,.18,0x9a9894,cx-sd*.0,WY+.4,cz,8).scale.z=.7;
    /* juncos en la orilla exterior */
    for(let q=0;q<4;q++){const a=1.7+q*.9+seed,px=cx+Math.cos(a)*r*1.0,pz=cz+Math.sin(a)*r*.9;reeds(px,pz,seed+q)}
    obs.push([cx,cz,r*1.05])};
  const reeds=(x,z,seed)=>{for(let i=0;i<9;i++){const hh=1.1+hash(k,seed*9+i)*1.1,a=hash(k,seed*9+i+50)*6.283,d=hash(k,seed*9+i+80)*.45,
      c=new THREE.Mesh(new THREE.CylinderGeometry(.008,.022,hh,4).translate(0,hh/2,0),MT(REED));c.position.set(x+Math.cos(a)*d,WY,z+Math.sin(a)*d);c.rotation.set((hash(k,i+seed)-.5)*.35,0,(hash(k,i+seed+9)-.5)*.35);g.add(c);
      if(i%3===0&&!SN){const t=new THREE.Mesh(new THREE.CylinderGeometry(.04,.03,.28,5).translate(0,hh+.1,0),MT(0x8a6a4c));t.position.copy(c.position);t.rotation.copy(c.rotation);g.add(t)}}};
  islet(-8.6,1.8,2.5,3,-1);islet(8.3,-2,2.3,8,1);

  /* vallas rojas (tamagaki) junto a los postes del torii, dentro del agua */
  for(const sd of[-1,1]){const x0=sd*4.35,x1=sd*7;
    for(let i=0;i<=3;i++){const x=x0+(x1-x0)*i/3;cyl(g,.13,.15,2.9,RED,x,WY+.75,.15,6);cyl(g,.2,.22,.6,DK,x,WY-.1,.15,8);bx(g,.3,.16,.3,DK,x,WY+2.25,.15)}
    for(const y of[1.0,1.85])bx(g,Math.abs(x1-x0)+.1,.16,.16,RED,(x0+x1)/2,WY+y,.15);
    obs.push([sd*5.4,.15,1.1])}

  /* piedras de paso desde la orilla izquierda hasta el islote */
  {const xa=-(hwv-1.6),xb=-10.9,n=9;for(let i=0;i<n;i++){const u=i/(n-1),x=xa+(xb-xa)*u,z=5.6+Math.sin(u*3.1)*1.5-u*2.6,r=.78-u*.22+hash(k,i+400)*.1;
    const s=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.06,.2,12),MT(0x5f6568,{map:tex('stone')}));s.scale.z=.88;s.position.set(x,WY+.07,z);s.rotation.y=i;g.add(s);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.6,.03,8),MT(SN?0xf4f8fb:0x4a6a44));m.position.set(x+.1,WY+.185,z);g.add(m);
    obs.push([x,z,r*.9])}}

  /* nenúfares y flores de loto cerca de los islotes y de las piedras */
  if(!SN){for(let i=0;i<26;i++){const cx=i%2?-8.6:-13,cz=i%2?1.8:5,a=hash(k,i+600)*6.283,d=3+hash(k,i+630)*3.2,x=cx+Math.cos(a)*d*1.3,z=cz+Math.sin(a)*d;
      if(Math.hypot(x,0)<5.2)continue;const r=.2+hash(k,i+660)*.22,l=new THREE.Mesh(new THREE.CircleGeometry(r,9,0,5.6),MT(0x5f9a54));l.rotation.x=-Math.PI/2;l.rotation.z=i;l.position.set(x,WY+.03,z);g.add(l);
      if(i%6===0){const f=new THREE.Mesh(new THREE.SphereGeometry(.14,6,4),MT(0xf2b6c8));f.scale.y=.7;f.position.set(x+.05,WY+.1,z);g.add(f)}}}

  /* sauce llorón en la orilla izquierda */
  {const wx=-(hwv+1.2),wz=-4,y=gy(wx,wz);const w=new THREE.Group();w.position.set(wx,y,wz);g.add(w);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.28,.5,3.4,7).translate(0,1.7,0),MT(0x5a4a3c,{map:tex('bark')}));tr.rotation.z=-.12;w.add(tr);
    const cr=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(1.9,2),.2,1.4,5,.5),MT(SN?0xe6edf2:NM==='Otoño'?0xc9b45a:0x86b46a));cr.scale.set(1.2,.55,1.2);cr.position.set(.3,3.8,0);w.add(cr);
    for(let i=0;i<34;i++){const a=i/34*6.283,rr=1.3+hash(k,i+700)*.9,hh=2.2+hash(k,i+730)*1.6,s=new THREE.Mesh(new THREE.CylinderGeometry(.01,.045,hh,4).translate(0,-hh/2,0),MT(SN?0xdfe8ee:NM==='Otoño'?0xc9b45a:0x8dbb70));
      s.position.set(.3+Math.cos(a)*rr,3.7,Math.sin(a)*rr);s.rotation.set((hash(k,i+760)-.5)*.2,0,(hash(k,i+790)-.5)*.2);w.add(s)}}

  /* bruma baja que se desplaza despacio alrededor del torii */
  if(!SN||true){const mats=[];for(let i=0;i<6;i++){const s=spr(0xe3ecf0,11);s.material.blending=THREE.NormalBlending;s.material.opacity=.14;s.material.depthWrite=false;s.userData.noMerge=true;s.position.set((i-2.5)*6,.9,-3+hash(k,i+900)*6);g.add(s);
      lmAnim.push({b:s,ph:i*1.7,fn:t=>{s.position.x=(i-2.5)*6+Math.sin(t*.09+i*1.7)*3;s.material.opacity=.12+.05*Math.sin(t*.2+i)}})}}
  return obs;
}
