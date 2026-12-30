/* lm-muelle.js — embarcadero de la aldea y barca amarrada (sampán de tablas). Todo en un par de acopios (farol.js): tabla por tabla, pilotes con su línea de agua,
   vigas, jabalcones, amarras y peldaños de piedra. Marco propio: +x hacia tierra, y=0 a 35 cm sobre el agua, z a lo largo del río. */
import * as THREE from 'three';
import {Acopio,mats,rect} from './farol.js';
import {gl} from './lm-parts.js';
import {chochin,moss} from './lm-deco.js';
import {lmAnim} from './lm-data.js';
import {hash} from './util.js';
const AGUA=-.35,TAB=[0x9a7d60,0x8c7056,0xa58a6c,0x84694f,0x937a62],VIE=0x6b5340,OSC=0x4d3a2d,MOJ=0x363a2c,SOG=0xb99c66;
const mide=(p,q)=>[0,1,2].map(i=>p[i]-q[i]);
/* cara de cuatro puntos que mira hacia afuera de `ref` (o hacia él con dentro=1) */
const cara=(A,q,col,v,ref,dentro)=>{const e=mide(q[1],q[0]),f=mide(q[3]||q[2],q[0]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],c=mide(q[0].map((_,i)=>q.reduce((s,p)=>s+p[i],0)/q.length),ref),d=n[0]*c[0]+n[1]*c[1]+n[2]*c[2];A.cara((d<0)!==!!dentro?[...q].reverse():q,col,v)};
/* cabo que cuelga entre dos puntos */
const cabo=(A,p,q,comba,r=.03)=>{let a=p;for(let i=1;i<=9;i++){const t=i/9,b=[0,1,2].map(j=>p[j]+(q[j]-p[j])*t);b[1]-=Math.sin(t*Math.PI)*comba;A.liston(a,b,r,r,[0,1,.2],SOG,i%2?.95:.82,1);A.liston(b,a,r,r,[0,-1,.2],SOG,.6,1);a=b}};
const vueltas=(A,x,y,z,r,n)=>{for(let i=0;i<n;i++)A.torno([[r,y+i*.042],[r+.02,y+.012+i*.042],[r+.02,y+.03+i*.042],[r,y+.042+i*.042]],SOG,10,x,z)};

/* sampán de 4 m: fondo plano, costados de dos tracas, proa que levanta, popa ancha. y=0 es la línea de flotación */
let _bar=null;
function barcaGeo(){if(_bar)return _bar;const A=new Acopio(),N=14,L=4.1;
  const E=i=>{const t=i/N,x=(t-.5)*L,s=t<.35?.80+.20*Math.sin(t/.35*Math.PI/2):1-.62*Math.pow((t-.35)/.65,2.1);return{x:x+(t>.8?(t-.8)*.5:0),b:.60*s,k:-.13+.05*Math.pow(1-t,3)+.40*Math.pow(Math.max(0,(t-.55)/.45),2.1),h:.25+.09*Math.pow(1-t,2)+.42*Math.pow(Math.max(0,(t-.45)/.55),2)}};
  const G=.032,P=(i,j,d)=>{const e=E(i),[u,w]=[[.62,0],[.90,.52],[1.02,1]][j];return[e.x,d&&j===0?Math.max(e.k+.035,.085):e.k+(e.h-e.k)*w,(e.b*u-(d?G:0))]},m=p=>[p[0],p[1],-p[2]];
  for(let i=0;i<N;i++){const c=[(P(i,0)[0]+P(i+1,0)[0])/2,.15,0];
    for(const j of[0,1])for(const f of[p=>p,m]){const v=.86+.2*hash(i>>2,j*3+7),lin=j?1:.72;cara(A,[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)].map(f),j?0x8a6c50:0x6d5440,v*lin,c);cara(A,[P(i,j,1),P(i+1,j,1),P(i+1,j+1,1),P(i,j+1,1)].map(f),0x9b7d5e,v*(j?.95:.8),c,1)}
    cara(A,[P(i,0),P(i+1,0),m(P(i+1,0)),m(P(i,0))],0x4c3c2f,.8,c);
    /* fondo por dentro: cuatro tablas a lo largo */
    for(let q=0;q<4;q++){const w=(p,a)=>[p[0],p[1],p[2]*(a/2-1)];cara(A,[w(P(i,0,1),q),w(P(i+1,0,1),q),w(P(i+1,0,1),q+1),w(P(i,0,1),q+1)],TAB[q],.80+.1*hash(q,i>>2),[c[0],-9,0])}
    /* regala */
    for(const f of[p=>p,m])A.liston(f(P(i,2)),f(P(i+1,2)),.07,.045,[0,1,0],0x5e4634,1+.1*hash(i,2))}
  for(const [i,d] of[[0,-1],[N,1]]){const q=[P(i,0),P(i,1),P(i,2),m(P(i,2)),m(P(i,1)),m(P(i,0))],x=P(i,0)[0];cara(A,q,0x7b5f47,1,[x-d,.2,0]);cara(A,q.map(p=>[p[0]-d*.03,p[1],p[2]]),0x8a6c50,.8,[x+d,.2,0]);A.liston([x,P(i,2)[1],P(i,2)[2]+.05],[x,P(i,2)[1],-P(i,2)[2]-.05],.09,.06,[0,1,0],0x5e4634)}
  /* cuadernas, bancos y tablero de popa */
  for(const i of[3,6,9,11])for(const f of[p=>p,m]){A.liston(f(P(i,0,1)),f(P(i,1,1)),.05,.04,[-0,0,f(P(i,0))[2]>0?-1:1],0x6a503c);A.liston(f(P(i,1,1)),f(P(i,2,1)),.05,.04,[0,0,f(P(i,0))[2]>0?-1:1],0x6a503c)}
  for(const i of[4,8]){const e=E(i),z=e.b*.97;for(const q of[-1,1])A.liston([e.x+q*.075,e.h-.09,-z],[e.x+q*.075,e.h-.09,z],.14,.035,[0,1,0],TAB[(i+q+5)%5])}
  for(let q=0;q<4;q++){const x=E(0).x+.12+q*.17,z=E(q*.6).b*.96;A.liston([x,E(0).h-.05,-z],[x,E(0).h-.05,z],.155,.03,[0,1,0],TAB[q])}
  /* remo largo tendido sobre los bancos, pértiga y achicador */
  A.liston([-1.5,.33,.20],[.9,.30,.10],.04,.04,[0,1,0],0xb59468);A.liston([.85,.30,.10],[1.65,.40,.08],.13,.022,[0,1,0],0xa78558);A.liston([-1.7,.34,-.27],[1.35,.44,-.17],.032,.032,[0,1,0],0xa39a5c);
  A.torno([[.11,.09],[.135,.24],[.12,.24],[.10,.11],[0,.11]],0xa58058,10,-.05,.12);
  /* bita de proa con su cabo */
  {const e=E(12);A.liston([e.x,e.h-.02,0],[e.x,e.h+.16,0],.07,.07,[1,0,0],OSC);vueltas(A,e.x,e.h+.02,0,.045,2)}
  _bar={g:A.geo(),proa:[E(12).x,E(12).h+.09,0]};return _bar}
export function barca(par,x,y,z,ry=0){const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;par.add(h);h.add(new THREE.Mesh(barcaGeo().g.clone(),mats().L));return h}

/* dk: grupo en la orilla · sd: lado del río · suelo(x,z): altura del terreno en el marco propio. Deja dk.userData.DY (altura del piso) */
export function* muelle(dk,{sd,suelo,seed,mece}){const h=new THREE.Group();h.rotation.y=sd>0?0:Math.PI;dk.add(h);const L=new Acopio(),S=new Acopio(),R=(i,j)=>hash(seed*7+i,j+3);
  const U0=-2.7,DY=Math.max(.30,Math.min(.62,suelo(3.4,0)+.14));let U1=2.4;while(U1<6.6&&suelo(U1,0)<DY-.10)U1+=.2;
  /* tablas: cada una con su tono, su largo y su asiento */
  const n=Math.round((U1-U0)/.235),p=(U1-U0)/n;for(let i=0;i<n;i++){if(i%8===7)yield;const u=U0+(i+.5)*p,dz=(R(i,1)-.5)*.05,y=DY-.025+(R(i,2)-.5)*.008,g=(R(i,3)-.5)*.012;A3(L,u,y,dz,p-.014-R(i,4)*.008,1.12+R(i,5)*.035,g,TAB[(R(i,6)*5)|0],.84+R(i,7)*.26)}
  /* cabezas de clavo: dos por tabla y larguero, solo un punto oscuro */
  for(let i=0;i<n;i++)for(const z of[-.84,.84]){const u=U0+(i+.5)*p,y=DY+.004;L.cara([[u-.008,y,z+.008],[u+.008,y,z+.008],[u+.008,y,z-.008],[u-.008,y,z-.008]],0x3a312c)}
  yield;for(const z of[-.86,0,.86])L.liston([U0+.05,DY-.13,z],[U1+.1,DY-.13,z],.12,.16,[0,1,0],VIE,.9);
  /* pórticos: pilotes, viga y jabalcones */
  const PU=[];for(let u=U0+.22;u<U1-.4;u+=2.05)PU.push(u);
  for(let j=0;j<PU.length;j++){yield;const u=PU[j];for(const s of[-1,1]){const z=s*1.02,b=Math.max(-2.2,suelo(u,z)-.4),alto=j<2||j===PU.length-1,r=.098+R(j,s+20)*.016,top=alto?DY+.62+R(j,s+30)*.2:DY-.06;
      if(b<AGUA-.05){L.torno([[r*1.10,b],[r*1.06,AGUA+.02]],MOJ,10,u,z);L.torno([[r*1.06,AGUA+.02],[r*1.03,AGUA+.16]],0x4a4636,10,u,z);L.torno([[r*1.03,AGUA+.16],[r*.96,top-.03],[r*.80,top],[0,top+.012]],VIE,10,u,z)}else L.torno([[r*1.06,b],[r*.96,top-.03],[r*.80,top],[0,top+.012]],VIE,10,u,z);
      if(alto){vueltas(L,u,DY+.30+R(j,s+40)*.08,z,r*1.0,3);if(j===0)vueltas(L,u,DY+.02,z,r*1.02,2)}
      const o=PU[j+1];if(o!==undefined&&suelo(u,z)<AGUA-.15)L.liston([u+.08,DY-.22,z*.97],[u+.72,DY-.9,z*.97],.07,.05,[0,0,s],OSC,.9)}
    L.liston([u,DY-.27,-1.28],[u,DY-.27,1.28],.15,.13,[0,1,0],OSC,1.05)}
  /* peldaños de piedra al llegar a tierra */
  yield;for(let i=0;i<3;i++){const u=U1+.38+i*.62,y=Math.max(suelo(u,0),suelo(u+.2,.4),DY-.34)+.05;S.prisma(rect(.30+R(i,50)*.04,.78+R(i,51)*.14,.06),[[y-.5,1.04],[y-.02,1],[y+.02,.95]],0xa09c92,{x:u,z:(R(i,52)-.5)*.25,v:.92+R(i,53)*.14})}
  /* escala corta a la barca, rollo de cabo, cesto y cubo */
  for(const u of[-1.35,-.95])L.liston([u,DY+.1,1.2],[u,AGUA-.35,1.26],.05,.05,[0,0,1],VIE);for(let i=0;i<4;i++)L.liston([-1.35,DY-.08-i*.24,1.225],[-.95,DY-.08-i*.24,1.225],.05,.04,[0,1,0],VIE,1.15);
  yield;for(let i=0;i<3;i++)L.torno([[.23-i*.025,DY+i*.036],[.27-i*.025,DY+.012+i*.036],[.25-i*.025,DY+.036+i*.036],[.19-i*.025,DY+.036+i*.036],[.17-i*.025,DY+.01+i*.036]].reverse().reverse(),SOG,16,1.05,-.72);
  {const x=2.05,z=.68;for(let i=0;i<7;i++){const y=DY+i*.05,r=.17+.035*Math.sin((i+1)/8*Math.PI);L.torno([[r,y],[r+.014,y+.012],[r+.014,y+.038],[r-.004,y+.05]],i%2?0xb08d5a:0x8f7044,14,x,z)}L.torno([[.18,DY+.35],[.18,DY+.33],[0,DY+.30]].reverse().reverse(),0x4a3a28,14,x,z)}
  {const x=1.6,z=-.80;L.torno([[.125,DY],[.15,DY+.24],[.128,DY+.24],[.11,DY+.05],[0,DY+.05]],0xb08d62,14,x,z);for(const y of[.05,.17])L.torno([[.137+y*.06,DY+y],[.145+y*.06,DY+y+.01],[.145+y*.06,DY+y+.025],[.137+y*.06,DY+y+.035]],0x5a4634,14,x,z)}
  /* farol de papel en la punta */
  yield;{const u=U0+.22,z=-1.02,t=DY+1.95;L.torno([[.05,DY+.4],[.042,t],[0,t+.02]],OSC,9,u,z);L.liston([u+.05,t-.10,z],[u-.62,t-.04,z],.05,.05,[0,1,0],OSC);L.liston([u-.03,t-.42,z],[u-.32,t-.08,z],.04,.035,[0,0,1],OSC);chochin(h,u-.52,t-.62,z,0xffd59a,.95,false);gl(h,0xffc77a,3.6,u-.52,t-.62,z,.9)}
  /* la barca, amarrada a los dos pilotes de la punta */
  const by=AGUA+.0,bu=-.45,bz=1.98,b=barca(h,bu,by,bz,Math.PI);b.userData.noMerge=!!mece;const pr=[bu-barcaGeo().proa[0],by+barcaGeo().proa[1],bz];
  cabo(L,[U0+.22,DY+.36,1.10],pr,.10);cabo(L,[PU[1],DY+.36,1.10],[bu+1.1,by+.30,bz-.5],.12);
  if(mece){b.children[0].receiveShadow=true;const f=seed%7;lmAnim.push({b,fn:t=>{b.position.y=by+Math.sin(t*.8+f)*.014;b.rotation.x=Math.sin(t*.63+f)*.022;b.rotation.z=Math.sin(t*.47+f*2)*.010}})}
  const M=mats();h.add(new THREE.Mesh(L.geo(),M.L),new THREE.Mesh(S.geo(),M.S));
  for(let i=0;i<5;i++){const u=U1+.1+R(i,60)*1.7,z=(i%2?1:-1)*(1.0+R(i,61)*.5);moss(h,u,suelo(u,z)+.02,z,.13+R(i,62)*.14,seed+i)}
  dk.userData.DY=DY;dk.userData.muelle=[U0,U1];return DY}
/* tabla atravesada con los cantos matados y testas a la vista */
function A3(L,u,y,dz,w,hz,g,col,v){const a=w/2,t=.028,c=.008,P=(x,yy,z)=>[u+x,y+yy+g*z,dz+z];
  L.cara([P(-a+c,t,hz),P(a-c,t,hz),P(a-c,t,-hz),P(-a+c,t,-hz)],col,v);
  for(const s of[-1,1]){const q=[P(s*(a-c),t,hz),P(s*a,t-c,hz),P(s*a,t-c,-hz),P(s*(a-c),t,-hz)];L.cara(s>0?q:q.reverse(),col,v*1.1);const e=[P(s*a,t-c,hz),P(s*a,-t,hz),P(s*a,-t,-hz),P(s*a,t-c,-hz)];L.cara(s>0?e:e.reverse(),col,v*.55);
    const f=[P(-a,-t,s*hz),P(a,-t,s*hz),P(a,t-c,s*hz),P(-a,t-c,s*hz)];L.cara(s>0?f:f.reverse(),col,v*.8)}
  L.cara([P(-a,-t,-hz),P(a,-t,-hz),P(a,-t,hz),P(-a,-t,hz)],col,v*.5)}
