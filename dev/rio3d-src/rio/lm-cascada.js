/* lm-cascada.js — Cascadita de musgo: un barranco con dos saltos de agua que caen a una poza turquesa; un riachuelo sale de la poza,
   cruza bajo un puente curvo y llega al río. Pasarelas y escalinatas de madera bajan desde el mirador alto, con faroles y musgo.
   Marco local h del lugar (side = 1): x hacia tierra adentro (el río queda en x < -3,6), z lateral, y relativa al suelo del lugar.
   `gh(x,z)` da la altura del terreno en ese marco. Devuelve {views,path,fall} para la visita (kind 6). */
import {roca,sagrada} from './rocas.js';
import {veg} from '../pbr.js';
import {agua} from '../reflejo.js';
import * as THREE from 'three';
import {tex,toonGrad,lumpy,tuftGeo} from '../style.js';
import {MT,spr} from './core.js';
import {SE,LOMA,arroyoZ} from './world.js';
import {hash} from './util.js';
import {bx,cyl,rockGeo,tourou,fallGeo} from './lm-parts.js';
import {matCortina,salientes,mapaPoza,mapaArroyo,bruma,salpica,cortinaPorPartes} from './salto.js';
const MAPAS=new Map(),mapa=function*(k,f){let t=MAPAS.get(k);if(!t){t=yield* f();MAPAS.set(k,t)}return t};

const SN=!!SE.snow,NM=SE.name;
const MOSS=SN?[0xf1f5f8,0xe6edf2,0xf6f9fb]:NM==='Otoño'?[0x7fa04c,0x8ea850,0x6f9244]:[0x5f9a46,0x6fae52,0x558a3e,0x7cbb5a];
const ROCK=[0x6f7f74,0x7a8a7e,0x667a6c];
const WOOD=0xa9774f,POST=0x6a4a34,RAIL=0x8a5a3c;

export function* cascada(h,k,side,gh){
  yield;const X=x=>side*x,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  yield;const plank={map:tex('plank')},TK={map:tex('rock')};
  yield;const tube=(P,Q,r,col)=>{const d=Q.clone().sub(P),L=d.length(),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,6),MT(col));m.position.copy(P).add(Q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());h.add(m);return m};
  yield;const post=(x,z,y0,y1,r=.07,col=POST)=>{if(y1-y0<.05)return;cyl(h,r,r*1.1,y1-y0,col,X(x),(y0+y1)/2,z,6)};
  yield;const ground=(x,z)=>Math.max(-.2,gh(X(x),z));
  yield;const moss=(x,y,z,r,seed,sy=.4)=>{const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,1),r*.2,1.7/r,seed,.45),veg(MT(MOSS[seed%MOSS.length]),'musgo'));m.scale.set(1.1,sy,1.1);m.position.set(X(x),y,z);h.add(m)};
  /* ninguna roca grande queda en el aire: lo que hay por debajo de su centro se alarga hasta hundirse en el suelo */
  yield;const arraiga=(m,r)=>{const c=m.position;let s=1e9;for(const [a,b] of[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]])s=Math.min(s,Math.max(-.6,gh(c.x+a*r,c.z+b*r)));m.geometry.computeBoundingBox();const lo=m.geometry.boundingBox.min.y,q=(c.y-s+.45)/-lo;if(!(q>1))return m;
    for(const g of[m.geometry,...m.children.map(o=>o.geometry)]){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setY(i,p.getY(i)*q)}return m};
  /* sube o baja una roca hasta que su punto más alto quede en y */
  yield;const cima=(m,y)=>{m.geometry.computeBoundingBox();m.position.y=y-m.geometry.boundingBox.max.y;return m};
  yield;const rock=(x,y,z,r,seed,sx=1,sy=1,sz=1,mo=true)=>{const m=roca(h,r,ROCK[seed%3],X(x),y,z,seed,{sy:sy*1.1,sx,sz,tipo:r<.5?'canto':'penasco',musgo:mo?.62:.12,verde:MOSS[seed%MOSS.length]});return r>.8?arraiga(m,r):m};

  /* ---------- trazado de la ruta: nodos [x,z,y] de arriba (mirador) a abajo (puente) ---------- */
  yield;const zc=x=>2.4+.15*(6.2-x)+.35*Math.sin(.5*x),zb=zc(1.0),BY=1.5,BA=.85,BL=2.0;
  yield;const T0=[15.4,-9.2,12.4],T1=[12.4,-9.2,12.4],M0=[7.2,-9.2,7.6],M1=[2.5,-9.2,7.6],M2=[2.5,-7.7,7.6],S2=[2.5,-.7,BY],N4=[2.5,.4,BY],PI=[8.2,.4,BY],N5=[1,.4,BY],B0=[1,zb-BL,BY],B1=[1,zb+BL,BY],E0=[1,zb+BL+2.6,.2],E1=[1,zb+BL+4.2,.1];
  yield;const path=[T0,T1,M0,M1,M2,S2,N4,PI,N4,N5,B0];
  yield;const NB=9;for(let i=1;i<NB;i++){const u=i/NB;path.push([1,zb-BL+2*BL*u,BY+BA*(1-Math.pow(2*u-1,2))])}
  yield;path.push(B1,E0,E1);

  /* ---------- piezas de madera ---------- */
  yield;const rail=(a,b,y,both=true)=>{ /* barandilla a la altura y entre dos puntos [x,z] de una cubierta */
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1));for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;post(x,z,y,y+1.05,.065,POST)}
    for(const hh of[.55,1.02])tube(V3(X(a[0]),y+hh,a[1]),V3(X(b[0]),y+hh,b[1]),.045,RAIL)};
  yield;const deck=(cx,cz,w,d,y,open)=>{ /* cubierta w (x) por d (z), con barandilla salvo en los lados "open" (e/o/n/s) */
    bx(h,w,.16,d,WOOD,X(cx),y-.08,cz,plank);bx(h,w,.12,.18,POST,X(cx),y-.22,cz-d/2+.1);bx(h,w,.12,.18,POST,X(cx),y-.22,cz+d/2-.1);
    const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
    if(!open.includes('n'))rail([x0,z0],[x1,z0],y);if(!open.includes('s'))rail([x0,z1],[x1,z1],y);if(!open.includes('w'))rail([x0,z0],[x0,z1],y);if(!open.includes('e'))rail([x1,z0],[x1,z1],y);
    for(const [px,pz] of[[x0+.2,z0+.2],[x1-.2,z0+.2],[x0+.2,z1-.2],[x1-.2,z1-.2],[cx,z0+.2],[cx,z1-.2]]){post(px,pz,ground(px,pz)-.3,y-.16,.12)}};
  yield;const stairs=(A,B,wd=1.9)=>{ /* escalera de A a B ([x,z,y]); sube de B a A */
    const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),rise=A[2]-B[2],n=Math.max(3,Math.round(rise/.22)),sr=L/n,sh=rise/n,ux=dx/L,uz=dz/L,nx=-uz,nz=ux;
    for(let i=0;i<n;i++){const t=(i+.5)/n,x=A[0]+dx*t,z=A[1]+dz*t,y=A[2]-rise*t;const m=bx(h,wd,.1,sr*.96,WOOD,0,0,0,plank);m.position.set(X(x),y-.05,z);m.rotation.y=Math.atan2(X(dx),dz)}
    for(const sd of[-1,1]){const ox=nx*sd*(wd/2-.1),oz=nz*sd*(wd/2-.1);
      tube(V3(X(A[0]+ox),A[2]-.28,A[1]+oz),V3(X(B[0]+ox),B[2]-.28,B[1]+oz),.09,POST);
      for(let i=0;i<=n;i+=2){const t=i/n,x=A[0]+dx*t+ox,z=A[1]+dz*t+oz,y=A[2]-rise*t;post(x,z,y,y+1.02,.06)}
      tube(V3(X(A[0]+ox),A[2]+1.0,A[1]+oz),V3(X(B[0]+ox),B[2]+1.0,B[1]+oz),.045,RAIL);tube(V3(X(A[0]+ox),A[2]+.55,A[1]+oz),V3(X(B[0]+ox),B[2]+.55,B[1]+oz),.04,RAIL)}
    for(let i=0;i<=n;i+=3){const t=i/n,x=A[0]+dx*t,z=A[1]+dz*t,y=A[2]-rise*t;for(const sd of[-1,1])post(x+nx*sd*(wd/2-.1),z+nz*sd*(wd/2-.1),ground(x,z)-.3,y-.28,.1)}};
  yield;const lantern=(x,z,y,sc=.9)=>{tourou(h,()=>y,X(x),z,sc,y<3?'yukimi':0)};

  /* mirador alto, cubierta intermedia y escalinatas */
  yield;deck(14.0,-9.2,3.2,3.0,12.4,['w']);deck(4.6,-9.2,5.2,3.0,7.6,['e','s']);rail([3.7,-7.7],[7.2,-7.7],7.6);
  yield;stairs([12.4,-9.2,12.4],[7.2,-9.2,7.6]);          // mirador → cubierta intermedia
  yield;stairs([2.5,-7.7,7.6],[2.5,-.7,BY],2.0);        // cubierta intermedia → pasarela baja
  /* pasarela baja, malecón sobre la poza y acceso al puente */
  yield;deck(2.5,.4,2.4,2.2,BY,['n','s']);
  yield;bx(h,5.8,.14,2.0,WOOD,X(5.4),BY-.07,.4,plank);rail([5.4,-.6],[8.2,-.6],BY);rail([5.4,1.4],[8.2,1.4],BY);rail([8.2,-.6],[8.2,1.4],BY);for(const x of[4,6,8])post(x,-.5,.2,BY-.14,.11);
  yield;bx(h,1.9,.14,1.6,WOOD,X(1),BY-.07,.6,plank);

  /* ---------- puente curvo de madera sobre el riachuelo ---------- */
  yield;{const n=12,len=2*BL,seg=len/n;
    yield;for(let i=0;i<n;i++){const u=(i+.5)/n,z=zb-BL+len*u,y=BY+BA*(1-Math.pow(2*u-1,2)),sl=-BA*4*(2*u-1)/len,m=bx(h,1.9,.1,seg*1.08,WOOD,X(1),y-.05,z,plank);m.rotation.x=-Math.atan(sl)}
    yield;for(const sd of[-1,1]){const px=1+sd*.9,pts=[];for(let i=0;i<=n;i++){const u=i/n,z=zb-BL+len*u,y=BY+BA*(1-Math.pow(2*u-1,2));pts.push([z,y]);if(i%2===0)post(px,z,y,y+1.0,.06)}
      for(let i=0;i<n;i++){tube(V3(X(px),pts[i][1]+1.0,pts[i][0]),V3(X(px),pts[i+1][1]+1.0,pts[i+1][0]),.045,RAIL);tube(V3(X(px),pts[i][1]+.5,pts[i][0]),V3(X(px),pts[i+1][1]+.5,pts[i+1][0]),.04,RAIL)}
      tube(V3(X(px),BY-.25,zb-BL),V3(X(px),BY+BA-.2,zb),.1,POST);tube(V3(X(px),BY+BA-.2,zb),V3(X(px),BY-.25,zb+BL),.1,POST)}
    yield;for(const sg of[-1,1]){const z=zb+sg*(BL+.5);bx(h,3,1.5,1.7,0x8b8d88,X(1),BY-.85,z,TK);moss(1.2,BY-.05,z,.9,7+sg);}}
  /* salida: peldaños de madera y losas hasta el suelo */
  yield;stairs([1,zb+BL,BY],[1,zb+BL+2.6,.2],1.7);for(let i=0;i<3;i++){const z=E0[1]+.9+i*.85;cyl(h,.5,.55,.14,0x8a8a86,X(1+(i%2?.2:-.2)),.1,z,8)}

  /* ---------- faroles de piedra a lo largo de la ruta ---------- */
  yield;lantern(15.9,-10.9,12.4);yield;lantern(6.8,-7.2,7.6);lantern(4.1,1.9,BY);yield;lantern(-.3,zb-BL-.6,BY,.85);yield;lantern(2.4,zb+BL+.7,BY,.85);lantern(7.0,-.6,BY,.85);

  /* ---------- la roca: murallas del barranco, cornisa del segundo salto y cima ---------- */
  yield;for(let i=0;i<9;i++){yield;const z=-11+i*2.7,y=8.0+hash(k,i)*.8;rock(21.8,y,z,5.2,i+10,1.15,.95,1,i%2===0)}              // macizo del fondo
  yield;for(let i=0;i<4;i++){yield;rock(17.4,3.3,-4.2+i*2.8,3.3,i+30,1.15,1.15,1.1,true)}                                           // cornisa (borde del segundo salto)
  yield;for(let i=0;i<7;i++){yield;const x=6+i*2.4,y=3.1+i*1.2+hash(k,i+40)*.6;rock(x,y,-13.7+hash(k,i+50)*.9,3.4+hash(k,i+60)*.8,i+70,1.05,1.3,1)}  // muralla izquierda
  yield;for(let i=0;i<5;i++){yield;const x=7+i*2.7;rock(x,2.2+i*1.1,8.6+hash(k,i+80)*.8,3.1+hash(k,i+90)*.6,i+100,1.05,1.2,1)}      // muralla derecha
  yield;for(let i=0;i<4;i++)rock(-1.6,2.3+hash(k,i+110)*.5,-9+i*2.9,2.5,i+120,1,1.2,1.05);                                       // contrafuerte junto a la escalera
  yield;rock(-.4,1.2,-13,2.8,140,1,1,1);
  /* helechos y matas en los muros */
  yield;for(let i=0;i<26;i++){const x=3+hash(k,i+200)*17,z=(hash(k,i+230)>.5?-1:1)*(7.8+hash(k,i+260)*3.2);const y=Math.max(.2,ground(x,z))+hash(k,i+290)*3;
    yield;const f=new THREE.Mesh(tuftGeo(6,.9+hash(k,i+320)*.8,.5,i),MT(SN?0xe6edf2:i%2?0x6fa86a:0x8cc27a,{side:THREE.DoubleSide}));f.position.set(X(x),y,z);f.rotation.z=(hash(k,i+350)-.5)*.6;h.add(f)}

  /* ---------- poza turquesa con borde de rocas, caída doble y espuma ---------- */
  yield;const PX=10,PZ=0,PRX=4.4,PRZ=3.8;
  /* nivel de la poza: por encima del terreno que tenga debajo, sin llegar a la pasarela */
  let alto=0;for(let i=0;i<24;i++){const a=i/24*6.283,q=i%2?.95:.55;alto=Math.max(alto,gh(X(PX+Math.cos(a)*PRX*q),PZ+Math.sin(a)*PRZ*q))}const PY=Math.max(1.15,Math.min(BY-.1,alto+.07));
  /* corriente de la poza: nace donde golpea el salto, rodea dos piedras y se va por el vertedero */
  yield;const PP=[[11.0,1.85,.52],[8.5,-1.35,.46]],MP={k:'poza'+side,esc:[PRX*2,PRZ*2],t:yield* mapa('poza'+side,()=>mapaPoza([[side*.68,0],[side*.66,.3],[side*.66,-.3]],[-side*.8,-.6],PP.map(([x,z,r])=>[side*(x-PX)/PRX,-(z-PZ)/PRZ,r/4.1])))};
  yield;PP.forEach(([x,z,r],i)=>rock(x,PY-.05,z,r,i+470,1.15,.8,1,i===0));
  yield;const pool=new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),SN?agua(0xcfe6ee,0xa9cbd8,{mapa:MP}):agua(0x62bfc2,0x1f7f8c,{onda:1.5,red:1.3,mapa:MP}));pool.layers.set(1);pool.scale.set(PRX,1,PRZ);pool.position.set(X(PX),PY,PZ);h.add(pool);
  yield;for(let i=0;i<20;i++){const a=i/20*6.283+hash(k,i+400)*.3,rr=.9+hash(k,i+420)*.7,x=PX+Math.cos(a)*(PRX+.2),z=PZ+Math.sin(a)*(PRZ+.2);
    yield;if(x>13.2&&Math.abs(z)<2.4)continue;if(x<7.2&&z>1.7&&z<3.2)continue;rock(x,PY-.1,z,rr,i+450,1.1,.75,1,i%2===0)}
  /* los dos saltos: el alto cae a la cornisa y el bajo a la poza */
  for(const q of[3,8,5]){yield;yield* cortinaPorPartes(q)}
  yield;const fa=new THREE.Mesh(fallGeo(3,5.9,-.55*side,.14),matCortina(3,3,5.9));fa.position.set(X(16.2),(7.7+13.4)/2,0);fa.rotation.y=Math.PI/2;h.add(fa);
  yield;const fb=new THREE.Mesh(fallGeo(4.2,7.0,-.55*side,.14),matCortina(8,4.2,7));fb.position.set(X(13.9),(7.6+PY)/2-.15,0);fb.rotation.y=Math.PI/2;h.add(fb);
  /* ---------- nacimiento: el arroyo brota de una peña en lo alto de la loma, baja serpenteando por ella y se asoma al borde ---------- */
  yield;const FX=LOMA.fin,yArr=x=>x<LOMA.x0+.4?13.42-(LOMA.x0+.4-x)*.012:Math.max(13.43,gh(X(x),arroyoZ(x))+.16);
  yield;{const pts=[];for(let x=16.1;x<=FX-1.5;x+=1.15)pts.push(x);const n=pts.length,L=FX-17.6,pos=[],uv=[],idx=[];
   pts.forEach((x,i)=>{const z=arroyoZ(x),dz=(arroyoZ(x+.2)-arroyoZ(x-.2))/.4,l=Math.hypot(1,dz),w=(1.12+.22*Math.sin(x*.7))*(x<19?1.25:1),y=yArr(x);for(const sd of[-1,1]){pos.push(X(x-sd*w*dz/l),y,z+sd*w/l);uv.push(sd>0?1:0,1-i/(n-1))}if(i>0){const a=(i-1)*2,b=i*2;idx.push(a,a+1,b,a+1,b+1,b)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const PI2=[];for(let v=3;v<L-3;v+=4.3)PI2.push([(hash(k,v+1200)-.5)*1.1,v,.2+hash(k,v+1210)*.14]);const MA={k:'loma'+k,esc:[2.4,L],t:yield* mapaArroyo(2.4,L,PI2)};
   yield;const st=new THREE.Mesh(g,SN?agua(0xd6e8ef,0xb8d3de,{op:.92,mapa:MA}):agua(0x86cdd2,0x4aa3ad,{op:.92,onda:1.5,mapa:MA}));st.userData.noMerge=true;st.layers.set(1);h.add(st);
   yield;for(const [a,v,r] of PI2){yield;const x=FX-1.5-v;rock(x,yArr(x)-.02,arroyoZ(x)-a,r*1.15,Math.round(v*3)+1300,1,.85,1.1,hash(k,v+1220)>.5)}
   /* orillas: piedras y matas que tapan el canto del agua */
   for(let i=1;i<n-1;i++){yield;const x=pts[i],z=arroyoZ(x);for(const sd of[-1,1]){if(x<20&&hash(k,i+1400)<.2)continue;const q=hash(k,i*2+sd+1410),w=1.32+q*.35+(x<19?.3:0),o=roca(h,.34+q*.42,ROCK[i%3],X(x+(q-.5)*.7),yArr(x)-.02,z+sd*w,i*2+(sd>0?1:0)+1450,{tipo:q>.6?'penasco':'canto',det:q>.6?2:1,musgo:.35+q*.4,verde:MOSS[i%MOSS.length]});void o;
     if(q>.72){const f=new THREE.Mesh(tuftGeo(5,.5+q*.5,.35,i),MT(SN?0xe6edf2:i%2?0x6fa86a:0x8cc27a,{side:THREE.DoubleSide}));f.position.set(X(x),gh(X(x),z+sd*(w+.7)),z+sd*(w+.7));h.add(f)}}}
   /* la peña del manantial: dos hombros y el agua que sale de la grieta a una pila entre piedras */
   yield;const zf=arroyoZ(FX),yf=gh(X(FX),zf);rock(FX+3.2,yf+1.4,zf-2.3,2.7,1600,1,1.15,1,true);yield;rock(FX+3.5,yf+1.2,zf+2.4,2.4,1601,1,1.1,1,true);yield;rock(FX+4.6,yf+1.1,zf,2.6,1602,1,1.05,1,true);
   for(let i=0;i<9;i++){const a=-1.9+i*.475;if(Math.abs(a)>1.95)continue;yield;rock(FX+.4+Math.cos(a)*2.1,yf+.05,zf+Math.sin(a)*2.2,.5+hash(k,i+1620)*.35,i+1630,1,.8,1,i%2===0)}
   yield;const ma=new THREE.Mesh(new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2),SN?agua(0xd6e8ef,0xb8d3de,{op:.95}):agua(0x86cdd2,0x3f97a2,{op:.95,onda:1.3}));ma.scale.set(2.2,1,2.1);ma.position.set(X(FX+.2),yArr(FX-1.6)+.03,zf);ma.layers.set(1);h.add(ma);
   const fo=new THREE.Mesh(fallGeo(1.2,1.9,-.3*side,.12),matCortina(5,1.2,1.9));fo.position.set(X(FX+1.7),yArr(FX-1.6)+.9,zf);fo.rotation.y=Math.PI/2;h.add(fo);
   /* labio del salto: losa por la que resbala el agua y dos hombros que la encauzan */
   yield;cima(rock(17.9,12,0,2.4,1700,1,.55,1.05,false),13.34);yield;cima(rock(17.6,12,2.75,1.7,1701,1.1,.9,1,true),14.15);yield;cima(rock(17.7,12,-2.8,1.75,1702,1.1,.9,1,true),14.3);yield;cima(rock(16.3,7,0,2.1,1703,.8,.5,1.15,false),7.45)}
  /* piedras que asoman en la cortina, justo donde el mapa parte el agua */
  yield;for(const [sem,cx,cy,W,HH] of[[3,16.2,(7.7+13.4)/2,3,5.9],[8,13.9,(7.6+PY)/2-.15,4.2,7]])salientes(sem).forEach((p,i)=>{const f=p.y;rock(cx-.55*f*f*.8+.12,cy+HH*(.5-p.y)-.08,-side*(p.x-.5)*W*(1+.14*f)*side,p.a*W*.95,i+sem*20+700,.9,.75,1.1,i%3===0)});
  /* bruma y salpicaduras al pie de cada salto (salto.js) */
  yield;const zr=zc(5.4),saltos=[bruma(h,[[X(13.0),PY+.1,0,1.9,1.5],[X(15.2),7.9,0,1.2,.7],[X(4.9),PY-.75,zr,.6,.18]],15,k),
    salpica(h,[[X(13.0),PY+.04,0,2.0,1.2],[X(15.4),7.75,0,1.4,.9],[X(4.9),PY-.8,zr,.8,.45]],230,k)];
  /* roca sagrada con soga y papeles (shimenawa) en el borde de la poza */
  yield;{const sx=6.6,sz=-2.9;const m=roca(h,1.5,ROCK[1],X(sx),PY+.7,sz,160,{sy:1.45,tipo:'monolito',musgo:.5,verde:MOSS[1],det:4});sagrada(h,m,.8,.1,6)}

  /* ---------- riachuelo: vertedero de piedra, cascada pequeña y cauce meandroso hasta el río ---------- */
  yield;{const pts=[];for(let x=5.1;x>=-4.4;x-=.5)pts.push(x);
   const NP=pts.length,pos=[],idx=[],uv=[];
   pts.forEach((x,i)=>{const z=zc(x),w=1.0+(5.1-x)*.04,y=gh(X(x),z)+.1;for(const sd of[-1,1]){pos.push(X(x),y,z+sd*w);uv.push(sd>0?1:0,i/NP)}if(i>0){const a=(i-1)*2,b=i*2;idx.push(a,b,a+1,a+1,b,b+1)}});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   const PA=[[-.45,1.5,.24],[.4,2.7,.28],[-.2,4.2,.2],[.5,5.5,.24],[-.5,6.8,.28],[.15,8.2,.22]],MA={k:'arroyo'+side,esc:[2.5,9.6],t:yield* mapa('arroyo',()=>mapaArroyo(2.5,9.6,PA))};
   yield;PA.forEach(([a,b,r],i)=>{const x=5.1-b;rock(x,gh(X(x),zc(x)+a)+.08,zc(x)+a,r*1.1,i+640,1,.8,1.1,i%3===0)});   /* piedras dentro del cauce: las mismas que desvían la corriente en el mapa */
   const rb=new THREE.Mesh(g,SN?agua(0xd6e8ef,0xb8d3de,{op:.9,mapa:MA}):agua(0x74c5c8,0x3f9aa4,{op:.9,onda:1.7,mapa:MA}));rb.userData.noMerge=true;h.add(rb);
   for(let i=0;i<pts.length;i++){const x=pts[i],z=zc(x);for(const sd of[-1,1]){yield;const w=1.15+(5.1-x)*.04+hash(k,i*2+sd+500)*.25;rock(x+hash(k,i+520)*.3,gh(X(x),z+sd*w)+.05,z+sd*w,.35+hash(k,i+540)*.3,i*2+(sd>0?1:0)+560,1,.7,1,i%2===0)}}}
  yield;{const f=new THREE.Mesh(fallGeo(1.8,.85,-.2*side,.1),matCortina(5,1.8,.85));f.position.set(X(5.4),PY-.45,zc(5.4));f.rotation.y=Math.PI/2;h.add(f);for(const dz of[-1.1,1.1])rock(6.3,PY-.15,zc(6.3)+dz,.55,590+(dz>0?1:0),1.2,.8,1)}
  /* ---------- losas de paso y musgo en el sendero al pie ---------- */
  yield;for(let i=0;i<8;i++){moss(.4+hash(k,i+600)*5,Math.max(0,ground(1,-3))+.05,-3.2+hash(k,i+620)*7.8,.5+hash(k,i+640)*.5,i+660,.35)}

  /* ---------- vistas (la primera es el mirador alto: se camina toda la ruta bajando) ---------- */
  yield;const PWID=1.12;   /* los hombros no pasan por encima del pasamanos */
  yield;const yPath=(x,z)=>{let bd=1e9,by=path[0][2];for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz;if(L2<1e-6)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),qx=a[0]+dx*t,qz=a[1]+dz*t,dd=Math.hypot(x-qx,z-qz);if(dd<bd){bd=dd;by=a[2]+(b[2]-a[2])*t}}return by};
  yield;const pxy=path.map(p=>[X(p[0]),p[1]]);
  yield;const W=(seated)=>({path:pxy,pw:PWID,boxes:[[Math.min(X(7.85),X(9.6)),Math.max(X(7.85),X(9.6)),-1.6,2.4]],   /* la punta de la pasarela: ahí está el pasamanos y detrás, la poza */
    yf:(x,z)=>yPath(X(x),z)+(seated?1.1:1.62),up:seated?.55:0});
  yield;const views=[
    {ref:h,eye:[X(13.4),0,-9.2],look:[X(16.2),10.6,0],act:'pebble',tgt:[X(10),PY,0.5],label:{es:'Ir al puente curvo',en:'Go to the arched bridge',ja:'太鼓橋へ'},walk:W(false)},
    {ref:h,eye:[X(1),BY+BA+1.62,zb],look:[X(12.5),6.2,0],act:'pebble',tgt:[X(1.4),.3,zb],label:{es:'Sentarte junto a la poza',en:'Sit by the pool',ja:'滝つぼのほとりへ'},walk:W(false)},
    {ref:h,eye:[X(8.0),BY+1.1,.4],look:[X(14),6.4,0],act:'feet',tgt:[X(7.4),PY,1.2],label:{es:'Subir al mirador',en:'Climb to the lookout',ja:'展望台へ'},walk:W(true)}];
  /* el primer salto de la ruta es el mirador: el ojo parte de la cubierta alta */
  yield;views[0].eye[1]=12.4+1.62;
  return{views,plano:[pool],saltos,fall:[X(-3.2),zc(-3.2)]};
}
