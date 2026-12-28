/* translucidez.js — subsurface scattering estilizado para hojas, pétalos y juncos.
   Una hoja a contraluz se enciende: parte del sol la atraviesa y sale teñida de su propio color, más saturado. El sol de Tomoshibi siempre está
   río adelante, así que casi todo el follaje se ve justo en ese ángulo. Se aproxima con dos términos y un solo pow por píxel:
     · haz: la mirada va hacia el sol a través de la copa · paso: la cara que da la espalda al sol recibe algo de su luz.
   El espesor se estima con el borde: donde la copa se ve de canto es más delgada y deja pasar más.
   SSS.xyz = dirección hacia el sol o la luna (mundo), SSS.w = fuerza; SSC = color (lineal). */
import * as THREE from 'three';
export const SSS={value:new THREE.Vector4(0,1,0,0)},SSC={value:new THREE.Color(1,1,1)};
/* k: cuánto deja pasar (pétalo 1, hoja de arce .9, aguja de pino .35) */
export const hoja=(m,k=.9)=>{m.defines=Object.assign({},m.defines,{TRANSL:k.toFixed(2)});return m};
const SC=THREE.ShaderChunk,ON='#if defined(TOON)&&defined(TRANSL)&&defined(USE_FOG)\n';
SC.lights_toon_pars_fragment=ON+'uniform vec4 sssL;uniform vec3 sssC;\n#endif\n'+SC.lights_toon_pars_fragment;
SC.lights_fragment_end+='\n'+ON+`if(sssL.w>.01){vec3 tn=normalize((vec4(normal,0.)*viewMatrix).xyz),tv=-normalize(vFogWP),th=normalize(sssL.xyz+tn*.35);
 float haz=pow(max(dot(tv,-th),0.),3.),paso=max(dot(-tn,sssL.xyz),0.),borde=1.-abs(dot(tn,tv));
 vec3 tc=diffuseColor.rgb*(.35+1.5*diffuseColor.rgb);
 reflectedLight.directDiffuse+=min(tc*sssC*(sssL.w*TRANSL*(haz*.85+paso*.3)*mix(.3,1.,borde)),vec3(.45));}
#endif
`;
