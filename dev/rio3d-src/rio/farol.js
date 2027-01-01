/* farol.js — faroles de madera y papel de la aldea. Dos piezas: el de la plaza (seis caras, basa de piedra, tejado de tejuela lacada) y el de calle (cuatro caras).
   Cada uno se arma una sola vez como geometría con color por vértice y se repite: lo que cambia es el papel (ideograma, luz) y el giro.
   El papel es washi pintado en un lienzo: uno con el dibujo a la luz del día y otro con lo que se ve al trasluz (centro cálido, fibras y sombra de las varillas). */
import * as THREE from 'three';
import {MT,glowTex} from './base.js';
import {gl} from './lm-parts.js';
import {moss} from './lm-deco.js';
import {tex,toonGrad} from '../style.js';
import {hash} from './util.js';
const TAU=Math.PI*2,_c=new THREE.Color();
/* ---------- acopio de piezas: triángulos sueltos con normal plana, UV en metros y color por vértice ---------- */
export class Acopio{constructor(){this.P=[];this.N=[];this.U=[];this.C=[];this.I=[]}
  cara(q,col,v=1,nn){/* polígono convexo, en sentido antihorario visto desde fuera */const a=q[0],b=q[1],c=q[q.length-1],e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    let n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);const k=this.P.length/3;_c.set(col).multiplyScalar(v);
    const el=Math.hypot(...e)||1,t=e.map(x=>x/el),b2=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]],vert=Math.abs(t[1])>.7;   /* la veta corre a lo largo */
    q.forEach((p,i)=>{this.P.push(...p);this.N.push(...(nn?nn[i]:n));const u=(p[0]*t[0]+p[1]*t[1]+p[2]*t[2])*1.1,w=(p[0]*b2[0]+p[1]*b2[1]+p[2]*b2[2])*1.1;this.U.push(...(vert||el<.12?[w,u]:[u,w]));this.C.push(_c.r,_c.g,_c.b)});
    for(let i=1;i<q.length-1;i++)this.I.push(k,k+i,k+i+1)}
  /* prisma por niveles: perfil [x,z] antihorario visto desde arriba; niveles [y,escala] */
  prisma(per,niv,col,{x=0,z=0,v=1,tapa=1,base=0}={}){const n=per.length,p=(i,[y,e])=>[x+per[i%n][0]*e,y,z+per[i%n][1]*e];
    for(let j=0;j<niv.length-1;j++)for(let i=0;i<n;i++)this.cara([p(i,niv[j]),p(i+1,niv[j]),p(i+1,niv[j+1]),p(i,niv[j+1])],col,v*(1+(((i*7+j*3)%5)-2)*.012));
    if(tapa){const t=niv[niv.length-1];this.cara(per.map((_,i)=>p(i,t)),col,v)}if(base)this.cara(per.map((_,i)=>p(n-i,niv[0])),col,v*.7)}
  /* listón entre dos puntos, de sección a×b; r: hacia dónde mira la cara a */
  liston(A,B,a,b,r,col,v=1,fino=0){/* fino: sin testas ni la cara de atrás, que nadie ve */const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),t=d.map(x=>x/l),k=r[0]*t[0]+r[1]*t[1]+r[2]*t[2];let o=r.map((x,i)=>x-t[i]*k);const ol=Math.hypot(...o);o=o.map(x=>x/ol);const s=[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]];
    const p=(Q,i,j)=>[0,1,2].map(m=>Q[m]+o[m]*i*b/2+s[m]*j*a/2),R=[[1,-1],[1,1],[-1,1],[-1,-1]];
    for(let i=0;i<4;i++){if(fino&&i===2)continue;const e=R[i],f=R[(i+1)%4];this.cara([p(A,...e),p(B,...e),p(B,...f),p(A,...f)].reverse(),col,v)}
    if(fino)return;this.cara(R.map(e=>p(B,...e)),col,v);this.cara(R.map(e=>p(A,...e)).reverse(),col,v)}
  torno(per,col,n=16,x0=0,z0=0){for(let j=0;j<per.length-1;j++){const [r0,y0]=per[j],[r1,y1]=per[j+1],m=Math.hypot(y1-y0,r0-r1)||1,nr=(y1-y0)/m,ny=(r0-r1)/m;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,q=(r,y,g)=>[x0+Math.cos(g)*r,y,z0+Math.sin(g)*r],N=g=>[Math.cos(g)*nr,ny,Math.sin(g)*nr];this.cara([q(r0,y0,b),q(r0,y0,a),q(r1,y1,a),q(r1,y1,b)],col,1,[N(b),N(a),N(a),N(b)])}}}
  geo(){const g=new THREE.BufferGeometry(),f=(a,s)=>new THREE.Float32BufferAttribute(a,s);g.setAttribute('position',f(this.P,3));g.setAttribute('normal',f(this.N,3));g.setAttribute('uv',f(this.U,2));g.setAttribute('color',f(this.C,3));g.setIndex(this.I);return g}}
const poli=(n,r,g=0)=>Array.from({length:n},(_,i)=>{const a=g-i/n*TAU;return[Math.cos(a)*r,Math.sin(a)*r]});
/* cuadrado con las aristas achaflanadas */
export const chaf=(w,c=.18)=>{const h=w/2,k=h*(1-c*2);return[[h,k],[h,-k],[k,-h],[-k,-h],[-h,-k],[-h,k],[-k,h],[k,h]]};
/* tejado de n aguas: hiladas de tejuela que se montan unas sobre otras, aleros levantados en las esquinas, limatesas y remate */
function tejado(M,L,n,R,y,h,col,o={}){const gi=o.g||0,H=o.hil||5,S=o.seg||6,lift=o.lift||.05,ap=.12;
  const E=(f,u)=>{const a=gi-f/n*TAU,b=gi-(f+1)/n*TAU;return[Math.cos(a)*(1-u)+Math.cos(b)*u,Math.sin(a)*(1-u)+Math.sin(b)*u]};
  const p=(f,u,v,e=0)=>{const q=E(f,u),c=Math.pow(Math.abs(2*u-1),3),k=R*(1-v*(1-ap))*(1+.05*c*(1-v));return[q[0]*k,y+h*Math.pow(v,1.45)+lift*c*(1-v)*(1-v)+e,q[1]*k]};
  for(let f=0;f<n;f++){for(let j=0;j<H;j++){const v0=j/H,v1=(j+1)/H,ns=Math.max(2,S-Math.floor(j*.8)),e=.013;for(let i=0;i<ns;i++){const u0=i/ns,u1=(i+1)/ns,k=.80+.34*hash(f*31+j*7+n,i+5);
      M.cara([p(f,u0,v0,e),p(f,u1,v0,e),p(f,u1,v1,.001),p(f,u0,v1,.001)],col,k);M.cara([p(f,u0,v0,j?-.002:-.02),p(f,u1,v0,j?-.002:-.02),p(f,u1,v0,e),p(f,u0,v0,e)],col,k*.62)}}
    /* cielo del alero: tablas y cabios */
    for(let i=0;i<S;i++){const a=p(f,i/S,0,-.02),b=p(f,(i+1)/S,0,-.02),c=p(f,(i+1)/S,.55,-.045),d=p(f,i/S,.55,-.045);L.cara([b,a,d,c],0x6a4a36,.85)}
    if(n>4)for(let i=0;i<=3;i++){const u=.08+i*.28;L.liston(p(f,u,.015,-.03),p(f,u,.5,-.055),.016,.02,[0,-1,0],0x4a3226,1,1)}
    /* limatesa */
    let q=null;const Z=n>4?5:3;for(let i=0;i<=Z;i++){const a=p(f,0,i/Z,.018);if(i===0){a[0]*=1.035;a[2]*=1.035;a[1]+=.012}if(q)L.liston(q,a,.03,.026,[0,1,0],0x3a2723,1,i>1);q=a}}
  const t=y+h;L.torno([[0,t-.03],[R*ap*1.5,t-.02],[R*ap*1.5,t+.012],[R*ap*.8,t+.026],[R*ap*.5,t+.04]].reverse().map(([r,yy])=>[r,yy]).reverse(),0x3a2723,12);
  return t+.035}
/* remate en joya (hōju) de bronce viejo */
const joya=(O,y,e,n=12)=>O.torno([[.030,0],[.034,.012],[.018,.022],[.030,.040],[.038,.062],[.034,.084],[.018,.104],[.004,.124],[0,.128]].map(([r,h])=>[r*e,y+h*e]),0xc79a4c,n);
/* ---------- papel ---------- */
const CX=8,CY=2,KJ=['勇','和','恩','喜','静','赦','慈','友'];   /* cada ideograma responde a la sombra que aleja su farol (visit.js): miedo, enojo, envidia, tristeza, prisa, culpa, rencor, soledad */
let _pp=null;
function papel(){if(_pp)return _pp;const W=1024,Hh=512,w=W/CX,h=Hh/CY,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;return[c,c.getContext('2d')]},[c1,x]=mk(),[c2,z]=mk();let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  x.fillStyle='#efe5cd';x.fillRect(0,0,W,Hh);z.fillStyle='#000';z.fillRect(0,0,W,Hh);
  for(let k=0;k<CX*CY;k++){const X=(k%CX)*w,Y=(k/CX|0)*h;for(const q of[x,z]){q.save();q.beginPath();q.rect(X,Y,w,h);q.clip()}
    /* al trasluz: llama baja y al centro; el papel se apaga hacia las esquinas */
    let g=z.createRadialGradient(X+w/2,Y+h*.62,6,X+w/2,Y+h*.56,h*.62);g.addColorStop(0,'#fff3cf');g.addColorStop(.22,'#ffdf9c');g.addColorStop(.55,'#f6b765');g.addColorStop(1,'#b8652a');z.fillStyle=g;z.fillRect(X,Y,w,h);
    g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'rgba(120,84,44,.34)');g.addColorStop(.16,'rgba(150,112,64,.06)');g.addColorStop(.8,'rgba(150,112,64,.04)');g.addColorStop(1,'rgba(110,76,40,.36)');x.fillStyle=g;x.fillRect(X,Y,w,h);
    /* fibras de kozo */
    for(let i=0;i<46;i++){const a=X+r()*w,b=Y+r()*h,t=r()*6.28,l=8+r()*26,cl=r()<.6;for(const [q,al] of[[x,.30],[z,.17]]){q.strokeStyle=cl?`rgba(255,250,232,${al})`:`rgba(140,100,54,${al})`;q.lineWidth=.6+r()*.7;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(a+Math.cos(t)*l*.5+6*(r()-.5),b+Math.sin(t)*l*.5+6*(r()-.5),a+Math.cos(t)*l,b+Math.sin(t)*l);q.stroke()}}
    /* manchas de humedad */
    if(r()<.7){const a=X+r()*w,b=Y+h*(r()<.5?.04:.96),R=14+r()*20;const q=x.createRadialGradient(a,b,2,a,b,R);q.addColorStop(0,'rgba(140,98,52,.22)');q.addColorStop(.85,'rgba(140,98,52,.13)');q.addColorStop(1,'rgba(140,98,52,0)');x.fillStyle=q;x.fillRect(X,Y,w,h)}
    /* varillas interiores: apenas se notan de día, dan sombra de noche */
    for(let i=1;i<6;i++){const b=Y+i*h/6;x.fillStyle='rgba(120,86,48,.13)';x.fillRect(X,b-1,w,2);z.fillStyle='rgba(120,56,14,.30)';z.fillRect(X,b-2,w,4)}
    const tinta=k<8?KJ[k]:k===8||k===9?'灯':null;
    if(tinta)for(const [q,cl] of[[x,'rgba(38,28,24,.92)'],[z,'rgba(44,16,4,.93)']]){q.fillStyle=cl;q.font=`bold ${w*.70}px "Hiragino Mincho ProN","Noto Serif CJK JP","Yu Mincho","MS Mincho",serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(tinta,X+w/2,Y+h*.47)}
    if(k<8)for(const [q,cl] of[[x,'rgba(168,48,36,.85)'],[z,'rgba(150,30,10,.9)']]){q.fillStyle=cl;q.fillRect(X+w*.70,Y+h*.74,w*.13,w*.13)}
    if(k>=10&&k<14)for(const [q,cl] of[[x,'rgba(92,84,70,.62)'],[z,'rgba(96,40,8,.62)']]){/* hierbas de otoño a pincel y luna */q.strokeStyle=q.fillStyle=cl;for(let i=0;i<5;i++){const a=X+w*(.18+.15*i),in_=(k%2?1:-1)*(10+i*5),al=h*(.32+.11*((i*3+k)%4));q.lineWidth=2.2;q.beginPath();q.moveTo(a,Y+h);q.quadraticCurveTo(a+in_*.2,Y+h-al*.6,a+in_,Y+h-al);q.stroke();for(let j=0;j<6;j++){const u=.62+j*.075;q.beginPath();q.ellipse(a+in_*u+(j%2?4:-4),Y+h-al*u,1.8,4.2,in_>0?.5:-.5,0,TAU);q.fill()}}}
    for(const q of[x,z])q.restore()}
  const T=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};return _pp={map:T(c1),luz:T(c2)}}
/* caras de papel; celda(f) da la casilla del lienzo */
function caras(n,r,y0,y1,g,celda,e0=1){const P=[],N=[],U=[],I=[];for(let f=0;f<n;f++){const a=g-f/n*TAU,b=g-(f+1)/n*TAU,m=(a+b)/2,k=celda(f),u=(k%CX)/CX,v=1-((k/CX|0)+1)/CY,d=.004,i=P.length/3;
    for(const [q,y,s,t,e] of[[b,y0,1,0,e0],[a,y0,0,0,e0],[a,y1,0,1,1],[b,y1,1,1,1]]){P.push(Math.cos(q)*r*e,y,Math.sin(q)*r*e);N.push(Math.cos(m),0,Math.sin(m));U.push(u+d+(1/CX-2*d)*s,v+d+(1/CY-2*d)*t)}I.push(i,i+2,i+1,i,i+3,i+2)}
  const G=new THREE.BufferGeometry(),F=(a,s)=>new THREE.Float32BufferAttribute(a,s);G.setAttribute('position',F(P,3));G.setAttribute('normal',F(N,3));G.setAttribute('uv',F(U,2));G.setIndex(I);return G}
const matPapel=()=>{const p=papel();return new THREE.MeshToonMaterial({gradientMap:toonGrad,map:p.map,emissiveMap:p.luz,emissive:0x000000})};
/* ---------- armazones (una sola vez cada uno) ---------- */
const WD=0x5b3d2c,W2=0x4a3125,ST=0xa6a29a;let _pz=null,_ca=null;
function cuerpo(L,O,n,r,y0,y1,g,e0){/* montantes, marcos y celosía */const V=(f,y,k=1)=>{const a=g-f/n*TAU,e=y0===y?e0:y1===y?1:e0+(1-e0)*(y-y0)/(y1-y0);return[Math.cos(a)*r*k*e,y,Math.sin(a)*r*k*e]};
  for(let f=0;f<n;f++){const o=V(f,y1),q=[o[0],0,o[2]];L.liston(V(f,y0,1.02),V(f,y1,1.02),.03,.03,q,W2);
    const m=V(f+.5,y1),no=[m[0],0,m[2]];for(const [y,a] of[[y0+.012,.034],[y1-.012,.034]])L.liston(V(f,y,1.02),V(f+1,y,1.02),a,.024,no,W2,1,1);
    const mez=(u,y)=>{const a=V(f,y,1.012),b=V(f+1,y,1.012);return[a[0]*(1-u)+b[0]*u,y,a[2]*(1-u)+b[2]*u]},h=y1-y0;
    for(const t of[.17,.86])L.liston(mez(.04,y0+h*t),mez(.96,y0+h*t),.010,.010,no,WD,1,1);for(const u of[.2,.8])L.liston(mez(u,y0+.02),mez(u,y1-.02),.009,.010,no,WD,1,1);
    /* cantoneras de latón */
    if(n>4)for(const y of[y0+.03,y1-.03]){const c=V(f,y,1.045);L.liston([c[0],y-.022,c[2]],[c[0],y+.022,c[2]],.034,.012,q,0x9c7a3e)}}}
function plaza(){if(_pz)return _pz;const S=new Acopio(),L=new Acopio(),T=new Acopio(),O=new Acopio(),H=Math.PI/6;
  /* basa: losa y plinto de seis caras con chaflán, y dado donde entra el poste */
  S.prisma(poli(6,.30,H),[[-.06,1.02],[.07,1],[.095,.93]],ST,{v:.92});S.prisma(poli(6,.205,H),[[.09,1],[.17,.98],[.205,.80]],ST);S.prisma(chaf(.19),[[.20,1],[.25,.92]],ST,{v:1.05});
  /* poste achaflanado que adelgaza, con zuncho y zapata */
  L.prisma(chaf(.112),[[.24,1.12],[.30,1],[.95,.84]],WD);O.prisma(chaf(.125),[[.30,1],[.335,1]],0x3a3a40,{base:1});O.prisma(chaf(.108),[[.80,1],[.825,1]],0x3a3a40,{base:1});
  /* ménsulas curvas y bandeja */
  for(let i=0;i<6;i++){const a=i/6*TAU,d=[Math.cos(a),0,Math.sin(a)],p=(r,y)=>[d[0]*r,y,d[2]*r],s=[-d[2],0,d[0]];let q=null;for(let j=0;j<=4;j++){const u=j/4,b=p(.04+.155*(1-Math.cos(u*1.571)),.80+.155*Math.sin(u*1.571));if(q)L.liston(q,b,.026,.034,s,W2,1,0);q=b}}
  L.prisma(poli(6,.262,0),[[.945,.93],[.96,1],[.985,1],[.997,.95]],WD,{base:1});L.prisma(poli(6,.225,0),[[.99,1],[1.02,.98]],W2);
  cuerpo(L,O,6,.232,1.02,1.52,0,.86);L.prisma(poli(6,.262,0),[[1.515,.95],[1.53,1],[1.55,1]],W2,{base:1});
  const t=tejado(T,L,6,.40,1.565,.215,0xa8452f,{lift:.055,g:0});joya(O,t,1);
  return _pz={S:S.geo(),L:L.geo(),T:T.geo(),O:O.geo()}}
function calle(){if(_ca)return _ca;const S=new Acopio(),L=new Acopio(),T=new Acopio(),O=new Acopio(),g=Math.PI/4;
  S.prisma(chaf(.40),[[-.12,1.04],[.06,1],[.085,.92]],ST,{v:.9});S.prisma(chaf(.24),[[.08,1],[.17,.88]],ST);
  L.prisma(chaf(.13),[[.16,1.1],[.24,1],[1.60,.82]],WD);O.prisma(chaf(.142),[[.24,1],[.27,1]],0x3a3a40,{base:1});
  /* travesaño para colgar y tornapuntas */
  L.liston([-.24,1.36,0],[.24,1.36,0],.045,.05,[0,0,1],W2);for(const s of[-1,1])for(const e of[0,1]){const d=e?[0,0,s]:[s,0,0];L.liston([d[0]*.045,1.42,d[2]*.045],[d[0]*.17,1.605,d[2]*.17],.03,.032,[-d[2],0,d[0]],W2)}
  L.prisma(chaf(.42,.08),[[1.60,.93],[1.615,1],[1.64,1],[1.655,.96]],WD,{base:1});
  cuerpo(L,O,4,.232,1.665,2.13,g,.88);L.prisma(chaf(.38,.08),[[2.125,.95],[2.14,1],[2.16,1]],W2,{base:1});
  const t=tejado(T,L,4,.42,2.18,.20,0x5a5456,{lift:.05,g,hil:3,seg:3});joya(O,t,.8,6);
  return _ca={S:S.geo(),L:L.geo(),T:T.geo(),O:O.geo()}}
const madera=()=>{const m=MT(0xffffff,{map:tex('wood'),vertexColors:true});m.color.multiplyScalar(1.14);return m},piedraM=()=>{const m=MT(0xffffff,{map:tex('hewn'),vertexColors:true});m.color.multiplyScalar(1.2);return m};
let _mt=null;export const mats=()=>{if(_mt)return _mt;const metal=MT(0xffffff,{vertexColors:true});metal.defines=Object.assign({},metal.defines,{METAL:''});const tj=MT(0xffffff,{vertexColors:true});tj.defines=Object.assign({},tj.defines,{BRI:'0.54'});_mt={S:piedraM(),L:madera(),T:tj,O:metal};for(const m of Object.values(_mt))m.userData.fijo=m.userData.comp=true;return _mt};
const monta=(h,G)=>{const M=mats();for(const k of['S','L','T','O'])h.add(new THREE.Mesh(G[k].clone(),M[k]))};
/* farol de la plaza: devuelve lo que visit.js enciende: b papel, s halo, c charco de luz en el suelo */
export function farolPlaza(par,x,z,ry,halo,seed){const h=new THREE.Group();h.position.set(x,0,z);h.rotation.set((hash(seed,3)-.5)*.02,ry,(hash(seed,5)-.5)*.02);par.add(h);monta(h,plaza());
  moss(h,.235*Math.cos(seed*2.1),.085,.235*Math.sin(seed*2.1),.075,seed,0x5f7f48);
  const c=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xff9d4a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));c.position.set(x,.115,z);c.userData.noMerge=true;c.visible=false;par.add(c);
  return{h,b:null,s:halo,c,x,z,ry,k:0,on:0}}
/* el papel se pone después de ordenar los faroles: así el ideograma coincide con la frase */
export function papelPlaza(par,l,i){const b=new THREE.Mesh(caras(6,.228,1.03,1.515,0,f=>f%2?i:10+(i+f)%6,.86),matPapel());b.userData.noMerge=true;b.position.set(l.x,0,l.z);b.rotation.copy(l.h.rotation);par.add(b);l.b=b}
let _pc=null;
export function farolCalle(par,x,y,z,ry,calido,i){const h=new THREE.Group();h.position.set(x,y,z);h.rotation.set((hash(i,151)-.5)*.05,ry,(hash(i,152)-.5)*.05);par.add(h);monta(h,calle());
  if(!_pc){_pc=[0xe8b478,0xe09468].map(c=>{const m=matPapel();m.emissive.setHex(c);m.userData.fijo=m.userData.comp=true;return m})}
  h.add(new THREE.Mesh(caras(4,.227,1.675,2.125,Math.PI/4,f=>f%2?10+(i+f)%6:8,.88),_pc[calido?0:1]));gl(h,calido?0xffc77a:0xff9a6a,3,0,1.92,0,.8);return h}
/* ---------- farol de papel plegable (chōchin): gajos entre varillas, más claro al centro donde está la vela ---------- */
const _gb=new Map();
export function globo(R,Hh,n=8,pan=.55){const key=[R,Hh,n].map(v=>v.toFixed(3)).join();let g=_gb.get(key);if(!g){const P=[],C=[];for(let j=0;j<=n*3;j++){const u=j/(n*3),q=2*u-1,s=(j%3)/3,su=(j%3)?1:0,r=R*(pan+(1-pan)*Math.sqrt(Math.max(0,1-q*q*.98)))*(su?1.0:.955);P.push(new THREE.Vector2(r,(u-.5)*Hh));const l=1-.42*q*q-(q>0?.10*q:0);C.push((su?1:.62)*l)}
    g=new THREE.LatheGeometry(P,12);const c=[],N=P.length;for(let i=0;i<g.attributes.position.count;i++){const v=C[i%N];c.push(v*1.06,Math.pow(v,1.25)*1.04,Math.pow(v,1.5))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));_gb.set(key,g)}return g.clone()}
export const globoMat=col=>new THREE.MeshBasicMaterial({color:col,vertexColors:true});
/* ---------- altar de la plaza: mesa de piedra, incensario de bronce con varas encendidas, sake y mandarinas ---------- */
export const rect=(a,b,c=.02)=>[[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c],[-a+c,b],[a-c,b]];
export function altar(par,x,z,humo){const h=new THREE.Group();h.position.set(x,0,z);par.add(h);const S=new Acopio(),O=new Acopio(),L=new Acopio(),D=.5;
  S.prisma(rect(.36,.68,.03),[[.0,1.02],[.09,1],[.115,.97]],ST,{v:.9});for(const s of[-1,1]){S.prisma(rect(.25,.09),[[.11,1.12],[.17,1],[.30,.86],[.38,1.02],[.41,1.1]],ST,{z:s*.44})}
  S.cara([[.17,.12,-.40],[.17,.12,.40],[.17,.40,.40],[.17,.40,-.40]].reverse(),ST,.82);S.cara([[-.17,.12,-.40],[-.17,.12,.40],[-.17,.40,.40],[-.17,.40,-.40]],ST,.82);
  S.prisma(rect(.35,.68,.03),[[.405,.95],[.425,1],[D-.02,1],[D,.965]],ST,{v:1.05,base:1});for(const s of[-1,1])S.liston([-.33,D+.004,s*.655],[.33,D+.004,s*.655],.05,.05,[0,1,0],ST,1.03);
  /* incensario trípode */
  const B=0x7d6a45,q=[[0,.05],[.07,.05],[.115,.08],[.135,.125],[.128,.165],[.108,.185],[.112,.200],[.140,.212],[.140,.224],[.122,.226],[.112,.205],[.0,.200]].map(([r,y])=>[r,D+y]);O.torno(q,B,20);
  for(let i=0;i<3;i++){const a=i*TAU/3+.5,c=Math.cos(a),e=Math.sin(a);O.liston([c*.075,D+.075,e*.075],[c*.10,D,e*.10],.034,.034,[c,0,e],B)}for(const s of[-1,1]){O.liston([0,D+.21,s*.128],[0,D+.285,s*.150],.05,.014,[0,0,s],B);O.liston([-.03,D+.29,s*.150],[.03,D+.29,s*.150],.016,.018,[0,1,0],B)}
  monta1(h,S,O);const cz=new THREE.Mesh(new THREE.CircleGeometry(.112,18).rotateX(-Math.PI/2),MT(0xb9b2a6));cz.position.y=D+.208;h.add(cz);
  for(let i=0;i<3;i++){const a=i*2.1,px=Math.cos(a)*.03,pz=Math.sin(a)*.03,tx=px*1.7,tz=pz*1.7,al=.17+i*.015;L.liston([px,D+.2,pz],[tx,D+.2+al,tz],.006,.006,[1,0,0],0x6f4a2c);const br=new THREE.Mesh(new THREE.SphereGeometry(.0065,6,5),new THREE.MeshBasicMaterial({color:0xff6a2a}));br.position.set(tx,D+.2+al,tz);h.add(br)}
  humo(h,0,D+.38,0,.16,.62,x+1);
  /* sanbō: bandeja de ciprés con mandarinas */
  L.prisma(rect(.10,.10,.02),[[D,1],[D+.075,.92]],0xc9a878,{z:.40});L.prisma(rect(.155,.155,.03),[[D+.075,.96],[D+.085,1],[D+.112,1.03]],0xd6b684,{z:.40,base:1});
  h.add(new THREE.Mesh(L.geo(),mats().L));
  for(const [a,b,c] of[[-.05,0,.33],[.05,0,.35],[0,0,.45],[.0,.062,.38]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.043,12,9).scale(1,.84,1),MT(0xe08a2e));m.position.set(a,D+.148+b,c+.02);h.add(m);const t=new THREE.Mesh(new THREE.ConeGeometry(.009,.012,5),MT(0x5f7a3c));t.position.set(a,D+.187+b,c+.02);h.add(t)}
  /* botella y dos copas de loza */
  const W=new Acopio();W.torno([[0,0],[.045,0],[.062,.03],[.064,.07],[.045,.115],[.021,.145],[.020,.165],[.031,.182],[.026,.184],[.012,.170]].map(([r,y])=>[r,D+y]),0xeae4d6,16);const bo=new THREE.Mesh(W.geo(),MT(0xffffff,{vertexColors:true}));bo.position.set(-.04,0,-.38);h.add(bo);
  for(const p of[[.09,-.31],[.10,-.45]]){const C=new Acopio();C.torno([[0,0],[.018,0],[.020,.010],[.040,.030],[.038,.032],[.018,.014],[0,.013]].map(([r,y])=>[r,D+y]),0xeae4d6,14);const m=new THREE.Mesh(C.geo(),MT(0xffffff,{vertexColors:true}));m.position.set(p[0],0,p[1]);h.add(m)}
  return h}
const monta1=(h,S,O)=>{const M=mats();h.add(new THREE.Mesh(S.geo(),M.S));h.add(new THREE.Mesh(O.geo(),M.O))};
/* banco de dos tablones sobre caballetes con espiga pasante */
export function banco(par,x,z,ry){const L=new Acopio(),h=new THREE.Group();h.position.set(x,0,z);h.rotation.y=ry;par.add(h);
  for(const s of[-1,1]){L.prisma(rect(.92,.118,.018),[[.46,.99],[.47,1],[.515,1],[.525,.99]],0x9a7355,{z:s*.124,base:1,v:s>0?1:.93});L.prisma(rect(.05,.17,.012),[[-.02,1.25],[.10,1.02],[.38,.92],[.462,1.1]],0x6a4735,{x:s*.62});L.prisma(rect(.03,.035,.006),[[.5,1],[.531,1]],0x5b3d2c,{x:s*.62});
    L.liston([s*.66,.20,0],[s*.72,.20,0],.022,.10,[0,1,0],0x4a3125)}
  L.liston([-.72,.22,0],[.72,.22,0],.045,.075,[0,1,0],0x6a4735);h.add(new THREE.Mesh(L.geo(),mats().L));return h}
