/* relieve.js — normal mapping para los materiales toon con textura pintada (madera, piedra, teja, roca, corteza, paja, tablas).
   El mapa de normales sale del propio dibujo: lo oscuro (vetas, juntas, grietas) se hunde y lo claro sobresale; así luz y pintura siempre coinciden.
   Con sombreado por bandas un mapa de normales normal ensucia el borde de cada banda; por eso aquí se reparte en dos:
     · las bandas ven solo una parte de la normal con relieve (BANDA), lo justo para que el borde no sea una línea recta;
     · el resto entra como luz continua: la diferencia entre la normal con y sin relieve, vista desde el sol/luna y desde el cielo.
   Follaje, hierba y tela quedan fuera: apenas se nota y son lo que más píxeles repinta en el iPad. */
import * as THREE from 'three';
/* s: profundidad del relieve al generar el mapa · k: fuerza en el material · blur: radio de suavizado (quita el grano) */
const REL={wood:{s:2.2,k:.8,blur:1},woodV:{s:2.2,k:.8,blur:1},plank:{s:2.6,k:.9,blur:1},bark:{s:3.2,k:1,blur:1},rock:{s:3,k:1,blur:2},stone:{s:2.6,k:.9,blur:1},shingle:{s:2.4,k:1,blur:1,ramp:.5},straw:{s:1.8,k:.8,blur:1},hewn:{s:2.2,k:.8,blur:1}};
const BANDA=.3,maps=new WeakMap();
/* lienzo -> altura: se lee antes de las aguadas, para que las manchas de color no se vuelvan bultos */
export function heightOf(kind,g,S){const o=REL[kind];if(!o)return null;const d=g.getImageData(0,0,S,S).data;let h=new Float32Array(S*S);
  for(let i=0;i<h.length;i++)h[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  /* teja: cada hilera sube hacia su borde inferior, que monta sobre la siguiente */
  if(o.ramp){const r=S/6;for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]+=o.ramp*((y%r)/r)}
  for(let n=0;n<o.blur;n++){const q=new Float32Array(S*S),w=v=>(v+S)%S;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++)q[y*S+x]=(h[y*S+x]*4+(h[y*S+w(x+1)]+h[y*S+w(x-1)]+h[w(y+1)*S+x]+h[w(y-1)*S+x])*2+h[w(y+1)*S+w(x+1)]+h[w(y+1)*S+w(x-1)]+h[w(y-1)*S+w(x+1)]+h[w(y-1)*S+w(x-1)])/16;h=q}
  return h}
/* altura -> normales en espacio tangente (Sobel), repetible; las filas van de abajo arriba como las UV */
export function normalFrom(kind,h,S,colorTex){const s=REL[kind].s,d=new Uint8Array(S*S*4),H=(x,y)=>h[((y+S)%S)*S+(x+S)%S];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const a=H(x-1,y-1),b=H(x,y-1),c=H(x+1,y-1),e=H(x-1,y),f=H(x+1,y),g=H(x-1,y+1),i=H(x,y+1),j=H(x+1,y+1);
    const nx=-(c+2*f+j-a-2*e-g)*s,ny=(g+2*i+j-a-2*b-c)*s,l=Math.hypot(nx,ny,1),k=((S-1-y)*S+x)*4;
    d[k]=(nx/l*.5+.5)*255;d[k+1]=(ny/l*.5+.5)*255;d[k+2]=(1/l*.5+.5)*255;d[k+3]=255}
  /* semilla propia para la UUID: no altera la secuencia de Math.random del escenario */
  const mr=Math.random;let q=kind.length*.0731+kind.charCodeAt(0)*.0137;Math.random=()=>(q=(q*997.13+.731)%1);let t;
  try{t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat)}finally{Math.random=mr}
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  maps.set(colorTex,{t,k:REL[kind].k})}
/* todo MeshToonMaterial que use una textura con relieve recibe su mapa solo, se cree donde se cree */
const TP=THREE.MeshToonMaterial.prototype,base=THREE.Material.prototype.setValues;
TP.setValues=function(v){base.call(this,v);const m=this.map&&maps.get(this.map);if(m&&!this.normalMap){this.normalMap=m.t;this.normalScale.set(m.k,m.k)}};
const SC=THREE.ShaderChunk,ON='#if defined(TOON)&&defined(USE_NORMALMAP_TANGENTSPACE)\n';
SC.normal_fragment_maps=ON+'vec3 rG=normal;\n#endif\n'+SC.normal_fragment_maps+'\n'+ON+`vec3 rD=normal-rG;normal=normalize(rG+rD*${BANDA.toFixed(2)});\n#endif\n`;
SC.lights_fragment_end+='\n'+ON+`#if NUM_DIR_LIGHTS>0
 reflectedLight.directDiffuse*=clamp(1.+1.15*dot(rD,directionalLights[0].direction),.35,1.6);
#endif
 reflectedLight.indirectDiffuse*=clamp(1.+.55*dot(rD,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),.55,1.4);
#endif
`;
