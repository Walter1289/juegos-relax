/* Mundo: curva infinita del río, altura del terreno, posición de lugares y zonas (jardín, bambú, bosque, niebla). */
import {SEAS,seasonIdx} from '../season.js';
import {hash,sm,vn} from './util.js';
import {fbm,ridge} from '../noise.js';
/* ---------- ciclo de lugares: 11 por vuelta; el penúltimo es el jardín de sakura (tipo 3) y el último el castillo (tipo 10) ---------- */
export const NL=11,ORDER=[0,1,2,4,5,6,7,8,9,3,10];
export const lmType=k=>ORDER[((k%NL)+NL)%NL];
/* ---------- el río (curva infinita) ---------- */
const cxB=s=>{let b=0;const kc=Math.round((s-240)/260);for(let k=kc-1;k<=kc+1;k++)if(lmType(k)===6){const p=240+k*260+hash(k,5)*50,sd=1;b+=sd*34*Math.exp(-Math.pow((s-p)/70,2))}return b};
export const cx=s=>Math.sin(s*.0045)*55+Math.sin(s*.0017+1.3)*110+Math.sin(s*.011)*12+cxB(s);
export const hw=s=>21+4*Math.sin(s*.003+2)+2*Math.sin(s*.013);
export const tanAng=s=>Math.atan((cx(s+1)-cx(s-1))/2);
/* relieve extra de las lomas: solo desde 34 m tierra adentro y en los tramos entre lugares (los sitios, senderos y terrazas conservan su terreno) */
const relief=(x,s,d)=>{const m=sm(34,85,d)*sm(62,104,Math.abs(s-lmPos(Math.round((s-265)/LMS))));
  return m>0?((ridge(x*.013,s*.013,3)-.62)*13+fbm(x*.045+7,s*.045,3)*2.6)*m:0};
function H0(x,s){
  const d=Math.abs(x-cx(s))-hw(s);
  if(d<0)return -1.5+1.7*sm(-5,0,d);
  const hills=vn(x*.018,s*.018)*12+vn(x*.055,s*.055)*4;
  return castleH(x,s,.2+.6*sm(0,4,d)+hills*sm(5,60,d)+Math.min(d,160)*.1*sm(30,100,d)+relief(x,s,d));
}
/* cuenco de la cascada: el terreno se hunde bajo la poza y el pie del salto (solo rebaja, nunca sube) */
const pozC=new Map();
/* loma de la cascada: el agua baja de un monte que forma parte del paisaje. Meseta en pendiente detrás del salto (LOMA.y sobre la orilla), que se derrama
   a los lados en ladera y se funde con las colinas. En el eje, donde corre el arroyo, es lisa a propósito: el terreno es una malla de 2,6 × 3 m.
   alza.v: metros que añadió la última llamada, para que color y árboles se decidan por la altura de la colina de antes. */
export const LOMA={y:13,x0:20,m:.2,fin:62},alza={v:0};
export const arroyoZ=lx=>3.4*Math.sin((lx-23)*.105)*sm(23,34,lx);
/* terrazas del dojo y del jardín del templo (tipo 5): la ladera se corta a ras de los patios y vuelve a subir detrás de los muros. xg a lo largo de la orilla y z hacia el río, como en lm-dojo.js */
const dojC=new Map();
function dojoH(k,x,s,h){const I=casInfo(k),wx=x-I.x0,wz=I.s0-s,z=I.hw0+19-I.side*(wx*I.ca+wz*I.sa),xg=-wx*I.sa+wz*I.ca;if(xg<-50||xg>50||z<-20||z>14)return h;
  let y=dojC.get(k);if(y===undefined){const l=I.side*(I.hw0+19);y=H0(I.x0+l*I.ca,I.s0-l*I.sa)+.94;dojC.set(k,y)}
  if(h<=y)return h;const d=Math.hypot(Math.min(Math.max(-38.6-xg,xg+17,0),Math.max(9-xg,xg-38.2,0)),Math.max(-8.6-z,z-11,0));return h+(y-h)*(1-sm(3,9,d))}
/* casa del samurái (tipo 3): terraza a nivel bajo la casa, la cerca y los pinos; se corta la ladera por detrás y se rellena por delante.
   Marco de la casa: xa a lo largo de la orilla, zr hacia el río (la casa está a 30 m del agua) */
const yaC=new Map();
function yashH(k,x,s,h){const I=casInfo(k),wx=x-I.x0,wz=I.s0-s,zr=I.hw0+30-I.side*(wx*I.ca+wz*I.sa),xa=Math.abs(-wx*I.sa+wz*I.ca);if(xa>21||zr<-17||zr>24)return h;
  let y=yaC.get(k);if(y===undefined){const e=(l,z)=>H0(I.x0+l*I.ca-z*I.sa,I.s0-l*I.sa-z*I.ca),c=I.side*(I.hw0+30);y=(e(c,0)+e(c-I.side*7,0)+e(c-I.side*4,5)+e(c-I.side*4,-5))/4+.15;yaC.set(k,y)}
  const d=Math.hypot(Math.max(0,xa-11),Math.max(-6.5-zr,zr-10.5,0)),f=1-sm(0,9.5,d);if(f<=0)return h;alza.v=(y-h)*f;return h+alza.v}
/* bosque de bambú (tipo 8): la ladera se corta a ras de la escalinata y de la terraza del santuario; detrás vuelve a subir */
function bambuH(k,x,s,h){const I=bambooPath(k),u=x-I.x0,v=I.s0-s,L=I.lay,uu=I.sd*(u*I.ca+v*I.sa)-I.w,dz=Math.abs(-u*I.sa+v*I.ca-L.zA);if(uu<L.U0-3||uu>L.uP0+L.TD+16||dz>20)return h;
  const T=(uu<L.uL0?L.yb+Math.max(0,uu-L.U0)/L.T1*L.rise:uu<L.uL1?L.yL:uu<L.uP0?L.yL+(uu-L.uL1)/L.T2*L.rise:L.PY)-.35;if(h<=T)return h;
  const an=4.4+4.6*sm(L.uP0-3.5,L.uP0-.5,uu),d=Math.hypot(Math.max(0,uu-(L.uP0+L.TD+3)),Math.max(0,dz-an));const y=h+(T-h)*(1-sm(0,9,d))*sm(L.U0-3,L.U0,uu);alza.v=y-h;return y}
export function H(x,s){alza.v=0;const h=H0(x,s),k=Math.round((s-240)/260);if(lmType(k)===3)return Math.abs(s-lmPos(k))>30?h:yashH(k,x,s,h);if(lmType(k)===8)return Math.abs(s-lmPos(k))>46?h:bambuH(k,x,s,h);if(lmType(k)===5){const q=Math.abs(s-lmPos(k));return q>112?h:colinaH(k,x,s,q>56?h:dojoH(k,x,s,h))}if(lmType(k)!==6||Math.abs(s-lmPos(k))>78)return h;
  const I=casInfo(k),wx=x-I.x0,wz=I.s0-s,l=I.hw0+3.6,lx=wx*I.ca+wz*I.sa-l,lz=-wx*I.sa+wz*I.ca;if(lx<2||lx>150)return h;
  let y=pozC.get(k);if(y===undefined){y=H0(I.x0+l*I.ca,I.s0-l*I.sa)+.85;pozC.set(k,y)}
  const ex=(lx-10.4)/6,ez=lz/4.7,e=ex*ex+ez*ez;if(e<=1.6)return h>y?h+(y-h)*(1-sm(.75,1.5,e)):h;
  const az=Math.abs(lz),a=17-sm(11,36,az)*9,f=sm(a,a+3.4+sm(8,32,az)*24,lx)*(1-sm(15,62,az))*(1-sm(95,150,lx));if(f<=0)return h;
  const T=y-.85+LOMA.y+Math.max(0,lx-LOMA.x0)*LOMA.m+(vn(lx*.05+k,lz*.05)-.35)*6*sm(7,20,Math.abs(lz-arroyoZ(lx)))*sm(20,36,lx);if(T<=h)return h;
  alza.v=(T-h)*f;return h+alza.v}
/* ---------- Colina de la cabaña (tras el templo, tipo 5) ----------
   Parte del terreno, no un objeto puesto encima: acantilado hacia el río y ladera suave por detrás, por donde sube el sendero. En el marco del lugar, con e = distancia a la orilla. */
export const COL={e:86,z:6,R:8.5,AL:15,SUBE:4};
const COP=[[33,0],[41,-5],[50,-13],[60,-19.5],[71,-22.5],[82,-21.5],[91,-16],[96.5,-7.5],[95.5,-1],[90.5,1],[85.8,1.35],[81,1.35]],coC=new Map();
export function colina(k){let C=coC.get(k);if(!C){const I=casInfo(k),b=(e,z)=>{const l=I.side*(I.hw0+e);return H0(I.x0+l*I.ca-z*I.sa,I.s0-(l*I.sa+z*I.ca))};
  /* sendero: curva suave por los puntos, muestreada cada medio metro */
  const P=[],n=COP.length,q=i=>COP[Math.max(0,Math.min(n-1,i))];for(let i=0;i<n-1;i++){const p0=q(i-1),p1=q(i),p2=q(i+1),p3=q(i+2),L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),m=Math.max(2,Math.round(L/.5));for(let j=0;j<m;j++){const t=j/m,f=a=>.5*(2*p1[a]+(p2[a]-p0[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t*t+(3*p1[a]-p0[a]-3*p2[a]+p3[a])*t*t*t);P.push([f(0),f(1),0,0,i])}}P.push([...COP[n-1],0,0,n-1]);
  for(let i=1;i<P.length;i++)P[i][2]=P[i-1][2]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  const top=b(COL.e,COL.z)+COL.AL,i0=P.findIndex(p=>p[4]>=COL.SUBE),i1=P.findIndex(p=>p[4]>=8),s0=P[i0][2],s1=P[i1][2],y0=b(P[i0][0],P[i0][1]);
  /* P[i] = [e, z, metros andados, altura de la subida (o null si va a ras del terreno)] */
  P.forEach((p,i)=>{p[3]=i<i0?null:i>=i1?top:y0+(top-y0)*(p[2]-s0)/(s1-s0)});C={I,P,top,y0,i0,i1,s0,s1};coC.set(k,C)}return C}
export const colLocal=(I,x,s)=>{const wx=x-I.x0,wz=I.s0-s;return[I.side*(wx*I.ca+wz*I.sa)-I.hw0,-wx*I.sa+wz*I.ca]};
/* punto del sendero más cercano: [distancia, índice, fracción] */
export function colCerca(P,e,z,a=0,b=P.length-1){let d2=1e9,bi=a,bt=0;for(let i=a;i<b;i++){const p=P[i],q=P[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((e-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1))),u=e-p[0]-dx*t,v=z-p[1]-dz*t,d=u*u+v*v;if(d<d2){d2=d;bi=i;bt=t}}return[Math.sqrt(d2),bi,bt]}
function colinaH(k,x,s,h){const I=casInfo(k),[e,z]=colLocal(I,x,s);if(e<60||e>122||z<-34||z>42)return h;const C=colina(k),r=Math.hypot(e-COL.e,z-COL.z),c=r>.01?(COL.e-e)/r:0,w=24-18.5*sm(.15,.7,c),f=1-sm(0,1,(r-COL.R)/w);
  let y=f>0?h+Math.max(0,C.top-h)*f:h;
  if(e>66){const [d,i,t]=colCerca(C.P,e,z,C.i0);if(d<6){const a=C.P[i][3],b=C.P[i+1][3],q=a+(b-a)*t;y+=(q-y)*(1-sm(1.7,6,d))}}
  alza.v=y-h;return y}
/* sin árboles en el sendero, en la explanada ni delante de la terraza */
export function colinaClear(x,s){if(!CAMV)return false;const k=Math.round((s-240)/260);if(lmType(k)!==5||Math.abs(s-lmPos(k))>112)return false;const C=colina(k),[e,z]=colLocal(C.I,x,s);if(e<30||e>112||z<-30||z>26)return false;
  return Math.hypot(e-COL.e,z-COL.z)<COL.R+3.5||e>58&&e<COL.e&&Math.abs(z-COL.z)<9||colCerca(C.P,e,z)[0]<3.4}
/* ---------- Castillo de la Garza Blanca: meseta + foso tallados en el terreno (marco local del castillo) ----------
   Marco del castillo: origen en el centro de la meseta, +z hacia el río, x a lo largo de la orilla, y absoluta (agua = 0). */
export const CAS={PO:66,PH:7,X:66,ZF:44,ZB:-52,MZ0:50,MZ1:60};
const casC=new Map();
export function casInfo(k){let I=casC.get(k);if(!I){const s0=lmPos(k),a=tanAng(s0);I={k,s0,a,x0:cx(s0),hw0:hw(s0),side:hash(k,9)>.5?1:-1,ca:Math.cos(a),sa:Math.sin(a)};casC.set(k,I)}return I}
/* mundo (x,s) -> marco local del castillo */
export function casLocal(I,x,s){const wx=x-I.x0,wz=I.s0-s,gx=wx*I.ca+wz*I.sa,gz=-wx*I.sa+wz*I.ca;return[I.side*gz,-I.side*gx+I.hw0+CAS.PO]}
/* castillo cercano a s (o null) */
export function castleNear(s){const kc=Math.round((s-240)/260);for(let k=kc-1;k<=kc+1;k++)if(lmType(k)===10)return casInfo(k);return null}
const sdRect=(x,z,x0,x1,z0,z1)=>Math.max(x0-x,x-x1,z0-z,z-z1);
function castleH(x,s,h){
  const I=castleNear(s);if(!I||Math.abs(s-I.s0)>200)return h;
  const [lx,lz]=casLocal(I,x,s);if(lz<-130||lz>95||Math.abs(lx)>150)return h;
  const sd0=Math.max(Math.abs(lx)-CAS.X,lz-CAS.ZF,CAS.ZB-lz);
  /* alrededores aplanados (la meseta resalta como una colina baja) */
  const pull=1-sm(4,70,sd0);if(pull>0)h=h*(1-pull)+Math.min(h,3.2)*pull;
  const mp=1-sm(0,2,sd0+1.5);if(mp>0)h=h*(1-mp)+CAS.PH*mp;
  /* foso: franja frente al muro (z 46..60) + canal que lo une al río */
  const sd=Math.min(Math.max(Math.abs(lx)-62,Math.abs(lz-53)-7),Math.max(Math.abs(lx+50)-6,Math.abs(lz-65)-10));
  const mm=1-sm(-.2,2.2,sd);if(mm>0)h=h*(1-mm)-1.6*mm;
  return h}
/* 1 = meseta del castillo (para teñir el suelo) */
export function castleMask(x,s){const I=castleNear(s);if(!I||Math.abs(s-I.s0)>130)return 0;const[lx,lz]=casLocal(I,x,s);return 1-sm(0,2,Math.max(Math.abs(lx)-CAS.X,lz-CAS.ZF,CAS.ZB-lz)+1.5)}
/* true = sin árboles/arbustos (meseta, foso y explanada del embarcadero) */
export function castleClear(x,s){const I=castleNear(s);if(!I||Math.abs(s-I.s0)>130)return false;const[lx,lz]=casLocal(I,x,s);return Math.abs(lx)<80&&lz>-66&&lz<72}
/* dragón anunciador: unos 200–360 m río arriba del castillo, sin solaparse con el jardín de sakura */
export function dragonS(k){const c=lmPos(k),sk=lmPos(k-1);return sk-80>=c-360?sk-80:sk+80}

/* malla del terreno por ventana */
export const COLS=150,ROWS=170,BACK=170,DX=2.6,DZ=3,BLOCK=8;
/* estación activa */
export const SE=Object.assign({snow:0,umb:null,bush:null},SEAS[seasonIdx()]);
/* Cabaña 3D cambia de estación sin recargar: las piezas que se construyan después salen con la nueva */
export const ponEstacion=i=>Object.assign(SE,{snow:0,umb:null,bush:null},SEAS[i]);
/* separación entre lugares y su posición a lo largo del río */
export const LMS=260,lmPos=k=>240+k*LMS+hash(k,5)*50;
/* zonas temáticas según la distancia a los lugares */
/* intensidad de cerezos rosados: jardín de sakura (todas las estaciones) y alrededores del castillo */
export const gardenAt=s=>{let b=0;const kc=Math.round((s-240)/260);for(let k=kc-2;k<=kc+2;k++){const t=lmType(k);if(t===3)b=Math.max(b,1-sm(40,170,Math.abs(lmPos(k)-s)));else if(t===10)b=Math.max(b,.9*(1-sm(55,230,Math.abs(lmPos(k)-s))))}return b};
export const bambooAt=s=>{let b=0;const kc=Math.round((s-240)/260);for(let k=kc-2;k<=kc+2;k++)if(lmType(k)===8)b=Math.max(b,1-sm(70,190,Math.abs(lmPos(k)-s)));return b};
let CAMV=false;try{CAMV=localStorage.getItem('rio3d-camino')==='1'}catch(e){}
export const setCaminoOn=v=>{CAMV=v};
/* sendero del bosque de bambú: del agua, por entre el bambú, a una escalinata de piedra con musgo, un torii y un pequeño santuario sobre una terraza
   (coordenadas locales del lugar, x ya con el lado; u = distancia al borde del agua). La altura de la terraza sigue al terreno de detrás. */
const bpC=new Map();
export function bambooPath(k){let I=bpC.get(k);if(!I){const s0=lmPos(k),a=tanAng(s0),sd=hash(k,9)>.5?1:-1,w=hw(s0),x0=cx(s0),ca=Math.cos(a),sa=Math.sin(a),
  gyL=(u,z)=>{const lx=sd*(w+u);return H0(x0+lx*ca-z*sa,s0-(lx*sa+z*ca))},lat=u=>sd*(w+u),
  zA=-2.6,U0=21,T1=.58,T2=.52,LD=2.4,TD=11.5,RS=.21,yb=gyL(U0,zA);
  const mk=rt=>{const n=Math.max(8,Math.ceil(rt/RS)),n1=Math.ceil(n*.55),n2=n-n1,uL0=U0+n1*T1,uL1=uL0+LD,uP0=uL1+n2*T2;return{zA,U0,T1,T2,LD,TD,n1,n2,uL0,uL1,uP0,rise:rt/n,rt,yb,yL:yb+n1*rt/n,PY:yb+rt}};
  let rt=3.6;for(let it=0;it<3;it++){const L=mk(rt);let mx=-9;for(let du=0;du<=TD;du+=2.5)for(let dz=-6;dz<=6;dz+=3)mx=Math.max(mx,gyL(L.uP0+du,zA+dz));rt=Math.min(7.5,Math.max(3.6,mx+.4-yb))}
  const lay=mk(rt),pts=[[-3.8,7],[2.2,7],[5.5,4.5],[8.5,.5],[11.5,-1.5],[15,-2.4],[18,-2.6],[U0,zA]].map(([u,z])=>[lat(u),z]);
  I={s0,sd,w,lay,x0:cx(s0),ca,sa,pts,wp:pts.concat([[lat(lay.uP0),zA]]),end:[lat(lay.uP0+3.0),zA,3.9],fuente:[lat(U0-3.2),zA+3.7]};bpC.set(k,I)}return I}
export function bambooClear(x,s){const kc=Math.round((s-240)/260);for(let k=kc-1;k<=kc+1;k++){if(lmType(k)!==8)continue;const I=bambooPath(k);if(Math.abs(s-I.s0)>40)continue;
  const u=x-I.x0,v=I.s0-s,lx=u*I.ca+v*I.sa,lz=-u*I.sa+v*I.ca,L=I.lay,uu=I.sd*lx-I.w;
  if(uu>L.U0-4&&uu<L.uP0+L.TD+2.5&&Math.abs(lz-L.zA)<(uu>L.uP0-2?7.6:3.4))return true;
  if(uu>-9&&uu<10&&Math.abs(lz-I.pts[0][1])<5.5)return true;/* claro frente al muelle: que se vea desde el río de día, de noche y con niebla */
  if(Math.hypot(lx-I.end[0],lz-I.end[1])<I.end[2]+1.2)return true;
  if(lz-I.fuente[1]<1.9&&lz-I.fuente[1]>-3.7&&Math.abs(lx-I.fuente[0])<2.3)return true;/* la caña de agua, a la vista desde el sendero */
  for(let i=1;i<I.wp.length;i++){const a=I.wp[i-1],b=I.wp[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((lx-a[0])*dx+(lz-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(lx-a[0]-dx*t,lz-a[1]-dz*t)<2.4)return true}}return false}
/* embarcaderos de la aldea (lm-muelle.js): sin juncos ni nenúfares entre las tablas ni bajo la barca */
export function muelleAt(x,s){const k=Math.round((s-265)/LMS);if(lmType(k)!==2)return false;const s0=lmPos(k),a=-tanAng(s0),u=x-cx(s0),v=s0-s,lx=u*Math.cos(a)-v*Math.sin(a),lz=u*Math.sin(a)+v*Math.cos(a),w=hw(s0);
  for(const [sd,z] of[[-1,-10],[1,6],[-1,18]]){const e=sd*lx-w,q=sd*(lz-z);if(e>-7.6&&e<3.4&&q>-2&&q<3.5)return true}return false}
/* los juncos no tapan la piedra del dragón (solo los de su orilla) */
export const dragonCerca=(x,s)=>{const kc=Math.round((s-240)/260);for(let k=kc-1;k<=kc+2;k++)if(lmType(k)===10&&Math.abs(dragonS(k)-2-s)<12)return(x-cx(s))*(hash(k,9)>.5?1:-1)>0;return false};
export const clearAt=(s,d)=>{const kc=Math.round((s-240)/260);/* claro alrededor del dragón, para que ningún árbol lo atraviese */for(let k=kc-1;k<=kc+2;k++)if(lmType(k)===10&&d<19&&Math.abs(dragonS(k)-s)<20)return true;for(let k=kc-1;k<=kc+1;k++){const t=lmType(k);/* claro de la casa del samurái, tras el jardín de sakura */if(t===3&&((d>21&&d<41&&Math.abs(lmPos(k)-s)<12)||(d<41&&Math.abs(lmPos(k)-s)<10.8)))return true;/* y el claro del jardín que se recorre a pie, desde la orilla *//* claro de la plaza de la aldea */if(t===2&&d<27&&Math.abs(lmPos(k)-1-s)<15)return true;if(t===6&&((Math.abs(lmPos(k)-s)<22&&d<27)||(Math.abs(lmPos(k)-s)<8&&d<76)))return true;if(t===5&&d<34&&Math.abs(lmPos(k)-s)<58)return true;/* el dojo, también donde la orilla se curva */if((t===5||t===7)&&Math.abs(lmPos(k)-s)<(t===5?47:12)&&d<(t===5?48:20))return true}return false};
export const forestAt=s=>sm(.4,.55,vn(s*.0022+31,5)*.6+vn(s*.0053+8,2)*.4);
export const mistAt=s=>{let m=0;const i0=Math.floor(s/650);for(let i=i0-1;i<=i0+1;i++){const c=i*650+250+hash(i,7)*220,w=120+hash(i,8)*70,u=(s-c)/w;m=Math.max(m,Math.exp(-u*u))}return m};

/* detrás y a los lados del santuario el bambú sube por la ladera (en el resto se queda a 26 m del agua) */
export function bambuHondo(x,s){const k=Math.round((s-265)/LMS);if(lmType(k)!==8)return false;const I=bambooPath(k);if(Math.abs(s-I.s0)>40)return false;const u=x-I.x0,v=I.s0-s;return I.sd*(u*I.ca+v*I.sa)>0&&Math.abs(-u*I.sa+v*I.ca-I.lay.zA)<34}
