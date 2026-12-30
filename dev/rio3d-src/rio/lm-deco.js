/* Ornamentos japoneses reutilizables para interiores y jardines: armadura, biombo, pinturas, hogar irori, ikebana, pino podado, pila tsukubai,
   cerca de bambú, farol de papel, campanilla fūrin, cojines, musgo. Todo son mallas toon normales: optimizeLM las funde después por material. */
import {pon} from '../escultura.js';
import {veg} from '../pbr.js';
import {agua} from '../reflejo.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {globo,globoMat} from './farol.js';
import {BRASA,llama,vela,vapor} from './fuego.js';
import {tex,toonGrad,lumpy,trunkGeo,tuftGeo} from '../style.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,rockGeo,compacta} from './lm-parts.js';
import {hash} from './util.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
const TAU=6.2832,DS={side:THREE.DoubleSide};
/* ---------- pinturas (lienzo) ---------- */
const PT=new Map();
export function paintTex(kind,seed=1){const key=kind+seed;if(PT.has(key))return PT.get(key);const c=document.createElement('canvas'),W=c.width=kind==='sand'?512:256,Hh=c.height=kind==='sand'?512:256,x=c.getContext('2d');let r=seed*97+13;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647};
  if(kind==='pine'||kind==='crane'||kind==='sakura'){/* pan de oro con nubes, y pino retorcido / grullas / rama de cerezo */
    const g=x.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#e8c66a');g.addColorStop(1,'#cfa648');x.fillStyle=g;x.fillRect(0,0,W,Hh);
    x.fillStyle='rgba(255,236,170,.55)';for(let i=0;i<7;i++){const cx=rn()*W,cy=rn()*Hh;for(let j=0;j<4;j++){x.beginPath();x.ellipse(cx+j*16-24,cy+Math.sin(j)*4,22,9,0,0,TAU);x.fill()}}
    x.strokeStyle='rgba(120,84,30,.25)';x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(i*W/4,0);x.lineTo(i*W/4,Hh);x.stroke();x.beginPath();x.moveTo(0,i*Hh/4);x.lineTo(W,i*Hh/4);x.stroke()}
    if(kind==='pine'){x.strokeStyle='#4a3020';x.lineCap='round';x.lineWidth=13;x.beginPath();x.moveTo(40,Hh);x.bezierCurveTo(70,170,30,130,110,95);x.bezierCurveTo(150,78,170,90,215,60);x.stroke();x.lineWidth=7;x.beginPath();x.moveTo(84,140);x.bezierCurveTo(120,150,150,140,190,150);x.stroke();
      x.fillStyle='#3f6f4a';for(const [px,py,s] of[[110,80,1],[165,62,.9],[215,48,.8],[70,118,.7],[190,138,.85],[140,128,.6]])for(let j=0;j<3;j++){x.beginPath();x.ellipse(px+(j-1)*20*s,py-(j===1?7:0)*s,24*s,10*s,0,0,TAU);x.fill()}
      x.fillStyle='#5f9466';for(const [px,py,s] of[[110,76,1],[165,58,.9],[215,44,.8],[190,134,.85]]){x.beginPath();x.ellipse(px,py-5*s,18*s,5*s,0,0,TAU);x.fill()}
      x.fillStyle='#c2463a';x.beginPath();x.arc(206,200,20,0,TAU);x.fill()}
    else if(kind==='crane'){for(const [px,py,s,fl] of[[70,90,1,1],[160,60,.8,-1],[200,150,.9,1]]){x.save();x.translate(px,py);x.scale(s*fl,s);x.fillStyle='#fbf6ea';x.beginPath();x.moveTo(-46,-6);x.quadraticCurveTo(-10,-34,10,-4);x.quadraticCurveTo(34,-30,58,-22);x.quadraticCurveTo(30,-2,12,6);x.quadraticCurveTo(-8,10,-46,-6);x.fill();
        x.fillStyle='#2b2b2b';x.beginPath();x.moveTo(34,-22);x.lineTo(58,-22);x.lineTo(44,-12);x.fill();x.strokeStyle='#fbf6ea';x.lineWidth=4;x.beginPath();x.moveTo(-40,-6);x.quadraticCurveTo(-58,-14,-66,-26);x.stroke();x.fillStyle='#c2463a';x.beginPath();x.arc(-66,-27,4,0,TAU);x.fill();x.restore()}
      x.fillStyle='#3f6f4a';for(let i=0;i<5;i++){x.beginPath();x.ellipse(20+i*52,Hh-12,34,14,0,0,TAU);x.fill()}}
    else{x.strokeStyle='#4a3020';x.lineCap='round';x.lineWidth=8;x.beginPath();x.moveTo(0,200);x.bezierCurveTo(70,170,110,120,170,110);x.bezierCurveTo(200,104,220,70,256,60);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(110,135);x.quadraticCurveTo(130,80,170,50);x.stroke();
      for(let i=0;i<46;i++){const t=rn(),px=20+t*220+rn()*24-12,py=195-t*140+rn()*50-25;x.fillStyle=rn()<.5?'#f7b7c9':'#fbdbe4';x.beginPath();x.arc(px,py,5+rn()*4,0,TAU);x.fill()}}}
  else if(kind==='wave'){/* seigaiha: olas en índigo */x.fillStyle='#e9e2d0';x.fillRect(0,0,W,Hh);x.strokeStyle='#3f5a8a';x.lineWidth=2;const R=22;for(let j=Hh/11+2;j>=-1;j--)for(let i=-1;i<W/(R*2)+1;i++){const cx=i*R*2+(j%2?R:0),cy=j*11;x.fillStyle='#e9e2d0';x.beginPath();x.arc(cx,cy,R,Math.PI,TAU);x.fill();for(const q of[1,.72,.44]){x.beginPath();x.arc(cx,cy,R*q,Math.PI,TAU);x.stroke()}}}
  else if(kind==='asanoha'){/* celosía de hoja de cáñamo para los montantes (ranma) */x.fillStyle='#f1e6cc';x.fillRect(0,0,W,Hh);x.strokeStyle='#4b342a';x.lineWidth=3;const s=32,hh=s*.866;for(let j=-1;j<Hh/hh+1;j++)for(let i=-1;i<W/s+1;i++){const cx=i*s+(j%2?s/2:0),cy=j*hh;for(let k=0;k<6;k++){const a=k*TAU/6;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*s,cy+Math.sin(a)*s);x.stroke()}}}
  else if(kind==='sand'){/* arena rastrillada: surcos rectos que rodean en anillos cada piedra (seed cambia el trazo) */x.fillStyle='#e6dfcf';x.fillRect(0,0,W,Hh);const rocks=[[.26,.4,.11],[.62,.3,.08],[.7,.68,.13]],ph=seed*1.7,wav=seed%3;
    x.lineWidth=2.2;for(let j=0;j<46;j++){const y0=j/46*Hh+5;x.strokeStyle=j%2?'rgba(150,138,112,.55)':'rgba(255,252,240,.6)';x.beginPath();for(let i=0;i<=W;i+=6){let y=y0+(wav===1?Math.sin(i*.035+ph)*7:wav===2?Math.sin(i*.012+ph)*14:0);x[i?'lineTo':'moveTo'](i,y)}x.stroke()}
    for(const [rx,ry,rr] of rocks){x.fillStyle='#e6dfcf';x.beginPath();x.arc(rx*W,ry*Hh,rr*W+26,0,TAU);x.fill();for(let q=0;q<5;q++){x.strokeStyle=q%2?'rgba(150,138,112,.6)':'rgba(255,252,240,.65)';x.beginPath();x.arc(rx*W,ry*Hh,rr*W+4+q*5,0,TAU);x.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(kind==='wave'||kind==='asanoha'){t.wrapS=t.wrapT=THREE.RepeatWrapping}PT.set(key,t);return t}
const pic=(h,w,ht,t,x,y,z,ry=0,em=.0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,ht),new THREE.MeshToonMaterial({gradientMap:toonGrad,map:t,side:THREE.DoubleSide,emissive:new THREE.Color(0xffffff),emissiveMap:t,emissiveIntensity:.32+em}));m.position.set(x,y,z);m.rotation.y=ry;h.add(m);return m};
export {pic};
export {torno};
/* biombo plegable de n hojas en zigzag */
export function byobu(h,x,y,z,ry,n,kind,ht=1.7,pw=.8){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;h.add(g);const t=paintTex(kind),a=.38,dx=Math.cos(a)*pw;
  for(let i=0;i<n;i++){const tt=t.clone();tt.needsUpdate=true;tt.repeat.set(1/n,1);tt.offset.set(i/n,0);const p=pic(g,pw,ht,tt,(i-(n-1)/2)*dx,ht/2+.04,0,(i%2?1:-1)*a);const f=bx(g,pw+.04,.05,.03,0x2a2018,p.position.x,.03,0);f.rotation.y=p.rotation.y;const f2=bx(g,pw+.04,.05,.03,0x2a2018,p.position.x,ht+.06,0);f2.rotation.y=p.rotation.y}return g}
/* montante calado sobre un vano */
export function ranma(h,w,x,y,z,ry=0){const t=paintTex('asanoha').clone();t.needsUpdate=true;t.repeat.set(w/1.1,.42);pic(h,w,.46,t,x,y,z,ry,.1);const a=bx(h,w+.1,.06,.08,0x3a2a24,x,y+.26,z),b=bx(h,w+.1,.06,.08,0x3a2a24,x,y-.26,z);a.rotation.y=b.rotation.y=ry}
/* ---------- armadura (yoroi) sobre su arcón ---------- */
export function yoroi(h,x,y,z,rd=0x8d2a23){const gd=0xd9a85a,bk=0x2a2c33;bx(h,.62,.5,.46,0x3a2a24,x,y+.25,z);bx(h,.66,.05,.5,gd,x,y+.5,z);
  /* tres tallas, una por acabado: laca del color de la casa, hierro lacado negro y oro */
  const ac=(c,d,o)=>{const m=MT(c,o);m.defines=Object.assign({},m.defines,{[d]:''});return m};
  pon(h,'armaRojo',ac(rd,'LACA'),x,y+.52,z);pon(h,'armaNegro',ac(bk,'LACA'),x,y+.52,z);pon(h,'armaOro',ac(gd,'METAL',{emissive:0x2a1a06}),x,y+.52,z)}
/* ---------- hogar hundido (irori) con tetera de hierro colgada ---------- */
const torno=(h,p,c,x,y,z,seg=20,o)=>{const m=new THREE.Mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),seg),MT(c,o));m.position.set(x,y,z);h.add(m);return m};
/* tetera de hierro nanbu: cuerpo torneado con granitos (arare), tapa con botón, pico curvo y asa */
export function tetera(h,x,y,z,e=1,gir=0){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(e);g.rotation.y=gir;h.add(g);const F=0x34363c,EM={emissive:0x0d0c0c,defines:{TOON:'',BRI:'0.42'}};
  torno(g,[[0,0],[.11,.0],[.125,.02],[.185,.075],[.205,.13],[.19,.19],[.135,.235],[.085,.25],[.08,.262]],F,0,0,0,24,EM);torno(g,[[.088,.258],[.085,.272],[.045,.288],[.018,.292],[.014,.305],[.024,.318],[.014,.332],[0,.334]],0x2a2c31,0,0,0,18,EM);
  const pts=[];for(let f=0;f<3;f++)for(let i=0;i<20;i++){const a=(i+(f%2)*.5)/20*TAU,r=[.188,.2,.194][f],yy=[.095,.13,.165][f];pts.push([Math.cos(a)*r,yy,Math.sin(a)*r])}const gs=pts.map(p=>new THREE.SphereGeometry(.0075,6,4).translate(...p));const ar=new THREE.Mesh(mergeGeometries(gs),MT(F,EM));g.add(ar);
  const tubo=(P,r,c,n=12)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),n,r,7,false),MT(c,EM));g.add(m);return m};
  tubo([[.17,.12,0],[.235,.145,0],[.265,.20,0],[.30,.225,0]],.024,F);tubo([[-.15,.215,0],[-.165,.33,0],[-.09,.43,0],[0,.455,0],[.09,.43,0],[.165,.33,0],[.15,.215,0]],.0095,0x26282d,22);return g}
/* ---------- hogar hundido (irori): marco de madera pulida, ceniza rastrillada, leños con brasas, trípode y tetera en su gancho ---------- */
export function irori(h,x,y,z,top){const W=.56,t=.13;for(const s of[-1,1]){const a=bx(h,W*2,.075,t,0x6e4a34,x,y+.03,z+s*(W-t/2)),b=bx(h,t,.075,W*2-t*2,0x6e4a34,x+s*(W-t/2),y+.03,z);for(const m of[a,b])m.material.emissive.setHex(0x1c120a);bx(h,W*2-t*2,.05,.012,0x1a1512,x,y+.0,z+s*(W-t-.004));bx(h,.012,.05,W*2-t*2,0x1a1512,x+s*(W-t-.004),y+.0,z)}
  /* ceniza: surcos en anillos alrededor del fuego y borde alzado */
  const R=W-t,cg=new THREE.PlaneGeometry(R*2,R*2,34,34).rotateX(-Math.PI/2),p=cg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),d=Math.hypot(a,b),k=Math.max(0,Math.min(1,(d-.19)/.05)),su=Math.sin(d*92);p.setY(i,.012+k*su*.0055+.02*Math.exp(-Math.pow((d-.17)/.05,2))+.012*Math.pow(Math.max(Math.abs(a),Math.abs(b))/R,6));const v=(.60+.12*su*k)*(.55+.45*Math.min(1,d/.2));c.set([v,v*.965,v*.92],i*3)}
  cg.computeVertexNormals();cg.setAttribute('color',new THREE.BufferAttribute(c,3));const ce=new THREE.Mesh(cg,MT(0xffffff,{vertexColors:true,emissive:0x1a1714}));ce.position.set(x,y,z);h.add(ce);
  /* brasas y leños encendidos por la punta */
  const gs=[];for(let i=0;i<26;i++){const a=i*2.4,r=.135*Math.sqrt((i+.5)/26),q=.018+hash(i,3)*.02;gs.push(new THREE.IcosahedronGeometry(q,0).scale(1.25,.75,1).rotateY(a).translate(Math.cos(a)*r,.03+hash(i,5)*.016,Math.sin(a)*r))}
  for(let i=0;i<4;i++){const a=i*1.57+.5;gs.push(new THREE.CylinderGeometry(.021,.024,.13,8,3).toNonIndexed().rotateZ(Math.PI/2-.16).translate(.115,.052,0).rotateY(a))}
  const nb=gs.map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');return q}),br=new THREE.Mesh(mergeGeometries(nb),BRASA);br.position.set(x,y,z);br.userData.noMerge=true;h.add(br);
  for(let i=0;i<4;i++){const a=i*1.57+.5,l=cyl(h,.026,.03,.2,0x4a3428,0,0,0,8);l.material.emissive.setHex(0x120a06);l.rotation.set(0,-a,Math.PI/2-.12,'YXZ');l.position.set(x+Math.cos(a)*.27,y+.066,z+Math.sin(a)*.27)}
  /* trípode de hierro */
  const an=new THREE.Mesh(new THREE.TorusGeometry(.15,.009,6,26).rotateX(Math.PI/2),MT(0x2a2c31,{emissive:0x140a06}));an.position.set(x,y+.2,z);h.add(an);for(let i=0;i<3;i++){const a=i*2.094+.2,l=cyl(h,.008,.008,.2,0x2a2c31,x+Math.cos(a)*.155,y+.1,z+Math.sin(a)*.155,6);l.rotation.z=Math.cos(a)*.06;l.rotation.x=-Math.sin(a)*.06}
  llama(h,x,y+.035,z,.34,.33,x+z);const s=spr(0xff9a4a,1.1);s.material.opacity=.32;s.position.set(x,y+.2,z);h.add(s);gl(h,0xff8a42,2.6,x,y+.32,z,.16);
  tetera(h,x,y+.44,z,1,.7);vapor(h,x+.23,y+.66,z-.19,.26,.62,x);
  if(top){/* gancho regulable: vara de hierro dentro de un bambú, con su pez de madera y la soga */const ga=new THREE.Mesh(new THREE.TorusGeometry(.028,.007,6,14,Math.PI*1.5),MT(0x26282d));ga.position.set(x,y+.915,z);ga.rotation.z=-2.3;h.add(ga);cyl(h,.007,.007,.42,0x26282d,x,y+1.14,z,6);
    const l=top-y-1.25,cy0=y+1.25+l/2;cyl(h,.03,.032,l,0x9a7f4a,x,cy0,z,10,{emissive:0x1c150a});for(let i=0;i<3;i++)cyl(h,.0345,.0345,.014,0x6f5a34,x,y+1.33+i*l*.36,z,10);
    const pz=new THREE.Shape();pz.moveTo(-.19,0);pz.quadraticCurveTo(-.08,.085,.07,.045);pz.quadraticCurveTo(.12,.03,.14,.0);pz.lineTo(.215,.065);pz.quadraticCurveTo(.19,0,.215,-.065);pz.lineTo(.14,-.005);pz.quadraticCurveTo(.02,-.085,-.19,0);const pe=new THREE.Mesh(new THREE.ExtrudeGeometry(pz,{depth:.03,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:8}),MT(0x7a5338,{emissive:0x1a100a}));pe.position.set(x,y+1.2,z-.015);pe.rotation.y=.5;h.add(pe)}return s}
/* ---------- arreglo floral ---------- */
export function ikebana(h,x,y,z,seed=1,col=0xf5a4bd){const v=new THREE.Mesh(new THREE.LatheGeometry([[.0,0],[.07,0],[.1,.08],[.06,.2],[.04,.26],[.06,.3]].map(p=>new THREE.Vector2(p[0],p[1])),9),MT(0x3f5a6b,DS));v.position.set(x,y,z);h.add(v);
  const br=new THREE.Mesh(trunkGeo(.012,.02,.75,4,5,{bend:.5,seed,branches:[[.3,.22,.6,.05,.008],[.45,-.18,.72,-.06,.007]]}),MT(0x4a3428));br.position.set(x,y+.26,z);br.rotation.z=.25;h.add(br);
  for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.045+hash(seed,i)*.03,0),MT(col));b.position.set(x+(hash(seed,i+9)-.5)*.5-.08,y+.55+hash(seed,i+20)*.45,z+(hash(seed,i+30)-.5)*.3);h.add(b)}
  const tf=new THREE.Mesh(tuftGeo(4,.38,.1,seed),MT(0x6fa86a,DS));tf.position.set(x,y+.28,z);h.add(tf)}
/* ---------- pino de jardín podado en nubes (niwaki) ---------- */
export function niwaki(h,x,y,z,seed=1,sc=1){const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(sc);g.rotation.y=seed*1.3;h.add(g);
  const tr=new THREE.Mesh(trunkGeo(.09,.2,3,6,7,{bend:.55,seed,flare:.3}),MT(0x5a4034,{map:tex('bark')}));g.add(tr);
  for(const [px,py,pz,r] of[[.5,3.05,.1,.95],[-.75,2.3,.25,.7],[.95,1.9,-.35,.62],[-.2,1.5,-.6,.5],[.1,3.5,-.2,.55]]){const p=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,1),.2,2.2,seed+px*9,.4),veg(MT(0x4f8a5a),'musgo'));p.scale.y=.42;p.position.set(px,py,pz);g.add(p);
    const p2=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r*.7,1),.16,2.6,seed+px*5,.4),veg(MT(0x6aa66e),'musgo'));p2.scale.y=.36;p2.position.set(px+.05,py+.14,pz);g.add(p2);
    const b=cyl(g,.03,.045,Math.hypot(px,pz)+.2,0x5a4034,px*.5,py-.12,pz*.5,4);b.rotation.z=Math.PI/2;b.rotation.y=-Math.atan2(pz,px)}return g}
/* ---------- pila de piedra con caño de bambú y cazo ---------- */
export function tsukubai(h,x,y,z,seed=1){const b=new THREE.Mesh(rockGeo(.55,seed,1,.62),MT(0x8f918c,{map:tex('rock')}));b.position.set(x,y+.2,z);h.add(b);
  const w=new THREE.Mesh(new THREE.CircleGeometry(.3,12).rotateX(-Math.PI/2),agua(0x9cc7c9,0x3e6f74,{onda:.7,red:3.5}));w.position.set(x,y+.5,z);h.add(w);
  cyl(h,.04,.045,.95,0x8fb06a,x-.62,y+.47,z,6);const sp=cyl(h,.03,.03,.62,0x8fb06a,x-.36,y+.86,z,6);sp.rotation.z=Math.PI/2-.2;
  const ld=cyl(h,.012,.012,.5,0xc9b27a,x+.1,y+.53,z+.12,4);ld.rotation.z=Math.PI/2;ld.rotation.y=.5;cyl(h,.05,.05,.07,0xc9b27a,x+.32,y+.53,z,7);
  for(let i=0;i<4;i++){const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(.3+hash(seed,i)*.15,1),.14,2.4,seed+i,.4),veg(MT(i%2?0x7fb36a:0x6aa35e),'musgo'));m.scale.y=.3;m.position.set(x+Math.cos(i*1.7+seed)*.75,y+.04,z+Math.sin(i*1.7+seed)*.75);h.add(m)}}
/* ---------- cerca de bambú atada (yotsume-gaki) ---------- */
export function takegaki(h,x0,z0,x1,z1,gyf,ht=1){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(L/.42)),ry=-Math.atan2(z1-z0,x1-x0);
  for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,post=i%4===0;cyl(h,post?.045:.022,post?.05:.022,post?ht+.15:ht-.1,post?0x7a8a4a:0xb9b06a,x,gyf(x,z)+(post?ht+.15:ht-.1)/2,z,5)}
  for(const q of[.3,.62,.9]){const r=cyl(h,.02,.02,L,0xa9a35e,(x0+x1)/2,(gyf(x0,z0)+gyf(x1,z1))/2+ht*q,(z0+z1)/2,5);r.rotation.z=Math.PI/2;r.rotation.y=ry}}
/* ---------- farol de papel colgante (chōchin) ---------- */
export function chochin(h,x,y,z,col=0xd9453a,sc=1,glow=true){const b=new THREE.Mesh(globo(.26*sc,.65*sc),globoMat(col));b.position.set(x,y,z);h.add(b);
  for(const q of[-1,1])cyl(h,.155*sc,.165*sc,.055*sc,0x1e2028,x,y+q*.335*sc,z,12);cyl(h,.012*sc,.004*sc,.16*sc,0x8a2a22,x,y-.44*sc,z,6);
  cyl(h,.008,.008,.3*sc,0x2a2018,x,y+.5*sc,z,3);if(glow)gl(h,0xffb080,2.4*sc,x,y,z,.45)}
/* ---------- campanilla de viento (fūrin): cúpula de vidrio, badajo y tira de papel; devuelve el grupo para mecerlo ---------- */
export function furin(h,x,y,z,col=0x9fd8e6){const g=new THREE.Group();g.position.set(x,y,z);g.userData.noMerge=true;g.userData.ph=x*3+z;h.add(g);
  const m=q=>{q.userData.noMerge=true;return q};
  const d=m(new THREE.Mesh(new SphereGeometry(.11,10,7,0,TAU,0,1.75),new THREE.MeshToonMaterial({gradientMap:toonGrad,color:col,transparent:true,opacity:.72,side:THREE.DoubleSide})));d.position.y=-.3;g.add(d);
  const s=m(new THREE.Mesh(new CylinderGeometry(.004,.004,.62,3),MT(0x2a2018)));s.position.y=-.45;g.add(s);const k=m(new THREE.Mesh(new SphereGeometry(.018,5,4),MT(0xd9a85a)));k.position.y=-.4;g.add(k);
  const p=m(new THREE.Mesh(new THREE.PlaneGeometry(.07,.3),new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xfbf6ea,side:THREE.DoubleSide})));p.position.y=-.9;g.add(p);
  const c=m(new THREE.Mesh(new CylinderGeometry(.004,.004,.3,3),MT(0x2a2018)));c.position.y=-.15;g.add(c);return compacta(g)}
/* ---------- cojín cuadrado con costura y borlas ---------- */
export function zabuton(h,x,y,z,c,em,ry=(hash(Math.round(x*7),Math.round(z*9))-.5)*.5){const F=y;const g=new THREE.PlaneGeometry(.62,.62,14,14).rotateX(-Math.PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=p.getX(i)/.31,b=p.getZ(i)/.31,d=Math.max(0,(1-Math.pow(Math.abs(a),2.6))*(1-Math.pow(Math.abs(b),2.6))),r=Math.hypot(a,b);p.setXYZ(i,p.getX(i)*(1-.07*(1-b*b)),.012+.125*Math.pow(d,.5)-.034*Math.exp(-r*r*26)+.004*Math.sin(a*9+b*4)*d,p.getZ(i)*(1-.07*(1-a*a)));u.setXY(i,u.getX(i)*.8,u.getY(i)*.8)}g.computeVertexNormals();
      const G=new THREE.Group();G.position.set(x,F,z);G.rotation.y=ry;h.add(G);G.add(new THREE.Mesh(g,MT(c,{map:tex('cloth'),emissive:em||0})));for(let i=0;i<4;i++){const s=i%2?1:-1,t=i>1?1:-1,b=cyl(G,.006,.013,.06,0xd8c08a,s*.315,.014,t*.315,7,{emissive:0x2a200f});b.rotation.set(t*1.35,0,-s*1.35*.4)}for(let i=0;i<3;i++){const b=cyl(G,.0035,.0035,.05,0xe8d8b0,0,.078,0,4,{emissive:0x2a200f});b.rotation.set(Math.PI/2,0,i*1.05)}}
/* ---------- montículo de musgo ---------- */
export function moss(h,x,y,z,r,seed=1,col=0x7fb36a){const m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,1),r*.22,2/r,seed,.4),veg(MT(col),'musgo'));m.scale.y=.3;m.position.set(x,y,z);h.add(m);return m}
/* ---------- vela alta (shokudai) ---------- */
export function shokudai(h,x,y,z){cyl(h,.13,.16,.05,0x2a2018,x,y+.03,z,8);cyl(h,.02,.025,1.0,0x2a2018,x,y+.55,z,5);cyl(h,.09,.05,.05,0xd9a85a,x,y+1.07,z,8);cyl(h,.025,.025,.16,0xfbf6ea,x,y+1.17,z,5);
cyl(h,.0025,.0025,.03,0x1a1412,x,y+1.262,z,4);vela(h,x,y+1.25,z,.13,z);const s=spr(0xffc77a,1.3);s.material.opacity=.42;s.position.set(x,y+1.31,z);h.add(s);if(h.userData.fundir!==false)gl(h,0xffb060,2.2,x,y+1.33,z,.12)}
/* ---------- soporte con katana y wakizashi ---------- */
export function katanaKake(h,x,y,z){const pw=0x3a2a24;bx(h,1.2,.06,.3,pw,x,y+.03,z);for(const sx of[-1,1]){const u=bx(h,.07,.6,.22,pw,x+sx*.48,y+.33,z);u.rotation.x=.08}
  for(const [yy,L] of[[.52,1.05],[.3,.7]]){const sa=new THREE.Mesh(new THREE.TorusGeometry(2.6,.022,5,10,L/2.6),MT(0x1e2028));sa.position.set(x+.08,y+yy+2.6-.03,z);sa.rotation.z=-Math.PI/2-L/5.2;h.add(sa);
    const ts=cyl(h,.026,.026,.28,0x3a3d6b,x-L/2-.04,y+yy+.02,z,6);ts.rotation.z=Math.PI/2-.12;const tb=cyl(h,.06,.06,.02,0xd9a85a,x-L/2+.1,y+yy,z,8);tb.rotation.z=Math.PI/2}}

/* pétalos caídos, uno por uno y más juntos al pie de cada cerezo. T: [[x,y,z,escala]]; gy(x,z): altura del suelo (sin ella, la del árbol) */
let _pet=null;export function petalosSuelo(par,T,gy,seed,n){if(!_pet){_pet=MT(0xffffff,{vertexColors:true,side:THREE.DoubleSide});_pet.userData.fijo=_pet.userData.comp=true}const P=[],N=[],C=[],I=[],cc=new THREE.Color();
  T.forEach(([x,y,z,e],i)=>{for(let v=0;v<n;v++){const s=seed+i,a=hash(s,v+2000)*TAU,d=.35+Math.pow(hash(s,v+2300),.8)*3.0*e,px=x+Math.cos(a)*d*1.15,pz=z+Math.sin(a)*d,r=.075+hash(v,i)*.06,b=hash(v,i+7)*TAU,py=(gy?gy(px,pz)+.03:y+.13)+hash(v,i+9)*.02,c=Math.cos(b),q=Math.sin(b),o=P.length/3;for(const [u,w,h] of[[-1,0,.012],[-.1,.62,0],[1,0,.02],[-.1,-.62,.004]]){P.push(px+(u*c-w*q)*r,py+h,pz+(u*q+w*c)*r);N.push(0,1,0)}cc.setHex([0xf6c9d8,0xf3b6ca,0xfbdde6][v%3]);for(let k=0;k<4;k++)C.push(cc.r,cc.g,cc.b);I.push(o,o+1,o+2,o,o+2,o+3)}});
  const g=new THREE.BufferGeometry(),f=(a)=>new THREE.Float32BufferAttribute(a,3);g.setAttribute('position',f(P));g.setAttribute('normal',f(N));g.setAttribute('color',f(C));g.setIndex(I);const m=new THREE.Mesh(g,_pet);par.add(m);return m}
