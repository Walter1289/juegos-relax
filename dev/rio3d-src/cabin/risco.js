/* risco.js — el acantilado y su jardín, con las rocas, faroles y árboles de los lugares del río.
   Lo que cambia con la nieve (rocas y musgo) se rehace al cambiar de estación: alCambiar(). */
import * as THREE from 'three';
import {scene,R} from './core.js';
import {Y0,rng} from './util.js';
import {secreto} from '../lightmsg.js';
import {SPX,SPZ,SPR} from './secret.js';
import {seasonNow} from '../story.js';
import {ponEstacion} from '../rio/world.js';
import {roca} from '../rio/rocas.js';
import {fundeLM,disposeLM} from '../rio/lm-parts.js';
import {moss} from '../rio/lm-deco.js';
import {natural} from '../noise.js';
import {toonGrad} from '../style.js';
import {regAttr} from './estacion.js';
import {ground} from './terrain.js';
import {planta,siembra,tinta} from './bosque.js';
const obras=[];let hecha=-1;
/* fn(grupo) construye con la estación actual (rio/world.js SE) */
export const alCambiar=fn=>{obras.push({fn,g:null})};
export function estacionObras(){const se=seasonNow();if(se===hecha)return;hecha=se;ponEstacion(se);
  for(const o of obras){if(o.g){scene.remove(o.g);disposeLM(o.g)}const g=o.g=new THREE.Group();o.fn(g);const f=fundeLM(g);while(!f.next().done);scene.add(g)}
  tinta(se);R.shadowMap.needsUpdate=true}
const libre=(x,z,m=0)=>!secreto()||Math.hypot(x-SPX,z-SPZ)>SPR+m;
/* suelo de arriba: hierba que se vence hacia el borde */
const alto=(x,z)=>Y0-.03+.06*Math.sin(x*1.7+z*.9)*Math.min(1,Math.max(0,(-4.6-x)*.6))-Math.pow(Math.max(0,z-3.6+.3*Math.sin(x*1.9)),2)*.8-Math.pow(Math.max(0,-13.4-x),2)*.05;
export function buildRisco(){
  {const X0=-16.5,X1=-3.75,Z0=-8.5,Z1=4.4,nx=34,nz=36,P=[],C=[],I=[],A=[],a=new THREE.Color('#b6dca3'),b=new THREE.Color('#8fc79b'),c=new THREE.Color();
   for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X0+(X1-X0)*i/nx,z=Z0+(Z1-Z0)*j/nz;P.push(x,alto(x,z),z);A.push(0);c.copy(a).lerp(b,.5+.5*Math.sin(x*.6+z*.8)*Math.cos(z*.5-x*.3));C.push(c.r,c.g,c.b);if(i<nx&&j<nz){const q=j*(nx+1)+i;I.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aSue',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);g.computeVertexNormals();
   const m=new THREE.Mesh(g,natural(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),{amp:.42,bump:.75}));m.receiveShadow=true;scene.add(m);regAttr(g.getAttribute('color'),'ground')}
  /* pared: bloques grandes trabados en hiladas, más anchos abajo; los huecos de los nichos quedan entre ellos */
  alCambiar(g=>{const r=rng(7),T=[0x8f8a83,0x9a938a,0x857f7a,0x948b80];let n=0;
    const nucleo=new THREE.Mesh(new THREE.BoxGeometry(9.6,17.4,9),new THREE.MeshToonMaterial({gradientMap:toonGrad,color:0x5d5852}));nucleo.position.set(-9.2,-5.3,-1.1);g.add(nucleo);
    [[secreto()?1.75:2.45,2.0,5],[-1.2,2.7,4],[-4.6,3.1,4],[-8.2,3.5,4],[-12.2,4.0,4]].forEach(([y,t,N],f)=>{for(let i=0;i<N;i++){const x=-14.4+(i+(f%2)*.45)*(10.2/(N-.6)),q=t*(.86+r()*.28);if(x>-3.4)continue;
      roca(g,q,T[n%4],x,y+(r()-.5)*.9,5.05-q*.72+f*.28+(r()-.5)*.6,n*5+3,{sy:1.0+r()*.25,sx:1.12,det:q>2.7?6:5,musgo:f===0?.7:.3+.3*r()});n++}});
    /* costado derecho, bajo la terraza */
    [[1.7,2.0],[-1.6,2.6],[-5.4,3.0],[-9.6,3.6]].forEach(([y,t],f)=>{for(let i=0;i<3;i++){const q=t*(.85+r()*.3);roca(g,q,T[n%4],-4.3-q*.5+f*.3,y+(r()-.5),2.4-i*3.4+(f%2)*1.2,n*5+3,{sy:1.1,det:4,musgo:.3});n++}});
    /* pie: derrubios */
    for(let i=0;i<13;i++){const q=.8+r()*1.7;roca(g,q,T[i%4],-15.5+i*1.55+r(),-13.7+q*.15,7.2+r()*3.6,i*9+2,{sy:.85,det:3,musgo:.6})}
    /* afloramientos en la ladera de la izquierda */
    for(const [x,z,q] of[[-18.5,9.2,2.2],[-21.2,11.4,1.5],[-17.4,12.8,1.7],[-25.5,9.6,2.6],[-28.8,12.5,1.8],[-23.5,16.5,2.0],[-33,10.5,2.4]])roca(g,q,T[(q*10|0)%4],x,ground(x,z)+q*.12,z,x*3,{sy:.95,det:4,musgo:.55});
    /* costuras: donde la ladera toca la pared y el lomo de la escalera */
    for(let i=0;i<8;i++){const x=-15.1-(i%2)*.9,z=4.6+i*1.75,q=1.5+r()*.8;roca(g,q,T[i%4],x,ground(-16,z)-.1,z,i*13+5,{sy:1.15,det:4,musgo:.55})}
    for(const [x,z,q] of[[9.2,6.6,1.0],[10.8,8.6,1.3],[13.4,7.6,.9],[8.8,-1.8,1.1],[15.6,9.2,1.2],[12.0,10.8,1.0]])roca(g,q,T[(q*10|0)%4],x,ground(x,z)+q*.1,z,x*5,{sy:.9,det:4,musgo:.6});
    /* borde del estanque secreto: cantos rodados, unos con musgo */
    if(secreto())for(let i=0;i<34;i++){const a=i/34*6.2832,q=.40+r()*.16;roca(g,q,T[(i*3)%4],SPX+Math.cos(a)*4.46,Y0+.2+r()*.05,SPZ+Math.sin(a)*4.46,i*5+1,{tipo:'canto',sy:.95,det:3,musgo:i%4===1?.7:0,ry:-a})}
    /* jardín de arriba: rocas con musgo en grupos de tres */
    for(const [x,z,q] of[[-13.2,3.2,.8],[-12.3,3.7,.45],[-13.8,2.4,.4],[-5.5,-4.9,.75],[-6.3,-5.3,.45],[-10.4,-5.6,.95],[-5.0,4.1,.42],[-14.6,-3.6,.9]])if(libre(x,z,q))roca(g,q,T[(q*50|0)%4],x,alto(x,z)+q*.12,z,q*90,{sy:.8,det:4,musgo:.7});
    for(const [x,z,q] of[[-12.6,2.8,.6],[-5.0,-4.3,.55],[-9.6,-5.0,.7],[-4.6,3.7,.4],[-14.2,-2.7,.7]])if(libre(x,z,q))moss(g,x,alto(x,z)+.02,z,q,x*3,seasonNow()===3?0xf0f5f8:0x7fb36a)});
  /* plantas: un pino de copa ancha y un arce a los lados, cerezo al frente, bambú al fondo */
  const p=(e,x,z,s,k,sy=1,pal)=>{if(libre(x,z,.8))planta(e,x,alto(x,z)-.06,z,s,s*sy,x*2.3+z,k,{pal})};
  p('parasol',-6.6,-5.6,1.05,.1,1.05);p('copa',-13.9,.2,.72,.35,.95);p('parasol',-15.2,-5.2,1.15,.6);p('cerezo0',-12.4,1.9,.62,.3);p('pino',-11.6,-7.2,.95,.5,1.2);p('pino',-8.8,-7.8,.8,.1,1.35);
  const r=rng(11);for(let q=0;q<22;q++){const x=-14.6+r()*3.4,z=-7.2+r()*2.6,h=6+r()*3.2,k=r(),la=(r()-.5)*.12;planta('cana',x,Y0-.2,z,.95,h,k*6,k,{ladeo:la});planta('hoja',x-Math.sin(la)*h,Y0-.2+Math.cos(la)*h,z,1.25+r()*.6,1.25,k*9,r())}
  for(const [x,z,s,f] of[[-14.2,3.9,.75,1],[-11.2,4.3,.6,0],[-10.3,4.2,.7,1],[-7.4,4.3,.62,0],[-6.5,4.2,.72,1],[-4.8,-3.2,.8,1],[-4.7,-2.2,.6,0],[-13.0,-1.6,.8,0],[-7.7,-5.0,.75,1],[-12.1,-4.2,.7,1],[-14.9,1.6,.7,0]])p('mata',x,z,s,Math.abs(Math.sin(x*9+z)),.9,f?'flor':undefined);
  for(let i=0;i<16;i++){const x=8.6+r()*8,z=5.2+r()*7,y=ground(x,z);if(y>-12.5)planta('mata',x,y-.1,z,.6+r()*.7,.6+r()*.5,r()*6,r(),{pal:r()<.4?'flor':undefined})}
  for(let i=0;i<44;i++){const x=-16.5-r()*22,z=5.5+r()*13,y=ground(x,z);if(y<-12.5)continue;const k=r();planta(k<.7?'mata':'pino',x,y-.1,z,k<.7?.8+r()*.9:.55+r()*.35,k<.7?.8+r()*.5:.7+r()*.4,r()*6,r(),{pal:k<.28?'flor':undefined})}
}
export {siembra};
