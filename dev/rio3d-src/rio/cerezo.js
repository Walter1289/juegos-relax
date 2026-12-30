/* cerezo.js — cerezos por colonización del espacio (Runions, 2007).
   Se siembran puntos de luz en el volumen de la copa; cada uno tira de la rama más cercana, la rama crece hacia la media de los que la llaman y el punto
   que ya alcanzó se borra. Así salen horquillas, curvas y claros que nadie dibujó. El grosor sigue la regla de los vasos: la sección de una rama es la
   suma de las que lleva. En las ramas finas brotan los racimos: un corazón mullido, pétalos sueltos y algunas flores de cinco pétalos.
   Dos árboles distintos, cada uno con versión lejana; el bosque y los lugares los dibujan por instancias. */
import * as THREE from 'three';
import {Hojas,azar,conHoja} from '../follaje.js';
import {hoja} from '../translucidez.js';
import {veg} from '../pbr.js';
import {toonGrad,windify} from '../style.js';
const V=(x,y,z)=>[x,y,z],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
/* esqueleto: nodos {p, padre, hijos, r} */
export function esqueleto(sd){const A=azar(sd),N=[],L=[],paso=.34,INF=2.3,MATA=.62,le=(A()-.5)*.5,lz=(A()-.5)*.5;
  /* puntos de luz: sombrilla ancha y baja, más densa en la corona; hueco por dentro */
  while(L.length<190){const x=A()*2-1,y=A()*2-1,z=A()*2-1,d=x*x+y*y+z*z;if(d>1||y<-.42||d<.12)continue;L.push(V(x*3.25+le*.6,4.55+y*1.75-(x*x+z*z)*.42,z*3.25+lz*.6))}
  const pon=(p,padre)=>{N.push({p,padre,h:0,r:0});if(padre>=0)N[padre].h++;return N.length-1};
  /* tronco: sube torcido y se abre pronto, como un cerezo viejo */
  let u=pon(V(0,-.25,0),-1);for(let i=1;i<=6;i++){const t=i/6;u=pon(V(le*1.1*Math.sin(t*2.2),-.25+t*2.3,lz*1.1*Math.sin(t*2.6)),u)}
  for(let it=0;it<70&&L.length;it++){const tira=new Map();for(let q=L.length-1;q>=0;q--){let b=-1,bd=1e9;for(let i=4;i<N.length;i++){const e=N[i].p,dx=L[q][0]-e[0],dy=L[q][1]-e[1],dz=L[q][2]-e[2],d=dx*dx+dy*dy+dz*dz;if(d<bd){bd=d;b=i}}
      const R=it<8?9:INF;if(bd<MATA*MATA){L.splice(q,1);continue}if(bd<R*R){const d=nor(sub(L[q],N[b].p)),t=tira.get(b)||[0,0,0,0];t[0]+=d[0];t[1]+=d[1];t[2]+=d[2];t[3]++;tira.set(b,t)}}
    if(!tira.size)break;for(const [i,t] of tira){if(N[i].h>2)continue;const pd=N[i].padre>=0?nor(sub(N[i].p,N[N[i].padre].p)):[0,1,0],d=nor([t[0]/t[3]+pd[0]*.45+(A()-.5)*.25,t[1]/t[3]+pd[1]*.45+.05,t[2]/t[3]+pd[2]*.45+(A()-.5)*.25]);pon(V(N[i].p[0]+d[0]*paso,N[i].p[1]+d[1]*paso,N[i].p[2]+d[2]*paso),i)}}
  for(let i=N.length-1;i>=0;i--){const a=N[i];if(!a.h)a.r=.0125;else a.r=Math.pow(a.s||0,1/2.25);if(a.padre>=0)N[a.padre].s=(N[a.padre].s||0)+Math.pow(a.r,2.25)}
  const k=.27/N[1].r;for(const a of N)a.r=Math.max(.012,a.r*(a.r>.06?k:1+(k-1)*a.r/.06));N[0].r*=1.45;return N}
/* ramas: tramos rectos entre horquillas simplificados; anillos de 3 a 6 lados */
function ramas(H,N,min,gru){const hij=N.map(()=>[]);N.forEach((a,i)=>{if(a.padre>=0)hij[a.padre].push(i)});const BA=[.105,.082,.074],TI=[.20,.160,.148];H.capa=7;
  const anillo=(c,d,r,s)=>{let x=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];const a=nor([d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]]),b=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]],o=H.n;for(let i=0;i<s;i++){const t=i/s*6.2832,cx=Math.cos(t),sx=Math.sin(t),n=[a[0]*cx+b[0]*sx,a[1]*cx+b[1]*sx,a[2]*cx+b[2]*sx],k=.5+.5*Math.max(0,n[1]);H.v(c[0]+n[0]*r,c[1]+n[1]*r,c[2]+n[2]*r,n[0],n[1],n[2],[BA[0]+(TI[0]-BA[0])*k,BA[1]+(TI[1]-BA[1])*k,BA[2]+(TI[2]-BA[2])*k],0)}return o};
  const ve=i=>{for(const j of hij[i]){if(N[j].r*gru<min)continue;const cad=[i,j];let q=j;while(hij[q].length===1&&N[hij[q][0]].r*gru>=min){q=hij[q][0];cad.push(q)}
      /* quita los nodos casi alineados */
      const P=[cad[0]];for(let a=1;a<cad.length-1;a++){const d1=nor(sub(N[cad[a]].p,N[P[P.length-1]].p)),d2=nor(sub(N[cad[a+1]].p,N[cad[a]].p)),c=d1[0]*d2[0]+d1[1]*d2[1]+d1[2]*d2[2];if(c<.975||a%4===0)P.push(cad[a])}P.push(cad[cad.length-1]);
      const s=N[j].r>.13?6:N[j].r>.05?4:3;let pr=-1;for(let a=0;a<P.length;a++){const c=N[P[a]].p,d=nor(a<P.length-1?sub(N[P[a+1]].p,c):sub(c,N[P[a-1]].p)),r=(a?N[P[a]].r:Math.min(N[P[a]].r,N[j].r*1.25))*gru,o=anillo(c,d,r,s);
        if(pr>=0)for(let e=0;e<s;e++){const f=(e+1)%s;H.I.push(pr+e,o+e,pr+f,pr+f,o+e,o+f)}pr=o}
      ve(q)}};ve(0)}
/* racimos. lejos: pocos y grandes */
function flores(H,N,sd,lejos){const A=azar(sd+77),fin=N.map((a,i)=>i).filter(i=>N[i].r<.034&&i>8),T=[],sep=lejos>1?1.75:lejos?1.02:.62;for(const i of fin){const p=N[i].p;if(T.some(q=>len(sub(q,p))<sep))continue;T.push(p)}
  let y0=1e9,y1=-1e9;for(const p of T){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}H.capa=6;const ce=[0,4.0,0];
  for(const p of T){const h=(p[1]-y0)/(y1-y0||1),b=.80+.28*h,R=(lejos>1?1.0:lejos?.72:.42)*(.8+A()*.45),of=nor([p[0]-ce[0],(p[1]-ce[1])*1.3+.4,p[2]-ce[2]]),c=[p[0]+of[0]*R*.25,p[1]+of[1]*R*.25+.05,p[2]+of[2]*R*.25];
    const g=new THREE.IcosahedronGeometry(R*.82,0);g.deleteAttribute('uv');g.deleteAttribute('normal');g.rotateY(A()*6);g.scale(1,.78,1).translate(c[0],c[1],c[2]);const m=(q=>{const P=q.attributes.position,s=new Map(),I=[],o=[];for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*1e3)).join();let j=s.get(k);if(j===undefined){j=o.length/3;s.set(k,j);o.push(P.getX(i),P.getY(i),P.getZ(i))}I.push(j)}const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(o,3));w.setIndex(I);w.computeVertexNormals();return w})(g);
    H.pieza(m,[1,1,1],(x,y)=>b*(.74+.3*Math.max(-1,Math.min(1,(y-c[1])/R))));
    const np=lejos>1?3:lejos?5:9,a0=A()*6.28;for(let i=0;i<np;i++){const t=1-1.55*(i+.5)/np,ph=a0+i*2.4,s=Math.sqrt(Math.max(0,1-t*t)),u=[Math.cos(ph)*s,t,Math.sin(ph)*s],l=R*(.8+A()*.4),q=[c[0]+u[0]*R*.62,c[1]+u[1]*R*.5,c[2]+u[2]*R*.62];let d=nor([u[0]*.7+(A()-.5)*1.3,u[1]*.6-.12+(A()-.5)*.9,u[2]*.7+(A()-.5)*1.3]),e=d[0]*u[0]+d[1]*u[1]+d[2]*u[2],n=nor([u[0]-d[0]*e,u[1]-d[1]*e+.05,u[2]-d[2]*e]),ml=nor([u[0]*.7+of[0]*.6,u[1]*.7+of[1]*.6+.15,u[2]*.7+of[2]*.6]),w=b*(.92+A()*.22);
      H.hoja([q[0]-d[0]*l*.3,q[1]-d[1]*l*.3,q[2]-d[2]*l*.3],d,n,l,l*.36,ml,[w*.9,w*.80,w*.86],[w*1.08,w*1.10,w*1.08],A(),.16)}
    /* flor abierta de cinco pétalos con su corazón rojizo, de cara a la luz */
    if(!lejos&&A()<.62){const n=nor([of[0]+(A()-.5)*.8,of[1]+.3+(A()-.5)*.5,of[2]+(A()-.5)*.8]),x=nor(Math.abs(n[1])<.9?[n[2],0,-n[0]]:[1,0,0]),y=[n[1]*x[2]-n[2]*x[1],n[2]*x[0]-n[0]*x[2],n[0]*x[1]-n[1]*x[0]],r=.15+A()*.05,o=[c[0]+n[0]*R*.95,c[1]+n[1]*R*.8,c[2]+n[2]*R*.95],F=Math.floor(A()*15),k=H.v(o[0],o[1],o[2],n[0],n[1],n[2],[.92,.42,.52],F+.4),pt=(t,q,h)=>{const cx=Math.cos(t)*q,sx=Math.sin(t)*q;return H.v(o[0]+x[0]*cx+y[0]*sx+n[0]*h,o[1]+x[1]*cx+y[1]*sx+n[1]*h,o[2]+x[2]*cx+y[2]*sx+n[2]*h,n[0],n[1],n[2],[1.16,1.14,1.14],F+.6)};
      for(let i=0;i<5;i++){const t=i*1.2566,a=pt(t-.44,r*.86,.045),q=pt(t,r*1.06,.03),z=pt(t+.44,r*.86,.045);H.I.push(k,a,q,k,q,z)}}}
  H.capa=0}
const hecho=sd=>{const N=esqueleto(sd),C=new Hojas(),L=new Hojas(),R=new Hojas();ramas(C,N,.017,1);flores(C,N,sd,false);ramas(L,N,.05,1.1);flores(L,N,sd,true);ramas(R,N,.10,1.15);flores(R,N,sd,2);return{cerca:C.geo(true),lejos:L.geo(true),remoto:R.geo(true)}};
let _g=null;export const CEREZOS=()=>_g||(_g=[11,29].map(hecho));
let _m=null;export const SAKM=()=>{if(_m)return _m;_m=conHoja(windify(veg(hoja(new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0xffffff,vertexColors:true}),1),'flor'),{H:6.5,amp:.26,pow:2}),.06);_m.defines.VEG_A='';_m.userData.fijo=_m.userData.comp=true;return _m};
