/* lm-te.js — interior de la casa de té (en el marco del edificio: x ±2,5 · z −2,3…1,7 · piso 1,47 · techo 3,82).
   Tatami con ribete de tela, paredes de barro con zócalo de papel, shoji con sombra de bambú, tokonoma con rollo y rama florida, repisas escalonadas,
   hogar encendido, mesa de laca con el servicio de té, cómoda con tarros y biombo. Se arma por partes para no trabar el juego. */
import * as THREE from 'three';
import {tex,trunkGeo} from '../style.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,grainUV,kanjiTex} from './lm-parts.js';
import {paintTex,pic,byobu,ranma,irori,tetera,torno,zabuton} from './lm-deco.js';
import {vapor} from './fuego.js';
import {hash} from './util.js';
import {SphereGeometry} from '../smooth.js';
const F=1.47,TE=3.82,TAU=6.2832,MAD=0x1c120a,CLA=0x3a2c1c,PAP=0x5a4730;
/* papel de shoji a contraluz: fibras, sombra de la retícula y, si toca, bambú o arce detrás. Se guarda por dibujo */
const PS=new Map();
export function papel(kind,sd=1){const key=kind+sd;if(PS.has(key))return PS.get(key);const W=256,H=320,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let r=sd*131+7;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ecd9ae');g.addColorStop(.55,'#fff1cf');g.addColorStop(1,'#e9cf9c');x.fillStyle=g;x.fillRect(0,0,W,H);
  /* sombras desenfocadas: varias copias corridas y muy tenues */
  const suave=f=>{for(let i=0;i<9;i++){x.save();x.translate((i%3-1)*2.4,((i/3|0)-1)*2.4);f();x.restore()}};x.lineCap='round';
  if(kind==='bambu')suave(()=>{let q=sd*7+3;const h=()=>{q=(q*16807)%2147483647;return q/2147483647};x.strokeStyle=x.fillStyle='rgba(96,84,48,.055)';for(let i=0;i<3;i++){const bx0=30+i*85+h()*30,l=h()*24-12;x.lineWidth=7+h()*5;x.beginPath();x.moveTo(bx0,H);x.lineTo(bx0+l,0);x.stroke();for(let j=0;j<9;j++){const y=h()*H*.8,a=(h()<.5?-1:1)*(.5+h()*.7),L=34+h()*26,px=bx0+l*(1-y/H);x.beginPath();x.moveTo(px,y);x.quadraticCurveTo(px+Math.sin(a)*L*.5-5,y+Math.cos(a)*L*.5,px+Math.sin(a)*L,y+Math.cos(a)*L);x.quadraticCurveTo(px+Math.sin(a)*L*.5+6,y+Math.cos(a)*L*.4,px,y);x.fill()}}});
  if(kind==='arce')suave(()=>{let q=sd*11+5;const h=()=>{q=(q*16807)%2147483647;return q/2147483647};x.strokeStyle='rgba(90,60,36,.06)';x.fillStyle='rgba(150,58,30,.06)';x.lineWidth=9;x.beginPath();x.moveTo(0,H*.86);x.bezierCurveTo(70,H*.7,110,H*.5,W,H*.24);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(110,H*.55);x.quadraticCurveTo(140,H*.36,130,H*.12);x.stroke();
    for(let i=0;i<26;i++){const px=40+h()*200,py=H*.1+h()*H*.6,s=9+h()*8,a0=h()*6;x.beginPath();for(let k=0;k<=10;k++){const a=a0+k/10*TAU,R=k%2?s*.42:s;x[k?'lineTo':'moveTo'](px+Math.cos(a)*R,py+Math.sin(a)*R)}x.fill()}});
  for(let i=0;i<260;i++){x.strokeStyle=rn()<.5?'rgba(255,250,232,.35)':'rgba(170,140,90,.13)';x.lineWidth=.6+rn();const a=rn()*6.28,px=rn()*W,py=rn()*H,l=6+rn()*20;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*l*.5+rn()*6-3,py+Math.sin(a)*l*.5+rn()*6-3,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;PS.set(key,t);return t}
/* luz de interior para las mallas que elija sel */
export const interior=(h,sel,k='.66')=>h.traverse(o=>{const m=o.material;if(!m||!m.isMeshToonMaterial||m.emissiveMap||!sel(o))return;m.emissive.setHex(0);const d=m.defines||{};m.defines=Object.assign('METAL'in d||'LACA'in d?{}:{BRI:'0.65'},d,{DENTRO:k})});
export function* salaDeTe(h,k){const antes=new Set();h.traverse(o=>antes.add(o));
  const em=(m,e)=>{m.material.emissive.setHex(e);return m},W=(w,a,d,c,x,y,z,ry=0)=>{const m=em(bx(h,w,a,d,c,x,y,z),MAD);m.rotation.y=ry;return m},P=(r1,r2,l,c,x,y,z,s=10)=>em(cyl(h,r1,r2,l,c,x,y,z,s),MAD);
  /* caja con textura a escala real */
  const T=(w,a,d,c,map,dens,x,y,z,e=CLA)=>{const m=bx(h,w,a,d,c,x,y,z,{map:tex(map),emissive:e});grainUV(m.geometry,w,a,d,dens,hash(x*3+z,y));return m};
  const lam=(w,a,mat,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,a),mat);m.position.set(x,y,z);m.rotation.y=ry;h.add(m);return m};
  const DK=0x3a2a20,WD=0x6e4a34,LC=0x2a1814;
  /* ---- suelo: ocho tatamis a rompejunta, cada uno de un tono y con ribete de tela ---- */
  {T(5,.02,4,0x3a3020,'straw',1.4,0,F-.03,-.3,0x14100a);const TA=[0xc9bf86,0xc2b87c,0xcfc48e,0xbdb57e],q=(w,x,z,i)=>{T(w-.012,.03,.985,TA[i%4],'straw',2.1,x,F-.013,z,0x2e2814);for(const s of[-1,1])T(w-.012,.032,.045,0x2f4636,'cloth',3,x,F-.0125,z+s*.47,0x0a120c)};let i=0;
    for(let f=0;f<4;f++){const z=-1.8+f;if(f%2){q(1.24,-1.88,z,i++);q(2.5,0,z,i++);q(1.24,1.88,z,i++)}else{q(2.49,-1.25,z,i++);q(2.49,1.25,z,i++)}}}
  /* ---- paredes: barro alisado, zócalo de papel, rodapié y vigas a la vista ---- */
  yield;{const muro=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,TE-F),MT(0xcdb084,{map:tex('cal'),emissive:0x3c2e1c})),u=m.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w*.5+x*.3,u.getY(i)*1.2);m.position.set(x,(F+TE)/2,z);m.rotation.y=ry;h.add(m);
      const c=Math.cos(ry),s=Math.sin(ry);const zo=lam(w,.42,MT(0xe4d9be,{map:tex('cloth'),emissive:0x40351f}),x+s*.006,F+.27,z+c*.006,ry);{const v=zo.geometry.attributes.uv;for(let i=0;i<4;i++)v.setXY(i,v.getX(i)*w*1.3,v.getY(i)*.55)}
      W(w,.08,.03,DK,x+s*.015,F+.04,z+c*.015,ry);W(w,.018,.012,WD,x+s*.008,F+.485,z+c*.008,ry)};
    muro(5,0,-2.3,0);yield;muro(5,0,1.7,Math.PI);yield;muro(4,-2.5,-.3,Math.PI/2);yield;muro(4,2.5,-.3,-Math.PI/2);
    for(const x of[-2.45,2.45])for(const z of[-2.25,-.3,1.65])W(.11,TE-F,.11,DK,x,(F+TE)/2,z);for(const z of[-2.25,1.65])for(const x of[-.86,.86])W(.09,TE-F,.09,DK,x,(F+TE)/2,z);
    for(const z of[-2.24,1.64])W(4.9,.1,.07,WD,0,3.32,z);for(const x of[-2.44,2.44])W(.07,.1,3.9,WD,x,3.32,-.3)}
  /* ---- techo: tablas oscuras, dos vigas y listones de bambú con nudos ---- */
  yield;{T(5,.03,4,0x6a4c36,'plank',.8,0,TE-.01,-.3,0x150d07);for(const x of[-1.25,1.25])W(.16,.17,3.96,DK,x,TE-.1,-.3);for(const z of[-1.95,-1.3,-.65,0,.65,1.3]){const b=cyl(h,.026,.026,4.9,0xa88c54,0,TE-.045,z,8,{emissive:0x1c150a});b.rotation.z=Math.PI/2;for(let i=0;i<7;i++){const n=cyl(h,.03,.03,.012,0x75603a,-2.1+i*.7+hash(i,z*10)*.2,TE-.045,z,8,{emissive:0x100b06});n.rotation.z=Math.PI/2}}}
  /* ---- shoji laterales: papel a contraluz, marco y retícula fina ---- */
  yield;{const shoji=(w,a,x,y,z,ry,t,nx,ny)=>{const c=Math.cos(ry),s=Math.sin(ry),p=(u,v,d,ww,hh,g=.022)=>W(ww,hh,g,WD,x+u*c+s*d,y+v,z-u*s+c*d,ry);lam(w,a,new THREE.MeshBasicMaterial({map:t}),x+s*.012,y,z+c*.012,ry);
      for(const q of[-1,1]){p(q*(w/2-.02),0,.035,.05,a,.045);p(0,q*(a/2-.025),.035,w,.055,.045)}for(let i=1;i<nx;i++)p(-w/2+w*i/nx,0,.026,.013,a);for(let i=1;i<ny;i++)p(0,-a/2+a*i/ny,.026,w,.013);p(0,-a/2+.13,.03,w,.2,.024)};
    for(const sd of[-1,1]){yield;papel('bambu',sd+3);yield;shoji(1.62,1.72,sd*2.485,F+.96,-1.27,-sd*Math.PI/2,papel('bambu',sd+3),6,6);yield;papel(sd>0?'arce':'bambu',sd+5);yield;shoji(1.62,1.72,sd*2.485,F+.96,.67,-sd*Math.PI/2,papel(sd>0?'arce':'bambu',sd+5),6,6)}
    /* entrada: dos hojas de papel pintado con tirador de laca */
    for(const q of[-1,1]){yield;const x=q*.41;pic(h,.8,1.78,paintTex(q<0?'crane':'pine'),x,F+.93,1.675,Math.PI,-.12);for(const s of[-1,1]){W(.035,1.83,.03,LC,x+s*.4,F+.93,1.665);W(.83,.04,.03,LC,x,F+.93+s*.9,1.665)}const t=cyl(h,.032,.032,.014,0x8a6a3a,x-q*.3,F+.86,1.66,16);t.rotation.x=Math.PI/2}
    for(const x of[-1.65,1.65]){yield;papel('arce',x>0?2:4);yield;shoji(1.36,1.0,x,F+1.28,1.685,Math.PI,papel('arce',x>0?2:4),5,4)}}
  /* ---- tokonoma: tarima de laca, poste natural, rollo con marco de tela, jarrón y rama ---- */
  yield;{const cx=-1.38,z0=-1.95;W(1.02,.0+.12,.62,WD,cx,F+.06,z0);bx(h,1.04,.05,.05,0x1c1012,cx,F+.115,z0+.315,{emissive:0x080405}).material.defines.LACA='';W(1.06,.24,.08,DK,cx,3.2,z0+.28);
    const po=new THREE.Mesh(trunkGeo(.055,.075,TE-F,10,9,{bend:.1,seed:k+3}),MT(0x8a6a4e,{map:tex('bark'),emissive:MAD}));po.position.set(-.82,F,z0+.27);h.add(po);
    yield;const zz=-2.27;lam(.56,1.46,MT(0x5f6f5e,{map:tex('cloth'),emissive:0x1a2018}),cx-.05,2.72,zz,0);lam(.44,1.0,MT(0xffffff,{map:kanjiTex('和','#f3ead6','#2b2b2b',128,290),emissive:0x40382a}),cx-.05,2.7,zz+.006,0);for(const q of[-.55,.55])lam(.44,.05,MT(0xb0925a,{map:tex('cloth'),emissive:0x2a200f}),cx-.05,2.7+q,zz+.006,0);
    for(const [y,r] of[[3.46,.011],[1.98,.02]]){const c=cyl(h,r,r,.62,LC,cx-.05,y,zz+.02,10,{emissive:0x0c0605});c.rotation.z=Math.PI/2}for(const s of[-1,1]){const c=cyl(h,.026,.026,.03,0xe9e0cc,cx-.05+s*.32,1.98,zz+.02,12);c.rotation.z=Math.PI/2}
    yield;/* jarrón de gres con esmalte chorreado y rama florida */
    const vx=cx+.24,vz=z0-.02,vy=F+.12;torno(h,[[0,0],[.06,0],[.095,.05],[.105,.11],[.075,.19],[.034,.25],[.03,.30],[.042,.325],[.036,.33]],0x4a5a5c,vx,vy,vz,24,{emissive:0x0e1212});torno(h,[[.078,.185],[.107,.115],[.103,.09],[.08,.187]],0x93a59a,vx,vy,vz,24,{emissive:0x1a201c});
    const ra=new THREE.Mesh(trunkGeo(.007,.015,.8,6,8,{bend:.55,seed:k,flare:0,branches:[[.3,.26,.62,.06,.006],[.45,-.2,.72,.09,.005],[.6,.15,.98,-.05,.005]]}),MT(0x4a3428,{emissive:0x100a06}));ra.position.set(vx,vy+.27,vz);ra.rotation.z=.18;h.add(ra);
    yield;/* flores de cinco pétalos y capullos */
    const pos=[],col=[],ix=[];for(let i=0;i<17;i++){const y=vy+.55+hash(k,i+60)*.62,t=(y-vy-.5)/.7,ox=vx-.05+(hash(k,i+70)-.5)*(.2+.45*t),oz=vz+(hash(k,i+80)-.5)*.2+.02,r=.026+hash(k,i+90)*.012,tl=hash(k,i+95)*1.2-.3,cap=i%5===4,b=pos.length/3;const N=[Math.sin(tl)*.5,Math.sin(tl)*.4,1],pt=(a,q,d)=>{const cx1=Math.cos(a)*q,sy=Math.sin(a)*q;pos.push(ox+cx1-N[0]*0+N[0]*d,oz*0+y+sy*.95+N[1]*d,oz+d-cx1*N[0]*.7-sy*N[1]*.6)};pt(0,0,.004);col.push(.86,.3,.38);
      for(let p=0;p<5;p++){const a=p*TAU/5+i,e=cap?.45:1,o=pos.length/3;pt(a-.42,r*.8*e,.012);pt(a,r*1.15*e,cap?.03:.014);pt(a+.42,r*.8*e,.012);for(let q=0;q<3;q++)col.push(1,.80+q%2*.12,.86+q%2*.08);ix.push(b,o,o+1,b,o+1,o+2)}}
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));fg.setIndex(ix);fg.computeVertexNormals();h.add(new THREE.Mesh(fg,MT(0xffffff,{vertexColors:true,side:THREE.DoubleSide,emissive:0x3a2428})));
    /* incensario */
    torno(h,[[0,0],[.045,.0],[.055,.03],[.05,.06],[.043,.062]],0x3f5a50,cx-.3,vy,vz+.06,18,{emissive:0x0c1210});cyl(h,.0022,.0022,.12,0x6a4a3a,cx-.3,vy+.11,vz+.06,4);vapor(h,cx-.3,vy+.17,vz+.06,.1,.55,3)}
  /* ---- pared del fondo: ventana redonda con arce y repisas escalonadas ---- */
  yield;papel('arce',7);yield;{const cx=1.62,cy=2.55,R=.56;const d=new THREE.Mesh(new THREE.CircleGeometry(R,40),new THREE.MeshBasicMaterial({map:papel('arce',7)}));d.position.set(cx,cy,-2.285);h.add(d);for(const [r,t,c] of[[R+.02,.032,WD],[R+.055,.014,DK]]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,44),MT(c,{map:tex('wood'),emissive:MAD}));m.position.set(cx,cy,-2.27);h.add(m)}
    for(const u of[-.33,-.11,.11,.33]){const l=2*Math.sqrt(R*R-u*u),v=cyl(h,.011,.011,l,0xa88c54,cx+u,cy,-2.26,7,{emissive:0x1c150a});void v}for(const u of[-.2,.2]){const v=cyl(h,.011,.011,2*Math.sqrt(R*R-u*u),0xa88c54,cx,cy+u,-2.25,7,{emissive:0x1c150a});v.rotation.z=Math.PI/2}
    yield;/* repisas */
    const z=-2.1;W(1.0,.035,.3,WD,.02,2.42,z);W(.62,.035,.3,WD,.24,2.78,z);W(.035,.34,.26,DK,-.05,2.6,z);W(.04,.05,.3,DK,.55,2.815,z);W(1.6,.34,.36,0x5a3c2a,.02,F+.17,z);for(const x of[-.52,.02,.56]){W(.5,.27,.012,WD,x,F+.17,z+.184);const t=cyl(h,.02,.02,.012,0x2a2c31,x,F+.17,z+.194,14);t.rotation.x=Math.PI/2}
    yield;const taza=(x,y,c,e=1)=>torno(h,[[0,.008],[.026,.0],[.03,.012],[.052,.03],[.06,.075],[.055,.076],[.045,.03],[0,.022]].map(p=>[p[0]*e,p[1]*e]),c,x,y,z+.02,20,{emissive:0x161210});
    taza(-.35,2.438,0x3a3230);taza(-.18,2.438,0x8a4a34);taza(.14,2.438,0xcfc3a6,1.1);
    torno(h,[[0,0],[.05,0],[.07,.05],[.066,.12],[.04,.15],[.035,.165],[0,.17]],0x5a6a4a,.36,2.438,z,20,{emissive:0x10140c});
    yield;for(let i=0;i<4;i++)W(.22,.026,.15,[0x34506a,0x7a3b34,0x5f6a44,0x8a7a58][i],.2+(i%2)*.012,2.812+i*.027,z,hash(i,2)*.2-.1);torno(h,[[0,0],[.04,0],[.045,.05],[.03,.1],[.018,.15],[.024,.16]],0xd8d2c2,.44,2.8,z,18,{emissive:0x201c16});
    torno(h,[[0,0],[.09,0],[.12,.08],[.1,.19],[.055,.215],[.055,.235],[0,.24]],0x6a4a34,-.5,F+.34,z,22,{emissive:0x120c08});torno(h,[[0,0],[.07,0],[.09,.06],[.075,.15],[.045,.17],[0,.18]],0x44564e,-.2,F+.34,z,22,{emissive:0x0e1210});const ab=new THREE.Mesh(new THREE.CircleGeometry(.17,18,.35,2.45),MT(0xe6d7b4,{side:THREE.DoubleSide,map:paintTex('sakura'),emissive:0x3a3020}));ab.position.set(.42,F+.36,z-.02);ab.rotation.x=-.18;h.add(ab)}
  /* ---- hogar encendido ---- */
  yield;irori(h,-1.25,F,-.55,TE-.18);
  /* ---- mesa baja de laca con el servicio de té ---- */
  yield;{const x=.35,z=-.35,y=F+.35;const la=torno(h,[[0,-.03],[.5,-.03],[.545,-.018],[.55,0],[.535,.012],[.50,.014],[.49,.006],[0,.006]],0x4a1f18,x,y,z,44,{emissive:0x120705});la.material.defines=Object.assign({},la.material.defines,{LACA:''});
    const ar=new THREE.Mesh(new THREE.TorusGeometry(.40,.022,6,40).rotateX(Math.PI/2),la.material);ar.position.set(x,y-.045,z);h.add(ar);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,c=Math.cos(a),s=Math.sin(a),l=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.40,-.03],[.44,-.12],[.40,-.23],[.44,-.335]].map(p=>new THREE.Vector3(c*p[0],p[1],s*p[0]))),10,.026,8,false),la.material);l.position.set(x,y,z);h.add(l)}
    const T0=y+.008;W(.5,.014,.32,0x5a3a26,x-.08,T0+.007,z,.12);for(const s of[-1,1])W(.5,.022,.014,DK,x-.08+s*.018,T0+.018,z+s*.153,.12);
    yield;/* tetera de barro con asa lateral */
    const kx=x-.2,kz=z-.03,b=0x7a4430,eb={emissive:0x180c08};torno(h,[[0,0],[.05,0],[.075,.025],[.08,.055],[.062,.088],[.036,.098]],b,kx,T0+.015,kz,24,eb);torno(h,[[.04,.096],[.034,.106],[.01,.11],[.013,.122],[0,.127]],b,kx,T0+.015,kz,18,eb);const pi=cyl(h,.009,.015,.07,b,kx+.09,T0+.085,kz,9,eb);pi.rotation.z=-1.0;const as=cyl(h,.011,.014,.1,b,kx+.01,T0+.075,kz+.115,9,eb);as.rotation.x=1.25;
    const cup=(cx,cz)=>{torno(h,[[0,.004],[.017,0],[.019,.008],[.033,.02],[.037,.052],[.034,.053],[.029,.02],[0,.016]],0xe6dfcd,cx,T0+.015,cz,20,{emissive:0x2a251c});torno(h,[[.0375,.04],[.0378,.046]],0x3f5a8a,cx,T0+.015,cz,20);const te=new THREE.Mesh(new THREE.CircleGeometry(.032,18).rotateX(-Math.PI/2),MT(0x8fa04a,{emissive:0x1c2008}));te.position.set(cx,T0+.056,cz);h.add(te);vapor(h,cx,T0+.06,cz,.09,.24,cx+cz)};cup(x+.0,z-.07);cup(x+.05,z+.07);
    yield;/* cuenco de matcha, batidor de bambú y caja de té */
    const mx=x+.28,mz=z+.13;torno(h,[[0,.008],[.026,0],[.03,.012],[.055,.03],[.064,.075],[.059,.077],[.048,.032],[0,.024]],0x2f2a2a,mx,T0,mz,26,{emissive:0x0e0c0c});const ma=new THREE.Mesh(new THREE.CircleGeometry(.053,22).rotateX(-Math.PI/2),MT(0x7f9a3c,{emissive:0x1c240a}));ma.position.set(mx,T0+.05,mz);h.add(ma);
    torno(h,[[0,0],[.011,0],[.012,.035],[.014,.038],[.026,.075],[.024,.095],[.012,.09]],0xd9bd80,x+.36,T0,z-.05,16,{emissive:0x2a2010});const na=torno(h,[[0,0],[.026,0],[.034,.02],[.034,.052],[.028,.062],[0,.067]],0x141012,x+.24,T0,z-.17,22);na.material.defines=Object.assign({},na.material.defines,{LACA:''});
    yield;/* dulces de temporada en su plato */
    const px=x-.02,pz=z+.33;torno(h,[[0,.004],[.03,0],[.075,.012],[.078,.016],[.03,.01],[0,.01]],0x4a5a5c,px,T0,pz,26,{emissive:0x10140f});[[-.028,0,0xe89ab0],[.026,.018,0xf2e6c8],[.008,-.034,0x9ab86a]].forEach(([a,b2,c],i)=>{const m=new THREE.Mesh(new SphereGeometry(.021,14,10),MT(c,{emissive:0x241a16}));m.scale.y=.72;m.position.set(px+a,T0+.024,pz+b2);h.add(m)})}
  /* ---- cojines cuadrados con costura y borlas ---- */
  yield;{const cojin=(x,z,ry,c)=>zabuton(h,x,F,z,c,0,ry);
    cojin(.42,.55,.1,0x8a3f3a);yield;cojin(-.42,.42,-.22,0x3f5078);yield;cojin(1.18,-.3,1.5,0x6a7048)}
  /* ---- cómoda con herrajes, tarros de té y una lámpara de papel ---- */
  yield;{const x=-1.75,z=1.42,w=1.05,a=.62,d=.4;W(w,a,d,0x5a3826,x,F+a/2+.02,z);W(w+.04,.03,d+.03,WD,x,F+a+.035,z);for(let f=0;f<3;f++)for(let c=0;c<(f===1?1:2);c++){const n=f===1?1:2,ww=w/n-.03,cx=x+(n===1?0:(c-.5)*w/2),y=F+.12+f*.195;W(ww,.17,.014,0x74492f,cx,y,z-d/2-.004);
      cyl(h,.024,.024,.008,0x24262a,cx,y+.012,z-d/2-.014,14,{emissive:0x0a0a0b}).rotation.x=Math.PI/2;const as=new THREE.Mesh(new THREE.TorusGeometry(.032,.0045,5,14,Math.PI),MT(0x24262a,{emissive:0x0a0a0b}));as.rotation.z=Math.PI;as.position.set(cx,y+.012,z-d/2-.022);h.add(as);for(const s of[-1,1])bx(h,.045,.045,.006,0x24262a,cx+s*(ww/2-.025),y-.06,z-d/2-.013,{emissive:0x0a0a0b})}
    yield;const y=F+a+.05;for(const [dx,e,c,t] of[[-.36,1,0x6a5038,0xa83a2c],[-.16,.8,0x3f5a50,0x3f5078]]){torno(h,[[0,0],[.06,0],[.09,.05],[.095,.12],[.07,.18],[.05,.2]].map(p=>[p[0]*e,p[1]*e]),c,x+dx,y,z,22,{emissive:0x100c08});torno(h,[[.085,.165],[.07,.2],[.06,.215],[.02,.226],[0,.226]].map(p=>[p[0]*e,p[1]*e]),t,x+dx,y,z,14,{map:tex('cloth'),emissive:0x160a08})}
    const kz=torno(h,[[0,0],[.045,0],[.055,.02],[.05,.075],[.02,.1],[.026,.115],[.045,.125],[.04,.135],[0,.13]],0x9a8452,x+.12,y,z+.02,18,{emissive:0x181206});void kz}
  /* ---- faroles de papel con pie: junto a la ventana y sobre la cómoda ---- */
  yield;{const andon=(x,y,z,e)=>{for(const s of[-1,1])for(const t of[-1,1])W(.022*e,.66*e,.022*e,LC,x+s*.125*e,y+.33*e,z+t*.125*e);for(const q of[.05,.18,.36,.55,.645])for(const s of[-1,1]){W(.27*e,.013*e,.013*e,LC,x,y+q*e,z+s*.125*e);W(.013*e,.013*e,.27*e,LC,x+s*.125*e,y+q*e,z)}
      const p=new THREE.Mesh(new THREE.BoxGeometry(.235*e,.46*e,.235*e),new THREE.MeshBasicMaterial({map:papel('liso',2),color:0xffdca0}));p.position.set(x,y+.41*e,z);h.add(p);W(.3*e,.025*e,.3*e,LC,x,y+.0125*e,z);const s=spr(0xffc070,1.9*e);s.material.opacity=.34;s.position.set(x,y+.42*e,z);h.add(s);gl(h,0xffbe70,2.4,x,y+.42*e,z,.14)};
    yield;papel('liso',2);yield;andon(2.1,F,-1.8,1.05);yield;andon(-1.42,F+.67,1.44,.62)}
  /* ---- montante calado y biombo ---- */
  yield;ranma(h,1.58,0,3.56,-2.24);yield;ranma(h,1.58,0,3.56,1.64);yield;byobu(h,2.08,F,.98,-1.9,3,'crane',1.25,.5);
  /* un solo acabado de interior: la luz ambiente sale del color de cada pieza y así casi todo cabe en unas pocas mallas */
  interior(h,o=>!antes.has(o))
}
