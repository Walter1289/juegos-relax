/* lm-puente.js — mejoras del Puente de madera sin mover su silueta: tablero con arco más definido y vetas, vigas y costillas bajo el tablero,
   barandales lacados con balaustres, remates dorados y faroles de madera, estandartes añil con el mon dorado, pabellón ceremonial con ménsulas,
   tejado oscuro con remates, pilas y estribos de piedra con musgo o nieve, leones guardianes, faroles de piedra y rocas en las orillas.
   Estacional: nieve (invierno), pétalos (primavera), hojas (otoño), musgo y verdor (verano). Todo en el marco local g del puente:
   x a lo ancho del río (a lo largo del tablero), z a lo largo del río, y arriba; el agua está en y=0. */
import {pon} from '../escultura.js';
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {lmAnim} from './lm-data.js';
import {bx,cyl,gl,rock,tourou,hipRoof,roofGeo,kanjiTex} from './lm-parts.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
import {Acopio,mats} from './farol.js';
import {chochin,moss} from './lm-deco.js';
const listo=(g,A,m)=>{const q=new THREE.Mesh(A.geo(),m);q.userData.sinPatina=true;g.add(q)};
/* pila de sillería en huso, con tajamares: hiladas de piedras sueltas con junta hundida, verdín a ras de agua y liquen arriba */
function* pila(S,x,y1,seed){const y0=-1.7,H=9,dh=(y1-y0)/H,PF=[[1.02,1.25],[1.02,-1.25],[0,-2.55],[-1.02,-1.25],[-1.02,1.25],[0,2.55]],c=new THREE.Color(),V=new THREE.Color(SUM?0x55753f:0x5c6a45),W=new THREE.Color(0x4c5048);
  S.prisma(PF.map(p=>[p[0]*.95,p[1]*.95]),[[y0,1.2],[y1,.98]],0x55524c,{x,tapa:0});
  for(let j=0;j<H;j++){yield;const a=y0+j*dh,b=a+dh,e=y=>1.24-.24*(y-y0)/(y1-y0),g=.022,z0=e(a),z1=e(b);
    for(let f=0;f<6;f++){const p=PF[f],q=PF[(f+1)%6],n=2,o=j%2?.12:-.12;for(let i=0;i<n;i++){const s=n*31+f*7+i+j*53+seed,t0=i?.5+o:0,t1=i?1:.5+o,k0=t0+(i?g*.6:0),k1=t1-(i?0:g*.6),sal=.012+.035*hash(s,2),m=(t,k,y)=>{const E=e(y)*(1+k);return[x+(p[0]+(q[0]-p[0])*t)*E,y,(p[1]+(q[1]-p[1])*t)*E]};
        c.set([0x9d9a92,0x8f8d87,0xa8a398,0x969288][(hash(s,3)*4)|0]);const mj=Math.max(0,1-Math.max(0,a+.1)/.9);c.lerp(a<-.1?W:V,mj*(.55+.3*hash(s,4)));const col=c.getHex(),v=.9+.2*hash(s,5),d=.035;
        const A=[m(k0+d,sal,a+g+.03),m(k1-d,sal,a+g+.03),m(k1-d,sal,b-g-.03),m(k0+d,sal,b-g-.03)],B=[m(k0,-.01,a+g),m(k1,-.01,a+g),m(k1,-.01,b-g),m(k0,-.01,b-g)];
        S.cara(A,col,v);for(let r=0;r<4;r++){const r2=(r+1)%4;S.cara([A[r2],A[r],B[r],B[r2]],col,v*[.7,.88,1.12,.88][r])}}}}
  const ch=(k)=>PF.map(p=>[p[0]*k,p[1]*k]);S.prisma(ch(1.0),[[y1-.02,1.0],[y1+.06,1.10],[y1+.22,1.12],[y1+.27,1.08]],0x86837b,{x})}
/* hoja caída (arce) o pétalo, con sus puntas dobladas */
const caida=(()=>{const c={};return(sp,col)=>{const id=sp+col;if(c[id])return c[id].clone();const P=sp?[[0,-.5],[.28,-.18],[.34,.18],[.14,.46],[0,.36],[-.14,.46],[-.34,.18],[-.28,-.18]]:(()=>{const o=[];for(let i=0;i<14;i++){const a=i/14*6.283-1.571,r=i===0?.42:i%2?.20:[0,0,.42,0,.60,0,.56,0,.56,0,.60,0,.42][i]||.5;o.push([Math.cos(a)*r,Math.sin(a)*r])}return o})(),A=new Acopio(),z=(p)=>[p[0]*.24,.05*Math.hypot(p[0],p[1])**2+.004,-p[1]*.24];P.forEach((p,i)=>{const q=P[(i+1)%P.length];A.cara([[0,.004,0],z(p),z(q)],col,1);A.cara([[0,.003,0],z(q),z(p)],col,.8)});return(c[id]=A.geo()).clone()}})();

const NM=SE.name,SN=!!SE.snow,SPR=NM==='Primavera',AUT=NM==='Otoño',SUM=NM==='Verano';
const SNOW=0xf4f8fb,GOLD=0xd9a85a,LAC=0x9a2f28,LAC2=0x7e241f,WD=0x5a3d32,WDD=0x3f2b25;
/* estandarte añil con el mon dorado (círculo con tres comas) */
let _mon=null;
function monTex(){if(_mon)return _mon;const c=document.createElement('canvas');c.width=128;c.height=384;const x=c.getContext('2d');
  x.fillStyle='#1d2b5a';x.fillRect(0,0,128,384);x.strokeStyle='#c9a35a';x.lineWidth=5;x.strokeRect(8,8,112,368);
  x.lineWidth=3;x.beginPath();x.arc(64,150,40,0,7);x.stroke();x.fillStyle='#d9b468';
  for(let i=0;i<3;i++){const a=i*2.094-1.57;x.beginPath();x.arc(64+Math.cos(a)*17,150+Math.sin(a)*17,11,0,7);x.fill()}
  x.fillRect(52,236,24,6);x.fillRect(52,258,24,6);x.fillRect(56,280,16,6);
  _mon=new THREE.CanvasTexture(c);_mon.colorSpace=THREE.SRGBColorSpace;return _mon}
const lamp=(g,x,y,z,sc=1)=>{ /* farol de madera: base, caja encendida, tejadillo y remate */
  bx(g,.46*sc,.07*sc,.46*sc,WDD,x,y,z);
  const b=bx(g,.34*sc,.46*sc,.34*sc,0xffd9a0,x,y+.28*sc,z);b.material=new THREE.MeshBasicMaterial({color:0xffd9a0});
  for(const [a,c] of[[1,1],[-1,1],[1,-1],[-1,-1]])bx(g,.05*sc,.5*sc,.05*sc,WDD,x+a*.18*sc,y+.28*sc,z+c*.18*sc);
  const r=new THREE.Mesh(new ConeGeometry(.36*sc,.22*sc,4),MT(WDD));r.rotation.y=Math.PI/4;r.position.set(x,y+.62*sc,z);g.add(r);
  if(SN){const s=new THREE.Mesh(new ConeGeometry(.31*sc,.1*sc,4),MT(SNOW));s.rotation.y=Math.PI/4;s.position.set(x,y+.7*sc,z);g.add(s)}
  cyl(g,.02*sc,.04*sc,.16*sc,GOLD,x,y+.78*sc,z,5);gl(g,0xffc77a,3,x,y+.28*sc,z,.8)};
const finial=(g,x,y,z)=>{ /* giboshi: remate dorado en forma de cebolla */
  pon(g,'giboshi',MT(GOLD),x,y,z);
  cyl(g,.01,.06,.14,GOLD,x,y+.38,z,6)};
const komainu=(g,x,y,z,face,flip)=>{ /* león guardián sentado sobre pedestal */
  const st=0xb7b3aa,h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=face;g.add(h);
  bx(h,.9,.3,1.1,0x8d8b88,0,.15,0);
  const bo=new THREE.Mesh(new SphereGeometry(.42,8,6),MT(st));bo.scale.set(.85,1.1,1.1);bo.position.set(0,.8,-.1);h.add(bo);
  const hd=new THREE.Mesh(new SphereGeometry(.3,8,6),MT(st));hd.position.set(0,1.3,.12);h.add(hd);
  const mn=new THREE.Mesh(new THREE.TorusGeometry(.3,.09,5,9),MT(0xa39f95));mn.position.set(0,1.28,.0);h.add(mn);
  for(const sx of[-1,1]){bx(h,.14,.34,.16,st,sx*.2,.46,.32);bx(h,.1,.18,.1,st,sx*.2,1.55,.04)}
  if(flip){const m=new THREE.Mesh(new SphereGeometry(.12,6,5),MT(0x8f8c84));m.position.set(0,1.2,.38);h.add(m)}
  if(SN){const s=new THREE.Mesh(new SphereGeometry(.28,8,5,0,6.28,0,1.1),MT(SNOW));s.position.set(0,1.4,.1);h.add(s)}};

export function* puente(g,o){const k0=0;
  const {W2,deckY,R,gy,wood,dark}=o,N=36,seg=W2/N,stone=0x9d9c9a;
  const sl=t=>Math.atan(-4*R*t/W2);                      // inclinación del arco en t∈[-1,1]
  const P=i=>{const t=i/N*2-1;return {t,x:t*W2/2,y:deckY(t),a:sl(t)}};
  const shades=[wood,0xa27c62,0xbb9378,0x95705a];
  yield;/* ---- tablero: tabla por tabla, cada una con su tono, su canto y su par de clavos ---- */
  {const L=new Acopio(),M=N*4,F=u=>{const t=u*2-1;return[t*W2/2,deckY(t)+.15]},TN=[0x9c7a60,0x8f6e56,0xa98a6e,0x85664f,0x96755c];
    for(let i=0;i<M;i++){if(i%24===23)yield;const [xa,ya]=F(i/M),[xb,yb]=F((i+1)/M),h=hash(i,k0+3),d=.008+.006*hash(i,5),hz=2.06+hash(i,7)*.03,e=(hash(i,9)-.5)*.010,v=.84+.26*hash(i,11),col=TN[(h*5)|0],A=[xa+d,ya+e],B=[xb-d,yb+e],b=.012,q=(p,y,z)=>[p[0],p[1]+y,z];
      L.cara([q([A[0]+b,A[1]],0,hz),q([B[0]-b,B[1]],0,hz),q([B[0]-b,B[1]],0,-hz),q([A[0]+b,A[1]],0,-hz)],col,v);
      L.cara([q([B[0]-b,B[1]],0,hz),q(B,-b,hz),q(B,-b,-hz),q([B[0]-b,B[1]],0,-hz)],col,v*.8);L.cara([q([A[0]+b,A[1]],0,-hz),q(A,-b,-hz),q(A,-b,hz),q([A[0]+b,A[1]],0,hz)],col,v*1.12);
      for(const s of[-1,1])for(const f of[.3,.7]){const x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f+.002,z=s*1.72;L.cara([[x-.011,y,z+.011],[x+.011,y,z+.011],[x+.011,y,z-.011],[x-.011,y,z-.011]],0x2e2622)}}
    for(let i=0;i<N;i++){const [xa,ya]=F(i/N),[xb,yb]=F((i+1)/N);L.cara([[xa,ya-.03,2.05],[xb,yb-.03,2.05],[xb,yb-.03,-2.05],[xa,ya-.03,-2.05]],0x241b17);L.cara([[xa,ya-.1,-2.05],[xb,yb-.1,-2.05],[xb,yb-.1,2.05],[xa,ya-.1,2.05]],0x86664f,1)}
    listo(g,L,mats().L)}
  for(const z of[-2.12,2.12])for(let i=0;i<N;i++){if(i%6===5)yield;const {x,y,a}=P(i+.5);const e=bx(g,seg/Math.cos(a)+.06,.42,.2,WD,x,y-.04,z);e.rotation.z=a}
  yield;/* ---- bajo el tablero: costillas del arco, tirantes transversales, pendolones y jabalcones ---- */
  for(const z of[-1.55,1.55])for(let i=0;i<N;i++){if(i%6===5)yield;const {x,y,a}=P(i+.5);const rb=bx(g,seg/Math.cos(a)+.08,.55,.36,0x5d4034,x,y-.62,z);rb.rotation.z=a;
    if(i%2===0){bx(g,.2,.42,.28,WD,x,y-.3,z)}}
  for(let i=1;i<N;i+=3){const {x,y,a}=P(i+.5);const c=bx(g,.3,.32,4.7,0x4b3329,x,y-.35,0);c.rotation.z=a;
    for(const z of[-2.4,2.4])cyl(g,.15,.15,.07,GOLD,x,y-.35,z,6).rotation.x=Math.PI/2}
  yield;/* ---- barandales lacados: postes, pasamanos oscuro, travesaños y balaustres ---- */
  for(const z of[-2.02,2.02]){
    for(let i=0;i<N;i++){if(i%6===5)yield;const {x,y,a}=P(i+.5);const L=seg/Math.cos(a)+.06;
      const tr=bx(g,L,.1,.12,LAC,x,y+.5,z);tr.rotation.z=a;const tr2=bx(g,L,.1,.12,LAC,x,y+1.02,z);tr2.rotation.z=a;
      const kp=bx(g,L,.12,.3,WDD,x,y+1.62,z);kp.rotation.z=a;
      if(SN&&hash(i,z>0?3:5)>.18){const sn=bx(g,L*(.55+hash(i,z>0?7:9)*.45),.1,.26,SNOW,x,y+1.73,z);sn.rotation.z=a}
      for(const f of[-.3,0,.3]){bx(g,.055,.98,.055,LAC2,x+f*seg,y+.80+f*seg*Math.tan(a),z);}}
    for(let i=0;i<=N;i+=2){const {x,y}=P(i);bx(g,.2,1.7,.2,LAC,x,y+.9,z);finial(g,x,y+1.755,z);
      if(i%4===0&&Math.abs(x)>3.4)lamp(g,x,y+2.1,z,1)}}
  yield;/* ---- estandartes añil con el mon dorado en mástiles de madera ---- */
  const bm=new THREE.MeshToonMaterial({map:monTex(),side:THREE.DoubleSide});
  for(const [ti,z] of[[.42,-2.0],[.42,2.0],[-.42,-2.0],[-.42,2.0],[.72,-2.0],[.72,2.0],[-.72,-2.0],[-.72,2.0]]){
    const i=Math.max(1,Math.min(N-1,Math.round((ti+1)/2*N)+(z>0?1:0))),{x,y}=P(i),mx=x+seg*.9;
    cyl(g,.06,.08,4.6,WDD,mx,y+2.3,z,6);bx(g,1.0,.08,.08,WDD,mx+.5,y+4.45,z);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(.78,2.3),bm);f.userData.noMerge=true;f.position.set(mx+.5,y+3.25,z);g.add(f);
    const ph=hash(i,z>0?11:13)*6;lmAnim.push({b:f,ph,fn:t=>{f.rotation.y=Math.sin(t*.9+ph)*.14;f.rotation.x=Math.sin(t*.7+ph*1.3)*.04}})}
  yield;/* ---- pabellón ceremonial: pilares, ménsulas, vigas, techo oscuro con aleros, plaqueta y faroles colgantes ---- */
  const py=deckY(0);
  for(const [x,z] of[[-2.6,-1.8],[2.6,-1.8],[-2.6,1.8],[2.6,1.8]]){
    bx(g,.62,.34,.62,0x7d7b7a,x,py+.17,z,{map:tex('stone')});cyl(g,.22,.25,4.2,LAC,x,py+2.4,z,10);cyl(g,.27,.27,.1,GOLD,x,py+.52,z,10);
    bx(g,.7,.22,.7,WDD,x,py+4.3,z);
    for(const k of[0,1,2]){const w=.8+k*.35;bx(g,w,.14,.5,WD,x,py+4.4+k*.11,z)}}
  for(const z of[-1.8,1.8]){bx(g,5.9,.28,.3,LAC2,0,py+3.55,z);bx(g,5.9,.22,.26,WD,0,py+4.12,z);bx(g,6.6,.3,.34,GOLD,0,py+4.35,z)}
  for(const x of[-2.6,2.6]){bx(g,.3,.28,3.9,LAC2,x,py+3.55,0);bx(g,.34,.3,4.1,GOLD,x,py+4.35,0)}
  bx(g,5.4,.12,3.4,0x3a2c28,0,py+4.3,0);                      // cielo del techo
  for(let i=-2;i<=2;i++)bx(g,.18,.2,3.5,WDD,i*1.1,py+4.18,0); // vigas vistas
  hipRoof(g,10,7.4,2.5,py+4.45,0x4a3e47,{lift:.95,ridgeCol:0x2d2a30});
  if(SN){const sm=new THREE.Mesh(roofGeo(10,7.4,2.5,{lift:.95}),MT(SNOW,{side:THREE.DoubleSide}));sm.position.y=py+4.5;sm.scale.set(.97,.99,.97);g.add(sm)}
  cyl(g,.05,.14,1.1,GOLD,0,py+7.15,0,6);const kn=new THREE.Mesh(new SphereGeometry(.17,8,6),MT(GOLD));kn.position.set(0,py+7.15,0);g.add(kn);
  bx(g,1.5,.65,.07,0x2a211d,0,py+3,-1.95);bx(g,1.5,.65,.07,0x2a211d,0,py+3,1.95);
  for(const zz of[-1.99,1.99]){const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.25,.5),new THREE.MeshBasicMaterial({map:kanjiTex('橋','#2a211d','#d9b468',128,128)}));pl.position.set(0,py+3,zz);pl.scale.x=1.2;if(zz<0)pl.rotation.y=Math.PI;g.add(pl)}
  for(const [x,z] of[[-2.6,-1.8],[2.6,-1.8],[-2.6,1.8],[2.6,1.8]]){
    cyl(g,.012,.012,.35,WDD,x*.82,py+3.95,z*.9,4);
    chochin(g,x*.82,py+3.45,z*.9,0xffb884,.95,false);gl(g,0xffa860,4,x*.82,py+3.55,z*.9,.85)}
  yield;/* ---- pilas con tajamar: sillares con hiladas, cubierta, musgo en la línea de agua y anillos de agua ---- */
  for(const [pi,t] of[-.28,.28].entries()){yield;const x=t*W2,y1=deckY(t)-.62;
{const S=new Acopio();yield* pila(S,x,y1,pi*17);listo(g,S,mats().S)}
    if(SN){const s=cyl(g,1.1,1.1,.14,SNOW,x,y1+.3,0,6);s.scale.z=2.1}
    else for(let i=0;i<9;i++){const a=hash(i,pi+90)*6.283,z=Math.sin(a)*2.5,w=1.25*(1-Math.max(0,Math.abs(z)-1.5)/1.55);moss(g,x+Math.sign(Math.cos(a))*w*1.06,.02+hash(i,pi+93)*.25,z*1.1,.16+hash(i,pi+94)*.2,i+pi*9,SUM?0x5f8a45:0x66793f)}
    for(const k of[0,1]){const rg=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));
      rg.rotation.x=-Math.PI/2;rg.position.set(x,.05,0);rg.userData.noMerge=true;g.add(rg);
      lmAnim.push({b:rg,ph:k*.5+pi,fn:t=>{const u=((t*.22+k*.5+pi*.3)%1);rg.scale.set(1.4+u*1.1,2.8+u*2.2,1);rg.material.opacity=.26*(1-u)*(1-u)}})}}
  yield;/* ---- estribos de piedra: sillería, escalones, nieve/musgo, leones guardianes y faroles de piedra ---- */
  for(const sd of[-1,1]){yield;const px=sd*(W2/2+.6);
    bx(g,3.4,5.5,5,stone,px,.3,0,{map:tex('stone')});bx(g,3.7,.32,5.3,0x7d7b7a,px,3.2,0);
    for(const hh of[1.0,2.1])bx(g,3.5,.12,5.1,0x8d8b88,px,hh,0);
    for(let k=0;k<3;k++)bx(g,1.2,.3,4.2,stone,sd*(W2/2+2.6+k*1.1),2.2-k*.8,0,{map:tex('stone')});
    if(SN){bx(g,3.5,.14,5.1,SNOW,px,3.42,0);for(let k=0;k<3;k++)bx(g,1.15,.07,4.1,SNOW,sd*(W2/2+2.6+k*1.1),2.38-k*.8,0)}
    komainu(g,px,3.36,2.0,sd>0?-1.9:1.9,false);komainu(g,px,3.36,-2.0,sd>0?-1.25:1.25,true);
    tourou(g,gy,sd*(W2/2+3.4),3.8,1.15);tourou(g,gy,sd*(W2/2+3.4),-3.8,1.15)}
  yield;/* ---- orillas: rocas con musgo o nieve en primer plano ---- */
  for(const sd of[-1,1])for(let k=0;k<7;k++){
    yield;const zz=(k%2?1:-1)*(4.8+hash(k,sd+20)*5.5),xx=sd*(W2/2+1+hash(k,sd+30)*4.2),r=.55+hash(k,sd+40)*.9,y=gy(xx,zz);
    rock(g,r,0x8b8d90,xx,y+r*.15,zz,k+sd*7,.7);
    if(SN)rock(g,r*.78,SNOW,xx,y+r*.52,zz,k+sd*7,.35);
    else if(hash(k,sd+50)>.35)rock(g,r*.8,SUM?0x5f9a4a:0x6f8f4e,xx,y+r*.48,zz,k+sd*7,.3)}
  yield;/* ---- capa estacional sobre el tablero: pétalos, hojas o nieve a los lados ---- */
  const sc=SPR?[0xf3b9c9,0xf7c6d6,0xeea5bf]:AUT?[0xd9573a,0xe8803a,0xf0b43a,0xb8532f]:null;
  if(sc){for(let i=0;i<46;i++){if(i%8===7)yield;const u=hash(i,70)*2-1,{x,y,a}=P((u*.5+.5)*N);const zz=(hash(i,71)>.5?1:-1)*(1.0+hash(i,72)*.95);
      const p=new THREE.Mesh(caida(SPR?1:0,sc[i%sc.length]),mats().T);p.userData.sinPatina=true;p.rotation.set((hash(i,73)-.5)*.2,hash(i,74)*6.28,a);p.scale.setScalar(SPR?.42:.62+hash(i,75)*.3);p.position.set(x,y+.155,zz);g.add(p)}}
  if(SN)for(let i=0;i<22;i++){if(i%8===7)yield;const u=hash(i,80)*2-1,{x,y,a}=P((u*.5+.5)*N);const zz=(hash(i,81)>.5?1:-1)*(1.7+hash(i,82)*.3);const s=bx(g,.5+hash(i,83)*.6,.05,.28,SNOW,x,y+.17,zz);s.rotation.z=a}
}
