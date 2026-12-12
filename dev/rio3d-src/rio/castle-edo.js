/* castle-edo.js — detalles de la era Edo para el castillo: guardias samurái en la puerta, kura con muro namako, establo con caballos,
   pozo y santuario de zorro (inari) en el patio de la meseta. Se suma a los Batch del castillo (casi sin llamadas de dibujo). */
import {CAS} from './world.js';
import {gl} from './lm-parts.js';
import {tint} from './batch.js';
import {C,seg,gableRoof} from './castle.js';
const PH=CAS.PH;
/* samurái de guardia: hakama, haori, sombrero jingasa, lanza (yari) y dos espadas */
function samurai(X,x,y,z,ry,col){const{S,rnd}=X;
  S.at(x,y,z,ry,b=>{b.cyl(.3,.24,.95,7,0x2a2c33,0,0,0).cyl(.34,.3,.62,7,col,0,.92,0).ball(.16,0xe8c09a,0,1.66,0,1,1.1,1,0).cyl(.46,.05,.26,8,0x2a2c33,0,1.74,0);
    b.cyl(.025,.025,2.7,4,C.woodD,.42,0,.15).cyl(.05,0,.4,4,0xd8d8d8,.42,2.7,.15);b.box(.07,.07,.9,0x222222,-.3,1.0,.2)})}
/* muro namako: zócalo negro con rejilla blanca en diagonal (se aproxima con juntas en retícula) */
function namako(X,x,z,w,d,y){const{S}=X,h=1.7;S.box(w+.14,h,d+.14,0x23252b,x,y+h/2,z,false);
  for(let i=0;i<=Math.round(w/1.2);i++){const px=x-w/2+i*1.2;for(const sz of[-1,1])S.box(.1,h,.05,0xefece4,px,y+h/2,z+sz*(d/2+.09),false)}
  for(let j=1;j<4;j++)for(const sz of[-1,1])S.box(w+.15,.08,.05,0xefece4,x,y+j*h/4,z+sz*(d/2+.09),false)}
/* caballo de pie: cuerpo, cuello, cabeza, patas y cola */
function caballo(X,x,y,z,ry,col){X.S.at(x,y,z,ry,b=>{b.box(.55,.62,1.5,col,0,1.05,0).box(.28,.72,.34,col,0,1.45,.78).box(.28,.3,.62,col,0,1.85,1.02).box(.12,.5,.12,0x2a2c33,0,1.98,.58).ball(.19,0x2a2c33,0,2.0,1.3,1,.9,1.3,0);
    for(const sx of[-.2,.2])for(const sz of[-.55,.55])b.box(.14,.82,.14,tint(col,.82),sx,.4,sz);b.box(.1,.8,.1,0x2a2c33,0,1.1,-.9)})}
export function* castleEdo(X){const{P:Pl,S,E,CL,rnd}=X;
  /* guardias en la puerta principal (sobre la losa de piedra, a los lados del puente) y centinelas en el muro */
  const gz=CAS.ZF+.3,gy0=PH+.26;
  for(const sx of[-1,1]){samurai(X,-10+sx*4.7,gy0,gz,0,0x3a4a7a);samurai(X,-10+sx*5.9,gy0,gz-.1,.2*sx,0x5a2f3a)}
  /* zócalos namako en los depósitos */
  for(const [kx,kz] of[[-44,-30],[44,-34],[-46,14]])namako(X,kx,kz,16,8,PH);
  yield;
  /* establo (umaya): techo a dos aguas, comedero y dos caballos */
  {const ex=26,ez=24,ey=PH+.05;Pl.box(10,3.0,5,C.plaster,ex,ey+1.5,ez,false);S.box(10.2,.5,5.2,C.woodD,ex,ey+.25,ez,false);
    for(let i=-2;i<=2;i++)S.box(.2,3.0,.22,C.woodD,ex+i*2.1,ey+1.5,ez+2.55,false);S.box(10.2,.25,.22,C.woodD,ex,ey+2.9,ez+2.55,false);
    S.box(8.6,2.2,.12,0x1c1612,ex,ey+1.3,ez+2.46,false);gableRoof(Pl,ex,ey+3.0,ez,11.5,6.8,2.1);
    S.box(8,.5,.5,C.woodM,ex,ey+.5,ez+3.1,false);S.box(.1,.85,.1,C.woodD,ex-3.6,ey+.4,ez+3.1);S.box(.1,.85,.1,C.woodD,ex+3.6,ey+.4,ez+3.1);
    caballo(X,ex-2,ey,ez+3.9,Math.PI*.5,0x7a4a2e);caballo(X,ex+2.2,ey,ez+3.9,-Math.PI*.5,0xd9c9a8);
    S.box(.14,1,.14,C.woodD,ex+4,ey+.5,ez+3.8);S.box(1.4,.08,.08,C.woodD,ex+4.4,ey+.95,ez+3.8)}
  yield;
  /* pozo de piedra con polea y cubo */
  {const wx=-30,wz=26,wy=PH+.05;S.cyl(1.1,1.2,.9,10,C.stone,wx,wy,wz,true);S.cyl(.8,.8,.04,10,0x1a2430,wx,wy+.9,wz);
    for(const sx of[-1,1])S.box(.14,2.4,.14,C.woodD,wx+sx*1.1,wy+1.2,wz);S.box(2.5,.16,.16,C.woodD,wx,wy+2.35,wz);hilo2(S,[wx,wy+2.3,wz],[wx,wy+1.0,wz]);S.cyl(.2,.17,.3,6,C.woodM,wx,wy+.9,wz)}
  /* santuario de zorro inari al borde del patio: hokora con torii pequeño, zorros de piedra y faroles */
  {const hx=-46,hz=30,hy=PH+.05;S.box(3.4,.4,3.0,C.stone,hx,hy+.2,hz,false);S.box(1.8,1.5,1.4,C.woodM,hx,hy+1.15,hz-.3,false);S.box(.2,.4,1.4,0x1c1612,hx,hy+.95,hz+.42,false);
    gableRoof(Pl,hx,hy+1.9,hz-.3,2.8,2.4,.9);for(const sx of[-1,1]){S.cyl(.12,.14,2.2,6,C.red,hx+sx*1.15,hy,hz+3.2);S.box(.3,.5,.3,0xefece4,hx+sx*1.6,hy+.5,hz+1.3);S.ball(.18,0xefece4,hx+sx*1.6,hy+.9,hz+1.3,1,1.1,1,0);S.cone&&0}
    S.box(3.3,.2,.2,C.red,hx,hy+2.15,hz+3.2,false);S.box(3.0,.16,.18,C.black,hx,hy+1.9,hz+3.2,false);E.cyl(.26,.2,.5,6,0xffd9a0,hx,hy+.65,hz+.9);gl(X.h,0xffb36a,3,hx,hy+.9,hz+.9,.8)}
  yield}
const hilo2=(S,a,b)=>seg(S,a,b,.03,0x2a2c33);
