'use strict';
/* ───── Ton ───── */
let ac=null,A={};
const snd={init(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}const g=(v,d=A.m)=>{const n=ac.createGain();n.gain.value=v;n.connect(d);return n};A.m=ac.createGain();A.m.gain.value=.55;A.m.connect(ac.destination);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.nb=nb;const ns=(t,f,q)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;const v=g(0);s.connect(b);b.connect(v);s.start();return{f:b.frequency,g:v.gain}};
  A.roll=ns('lowpass',200,.5);A.air=ns('bandpass',900,.6);A.sq=ns('bandpass',2600,18);A.hiss=ns('highpass',3500,.4);
  A.o=[['sawtooth',1],['square',2.01],['sine',6]].map(([t,k])=>{const o=ac.createOscillator();o.type=t;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;const v=g(0);o.connect(f);f.connect(v);o.start();return{o,k,g:v.gain}})},
 run(on){if(!ac)return;const t=ac.currentTime,s=(p,v)=>p.setTargetAtTime(v,t,.06),v=Math.abs(G?G.v:0),tn=G&&W.T[G.s|0]!==2?(W.T[G.s|0]===5?1.12:1):.55,mu=on&&opt.ton?1:0;s(A.roll.f,90+v*38);s(A.roll.g,mu*tn*Math.min(.75,v*.032));s(A.air.g,mu*tn*Math.min(.16,v*v*.0003));
  const k=G?Math.abs(at(W.K,G.s-8)):0;s(A.sq.g,mu*(k>1/290&&v>7?Math.min(.5,(k*290-.7)*.35):0));s(A.hiss.g,mu*(G&&G.br>.05&&v<6&&v>.1?.05:0));
  const p=G?Math.max(G.tr,Math.min(1,G.br)*(v>2?.8:0)):0,km=v*3.6;const base=km<9?70+Math.floor(km/1.6)*34:km<24?190+(km-9)*11:120+km*6.2;for(const q of A.o){s(q.o.frequency,base*q.k*.5);s(q.g,mu*p*(q.k===1?.075:q.k===6?.03:.03)*(v>.02||G&&G.tr>.05?1:0))}},
 tone(f,d,at0=0,v=.18,ty='sine'){if(!ac||!opt.ton)return;const t=ac.currentTime+at0,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.setValueAtTime(v,t+d*.6);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(A.m);o.start(t);o.stop(t+d+.05)},
 // Rad über Weiche: heller Schlag aus Rauschen und dumpfer Stoß
 klack(f,d){if(!ac||!opt.ton||!A.nb)return;const t=ac.currentTime+.01+d,b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),h=ac.createGain(),z=.9+Math.random()*.2;b.buffer=A.nb;q.type='bandpass';q.frequency.value=1500*z;q.Q.value=1.4;g.gain.setValueAtTime(f*1.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.055);b.connect(q);q.connect(g);g.connect(A.m);b.start(t,Math.random()*1.5,.07);
  o.type='triangle';o.frequency.setValueAtTime(170*z,t);o.frequency.exponentialRampToValueAtTime(62,t+.07);h.gain.setValueAtTime(f*.95,t);h.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(h);h.connect(A.m);o.start(t);o.stop(t+.12)},
 say(x){if(!opt.ans||!('speechSynthesis'in window))return;try{const u=new SpeechSynthesisUtterance(x);u.lang='de-DE';u.rate=.95;speechSynthesis.speak(u)}catch{}}};

/* ───── Spiel ───── */
const opt={gr:0,own:[],li:0,rev:false,wet:0,and:1,ton:true,ans:true,sifa:false,halt:false};
try{Object.assign(opt,JSON.parse(localStorage.getItem('ubahn-opt')||'{}'))}catch{}
// Am PC mit Maus und echter Grafikkarte ist die Stufe „PC“ voreingestellt, danach gilt die eigene Wahl
if(!opt.pcg&&matchMedia('(hover:hover) and (pointer:fine)').matches){const e=gl.getExtension('WEBGL_debug_renderer_info'),n=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER));if(!/swiftshader|llvmpipe|software|basic render/i.test(n)){if(opt.gr===0)opt.gr=2;opt.pcg=1}}
let G=null,paused=true,view=0,msgT=0,fin=false;
const de=(n,d=0)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),clock=t=>{t=Math.floor(t+7*3600+12*60);const p=n=>String(n).padStart(2,'0');return p(t/3600|0)+':'+p((t/60|0)%60)+':'+p(t%60)};
const say=(x,c='',d=5)=>{const m=$('msg');m.textContent=x;m.className=c;m.hidden=false;msgT=d};
function start(){wet=opt.wet;load(route());document.documentElement.style.setProperty('--ln',W.L.c);const r=Math.random,n=W.ha.length;
  G={s:W.ys,v:0,a:0,j:0,t:0,n:-5,tr:0,br:1,idx:0,door:0,dt:0,side:W.ha[0].k==='m'?-1:1,pax:0,exT:0,zb:0,zt:'',res:[],e:0,en:0,rough:0,over:false,sv:0,sig:null,ann:-1,sifa:0,vmaxed:0,auf:0,delay:W.ha.map(()=>0),per:[],opp:[],pen:0,why:[],jolt:0,slip:0,arrd:0,back:0,miss:0,jt:[]};
  if(n>3){const i=1+Math.floor(r()*(n-2));G.delay[i]=30+r()*45}
  for(const c of W.cr){c.tr=null;c.lock=c.said=c.done=0;c.last=undefined}G.held=0;G.hw=110;leadPlan();for(let i=0;i<4;i++){const o={};putOpp(o,G.s+900+i*(1500+r()*700));G.opp.push(o)}
  document.body.classList.remove('mn');people();fin=false;paused=false;view=0;setN(-5);$('menu').hidden=true;$('dlg').hidden=true;$('hl').textContent=W.L.id;$('sf').hidden=!opt.sifa;stream(G.s,true);
  G.reo=-1;const ev=W.R.ev;say(ev?`${de(evLeft())} ${ev.wer} warten in der Station ${W.ha[0].n}. Bei Grün dorthin fahren.`:`Bei Grün aus der Abstellanlage ${W.st[0].n} zum ersten Halt ${W.ha[0].n} fahren.`,'',8);snd.init();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}}
/* Übervoller Bahnsteig: versetzte Plätze dicht an dicht, damit niemand im anderen steht */
function plaetze(q,n){const o=[],m=q.k==='m';for(let s=q.p0+1.2;s<q.p1-1.2;s+=.72)for(let x=2.1,k=0;x<6.35;x+=.6,k++){const u=s-q.es;if(m&&x>3.8&&(Math.abs(u-55)<6||Math.abs(u-105)<6||Math.abs(u-92)<3))continue;o.push([s+(k%2)*.36+(Math.random()-.5)*.22,x+(Math.random()-.5)*.18])}for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}while(o.length<n)o.push([...o[o.length%200]]);return o}
/* Die Menge drängt zu den Türen: jeder strebt zur nächsten Tür, dabei schiebt man sich gegenseitig zur Seite */
const TUER=[];for(let c=0;c<CARS;c++)for(const o of[-6,0,6])TUER.push(-CAR*(c+.5)+o);
function drang(dt){const g=G,sd=g.side,ev=g.crowd,hold=ev&&(g.want||g.voll)||g.dt<0,offen=g.door>.6,L=g.dl||=TUER.map(()=>[]),cd=g.cd||=TUER.map(()=>0);for(const l of L)l.length=0;let da=0,ins=0;const mx=ev?Math.min(880,evLeft()):1e9;for(const p of g.per)if(p.in)ins++;
  for(const p of g.per){if(p.on)da++;if(p.on!==1)continue;if(p.d===undefined){let b=1e9;TUER.forEach((t,i)=>{const e=Math.abs(g.s+t-p.s)+Math.random()*2.5;if(e<b){b=e;p.d=i}})}L[p.d].push(p)}
  L.forEach((l,d)=>{const ds=g.s+TUER[d];cd[d]-=dt;l.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
    for(const p of l){const x=p.x*sd;if(p.in){p.x-=sd*1.5*dt;p.s+=clamp(ds-p.s,-.8*dt,.8*dt);p.mv=1;if(p.x*sd<1.3){p.in=0;p.on=0;ins--;if(!ev)continue;g.pax++;if(g.pax>=mx&&!g.voll){g.voll=1;say(mx<880?'Alle sind eingestiegen. Türen schließen.':'Der Zug ist voll. Türen schließen, der Rest wartet auf die nächste Fahrt.','good',6)}
          if(evLeft()-g.pax>=da){const q=W.ha[0],m=q.k==='m',z=[q.p0+2+Math.random()*126,sd*(4.2+Math.random()*2)];Object.assign(p,{on:2,back:1,ts:z[0],tx:z[1],zh:-sd*1.57,s:q.es+(Math.random()<.5?50:100)+(m?2.1:0)+Math.random()*2.4-1.2,x:m?-5.75+Math.random()-.5:sd*6.5,w:Math.random(),d:undefined})}else da--}continue}
      if(hold){p.mv=0;if(x<2.05)p.x+=sd*.7*dt;continue}
      if(p.w>0){p.w-=dt;continue}
      const a=ds-p.s,b=1.3-x,e=Math.hypot(a,b)||1,v=1.45*dt;p.s+=a/e*Math.min(v,e);p.x+=sd*b/e*Math.min(v,e);p.h=Math.atan2(sd*b,a);
      if(offen&&cd[d]<=0&&Math.abs(p.s-ds)<.62&&p.x*sd<1.85&&g.pax+ins<mx){p.in=1;ins++;cd[d]=.38;continue}}
    for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++){const p=l[i],o=l[k],a=o.s-p.s,b=o.x-p.x;if(a>.46||a<-.46||b>.46||b<-.46||p.in||o.in)continue;const e=Math.hypot(a,b)||.01;if(e<.46){const u=(.46-e)/e*.3;p.s-=a*u*.6;p.x-=b*u*.6;o.s+=a*u;o.x+=b*u}}
    for(const p of l){if(p.in)continue;const x=p.x*sd;if(x<1.74)p.x=sd*1.74;else if(x>6.4)p.x=sd*6.4;const m=Math.hypot(p.s-(p.ls??p.s),p.x-(p.lx??p.x))/dt;p.vm=mix(p.vm||0,m,.08);if(!hold)p.mv=p.vm>.25?1:0;p.ls=p.s;p.lx=p.x}})}
// Wartende je Bahnsteig. Zur Stoßzeit ist es überall voll, in Umsteigebahnhöfen am vollsten
const warten=q=>Math.round([7,14,24][opt.and]*[[1,1,5],[1.4,2.2,7],[1.8,3.2,9]][umst(q.n)][opt.and]*(umst(q.n)||opt.and===2?.85+Math.random()*.3:1)*(opt.gr===1&&(umst(q.n)||opt.and===2)?.65:1));
function people(q=W.ha[G.idx]){const last=q===W.ha[W.ha.length-1],cr=!!W.R.ev&&q===W.ha[0],n=last?0:cr?Math.min(evLeft(),[900,480,1000][opt.gr]||900):warten(q),ms=!cr&&n>40&&!q.pass,sd=q.k==='m'?-1:1;G.per=[];G.pst=q.gi;const pl=cr||n>40?plaetze(q,n):null;for(let i=0;i<n;i++){const p=spot(q,sd);if(q.pass)p.on=3;if(pl){p.w=cr?Math.random()*1.1:1.5+Math.random()*2;p.s=pl[i][0];p.x=sd*pl[i][1];p.d=undefined}if(cr)p.m=evM();G.per.push({...p,q:q.gi})}if(q.nb)for(let i=0;i<clamp(n,8,60);i++){const p=spot(q,-1);G.per.push({...p,x:p.x+5.75+nbM(q),on:3,h:Math.random()*6.3,q:q.gi})}
  // Auch für die Gegenrichtung warten Leute: gegenüber oder auf der anderen Hälfte des Mittelbahnsteigs
  if(!(cr&&q.k==='m'))for(let i=Math.min(warten(q),opt.gr===1?55:110);i>0;i--){const p=spot(q,sd);G.per.push({...p,x:(q.k==='m'?-11.5:-4.2)-p.x,h:p.h+Math.PI,on:3,q:q.gi})}
  G.crowd=cr;G.mass=cr||ms}
/* Züge auf den Zweiggleisen der Verzweigungen: einer fährt über die Brücke oder durch den Trog bis zum Haltsignal, einer fährt davon */
function branch(dt){for(const j of W.jn){if(j.y&&!j.dv)continue;const m=(j.s0+j.s1)/2,d=Math.abs(m-G.s);if(d<620&&!j.on){j.on=1;const nAway=j.sg>0,q=(t,away)=>{if(LEV(j)&&t==='F')return;G.jt.push({j,t,away,w:away?86+LEN:j.JL+50+Math.random()*30,v:away?0:12,go:away?170+Math.random()*130:560})};if(Math.random()<.85)q('F',!nAway);if(Math.random()<.6)q('N',nAway)}else if(d>900&&j.on){j.on=0;G.jt=G.jt.filter(t=>t.j!==j)}}
  for(const t of G.jt){const e=t.j.dU>0?t.j.s0:t.j.s1;if(Math.abs(e-G.s)<t.go+t.j.JL)t.st=1;if(!t.st)continue;const D=t.w-84,vt=t.away?13:Math.min(12,Math.sqrt(1.3*Math.max(0,D)));t.v=t.away?Math.min(vt,t.v+.8*dt):vt;t.w+=(t.away?1:-1)*t.v*dt}G.jt=G.jt.filter(t=>t.w<t.j.JL+200)}
/* Kreuzungen: ein Zug der anderen Linie quert vor uns, wenn er planmäßig dran ist. Wer pünktlich fährt, hat freie Fahrt, wer zu früh oder zu spät kommt, wartet unter Umständen */
const oppX=o=>{const c=o.c;if(!c)return null;const j=c.j;return s=>{const w=jw(j,s);return w<=0?opp(s):jx(j,jF(j,w))}},oppLim=o=>{const c=o.c;return c?s=>jw(c.j,s)<c.j.JL+50:null};
const brk=()=>G.v>1?G.v*G.v/.9+50:0,taken=c=>!c.free&&G.s+brk()>c.p&&G.s-LEN<c.c;
function cross(){for(const c of W.cr){const j=c.j,t=G.t,past=G.s-LEN>=c.c;let o=c.tr;
    if(!o){if(past||c.p-G.s>1500)continue;const n=[-52,22,112,202].map(d=>c.t+(c.o?d+(d<0?10:3):d)).find(x=>x>t-(x<c.t?2:35)&&x>(c.last??-1e9));if(!c.free&&(n===undefined||n-t>150)||c.free&&c.done)continue;
      const lo=c.o?c.h:c.q.os,F=G.opp.filter(z=>!z.hid&&!z.c&&z.s>=lo&&z.s<lo+700&&Math.abs(z.s-G.s)>(c.o?380:600)).sort((a,b)=>a.s-b.s)[0];
      if(F)o=F;else if((c.o||lo-G.s>600)&&lo<W.N-400&&!G.opp.some(z=>!z.hid&&z.s>lo-LEN-30&&z.s<lo+LEN+60)){o={x:1,s:lo,v:0,a:0,w:c.o?0:20,at:c.o?null:c.q,tg:null,hid:0};G.opp.push(o)}else continue;
      o.c=c;o.go=0;o.L=j.o[0];c.tr=o;c.n=n}
    const front=o.s,tail=o.s+LEN,ready=o.s<c.h+1&&o.v<.1&&(c.o||c.h!==c.q.os||o.at&&o.w<=2);
    if(!o.go){if(c.free)c.n=(c.j.s0+c.j.s1)/2-G.s<(c.o?430:470)?0:1e9;else if(!past&&c.n<t-(c.n<c.t?4:45)){const m=[22,112,202].map(d=>c.t+d).find(x=>x>t);c.n=m??1e9}
      const ld=G.ldoor,occ=!c.free&&!past&&ready&&[0,6,12,18,24,30,36,42].some(d=>{const l=lead(t+d);return l>c.p-20&&l-LEN<c.c+20}),fr0=c.o?!G.opp.some(z=>z!==o&&!z.hid&&z.s<o.s&&z.s>c.q.os-LEN-60):!G.opp.some(z=>z!==o&&!z.hid&&z.s<o.s&&z.s+LEN>j.s0-20);
      G.ldoor=ld;if(ready&&!occ&&fr0&&!taken(c)&&(past||t>=c.n)){o.go=1;c.done=1;c.lock=c.free?0:1;c.last=t}}
    else{if(c.lock&&(c.o?tail<j.s0+45:tail<j.s1-120))c.lock=0;if(c.lock&&!c.said&&G.sig?.x?.includes(c)&&c.p-G.s<420){c.said=1;say(`Signal zeigt Halt: Ein Zug der ${j.o[0].id} kreuzt vor dir.`,'',7)}}
    if(o.go&&!c.lock&&(c.o?tail<j.s0:front<j.s1-j.JL-LEN-50)){c.tr=null;c.said=0;o.c=null;o.go=0;if(!c.o){if(o.x)G.opp.splice(G.opp.indexOf(o),1);else putOpp(o,Math.max(...G.opp.filter(z=>z!==o).map(z=>z.s),G.s+1100)+900)}}}}
const evLeft=()=>{const e=W.R.ev,l=opt.fans?.[e.k];return l>0&&l<=e.n?l:e.n},reop=()=>G.reo>=0&&!G.door&&G.v===0&&!G.done&&W.ha[G.reo];
const busy=()=>G.door<1||G.exT<1.5||G.crowd&&!G.idx?G.door<1||G.exT<1.5||G.per.some(p=>p.in):G.per.some(p=>p.q===W.ha[G.idx]?.gi&&(p.on===1||p.on===2&&(p.w>0||Math.abs(p.x)<2.5)));
const E0=q=>G.s-q.stop,canDoor=()=>{const q=W.ha[G.idx];return q&&G.v===0&&E0(q)>-8&&E0(q)<=6&&!G.done};
// Selten klemmt beim Schließen etwas in der Tür, zur Stoßzeit öfter. Dann muss man die Türen noch einmal freigeben. KLEMM: Faktor für Tests
let KLEMM=1;
const KLWAS=['Ein Rucksack klemmt','Ein Koffer klemmt','Ein Fahrgast steht','Ein Regenschirm klemmt','Ein Kinderwagen steht'];
function klemmt(){const g=G,d=1+Math.random()*18|0,i=Math.random()*KLWAS.length|0,sd=g.side;g.klemm=1;g.dt=0;g.jam=0;g.held+=12;const s=g.s-CAR*((d-1)/3|0)-CAR/2+[6,0,-6][(d-1)%3];g.kp={...spot(W.ha[g.idx],sd),s,x:sd*1.5,h:sd*1.57,on:3,q:W.ha[g.idx].gi};g.per.push(g.kp);for(let k=0;k<3;k++)snd.tone(440,.16,k*.24,.2,'square');say(`${KLWAS[i]} in Tür ${d}. Türen ${sd<0?'links':'rechts'} noch einmal freigeben.`,'bad',12);snd.say('Bitte die Türen freigeben.')}
function release(sd){if(!G||paused)return;if(G.klemm&&sd===G.side){G.klemm=0;G.dt=1;G.exT=0;say('Die Tür ist wieder frei. Türen noch einmal schließen.','good',5);return}if(G.door){if(sd===G.side&&(G.dt<0||G.want)){G.dt=1;G.want=0;say('Türen gehen wieder auf.','',3)}return}
  const re=reop();if(re){const w=re.k==='m'?-1:1;if(sd!==w)return say('Falsche Seite. Hier liegt der Bahnsteig '+(w<0?'links':'rechts')+'.','bad');G.idx=G.reo;G.reo=-1;G.door=.01;G.dt=1;G.side=sd;G.exT=0;G.want=0;G.yd=0;G.park=0;if(!G.crowd&&G.idx<W.ha.length-1)for(let i=Math.random()*3|0;i>0;i--){G.per.push({...spot(re,sd),w:0,q:re.gi});G.pax++}say('Türen gehen wieder auf.','',3);return}
  const q=W.ha[G.idx];if(!canDoor()){say(G.v?'Türen gehen nur im Stand auf.':q&&E0(q)<=-8&&E0(q)>-125?'Der Zug steht noch nicht ganz am Bahnsteig. Vorziehen bis zur H-Tafel.':'Hier ist kein Bahnsteig.','bad');return}
  const w=q.k==='m'?-1:1;if(sd!==w){say('Falsche Seite. Hier liegt der Bahnsteig '+(w<0?'links':'rechts')+'.','bad');pen(10,'Türen auf der falschen Seite angefordert');return}
  G.door=.01;G.dt=1;G.side=sd;const e=E0(q),late=G.t-W.arr[G.idx],lt2=late>0?Math.max(0,late-G.held):late,pr=Math.max(0,Math.round(40-Math.max(0,Math.abs(e)-.5)*7)),pu=Math.max(0,Math.round(30-Math.max(0,Math.abs(lt2)-10)*.5)),co=Math.max(0,Math.round(30-G.rough));
  G.res.push({n:q.n,e,late,pr,pu,co,p:pr+pu+co});G.rough=0;G.exT=0;const last=G.idx===W.ha.length-1,off=last?G.pax:Math.round(G.pax*(.12+Math.random()*.22)),ev=W.R.ev,on=last||ev&&!G.idx?0:Math.round([18,45,95][opt.and]*(G.idx?1:2)*(1+umst(q.n)*.35)*(.6+Math.random()*.8));G.pax=Math.min(640,G.pax-off+on);
  const f=off?Math.min(ev&&last?(opt.gr===1?180:320):umst(q.n)&&opt.and===2?60:16,Math.round(off/(ev&&last?2:umst(q.n)&&opt.and===2?3:9))+2):0,is=q.k==='m';for(let i=0;i<f;i++){const c=i%CARS,ds=G.s-CAR*(c+.5)+[-6,0,6][Math.random()*3|0];G.per.push({s:ds+(f>16?Math.random()-.5:0),sp:f>16?.75+Math.random()*.7:1,x:sd*1.6,m:evM(),on:2,tx:is?-5.75+(Math.random()-.5)*1.6:6.6,ts:q.es+(is?52.1:50+(Math.random()-.5)*2)+(ds-q.es>77?50:0),h:0,w:1.2+i*(f>60?.03:f>16?.07:.3),z:.96+Math.random()*.11,q:q.gi})}
  say(`${Math.abs(e)<.5?'Punktgenau':de(Math.abs(e),1)+' m '+(e<0?'zu früh':'zu weit')} gehalten, ${Math.abs(late)<=10?'pünktlich':Math.round(Math.abs(late))+' s '+(late>0?'zu spät':'zu früh')}`,Math.abs(e)<2?'good':'',5)}
function shut(){if(!G||paused||!G.door||G.dt<0)return;if(G.klemm)return say(`Die Tür ist blockiert. Erst die Türen ${G.side<0?'links':'rechts'} noch einmal freigeben.`,'bad',5);if(busy()){say('Es steigen noch Fahrgäste um. Danach schließen die Türen.','',3);G.want=1;return}G.want=0;G.dt=-1;if(G.jamI!==G.idx){G.jamI=G.idx;G.jam=Math.random()<(G.crowd?.15:[.015,.035,.11][opt.and])*KLEMM}if(G.crowd&&!G.idx)G.evN=Math.floor(G.pax);G.chime=1.6;for(let i=0;i<3;i++)snd.tone(880,.22,i*.36,.16,'triangle');snd.say(G.idx===W.ha.length-1?'Bitte nicht einsteigen.':'Zurückbleiben, bitte.')}
const pen=(n,t)=>{G.pen+=n;G.why.push(t)};
function force(t,n){if(G.zb)return;G.zb=1;G.zt=t;say('Zwangsbremsung: '+t,'bad',9);pen(n,t);for(let i=0;i<4;i++)snd.tone(620,.2,i*.26,.2,'square')}
/* Vorausfahrender Zug nach Fahrplan, mit einer zufälligen Verspätung */
function leadPlan(){const A=G.LA=[],D=G.LD=[];W.ha.forEach((q,i)=>{A[i]=i?Math.max(W.arr[i]-G.hw,D[i-1]+W.run[i]*.96):-99;D[i]=Math.max(W.dep[i]-G.hw,A[i]+20)+G.delay[i]})}
function lead(t){const n=W.ha.length,A=G.LA,D=G.LD;G.ldoor=0;for(let i=0;i<n;i++){if(i&&t<A[i]){const u=clamp((t-D[i-1])/(A[i]-D[i-1]),0,1);return mix(W.ha[i-1].stop,W.ha[i].stop,u*u*(3-2*u))}if(t<D[i]){if(t>A[i]+1.5&&t<D[i]-2.5)G.ldoor=i+1;return W.ha[i].stop}}const u=t-D[n-1];return W.ha[n-1].stop+(u<12?u*u*.42:60.48+(u-12)*10.08)}
/* Gegenzüge: beschleunigen und bremsen wie echte Züge, halten an jeder Station und enden in der Abstellanlage */
function putOpp(o,s){if(o.c){o.c.tr=null;o.c.lock=0;o.c=null}o.go=0;o.L=null;o.a=o.v=o.w=0;o.at=o.tg=null;const e=W.N-150;if(s>e){o.hid=1;o.s=s;o.wait=(s-e)/11}else{const q=W.st.find(q=>s>q.os-5&&s<q.os+170);if(q)s=q.os+175;o.hid=0;o.s=s;o.v=8}}
function oppStep(o,dt){const e=W.N-150;if(o.hid){o.wait-=dt;if(o.wait<=0){if(Math.abs(G.s-e)>900&&!G.opp.some(z=>z!==o&&!z.hid&&z.s>e-450)){o.hid=0;o.s=e;o.v=o.a=0;o.w=2}else o.wait=2}return}
  if(o.w>0){if(o.c&&!o.go&&o.at===o.c.q&&o.c.h===o.c.q.os&&!o.c.o){o.w=Math.max(1.9,o.w-dt);return}o.w-=dt;if(o.w<=0)o.at=null;return}
  if(!o.tg){let b=null;for(const q of W.st)if(q.os<o.s-.5&&(!b||q.os>b.os))b=q;o.tg=b||{os:36,end:1}}
  let d=o.s-o.tg.os,gap=1e9,lim=99;for(const z of G.opp)if(z!==o&&!z.hid&&z.s<o.s)gap=Math.min(gap,o.s-z.s-LEN-40);for(let s=o.s-60;s<o.s+LEN;s+=15)lim=Math.min(lim,W.V[clamp(s|0,0,W.N)]);
  if(o.c){const c=o.c;if(!o.go&&o.s>c.h-1)gap=Math.min(gap,o.s-c.h);else if(o.go&&c.lock&&G.s>c.p+3&&G.s-LEN<c.c){const e=c.o?c.j.s0+122:c.j.s1-44;if(o.s>e)gap=Math.min(gap,o.s-e)}}
  const dd=Math.min(d,gap),vt=Math.min(lim/3.6*.93,Math.sqrt(1.4*Math.max(0,dd-.05))),br=vt<lim/3.6*.93&&o.v>vt-.4,aT=clamp((vt-o.v)/.5-(br?.7:0),-1.2,.9);o.a+=clamp(aT-o.a,-1.6*dt,.9*dt);o.v=Math.max(0,o.v+o.a*dt);if(d>.1&&gap>.3)o.v=Math.max(o.v,Math.min(.2,o.v+.3*dt));o.s-=o.v*dt;
  if(d<=.03||d<.6&&o.v<.12){o.v=o.a=0;o.at=o.tg.end?null:o.tg;o.w=o.tg.end?1e9:22;o.tg=null}}
function signals(){const L=G.lead=lead(G.t),B=L-LEN,sg=W.sg;for(let i=sg.length-1;i>=0;i--){const g=sg[i];let k=i+1;while(sg[k]?.t==='v')k++;const nx=k<sg.length?sg[k].s:W.N+500;let red=g.t!=='v'&&(g.t==='z'||g.t==='y'&&G.t<6||L>g.s&&B<nx+20&&L<W.N-60||!!g.x&&g.x.some(c=>c.lock));if(g.t==='a'){if(G.t<W.dep[g.i]-4)red=true;else if(g.i>G.idx)red=true}g.r=red;g.y=!red&&k<sg.length&&sg[k].r;g.gy=!red&&!g.y&&!!g.lf}
  G.sig=sg.find(g=>g.s>G.s)||null}
const NM={5:'Fahren 5',4:'Fahren 4',3:'Fahren 3',2:'Fahren 2',1:'Fahren 1',0:'Rollen','-1':'Bremsen 1','-2':'Bremsen 2','-3':'Bremsen 3','-4':'Bremsen 4','-5':'Bremsen 5','-6':'Schnell'};
function setN(n){n=clamp(n,-6,5);if(G){if(n!==G.n&&navigator.vibrate)try{navigator.vibrate(8)}catch{}G.n=n;G.sifa=0}const y=5+(5-n)/11*90;$('knob').style.top=y+'%';$('lvl').innerHTML=n>0?`Fahren<small>Stufe ${n} von 5</small>`:n===0?'Rollen<small>kein Antrieb</small>':n===-6?'Schnell<small>Schnellbremse</small>':`Bremsen<small>Stufe ${-n} von 5</small>`;const t=$('trk');t.setAttribute('aria-valuenow',n);t.setAttribute('aria-valuetext',NM[n]);t.querySelectorAll('span').forEach(e=>e.classList.toggle('on',+e.dataset.n===n))}
const limit=()=>{let m=99;for(let s=Math.max(0,G.s-LEN|0);s<=G.s;s+=4)m=Math.min(m,W.V[s]);m=Math.min(m,W.V[G.s|0]);return G.auf>G.s?Math.min(25,m):m};
const outd=s=>W.T[clamp(s-50|0,0,W.N)]===2;
function forces(s,v,tr,br,pax){const m=168000+pax*75,mu=(outd(s)?[1.6,1.6,.98,.8][wet]:1.6)*m,wantT=tr*Math.min(235e3,2500e3/Math.max(Math.abs(v),1)),wantB=br*1.08*m,sl=wantT>mu*.72||wantB>mu?1:0,Ft=Math.min(wantT,mu*.72),Fb=Math.min(wantB,mu),k=Math.abs(at(W.K,s-50));
  const Fr=2600+v*v*(W.T[clamp(s|0,0,W.N)]===2?7:13)+(k>1e-4?m*9.81*.65/Math.max(60,1/k-55):0),b=Math.max(0,s-LEN),Fg=-m*9.81*(at(W.Y,s)-at(W.Y,b))/LEN;return{m,Ft,Fb,Fr,Fg,sl,me:m+15000}}
function move(s,v,f,dt){const d=f.Ft+f.Fg,r=f.Fb+f.Fr;let a;if(v===0){if(Math.abs(d)<=r)return 0;a=(d-Math.sign(d)*r)/f.me}else a=(d-Math.sign(v)*r)/f.me;let n=v+a*dt;if(v*n<0&&Math.abs(d)<=r)n=0;return n}
function stopAt(nt){let s=G.s,v=G.v,br=G.br,tr=G.tr;for(let i=0;i<400&&v>.05;i++){br+=clamp(nt-br,-.21,.21);tr=Math.max(0,tr-.2);v=move(s,v,forces(s,v,tr,br,G.pax),.3);s+=v*.3;if(s>W.N-5||s-G.s>1500)return 1e9}return v>.05?1e9:s}
// Abstand jeder Achse von der Zugspitze: zwei Drehgestelle mit je zwei Achsen je Wagen
// Im Führerstand hört man nur die ersten beiden Drehgestelle, von außen den ganzen Zug
const ACHS=[];for(let c=0;c<CARS;c++)for(const b of[3.3,15.7])for(const a of[-.95,.95])ACHS.push(c*CAR+b+a);
function step(dt){const g=G;g.t+=dt;signals();
  const q=W.ha[g.idx],lock=g.door>0;if(q&&(lock?g.t>W.dep[g.idx]&&!busy()&&W.sg.some(x=>x.t==='a'&&x.i===g.idx&&x.r):g.sig&&g.sig.r&&g.sig.s<q.stop&&g.v<8))g.held+=dt;let tT=g.n>0&&!lock&&!g.zb?g.n/5:0,tB=g.zb||g.n===-6?1.42:g.n<0?-g.n/5:0;if(lock)tB=1;if(opt.halt&&g.v===0&&g.n<=0)tB=Math.max(tB,.5);
  if(opt.halt&&g.n>0&&g.v===0&&g.br>.05){const f=forces(g.s,0,g.tr,0,g.pax);if(f.Ft+f.Fg<0)tB=.5}
  const rt=tB>1?1.4:.7;g.br+=clamp(tB-g.br,-rt*dt*1.3,rt*dt);g.tr+=clamp(tT-g.tr,-1.2*dt,.6*dt);
  const f=forces(g.s,g.v,g.tr,g.br,g.pax),v0=g.v;let v=lock?0:move(g.s,g.v,f,dt);const a=(v-v0)/dt;if(v===0&&v0!==0&&Math.abs(g.a)>.62&&Math.abs(v0)<.2){g.jolt=1;g.rough+=Math.min(12,(Math.abs(g.a)-.62)*22)}
  g.slip=f.sl&&g.v?.4:Math.max(0,g.slip-dt);const na=g.a+(a-g.a)*Math.min(1,dt*5),jk=(na-g.a)/dt;g.a=v===0&&v0!==0?0:na;if(Math.abs(jk)>1.1&&v)g.rough+=(Math.abs(jk)-1.1)*dt*6;g.jolt=Math.max(0,g.jolt-dt*1.6);
  const la=Math.abs(v*v*at(W.K,g.s-8))-1.05;if(la>0)g.rough+=la*dt*8;g.v=v;const s0=g.s;g.s=clamp(g.s+v*dt,120,W.N-10);
  if(v>.3)for(const k of W.kl)if(k<=g.s&&k>s0-LEN)for(const a of view?ACHS:ACHS.slice(0,4))if(s0-a<k&&g.s-a>=k)snd.klack(Math.min(1,.3+v*.05)*Math.exp(-a/38)*.5,(k-s0+a)/v);
  g.en+=(f.Ft*Math.max(0,v)/.86-(v>2.5?Math.min(f.Fb,2e5)*v*.42:0))*dt/3.6e6;
  // Sicherheitseinrichtungen
  for(const x of W.sg)if(s0<=x.s&&g.s>x.s){if(x.r){force('Halt zeigendes Signal überfahren',40);const i=W.sg.indexOf(x);g.auf=W.sg[i+1]?.s||0}}
  const km=v*3.6,lim=g.lim=limit();if(km>lim+3){if(!g.over)snd.tone(980,.35,0,.2,'square');g.over=true;if(km>lim+10)force(`${Math.round(km)} statt ${lim} km/h`,20)}else g.over=false;
  if(v<-.02){if(!g.back){g.back=1;say('Der Zug rollt zurück! Bremsen oder mehr Fahrstufe.','bad',4)}if(km<-5)force('Zurückgerollt',15)}else if(v>.3)g.back=0;
  if(opt.sifa&&v>1&&!g.zb){g.sifa+=dt;if(g.sifa>30&&(g.sifa*2|0)!==((g.sifa-dt)*2|0)&&g.sifa>32.5)snd.tone(760,.2,0,.2,'square');if(g.sifa>36)force('Sifa nicht bedient',15)}
  // Gegenzüge
  for(const o of[...g.opp]){oppStep(o,dt);if(o.s<g.s-700&&o.x){if(o.c){o.c.tr=null;o.c.lock=0}g.opp.splice(g.opp.indexOf(o),1)}else if(o.s<g.s-700)putOpp(o,Math.max(...g.opp.filter(z=>z!==o).map(z=>z.s),g.s+1100)+900+Math.random()*900)}
  // Türen
  if(g.dt>0&&g.door>0&&g.door<1){g.door=Math.min(1,g.door+dt/1.6);if(g.kp&&g.door>.8){g.kp.on=0;g.kp=null}}if(g.dt<0){g.chime-=dt;if(g.chime<0){g.door-=dt/1.8;if(g.jam&&g.door<.4)klemmt();else if(g.door<=0){g.door=0;g.dt=0;g.reo=g.idx;g.reoS=g.s;g.idx++;g.ann=-1}}}
  if(g.reo>=0&&Math.abs(g.s-g.reoS)>.3)g.reo=-1;
  const cw=g.mass&&g.pst===W.ha[g.idx]?.gi;if(cw&&g.door>0)drang(dt);
  if(g.door>=1&&g.dt>0){g.exT+=dt;if(g.want&&!busy())shut()}
  for(const p of g.per){if(cw&&p.on===1)continue;if(p.w>0&&(p.on===2||g.door>.6)){p.w-=dt;continue}if(p.on===1&&g.door>.6&&g.dt>0&&W.ha[g.idx]?.gi===p.q){if(p.ds===undefined){let b=1e9;for(let c=0;c<CARS;c++)for(const o of[-6,0,6]){const d=g.s-CAR*(c+.5)+o;if(Math.abs(d-p.s)<Math.abs(b-p.s))b=d}p.ds=b}walk(p,p.ds,g.side*1.3,dt*1.5);if(Math.abs(p.x)<1.5){p.on=0;}}else if(p.on===2){walk(p,p.ts,p.tx,dt*(p.back?2.3:1.3)*(p.sp||1));if(Math.hypot(p.s-p.ts,p.x-p.tx)<.3){p.on=0;if(p.back)Object.assign(p,{on:1,back:0,mv:0,h:p.zh,w:Math.random()})}}}
  cross();branch(dt);for(const z of W.st)if(z.pass&&g.pst!==z.gi&&z.stop-g.s<380&&z.stop-g.s>100){people(z);say(`${z.n}: Durchfahrt ohne Halt`,'',5)}
  // Ansage und verpasster Halt
  const nq=W.ha[g.idx];if(nq){const d=nq.stop-g.s;if(!lock&&g.ann!==g.idx&&d<380&&d>30&&v>3){g.ann=g.idx;if(g.pst!==nq.gi)people(nq);snd.tone(660,.35,0,.14);snd.tone(523,.5,.3,.14);const l=g.idx===W.ha.length-1;if(g.idx)setTimeout(()=>snd.say(`Nächster Halt: ${nq.n}. ${l?'Endstation. Bitte alle aussteigen.':'Ausstieg '+(nq.k==='m'?'links':'rechts')+'.'}${SBAHN[nq.n]?' Umsteigen zur S-Bahn.':''}`),900)}
    if(d<-6&&v===0&&g.miss!==g.idx&&!g.door&&d>-60){g.miss=g.idx;say('Zu weit gefahren. Die Türen bleiben zu, bitte weiterfahren.','bad',7)}
    if(d<-40){g.res.push({n:nq.n,miss:1,p:0});g.idx++;g.rough=0;say(`Halt ${nq.n} ausgelassen`,'bad',6)}}
  else if(!fin){const d=W.ye-g.s;if(!g.yd){g.yd=1;g.pax=0;say(`Fahrt endet in der Abstellanlage ${W.st[W.st.length-1].n}. Bis zur H-Tafel vor dem Prellbock fahren.`,'',8)}
    if(v===0&&d<12){g.park=(g.park||0)+dt;if(g.park>1.5)finish()}else{g.park=0;if(v===0&&d<120&&!g.yh){g.yh=1;say(`Noch ${Math.round(d)} m bis zur H-Tafel.`,'',5)}if(v>0)g.yh=0}
    if(g.s>W.N-28.5&&g.v>0){g.v=0;g.a=0;g.s=W.N-28.5;g.jolt=1;pen(30,'Prellbock berührt')}}}
function walk(p,s,x,d){const a=s-p.s,b=x-p.x,l=Math.hypot(a,b)||1;p.s+=a/l*Math.min(d,l);p.x+=b/l*Math.min(d,l);p.h=Math.atan2(b,a);p.mv=1}
function finish(){fin=true;paused=true;G.done=1;const r=G.res,n=W.ha.length,sum=Math.max(0,Math.round(r.reduce((a,x)=>a+x.p,0)/n-G.pen/n)),key=W.L.id;let b={};try{b=JSON.parse(localStorage.getItem('ubahn-best')||'{}');if(!G.rr&&sum>(b[key]||0)){b[key]=sum;localStorage.setItem('ubahn-best',JSON.stringify(b))}}catch{}
  let fz='';const ev=W.R.ev;if(ev){const l0=evLeft(),n=Math.min(l0,G.res[G.res.length-1]?.miss?0:G.evN||0),l=l0-n;(opt.fans||={})[ev.k]=l;save();fz=`<p><b>${de(n)} ${ev.wer}</b> ans Ziel gebracht. ${l?`Es warten noch ${de(l)}.`:'Der Bahnsteig ist leer, alle sind angekommen!'}</p>`}
  const km=(G.s-W.ys)/1000;dialog(`<h2>${sum>=90?'Meisterhaft gefahren':sum>=75?'Gut gefahren':sum>=50?'Angekommen':'Holprige Fahrt'}</h2>${fz}<div id="fig"><div><b>${sum}</b>von 100 Punkten</div><div><b>${de(G.en/km,1)}</b>kWh je km</div><div><b>${de(km,1)}</b>km gefahren</div><div><b>${G.pen?'−'+G.pen:'0'}</b>Abzug</div></div>
  <table><thead><tr><th>Halt</th><th>Halteplatz</th><th>Zeit</th><th>Komfort</th><th>Punkte</th></tr></thead><tbody>${r.map(x=>x.miss?`<tr><td>${x.n}</td><td colspan="3">ausgelassen</td><td>0</td></tr>`:`<tr><td>${x.n}</td><td>${(x.e<0?'−':'+')+de(Math.abs(x.e),1)} m</td><td>${(x.late<0?'−':'+')+Math.round(Math.abs(x.late))} s</td><td>${x.co} / 30</td><td>${x.p}</td></tr>`).join('')}</tbody></table>${G.why.length?`<p>Abzüge: ${G.why.map(t=>t).join('; ')}.</p>`:''}<div class="row"><button class="go" data-d="menu">Neue Fahrt</button><button data-d="again">${ev&&opt.fans[ev.k]?'Nächste Fuhre holen':'Noch einmal'}</button>${SBAHN[W.ha[W.ha.length-1].n]?umstieg(W.ha[W.ha.length-1].n,'Umsteigen zur S-Bahn'):''}</div>`)}
function dialog(h){$('dlg').firstElementChild.innerHTML=h;$('dlg').hidden=false}

/* ───── Bild je Zeitpunkt ───── */
const RED=[1,.12,.08],YEL=[1,.72,.08],GRN=[.1,1,.45];
function objs(own){return()=>{const J=[0,1,0];if(G){drawTrain(G.s,0,1,own===0,G.door,G.side);if(G.lead-LEN>G.s&&G.lead-G.s<1200&&G.lead<W.N-195)drawTrain(G.lead,0,1,false,G.ldoor?1:0,W.st[G.ldoor-1]?.k==='m'?-1:1);
    const dim=[.62,.62,.64,1];if(G.s<700){drawTrain(178,sideR,1,false,0,0,dim,zero,null,'leer');drawTrain(64,sideL,-1,false,0,0,dim,zero,null,'leer')}if(G.s>W.N-1000){drawTrain(W.N-37,sideR,1,false,0,0,dim,zero,null,'leer');drawTrain(W.N-150,sideL,-1,false,0,0,dim,zero,null,'leer')}for(const o of G.opp)if(!o.hid&&Math.abs(o.s-G.s)<900)drawTrain(o.s,oppX(o)||opp,-1,false,o.at&&o.w>2.5&&o.w<20.5?1:0,W.st.find(q=>Math.abs(o.s-q.os)<8)?.k==='m'?-1:1,undefined,base,oppLim(o),o.L||null);
    for(const q of W.st)if(q.nb&&Math.abs(q.es+80-G.s)<450)for(let k=0;k<2;k++){const z=nbTrain(q,k,G.t);if(z)drawTrain(z.s,()=>z.x,z.d,false,z.open,-1,undefined,zero,s=>s>q.es-49&&s<q.es+209,z.L)}
    drawFolk(G.per,G.s);
    for(const t of G.jt){const j=t.j,o=s=>jx(j,(t.t==='N'?jN:jF)(j,jw(j,s))),h=t.t==='F'?s=>jY(j,jw(j,s)):base;drawTrain(js(j,t.w),o,(t.away?1:-1)*j.dU,false,0,0,[.92,.92,.95,1],h,s=>{const w=jw(j,s);return w>66&&w<j.JL+50},j.o[0])}}
  for(const g of W.sg){if(Math.abs(g.s-(G?G.s:0))>950)continue;const f=fr(g.s-.0),O=W.T[g.s]===2,X=O?2.35:1.86;[[2.88,RED,g.r],[2.57,YEL,g.y||g.gy],[2.26,GRN,!g.r&&!g.y]].forEach(([y,c,on])=>{model([f.c,0,f.n],J,[-f.n,0,f.c],pt(f,X,y),.115);draw(M.dot,1,0,on?[...c,1]:[c[0]*.09,c[1]*.09,c[2]*.09,1])})}}}
function lights(){glows=[];if(!G)return;for(const g of W.sg){const d=g.s-G.s;if(d<-5||d>950)continue;const X=W.T[g.s]===2?2.35:1.86;glows.push([P(g.s-.1,X,g.r?2.88:g.y?2.57:2.26),.5,(g.r?RED:g.y?YEL:GRN).map(v=>v*.7)]);if(g.gy)glows.push([P(g.s-.1,X,2.57),.4,YEL.map(v=>v*.6)])}
  for(const o of G.opp)if(!o.hid&&o.s>G.s-5&&o.s-G.s<900&&(!o.c||oppLim(o)(o.s)))for(const x of[-.93,.93])glows.push([P(o.s-.3,(oppX(o)||opp)(o.s)+x,base(o.s)+1.05),1.1,[1,.95,.8]]);for(const t of G.jt){if(t.away)continue;const j=t.j,w=t.w-.4;if(w>66&&w<j.JL+40){const s=js(j,w),z=(t.t==='N'?jN:jF)(j,w),y=t.t==='F'?jY(j,w):base(s);if(Math.abs(s-G.s)<500)for(const x of[-.85,.85])glows.push([P(s,jx(j,z)+x,y+1.08),.8,[1,.95,.8]])}}if(G.lead-LEN>G.s&&G.lead<W.N-195)for(const x of[-.93,.93])glows.push([P(G.lead-LEN-.3,x,1.05),.45,[.8,.06,.04]])}
let shake=0;
function frame3(){const w=cv.width,h=cv.height;frameBegin(w,h,stufe());lights();
  if(!G)return;
  const T=performance.now()/1000,vb=calm?0:Math.min(1,Math.abs(G.v)/22),bx=Math.sin(T*7.3)*.006*vb,by=(Math.sin(T*11.7)*.006+Math.sin(T*23)*.003)*vb+Math.sin(G.jolt*12)*G.jolt*.02;
  if(view===0){const s=G.s-.9,k=fr(s).k,p=P(s,.05+bx,2.35+by),q=P(s+16,.03,1.98+by*.5);const f=sub(q,p);f[1]-=clamp(G.a,-1.5,1.5)*-.18;scene({p,f,roll:k*.8,s:G.s,w:1,objs:objs(0),roof:0},0,0,w,h,w>h?1.02:1.25,.2)}
  else{const hq=W.st.find(q=>G.s>q.es+60&&G.s<q.es+150),dz=hq?clamp(hq.es+143.8-G.s,.8,15):15;G.cz=G.cz===undefined?dz:G.cz+(dz-G.cz)*.06;const s=Math.min(W.N-12,G.s+G.cz),t=W.T[s|0],q=t===3?W.st[stAt(s)]:null;let x=1.35,y=3.1;if(t===2){const gh=at(W.GH,s);x=gh>.2?1.9:11;y=gh>.2?3.4:Math.max(2.6,gh+4.5);if(gh<-3){x=9;y=3.4}}else if(t===5){x=1;y=3.6}else if(t===0||t===6||t===7){x=1.2;y=3.3}else if(q){x=q.k==='m'?-3.4:3.4;y=2.8}else if(t===4){x=-2.1;y=2.9}
    if(W.ct!==t){W.ct=t;W.cam=null}const m=W.cam||=[x,y];m[0]+=(x-m[0])*.04;m[1]+=(y-m[1])*.04;const p=P(s,m[0],m[1]);scene({p,f:sub(P(G.s-12-(15-G.cz)*1.6,(15-G.cz)*.06*(m[0]>0?1:-1),1.7),p),s,w:-1,objs:objs(1)},0,0,w,h,.95,.15)}
  const mo=$('mon'),mq=reop()||W.ha[G.idx];if(!mo.hidden&&!mq)mo.hidden=true;if(!mo.hidden){const v=$('view').getBoundingClientRect(),r=mo.getBoundingClientRect(),k=w/v.width,q=mq,sd=q.k==='m'?-1:1,s=G.s+1,p=P(s,sd*2.5,3.05);glows=[];scene({p,f:sub(P(s-30,sd*2.15,1.5),p),s,w:-1,objs:objs(1),roof:1},Math.round((r.left-v.left)*k),Math.round((v.bottom-r.bottom)*k),Math.round(r.width*k),Math.round(r.height*k),.75,.15)}
  frameEnd()}

/* ───── Tacho und Streckenband ───── */
function c2(id){const c=$(id),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);return[x,r.width,r.height]}
const FT='Overpass,"Segoe UI",sans-serif';
function tacho(){const[x,w,h]=c2('tc'),R=Math.min(w/2,h/1.86)-2,cx=w/2,cy=R+2,an=v=>Math.PI*.8+clamp(v,0,100)/100*Math.PI*1.4,km=Math.abs(G.v*3.6);x.beginPath();x.arc(cx,cy,R,0,7);x.fillStyle='#0c100f';x.fill();
  x.lineWidth=7;x.strokeStyle='#c81e12';x.beginPath();x.arc(cx,cy,R-6,an(G.lim||0),an(100));x.stroke();x.strokeStyle='#3b4441';x.beginPath();x.arc(cx,cy,R-6,an(0),an(G.lim||0));x.stroke();
  x.textAlign='center';x.textBaseline='middle';for(let v=0;v<=100;v+=5){const a=an(v),b=v%10?5:11;x.strokeStyle='#f4f3ee';x.lineWidth=v%10?1:2.5;x.beginPath();x.moveTo(cx+Math.cos(a)*(R-11),cy+Math.sin(a)*(R-11));x.lineTo(cx+Math.cos(a)*(R-11-b),cy+Math.sin(a)*(R-11-b));x.stroke();if(v%20===0){x.fillStyle='#d8dcd8';x.font=`600 14px ${FT}`;x.fillText(v,cx+Math.cos(a)*(R-33),cy+Math.sin(a)*(R-33))}}
  const a=an(km);x.strokeStyle=G.over?'#ff4a3d':'#fff';x.lineCap='round';x.lineWidth=4;x.beginPath();x.moveTo(cx-Math.cos(a)*10,cy-Math.sin(a)*10);x.lineTo(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20));x.stroke();x.fillStyle='#50585a';x.beginPath();x.arc(cx,cy,8,0,7);x.fill();
  x.fillStyle=G.over?'#ff6a5e':'#fff';x.font=`800 32px ${FT}`;x.fillText(Math.round(km),cx,cy+R*.45);x.font=`400 13px ${FT}`;x.fillStyle='#bfc4bf';x.fillText('km/h',cx,cy-R*.36);
  // Neigung am Zug
  const g=(at(W.Y,G.s)-at(W.Y,G.s-LEN))/LEN*1000,gt=Math.abs(g)<1?'eben':(g>0?'▲ ':'▼ ')+Math.round(Math.abs(g))+' ‰';x.font=`800 17px ${FT}`;x.fillStyle=Math.abs(g)<1?'#bfc4bf':g>0?'#ffc65c':'#7fc4ff';x.fillText(gt,cx,cy+R*.45+25)}
function band(){const[x,w,h]=c2('sc'),B=110,F=w<360?700:1050,k=w/(B+F),X=s=>(s-G.s+B)*k,top=34,cb=h-25,hy=(top+cb)/2+4;let mean=0;for(let i=0;i<8;i++)mean+=at(W.Y,G.s+i*F/9)/8;const my=G.my=G.my===undefined?mean:G.my+(mean-G.my)*.08,sc=Math.min(1.5,(cb-top)/62),Y=s=>clamp(hy-(at(W.Y,s)-my)*sc,top+4,cb-9);
  x.textBaseline='middle';x.textAlign='center';const a=Math.max(0,G.s-B),b=Math.min(W.N,G.s+F);
  // Untergrund
  x.beginPath();x.moveTo(X(a),cb);for(let s=a;s<b;s+=10)x.lineTo(X(s),Y(s));x.lineTo(X(b),Y(b));x.lineTo(X(b),cb);x.fillStyle='#24302d';x.fill();
  let ls=-1;for(let s=a;s<=b;s+=10){const t=W.T[s|0]===2;if(t&&ls<0)ls=s;if((!t||s+10>b)&&ls>=0){x.fillStyle='#ffffff14';x.fillRect(X(ls),top,X(s)-X(ls),cb-top);ls=-1}}
  x.beginPath();for(let s=a;s<=b;s+=10)x.lineTo(X(s),Y(s));x.strokeStyle='#f4f3ee';x.lineWidth=3;x.stroke();
  x.beginPath();for(let s=Math.max(a,G.s-LEN);s<=G.s;s+=6)x.lineTo(X(s),Y(s)-4);x.strokeStyle=W.L.c;x.lineWidth=7;x.stroke();
  // Neigungen und Bögen
  let lx=-99;for(const e of W.els){if(e.s+e.l<a||e.s>b)continue;const x0=Math.max(X(e.s),0),x1=Math.min(X(e.s+e.l),w),m=(x0+x1)/2;if(e.g&&x1-x0>38){x.font=`600 14px ${FT}`;x.fillStyle=e.g>0?'#ffc65c':'#7fc4ff';x.fillText((e.g>0?'▲':'▼')+Math.abs(e.g),m,Math.min(cb-7,Y(G.s+(m/k-B))+16))}
    if(e.r){const d=clamp(1800/Math.abs(e.r),4,9)*Math.sign(e.r);x.strokeStyle='#d8dcd8';x.lineWidth=2;x.beginPath();x.moveTo(x0,cb+12);x.quadraticCurveTo(x0+4,cb+12+d,x0+10,cb+12+d);x.lineTo(x1-10,cb+12+d);x.quadraticCurveTo(x1-4,cb+12+d,x1,cb+12);x.stroke();if(x1-x0>62){const t=(e.r>0?'rechts ':'links ')+Math.abs(e.r);x.font=`400 13px ${FT}`;const q=x.measureText(t).width;if(q<x1-x0-8){x.fillStyle='#0c100f';x.fillRect(m-q/2-3,cb+3,q+6,20);x.fillStyle='#d8dcd8';x.fillText(t,m,cb+13)}}}else{x.strokeStyle='#59625f';x.lineWidth=2;x.beginPath();x.moveTo(x0,cb+12);x.lineTo(x1,cb+12);x.stroke()}}
  // Tempo
  let pv=W.V[a|0];for(let s=(a|0)+1;s<b;s++)if(W.V[s]!==pv){pv=W.V[s];const q=X(s);if(q>14&&q-lx>30&&q<w-14){lx=q;x.strokeStyle='#ffffff40';x.lineWidth=1;x.setLineDash([3,3]);x.beginPath();x.moveTo(q,28);x.lineTo(q,Y(s));x.stroke();x.setLineDash([]);x.beginPath();x.arc(q,16,13,0,7);x.fillStyle='#fff';x.fill();x.strokeStyle='#d8232a';x.lineWidth=3;x.stroke();x.fillStyle='#111';x.font=`800 13px ${FT}`;x.fillText(pv,q,17)}}
  // Bahnhöfe
  for(const j of W.jn){if(j.s1<a||j.s0>b)continue;const m=clamp(X((j.s0+j.s1)/2),30,w-30),y0=Y((j.s0+j.s1)/2),q=j.sg*j.dU;x.strokeStyle=j.o[0].c;x.lineWidth=3;x.beginPath();const p0=X(j.dU>0?j.s0:j.s1),p1=X(j.dU>0?j.s1:j.s0),u=-16;x.moveTo(p0,y0);x.lineTo(mix(p0,p1,.3),y0+u);x.lineTo(p1,y0+u);x.stroke();x.font=`800 13px ${FT}`;const t=j.o.map(l=>l.kz||l.id).join(' '),mw=x.measureText(t).width+8;x.fillStyle=j.o[0].c;x.fillRect(m-mw/2,y0+u-22,mw,18);x.fillStyle='#fff';x.fillText(t,m,y0+u-12)}
  W.st.forEach((q,i)=>{if(q.p1<a||q.p0>b)return;const x0=X(q.p0),x1=X(q.p1),y=Y(q.stop),dn=q.pass?q.es<G.s:q.hi<G.idx;x.fillStyle=dn||q.pass?'#7a8380':'#fff';x.fillRect(x0,y-11,x1-x0,6);if(!dn){x.font=`600 14px ${FT}`;const t=x.measureText(q.n).width/2;x.fillText(q.pass?q.n+' (ohne Halt)':q.n,clamp((x0+x1)/2,t+4,Math.max(t+4,w-t-4)),y>top+30?y-22:y+18)}});
  for(const[u,v,z]of[[20,185,W.ys],[W.N-190,W.N-20,W.ye]])if(v>a&&u<b){const x0=X(u),x1=X(v),y=Y(z);x.fillStyle='#8fb3c9';x.fillRect(x0,y-11,x1-x0,6);x.font=`600 14px ${FT}`;const m=x.measureText('Abstellanlage').width/2;x.fillText('Abstellanlage',clamp((x0+x1)/2,m+4,Math.max(m+4,w-m-4)),y-22)}
  for(const g of W.sg)if(g.s>a&&g.s<b){x.fillStyle=g.r?'#ff4a3d':g.y?'#ffd21f':'#46e07f';x.beginPath();x.arc(X(g.s),Y(g.s)-13,5,0,7);x.fill();if(g.gy){x.fillStyle='#ffd21f';x.beginPath();x.arc(X(g.s),Y(g.s)-13,5,0,Math.PI);x.fill();x.beginPath();x.arc(X(g.s),Y(g.s)-13,5,0,7)}x.strokeStyle='#000';x.lineWidth=1;x.stroke()}
  // Anhaltepunkt
  if(G.v>1){const nt=G.zb||G.n===-6?1.42:G.n<0?-G.n/5:.6,s=stopAt(nt);G.stp=s;if(s<b){const q=X(s);x.strokeStyle=G.n<0||G.zb?'#ff9d2e':'#ff9d2e90';x.lineWidth=3;x.beginPath();x.moveTo(q,top-2);x.lineTo(q,cb);x.stroke();x.font=`600 13px ${FT}`;const t=G.n<0||G.zb?'Halt':'Halt mit B3',m=x.measureText(t).width+10,z=clamp(q,m/2,w-m/2);x.fillStyle='#ff9d2e';x.fillRect(z-m/2,cb-19,m,18);x.fillStyle='#1d1500';x.fillText(t,z,cb-9)}}}
function hud(){const last=G.idx>=W.ha.length,q=last?{n:'Abstellanlage',stop:W.ye}:W.ha[G.idx],d=q.stop-G.s,at0=!last&&Math.abs(d)<9;$('hn').textContent=q.n;const m=Math.abs(d)<100?de(d,1):de(Math.round(d/10)*10);
  const w=G.door?G.idx:G.idx&&G.s<W.ha[G.idx-1].es+150&&G.t<W.dep[G.idx-1]?G.idx-1:-1;$('hd').textContent=G.door?`Abfahrt ${clock(W.dep[G.idx])}${G.crowd&&!G.idx?`, ${Math.floor(G.pax)} an Bord`:''}`:m+' m, '+(last?'Fahrtende':`Ausstieg ${q.k==='m'?'links':'rechts'}`);
  const ref=w<0?0:G.t-W.dep[w];$('ht').textContent=clock(G.t);$('hp').textContent=w<0?`Ankunft ${clock(last?W.yarr:W.arr[G.idx])}`:ref<0?`Abfahrt in ${Math.ceil(-ref)} s`:`${Math.floor(ref)} s über Plan`;
  const g=G.sig,L=(i,c,t)=>{const e=$(i);e.className=c;if(t&&e.textContent!==t)e.textContent=t};const sd=g?g.s-G.s:1e9;L('l1',sd<700?(g.r?'r':g.y?'y':g.gy?'gy':'g'):'',sd<700?(g.r?'Halt':g.y?'Halt erwarten':g.gy?`Langsam ${g.lf}`:'Fahrt frei'):'Signal');L('l2',G.klemm?'r':G.door?'y':'g',G.klemm?'Tür blockiert':G.door?'Türen offen':'Türen zu');L('l3',G.over?'r':'',`max. ${G.lim||0}`);L('l4',G.slip>0?'y':'',G.n>0&&G.slip>0?'Schleudern':'Gleitschutz');
  const re=reop(),c=re||!last&&canDoor()&&!G.door,s=(re||q).k==='m'?-1:1;$('dl').className=G.klemm&&G.side<0?'rdy':G.door&&G.side<0?'open':c&&s<0?'rdy':'';$('dr').className=G.klemm&&G.side>0?'rdy':G.door&&G.side>0?'open':c&&s>0?'rdy':'';$('dc').className=G.door&&G.dt>0&&!busy()?'rdy':'';$('dc').disabled=!G.door||G.dt<0;
  $('zl').disabled=!(G.zb&&G.v===0);$('zl').className=G.zb?'on':'';$('sf').className=G.sifa>30?'on':'';
  const mo=!(view===0&&G.v===0&&(at0||re));if($('mon').hidden!==mo)$('mon').hidden=mo}
let lt=0,acc=0,fc=0,slow=0,scl=1;
function size(){const r=$('view').getBoundingClientRect(),d=Math.min(devicePixelRatio||1,[1.15,1.5,2][stufe()])*scl,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.1,(t-lt)/1000);lt=t;if(document.hidden)return;
  if(G&&!paused){acc+=dt;while(acc>1/60){acc-=1/60;if(!paused)step(1/60)}if(msgT>0&&(msgT-=dt)<=0)$('msg').hidden=true;
    slow+=(dt-slow)*.03;if(++fc%120===0){if(slow>.03&&scl>(stufe()>1?.6:.55))scl*=.85;else if(slow>.03&&stufe()>1){pcOff=true;scl=1;say('Die Grafikstufe PC ist für dieses Gerät zu schwer. Es geht mit „Hoch“ weiter.','',7)}else if(slow<.0185&&scl<1)scl=Math.min(1,scl*1.08)}}
  if(!G||self.halt3d)return;size();stream(G.s,false);frame3();if(G){if(fc%3===0||paused){tacho();band()}if(fc%6===0||paused)hud()}if(fc%4===0||paused)snd.run(!paused)}
