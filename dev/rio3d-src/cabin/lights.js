/* lights.js — luces de la escena (luna, hemisférica, cálida) y encendido gradual de lámparas según las reparaciones */
import * as THREE from 'three';
import {scene,RT} from './core.js';
import {spr,glowTex} from './util.js';
import {state} from './state.js';
import {gustAt} from '../style.js';
import {D} from './tod.js';
import {glowMat} from '../rio/lm-parts.js';
// luces y brillos que crean otros módulos (faroles, bombillas, nichos, lámpara, ventana, farol de mano)
export const LT={porchL:[],bulbs:[],nichoGlow:[],lampL:null,lampGlow:null,winL:null,handL:null};
// nivel de encendido (0..1) de cada grupo de luz
export const LS={hemi:null,key:null,warm:null};   // luces de ambiente: las reajusta sky.js según la hora
export const lit={lamp:0,lant:0,str:0,nich:0,moon:0,smoke:0,rain:0};
export function initLights(){
  const hemi=new THREE.HemisphereLight(0xe6c6cc,0x7a6058,1.1);scene.add(hemi);LS.hemi=hemi;
  const moon=new THREE.DirectionalLight(0xffc08c,1.2);moon.position.set(-12,18,16);moon.target.position.set(4,4,0);scene.add(moon,moon.target);
  LS.key=moon;moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);Object.assign(moon.shadow.camera,{left:-20,right:22,top:16,bottom:-14,near:1,far:70});moon.shadow.bias=-.0011;moon.shadow.normalBias=.07;
  const warm=new THREE.DirectionalLight(0xffd2b0,.3);warm.position.set(14,6,14);scene.add(warm);LS.warm=warm;
}
export function makeLamp(){
  LT.lampL=new THREE.PointLight(0xffc88a,0,14,1.4);LT.lampL.position.set(1.5,7.2,-.6);scene.add(LT.lampL);
  LT.lampGlow=spr(glowTex,0xffc88a,4.5,0,true);LT.lampGlow.position.set(1.5,7.15,-1);scene.add(LT.lampGlow);
}
export function makeHand(){LT.handL=new THREE.PointLight(0xffd7a0,0,9,1.6);scene.add(LT.handL)}
export function makeWin(){LT.winL=new THREE.PointLight(0xffd9a8,0,9,1.5);LT.winL.position.set(2.4,6.2,-1.6);scene.add(LT.winL)}
// encendido según reparaciones: lámpara, faroles, luces de cuerda, nichos, luz de ventana
export function lightStep(dt){
  const T=RT.T,R_=state.repaired,tgt={lamp:R_.lampara&&R_.panel?1:0,lant:R_.techo?1:0,str:R_.luces?1:0,nich:R_.nichos?1:0,moon:R_.ventana?1:0,smoke:R_.techo?1:0,rain:R_.techo?1:0};
  for(const n in lit)lit[n]+=(tgt[n]-lit[n])*Math.min(1,dt*1.6);
  const fl=.93+.05*Math.sin(T*9)+.03*Math.sin(T*23),gk=.3+.7*D.glowK;   // de día las lámparas casi no se notan
  LT.lampL.intensity=2.6*lit.lamp*fl*gk;LT.lampGlow.material.opacity=.55*lit.lamp*fl*gk;
  LT.porchL.forEach((p,i)=>{p.L.intensity=1.6*lit.lant*(fl+.02*i)*gk;p.gl.material.opacity=.7*lit.lant*fl*gk;if(p.body.userData.c0)p.body.material.color.copy(p.body.userData.c0).multiplyScalar(.45+.65*lit.lant*(.35+.65*D.glowK));else p.body.material.emissiveIntensity=lit.lant*(.4+.6*D.glowK)});glowMat.uniforms.k.value=D.glowK;
  /* los faroles del porche cuelgan de su cordón: péndulos que el viento empuja y que se van parando solos */
  LT.porchL.forEach((p,i)=>{if(!p.g)return;const gu=gustAt(p.b.x*3+i*40,p.b.z);p.av+=(-20*p.a-.9*p.av+(gu-.3)*2.2+Math.sin(T*.83+i*2.1)*.25)*dt;p.a=Math.max(-.35,Math.min(.35,p.a+p.av*dt));
    p.g.rotation.z=p.a;p.g.rotation.x=p.a*.45*Math.sin(T*.41+i);p.g.position.x=p.b.x+Math.sin(p.a)*.75;p.g.position.y=p.b.y+(1-Math.cos(p.a))*.75});
  LT.bulbs.forEach((b,i)=>{b.material.opacity=lit.str*(.55+.15*Math.sin(T*2+i))*gk});
  LT.nichoGlow.forEach((g,i)=>{g.material.opacity=.7*lit.nich*(.8+.2*Math.sin(T*1.6+i*2))*gk});
  LT.winL.intensity=1.2*lit.moon*gk;
}
