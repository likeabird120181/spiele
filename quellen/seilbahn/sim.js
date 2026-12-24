'use strict';
/* Betrieb: Zustand S ist reines JSON. Alle Kabinen folgen einer gemeinsamen Phase S.ph (Nennsekunden bei 5 m/s). */
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const VN=5,CR=.45,LANE=10,RAD=3,NC=24,CAP=10;
/* Stationszeiten in Nennsekunden */
const T0=6,DD=(VN+CR)/2*T0,TU0=T0+LANE/CR,TU1=TU0+Math.PI*RAD/CR,TA=TU1+LANE/CR,TS=TA+T0;
const LOAD0=TU1-1.5,LOAD1=TU1+13,ZU=TU1+13.6,CHECK=TA-.9,GIN=TU1-12;
/* Gelände und Seil */
const XE=LANE+DD,XB=1130,GP=[[-300,14],[-120,2],[-62,0,0],[46,0,0],[150,28],[300,92],[450,150],[600,214],[750,292],[900,372],[1010,424],[1075,440,0],[1195,440,0],[1300,466],[1500,560]];
const base=x=>{x=clamp(x,-300,1500);let i=0;while(i<GP.length-2&&x>GP[i+1][0])i++;const m=j=>GP[j][2]??(GP[Math.min(j+1,GP.length-1)][1]-GP[Math.max(j-1,0)][1])/(GP[Math.min(j+1,GP.length-1)][0]-GP[Math.max(j-1,0)][0]);
  const a=GP[i],b=GP[i+1],h=b[0]-a[0],t=(x-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*m(i)+(3*t2-2*t3)*b[1]+(t3-t2)*h*m(i+1)};
const GRIP=4.15,YB=440,TOW=[[52,9],[160,13],[310,15],[470,14],[630,14],[790,15],[930,15],[1035,12],[1080,8]].map(([x,h])=>[x,base(x)+h]);
const ROPE=(()=>{const K=[[XE,GRIP],...TOW,[XB-XE,YB+GRIP]],P=[];let s=0;for(let i=0;i<K.length-1;i++){const[a,b]=[K[i],K[i+1]],L=b[0]-a[0],n=Math.ceil(L/4);for(let j=i?1:0;j<=n;j++){const t=j/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)-4*t*(1-t)*L*L/7500;if(P.length){const q=P[P.length-1];s+=Math.hypot(x-q[0],y-q[1])}P.push([x,y,s])}}return P})();
const RL=ROPE[ROPE.length-1][2],TL=RL/VN,TT=2*(TS+TL),DT=TT/NC,TB=TS+TL;
const ropeAt=s=>{let a=0,b=ROPE.length-1;while(b-a>1){const m=a+b>>1;ROPE[m][2]<=s?a=m:b=m}const p=ROPE[a],q=ROPE[b],t=(s-p[2])/(q[2]-p[2]);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]};
function stn(t){ // Lage in der Station: x,z,Richtung
  if(t<T0)return[LANE+DD-(VN*t-(VN-CR)/T0*t*t/2),-RAD,Math.PI];
  if(t<TU0)return[LANE-(t-T0)*CR,-RAD,Math.PI];
  if(t<TU1){const a=(t-TU0)*CR/RAD;return[-RAD*Math.sin(a),-RAD*Math.cos(a),Math.PI+a]}
  if(t<TA)return[(t-TU1)*CR,RAD,0];
  const u=t-TA;return[LANE+CR*u+(VN-CR)/T0*u*u/2,RAD,0]}
const wo=tau=>{if(tau<TS)return{st:0,t:tau};if(tau<TB)return{st:-1,t:tau-TS,up:1};if(tau<TB+TS)return{st:1,t:tau-TB};return{st:-1,t:tau-TB-TS,up:0}};
function pos(tau){const w=wo(tau);if(w.st===0){const p=stn(w.t);return{x:p[0],y:GRIP,z:p[1],r:p[2],w}}
  if(w.st===1){const p=stn(w.t);return{x:XB-p[0],y:YB+GRIP,z:-p[1],r:p[2]+Math.PI,w}}
  const s=clamp(w.t*VN,0,RL),q=ropeAt(w.up?s:RL-s);return{x:q[0],y:q[1],z:w.up?RAD:-RAD,r:w.up?0:Math.PI,w}}
const stw=(st,x,z)=>st?[XB-x,-z]:[x,z];

/* ── Zustand ── */
let S;const mod=(a,b)=>((a%b)+b)%b,tau=i=>mod(S.ph+i*DT,TT),slotOf=id=>S.slots.indexOf(id),cabTau=id=>{const i=slotOf(id);return i<0?-1:tau(i)};
let pid=1;const COL=['#d8302b','#1f66c4','#f0b21a','#249a5c','#8d3aa0','#ee7a26','#19a0b4','#e35c93','#3d4452','#9cc52e','#f2f2ee'];
const mk=(k)=>{k=k||(Math.random()<.68?'ski':Math.random()<.55?'board':Math.random()<.5?'kind':'fuss');return{id:pid++,k,c:pick(COL),p:pick(['#22262e','#2f3a55','#4a4038','#5b6066']),h:pick(['#1c2024','#f0f0ec','#c9312c','#2a62a8']),t0:S?S.t:0}};
function neu(start,lev){
  const run=start!=='frueh',t0={frueh:8*3600+300,voll:9*3600+2400,abend:15*3600+3000,raeum:15*3600+2700}[start];
  S={start,lev,t:t0,ph:0,v:run?5:0,vset:5,mode:run?'fahrt':'aus',on:run,kind:'haupt',fault:0,berg:run?2:0,bergT:0,lock:0,anf:0,gate:run,open:run,auto:false,ga:false,
    slots:Array.from({length:NC},(_,i)=>run?i:null),gar:run?[]:Array.from({length:NC},(_,i)=>i),ein:[],cab:Array.from({length:NC},(_,i)=>({n:i+1,pax:[],bt:0})),
    q:[],qb:[],walk:[],inc:[],iid:1,next:run?45:60,pend:null,wind:12,wz:14,wt:200,rep:[],calm:0,sat:92,
    st:{up:0,down:0,w:0,stops:0,stopT:0,autoS:0,runT:0,ok:0,fehl:0,inc:0,maxq:0},log:[],speed:1,hang:0,ende:0,arr:0,arb:0};
  if(run){for(let i=0;i<(start!=='abend'?56:8);i++)S.q.push(mk());for(let i=0;i<NC;i++){const w=wo(tau(i)),c=S.cab[i];if(w.st<0){const n=w.up?(start!=='abend'?6+(i*7)%5:3):(start!=='abend'?i%4===0?2:0:4+i%5);for(let j=0;j<n;j++)c.pax.push(mk(w.up?0:Math.random()<.5?'fuss':'ski'))}}}
  log(run?'Dienst übernommen, Bahn läuft':'Dienstbeginn, Bahn steht');return S}
const uhr=(t=S.t)=>String(t/3600|0).padStart(2,'0')+':'+String(t/60%60|0).padStart(2,'0');
function log(m){S.log.unshift([uhr(),m]);if(S.log.length>120)S.log.pop()}
const fx={say(){},beep(){},look(){},end(){}};   // vom Pult gefüllt
const steht=()=>S.v<.03,sek=n=>Math.max(1,Math.round(n))+' s',kab=i=>i.cab==null?'Kabine':'Kabine '+S.cab[i.cab].n;
const paxAll=()=>S.cab.reduce((a,c)=>a+c.pax.length,0);

/* ── Fahren ── */
function sperre(){if(!S.on)return'Zuerst den Antrieb einschalten.';if(S.berg<2)return S.berg?'Die Bergstation prüft noch.':'Zuerst die Bergstation anrufen.';if(S.lock)return'Sicherheitskreis ist offen: zuerst quittieren.';
  if(S.fault&&S.kind==='haupt')return'Hauptantrieb gestört. Notantrieb starten oder auf den Techniker warten.';for(const i of S.inc){const h=INC[i.k].hold&&INC[i.k].hold(i);if(h)return h}return null}
function fahren(langsam){const f=S.mode==='fahrt'||S.mode==='langsam',g=!f&&sperre();if(g)return fx.say(g,1);if(!f){S.anf=2;fx.beep('anf')}S.mode=langsam?'langsam':'fahrt'}
function halt(kind='halt',why){if(S.mode==='aus')return;const was=S.mode==='fahrt'||S.mode==='langsam';if(kind==='not'||S.mode!=='not')S.mode=kind;S.anf=0;if(kind==='not')S.lock=1;
  if(was&&S.v>.03||why){if(was){S.st.stops++;S.sat-=.35}log(why||(kind==='not'?'NOT-HALT am Fahrstand gedrückt':'Halt am Fahrstand'))}}
function trip(why){S.st.autoS++;S.sat-=2;halt('not',why);fx.beep('alarm');fx.say(why,1);S.speed=1}
function vmax(){return S.kind==='not'?1:5}

/* ── Vorfälle ── */
const find=k=>S.inc.find(i=>i.k===k),done=(i,m,b=.6)=>{S.inc=S.inc.filter(x=>x!==i);if(i.cab!=null)S.cab[i.cab].inc=0;S.st.inc++;S.sat=Math.min(100,S.sat+b);log(m);fx.beep('ok')};
function neuInc(k,o={}){const i={id:S.iid++,k,s:0,p:0,t0:S.t,...o};S.inc.push(i);if(i.cab!=null)S.cab[i.cab].inc=i.id;S.speed=1;fx.beep(INC[k].tel?'tel':'warn');log(INC[k].n+(i.cab!=null?', '+kab(i):''));if(INC[k].look!=null)fx.look(INC[k].look,1);return i}
const inZone=(id,st,a,b)=>{const w=wo(cabTau(id));return slotOf(id)>=0&&w.st===st&&w.t>=a&&w.t<=b};
const bis=(id,st,a)=>mod((st?TB:0)+a-cabTau(id),TT);
function naechste(st){let best=null,bd=1e9;S.slots.forEach(id=>{if(id==null)return;const c=S.cab[id];if(c.inc||c.def||c.cargo||c.out||(c.res&&c.res!=='frei'))return;const d=bis(id,st,TU1)-(c.res==='frei'?200:0);if(bis(id,st,TU1)>25&&d<bd){bd=d;best=id}});return best}
const laden=(i,st,a,b,dur,dt)=>{if(inZone(i.cab,st,a,b)&&steht()){i.p+=dt/dur;return i.p>=1}return false};
const zeit=(i,st,a,b)=>inZone(i.cab,st,a,b)?null:'kommt in '+sek(bis(i.cab,st,a)/Math.max(.2,(S.v||5)/5));
const INC={
 tuer:{n:'Gast steckt in der Tür',look:0,d:1,at:ZU,txt:i=>i.s===0?(steht()?`${kab(i)} steht. Jetzt die Tür von Hand öffnen.`:`${kab(i)} fährt gleich aus der Station. Sofort Halt!`):i.s===1?'Dein Mitarbeiter befreit den Rucksackriemen.':'Der Gast sitzt drin. Tür schließen, dann weiterfahren.',
  acts:i=>i.s===0?[['Tür öffnen',()=>{i.s=1;i.p=0},!steht()]]:i.s===2?[['Tür schließen',()=>done(i,'Tür frei, '+kab(i)+' geschlossen')]]:[],
  tick:(i,dt)=>{if(i.s===1&&(i.p+=dt/6)>=1){i.s=2;i.p=0}},hold:i=>`${kab(i)}: Die Tür ist noch nicht zu.`,chk:'Türüberwachung hat ausgelöst'},
 ski:{n:'Ski hängt schief im Köcher',look:0,d:1,at:TU1+9,txt:i=>i.s?'Dein Mitarbeiter steckt die Ski richtig in den Köcher.':S.v>1.25?`${kab(i)}: So bleibt der Ski an der Stütze hängen. Auf Langsam gehen, dann richten.`:`${kab(i)} ist langsam genug. Ski jetzt richten.`,
  acts:i=>i.s?[]:[['Ski richten',()=>{i.s=1},S.v>1.25]],tick:(i,dt)=>{if(i.s&&S.v<=1.4&&(i.p+=dt/6)>=1)done(i,'Ski gerichtet, '+kab(i))},hold:i=>steht()&&wo(cabTau(i.cab)).t>CHECK?`${kab(i)}: Der Ski steht noch heraus.`:null,chk:'Profilkontrolle an der Ausfahrt hat ausgelöst'},
 sturz:{n:'Gast im Einstieg gestürzt',look:0,d:1,at:TU1+2,txt:i=>i.s?'Dem Gast wird aufgeholfen.':steht()?'Die Bahn steht. Jetzt aufhelfen.':'Ein Gast liegt vor der nächsten Kabine. Halt drücken!',
  acts:i=>i.s?[]:[['Aufhelfen',()=>{i.s=1},!steht()]],tick:(i,dt)=>{i.a=(i.a||0)+dt;if(!i.s&&i.a>8&&(S.mode==='fahrt'||S.mode==='langsam')){S.st.autoS++;halt('halt','Mitarbeiter am Einstieg hat gestoppt')}if(i.s&&(i.p+=dt/6)>=1)done(i,'Gast ist wieder auf den Beinen')},hold:()=>'Im Einstieg liegt noch ein Gast.'},
 lang:{n:'Gast im Rollstuhl',look:0,txt:i=>i.cab!=null?'Der Gast fährt über die Rampe in die Kabine. Bitte langsam bleiben.':S.v>1.25?'Möchte einsteigen und braucht Zeit. Auf Langsam gehen, sobald eine Kabine in den Einstieg kommt.':'Langsamfahrt läuft. Die nächste Kabine im Einstieg wird freigehalten.',acts:()=>[],
  tick:(i,dt)=>{if(i.cab==null){if(S.v<=1.25){const id=S.slots.find(id=>id!=null&&!S.cab[id].inc&&!S.cab[id].res&&!S.cab[id].def&&S.cab[id].pax.length<=5&&inZone(id,0,TU1,TU1+9));if(id!=null){i.cab=id;S.cab[id].inc=i.id}}}
   else if(S.v<=1.4&&(i.p+=dt/11)>=1){S.cab[i.cab].pax.push(mk('rolli'));S.st.up++;done(i,'Rollstuhlfahrer sitzt in '+kab(i),2)}},hold:()=>null,chk:'Türüberwachung hat ausgelöst'},
 mat:{n:'Material für die Zirmhütte',tel:1,txt:i=>[`Eine Palette mit Getränken und Brot muss hinauf. Reservier eine Kabine und halte sie im Einstieg an.`,
   zeit(i,0,TU1,LOAD1)?`${kab(i)} ${zeit(i,0,TU1,LOAD1)} in den Einstieg.`:steht()?'Die Palette wird verladen.':`${kab(i)} ist im Einstieg. Jetzt Halt drücken!`,
   `Material ist in ${i.cab!=null?kab(i):''}. ${steht()&&S.mode!=='fahrt'?'Du kannst weiterfahren.':'Oben wird zum Entladen noch einmal gehalten.'}`,'Am Berg wird entladen. Danach meldet der Berg frei.'][i.s],
  acts:i=>i.s===0?[['Kabine reservieren',()=>res(i,0),naechste(0)==null],['Später',()=>{S.inc=S.inc.filter(x=>x!==i);S.spaeter=S.t+600;log('Material auf später verschoben')}]]:[],
  tick:(i,dt)=>{const c=i.cab!=null&&S.cab[i.cab];if(i.s===1){if(laden(i,0,TU1-2,CHECK,18,dt)){c.cargo='mat';i.s=2;i.p=0;log('Material verladen, '+kab(i));fx.beep('ok')}else if(inZone(i.cab,0,CHECK,TS))weg(i)}
   else if(i.s===2&&inZone(i.cab,1,T0+4,TU0)){if(steht()){i.s=3;i.p=0}else if(inZone(i.cab,1,T0+13,TU0)&&S.mode!=='halt'&&S.mode!=='not')halt('halt','Berg hält zum Entladen')}
   else if(i.s===3&&(i.p+=dt/15)>=1){c.cargo=c.res=0;done(i,'Material am Berg entladen',2);fx.say('Berg meldet frei: Fahren.')}},
  hold:i=>i.s===1&&i.p>0?'Es wird noch verladen.':i.s===3?'Am Berg wird noch entladen.':null},
 verl:{n:'Pistenrettung: Verletzter am Berg',tel:1,d:1,txt:i=>['Beinverletzung, der Patient liegt im Akia an der Bergstation. Reservier eine leere Kabine für die Talfahrt.',
   zeit(i,1,TU1,LOAD1)?`${kab(i)} ${zeit(i,1,TU1,LOAD1)} in den Einstieg am Berg.`:steht()?'Der Akia wird in die Kabine gehoben.':`${kab(i)} ist am Berg im Einstieg. Jetzt Halt drücken!`,
   steht()&&S.mode!=='fahrt'?'Patient und Retter sind in der Kabine. Weiterfahren!':zeit(i,0,T0+2,TU0)?`${kab(i)} ${zeit(i,0,T0+2,TU0)} im Tal an. Der Rettungswagen wartet.`:'Kabine ist im Ausstieg. Jetzt Halt drücken!','Der Patient wird an den Rettungsdienst übergeben.'][i.s],
  acts:i=>i.s===0?[['Kabine reservieren',()=>res(i,1),naechste(1)==null]]:[],
  tick:(i,dt)=>{const c=i.cab!=null&&S.cab[i.cab];if(i.s===1){if(laden(i,1,TU1-2,CHECK,16,dt)){c.cargo='verl';i.s=2;i.p=0;log('Verletzter in '+kab(i));fx.beep('ok')}else if(inZone(i.cab,1,TU1+9,CHECK)&&(S.mode==='fahrt'||S.mode==='langsam'))halt('halt','Berg hält für den Verletzten')}
   else if(i.s===2&&inZone(i.cab,0,T0+2,TU0)){if(steht()){i.s=3;i.p=0;fx.look(0,1)}else if(inZone(i.cab,0,T0+13,TU0)&&(S.mode==='fahrt'||S.mode==='langsam'))halt('halt','Mitarbeiter am Ausstieg hält für die Rettung')}
   else if(i.s===3&&(i.p+=dt/12)>=1){c.cargo=c.res=0;const m=Math.round((S.t-i.t0)/60);done(i,`Verletzter übergeben, ${m} Minuten nach dem Notruf`,m<14?4:1);fx.say(`Übergabe erledigt, ${m} Minuten nach dem Notruf. Weiterfahren.`)}},
  hold:i=>i.s===1&&i.p>0?'Der Akia wird noch verladen.':i.s===3?'Der Patient wird noch übergeben.':null},
 defekt:{n:'Klemmkraft zu gering',look:0,d:1,txt:i=>i.s===2?'Der Techniker stellt die Klemme nach.':S.cab[i.cab].out?`${kab(i)} wird an der Weiche in die Garage geleitet.`:inZone(i.cab,0,0,TU0)?`Die Prüfstrecke meldet ${kab(i)}. Noch im Ausstieg ausschleusen, bevor sie zur Weiche kommt.`:steht()?`${kab(i)} steht vor der Ausfahrt. Techniker holen.`:`${kab(i)} ist an der Weiche vorbei und darf nicht aufs Seil. Halt drücken!`,
  acts:i=>i.s===2||S.cab[i.cab].out?[]:inZone(i.cab,0,0,TU0-.5)?[['Ausschleusen',()=>{S.cab[i.cab].out=1}]]:[['Techniker holen',()=>{i.s=2},!steht()]],
  tick:(i,dt)=>{const c=S.cab[i.cab];if(slotOf(i.cab)<0){c.def=0;S.rep.push([i.cab,S.t+480]);c.rep=1;done(i,kab(i)+' ausgeschleust, in Reparatur',2)}else if(i.s===2&&(i.p+=dt/35)>=1){c.def=0;done(i,'Klemme nachgestellt, '+kab(i))}},hold:i=>i.s===2||steht()&&wo(cabTau(i.cab)).t>CHECK-1?`${kab(i)} darf so nicht aufs Seil.`:null,chk:'Klemmkraftprüfung an der Ausfahrt hat ausgelöst'},
 seil:{n:'Seillage an Stütze 5',d:1,txt:i=>['Der Seillagewächter hat die Bahn gestoppt. Schick den Techniker zur Stütze.','Der Techniker prüft die Rollenbatterie. Eine Durchsage beruhigt die Gäste auf der Strecke.',S.lock?'Rolle ist wieder in Ordnung. Quittieren und mit Langsam anfahren.':'Kontrollfahrt mit Langsam, bis der Techniker freigibt.'][i.s],acts:i=>i.s?[]:[['Techniker schicken',()=>{i.s=1}]],
  tick:(i,dt)=>{if(i.s===1&&(i.p+=dt/40)>=1){i.s=2;i.p=0}else if(i.s===2){if(S.v>.8&&S.v<=1.4)i.p+=dt/30;if(S.v>1.8&&!S.lock){i.p=0;trip('Seillage an Stütze 5: zu schnell bei der Kontrollfahrt')}if(i.p>=1)done(i,'Stütze 5 freigegeben',2)}},hold:i=>i.s<2?'Der Techniker hat Stütze 5 noch nicht freigegeben.':null},
 antr:{n:'Hauptantrieb gestört',d:1,txt:i=>S.fault?(S.kind==='not'?'Notantrieb läuft mit höchstens 1 m/s. Fahr die Strecke leer, der Techniker arbeitet am Umrichter.':i.s===1?'Der Dieselmotor des Notantriebs läuft warm.':'Der Umrichter ist ausgefallen. Mit dem Notantrieb kannst du die Gäste langsam heimbringen.'):'Der Umrichter läuft wieder. Zum Umschalten muss die Bahn stehen.',
  acts:i=>!S.fault?[['Auf Hauptantrieb schalten',()=>{S.kind='haupt';done(i,'Hauptantrieb wieder in Betrieb',2)},!steht()]]:i.s===0?[['Notantrieb starten',()=>{i.s=1;i.p=0},!steht()]]:[],
  tick:(i,dt)=>{i.r=(i.r||0)+dt;if(i.s===1&&(i.p+=dt/12)>=1){i.s=2;i.p=0;S.kind='not';log('Notantrieb läuft');fx.say('Notantrieb bereit. Quittieren, dann Fahren.')}if(S.fault&&i.r>150){S.fault=0;fx.beep('ok');if(S.kind==='haupt')done(i,'Hauptantrieb wieder in Betrieb')}},hold:()=>null},
 berg:{n:'Berg hat gestoppt',tel:1,txt:()=>'Beim Aussteigen ist ein Snowboarder gestürzt. Die Bergstation meldet sich, sobald frei ist.',acts:()=>[],tick:(i,dt)=>{if((i.p+=dt/i.dur)>=1){done(i,'Berg meldet frei');fx.say('Berg meldet frei: Fahren.')}},hold:()=>'Die Bergstation hat noch nicht freigegeben.'},
 wind:{n:'Windwarnung',tel:1,txt:()=>S.wind>68?`Böen mit ${Math.round(S.wind)} km/h. Höchstens 2 m/s, Zutritt schließen und Strecke leer fahren.`:`Böen mit ${Math.round(S.wind)} km/h an Stütze 7. Höchstens 3 m/s fahren.`,acts:()=>[],
  tick:(i,dt)=>{const l=S.wind>68?2:3;if(S.v>l+.1){i.a=(i.a||0)+dt;if(i.a>25){i.a=0;trip('Windwächter hat ausgelöst: zu schnell bei Sturm')}}else i.a=0;if(S.wind<47&&S.wz<47)done(i,'Wind hat nachgelassen')},hold:()=>null}};
function res(i,st){const id=naechste(st);if(id==null)return;i.cab=id;i.s=1;i.p=0;S.cab[id].res=i.k;S.cab[id].inc=i.id;log(kab(i)+' reserviert');fx.look(st,1)}
function weg(i){const c=S.cab[i.cab];c.res=0;c.inc=0;log(kab(i)+' ohne Material abgefahren');fx.say(kab(i)+' ist ohne Material abgefahren. Reservier die nächste.',1);i.cab=null;i.s=0;i.p=0}
function ausl(k){if(k==='raeum')return raStart();if(S.R)return;if(k==='wind'){S.wz=rnd(56,78);S.wt=260;return}if(find(k))return;if(INC[k].at!=null){S.pend=k;return}
  if(k==='defekt'){S.pend=k;return}if(k==='lang')return neuInc(k);if(k==='mat'||k==='verl')return neuInc(k);
  if(k==='seil'){neuInc(k);return trip('Seillagewächter Stütze 5 hat ausgelöst')}
  if(k==='antr'){S.fault=1;neuInc(k);return trip('Hauptantrieb ausgefallen')}
  if(k==='berg'){neuInc(k,{dur:rnd(12,24)});halt('halt','Bergstation hat Halt gedrückt')}}
const GEW={tuer:5,ski:5,sturz:3,lang:3,mat:3,verl:2.6,defekt:2,berg:2.6,seil:1,antr:.6,wind:1.2};
function zufall(){const l=Object.keys(GEW).filter(k=>!find(k)&&!(k==='wind'&&S.wz>45)&&!(k==='mat'&&(S.t<(S.spaeter||0)||S.t>15.7*3600)));let s=l.reduce((a,k)=>a+GEW[k],0)*Math.random();for(const k of l)if((s-=GEW[k])<=0)return ausl(k)}

/* ── Beschickung ── */
function takt(){let b=null;S.slots.forEach((id,i)=>{if(id!=null||S.ein.some(e=>e.slot===i))return;let d=GIN-tau(i);if(d<-TT/2)d+=TT;if(d<-2.2)return;if(b==null||d<b.d)b={i,d}});return b}
const frei=()=>S.gar.find(id=>!S.cab[id].rep);
function aufgeben(auto){const b=takt(),id=frei();if(id==null)return fx.say('In der Garage ist keine einsatzbereite Kabine.',1);if(!b)return fx.say('Kein freier Platz am Seil.',1);
  if(S.v<.3)return fx.say('Das Seil muss laufen, damit die Kabine einkuppeln kann.',1);
  if(!auto&&Math.abs(b.d)>2){S.st.fehl++;return fx.say(b.d>0?'Zu früh, die Weiche bleibt gesperrt. Warte auf das grüne Feld.':'Zu spät, der Platz ist vorbei. Nimm den nächsten.',1)}
  S.gar.splice(S.gar.indexOf(id),1);S.ein.push({slot:b.i,cab:id});S.st.ok++;fx.beep('klack');if(!auto)fx.say('Abstand passt.')}

/* ── Ablauf ── */
const RATE=t=>{const h=t/3600;return h<8.2?0:h<8.6?7:h<10.6?18:h<12.2?13:h<13.2?8:h<15?14:h<16?5:h<16.25?2:0},RATB=t=>{const h=t/3600;return h<9.5?.3:h<14.5?1.6:h<16.3?7:h<16.45?3:0};
function step(dt){
  S.t+=dt;const s=S.st,run=S.mode==='fahrt'||S.mode==='langsam';
  if(S.berg===1&&(S.bergT-=dt)<=0){S.berg=2;log('Bergstation ist bereit');fx.beep('ok');fx.say('Bergstation: „Alles frei, ihr könnt fahren.“')}
  if(S.anf>0)S.anf-=dt;let vt=run&&S.anf<=0?Math.min(S.mode==='langsam'?1:S.vset,vmax()):0;
  const a=S.v<vt?.42:S.mode==='not'?1.7:.75;S.v=S.v<vt?Math.min(vt,S.v+a*dt):Math.max(vt,S.v-a*dt);
  if(S.open){if(S.v<.05&&S.mode!=='aus'){s.stopT+=dt;S.hang+=dt;if(!S.R&&paxAll()&&S.hang>25)S.sat-=dt*(S.calm>0?.012:.05)}else{s.runT+=dt;S.hang=0}}if(S.calm>0)S.calm-=dt;
  S.sat=clamp(S.sat+(S.v>3.5?dt*.0016:0)-(S.q.length>80?dt*.0022:0),0,100);
  /* Wind */
  if((S.wt-=dt)<0){S.wt=rnd(200,420);S.wz=rnd(6,38)}S.wind+=(S.wz-S.wind)*dt/45+Math.sin(S.t*.7)*dt*.8;if(S.wind>50&&!find('wind'))neuInc('wind');
  /* Gäste kommen */
  const f=S.sat<45?.75:1;S.arr+=RATE(S.t)*f*dt/60;while(S.arr>1){S.arr--;if(S.q.length<220)S.q.push(mk())}S.arb+=(S.open?RATB(S.t):0)*dt/60;while(S.arb>1){S.arb--;if(S.qb.length<90)S.qb.push(mk(Math.random()<.5?'fuss':'ski'))}s.maxq=Math.max(s.maxq,S.q.length);
  if(S.rep.length)S.rep=S.rep.filter(r=>{if(S.t<r[1])return true;S.cab[r[0]].rep=0;log('Kabine '+S.cab[r[0]].n+' ist repariert');return false});
  /* Umlauf */
  const d=S.v/VN*dt,o=S.ph;S.ph+=d;const X=(t,m)=>t>=m&&t-d<m;
  for(let i=0;i<NC;i++){const T=mod(o+i*DT+d,TT),e=S.ein.find(e=>e.slot===i);
    if(e&&S.slots[i]==null&&T<TS&&T>=TU1){S.slots[i]=e.cab;S.ein.splice(S.ein.indexOf(e),1)}
    const id=S.slots[i];if(id==null){if(S.auto&&!S.ga&&T<TS&&X(T,GIN)&&!S.ein.some(e=>e.slot===i)&&frei()!=null)aufgeben(true);continue}
    const c=S.cab[id],w=wo(T),st=w.st,t=w.t;if(st<0)continue;
    if(d>0&&!c.inc){if(st===0&&S.pend==='defekt'&&X(t,.6)){S.pend=null;c.def=1;neuInc('defekt',{cab:id})}
      if(st===0&&S.pend&&S.pend!=='defekt'&&!c.res&&c.pax.length&&X(t,INC[S.pend].at)&&(S.pend!=='ski'||c.pax.some(p=>p.k==='ski'))){const k=S.pend;S.pend=null;neuInc(k,{cab:id})}}
    if(d>0&&X(t,CHECK)&&c.inc&&run){const n=S.inc.find(x=>x.id===c.inc);if(n&&st===0&&INC[n.k].chk&&(n.k!=='lang'))trip(INC[n.k].chk+': Kabine '+c.n)}
    if(d>0&&st===0&&X(t,TU0)&&(c.out||S.ga)&&!c.pax.length&&!c.cargo&&!(c.res&&c.inc)){S.slots[i]=null;S.gar.push(id);c.out=0;c.res=0;if(!c.inc)log('Kabine '+c.n+' garagiert');continue}
    c.bt-=dt;
    if(t>T0+1.8&&t<TU1-4&&c.pax.length&&!c.cargo&&c.bt<=0){const p=c.pax.shift();S.walk.push({p,st,cab:id,t:0,d:5,out:1});c.bt=rnd(.7,1.3)}
    if(t>LOAD0&&t<LOAD1&&c.bt<=0&&!c.res&&!c.def&&!c.out&&!S.ga&&c.pax.length<CAP&&!S.inc.some(n=>n.k==='sturz'&&st===0)){
      const Q=st?S.qb:S.q,lg=st===0&&S.inc.some(n=>n.k==='lang'&&(n.cab===id||n.cab==null&&S.v<=1.4&&c.pax.length<=5));
      if(!S.R&&(S.gate||st)&&Q.length&&!lg){const p=Q.shift();c.pax.push(p);S.walk.push({p,st,cab:id,t:0,d:1.7});c.bt=rnd(.9,1.5);if(st)s.down++;else{s.up++;s.w+=S.t-p.t0}}}
  }
  for(const w of S.walk)w.t+=dt;S.walk=S.walk.filter(w=>w.t<w.d);
  for(const i of[...S.inc])if(S.inc.includes(i))INC[i.k].tick(i,dt);
  if(S.R)raStep(dt);
  if(S.open&&S.gate&&!S.R&&!S.ende&&!S.ga&&S.lev&&(S.next-=dt*(S.v>.1?1:.2))<0){S.next=rnd(.6,1.4)*[0,230,130,65][S.lev];if(S.inc.length<2&&!S.lock&&!S.pend)zufall()}
  if(S.ga&&S.gar.length===NC&&!S.ein.length&&S.mode==='aus'&&!S.ende){S.ende=1;log('Feierabend');fx.end()}
}
/* Türöffnung 0..1 */
function tuer(id,w){const c=S.cab[id];if(w.st<0)return 0;const n=c.inc&&S.inc.find(i=>i.id===c.inc);let o=smooth(T0+.4,T0+1.9,w.t)*(1-smooth(ZU,ZU+1.6,w.t));if(n&&n.k==='tuer')o=n.s===0?Math.max(o,.45):1;if(n&&(n.k==='lang'&&n.cab===id||(n.k==='mat'||n.k==='verl')&&n.p>0))o=1;return o}
