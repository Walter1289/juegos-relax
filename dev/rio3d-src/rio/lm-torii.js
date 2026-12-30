/* lm-torii.js — el gran torii sobre el agua, al modo ryōbu de Itsukushima: dos pilares de tronco entero con la labra a la vista, cuatro pilares de manga
   (sode-bashira) que los sujetan con travesaños, doble viga curva y tejado de corteza de ciprés. El bermellón se pierde donde llega la marea.
   Alrededor: dos islotes de musgo con parejas de faroles, valla de tablillas (tamagaki), nenúfares, juncos, un sauce llorón y bruma baja.
   El paso central (|x| < 3) queda libre. Marco local g del lugar: x a través del río, z a lo largo, agua en y=0. Devuelve los obstáculos. */
import {roca,malSoga,shide} from './rocas.js';
import {veg} from '../pbr.js';
import {Hojas,copa,azar,FOLM} from '../follaje.js';
import * as THREE from 'three';
import {tex,lumpy,n3} from '../style.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {hash,sm} from './util.js';
import {tourou,gl,kanjiTex} from './lm-parts.js';
import {lmAnim} from './lm-data.js';
import {Acopio,mats,chaf} from './farol.js';

const SN=!!SE.snow,NM=SE.name,AUT=NM==='Otoño',SPR=NM==='Primavera',TAU=Math.PI*2;
const MOSS=SN?[0xf1f5f8,0xe6edf2,0xf6f9fb]:[0x5f9a46,0x6fae52,0x558a3e,0x7cbb5a];
const ROJO=0xdd5236,NEG=0x2d2927,ORO=0xc79a4c,COR=0x8a6d55;
const _c=new THREE.Color(),L3=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};
/* cara que siempre mira hacia d, venga el polígono en el sentido que venga */
const cara=(A,q,d,col,v=1)=>{const [a,b]=q,c=q[q.length-1],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  A.cara((e[1]*f[2]-e[2]*f[1])*d[0]+(e[2]*f[0]-e[0]*f[2])*d[1]+(e[0]*f[1]-e[1]*f[0])*d[2]<0?q.reverse():q,col,v)};
/* tronco: sección de ns caras con ondas de azuela; ex(y),ez(y) eje, r(y) radio */
function tronco(A,ex,ez,r,y0,y1,nl,ns,col,sd){const p=(i,y)=>{const a=i/ns*TAU,k=r(y)*(1+.022*Math.sin(a*5+sd+y*.35)+.016*Math.sin(a*11-y*.8+sd*2));return[ex(y)+Math.cos(a)*k,y,ez(y)+Math.sin(a)*k]};
  for(let j=0;j<nl;j++)for(let i=0;i<ns;i++){const a=y0+(y1-y0)*j/nl,b=y0+(y1-y0)*(j+1)/nl,N=q=>[Math.cos(q/ns*TAU),.03,Math.sin(q/ns*TAU)];
    A.cara([p(i+1,a),p(i,a),p(i,b),p(i+1,b)],col,.97+.06*hash(i*7+j*13,sd+3),[N(i+1),N(i),N(i),N(i+1)])}}
/* viga a lo largo de x: perfil convexo [y,z,(media longitud)], curva que levanta las puntas; tes: color de las testas */
function viga(A,per,L,sube,n,col,tes,o={}){const cy=per.reduce((s,q)=>s+q[0],0)/per.length,P=(t,q)=>[t*(q[2]||L)+(o.x||0),q[0]+sube*Math.pow(Math.abs(t),2.3),q[1]+(o.z||0)];
  for(let i=0;i<n;i++){const t0=i/n*2-1,t1=(i+1)/n*2-1;per.forEach((q,j)=>{const r=per[(j+1)%per.length];if(o.sin&&o.sin.includes(j))return;cara(A,[P(t0,q),P(t1,q),P(t1,r),P(t0,r)],[0,(r[1]-q[1])*(r[1]>q[1]?1:1)*0+((q[0]+r[0])/2-cy)*3,(q[1]+r[1])/2],typeof col==='function'?col(j,i):col,.96+.08*hash(i*3+j*17,41))})}
  for(const s of[-1,1])cara(A,per.map(q=>P(s,q)),[s,0,0],tes)}
/* caja entre dos esquinas, con el extremo de fuera más fino (cuña) */
const cuna=(A,x0,x1,y,h0,h1,z,col)=>{const s=Math.sign(x1-x0),p=(x,h,e,f)=>[x,y+(e?h:0),f*z],K=[[x0,h0],[x1,h1]];
  cara(A,[p(...K[0],1,-1),p(...K[1],1,-1),p(...K[1],1,1),p(...K[0],1,1)],[0,1,0],col,1.1);cara(A,[p(...K[0],0,-1),p(...K[1],0,-1),p(...K[1],0,1),p(...K[0],0,1)],[0,-1,0],col,.8);
  for(const f of[-1,1])cara(A,[p(...K[0],0,f),p(...K[1],0,f),p(...K[1],1,f),p(...K[0],1,f)],[0,0,f],col);cara(A,[p(...K[1],0,-1),p(...K[1],0,1),p(...K[1],1,1),p(...K[1],1,-1)],[s,0,0],col,.92)};
/* edad: el bermellón se va con la marea y con la lluvia que escurre; abajo asoma la madera oscura con verdín */
const ROJ=L3(ROJO),MAD=L3(0x7a6450),MOJ=L3(0x3d342c),VER=L3(SN?0x8c9a8c:0x5d7a42),SOL=L3(0xdf8a6c);
function edad(g,sd){const P=g.attributes.position,C=g.attributes.color,N=g.attributes.normal,mz=(c,d,k)=>{k=Math.max(0,Math.min(1,k));for(let i=0;i<3;i++)c[i]+=(d[i]-c[i])*k};
  for(let i=0;i<P.count;i++){const c=[C.getX(i),C.getY(i),C.getZ(i)],x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=n3(x*1.7,y*.9,z*1.7,sd),q=n3(x*5,y*1.1,z*5,sd+7);
    if(c[0]>c[1]*3){mz(c,SOL,.42*sm(4,9,y+r)*(.5+.5*Math.max(0,N.getY(i)))+.12*sm(5,8,y));mz(c,MAD,.85*sm(1.75,.75,y+r*.7)+.5*sm(.28,.6,q)*sm(7,1,y))}
    mz(c,MOJ,.75*sm(.62,.2,y+r*.18));if(!SN||y<.7)mz(c,VER,.7*sm(.05,.4,q+r*.4)*sm(.95,.5,y)*sm(.05,.3,y));C.setXYZ(i,c[0],c[1],c[2])}return g}
const pon=(g,A,m,sd)=>{if(!A.I.length)return null;const G=A.geo();if(sd!=null)edad(G,sd);const q=new THREE.Mesh(G,m);q.userData.sinPatina=true;g.add(q);return q};

/* ---------- el torii ---------- */
export function* granTorii(g,k){const M=mats(),L=new Acopio(),T=new Acopio(),O=new Acopio(),PX=y=>3.93-.04*y,RP=y=>.335+.012*(8-y)+.09*Math.exp(-(y+1)*.55);
  for(const s of[-1,1]){yield;tronco(L,y=>s*PX(y),()=>0,RP,-1.3,7.72,18,22,ROJO,s*3+5);
    /* faja negra al pie (nemaki) con dos aros de cobre, y anillo bajo la viga (daiwa) */
    const ani=(A,y0,y1,r,col,n=22,z=0,x=s*PX((y0+y1)/2))=>A.torno([[r*.97,y0],[r,y0+.03],[r,y1-.03],[r*.96,y1],[r*.7,y1]],col,n,x,z);
    ani(L,-1.3,.50,.555,NEG);ani(O,.34,.42,.572,0x8a6a3e);ani(O,.02,.08,.572,0x8a6a3e);ani(L,7.46,7.70,.47,NEG);
    /* pilares de manga, sus travesaños pasantes y sus tejadillos */
    for(const f of[-1,1]){yield;const ez=y=>f*(2.25-.045*y),x0=s*3.9;tronco(L,()=>x0,ez,y=>.215-.012*y,-1.3,3.15,8,12,ROJO,s*2+f);
      ani(L,-1.3,.44,.29,NEG,14,ez(0),x0);ani(O,.30,.36,.302,0x8a6a3e,14,ez(0),x0);
      const cz=ez(3.2);L.prisma(chaf(.52,.1),[[3.10,.8],[3.17,1],[3.24,1]],NEG,{x:x0,z:cz,base:1});
      viga(T,[[3.24,.36],[3.30,.40],[3.40,.33],[3.62,.06],[3.62,-.06],[3.40,-.33],[3.30,-.40],[3.24,-.36]],.44,.05,4,COR,0x4a382c,{x:x0,z:cz});
      viga(L,[[3.60,.075],[3.71,.06],[3.71,-.06],[3.60,-.075]],.49,.05,4,NEG,ORO,{x:x0,z:cz})}
    for(const y of[1.22,2.52]){const x=s*(PX(y)*.5+1.95);L.liston([x,y,-2.78],[x,y,2.78],.27,.17,[1,0,0],ROJO);
      for(const f of[-1,1]){L.liston([x,y,f*2.70],[x,y,f*2.84],.31,.21,[1,0,0],NEG);O.liston([x,y,f*2.835],[x,y,f*2.85],.12,.08,[1,0,0],ORO);
        for(const d of[-1,1])L.liston([x,y+.16,f*(d>0?.46:1.72)],[x,y+.16,f*(d>0?.70:1.95)],.09,.16,[1,0,0],NEG)}}
    /* cuñas de la viga pasante */
    for(const d of[-1,1])cuna(L,s*PX(6.3)+d*.33,s*PX(6.3)+d*.70,6.52,.20,.07,.13,NEG)}
  yield;
  /* viga pasante (nuki) con chaflán y punteras negras de latón */
  const nk=(e)=>[[6.02-e,.13+e],[6.06-e*.5,.19+e],[6.48+e*.5,.19+e],[6.52+e,.13+e],[6.52+e,-.13-e],[6.48+e*.5,-.19-e],[6.06-e*.5,-.19-e],[6.02-e,-.13-e]];
  viga(L,nk(0),4.95,0,16,ROJO,NEG);for(const s of[-1,1]){viga(L,nk(.022),.17,0,1,NEG,NEG,{x:s*4.86});viga(O,nk(.030),.03,0,1,ORO,ORO,{x:s*4.68});viga(O,[[6.17,.1],[6.37,.1],[6.37,-.1],[6.17,-.1]],.012,0,1,ORO,ORO,{x:s*5.035})}
  /* doble viga: shimaki y kasagi, con las testas cortadas al sesgo; encima, tres capas de corteza de ciprés y el caballete */
  const UP=.62,N=28,bk=(j,i)=>[0x8a6d55,0x987a60,0x7d624d,0x917259][(hash(i*5+j,9)*4)|0];
  viga(L,[[7.68,.27,5.25],[8.12,.31,5.45],[8.12,-.31,5.45],[7.68,-.27,5.25]],0,UP*.84,N,ROJO,NEG);yield;
  viga(L,[[8.12,.40,5.72],[8.20,.46,5.76],[8.48,.50,5.95],[8.48,-.50,5.95],[8.20,-.46,5.76],[8.12,-.40,5.72]],0,UP*.9,N,ROJO,NEG);yield;
  for(const [y,z,l] of[[8.48,.70,6.10],[8.555,.76,6.17],[8.63,.82,6.24]]){viga(T,[[y,z-.05,l-.05],[y+.075,z,l],[y+.075,-z,l],[y,-z+.05,l-.05]],0,UP*.94,N,0x6b523f,0x54402f);yield}
  viga(T,[[8.70,.83],[8.75,.80],[8.90,.46],[9.06,.17],[9.06,-.17],[8.90,-.46],[8.75,-.80],[8.70,-.83]],6.26,UP*.95,N,bk,0x4a382c,{sin:[7]});yield;
  viga(L,[[9.04,.19],[9.10,.21],[9.26,.17],[9.26,-.17],[9.10,-.21],[9.04,-.19]],6.34,UP*.96,N,NEG,ORO);viga(O,[[9.255,.20],[9.29,.19],[9.29,-.19],[9.255,-.20]],6.37,UP*.96,N,0x7f8f6a,ORO);
  /* sol y luna de latón en las testas de la viga, como en Itsukushima */
  for(const s of[-1,1]){const y=7.9+UP*.84;for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU,p=(t,r)=>[s*5.40,y+Math.sin(t)*r,Math.cos(t)*r];if(s>0)cara(O,[[s*5.40,y,0],p(a,.15),p(b,.15)],[s,0,0],ORO);
      else if(Math.sin(a+.2)<.75)cara(O,[p(a,.15),p(b,.15),[s*5.40,y+.055+Math.sin(b)*.115,Math.cos(b)*.115],[s*5.40,y+.055+Math.sin(a)*.115,Math.cos(a)*.115]],[s,0,0],ORO)}}
  yield;
  /* puntal y cartela enmarcada por las dos caras, inclinada hacia quien pasa */
  L.prisma([[.2,.15],[.2,-.15],[-.2,-.15],[-.2,.15]],[[6.5,1],[7.7,1]],ROJO);
  for(const f of[1,-1]){const h=new THREE.Group();h.position.set(0,7.08,f*.26);h.rotation.set(f>0?.13:-.13,f>0?0:Math.PI,0);if(f<0)h.rotation.set(-.13,Math.PI,0);g.add(h);const Q=new Acopio(),R=new Acopio(),w=.33,a=.50;
    Q.prisma([[w,.03],[w,-.03],[-w,-.03],[-w,.03]],[[-a,1],[a,1]],NEG,{base:1});
    for(const s of[-1,1]){Q.liston([s*(w+.03),-a-.10,.05],[s*(w+.05),a+.13,.07],.13,.07,[-s*.35,0,1],NEG);R.liston([s*(w-.035),-a+.03,.05],[s*(w-.035),a-.03,.05],.026,.03,[0,0,1],ORO);
      Q.liston([-w-.12,s*(a+.03),.06],[w+.12,s*(a+.03),.06],.13,.07,[0,-s*.35,1],NEG);R.liston([-w+.03,s*(a-.035),.05],[w-.03,s*(a-.035),.05],.026,.03,[0,0,1],ORO);
      for(const t of[-1,1])R.liston([s*(w+.04)-.05,t*(a+.03),.10],[s*(w+.04)+.05,t*(a+.03),.10],.10,.02,[0,0,1],ORO)}
    pon(h,Q,M.L);pon(h,R,M.O);const pl=new THREE.Mesh(new THREE.PlaneGeometry(.54,.88),new THREE.MeshBasicMaterial({map:kanjiTex('神社','#2a211d','#d9b468',64,128)}));pl.position.z=.036;h.add(pl)}
  yield;
  /* faroles de bronce colgados de las punteras: son los que dan la luz */
  for(const s of[-1,1]){const x=s*4.62,V=0x6f7a5c,hx=(r,y)=>Array.from({length:6},(_,i)=>{const a=-i/6*TAU;return[Math.cos(a)*r,Math.sin(a)*r]});
    O.liston([x,6.02,0],[x,5.78,0],.03,.03,[0,0,1],V);O.prisma(hx(.30),[[5.52,1],[5.55,1.02],[5.66,.55],[5.76,.22],[5.80,.12]],V,{x,base:1});O.prisma(hx(.19),[[5.06,.9],[5.10,1.12],[5.14,1]],V,{x,base:1});
    for(let i=0;i<6;i++){const a=i/6*TAU,c=Math.cos(a)*.185,d=Math.sin(a)*.185;O.liston([x+c,5.12,d],[x+c,5.53,d],.028,.028,[Math.cos(a),0,Math.sin(a)],V)}
    const lz=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.38,6),new THREE.MeshBasicMaterial({color:0xffd9a0}));lz.position.set(x,5.33,0);g.add(lz);gl(g,0xffc77a,3.4,x,5.33,0,.85)}
  yield;pon(g,L,M.L,k+3);yield;pon(g,T,M.L);pon(g,O,M.O);
  /* shimenawa gruesa, con borlas de paja y papeles en zigzag */
  yield;const X=3.32,ry=t=>5.52-.78*(1-t*t),W=[];for(let i=0;i<=14;i++){const t=i/7-1;W.push(new THREE.Vector3(t*X,ry(t),0))}malSoga(g,W,.175);
  const PJ=new Acopio();for(const s of[-1,1]){PJ.torno([[.235,ry(1)-.13],[.255,ry(1)],[.235,ry(1)+.13]].map(([r,y])=>[r+.17,y]),0xcdb97a,16,s*3.70,0)}
  for(const t of[-.5,0,.5]){const y=ry(t);PJ.torno([[.15,y-.98],[.13,y-.75],[.085,y-.36],[.10,y-.28],[.085,y-.20]],0xd3c084,10,t*X,0);PJ.torno([[.105,y-.40],[.115,y-.36],[.105,y-.32]],0xa88f52,10,t*X,0)}
  pon(g,PJ,MT(0xffffff,{vertexColors:true}));for(const t of[-.75,-.25,.25,.75])shide(g,t*X,ry(t)-.13,.05,0,.8);
  /* lo que deja la estación en el tejado */
  yield;const E=new Acopio(),yT=(x,z)=>9.06-Math.max(0,Math.abs(z)-.17)*.50+UP*.95*Math.pow(Math.abs(x)/6.26,2.3);
  if(SN){viga(E,[[8.80,.86],[8.86,.86],[9.06,.44],[9.20,.24],[9.38,.12],[9.38,-.12],[9.20,-.24],[9.06,-.44],[8.86,-.86],[8.80,-.86]],6.28,UP*.95,20,0xf4f8fb,0xe6edf2);viga(E,[[6.52,.17],[6.60,.13],[6.60,-.13],[6.52,-.17]],3.1,0,8,0xf4f8fb,0xe6edf2);
    for(const s of[-1,1])for(const f of[-1,1])viga(E,[[3.42,.34],[3.70,.10],[3.79,.05],[3.79,-.05],[3.70,-.10],[3.42,-.34]],.45,.05,4,0xf4f8fb,0xe6edf2,{x:s*3.9,z:f*2.1})}
  else if(AUT||SPR){const cc=AUT?[0xd9573a,0xe8803a,0xf0b43a]:[0xf3b9c9,0xf7c6d6];for(let i=0;i<46;i++){const x=(hash(k,i+200)*2-1)*5.9,z=(hash(k,i+230)-.5)*1.5,a=hash(k,i+260)*6.28,e=.07+.05*hash(k,i+290),y=yT(x,z)+.045,inc=z?-.5*Math.sign(z):0;
      cara(E,[0,1,2,3].map(q=>{const b=a+q*TAU/4,d=q%2?e:e*.62,u=Math.cos(b)*d,w=Math.sin(b)*d;return[x+u,y+w*inc+.02*(q%2),z+w]}),[0,1,0],cc[i%cc.length])}}
  if(E.I.length)pon(g,E,MT(0xffffff,{vertexColors:true}));
  /* piedras al pie y ondas lentas alrededor de los postes */
  for(const s of[-1,1])for(let i=0;i<5;i++){yield;const a=.5+i*1.25+(s>0?.4:0),r=.38+hash(k,i+s*7+100)*.34,R=.95+hash(k,i+s*9+90)*.5;roca(g,r,0x7d7f7c,s*3.95+Math.cos(a)*R,-.06,Math.sin(a)*R,i+s*3+9,{tipo:'canto',sy:.8,agua:.06,musgo:hash(k,i+s*5+110)>.35?.5:0,verde:MOSS[(i+3)%MOSS.length]})}
  for(const s of[-1,1])for(let j=0;j<2;j++){const rg=new THREE.Mesh(new THREE.RingGeometry(.5,.56,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));
    rg.rotation.x=-Math.PI/2;rg.position.set(s*3.93,.05,0);rg.userData.noMerge=true;g.add(rg);lmAnim.push({b:rg,ph:j*.5+s,fn:t=>{const u=(t*.2+j*.5+(s>0?.3:0))%1,e=1.3+u*2.1;rg.scale.set(e,e,1);rg.material.opacity=.26*(1-u)*(1-u)}})}
  return[[-3.85,0,.75],[3.85,0,.75],...[-1,1].flatMap(s=>[-1,1].map(f=>[s*3.9,f*2.25,.42]))]}

/* ---------- plantas de orilla ---------- */
/* mata de juncos: hojas en cinta que nacen juntas y se abren, con espadañas. H: Hojas compartida */
export function juncos(H,x,y,z,seed,n=16,alto=1.5){const R=azar(seed*3+1),v=SN?[0xb9b08a,0xd9d4b8]:AUT?[0x8d8443,0xc9b063]:[0x4f7a35,0x9cbd58],c0=L3(v[0]),c1=L3(v[1]),e=L3(0x6d4a32),t=L3(SN?0xcfc79f:0x7d9448);
  for(let i=0;i<n;i++){const a=R()*TAU,r=Math.sqrt(R())*.36,l=alto*(.6+R()*.6),k=.08+R()*.30,d=[Math.cos(a)*k,1,Math.sin(a)*k],q=Math.hypot(...d),D=d.map(m=>m/q),b=[x+Math.cos(a)*r,y-.12,z+Math.sin(a)*r],g=R()*TAU,u=[Math.cos(g),0,Math.sin(g)],m=[u[0]*.35,.94,u[2]*.35],w=.022+R()*.016,f=R();
    H.hoja(b,D,u,l,w,m,c0,c1,f,.05);H.hoja(b,D,u.map(q=>-q),l,w,[-m[0],m[1],-m[2]],c0,c1,f,-.05)}
  for(let i=0;i<Math.round(n/6);i++){const a=R()*TAU,r=R()*.3,h=alto*(.95+R()*.3),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;H.pieza(new THREE.CylinderGeometry(.010,.014,h,4,1,true).translate(X,y+h/2-.1,Z),t);H.pieza(new THREE.CapsuleGeometry(.036,.20,2,6).translate(X,y+h-.02,Z),SN?L3(0x8a7660):e)}}
/* sauce llorón: tronco torcido, ramas que suben y se abren, y cortinas de ramillas que caen casi hasta el agua */
export function* sauce(g,x,y,z,lado,seed=5,alt=1){const w=new THREE.Group();w.position.set(x,y,z);g.add(w);const R=azar(seed),mt=MT(0x6a5748,{map:tex('bark')}),V=(a,b,c)=>new THREE.Vector3(a*lado,b,c),H=new Hojas(),ver=SN?[0xb9b5a6,0xe9f0f4]:AUT?[0xa8923c,0xe6c85e]:[0x5c8a3c,0xb5d46c],c0=L3(ver[0]),c1=L3(ver[1]);
  const tubo=(P,r0,r1,n=7,s=10)=>{const cv=new THREE.CatmullRomCurve3(P),t=new THREE.TubeGeometry(cv,s,1,n),p=t.attributes.position,q=new THREE.Vector3();for(let i=0;i<=s;i++){cv.getPointAt(i/s,q);const e=r0+(r1-r0)*Math.pow(i/s,.7);for(let j=0;j<=n;j++){const o=i*(n+1)+j,k=e*(1+.12*Math.sin(j*2.1+i*.9));p.setXYZ(o,q.x+(p.getX(o)-q.x)*k,q.y+(p.getY(o)-q.y)*k,q.z+(p.getZ(o)-q.z)*k)}}t.computeVertexNormals();w.add(new THREE.Mesh(t,mt));return cv};
  tubo([V(-.15,-.5,0),V(0,.3,.05),V(.28,1.5,-.05),V(.22,2.6,.1),V(.55,3.6*alt,0)],.52,.24,9,14);for(let i=0;i<5;i++){const a=i*1.3+.4;tubo([V(0,.35,0),V(Math.cos(a)*.42,.02,Math.sin(a)*.42),V(Math.cos(a)*.95,-.35,Math.sin(a)*.95)],.2,.05,5,5)}yield;
  const nb=9;for(let i=0;i<nb;i++){const a=i/nb*TAU+R()*.4,l=1.7+R()*1.0,h=3.9*alt+R()*1.0,cv=tubo([V(.45,2.9*alt+R()*.7,0),V(.5+Math.cos(a)*l*.42,h+.2,Math.sin(a)*l*.42),V(.5+Math.cos(a)*l*.8,h+.15,Math.sin(a)*l*.8),V(.5+Math.cos(a)*l*1.12,h-.5,Math.sin(a)*l*1.12)],.12,.025,5,8);
    const ns=13;for(let s=0;s<ns;s++){const o=cv.getPointAt(.22+.78*s/(ns-1)),aa=a+(R()-.5)*2.4,ca=Math.cos(aa)*lado,sa=Math.sin(aa),L=(1.9+R()*1.7)*(.8+.3*s/ns),n=Math.round(L/.17),osc=.78+R()*.4;
      for(let j=0;j<n;j++){const t=j/n,yy=o.y-t*L,sep=.32*Math.sqrt(t)+.05*Math.sin(t*7+s),px=o.x+ca*sep,pz=o.z+sa*sep,lf=(j%2?1:-1)*(.35+R()*.3),dx=-sa*lf+ca*.2,dz=ca*lf+sa*.2,q=Math.hypot(dx,1,dz),u=j%3===2?[-ca,.1,-sa]:[ca,.1,sa],m=[ca*.75,.62,sa*.75],k=osc*(.8+.35*(1-t)),A=c0.map(v=>v*k),B=c1.map(v=>v*k);
        H.hoja([px,yy,pz],[dx/q,-1/q,dz/q],u,.31+R()*.12,.045,m,A,B,R(),.06)}}
    if(i%2)yield}
  /* cuerpo de la copa */
  copa(H,[[.95,.5*lado,4.35*alt,0,.6],[.75,1.25*lado,4.2*alt,.55,.6],[.7,-.3*lado,4.25*alt,-.6,.6],[.7,.4*lado,4.2*alt,.95,.55]].map(b=>[...b,c0.map((v,i)=>(v+c1[i])*.5)]),{n:520,l:.42,gor:.17,cae:.8,seed:seed+2,nuc:.55,lo:.7,hi:1.15});yield;
  w.add(new THREE.Mesh(H.geo(),FOLM()));return w}
/* nenúfares: hojas con su corte, borde levantado y nervios, y flores de dos vueltas de pétalos */
export function nenufares(g,L,k){const A=new Acopio(),up=[0,1,0];L.forEach(([x,z,r,fl],i)=>{const a0=hash(k,i+640)*TAU,n=13,ab=.42,y=.035+.004*(i%4),c=[0x5f9a54,0x6fa95a,0x4f8a50,0x7bae5c][i%4],p=(q,e,h)=>{const a=a0+ab/2+(TAU-ab)*q/n;return[x+Math.cos(a)*r*e,y+h,z+Math.sin(a)*r*e]};
    for(let q=0;q<n;q++){const v=q%2?1.06:.92;cara(A,[[x,y,z],p(q,.84,.004),p(q+1,.84,.004)],up,c,v);cara(A,[p(q,.84,.004),p(q,1,.03),p(q+1,1,.03),p(q+1,.84,.004)],up,c,v*.86)}
    if(fl){const X=x+r*.35,Z=z+r*.2;for(const [m,e,h,al,co] of[[8,.17,.07,.35,0xf0a9c0],[8,.12,.15,.8,0xf9d3df]])for(let q=0;q<m;q++){const a=q/m*TAU+(e>.15?0:.4),t=(s,d,H2)=>[X+Math.cos(a+s)*d,y+.03+H2,Z+Math.sin(a+s)*d];for(const d of[[0,1,0],[0,-1,0]])cara(A,[t(0,.02,0),t(.36,e*.6,h*.7),t(0,e,h),t(-.36,e*.6,h*.7)],d,co,q%2?1:.94)}
      A.torno([[.0,y+.06],[.035,y+.07],[.03,y+.12],[0,y+.13]].filter(q=>q[0]>=0),0xe9c04e,7,X,Z)}});
  if(A.I.length){const m=new THREE.Mesh(A.geo(),MT(0xffffff,{vertexColors:true}));m.userData.sinPatina=true;g.add(m)}}

/* ---------- alrededores ---------- */
export function* toriiAdornos(g,k,hwv,gy){const obs=[],M=mats(),H=new Hojas(),L=new Acopio(),O=new Acopio();
  const islet=(cx,cz,r,seed)=>{const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,3),r*.14,1.6/r,seed,.5),veg(MT(MOSS[seed%MOSS.length]),'musgo'));m.scale.set(1.15,.2,.85);m.position.set(cx,.04,cz);m.rotation.y=seed;g.add(m);
    for(let i=0;i<11;i++){const a=i/11*TAU+hash(k,seed+i)*.4,rr=.45+hash(k,seed+i+30)*.35;roca(g,rr*1.1,0x868885,cx+Math.cos(a)*r*1.06,rr*.12,cz+Math.sin(a)*r*.82,seed+i,{tipo:'canto',sy:1.1,agua:-rr*.12,musgo:.55,verde:MOSS[(i+seed)%MOSS.length]})}
    for(const dz of[-1,1])tourou(g,()=>.34,cx,cz+dz*1.15,.95);
    /* lajas de paso entre los dos faroles */
    for(let i=0;i<3;i++)roca(g,.40+.07*hash(seed,i+4),0x9a9894,cx+(i-1)*.74,.40,cz+(hash(seed,i)-.5)*.35,seed+i+40,{tipo:'laja',sy:.3,musgo:.2,verde:MOSS[0]});
    for(let q=0;q<5;q++){const a=1.5+q*.85+seed;juncos(H,cx+Math.cos(a)*r*1.02,.05,cz+Math.sin(a)*r*.9,seed*7+q,14+(q%3)*4,1.2+.3*(q%2))}
    obs.push([cx,cz,r*1.05])};
  islet(-8.6,1.8,2.5,3);yield;islet(8.3,-2,2.3,8);yield;
  /* tamagaki: postes con caperuza y tablillas en punta, entre el pilar y el islote */
  for(const s of[-1,1]){const x0=s*4.75,x1=s*7.0,z=.12;for(let i=0;i<=2;i++){const x=x0+(x1-x0)*i/2;L.prisma(chaf(.23),[[-1.2,1],[1.86,.94]],ROJO,{x,z});L.prisma(chaf(.31,.1),[[1.84,.9],[1.88,1],[1.96,1],[2.10,.12]],NEG,{x,z,base:1});O.prisma(chaf(.25),[[1.70,1],[1.77,1]],0x8a6a3e,{x,z,base:1})}
    for(const y of[.86,1.48])L.liston([x0,y,z],[x1,y,z],.13,.09,[0,0,1],ROJO);
    for(let b=0;b<2;b++)for(let i=1;i<5;i++){const x=x0+(x1-x0)*(b+i/5)/2,a=.055,d=.022,e=1.74+.03*hash(i+b*5,s+2);for(const f of[-1,1])cara(L,[[x-a,.12,z+f*(d+.045)],[x+a,.12,z+f*(d+.045)],[x+a,e-.09,z+f*(d+.045)],[x,e,z+f*(d+.045)],[x-a,e-.09,z+f*(d+.045)]],[0,0,f],ROJO,.95+.1*hash(i,b));
      for(const f of[-1,1])cara(L,[[x+f*a,.12,z-d-.045],[x+f*a,.12,z+d+.045],[x+f*a,e-.09,z+d+.045],[x+f*a,e-.09,z-d-.045]],[f,0,0],ROJO,.8);for(const f of[-1,1])cara(L,[[x,e,z-d-.045],[x,e,z+d+.045],[x+f*a,e-.09,z+d+.045],[x+f*a,e-.09,z-d-.045]],[f,1,0],ROJO,1.05)}
    obs.push([s*5.7,.12,1.2])}
  pon(g,L,M.L,k+11);pon(g,O,M.O);yield;
  if(!SN){const N=[];for(let i=0;i<30;i++){const cx=i%2?-8.6:-13,cz=i%2?1.8:5,a=hash(k,i+600)*TAU,d=3.2+hash(k,i+630)*3.0,x=cx+Math.cos(a)*d*1.3,z=cz+Math.sin(a)*d;if(Math.abs(x)<5.4||x<-hwv+.6)continue;N.push([x,z,.22+hash(k,i+660)*.24,i%5===0])}nenufares(g,N,k)}
  yield;for(let q=0;q<6;q++){const x=-(hwv-.2)+(hash(k,q+820)-.5)*1.2,z=-9+q*3.1;juncos(H,x,Math.max(-.1,gy(x,z)),z,q+60,18,1.5)}
  const jm=new THREE.Mesh(H.geo(),FOLM());g.add(jm);
  yield* sauce(g,-(hwv+.9),gy(-(hwv+.9),-4),-4,1,k+5,1.12);
  /* bruma baja que se desplaza despacio */
  for(let i=0;i<4;i++){const s=spr(0xe3ecf0,11);s.material.blending=THREE.NormalBlending;s.material.opacity=.14;s.material.depthWrite=false;s.userData.noMerge=true;const x0=(i-1.5)*8;s.position.set(x0,.9,-3+hash(k,i+900)*6);g.add(s);
    lmAnim.push({b:s,ph:i*1.7,fn:t=>{s.position.x=x0+Math.sin(t*.09+i*1.7)*3;s.material.opacity=.12+.05*Math.sin(t*.2+i)}})}
  return obs}
