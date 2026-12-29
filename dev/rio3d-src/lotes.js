/* lotes.js — junta en una sola orden de dibujo las piezas pequeñas que comparten acabado (criaturas, canoa, linternas, campanillas…).
   En Safari cada orden cruza a otro proceso, así que cien mallas de 80 vértices cuestan más que una de 8000.
   · Nada cambia para quien las creó: la malla original sigue en la escena, se anima y se oculta como siempre, pero ya no se dibuja ella
     (su layers.test devuelve false); en su lugar, un BatchedMesh copia su matriz, su color y su visibilidad antes de cada pasada.
   · Una pieza que cambia su geometría o su brillo propio sale del lote sola. Con userData.noLote no entra nunca.
   · Los halos aditivos sueltos (sprites con la textura de brillo) van aparte, en una malla instanciada. */
import * as THREE from 'three';
import {firma} from './style.js';
const LO=new Map();export const LT={LO,on:true,n:0,lotes:0};
const MAXV=4200,MIN=5,REG=new Map(),nada=()=>false;let R=null,esc=null,cam=null,glow=null;
const apta=o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||o.userData.noLote||Array.isArray(m)||!m||m.userData.nat||m._obc||m.normalMap&&!m.map||m.morphTargets)return false;
  if(!(m.isMeshToonMaterial||m.isMeshBasicMaterial)||(m.transparent&&!(m.isMeshBasicMaterial&&!m.map&&m.blending===THREE.NormalBlending))||m.blending===THREE.AdditiveBlending||m.alphaTest||m.wireframe)return false;
  const g=o.geometry,p=g.attributes.position;return p&&!g.isInstancedBufferGeometry&&!g.morphAttributes.position&&p.count<=MAXV&&o.matrixWorld.determinant()>0&&g.drawRange.count===Infinity&&o.onBeforeRender===THREE.Object3D.prototype.onBeforeRender};
const clave=o=>firma(o.material)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+o.renderOrder+(o.material.depthTest?1:0)+(o.material.fog?1:0)+(o.material.map?'':'s');
/* geometría con índice y exactamente los atributos del lote; el color del material va aparte, por pieza, porque puede cambiar */
const prepara=(o)=>{const m=o.material,s=o.geometry,g=new THREE.BufferGeometry(),n=s.attributes.position.count;g.setAttribute('position',s.attributes.position);if(!s.attributes.normal){const c=s.clone();c.computeVertexNormals();g.setAttribute('normal',c.attributes.normal)}else g.setAttribute('normal',s.attributes.normal);
  const q=(k,t,v)=>{const a=s.attributes[k];g.setAttribute(k,a&&a.itemSize===t&&a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute&&!a.normalized?a:new THREE.BufferAttribute(new Float32Array(n*t).fill(v),t))};
  if(m.map)q('uv',2,0);if(m.vertexColors)q('color',3,1);else g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));if(m.defines&&'RUG'in m.defines)q('aRug',1,.7);if(m.defines&&'SDF'in m.defines)q('aBor',4,99);
  const I=s.index?Uint32Array.from(s.index.array):Uint32Array.from({length:n},(_,i)=>i);g.setIndex(new THREE.BufferAttribute(I,1));return g};
class Lote{
  constructor(o){const c=o.material.clone();c.defines=Object.assign({},o.material.defines);c.color.set(0xffffff);c.vertexColors=true;if(o.material.normalMap){c.normalMap=o.material.normalMap;c.normalScale.copy(o.material.normalScale)}
    this.cap=48;this.nv=6000;this.ni=18000;this.G=new Map();this.recs=[];this.listo=this.act=false;const b=this.b=new THREE.BatchedMesh(this.cap,this.nv,this.ni,c);b.frustumCulled=false;b.perObjectFrustumCulled=false;b.sortObjects=false;b.matrixAutoUpdate=false;b.layers.enableAll();b.castShadow=o.castShadow;b.receiveShadow=o.receiveShadow;b.renderOrder=o.renderOrder;b.userData.noLote=true;b.userData.esLote=true;b.visible=false}
  mete(o){const s=o.geometry;let e=this.G.get(s.uuid);
    if(!e){const g=prepara(o),v=g.attributes.position.count,i=g.index.count;let id;const prueba=()=>{try{return this.b.addGeometry(g)}catch(x){return -1}};id=this.G.size===0||this.hay(v,i)?prueba():-1;
      if(id<0){if(this.b.unusedVertexCount<v||this.b.unusedIndexCount<i){this.b.optimize()}if(this.b.unusedVertexCount<v+8||this.b.unusedIndexCount<i+8){this.nv=Math.ceil((this.nv+v)*1.6);this.ni=Math.ceil((this.ni+i)*1.6);this.b.setGeometrySize(this.nv,this.ni)}id=this.b.addGeometry(g)}
      e={id,n:0};this.G.set(s.uuid,e)}
    if(this.recs.length>=this.cap){this.cap*=2;this.b.setInstanceCount(this.cap)}
    e.n++;const r={o,i:this.b.addInstance(e.id),L:this,g:s,pv:s.attributes.position.version,m:o.material,em:o.material.emissive?o.material.emissive.getHex()*1+o.material.emissiveIntensity:0,cr:-1,cg:0,cb:0,v:true,mx:new Float32Array(16),e:s.boundingSphere||(s.computeBoundingSphere(),s.boundingSphere)};this.recs.push(r);this.b.setColorAt(r.i,o.material.color);return r}
  hay(v,i){return this.b.unusedVertexCount>=v&&this.b.unusedIndexCount>=i}
  saca(r){const k=this.recs.indexOf(r);if(k<0)return;this.recs.splice(k,1);this.b.deleteInstance(r.i);const e=this.G.get(r.g.uuid);if(e&&--e.n===0){this.b.deleteGeometry(e.id);this.G.delete(r.g.uuid)}}}
const suelta=(o,nunca)=>{const r=REG.get(o);if(!r)return;REG.delete(o);r.L.saca(r);delete o.layers.test;if(nunca)o.userData.noLote=true};
const esconde=(o,si)=>{if(si)o.layers.test=nada;else delete o.layers.test};
/* repasa la escena de vez en cuando: da de alta lo nuevo (pocas piezas por vez) y de baja lo que se desechó */
let cola=[];const vista=(o)=>{for(let q=o;q;q=q.parent){if(q===esc)return true;if(!q.visible)return false}return false};
function repasa(){for(const [o,r] of REG){if(!r.muerta)continue;suelta(o)}cola=[];esc.traverseVisible(o=>{if(o.isMesh&&!REG.has(o)&&apta(o))cola.push(o)});
  /* solo compensa si hay al menos dos piezas del mismo acabado, o si ya existe el lote */
  const N=new Map();for(const o of cola){const k=o.__kl=clave(o);N.set(k,(N.get(k)||0)+1)}cola=cola.filter(o=>LO.has(o.__kl)||N.get(o.__kl)>=MIN)}
function alta(o){const k=clave(o);let L=LO.get(k);if(!L){L=new Lote(o);LO.set(k,L);esc.add(L.b)}
  const r=L.mete(o);REG.set(o,r);if(!r.g.__l){r.g.__l=1;r.g.addEventListener('dispose',()=>{for(const x of REG.values())if(x.g===r.g)x.muerta=true})}
  if(L.listo)esconde(o,L.act);
  else if(!L.pide){L.pide=true;/* el programa del lote se compila aparte; mientras tanto se siguen dibujando las originales */
    const fin=()=>{L.listo=true};R.compileAsync(L.b,cam,esc).then(fin,fin)}}
/* ---------- halos sueltos ---------- */
const HM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{map:{value:null}},
  vertexShader:'attribute vec4 iP;attribute vec4 iC;varying vec2 vU;varying vec4 vC;void main(){vU=uv;vC=iC;vec4 mv=viewMatrix*vec4(iP.xyz,1.);mv.xy+=position.xy*iP.w;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D map;varying vec2 vU;varying vec4 vC;void main(){vec4 t=texture2D(map,vU);gl_FragColor=vec4(vC.rgb*t.rgb,t.a*vC.a);\n#include <colorspace_fragment>\n}'});
const NH=96,HAL=new Map(),HL=[];
const grupoH=(k,s)=>{let h=HL.find(x=>x.k===k);if(h)return h;const q=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const P=new THREE.InstancedBufferAttribute(new Float32Array(NH*4),4),C=new THREE.InstancedBufferAttribute(new Float32Array(NH*4),4);P.setUsage(THREE.DynamicDrawUsage);C.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iP',P);g.setAttribute('iC',C);const m=HM.clone();m.uniforms.map.value=glow;m.depthTest=s.material.depthTest;
  const b=new THREE.Mesh(g,m);b.frustumCulled=false;b.renderOrder=s.renderOrder;b.matrixAutoUpdate=false;b.layers.enableAll();b.userData.noLote=true;esc.add(b);h={k,b,g,P,C,l:[]};HL.push(h);return h};
const aptoH=s=>s.isSprite&&!s.userData.noLote&&s.userData.base==null&&s.material.map===glow&&s.material.blending===THREE.AdditiveBlending&&!s.material.fog&&s.material.sizeAttenuation&&!s.material.rotation&&Math.abs(s.scale.x-s.scale.y)<1e-4&&s.center.x===.5&&s.center.y===.5;
function repasaH(){esc.traverseVisible(s=>{if(s.isSprite&&!HAL.has(s)&&aptoH(s)){const h=grupoH(s.renderOrder+'|'+(s.material.depthTest?1:0),s);if(h.l.length<NH){h.l.push(s);HAL.set(s,h);esconde(s,LT.on)}}})}
/* ---------- por pasada ---------- */
const _m=new THREE.Matrix4(),_f=new THREE.Frustum(),_e=new THREE.Sphere();let tic=0,ult=-1;
/* copia la matriz solo si cambió: un lote quieto no sube nada a la GPU */
const mueve=(r,e)=>{const a=r.mx;let d=false;for(let i=0;i<16;i++)if(a[i]!==Math.fround(e[i])){a[i]=e[i];d=true}return d};
function sincroniza(cm){const mk=cm.layers.mask,on=LT.on;let n=0;const somb=R.shadowMap.needsUpdate&&!R.getRenderTarget();_f.setFromProjectionMatrix(_m.multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse),cm.coordinateSystem,cm.reversedDepth);
  for(const L of LO.values()){let al=0;const b=L.b;for(const r of L.recs){const o=r.o,m=o.material;
      if(m!==r.m||r.g!==o.geometry||r.g.attributes.position.version!==r.pv||(m.emissive&&m.emissive.getHex()*1+m.emissiveIntensity!==r.em)){r.mal=true;continue}
      const v=on&&L.listo&&!r.muerta&&(o.layers.mask&mk)!==0&&vista(o)&&m.visible!==false&&(somb&&b.castShadow||!o.frustumCulled||_f.intersectsSphere(_e.copy(r.e).applyMatrix4(o.matrixWorld)));if(v!==r.v){r.v=v;b.setVisibleAt(r.i,v)}if(!v)continue;al++;n++;
      if(r.f!==ult){r.f=ult;if(mueve(r,o.matrixWorld.elements))b.setMatrixAt(r.i,o.matrixWorld);const c=m.color;if(c.r!==r.cr||c.g!==r.cg||c.b!==r.cb){r.cr=c.r;r.cg=c.g;r.cb=c.b;b.setColorAt(r.i,c)}}}
    /* con pocas piezas a la vista el lote sale más caro (sus tablas de matrices y colores) que dibujarlas sueltas */
    const act=al>=(L.act?MIN-1:MIN);b.visible=act;if(act!==L.act){L.act=act;for(const r of L.recs)esconde(r.o,act)}
    const mal=L.recs.filter(r=>r.mal);for(const r of mal)suelta(r.o,r.m===r.o.material&&r.g===r.o.geometry)}
  for(const h of HL){let c=0;const P=h.P.array,C=h.C.array;for(const s of h.l){if(!on||!(s.layers.mask&mk)||!vista(s))continue;const e=s.matrixWorld.elements,m=s.material;if(m.opacity<.004)continue;const i=c*4;P[i]=e[12];P[i+1]=e[13];P[i+2]=e[14];P[i+3]=Math.hypot(e[0],e[1],e[2]);C[i]=m.color.r;C[i+1]=m.color.g;C[i+2]=m.color.b;C[i+3]=m.opacity;c++}
    h.g.instanceCount=c;h.b.visible=c>0;if(c){h.P.clearUpdateRanges();h.C.clearUpdateRanges();h.P.addUpdateRange(0,c*4);h.C.addUpdateRange(0,c*4);h.P.needsUpdate=h.C.needsUpdate=true}}
  LT.n=n;LT.lotes=LO.size}
export function iniciaLotes(renderer,scene,camara,glowTex){R=renderer;esc=scene;cam=camara;glow=glowTex;if(/[?&]sinlotes/.test(location.search))LT.on=false;
  scene.onBeforeRender=(r,s,c)=>sincroniza(c)}
/* una vez por fotograma, antes de cualquier dibujo */
export function lotesPaso(){ult++;if(tic--<=0){tic=24;repasa();repasaH();for(const h of HL)if(h.l.length>NH*.7)h.l=h.l.filter(s=>{if(vista(s)||s.parent)return true;HAL.delete(s);esconde(s,false);return false})}
  for(let i=0;i<6&&cola.length;i++){const o=cola.pop();if(!REG.has(o)&&apta(o)&&vista(o))alta(o)}}
/* para medir y depurar */
export function lotesOn(v){if(v===LT.on)return;LT.on=v;for(const s of HAL.keys())esconde(s,v)}
