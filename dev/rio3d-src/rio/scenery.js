/* Escenario lejano y cercano: piedras del río, macizos kársticos con niebla y botes de pescadores. */
import {roca,ROCM,MUSM} from './rocas.js';
import {olaY} from '../olas.js';
import {sumerge,emerge} from '../sumergido.js';
import {torsoT,cabezaT} from '../persona.js';
import {articula} from './articula.js';
import {conNiebla} from '../niebla.js';
import {ridge,fbm} from '../noise.js';
import {veg} from '../pbr.js';
import {A} from '../audio-rio.js';
import {toonGrad,tex,bake} from '../style.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hash,clamp,vn,sm} from './util.js';
import {P} from './state.js';
import {H,LMS,lmPos,lmType,gardenAt,hw,cx,tanAng,castleNear} from './world.js';
import {scene,glowTex,MT} from './core.js';
import {env} from './env.js';
import {spawnRipple} from './ripples.js';
import {laceTex} from './shore.js';
import {mkFrog,updateFrog} from './frogs.js';
import {SU} from './skyfx.js';
import {_c2,_c} from './weather.js';
import {CylinderGeometry,ConeGeometry,SphereGeometry} from '../smooth.js';
import {BoxGeometry} from '../smooth.js';
/* ====== piedras del río ====== */
export const RCELL=38,rockCells=new Map();
/* seis piedras de río: cuatro cantos rodados y dos peñascos; la línea de agua queda a -.18 radios */
const rockGeos=[0,1,2,3,4,5].map(v=>{const h=new THREE.Group(),m=roca(h,1,[0x8d8b92,0x84878a,0x96908a][v%3],0,0,0,v*7+2,{tipo:v<4?'canto':'penasco',sy:v<4?1.15:1.05,det:3,agua:-.18,ry:0,musgo:.1+.13*(v%4)});return[m.geometry,m.children[0]&&m.children[0].geometry]});
/* espuma de las rocas: cojín de agua río arriba, cerco irregular y una cola de encaje que la corriente se lleva */
const rockFoamU={t:{value:0}};
const foamRing=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{lace:{value:laceTex},t:rockFoamU.t,hor:SU.hor,night:SU.night},
  vertexShader:`varying vec2 vL,vW2;void main(){vL=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW2=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec2 vL,vW2;uniform sampler2D lace;uniform float t;uniform vec3 hor;uniform float night;
  void main(){vec2 q=vL;float dn=max(0.,-q.y);q.y*=q.y<0.?.36:1.15;q.x*=1.+dn*.22;
    float an=atan(vL.y,vL.x),d=length(q)*(1.+.06*sin(an*3.+vW2.x)+.04*sin(an*7.-vW2.y*2.));
    float band=smoothstep(.98,1.12,d)*(1.-smoothstep(1.18,1.75,d));
    float l=texture2D(lace,vW2*.33+vec2(0.,-t*.05)).r*.8+texture2D(lace,vW2*.15+vec2(.4,-t*.03)).r*.4;
    float pulse=.5+.5*sin(t*1.1+vW2.x*.7+an*2.);
    float a=smoothstep(.2,.85,l*band+band*(.2+.14*pulse))*.6+smoothstep(.985,1.03,d)*(1.-smoothstep(1.05,1.16,d))*(.3+.2*pulse);
    a*=1.-smoothstep(2.6,3.,length(vL));if(a<.004)discard;
    gl_FragColor=vec4(mix(hor,vec3(1.),.8)*(1.-night*.5),a);
#include <colorspace_fragment>
  }`});
const rockFoamG=new THREE.PlaneGeometry(6.2,6.2).rotateX(-Math.PI/2);
const _rc=new THREE.Raycaster(),_ro=new THREE.Vector3(),_dn=new THREE.Vector3(0,-1,0);
/* el torii (tipo 1) se cruza por el centro: ni una roca a 34 m antes o 20 después */
const despejado=s=>{const q=Math.round((s-265)/LMS);for(let k=q-1;k<=q+1;k++)if(lmType(k)===1&&s>lmPos(k)-34&&s<lmPos(k)+20)return true;return false};
export function rockAt(c){const r=hash(c,41);if(c<2||r>.34)return null;const s=c*RCELL+hash(c,42)*RCELL;if(despejado(s))return null;const e=(hash(c,43)*2-1)*hw(s)*.4;return{s,x:cx(s)+e,z:-s,r:.9+hash(c,44)*1.1,v:Math.floor(hash(c,45)*6),a:hash(c,46)*6.28}}
function mkRock(o){const g=new THREE.Group();const G=rockGeos[o.v],m=new THREE.Mesh(G[0],ROCM());m.scale.setScalar(o.r);m.rotation.y=o.a;m.position.y=o.r*.18;g.add(m);
  const mo=new THREE.Mesh(G[1]||G[0],MUSM());mo.visible=!!G[1];mo.scale.copy(m.scale);mo.position.copy(m.position);mo.rotation.copy(m.rotation);g.add(mo);
  const fr=new THREE.Mesh(rockFoamG,foamRing);fr.scale.setScalar(o.r);fr.position.y=.05;fr.rotation.y=-tanAng(o.s);fr.userData.fr=1;fr.layers.set(1);fr.renderOrder=1;g.add(fr);
  g.position.set(o.x,0,o.z);g.userData=o;
  /* una rana en unas pocas rocas, posada sobre la superficie real de la piedra */
  if(hash(Math.round(o.s),47)<.3){g.updateMatrixWorld(true);const fa=hash(Math.round(o.s),48)*6.28,fx=Math.cos(fa)*o.r*.22,fz=Math.sin(fa)*o.r*.22;
    _rc.set(_ro.set(o.x+fx,6,o.z+fz),_dn);const h=_rc.intersectObjects([m,mo],false)[0];
    if(h){const f=mkFrog();f.position.set(fx,h.point.y-.012,fz);f.rotation.y=f.userData.ry1=hash(Math.round(o.s),49)*6.28;f.userData.hx=fx;f.userData.hy=f.position.y;f.userData.hz=fz;g.add(f);o.frog=f}}
  return g}
export function updateRocks(dt,ps){
  const c0=Math.floor((ps-25)/RCELL),c1=Math.floor((ps+280)/RCELL);
  for(const [c,g] of rockCells)if((c<c0||c>c1)&&g&&g.parent){scene.remove(g);emerge(g)}
  for(let c=c0;c<=c1;c++){let g=rockCells.get(c);if(g===undefined){const o=rockAt(c);g=o?mkRock(o):null;rockCells.set(c,g)}
    if(!g)continue;if(!g.parent){scene.add(g);sumerge(g,24)}
    const dx=P.px-g.userData.x,dz=P.pz-g.userData.z,need=g.userData.r*1.2+1.5,d=Math.hypot(dx,dz);
    if(d<need&&d>.01&&!(P.libre>0)){P.px+=dx/d*(need-d)*.6;P.pz+=dz/d*(need-d)*.6;P.v*=.9;if(P.t-P.bumpT>1.2){A.bump();P.bumpT=P.t;spawnRipple(g.userData.x+dx/d*-g.userData.r,g.userData.z+dz/d*-g.userData.r)}}
    if(g.userData.frog)updateFrog(g.userData.frog,g.userData,dt)}
  rockFoamU.t.value=P.t;
}

/* ====== peñascos de orilla ======
   Afloramientos de dos a cuatro rocas nacidas del mismo estrato: una mayor y las que se le desprendieron. Seis conjuntos hechos de antemano, girados y
   escalados; lejos de los lugares y con el pie enterrado en la orilla. */
const OC=84,orilla=new Map();const conj=[];
const conjunto=v=>{const h=new THREE.Group(),n=2+v%3;roca(h,2.1,0x8c8f8c,0,.35,0,v*5+60,{sy:.95+hash(v,900)*.6,det:5,musgo:.35+hash(v,901)*.35,ry:0});
  for(let i=1;i<n+1;i++){const a=hash(v,902+i)*6.28,r=.55+hash(v,910+i)*.65;roca(h,r,0x8a8d8a,Math.cos(a)*(1.9+r*.5),r*.1,Math.sin(a)*(1.7+r*.5),v*5+60+i,{musgo:.3+hash(v,920+i)*.4,det:3})}
  h.updateMatrixWorld(true);const J=[[],[]];h.traverse(m=>{if(m.isMesh){const g=m.geometry.clone().applyMatrix4(m.matrixWorld);J[m.material===MUSM()?1:0].push(g)}});return J.map(l=>l.length?mergeGeometries(l):null)};
export function updateOrilla(ps){if(conj.length<6){conj.push(conjunto(conj.length));return}   /* los conjuntos se hacen en los primeros fotogramas, bajo el título */
  const c0=Math.floor((ps-40)/OC),c1=Math.floor((ps+230)/OC);for(const [c,g] of orilla)if((c<c0||c>c1)){if(g)scene.remove(g);orilla.delete(c)}
  for(let c=Math.max(1,c0);c<=c1;c++){if(orilla.has(c))continue;orilla.set(c,null);if(hash(c,930)>.72)continue;const s=c*OC+hash(c,931)*OC*.6,k=Math.round((s-240)/LMS);let mal=castleNear(s)||gardenAt(s)>.2;for(const q of[k-1,k,k+1])if(q>=0&&Math.abs(lmPos(q)-s)<52)mal=true;if(mal)continue;
    const G=conj[Math.floor(hash(c,932)*6)],sd=hash(c,933)>.5?1:-1,x=cx(s)+sd*(hw(s)+1.6+hash(c,934)*2.6),e=.75+hash(c,935)*.65,g=new THREE.Group();g.userData.ori=1;
    const R=new THREE.Mesh(G[0],ROCM());R.receiveShadow=true;g.add(R);if(G[1]){const m=new THREE.Mesh(G[1],MUSM());m.receiveShadow=true;g.add(m)}
    g.position.set(x,H(x,s)-.25*e,-s);g.rotation.y=hash(c,936)*6.28;g.scale.setScalar(e);scene.add(g);orilla.set(c,g);return}}   /* uno por fotograma */

/* ====== macizos kársticos cercanos con niebla ====== */
export const MC=230,massifs=new Map();
const massGeos=[0,1,2,3].map(v=>{const NA=56,NR=34,pos=[],col=[],idx=[];
  for(let r=0;r<=NR;r++){const t=r/NR;for(let a=0;a<NA;a++){const th=a/NA*6.283,CX=Math.cos(th),SX=Math.sin(th),
      /* barrancos verticales (crestas estiradas en altura) y repisas; ruido sobre el círculo: cierra sin costura */
      cr=(ridge(CX*1.9+v*9,SX*1.9+t*.55,4)-.62)*1.5+fbm(CX*2.6+SX*1.7+v*5,t*6.5,3)*.35,n=1+(vn(Math.cos(th)*2.2+v*7,Math.sin(th)*2.2+t*3)-.5)*.5+(vn(Math.cos(th)*7+v,t*9)-.5)*.14+cr*.2;
    const prof=Math.pow(Math.max(0,1-Math.pow(t,2.2)),.62)*(1+.38*(1-t)*(1-t)),ry=t;const lean=(vn(v*3,t*2)-.5)*.5*t;
    pos.push(Math.cos(th)*prof*n+lean,ry,Math.sin(th)*prof*n);
    const g=vn(Math.cos(th)*5+v,t*14),veg=sm(.18,.5,vn(Math.cos(th)*9,t*20+v));const base=.45+.2*t+.12*g+cr*.2;
    col.push(base*(.75+.2*veg),base*(.9+.12*veg),base*(.82+.1*veg))}}
  for(let r=0;r<NR;r++)for(let a=0;a<NA;a++){const a2=(a+1)%NA,i0=r*NA+a,i1=r*NA+a2,i2=(r+1)*NA+a,i3=(r+1)*NA+a2;idx.push(i0,i2,i1,i1,i2,i3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g});
/* sin niebla propia: las manchas van en los vértices, no en natural() */
const massMat=new THREE.MeshLambertMaterial({vertexColors:true,color:0xb9c6c0,fog:false});
export const massMistMat=new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.5,depthWrite:false,fog:false,color:0xffffff});
function mkMassif(c,sd){const hv=hash(c,60+sd),R=44+hv*46,Hh=95+hash(c,61+sd)*120,s=c*MC+hash(c,62+sd)*MC*.9,lat=hw(s)+150+hash(c,63+sd)*170;
  const g=new THREE.Group(),mesh=new THREE.Mesh(massGeos[(c*2+(sd>0?1:0)+4)%4],conNiebla(massMat.clone()));mesh.scale.set(R,Hh,R*(.8+hash(c,64)*.4));mesh.position.y=-30;mesh.rotation.y=hash(c,65)*6;mesh.layers.set(1);g.add(mesh);   /* las montañas no van en el espejo del agua: solo el río y su orilla */
  {const sp=new THREE.Sprite(massMistMat);sp.scale.set(R*4.2,Hh*.85,1);sp.position.set(0,Hh*.27,0);sp.layers.set(1);sp.renderOrder=2;g.add(sp)}   /* una sola bruma por macizo: son enormes y transparentes */
  g.position.set(cx(s)+sd*lat,0,-s);g.userData={s};return g}
/* el castillo ocupa la ladera de su lado: sin macizos kársticos encima */
const massBlocked=(c,sd)=>{const s=c*MC+hash(c,62+sd)*MC*.9,I=castleNear(s);return !!I&&sd===I.side&&Math.abs(s-I.s0)<210};
export function updateMassifs(ps){const c0=Math.floor((ps-260)/MC),c1=Math.floor((ps+720)/MC);
  for(let c=c0;c<=c1;c++)for(const sd of[-1,1]){const key=c*2+(sd>0?1:0);let rec=massifs.get(key);if(rec===undefined){rec=hash(c,70+sd)>.18&&!massBlocked(c,sd)?mkMassif(c,sd):null;massifs.set(key,rec);if(rec)rec.userData.c=c}
    if(rec){rec.userData.c=c;if(!rec.parent)scene.add(rec);
      const d=(rec.userData.d=Math.hypot(rec.position.x-P.px,rec.position.z-P.pz)),k=clamp(sm(60,520,d)*.88+.08),mt=rec.children[0].material;rec.children[1].visible=d<460;
      mt.color.set(0x5d8c82).lerp(_c2.set(0x2f4a52),env.night*.7).lerp(_c.copy(env.hor).lerp(scene.fog.color,.5),k)}}
  for(const [k,g] of massifs)if(g&&g.userData.c!==undefined&&(g.userData.c<c0||g.userData.c>c1)&&g.parent)scene.remove(g);
}

/* ====== botes de pescadores ======
   Sampán de 5,2 m hecho por secciones (proa y popa levantadas), con piso, bancos, cesta, red y farol de proa que se enciende de noche.
   Dos oficios: el pescador de caña, sentado, que de vez en cuando da un tirón al sedal; y el que boga de pie con el ro (remo largo de popa).
   Cuerpo torneado con kasa y mino de paja, a la misma escala que el lanchero; los brazos siguen de verdad la caña o el remo. */
export const farBoats=[],FBM=new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true,side:THREE.DoubleSide});
const _fa=new THREE.Vector3(),_fb=new THREE.Vector3(),_fq=new THREE.Quaternion(),_fy=new THREE.Vector3(0,1,0),_fe=new THREE.Euler(0,0,0,'YXZ');
const hullGeos=(()=>{const N=12,pos=[],uv=[],idx=[],fp=[],fuv=[],fi=[];
  for(let i=0;i<=N;i++){const u=i/N,z=2.3-5.2*u,e=2*u-1,e4=e*e*e*e,b=.66*Math.pow(Math.sin(Math.PI*(.06+.88*u)),.75),k=-.14+.42*e4*(u>.5?1.25:.8),hh=.3+.5*e4*(u>.5?1.3:.75);
    [[-b,hh],[-b*.72,k+.1],[0,k],[b*.72,k+.1],[b,hh]].forEach(([x,y],j)=>{pos.push(x,y,z);uv.push(z*.45,j*.25)});
    const fy=Math.max(.15,k+.14),fw=b*.86;fp.push(-fw,fy,z,fw,fy,z);fuv.push(z*.6,0,z*.6,fw*1.2)}
  for(let i=0;i<N;i++){for(let j=0;j<4;j++){const a=i*5+j;idx.push(a,a+5,a+1,a+1,a+5,a+6)}const a=i*2;fi.push(a,a+1,a+2,a+1,a+3,a+2)}
  [0,N*5].forEach(o=>idx.push(o,o+1,o+2,o,o+2,o+3,o,o+3,o+4));
  const mk=(p,u,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const col=(g,hex)=>{const c=new THREE.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.toNonIndexed()};
  return mergeGeometries([col(mk(pos,uv,idx),0x6a5140),col(mk(fp,fuv,fi),0xc4a376)])})();   // casco y piso en una sola malla (color por vértice sobre la textura de tablas)
const HULLM=MT(0xffffff,{map:tex('cedro'),side:THREE.DoubleSide,vertexColors:true});
const FCLOTH=[0x3f6475,0x7a5a46,0x5c7052];
function mkFarBoat(i){const g=new THREE.Group(),row=i%2===1,cl=FCLOTH[i%3],M=c=>MT(c);
  const add=(par,geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);par.add(m);return m};
  const sg=(par,c,a,b,r0,r1,n)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=new THREE.Mesh(new CylinderGeometry(r1,r0,A.distanceTo(B),n||6,1),M(c));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_fy,B.sub(A).normalize());par.add(m);return m};
  g.add(new THREE.Mesh(hullGeos,HULLM));
  // enseres (una sola malla): bancos, regala, cesta, red amontonada y poste del farol
  const pr=new THREE.Group();g.add(pr);
  add(pr,new BoxGeometry(1.2,.05,.24),0x8a6a4c,0,.3,.55);add(pr,new BoxGeometry(1.1,.05,.22),0x8a6a4c,0,.31,-1.1);
  add(pr,new CylinderGeometry(.2,.16,.26,9),0xd3b06c,-.2,.3,-.45);add(pr,new THREE.TorusGeometry(.2,.02,4,10).rotateX(Math.PI/2),0xa8843e,-.2,.43,-.45);
  {const n=add(pr,new SphereGeometry(.32,8,6),0x4d6a66,.22,.2,-1.75);n.scale.set(1,.45,1.25)}
  sg(pr,0x4b3a2e,[0,.5,-2.55],[0,1.45,-2.7],.025,.02,5);add(pr,new BoxGeometry(.2,.03,.2),0x3a2c24,0,1.44,-2.7);add(pr,new BoxGeometry(.2,.03,.2),0x3a2c24,0,1.16,-2.7);
  // pescador
  const f=new THREE.Group(),ub=new THREE.Group();g.add(f);f.add(ub);
  if(row){f.position.set(0,.2,1.55);[-1,1].forEach(sd=>{sg(pr,0x2f3a4c,[sd*.1,.2,1.55+sd*.08],[sd*.09,1.0,1.55],.06,.09);add(pr,new BoxGeometry(.1,.05,.22),0xe2dac6,sd*.1,.2,1.5+sd*.08)});sg(pr,0x4b3a2e,[0,.3,2.2],[0,.62,2.2],.03,.025,5);ub.position.y=.8}
  else{f.position.set(-.05,.33,.55);f.rotation.y=-Math.PI/2;const lap=add(pr,new SphereGeometry(.3,9,6),0x2f3a4c,-.02,.4,.55);lap.scale.set(1.15,.42,1.25);ub.position.y=.08}
  add(pr,new BoxGeometry(.16,.25,.16),0xf1e2bf,0,1.3,-2.7);
  bake(pr,{vc:true,mat:FBM});
  torsoT(ub,cl,0x9aa6b4);
  if(i!==1){const mi=add(ub,new CylinderGeometry(.13,.3,.4,10,1,true),0xcfae66,0,.34,.02);mi.scale.z=.82}       // mino: capa de paja
  {const hd=new THREE.Group();hd.position.y=.6;ub.add(hd);cabezaT(hd);[-1,1].forEach(sd=>add(ub,new SphereGeometry(.012,5,4),0x24212a,sd*.038,.7,-.094))}
  if(row){add(ub,new ConeGeometry(.3,.26,12,1,true),0x8a7a5a,0,.87,0);add(ub,new THREE.TorusGeometry(.3,.01,4,14).rotateX(Math.PI/2),0x6a5a3e,0,.74,0)}           // amigasa: sombrero hondo de junco
  else{add(ub,new ConeGeometry(.38,.19,14,1,true),0xe4c27e,0,.865,0);add(ub,new THREE.TorusGeometry(.378,.011,4,16).rotateX(Math.PI/2),0xb48a4a,0,.77,0)}
  bake(ub,{vc:true,mat:FBM});
  const arms=[-1,1].map(sd=>{const m=new THREE.Mesh(new CylinderGeometry(.04,.055,1,6).translate(0,.5,0),M(cl));ub.add(m);return{m,s:new THREE.Vector3(sd*.19,.44,0)}});
  // herramienta: remo largo de popa o caña con sedal y boya
  const tool=new THREE.Group();g.add(tool);let line=null,flt=null;
  if(row){tool.position.set(0,.62,2.2);tool.rotation.order='YXZ';sg(tool,0x9a7a52,[0,0,-1.05],[0,0,1.2],.022,.026,6);
    {const bl=add(tool,new BoxGeometry(.13,.025,1.1),0xb08a5c,0,0,1.7)}[0,.24].forEach(z=>add(tool,new SphereGeometry(.045,6,5),0xdcae88,0,.01,-1+z));
}
  else{tool.position.set(.3,.86,.55);sg(tool,0xb39a58,[0,-.25,0],[0,3.1,0],.02,.007,5);[0,.26].forEach(y=>add(tool,new SphereGeometry(.045,6,5),0xdcae88,0,y,0));
    line=new THREE.Mesh(new CylinderGeometry(.004,.004,1,3).translate(0,.5,0),new THREE.MeshBasicMaterial({color:0xf2efe6}));g.add(line);
    flt=new THREE.Group();g.add(flt);add(flt,new SphereGeometry(.05,7,5),0xd8523c,0,.02,0);add(flt,new CylinderGeometry(.008,.008,.14,4),0xf2efe6,0,.1,0);bake(flt,{vc:true,mat:FBM})}
  bake(tool,{vc:true,mat:FBM});
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffc77a,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));glow.scale.set(2.6,2.6,1);glow.position.set(0,1.3,-2.7);g.add(glow);
  articula(g,{une:true,radio:6,celda:.045,lejos:34});g.userData={ph:Math.random()*6,row,f,ub,arms,tool,line,flt,glow,tug:6+Math.random()*8,tk:0};scene.add(g);return g}
/* brazo como cilindro unidad que se estira del hombro a la mano (en coordenadas del torso) */
function aimArm(a,ub,f,T){_fb.copy(T).sub(f.position).applyQuaternion(_fq.copy(f.quaternion).invert()).sub(ub.position).applyQuaternion(_fq.copy(ub.quaternion).invert()).sub(a.s);
  const L=Math.min(.62,_fb.length());a.m.position.copy(a.s);a.m.scale.y=L;a.m.quaternion.setFromUnitVectors(_fy,_fb.normalize())}
function animFarBoat(b,dt){const u=b.userData,t=P.t+u.ph*3,br=Math.sin(t*1.2),ub=u.ub;
  ub.scale.set(1+br*.012,1+br*.006,1+br*.02);
  if(u.row){/* bogar: el remo barre de lado a lado girando la pala; el cuerpo entero acompaña con el peso */
    const w=t*1.45,sw=Math.sin(w),tool=u.tool;tool.rotation.set(.5+Math.cos(w*2)*.03,sw*.3,Math.cos(w)*.5);
    _fa.set(0,0,-1).applyEuler(tool.rotation).add(tool.position);const hx=_fa.x;
    u.f.position.x=hx*.22;ub.rotation.set(-.1-Math.abs(sw)*.03,-hx*.9,-hx*.25);
    aimArm(u.arms[0],ub,u.f,_fa);_fa.set(0,0,-.76).applyEuler(tool.rotation).add(tool.position);aimArm(u.arms[1],ub,u.f,_fa);
    b.rotation.z+=sw*.012}
  else{/* caña: espera quieto, respira, mira la boya; cada tanto da un tirón, el cuerpo se echa atrás y la boya se hunde */
    u.tug-=dt;if(u.tug<=0){u.tug=9+Math.random()*10;u.tk=1.5;try{b.updateMatrixWorld();_fa.copy(u.flt.position);b.localToWorld(_fa);spawnRipple(_fa.x,_fa.z)}catch(e){}}
    let k=0;if(u.tk>0){u.tk-=dt;const q=clamp(1-u.tk/1.5);k=Math.sin(Math.PI*Math.pow(q,.6))}
    const el=1.02-k*.4+Math.sin(t*.5)*.025,tool=u.tool;tool.rotation.set(Math.sin(t*.33)*.05,0,-el);
    ub.rotation.set(.06+k*.16,Math.sin(t*.21)*.12,0);
    _fa.set(0,3.1,0).applyEuler(tool.rotation).add(tool.position);const tx=_fa.x,ty=_fa.y,tz=_fa.z;
    u.flt.position.set(tx+.25-k*.5,Math.sin(t*1.7)*.012-(u.tk>1.2?.06:0)+k*.05,tz+Math.sin(t*.4)*.12);
    _fb.copy(u.flt.position).sub(_fa);u.line.position.copy(_fa);u.line.scale.y=_fb.length();u.line.quaternion.setFromUnitVectors(_fy,_fb.normalize());
    _fa.set(0,0,0).applyEuler(tool.rotation).add(tool.position);aimArm(u.arms[1],ub,u.f,_fa);_fa.set(0,.26,0).applyEuler(tool.rotation).add(tool.position);aimArm(u.arms[0],ub,u.f,_fa)}
  const n=clamp((env.night-.25)*2.2);u.glow.material.opacity=n*.85;u.glow.visible=n>.01}
for(let i=0;i<3;i++)farBoats.push(mkFarBoat(i));
function placeFarBoat(b,ps){const s=ps+90+Math.random()*160,e=(Math.random()*2-1)*(hw(s)-9);b.position.set(cx(s)+e,0,-s);b.userData.hd=tanAng(s)+Math.PI+(Math.random()-.5)*.8;b.userData.s=s}
farBoats.forEach(b=>placeFarBoat(b,40+Math.random()*100));
export function updateFarBoats(dt,ps){for(const b of farBoats){const u=b.userData;if(b.position.z>P.pz+30||-b.position.z>ps+300){placeFarBoat(b,ps);continue}
  b.visible=Math.abs(b.position.z-P.pz)<scene.fog.far+6;const sp=u.row?.42:.12;b.position.x+=Math.sin(u.hd+Math.PI)*sp*dt;b.position.z-=Math.cos(u.hd+Math.PI)*sp*dt;b.position.y=Math.sin(P.t*.8+u.ph)*.02+olaY(b.position.x,b.position.z);b.rotation.set(Math.sin(P.t*.6+u.ph)*.02,-u.hd+Math.PI,Math.sin(P.t*.7+u.ph)*.02+Math.sin(P.t*.31+u.ph)*.012);
  /* ceden el paso: si la canoa se acerca, bogan hacia el lado contrario (sin salirse del cauce); si aun así se tocan, se aparta el bote, nunca la canoa */
  {const dxp=b.position.x-P.px,dzp=b.position.z-P.pz,d=Math.hypot(dxp,dzp);let want=0;
    if(d<16){const sb=-b.position.z,eb=b.position.x-cx(sb),ep=P.px-cx(-P.pz),lim=hw(sb)-3.5;let dir=eb>=ep?1:-1;if(dir*eb>lim)dir=Math.abs(eb-ep)<4?-dir:0;want=dir*2.1*clamp(1-(d-4)/12)*clamp(1-(Math.abs(eb-ep)-1)/5);
      if(d<3.4&&d>.01){const p=(3.4-d)*Math.min(1,dt*6);b.position.x+=dxp/d*p;b.position.z+=dzp/d*p}}
    u.dg=(u.dg||0)+(want-(u.dg||0))*Math.min(1,dt*1.6);if(Math.abs(u.dg)>.01){const ta=tanAng(-b.position.z);b.position.x+=Math.cos(ta)*u.dg*dt;b.position.z+=Math.sin(ta)*u.dg*dt}}
  animFarBoat(b,dt)}}
