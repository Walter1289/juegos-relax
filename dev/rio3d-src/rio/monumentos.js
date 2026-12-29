/* monumentos.js — la edad de torii, faroles y puentes, por reglas.
   patina(): el tiempo actúa por altura, orientación y ruido sobre piezas ya construidas; solo cambia el color por vértice, así que no añade
   ni materiales ni órdenes de dibujo (fundeLM junta igual). Cada ejemplar tiene su edad y su semilla: no hay dos iguales.
   · laca: arriba se aclara al sol, abajo se ensucia con la salpicadura y, con los años, salta en escamas y asoma la madera
   · piedra: pie húmedo y verdoso, liquen claro en lo alto, manto de musgo en lo que mira arriba y no recibe sol
   · madera: se agrisa por arriba y se oscurece en la base y en la testa */
import * as THREE from 'three';
import {hash} from './util.js';
import {SE} from './world.js';
import {n3} from '../style.js';
const SN=!!SE.snow,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},C=h=>new THREE.Color(h);
const SOL=C(0xd98a74),MAD=C(0x85705e),TIE=C(0x40332c),GRIS=C(0xa39a8e),HUM=C(0x566052),LIQ=C(0xcfcbb0),MUS=C(SE.name==='Otoño'?0x7d8a48:0x6f9450),_h={},q=new THREE.Color(),b0=new THREE.Color(),p=new THREE.Vector3(),n=new THREE.Vector3(),M=new THREE.Matrix4(),I=new THREE.Matrix4(),N3=new THREE.Matrix3();
const clase=m=>{b0.copy(m.color).getHSL(_h,THREE.SRGBColorSpace);const{h,s,l}=_h;if(s>.42&&(h<.06||h>.96)&&l>.2)return'laca';if(s<.14&&l>.3)return'piedra';if(h>.01&&h<.13&&l>.1&&l<.7)return'madera';return null};
/* raiz: grupo de referencia (su y=0 es el suelo) · lista: mallas o grupos (por defecto, todo lo que cuelga) · o: {edad 0..1, seed, alto} en unidades del grupo */
export function patina(raiz,o={},lista){const ed=o.edad==null?.5:o.edad,sd=o.seed||0,al=o.alto||6,suelo=o.suelo||0;if(!o.quieto)raiz.updateWorldMatrix(true,true);I.copy(raiz.matrixWorld).invert();
  for(const L of lista||[raiz])L.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.material.isMeshToonMaterial||m.material.transparent||m.material.userData.nat||m.userData.sinPatina)return;
    const k=clase(m.material);if(!k)return;const g=m.geometry=m.geometry.clone(),P=g.attributes.position,Q=g.attributes.normal,c0=g.attributes.color&&m.material.vertexColors?g.attributes.color:null,K=new Float32Array(P.count*3);
    M.multiplyMatrices(I,m.matrixWorld);N3.getNormalMatrix(M);const mat=m.material=Object.assign(m.material.clone(),{});mat.defines=Object.assign({},m.material.defines);mat.vertexColors=true;const B=mat.color.clone(),tono=1+(hash(Math.round(M.elements[12]*9)+sd,Math.round(M.elements[13]*7+M.elements[14]*11))-.5)*.12*ed;
    for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(M);n.fromBufferAttribute(Q,i).applyMatrix3(N3).normalize();const y=(p.y-suelo)/al,r=n3(p.x*2.1,p.y*1.5,p.z*2.1,sd),r2=n3(p.x*6,p.y*4,p.z*6,sd+4);q.copy(B).multiplyScalar(tono);
      if(k==='laca'){q.lerp(SOL,ed*.6*sm(.35,1,y+.2*n.y+.12*r));q.lerp(TIE,ed*.6*sm(.3,.02,y+.05*r));q.lerp(MAD,sm(.55-.5*ed,.75-.4*ed,r2*.6+r*.4)*ed*.8*sm(.9,.1,y))}
      else if(k==='madera'){q.lerp(GRIS,ed*.38*sm(-.1,.9,n.y+.4*r));q.lerp(TIE,ed*.4*sm(.28,0,y+.06*r))}
      else{q.lerp(HUM,(.2+ed*.5)*sm(.3,0,y+.08*r));q.lerp(LIQ,ed*.5*sm(.15,.55,r2)*sm(-.3,.5,n.y));q.lerp(SN?C(0xf1f5f8):MUS,sm(.55,.85,n.y+.35*r-.1)*ed*(SN?.6:.7))}
      const j=i*3,a=c0?[c0.getX(i),c0.getY(i),c0.getZ(i)]:[1,1,1];K[j]=q.r/Math.max(.004,B.r)*a[0];K[j+1]=q.g/Math.max(.004,B.g)*a[1];K[j+2]=q.b/Math.max(.004,B.b)*a[2]}
    g.setAttribute('color',new THREE.BufferAttribute(K,3))})}
/* farol bajo para mirar la nieve (yukimi-dōrō): tres o cuatro patas arqueadas, caja calada de seis lados y un tejado ancho y tendido.
   Proporciones con margen: cada uno sale con sus patas, su vuelo y su altura. Devuelve el grupo y la altura de la luz */
export function yukimi(g,x,y,z,sc,seed,mat,luz){const h=new THREE.Group(),A=i=>hash(seed,i+800),np=A(1)>.45?3:4,vu=.62+A(2)*.16,hp=.34+A(3)*.12;h.position.set(x,y,z);h.rotation.y=A(4)*6.28;h.scale.setScalar(sc);g.add(h);
  const ad=(q,yy,m)=>{const o=new THREE.Mesh(q,m||mat());o.position.y=yy;h.add(o);return o},torno=(P,s=6)=>new THREE.LatheGeometry(P.map(a=>new THREE.Vector2(a[0],a[1])),s).toNonIndexed(),duro=q=>{q.computeVertexNormals();return q};
  for(let i=0;i<np;i++){const a=i/np*6.2832,cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(.2,hp,0),new THREE.Vector3(.4,hp*.85,0),new THREE.Vector3(.38,-.12,0)),o=ad(new THREE.TubeGeometry(cv,5,.075,5),0);o.rotation.y=a}
  ad(duro(torno([[0,0],[.34,0],[.38,.06],[.3,.13],[0,.13]])),hp);
  ad(duro(torno([[.2,0],[.22,.3],[0,.3]])),hp+.13,luz);for(let i=0;i<6;i++){const a=i/6*6.2832,o=ad(new THREE.BoxGeometry(.055,.31,.055),hp+.285);o.position.x=Math.sin(a)*.235;o.position.z=Math.cos(a)*.235;o.rotation.y=a}
  ad(duro(torno([[0,0],[vu*.96,0],[vu,.055],[vu*.62,.15],[vu*.3,.25],[.09,.31],[0,.31]])),hp+.43);
  ad(torno([[0,0],[.1,0],[.07,.05],[.1,.11],[.05,.19],[0,.23]],7),hp+.73);return[h,hp+.28]}
