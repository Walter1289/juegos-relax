/* niebla.js — niebla volumétrica ligera, compartida por materiales, agua, cielo y montañas de los dos juegos.
   En vez de una pasada aparte con decenas de pasos por píxel, cada rayo cámara→superficie se integra en tres tramos (3–12, 12–38 y 38–98 m):
   una lectura de ruido por tramo, con densidad que cae con la altura. Las muestras están a distancia fija de la cámara, así que la niebla
   se desliza al avanzar y no nada pegada a los objetos. Los faroles cercanos la iluminan con la integral exacta de una luz puntual sobre el rayo. */
import * as THREE from 'three';
import {NU} from './noise.js';
import {FAROL} from './relieve.js';
/* nvA: x densidad por metro, y altura en que cae a 1/e, z tiempo de deriva, w 0 = jirones … 1 = pareja
   nvB: x altura de la base, y escala del ruido, z fuerza de los faroles en la niebla, w 1 = omite el tramo cercano · nvC: color (lineal) */
export const NV={A:{value:new THREE.Vector4(0,2.6,0,0)},B:{value:new THREE.Vector4(0,.0105,0,0)},C:{value:new THREE.Color()}};
export const NVU={noiseTex:NU,farol:FAROL,nvA:NV.A,nvB:NV.B,nvC:NV.C};
export const NVPARS=`
#ifndef U_RUIDO
#define U_RUIDO
uniform sampler2D noiseTex;
#endif
#ifndef U_FAROL
#define U_FAROL
uniform vec4 farol[4];
#endif
#ifndef U_NIEBLA
#define U_NIEBLA
uniform vec4 nvA,nvB;uniform vec3 nvC;
float nvCapa(vec3 p,vec2 v){float a=abs(p.y-nvB.x)/nvA.y;/* abs: en el espejo del agua la bruma también está del otro lado */if(a>4.5)return 0.;float h=exp(-a)-.0111;float n=textureLod(noiseTex,p.xz*nvB.y+v*nvA.z,0.).r;return h*mix(smoothstep(.43,.7,n),.62,nvA.w);}
float nieblaVol(vec3 ro,vec3 rd,float L){if(nvA.x<.0005)return 0.;
 float s=0.;if(nvB.w<.99)s=nvCapa(ro+rd*min(8.,L),vec2(.0019,.0011))*clamp((L-3.)/9.,0.,1.)*5.*(1.-nvB.w);
 if(L>12.)s+=nvCapa(ro+rd*min(24.,L),vec2(.0013,-.0007))*clamp((L-12.)/26.,0.,1.)*26.;
 if(L>38.)s+=nvCapa(ro+rd*min(65.,L),vec2(-.0009,.0006))*clamp((L-38.)/60.,0.,1.)*60.;
 return 1.-exp(-s*nvA.x);}
float nvFarol(vec3 ro,vec3 rd,float L){float r=0.;if(nvB.z>.001)for(int i=0;i<4;i++){if(farol[i].w>.01){vec3 q=ro-farol[i].xyz;float b=dot(rd,q),d2=dot(q,q)-b*b;/* solo rayos que pasan a menos de 8 m del farol */if(d2<64.){float s=inversesqrt(max(d2,.12));float u=(L+b)*s,w=b*s;r+=farol[i].w*s*atan(u-w,1.+u*w)*(1.-d2/64.);/* resta de dos arcotangentes en una sola */}}}return r*nvB.z;}
#endif
`;
/* para materiales sin niebla propia (macizos): añade solo la capa volumétrica */
/* PIE: desde un mirador alto, el pie de los macizos se pierde en un mar de bruma; si no, la loma del fondo (ya del color de la niebla) los corta con un borde duro */
export const PIE={value:0};
export function conNiebla(m){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,NVU,{nvPie:PIE});
  sh.vertexShader='varying vec3 vNW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvNW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='varying vec3 vNW;uniform float nvPie;\n'+NVPARS+sh.fragmentShader.replace('#include <opaque_fragment>','{vec3 nd=vNW-cameraPosition;float nl=length(nd);outgoingLight=mix(outgoingLight,nvC,nieblaVol(cameraPosition,nd/nl,nl));outgoingLight=mix(outgoingLight,nvC/1.12,nvPie*(1.-smoothstep(34.,92.,vNW.y)));}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'niebla';return m}
