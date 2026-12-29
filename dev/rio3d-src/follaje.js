/* follaje.js — copas hechas de hojas sueltas, no de bultos lisos.
   Cada copa = un núcleo oscuro de muy pocos triángulos (tapa los huecos y da la sombra de dentro) + una capa de hojas en cometa (4 vértices, 2 triángulos)
   repartidas por la superficie de sus volúmenes. La malla se dibuja por instancias, igual que antes.
   · Normales de volumen: cada hoja toma sobre todo la normal de la copa, así la luz la modela como un todo y no parpadea hoja por hoja.
   · Sin recortes por transparencia: el borde es geometría. En el chip de una tableta el recorte obliga a pintar también lo tapado.
   · aHoja = fase + palanca: el viento mueve la punta de cada hoja a su ritmo; el núcleo no se mueve. Antes se hinchaba la copa entera. */
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {hoja} from './translucidez.js';
import {veg} from './pbr.js';
import {toonGrad,windify} from './style.js';
import {n3} from './style.js';
export const azar=s=>{let a=(Math.floor((s+1)*9973.13)^0x2545f491)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export class Hojas{
  constructor(){this.P=[];this.N=[];this.C=[];this.H=[];this.K=[];this.I=[];this.n=0;this.capa=0}
  v(x,y,z,nx,ny,nz,c,h){this.P.push(x,y,z);this.N.push(nx,ny,nz);this.C.push(c[0],c[1],c[2]);this.H.push(h);this.K.push(this.capa);return this.n++}
  /* una hoja: b base, d dirección, u normal hacia fuera (caras visibles), l largo, w media anchura, m normal de luz, c color base y punta, f fase 0..15 */
  hoja(b,d,u,l,w,m,c0,c1,f,curva=.12){let sx=d[1]*u[2]-d[2]*u[1],sy=d[2]*u[0]-d[0]*u[2],sz=d[0]*u[1]-d[1]*u[0];const q=Math.hypot(sx,sy,sz)||1;sx/=q;sy/=q;sz/=q;
    const mx=b[0]+d[0]*l*.46+u[0]*l*curva,my=b[1]+d[1]*l*.46+u[1]*l*curva,mz=b[2]+d[2]*l*.46+u[2]*l*curva,cm=[(c0[0]+c1[0])/2,(c0[1]+c1[1])/2,(c0[2]+c1[2])/2],F=Math.floor(f*15);
    const A=this.v(b[0],b[1],b[2],m[0],m[1],m[2],c0,F+.02),L=this.v(mx-sx*w,my-sy*w,mz-sz*w,m[0]-sx*.25,m[1]-sy*.25,m[2]-sz*.25,cm,F+.5),R=this.v(mx+sx*w,my+sy*w,mz+sz*w,m[0]+sx*.25,m[1]+sy*.25,m[2]+sz*.25,cm,F+.5),T=this.v(b[0]+d[0]*l-u[0]*l*curva*.6,b[1]+d[1]*l-u[1]*l*curva*.6,b[2]+d[2]*l-u[2]*l*curva*.6,m[0],m[1],m[2],c1,F+.95);
    this.I.push(A,R,L,L,R,T)}
  /* añade una geometría quieta (núcleo, tronco) con un color o con el suyo */
  pieza(g,c,sombra){if(!g.index){g=g.clone();if(g.attributes.uv)g.deleteAttribute('uv');g=mergeVertices(g,1e-4)}if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,q=g.attributes.color,o=this.n;
    for(let i=0;i<p.count;i++){const k=sombra?sombra(p.getX(i),p.getY(i),p.getZ(i)):1;this.v(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),q?[q.getX(i),q.getY(i),q.getZ(i)]:[c[0]*k,c[1]*k,c[2]*k],0)}for(let i=0;i<g.index.count;i++)this.I.push(o+g.index.getX(i));return this}
  geo(capas){const g=new THREE.BufferGeometry(),f=(k,a,t)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,t));f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('aHoja',this.H,1);if(capas)f('aCapa',this.K,1);g.setIndex(this.I);return g}}
const n3v=(x,y,z,s)=>n3(x,y,z,s);
/* bultos: [radio,x,y,z,(achatado),(color)] · n hojas en total · l largo · gor: media anchura/largo */
export function copa(H,bultos,o){const A=azar(o.seed||1),n=o.n,ach=o.ach||.82,l0=o.l,gor=o.gor||.3,cae=o.cae==null?.25:o.cae,det=o.det==null?1:o.det,nuc=o.nuc||.66,dentro=(x,y,z,yo)=>{for(let i=0;i<bultos.length;i++){if(i===yo)continue;const b=bultos[i],r=b[0]*.8,ay=b[4]||ach,dx=x-b[1],dy=(y-b[2])/ay,dz=z-b[3];if(dx*dx+dy*dy+dz*dz<r*r)return true}return false};
  let y0=1e9,y1=-1e9;for(const b of bultos){const ay=b[4]||ach;y0=Math.min(y0,b[2]-b[0]*ay);y1=Math.max(y1,b[2]+b[0]*ay)}const luz=y=>{const t=Math.max(0,Math.min(1,(y-y0)/(y1-y0)));return(o.lo||.66)+((o.hi||1.22)-(o.lo||.66))*t};
  const W=[1,1,1];if(det>=0)for(const b of bultos){const ay=b[4]||ach,g=new THREE.IcosahedronGeometry(b[0]*nuc,det);g.deleteAttribute('uv');g.deleteAttribute('normal');const m=mergeVertices(g,1e-4),p=m.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.16*n3v(x*1.4,y*1.4,z*1.4,b[1]*3+b[3]);p.setXYZ(i,x*k,y*k*ay,z*k)}m.computeVertexNormals();m.translate(b[1],b[2],b[3]);H.pieza(m,b[5]||W,(x,y)=>luz(y)*(o.osc||.46))}
  const S=bultos.reduce((s,b)=>s+b[0]*b[0],0);
  for(let bi=0;bi<bultos.length;bi++){const b=bultos[bi],[r,X,Y,Z]=b,ay=b[4]||ach,q=Math.max(4,Math.round(n*r*r/S)),col=b[5]||W,a0=A()*6.28;
    for(let i=0;i<q;i++){let t=1-2*(i+.5)/q;t=Math.max(-.82,t);const ph=a0+i*2.39996+A()*.7,s=Math.sqrt(1-t*t),ux=Math.cos(ph)*s,uy=t,uz=Math.sin(ph)*s,ru=r*(o.det===0?.9+A()*.12:.70+Math.sqrt(A())*.36)*(1+.14*n3v(ux*1.6,uy*1.6,uz*1.6,bi*5+(o.seed||0)));
      const x=X+ux*ru,y=Y+uy*ru*ay,z=Z+uz*ru;if(dentro(x,y,z,bi)&&A()<.85)continue;
      /* dirección: tangente a la copa, hacia fuera y vencida por su peso */
      let tx=-uz,ty=0,tz=ux;const g=A()*6.28,vx=uy*tz-uz*ty,vy=uz*tx-ux*tz,vz=ux*ty-uy*tx,cg=Math.cos(g),sg=Math.sin(g);let dx=tx*cg+vx*sg+ux*1.25,dy=ty*cg+vy*sg+uy*1.1-cae,dz=tz*cg+vz*sg+uz*1.25;let L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
      let nx=ux+(A()-.5)*1.7,ny=uy+.5+(A()-.5)*1.2,nz=uz+(A()-.5)*1.7;const e=nx*dx+ny*dy+nz*dz;nx-=e*dx;ny-=e*dy;nz-=e*dz;L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;
      const k=luz(y)*(.74+A()*.5)*(.62+.38*Math.min(1,Math.max(0,(ru/r-.72)/.28))),l=l0*(.72+A()*.56),c0=[col[0]*k*.74,col[1]*k*.74,col[2]*k*.74],c1=[col[0]*k*1.12,col[1]*k*1.12,col[2]*k*1.06];let mx=ux+nx*.3,my=uy*.9+.18+ny*.3,mz=uz+nz*.3;L=Math.hypot(mx,my,mz);
      H.hoja([x-dx*l*.35,y-dy*l*.35,z-dz*l*.35],[dx,dy,dz],[nx,ny,nz],l,l*gor,[mx/L,my/L,mz/L],c0,c1,A())}}
  return H}
/* conífera: conos interiores oscuros y ramas en abanico que cuelgan por pisos */
export function conifera(H,pisos,o){const A=azar(o.seed||3),Y1=pisos[pisos.length-1][2]+pisos[pisos.length-1][1]*.5;pisos.forEach(([r,h,y],i)=>{const cx=Math.sin(i*2.1)*.13,cz=Math.cos(i*1.7)*.13,k0=(o.lo||.62)+((o.hi||1.2)-(o.lo||.62))*(y/Y1);
    const g=new THREE.ConeGeometry(r*.74,h*.98,o.seg||7,1,true);g.deleteAttribute('uv');g.deleteAttribute('normal');const m=mergeVertices(g,1e-4);m.computeVertexNormals();m.translate(cx,y,cz);H.pieza(m,[1,1,1],(X,Y)=>k0*(.42+.3*(Y-(y-h/2))/h));
    const m2=Math.max(4,Math.round(o.m*(.45+.55*r/pisos[0][0])));for(let f=0;f<(o.filas||2);f++)for(let j=0;j<m2;j++){const a=(j+(f%2)*.5)/m2*6.2832+i*1.3+(A()-.5)*.22,ca=Math.cos(a),sa=Math.sin(a),t=f*.42+A()*.08,ra=r*(1.06-.62*t)*(.9+A()*.22),ya=y-h/2+h*t*.8,rb=ra*.18,yb=ya+h*.36,l=Math.hypot(ra-rb,yb-ya),dy=(ya-yb)/l,dr=(ra-rb)/l,d=[ca*dr,dy,sa*dr],u=[-ca*dy,dr,-sa*dy],k=k0*(.86+A()*.3)*(1+.12*f);
      const mz=[ca*.8+u[0]*.4,.45+u[1]*.3,sa*.8+u[2]*.4],L=Math.hypot(...mz);H.hoja([cx+ca*rb,yb,cz+sa*rb],d,u,l,l*(o.gor||.24)*(1+r*.08),mz.map(q=>q/L),[k*.6,k*.6,k*.6],[k*1.16,k*1.16,k*1.12],A(),.07)}});return H}
/* material de follaje: viento de la planta (windify) y temblor por hoja */
export const conHoja=(m,amp=.07)=>{m.defines=Object.assign({},m.defines,{HOJA:amp.toFixed(3)});return m};
let _fol=null;
/* para los árboles fijos de un lugar: solo tiemblan las hojas. Compartido; el color va por vértice */
export const FOLM=()=>{if(_fol)return _fol;_fol=conHoja(windify(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),.95),'hoja'),{H:1,amp:0,pow:1}),.075);_fol.userData.fijo=_fol.userData.comp=true;_fol.userData.nat='follaje';return _fol};
const _c=new THREE.Color();export const rgbL=h=>{_c.set(h);return[_c.r,_c.g,_c.b]};
/* copa de un árbol de lugar: devuelve la malla (fundeLM la une con las demás) */
export function copaLM(par,bultos,o){const H=copa(new Hojas(),bultos.map(b=>[b[0],b[1],b[2],b[3],b[4],rgbL(b[5])]),o),m=new THREE.Mesh(H.geo(),FOLM());par.add(m);return m}
