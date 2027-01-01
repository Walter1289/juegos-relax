/* ryu.mjs — dragón japonés (ryū) tallado en piedra: cuerpo de serpiente con escamas de carpa encimadas, vientre de placas, cresta de llamas,
   tres garras por pata, cuernos de ciervo, bigotes y melena. El cuerpo sigue cualquier curva; la cabeza es una sola pieza que se orienta. */
import {hypot,sin,cos,abs,min,max,PI,atan2,floor,pow,clamp,mix,sst,U,R,I,esf,eli,caja,cap,tubo,ruido,cincel} from './sdf.mjs';
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uni=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},lar=a=>hypot(...a);
const catm=(P,n)=>{const O=[],q=i=>P[clamp(i,0,P.length-1)];for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);O.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}O.push(P[P.length-1]);return O};
/* escama: teja redondeada que monta sobre la siguiente. u a lo largo (1 = una fila), v alrededor (1 = una escama). 0 hundido … 1 borde alto */
const escama=(u,v)=>{for(let r=floor(u)-1;r<=floor(u)+1;r++){const a=u-r,o=(r&1)*.5,b=v-o-Math.round(v-o);if(a<-.35||a>1.5)continue;const e=hypot(a/1.5,b/.66);if(e<1)return(.30+.70*clamp(a/1.4))*(1-pow(e,9))+.13*(1-sst(0,.10,abs(b)))*(1-e)}return 0};
/* cuerpo por una curva de la cola al cuello. P: [x,y,z,r]; lomo(p) → hacia dónde va la cresta */
export function cuerpo(P,lomo,o={}){const C=catm(P,o.n||7),n=C.length,S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+lar(sub(C[i],C[i-1])));
  const T=C.map((c,i)=>uni(sub(C[min(n-1,i+1)],C[max(0,i-1)]))),D=C.map((c,i)=>{const d=lomo(c,i/(n-1)),k=dot(d,T[i]);return uni([0,1,2].map(j=>d[j]-T[i][j]*k))}),L=T.map((t,i)=>cruz(t,D[i])),tot=S[n-1],paso=o.paso||.36,ne=o.ne||13,am=o.am||.10;
  const f=(x,y,z)=>{let bd=1e9,bi=0,bt=0;for(let i=0;i<n-1;i++){const a=C[i],dx=C[i+1][0]-a[0],dy=C[i+1][1]-a[1],dz=C[i+1][2]-a[2],t=clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz)),d=hypot(x-a[0]-dx*t,y-a[1]-dy*t,z-a[2]-dz*t)-mix(a[3],C[i+1][3],t);if(d<bd){bd=d;bi=i;bt=t}}
    if(bd>.9)return bd-.3;
    const a=C[bi],b=C[bi+1],q=[0,1,2].map(j=>mix(a[j],b[j],bt)),r=mix(a[3],b[3],bt),d0=uni([0,1,2].map(j=>mix(D[bi][j],D[bi+1][j],bt))),l0=uni([0,1,2].map(j=>mix(L[bi][j],L[bi+1][j],bt))),p=[x-q[0],y-q[1],z-q[2]],h=dot(p,d0),w=dot(p,l0),s=mix(S[bi],S[bi+1],bt),an=atan2(w,h),A=abs(an),k=r/(o.r0||.55);
    let d=bd;const vi=sst(2.02,2.16,A);
    /* placas del vientre: anchas, con escalón; flancos: escamas */
    const pv=(s/(paso*1.05))%1,pl=.35+.65*pv-.6*sst(.90,1,pv),e=escama(-s/paso,an/(2*PI)*ne);
    d-=am*k*mix(e,pl*.9,vi);d+=.035*k*(1-sst(.0,.10,abs(A-2.09)));
    /* cresta: lámina continua que se abre en llamas inclinadas hacia la cola */
    const cs=(s/(.62*max(.5,k)))%1,alt=r*(o.cre||1)*(.16+.62*pow(1-cs,1.5)*(1-sst(.0,.12,.12-cs)*.0)),fin=sst(0,.06*tot,s)*sst(0,.04*tot,tot-s+.02*tot);
    const cr=max(abs(w)-max(.018,.11*k*(1-clamp((h-r)/(alt+.01))*.75)),h-r*.95-alt*fin,-h)*.62;d=U(d,cr,.06);return d*.82};
  f.en=t=>{const i=Math.round(t*(n-1));return{p:C[i].slice(0,3),r:C[i][3],t:T[i],d:D[i],l:L[i]}};f.C=C;return f}
/* ---------- cabeza: mira a +z, nuca en el origen, unos 2 de largo ---------- */
const CU=(P,n=3)=>catm(P,n);
const B1=CU([[.20,.46,.10,.105],[.27,.80,-.16,.095],[.36,1.12,-.55,.085],[.40,1.30,-1.02,.065],[.56,1.58,-1.40,.038]]),B2=CU([[.30,.92,-.28,.07],[.50,1.20,-.20,.055],[.56,1.46,-.33,.036]]),B3=CU([[.385,1.22,-.80,.06],[.58,1.42,-.84,.045],[.67,1.66,-1.02,.034]]);
const MEL=[];for(let i=0;i<6;i++){const a=i/5,y=.44-a*1.04,q=.48-.08*abs(a-.4),s=i%2;MEL.push(CU([[q*.70,y,.05,.17],[q+.16,y+.03-a*.12,-.34,.165],[q+.30+.10*s,y-.06-a*.20,-.78,.135],[q+.34+.16*s,y+.02-a*.24,-1.14,.10],[q+.30+.24*s,y+.16-a*.20,-1.44,.070],[q+.34+.30*s,y+.38-a*.16,-1.62-.1*s,.030]]))}
const LOMOM=CU([[0,.50,-.05,.15],[0,.62,-.50,.14],[0,.62,-1.0,.11],[0,.84,-1.45,.035]]),BIG=CU([[.23,.02,1.24,.07],[.44,.03,1.31,.068],[.68,-.04,1.20,.064],[.86,-.24,.96,.060],[.91,-.52,.72,.055],[.84,-.80,.60,.049],[.90,-1.02,.66,.042],[1.06,-1.06,.82,.034]]);
export const cabeza=(x,y,z)=>testa(x,y,z,0),rugiente=(x,y,z)=>testa(x,y,z,.27);
/* ab: cuánto baja la mandíbula (radianes, desde la bisagra) */
function testa(x,y,z,ab){const X=abs(x),yj=ab?(y+.2)*cos(ab)+z*sin(ab)-.2:y,zj=ab?-(y+.2)*sin(ab)+z*cos(ab):z;if(hypot(x,y-.2,z+.1)>2.9)return hypot(x,y-.2,z+.1)-2.4;
  let d=eli(x,y,z,.52,.47,.62);                                                                       // cráneo
  d=U(d,caja(x*(1+.16*z),y+.02-.05*z,z-.78,.30,.17,.58,.15),.16);                                       // hocico cuadrado
  d=U(d,eli(x,y-.20,z-1.24,.27,.15,.20),.10);d=U(d,tubo(x,y,z,[[0,.40,.35,.12],[0,.27,.75,.09],[0,.28,1.08,.10]]),.09);   // morro alto y caballete
  for(let i=0;i<4;i++)d=U(d,tubo(X,y,z,[[.0,.33-.01*i,1.00-i*.15,.030],[.15,.25,.97-i*.15,.030],[.26,.12,1.0-i*.15,.022]]),.04);   // arrugas
  d=U(d,hypot(hypot(X-.165,y-.20)-.085,z-1.34)-.05,.05);d=R(d,esf(X-.165,y-.20,z-1.42,.062),.03);       // aletas de la nariz en voluta
  d=U(d,tubo(X,y,z,[[.44,-.20,.10,.05],[.37,-.13,.50,.065],[.34,-.17,.90,.07],[.22,-.10,1.26,.075],[0,-.07,1.37,.07]]),.05);    // labio
  d=U(d,eli(X-.40,y-.02,z-.30,.20,.20,.34),.10);                                                      // pómulo
  d=R(d,esf(X-.335,y-.215,z-.50,.16),.06);                                                            // cuenca
  let m=tubo(X,yj,zj,[[.36,-.24,-.02,.19],[.31,-.47,.34,.115],[.20,-.60,.74,.085],[.07,-.60,.98,.095]],.10);m=U(m,eli(x,yj+.60,zj-.56,.22,.07,.44),.07);m=U(m,tubo(X,yj,zj,[[.33,-.40,.40,.03],[.22,-.50,.78,.03],[0,-.49,1.06,.035]]),.03);d=U(d,m,.06);      // mandíbula
  d=U(d,tubo(x,yj,zj,[[0,-.48,.10,.13],[0,-.47,.52,.10],[.01,-.38,.84,.075],[.02,-.27,1.00,.04]]),.05);  // lengua
  d=U(d,esf(X-.345,y-.215,z-.54,.125),.012);d=R(d,esf(X-.385,y-.215,z-.672,.040),.012);                   // ojo y pupila
  d=U(d,tubo(X,y,z,[[.21,.14,.69,.032],[.35,.075,.68,.036],[.49,.13,.49,.032]]),.03);                      // párpado
  let c=tubo(X,y,z,[[.12,.34,.74,.06],[.26,.42,.63,.10],[.44,.46,.42,.095],[.60,.62,.16,.06],[.70,.86,-.06,.012]],.04);c=U(c,tubo(X,y,z,[[.34,.40,.52,.07],[.58,.42,.34,.06],[.80,.58,.16,.012]]),.05);c=U(c,tubo(X,y,z,[[.22,.44,.60,.06],[.34,.62,.40,.05],[.40,.84,.26,.012]]),.05);d=U(d,c,.04);   // cejas de llama
  d=U(d,max(tubo(X,y,z,[[.46,.26,-.02,.10],[.78,.34,-.20,.13],[1.10,.52,-.46,.015]]),-tubo(X,y,z,[[.52,.28,.10,.05],[.80,.36,-.07,.07],[1.06,.52,-.34,.01]])),.05);      // orejas
  for(const [q,k] of[[B1,.06],[B2,.05],[B3,.05]])d=U(d,tubo(X,y,z,q,.04),k);d+=.0;                       // astas
  for(const q of MEL){const h=tubo(X,y,z,q,.05);if(h<.3)d=U(d,h+.022*sin((y*.9+X*.6+z*.25)*26),.02)}
  {const h=tubo(x,y,z,LOMOM,.05);d=U(d,h,.04)}
  for(const [a,b,e] of[[0,.46,.94],[.12,.38,.84],[.21,.30,.66],[.28,.24,.44]]){const h=tubo(X,yj,zj,[[a*.9,-.62,e,.075],[a*1.1,-.76,e-.05,.085],[a*1.15,-.76-b*.55,e-.20,.06],[a*1.0,-.76-b,e-.22,.022]],.03);d=U(d,h,.02)}   // barba
  for(const [a,e,l,w] of[[.215,1.20,.30,.052],[.285,.98,.13,.040],[.305,.80,.14,.040],[.325,.62,.13,.038]])d=U(d,cap(X,y,z,[a,-.16,e],[a*.96,-.18-l,e+.02],w,.014),.01);       // dientes
  for(const [a,e,l,w] of[[.165,1.06,.24,.044],[.25,.84,.11,.034],[.28,.66,.11,.034]])d=U(d,cap(X,yj,zj,[a*.86,-.54,e-.06],[a*.88,-.54+l,e-.03],w,.014),.01);
  d=U(d,tubo(X,y,z,BIG,.03),.04);   // bigotes
  return d*.9}
/* marco: coloca f en p, mirando a dir, con escala e */
export const puesto=(f,p,dir,e=1,ar=[0,1,0])=>{const w=uni(dir),u=uni(cruz(ar,w)),v=cruz(w,u);return(x,y,z)=>{const q=[(x-p[0])/e,(y-p[1])/e,(z-p[2])/e];return f(dot(q,u),dot(q,v),dot(q,w))*e}};
/* pata: hombro, codo, muñeca; garras hacia dir con tres dedos y espolón. n = normal de la superficie donde apoya */
export function pata(h,c,m,dir,n,e=1,cierra=0){const w=uni(dir),v=uni(n),u=cruz(v,w),T=[];
  for(const a of[-.62,0,.62]){const q=(s,l,y)=>[0,1,2].map(j=>m[j]+(w[j]*cos(a)+u[j]*sin(a))*l*e+v[j]*y*e);T.push([[...q(0,.06,.02),.13*e],[...q(0,.30,.13),.105*e],[...q(0,.52,.02+.02*cierra),.085*e]],[[...q(0,.50,.06),.075*e],[...q(0,.68,.07),.055*e],[...q(0,.80-.08*cierra,-.10-.10*cierra),.012*e]])}
  const q=(l,y)=>[0,1,2].map(j=>m[j]+w[j]*l*e+v[j]*y*e);T.push([[...q(-.04,.05),.10*e],[...q(-.26,.08),.06*e],[...q(-.38,-.06),.012*e]]);
  const at=uni(sub(c,[0,1,2].map(j=>(h[j]+m[j])/2))),pe=[];for(const [k,l] of[[0,.75],[.22,.62],[-.20,.55]])pe.push([[...c,.13*e],[...[0,1,2].map(j=>c[j]+at[j]*.32*e+(h[j]-m[j])*(.10+k*.5)),.10*e],[...[0,1,2].map(j=>c[j]+at[j]*l*e+(h[j]-m[j])*(.26+k)),.014*e]]);
  const bx=[0,1,2].map(j=>(h[j]+c[j]+m[j])/3),rad=lar(sub(h,m))+1.1*e;
  return(x,y,z)=>{const g=hypot(x-bx[0],y-bx[1],z-bx[2])-rad;if(g>.5)return g;let d=tubo(x,y,z,[[...h,.34*e],[...c,.205*e]]);d=U(d,tubo(x,y,z,[[...c,.20*e],[...m,.135*e]]),.08*e);if(d<.3)d-=.028*e*escama((y*.8+x*.5)*4.2/e,atan2(x-c[0],z-c[2])*1.6);
    for(const t of T)d=U(d,tubo(x,y,z,t,.02),.03*e);for(const t of pe){const k=tubo(x,y,z,t,.03);d=U(d,k,.05*e)}return d*.85}}
/* nube de piedra: volutas */
export const nube=(x,y,z,c,r)=>{const a=atan2(y-c[1],x-c[0]),q=hypot(x-c[0],y-c[1]);let d=max(q-r,abs(z-c[2])-r*.34)+.0;d=hypot(max(q-r*.72,0),z-c[2])-r*.30;return d-.11*r*sin(q/r*11-a)*sst(r*1.05,r*.8,q)};
/* ---------- color: granito con liquen, musgo en lo que mira arriba, hueco oscuro ---------- */
const lin=h=>[16,8,0].map(s=>{const c=(h>>s&255)/255;return c<=.04045?c/12.92:pow((c+.055)/1.055,2.4)}),L3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const GR=lin(0xa9a7a0),CAL=lin(0xbdb3a0),FRI=lin(0x8b949a),LIQ=lin(0xcfcdb4),MUS=lin(0x6f9152),MU2=lin(0x8fa864),POZ=lin(0x77736b);
export const piedra=(f,o={})=>(x,y,z)=>{const e=.05,ny=(f(x,y+e,z)-f(x,y-e,z))/(2*e),w=ruido(x*.9,y*1.4,z*.9);let c=L3(GR,w>.0?CAL:FRI,min(.8,abs(w)*1.3));c=L3(c,LIQ,sst(.25,.5,ruido(x*3.1+7,y*3.1,z*3.1))*.55);c=L3(c,POZ,sst(.1,-.8,ny)*.5);
  const pie=sst(o.h0??1.2,0,y)*.35,mu=sst(.62,.95,ny*.9+.42*ruido(x*1.3,y*1.3+3,z*1.3)+pie+(o.musgo||0));c=L3(c,L3(MUS,MU2,clamp(.5+ruido(x*6,y*6,z*6))),mu*.92);if(o.tono){const t=o.tono(x,y,z);c=c.map(v=>v*t)}return c};
const roca=(x,y,z,c,r,k=1,s=0)=>{const px=(x-c[0])/r[0],py=(y-c[1])/r[1],pz=(z-c[2])/r[2],q=pow(pow(abs(px),3.2)+pow(abs(py),3.2)+pow(abs(pz),3.2),1/3.2),m=min(...r);return(q-1)*m*.8+.16*m*ruido(x*1.1/m+s,y*2.2/m,z*1.1/m)+.06*m*ruido(x*3/m,y*6/m+s,z*3/m)};
const perla=(x,y,z,c,r)=>{let d=esf(x-c[0],y-c[1],z-c[2],r);for(const a of[0,2.1,4.2])d=U(d,tubo(x,y,z,[[c[0]+cos(a)*r*.7,c[1]+r*.5,c[2]+sin(a)*r*.7,r*.28],[c[0]+cos(a+.4)*r*.8,c[1]+r*1.25,c[2]+sin(a+.4)*r*.8,r*.16],[c[0]+cos(a+1)*r*.4,c[1]+r*1.9,c[2]+sin(a+1)*r*.4,.01]]),.05);return d};
const une=(L,k=.05)=>(x,y,z)=>{let d=9e9;for(const g of L)d=U(d,g(x,y,z),k);return d+cincel(x,y,z,.010)};
/* ================= A · dragón que sube por un pilar ================= */
export function pilar(){const R0=.95,N=34,P=[],a0=2.3;for(let i=0;i<=N;i++){const t=i/N,a=a0-t*PI*2*1.62,rr=mix(.22,.56,pow(sin(min(1,t*1.9)*PI/2),.8))*(t>.8?mix(1,.84,(t-.8)/.2):1);P.push([sin(a)*(R0+rr*.72),.95+pow(t,1.02)*5.0,cos(a)*(R0+rr*.72),rr])}
  /* el cuello se despega y se asoma al río */
  const u=P[N],a=atan2(u[0],u[2]);P.push([sin(a+.10)*2.05-.15,6.55,cos(a+.10)*1.75+.25,.47],[.10,7.15,1.55,.45],[.10,7.25,2.15,.42]);
  const c=cuerpo(P,(p,t)=>t>.9?[p[0]*.4*(1-t)*10,1,-.3]:[p[0],.35,p[2]],{n:3});const H=puesto(cabeza,[.10,7.22,2.35],[.12,-.16,1],1.18);
  const pil=(x,y,z)=>{let d=max(hypot(x,z)-R0+.04*abs(sin(atan2(x,z)*6)),abs(y-3.5)-3.5);d=U(d,caja(x,y-.18,z,1.9,.24,1.9,.06));d=U(d,caja(x,y-.56,z,1.5,.20,1.5,.06));d=U(d,max(hypot(x,z)-1.22,abs(y-.86)-.12)-.03,.04);d=U(d,caja(x,y-7.0,z,1.06,.16,1.06,.06),.03);return d-.02*ruido(x*3,y*3,z*3)};
  const e1=c.en(.72),e2=c.en(.34),pt=(e,sd,up)=>{const ou=uni([e.p[0],0,e.p[2]]),tg=e.t,h=[0,1,2].map(j=>e.p[j]+e.d[j]*.0+e.l[j]*sd*e.r*.7),an=atan2(e.p[0],e.p[2])-sd*.0,m=[0,1,2].map(j=>h[j]+e.l[j]*sd*1.05+tg[j]*.35);const q=atan2(m[0],m[2]),k=R0+.12;m[0]=sin(q)*k;m[2]=cos(q)*k;const co=[0,1,2].map(j=>h[j]+e.l[j]*sd*.55-tg[j]*.30+ou[j]*.42);return pata(h,co,m,[0,1,2].map(j=>tg[j]*.5+e.l[j]*sd*.8),uni([m[0],0,m[2]]),1)};
  const f=une([pil,c,H,pt(e1,1),pt(e1,-1),pt(e2,1),pt(e2,-1)],.05);return{f,caja:[[-2.9,0,-2.9],[2.9,9.5,5.2]],h0:1.6}}
/* ================= B · guardián enroscado en su roca, garra sobre la perla ================= */
export function guardian(){const P=[];const N=30;for(let i=0;i<=N;i++){const t=i/N,a=3.6+t*PI*2*1.55,ra=mix(2.75,1.05,pow(t,1.15)),rr=mix(.16,.68,pow(sin(min(1,t*1.7)*PI/2),.9));P.push([sin(a)*ra*1.08,.95+t*t*1.75+rr*.55,cos(a)*ra,rr])}
  const u=P[N];P.push([u[0]*.55,3.9,u[2]*.4-.5,.64],[-.1,4.75,-.55,.58],[0,5.35,.05,.53],[0,5.55,.70,.49]);
  const c=cuerpo(P,(p,t)=>t>.86?[0,.5,-1]:[p[0]*.25,1,p[2]*.25],{n:3,am:.11}),H=puesto(cabeza,[0,5.62,.95],[.10,-.10,1],1.38);
  const ro=(x,y,z)=>roca(x,y,z,[0,.25,0],[3.5,1.05,3.2],1,2),pe=(x,y,z)=>perla(x,y,z,[1.35,2.35,2.45],.50),ped=(x,y,z)=>roca(x,y,z,[1.35,1.15,2.35],[.85,.85,.75],1,5);
  const p1=pata([.45,3.9,-.1],[1.35,3.5,.75],[1.35,2.98,2.0],[0,-.2,1],[0,1,0],1.15,1),p2=pata([-.50,3.8,-.1],[-1.55,3.3,.9],[-1.45,2.05,1.95],[-.2,-.1,1],[0,1,0],1.15);
  const f=une([ro,ped,c,H,pe,p1,p2,(x,y,z)=>roca(x,y,z,[-1.5,1.05,2.0],[.9,.9,.7],1,8)],.05);return{f,caja:[[-4,-.4,-3.9],[4,8,4.2]],h0:1.4}}
/* ================= C · relieve en un monolito (fue la pieza del juego en la V 0.199) ================= */
export function relieve(){const P=[[2.0,.9,.95,.14],[1.2,1.25,1.05,.26],[.1,1.15,1.1,.38],[-1.1,1.55,1.05,.46],[-1.65,2.5,1.0,.50],[-.9,3.3,1.05,.52],[.5,3.35,1.1,.54],[1.6,3.95,1.05,.54],[1.75,5.05,1.0,.52],[.9,5.75,1.05,.48],[-.05,5.75,1.25,.45]];
  const c=cuerpo(P,p=>[p[0]*.15,1,.55],{n:6}),H=puesto(cabeza,[-.25,5.65,1.40],[-.62,-.22,.78],1.20);
  const mo=(x,y,z0)=>{const z=z0+.30;let d=(pow(pow(abs(x+.12*y-.4)/(3.05-.13*y),4)+pow(abs(y-3.1)/4.7,5)+pow(abs(z+.1)/1.25,4),.25)-1)*1.15+.16*ruido(x*.8,y*1.1,z*.8)+.05*ruido(x*3,y*5,z*3);d=U(d,roca(x,y,z,[-2.5,.3,.5],[1.5,.9,1.2],1,1),.1);d=U(d,roca(x,y,z,[2.5,.25,.7],[1.3,.75,1.1],1,7),.1);return d};
  const nb=[[1.9,2.45,1.0,.50],[2.35,2.1,.95,.38],[1.45,2.2,1.05,.34],[-2.0,4.3,.95,.48],[-1.55,4.6,1.0,.36],[-2.3,3.9,.9,.34],[-.3,2.25,1.1,.36],[.15,2.2,1.1,.28],[.6,4.55,1.05,.34],[.2,4.4,1.05,.26]];
  const nu=(x,y,z)=>{let d=9;for(const q of nb)d=U(d,nube(x,y,z,q,q[3]),.03);return d};
  const f=une([mo,c,H,nu,pata([1.35,3.75,1.3],[.95,4.45,1.75],[.25,4.05,1.35],[-1,.1,.1],[0,.1,1],1),pata([-1.35,2.3,1.3],[-.75,2.75,1.7],[-.25,2.72,1.35],[1,.1,.1],[0,.1,1],1),(x,y,z)=>perla(x,y,z,[-1.55,5.55,1.35],.34)],.05);
  const dr=(x,y,z)=>min(c(x,y,z),H(x,y,z),nu(x,y,z));return{f,tono:(x,y,z)=>mix(1.12,.62,sst(.03,.22,dr(x,y,z))*sst(.9,1.5,y)),caja:[[-4.1,-.5,-2.2],[4.1,8.1,3.9]],h0:1.6,musgo:.05}}
/* ================= D · dragón que sale del río en arcos ================= */
export function arcos(){const ar=(L,u,o)=>cuerpo(L,u,Object.assign({n:6,am:.105},o)),arr=()=>[0,1,0];
  const c1=ar([[.2,-1.0,1.0,.66],[.1,.3,.55,.66],[0,1.7,.45,.62],[-.05,3.0,.85,.57],[0,3.95,1.65,.52],[0,4.15,2.45,.48]],(p,t)=>[0,t,-1.2+t*.9]),H=puesto(cabeza,[0,4.18,2.75],[.05,-.12,1],1.38);
  const c2=ar([[.15,-1.2,-5.0,.56],[.0,.35,-4.5,.62],[-.1,1.75,-3.3,.66],[-.1,1.75,-2.3,.67],[.05,.35,-1.1,.67],[.1,-1.2,-.7,.66]],arr),c3=ar([[.1,-1.1,-9.0,.36],[-.1,.1,-8.5,.42],[-.15,1.05,-7.6,.47],[-.1,1.0,-6.7,.50],[.0,.0,-5.9,.53],[.1,-1.2,-5.6,.55]],arr),c4=ar([[.1,-1.0,-9.7,.30],[.0,.2,-10.1,.27],[-.05,1.1,-10.7,.20],[.1,1.75,-10.9,.12]],(p)=>[0,.3,1]);
  const ll=(x,y,z)=>{let d=9;for(const [a,b] of[[-.5,.7],[-.15,1.05],[.3,.9],[.65,.55]])d=U(d,tubo(x,y,z,[[.1,1.65,-10.9,.13],[.1+a*.35,2.0,-10.9-b*.25,.12],[.1+a,1.95+b*.8,-11.1-b*.45,.012]]),.04);return d};
  const ro=[[[-.9,-.15,1.3],[1.1,.6,1.0]],[[1.15,-.2,.4],[1.0,.55,1.2]],[[.4,-.25,-4.9],[1.3,.55,.9]],[[-1.1,-.3,-1.4],[.9,.5,.8]],[[-.8,-.3,-6.0],[1.0,.5,.8]],[[.6,-.3,-9.6],[1.0,.5,.9]]];
  const rr=(x,y,z)=>{let d=9;ro.forEach(([c,r],i)=>d=U(d,roca(x,y,z,c,r,1,i*3),.05));return d};
  const p1=pata([.5,1.9,.5],[1.25,1.5,1.0],[1.05,.58,1.55],[.15,-.1,1],[0,1,0],1.15),p2=pata([-.5,1.9,.5],[-1.35,1.55,1.1],[-1.05,.68,1.95],[-.15,-.1,1],[0,1,0],1.15);
  const f=une([c1,c2,c3,c4,ll,H,rr,p1,p2],.05);return{f,caja:[[-2.6,-.9,-12.2],[2.6,6.7,6.2]],h0:.9}}
/* ================= E · dragón exento en S, sobre gradas (pieza 'ryu' del juego) =================
   El cuerpo sube en dos curvas, de perfil, con la cabeza rugiendo hacia −x; seis nubes de voluta lo sostienen y cosen las curvas entre sí. */
/* nube de flor: lóbulos redondos alrededor de un disco grueso, con la espiral tallada. c: [x,y,z], r radio, g giro de la espiral, s ±1 sentido, n lóbulos */
export const flor=(x,y,z,c,r,g=0,s=1,n=6)=>{const X=x-c[0],Y=y-c[1],Z=z-c[2],q=hypot(X,Y);if(hypot(q,Z)>r*1.9)return hypot(q,Z)-r*1.35;const a=atan2(Y,X)*s+g;let d=q-r*.60;for(let i=0;i<n;i++){const t=i/n*2*PI-g*s*.5,e=.90+.14*sin(i*2.4+g);d=U(d,hypot(X-cos(t)*r*.67*e,Y-sin(t)*r*.67*e)-r*.37*e,r*.10)}
  const ab=r*(.27+.05*(1-clamp(q/r)**2)),u=max(d+r*.13,0),w=max(abs(Z)-ab+r*.13,0);let v=hypot(u,w)-r*.13+min(0,max(d+r*.13,abs(Z)-ab+r*.13));
  const ph=q/(r*.40)-a/(2*PI),di=abs(ph-Math.round(ph));v+=r*.15*(1-sst(.02,.15,di))*sst(r*.06,r*.16,q)*sst(r*.80,r*.62,q);return v*.8};
/* grada: polígono de n lados achatado en z, con juntas entre bloques, canto redondo y labra */
const grada=(x,y,z,y0,y1,R0,n,nb,se)=>{const Z=z/.80,a=atan2(x,Z),q=hypot(x,Z),p=2*PI/n,b=a-Math.round(a/p)*p,ap=q*cos(b)-R0,ca=abs(y-(y0+y1)/2)-(y1-y0)/2,e=.045;let d=hypot(max(ap+e,0),max(ca+e,0))+min(max(ap+e,ca+e),0)-e;
  const t=(a/(2*PI)+1)*nb+se*.37,k=t-Math.round(t)+.10*sin(floor(t+.5)*2.3+se),l=abs(k)*2*PI*q/nb;d=R(d,max(l-.030,R0*.60-q),.05);return d*.82+.014*ruido(x*1.5+se,y*2.0,z*1.5)+.008*ruido(x*7,y*7+se,z*7)};
export function estatua(){const B=1.62,P=[[-2.45,.78,-.42,.08],[-1.75,.36,-.40,.20],[-.60,.32,-.30,.36],[.80,.34,-.16,.45],[1.82,.92,-.02,.50],[1.22,1.72,.04,.53],[-.15,2.02,.06,.55],[-1.38,2.62,.04,.55],[-1.28,3.52,.02,.53],[-.10,4.02,.0,.51],[1.14,4.44,-.02,.49],[1.66,5.26,-.02,.47],[1.18,6.02,.0,.45],[.42,6.22,.06,.43]].map(([x,y,z,r])=>[x,y+B,z,r]);
  const LO=[[-.2,1,-.3],[0,1,-.4],[.2,1,-.35],[.6,.8,-.3],[1,.35,-.2],[.35,1,-.25],[-.1,1,-.3],[-.7,.55,-.45],[-.8,.5,-.45],[-.2,1,-.35],[.45,.55,-.7],[1,.1,-.25],[.7,1,-.15],[.1,1,-.1]];
  const c=cuerpo(P,(p,t)=>{const u=t*(LO.length-1),i=min(LO.length-2,floor(u)),f=u-i;return[0,1,2].map(j=>mix(LO[i][j],LO[i+1][j],f))},{n:7,am:.150,paso:.40,ne:11,cre:1.9}),H=puesto(rugiente,[.08,6.24+B,.12],[-1,-.02,.30],1.36);
  const NU=[[-1.98,4.62,.34,.56,.4,1],[1.02,3.18,.50,.60,2.2,-1],[1.86,2.86,.34,.50,.9,-1],[-1.30,1.22,.56,.78,1.2,1],[-2.25,.50,.26,.50,2.6,1],[.30,.58,.62,.56,.3,1],[1.95,.56,.56,.78,2.0,-1],[2.62,.42,.20,.46,1.1,-1]].map(([x,y,z,...q])=>[[x,y+B,z],...q]);
  const nu=(x,y,z)=>{let d=9;for(const [a,r,g,q] of NU)d=U(d,flor(x,y,z,a,r,g,q),.04);return d};
  /* tallos de nube: unen cada voluta con el cuerpo y el pie, como en una talla de un solo bloque */
  const ta=[[[-1.9,4.4,.22,.16],[-1.7,4.0,.12,.20],[-1.2,3.7,0,.24]],[[.8,3.0,.25,.16],[.55,2.55,.1,.18],[.30,2.2,.0,.22]],[[1.75,2.75,.15,.18],[1.6,2.2,.0,.20],[1.5,1.6,0,.26]],[[1.45,3.1,.12,.15],[1.55,3.7,-.05,.15],[1.35,4.3,-.05,.18]],[[-1.3,1.0,.2,.34],[-1.2,.3,0,.42]],[[.3,.5,.3,.26],[.2,.1,.1,.34]],[[1.9,.4,.3,.34],[1.8,.0,.1,.4]]].map(t=>t.map(([x,y,z,r])=>[x,y+B,z,r]));
  const tl=(x,y,z)=>{let d=9;for(const t of ta)d=U(d,tubo(x,y,z,t,.05),.06);return d+.02*sin((x+y*1.4)*11)};
  const gr=(x,y,z)=>{let d=grada(x,y,z,-1.5,.56,3.75,12,9,1);d=min(d,grada(x,y,z,.50,1.13,2.95,10,7,2));return min(d,grada(x,y,z,1.05,B+.02,2.42,10,5,3))};
  const p1=pata([-.75,3.72+B,.30],[-1.05,4.15+B,.62],[-1.56,4.30+B,.62],[-.6,.5,.1],[0,.1,1],.80,1),p2=pata([1.50,1.50+B,.35],[2.15,1.55+B,.55],[2.10,1.12+B,.72],[.0,-1,.1],[.1,.1,1],.78,1);
  const f=une([gr,c,H,nu,tl,p1,p2],.04),dr=(x,y,z)=>min(c(x,y,z),H(x,y,z),nu(x,y,z));
  return{f,caja:[[-3.95,-1.5,-3.3],[3.95,10.6,3.3]],h0:1.9,musgo:-.06,
    /* lo hondo entre escamas y volutas, más oscuro: se lee de lejos */tono:(x,y,z)=>{if(y<B)return 1;const e=.16,q=dr(x,y,z),h=(dr(x+e,y,z)+dr(x-e,y,z)+dr(x,y+e,z)+dr(x,y-e,z)+dr(x,y,z+e)+dr(x,y,z-e))/6-q;return 1.34+clamp((h-.03)*6,-.50,.24)}}}
export const RYU={A:pilar,B:guardian,C:relieve,D:arcos,E:estatua};

RYU.H=()=>({f:cabeza,caja:[[-1.5,-1.5,-1.9],[1.5,1.95,1.7]],h0:-9});

/* pieza del juego: la piedra clara queda en lo que sobresale y lo hondo se oscurece más de lo que da la oclusión sola; así la talla se lee a contraluz */
const C0=estatua(),GRIS=[.655,.635,.60];
export const PRYU={ryu:{f:C0.f,caja:C0.caja,celda:.042,caras:44000,ao:.35,color:piedra(C0.f,C0),acaba:c=>{const l=(c[0]+c[1]+c[2])/3,k=min(2,pow(l/.33,1.25)*.589/max(l,.02));return c.map((v,i)=>min(1,v*k*GRIS[i]))}}};
