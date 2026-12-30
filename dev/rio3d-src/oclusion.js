/* oclusion.js — ambient occlusion por volumen.
   SSAO pediría dibujar la escena dos veces y varias lecturas por píxel: demasiado para un teléfono. Como los edificios no se mueven, aquí se
   precalcula: cada lugar se convierte en una rejilla 3D («¿hay algo aquí?»), se difumina y se sube como textura 3D pequeña (1 byte por celda).
   El sombreador mira esa rejilla un poco por delante de la superficie, en dos escalas (contacto y amplia): si está ocupada, llega menos luz del cielo.
   Son dos lecturas, sin pasadas extra, y sirve también al terreno: las casas y los faroles «asientan» sobre el suelo.
   Solo hay un volumen activo a la vez (el lugar más cercano); al cambiar se funde. Se calcula a trozos para no trabar el juego. */
import {avanza} from './traza.js';
import * as THREE from 'three';
const uuid=fn=>{const mr=Math.random;let q=.4217;Math.random=()=>(q=(q*997.13+.731)%1);try{return fn()}finally{Math.random=mr}};
const tex3=(d,w,h,p,mip)=>uuid(()=>{const t=new THREE.Data3DTexture(d,w,h,p);t.format=THREE.RedFormat;t.unpackAlignment=1;t.wrapS=t.wrapT=t.wrapR=THREE.ClampToEdgeWrapping;t.magFilter=THREE.LinearFilter;
  t.minFilter=mip?THREE.LinearMipmapNearestFilter:THREE.LinearFilter;t.generateMipmaps=!!mip;t.needsUpdate=true;return t});
const NADA=tex3(new Uint8Array(1),1,1,1,false);
/* aoV volumen · aoM mundo→coordenadas 0..1 del volumen · aoP: x fuerza, y tamaño de celda en metros, z parte que oscurece la luz directa */
export const AO={V:{value:NADA},M:{value:new THREE.Matrix4()},P:{value:new THREE.Vector4(0,.5,.6,.62)}};
export const aoOpc={on:true};

/* voxeliza las mallas de root dentro de la caja (marco local de root) y difumina. Generador: cede el paso cada pocos miles de muestras */
export function* volumen(root,box,cel,usar){
  const nx=Math.ceil((box.max.x-box.min.x)/cel),ny=Math.ceil((box.max.y-box.min.y)/cel),nz=Math.ceil((box.max.z-box.min.z)/cel),V=new Float32Array(nx*ny*nz);
  const inv=new THREE.Matrix4(),m=new THREE.Matrix4(),x0=box.min.x,y0=box.min.y,z0=box.min.z,x1=box.max.x,y1=box.max.y,z1=box.max.z,ic=1/cel;
  root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert();const L=[];root.traverse(o=>{if(usar(o))L.push(o)});let cnt=0;yield;
  /* Todo en números sueltos: con Vector3 y fromBufferAttribute el castillo se llevaba varios segundos de trabajo, a 4 ms por cuadro durante todo su tramo.
     Los vértices se pasan una sola vez al marco del volumen (cada uno lo usan unos seis triángulos) */
  for(const o of L){m.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position,ix=o.geometry.index,n=o.userData.lod?o.userData.lod.n:ix?ix.count:p.count,I=ix&&ix.array,e=m.elements,N=p.count,Q=new Float32Array(N*3);
    const A=p.isInterleavedBufferAttribute||p.normalized?null:p.array,q=p.itemSize;
    for(let i=0;i<N;i++){const x=A?A[i*q]:p.getX(i),y=A?A[i*q+1]:p.getY(i),z=A?A[i*q+2]:p.getZ(i),j=i*3;
      Q[j]=e[0]*x+e[4]*y+e[8]*z+e[12];Q[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Q[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];if((i&16383)===16383)yield}
    cnt+=N/4;
    for(let i=0;i<n;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c=(I?I[i+2]:i+2)*3,ax=Q[a],ay=Q[a+1],az=Q[a+2],bx=Q[b],by=Q[b+1],bz=Q[b+2],dx=Q[c],dy=Q[c+1],dz=Q[c+2];
      if(ax<x0&&bx<x0&&dx<x0||ax>x1&&bx>x1&&dx>x1||ay<y0&&by<y0&&dy<y0||ay>y1&&by>y1&&dy>y1||az<z0&&bz<z0&&dz<z0||az>z1&&bz>z1&&dz>z1){cnt++;if(cnt>16000){cnt=0;yield}continue}
      const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-ax,vy=dy-ay,vz=dz-az,wx=vx-ux,wy=vy-uy,wz=vz-uz,
        k=Math.min(160,Math.ceil(Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,wx*wx+wy*wy+wz*wz))/(cel*.8)));
      if(!(k>0))continue;const ik=1/k;
      for(let s=0;s<=k;s++)for(let t=0;t<=k-s;t++){const x=Math.floor((ax+(ux*s+vx*t)*ik-x0)*ic),y=Math.floor((ay+(uy*s+vy*t)*ik-y0)*ic),z=Math.floor((az+(uz*s+vz*t)*ik-z0)*ic);
        if(x>=0&&y>=0&&z>=0&&x<nx&&y<ny&&z<nz)V[(z*ny+y)*nx+x]=1}
      cnt+=k*k+4;if(cnt>16000){cnt=0;yield}}}
  /* difuminado separable 1-2-1 */
  const W=new Float32Array(V.length);let src=V,dst=W;
  for(const [st,len] of[[1,nx],[nx,ny],[nx*ny,nz]]){
    const pl=st*len;for(let o=0;o<src.length;o+=pl){for(let q=0;q<len;q++){const j=o+q*st,l=q?-st:0,r=q<len-1?st:0;for(let i=j;i<j+st;i++)dst[i]=(src[i+l]+src[i]*2+src[i+r])*.25}
      if((cnt+=pl)>60000){cnt=0;yield}}
    [src,dst]=[dst,src]}
  yield;const d=new Uint8Array(src.length);for(let i=0;i<d.length;i++)d[i]=Math.min(255,src[i]*255);
  const M=new THREE.Matrix4().makeScale(1/(nx*cel),1/(ny*cel),1/(nz*cel)).multiply(new THREE.Matrix4().makeTranslation(-box.min.x,-box.min.y,-box.min.z)).multiply(inv);
  return{t:tex3(d,nx,ny,nz,true),M,cel}}

/* caja de un lugar: centrada en donde hay más superficie construida, no en su punto de origen */
function* cajaDe(g,usar,R,H){const xs=[],ys=[],zs=[],m=new THREE.Matrix4(),inv=new THREE.Matrix4(),p=new THREE.Vector3();g.updateWorldMatrix(true,true);inv.copy(g.matrixWorld).invert();
  const L=[];g.traverse(o=>{if(usar(o))L.push(o)});for(const o of L){yield;m.multiplyMatrices(inv,o.matrixWorld);const q=o.geometry.attributes.position,st=Math.max(3,Math.floor(q.count/1500));for(let i=0;i<q.count;i+=st){p.fromBufferAttribute(q,i).applyMatrix4(m);xs.push(p.x);ys.push(p.y);zs.push(p.z)}}
  yield;const X=Float32Array.from(xs).sort();yield;const Yo=Float32Array.from(ys).sort();yield;const Z=Float32Array.from(zs).sort();   /* ordenadas una vez, con orden numérico nativo: antes cada percentil volvía a ordenar (40 ms) */
  yield;
  if(xs.length<20)return null;const q=(a,k)=>a[Math.floor((a.length-1)*k)];
  const eje=a=>{const lo=q(a,.02),hi=q(a,.98);if(hi-lo<2*R-3)return[(lo+hi)/2-Math.min(R,(hi-lo)/2+1.5),(lo+hi)/2+Math.min(R,(hi-lo)/2+1.5)];const c=q(a,.5);return[c-R,c+R]};
  const[x0,x1]=eje(X),[z0,z1]=eje(Z),y0=q(Yo,.03)-1;return new THREE.Box3(new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,Math.min(y0+H,q(Yo,.99)+1),z1))}

const fija=o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.noMerge||!o.geometry.attributes.position)return false;const m=o.material;return m.isMeshToonMaterial&&!m.transparent};
let act=null,job=null,jobG=null;
/* Río: elige el lugar más cercano a la cámara, prepara su volumen y lo funde */
export function aoRio(dt,lugares,cam){
  let g=null,dm=95;for(const q of lugares){if(q.userData.job||q.userData.cas)continue;const d=Math.abs(q.position.z-cam.position.z);if(d<dm){dm=d;g=q}}
  if(job){const r=avanza(job,'oclusión',2);if(r.done){if(jobG.parent)jobG.userData.ao=r.value||0;else if(r.value)r.value.t.dispose();job=jobG=null}}
  else if(g&&g.userData.ao===undefined){jobG=g;job=(function*(){const b=yield* cajaDe(g,fija,28,16);yield;return b?yield* volumen(g,b,.5,fija):0})()}
  const P=AO.P.value,q=g&&g.userData.ao?g:null;
  if(act&&!act.userData.ao)act=null;
  if(q!==act){P.x-=dt*2;if(P.x<=0||!act){P.x=0;act=q;if(q){AO.V.value=q.userData.ao.t;AO.M.value.copy(q.userData.ao.M);P.y=q.userData.ao.cel}else AO.V.value=NADA}}
  else P.x+=((act&&aoOpc.on?1:0)-P.x)*Math.min(1,dt*2)}
export function aoSuelta(g){const a=g.userData.ao;if(!a)return;if(AO.V.value===a.t){AO.V.value=NADA;AO.P.value.x=0}a.t.dispose();g.userData.ao=0}
/* Cabaña: un solo volumen fino; se rehace cuando se repara o coloca algo (nueva=true) */
let cjob=null,cact=null,pend=false;export const aoCambio=()=>{pend=true};
export function aoCabana(dt,raiz,box,cel,usar){
  if(pend&&!cjob){pend=false;cjob=volumen(raiz,box,cel,usar)}
  if(cjob){const r=avanza(cjob,'oclusión');if(r.done){cjob=null;const v=r.value;AO.V.value=v.t;AO.M.value.copy(v.M);AO.P.value.y=cel;AO.P.value.z=.55;AO.P.value.w=.28;if(cact)cact.t.dispose();cact=v}}
  AO.P.value.x+=((cact&&aoOpc.on?1:0)-AO.P.value.x)*Math.min(1,dt*2)}

/* ---------- sombreador (materiales toon con niebla) ---------- */
const SC=THREE.ShaderChunk,ON='#if defined(TOON)&&defined(USE_FOG)\n';
SC.lights_toon_pars_fragment=ON+`uniform sampler3D aoV;uniform mat4 aoM;uniform vec4 aoP;
#endif
`+SC.lights_toon_pars_fragment;
SC.lights_fragment_end+='\n'+ON+`#ifdef CUARTO
reflectedLight.directDiffuse=reflectedLight.indirectDiffuse=vec3(0.);   /* cuarto cerrado con su luz horneada en los vértices: ni sol ni cielo */
#endif
#ifdef DENTRO
reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.80,.56)*DENTRO;   /* luz de una habitación: papel de las ventanas, fuego y lámparas rebotando */
#endif
#ifndef SIN_AO
if(aoP.x>.01){vec3 aw=cameraPosition+vFogWP;vec3 a0=(aoM*vec4(aw,1.)).xyz;
 vec3 bd=smoothstep(vec3(0.),vec3(.07),a0)*smoothstep(vec3(0.),vec3(.07),1.-a0);float dn=bd.x*bd.y*bd.z*aoP.x;
 if(dn>.01){vec3 an=mat3(aoM)*(normalize((vec4(normal,0.)*viewMatrix).xyz)*aoP.y);float o1=textureLod(aoV,a0+an*1.55,0.).r,o2=textureLod(aoV,a0+an*4.2,2.).r;
  float ao=1.-dn*min(.62,.62*smoothstep(.04,.75,o1)+.8*smoothstep(.03,.42,o2));
  /* sombra fría y suave, como una aguada: no baja a negro */
  vec3 tin=mix(vec3(.74,.74,.98),vec3(1.),ao)*ao;
  reflectedLight.indirectDiffuse*=tin;reflectedLight.directDiffuse*=mix(vec3(1.),tin,aoP.z);}}
#endif
#endif
`;
