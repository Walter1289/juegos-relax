/* pagoda.js — pagoda de cuatro pisos del templo. Cada piso: muro de cal entre postes, puerta central y celosías verdes, ménsulas, dos aguas de cabios
   a la vista, tejado de teja truncado y balcón con barandal. El de arriba es el mirador (visita «Subir a la pagoda») y lleva el cuenco que canta.
   Los postes, vigas y cabios van en un solo Acopio; medidas en el marco local, antes de la escala 1,1. */
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT} from './core.js';
import {bx,gl,hipRoof,grainUV} from './lm-parts.js';
import {Acopio,chaf,rect,mats} from './farol.js';
const RO=0xad4636,DK=0x4a3226,CR=0xf0e8d6,VE=0x4f7458,AM=0xe6bd68,TJ=0x4c4a5a;
export function* pagoda(g,x,y,z){const h=new THREE.Group();h.position.set(x,y,z);g.add(h);const L=new Acopio(),S=new Acopio(),O=new Acopio(),N=4,ALT=3.3,sq=(w)=>[[w/2,w/2],[w/2,-w/2],[-w/2,-w/2],[-w/2,w/2]];
  /* lado f (0..3) → mundo: u a lo largo, r hacia fuera */
  const P=(f,u,yy,r)=>f===0?[u,yy,r]:f===1?[r,yy,-u]:f===2?[-u,yy,-r]:[-r,yy,u],D=f=>P(f,0,0,1);
  const viga=(f,u0,u1,yy,r,a,b,c,fino=0)=>L.liston(P(f,u0,yy,r),P(f,u1,yy,r),a,b,D(f),c,1,fino);
  /* podio de piedra con zócalo, cornisa y escalera hacia la plaza */
  S.prisma(rect(3.35,3.35,.03),[[-.15,1.03],[.1,1.02],[.12,.985],[.92,.985],[.94,1.02],[1.1,1.02]],0x9d9a92);for(let i=0;i<5;i++)S.prisma(rect(.95,.18,.02),[[-.15,1],[.88-i*.2,1]],0xa8a59c,{z:3.55+i*.32,v:1-i*.03});
  let hw=0,b=0;for(let i=0;i<N;i++){yield;const w=4.3-i*.72;hw=w/2;b=1.1+i*ALT;const cima=i===N-1,sig=hw-.36;
    {const m=bx(h,w-.06,2.4,w-.06,CR,0,b+1.3,0,{map:tex('cal')});grainUV(m.geometry,w,2.4,w,.5,i*.3)}
    if(i){/* balcón: tarima sobre canes, barandal de tres varas que se cruzan en las esquinas */
      const r=hw+.78;L.prisma(rect(r,r,.02),[[b+.25,.99],[b+.27,1],[b+.36,1]],0x8f6844,{base:1});const q=r-.09;
      for(let f=0;f<4;f++){for(let j=0;j<5;j++){const u=(j/4*2-1)*(hw-.05);L.liston(P(f,u,b+.18,hw),P(f,u,b+.21,r-.05),.09,.1,[0,-1,0],DK,1,1)}for(const [yy,a,s] of[[.48,.05,.0],[.70,.045,.10],[.93,.06,.22]])viga(f,-q-s,q+s,b+yy,q,a,a,RO);for(const u of[-1,-.5,0,.5])L.prisma(sq(.075),[[b+.36,1],[b+(u===-1?1.0:.92),1]],RO,{x:P(f,u*q,0,q)[0],z:P(f,u*q,0,q)[2],tapa:u===-1?1:0})}
      for(const a of[-1,1])for(const c of[-1,1])O.torno([[.045,0],[.03,.03],[.054,.075],[.012,.13],[0,.14]].map(([rr,yy])=>[rr,b+1.0+yy]),0xc79a4c,6,a*q,c*q)}
    yield;/* postes, largueros, puertas y celosías */
    const U=[-hw,-w/6,w/6,hw],tw=w/3-.2;for(let f=0;f<4;f++){for(let j=0;j<3;j++){const p=P(f,U[j],0,hw);L.prisma(chaf(.19),[[b+.1,1],[b+2.4,1]],RO,{x:p[0],z:p[2],tapa:0})}
      for(const [yy,a,s] of[[.44,.13,.06],[1.92,.11,.05],[2.38,.17,.08]])viga(f,-hw-.1,hw+.1,b+yy,hw+.05,a,.1+s*.3,RO);
      const pan=(u,y0,y1,ww,r,c)=>{const A=P(f,u-ww/2,y0,r),B=P(f,u+ww/2,y0,r),C=P(f,u+ww/2,y1,r),E=P(f,u-ww/2,y1,r);L.cara([A,B,C,E],c)};
      for(const s of[-1,1]){pan(s*tw/4,b+.5,b+1.87,tw/2-.025,hw+.03,0x7c2f26);for(const yy of[.72,1.18,1.64])viga(f,s*tw/4-tw/4+.03,s*tw/4+tw/4-.03,b+yy,hw+.035,.045,.03,0x8f3a2e,1);O.cara([[-.03,-.03],[.03,-.03],[.03,.03],[-.03,.03]].map(([p,q])=>P(f,s*.07+p,b+1.18+q,hw+.062)),0xc79a4c);
        const u=s*w/3,cw=tw-.02;pan(u,b+.95,b+1.75,cw,hw-.005,0x22302a);const n=i<2?6:5;for(let j=0;j<n;j++){const v=u-cw/2+cw*(j+.5)/n;L.liston(P(f,v,b+.95,hw+.02),P(f,v,b+1.75,hw+.02),.045,.04,D(f),VE,1,1)}for(const yy of[.93,1.77])viga(f,u-cw/2-.02,u+cw/2+.02,b+yy,hw+.035,.06,.05,RO,1)}
      /* ménsulas en tres pasos sobre cada poste */
      for(const u of U){const e=Math.abs(u)>hw-.01;if(e&&u>0)continue;const p=P(f,u,0,hw+.03);L.prisma(sq(.25),[[b+2.45,.8],[b+2.54,1],[b+2.58,1]],RO,{x:p[0],z:p[2]});const c=e?P(f,u-.42,0,hw+.45):null;if(e)L.liston([p[0],b+2.62,p[2]],[c[0],b+2.62,c[2]],.1,.1,[0,1,0],RO);else{L.liston(P(f,u,b+2.62,hw),P(f,u,b+2.62,hw+.5),.1,.1,[0,1,0],RO);viga(f,u-.26,u+.26,b+2.62,hw+.06,.09,.09,RO,1)}const q=e?c:P(f,u,0,hw+.45);L.prisma(sq(.16),[[b+2.67,.85],[b+2.75,1]],AM,{x:q[0],z:q[2],tapa:0})}}
    /* alero: tablazón inclinada, cabios con la punta amarilla y teja */
    yield;const vo=1.32,al=.36,Y0=b+2.72,R=hw+vo,yE=u=>Y0-.12+al*u*u;for(let f=0;f<4;f++){viga(f,-hw-.45,hw+.45,b+2.79,hw+.45,.09,.1,RO,1);
      const n=8;for(let j=0;j<n;j++){const u0=j/n*2-1,u1=(j+1)/n*2-1;L.cara([P(f,u0*hw,Y0+.18,hw),P(f,u1*hw,Y0+.18,hw),P(f,u1*R*1.0,yE(u1)+.02,R),P(f,u0*R,yE(u0)+.02,R)].reverse().reverse(),0xd8c6a2,.95)}
      const m=i<2?13:11;for(let j=0;j<m;j++){const u=(j+.5)/m*2-1,A=P(f,u*hw,Y0+.10,hw+.02),B=P(f,u*(R-.06),yE(u)-.045,R-.06);L.liston(A,B,.06,.07,[0,-1,0],DK,1.1,1);const d=D(f),e=.028,s=P(f,1,0,0);L.cara([[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[B[0]+d[0]*.004+s[0]*p*e,B[1]+q*e,B[2]+d[2]*.004+s[2]*p*e]),AM)}
      /* campanita de viento en la esquina */
      {const c=P(f,R*1.02,0,R*1.02);L.liston([c[0],yE(1)-.02,c[2]],[c[0],yE(1)-.14,c[2]],.012,.012,[1,0,0],0x3a3a40,1,1);O.torno([[.055,-.30],[.045,-.17],[0,-.13]].map(([rr,yy])=>[rr,yE(1)+yy]),0xc79a4c,6,c[0],c[2])}}
    yield;hipRoof(h,R*2,R*2,cima?1.55:.80,Y0,TJ,{lift:al,top:cima?.16:sig,kind:'kawara',nv:4,ns:4,concave:1.5});
    /* limatesas */
    for(const sx of[-1,1])for(const sz of[-1,1]){let q=null;for(let j=0;j<=4;j++){const v=j/4,rr=R*1.05+((cima?.16:sig)-R*1.05)*v,p=[sx*rr,Y0+.05+(cima?1.55:.80)*Math.pow(v,1.5)+al*Math.pow(1-v,3),sz*rr];if(q)L.liston(q,p,.15,.12,[0,1,0],0x3a3746,1,j>1);q=p}}}
  /* aguja (sōrin): nueve aros sobre su taza, llama y joya */
  yield;{const T=b+2.72+1.5,m=0xc79a4c,to=(p,n=10)=>O.torno(p.map(([r,yy])=>[r,T+yy]),m,n);L.prisma(chaf(.62,.05),[[T-.1,1],[T+.18,1],[T+.22,1.15],[T+.28,1.15]],0x3a3746);to([[.26,.28],[.30,.36],[.27,.50],[.12,.58],[.06,.62],[.055,2.9],[.03,3.5],[0,3.52]]);
    for(let i=0;i<9;i++){const r=.33-i*.017,yy=.78+i*.215;to([[r-.05,yy-.02],[r+.015,yy-.02],[r+.015,yy+.02],[r-.05,yy+.02]]);for(const f of[0,1])O.liston(f?[0,T+yy,-r+.03]:[-r+.03,T+yy,0],f?[0,T+yy,r-.03]:[r-.03,T+yy,0],.03,.02,[0,1,0],m,1,1)}
    for(let f=0;f<4;f++){const c=Math.cos(f*1.571+.785),s=Math.sin(f*1.571+.785);O.cara([[.05,2.72],[.34,2.86],[.2,3.16],[.05,3.3]].map(([r,yy])=>[c*r,T+yy,s*r]),m);O.cara([[.05,2.72],[.34,2.86],[.2,3.16],[.05,3.3]].map(([r,yy])=>[c*r,T+yy,s*r]).reverse(),m)}to([[.05,3.42],[.10,3.5],[.075,3.6],[0,3.68]],10)}
  /* mirador: cuenco que canta sobre su cojín, en una mesita junto al barandal */
  yield;{const X=.62,Z=hw+.34,yy=b+.36;L.prisma(rect(.17,.17,.02),[[yy+.30,1],[yy+.335,1]],DK,{x:X,z:Z,base:1});for(const a of[-1,1])for(const c of[-1,1])L.liston([X+a*.13,yy,Z+c*.13],[X+a*.12,yy+.3,Z+c*.12],.03,.03,[1,0,0],DK);const T=yy+.335;const c=new THREE.Mesh(new THREE.SphereGeometry(.13,14,8),MT(0x8a2f3a,{map:tex('cloth')}));c.scale.y=.32;c.position.set(X,T+.035,Z);h.add(c);O.torno([[.02,.07],[.075,.075],[.105,.12],[.112,.175],[.104,.177],[.095,.125],[.06,.09],[0,.088]].map(([r,q])=>[r,T+q]),0xb8893f,18,X,Z);L.liston([X-.15,T+.012,Z+.14],[X+.12,T+.012,Z+.15],.022,.022,[0,1,0],0x7a4a30)}
  yield;{const M=mats();h.add(new THREE.Mesh(L.geo(),M.L));yield;h.add(new THREE.Mesh(S.geo(),M.S));h.add(new THREE.Mesh(O.geo(),M.O))}
  gl(h,0xffc77a,5,0,3,3.4,.7);h.userData.mirador=[0,b+.36,hw+.40];return h}
