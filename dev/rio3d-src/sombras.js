/* sombras.js — sombras direccionales suaves.
   · Filtro: tienda de 5×5 texeles con 9 lecturas bilineales (Castaño). Borde ancho y liso, sin el grano del muestreo aleatorio que trae three.
   · Río: el mapa sigue al jugador y se redibuja cada pocos fotogramas, no en todos. Los árboles proyectan con siluetas de pocos triángulos
     (el recorte por vista quita árboles que están fuera de pantalla pero cuya sombra sí se ve).
   · La canoa y el lanchero reciben la del mapa y proyectan la suya con sombrabote.js: se mueven y el mapa va unos fotogramas detrás. */
import {BOGLSL} from './sombrabote.js';
import {marca,TZ} from './traza.js';
import * as THREE from 'three';
const SC=THREE.ShaderChunk;
{const s=SC.shadowmap_pars_fragment,a=s.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'),e=s.indexOf(') * 0.2;',a);if(a<0||e<0||!s.includes('float shadow = 1.0;'))throw new Error('sombras.js: cambió el sombreador de three');
 const nuevo=`vec2 tx=1./shadowMapSize,uv=shadowCoord.xy*shadowMapSize,bs=floor(uv+.5);float s=uv.x+.5-bs.x,t=uv.y+.5-bs.y;bs=(bs-.5)*tx;
 vec3 uw=vec3(4.-3.*s,7.,1.+3.*s),vw=vec3(4.-3.*t,7.,1.+3.*t),uo=vec3((3.-2.*s)/uw.x-2.,(3.+s)/7.,s/uw.z+2.)*tx.x,vo=vec3((3.-2.*t)/vw.x-2.,(3.+t)/7.,t/vw.z+2.)*tx.y;float z=shadowCoord.z;
#define SH(i,j) uw[i]*vw[j]*texture(shadowMap,vec3(bs+vec2(uo[i],vo[j]),z))
 /* sombra tenue (luna, lluvia): el borde fino de 9 lecturas no se distingue; bastan 4 */
 if(shadowIntensity<.45){vec2 m=shadowCoord.xy,o=tx*1.1;shadow=(texture(shadowMap,vec3(m-o,z))+texture(shadowMap,vec3(m+o,z))+texture(shadowMap,vec3(m+vec2(o.x,-o.y),z))+texture(shadowMap,vec3(m+vec2(-o.x,o.y),z)))*.25;}
 else shadow=(SH(0,0)+SH(1,0)+SH(2,0)+SH(0,1)+SH(1,1)+SH(2,1)+SH(0,2)+SH(1,2)+SH(2,2))/144.;
 /* hacia el borde del mapa la sombra se desvanece en vez de cortarse */
 vec2 bd=min(shadowCoord.xy,1.-shadowCoord.xy);shadow=mix(1.,shadow,smoothstep(0.,.09,min(bd.x,bd.y)));`;
 let r=s.slice(0,a)+nuevo+s.slice(e+') * 0.2;'.length);
 const i=r.indexOf('float shadow = 1.0;');r=r.slice(0,i)+'if(shadowIntensity<.01)return 1.;\n'+r.slice(i);
 /* en dibujo la sombra también enfría la luz del cielo; si no, con tanta luz ambiente casi no se lee (aoP.w = cuánto) */
 const j=r.indexOf('return mix( 1.0, shadow, shadowIntensity );');if(j<0)throw new Error('sombras.js: cambió getShadow');
 r=r.slice(0,j)+'#if defined(BOTE)&&defined(USE_FOG)\n#if BOTE==1\nshadow=min(shadow,sombraDentro(cameraPosition+vFogWP));\n#else\nshadow=min(shadow,sombraKasa(cameraPosition+vFogWP));\n#endif\n#endif\n'+'gSomb=min(gSomb,mix(1.,shadow,shadowIntensity));\n'+r.slice(j);
 SC.shadowmap_pars_fragment='#ifdef USE_SHADOWMAP\nfloat gSomb=1.;\n#endif\n#ifdef BOTE\n'+BOGLSL+'\n#endif\n'+r;
 SC.lights_fragment_end+='\n#if defined(TOON)&&defined(USE_SHADOWMAP)&&defined(USE_FOG)\nreflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(.52,.58,.8),aoP.w*(1.-gSomb));\n#endif\n'}
export const SHGLSL=`uniform highp sampler2DShadow shMap;uniform mat4 shMat;uniform float shK;
 float sombraAgua(vec3 p){if(shK<.01)return 1.;vec3 c=(shMat*vec4(p,1.)).xyz;vec2 b=min(c.xy,1.-c.xy);float e=min(b.x,b.y);if(e<=0.||c.z>1.)return 1.;const float o=1.3/1024.;
  float s=(texture(shMap,vec3(c.xy+vec2(-o,-o),c.z))+texture(shMap,vec3(c.xy+vec2(o,-o),c.z))+texture(shMap,vec3(c.xy+vec2(-o,o),c.z))+texture(shMap,vec3(c.xy+vec2(o,o),c.z)))*.25;
  return mix(1.,s,shK*smoothstep(0.,.09,e));}`;
export const SHU={shMap:{value:null},shMat:{value:new THREE.Matrix4()},shK:{value:0}};
/* ---------- Río ---------- */
const MEDIO=52,siluetas=[];let luz=null,n=0,cx=1e9,cz=1e9,sucio=true;
const mudo=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
export function iniciaSombras(R,dir){luz=dir;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
  dir.castShadow=true;dir.shadow.mapSize.set(1024,1024);dir.shadow.bias=-.0009;dir.shadow.normalBias=.16;Object.assign(dir.shadow.camera,{left:-MEDIO,right:MEDIO,top:MEDIO,bottom:-MEDIO,near:1,far:230});dir.shadow.intensity=0}
/* fuente(): matrices completas (sin recorte) de la especie, {m:Float32Array,n} */
export function silueta(scene,geo,max,fuente,radio){const g=geo.clone();g.deleteAttribute('uv');const m=new THREE.InstancedMesh(g,mudo,max);m.frustumCulled=false;m.castShadow=true;m.visible=false;m.count=0;g.setDrawRange(0,0);
  /* solo existe para el mapa de sombras: en el dibujo normal no pinta ni un triángulo */
  m.onBeforeShadow=()=>g.setDrawRange(0,Infinity);m.onAfterShadow=()=>g.setDrawRange(0,0);scene.add(m);siluetas.push({m,fuente,max,radio})}
export const sombrasSucias=()=>{sucio=true};
const fw=new THREE.Vector3(),off=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
/* k: 0..1 fuerza final. Centra el mapa delante de la cámara; la dirección de la luz no cambia */
const zv=new THREE.Vector3();let kS=0,ax=1e9,az=1e9;
export function sombrasPaso(R,cam,k){const sh=luz.shadow;kS+=(k-kS)*.06;if(Math.abs(k-kS)<.004)kS=k;sh.intensity=kS;SHU.shK.value=kS*.8;
  for(const s of siluetas)s.m.visible=false;
  /* el primer mapa se dibuja siempre, aun con fuerza 0: three enlaza mal su textura vacía si todavía no existe */
  if(sh.map&&(kS<.01||TZ.sinSombras))return;
  cam.getWorldDirection(fw);fw.y=0;fw.normalize();Z.subVectors(luz.position,luz.target.position).normalize();
  const x=cam.position.x+fw.x*30,z=cam.position.z+fw.z*30;
  /* el mundo está quieto: el mapa vale mientras no nos alejemos de su centro ni el sol se mueva más de una décima de grado
     (en la punta de la sombra de un pino son pocos centímetros, muy por debajo del ancho del borde) */
  if(sh.map&&!R.shadowMap.needsUpdate&&!sucio&&Z.dot(zv)>.9999978&&Math.hypot(x-ax,z-az)<7&&n++<90)return;
  n=0;zv.copy(Z);ax=x;az=z;
  if(sucio||Math.hypot(x-cx,z-cz)>9){sucio=false;cx=x;cz=z;for(const s of siluetas){const f=s.fuente(),a=s.m.instanceMatrix.array,r=s.radio*s.radio;let c=0;
    if(f)for(let i=0;i<f.n&&c<s.max;i++){const o=i*16,dx=f.m[o+12]-x,dz=f.m[o+14]-z;if(dx*dx+dz*dz>r)continue;for(let q=0;q<16;q++)a[c*16+q]=f.m[o+q];c++}
    s.m.count=c;s.m.instanceMatrix.needsUpdate=true}}
  for(const s of siluetas)s.m.visible=s.m.count>0;
  /* ancla el mapa a su propia rejilla: al avanzar, el borde no tiembla */
  const t=2*MEDIO/1024;X.crossVectors(UP,Z).normalize();Y.crossVectors(Z,X);off.set(x,0,z);const u=off.dot(X),v=off.dot(Y);
  off.addScaledVector(X,Math.round(u/t)*t-u).addScaledVector(Y,Math.round(v/t)*t-v);
  luz.target.position.copy(off);luz.position.copy(off).addScaledVector(Z,110);luz.updateMatrixWorld();luz.target.updateMatrixWorld();R.shadowMap.needsUpdate=true;marca('sombras')}
/* tras dibujar: el agua usa el mismo mapa y la matriz con que se hizo */
export function sombrasListas(){const sh=luz.shadow;if(sh.map){SHU.shMap.value=sh.map.depthTexture;SHU.shMat.value.copy(sh.matrix)}else SHU.shK.value=0}
/* piezas de un lugar ya fundido */
export const proyecta=(g,si=true)=>{si=si&&!g.userData.sinSombra;if(g.isMesh&&!g.isInstancedMesh){const m=g.material;if(m.isMeshToonMaterial&&!m.transparent){g.castShadow=si;g.receiveShadow=true}}for(const c of g.children)proyecta(c,si)};
