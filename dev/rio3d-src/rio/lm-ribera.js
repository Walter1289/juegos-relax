/* lm-ribera.js — las dos riberas de agua quieta del río.
   · canaveral: cabaña de pescador sobre pilotes con redes y pescado al sol, embarcadero con su barca, cormoranes en sus estacas, cañizo, capilla entre las cañas,
     bancos de limo donde pescan las garzas y un sauce.
   · lotos: islote de Benzaiten con capilla bermellón y puente en arco, pabellón de paja, pasarela en zigzag entre lirios (yatsuhashi) y rodales de loto de verdad:
     hojas en copa con nervios, flores de tres vueltas, capullos y vainas; en otoño e invierno, tallos secos.
   Marco local g del lugar: x a través del río, z a lo largo, agua en y=0. El paso central queda libre. */
import * as THREE from 'three';
import {roca} from './rocas.js';
import {veg} from '../pbr.js';
import {Hojas,azar,FOLM} from '../follaje.js';
import {tex,lumpy} from '../style.js';
import {MT} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {gl,tourou,torii,cyl} from './lm-parts.js';
import {niwaki,chochin} from './lm-deco.js';
import {Acopio,mats,chaf,rect} from './farol.js';
import {capilla,pajizo,cuelga,losa} from './lm-take.js';
import {muelle} from './lm-muelle.js';
import {juncos,sauce,nenufares} from './lm-torii.js';
const NM=SE.name,SN=!!SE.snow,AUT=NM==='Otoño',SPR=NM==='Primavera',TAU=Math.PI*2,SECO=AUT||SN;
const MAD=0x6d5a47,MADO=0x4b3d31,TABL=[0x8a7056,0x7d654d,0x977b5f,0x846c54],ROJO=0xdd5236,NEG=0x2d2927,ORO=0xc79a4c,NIEVE=0xf4f8fb;
const MUS=SN?[0xf1f5f8,0xe6edf2]:[0x5f9a46,0x6fae52],_c=new THREE.Color(),L3=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};
const cara=(A,q,d,col,v=1)=>{const [a,b]=q,c=q[q.length-1],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];A.cara((e[1]*f[2]-e[2]*f[1])*d[0]+(e[2]*f[0]-e[0]*f[2])*d[1]+(e[0]*f[1]-e[1]*f[0])*d[2]<0?q.reverse():q,col,v)};
const grupo=(g,x,y,z,ry=0,e=1)=>{const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;h.scale.setScalar(e);g.add(h);return h};
/* red de malla en rombos que cuelga de un palo: solo líneas, un dibujo */
let _rm=null;function red(h,w,al,comba,x,y,z,ry){const P=[],nx=Math.round(w/.15),ny=Math.round(al/.15),p=(i,j)=>{const u=i/nx,v=j/ny;return[(u-.5)*w*(1-.10*v*Math.sin(u*Math.PI*3)),-v*al-comba*Math.sin(u*Math.PI*2.5+.4)*v*.5-.06*Math.sin(u*Math.PI*5),.10*Math.sin(u*9)*v]};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=(i+j)%2?p(i,j):p(i+1,j),b=(i+j)%2?p(i+1,j+1):p(i,j+1);P.push(...a,...b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));_rm=_rm||(()=>{const m=new THREE.LineBasicMaterial({color:0x4f5752});m.userData.fijo=m.userData.comp=true;return m})();const o=new THREE.LineSegments(g,_rm);o.position.set(x,y,z);o.rotation.y=ry;o.userData.noMerge=true;h.add(o)}
/* islote bajo: limo o musgo con cantos alrededor */
function banco(g,cx,cz,r,seed,col,n=9,sy=.16){const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,3),r*.12,1.6/r,seed,.5),veg(MT(col),SN?'musgo':'hierba'));m.scale.set(1.1,sy,.8);m.position.set(cx,.0,cz);m.rotation.y=seed;g.add(m);
  for(let i=0;i<n;i++){const a=i/n*TAU+hash(seed,i)*.5,rr=.24+hash(seed,i+30)*.34;roca(g,rr*1.1,0x868885,cx+Math.cos(a)*r*1.04,rr*.08,cz+Math.sin(a)*r*.8,seed+i,{tipo:'canto',sy:.9,agua:-rr*.08,musgo:.5,verde:MUS[i%2]})}}

/* ---------- cañaveral ---------- */
/* cabaña: ancho x, fondo z; el frente (galería) mira a +z */
function* cabana(h,k){const L=new Acopio(),S=new Acopio(),T=new Acopio(),R=(i,j=0)=>hash(k*5+i,j+31),W=2.1,D=1.6,Y=.86;
  for(const x of[-W,0,W])for(const z of[-D,D,D+1.15]){S.prisma(rect(.2,.2,.04),[[-.5,1.1],[.12,1],[.16,.9]],0x93918a,{x,z});L.prisma(chaf(.17),[[.14,1],[z>D?Y+1.95:Y,.96]],MAD,{x,z:z>D?z-.12:z,tapa:0})}
  for(const z of[-D,0,D,D+1])L.liston([-W-.15,Y-.12,z],[W+.15,Y-.12,z],.14,.16,[0,1,0],MADO);
  for(let i=0;i<18;i++){const x=-W-.1+(i+.5)*(W*2+.2)/18;L.liston([x,Y,-D-.08],[x,Y,D+1.14+R(i)*.03],.236,.05,[0,1,0],TABL[(R(i,1)*4)|0],.84+.26*R(i,2))}yield;
  /* paredes: tabla solapada, con esquineros; delante, puerta corredera, ventana de papel encendida y cortinilla */
  for(let j=0;j<8;j++){const y=Y+.14+j*.245,t=e=>TABL[(R(j*4+e,5)*4)|0],v=e=>.78+.24*R(j*4+e,6);L.liston([-W,y,-D],[W,y,-D],.262,.05,[0,.12,-1],t(0),v(0));for(const s of[-1,1])L.liston([s*W,y,-D],[s*W,y,D],.262,.05,[s,.12,0],t(1),v(1+s));
    if(j<2||j>6)L.liston([-.1,y,D],[W,y,D],.262,.05,[0,.12,1],t(3),v(3));else{L.liston([-.1,y,D],[.35,y,D],.262,.05,[0,.12,1],t(3),v(3));L.liston([1.72,y,D],[W,y,D],.262,.05,[0,.12,1],t(2),v(2))}
    L.liston([-W,y,D],[-1.35,y,D],.262,.05,[0,.12,1],t(2),v(2))}
  for(const [x,z] of[[-W,-D],[W,-D],[-W,D],[W,D],[-1.35,D],[-.1,D]])L.prisma(chaf(.15),[[Y,1],[Y+2.05,1]],MADO,{x,z,tapa:0});yield;
  L.liston([-1.35,Y+1.86,D+.04],[-.1,Y+1.86,D+.04],.14,.1,[0,0,1],MADO);cara(L,[[-1.35,Y,D-.12],[-.1,Y,D-.12],[-.1,Y+1.9,D-.12],[-1.35,Y+1.9,D-.12]],[0,0,1],0x241c17);
  for(let i=0;i<6;i++)L.liston([-1.28+i*.115,Y+.04,D-.02],[-1.28+i*.115,Y+1.78,D-.02],.11,.03,[0,0,1],TABL[i%4],.8);
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(1.36,1.0),new THREE.MeshBasicMaterial({color:0xe6b578}));p.position.set(1.035,Y+1.12,D+.0);h.add(p);for(let i=0;i<=7;i++)L.liston([.36+i*.193,Y+.6,D+.02],[.36+i*.193,Y+1.64,D+.02],i%7?.022:.06,.03,[0,0,1],MADO,1,1);for(const y of[.6,.95,1.3,1.64])L.liston([.36,Y+y,D+.025],[1.71,Y+y,D+.025],y===.6||y===1.64?.07:.022,.03,[0,0,1],MADO,1,1)}
  for(let i=0;i<4;i++)cara(L,[[-1.30+i*.295,Y+1.80,D+.10],[-1.03+i*.295,Y+1.80,D+.10],[-1.04+i*.295,Y+1.22+R(i,9)*.03,D+.13],[-1.29+i*.295,Y+1.22,D+.12]],[0,0,1],0x31466f,.95+.1*(i%2));
  /* galería: viga, barandal bajo a un lado, varal con pescado y red al sol */
  L.liston([-W-.3,Y+1.95,D+1.03],[W+.3,Y+1.95,D+1.03],.15,.15,[0,0,1],MAD);for(const s of[-1,1])L.liston([s*W,Y+2.02,-D-.2],[s*W,Y+2.02,D+1.2],.14,.14,[0,1,0],MAD);
  L.liston([-W+.1,Y+1.62,D+.98],[.4,Y+1.62,D+.98],.045,.045,[0,0,1],0xa9b06a);const F=new Acopio();for(let i=0;i<8;i++){const x=-W+.32+i*.29,y=Y+1.58,l=.30+.07*R(i,12),c=[0xb9c0c4,0xc9b89a,0xa7b2b8][i%3];for(const s of[-1,1]){const p=(a,b)=>[x+a,y-b,D+.98+s*.028*(b>.02&&b<l*.9?1:.2)];cara(F,[p(0,.0),p(.045,l*.28),p(.032,l*.62),p(.008,l*.84),p(-.03,l*.62),p(-.04,l*.28)],[0,0,s],c);cara(F,[p(.008,l*.80),p(.055,l),p(-.045,l)],[0,0,s],c,.8)}}yield;
  {const m=new THREE.Mesh(F.geo(),MT(0xffffff,{vertexColors:true}));m.userData.sinPatina=true;h.add(m)}
  red(h,2.9,1.5,.25,W+.62,Y+1.62,.1,Math.PI/2);L.prisma(chaf(.09),[[-.5,1],[Y+1.75,.9]],MAD,{x:W+.62,z:-1.5});L.prisma(chaf(.09),[[-.5,1],[Y+1.75,.9]],MAD,{x:W+.62,z:1.7});L.liston([W+.62,Y+1.64,-1.6],[W+.62,Y+1.64,1.8],.055,.055,[1,0,0],0xa9b06a);
  /* nasas, cubo y remos apoyados */
  for(const [x,z,r,a] of[[1.55,D+.62,.24,.5],[1.0,D+.72,.2,.42]])for(let i=0;i<7;i++)T.torno([[r*(.82+.18*Math.sin(i/6*3.1)),Y+.03+i*a/7],[r*(.86+.18*Math.sin(i/6*3.1)),Y+.05+i*a/7],[r*(.84+.18*Math.sin((i+1)/6*3.1)),Y+.03+(i+1)*a/7]],i%2?0xb08d5a:0x8f7044,12,x,z);
  for(const e of[0,.16])L.liston([-W-.12-e*.3,Y-.7,-.5+e],[-W-.10,Y+1.7,-.2+e],.05,.04,[-1,0,0],0x9a7a56);
  for(let i=0;i<3;i++)losa(S,-.95,.25,D+1.25+i*.34,D+1.62+i*.34,Y-.25-i*.24,.5,0xa09c92,.95-i*.03);yield;
  pajizo(T,L,5.9,5.9,Y+2.08,2.0,{z:.5,seed:k,cum:2.0});cuelga(h,L,S,null,T);yield;
  if(SN){const N=new Acopio(),y=Y+2.62;for(const s of[-1,1]){cara(N,[[-2.6,y,.5+s*2.6],[2.6,y,.5+s*2.6],[1.0,y+1.72,.5+s*.35],[-1.0,y+1.72,.5+s*.35]],[0,1,s],NIEVE);cara(N,[[s*2.6,y,-2.1],[s*2.6,y,3.1],[s*1.0,y+1.72,.85],[s*1.0,y+1.72,.15]],[s,1,0],NIEVE,.96)}h.add(new THREE.Mesh(N.geo(),MT(0xffffff,{vertexColors:true})))}
  chochin(h,1.75,Y+1.55,D+1.0,0xd9453a,.95,false);gl(h,0xffc77a,3.2,1.75,Y+1.55,D+1.0,.8)}
/* cormorán posado (alas: secándolas al viento). Mira a +z, patas en y=0 */
function cormoran(par,x,y,z,ry,alas,e=1){const h=grupo(par,x,y,z,ry,e),N=0x23272c,P=0x39403c,M=(g,c)=>{const m=new THREE.Mesh(g,MT(c));h.add(m);return m},V=(a,b,c)=>new THREE.Vector3(a,b,c);
  const b=M(new THREE.LatheGeometry([[0,-.34],[.05,-.30],[.10,-.18],[.135,-.02],[.13,.10],[.09,.21],[.045,.27]].map(p=>new THREE.Vector2(...p)),10),N);b.position.set(0,.27,-.02);b.rotation.x=.42;b.scale.set(.95,1,1);
  const nk=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.48,.08),V(0,.60,.16),V(0,.70,.12),V(0,.80,.07),V(0,.88,.10)]),10,.042,7);M(nk,N);
  const c=M(new THREE.SphereGeometry(.055,9,7),N);c.scale.set(.85,.85,1.3);c.position.set(0,.90,.125);const g=M(new THREE.SphereGeometry(.042,8,6),0xe9dcc0);g.scale.set(.9,.8,1.1);g.position.set(0,.875,.145);
  const pk=M(new THREE.CylinderGeometry(.008,.022,.15,6),0xc9a24a);pk.position.set(0,.895,.255);pk.rotation.x=Math.PI/2+.08;const gn=M(new THREE.SphereGeometry(.012,5,4),0x8a6a30);gn.position.set(0,.882,.33);
  const co=new Acopio();cara(co,[[-.04,.10,-.13],[.04,.10,-.13],[.085,-.18,-.30],[0,-.21,-.32],[-.085,-.18,-.30]],[0,.4,-1],N);cara(co,[[-.04,.09,-.12],[.04,.09,-.12],[.085,-.19,-.29],[0,-.22,-.31],[-.085,-.19,-.29]],[0,-.4,1],N,.7);
  for(const s of[-1,1]){for(const f of[-1,1])cara(co,[[s*.05,0,.02],[s*.05+.03*s,0,.10],[s*.05-.01*s,0,.11],[s*.02,0,.03]],[0,f,0],0x2a2622);co.liston([s*.05,0,.01],[s*.055,.10,0],.022,.022,[0,0,1],0x2a2622);
    if(alas){const n=8;for(let i=0;i<n;i++){const t=i/(n-1),r0=[s*(.09+.42*t),.47+.13*t,-.02-.02*t],l=.27+.06*Math.sin(t*3.1),a=.22+t*.95,d=[s*Math.sin(a)*l,-Math.cos(a)*l,-.05],w=.045,q=[[r0[0]-w,r0[1],r0[2]],[r0[0]+w,r0[1]+.01,r0[2]],[r0[0]+d[0]+w*.7,r0[1]+d[1],r0[2]+d[2]],[r0[0]+d[0]-w*.4,r0[1]+d[1]-.02,r0[2]+d[2]]];for(const f of[-1,1])cara(co,q.map(p=>[p[0],p[1],p[2]+f*.006+i*.002*f]),[0,0,f],i%2?N:P)}co.liston([s*.07,.47,-.01],[s*.54,.61,-.03],.045,.05,[0,0,1],N)}
    else{const w=M(new THREE.SphereGeometry(.13,9,7),P);w.scale.set(.32,.55,1.55);w.position.set(s*.105,.27,-.06);w.rotation.set(1.02,0,s*.10)}}
  const m=new THREE.Mesh(co.geo(),MT(0xffffff,{vertexColors:true}));m.userData.sinPatina=true;h.add(m);return h}
export function* canaveral(g,{k,hwv,gy}){const M=mats(),sd=hash(k,19)>.5?1:-1,H=new Hojas(),L=new Acopio(),O=g.userData.obs=g.userData.obs||[];
  /* cabaña y embarcadero */
  {const x=sd*(hwv+4.1),z=-17.6;yield* cabana(grupo(g,x,gy(x,z)-.1,z,-sd*Math.PI/2),k)}yield;
  {const lz=-14.4,dk=grupo(g,sd*(hwv-3.2),.35,lz);yield* muelle(dk,{sd,suelo:(u,z)=>gy(sd*(hwv-3.2)+sd*u,lz+sd*z)-.35,seed:k*31+19,mece:true});O.push(sd>0?[hwv-6.1,hwv+2,lz-1.3,lz+1.3]:[-hwv-2,-(hwv-6.1),lz-1.3,lz+1.3],...[-1.8,-.4,1].map(u=>[sd*(hwv-3.2+u),lz+sd*1.98,.75]))}yield;
  /* estacas de pesca atadas de dos en dos, con cormoranes */
  const bz=[-6.2,-4.2,-1.6,1.6,4.2,7.4];for(let i=0;i<bz.length;i++){const x=-sd*(hwv-4.0-hash(k,i+300)*1.4),z=bz[i],hh=1.25+hash(k,i+320)*.75,r=.062;
    for(let j=0;j<5;j++){const a=-1.4+(hh+1.4)*j/5,b=-1.4+(hh+1.4)*(j+1)/5;L.torno([[r*1.0,a],[r*.95,(a+b)/2],[r*1.02,b-.02],[r*1.12,b]],a<.1?0x4f4a34:[0x9a9458,0xa89c62][j%2],8,x,z)}L.torno([[r,hh-.001],[0,hh+.01]],0x7a7048,8,x,z);
    if(i%2===0){const z2=bz[i+1],x2=-sd*(hwv-4.0-hash(k,i+301)*1.4),h2=1.25+hash(k,i+321)*.75,y=Math.min(hh,h2)-.18;L.liston([x,y,z],[x2,y-.03,z2],.05,.05,[0,1,0],0x9a9458);for(const [a,b] of[[x,z],[x2,z2]])for(let q=0;q<3;q++)L.torno([[.075,y-.05+q*.03],[.088,y-.035+q*.03],[.075,y-.02+q*.03]],0xcdb97a,8,a,b)}
    if(i!==3){cormoran(g,x,hh+.01,z,hash(k,i+330)*6.28,i%3===1,1.12)}yield}
  {const z=(bz[2]+bz[3])/2,x=-sd*(hwv-4.7);void z;void x}
  /* cañizo (yoshizu): cañas atadas una a una, apoyadas en un bastidor */
  for(let p=0;p<4;p++){const z0=12+p*1.72,x=-sd*(hwv+2.1+(p%2)*.18),y=gy(x,z0+.8)-.1,al=2.05;for(let i=0;i<24;i++){const z=z0+i*.067,e=al*(.95+.09*hash(i+p*30,k)),q=.09*hash(i,p+3);L.liston([x-sd*.0,y,z],[x-sd*.42,y+e,z+q*.2],.052,.045,[sd,.2,0],[0xc9ac66,0xb79a55,0xd6bd7c,0xa98f50][(hash(i+p*24,7)*4)|0],.85+.25*hash(i,p),0)}
    for(const t of[.18,.52,.86])L.liston([x-sd*(.42*t-.035),y+al*t,z0-.03],[x-sd*(.42*t-.035),y+al*t,z0+1.62],.05,.03,[sd,.2,0],0x5f4d36);for(const e of[.1,1.5])L.liston([x-sd*.95,y,z0+e],[x-sd*.40,y+al*.93,z0+e],.07,.07,[-sd,0,0],MAD);yield}
  /* capilla entre las cañas, con su torii y dos faroles */
  {const x=-sd*(hwv+5.2),z=-3,y=gy(x,z),h=grupo(g,x,y+.05,z,0,.44);yield* capilla(h,0,0,0,sd*Math.PI/2,k+3);yield;const t=grupo(g,x+sd*3.0,gy(x+sd*3.0,z)-.05,z,Math.PI/2);torii(t,0,0,0,.42,0xd04a32);for(const s of[-1,1])tourou(g,gy,x+sd*1.9,z+s*1.7,.62)}yield;
  /* bancos de limo, un tronco varado y las matas verdes al pie de las cañas secas */
  const LIM=SN?0xe6edf2:0x9aa05c;banco(g,sd*(hwv-4.6),5.5,1.7,k+7,LIM);banco(g,-sd*(hwv-4.3),23,2.0,k+12,LIM);yield;
  {const V=[[-1.6,.0,.2],[-.6,.22,0],[.5,.30,-.12],[1.5,.16,.05],[2.1,-.12,.3]].map(a=>new THREE.Vector3(...a)),h=grupo(g,sd*(hwv-4.9),0,10.5,.5),bk=MT(0x7a6a58,{map:tex('bark')});h.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V),12,.20,9),bk));h.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.5,.3,-.1],[.8,.72,-.25],[.75,1.05,-.6]].map(a=>new THREE.Vector3(...a))),6,.07,6),bk));cormoran(h,.0,.45,-.05,2.2,false,1.1);O.push([sd*(hwv-4.9),10.5,1.6])}
  for(let i=0;i<30;i++){const s=i%2?1:-1,z=(hash(k,i+410)-.5)*62,x=s*(hwv-.6-hash(k,i+430)*2.2);if(s===sd&&z<-10.5&&z>-24||s===-sd&&z>-8.5&&z<9)continue;juncos(H,x,Math.max(-.12,gy(x,z)),z,k*9+i,13,1.35);if(i%6===5)yield}
  for(const [x,z] of[[sd*(hwv-4.6),5.5],[-sd*(hwv-4.3),23]])for(let q=0;q<4;q++)juncos(H,x+Math.cos(q*1.7)*1.3,.08,z+Math.sin(q*1.7)*1.0,k+q*5+Math.round(z),11,1.1);yield;
  g.add(new THREE.Mesh(H.geo(),FOLM()));{const m=new THREE.Mesh(L.geo(),M.L);m.userData.sinPatina=true;g.add(m)}yield;
  if(!SN){const N=[];for(let i=0;i<16;i++){const a=hash(k,i+600)*TAU,d=2.2+hash(k,i+630)*2,c=i%2?[sd*(hwv-4.6),5.5]:[-sd*(hwv-4.3),23];N.push([c[0]+Math.cos(a)*d,c[1]+Math.sin(a)*d*1.2,.2+hash(k,i+660)*.2,i%5===0])}nenufares(g,N,k)}
  yield* sauce(g,sd*(hwv+1.3),gy(sd*(hwv+1.3),13),13,-sd,k+9,1.05)}

/* ---------- lotos ---------- */
/* hoja en copa sobre su tallo: dos anillos con nervios, borde ondulado; se ve por las dos caras */
function hojaLoto(H,x,y,z,r,al,seed,seca){const R=azar(seed),n=14,a0=R()*TAU,ix=(R()-.5)*.35,iz=(R()-.5)*.35,X=x+ix*al*.5,Z=z+iz*al*.5,Y=y+al,f=R()*14|0,on=.05+R()*.05,cop=seca?-.55:.10+R()*.16;
  const cc=L3(seca?0x9a7f4f:[0x4f9a5c,0x5fa866,0x448a55][seed%3]),cb=L3(seca?0x6f5636:0x7cc07c),env=L3(seca?0x7a6340:0x9fc694),ner=L3(seca?0x5a4630:0x8fcc88);
  const pt=(i,e)=>{const a=a0+i/n*TAU,w=e>.9?on*Math.sin(i*2.7+seed)*r*1.4:0,q=r*e*(e>.9?1+.05*Math.sin(i*1.9+seed):1);return[X+Math.cos(a)*q,Y+cop*r*e*e+w+(Math.cos(a)*ix+Math.sin(a)*iz)*q,Z+Math.sin(a)*q]},nor=i=>{const a=a0+i/n*TAU;return[-Math.cos(a)*cop*.9-ix,1,-Math.sin(a)*cop*.9-iz]};
  for(const s of[1,-1]){const c=(i,e)=>s<0?env:e<.6?(i%2?cc:ner):(i%2?cc.map((v,q)=>(v+cb[q])/2):cb),V=(p,m,co,h)=>H.v(p[0],p[1]-(s<0?.004:0),p[2],m[0]*s,m[1]*s,m[2]*s,co,f+h),o=V([X,Y-.02,Z],[0,1,0],s>0?ner:env,.1),A=[],B=[];for(let i=0;i<n;i++){A.push(V(pt(i,.52),nor(i),c(i,.5),.3));B.push(V(pt(i,1),nor(i),c(i,1),.5))}
    for(let i=0;i<n;i++){const j=(i+1)%n,T=[[o,A[j],A[i]],[A[i],A[j],B[j]],[A[i],B[j],B[i]]];for(const t of T)s>0?H.I.push(...t):H.I.push(t[0],t[2],t[1])}}
  H.pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x,y-.4,z),new THREE.Vector3(x+(X-x)*.3,y+al*.5,z+(Z-z)*.3),new THREE.Vector3(X,Y-.02,Z)]),4,.017,4),L3(seca?0x7a6644:0x5c8f52))}
/* flor: tres vueltas de pétalos (ab: cuánto se abre, 0 capullo … 1 plena), receptáculo al centro */
function florLoto(H,x,y,z,al,seed,ab,e=1){const R=azar(seed),Y=y+al,ix=(R()-.5)*.2,X=x+ix*al,Z=z+(R()-.5)*.2*al,bl=seed%4===0,c0=L3(bl?0xfbf3e4:0xfbe3ea),c1=L3(bl?0xf6c9d6:0xe8739f),f=R();
  H.pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x,y-.4,z),new THREE.Vector3((x+X)/2,y+al*.5,(z+Z)/2),new THREE.Vector3(X,Y,Z)]),4,.016,4),L3(0x5c8f52));
  for(const [n,l,w,op,o] of ab>.3?[[8,.30,.088,1.12,0],[8,.27,.080,.72,.39],[6,.22,.066,.34,.2]]:[[6,.27,.085,.16,0]])for(let i=0;i<n;i++){const a=i/n*TAU+o,t=op*(ab>.3?ab:1)+(R()-.5)*.08,s=Math.sin(t),c=Math.cos(t),d=[Math.cos(a)*s,c,Math.sin(a)*s],u=[Math.cos(a)*c,-s,Math.sin(a)*c],b=[X+Math.cos(a)*.035*e,Y,Z+Math.sin(a)*.035*e],m=[Math.cos(a)*.3,.95,Math.sin(a)*.3];
    H.hoja(b,d,u,l*e,w*e,m,c0,c1,f,.20);H.hoja(b,d,u.map(v=>-v),l*e,w*e,m,c0,c1,f,-.20)}
  if(ab>.3)H.pieza(new THREE.CylinderGeometry(.055*e,.025*e,.07*e,8).translate(X,Y+.05*e,Z),L3(0xe2c553))}
function vaina(H,x,y,z,al,seed){const R=azar(seed),dx=(R()-.5)*.5,dz=(R()-.5)*.5,V=(a,b,c)=>new THREE.Vector3(a,b,c),q=[V(x,y-.4,z),V(x+dx*.2,y+al*.7,z+dz*.2),V(x+dx*.6,y+al,z+dz*.6),V(x+dx,y+al*.82,z+dz)];H.pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),7,.014,4),L3(0x7a6644));H.pieza(new THREE.CylinderGeometry(.03,.09,.10,8).translate(x+dx,y+al*.80,z+dz),L3(0x5f4d33))}
/* mata de lirios: hojas en espada y flores moradas de seis piezas */
function lirios(H,x,y,z,seed,n=9){const R=azar(seed),v=SN?[0xb9b08a,0xd9d4b8]:AUT?[0x9a8a48,0xcdb768]:[0x3f7a4a,0x8fc27a],c0=L3(v[0]),c1=L3(v[1]);
  for(let i=0;i<n;i++){const a=R()*TAU,r=R()*.22,l=.62+R()*.38,k=.12+R()*.28,q=Math.hypot(1,k),d=[Math.cos(a)*k/q,1/q,Math.sin(a)*k/q],g=R()*TAU,u=[Math.cos(g),0,Math.sin(g)],b=[x+Math.cos(a)*r,y-.08,z+Math.sin(a)*r],m=[u[0]*.3,.95,u[2]*.3],f=R();H.hoja(b,d,u,l,.030,m,c0,c1,f,.04);H.hoja(b,d,u.map(w=>-w),l,.030,m,c0,c1,f,-.04)}
  if(!SECO)for(let i=0;i<2;i++){const a=R()*TAU,X=x+Math.cos(a)*.14,Z=z+Math.sin(a)*.14,Y=y+.78+R()*.22,f=R(),p=[L3(0xe8c65a),L3(seed%3?0x6b4bb0:0x8f7bd0)],q=[L3(0x9a86dc),L3(0x5a3fa0)];H.pieza(new THREE.CylinderGeometry(.009,.011,Y-y,4,1,true).translate(X,(Y+y)/2,Z),c0);
    for(let j=0;j<6;j++){const b=j/6*TAU+a,ca=j%2,d=ca?[Math.cos(b)*.92,-.38,Math.sin(b)*.92]:[Math.cos(b)*.35,.94,Math.sin(b)*.35],u=ca?[Math.cos(b)*.38,.92,Math.sin(b)*.38]:[Math.cos(b)*.94,-.35,Math.sin(b)*.94],C=ca?p:q;H.hoja([X,Y,Z],d,u,ca?.15:.11,ca?.045:.022,[0,1,0],C[0],C[1],f,.22);H.hoja([X,Y,Z],d,u.map(w=>-w),ca?.15:.11,ca?.045:.022,[0,1,0],C[0],C[1],f,-.22)}}}
/* la capilla de siempre, lacada: la madera pasa a bermellón y conserva sus claros y oscuros */
function lacar(h,yMax){const m=mats().L,r=L3(ROJO);h.traverse(o=>{if(!o.isMesh||o.material!==m)return;const P=o.geometry.attributes.position,C=o.geometry.attributes.color;for(let i=0;i<P.count;i++){if(P.getY(i)>yMax)continue;const l=(C.getX(i)*.3+C.getY(i)*.59+C.getZ(i)*.11)/.13,k=Math.min(1.25,.35+l*.62);if(l<.55)C.setXYZ(i,r[0]*.20,r[1]*.45,r[2]*.7);else C.setXYZ(i,r[0]*k,r[1]*k,r[2]*k)}})}
/* puente en arco (soribashi) a lo largo de x */
function* arco(g,xa,xb,z,y0,al){const L=new Acopio(),O=new Acopio(),n=24,s=Math.sign(xb-xa),W=.78,y=t=>y0+al*Math.sin(t*Math.PI),X=t=>xa+(xb-xa)*t;
  for(let i=0;i<n;i++){const t=(i+.5)/n,e=Math.abs(xb-xa)/n,t0=i/n,t1=(i+1)/n,d=(y(t1)-y(t0))/2,h=e/2-.012;for(const [q,dy,sg] of[[1,0,1],[0,-.07,-1]])cara(L,[[X(t)-h,y(t)+dy-d*s,z-W],[X(t)+h,y(t)+dy+d*s,z-W],[X(t)+h,y(t)+dy+d*s,z+W],[X(t)-h,y(t)+dy-d*s,z+W]],[0,sg,0],TABL[(hash(i,77)*4)|0],q?1.05:.6);for(const f of[-1,1])cara(L,[[X(t)-h,y(t)-.07-d*s,z+f*W],[X(t)+h,y(t)-.07+d*s,z+f*W],[X(t)+h,y(t)+d*s,z+f*W],[X(t)-h,y(t)-d*s,z+f*W]],[0,0,f],MAD);
    for(const f of[-1,1]){L.liston([X(t0),y(t0)-.17,z+f*.58],[X(t1),y(t1)-.17,z+f*.58],.12,.2,[0,1,0],ROJO,.8);L.liston([X(t0),y(t0)+.68,z+f*W],[X(t1),y(t1)+.68,z+f*W],.09,.075,[0,1,0],ROJO);L.liston([X(t0),y(t0)+.38,z+f*W],[X(t1),y(t1)+.38,z+f*W],.05,.05,[0,1,0],ROJO)}}yield;
  for(let i=0;i<=4;i++)for(const f of[-1,1]){const t=.02+.96*i/4,p=i%4===0;L.prisma(chaf(p?.15:.10),[[y(t)-.18,1],[y(t)+(p?.84:.70),1]],ROJO,{x:X(t),z:z+f*W});if(p)O.torno([[.085,y(t)+.82],[.085,y(t)+.88],[.05,y(t)+.91],[.078,y(t)+.98],[.055,y(t)+1.06],[0,y(t)+1.11]],ORO,10,X(t),z+f*W)}
  for(const t of[.32,.68]){for(const f of[-1,1])L.prisma(chaf(.17),[[-1.6,1],[.25,1],[y(t)-.2,.95]],0x7a3a2c,{x:X(t),z:z+f*.56,tapa:0});L.liston([X(t),y(t)-.34,z-.8],[X(t),y(t)-.34,z+.8],.16,.16,[0,1,0],ROJO,.85)}
  if(SN)for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n;cara(L,[[X(t0),y(t0)+.02,z-.6],[X(t1),y(t1)+.02,z-.6],[X(t1),y(t1)+.02,z+.6],[X(t0),y(t0)+.02,z+.6]],[0,1,0],NIEVE)}
  const M=mats();for(const [A,m] of[[L,M.L],[O,M.O]]){const q=new THREE.Mesh(A.geo(),m);q.userData.sinPatina=true;g.add(q)}}
export function* lotos(g,{k,hwv,gy}){const M=mats(),sd=hash(k,23)>.5?1:-1,obs=[],H=new Hojas(),cx=sd*(hwv-6.2),cz=-5,r=3.6;
  /* islote de Benzaiten */
  {const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,3),r*.09,1.6/r,5,.5),veg(MT(SN?0xe6edf2:0x6a9a4a),'musgo'));m.scale.set(1.02,.24,.9);m.position.set(cx,0,cz);g.add(m);for(let i=0;i<16;i++){const a=i/16*TAU,rr=.5+hash(k,i+400)*.42;roca(g,rr,0x7f827e,cx+Math.cos(a)*r*1.03,rr*.06,cz+Math.sin(a)*r*.92,i+400,{tipo:'canto',sy:1,agua:-rr*.06,musgo:.55,verde:MUS[i%2]});if(i%5===4)yield}
    const ry=-sd*Math.PI/2+sd*.62,F=[Math.sin(ry),Math.cos(ry)],h=grupo(g,cx+sd*.75,.62,cz-.55,0,.50);yield* capilla(h,0,0,0,ry,k+5);lacar(h,2.95);yield;
    const T=grupo(g,cx+F[0]*4.9,-.45,cz+F[1]*4.6,ry);torii(T,0,0,0,.62,0xd04a32,{water:true});obs.push([cx+F[0]*4.9,cz+F[1]*4.6,1.5]);
    for(const s of[-1,1])tourou(g,()=>.58,cx+F[0]*2.1+F[1]*s*1.35,cz+F[1]*2.1-F[0]*s*1.35,.72);yield;
    niwaki(g,cx-sd*.4,.45,cz-2.25,k+4,.95);for(let i=0;i<5;i++)juncos(H,cx+Math.cos(i*1.3+2)*r*1.05,.08,cz+Math.sin(i*1.3+2)*r*.95,k+i*7,11,1.0);obs.push([cx,cz,r*1.08])}yield;
  {const xa=sd*(hwv+1.1);yield* arco(g,xa,cx+sd*(r*.86),cz+1.35,.62,1.05)}
  /* pabellón de paja (azumaya): solera de piedra, cuatro postes, banco corrido y farol */
  {const x=-sd*(hwv+3.4),z=1.5,h=grupo(g,x,gy(x,z),z,sd*Math.PI/2),L=new Acopio(),S=new Acopio(),T=new Acopio();S.prisma(rect(2.15,1.75,.03),[[-.8,1],[.16,1]],0x6d6c64);for(let i=0;i<5;i++)for(let j=0;j<4;j++)losa(S,-2.15+i*.86+.01,-2.15+(i+1)*.86-.01,-1.75+j*.875+.01,-1.75+(j+1)*.875-.01,.21+.012*hash(i,j),.1,[0x9b9a90,0x8d8d84,0xa6a297][(hash(i*5+j,k)*3)|0],.9+.2*hash(i,j+9),.022);
    for(const a of[-1,1])for(const b of[-1,1]){S.prisma(rect(.21,.21,.03),[[.18,1.1],[.34,.9]],0x9a988c,{x:a*1.72,z:b*1.32});L.prisma(chaf(.19),[[.32,1],[2.62,.92]],MAD,{x:a*1.72,z:b*1.32,tapa:0});L.liston([a*1.68,2.2,b*1.32],[a*1.15,2.52,b*1.32],.09,.08,[0,0,b],MADO);L.liston([a*1.72,2.2,b*1.28],[a*1.72,2.52,b*.75],.09,.08,[a,0,0],MADO)}yield;
    for(const b of[-1,1]){L.liston([-2.1,2.58,b*1.32],[2.1,2.58,b*1.32],.18,.15,[0,1,0],MAD);L.liston([b*1.72,2.66,-1.75],[b*1.72,2.66,1.75],.17,.14,[0,1,0],MAD)}
    for(let q=0;q<3;q++)L.liston([-1.62,.66,-1.24+q*.15],[1.62,.66,-1.24+q*.15],.14,.05,[0,1,0],TABL[q]);for(const a of[-1.3,0,1.3])L.liston([a,.22,-1.1],[a,.64,-1.1],.12,.3,[1,0,0],MADO);for(let i=0;i<15;i++)L.liston([-1.6+i*.229,.72,-1.34],[-1.6+i*.229,1.25,-1.40],.05,.03,[0,0,1],MADO,1);L.liston([-1.7,1.27,-1.40],[1.7,1.27,-1.40],.09,.06,[0,1,0],MAD);
    pajizo(T,L,5.0,4.3,2.72,1.65,{seed:k+3,cum:1.2,hil:7});cuelga(h,L,S,null,T);yield;chochin(h,0,2.15,0,0xffd59a,1.05,false);gl(h,0xffc77a,3.6,0,2.15,0,.85);tourou(g,gy,x,z-3.6,.85);obs.push([x,z,2.1])}yield;
  /* pasarela en zigzag entre los lirios */
  {const L=new Acopio(),P=[[1.5,6.2],[-1.1,6.8],[-1.5,9.4],[-4.0,10.0],[-4.4,12.8],[-1.6,13.5],[1.6,15.2]].map(([a,z])=>[-sd*(hwv+a),z]),Y=.46;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],l=Math.hypot(bx-ax,bz-az),d=[(bx-ax)/l,(bz-az)/l],n=[-d[1],d[0]],ya=Math.max(Y,gy(ax,az)+.06),yb=Math.max(Y,gy(bx,bz)+.06);
      for(const s of[-1,1]){const o=s*.235,c=TABL[(hash(i,s+5)*4)|0];L.liston([ax-d[0]*.22+n[0]*o,ya+(i%2)*.055,az-d[1]*.22+n[1]*o],[bx+d[0]*.22+n[0]*o,yb+(i%2)*.055,bz+d[1]*.22+n[1]*o],.44,.055,[0,1,0],c,.95+.15*hash(i,s));if(SN)L.liston([ax+n[0]*o,ya+.045+(i%2)*.055,az+n[1]*o],[bx+n[0]*o,yb+.045+(i%2)*.055,bz+n[1]*o],.36,.03,[0,1,0],NIEVE)}
      if(i){for(const s of[-1,1])L.torno([[.078,-1.6],[.075,.08],[.07,.12],[.068,Y+.26],[.05,Y+.30],[0,Y+.31]],i%2?0x6d5a47:0x5f4e3e,9,ax+n[0]*s*.56,az+n[1]*s*.56);L.liston([ax-n[0]*.62,ya-.09,az-n[1]*.62],[ax+n[0]*.62,ya-.09,az+n[1]*.62],.11,.10,[0,1,0],MADO)}
      const m=Math.round(l*1.5);for(let q=0;q<m;q++){const t=(q+.5)/m,s=q%2?1:-1,e=.75+hash(k,i*9+q)*.8,x=ax+(bx-ax)*t+n[0]*s*e,z=az+(bz-az)*t+n[1]*s*e;lirios(H,x,Math.max(-.02,gy(x,z)),z,k*7+i*13+q)}yield}
    const m=new THREE.Mesh(L.geo(),M.L);m.userData.sinPatina=true;g.add(m);obs.push([-sd*(hwv-4.2),11.4,1.7],[-sd*(hwv-1.5),8.4,1.2],[-sd*(hwv-1.8),13.6,1.2])}
  /* rodales de loto: densos junto a las orillas, abiertos hacia el paso */
  for(const [s,z0,z1,n] of[[-sd,-17,3.5,34],[sd,2.5,19,28]])for(let i=0;i<n;i++){const q=i+(s===sd?200:0),u=Math.pow(hash(k,q+500),.7),x=s*(hwv*.46+u*(hwv*.54-1.6)),z=z0+(z1-z0)*hash(k,q+540);if(Math.hypot(x-cx,z-cz)<r+1.4)continue;
    const al=(SECO?.35:.45)+.95*hash(k,q+560)*(.5+.5*u),rr=.34+.24*hash(k,q+580);if(SN){if(i%2)vaina(H,x,0,z,al*.9,q+k*31);continue}
    if(AUT){if(i%3===0)vaina(H,x,0,z,al,q+k*31);else hojaLoto(H,x,0,z,rr*.75,al*.7,q+k*31,true);continue}
    hojaLoto(H,x,0,z,rr,al,q+k*31,false);if(i%3===0)florLoto(H,x+.42,0,z+.25,al+.22+.2*hash(k,q+590),q+k*17,[.95,.62,.15][(i/3|0)%3],1.15);else if(i%7===3)vaina(H,x-.3,0,z+.3,al+.1,q);if(i%8===7)yield}
  yield;g.add(new THREE.Mesh(H.geo(),FOLM()));yield;
  if(!SN){const N=[];for(let i=0;i<34;i++){const s=i%2?-sd:sd,x=s*(hwv*.36+hash(k,i+700)*hwv*.5),z=(s===sd?2:-18)+hash(k,i+720)*20;if(Math.hypot(x-cx,z-cz)<r+.8)continue;N.push([x,z,.26+hash(k,i+740)*.26,!AUT&&i%6===0])}nenufares(g,N,k+3)}
  yield* sauce(g,-sd*(hwv+1.2),gy(-sd*(hwv+1.2),-9),-9,sd,k+2,1.1);return obs}
