/* sumergido.js — refracción del agua, en dos partes que se suman al reflejo planar:
   1) LECHO: el fondo del río se calcula en el propio sombreador del agua. La mirada se dobla al entrar (Snell, n=1,33), se busca dónde toca el lecho
      y ahí se pinta arena, guijarros (distancias de sdf.js), losas y algas. La luz se apaga con el camino recorrido (Beer-Lambert): el rojo primero.
   2) SUMERGIDO: lo que de verdad está bajo el agua (carpas, pie de las rocas, remos) se dibuja aparte, solo de la superficie hacia abajo, en una imagen
      pequeña desde la misma cámara; el agua la lee corrida por la pendiente de la ola. No se copia la pantalla: en una tableta eso sale caro.
   Con el Fresnel del agua, de lado manda el reflejo y mirando hacia abajo aparece el fondo. */
import * as THREE from 'three';
import {TONO} from './tono.js';
import {MOJ} from './relieve.js';
import {AO} from './oclusion.js';
import {NV} from './niebla.js';
import {VEG} from './pbr.js';
import {marca} from './traza.js';
/* guijarros vistos desde arriba: piedras ovaladas unas sobre otras, con su luz y su sombra; se repite sin costura (rgb color lineal, a piedra) */
function guijarros(){const N=256,H=new Float32Array(N*N),C=new Float32Array(N*N*3),A=new Float32Array(N*N);let z=71;const r=()=>{z=(z*1103515245+12345)&0x7fffffff;return z/0x7fffffff};
  const TON=[[.20,.21,.22],[.34,.33,.31],[.46,.40,.31],[.27,.23,.19],[.55,.53,.48],[.30,.34,.31],[.42,.28,.21]];
  for(let n=0;n<430;n++){const cx=r()*N,cy=r()*N,R=4+Math.pow(r(),2.2)*17,e=.62+r()*.35,an=r()*3.14,c=Math.cos(an),s=Math.sin(an),t=TON[r()*TON.length|0],b=.8+r()*.45,m=Math.ceil(R+2),v=r()*6;
    for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){const u=(x*c+y*s)/R,w=(-x*s+y*c)/(R*e),d=Math.pow(Math.abs(u),2.4)+Math.pow(Math.abs(w),2.4),o=((Math.round(cy)+y+N*2)%N)*N+(Math.round(cx)+x+N*2)%N;
      if(d<1){const h=Math.sqrt(1-d),nx=u*c-w*s,ny=u*s+w*c,l=.42+.62*h-.34*(nx*.7+ny*.7),ve=1+.1*Math.sin((u*3+w)*4+v);for(let q=0;q<3;q++)C[o*3+q]=t[q]*b*l*ve;A[o]=Math.min(1,h*2.4+.2)}
      else if(d<1.7)for(let q=0;q<3;q++)C[o*3+q]*=.45+.55*(d-1)/.7}}
  const D=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){for(let q=0;q<3;q++)D[i*4+q]=Math.min(255,C[i*3+q]*255);D[i*4+3]=A[i]*255}
  const mr=Math.random;Math.random=()=>.27;let t;try{t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat)}finally{Math.random=mr}
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/* el ruido de las vetas y destellos del agua, ya hecho: 64 celdas por lado y la misma curva suave que wn(); una lectura en vez de cuatro sumas de azar */
function vetas(){const K=64,M=8,N=K*M,h=new Float32Array(K*K),D=new Uint8Array(N*N);let z=913;for(let i=0;i<K*K;i++){z=(z*1103515245+12345)&0x7fffffff;h[i]=z/0x7fffffff}
  const f=t=>t*t*(3-2*t);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=x/M|0,j=y/M|0,u=f((x%M)/M),v=f((y%M)/M),a=h[j*K+i],b=h[j*K+(i+1)%K],c=h[(j+1)%K*K+i],d=h[(j+1)%K*K+(i+1)%K];D[y*N+x]=255*((a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v)}
  const mr=Math.random;Math.random=()=>.61;let t;try{t=new THREE.DataTexture(D,N,N,THREE.RedFormat)}finally{Math.random=mr}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t}
export const SG={T:{value:null},P:{value:new THREE.Vector4(0,1,1,0)}};
export const SGU={suT:SG.T,suP:SG.P,vegA:VEG,guijT:{value:guijarros()},wvT:{value:vetas()}};   /* suP: x fuerza · y,z 1/tamaño del lienzo · w lecho */
export const SGGLSL=`
uniform sampler2D suT,guijT,wvT;float wv(vec2 q){return texture2D(wvT,q*.015625).r;}uniform mediump sampler2DArray vegA;uniform vec4 suP;
/* hondura del cauce a partir de la distancia a la orilla: la misma curva que el terreno */
float honda(vec2 q){float d=orilla(vec3(q.x,0.,q.y));return max(.04,1.5-1.7*smoothstep(-5.,0.,d));}
vec3 lecho(vec2 q,out float alto){float t=texture2D(noiseTex,q*.021).r,t2=texture2D(noiseTex,q*.0067+.3).r;
 vec4 a=texture(vegA,vec3(q*.42,4.));vec3 c=vec3(.52,.42,.26)*(.62+.6*a.a)*mix(.7,1.1,a.b);
 /* guijarros sueltos sobre la arena, más juntos donde la corriente la barre */
 vec4 g=texture2D(guijT,q*.38+(t-.5)*.03);float k=g.a*smoothstep(.43,.62,t2*.6+t*.55);c=mix(c*(1.-.35*smoothstep(0.,.5,k)*(1.-k)),g.rgb,smoothstep(.35,.75,k));
 vec4 g2=texture2D(guijT,q.yx*.13+.37);float k2=g2.a*smoothstep(.5,.62,texture2D(noiseTex,q*.013+.7).g);c=mix(c,g2.rgb*(.75+.4*a.a),smoothstep(.35,.7,k2));   /* bolos grandes */
 /* alga peinada por la corriente */
 float al=smoothstep(.54,.72,texture2D(noiseTex,q*vec2(.09,.022)+.4).r);c=mix(c,vec3(.10,.20,.07)*(.6+.8*a.a),al*.75);
 alto=k2*.5+k*.2;return c;}
`;
const lista=new Set();
/* apunta un objeto para el dibujo sumergido. r: alcance en metros */
export const sumerge=(o,r=26)=>{o.userData.sumR=r;lista.add(o);return o};
export const emerge=o=>lista.delete(o);
const ojo=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),cp=new THREE.Vector4(),qv=new THREE.Vector4(),tam=new THREE.Vector2(),cc=new THREE.Color(),NEG=new THREE.Color(0),AB=new THREE.Vector3(0,-1,0),v=new THREE.Vector3(),fr=new THREE.Frustum(),pm=new THREE.Matrix4(),es=new THREE.Sphere();
let rt=null,k=0,luces=false;ojo.layers.set(2);ojo.matrixAutoUpdate=false;
export function sumergido(R,scene,cam,dt,on,luz){const s=R.getDrawingBufferSize(tam),P=SG.P.value;P.y=1/s.x;P.z=1/s.y;P.w+=((on?1:0)-P.w)*Math.min(1,dt*3);
  let hay=0;if(on&&cam.position.y>.1&&cam.position.y<14&&luz.shadow&&luz.shadow.map){cam.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(const o of lista){o.getWorldPosition(v);const d=v.distanceTo(cam.position),ok=o.visible&&o.parent&&d<o.userData.sumR&&fr.intersectsSphere(es.set(v,2.2));if(ok)hay++;if(!ok&&!o.userData.sumK)continue;o.userData.sumK=ok;o.traverse(q=>{if(!q.isLight&&!q.isSprite&&!(q.material&&q.material.transparent))ok?q.layers.enable(2):q.layers.disable(2)})}}
  k+=((hay?1:0)-k)*Math.min(1,dt*(hay?6:4));P.x=hay?k:0;if(!hay)return;
  /* la primera vez, las luces entran también en esta capa: si su número cambiara habría que compilar otros programas */
  if(!luces){luces=true;scene.traverse(o=>{if(o.isLight)o.layers.enable(2)})}
  marca('sumergido');const e=Math.min(.6,Math.sqrt(2.2e5/(s.x*s.y))),w=Math.max(32,Math.floor(s.x*e)),h=Math.max(32,Math.floor(s.y*e));
  if(!rt){rt=new THREE.WebGLRenderTarget(w,h);rt.isXRRenderTarget=true;rt.texture.colorSpace=THREE.SRGBColorSpace;SG.T.value=rt.texture}else if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
  ojo.matrix.copy(cam.matrixWorld);ojo.matrixWorld.copy(cam.matrixWorld);ojo.matrixWorldInverse.copy(cam.matrixWorldInverse);ojo.position.copy(cam.position);ojo.quaternion.copy(cam.quaternion);ojo.projectionMatrix.copy(cam.projectionMatrix);ojo.near=cam.near;ojo.far=cam.far;
  /* recorte oblicuo en la superficie: solo queda lo que está por debajo */
  pl.setFromNormalAndCoplanarPoint(AB,v.set(0,-.015,0)).applyMatrix4(ojo.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const m=ojo.projectionMatrix.elements;
  qv.set((Math.sign(cp.x)+m[8])/m[0],(Math.sign(cp.y)+m[9])/m[5],-1,(1+m[10])/m[14]);cp.multiplyScalar(2/cp.dot(qv));m[2]=cp.x;m[6]=cp.y;m[10]=cp.z+1;m[14]=cp.w;ojo.projectionMatrixInverse.copy(ojo.projectionMatrix).invert();
  const a=MOJ.value.w,b=AO.P.value.x,c=NV.B.value.w,d=luz.shadow.intensity,ca=R.getClearAlpha(),tm=TONO.P.value.x,su=R.shadowMap.needsUpdate;R.getClearColor(cc);
  TONO.P.value.x=0;MOJ.value.w=1;AO.P.value.x=0;NV.B.value.w=1;luz.shadow.intensity=0;R.shadowMap.needsUpdate=false;
  R.setClearColor(NEG,0);R.setRenderTarget(rt);R.render(scene,ojo);R.setRenderTarget(null);R.setClearColor(cc,ca);R.shadowMap.needsUpdate=su;
  TONO.P.value.x=tm;MOJ.value.w=a;AO.P.value.x=b;NV.B.value.w=c;luz.shadow.intensity=d}
