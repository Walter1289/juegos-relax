/* seres.mjs — personajes y animales. Cada pieza articulada se talla aparte y en el mismo sistema local que usa el juego (personas, koi, pato y rana miran a −z; la garza a +z).
   El color no es el final: rojo, verde y azul son tres «tintas» que escultura.js cambia por la paleta de cada uno (tinta()). */
import {U,R,I,esf,eli,caja,cil,cap,tubo,toro,torno,gira,ruido,clamp,mix,sst,hypot,sin,cos,abs,min,max,PI,atan2,pow} from './sdf.mjs';
const A=[1,0,0],B=[0,1,0],C=[0,0,1],mz=(p,q,t)=>p.map((v,i)=>mix(v,q[i],clamp(t)));
/* ---------- torso con hanten: cintura en y=0, hombros en ±.2,.44 ---------- */
const pObi=(x,y,z)=>U(toro(x,(y-.125)*.62,z/.76,.176,.019)*.8,U(eli(x-.04,y-.125,z+.146,.034,.03,.02),U(cap(x,y,z,[.045,.12,-.148],[.082,.03,-.158],.013,.009),cap(x,y,z,[.035,.12,-.148],[.012,.022,-.158],.013,.009),.004),.008),.006);
const SOL=s=>[[s*.06,.525,.03,.02],[s*.072,.5,-.05,.02],[s*.09,.455,-.118,.021],[s*.078,.385,-.152,.02],[s*.045,.28,-.163,.02],[-s*.01,.175,-.152,.019],[-s*.03,.135,-.146,.015]];
const pSol=(x,y,z)=>min(tubo(x,y,z,SOL(1),.02),tubo(x,y,z+.004,SOL(-1),.02));
function pTela(x,y,z){const a=atan2(x,-z);let d=torno(x,y,z/.76,[[.222,-.072],[.206,0],[.178,.09],[.176,.15],[.196,.215],[.205,.34],[.19,.43],[.13,.492],[.07,.518]])*.8-.004;
  for(const s of[-1,1])d=U(d,cap(x,y,z,[s*.08,.462,.004],[s*.182,.434,.002],.058,.062),.05);
  d=U(d,eli(abs(x)-.075,y-.36,z-.095,.075,.1,.05),.05);d=R(d,cap(x,y,z,[0,.12,.165],[0,.44,.162],.012,.01),.05);     // omóplatos y surco de la espalda
  d-=.0075*sst(.1,-.06,y)*sin(a*11+sin(y*18)*.7);                                                                      // faldón: pliegues que caen
  d-=.006*sst(.13,.17,y)*sst(.3,.2,y)*(.4+.6*sin(a*9+1.3));                                                            // la tela se abolsa sobre el obi
  d-=.005*sst(.2,.3,y)*sst(.46,.38,y)*sin(y*46+abs(x)*70)*sst(.03,.13,abs(x));                                         // tirones desde la axila
  return d}
const torsoF=(x,y,z)=>{let d=U(pTela(x,y,z),pSol(x,y,z)+.003,.008);return U(d,pObi(x,y,z),.005)};
/* ---------- cabeza: nuca en y=0, centro del cráneo en y=.1 ---------- */
const cPelo=(x,y,z)=>{let d=eli(x,y-.112,z-.012,.106,.113,.108);const l=.128-.34*(z+.02);d=max(d,(l-y)*.8)-.003;d-=.0014*sin(atan2(x,z)*18);
  d=U(d,U(cap(x,y,z,[0,.205,.03],[0,.232,-.012],.021,.017),toro(x,(y-.205),z-.028,.014,.008),.006),.012);return d};
const cBanda=(x,y,z)=>{const [v,w]=gira(y-.138,z,.1);let d=max(abs(hypot(x,(w-.0095)/1.04)-.1085)-.0058,abs(v)-.0115)-.002;return U(d,eli(x,y-.133,z-.11,.018,.013,.012),.006)};
function cPiel(x,y,z){const X=abs(x);let d=eli(x,y-.105,z,.098,.108,.1);d=U(d,eli(x,y-.05,z+.026,.071,.066,.072),.05);d=U(d,esf(x,y-.004,z+.066,.022),.03);                         // cráneo, mandíbula, mentón
  d=U(d,eli(X-.05,y-.07,z+.068,.026,.022,.022),.025);d=U(d,cap(X,y,z,[.014,.122,-.098],[.066,.121,-.074],.008,.006),.014);d=R(d,eli(X-.038,y-.1,z+.107,.021,.012,.013),.012);       // pómulos, cejas, cuencas
  d=U(d,tubo(x,y,z,[[0,.118,-.098,.006],[0,.092,-.11,.009],[0,.08,-.113,.0125]],.008),.012);d=U(d,esf(X-.012,y-.079,z+.105,.0075),.006);                                            // nariz y aletas
  d=U(d,eli(x,y-.0545,z+.094,.021,.005,.008),.008);d=U(d,eli(x,y-.044,z+.092,.017,.006,.008),.008);d=R(d,cap(X,y,z,[0,.0495,-.105],[.024,.051,-.096],.0028),.003);                   // labios
  let o=eli(X-.1,y-.092,z-.014,.014,.029,.019);o=R(o,eli(X-.112,y-.094,z-.008,.008,.018,.01),.005);d=U(d,o,.008);
  d=U(d,cap(x,y,z,[0,.05,.012],[0,-.05,.006],.048,.05),.02);return d}
const cabezaF=(x,y,z)=>min(cPiel(x,y,z),cPelo(x,y,z),cBanda(x,y,z));
/* ---------- brazo: manga (hombro→codo, 26 cm) y antebrazo con vuelta, tekkō y puño ---------- */
const mangaF=(x,y,z)=>{const t=clamp(-y/.28),a=atan2(x,z);let d=cap(x,y,z,[0,-.004,0],[0,-.262,0],.066,.079);d-=.006*sst(.05,.35,t)*sin(y*58+a*2)*(.5+.5*sin(a+1))+.003*sin(a*7+y*20)*t;d=max(d,-.283-y);return R(d,cap(x,y,z,[0,-.3,0],[0,-.26,0],.07,.055),.01)};
const aTela=(x,y,z)=>{const a=atan2(x,z);const r=hypot(x,z),R0=mix(.076,.09,clamp((.015-y)/.09))+.004*sin(a*6+y*30);let d=max(abs(r-R0)-.006,abs(y+.03)-.045)*.85-.003;return d};
const aPiel=(x,y,z)=>{let d=U(cap(x,y,z,[0,.01,0],[0,-.08,0],.04,.041),cap(x,y,z,[0,-.08,0],[0,-.232,0],.041,.027),.03);
  return d};
const aVenda=(x,y,z)=>{const v=(y+.185)/.05;let d=cap(x,y,z,[0,-.135,0],[0,-.232,0],.0425,.0345)-.0016*abs(sin(y*150+x*22));return max(d,abs(y+.184)-.051)};
const antebrazoF=(x,y,z)=>min(aTela(x,y,z),U(aPiel(x,y,z),aVenda(x,y,z),.002));
/* mano abierta: muñeca en el origen, dedos hacia −y, palma hacia −z y pulgar hacia +x (mano derecha); los dedos son piezas aparte */
const manoF=(x,y,z)=>{let d=caja(x*(1+.9*clamp(y+.07)),y+.05,z,.040,.044,.0135,.0125);d=U(d,cap(x,y,z,[0,.022,0],[0,-.03,.001],.0265,.03),.03);d=U(d,eli(x-.026,y+.036,z+.010,.019,.032,.017),.018);d=U(d,eli(x+.024,y+.045,z+.009,.014,.03,.012),.016);d=R(d,esf(x,y+.058,z+.034,.024),.02);
  for(const q of[-.027,-.009,.009,.027])d=U(d,cap(x,y,z,[q,-.086,.004],[q*.5,-.02,.010],.009,.004),.008);return max(d,y-.028)};
const dedoF=(x,y,z)=>{let d=tubo(x,y,z,[[0,.008,0,.0105],[0,-.028,0,.0095],[0,-.052,0,.0088],[0,-.070,0,.0074]],.004);d=U(d,eli(x,y+.029,z-.002,.0102,.0085,.0095),.005);d=U(d,esf(x,y+.066,z+.002,.0082),.005);return U(d,max(eli(x,y+.068,z-.0052,.0066,.0095,.0046),0*x-9),.001)};
/* ---------- piernas ---------- */
const arrugas=(d,q,k)=>d-k*sin(q*44);
function lotoPierna(x,y,z){let d=eli(x,y-.1,z-.03,.215,.115,.18);for(const s of[-1,1]){const k=[s*.33,.09,-.27],p=[-s*.07,.062+(s>0?.03:0),-.37];
    let m=cap(x,y,z,[s*.09,.1,.02],k,.094,.077);m=arrugas(m,hypot(x-k[0],y-k[1],z-k[2])+y*.6,.004*sst(.24,.1,hypot(x-k[0],y-k[1],z-k[2])));d=U(d,m,.045);
    let e=cap(x,y,z,k,p,.074,.054);e=arrugas(e,hypot(x-k[0],y-k[1],z-k[2]),.0035);d=U(d,e,.012)}return max(d,.004-y)}
const lotoPie=(x,y,z)=>{let d=9;for(const s of[-1,1]){const c=[-s*.13,.05+(s>0?.03:0),-.385];let p=eli(x-c[0],y-c[1],z-c[2],.092,.036,.047);p=R(p,cap(x,y,z,[c[0]-s*.1,c[1]+.03,c[2]-.012],[c[0]-s*.055,c[1]+.035,c[2]-.012],.005,.003),.006);d=min(d,p)}return d};
const musloF=(x,y,z)=>{const t=-y/.42;let d=cap(x,y,z,[0,-.02,0],[0,-.4,0],.092,.072);d-=.004*sin(atan2(x,z)*5+y*9)+.0045*sst(.6,.95,t)*sin(y*75+x*20);return max(d,-.425-y,y-.02)};
const espinillaF=(x,y,z)=>{const t=-y/.42;let d=U(cap(x,y,z,[0,-.02,0],[0,-.4,0],.07,.05),eli(x,y+.13,z-.022,.05,.11,.045),.03);d-=.0035*sin(atan2(x,z)*6+y*12)+.0045*sst(.68,.9,t)*sin(y*90);d=U(d,toro(x,(y+.385)*.7,z,.049,.012),.01);return max(d,-.42-y,y-.03)};
const pieF=(x,y,z)=>{let d=eli(x-.004,y+.02,z+.075,.05,.034,.125);d=U(d,cap(x,y,z,[0,.05,0],[0,-.01,.005],.04,.043),.045);d=U(d,esf(x-.018,y+.028,z+.165,.027),.03);d=R(d,cap(x,y,z,[-.006,.0,-.215],[-.004,.012,-.13],.0045,.002),.006);return max(d,-.054-y)};
/* ---------- koi: tres tramos que se solapan ---------- */
const ray=(d,q,k=.0035)=>d-k*sin(q);
function koiCab(x,y,z){const X=abs(x);let d=eli(x,y-.0,z+.1,.15,.13,.33);d=U(d,eli(x,y+.012,z+.35,.085,.068,.1),.07);d=R(d,cap(X,y,z,[0,-.022,-.455],[.045,-.034,-.405],.006),.008);                         // cuerpo, morro y boca
  d=U(d,cap(X,y,z,[.045,-.03,-.43],[.085,-.07,-.415],.009,.004),.008);                                                                                                                                      // barbillas
  const g=hypot((y+.005)/.125,(z+.27)/.09)-1;if(z>-.27)d+=.006*(1-sst(0,.12,abs(g)));d=U(d,esf(X-.083,y-.03,z+.345,.02),.012);                                                                                // opérculo y ojos
  if(z>-.16)d-=.0035*abs(sin(z*48+x*0))*abs(sin(atan2(x,y)*11+Math.floor(z*48/PI)*1.57));
  {const t=clamp((z+.17)/.34);let f=max(abs(x)-.007-.002*sin(z*150+y*60),y-(.115+.115*pow(sin(PI*clamp(t*.8+.16)),.8)),-.17-z,z-.17,.06-y);d=U(d,f*.8,.012)}                                                 // dorsal con radios
  {const [u,v]=gira(X-.12,y+.05,.62),w=(z+.2);const r=hypot(u*.95,w-.02-u*.75);let f=max(abs(v)-.007-.002*sin(atan2(w,u+.03)*24),r-.125-.02*0,-u-.01);f=max(f,hypot(u-.09,(w-.08)*1.1)-.115);d=U(d,f*.8,.014)}  // pectorales en abanico
  return d}
function koiLomo(x,y,z){const t=clamp((z+.14)/.56);let d=eli(x,y+.0,z-.1,.13*(1-.0*t),.112,.33);d=U(d,cap(x,y,z,[0,0,.2],[0,.0,.41],.075,.042),.08);d-=.003*abs(sin(z*48))*abs(sin(atan2(x,y)*10+Math.floor(z*48/PI)*1.57));
  const X=abs(x);{const [u,v]=gira(X-.06,y+.075,.9);let f=max(abs(v)-.006,hypot(u-.035,(z-.17)*.8)-.055);d=U(d,f*.8,.012)}return U(d,max(abs(x)-.006,hypot(y+.09,(z-.3)*.8)-.06)*.8,.012)}
function koiCola(x,y,z){let d=9;for(const s of[-1,1]){const a=[0,0,-.02],b=[s*.17,.0,.4];const dx=b[0],dz=.42,l=hypot(dx,dz),u=(x*dx+(z+.02)*dz)/l,v=(x*dz-(z+.02)*dx)/l,t=clamp(u/l),w=.034+.075*pow(sin(PI*min(1,t*.62+.05)),1.2)*(1-.55*t*t*t);
    d=min(d,max(hypot(max(abs(v+s*.012*t)-w,0),y*1.6)-.0085*(1-.45*t)-.0022*sin(v*210),u-l*.98+abs(v)*.9,-u-.02))}return U(d*.8,cap(x,y,z,[0,0,-.05],[0,0,.03],.044,.026),.02)}
const mancha=(x,y,z,s)=>sst(-.02,.09,ruido(x*8+s,z*6+s*3,s)-.44+y*.8);
/* ---------- pato ---------- */
const plumas=(u,v)=>abs(sin(u*PI))*abs(sin(v*PI+Math.floor(u)*1.57));
function patoCuerpo(x,y,z){const X=abs(x);let d=eli(x,y-.125,z-.03,.245,.178,.39);d=U(d,eli(x,y-.15,z+.2,.21,.175,.2),.1);d=U(d,cap(x,y,z,[0,.25,-.21],[0,.34,-.225],.085,.072),.07);d=U(d,eli(x,y-.17,z-.34,.12,.07,.16),.08);
  d=U(d,patoAla(X,y,z),.015);return max(d,-.055-y)}
function patoAla(X,y,z){const [u,v]=gira(X-.2,y-.205,-.32);let d=eli(u,v,z-.09,.06,.125,.3);const t=(z+.2)/.6;d-=.007*sst(-.1,.05,z)*pow(abs(sin(v*46+z*9)),.6)+.004*sst(.08,-.04,z)*plumas(z*24,v*24);
  d=U(d,tubo(X,y,z,[[.17,.24,.2,.05],[.12,.27,.4,.035],[.06,.29,.5,.012]],.03)*.9,.03);return d}
const patoVela=(x,y,z)=>{const r=hypot(y,z),a=atan2(y,z+.02);let d=max(hypot(y-.0,z)-.115,-(y+.06),abs(x-.35*(y+.05)*(y+.05)*6*.4)-.011-.003*sin(a*22));return d*.8};
function patoCab(x,y,z){const X=abs(x);let d=tubo(x,y,z,[[0,-.03,.01,.08],[0,.1,-.01,.064],[0,.24,-.035,.062]],.04);d=U(d,eli(x,y-.3,z+.05,.092,.09,.112),.05);d=U(d,eli(X-.045,y-.28,z+.07,.045,.045,.05),.03);
  d=U(d,tubo(x,y,z,[[0,.35,-.02,.045],[0,.34,.08,.035],[0,.28,.135,.014]],.04),.03);d+=.0016*sin(atan2(x,z)*18+y*30)*sst(.2,.05,y);return d}
const patoPico=(x,y,z)=>{let d=eli(x,y-.283-.09*pow(min(0,z+.19),2)*8,z+.17,.04,.02,.082);d=U(d,eli(x,y-.3,z+.135,.03,.03,.035),.02);d=R(d,cap(abs(x),y,z,[0,.277,-.262],[.045,.279,-.15],.003),.003);return R(d,esf(abs(x)-.014,y-.305,z+.17,.006),.003)};
/* ---------- garza (de pie, mira a +z) ---------- */
function garzaCuerpo(x,y,z){const X=abs(x),[v,w]=gira(y-.57,z,-.3);let d=eli(x,v,w,.135,.13,.25);d=U(d,cap(x,y,z,[0,.62,.12],[0,.66,.21],.075,.045),.06);
  let a=eli(X-.115,v+.0,w+.04,.052,.115,.235);a-=.006*pow(abs(sin(v*52+w*14)),.6)*sst(.08,-.02,w)+.003*plumas(w*30,v*30)*sst(-.02,.08,w);d=U(d,a,.012);
  d=U(d,max(cap(x,y,z,[0,.5,-.18],[0,.385,-.46],.07,.02),0*x-9)-.004*sin(x*130),.03);                                                                // cola
  for(const q of[-1,0,1])d=U(d,tubo(x,y,z,[[q*.035,.655,-.08,.014],[q*.055,.585,-.28,.01],[q*.085,.47,-.44,.005]],.01),.008);                     // plumas de gala
  for(const s of[0,1])d=U(d,cap(x,y,z,[s*.02,.6,.2],[s*.03-.01,.44,.23],.014,.004),.02);
  return U(d,cap(X,y,z,[.045,.5,.02],[.05,.4,.03],.05,.022),.03)}
const garzaCuello=(x,y,z)=>{let d=tubo(x,y,z,[[0,-.05,-.04,.052],[0,.03,.045,.041],[0,.1,.085,.034],[0,.17,.06,.03],[0,.24,.032,.028],[0,.32,.03,.028],[0,.385,.065,.029],[0,.42,.11,.032]],.03);d=U(d,eli(x,y-.42,z-.14,.043,.043,.07),.025);
  return U(d,tubo(x,y,z,[[0,.45,.1,.011],[0,.465,.0,.008],[0,.43,-.1,.0045]],.01),.012)};
const garzaPico=(x,y,z)=>R(U(cap(x,y,z,[0,.418,.18],[0,.4,.44],.0205,.0045),cap(x,y,z,[0,.41,.17],[0,.4,.36],.018,.005),.006),cap(abs(x),y,z,[.03,.411,.2],[.016,.402,.4],.0022),.002);
/* ---------- rana ---------- */
function ranaF(x,y,z){const X=abs(x);const [v,w]=gira(y-.085,z-.025,-.38);let d=eli(x,v,w,.094,.064,.128);d=U(d,eli(x,y-.132,z+.105,.085,.05,.08),.035);d=U(d,eli(x,y-.1,z+.1,.06,.036,.058),.02);
  d=U(d,esf(X-.052,y-.172,z+.115,.029),.012);d=R(d,cap(X,y,z,[0,.122,-.192],[.078,.128,-.13],.0035),.004);                                              // boca
  d=U(d,cap(X,y,z,[.034,.165,-.08],[.05,.125,.09],.008,.006),.008);d=U(d,tubo(X,y,z,[[.07,.09,-.06,.02],[.098,.052,-.07,.015],[.088,.014,-.105,.012]],.01),.015);
  for(const q of[-1,0,1])d=U(d,cap(X,y,z,[.09,.01,-.11],[.094+q*.022,.006,-.148+abs(q)*.008],.007,.0055),.005),d=U(d,esf(X-.094-q*.022,y-.007,z+.15-abs(q)*.008,.0085),.004);
  d+=.0012*ruido(x*160,y*160,z*160)*sst(.1,.14,y);return max(d,-y)}
function ranaPata(x,y,z){const X=abs(x);let d=tubo(X,y,z,[[.06,.075,.1,.03],[.13,.062,.03,.036]],.02);d=U(d,tubo(X,y,z,[[.135,.055,.02,.027],[.1,.028,.105,.019]],.01),.012);d=U(d,tubo(X,y,z,[[.1,.018,.105,.015],[.14,.012,.02,.012]],.01),.008);
  for(const q of[-1,0,1])d=U(d,U(cap(X,y,z,[.14,.01,.02],[.155+q*.028,.006,-.055+abs(q)*.018],.008,.0055),esf(X-.155-q*.028,y-.007,z+.057-abs(q)*.018,.0085),.004),.006);return max(d,-y)}
/* ---------- gato enroscado: cuerpo a lo largo de x, centro en y=.25; la cara mira a +z en su propia pieza ---------- */
function gatoCuerpo(x,y,z){let d=eli(x,y-.24,z+.02,.5,.26,.34);d=U(d,eli(x+.26,y-.22,z-.1,.27,.23,.25),.1);d=U(d,eli(x-.27,y-.24,z-.02,.23,.22,.24),.1);                       // lomo, anca y hombro
  d=U(d,tubo(x,y,z,[[-.08,.12,.28,.075],[-.24,.06,.36,.065],[-.05,.055,.4,.055]],.05),.04);d=U(d,tubo(x,y,z,[[.3,.14,.22,.075],[.3,.06,.34,.06],[.14,.05,.41,.055]],.05),.04);     // patas recogidas
  for(const [a,b,c] of[[-.03,.05,.44],[.12,.045,.455]])for(const q of[-1,1])d=R(d,cap(x,y,z,[a+q*.012,b+.03,c],[a+q*.014,b-.03,c+.01],.005),.008);
  d=U(d,tubo(x,y,z,[[-.42,.4,-.05,.03],[-.1,.49,-.04,.03],[.25,.45,-.03,.03]],.05),.09);d+=.006*ruido(x*16,y*16,z*16)+.003*sin((x*.8+y)*60+ruido(x*6,y*6,z*6)*9);return max(d,.0-y)}
function gatoCab(x,y,z){const X=abs(x);let d=eli(x,y,z,.23,.2,.2);d=U(d,eli(X-.12,y+.05,z-.07,.1,.085,.1),.06);d=U(d,eli(X-.042,y+.055,z-.185,.055,.043,.05),.02);d=U(d,eli(x,y+.105,z-.15,.05,.035,.05),.02);d=U(d,eli(x,y-.0,z-.17,.035,.06,.06),.04);
  d=U(d,eli(x,y+.022,z-.226,.021,.014,.014),.008);const ax=(X-.095)/.055;d=R(d,cap(X,y,z,[.05,.032-.02*ax*ax*.6,.19],[.15,.032-.02*ax*ax*.6,.145],.0075),.008);                         // nariz y ojos cerrados
  for(const s of[0,1])d=R(d,cap(X,y,z,[0,-.045,.24],[s*.04,-.082,.222],.005),.006);d+=.0025*sin((y*.7+X)*80+ruido(x*8,y*8,z*8)*8);return d}
const gatoOreja=(x,y,z)=>{const r=hypot(x*.82,z*1.5);let d=max(r-.105*(1-y/.2)*.8-.006,-y-.03,y-.19)*.8;d=U(d,d,0);return R(d,eli(x,y-.045,z-.05,.052,.085,.045),.012)};
const GC=[];for(let i=0;i<=10;i++){const a=i/10*4;GC.push([.3*cos(a),.3*sin(a),0,mix(.078,.052,i/10)])}
const gatoCola=(x,y,z)=>tubo(x,y,z,GC,.03)+.005*ruido(x*18,y*18,z*18);
const rayas=(q,k=0)=>sst(.25,.75,.5+.5*sin(q)+k);
/* manos en primera persona (taller): palma con dorso, tendones y muñeca; dedo con nudillos y uña. Miran a −z, dorso hacia +y */
function manoPalma(x,y,z){let d=caja(x,y+.001,z+.043,.039*(1+.6*clamp(-z-.02)),.0135,.046,.0125);d=U(d,cap(x,y,z,[0,-.001,.0],[0,0,.085],.026,.03)*.95,.03);d=U(d,eli(abs(x)*0+x,y+.009,z+.02,.034,.014,.04),.02);
  for(const q of[-.027,-.009,.009,.027]){d=U(d,cap(x,y,z,[q,.0065,-.084],[q*.45,.011,-.01],.0075,.0035),.008);d=U(d,esf(x-q,y-.0025,z+.083,.0105),.006)}return d+.0006*sin(x*900)*0}
const manoUna=(x,y,z)=>max(eli(x,y-.0042,z+.0535,.0066,.0052,.0105),-(y-.0045));
function manoDedo(x,y,z){let d=tubo(x,y,z,[[0,0,.006,.0098],[0,.001,-.026,.0085],[0,-.0005,-.056,.0072]],.004);d=U(d,eli(x,y-.0025,z+.027,.0086,.0078,.0075),.006);d=U(d,esf(x,y+.0018,z+.052,.0074),.006);for(const q of[-.004,0,.004])d=R(d,cap(x,y,z,[-.006,.0112,-.027+q],[.006,.0112,-.027+q],.0009),.0012);return U(d,manoUna(x,y,z)-.0004,.0008)}
const TI=.35;
export const SERES={
 pTorso:{f:torsoF,caja:[[-.27,-.1,-.2],[.27,.56,.2]],celda:.0062,caras:2100,ao:.035,tintas:TI,color:(x,y,z)=>{const o=pObi(x,y,z),s=pSol(x,y,z)+.003,t=pTela(x,y,z);if(o<min(s,t)+.001)return B;return s<t?C:(y<-.056?B:A)}},
 pCabeza:{f:cabezaF,caja:[[-.135,-.06,-.145],[.135,.27,.145]],celda:.0036,caras:2300,ao:.018,tintas:TI,color:(x,y,z)=>{const p=cPiel(x,y,z),h=cPelo(x,y,z),b=cBanda(x,y,z),m=min(p,h,b);if(m===b)return C;if(m===h)return B;const X=abs(x);return eli(x,y-.049,z+.1,.023,.011,.012)<.001?[.86,0,.0]:mz(A,[.9,0,0],0)}},
 pManga:{f:mangaF,caja:[[-.1,-.3,-.1],[.1,.08,.1]],celda:.006,caras:460,ao:.03,tintas:TI,color:()=>A},
 pAntebrazo:{f:antebrazoF,caja:[[-.11,-.34,-.11],[.11,.06,.11]],celda:.004,caras:620,ao:.02,tintas:TI,color:(x,y,z)=>{const t=aTela(x,y,z),p=aPiel(x,y,z),v=aVenda(x,y,z),m=min(t,p,v);return m===t?A:m===v?C:B}},
 pMano:{f:manoF,caja:[[-.06,-.115,-.045],[.07,.035,.04]],celda:.0032,caras:300,ao:.012,tintas:TI,color:()=>A},
 pDedo:{f:dedoF,caja:[[-.016,-.085,-.016],[.016,.022,.018]],celda:.0016,caras:104,ao:.006,tintas:TI,color:(x,y,z)=>hypot(x/.0062,(y+.068)/.009)<1&&z>.003?B:A},
 pLoto:{f:(x,y,z)=>min(lotoPierna(x,y,z),lotoPie(x,y,z)),caja:[[-.45,-.02,-.47],[.45,.25,.25]],celda:.0078,caras:1200,ao:.05,tintas:TI,color:(x,y,z)=>lotoPie(x,y,z)<lotoPierna(x,y,z)?B:A},
 pMuslo:{f:musloF,caja:[[-.12,-.44,-.12],[.12,.04,.12]],celda:.0065,caras:360,ao:.03,tintas:TI,color:()=>A},
 pEspinilla:{f:espinillaF,caja:[[-.1,-.44,-.1],[.1,.05,.1]],celda:.006,caras:460,ao:.03,tintas:TI,color:()=>A},
 manoPalma:{f:manoPalma,caja:[[-.06,-.04,-.11],[.06,.04,.12]],celda:.0032,caras:700,ao:.015,tintas:TI,color:()=>A},
 manoDedo:{f:manoDedo,caja:[[-.016,-.016,-.075],[.016,.018,.022]],celda:.0013,caras:340,ao:.006,tintas:TI,color:(x,y,z)=>hypot(x/.0058,(z+.0545)/.0098)<1&&y>.003?B:A},
 pPie:{f:pieF,caja:[[-.08,-.07,-.24],[.08,.11,.08]],celda:.0048,caras:300,ao:.02,tintas:TI,color:()=>A},
 koiCab:{f:koiCab,caja:[[-.34,-.24,-.5],[.34,.27,.26]],celda:.0075,caras:1300,ao:.04,tintas:TI,color:(x,y,z)=>esf(abs(x)-.083,y-.03,z+.345,.02)<.004?C:mz(A,B,mancha(x,y,z,3.1)*sst(-.04,.02,y))},
 koiLomo:{f:koiLomo,caja:[[-.17,-.2,-.26],[.17,.15,.48]],celda:.0075,caras:620,ao:.04,tintas:TI,color:(x,y,z)=>mz(A,B,mancha(x,y,z+.12,3.1)*sst(-.04,.02,y))},
 koiCola:{f:koiCola,caja:[[-.27,-.06,-.1],[.27,.06,.42]],celda:.0062,caras:420,ao:.02,tintas:TI,color:(x,y,z)=>mz(A,B,sst(.12,.36,z)*.7)},
 patoCuerpo:{f:patoCuerpo,caja:[[-.34,-.07,-.45],[.34,.45,.56]],celda:.0095,caras:1300,ao:.05,tintas:TI,color:(x,y,z)=>{const X=abs(x);if(patoAla(X,y,z)<.004)return C;return mz(A,B,sst(-.06,-.16,z+.12*sin(y*9)))}},
 patoVela:{f:patoVela,caja:[[-.05,-.08,-.13],[.12,.13,.13]],celda:.0055,caras:170,ao:.02,tintas:TI,color:(x,y,z)=>mz(A,B,sst(.085,.11,hypot(y,z)))},
 patoCab:{f:(x,y,z)=>min(patoCab(x,y,z),patoPico(x,y,z)),caja:[[-.12,-.12,-.29],[.12,.42,.17]],celda:.0062,caras:900,ao:.03,tintas:TI,color:(x,y,z)=>patoPico(x,y,z)<patoCab(x,y,z)?B:mz(C,A,sst(.13,.2,y+.2*z))},
 garzaCuerpo:{f:garzaCuerpo,caja:[[-.22,.34,-.5],[.22,.78,.32]],celda:.0085,caras:1000,ao:.05,tintas:TI,color:(x,y,z)=>{const [v,w]=gira(y-.57,z,-.3);return mz(A,B,eli(abs(x)-.115,v,w+.04,.052,.115,.235)<.01?sst(.12,-.2,w):0)}},
 garzaCuello:{f:(x,y,z)=>min(garzaCuello(x,y,z),garzaPico(x,y,z)),caja:[[-.08,-.12,-.14],[.08,.5,.46]],celda:.0055,caras:640,ao:.03,tintas:TI,color:(x,y,z)=>garzaPico(x,y,z)<garzaCuello(x,y,z)?B:esf(abs(x)-.04,y-.43,z-.172,.012)<.004?C:A},
 rana:{f:ranaF,caja:[[-.15,-.01,-.22],[.15,.22,.18]],celda:.0042,caras:900,ao:.02,tintas:TI,color:(x,y,z)=>{const X=abs(x);if(sst(.012,.0,abs(y-.156+.22*(z+.12)))*(X>.046&&z>-.185&&z<-.03&&y<.185?1:0)>.5)return C;return mz(A,B,max(sst(.108,.09,y)*sst(.02,-.03,z),sst(.03,.015,y)*.6))}},
 ranaPata:{f:ranaPata,caja:[[-.22,-.01,-.09],[.22,.13,.16]],celda:.0045,caras:520,ao:.02,tintas:TI,color:(x,y,z)=>mz(A,[.62,0,0],sst(.55,.75,.5+.5*sin(z*90+abs(x)*60))*sst(.03,.05,y))},
 gatoCuerpo:{f:gatoCuerpo,caja:[[-.62,-.02,-.44],[.58,.58,.52]],celda:.0135,caras:1700,ao:.09,tintas:TI,color:(x,y,z)=>{const n=ruido(x*5,y*5,z*5);return mz(mz(A,C,max(sst(.14,.07,y),sst(.3,.4,z)*sst(.2,.1,y))),B,rayas(x*24+n*5+z*3)*sst(.22,.36,y)*.9)}},
 gatoCab:{f:gatoCab,caja:[[-.28,-.24,-.24],[.28,.24,.28]],celda:.0078,caras:1300,ao:.04,tintas:TI,color:(x,y,z)=>{const X=abs(x);if(eli(x,y+.022,z-.226,.021,.014,.014)<.006)return[.0,.5,0];const ax=(X-.095)/.055;if(cap(X,y,z,[.05,.032-.012*ax*ax,.19],[.15,.032-.012*ax*ax,.145],.0075)<.007)return[0,.09,0];
   return mz(mz(A,C,max(sst(.09,.05,hypot(X*.8,y+.075)),sst(-.06,-.12,y))*sst(.02,.1,z)),B,max(rayas(x*62+PI/2)*sst(.05,.1,y),rayas(y*70)*sst(.14,.19,X)*sst(.06,.0,y)))}},
 gatoOreja:{f:gatoOreja,caja:[[-.14,-.05,-.1],[.14,.22,.1]],celda:.007,caras:190,ao:.03,tintas:TI,color:(x,y,z)=>eli(x,y-.045,z-.05,.052,.085,.045)<.012?[.55,0,.35]:mz(A,B,.5)},
 gatoCola:{f:gatoCola,caja:[[-.4,-.4,-.1],[.4,.4,.1]],celda:.0115,caras:460,ao:.05,tintas:TI,color:(x,y,z)=>{let a=atan2(y,x);if(a<0)a+=2*PI;return a>3.75&&a<4.6?C:mz(A,B,rayas(a*11))}},
};
