// Instrumentos sintetizados "orgánicos" (sin archivos de audio):
//  · koto: cuerda pulsada por modelo físico (Karplus-Strong), con punto de pulsación, caída natural de agudos y "oshide" (empuje que sube el tono).
//  · shakuhachi: soplo con ataque de aire, tono que llega desde abajo, vibrato tardío e irregular y caída de tono al final (meri).
// Todo varía un poco en cada nota (tiempo, volumen, afinación) para que no suene a máquina.
const cache=new Map(),ORDER=[];
const rnd=(a,b)=>a+Math.random()*(b-a);

/* Cuerda: una línea de retardo llena de ruido que se promedia consigo misma; el promedio apaga primero los agudos, como una cuerda real. */
function ksBuffer(C,f,t60,bright){
  const sr=C.sampleRate,N=Math.max(4,Math.round(sr/f)),len=Math.floor(sr*Math.min(2.4,t60+.4)),buf=C.createBuffer(1,len,sr),d=buf.getChannelData(0),b=new Float32Array(N);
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
  return {buf,rate:f/(sr/N)};                                                       // la línea de retardo es entera: se corrige el tono con la velocidad
}

/* Koto. o: dst (destino), rv (envío a reverberación, opcional), f (Hz), t (tiempo), vol, bend (semitonos de oshide; si no se da, a veces), bright 0..1, t60 (s) */
export function koto(C,o){
  const f=o.f,vol=o.vol==null?.1:o.vol,bright=o.bright==null?.55:o.bright,t60=o.t60||2;
  const key=C.sampleRate+'_'+Math.round(f*4)+'_'+bright+'_'+((Math.random()*2)|0);   // dos variantes por nota: nunca suena idéntica
  let e=cache.get(key);
  if(!e){e=ksBuffer(C,f,t60,bright);cache.set(key,e);ORDER.push(key);if(ORDER.length>28)cache.delete(ORDER.shift())}
  const t=o.t+rnd(-.012,.012),s=C.createBufferSource(),g=C.createGain();s.buffer=e.buf;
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
  const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.linearRampToValueAtTime(vol*rnd(.8,1.05),t+dur*.6);g.gain.linearRampToValueAtTime(vol*.7,end);g.gain.linearRampToValueAtTime(0,end+.4);
  os.forEach(({gn})=>gn.connect(g));g.connect(lp);lp.connect(o.dst);if(o.rv)lp.connect(o.rv);
  // soplo: ruido con color cercano al tono, con un golpe de aire al inicio y un susurro que acompaña
  const ns=C.createBufferSource();ns.buffer=o.nb;ns.loop=true;
  const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f*1.7;bp.Q.value=1.4;
  const ng=C.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*.85,t+.04);ng.gain.linearRampToValueAtTime(vol*.3,t+.3);ng.gain.linearRampToValueAtTime(vol*.26,end-.2);ng.gain.linearRampToValueAtTime(0,end+.3);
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
    const g=C.createGain();g.gain.setValueAtTime(o.vol*.28,o.t);g.gain.exponentialRampToValueAtTime(.0001,o.t+.03);s.connect(bp);bp.connect(g);g.connect(o.dst);s.start(o.t,Math.random()*1.5);s.stop(o.t+.05)}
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
  const ng=C.createGain();ng.gain.setValueAtTime(v*.5,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.09);s.connect(bp);bp.connect(ng);ng.connect(lp);s.start(t,Math.random());s.stop(t+.12);
  const s2=C.createBufferSource();s2.buffer=o.nb;const hp=C.createBiquadFilter();hp.type='bandpass';hp.frequency.value=1800;hp.Q.value=1;
  const ng2=C.createGain();ng2.gain.setValueAtTime(v*.12,t);ng2.gain.exponentialRampToValueAtTime(.0001,t+.03);s2.connect(hp);hp.connect(ng2);ng2.connect(o.dst);s2.start(t,Math.random());s2.stop(t+.05);
}
