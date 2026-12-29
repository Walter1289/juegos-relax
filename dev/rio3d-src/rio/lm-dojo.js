/* lm-dojo.js — dojo de entrenamiento del templo: galería de tiro con arco (kyūdō) con blanco sobre montículo, ruedo de paja
   (dohyō), postes de golpeo (makiwara), armero, armadura y estandartes. Está al lado de la pagoda (xg negativo).
   Marco local h del templo; X(xg)=side*xg. Devuelve lo que necesita la visita: rects, holes, boxes y la función shoot(). */
import {veg} from '../pbr.js';
import * as THREE from 'three';
import {tex,toonGrad,lumpy} from '../style.js';
import {MT} from './core.js';
import {SE} from './world.js';
import {S as ST,P} from './state.js';
import {hash} from './util.js';
import {bx,cyl,gl,rock,rockGeo,tourou,hipRoof,kanjiTex} from './lm-parts.js';
import {niwaki,takegaki,chochin,katanaKake,yoroi} from './lm-deco.js';
import {lmAnim} from './lm-data.js';

const SN=!!SE.snow;

export function* dojoTemplo(h,k,S,anchor,gh){
  yield;const X=x=>S*x,LV=1.0,GY=()=>LV,stone=0x9a9894,TK={map:tex('rock')};
  yield;const B=(a,b,z0,z1)=>{const p=X(a),q=X(b);return[Math.min(p,q),Math.max(p,q),z0,z1]};
  yield;const holes=[],hole=(xg,z,r)=>holes.push([X(xg),z,r]);
  yield;const X0=-38.4,X1=-16.8,W=X1-X0,XC=(X0+X1)/2;

  /* base de piedra con tierra apisonada; el tramo de enlace pasa por delante de la pagoda hasta la plaza */
  yield;bx(h,W,5,19.5,stone,X(XC),LV-2.5,.75,TK);
  yield;bx(h,9.2,5,7.3,stone,X(-12.5),LV-2.5,6.85,TK);
  yield;const earth=SN?0xeef3f7:0xb09a72;
  yield;const gg=new THREE.PlaneGeometry(W-.2,19.2,Math.round(W),19).rotateX(-Math.PI/2),gp=gg.attributes.position;
  yield;for(let i=0;i<gp.count;i++){const xl=X(XC)+gp.getX(i)*S,zl=.75+gp.getZ(i);gp.setY(i,gh?Math.max(0,gh(xl,zl)+.06-LV):0)}gg.computeVertexNormals();
  yield;const gnd=new THREE.Mesh(gg,veg(MT(earth),'arena'));gnd.position.set(X(XC),LV+.012,.75);h.add(gnd);
  yield;const gl2=new THREE.Mesh(new THREE.PlaneGeometry(9,7.1).rotateX(-Math.PI/2),veg(MT(earth),'arena'));gl2.position.set(X(-12.5),LV+.012,6.85);h.add(gl2);
  /* muros y cerca */
  yield;const wall=(w,d,x,z)=>{bx(h,w,1.9,d,0xece6d6,x,LV+.95,z);bx(h,w+.25,.16,d+.25,0x4c4a5a,x,LV+1.98,z);bx(h,w+.5,.07,d+.5,0x3a3640,x,LV+2.1,z);bx(h,w,.12,d,0x8a8076,x,LV+.06,z)};
  yield;wall(W,.45,X(XC),-8.6);wall(.45,18.8,X(X0+.2),.8);
  yield;takegaki(h,X(X0+.5),10.3,X(-17.2),10.3,GY,.9);takegaki(h,X(-8.3),3.4,X(-17.2),3.4,GY,.9);

  /* ---- galería de tiro (shajō): suelo de tablas, cuatro pilares, tejado y panel trasero ---- */
  yield;const HC=-2.2,HZ0=-6.2,HZ1=1.8,HX0=-17.9,HX1=-24.3;
  yield;bx(h,6.4,.08,8,0x8a6a4c,X(-21.1),LV+.04,HC,{map:tex('plank')});
  yield;for(const xg of[HX0,HX1])for(const z of[HZ0,HZ1]){cyl(h,.17,.18,2.9,0x6a4a3a,X(xg),LV+1.5,z,8);hole(xg,z,.3)}
  yield;bx(h,6.9,.32,.36,0x4a3a32,X(-21.1),LV+2.95,HZ0);bx(h,6.9,.32,.36,0x4a3a32,X(-21.1),LV+2.95,HZ1);
  yield;bx(h,.36,.32,8.4,0x4a3a32,X(HX0),LV+2.95,HC);bx(h,.36,.32,8.4,0x4a3a32,X(HX1),LV+2.95,HC);
  yield;hipRoof(h,8.6,10.2,2.2,LV+3.1,0x4c4a5a,{x:X(-21.1),z:HC});
  yield;bx(h,.2,2.5,7.6,0xd8c9a6,X(HX0+.15),LV+1.3,HC);                                     // pared trasera
  yield;chochin(h,X(-21.1),LV+2.5,HZ0+.5,0xfbf1e0,.8,true);chochin(h,X(-21.1),LV+2.5,HZ1-.5,0xfbf1e0,.8,true);
  yield;gl(h,0xffd9a0,6,X(-21.1),LV+2,HC,.3);
  /* estandartes de entrenamiento junto al carril */
  yield;for(const [xg,z,ch] of[[-26.5,-5.4,'武'],[-29.5,-5.4,'道'],[-32.5,-5.4,'心']]){cyl(h,.05,.06,3.2,0x4a3a32,X(xg),LV+1.6,z,6);
    yield;const f=new THREE.Mesh(new THREE.PlaneGeometry(.8,2.4),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:kanjiTex(ch,'#a8322b','#f6efe0'),side:THREE.DoubleSide}));f.userData.noMerge=true;f.position.set(X(xg)+.46*S,LV+1.85,z);h.add(f);hole(xg,z,.25)}

  /* ---- carril, blanco (mato) sobre el montículo (azuchi) con su techito ---- */
  yield;const lane=new THREE.Mesh(new THREE.PlaneGeometry(12.6,1.6).rotateX(-Math.PI/2),veg(MT(SN?0xdce6ee:0xd9cba0),'arena'));lane.position.set(X(-30.3),LV+.03,-2.2);h.add(lane);
  yield;const TXg=-36.0,TY=LV+1.3,TZ=-2.2;
  yield;{const m=new THREE.Mesh(lumpy(new THREE.BoxGeometry(2.6,2.6,5.2,3,3,6),.1,1,5,.3),MT(SN?0xf1f5f8:0x7a6648));m.position.set(X(-37.3),LV+1.1,TZ);h.add(m)}
  yield;for(const z of[TZ-2.4,TZ+2.4]){cyl(h,.09,.1,3.3,0x4a3a32,X(-35.2),LV+1.65,z,6)}
  yield;hipRoof(h,3.4,5.8,1.2,LV+3.3,0x4c4a5a,{x:X(-36.6),z:TZ});
  yield;const mt=document.createElement('canvas');mt.width=mt.height=256;{const c=mt.getContext('2d');c.fillStyle='#f4efe1';c.beginPath();c.arc(128,128,126,0,7);c.fill();
    [[110,'#1c1c22'],[88,'#f4efe1'],[66,'#1c1c22'],[44,'#f4efe1'],[22,'#b3322b']].forEach(([r,col])=>{c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,7);c.fill()})}
  yield;const mtx=new THREE.CanvasTexture(mt);mtx.colorSpace=THREE.SRGBColorSpace;
  yield;const mato=new THREE.Mesh(new THREE.CircleGeometry(.5,24),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:mtx,side:THREE.DoubleSide}));mato.userData.noMerge=true;
  yield;mato.position.set(X(TXg),TY,TZ);mato.rotation.y=S>0?Math.PI/2:-Math.PI/2;h.add(mato);
  yield;hole(-36.3,TZ,1.6);

  /* ---- ruedo de paja (dohyō) ---- */
  yield;{const cxg=-27.4,cz=5.1,r=2.6;
   const sd=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.14,28),MT(SN?0xf4f8fb:0xdcc98e));sd.position.set(X(cxg),LV+.07,cz);h.add(sd);
   const bl=new THREE.Mesh(new THREE.TorusGeometry(r,.17,6,28),MT(0xc9a45a,{map:tex('straw')}));bl.rotation.x=Math.PI/2;bl.position.set(X(cxg),LV+.14,cz);h.add(bl);
   for(const dx of[-.35,.35]){bx(h,.5,.02,.06,0xf2ecdc,X(cxg+dx),LV+.15,cz-.2)}
   hole(cxg,cz,r+.25)}
  /* ---- postes de golpeo (makiwara) con cuerda de paja ---- */
  yield;for(const [xg,z] of[[-32.4,8.2],[-34,8.2],[-35.6,8.2]]){const p=cyl(h,.12,.16,1.5,0x6a4a3a,X(xg),LV+.75,z,7);p.rotation.z=.04;cyl(h,.17,.17,.5,0xc9a45a,X(xg),LV+1.2,z,8);cyl(h,.18,.18,.08,0x7a5a3a,X(xg),LV+1.0,z,8);hole(xg,z,.4)}
  /* ---- armero y armadura contra el muro norte ---- */
  yield;katanaKake(h,X(-22.8),LV,-7.9);katanaKake(h,X(-27.5),LV,-7.9);yoroi(h,X(-25.2),LV,-7.7,0x8d2a23);hole(-22.8,-7.9,.8);hole(-27.5,-7.9,.8);hole(-25.2,-7.7,.7);
  /* ---- faroles, pino y rocas ---- */
  yield;tourou(h,GY,X(-19.2),4.6,.95);hole(-19.2,4.6,.55);tourou(h,GY,X(-36.8),7.6,.95);hole(-36.8,7.6,.55);
  yield;niwaki(h,X(-18.6),LV,-7.1,4,1.1);hole(-18.6,-7.1,.55);niwaki(h,X(-37),LV,6.2,6,1);hole(-37,6.2,.5);
  yield;for(const [xg,z,r,sd] of[[-33.5,5.4,.55,21],[-22.6,6.3,.5,22],[-14.8,5.4,.45,23]]){const b=new THREE.Mesh(rockGeo(r,sd,1,.85),MT(0x8a8983,TK));b.position.set(X(xg),LV+r*.12,z);b.rotation.y=sd;h.add(b);hole(xg,z,r+.2)}

  /* ---- tiro con flecha: cinco flechas en rotación; la que vuela describe un arco y queda clavada en el blanco ---- */
  yield;const ARR=[],ax=X(-23.7),az=TZ-.15,ay=LV+1.4;
  yield;const arrowGeo=new THREE.CylinderGeometry(.012,.012,1.1,5).rotateX(Math.PI/2);
  yield;for(let i=0;i<5;i++){const g=new THREE.Group();g.visible=false;g.userData.noMerge=true;
    yield;const sh=new THREE.Mesh(arrowGeo,MT(0xd9c28a));sh.userData.noMerge=true;g.add(sh);
    yield;const fe=new THREE.Mesh(new THREE.BoxGeometry(.02,.07,.2),MT(0xb3322b));fe.position.z=-.48;fe.userData.noMerge=true;g.add(fe);
    yield;const hd=new THREE.Mesh(new THREE.ConeGeometry(.02,.07,5).rotateX(Math.PI/2),MT(0x8a8a90));hd.position.z=.58;hd.userData.noMerge=true;g.add(hd);
    yield;h.add(g);ARR.push({g,t:-1,from:new THREE.Vector3(),to:new THREE.Vector3(),stuck:false})}
  yield;let ni=0;const _d=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1),_p=new THREE.Vector3();
  yield;const FL=.85;
  yield;lmAnim.push({b:anchor||mato,ph:0,fn:t=>{for(const a of ARR){if(a.t<0||a.stuck)continue;const u=Math.min(1,(t-a.t)/FL);
    _p.lerpVectors(a.from,a.to,u);_p.y+=.9*u*(1-u);a.g.position.copy(_p);
    const v=u+.02;_d.lerpVectors(a.from,a.to,Math.min(1,v));_d.y+=.9*Math.min(1,v)*(1-Math.min(1,v));_d.sub(_p);if(_d.lengthSq()>1e-8)a.g.quaternion.setFromUnitVectors(_z,_d.normalize());
    if(u>=1){a.stuck=true;a.g.position.copy(a.to)}}}});
  yield;const shoot=()=>{const a=ARR[ni++%ARR.length];a.stuck=false;a.t=P.t;a.g.visible=true;
    const r=Math.pow(Math.random(),.8)*.34,ang=Math.random()*6.283;
    a.from.set(ax,ay,az);a.to.set(X(TXg)-.12*S,TY+Math.sin(ang)*r,TZ+Math.cos(ang)*r);return r<.12?2:r<.24?1:0};

  return{
    rects:[B(-38.2,-8,6.6,10.2),B(-38.2,-16.8,-7.4,6.8)],
    holes,shoot,
    boxes:[],
    view:{label:{es:'Ir al campanario',en:'Go to the bell tower',ja:'鐘楼へ'},act:'arrow',eye:[ax-S*.0,LV+1.62,az],look:[X(-36),LV+1.3,TZ]},
    ax,az};
}
