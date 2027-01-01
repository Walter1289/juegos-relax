/* lm-yashiki.js — exterior de la casa del samurái: jardín de musgo entre cerezos y arces rojos, camino de losas con cuerda y estacas,
   farolillos bajos (referencia: templo Kyorinbo en otoño). Todo en el marco local de la casa: x a lo largo del río, z hacia el agua. */
import {copaLM} from '../follaje.js';
import {roca} from './rocas.js';
import {veg} from '../pbr.js';
import {hoja} from '../translucidez.js';
import * as THREE from 'three';
import {tex,toonGrad,lumpy,trunkGeo} from '../style.js';
import {MT} from './core.js';
import {hash} from './util.js';
import {bx,cyl,gl} from './lm-parts.js';
import {losaCuesta} from './lm-colina.js';
import {Acopio} from './farol.js';
import {cuelga} from './lm-take.js';

const MOSS=[0x6aa84a,0x7fbf58,0x5d9a42,0x8ccb62,0x74b050,0x66a046];

/* posición local (x a lo largo del río, z hacia el agua) del cerezo i, y si cae en el claro que se abre para caminar */
export const cherryLocal=(k,i,side,hwv)=>{const cx=side*(hwv+4.5+hash(k,i)*15),cz=(i-6.5)*4.1+hash(k,i+20)*2.4,lx=side*(hwv+30);return[side*cz,side*(lx-cx)]};
export const gladeCut=(k,i,side,hwv)=>{const [x,z]=cherryLocal(k,i,side,hwv);return Math.abs(x)<8&&z>5};

export function* jardinYashiki(h,gh,k,side,lx,hwv){
  yield;const holes=[];
  yield;const xp=z=>z<9?0:Math.sin((z-9)*.32)*1.5*Math.min(1,(z-9)/4);          // eje del camino (recto al pie de la casa, luego serpentea)
  yield;const mounds=[];                                                         // montículos de musgo: para posar hojas encima
  yield;const mound=(x,z,r,seed,sy=.55,col)=>{const y=gh(x,z),m=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),r*.2,2.1/r,seed,.4),veg(MT(col==null?MOSS[(hash(k,seed)*6)|0]:col),'musgo'));
    m.scale.set(1+hash(k,seed+3)*.25,sy,1+hash(k,seed+4)*.25);m.position.set(x,y-r*.1,z);h.add(m);mounds.push([x,z,r,r*sy*.9-r*.1]);return m};
  /* roca con capa de musgo encima, como los peñascos de la referencia */
  yield;const boulder=(x,z,r,seed)=>{const y=gh(x,z);roca(h,r*1.12,0x8f8e88,x,y+r*.2,z,seed,{musgo:.45+hash(k,seed+7)*.35,verde:MOSS[(hash(k,seed+7)*6)|0]});mounds.push([x,z,r*.9,r*.95]);holes.push([x,z,r*.95+.25])};

  /* ---- tapiz de musgo: malla que sigue el terreno, en manchas irregulares con matices de verde ---- */
  yield;{const X0=-15,X1=15,Z0=5.2,Z1=27.5,nx=24,nz=18,pos=[],col=[],idx=[],C=new THREE.Color(),keep=[];
    yield;const nz2=(x,z)=>Math.sin(x*.31+1.3)*Math.cos(z*.27+.4)+Math.sin(x*.7+z*.5)*.4+Math.sin(z*.13-x*.2)*.35;
    yield;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx+(hash(k,i*31+j)-.5)*.5*((X1-X0)/nx),z=Z0+(Z1-Z0)*j/nz+(hash(k,j*17+i+50)-.5)*.5*((Z1-Z0)/nz);
      pos.push(x,gh(x,z)+.035,z);const v=nz2(x,z);C.setHex(MOSS[(hash(k,i*7+j*13)*6)|0]).offsetHSL(0,-.04,(v*.05)-.03);col.push(C.r,C.g,C.b)}
    yield;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(X1-X0)*(i+.5)/nx,z=Z0+(Z1-Z0)*(j+.5)/nz;
      const edge=Math.min(1,Math.min(x-X0,X1-x)/4,(z-Z0+2)/3,(Z1-z)/4);if(nz2(x,z)*.6+edge*.9+(hash(k,i*5+j*3+90)-.5)*.5<.38)continue;
      const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;idx.push(a,d,b,b,d,e)}
    yield;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    yield;const tp=new THREE.Mesh(g,veg(new THREE.MeshToonMaterial({gradientMap:toonGrad,vertexColors:true}),'musgo'));tp.userData.noMerge=true;h.add(tp)}

  /* ---- camino de losas irregulares ---- */
  /* losas planas asentadas en el musgo, a la distancia de un paso y giradas con la curva; las mismas del sendero de la colina */
  const PS=[0x9a9890,0x8b8a83,0xa5a298,0x92918a],losas=[],pas=[];
  yield;{const S=new Acopio(),pone=(x,z,a,b,seed,c,dx,dz,al=.115)=>{losaCuesta(S,gh,x,z,al,dx,dz,a,b,seed,c,.88+.2*hash(k,seed+360));losas.push([x,z,Math.max(a,b)])};
    for(let z=5.95,i=0;z<27.3;z+=.78+hash(k,i+300)*.14,i++){const dd=(xp(z+.2)-xp(z-.2))/.4,l=Math.hypot(dd,1),dx=dd/l,dz=1/l,o=(i%2?1:-1)*(.13+.1*hash(k,i+310)),x=xp(z)+dz*o;
      pone(x,z-dx*o,.34+.08*hash(k,i+320),.50+.14*hash(k,i+325),i*3+5,PS[(hash(k,i+335)*4)|0],dx,dz);pas.push([xp(z),z]);
      if(hash(k,i+345)>.55){const w=(hash(k,i+340)>.5?1:-1)*(.86+hash(k,i+350)*.25);pone(x+dz*w,z-dx*w,.17+.08*hash(k,i+351),.2+.09*hash(k,i+352),i*3+6,PS[(i+2)%4],dx,dz,.09)}if(i%5===4)yield}
    cuelga(h,null,S)}

  /* ---- cuerda entre estacas a ambos lados del camino ---- */
  yield;for(const sd of[-1,1]){let prev=null;
    yield;for(let z=7.4,i=0;z<26;z+=2.3,i++){const x=xp(z)+sd*1.55,y=gh(x,z)+.62;holes.push([x,z,.16]);cyl(h,.035,.045,.62,0x4a3a2c,x,y-.31,z,5);cyl(h,.05,.05,.07,0x7a6a4c,x,y+.02,z,5);
      const p=new THREE.Vector3(x,y,z);
      if(prev){const mid=prev.clone().lerp(p,.5);mid.y-=.14;const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([prev,mid,p]),6,.022,4),MT(0xcbbd92));h.add(t)}
      prev=p}}

  /* ---- farolillos bajos sobre poste oscuro, al borde del camino ---- */
  yield;for(let i=0;i<4;i++){const z=10.2+i*4.6,sd=i%2?1:-1,x=xp(z)+sd*2.3,y=gh(x,z);
    yield;holes.push([x,z,.4]);cyl(h,.05,.06,.78,0x2a211c,x,y+.39,z,5);bx(h,.3,.05,.3,0x2a211c,x,y+.97,z);bx(h,.2,.26,.2,0xffe0a0,x,y+.83,z,{emissive:0xffb060});bx(h,.3,.05,.3,0x2a211c,x,y+.7,z);
    yield;gl(h,0xffc77a,3.4,x,y+.85,z,.8)}

  /* ---- montículos de musgo (y peñascos con musgo) repartidos por el jardín ---- */
  yield;let n=0;
  yield;for(let i=0;i<120&&n<40;i++){const x=(hash(k,i+600)-.5)*30,z=5.4+hash(k,i+610)*21;
    yield;if(Math.abs(x-xp(z))<2.3)continue;                                      // el camino queda libre
    yield;if(Math.abs(z-8.6)<.8&&Math.abs(x)>1.8&&Math.abs(x)<9.3)continue;       // la cerca de bambú
    yield;if(Math.hypot(x+6.2,z-6.2)<1.4||Math.hypot(x-6.6,z-3.2)<1.3||Math.hypot(x-4.6,z-6.4)<1.6||Math.hypot(x-7.6,z-7.4)<1)continue;
    yield;const big=hash(k,i+620),r=big>.9?1.5+hash(k,i+630)*.5:.55+hash(k,i+640)*.9;
    yield;if(i%5===2)boulder(x,z,Math.min(r,1.1),i+11);else mound(x,z,r,i+11,.5+hash(k,i+650)*.25);n++}
  /* musgo al pie de la galería */
  yield;for(const sx of[-1,1])for(let i=0;i<4;i++)mound(sx*(1.9+i*.75+hash(k,i+700)*.3),5.05+hash(k,i+710)*.4,.34+hash(k,i+720)*.2,i+40,.6);

  /* ---- arces rojos entre los cerezos ---- */
  yield;const cher=[];for(let i=0;i<14;i++)if(!gladeCut(k,i,side,hwv))cher.push(cherryLocal(k,i,side,hwv));
  yield;const PAL=[[0xc7352b,0xd9503a,0xa83027,0xe8793a],[0xd9503a,0xe8793a,0xc7352b,0xf0a042],[0xb02a2a,0xc7352b,0xd9503a,0x9a2a2a],[0xf0b63a,0xe8a02e,0xf6cf5a,0xe8793a]];
  yield;const maple=(x,z,sc,seed,pal)=>{
    for(let t=0;t<6;t++){if(cher.some(c=>Math.hypot(c[0]-x,c[1]-z)<3.2))x+=2.6*(x>0?1:-1);else break}
    const y=gh(x,z),m=new THREE.Group();holes.push([x,z,.5*sc+.3]);m.position.set(x,y-.15,z);m.scale.setScalar(sc);m.rotation.y=seed*1.3;h.add(m);
    m.add(new THREE.Mesh(trunkGeo(.14,.36,3.7,6,5,{bend:.5,seed,branches:[[2.2,1.0,3.5,.5,.09],[2.7,-1.0,3.95,-.55,.08],[1.7,.1,3.1,1.2,.07]]}),MT(0x5a4a42,{map:tex('bark')})));
    for(let i=0;i<3;i++){const a=i*2.1+seed,c=new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(.3+hash(seed,i)*.12,2),.05,4,seed+i,.4),veg(MT(MOSS[i%6]),'musgo'));c.scale.set(1.3,.55,1.3);c.position.set(Math.cos(a)*.34,.12+i*.28,Math.sin(a)*.34);m.add(c)}
    copaLM(m,[...Array(9)].map((_,i)=>{const a=i*.7+seed,rr=.7+hash(seed,i+9)*1.9;return[.95+hash(seed,i+3)*.55,Math.cos(a)*rr,3.1+hash(seed,i+6)*1.6-rr*.12,Math.sin(a)*rr,.55,PAL[pal][i%4]]}),{n:1050,l:.34,gor:.4,nuc:.6,osc:.26,cae:.35,seed});
    return m};
  yield;yield;maple(-7.8,7.4,1.4,31,0);yield;maple(8.9,6.6,1.55,33,1);yield;maple(-12.5,12.8,1.25,35,2);yield;maple(12.8,13.8,1.3,37,0);yield;maple(-5.6,18.4,1.05,39,1);yield;maple(6.8,21,1.15,41,3);

  /* ---- baranda baja de la galería (engawa), con hueco ante los escalones ---- */
  yield;{const pw=0x3a2a24;for(const sx of[-1,1]){bx(h,2.45,.07,.08,pw,sx*3.05,1.2,4.84);bx(h,2.45,.05,.06,pw,sx*3.05,.94,4.84);
    yield;for(let i=0;i<9;i++)bx(h,.035,.5,.035,pw,sx*(1.95+i*.28),.95,4.84)}}

  /* ---- zona caminable: claro del jardín, escalones, galería y sala (todo en coordenadas locales de la casa) ---- */
  yield;for(const c of cher)if(Math.abs(c[0])<10.7&&c[1]>5)holes.push([c[0],c[1],.9]);
  yield;holes.push([-6.2,6.2,1.3],[4.6,6.4,.75],[2.6,6.4,.65],[-2.6,6.4,.65]);
  yield;const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),floor=(x,z)=>z<2.6?.72:z<3.9?.72+(.68-.72)*(z-2.6)/1.3:z<4.85?.68:z<6.1?.68+(gh(x,6.1)-.68)*(z-4.85)/1.25:gh(x,z);
  return{holes,boxes:[[-10.7,-4.4,8.45,8.75],[4.4,10.7,8.45,8.75]],
    rects:[[-3.65,3.65,-2.65,2.6],[-3.6,3.6,2.5,3.9],[-4,4,3.85,4.84],[-1.15,1.15,4.8,5.4],[-8.7,8.7,5.3,8.6],[-10.5,10.5,8.45,27.2]],
    yf:(x,z)=>floor(x,z)+1.62,start:[xp(26.4),26.4],indoorAt:(x,z)=>z<2.9&&Math.abs(x)<3.7,
    /* la ayuda sigue el camino de losas; suena a piedra sobre ellas, a madera en la galería, a tatami en la sala y a musgo en lo demás */
    guia:pas,tipo:(x,z)=>z<2.6?3:z<5.4?2:losas.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.12)?1:0}
}
