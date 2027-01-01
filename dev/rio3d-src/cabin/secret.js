/* secret.js — estanque secreto de la cabaña: una maqueta circular del Río con sus lugares; se despierta al descifrar todo el cartel */
import {agua} from '../reflejo.js';
import * as THREE from 'three';
import {scene,canvas,cam} from './core.js';
import {A} from '../audio.js';
import {Y0,spr,glowTex} from './util.js';
import {mat} from './mats.js';
import {figuras,orilla,canoa} from './minirio.js';
import {veg} from '../pbr.js';
import {secreto,descubiertos,ceremonias,ofrendas} from '../lightmsg.js';
import {CylinderGeometry} from '../smooth.js';
import {BoxGeometry} from '../smooth.js';
export const SPX=-8.8,SPZ=.3,SPR=5;
let garzas=[],extra=0,stars=[],ring=null,boats=[],surge=0,ang=0,lastT=null,wake=[],waterM=null;
export function buildSecret(){
  if(!secreto())return;
  const found=new Set(descubiertos());
  const G=new THREE.Group();G.position.set(SPX,Y0,SPZ);scene.add(G);
  const M=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o};
  /* cuenca: base de piedra, borde, agua anular, banco de hierba e isla central */
  G.add(M(new CylinderGeometry(4.45,4.3,.34,40),mat('#5d5852'),0,.08,0));
  const bank=new THREE.Mesh(new THREE.RingGeometry(3.25,4.4,40,3),veg(mat('#7fb36a').clone(),'musgo'));bank.rotation.x=-Math.PI/2;bank.position.y=.29;G.add(bank);
  const wc=document.createElement('canvas');wc.width=256;wc.height=32;{const g=wc.getContext('2d');const gr=g.createLinearGradient(0,0,256,0);gr.addColorStop(0,'#bfe3ea');gr.addColorStop(.5,'#9ccbd8');gr.addColorStop(1,'#bfe3ea');g.fillStyle=gr;g.fillRect(0,0,256,32);g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<30;i++)g.fillRect(Math.random()*256,Math.random()*32,10+Math.random()*30,1)}
  const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;
  const water=new THREE.Mesh(new THREE.RingGeometry(1.8,3.3,48,1),new THREE.MeshBasicMaterial({map:wt,transparent:true,opacity:.92}));water.rotation.x=-Math.PI/2;water.position.y=.31;G.add(water);waterM=water;
  {const rf=new THREE.Mesh(water.geometry,agua(0x9ccbd8,0x5f9fb0,{op:.62,onda:.5,red:1.8}));rf.rotation.x=-Math.PI/2;rf.position.y=.313;rf.layers.set(1);G.add(rf);water.layers.enable(1)}   /* película que refleja, sobre el agua pintada */
  G.add(M(new CylinderGeometry(1.75,1.9,.5,32),veg(mat('#7fb36a').clone(),'musgo'),0,.4,0));
  const lit=(g,c,x,y,z,s=1.1,o=.5)=>{const L=spr(glowTex,c,s,o,true);L.position.set(x,y,z);g.add(L)};
  /* los lugares descubiertos, en miniatura (minirio.js). El castillo en la isla, el puente y los lotos sobre el agua, los demás en la orilla mirando al río */
  const T=[];if(found.has(10)){T.push([10,0,.65,0,0,1]);lit(G,0xffd9a0,0,1.35,0,2.6,.28)}
  for(let t=0;t<10;t++){if(!found.has(t))continue;const a=-Math.PI/2+t/10*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=t===9?2.55:t===0?2.58:3.82;
    T.push([t,c*r,t===9?.318:.30,s*r,t===0?-a:t===6?1.15:-a-Math.PI/2,   /* la cascada se gira para que el salto se vea desde la terraza */
      t===0||t===9?1:1.12]);if(t!==9&&t!==0)lit(G,0xffc98a,c*(r-.1),.62,s*(r-.1),1.5,.26)}
  orilla(G);garzas=figuras(G,T).garzas;
  /* canoas con su farol que recorren el anillo de agua */
  ring=new THREE.Group();G.add(ring);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2,b=new THREE.Group();b.position.set(Math.cos(a)*2.45,.345,Math.sin(a)*2.45);b.rotation.y=-a+Math.PI/2;b.scale.setScalar(1.25);ring.add(b);
    canoa(b);const L=spr(glowTex,0xffc27a,.40,.6,true);L.position.set(.2,.16,0);b.add(L)}
  boats.push(ring);
  /* constelación de ofrendas: una estrella sobre el estanque por cada palabra que dejaste en tus vueltas (brillo lento, sin parpadeo) */
  stars=[];ofrendas().slice(0,4).sort((a,b)=>a[0]-b[0]).forEach(([c],i,arr)=>{const q=(i-(arr.length-1)/2)*.55,L=spr(glowTex,0xfff0c4,.95,.8,true);L.position.set(Math.sin(q)*2.2,3.1+Math.cos(q*2)*.35,Math.cos(q)*-.4);L.userData.ph=i*1.7;G.add(L);stars.push(L)});
  /* mojón de piedra con una luz en el camino de entrada */
  const lamp=new THREE.Mesh(new CylinderGeometry(.12,.16,.9,6),mat('#a9a4c6'));lamp.position.set(3.2,.75,-4.3);G.add(lamp);lit(G,0xffc27a,3.2,1.3,-4.3,1.6);
}

/* faroles que enciendes de noche desde la cabaña: se suman a las canoas del anillo (hasta 5), entre las que ya navegan */
function mkFarol(i){
  const a=(i/5+.1)*Math.PI*2,b=new THREE.Group();b.position.set(Math.cos(a)*2.45,.36,Math.sin(a)*2.45);b.rotation.y=-a;ring.add(b);
  const m=(g,c,x,y,z)=>{const o=new THREE.Mesh(g,c);o.position.set(x,y,z);b.add(o);return o};
  m(new BoxGeometry(.26,.05,.09),mat('#8a6a4c'),0,0,0);
  m(new BoxGeometry(.11,.13,.11),new THREE.MeshBasicMaterial({color:0xffe2aa}),0,.1,0);
  const L=spr(glowTex,0xffd48a,.9,0,true);L.position.y=.16;b.add(L);b.userData.fade=0;b.userData.L=L;return b}
export function farolesExtra(n){if(!ring)return;n=Math.min(5,n||0);while(extra<n){const b=mkFarol(extra++);b.userData.fade=1;b.userData.L.material.opacity=.8}}
/* enciende uno nuevo (si el estanque ya despertó); devuelve true si lo hizo */
export function soltarFarol(){if(!ring)return false;if(extra>=5){surge=Math.min(1.4,surge+.6);return true}const b=mkFarol(extra++);b.userData.fade=0;surge=Math.min(1.4,surge+.6);return true}
/* tocar el agua despierta la corriente: las canoas aceleran y la fuerza se va apagando sola */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let dn=null;
function bindTap(){
  canvas.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:performance.now()}});
  canvas.addEventListener('pointerup',e=>{if(!dn||!waterM)return;const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y),dt=performance.now()-dn.t;dn=null;if(mv>8||dt>450)return;
    const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);
    if(ceremonias()<1)return;const h=ray.intersectObject(waterM,false)[0];if(!h)return;
    surge=Math.min(1.4,surge+.8);try{A.chime(0,2)}catch(x){}try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}
    const g=new THREE.Mesh(new THREE.RingGeometry(.08,.14,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));
    g.rotation.x=-Math.PI/2;g.position.copy(waterM.parent.worldToLocal(h.point.clone()));g.position.y=.33;waterM.parent.add(g);wake.push({g,a:0})});
}
let bound=false;
export const secretStep=t=>{if(!ring)return;if(!bound){bound=true;bindTap()}
  const dt=lastT==null?.016:Math.min(.05,Math.max(0,t-lastT));lastT=t;
  surge*=Math.exp(-dt*.38);for(const c of ring.children){const u=c.userData;if(u.L&&u.fade<1){u.fade=Math.min(1,u.fade+dt*.5);u.L.material.opacity=.8*u.fade}}ang+=(.1+surge*.85)*dt;ring.rotation.y=-ang;tickStars(t);for(let i=0;i<5&&i<ring.children.length;i++){const b=ring.children[i];b.rotation.z=Math.sin(t*1.1+i*1.9)*.035;b.position.y=.345+Math.sin(t*.9+i*2.3)*.008}
  garzas.forEach((h,i)=>{for(const c of h.children)if(c.isGroup)c.rotation.x=.10*Math.max(0,Math.sin(t*.35+i*2.6))});
  for(let i=wake.length-1;i>=0;i--){const w=wake[i];w.a+=dt;const k=w.a/1.6;w.g.scale.setScalar(1+k*14);w.g.material.opacity=.7*(1-k);if(k>=1){w.g.parent.remove(w.g);w.g.geometry.dispose();w.g.material.dispose();wake.splice(i,1)}}};

export function tickStars(t){for(const L of stars)L.material.opacity=.55+.3*Math.sin(t*.6+L.userData.ph)}
