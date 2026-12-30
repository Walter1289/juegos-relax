/* pbr.js — juegos de texturas físicas para lo vivo y lo suelto: hojas, agujas, musgo, hierba y arena.
   Aquí no se pinta un dibujo y se le saca relieve: se amontonan piezas con forma (cada hoja con su nervio y su inclinación, cada brizna, cada guijarro) en un
   mapa de alturas, y de esa misma geometría salen todos los canales, así que luz, hueco y color coinciden siempre:
     r,g = normal · b = oclusión del montón (los huecos entre hojas) · a = tono propio de cada pieza (color y rugosidad varían juntos).
   Todo cabe en UNA textura en capas (sampler2DArray): una sola lectura por píxel y ningún cambio de textura entre materiales.
   No usa UV: se proyecta por el eje dominante de la normal, en metros, desde la posición sin viento (las hojas no «nadan» al mecerse la copa).
   El color sigue siendo el del material o la instancia: los mapas solo lo modulan alrededor de su valor. */
import * as THREE from 'three';
import {ROCA_SDF} from './sdf.js';
import {gn,celda} from './noise.js';
/* fbm que se repite cada p celdas */
const fbm=(x,y,oct,p)=>{let s=0,a=1,t=0;for(let i=0;i<oct;i++,a*=.5,x*=2,y*=2,p*=2){s+=gn(x+i*p,y,p)*a;t+=a}return s/t};
const S=256,CAPAS=['hoja','aguja','musgo','hierba','arena','roca','flor','corteza'];
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* pone una pieza alargada: (x,y) base, a = ángulo, L largo, W semiancho, z altura, incl = cuánto sube hacia la punta, f(u,v) → altura extra; gana la más alta */
function pieza(h,id,x,y,a,L,W,z,incl,tono,perfil,forma){const c=Math.cos(a),s=Math.sin(a),R=Math.ceil(Math.hypot(L/2,W))+1,mx=x+c*L/2,my=y+s*L/2;
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const px=Math.round(mx)+i,py=Math.round(my)+j,dx=px-x,dy=py-y,u=(dx*c+dy*s)/L;if(u<0||u>1)continue;const w=perfil(u)*W,v=(dy*c-dx*s);if(Math.abs(v)>w)continue;
    const q=((py%S+S)%S)*S+(px%S+S)%S,e=z+incl*u+forma(u,v/w,v);if(e>h[q]){h[q]=e;id[q]=tono+(Math.abs(v)<.9&&W>5?.16:0)}}}
const HOJA=u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.75),BRIZNA=u=>1-u*u*.9;
const hacer={
 /* follaje ancho: tres mantos de hojas; cada una doblada en V por el nervio y con la punta caída */
 hoja(h,id){const r=azar(11);for(let n=0;n<330;n++){const k=n/330,a=-1.57+(r()-.5)*3.6,L=30+r()*20;pieza(h,id,r()*S,r()*S,a,L,L*(.26+r()*.08),k*20,(r()-.35)*7,.18+r()*.62,HOJA,(u,v)=>3.2*Math.abs(v)*(1-u*.5)-5*u*u+.5*Math.sin((u*9-Math.abs(v)*2.2)*3.1))}return{s:.19,ao:.075}},
 /* conífera: ramitas que cuelgan, cada una con agujas a los lados */
 aguja(h,id){const r=azar(23);for(let n=0;n<230;n++){const x=r()*S,y=r()*S,a=1.57+(r()-.5)*1.1,z=n/230*18,t=.2+r()*.6,L=34+r()*22;
   for(let i=0;i<15;i++){const u=i/15,px=x+Math.cos(a)*L*u,py=y+Math.sin(a)*L*u;for(const sd of[-1,1])pieza(h,id,px,py,a+sd*(.75-u*.35+(r()-.5)*.2),13-u*4,1.5,z+u*2,1.6,t+(r()-.5)*.16,BRIZNA,(u2,v)=>1.4*(1-v*v))}}return{s:.24,ao:.09}},
 /* musgo: cojines redondos cubiertos de brotes diminutos */
 musgo(h,id){const r=azar(37);for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]=fbm(x/S*5,y/S*5,3,5)*7;
  for(let n=0;n<1900;n++){const x=r()*S,y=r()*S,q=((y|0)*S+(x|0)),b=fbm(x/S*5,y/S*5,3,5),R=2.4+r()*3.4;pieza(h,id,x-R,y,0,R*2,R,b*7+r()*3.4,0,.2+b*.35+r()*.42,u=>Math.sqrt(Math.max(0,1-(2*u-1)**2)),(u,v)=>{const c=2*u-1;return R*.75*Math.sqrt(Math.max(0,1-c*c*.9-v*v*.1*(1-c*c)))})}return{s:.3,ao:.11}},
 /* prado visto desde arriba: matas de briznas que se abren, y algún trébol */
 hierba(h,id){const r=azar(53);for(let n=0;n<260;n++){const x=r()*S,y=r()*S,z=n/260*9,t=.2+r()*.5,m=7+r()*6|0;for(let i=0;i<m;i++)pieza(h,id,x,y,r()*6.283,13+r()*17,1.5+r()*1.1,z,3+r()*4,t+(r()-.5)*.22,BRIZNA,(u,v)=>1.5*(1-v*v)-4*u*u)}
  for(let n=0;n<16;n++){const x=r()*S,y=r()*S,a=r()*6.283;for(let i=0;i<3;i++)pieza(h,id,x,y,a+i*2.094,8,3.6,17,1,.78,HOJA,(u,v)=>1.2*Math.abs(v))}return{s:.2,ao:.075}},
 /* orilla: arena peinada por el agua, grano y guijarros medio enterrados */
 arena(h,id){const r=azar(71);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,q=y*S+x;h[q]=2.4*Math.sin((v*7+gn(u*3,v*3,3)*.55)*6.28318)+fbm(u*7,v*7,3,7)*4+(r()-.5)*1.1;id[q]=.5+gn(u*4+9,v*4,4)*.22+(r()-.5)*.14}
  for(let n=0;n<120;n++){const R=2+Math.pow(r(),3)*9,x=r()*S,y=r()*S,t=.22+r()*.7;pieza(h,id,x,y,r()*3.14,R*2.3,R,1.4,0,t,u=>Math.sqrt(Math.max(0,1-(2*u-1)**2)),(u,v)=>{const c=2*u-1;return R*.62*Math.sqrt(Math.max(0,(1-c*c)*(1-v*v)))-.8})}return{s:.2,ao:.06}},
 /* roca: lomos romos y vaguadas afiladas, alguna fractura que se interrumpe, picado y manchas de liquen (tono) */
 roca(h,id){for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,q=y*S+x,wx=gn(u*4,v*4,4)*.35,wy=gn(u*4+3,v*4,4)*.35,[a,b,n]=celda(u*4+wx,v*4+wy,4),[c,d]=celda(u*11+wx*2,v*11,11),r=b-a,m=gn(u*5+1,v*5,5);
   const fr=Math.max(0,1-r/.05)*Math.max(0,Math.min(1,.1+m*1.9)),cr=Math.abs(gn(u*5+wx,v*5+wy,5)),cs=Math.abs(gn(u*13+wx*2,v*13,13)),fi=Math.max(0,1-(d-c)/.09)*Math.max(0,m*1.7-.25),pi=Math.max(0,gn(u*37,v*37,37)-.3),li=Math.max(0,Math.min(1,(gn(u*6+2,v*6+4,6)+gn(u*23,v*23,23)*.45-.24)*5));
   h[q]=n*2+fbm(u*4,v*4,2,4)*6+Math.min(cr,.35)*16+Math.min(cs,.3)*5+fbm(u*24,v*24,2,24)*1.8-fr*3-fi*1.6-pi*3+li*.9;id[q]=.42+(n-.5)*.22+gn(u*9,v*9,9)*.14+li*.3-fr*.2}return{s:.2,ao:.06}},
 /* cerezo en flor: racimos de flores de cinco pétalos, con el centro más oscuro y alguna hojita */
 flor(h,id){const r=azar(97),PET=u=>Math.pow(Math.sin(Math.PI*Math.min(1,u*.86+.02)),.6);for(let n=0;n<520;n++){const x=r()*S,y=r()*S,z=n/520*17,a=r()*6.283,t=.4+r()*.5,L=8.5+r()*4.5;
   if(n%9===4){pieza(h,id,x,y,a,20,5,z,3,.02,HOJA,(u,v)=>2*Math.abs(v));continue}
   for(let i=0;i<5;i++)pieza(h,id,x,y,a+i*1.2566,L,L*.4,z,3.2,t+(r()-.5)*.1,PET,(u,v)=>1.6*Math.abs(v)*u);pieza(h,id,x-2,y,0,4,2,z+2.2,0,.08,()=>1,()=>0)}return{s:.2,ao:.085}},
 /* corteza para troncos sin UV: placas alargadas y surcos hondos */
 corteza(h,id){for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,wx=gn(u*6,v*6,6)*.5,[a,b,n]=celda(u*9+wx,v*3+gn(u*3,v*3,3)*.4,9,3),su=Math.max(0,1-(b-a)/.22);h[y*S+x]=n*3+gn(u*48,v*8,0)*1.2+gn(u*20,v*20,20)-su*su*9;id[y*S+x]=.5+(n-.5)*.4-su*.25}return{s:.22,ao:.07}}};
function monta(){const d=new Uint8Array(S*S*4*CAPAS.length);CAPAS.forEach((n,l)=>{const h=new Float32Array(S*S).fill(-7),id=new Float32Array(S*S).fill(.3),{s,ao}=hacer[n](h,id),B=new Float32Array(S*S),q=new Float32Array(S*S),R=6,w=1/(2*R+1);
  for(let y=0;y<S;y++){let t=0;for(let i=-R;i<=R;i++)t+=h[y*S+(i+S)%S];for(let x=0;x<S;x++){q[y*S+x]=t*w;t+=h[y*S+(x+R+1)%S]-h[y*S+(x-R+S)%S]}}
  for(let x=0;x<S;x++){let t=0;for(let i=-R;i<=R;i++)t+=q[((i+S)%S)*S+x];for(let y=0;y<S;y++){B[y*S+x]=t*w;t+=q[((y+R+1)%S)*S+x]-q[((y-R+S)%S)*S+x]}}
  let m=0;for(const v of id)m+=v;m=.5-m/(S*S);   /* tono medio en .5: a lo lejos el color queda como estaba */
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,gx=(h[y*S+(x+1)%S]-h[y*S+(x-1+S)%S])*s,gy=(h[((y+1)%S)*S+x]-h[((y-1+S)%S)*S+x])*s,k=1/Math.hypot(gx,gy,1),o=(l*S*S+i)*4;
    d[o]=(-gx*k*.5+.5)*255;d[o+1]=(-gy*k*.5+.5)*255;d[o+2]=255*Math.max(0,Math.min(1,.8-(B[i]-h[i])*ao));d[o+3]=255*Math.max(0,Math.min(1,id[i]+m))}});return d}
/* la UUID de la textura no debe gastar Math.random: de esa secuencia sale el escenario */
export const VEG={value:(()=>{const mr=Math.random;let q=.417;Math.random=()=>(q=(q*997.13+.731)%1);try{const t=new THREE.DataArrayTexture(monta(),S,S,CAPAS.length);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t}finally{Math.random=mr}})()};
export const capa=n=>CAPAS.indexOf(n);
/* veg(material, capa, metros que cubre la textura). Los materiales con caché de la cabaña se clonan: su color lo comparten objetos que no son plantas */
const hechos=new Map();
export function veg(m,n='hoja',met){const T=met||{hoja:2.3,aguja:2,musgo:1.1,hierba:1.8,arena:2.4,roca:2.6,flor:1.7,corteza:2}[n];let r=m;
  if(m.userData.kind!==undefined&&!m.userData.propio){const k=m.uuid+n+T;if(hechos.has(k))return hechos.get(k);r=m.clone();r.defines=Object.assign({},m.defines);hechos.set(k,r)}
  r.map=null;r.defines=Object.assign({},r.defines,{VEG:(1/T).toFixed(4),VEG_L:capa(n)+'.'});return r}
/* ---------- sombreador ---------- */
const SC=THREE.ShaderChunk,ON='#if defined(TOON)&&defined(VEG)\n';
/* corteza en la misma malla que la copa: no toma el color de la planta (en otoño se ponía roja, en verano lila) */
SC.color_vertex+='\n'+ON+'#if defined(VEG_A)&&defined(USE_COLOR)\n if(aCapa>6.5)vColor.rgb=color.rgb;\n#endif\n#endif\n';
SC.color_pars_vertex+='\n'+ON+'#ifdef VEG_A\nattribute float aCapa;\n#endif\n#endif\n';
SC.common+='\n'+ON+'varying vec3 vVp,vVn;\n#ifdef VEG_A\nvarying float vVa;\n#endif\n#endif\n';
SC.begin_vertex+='\n'+ON+` vec3 vgS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)),vgO=vec3(0.);
#ifdef USE_INSTANCING
 vgS*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vgO=fract(instanceMatrix[3].xyz*.37);   /* cada planta empieza en otro punto de la textura */
#endif
#ifdef USE_BATCHING
 vgS*=vec3(length(batchingMatrix[0].xyz),length(batchingMatrix[1].xyz),length(batchingMatrix[2].xyz));
#endif
 vVp=position*vgS*VEG+vgO;vVn=normal/vgS;
#ifdef VEG_A
 vVa=aCapa;
#endif
#endif
`;
SC.color_pars_fragment+='\n'+ON+`uniform mediump sampler2DArray vegA;
#ifndef U_SDF
#define U_SDF
uniform sampler2D sdfT;
#endif
#if !(defined(USE_NORMALMAP_TANGENTSPACE)||defined(LACA)||defined(METAL)||defined(ROCA)||defined(CANA))
uniform vec4 moj;
#endif
vec4 vgT;vec2 vgX,vgY;vec3 vgN,vgD;float vgR;
#endif
`;
SC.color_fragment+='\n'+ON+` {vec3 a=abs(vVn),px=dFdx(vVp),py=dFdy(vVp);vec2 u;
 if(a.y>max(a.x,a.z)*1.15){u=vVp.xz;vgX=px.xz;vgY=py.xz;}else if(a.x>a.z){u=vVp.zy;vgX=px.zy;vgY=py.zy;}else{u=vVp.xy;vgX=px.xy;vgY=py.xy;}
 float vL=VEG_L;
#ifdef VEG_A
 vL=vVa;   /* mallas con tronco y copa en una pieza */
#else
 if(vL<.5&&diffuseColor.b>diffuseColor.g*1.05&&diffuseColor.r>diffuseColor.b){vL=6.;u*=1.35;vgX*=1.35;vgY*=1.35;}   /* copa rosada: flores en vez de hojas */
#endif
#ifdef HOJA
 vgT=textureLod(vegA,vec3(u,vL),max(0.,log2(max(length(vgX),length(vgY))*float(textureSize(vegA,0).x))-.5));
#else
 vgT=textureGrad(vegA,vec3(u,vL),vgX,vgY);
#endif
#ifdef HOJA
 if(vL<6.5)vgT=mix(vec4(.5,.5,.86,.5),vgT,.38);   /* la hoja ya es geometría: la textura solo le deja el nervio */
#endif

${ROCA_SDF} /* rugosidad de cada capa: hoja encerada, aguja, musgo, hierba, arena, roca, pétalo, corteza; varía con el tono de cada pieza y sube en los huecos */
 const float RC[8]=float[8](.54,.66,.93,.7,.9,.8,.84,.95);vgR=RC[int(vL+.5)]-(vgT.a-.5)*.45+(1.-vgT.b)*.3;
#ifdef RUG
 vgR+=(vRug-.6)*.7;
#endif
 vgR=clamp(vgR*(1.-.62*moj.x),.38,1.);   /* tope: por debajo, las hojas mojadas chispean al mecerse (WCAG 2.3.1) */
 bool fl=vL>5.5&&vL<6.5;   /* entre flores, el hueco es rosa oscuro y no gris */
 diffuseColor.rgb*=mix(fl?.6:.42,fl?1.1:1.16,vgT.b)*(1.+(vgT.a-.5)*(fl?vec3(.22,.85,.6):vec3(.75,.55,.3)))*(1.-.16*moj.x);}
#endif
`;
SC.normal_fragment_maps+='\n'+ON+` {vec2 g=vgT.rg*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),r1=cross(q1,normal),r0=cross(normal,q0),T=r1*vgX.x+r0*vgY.x,B=r1*vgX.y+r0*vgY.y;
 float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:inversesqrt(d)*faceDirection;
 vgN=normalize(T*(g.x*k)+B*(g.y*k)+normal*sqrt(max(.05,1.-dot(g,g))));vgD=vgN-normal;normal=normalize(normal+vgD*.3);}   /* las bandas del toon ven un 30 %; el resto entra como luz continua (igual que en relieve.js) */
#endif
`;
SC.lights_fragment_end+='\n'+ON+`#if NUM_DIR_LIGHTS>0
 {vec3 vL=directionalLights[0].direction;reflectedLight.directDiffuse*=clamp(1.+1.1*dot(vgD,vL),.4,1.6);
 /* mismo lóbulo que brillo() en relieve.js; directLight ya trae la sombra */
 float a=1.-vgR,e=exp2(1.5+7.5*a),vf=(1.-smoothstep(16.,42.,length(vViewPosition)))*(1.-moj.w);
#ifdef SIN_BRI
 vf=0.;
#endif

 if(vf>0.){vec3 vs=directLight.color*smoothstep(0.,.25,dot(vgN,vL))*a*a*(.6+e*.02)*exp2(e*1.4427*(dot(vgN,normalize(vL+geometryViewDir))-1.));
#if NUM_HEMI_LIGHTS>0
 vs+=hemisphereLights[0].skyColor*(.5+.5*dot(reflect(-geometryViewDir,vgN),hemisphereLights[0].direction))*a*a*(.05+.5*pow2(pow2(1.-max(dot(vgN,geometryViewDir),0.))));
#endif
 reflectedLight.directDiffuse+=min(vs*vgT.b*RECIPROCAL_PI*vf,vec3(.4));}}
#endif
 reflectedLight.indirectDiffuse*=clamp(1.+.5*dot(vgD,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),.6,1.35);
#endif
`;
