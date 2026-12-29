/* sombrabote.js — sombras suaves de la canoa, calculadas y no leídas de un mapa: la canoa se mueve cada fotograma y el mapa va unos por detrás.
   Todo ocurre en el sistema de la canoa: se sigue el rayo hacia la luz y se mira qué lo tapa.
   · dentro (BOTE 1): las bordas y el lanchero dan sombra sobre tablas y bancos · lanchero (BOTE 2): su sombrero le cubre hombros y regazo
   · agua: la silueta del casco y del lanchero. */
import * as THREE from 'three';
export const BO={M:{value:new THREE.Matrix4()},L:{value:new THREE.Vector4(0,1,0,0)},R:{value:new THREE.Vector4(0,.57,.55,0)}};
export const BOU={boM:BO.M,boL:BO.L,boR:BO.R};
export const BOGLSL=`
#ifndef U_BOTE
#define U_BOTE
uniform mat4 boM;uniform vec4 boL,boR;   /* L: hacia la luz y fuerza · R: asiento del lanchero y si se ve */
 float boW(float u){return .95*(u<.3?.62+.14*sin(u*5.236):max(.03,.76*pow(max(0.,1.-pow(max(u-.3,0.)/.7,2.2)),.65)));}
 float boH(float u){float a=1.-u,b=max(0.,(u-.55)/.45);return .46+.14*a*a*a+.64*pow(b,2.6);}
 float boU(float z){return (1.4-z)/4.8;}
 /* silueta del casco a la altura de la borda: >0 dentro */
 float boD(vec2 q){float u=boU(q.y);return min(boW(clamp(u,0.,1.))-abs(q.x),min(u,1.-u)*4.8);}
 float boCuerpo(vec3 p,vec3 l){if(boR.w<.01)return 0.;vec2 c=boR.xz-p.xz;float hh=max(dot(l.xz,l.xz),.0004),t=dot(c,l.xz)/hh;if(t<0.)return 0.;
  float y=p.y+l.y*t,d=length(c-l.xz*t),s=(1.-smoothstep(.1,.34,d))*smoothstep(.42,.62,y)*(1.-smoothstep(1.15,1.4,y));   /* torso y cabeza */
  t=(1.42-p.y)/l.y;return max(s,t>0.?1.-smoothstep(.3,.56,length(c-l.xz*t)):0.)*boR.w;}   /* sombrero */
 float sombraDentro(vec3 w){vec3 p=(boM*vec4(w,1.)).xyz;float u=boU(p.z);if(boL.w<.01||u<-.02||u>1.02||abs(p.x)>1.05)return 1.;vec3 l=vec3(boL.x,max(boL.y,.16),boL.z);float uc=clamp(u,0.,1.),h=boH(uc),s=0.;
  if(p.y<h){float k=-.2+.34*pow(max(0.,(uc-.6)/.4),2.)+.08*(1.-uc)*(1.-uc),f=clamp((p.y-k)/(h-k),0.,1.),b=boW(uc)*.95*(1.-exp(-9.*f))*(.86+.2*f);
   float in_=smoothstep(0.,.045,b-abs(p.x));   /* la cara de fuera del casco no la tapan sus propias bordas */
   if(in_>.0){vec3 q=p+l*(h-p.y)/l.y;q=p+l*max(boH(clamp(boU(q.z),0.,1.))-p.y,0.)/l.y;float bl=.05+.22*(h-p.y);s=(1.-smoothstep(-bl,bl,boD(q.xz)))*in_;}}
  return 1.-max(s,boCuerpo(p,l))*boL.w;}
 float sombraKasa(vec3 w){vec3 p=(boM*vec4(w,1.)).xyz;if(boL.w<.01||abs(p.x)>1.2||p.z>1.8||p.z<-1.2||p.y>1.38)return 1.;vec3 l=vec3(boL.x,max(boL.y,.16),boL.z);
  return 1.-(1.-smoothstep(.36,.5,length(boR.xz-p.xz-l.xz*(1.42-p.y)/l.y)))*boL.w*boR.w;}
 float sombraCasco(vec3 w){vec3 p=(boM*vec4(w,1.)).xyz;if(boL.w<.01||dot(p.xz,p.xz)>90.)return 1.;vec3 l=vec3(boL.x,max(boL.y,.2),boL.z);vec2 k=l.xz/l.y;p.y=0.;
  float s=max(smoothstep(-.1,.1,boD(p.xz+k*.12)),max(smoothstep(-.16,.12,boD(p.xz+k*.3)),smoothstep(-.22,.12,boD(p.xz+k*.5))));return 1.-max(s,boCuerpo(p,l)*.85)*boL.w;}
#endif
`;
const D=new THREE.Vector3(),Mi=new THREE.Matrix3();
/* bote: grupo de la canoa · hacia: dirección de la luz en el mundo · k: fuerza de las sombras · visible: lanchero a la vista (0..1) */
export function boteSombra(bote,hacia,k,visible){bote.updateMatrixWorld();BO.M.value.copy(bote.matrixWorld).invert();D.copy(hacia).transformDirection(BO.M.value);BO.L.value.set(D.x,D.y,D.z,k);BO.R.value.w+=((visible?1:0)-BO.R.value.w)*.2}
/* n: 1 piezas de la canoa, 2 lanchero. Los materiales compartidos con otros se separan */
const copias=new Map();
export function marcaBote(o,n){o.traverse(m=>{if(!m.isMesh||!m.material.isMeshToonMaterial)return;m.receiveShadow=true;const k=m.material.uuid+n;let c=copias.get(k);if(!c){c=m.material.clone();c.defines=Object.assign({},m.material.defines,{BOTE:n});copias.set(k,c)}m.material=c})}
