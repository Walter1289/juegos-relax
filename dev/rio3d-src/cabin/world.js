/* world.js — entorno: montañas, bosque, niebla y el valle del río. El acantilado está en risco.js; las formas son las mismas de Río 3D */
import * as THREE from 'three';
import {scene} from './core.js';
import {clamp,rng,spr,glowTex,puffTex} from './util.js';
import {toonGrad,windTick} from '../style.js';
import {FU,DITHER} from '../fogfx.js';
import {RT} from './core.js';
import {regTint} from './tod.js';
import {regMat} from './estacion.js';
import {makeWater} from './water.js';
import {env} from '../daycycle.js';
import {natural} from '../noise.js';
import {conNiebla,PIE} from '../niebla.js';
import {massGeos,massMat} from '../rio/macizos.js';
import {bx,hipRoof,fundeLM} from '../rio/lm-parts.js';
import {planta} from './bosque.js';
import {buildRisco,siembra,estacionObras} from './risco.js';
const mists=[],clouds=[],banks=[];
import {RIV,RY,ground,nearPath,buildTerrain,buildPath,canoa} from './terrain.js';
/* macizos kársticos del Río: misma forma y mismo color por distancia (rio/scenery.js) */
const macizos=[];
function buildMacizos(){const bru=new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.42,depthWrite:false,fog:false,color:0xffffff});
  /* x, z, radio, alto, forma */
  [[-120,-300,34,96,0],[-52,-350,30,128,1],[4,-330,26,104,2],[44,-400,36,172,3],[92,-345,25,92,0],[128,-410,38,150,1],[176,-330,30,112,2],[226,-300,36,138,3],[262,-215,34,92,0],[300,-120,38,88,1],[-190,-290,46,130,2],[-10,-460,48,190,3],[210,-430,50,176,2]].forEach(([x,z,r,h,v],i)=>{const g=new THREE.Group(),m=new THREE.Mesh(massGeos[v],conNiebla(massMat.clone()));m.scale.set(r,h,r*(.8+(i*7%5)*.09));m.position.y=-34;m.rotation.y=i*1.9;m.layers.set(1);g.add(m);
    const s=new THREE.Sprite(bru);s.scale.set(r*4.2,h*.8,1);s.position.set(0,h*.22,0);s.layers.set(1);s.renderOrder=2;g.add(s);g.position.set(x,-6,z);scene.add(g);macizos.push({m:m.material,k:Math.min(1,Math.max(0,(Math.hypot(x,z)-60)/420))*.62+.32})});PIE.value=1}
const _m1=new THREE.Color(),_m2=new THREE.Color();
const macizosStep=()=>{for(const q of macizos)q.m.color.set(0x5d8c82).lerp(_m2.set(0x2f4a52),env.night*.7).lerp(_m1.copy(env.hor).lerp(scene.fog.color,.5),q.k)};
const SUN=new THREE.Vector3(140,100,-420);
function buildFarland(){
  buildMacizos();
  const floor=new THREE.Mesh(new THREE.CircleGeometry(260,32).rotateX(-Math.PI/2));floor.position.y=-14.05;scene.add(floor);floor.material=natural(new THREE.MeshToonMaterial({color:'#8fc79b',gradientMap:toonGrad}),{amp:.42,bump:.75});regMat(floor.material,'ground');
  /* bosque: las especies del Río en manchas, más cerrado en la montaña de la izquierda y abierto hacia el valle */
  {const r=rng(77),n={};const cabe=(e,m)=>(n[e]=(n[e]||0)+1)<=m,W=[];
   for(let i=0;i<5200;i++){let x,z;if(i%3===0){x=-110+r()*95;z=-62+r()*95}else{const ang=r()*6.283,d=16+Math.sqrt(r())*150;x=Math.cos(ang)*d+2;z=Math.sin(ang)*d-12}
     if(x>-17.5&&x<17&&z>-10&&z<9)continue;if(Math.abs(x-RIV(z))<(10+Math.max(0,-z)*.16+6))continue;if(x>14&&x<50&&nearPath(x,z,4.2))continue;if(x>-40&&x<-14&&z>6&&z<40&&r()<.9)continue;
     if(z>26&&x<16)continue;   /* detrás de la cámara */
     let cerca=false;const mn=2.1+Math.hypot(x,z)*.022;for(let q=W.length-1;q>=0;q--)if(Math.abs(W[q][0]-x)<mn&&Math.abs(W[q][1]-z)<mn){cerca=true;break}if(cerca)continue;W.push([x,z]);
     const g=ground(x,z),y=g+(g<-13.9?Math.max(0,-z-30)*.05:0)-.12,man=.5+.5*Math.sin(x*.05+Math.sin(z*.04)*2),k=r()*.75+man*.25,sc=.85+r()*.75,t=r(),ry=r()*6.28;
     if(k<.42){if(cabe('p',620))planta('pino',x,y,z,sc,sc*(.95+r()*.9),ry,t)}
     else if(k<.6){if(cabe('u',260))planta('parasol',x,y,z,sc*1.15,sc*1.15,ry,t)}
     else if(k<.84){if(cabe('c',330))planta('copa',x,y,z,sc*.95,sc*(.95+r()*.4),ry,t)}
     else if(k<.93&&cabe('b',26)){const m=5+(r()*5|0);for(let q=0;q<m;q++){const a=x+(r()-.5)*5,b=z+(r()-.5)*5,h=8+r()*6,la=(r()-.5)*.16,v=r();planta('cana',a,y,b,1,h,v*6,v,{ladeo:la});planta('hoja',a-Math.sin(la)*h,y+Math.cos(la)*h,b,1.5+r(),1.5,v*9,r())}}
     else if(cabe('m',240))planta('mata',x,y+.05,z,1.1+r()*.9,1+r()*.6,ry,t,{pal:r()<.4?'flor':undefined})}}
  for(let i=0;i<7;i++){const s=spr(puffTex,0xf3cfd2,60+i*8,.26);s.position.set(-70+i*30,-9+i*1.6,-10-i*6);s.scale.set(70+i*8,18,1);regTint(s.material);scene.add(s);mists.push(s)}
  // bancos de bruma en el valle: capas a distintas profundidades que se desplazan en sentidos opuestos
  {const r=rng(31);for(let i=0;i<14;i++){const d=i%2?1:-1,z=-18-r()*85,y=-12+r()*9,w=70+r()*70,s=spr(puffTex,i%3?0xf0c8d0:0xf8dcd0,60,.1+r()*.12);
    s.position.set(-140+r()*280,y,z);s.scale.set(w,10+r()*12,1);s.userData.v=d*(.3+r()*.5);s.userData.ph=r()*6;s.userData.o=s.material.opacity;regTint(s.material);scene.add(s);banks.push(s)}}
}

/* ---- el valle del Río (el mismo río del otro juego): cinta de agua que serpentea bajo el acantilado, con sakuras, un castillo lejano y canoas con farolillo ---- */
const boats=[];
function buildValley(){
  // agua: cinta con degradado transversal (orillas verdosas oscuras, centro reflejando el cielo dorado)
  {const N=90,pos=[],col=[],idx=[],uv=[],c=new THREE.Color(),cE=new THREE.Color('#5d8f8c'),cM=new THREE.Color('#ffd3a0'),cC=new THREE.Color('#d8949e');
   for(let i=0;i<=N;i++){const z=34-i*(270/N),w=8+i*.16,x=RIV(z);
     for(let k=0;k<5;k++){const u=k/4,xx=x+(u-.5)*2*w;pos.push(xx,RY,z);const m=1-Math.abs(u-.5)*2;c.copy(cE).lerp(cC,Math.min(1,m*1.4)).lerp(cM,Math.max(0,m-.45)*(i<40?.7:.5));col.push(c.r,c.g,c.b);uv.push(u,i*.35)}}
   for(let i=0;i<N;i++)for(let k=0;k<4;k++){const a=i*5+k;idx.push(a,a+5,a+1,a+1,a+5,a+6)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
   {const w=makeWater(g);w.renderOrder=-2;scene.add(w)}}
  /* cerezos de las orillas y juncos en el borde del agua */
  {const r=rng(52);let n=0;for(let i=0;i<500&&n<64;i++){const z=30-r()*200,side=r()<.5?-1:1,off=11+r()*26,x=RIV(z)+side*(off+Math.max(0,-z)*.12);if(x>-22&&x<26&&z>-14&&z<16)continue;const sc=.95+r()*.75;planta('cerezo'+(n%2),x,Math.max(RY-.3,ground(x,z)-.1),z,sc,sc,r()*6.28,r());n++}
   for(let i=0;i<150;i++){const z=32-r()*120,side=r()<.5?-1:1,x=RIV(z)+side*(8+Math.max(0,34-z)*.053-.6+r()*1.6);if(nearPath(x,z,3))continue;const s=.8+r()*.8;planta('junco',x,RY-.35,z,s,s*(.8+r()*.6),r()*6,r())}}
  /* el castillo del final del río, a lo lejos: base de sillería y cuatro cuerpos con tejados a cuatro aguas */
  {const g=new THREE.Group();bx(g,26,9,20,0x9a968e,0,4.5,0);bx(g,22,3,17,0xa8a49b,0,10,0);let y=11.5,w=17;for(let i=0;i<4;i++){bx(g,w,4.2,w*.78,0xf2ece0,0,y+2.1,0);bx(g,w+.3,.5,w*.78+.3,0x5a4a44,0,y+.5,0);hipRoof(g,w+5,w*.78+5,2.7,y+3.9,0x59617a,{});y+=5.4;w-=3.6}
   g.position.set(92,-14,-150);g.rotation.y=-.45;g.scale.setScalar(1.05);const f=fundeLM(g);while(!f.next().done);scene.add(g)}
  // canoas con farolillo que bajan despacio por el río
  for(let i=0;i<4;i++){const g=new THREE.Group();canoa(g);const lan=spr(glowTex,0xffb870,3.2,.9,true);lan.position.set(0,1,-1.2);g.add(lan);
    g.userData={u:.1+i*.22,sp:.0035+i*.0006};scene.add(g);boats.push(g)}
}
export function buildWorld(){buildFarland();buildTerrain();buildPath();buildValley();buildRisco();siembra()}
// niebla y nubes a la deriva
const MOON=SUN.clone().normalize();
export function worldStep(dt){
  windTick(dt,(window.UX&&UX.calm&&UX.calm())?.35:1);
  {const T=RT.T;
   banks.forEach(b=>{b.position.x+=dt*b.userData.v;if(b.position.x>160)b.position.x=-160;if(b.position.x<-160)b.position.x=160;b.material.opacity=b.userData.o*(.8+.2*Math.sin(T*.12+b.userData.ph))})}
  boats.forEach(b=>{const u=b.userData;u.u+=u.sp*dt;if(u.u>1)u.u-=1;const z=30-u.u*240,x=RIV(z)+Math.sin(RT.T*.3+u.u*20)*1.2;b.position.set(x,RY+.1+Math.sin(RT.T*.9+u.u*9)*.04,z);const z2=z-1,x2=RIV(z2);b.rotation.y=Math.atan2(-(x2-x),-(z2-z))+Math.PI;b.scale.setScalar(1+u.u*.0)});
  estacionObras();macizosStep();
  mists.forEach((m,i)=>{m.position.x+=dt*(.5+i*.08);if(m.position.x>110)m.position.x=-110});clouds.forEach((c,i)=>{c.position.x+=dt*(.4+i*.05);if(c.position.x>260)c.position.x=-260});
}
