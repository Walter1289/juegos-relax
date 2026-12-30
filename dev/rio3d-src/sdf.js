/* sdf.js — detalle por campos de distancia con signo (SDF): en vez de pintar una grieta en una textura se guarda a qué distancia está la más cercana.
   Con esa distancia el sombreador dibuja el corte nítido a cualquier tamaño, bisela sus cantos, los oscurece por dentro y lo apaga antes de que titile.
   · Roca: red de fracturas (dos escalas de Voronoi exacto, con zonas intactas) en una textura que se repite; se suma a la capa «roca» de pbr.js
   · Piezas de caja (bx): aBor = (posición en la cara, media anchura, media altura) en metros. La distancia al canto es exacta: canto gastado, algo más claro.
     Ancho negativo = muro de sillería: hiladas a matajunta con cada bloque de un tono, distancia a la junta y bisel
   Todo sale de unos pocos números por vértice y una textura de 256: ni geometría ni órdenes de dibujo nuevas. */
import * as THREE from 'three';
const az=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const mod=(a,n)=>((a%n)+n)%n;
/* distancia al borde entre celdas de Voronoi (repetible), en unidades de textura */
function borde(u,v,n,s){const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y);let m=9,mx=0,my=0;const P=(i,j)=>{const a=mod(ix+i,n),b=mod(iy+j,n);return[i+.15+.7*az(a,b,s)-(x-ix),j+.15+.7*az(a,b,s+5)-(y-iy)]};
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P(i,j),d=q[0]*q[0]+q[1]*q[1];if(d<m){m=d;mx=q[0];my=q[1]}}
  let e=9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const q=P(i,j),dx=q[0]-mx,dy=q[1]-my,l=Math.hypot(dx,dy);if(l>1e-4)e=Math.min(e,(.5*(q[0]+mx)*dx+.5*(q[1]+my)*dy)/l)}return e/n}
const W=6.28318,on=(u,v,a,b,c)=>Math.sin(W*(a*u+b*v)+c);
let _t=null;export const SDFT={value:null};
export function texSDF(){if(_t)return _t;const N=256,d=new Uint8Array(N*N*4),b=v=>Math.max(0,Math.min(255,Math.round(v*255)));
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let u=x/N,v=y/N;const w1=on(u,v,1,1,.4)*.7+on(u,v,-1,3,1.9)*.3+on(u,v,5,-4,.8)*.16,w2=on(u,v,1,-2,2.6)*.5+on(u,v,3,1,.2)*.3+on(u,v,4,6,3.1)*.16;
    const U=u+w1*.028,V=v+w2*.028,m1=on(u,v,1,1,.7)+on(u,v,2,-1,2.2)*.8+on(u,v,-1,2,4)*.6,m2=on(u,v,2,1,3.3)+on(u,v,-1,2,1.1)*.8;
    const a=borde(U,V*.999,4,3)+Math.max(0,m1+.55)*.034,c=borde(U+w2*.01,V+w1*.01,11,7)+Math.max(0,m2+.5)*.022+Math.max(0,m1)*.01,o=(y*N+x)*4;
    d[o]=b(a/.06);d[o+1]=b(c/.03);d[o+2]=b(.5+.25*(on(u,v,3,2,0)+on(u,v,-4,5,1)*.6+on(u,v,9,-7,2)*.4));d[o+3]=255}
  const mr=Math.random;Math.random=()=>.314159;try{_t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat)}finally{Math.random=mr}
  _t.wrapS=_t.wrapT=THREE.RepeatWrapping;_t.magFilter=THREE.LinearFilter;_t.minFilter=THREE.LinearMipmapLinearFilter;_t.generateMipmaps=true;_t.anisotropy=4;_t.needsUpdate=true;SDFT.value=_t;return _t}
texSDF();
/* ---------- roca: se inserta en pbr.js justo tras leer la capa (u, vgX, vgY en unidades VEG; vgT = normal.rg, hueco.b, tono.a) ---------- */
export const ROCA_SDF=`
#ifndef SIN_SDF
 if(vL>4.5&&vL<5.5){vec2 um=u/(VEG*4.4),dX=vgX/(VEG*4.4),dY=vgY/(VEG*4.4);float px=max(length(dX),length(dY))*4.4,fd=1.-smoothstep(.035,.13,px);
  if(fd>0.){const float E=.0045;float lo=max(0.,log2(px*58.2)-.5);vec4 s0=textureLod(sdfT,um,lo);vec2 s1=textureLod(sdfT,um+vec2(E,0.),lo).rg,s2=textureLod(sdfT,um+vec2(0.,E),lo).rg;
   /* metros a la fractura mayor y a la menor */
   float d1=s0.r*.264,d2=s0.g*.132,w1=.003+.02*s0.b*s0.b,w2=.004+.006*(1.-s0.b);
   float k1=1.-smoothstep(w1,w1+.008+px*1.2,d1),k2=(1.-smoothstep(w2,w2+.006+px*1.2,d2))*.6*(1.-smoothstep(.012,.05,px)),b1=(1.-smoothstep(w1,w1+.075,d1)),b2=(1.-smoothstep(w2,w2+.03,d2))*.5;
   vec2 g1=vec2(s1.r-s0.r,s2.r-s0.r)*14.,g2=vec2(s1.g-s0.g,s2.g-s0.g)*8.;
   vgT.rg=clamp(vgT.rg-(g1*b1*.34+g2*b2*.22)*fd,0.,1.);   /* el canto se vence hacia la grieta */
   float hu=clamp(k1+k2,0.,1.)*fd;vgT.b=mix(vgT.b*(1.+.12*b1*(1.-k1)*fd),.2,hu*.7);diffuseColor.rgb*=1.-.3*hu;}}
#endif
`;
/* ---------- cajas ---------- */
const SC=THREE.ShaderChunk;
SC.common+='\n#if defined(TOON)&&defined(SDF)\nvarying vec4 vBo;\n#endif\n';
SC.color_pars_vertex+='\n#if defined(TOON)&&defined(SDF)\nattribute vec4 aBor;\n#endif\n';
SC.begin_vertex+='\n#if defined(TOON)&&defined(SDF)\n vBo=aBor;\n#endif\n';
SC.color_pars_fragment+='\n#if defined(TOON)&&defined(SDF)\n#ifndef U_SDF\n#define U_SDF\nuniform sampler2D sdfT;\n#endif\nvec2 sdG=vec2(0.);float sdN(float a){return fract(sin(a*91.17)*4375.85);}\n#endif\n';
SC.color_fragment+=`
#if defined(TOON)&&defined(SDF)&&!defined(SIN_SDF)
vec2 sdX=dFdx(vBo.xy),sdY=dFdy(vBo.xy);float px=max(length(sdX),length(sdY)),sdW=min(.05,min(abs(vBo.z),vBo.w)*.3);
/* de lejos el canto mide menos de un píxel: ni se lee la textura (en sillería sí, por el tono de cada bloque) */
if(abs(vBo.z)<98.&&(vBo.z<0.||px<sdW*3.48)){vec2 B=abs(vBo.zw),q=vBo.xy;
 vec3 no=textureLod(sdfT,q*.41+B*3.1,max(0.,log2(px*105.)-.5)).rgb;   /* nivel a mano: textureGrad va a un cuarto de velocidad en muchas GPU de móvil */
 vec2 e=B-abs(q);float d=min(e.x,e.y),w=sdW*(.55+.9*no.b),fd=1.-smoothstep(w*.6,w*2.4,px);
 vec2 g=e.x<e.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y));float k=(1.-smoothstep(0.,w,d))*fd;
 sdG=g*k*.75;diffuseColor.rgb*=1.+.13*k*(.4+no.b);
 if(vBo.z<0.){   /* sillería */
  float gr=B.y>3.?2.1:1.,al=.46*gr,y=(q.y+B.y)/al,f=floor(y),an=(.72+.5*sdN(f+3.))*gr,x=(q.x+(no.r-.5)*.02)/an+sdN(f)*7.,c=floor(x);vec2 l=vec2(min(fract(x),1.-fract(x))*an,min(fract(y),1.-fract(y))*al)+(no.g-.5)*.014*gr;
  float j=min(l.x,l.y),fj=1.-smoothstep(.03*gr,.12*gr,px),kj=(1.-smoothstep(.008,.02+px,j))*fj,bj=(1.-smoothstep(.012*gr,.075*gr,j))*fj;
  vec2 gj=l.x<l.y?vec2(fract(x)<.5?-1.:1.,0.):vec2(0.,fract(y)<.5?-1.:1.);sdG=mix(sdG,gj*.7,bj);
  float to=sdN(c*1.7+f*5.3);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.84,.87,.9),vec3(1.1,1.06,.98),to),mix(.35,1.,fj))*(1.-.5*kj);}
}
#endif
`;
SC.normal_fragment_maps+=`
#if defined(TOON)&&defined(SDF)
if(abs(sdG.x)+abs(sdG.y)>.001){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,normal),r0=cross(normal,a);vec2 ux=dFdx(vBo.xy),uy=dFdy(vBo.xy);
 vec3 T=r1*ux.x+r0*uy.x,Bt=r1*ux.y+r0*uy.y;float m=max(dot(T,T),dot(Bt,Bt));if(m>0.)normal=normalize(normal+(T*sdG.x+Bt*sdG.y)*inversesqrt(m)*faceDirection);}
#endif
`;
/* aBor de una caja w×h×d: seis caras seguidas (así las ordenan BoxGeometry y RoundedBoxGeometry). muro: caras verticales de sillería */
export function bordes(g,w,h,d,muro){const p=g.attributes.position,n=p.count,A=new Float32Array(n*4),c=n/6,fino=Math.min(w,h,d)<.07;
  for(let i=0;i<n;i++){const f=Math.floor(i/c),x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=f<2?[z,y,d/2,h/2]:f<4?[x,z,w/2,d/2]:[x,y,w/2,h/2];if(fino||q[2]<.05||q[3]<.05){A[i*4+2]=A[i*4+3]=99;continue}
    A[i*4]=q[0];A[i*4+1]=q[1];A[i*4+2]=muro&&(f<2||f>3)?-q[2]:q[2];A[i*4+3]=q[3]}
  g.setAttribute('aBor',new THREE.BufferAttribute(A,4));return g}
