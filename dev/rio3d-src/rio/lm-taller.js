/* lm-taller.js — taller de faroles (chōchin-ya) de la aldea: fachada con rótulo y faroles colgados, e interior para la ceremonia de hacer un farol.
   El interior es un cuarto aparte (ref propio), alejado del pueblo, al que se entra con la visita. El farol de trabajo cambia según el paso:
   armazón de bambú en espiral → papel washi → palabra pintada → vela encendida. Todo lo animado lleva noMerge. */
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,kanjiTex} from './lm-parts.js';
import {chochin} from './lm-deco.js';
const COL=[0xd9453a,0xf0c850,0xf6f1e3,0xc2453a,0x3d5f9a,0xe9577a,0xf0933a,0xf6f1e3];
export const PALABRAS=[
 {c:'放',es:'Soltar',en:'Let go',ja:'手放す'},{c:'静',es:'Calma',en:'Calm',ja:'静けさ'},{c:'縁',es:'Vínculo',en:'Bond',ja:'縁'},{c:'謝',es:'Gratitud',en:'Gratitude',ja:'感謝'},{c:'灯',es:'Luz',en:'Light',ja:'灯り'}];
/* fachada: se añade al marco h de una casa ya construida (frente en +z) */
export function tallerFuera(h,{w,d,ht}){
  /* rótulo vertical sobre poste y farol grande de entrada */
  cyl(h,.08,.1,2.6,0x5a3d32,-w/2-1.1,1.3,d/2+1.3,6);bx(h,.62,1.9,.12,0xffffff,-w/2-1.1,2.2,d/2+1.3,{map:kanjiTex('灯屋','#e8d9b0','#8d2a23',96,300)});
  chochin(h,0,ht*.74,d/2+.55,0xd9453a,1.9,true);gl(h,0xffc77a,5.5,0,ht*.74,d/2+.9,.8);
  /* bastidor exterior con faroles de varios tamaños */
  for(const sx of[-1,1])cyl(h,.07,.09,2.9,0x5a3d32,sx*2.4,1.45,d/2+1.7,6);bx(h,4.9,.1,.1,0x5a3d32,0,2.8,d/2+1.7);
  for(let i=0;i<6;i++){const x=-2+i*.8;chochin(h,x,2.25+(i%2)*.18,d/2+1.7,COL[i%COL.length],.95+(i%3)*.12,true)}
  /* bambú apilado contra la pared y papel secando en un tendedero */
  for(let i=0;i<6;i++){const m=cyl(h,.05,.05,3.1,0x8aa65a,w/2+.2+i*.12,1.5,-d/2+.5+i*.1,5);m.rotation.z=.12+i*.01}
  bx(h,.04,.04,3.4,0x5a3d32,-w/2-.3,1.8,0).position.z=0;
  for(let i=0;i<5;i++)bx(h,.03,.6,.5,0xf6f1e3,-w/2-.3,1.45,-1.3+i*.65)}
/* interior: devuelve {ref, wl:{set(paso,progreso,palabra), tab(palabra)}} */
export function tallerInterior(g,{side,hwv}){
  const ti=new THREE.Group();ti.position.set(-side*(hwv+70),34,0);g.add(ti);ti.userData.noMerge=true;ti.visible=false;
  const E={emissive:0x5a452c},wallM=MT(0xe3cf9a,{side:THREE.BackSide,emissive:0x5a4a26}),R=new THREE.Mesh(new THREE.BoxGeometry(9.4,3.6,7.4),wallM);R.position.y=1.8;ti.add(R);
  bx(ti,9.38,.06,7.38,0xb0876c,0,.03,0,{map:tex('plank'),emissive:0x3a2a18});bx(ti,4,.05,3,0xcdc490,0,.07,-1.7,{map:tex('straw'),emissive:0x4a3c20});
  for(let i=-3;i<=3;i++)bx(ti,.16,.16,7.3,0x3a2a24,i*1.45,3.45,0);for(const z of[-2.4,0,2.4])bx(ti,9.3,.16,.16,0x3a2a24,0,3.3,z);
  /* mesa de trabajo baja, banqueta y utensilios */
  bx(ti,2.3,.1,1.1,0x6d4a3a,0,.52,-.4,{emissive:0x22160e});for(const sx of[-1,1])for(const sz of[-1,1])bx(ti,.1,.5,.1,0x3a2a24,sx*1.05,.26,-.4+sz*.45);
  bx(ti,.5,.04,.34,0x2a2c33,.8,.59,-.2);cyl(ti,.025,.025,.34,0x8a6a4a,.7,.62,-.1,5).rotation.z=1.4;cyl(ti,.1,.08,.12,0xefe6cf,-.85,.63,-.3,8);bx(ti,.4,.02,.3,0xf6f1e3,-.8,.585,.05);
  /* el maestro, sentado detrás de la mesa */
  {const M=new THREE.Group();M.position.set(0,0,-1.55);ti.add(M);cyl(M,.46,.34,.8,0x3d4a6b,0,.4,0,8);cyl(M,.32,.3,.7,0x2f3a5a,0,1.0,0,8);const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),MT(0xe8c09a));hd.position.y=1.58;M.add(hd);const hr=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),MT(0x2a2c33));hr.position.set(0,1.62,-.03);hr.scale.set(1,.8,1);M.add(hr);
    bx(M,.1,.1,.7,0x2f3a5a,.34,1.1,.35);bx(M,.1,.1,.7,0x2f3a5a,-.34,1.1,.35);bx(M,.7,.06,.5,0x7a3b3b,0,.03,.1)}
  /* pared izquierda: estante con faroles terminados; derecha: moldes de madera, bobinas de bambú y rollos de papel; fondo: rótulo y ventana */
  bx(ti,.3,.06,6,0x6d4a3a,-4.3,1.3,0,{emissive:0x22160e});bx(ti,.3,.06,6,0x6d4a3a,-4.3,2.3,0,{emissive:0x22160e});
  for(let i=0;i<8;i++){chochin(ti,-4.25,1.65,-2.6+i*.75,COL[i%COL.length],.85,true);if(i%2)chochin(ti,-4.25,2.65,-2.2+i*.75,COL[(i+3)%COL.length],.85,true)}
  bx(ti,.3,.06,6,0x6d4a3a,4.3,1.0,0,{emissive:0x22160e});bx(ti,.3,.06,6,0x6d4a3a,4.3,2.0,0,{emissive:0x22160e});
  for(let i=0;i<7;i++){cyl(ti,.2,.2,.6,0xcfae7a,4.25,1.34,-2.7+i*.9,10);cyl(ti,.17,.17,.5,0x8aa65a,4.25,2.3,-2.7+i*.9,10)}
  for(let i=0;i<5;i++){const r=cyl(ti,.1,.1,.9,0xf6f1e3,4.25,1.1,-2.4+i*1.2,8);r.rotation.x=Math.PI/2}
  bx(ti,2.4,2.2,.1,0xffffff,0,2.0,-3.62,{map:kanjiTex('灯','#e8d9b0','#8d2a23',160,160),emissive:0x2a2214});bx(ti,.06,1.6,.06,0x3a2a24,-1.4,1.8,-3.6);bx(ti,.06,1.6,.06,0x3a2a24,1.4,1.8,-3.6);
  bx(ti,1.5,1.4,.08,0xffd890,3.2,1.9,-3.64,{emissive:0xe8b86a});bx(ti,.06,1.5,.1,0x3a2a24,3.2,1.9,-3.62);bx(ti,1.6,.06,.1,0x3a2a24,3.2,1.9,-3.62);
  for(let i=0;i<7;i++)chochin(ti,-3+i,2.75,1.8+(i%2)*.4,COL[(i*3)%COL.length],1.0,true);
  gl(ti,0xffc77a,9,0,2.6,0,.5);gl(ti,0xffc77a,6,-2.4,2.4,1.8,.45);gl(ti,0xffc77a,6,2.4,2.4,1.8,.45);
  /* farol de trabajo sobre la mesa */
  const wl=new THREE.Group();wl.position.set(0,.57,-.4);ti.add(wl);
  const nm=o=>{o.userData.noMerge=true;return o},rings=[],ringM=new THREE.MeshBasicMaterial({color:0xb08a52});
  for(let i=0;i<12;i++){const r=nm(new THREE.Mesh(new THREE.TorusGeometry(.2+Math.sin(i/11*Math.PI)*.04,.012,5,18),ringM));r.rotation.x=Math.PI/2;r.position.y=.05+i*.045;r.visible=false;wl.add(r);rings.push(r)}
  const pm=new THREE.MeshBasicMaterial({color:0xefe4c6,side:THREE.DoubleSide,transparent:true,opacity:.96}),paper=nm(new THREE.Mesh(new THREE.CylinderGeometry(.235,.235,.52,18,1,true),pm));paper.position.y=.31;paper.visible=false;wl.add(paper);
  for(const [y,col] of[[.045,0x3a2a24],[.575,0x3a2a24]]){const c=nm(new THREE.Mesh(new THREE.CylinderGeometry(.22,.2,.05,14),new THREE.MeshBasicMaterial({color:col})));c.position.y=y;wl.add(c)}
  const kp=[0,Math.PI].map(a=>{const m=nm(new THREE.Mesh(new THREE.PlaneGeometry(.22,.28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true})));m.position.set(Math.sin(a)*.238,.31,Math.cos(a)*.238);m.rotation.y=a;m.visible=false;wl.add(m);return m});
  const glow=nm(spr(0xffc77a,3.2));glow.position.y=.33;glow.material.opacity=0;glow.material.depthTest=false;wl.add(glow);
  /* tablilla con la palabra elegida, apoyada en la mesa */
  const tb=nm(new THREE.Mesh(new THREE.PlaneGeometry(.3,.38),new THREE.MeshBasicMaterial({color:0xffffff})));tb.position.set(1.0,.78,-.62);tb.rotation.x=-.25;tb.visible=false;ti.add(tb);bx(ti,.34,.04,.1,0x3a2a24,1.0,.58,-.52);
  const setTex=(m,ch)=>{m.material.map=kanjiTex(ch,'#ebdcb4','#8d2a23',128,160);m.material.needsUpdate=true};
  const api={ref:ti,
    /* paso: 0 armando el armazón (n = vueltas 0..12), 1 papel, 2 elegir palabra, 3 pintada, 4 vela encendida */
    set(step,n,ch){rings.forEach((r,i)=>{r.visible=step===0?i<n:true});paper.visible=step>=1;pm.color.set(step>=4?0xffd9a0:0xefe4c6);
      for(const m of kp){m.visible=step>=3;if(step>=3)setTex(m,ch);m.material.color.set(step>=4?0xffe9c0:0xffffff)}
      tb.visible=step===2;if(step===2)setTex(tb,ch);glow.material.opacity=step>=4?.75:0;api.lit=step>=4},
    lit:false,tick(t){if(api.lit)glow.material.opacity=.65+.1*Math.sin(t*7)+.05*Math.sin(t*13)}};
  api.set(0,0,'放');return api}
