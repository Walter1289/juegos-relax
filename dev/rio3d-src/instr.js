// Instrumentos sintetizados "orgánicos" (sin archivos de audio):
//  · koto: cuerda pulsada por modelo físico (Karplus-Strong), con punto de pulsación, caída natural de agudos y "oshide" (empuje que sube el tono).
//  · shakuhachi: soplo con ataque de aire, tono que llega desde abajo, vibrato tardío e irregular y caída de tono al final (meri).
// Todo varía un poco en cada nota (tiempo, volumen, afinación) para que no suene a máquina.
const cache=new Map(),ORDER=[];
const rnd=(a,b)=>a+Math.random()*(b-a);

/* Cuerda: una línea de retardo llena de ruido que se promedia consigo misma; el promedio apaga primero los agudos, como una cuerda real. */
/* Devuelve solo datos y no usa nada de fuera: su texto se copia a un hilo aparte (ver `hilo`). */
function ksDatos(sr,f,t60,bright){
  const N=Math.max(4,Math.round(sr/f)),len=Math.floor(sr*Math.min(2.4,t60+.4)),d=new Float32Array(len),b=new Float32Array(N);
  // excitación: suma de armónicos con fases al azar y amplitud que cae con el orden (el fundamental manda, así el tono se define); bright 0..1 = más o menos agudos
  const K=Math.min((N>>1)-1,48),pw=.6+(1-bright)*1.4;
  for(let k=1;k<=K;k++){const A=Math.pow(k,-pw)*(.75+Math.random()*.5),ph=Math.random()*6.2832,w=6.2832*k/N;for(let i=0;i<N;i++)b[i]+=A*Math.cos(w*i+ph)}
  const c=Math.max(1,(N*.14)|0);for(let i=N-1;i>=c;i--)b[i]-=b[i-c]*.8;            // punto de pulsación: quita ciertos armónicos
  let m=0;for(let i=0;i<N;i++)m+=b[i];m/=N;for(let i=0;i<N;i++)b[i]-=m;            // sin componente continua
  const g=Math.pow(10,-3/(t60*sr/N));                                               // pérdida por vuelta para que caiga 60 dB en t60 segundos
  let i=0,pk=0;
  for(let n=0;n<len;n++){const j=i+1===N?0:i+1,y=b[i];d[n]=y;b[i]=g*.5*(y+b[j]);i=j;const a=y<0?-y:y;if(a>pk)pk=a}
  const k=.9/(pk||1),fl=Math.floor(sr*.25);
  for(let n=0;n<len;n++){let s=d[n]*k;if(n>len-fl)s*=(len-n)/fl;d[n]=s}            // cola suave, sin clic al terminar
  return {d,rate:f/(sr/N)};                                                       // la línea de retardo es entera: se corrige el tono con la velocidad
}

/* Cada cuerda nueva son unas 100 000 muestras. Al entrar en un lugar su tema estrena hasta once a la vez, y calcularlas en el hilo del juego se notaba como un tirón
   (solo la primera vez: luego quedan guardadas). Las calcula un hilo aparte; la nota suena a su hora, y si llega unas centésimas tarde, en cuanto llega. */
const aBuf=(C,r)=>{const buf=C.createBuffer(1,r.d.length,C.sampleRate);buf.copyToChannel(r.d,0);return {buf,rate:r.rate}};
const guarda=(key,e)=>{cache.set(key,e);ORDER.push(key);if(ORDER.length>56)cache.delete(ORDER.shift());return e};
const PIDE=new Map();let hilo;
function abreHilo(){if(hilo!==undefined)return hilo;hilo=null;
  try{const u=URL.createObjectURL(new Blob(['const K='+ksDatos.toString()+';onmessage=e=>{const a=e.data,r=K(a[1],a[2],a[3],a[4]);postMessage([a[0],r.d,r.rate],[r.d.buffer])}'],{type:'text/javascript'}));
    hilo=new Worker(u);
    hilo.onmessage=e=>{const [key,d,rate]=e.data,q=PIDE.get(key);if(!q)return;PIDE.delete(key);const x=guarda(key,aBuf(q.C,{d,rate}));for(const o of q.L)if(q.C.currentTime-o.t<.3)suena(q.C,o,x)};
    hilo.onerror=()=>{hilo=null;for(const [key,q] of PIDE){const x=guarda(key,aBuf(q.C,ksDatos(...q.a)));for(const o of q.L)if(q.C.currentTime-o.t<.3)suena(q.C,o,x)}PIDE.clear()}}catch(e){hilo=null}
  return hilo}

/* Koto. o: dst (destino), rv (envío a reverberación, opcional), f (Hz), t (tiempo), vol, bend (semitonos de oshide; si no se da, a veces), bright 0..1, t60 (s) */
export function koto(C,o){
  const f=o.f,vol=o.vol==null?.1:o.vol,bright=o.bright==null?.55:o.bright,t60=o.t60||2;
  const raiz=C.sampleRate+'_'+Math.round(f*4)+'_'+bright+'_',v=(Math.random()*2)|0,key=raiz+v;   // dos variantes por nota: nunca suena idéntica
  const oo=Object.assign({},o,{vol}),e=cache.get(key);if(e)return suena(C,oo,e);
  const a=[C.sampleRate,f,t60,bright],w=abreHilo();
  if(!w)return suena(C,oo,guarda(key,aBuf(C,ksDatos(...a))));
  const otra=cache.get(raiz+(1-v));   // si la otra variante ya está, suena esa y la nueva queda para la próxima
  let q=PIDE.get(key);if(!q){PIDE.set(key,q={C,a,L:[]});w.postMessage([key,...a])}
  if(otra)suena(C,oo,otra);else q.L.push(oo);
}
function suena(C,o,e){
  const vol=o.vol;
  const t=Math.max(C.currentTime,o.t+rnd(-.012,.012)),s=C.createBufferSource(),g=C.createGain();s.buffer=e.buf;
  const r0=e.rate*Math.pow(2,rnd(-.006,.006)),bend=o.bend==null?(Math.random()<.18?rnd(.4,1):0):o.bend;
  s.playbackRate.setValueAtTime(r0,t);
  if(bend){s.playbackRate.setValueAtTime(r0,t+.08);s.playbackRate.linearRampToValueAtTime(r0*Math.pow(2,bend/12),t+.5)}
  g.gain.value=vol*rnd(.85,1.1);
  s.connect(g);g.connect(o.dst);if(o.rv)g.connect(o.rv);
  s.start(t);s.stop(t+e.buf.duration+.05);
}

/* Shakuhachi. o: dst, rv (opcional), nb (buffer de ruido), f, t, dur, vol */
export function shaku(C,o){
  const f=o.f,t=o.t,dur=Math.max(1.2,o.dur),vol=o.vol==null?.05:o.vol,end=t+dur;
  const a=rnd(.14,.26),sc=Math.pow(2,-rnd(.25,.5)/12);
  // tonos: seno + triángulo (armónicos impares) + un poco de octava
  const os=[['sine',1,.8],['triangle',1,.2],['sine',2,.05]].map(([ty,m,gv])=>{
    const n=C.createOscillator(),gn=C.createGain(),F=n.frequency;n.type=ty;gn.gain.value=gv;
    F.setValueAtTime(f*m*sc,t);F.exponentialRampToValueAtTime(f*m,t+rnd(.1,.2));                    // llega desde abajo, como al soplar
    F.setValueAtTime(f*m,end-dur*.22);F.exponentialRampToValueAtTime(f*m*Math.pow(2,-rnd(.15,.55)/12),end);   // meri: baja un poco al cerrar
    n.connect(gn);return {n,gn};
  });
  // vibrato tardío e irregular (en cents) y una deriva muy lenta
  const vb=C.createOscillator(),vg=C.createGain(),dr=C.createOscillator(),dg=C.createGain();
  vb.frequency.value=rnd(4.6,5.4);vg.gain.setValueAtTime(0,t);vg.gain.setValueAtTime(0,t+dur*.3);vg.gain.linearRampToValueAtTime(rnd(9,20),t+dur*.7);
  dr.frequency.value=rnd(.2,.4);dg.gain.value=rnd(3,7);vb.connect(vg);dr.connect(dg);
  os.forEach(({n})=>{vg.connect(n.detune);dg.connect(n.detune)});
  // cuerpo: filtro que suaviza y ataque de aire gradual
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(f*5,6000);lp.Q.value=.3;
  const g=C.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.linearRampToValueAtTime(vol*rnd(.8,1.05),t+dur*.6);g.gain.linearRampToValueAtTime(vol*.7,end);g.gain.linearRampToValueAtTime(0,end+.4);
  os.forEach(({gn})=>gn.connect(g));g.connect(lp);lp.connect(o.dst);if(o.rv)lp.connect(o.rv);
  // soplo: ruido con color cercano al tono, con un golpe de aire al inicio y un susurro que acompaña
  const ns=C.createBufferSource();ns.buffer=o.nb;ns.loop=true;
  const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*1.7;bp.Q.value=1.4;
  const ng=C.createGain();ng.gain.value=0;ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*.85,t+.04);ng.gain.linearRampToValueAtTime(vol*.3,t+.3);ng.gain.linearRampToValueAtTime(vol*.26,end-.2);ng.gain.linearRampToValueAtTime(0,end+.3);
  ns.connect(bp);bp.connect(ng);ng.connect(o.dst);if(o.rv)ng.connect(o.rv);
  const stop=end+.55;
  os.forEach(({n})=>{n.start(t);n.stop(stop)});vb.start(t);vb.stop(stop);dr.start(t);dr.stop(stop);ns.start(t,Math.random()*1.5);ns.stop(stop);
}

/* Rana: tren de pulsos (la vibración de las cuerdas vocales) filtrado por el saco vocal; las pequeñas varían de tono y de ritmo cada vez. o: dst, rv (opcional), t, vol, big */
export function rana(C,o){
  const big=o.big==null?Math.random()<.4:o.big,f0=big?rnd(170,230):rnd(300,420),n=1+((Math.random()*3)|0),vol=o.vol==null?.02:o.vol;
  for(let k=0;k<n;k++){
    const t=o.t+k*(big?rnd(.24,.32):rnd(.15,.2)),pl=big?4+((Math.random()*4)|0):3+((Math.random()*3)|0),sp=1/(big?rnd(32,42):rnd(38,52)),T=pl*sp;
    const sw=C.createOscillator();sw.type='sawtooth';sw.frequency.setValueAtTime(f0*rnd(1,1.08),t);sw.frequency.exponentialRampToValueAtTime(f0*rnd(.82,.92),t+T+.06);
    const f1=C.createBiquadFilter(),f2=C.createBiquadFilter(),g=C.createGain(),g2=C.createGain();
    f1.type=f2.type='bandpass';f1.frequency.value=big?rnd(700,900):rnd(1100,1400);f1.Q.value=3.2;f2.frequency.value=big?rnd(1500,1900):rnd(2300,2900);f2.Q.value=4;g2.gain.value=.5;
    g.gain.setValueAtTime(0,t);
    for(let i=0;i<pl;i++){const u=t+i*sp;g.gain.linearRampToValueAtTime(vol*(1-i/(pl*1.6))*rnd(.8,1.1),u+.006);g.gain.linearRampToValueAtTime(vol*.12,u+sp*.8)}
    g.gain.linearRampToValueAtTime(0,t+T+.05);
    sw.connect(f1);sw.connect(f2);f1.connect(g);f2.connect(g2);g2.connect(g);g.connect(o.dst);if(o.rv)g.connect(o.rv);
    sw.start(t);sw.stop(t+T+.1);
  }
}

/* Grillo: un canto de 3 a 5 chirridos, cada uno una ráfaga de micro-pulsos con dos tonos casi iguales que laten entre sí. o: dst, t, vol, f */
export function grillo(C,o){
  const f=o.f||rnd(4200,4800),np=3+((Math.random()*3)|0),sp=rnd(.085,.115),vol=o.vol==null?.012:o.vol;
  for(let k=0;k<np;k++){
    const t=o.t+k*sp,a=C.createOscillator(),b=C.createOscillator(),g=C.createGain();a.type=b.type='sine';
    a.frequency.setValueAtTime(f*.985,t);a.frequency.linearRampToValueAtTime(f,t+.03);b.frequency.setValueAtTime(f*1.007,t);b.frequency.linearRampToValueAtTime(f*1.012,t+.03);
    g.gain.setValueAtTime(0,t);
    for(let j=0;j<4;j++){g.gain.linearRampToValueAtTime(vol*(1-j*.12)*.55,t+j*.011+.004);g.gain.linearRampToValueAtTime(vol*.06,t+j*.011+.009)}
    g.gain.linearRampToValueAtTime(0,t+.06);a.connect(g);b.connect(g);g.connect(o.dst);a.start(t);b.start(t);a.stop(t+.08);b.stop(t+.08);
  }
}

/* Campana: parciales que no son múltiplos exactos (con leve desafinación al azar), el parcial grave en pareja que "late", y el golpe seco del badajo. o: dst, f, t, vol, long, nb */
export function campana(C,o){
  const D0=o.long?7:3;
  [[1,1,1],[2.01,.3,.6],[2.76,.22,.4],[4.07,.1,.25],[5.4,.08,.2]].forEach(([k,a,d],idx)=>{
    const dd=D0*d*rnd(.92,1.08),fr=o.f*k*(1+rnd(-.0012,.0012)),par=idx===0||(o.long&&idx<3);
    (par?[-1,1]:[0]).forEach(sg=>{
      const os=C.createOscillator(),g=C.createGain();os.type='sine';os.frequency.value=fr+sg*rnd(.15,.45);
      g.gain.setValueAtTime(0,o.t);g.gain.linearRampToValueAtTime(o.vol*a*(par?.5:1),o.t+.005);g.gain.exponentialRampToValueAtTime(.0001,o.t+dd);
      os.connect(g);g.connect(o.dst);os.start(o.t);os.stop(o.t+dd+.1);
    });
  });
  if(o.nb){const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(o.f*3.2,6000);bp.Q.value=1.1;
    const g=C.createGain();g.gain.value=0;g.gain.setValueAtTime(o.vol*.28,o.t);g.gain.exponentialRampToValueAtTime(.0001,o.t+.03);s.connect(bp);bp.connect(g);g.connect(o.dst);s.start(o.t,Math.random()*1.5);s.stop(o.t+.05)}
}

/* Taiko: piel de tambor (tono que cae rápido y un parcial de membrana), golpe del palillo y cuerpo grave; nunca dos golpes idénticos. o: dst, nb, t, vol, p */
export function taiko(C,o){
  const t=o.t,v=o.vol*rnd(.88,1.08),p=o.p||1,lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.connect(o.dst);
  [[1,1,.9],[1.59,.35,.35],[2.14,.18,.2]].forEach(([r,a,d])=>{
    const os=C.createOscillator(),g=C.createGain();os.type='sine';
    os.frequency.setValueAtTime(115*p*r*1.25,t);os.frequency.exponentialRampToValueAtTime(48*p*r,t+.12+.2*d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    os.connect(g);g.connect(lp);os.start(t);os.stop(t+d+.05);
  });
  const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=240*p;bp.Q.value=.8;
  const ng=C.createGain();ng.gain.value=0;ng.gain.setValueAtTime(v*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.09);s.connect(bp);bp.connect(ng);ng.connect(lp);s.start(t,Math.random());s.stop(t+.12);
  const s2=C.createBufferSource();s2.buffer=o.nb;const hp=C.createBiquadFilter();hp.type='bandpass';hp.frequency.value=1800;hp.Q.value=1;
  const ng2=C.createGain();ng2.gain.value=0;ng2.gain.setValueAtTime(v*.12,t);ng2.gain.exponentialRampToValueAtTime(.0001,t+.03);s2.connect(hp);hp.connect(ng2);ng2.connect(o.dst);s2.start(t,Math.random());s2.stop(t+.05);
}

/* Gota: una burbuja de agua que sube de tono al cerrarse, más el chapoteo de ruido. o: dst, t, vol, nb, f, big */
export function gota(C,o){
  const t=o.t,v=o.vol==null?.03:o.vol,f=o.f||(o.big?rnd(260,380):rnd(420,760)),dd=o.big?.26:.15;
  const os=C.createOscillator(),g=C.createGain();os.type='sine';
  os.frequency.setValueAtTime(f*.82,t);os.frequency.exponentialRampToValueAtTime(f*1.7,t+dd*.55);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dd);
  os.connect(g);g.connect(o.dst);os.start(t);os.stop(t+dd+.05);
  if(o.nb){const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=o.big?900:2200;bp.Q.value=.6;
    const ng=C.createGain();ng.gain.value=0;ng.gain.setValueAtTime(v*(o.big?1.4:.35),t);ng.gain.exponentialRampToValueAtTime(.0001,t+(o.big?.22:.05));s.connect(bp);bp.connect(ng);ng.connect(o.dst);s.start(t,Math.random()*1.5);s.stop(t+.3)}
}

/* Madera/bambú hueco: modos no armónicos de decaimiento rápido y un clic seco de contacto. o: dst, rv, t, vol, f, d, nb */
export function madera(C,o){
  const t=o.t,f=o.f||rnd(700,900),v=o.vol==null?.03:o.vol,d=o.d||.12;
  [[1,1,d],[2.45,.4,d*.5],[4.3,.15,d*.3]].forEach(([r,a,dd])=>{
    const os=C.createOscillator(),g=C.createGain();os.type='sine';os.frequency.value=f*r*rnd(.99,1.01);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dd);
    os.connect(g);g.connect(o.dst);if(o.rv)g.connect(o.rv);os.start(t);os.stop(t+dd+.05)});
  if(o.nb){const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*2.2;bp.Q.value=1.2;
    const g=C.createGain();g.gain.value=0;g.gain.setValueAtTime(v*.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.014);s.connect(bp);bp.connect(g);g.connect(o.dst);s.start(t,Math.random()*1.5);s.stop(t+.04)}
}

/* Crujido de madera: fricción de pegar-y-soltar, una tanda de chasquidos irregulares que se espacian. o: dst, t, vol, nb */
export function crujido(C,o){
  const v=o.vol==null?.1:o.vol,N=10+((Math.random()*10)|0);let u=o.t,f=rnd(180,260);
  for(let i=0;i<N;i++){
    const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*rnd(.8,1.3);bp.Q.value=3.5;
    const g=C.createGain(),sw=Math.sin(Math.PI*(i+.5)/N);g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(v*(.4+.6*sw)*rnd(.6,1.2),u+.002);g.gain.exponentialRampToValueAtTime(.0001,u+rnd(.012,.03));
    s.connect(bp);bp.connect(g);g.connect(o.dst);s.start(u,Math.random()*1.5);s.stop(u+.05);
    u+=rnd(.012,.035)*(1+i/N);f*=1.04;
  }
}

/* Voz con formantes: fuente de pulsos (sierra) y dos resonancias que se mueven; sirve para pato, gato y perro. */
export function voz(C,o){
  const t=o.t,T=o.T,sw=C.createOscillator();sw.type='sawtooth';
  o.f0.forEach(([dt,f],i)=>i?sw.frequency.linearRampToValueAtTime(f,t+dt*T):sw.frequency.setValueAtTime(f,t));
  if(o.vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(sw.frequency);l.start(t);l.stop(t+T+.1)}
  const mix=C.createGain(),env=C.createGain();
  [o.f1,o.f2].forEach((F,i)=>{const bp=C.createBiquadFilter();bp.type='bandpass';bp.Q.value=o.q[i];F.forEach(([dt,f],j)=>j?bp.frequency.linearRampToValueAtTime(f,t+dt*T):bp.frequency.setValueAtTime(f,t));
    const gg=C.createGain();gg.gain.value=i?.5:1;sw.connect(bp);bp.connect(gg);gg.connect(mix)});
  if(o.am){const l=C.createOscillator(),lg=C.createGain();mix.gain.value=1-o.am/2;l.frequency.value=o.amHz||70;lg.gain.value=o.am/2;l.connect(lg);lg.connect(mix.gain);l.start(t);l.stop(t+T+.1)}
  if(o.nz&&o.nb){const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=o.nzf||1500;bp.Q.value=.8;const gg=C.createGain();gg.gain.value=o.nz;s.connect(bp);bp.connect(gg);gg.connect(env);s.start(t,Math.random()*1.5);s.stop(t+T+.05)}
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(o.vol,t+(o.att||.015));env.gain.exponentialRampToValueAtTime(.0001,t+T);
  mix.connect(env);env.connect(o.dst);if(o.rv)env.connect(o.rv);sw.start(t);sw.stop(t+T+.05);
}

/* Cuac: raspado (modulación a ~70 Hz) y resonancia nasal; uno a tres, cada uno un poco más bajo. */
export function pato(C,o){
  const n=o.n||(1+((Math.random()*3)|0)),v=o.vol==null?.03:o.vol;let t=o.t;
  for(let k=0;k<n;k++){const f=rnd(300,360)*(1-k*.06),T=rnd(.11,.16);
    voz(C,{dst:o.dst,rv:o.rv,t,T,vol:v*(1-k*.15),f0:[[0,f],[1,f*.72]],f1:[[0,900],[1,1050]],f2:[[0,2300],[1,2000]],q:[2.8,4],am:.7,amHz:rnd(60,80),att:.012});
    t+=rnd(.19,.26)}
}

/* Maullido: voz con vibrato lento y vocal que va de "i" a "a" y a "o"; un poco de aire. o: dst, rv, t, vol, nb */
export function gato(C,o){
  const T=rnd(.5,.62),f=rnd(470,540);
  voz(C,{dst:o.dst,rv:o.rv,nb:o.nb,t:o.t,T,vol:o.vol==null?.035:o.vol,f0:[[0,f],[.3,f*1.55],[1,f*.9]],f1:[[0,450],[.3,900],[1,600]],f2:[[0,2500],[.3,1700],[1,1200]],q:[3,4],vib:[6,9],nz:.05,nzf:2500,att:.08});
}

/* Ladrido lejano: golpe de aire con pulsos graves, dos o tres seguidos que van cayendo de tono. o: dst, rv, t, vol, nb */
export function perro(C,o){
  const n=2+((Math.random()*2)|0),v=o.vol==null?.02:o.vol;let t=o.t;const f=rnd(240,300);
  for(let i=0;i<n;i++){
    voz(C,{dst:o.dst,rv:o.rv,nb:o.nb,t,T:rnd(.15,.2),vol:v*(1-i*.1),f0:[[0,f*1.15*(1-i*.04)],[1,f*.7*(1-i*.04)]],f1:[[0,650],[1,500]],f2:[[0,1500],[1,1100]],q:[2.4,3],nz:.35,nzf:1000,att:.012});
    t+=rnd(.38,.55)}
}

/* Búho: ulular redondo, con segundo armónico, aire y un leve temblor; patrón "uh-hu... uhhh". o: dst, rv, t, vol, nb */
export function buho(C,o){
  const v=o.vol==null?.014:o.vol,f=rnd(400,440);
  [[0,.34,1],[.5,.2,.9],[1.15,.5,1.1]].forEach(([off,d,r],i)=>{
    const tt=o.t+off,fe=f*r*(i===2?.94:1),fl=C.createBiquadFilter();fl.type='lowpass';fl.frequency.value=950;
    const g=C.createGain();g.gain.value=0;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.07);g.gain.exponentialRampToValueAtTime(.0001,tt+d+.15);
    [[1,1],[2,.22]].forEach(([k,a])=>{const os=C.createOscillator(),ag=C.createGain();os.type='sine';ag.gain.value=a;
      os.frequency.setValueAtTime(fe*k*1.02,tt);os.frequency.exponentialRampToValueAtTime(fe*k*(i===2?.86:.93),tt+d);
      const l=C.createOscillator(),lg=C.createGain();l.frequency.value=6;lg.gain.value=fe*k*.006;l.connect(lg);lg.connect(os.frequency);l.start(tt);l.stop(tt+d+.2);
      os.connect(ag);ag.connect(fl);os.start(tt);os.stop(tt+d+.2)});
    if(o.nb){const s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fe*1.4;bp.Q.value=1.2;const ng=C.createGain();ng.gain.value=.22;s.connect(bp);bp.connect(ng);ng.connect(fl);s.start(tt,Math.random()*1.5);s.stop(tt+d+.2)}
    fl.connect(g);g.connect(o.dst);if(o.rv)g.connect(o.rv);
  });
}

/* Variación lenta e irregular de un parámetro (en lugar de una onda seno que se repite igual): cambia de objetivo cada tmin..tmax s. */
export function jitter(C,param,base,depth,tmin,tmax){
  const go=()=>{try{param.setTargetAtTime(Math.max(0,base*(1+rnd(-depth,depth))),C.currentTime,rnd(tmin,tmax)*.5)}catch(e){}setTimeout(go,rnd(tmin,tmax)*1000)};
  setTimeout(go,rnd(0,tmin)*1000);
}

/* Bordón grave (los armónicos van aparte, para que la nota se adivine en un altavoz sin graves): dos voces casi iguales por nota que laten despacio, un poco de aire y un volumen que respira sin repetirse. o: dst, rv, nb, k (volumen) */
export function bordon(C,o){
  const k=o.k==null?1:o.k,lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;lp.Q.value=.3;lp.connect(o.dst);if(o.rv){const s=C.createGain();s.gain.value=.4;lp.connect(s);s.connect(o.rv)}
  [[73.42,.026],[110,.016],[146.83,.009]].forEach(([f,v],i)=>{
    const gn=C.createGain();gn.gain.value=v*k;gn.connect(lp);
    [-1,1].forEach(sg=>{const os=C.createOscillator(),vg=C.createGain();os.type=i?'sine':'triangle';os.frequency.value=f*(1+sg*.0012*(i+1));vg.gain.value=sg<0?1:.25;os.connect(vg);vg.connect(gn);os.start()});   // la segunda voz más baja: el latido es leve, nunca se anula del todo
    jitter(C,gn.gain,v*k,.1,6,13);
  });
  if(o.arm){const h=C.createGain();h.gain.value=o.arm;h.connect(o.dst);[[293.66,.0060],[440,.0046],[587.33,.0022],[880,.0011]].forEach(([f,v],i)=>{const gn=C.createGain();gn.gain.value=v*k;gn.connect(h);[-1,1].forEach(sg=>{const os=C.createOscillator(),vg=C.createGain();os.frequency.value=f*(1+sg*.0008);vg.gain.value=sg<0?1:.3;os.connect(vg);vg.connect(gn);os.start()});jitter(C,gn.gain,v*k,.55,5+i,12+i)})}
  if(o.nb){const nz=C.createBufferSource();nz.buffer=o.nb;nz.loop=true;const b2=C.createBiquadFilter();b2.type='bandpass';b2.frequency.value=180;b2.Q.value=.8;const ng=C.createGain();ng.gain.value=.03*k;nz.connect(b2);b2.connect(ng);ng.connect(lp);nz.start(0,Math.random())}
  return lp;
}

/* Soplo de respiración: una nota fija (sin deslizar el tono) que crece al inhalar o se apaga al exhalar, con aire; tono de shō/shakuhachi suave. o: dst, rv, nb, t, dur, up, f, vol */
export function soplo(C,o){
  const t=o.t,dur=o.dur,f=o.f||220,v=o.vol==null?.05:o.vol,lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(up(o,500,900),t);lp.frequency.linearRampToValueAtTime(up(o,900,500),t+dur);
  const g=C.createGain();g.gain.setValueAtTime(o.up?.0001:v,t);g.gain.exponentialRampToValueAtTime(o.up?v:.0001,t+dur);lp.connect(g);g.connect(o.dst);if(o.rv)g.connect(o.rv);
  [[1,1,-4],[1,.7,5],[2,.18,0],[3,.06,0]].forEach(([k,a,d])=>{const os=C.createOscillator(),ag=C.createGain();os.type=k===1?'triangle':'sine';os.frequency.value=f*k;os.detune.value=d;ag.gain.value=a;
    const l=C.createOscillator(),lg=C.createGain();l.frequency.value=rnd(.3,.6);lg.gain.value=f*k*.0025;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+dur+.2);
    os.connect(ag);ag.connect(lp);os.start(t);os.stop(t+dur+.2)});
  if(o.nb){const s=C.createBufferSource();s.buffer=o.nb;s.loop=true;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=.9;const ng=C.createGain();ng.gain.value=.5;s.connect(bp);bp.connect(ng);ng.connect(lp);s.start(t,Math.random());s.stop(t+dur+.2)}
}
function up(o,a,b){return o.up?a:b}

/* Cascabel del santuario (suzu): un racimo de campanillas metálicas que chocan entre sí con ritmo irregular, y el roce de la cuerda de cáñamo. o: dst, nb, t, vol */
export function suzu(C,o){
  const v=o.vol==null?.03:o.vol,n=6+((Math.random()*3)|0);let u=o.t;
  for(let i=0;i<n;i++){
    campana(C,{dst:o.dst,nb:o.nb,t:u,f:rnd(1900,3100)+(i%3)*rnd(120,260),vol:v*(1-i*.07)*rnd(.7,1.1)});
    u+=rnd(.035,.085)*(1+i*.12);
  }
  campana(C,{dst:o.dst,nb:o.nb,t:o.t+.02,f:rnd(1000,1200),vol:v*.9});
  if(o.nb)for(let i=0;i<6;i++){
    const t=o.t+i*rnd(.05,.09),s=C.createBufferSource();s.buffer=o.nb;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=rnd(3200,5200);bp.Q.value=.9;
    const g=C.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*rnd(.4,.9),t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+rnd(.05,.1));
    s.connect(bp);bp.connect(g);g.connect(o.dst);s.start(t,Math.random()*1.5);s.stop(t+.14);   // roce de la cuerda
  }
}

/* Gota de lluvia sobre un techo de madera o tejas: un golpecito seco y corto, cada uno distinto. o: dst, nb, t, vol */
export function gotaTecho(C,o){
  madera(C,{dst:o.dst,nb:o.nb,t:o.t,f:rnd(520,1500),d:rnd(.025,.05),vol:o.vol==null?.01:o.vol});
}
