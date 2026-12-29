/* casas.js — arquitectura procedural de la aldea.
   No hay modelos de casa: hay reglas. Cada casa sale de una semilla y de estos pasos, siempre en este orden:
     1. solar      → se parte en tramos de un ken (K); la planta son nx × nz tramos
     2. oficio     → tienda, posada, vivienda, casa de té o almacén (kura): decide plantas, materiales y tejado
     3. armazón    → un pilar en cada nudo de la retícula, solera, dintel (nageshi) y viga de alero (keta)
     4. fachadas   → cada tramo de cada lado recibe una pieza: puerta, mostrador, shōji, celosía, ventana redonda o muro liso
     5. tejado     → a dos aguas (kirizuma), a cuatro (yosemune) o mixto (irimoya), con la pendiente propia de teja o paja
     6. vida       → noren, rótulo, faroles, barriles, leña, caquis… lo que pide el oficio y la estación
   Detalle por distancia: lo que define la silueta se funde con el lugar; lo menudo (canes, celosías, remates de teja, enseres)
   va en una malla por casa que solo se dibuja de cerca (g.userData.finos, ver landmarks.js). */
import * as THREE from 'three';
import {tex,toonGrad} from '../style.js';
import {MT,spr} from './core.js';
import {SE} from './world.js';
import {hash} from './util.js';
import {Batch,tint} from './batch.js';
import {bx,cyl,gl,kanjiTex,roofGeo} from './lm-parts.js';
import {pon} from '../escultura.js';
export const K=1.45;                       // un tramo
const PI=Math.PI,SN=!!SE.snow,FRIO=SN||SE.name==='Otoño',DS={side:THREE.DoubleSide};
const WD=0x5a3f33,WDD=0x3a2a24,AHUM=0x37302e,NIEVE=0xf4f8fb;
const MURO=[0xe9dcc0,0xdcc7a0,0xe4d3b4,0xd2b48c,0xe8e0d0],TEJA=[0x5b5e68,0x4d5059,0x666570,0x54565c],PAJA=[0xb59a6a,0xa48a5e,0xab9468],TELA=[0x26396b,0x7a3a32,0x3f5a46,0x5a3f6a];
const ROT={tienda:['米','魚','茶','酒','味','薬'],posada:['宿','湯'],te:['茶']};
/* ---------- papeles y vanos encendidos: la carpintería va dibujada en la textura ---------- */
const lz=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshBasicMaterial({map:t})};
const luz=(x,w,h,a,b)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h)};
/* las hojas en un solo atlas: u 0-.25 shōji · .25-.5 shōji fino · .5-.75 celosía · .75-1 mushiko; abajo, cuatro mostradores */
const ATLAS=lz(512,512,(x,W,H)=>{
  const hoja=(ox,nx,ny,pie)=>{x.save();x.translate(ox,0);x.beginPath();x.rect(0,0,128,256);x.clip();luz(x,128,256,'#fff0cd','#f0d09a');for(let i=0;i<9;i++){x.fillStyle='rgba(190,140,80,.05)';x.beginPath();x.ellipse((i*47)%128,(i*83)%256,30,18,i,0,7);x.fill()}
    x.fillStyle='#4a332a';const h=pie?200:256;for(let i=1;i<nx;i++)x.fillRect(i*128/nx-1.5,0,3,h);for(let j=1;j<ny;j++)x.fillRect(0,j*h/ny-1.5,128,3);x.fillRect(0,0,6,256);x.fillRect(122,0,6,256);x.fillRect(0,0,128,7);x.fillRect(0,249,128,7);
    if(pie){x.fillStyle='#6d4c3a';x.fillRect(6,h,116,50);x.fillStyle='#4a332a';x.fillRect(0,h-3,128,6);for(let i=0;i<9;i++){x.fillStyle='rgba(30,18,12,.25)';x.fillRect(6,h+6+i*5,116,1)}}x.restore()};
  hoja(0,3,5,true);hoja(128,4,9,false);
  x.save();x.translate(256,0);luz(x,128,256,'#e9b877','#c98a48');x.fillStyle='#3b2a24';for(let i=0;i<=10;i++)x.fillRect(i*12.8-3.6,0,7.2,256);for(const y of[0,84,168,250])x.fillRect(0,y,128,7);x.restore();
  x.save();x.translate(384,0);x.fillStyle='#e6d8ba';x.fillRect(0,0,128,256);x.fillStyle='#d99a55';for(let i=0;i<8;i++)x.fillRect(12+i*14,40,6,176);x.restore();
  /* mostradores: estantes con género, a contraluz de una lámpara */
  const cosa=[(a,b)=>{x.fillRect(a-7,b-17,14,17);x.fillRect(a-3,b-22,6,6)},(a,b)=>{x.beginPath();x.ellipse(a,b-8,9,8,0,0,7);x.fill();x.fillRect(a-4,b-19,8,6)},(a,b)=>{x.fillRect(a-10,b-7,20,7);x.fillRect(a-9,b-14,18,6);x.fillRect(a-8,b-20,16,5)},(a,b)=>{x.beginPath();x.arc(a,b-7,7,0,7);x.arc(a+9,b-6,6,0,7);x.arc(a+4,b-15,6,0,7);x.fill()}],
    P=[['#8a3b30','#d9b26a','#5b6b74'],['#7d8f94','#c9bfa6','#4d6a78'],['#3f5a86','#a8483f','#c9a24f','#5f7a56'],['#c9702f','#8fa04c','#b7503a']];
  for(let q=0;q<4;q++){x.save();x.translate(q*128,256);const g=x.createRadialGradient(64,60,8,64,110,170);g.addColorStop(0,'#ffd996');g.addColorStop(.45,'#b87a3f');g.addColorStop(1,'#3a231a');x.fillStyle=g;x.fillRect(0,0,128,256);
    for(let e=0;e<4;e++){const y=84+e*50;x.fillStyle='#2c1c16';x.fillRect(4,y,120,5);for(let i=0;i<5;i++){x.fillStyle=P[q][(i*3+e*2+q)%P[q].length];cosa[q](17+i*24,y)}}
    x.fillStyle='#2c1c16';x.fillRect(0,0,4,256);x.fillRect(124,0,4,256);x.beginPath();x.arc(64,26,12,0,7);x.fillStyle='#fff3cf';x.fill();x.restore()}});
/* trozo del atlas [u0,v0,u1,v1] */
const UV={shoji:[0,.5,.25,1],fino:[.25,.5,.5,1],celosia:[.5,.5,.75,1],mushiko:[.75,.5,1,1],g0:[0,0,.25,.5],g1:[.25,0,.5,.5],g2:[.5,0,.75,.5],g3:[.75,0,1,.5]};
const hoja=(F,k,w,h,x,y,z=.03,rep=1)=>{const n=Math.max(1,rep),g=new THREE.PlaneGeometry(w,h,n,1).toNonIndexed(),p=g.attributes.position,uv=g.attributes.uv,[u0,v0,u1,v1]=UV[k],e=.002;
  for(let t=0;t<p.count;t+=6){let a=9e9,b=-9e9;for(let i=0;i<6;i++){a=Math.min(a,p.getX(t+i));b=Math.max(b,p.getX(t+i))}for(let i=0;i<6;i++)uv.setXY(t+i,p.getX(t+i)<(a+b)/2?u0+e:u1-e,p.getY(t+i)<0?v0+e:v1-e)}
  const m=new THREE.Mesh(g,ATLAS);m.position.set(x,y,z);F.add(m);return m};
/* ---------- tejados ---------- */
/* acumula faldones: borde(u) y cumbre(u) son puntos; entre ellos la altura sigue una curva y las esquinas se levantan */
class Faldon{constructor(den){this.p=[];this.u=[];this.i=[];this.d=den}
  tira(A,B,nu,nv,cc,lift,th){const b=this.p.length/3,L=[];
    for(let i=0;i<=nu;i++){const t=i/nu,a=A(t),c=B(t),e=Math.pow(Math.abs(2*t-1),3)*lift,run=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),w=Math.hypot(A(1)[0]-A(0)[0],A(1)[2]-A(0)[2]);
      this.p.push(a[0],a[1]+e-th,a[2]);this.u.push((t-.5)*w*this.d,-th*this.d);
      for(let j=0;j<=nv;j++){const v=j/nv;this.p.push(a[0]+(c[0]-a[0])*v,a[1]+(c[1]-a[1])*Math.pow(v,cc)+e*(1-v)*(1-v),a[2]+(c[2]-a[2])*v);
        const q=a[0]+(c[0]-a[0])*v,r=a[2]+(c[2]-a[2])*v,dx=A(1)[0]-A(0)[0],dz=A(1)[2]-A(0)[2],l=Math.hypot(dx,dz)||1;this.u.push(((q-(A(0)[0]+A(1)[0])/2)*dx+(r-(A(0)[2]+A(1)[2])/2)*dz)/l*this.d,run*v*this.d)}}
    const R=nv+2;for(let i=0;i<nu;i++)for(let j=0;j<R-1;j++){const a=b+i*R+j,c=a+R;this.i.push(a,c,a+1,c,c+1,a+1)}return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeVertexNormals();return g}}
const DEN={kawara:.62,straw:.55};
/* dos aguas con cumbrera a lo largo de x. ov: vuelo en los hastiales */
function dosAguas(F,w,d,h,o){for(const s of[1,-1])F.tira(t=>[(t-.5)*w*s,o.y||0,s*d/2],t=>[(t-.5)*w*s,(o.y||0)+h,0],4,4,o.cc,o.lift,o.th);return F}
function faldas(F,w,d,w1,d1,h,o){for(const [ax,az,L,D,l1,d2] of[[1,0,w,d,w1,d1],[0,-1,d,w,d1,w1],[-1,0,w,d,w1,d1],[0,1,d,w,d1,w1]]){const nx=-az,nz=ax;   /* n: hacia fuera */
    const P=(t,l,q,y)=>[ax*(t-.5)*l+nx*q/2,y,az*(t-.5)*l+nz*q/2];F.tira(t=>P(t,L,D,0),t=>P(t,l1,d2,h),4,3,o.cc,o.lift,o.th)}return F}
/* perfil del hastial: tablón (hafu) que sigue la pendiente y triángulo de pared */
function hastial(h,w,d,al,o,ov,mur){const n=6,ps=[];for(let i=0;i<=n;i++){const t=i/n*2-1;ps.push([t*d/2,(o.y||0)+al*Math.pow(1-Math.abs(t),o.cc)])}
  const hf={p:[],i:[]},wl={p:[],i:[]};for(const s of[-1,1]){const b=hf.p.length/3,c=wl.p.length/3;ps.forEach(([z,y],i)=>{hf.p.push(s*(w/2+.02),y+.03,z,s*(w/2+.02),y-.24,z);const q=Math.max(-1,Math.min(1,z/(d/2)*1.0));wl.p.push(s*(w/2-ov),(o.y||0)-.25,q*d/2*.9,s*(w/2-ov),y-.05,q*d/2*.9);
      if(i)for(const [t,k] of[[hf,b],[wl,c]])t.i.push(k+i*2-2,k+i*2-1,k+i*2,k+i*2,k+i*2-1,k+i*2+1)})}
  for(const [t,mt] of[[hf,MT(o.paja?0x7d6846:WDD,DS)],[wl,MT(mur,{map:tex('cal'),side:THREE.DoubleSide})]]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t.p,3));const u=[];for(let i=0;i<t.p.length;i+=3)u.push(t.p[i+2]*.5,t.p[i+1]*.5);g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(t.i);g.computeVertexNormals();h.add(new THREE.Mesh(g,mt))}}
/* planta w×d bajo alero, altura h, apoyado en y. Devuelve la altura de la cumbrera y su largo */
function tejado(h0,D,tipo,w,d,al,y,col,o){const h=new THREE.Group();h.position.set(o.x||0,y,o.z||0);h.rotation.y=o.ry||0;h0.add(h);const paja=!!o.paja,kd=paja?'straw':'kawara',den=DEN[kd],c={cc:paja?1.02:1.16,lift:o.lift==null?(paja?.05:.16):o.lift,th:paja?.34:.12,paja,y:0};
  const mk=(f,col2,dy=0)=>{const m=new THREE.Mesh(f.geo(),MT(col2,{side:THREE.DoubleSide,...(dy?{}:{map:tex(kd)})}));m.position.y=dy;if(dy)m.scale.set(.975,1,.975);h.add(m)},R=()=>{const F=new Faldon(den);let rl=w,yr=al;
    if(tipo==='kirizuma')dosAguas(F,w,d,al,c);
    else if(tipo==='yosemune'){rl=Math.max(.5,w-d*.82);faldas(F,w,d,rl,.02,al,c)}
    else{const w1=w-d*.52,d1=d*.5,a1=al*.42;faldas(F,w,d,w1,d1,a1,c);const F2=new Faldon(den);F2.p=F.p;F2.u=F.u;F2.i=F.i;dosAguas(F2,w1+.5,d1+.34,al-a1,{...c,y:a1-.06,lift:.05});rl=w1+.5}
    return[F,rl]};
  const [F,rl]=R();mk(F,col);if(SN)mk(F,NIEVE,.07);
  if(tipo==='kirizuma')hastial(h,w,d,al,c,o.ov||.4,o.mur);
  if(tipo==='irimoya'){const w1=w-d*.52+.5,d1=d*.5+.34;hastial(h,w1,d1,al*.58,{...c,y:al*.42-.06},.25,o.mur)}
  /* cumbrera: hiladas de teja y remates, o caballete de paja con travesaños */
  const rc=paja?0x7d6846:0x3b3c44;if(paja){const m=cyl(h,.2,.2,rl+.1,rc,0,al+.02,0,7,{map:tex('straw')});m.rotation.z=PI/2;const n=Math.max(2,Math.round(rl/.8));for(let i=0;i<=n;i++)for(const s of[-1,1])D.at(o.x||0,y,o.z||0,o.ry||0,b=>b.at((i/n-.5)*rl,al+.06,s*.13,0,q=>q.box(.09,.62,.07,WDD),s*.72))}
  else{bx(h,rl+.08,.2,.3,rc,0,al+.04,0,{map:tex('kawara')});bx(h,rl+.16,.09,.2,0x2f3037,0,al+.18,0,{});for(const s of[-1,1])pon(h,'oni',MT(0x3b3c44),s*(rl/2+.05),al-.08,0,.62,s*PI/2)}
  /* de cerca: canes bajo el alero y bocas de teja */
  D.at(o.x||0,y,o.z||0,o.ry||0,b=>{const sl=Math.atan2(al,d/2)*.72;
    for(const s of[-1,1])b.at(0,0,s*d/2,s>0?0:PI,q=>{const n=Math.round(w/.46);q.at(0,-.1,-.42,0,r=>{for(let i=0;i<n;i++)liston(r,.07,.08,.84,WD,((i+.5)/n-.5)*(w-.2),0,0,'y')},sl);
      if(!paja){const m=Math.round(w/.323);for(let i=0;i<m;i++){const x=((i+.5)/m-.5)*w,e=Math.pow(Math.abs(2*x/w),3)*c.lift;boca(q,x,e-.07,.02,.085,0x34363d)}}})});
  return{y:y+al,rl}}
/* listón pegado a algo por un lado: solo las tres caras que se ven (la mitad de vértices que una caja). cara: 'z' = queda libre hacia +z, 'y' = libre por abajo */
const liston=(b,w,h,d,c,x,y,z,cara)=>{const X=w/2,Y=h/2,Z=d/2;
  if(cara==='z'){b.quad([x-X,y-Y,z+Z],[x+X,y-Y,z+Z],[x+X,y+Y,z+Z],[x-X,y+Y,z+Z],c);b.quad([x+X,y-Y,z+Z],[x+X,y-Y,z-Z],[x+X,y+Y,z-Z],[x+X,y+Y,z+Z],c);b.quad([x-X,y-Y,z-Z],[x-X,y-Y,z+Z],[x-X,y+Y,z+Z],[x-X,y+Y,z-Z],c)}
  else{b.quad([x-X,y-Y,z-Z],[x+X,y-Y,z-Z],[x+X,y-Y,z+Z],[x-X,y-Y,z+Z],c);b.quad([x+X,y-Y,z+Z],[x+X,y-Y,z-Z],[x+X,y+Y,z-Z],[x+X,y+Y,z+Z],c);b.quad([x-X,y-Y,z-Z],[x-X,y-Y,z+Z],[x-X,y+Y,z+Z],[x-X,y+Y,z-Z],c)}};
/* boca de teja: media luna mirando afuera */
const boca=(b,x,y,z,r,c)=>{for(let i=0;i<4;i++){const a=i/4*PI,e=(i+1)/4*PI;b.tri([x,y,z],[x+Math.cos(a)*r,y+Math.sin(a)*r*1.1,z],[x+Math.cos(e)*r,y+Math.sin(e)*r*1.1,z],c)}};
/* ---------- piezas de fachada: F es el marco del tramo (x a lo largo, z hacia fuera) y b el lote de detalle en el mismo marco ---------- */
const PZ={
  liso(){},
  puerta(F,b,c){bx(F,1.06,1.98,.05,0x1b1512,0,1.27,.01,{});hoja(F,'shoji',.56,1.86,.24,1.25,.055);hoja(F,'shoji',.44,1.86,-.29,1.25,.045);bx(F,1.22,.12,.12,WDD,0,2.3,.05);bx(F,.95,.2,.5,0x8d8b86,0,.18,.42);
    if(c.noren!=null){b.box(1.25,.05,.05,WDD,0,2.2,.16);for(let i=0;i<3;i++){const x=(i-1)*.39;b.quad([x-.18,1.55,.19],[x+.18,1.55,.19],[x+.17,2.19,.15],[x-.17,2.19,.15],TELA[c.noren]);b.quad([x+.18,1.55,.188],[x-.18,1.55,.188],[x-.17,2.19,.148],[x+.17,2.19,.148],TELA[c.noren])}b.quad([-.13,1.72,.2],[.13,1.72,.2],[.13,1.98,.18],[-.13,1.98,.18],0xf1e8d6)}},
  shoji(F,b,c){hoja(F,'shoji',K-.18,1.78,0,1.3,.035,2);bx(F,K,.07,.1,WD,0,.38,.05);hoja(F,'fino',K-.18,.34,0,2.42,.03,2);b.box(.05,1.8,.05,WDD,0,1.3,.06)},
  koshi(F,b,c){hoja(F,'celosia',K-.24,1.22,0,1.62,.035,1);bx(F,K-.1,.08,.14,WDD,0,.99,.05);bx(F,K-.1,.08,.14,WDD,0,2.26,.05);const n=9;for(let i=0;i<n;i++)liston(b,.055,1.2,.07,WDD,((i+.5)/n-.5)*(K-.26),1.62,.09,'z')},
  mostrador(F,b,c){hoja(F,'g'+c.gen,K-.16,1.86,0,1.4,.03,1);bx(F,K-.1,.42,.62,0x6d4c3a,0,.5,.32,{map:tex('cedro')});
    const col=[[0x8a3b30,0xd9b26a],[0xc9bfa6,0x5b7a88],[0x3f5a86,0xa8483f],[0xc9702f,0x8fa04c]][c.gen];for(let i=0;i<6;i++){const x=((i+.5)/6-.5)*(K-.3),z=.22+(i%2)*.24;if(c.gen===2)b.box(.19,.16,.3,tint(col[i%2],.9+.04*i),x,.79,z);else if(c.gen===3){b.cyl(.13,.16,.09,7,0xa88a5a,x,.71,z);b.ball(.1,col[i%2],x,.82,z,1.1,.75,1.1,0)}else b.cyl(.07,c.gen?.1:.08,.24,7,col[i%2],x,.71,z)}
    /* toldo enrollable de tablas levantado con dos varas */
    b.at(0,2.36,.05,0,q=>{q.box(K-.12,.04,.7,0x7a5a46,0,0,.35);for(const s of[-1,1])q.box(.04,.04,.7,WDD,s*(K/2-.14),-.05,.35)},.28)},
  redonda(F,b,c){const g=new THREE.CircleGeometry(.52,20),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.252+uv.getX(i)*.246,.52+uv.getY(i)*.46);const m=new THREE.Mesh(g,ATLAS);m.position.set(0,1.55,.04);F.add(m);const r=new THREE.Mesh(new THREE.TorusGeometry(.54,.05,4,20),MT(WDD));r.position.set(0,1.55,.04);F.add(r)},
  mushiko(F,b,c){hoja(F,'mushiko',K*.66,.62,0,.72,.03,1);b.box(K*.72,.06,.08,WD,0,.38,.04);b.box(K*.72,.06,.08,WD,0,1.06,.04)},
  alta(F,b,c){hoja(F,'fino',K-.16,1.3,0,1.0,.035,2);b.box(.05,1.3,.05,WDD,0,1.0,.06)},
  tragaluz(F,b,c){bx(F,.5,.55,.1,0x2b2523,0,2.05,.04,{});for(const s of[-1,1])bx(F,.34,.62,.09,c.cal,s*.44,2.05,.08,{map:tex('cal')});bx(F,1.15,.07,.24,0x4d5059,0,2.42,.1,{map:tex('kawara')})},
  porton(F,b,c){bx(F,1.3,2.05,.1,0x2b2523,0,1.3,.02,{});for(const s of[-1,1]){const p=bx(F,.7,2.0,.12,0x2f2a2a,s*.92,1.3,.22,{map:tex('cedro')});p.rotation.y=-s*.5;b.at(s*.92,1.3,.22,-s*.5,q=>{for(const y of[-.7,0,.7])q.box(.66,.06,.15,0x1c1a1c,0,y,0);q.cyl(.05,.05,.05,6,0x8a7a4a,-s*.22,0,.08)})}bx(F,1.5,.14,.3,0x8d8b86,0,.2,.2)}};
/* ---------- enseres ---------- */
const VIDA={
  barril(b,c){for(const [x,z,y] of[[0,0,0],[.52,.1,0],[.25,.05,.52]])b.at(x,y,z,0,q=>{q.cyl(.25,.22,.5,9,0x9a7650);for(const h of[.1,.38])q.cyl(.262,.26,.05,9,0x5f7a4a,0,h,0)})},
  sake(b,c){for(let r=0;r<2;r++)for(let i=0;i<3-r;i++)b.at(i*.5+r*.25,r*.46,0,0,q=>{q.cyl(.23,.23,.46,9,0xe6dcc4);q.box(.24,.26,.02,[0xa8382f,0x26396b][(i+r)%2],0,.24,.23)})},
  lena(b,c){for(let r=0;r<4;r++)for(let i=0;i<6-(r>>1);i++)b.at(i*.19+(r%2)*.09,.1+r*.17,0,0,q=>q.cyl(.09,.09,.75,6,tint(0x8a6547,.85+hash(i,r)*.3),0,-.37,0),PI/2)},
  caquis(b,c){b.box(.05,.05,1.7,WDD,0,1.95,0);for(const z of[-.8,.8])b.box(.05,1.95,.05,WDD,0,.97,z);for(let i=0;i<7;i++){const z=-.66+i*.22;b.box(.012,.7,.012,0xd9c8a0,0,1.6,z);for(let j=0;j<3;j++)FRIO?b.ball(.065,0xe07a2f,0,1.42+j*.17,z,1,.9,1,0):b.cyl(.012,.035,.16,5,0xf2ead8,0,1.3+j*.18,z)}},
  maceta(b,c){b.cyl(.2,.26,.28,8,0x4d6a78);b.cyl(.035,.03,.3,5,0x5a3f33,.02,.28,0);b.ball(.24,0x5f8a55,.12,.68,0,1.2,.5,1,0);b.ball(.17,0x6f9a60,-.14,.52,.05,1.2,.5,1,0)},
  escoba(b,c){b.at(0,0,0,0,q=>{q.box(.035,1.2,.035,0x9a7a4a,0,.85,0);q.cyl(.13,.04,.4,6,0xb59a6a)},0,.16);b.at(.3,0,0,0,q=>{q.cyl(.16,.13,.26,8,0x9a7650);q.box(.02,.24,.02,WDD,.15,.36,0);q.box(.02,.24,.02,WDD,-.15,.36,0);q.box(.32,.03,.03,WDD,0,.48,0)})},
  cestas(b,c){for(let i=0;i<3;i++)b.at(i*.42,0,(i%2)*.18,0,q=>{q.cyl(.15,.2,.2,8,0xb59a6a);for(let j=0;j<4;j++)q.ball(.07,[0x8fa04c,0xc9702f,0xe8e0d0][i],Math.cos(j*1.6)*.08,.22,Math.sin(j*1.6)*.08,1,1,1,0)})},
  sombrilla(b,c){b.at(0,0,0,0,q=>{q.cyl(.03,.03,2.2,5,0x8a6a4a);q.cyl(1.05,.04,.42,10,0xb5423a,0,1.9,0);q.cyl(1.06,1.05,.03,10,0xe8dcc0,0,1.88,0)});b.box(1.3,.08,.5,0xa8382f,0,.42,.1);for(const s of[-1,1])b.box(.08,.4,.42,WD,s*.52,.2,.1)}};
const OFICIO={
  tienda:{al:[.5,.62],pl:s=>s>.5?2:1,vida:['barril','cestas','sake','escoba','maceta']},
  posada:{al:[.5,.6],pl:()=>2,vida:['maceta','sombrilla','sake']},
  vivienda:{al:[.55,.8],pl:()=>1,vida:['lena','caquis','escoba','maceta','barril']},
  te:{al:[.8,.95],pl:()=>1,vida:['sombrilla','maceta']},
  kura:{al:[.52,.6],pl:()=>1,vida:['sake','barril','lena']}};
/* una casa. o: x,z,rot,y (suelo),bajo (cuánto cae el terreno bajo la planta), nx,nz, tipo, seed. Devuelve {w,d,H,det} */
export function* casa(g,o){const s=o.seed,r=n=>hash(s,n+.5),T=o.tipo,of=OFICIO[T],nx=o.nx,nz=o.nz,w=nx*K,d=nz*K,h=new THREE.Group();h.position.set(o.x,o.y,o.z);h.rotation.y=o.rot;g.add(h);const D=new Batch();
  const kura=T==='kura',te=T==='te',pl=o.pl||of.pl(r(1)),H=o.H||(kura?3.1:te?2.45:2.65),H2=pl>1?(T==='posada'?2.15:1.35):0,mur=kura?0xf1ede2:MURO[r(2)*MURO.length|0],paja=te||(T==='vivienda'&&r(3)>.45),oscuro=!kura&&r(4)>.5,
    c={noren:(T==='tienda'||T==='posada')?r(5)*TELA.length|0:null,gen:r(6)*4|0,cal:mur},cal={map:tex('cal')},ced={map:tex('cedro')};
  /* 1-2 · zócalo de piedra que absorbe el desnivel, y cuerpo */
  const hz=.45+o.bajo;bx(h,w+.34,hz,d+.34,0x8a8782,0,.22-hz/2,0,{map:tex('stone')});
  bx(h,w,H,d,mur,0,.2+H/2,0,cal);
  if(kura)bx(h,w+.1,1.05,d+.1,0xffffff,0,.74,0,{map:tex('namako')});else bx(h,w+.05,oscuro?1.35:.85,d+.05,oscuro?AHUM:0x7a5a46,0,.2+(oscuro?.675:.425),0,ced);
  yield;
  /* 3 · armazón visto */
  if(!kura){for(let i=0;i<=nx;i++)for(const q of[-1,1])bx(h,.15,H,.15,WD,(i-nx/2)*K,.2+H/2,q*d/2);for(let j=1;j<nz;j++)for(const q of[-1,1])bx(h,.15,H,.15,WD,q*w/2,.2+H/2,(j-nz/2)*K);
    for(const q of[-1,1]){bx(h,w+.3,.2,.2,WD,0,.1+H,q*d/2);bx(h,.2,.2,d+.3,WD,q*w/2,.1+H,0);bx(h,.1,.1,d,WD,q*(w/2+.02),2.42,0)}bx(h,w,.1,.1,WD,0,2.42,-d/2-.02)}
  else for(const [y,e] of[[1.32,.16],[H+.02,.22]])bx(h,w+e,.12,d+e,0xf6f3ea,0,y,0,cal);
  yield;
  /* 4 · fachadas: qué pieza va en cada tramo */
  const lado=(i,n,dist,ry,y,piezas)=>{const G=new THREE.Group();G.rotation.y=ry;G.position.y=y;h.add(G);piezas.forEach((p,j)=>{const x=(j-(n-1)/2)*K,F=new THREE.Group();F.position.set(x,0,dist);G.add(F);D.save();D.T(0,y,0,ry);D.T(x,0,dist);PZ[p](F,D,c);D.restore()})};
  const pu=T==='tienda'?(r(7)>.5?0:nx-1):nx>3?1+(r(7)*(nx-2)|0):r(7)*nx|0,fr=[],ot=(n,l)=>Array.from({length:n},(_,j)=>{const q=r(20+l*7+j);return kura?(j===(n>>1)&&l!==2?'tragaluz':'liso'):q>.66?'koshi':q>.52&&T!=='tienda'?'shoji':'liso'});
  for(let j=0;j<nx;j++)fr.push(kura?(j===(nx>>1)?'porton':'liso'):j===pu?'puerta':T==='tienda'?(r(30+j)>.25?'mostrador':'koshi'):te?(Math.abs(j-pu)===1?'redonda':'shoji'):T==='posada'?(r(30+j)>.5?'koshi':'shoji'):(r(30+j)>.35?'shoji':'koshi'));
  if(kura&&nx%2===0){fr.fill('liso');const F=new THREE.Group();F.position.set(0,0,d/2+.06);h.add(F);D.save();D.T(0,0,d/2+.06);PZ.porton(F,D,c);D.restore()}
  lado(0,nx,d/2+(kura?.06:.03),0,0,fr);lado(1,nz,w/2+(kura?.06:.03),PI/2,0,ot(nz,1));lado(2,nx,d/2+.03,PI,0,ot(nx,2));lado(3,nz,w/2+(kura?.06:.03),-PI/2,0,ot(nz,3));
  yield;
  /* galería, tejadillo bajo del frente y planta alta */
  let top=.2+H,wT=w,dT=d,zT=0;
  if(T==='vivienda'||T==='posada'){bx(h,w+.2,.1,.95,0xa8805e,0,.42,d/2+.5,ced);for(let i=0;i<=nx;i++)bx(h,.1,.5,.1,WD,(i-nx/2)*(K+.02),.15,d/2+.92);if(r(8)>.4){D.box(w,.05,.06,WD,0,.95,d/2+.93);for(let i=0;i<=nx*3;i++)if(Math.abs((i/(nx*3)-.5)*w-(pu-(nx-1)/2)*K)>.6)D.box(.04,.5,.04,WD,(i/(nx*3)-.5)*w,.7,d/2+.93)}}
  const alero=(y,an,col)=>{const F=new Faldon(DEN.kawara);F.tira(t=>[(t-.5)*(w+.7),y,d/2+an],t=>[(t-.5)*(w+.7),y+.46,d/2-.05],3,2,1.05,.04,.08);const m=new THREE.Mesh(F.geo(),MT(col,{side:THREE.DoubleSide,map:tex('kawara')}));h.add(m);if(SN){const q=new THREE.Mesh(F.geo(),MT(NIEVE,DS));q.position.y=.05;h.add(q)}
    for(let i=0;i<=nx;i++)D.at((i-nx/2)*K,y+.02,d/2,0,q=>{q.box(.07,.07,an-.12,WD,0,.02,an/2);q.at(0,-.32,.02,0,e=>e.box(.06,.06,an*.72,WD,0,0,an*.36),-.62)});const n=Math.round((w+.7)/.323);for(let i=0;i<n;i++)boca(D,((i+.5)/n-.5)*(w+.7),y-.05,d/2+an+.02,.08,0x34363d)};
  const teja=TEJA[r(9)*TEJA.length|0];
  if(pl>1){alero(top-.12,1.05,teja);const G2=.0;bx(h,w-G2,H2,d*.82,T==='posada'?mur:mur,0,top+H2/2,-d*.05,cal);const d2=d*.82,z2=-d*.05;for(let i=0;i<=nx;i++)for(const q of[-1,1])bx(h,.12,H2,.12,WD,(i-nx/2)*K,top+H2/2,z2+q*d2/2);for(const q of[-1,1])bx(h,w+.2,.16,.16,WD,0,top+H2-.08,z2+q*d2/2);
    const G=Array.from({length:nx},(_,j)=>T==='posada'?'alta':r(40+j)>.2?'mushiko':'liso');h.children.length;lado(0,nx,d2/2+z2+.03,0,top+(T==='posada'?.1:.0),G);
    if(T==='posada'){const y=top+.34,z=d2/2+z2+.62;D.box(w+.2,.07,.7,0x7a5a46,0,y-.02,z-.3);D.box(w+.24,.07,.07,0x8a2f28,0,y+.62,z);D.box(w+.24,.05,.05,0x8a2f28,0,y+.32,z);const n=nx*4;for(let i=0;i<=n;i++)liston(D,i%4?.035:.08,.66,i%4?.035:.08,0x8a2f28,(i/n-.5)*(w+.2),y+.32,z,'z')}
    top+=H2;dT=d2;zT=z2}
  else if(T==='tienda')alero(2.5,1.0,teja);
  yield;
  /* 5 · tejado */
  const ry=kura?PI/2:0,tt=kura?'kirizuma':paja?'yosemune':T==='vivienda'?'irimoya':r(10)>.72&&nx>3?'irimoya':'kirizuma',W=(ry?dT:wT)+(tt==='kirizuma'?1.0:1.5),De=(ry?wT:dT)+(kura?1.1:1.5),al=De/2*(of.al[0]+(of.al[1]-of.al[0])*r(11)),Tj=tejado(h,D,tt,W,De,al,top-(kura?0:.06),paja?PAJA[r(12)*3|0]:teja,{ry,z:zT,paja,mur,ov:.5});
  /* respiradero del hogar sobre la cumbrera */
  if(T==='vivienda'||T==='te'||T==='posada'){if(!paja&&T==='vivienda'){bx(h,1.1,.5,.8,WD,0,Tj.y+.1,zT,ced);const F=dosAguas(new Faldon(DEN.kawara),1.7,1.5,.42,{cc:1.1,lift:.04,th:.08});const m=new THREE.Mesh(F.geo(),MT(teja,{side:THREE.DoubleSide,map:tex('kawara')}));m.position.set(0,Tj.y+.34,zT);h.add(m)}
    if(r(13)>.35){const sm=spr(0xffffff,2.6);sm.material.blending=THREE.NormalBlending;sm.material.opacity=.24;sm.position.set(0,Tj.y+1.5,zT);h.add(sm)}}
  yield;
  /* 6 · oficio: rótulo, farol y enseres */
  const lf=(x,y,z,col=0xd9453a,sc=1)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.2*sc,.2*sc,.5*sc,9,3),new THREE.MeshBasicMaterial({color:col})),p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const e=1-Math.pow(Math.abs(p.getY(i))/(.25*sc),2)*.32;p.setX(i,p.getX(i)*e);p.setZ(i,p.getZ(i)*e)}m.position.set(x,y,z);h.add(m);
    for(const q of[-1,1])D.cyl(.1*sc,.1*sc,.05,8,0x1e2028,x,y+q*.25*sc-.025,z);for(const q of[-.14,-.05,.05,.14])D.cyl(.2*sc,.2*sc,.012,9,0x8a2a22,x,y+q*sc,z);D.box(.015,.3,.015,0x2a2018,x,y+.42*sc,z);gl(h,0xffb27a,2.6*sc,x,y,z,.55)};
  const pxu=(pu-(nx-1)/2)*K;
  if(T==='tienda'||T==='posada'){lf(pxu-.8,2.02,d/2+.78);if(T==='posada')lf(pxu+.8,2.02,d/2+.78,0xf0c050);if(ROT[T]){const ch=ROT[T][r(14)*ROT[T].length|0],m=new THREE.Mesh(new THREE.PlaneGeometry(.5,1.25),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:kanjiTex(ch,'#5a3f33','#f1e2bd',96,240),side:THREE.DoubleSide})),sx=pu?-1:1;m.position.set(sx*(w/2+.16),2.1,d/2+.62);h.add(m);D.box(.06,.06,.7,WDD,sx*(w/2+.02),2.76,d/2+.4)}}
  else if(te)lf(pxu+.85,1.95,d/2+.6,0xf6e6c0,.9);else if(!kura)lf(pxu-.75,1.98,d/2+.5,0xf0d8a0,.85);
  if(!kura)for(const q of[-1,1])gl(h,0xffc27a,3.6,q*w*.27,1.6,d/2+.7,.6);
  if(!o.sinVida){const L=of.vida,a=r(15)*L.length|0,b=(a+1+(r(16)*(L.length-1)|0))%L.length;D.at(w/2+.55,.0,d/2-.55,.2,q=>VIDA[L[a]](q,c));if(b!==a)D.at(-w/2-1.5,.0,d/2-.35,-.15,q=>VIDA[L[b]](q,c))}
  yield;
  const m=D.mesh(finoM());m.layers.set(1);m.receiveShadow=true;m.visible=false;h.add(m);(g.userData.finos||(g.userData.finos=[])).push({m,x:o.x,z:o.z});
  return{h,w,d,H,pu:pxu}}
const finoM=()=>new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true});
/* reparto de oficios por orilla: comercio junto al agua, viviendas y almacenes detrás */
export const REPARTO=[['tienda','vivienda','kura','posada','te','vivienda','tienda'],['posada','tienda','vivienda','kura','tienda','vivienda','te']];
export const PLANTA={tienda:[4,3],posada:[4,3],vivienda:[4,3],te:[3,2],kura:[3,3]};
/* las texturas se pintan al arrancar, no al llegar a la aldea */
for(const k of['kawara','cal','namako','cedro','stone','straw'])tex(k);
