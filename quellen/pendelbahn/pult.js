'use strict';
{
const nf=(n,d=1)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
let msg=null,msgT=0,ton=false,ac=null,pause=true,folgen=true,lev=2,demo=true;
$('#spd').innerHTML=[[0,'II'],[1,'1×'],[2,'2×'],[5,'5×'],[10,'10×']].map(([v,l])=>`<button data-v="${v}" aria-label="${v?v+'-fach':'Pause'}">${l}</button>`).join('');
$('#view').innerHTML=[['folgen','Folgen'],['tal','Tal'],['einfahrt','Einfahrt'],['berg','Berg'],['strecke','Strecke'],['kabine','Mitfahren']].map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('');
$('#lamps').innerHTML=['Türen zu','Berg fertig','Sicherheitskreis'].map(l=>`<span>${l}</span>`).join('');
fx.say=(m,bad)=>{msg=[m,bad];msgT=bad?6:5};fx.end=()=>bilanz(1);
const setA=(e,k,v)=>{if(e['_'+k]!==v){e['_'+k]=v;e.setAttribute(k,v)}},setT=(e,v)=>{if(e._t!==v){e._t=v;e.textContent=v}};
/* Ton */
const tn=(f,t,d,vol=.12,ty='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(vol,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)};
let hum=null;fx.beep=k=>{if(!ton||!ac)return;({ab:()=>[0,.4].forEach(t=>tn(740,t,.3,.12)),alarm:()=>[0,.3,.6,.9,1.2].forEach((t,i)=>tn(i%2?620:830,t,.28,.13,'square')),warn:()=>[0,.18,.36].forEach(t=>tn(1040,t,.14)),tel:()=>[0,.09,.18,.27,.8,.89,.98,1.07].forEach((t,i)=>tn(i%2?1250:1480,t,.09,.1)),ok:()=>{tn(660,0,.16);tn(990,.13,.25)},tuer:()=>[0,.3,.6].forEach(t=>tn(520,t,.18,.1,'triangle')),fertig:()=>{tn(1180,0,.7,.14);tn(1180,.35,.8,.12)},stuetze:()=>[0,.12,.24,.36].forEach(t=>tn(85,t,.1,.3,'triangle'))}[k]||(()=>{}))()};
$('#snd').onclick=()=>{ton=!ton;if(ton&&!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=240;g.gain.value=0;o.connect(f).connect(g).connect(ac.destination);o.start();hum=[o,g]}catch{ton=false}}$('#snd').setAttribute('aria-pressed',ton);fx.beep('ok')};

/* Fahrhebel */
const trk=$('#trk'),kn=$('#kn'),gr=$('#gr');for(const v of[0,.5,1,2,4,6,8,10]){const e=document.createElement('span');e.textContent=v===0?'Halt':nf(v,v===.5?1:0);e.dataset.v=v;trk.append(e)}
const hy=x=>16+(1-x)*(trk.clientHeight-32),anteil=v=>Math.pow(v/VMAX,1/1.6);
function hebelBild(){for(const e of trk.querySelectorAll('span'))e.style.top=hy(anteil(+e.dataset.v))+'px';kn.style.top=hy(S.lever)+'px';gr.style.top=hy(anteil(clamp(vlim(),0,VMAX)))+'px';setA(trk,'aria-valuenow',nf(vsoll()))}
let zieh=null;const setzen=y=>{const h=trk.clientHeight-32;let x=clamp(zieh.l+(zieh.y-y)/h,0,1);if(pause)return;if(!hebel(x))zieh=null};
trk.addEventListener('pointerdown',e=>{e.preventDefault();const r=trk.getBoundingClientRect(),y=e.clientY-r.top;zieh={y:e.clientY,l:S.lever};try{trk.setPointerCapture(e.pointerId)}catch{}if(Math.abs(y-hy(S.lever))>30){zieh.l=clamp(1-(y-16)/(r.height-32),0,1);setzen(e.clientY)}});
trk.addEventListener('pointermove',e=>{if(zieh)setzen(e.clientY)});for(const n of['pointerup','pointercancel'])trk.addEventListener(n,()=>zieh=null);
addEventListener('keydown',e=>{if(dm.open||db.open||pause)return;if(e.key==='ArrowUp'||e.key==='w')hebel(clamp(S.lever+.03,0,1));else if(e.key==='ArrowDown'||e.key==='s')hebel(clamp(S.lever-.03,0,1));else if(e.key===' '){e.preventDefault();halten(1)}else return;ui()});

/* Diagramm */
const dia=$('#dia');let spur=[],limC=null,limK='';
function diagramm(){const w=dia.clientWidth,h=dia.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!w)return;if(dia.width!==Math.round(w*D)||dia.height!==Math.round(h*D)){dia.width=Math.round(w*D);dia.height=Math.round(h*D)}const g=dia.getContext('2d'),F='"Sofia Sans","Segoe UI",sans-serif';g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);
  if(!S.dock&&rest()<12)return skala(g,w,h,F);
  const X=s=>14+s/L*(w-28),y1=h*.5,Y=y=>y1-8-(y/(YB+20))*(y1-26),VY=v=>h-20-v/11*(h-y1-34);
  {const v=g.createLinearGradient(0,0,0,y1);v.addColorStop(0,'#8fc0e6');v.addColorStop(1,'#e6f1f8');g.fillStyle=v;g.beginPath();g.roundRect(X(0),2,X(L)-X(0),y1-2,[6,6,0,0]);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(X(0),y1);for(let i=0;i<=60;i++)g.lineTo(X(L*i/60),y1-(y1*.62)*(.25+.75*grat(i/13+3,2.4)));g.lineTo(X(L),y1);g.fill();const w=g.createLinearGradient(0,0,0,y1);w.addColorStop(0,'#ffffff');w.addColorStop(1,'#cfdce8');g.fillStyle=w}g.strokeStyle='#7d90a3';g.beginPath();g.moveTo(X(0),y1);for(let i=0;i<=80;i++){const p=at(L*i/80);g.lineTo(X(L*i/80),Y(base(p[0])))}g.lineTo(X(L),y1);g.closePath();g.fill();g.stroke();
  g.strokeStyle='#39424a';g.lineWidth=1.5;g.beginPath();for(let i=0;i<=80;i++){const p=at(L*i/80);g[i?'lineTo':'moveTo'](X(L*i/80),Y(p[1])-3)}g.stroke();TOW.forEach((t,i)=>{g.beginPath();g.moveTo(X(TS2[i]),Y(t[1])-3);g.lineTo(X(TS2[i]),Y(base(t[0])));g.stroke();g.setLineDash([3,4]);g.strokeStyle='#9aa3a0';for(const s of[TS2[i],L-TS2[i]]){g.beginPath();g.moveTo(X(s),y1+8);g.lineTo(X(s),h-20);g.stroke()}g.setLineDash([]);g.strokeStyle='#39424a'});
  [[0,'#cf1f22'],[1,'#f2b90f']].forEach(([i,c])=>{const s=i?L-S.s:S.s,p=at(s);g.fillStyle=c;g.strokeStyle='#181d20';g.lineWidth=1.5;g.beginPath();g.roundRect(X(s)-9,Y(p[1])-1,18,12,3);g.fill();g.stroke()});
  g.font='600 14px '+F;g.fillStyle='#4b5559';g.textAlign='left';g.fillText('Tal',22,18);g.textAlign='right';
  /* Tempo über dem Weg, immer von links nach rechts in Fahrtrichtung */
  const kk=[S.at,S.vw.toFixed(1),S.vd.toFixed(1)].join();if(kk!==limK){limK=kk;const o=S.s;limC=[];for(let i=0;i<=160;i++){S.s=S.at?L-L*i/160:L*i/160;limC.push(vlim())}S.s=o}
  g.fillStyle='#dfe4e1';g.fillRect(X(0),y1+8,X(L)-X(0),h-28-y1);g.strokeStyle='#cf1f22';g.lineWidth=2.5;g.beginPath();limC.forEach((v,i)=>g[i?'lineTo':'moveTo'](X(L*i/160),VY(v)));g.stroke();
  if(spur.length>1){g.strokeStyle='#1660b8';g.lineWidth=3;g.beginPath();spur.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),VY(p[1])));g.stroke()}g.fillStyle='#1660b8';g.beginPath();g.arc(X(clamp(weit(),0,L)),VY(Math.abs(S.v)),6,0,7);g.fill();
  g.font='600 13px '+F;g.fillStyle='#4b5559';g.textAlign='left';g.fillText('Abfahrt',X(0),h-5);g.textAlign='right';g.fillText('Ankunft',X(L),h-5);g.textAlign='center';for(const s of[TS2[0],L-TS2[0]])g.fillText('Stütze',X(s),h-5)}
function skala(g,w,h,F){const R=12,d=rest(),X=m=>w-60-m*(w-90)/R,y=h*.62;g.fillStyle='#dfe4e1';g.fillRect(0,0,w,h);g.fillStyle='#9fd8b7';g.fillRect(X(.45),y-46,X(-.45)-X(.45),70);g.fillStyle='#22a061';g.fillRect(X(.1),y-46,Math.max(3,X(-.1)-X(.1)),70);g.fillStyle='#22292d';g.fillRect(X(R),y,X(-.45)-X(R),3);
  g.font='600 14px '+F;g.textAlign='center';for(let m=0;m<=R;m++){g.fillRect(X(m)-1,y,2,m%2?8:14);if(m%2===0)g.fillText(m,X(m),y+30)}g.fillStyle='#cf1f22';g.fillRect(X(-.45),y-46,8,70);
  g.fillStyle='#1660b8';g.beginPath();g.moveTo(X(d),y-2);g.lineTo(X(d)-11,y-24);g.lineTo(X(d)+11,y-24);g.fill();g.fillStyle='#181d20';g.textAlign='left';g.font='800 '+Math.round(clamp(h*.24,26,46))+'px "Sofia Sans Condensed",'+F;g.fillText(nf(Math.max(-9,d),2)+' m',14,h*.27);g.font='600 15px '+F;g.fillText('bis zur Marke',14,h*.27+20)}

/* Karten */
const cards=$('#cards');let csig='';
function karten(){const K=S.inc.map(i=>({i,d:INC[i.k],a:INC[i.k].acts(i),t:INC[i.k].txt(i)})),sig=JSON.stringify(K.map(l=>[l.i.id,l.a.map(a=>[a[0],!!a[2]]),l.i.p>0]));
  if(sig!==csig){csig=sig;cards.innerHTML=K.map(l=>`<article class="${l.d.d?'d':''}"><h3>${l.d.n}</h3><p></p>${l.i.p>0?'<div class="pr"><i></i></div>':''}${l.a.length?`<div class="b">${l.a.map((a,m)=>`<button class="${m?'':'go'}" data-n="${l.i.id}" data-m="${m}" ${a[2]?'disabled':''}>${a[0]}</button>`).join('')}</div>`:''}</article>`).join('')}
  K.forEach((l,n)=>{const e=cards.children[n];setT(e.querySelector('p'),l.t);const b=e.querySelector('.pr i');if(b)b.style.width=clamp(l.i.p,0,1)*100+'%'})}
cards.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=S.inc.find(i=>i.id==b.dataset.n);if(!i)return;const a=INC[i.k].acts(i)[b.dataset.m];if(a&&!a[2]){a[1]();ui()}});
/* Schilder in der Szene */
const tags=$('#tags'),tg={};
function schilder(){const W={};if(cam.v==='tal'&&S.q.length>10)W.q=[S.q.length+' warten',-7,FL+2.8,0];if(cam.v==='berg'&&S.qb.length>10)W.b=[S.qb.length+' warten',XB+7,YB+FL+2.8,0];if(cam.v==='strecke')KB2.forEach((k,i)=>W['k'+i]=[NAM[i]+', '+S.cab[i].pax.length+' Gäste',k.x,k.y+4*k.f,k.z]);
  for(const k in tg)if(!W[k]){tg[k].remove();delete tg[k]}for(const k in W){const w=W[k];let e=tg[k];if(!e){e=tg[k]=document.createElement('span');tags.append(e)}setT(e,w[0]);const p=proj(w[1],w[2],w[3]),ok=p&&p[0]>-50&&p[0]<cv.clientWidth+50&&p[1]>-40&&p[1]<cv.clientHeight+40;e.style.visibility=ok?'':'hidden';if(ok)e.style.transform=`translate(${clamp(p[0],70,cv.clientWidth-70).toFixed(0)}px,${clamp(p[1],24,cv.clientHeight-24).toFixed(0)}px) translate(-50%,-50%)`}}

/* Nächster Schritt */
function rat(){const h=S.t/3600,c=S.cab[amTal()],d=S.dep-S.t;if(S.ende)return'Feierabend. Beide Kabinen hängen in den Stationen.';if(S.lock)return steht()?'Quittieren, dann weiterfahren.':'Die Bahn bremst.';
  if(S.dock){if(h>=16.5&&!paxAll()&&!S.qb.length)return S.tueren?'Türen schließen, dann den Betrieb beenden.':'Alle Gäste sind im Tal. Du kannst den Betrieb beenden.';
    if(S.eis)return S.bf?'Seil abfahren: Hebel langsam vorschieben, höchstens 4 m/s.':'Warte auf „fertig“ vom Berg.';
    if(!S.tueren){if(paxAll()&&S.cab.some((c,i)=>c.pax.some(p=>p.zu===(i===amTal()?0:1))))return'Türen öffnen, damit die Gäste aussteigen können.';if(S.tz>.02)return'Die Türen schließen.';const g=S.inc.map(i=>INC[i.k].hold&&INC[i.k].hold(i)).find(x=>x);if(g)return g;if(!paxAll()&&(S.q.length||S.qb.length)&&S.st.f===S.auf)return'';if(!paxAll()&&(S.q.length||S.qb.length))return'Türen öffnen, die Gäste warten.';return S.bf?'Der Berg ist fertig. Fahrhebel langsam nach oben schieben.':'Gleich meldet der Berg „fertig“.'}
    if(d<20)return'Abfahrt ist fällig. Türen schließen.';return c.pax.length>=CAP?'Die Kabine ist voll. Türen schließen, wenn der Berg auch so weit ist.':''}
  if(find('schirm'))return'Hebel auf Halt!';if(S.lever===0&&steht())return rest()<12?`Noch ${nf(rest(),2)} m bis zur Marke. Hebel ganz leicht vorschieben.`:'Die Bahn steht auf der Strecke. Weiterfahren.';
  if(rest()<9)return S.lever>0?'Von Hand anlegen: Hebel zurücknehmen und an der Marke auf Halt.':'';if(!S.help&&Math.abs(S.v)>vlim()*.97)return'Zu schnell, Hebel zurücknehmen.';return''}

function ui(){setT($('#clk'),uhr());const w=$('#wet');setT(w,`Wind ${Math.round(S.wind)} km/h`+(S.neb>.4?', Nebel':''));w.className=S.wg>1?'a':S.wg?'w':'';
  for(const b of $('#spd').children)setA(b,'aria-pressed',String(+b.dataset.v===S.speed));for(const b of $('#view').children)setA(b,'aria-pressed',String(b.dataset.v==='folgen'?folgen:b.dataset.v===cam.v));
  const v=Math.abs(S.v),l=clamp(vlim(),0,VMAX);setT($('#vn'),nf(v,v<2&&v>0?2:1));setT($('#vs'),nf(l)+' m/s');const bi=$('#vb i');bi.style.width=v/VMAX*100+'%';bi.style.background=v>l+.1?'var(--red)':'';$('#vb u').style.left=l/VMAX*100+'%';
  const e=S.v||!S.dock,re=$('#re'),t=S.dock?(S.dq!=null&&S.st.nd?`<b>${Math.round(S.dq*100)} cm</b> neben der Marke`:'<b>In der Station</b>'):`noch <b>${rest()<20?nf(Math.max(0,rest()),2):Math.round(rest())} m</b> bis zur Station`;if(re._h!==t)re._h=t,re.innerHTML=t;
  const q=$('#lamps').children;q[0].className=S.tz<.02?'on':'bad';setT(q[0],S.tz<.02?'Türen zu':'Türen offen');q[1].className=S.bf||!S.dock?'on':'';q[2].className=S.lock?'bad':'on';if(S.kind==='not')setT(q[2],'Hilfsantrieb');else setT(q[2],'Sicherheitskreis');
  $('#bQ').disabled=!S.lock||!steht();setA($('#bP'),'aria-pressed',String(!!S.help));
  const d=S.dep-S.t,f=$('#fp'),ft=S.dock?`Abfahrt ${uhr(S.dep)} ${d>0?`in <b>${d/60|0}:${String(d%60|0).padStart(2,'0')}</b>`:`<b style="color:var(--red)">fällig</b>`}`:`Fahrt ${S.st.f}, Rot fährt ${S.at?'ins Tal':'auf den Berg'}`;if(f._h!==ft)f._h=ft,f.innerHTML=ft;
  [0,1].forEach(i=>{const k=$('#kb').children[i],x=S.inc.find(n=>n.cab===i&&n.s===1);setT(k.children[1],S.cab[i].pax.length+' Gäste');setT(k.children[0],NAM[i]+(x?(x.k==='verl'?', Verletzter':x.k==='wasser'?', Wassertank':''):S.dock?(i===amTal()?', im Tal':', am Berg'):''))});
  const T=$('#bT');setT(T,S.tueren?'Türen schließen':'Türen öffnen');T.disabled=!S.dock||!!S.ende;T.className=S.dock&&(S.tueren&&d<20||!S.tueren&&rat().startsWith('Türen öffnen'))?'go':'';$('#bD').disabled=S.calm>0;setT($('#bD'),S.calm>0?'Durchsage läuft':'Durchsage');$('#bE').disabled=!(S.dock&&!S.tueren&&!paxAll()&&!S.qb.length&&S.t>=16.5*3600&&!S.ende);
  const m=msg?msg[0]:rat(),H=$('#hint');H.hidden=!m;setT(H,m);H.className=msg&&msg[1]?'bad':'';karten()}

const on=(s,f)=>$(s).onclick=()=>{f();ui()};
on('#not',()=>{halten(1)});on('#bQ',()=>{S.lock=0;S.lever=0;log('Sicherheitskreis quittiert')});on('#bP',()=>{S.help=S.help?0:1;fx.say(S.help?'Die Fahrhilfe bremst bis 9 m vor der Station.':'Fahrhilfe aus. Du bremst alles selbst.')});
on('#bT',()=>{const o=S.tueren;tuer();if(S.tueren&&!o){S.auf=S.st.f;if(folgen&&cam.v==='einfahrt')ansicht('tal',0)}});
on('#bD',()=>{S.calm=60;log('Durchsage an die Fahrgäste');fx.beep('ok');fx.say(S.dock?'„Bitte ganz durchtreten und die Ski senkrecht halten.“':steht()?'„Kurzer Halt, es geht gleich weiter.“':'„Gleich fahren wir über eine Stütze, bitte gut festhalten.“')});
on('#bE',()=>{S.ende=1;log('Betrieb beendet');bilanz(1)});
$('#spd').onclick=e=>{const b=e.target.closest('button');if(b){S.speed=+b.dataset.v;ui()}};
$('#view').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;if(v==='folgen'){folgen=!folgen;if(folgen)phase=-1}else{folgen=false;ansicht(v,v==='kabine'&&cam.v!=='kabine'?hoch():null)}ui()};
let phase=-1;function kamera(){if(!folgen)return;const p=S.dock?0:rest()<32?3:weit()<26?1:2;if(p===phase)return;phase=p;p===0?(S.st.nd?ansicht('einfahrt',0):ansicht('tal',0)):p===1?ansicht('tal',0):p===2?ansicht('kabine',hoch()):ansicht('einfahrt',0);if(p===0&&(S.tueren||!S.st.nd))ansicht('tal',0)}
/* Dialoge */
const START=[['mittag','Vormittag, 10:00','Voller Bahnsteig, Fahrt alle sechs Minuten.'],['frueh','Frühdienst, 8:15','Zuerst die Eisfahrt, dann öffnest du die Bahn.'],['sturm','Schlechtwetter, 14:30','Böen und Nebel, alle wollen ins Tal.']];
$('#starts').innerHTML=START.map(s=>`<button data-s="${s[0]}"><b>${s[1]}</b>${s[2]}</button>`).join('');
$('#lev').insertAdjacentHTML('beforeend',['keine','selten','normal','hektisch'].map((l,i)=>`<button data-l="${i}">${l}</button>`).join(''));
$('#evs').innerHTML=[...Object.keys(GEW),'nebel'].map(k=>`<button data-k="${k}">${{tuer:'Tür klemmt',ueber:'Überladung',verl:'Verletzter',wasser:'Wassertank',notruf:'Notruf',schirm:'Gleitschirm',antr:'Antrieb fällt aus',wind:'Sturm',nebel:'Nebel'}[k]}</button>`).join('');
const dm=$('#dm'),db=$('#db'),lv=()=>{for(const b of $('#lev').querySelectorAll('button'))setA(b,'aria-pressed',String(+b.dataset.l===lev))};
function menu(){pause=!demo;lv();$('#probe').hidden=demo||!S.offen;$('#dmx').hidden=demo;if(!dm.open)dm.showModal()}
const zu=()=>{pause=false};dm.addEventListener('close',()=>{if(demo)beginn('mittag');zu()});db.addEventListener('close',zu);
function beginn(s){demo=false;neu(s,lev);reset();ui()}
function reset(){wp.clear();wp.first=1;msg=null;csig='';spur=[];limK='';phase=-1;folgen=true;S.auf??=-1;kamera()}
$('#starts').onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.s)return;beginn(b.dataset.s);dm.close()};
$('#lev').onclick=e=>{const b=e.target.closest('button');if(b){lev=+b.dataset.l;if(!demo)S.lev=lev;lv()}};
$('#evs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;ausl(k);if(S.ev===k)fx.say(FAHRT.includes(k)?'Der Vorfall kommt auf der nächsten Fahrt.':'Der Vorfall kommt beim nächsten Türenschließen.');dm.close();ui()};
$('#dmx').onclick=()=>dm.close();$('#men').onclick=menu;
function bilanz(e){pause=true;const s=S.st,n=s.nd||1;setT($('#dbt'),e?'Feierabend':'Bilanz');setT($('#dbs'),e?'Beide Kabinen hängen sicher in den Stationen.':`Stand ${uhr()}`);
  $('#num').innerHTML=[[s.up+s.down,'Gäste befördert'],[s.f,'Fahrten'],[s.f?Math.round(s.p/s.f*100)+' %':'0 %','Pünktliche Abfahrten'],[s.nd?nf(s.dock/n*100)+' cm':'noch keine','Mittlere Abweichung beim Anlegen'],[s.nd?nf(s.best*100)+' cm':'noch keine','Bestes Anlegen'],[s.inc,'Vorfälle gelöst'],[s.trips,'Schnellhalte'],[Math.round(S.sat)+' %','Zufriedenheit']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
  $('#log').innerHTML=S.log.map(l=>`<li><b>${l[0]}</b>${l[1]}</li>`).join('');if(!db.open)db.showModal()}
$('#dbx').onclick=()=>db.close();$('#dbm').onclick=()=>{db.close();menu()};$('#re').onclick=()=>bilanz(0);
/* Lauf */
let last=0,ui0=0,fz=0,fr=0,lt=[0,0];
function bild(t){requestAnimationFrame(bild);const raw=(t-last)/1000,dt=Math.min(.1,raw);last=t;if(!dt)return;
  const nah=!S.dock&&rest()<14;if(nah&&S.speed>1)S.speed=1;const sdt=pause?0:dt*S.speed;let r=sdt;const sp=S.speed;while(r>1e-6){const d=Math.min(.1,r),d0=S.dock;step(d);r-=d;if(d0&&!S.dock)spur=[];if(S.speed!==sp)break}
  if(!S.dock){const x=weit(),q=spur[spur.length-1];if(!q||x-q[0]>6)spur.push([x,Math.abs(S.v)]);TS2.forEach((T,i)=>{const n=Math.abs(S.s-T)<6||Math.abs(L-S.s-T)<6;if(n&&!lt[i])fx.beep('stuetze');lt[i]=n})}
  if(msg&&(msgT-=dt)<0)msg=null;
  kamera();zeichne(dt,Math.min(sdt,.4));schilder();hebelBild();if((ui0-=dt)<0){ui0=.1;ui();diagramm()}
  if(hum)if(ton){hum[0].frequency.value=34+Math.abs(S.v)*7;hum[1].gain.setTargetAtTime(pause?0:Math.abs(S.v)/VMAX*.045,ac.currentTime,.2)}else hum[1].gain.value=0;
  if(raw<.5){fz+=raw;if(++fr===70){if(fz/fr>.036&&qual<2){qual++;groesse()}fr=fz=0}}}
const KEY='falkenkar1',snap=()=>demo?null:S;
setInterval(()=>{if(!demo)try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},5000);
const laden=d=>{S=d;pid=1e6+(Date.now()%1e6);S.speed=S.speed||1;S.lever=steht()?0:S.lever;lev=S.lev;demo=false;reset()};
function los(d){neu('mittag',0);wp.first=1;groesse();
  if(d&&d.cab){laden(d);pause=false}else{let o=null;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}
    if(o&&o.cab&&!o.ende){const b=document.createElement('button');b.id='weiter';b.innerHTML=`<b>Schicht fortsetzen, ${uhr(o.t)}</b>${(o.st.up|0)+(o.st.down|0)} Gäste befördert.`;b.onclick=e=>{e.stopPropagation();laden(o);dm.close();ui()};$('#starts').prepend(b)}menu()}
  ui();requestAnimationFrame(t=>{last=t;bild(t)})}
const hot=window.claude?.hot;hot?.snapshot?.(snap);hot?.ready?hot.ready(los):los(hot?.data);
}
