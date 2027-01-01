/* relieve.js — normal mapping para los materiales toon con textura pintada (madera, piedra, teja, roca, corteza, paja, tablas).
   El mapa de normales sale del propio dibujo: lo oscuro (vetas, juntas, grietas) se hunde y lo claro sobresale; así luz y pintura siempre coinciden.
   Con sombreado por bandas un mapa de normales normal ensucia el borde de cada banda; por eso aquí se reparte en dos:
     · las bandas ven solo una parte de la normal con relieve (BANDA), lo justo para que el borde no sea una línea recta;
     · el resto entra como luz continua: la diferencia entre la normal con y sin relieve, vista desde el sol/luna y desde el cielo.
   Follaje, hierba y tela quedan fuera: apenas se nota y son lo que más píxeles repinta en el iPad. */
import * as THREE from 'three';
import {gn} from './noise.js';
/* r: [rugosidad de lo alto y pulido, rugosidad de lo hondo] · s: profundidad del relieve al generar el mapa · k: fuerza en el material · blur: radio de suavizado (quita el grano) */
const REL={wood:{s:2.2,k:.8,blur:1,r:[.6,.92]},woodV:{s:2.2,k:.8,blur:1,r:[.6,.92]},plank:{s:2.6,k:.9,blur:1,r:[.48,.9]},kawara:{s:3,k:1,blur:1,r:[.34,.72]},cal:{s:1.1,k:.6,blur:2,r:[.85,.97]},namako:{s:2.4,k:.9,blur:1,r:[.4,.9]},cedro:{s:1.5,k:.7,blur:1,r:[.6,.92]},bark:{s:3.2,k:1,blur:1,r:[.85,1]},rock:{s:3,k:1,blur:2,r:[.66,.96]},stone:{s:2.6,k:.9,blur:1,r:[.6,.95]},shingle:{s:2.4,k:1,blur:1,ramp:.5,r:[.36,.75]},straw:{s:1.8,k:.8,blur:1,r:[.7,.96]},hewn:{s:2.2,k:.8,blur:1,r:[.58,.92]}};
const BANDA=.3,maps=new WeakMap();
/* El brillo medio va escrito en el sombreador, así que cada valor distinto es un programa más que compilar. Con cuatro pasos (error < .05, no se distingue)
   el estanque de lotos estrena 3 programas en vez de 14 y la casa del samurái 5 en vez de 15: ahí estaban los tirones al acercarse. */
export const bri=v=>v<.6?'0.54':v<.72?'0.65':v<.87?'0.78':'0.92';
/* lienzo -> altura: se lee antes de las aguadas, para que las manchas de color no se vuelvan bultos */
/* En el Río el mapa de normales no se nota (cambiaba el 0,2 % de los píxeles): allí cada textura solo aporta su rugosidad media (define BRI) y no se genera nada más. */
const PLANO=typeof location!=='undefined'&&/rio3d/.test(location.pathname);
export function heightOf(kind,g,S){const o=REL[kind];if(!o)return null;if(PLANO)return 1;const d=g.getImageData(0,0,S,S).data;let h=new Float32Array(S*S);
  for(let i=0;i<h.length;i++)h[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  /* teja: cada hilera sube hacia su borde inferior, que monta sobre la siguiente */
  if(o.ramp){const r=S/6;for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]+=o.ramp*((y%r)/r)}
  for(let n=0;n<o.blur;n++){const q=new Float32Array(S*S),w=v=>(v+S)%S;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++)q[y*S+x]=(h[y*S+x]*4+(h[y*S+w(x+1)]+h[y*S+w(x-1)]+h[w(y+1)*S+x]+h[w(y-1)*S+x])*2+h[w(y+1)*S+w(x+1)]+h[w(y+1)*S+w(x-1)]+h[w(y-1)*S+w(x+1)]+h[w(y-1)*S+w(x-1)])/16;h=q}
  return h}
/* altura -> normales en espacio tangente (Sobel), repetible; las filas van de abajo arriba como las UV */
export function normalFrom(kind,h,S,colorTex){if(PLANO){maps.set(colorTex,{b:bri((REL[kind].r[0]+REL[kind].r[1])/2)});return}const s=REL[kind].s,[r0,r1]=REL[kind].r,d=new Uint8Array(S*S*4),H=(x,y)=>h[((y+S)%S)*S+(x+S)%S];
  /* rugosidad (canal alfa): lo que sobresale está pulido por el uso y lo hondo queda mate; encima, manchas de desgaste con ruido */
  /* cavidades (canal azul): lo que queda por debajo de su alrededor recibe menos cielo; la z de la normal se reconstruye en el sombreador */
  const hb=new Float32Array(S*S);{const R=7,w=1/(2*R+1),q=new Float32Array(S*S);
    for(let y=0;y<S;y++){let s=0;for(let i=-R;i<=R;i++)s+=H(i,y);for(let x=0;x<S;x++){q[y*S+x]=s*w;s+=H(x+R+1,y)-H(x-R,y)}}
    for(let x=0;x<S;x++){let s=0;for(let i=-R;i<=R;i++)s+=q[((i+S)%S)*S+x];for(let y=0;y<S;y++){hb[y*S+x]=s*w;s+=q[((y+R+1)%S)*S+x]-q[((y-R+S)%S)*S+x]}}}
  let mn=9,mx=-9;for(const v of h){if(v<mn)mn=v;if(v>mx)mx=v}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const a=H(x-1,y-1),b=H(x,y-1),c=H(x+1,y-1),e=H(x-1,y),f=H(x+1,y),g=H(x-1,y+1),i=H(x,y+1),j=H(x+1,y+1);
    const nx=-(c+2*f+j-a-2*e-g)*s,ny=(g+2*i+j-a-2*b-c)*s,l=Math.hypot(nx,ny,1),k=((S-1-y)*S+x)*4;
    d[k]=(nx/l*.5+.5)*255;d[k+1]=(ny/l*.5+.5)*255;d[k+2]=255*Math.max(0,1-Math.max(0,hb[y*S+x]-H(x,y))*2.6);const t=(H(x,y)-mn)/(mx-mn||1),des=.5+gn(x/S*5,y/S*5,5)*.7;d[k+3]=Math.max(0,Math.min(1,r1+(r0-r1)*Math.max(0,Math.min(1,t*.6+des*.4))))*255}
  /* semilla propia para la UUID: no altera la secuencia de Math.random del escenario */
  const mr=Math.random;let q=kind.length*.0731+kind.charCodeAt(0)*.0137;Math.random=()=>(q=(q*997.13+.731)%1);let t;
  try{t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat)}finally{Math.random=mr}
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
  maps.set(colorTex,{t,k:REL[kind].k})}
/* todo MeshToonMaterial que use una textura con relieve recibe su mapa solo, se cree donde se cree */
const TP=THREE.MeshToonMaterial.prototype,base=THREE.Material.prototype.setValues;
TP.setValues=function(v){base.call(this,v);const m=this.map&&maps.get(this.map);if(m&&m.b){if(!this.defines||this.defines.BRI!==m.b)this.defines=Object.assign({},this.defines,{BRI:m.b})}
  else if(m&&!this.normalMap){this.normalMap=m.t;this.normalScale.set(m.k,m.k)}};
/* three distingue {A,B} de {B,A} y compila el mismo programa dos veces: los define se ordenan justo antes de buscarlo */
const clave=TP.customProgramCacheKey;TP.customProgramCacheKey=function(){const d=this.defines;if(d){const k=Object.keys(d),o=[...k].sort();if(o.some((n,i)=>n!==k[i])){const v=o.map(n=>d[n]);for(const n of k)delete d[n];o.forEach((n,i)=>d[n]=v[i])}}return clave.call(this)};
const copia=TP.copy;TP.copy=function(s){copia.call(this,s);if(s.defines&&'BRI'in s.defines)this.defines=Object.assign({},this.defines,{BRI:s.defines.BRI});return this};
/* ---------- brillo estilizado (roughness map) ----------
   El toon de three no tiene especular; se añade uno suave, con la rugosidad por píxel: baja = reflejo pequeño e intenso, alta = casi mate.
   · MOJ.x = humedad 0..1 (lluvia): baja la rugosidad y oscurece, más en lo que mira al cielo · MOJ.y = altura de la línea de agua (franja siempre húmeda)
   · SECO = caja x0,x1,z0,z1 bajo techo que no se moja, hasta la altura MOJ.z.
   · LACA y METAL (defines) son materiales lisos sin textura: barandales y torii lacados, remates y campana de bronce.
   Tope de intensidad y apagado a distancia para que nada titile (WCAG 2.3.1). */
export const MOJ={value:new THREE.Vector4(0,-999,0,0)},SECO={value:new THREE.Vector4(1,-1,1,-1)};
const LACAS=new Set([0x9a2f28,0x7e241f,0xc23f33,0xb5473a,0xc4452f,0xb3322b,0xb23a2e,0xa8322b,0xa8392b,0x8e3d2e,0xa14a38,0xa33a2e]),METALES=new Set([0xd9a85a,0xb4893f,0xd9b04a,0xc9a14a,0x8a6f3c]);
/* por color exacto de la paleta: así no brillan por error los arces rojos ni los ginkgos */
export function acabado(m,c){const h=new THREE.Color(c).getHex(),k=LACAS.has(h)?'LACA':METALES.has(h)?'METAL':null;if(k)m.defines=Object.assign({},m.defines,{[k]:''});return m}
/* humedad: se moja en unos 15 s y tarda más de un minuto en secarse */
export function mojar(dt,lluvia){const v=MOJ.value;v.x+=(lluvia-v.x)*Math.min(1,dt*(lluvia>v.x?.07:.018))}

/* faroles: son halos, no luces. Los cuatro más cercanos a la cámara dan reflejo cálido (y un poco de luz) a madera, piedra, laca y metal.
   Cada uno conserva su ranura y entra o sale con un fundido, así nunca salta un reflejo. */
export const FAROL={value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,0))};
const ran=[null,null,null,null],kk=[0,0,0,0],_w=new THREE.Vector3();let fT=0,cer=[];
export function farolesCerca(dt,grupos,cam,brilloNoche){
  fT-=dt;if(fT<=0){fT=.3;cer=[];
    for(const g of grupos){if(Math.abs(g.position.z-cam.position.z)>130)continue;for(const m of g.children){const h=m.userData.halos;if(!h)continue;
      for(let i=0;i<h.B.length;i++){_w.set(h.C[i*3],h.C[i*3+1],h.C[i*3+2]).applyMatrix4(m.matrixWorld);const d=_w.distanceTo(cam.position);if(d<30)cer.push({id:m.uuid+i,x:_w.x,y:_w.y,z:_w.z,d,b:h.B[i]*Math.min(1.3,h.S[i]/3)})}}}
    cer.sort((a,b)=>a.d-b.d);const top=[];for(const c of cer){if(top.length>3)break;if(!top.some(t=>Math.hypot(t.x-c.x,t.y-c.y,t.z-c.z)<1.2))top.push(c)}
    for(let i=0;i<4;i++)if(ran[i]){const s=top.find(t=>t.id===ran[i].id);ran[i].on=!!s;if(s)s.ya=1}
    for(const t of top)if(!t.ya){const i=ran.findIndex((r,j)=>!r||(!r.on&&kk[j]<.02));if(i>=0){ran[i]=t;t.on=true;kk[i]=0}}}
  for(let i=0;i<4;i++){const r=ran[i];if(!r)continue;kk[i]+=((r.on?1:0)-kk[i])*Math.min(1,dt*2.5);const d=Math.hypot(r.x-cam.position.x,r.y-cam.position.y,r.z-cam.position.z);
    FAROL.value[i].set(r.x,r.y,r.z,kk[i]*r.b*brilloNoche*Math.max(0,Math.min(1,(30-d)/10)))}}

const SC=THREE.ShaderChunk,REP='#if defined(TOON)&&defined(USE_NORMALMAP_TANGENTSPACE)\n',ON='#if defined(TOON)&&(defined(USE_NORMALMAP_TANGENTSPACE)||defined(LACA)||defined(METAL)||defined(ROCA)||((defined(RUG)||defined(BRI))&&!defined(VEG)))\n';
const must=(s,a,b)=>{if(!s.includes(a))throw new Error('relieve.js: cambió el sombreador de three: '+a.slice(0,50));return s.replace(a,b)};
/* el mapa de normales trae la rugosidad en alfa: una sola lectura para las dos cosas */
SC.normal_fragment_maps=ON+'vec3 rG=normal;\n#endif\n'+must(SC.normal_fragment_maps,'vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec4 mapT=texture2D(normalMap,vNormalMapUv);vec3 mapN=vec3(mapT.xy*2.-1.,0.);mapN.z=sqrt(max(.04,1.-dot(mapN.xy,mapN.xy)));')+'\n'+REP+`vec3 rD=normal-rG;gN=normal;gR=mapT.a;gC=mapT.b;normal=normalize(rG+rD*${BANDA.toFixed(2)});\n#endif\n`+ON+`
#ifndef USE_NORMALMAP_TANGENTSPACE
 gN=normal;
#ifdef BRI
 gR=BRI;
#else
 gR=.8;
#endif
#endif
 float gP=smoothstep(.3,.8,gR);   /* poros: lo mate absorbe agua y se oscurece; lo pulido no */
#ifdef LACA
 gR=.3;gP=.15;
#endif
#ifdef METAL
 gR=.36;gP=0.;
#endif
 gM=0.;
#if defined(RUG)&&!defined(LACA)&&!defined(METAL)
 gR=vRug;gP=.35;
#elif defined(ROCA)
 gR=nRug;gP=.6;
#endif
#ifdef USE_FOG
#if (defined(LACA)||defined(METAL))&&defined(RUG)
 gR=mix(.16,.78,vRug);   /* pieza tallada: cantos pulidos y huecos mates */
#ifdef PATINA
 /* bronce viejo: cardenillo donde no llega el roce */
 {float pt=smoothstep(.5,.85,vRug);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.27,.21),pt*.75);gR=mix(gR,.92,pt);}
#endif
#endif
 {vec3 gw=cameraPosition+vFogWP;float up=max(dot(rG,viewMatrix[1].xyz),0.);
  float bajo=step(seco.x,gw.x)*step(gw.x,seco.y)*step(seco.z,gw.z)*step(gw.z,seco.w)*step(gw.y,moj.z);
  gM=max(moj.x*(.4+.6*up)*(1.-bajo),.8*(1.-smoothstep(moj.y+.04,moj.y+.34,gw.y)));}
#endif
 /* la película de agua rellena los poros y la laca es lisa: el reflejo sigue la forma y no cada grano (sin puntitos que titilen) */
 float gL=gM*.88;
#ifdef LACA
 gL=1.;
#endif
 gN=normalize(mix(gN,rG,gL));gR=mix(gR,gR*.38,gM);gF=(1.-smoothstep(20.,48.,length(vViewPosition)))*(1.-moj.w);
#ifdef SIN_BRI
 gF=0.;
#endif
 {float a=1.-gR;gE=exp2(1.5+7.5*a);gI=a*a*(.6+gE*.02);}   /* una vez por píxel, no una por luz */

 diffuseColor.rgb*=1.-.3*gM*gP;
#endif
`;
SC.common+='\n#if defined(TOON)&&defined(RUG)\nvarying float vRug;\n#endif\n';
SC.color_pars_vertex+='\n#if defined(TOON)&&defined(RUG)\nattribute float aRug;\n#endif\n';
SC.begin_vertex+='\n#if defined(TOON)&&defined(RUG)\n vRug=aRug;\n#endif\n';
SC.lights_toon_pars_fragment=ON+`uniform vec4 moj,seco;
#ifndef U_FAROL
#define U_FAROL
uniform vec4 farol[4];
#endif
vec3 gN,gS=vec3(0.);float gR,gM,gF,gE,gI,gC=1.;
/* exp2(e·(x−1)·1,44) es la gaussiana que sigue a pow(x,e) sin su logaritmo. N, L y V en el mismo marco (vista o mundo) */
void brillo(vec3 N,vec3 L,vec3 col,vec3 V){gS+=col*(smoothstep(0.,.25,dot(N,L))*gI*exp2(gE*1.4427*(dot(N,normalize(L+V))-1.)));}
#endif
`+must(SC.lights_toon_pars_fragment,'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n'+ON+' if(gF>0.)brillo(gN,directLight.direction,directLight.color,geometryViewDir);\n#endif\n');
SC.lights_fragment_end+='\n'+REP+`#if NUM_DIR_LIGHTS>0
 reflectedLight.directDiffuse*=clamp(1.+1.15*dot(rD,directionalLights[0].direction),.35,1.6);
#endif
 reflectedLight.indirectDiffuse*=clamp(1.+.55*dot(rD,viewMatrix[1].xyz),.55,1.4);
 {float cv=mix(1.,gC,.75);reflectedLight.indirectDiffuse*=cv;reflectedLight.directDiffuse*=mix(1.,cv,.6);gS*=gC;}
#endif
`+ON+`#ifdef USE_FOG
 /* faroles en marco de mundo: así no se gira cada uno a la vista. La suma se hace en un número y el color se pone al final */
 if(gF>0.&&farol[0].w+farol[1].w+farol[2].w+farol[3].w>.004){vec3 gw=cameraPosition+vFogWP,nw=(vec4(gN,0.)*viewMatrix).xyz,vw=-normalize(vFogWP);float sd=0.;
  for(int i=0;i<4;i++){vec3 gd=farol[i].xyz-gw;float d2=dot(gd,gd);if(farol[i].w<.004||d2>121.)continue;/* alcance 11 m */float fl=farol[i].w*5./(1.+.3*d2)*(1.-d2/121.);gd*=inversesqrt(d2+1e-6);
   brillo(nw,gd,vec3(1.6,.992,.48)*fl,vw);sd+=fl*max(dot(nw,gd),0.);}
  reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.62,.3)*(sd*.4*RECIPROCAL_PI);}
#endif
 if(gF>0.){float a=1.-gR;vec3 gT=vec3(1.);
#ifdef METAL
 gT=diffuseColor.rgb*1.6;
#endif
#if NUM_HEMI_LIGHTS>0
 /* reflejo del cielo en ángulo rasante: es lo que hace leer «mojado» a un piso */
 {vec3 gU=reflect(-geometryViewDir,gN);float gh=.5+.5*dot(gU,hemisphereLights[0].direction);
  gS+=hemisphereLights[0].skyColor*gh*a*a*(.08+.75*pow2(pow2(1.-max(dot(gN,geometryViewDir),0.))));
#ifdef METAL
  gS+=mix(hemisphereLights[0].groundColor*.35,hemisphereLights[0].skyColor,smoothstep(-.35,.75,dot(gU,hemisphereLights[0].direction)))*.55;
#endif
 }
#endif
 reflectedLight.directDiffuse+=min(gS*gT*RECIPROCAL_PI*gF,vec3(.55));}
#endif
`;
