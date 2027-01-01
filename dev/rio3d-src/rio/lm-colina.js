/* lm-colina.js — el sendero que sube tras el templo y la cabaña de la colina.
   La casa es la misma de Cabaña 3D: dos aguas de teja oscura con remates dorados, entramado de madera sobre yeso y zócalo de piedra, y una terraza de tablas
   que vuela sobre el acantilado en pilotes arriostrados. Está hecha con las piezas de los demás lugares (acopio.js, casas.js, rocas.js), y se llega hasta su puerta.
   Marco de la casa: x a lo ancho, +z hacia el río, y=0 el piso de la terraza. La colina en sí es terreno (world.js, colinaH). */
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT} from './base.js';
import {SE,colina,colCerca} from './world.js';
import {hash} from './util.js';
import {Batch} from './batch.js';
import {gl,tourou,torii,kanjiTex,fundeLM} from './lm-parts.js';
import {niwaki,chochin,furin,moss} from './lm-deco.js';
import {Acopio,mats,chaf,rect,banco} from './farol.js';
import {cuelga} from './lm-take.js';
import {tejado} from './casas.js';
import {copaLM} from '../follaje.js';
import {roca} from './rocas.js';
import {detalle} from './lm-dojo.js';
const SN=!!SE.snow,TAU=Math.PI*2;
/* la paleta de la casa: la usan esta colina y Cabaña 3D */
export const MAD=0x6a4a38,MADO=0x43302a,TABL=[0x9a7355,0x8a664b,0xa87f5e,0x93704f],PIE=[0xa3a198,0x94938b,0xaeaaa0,0x9a988f],YESO=0xe8d9b8,TEJA=0x4a5262;
const HOJA={Primavera:[0xf5a9c0,0xf8c3d2,0xee94b2],Verano:[0x7db35c,0x94c46c,0x6aa352],'Otoño':[0xd9512c,0xe8743a,0xc93c28],Invierno:[0xe9eff4,0xf6f9fb,0xd9e2ea]}[SE.name]||[0xd9512c,0xe8743a,0xc93c28];
const _a=new THREE.Color(),_b=new THREE.Color(),mez=(a,b,t)=>_a.set(a).lerp(_b.set(b),t).getHex();
const grupo=(g,x,y,z,ry=0)=>{const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;g.add(h);return h};
const W=4,D=2.2,FR=6.05,AL=3.0;   /* medio ancho y medio fondo de la casa, borde de la terraza y alto de muro */

/* casa completa. suelo(x,z): altura del terreno en este marco; E: lado (±1) por donde llega el sendero; d: grupo de detalle que solo se dibuja de cerca */
function* casaColina(h,{suelo,E,k,d}){const L=new Acopio(),S=new Acopio(),F=new Acopio(),O=new Acopio(),Y=new Acopio(),R=(i,j=0)=>hash(k*7+i,j+91),X0=-W-1.35,X1=W+1.35;
  /* cimiento de piedra y basas; la casa pisa roca y la terraza vuela */
  S.prisma(rect(W+.12,D+.12,.05),[[Math.min(suelo(-W,D),suelo(W,D),suelo(0,-D))-.5,1.02],[-.12,1]],0x8f8c86);yield;
  /* pilotes, vigas y riostras en cruz */
  const xs=[-5.05,-1.7,1.7,5.05],pie=(x,z)=>Math.min(suelo(x,z),-.3);
  for(const z of[5.75,3.3])for(const x of xs){const y=pie(x,z);if(y>-.45)continue;S.prisma(rect(.30,.30,.05),[[y-.7,1.15],[y+.16,1],[y+.22,.9]],PIE[1],{x,z});L.prisma(chaf(.27),[[y+.1,1],[-.42,.94]],MAD,{x,z,tapa:0})}
  for(let i=0;i<3;i++){const a=xs[i],b=xs[i+1],z=5.75,ya=Math.max(pie(a,z)+.5,-6.5),yb=Math.max(pie(b,z)+.5,-6.5);if(ya<-1.4||yb<-1.4){L.liston([a,ya,z+.08],[b,-.6,z+.08],.15,.09,[0,0,1],MADO);L.liston([a,-.6,z-.08],[b,yb,z-.08],.15,.09,[0,0,1],MADO)}const m=Math.max(ya,yb)*.5;if(m<-1.6)L.liston([a,m,z],[b,m,z],.16,.14,[0,1,0],MADO)}
  for(const x of xs){const y=pie(x,5.75);if(y<-1.6)L.liston([x,y*.75,5.75],[x,-.55,3.3],.14,.12,[0,1,0],MADO)}yield;
  for(const z of[5.75,3.3])L.liston([X0,-.42,z],[X1,-.42,z],.24,.24,[0,1,0],MADO);for(let i=0;i<=8;i++){const x=X0+.12+i*(X1-X0-.24)/8;L.liston([x,-.2,2.25],[x,-.2,FR],.12,.17,[0,1,0],MADO)}
  L.liston([X0-.03,-.13,FR+.02],[X1+.03,-.13,FR+.02],.09,.24,[0,1,0],MAD);for(const s of[X0,X1])L.liston([s,-.13,s*E>0?-D:2.2],[s,-.13,FR],.09,.24,[0,1,0],MAD);
  /* tablas de la terraza y del corredor lateral por donde se entra */
  const n=46;for(let i=0;i<n;i++){const x=X0+(i+.5)*(X1-X0)/n;L.liston([x,-.03,2.2],[x,-.03,FR+.03+R(i)*.03],(X1-X0)/n-.014,.05,[0,1,0],TABL[(R(i,1)*4)|0],.84+.28*R(i,2))}yield;
  for(let i=0;i<19;i++){const z=-D-.05+(i+.5)*(D*2+.1)/19,a=E*(W+.02),b=E*(W+1.37);L.liston([Math.min(a,b),-.03,z],[Math.max(a,b),-.03,z],.22,.05,[0,1,0],TABL[(R(i,3)*4)|0],.84+.26*R(i,4))}
  for(const z of[-D+.1,0,D-.1])L.liston([E*W,-.17,z],[E*(W+1.34),-.17,z],.12,.2,[0,1,0],MADO);
  /* escalón de piedra al pie del corredor */
  S.prisma(rect(.62,.36,.05),[[-.9,1],[-.30,1],[-.27,.97]],PIE[2],{x:E*(W+.68),z:-D-.42});S.prisma(rect(.74,.34,.06),[[-1.1,1],[-.46,1],[-.42,.97]],PIE[0],{x:E*(W+.68),z:-D-.86});yield;
  /* muros: yeso arriba, zócalo de sillares y entramado */
  const muro=(a,b,q)=>{const m=[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],AL,b[1]],[a[0],AL,a[1]]];Y.cara(q?m.reverse():m,YESO)};
  muro([-W,D-.06],[W,D-.06],0);muro([-W,-D+.06],[W,-D+.06],1);muro([W-.06,D],[W-.06,-D],0);muro([-W+.06,D],[-W+.06,-D],1);
  const zoc=(x,z,ln,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);for(let f=0;f<3;f++){let u=-ln/2;let j=0;while(u<ln/2-.02){const w=Math.min(ln/2-u,.42+R(j*5+f,x*3+z)*.4),r=ln/2-u-w<.25?ln/2-u:w,a=u+.012,b=u+r-.012,y=f*.27,p=(t,yy,e)=>[x+c*t+s*e,yy,z-s*t+c*e];S.cara([p(a,y+.012,.10),p(b,y+.012,.10),p(b,y+.258,.10),p(a,y+.258,.10)],PIE[(R(j+f*9,z*5+x)*4)|0],.86+.2*R(j,f+7));u+=r;j++}
      }S.cara([[-1,0,.075],[1,0,.075],[1,.81,.075],[-1,.81,.075]].map(([t,y,e])=>[x+c*t*ln/2+s*e,y,z-s*t*ln/2+c*e]),0x77746e,.8);S.cara([[-1,.81,.11],[1,.81,.11],[1,.81,-.02],[-1,.81,-.02]].map(([t,y,e])=>[x+c*t*ln/2+s*e,y,z-s*t*ln/2+c*e]),PIE[2],.95)};
  zoc(0,-D,W*2,Math.PI);zoc(-E*W,0,D*2,-E*Math.PI/2);for(const s of[-1,1])zoc(s*3.35,D,1.1,0);yield;
  const post=(x,z,a=.2)=>L.prisma(chaf(a),[[0,1],[AL,1]],MADO,{x,z,tapa:0});
  for(const x of[-W,-2.75,-1.05,1.05,2.75,W])post(x,D,Math.abs(x)===W?.24:.18);for(const x of[-W,-1.33,1.33,W])post(x,-D,Math.abs(x)===W?.24:.18);for(const s of[-1,1])post(s*W,0,.18);
  for(const y of[.9,2.22,AL-.08]){const b=y>2.5?.2:.13;if(y!==.9)L.liston([-W-.05,y,D+.02],[W+.05,y,D+.02],b,.16,[0,0,1],MADO);else for(const s of[-1,1])L.liston([s*2.75,y,D+.03],[s*W,y,D+.03],b,.13,[0,0,1],MADO);L.liston([W+.05,y,-D-.02],[-W-.05,y,-D-.02],b,.16,[0,0,-1],MADO);for(const s of[-1,1])L.liston([s*(W+.02),y,D],[s*(W+.02),y,-D],b,.16,[s,0,0],MADO)}yield;
  /* frente: puerta corredera al centro y shōji encendidos a los lados */
  const luz=(x,y,w,a,z,ry=0,nx=4,ny=4)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,a),new THREE.MeshBasicMaterial({color:0xf0c078}));m.position.set(x,y,z);m.rotation.y=ry;h.add(m);const c=Math.cos(ry),s=Math.sin(ry),p=(u,v,e)=>[x+c*u+s*e,y+v,z-s*u+c*e],nm=[s,0,c];
    for(let i=0;i<=nx;i++){const u=(i/nx-.5)*w,b=i%nx?.028:.075;(i%nx?F:L).liston(p(u,-a/2,.03),p(u,a/2,.03),b,.045,nm,MADO,1,1)}for(let j=0;j<=ny;j++){const v=(j/ny-.5)*a,b=j%ny?.028:.075;(j%ny?F:L).liston(p(-w/2,v,.035),p(w/2,v,.035),b,.045,nm,MADO,1,1)}};
  for(const s of[-1,1])luz(s*1.9,1.13,1.56,2.1,D+.03,0,4,6);
  Y.cara([[-1.0,.02,D-.02],[1.0,.02,D-.02],[1.0,2.18,D-.02],[-1.0,2.18,D-.02]],0x2a1d17);luz(E*.52,1.13,.92,2.1,D+.05,0,3,6);
  luz(-E*W-E*.03,1.55,1.3,1.15,0,-E*Math.PI/2,4,4);luz(E*W+E*.03,1.5,1.5,1.25,.98,E*Math.PI/2,4,4);luz(0,1.55,1.5,1.1,-D-.03,Math.PI,5,4);
  /* cortinilla de la entrada */
  F.liston([-1.02,2.1,D+.17],[1.02,2.1,D+.17],.04,.04,[0,0,1],MAD);for(let i=0;i<4;i++){const a=-.98+i*.495;F.cara([[a,1.46+.03*R(i,8),D+.21],[a+.47,1.46,D+.21],[a+.47,2.1,D+.18],[a,2.1,D+.18]],0x2f4a72,.95+.1*(i%2));F.cara([[a+.47,1.46,D+.205],[a,1.46+.03*R(i,8),D+.205],[a,2.1,D+.175],[a+.47,2.1,D+.175]],0x2f4a72,.7)}yield;
  /* pilares del alero, con basa y ménsula */
  for(const x of[-W-.75,W+.75]){S.prisma(rect(.2,.2,.04),[[0,1.05],[.12,1],[.15,.9]],PIE[0],{x,z:4.15});L.prisma(chaf(.2),[[.13,1],[2.42,.95]],MADO,{x,z:4.15,tapa:0});L.liston([x,2.2,3.65],[x,2.2,4.6],.12,.14,[0,1,0],MADO)}
  L.liston([-W-1.2,2.46,4.15],[W+1.2,2.46,4.15],.2,.2,[0,0,1],MADO);
  /* tejado: a dos aguas; el frente baja más, hasta cubrir media terraza */
  const B=new Batch(),T=tejado(h,B,'kirizuma',W*2+2.3,8.0,2.95,2.42,TEJA,{z:.35,mur:YESO,ov:1.15,lift:.12});
  for(const s of[-1,1]){const x=s*(W+1.12);O.torno([[0,T.y+.60],[.10,T.y+.57],[.155,T.y+.46],[.10,T.y+.35],[.05,T.y+.30],[.07,T.y+.22]].reverse(),0xd9a945,12,x,.35)}yield;
  /* chimenea de piedra detrás, con su sombrerete */
  S.prisma(rect(.42,.36,.05),[[Math.min(suelo(2.4,-D-.4),-.3)-.4,1.18],[1.2,1.08],[T.y+.55,.92]],0x8d8a84,{x:-E*2.5,z:-D-.36});S.prisma(rect(.52,.46,.05),[[T.y+.55,1],[T.y+.68,1],[T.y+.74,.9]],0x77746f,{x:-E*2.5,z:-D-.36});
  /* baranda: abierta por donde llega el sendero */
  const bar=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/1.35)),nm=Math.abs(b[0]-a[0])>.1?[0,0,1]:[1,0,0];for(let i=0;i<=m;i++){const t=i/m,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;L.prisma(chaf(.11),[[-.2,1],[.92,1],[.96,.8]],MAD,{x,z})}
    L.liston([a[0],.86,a[1]],[b[0],.86,b[1]],.09,.07,nm,TABL[1]);L.liston([a[0],.46,a[1]],[b[0],.46,b[1]],.06,.05,nm,MAD)};
  bar([X0+.06,FR-.06],[X1-.06,FR-.06]);bar([-E*(W+1.29),FR-.06],[-E*(W+1.29),D+.1]);bar([E*(W+1.29),FR-.06],[E*(W+1.29),-D+.1]);yield;
  /* vida: tablón con el nombre y leña apilada */
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(.36,.92),MT(0xffffff,{map:kanjiTex('灯','#4a3428','#f1dfb4',96,240)}));m.position.set(-E*1.05,1.62,D+.16);d.add(m);F.liston([-E*1.05,1.12,D+.13],[-E*1.05,2.12,D+.13],.42,.04,[0,0,1],MADO)}
  for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const x=-E*(3.05+i*.18+r*.09),y=.09+r*.155,p=(a,z)=>[x+Math.cos(a)*.085,y+Math.sin(a)*.085,z];for(let q=0;q<7;q++){const a0=q/7*TAU,a1=(q+1)/7*TAU;F.cara([p(a1,D+.62),p(a0,D+.62),p(a0,D+.14),p(a1,D+.14)].reverse(),0x7d5c42,.85+.25*R(i+r*5,q))}F.cara([...Array(7)].map((_,q)=>p(q/7*TAU,D+.62)),0xc9a274,.9+.15*R(i,r))}
  cuelga(h,L,S,O,null);h.add(new THREE.Mesh(Y.geo(),MT(0xffffff,{map:tex('cal'),vertexColors:true})));yield;
  {const b=B.mesh(new THREE.MeshToonMaterial({gradientMap:mats().L.gradientMap,vertexColors:true}));d.add(b)}cuelga(d,F);
  for(const s of[-1,1]){chochin(h,s*(W+.75),1.98,4.42,0xf0d8a0,1.05,false);gl(h,0xffc27a,3.4,s*(W+.75),1.98,4.42,.8)}gl(h,0xffbe72,5.5,0,1.3,D+.9,.65);
  furin(d,E*2.7,2.34,4.3,0x9fd8e6)}

/* peñascos que visten el acantilado y su pie */
function* cantil(g,lugar,pts,k){for(let i=0;i<pts.length;i++){const [e,z,r,dy,sy]=pts[i],[x,y,zz]=lugar(e,z);roca(g,r,[0x8f8a83,0x9a938a,0x857f7a][i%3],x,y+dy,zz,k*3+i*7,{sy,det:r>2.6?4:3,musgo:.55,sx:1+.25*hash(i,k)});yield}}

/* losa irregular de ocho lados, a ras de y */
export const losa=(S,x,z,y,dx,dz,a,b,seed,col,v,al=.16)=>{const n=8,pr=[];for(let i=0;i<n;i++){const t=-(i+.5)/n*TAU,c=Math.cos(t),s=Math.sin(t),q=.86+.26*hash(seed,i+3),e=Math.pow(Math.pow(Math.abs(c),3)+Math.pow(Math.abs(s),3),-1/3)*q,u=c*e*a,w=s*e*b;pr.push([u*dx-w*dz,u*dz+w*dx])}
    let ar=0;pr.forEach((p,i)=>{const q=pr[(i+1)%n];ar+=p[0]*q[1]-q[0]*p[1]});if(ar>0)pr.reverse();S.prisma(pr,[[y-al,1.03],[y-.02,1],[y,.94]],col,{x,z,v})};
/* losa echada sobre la cuesta: se inclina con el suelo (en cuesta, una horizontal sobresale por abajo y se entierra por arriba). suelo(x,z): altura */
export const losaCuesta=(S,suelo,x,z,al,dx,dz,a,b,seed,col,v)=>{const n=S.P.length,e=b*.7,y=suelo(x,z),gx=(suelo(x+e,z)-suelo(x-e,z))/(2*e),gz=(suelo(x,z+e)-suelo(x,z-e))/(2*e);losa(S,x,z,y+al,dx,dz,a,b,seed,col,v,.22);for(let i=n;i<S.P.length;i+=3)S.P[i+1]+=(S.P[i]-x)*gx*.92+(S.P[i+2]-z)*gz*.92};
export function* sendero(g,{k,side,hwv,gy}){const C=colina(k),P=C.P,lx=e=>side*(hwv+e),YP=C.top+.55,at=i=>{const p=P[i],q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=side*(q[0]-o[0]),dz=q[1]-o[1],l=Math.hypot(dx,dz)||1;return{x:lx(p[0]),z:p[1],dx:dx/l,dz:dz/l,s:p[2]}},R=(i,j=0)=>hash(k*11+i,j+17);
  const d=detalle(g),S=new Acopio(),L=new Acopio(),MU=SN?[0xe8eef2,0xf4f8fb]:[0x7a9a50,0x688a44];
  const poli=(...a)=>losa(S,...a);
  /* tramo llano: losas irregulares a ras de hierba, a la distancia de un paso */
  let nx=0,m=0;for(let i=0;i<C.i0;i++){if(P[i][2]<nx)continue;const q=at(i),o=(m%2?1:-1)*.2,x=q.x-q.dz*o,z=q.z+q.dx*o,a=.36+.1*R(m,1),b=.50+.13*R(m,2);poli(x,z,gy(x,z)+.055,q.dx,q.dz,a,b,k+m*3,PIE[(R(m,3)*4)|0],.9+.18*R(m,4));if(R(m,5)>.45){const w=(R(m,6)>.5?1:-1)*(.85+.3*R(m,7)),xx=x-q.dz*w,zz=z+q.dx*w;poli(xx,zz,gy(xx,zz)+.04,q.dx,q.dz,.2+.1*R(m,8),.2+.12*R(m,9),k+m*3+1,PIE[(R(m,10)*4)|0],.88)}nx=P[i][2]+.74;if(++m%8===0)yield}
  /* subida: escalones de piedra con el canto de madera y un pasamanos de cuerda por fuera */
  const ln=C.s1-C.s0,al=C.top-C.y0,ne=Math.round(al/.165),hu=ln/ne;let pi=C.i0;const pt=s=>{while(pi<P.length-2&&P[pi+1][2]<s)pi++;while(pi>0&&P[pi][2]>s)pi--;const a=P[pi],b=P[pi+1],t=(s-a[2])/(b[2]-a[2]||1),q=at(pi);q.x=lx(a[0]+(b[0]-a[0])*t);q.z=a[1]+(b[1]-a[1])*t;return q};
  for(let i=0;i<ne;i++){const s=C.s0+(i+.5)*hu,q=pt(s),y=C.y0+(i+1)*al/ne-.02,an=1.05+.08*R(i,20),n=[-q.dz,q.dx];let u=-an,j=0;while(u<an-.05){const w=Math.min(an-u,.5+.5*R(i*4+j,21)),r=an-u-w<.35?an-u:w,c=u+r/2,hx=hu/2+.05,p=(a,b)=>[q.dx*a+n[0]*(c+b),q.dz*a+n[1]*(c+b)],pr=[p(hx,r/2-.012),p(hx,-r/2+.012),p(-hx+.09,-r/2+.012),p(-hx+.09,r/2-.012)];let ar=0;pr.forEach((a,t)=>{const b=pr[(t+1)%4];ar+=a[0]*b[1]-b[0]*a[1]});if(ar>0)pr.reverse();const mu=Math.max(0,Math.abs(c)-.45)*(.5+R(i*3+j,23))*.8;S.prisma(pr,[[y-.42,1],[y-.02,1],[y,.985]],mez(PIE[(R(i*5+j,22)*4)|0],MU[i%2],Math.min(.6,mu)),{x:q.x,z:q.z,v:.88+.2*R(i+j*7,24)});u+=r;j++}
    const bx=q.x-q.dx*(hu/2-.02),bz=q.z-q.dz*(hu/2-.02);L.liston([bx-n[0]*an,y-.075,bz-n[1]*an],[bx+n[0]*an,y-.075,bz+n[1]*an],.12,.12,[-q.dx,.1,-q.dz],[0x6f5a48,0x7a6450,0x66523f][i%3],.85+.2*R(i,25));if(i%6===5)yield}
  let an0=null;const lado=side>0?-1:1;for(let s=C.s0+.6;s<C.s1-.2;s+=2.1){const q=pt(s),o=1.34*lado,x=q.x-q.dz*o,z=q.z+q.dx*o,y=C.y0+(s-C.s0)/ln*al;L.prisma(chaf(.12),[[y-.6,1.05],[y+.84,1],[y+.89,.8]],MAD,{x,z});if(an0){const c=[(an0[0]+x)/2,(an0[1]+y)/2+.62,(an0[2]+z)/2];for(const [a,b] of[[[an0[0],an0[1]+.76,an0[2]],c],[c,[x,y+.76,z]]])L.liston(a,b,.045,.045,[0,1,0],0xc9b27a)}an0=[x,y,z]}yield;
  /* faroles alternos, torii al empezar y al pie de la subida, banco para descansar */
  for(let s=6,i=0;s<C.s1-3;s+=9.5,i++){const q=pt(s),o=(i%2?1:-1)*(s>C.s0-1?-lado*1.75:1.7),x=q.x-q.dz*(s>C.s0-1?-lado*1.75:o),z=q.z+q.dx*(s>C.s0-1?-lado*1.75:o);tourou(g,gy,x,z,.62)}yield;
  {const q=pt(.2),t=torii(g,q.x-q.dx*1.6,gy(q.x-q.dx*1.6,q.z)-.1,q.z,.62,0xc23f33,{rope:true});t.rotation.y=Math.PI/2;const p=pt(C.s0-1.2),u=torii(g,p.x,gy(p.x,p.z)-.1,p.z,.72,0xc23f33,{});u.rotation.y=Math.atan2(p.dx,p.dz)}yield;
  {const q=pt(C.s0-9),x=q.x-q.dz*2.1,z=q.z+q.dx*2.1,b=banco(g,x,z,Math.atan2(-q.dz,q.dx)+Math.PI);b.position.y=gy(x,z)}
  /* la colina: acantilado de peñascos, musgo y árboles alrededor de la casa */
  const lug=(e,z)=>[lx(e),gy(lx(e),z),z];
  {const V=[];[[10.2,3.3,-2.6,1.05,7,1.25],[12.6,3.7,-1.6,1.1,7,1.2],[14.2,2.9,-.5,1.0,6,1.0],[15.6,3.5,-1.2,.95,8,1.15],[18.6,1.9,-.5,.8,7,1.0]].forEach(([r,t,dy,sy,n,ab],j)=>{for(let i=0;i<n;i++){const a=((i+(j%2)*.5)/(n-.5)*2-1)*ab+(R(i,j+40)-.5)*.12,q=r+(R(i,j+44)-.5)*1.2;V.push([86-Math.cos(a)*q,6+Math.sin(a)*q,t*(.82+.36*R(i,j+48)),dy,sy*(.9+.25*R(i,j+52))])}});yield* cantil(g,lug,V,k)}
  const h=grupo(g,lx(81),YP,6,-side*Math.PI/2),dh=grupo(d,lx(81),YP,6,-side*Math.PI/2);
  yield* casaColina(h,{k,E:-side,d:dh,suelo:(x,z)=>gy(lx(81-z),6+side*x)-YP});
  const arbol=(e,z,sc,seed,H=HOJA)=>{const [x,y,zz]=lug(e,z),t=grupo(g,x,y-.1,zz,seed);t.scale.setScalar(sc);const T=new Acopio();T.prisma(chaf(.34),[[-.4,1.4],[.5,1],[2.0,.8]],0x5b4336);for(let i=0;i<4;i++){const a=i*1.6+seed;T.liston([0,1.6+i*.12,0],[Math.cos(a)*1.0,2.9+.3*hash(seed,i),Math.sin(a)*1.0],.14,.14,[0,1,0],0x5b4336)}t.add(new THREE.Mesh(T.geo(),mats().L));
    copaLM(t,[...Array(5)].map((_,i)=>{const a=i*1.27+seed;return[1.05+hash(seed,i)*.45,Math.cos(a)*.95,3.3+hash(seed,i+9)*.9,Math.sin(a)*.9,.66,H[i%3]]}),{n:520,l:.34,gor:.4,osc:.3,cae:.3,seed})};
  arbol(88.6,13.0,1.25,k+3);yield;arbol(84.6,-3.2,.95,k+8,SN?HOJA:[0x7aa05a,0x8bb068,0x6b9150]);yield;
  {const [x,y,z]=lug(90.8,6.2);tourou(g,gy,x,z,.9);const p=lug(88.2,8.8);niwaki(g,p[0],p[1],p[2],k+4,1.05);const q=lug(91.6,10.2);roca(g,.8,0x9a968e,q[0],q[1]+.1,q[2],k+31,{musgo:.6});moss(g,q[0]+.7,q[1]+.02,q[2]+.5,.5,k)}
  cuelga(d,L,S);yield;yield* fundeLM(d);d.traverse(o=>{if(o.isMesh)o.layers.set(1)});d.visible=false;
  (g.userData.finos||(g.userData.finos=[])).push({m:d,x:lx(72),z:-6,r:74});
  /* lo que necesita walk.js: puntos del sendero, metros, y el piso donde no es terreno */
  const deck=[[77.2,1.35],[76.9,4],[76.9,7]];const pa=P.map(p=>[p[0],p[1]]).concat(deck);
  g.userData.path=pa.map(([e,z])=>[lx(e),z]);g.userData.hill=[lx(81),6];
  g.userData.senda={puerta:[lx(79.0),6+side*.5],
    piso:(x,z)=>{const e=x*side-hwv;if(e<83.3&&e>74.9&&Math.abs(z-6)<5.4)return YP;if(e>=83.3&&e<84.6&&Math.abs(z-1.35)<1)return YP-(e-83.3)/1.3*.55;return null},
    tipo:(x,z)=>{const e=x*side-hwv;if(e<83.3&&e>74.9&&Math.abs(z-6)<5.4)return 2;const [q,i]=colCerca(P,e,z);return i>=C.i0&&i<C.i1&&q<1.2?1:q<.55?1:0},
    /* medio ancho libre en cada punto */
    ancho:i=>i>=P.length?(i>=P.length+1?1.5:.6):P[i][0]<86.3&&i>C.i1?.45:i>=C.i0&&i<C.i1?.95:1.7,
    /* en la terraza: rectángulo libre */
    libre:(x,z)=>{const e=x*side-hwv;return e>75.6&&e<78.3&&Math.abs(z-6)<4.9}}}

/* la misma casa, lejana, sobre un risco de roca (se ve desde la casa de té) */
export function* cabanaRisco(c,k){roca(c,7.4,0x8f8a83,0,1.5,0,k+5,{sy:1.35,det:5,musgo:.8});yield;for(const [a,r,y] of[[.6,3.6,-1],[2.4,3.2,0],[4.0,3.9,-1.4],[5.3,3.0,.4]]){roca(c,r,0x857f7a,Math.cos(a)*6.4,y,Math.sin(a)*6.4,k+a*9,{det:4,musgo:.7});yield}
  const h=grupo(c,0,9.4,-.6),d=new THREE.Group();yield* casaColina(h,{k,E:1,d,suelo:(x,z)=>-1-.42*Math.max(0,z-1.5)*Math.max(0,z-1.5)*.55})}
