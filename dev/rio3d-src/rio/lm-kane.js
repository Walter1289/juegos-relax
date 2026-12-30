/* lm-kane.js — campanario del templo (marco de la plataforma: piso 2,25 · postes en x ±4, z 0 y ±3,2 · viga maestra 7,3). Postes lacados con basa y collarines,
   zapatas y ménsulas de tres bloques, cabios a la vista, piso de tablas, barandal y el ariete colgado de sus sogas. El tejado y la campana los pone lm-build.js. */
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT} from './core.js';
import {bx,grainUV} from './lm-parts.js';
import {torno} from './lm-deco.js';
import {malSoga} from './rocas.js';
import {Acopio,mats,rect,chaf} from './farol.js';
import {hash} from './util.js';
const RO=0xad4636,DK=0x4a3226,AM=0xe6bd68,PY=2.25;
export function* campanario(h){const L=new Acopio(),S=new Acopio(),O=new Acopio();
  /* piso: tablas de frente a fondo sobre un zócalo con cabezas de viga */
  {const m=bx(h,8.96,.17,6.96,0x5a4335,0,2.115,0,{map:tex('plank')});grainUV(m.geometry,8.96,.17,6.96,.6,0)}for(let i=0;i<30;i++){const x=-4.5+(i+.5)*.3;L.liston([x,PY-.025,-3.5-hash(i,1)*.02],[x,PY-.025,3.5+hash(i,2)*.02],.293,.05,[0,1,0],[0x9c765a,0x8b674d,0xa88264,0x93705a][(hash(i,3)*4)|0],.88+.24*hash(i,4),0)}
  yield;for(const x of[-4,4])for(const z of[-3.2,0,3.2]){S.prisma(rect(.52,.52,.06),[[2.1,1],[PY+.10,1],[PY+.16,.90]],0xa8a49a,{x,z});torno(h,[[.36,PY+.14],[.345,4.4],[.32,6.55]],0xc23f33,x,0,z,20);for(const [y,a] of[[PY+.16,.16],[PY+.62,.05],[5.98,.05],[6.30,.12]])O.torno([[.385,y],[.395,y+.015],[.395,y+a-.015],[.385,y+a]],AM,20,x,z);yield}
  /* vigas: dos anillos, con las puntas pasantes pintadas */
  const px=(x0,x1,y,z,a,b,c,f=1)=>L.liston([x0,y,z],[x1,y,z],a,b,[0,0,f],c),pz=(z0,z1,y,x,a,b,c,f=1)=>L.liston([x,y,z0],[x,y,z1],a,b,[f,0,0],c);
  for(const s of[-1,1]){px(-4.75,4.75,5.62,s*3.2,.30,.20,RO,s);px(-4.9,4.9,6.68,s*3.2,.34,.34,RO,s);px(-4.9,4.9,7.42,s*3.35,.26,.34,RO,s);pz(-3.95,3.95,5.44,s*4,.28,.20,RO,s);pz(-4.05,4.05,6.62,s*4,.34,.32,RO,s);pz(-4.05,4.05,7.40,s*4.15,.26,.32,RO,s);
    px(-4.7,4.7,6.90,s*3.42,.10,.06,AM,s);for(const e of[-1,1]){O.cara((e>0?[[4.76*e,5.50,s*3.2+.08],[4.76*e,5.50,s*3.2-.08],[4.76*e,5.74,s*3.2-.08],[4.76*e,5.74,s*3.2+.08]]:[[4.76*e,5.50,s*3.2-.08],[4.76*e,5.50,s*3.2+.08],[4.76*e,5.74,s*3.2+.08],[4.76*e,5.74,s*3.2-.08]]),AM)}}
  yield;/* ménsulas: bloque, brazo curvo y tres dados, sobre cada poste y a media luz */
  const men=(x,z,g)=>{const [a,b]=g?[0,1]:[1,0];L.prisma(rect(.22,.22,.03),[[6.84,.72],[6.92,1],[7.02,1]],RO,{x,z,base:1});L.liston([x-a*.62,7.08,z-b*.62],[x+a*.62,7.08,z+b*.62],.16,.13,[b,0,a],RO);for(const q of[-1,0,1])L.prisma(rect(.12,.12,.02),[[7.15,.74],[7.20,1],[7.29,1]],RO,{x:x+a*q*.54,z:z+b*q*.54,base:1})};
  for(const s of[-1,1]){for(const x of[-4,-2,0,2,4])men(x,s*3.3,0);for(const z of[-1.6,0,1.6])men(s*4.1,z,1)}
  yield;/* cabios bajo el alero, con la testa clara */
  for(const s of[-1,1]){for(let i=0;i<27;i++){const x=-5.6+i*.431;L.liston([x,7.66,s*3.2],[x,7.72,s*5.9],.09,.11,[0,-1,0],DK,1,1)}for(let i=0;i<19;i++){const z=-3.9+i*.433;L.liston([s*4.0,7.66,z],[s*5.9,7.72,z],.09,.11,[0,-1,0],DK,1,1)}}
  /* viga de la campana y herraje */
  L.liston([0,6.62,-3.3],[0,6.62,3.3],.36,.42,[0,-1,0],DK);O.torno([[.09,6.36],[.10,6.40],[.10,6.46]],0x3a3a3e,12);torno(h,[[.035,5.72],[.035,6.42]],0x3a3a3e,0,0,0,10);
  yield;/* barandal a los lados y al fondo; el frente queda abierto a la escalera */
  {const poste=(x,z)=>{L.prisma(chaf(.13),[[PY,1],[PY+.86,1]],RO,{x,z,tapa:0});O.torno([[.075,PY+.86],[.085,PY+.89],[.05,PY+.93],[.085,PY+.99],[.07,PY+1.07],[.02,PY+1.13],[0,PY+1.16]],AM,12,x,z)};for(const s of[-1,1]){for(const [a,b] of[[-2.68,-.52],[.52,2.68]]){poste(s*4.28,(a+b)/2);for(const [y,w] of[[.80,.09],[.50,.06],[.22,.06]])pz(a-.1,b+.1,PY+y,s*4.28,w,w,RO,s)}}
    for(const [a,b] of[[-3.48,-1.8],[-1.8,0],[0,1.8],[1.8,3.48]]){if(a>-3)poste(a,-3.38);for(const [y,w] of[[.80,.09],[.50,.06],[.22,.06]])px(a,b,PY+y,-3.38,w,w,RO,-1)}}
  const M=mats();h.add(new THREE.Mesh(L.geo(),M.L),new THREE.Mesh(S.geo(),M.S),new THREE.Mesh(O.geo(),M.O))}
/* ariete: tronco zunchado que cuelga de dos sogas; visit.js mueve position.z (reposo 2,6) */
export function ariete(h){const g=new THREE.Group();g.position.set(0,3.9,2.6);g.userData.noMerge=true;h.add(g);const m=new THREE.Mesh(new THREE.CylinderGeometry(.19,.20,2.5,16,1).rotateX(Math.PI/2),MT(0x8a6648,{map:tex('bark')}));m.position.z=.0;g.add(m);
  for(const z of[-1.12,-.98,1.12]){const a=new THREE.Mesh(new THREE.TorusGeometry(.2,.018,6,20),MT(0x3a3a3e));a.position.z=z;g.add(a)}
  for(const z of[-.62,.62]){malSoga(g,[new THREE.Vector3(0,.18,z),new THREE.Vector3(0,1.4,z*.98),new THREE.Vector3(0,2.62,z*.95)],.035);const a=malSoga(g,Array.from({length:9},(_,i)=>new THREE.Vector3(Math.cos(i/9*6.283)*.215,Math.sin(i/9*6.283)*.215,z)),.03,true);void a}
  malSoga(g,[new THREE.Vector3(0,-.18,.95),new THREE.Vector3(.02,-.6,.98),new THREE.Vector3(0,-1.05,.96)],.03);return g}
