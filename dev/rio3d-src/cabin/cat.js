/* cat.js — gato dormido en el porche (aparece tras la primera reparación) y el corazoncito al acariciarlo */
import {tinta,serMat} from '../escultura.js';
import {toonGrad} from '../style.js';
import * as THREE from 'three';
import {scene} from './core.js';
import {A} from '../audio.js';
import {Y0,clamp,spr,glowTex} from './util.js';
import {mat} from './mats.js';
import {state} from './state.js';
import {toast} from './ui.js';
export let cat;
let heart,heartT=0;
/* cuerpo enroscado, cabeza, orejas y cola talladas; cada una en el sistema que mueve catStep. La cabeza descansa ladeada, mirando hacia el porche */
export function gatoPiezas(g,P,m,u){const bd=new THREE.Mesh(tinta('gatoCuerpo',P,{pos:[0,-.25,0],sc:[1/1.3,1/.7,1/.9],mate:.9}),m);bd.scale.set(1.3,.7,.9);bd.position.y=.25;g.add(bd);u.bd=bd;
  const hd=new THREE.Group();hd.position.set(.46,.33,.13);hd.rotation.set(.1,.55,-.1);g.add(hd);hd.add(new THREE.Mesh(tinta('gatoCab',P,{mate:.75}),m));u.hd=hd;u.ears=[];
  [-1,1].forEach(sd=>{const p=new THREE.Group(),e=new THREE.Mesh(tinta('gatoOreja',[P[0],P[1],0xf0b0a8],{sc:[.92,.92,.92],mate:.9}),m);p.position.set(sd*.125,.135,.02);p.rotation.set(-.12,sd*.25,-sd*.38);p.add(e);hd.add(p);u.ears.push(e)});
  const tl=new THREE.Mesh(tinta('gatoCola',P,{mate:.9}),m);tl.position.set(-.3,.1,.16);tl.rotation.x=1.5;g.add(tl);u.tl=tl}
export function makeCat(){
  cat=new THREE.Group();
  {const P=[0xead0ac,0xc48f58,0xfaf3e6],m=serMat(toonGrad),u=cat.userData;gatoPiezas(cat,P,m,u)}
  cat.position.set(4.3,Y0+.05,2.6);cat.rotation.y=-.5;cat.userData.itemId='gato';cat.visible=false;scene.add(cat);
  heart=spr(glowTex,0xff9fb0,.5,0,true);heart.visible=false;scene.add(heart);
}
import {heroDo} from './hero.js';
import {ConeGeometry,SphereGeometry} from '../smooth.js';
let petP=false;
export function petCat(){if(petP)return;petP=true;heroDo({kind:'pet',at:[cat.position.x,cat.position.y,cat.position.z],done:()=>{petP=false;petCat0()}})}
function petCat0(){heart.position.set(cat.position.x+.4,cat.position.y+1,cat.position.z);heart.visible=true;heartT=1.6;A.meow();A.chime(.2,2);toast('Ronronea…');UX.hap(25)}
export function catStep(dt,T){
  cat.visible=Object.keys(state.repaired).length>0;
  if(heart.visible){heartT-=dt;heart.position.y+=dt*.6;heart.material.opacity=clamp(heartT,0,1);heart.scale.setScalar(.7+.2*Math.sin(T*8));if(heartT<=0)heart.visible=false}
  /* duerme: respira con el lomo (no con todo el cuerpo), mueve la punta de la cola y de vez en cuando le tiembla una oreja */
  {const u=cat.userData,b=Math.sin(T*1.15+Math.sin(T*.21)*.6);u.bd.scale.set(1.3+b*.012,.7+b*.03,.9+b*.02);u.bd.position.y=.25+b*.012;
   u.tl.rotation.z=Math.sin(T*.6)*.1+Math.max(0,Math.sin(T*.23+1))*Math.sin(T*3.1)*.08;
   u.tw=(u.tw==null?4:u.tw)-dt;if(u.tw<-.18){u.tw=5+Math.random()*9;u.ei=(Math.random()*2)|0}
   u.ears.forEach((e,i)=>{e.rotation.x=u.tw<0&&i===(u.ei||0)?Math.sin((u.tw+.18)/.18*Math.PI*2)*.35:0})}
}
