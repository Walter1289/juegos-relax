/* Batch: acumula geometría procedural con COLOR POR VÉRTICE (sombreado plano) para fusionar edificios enteros en muy pocas llamadas de dibujo.
   Se usa en el castillo, el dragón y el festival. Todas las primitivas respetan la matriz actual (T/save/restore). */
import * as THREE from 'three';
const _c=new THREE.Color(),cc=new Map(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1);
export const rgb=h=>{if(Array.isArray(h))return h;let v=cc.get(h);if(!v){_c.set(h);v=[_c.r,_c.g,_c.b];cc.set(h,v)}return v};
/* variación de color (luminosidad ±a) determinista */
export const tint=(h,f)=>{const c=rgb(h);return[Math.min(1.4,c[0]*f),Math.min(1.4,c[1]*f),Math.min(1.4,c[2]*f)]};
const icoCache=new Map();
function ico(det){let g=icoCache.get(det);if(!g){g=new THREE.IcosahedronGeometry(1,det);g=g.index?g.toNonIndexed():g;icoCache.set(det,g)}return g}
/* Con índice: un cuadrilátero son 4 vértices y 2 triángulos (antes 6 vértices sueltos). La normal es la de la cara y se calcula al añadirla.
   bor: datos de sdf.js por vértice (posición en la cara y medias medidas) para que el sombreador dibuje la sillería */
export class Batch{
  constructor(){this.P=new Float32Array(1<<16);this.C=new Float32Array(1<<16);this.N=new Float32Array(1<<16);this.R=new Float32Array(1<<15);this.I=new Uint32Array(1<<16);this.B=null;this.n=0;this.ni=0;this.m=new THREE.Matrix4();this.st=[];this.ref=null}
  _grow(){for(const k of['P','C','N','R','B']){const a=this[k];if(!a)continue;const b=new Float32Array(a.length*2);b.set(a);if(k==='B')b.fill(99,a.length);this[k]=b}}
  _vert(x,y,z,nx,ny,nz,col,ru=-1){const n=this.n;if(n+3>this.P.length)this._grow();const P=this.P,C=this.C,N=this.N;P[n]=x;P[n+1]=y;P[n+2]=z;N[n]=nx;N[n+1]=ny;N[n+2]=nz;C[n]=col[0];C[n+1]=col[1];C[n+2]=col[2];this.R[n/3]=ru;this.n=n+3;return n/3}
  _tri(a,b,c){if(this.ni+3>this.I.length){const q=new Uint32Array(this.I.length*2);q.set(this.I);this.I=q}this.I[this.ni++]=a;this.I[this.ni++]=b;this.I[this.ni++]=c}
  save(){this.st.push(this.m.clone());return this}
  restore(){this.m=this.st.pop();return this}
  /* traslada, rota (YXZ) y escala la matriz actual */
  T(x=0,y=0,z=0,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx){_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sx,sy,sz);_m.compose(_p,_q,_s);this.m.multiply(_m);return this}
  /* ejecuta fn dentro de una transformación local */
  at(x,y,z,ry,fn,rx,rz,sc){this.save();this.T(x,y,z,ry||0,rx||0,rz||0,sc||1);fn(this);this.restore();return this}
  _cara(V,col,bor){col=rgb(col);const e=this.m.elements,k=V.length,W=[];let gx=0,gy=0,gz=0;for(const v of V){const x=e[0]*v[0]+e[4]*v[1]+e[8]*v[2]+e[12],y=e[1]*v[0]+e[5]*v[1]+e[9]*v[2]+e[13],z=e[2]*v[0]+e[6]*v[1]+e[10]*v[2]+e[14];W.push(x,y,z);gx+=x/k;gy+=y/k;gz+=z/k}
    /* normal de Newell: vale también para cuadriláteros un poco alabeados */
    let nx=0,ny=0,nz=0;for(let i=0;i<k;i++){const j=(i+1)%k,a=i*3,b=j*3;nx+=(W[a+1]-W[b+1])*(W[a+2]+W[b+2]);ny+=(W[a+2]-W[b+2])*(W[a]+W[b]);nz+=(W[a]-W[b])*(W[a+1]+W[b+1])}
    let g=false;if(this.ref){const r=this.ref,rx=e[0]*r[0]+e[4]*r[1]+e[8]*r[2]+e[12],ry=e[1]*r[0]+e[5]*r[1]+e[9]*r[2]+e[13],rz=e[2]*r[0]+e[6]*r[1]+e[10]*r[2]+e[14];g=nx*(gx-rx)+ny*(gy-ry)+nz*(gz-rz)<0}
    const l=(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)*(g?-1:1);nx/=l;ny/=l;nz/=l;const o=this.n/3;for(let i=0;i<k;i++){const q=this._vert(W[i*3],W[i*3+1],W[i*3+2],nx,ny,nz,col);if(bor){if(!this.B)this.B=new Float32Array(this.P.length/3*4).fill(99);this.B.set(bor[i],q*4)}}
    for(let i=1;i<k-1;i++)g?this._tri(o,o+i+1,o+i):this._tri(o,o+i,o+i+1);return this}
  tri(a,b,c,col){return this._cara([a,b,c],col)}
  /* referencia de orientación: punto INTERIOR (coord. locales) para orientar las caras hacia fuera */
  orient(r){this.ref=r;this.rw=null;return this}
  free(){this.ref=null;this.rw=null;return this}
  quad(a,b,c,d,col,bor){return this._cara([a,b,c,d],col,bor)}
  /* caja centrada en (cx,cy,cz); sb=false omite la cara inferior */
  box(w,h,d,col,cx=0,cy=0,cz=0,sb=true){col=rgb(col);const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2,o=this.ref;this.ref=null;
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);if(sb)this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);this.ref=o;return this}
  /* caja con base en y=cy (apoyada) */
  boxB(w,h,d,col,cx=0,cy=0,cz=0,sb=false){return this.box(w,h,d,col,cx,cy+h/2,cz,sb)}
  /* cilindro/cono con base en cy, eje Y; r1=0 -> cono */
  cyl(r0,r1,h,seg,col,cx=0,cy=0,cz=0,capB=false){col=rgb(col);const o=this.ref;this.ref=null;const pts=(r,y)=>{const a=[];for(let i=0;i<seg;i++){const t=i/seg*6.2832;a.push([cx+r*Math.cos(t),cy+y,cz+r*Math.sin(t)])}return a};
    const B=pts(r0,0),Tp=pts(r1,h);
    for(let i=0;i<seg;i++){const j=(i+1)%seg;if(r1<1e-4)this.tri(B[i],[cx,cy+h,cz],B[j],col);else this.quad(B[i],Tp[i],Tp[j],B[j],col)}
    if(r1>=1e-4)for(let i=0;i<seg;i++)this.tri([cx,cy+h,cz],Tp[(i+1)%seg],Tp[i],col);
    if(capB)for(let i=0;i<seg;i++)this.tri([cx,cy,cz],B[i],B[(i+1)%seg],col);this.ref=o;return this}
  /* esferoide (icosaedro) */
  ball(r,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,det=1){col=rgb(col);const g=ico(det),p=g.attributes.position,o=this.ref;this.ref=null;
    for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>[x+p.getX(i+k)*r*sx,y+p.getY(i+k)*r*sy,z+p.getZ(i+k)*r*sz]);this.tri(v[0],v[1],v[2],col)}this.ref=o;return this}
  /* geometría arbitraria de three (con o sin índice) */
  geo(g,col){col=rgb(col);const p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,o=this.ref;this.ref=null;
    const v=i=>{const k=ix?ix.getX(i):i;return[p.getX(k),p.getY(k),p.getZ(k)]};for(let i=0;i<n;i+=3)this.tri(v(i),v(i+1),v(i+2),col);this.ref=o;return this}
  /* superficie entre anillos (arrays de puntos [x,y,z] del mismo tamaño); colf(i,j)->color */
  loft(rings,colf,closed=true){const R=rings.length,N=rings[0].length;
    for(let j=0;j<R-1;j++)for(let i=0;i<(closed?N:N-1);i++){const i2=(i+1)%N;this.quad(rings[j][i],rings[j+1][i],rings[j+1][i2],rings[j][i2],rgb(typeof colf==='function'?colf(i,j):colf))}return this}
  count(){return this.ni/3}
  /* añade una talla (escultura.js) con su normal suave y su color; tinte: multiplica el color */
  malla(g,sc=1,tinte=1){const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.color,ix=g.index,v=new THREE.Vector3(),w=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(this.m),ru=g.attributes.aRug,o=this.n/3;
    for(let i=0;i<p.count;i++){v.set(p.getX(i)*sc,p.getY(i)*sc,p.getZ(i)*sc).applyMatrix4(this.m);w.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();this._vert(v.x,v.y,v.z,w.x,w.y,w.z,[c.getX(i)*tinte,c.getY(i)*tinte,c.getZ(i)*tinte],ru?ru.getX(i):.7)}
    for(let i=0;i<ix.count;i+=3)this._tri(o+ix.getX(i),o+ix.getX(i+1),o+ix.getX(i+2));return this}
  /* crea la malla (sin fusionar luego: userData.noMerge) */
  mesh(mat){const N=this.n,nv=N/3,g=new THREE.BufferGeometry(),A=(a,t)=>new THREE.BufferAttribute(a,t);g.setAttribute('position',A(this.P.slice(0,N),3));
    /* rugosidad por material, deducida del color: oro pulido, teja y laca satinadas, madera, piedra y cal mates. Las tallas traen la suya */
    if(mat.isMeshToonMaterial){const C=this.C,ru=new Float32Array(nv);for(let i=0;i<nv;i++){if(this.R[i]>=0){ru[i]=this.R[i];continue}const r=C[i*3],g2=C[i*3+1],b=C[i*3+2],mx=Math.max(r,g2,b),mn=Math.min(r,g2,b);
      ru[i]=r>.45&&g2>.28&&b<r*.45?.3:r>g2*2.4&&r>.1?.42:mx-mn<.08&&mx<.12?.5:mx>.6?.93:mx-mn<.06?.82:.7}
      g.setAttribute('aRug',A(ru,1));mat.defines=Object.assign({},mat.defines,{RUG:''});if(this.B){g.setAttribute('aBor',A(this.B.slice(0,nv*4),4));mat.defines.SDF=''}}
    g.setAttribute('normal',A(this.N.slice(0,N),3));g.setAttribute('color',A(this.C.slice(0,N),3));g.setAttribute('uv',A(new Float32Array(nv*2),2));g.setIndex(A(this.I.slice(0,this.ni),1));
    this.P=this.C=this.N=this.R=this.I=this.B=null;g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.userData.noMerge=true;return m}
}
