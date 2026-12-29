/* persona.js — el lanchero esculpido, por piezas articuladas. Lo usan la canoa (rio/boat.js), la cabaña (cabin/hero.js), los pescadores y el taller.
   Todas las piezas miran a −z y tienen el mismo sistema local que antes ocupaban los cilindros, así que la animación no cambia. */
import * as THREE from 'three';
import {tinta,serMat} from './escultura.js';
import {toonGrad,tex} from './style.js';
export const PAL={anil:0x2b4a82,anilD:0x223c6c,anilL:0x7c9bcc,pant:0x2a3148,piel:0xdcae88,pelo:0x24212a,venda:0xe2dac6,blanco:0xf2efe6,una:0xf0cdb4};
let tela=null,liso=null;const memo=new Map();
const TL=()=>tela||(tela=serMat(toonGrad,{map:tex('cloth')})),PI=()=>liso||(liso=serMat(toonGrad));
const pieza=(n,pal,o)=>{const k=n+pal.join()+JSON.stringify(o||0);let g=memo.get(k);if(!g){g=tinta(n,pal,o);memo.set(k,g)}return g};
const pon=(par,g,m)=>{const q=new THREE.Mesh(g,m);par.add(q);return q};
export const torsoT=(par,c=PAL.anil,l=PAL.anilL)=>pon(par,pieza('pTorso',[c,PAL.venda,l],{mate:.85,tela:[2,2]}),TL());
export const cabezaT=par=>pon(par,pieza('pCabeza',[PAL.piel,PAL.pelo,PAL.blanco],{mate:.55}),PI());
export const mangaT=(par,sd,c=PAL.anil)=>pon(par,pieza('pManga',[c],{mate:.85,tela:[1,2],espejo:sd<0}),TL());
export const antebrazoT=(par,sd)=>pon(par,pieza('pAntebrazo',[PAL.anilD,PAL.piel,PAL.venda],{mate:.65,espejo:sd<0}),PI());
export const lotoT=par=>pon(par,pieza('pLoto',[PAL.pant,PAL.venda],{mate:.85,tela:[2,2]}),TL());
/* muslo y espinilla miden 1 de largo: la animación los estira */
export const musloT=par=>pon(par,pieza('pMuslo',[PAL.pant],{mate:.85,sc:[1,1/.42,1],tela:[1,.9]}),TL());
export const espinillaT=par=>pon(par,pieza('pEspinilla',[PAL.pant],{mate:.85,sc:[1,1/.42,1],tela:[1,.9]}),TL());
export const pieT=(par,sd)=>pon(par,pieza('pPie',[PAL.venda],{mate:.85,espejo:sd<0}),PI());
export const palmaT=par=>pon(par,pieza('manoPalma',[PAL.piel],{mate:.5}),PI());
export const dedoT=(par,sc)=>pon(par,pieza('manoDedo',[PAL.piel,PAL.una],{mate:.4,...(sc?{sc}:{})}),PI());
/* cejas y ojos siguen siendo piezas sueltas: parpadean */
