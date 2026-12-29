/* flujo.js — lectura de un mapa de flujo (salto.js los calcula; los usan las cortinas de agua y agua() de reflejo.js) */
export const FLUYE=`uniform sampler2D flT;
 /* ruido arrastrado por el flujo: dos copias desfasadas media vuelta; cuando una salta, la otra está a plena vista */
 vec4 fluye(vec2 p,vec2 f,float t){float a=fract(t),b=fract(t+.5);return mix(texture2D(noiseTex,p-f*(a-.5)),texture2D(noiseTex,p-f*(b-.5)+vec2(.37,.61)),abs(1.-2.*a));}`;
