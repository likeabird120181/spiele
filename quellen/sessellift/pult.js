'use strict';
{
/* ── Pult ── */
const nf=(n,d=1)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sel=0,tab='b',msg=null,msgT=0,ton=false,ac=null,pause=true;
$('#spd').innerHTML=[[0,'II'],[1,'1×'],[2,'2×'],[5,'5×'],[10,'10×']].map(([v,l])=>`<button data-v="${v}" aria-label="${v?v+'-fach':'Pause'}">${l}</button>`).join('');
$('#view').innerHTML=[['tal','Tal'],['garage','Garage'],['berg','Berg'],['strecke','Strecke'],['kabine','Mitfahren']].map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('');
$('#lamps').innerHTML=['Antrieb','Berg bereit','Sicherheitskreis'].map(l=>`<span>${l}</span>`).join('');
fx.say=(m,bad)=>{msg=[m,bad];msgT=bad?6:5};
fx.look=(st,near)=>{ansicht(st?'berg':'tal',st&&S.inc.some(i=>i.k==='verl')?1:0)};
fx.mit=id=>mit(id);fx.end=()=>bilanz(1);
/* Ton */
const tn=(f,t,d,vol=.12,ty='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(vol,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)};
let hum=null;fx.beep=k=>{if(!ton||!ac)return;({anf:()=>[0,.5,1,1.5].forEach(t=>tn(880,t,.25,.1,'square')),alarm:()=>[0,.3,.6,.9,1.2].forEach((t,i)=>tn(i%2?620:830,t,.28,.13,'square')),warn:()=>[0,.18,.36].forEach(t=>tn(1040,t,.14)),tel:()=>[0,.09,.18,.27,.8,.89,.98,1.07].forEach((t,i)=>tn(i%2?1250:1480,t,.09,.1)),ok:()=>{tn(660,0,.16);tn(990,.13,.25)},klack:()=>tn(150,0,.12,.25,'triangle')}[k]||(()=>{}))()};
$('#snd').onclick=()=>{ton=!ton;if(ton&&!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=260;g.gain.value=0;o.connect(f).connect(g).connect(ac.destination);o.start();hum=[o,g]}catch{ton=false}}$('#snd').setAttribute('aria-pressed',ton);fx.beep('ok')};

/* Umlaufanzeige */
const map=$('#map'),NS='http://www.w3.org/2000/svg';let MW=600,MH=120,dots=[];
function mp(T){const r=MH/2-20,cy=MH/2+2,sw=Math.min(MW*.25,190),w=wo(T);const P=(st,t)=>{const s=stn(t),a=t>=TU0&&t<TU1?(t-TU0)/(TU1-TU0)*Math.PI:null;let x,y;if(a!=null){x=r+16-r*Math.sin(a);y=cy+r*Math.cos(a)}else{const l=t<TU0?1-t/TU0:(t-TU1)/(TS-TU1);x=r+16+l*(sw-r-16);y=t<TU0?cy+r:cy-r}return st?[MW-x,2*cy-y]:[x,y]};
  if(w.st>=0)return P(w.st,w.t);const l=w.t/TL;return w.up?[lerp(sw,MW-sw,l),cy-r]:[lerp(MW-sw,sw,l),cy+r]}
function baueMap(){MW=map.clientWidth||600;MH=map.clientHeight||120;map.setAttribute('viewBox',`0 0 ${MW} ${MH}`);let d='';for(let i=0;i<=700;i++){const p=mp(i/700*TT*.9999);d+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}const seg=(a,b)=>{let q='';for(let i=0;i<=8;i++){const p=mp(lerp(a,b,i/8));q+=(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}return q};
  map.innerHTML=`<path d="${d}Z" fill="none" stroke="#7b858c" stroke-width="3"/>`+[[T0,TU0,'#c3d4e6'],[TU1,LOAD1,'#bfe0cc'],[TB+T0,TB+TU0,'#c3d4e6'],[TB+TU1,TB+LOAD1,'#bfe0cc']].map(([a,b,c])=>`<path d="${seg(a,b)}" fill="none" stroke="${c}" stroke-width="31" stroke-linecap="round"/>`).join('')+
  `<text class="z" x="${MW*.5}" y="${MH/2+7}">Strecke, ${Math.round(RL)} m</text><text class="z" x="${Math.min(MW*.25,190)*.62}" y="${MH/2+7}">Tal</text><text class="z" x="${MW-Math.min(MW*.25,190)*.62}" y="${MH/2+7}">Berg</text>`+
  Array.from({length:NC},(_,i)=>`<g data-i="${i}"><circle r="1" fill="transparent"/><circle class="k" r="7.5" stroke="#181d20" stroke-width="1.5"/><text y="4.6"></text></g>`).join('');dots=[...map.querySelectorAll('g')];}
{const ro=new ResizeObserver(()=>{baueMap();karte()});ro.observe(map)}
map.addEventListener('click',e=>{const r=map.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;let id=null,bd=34;S.slots.forEach((s,i)=>{if(s==null)return;const p=mp(tau(i)),d=Math.hypot(p[0]-mx,p[1]-my);if(d<bd){bd=d;id=s}});if(id!=null){sel=id;if(cam.v==='kabine')cam.kab=id;ui()}});
const setA=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;e.setAttribute(k,v)}},setT=(e,v)=>{if(e._t!==v){e._t=v;e.textContent=v}};
const FARB={mat:'#c48a4a',verl:'#f05a57',frei:'#6fb1ee'};
function karte(){dots.forEach((g,i)=>{const id=S.slots[i],p=mp(tau(i)),k=g.children[1];g.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);const c=id==null?null:S.cab[id];const gr=c&&(id===sel||c.inc);setT(g.children[2],gr?c.n:'');setA(k,'r',gr?12:MW<430?5.5:7.5);if(gr&&g.nextSibling&&g._o!==id){g._o=id;map.append(g)}else if(!gr)g._o=null;
  setA(k,'fill',!c?'#eef0ed':c.def?'#f4c50c':c.res?FARB[c.res]:c.pax.length?c.pax.length>3?'#f0a3a2':'#f8d3d2':'#fff');setA(k,'stroke-dasharray',c?'none':'2 2');setA(k,'stroke-width',c&&id===sel?3.5:c&&c.inc?3:1.2);setA(k,'stroke',c&&c.inc?'#cf1f22':'#181d20')})}

/* Karten rechts */
const cards=$('#cards');let csig='';const acts={};
function karten(){const L=S.inc.map(i=>({i,d:INC[i.k],a:INC[i.k].acts(i),t:INC[i.k].txt(i)})),sig=JSON.stringify(L.map(l=>[l.i.id,l.t.replace(/\d+ s /,''),l.a.map(a=>[a[0],!!a[2]]),l.i.p>0]));
  if(sig!==csig){csig=sig;cards.innerHTML=L.map((l,n)=>`<article class="${l.d.d?'d':''}"><h3>${l.d.n}</h3><p></p>${l.i.p>0?'<div class="pr"><i></i></div>':''}${l.a.length?`<div class="b">${l.a.map((a,m)=>`<button class="${m?'':'go'}" data-n="${l.i.id}" data-m="${m}" ${a[2]?'disabled':''}>${a[0]}</button>`).join('')}</div>`:''}</article>`).join('')}
  L.forEach((l,n)=>{const e=cards.children[n];setT(e.querySelector('p'),l.t);const b=e.querySelector('.pr i');if(b)b.style.width=clamp(l.i.p,0,1)*100+'%'})}
cards.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=S.inc.find(i=>i.id==b.dataset.n);if(!i)return;const a=INC[i.k].acts(i)[b.dataset.m];if(a&&!a[2]){a[1]();ui()}});

/* Schilder in der Szene */
const tags=$('#tags'),tg={};
function schilder(){const W={};for(const i of S.inc)if(i.cab!=null&&rp[i.cab]&&(i.k!=='mat'&&i.k!=='verl'||i.s>0)){const o=rp[i.cab];W['i'+i.id]=['button',kab(i)+': '+({buegel:'Bügel',kind:'Kind',ski:'Skistock',sturz:'Sturz',mat:'Material',verl:'Verletzter',defekt:'Klemme',lang:'Monoski'}[i.k]),o.x,o.y-(o.s>1?0:.9),o.z,i]}
  if(S.q.length>10&&cam.v==='tal'&&cam.s===0)W.q=['span',S.q.length+' warten',-8,2.7,8];if(cam.v==='kabine'&&S.cab[cam.kab]&&!S.cab[cam.kab].inc&&rp[cam.kab])W.k=['span','Sessel '+S.cab[cam.kab].n+', '+S.cab[cam.kab].pax.length+' Gäste',rp[cam.kab].x,rp[cam.kab].y+.6,rp[cam.kab].z];
  for(const k in tg)if(!W[k]){tg[k].remove();delete tg[k]}
  for(const k in W){const w=W[k];let e=tg[k];if(!e){e=tg[k]=document.createElement(w[0]);tags.append(e);if(w[5])e.onclick=()=>{const i=S.inc.find(x=>x.id===w[5].id);if(i){sel=i.cab;const q=rp[sel].w;if(q.st===0)ansicht('tal',q.t<TU0?1:0);else if(q.st===1)ansicht('berg',q.t<TU0?0:1);else mit(sel);ui()}}}setT(e,w[1]);const p=proj(w[2],w[3],w[4]),ok=p&&p[0]>-50&&p[0]<cv.clientWidth+50&&p[1]>-40&&p[1]<cv.clientHeight+40;e.style.visibility=ok?'':'hidden';if(ok)e.style.transform=`translate(${clamp(p[0],60,cv.clientWidth-60).toFixed(0)}px,${clamp(p[1],24,cv.clientHeight-24).toFixed(0)}px) translate(-50%,-50%)`}}
const mit=id=>{cam.kab=id;const o=rp[id];ansicht('kabine',0);if(o){cam.c=cam.g.slice()}};

/* Nächster Schritt */
function rat(){const h=S.t/3600,ab=S.slots.filter(x=>x!=null).length,run=S.mode==='fahrt'||S.mode==='langsam';
  if(S.R&&S.R.ende)return'Alle Gäste sind in Sicherheit. Die Bahn bleibt heute zu.';if(raAn())return raRat();if(S.R)return S.mode==='fahrt'?'Der Notantrieb bringt die letzten Gäste zur Station.':'Fahren drücken, der Notantrieb schafft 1 m/s.';
  if(S.ende)return'Feierabend. Alle Sessel sind in der Garage.';if(!S.on)return S.ga&&S.gar.length===NC?'':'Antrieb einschalten.';
  if(S.lock)return steht()?(S.inc.some(i=>INC[i.k].hold&&INC[i.k].hold(i))?'Zuerst den Vorfall lösen, dann quittieren.':'Störung quittieren, dann wieder anfahren.'):'Die Bahn bremst.';
  if(S.berg===0)return'Bergstation anrufen, damit oben alles frei ist.';if(S.berg===1)return'Der Kollege am Berg macht seinen Rundgang.';
  if(S.ga)return S.gar.length===NC?(steht()?'Alle Sessel sind drin. Antrieb ausschalten.':'Alle Sessel sind drin. Halt drücken.'):S.gate?'Zum Garagieren zuerst den Zutritt schließen.':`Noch ${NC-S.gar.length} Sessel am Seil. Leere Sessel laufen in die Garage.`;
  if(!run&&!S.inc.length)return S.open?'Alles frei? Dann Fahren drücken.':'Fahren drücken, das leere Seil läuft an.';
  if(!S.open&&ab<NC)return S.auto?`Die Automatik beschickt das Seil, ${ab} von ${NC} Sesseln hängen.`:'Unter Beschickung jeden Sessel im grünen Feld aufgeben oder die Automatik einschalten.';
  if(!S.gate&&h>=8.5&&h<16.2)return'Es ist nach 8:30. Zutritt öffnen.';if(!S.open)return'Alle Sessel hängen. Um 8:30 den Zutritt öffnen.';
  if(h>=16.25&&S.gate)return'Letzte Bergfahrt ist vorbei. Zutritt schließen.';if(h>=16.4&&!S.gate)return'Unter Beschickung auf Garagieren schalten.';if(S.wind>32&&!S.hb)return'Es zieht. Schließ die Hauben, die Gäste frieren.';if(S.wind<18&&S.hb&&S.open)return'Der Wind ist weg. Hauben wieder öffnen.';return''}

/* Anzeige */
function ui(){const run=S.mode==='fahrt'||S.mode==='langsam',h=S.t/3600;setT($('#clk'),uhr());
  const w=$('#wet');setT(w,`Wind ${Math.round(Math.max(0,S.wind))} km/h`+(S.wind>60?', max. 2 m/s':S.wind>44?', max. 3 m/s':''));w.className=S.wind>60?'a':S.wind>44?'w':'';
  for(const b of $('#spd').children)setA(b,'aria-pressed',String(+b.dataset.v===S.speed));for(const b of $('#view').children)setA(b,'aria-pressed',String(b.dataset.v===cam.v));
  setT($('#vn'),nf(S.v));setT($('#vs'),nf(S.mode==='langsam'?Math.min(LS,vmax()):Math.min(S.vset,vmax())));$('#vb i').style.width=S.v/5*100+'%';$('#vb u').style.left=(run?S.mode==='langsam'?Math.min(LS,vmax()):Math.min(S.vset,vmax()):0)/5*100+'%';
  const l=$('#lamps').children;l[0].className=S.fault&&S.kind==='haupt'?'bad':S.on?'on':'';setT(l[0],S.kind==='not'?'Notantrieb':'Antrieb');l[1].className=S.berg===2?(find('berg')?'bad':'on'):'';l[2].className=S.lock?'bad':'on';
  $('#bF').className=S.mode==='fahrt'?'on':'';$('#bL').className=S.mode==='langsam'?'on':'';$('#bH').className=S.mode==='halt'?'on':'';
  setT($('#bE'),S.on?'Antrieb aus':'Antrieb ein');$('#bE').disabled=S.on&&!(steht()&&!run);setT($('#bB'),S.berg===1?'Berg prüft':S.berg?'Berg ist bereit':'Berg anrufen');$('#bB').disabled=!S.on||S.berg>0;
  setT($('#bZ'),S.gate?'Zutritt schließen':'Zutritt öffnen');$('#bD').disabled=S.calm>0;setT($('#bD'),S.calm>0?'Durchsage läuft':'Durchsage');setT($('#bK'),S.hb?'Hauben auf':'Hauben zu');$('#bQ').disabled=!S.lock||!steht();
  for(const b of $('#tabs').children)setA(b,'aria-pressed',String(b.dataset.t===tab));$('#pb').style.display=tab==='b'?'':'none';$('#pg').hidden=false;$('#pg').style.display=tab==='g'?'grid':'none';
  const ab=S.slots.filter(x=>x!=null).length;setT($('#gz'),`${ab} am Seil, ${S.gar.length} in der Garage`+(S.rep.length?`, ${S.rep.length} in Reparatur`:''));setA($('#bAu'),'aria-pressed',String(S.auto));setA($('#bGa'),'aria-pressed',String(!!S.ga));$('#bA').disabled=!S.gar.length||S.ga||S.auto;
  const c=S.cab[sel],T=cabTau(sel),q=T<0?null:wo(T),wo2=!q?'in der Garage':q.st<0?(q.up?'auf Bergfahrt':'auf Talfahrt'):(q.t<TU0?'am Ausstieg ':q.t<TU1?'im Umlauf ':'am Einstieg ')+(q.st?'Berg':'Tal');
  const s=$('#sel'),sg=[sel,!!q,c.res,c.out,c.inc].join();if(s._s!==sg){s._s=sg;s.innerHTML=`<p><b>Sessel ${c.n}</b> <span></span></p><button data-a="r" ${!q||c.inc||c.res&&c.res!=='frei'?'disabled':''}>${c.res==='frei'?'Freigeben':'Reservieren'}</button><button data-a="o" ${!q||c.res==='mat'||c.res==='verl'?'disabled':''}>${c.out?'Am Seil lassen':'Ausschleusen'}</button><button data-a="m" ${!q?'disabled':''}>Mitfahren</button>`}
  setT(s.querySelector('span'),wo2+', '+(c.cargo==='mat'?'Material':c.cargo==='verl'?'Verletzter':c.pax.length+' von '+CAP+' Gästen'));
  const m=msg?msg[0]:rat(),H=$('#hint');H.hidden=!m;setT(H,m);H.className=msg&&msg[1]?'bad':'';karten();raUi()}
function taktbar(){if(tab!=='g')return;const b=takt(),i=$('#takt i'),u=$('#takt u'),R=7;u.style.left=(R-1.5)/(R*2)*100+'%';u.style.width=3/(R*2)*100+'%';i.style.display=b?'':'none';if(b)i.style.left=clamp((R-b.d)/(R*2),0,1)*100+'%'}

/* Bedienung */
const on=(s,f)=>$(s).onclick=()=>{f();ui()};
on('#bF',()=>fahren(0));on('#bL',()=>fahren(1));on('#bH',()=>{if(S.mode!=='not')halt('halt')});on('#not',()=>{halt('not');fx.beep('alarm')});
$('#vr').oninput=e=>{S.vset=+e.target.value;ui()};
on('#bE',()=>{if(S.on){S.on=false;S.mode='aus';S.berg=0;log('Antrieb aus')}else{S.on=true;S.mode='bereit';log('Antrieb eingeschaltet')}});
on('#bB',()=>{S.berg=1;S.bergT=12;fx.beep('tel');log('Bergstation angerufen')});
on('#bZ',()=>{if(!S.gate&&S.slots.filter(x=>x!=null).length<12)return fx.say('Zu wenige Sessel am Seil, zuerst beschicken.',1);S.gate=!S.gate;if(S.gate&&!S.open){S.open=true;S.next=60}log(S.gate?'Zutritt geöffnet':'Zutritt geschlossen')});
on('#bD',()=>{S.calm=50;fx.beep('ok');fx.say(S.v<.05?'„Kurzer Halt, es geht gleich weiter. Bitte den Bügel geschlossen lassen.“':'„Bitte Rucksäcke abnehmen und den Bügel schließen.“');log('Durchsage an die Fahrgäste')});
on('#bK',()=>{S.hb=S.hb?0:1;log(S.hb?'Hauben geschlossen':'Hauben geöffnet')});
on('#bQ',()=>{S.lock=0;S.mode='halt';log('Störung quittiert')});
on('#bA',()=>aufgeben());on('#bAu',()=>{S.auto=!S.auto;if(S.auto)S.ga=false});on('#bGa',()=>{if(!S.ga&&S.gate)return fx.say('Zuerst den Zutritt schließen.',1);S.ga=!S.ga;if(S.ga)S.auto=false;log(S.ga?'Garagieren eingeschaltet':'Garagieren beendet')});
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;if(tab==='g'&&cam.v==='tal')ansicht('garage');ui()}};
$('#sel').onclick=e=>{const a=e.target.closest('button')?.dataset.a,c=S.cab[sel];if(!a)return;if(a==='r')c.res=c.res?0:'frei';if(a==='o')c.out=c.out?0:1;if(a==='m')mit(sel);ui()};
$('#spd').onclick=e=>{const b=e.target.closest('button');if(b){S.speed=+b.dataset.v;ui()}};
$('#view').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.v==='kabine'?mit(slotOf(sel)>=0?sel:S.slots.find(x=>x!=null)??0):ansicht(b.dataset.v);ui()};
/* Dialoge */
const START=[['frueh','Betriebsbeginn, 8:05','Antrieb ein, Seil beschicken, um 8:30 öffnen.'],['voll','Vormittag, 9:40','Die Bahn läuft voll, die Schlange steht.'],['abend','Betriebsschluss, 15:50','Letzte Gäste, leer fahren, garagieren.'],['raeum','Räumung, 15:45','Beide Antriebe sind aus. Hol alle Gäste vom Seil, bevor es dunkel wird.']];
let lev=2;$('#starts').innerHTML=START.map(s=>`<button data-s="${s[0]}"><b>${s[1]}</b>${s[2]}</button>`).join('');
$('#lev').insertAdjacentHTML('beforeend',['keine','selten','normal','hektisch'].map((l,i)=>`<button data-l="${i}">${l}</button>`).join(''));
$('#evs').innerHTML=[...Object.keys(GEW),'raeum'].map(k=>`<button data-k="${k}">${{buegel:'Bügel klemmt',kind:'Kind rutscht',ski:'Skistock verkeilt',sturz:'Sturz',schule:'Skischule',lang:'Monoski',mat:'Material',verl:'Verletzter',defekt:'Klemme defekt',berg:'Berg stoppt',seil:'Seillage',antr:'Antrieb fällt aus',wind:'Sturm',raeum:'Räumung'}[k]}</button>`).join('');
let demo=true;const dm=$('#dm'),db=$('#db'),lv=()=>{for(const b of $('#lev').querySelectorAll('button'))setA(b,'aria-pressed',String(+b.dataset.l===lev))};
function menu(){pause=!demo;lv();$('#probe').hidden=demo||!S.open;$('#dmx').hidden=demo;if(!dm.open)dm.showModal()}
const zu=()=>{pause=false};dm.addEventListener('close',()=>{if(demo&&dm.returnValue!=='x')beginn('voll');zu()});db.addEventListener('close',zu);
function beginn(s){demo=false;neu(s,lev);if(s==='raeum')ausl('raeum');rp.length=0;wp.clear();wp.first=1;sel=0;tab=s==='voll'?'b':s==='frueh'?'b':'b';msg=null;csig='';$('#vr').value=S.vset;ansicht(s==='raeum'?'strecke':'tal',0);ui()}
$('#starts').onclick=e=>{const b=e.target.closest('button');if(!b)return;beginn(b.dataset.s);dm.close()};
$('#lev').onclick=e=>{const b=e.target.closest('button');if(b){lev=+b.dataset.l;if(!demo)S.lev=lev;lv()}};
$('#evs').onclick=e=>{const b=e.target.closest('button');if(!b)return;dm.close();ausl(b.dataset.k);if(S.pend)fx.say('Kommt mit einem der nächsten Sessel im Tal.')};
$('#dmx').onclick=()=>dm.close();$('#men').onclick=menu;$('#dbx').onclick=()=>db.close();$('#dbm').onclick=()=>{db.close();menu()};
$('#clk').onclick=()=>bilanz(0);
function bilanz(end){pause=true;const s=S.st,vf=s.runT+s.stopT?s.runT/(s.runT+s.stopT)*100:100;setT($('#dbt'),end?'Feierabend':'Zwischenbilanz');setT($('#dbs'),`Stand ${uhr()} Uhr`);
  $('#num').innerHTML=[...raZahl(),[s.up,'Gäste bergwärts'],[Math.round(s.up/Math.max(60,s.runT+s.stopT)*3600),'Gäste pro Stunde'],[nf(s.up?s.w/s.up/60:0)+' min','Wartezeit im Schnitt'],[nf(vf)+' %','Verfügbarkeit'],[s.stops,'Halte'],[nf(s.stopT/60)+' min','Stillstand'],[s.autoS,'Automatische Halte'],[s.inc,'Vorfälle gelöst'],[Math.round(S.sat)+' %','Zufriedenheit']].map(n=>`<div><b>${n[0]}</b>${n[1]}</div>`).join('');
  $('#log').replaceChildren(...S.log.map(l=>{const e=document.createElement('li'),b=document.createElement('b');b.textContent=l[0];e.append(b,l[1]);return e}));if(!db.open)db.showModal()}
$('#clk').insertAdjacentHTML('afterend','<button id="bil">Bilanz</button>');$('#bil').onclick=()=>bilanz(0);

/* Takt */
let last=0,acc=0,ui0=0,fr=0,fz=0;
function bild(t){requestAnimationFrame(bild);const raw=(t-last)/1000,dt=Math.min(.1,raw);last=t;if(!dt)return;
  const sdt=pause?0:dt*S.speed;let r=sdt;const sp=S.speed;while(r>1e-6){const d=Math.min(.1,r);step(d);r-=d;if(S.speed!==sp)break}
  if(msg&&(msgT-=dt)<0)msg=null;
  zeichne(dt,Math.min(sdt,.4));karte();schilder();taktbar();if((ui0-=dt)<0){ui0=.12;ui()}
  if(hum&&ton){hum[0].frequency.value=38+S.v*11;hum[1].gain.setTargetAtTime(pause?0:S.v/5*.035,ac.currentTime,.2)}else if(hum)hum[1].gain.value=0;
  if(raw<.5){fz+=raw;if(++fr===70){if(fz/fr>.036&&qual<2){qual++;groesse()}fr=fz=0}}}
const KEY='schwarzegg1',snap=()=>demo?null:S;
setInterval(()=>{if(!demo)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},5000);
const laden2=d=>{S=d;pid=1e6+(Date.now()%1e6);S.speed=S.speed||1;lev=S.lev;demo=false;rp.length=0;wp.first=1;$('#vr').value=S.vset};
function los(d){neu('voll',0);wp.first=1;baueMap();groesse();
  if(d&&d.slots){laden2(d);pause=false}else{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}
    if(o&&o.slots&&!o.ende){const b=document.createElement('button');b.id='weiter';b.innerHTML=`<b>Schicht fortsetzen, ${uhr(o.t)}</b>${o.st.up|0} Gäste befördert.`;b.onclick=e=>{e.stopPropagation();laden2(o);dm.close();ui()};$('#starts').prepend(b)}menu()}
  ui();requestAnimationFrame(t=>{last=t;bild(t)});
  document.fonts?.ready.then(()=>0)}
const hot=window.claude?.hot;hot?.snapshot?.(snap);hot?.ready?hot.ready(los):los(hot?.data);
}
