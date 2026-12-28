/* lienzo.js — contexto WebGL opaco. three siempre pide el lienzo con transparencia, y entonces el navegador mezcla toda la pantalla con la página en cada
   fotograma; el juego nunca deja ver nada detrás. Si el equipo no lo admite devuelve undefined y three crea el suyo. */
export const lienzo=c=>{try{return c.getContext('webgl2',{alpha:false,depth:true,stencil:false,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance'})||undefined}catch(e){return undefined}};
