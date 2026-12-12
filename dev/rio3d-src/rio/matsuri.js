/* matsuri.js — capa decorativa de la festividad del día, sobre el festival base del castillo. Sin comercio ni objetos modernos:
   papel, bambú, paja, linternas de papel, esteras de junco, madera. Una sola festividad por vez (ver fiesta-id.js). */
import {CAS} from './world.js';
import {gl} from './lm-parts.js';
import {tint} from './batch.js';
import {C,seg} from './castle.js';
const KIM=[0xc2453a,0x3d5f9a,0xe8c15a,0x4f8f6a,0xd98aa6,0xf0f0e6,0x2f3a5a],SKIN=[0xf0cfae,0xe8c09a,0xf3d6bb];
const gy=(X,x,z)=>Math.max(X.fr.ground(x,z),.4);
/* persona (de pie o sentada) */
function gente(X,x,z,ry,col,sit){const{S,rnd}=X,y=gy(X,x,z);
  S.at(x,y,z,ry,b=>{if(sit){b.cyl(.42,.32,.7,7,col,0,0,0).ball(.17,SKIN[(rnd()*3)|0],0,.92,0,1,1.1,1,0).ball(.185,C.black,0,.98,-.03,1,.8,1,0)}
    else{b.cyl(.37,.2,1.28,7,col,0,0,0).cyl(.28,.27,.16,7,tint(C.woodD,1.2),0,.62,0).ball(.17,SKIN[(rnd()*3)|0],0,1.42,0,1,1.1,1,0).ball(.185,C.black,0,1.48,-.03,1,.8,1,0)}})}
const farol=(X,x,y,z,col,r=.3)=>{X.E.cyl(r,r*.8,r*2.3,6,col,x,y,z);X.S.cyl(r*1.05,0,.12,6,C.black,x,y+r*2.3,z);X.S.cyl(r*1.05,0,.12,6,C.black,x,y-.1,z)};
const hilo=(X,a,b)=>seg(X.S,a,b,.04,C.woodD);
const BAMBU=0x6f9a4a;
/* la orilla del castillo es una franja angosta (z≈62–66) entre el foso y el río: estos son los huecos libres entre puestos, embarcadero y tambores */
const SL=[-68,-30,-18,-2,10,22,34,46,58,70],ZB=64.4;
/* ---- hanami: esteras bajo los cerezos, faroles rosados, sake y dango ---- */
function* hanami(X){const{S,E,CL,rnd}=X;
  for(let i=0;i<10;i++){const x=SL[i],z=ZB+1.2,y=gy(X,x,z),c=[0xb5382c,0x3d5f9a,0xe9d9b8][i%3];
    S.box(3.6,.07,2.2,c,x,y+.04,z,false);S.box(3.6,.075,.2,0xe9d9b8,x,y+.045,z-1,false);S.box(.5,.2,.5,0x3a2a24,x+.6,y+.15,z,false);S.cyl(.1,.07,.4,6,0xefe6cf,x-.3,y+.07,z+.2);
    for(let j=0;j<3;j++)S.ball(.11,[0xf3b7c9,0xf6f1e3,0xa6cf8a][j],x-.2+j*.3,y+.4,z-.3,1,1,1,0);
    gente(X,x-1.1,z+.2,.6,KIM[(rnd()*7)|0],true);gente(X,x+1.0,z-.1,-.8,KIM[(rnd()*7)|0],true);yield}
  for(let i=0;i<10;i++){const x=SL[i]+2.3,z=ZB-.2,y=gy(X,x,z);S.cyl(.07,.09,4.2,5,C.woodD,x,y,z);
    for(let j=0;j<3;j++){const a=j*2.1+i;hilo(X,[x,y+3.9,z],[x+Math.cos(a)*1.1,y+3.2,z+Math.sin(a)*1.1]);farol(X,x+Math.cos(a)*1.1,y+2.55,z+Math.sin(a)*1.1,0xf4a9c0,.3)}
    gl(X.h,0xffb8cc,3.2,x,y+2.9,z,.8)}
  /* pétalos caídos sobre el suelo */
  for(let i=0;i<70;i++){const x=-80+rnd()*160,z=62+rnd()*4.5,y=gy(X,x,z);if(x>-57&&x<-43)continue;S.box(.2,.02,.14,rnd()<.5?C.pink:C.pink3,x,y+.03,z,false)}}
/* ---- tanabata: ramas de bambú con tiras de deseos (tanzaku) ---- */
function* tanabata(X){const{S,CL,E,rnd}=X;const cols=[0xe9577a,0xf0c850,0x6fb3e0,0xf6f1e3,0x6fbf7a];
  for(let i=0;i<10;i++){const x=SL[i]+1.6,z=ZB+.6,y=gy(X,x,z),H=7+rnd()*1.2;
    S.cyl(.07,.1,H,5,BAMBU,x,y,z);
    for(let r=0;r<6;r++){const yy=y+H*.45+r*H*.1,a=r*1.7,L=1.3+rnd()*.6;seg(S,[x,yy,z],[x+Math.cos(a)*L,yy+.5,z+Math.sin(a)*L],.04,BAMBU)}
    for(let t=0;t<13;t++){const a=t*2.4+i,yy=y+H*.45+(t%6)*H*.1+.55,L=1.3*(.5+.5*((t%3)/2)),px=x+Math.cos(a)*L,pz=z+Math.sin(a)*L,c=cols[(t+i)%5];
      CL.quad([px-.1,yy,pz],[px+.1,yy,pz],[px+.1,yy-1.1-rnd()*.5,pz],[px-.1,yy-1.1,pz],c)}
    /* adorno de papel (kusudama) y serpentinas */
    E.cyl(.32,.3,.5,8,cols[i%5],x+.4,y+H-.9,z);for(let s=0;s<4;s++)CL.quad([x+.3+s*.1,y+H-1.2,z],[x+.38+s*.1,y+H-1.2,z],[x+.38+s*.1,y+H-3.2,z],[x+.3+s*.1,y+H-3.2,z],cols[(s+i)%5]);
    if(i%2===0)gl(X.h,0xbfd8ff,3,x,y+H-1,z,.6);yield}}
/* ---- obon: yagura de bon-odori con linternas en abanico y ronda de bailarines ---- */
function* obon(X){const{S,CL,E,rnd}=X;const cx=22,cz=ZB+.4,y=gy(X,cx,cz),W=1.9,H=2.3;
  for(const sx of[-1,1])for(const sz of[-1,1])S.cyl(.14,.17,H+.4,6,C.woodD,cx+sx*W,y,cz+sz*W);
  S.box(W*2+.9,.28,W*2+.9,C.woodM,cx,y+H,cz,false);S.box(W*2+1.3,.12,W*2+1.3,C.woodD,cx,y+H+.2,cz,false);
  for(const sx of[-1,1]){S.box(.1,.12,W*2+.9,C.red,cx+sx*(W+.4),y+H+1.0,cz,false);S.box(W*2+.9,.12,.1,C.red,cx,y+H+1.0,cz+sx*(W+.4),false)}
  for(let i=0;i<8;i++){CL.quad([cx-W+i*W*.25,y+H-.1,cz+W+.35],[cx-W+(i+1)*W*.25,y+H-.1,cz+W+.35],[cx-W+(i+1)*W*.25,y+.4,cz+W+.35],[cx-W+i*W*.25,y+.4,cz+W+.35],i%2?0xf6f1e3:C.red)}
  S.cyl(.12,.16,5.2,6,C.woodD,cx,y+H,cz);E.cyl(.45,.38,.9,8,C.red,cx,y+H+5.4,cz);S.cyl(.2,.17,.9,10,0x7a4a2e,cx+.5,y+H+.55,cz,true);
  /* linternas en abanico desde el mástil hasta 8 postes del círculo */
  for(const px of[-2,46]){const pz=ZB-.4,py=gy(X,px,pz);S.cyl(.07,.09,4.4,5,C.woodD,px,py,pz);
    const A=[cx,y+H+5.2,cz],B=[px,py+4.3,pz];seg(S,A,B,.035,C.woodD);for(let j=1;j<7;j++){const t=j/7,qx=A[0]+(B[0]-A[0])*t,qy=A[1]+(B[1]-A[1])*t-Math.sin(Math.PI*t)*.5,qz=A[2]+(B[2]-A[2])*t;farol(X,qx,qy-.5,qz,j%2?C.red:C.cream,.27)}
    gl(X.h,0xffb36a,3.4,px,py+3.3,pz,.8);yield}
  /* ronda de bailarines en yukata blanco y azul */
  for(let i=0;i<7;i++)gente(X,cx-4.5+i*1.5,ZB+2.5,Math.PI+((i%2)?.3:-.3),[0xf0f0e6,0x3d5f9a,0xf0f0e6,0xd98aa6][i%4],false)}
/* ---- tsukimi: susuki, dango sobre sanpō, estrado para mirar la luna ---- */
function* tsukimi(X){const{S,E,CL,rnd}=X;
  for(let i=0;i<30;i++){let x=-80+rnd()*160;if(x>-57&&x<-43)x+=16;const z=62.2+rnd()*3.6,y=gy(X,x,z),n=5+((rnd()*4)|0);
    for(let j=0;j<n;j++){const a=rnd()*6.283,L=1.5+rnd()*.9,tx=x+Math.cos(a)*.5,tz=z+Math.sin(a)*.5;seg(S,[x,y,z],[tx,y+L,tz],.025,0xb9a56a);S.cyl(.05,0,.55,4,0xe9dcb0,tx,y+L-.1,tz)}
    if(i%3===0)yield}
  for(let i=0;i<3;i++){const x=[-30,10,46][i],z=ZB+.8,y=gy(X,x,z);
    S.box(3.6,.28,2.0,C.woodM,x,y+.55,z,false);for(const sx of[-1,1])for(const sz of[-1,1])S.cyl(.1,.12,.6,5,C.woodD,x+sx*1.6,y,z+sz*.8);
    CL.quad([x-1.2,y+.7,z+1.1],[x+1.2,y+.7,z+1.1],[x+1.2,y+.1,z+1.2],[x-1.2,y+.1,z+1.2],C.red);
    S.box(.9,.1,.9,0xcdb487,x,y+.75,z,false);S.box(.7,.25,.7,0xcdb487,x,y+.92,z,false);
    for(let r=0;r<3;r++)for(let c=0;c<3-r;c++)for(let d=0;d<3-r;d++)S.ball(.13,0xf6f1e3,x-.2*(2-r)+c*.4-.2+.2,y+1.15+r*.22,z-.2*(2-r)+d*.4-.2+.2,1,.9,1,0);
    S.cyl(.12,.1,.35,6,0x8a6a4a,x+1.3,y+.84,z-.3);for(let j=0;j<5;j++)seg(S,[x+1.3,y+1.15,z-.3],[x+1.3+(j-2)*.25,y+2.2,z-.3+(j%2?.15:-.15)],.02,0xb9a56a);
    gente(X,x-1.4,z+1.7,Math.PI,KIM[(i*3)%7],true);gente(X,x+1.4,z+1.7,Math.PI,KIM[(i*3+1)%7],true);
    farol(X,x-2.1,y+1.9,z-.6,0xf7e2a0,.28);S.cyl(.05,.06,1.7,5,C.woodD,x-2.1,y+.55,z-.6);gl(X.h,0xfff0b8,3,x-2.1,y+2.1,z-.6,.7);yield}}
/* ---- momiji: sombrillas rojas (nodate-gasa) con bancos y té, para mirar las hojas ---- */
function* momiji(X){const{S,E,CL,rnd}=X;
  for(let i=0;i<10;i++){const x=SL[i]-.8,z=ZB+.4,y=gy(X,x,z);
    S.cyl(.05,.06,2.8,5,C.woodD,x+1.3,y,z);CL.tri([x+1.3,y+3.1,z],[x-.9,y+2.2,z+1.7],[x-.9,y+2.2,z-1.7],C.red);CL.tri([x+1.3,y+3.1,z],[x+3.5,y+2.2,z+1.7],[x+3.5,y+2.2,z-1.7],0xa8312a);
    CL.quad([x-.9,y+2.2,z+1.7],[x+3.5,y+2.2,z+1.7],[x+1.3,y+3.1,z],[x+1.3,y+3.1,z],0xb5382c);
    S.box(2.6,.12,.8,C.woodM,x+1.3,y+.55,z+.6,false);S.box(.12,.55,.12,C.woodD,x+.3,y+.27,z+.6);S.box(.12,.55,.12,C.woodD,x+2.3,y+.27,z+.6);
    CL.quad([x+.5,y+.62,z+.4],[x+2.1,y+.62,z+.4],[x+2.1,y+.62,z+.8],[x+.5,y+.62,z+.8],0xc2453a);S.cyl(.12,.1,.2,6,0xe9d9b8,x+1.2,y+.67,z+.6);
    gente(X,x+.7,z+.6,Math.PI,KIM[(rnd()*7)|0],true);gente(X,x+1.9,z+.6,Math.PI,KIM[(rnd()*7)|0],true);
    for(let k=0;k<12;k++)S.box(.18,.02,.14,[0xc8402a,0xe08a2a,0xb5382c][k%3],x+(rnd()-.3)*4,y+.03,z+(rnd()-.5)*3.4,false);
    if(i%2)farol(X,x+1.3,y+3.4,z,0xe08a2a,.25);yield}}
/* ---- shogatsu: kadomatsu junto a la puerta, shimenawa, kagami mochi, faroles blancos y rojos ---- */
function* shogatsu(X){const{S,CL,E,rnd}=X;const GX=-10,y=CAS.PH+.25,z=CAS.ZF+.3+.2;
  const kado=(x,zz)=>{const yy=Math.max(y,gy(X,x,zz));[[1.7,.3],[1.3,.27],[.95,.24]].forEach(([h,r],i)=>{const dx=(i-1)*.5;S.cyl(r,r*.85,h,8,BAMBU,x+dx,yy+.3,zz);S.cyl(r*.8,0,.3,8,0xd9d0a8,x+dx,yy+.3+h,zz)});
    S.cyl(.62,.7,.5,9,0xcdb487,x,yy,zz,true);S.cyl(.66,.66,.08,9,C.red,x,yy+.28,zz);for(let k=0;k<8;k++){const a=k/8*6.283;S.cyl(.04,0,.8,4,0x3f6f3a,x+Math.cos(a)*.5,yy+.75,zz+Math.sin(a)*.5)}};
  for(const sx of[-1,1])kado(GX+sx*6.4,z+.4);
  for(const sx of[-1,1])kado(GX+sx*10,z+.4);
  /* shimenawa con shide sobre el paso del puente */
  const hy=y+6.1,a=[GX-4.8,hy,z+1.3],b=[GX+4.8,hy,z+1.3];for(let i=0;i<14;i++){const t0=i/14,t1=(i+1)/14,sag=x=>-.7*Math.sin(Math.PI*x);seg(S,[a[0]+(b[0]-a[0])*t0,hy+sag(t0),z+1.3],[a[0]+(b[0]-a[0])*t1,hy+sag(t1),z+1.3],.16,0xcdb487)}
  for(let i=1;i<14;i+=2){const t=i/14,px=a[0]+(b[0]-a[0])*t,py=hy-.7*Math.sin(Math.PI*t);CL.quad([px-.12,py-.1,z+1.3],[px+.12,py-.1,z+1.3],[px+.12,py-.9,z+1.3],[px-.12,py-.9,z+1.3],0xf6f1e3)}
  /* kagami mochi sobre mesa baja a la entrada */
  S.box(1.6,.8,1.0,C.woodM,GX+8.2,y+.4,z+2.4,false);S.cyl(.5,.5,.2,10,0xf6f1e3,GX+8.2,y+.8,z+2.4,true);S.cyl(.34,.34,.18,10,0xf6f1e3,GX+8.2,y+1.0,z+2.4,true);S.ball(.2,0xf0933a,GX+8.2,y+1.3,z+2.4,1,.8,1,0);
  /* faroles de papel blanco y rojo a lo largo del muro */
  for(let i=0;i<10;i++){const x=SL[i]+1.2,yy=gy(X,x,ZB-.2);S.cyl(.06,.07,3.2,5,C.woodD,x,yy,ZB-.2);farol(X,x,yy+3.3,ZB-.2,i%2?C.red:C.cream,.3);if(i%2===0)gl(X.h,0xffd0a0,3,x,yy+3.6,ZB-.2,.75);if(i%3===0){const kx=x+.6,kz=ZB+1.1;[[1.5,.26],[1.15,.23],[.85,.2]].forEach(([h,r],j)=>{S.cyl(r,r*.85,h,8,BAMBU,kx+(j-1)*.45,yy+.2,kz);S.cyl(r*.8,0,.3,8,0xd9d0a8,kx+(j-1)*.45,yy+.2+h,kz)});S.cyl(.55,.6,.4,9,0xcdb487,kx,yy,kz,true)}}
  yield}
const TEMAS={hanami,tanabata,obon,tsukimi,momiji,shogatsu};
export function* temaFiesta(X,id){if(TEMAS[id])yield* TEMAS[id](X)}
