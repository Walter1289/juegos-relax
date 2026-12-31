/* persona.js — el lanchero esculpido, por piezas. cuerpo.js las viste sobre un esqueleto para la canoa, la cabaña, los pescadores y el maestro del taller.
   Todas las piezas miran a −z. */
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
/* piezas sueltas para el esqueleto (cuerpo.js) */
export const geoPersona=pieza,telaM=()=>TL(),pielM=()=>PI();
export const palmaT=par=>pon(par,pieza('manoPalma',[PAL.piel],{mate:.5}),PI());
export const dedoT=(par,sc)=>{const m=pon(par,pieza('manoDedo',[PAL.piel,PAL.una],{mate:.4,...(sc?{sc}:{})}).clone(),PI());m.userData.l=sc?sc[2]:1;return m};
/* dedo grande (taller en primera persona) que se dobla por sus dos falanges: la piel se curva en los nudillos en vez de girar entero.
   Son pocos vértices y solo se rehacen cuando cambia el gesto */
export function flexiona(m,a,b){const U=m.userData;if(U.fa!==undefined&&Math.abs(U.fa-a)+Math.abs(U.fb-b)<.004)return;U.fa=a;U.fb=b;const g=m.geometry,P=g.attributes.position,N=g.attributes.normal;if(!U.p0){U.p0=P.array.slice();U.n0=N.array.slice()}
  const p=U.p0,n=U.n0,L=U.l||1,J=[-.0215*L,-.0415*L],w=.009*L;for(let i=0;i<P.count;i++){let y=p[i*3+1],z=p[i*3+2],v=n[i*3+1],q=n[i*3+2];const z0=z;
    for(const [j,t] of[[1,b],[0,a]]){let k=(J[j]+w-z0)/(2*w);k=k<0?0:k>1?1:k;const g_=t*k*k*(3-2*k);if(!g_)continue;const c=Math.cos(g_),s=Math.sin(g_),dz=z-J[j],Y=y*c-dz*s,Z=y*s+dz*c;y=Y;z=Z+J[j];const A=v*c-q*s;q=v*s+q*c;v=A}
    P.setXYZ(i,p[i*3],y,z);N.setXYZ(i,n[i*3],v,q)}P.needsUpdate=N.needsUpdate=true}
/* cejas y ojos siguen siendo piezas sueltas: parpadean */
