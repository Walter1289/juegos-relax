/* reflejo.js — reflejo planar para el agua quieta y lenta.
   Una cámara espejo dibuja la escena vista desde debajo del agua, a baja resolución (tope ~130 mil píxeles) y uno de cada pocos fotogramas; el agua lo lee
   proyectando su propia posición, así que entre un dibujo y otro sigue encajando. Solo hay un plano activo: el río, o el estanque que se tenga al lado;
   el resto del agua refleja el cielo analítico de siempre. Donde el espejo no ve nada (alfa 0) también queda ese cielo.
   El destino se marca como los de realidad virtual (isXRRenderTarget): three le da la misma salida de color que al lienzo, así que sirven los mismos
   programas ya compilados y no hay tirones; por eso lo guardado está en sRGB y el agua lo pasa a lineal al leerlo. */
import {marca} from './traza.js';
import * as THREE from 'three';
import {TONO} from './tono.js';
import {SU,SKYGLSL} from './rio/skyfx.js';
import {FU} from './fogfx.js';
import {NVPARS,NVU,NV} from './niebla.js';
import {MOJ} from './relieve.js';
import {AO} from './oclusion.js';
import {CAU,CAGLSL} from './caustica.js';
import {FLUYE} from './flujo.js';
export const RF={D:{value:1e4},T:{value:null},M:{value:new THREE.Matrix4()},P:{value:new THREE.Vector4(0,0,0,0)}};
export const RFU={rfT:RF.T,rfM:RF.M,rfP:RF.P,rfD:RF.D};
export const RFGLSL=`uniform sampler2D rfT;uniform mat4 rfM;uniform vec4 rfP;uniform float rfD;
 /* dir: rayo reflejado hacia el cielo, que se ve donde no hay nada encima · w: punto del agua · d: inclinación de la onda · L: distancia */
 vec3 conReflejo(vec3 dir,vec3 w,vec2 d,float L){float k=rfP.x*(1.-smoothstep(.1,.35,abs(w.y-rfP.y)))*(1.-smoothstep(rfD*.55,rfD,L));   /* de lejos el agua solo devuelve cielo */
  if(k<.01)return skyRefl(dir)*.86;
  /* el espejo se rehace cada 3 o 4 cuadros. Buscar en él el punto del agua dejaba la imagen pegada al agua y luego saltaba; lo reflejado está más allá:
     se busca el punto a unos 18 m por el rayo que rebota, que es lo que de verdad se ve, y la imagen vieja encaja con la cámara nueva */
  vec3 ry=normalize(vec3(w.x,rfP.y,w.z)-cameraPosition);vec4 q=rfM*vec4(vec3(w.x,rfP.y,w.z)+vec3(ry.x,-ry.y,ry.z)*18.,1.);vec2 uv=q.xy/q.w+d*vec2(.3,.5)/(1.+L*.025);
  vec4 s=texture2D(rfT,uv+vec2(.0015,.005))*.5+texture2D(rfT,uv-vec2(.0015,.006))*.5;
  if(k>.99&&s.a>.99)return pow(s.rgb,vec3(2.2))*.93;   /* tapado del todo: no hace falta calcular el cielo ni sus nubes */
  vec3 cielo=skyRefl(dir)*.86;return mix(cielo,pow(s.rgb,vec3(2.2))*.93+cielo*(1.-s.a),k);}`;
/* capa 1: se ve en el juego pero no en el espejo (cielo, agua, la propia canoa, ondas, lluvia) */
export const sinEspejo=o=>{if(o)o.traverse(q=>{if(!q.isLight)q.layers.set(1)})   /* las luces se quedan: si cambiara su número habría que compilar otros programas */;return o};
/* three mide los puntos (PointsMaterial) con la altura de la pantalla aunque dibuje en el espejo, que es varias veces más bajo: saldrían gigantes.
   Los que sí deben reflejarse se apuntan aquí y se encogen mientras dura ese dibujo */
const OC=[],PUN=[];export const puntos=m=>{PUN.push(m);return m};
const tam=new THREE.Vector2(),ojo=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),cp=new THREE.Vector4(),qv=new THREE.Vector4(),v=new THREE.Vector3(),at=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),NEG=new THREE.Color(0),cc=new THREE.Color();
let n=0,esp=0,rt=null,yAct=0,k=0;
/* y: altura del plano pedido o null (sin reflejo) · cada: un dibujo cada tantos fotogramas · luz: direccional cuya sombra se omite en el espejo */
/* el agua fuera de pantalla no necesita espejo; al volver a verse se rehace en ese mismo cuadro */
let oculta=false;export const espejoAlaVista=si=>{if(si&&oculta)n=0;oculta=!si};
export function espejo(R,scene,cam,dt,y,cada,luz,lejos,grupos,plantas){const P=RF.P.value;
  /* cambiar de plano: se funde a cero, se cambia y vuelve */
  const quiere=y!==null&&cam.position.y>y+.15?1:0;if(quiere&&y!==yAct&&k<.02){yAct=y;n=0}
  const meta=quiere&&y===yAct?1:0;k+=(meta-k)*Math.min(1,dt*(meta?2.2:5));if(!meta&&k<.012)k=0;P.x=k;P.y=yAct;
  if(oculta||!meta||(luz&&luz.shadow&&!luz.shadow.map)||(n%cada===0&&n>0&&R.shadowMap.needsUpdate&&esp++<1)||n++%cada)return;   /* si toca rehacer el mapa de sombras, el espejo espera al siguiente: así no caen dos trabajos en el mismo fotograma.
     Antes del primer mapa de sombras three enlazaría una textura del tipo equivocado */
  esp=0;marca('reflejo');const s=R.getDrawingBufferSize(tam),e=Math.min(.5,Math.sqrt(1.3e5/(s.x*s.y))),w=Math.max(32,Math.floor(s.x*e)),h=Math.max(32,Math.floor(s.y*e));
  if(!rt){rt=new THREE.WebGLRenderTarget(w,h);rt.isXRRenderTarget=true;rt.texture.colorSpace=THREE.SRGBColorSpace;RF.T.value=rt.texture}else if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  /* cámara espejo y recorte oblicuo en el plano del agua (lo sumergido no se refleja) */
  cam.updateMatrixWorld();ojo.position.set(cam.position.x,2*yAct-cam.position.y,cam.position.z);cam.getWorldDirection(at);at.y=-at.y;at.add(ojo.position);
  ojo.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(UP);ojo.lookAt(at);ojo.near=cam.near;ojo.far=cam.far;ojo.updateMatrixWorld();ojo.projectionMatrix.copy(cam.projectionMatrix);RF.D.value=lejos||1e4;
  RF.M.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(ojo.projectionMatrix).multiply(ojo.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(UP,v.set(0,yAct-.03,0)).applyMatrix4(ojo.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);
  const m=ojo.projectionMatrix.elements;qv.set((Math.sign(cp.x)+m[8])/m[0],(Math.sign(cp.y)+m[9])/m[5],-1,(1+m[10])/m[14]);cp.multiplyScalar(2/cp.dot(qv));m[2]=cp.x;m[6]=cp.y;m[10]=cp.z+1;m[14]=cp.w;
  ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert();
  /* en el espejo sobran los detalles finos: sin brillo, sin oclusión, sin sombras y sin el tramo cercano de niebla */
  const a=MOJ.value.w,b=AO.P.value.x,c=NV.B.value.w,d=luz&&luz.shadow?luz.shadow.intensity:0,ca=R.getClearAlpha();R.getClearColor(cc);
  const tm=TONO.P.value.x;TONO.P.value.x=0;MOJ.value.w=1;AO.P.value.x=0;NV.B.value.w=1;if(luz&&luz.shadow)luz.shadow.intensity=0;
  const su=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;   /* el mapa de sombras lo rehace el dibujo principal */
  P.x=0;RF.T.value=null;   /* las pilas y arroyos que salgan en el espejo no pueden leer la imagen que se está dibujando */
  const ep=h/s.y;for(const m of PUN)if(m.size!==undefined)m.size*=ep;else m.uniforms.sc.value*=ep;
  /* lo que está más allá del alcance del reflejo no se dibuja en él (las luces no van en estos grupos) */
  OC.length=0;if(lejos&&grupos)for(const g of grupos)if(g&&g.visible&&Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z)>lejos+30){g.visible=false;OC.push(g)}
  if(plantas)plantas(true);R.setClearColor(NEG,0);R.setRenderTarget(rt);R.render(scene,ojo);if(plantas)plantas(false);for(const g of OC)g.visible=true;R.setRenderTarget(null);for(const m of PUN)if(m.size!==undefined)m.size/=ep;else m.uniforms.sc.value/=ep;P.x=k;RF.T.value=rt.texture;R.setClearColor(cc,ca);R.shadowMap.needsUpdate=su;
  TONO.P.value.x=tm;MOJ.value.w=a;AO.P.value.x=b;NV.B.value.w=c;if(luz&&luz.shadow)luz.shadow.intensity=d}
/* ---------- agua de estanques, pilas y arroyos ----------
   Mismo carácter que el río: ondas de ruido, cielo o reflejo planar, orilla más clara y centro hondo. */
export const AT={value:0};
const cache=new Map();
export function agua(orilla,hondo,o){o=Object.assign({op:1,onda:1,flujo:0,red:1},o||{});const F=o.mapa,key=[orilla,hondo,o.op,o.onda,o.flujo,o.red,F?F.k:''].join();let m=cache.get(key);if(m)return m;
  m=new THREE.ShaderMaterial({transparent:o.op<1||!!o.borde,depthWrite:o.op>=1,side:THREE.DoubleSide,
   uniforms:{...SU,...NVU,...RFU,...CAU,fogSunDir:FU.sunDir,at:AT,cO:{value:new THREE.Color(orilla)},cH:{value:new THREE.Color(hondo)},pa:{value:new THREE.Vector4(o.op,o.onda,o.flujo,o.red)},fogN:{value:22},fogF:{value:250},...(F?{flT:{value:F.t},esc:{value:new THREE.Vector2(...F.esc)}}:{})},
   vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`varying vec3 vW;varying vec2 vU;uniform float at,fogN,fogF;uniform vec3 cO,cH;uniform vec4 pa;   /* pa: opacidad, onda, corriente, escala de la red de cáusticas */
   ${SKYGLSL}${NVPARS}${RFGLSL}${CAGLSL}${F?FLUYE+'uniform vec2 esc;':''}
   void main(){vec3 vv=cameraPosition-vW;float L=length(vv);vv/=L;
    ${F?`/* mapa de flujo: la corriente arrastra ondas y espuma, rodea las piedras y se frena en la orilla */
    vec4 fm=texture2D(flT,vU);vec2 fl=(fm.rg-.502)*2.,q=(vU-.5)*esc;float ve=length(fl);
    vec2 a=fluye(q*.2,fl*.34,at*.5).ba-.5,b=fluye(q.yx*.43+.21,fl.yx*.75,at*.7+.25).ab-.5;vec2 d=(a+b*.8)*.15*pa.y*(.45+ve);float r=1.-fm.a;`:`vec2 a=texture2D(noiseTex,vW.xz*.16+vec2(at*.011,-at*.017)).ba-.5,b=texture2D(noiseTex,vW.zx*.31+vec2(-at*.019,at*.013+at*pa.z)).ab-.5;
    vec2 d=(a+b*.6)*.13*pa.y;float r=length(vU-.5)*2.;`}
    vec3 n=normalize(vec3(-d.x,1.,-d.y));
    float fr=pow(1.-max(dot(n,vv),0.),3.);
    vec3 base=mix(cH,cO,smoothstep(.35,.98,r))*mix(1.,.4,night)*(.55+.45*clamp(hor.g*1.15,0.,1.));
    {float hf=mix(.75,.15,smoothstep(.3,1.,r))/pa.w;vec2 fp=vW.xz-vv.xz/max(vv.y,.25)*hf*.7+d*hf*2.+vec2(0.,at*pa.z*2.);
     base*=1.+clamp(caus(fp*pa.w)*caK.x*2.2,-.32,1.1)*(1.-smoothstep(20.,50.,L));}
    vec3 rf=conReflejo(reflect(-vv,normalize(vec3(n.x*.5,1.,n.z*.5))),vW,d,L);
    vec3 c=mix(base,rf,clamp(fr*.85+.3,0.,1.));
    ${F?`{vec4 e1=fluye(q*.38,fl*.62,at*.55+.4);float en=e1.g*.62+e1.r*.5,es=smoothstep(.46,.9,fm.b*.72+(en-.5)*1.5)*.82;c=mix(c,mix(hor,vec3(1.),.62)*mix(1.,.34,night),es);}`:''}
    float t=clamp((L-fogN)/(fogF-fogN),0.,1.);t=t*t*(3.-2.*t);t=1.-(1.-t)*(1.-nieblaVol(cameraPosition,-vv,L));c=mix(c,nvC,t);
    gl_FragColor=vec4(c,pa.x);
#include <colorspace_fragment>
   }`});m.userData.comp=true;cache.set(key,m);return m}
export const aguaNiebla=f=>{for(const m of cache.values()){m.uniforms.fogN.value=f.near;m.uniforms.fogF.value=f.far}};
