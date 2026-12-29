/* lm-tera.js — el templo de la campana como lugar donde empieza el camino: terraza ajardinada junto a la plataforma con
   jardín verde con estanque de koi, sala de meditación abierta a un jardín de arces y musgo, estanque, pila de loto de bronce, puerta con tejas,
   muros blancos, y dos espacios más: el mirador de la pagoda y el techo artesonado del campanario.
   Todo en el marco local h del templo: x a lo largo del río (el jardín queda al lado contrario de la pagoda), z hacia el agua.
   `xg` = distancia hacia el lado del jardín (X(xg) la convierte a x local según la orilla). */
import {veg} from '../pbr.js';
import {agua} from '../reflejo.js';
import {hoja} from '../translucidez.js';
import * as THREE from 'three';
import {tex,toonGrad,lumpy,trunkGeo,tuftGeo} from '../style.js';
import {A} from '../audio-rio.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {bx,cyl,gl,rock,rockGeo,tourou,hipRoof} from './lm-parts.js';
import {dojoTemplo} from './lm-dojo.js';
import {lmAnim} from './lm-data.js';
import {S as ST,P} from './state.js';
import {paintTex,pic,niwaki,tsukubai,takegaki,chochin,furin,zabuton,moss,shokudai,ikebana} from './lm-deco.js';

const TAU=Math.PI*2;
const NM=SE.name,SN=!!SE.snow;
const MAPLE={Primavera:[0x9ccf7a,0xb5d98a,0x8cc56e,0xf3b9c9],Verano:[0x5f9a54,0x6fae5f,0x528a4a,0x7cb868],'Otoño':[0xd9573a,0xe8793a,0xc9432f,0xe9a33a],Invierno:[0xeef3f1,0xe0e9e6,0xf6f8f7,0xd9e3e0]}[NM]||[0xd9573a,0xe8793a,0xc9432f,0xe9a33a];
const MOSS=SN?[0xf1f5f8,0xe6edf2,0xf6f9fb]:[0x6aa84a,0x7fbf58,0x5d9a42,0x8ccb62,0x74b050];
const GROUND=SN?0xf1f5f9:NM==='Primavera'?0x7dae5c:NM==='Verano'?0x6a9a4c:0x7d964e;

/* texturas pintadas en lienzo */
const cv=(w,hh,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;fn(c.getContext('2d'),w,hh);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const tatamiTex=()=>cv(512,512,(x,W,H)=>{x.fillStyle='#c9c68e';x.fillRect(0,0,W,H);const cw=W/5,ch=H/11;
  for(let j=0;j<11;j++)for(let i=0;i<5;i++){const x0=i*cw,y0=j*ch;x.fillStyle=(i+j)%2?'#c4c188':'#cdca94';x.fillRect(x0,y0,cw,ch);
    x.strokeStyle='rgba(120,116,70,.28)';x.lineWidth=1;for(let q=3;q<cw;q+=4){x.beginPath();x.moveTo(x0+q,y0);x.lineTo(x0+q,y0+ch);x.stroke()}
    x.fillStyle='#3a4a34';x.fillRect(x0,y0,cw,3);x.fillRect(x0,y0+ch-3,cw,3)}});
const shojiTex=()=>cv(256,256,(x,W,H)=>{x.fillStyle='#f6f1e3';x.fillRect(0,0,W,H);x.fillStyle='#8a6a50';x.fillRect(0,H*.78,W,H*.22);
  x.strokeStyle='#6a4a38';x.lineWidth=4;for(let i=0;i<=6;i++){x.beginPath();x.moveTo(i*W/6,0);x.lineTo(i*W/6,H*.78);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*H*.78/4);x.lineTo(W,j*H*.78/4);x.stroke()}x.strokeRect(2,2,W-4,H-4)});
const cofferTex=()=>cv(256,256,(x,W,H)=>{x.fillStyle='#e9e3d0';x.fillRect(0,0,W,H);x.fillStyle='#f4efe2';x.fillRect(14,14,W-28,H-28);x.strokeStyle='#5a3d30';x.lineWidth=12;x.strokeRect(0,0,W,H);x.lineWidth=2;x.strokeRect(14,14,W-28,H-28)},[4,3]);

export function* jardinTemplo(h,k,side,pg,gh){
  yield;const S=side,X=x=>S*x,LV=1.0,stone=0x9a9894,TK={map:tex('rock')},GY=()=>LV;
  yield;const holes=[],steam=[],furins=[];
  yield;const PCX=17.5,PCZ=-.5,PRX=4.4,PRZ=3.0,inPond=(xg,z,m=0)=>Math.pow((xg-PCX)/(PRX+m),2)+Math.pow((z-PCZ)/(PRZ+m),2)<1;
  yield;const B=(a,b,z0,z1)=>{const p=X(a),q=X(b);return[Math.min(p,q),Math.max(p,q),z0,z1]};
  yield;const hole=(xg,z,r)=>holes.push([X(xg),z,r]);
  yield;const mat=(c,o)=>MT(c,o);
  yield;const plano=[];
  yield;const mound=(xg,z,r,seed,sy=.5)=>{const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.2,2.1/r,seed,.4),veg(mat(MOSS[(hash(k,seed)*MOSS.length)|0]),'musgo'));m.scale.set(1+hash(k,seed+3)*.25,sy,1+hash(k,seed+4)*.25);m.position.set(X(xg),LV+r*(sy-.1)*.5,z);h.add(m);return m};
  yield;const boulder=(xg,z,r,seed,solid=true)=>{const b=new THREE.Mesh(rockGeo(r,seed,1,.85),mat(0x8a8983,TK));b.position.set(X(xg),LV+r*.12,z);b.rotation.y=seed*1.7;h.add(b);
    const c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r*.92,2),r*.16,2.2/r,seed+9,.4),veg(mat(MOSS[(hash(k,seed+7)*MOSS.length)|0]),'musgo'));c.scale.set(1,.5,1);c.position.set(X(xg),LV+r*.62,z);h.add(c);if(solid)hole(xg,z,r*.95+.2)};
  yield;const lantern=(xg,z,sc)=>{tourou(h,GY,X(xg),z,sc);hole(xg,z,.5*sc+.1)};
  yield;const maple=(xg,z,sc,seed)=>{const g=new THREE.Group();g.position.set(X(xg),LV,z);h.add(g);
    g.add(new THREE.Mesh(trunkGeo(.12*sc,.26*sc,3.2*sc,6,5,{bend:.4*sc,seed,branches:[[1.8*sc,1.1*sc,3.3*sc,.5*sc,.08*sc],[2.2*sc,-1*sc,3.6*sc,-.5*sc,.07*sc]]}),mat(0x5a3d33,{map:tex('bark')})));
    [[0,3.9,0,1.6],[1.1,3.5,.4,1.15],[-1,3.6,-.4,1.2],[.2,4.6,-.2,1]].forEach(([px,py,pz,r],i)=>{const rr=r*sc,c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(rr,2),.2,1.9/rr,seed+i,.7),veg(hoja(mat(MAPLE[(seed+i)%MAPLE.length])),'hoja'));c.scale.y=.8;c.position.set(px*sc,py*sc,pz*sc);g.add(c)});
    hole(xg,z,.55*sc);return g};

  /* ---------- terraza: muro de contención de piedra y suelo cubierto de musgo ---------- */
  yield;bx(h,29.5,5,19.5,stone,X(23.25),LV-2.5,.75,TK);
  yield;{const gc=new THREE.Mesh(new THREE.PlaneGeometry(29.2,19.2).rotateX(-Math.PI/2),veg(mat(GROUND),'musgo',1.7));gc.position.set(X(23.25),LV+.012,.75);h.add(gc)}
  /* muros blancos de tierra apisonada con remate de tejas (tsuijibei) al oeste, norte y este */
  yield;const wall=(w,d,x,z)=>{bx(h,w,1.9,d,0xece6d6,x,LV+.95,z);bx(h,w+.25,.16,d+.25,0x4c4a5a,x,LV+1.98,z);bx(h,w+.5,.07,d+.5,0x3a3640,x,LV+2.1,z);bx(h,w,.12,d,0x8a8076,x,LV+.06,z)};
  yield;wall(.45,14.85,X(9.0),-1.175);wall(29,.45,X(23.3),-8.6);wall(.45,18.8,X(37.8),.8);
  yield;takegaki(h,X(9.6),10.3,X(37.5),10.3,GY,.9);takegaki(h,-8.3,10.3,-3.2,10.3,GY,.9);takegaki(h,3.2,10.3,8.3,10.3,GY,.9);

  /* ---------- puerta con tejas (mon) en el paso de la plaza a la terraza ---------- */
  yield;for(const z of[6.5,10.0]){cyl(h,.24,.26,3.4,0xc23f33,X(9.0),LV+1.7,z,8);cyl(h,.4,.4,.3,0x8f8d89,X(9.0),LV+.15,z,8);hole(9.0,z,.32)}
  yield;bx(h,.5,.32,4.2,0x4a3a32,X(9.0),LV+3.35,8.25);bx(h,.3,.2,3.6,0x4a3a32,X(9.0),LV+2.65,8.25);bx(h,.34,.34,4.4,0xd9a85a,X(9.0),LV+3.6,8.25);
  yield;hipRoof(h,3.4,5.8,1.35,LV+3.55,0x4c4a5a,{x:X(9.0),z:8.25});

  /* ---------- pila de loto de bronce sobre pedestal de piedra (ante la puerta) ---------- */
  yield;{const bxg=12.6,bz=7.4;bx(h,1.8,.3,1.8,0x8f8d89,X(bxg),LV+.15,bz,TK);bx(h,1.2,.55,1.2,0x9a9894,X(bxg),LV+.55,bz,TK);
    yield;const prof=[[0,0],[.3,.04],[.55,.22],[.72,.5],[.8,.78],[.74,.84],[.66,.8],[.5,.5],[.0,.34]].map(p=>new THREE.Vector2(p[0],p[1])),lg=new THREE.LatheGeometry(prof,14),p=lg.attributes.position;
    yield;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);if(y>.7){const a=Math.atan2(z,x),f=1+.1*Math.cos(a*7);p.setX(i,x*f);p.setZ(i,z*f)}}lg.computeVertexNormals();
    yield;const bw=new THREE.Mesh(lg,mat(0x3d5d55,{emissive:0x0c1a16,side:THREE.DoubleSide}));bw.position.set(X(bxg),LV+.85,bz);h.add(bw);
    yield;const wt=new THREE.Mesh(new THREE.CircleGeometry(.6,14).rotateX(-Math.PI/2),agua(SN?0xdfeaf0:0x86aca8,SN?0xc3d6e0:0x3b6460,{onda:.5,red:2.5}));wt.position.set(X(bxg),LV+1.5,bz);h.add(wt);hole(bxg,bz,1.15)}

  yield;niwaki(h,X(11.6),LV,-4.4,3,1.1);hole(11.6,-4.4,.5);niwaki(h,X(19),LV,-7.2,5,1);hole(19,-7.2,.5);

  /* ---------- sala de meditación (zashiki), abierta al jardín de arces ---------- */
  yield;const HZ0=-6.6,HZ1=4.35,HC=-1.1,HD=HZ1-HZ0;
  yield;bx(h,12.4,.5,11.6,0x6a4a3a,X(30.5),LV+.25,-1,{map:tex('wood')});                       // tarima
  yield;bx(h,2.4,.06,11.6,0xa88460,X(25.5),LV+.52,-1);                                         // engawa (galería de tablas)
  yield;{const t=new THREE.Mesh(new THREE.PlaneGeometry(9.6,10.5).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:tatamiTex()}));t.position.set(X(31.6),LV+.515,HC);h.add(t)}
  yield;const sj=shojiTex(),shoji=(w,hh,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:sj,side:THREE.DoubleSide,emissive:new THREE.Color(0xfff2d8),emissiveMap:sj,emissiveIntensity:.35}));m.position.set(x,y,z);m.rotation.y=ry;h.add(m)};
  yield;shoji(9.8,2.5,X(31.6),LV+1.75,HZ0,0);shoji(9.8,2.5,X(31.6),LV+1.75,HZ1,0);
  yield;for(const z of[HZ0,HZ1])bx(h,10.4,.18,.3,0x4a3a32,X(31.6),LV+.58,z);
  yield;bx(h,.3,2.6,10.9,0xd8c9a6,X(36.7),LV+1.8,HC);                                            // pared del fondo
  yield;bx(h,.9,.18,2.6,0x5a3a2c,X(36.1),LV+.6,-1.2);                                           // tokonoma
  yield;{const ry=-S*Math.PI/2;pic(h,1.0,1.9,paintTex('crane'),X(36.5),LV+1.9,-1.2,ry);pic(h,2.4,2.0,paintTex('pine'),X(36.52),LV+1.7,-4.3,ry);pic(h,2.4,2.0,paintTex('sakura'),X(36.52),LV+1.7,2.0,ry)}
  yield;ikebana(h,X(36.0),LV+.7,-1.9,4,SN?0xf2f6f9:0xe8793a);shokudai(h,X(36.0),LV+.7,-.2);
  yield;for(const z of[HZ0,-2.95,.7,HZ1]){cyl(h,.17,.18,2.6,0x6a4a3a,X(26.6),LV+1.8,z,8);if(z===-2.95||z===.7)hole(26.6,z,.3)}
  yield;for(const z of[HZ0,HZ1])for(const xg of[31.6,36.6])cyl(h,.17,.18,2.6,0x6a4a3a,X(xg),LV+1.8,z,8);
  yield;bx(h,.4,.35,11.2,0x4a3a32,X(26.6),LV+3.1,-1.1);bx(h,10.2,.35,.4,0x4a3a32,X(31.6),LV+3.1,HZ0);bx(h,10.2,.35,.4,0x4a3a32,X(31.6),LV+3.1,HZ1);
  yield;bx(h,10.4,.1,11.4,0x7a5a46,X(31.6),LV+3.25,-1.1);
  yield;hipRoof(h,14.2,13.4,3.0,LV+3.3,0x4c4a5a,{x:X(31.1),z:-1.3});
  yield;chochin(h,X(29.2),LV+2.5,-3.4,0xfbf1e0,.8,true);chochin(h,X(29.2),LV+2.5,1.1,0xfbf1e0,.8,true);gl(h,0xffd9a0,6,X(31.5),LV+2.1,-1.2,.35);
  yield;for(const [z,c] of[[-4.2,0x7a3b3b],[-1.4,0x3f4a6b],[1.4,0x5f6a45]]){zabuton(h,X(25.4),LV+.55,z,c);zabuton(h,X(29.6),LV+.55,z+.3,c===0x7a3b3b?0x5f6a45:c===0x3f4a6b?0x7a3b3b:0x3f4a6b)}
  /* brasero con incienso para la meditación */
  yield;bx(h,.8,.3,.8,0x4a3a32,X(28.1),LV+.65,-1.2);cyl(h,.2,.15,.18,0x5a5048,X(28.1),LV+.89,-1.2,8);cyl(h,.012,.012,.32,0x7a4a3a,X(28.1),LV+1.1,-1.2,4);hole(28.1,-1.2,.5);
  yield;{const s=spr(0xffffff,.5);s.material.blending=THREE.NormalBlending;s.material.opacity=0;s.position.set(X(28.1),LV+1.5,-1.2);s.userData.y0=LV+1.4;s.userData.ph=2;h.add(s);steam.push(s)}
  /* campanillas de viento en el alero */
  yield;for(const z of[-4.6,1.8]){const f=furin(h,X(24.5),LV+3.05,z);furins.push(f)}
  /* piedras de entrada a la galería */
  yield;for(const [xg,z,r] of[[23.5,-1.6,.55],[23.35,-4.6,.5],[23.4,1.5,.5]])cyl(h,r,r*1.1,.22,0x8d8b86,X(xg),LV+.11,z,8);
  yield;tsukubai(h,X(25.2),LV,6.4,2);hole(25.2,6.4,.95);

  /* ---------- jardín de arces y musgo ---------- */
  yield;maple(22.6,-6.9,1.25,1);maple(22.8,5.7,1.1,2);maple(14.6,-7,1.15,3);maple(29,8.3,1.2,4);maple(35.4,7.9,1,5);maple(11.2,1.6,1,6);maple(14.4,5.2,.8,7);
  yield;boulder(12.2,-7.4,.8,11);boulder(24.8,-7.6,.7,12);boulder(33,-7.7,.9,13);boulder(10.4,5.5,.6,14);boulder(37,3,.8,15);boulder(26,9.4,.6,16);
  yield;for(let i=0;i<30;i++){const xg=10+hash(k,i+40)*27,z=-8+hash(k,i+60)*17.6;if(inPond(xg,z,1.8)||(xg>23.2&&xg<37.2&&z>-7.2&&z<4.8)||xg<10.2)continue;mound(xg,z,.35+hash(k,i+80)*.5,i+100,.5)}
  yield;if(NM==='Otoño')for(let i=0;i<22;i++){const mx=[[22.6,-6.9],[22.8,5.7],[14.6,-7],[29,8.3],[35.4,7.9],[11.2,1.6]][i%6],a=hash(k,i+200)*TAU,d=1+hash(k,i+210)*2.4,xg=mx[0]+Math.cos(a)*d,z=mx[1]+Math.sin(a)*d;
    yield;if(inPond(xg,z,.2)||(xg>23.2&&xg<37.2&&z>-7.2&&z<4.8)||xg<9.9||xg>37.5||z>10||z<-8.2)continue;
    yield;const p=new THREE.Mesh(new THREE.CircleGeometry(1,10).rotateX(-Math.PI/2),mat([0xd9703a,0xe8a24a,0xc9532f,0xb85a2a][i%4]));p.scale.set(.6+hash(k,i+220)*.8,1,.4+hash(k,i+230)*.6);p.position.set(X(xg),LV+.02,z);p.rotation.y=hash(k,i+240)*3;h.add(p)}
  /* ---------- estanque protagonista: agua, rocas de borde con musgo, islote con farol, nenúfares, malecón de observación ---------- */
  yield;{const pw=new THREE.Mesh(new THREE.CircleGeometry(1,36).rotateX(-Math.PI/2),SN?agua(0xd3e6ee,0xb4cfdb,{onda:.5}):agua(0x6aa59c,0x23606a,{onda:.75,red:1.4}));pw.layers.set(1);plano.push(pw);pw.scale.set(PRX,1,PRZ);pw.position.set(X(PCX),LV+.03,PCZ);h.add(pw);
   for(let i=0;i<26;i++){const a=i/26*TAU+hash(k,i+300)*.12,rr=.34+hash(k,i+330)*.34,e=1.04,xg=PCX+Math.cos(a)*PRX*e,z=PCZ+Math.sin(a)*PRZ*e;
     if(Math.abs(xg-PCX)<2.2&&z>1.9)continue;const b=new THREE.Mesh(rockGeo(rr,i+1,1,.8),mat(0x8a8983,TK));b.position.set(X(xg),LV+rr*.12,z);b.rotation.y=i;h.add(b);
     if(i%2===0)moss(h,X(xg),LV+rr*.5,z,rr*.8,i+3,MOSS[i%MOSS.length])}
   boulder(PCX+PRX+.9,-1.4,.9,31);boulder(PCX-PRX-.8,1.3,.75,32);
   /* islote con farol y piedras de paso dentro del agua */
   {const ix=PCX+2.2,iz=-1.1,m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(.95,1),.15,1.8,9,.4),veg(mat(MOSS[0]),'musgo'));m.scale.set(1.1,.42,.9);m.position.set(X(ix),LV+.12,iz);h.add(m);tourou(h,()=>LV+.28,X(ix),iz,.78);hole(ix,iz,.95)}
   for(const [dx,dz] of[[-2.6,.2],[-1.6,-1.2],[.2,1.4],[1.3,.9]])cyl(h,.38,.42,.1,0x8d8b86,X(PCX+dx),LV+.07,PCZ+dz,8);
   if(!SN)for(let i=0;i<9;i++){const l=new THREE.Mesh(new THREE.CircleGeometry(.2+hash(k,i+320)*.14,9,0,5.6).rotateX(-Math.PI/2),mat(0x5f9a54));const a=hash(k,i+340)*TAU,d=hash(k,i+350)*.8;l.position.set(X(PCX+Math.cos(a)*PRX*d),LV+.045,PCZ+Math.sin(a)*PRZ*d);l.rotation.y=i;h.add(l);
     if(i%4===0){const f=new THREE.Mesh(new THREE.SphereGeometry(.12,6,4),mat(0xf2b6c8));f.scale.y=.7;f.position.set(l.position.x+.04,LV+.1,l.position.z);h.add(f)}}
   /* malecón de madera en la orilla sur para mirar a los koi */
   bx(h,3.6,.1,1.8,0xa88460,X(PCX),LV+.2,PRZ+PCZ+.75,{map:tex('plank')});for(const dx of[-1.6,1.6])for(const dz of[-.75,.75])cyl(h,.08,.09,.3,0x6a4a3a,X(PCX+dx),LV+.05,PRZ+PCZ+.75+dz,6);
   for(const dx of[-1.8,1.8]){bx(h,.08,.55,1.8,0x8a5a3c,X(PCX+dx),LV+.52,PRZ+PCZ+.75)}
   /* senderos de losas por el borde: oeste, norte y sur hasta la galería */
   const flag=(xg,z,i)=>{const r=.42+hash(k,i+700)*.14,m=cyl(h,r,r*1.07,.1,[0xa8a6a2,0x9c9a94,0xb4b0a6][i%3],X(xg),LV+.05,z,9);m.scale.z=.86;m.rotation.y=i};
   const route=[[12.2,8.4],[11.4,6.3],[11.0,4.0],[11.2,1.6],[11.0,-.8],[11.3,-3.3],[12.4,-5.4],[14.6,-5.9],[17.2,-6.0],[19.8,-5.8],[22,-5.2],[23.3,-4.6]];
   let ci=0;for(let q=1;q<route.length;q++){const [x0,z0]=route[q-1],[x1,z1]=route[q],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.05));for(let j=0;j<n;j++){const u=j/n;flag(x0+(x1-x0)*u+(hash(k,ci)-.5)*.3,z0+(z1-z0)*u+(hash(k,ci+9)-.5)*.3,ci++)}}
   /* arbustos (azaleas) y helechos alrededor del agua */
   const BUSH=NM==='Primavera'?[0xe0508a,0xf08fb5,0xd9407e]:NM==='Otoño'?[0xc9532f,0xb8701f,0x8a6a2a]:SN?[0xf1f5f8,0xe3ebf0,0xf6f9fb]:[0x4f8a44,0x5e9c4c,0x6aa855];
   for(let i=0;i<12;i++){const a=i/12*TAU+.15,e=1.3+hash(k,i+800)*.2,xg=PCX+Math.cos(a)*PRX*e,z=PCZ+Math.sin(a)*PRZ*e;if(z>1.6&&Math.abs(xg-PCX)<3.2)continue;
     const r=.3+hash(k,i+820)*.25,b=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.18,2,i+9,.5),veg(mat(BUSH[i%BUSH.length]),'hoja',1.1));b.scale.y=.82;b.position.set(X(xg),LV+r*.62,z);h.add(b);if(r>.6)hole(xg,z,r*.9);
     if(i%2===0){const f=new THREE.Mesh(tuftGeo(6,.55+hash(k,i+840)*.3,.35,i),mat(SN?0xe6edf2:0x6fa86a,{side:THREE.DoubleSide}));f.position.set(X(xg)+.5,LV,z+.3);h.add(f)}}
   for(let i=0;i<14;i++){const xg=10.6+hash(k,i+860)*13,z=-7.6+hash(k,i+880)*16;if(inPond(xg,z,2.2)||xg>23||Math.hypot(xg-11.2,z-(1.6))<1.6)continue;
     const f=new THREE.Mesh(tuftGeo(6,.5+hash(k,i+900)*.4,.35,i+3),mat(SN?0xe6edf2:i%2?0x6fa86a:0x8cc27a,{side:THREE.DoubleSide}));f.position.set(X(xg),LV,z);h.add(f)}
   hole(PCX,PCZ,2.3);hole(PCX-2.6,PCZ,2.0);hole(PCX+2.6,PCZ,2.0)}
  yield;lantern(19.9,5.9,.95);lantern(13.2,9.1,1);lantern(24.4,-7.4,.95);lantern(33.4,6.6,.9);
  /* camino de losas desde la puerta hasta la galería */
  yield;{const pts=[[10.4,8.4],[12.3,9.1],[14.2,9.0],[16.2,9.0],[18.2,8.9],[20.2,8.6],[22,8.1],[23.3,7.0],[23.6,5.6],[23.4,4.1]];pts.forEach(([xg,z],i)=>{const r=.5+hash(k,i+400)*.12;cyl(h,r,r*1.08,.12,i%2?0xa8a6a2:0x9c9a94,X(xg),LV+.06,z,8)})}

  /* ---------- techo artesonado del campanario (como en la torre de Kumamoto) ---------- */
  yield;{const ct=new THREE.Mesh(new THREE.PlaneGeometry(8.6,6.4).rotateX(Math.PI/2),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:cofferTex(),side:THREE.DoubleSide}));ct.position.set(0,7.02,0);h.add(ct)}

  /* ---------- koi (siete) que se acercan cuando les das de comer, y ranas que saltan entre las piedras del borde (no en invierno) ---------- */
  yield;const FROG={t:0},koi=[],FEED={t:-99,x:X(PCX),z:PCZ+PRZ-.9};
  yield;if(!SN){const cols=[0xe8793a,0xf1ece0,0x2a2a2e,0xe8b04a,0xd9573a,0xf1ece0,0xe8793a];
    yield;for(let i=0;i<7;i++){const g=new THREE.Group();g.userData.noMerge=true;
      const b=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),MT(cols[i]));b.scale.set(.34,.07,.11);b.userData.noMerge=true;g.add(b);
      const tl=new THREE.Mesh(new THREE.ConeGeometry(.1,.26,4).rotateZ(Math.PI/2),MT(cols[i]));tl.position.x=-.4;tl.scale.y=.3;tl.userData.noMerge=true;g.add(tl);g.userData.tl=tl;
      if(i%2===0){const sp=new THREE.Mesh(new THREE.SphereGeometry(1,6,4),MT(i===1?0xe8793a:0xf4efe0));sp.scale.set(.12,.075,.07);sp.position.x=.05;sp.userData.noMerge=true;g.add(sp)}
      g.position.set(X(PCX),LV+.06,PCZ);h.add(g);koi.push(g);
      const ph=i*1.1,sp2=.17+i*.025,dir=i%2?1:-1,rx=1.6+(i%3)*.7,rz=.9+(i%3)*.5,cx0=(i-3)*.25,off=[Math.cos(i*2.4)*.55,Math.sin(i*2.4)*.35];
      const at=t=>{const a=ph+t*sp2*dir,e=t-FEED.t;let w=0;if(e>0&&e<13)w=Math.min(1,e*.7)*(1-Math.min(1,Math.max(0,(e-10)/3)));
        const bx0=X(PCX+cx0+Math.cos(a)*rx),bz0=PCZ+Math.sin(a)*rz,j=w>.9?Math.sin(t*9+ph)*.05:0;return[bx0+(FEED.x+off[0]*S-bx0)*w+j,bz0+(FEED.z+off[1]-bz0)*w+j]};
      lmAnim.push({b:g,ph,fn:t=>{const[x0,z0]=at(t),[x1,z1]=at(t+.05);g.position.x=x0;g.position.z=z0;g.rotation.y=-Math.atan2(z1-z0,x1-x0);g.userData.tl.rotation.y=Math.sin(t*(FEED.t>0&&t-FEED.t<10?9:5)+ph)*.5}})}
    yield;const spots=[[PCX-PRX*.93,.4],[PCX-PRX*.55,-PRZ*.88],[PCX+PRX*.9,.9],[PCX+PRX*.5,-PRZ*.9],[PCX-1.2,PRZ*.9],[PCX+1.8,PRZ*.85],[PCX+.2,-PRZ*.94]];
    yield;for(const [sx,sz] of spots)cyl(h,.36,.4,.1,0x8d8b86,X(sx),LV+.06,sz,8);
    yield;const mk=(i)=>{const g=new THREE.Group();g.userData.noMerge=true;const c=i%2?0x6aa84a:0x5a9a3f;
      const bd=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),MT(c));bd.scale.set(.13,.085,.17);bd.position.y=.09;bd.userData.noMerge=true;g.add(bd);
      for(const sd of[-1,1]){const ey=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),MT(0xe8e2a0));ey.position.set(sd*.06,.19,.1);ey.userData.noMerge=true;g.add(ey);
        const lg=new THREE.Mesh(new THREE.SphereGeometry(1,6,4),MT(c-0x101008));lg.scale.set(.05,.04,.11);lg.position.set(sd*.11,.05,-.07);lg.userData.noMerge=true;g.add(lg)}return g};
    yield;for(let i=0;i<5;i++){const g=mk(i),a=spots[i],b=spots[(i+3)%spots.length],fr={cur:a,nxt:b,t0:P.t+2+i*1.7,u:-1};g.position.set(X(a[0]),LV+.11,a[1]);g.rotation.y=hash(k,i+950)*TAU;h.add(g);
      lmAnim.push({b:g,ph:i,fn:t=>{if(fr.u<0){if(t>fr.t0){fr.u=0;fr.from=[g.position.x,g.position.z];const sp=hash(k,Math.floor(t*3)+i);const pick=spots[(Math.floor(sp*spots.length)+i)%spots.length];fr.to=[X(pick[0]),pick[1]];g.rotation.y=Math.atan2(fr.to[0]-fr.from[0],fr.to[1]-fr.from[1])}return}
        fr.u+=.016/.55;const u=Math.min(1,fr.u);g.position.x=fr.from[0]+(fr.to[0]-fr.from[0])*u;g.position.z=fr.from[1]+(fr.to[1]-fr.from[1])*u;g.position.y=LV+.11+Math.sin(u*Math.PI)*.32;
        if(u>=1){fr.u=-1;fr.t0=t+3+hash(k,Math.floor(t)+i*7)*7;}}})}}
  /* ---------- puestos de ofrendas en la plaza: amuletos (omamori) y tablillas votivas (ema) ---------- */
  yield;{const stripes=cv(128,64,(x,W,H)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f4efe1':'#b3322b';x.fillRect(i*W/8,0,W/8,H)}},null);
   const sx=6.6,sz=7.95;
   bx(h,1.9,.9,.8,0x8a6a4c,X(sx),LV+.45,sz,{map:tex('plank')});bx(h,2.0,.06,.9,0xa88460,X(sx),LV+.93,sz);
   for(const dx of[-.9,.9])for(const dz of[-.4,.4])cyl(h,.05,.05,2.3,0x6a4a3a,X(sx+dx),LV+1.15,sz+dz,6);
   const aw=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:stripes,side:THREE.DoubleSide}));aw.rotation.x=-Math.PI/2+.38;aw.position.set(X(sx),LV+2.3,sz+.05);aw.userData.noMerge=true;h.add(aw);
   for(let i=0;i<7;i++)bx(h,.14,.2,.04,[0xb3322b,0x3f4a6b,0xd9a85a,0x5f6a45,0xf2ecdc,0x7a3b3b,0x3f4a6b][i],X(sx-.8+i*.27),LV+1.06,sz+.1);
   chochin(h,X(sx-.9),LV+2.05,sz+.5,0xd9453a,.8,true);chochin(h,X(sx+.9),LV+2.05,sz+.5,0xd9453a,.8,true);hole(sx,sz,1.25);
   const rx=-6.4,rz=8.0;for(const dx of[-1.2,1.2])cyl(h,.07,.08,2.2,0x6a4a3a,X(rx+dx),LV+1.1,rz,6);bx(h,2.8,.12,.14,0x4a3a32,X(rx),LV+2.15,rz);hipRoof(h,3.2,1.2,.5,LV+2.2,0x4c4a5a,{x:X(rx),z:rz});
   for(let i=0;i<9;i++){const e=bx(h,.26,.32,.03,0xc9a06a,X(rx-1.1+i*.275),LV+1.78-(i%3)*.08,rz);e.rotation.z=(hash(k,i+500)-.5)*.2;bx(h,.01,.3,.01,0x6a4a3a,X(rx-1.1+i*.275),LV+2.0,rz)}
   hole(rx,rz,1.0)}

  /* ---------- al atardecer la sala se enciende ---------- */
  yield;const shj=[];h.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissiveMap===sj)shj.push(o)});
  yield;if(shj.length)lmAnim.push({b:shj[0],ph:0,fn:()=>{const n=Math.max(0,(ST.glowK-.25)/.75);for(const m of shj)m.material.emissiveIntensity=.12+1.15*n}});
  yield;shj.forEach(m=>m.userData.noMerge=true);

  /* ---------- dojo de entrenamiento ---------- */
  yield;const D=yield* dojoTemplo(h,k,S,koi[0]||shj[0],gh);

  yield;const garden=null;
  /* vistas: jardín (a pie), sala de meditación, mirador de la pagoda y campanario (la vista de siempre, junto a la campana) */
  yield;const floor=(x,z)=>{const xg=S*x;let y=LV;if(z>10.45)y=z>17.5?-.24:LV-(z-10.45)*.15;if(z>-7&&z<4.8)y+=.5*Math.max(0,Math.min(1,(xg-23.4)/1.2));return y};
  
  yield;const pillar=[[26.6,-2.95,.3],[26.6,.7,.3],[26.6,HZ0,.3],[26.6,HZ1,.3]].map(([a,z,r])=>[X(a),z,r]);
  yield;const views=bell=>{
    const bellV=Object.assign({},bell,{label:{es:'Volver al jardín',en:'Back to the garden',ja:'庭に戻る'},act:null});
    return[
      {label:{es:'Ir a la sala de meditación',en:'Go to the meditation hall',ja:'瞑想の間へ'},act:'koi',ref:h,eye:[0,2.6,18.2],look:[0,3.2,0],
       walk:{rects:[[-2.8,2.8,10.2,18.1],B(-8.3,24.6,6.7,10.2),B(-8.0,-16.8,6.6,10.2),B(9.3,24.6,-8.3,10.2),B(24.6,37.4,4.9,10.2),B(24.4,36.4,-6.4,4.3)],
         boxes:[[-7.6,7.6,-6.6,6.6],B(8.75,9.25,-8.5,6.25)],holes:[...holes,...pillar,[-4.6,9.3,.6],[4.6,9.3,.6],[-3.7,15.2,.7],[3.7,15.2,.7]],yf:(x,z)=>floor(x,z)+1.62}},
      {label:{es:'Subir a la pagoda',en:'Climb the pagoda',ja:'塔にのぼる'},act:'incense',ref:h,eye:[X(28.1)-S*1.6,LV+1.6,-1.2],look:[X(12),LV+.7,-.6],
       walk:{rects:[B(24.4,36.4,-6.4,4.3)],holes:[...pillar,[X(28.1),-1.2,.6],[X(36.1),-.2,.4]],up:.55,yf:(x,z)=>floor(x,z)+1.1}},
      {label:{es:'Ir al dojo de entrenamiento',en:'Go to the training dojo',ja:'稽古場へ'},act:'bowl',ref:h,eye:[pg.position.x,1.5+3.05*1.1,pg.position.z+2.45*1.1],look:[pg.position.x-S*2,4.4,40]},
      Object.assign({ref:h,act:'arrow',walk:{rects:D.rects,holes:D.holes,yf:()=>LV+1.62}},D.view),
      bellV];
  };
  return{views,plano,steam,furin:furins,garden,shoot:D.shoot,feed:()=>{FEED.t=P.t},feedPt:[X(PCX),LV+.05,PCZ+PRZ-.5]};
}
