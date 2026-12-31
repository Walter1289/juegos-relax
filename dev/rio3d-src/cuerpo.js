/* cuerpo.js — esqueleto y piel de las personas (lanchero, dueño de la cabaña, pescadores y maestro farolero).
   Antes cada persona eran unas doce piezas rígidas que giraban a tirones una contra otra. Ahora son 46 huesos y una sola piel por tela y otra por piel desnuda:
     tronco: pelvis, lumbar, tórax, cuello y cráneo · brazo: clavícula, hombro, húmero, codo, antebrazo, dos de giro (radio sobre cúbito), mano, índice, resto de dedos y pulgar en dos falanges
     pierna: cadera, fémur, rodilla, tibia, pie y puntera
   Hombro, codo, cadera y rodilla llevan un hueso intermedio con la mitad del giro, así la piel no se estrangula al doblar.
   Reglas del cuerpo que aquí no se pueden romper: los huesos no se estiran; codo y rodilla solo doblan hacia su lado; la palma gira repartida por el antebrazo
   (unos 175°, nunca en la muñeca), y muñeca, tobillo y clavícula tienen tope.
   Marco: delante = −z, derecha = +x, metros. Postura de reposo: de pie, brazos colgando con la palma al frente (posición anatómica). */
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {geoPersona,telaM,pielM,PAL} from './persona.js';
const SC=THREE.ShaderChunk;
/* piel: hasta cuatro huesos por vértice si el material define PIEL; sin él, uno solo (articula.js). Las matrices ya vienen relativas al grupo del personaje */
{const p=(k,a,b)=>{if(!SC[k].includes(a))throw new Error('cuerpo.js: cambió '+k+' de three');SC[k]=b};
 p('skinbase_vertex','boneMatW','#ifdef USE_SKINNING\nmat4 boneMatX=getBoneMatrix(skinIndex.x);\n#ifdef PIEL\nboneMatX=boneMatX*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;\n#endif\n#endif\n');
 p('skinnormal_vertex','skinMatrix','#ifdef USE_SKINNING\n{mat3 B=mat3(boneMatX);objectNormal=B*(objectNormal/max(vec3(dot(B[0],B[0]),dot(B[1],B[1]),dot(B[2],B[2])),vec3(1e-8)));}\n#endif\n');
 p('skinning_vertex','skinVertex','#ifdef USE_SKINNING\ntransformed=(boneMatX*vec4(transformed,1.)).xyz;\n#endif\n')}
/* ---------- huesos ---------- */
const FIJO=0,PEL=1,LUM=2,TOR=3,CUE=4,CAB=5,BR=i=>6+i*14,PI=i=>34+i*6,NH=46;
const CLA=0,HOM=1,HUM=2,COD=3,ANT=4,TW1=5,TW2=6,MAN=7,IN1=8,IN2=9,DE1=10,DE2=11,PU1=12,PU2=13,  CAD=0,FEM=1,ROD=2,TIB=3,PIE=4,PUN=5;
export const L1=.26,L2=.235,TH=.42,SN=.42,AGARRE=.072;            // húmero, antebrazo, fémur, tibia, y de la muñeca al centro del puño
const V=(x,y,z)=>new THREE.Vector3(x,y,z),B0=Array.from({length:NH},()=>V(0,0,0)),TP=[0,1].map(i=>{const s=i?1:-1;return V(s*.62,-.72,-.31).normalize()});
B0[LUM].set(0,.07,.02);B0[TOR].set(0,.20,.02);B0[CUE].set(0,.505,.005);B0[CAB].set(0,.625,.0);
for(const i of[0,1]){const s=i?1:-1,b=BR(i),p=PI(i),w=V(s*.2,.44-L1-L2,0);B0[b+CLA].set(s*.05,.465,-.01);for(const q of[HOM,HUM])B0[b+q].set(s*.2,.44,0);for(const q of[COD,ANT,TW1,TW2])B0[b+q].set(s*.2,.44-L1,0);B0[b+MAN].copy(w);
  B0[b+IN1].set(w.x+s*.027,w.y-.085,.001);B0[b+IN2].copy(B0[b+IN1]).y-=.031;B0[b+DE1].set(w.x-s*.009,w.y-.085,.001);B0[b+DE2].copy(B0[b+DE1]).y-=.031;B0[b+PU1].set(w.x+s*.030,w.y-.026,-.010);B0[b+PU2].copy(B0[b+PU1]).addScaledVector(TP[i],.034);
  for(const q of[CAD,FEM])B0[p+q].set(s*.09,0,0);for(const q of[ROD,TIB])B0[p+q].set(s*.09,-TH,0);B0[p+PIE].set(s*.09,-TH-SN,0);B0[p+PUN].set(s*.09,-TH-SN-.045,-.128)}
const sst=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},clamp=(x,a,b)=>x<a?a:x>b?b:x;
/* ---------- pesos: cada pieza se reparte entre sus huesos según dónde cae cada vértice (marco propio de la pieza) ---------- */
const PESO={
  torso:(x,y,z,de)=>{const a=sst(.0,.13,y),t=sst(.13,.31,y),X=Math.abs(x),i=x>0?1:0,c=.85*sst(.085,.17,X)*sst(.29,.41,y),h=c*.45*sst(.15,.2,X),m=de?.4*sst(.03,-.07,y)*sst(.02,.1,X):0;
    return[[TOR,a*t*(1-c)],[BR(i)+CLA,a*t*(c-h)],[BR(i)+HOM,a*t*h],[LUM,a*(1-t)],[PEL,(1-a)*(1-m)],[PI(i)+CAD,(1-a)*m]]},
  cabeza:(x,y,z)=>{const c=(1-sst(-.03,.055,y))*sst(-.075,-.04,z)*(1-sst(.05,.075,Math.abs(x)));return[[CAB,1-c],[CUE,c*.85],[TOR,c*.15]]},
  manga:(x,y,z,i)=>{const h=sst(-.09,.03,y),c=.75*sst(-.19,-.275,y);return[[BR(i)+HUM,(1-h)*(1-c)],[BR(i)+HOM,h],[BR(i)+COD,(1-h)*c]]},
  antebrazo:(x,y,z,i)=>{const t=clamp((-y-.05)/(L2-.05),0,1),c=.4*sst(-.03,.04,y);return[[BR(i)+COD,c],[BR(i)+ANT,(1-c)*Math.max(0,1-t*2)],[BR(i)+TW1,(1-c)*(1-Math.abs(t*2-1))],[BR(i)+TW2,(1-c)*Math.max(0,t*2-1)]]},
  mano:(x,y,z,i)=>{const w=.65*sst(-.012,.022,y);return[[BR(i)+MAN,1-w],[BR(i)+TW2,w]]},
  dedo:(x,y,z,b)=>{const t=sst(-.022,-.040,y),k=.4*sst(.0,.016,y);return[[b,1-t-k],[b+1,t],[b<20?BR(0)+MAN:BR(1)+MAN,k]]},
  muslo:(x,y,z,i)=>{const h=sst(-.10,.0,y),c=.8*sst(-.33,-.42,y);return[[PI(i)+FEM,(1-h)*(1-c)],[PI(i)+CAD,h],[PI(i)+ROD,(1-h)*c]]},
  espinilla:(x,y,z,i)=>{const c=.8*sst(-.09,.02,y),p=.35*sst(-.37,-.42,y);return[[PI(i)+TIB,1-c-p],[PI(i)+ROD,c],[PI(i)+PIE,p]]},
  pie:(x,y,z,i)=>{const t=sst(-.105,-.150,z),c=.7*sst(.02,.075,y);return[[PI(i)+PIE,(1-t)*(1-c)],[PI(i)+PUN,t],[PI(i)+TIB,(1-t)*c]]}};
const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),UNO=V(1,1,1);
/* pieza → geometría en la postura de reposo con índices y pesos */
function viste(g,mt,fn,arg){g=g.clone();const p=g.attributes.position,n=p.count,I=new Float32Array(n*4),W=new Float32Array(n*4);
  for(let i=0;i<n;i++){const L=fn(p.getX(i),p.getY(i),p.getZ(i),arg).filter(a=>a[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0)||1;L.forEach(([h,w],k)=>{I[i*4+k]=h;W[i*4+k]=w/s})}
  g.applyMatrix4(mt);g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
  const N=n;if(!g.attributes.aRug)g.setAttribute('aRug',new THREE.BufferAttribute(new Float32Array(N).fill(.8),1));if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*2),2));
  for(const k of Object.keys(g.attributes)){const a=g.attributes[k];if(a.normalized||!(a.array instanceof Float32Array)){const z=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)z[i*a.itemSize+j]=a.getComponent(i,j);g.setAttribute(k,new THREE.BufferAttribute(z,a.itemSize))}}
  if(g.index&&!(g.index.array instanceof Uint32Array))g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index.array),1));return g}
const en=v=>new THREE.Matrix4().makeTranslation(v.x,v.y,v.z),pinta=(g,c)=>{const q=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
/* de lejos: se juntan los vértices que caen en la misma celda; el índice corto va detrás del completo */
function ligero(G,CEL){const p=G.attributes.position.array,I=G.index.array,n=I.length,M=new Map(),nv=p.length/3,rep=new Uint32Array(nv),cel=new Float64Array(nv);
  for(let i=0;i<nv;i++){const j=i*3,c=((Math.round(p[j]/CEL)+128)*512+Math.round(p[j+1]/CEL)+256)*256+Math.round(p[j+2]/CEL)+128;cel[i]=c;const r=M.get(c);if(r===undefined){M.set(c,i);rep[i]=i}else rep[i]=r}
  const O=[];for(let i=0;i<n;i+=3){const a=cel[I[i]],b=cel[I[i+1]],c=cel[I[i+2]];if(a!==b&&b!==c&&a!==c)O.push(rep[I[i]],rep[I[i+1]],rep[I[i+2]])}const J=new Uint32Array(n+O.length);J.set(I);J.set(O,n);G.setIndex(new THREE.BufferAttribute(J,1));G.setDrawRange(0,n);return[n,O.length]}
/* ---------- persona ---------- */
const V0=V(0,0,0),EX=V(1,0,0),EY=V(0,1,0),EZ=V(0,0,1),ID=new THREE.Quaternion();
const a1=V(0,0,0),a2=V(0,0,0),a3=V(0,0,0),a4=V(0,0,0),a5=V(0,0,0),u=V(0,0,0),f=V(0,0,0),x=V(0,0,0),y=V(0,0,0),z=V(0,0,0),S=V(0,0,0),E=V(0,0,0),W=V(0,0,0),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion(),qT=new THREE.Quaternion(),qP=new THREE.Quaternion(),qU=new THREE.Quaternion(),qF=new THREE.Quaternion(),qH=new THREE.Quaternion(),qC=new THREE.Quaternion(),e1=new THREE.Euler();
/* giro con y=−hueso y x=eje de la bisagra */
const marco=(q,dir,bis)=>{y.copy(dir).negate();x.copy(bis).addScaledVector(y,-bis.dot(y)).normalize();z.crossVectors(x,y);return q.setFromRotationMatrix(_m.makeBasis(x,y,z))};
export class Cuerpo{
  /* o: {pal (colores), piernas:'pie'|'loto'|'', lejos: metros para la versión ligera} */
  constructor(par,o={}){const c=Object.assign({},PAL,o.pal),g=this.g=new THREE.Group();par.add(g);this.o=o;
    const T=[],P=[],t=(n,pal,op,v,fn,a)=>T.push(viste(geoPersona(n,pal,op),en(v),fn,a)),p=(n,pal,op,v,fn,a)=>P.push(viste(geoPersona(n,pal,op),en(v),fn,a)),pie=o.piernas==='pie';
    t('pTorso',[c.anil,c.venda,c.anilL],{mate:.85,tela:[2,2]},V(0,0,0),PESO.torso,pie);p('pCabeza',[c.piel,c.pelo,c.blanco],{mate:.55},V(0,.615,0),PESO.cabeza);
    if(o.piernas==='loto')t('pLoto',[c.pant,c.venda],{mate:.85,tela:[2,2]},V(0,-.1,0),()=>[[FIJO,1]]);
    for(const i of[0,1]){const s=i?1:-1,b=BR(i),w=B0[b+MAN],D=(h,dx,sc)=>{const k=B0[h],m=en(V(w.x+s*dx,k.y,k.z)).scale(V(1,sc,1));P.push(viste(geoPersona('pDedo',[c.piel,c.una],{mate:.4,espejo:s<0}),m,PESO.dedo,h))};
      t('pManga',[c.anil],{mate:.85,tela:[1,2],espejo:s<0},B0[b+HUM],PESO.manga,i);p('pAntebrazo',[c.anilD,c.piel,c.venda],{mate:.65,espejo:s<0},B0[b+ANT],PESO.antebrazo,i);
      p('pMano',[c.piel],{mate:.5,espejo:s<0},w,PESO.mano,i);D(b+IN1,.027,1.0);D(b+DE1,.009,1.1);D(b+DE1,-.009,1.05);D(b+DE1,-.027,.86);
      /* pulgar: sale de lado y mira hacia la palma */
      z.crossVectors(TP[i],a1.set(-s*.7,-.2,-.7)).normalize();y.copy(TP[i]).negate();x.copy(z);z.crossVectors(x,y);P.push(viste(geoPersona('pDedo',[c.piel,c.una],{mate:.4,espejo:s<0}),new THREE.Matrix4().makeBasis(x,y,z).setPosition(B0[b+PU1]).scale(V(1.22,.98,1.18)),PESO.dedo,b+PU1));
      if(pie){const q=PI(i);t('pMuslo',[c.pant],{mate:.85,tela:[1,2]},B0[q+FEM],PESO.muslo,i);t('pEspinilla',[c.pant],{mate:.85,tela:[1,2]},B0[q+TIB],PESO.espinilla,i);
        const ro=pinta(new THREE.SphereGeometry(.071,12,8),c.pant);ro.deleteAttribute('uv');P.push(viste(ro,en(B0[q+ROD]),()=>[[q+ROD,1]]));
        p('pPie',[c.venda],{mate:.85,espejo:s<0},B0[q+PIE],PESO.pie,i);const so=pinta(new THREE.BoxGeometry(.1,.016,.262,1,1,7),0x4b342a);so.translate(0,-.062,-.07);P.push(viste(so,en(B0[q+PIE]),PESO.pie,i))}}
    this.D=new Float32Array(16*16*4);const tx=this.T=new THREE.DataTexture(this.D,16,16,THREE.RGBAFormat,THREE.FloatType);tx.needsUpdate=true;
    const esq={bones:[],boneTexture:tx,computeBoneTexture(){return this},update(){},dispose(){}};this.mallas=[];this.lod=[];
    for(const [L,m] of[[T,telaM()],[P,pielM()]]){const G=mergeGeometries(L);L.forEach(q=>q.dispose());const k=m.clone();k.defines=Object.assign({},m.defines,{PIEL:''});const s=new THREE.SkinnedMesh(G,k);s.bindMode='detached';s.skeleton=esq;s.boundingSphere=new THREE.Sphere(V(0,.1,0),1.5);s.raycast=()=>{};g.add(s);this.mallas.push(s);if(o.lejos){const [n,l]=ligero(G,.05);this.lod.push([G,n,l])}}
    this.torax=new THREE.Group();this.cabeza=new THREE.Group();this.mano=[new THREE.Group(),new THREE.Group()];for(const q of[this.torax,this.cabeza,...this.mano]){q.matrixAutoUpdate=false;g.add(q)}
    this.M=Array.from({length:NH},()=>new THREE.Matrix4());this.B=[0,1].map(i=>({t:null,tw:1.25,sx:0,sz:0,c:.35,ap:0,ro:V(0,-AGARRE,0)}));this.K=[new THREE.Quaternion(),new THREE.Quaternion()];this.pv=[V(0,0,0),V(0,0,0)];this.lejos=false}
  distancia(d){const l=d>this.o.lejos*(this.lejos?.9:1);if(l===this.lejos)return;this.lejos=l;for(const [G,n,m] of this.lod)G.setDrawRange(l?n:0,l?m:n)}
  h(i,p,q,e=UNO){this.M[i].compose(p,q,e)}
  /* p: pel V · pq [x,y,z] giro de pelvis · tor [x,y,z] giro del tórax · cab [x,y,z] giro de la cabeza sobre el tórax · br respiración −1..1
     man[i]: {p: centro del puño (raíz), eje: varilla que agarra, pal: hacia dónde mira la palma, c: dedos 0 abiertos..1 puño} · ank[i],rod[i] (hacia dónde apunta la rodilla),pie[i] cuaternión,pun[i] giro de la puntera */
  pose(p,dt){this.ult=p;const M=this.M,k=dt>=1?1:1-Math.exp(-dt*11),br=p.br||0;
    /* tronco: la curva se reparte por la columna, no se quiebra en la cintura */
    qP.setFromEuler(e1.set(p.pq[0],p.pq[1],p.pq[2],'YXZ'));qT.setFromEuler(e1.set(p.tor[0],p.tor[1],p.tor[2],'YXZ'));q1.copy(qP).slerp(qT,.5);
    this.h(FIJO,V0.set(0,0,0),ID);this.M[FIJO].makeTranslation(p.pel.x,p.pel.y,p.pel.z);this.h(PEL,p.pel,qP);
    a1.copy(B0[LUM]).applyQuaternion(qP).add(p.pel);this.h(LUM,a1,q1);a2.subVectors(B0[TOR],B0[LUM]).applyQuaternion(q1).add(a1);
    this.h(TOR,a2,qT,a5.set(1+br*.010,1+br*.004,1+br*.024));
    const T0=this.tp0||(this.tp0=V(0,0,0));T0.copy(a2);const enT=(o,b)=>o.subVectors(b,B0[TOR]).applyQuaternion(qT).add(T0);
    q2.setFromEuler(e1.set(p.cab[0],p.cab[1],p.cab[2],'YXZ'));q3.copy(ID).slerp(q2,.42);qC.multiplyQuaternions(qT,q3);enT(a3,B0[CUE]);this.h(CUE,a3,qC);
    a4.subVectors(B0[CAB],B0[CUE]).applyQuaternion(qC).add(a3);qH.multiplyQuaternions(qT,q2);this.h(CAB,a4,qH);
    this.torax.matrix.multiplyMatrices(M[TOR],_m.makeTranslation(-B0[TOR].x,-B0[TOR].y,-B0[TOR].z));this.cabeza.matrix.multiplyMatrices(M[CAB],_m.makeTranslation(0,.615-B0[CAB].y,0));
    for(let i=0;i<2;i++)this.brazo(i,p.man[i],k,T0);
    if(this.o.piernas==='pie')for(let i=0;i<2;i++)this.pierna(i,p,dt>=1?1:1-Math.exp(-dt*14));
    /* a la textura: postura × inversa del reposo (el reposo es solo una traslación) */
    const D=this.D;for(let i=0;i<NH;i++){const e=M[i].elements,b=B0[i],o=i*16;for(let j=0;j<12;j++)D[o+j]=e[j];for(let r=0;r<3;r++)D[o+12+r]=e[12+r]-(e[r]*b.x+e[4+r]*b.y+e[8+r]*b.z);D[o+15]=1}this.T.needsUpdate=true}
  brazo(i,h,k,T0){const s=i?1:-1,b=BR(i),A=this.B[i],M=this.M;if(!A.t)A.t=h.p.clone();if(h.ya)A.t.copy(h.p);else A.t.lerp(h.p,Math.min(1,k*1.8));   /* ya: la mano sujeta algo que se mueve y no puede quedarse atrás */
    /* clavícula: sube cuando la mano pasa del hombro y se adelanta cuando alcanza al frente */
    a1.subVectors(B0[b+HUM],B0[TOR]).applyQuaternion(qT).add(T0);a2.subVectors(A.t,a1);const l0=a2.length();a2.applyQuaternion(q1.copy(qT).invert()).divideScalar(Math.max(l0,.01));const lej=sst(.18,.5,l0);
    q2.setFromAxisAngle(EZ,s*(.46*sst(.05,.95,a2.y)*lej-.05*sst(-.4,-1,a2.y)));q3.setFromAxisAngle(EY,s*(.30*sst(.15,.95,-a2.z)-.22*sst(.1,.8,a2.z)+.25*sst(0,.8,-a2.x*s))*lej);q2.premultiply(q3);qC.multiplyQuaternions(qT,q2);
    a3.subVectors(B0[b+CLA],B0[TOR]).applyQuaternion(qT).add(T0);this.h(b+CLA,a3,qC);S.subVectors(B0[b+HUM],B0[b+CLA]).applyQuaternion(qC).add(a3);
    /* dos huesos: húmero y antebrazo de largo fijo; la muñeca queda detrás del puño según cómo esté la mano */
    W.copy(A.t).sub(A.ro);a4.subVectors(W,S);let L=a4.length();const mx=(L1+L2)*.998,mn=.13;if(L>mx){a4.multiplyScalar(mx/L);L=mx}else if(L<mn){if(L<.01)a4.set(0,0,-1);else a4.divideScalar(L);a4.multiplyScalar(mn);L=mn}W.copy(S).add(a4);
    const a=(L1*L1-L2*L2+L*L)/(2*L),al=Math.sqrt(Math.max(1e-5,L1*L1-a*a));a4.divideScalar(L);
    /* el codo cae hacia abajo y afuera; con la mano alta se abre, y con la mano cruzada al pecho se levanta un poco */
    const up=sst(.1,.9,a2.y)*sst(-.4,.2,a2.x*s),cr=sst(0,.8,-a2.x*s);a5.set(s*(.42+.75*up+.35*cr),-1+.45*up+.25*cr,.38-.2*up).applyQuaternion(qT);a5.addScaledVector(a4,-a5.dot(a4));if(a5.lengthSq()<1e-4)a5.set(s,0,.3);a5.normalize();
    E.copy(S).addScaledVector(a4,a).addScaledVector(a5,al);u.subVectors(E,S).normalize();f.subVectors(W,E).normalize();
    a3.crossVectors(u,a5).negate();marco(qU,u,a3);marco(qF,f,a3);
    this.h(b+HUM,S,qU);this.h(b+HOM,S,q1.copy(qC).slerp(qU,.5));this.h(b+ANT,E,qF);this.h(b+COD,E,q1.copy(qU).slerp(qF,.5));
    /* mano: postura pedida → giro del antebrazo (pronación) + flexión y desvío de muñeca, con sus topes */
    let tw=1.25,sx=.10,sz=0;const mide=()=>{q1.copy(qF).invert().multiply(qH);/* giro alrededor del antebrazo */let g=2*Math.atan2(q1.y,q1.w);if(g>Math.PI)g-=2*Math.PI;if(g<-Math.PI)g+=2*Math.PI;let t=g*s;if(t<-1.0)t+=2*Math.PI;q2.setFromAxisAngle(EY,g).invert();q1.multiply(q2);/* oscilación en el marco del antebrazo → en el de la mano */
      q1.normalize();if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);const an=2*Math.acos(Math.min(1,q1.w)),si=Math.sqrt(1-q1.w*q1.w)||1;a1.set(q1.x/si*an,0,q1.z/si*an).applyAxisAngle(EY,-g);return[t,a1.x,a1.z]};
    if(h.eje||h.pal){let me=null;for(const sg of[1,-1]){if(h.eje){a1.copy(h.eje).normalize();x.copy(a1).multiplyScalar(sg);y.copy(f).addScaledVector(a1,-f.dot(a1));if(y.lengthSq()<.02)y.copy(u).addScaledVector(a1,-u.dot(a1));y.normalize().negate();z.crossVectors(x,y)}
        else{z.copy(h.pal).normalize().negate();y.copy(h.dir||f);y.addScaledVector(z,-y.dot(z)).normalize().negate();x.crossVectors(y,z);if(sg<0)break}
        qH.setFromRotationMatrix(_m.makeBasis(x,y,z));const r=mide(),co=Math.abs(r[0]-1.35)+(r[0]>2.95||r[0]<-.15?3:0)+(Math.abs(r[1])+Math.abs(r[2]))*.3+Math.abs(r[0]-A.tw)*.12;if(!me||co<me[0])me=[co,r]}
      [tw,sx,sz]=me[1]}else if(h.g!=null)tw=h.g;
    if(tw>3.6)tw=0;tw=clamp(tw,-.12,2.95);sx=clamp(sx,-1.05,1.15);sz=clamp(sz,-.45,.45);
    A.tw+=(tw-A.tw)*k;A.sx+=(sx-A.sx)*k;A.sz+=(sz-A.sz)*k;A.c+=((h.c==null?.32:h.c)-A.c)*k;
    q1.setFromAxisAngle(EY,s*A.tw*.38);this.h(b+TW1,E,q2.multiplyQuaternions(qF,q1));q1.setFromAxisAngle(EY,s*A.tw*.86);this.h(b+TW2,E,q2.multiplyQuaternions(qF,q1));
    q1.setFromAxisAngle(EY,s*A.tw);qH.multiplyQuaternions(qF,q1).multiply(q2.setFromEuler(e1.set(A.sx,0,A.sz,'XYZ')));this.h(b+MAN,W,qH);
    A.ro.set(0,-AGARRE,-.020*A.c).applyQuaternion(qH);this.mano[i].matrix.compose(W,qH,UNO);
    /* dedos: el índice va un poco más suelto; el pulgar cierra por encima */
    const c=A.c,D1=(n,n2,c1,c2)=>{a1.subVectors(B0[b+n],B0[b+MAN]).applyQuaternion(qH).add(W);q1.setFromAxisAngle(EX,c1);q2.multiplyQuaternions(qH,q1);this.h(b+n,a1,q2);a2.subVectors(B0[b+n2],B0[b+n]).applyQuaternion(q2).add(a1);q1.setFromAxisAngle(EX,c2);q2.multiply(q1);this.h(b+n2,a2,q2)};
    D1(IN1,IN2,c*(h.ind==null?1.35:h.ind),.12+c*1.45);D1(DE1,DE2,c*1.5,.14+c*1.6);
    a3.crossVectors(TP[i],a4.set(-s*.7,-.2,-.7)).normalize();a1.subVectors(B0[b+PU1],B0[b+MAN]).applyQuaternion(qH).add(W);q1.setFromAxisAngle(a3,c*.75);q2.multiplyQuaternions(qH,q1);this.h(b+PU1,a1,q2);a2.subVectors(B0[b+PU2],B0[b+PU1]).applyQuaternion(q2).add(a1);q1.setFromAxisAngle(a3,.1+c*.95);q2.multiply(q1);this.h(b+PU2,a2,q2)}
  pierna(i,p,k){const s=i?1:-1,b=PI(i);S.copy(B0[b+FEM]).applyQuaternion(qP).add(p.pel);W.copy(p.ank[i]);a4.subVectors(W,S);let L=a4.length();const mx=(TH+SN)*.9985,mn=.12;if(L>mx){a4.multiplyScalar(mx/L);L=mx}else if(L<mn){a4.setLength(mn);L=mn}W.copy(S).add(a4);a4.divideScalar(L);
    const a=(TH*TH-SN*SN+L*L)/(2*L),al=Math.sqrt(Math.max(1e-5,TH*TH-a*a)),R=this.pv[i];if(R.lengthSq()<.1)R.copy(p.rod[i]);R.lerp(p.rod[i],k);a5.copy(R).addScaledVector(a4,-R.dot(a4));if(a5.lengthSq()<1e-4)a5.set(s*.2,0,-1);a5.normalize();
    E.copy(S).addScaledVector(a4,a).addScaledVector(a5,al);u.subVectors(E,S).normalize();f.subVectors(W,E).normalize();a3.crossVectors(u,a5).normalize();marco(qU,u,a3);marco(qF,f,a3);
    this.h(b+FEM,S,qU);this.h(b+CAD,S,q1.copy(qP).slerp(qU,.5));this.h(b+TIB,E,qF);this.h(b+ROD,E,q1.copy(qU).slerp(qF,.5));
    const Q=this.K[i];Q.slerp(p.pie[i],k);this.h(b+PIE,W,Q);a1.subVectors(B0[b+PUN],B0[b+PIE]).applyQuaternion(Q).add(W);q1.setFromAxisAngle(EX,p.pun[i]);this.h(b+PUN,a1,q2.multiplyQuaternions(Q,q1))}
  /* copia de la postura actual como mallas corrientes, para hornearles la luz del cuarto: el color vuelve luego a la piel (mismo orden de vértices) */
  congela(){const D=this.D,v=V(0,0,0),n=V(0,0,0),o=V(0,0,0),m=V(0,0,0);return this.mallas.map(q=>{const g=q.geometry.clone(),P=g.attributes.position,N=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight;
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i);o.set(0,0,0);m.set(0,0,0);for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(!w)continue;const e=I.getComponent(i,k)*16;o.x+=w*(D[e]*v.x+D[e+4]*v.y+D[e+8]*v.z+D[e+12]);o.y+=w*(D[e+1]*v.x+D[e+5]*v.y+D[e+9]*v.z+D[e+13]);o.z+=w*(D[e+2]*v.x+D[e+6]*v.y+D[e+10]*v.z+D[e+14]);m.x+=w*(D[e]*n.x+D[e+4]*n.y+D[e+8]*n.z);m.y+=w*(D[e+1]*n.x+D[e+5]*n.y+D[e+9]*n.z);m.z+=w*(D[e+2]*n.x+D[e+6]*n.y+D[e+10]*n.z)}
        P.setXYZ(i,o.x,o.y,o.z);m.normalize();N.setXYZ(i,m.x,m.y,m.z)}
return new THREE.Mesh(g,q.material)})}
}
/* solape de una mano que cuelga relajada: palma hacia el muslo y dedos medio cerrados */
export const FLOJA=.30,PUNO=.92;
