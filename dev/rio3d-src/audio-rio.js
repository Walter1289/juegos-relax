// Audio del río 3D: mismo paisaje sonoro del río 2D (arroyo burbujeante, bordón, shakuhachi, suzu, koto, campana de templo).
import {hap} from './hap.js';
import {koto,shaku,rana,campana,taiko,gota,madera,pato,voz,bordon,soplo,jitter,suzu} from './instr.js';
import {MEL,tocar} from './melodias.js';
import {TEMAS} from './temas.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SC=[293.66,329.63,349.23,440,466.16,587.33,659.25,698.46,880,932.33];
const rnd=(a,b)=>a+Math.random()*(b-a);
export const A={
  on:true,resume(){if(this.ctx&&this.ctx.state!=='running')this.ctx.resume()},setOn(v){this.on=v;if(this.ctx)this.mute(!v)},
  rain(on,snow){this.setRain(on?1:0,snow)},update(){},scrub(){},
  chime(){this.discover()},lantern(x){hap(9);if(!this.ok())return;this.cap('Nota de linterna');this.next(.17,(x||0)*3,-2)},
  plop(x){if(!this.ok())return;this.cap('Salpicadura');gota(this.ctx,{dst:this.dest((x||0)*4,-3),t:this.ctx.currentTime,vol:.05,nb:this.nbuf,big:true})},
  vol:1,ctx:null,master:null,bus:null,nbuf:null,muted:false,idx:3,
  init(){
    if(this.ctx)return;
    try{
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      const c=new C();this.ctx=c;
      const m=c.createGain();m.gain.value=this.muted?0:.6*this.vol;/* balance final: menos peso por debajo de 220 Hz, que un teléfono no reproduce y en audífonos tapa, y más presencia entre 700 y 2500 Hz */
      const ls=c.createBiquadFilter(),pk=c.createBiquadFilter(),chico=matchMedia('(max-width:520px),(max-height:520px)').matches;ls.type='lowshelf';ls.frequency.value=220;ls.gain.value=chico?-8:-4;pk.type='peaking';pk.frequency.value=1300;pk.Q.value=.6;pk.gain.value=chico?5:3;const sube=c.createGain();sube.gain.value=chico?1.75:1.3;m.connect(ls);ls.connect(pk);pk.connect(sube);   /* se recupera el volumen que quitan los graves */
      window.UX?UX.out(c,sube):sube.connect(c.destination);this.master=m;
      const bus=c.createGain();bus.gain.value=1;bus.connect(m);this.bus=bus;
      const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);
      for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
      this.nbuf=nb;
      // reverberación sencilla (impulso de ruido que decae)
      const rl=Math.floor(c.sampleRate*2.8),rb=c.createBuffer(2,rl,c.sampleRate);
      for(let ch=0;ch<2;ch++){const d=rb.getChannelData(ch);for(let i=0;i<rl;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/rl,2.6)}
      const cv=c.createConvolver();cv.buffer=rb;const wet=c.createGain();wet.gain.value=.38;bus.connect(cv);cv.connect(wet);wet.connect(m);
      // agua
      const w=this.noise(0,.37),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;
      const wg=c.createGain();wg.gain.value=.07;
      jitter(c,wg.gain,.07,.55,4,9);
      w.connect(lp);lp.connect(wg);wg.connect(m);
      const w2=this.noise(0,1.5),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.7;
      const g2=c.createGain();g2.gain.value=.02;w2.connect(bp);bp.connect(g2);g2.connect(m);
      // Arroyos en cada orilla (sonido espacial HRTF): suenan más fuerte del lado al que te acercas
      this.bk={};this.bkx={'-1':-4,'1':4};
      [-1,1].forEach(side=>{
        const pn=this.panner(side*4,0,0,2,.6);pn.connect(m);this.bk[side]=pn;
        [[520,2,.7,.05],[1250,3,1.3,.03],[2600,4,2.1,.014]].forEach(([f,q,lf,v],i)=>{
          const n=this.noise(Math.random()*1.8,f<800?.71:f<1900?1.07:1.52),b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;
          const gn=c.createGain();gn.gain.value=v;jitter(c,gn.gain,v,.7,.9/lf,1.8/lf);
          n.connect(b);b.connect(gn);gn.connect(pn);
        });
      });
      const blip=()=>{
        if(!this.ctx)return;
        if(this.ok()&&Math.random()<.75){
          const side=Math.random()*(Math.abs(this.bkx['-1'])+Math.abs(this.bkx['1']))<Math.abs(this.bkx['1'])?-1:1;
          const t=c.currentTime,o=c.createOscillator(),gn=c.createGain(),f=Math.random()<.25?rnd(220,450):rnd(450,1100);
          const pn=this.bk[side];   // panner permanente de cada orilla (no se crea uno por gota)
          o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*rnd(1.4,2),t+.07);
          gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(rnd(.01,.026),t+.012);gn.gain.exponentialRampToValueAtTime(.0001,t+(f<450?.18:.1));
          o.connect(gn);gn.connect(pn);o.start(t);o.stop(t+.22);
        }
        setTimeout(blip,Math.random()<.7?rnd(50,150):rnd(350,1500));
      };blip();
      // Cascadita: ruido que se acerca por delante cuando te aproximas al lugar
      const wn=this.noise(Math.random()*1.5,1.21),wh=c.createBiquadFilter();wh.type='highpass';wh.frequency.value=380;
      const wl=c.createBiquadFilter();wl.type='lowpass';wl.frequency.value=4200;
      const wgn=c.createGain();wgn.gain.value=0;const wpn=this.panner(0,0,-30,2,.5);
      wn.connect(wh);wh.connect(wl);wl.connect(wgn);wgn.connect(wpn);wpn.connect(m);this.wfG=wgn;this.wfP=wpn;
      // Llovizna estéreo: dos canales decorrelacionados + gotas sueltas en posiciones al azar
      this.rgs=[];
      [[-.75,3200],[.75,3600]].forEach(([pan,hf])=>{
        const sp=c.createStereoPanner();sp.pan.value=pan;sp.connect(m);
        const r1=this.noise(Math.random()*1.8,2.94),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=hf;
        const rg=c.createGain();rg.gain.value=0;r1.connect(hp);hp.connect(rg);rg.connect(sp);this.rgs.push([rg,.07]);
        const r2=this.noise(Math.random()*1.8,1.29),bp2=c.createBiquadFilter();bp2.type='bandpass';bp2.frequency.value=1500;bp2.Q.value=.6;
        const rg2=c.createGain();rg2.gain.value=0;r2.connect(bp2);bp2.connect(rg2);rg2.connect(sp);this.rgs.push([rg2,.035]);
      });
      this.rainLvl=0;
      const dropT=()=>{
        if(!this.ctx)return;
        if(this.ok()&&this.rainLvl>.2){
          const t=c.currentTime,pn=(this._rp||(this._rp=[0,1,2,3,4].map(()=>{const q=this.panner(rnd(-4,4),rnd(0,1),rnd(-4,1),1.5,.7,true);q.connect(m);return q})))[(Math.random()*5)|0];
          gota(c,{dst:pn,t,vol:.02*this.rainLvl,f:rnd(900,1800),nb:this.nbuf});
        }
        setTimeout(dropT,rnd(70,260));
      };dropT();
      this.music();this.padInit();
    }catch(e){this.ctx=null}
  },
  setRain(r,snow){if(!this.rgs)return;if(r>.5)this.cap(snow?'Nevada suave':'Lluvia suave');this.rainLvl=snow?0:r;const t=this.ctx.currentTime,k=snow?.22:1;this.rgs.forEach(([g,v])=>g.gain.setTargetAtTime(r*v*k,t,snow?1.4:.6))},   // nieve: solo un siseo muy suave, sin gotas
  ok(){return this.ctx&&this.ctx.state==='running'},
  breathTone(up,dur){
    if(!this.ok())return;soplo(this.ctx,{dst:this.bus,nb:this.nbuf,t:this.ctx.currentTime,dur,up,f:220,vol:.06});
  },
  noise(off,k){const c=this.ctx;if(window.UX&&UX.pinkSrc){const g=UX.pinkSrc(c,k);g.start(0,(off||0)*3);return g}const s=c.createBufferSource();s.buffer=this.nbuf;s.loop=true;s.start(0,off||0);return s},
  panner(x,y,z,ref,roll,now){
    const p=this.ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=ref||2;p.rolloffFactor=roll==null?.6:roll;
    if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);
    return p;
  },
  setPos(p,x,y,z){
    if(p.positionX){const t=this.ctx.currentTime;p.positionX.setTargetAtTime(x,t,.2);p.positionY.setTargetAtTime(y,t,.2);p.positionZ.setTargetAtTime(z,t,.2)}else p.setPosition(x,y,z);
  },
  dest(x,z){if(x==null)return this.bus;const zz=z==null?-1.5:z,key=Math.round(x*2)+'|'+Math.round(zz),C=this._dc||(this._dc=new Map());let p=C.get(key);if(!p){p=this.panner(Math.round(x*2)/2,0,Math.round(zz),2,.6);p.connect(this.bus);C.set(key,p)}return p},   // panners reutilizados: un HRTF por posición, no uno por nota
  space(ox,hw,dz){
    if(!this.ctx)return;
    const L=Math.max(.9,(hw+ox)/40),R=Math.max(.9,(hw-ox)/40);
    this.bkx['-1']=-L;this.bkx['1']=R;this.setPos(this.bk[-1],-L,0,0);this.setPos(this.bk[1],R,0,0);
    if(dz==null||dz<-300){this.wfG.gain.setTargetAtTime(0,this.ctx.currentTime,.4)}
    else{
      const u=Math.max(0,Math.min(1,1-Math.abs(dz)/1500));if(u>.45)this.cap('Cascada cercana');
      this.wfG.gain.setTargetAtTime(.34*Math.pow(u,1.5),this.ctx.currentTime,.4);
      this.setPos(this.wfP,-ox/40,0,-dz/40);
    }
  },
  pluck(f,vol,when,x,z,bend,bright){
    if(!this.ok())return;const c=this.ctx;
    koto(c,{dst:this.dest(x,z),f,t:when||c.currentTime,vol:vol*.8,bend,bright:bright||.72});   // koto de cuerda pulsada (modelo físico, ver instr.js)
  },
  flute(f,t,dur,vol,x,z){
    if(!this.ok())return;
    shaku(this.ctx,{dst:this.dest(x,z),nb:this.nbuf,f,t,dur,vol});   // shakuhachi con soplo (ver instr.js)
  },
  drum(t,vol,p){
    if(!this.ok()||this.zenK||(window.UX&&UX.quiet))return;
    taiko(this.ctx,{dst:this.bus,nb:this.nbuf,t,vol:vol*.42,p});   // tambor de piel con membrana y golpe de palillo (ver instr.js)
  },
  bell(f,t,vol,long,x,z){
    if(!this.ok())return;campana(this.ctx,{dst:this.dest(x,z),f,t,vol,long,nb:this.nbuf});   // parciales inarmónicos, pareja que late y golpe de badajo
  },
  next(vol,x,z){this.idx=clamp(this.idx+Math.floor(Math.random()*4)-1,3,SC.length-1);this.bell(SC[this.idx]*(Math.random()<.5?1:2),this.ctx?this.ctx.currentTime:0,vol*.9,false,x,z)},
  /* un paso: hierba o tierra (0), piedra (1) o madera (2), tatami (3). Muy suave; cada pie, a su lado */
  paso(t,side){if(!this.ok()||!this.nbuf)return;const c=this.ctx,pn=this.panner(side*.35,-1.5,-.3,1.5,.8),s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain(),n=c.currentTime,r=.85+Math.random()*.3;pn.connect(this.master);s.buffer=this.nbuf;bp.type=t>1?'lowpass':'bandpass';bp.frequency.value=[620,1150,260,340][t]*r;bp.Q.value=[.6,1.1,1.2,.5][t];
    const v=[.045,.034,.10,.045][t]*r,d=[.17,.085,.13,.11][t];g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+(t?.006:.03));g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(bp);bp.connect(g);g.connect(pn);s.start(n,Math.random());s.stop(n+d+.03)},
  paddle(side){
    if(!this.ok())return;const c=this.ctx,pn=this.panner((side||0)*1.1,-.3,-.4,1.5,.8);pn.connect(this.master);
    const s=c.createBufferSource();s.buffer=this.nbuf;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900+Math.random()*500;bp.Q.value=.9;
    const gn=c.createGain(),t=c.currentTime;
    gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.14,t+.05);gn.gain.exponentialRampToValueAtTime(.0001,t+.4);
    s.connect(bp);bp.connect(gn);gn.connect(pn);s.start(t,Math.random());s.stop(t+.45);
    for(let i=0;i<3;i++)gota(c,{dst:pn,t:t+.18+i*rnd(.07,.16),vol:rnd(.012,.024),f:rnd(500,900),nb:this.nbuf});   // gotas que escurre el remo
  },
  papiro(){
    if(!this.ok()||(window.UX&&UX.quiet))return;const c=this.ctx,t=c.currentTime+.02,d=this.dest();
    const n=this.noise(Math.random(),1.1),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.setValueAtTime(1900,t);f.frequency.linearRampToValueAtTime(3300,t+.4);f.Q.value=.9;
    g.gain.setValueAtTime(0,t);for(let i=0;i<7;i++){const u=t+.03+i*.055;g.gain.linearRampToValueAtTime(.012+Math.random()*.02,u);g.gain.linearRampToValueAtTime(.002,u+.03)}g.gain.linearRampToValueAtTime(0,t+.5);
    n.connect(f);f.connect(g);g.connect(d);if(n.stop)n.stop(t+.55);
    madera(c,{dst:d,t:t+.6,f:95,d:.22,vol:.075,nb:this.nbuf});   // sello de madera
  },
  bump(v=.6,dir=0){
    hap(v>.5?22:12);if(!this.ok())return;this.cap('Golpe suave de la canoa');const c=this.ctx,t=c.currentTime,pn=this.panner((dir||0)*1.3,-.3,0,1.5,.8);pn.connect(this.master);
    madera(c,{dst:pn,t,f:78,d:.32,vol:.2*v,nb:this.nbuf});   // casco de madera contra la orilla
  },
  discover(){hap([14,70,14]);if(!this.ok())return;this.cap('Nota de linterna');const t=this.ctx.currentTime;[0,3,5,6].forEach((i,j)=>this.pluck(SC[i],.12,t+j*.2));this.bell(SC[8],t+.9,.07)},
  /* mojón del camino: frase breve de koto que sube y una campana suave; n cambia la altura para que no suene siempre igual */
  milestone(n){hap([10,60,10]);if(!this.ok())return;this.cap('Koto y campana');const t=this.ctx.currentTime+.05,b=Math.max(0,Math.min(3,n|0));for(let j=0;j<5;j++)this.pluck(SC[Math.min(9,b+j)],.08,t+j*.24,0,-2);this.bell(146.83*(b%2?1.5:1),t+1.4,.06,true,0,-8)},
  music(){
    const c=this.ctx;
    bordon(c,{dst:this.bus,nb:this.nbuf,arm:1});   // bordón grave orgánico (ver instr.js)
    // taiko: compás lento de 8 pasos con silencios
    let step=0;
    const drums=()=>{
      if(!this.ctx)return;
      if(this.ok()){
        const t=c.currentTime+.05,p=step%8,rest=((step>>3)%4)===3;
        if(!rest){
          if(p===0){this.drum(t,.34,1);this.cap('Tambor lejano')}else if(p===3)this.drum(t,.12,1.35);else if(p===5)this.drum(t,.16,1.15);else if(p===6&&Math.random()<.4)this.drum(t,.09,1.45);
        }else if(p===0)this.drum(t,.12,.9);
        step++;
      }
      setTimeout(drums,950);
    };setTimeout(drums,3000);
    // campanillas (suzu) y koto ocasional
    const bells=()=>{
      if(!this.ctx)return;
      if(this.ok()){this.cap('Campanillas');
        const t=c.currentTime+.05,k=SC[5+Math.floor(Math.random()*5)];
        this.bell(k,t,.045,false,rnd(-5,5),rnd(-5,-1));if(Math.random()<.5)this.bell(SC[5+Math.floor(Math.random()*5)],t+rnd(.18,.4),.035,false,rnd(-5,5),rnd(-5,-1));
      }
      setTimeout(bells,rnd(3500,8000));
    };setTimeout(bells,2500);
    this.melodias();   // koto y shakuhachi tocan el tema del lugar (melodias.js)
    this.temas();      // canción protagonista de cada lugar: crece al acercarte, culmina al llegar o bajar, se apaga al alejarte (temas.js)
    this.asmr();       // microsonidos íntimos cerca del oído durante la navegación
    // campana de templo, muy de vez en cuando
    const temple=()=>{if(!this.ctx)return;if(this.ok()){this.cap('Campana de templo');this.bell(146.83,c.currentTime+.05,.08,true,rnd(-6,6),-8)}setTimeout(temple,rnd(35000,55000))};setTimeout(temple,16000);
  },
  /* ASMR de navegación: sonidos pequeños y cercanos, alrededor de la cabeza (oído izquierdo y derecho), muy suaves y distintos cada vez:
     agua que lame el casco, gotas del remo, tic de madera, roce de cuerda, hojas de bambú y cañas. Ritmo lento; se calla en meditación o en modo tranquilo. */
  asmr(){
    const c=this.ctx,POS=[[-.7,0,.1],[.7,0,.1],[-.45,-.2,-.4],[.45,-.2,-.4],[-.9,.15,.5],[.9,.15,.5]];
    const near=()=>{const P=this._ap||(this._ap=POS.map(([x,y,z])=>{const p=this.panner(x,y,z,.6,1.2);p.connect(this.master);return p}));return P[(Math.random()*P.length)|0]};
    const rustle=(dst,t,dur,f,v)=>{   // roce suave: aire entre hojas o tela (ruido que sube y baja despacio)
      const s=c.createBufferSource();s.buffer=this.nbuf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=.8;
      const g=c.createGain();g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.4);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      const sp=c.createStereoPanner?c.createStereoPanner():null;
      if(sp){sp.pan.setValueAtTime(rnd(-.8,.8),t);sp.pan.linearRampToValueAtTime(rnd(-.8,.8),t+dur);s.connect(bp);bp.connect(g);g.connect(sp);sp.connect(this.master)}else{s.connect(bp);bp.connect(g);g.connect(dst)}
      s.start(t,Math.random()*1.5);s.stop(t+dur+.05)};
    const go=()=>{
      if(!c)return;let wait=rnd(1400,3600);
      if(this.ok()&&!this.zenK&&!(window.UX&&UX.quiet)&&Math.random()>=Math.min(.85,((this.tema&&this.tema.I)||0)*1.1)){
        const t=c.currentTime+.02,m=this.mood||{},sp=Math.min(3,Math.max(.2,(this.speed==null?1.2:this.speed)/1.2)),K=Math.random();
        if(K<.3){   // el agua lame el casco
          const d=near(),s=c.createBufferSource();s.buffer=this.nbuf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=rnd(450,900);bp.Q.value=1.1;
          const g=c.createGain();g.gain.value=0;const D=rnd(.18,.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045*Math.min(1.4,.6+sp*.4),t+D*.35);g.gain.exponentialRampToValueAtTime(.0001,t+D);
          s.connect(bp);bp.connect(g);g.connect(d);s.start(t,Math.random()*1.5);s.stop(t+D+.05);this.cap('Agua contra la canoa');
        }else if(K<.5){   // gotas del remo
          const d=near();for(let i=0,n=2+((Math.random()*3)|0);i<n;i++)gota(c,{dst:d,t:t+i*rnd(.09,.22),vol:rnd(.012,.026),f:rnd(450,950),nb:this.nbuf});this.cap('Gotas');
        }else if(K<.64){   // la madera de la canoa, apenas un tic
          madera(c,{dst:near(),t,f:rnd(170,300),d:rnd(.05,.1),vol:rnd(.015,.03),nb:this.nbuf});this.cap('Madera de la canoa');
        }else if(K<.78){   // roce de cuerda y tela
          rustle(this.master,t,rnd(.5,1),rnd(3200,5200),rnd(.012,.022));this.cap('Roce de cuerda');
        }else if(m.lm===8||K<.9){   // hojas de bambú movidas por el aire, y a veces una caña que choca
          rustle(this.master,t,rnd(1.2,2.4),rnd(2200,3800),rnd(.012,.026));this.cap('Hojas de bambú');
          if(m.lm===8&&Math.random()<.5)madera(c,{dst:near(),t:t+rnd(.3,1.4),f:rnd(380,520),d:rnd(.25,.45),vol:rnd(.02,.04),nb:this.nbuf,rv:null});
          wait=rnd(1200,3000);
        }else{   // un gotear largo, como si algo escurriera
          const d=near();for(let i=0;i<4;i++)gota(c,{dst:d,t:t+i*rnd(.35,.8),vol:rnd(.01,.02),f:rnd(520,820),nb:this.nbuf});
        }
        wait=wait/(.6+.4*sp);
      }
      setTimeout(go,wait);
    };setTimeout(go,3000);
  },
  /* Melodías por lugar (melodias.js): cada cierto tiempo suena una frase del tema del lugar más cercano; entre lugares, el tema del río. De noche, más despacio y más suave. */
  melodias(){
    const env={
      koto:(f,t,vol,x,bend,br)=>{this.cap('Koto');this.pluck(f,vol*1.55,t,x,-2,bend,br)},
      shaku:(f,t,dur,vol,x)=>{this.cap('Flauta shakuhachi');this.flute(f,t,dur,vol*1.2,x,-2.5)}
    },st={};let par=0;
    const go=()=>{
      if(!this.ctx)return;let wait=15000;
      if(this.espera>this.ctx.currentTime)wait=(this.espera-this.ctx.currentTime)*1000+1500;   /* el barquero está tocando: se le escucha */
      else if(this.ok()&&!this.zenK&&!(window.UX&&UX.quiet)&&!(this.tema&&this.tema.I>.1)){
        const m=this.mood||{},night=m.el!=null&&m.el<-.05,hora=night?'r3':m.el>.35?'r1':'r2',lugar=m.lm!=null&&m.lm>=0&&MEL[m.lm]?m.lm:-1;
        /* en camino se turnan: la hora del día, una frase del lugar más cercano, otra vez la hora y el tema del río */
        const lm=par?this._ul:[hora,lugar,hora,-1][(this._cam=(this._cam==null?-1:this._cam)+1)%4],mel=MEL[lm];
        this._ul=lm;const i=st[lm]=((st[lm]==null?-1:st[lm])+1)%mel.f.length;
        const d=tocar(env,mel,mel.f[i],{t0:this.ctx.currentTime+.3,tempo:night?.9:1,vol:night?.85:1,ac:mel.i==='s'?0:Math.random()<.75});
        /* a menudo una segunda frase contesta a la primera tras un respiro; después, silencio de verdad */
        par=par?0:Math.random()<.5?1:0;wait=(d+(par?rnd(2.5,4.5):rnd(mel.gap[0],mel.gap[1])*.8))*1000;
      }
      setTimeout(go,wait);
    };setTimeout(go,4500);
  },
  /* Canción protagonista de cada lugar (temas.js). Un compás a la vez, con un compás de adelanto: la intensidad sale de la distancia al lugar (this.lmD, que
     pone el HUD; vale 0 mientras estás a pie o dentro de un lugar, así el tema se queda en su clímax). Mientras suena, se callan las melodías suaves y casi todo el ASMR. */
  temas(){
    const c=this.ctx,env={
      koto:(f,t,vol,x,bend)=>{this.cap('Koto');this.pluck(f,vol*1.45,t,x,-2,bend)},
      shaku:(f,t,dur,vol,x)=>{this.cap('Flauta shakuhachi');this.flute(f,t,dur,vol,x,-2.5)},
      drum:(t,vol,p)=>{this.cap('Tambor taiko');this.drum(t,vol,p)},
      bell:(f,t,vol,long,x,z)=>this.bell(f,t,vol,long,x,z),
      wood:(t,vol,f)=>{if(this.ok())madera(c,{dst:this.dest(rnd(-1.2,1.2),-2),t,f,d:rnd(.22,.4),vol,nb:this.nbuf,rv:null})},
      drop:(t,vol,f)=>{if(this.ok())gota(c,{dst:this.dest(rnd(-2.5,2.5),-2),t,vol,f,nb:this.nbuf})}
    },st={};let nextT=0,bar=0,lmP=null;
    const go=()=>{
      if(!this.ctx)return;let wait=1500;
      const now=c.currentTime,m=this.mood||{},def=this.ok()&&!this.zenK&&!(window.UX&&UX.quiet)?TEMAS[m.lm]:null;
      if(def){
        /* el tema empieza a unos 110 m y se apaga a otros tantos: así en medio del tramo hay sitio para las melodías del camino y para el silencio */
        const a=def.arco(this.lmD==null?1e9:this.lmD*2.2);this.tema={I:a.I};
        if(a.I>.03){
          if(lmP!==m.lm||nextT<now-1){lmP=m.lm;bar=0;nextT=now+.2;for(const k in st)delete st[k]}   // tema nuevo: empieza de cero
          if(nextT<now+1.6){const dur=def.bar(env,Math.max(nextT,now+.05),bar++,a,st);nextT=Math.max(nextT,now+.05)+dur}
          wait=Math.max(250,Math.min(1500,(nextT-now-1.3)*1000));
        }else{lmP=null}
      }else{this.tema={I:0};lmP=null}
      setTimeout(go,wait);
    };setTimeout(go,5000);
  },
  /* Capa musical lenta: acordes de escala hirajoshi (re) que cambian con la hora, el lugar y la estación */
  padInit(){
    const c=this.ctx,f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=800;f.Q.value=.4;
    const pg=c.createGain();pg.gain.value=0;f.connect(pg);pg.connect(this.bus);
    const vs=[];for(let i=0;i<4;i++){
      const a=c.createOscillator(),b=c.createOscillator(),ga=c.createGain(),gb=c.createGain(),l=c.createOscillator(),lg=c.createGain();
      a.type='sine';b.type='sawtooth';b.detune.value=(i%2?7:-7);ga.gain.value=.5;gb.gain.value=.16;
      jitter(c,ga.gain,.5,.5,5,13);
      a.connect(ga);b.connect(gb);ga.connect(f);gb.connect(f);a.start();b.start();l.start();
      {const dl=c.createOscillator(),dg=c.createGain();dl.frequency.value=.05+i*.023;dg.gain.value=6;dl.connect(dg);dg.connect(a.detune);dg.connect(b.detune);dl.start()}   // la afinación respira, como un órgano de boca (shō)
      vs.push([a,b]);
    }
    {const nz=c.createBufferSource();nz.buffer=this.nbuf;nz.loop=true;const nbp=c.createBiquadFilter();nbp.type='bandpass';nbp.frequency.value=420;nbp.Q.value=.7;const ngp=c.createGain();ngp.gain.value=.05;
      const nl=c.createOscillator(),nlg=c.createGain();nl.frequency.value=.11;nlg.gain.value=.03;nl.connect(nlg);nlg.connect(ngp.gain);nz.connect(nbp);nbp.connect(ngp);ngp.connect(f);nz.start(0,Math.random());nl.start()}   // aliento
    this.pad={f,pg,vs,ch:0,t0:0};this.mood={el:.5,lm:-1,sn:0};this.padChord(true);
    const tick=()=>{if(!this.ctx)return;if(this.ok())this.padChord();setTimeout(tick,15000+Math.random()*4000)};setTimeout(tick,9000);
  },
  setMood(el,lm,sn){this.mood={el,lm,sn};if(this.pad&&this.ok())this.padFilter()},
  padFilter(){
    const m=this.mood,f=this.pad.f,t=this.ctx.currentTime,day=Math.max(0,Math.min(1,m.el*1.6));
    let cut=700+day*900,gain=.045+(1-day)*.012;
    if(m.lm===6)cut+=500;if(m.lm===5){cut-=120;gain*=1.2}if(m.lm===2)gain*=1.1;
    f.frequency.setTargetAtTime(cut,t,2.5);this.pad.pg.gain.setTargetAtTime(this.muted?0:gain*this.vol,t,2);
  },
  padChord(first){
    const c=this.ctx,m=this.mood,p=this.pad,t=c.currentTime,D=146.83;
    const day=[[0,7,14,19],[0,7,12,15],[-4,3,7,12],[0,7,14,15]],dusk=[[0,7,12,15],[-4,3,7,12],[0,3,7,12],[-4,0,7,15]],night=[[-12,-5,0,7],[-12,-4,3,7],[-12,0,7,12],[-12,-5,3,7]];
    const set=m.el>.35?day:m.el>-.05?dusk:night;p.ch=(p.ch+1+(Math.random()<.3?1:0))%set.length;
    let ch=set[p.ch].slice();
    if(m.lm===3||m.lm===7)ch[3]=ch[3]+12;       // sakura/casa de té: voz alta y cálida
    if(m.lm===8)ch=[ch[0],ch[0]+7,ch[0]+14,ch[0]+19]; // bambú: quintas huecas
    if(m.lm===5)ch=[-12,-5,0,7];                 // templo: grave solemne
    if(m.lm===6)ch=ch.map((x,i)=>i>1?x+12:x);    // cascada: aire
    const sh=m.sn===3?-2:m.sn===2?-1:0;          // estación: invierno más grave
    p.vs.forEach(([a,b],i)=>{const fr=D*Math.pow(2,(ch[i]+sh)/12);a.frequency.setTargetAtTime(fr,t,first?.01:3.2);b.frequency.setTargetAtTime(fr*1.002,t,first?.01:3.2)});
    this.padFilter();
  },
  boom(x){if(!this.ok()||(window.UX&&UX.quiet))return;this.cap('Fuegos artificiales');const c=this.ctx,t=c.currentTime,d=this.dest((x||0)*5,-9);
    taiko(c,{dst:d,nb:this.nbuf,t,vol:.2,p:.55});   // trueno sordo de la pólvora
    for(let i=0;i<16;i++){const u=t+.5+Math.pow(Math.random(),1.6)*1.2,s=c.createBufferSource();s.buffer=this.nbuf;const hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=rnd(2500,5500);hp.Q.value=1.2;
      const ng=c.createGain();ng.gain.setValueAtTime(0,u);ng.gain.linearRampToValueAtTime(rnd(.008,.022)*(1-(u-t-.5)/1.6),u+.002);ng.gain.exponentialRampToValueAtTime(.0001,u+rnd(.02,.06));s.connect(hp);hp.connect(ng);ng.connect(d);s.start(u,Math.random());s.stop(u+.1)}   // chisporroteo de chispas
    hap(8)},
  /* rugido del dragón: ruido grave filtrado con barrido descendente + retumbo */
  roar(){if(!this.ok()||(window.UX&&UX.quiet))return;hap([30,60,30,90,40]);this.cap('Rugido del dragón');const c=this.ctx,t=c.currentTime,d=this.dest(0,-12);
    voz(c,{dst:d,nb:this.nbuf,t,T:2.3,vol:.12,att:.3,f0:[[0,70],[.22,110],[1,48]],f1:[[0,300],[.22,800],[1,250]],f2:[[0,700],[.22,1400],[1,500]],q:[2.2,2.5],am:.8,amHz:28,vib:[5,3],nz:.25,nzf:450})},
  onCap:null,
  cap(k){if(!this.onCap)return;const n=performance.now(),l=this._cl||(this._cl={}),gap={'Golpe suave de la canoa':1500,'Fuegos artificiales':1500,'Salpicadura':9000,'Lluvia suave':40000,'Cascada cercana':30000,'Cascabel del santuario':1500,'Tambor taiko':20000,'Campana del bosque':3000}[k]||9000;if(l[k]&&n-l[k]<gap)return;l[k]=n;this.onCap(k)},
  mute(on){this.muted=on;if(this.master)this.master.gain.setTargetAtTime(on?0:.6*this.vol,this.ctx.currentTime,.05);if(this.pad)this.padFilter()},
  croak(x){if(!this.ok())return;this.cap('Croar de rana');rana(this.ctx,{dst:this.dest((x||0)*4,-3),t:this.ctx.currentTime,vol:.02})},
  quack(x){if(!this.ok())return;this.cap('Cuac de pato');pato(this.ctx,{dst:this.dest((x||0)*4,-3),t:this.ctx.currentTime,vol:.09})},
  flap(x){hap([6,40,6,40,6]);if(!this.ok())return;this.cap('Aleteo de garza');const c=this.ctx,t=c.currentTime,d=this.dest((x||0)*4,-3),s=c.createBufferSource();s.buffer=this.nbuf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=700;bp.Q.value=.8;const g=c.createGain();g.gain.setValueAtTime(0,t);
    let u=0;for(let i=0;i<5;i++){u+=.13+Math.random()*.07;g.gain.linearRampToValueAtTime(.05*rnd(.65,1.1)*(1-i*.08),t+u+.04);g.gain.linearRampToValueAtTime(.006,t+u+.13);bp.frequency.setValueAtTime(rnd(550,900),t+u)}g.gain.linearRampToValueAtTime(0,t+u+.2);s.connect(bp);bp.connect(g);g.connect(d);s.start(t,Math.random());s.stop(t+1.3)},
  /* cuenco zen: parciales inarmónicos en parejas levemente desafinadas (batido lento) y cola larga */
  bowl(f,vol,x,z){if(!this.ok())return;const c=this.ctx,t=c.currentTime+.03,d=this.dest(x,z);
    [[1,1,11],[2.71,.34,7],[5.15,.12,4]].forEach(([k,a,D])=>{for(const dd of[-.35,.35]){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=(f*k+dd*k)*rnd(.998,1.002);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a*.5,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+D);o.connect(g);g.connect(d);o.start(t);o.stop(t+D+.1)}});
    {const s=c.createBufferSource();s.buffer=this.nbuf;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=Math.min(f*3,4000);bp.Q.value=1.4;const ng=c.createGain();ng.gain.setValueAtTime(vol*.4,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.03);s.connect(bp);bp.connect(ng);ng.connect(d);s.start(t,Math.random()*1.5);s.stop(t+.06)}   // golpe de maza
  },
  /* la gran campana del templo, tocada por el jugador */
  gong(){hap([20,80,12]);if(!this.ok())return;this.cap('Campana de templo');const t=this.ctx.currentTime+.02;this.bell(110,t,.2,true,0,-2);this.bell(73.42,t,.16,true,0,-2);this.bowl(220,.05,0,-2)},
  /* ambiente de meditación en tierra: 0 apagado · 1 templo (cuencos graves) · 2 plaza · 3 casa de té (con koto suelto) */
  zen(kind){this.zenK=kind||0;if(this._zt||!kind)return;const F=[146.83,174.61,196,220,261.63,293.66];
    const tick=()=>{this._zt=0;if(!this.zenK||!this.ctx)return;
      if(this.ok()){this.cap('Cuencos y campanas zen');const k=this.zenK,f=F[(Math.random()*F.length)|0]*(k===1?1:2);this.bowl(f,k===1?.09:.06,rnd(-3,3),rnd(-4,-1));
        if(Math.random()<.45)this.bell(f*(Math.random()<.5?3:4),this.ctx.currentTime+rnd(1.5,3.5),.03,false,rnd(-4,4),-3);
        if(k===3&&Math.random()<.6){const t=this.ctx.currentTime+rnd(4,6),b=(Math.random()*4)|0;[0,2,4].forEach((i,j)=>this.pluck(SC[Math.min(SC.length-1,b+i)],.07,t+j*.55,rnd(-2,2),-2))}}
      this._zt=setTimeout(tick,rnd(7000,12000))};this._zt=setTimeout(tick,1200)},
  /* cascabel del santuario (suzu): ráfaga de campanillas metálicas muy cortas y un roce de cuerda */
  suzu(){hap([8,30,8,30,8]);if(!this.ok())return;this.cap('Cascabel del santuario');suzu(this.ctx,{dst:this.dest(0,-2),nb:this.nbuf,t:this.ctx.currentTime+.03,vol:.03})},
  /* campana de bronce del bosque (kane): más alta y clara que la del templo, con cola larga */
  kane(){hap([14,70,10]);if(!this.ok())return;this.cap('Campana del bosque');const t=this.ctx.currentTime+.02;this.bell(164.81,t,.2,true,rnd(-1,1),-3);this.bell(246.94,t+.04,.09,true,0,-3);this.bowl(329.63,.035,0,-3)},
  /* arroyo que corre sin parar (agua del santuario): capas de ruido filtrado con borbotones lentos; se acerca o aleja según la distancia (d en metros) y se escucha por el lado donde está (pan en -1..1) */
  brook(on,d,pan){
    if(!this.ctx)return;const c=this.ctx,t=c.currentTime;
    if(on&&!this._brk){
      const out=c.createGain();out.gain.value=0;const pn=c.createStereoPanner?c.createStereoPanner():null;if(pn){out.connect(pn);pn.connect(this.master)}else out.connect(this.master);
      const lay=[[480,.9,.09,.31,.71],[1100,1.6,.07,.47,1.07],[2300,2.2,.045,.83,1.52],[4200,1.4,.02,1.3,1.52]],nodes=[];
      lay.forEach(([f,q,v,lf,k])=>{const n=this.noise(Math.random()*1.8,k),b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;
        const gn=c.createGain();gn.gain.value=v;jitter(c,gn.gain,v,.55,.9/lf,1.8/lf);
        const l2=c.createOscillator(),l2g=c.createGain();l2.frequency.value=lf*.37;l2g.gain.value=f*.18;l2.connect(l2g);l2g.connect(b.frequency);l2.start();
        n.connect(b);b.connect(gn);gn.connect(out);nodes.push(n,l2)});
      this._brk={out,pn,nodes};
      /* gotas y borbotones sueltos, siempre un poco distintos */
      const plip=()=>{if(!this._brk)return;if(this.ok()&&this._brk.on&&Math.random()<.8){gota(c,{dst:out,t:c.currentTime,vol:rnd(.008,.022)*(this._brk.lvl||0)*3,f:rnd(500,1500),nb:this.nbuf})}
        this._brk.pt=setTimeout(plip,rnd(180,900))};this._brk.pt=setTimeout(plip,400)}
    const B=this._brk;if(!B)return;B.on=!!on;
    if(!on){B.out.gain.setTargetAtTime(0,t,.8);B.lvl=0;return}
    /* nunca queda en silencio: un fondo suave en todo el santuario y más cerca de la fuente */
    const u=Math.max(0,Math.min(1,1-(d==null?30:d)/34)),lv=.38+.62*Math.pow(u,1.3);B.lvl=lv;B.out.gain.setTargetAtTime(lv,t,.5);if(B.pn)B.pn.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,pan||0)),t,.3)},
  /* golpe seco de caña contra piedra (shishi-odoshi) */
  tock(){if(!this.ok())return;this.cap('Caña de agua');madera(this.ctx,{dst:this.dest(1,-2),t:this.ctx.currentTime,f:340,d:.24,vol:.15,nb:this.nbuf})},
  setVol(v){this.vol=v;if(this.master&&!this.muted)this.master.gain.setTargetAtTime(.6*v,this.ctx.currentTime,.1);if(this.pad)this.padFilter()}
};
