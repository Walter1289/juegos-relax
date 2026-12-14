/* Sonido generado en el navegador: viento, grillos, flauta, campanas, pad adaptativo y lluvia */
import {uCap} from './util.js';
import {state} from './state.js';
import {progress} from './rules.js';
import {koto,shaku,campana,grillo,bordon,soplo,jitter,gotaTecho} from '../../rio3d-src/instr.js';
import {MEL,tocar} from '../../rio3d-src/melodias.js';

export const A={
  ctx:null,master:null,cleanG:null,echo:null,muted:false,
  init(){
    if(this.ctx)return;
    try{
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      const c=new C();this.ctx=c;
      const m=c.createGain();m.gain.value=this.muted?0:.55;window.UX?UX.out(c,m):m.connect(c.destination);this.master=m;
      const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);
      for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
      this.nb=nb;
      const noise=(off,k)=>{if(k&&window.UX&&UX.pinkSrc){const g=UX.pinkSrc(c,k);g.start(0,(off||0)*3);return g}const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.start(0,off||0);return s};
      const w=noise(0,.71),wf=c.createBiquadFilter();wf.type='bandpass';wf.frequency.value=420;wf.Q.value=.6;
      const wg=c.createGain();wg.gain.value=.10;
      jitter(c,wg.gain,.10,.6,4,9);
      w.connect(wf);wf.connect(wg);wg.connect(m);
      const n2=noise(0,2.69),hf=c.createBiquadFilter();hf.type='highpass';hf.frequency.value=1800;
      const cg=c.createGain();cg.gain.value=0;const sp=this.panner(0,0,-2,2,.4);sp.connect(m);this.scrubP=sp;n2.connect(hf);hf.connect(cg);cg.connect(sp);this.cleanG=cg;
      const dl=c.createDelay(1);dl.delayTime.value=.42;const fb=c.createGain();fb.gain.value=.38;
      const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;
      dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(m);this.echo=dl;
      this.rainGs=[];
      [-2.2,2.2].forEach(px=>{
        const n3=noise(Math.random()*1.8),rf=c.createBiquadFilter();rf.type='bandpass';rf.frequency.value=3200;rf.Q.value=.5;
        const rg=c.createGain();rg.gain.value=0;const rp=this.panner(px,2,-.5,2,.4);rp.connect(m);n3.connect(rf);rf.connect(rg);rg.connect(rp);this.rainGs.push(rg);
      });
      // viento afuera (a la derecha) y rumor lejano de una cascada en el valle (abajo a la derecha)
      const wnd=noise(Math.random()*1.8,.65),wb=c.createBiquadFilter();wb.type='bandpass';wb.frequency.value=380;wb.Q.value=.8;
      const wgn=c.createGain();wgn.gain.value=.05;jitter(c,wgn.gain,.05,.8,3,9);jitter(c,wb.frequency,380,.4,5,12);
      const wp=this.panner(5,0,-1,2,.5);wp.connect(m);wnd.connect(wb);wb.connect(wgn);wgn.connect(wp);
      const cty=noise(Math.random()*1.8,.25),cb=c.createBiquadFilter();cb.type='lowpass';cb.frequency.value=260;
      const cgn=c.createGain();cgn.gain.value=.05;const cp=this.panner(6,-1,-8,3,.3);cp.connect(m);cty.connect(cb);cb.connect(cgn);cgn.connect(cp);
      this.rain(!!state.repaired.techo);
      this.loop();
      this.pad();
    }catch(e){this.ctx=null}
  },
  panner(x,y,z,ref,roll){
    const p=this.ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=ref||2;p.rolloffFactor=roll==null?.6:roll;
    if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);
    return p;
  },
  setPos(p,x,y,z){
    if(p.positionX){const t=this.ctx.currentTime;p.positionX.setTargetAtTime(x,t,.08);p.positionY.setTargetAtTime(y,t,.08);p.positionZ.setTargetAtTime(z,t,.08)}else p.setPosition(x,y,z);
  },
  dest(x,z){
    if(x==null)return this.master;
    const p=this.panner(x,0,z==null?-1.5:z,2,.6);p.connect(this.master);p.connect(this.echo);return p;
  },
  scrubPos(x01,y01){if(this.scrubP)this.setPos(this.scrubP,(x01-.5)*8,(.5-y01)*3,-2)},
  note(f,t0,dur,vol,type,x,z){
    koto(this.ctx,{dst:this.dest(x,z),f,t:t0,vol:vol*.9});   // cuerda pulsada modelada (instr.js)
  },
  chirp(t0,pn){
    grillo(this.ctx,{dst:pn||this.master,t:t0,vol:.012});
  },
  flute(f,t,dur,vol,x,z){
    shaku(this.ctx,{dst:this.dest(x,z),nb:this.nb,f,t,dur,vol});   // shakuhachi con soplo
  },
  bell(f,t,vol,x,z){
    campana(this.ctx,{dst:this.dest(x,z),f,t,vol,nb:this.nb});
  },
  breathTone(up,dur){
    const c=this.ctx;if(!c||c.state!=='running')return;soplo(c,{dst:this.master,rv:this.echo,nb:this.nb,t:c.currentTime,dur,up,f:220,vol:.06});
  },
  loop(){
    const c=this.ctx;if(!c)return;
    const sc=[293.66,329.63,349.23,440,466.16,587.33,659.25,698.46,880,932.33];
    const R=(a,b)=>a+Math.random()*(b-a);
    bordon(c,{dst:this.master,nb:this.nb});   // bordón grave orgánico
    const env={
      koto:(f,t,vol,x,bend)=>{uCap('Koto',25000);koto(c,{dst:this.dest(x,-2),f,t,vol:vol*.9,bend})},
      shaku:(f,t,dur,vol,x)=>{uCap('Flauta shakuhachi',25000);this.flute(f,t,dur,vol,x,-2.5)}
    },st={};
    const melo=()=>{   // tema de la cabaña según el avance: polvo, obra, hogar
      if(!this.ctx)return;let wait=15000;
      if(c.state==='running'){
        const pr=progress(),k=pr<.34?'c0':pr<.67?'c1':'c2',mel=MEL[k];
        const i=st[k]=((st[k]==null?-1:st[k])+1)%mel.f.length;
        const d=tocar(env,mel,mel.f[i],{t0:c.currentTime+.3,tempo:1,vol:1});wait=(d+14+R(0,12))*1000;
      }
      setTimeout(melo,wait);
    };setTimeout(melo,4500);
    const bells=()=>{
      if(!this.ctx)return;
      if(c.state==='running'){this.bell(sc[5+Math.floor(Math.random()*5)],c.currentTime+.05,.04,R(-5,5),R(-5,-1));uCap('Campanillas',25000)}
      setTimeout(bells,R(4000,9000));
    };setTimeout(bells,3000);
    const k=()=>{if(!this.ctx)return;if(c.state==='running'){const t=c.currentTime;const pn=this.panner(R(-6,6),R(-.5,1),R(-5,3),2,.6);pn.connect(this.master);this.chirp(t,pn);uCap('Grillos',20000)}setTimeout(k,1800+Math.random()*3500)};
    k();
    // ambiente continuo (viento, lluvia sobre el techo): subtítulo ocasional
    setInterval(()=>{if(!this.ctx||c.state!=='running')return;uCap('Viento',45000);if(state.repaired.techo)uCap('Lluvia suave',45000)},9000);
  },
  /* Capa lenta tipo pad: acordes hirajoshi en re (0,2,3,7,8 sobre D3). Cada ~15 s cambia de acorde y cada 5 s se adapta al avance:
     cabaña sucia = una octava más grave y filtro cerrado; más reparada = más cálido, brillante y con voz alta; techo reparado = voz de brillo extra. */
  pad(){
    const c=this.ctx,D3=146.83,SC=[0,2,3,7,8];
    const out=c.createGain();out.gain.value=.04;
    const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=300;fl.Q.value=.4;
    const snd=c.createGain();snd.gain.value=.35;
    fl.connect(out);out.connect(this.master);out.connect(snd);snd.connect(this.echo);
    const vs=[['sine',-3],['triangle',4],['sine',-5],['triangle',3],['sine',5]].map(([ty,d])=>{
      const o=c.createOscillator(),gn=c.createGain();o.type=ty;o.detune.value=d;o.frequency.value=D3;gn.gain.value=0;o.connect(gn);gn.connect(fl);o.start();jitter(c,o.detune,d,1.2,5,12);return {o,gn};
    });
    {const nz=c.createBufferSource();nz.buffer=this.nb;nz.loop=true;const nbp=c.createBiquadFilter();nbp.type='bandpass';nbp.frequency.value=420;nbp.Q.value=.7;const ngp=c.createGain();ngp.gain.value=.05;
      nz.connect(nbp);nbp.connect(ngp);ngp.connect(fl);nz.start(0,Math.random());jitter(c,ngp.gain,.05,.5,5,12)}   // aire, como un órgano de boca
    const deg=i=>{const n=SC.length,k=((i%n)+n)%n,oc=Math.floor(i/n);return D3*Math.pow(2,(SC[k]+12*oc)/12)};
    let root=0,n=0;
    const tune=tc=>{
      if(c.state!=='running')return;
      const t=c.currentTime,p=Math.max(0,Math.min(1,progress())),sm=p*p*(3-2*p),roofed=!!state.repaired.techo;
      const base=root;
      const fr=[deg(base),deg(base+2),deg(base+4),deg(base+(p>.7?7:5)),deg(base+6)];
      const gs=[.5,.3+.15*sm,.28,.42*sm,roofed?.26:0];
      vs.forEach((v,i)=>{v.o.frequency.setTargetAtTime(fr[i],t,tc);v.gn.gain.setTargetAtTime(gs[i],t,tc)});
      fl.frequency.setTargetAtTime(480+2100*sm,t,tc);
    };
    tune(2.5);
    setInterval(()=>{
      if(!this.ctx||c.state!=='running')return;
      const ch=++n%3===0;
      if(ch){root=(root+1+Math.floor(Math.random()*4))%5;uCap('Acorde suave',60000)}
      tune(ch?3.5:4);
    },5000);
  },
  level(v){if(this.cleanG)this.cleanG.gain.setTargetAtTime(v,this.ctx.currentTime,.06)},
  rain(on){this._rainOn=!!on;
    if(this.ctx&&!this._rt){   // golpecitos de gotas sobre el techo, cada uno distinto
      const tk=()=>{if(!this.ctx)return;if(this._rainOn&&this.ctx.state==='running'){
        const ps=this._rps||(this._rps=[-2.4,0,2.4].map(x=>{const p=this.panner(x,2,-.5,2,.4);p.connect(this.master);return p}));
        gotaTecho(this.ctx,{dst:ps[(Math.random()*3)|0],nb:this.nb,t:this.ctx.currentTime,vol:.012})}
        setTimeout(tk,Math.random()<.7?40+Math.random()*120:200+Math.random()*500)};this._rt=1;tk()}
    if(this.rainGs)this.rainGs.forEach(g=>g.gain.setTargetAtTime(on?.035:0,this.ctx.currentTime,.8));if(on)uCap('Lluvia suave',45000)},
  chime(x){
    if(!this.ctx)return;const t=this.ctx.currentTime,px=x==null?0:x;
    [[659.25,0,.09],[880,.12,.09],[1318.5,.26,.05]].forEach(([f,d,v])=>this.note(f,t+d,2,v,'sine',px,-1.5));
  },
  mute(on){this.muted=on;if(this.master)this.master.gain.setTargetAtTime(on?0:.55,this.ctx.currentTime,.05)}
};
document.addEventListener('visibilitychange',()=>{const c=A.ctx;if(!c)return;if(document.hidden)c.suspend();else if(!window.PZ.on)c.resume()});
