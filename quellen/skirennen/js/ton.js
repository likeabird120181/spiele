'use strict';
/* ───── Klang, vollständig erzeugt: Fahrtwind, Kanten, Landung, Glocken, Publikum, Startsignal ───── */
const Ton={c:null,
 an(){if(this.c){this.c.resume?.();return}try{const c=this.c=new(window.AudioContext||window.webkitAudioContext)(),m=this.m=c.createGain();m.gain.value=opt.ton?.8:0;const k=c.createDynamicsCompressor();m.connect(k);k.connect(c.destination);
   const n=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.6+w*.4;d[i]=b}this.r=n;
   const q=(t,f,Qv)=>{const s=c.createBufferSource();s.buffer=n;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;const i=c.createBiquadFilter();i.type=t;i.frequency.value=f;i.Q.value=Qv;const g=c.createGain();g.gain.value=0;s.connect(i);i.connect(g);g.connect(m);s.start(0,Math.random()*2);return{i,g}};
   this.wind=q('bandpass',400,.6);this.ski=q('lowpass',700,.4);this.kante=q('bandpass',2600,.9);this.volk=q('bandpass',900,.7)}catch{this.c=null}},
 stumm(){if(this.m)this.m.gain.value=opt.ton?.8:0},
 lauf(v,q,ru,luft,volk){if(!this.c)return;const t=this.c.currentTime,s=(p,x)=>p.setTargetAtTime(x,t,.06),k=kl(v/40,0,1.2);s(this.wind.g.gain,k*k*.55);s(this.wind.i.frequency,260+k*900+(luft?250:0));s(this.ski.g.gain,luft?0:kl(v/18,0,1)*.30);s(this.ski.i.frequency,350+k*700);s(this.kante.g.gain,luft?0:kl((Math.abs(q)-5)/16,0,1)*.24+kl(ru*.12,0,.5));s(this.kante.i.frequency,1700+k*1500);s(this.volk.g.gain,volk*.30);if(volk>.15&&Math.random()<volk*.22)this.glocke(volk)},
 still(){if(this.c)for(const k of['wind','ski','kante','volk'])this[k].g.gain.setTargetAtTime(0,this.c.currentTime,.2)},
 pieps(f,l,g=.25){if(!this.c)return;const c=this.c,o=c.createOscillator(),a=c.createGain();o.frequency.value=f;o.type='square';a.gain.setValueAtTime(g,c.currentTime);a.gain.setTargetAtTime(0,c.currentTime+l,.02);o.connect(a);a.connect(this.m);o.start();o.stop(c.currentTime+l+.15)},
 glocke(g){const c=this.c,t=c.currentTime,f=520+Math.random()*500;for(const[k,a]of[[1,.05],[2.7,.03],[4.1,.02]]){const o=c.createOscillator(),e=c.createGain();o.frequency.value=f*k;e.gain.setValueAtTime(a*g,t);e.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(e);e.connect(this.m);o.start();o.stop(t+.4)}},
 schlag(g,f=170){if(!this.c)return;const c=this.c,t=c.currentTime,s=c.createBufferSource(),i=c.createBiquadFilter(),a=c.createGain();s.buffer=this.r;i.type='lowpass';i.frequency.value=f*4;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+.35);s.connect(i);i.connect(a);a.connect(this.m);s.start(t,Math.random());s.stop(t+.4)}};
