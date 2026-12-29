/* water.js — el agua del Río 3D en el valle de la cabaña: refleja el cielo (degradado, nubes, sol y luna), vetas de corriente que serpentean,
   rachas del viento y niebla con resplandor. Mismo sombreador que el Río (sin fuegos artificiales); los bordes de la cinta se desvanecen en la orilla. */
import {AEREA} from '../atmosfera.js';
import {RFU,RFGLSL} from '../reflejo.js';
import * as THREE from 'three';
import {SU,SKYGLSL} from '../rio/skyfx.js';
import {FU,DITHER} from '../fogfx.js';
import {WNGLSL} from '../noise.js';
import {NVPARS,NVU} from '../niebla.js';
export const WU={...SU,t:{value:0},ruf:{value:0},...NVU,...RFU,deep:{value:new THREE.Color('#5a8f9c')},shallow:{value:new THREE.Color('#a3c8c4')},fog:{value:new THREE.Color()},
  lDir:{value:new THREE.Vector3(0,1,0)},lCol:{value:new THREE.Color()},fogN:{value:40},fogF:{value:240},fogSunDir:FU.sunDir,fogSunCol:FU.sunCol,fogMisc:FU.misc};
export function makeWater(geo){
  return new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,
    vertexShader:'varying vec3 vW;varying float vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=uv.x;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`varying vec3 vW;varying float vU;uniform float t,fogN,fogF,ruf;uniform vec3 deep,shallow,fog,lDir,lCol,fogSunDir,fogSunCol,atC;uniform vec4 fogMisc;
  ${SKYGLSL}
  ${NVPARS}${RFGLSL}${WNGLSL}
  void main(){
    vec3 wz=texture2D(cloudTex,vW.xz*.011+vec2(t*.0035,-t*.006)).rgb;
    vec2 p=vW.xz+(wz.rg-.5)*5.;
    float gu=clamp(smoothstep(.5,.78,texture2D(cloudTex,vW.xz*.0045+vec2(t*.007,t*.011)).b)*.85+ruf*.7,0.,1.2);
    float dx=cos(p.x*.35+t*.8)*.05+cos(p.x*.9+p.y*.6-t*1.3)*.03+cos(p.y*.25+t*.5)*.03+cos(p.x*2.1+p.y*1.3+t*1.9)*.012;
    float dz=cos(p.y*.4+t*.7)*.05+cos(p.y*.8-p.x*.5+t*1.1)*.03+cos(p.x*.3-t*.6)*.03+cos(p.y*2.3-p.x*1.1+t*1.7)*.012;
    vec3 v=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
    /* dos capas de ruido que se cruzan: rompen el compás de los cosenos; se apagan lejos para que nada titile */
    {vec2 rz=(texture2D(noiseTex,p*.021+vec2(t*.006,-t*.009)).ba-.5)+(texture2D(noiseTex,p.yx*.037+vec2(-t*.008,t*.005)).ab-.5)*.6;
     rz*=.16*(1.+.8*gu)*(1.-smoothstep(12.,90.,dist));dx+=rz.x;dz+=rz.y;}
    vec3 n=normalize(vec3(-dx*.6,1.,-dz*.6));
    float fr=pow(1.-max(dot(n,v),0.),3.);
    vec3 base=mix(deep,shallow,.5+.5*sin(p.x*.05+p.y*.04+t*.1));
    base*=mix(1.,.45,night);
    base*=1.-.06*gu;
    vec3 refl=conReflejo(reflect(-v,normalize(vec3(n.x*.3,1.,n.z*.3))),vW,n.xz,dist);
    float st=wn(vec2(p.x*.07+t*.02,p.y*1.5+t*.25)),st2=wn(vec2(p.x*.16-t*.03,p.y*3.1-t*.4));
    float streak=smoothstep(.62,.9,st)*.55+smoothstep(.66,.92,st2)*.4;
    float dk=smoothstep(.55,.2,wn(vec2(p.x*.05,p.y*.9+t*.15)));
    base=mix(base,base*.78,dk*.6);
    vec3 c=mix(base,refl,clamp(fr*.9+.26-.09*gu,0.,1.));
    c=mix(c,mix(hor,vec3(1.),.55),streak*(1.-night*.7)*.38);
    float sp=dist<60.?smoothstep(.9,1.,wn(p*2.6+vec2(t*.5,-t*.3))):0.;if(sp>0.)sp*=smoothstep(.45,.75,wn(p*7.3-vec2(t*.4,t*.2)));c+=lCol*sp*.38;
    vec3 h=normalize(lDir+v);c+=lCol*pow(max(dot(n,h),0.),90.)*.6;
    float tF=clamp((dist-fogN)/(fogF-fogN),0.,1.);float cF=tF*tF*(3.-2.*tF);float ffF=mix(cF,1.,smoothstep(.82,1.,tF));
    vec3 nvD=normalize(vW-cameraPosition);ffF=1.-(1.-ffF)*(1.-nieblaVol(cameraPosition,nvD,dist));
    float scF=pow(max(dot(normalize(vW-cameraPosition),fogSunDir),0.),5.)*fogMisc.x*ffF;
    {float aeL=dist;${AEREA.split('COL').join('c')}}
    c=mix(c,mix(fog,pow(fogSunCol,vec3(2.2)),clamp(scF,0.,.8)),ffF);c+=vec3(1.,.4,.11)*nvFarol(cameraPosition,nvD,dist);
    gl_FragColor=vec4(c,smoothstep(0.,.14,vU)*smoothstep(1.,.86,vU));
#include <colorspace_fragment>
    ${DITHER}
}`}));
}
