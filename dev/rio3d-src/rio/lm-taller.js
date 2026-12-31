/* lm-taller.js — taller de faroles (chōchin-ya) de la aldea: fachada con rótulo y faroles colgados, e interior para la ceremonia de hacer un farol.
   Dentro: maestro esculpido, moldes, armazón en espiral, faroles terminados, luz de lámparas horneada en los vértices.
   El interior es un cuarto aparte (ref propio), alejado del pueblo, al que se entra con la visita. El farol de trabajo cambia según el paso:
   armazón de bambú en espiral → papel washi → palabra pintada → vela encendida. Todo lo animado lleva noMerge. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tex,toonGrad} from '../style.js';
import {Cuerpo} from '../cuerpo.js';
import {CylinderGeometry,ConeGeometry} from '../smooth.js';
import {hash} from './util.js';
import {MT,spr} from './core.js';
import {bx,cyl,gl,kanjiTex,grainUV,fundeLM} from './lm-parts.js';
import {BRASA,vapor} from './fuego.js';
import {globo,globoMat} from './farol.js';
import {papel,interior} from './lm-te.js';
import {chochin,torno,tetera,zabuton} from './lm-deco.js';
const TAU2=Math.PI*2;
const COL=[0xd9453a,0xf0c850,0xf6f1e3,0xc2453a,0x3d5f9a,0xe9577a,0xf0933a,0xf6f1e3];
export const PALABRAS=[
 {c:'放',es:'Soltar',en:'Let go',ja:'手放す'},{c:'静',es:'Calma',en:'Calm',ja:'静けさ'},{c:'縁',es:'Vínculo',en:'Bond',ja:'縁'},{c:'謝',es:'Gratitud',en:'Gratitude',ja:'感謝'},{c:'灯',es:'Luz',en:'Light',ja:'灯り'}];
/* fachada: se añade al marco h de una casa ya construida (frente en +z) */
export function tallerFuera(h,{w,d,ht}){
  /* rótulo vertical sobre poste y farol grande de entrada */
  cyl(h,.08,.1,2.6,0x5a3d32,-w/2-1.1,1.3,d/2+1.3,6);bx(h,.62,1.9,.12,0xffffff,-w/2-1.1,2.2,d/2+1.3,{map:kanjiTex('灯屋','#e8d9b0','#8d2a23',96,300)});
  chochin(h,0,ht*.74,d/2+.55,0xd9453a,1.9,true);gl(h,0xffc77a,5.5,0,ht*.74,d/2+.9,.8);
  /* bastidor exterior con faroles de varios tamaños */
  for(const sx of[-1,1])cyl(h,.07,.09,2.9,0x5a3d32,sx*2.4,1.45,d/2+1.7,6);bx(h,4.9,.1,.1,0x5a3d32,0,2.8,d/2+1.7);
  for(let i=0;i<6;i++){const x=-2+i*.8;chochin(h,x,2.25+(i%2)*.18,d/2+1.7,COL[i%COL.length],.95+(i%3)*.12,true)}
  /* bambú apilado contra la pared y papel secando en un tendedero */
  for(let i=0;i<6;i++){const m=cyl(h,.05,.05,3.1,0x8aa65a,w/2+.2+i*.12,1.5,-d/2+.5+i*.1,5);m.rotation.z=.12+i*.01}
  bx(h,.04,.04,3.4,0x5a3d32,-w/2-.3,1.8,0).position.z=0;
  for(let i=0;i<5;i++)bx(h,.03,.6,.5,0xf6f1e3,-w/2-.3,1.45,-1.3+i*.65)}
/* interior: devuelve {ref, wl:{set(paso,progreso,palabra), tab(palabra)}}. x ±4,7 · z ±3,7 · techo 3,45.
   Delante, el zaguán de losas (22 cm más bajo) por donde se camina; detrás, la tarima donde trabaja el maestro.
   La luz va precalculada: horneaLuz() recorre los vértices ya fundidos y les suma lo que llega de cada lámpara; por eso suelo, techo y muros van en malla fina. */
const LUZ=[   /* x,y,z · alcance · fuerza · color */
 [-1.5,2.35,-3.2,1.9,1.05,[1,.74,.44]],[1.1,2.35,-3.2,1.9,1.05,[1,.74,.44]],[-2.4,2.55,-.5,1.7,.95,[1,.72,.42]],[.1,2.6,-.5,1.7,.8,[1,.72,.42]],[2.5,2.55,-.5,1.7,.95,[1,.72,.42]],[0,1.3,3.3,1.7,.6,[1,.90,.74]],
 [-1.22,.85,-.45,.85,1.0,[1,.76,.46]],[2.25,.42,-1.15,.8,1.1,[1,.46,.20]],[4.3,1.9,1.0,2.0,.62,[1,.93,.80]]];
/* manchas de contacto en el suelo: x,z, semiejes, cuánto */
const SOMBRA=[[0,-.3,1.35,.62,.52],[-.3,-1.2,.62,.5,.5],[2.25,-1.15,.42,.42,.55],[-2.35,-1.35,.62,.62,.5],[0,-3.3,2.6,.5,.45],[-4.4,-.6,.55,2.9,.45],[4.4,-1.6,.5,1.6,.45],[3.0,-2.5,.7,.6,.4],[-3.3,1.9,.7,.7,.4]];
function* horneaLuz(ti,L){ti.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(ti.matrixWorld).invert(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),p=new THREE.Vector3(),n=new THREE.Vector3();
  for(const o of L){const g=o.geometry,P=g.attributes.position,Q=g.attributes.normal,C=g.attributes.color;if(!C||!Q)continue;M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);
    for(let i=0;i<P.count;i++){if(i%700===699)yield;p.fromBufferAttribute(P,i).applyMatrix4(M);n.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();let r=.35,v=.32,a=.32;
      for(const [x,y,z,R,k,c] of LUZ){const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz)||.01,e=Math.max(0,(n.x*dx+n.y*dy+n.z*dz)/d*.72+.28),f=k*e/(1+(d/R)*(d/R)*1.25);r+=f*c[0];v+=f*c[1];a+=f*c[2]}
      let s=1;if(p.y<.06&&n.y>.5)for(const [x,z,rx,rz,k] of SOMBRA){const d=Math.hypot((p.x-x)/rx,(p.z-z)/rz);s*=1-k*Math.max(0,1-Math.max(0,d-.45)/.75)}
      /* rincones: donde se juntan muro y techo, o muro y muro */
      const q=Math.min(4.7-Math.abs(p.x),3.7-Math.abs(p.z));s*=.72+.28*Math.min(1,Math.max(0,q)/.55+.25)*Math.min(1,(3.6-p.y)/.7+.35);
      const t=x=>x>1?1+(x-1)*.45:x;C.setXYZ(i,C.getX(i)*t(r*s),C.getY(i)*t(v*s),C.getZ(i)*t(a*s))}C.needsUpdate=true}}
/* tinta sobre papel transparente, para pegarla a la curva del farol */
const TT=new Map();const tinta1=ch=>{if(TT.has(ch))return TT.get(ch);const c=document.createElement('canvas');c.width=128;c.height=160;const x=c.getContext('2d');x.fillStyle='#5a1a14';x.font='bold 104px "Hiragino Mincho ProN","Noto Serif CJK JP","Yu Mincho","MS Mincho",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,64,84);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;TT.set(ch,t);return t};
/* maestro: las mismas piezas talladas del lanchero, con canas y ropa de trabajo; brazos resueltos una vez hacia lo que tiene entre manos */
function* maestro(ti,x,y,z){const G=new THREE.Group();G.position.set(x,y,z);G.scale.setScalar(1.14);G.rotation.y=Math.PI-.12;ti.add(G);
  const JK=0x3d4f66,JD=0x2c3a4e,SK=0xd2a07a,CN=0xb7b2a8;
  /* se viste sobre el mismo esqueleto que los demás (../cuerpo.js), y está vivo: respira, mira su trabajo y no suelta el aro */
  const cu=new Cuerpo(G,{piernas:'loto',pal:{anil:JK,anilD:JD,anilL:0x8fa0b4,venda:0xb3a588,pant:0x35322f,piel:SK,pelo:CN,blanco:0x2f4a78,una:0xe2bfa0}});yield;
  const T=new THREE.Group(),H=cu.cabeza,v3=(...a)=>new THREE.Vector3(...a),RT=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.17,0,0)),ra=v=>v.applyQuaternion(RT).add(v3(0,.1,0)),AE=new THREE.Euler(1.15,.1,0),AC=v3(-.03,.255,-.42);
  /* la izquierda sujeta el aro por su borde; la derecha lleva la navaja como un pincel */
  const an=2.75,bo=v3(Math.cos(an)*.115,Math.sin(an)*.115,0).applyEuler(AE).add(AC),ta=v3(-Math.sin(an),Math.cos(an),0).applyEuler(AE);
  const po={pel:v3(0,.1,0),pq:[-.10,0,0],tor:[-.24,.03,0],cab:[-.34,-.05,.03],br:0,man:[{p:ra(bo),eje:ta.applyQuaternion(RT),c:.72},{p:ra(v3(.115,.30,-.375)),eje:v3(-.55,-.25,-.8).applyQuaternion(RT),c:.74,ind:.95}]};
  for(let i=0;i<7;i++)cu.pose(po,1);yield;T.position.y=.1;T.rotation.x=-.17;G.add(T);cu.g.userData.noMerge=true;
  {const N=cu.torax;const cv=new THREE.CatmullRomCurve3([[-.05,.53,-.01],[0,.455,-.085],[.05,.53,-.01]].map(p=>new THREE.Vector3(...p)));N.add(new THREE.Mesh(new THREE.TubeGeometry(cv,8,.013,5,false),MT(0xe9e2d2)))}
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.013,8,6),MT(0x24212a));e.scale.set(1.3,.32,.5);e.position.set(s*.038,.098,-.0945);H.add(e);const c=new THREE.Mesh(new THREE.CapsuleGeometry(.0042,.026,3,6).rotateZ(Math.PI/2),MT(0xcfcabf));c.position.set(s*.04,.1165,-.0985);c.rotation.set(0,s*.3,-s*.1);H.add(c);}
  yield;
  /* un aro a medio afinar y la navaja */
  const ar=new THREE.Mesh(new THREE.TorusGeometry(.115,.0055,6,34),MT(0xcaa765));ar.position.set(-.03,.255,-.42);ar.rotation.set(1.15,.1,0);T.add(ar);const nv=new THREE.Mesh(new THREE.BoxGeometry(.012,.004,.11),MT(0xb9bcc0));nv.position.set(.07,.285,-.45);nv.rotation.set(.3,.7,0);T.add(nv);
  T.userData.noMerge=true;return{G,T,H,cu,po}}
export function* tallerInterior(g,{side,hwv}){
  const ti=new THREE.Group();ti.position.set(-side*(hwv+70),34,0);g.add(ti);ti.userData.noMerge=true;ti.userData.sinSombra=true;ti.visible=false;
  const DK=0x3a2a20,WD=0x6e4a34,WL=0x9a7350,BB=0xc0a25c,LC=0x2a1814,DB=-.22,ZE=.72,TE=3.45;
  const T=(w,a,d,c,map,dens,x,y,z)=>{const m=bx(ti,w,a,d,c,x,y,z,{map:tex(map)});grainUV(m.geometry,w,a,d,dens,hash(x*3+z,y));return m},V=(w,a,d,x,y,z,c=DK)=>T(w,a,d,c,'wood',1.1,x,y,z);
  /* paño fino para que la luz horneada tenga dónde caer; u: eje a lo ancho, v: a lo alto */
  const pano=(w,a,c,map,ku,kv,nx,ny,pos,rot,f)=>{const q=new THREE.PlaneGeometry(w,a,nx,ny),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*ku,u.getY(i)*a*kv);if(f)f(q);const m=new THREE.Mesh(q,MT(c,{map:tex(map)}));m.rotation.set(...rot);m.position.set(...pos);ti.add(m);return m};
  /* ---- suelo: tarima de tablas anchas y zaguán de losas ---- */
  yield;for(let i=0;i<11;i++){const w=9.4/11,x=-4.7+w*(i+.5);pano(w-.012,ZE+3.7,[0x8d6646,0x84603f,0x96704d,0x7d5a3e][(hash(i,7)*4)|0],'cedro',.55,.28,2,22,[x,.03,(ZE-3.7)/2],[-Math.PI/2,0,0],q=>{const u=q.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,u.getX(j)+i*.37)});if(i%4===3)yield}
  T(9.4,.02,ZE+3.7,0x17100b,'wood',1,0,.012,(ZE-3.7)/2);
  yield;pano(9.4,3.7-ZE,0x9a8468,'stone',.5,.5,40,14,[0,DB,(ZE+3.7)/2],[-Math.PI/2,0,0]);T(9.4,.24,.16,WL,'cedro',.6,0,-.085,ZE);T(9.4,.03,.2,0xa87f58,'cedro',.6,0,.035,ZE);
  /* piedra de descalzarse y sandalias */
  T(1.5,.12,.42,0x9a9892,'hewn',1,-.1,DB+.06,ZE+.42);for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.13,3,10).rotateX(Math.PI/2),MT(0xc2a468,{map:tex('straw')}));p.scale.y=.22;p.position.set(.2+s*.065,DB+.135,ZE+.42);p.rotation.y=s*.06;ti.add(p);for(const q of[-1,1])cyl(ti,.004,.004,.075,0x8a2f28,.2+s*.065+q*.018,DB+.155,ZE+.39,5,{}).rotation.set(1.1,0,q*.6)}
  /* ---- muros: barro alisado, zócalo de tablas, postes y largueros ---- */
  const muro=function*(w,x,z,ry,n){const c=Math.cos(ry),s=Math.sin(ry),a=TE+.25;pano(w,a,0xcfb084,'cal',.5,.5,Math.round(w*4),14,[x,DB+a/2+.02,z],[0,ry,0]);yield;
    for(let i=0;i<n;i++){const u=-w/2+w*(i+.5)/n,m=T(w/n-.008,.92,.03,[0x6b4932,0x74503a,0x63432e][(hash(i,ry*9+3)*3)|0],'cedro',.6,x+u*c+s*.02,.44,z-u*s+c*.02);m.rotation.y=ry}
    {const b=T(w,.93,.012,0x1a110b,'wood',1,x+s*.008,.44,z+c*.008);b.rotation.y=ry;const e=T(w,.24,.06,0x8b8881,'hewn',1,x+s*.03,-.11,z+c*.03);e.rotation.y=ry}
    const m=T(w,.06,.07,DK,'wood',1.1,x+s*.035,.93,z+c*.035);m.rotation.y=ry;const k=T(w,.15,.10,DK,'wood',1.1,x+s*.05,2.92,z+c*.05);k.rotation.y=ry};
  yield* muro(9.4,0,-3.68,0,17);yield* muro(9.4,0,3.68,Math.PI,17);yield* muro(7.4,-4.68,0,Math.PI/2,13);yield* muro(7.4,4.68,0,-Math.PI/2,13);
  yield;for(const x of[-4.6,-2.35,2.35,4.6])for(const z of[-3.6,3.6])V(.19,TE+.25,.19,x,TE/2-.1,z);for(const x of[-4.6,4.6])for(const z of[-1.2,1.25])V(.19,TE+.25,.19,x,TE/2-.1,z);
  /* ---- techo: tablas, vigas gruesas y una maestra curva ---- */
  yield;pano(9.4,7.4,0x5f4430,'plank',.35,.35,26,20,[0,TE,0],[Math.PI/2,0,0]);for(const x of[-3.5,-1.18,1.18,3.5])V(.17,.2,7.3,x,TE-.12,0);
  {const q=new THREE.CylinderGeometry(.13,.15,9.3,10,14).rotateZ(Math.PI/2),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.12*Math.cos(p.getX(i)*.33)-.06+.02*Math.sin(p.getX(i)*2.3));q.computeVertexNormals();const m=new THREE.Mesh(q,MT(0x4a3424,{map:tex('bark')}));m.position.set(0,TE-.36,-1.6);ti.add(m)}
  /* ---- estera de trabajo ---- */
  yield;pano(3.9,2.5,0xc4b57c,'straw',1.5,1.5,26,16,[-.05,.052,-.95],[-Math.PI/2,0,0]);for(const s of[-1,1]){pano(.09,2.5,0x2f4458,'cloth',3,1.5,1,10,[-.05+s*1.93,.055,-.95],[-Math.PI/2,0,0]);pano(3.9,.07,0x2f4458,'cloth',1.5,3,16,1,[-.05,.055,-.95+s*1.23],[-Math.PI/2,0,0])}
  /* ---- mesa baja: tablón vivo con marcas de años ---- */
  const MY=.40;yield;{const q=new THREE.BoxGeometry(2.3,.065,.92,26,1,10),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.abs(z)>.45)p.setZ(i,z+Math.sin(x*3.1+(z>0?1:4))*.022+Math.sin(x*7.7)*.008)}const u=q.attributes.uv,n=q.attributes.normal;for(let i=0;i<u.count;i++)Math.abs(n.getY(i))>.5?u.setXY(i,p.getX(i)*.6,p.getZ(i)*.6+.3):u.setXY(i,(p.getX(i)+p.getZ(i))*.6,p.getY(i)*.6);q.computeVertexNormals();const m=new THREE.Mesh(q,MT(0x8a6040,{map:tex('cedro')}));m.position.set(0,MY-.0325,-.3);ti.add(m);
    for(const s of[-1,1]){V(.07,.29,.66,s*.92,.19,-.3,0x4b3324);V(.09,.05,.78,s*.92,.065,-.3,0x4b3324)}V(1.84,.055,.05,0,.2,-.3,0x4b3324)}
  /* sobre la mesa: papel cortado, engrudo con brocha, tinta y pinceles, varillas, cuchilla, taza y una lamparita */
  yield;{const y=MY;for(let i=0;i<5;i++)T(.30,.004,.22,i%2?0xf0e8d4:0xe9dfc6,'cloth',1.2,-.72+hash(i,1)*.02,y+.003+i*.0045,-.02+hash(i,2)*.02).rotation.y=.12+hash(i,3)*.16-.08;
    torno(ti,[[0,0],[.05,0],[.075,.03],[.08,.075],[.072,.078],[.066,.05],[0,.046]],0x4f5f5a,.98,y,-.55,24);torno(ti,[[0,0],[.066,0]].reverse(),0xf0ead8,.98,y+.052,-.55,18);const br=cyl(ti,.008,.008,.17,0xb08a52,1.04,y+.10,-.53,8,{});br.rotation.z=-.75;const ce=cyl(ti,.02,.014,.045,0x3a2f28,.985,y+.055,-.545,8,{});ce.rotation.z=-.75;
    const sz=bx(ti,.13,.022,.19,0x24252a,-.36,y+.011,-.02,{});sz.rotation.y=-.1;const po=new THREE.Mesh(new THREE.CircleGeometry(.036,16).rotateX(-Math.PI/2),MT(0x0c0c10,{defines:{TOON:'',LACA:''}}));po.position.set(-.363,y+.0235,-.05);ti.add(po);
    T(.14,.018,.03,LC,'wood',1,-.18,y+.009,-.04);for(const [a,l] of[[-.03,.2],[.0,.23],[.035,.18]]){const p=cyl(ti,.0055,.0055,l,0xb9955c,-.18+a,y+.026,.0,7,{});p.rotation.x=Math.PI/2-.06;const c=new THREE.Mesh(new THREE.ConeGeometry(.0085,.035,8),MT(0x1c1a1c));c.rotation.x=-Math.PI/2;c.position.set(-.18+a,y+.030,-l/2-.016);ti.add(c)}
    for(let i=0;i<9;i++){const m=bx(ti,.62,.004,.010,i%3?BB:0xd2ba7c,.86+hash(i,5)*.03,y+.004+(i%3)*.004,-.12+i*.012,{});m.rotation.y=.18+(hash(i,6)-.5)*.12}
    bx(ti,.15,.006,.026,0xaeb3b8,.72,y+.004,.07,{}).rotation.y=.4;T(.1,.018,.024,0x4a3020,'wood',1,.61,y+.009,.12).rotation.y=.4;
    torno(ti,[[0,.004],[.024,0],[.027,.01],[.045,.028],[.05,.07],[.046,.071],[.04,.03],[0,.02]],0x7a8a86,-1.02,y,-.08,20);const te=new THREE.Mesh(new THREE.CircleGeometry(.042,18).rotateX(-Math.PI/2),MT(0x8fa04a));te.position.set(-1.02,y+.055,-.08);ti.add(te);vapor(ti,-1.02,y+.06,-.08,.10,.28,2);
    andon(ti,-1.22,.03,-.45,.95)}
  /* ---- el maestro ---- */
  yield;const mz=yield* maestro(ti,-.3,.11,-1.12);zabuton(ti,-.3,.055,-1.12,0x6a3f38,0,.1);
  /* ---- hibachi con brasas y tetera ---- */
  yield;{const x=2.25,z=-1.15,y=.03;torno(ti,[[0,0],[.2,0],[.27,.06],[.31,.18],[.30,.30],[.315,.33],[.30,.345],[.262,.335],[.258,.27],[0,.27]],0x39505c,x,y,z,30);torno(ti,[[.302,.2],[.312,.19],[.309,.165],[.298,.16]],0x9ab0ac,x,y,z,30);const ce=new THREE.Mesh(new THREE.CircleGeometry(.255,26).rotateX(-Math.PI/2),MT(0xa9a297));ce.position.set(x,y+.275,z);ti.add(ce);
    const gs=[];for(let i=0;i<15;i++){const a=i*2.4,r=.105*Math.sqrt((i+.5)/15);const q=new THREE.IcosahedronGeometry(.022+hash(i,3)*.016,0).scale(1.2,.8,1).rotateY(a).translate(Math.cos(a)*r,.02+hash(i,5)*.012,Math.sin(a)*r);q.deleteAttribute('uv');gs.push(q)}const b=new THREE.Mesh(mergeGeometries(gs),BRASA);b.position.set(x,y+.275,z);b.userData.noMerge=true;ti.add(b);
    for(let i=0;i<3;i++){const a=i*2.094;cyl(ti,.008,.008,.13,0x2a2c31,x+Math.cos(a)*.14,y+.335,z+Math.sin(a)*.14,6,{})}const an=new THREE.Mesh(new THREE.TorusGeometry(.14,.008,6,24).rotateX(Math.PI/2),MT(0x2a2c31));an.position.set(x,y+.40,z);ti.add(an);yield;tetera(ti,x,y+.41,z,.86,2.4);vapor(ti,x-.15,y+.64,z+.16,.2,.5,4)}
  /* ---- farol grande a medio hacer: varillas en espiral, hilos y la mitad ya empapelada ---- */
  yield;{const x=-2.35,z=-1.35,y=.05,R=.46,A=1.12,per=u=>R*(.5+.5*Math.sqrt(Math.max(0,1-Math.pow(2*u-1,2)*.98))),P=[];const n=15;for(let i=0;i<=n*14;i++){const t=i/(n*14),a=t*n*TAU2;P.push(new THREE.Vector3(Math.cos(a)*per(t),.22+t*A,Math.sin(a)*per(t)))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n*22,.0062,4,false),MT(BB));m.position.set(x,y,z);ti.add(m);
    yield;for(let k=0;k<8;k++){const a=k/8*TAU2,q=[];for(let i=0;i<=10;i++){const u=i/10;q.push(new THREE.Vector3(Math.cos(a)*(per(u)-.008),.22+u*A,Math.sin(a)*(per(u)-.008)))}const h=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),14,.0024,3,false),MT(0xe9e2cf));h.position.set(x,y,z);ti.add(h)}
    const L=[];for(let i=0;i<=30;i++){const u=i/30;L.push(new THREE.Vector2((per(u)+.006)*(i%2?1:.985),.22+u*A))}const pa=new THREE.Mesh(new THREE.LatheGeometry(L,18,2.2,3.4),MT(0xf1e8d2,{side:THREE.DoubleSide}));pa.position.set(x,y,z);ti.add(pa);
    for(const [yy,r] of[[.2,.25],[.22+A+.02,.25]]){torno(ti,[[r-.03,-.02],[r,-.02],[r,.025],[r-.03,.025],[r-.03,-.02]],LC,x,y+yy,z,26)}for(let i=0;i<3;i++){const a=i*2.094+.4;const p=V(.045,.2,.045,x+Math.cos(a)*.2,y+.1,z+Math.sin(a)*.2);p.rotation.y=-a}
    /* brocha y cubo de engrudo a su lado */
    torno(ti,[[0,0],[.1,0],[.115,.14],[.105,.14],[.095,.1],[0,.1]],0x9a7a4e,x+.62,y-.02,z+.3,20,{map:tex('wood')});cyl(ti,.117,.114,.014,0x4a3a26,x+.62,y+.04,z+.3,18,{});const e=new THREE.Mesh(new THREE.CircleGeometry(.097,18).rotateX(-Math.PI/2),MT(0xefe8d6));e.position.set(x+.62,y+.085,z+.3);ti.add(e)}
  /* ---- pared del fondo: repisas con faroles terminados; unos encendidos, otros esperando ---- */
  yield;{const z=-3.4;for(const x of[-2.2,-.72,.76,2.2])V(.06,1.75,.34,x,1.88,z,0x4b3324);for(const y of[1.04,1.92,2.74])T(4.5,.045,.38,0x7a563a,'cedro',.6,0,y,z);
    const D=[[-1.82,0,.92,0xf3e6c8,1],[-1.12,0,.8,0xd9453a,0],[-.42,0,.95,0xf0c36a,0],[.35,0,.86,0xf3e6c8,1],[1.08,0,.8,0x5f7fae,0],[1.72,0,.95,0xd9453a,0],[-1.6,1,.78,0xf0a04a,0],[-.98,1,.88,0xf3e6c8,1],[-.2,1,.8,0xe58aa0,0],[.38,1,.86,0xd9453a,1],[1.2,1,.82,0xf3e6c8,0],[1.86,1,.76,0xf0c36a,1]];
    for(const [x,f,e,c,l] of D){yield;const y=[1.065,1.945][f]+.40*e;farolito(ti,x,y,z+.02,c,e,l)}}
  /* noren en la puerta de la trastienda */
  yield;{const x=-3.45,z=-3.62;pano(1.5,2.0,0x120d0a,'wood',.5,.5,2,2,[x,1.02,z],[0,0,0]);for(const s of[-1,1])V(.09,2.15,.12,x+s*.78,1.05,z+.03);V(1.75,.1,.14,x,2.12,z+.04);const b=cyl(ti,.016,.016,1.66,BB,x,2.02,z+.14,8,{});b.rotation.z=Math.PI/2;
    for(const s of[-1,1]){const q=new THREE.PlaneGeometry(.72,1.15,12,8),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++){const v=.5-p.getY(i)/1.15;p.setZ(i,Math.sin(p.getX(i)*17+s)*.028*v+.03*v*v);u.setX(i,(u.getX(i)+(s>0?1:0))/2)}q.computeVertexNormals();const m=new THREE.Mesh(q,MT(0xffffff,{map:kanjiTex('灯','#2c4a70','#efe6d0',256,200),side:THREE.DoubleSide}));m.position.set(x+s*.365,1.44,z+.14);ti.add(m)}}
  /* cañas de bambú apoyadas en el rincón, con sus nudos, y un haz de tiras */
  yield;for(let i=0;i<7;i++){const l=2.5+hash(i,4)*.5,a=.10+hash(i,8)*.05,x=3.05+i*.13,z=-3.3+hash(i,9)*.16,c=new THREE.Group();c.position.set(x,.03,z);c.rotation.set(-a*.6,0,a*.5*(i%2?1:-1));ti.add(c);const r=.03+hash(i,2)*.014,col=[0x9aa85c,0xb3a65a,0x8c9c52][i%3];cyl(c,r*.9,r,l,col,0,l/2,0,9,{});for(let j=1;j<7;j++)cyl(c,r*1.09,r*1.09,.012,0x6f7a3c,0,j*l/7+hash(i,j)*.06,0,9,{})}
  /* ---- izquierda: moldes de madera para los faroles y rollos de papel ---- */
  yield;{const x=-4.42,R=[];for(const y of[1.12,2.02])T(.42,.045,3.9,0x7a563a,'cedro',.6,x,y,-.95);for(const z of[-2.85,-1.55,-.3,.95])V(.36,1.35,.05,x,1.62,z,0x4b3324);
    /* molde: ocho costillas con muescas alrededor de un eje */
    const cost=(()=>{const s=new THREE.Shape();s.moveTo(.03,-.25);for(let i=0;i<=12;i++){const u=i/12,r=.07+.13*Math.sqrt(Math.max(0,1-Math.pow(2*u-1,2)*.96));s.lineTo(r,-.25+u*.5);if(i<12)s.lineTo(r-.012,-.25+(u+.04)*.5)}s.lineTo(.03,.25);return new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false})})();
    for(const [z,e] of[[-2.4,1],[-1.95,.82],[-1.1,1.05],[-.62,.8]]){yield;const c=new THREE.Group();c.position.set(x,1.145+.27*e,z);c.scale.setScalar(e);ti.add(c);for(let i=0;i<7;i++){const m=new THREE.Mesh(cost,MT(0xc09a66,{map:tex('wood')}));m.rotation.y=i/7*TAU2;c.add(m)}cyl(c,.03,.03,.58,0x7a563a,0,0,0,10,{});for(const q of[-1,1])cyl(c,.085,.085,.022,0x8a6240,0,q*.262,0,16,{})}
    yield;for(let i=0;i<9;i++){const f=i<5?0:1,z=[.05,.2,.35,.5,.65,.125,.275,.425,.575][i],m=cyl(ti,.07,.07,.36,[0xf0e8d4,0xe8d9b8,0xd9c3b0,0xf0e8d4][i%4],x+.0,1.215+f*.12,z,16,{});m.rotation.z=Math.PI/2;const o=cyl(ti,.018,.018,.364,0x6a5038,x,1.215+f*.12,z,8,{});o.rotation.z=Math.PI/2}
    for(const [z,c] of[[-2.5,0xf3e6c8],[-2.05,0xd9453a],[-1.05,0xf0c36a],[-.55,0x5f7fae],[.1,0xf3e6c8],[.55,0xe58aa0]]){yield;farolito(ti,x,2.045+.3,z,c,.72,0)}
    /* aros colgados de clavijas */
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const m=new THREE.Mesh(new THREE.TorusGeometry(.13+j*.028,.006,5,26),MT([BB,0xb08a4c,0xd2ba7c][j]));m.rotation.y=Math.PI/2;m.rotation.x=(hash(i,j+3)-.5)*.1;m.position.set(-4.60+j*.012,2.0-.13-j*.028+.06,1.75+i*.42);ti.add(m)}for(let i=0;i<4;i++){const c=cyl(ti,.012,.012,.12,WD,-4.6,2.07,1.75+i*.42,8,{});c.rotation.z=Math.PI/2}}
  /* ---- derecha: ventana de papel a contraluz, mesa de pintar y pliegos secándose ---- */
  yield;papel('bambu',21);yield;{const x=4.6;for(const z of[.42,1.62]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.14,1.36),new THREE.MeshBasicMaterial({map:papel('bambu',21)}));p.position.set(x,1.78,z);p.rotation.y=-Math.PI/2;ti.add(p);for(const q of[-1,1]){V(.05,1.46,.05,x-.02,1.78,z+q*.57,WD);V(.05,.06,1.2,x-.02,1.78+q*.70,z,WD)}for(let i=1;i<5;i++)V(.022,1.36,.013,x-.015,1.78,z-.57+i*.228,WD);for(let i=1;i<6;i++)V(.022,.013,1.14,x-.015,1.1+i*.227,z,WD)}T(.2,.05,2.6,0x7a563a,'cedro',.6,x-.05,1.03,1.02)}
  yield;{const x=4.2;const b=cyl(ti,.02,.02,2.5,BB,x,2.45,-1.75,8,{});b.rotation.x=Math.PI/2;for(const z of[-2.95,-.55])cyl(ti,.006,.006,.55,0xc9b88a,x,2.72,z,5,{});
    for(let i=0;i<4;i++){const q=new THREE.PlaneGeometry(.44,.98,5,7),p=q.attributes.position;for(let j=0;j<p.count;j++){const v=.5-p.getY(j)/.98;p.setZ(j,Math.sin(p.getX(j)*9+i)*.018*v+.05*v*v*(i%2?1:-1))}q.computeVertexNormals();const m=new THREE.Mesh(q,MT([0xf3ecda,0xefe0c0,0xf3ecda,0xe9cfc0][i],{side:THREE.DoubleSide}));m.position.set(x,1.97,-2.62+i*.58);m.rotation.y=-Math.PI/2;ti.add(m);for(const s of[-1,1])T(.018,.06,.012,0xb08a52,'wood',1,x,2.45,-2.62+i*.58+s*.15)}
    /* arcón con cajones bajo los pliegos */
    T(.46,.72,1.9,0x5a3a28,'cedro',.6,4.4,.39,-1.95);T(.5,.035,1.96,WD,'cedro',.6,4.4,.765,-1.95);for(let f=0;f<3;f++)for(let c=0;c<3;c++){T(.014,.2,.6,0x74492f,'cedro',.6,4.166,.17+f*.23,-2.57+c*.62);const t=cyl(ti,.02,.02,.012,0x24262a,4.152,.17+f*.23,-2.57+c*.62,12,{});t.rotation.z=Math.PI/2}
    torno(ti,[[0,0],[.05,0],[.06,.05],[.05,.13],[.055,.14],[.045,.14],[.04,.05],[0,.04]],0x5a4a3a,4.38,.783,-1.3,18);for(let i=0;i<5;i++){const c=cyl(ti,.005,.005,.26,0xb9955c,4.38+(hash(i,1)-.5)*.05,.99,-1.3+(hash(i,2)-.5)*.05,6,{});c.rotation.set((hash(i,3)-.5)*.35,0,(hash(i,4)-.5)*.35)}
    for(let i=0;i<4;i++)torno(ti,[[0,0],[.045,0],[.06,.035],[.054,.036],[.04,.012],[0,.010]],[0xb23a2e,0x2f4a78,0xd9a53a,0x4f7a52][i],4.36,.783,-2.0-i*.2,16)}
  /* ---- arriba: caña con faroles encendidos, y virutas de bambú por el suelo ---- */
  yield;{const b=cyl(ti,.03,.03,7.4,BB,0,2.98,-.5,9,{});b.rotation.z=Math.PI/2;for(let i=0;i<9;i++){const n=cyl(ti,.034,.034,.014,0x7f7038,-3.4+i*.86,2.98,-.5,9,{});n.rotation.z=Math.PI/2}for(const x of[-3.5,-1.18,1.18,3.5])cyl(ti,.008,.008,.4,0xc9b88a,x,3.17,-.5,5,{});
    const H=[[-3.1,.95,0xd9453a],[-2.35,1.15,0xf3e6c8],[-1.55,.9,0xf0a04a],[1.5,.95,0xd9453a],[2.35,1.15,0xf3e6c8],[3.15,.9,0xf0c36a]];for(const [x,e,c] of H){yield;farolito(ti,x,2.93-.62*e,-.5,c,e,2)}}
  yield;for(let i=0;i<34;i++){const a=hash(i,30)*TAU2,r=.75+hash(i,31)*1.1,x=-.3+Math.cos(a)*r*1.5,z=-1.0+Math.sin(a)*r*.85;if(z>.5||z<-2.6)continue;const m=new THREE.Mesh(new THREE.TorusGeometry(.016+hash(i,32)*.02,.0028,3,9,2+hash(i,33)*3),MT(i%3?0xd8c48a:0xbfa765));m.rotation.set(-1.3+hash(i,34)*.5,hash(i,35)*.6,hash(i,36)*6);m.position.set(x,.066,z);ti.add(m)}
  /* ---- entrada, a espaldas del visitante: dos hojas de papel, faroles de mano y ropa de lluvia en sus clavijas ---- */
  yield;papel('arce',22);yield;{const z=3.58;for(const s of[-1,1]){const x=s*.62;const p=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.55),new THREE.MeshBasicMaterial({map:papel('arce',22)}));p.position.set(x,1.12,z);p.rotation.y=Math.PI;ti.add(p);T(1.22,.52,.04,0x6b4932,'cedro',.6,x,.06,z-.01);for(const q of[-1,1])V(.055,2.15,.06,x+q*.60,.86,z-.015,WD);for(const y of[.33,1.9])V(1.22,.06,.06,x,y,z-.015,WD);for(let i=1;i<5;i++)V(.013,1.55,.022,x-.6+i*.24,1.12,z-.012,WD);for(let i=1;i<6;i++)V(1.2,.013,.022,x,.35+i*.258,z-.012,WD)}
    for(const s of[-1,1])V(.13,2.3,.12,s*1.32,.93,z-.02);V(2.8,.14,.14,0,2.02,z-.03);
    /* banco con faroles por entregar */
    T(1.7,.05,.42,0x8a6240,'cedro',.6,-3.0,.24,3.36);for(const q of[-1,1])V(.05,.44,.36,-3.0+q*.7,0,3.36,0x4b3324);for(const [x,e,c] of[[-3.5,.8,0xf3e6c8],[-3.02,.7,0xd9453a],[-2.55,.78,0xf0c36a]]){yield;farolito(ti,x,.265+.31*e,3.36,c,e,0)}
    /* sombrero y capa de paja */
    V(1.6,.09,.04,3.5,1.75,z,WD);for(let i=0;i<4;i++){const c=cyl(ti,.012,.014,.11,WD,2.95+i*.37,1.76,z-.06,8,{});c.rotation.x=Math.PI/2}const so=new THREE.Mesh(new ConeGeometry(.27,.15,26,1,true),MT(0xd8b878,{map:tex('straw'),side:THREE.DoubleSide}));so.position.set(3.0,1.62,z-.09);so.rotation.x=-1.35;ti.add(so);
    {const q=new THREE.CylinderGeometry(.12,.33,.85,18,6,true,Math.PI*.5,Math.PI),p=q.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.55*(1+.1*Math.sin(i*2.7)));q.computeVertexNormals();const m=new THREE.Mesh(q,MT(0xb79a5a,{map:tex('straw'),side:THREE.DoubleSide}));m.position.set(3.72,1.3,z-.01);ti.add(m)}}
  /* escoba y cesto junto a la puerta */
  yield;{const x=-3.3,z=1.9;torno(ti,[[0,0],[.2,0],[.24,.12],[.27,.34],[.285,.36],[.262,.36],[.225,.1],[0,.03]],0xa98a54,x,DB,z,22,{map:tex('straw')});for(let i=0;i<9;i++){const l=.5+hash(i,1)*.35,m=bx(ti,.016,l,.006,i%2?BB:0xd2ba7c,x+(hash(i,2)-.5)*.2,DB+.1+l/2,z+(hash(i,3)-.5)*.2,{});m.rotation.set((hash(i,4)-.5)*.4,hash(i,5)*3,(hash(i,6)-.5)*.4)}}

  /* ---- farol de trabajo sobre la mesa: misma forma en el armazón, el papel y la tinta ---- */
  const wl=new THREE.Group();wl.position.set(.42,MY,-.24);ti.add(wl);const nm=o=>{o.userData.noMerge=true;return o},RW=.2,HW=.5,NW=12,perf=u=>RW*(.55+.45*Math.sqrt(Math.max(0,1-(2*u-1)**2*.98)));
  const rings=[],ringM=MT(BB);for(let i=0;i<NW;i++){const u=(i+.5)/NW,r=nm(new THREE.Mesh(new THREE.TorusGeometry(perf(u)+.002,.0055,5,30).rotateX(Math.PI/2),ringM));r.position.y=.05+u*HW;r.visible=false;wl.add(r);rings.push(r)}
  const pm=globoMat(0xefe4c6),paper=nm(new THREE.Mesh(globo(RW,HW,NW),pm));paper.position.y=.05+HW/2;paper.visible=false;wl.add(paper);
  /* molde a la vista mientras se enrolla */
  const mo=nm(new THREE.Group());{const s=new THREE.Shape();s.moveTo(perf(0)-.05,0);for(let i=0;i<=12;i++)s.lineTo(perf(i/12)-.006,i/12*HW);for(let i=12;i>0;i--)s.lineTo(perf(i/12)-.05,i/12*HW);const q=new THREE.ExtrudeGeometry(s,{depth:.010,bevelEnabled:false}),L=[];for(let i=0;i<8;i++)L.push(q.clone().rotateY(i/8*TAU2));const m=new THREE.Mesh(mergeGeometries(L),MT(0xa98352));m.position.y=.05;nm(m);mo.add(m)}wl.add(mo);
  for(const y of[.03,.05+HW+.015]){const c=nm(new THREE.Mesh(new CylinderGeometry(.118,.122,.04,20),MT(LC,{defines:{TOON:'',LACA:''}})));c.position.y=y;wl.add(c)}
  const kp=[0,Math.PI].map(a=>{const P=[];for(let i=0;i<=10;i++){const u=.2+.6*i/10;P.push(new THREE.Vector2(perf(u)+.004,.05+u*HW))}const m=nm(new THREE.Mesh(new THREE.LatheGeometry(P,8,a-.62,1.24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false})));m.visible=false;wl.add(m);return m});
  const glow=nm(spr(0xffc77a,2.6));glow.position.y=.3;glow.material.opacity=0;glow.material.depthTest=false;wl.add(glow);
  /* tablilla con la palabra elegida, apoyada en la mesa */
  const tb=nm(new THREE.Mesh(new THREE.PlaneGeometry(.26,.33),new THREE.MeshBasicMaterial({color:0xffffff})));tb.position.set(.86,MY+.19,-.32);tb.rotation.set(-.22,-.18,0);tb.visible=false;ti.add(tb);
  const cambia=(m,t)=>{if(m.material.map!==t){m.material.map=t;m.material.needsUpdate=true}};for(const m of kp)m.material.map=tinta1('放');tb.material.map=kanjiTex('放','#ebdcb4','#8d2a23',128,160);
  /* ---- acabado: luz de cuarto, fusión y luz horneada ---- */
  yield;ti.traverse(o=>{const m=o.material;if(m&&m.isMeshToonMaterial)m.defines=Object.assign({},m.defines,{CUARTO:''})});interior(ti,()=>true,'.98');yield* fundeLM(ti);
  /* lo que cuelga del maestro se funde aparte */
  for(const q of[mz.H,mz.cu.torax,mz.T])yield* fundeLM(q);
  yield;const LL=[];ti.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material.isMeshToonMaterial&&!wl.getObjectById(o.id))LL.push(o)});for(const o of LL){yield* horneaLuz(ti,[o]);yield}
  {const Q=mz.cu.congela();for(let i=0;i<Q.length;i++){yield;const q=Q[i];mz.cu.g.add(q);yield* horneaLuz(ti,[q]);mz.cu.g.remove(q);const c=mz.cu.mallas[i].geometry.attributes.color;c.array.set(q.geometry.attributes.color.array);c.needsUpdate=true;q.geometry.dispose()}}
  ti.visible=false;
  const api={ref:ti,
    /* paso: 0 armando el armazón (n = vueltas 0..12), 1 papel, 2 elegir palabra, 3 pintada, 4 vela encendida */
    set(step,n,ch){rings.forEach((r,i)=>{r.visible=step===0&&i<n});mo.visible=step===0;paper.visible=step>=1;pm.color.set(step>=4?0xffdca2:0xd9ccab);
      for(const m of kp){m.visible=step>=3;if(step>=3)cambia(m,tinta1(ch))}
      tb.visible=step===2;if(step===2)cambia(tb,kanjiTex(ch,'#ebdcb4','#8d2a23',128,160));glow.material.opacity=step>=4?.6:0;api.lit=step>=4},
    lit:false,tick(t){if(api.lit)glow.material.opacity=.56+.05*Math.sin(t*2.1)*Math.sin(t*.83);
      const c=(window.UX&&UX.calm&&UX.calm())?.35:1;const o=mz.po;o.br=Math.sin(t*1.1)*c;o.tor[0]=-.24+Math.sin(t*1.1)*.006*c;o.tor[1]=.03+Math.sin(t*.31)*.025*c;o.cab[0]=-.34+Math.sin(t*.43)*.035*c;o.cab[1]=-.05+Math.sin(t*.27)*.09*c;o.cab[2]=.03+Math.sin(t*.36)*.02*c;mz.cu.pose(o,1/60)}};
  api.set(0,0,'放');return api}
/* farol de la tienda. luz: 0 apagado (papel iluminado por el cuarto) · 1 encendido en repisa · 2 encendido y colgado */
function farolito(h,x,y,z,col,e,luz){const m=new THREE.Mesh(globo(.21*e,.56*e,9,.5),luz?globoMat(col):MT(col,{vertexColors:true}));m.position.set(x,y,z);m.rotation.y=x*7;h.add(m);
  for(const q of[-1,1])torno(h,[[0,-.022*e],[.108*e,-.022*e],[.118*e,-.01*e],[.118*e,.014*e],[.104*e,.022*e],[0,.022*e]],0x2a1814,x,y+q*.292*e,z,14);
  if(luz===2)cyl(h,.005,.005,Math.max(.05,.62*e-.31*e),0x2a2018,x,y+.31*e+(.62*e-.31*e)/2,z,5,{});if(luz)gl(h,0xffb870,(luz===2?1.9:1.5)*e,x,y,z,.30)}
/* lámpara de pie de papel */
function andon(h,x,y,z,e){const LC=0x2a1814,b=(w,a,d,X,Y,Z)=>bx(h,w*e,a*e,d*e,LC,x+X*e,y+Y*e,z+Z*e,{});for(const s of[-1,1])for(const t of[-1,1])b(.022,.95,.022,s*.12,.475,t*.12);for(const q of[.05,.48,.66,.84,.94])for(const s of[-1,1]){b(.26,.013,.013,0,q,s*.12);b(.013,.013,.26,s*.12,q,0)}
  const p=new THREE.Mesh(new THREE.BoxGeometry(.225*e,.44*e,.225*e),new THREE.MeshBasicMaterial({map:papel('liso',2),color:0xffdca0}));p.position.set(x,y+.71*e,z);h.add(p);b(.3,.025,.3,0,.0125,0);gl(h,0xffbe70,1.7*e,x,y+.72*e,z,.32)}
