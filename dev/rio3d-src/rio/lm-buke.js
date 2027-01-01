/* lm-buke.js — casa del samurái (buke-yashiki). Marco de la casa: x ±4,27 · z −3,27 (fondo) … 3,2 (abierto al jardín) · galería hasta z 4,85 ·
   piso de la sala 0,74 · cielo 3,38. Tatamis sueltos con ribete, puertas correderas pintadas sobre pan de oro, tokonoma con poste natural,
   repisas escalonadas, cielo de tablas con varillas y shoji de retícula fina. La madera va en un Acopio (farol.js). */
import * as THREE from 'three';
import {tex,trunkGeo,toonGrad} from '../style.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,grainUV,kanjiTex,hipRoof} from './lm-parts.js';
import {byobu,ranma,yoroi,irori,ikebana,chochin,furin,zabuton,shokudai,katanaKake,torno} from './lm-deco.js';
import {interior,papel} from './lm-te.js';
import {Acopio,mats,rect,chaf} from './farol.js';
import {hash} from './util.js';
const F=.74,TE=3.38,TAU=6.2832,DK=0x4c382a,WD=0x76573f,CL=0xa27e5a,LC=0x2a1512;
/* ---------- pinturas de las puertas: pino viejo sobre rocas, o grullas entre juncos, en pan de oro. 1024 × 512, por partes ---------- */
const PI=new Map();
export function* pintura(kind){if(PI.has(kind))return PI.get(kind);const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let s=kind.length*911+7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  x.fillStyle='#c79f4c';x.fillRect(0,0,W,H);for(let j=0;j<9;j++)for(let i=0;i<17;i++){const v=r();x.fillStyle=`rgba(${v<.5?'255,226,150':'120,84,28'},${.05+v*.09})`;x.fillRect(i*61-r()*3,j*58-r()*3,61,58);x.strokeStyle='rgba(96,66,22,.20)';x.lineWidth=.8;x.strokeRect(i*61,j*58,61,58)}
  yield;for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(255,240,190,.10)':'rgba(90,60,20,.09)';x.fillRect(r()*W,r()*H,1+r()*5,1+r()*2)}
  /* bancos de niebla dorada con el borde festoneado */
  const nube=(cx,cy,l,a)=>{x.fillStyle=`rgba(247,218,140,${a})`;x.beginPath();for(let i=0;i<7;i++){const u=i/6-.5;x.ellipse(cx+u*l,cy+Math.sin(i*2.1+cx)*7,l*.13,15+8*Math.cos(u*3),0,0,TAU)}x.fill()};
  for(const [a,b,l] of[[150,70,330],[620,46,420],[930,150,260],[420,205,240]])nube(a,b,l,.5);
  const roca=(cx,cy,a,b)=>{const P=[];for(let i=0;i<14;i++){const t=Math.PI+i/13*Math.PI,k=.82+r()*.34;P.push([cx+Math.cos(t)*a*k,cy+Math.sin(t)*b*k])}const g=x.createLinearGradient(0,cy-b,0,cy);g.addColorStop(0,'#5f7a62');g.addColorStop(.35,'#4a5a56');g.addColorStop(1,'#2f3432');x.fillStyle=g;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.lineTo(cx+a,H);x.lineTo(cx-a,H);x.fill();x.strokeStyle='rgba(22,20,18,.8)';x.lineWidth=3;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.stroke();for(let i=0;i<9;i++){const p=P[2+r()*10|0];x.lineWidth=1+r()*2;x.strokeStyle='rgba(20,20,18,.42)';x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+r()*30-15,p[1]+30+r()*50);x.stroke()}};
  if(kind==='pino'){roca(250,H+10,170,130);roca(80,H+20,130,90);yield;
    /* tronco: pinceladas a lo largo de una curva, corteza en escamas */
    const Q=[[300,512],[330,400],[250,330],[330,262],[470,238],[560,170],[700,168],[850,120]],cat=(t)=>{const n=Q.length-1,i=Math.min(n-1,t*n|0),u=t*n-i,p=k=>Q[Math.max(0,Math.min(n,k))],f=m=>{const a=p(i-1)[m],b=p(i)[m],d=p(i+1)[m],e=p(i+2)[m];return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-e)*u*u+(3*b-a-3*d+e)*u*u*u)};return[f(0),f(1)]};
    const rama=(fn,w0,w1)=>{for(const [k,cc] of[[1.12,'#241b16'],[1,'#5b4334'],[.55,'#7a5c45']])for(let i=0;i<=90;i++){const t=i/90,p=fn(t),w=(w0+(w1-w0)*t)*k*.5;x.fillStyle=cc;x.beginPath();x.arc(p[0]-(k<.6?w*.5:0),p[1]-(k<.6?w*.4:0),w,0,TAU);x.fill()}for(let i=0;i<120;i++){const t=r(),p=fn(t),w=w0+(w1-w0)*t;x.strokeStyle='rgba(30,20,14,.55)';x.lineWidth=1.4;x.beginPath();x.arc(p[0]+(r()-.5)*w*.8,p[1]+(r()-.5)*w*.8,2+w*.10,r()*6,r()*6+3);x.stroke()}};
    rama(cat,62,12);yield;const R2=[[.42,560,330,24],[.30,150,262,26],[.62,640,300,16],[.80,900,220,11],[.55,450,120,15]].map(([t,a,b,w])=>{const o=cat(t);rama(u=>[o[0]+(a-o[0])*u,o[1]+(b-o[1])*u+Math.sin(u*3.1)*14],w,6);return[a,b]});yield;
    /* agujas: abanicos de trazos, tres verdes, con el borde de arriba claro */
    const pad=(cx,cy,l)=>{for(let q=0;q<3;q++)for(let i=0;i<l*.42;i++){const u=(r()-.5)*2,px=cx+u*l*.5,py=cy-Math.sqrt(Math.max(0,1-u*u))*l*.13*r()+q*3-4,a=-Math.PI/2+u*.9;for(let j=0;j<6;j++){const b=a+(j-2.5)*.27;x.strokeStyle=['rgba(28,56,42,.9)','rgba(52,96,62,.85)','rgba(118,152,84,.75)'][q];x.lineWidth=1.3;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b)*(13-q*2),py+Math.sin(b)*(13-q*2));x.stroke()}}};
    for(const [a,b,l] of[...R2.map(p=>[...p,170]),[850,120,190],[700,150,170],[520,190,150],[300,240,150],[780,235,130],[230,150,120],[980,175,120]]){pad(a,b,l);yield}
    x.fillStyle='#b5402f';x.beginPath();x.arc(905,58,25,0,TAU);x.fill()}
  else{x.fillStyle='rgba(58,92,112,.88)';x.beginPath();x.moveTo(0,430);x.bezierCurveTo(260,380,420,470,640,425);x.bezierCurveTo(800,392,930,430,W,408);x.lineTo(W,H);x.lineTo(0,H);x.fill();for(let i=0;i<34;i++){const y=425+r()*80,a=r()*W;x.strokeStyle='rgba(226,232,220,.42)';x.lineWidth=1.4;x.beginPath();x.moveTo(a,y);x.bezierCurveTo(a+22,y-7,a+44,y+7,a+66,y);x.stroke()}yield;
    for(let i=0;i<120;i++){const a=r()<.5?r()*300:700+r()*324,b=430+r()*60,l=80+r()*130,d=(r()-.5)*60;x.strokeStyle=['#3f6242','#5a7d4a','#2d4c3a'][i%3];x.lineWidth=2+r()*2;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+d*.2,b-l*.6,a+d,b-l);x.stroke();if(i%9===0){x.fillStyle='#41509a';for(let q=0;q<5;q++){x.beginPath();x.ellipse(a+d+Math.cos(q*1.26)*7,b-l+Math.sin(q*1.26)*7,9,5,q*1.26,0,TAU);x.fill()}x.fillStyle='#f0d070';x.beginPath();x.arc(a+d,b-l,3,0,TAU);x.fill()}}yield;
    /* grulla de pie: cuerpo, cola negra, cuello en S, patas */
    const gr=(px,py,e,f,al)=>{x.save();x.translate(px,py);x.scale(e*f,e);x.strokeStyle='#2c2a28';x.lineWidth=5;x.beginPath();x.moveTo(-8,40);x.lineTo(-12,95);x.lineTo(-4,142);x.moveTo(12,40);x.lineTo(16,92);x.lineTo(10,140);x.stroke();
      x.fillStyle='#f4efe2';x.strokeStyle='rgba(60,50,40,.65)';x.lineWidth=2;x.beginPath();x.moveTo(-72,30);x.bezierCurveTo(-40,-26,18,-34,46,-6);x.bezierCurveTo(52,30,10,54,-24,46);x.closePath();x.fill();x.stroke();for(let i=0;i<9;i++){x.strokeStyle='rgba(120,110,96,.5)';x.beginPath();x.moveTo(-50+i*9,20-i*3);x.quadraticCurveTo(-30+i*9,26,-14+i*6,40-i*3);x.stroke()}
      x.fillStyle='#26262a';for(let i=0;i<6;i++){x.beginPath();x.ellipse(-66-i*3,30+i*5,24,5,.5+i*.12,0,TAU);x.fill()}
      const C=al?[[42,-4],[74,-34],[58,-78],[78,-122]]:[[42,-2],[84,-14],[92,24],[112,58]];x.lineCap='round';for(const [w,cc] of[[17,'#f4efe2'],[9,'#2b2b2f']]){x.strokeStyle=cc;x.lineWidth=w;x.beginPath();x.moveTo(...C[0]);x.bezierCurveTo(...C[1],...C[2],...C[3]);x.stroke()}
      const q=C[3],d=al?-.15:1.0;x.save();x.translate(...q);x.rotate(d);x.fillStyle='#f4efe2';x.beginPath();x.ellipse(5,0,13,9,0,0,TAU);x.fill();x.fillStyle='#b5402f';x.beginPath();x.ellipse(3,-7,8,3.5,0,0,TAU);x.fill();x.fillStyle='#8a8a6a';x.beginPath();x.moveTo(16,-4);x.lineTo(46,2);x.lineTo(16,4);x.fill();x.fillStyle='#1c1a1a';x.beginPath();x.arc(8,-2,2,0,TAU);x.fill();x.restore();x.restore()};
    gr(430,262,1.15,1,1);yield;gr(625,300,1.0,-1,0);gr(180,322,.72,1,0);gr(890,250,.85,-1,1)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;PI.set(kind,t);return t}

/* un tatami con su ribete de tela; T es la caja con textura de quien llama, y la cara de arriba */
const TATA=[0xc9bf86,0xc0b67a,0xd0c590,0xbab27a];
export const tatami=(T,w,d,x,y,z,i)=>{T(w-.014,.03,d-.014,TATA[(hash(i,8)*4)|0],'straw',2.1,x,y-.015,z);for(const s of[-1,1])T(w-.014,.032,.05,0x39463a,'cloth',3,x,y-.0145,z+s*(d/2-.032))};
/* n puertas correderas de ancho ww centradas en x,z y giradas ry, con la pintura t repartida entre ellas. o: {h,L,D,y0 (canto de abajo),A (alto)}; de: [primera hoja, total] si solo toca una parte del cuadro */
export function* puertas(o,t,n,ww,x,z,ry,de=[0,n]){const {h,L,D,y0,A}=o,c=Math.cos(ry),s=Math.sin(ry),y=y0+A/2,hoja=new THREE.MeshToonMaterial({gradientMap:toonGrad,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.34});for(let i=0;i<n;i++){const u=(i-(n-1)/2)*ww,d=.03+(i%2)*.02,P=(a,b,e)=>[x+(u+a)*c+(d+e)*s,b,z-(u+a)*s+(d+e)*c],m=new THREE.Mesh(new THREE.PlaneGeometry(ww-.05,A-.05),hoja),v=m.geometry.attributes.uv;for(let q=0;q<4;q++)v.setX(q,(de[0]+i+v.getX(q))/de[1]);m.position.set(...P(0,y,0));m.rotation.y=ry;h.add(m);
  const f=[s,0,c];for(const e of[-1,1]){L.liston(P(e*(ww/2-.012),y-A/2,.006),P(e*(ww/2-.012),y+A/2,.006),.026,.03,f,LC);L.liston(P(-ww/2,y+e*(A/2-.012),.006),P(ww/2,y+e*(A/2-.012),.006),.03,.03,f,LC)}
  const a=(i%2?-1:1)*(ww/2-.11),an=new THREE.Mesh(new THREE.TorusGeometry(.034,.007,6,18),MT(0xb08a4a));an.position.set(...P(a,y-.05,.012));an.rotation.y=ry;h.add(D(an));const p=new THREE.Mesh(new THREE.CircleGeometry(.032,18),MT(0x1e1814));p.position.set(...P(a,y-.05,.006));p.rotation.y=ry;h.add(D(p));yield}}

export function* casaBuke(h,k){const L=new Acopio(),S=new Acopio(),dentro=new Set(),D=o=>{dentro.add(o);return o};
  const T=(w,a,d,c,map,dens,x,y,z)=>{const m=bx(h,w,a,d,c,x,y,z,{map:tex(map)});grainUV(m.geometry,w,a,d,dens,hash(x*3+z,y));return m},lam=(w,a,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,a),mat);m.position.set(x,y,z);m.rotation.y=ry;h.add(m);return D(m)};
  const post=(x,z,y0,y1,w=.17,c=DK)=>L.prisma(chaf(w),[[y0,1],[y1,1]],c,{x,z,tapa:0}),vx=(x0,x1,y,z,a,b,c=DK,f=1)=>L.liston([x0,y,z],[x1,y,z],a,b,[0,0,f],c),vz=(z0,z1,y,x,a,b,c=DK,f=1)=>L.liston([x,y,z0],[x,y,z1],a,b,[f,0,0],c);
  /* ---- basamento: bloque en sombra, zócalo de piedras y pies de la galería ---- */
  T(8.7,.95,6.7,0x4d463e,'stone',.6,0,.08,0);T(9.0,.16,6.6,0x5c4433,'plank',.6,0,.56,0);
  for(let i=0;i<15;i++){const x=-4.5+i*9/14;S.prisma(rect(.30,.16,.05),[[-.7,1.05],[.30+hash(i,k)*.05,1],[.36+hash(i,k)*.05,.93]],[0x9d9a92,0x8c8b84,0xa9a498][i%3],{x,z:3.5,v:.8+.2*hash(i,3)})}
  yield;for(let i=0;i<6;i++){const x=-4.4+i*1.76;L.prisma(chaf(.13),[[.02,1],[.58,1]],DK,{x,z:4.62,tapa:0});S.prisma(rect(.17,.17,.03),[[-.6,1.1],[.03,1]],0x9d9a92,{x,z:4.62})}
  for(const s of[-1,1])for(let i=0;i<4;i++){const z=-3.1+i*2.05;S.prisma(rect(.18,.40,.05),[[-.7,1.05],[.34,1],[.38,.93]],[0x9d9a92,0x8c8b84][i%2],{x:s*4.45,z})}
  /* galería: tablas a lo largo de la fachada no, de fondo a frente, como se pisa */
  for(let i=0;i<30;i++){const x=-4.6+(i+.5)*9.2/30;L.liston([x,.655,3.32],[x,.655,4.90+hash(i,k)*.02],.298,.05,[0,1,0],[0xa07a56,0x94704e,0xab8560,0x8c6a4a][(hash(i,k+2)*4)|0],.9+.2*hash(i,k+4))}vx(-4.62,4.62,.58,4.86,.12,.06,DK);
  /* piedra de descalzarse y peldaño */
  S.prisma(rect(1.25,.42,.09),[[-.5,1.02],[.30,1],[.36,.95]],0xa39f95,{z:5.42});S.prisma(rect(.95,.34,.08),[[-.5,1.02],[.10,1],[.15,.95]],0x95938b,{z:6.10});
  yield;/* ---- estructura: postes, soleras, vigas y cielo de la galería con cabios ---- */
  for(const x of[-4.27,-1.8,1.8,4.27])post(x,3.2,.66,3.42,.2);for(const x of[-4.27,-1.42,1.42,4.27])post(x,-3.27,.66,3.42,.18);for(const s of[-1,1])for(const z of[-1.1,1.05])post(s*4.27,z,.66,3.42,.17);
  for(const x of[-4.3,-1.8,1.8,4.3]){post(x,4.72,.68,3.18,.15);L.liston([x,3.10,3.2],[x,3.10,4.95],.15,.13,[0,1,0],DK)}vx(-5.1,5.1,3.20,4.72,.16,.15);for(let i=0;i<25;i++){const x=-4.9+i*.408;L.liston([x,3.44,3.25],[x,3.28,5.55],.06,.07,[0,-1,0],WD,.95,1)}
  L.cara([[-5.2,3.49,3.2],[5.2,3.49,3.2],[5.2,3.32,5.6],[-5.2,3.32,5.6]],CL,.8);
  hipRoof(h,12.4,11,2.5,3.5,0x4d4a55,{lift:.65,z:.6});
  /* ---- suelo: tatamis a rompejunta, cada uno con su tono, y ribete de tela ---- */
  yield;D(T(8.45,.03,6.4,0x453a26,'straw',1.4,0,F-.045,-.03));{const N=6,d=6.36/N,q=(w,x,z,i)=>tatami((...a)=>D(T(...a)),w,d,x,F,z,i+k);let i=0;
    for(let f=0;f<N;f++){yield;const z=-3.21+d*(f+.5);if(f%2){q(1.055,-3.69,z,i++);for(const x of[-2.11,0,2.11])q(2.11,x,z,i++);q(1.055,3.69,z,i++)}else for(const x of[-3.165,-1.055,1.055,3.165])q(2.11,x,z,i++)}}
  /* ---- muros: cal con veta, zócalo, larguero corrido y paño alto ---- */
  yield;{const cal=()=>MT(0xe6d6b6,{map:tex('cal')}),mu=(w,a,x,y,z,ry)=>{const m=lam(w,a,cal(),x,y,z,ry),u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w*.5+x*.3,u.getY(i)*a*.5)};mu(8.5,TE-F,0,(F+TE)/2,-3.19,0);for(const s of[-1,1])mu(6.4,TE-F,s*4.19,(F+TE)/2,0,-s*Math.PI/2);
    for(const s of[-1,1]){const m=T(.12,2.75,6.5,0xe9dcc2,'cal',.5,s*4.29,2.05,0);void m}T(8.6,2.75,.12,0xe9dcc2,'cal',.5,0,2.05,-3.30);}
  vx(-4.2,4.2,2.62,-3.16,.11,.05,WD);vx(-4.2,4.2,.79,-3.16,.09,.04,WD);vx(-4.2,4.2,3.33,-3.14,.10,.08,WD);for(const s of[-1,1]){vz(-3.2,3.15,2.62,s*4.16,.11,.05,WD,-s);vz(-3.2,3.15,.79,s*4.16,.09,.04,WD,-s);vz(-3.2,3.15,3.33,s*4.14,.10,.08,WD,-s)}
  /* ---- cielo de tablas de cedro con varillas (saobuchi) ---- */
  yield;for(let i=0;i<13;i++){const x=-4.2+(i+.5)*8.4/13;L.liston([x,TE+.005,-3.2],[x,TE+.005,3.15],.64,.02,[0,-1,0],[CL,0xad8862,0x977453][(hash(i,k+9)*3)|0],1.25+.12*hash(i,k+7))}for(let i=0;i<11;i++){const z=-2.95+i*.59;L.liston([-4.2,TE-.02,z],[4.2,TE-.02,z],.04,.035,[0,-1,0],WD,1.1)}
  L.cara([[-4.4,3.44,3.2],[-4.4,3.44,-3.3],[4.4,3.44,-3.3],[4.4,3.44,3.2]].reverse(),DK);
  /* ---- shoji del frente: dos hojas a cada lado, papel a contraluz, retícula y paño bajo de tabla ---- */
  yield;for(const s of[-1,1])for(let q=0;q<2;q++){const cx=s*(2.42+q*1.19),z=3.10+q*.07,w=1.21,t=papel(q?'arce':'bambu',s+3+q*2);yield;for(const cara of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,1.52),new THREE.MeshBasicMaterial({map:t,color:cara>0?0xf4e6c8:0xffffff}));m.position.set(cx,1.97,z+cara*.004);if(cara<0)m.rotation.y=Math.PI;h.add(m)}
    for(const e of[-1,1])L.liston([cx+e*(w/2-.03),F,z],[cx+e*(w/2-.03),2.80,z],.055,.045,[0,0,1],WD);for(const y of[F+.03,1.19,2.76])L.liston([cx-w/2+.05,y,z],[cx+w/2-.05,y,z],.06,.045,[0,0,1],WD);for(let i=1;i<5;i++)L.liston([cx-w/2+w*i/5,1.22,z],[cx-w/2+w*i/5,2.74,z],.014,.026,[0,0,1],WD);for(let i=1;i<7;i++)L.liston([cx-w/2+.05,1.22+i*.218,z],[cx+w/2-.05,1.22+i*.218,z],.014,.026,[0,0,1],WD);for(let i=0;i<3;i++)L.liston([cx-w/2+.05,.87+i*.125,z],[cx+w/2-.05,.87+i*.125,z],.122,.02,[0,0,1],CL,.9)}
  vx(-4.2,4.2,2.86,3.14,.13,.16,DK);vx(-4.2,4.2,F-.02,3.14,.07,.2,WD);ranma(h,3.5,0,3.10,3.17);for(const s of[-1,1])ranma(h,2.36,s*3.02,3.10,3.17);
  /* ---- puertas correderas pintadas: cuatro hojas al fondo y cuatro en cada lado ---- */
  const op={h,L,D,y0:F+.05,A:1.78},pn=yield* pintura('pino');yield;const gu=yield* pintura('grullas');yield;yield* puertas(op,pn,3,.93,2.80,-3.16,0);yield* puertas(op,gu,4,.98,-4.16,.05,Math.PI/2);yield* puertas(op,pn,4,.98,4.16,-.95,-Math.PI/2);
  /* ---- tokonoma: tarima lacada, poste de tronco, dintel y paño alto ---- */
  yield;{const X0=-4.18,X1=-.62,Z1=-2.28;D(T(X1-X0,.14,.92,0x7a5640,'plank',.7,(X0+X1)/2,F+.07,-2.74));const m=D(bx(h,X1-X0,.10,.06,LC,(X0+X1)/2,F+.09,Z1));m.material.defines=Object.assign({},m.material.defines,{LACA:''});
    const po=new THREE.Mesh(trunkGeo(.075,.10,TE-F,12,9,{bend:.08,seed:k+3}),MT(0x9a7656,{map:tex('bark')}));po.position.set(X1,F,Z1);h.add(D(po));vx(X0,X1,3.00,Z1,.13,.12,WD);const w=lam(X1-X0,TE-3.06,MT(0xe0cfae,{map:tex('cal')}),(X0+X1)/2,(TE+3.06)/2,Z1+.02);void w;const w2=lam(X1-X0,TE-3.06,MT(0xe0cfae,{map:tex('cal')}),(X0+X1)/2,(TE+3.06)/2,Z1-.02,Math.PI);void w2;
    for(const s of[1,-1])lam(.86,TE-F,MT(0xe0cfae,{map:tex('cal')}),X1+s*.012,(F+TE)/2,-2.75,s*Math.PI/2);
    /* rollo con marco de tela */
    const cx=-3.02,zz=-3.15,y=1.98;lam(.80,1.72,MT(0x5d6a58,{map:tex('cloth')}),cx,y,zz);lam(.62,1.12,MT(0xffffff,{map:kanjiTex('誠','#f3ead6','#2b2b2b',128,232)}),cx,y-.02,zz+.006);for(const q of[-.60,.60])lam(.62,.05,MT(0xb0925a,{map:tex('cloth')}),cx,y-.02+q,zz+.006);for(const [yy,r] of[[y+.87,.012],[y-.87,.022]]){const c=D(cyl(h,r,r,.86,LC,cx,yy,zz+.022,12,{}));c.rotation.z=Math.PI/2}for(const s of[-1,1]){const c=D(cyl(h,.03,.03,.035,0xe9e0cc,cx+s*.44,y-.87,zz+.022,14,{}));c.rotation.z=Math.PI/2}}
  yield;yoroi(h,-1.62,F+.14,-2.72);gl(h,0xffc77a,2.0,-1.62,2.24,-2.1,.18);yield;shokudai(h,-.92,F+.14,-2.52);shokudai(h,-2.34,F+.14,-2.52);ikebana(h,-3.72,F+.14,-2.72,k+1);
  /* ---- repisas escalonadas (chigaidana) entre el tokonoma y las puertas ---- */
  yield;{const z=-2.95,cab=(x,w,y,a)=>{D(T(w,a,.42,0x7a563e,'cedro',.8,x,y+a/2,z));for(const e of[-1,1]){D(T(w/2-.02,a-.05,.012,0x966c4c,'cedro',.8,x+e*w/4,y+a/2,z+.216));const c=D(cyl(h,.02,.02,.012,0x2a2c31,x+e*.05,y+a/2,z+.226,14,{}));c.rotation.x=Math.PI/2}};cab(.42,1.86,F,.36);cab(.42,1.86,2.28,.28);
    D(T(1.12,.035,.36,0x8a6448,'cedro',.8,.05,1.62,z));D(T(1.02,.035,.36,0x8a6448,'cedro',.8,.84,1.90,z));D(T(.03,.28,.34,DK,'cedro',.8,.55,1.76,z));
    torno(h,[[0,0],[.05,0],[.085,.05],[.09,.12],[.05,.19],[.03,.21],[.038,.24],[.03,.245]],0x4a6a62,-.28,1.637,z,20);for(let i=0;i<4;i++)D(bx(h,.26,.03,.18,[0x34506a,0x7a3b34,0x5f6a44,0x8a7a58][i],.18+(i%2)*.012,1.655+i*.031,z));torno(h,[[0,0],[.03,0],[.034,.012],[.06,.03],[.068,.08],[.062,.081],[.05,.032],[0,.022]],0x2f2a2a,.80,1.917,z,22);torno(h,[[0,0],[.07,0],[.075,.02],[.075,.10],[.06,.115],[0,.12]],0x7a241c,1.10,1.917,z,24);
    /* cofre de laca con filete de oro sobre el mueble bajo */
    const co=D(bx(h,.62,.20,.30,0x1c1412,.55,F+.46,z,{}));co.material.defines=Object.assign({},co.material.defines,{LACA:''});for(const y of[F+.40,F+.52])D(bx(h,.63,.008,.31,0xc79a4c,.55,y,z,{}))}
  /* ---- katana y wakizashi, y soporte con dos arcos y flechas junto a la puerta ---- */
  yield;katanaKake(h,2.35,F,-2.62);
  {const x=3.98,z0=2.35;L.liston([x,F+.03,z0-.45],[x,F+.03,z0+.45],.30,.06,[0,1,0],LC);for(const e of[-1,1])L.liston([x+.06,F,z0+e*.38],[x+.06,F+1.45,z0+e*.38],.05,.05,[1,0,0],LC);for(const y of[.62,1.40])L.liston([x+.04,F+y,z0-.44],[x+.04,F+y,z0+.44],.06,.05,[-1,0,0],LC);
    for(let i=0;i<2;i++){const P=[],z=z0-.16+i*.28;for(let q=0;q<=16;q++){const t=q/16,b=Math.sin(t*Math.PI)*.16*(1+.25*Math.cos(t*TAU))+(t>.88?-(t-.88)*.5:0)+(t<.1?-(.1-t)*.5:0);P.push(new THREE.Vector3(x-.08-b,F+.06+t*2.05,z))}h.add(D(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),20,.0135,6,false),MT(i?0x2a1712:0x5a241a))));L.liston([x-.05,F+.07,z],[x-.05,F+2.08,z],.005,.005,[-1,0,0],0xeae0c8);h.add(D(new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.15,10).translate(x-.235,F+.90,z),MT(0x8a2f28))))}
    for(let i=0;i<6;i++){const z=z0+.27+(i%3)*.05,xx=x-.03-(i>2?.05:0);L.liston([xx,F+.08,z],[xx,F+1.02,z],.010,.010,[-1,0,0],0xd9c28a);for(const g of[0,1.57])L.liston([xx,F+.86,z],[xx,F+1.0,z],.036,.003,[Math.cos(g),0,Math.sin(g)],i%2?0xf2ece0:0x2c2a2c)}}
  /* ---- escritorio bajo: papel escrito, piedra de tinta, pincel y candil de papel ---- */
  yield;{const x=2.95,z=1.05,y=F+.33;D(T(1.15,.045,.58,0x7a5038,'cedro',.7,x,y,z));for(const s of[-1,1]){D(T(.05,.30,.50,0x5e3e2c,'cedro',.8,x+s*.50,F+.155,z));}L.liston([x-.5,F+.09,z],[x+.5,F+.09,z],.05,.04,[0,0,1],DK);const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.40).rotateX(-Math.PI/2),MT(0xffffff,{map:kanjiTex('静','#f3ead6','#24211f',128,128)}));m.position.set(x-.16,y+.026,z);m.rotation.y=Math.PI*0+.06;h.add(D(m));for(const e of[-1,1])D(bx(h,.44,.018,.026,LC,x-.16,y+.034,z+e*.21,{}));
    D(bx(h,.13,.03,.19,0x26272c,x+.22,y+.038,z-.03,{}));torno(h,[[0,.0],[.034,.0],[.034,.004],[0,.004]],0x0c0c10,x+.22,y+.053,z-.06,16);torno(h,[[0,0],[.03,0],[.04,.03],[.028,.055],[.012,.06]],0x4a6a7a,x+.42,y+.022,z-.16,16);const p=D(cyl(h,.007,.007,.24,0xb08a4a,x+.36,y+.045,z+.08,8,{}));p.rotation.set(Math.PI/2,0,.3)}
  yield;papel('liso',2);{const andon=(x,y,z,e)=>{for(const s of[-1,1])for(const t of[-1,1])L.liston([x+s*.125*e,y,z+t*.125*e],[x+s*.125*e,y+.70*e,z+t*.125*e],.022,.022,[s,0,0],LC);for(const q of[.05,.18,.44,.68])for(const s of[-1,1]){L.liston([x-.13*e,y+q*e,z+s*.125*e],[x+.13*e,y+q*e,z+s*.125*e],.014,.014,[0,0,s],LC,1,1);L.liston([x+s*.125*e,y+q*e,z-.13*e],[x+s*.125*e,y+q*e,z+.13*e],.014,.014,[s,0,0],LC,1,1)}const p=new THREE.Mesh(new THREE.BoxGeometry(.235*e,.50*e,.235*e),new THREE.MeshBasicMaterial({map:papel('liso',2),color:0xffdca0}));p.position.set(x,y+.43*e,z);h.add(p);const s=spr(0xffc070,2.0*e);s.material.opacity=.32;s.position.set(x,y+.45*e,z);h.add(s);gl(h,0xffbe70,2.6,x,y+.45*e,z,.14)};andon(-3.6,F,1.6,1.1);yield;andon(3.72,F,.62,.95)}
  yield;zabuton(h,0,F,.9,0x3f4a6b);zabuton(h,0,.68,4.1,0x7a3b3b);zabuton(h,-2.2,F,.6,0x7a3b3b);zabuton(h,2.95,F,1.72,0x5f6a44);
  yield;const fire=irori(h,1.0,F+.012,-.4,TE);void fire;yield;byobu(h,-3.2,F,2.2,1.1,4,'sakura',1.5,.6);
  const M=mats(),ML=M.L.clone();ML.defines=Object.assign({},M.L.defines);ML.userData={};h.add(D(new THREE.Mesh(L.geo(),ML)),new THREE.Mesh(S.geo(),M.S));
  for(const c of h.children)if(Math.abs(c.position.x)<4.1&&c.position.z>-3.3&&c.position.z<3.0&&c.position.y>.71&&c.position.y<3.42)c.traverse(o=>D(o));interior(h,o=>dentro.has(o),'.66');
  yield;for(const x of[-2.9,2.9])chochin(h,x,2.62,4.3,0xfbf1e0,.8);return furin(h,1.4,3.12,4.5)}
