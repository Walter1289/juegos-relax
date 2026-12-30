/* Entorno: cielo, sol/luna, estrellas, ciclo del día (setEnv/applyEnv) y agua. */
import {SGU,SGGLSL} from '../sumergido.js';
import {OLU,OLGLSL,mallaAgua} from '../olas.js';
import {BOU,BOGLSL} from '../sombrabote.js';
import {atmosfera,AEREA} from '../atmosfera.js';
import {ONU,ONGLSL} from '../ondas.js';
import {CAU,CAGLSL} from '../caustica.js';
import {RFU,RFGLSL} from '../reflejo.js';
import {SSS,SSC} from '../translucidez.js';
import {SHU,SHGLSL} from '../sombras.js';
import * as THREE from 'three';
import {clamp,lerp,sm} from './util.js';
import {S,P} from './state.js';
import {scene,spr,hemi,dir,R} from './core.js';
import {FU,DITHER} from '../fogfx.js';
import {WNGLSL} from '../noise.js';
import {NVPARS,NVU} from '../niebla.js';
import {SU,SKYGLSL} from './skyfx.js';
import {env,setEnv,todName} from '../daycycle.js';
export {env,todName};
/* ---------- cielo: degradado, resplandor del crepúsculo, nubes, disco solar y lunar (ver skyfx.js) ---------- */
export const sky=new THREE.Mesh(new THREE.SphereGeometry(700,24,16),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{...SU,...NVU},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader:`varying vec3 vP;${SKYGLSL}${NVPARS}
  void main(){vec3 d=normalize(vP);
   vec3 c=skyBase(d);
   vec4 cl=cloudL(d,0.,.3);
   c+=celestial(d,cl.a);
   c=mix(c,cl.rgb,cl.a);
   if(d.y<.32)c=mix(c,nvC,nieblaVol(cameraPosition,d,130.)*smoothstep(.32,.24,d.y));c+=vec3(1.,.4,.11)*nvFarol(cameraPosition,d,130.);
   gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
   ${DITHER}
}`}));
sky.renderOrder=3;/* lo último de lo opaco: así no se pinta el cielo que luego tapan edificios y árboles (weather.js: montañas en 2) */scene.add(sky);
export const sunS=spr(0xffe2b0,140),moonS=spr(0xdfe6ff,70);scene.add(sunS,moonS);
/* estrellas: mismas 450 posiciones de siempre; ahora con tamaño, brillo y tinte propios, un parpadeo muy lento y las nubes las tapan */
const starG=new THREE.BufferGeometry(),sp=new Float32Array(450*3),sab=new Float32Array(450*2),stc=new Float32Array(450*3);
const sh=i=>{const x=Math.sin(i*12.9898+78.233)*43758.5453;return x-Math.floor(x)};
for(let i=0;i<450;i++){const u=Math.random()*6.283,v=Math.random()*.95+.05,r=Math.sqrt(1-v*v);sp.set([Math.cos(u)*r*680,v*680,Math.sin(u)*r*680],i*3);
  const b=sh(i+.5),big=b>.93?1:0;sab.set([1.8+b*1.4+big*1.1,.35+.65*sh(i+101.7)],i*2);
  const w=sh(i+203.1);stc.set([.86+.14*w,.9+.1*(1-w),1],i*3)}
starG.setAttribute('position',new THREE.BufferAttribute(sp,3));
starG.setAttribute('ab',new THREE.BufferAttribute(sab,2));starG.setAttribute('tc',new THREE.BufferAttribute(stc,3));
const starU={...SU,pr:{value:1},time:{value:0},calm:{value:0}};
export const stars=new THREE.Points(starG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:starU,
  vertexShader:`attribute vec2 ab;attribute vec3 tc;uniform float pr,time,calm;varying vec3 vC;varying float vA;${SKYGLSL}
  void main(){vec3 d=normalize(position);
   float h=smoothstep(0.,.22,d.y);
   float tw=1.-(1.-calm)*.18*(.5+.5*sin(time*(.35+ab.y*.5)+ab.x*40.));
   float occ=1.-cloudL(d,0.,.3).a;
   vA=clamp(night*1.1,0.,1.)*h*occ*(.8+.2*ab.y)*tw*(1.-moonI*pow(max(dot(d,moonDir),0.),30.));
   vC=tc;gl_PointSize=ab.x*pr;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999985;/* detrás de las montañas, delante del cielo */}`,
  fragmentShader:`varying vec3 vC;varying float vA;
  void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r)*vA;if(a<.004)discard;gl_FragColor=vec4(vC,a);
#include <colorspace_fragment>
}`}));scene.add(stars);
const sunDir=new THREE.Vector3(),moonDir=new THREE.Vector3(),_ld=new THREE.Vector3(),moonLight=new THREE.Color('#a9b8ff');
let _lastT=P.t,_calmT=-9999,_calm=false;   // reloj del cielo = tiempo de juego (P.t): se detiene en pausa y es reproducible
export function applyEnv(px,pz){
  const now=performance.now(),dtr=Math.min(.1,Math.max(0,P.t-_lastT));_lastT=P.t;
  if(now-_calmT>1000){_calmT=now;try{_calm=!!(window.UX&&UX.calm&&UX.calm())}catch(e){_calm=false}}
  setEnv(S.tod);
  const el=Math.sin(Math.PI*2*(S.tod-.12));
  sunDir.set(.25,el,-.9).normalize();moonDir.set(-.25,-el*.9+.05,-.9).normalize();
  const sy=sunDir.y,my=moonDir.y;
  atmosfera(sy,env,Math.min(1,SU.mist.value+Math.max(0,SU.cover.value-.4)));
  scene.fog.color.copy(env.fog);
  /* cielo compartido (las nubes derivan muy despacio; con «menos movimiento» casi quietas) */
  SU.skyT.value+=dtr*(_calm?.2:1);
  SU.top.value.copy(env.top);SU.hor.value.copy(env.hor);SU.hz.value.copy(env.hz);
  SU.sunDir.value.copy(sunDir);SU.moonDir.value.copy(moonDir);SU.sunCol.value.copy(env.sun);
  SU.sunI.value=sm(-.08,.04,sy);SU.moonI.value=sm(-.03,.1,my)*(1-.8*sm(-.05,.15,sy));
  SU.gI.value=sm(-.34,-.02,sy)*(1-sm(0,.42,sy));SU.night.value=env.night;
  {const sl=sm(-.3,.1,sy),ml=.3*SU.moonI.value*(1-sl);
    SU.lightDir.value.copy(sunDir).multiplyScalar(sl).addScaledVector(moonDir,ml+.001).normalize();
    SU.lightCol.value.setRGB(env.sun.r*sl+moonLight.r*ml,env.sun.g*sl+moonLight.g*ml,env.sun.b*sl+moonLight.b*ml)}
  starU.pr.value=R.getPixelRatio();starU.time.value=SU.skyT.value;starU.calm.value=_calm?1:0;
  const sday=el>0;const sd=sday?sunDir:moonDir;
  hemi.color.copy(env.hor).lerp(env.top,.4);hemi.groundColor.copy(env.hg);hemi.intensity=env.hi;
  dir.color.copy(env.sun);dir.intensity=env.si;dir.position.copy(sd).multiplyScalar(100).add(_ld.set(px,0,pz));dir.target.position.set(px,0,pz);dir.target.updateMatrixWorld();
  sky.position.set(px,0,pz);
  sunS.position.set(px,0,pz).addScaledVector(sunDir,640);moonS.position.set(px,0,pz).addScaledVector(moonDir,640);
  sunS.material.opacity=clamp(el*4+.2,0,1)*.6;moonS.material.opacity=clamp(-el*4,0,1)*.55;
  stars.position.set(px,0,pz);
  /* luz que atraviesa las hojas: fuerte con el sol bajo, casi nada con luna */
  SSS.value.set(sd.x,sd.y,sd.z,sday?env.si*sm(-.02,.12,sy)*(1.25-.55*sm(.25,.65,sy)):.22*SU.moonI.value);SSC.value.copy(env.sun);
  const wu=water.material.uniforms;
  wu.lDir.value.copy(sd);wu.lCol.value.copy(env.sun).multiplyScalar(clamp(sday?el*3:-el*1.5,0,1));
  S.glowK=clamp(env.night*1.2+.25,0,1);
}
/* ---------- agua: refleja el cielo (degradado, nubes, sol y luna) y se funde con la niebla ---------- */
export const water=new THREE.Mesh(mallaAgua(),new THREE.ShaderMaterial({
  uniforms:{...SU,...OLU,...SGU,t:{value:0},ruf:{value:0},...NVU,...RFU,...CAU,...ONU,...SHU,...BOU,fwP:{value:[new THREE.Vector3(),new THREE.Vector3()]},fwC:{value:[new THREE.Color(0,0,0),new THREE.Color(0,0,0)]},deep:{value:new THREE.Color('#5a8f9c')},shallow:{value:new THREE.Color('#a3c8c4')},fog:{value:new THREE.Color()},
    lDir:{value:new THREE.Vector3(0,1,0)},lCol:{value:new THREE.Color()},fogN:{value:22},fogF:{value:250},fogSunDir:FU.sunDir,fogSunCol:FU.sunCol,fogMisc:FU.misc},
  vertexShader:'varying vec3 vW;'+OLGLSL+'void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz+=ola(w.xz,distance(w.xyz,cameraPosition));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`${OLGLSL}varying vec3 vW;uniform float t,fogN,fogF,ruf;uniform vec3 fwP[2],fwC[2];uniform vec3 deep,shallow,fog,lDir,lCol,fogSunDir,fogSunCol,atC;uniform vec4 fogMisc;
  ${SKYGLSL}
  ${NVPARS}${RFGLSL}${CAGLSL}${ONGLSL}${SHGLSL}${BOGLSL}${WNGLSL}${SGGLSL}
  void main(){
    /* deformación de dominio con el ruido de las nubes: rompe la regularidad de las ondas y hace serpentear las vetas de corriente */
    /* toda la superficie baja con la corriente (hacia −z, como las olas y la canoa) a cerca de medio metro por segundo; antes unas capas subían y otras bajaban */
    vec3 wz=texture2D(cloudTex,vW.xz*.011+vec2(t*.0015,t*.006)).rgb;float tw=t*1.45;
    vec2 p=vW.xz+(wz.rg-.5)*5.;
    /* rachas: parches que el viento riza y oscurece mientras cruzan el río (la lluvia riza todo) */
    float gu=clamp(smoothstep(.5,.78,texture2D(cloudTex,vW.xz*.0045+vec2(t*.007,t*.011)).b)*.85+ruf*.7,0.,1.2);
    float dx=cos(p.x*.35+p.y*.12+tw*.8)*.05+cos(p.y*.6-p.x*.9+tw*1.3)*.03+cos(p.y*.25+tw*.5)*.03+cos(p.x*2.1+p.y*1.3+tw*1.9)*.012;
    float dz=cos(p.y*.4+tw*.7)*.05+cos(p.y*.8-p.x*.5+tw*1.1)*.03+cos(p.y*.14-p.x*.3+tw*.6)*.03+cos(p.y*2.3-p.x*1.1+tw*1.7)*.012;
    vec3 v=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
    /* dos capas de ruido que se cruzan: rompen el compás de los cosenos; se apagan lejos para que nada titile */
    {vec2 rz=(texture2D(noiseTex,p*.021+vec2(t*.003,t*.0125)).ba-.5)+(texture2D(noiseTex,p.yx*.037+vec2(t*.017,-t*.004)).ab-.5)*.6;
     rz*=.16*(1.+.8*gu)*(1.-smoothstep(12.,90.,dist));dx+=rz.x;dz+=rz.y;}
    /* ondas simuladas: estela, remos, gotas y rebotes */
    vec3 og=dist<40.?ondas(vW.xz):vec3(0.);dx+=og.x*.7;dz+=og.y*.7;
    /* olas de Gerstner: la pendiente se exagera para que el reflejo del cielo las dibuje, y muere lejos */
    float olF=1.-smoothstep(35.,120.,dist);vec3 ol=olF>0.?olaN(vW.xz)*olF:vec3(0.);dx+=ol.x*2.6;dz+=ol.y*2.6;
    vec3 n=normalize(vec3(-dx*.6,1.,-dz*.6));
    float fr=pow(1.-max(dot(n,v),0.),3.);
    vec3 base=mix(deep,shallow,.5+.5*sin(p.x*.05+p.y*.04+t*.1));
    base*=mix(1.,.45,night)*(1.+.13*ol.z);
    float lod=1.-smoothstep(8.,70.,dist);   /* detalle fino de superficie: baja amplitud, media cero y desvanecido con la distancia (sin parpadeo) */
    base*=1.-.06*gu;
    base*=1.+(1.+1.6*gu)*(sin(p.x*3.1+p.y*2.3+t*.9)*sin(p.y*2.7-p.x*1.9+t*1.2)*.045+sin(p.x*7.3-p.y*5.1-t*1.8)*sin(p.y*6.1+p.x*4.7+t*2.1)*.02)*lod;
    vec3 refl=conReflejo(reflect(-v,normalize(vec3(n.x*.3,1.,n.z*.3))),vW,n.xz,dist);   /* espejo de lago calmo: el reflejo del cielo sigue solo una fracción de las ondas (evita parpadeo al avanzar) */
    float st=wv(vec2(p.x*.07+t*.02,p.y*1.5+t*.7)),st2=wv(vec2(p.x*.16-t*.03,p.y*3.1+t*1.2));
    float streak=smoothstep(.62,.9,st)*.55+smoothstep(.66,.92,st2)*.4;
    float dk=smoothstep(.55,.2,wv(vec2(p.x*.05,p.y*.9+t*.5)));
    base=mix(base,base*.78,dk*.6);
    /* fondo: cerca de la orilla el agua es clara, deja ver la arena y la red de cáusticas; hacia el centro se hunde y se apaga */
    float cau=0.;if(dist<70.){float od=orilla(vW),hf=1.5-1.7*smoothstep(-5.5,0.,od),cla=1.-smoothstep(.1,1.5,hf);
     vec2 fp=vW.xz-v.xz/max(v.y,.25)*clamp(hf,.15,1.5)*.7+n.xz*hf*1.6;   /* el fondo está más abajo: se corre con la mirada y con la onda */
     base=mix(base,vec3(.52,.47,.33)*mix(.75,.1,night),cla*.42*(1.-suP.w));
     cau=caus(fp)*caK.x*(.42+.58*cla)*smoothstep(-.1,.35,hf)*(1.-smoothstep(28.,70.,dist))*(1.-.6*ruf);}
    /* refracción: la mirada se dobla al entrar, toca el lecho y vuelve teñida por el agua que cruza */
    float piso=.26;float claro=0.;if(suP.w>.01&&dist<48.){float cer=suP.w*(1.-smoothstep(24.,48.,dist));
     vec3 nr=normalize(vec3(n.x*.75,1.,n.z*.75)),T=refract(-v,nr,.75);float hf=honda(vW.xz);vec2 q=vW.xz+T.xz/max(-T.y,.3)*hf;hf=honda(q);q=vW.xz+T.xz/max(-T.y,.3)*hf;
     float al;vec3 bd=lecho(q,al)*mix(vec3(1.),vec3(.16,.2,.3),night)*mix(1.,.8,ruf);
     float cam=hf*(1.-.3*al)*(1./max(-T.y,.4)+.8);vec3 tr=exp(-cam*vec3(.50,.20,.23))*cer;vec3 hondo=base*mix(vec3(1.),vec3(.60,.82,.88),cer*smoothstep(.2,1.5,hf));
     base=mix(hondo,bd,tr);claro=tr.g*(1.-.7*fr);piso=mix(.26,.07,claro);
     /* lo sumergido, corrido por la pendiente de la onda */
     if(suP.x>.01&&dist<30.){vec2 uv=gl_FragCoord.xy*suP.yz+n.xz*vec2(.16,.2)/(1.+dist*.12);vec4 su=texture2D(suT,uv);if(su.a>.01){vec3 sc=pow(su.rgb/su.a,vec3(2.2));base=mix(base,mix(hondo,sc,.68),su.a*suP.x*(1.-smoothstep(18.,30.,dist)));claro=max(claro,su.a*.6);piso=mix(piso,.1,su.a*suP.x);}}}
    vec3 c=mix(base,refl,clamp(fr*.9+piso-.09*gu*(1.-claro),0.,1.));
    c=mix(c,mix(hor,vec3(1.),.55),streak*(1.-night*.7)*.38*(1.-.72*claro));
    float sp=dist<60.?smoothstep(.9,1.,wv(p*2.6+vec2(t*.3,t*.9))):0.;if(sp>0.)sp*=smoothstep(.45,.75,wv(p*7.3+vec2(-t*.4,t*1.6)));c+=lCol*sp*.38;   /* destellos del agua suaves a propósito (WCAG 2.3.1) */
    /* fuegos artificiales: cada estallido deja un reguero de su color sobre el agua, roto por las ondas */
    {vec3 rf=reflect(-v,normalize(vec3(n.x*2.2,1.,n.z*.9)));for(int i=0;i<2;i++){vec3 fd=normalize(fwP[i]-vW);c+=fwC[i]*(pow(max(dot(rf,fd),0.),220.)*.9+pow(max(dot(rf,fd),0.),30.)*.12);}}
    /* la cara de la onda que mira a la luz se aclara y la otra se hunde: línea limpia, como de pincel */
    if(dist<40.){float of=1.-smoothstep(16.,40.,dist);vec2 vd=normalize(v.xz+vec2(1e-4)),ld=normalize(vd+vec2(-vd.y,vd.x)*.8);float ol=dot(og.xy,ld);   /* luz de costado respecto a la mirada: así se dibujan los dos brazos de la estela */
     c=mix(c,mix(hor,vec3(1.),.5)*(1.-night*.55),smoothstep(.035,.36,ol)*.46*of);c*=1.-smoothstep(.035,.36,-ol)*.32*of;}
    float shA=sombraAgua(vW);if(dist<30.)shA=min(shA,sombraCasco(vW));c+=base*vec3(1.05,1.,.86)*clamp(cau*2.8,-.32,1.15)*(1.-clamp(fr*.9+.26,0.,1.))*mix(.25,1.,shA);
    c=mix(c,mix(hor,vec3(1.),.45)*(1.-night*.6),smoothstep(.35,1.,ol.z)*.1);
    c*=mix(vec3(.66,.7,.8),vec3(1.),shA);
    /* el brillo directo casi no sigue las ondas simuladas: si lo hiciera, la lluvia sobre el camino de luna titilaría (WCAG 2.3.1) */
    vec3 h=normalize(lDir+v),nq=normalize(n+vec3(og.x,0.,og.y)*.32);c+=shA*lCol*pow(max(dot(nq,h),0.),90.)*.6;
    float tF=clamp((dist-fogN)/(fogF-fogN),0.,1.);float cF=tF*tF*(3.-2.*tF);float ffF=mix(cF,1.,smoothstep(.82,1.,tF));
    vec3 nvD=normalize(vW-cameraPosition);ffF=1.-(1.-ffF)*(1.-nieblaVol(cameraPosition,nvD,dist));
    float scF=pow(max(dot(normalize(vW-cameraPosition),fogSunDir),0.),5.)*fogMisc.x*ffF;
    {float aeL=dist;${AEREA.split('COL').join('c')}}
    c=mix(c,mix(fog,pow(fogSunCol,vec3(2.2)),clamp(scF,0.,.8)),ffF);c+=vec3(1.,.4,.11)*nvFarol(cameraPosition,nvD,dist);
    gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    ${DITHER}
}`}));
water.rotation.x=-Math.PI/2;water.renderOrder=1;water.frustumCulled=false;scene.add(water);   /* tras lo opaco: lo que tapan la orilla y los edificios no se calcula */
