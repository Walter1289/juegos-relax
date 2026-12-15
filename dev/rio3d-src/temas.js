// Temas protagonistas de Tomoshibi: cada lugar importante tiene una canción con arco dramático.
// Se acerca desde lejos, crece con la distancia al lugar, llega a su clímax en él y se desvanece al alejarse.
// Todo está en la escala hirajoshi sobre re (D E F A Bb), igual que las melodías de fondo, y se toca con los mismos instrumentos orgánicos.
//
// Cada tema define:
//   arco(d)  → {I, ...}: intensidad 0..1 según d = distancia firmada al lugar en metros (negativa = aún no llegas).
//   bar(env,t0,b,a,st) → coloca en el tiempo t0 un compás y devuelve cuánto dura (s). b = nº de compás; a = lo que dio arco; st = estado del tema.
// El motor de audio solo llama a bar() unos instantes antes de cada compás, así el tema sigue a la canoa y nunca se corta de golpe.
//
// env: koto(f,t,vol,x,bend) · shaku(f,t,dur,vol,x) · drum(t,vol,p) · bell(f,t,vol,long,x) · wood(t,vol,f) y drop(t,vol,f) (opcionales: madera hueca y gota)
import {MEL,tocar} from './melodias.js';
const D4=293.66,F=s=>D4*Math.pow(2,s/12);
const rnd=(a,b)=>a+Math.random()*(b-a);
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

const nota=(env,t,s,vol,x,bend)=>env.koto(F(s),t,vol*rnd(.9,1.08),x==null?rnd(-1.4,1.4):x,bend==null?0:bend);
const rasgueo=(env,t,arr,vol,x)=>arr.forEach((s,j)=>nota(env,t+j*rnd(.04,.07),s,vol*(j?.82:1),x));
const golpes=(env,t0,B,pat,vol,p)=>pat.forEach(([paso,v])=>env.drum(t0+paso*B/2+rnd(-.008,.008),vol*v,p));

/* Frase: [pulso, tono, pulsos, instrumento]; instrumento 'k' koto · 's' shakuhachi · 'c' acorde rasgueado (tono = lista) · 'o' koto con oshide · 'd' koto en octavas.
   Se reparte por compases: cada llamada coloca solo las notas que caen dentro del compás b, así el tempo puede cambiar de un compás a otro. */
function frase(env,t0,B,notas,bar4,vol,I,x0){
  const a=bar4*4,e=a+4;
  notas.forEach(([p,s,d,ins])=>{
    if(p<a||p>=e)return;
    const t=t0+(p-a)*B+rnd(-.012,.014),x=x0+rnd(-.5,.5);
    if(ins==='s')env.shaku(F(s),t,Math.max(1.4,d*B*.98),.078*I*vol,x);
    else if(ins==='c')rasgueo(env,t,s,.1*I*vol,x);
    else if(ins==='d'){nota(env,t,s,.11*I*vol,x,0);nota(env,t+.02,s-12,.07*I*vol,x,0)}
    else nota(env,t,s,.1*I*vol,x,ins==='o'&&d>=1.5?rnd(.5,1):0);
  });
}

/* ───────────── 5 · Templo de la campana: solemne y poderoso, crece hasta el campanazo ───────────── */
const TP=[
  [[0,1],[4,.55]],
  [[0,1],[3,.3],[4,.6]],
  [[0,1],[4,.55],[6,.4]],
  [[0,1],[2,.3],[4,.7],[5,.4],[6,.55],[7,.75]]];
const TM=[
  [[0,[-12,-5,0],0,'c'],[0,7,3,'s'],[3,8,1,'s'],[4,12,3,'s'],[4,12,1,'k'],[7,8,1,'s'],[8,[-9,-5,3],0,'c'],[8,7,2,'s'],[10,3,2,'s'],[12,[-10,-5,2],0,'c'],[12,2,2,'s'],[14,0,2,'s']],
  [[0,[-9,-5,3,7],0,'c'],[0,15,2,'s'],[2,19,2,'s'],[4,20,3,'s'],[4,20,1,'k'],[7,19,1,'s'],[8,[-12,-5,0,7],0,'c'],[8,15,2,'s'],[10,14,2,'s'],[12,[-12,-5,0],0,'c'],[12,12,4,'s']]];
export const TEMPLO={
  n:'Templo de la campana',
  arco:d=>({I:sm(-250,-25,d)*(1-sm(70,265,d))}),
  bar(env,t0,b,a){
    const I=a.I,B=60/64,Ik=Math.pow(I,.8),bar4=b%4;
    nota(env,t0,-12,.1*Ik,0,0);                                   // bordón grave de la cuerda
    if(b%2)nota(env,t0+2*B,-5,.065*Ik,0,0);
    if(I>.16)golpes(env,t0,B,TP[bar4],.55*Math.min(1,(I-.1)/.6),.85);   // latido del tambor grande
    if(I>.3)frase(env,t0,B,TM[(b>>2)&1],bar4,1,Math.pow(I,.75),-.4+.8*Math.sin(b*.7));
    if(I>.45&&bar4===0)env.bell(F(-12),t0+.05,.1*I,true,0,-2);     // campanazo largo
    if(I>.8&&b%8===4)env.bell(F(0),t0,.05*I,true,.6,-2);
    return 4*B;
  }};

/* ───────────── 3 · Casa del samurái (jardín de sakura): la pelea y, al llegar, la paz ─────────────
   Pelea (Bt): tambor y koto veloces y melodía heroica. Paz (Pc): se frena el pulso, queda un shakuhachi con el inicio de "Sakura Sakura" y una campana. */
const SP=[[0,1],[2,.4],[3,.6],[4,.8],[6,.4],[7,.5]],SF=[[0,1],[1,.5],[2,.6],[3,.5],[4,.9],[5,.5],[6,.7],[7,.85]];
const SS=[[0,3,7,12,7,3,0,3],[-4,0,3,8,3,0,-4,0],[-5,0,2,7,2,0,-5,0],[0,3,7,12,15,12,7,3]];
const SM=[
  [[0,12,1,'k'],[1,14,.5,'k'],[1.5,12,.5,'k'],[2,8,1,'k'],[3,7,1,'k'],[4,3,1,'k'],[5,7,1,'k'],[6,8,1.5,'o'],[7.5,7,.5,'k'],[8,12,1,'k'],[9,15,1,'k'],[10,14,1,'k'],[11,12,1,'k'],[12,8,2,'k'],[14,7,2,'s']],
  [[0,19,1,'k'],[1,20,1,'k'],[2,19,.5,'k'],[2.5,15,.5,'k'],[3,14,1,'k'],[4,12,2,'o'],[6,8,1,'k'],[7,7,1,'k'],[8,15,1,'k'],[9,14,1,'k'],[10,12,1,'k'],[11,8,1,'k'],[12,7,2,'o'],[14,3,2,'s']]];
export const SAMURAI={
  n:'Casa del samurái',
  arco:d=>{const Bt=sm(-262,-215,d)*(1-sm(-95,-12,d)),Pc=sm(-70,-5,d)*(1-sm(215,295,d));return {I:Math.max(Bt,Pc),Bt,Pc}},
  bar(env,t0,b,a,st){
    const Bt=a.Bt,Pc=a.Pc,bpm=100-48*Pc,B=60/bpm,bar4=b%4;
    if(Bt>.04){
      if(Bt>.12)golpes(env,t0,B,bar4===3?SF:SP,.5*Bt,1);
      const sq=SS[bar4],x=Math.sin(b*.9)*1.6;
      sq.forEach((s,i)=>nota(env,t0+i*B/2+rnd(-.006,.006),s,(i?.05:.075)*Bt,x+(i%2?.5:-.5),0));   // koto en corcheas
      if(Bt>.3)frase(env,t0,B,SM[(b>>2)&1],bar4,1,Math.pow(Bt,.7),0);
    }
    if(Pc>.04){
      if(!st.paz){st.paz=true;st.pc=0;st.hasta=0;env.bell(F(0),t0+.1,.06*Pc,true,-.3,-2)}   // una campana marca el fin de la pelea
      if(Pc>.25&&t0>=st.hasta){
        const d=tocar(env,Object.assign({},MEL[3],{i:'s',vs:.09}),MEL[3].f[st.pc++%2],{t0:t0+.2,tempo:.8,vol:Math.min(1,Pc*1.1)});
        st.hasta=t0+d+rnd(1.5,4);
      }
      if(b%2===0)nota(env,t0,-12,.05*Pc,0,0);
      if(Pc>.5&&Math.random()<.3)nota(env,t0+rnd(.5,2.5)*B,[12,15,19][(Math.random()*3)|0],.035*Pc,rnd(-1.5,1.5),0);
      if(Pc>.92&&!st.fin){st.fin=true;env.bell(F(-5),t0+B,.05,true,.4,-2)}
    }
    return 4*B;
  }};

/* ───────────── 10 · Castillo de la Garza Blanca: imperial, marcial y amplio ───────────── */
const CP=[[0,1],[3,.55],[4,.85],[6,.5]],CF=[[0,1],[2,.5],[3,.5],[4,.9],[5,.45],[6,.6],[7,1]];
const CC=[[-12,-5,0,7],[-9,-5,3,7],[-4,3,8,12],[-5,2,7,14]];
const CM=[
  [[0,7,2,'d'],[2,12,2,'d'],[4,15,3,'d'],[4,15,3,'s'],[7,14,1,'k'],[8,12,2,'d'],[10,8,2,'k'],[12,7,4,'d'],[12,7,4,'s']],
  [[0,15,2,'d'],[2,19,2,'d'],[4,20,3,'d'],[4,20,3,'s'],[7,19,1,'k'],[8,15,2,'d'],[10,12,2,'k'],[12,12,4,'d'],[12,12,4,'s']]];
export const CASTILLO={
  n:'Castillo de la Garza Blanca',
  arco:d=>({I:sm(-260,-30,d)*(1-sm(90,275,d))}),
  bar(env,t0,b,a){
    const I=a.I,B=60/58,bar4=b%4,Ik=Math.pow(I,.8);
    rasgueo(env,t0,CC[bar4],.1*Ik,0);
    if(I>.25)rasgueo(env,t0+2*B,CC[bar4].slice(2),.06*Ik,0);
    if(I>.18)golpes(env,t0,B,bar4===3?CF:CP,.6*Math.min(1,(I-.1)/.6),.78);
    if(I>.3)frase(env,t0,B,CM[(b>>2)&1],bar4,1,Math.pow(I,.75),.3*Math.sin(b*.5));
    if(I>.6&&bar4===0)env.bell(F(-12),t0+.05,.1*I,true,0,-2);
    if(I>.75&&b%8===4)env.bell(F(0),t0,.06*I,true,.8,-2);
    return 4*B;
  }};

/* ───────────── Constructor de temas de aproximación (crecen hasta el lugar y se apagan después) ─────────────
   ap = [empieza, llega, empieza a apagarse, silencio] en metros; max = intensidad máxima; bajo = acordes por compás; perc = percusión;
   mel = frases de 16 pulsos; camp = campanas; extra = capa propia del lugar. */
const swell=o=>({
  n:o.n,
  arco:d=>({I:(o.max||1)*sm(o.ap[0],o.ap[1],d)*(1-sm(o.ap[2],o.ap[3],d))}),
  bar(env,t0,b,a,st){
    const I=a.I,B=60/o.bpm,bar4=b%4,Ik=Math.pow(I,.8),pc=o.perc;
    if(o.bajo&&I>.05)rasgueo(env,t0,o.bajo[bar4%o.bajo.length],(o.bv||.09)*Ik,0);
    if(pc&&I>(pc.th||.2)){
      const pt=pc.pat[bar4%pc.pat.length],k=Math.min(1,(I-.1)/.6);
      if(pc.wood){if(env.wood)pt.forEach(([p,v])=>env.wood(t0+p*B/2+rnd(-.01,.01),pc.v*v*k,pc.f*rnd(.94,1.06)))}
      else golpes(env,t0,B,pt,pc.v*k,pc.p||1);
    }
    if(o.mel&&I>(o.mth||.3))frase(env,t0,B,o.mel[(b>>2)%o.mel.length],bar4,o.mv||1,Math.pow(I,.75),(o.pan||.5)*Math.sin(b*.6));
    if(o.camp)o.camp.forEach(c=>{if(I>c.th&&b%c.m===c.r)env.bell(F(c.s),t0+(c.off||.05),c.v*I,c.long!==false,c.x||0,-2)});
    if(o.extra)o.extra(env,t0,B,I,b,bar4,st);
    return 4*B;
  }});

/* 0 · Puente de madera: pasos sobre tablones y una melodía que camina */
const PUENTE=swell({n:'Puente de madera',bpm:80,ap:[-230,-20,55,235],max:.9,
  bajo:[[-12,-5],[-12,0],[-9,-5],[-12,-5]],bv:.14,mv:1.9,
  perc:{pat:[[[0,1],[2,.5],[4,.9],[6,.5]],[[0,1],[2,.5],[4,.9],[6,.5]],[[0,1],[2,.5],[4,.9],[5,.4],[6,.5]],[[0,1],[2,.5],[3,.4],[4,.9],[6,.6],[7,.5]]],wood:true,v:.1,f:240,th:.15},
  mel:[
    [[0,0,1,'k'],[1,2,1,'k'],[2,3,2,'k'],[4,2,1,'k'],[5,0,1,'k'],[6,-5,2,'k'],[8,0,1,'k'],[9,3,1,'k'],[10,7,2,'k'],[12,3,1,'k'],[13,2,1,'k'],[14,0,2,'o']],
    [[0,7,1,'k'],[1,8,1,'k'],[2,7,2,'k'],[4,3,1,'k'],[5,2,1,'k'],[6,0,2,'k'],[8,-5,1,'k'],[9,0,1,'k'],[10,2,1,'k'],[11,3,1,'k'],[12,7,4,'s']]],
  camp:[{th:.7,m:4,r:0,s:12,v:.04}]});

/* 1 · Torii: umbral sagrado, shakuhachi largo y una campana al cruzar */
const TORII=swell({n:'Torii',bpm:46,ap:[-240,-20,65,250],max:.95,
  bajo:[[-12,-5,0],[-12,-5],[-9,-5,3],[-12,-5]],bv:.085,
  perc:{pat:[[[0,1]],[[0,1],[5,.4]]],v:.45,p:.8,th:.4},
  mel:[
    [[0,[-12,-5,0],0,'c'],[0,7,4,'s'],[4,3,3,'s'],[7,2,1,'s'],[8,0,6,'s'],[8,[-9,-5,3],0,'c']],
    [[0,[-12,0,7],0,'c'],[0,8,3,'s'],[3,7,3,'s'],[6,3,2,'s'],[8,2,2,'s'],[10,0,2,'s'],[12,[-12,-5,0],0,'c'],[12,-5,4,'s']]],
  mth:.25,camp:[{th:.4,m:2,r:0,s:-12,v:.07},{th:.8,m:4,r:2,s:7,v:.04}]});

/* 2 · Aldea de farolillos: fiesta cálida, arpegios que se encienden y tambor de matsuri */
const ALDEA=swell({n:'Aldea de farolillos',bpm:92,ap:[-230,-25,70,250],max:.95,
  bajo:[[-12,0,7],[-9,0,3],[-12,-5,2],[-12,0,7]],bv:.07,
  perc:{pat:[[[0,1],[2,.35],[3,.5],[4,.8],[6,.35]],[[0,1],[2,.35],[3,.5],[4,.8],[6,.35]],[[0,1],[1,.4],[2,.5],[3,.5],[4,.9],[6,.4],[7,.5]],[[0,1],[2,.4],[3,.5],[4,.9],[5,.4],[6,.6],[7,.8]]],v:.38,p:1.15,th:.25},
  mel:[
    [[0,12,.5,'k'],[.5,15,.5,'k'],[1,19,1,'k'],[2,15,.5,'k'],[2.5,14,.5,'k'],[3,12,1,'k'],[4,8,.5,'k'],[4.5,7,.5,'k'],[5,3,1,'k'],[6,7,1,'k'],[7,8,1,'k'],[8,12,.5,'k'],[8.5,15,.5,'k'],[9,19,1,'k'],[10,20,1,'k'],[11,19,1,'k'],[12,15,2,'o'],[14,12,2,'s']],
    [[0,19,1,'k'],[1,15,.5,'k'],[1.5,14,.5,'k'],[2,12,2,'k'],[4,8,1,'k'],[5,7,1,'k'],[6,3,1,'k'],[7,7,1,'k'],[8,12,1,'k'],[9,15,.5,'k'],[9.5,19,.5,'k'],[10,20,2,'o'],[12,19,.5,'k'],[12.5,15,.5,'k'],[13,12,3,'s']]],
  mth:.28,camp:[{th:.5,m:2,r:0,s:19,v:.03},{th:.7,m:2,r:1,s:24,v:.025,long:false}],
  extra(env,t0,B,I,b){if(I>.3)for(let i=0;i<8;i++)if(Math.random()<.45*I)nota(env,t0+i*B/2,[12,15,19,20][(Math.random()*4)|0],.03*I,rnd(-2,2),0)}});

/* 4 · Cañaveral de las garzas: elegante y casi vacío, notas altas con mucho aire y gotas */
const GARZAS=swell({n:'Cañaveral de las garzas',bpm:40,ap:[-230,-20,60,240],max:.8,
  bajo:[[-12,-5],[0],[-9,-5],[-12]],bv:.13,
  mel:[
    [[0,19,3,'s'],[4,15,2,'k'],[6,14,1,'k'],[8,12,4,'s'],[13,8,2,'k']],
    [[0,20,3,'s'],[4,19,2,'k'],[6,15,2,'k'],[9,14,3,'s'],[13,12,3,'k']]],
  mth:.25,mv:2.8,pan:1.2,camp:[{th:.6,m:4,r:1,s:19,v:.05}],
  extra(env,t0,B,I){if(env.drop&&I>.2)for(let i=0;i<2;i++)if(Math.random()<.6)env.drop(t0+rnd(.3,3.3)*B,.014*I,rnd(520,900))}});

/* 6 · Cascada: el agua cae en escalas descendentes sobre un tambor que rueda */
const RUN=[[24,20,19,15,14,12,8,7],[20,19,15,14,12,8,7,3],[19,15,14,12,8,7,3,2],[15,14,12,8,7,3,2,0]];
const CASCADA=swell({n:'Cascada',bpm:100,ap:[-250,-30,80,260],max:1,
  bajo:[[-12,-5,0,7],[-9,-5,3],[-4,3,8],[-5,2,7]],bv:.085,
  perc:{pat:[[[0,1],[1,.3],[2,.4],[3,.3],[4,.7],[5,.3],[6,.4],[7,.3]],[[0,1],[1,.3],[2,.4],[3,.3],[4,.7],[5,.3],[6,.4],[7,.3]],[[0,1],[1,.3],[2,.4],[3,.3],[4,.8],[5,.4],[6,.5],[7,.4]],[[0,1],[1,.4],[2,.4],[3,.5],[4,.8],[5,.5],[6,.7],[7,.9]]],v:.4,p:.95,th:.3},
  mel:[
    [[0,19,4,'s'],[4,20,4,'s'],[8,24,4,'s'],[12,19,4,'s'],[0,[-12,0,7],0,'c'],[8,[-9,3,7],0,'c']],
    [[0,24,3,'s'],[3,20,1,'s'],[4,19,4,'s'],[8,15,4,'s'],[12,12,4,'s'],[0,[-4,3,8],0,'c'],[8,[-12,-5,0],0,'c']]],
  mth:.4,pan:1,camp:[{th:.7,m:4,r:0,s:-12,v:.07}],
  extra(env,t0,B,I,b,bar4){if(I>.22)RUN[bar4].forEach((s,i)=>nota(env,t0+i*B/2+rnd(-.005,.005),s,(i?.04:.06)*I,Math.sin(b*.8+i*.7)*1.8,0))}});

/* 7 · Casa de té: íntimo y cálido, un koto bajo y el golpe suave de la madera */
const TE=swell({n:'Casa de té',bpm:56,ap:[-220,-15,55,230],max:.78,
  bajo:[[-12,-5,0],[-9,-5,3],[-12,0,7],[-12,-5,0]],bv:.13,
  perc:{pat:[[[0,.8],[4,.5]],[[0,.8],[3,.4],[4,.5]]],wood:true,v:.09,f:330,th:.25},
  mel:[
    [[0,7,1,'k'],[1,3,1,'k'],[2,2,2,'k'],[4,0,1,'k'],[5,2,1,'k'],[6,3,2,'k'],[8,7,3,'o'],[11,3,1,'k'],[12,2,2,'k'],[14,0,2,'s']],
    [[0,8,1,'k'],[1,7,1,'k'],[2,3,2,'k'],[4,2,1,'k'],[5,3,1,'k'],[6,7,2,'k'],[8,12,4,'s'],[12,8,2,'k'],[14,7,2,'k']]],
  mth:.3,mv:2,camp:[{th:.6,m:4,r:0,s:7,v:.05}]});

/* 8 · Bosque de bambú: quintas huecas, cañas que golpean y un shakuhachi que es del mismo bambú */
const BAMBU=swell({n:'Bosque de bambú',bpm:62,ap:[-240,-25,65,245],max:.9,
  bajo:[[0,7],[-12,-5],[-9,-5],[-12,-5]],bv:.12,
  perc:{pat:[[[0,1],[3,.5],[5,.7]],[[0,1],[2,.5],[4,.8],[7,.4]],[[0,1],[3,.5],[6,.6]],[[0,1],[2,.5],[3,.4],[5,.7],[7,.6]]],wood:true,v:.1,f:430,th:.15},
  mel:[
    [[0,0,3,'s'],[3,7,1,'s'],[4,8,2,'s'],[6,7,2,'s'],[8,3,3,'s'],[11,2,1,'s'],[12,0,4,'s'],[0,[0,7],0,'c'],[8,[2,7],0,'c']],
    [[0,12,2,'s'],[2,8,2,'s'],[4,7,4,'s'],[8,3,2,'s'],[10,7,2,'s'],[12,2,4,'s'],[0,[3,12],0,'c'],[8,[0,7],0,'c']]],
  mth:.25,mv:1.6,pan:1.5,camp:[{th:.8,m:8,r:4,s:12,v:.04}]});

/* 9 · Estanque de lotos: notas altas que flotan sobre el agua, con gotas y campanillas */
const LOTOS=swell({n:'Estanque de lotos',bpm:44,ap:[-240,-20,60,250],max:.75,
  bajo:[[0,7],[-9,-5],[-5,2],[-12,-5]],bv:.12,
  mel:[
    [[0,19,3,'k'],[4,15,2,'k'],[7,12,3,'k'],[11,8,2,'k'],[13,7,3,'s']],
    [[0,20,3,'k'],[4,15,3,'k'],[8,14,2,'k'],[10,12,6,'s']]],
  mth:.22,mv:2.3,pan:1.3,camp:[{th:.4,m:2,r:0,s:24,v:.04,long:false},{th:.7,m:4,r:2,s:19,v:.05}],
  extra(env,t0,B,I){if(env.drop&&I>.2)for(let i=0;i<3;i++)if(Math.random()<.55)env.drop(t0+rnd(.2,3.6)*B,.012*I,rnd(480,820))}});

/* tipo de lugar (lmType) → tema */
export const TEMAS={0:PUENTE,1:TORII,2:ALDEA,3:SAMURAI,4:GARZAS,5:TEMPLO,6:CASCADA,7:TE,8:BAMBU,9:LOTOS,10:CASTILLO};
