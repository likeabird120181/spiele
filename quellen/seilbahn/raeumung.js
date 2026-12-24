'use strict';
/* Räumung der Strecke: Trupps fahren zur Stütze, steigen auf, laufen am Seil zu den Fahrzeugen und seilen Gäste ab.
   Gemeinsam für Gondel- und Sesselbahn. Zustand in S.R (reines JSON). */
const GON=CAP>6,AB=GON?62:48,FZ=GON?'Kabine':'Sessel',RF=[XE,...TOW.map(t=>t[0]),XB-XE],DUNKEL=16.6*3600;
const raV=()=>{const l=[];S.slots.forEach((id,i)=>{if(id==null)return;const c=S.cab[id];if(!c.pax.length)return;const p=pos(tau(i));if(p.w.st>=0)return;let f=0;while(f<RF.length-2&&p.x>RF[f+1])f++;l.push({id,x:p.x,z:p.z,f,n:c.pax.length,k:S.R.k[id]||0,b:S.R.b[id]})});return l};
const raAn=()=>S.R&&!S.R.move&&!S.R.ende;
INC.raeum={n:'Räumung der Strecke',d:1,acts:()=>[],tick(){},hold:()=>'Am Seil arbeiten Bergetrupps. Die Bahn darf nicht fahren.',
  txt:()=>S.R.rep?'Der Techniker meldet: Der Notantrieb läuft wieder. Hol alle Trupps vom Seil, dann kannst du das Seil bewegen. Oder räum fertig.':S.R.alarm?`${S.R.ger} von ${S.R.ges} Gästen sind am Boden. Der Techniker arbeitet weiter am Notantrieb.`:'Haupt- und Notantrieb sind ausgefallen. Alarmiere die Bergrettung und schick deine Trupps in die Stützenfelder.'};
function raStart(){if(S.R)return;S.inc=[];S.pend=null;S.gate=false;S.open=true;S.qb=[];for(const c of S.cab)c.inc=c.res=c.cargo=c.def=c.out=0;
  S.slots.forEach((id,i)=>{if(id!=null&&wo(tau(i)).st>=0)S.cab[id].pax=[]});
  S.R={t0:S.t,k:{},b:{},ger:0,ges:0,alarm:0,rep:0,rt:S.t+rnd(1700,2700),licht:0,kalt:0,move:0,ende:0,sel:0,
    tr:[{n:'Tal 1',x:0},{n:'Tal 2',x:0},{n:'Berg',x:XB}].map(t=>({...t,s:'frei',f:null,p:0,v:null,nx:null,up:0}))};
  const l=raV();S.R.ges=l.reduce((a,v)=>a+v.n,0);
  const B=[['Kind mit Asthma','a'],['Gast mit Kreislaufproblemen','b'],['Schwangere','c']];for(const b of B){const v=pick(l.filter(v=>!S.R.b[v.id]));if(v)S.R.b[v.id]=b[0]}
  neuInc('raeum');trip('Haupt- und Notantrieb ausgefallen, die Strecke muss geräumt werden');fx.say('Beide Antriebe sind aus. Die Strecke muss geräumt werden.',1)}
const raHell=()=>S.t<DUNKEL||S.R.licht?1:.6;
function raSend(i,f){const t=S.R.tr[i];if(!t)return;if(!raV().some(v=>v.f===f))return fx.say('In diesem Feld hängt niemand mehr.',1);
  if(t.s==='frei'||t.s==='fahrt'){t.f=f;t.s='fahrt';const a=RF[f],b=RF[f+1];t.z=f===0?b:f===RF.length-2?a:Math.abs(t.x-a)<Math.abs(t.x-b)?a:b;fx.say(`Trupp ${t.n} fährt zu Feld ${f+1}.`)}
  else if(t.f!==f){t.nx=f;fx.say(`Trupp ${t.n} beendet die Bergung an diesem Fahrzeug und wechselt dann zu Feld ${f+1}.`)}log(`Trupp ${t.n}: Feld ${f+1}`)}
function raBest(){const l=raV(),w={};for(const v of l)if(!S.R.tr.some(t=>t.v===v.id)){w[v.f]??=0;w[v.f]+=v.n*.4+v.k*.12*(v.b?4:1)+(v.b?25:0)}for(const t of S.R.tr)if(t.s!=='frei'&&w[t.nx??t.f]!=null)w[t.nx??t.f]*=.35;return Object.keys(w).sort((a,b)=>w[b]-w[a])[0]}
const raOben=()=>S.R.tr.some(t=>!['frei','fahrt'].includes(t.s));
function raMove(){if(!S.R.rep)return;if(raOben())return fx.say('Es sind noch Trupps am Seil. Zuerst alle abrücken lassen.',1);S.R.move=1;S.inc=S.inc.filter(i=>i.k!=='raeum');S.fault=0;S.kind='not';S.lock=0;S.mode='halt';log('Räumung beendet, Notantrieb bringt die Gäste zurück');fx.say('Seil ist frei. Fahren drücken, der Notantrieb schafft 1 m/s.')}
const raLeer=()=>S.slots.forEach((id,i)=>{if(id!=null&&wo(tau(i)).st>=0)S.cab[id].pax=[]});
function raStep(dt){const R=S.R;if(R.ende)return;S.qb=[];
  if(!R.steht){raLeer();R.ges=raV().reduce((a,v)=>a+v.n,0);if(!steht())return;R.steht=1;for(const k in R.b)if(!S.cab[k].pax.length)delete R.b[k]}
  if(R.move){if(!paxAll()&&!S.walk.length)raEnde();return}
  if(R.alarm&&R.alarm!==1&&S.t>R.alarm){R.alarm=1;for(const[n,x]of[['Bergrettung 1',0],['Bergrettung 2',0],['Feuerwehr',0]])R.tr.push({n,x,s:'frei',f:null,p:0,v:null,nx:null,up:0});log('Bergrettung und Feuerwehr sind da');fx.beep('ok');fx.say('Drei weitere Trupps stehen im Tal bereit.')}
  if(!R.rep&&S.t>R.rt){R.rep=1;S.speed=1;fx.beep('tel');log('Techniker: Notantrieb läuft wieder')}
  if(!R.dk&&S.t>DUNKEL-600){R.dk=1;S.speed=1;fx.beep('warn');fx.say('Es wird bald dunkel. Ohne Beleuchtung arbeiten die Trupps viel langsamer.',1)}
  const l=raV(),h=raHell()*(S.wind>50?.75:1);
  for(const v of l){const o=R.k[v.id]||0,n=Math.min(100,o+dt*100/(GON?3900:2900)*(S.calm>0?.7:1)*(!GON&&S.hb?.72:1)*(v.b?1.7:1)*(S.t>DUNKEL?1.25:1));R.k[v.id]=n;
    if(o<70&&n>=70){fx.beep('warn');fx.say(`${FZ} ${S.cab[v.id].n} in Feld ${v.f+1}: ${v.b||'Die Gäste frieren'}, bitte vorziehen.`,1);S.speed=Math.min(S.speed,2)}
    if(o<100&&n>=100){R.kalt+=v.n;S.sat-=v.n*.8;log(`${FZ} ${S.cab[v.id].n}: ${v.n} Gäste unterkühlt`)}}
  R.tr.forEach((t,i)=>{
    if(t.s==='fahrt'){const d=t.z-t.x,m=dt*(d>0?6:8);if(Math.abs(d)<=m){t.x=t.z;t.s='steigt';t.p=0}else t.x+=Math.sign(d)*m}
    else if(t.s==='steigt'){if((t.p+=dt*h/60)>=1){t.s='seil';t.p=0;t.v=null}}
    else if(t.s==='seil'){let v=t.nx==null&&l.find(v=>v.id===t.v&&v.n);if(!v&&t.nx==null){const c=l.filter(v=>v.f===t.f&&!R.tr.some(o=>o!==t&&o.v===v.id)).sort((a,b)=>(a.b?-60:0)-(b.b?-60:0)+Math.abs(a.x-t.x)-Math.abs(b.x-t.x));v=c[0];t.v=v?v.id:null}
      if(!v){t.s='runter';t.p=0;t.v=null;return}const d=v.x-t.x,m=dt*h*1.4;if(Math.abs(d)<=m){t.x=v.x;t.s='ab';t.p=-.5}else t.x+=Math.sign(d)*m}
    else if(t.s==='ab'){const c=S.cab[t.v];t.p+=dt*h/AB;if(t.p>=1){c.pax.shift();R.ger++;t.p=0;if(!c.pax.length){log(`${FZ} ${c.n} geräumt`);if(R.b[t.v]&&(R.k[t.v]||0)<70)S.sat=Math.min(100,S.sat+3);t.v=null;t.s='seil'}else if(t.nx!=null){t.v=null;t.s='seil'}}}
    else if(t.s==='runter'){if((t.p+=dt*h/35)>=1){t.s='frei';t.f=null;t.p=0;if(t.nx!=null){const f=t.nx;t.nx=null;if(l.some(v=>v.f===f))raSend(i,f)}else if(l.length){fx.beep('ok');fx.say(`Trupp ${t.n} ist wieder am Boden und frei.`)}}}});
  if(!raV().length&&!raOben())raEnde()}
function raEnde(){const R=S.R;R.ende=S.t;S.inc=[];S.mode='aus';S.on=false;S.lock=0;S.ende=1;log('Alle Gäste sind in Sicherheit');fx.end()}
const raZahl=()=>S.R?[[S.R.ges,'Gäste in Sicherheit'],[Math.round(((S.R.ende||S.t)-S.R.t0)/60)+' min','Dauer der Räumung'],[S.R.kalt,'Unterkühlte Gäste']]:[];
function raRat(){const R=S.R;if(R.tr.some(t=>t.s==='frei')&&raV().length)return R.alarm?'Freien Trupp antippen, dann ein Stützenfeld antippen.':'Bergrettung alarmieren, dann die eigenen Trupps einteilen.';return''}
/* 3D: Trupps und Abseilen */
let raL=null;function raZeichne(cp){if(!raAn()){if(raL)raL.visible=false;return}
  if(!raL){raL=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(72),3)),new THREE.LineBasicMaterial({color:'#d8302b'}));raL.frustumCulled=false;scene.add(raL)}
  raL.visible=true;const q=raL.geometry.attributes.position;let n=0;const by=x=>x<XE+12?0:x>XB-XE-12?YB:ground(x,9);
  S.R.tr.forEach((t,i)=>{const boden=()=>{const y=by(t.x);mann(RET,t.x+(t.x<30?14+i*2:t.x>XB-30?-14:0),y,t.x<30?13:9,1.6);mann(RET,t.x+(t.x<30?14+i*2:t.x>XB-30?-14:0)+1,y,t.x<30?13.6:9.6,1.6)};
    if(t.s==='frei'||t.s==='fahrt')return boden();const rx=clamp(t.x,XE,XB-XE);let lo=0;while(lo<ROPE.length-2&&ROPE[lo+1][0]<rx)lo++;const a=ROPE[lo],b=ROPE[lo+1],ry=lerp(a[1],b[1],(rx-a[0])/(b[0]-a[0]));
    if(t.s==='steigt'||t.s==='runter'){const g=ground(rx,.8);const k=t.s==='steigt'?t.p:1-t.p;mann(RET,rx,lerp(g,ry-1.4,clamp(k,0,1)),.75,Math.PI);mann(RET,rx+1,g,2,Math.PI);return}
    if(t.s==='seil'){mann(RET,rx,ry-1.9,(t.v!=null&&rp[t.v]?rp[t.v].z:RAD),Math.PI/2);return}
    const o=rp[t.v];if(!o)return;const z=o.z+1.9*(o.r?-1:1),g=ground(o.x,z);mann(RET,o.x-.4,o.y-1.8,o.z,Math.PI/2);mann(RET,o.x+1.2,g,z+.8,Math.PI);
    const p=clamp(t.p,0,1),y=lerp(o.y-4,g,p),pp=S.cab[t.v].pax[0];if(t.p>0&&pp){mann({...pp,k:pp.k==='kind'?'kind':'fuss'},o.x+.3,y,z,Math.PI,{sit:p<.92});q.setXYZ(n++,o.x+.3,o.y-.1,o.z);q.setXYZ(n++,o.x+.3,y+1.3,z)}
    for(let j=0;j<Math.min(4,S.R.ger);j++)mann({k:'fuss',c:COL[(j+t.v)%11],p:'#22262e',h:'#c9312c'},o.x+5+j*.9,ground(o.x+5,z+5),z+5+j%2,.5)});
  q.needsUpdate=true;raL.geometry.setDrawRange(0,n)}
/* Pult */
let raB=null;function raUi(){const an=raAn(),um=$('#um'),tl=$('#tal'),fa=$('#fahr');fa.style.display=an?'none':'';um.hidden=tl.hidden=!!an;um.style.display=tl.style.display=an?'none':'';if(!raB){if(!an)return;
    raB=document.createElement('section');raB.id='rae';raB.innerHTML='<canvas id="raC" role="img" aria-label="Längsschnitt der Strecke mit Stützenfeldern, antippen teilt den gewählten Trupp ein"></canvas><div id="raT"></div><div id="raA"><button data-r="alarm">Bergrettung alarmieren</button><button data-r="best">Dringendstes Feld</button><button data-r="weg">Abrücken</button><button data-r="durch">Durchsage</button>'+(GON?'':'<button data-r="haube">Hauben zu</button>')+'<button data-r="licht">Beleuchtung</button><button data-r="zeig">Trupp zeigen</button><button data-r="move">Seil bewegen</button></div>';$('#desk').append(raB);
    raB.onclick=e=>{const R=S.R,b=e.target.closest('button');if(!b)return;if(b.dataset.t!=null){R.sel=+b.dataset.t;return raUi()}const k=b.dataset.r,t=R.tr[R.sel];
      if(k==='alarm'){R.alarm=S.t+360;log('Bergrettung alarmiert');fx.beep('tel');fx.say('Bergrettung und Feuerwehr sind in 6 Minuten da.')}
      if(k==='best'){const f=raBest();f==null?fx.say('Alle Felder sind versorgt.'):(raSend(R.sel,+f),raWeiter())}
      if(k==='weg'&&t){if(t.s==='fahrt'){t.s='frei';t.f=null}else if(t.s!=='frei'&&t.s!=='runter'){t.s='runter';t.p=t.s==='steigt'?1-t.p:0;t.v=null;t.nx=null}}
      if(k==='durch'){S.calm=300;log('Durchsage an die Fahrgäste');fx.say('„Bitte bleiben Sie ruhig sitzen. Die Bergetrupps kommen zu Ihnen.“')}
      if(k==='haube')S.hb=S.hb?0:1;if(k==='licht'){R.licht=1;log('Pistenraupen beleuchten die Trasse')}if(k==='move')raMove();
      if(k==='zeig'){const v=t&&(t.v??raV().find(v=>v.f===t.f)?.id);v!=null?fx.mit(v):ansicht('strecke',0)}raUi()};
    $('#raC').onclick=e=>{const r=$('#raC').getBoundingClientRect(),X=raX(r.width).inv(e.clientX-r.left);let f=0;while(f<RF.length-2&&X>RF[f+1])f++;raSend(S.R.sel,f);raWeiter();raUi()}}
  raB.hidden=!an;raB.style.display=an?'':'none';if(!an)return;const R=S.R,ST={frei:'frei',fahrt:'fährt',steigt:'steigt auf',seil:'am Seil',ab:'seilt ab',runter:'steigt ab'};
  const h=R.tr.map((t,i)=>`<button data-t="${i}" aria-pressed="${i===R.sel}"><b>${t.n}</b> ${ST[t.s]}${t.f!=null?', Feld '+(t.f+1):''}</button>`).join('');if(raB._h!==h){raB._h=h;$('#raT').innerHTML=h}
  const q=k=>raB.querySelector(`[data-r=${k}]`),tx=(k,v)=>{if(q(k).textContent!==v)q(k).textContent=v};q('alarm').disabled=!!R.alarm;tx('alarm',R.alarm===1?'Bergrettung ist da':R.alarm?`Bergrettung in ${Math.ceil((R.alarm-S.t)/60)} min`:'Bergrettung alarmieren');q('alarm').className=R.alarm?'':'go';
  q('durch').disabled=S.calm>0;q('licht').disabled=!!R.licht;tx('licht',R.licht?'Beleuchtung an':'Beleuchtung');if(!GON)tx('haube',S.hb?'Hauben auf':'Hauben zu');q('move').disabled=!R.rep;q('weg').disabled=R.tr[R.sel].s==='frei';raKarte()}
function raWeiter(){const i=S.R.tr.findIndex(t=>t.s==='frei');if(i>=0)S.R.sel=i}
const raX=w=>{const a=18,b=w-18,k=(b-a)/(XB+40);return{x:x=>a+(x+20)*k,inv:p=>(p-a)/k-20}};
function raKarte(){const c=$('#raC'),w=c.clientWidth,h=c.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=w*D;c.height=h*D}
  const g=c.getContext('2d'),X=raX(w).x,Y=y=>h-24-(y/(YB+25))*(h-68);g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,h);const l=raV(),R=S.R,T=R.tr[R.sel],F='"Sofia Sans","Segoe UI",sans-serif';
  RF.slice(0,-1).forEach((x,f)=>{const v=l.filter(v=>v.f===f),k=Math.max(0,...v.map(v=>v.k)),n=v.reduce((a,v)=>a+v.n,0);g.fillStyle=(T.nx??T.f)===f?'#bcd6f3':!n?'#d9ece0':k>70?'#f7c1be':f%2?'#e3e7e5':'#d9dedb';g.fillRect(X(x),0,X(RF[f+1])-X(x),h);g.fillStyle='#181d20';g.textAlign='center';const W=X(RF[f+1])-X(x);if(W>26){g.font='700 15px '+F;g.fillText(f+1,X(x)+W/2,15);g.font='500 13px '+F;g.fillText(n?(W>62?n+' Gäste':n):'frei',X(x)+W/2,30)}});
  g.fillStyle='#fff';g.strokeStyle='#8d9694';g.beginPath();g.moveTo(X(-20),h);for(let x=-20;x<=XB+20;x+=20)g.lineTo(X(x),Y(base(x)));g.lineTo(X(XB+20),h);g.fill();g.stroke();
  g.strokeStyle='#39424a';g.lineWidth=1.5;g.beginPath();ROPE.forEach((p,i)=>i%6===0&&(i?g.lineTo(X(p[0]),Y(p[1])-6):g.moveTo(X(p[0]),Y(p[1])-6)));g.stroke();for(const[x,y]of TOW){g.beginPath();g.moveTo(X(x),Y(y)-6);g.lineTo(X(x),Y(base(x)));g.stroke()}g.lineWidth=1;
  const ry=x=>{let i=0;while(i<ROPE.length-2&&ROPE[i+1][0]<x)i++;return Y(ROPE[i][1])-6};
  for(const v of l){g.fillStyle=v.k>=100?'#5b2a86':v.k>70?'#cf1f22':v.k>40?'#f4a30c':'#22a061';g.beginPath();g.arc(X(v.x),ry(v.x)+(v.z>0?5:-5),GON?6:4.5,0,7);g.fill();if(v.b){g.strokeStyle='#000';g.lineWidth=2.5;g.stroke();g.lineWidth=1}}
  R.tr.forEach((t,i)=>{const x=X(clamp(t.x,-5,XB+5))+(t.s==='frei'?(t.x<9?i*3:0):0),y=t.s==='frei'||t.s==='fahrt'?Y(base(t.x))+9:ry(t.x)-13;g.fillStyle=i===R.sel?'#1660b8':'#181d20';g.beginPath();g.roundRect(x-9,y-8,18,16,4);g.fill();g.fillStyle='#fff';g.font='700 13px '+F;g.fillText(i+1,x,y+5)})}
