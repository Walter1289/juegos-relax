/* rocas.js — rocas por reglas, no por modelo. La forma sale del orden en que una roca de verdad se hace:
   1) estratos: un plano de capas con su inclinación; las blandas se comen y las duras sobresalen;
   2) fracturas: tres familias de planos casi perpendiculares (capas y dos juntas) más algún desconchón: la roca es lo que queda dentro;
   3) desgaste: las aristas se redondean; mucho en un canto de río, poco en un peñasco, y siempre más bajo la línea del agua;
   4) vida: musgo donde se posa el agua y no da el sol, liquen en las caras secas, hueco oscuro al pie y en las juntas; en invierno, nieve encima.
   El color va por vértice, así todas las rocas de un lugar comparten material y se funden en una malla. */
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MT} from './base.js';
import {n3,toonGrad} from '../style.js';
import {veg} from '../pbr.js';
import {SE} from './world.js';
const azar=s=>{let a=(Math.floor((s+1)*7919.37)^0x5bd1e995)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const ICO=new Map(),ico=d=>{let g=ICO.get(d);if(!g){const q=new THREE.IcosahedronGeometry(1,d);q.deleteAttribute('uv');q.deleteAttribute('normal');g=mergeVertices(q,1e-4);ICO.set(d,g)}return g};
/* TIPO: redondeo de aristas (p alto = arista viva), hondura de los estratos, cuánto se achata, cuántos desconchones */
const TIPO={penasco:{p:15,es:.07,al:.86,de:4},canto:{p:5,es:.02,al:.66,de:2},monolito:{p:18,es:.045,al:1,de:3},laja:{p:12,es:.05,al:1,de:3}};
/* forma: malla con índice, radio medio r. o: {tipo, sy, det, agua (altura local de la línea de agua)} */
export function forma(r,seed=0,o={}){const T=TIPO[o.tipo]||TIPO.penasco,A=azar(seed),sy=o.sy||1,det=o.det||(r<.5?2:r<1.2?3:5),src=ico(det),g=new THREE.BufferGeometry(),n=src.attributes.position.count,sp=src.attributes.position.array,P=new Float32Array(n*3);
  const v=(x,y,z)=>{const l=Math.hypot(x,y,z);return[x/l,y/l,z/l]},ba=A()*6.28,bi=o.tipo==='monolito'?.05+A()*.1:.08+A()*.3,b=v(Math.cos(ba)*bi,1,Math.sin(ba)*bi),j=A()*3.14,PL=[];
  const pl=(nx,ny,nz,d)=>PL.push([...v(nx,ny,nz),d]);
  /* capas arriba y abajo; juntas en dos rumbos casi a escuadra, con caras a distintas distancias */
  pl(...b,.78+A()*.2);pl(-b[0],-b[1],-b[2],.8+A()*.2);
  for(const q of[0,1.571])for(const s of[1,-1]){const a=j+q+(A()-.5)*.5;pl(Math.cos(a)*s,(A()-.35)*.34,Math.sin(a)*s,.74+A()*.26)}
  for(let i=0;i<T.de;i++){const a=A()*6.28;pl(Math.cos(a),A()*1.5-.45,Math.sin(a),.8+A()*.16)}
  const HC=.34+A()*.2,du=[...Array(9)].map(()=>A()),oc=new Float32Array(n);
  for(let i=0;i<n;i++){const x=sp[i*3],y=sp[i*3+1],z=sp[i*3+2],moj=o.agua==null?0:sm(.12,-.1,y-o.agua/r),p=T.p*(1-moj*.6);let s=0,m1=0,m2=0;
    for(const q of PL){const d=(q[0]*x+q[1]*y+q[2]*z)/q[3];if(d>0){s+=Math.pow(d,p);if(d>m1){m2=m1;m1=d}else if(d>m2)m2=d}}
    let k=Math.pow(s,-1/p);
    const h=(x*b[0]+y*b[1]+z*b[2])*k/HC+4.2,c=Math.floor(h),f=h-c,ju=Math.exp(-Math.pow(Math.min(f,1-f)*7,2)),lat=1-Math.pow(Math.abs(x*b[0]+y*b[1]+z*b[2]),3);   /* juntas entre capas: solo se ven de lado */
    k*=1-T.es*lat*(du[c%9]*.9+ju*1.3)*(1-moj*.7);k*=1+.045*n3(x*2.6,y*2.6,z*2.6,seed)+.02*n3(x*6,y*6,z*6,seed+3);
    oc[i]=Math.min(1,ju*lat*.7+sm(.9,1,m2/Math.max(.01,m1))*-.25);
    P[i*3]=x*k*r;P[i*3+1]=y*k*r*T.al*sy;P[i*3+2]=z*k*r}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(src.index);g.computeVertexNormals();g.userData={oc,b,r,sy:T.al*sy};return g}
/* UV por la cara dominante, en metros, para materiales con textura propia */
const uvCaja=g=>{const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i)),x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(b>a&&b>c){u[i*2]=x;u[i*2+1]=z}else if(a>c){u[i*2]=z;u[i*2+1]=y}else{u[i*2]=x;u[i*2+1]=y}}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
export const formaUV=(r,seed,o)=>uvCaja(forma(r,seed,o));
let _roca=null,_mus=null;
export const ROCM=()=>_roca||(_roca=veg(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),'roca',1.7),_roca.userData.fijo=true,_roca);
export const MUSM=()=>_mus||(_mus=veg(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),'musgo'),_mus.userData.fijo=true,_mus);
const C=(h)=>new THREE.Color(h),LIQ=C(0xc9c6a8),SOM=C(0x3f4247),ALG=C(0x4c5a48),NIE=C(0xf1f5f8);
/* pinta por vértice: tono de cada capa, hueco en las juntas, pie oscuro, liquen en lo seco, algas bajo el agua. nm: normales ya giradas si la roca va rotada */
function pinta(g,c,seed,o){const p=g.attributes.position,n=g.attributes.normal,U=g.userData,a=new Float32Array(p.count*3),q=C(0),B=C(c),H=U.r*U.sy;
  const tib=B.clone().lerp(C(0xa8967c),.4),fri=B.clone().lerp(C(0x7f8b96),.4);
  for(let i=0;i<p.count;i++){const x=p.getX(i)/U.r,y=p.getY(i)/U.r,z=p.getZ(i)/U.r,ca=x*U.b[0]+y/U.sy*U.b[1]+z*U.b[2],w=n3(ca*5.5,x*.5,z*.5,seed),ny=n.getY(i);
    q.copy(B).lerp(w>0?tib:fri,Math.min(1,Math.abs(w)*1.5));q.lerp(SOM,Math.max(0,U.oc[i])*.6);
    q.lerp(SOM,sm(-.35,-.95,p.getY(i)/H)*.45);   /* al pie: tierra y poca luz */
    const l=sm(.3,.62,n3(x*4.3,y*4.3,z*4.3,seed+9))*sm(-.2,.4,ny)*.55;q.lerp(LIQ,l);
    if(o.agua!=null)q.lerp(ALG,sm(.2,-.05,p.getY(i)-o.agua)*.65);
    if(SE.snow)q.lerp(NIE,sm(.45,.75,ny+.15*n3(x*3,y*3,z*3,seed)));
    const v=.9+.16*sm(-.5,.9,ny);a[i*3]=q.r*v;a[i*3+1]=q.g*v;a[i*3+2]=q.b*v}
  g.setAttribute('color',new THREE.BufferAttribute(a,3))}
const musC=()=>SE.name==='Otoño'?0x8a9454:0x779a58;
/* manto de musgo: las caras que miran arriba (y algo hacia el norte, a la sombra), levantadas unos centímetros y metidas en la piedra por el borde */
export function manto(g,seed,cant=.5,ry=0,col=musC()){const SN=!!SE.snow;const p=g.attributes.position,n=g.attributes.normal,r=g.userData.r,ix=g.index.array,N=p.count,W=new Float32Array(N),um=1.02-cant*.62,sx=-Math.sin(ry),sz=-Math.cos(ry);
  for(let i=0;i<N;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r;W[i]=n.getY(i)+.2*(n.getX(i)*-sx+n.getZ(i)*sz)+.3*n3(x*2.4,y*2.4,z*2.4,seed+5)-um+.12}
  const mp=new Map(),P=[],K=[],I=[],q=C(0),c0=C(SN?0xf1f5f8:col),c1=c0.clone().multiplyScalar(SN?.9:.68),c2=c0.clone().lerp(C(SN?0xffffff:0xb3b878),.4);
  const pon=(id,x,y,z,nx,ny,nz,w0)=>{let v=mp.get(id);if(v!==undefined)return v;const w=sm(0,.3,w0),e=r*(-.012+.075*w*(.8+.4*n3(x*5,y*5,z*5,seed)));P.push(x+nx*e,y+ny*e,z+nz*e);
    q.copy(c1).lerp(c0,w).lerp(c2,w*sm(.1,.5,n3(x*3/r,1,z*3/r,seed+2)));K.push(q.r,q.g,q.b);mp.set(id,v=P.length/3-1);return v};
  const vx=i=>pon(i,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),W[i]);
  /* el borde del musgo es la línea exacta donde deja de crecer: se corta el triángulo, no se elige entero */
  const mz=(a,b)=>{if(a>b){const t=a;a=b;b=t}const t=W[a]/(W[a]-W[b]),L=(g)=>g(a)+(g(b)-g(a))*t;return pon(a*N+b+N,L(i=>p.getX(i)),L(i=>p.getY(i)),L(i=>p.getZ(i)),L(i=>n.getX(i)),L(i=>n.getY(i)),L(i=>n.getZ(i)),0)};
  for(let i=0;i<ix.length;i+=3){let a=ix[i],b=ix[i+1],c=ix[i+2];const k=(W[a]>0)+(W[b]>0)+(W[c]>0);if(!k)continue;if(k===3){I.push(vx(a),vx(b),vx(c));continue}
    /* gira hasta dejar en a el vértice que está solo en su lado */
    for(let t=0;t<2&&!((W[a]>0)===(k===1)&&(W[b]>0)!==(k===1)&&(W[c]>0)!==(k===1));t++){const h=a;a=b;b=c;c=h}
    const u=mz(a,b),v=mz(a,c);if(k===1)I.push(vx(a),u,v);else I.push(u,vx(b),vx(c),u,vx(c),v)}
  if(I.length<9)return null;const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(P,3));m.setAttribute('color',new THREE.Float32BufferAttribute(K,3));m.setIndex(I);m.computeVertexNormals();return m}
/* parte las normales donde la fractura es viva; los cantos rodados se quedan lisos */
const arista=(g,t)=>{if(t==='canto')return g;const cs=Math.cos(t==='monolito'?.42:.5),ix=g.index.array,p=g.attributes.position.array,k=g.attributes.color.array,nf=ix.length/3,nv=p.length/3,F=new Float32Array(nf*3),V=[...Array(nv)].map(()=>[]);
  for(let f=0;f<nf;f++){const a=ix[f*3]*3,b=ix[f*3+1]*3,c=ix[f*3+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;F[f*3]=x/l;F[f*3+1]=y/l;F[f*3+2]=z/l;for(let q=0;q<3;q++)V[ix[f*3+q]].push(f)}
  const P=[],K=[],N=[],I=new Uint32Array(ix.length);
  for(let v=0;v<nv;v++){const he=[];for(const f of V[v]){let x=0,y=0,z=0;for(const e of V[v])if(F[f*3]*F[e*3]+F[f*3+1]*F[e*3+1]+F[f*3+2]*F[e*3+2]>=cs){x+=F[e*3];y+=F[e*3+1];z+=F[e*3+2]}const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
      let id=-1;for(const h of he)if(Math.abs(N[h*3]-x)+Math.abs(N[h*3+1]-y)+Math.abs(N[h*3+2]-z)<.02){id=h;break}
      if(id<0){id=P.length/3;he.push(id);P.push(p[v*3],p[v*3+1],p[v*3+2]);K.push(k[v*3],k[v*3+1],k[v*3+2]);N.push(x,y,z)}for(let q=0;q<3;q++)if(ix[f*3+q]===v)I[f*3+q]=id}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));G.setIndex(new THREE.BufferAttribute(I,1));return G};
/* roca completa. o: {tipo, sy, det, agua, ry, musgo 0..1, verde, sx, sz}. Devuelve la malla de piedra; el musgo cuelga de ella */
export function roca(par,r,c,x,y,z,seed=0,o={}){const g=forma(r,seed,o),ry=o.ry==null?seed*1.7:o.ry;pinta(g,c,seed,o);const mu=o.musgo===0?null:manto(g,seed,o.musgo==null?.5:o.musgo,ry,o.verde);
  const m=new THREE.Mesh(arista(g,o.tipo),ROCM());m.position.set(x,y,z);m.rotation.y=ry;m.scale.set(o.sx||1,1,o.sz||1);par.add(m);if(mu)m.add(new THREE.Mesh(mu,MUSM()));return m}
/* ---------- soga sagrada (shimenawa) ajustada a la piedra ---------- */
/* contorno de una malla a la altura y: radio en cada rumbo. ens(ángulos,y) → puntos [x,z] en el marco de la malla */
export function contorno(g,y,n=28,hol=0){const p=g.attributes.position,ix=g.index.array,R=new Float32Array(n);
  const e=(a,b)=>{const ya=p.getY(a),yb=p.getY(b);if((ya-y)*(yb-y)>0||ya===yb)return null;const t=(y-ya)/(yb-ya);return[p.getX(a)+(p.getX(b)-p.getX(a))*t,p.getZ(a)+(p.getZ(b)-p.getZ(a))*t]};
  for(let i=0;i<ix.length;i+=3){const s=[e(ix[i],ix[i+1]),e(ix[i+1],ix[i+2]),e(ix[i+2],ix[i])].filter(Boolean);if(s.length<2)continue;
    for(let t=0;t<=8;t++){const X=s[0][0]+(s[1][0]-s[0][0])*t/8,Z=s[0][1]+(s[1][1]-s[0][1])*t/8,k=Math.round((Math.atan2(Z,X)/6.2832+1)*n)%n;R[k]=Math.max(R[k],Math.hypot(X,Z))}}
  for(let k=0;k<n;k++)if(!R[k])R[k]=Math.max(R[(k+1)%n],R[(k+n-1)%n],R[(k+2)%n]);
  /* una soga tensa no entra en los huecos: toma el mayor de los vecinos, suavizado */
  const M=R.map((v,k)=>Math.max(v,(R[(k+1)%n]+R[(k+n-1)%n])/2)),Q=M.map((v,k)=>(v*2+M[(k+1)%n]+M[(k+n-1)%n])/4+hol);
  return[...Q].map((v,k)=>{const a=k/n*6.2832;return[Math.cos(a)*v,Math.sin(a)*v]})}
/* cuerda de paja torcida de tres cabos en una sola malla: el perfil de trébol gira a lo largo */
export function soga(pts,rad,cerrada,vueltas=1.6){const cv=new THREE.CatmullRomCurve3(pts,!!cerrada),L=cv.getLength(),nt=Math.min(96,Math.max(12,Math.round(L/rad/1.6))),nr=9,g=new THREE.TubeGeometry(cv,nt,rad,nr,!!cerrada),p=g.attributes.position,uv=g.attributes.uv,c=new THREE.Vector3(),q=new THREE.Vector3(),K=new Float32Array(p.count*3),W=Math.round(L/rad/vueltas/3)*3,A=C(0xe9dca6),B=C(0xb19a5e),k0=C(0);
  const AN=[];for(let i=0;i<=nt;i++)AN.push(cv.getPointAt(cerrada?(i/nt)%1:i/nt,new THREE.Vector3()));
  for(let i=0;i<p.count;i++){const t=uv.getX(i),a=uv.getY(i)*6.2832,s=.5+.5*Math.cos(3*a-t*W*6.2832/3);c.copy(AN[Math.round(t*nt)]);q.fromBufferAttribute(p,i).sub(c).multiplyScalar(.78+.34*s).add(c);p.setXYZ(i,q.x,q.y,q.z);k0.copy(B).lerp(A,s);K[i*3]=k0.r;K[i*3+1]=k0.g;K[i*3+2]=k0.b}
  g.setAttribute('color',new THREE.BufferAttribute(K,3));g.computeVertexNormals();return g}
let _paja=null,_pap=null;const PAJ=()=>_paja||(_paja=new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true})),PAP=()=>_pap||(_pap=new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,side:THREE.DoubleSide}));
export const malSoga=(par,pts,rad,cerrada,v)=>{const m=new THREE.Mesh(soga(pts,rad,cerrada,v),PAJ());par.add(m);return m};
/* papel plegado en zigzag (shide): cuatro hojas cosidas en una malla, cada pliegue vuelve hacia delante */
let _shG=null;export const shideG=()=>{if(_shG)return _shG;const P=[],I=[];let x=0,y=0;for(let i=0;i<4;i++){const s=i%2?1:-1,w=.5,h=.36,z0=s*.05,z1=-s*.05,a=P.length/3;P.push(x-w/2,y,z0,x+w/2,y-.06,z0,x-w/2-.03,y-h,z1,x+w/2-.03,y-h-.06,z1);I.push(a,a+2,a+1,a+1,a+2,a+3);x+=.17;y-=h-.05}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.map((v,i)=>i%3===0?v-.25:v),3));g.setIndex(I);g.computeVertexNormals();return _shG=g};
export const shide=(par,x,y,z,ry,s=.5,o)=>{const m=new THREE.Mesh(shideG(),PAP());m.position.set(x,y,z);m.rotation.y=ry;m.scale.setScalar(s);if(o)m.rotation.z=o;par.add(m);return m};
/* soga y papeles alrededor de una roca ya creada */
export function sagrada(par,m,y,rad=.12,np=6){const pt=contorno(m.geometry,y,28,rad*.55),V=pt.map(([a,b],i)=>new THREE.Vector3(a,y+Math.sin(i/28*6.283+1)*rad*.6,b)),h=new THREE.Group();h.position.copy(m.position);h.rotation.copy(m.rotation);h.scale.copy(m.scale);par.add(h);
  malSoga(h,V,rad,true);for(let i=0;i<np;i++){const k=Math.floor((i+.5)/np*28),q=V[k],a=Math.atan2(q.z,q.x),f=1+rad*1.1/Math.hypot(q.x,q.z);shide(h,q.x*f,q.y-rad*.5,q.z*f,Math.PI/2-a,rad*4.2)}return h}
