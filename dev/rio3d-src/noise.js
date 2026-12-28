/* noise.js — ruido procedural común de Río 3D y Cabaña 3D.
   CPU: ruido de gradiente (Perlin) con hash entero, fbm, crestas y deformación de dominio; determinista: el mismo punto da siempre lo mismo.
   GPU: una sola textura repetible, calculada al arrancar, que cuesta una lectura por muestra (barato en iPad):
        r = fbm suave · g = crestas (vetas) · ba = pendiente del fbm (para inclinar normales sin más lecturas).
   Aquí no se usa Math.random: no altera la secuencia con la que se crea el resto del escenario. */
import * as THREE from 'three';

/* ---------- CPU ---------- */
const N=256,GX=new Float32Array(N),GY=new Float32Array(N);
for(let i=0;i<N;i++){const a=i/N*Math.PI*2;GX[i]=Math.cos(a);GY[i]=Math.sin(a)}
const ih=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return(h^h>>>16)&255};
/* gradiente en 2D, ~-1..1, media 0. per: periodo en celdas (0 = infinito) */
export function gn(x,y,per=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,
    u=xf*xf*xf*(xf*(xf*6-15)+10),v=yf*yf*yf*(yf*(yf*6-15)+10);
  let x0=xi,x1=xi+1,y0=yi,y1=yi+1;if(per){x0=(x0%per+per)%per;x1=(x1%per+per)%per;y0=(y0%per+per)%per;y1=(y1%per+per)%per}
  const a=ih(x0,y0),b=ih(x1,y0),c=ih(x0,y1),d=ih(x1,y1),
    na=GX[a]*xf+GY[a]*yf,nb=GX[b]*(xf-1)+GY[b]*yf,nc=GX[c]*xf+GY[c]*(yf-1),nd=GX[d]*(xf-1)+GY[d]*(yf-1);
  return(na+(nb-na)*u+(nc-na)*v+(na-nb-nc+nd)*u*v)*1.41}
/* suma de octavas, ~-1..1; cada octava se desplaza para que las rejillas no coincidan */
export function fbm(x,y,oct=4){let s=0,a=1,t=0;for(let i=0;i<oct;i++){s+=gn(x,y)*a;t+=a;a*=.5;x=x*2+17.3;y=y*2+9.1}return s/t}
/* crestas afiladas 0..1 (lomos de montaña, aristas de roca) */
export function ridge(x,y,oct=4){let s=0,a=1,t=0;for(let i=0;i<oct;i++){const r=1-Math.abs(gn(x,y));s+=r*r*a;t+=a;a*=.5;x=x*2+31.7;y=y*2+4.9}return s/t}
/* fbm deformado por otro fbm: manchas que se enroscan, como una aguada */
export function warp(x,y,k=.8,oct=3){return fbm(x+k*fbm(x+5.2,y+1.3,2),y+k*fbm(x-3.7,y+8.1,2),oct)}
/* celdas (Worley) repetibles cada per: [distancia a la semilla más cercana, a la segunda, número propio de la celda 0..1] */
export function celda(x,y,per,py=per){const xi=Math.floor(x),yi=Math.floor(y);let a=9,b=9,id=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=((xi+i)%per+per)%per,cy=((yi+j)%py+py)%py,h=ih(cx+7,cy+3),k=ih(cx+91,cy+57),d=Math.hypot(xi+i+.1+h/319-x,yi+j+.1+k/319-y);if(d<a){b=a;a=d;id=ih(cx+13,cy+29)/255}else if(d<b)b=d}return[a,b,id]}
/* elige un color de una paleta por zonas: vecinos parecidos, con algo de azar propio (h en 0..1) */
export const patch=(list,x,y,h,mix=.35)=>list[Math.min(list.length-1,Math.max(0,Math.floor((.5+gn(x,y)*.75+(h-.5)*2*mix)*list.length)))];

/* ---------- textura ---------- */
function build(){const S=256,C=8,f=new Float32Array(S*S),rd=new Float32Array(S*S),d=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let s=0,q=0,a=1,t=0;
    for(let o=0,c=C;o<4;o++,c*=2){const n=gn(x/S*c+o*c,y/S*c,c);s+=n*a;q+=(1-Math.abs(n))*(1-Math.abs(n))*a;t+=a;a*=.5}
    f[y*S+x]=s/t;rd[y*S+x]=q/t}
  const b=v=>Math.max(0,Math.min(255,Math.round(v*255))),at=(x,y)=>f[((y+S)%S)*S+(x+S)%S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;
    d[i*4]=b(.5+f[i]*.75);d[i*4+1]=b((rd[i]-.35)*1.7);d[i*4+2]=b(.5+(at(x+2,y)-at(x-2,y))*1.1);d[i*4+3]=b(.5+(at(x,y+2)-at(x,y-2))*1.1)}
  const T=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=4;T.needsUpdate=true;return T}
export const noiseTex=(()=>{const mr=Math.random;let k=.137;Math.random=()=>(k=(k*997.13+.731)%1);try{return build()}finally{Math.random=mr}})();
export const NU={value:noiseTex};

/* ---------- GLSL ---------- */
/* ruido de valor para el agua: hash sin sin(), que no pierde precisión lejos del origen ni depende de la GPU */
export const WNGLSL=`
  float hh(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float wn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;

/* Materiales toon con textura: una aguada amplia encima, a otra escala, para que el patrón no se vea repetido. */
const SC=THREE.ShaderChunk;
SC.map_pars_fragment+='\n#ifndef U_RUIDO\n#define U_RUIDO\nuniform sampler2D noiseTex;\n#endif\n';
SC.map_fragment+='\n#if defined(USE_MAP)&&defined(TOON)\n{float nA=texture2D(noiseTex,vMapUv*.083+.21).r-.5;diffuseColor.rgb*=1.+nA*vec3(.34,.30,.24);}\n#endif';

/* natural(mat,o): suelo y roca con ruido en coordenadas de mundo, por píxel. Necesita niebla (usa su posición de mundo).
   amp: fuerza de las manchas · bump: cuánto se ondula la luz (rompe el borde recto de las bandas toon) · far: distancia a la que se va el detalle fino ·
   sk: cuánto avanza el ruido con la altura; en una ladera empinada debe ir en contra de la pendiente (si no, las manchas se estiran en vetas) ·
   rock: vetas de estratos (0 = suelo). Solo aclara y oscurece alrededor del color original: sirve igual con nieve. */
const n3=v=>Number(v).toFixed(4);
export function natural(m,o){o=Object.assign({amp:.3,bump:.5,far:70,rock:0,sk:o&&o.rock?[.73,.41]:[.25,.15]},o||{});m.userData.nat=JSON.stringify(o);if(o.rock)m.defines=Object.assign({},m.defines,{ROCA:''});
  /* suelo (rock 0): de cerca, hierba y arena de pbr.js; aSue = cuánto hay de arena (0 si la malla no lo trae). nieve: grano fino en vez de briznas */
  m.onBeforeCompile=sh=>{if(!o.rock)sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aSue;varying float vSue;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSue=aSue;');
   sh.fragmentShader=sh.fragmentShader
    .replace('#include <common>','#include <common>\n#ifndef U_RUIDO\n#define U_RUIDO\nuniform sampler2D noiseTex;\n#endif\n'+'#ifdef FLAT_SHADED\n#define NORM_R normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)))\n#else\n#define NORM_R vNormal\n#endif\n'+(o.rock?'':'uniform vec4 moj;varying float vSue;float nCha=0.;')+'uniform mediump sampler2DArray vegA;vec3 nG=vec3(0.);float nRug=.85;vec4 nM,nD;float nL;')
    .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 nP=cameraPosition+vFogWP;vec2 nq=nP.xz+nP.y*vec2(${n3(o.sk[0])},${n3(o.sk[1])});nL=1.-smoothstep(${n3(o.far*.25)},${n3(o.far)},vFogDepth);
 nM=texture2D(noiseTex,nq*.0043);nD=texture2D(noiseTex,nq*.031+(nM.ba-.5)*.35);
 float nv=(nM.r-.5)*.9+(nD.r-.5)*.8*(.35+.65*nL);
 diffuseColor.rgb*=1.+${n3(o.amp)}*nv*vec3(1.15,1.,.8);
 ${o.rock?`vec4 nS=texture2D(noiseTex,vec2((nq.x+nq.y)*.012,nP.y*.045)+(nD.ba-.5)*.12);diffuseColor.rgb*=1.-${n3(o.rock)}*smoothstep(.5,.95,nS.g)*vec3(1.,.96,.88);
 vec3 rX=dFdx(nP),rY=dFdy(nP),rN=(vec4(NORM_R,0.)*viewMatrix).xyz,rA=abs(rN);if(nL>.02){vec4 gT;vec3 g3;
  /* proyección por el eje dominante, en metros */
  if(rA.y>max(rA.x,rA.z)){gT=textureGrad(vegA,vec3(nP.xz*.38,5.),rX.xz*.38,rY.xz*.38);g3=vec3(gT.r*2.-1.,0.,gT.g*2.-1.);}
  else if(rA.x>rA.z){gT=textureGrad(vegA,vec3(nP.zy*.38,5.),rX.zy*.38,rY.zy*.38);g3=vec3(0.,gT.g*2.-1.,gT.r*2.-1.);}
  else{gT=textureGrad(vegA,vec3(nP.xy*.38,5.),rX.xy*.38,rY.xy*.38);g3=vec3(gT.r*2.-1.,gT.g*2.-1.,0.);}
  nRug=clamp(.78-(gT.a-.5)*.5+(1.-gT.b)*.3,.3,1.);diffuseColor.rgb*=mix(vec3(1.),mix(.45,1.14,gT.b)*(1.+(gT.a-.5)*vec3(.62,.62,.5)),nL);nG=g3*nL;}`
   :`diffuseColor.rgb*=1.+${n3(o.amp*.55)}*nL*(texture2D(noiseTex,nq*.23).r-.5);diffuseColor.rgb*=1.-moj.x*(.13+.12*smoothstep(.45,.6,nD.r));
 vec2 gX=dFdx(nP.xz),gY=dFdy(nP.xz);if(nL>.02){vec2 gu=nP.xz+(nD.ba-.5)*.5;float gs=${o.nieve?'1.':'smoothstep(.25,.75,vSue+(nD.r-.5)*.7)'};vec4 gT=vec4(0.);
  if(gs<.99)gT+=textureGrad(vegA,vec3(gu*.5,3.),gX*.5,gY*.5)*(1.-gs);if(gs>.01)gT+=textureGrad(vegA,vec3(gu*.36,4.),gX*.36,gY*.36)*gs;
  float gk=nL*${o.nieve?'.4':'1.'};diffuseColor.rgb*=mix(vec3(1.),mix(.5,1.15,gT.b)*(1.+(gT.a-.5)*vec3(.7,.55,.3)),gk);nG=vec3(gT.r*2.-1.,0.,gT.g*2.-1.)*gk;
  /* rugosidad: brizna algo lisa, arena mate con guijarros pulidos; la orilla húmeda y los charcos de lluvia la bajan y oscurecen */
  nRug=clamp(mix(.74,.92,gs)-(gT.a-.5)*mix(.35,.8,gs)+(1.-gT.b)*.25,.3,1.);${o.nieve?'nRug=.72;':''}
  float hum=gs*(1.-smoothstep(.03,.42,nP.y-moj.y+(nD.r-.5)*.3)),cha=moj.x*smoothstep(.45,.39,nD.r+(nM.r-.5)*.25+(1.-gT.b)*.05)*smoothstep(.955,.992,normalize((vec4(NORM_R,0.)*viewMatrix).xyz).y);nCha=cha*nL;
  diffuseColor.rgb*=(1.-.3*hum*nL)*(1.-.45*nCha);nRug=mix(nRug,.34,hum*.9);nRug=mix(nRug*(1.-.3*moj.x),.14,cha);nG*=1.-.8*max(cha,hum*.4);}`}}`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+mat3(viewMatrix)*vec3(nD.b-.5,0.,nD.a-.5)*${n3(-o.bump)}*(.3+.7*nL)+mat3(viewMatrix)*nG*.3);`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{vec3 g=mat3(viewMatrix)*nG;reflectedLight.directDiffuse*=clamp(1.+1.1*dot(g,directionalLights[0].direction),.45,1.6);'+(o.rock?'':'\n if(nL>.02&&moj.w<.99){vec3 L=directionalLights[0].direction,gn=normalize(normal+g*.7);float a=1.-nRug,e=exp2(1.5+7.5*a);vec3 s=directLight.color*smoothstep(0.,.25,dot(gn,L))*a*a*(.6+e*.02)*pow(max(dot(gn,normalize(L+geometryViewDir)),0.),e);\n#if NUM_HEMI_LIGHTS>0\n s+=hemisphereLights[0].skyColor*(.5+.5*dot(reflect(-geometryViewDir,gn),hemisphereLights[0].direction))*(a*a*(.06+.75*pow(1.-max(dot(gn,geometryViewDir),0.),4.))+nCha*(.12+.7*pow(1.-max(dot(gn,geometryViewDir),0.),3.)));\n#endif\n reflectedLight.directDiffuse+=min(s*RECIPROCAL_PI*nL*(1.-moj.w),vec3(.45));}')+'}\n#endif\n')};
  m.customProgramCacheKey=()=>'nat:'+m.userData.nat;return m}
