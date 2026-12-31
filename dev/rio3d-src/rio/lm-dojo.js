/* lm-dojo.js — dojo de entrenamiento del templo: galería de tiro con arco (kyūdō) con blanco sobre montículo, ruedo de paja
   (dohyō), postes de golpeo (makiwara), armería y estandartes. El patio es una terraza cortada en la ladera (world.js: dojoH). Está al lado de la pagoda (xg negativo).
   Marco local h del templo; X(xg)=side*xg. Devuelve lo que necesita la visita: rects, holes, boxes y la función shoot(). */
import {roca,malSoga,shide} from './rocas.js';
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Acopio,chaf,rect,mats} from './farol.js';
import {tex,toonGrad,tuftGeo} from '../style.js';
import {MT} from './base.js';
import {SE} from './world.js';
import {S as ST,P} from './state.js';
import {hash,sm} from './util.js';
import {bx,cyl,gl,rock,rockGeo,tourou,hipRoof,roofGeo,grainUV,kanjiTex,compacta} from './lm-parts.js';
import {niwaki,takegaki,chochin,yoroi,zabuton} from './lm-deco.js';
import {lmAnim} from './lm-data.js';

const SN=!!SE.snow;
/* lo que queda bajo techo desde el hijo n se aclara en su propio color: la oclusión y la sombra juntas lo dejaban casi negro.
   Antes era otro material (DENTRO) y duplicaba una docena de órdenes de dibujo */
export const bajoTecho=(h,n,k)=>{for(let i=n;i<h.children.length;i++)h.children[i].traverse(o=>{const m=o.material;if(!m||!m.isMeshToonMaterial||m.emissiveMap||m.defines&&'VEG'in m.defines)return;if(m.userData.fijo){o.material=m.clone();o.material.userData={}}if(!o.material.__cl){o.material.__cl=1;o.material.color.multiplyScalar(k)}})};
/* pasa a d (detalle que solo se dibuja de cerca) lo que se añadió a h desde el hijo n. Los halos y lo que se anima se quedan donde están */
export const aDetalle=(d,h,n)=>{for(const o of h.children.slice(n))if(!o.isSprite&&!o.userData.noMerge&&o!==d)d.add(o)};
export const detalle=h=>{const d=new THREE.Group();d.userData.noMerge=d.userData.sinSombra=true;h.add(d);return d};
const poli8=r=>Array.from({length:8},(_,i)=>{const a=-i/8*Math.PI*2;return[Math.cos(a)*r,Math.sin(a)*r]});
const lz=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},memo=f=>{let t=null;return()=>t||(t=f())};
/* 一射一心: un disparo, un corazón. Se lee de derecha a izquierda, a la antigua */
const lema=memo(()=>lz(512,160,(x,w,h)=>{x.fillStyle='#efe6d0';x.fillRect(0,0,w,h);x.fillStyle='#241c18';x.font='bold 104px "Hiragino Mincho ProN","Noto Serif CJK JP","Yu Mincho","MS Mincho",serif';x.textAlign='center';x.textBaseline='middle';['心','一','射','一'].forEach((c,i)=>x.fillText(c,72+i*122,84));x.fillStyle='#b3322b';x.fillRect(12,118,24,24)}));
/* cortina blanca con franja añil y emblema de dos flechas cruzadas en círculo */
const cortina=memo(()=>lz(1024,128,(x,w,h)=>{x.fillStyle='#f3eee0';x.fillRect(0,0,w,h);x.fillStyle='#2c4a70';x.fillRect(0,0,w,22);x.fillRect(0,h-14,w,14);for(let i=0;i<5;i++){const cx=w*(i+.5)/5,cy=66;x.strokeStyle='#2c4a70';x.lineWidth=5;x.beginPath();x.arc(cx,cy,30,0,7);x.stroke();for(const s of[-1,1]){x.lineWidth=4;x.beginPath();x.moveTo(cx-s*18,cy+18);x.lineTo(cx+s*18,cy-18);x.stroke();x.beginPath();x.moveTo(cx+s*18,cy-18);x.lineTo(cx+s*7,cy-16);x.moveTo(cx+s*18,cy-18);x.lineTo(cx+s*16,cy-7);x.stroke()}}}));
/* grava clara con surcos rectos de rastrillo a lo largo del carril; se repite sin costura */
const grava=memo(()=>{const t=lz(256,256,(x,w,h)=>{x.fillStyle='#ddd3bd';x.fillRect(0,0,w,h);let r=91;const rn=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){const v=rn();x.fillStyle=v<.5?'rgba(120,108,86,.20)':'rgba(255,252,240,.28)';x.fillRect(rn()*w,rn()*h,1.6,1.6)}for(let j=0;j<16;j++){const y=j*16;x.fillStyle='rgba(118,104,80,.42)';x.fillRect(0,y,w,4);x.fillStyle='rgba(255,252,242,.50)';x.fillRect(0,y+4,w,4)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});

/* muro de cal con albardilla de teja (tsuijibei): zócalo de piedra, tres líneas y postes. ry=1: corre a lo largo de z */
export function* muroTeja(h,X,LV,len,xg,z,ry){const D1=0x4a3226,T=(w,a,d,c,map,dens,xg,y,z)=>{const m=bx(h,w,a,d,c,X(xg),LV+y,z,{map:tex(map)});grainUV(m.geometry,w,a,d,dens,hash(xg*3+z,y));return m},g=(w,a,d,c,map,dens,u,y)=>ry?T(d,a,w,c,map,dens,xg,y,z+u):T(w,a,d,c,map,dens,xg+u,y,z);
  bx(h,ry?.62:len,.55,ry?len:.62,0x9a978e,X(xg),LV+.24,z,{map:tex('stone')});yield;g(len,1.5,.36,0xede5d2,'cal',.5,0,1.25);for(let i=0;i<3;i++)g(len,.045,.372,0xbfb49a,'cal',.5,0,1.0+i*.26);yield;
  const n=Math.round(len/2.7);for(let i=0;i<=n;i++){const u=-len/2+.12+(len-.24)*i/n;g(.16,1.55,.42,D1,'wood',1.1,u,1.25)}g(len+.1,.12,.5,D1,'wood',1.1,0,2.02);
  yield;hipRoof(h,ry?1.15:len+.7,ry?len+.7:1.15,.42,LV+2.1,0x4c4a5a,{x:X(xg),z,lift:.05,ridge:1})}
export function* dojoTemplo(h,k,S,anchor,gh){
  yield;const X=x=>S*x,LV=1.0,GY=()=>LV,stone=0x9a9894,TK={map:tex('rock')};
  yield;const B=(a,b,z0,z1)=>{const p=X(a),q=X(b);return[Math.min(p,q),Math.max(p,q),z0,z1]};
  yield;const holes=[],hole=(xg,z,r)=>holes.push([X(xg),z,r]);
  yield;const X0=-38.4,X1=-16.8,W=X1-X0,XC=(X0+X1)/2;

  const L=new Acopio(),PI2=new Acopio(),D1=0x4a3226,D2=0x7a563a,D3=0x9a7350,TJ=0x4c4a5a,CR=0xede5d2,BB=0xb9a25c,PJ=0xc9a45a;
  /* caja con textura a escala real */
  const T=(w,a,d,c,map,dens,xg,y,z)=>{const m=bx(h,w,a,d,c,X(xg),LV+y,z,{map:tex(map)});grainUV(m.geometry,w,a,d,dens,hash(xg*3+z,y));return m};
  /* poste achaflanado sobre su piedra */
  const poste=(xg,z,y0,y1,w,c=D1)=>{L.prisma(chaf(w,.12),[[LV+y0,1],[LV+y1,1]],c,{x:X(xg),z});PI2.prisma(poli8(w*.95),[[LV+Math.min(0,y0)-.1,1.12],[LV+y0-.03,1.05],[LV+y0+.05,.86]],0xa6a29a,{x:X(xg),z})};
  const viga=(x0,z0,x1,z1,y,a,b,c=D1)=>L.liston([X(x0),LV+y,z0],[X(x1),LV+y,z1],b,a,[0,1,0],c);

  /* ---- terraza: el terreno está cortado aquí (world.js: dojoH). Bordillo de piedra y arena fina ---- */
  yield;bx(h,W,5,19.5,stone,X(XC),LV-2.52,.75,TK);
  yield;bx(h,9.2,5,7.3,stone,X(-12.5),LV-2.52,6.85,TK);
  yield;const earth=SN?0xeef3f7:0xc3ae84,suelo=(w,d,xg,z,c=earth,y=.0)=>{const g=new THREE.PlaneGeometry(w,d,Math.max(1,Math.round(w/2)),Math.max(1,Math.round(d/2))).rotateX(-Math.PI/2),m=new THREE.Mesh(g,veg(MT(c),'arena',1.2));m.position.set(X(xg),LV+.005+y,z);h.add(m);return m};
  suelo(W-.2,19.2,XC,.75);suelo(9,7.1,-12.5,6.85);
  yield;{const n=30;for(let i=0;i<n;i++){const w=(W-.4)/n,x=X0+.2+w*(i+.5);PI2.prisma(rect(w*.48,.15,.03),[[LV-.05,1.02],[LV+.10+.03*hash(i,k),1],[LV+.13+.03*hash(i,k),.94]],0xa39f96,{x:X(x),z:10.32,v:.88+.2*hash(i,3)})}}
  /* losas: del enlace a la galería */
  yield;for(let i=0;i<11;i++){const x=-9.5-i*1.28+(hash(i,k+2)-.5)*.2,z=5.6-Math.max(0,i-5)*.52+(hash(i,k+3)-.5)*.5,g=rockGeo(.5+hash(i,k)*.14,i+40,2,.16),m=new THREE.Mesh(g,MT(0xb9b5aa,{map:tex('rock')}));m.position.set(X(x),LV+.035,z);m.rotation.y=hash(i,7)*6;h.add(m)}

  /* ---- muros: zócalo de piedra, cal con cinco líneas, postes y albardilla de teja ---- */
  yield* muroTeja(h,X,LV,W-.5,XC,-8.6,0);yield* muroTeja(h,X,LV,18.4,X0+.2,.8,1);
  yield;takegaki(h,X(X0+.5),10.3,X(-17.2),10.3,GY,.9);takegaki(h,X(-8.3),3.4,X(-17.2),3.4,GY,.9);

  /* ---- galería de tiro (shajō): tarima alta, pilares, pared con altar, arcos, tablillas de nombres y tambor ---- */
  const n0=h.children.length,HC=-2.2,HZ0=-6.2,HZ1=1.8,HX0=-17.9,HX1=-24.3,PS=.30,HX=(HX0+HX1)/2;
  yield;T(6.3,.2,7.9,0x3a281e,'wood',1,HX,.08,HC);for(let i=0;i<9;i++){const w=7.9/9;T(6.4,.06,w-.012,[0x9a7048,0x91683f,0xa3784f,0x8a6340][(hash(i,k+5)*4)|0],'cedro',.55,HX,PS-.03,HC-7.9/2+w*(i+.5))}
  T(6.6,.15,.12,D2,'cedro',.6,HX,PS-.085,HZ1+.0);T(.12,.15,8.1,D2,'cedro',.6,HX1-.04,PS-.085,HC);
  /* escalón de piedra hacia el patio y hacia el carril */
  yield;PI2.prisma(rect(1.0,.24,.03),[[LV-.05,1],[LV+.13,1],[LV+.15,.97]],0xa6a29a,{x:X(HX-.6),z:HZ1+.42});PI2.prisma(rect(.24,.9,.03),[[LV-.05,1],[LV+.13,1],[LV+.15,.97]],0xa6a29a,{x:X(HX1-.42),z:HC});
  yield;for(const xg of[HX0,HX,HX1])for(const z of[HZ0,HZ1]){poste(xg,z,.02,2.95,.24);hole(xg,z,.32)}
  for(const z of[HZ0,HZ1]){viga(HX0+.5,z,HX1-.5,z,2.86,.24,.18);viga(HX0+.25,z,HX1-.25,z,2.42,.12,.09,D2)}for(const xg of[HX0,HX,HX1])viga(xg,HZ0-.45,xg,HZ1+.45,3.02,.22,.17);
  /* cielo de tablas y cabios que asoman bajo el alero */
  yield;T(6.7,.03,8.4,0x6a4c34,'plank',.6,HX,3.16,HC);for(let i=0;i<15;i++){const z=HZ0-.7+i*(9.4/14);viga(HX0+1.0,z,HX1-1.0,z,3.12,.07,.06,D2)}for(let i=0;i<12;i++){const x=HX0+.7-i*(7.8/11);viga(x,HZ0-1,x,HZ1+1,3.115,.07,.06,D2)}
  yield;hipRoof(h,8.8,10.4,2.2,LV+3.2,TJ,{x:X(HX),z:HC});
  /* pared del fondo: zócalo de tablas, cal y larguero */
  yield;const BX=HX0-.13;T(.12,2.62,7.7,CR,'cal',.5,HX0+.02,PS+1.3,HC);for(let i=0;i<14;i++)T(.05,.95,.551,[0x6b4932,0x74503a,0x63432e][i%3],'cedro',.6,BX+.04,PS+.48,HC-3.6+i*.554);viga(BX,HZ0,BX,HZ1,PS+.98,.07,.08);
  const det=detalle(h),nA=h.children.length;
  /* altarcito (kamidana) con soga y rollo del lema */
  yield;{const y=PS+2.02;T(.34,.05,1.5,D2,'cedro',.6,BX-.14,y,HC);for(const q of[-.55,.55])viga(BX+.05,HC+q,BX-.28,HC+q,y-.09,.09,.05);T(.2,.26,.42,0xb08a5a,'cedro',.8,BX-.14,y+.16,HC);hipRoof(h,.44,.7,.16,LV+y+.29,0x7a5a3c,{x:X(BX-.14),z:HC,ridge:.6});
    for(const q of[-.42,.42]){const v=cyl(h,.03,.022,.1,0xf0ebdf,X(BX-.17),LV+y+.075,HC+q,12,{});void v;const b=new THREE.Mesh(tuftGeo(6,.2,.05,3+q),MT(0x4f8a4a,{side:THREE.DoubleSide}));b.position.set(X(BX-.17),LV+y+.12,HC+q);h.add(b)}
    malSoga(h,[-.7,-.35,0,.35,.7].map(q=>new THREE.Vector3(X(BX-.33),LV+y+.42-.10*(1-q*q/.49),HC+q)),.022);for(const q of[-.4,0,.4])shide(h,X(BX-.34),LV+y+.33,HC+q,Math.PI/2,.13);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.52),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:lema()}));f.position.set(X(BX-.03),LV+PS+1.52,HC);f.rotation.y=-S*Math.PI/2;h.add(f);for(const q of[-1,1]){T(.04,.05,1.8,D1,'wood',1,BX-.03,PS+1.52+q*.28,HC);T(.04,.6,.05,D1,'wood',1,BX-.03,PS+1.52,HC+q*.88)}}
  /* arcos en su soporte y aljabas */
  yield;{const z0=HC-2.45,arco=(xg,y,z,inc)=>{const P=[];for(let i=0;i<=16;i++){const t=i/16,b=Math.sin(t*Math.PI)*.17*(1+.25*Math.cos(t*6.28))+(t>.88?-(t-.88)*.5:0)+(t<.1?-(.1-t)*.5:0);P.push(new THREE.Vector3(X(xg-b),LV+y+t*2.15,z+inc*t))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),18,.0135,6,false),MT(0x3c1c16));h.add(m);L.liston([X(xg+.03),LV+y+.02,z],[X(xg+.03),LV+y+2.12,z+inc],.005,.005,[1,0,0],0xeae0c8);cyl(h,.018,.018,.13,0x8a2f28,X(xg-.165),LV+y+.92,z+inc*.43,8,{})};
    for(let i=0;i<5;i++){arco(BX-.13,PS+.06,z0-.62+i*.31,.03);if(i%2)yield}T(.16,.06,1.7,D2,'cedro',.6,BX-.1,PS+1.72,z0);T(.3,.07,1.7,D2,'cedro',.6,BX-.16,PS+.035,z0);
    yield;for(const [dz,c] of[[1.25,0x7a2f28],[1.55,0x2f4a6a]]){cyl(h,.075,.06,.62,c,X(BX-.16),LV+PS+.31,z0+dz,12,{});for(const q of[.06,.55])cyl(h,.08,.08,.035,0xb99a50,X(BX-.16),LV+PS+q,z0+dz,12,{});for(let i=0;i<7;i++){const a=i*.9,r=.04*hash(i,4);const x=BX-.16+Math.cos(a)*r,z=z0+dz+Math.sin(a)*r;L.liston([X(x),LV+PS+.5,z],[X(x+.01),LV+PS+.98,z+.02],.01,.01,[1,0,0],0xd9c28a);for(const g of[0,1.57])L.liston([X(x+.007),LV+PS+.82,z+.014],[X(x+.01),LV+PS+.95,z+.02],.034,.003,[Math.cos(g),0,Math.sin(g)],i%2?0xf0ebdf:0xb3322b)}}}
  /* tablillas con los nombres de los alumnos */
  yield;{const z0=HC+2.35;T(.05,.95,1.9,0x5b3d2c,'cedro',.6,BX-.02,PS+1.6,z0);for(let f=0;f<3;f++)for(let i=0;i<12;i++)if(hash(f*13+i,k)>.14)T(.02,.235,.095,hash(i,f+9)>.85?0xb3322b:[0xd9bd8a,0xcfb07c,0xe0c898][(i+f)%3],'cedro',.8,BX-.055,PS+1.9-f*.29,z0-.80+i*.146)}
  /* tambor sobre su caballete */
  yield;{const xg=-19.3,z=.55,y=PS+.92,R=.42;const cu=new THREE.Mesh(new THREE.LatheGeometry([[R*.9,-.42],[R*1.06,-.24],[R*1.12,0],[R*1.06,.24],[R*.9,.42]].map(p=>new THREE.Vector2(...p)),26).rotateZ(Math.PI/2),MT(0x7a2f22,{map:tex('wood')}));cu.position.set(X(xg),LV+y,z);h.add(cu);
    for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CircleGeometry(R*.93,26),MT(0xe9dfc6));p.rotation.y=s*Math.PI/2;p.position.set(X(xg)+s*.425,LV+y,z);h.add(p);const g=[];for(let i=0;i<22;i++){const a=i/22*6.283;g.push(new THREE.IcosahedronGeometry(.02,0).translate(s*.385,Math.sin(a)*R*.95,Math.cos(a)*R*.95))}const c=new THREE.Mesh(mergeGeometries(g),MT(0x24262a));c.position.copy(cu.position);h.add(c);
      for(const q of[-1,1]){L.liston([X(xg)+s*.28,LV+PS,z+q*.5],[X(xg)+s*.28,LV+y-.12,z+q*.34],.07,.07,[1,0,0],D1)}viga(xg+s*.28*S,z-.52,xg+s*.28*S,z+.52,PS+.3,.08,.07)}for(const q of[-1,1])viga(xg-.36,z+q*.45,xg+.36,z+q*.45,PS+.14,.07,.06);for(const q of[-.05,.05]){const b=cyl(h,.016,.016,.42,0xd9bd8a,X(xg),LV+y+R*1.12+.015,z+q,8,{});b.rotation.z=Math.PI/2;b.rotation.y=q}hole(xg,z,.75)}
  bajoTecho(h,n0,1.6);
  yield;zabuton(h,X(-22.9),LV+PS,.4,0x3f4a6b);zabuton(h,X(-22.9),LV+PS,-5.0,0x7a3b3b);zabuton(h,X(-21.7),LV+PS,-5.0,0x3f4a6b);aDetalle(det,h,nA);
  yield;chochin(h,X(HX1+.35),LV+2.42,HZ0+.9,0xfbf1e0,.95,true);chochin(h,X(HX1+.35),LV+2.42,HZ1-.9,0xfbf1e0,.95,true);chochin(h,X(HX),LV+2.42,HZ1-.6,0xd9453a,.9,true);
  yield;gl(h,0xffd9a0,6,X(HX),LV+2,HC,.3);

  /* ---- carril de grava rastrillada entre bordillos, con estandartes ---- */
  yield;const TXg=-36.0,TY=LV+1.3,TZ=-2.2;{const g=new THREE.PlaneGeometry(10.4,4.6).rotateX(-Math.PI/2),u=g.attributes.uv,q=grava();const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({gradientMap:toonGrad,map:q,color:SN?0xf4f8fb:0xffffff}));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.6,u.getY(i)*1.15);m.position.set(X(-30.05),LV+.035,TZ);h.add(m);
    for(const s of[-1,1])for(let i=0;i<13;i++){const x=-24.95-i*.8-.4;PI2.prisma(rect(.385,.09,.03),[[LV-.05,1],[LV+.07,1],[LV+.095,.92]],0x9d998f,{x:X(x),z:TZ+s*2.42,v:.86+.22*hash(i,s+4)})}}
  yield;for(const [xg,z,ch] of[[-26.6,-5.35,'武'],[-29.4,-5.35,'道'],[-32.2,-5.35,'心']]){yield;PI2.prisma(rect(.2,.2,.04),[[LV-.05,1.05],[LV+.2,.9]],0xa6a29a,{x:X(xg),z});L.prisma(poli8(.045),[[LV+.15,1],[LV+3.7,.8]],D1,{x:X(xg),z});viga(xg-.06,z,xg+.86,z,3.5,.04,.04);
    const g=new THREE.PlaneGeometry(.8,2.5,4,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/2.5;p.setZ(i,Math.sin(p.getX(i)*5+v*4+xg)*.05*v)}g.computeVertexNormals();const f=new THREE.Mesh(g,new THREE.MeshToonMaterial({gradientMap:toonGrad,map:kanjiTex(ch,'#a8322b','#f6efe0'),side:THREE.DoubleSide}));f.position.set(X(xg)+.44*S,LV+2.2,z);h.add(f);hole(xg,z,.3)}

  /* ---- caseta de blancos (matoba): banco de arena en talud, tres blancos, cortina con emblema y techo de teja ---- */
  yield;{const pr=[[-35.42,-.1],[-35.62,.45],[-35.86,.98],[-36.03,1.35],[-36.24,1.85],[-36.42,2.2],[-36.62,2.3],[-37.5,2.3]],n=20,P=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<pr.length;i++){const z=TZ-2.6+5.2*j/n;P.push(X(pr[i][0]+.05*Math.sin(j*1.9+i*2.3)*(i>5?1:.45)),LV+pr[i][1]+(i>4?.08*Math.sin(j*.8+i):0),z)}const m=pr.length;for(let j=0;j<n;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1,c=a+m,d=c+1;S>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));h.add(new THREE.Mesh(g,veg(MT(SN?0xf1f5f8:0xa08a62),'arena',1.2)))}
  yield;for(const z of[TZ-2.85,TZ+2.85]){poste(-35.0,z,.0,3.05,.2);poste(-37.5,z,.0,3.05,.2);T(2.4,2.2,.1,CR,'cal',.5,-36.25,1.15,z);T(2.4,.5,.13,0x6b4932,'cedro',.6,-36.25,.25,z);viga(-34.6,z,-37.8,z,3.0,.2,.15)}
  viga(-35.0,TZ-3.2,-35.0,TZ+3.2,2.92,.22,.17);viga(-37.5,TZ-3.2,-37.5,TZ+3.2,2.92,.22,.17);T(.1,3,5.6,0x6b4932,'cedro',.5,-37.55,1.5,TZ);T(3.1,.03,6.2,0x6a4c34,'plank',.6,-36.25,3.12,TZ);for(let i=0;i<10;i++)viga(-34.35,TZ-2.9+i*.645,-35.0,TZ-2.9+i*.645,3.06,.07,.06,D2);
  yield;hipRoof(h,4.6,7.4,1.35,LV+3.14,TJ,{x:X(-36.2),z:TZ});
  /* cortina corta */
  yield;{const g=new THREE.PlaneGeometry(5.5,.62,33,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/.62;p.setZ(i,Math.sin(p.getX(i)*6.5)*.035*(.3+v));p.setY(i,p.getY(i)-.05*Math.abs(Math.sin(p.getX(i)*1.14))*v)}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({gradientMap:toonGrad,map:cortina(),side:THREE.DoubleSide}));m.rotation.y=S*Math.PI/2;m.position.set(X(-34.92),LV+2.5,TZ);h.add(m)}
  yield;const mt=document.createElement('canvas');mt.width=mt.height=256;{const c=mt.getContext('2d');c.fillStyle='#f4efe1';c.beginPath();c.arc(128,128,126,0,7);c.fill();
    [[110,'#1c1c22'],[88,'#f4efe1'],[66,'#1c1c22'],[44,'#f4efe1'],[22,'#b3322b']].forEach(([r,col])=>{c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,7);c.fill()})}
  yield;const mtx=new THREE.CanvasTexture(mt);mtx.colorSpace=THREE.SRGBColorSpace;const bm=new THREE.MeshToonMaterial({gradientMap:toonGrad,map:mtx,side:THREE.DoubleSide});
  const mato=new THREE.Mesh(new THREE.CircleGeometry(.5,32),bm);mato.userData.noMerge=true;
  yield;mato.position.set(X(TXg+.15),TY,TZ);mato.rotation.set(0,S*Math.PI/2,0);mato.rotateX(-.33);h.add(mato);
  for(const [z,r,y] of[[TZ-1.65,.3,.72],[TZ+1.65,.3,.72]]){const m=new THREE.Mesh(new THREE.CircleGeometry(r,26),bm);m.position.set(X(-35.69),LV+y,z);m.rotation.set(0,S*Math.PI/2,0);m.rotateX(-.36);h.add(m)}
  {const m=new THREE.Mesh(new THREE.TorusGeometry(.505,.022,6,34),MT(0x5b3d2c));m.position.copy(mato.position);m.quaternion.copy(mato.quaternion);h.add(m)}
  yield;hole(-36.3,TZ,1.6);

  const nD=h.children.length;
  /* ---- ruedo (dohyō): estrado de arcilla en talud, balas de paja una a una, cubo de agua y sal ---- */
  yield;{const cxg=-28.6,cz=5.35,r=1.95,y=.34,cl=SN?0xf4f8fb:0xc9a878;const q=new Acopio();q.prisma(rect(2.75,2.75,.12),[[LV-.02,1.06],[LV+y-.03,1],[LV+y,.985]],cl,{x:X(cxg),z:cz});h.add(new THREE.Mesh(q.geo(),MT(0xffffff,{vertexColors:true,map:tex('cal')})));
    const g=[],bala=(x,z,ry,l,gr=.085)=>g.push(new THREE.CapsuleGeometry(gr,l,3,9).rotateZ(Math.PI/2).scale(1,.8,1).rotateY(ry).translate(X(cxg)+x,LV+y+.035,cz+z));for(let i=0;i<20;i++){const a=(i+.5)/20*6.283,o=i%5===2?.13:0;bala(Math.cos(a)*(r+o),Math.sin(a)*(r+o),-a+Math.PI/2,.455)}for(const s of[-1,1])for(let i=0;i<8;i++){const u=-2.35+(i+.5)*.5875;bala(u,s*2.45,0,.44,.07);bala(s*2.45,u,Math.PI/2,.44,.07)}
    yield;h.add(new THREE.Mesh(mergeGeometries(g),MT(PJ,{map:tex('straw')})));for(const dx of[-.35,.35])bx(h,.07,.012,.75,0xf6f0e2,X(cxg+dx),LV+y+.006,cz,{});
    hole(cxg,cz,3.0);const bx0=cxg+2.75,bz=cz-2.3;cyl(h,.2,.165,.34,0xb58a56,X(bx0),LV+.17,bz-.75,18,{map:tex('wood')});for(const q2 of[.08,.27])cyl(h,.2,.196,.022,0x6a5230,X(bx0),LV+q2,bz-.75,18,{});const ag=new THREE.Mesh(new THREE.CircleGeometry(.175,18).rotateX(-Math.PI/2),MT(0x6f9aa6));ag.position.set(X(bx0),LV+.3,bz-.75);h.add(ag);const hs=cyl(h,.009,.009,.52,0xd9bd8a,X(bx0)+.1,LV+.36,bz-.75,6,{});hs.rotation.z=1.4;cyl(h,.045,.045,.06,0xd9bd8a,X(bx0)-.14,LV+.33,bz-.75,12,{});
    hole(bx0,bz-.75,.4)}

  /* ---- postes de golpeo (makiwara): tabla flexible, colchón de paja y vueltas de soga ---- */
  yield;for(const [xg,z] of[[-33.0,8.4],[-34.5,8.4],[-36.0,8.4]]){yield;L.prisma(rect(.085,.035,.01),[[LV-.1,1.25],[LV+.5,1.1],[LV+1.45,.8]],D3,{x:X(xg),z});PI2.prisma(rect(.24,.2,.05),[[LV-.05,1.05],[LV+.16,.88]],0x9d998f,{x:X(xg),z});
    const g=[new THREE.CapsuleGeometry(.075,.24,3,10).scale(1.15,1,.75).translate(0,1.22,-.05)];for(const y of[1.1,1.17,1.24,1.31,1.38])g.push(new THREE.TorusGeometry(.082,.013,5,14).rotateX(Math.PI/2).scale(1.15,1,1).translate(0,y,-.02));const m=new THREE.Mesh(mergeGeometries(g),MT(PJ,{map:tex('straw')}));m.position.set(X(xg),LV,z);h.add(m);hole(xg,z,.4)}

  aDetalle(det,h,nD);
  /* ---- armería: cobertizo contra el muro norte con lanzas, espadas de madera y la armadura ---- */
  const n1=h.children.length;yield;{const a=-33.4,b=-25.8,z0=-8.25,z1=-6.75,c=(a+b)/2;for(const x of[a,c,b]){poste(x,z1,.0,2.35,.17);hole(x,z1,.3)}viga(a-.4,z1,b+.4,z1,2.3,.18,.14);for(const x of[a,c,b])viga(x,z0-.1,x,z1+.35,2.42,.13,.11);
    /* tejadillo de una agua */
    {const g=roofGeo(b-a+1.2,3.4,.62,{lift:.03,ridge:1}),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setXYZ(i,p.getX(i),.62,Math.max(-.12,p.getZ(i)));g.computeVertexNormals();const m=new THREE.Mesh(g,MT(TJ,{side:THREE.DoubleSide,map:tex('kawara')}));m.position.set(X(c),LV+2.48,z0+.0);h.add(m)}
    yield;T(b-a,.14,1.35,0x8a6340,'cedro',.55,c,.07,(z0+z1)/2-.05);for(let i=0;i<14;i++){const w=(b-a)/14;T(w-.014,2.2,.05,[0x6b4932,0x74503a,0x63432e][(hash(i,k+8)*3)|0],'cedro',.55,a+w*(i+.5),1.25,z0+.02)}
    const nL=h.children.length;
    /* lanzas y naginatas de pie */
    yield;for(const y of[.62,1.62])viga(a+.35,z0+.22,a+2.6,z0+.22,y,.08,.07,D2);for(let i=0;i<7;i++){const x=X(a+.5+i*.33),z=z0+.27,l=2.05+.1*(i%2);cyl(h,.017,.019,l,i%3?0x6a2a22:0x2a2226,x,LV+.14+l/2,z,8,{});const na=i%2;if(na){const s=new THREE.Shape();s.moveTo(-.018,0);s.quadraticCurveTo(-.02,.2,.035,.38);s.quadraticCurveTo(.03,.18,.018,0);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:false,curveSegments:6}),MT(0xb9c0c6));m.position.set(x,LV+.14+l,z);h.add(m)}else{const m=new THREE.Mesh(new THREE.ConeGeometry(.024,.24,4),MT(0xb9c0c6));m.scale.z=.45;m.position.set(x,LV+.26+l,z);h.add(m)}cyl(h,.024,.024,.05,0xb99a50,x,LV+.14+l-.03,z,8,{})}
    /* espadas de madera en su escalera */
    yield;{const x0=b-2.65,x1=b-.45;for(const x of[x0,x1])T(.07,1.5,.09,D2,'cedro',.6,x,.9,z0+.2);for(let i=0;i<5;i++){const y=.45+i*.26,g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1.05,-.5,0,.55,1.1].map(q=>new THREE.Vector3(q*.92,.05*(1-q*q),0))),12,.019,7,false),m=new THREE.Mesh(g,MT([0x8a5a34,0x5a3424,0xa87a4a][i%3]));m.position.set(X((x0+x1)/2),LV+y+.05,z0+.30);h.add(m);cyl(h,.034,.034,.012,0x3a2a20,X((x0+x1)/2)-S*.5,LV+y+.085,z0+.30,10,{}).rotation.z=Math.PI/2;for(const x of[x0,x1])T(.05,.035,.16,D2,'cedro',.8,x,y+.01,z0+.30)}}
    yield;yoroi(h,X(c),LV+.14,z0+.5,0x8d2a23);bajoTecho(h,nL,1.5);aDetalle(det,h,nL);chochin(h,X(a+3.0),LV+1.95,z1-.1,0xfbf1e0,.7,true);chochin(h,X(b-3.0),LV+1.95,z1-.1,0xfbf1e0,.7,true)}bajoTecho(h,n1,1.5);

  /* ---- faroles, pino y rocas ---- */
  yield;tourou(h,GY,X(-19.2),4.9,.95);hole(-19.2,4.9,.55);tourou(h,GY,X(-37.0),3.4,.95);hole(-37.0,3.4,.55);
  yield;niwaki(h,X(-37),LV,6.2,6,1);hole(-37,6.2,.5);
  yield;for(const [xg,z,r,sd] of[[-37.3,5.1,.55,21],[-36.4,7.0,.35,24],[-22.6,7.6,.5,22],[-14.8,8.4,.45,23]]){roca(h,r,0x8f8e88,X(xg),LV+r*.12,z,sd,{musgo:.35});hole(xg,z,r+.2)}
  yield;{const M=mats();h.add(new THREE.Mesh(L.geo(),M.L));yield;h.add(new THREE.Mesh(PI2.geo(),M.S))}

  /* ---- tiro con flecha: cinco flechas en rotación; la que vuela describe un arco y queda clavada en el blanco ---- */
  yield;const ARR=[],ax=X(-23.7),az=TZ-.15,ay=LV+1.4+PS;
  yield;const arrowGeo=new THREE.CylinderGeometry(.012,.012,1.1,5).rotateX(Math.PI/2);
  yield;for(let i=0;i<5;i++){const g=new THREE.Group();g.visible=false;g.userData.noMerge=true;
    yield;const sh=new THREE.Mesh(arrowGeo,MT(0xd9c28a));sh.userData.noMerge=true;g.add(sh);
    yield;const fe=new THREE.Mesh(new THREE.BoxGeometry(.02,.07,.2),MT(0xb3322b));fe.position.z=-.48;fe.userData.noMerge=true;g.add(fe);
    yield;const hd=new THREE.Mesh(new THREE.ConeGeometry(.02,.07,5).rotateX(Math.PI/2),MT(0x8a8a90));hd.position.z=.58;hd.userData.noMerge=true;g.add(hd);compacta(g);
    yield;h.add(g);ARR.push({g,t:-1,from:new THREE.Vector3(),to:new THREE.Vector3(),stuck:false})}
  yield;let ni=0;const _d=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1),_p=new THREE.Vector3();
  yield;const FL=.85;
  yield;lmAnim.push({b:anchor||mato,ph:0,fn:t=>{for(const a of ARR){if(a.t<0||a.stuck)continue;const u=Math.min(1,(t-a.t)/FL);
    _p.lerpVectors(a.from,a.to,u);_p.y+=.9*u*(1-u);a.g.position.copy(_p);
    const v=u+.02;_d.lerpVectors(a.from,a.to,Math.min(1,v));_d.y+=.9*Math.min(1,v)*(1-Math.min(1,v));_d.sub(_p);if(_d.lengthSq()>1e-8)a.g.quaternion.setFromUnitVectors(_z,_d.normalize());
    if(u>=1){a.stuck=true;a.g.position.copy(a.to)}}}});
  yield;const shoot=()=>{const a=ARR[ni++%ARR.length];a.stuck=false;a.t=P.t;a.g.visible=true;
    const r=Math.pow(Math.random(),.8)*.34,ang=Math.random()*6.283;
    a.from.set(ax,ay,az);a.to.set(X(TXg+.02),TY+Math.sin(ang)*r,TZ+Math.cos(ang)*r);return r<.12?2:r<.24?1:0};

  return{det,
    rects:[B(-38.2,-8,6.6,10.2),B(-38.2,-16.8,-7.4,6.8)],
    holes,shoot,
    /* pared del fondo de la galería y armería */
    boxes:[B(-18.4,-17,-6.4,2.0),B(-34.2,-25.0,-9,-6.4)],
    /* la tarima queda 30 cm sobre el patio; se sube en medio metro */
    yf:(x,z)=>{const xg=S*x,d=Math.max(xg-HX0-.2,HX1-.1-xg,HZ0-.1-z,z-HZ1-.1);return LV+1.62+PS*(1-sm(0,.55,d))},
    view:{label:{es:'Ir al campanario',en:'Go to the bell tower',ja:'鐘楼へ'},act:'arrow',eye:[ax-S*.0,LV+1.62+PS,az],look:[X(-36),LV+1.3,TZ]},
    ax,az};
}
