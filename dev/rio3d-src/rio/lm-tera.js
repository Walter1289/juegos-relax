/* lm-tera.js — el templo de la campana como lugar donde empieza el camino: terraza ajardinada junto a la plataforma con
   jardín verde con estanque de koi, sala de meditación abierta a un jardín de arces y musgo, estanque, pila de loto de bronce, puerta con tejas,
   muros blancos, y dos espacios más: el mirador de la pagoda y el techo artesonado del campanario.
   Todo en el marco local h del templo: x a lo largo del río (el jardín queda al lado contrario de la pagoda), z hacia el agua.
   `xg` = distancia hacia el lado del jardín (X(xg) la convierte a x local según la orilla). */
import {copaLM} from '../follaje.js';
import {roca} from './rocas.js';
import {veg} from '../pbr.js';
import {agua} from '../reflejo.js';
import {hoja} from '../translucidez.js';
import * as THREE from 'three';
import {tex,toonGrad,lumpy,trunkGeo,tuftGeo} from '../style.js';
import {A} from '../audio-rio.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {bx,cyl,gl,rock,tourou,hipRoof,compacta,grainUV,fundeLM} from './lm-parts.js';
import {dojoTemplo,muroTeja,bajoTecho,aDetalle,detalle} from './lm-dojo.js';
import {Acopio,chaf,mats} from './farol.js';
import {cam} from './core.js';
import {lotM,padM} from './props.js';
import {lmAnim} from './lm-data.js';
import {S as ST,P} from './state.js';
import {paintTex,pic,ranma,niwaki,tsukubai,takegaki,chochin,furin,zabuton,moss,shokudai,ikebana} from './lm-deco.js';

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

/* banco de peces: n cuerpos de sección ovalada con aletas y cola, manchas al azar. pon() dobla el lomo y lo coloca */
function bancoKoi(n){const AN=9,LD=6,B=[],C=[],I=[],c=new THREE.Color(),perf=[[-.33,.018,.022],[-.27,.05,.04],[-.18,.078,.056],[-.07,.085,.06],[.05,.075,.054],[.16,.052,.04],[.25,.03,.03],[.31,.018,.026],[.34,.008,.02]],PAL=[[0xe8793a,0xf4efe0],[0xf4efe0,0xd9472e],[0x2c2c32,0xe8b04a],[0xe8b04a,0xf4efe0],[0xd9573a,0x2c2c32],[0xf4efe0,0xe8793a],[0xe8793a,0xd9472e]];
  for(let k=0;k<n;k++){const o=B.length/3,[a,b]=PAL[k%7],v=(x,y,z,col,l=1)=>{B.push(x,y,z);c.set(col);C.push(c.r*l,c.g*l,c.b*l)};
    /* la cabeza va hacia +x */
    for(let i=0;i<AN;i++)for(let j=0;j<LD;j++){const t=j/LD*TAU,[x,w,al]=perf[i],up=Math.sin(t),m=up>.2&&Math.sin(x*17+k*2.3)+Math.sin(x*31+k+Math.cos(t)*2)*.5>.35;v(-x,up*al,Math.cos(t)*w,m?b:a,up<0?.8:1)}
    for(let i=0;i<AN-1;i++)for(let j=0;j<LD;j++){const p=o+i*LD+j,q=o+i*LD+(j+1)%LD;I.push(p,q,p+LD,q,q+LD,p+LD)}
    const f=(T,l)=>{const q=B.length/3;for(const p of T)v(...p,a,l);I.push(q,q+1,q+2,q,q+2,q+1);if(T.length>3)I.push(q,q+2,q+3,q,q+3,q+2)};
    f([[-.31,.0,0],[-.47,.035,.055],[-.42,.01,0],[-.47,.03,-.055]],1.15);f([[.03,.05,0],[-.05,.10,0],[-.15,.045,0]],1.05);for(const s of[-1,1])f([[.15,-.005,s*.06],[.07,-.0,s*.155],[.045,-.005,s*.07]],1.15)}
  const nv=B.length/3/n,b=new Float32Array(B),g=new THREE.BufferGeometry(),p=new Float32Array(b.length);g.setAttribute('position',new THREE.BufferAttribute(b.slice(),3));g.setIndex(I);g.computeVertexNormals();const N0=g.attributes.normal.array.slice(),nn=new Float32Array(N0.length);
  g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(nn,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  return{g,pon(k,x,y,z,ry,fa){const co=Math.cos(ry),si=Math.sin(ry);for(let i=k*nv,e=i+nv;i<e;i++){const q=i*3,u=b[q],am=.012+.075*Math.pow(Math.max(0,.22-u),1.5)*3.2,w=b[q+2]+am*Math.sin(fa+u*7.5);p[q]=x+u*co+w*si;p[q+1]=y+b[q+1];p[q+2]=z-u*si+w*co;nn[q]=N0[q]*co+N0[q+2]*si;nn[q+1]=N0[q+1];nn[q+2]=-N0[q]*si+N0[q+2]*co}},listo(){g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true}}}

export function* jardinTemplo(h,k,side,pg,gh){
  yield;const S=side,X=x=>S*x,LV=1.0,stone=0x9a9894,TK={map:tex('rock')},GY=()=>LV;
  yield;const holes=[],steam=[],furins=[];
  yield;const PCX=17.5,PCZ=-.5,PRX=4.4,PRZ=3.0,inPond=(xg,z,m=0)=>Math.pow((xg-PCX)/(PRX+m),2)+Math.pow((z-PCZ)/(PRZ+m),2)<1;
  yield;const B=(a,b,z0,z1)=>{const p=X(a),q=X(b);return[Math.min(p,q),Math.max(p,q),z0,z1]};
  yield;const hole=(xg,z,r)=>holes.push([X(xg),z,r]);
  yield;const mat=(c,o)=>MT(c,o);
  /* losas, barandas y piezas menudas: un solo Acopio de piedra y otro de madera */
  const PI=new Acopio(),MA=new Acopio(),laja=(xg,z,r,sd,y0=0,al=.10)=>{const n=8,p=Array.from({length:n},(_,i)=>{const a=-(i+hash(sd,i)*.45)/n*TAU,q=r*(.84+hash(sd,i+20)*.26);return[Math.cos(a)*q,Math.sin(a)*q*.88]});PI.prisma(p,[[LV+y0-.06,1],[LV+y0+al-.03,1],[LV+y0+al,.93]],[0xa9a69c,0x9b988e,0xb5b1a5][(hash(sd,3)*3)|0],{x:X(xg),z})};
  yield;const plano=[];
  yield;const mound=(xg,z,r,seed,sy=.5)=>{const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.2,2.1/r,seed,.4),veg(mat(MOSS[(hash(k,seed)*MOSS.length)|0]),'musgo'));m.scale.set(1+hash(k,seed+3)*.25,sy,1+hash(k,seed+4)*.25);m.position.set(X(xg),LV+r*(sy-.1)*.5,z);h.add(m);return m};
  yield;const boulder=(xg,z,r,seed,solid=true)=>{roca(h,r*1.12,0x8f8e88,X(xg),LV+r*.2,z,seed,{musgo:.45+hash(k,seed+7)*.35,verde:MOSS[(hash(k,seed+7)*MOSS.length)|0]});if(solid)hole(xg,z,r*.95+.2)};
  yield;const lantern=(xg,z,sc)=>{tourou(h,GY,X(xg),z,sc);hole(xg,z,.5*sc+.1)};
  yield;const maple=(xg,z,sc,seed)=>{const g=new THREE.Group();g.position.set(X(xg),LV,z);h.add(g);
    g.add(new THREE.Mesh(trunkGeo(.12*sc,.26*sc,3.2*sc,6,5,{bend:.4*sc,seed,branches:[[1.8*sc,1.1*sc,3.3*sc,.5*sc,.08*sc],[2.2*sc,-1*sc,3.6*sc,-.5*sc,.07*sc]]}),mat(0x5a3d33,{map:tex('bark')})));
    copaLM(g,[[0,3.9,0,1.6],[1.1,3.5,.4,1.15],[-1,3.6,-.4,1.2],[.2,4.6,-.2,1]].map(([px,py,pz,r],i)=>[r*sc,px*sc,py*sc,pz*sc,.7,MAPLE[(seed+i)%MAPLE.length]]),{n:760,l:.33*sc,gor:.4,osc:.3,cae:.35,seed});
    hole(xg,z,.55*sc);return g};

  /* ---------- terraza: muro de contención de piedra y suelo cubierto de musgo ---------- */
  yield;bx(h,29.5,5,19.5,stone,X(23.25),LV-2.5,.75,TK);
  yield;{const gc=new THREE.Mesh(new THREE.PlaneGeometry(29.2,19.2).rotateX(-Math.PI/2),veg(mat(GROUND),'musgo',1.7));gc.position.set(X(23.25),LV+.012,.75);h.add(gc)}
  /* muros blancos de tierra apisonada con remate de tejas (tsuijibei) al oeste, norte y este */
  yield* muroTeja(h,X,LV,14.4,9.0,-1.3,1);yield* muroTeja(h,X,LV,28.4,23.3,-8.6,0);yield* muroTeja(h,X,LV,18.4,37.8,.8,1);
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
  const nS=h.children.length;yield;const HZ0=-6.6,HZ1=4.35,HC=-1.1,HD=HZ1-HZ0;
  yield;bx(h,12.4,.5,11.6,0x6a4a3a,X(30.5),LV+.25,-1,{map:tex('wood')});                       // tarima
  yield;for(let i=0;i<5;i++){const m=bx(h,.47,.06,11.6,[0xa27a52,0x98704a,0xab845a][i%3],X(24.54+i*.48),LV+.52,-1,{map:tex('cedro')});grainUV(m.geometry,.47,.06,11.6,.55,i*.31)}for(let i=0;i<7;i++)MA.prisma(chaf(.16),[[LV-.02,1],[LV+.42,1]],0x4a3226,{x:X(24.45),z:-6.6+i*1.87});                                         // engawa (galería de tablas)
  yield;{const t=new THREE.Mesh(new THREE.PlaneGeometry(9.6,10.5).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:tatamiTex()}));t.position.set(X(31.6),LV+.515,HC);h.add(t)}
  yield;const sj=shojiTex(),shoji=(w,hh,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:sj,side:THREE.DoubleSide,emissive:new THREE.Color(0xfff2d8),emissiveMap:sj,emissiveIntensity:.35}));m.position.set(x,y,z);m.rotation.y=ry;h.add(m)};
  yield;shoji(9.8,2.5,X(31.6),LV+1.75,HZ0,0);shoji(9.8,2.5,X(31.6),LV+1.75,HZ1,0);
  yield;for(const z of[HZ0,HZ1])bx(h,10.4,.18,.3,0x4a3a32,X(31.6),LV+.58,z);
  yield;bx(h,.3,2.6,10.9,0xd8c9a6,X(36.7),LV+1.8,HC);                                            // pared del fondo
  const det=detalle(h),nT=h.children.length;yield;bx(h,.9,.18,2.6,0x5a3a2c,X(36.1),LV+.6,-1.2);                                           // tokonoma
  yield;{const ry=-S*Math.PI/2;pic(h,1.0,1.9,paintTex('crane'),X(36.5),LV+1.9,-1.2,ry);pic(h,2.4,2.0,paintTex('pine'),X(36.52),LV+1.7,-4.3,ry);pic(h,2.4,2.0,paintTex('sakura'),X(36.52),LV+1.7,2.0,ry)}
  yield;ikebana(h,X(36.0),LV+.7,-1.9,4,SN?0xf2f6f9:0xe8793a);shokudai(h,X(36.0),LV+.7,-.2);
  aDetalle(det,h,nT);yield;for(const z of[HZ0,-2.95,.7,HZ1]){cyl(h,.17,.18,2.6,0x6a4a3a,X(26.6),LV+1.8,z,8);if(z===-2.95||z===.7)hole(26.6,z,.3)}
  yield;for(const z of[HZ0,HZ1])for(const xg of[31.6,36.6])cyl(h,.17,.18,2.6,0x6a4a3a,X(xg),LV+1.8,z,8);
  yield;bx(h,.4,.35,11.2,0x4a3a32,X(26.6),LV+3.1,-1.1);bx(h,10.2,.35,.4,0x4a3a32,X(31.6),LV+3.1,HZ0);bx(h,10.2,.35,.4,0x4a3a32,X(31.6),LV+3.1,HZ1);
  yield;bx(h,10.4,.1,11.4,0x7a5a46,X(31.6),LV+3.25,-1.1);
  yield;hipRoof(h,14.2,13.4,3.0,LV+3.3,0x4c4a5a,{x:X(31.1),z:-1.3});
  yield;for(const [z,w] of[[-4.77,3.2],[-1.12,3.2],[2.52,3.2]])ranma(h,w,X(26.6),LV+2.68,z,Math.PI/2);for(const z of[-4.4,-1.1,2.2])bx(h,10.2,.14,.14,0x4a3226,X(31.6),LV+3.14,z,{map:tex('wood')});bajoTecho(h,nS,1.2);
  yield;chochin(h,X(29.2),LV+2.5,-3.4,0xfbf1e0,.8,true);chochin(h,X(29.2),LV+2.5,1.1,0xfbf1e0,.8,true);gl(h,0xffd9a0,6,X(31.5),LV+2.1,-1.2,.35);
  const nZ=h.children.length;yield;for(const [z,c] of[[-4.2,0x7a3b3b],[-1.4,0x3f4a6b],[1.4,0x5f6a45]]){zabuton(h,X(25.4),LV+.55,z,c);zabuton(h,X(29.6),LV+.55,z+.3,c===0x7a3b3b?0x5f6a45:c===0x3f4a6b?0x7a3b3b:0x3f4a6b)}
  /* brasero con incienso para la meditación */
  yield;bx(h,.8,.3,.8,0x4a3a32,X(28.1),LV+.65,-1.2);cyl(h,.2,.15,.18,0x5a5048,X(28.1),LV+.89,-1.2,8);cyl(h,.012,.012,.32,0x7a4a3a,X(28.1),LV+1.1,-1.2,4);hole(28.1,-1.2,.5);
  yield;{const s=spr(0xffffff,.5);s.material.blending=THREE.NormalBlending;s.material.opacity=0;s.position.set(X(28.1),LV+1.5,-1.2);s.userData.y0=LV+1.4;s.userData.ph=2;h.add(s);steam.push(s)}
  aDetalle(det,h,nZ);
  /* campanillas de viento en el alero */
  yield;for(const z of[-4.6,1.8]){const f=furin(h,X(24.5),LV+3.05,z);furins.push(f)}
  /* piedras de entrada a la galería */
  yield;for(const [xg,z,r] of[[23.5,-1.6,.55],[23.35,-4.6,.5],[23.4,1.5,.5]])laja(xg,z,r*1.1,xg*7+z,0,.24);
  yield;tsukubai(det,X(25.2),LV,6.4,2);hole(25.2,6.4,.95);

  /* ---------- jardín de arces y musgo ---------- */
  yield;yield;maple(22.6,-6.9,1.25,1);yield;maple(22.8,5.7,1.1,2);yield;maple(14.6,-7,1.15,3);yield;maple(29,8.3,1.2,4);yield;maple(35.4,7.9,1,5);yield;maple(11.2,1.6,1,6);yield;maple(14.4,5.2,.8,7);
  yield;boulder(12.2,-7.4,.8,11);boulder(24.8,-7.6,.7,12);boulder(33,-7.7,.9,13);boulder(10.4,5.5,.6,14);boulder(37,3,.8,15);boulder(26,9.4,.6,16);
  yield;for(let i=0;i<30;i++){const xg=10+hash(k,i+40)*27,z=-8+hash(k,i+60)*17.6;if(inPond(xg,z,1.8)||(xg>23.2&&xg<37.2&&z>-7.2&&z<4.8)||xg<10.2)continue;mound(xg,z,.35+hash(k,i+80)*.5,i+100,.5)}
  const nH=h.children.length;yield;if(NM==='Otoño'){/* hojas caídas: una por una, más juntas al pie de cada arce */const P=[],C=[],I=[],c=new THREE.Color();for(let i=0;i<420;i++){const mx=[[22.6,-6.9],[22.8,5.7],[14.6,-7],[29,8.3],[35.4,7.9],[11.2,1.6],[14.4,5.2]][i%7],a=hash(k,i+200)*TAU,d=.3+Math.pow(hash(k,i+1210),1.4)*3.1,xg=mx[0]+Math.cos(a)*d,z=mx[1]+Math.sin(a)*d;
    if(inPond(xg,z,.3)||(xg>23.2&&xg<37.2&&z>-7.2&&z<4.8)||xg<9.6||xg>37.4||z>10||z<-8.1)continue;const r=.055+hash(k,i+1220)*.05,b=hash(k,i+1230)*TAU,q=P.length/3,co=Math.cos(b)*r,si=Math.sin(b)*r,t=hash(k,i+1240)*.05;for(const [u,v,e] of[[-1.1,0,0],[0,-.75,1],[1.25,0,0],[0,.75,1]])P.push(X(xg)+u*co-v*si,LV+.03+(e?0:t*.6),z+u*si+v*co);
    c.set([0xd9703a,0xe8a24a,0xc9432f,0xb85a2a][i%4]);for(let j=0;j<4;j++)C.push(c.r,c.g,c.b);I.push(q,q+3,q+1,q+1,q+3,q+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);h.add(new THREE.Mesh(g,mat(0xffffff,{vertexColors:true})))}
  aDetalle(det,h,nH);
  /* ---------- estanque protagonista: agua, rocas de borde con musgo, islote con farol, nenúfares, malecón de observación ---------- */
  yield;{const pw=new THREE.Mesh(new THREE.CircleGeometry(1,36).rotateX(-Math.PI/2),SN?agua(0xd3e6ee,0xb4cfdb,{onda:.5}):agua(0x6aa59c,0x23606a,{onda:.75,red:1.4}));pw.layers.set(1);plano.push(pw);pw.scale.set(PRX,1,PRZ);pw.position.set(X(PCX),LV+.03,PCZ);h.add(pw);
   for(let i=0;i<26;i++){const a=i/26*TAU+hash(k,i+300)*.12,rr=.34+hash(k,i+330)*.34,e=1.04,xg=PCX+Math.cos(a)*PRX*e,z=PCZ+Math.sin(a)*PRZ*e;
     if(Math.abs(xg-PCX)<2.2&&z>1.9)continue;yield;roca(h,rr,0x8f8e88,X(xg),LV+rr*.12,z,i+1,{sy:.95,musgo:i%2?.2:.6,verde:MOSS[i%MOSS.length]})}
   boulder(PCX+PRX+.9,-1.4,.9,31);boulder(PCX-PRX-.8,1.3,.75,32);
   /* islote con farol y piedras de paso dentro del agua */
   yield;{const ix=PCX+2.2,iz=-1.1,m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(.95,1),.15,1.8,9,.4),veg(mat(MOSS[0]),'musgo'));m.scale.set(1.1,.42,.9);m.position.set(X(ix),LV+.12,iz);h.add(m);tourou(h,()=>LV+.28,X(ix),iz,.78);hole(ix,iz,.95)}
   for(const [dx,dz] of[[-2.6,.2],[-1.6,-1.2],[.2,1.4],[1.3,.9]])laja(PCX+dx,PCZ+dz,.42,dx*9+dz,.02,.09);
   const nN=h.children.length;if(!SN)for(let i=0;i<9;i++){const l=new THREE.Mesh(padM.geometry.clone().scale(.7,1,.7),mat(0x5f9a54,{vertexColors:true}));l.scale.setScalar(.8+hash(k,i+320)*.5);const a=hash(k,i+340)*TAU,d=hash(k,i+350)*.8;l.position.set(X(PCX+Math.cos(a)*PRX*d),LV+.045,PCZ+Math.sin(a)*PRZ*d);l.rotation.y=i;h.add(l);
     if(i%4===0){const f=new THREE.Mesh(lotM.geometry.clone(),mat(0xf2b6c8,{vertexColors:true,side:THREE.DoubleSide}));f.position.set(l.position.x+.04,LV+.05,l.position.z);h.add(f)}}
   aDetalle(det,h,nN);
   /* malecón de madera en la orilla sur para mirar a los koi */
   yield;bx(h,3.6,.1,1.8,0xa88460,X(PCX),LV+.2,PRZ+PCZ+.75,{map:tex('plank')});for(const dx of[-1.6,1.6])for(const dz of[-.75,.75])cyl(h,.08,.09,.3,0x6a4a3a,X(PCX+dx),LV+.05,PRZ+PCZ+.75+dz,6);
   for(const dx of[-1.74,1.74]){for(const dz of[-.82,0,.82])MA.prisma(chaf(.075),[[LV+.1,1],[LV+.82,1],[LV+.86,.7]],0x6a4735,{x:X(PCX+dx),z:PRZ+PCZ+.75+dz});for(const [y,a] of[[.48,.045],[.74,.06]])MA.liston([X(PCX+dx),LV+y,PRZ+PCZ-.2],[X(PCX+dx),LV+y,PRZ+PCZ+1.7],a,a,[0,1,0],0x7d5640)}
   /* senderos de losas por el borde: oeste, norte y sur hasta la galería */
   const flag=(xg,z,i)=>{const r=.42+hash(k,i+700)*.14,m=laja(xg,z,r*1.05,i+60);void m};
   const route=[[12.2,8.4],[11.4,6.3],[11.0,4.0],[11.2,1.6],[11.0,-.8],[11.3,-3.3],[12.4,-5.4],[14.6,-5.9],[17.2,-6.0],[19.8,-5.8],[22,-5.2],[23.3,-4.6]];
   let ci=0;for(let q=1;q<route.length;q++){const [x0,z0]=route[q-1],[x1,z1]=route[q],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.05));for(let j=0;j<n;j++){const u=j/n;if(j%3===0)yield;flag(x0+(x1-x0)*u+(hash(k,ci)-.5)*.3,z0+(z1-z0)*u+(hash(k,ci+9)-.5)*.3,ci++)}}
   /* arbustos (azaleas) y helechos alrededor del agua */
   const BUSH=NM==='Primavera'?[0xe0508a,0xf08fb5,0xd9407e]:NM==='Otoño'?[0xc9532f,0xb8701f,0x8a6a2a]:SN?[0xf1f5f8,0xe3ebf0,0xf6f9fb]:[0x4f8a44,0x5e9c4c,0x6aa855];
   const nB=h.children.length;for(let i=0;i<12;i++){yield;const a=i/12*TAU+.15,e=1.3+hash(k,i+800)*.2,xg=PCX+Math.cos(a)*PRX*e,z=PCZ+Math.sin(a)*PRZ*e;if(z>1.6&&Math.abs(xg-PCX)<3.2)continue;
     const r=.3+hash(k,i+820)*.25,b=new THREE.Group();b.position.set(X(xg),LV,z);h.add(b);const c=BUSH[i%BUSH.length],q=hash(k,i+825)*TAU;copaLM(b,[[r*1.05,0,r*.72,0,.8,c],[r*.72,Math.cos(q)*r*.8,r*.5,Math.sin(q)*r*.8,.8,BUSH[(i+1)%BUSH.length]],[r*.62,Math.cos(q+2.3)*r*.85,r*.44,Math.sin(q+2.3)*r*.85,.8,c]],{n:96,l:.19,gor:.44,det:0,nuc:.85,osc:.5,cae:.1,seed:i+3});
     if(i%2===0){const f=new THREE.Mesh(tuftGeo(6,.55+hash(k,i+840)*.3,.35,i),mat(SN?0xe6edf2:0x6fa86a,{side:THREE.DoubleSide}));f.position.set(X(xg)+.5,LV,z+.3);h.add(f)}}
   for(let i=0;i<14;i++){yield;const xg=10.6+hash(k,i+860)*13,z=-7.6+hash(k,i+880)*16;if(inPond(xg,z,2.2)||xg>23||Math.hypot(xg-11.2,z-(1.6))<1.6)continue;
     const f=new THREE.Mesh(tuftGeo(6,.5+hash(k,i+900)*.4,.35,i+3),mat(SN?0xe6edf2:i%2?0x6fa86a:0x8cc27a,{side:THREE.DoubleSide}));f.position.set(X(xg),LV,z);h.add(f)}
   aDetalle(det,h,nB);hole(PCX,PCZ,2.3);hole(PCX-2.6,PCZ,2.0);hole(PCX+2.6,PCZ,2.0)}
  yield;lantern(19.9,5.9,.95);lantern(13.2,9.1,1);lantern(24.4,-7.4,.95);lantern(33.4,6.6,.9);
  /* camino de losas desde la puerta hasta la galería */
  yield;{const pts=[[10.4,8.4],[12.3,9.1],[14.2,9.0],[16.2,9.0],[18.2,8.9],[20.2,8.6],[22,8.1],[23.3,7.0],[23.6,5.6],[23.4,4.1]];pts.forEach(([xg,z],i)=>{const r=.5+hash(k,i+400)*.12;laja(xg,z,r*1.08,i+400,0,.11)})}

  /* ---------- techo artesonado del campanario (como en la torre de Kumamoto) ---------- */
  yield;{const ct=new THREE.Mesh(new THREE.PlaneGeometry(8.6,6.4).rotateX(Math.PI/2),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:cofferTex(),side:THREE.DoubleSide}));ct.position.set(0,7.02,0);h.add(ct)}

  /* ---------- koi (siete) que se acercan cuando les das de comer, y ranas que saltan entre las piedras del borde (no en invierno) ---------- */
  yield;const FROG={t:0},koi=[],FEED={t:-99,x:X(PCX),z:PCZ+PRZ-.9};
  yield;if(!SN){const cols=[0xe8793a,0xf1ece0,0x2a2a2e,0xe8b04a,0xd9573a,0xf1ece0,0xe8793a];
    /* siete koi en una sola malla: el cuerpo ondula de verdad, la cola más que la cabeza. Se recalcula en CPU (unos 600 vértices) solo si la cámara está cerca */
    yield;{const bk=bancoKoi(7),m=new THREE.Mesh(bk.g,mat(0xffffff,{vertexColors:true}));m.userData.noMerge=true;m.userData.sinSombra=true;m.frustumCulled=false;h.add(m);koi.push(m);
      const at=(i,t)=>{const ph=i*1.1,sp2=.17+i*.025,dir=i%2?1:-1,rx=1.6+(i%3)*.7,rz=.9+(i%3)*.5,cx0=(i-3)*.25,a=ph+t*sp2*dir,e=t-FEED.t;let w=0;if(e>0&&e<13)w=Math.min(1,e*.7)*(1-Math.min(1,Math.max(0,(e-10)/3)));
        const bx0=X(PCX+cx0+Math.cos(a)*rx),bz0=PCZ+Math.sin(a)*rz,j=w>.9?Math.sin(t*9+ph)*.05:0;return[bx0+(FEED.x+Math.cos(i*2.4)*.55*S-bx0)*w+j,bz0+(FEED.z+Math.sin(i*2.4)*.35-bz0)*w+j]},_w=new THREE.Vector3();
      const mueve=t=>{for(let i=0;i<7;i++){const[x0,z0]=at(i,t),[x1,z1]=at(i,t+.05);bk.pon(i,x0,LV+.05,z0,-Math.atan2(z1-z0,x1-x0),t*(FEED.t>0&&t-FEED.t<10?9:4.6)+i*1.7)}bk.listo()};mueve(0);
      lmAnim.push({b:m,ph:0,fn:t=>{if(cam.position.distanceToSquared(_w.set(X(PCX),LV,PCZ).applyMatrix4(h.matrixWorld))<1600)mueve(t)}})}
    yield;const spots=[[PCX-PRX*.93,.4],[PCX-PRX*.55,-PRZ*.88],[PCX+PRX*.9,.9],[PCX+PRX*.5,-PRZ*.9],[PCX-1.2,PRZ*.9],[PCX+1.8,PRZ*.85],[PCX+.2,-PRZ*.94]];
    yield;for(const [sx,sz] of spots)cyl(h,.36,.4,.1,0x8d8b86,X(sx),LV+.06,sz,8);
    yield;const mk=(i)=>{const g=new THREE.Group();g.userData.noMerge=true;const c=i%2?0x6aa84a:0x5a9a3f;
      const bd=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),MT(c));bd.scale.set(.13,.085,.17);bd.position.y=.09;bd.userData.noMerge=true;g.add(bd);
      for(const sd of[-1,1]){const ey=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),MT(0xe6e0a2));ey.position.set(sd*.06,.19,.1);ey.userData.noMerge=true;g.add(ey);
        const lg=new THREE.Mesh(new THREE.SphereGeometry(1,6,4),MT(c-0x101008));lg.scale.set(.05,.04,.11);lg.position.set(sd*.11,.05,-.07);lg.userData.noMerge=true;g.add(lg)}return compacta(g)};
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
   yield;chochin(h,X(sx-.9),LV+2.05,sz+.5,0xd9453a,.8,true);chochin(h,X(sx+.9),LV+2.05,sz+.5,0xd9453a,.8,true);hole(sx,sz,1.25);
   yield;const rx=-6.4,rz=8.0;for(const dx of[-1.2,1.2])cyl(h,.07,.08,2.2,0x6a4a3a,X(rx+dx),LV+1.1,rz,6);bx(h,2.8,.12,.14,0x4a3a32,X(rx),LV+2.15,rz);hipRoof(h,3.2,1.2,.5,LV+2.2,0x4c4a5a,{x:X(rx),z:rz});
   for(let i=0;i<9;i++){const e=bx(h,.26,.32,.03,0xc9a06a,X(rx-1.1+i*.275),LV+1.78-(i%3)*.08,rz);e.rotation.z=(hash(k,i+500)-.5)*.2;bx(h,.01,.3,.01,0x6a4a3a,X(rx-1.1+i*.275),LV+2.0,rz)}
   hole(rx,rz,1.0)}

  /* ---------- al atardecer la sala se enciende ---------- */
  yield;const shj=[];h.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissiveMap===sj)shj.push(o)});
  yield;if(shj.length)lmAnim.push({b:shj[0],ph:0,fn:()=>{const n=Math.max(0,(ST.glowK-.25)/.75);for(const m of shj)m.material.emissiveIntensity=.12+1.15*n}});
  yield;shj.forEach(m=>m.userData.noMerge=true);

  yield;{const M=mats();det.add(new THREE.Mesh(PI.geo(),M.S));yield;h.add(new THREE.Mesh(MA.geo(),M.L))}
  /* ---------- dojo de entrenamiento ---------- */
  yield;const D=yield* dojoTemplo(h,k,S,koi[0]||shj[0],gh);

  /* cada detalle se funde por su lado; landmarks.js lo muestra a menos de r metros */
  const finos=[];for(const [m,xg,z,r] of[[det,23,-1,33],[D.det,-27,0,31]]){yield* fundeLM(m);m.traverse(o=>{if(o.isMesh)o.layers.set(1)});m.visible=false;finos.push({m,xg,z,r})}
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
      {label:{es:'Ir al dojo de entrenamiento',en:'Go to the training dojo',ja:'稽古場へ'},act:'bowl',ref:h,eye:[pg.position.x-S*.35,pg.position.y+pg.userData.mirador[1]*1.1+1.66,pg.position.z+pg.userData.mirador[2]*1.1],look:[pg.position.x+S*6,5.5,42]},
      Object.assign({ref:h,act:'arrow',walk:{rects:D.rects,holes:D.holes,boxes:D.boxes,yf:D.yf}},D.view),
      bellV];
  };
  return{finos,views,plano,steam,furin:furins,garden,shoot:D.shoot,feed:()=>{FEED.t=P.t},feedPt:[X(PCX),LV+.05,PCZ+PRZ-.5]};
}
