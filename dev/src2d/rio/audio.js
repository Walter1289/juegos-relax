/* audio.js — sonido generado (escala hirajoshi): agua, arroyos, lluvia, efectos y notas; la música viene de music.js */
import {clamp,cap,rnd} from './util.js';
import {musicMethods} from './music.js';
import {koto,shaku,campana,taiko,gota,madera,voz,grillo,bordon,soplo,jitter} from '../../rio3d-src/instr.js';

export const SC=[293.66,329.63,349.23,440,466.16,587.33,659.25,698.46,880,932.33];
export const A={
  ctx:null,master:null,bus:null,nbuf:null,muted:false,idx:3,
  init(){
    if(this.ctx)return;
    try{
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      const c=new C();this.ctx=c;
      const m=c.createGain();m.gain.value=this.muted?0:.6;window.UX?UX.out(c,m):m.connect(c.destination);this.master=m;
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
          const t=c.currentTime,f=Math.random()<.25?rnd(220,450):rnd(450,1100);
          const pn=this.bk[side];   // panner permanente de cada orilla (no se crea uno por gota)
          gota(c,{dst:pn,t,vol:rnd(.01,.026),f,nb:this.nbuf});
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
      this.music();
    }catch(e){this.ctx=null}
  },
  setRain(r){if(!this.rgs)return;this.rainLvl=r;if(r>.35&&this.ok())cap('Lluvia suave',25000);const t=this.ctx.currentTime;this.rgs.forEach(([g,v])=>g.gain.setTargetAtTime(r*v,t,.6))},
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
      const u=Math.max(0,Math.min(1,1-Math.abs(dz)/1500));
      if(u>.3&&this.ok())cap('Cascada cercana',25000);
      this.wfG.gain.setTargetAtTime(.34*Math.pow(u,1.5),this.ctx.currentTime,.4);
      this.setPos(this.wfP,-ox/40,0,-dz/40);
    }
  },
  pluck(f,vol,when,x,z,bend){
    if(!this.ok())return;const c=this.ctx;koto(c,{dst:this.dest(x,z),f,t:when||c.currentTime,vol:vol*.8,bend});   // cuerda pulsada modelada (instr.js)
  },
  flute(f,t,dur,vol,x,z){
    if(!this.ok())return;shaku(this.ctx,{dst:this.dest(x,z),nb:this.nbuf,f,t,dur,vol});   // shakuhachi con soplo
  },
  drum(t,vol,p){
    if(!this.ok()||(window.UX&&UX.quiet))return;taiko(this.ctx,{dst:this.bus,nb:this.nbuf,t,vol:vol*.42,p});
  },
  bell(f,t,vol,long,x,z){
    if(!this.ok())return;campana(this.ctx,{dst:this.dest(x,z),f,t,vol,long,nb:this.nbuf});
  },
  next(vol,x,z){this.idx=clamp(this.idx+Math.floor(Math.random()*4)-1,3,SC.length-1);this.bell(SC[this.idx]*(Math.random()<.5?1:2),this.ctx?this.ctx.currentTime:0,vol*.9,false,x,z)},
  paddle(side){
    if(!this.ok())return;const c=this.ctx,pn=this.panner((side||0)*1.1,-.3,-.4,1.5,.8);pn.connect(this.master);
    const s=c.createBufferSource();s.buffer=this.nbuf;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900+Math.random()*500;bp.Q.value=.9;
    const gn=c.createGain(),t=c.currentTime;
    gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(.14,t+.05);gn.gain.exponentialRampToValueAtTime(.0001,t+.4);
    s.connect(bp);bp.connect(gn);gn.connect(pn);s.start(t,Math.random());s.stop(t+.45);
    for(let i=0;i<3;i++)gota(c,{dst:pn,t:t+.18+i*rnd(.07,.16),vol:rnd(.012,.024),f:rnd(500,900),nb:this.nbuf});   // gotas que escurre el remo
  },
  bump(v,dir){
    if(!this.ok())return;cap('Golpe suave de la canoa',5000);const c=this.ctx,t=c.currentTime,pn=this.panner((dir||0)*1.3,-.3,0,1.5,.8);pn.connect(this.master);
    madera(c,{dst:pn,t,f:78,d:.32,vol:.2*v,nb:this.nbuf});
  },
  firework(pan,vol,kind){
    if(!this.ok()||(window.UX&&UX.quiet))return;const c=this.ctx,t=c.currentTime+.02,v=vol==null?1:vol,d=this.dest(pan,-8);
    // golpe grave (la «peonía» pega más fuerte; el «sauce» es más suave y larga)
    taiko(c,{dst:d,nb:this.nbuf,t,vol:.2*v,p:kind===1?.45:.55});
    // chisporroteo: ruido agudo en pequeños estallidos que se apagan
    const s=c.createBufferSource();s.buffer=this.nbuf;s.loop=true;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=3500;
    const ng=c.createGain();ng.gain.value=0;const nc=kind===1?26:16;
    for(let i=0;i<nc;i++){const tt=t+.12+i*(kind===1?.09:.07)+Math.random()*.05;ng.gain.setValueAtTime(.03*v*(1-i/(nc+4))*(.5+Math.random()),tt);ng.gain.setTargetAtTime(0,tt,.012)}
    s.connect(hp);hp.connect(ng);ng.connect(d);s.start(t,Math.random());s.stop(t+nc*.1+.6);
  },
  /* rugido del dragón: gruñido grave (diente de sierra con vibrato, filtro que se abre y cierra), ruido ronco y un golpe sub-grave */
  roar(){
    if(!this.ok()||(window.UX&&UX.quiet))return;const c=this.ctx,t=c.currentTime+.03;
    voz(c,{dst:this.dest(-2.6,-3),nb:this.nbuf,t,T:2.4,vol:.14,att:.3,f0:[[0,70],[.22,110],[1,48]],f1:[[0,300],[.22,800],[1,250]],f2:[[0,700],[.22,1400],[1,500]],q:[2.2,2.5],am:.8,amHz:28,vib:[5,3],nz:.25,nzf:450});
  },
  shoot(){
    if(!this.ok())return;campana(this.ctx,{dst:this.bus,f:rnd(1700,2300),t:this.ctx.currentTime,vol:.006,nb:this.nbuf});   // destello cristalino de la estrella fugaz
  },
  discover(){if(!this.ok())return;cap('Melodía de descubrimiento',4000);const t=this.ctx.currentTime;[0,3,5,6].forEach((i,j)=>this.pluck(SC[i],.12,t+j*.2));this.bell(SC[8],t+.9,.07)},
  chirp(t0){
    grillo(this.ctx,{dst:this.master,t:t0,vol:.012});
  },
  mute(on){this.muted=on;if(this.master)this.master.gain.setTargetAtTime(on?0:.6,this.ctx.currentTime,.05)}
};
/* pad() y music() (capa lenta, taiko, flauta, campanillas…) se mezclan aquí para conservar `this` */
Object.assign(A,musicMethods);
