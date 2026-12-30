/* lm-salon.js — salón del señor, en el segundo piso de la torre del castillo. Marco: x ±7,5 · z −5,5 (fondo) … 5,5 · piso 0 · estrado z < −2,5 a 0,30 ·
   cielo 3,40. Tatamis sueltos, estrado lacado, puertas pintadas (pino al centro, grullas a los lados, montes con niebla en los muros), puertas de
   borlas y ventana de estudio en el estrado, pared de shoji a la espalda y cielo de casetones dorados. */
import * as THREE from 'three';
import {tex,toonGrad} from '../style.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,grainUV} from './lm-parts.js';
import {byobu,yoroi,ikebana,zabuton,shokudai,katanaKake,torno,paintTex} from './lm-deco.js';
import {interior,papel} from './lm-te.js';
import {pintura,puertas,tatami} from './lm-buke.js';
import {Acopio,mats,chaf} from './farol.js';
import {hash} from './util.js';
const TE=3.40,ES=.30,TAU=6.2832,LC=0x1e1210,DK=0x3d2b20,WD=0x6e4f38,OR=0xc79a4c;
/* montes con niebla para los muros largos: el lienzo se estira casi al doble, así que todo va dibujado angosto */
let _mo=null;function* montes(){if(_mo)return _mo;const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=4177;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  x.fillStyle='#cda656';x.fillRect(0,0,W,H);for(let j=0;j<6;j++)for(let i=0;i<30;i++){const v=r();x.fillStyle=`rgba(${v<.5?'255,228,156':'120,84,28'},${.04+v*.08})`;x.fillRect(i*35-1,j*88-1,35,88);x.strokeStyle='rgba(96,66,22,.16)';x.lineWidth=.7;x.strokeRect(i*35,j*88,35,88)}
  yield;for(const [n,y0,am,col] of[[5,250,150,['#8d9a80','#c6ac6c']],[6,330,130,['#5f7a68','#b9a266']],[7,410,110,['#3c564a','#8f8d5c']]]){const P=[[0,H]],k=W/n;for(let i=-1;i<=n;i++){const cx=i*k+k*(.3+r()*.4),h=am*(.55+r()*.5);for(let q=0;q<=14;q++){const u=q/7-1,a=Math.pow(Math.max(0,1-Math.abs(u)),1.35);P.push([cx+u*k*.62,y0-h*a-r()*5*a])}}P.push([W,H]);P.sort((a,b)=>a[0]-b[0]);
    const g=x.createLinearGradient(0,y0-am,0,y0+60);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);x.fillStyle=g;x.beginPath();x.moveTo(-20,H);P.forEach(p=>x.lineTo(...p));x.lineTo(W+20,H);x.fill();x.strokeStyle='rgba(34,38,32,.5)';x.lineWidth=1.6;x.stroke();
    for(let i=0;i<130;i++){const p=P[1+(r()*(P.length-2)|0)];x.strokeStyle='rgba(34,42,34,.28)';x.lineWidth=1+r();x.beginPath();x.moveTo(p[0],p[1]+4);x.lineTo(p[0]+r()*8-4,p[1]+18+r()*46);x.stroke()}
    /* pinos en la falda y banco de niebla que los corta */
    for(let i=0;i<46;i++){const px=r()*W,py=y0+16+r()*34,e=9+r()*9;x.strokeStyle='#33251c';x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+r()*3-1.5,py-e*2);x.stroke();for(let q=0;q<4;q++){x.fillStyle=['#24402f','#375a40','#4d7450'][q%3];x.beginPath();x.ellipse(px+(r()-.5)*5,py-e*(.7+q*.42),e*(.5-q*.07),e*.18,0,0,TAU);x.fill()}}
    for(let i=0;i<7;i++){const cx=r()*W,cy=y0+44+r()*24,l=60+r()*110;x.fillStyle='rgba(240,214,146,.62)';x.beginPath();for(let q=0;q<6;q++){const u=q/5-.5;x.ellipse(cx+u*l,cy+Math.sin(q*2+cx)*5,l*.14,11+7*Math.cos(u*3),0,0,TAU)}x.fill()}yield}
  /* río y dos barcas; bandada de gansos */
  x.fillStyle='rgba(66,98,112,.85)';x.beginPath();x.moveTo(0,478);x.bezierCurveTo(200,448,420,492,640,466);x.bezierCurveTo(800,450,920,482,W,462);x.lineTo(W,H);x.lineTo(0,H);x.fill();for(let i=0;i<30;i++){const a=r()*W,b=480+r()*28;x.strokeStyle='rgba(230,234,220,.4)';x.lineWidth=1.1;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+9,b-4,a+18,b+4,a+28,b);x.stroke()}
  for(let i=0;i<11;i++){const px=560+i*11+(i>5?(i-5)*8:0),py=96+Math.abs(i-5)*7;x.strokeStyle='#3a332c';x.lineWidth=2;x.beginPath();x.moveTo(px-6,py-4);x.quadraticCurveTo(px-2,py-5,px,py);x.quadraticCurveTo(px+3,py-6,px+7,py-5);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return _mo=t}
/* casetón: flor de cuatro pétalos dentro de un marco, sobre oro; se repite */
let _ca=null;const caseton=()=>{if(_ca)return _ca;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b98f42';x.fillRect(0,0,128,128);x.fillStyle='#2f4a42';x.beginPath();x.arc(64,64,47,0,TAU);x.fill();x.strokeStyle='#e4c474';x.lineWidth=3;x.stroke();for(let i=0;i<8;i++){const a=i*TAU/8;x.fillStyle=i%2?'#c9503c':'#efe2bc';x.beginPath();x.ellipse(64+Math.cos(a)*23,64+Math.sin(a)*23,16,8,a,0,TAU);x.fill()}x.fillStyle='#e4c474';x.beginPath();x.arc(64,64,10,0,TAU);x.fill();for(let i=0;i<4;i++){const a=i*TAU/4+.785;x.fillStyle='#8a3a2c';x.beginPath();x.arc(64+Math.cos(a)*76,64+Math.sin(a)*76,18,0,TAU);x.fill()}
  _ca=new THREE.CanvasTexture(c);_ca.colorSpace=THREE.SRGBColorSpace;_ca.wrapS=_ca.wrapT=THREE.RepeatWrapping;_ca.anisotropy=8;return _ca};
export function* salonSenor(h){const L=new Acopio(),dentro=new Set(),D=o=>{dentro.add(o);return o},vx=(x0,x1,y,z,a,b,c=WD,f=1)=>L.liston([x0,y,z],[x1,y,z],a,b,[0,0,f],c),vz=(z0,z1,y,x,a,b,c=WD,f=1)=>L.liston([x,y,z0],[x,y,z1],a,b,[f,0,0],c),
  T=(w,a,d,c,map,dens,x,y,z)=>{const m=bx(h,w,a,d,c,x,y,z,{map:tex(map)});grainUV(m.geometry,w,a,d,dens,hash(x*3+z,y));return D(m)},laca=(w,a,d,c,x,y,z)=>{const m=D(bx(h,w,a,d,c,x,y,z,{}));m.material.defines=Object.assign({},m.material.defines,{LACA:''});return m};
  /* cascarón: lo que asome por una junta es cal en sombra */
  const R=new THREE.Mesh(new THREE.BoxGeometry(15,3.5,11),MT(0xe2d2ae,{side:THREE.BackSide,map:tex('cal')}));{const u=R.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*1.6)}R.position.y=1.72;h.add(D(R));
  /* ---- suelo: ocho filas abajo y tres en el estrado ---- */
  yield;T(14.9,.02,10.9,0x453a26,'straw',1.4,0,-.012,0);{let i=0;for(let f=0;f<8;f++){yield;const z=-2.0+f*1.0;for(let q=0;q<(f%2?9:8);q++){const a=f%2&&(q===0||q===8),w=a?.932:1.865,x=f%2?(q===0?-6.99:q===8?6.99:-7.46+.932+(q-.5)*1.865):-7.46+(q+.5)*1.865;tatami(T,w,1.0,x,.015,z,i++)}}
    for(let f=0;f<3;f++){yield;for(let q=0;q<8;q++)tatami(T,1.865,.98,-7.46+(q+.5)*1.865,ES+.015,-5.0+f*.98,i++)}}
  T(14.9,ES-.01,3.0,0x3a2a20,'plank',.7,0,ES/2-.01,-4.02);laca(14.95,.10,.12,0x1c1412,0,ES-.02,-2.51);laca(14.95,.13,.05,0x6e231b,0,.13,-2.505);for(let i=0;i<9;i++)D(bx(h,.16,.115,.02,OR,-7.2+i*1.8,ES-.02,-2.445,{}));
  laca(2.2,.15,.42,0x1c1412,0,.075,-2.22);
  /* ---- postes, largueros y friso ---- */
  yield;const PX=[-7.42,-4.68,-3.15,3.15,4.68,7.42];for(const x of PX)L.prisma(chaf(.16),[[0,1],[TE,1]],DK,{x,z:-5.42,tapa:0});for(const s of[-1,1])for(const z of[-2.5,.1,2.72,5.4])L.prisma(chaf(.17),[[0,1],[TE,1]],DK,{x:s*7.40,z,tapa:0});
  for(const y of[2.62,3.30]){vx(-7.45,7.45,y,-5.40,.13,.07,WD);vx(-7.45,7.45,y,5.40,.13,.07,WD,-1);for(const s of[-1,1])vz(-5.45,5.45,y,s*7.39,.13,.07,WD,-s)}
  for(const x of PX)D(torno(h,[[.055,0],[.052,.012],[.03,.022],[0,.026]],OR,x,2.62,-5.355,14,{})).rotation.x=Math.PI/2;for(const s of[-1,1])for(const z of[-2.5,.1,2.72]){const o=D(torno(h,[[.055,0],[.052,.012],[.03,.022],[0,.026]],OR,s*7.345,2.62,z,14,{}));o.rotation.z=s*Math.PI/2}
  /* ---- puertas pintadas ---- */
  yield;const op=y0=>({h,L,D,y0,A:2.24}),pn=yield* pintura('pino');yield;const gu=yield* pintura('grullas');yield;const mo=yield* montes();yield;
  yield* puertas(op(ES+.03),pn,4,1.54,0,-5.41,0);yield* puertas(op(ES+.03),gu,1,1.44,-3.915,-5.41,0,[0,4]);yield* puertas(op(ES+.03),gu,1,1.44,3.915,-5.41,0,[3,4]);yield* puertas(op(ES+.03),gu,2,1.32,-6.05,-5.41,0,[1,4]);yield* puertas(op(ES+.03),gu,2,1.32,6.05,-5.41,0,[1,4]);
  for(const s of[-1,1])yield* puertas({...op(.04),A:2.46},mo,5,1.54,s*7.40,1.45,-s*Math.PI/2);
  /* puertas de borlas (musha-gakushi) a la derecha del estrado y ventana de estudio a la izquierda */
  yield;{const x=7.34,z=-4.0;for(const e of[-1,1]){laca(.05,2.1,.10,0x1c1412,x,ES+1.09,z+e*1.16);L.liston([x+.02,ES+.06,z+e*.56],[x+.02,ES+2.10,z+e*.56],1.08,.03,[-1,0,0],0xb98f4a,1);for(const y of[.45,1.10,1.75])D(bx(h,.02,.05,1.06,LC,x-.0,ES+y,z+e*.57,{}));
      const k=(yy)=>[x-.035,yy,z+e*.16];D(torno(h,[[.05,0],[.05,.012],[0,.02]],OR,...k(ES+1.36),14,{})).rotation.z=Math.PI/2;const V=[];for(let i=0;i<=12;i++)V.push(new THREE.Vector3(x-.05,ES+1.36-i*.045,z+e*(.16+.03*Math.sin(i*.9))));h.add(D(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V),16,.018,6,false),MT(0x9c2f24))));const b=D(new THREE.Mesh(new THREE.ConeGeometry(.06,.26,12),MT(0x9c2f24)));b.position.set(x-.05,ES+.72,z+e*.16);h.add(b)}
    laca(.06,.12,2.6,0x1c1412,x,ES+.05,z);laca(.06,.12,2.6,0x1c1412,x,ES+2.16,z)}
  yield;papel('bambu',11);yield;{const x=-7.36,z=-4.0,y=ES+1.42,w=2.3,a=1.5;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,a),new THREE.MeshBasicMaterial({map:papel('bambu',11)}));m.position.set(x+.012,y,z);m.rotation.y=Math.PI/2;h.add(m);for(const e of[-1,1]){L.liston([x+.03,y+e*a/2,z-w/2-.05],[x+.03,y+e*a/2,z+w/2+.05],.07,.06,[1,0,0],WD);L.liston([x+.03,y-a/2,z+e*w/2],[x+.03,y+a/2,z+e*w/2],.07,.06,[1,0,0],WD)}L.liston([x+.03,y-a/2,z],[x+.03,y+a/2,z],.05,.05,[1,0,0],WD);for(let i=1;i<10;i++)L.liston([x+.025,y-a/2,z-w/2+w*i/10],[x+.025,y+a/2,z-w/2+w*i/10],.013,.026,[1,0,0],WD,1,1);for(let i=1;i<6;i++)L.liston([x+.025,y-a/2+a*i/6,z-w/2],[x+.025,y-a/2+a*i/6,z+w/2],.013,.026,[1,0,0],WD,1,1);
    T(.52,.06,2.4,0x7a5038,'cedro',.7,x+.26,ES+.56,z);for(const e of[-1,1])T(.46,.52,.05,0x5e3e2c,'cedro',.8,x+.26,ES+.27,z+e*1.12);for(let i=0;i<4;i++)D(bx(h,.20,.03,.28,[0x34506a,0x7a3b34,0x5f6a44,0x8a7a58][i],x+.24,ES+.61+i*.031,z+.62+(i%2)*.015,{}));torno(h,[[0,0],[.05,0],[.085,.05],[.09,.12],[.05,.19],[.03,.21],[.038,.24],[.03,.245]],0x4a6a62,x+.24,ES+.59,z-.7,20,{});dentro.add(h.children[h.children.length-1])}
  /* ---- pared de shoji a la espalda: papel a contraluz, retícula y paño bajo ---- */
  yield;for(let q=0;q<9;q++){const w=1.62,cx=-6.5+q*1.625,z=5.40-(q%2)*.05,t=papel(['bambu','arce','bambu'][q%3],3+q%3*2);yield;const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.04,1.66),new THREE.MeshBasicMaterial({map:t,color:0xfff2dc}));m.position.set(cx,1.69,z-.004);m.rotation.y=Math.PI;h.add(m);
    const v=(x,y0,y1,a,b=.04)=>L.liston([x,y0,z],[x,y1,z],a,b,[0,0,-1],WD),u=(y,a,b=.04)=>L.liston([cx-w/2+.04,y,z],[cx+w/2-.04,y,z],a,b,[0,0,-1],WD);for(const e of[-1,1])v(cx+e*(w/2-.03),.02,2.56,.06,.05);for(const y of[.05,.84,2.53])u(y,.07,.05);for(let i=1;i<6;i++)L.liston([cx-w/2+w*i/6,.87,z],[cx-w/2+w*i/6,2.5,z],.014,.028,[0,0,-1],WD,1,1);for(let i=1;i<7;i++)L.liston([cx-w/2+.05,.87+i*.235,z],[cx+w/2-.05,.87+i*.235,z],.014,.028,[0,0,-1],WD,1,1);for(let i=0;i<5;i++)L.liston([cx-w/2+.05,.16+i*.145,z],[cx+w/2-.05,.16+i*.145,z],.142,.02,[0,0,-1],0x9a7452,.85+.08*(i%2),1)}
  /* friso de cal sobre los largueros y paneles calados de oro entre sala y estrado */
  yield;{const t=paintTex('asanoha').clone();t.needsUpdate=true;t.repeat.set(3.3,.42);for(const [x,w] of[[-5.3,4.1],[0,6.2],[5.3,4.1]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,.50),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:t,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.4,color:0xf0d9a0}));q.position.set(x,3.03,-2.5);h.add(q)}
    vx(-7.4,7.4,2.74,-2.5,.14,.16,DK);vx(-7.4,7.4,3.31,-2.5,.10,.16,DK);for(const x of[-3.2,3.2])L.prisma(chaf(.17),[[ES,1],[TE,1]],DK,{x,z:-2.55,tapa:0})}
  /* ---- cielo de casetones ---- */
  yield;{const n=14,m=10,w=14.8/n,d=10.8/m,p=new THREE.PlaneGeometry(14.8,10.8),u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*n,u.getY(i)*m);const q=new THREE.Mesh(p,new THREE.MeshToonMaterial({gradientMap:toonGrad,map:caseton(),emissive:0xffffff,emissiveMap:caseton(),emissiveIntensity:.30}));q.rotation.x=Math.PI/2;q.position.y=TE;h.add(q);
    for(let i=0;i<=n;i++){const x=-7.4+i*w;L.liston([x,TE-.03,-5.4],[x,TE-.03,5.4],.09,.075,[0,-1,0],LC,1.1)}for(let i=0;i<=m;i++){const z=-5.4+i*d;L.liston([-7.4,TE-.028,z],[7.4,TE-.028,z],.09,.075,[0,-1,0],LC,1.1)}
    const gs=[];void gs;const pts=[];for(let i=1;i<n;i++)for(let j=1;j<m;j++)pts.push([-7.4+i*w,-5.4+j*d]);const O=new Acopio();for(const [x,z] of pts)O.cara([[x-.045,TE-.072,z-.045],[x+.045,TE-.072,z-.045],[x+.045,TE-.072,z+.045],[x-.045,TE-.072,z+.045]],OR);const g=mats().O.clone();g.defines=Object.assign({},mats().O.defines);g.userData={};h.add(D(new THREE.Mesh(O.geo(),g)))}
  /* ---- columnas lacadas con basa y collarines ---- */
  yield;for(const x of[-3.6,3.6])for(const z of[-.6,2.6]){D(torno(h,[[.215,.12],[.205,1.2],[.195,3.34]],0x8d2a23,x,0,z,24,{}));for(const [y,a] of[[0,.13],[.42,.05],[2.70,.05],[3.18,.16]])D(torno(h,[[.0,0],[.245,0],[.25,.012],[.25,a-.012],[.245,a],[0,a]],OR,x,y,z,24,{}))}
  /* ---- armadura, espadas, biombos, flores, cojín del señor y apoyabrazos ---- */
  yield;yoroi(h,0,ES+.03,-4.75,0x2f3f7a);yield;katanaKake(h,1.75,ES+.03,-4.6);ikebana(h,-1.75,ES+.03,-4.7,7,0xfbf6ea);yield;byobu(h,-5.0,ES+.03,-4.2,.42,4,'sakura',1.45,.62);byobu(h,5.0,ES+.03,-4.2,-.42,4,'pine',1.45,.62);
  yield;zabuton(h,0,ES+.03,-3.35,0x6a2f5a);{laca(.56,.05,.20,0x1c1412,.62,ES+.30,-3.3);for(const e of[-1,1])laca(.05,.26,.16,0x1c1412,.62+e*.22,ES+.15,-3.3);D(bx(h,.50,.05,.17,0x7a3b34,.62,ES+.345,-3.3,{map:tex('cloth')}))}
  yield;for(const x of[-1.15,1.15])shokudai(h,x,ES+.03,-3.9);for(const x of[-6.5,6.5])for(const z of[-1.3,3.9])shokudai(h,x,.03,z);
  for(const x of[-5.4,5.4])for(const z of[-.8,.9,2.6])zabuton(h,x,.03,z,x<0?0x7a3b3b:0x3f4a6b);zabuton(h,0,.03,2.6,0x5a3a6b);
  /* bandeja con sake frente al estrado */
  yield;{laca(.62,.03,.42,0x6e231b,1.5,.20,-1.35);for(const a of[-1,1])for(const b of[-1,1])laca(.03,.17,.03,0x6e231b,1.5+a*.26,.10,-1.35+b*.16);D(torno(h,[[0,0],[.045,0],[.055,.04],[.05,.10],[.022,.15],[.022,.19],[.03,.205]],0xe9e3d2,1.38,.215,-1.38,18,{}));for(const q of[0,1])D(torno(h,[[0,.006],[.018,0],[.02,.01],[.05,.028],[.052,.032],[.018,.016],[0,.014]],0x8a2a20,1.56+q*.13,.215,-1.30-q*.08,18,{}))}
  /* lámparas de pie de papel */
  yield;papel('liso',2);for(const x of[-4.4,4.4]){const z=-1.7,e=1.5;for(const s of[-1,1])for(const t of[-1,1])L.liston([x+s*.13*e,.03,z+t*.13*e],[x+s*.13*e,.72*e,z+t*.13*e],.03,.03,[s,0,0],LC);for(const q of[.05,.20,.70])for(const s of[-1,1]){L.liston([x-.14*e,q*e,z+s*.13*e],[x+.14*e,q*e,z+s*.13*e],.022,.022,[0,0,s],LC,1,1);L.liston([x+s*.13*e,q*e,z-.14*e],[x+s*.13*e,q*e,z+.14*e],.022,.022,[s,0,0],LC,1,1)}const p=new THREE.Mesh(new THREE.BoxGeometry(.24*e,.48*e,.24*e),new THREE.MeshBasicMaterial({map:papel('liso',2),color:0xffdca0}));p.position.set(x,.45*e,z);h.add(p);const s=spr(0xffc070,2.6);s.material.opacity=.30;s.position.set(x,.46*e,z);h.add(s);gl(h,0xffbe70,3.2,x,.46*e,z,.14)}
  const M=mats(),ML=M.L.clone();ML.defines=Object.assign({},M.L.defines);ML.userData={};h.add(D(new THREE.Mesh(L.geo(),ML)));void cyl;
  h.traverse(o=>{if(o.isMesh)dentro.add(o)});interior(h,o=>dentro.has(o),'.66')}
