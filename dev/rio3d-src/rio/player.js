/* Movimiento de la canoa: corriente + dirección, límites de la orilla, rebote y ondas de los remos. */
import {A} from '../audio-rio.js';
import * as THREE from 'three';
import {clamp} from './util.js';
import {S,P} from './state.js';
import {tanAng,cx,hw} from './world.js';
import {boat} from './boat.js';
import {spawnRipple} from './ripples.js';
import {IN,RATON} from './input.js';
import {STILL,tickStill} from '../still.js';
import {rockAt,RCELL} from './scenery.js';
import {collideLM} from './collide.js';
import {remoVisto} from './tramo.js';
let esq=0,sA=0,atasco=0,rudT=0,palada=0,remT=0,sw=0,swv=0,pv=0,ph=0;
export function stepPlayer(dt,s){
  if(S.started){
    const fz=P.key.up||RATON.rema?1:IN.ade,hold=fz>.05,steerIn=(S.walk||S.visit)?0:clamp(IN.steer+IN.pad+(P.key.r?1:0)-(P.key.l?1:0),-1,1);
    // velocidad: corriente suave + remada
    tickStill(dt,true,()=>spawnRipple(P.px,P.pz));const sk=1-STILL.k;
    /* remar: mientras se empuja hacia adelante (joystick, ↑ o W; con el ratón, el clic) la canoa sube poco a poco de 2,2 a unos 4 m/s (con la corriente); al soltar, sigue deslizándose y vuelve sola al paso del río */
    const boga=hold&&S.started&&!S.walk&&!S.visit&&!S.X.photo&&!STILL.on&&S.cineW<.2;P.rem+=((boga?fz:0)-P.rem)*Math.min(1,dt*(boga?.9:.6));if(P.rem<.003)P.rem=0;
    if(P.rem>.12){P.br+=dt*(2.1+.9*P.rem);remT+=dt;if(remT>4)remoVisto();const n=Math.floor(P.br/Math.PI);if(n!==palada){palada=n;const sd=n%2?1:-1,w=new THREE.Vector3(sd*1.15,0,-2.3);boat.localToWorld(w);spawnRipple(w.x,w.z,.75,3,.8*Math.min(1,P.rem*1.6));if(boga)try{A.paddle(sd)}catch(e){}}}
    const imp=1+.10*P.rem*Math.sin(P.br*2-.6),target=S.X.photo?0:(1.2+1.95*P.rem)*imp*(1-.85*S.cineW)*sk*(1-.3*Math.min(1,Math.abs(pv)/.45));P.v+=(target-P.v)*(STILL.menu?3:.5+.5*P.rem)*dt;
    const ta=tanAng(s);
    const turn=steerIn*(.5+Math.min(P.v,6)/6*.4);
    /* giro con inercia y resistencia del agua: el rumbo gira con retraso, hay un leve vaivén lateral y empujones suaves al remar */
    ph+=dt*(1.7+Math.abs(P.steer)*.9);
    pv+=(turn-pv)*Math.min(1,dt*.95);P.yawr=pv;
    const puls=1+.14*Math.sin(ph*2.3)*Math.min(1,Math.abs(steerIn)*1.6);
    P.psi+=pv*puls*dt;
    swv+=((-pv*P.v*.5)-swv)*Math.min(1,dt*1.1);sw+=(swv-sw)*Math.min(1,dt*1.2);
    if(Math.abs(steerIn)<.1)P.psi+=(ta-P.psi)*.32*dt;
    P.psi=clamp(P.psi,ta-1.35,ta+1.35);if(window.__lock!=null)P.psi=window.__lock;
    P.steer+=(steerIn-P.steer)*1.25*dt;
    P.px+=Math.sin(P.psi)*P.v*dt+Math.sin(ta)*.99*sk*dt+Math.cos(P.psi)*sw*dt;
    P.pz+=-Math.cos(P.psi)*P.v*dt-Math.cos(ta)*.99*sk*dt+Math.sin(P.psi)*sw*dt;
    const s2=-P.pz,c=cx(s2),lim=hw(s2)-1.7,e=P.px-c;
    if(Math.abs(e)>lim){P.px=c+Math.sign(e)*lim;if(P.v>1.2&&P.t-P.bumpT>1.2){A.bump();P.bumpT=P.t}P.v*=.6;P.psi+=(tanAng(s2)-P.psi)*.4}
    /* la corriente rodea las piedras: si nadie dirige, la canoa se aparta sola con suavidad en vez de topar con ellas */
    if(Math.abs(steerIn)<.15&&sk>.5&&P.v>.3){const L=5+P.v*3.4;let g=0;for(let q=Math.floor((s2-2)/RCELL);q<=Math.floor((s2+L)/RCELL);q++){const r=rockAt(q);if(!r)continue;const ds=r.s-s2;if(ds<-2||ds>L)continue;
        const er=r.x-cx(r.s),e0=P.px-c,need=r.r*1.2+2.1,d=e0-er;if(Math.abs(d)>=need)continue;const lado=Math.abs(d)<.6?(er>0?-1:1):Math.sign(d);g+=lado*(need-Math.abs(d))/Math.max(.9,ds/(P.v+.99))}
      esq+=(clamp(g,-1.7,1.7)-esq)*Math.min(1,dt*2.2)}else esq*=Math.max(0,1-dt*3);
    P.px+=esq*Math.cos(ta)*dt;P.psi+=esq*.05*dt;
    if(P.libre>0)P.libre-=dt;else collideLM(dt);
    /* nunca se queda atascada: si algo la frena más de un segundo (dos obstáculos que empujan en sentidos opuestos), se desliza hacia el centro del cauce sin chocar */
    {const av=dt>0?(-P.pz-sA)/dt:1;sA=-P.pz;if(sk>.8&&S.cineW<.2&&!S.X.photo&&!S.walk&&!S.visit&&av<.3&&av>-9)atasco+=dt;else atasco=Math.max(0,atasco-dt*2);if(atasco>1){atasco=0;P.libre=2.4}
      if(P.libre>0)P.px+=clamp(cx(-P.pz)-P.px,-1.9*dt,1.9*dt)}
    P.dist=Math.max(P.dist,s2);
    // remos: brazada alternada mientras se mantiene presionado
    rudT-=dt;if(Math.abs(steerIn)>.25&&rudT<=0){rudT=.7;const sd=steerIn>0?1:-1;const w=new THREE.Vector3(sd*1.2,0,.3);boat.localToWorld(w);spawnRipple(w.x,w.z,.7,3,.8)}
  }
}
