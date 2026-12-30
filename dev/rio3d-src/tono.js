/* tono.js — mapeo tonal propio, en espacio de pantalla y sin pasada extra: va al final de cada sombreador.
   Los operadores de cine (ACES, AgX) apagan los colores planos de un dibujo; este respeta los medios y solo trabaja donde hace falta:
   · hombro: lo que pasaría de blanco se comprime sin cambiar de color, así la bruma y los halos conservan forma en vez de quemarse
   · contraste suave alrededor de un pivote · contención de los colores muy saturados · sombras un punto frías y luces un punto cálidas
   P = (exposición, contraste, contención, tinte). Exposición 0 = apagado (espejo del agua, para no aplicarlo dos veces).
   La exposición sigue a la hora con mucha calma, como el ojo; nunca salta. */
import * as THREE from 'three';
export const TONO={P:{value:new THREE.Vector4(0,0,0,0)}};
const SC=THREE.ShaderChunk;
export const TONOGLSL=`
#ifndef U_TONO
#define U_TONO
uniform vec4 tmP;
vec3 tono(vec3 c){if(tmP.x<=0.)return c;c=max(c,vec3(0.))*tmP.x;
 float p=max(c.r,max(c.g,c.b));if(p>.76){float q=.76+.24*(1.-exp((.76-p)/.24));c*=q/p;c=mix(c,vec3(q),(1.-q/p)*.45);}
 float l=dot(c,vec3(.3,.59,.11));float s=l+tmP.y*l*(1.-l)*(l-.52)*4.;c*=s/max(l,.001);
 float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b));c=mix(c,vec3(s),tmP.z*smoothstep(.45,1.,(a-b)/max(a,.02))*smoothstep(.1,.4,a));
 return c*mix(vec3(1.),mix(vec3(.955,.985,1.05),vec3(1.012,1.,.982),smoothstep(.08,.72,s)),tmP.w);}
#endif
`;
SC.colorspace_pars_fragment+=TONOGLSL;
SC.colorspace_fragment+='\n#ifndef USE_FOG\ngl_FragColor.rgb=tono(gl_FragColor.rgb);\n#endif\n';
/* los que llevan niebla la mezclan después de convertir el color: ahí el tono va detrás de la niebla (fogfx.js) */
let e=.985;
export function tonoPaso(dt,{noche=0,niebla=0,bajo=0},on=1){const meta=.985+.13*noche-.06*niebla-.03*bajo;e+=(meta-e)*Math.min(1,dt*.5);if(Math.abs(meta-e)>.3)e=meta;TONO.P.value.set(on?e:0,.29-.07*noche,.3,.8)}

/* ---------- lo que todos los toon pagaban de más ----------
   · bandas: la textura de seis pasos (style.js toonGrad) se vuelve una cuenta con los mismos seis valores: una lectura menos por luz
   · luz puntual (el farol de la canoa, 22 m de alcance): fuera de él no aporta nada, pero se calculaba en cada píxel de cada edificio */
const cam_=(s,a,b)=>{if(!s.includes(a))throw new Error('tono.js: cambió el sombreador de three: '+a.slice(0,50));return s.replace(a,b)};
SC.gradientmap_pars_fragment=cam_(SC.gradientmap_pars_fragment,'return vec3( texture2D( gradientMap, coord ).r );','float gi=clamp(floor(coord.x*6.),0.,5.);return vec3((104.+34.*gi-4.*step(3.5,gi)-15.*step(4.5,gi))/255.);');
SC.lights_fragment_begin=SC.lights_fragment_begin.replace(/(getPointLightInfo\( pointLight, geometryPosition, directLight \);[\s\S]*?)RE_Direct\(/,(q,a)=>a+'if(directLight.visible)RE_Direct(');
if(!SC.lights_fragment_begin.includes('if(directLight.visible)RE_Direct('))throw new Error('tono.js: cambió lights_fragment_begin');
SC.lights_pars_begin=cam_(SC.lights_pars_begin,'void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\n','void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {\nif(pointLight.distance>0.){vec3 lv=pointLight.position-geometryPosition;if(dot(lv,lv)>=pointLight.distance*pointLight.distance||pointLight.color==vec3(0.)){light.direction=vec3(0.,1.,0.);light.color=vec3(0.);light.visible=false;return;}}\n');
