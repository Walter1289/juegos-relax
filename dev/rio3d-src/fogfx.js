/* fogfx.js — niebla de mejor calidad para TODO el Río 3D (se importa antes del primer render).
   Cambia los fragmentos de niebla de three: curva suave como antes + menos niebla en altura (el valle se llena de bruma y las copas asoman),
   resplandor del sol dentro de la niebla (más clara y cálida hacia el sol) y tramado (dithering) que elimina las bandas del degradado. */
import './capas.js';
import {ATU,AEREA} from './atmosfera.js';
import * as THREE from 'three';
import {OLU} from './olas.js';
import {TONO} from './tono.js';
import {SDFT} from './sdf.js';
import {NU} from './noise.js';
import {MOJ,SECO,FAROL} from './relieve.js';
import {VEG} from './pbr.js';
import {BOU} from './sombrabote.js';
import {AO} from './oclusion.js';
import {NVPARS,NV} from './niebla.js';
import './sombras.js';
import {SSS,SSC} from './translucidez.js';
export const FU={sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Vector3(1,.85,.6)},misc:{value:new THREE.Vector4(0,.08,0,0)}};
export const DITHER='gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;';
const SC=THREE.ShaderChunk;
SC.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vFogWP;\n#ifdef NV_VERT\nvarying float vNv;\n'+NVPARS+'\n#endif\n#endif';
SC.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vFogWP=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#ifdef NV_VERT\n{float l=length(vFogWP);vNv=nieblaVol(cameraPosition,vFogWP/max(l,.001),l);}\n#endif\n#endif';
SC.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor,atC;uniform vec2 atK;
#ifdef NV_VERT
varying float vNv;
#endif
varying float vFogDepth;varying vec3 vFogWP;uniform vec3 fogSunDir;uniform vec3 fogSunCol;uniform vec4 fogMisc;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;uniform float fogFar;
#endif
${NVPARS}
#endif`;
SC.fog_fragment=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
#else
float tF=clamp((vFogDepth-fogNear)/(fogFar-fogNear),0.,1.);
float cF=tF*tF*(3.-2.*tF);
float hF=exp(-max(cameraPosition.y+vFogWP.y,0.)*fogMisc.y);
float fogFactor=mix(cF*(.3+.7*hF),1.,smoothstep(.82,1.,tF));
#endif
float nvL=length(vFogWP);vec3 nvD=vFogWP/max(nvL,.001);
#ifdef NV_VERT
float nvF=vNv;
#else
float nvF=nieblaVol(cameraPosition,nvD,nvL);
#endif
fogFactor=1.-(1.-fogFactor)*(1.-nvF);
{float aeL=nvL;${AEREA.split('COL').join('gl_FragColor.rgb')}}
float scB=max(dot(nvD,fogSunDir),0.),scF=scB*scB*scB*scB*scB*fogMisc.x*fogFactor;
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(min(fogColor*(1.+.055*nvF),vec3(1.)),fogSunCol,clamp(scF,0.,.8)),fogFactor);
gl_FragColor.rgb+=vec3(1.,.66,.36)*nvFarol(cameraPosition,nvD,nvL);
#ifdef U_TONO
gl_FragColor.rgb=tono(gl_FragColor.rgb);
#endif
${DITHER}
#endif`;
/* todos los materiales reciben los uniformes de la niebla (también los que ya definen su propio onBeforeCompile) */
const inject=sh=>{sh.uniforms.fogSunDir=FU.sunDir;sh.uniforms.fogSunCol=FU.sunCol;sh.uniforms.fogMisc=FU.misc;sh.uniforms.noiseTex=NU;sh.uniforms.moj=MOJ;sh.uniforms.seco=SECO;sh.uniforms.farol=FAROL;sh.uniforms.aoV=AO.V;sh.uniforms.aoM=AO.M;sh.uniforms.aoP=AO.P;sh.uniforms.nvA=NV.A;sh.uniforms.nvB=NV.B;sh.uniforms.nvC=NV.C;sh.uniforms.sssL=SSS;sh.uniforms.sssC=SSC;sh.uniforms.vegA=VEG;sh.uniforms.atC=ATU.atC;sh.uniforms.atK=ATU.atK;Object.assign(sh.uniforms,BOU);Object.assign(sh.uniforms,OLU);sh.uniforms.tmP=TONO.P;sh.uniforms.sdfT=SDFT};
Object.defineProperty(THREE.Material.prototype,'onBeforeCompile',{configurable:true,
  get(){return this._obc||inject},
  set(f){const w=(sh,r)=>{inject(sh);f(sh,r)};w.toString=()=>f.toString()+'/*fogfx*/';this._obc=w}});
