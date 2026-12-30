/* lm-take.js — piezas del santuario del bosque de bambú: escalinata y terraza de losas sueltas con musgo en las juntas, tejado de paja por hiladas,
   capilla con celosía encendida, soga, cascabel y arca de ofrendas, y torre de la campana. Cada función trabaja en su propio marco girado
   (nunca espejado), para que las caras no se den la vuelta según el lado del río. */
import * as THREE from 'three';
import {tex} from '../style.js';
import {MT} from './core.js';
import {gl,compacta} from './lm-parts.js';
import {Acopio,mats,rect,chaf} from './farol.js';
import {malSoga,shide} from './rocas.js';
import {tuftGeo} from '../style.js';
import {hash} from './util.js';
const _c=new THREE.Color(),mez=(a,b,k)=>_c.set(a).lerp(new THREE.Color(b),k).getHex();
const PIE=[0x9b9a90,0x8d8d84,0xa6a297,0x939489],MU=[0x66863f,0x769a4b,0x587a3a],MAD=0x6d5a47,MADO=0x4b3d31,TABL=[0x8a7056,0x7d654d,0x977b5f,0x846c54];
let _pa=null;const paja=()=>{if(!_pa){_pa=MT(0xffffff,{map:tex('straw'),vertexColors:true});_pa.color.multiplyScalar(1.25);_pa.userData.fijo=_pa.userData.comp=true}return _pa};
export const cuelga=(h,L,S,O,T)=>{const M=mats();if(L&&L.I.length)h.add(new THREE.Mesh(L.geo(),M.L));if(S&&S.I.length)h.add(new THREE.Mesh(S.geo(),M.S));if(O&&O.I.length)h.add(new THREE.Mesh(O.geo(),M.O));if(T&&T.I.length)h.add(new THREE.Mesh(T.geo(),paja()))};

/* losa con el canto matado: x0..x1, z0..z1, cara de arriba en y */
export function losa(S,x0,x1,z0,z1,y,al,col,v,b=.03){const p=(x,yy,z)=>[x,yy,z],a=[p(x0+b,y,z1-b),p(x1-b,y,z1-b),p(x1-b,y,z0+b),p(x0+b,y,z0+b)],c=[p(x0,y-b,z1),p(x1,y-b,z1),p(x1,y-b,z0),p(x0,y-b,z0)],d=c.map(q=>[q[0],y-al,q[2]]);
  S.cara(a,col,v);for(let i=0;i<4;i++){const j=(i+1)%4;S.cara([c[i],c[j],a[j],a[i]],col,v*[.98,.92,.9,1.12][i]);S.cara([d[i],d[j],c[j],c[i]],col,v*[.86,.8,.72,.95][i])}}

/* escalinata: L es el trazado de bambooPath; +x sube, z atraviesa. y absoluta del lugar */
export function* escalera(h,L,k,suelo){const S=new Acopio(),W=1.92;let n=0;
  const paso=function*(x0,x1,y){const i=n++,by=Math.min(suelo(x0,0),suelo(x1,-W),suelo(x1,W),y-.3)-.3;
    S.prisma([[x1,W-.05],[x1,-W+.05],[x0+.07,-W+.05],[x0+.07,W-.05]],[[by,1],[y-.05,1]],0x45483c);              /* relleno: lo que se ve por las juntas es musgo oscuro */
    let z=-W;while(z<W-.05){const s=i*37+Math.round(z*10),w=Math.min(W-z,.62+hash(k,s)*.7),r=W-z-w<.4?W-z:w,m=Math.abs(z+r/2)/W,mu=Math.max(0,(m-.45)*1.1)*(.4+.6*hash(k,s+1))+(hash(k,s+2)>.86?.35:0);
      losa(S,x0+(hash(k,s+3)-.5)*.03,x1+.02,z+.008,z+r-.008,y+(hash(k,s+4)-.5)*.018,.17,mez(PIE[(hash(k,s+5)*4)|0],MU[(hash(k,s+6)*3)|0],Math.min(.85,mu)),.88+.22*hash(k,s+7));z+=r}
    /* el musgo se junta donde la huella toca la contrahuella siguiente */
    for(let q=0;q<9;q++){const zz=-W+(q+.5)*W*2/9,e=hash(k,i*13+q+90),d=.05+e*.13;if(e<.35&&Math.abs(zz)<1)continue;S.cara([[x1-d,y+.012,zz+.21],[x1+.01,y+.05,zz+.215],[x1+.01,y+.05,zz-.215],[x1-d*.7,y+.012,zz-.21]],MU[q%3],.85+e*.3)}yield};
  const rise=L.rise;for(let i=0;i<L.n1;i++)yield* paso(L.U0+i*L.T1,L.U0+(i+1)*L.T1,L.yb+(i+1)*rise);
  for(let q=0;q<4;q++)yield* paso(L.uL0+q*L.LD/4,L.uL0+(q+1)*L.LD/4,L.yL);
  for(let i=0;i<L.n2;i++)yield* paso(L.uL1+i*L.T2,L.uL1+(i+1)*L.T2,L.yL+(i+1)*rise);
  cuelga(h,null,S)}

/* terraza: losas de tamaños mezclados y muro de contención por delante, en las mismas coordenadas */
export function* terraza(h,L,k,suelo){const S=new Acopio(),X0=L.uP0,X1=X0+L.TD,Y=L.PY;
  S.prisma([[X1,6],[X1,-6],[X0+.1,-6],[X0+.1,6]],[[Y-3.2,1],[Y-.015,1]],0x525a3e);
  let x=X0,f=0;while(x<X1-.05){yield;const d=Math.min(X1-x,.95+hash(k,f+40)*.5),dx=X1-x-d<.5?X1-x:d;let z=-6;while(z<5.95){const s=f*53+Math.round(z*7)+900,w=.8+hash(k,s)*.85,r=6-z-w<.55?6-z:w,cen=Math.abs(z+r/2)<1.1,m=Math.max(0,(Math.abs(z+r/2)-3)/3)*.6+(hash(k,s+2)>.85?.25:0);
      losa(S,x+.014,x+dx-.014,z+.014,z+r-.014,Y+.045+(hash(k,s+3)-.5)*.016,.14,mez(cen?0xb0ab9d:PIE[(hash(k,s+4)*4)|0],MU[s%3],m*hash(k,s+5)),.86+.24*hash(k,s+6),.022);z+=r}x+=dx;f++}
  /* frente: hiladas de sillares a los dos lados de la escalinata */
  for(const sg of[-1,1])for(let j=0;j<7;j++){yield;const y1=Y-.02-j*.36;let z=2.0;while(z<6.2){const s=j*31+Math.round(z*9)+sg*400+5000,w=.5+hash(k,s)*.5,r=6.2-z-w<.35?6.2-z:w,a=sg>0?z:-z-r,b=a+r,sal=.05+hash(k,s+1)*.05,g=.018,q=.04,col=mez(PIE[(hash(k,s+2)*4)|0],MU[j%3],(j<1?.3:.12)*hash(k,s+3)*2),v=.84+.22*hash(k,s+4);
      const A=[[X0-sal,y1-.36+g+q,a+g+q],[X0-sal,y1-.36+g+q,b-g-q],[X0-sal,y1-g-q,b-g-q],[X0-sal,y1-g-q,a+g+q]],B=[[X0+.06,y1-.36+g,a+g],[X0+.06,y1-.36+g,b-g],[X0+.06,y1-g,b-g],[X0+.06,y1-g,a+g]];S.cara(A,col,v);for(let e=0;e<4;e++){const o=(e+1)%4;S.cara([B[e],B[o],A[o],A[e]],col,v*[.7,.85,1.12,.85][e])}z+=r}}
  cuelga(h,null,S)}

/* tejado de paja a cuatro aguas: alero grueso con el corte a la vista, hiladas que se montan, esquinas redondeadas y cumbrera con troncos */
export function pajizo(T,L,w,d,y,al,o={}){const N=40,H=o.hil||8,cum=o.cum||Math.max(.6,w-d*.86),x0=o.x||0,z0=o.z||0,sd=o.seed||0;
  const pt=(hx,hz,r,i)=>{const t=i/N*4,c=t|0,u=t-c,e=1;let a,b;const R=Math.min(r,hx*.95,hz*.95);/* rectángulo redondeado, antihorario visto desde arriba */
      const lado=[[hx,hz],[hx,-hz],[-hx,-hz],[-hx,hz]],p=lado[c],q=lado[(c+1)%4],l=c%2?2*hx:2*hz,k=Math.min(.45,R/l);if(u<k*.999){const f=u/k;/* mitad final de la curva */a=[p[0]+(q[0]-p[0])*k*f*f*.5+(lado[(c+3)%4][0]-p[0])*0,p[1]+(q[1]-p[1])*k*f*f*.5];const g=(1-f)*(1-f)*.5*R*.55;const n0=c%2?[0,-Math.sign(p[1])]:[-Math.sign(p[0]),0];return[a[0]+n0[0]*g,a[1]+n0[1]*g]}
      if(u>1-k*.999){const f=(1-u)/k;a=[q[0]+(p[0]-q[0])*k*f*f*.5,q[1]+(p[1]-q[1])*k*f*f*.5];const g=(1-f)*(1-f)*.5*R*.55,n0=c%2?[0,-Math.sign(p[1])]:[-Math.sign(p[0]),0];return[a[0]+n0[0]*g,a[1]+n0[1]*g]}
      void b;void e;const f=(u-k)/(1-2*k),s=k*.5+f*(1-k);return[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s]};
  const anillo=(hx,hz,r,yy,al2=0)=>Array.from({length:N},(_,i)=>{const p=pt(hx,hz,r,i),c=Math.pow(Math.min(Math.abs(p[0])/hx,Math.abs(p[1])/hz),4);return[x0+p[0],yy+al2*c,z0+p[1]]});
  const banda=(A,B,col,vf)=>{for(let i=0;i<N;i++){const j=(i+1)%N;T.cara([A[j],A[i],B[i],B[j]],col,vf(i))}};
  const hw=w/2,hd=d/2,lev=.14,g=.30,r=.9,bi=anillo(hw-.75,hd-.75,r*.7,y+.10),be=anillo(hw-.03,hd-.03,r,y,lev),bs=anillo(hw,hd,r,y+g,lev);
  banda(be,bi,0x7d6a45,i=>.62+.1*hash(i,sd));for(let q=0;q<3;q++){const f=e=>be.map((p,i)=>p.map((v,m)=>v+(bs[i][m]-v)*e));banda(f(q/3),f((q+1)/3),[0x8f7a4e,0xa8905c,0x9a8354][q],i=>.82+.3*hash(i*3+q,sd+1))}
  let A=bs;for(let j=0;j<H;j++){const t=(j+1)/H,hx=hw+(cum/2-hw)*t,hz=hd+(.16-hd)*t,yy=y+g+al*Math.pow(t,1.22),B=anillo(hx,hz,r*(1-t*.8),yy,lev*(1-t)*(1-t));
    banda(A,B,[0xa39064,0x978458,0xad9a6e][j%3],i=>.80+.26*hash((i>>1)*7+j,sd+2)+(j===0?-.05:0));
    if(j<H-1){const C=B.map((p,i)=>[p[0]+(p[0]-x0)*.012,p[1]+.045,p[2]+(p[2]-z0)*.02]);banda(B,C,0x6f5e3c,()=>.9);A=C}}
  /* cumbrera: corteza, cañas y troncos cruzados */
  const yc=y+g+al,cl=cum/2+.32;L.prisma([[cl,.24],[cl,-.24],[-cl,-.24],[-cl,.24]],[[yc-.16,1.0],[yc+.06,.9],[yc+.17,.5]],0x5b4a3a,{x:x0,z:z0,base:1});
  const nt=Math.max(3,Math.round(cum/.62)+1);for(let i=0;i<nt;i++){const x=x0-cum/2+cum*i/(nt-1);for(const s of[-1,1]){L.liston([x,yc+.30,z0-s*.16],[x,yc-.26,z0+s*.46],.09,.09,[0,1,s],0x6b5745,.9+.2*hash(i,sd+s))}}
  for(const s of[-1,1])L.liston([x0-cl-.05,yc+.06,z0+s*.22],[x0+cl+.05,yc+.06,z0+s*.22],.05,.05,[0,1,s],0x8f8a4e);L.liston([x0-cl,yc+.22,z0],[x0+cl,yc+.22,z0],.12,.09,[0,1,0],0x57473a);return yc}

/* capilla. El frente mira a +z */
export function* capilla(g,x,y,z,ry,k){const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=ry;g.add(h);const L=new Acopio(),S=new Acopio(),O=new Acopio(),T=new Acopio(),R=(i,j=0)=>hash(k*3+i,j+61);
  /* zócalo: dos hiladas de sillares sobre un núcleo */
  S.prisma(rect(2.86,2.95,.03),[[-.5,1],[.40,1]],0x55574b,{z:.55});for(let j=0;j<2;j++)for(let f=0;f<4;f++){const ex=f%2?2.86:2.95,fu=f%2?2.95:2.86;/* cara a distancia ex, largo 2·fu */let u=-fu;while(u<fu-.02){const w=.55+R(f*9+u*4|0,j)*.5,r=fu-u-w<.35?fu-u:w,P=(uu,yy,e)=>f===0?[uu,yy,.55+ex+e]:f===1?[ex+e,yy,.55-uu]:f===2?[-uu,yy,.55-ex-e]:[-ex-e,yy,.55+uu],ya=j*.21-.02,yb=ya+.205,a=u+.012,b=u+r-.012,q=.028,col=mez(PIE[(R(f+j*4,u*5|0)*4)|0],MU[0],j?.1:.28),v=.88+.2*R(u*9|0,f);
      const A=[P(a+q,ya+q,.05),P(b-q,ya+q,.05),P(b-q,yb-q,.05),P(a+q,yb-q,.05)],B=[P(a,ya,0),P(b,ya,0),P(b,yb,0),P(a,yb,0)];S.cara(A,col,v);for(let e=0;e<4;e++){const o=(e+1)%4;S.cara([B[e],B[o],A[o],A[e]],col,v*[.7,.88,1.12,.88][e])}u+=r}}
  S.cara([[-2.9,.405,3.5],[2.9,.405,3.5],[2.9,.405,-2.4],[-2.9,.405,-2.4]],0x9a988c,.95);
  /* peldaños */
  for(let i=0;i<2;i++)losa(S,-1.15+i*.08,1.15-i*.08,3.45,4.02-i*.26,.14+i*.15,.4,0xa8a498,1-i*.04);
  yield;/* tarima: tablas de frente a fondo sobre soleras */
  L.prisma(rect(2.36,2.55,.02),[[.40,1],[.52,1]],MADO,{z:.62});for(let i=0;i<19;i++){const x0=-2.34+i*.2465;L.liston([x0+.12,.545,-1.9],[x0+.12,.545,3.18+R(i)*.02],.236,.05,[0,1,0],TABL[(R(i,1)*4)|0],.86+.24*R(i,2))}
  const Y0=.57,PX=2.05;for(const px of[-PX,PX]){for(const pz of[-1.8,1.72])L.prisma(chaf(.23),[[.40,1],[2.86,1]],MAD,{x:px,z:pz,tapa:0});L.prisma(chaf(.2),[[Y0,1.0],[2.62,1]],MAD,{x:px,z:2.98,tapa:0});S.prisma(rect(.2,.2,.03),[[.40,1],[.62,.86]],0x9a988c,{x:px,z:2.98})}
  yield;/* muros de tablas horizontales con sus travesaños */
  for(let j=0;j<9;j++){const yy=.72+j*.235,c=TABL[(R(j,5)*4)|0],v=.80+.2*R(j,6);L.liston([-PX,yy,-1.82],[PX,yy,-1.82],.228,.05,[0,0,-1],c,v);for(const s of[-1,1])L.liston([s*2.07,yy,-1.75],[s*2.07,yy,1.68],.228,.05,[s,0,0],TABL[(R(j+20,5+s)*4)|0],v)}
  for(const s of[-1,1])for(const zz of[-.6,.55])L.liston([s*2.12,.58,zz],[s*2.12,2.8,zz],.10,.05,[s,0,0],MADO);
  /* frente: dos hojas de celosía con el papel encendido detrás y dos paños fijos de tabla */
  L.liston([-PX-.1,.66,1.74],[PX+.1,.66,1.74],.18,.2,[0,0,1],MADO);L.liston([-PX-.1,2.56,1.74],[PX+.1,2.56,1.74],.16,.2,[0,0,1],MADO);
  for(const s of[-1,1]){for(let q=0;q<4;q++)L.liston([s*(1.23+q*.215),.74,1.72],[s*(1.23+q*.215),2.5,1.72],.208,.045,[0,0,1],TABL[(q+(s>0?1:0))%4],.85);L.liston([s*1.09,.74,1.76],[s*1.09,2.5,1.76],.11,.10,[0,0,1],MADO);
    const c=s*.535;for(const e of[-1,1])L.liston([c+e*.475,.76,1.775],[c+e*.475,2.48,1.775],.07,.055,[0,0,1],MAD);for(const yy of[.80,1.28,2.44])L.liston([c-.44,yy,1.775],[c+.44,yy,1.775],.075,.05,[0,0,1],MAD);
    for(let i=1;i<9;i++)L.liston([c-.44+i*.0978,1.31,1.77],[c-.44+i*.0978,2.41,1.77],.03,.035,[0,0,1],MADO,1,1);for(const yy of[1.62,2.0])L.liston([c-.44,yy,1.782],[c+.44,yy,1.782],.028,.03,[0,0,1],MADO,1,1);for(let q=0;q<3;q++)L.liston([c-.44,.915+q*.125,1.755],[c+.44,.915+q*.125,1.755],.12,.03,[0,0,1],TABL[q],.9,1);
    O.torno([[.0,0],[.032,.0],[.032,.012],[.014,.02],[0,.022]],0xc79a4c,10);}
  O.P.length=O.N.length=O.U.length=O.C.length=O.I.length=0;for(const s of[-1,1])O.prisma(rect(.028,.10,.01),[[1.50,1],[1.52,1]],0xb98f45,{x:s*.10,z:1.80});
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.12),new THREE.MeshBasicMaterial({color:0xe6b578}));p.position.set(0,1.87,1.735);h.add(p)}
  yield;/* viga del pórtico, ménsulas y frontis tallado */
  L.liston([-2.62,2.70,2.98],[2.62,2.70,2.98],.24,.2,[0,0,1],MAD);L.liston([-2.5,2.86,1.74],[2.5,2.86,1.74],.18,.2,[0,0,1],MAD);L.liston([-2.5,2.86,-1.8],[2.5,2.86,-1.8],.18,.2,[0,0,1],MAD);
  for(const s of[-1,1]){L.liston([s*PX,2.86,-2.5],[s*PX,2.86,3.5],.18,.18,[0,1,0],MAD);L.liston([s*(PX-.12),2.36,2.98],[s*(PX-.62),2.58,2.98],.10,.09,[0,1,0],MADO);L.prisma(rect(.2,.2,.03),[[2.56,.7],[2.62,1]],MADO,{x:s*PX,z:2.98})}
  L.prisma([[.34,.06],[.34,-.06],[-.34,-.06],[-.34,.06]],[[2.82,1.5],[2.96,.9],[3.10,.35]],0x7d654d,{z:3.0});
  for(let i=0;i<13;i++){const xx=-2.6+i*.433;L.liston([xx,2.97,-2.35],[xx,2.97,3.85],.07,.08,[0,-1,0],MADO,.95,1)}for(const zz of[-2.2,3.7])L.liston([-3.0,2.93,zz],[3.0,2.93,zz],.09,.07,[0,-1,0],MADO,1,1);L.cara([[-2.8,3.02,-2.4],[2.8,3.02,-2.4],[2.8,3.02,3.9],[-2.8,3.02,3.9]],0x6b5745,.8);
  yield;pajizo(T,L,6.5,7.3,2.98,2.35,{z:.75,seed:k,cum:2.4});
  /* arca de ofrendas con rejilla */
  {const z=3.62+.75,A=.72,B=.30;L.prisma(rect(A-.03,B-.03,.01),[[.0,1],[.62,1]],0x5c4837,{z});for(let j=0;j<3;j++)for(const s of[-1,1])L.liston([-A,.16+j*.19,z+s*B],[A,.16+j*.19,z+s*B],.18,.04,[0,0,s],TABL[j],.95);for(const s of[-1,1])for(let j=0;j<3;j++)L.liston([s*A,.16+j*.19,z-B],[s*A,.16+j*.19,z+B],.18,.04,[s,0,0],TABL[j+1],.88);
    for(const s of[-1,1])for(const e of[-1,1])L.prisma(chaf(.09),[[-.02,1],[.69,1]],MADO,{x:s*A,z:z+e*B});for(const e of[-1,1])L.liston([-A-.06,.66,z+e*B],[A+.06,.66,z+e*B],.10,.07,[0,1,0],MADO);for(let i=0;i<9;i++)L.liston([-.64+i*.16,.65,z-B],[-.64+i*.16,.65,z+B],.055,.05,[0,1,0],TABL[i%4])}
  /* floreros con ramas de sakaki */
  for(const s of[-1,1]){O.torno([[.05,.57],[.085,.66],[.05,.78],[.06,.82],[.045,.82],[0,.78]],0x9fa7a0,12,s*1.45,2.35);const b=new THREE.Mesh(tuftGeo(9,.5,.16,k+s),MT(0x4c7f45,{side:THREE.DoubleSide}));b.position.set(s*1.45,.80,2.35);h.add(b)}
  cuelga(h,L,S,O,T);
  /* soga sagrada en la viga, con papeles y borlas */
  yield;malSoga(h,[-1.95,-1.3,-.65,0,.65,1.3,1.95].map(q=>new THREE.Vector3(q,2.62-.20*(1-q*q/3.8),3.16)),.075);for(const q of[-1.4,-.7,.7,1.4])shide(h,q,2.40-.12*(1-q*q/3.8),3.20,0,.34);
  /* cascabel con su ranura y cordón de dos colores: cuelgan de un pivote y se mecen */
  const sz=new THREE.Group();sz.position.set(0,2.56,3.36);sz.userData.noMerge=true;h.add(sz);{const m=MT(0xd9b04a,{emissive:0x2a1c04});m.defines=Object.assign({},m.defines,{METAL:''});const P=[];for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*Math.PI;P.push(new THREE.Vector2(Math.max(.001,Math.cos(a)*.17*(Math.abs(a+.05)<.12?1.10:1)),Math.sin(a)*.165))}const b=new THREE.Mesh(new THREE.LatheGeometry(P,20),m);b.position.y=-.25;sz.add(b);const r=new THREE.Mesh(new THREE.TorusGeometry(.035,.012,6,12),m.clone());r.position.y=-.06;sz.add(r);
    const ra=new THREE.Mesh(new THREE.BoxGeometry(.30,.022,.035),MT(0x2a2118));ra.position.y=-.36;sz.add(ra);
    [0xb8432f,0xf0e8d8].forEach((c,q)=>{const V=[];for(let i=0;i<=30;i++){const a=i*.95+q*Math.PI;V.push(new THREE.Vector3(Math.cos(a)*.024,-.40-i*.041,Math.sin(a)*.024))}sz.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V),56,.027,6,false),MT(c)))});const bo=new THREE.Mesh(new THREE.ConeGeometry(.075,.24,12,1,false),MT(0xb8432f));bo.position.y=-1.72;sz.add(bo);compacta(sz)}
  gl(h,0xffc77a,3.4,0,1.8,2.1,.5);h.userData.suzu=sz;return h}

/* torre de la campana: postes inclinados sobre basas, riostras y tejado de paja. Las piezas móviles las pone lm-nara.js */
export function torreCampana(h,k){const L=new Acopio(),S=new Acopio(),T=new Acopio();S.prisma(rect(1.45,1.35,.03),[[-.4,1],[.24,1],[.29,.97]],0x8f8f86);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)losa(S,-1.4+i*.93+.012,-1.4+(i+1)*.93-.012,-1.3+j*.866+.012,-1.3+(j+1)*.866-.012,.315,.08,PIE[(i*2+j)%4],.88+.2*hash(i,j+k));
  for(const a of[-1,1])for(const b of[-1,1]){S.prisma(rect(.2,.2,.03),[[.30,1],[.44,.85]],0xa6a297,{x:a*1.05,z:b*.95});L.liston([a*1.05,.42,b*.95],[a*.90,3.34,b*.80],.22,.22,[0,0,b],MAD)}
  for(const y of[1.0,2.62]){const e=1.02-(y-.4)*.051,f=.92-(y-.4)*.051;for(const b of[-1,1]){if(!(y<2&&b>0))L.liston([-e-.22,y,b*f],[e+.22,y,b*f],.17,.09,[0,0,1],MADO);L.liston([b*e,y+.02,-f-.22],[b*e,y+.02,f+.22],.17,.09,[1,0,0],MADO)}}
  for(const b of[-1,1]){L.liston([-1.5,3.38,b*.82],[1.5,3.38,b*.82],.18,.17,[0,1,0],MAD);L.liston([b*.92,3.24,-1.4],[b*.92,3.24,1.4],.18,.17,[0,1,0],MAD)}L.liston([-1.05,3.22,0],[1.05,3.22,0],.2,.2,[0,1,0],MAD);
  for(let i=0;i<8;i++){const x=-1.4+i*.4;L.liston([x,3.50,-1.65],[x,3.50,1.65],.06,.07,[0,-1,0],MADO,1,1)}L.cara([[-1.5,3.54,-1.6],[1.5,3.54,-1.6],[1.5,3.54,1.6],[-1.5,3.54,1.6]],0x6b5745,.8);
  pajizo(T,L,3.9,3.6,3.48,1.35,{hil:6,seed:k+5,cum:1.1});cuelga(h,L,S,null,T)}
