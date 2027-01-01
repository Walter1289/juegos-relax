/* lm-shishi.js — la caña de agua del sendero de bambú (shishi-odoshi): una fuente de caña vierte en otra que bascula; al llenarse se inclina, vacía en la pila,
   y al volver golpea la piedra. Marco propio: la caña corre a lo largo de x, la boca hacia −x (sobre la pila) y el talón hacia +x (sobre la piedra de golpe); y=0 el suelo. */
import * as THREE from 'three';
import {Acopio,chaf,mats} from './farol.js';
import {cuelga} from './lm-take.js';
import {roca} from './rocas.js';
import {moss} from './lm-deco.js';
import {compacta} from './lm-parts.js';
import {MT} from './base.js';
import {agua} from '../reflejo.js';
import {tuftGeo} from '../style.js';
import {env} from '../daycycle.js';
import {hash} from './util.js';
const TAU=Math.PI*2,VE=0x93a557,VE2=0xa9b46a,NU=0x6f7a3c,CL=0xcfd3a0,SECO=0xbfae74,CUER=0x2b2520,DENT=0x4a4a2a;
const PX=.35,PY=.84,FR=.64,TA=.72,R=.070,REP=-.43,VAC=.62;   /* pivote, largo de boca y de talón, radio; ángulos: en reposo la boca queda arriba; al vaciar, abajo */
/* caña a lo largo de y: entrenudos algo abombados, anillo claro bajo cada nudo y nudo saliente */
function cana(L,r,y0,y1,paso,col=VE,x=0,z=0,n=14,seed=1){let y=y0,i=0;while(y<y1-.01){const e=Math.min(y1,y+paso*(.9+.2*hash(seed,i))),c=i%2?col:VE2===col?VE:col,h=e-y,ult=e>=y1-.01;
    L.torno([[r*1.0,y],[r*.965,y+h*.12],[r*.965,y+h*.86]],c,n,x,z);if(ult)L.torno([[r*.965,y+h*.86],[r*.98,e]],c,n,x,z);
    else L.torno([[r*.965,y+h*.86],[r*.98,e-.012]],CL,n,x,z),L.torno([[r*.98,e-.012],[r*1.13,e-.004],[r*1.13,e+.003],[r*1.0,e+.010]],NU,n,x,z);y=e;i++}}
/* boca cortada al sesgo, con la pared y el hueco a la vista. Eje y; el corte sube hacia el lado (cos a = 1) */
function boca(L,r,y0,y1,ses,col,n=14){const q=(rr,a,y)=>[Math.cos(a)*rr,y+ses*(.5+.5*Math.cos(a)),Math.sin(a)*rr],f=(rr,a,y)=>[Math.cos(a)*rr,y,Math.sin(a)*rr],ri=r*.80;
  for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,N=(g,s)=>[Math.cos(g)*s,0,Math.sin(g)*s];
    L.cara([f(r,b,y0),f(r,a,y0),q(r,a,y1),q(r,b,y1)],col,1,[N(b,1),N(a,1),N(a,1),N(b,1)]);L.cara([q(r,b,y1),q(r,a,y1),q(ri,a,y1),q(ri,b,y1)],0xd9cf9a);
    L.cara([q(ri,b,y1),q(ri,a,y1),f(ri,a,y0),f(ri,b,y0)],DENT,.9,[N(b,-1),N(a,-1),N(a,-1),N(b,-1)])}
  L.cara([...Array(n)].map((_,i)=>f(ri,-i/n*TAU,y0)),DENT,.55)}
/* atadura de cuerda negra de palma */
const ata=(L,r,y,x,z,v=4)=>{for(let i=0;i<v;i++){const h=.013,yy=y+(i-v/2)*h*1.05;L.torno([[r,yy],[r+.010,yy+h*.3],[r+.010,yy+h*.7],[r,yy+h]],CUER,12,x,z)}};
const giraZ=(g,a)=>{g.rotateZ(a);return g};
export function shishi(c,seed){const L=new Acopio(),S=new Acopio(),M=mats();
  /* soporte: dos cañas gruesas cortadas al sesgo, el eje que atraviesa y un travesaño bajo, todo atado */
  for(const z of[-.17,.17]){cana(L,.046,-.3,1.02,.34,SECO,PX,z,12,seed+z*9);{const B=new Acopio();boca(B,.0455,0,.02,.07,SECO,12);const k=L.P.length/3;for(let i=0;i<B.P.length;i+=3)L.P.push(B.P[i]+PX,B.P[i+1]+1.02,B.P[i+2]+z);L.N.push(...B.N);L.U.push(...B.U);L.C.push(...B.C);L.I.push(...B.I.map(i=>i+k))}ata(L,.047,PY,PX,z,5);ata(L,.047,.30,PX,z,4)}
  const ejeZ=(r,x,y,z0,z1,col,n=8)=>{for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(g,z)=>[x+Math.cos(g)*r,y+Math.sin(g)*r,z],N=g=>[Math.cos(g),Math.sin(g),0];L.cara([p(a,z1),p(a,z0),p(b,z0),p(b,z1)],col,1,[N(a),N(a),N(b),N(b)])}for(const [z,s] of[[z1,1],[z0,-1]]){const t=[...Array(n)].map((_,i)=>[x+Math.cos(s*i/n*TAU)*r,y+Math.sin(s*i/n*TAU)*r,z]);L.cara(t,0xd9cf9a)}};
  ejeZ(.016,PX,PY,-.27,.27,0x7d6a3e);ejeZ(.026,PX,.30,-.28,.28,SECO,10);
  /* fuente: caña alta detrás, con el caño que sale hacia delante y vierte en la boca */
  const fx=PX-Math.cos(REP)*FR*.93,fz=-.62;cana(L,.056,-.3,1.66,.37,VE,fx,fz,14,seed+3);L.torno([[.056,1.66],[.060,1.675],[.040,1.70],[0,1.705]],NU,14,fx,fz);
  {const y=1.47,r=.034,z0=fz-.14,z1=-.015,n=10,ca=-.07;/* caño: abierto por arriba en la punta */for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,arr=(Math.sin(a)+Math.sin(b))/2>.35,ze=arr?z1-.13:z1,p=(g,z,q=1)=>[fx+Math.cos(g)*r*q,y+Math.sin(g)*r*q+(z-z0)*ca,z],N=(g,s=1)=>[Math.cos(g)*s,Math.sin(g)*s,0];
      L.cara([p(a,ze),p(a,z0),p(b,z0),p(b,ze)],VE2,1,[N(a),N(a),N(b),N(b)]);L.cara([p(b,ze,.78),p(b,ze-.2,.78),p(a,ze-.2,.78),p(a,ze,.78)],DENT,1,[N(b,-1),N(b,-1),N(a,-1),N(a,-1)]);L.cara([p(a,ze),p(b,ze),p(b,ze,.78),p(a,ze,.78)],0xd9cf9a)}
    for(const zz of[fz+.2,-.2]){const yy=y+(zz-z0)*ca;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(g,z,q)=>[fx+Math.cos(g)*r*q,yy+Math.sin(g)*r*q,z];L.cara([p(a,zz+.006,1.13),p(a,zz-.006,1.13),p(b,zz-.006,1.13),p(b,zz+.006,1.13)],NU)}}ata(L,.058,1.44,fx,fz,6)}
  /* pila labrada: cuerpo de piedra con el borde matado y el vaso hundido */
  const bx=-.46,bz=.02;{const n=16,A=[];for(let i=0;i<n;i++)A.push(1+.07*(hash(seed,i+30)-.5)+.03*Math.cos(i/n*TAU*2+seed));const q=(r,y,i)=>{const a=-(i%n)/n*TAU,e=A[i%n];return[bx+Math.cos(a)*r*e,y,bz+Math.sin(a)*r*e]},PF=[[.47,-.25],[.50,.06],[.475,.26],[.455,.335],[.425,.36],[.335,.36],[.305,.335],[.285,.24]];
    for(let j=0;j<PF.length-1;j++)for(let i=0;i<n;i++)S.cara([q(...PF[j],i),q(...PF[j],i+1),q(...PF[j+1],i+1),q(...PF[j+1],i)],j>5?0x6d7068:j>3?0xa3a59c:0x8b8d85,.86+.22*hash(seed+j,i));}
  const wt=new THREE.Mesh(new THREE.CircleGeometry(.315,20).rotateX(-Math.PI/2),agua(0x9cc7c9,0x35646a,{onda:.8,red:3}));wt.position.set(bx,.315,bz);c.add(wt);
  /* piedra de golpe: un canto plano con la huella clara de tantos golpes */
  const tx=PX+Math.cos(REP)*TA-.05,ty=PY+Math.sin(REP)*TA-R*1.12;{const n=10,P=[...Array(n)].map((_,i)=>{const a=-i/n*TAU,r=.25*(.86+.28*hash(seed,i+60));return[Math.cos(a)*r*1.15,Math.sin(a)*r]});S.prisma(P,[[-.25,1.25],[ty-.12,1.08],[ty-.03,1],[ty,.82]],0x85877f,{x:tx,z:0});S.prisma(P.map(([a,b])=>[a*.30,b*.34]),[[ty-.01,1],[ty+.004,.9]],0xb9b8ac,{x:tx-.01,z:0})}
  /* cazo de bambú sobre dos varillas, para lavarse las manos */
  for(const dz of[-.10,.12])L.liston([bx-.40,.372,bz+dz],[bx+.34,.372,bz+dz-.02],.016,.016,[0,1,0],SECO);
  {const x=bx-.13,z=bz+.02;L.torno([[0,.383],[.050,.383],[.054,.395],[.054,.475],[.046,.475],[.046,.41],[0,.405]],0xc9ab6a,14,x,z);L.liston([x+.03,.440,z+.02],[x-.30,.505,z+.36],.016,.014,[0,1,0],0xb99a5c)}
  cuelga(c,L,S,null);
  /* alrededor: cantos, rocas con musgo y helechos */
  for(let i=0;i<15;i++){const a=i/15*TAU+hash(seed,i)*.3,r=.95+.42*hash(seed,i+90),q=.10+.11*hash(seed,i+110);roca(c,q,[0x9a9c94,0x84867f,0xaaa89e][i%3],PX-.3+Math.cos(a)*r*1.15,q*.2,Math.sin(a)*r*.85,seed*3+i,{tipo:'canto',det:2,sy:.7,musgo:i%4===0?.5:0})}
  for(const [x,z,q,sy] of[[-1.15,-.48,.36,.85],[1.45,-.38,.34,.9],[.85,-.78,.44,.75],[-.55,-.85,.30,.8]])roca(c,q,0x86887f,x,q*.25,z,seed+x*9,{sy,det:3,musgo:.65});
  for(const [x,z,r] of[[-.98,.30,.20],[-.20,.52,.15],[.72,.34,.17],[1.28,.30,.20],[.1,-.52,.22],[-.95,-.2,.16]])moss(c,x,.03,z,r,seed+x*7,0x6f9a4c);
  for(const [x,z,h] of[[-1.2,.05,.34],[1.55,.05,.38],[.45,-.72,.42],[-.2,-.95,.46],[1.1,-.72,.36]]){const t=new THREE.Mesh(tuftGeo(9,h,.22,seed+x*5),MT(0x5f8f45,{side:THREE.DoubleSide}));t.position.set(x,0,z);c.add(t)}
  /* la caña que bascula */
  const arm=new THREE.Group();arm.position.set(PX,PY,0);arm.userData.noMerge=true;c.add(arm);
  {const B=new Acopio();/* eje y → se tumba: +y es la boca (−x) */cana(B,R,-TA,FR-.20,.30,VE2,0,0,16,seed+7);B.torno([[0,-TA-.006],[R*.8,-TA-.004],[R,-TA]].reverse().map(p=>p).reverse(),0xd9cf9a,16);boca(B,R*.965,FR-.20,FR-.09,.15,VE2,16);ata(B,R*.97,.0,0,0,7);
    const g=giraZ(B.geo(),Math.PI/2);arm.add(new THREE.Mesh(g,M.L))}
  /* agua: hilo de la fuente, vertido de la boca y ondas en la pila */
  const mW=new THREE.MeshBasicMaterial({color:0xe4f4f6,transparent:true,opacity:.66,depthWrite:false}),hilo=(r0,r1)=>{const g=new THREE.CylinderGeometry(r0,r1,1,8,5,true).translate(0,-.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.22*Math.sin(p.getY(i)*17+i);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}const m=new THREE.Mesh(g,mW);m.userData.noMerge=true;m.castShadow=false;c.add(m);return m},
    h1=hilo(.013,.009),h2=hilo(.030,.018),on=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,26).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.position.set(bx+.2,.323+i*.001,bz);m.userData.noMerge=true;c.add(m);return m});
  const yc=1.47+(.62+.14)*-.07-.03;h1.position.set(fx,yc,-.012);
  const P=.9,T=9,sm=x=>x*x*(3-2*x);let ant=0;
  /* un ciclo de nueve segundos: se llena quieta (al final tiembla), cae, vacía, vuelve y golpea. Devuelve true en el golpe */
  return{tick(t){const u=(t%T)/T;let a=REP,fl=0;
      if(u<.76)a=REP+.05*Math.pow(u/.76,3)+(u>.66?.006*Math.sin(t*16)*(u-.66)/.1:0);
      else if(u<.81){const k=(u-.76)/.05;a=REP+.05+(VAC-REP-.05)*k*k;fl=Math.max(0,k-.55)*2}
      else if(u<.90){const k=(u-.81)/.09;a=VAC+.05*Math.exp(-k*6)*Math.sin(k*22);fl=k<.15?1:Math.max(0,1-(k-.15)/.75)}
      else if(u<.94){const k=(u-.90)/.04;a=VAC+(REP-VAC)*k*k}
      else{const k=(u-.94)*T;a=REP+.11*Math.exp(-k*9)*Math.abs(Math.sin(k*15))}
      arm.rotation.z=a;   /* el marco tumbado: +z levanta el talón y baja la boca */
      const mx=PX-Math.cos(a)*(FR-.02),my=PY-Math.sin(a)*(FR-.02),dentro=Math.abs(mx-fx)<.10&&my>.8;
      const l1=Math.max(.05,yc-(dentro?my-.03:.325));h1.scale.set(1+.15*Math.sin(t*9),l1,1+.15*Math.cos(t*11));
      h2.visible=fl>.02;if(h2.visible){h2.position.set(mx+.01,my-.02,0);h2.scale.set(.4+fl,Math.max(.03,my-.34),.5+fl*1.3)}
      on.forEach((m,i)=>{const k=(t*(fl>.05?1.5:.75)+i/3)%1,f=fl>.05?fl:dentro?0:.55;m.material.opacity=f*.5*(1-k)*Math.min(1,k*6);m.visible=m.material.opacity>.01;m.scale.setScalar(.03+k*.12);m.position.x=fl>.05?mx:fx<bx+.3?fx:bx+.2});
      mW.color.setScalar(1-.55*env.night);const g=u>=.94&&ant<.94&&ant>.5;ant=u;return g}}}
