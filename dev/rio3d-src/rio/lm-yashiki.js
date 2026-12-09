/* lm-yashiki.js — exterior de la casa del samurái: jardín de musgo entre cerezos y arces rojos, camino de losas con cuerda y estacas,
   alfombra de hojas y farolillos bajos (referencia: templo Kyorinbo en otoño). Todo en el marco local de la casa: x a lo largo del río, z hacia el agua. */
import * as THREE from 'three';
import {tex,toonGrad,lumpy,trunkGeo} from '../style.js';
import {MT} from './core.js';
import {hash} from './util.js';
import {bx,cyl,gl,rockGeo} from './lm-parts.js';

/* hoja de arce: estrella de cinco puntas, plana (una sola geometría y un solo material para todas) */
const LEAFG=(()=>{const sh=new THREE.Shape(),n=5;for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2,r=i%2?.075:.17;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  sh.closePath();return new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2)})();
const LEAFM=new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,side:THREE.DoubleSide});
const LEAF=[0xb3262b,0xc8402f,0xd9613a,0xe08a35,0xa83d2a,0xc7352b,0xd95a3a],PETAL=[0xf4c4d2,0xf8d6df];
const MOSS=[0x6aa84a,0x7fbf58,0x5d9a42,0x8ccb62,0x74b050,0x66a046];

/* posición local (x a lo largo del río, z hacia el agua) del cerezo i, y si cae en el claro que se abre para caminar */
export const cherryLocal=(k,i,side,hwv)=>{const cx=side*(hwv+4.5+hash(k,i)*15),cz=(i-6.5)*4.1+hash(k,i+20)*2.4,lx=side*(hwv+30);return[side*cz,side*(lx-cx)]};
export const gladeCut=(k,i,side,hwv)=>{const [x,z]=cherryLocal(k,i,side,hwv);return Math.abs(x)<8&&z>5};

export function jardinYashiki(h,gh,k,side,lx,hwv){
  const holes=[];
  const xp=z=>z<9?0:Math.sin((z-9)*.32)*1.5*Math.min(1,(z-9)/4);          // eje del camino (recto al pie de la casa, luego serpentea)
  const mounds=[];                                                         // montículos de musgo: para posar hojas encima
  const mound=(x,z,r,seed,sy=.55,col)=>{const y=gh(x,z),m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.2,2.1/r,seed,.4),MT(col==null?MOSS[(hash(k,seed)*6)|0]:col));
    m.scale.set(1+hash(k,seed+3)*.25,sy,1+hash(k,seed+4)*.25);m.position.set(x,y-r*.1,z);h.add(m);mounds.push([x,z,r,r*sy*.9-r*.1]);return m};
  /* roca con capa de musgo encima, como los peñascos de la referencia */
  const boulder=(x,z,r,seed)=>{const y=gh(x,z),b=new THREE.Mesh(rockGeo(r,seed,1,.85),MT(0x8a8983,{map:tex('rock')}));b.position.set(x,y+r*.12,z);b.rotation.y=seed*1.7;h.add(b);
    const c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r*.92,2),r*.16,2.2/r,seed+9,.4),MT(MOSS[(hash(k,seed+7)*6)|0]));c.scale.set(1,.55,1);c.position.set(x,y+r*.62,z);h.add(c);mounds.push([x,z,r*.9,r*.95]);holes.push([x,z,r*.95+.25])};

  /* ---- tapiz de musgo: malla que sigue el terreno, en manchas irregulares con matices de verde ---- */
  {const X0=-15,X1=15,Z0=5.2,Z1=27.5,nx=24,nz=18,pos=[],col=[],idx=[],C=new THREE.Color(),keep=[];
    const nz2=(x,z)=>Math.sin(x*.31+1.3)*Math.cos(z*.27+.4)+Math.sin(x*.7+z*.5)*.4+Math.sin(z*.13-x*.2)*.35;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx+(hash(k,i*31+j)-.5)*.5*((X1-X0)/nx),z=Z0+(Z1-Z0)*j/nz+(hash(k,j*17+i+50)-.5)*.5*((Z1-Z0)/nz);
      pos.push(x,gh(x,z)+.035,z);const v=nz2(x,z);C.setHex(MOSS[(hash(k,i*7+j*13)*6)|0]).offsetHSL(0,-.04,(v*.05)-.03);col.push(C.r,C.g,C.b)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(X1-X0)*(i+.5)/nx,z=Z0+(Z1-Z0)*(j+.5)/nz;
      const edge=Math.min(1,Math.min(x-X0,X1-x)/4,(z-Z0+2)/3,(Z1-z)/4);if(nz2(x,z)*.6+edge*.9+(hash(k,i*5+j*3+90)-.5)*.5<.38)continue;
      const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;idx.push(a,d,b,b,d,e)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    const tp=new THREE.Mesh(g,new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true}));tp.userData.noMerge=true;h.add(tp)}

  /* ---- camino de losas irregulares ---- */
  const SC=[0x8d8a86,0x9a9791,0x7f8079,0xa09b92];
  for(let z=5.95,i=0;z<27;z+=1.1+hash(k,i+300)*.35,i++){const x=xp(z)+(hash(k,i+310)-.5)*.35,r=.58+hash(k,i+320)*.2,y=gh(x,z);
    const s=new THREE.Mesh(rockGeo(r,i+5,1,.2),MT(SC[i%4],{map:tex('rock')}));s.scale.x=1.2;s.position.set(x,y+.02,z);s.rotation.y=hash(k,i+330)*6;h.add(s);
    if(i%3===1){const sx=hash(k,i+340)>.5?1:-1,t=new THREE.Mesh(rockGeo(.3,i+2,1,.2),MT(SC[(i+2)%4]));t.position.set(x+sx*(.95+hash(k,i+350)*.3),gh(x+sx,z)+.02,z+.3);h.add(t)}}

  /* ---- cuerda entre estacas a ambos lados del camino ---- */
  for(const sd of[-1,1]){let prev=null;
    for(let z=7.4,i=0;z<26;z+=2.3,i++){const x=xp(z)+sd*1.55,y=gh(x,z)+.62;holes.push([x,z,.16]);cyl(h,.035,.045,.62,0x4a3a2c,x,y-.31,z,5);cyl(h,.05,.05,.07,0x7a6a4c,x,y+.02,z,5);
      const p=new THREE.Vector3(x,y,z);
      if(prev){const mid=prev.clone().lerp(p,.5);mid.y-=.14;const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([prev,mid,p]),6,.022,4),MT(0xcbbd92));h.add(t)}
      prev=p}}

  /* ---- farolillos bajos sobre poste oscuro, al borde del camino ---- */
  for(let i=0;i<4;i++){const z=10.2+i*4.6,sd=i%2?1:-1,x=xp(z)+sd*2.3,y=gh(x,z);
    holes.push([x,z,.4]);cyl(h,.05,.06,.78,0x2a211c,x,y+.39,z,5);bx(h,.3,.05,.3,0x2a211c,x,y+.97,z);bx(h,.2,.26,.2,0xffe0a0,x,y+.83,z,{emissive:0xffb060});bx(h,.3,.05,.3,0x2a211c,x,y+.7,z);
    gl(h,0xffc77a,3.4,x,y+.85,z,.8)}

  /* ---- montículos de musgo (y peñascos con musgo) repartidos por el jardín ---- */
  let n=0;
  for(let i=0;i<120&&n<40;i++){const x=(hash(k,i+600)-.5)*30,z=5.4+hash(k,i+610)*21;
    if(Math.abs(x-xp(z))<2.3)continue;                                      // el camino queda libre
    if(Math.abs(z-8.6)<.8&&Math.abs(x)>1.8&&Math.abs(x)<9.3)continue;       // la cerca de bambú
    if(Math.hypot(x+6.2,z-6.2)<1.4||Math.hypot(x-6.6,z-3.2)<1.3||Math.hypot(x-4.6,z-6.4)<1.6||Math.hypot(x-7.6,z-7.4)<1)continue;
    const big=hash(k,i+620),r=big>.9?1.5+hash(k,i+630)*.5:.55+hash(k,i+640)*.9;
    if(i%5===2)boulder(x,z,Math.min(r,1.1),i+11);else mound(x,z,r,i+11,.5+hash(k,i+650)*.25);n++}
  /* musgo al pie de la galería */
  for(const sx of[-1,1])for(let i=0;i<4;i++)mound(sx*(1.9+i*.75+hash(k,i+700)*.3),5.05+hash(k,i+710)*.4,.34+hash(k,i+720)*.2,i+40,.6);

  /* ---- arces rojos entre los cerezos ---- */
  const cher=[];for(let i=0;i<14;i++)if(!gladeCut(k,i,side,hwv))cher.push(cherryLocal(k,i,side,hwv));
  const PAL=[[0xc7352b,0xd9503a,0xa83027,0xe8793a],[0xd9503a,0xe8793a,0xc7352b,0xf0a042],[0xb02a2a,0xc7352b,0xd9503a,0x9a2a2a],[0xf0b63a,0xe8a02e,0xf6cf5a,0xe8793a]];
  const maple=(x,z,sc,seed,pal)=>{
    for(let t=0;t<6;t++){if(cher.some(c=>Math.hypot(c[0]-x,c[1]-z)<3.2))x+=2.6*(x>0?1:-1);else break}
    const y=gh(x,z),m=new THREE.Group();holes.push([x,z,.5*sc+.3]);m.position.set(x,y-.15,z);m.scale.setScalar(sc);m.rotation.y=seed*1.3;h.add(m);
    m.add(new THREE.Mesh(trunkGeo(.14,.36,3.7,6,5,{bend:.5,seed,branches:[[2.2,1.0,3.5,.5,.09],[2.7,-1.0,3.95,-.55,.08],[1.7,.1,3.1,1.2,.07]]}),MT(0x5a4a42,{map:tex('bark')})));
    for(let i=0;i<3;i++){const a=i*2.1+seed,c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(.3+hash(seed,i)*.12,2),.05,4,seed+i,.4),MT(MOSS[i%6]));c.scale.set(1.3,.55,1.3);c.position.set(Math.cos(a)*.34,.12+i*.28,Math.sin(a)*.34);m.add(c)}
    for(let i=0;i<9;i++){const a=i*.7+seed,rr=.7+hash(seed,i+9)*1.9,r=.95+hash(seed,i+3)*.55,c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,1),.28,1.3,seed+i,.5),MT(PAL[pal][i%4]));
      c.scale.y=.62;c.position.set(Math.cos(a)*rr,3.1+hash(seed,i+6)*1.6-rr*.12,Math.sin(a)*rr);m.add(c)}
    return m};
  maple(-7.8,7.4,1.4,31,0);maple(8.9,6.6,1.55,33,1);maple(-12.5,12.8,1.25,35,2);maple(12.8,13.8,1.3,37,0);maple(-5.6,18.4,1.05,39,1);maple(6.8,21,1.15,41,3);

  /* ---- alfombra de hojas rojas y pétalos ---- */
  {const N=560,im=new THREE.InstancedMesh(LEAFG,LEAFM,N),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color();let c=0;
    for(let i=0;i<1400&&c<N;i++){const z=5.4+Math.pow(hash(k,i+800),.8)*21.5,x=(hash(k,i+810)-.5)*32;
      if(Math.abs(x-xp(z))<.85)continue;
      let y=gh(x,z)+.07;for(const [mx,mz,mr,mh] of mounds){const d=Math.hypot(x-mx,z-mz);if(d<mr)y=Math.max(y,gh(mx,mz)+mh*Math.sqrt(1-d*d/(mr*mr))+.03)}
      E.set((hash(k,i+820)-.5)*.5,hash(k,i+830)*6.28,(hash(k,i+840)-.5)*.5);Q.setFromEuler(E);V.set(x,y,z);S.setScalar(.75+hash(k,i+850)*.8);M4.compose(V,Q,S);im.setMatrixAt(c,M4);
      im.setColorAt(c,C.setHex(hash(k,i+860)<.14?PETAL[i&1]:LEAF[(hash(k,i+870)*LEAF.length)|0]));c++}
    im.count=c;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.frustumCulled=false;im.userData.keep=true;h.add(im)}

  /* ---- baranda baja de la galería (engawa), con hueco ante los escalones ---- */
  {const pw=0x3a2a24;for(const sx of[-1,1]){bx(h,2.45,.07,.08,pw,sx*3.05,1.2,4.84);bx(h,2.45,.05,.06,pw,sx*3.05,.94,4.84);
    for(let i=0;i<9;i++)bx(h,.035,.5,.035,pw,sx*(1.95+i*.28),.95,4.84)}}

  /* ---- zona caminable: claro del jardín, escalones, galería y sala (todo en coordenadas locales de la casa) ---- */
  for(const c of cher)if(Math.abs(c[0])<10.7&&c[1]>5)holes.push([c[0],c[1],.9]);
  holes.push([-6.2,6.2,1.3],[4.6,6.4,.75],[7.6,7.4,.4],[2.6,6.4,.65],[-2.6,6.4,.65]);
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),floor=(x,z)=>z<2.6?.72:z<3.9?.72+(.68-.72)*(z-2.6)/1.3:z<4.85?.68:z<6.1?.68+(gh(x,6.1)-.68)*(z-4.85)/1.25:gh(x,z);
  return{holes,boxes:[[-10.7,-4.4,8.45,8.75],[4.4,10.7,8.45,8.75]],
    rects:[[-3.65,3.65,-2.65,2.6],[-3.6,3.6,2.5,3.9],[-4,4,3.85,4.84],[-1.15,1.15,4.8,5.4],[-8.7,8.7,5.3,8.6],[-10.5,10.5,8.45,27.2]],
    yf:(x,z)=>floor(x,z)+1.62,start:[xp(26.4),26.4],indoorAt:(x,z)=>z<2.9&&Math.abs(x)<3.7}
}
