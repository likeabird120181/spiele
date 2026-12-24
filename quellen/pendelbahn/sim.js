'use strict';
/* Pendelbahn: zwei Kabinen an einem Zugseil. S.s = Lage der roten Kabine in m ab Tal, die gelbe hängt bei L - S.s. */
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const XB=1080,YB=640,FL=1.6,HANG=8,GRIP=FL+HANG,BZ=6,CAP=80,VMAX=10,TAKT=360;
const GP=[[-300,16],[-120,3],[-62,0,0],[46,0,0],[190,34],[310,120],[420,214],[540,262],[690,300],[800,404],[890,506],[960,574],[1030,606],[1080,640,0],[1180,640,0],[1300,672],[1500,790]];
const base=x=>{x=clamp(x,-300,1500);let i=0;while(i<GP.length-2&&x>GP[i+1][0])i++;const m=j=>GP[j][2]??(GP[Math.min(j+1,GP.length-1)][1]-GP[Math.max(j-1,0)][1])/(GP[Math.min(j+1,GP.length-1)][0]-GP[Math.max(j-1,0)][0]);
  const a=GP[i],b=GP[i+1],h=b[0]-a[0],t=(x-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*m(i)+(3*t2-2*t3)*b[1]+(t3-t2)*h*m(i+1)};
const TOW=[[440,base(440)+46],[955,base(955)+52]];
const ROPE=(()=>{const K=[[0,GRIP],[7,GRIP],...TOW,[XB-7,YB+GRIP],[XB,YB+GRIP]],P=[];let s=0;for(let i=0;i<K.length-1;i++){const[a,b]=[K[i],K[i+1]],L=b[0]-a[0],n=Math.max(2,Math.ceil(L/5));for(let j=i?1:0;j<=n;j++){const t=j/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)-(L>20?4*t*(1-t)*L*L/11000:0);if(P.length){const q=P[P.length-1];s+=Math.hypot(x-q[0],y-q[1])}P.push([x,y,s])}}return P})();
const L=ROPE[ROPE.length-1][2],at=s=>{s=clamp(s,-1,L+1);let a=0,b=ROPE.length-1;while(b-a>1){const m=a+b>>1;ROPE[m][2]<=s?a=m:b=m}const p=ROPE[a],q=ROPE[b],t=(s-p[2])/(q[2]-p[2]);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t),(q[1]-p[1])/(q[2]-p[2])]};
const TS2=TOW.map(t=>ROPE.find(p=>p[0]>=t[0]-.01)[2]);
const stw=(st,x,z)=>st?[XB-x,-z]:[x,z];
let S,pid=1;const COL=['#d8302b','#1f66c4','#f0b21a','#249a5c','#8d3aa0','#ee7a26','#19a0b4','#e35c93','#3d4452','#9cc52e','#f2f2ee'],NAM=['Rot','Gelb'];
const mk=k=>({id:pid++,k:k||(Math.random()<.62?'ski':Math.random()<.4?'board':Math.random()<.4?'kind':'fuss'),c:pick(COL),p:pick(['#22262e','#2f3a55','#4a4038','#5b6066']),h:pick(['#1c2024','#f0f0ec','#c9312c','#2a62a8']),t0:S?S.t:0});
const uhr=(t=S.t)=>String(t/3600|0).padStart(2,'0')+':'+String(t/60%60|0).padStart(2,'0');
const log=m=>{S.log.unshift([uhr(),m]);if(S.log.length>120)S.log.pop()};
const fx={say(){},beep(){},look(){},end(){}};
function neu(start,lev){const t=start==='frueh'?8*3600+900:start==='sturm'?14*3600+1800:10*3600;S=null;
  S={start,lev,t,s:0,v:0,at:0,dock:1,lever:0,halt:0,lock:0,not:0,help:1,on:1,kind:'haupt',tueren:0,tz:0,bf:0,bt:0,dep:Math.ceil((t+150)/60)*60,war:0,
    cab:[{pax:[],th:0,w:0,q:0},{pax:[],th:0,w:0,q:0}],q:[],qb:[],walk:[],inc:[],iid:1,next:100,ev:null,wind:start==='sturm'?34:12,wz:start==='sturm'?52:14,wt:260,wg:0,vw:7,vd:VMAX,neb:0,nz:start==='sturm'?.75:0,nt:400,over:0,
    offen:start!=='frueh',eis:start==='frueh'?1:0,cap:CAP,sat:92,calm:0,arr:0,arb:0,bl:0,speed:1,ende:0,log:[],
    st:{f:0,up:0,down:0,w:0,p:0,dock:0,nd:0,best:9,trips:0,inc:0,stopT:0}};
  if(S.offen){for(let i=0;i<(start==='mittag'?64:30);i++)S.q.push(mk());for(let i=0;i<(start==='mittag'?14:58);i++)S.qb.push(mk())}
  log(start==='frueh'?'Dienstbeginn. Über Nacht hat es das Tragseil vereist':'Dienst übernommen');if(start==='frueh')S.inc.push({id:S.iid++,k:'eis',s:0,p:0,t0:S.t});return S}
const steht=()=>Math.abs(S.v)<.015,dir=()=>S.at?-1:1,rest=()=>S.at?S.s:L-S.s,weit=()=>L-rest(),hoch=()=>S.at?1:0; // hoch: Kabine, die bergauf fährt
const amTal=()=>S.at?1:0,amBerg=()=>S.at?0:1; // Kabine je Station, solange angedockt
/* zulässige Geschwindigkeit */
const vtow=()=>S.vw;
function deckel(){return S.vd}
function ziel(){let m=S.kind==='not'?1.5:VMAX;m=Math.min(m,[10,7,5][S.wg]);if(S.inc.some(i=>(i.k==='verl'||i.k==='wasser')&&i.s===1))m=Math.min(m,7);if(S.eis)m=Math.min(m,4);return m}
/* Grenzen sinken langsam, damit eine Böe nicht sofort die Überwachung auslöst */
function grenzen(dt){const w=S.wind;S.wg=w>62?2:w>47?Math.max(1,S.wg&&w>57?S.wg:1):w<42?0:Math.min(S.wg,1);const n=(a,b)=>b>=a?b:Math.max(b,a-.28*dt);S.vw=n(S.vw,S.wg?4:7);S.vd=n(S.vd,ziel())}
function vlim(){const e=weit(),d=rest(),q=(v,x)=>x<=0?v:Math.sqrt(v*v+2*.42*x);let m=deckel();m=Math.min(m,q(2,e-14),d<1.2?.4:q(.4,d-1.2));for(const T of TS2)for(const p of[S.s,L-S.s]){const up=(p===S.s)===(dir()>0),x=up?T-p:p-T;if(x>-22)m=Math.min(m,q(vtow(),x-22))}return m}
function sperre(){if(S.lock)return'Sicherheitskreis ist offen: zuerst quittieren.';if(S.dock&&(S.tueren||S.tz>.02))return'Zuerst die Türen schließen.';if(S.dock&&!S.bf)return'Die Bergstation hat noch nicht „fertig“ gemeldet.';for(const i of S.inc){const h=INC[i.k].hold&&INC[i.k].hold(i);if(h)return h}
  if(S.fault&&S.kind==='haupt')return'Hauptantrieb gestört. Hilfsantrieb starten.';if(S.ende)return'Feierabend.';return null}
const vsoll=()=>VMAX*Math.pow(S.lever,1.6);
function hebel(x){if(x>.01&&steht()&&!S.halt){const g=sperre();if(g){S.lever=0;fx.say(g,1);return false}}S.halt=0;S.lever=x<.03?0:x;return true}
function halten(not){S.lever=0;if(!steht())log(not?'NOT-HALT':'Halt');if(not){S.not=1;S.lock=1;fx.beep('alarm')}S.halt=0}
function trip(m){S.st.trips++;S.sat-=3;log(m);halten(1);fx.say(m,1);S.speed=1}
/* Vorfälle */
const find=k=>S.inc.find(i=>i.k===k),done=(i,m,b=1)=>{S.inc=S.inc.filter(x=>x!==i);S.st.inc++;S.sat=Math.min(100,S.sat+b);log(m);fx.beep('ok')};
function neuInc(k,o={}){const i={id:S.iid++,k,s:0,p:0,t0:S.t,...o};S.inc.push(i);S.speed=1;fx.beep(INC[k].tel?'tel':'warn');log(INC[k].n);return i}
const offenAn=()=>S.dock&&S.tz>.95;
const INC={
 eis:{n:'Tragseil ist vereist',d:1,txt:i=>S.dock&&!i.s?'Vor dem ersten Gast fährst du leer als Eisfahrt hinauf. Höchstens 4 m/s, die Eisabstreifer brauchen Zeit.':'Eisfahrt läuft. Bleib unter 4 m/s, bis die Kabine oben steht.',acts:()=>[],tick(i){if(!S.dock)i.s=1;if(i.s&&S.dock){S.eis=0;S.offen=true;done(i,'Tragseil ist eisfrei, Bahn geöffnet',3);for(let j=0;j<55;j++)S.q.push(mk());fx.say('Seil ist frei. Die Bahn ist jetzt für Gäste offen.')}}},
 ueber:{n:'Kabine ist überladen',d:1,txt:i=>i.s?'Die letzten Gäste steigen wieder aus.':`Die Waage zeigt ${CAP+i.x} Personen. Erlaubt sind ${CAP}.`,acts:i=>i.s?[]:[['Letzte Gäste bitten auszusteigen',()=>{i.s=1}]],tick(i,dt){if(i.s&&(i.p+=dt/6)>=1){const c=S.cab[amTal()];for(let j=0;j<i.x;j++)S.q.unshift(c.pax.pop());done(i,'Überladung behoben')}},hold:()=>'Die Kabine ist überladen.'},
 tuer:{n:'Tür schließt nicht',d:1,txt:i=>i.s?'Der Kabinenbegleiter räumt die Türschwelle frei.':'Ein Skistock klemmt in der Führung.',acts:i=>i.s?[]:[['Türbereich freimachen',()=>{i.s=1}]],tick(i,dt){if(i.s&&(i.p+=dt/6)>=1)done(i,'Tür ist zu')},hold:()=>'Die Tür ist noch nicht verriegelt.'},
 verl:{n:'Pistenrettung: Verletzter am Berg',tel:1,d:1,txt:i=>i.s===2?'Der Rettungsdienst übernimmt den Patienten.':i.s===1?(S.dock&&S.at!==i.at?'Türen öffnen, der Rettungswagen wartet.':'Der Akia ist in der Kabine. Fahr ruhig, höchstens 7 m/s.'):S.dock?(offenAn()?'Der Akia wird am Berg in die Kabine geschoben.':'Türen öffnen, damit der Akia am Berg in die Kabine kann.'):'Der Akia wartet am Berg auf die nächste Talfahrt.',acts:()=>[],
  tick(i,dt){if(i.s===0&&offenAn()&&(i.p+=dt/16)>=1){i.s=1;i.p=0;i.at=S.at;i.cab=amBerg();log('Verletzter in Kabine '+NAM[i.cab])}else if(i.s===1&&offenAn()&&S.at!==i.at){i.s=2;i.p=0}else if(i.s===2&&(i.p+=dt/12)>=1){const m=Math.round((S.t-i.t0)/60);done(i,`Verletzter übergeben, ${m} Minuten nach dem Notruf`,m<11?5:2);fx.say(`Übergabe erledigt, ${m} Minuten nach dem Notruf.`)}},hold:i=>i.s===0&&i.p>0?'Der Akia wird noch verladen.':i.s===2?'Der Patient wird noch übergeben.':null},
 wasser:{n:'Wassertank für das Gipfelhaus',tel:1,txt:i=>i.s===2?'Der Tank wird am Berg ausgeladen.':i.s===1?(S.dock&&S.at!==i.at?'Türen öffnen, der Tank wird ausgeladen.':'Der Tank wiegt drei Tonnen. Höchstens 7 m/s, bergauf reagiert die Bahn träger.'):S.dock?(S.cab[amTal()].pax.length>40?'Für den Tank ist die Kabine schon zu voll. Nimm ihn bei der nächsten Bergfahrt mit.':offenAn()?'Der Tank wird in die Kabine gerollt.':'Türen öffnen, damit der Tank in die Kabine kann.'):'Der Tank wartet im Tal auf die nächste Bergfahrt und braucht die halbe Kabine.',acts:()=>[],
  tick(i,dt){if(i.s===0&&offenAn()&&S.cab[amTal()].pax.length<=40&&(i.p+=dt/14)>=1){i.s=1;i.p=0;i.at=S.at;i.cab=amTal();log('Wassertank in Kabine '+NAM[i.cab])}else if(i.s===1&&offenAn()&&S.at!==i.at){i.s=2;i.p=0}else if(i.s===2&&(i.p+=dt/12)>=1)done(i,'Wassertank am Berg ausgeladen',2)},hold:i=>i.s===0&&i.p>0?'Der Tank wird noch verladen.':i.s===2?'Der Tank wird noch ausgeladen.':null},
 notruf:{n:'Notruf aus der Kabine',tel:1,d:1,txt:i=>i.s===0?`In Kabine ${NAM[i.cab]} hat jemand den Notruf gedrückt.`:i.s===1?'Du sprichst mit der Kabine.':'Ein Gast hat Kreislaufprobleme. Fahr zügig weiter, an der Station wartet ein Sanitäter.',acts:i=>i.s===0?[['Sprechen',()=>{i.s=1}]]:[],tick(i,dt){if(i.s===1&&(i.p+=dt/7)>=1){i.p=0;if(i.x)i.s=2;else done(i,'Notruf: Höhenangst, der Begleiter kümmert sich')}if(i.s===2&&offenAn())done(i,'Sanitäter hat den Gast übernommen',3);if(i.s===0&&(i.a=(i.a||0)+dt)>25){i.a=0;S.sat-=3;fx.say('Der Notruf ist noch nicht beantwortet.',1)}}},
 schirm:{n:'Gleitschirm an der Trasse',tel:1,d:1,txt:i=>steht()?'Die Bahn steht. Der Pilot fliegt aus der Trasse.':'Ein Gleitschirm treibt auf das Tragseil zu. Sofort Halt!',acts:()=>[],tick(i,dt){if(steht()){if((i.p+=dt/i.dur)>=1){done(i,'Trasse ist frei',2);fx.say('Die Trasse ist frei. Weiterfahren.')}}else if((i.a=(i.a||0)+dt)>9&&S.lever>0)trip('Kabinenbegleiter hat NOT-HALT gedrückt')},hold:()=>'Der Gleitschirm ist noch in der Trasse.'},
 antr:{n:'Hauptantrieb gestört',d:1,txt:i=>S.kind==='not'?'Der Hilfsantrieb zieht mit 1,5 m/s. Bring die Kabinen in die Stationen, dort wird repariert.':S.dock&&i.s===3?'Der Techniker tauscht den Regler.':i.s===1?'Der Hilfsantrieb wird eingekuppelt.':'Der Umrichter ist ausgefallen. Mit dem Hilfsantrieb kommen die Gäste noch an.',acts:i=>i.s===0?[['Hilfsantrieb einkuppeln',()=>{i.s=1},!steht()]]:[],tick(i,dt){if(i.s===1&&(i.p+=dt/14)>=1){i.s=2;i.p=0;S.kind='not';fx.say('Hilfsantrieb bereit. Quittieren, dann den Fahrhebel vorlegen.')}if(i.s===2&&S.dock){i.s=3;S.kind='haupt'}if(i.s===3&&(i.p+=dt/45)>=1){S.fault=0;done(i,'Hauptantrieb wieder in Betrieb',2)}},hold:i=>i.s===3?'Der Techniker arbeitet noch am Antrieb.':null},
 wind:{n:'Windwarnung',tel:1,txt:()=>`Böen mit ${Math.round(S.wind)} km/h. Höchstens ${S.wg>1?5:7} m/s auf der Strecke und 4 m/s an den Stützen.`+(S.wind>72?' Lass nach dieser Fahrt niemanden mehr einsteigen.':''),acts:()=>[],tick(i){if(S.wind<41&&S.wz<41)done(i,'Wind hat nachgelassen')}}};
const FAHRT=['notruf','schirm','antr'],STAT=['ueber','tuer','verl','wasser'],GEW={notruf:3,schirm:2,antr:1,ueber:3,tuer:1.5,verl:3,wasser:3,wind:1.5};
function ausl(k){if(find(k))return;if(k==='wind'){S.wz=rnd(52,74);S.wt=300;return}if(k==='nebel'){S.nz=.85;S.nt=500;return}
  if(k==='verl'||k==='wasser')return neuInc(k);if(k==='antr'&&!S.dock){S.fault=1;neuInc(k);return trip('Hauptantrieb ausgefallen')}
  if(k==='notruf'&&!S.dock)return neuInc(k,{cab:S.cab[0].pax.length?0:1,x:Math.random()<.5?1:0});if(k==='schirm'&&!S.dock)return neuInc(k,{dur:rnd(10,20)});S.ev=k}
/* Türen */
function tuer(){if(!S.dock)return fx.say('Die Kabinen sind nicht an der Station.',1);if(!steht()||S.lock)return fx.say(S.lock?'Zuerst quittieren.':'Erst anhalten.',1);if(find('ueber')||find('tuer'))return fx.say('Zuerst den Vorfall lösen.',1);
  S.tueren=S.tueren?0:1;fx.beep('tuer');if(!S.tueren){const c=S.cab[amTal()];S.sat=Math.min(100,S.sat);if(S.ev==='ueber'&&c.pax.length<62)S.ev='tuer';if(S.ev==='ueber'){S.ev=null;const x=CAP-c.pax.length+1+(Math.random()*3|0);for(let i=0;i<Math.max(0,x);i++)c.pax.push(mk());neuInc('ueber',{x:c.pax.length-CAP})}else if(S.ev==='tuer'){S.ev=null;neuInc('tuer')}}}
const RATE=t=>{const h=t/3600;return h<8.4?3:h<10.7?10:h<12?8:h<13.5?5:h<15?6:h<16?2:0},RATB=t=>{const h=t/3600;return h<10?1.2:h<12?2.5:h<14?5:h<16.5?10:0};
function step(dt){S.t+=dt;const s=S.st;if(S.calm>0)S.calm-=dt;
  if((S.wt-=dt)<0){S.wt=rnd(240,480);S.wz=S.start==='sturm'?rnd(30,70):rnd(6,38)}S.wind=Math.max(0,S.wind+(S.wz-S.wind)*dt/50+Math.sin(S.t*.7)*dt*.8);if(S.wind>46&&!find('wind'))neuInc('wind');
  if((S.nt-=dt)<0){S.nt=rnd(300,700);S.nz=Math.random()<(S.start==='sturm'?.6:.15)?rnd(.5,.95):0}S.neb+=(S.nz-S.neb)*dt/60;
  if(S.offen&&!S.ende){S.arr+=RATE(S.t)*dt/60;while(S.arr>1){S.arr--;if(S.q.length<170)S.q.push(mk())}S.arb+=RATB(S.t)*dt/60;while(S.arb>1){S.arb--;if(S.qb.length<170)S.qb.push(mk())}}
  if(S.t>16.5*3600&&S.q.length){log('Letzte Bergfahrt vorbei, Zutritt geschlossen');S.q=[]}
  /* Fahrt */
  grenzen(dt);
  const D=dir(),lim=vlim();let vt=vsoll();if(S.lever>0&&S.anf>0){S.anf-=dt;vt=0}vt=Math.min(vt,S.kind==='not'?1.5:VMAX);if(S.help&&rest()>9)vt=Math.min(vt,lim*.95);
  const mu=S.cab[hoch()],md=S.cab[1-hoch()],W=c=>c.pax.length*75+S.inc.reduce((a,i)=>a+(i.cab===S.cab.indexOf(c)&&i.k==='wasser'&&i.s===1?3000:0),0),bi=clamp((W(mu)-W(md))/6000,-1,1);S.bi=bi;
  let v=Math.abs(S.v),v0=v;if(S.not){v=Math.max(0,v-1.8*dt);if(!v)S.not=0}else if(v<vt)v=Math.min(vt,v+.42*(1-.3*bi)*dt);else v=Math.max(vt,v-(.55+.12*bi)*dt);S.v=v*D;const acc=(v-v0)/dt;
  if(v>0){if(S.dock){S.dock=0;S.bf=0;S.war=0;s.f++;const l=S.t-S.dep;if(l<75&&l>-90)s.p++;else S.sat-=Math.min(4,l/120);log(`Abfahrt, ${S.cab[hoch()].pax.length} Gäste bergwärts, ${S.cab[1-hoch()].pax.length} talwärts`);fx.beep('ab')}
    S.s+=S.v*dt;if(v>lim+.7){S.over+=dt;if(S.over>1)S.over=0,trip('Geschwindigkeitsüberwachung hat ausgelöst')}else S.over=0;
    if(rest()<-.45){S.s=S.at?-.45:L+.45;S.v=0;S.lever=0;S.sat-=5;fx.say('Zu weit: Die Kabine ist in den Puffer gefahren.',1);fx.beep('alarm');log('Puffer berührt')}}
  else if(!S.dock){s.stopT+=dt;if(rest()<.46){S.dock=1;const e=Math.abs(rest());s.nd++;s.dock+=e;s.best=Math.min(s.best,e);S.at=S.at?0:1;S.lever=0;S.bt=0;S.dep=Math.max(S.dep+TAKT,Math.ceil((S.t+100)/60)*60);
      if(e<.1)S.sat=Math.min(100,S.sat+1.5);S.dq=e;log(`Angelegt, ${Math.round(e*100)} cm neben der Marke`);fx.beep('ok');fx.say(e<.1?`Sauber angelegt, nur ${Math.round(e*100)} cm neben der Marke.`:`Angelegt, ${Math.round(e*100)} cm neben der Marke.`)}
    else if(paxAll()&&(S.war+=dt)>30)S.sat-=dt*(S.calm>0?.012:.05)}
  /* Pendeln */
  for(const c of S.cab){const f=S.dock?3:.12;c.w+=(-1.25*c.th-f*c.w-acc*.11*(c===mu?1:-1))*dt;c.th=clamp(c.th+c.w*dt,-.3,.3);c.q=S.dock?c.q*.95:Math.sin(S.t*1.05+(c===mu?0:2))*S.wind*S.wind*.000026}
  for(const T of TS2)[S.s,L-S.s].forEach((p,i)=>{if((p-T)*(p-S.v*dt*(i?-1:1)-T)<0)S.cab[i].w+=v*.011*(i===hoch()?-1:1)});
  for(const c of S.cab)if(Math.abs(c.th)>.075&&c.pax.length)S.sat-=dt*.12;
  /* Station */
  if(S.dock){S.tz=clamp(S.tz+(S.tueren?1:-1)*dt/2.4,0,1);
    if(find('tuer')&&S.tz<.3)S.tz=.3;if(S.tueren){S.bt+=dt;if(S.tz>.95&&(S.bl-=dt)<=0){S.bl=.42;for(const st of[0,1]){const id=st?amBerg():amTal(),c=S.cab[id],Q=st?S.qb:S.q;const ank=c.pax.findIndex(p=>p.zu===st);
        if(ank>=0){const p=c.pax.splice(ank,1)[0];S.walk.push({p,st,cab:id,t:0,d:5,out:1})}
        else{const tank=!st&&S.inc.some(i=>i.k==='wasser'&&(i.s===0||i.s===1&&i.at===S.at)),cap=tank?40:CAP;if(S.offen&&Q.length&&c.pax.length<cap&&!S.ende&&(st||S.t<16.5*3600)&&!(S.wind>72)&&S.lade!==0){const p=Q.shift();p.zu=st?0:1;c.pax.push(p);S.walk.push({p,st,cab:id,t:0,d:2.6});if(st)s.down++;else s.up++;s.w+=S.t-p.t0}}}}}
    else if(S.tz===0&&!S.bf&&(S.bb=(S.bb||0)+dt)>5){S.bf=1;S.bb=0;fx.beep('fertig');log('Bergstation meldet fertig')}if(S.tueren){S.bf=0;S.bb=0}}
  if(!S.dock&&FAHRT.includes(S.ev)&&weit()>120&&rest()>150){const k=S.ev;S.ev=null;ausl(k)}
  for(const w of S.walk)w.t+=dt;S.walk=S.walk.filter(w=>w.t<w.d);
  for(const i of[...S.inc])if(S.inc.includes(i))INC[i.k].tick(i,dt);
  if(S.lev&&S.offen&&!S.ende&&(S.next-=dt)<0){S.next=rnd(.6,1.4)*[0,420,240,130][S.lev];if(S.inc.length<2&&!S.ev&&!S.lock){const l=Object.keys(GEW).filter(k=>!find(k)&&(S.dock?!FAHRT.includes(k):(rest()>150&&weit()>80||!FAHRT.includes(k))));let r=Math.random()*l.reduce((a,k)=>a+GEW[k],0);for(const k of l)if((r-=GEW[k])<=0){ausl(k);break}}}
  S.sat=clamp(S.sat+(v>5?dt*.004:0)-(S.q.length>120?dt*.0015:0),0,100)}
const paxAll=()=>S.cab[0].pax.length+S.cab[1].pax.length;
const kw=()=>{const u=at(hoch()?L-S.s:S.s)[2],d=at(hoch()?S.s:L-S.s)[2],W=c=>(c.pax.length*75+4200)*9.81;return(W(S.cab[hoch()])*u-W(S.cab[1-hoch()])*d+5200)*Math.abs(S.v)/1000};
