/* fuego.js — llamas, brasas y vapor. Cada llama es un plano que gira hacia la cámara; su forma sale de ruido que sube y deforma el contorno
   (varias lenguas, base ancha, puntas que se sueltan), con el color por temperatura. Se mueve sin parpadear: la luz total casi no cambia (WCAG 2.3.1).
   Las brasas laten despacio por zonas y muestran grietas encendidas. Los tres materiales son compartidos por todo el juego. */
import * as THREE from 'three';
import {NU} from '../noise.js';
import {AT} from '../reflejo.js';
const U={noiseTex:NU,at:AT},fijo=m=>{m.userData.fijo=m.userData.comp=true;return m};
const VERT=`attribute vec4 aF;varying vec2 vU;varying float vS;void main(){vU=uv;vS=aF.z;vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 d=cameraPosition-c;d.y=0.;d=normalize(d+vec3(1e-4,0.,0.));vec3 r=vec3(d.z,0.,-d.x);
 float e=length(modelMatrix[1].xyz);gl_Position=projectionMatrix*viewMatrix*vec4(c+(r*position.x*aF.x+vec3(0.,(position.y+.5)*aF.y,0.)+d*aF.w)*e,1.);}`;
const plano=(ex,fr)=>fijo(new THREE.ShaderMaterial(Object.assign({transparent:true,depthWrite:false,uniforms:U,vertexShader:VERT,fragmentShader:'uniform sampler2D noiseTex;uniform float at;varying vec2 vU;varying float vS;\n'+fr},ex)));
const LLAMA=plano({blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor},`
 float lengua(vec2 p,float a,float h,float s){float y=p.y/h;if(y>1.||y<0.)return 0.;float w=a*pow(1.-y,.75)*(.55+.45*smoothstep(0.,.28,y));return (1.-smoothstep(.15,1.,abs(p.x)/max(w,.001)))*smoothstep(0.,.05,p.y);}
 void main(){vec2 p=vec2(vU.x-.5,vU.y);float t=at,n=texture2D(noiseTex,vec2(p.x*.16+vS,p.y*.13-t*.10)).r-.5,m=texture2D(noiseTex,vec2(p.x*.4+vS*1.7,p.y*.3-t*.21)).r-.5;
  p.x+=(n*.62+m*.22)*p.y;p.y+=m*.10*p.y;
  float b=lengua(p,.30,.94+n*.2,1.);
#ifndef VELA
  b=max(b,lengua(p-vec2(.17+n*.06,0.),.19,.60+m*.35,2.));b=max(b,lengua(p+vec2(.19-m*.06,0.),.18,.66-m*.35,3.));b=max(b,lengua(p-vec2(.05,.0),.15,.80+m*.25,4.));
#endif
  float c=clamp(b*1.5-p.y*.55+m*.35,0.,1.),a=smoothstep(.04,.42,b+m*.18*vU.y);
  vec3 col=mix(vec3(.75,.10,.02),vec3(1.,.34,.05),smoothstep(0.,.35,c));col=mix(col,vec3(1.,.66,.20),smoothstep(.3,.62,c));col=mix(col,vec3(1.,.93,.66),smoothstep(.6,.95,c));
  a*=.93*(1.-smoothstep(.75,1.,vU.y));gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*a,a*.72);}`);
const VELA=fijo(LLAMA.clone());VELA.uniforms=U;VELA.defines={VELA:''};
const VAPOR=plano({},`void main(){vec2 p=vec2(vU.x-.5,vU.y);float n=texture2D(noiseTex,vec2(p.x*.14+vS,p.y*.12-at*.022)).r-.5,m=texture2D(noiseTex,vec2(p.x*.33+vS*2.3,p.y*.24-at*.045)).r;p.x+=n*.9*p.y;
  float w=.07+.30*p.y,a=(1.-smoothstep(.1,1.,abs(p.x)/w))*smoothstep(0.,.12,p.y)*(1.-smoothstep(.45,1.,p.y))*smoothstep(.36,.62,m);gl_FragColor=vec4(vec3(.93,.92,.90),a*.34);
#include <colorspace_fragment>
}`);
export const BRASA=fijo(new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`uniform sampler2D noiseTex;uniform float at;varying vec3 vP,vN;void main(){vec2 q=vP.xz*1.9+vP.y*1.3;float a=texture2D(noiseTex,q+vec2(at*.004,0.)).r,b=texture2D(noiseTex,q*.37-vec2(0.,at*.007)).r,g=1.-smoothstep(.0,.09,abs(a-.5));
  float k=clamp(smoothstep(.34,.66,b)*.75+g*.75-.35*max(vN.y,0.)*smoothstep(.5,.7,a),0.,1.);vec3 c=mix(vec3(.035,.028,.026)*(1.+max(vN.y,0.)*2.2),vec3(.85,.11,.015),smoothstep(.12,.5,k));c=mix(c,vec3(1.,.50,.12),smoothstep(.5,.95,k));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
const pon=(h,m,x,y,z,an,al,s,ad)=>{const g=new THREE.PlaneGeometry(1,1),a=new Float32Array(16);for(let i=0;i<4;i++)a.set([an,al,s,ad],i*4);g.setAttribute('aF',new THREE.BufferAttribute(a,4));const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.frustumCulled=false;q.renderOrder=3;q.userData.noMerge=true;h.add(q);return q};
/* an y al: ancho y alto en metros; la base queda en y */
export const llama=(h,x,y,z,an=.4,al=.5,s=0)=>pon(h,LLAMA,x,y,z,an,al,s*.37+.1,0);
export const vela=(h,x,y,z,al=.11,s=0)=>pon(h,VELA,x,y,z,al*.55,al,s*.37+x*.3,0);
export const vapor=(h,x,y,z,an=.22,al=.5,s=0)=>pon(h,VAPOR,x,y,z,an,al,s*.37+.2,.03);
