/* piezas.mjs — las esculturas. Cada pieza es una función de distancia en metros, con y hacia arriba y el frente en +z. */
import {U,R,I,esf,eli,caja,cil,cap,tubo,toro,torno,rueda,gira,cincel,ruido,clamp,mix,sst,hypot,sin,cos,abs,min,max,PI,atan2,sqrt,pow} from './sdf.mjs';
const hex=(x,z)=>max(abs(z),abs(x)*.8660254+abs(z)*.5);            // «radio» hexagonal: 1 en la mitad de cada cara (caras a ±z)
/* corona de pétalos de loto: n pétalos en radio r, altura y; abre<0 cuelgan */
const loto=(x,y,z,n,r,y0,a,b,c,abre)=>{const [px,pz]=rueda(x,z,n),[u,v]=gira(pz-r,y-y0,abre);return U(eli(px,v,u,a,b,c),eli(px,v-b*.75,u,a*.13,b*.4,c*.8),.02)};
/* ---------- farol de piedra (Kasuga-dōrō) ---------- */
function farol(x,y,z){let d=max(hex(x,z)-.56,abs(y-.08)-.08)*.92;
  d=U(d,loto(x,y,z,10,.33,.2,.105,.07,.2,.42),.03);d=U(d,cil(x,y-.27,z,.25,.05,.02),.03);
  d=U(d,cil(x,y-.95,z,.155,.68,.02),.05);for(const h of[.42,.96,1.48])d=U(d,toro(x,y-h,z,.15,h===.96?.052:.036),.025);
  d=U(d,loto(x,y,z,10,.27,1.6,.095,.06,.17,-.55),.03);d=U(d,max(hex(x,z)-.45,abs(y-1.745)-.05)*.92,.03);d=R(d,max(abs(hex(x,z)-.45)-.012,abs(y-1.745)-.012),.01);
  /* cámara de la luz: cuadrada, con marco y celosía en las cuatro ventanas */
  let c=caja(x,y-2.06,z,.3,.275,.3,.035);const [a,b]=abs(x)>abs(z)?[z,abs(x)]:[x,abs(z)];
  c=R(c,caja(a,y-2.06,b-.32,.205,.2,.05,.01),.012);c=R(c,caja(a,y-2.06,b-.3,.17,.165,.12,.01),.008);c=R(c,caja(x,y-2.06,z,.23,.2,.23));
  c=U(c,min(caja(a,y-2.06,b-.268,.019,.17,.016),caja(a,y-2.06,b-.268,.17,.019,.016)),.006);d=U(d,c,.012);
  /* tejado de seis aguas con puntas enroscadas (warabite) */
  const q=hex(x,z),al=atan2(x,z),es=pow(abs(cos(3*(al-PI/6))),6),R0=.6,t=clamp(q/R0),lift=.11*es*t*t*t,top=2.38+.46*pow(1-t,1.75)+lift,bot=2.32+lift*.9;
  let k=max(y-top,bot-y,q-R0)*.62;k=R(k,max(abs(q-.52)-.02,abs(y-bot)-.012)*.7,.01);
  {const [px,pz]=rueda(x,z,6,PI/6);k=U(k,cap(px,y,pz,[0,2.82,.06],[0,2.48,.62],.03,.034),.05);k=U(k,hypot(hypot(pz-.645,y-2.56)-.058,px)-.036,.02)}
  d=U(d,k,.012);
  /* joya sobre su loto */
  d=U(d,loto(x,y,z,8,.09,2.87,.05,.03,.075,-.5),.02);d=U(d,torno(x,y,z,[[.05,2.86],[.11,2.93],[.125,3],[.1,3.07],[.045,3.13],[.012,3.19]])-.01,.015);
  return d+cincel(x,y,z,.0075)}
/* ---------- jizō ---------- */
const jCab=(x,y,z)=>{let d=eli(x,y-1.0,z-.005,.142,.17,.15);d=U(d,eli(x,y-.92,z+.0-.03,.115,.09,.11),.06);
  for(const s of[-1,1]){d=U(d,eli(x-s*.146,y-.975,z+.0,.022,.075,.04),.018);                       // orejas largas
    d=U(d,eli(x-s*.062,y-.955,z-.115,.042,.036,.03),.035);                                            // mejillas
    const ax=x-s*.056,ay=y-1.0+ax*ax*6;d=R(d,cap(ax,ay,z,[-.036,0,.145],[.036,0,.135],.0075),.008);d=U(d,cap(ax,ay-.014,z,[-.036,0,.138],[.036,0,.13],.009),.012);   // párpados bajos
    d=U(d,cap(ax,y-1.043+ax*ax*5,z,[-.042,0,.137],[.04,0,.125],.0075),.014)}                          // cejas
  d=U(d,tubo(x,y,z,[[0,1.035,.143,.009],[0,.965,.168,.017]],.01),.016);                              // nariz
  d=R(d,cap(x,y-.915-x*x*7,z,[-.036,0,.142],[.036,0,.142],.0065),.008);d=U(d,eli(x,y-.897,z-.135,.026,.011,.014),.01);
  return U(d,esf(x,y-1.075,z-.146,.013),.008)};
function jizo(x,y,z){let d=torno(x,y,z,[[.31,.0],[.32,.05],[.27,.09]])-.012;d=U(d,loto(x,y,z,12,.24,.07,.075,.045,.11,.35),.02);
  /* túnica: cae en pliegues que se abren hacia abajo */
  const a=atan2(x,z),t=clamp((.84-y)/.76),pl=(.004+.016*t)*sin(a*9+sin(y*7)*.8+(x>0?.6:0));let c=torno(x*(1-.0*t),y,z*1.12,[[.235,.09],[.225,.25],[.2,.5],[.185,.68],[.13,.8],[.075,.88]])*.9-pl;d=U(d,c,.02);
  /* mangas anchas y manos juntas */
  for(const s of[-1,1]){d=U(d,tubo(x,y,z,[[s*.155,.74,.0,.065],[s*.185,.56,.07,.07],[s*.05,.565,.2,.05]],.05),.03);d=U(d,eli(x-s*.13,y-.44,z-.115,.05,.13,.055)-.004*sin(y*60),.05);
    d=U(d,cap(x,y,z,[s*.017,.515,.225],[s*.008,.625,.215],.022,.015),.008)}
  /* cuello del manto, cruzado */
  d=U(d,toro(x,(y-.835)+z*.35,z,.085,.022),.02);d=R(d,cap(x,y,z,[-.07,.8,.1],[.05,.62,.185],.007),.01);
  d=U(d,jCab(x,y,z),.014);return d+cincel(x,y,z,.0035)}
/* babero: capa que sigue el cuerpo por delante */
function babero(x,y,z){const r=hypot(x,z*1.12),t=clamp((.86-y)/.26),R0=mix(.1,.262,pow(t,.55)),a=atan2(x,z);let d=abs(r-R0-.006*sin(a*11)*t)-.009;d=max(d*.8,y-.865,(.65+.07*pow(abs(a)/1.25,2))-y,abs(a)-1.28);return U(d,toro(x,(y-.862)+z*.25,z,.1,.02),.012)}
/* ---------- armadura (tōsei gusoku) ---------- el cero está en la tapa del arcón */
const lam=(v,p)=>{const f=((v/p)%1+1)%1;return f<.86?f/.86:(1-f)/.14};                                   // perfil de lamas solapadas
const cor=(u,v,p)=>0*u*v*p;                                     // los cordones se perdían al simplificar: quedan como franja de color
const TX=.0;
function aRojo(x,y,z){let d=9;const q=hypot(x/1.0,z/.66),a=atan2(x,z/.66);
  /* peto: elipse que se ensancha en el pecho, en lamas horizontales */
  {const t=clamp((y-.42)/.52),Rr=mix(.25,.3,sst(0,.75,t))-.03*sst(.8,1,t);let s=(q-Rr)*.72-.017*lam(-y,.066)-cor(a*Rr,-y,.066)*.7;s=max(s,.42-y,y-(.9+.05*cos(a*2)));s=R(s,eli(abs(x)-.29,y-.9,z,.1,.13,.13),.02);d=min(d,max(s,-((q-Rr+.035)*.72)))}
  for(const s of[-1,1])d=U(d,tubo(x-s*.155,y,z,[[0,.86,.155,.028],[0,.99,.05,.028],[0,.99,-.06,.028],[0,.88,-.16,.028]]),.02);   // tirantes
  /* faldar: siete paneles sueltos de cinco lamas */
  {const [px,pz,i]=rueda(x,z/.72,7),t=clamp((.42-y)/.42),Rr=mix(.27,.43,pow(t,.85)),w=mix(.105,.155,t);let s=abs(pz-Rr+px*px*.9+.012*sin(i*2.3))-.011;s=s*.72-.017*lam(-y,.08)-cor(px,-y,.08)*.7;s=max(s*.85,abs(px)-w,.015-y,y-.435);d=min(d,s)}
  /* hombreras grandes, algo abiertas */
  for(const s of[-1,1]){const [u,v]=gira((x*s)-.375,y-.93,.26),w=.15;let k=abs(u+z*z*1.3-.01)-.01;k=k*.8-.016*lam(-v,.062)-cor(z,-v,.062)*.7;k=max(k*.85,abs(z)-w,v-.02,-.38-v);d=min(d,k)}
  /* cubrenuca: cuatro lamas que se abren, abierto por delante */
  {const yy=y-1.235,r=hypot(x,z*.95),t=clamp((.04-yy)/.24),Rr=mix(.2,.335,pow(t,.8));let k=abs(r-Rr)-.009;k=k*.75-.015*lam(-yy,.058)-cor(a*.28,-yy,.058)*.6;k=max(k*.8,yy-.03,-.2-yy,abs(atan2(x,z))<.98?.02+(.98-abs(atan2(x,z)))*.2:-1);d=min(d,k)}
  /* gola bajo la máscara */
  {const t=clamp((1.1-y)/.16),Rr=mix(.1,.17,t);let k=abs(hypot(x,z-.0)-Rr)-.009;k=k*.75-.008*lam(-y,.045);k=max(k*.8,y-1.1,.94-y,-z-.02);d=min(d,k)}
  return d}
function aNegro(x,y,z){const yy=y-1.27,a=atan2(x,z);
  /* casco de crestas (suji-bachi) con visera */
  let d=eli(x,yy,z*.95,.205,.2,.215)-.0075*pow(abs(cos(a*8)),10)*clamp((.19-yy)*9);d=max(d,-yy-.005);d=max(d,-(eli(x,yy,z*.95,.185,.18,.195)));
  {const w=eli(x,yy+.0,z-.12,.215,.045,.2);let v=max(abs(w)-.007,yy+.0-(-.0)-.012,.13-z);v=max(v,-(yy+.04));d=U(d,v*.8,.012)}
  /* máscara (menpō): pómulos, nariz ganchuda, boca entreabierta y barbilla */
  let m=eli(x,y-1.15,z-.05,.112,.125,.115);m=U(m,tubo(x,y,z,[[0,1.225,.15,.013],[0,1.172,.17,.017]],.01),.028);for(const s of[-1,1]){m=U(m,eli(x-s*.062,y-1.165,z-.128,.034,.024,.026),.03);m=U(m,cap(x,y,z,[s*.012,1.138,.17],[s*.082,1.118,.128],.012,.005),.01);
    m=R(m,cap(x,y,z,[s*.034,1.206,.17],[s*.085,1.208,.13],.012),.01)}
  m=U(m,eli(x,y-1.058,z-.135,.03,.024,.03),.03);m=R(m,eli(x,y-1.106,z-.165,.046,.012,.05),.006);m=max(m,y-1.235);m=max(m,-eli(x,y-1.155,z-.03,.09,.13,.105));
  d=min(d,m);
  /* cuello y torso interior: que no se vea el hueco */
  return min(d,cap(x,y,z,[0,.5,-.01],[0,1.05,-.01],.16,.075))}
function aOro(x,y,z){let d=9;const e=(yy,A,B,r)=>{const k=hypot(x/A,z/B);return hypot((k-1)*min(A,B),y-yy)-r};
  d=min(d,e(.425,.262,.175,.011),e(.64,.292,.197,.008));
  /* media luna y astas del casco (kuwagata) */
  {const X=abs(x);let k=9;const P=[[.02,1.33,.205],[.075,1.36,.225],[.135,1.45,.222],[.165,1.57,.205],[.155,1.66,.19]];for(let i=1;i<P.length;i++){const w0=[.03,.042,.044,.034,.008][i-1],w1=[.03,.042,.044,.034,.008][i],A=P[i-1],B=P[i],dx=B[0]-A[0],dy=B[1]-A[1],t=clamp(((X-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy)),pz=mix(A[2],B[2],t),l=hypot(X-A[0]-dx*t,y-A[1]-dy*t)-mix(w0,w1,t);k=min(k,max(l,abs(z-pz)-.007))}d=min(d,k)}
  {const l=hypot(x,y-1.375);let k=max(l-.052,abs(z-.226)-.012);k=U(k,max(l-.036,abs(z-.236)-.008)-.004*cos(atan2(x,y-1.375)*12),.006);d=min(d,k)}
  /* remate del casco, vueltas laterales (fukigaeshi) y borde de la visera */
  d=min(d,torno(x,y-1.462,z,[[.05,0],[.045,.012],[.028,.018],[.03,.032],[.012,.04]])-.004);
  for(const s of[-1,1]){const [u,v]=gira(x*s-.225,z-.1,-.5);let k=max(hypot(v*.9,(y-1.245)*1.05)-.075,abs(u-v*v*4)-.009);k=R(k,abs(hypot(v*.9,(y-1.245)*1.05)-.052)-.004+max(0,.004-u)*2,.003);d=min(d,k);
    d=min(d,cap(x,y,z,[s*.36,.94,-.14],[s*.36,.94,.14],.013))}
  return d}
/* ---------- campana de bronce (bonshō): alto 2, de -1 a 1; boca 1.15 ---------- */
function campana(x,y,z){const P=[[1.13,-1],[1.15,-.93],[1.09,-.84],[1.03,-.6],[.985,-.3],[.94,.1],[.88,.5],[.8,.8],[.66,.95],[.4,1.03],[.02,1.06]];let d=torno(x,y,z,P);d=R(d,torno(x,y,z,[[1.0,-1.2],[1.0,-.84],[.93,-.6],[.88,-.3],[.84,.1],[.78,.5],[.68,.8],[.02,.9]]),.02);
  const r=hypot(x,z),Rr=y<-.3?mix(1.09,.985,clamp((y+.84)/.54)):mix(.985,.8,clamp((y+.3)/1.1)),so=r-Rr,a=atan2(x,z);
  for(const [h,w] of[[-.72,.03],[-.64,.014],[-.3,.018],[-.22,.018],[.3,.02],[.82,.025]])d=U(d,hypot(so,y-h)-w,.012);
  /* cuatro franjas verticales dobles y, entre ellas, los botones (chichi) */
  const p=PI/2,b=a-Math.round(a/p)*p;if(y>-.6&&y<.8)for(const s of[-.045,.045])d=U(d,max(hypot(so,(b-s)*Rr)-.014,abs(y-.1)-.7),.01);
  if(y>.3&&y<.84){const c=a-PI/4-Math.round((a-PI/4)/p)*p,u=c*Rr,q=.23,i=clamp(Math.round(u/q+.5)-.5,-1.5,1.5),j=clamp(Math.round((y-.41)/.13),0,2);d=U(d,hypot(u-i*q,(y-.41-j*.13),(so-.02)*.75)-.04,.012);d=U(d,hypot(u-i*q,(y-.41-j*.13),so-.075)-.022,.01)}
  /* flor de loto donde golpea el tronco, delante y detrás */
  {const Z=abs(z)-1.0,q=hypot(x,y+.47);if(q<.3){const g=atan2(x,y+.47);d=U(d,max(q-.17-.035*abs(cos(g*4)),abs(Z+.0)-.045),.015);d=U(d,hypot(x,y+.47,Z*1.4)-.075,.015)}}
  /* asa: dos dragones que se dan la espalda (ryūzu) */
  for(const s of[-1,1]){d=U(d,tubo(x,y,z,[[0,1.46,0,.075],[s*.17,1.42,0,.08],[s*.31,1.25,0,.085],[s*.33,1.08,0,.1]],.05),.03);d=U(d,eli(x-s*.38,y-1.08,z,.14,.075,.09),.05);d=U(d,cap(x,y,z,[s*.28,1.2,.05],[s*.18,1.32,.09],.022,.008),.015);d=U(d,cap(x,y,z,[s*.28,1.2,-.05],[s*.18,1.32,-.09],.022,.008),.015)}
  d=U(d,torno(x,y,z,[[.06,1.45],[.12,1.55],[.09,1.64],[.01,1.74]]),.03);return d+.004*ruido(x*7,y*7,z*7)}
/* ---------- giboshi: remate de barandal, base en y=0, alto .46 ---------- */
const giboshi=(x,y,z)=>{let d=torno(x,y,z,[[.17,-.06],[.172,.06],[.155,.075],[.155,.1],[.17,.112],[.168,.13],[.105,.15],[.09,.18],[.115,.2],[.15,.25],[.155,.3],[.125,.36],[.065,.41],[.02,.455],[.006,.48]])-.004;return U(d,loto(x,y,z,8,.1,.165,.05,.02,.05,.5),.01)};
/* ---------- onigawara: teja de remate con rostro de ogro; mira a +z, base en y=0, ~.6 de ancho ---------- */
function oni(x,y,z){const X=abs(x);let d=max(hypot(x*.95,y-.2)-.27,abs(z)-.055)-.012;d=max(d,-y);
  d=U(d,hypot(hypot(X-.27,y-.08)-.06,z)-.04,.03);d=U(d,esf(X-.27,y-.08,z,.03),.02);d=U(d,tubo(X,y,z,[[.1,.38,.02,.045],[.17,.5,.02,.035],[.155,.61,.03,.012]],.02),.03);   // volutas y cuernos
  d=U(d,eli(x,y-.2,z-.05,.17,.17,.075),.03);d=U(d,eli(X-.075,y-.285,z-.115,.07,.026,.035),.02);d=R(d,esf(X-.07,y-.24,z-.135,.03),.012);d=U(d,esf(X-.07,y-.24,z-.115,.022),.004);
  d=U(d,eli(x,y-.2,z-.14,.045,.035,.04),.02);d=U(d,eli(X-.095,y-.17,z-.1,.04,.035,.035),.03);d=R(d,eli(x,y-.095,z-.13,.105,.035,.05),.012);for(const s of[-1,1])d=U(d,cap(x,y,z,[s*.06,.07,.12],[s*.065,.13,.135],.014,.005),.004);
  return d+.003*ruido(x*22,y*22,z*22)}
/* ---------- shachihoko: mira a +x, cola hacia arriba, alto ~2.9 ---------- */
const sp=t=>[-.1+t*.5-t*t*1.5,.3+t*2.4-t*t*.2],SB=[];for(let i=0;i<=9;i++){const t=i/9,p=sp(t);SB.push([p[0],p[1],0,.52*(1-t*.78)+.05])}
function shachi(x,y,z){let d=tubo(x,y,z*1.1,SB,.12)*.92;const t=clamp((y-.3)/2.2),v=y*5.2-x*1.3;const a=atan2(z,x+.1+t*1.1);d-=.07*(1-t*.6)*pow(abs(sin(v*PI+floorM(a*4)*1.57)),.7)*sst(.75,1.05,y+(x<0?.4:-.1));
  /* aletas del lomo y de la cola */
  for(let i=2;i<9;i++){const p=SB[i];d=U(d,max(cap(x,y,z,[p[0]-p[3]*.8,p[1],0],[p[0]-p[3]-.42*(1-i*.06),p[1]+.28,0],.12*(1-i*.06),.02),abs(z)-.045),.04)}
  const e=SB[9];for(const [dx,dy,w] of[[-.75,.75,.15],[-.95,.2,.15],[-.25,.95,.13],[.15,.7,.1]])d=U(d,max(cap(x,y,z,[e[0],e[1],0],[e[0]+dx,e[1]+dy,0],w,.03),abs(z)-.06-.02*sin((dx*y-dy*x)*26)),.06);
  /* cabeza de tigre: hocico, fauces, cejas, colmillos y aletas pectorales */
  d=U(d,eli(x-.42,y-.42,z,.72,.5,.5),.15);d=U(d,eli(x-1.0,y-.62,z,.42,.2,.36),.08);d=U(d,eli(x-.95,y-.04,z,.4,.12,.32),.06);d=R(d,eli(x-1.12,y-.3,z,.5,.16,.33),.05);
  const Z=abs(z);d=U(d,eli(x-.86,y-.83,Z-.27,.24,.09,.12),.05);d=U(d,esf(x-1.33,y-.68,Z-.13,.09),.05);d=U(d,cap(x,y,Z,[1.22,.5,.2],[1.27,.24,.2],.055,.015),.01);d=U(d,cap(x,y,Z,[1.15,.08,.2],[1.2,.3,.21],.045,.012),.01);d=U(d,esf(x-.92,y-.68,Z-.31,.085),.01);
  for(const q of[0,1,2])d=U(d,cap(x,y,Z,[.1,.55-q*.2,.42],[-.35-q*.05,.72-q*.32,.78],.09,.02),.05);return d}
const floorM=v=>Math.floor(v);
/* ---------- cabeza del dragón: mira a +z, centro del cráneo en el origen ---------- */
const ASTA=[[.42,.72,-.1,.2],[.62,1.35,-.75,.17],[.72,1.75,-1.7,.12],[.95,2.25,-2.55,.03]],ASTB=[[.65,1.45,-.95,.13],[.95,1.95,-1.0,.09],[1.05,2.5,-1.35,.02]],ASTC=[[.72,1.72,-1.65,.1],[.6,2.2,-2.0,.02]];
const dAsta=(X,y,z)=>{let d=tubo(X,y,z,ASTA,.12);d=U(d,min(tubo(X,y,z,ASTB,.06),tubo(X,y,z,ASTC,.04)),.08);return d-.012*sin((y*.8-z)*16)};
const dCeja=(X,y,z)=>{let d=tubo(X,y,z,[[.2,.52,1.55,.1],[.5,.72,1.05,.17],[.86,.78,.45,.13],[1.25,1.0,-.2,.03]],.1);d=U(d,tubo(X,y,z,[[.6,.7,.8,.1],[1.1,.92,.35,.06],[1.5,1.25,.0,.01]],.05),.06);return d};
const dDien=(X,y,z)=>{let d=9;for(const [zz,l,w] of[[2.72,.5,.085],[2.35,.26,.06],[2.0,.3,.065],[1.65,.22,.055]])d=min(d,cap(X,y,z,[.44+(2.72-zz)*.12,-.32,zz],[.43+(2.72-zz)*.12,-.32-l,zz+.05],w,.012));for(const [zz,l] of[[2.5,.36],[2.15,.24],[1.8,.24]])d=min(d,cap(X,y,z,[.38+(2.5-zz)*.12,-.86+(2.5-zz)*.1,zz],[.4+(2.5-zz)*.12,-.86+l+(2.5-zz)*.1,zz+.05],.065,.012));return d};
function dPiel(X,y,z){let d=eli(X,y,z-.1,1.02,.92,1.2);d=U(d,eli(X,y-.02,z-1.7,.68,.42,1.35),.35);d=U(d,eli(X,y+.08,z-2.75,.6,.33,.42),.18);                    // cráneo, hocico, morro
  d=U(d,eli(X-.62,y+.02,z-.75,.42,.36,.6),.2);d=U(d,tubo(X,y,z,[[0,.42,1.2,.13],[0,.36,2.2,.12],[0,.3,2.75,.14]],.1),.15);                                             // pómulos y caballete
  for(let i=0;i<5;i++)d=U(d,toro(0+hypot(X,(y-.1)*1.25),z-1.35-i*.27,0,.5-.02*i,.035),.06);                                                                              // arrugas del hocico
  d=U(d,eli(X-.27,y-.2,z-2.98,.19,.14,.2),.1);d=R(d,eli(X-.36,y-.16,z-3.12,.05,.055,.1),.03);                                                                                      // ollares
  d=R(d,esf(X-.7,y-.36,z-1.12,.27),.1);                                                                                                                                      // cuenca del ojo
  /* mandíbula entreabierta con barbilla */
  let m=tubo(X*.8,y,z,[[.45,-.55,.2,.3],[.4,-.82,1.2,.24],[.12,-1.05,2.35,.25]],.25);m=U(m,eli(X,y+1.02,z-1.7,.42,.17,1.0),.15);m=U(m,cap(X,y,z,[0,-1.2,2.5],[0,-1.5,2.35],.13,.03),.1);d=U(d,m,.12);
  d=R(d,eli(X,y+.56,z-1.95,.42,.15,1.15),.06);
  /* escamas en la nuca y los lados */
  const e=sst(1.0,-.2,z)*sst(-.75,-.2,y);d-=e*.045*abs(sin(z*5.5+X*1.5))*abs(sin(atan2(X,y)*7+Math.floor((z*5.5+X*1.5)/PI)*1.57));return d*.9}
const DR=(x,y,z)=>{const X=abs(x);return[dPiel(X,y,z),dAsta(X,y,z),dCeja(X,y,z),dDien(X,y,z)]};
const lin=h=>[16,8,0].map(s=>{const c=(h>>s&255)/255;return c<=.04045?c/12.92:pow((c+.055)/1.055,2.4)});
const cJ=lin(0xdcb04a),cV=lin(0xb98a2e),cO=lin(0xffd774),cI=lin(0xf3eee0),cN=lin(0x2a1712),cRj=lin(0x8a2f22);
export const PIEZAS={
 farol:{f:farol,caja:[[-.68,-.02,-.68],[.68,3.22,.68]],celda:.017,caras:1700,ao:.13},
 jizo:{f:jizo,caja:[[-.36,-.03,-.36],[.36,1.2,.36]],celda:.0095,caras:2100,ao:.07},
 babero:{f:babero,caja:[[-.3,.55,-.3],[.3,.92,.32]],celda:.009,caras:260,ao:.04},
 armaRojo:{f:aRojo,caja:[[-.62,0,-.45],[.62,1.32,.45]],celda:.0085,caras:5600,ao:.07,color:(x,y,z)=>{const yy=y-1.235,X=abs(x);let f;if(y>1.02&&hypot(x,z*.95)>.185)f=lam(-yy,.058);else if(X>.33&&y>.52)f=lam(-gira(X-.375,y-.93,.26)[1],.062);else if(y>.94&&X<.18&&z>0)f=lam(-y,.045);else if(y<.42)f=lam(-y,.08);else f=lam(-y,.066);const k=.5+.75*sst(.25,.85,f);return[k,k,k]}},
 armaNegro:{f:aNegro,caja:[[-.26,.3,-.26],[.26,1.5,.34]],celda:.0055,caras:2600,ao:.05},
 armaOro:{f:aOro,caja:[[-.42,.4,-.24],[.42,1.7,.28]],celda:.006,caras:1300,ao:.03},
 campana:{f:campana,caja:[[-1.2,-1.06,-1.2],[1.2,1.8,1.2]],celda:.02,caras:4800,ao:.12},
 giboshi:{f:giboshi,caja:[[-.2,-.07,-.2],[.2,.5,.2]],celda:.011,caras:260,ao:.05},
 oni:{f:oni,caja:[[-.36,-.02,-.12],[.36,.66,.22]],celda:.013,caras:420,ao:.06},
 shachi:{f:shachi,caja:[[-2.3,-.2,-.95],[1.6,3.7,.95]],celda:.04,caras:1800,ao:.3,color:(x,y,z)=>{const Z=abs(z);return esf(x-.92,y-.68,Z-.31,.085)<.02&&x>.9?cN:eli(x-1.12,y-.3,z,.5,.16,.33)<.03&&min(cap(x,y,Z,[1.22,.5,.2],[1.27,.24,.2],.055,.015),cap(x,y,Z,[1.15,.08,.2],[1.2,.3,.21],.045,.012))>.02?cRj:cO.map(v=>v*.92)}},
 dragon:{f:(x,y,z)=>{const [a,b,c,d]=DR(x,y,z);return min(U(U(a,b,.08),c,.05),d)},caja:[[-1.75,-1.7,-2.75],[1.75,2.7,3.4]],celda:.045,caras:5200,ao:.35,color:(x,y,z)=>{const [a,b,c,d]=DR(x,y,z),m=min(a,b,c,d);if(m===d)return cI;if(m===b)return cO;if(m===c)return cO;const X=abs(x);if(eli(X-.36,y-.16,z-3.12,.05,.055,.1)<.012)return cN;if(eli(X,y+.56,z-1.95,.42,.15,1.15)<.03)return cRj;const s=clamp(.5+.6*ruido(x*3,y*3,z*3)+(y<-.6?-.4:.2));return cJ.map((v,i)=>mix(cV[i],v,s))}}
};
