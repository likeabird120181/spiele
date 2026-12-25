/* Bedienung: Spielablauf, Tafeln, Meldungen. Gemeinsam für PC und Tablet; VER unterscheidet die Fassungen. */
const PULT=(()=>{
const{N,E,KETTE,act,zn,byId,uhr,spaet,plus,gl,zw,zuBei,nebenan}=SIM,$=i=>document.getElementById(i),TAB=VER==='tab',KEY='zugdispo';
let S,pr=null,wahl={t:null,i:null,n:null,e:null,kf:null},vors={},tempo=10,opt={halt:1,ton:0,ohneS:0,soll:0,min:TAB?75:90},zoff=0,letzteMs='',schmutzig=1,stand={};
const name=k=>N[k].name,min=s=>Math.round(s/60),cls=t=>'n n'+t.k;
/* Vorausrechnung im Hintergrund, damit die Bedienung flüssig bleibt */
let wk=null,lfd=0,warten={};
try{const q=$('simcode');if(q&&window.Worker){wk=new Worker(URL.createObjectURL(new Blob([q.textContent+';onmessage=e=>{const{id,w,S,a}=e.data;try{postMessage({id,r:w==="p"?SIM.prognose(S,a.min):SIM.vorschlaege(S,a.k)})}catch(x){postMessage({id,r:null,x:String(x)})}}'],{type:'text/javascript'})));wk.onmessage=e=>{const f=warten[e.data.id];delete warten[e.data.id];f&&f(e.data.r)};wk.onerror=()=>{wk=null;const w=warten;warten={};Object.values(w).forEach(f=>f(null))}}}catch{wk=null}
function rechne(w,a,cb){const{sp,lg,ms,...r}=S;if(wk){const id=++lfd;warten[id]=cb;wk.postMessage({id,w,S:r,a});return}setTimeout(()=>cb(w==='p'?SIM.prognose(S,a.min):SIM.vorschlaege(S,a.k)),0)}
let prLauf=false,prT=0,prNeu=false;
function prognose(){if(prLauf){prNeu=true;return}prLauf=true;const s0=S;prT=performance.now();rechne('p',{min:opt.min+20},r=>{prLauf=false;if(r&&S===s0){pr=r;schmutzig=1;tafeln(1)}if(prNeu){prNeu=false;prognose()}})}

/* ---------- Texte ---------- */
function grundTxt(t){const w=t.why,o=w&&w.by&&byId(S,w.by);if(!w)return'';return{wf:o&&`wartet auf ${zn(o)}`,bis:'wird zurückgehalten',tot:'steht mit Störung',sperr:'wartet vor gesperrtem Gleis',gegen:o&&`wartet auf Gegenzug ${zn(o)}`,folge:o&&`fährt auf ${zn(o)} auf`,gleis:o&&`Einfahrgleis belegt durch ${zn(o)}`,weiche:o&&`Fahrweg belegt durch ${zn(o)}`,signal:'Signalstörung, fährt auf Befehl',stoer:'Einfahrgleis gestört'}[w.k]||''}
function ort(t){if(t.fin)return'hat die Strecke verlassen';if(!t.on)return t.t0>1e11?'wartet auf das Wendegleis':`kommt um ${uhr(Math.max(S.now,t.vis?t.t0:t.pl[0].dp))} ab ${name(t.n[0])}`;const i=t.ci,k=Math.round(t.v*3.6),g=grundTxt(t),a=t.v<.5||t.s<t.S[i]+400?`${t.s<=t.S[i]+400?'in ':'hinter '}${name(t.n[i])}${t.tk[i]?', Gleis '+t.tk[i]:''}`:`zwischen ${name(t.n[i])} und ${name(t.n[i+1])}`;return(t.v<.5?'steht ':`fährt ${k} km/h `)+a+(g&&(t.v<15||t.why.k==='tot')?`, ${g}`:'')}
function kfTxt(k){const B=byId(S,k.id),A=k.by&&byId(S,k.by);if(!B)return'';const b=zn(B),a=A?zn(A):'';return{folge:`${b} läuft ab ${name(k.ort)} auf ${a} auf`,gleis:`${b}: Einfahrgleis in ${name(k.nach)} durch ${a} belegt`,gegen:`${b} wartet in ${name(k.ort)} auf den Gegenzug ${a}`,weiche:`${b}: Fahrweg in ${name(k.ort)} durch ${a} belegt`,wf:`${b} wartet in ${name(k.ort)} lange auf ${a}`,sperr:`${b} steht in ${name(k.ort)} vor der Gleissperrung`}[k.k]||b}
const spTxt=s=>`<span class="${s>=360?'sp r':s>=180?'sp':''}">${plus(s)}</span>`;

/* ---------- Eingriffe ---------- */
let tt;function melde(x){const e=$('toast');e.textContent=x;e.classList.add('an');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('an'),3600)}
function tu(a,ok){const f=act(S,a);if(f)melde(f);else if(ok!==0)melde(ok||(S.lg[0]?S.lg[0].txt:'Erledigt.'));vors={};schmutzig=1;prognose();tafeln(1);return!f}
function rufAntwort(id,j){const m=S.ms.find(x=>x.id===id);if(!m)return;const o=m.opt[j];S.ms=S.ms.filter(x=>x!==m);if(o&&o[1]!=='nix')tu(o.slice(1));rufe(1)}

/* ---------- Tafeln ---------- */
const wartend=(t,i)=>(t.d[i]&&t.d[i].wf||[]).map(x=>byId(S,x)).filter(o=>o&&!SIM.fertigGewartet(S,t,i,o.id));
const zeitAn=(t,i)=>t.an[i]||(pr&&pr.an[t.id]&&pr.an[t.id][i])||t.pl[i].an+Math.max(0,spaet(S,t)),zeitAb=(t,i)=>t.wg[i]||(pr&&pr.ab[t.id]&&pr.ab[t.id][i])||Math.max(zeitAn(t,i),t.pl[i].dp);
const gleisVon=(t,i)=>t.tk[i]||t.rt&&t.rt[i]&&t.rt[i].tr||t.pl[i].tr;
const kn=(l,a,c='')=>`<button class="${c}" data-a='${JSON.stringify(a)}'>${l}</button>`;
function zugTafel(t){SIM.frisch(S,t);const l=t.n.length;let i0=t.ci;if(wahl.i===null||wahl.i<i0||wahl.i>=l||t.ab[wahl.i]){let j=t.ab[t.ci]?t.ci+1:t.ci;while(j<l-1&&N[t.n[j]].rand&&t.on)j++;wahl.i=Math.min(j,l-1)}
 let h=`<div class="tk"><span class="${cls(t)}">${zn(t)}</span><b>${spTxt(spaet(S,t))}</b><button class="zu" data-zu aria-label="Tafel schließen">Schließen</button></div><p>${t.von} – ${t.nach}, ${t.l} m, ${Math.min(t.vm,t.vx||999)} km/h<br>${ort(t).replace(/^./,x=>x.toUpperCase())}.</p>`;
 h+=`<table class="lauf"><thead><tr><th>Betriebsstelle</th><th>Soll</th><th>Prognose</th><th>Gleis</th></tr></thead><tbody>`;
 for(let i=i0;i<l;i++){const k=t.n[i],w=wartend(t,i),d=t.d[i]||{},z=i===t.ci&&!t.wg[i]?zeitAb(t,i):t.pl[i].h?zeitAb(t,i):zeitAn(t,i);h+=`<tr data-i="${i}" class="${i===wahl.i?'an':''}${t.ab[i]?' weg':''}" ${t.ab[i]?'':'tabindex="0"'}><td>${name(k)}${w.length?`<small>wartet auf ${w.map(zn).join(', ')}</small>`:''}${d.bis>S.now?`<small>hält bis ${uhr(d.bis)}</small>`:''}${d.aus?'<small>Halt entfällt</small>':''}</td><td>${uhr(t.pl[i].dp)}</td><td>${uhr(z)}</td><td>${N[k].rand?'':gleisVon(t,i)+(d.ft?'*':'')}</td></tr>`}
 h+='</tbody></table>';if(!t.fin&&!t.ab[wahl.i]&&wahl.i<l)h+=knoten(t,wahl.i);return h}
function knoten(t,i){const k=t.n[i],r=N[k].rand,d=t.d[i]||{},w=wartend(t,i);let h=`<h3>${name(k)}</h3>`;if(i===t.n.length-1&&r)return h+'<p>Hier verlässt der Zug deinen Bereich.</p>';
 if(w.length||d.bis>S.now)h+=`<div class="kr">${kn(`Warten aufheben${w.length?' ('+w.map(zn).join(', ')+')':''}`,['frei',t.id,i],'ja')}</div>`;
 if(!r&&!t.tk[i]){const e=t.rt[i-1]&&E[t.rt[i-1].e],nf=i<t.n.length-1;const g=N[k].g.filter(g=>zw[t.n[i-1]+k].some(e=>SIM.darf(t.dir>0?g.L:g.R,e.g,t.dir)&&(t.k==='S')===(e.g[0]==='S')||e.g[0]!=='S'&&e.g[0]!=='F'&&SIM.darf(t.dir>0?g.L:g.R,e.g,t.dir))&&(!nf||zw[k+t.n[i+1]].some(e=>SIM.darf(t.dir>0?g.R:g.L,e.g,t.dir)))).sort((a,b)=>a.y-b.y);
  h+=`<h4>Einfahrgleis</h4><div class="kr">${g.map(x=>{const o=S.rs['t:'+k+':'+x.n],b=o&&byId(S,o),kp=S.ws[k+':'+x.n]>S.now;return kn(`<b>${x.n}</b><small>${kp?'gestört':b?'belegt: '+b.nr:x.l?x.l+' m':x.b?'Bahnsteig':'Durchfahrt'}</small>`,['gleis',t.id,i,x.n],'gk'+(gleisVon(t,i)===x.n?' an':'')+(kp||x.l&&x.l<t.l?' warn':''))}).join('')}${d.ft?kn('Automatik',['gleis',t.id,i,0]):''}</div>`}
 const za=zeitAn(t,i),mit=S.tr.filter(o=>o!==t&&!o.fin&&(o.on||o.vis||o.pl[0].dp<S.now+3600)&&o.n.indexOf(k)>=0&&!o.ab[o.n.indexOf(k)]&&!w.includes(o)&&(o.k==='S')===(t.k==='S')).map(o=>({o,z:zeitAn(o,o.n.indexOf(k))}));
 const f=mit.filter(x=>x.o.dir===t.dir&&x.z>za-120&&x.z<za+2700&&(i<t.n.length-1&&x.o.n[x.o.n.indexOf(k)+1])).sort((a,b)=>a.z-b.z).slice(0,4);
 const pass=r||N[k].g.some(g=>g.l>=t.l&&(t.k!=='S'||g.y<2)&&SIM.darf(t.dir>0?g.L:g.R,t.k==='S'?t.dir>0?'SG':'SM':t.dir>0?'FR':'FM',t.dir))||k==='MRO';
 if(f.length&&pass)h+=`<h4>${r?'Vorlassen':'Überholen lassen durch'}</h4><div class="kr">${f.map(x=>kn(`<b>${zn(x.o)}</b><small>${uhr(x.z)}, ${plus(spaet(S,x.o))}</small>`,['ueber',t.id,i,x.o.id])).join('')}</div>`;else if(f.length&&!r)h+=`<p class="leise">Kein freies Überholgleis mit ${t.l} m Nutzlänge für diese Richtung.</p>`;
 if(i<t.n.length-1){const es=zw[k+t.n[i+1]],ein=es.some(e=>S.gwb[e.id]);
  const g=ein?mit.filter(x=>x.o.dir!==t.dir&&x.o.n.indexOf(k)>0&&x.o.n.includes(t.n[i+1])&&x.z>za-300&&x.z<za+2400).sort((a,b)=>a.z-b.z).slice(0,3):[];
  if(g.length)h+=`<h4>Gegenzug aus dem eingleisigen Abschnitt abwarten</h4><div class="kr">${g.map(x=>kn(`<b>${zn(x.o)}</b><small>an ${uhr(x.z)}</small>`,['ueber',t.id,i,x.o.id])).join('')}</div>`;
  const b=Math.max(S.now,zeitAb(t,i));h+=`<h4>Zurückhalten</h4><div class="kr">${[3,5,10].map(m=>kn(`+${m} min`,['bis',t.id,i,Math.round(Math.max(d.bis||0,b)+m*60)])).join('')}</div>`;
  const ea=es.filter(e=>e.g[0]==='F'||e.g[0]==='S');if(ea.length>1)h+=`<h4>Weiter nach ${name(t.n[i+1])} über</h4><div class="kr">${ea.map(e=>kn(SIM.kurz(e.g)+(zuBei(S,e.id,S.now)?'<small>gesperrt</small>':e.d!==t.dir?'<small>Gegengleis</small>':''),['strecke',t.id,i,e.id],(t.rt[i]&&t.rt[i].e===e.id?'an':'')+(zuBei(S,e.id,S.now)?' warn':''))).join('')}${d.fe?kn('Automatik',['strecke',t.id,i,0]):''}</div>`}
 if(t.pl[i].vk&&t.pl[i].h&&!t.st[i]&&i<t.n.length-1)h+=`<div class="kr">${kn(d.aus?'Halt wieder einlegen':'Halt hier ausfallen lassen',['aus',t.id,i,d.aus?0:1])}</div>`;return h}
function folge(k,dir,s){return S.tr.filter(t=>!t.fin&&t.dir===dir&&(t.on||t.vis||t.pl[0].dp<S.now+3600)&&t.t0<1e11&&(t.k==='S')===!!s).map(t=>({t,i:t.n.indexOf(k)})).filter(x=>x.i>=0&&!x.t.ab[x.i]&&!(x.i===x.t.n.length-1&&x.t.an[x.i])).map(x=>({...x,z:zeitAb(x.t,x.i)})).sort((a,b)=>a.z-b.z).slice(0,7)}
const reihe=(l,vor)=>`<ol class="rf">${l.map((x,j)=>`<li><button class="${cls(x.t)}" data-t="${x.t.id}">${zn(x.t)}</button><span>${uhr(x.z)} ${spTxt(spaet(S,x.t))}${x.x||''}</span>${j&&vor(l[j-1],x)?kn('Vorziehen',vor(l[j-1],x),'vz'):''}</li>`).join('')||'<li class="leise">In der nächsten Stunde kein Zug.</li>'}</ol>`;
function bstTafel(k){const n=N[k];let h=`<div class="tk"><strong>${n.name}</strong><span>${k}, km ${n.km.toFixed(1).replace('.',',')}</span><button class="zu" data-zu>Schließen</button></div><div class="gls">${n.g.filter(g=>1).sort((a,b)=>a.y-b.y).map(g=>{const o=byId(S,S.rs['t:'+k+':'+g.n]),x=S.ws[k+':'+g.n];return`<div class="${x?'warn':''}"><b>${g.n}</b><span>${o?`<button class="${cls(o)}" data-t="${o.id}">${zn(o)}</button>`:x?'gestört bis '+uhr(x):'frei'}</span><small>${g.l?g.l+' m':''}${g.b?' Bahnsteig':''}</small></div>`}).join('')}</div>`;
 const s=wahl.s&&k!=='MRO';for(const[d,z]of[[1,'Rosenheim'],[-1,'München']])if(!(s&&k==='MRO'))h+=`<h4>Reihenfolge Richtung ${z}</h4>`+reihe(folge(k,d,s).map(x=>({...x,x:' Gl. '+gleisVon(x.t,x.i)})),(a,b)=>a.i<a.t.n.length-1&&['ueber',a.t.id,a.i,b.t.id]);
 if(['MTR','MHR','MZO','MKO','MGB'].includes(k))h+=`<div class="kr"><button data-s="${wahl.s?0:1}">${wahl.s?'Fern- und Güterzüge zeigen':'S-Bahnen zeigen'}</button></div>`;return h}
function absTafel(id){const e=E[id],p=nebenan(id),al=[...zw[e.a+e.b]].sort((a,b)=>a.y-b.y);let h=`<div class="tk"><strong>${name(e.a)} – ${name(e.b)}</strong><span>${(e.L/1000).toFixed(1).replace('.',',')} km</span><button class="zu" data-zu>Schließen</button></div>`;
 const w=byId(S,wahl.t);
 h+=al.map(x=>{const z=S.zu.find(q=>q.e.includes(x.id)),l=S.lk[x.id]?S.lk[x.id].ids.map(i=>byId(S,i)).filter(Boolean):[],q=nebenan(x.id);return`<section class="gleis${x.id===id?' an':''}"><b>${SIM.kurz(x.g)}</b><p>${z?`${z.txt}: gesperrt ${S.now<z.von?`ab ${uhr(z.von)} `:''}bis ${uhr(z.bis)}`:l.length?`${l.map(zn).join(', ')} unterwegs`:'frei'}${S.la[x.id]?`. Langsamfahrstelle 70 km/h bis ${uhr(S.la[x.id].bis)}`:''}${S.si[x.id]?`. Signalstörung bis ${uhr(S.si[x.id])}`:''}</p>${q&&!z?`<div class="kr">${S.gwb[x.id]?kn('Nur noch in Regelrichtung',['gwb',x.id,0]):kn('In beiden Richtungen befahren',['gwb',x.id,2])}</div>`:''}</section>`}).join('');
 if(['MHR','MZO','MKO'].includes(e.a))h+=`<div class="kr">${S.ums[e.a]?kn('S-Bahn- und Fernbahngleise wieder trennen',['ums',0,e.a,0]):kn('S-Bahn-Gleise für alle Züge freigeben',['ums','ja','',e.a])}</div><p class="leise">Fernzüge wechseln Richtung Rosenheim in Haar oder Zorneding auf die S-Bahn-Gleise und in Grafing zurück. Richtung München geht es in Grafing oder Zorneding hinüber, zurück erst in Trudering.</p>`;
 const ein=al.some(x=>S.gwb[x.id]),li=[...folge(e.a,1,e.g[0]==='S').filter(x=>x.t.n[x.i+1]===e.b),...folge(e.b,-1,e.g[0]==='S').filter(x=>x.t.n[x.i+1]===e.a)].sort((a,b)=>a.z-b.z).slice(0,10);
 if(e.g[0]==='F'||e.g[0]==='S')h+=`<h4>${ein?'Reihenfolge im eingleisigen Abschnitt':'Nächste Züge'}</h4>`+reihe(li.map(x=>({...x,x:x.t.dir>0?' → '+E[id].b:' → '+E[id].a})),(a,b)=>(ein||a.t.dir===b.t.dir)&&['ueber',a.t.id,a.i,b.t.id]);return h}
function begruessung(){return`<div class="tk"><strong>Wähle einen Zug, einen Bahnhof oder ein Gleis</strong></div><p>${TAB?'Tippe':'Klicke'} im Streckenspiegel oder im Zeit-Weg-Bild. Gelbe Punkte im Zeit-Weg-Bild sind Konflikte, die ohne deinen Eingriff kommen.</p>`}

function konflikte(){const l=pr?pr.kf.filter(k=>byId(S,k.id)&&!byId(S,k.id).fin&&k.t>S.now-120):[];const z=$('kfz');if(z)z.textContent=l.length||'';
 return l.length?l.slice(0,14).map((k,i)=>{const o=wahl.kf===k.key,v=vors[k.key];return`<li class="${o?'an':''}"><button class="kfk" data-k="${k.key}" aria-expanded="${o}"><i>${pr.kf.indexOf(k)+1}</i><span>${kfTxt(k)}<small>${uhr(k.t)}, kostet etwa ${Math.max(1,min(k.sek))} min</small></span></button>${o?`<div class="vs">${!v?'<p>Lösungen werden durchgerechnet …</p>':v.length?v.map(x=>`<button data-v='${JSON.stringify(x.a)}'><b>${x.l}</b><small>${wirkung(k,x)}</small></button>`).join(''):'<p>Kein besserer Vorschlag. Du kannst von Hand eingreifen oder es so laufen lassen.</p>'}</div>`:''}</li>`}).join(''):`<li class="leer">${pr?'In der Vorausschau ist kein Konflikt zu sehen.':'Die Vorausschau wird berechnet …'}</li>`}
function wirkung(k,x){const f=(t,d)=>Math.abs(d)<.7?'':`${zn(t)} ${Math.abs(Math.round(d))||1} min ${d>0?'früher':'später'}`,B=byId(S,k.id),A=k.by&&byId(S,k.by),a=[f(B,x.dB),A&&f(A,x.dA)].filter(Boolean).join(', ');return(x.g>8?'Insgesamt deutlich besser':x.g>2?'Insgesamt besser':'Insgesamt etwas besser')+(a?': '+a:'')}
function kfWahl(key){wahl.kf=wahl.kf===key?null:key;const k=pr&&pr.kf.find(x=>x.key===key);if(wahl.kf&&k){wahl.t=k.id;wahl.i=null;wahl.n=wahl.e=null;if(!vors[key])rechne('v',{k},r=>{vors[key]=r||[];tafeln(1)})}schmutzig=1;tafeln(1)}
function zugliste(){const l=S.tr.filter(t=>!t.fin&&(t.on||t.vis||t.pl[0].dp<S.now+2700)&&t.t0<1e11&&!(opt.ohneS&&t.k==='S')).sort((a,b)=>((b.on?1:0)-(a.on?1:0))||(a.on?spaet(S,b)-spaet(S,a):a.pl[0].dp-b.pl[0].dp));
 return`<table class="zl"><thead><tr><th>Zug</th><th>Nach</th><th>Wo</th><th>Lage</th></tr></thead><tbody>${l.map(t=>`<tr data-t="${t.id}" tabindex="0" class="${wahl.t===t.id?'an':''}${t.on?'':' weg'}"><td><span class="${cls(t)}">${zn(t)}</span></td><td>${t.nach}</td><td>${t.on?(t.s<t.S[t.ci]+400?'':'nach ')+t.n[t.ci]+(t.v<.5?', steht':''):'ab '+uhr(t.vis?t.t0:t.pl[0].dp)}</td><td>${spTxt(spaet(S,t))}</td></tr>`).join('')}</tbody></table>`}
function bilanz(){const s=S.stat,z=Math.round(s.zus/60);return`<table class="bl"><thead><tr><th></th><th>Züge</th><th>Pünktlich</th><th>Zusätzlich</th></tr></thead><tbody>${Object.entries(SIM.KAT).map(([k,n])=>{const a=s.k[k];return`<tr><td>${n}</td><td>${a[0]}</td><td>${a[0]?Math.round(a[1]/a[0]*100)+' %':'–'}</td><td>${min(a[2])} min</td></tr>`}).join('')}<tr><td>Gesamt</td><td>${s.n}</td><td>${s.n?Math.round(s.pt/s.n*100)+' %':'–'}</td><td>${z} min</td></tr></tbody></table><p>Pünktlich heißt weniger als 6 Minuten zu spät beim Verlassen deines Bereichs. Zusätzlich zählt nur, was bei dir dazugekommen ist. ${s.uh} Überholungen angeordnet, ${s.akt} Eingriffe, ${s.aus} ausgefallene Halte${s.blk?`, ${s.blk} Blockaden vom Fahrdienstleiter gelöst`:''}.</p><h4>Protokoll</h4><ul class="lg">${S.lg.slice(0,40).map(l=>`<li class="${l.art}"><time>${uhr(l.t)}</time>${l.txt}</li>`).join('')||'<li>Noch keine Einträge.</li>'}</ul>`}
function rufe(neu){const e=$('rufe'),ids=S.ms.map(m=>m.id).join();if(!neu&&ids===letzteMs)return;const alt=letzteMs.split(',');letzteMs=ids;$('rfz')&&($('rfz').textContent=S.ms.length||'');
 e.innerHTML=S.ms.map(m=>`<li><p><b>${m.von}</b> <time>${uhr(m.t)}</time><br>${m.txt}</p><div class="kr">${(m.opt.length?m.opt:[['Verstanden','nix']]).map((o,j)=>`<button data-r="${m.id}|${j}">${o[0]}</button>`).join('')}${m.ort?`<button class="ze" data-ort="${m.ort}">Zeigen</button>`:''}</div></li>`).join('')||'<li class="leer">Niemand ruft an.</li>';
 const nw=S.ms.find(m=>!alt.includes(m.id));if(nw&&!neu){if(opt.halt&&tempo&&S.t1!==S.now)setTempo(0);ton();document.dispatchEvent(new CustomEvent('ruf',{detail:nw}))}}
let ac;function ton(){if(!opt.ton)return;try{ac=ac||new AudioContext;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.frequency.value=660;o.frequency.setValueAtTime(880,n+.12);g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.4);o.connect(g).connect(ac.destination);o.start();o.stop(n+.42)}catch{}}
const setze=(id,h,z)=>{const e=$(id);if(!e||stand[z]===h)return;stand[z]=h;const a=document.activeElement,f=a&&e.contains(a)?[...e.querySelectorAll('button,[tabindex]')].indexOf(a):-1,y=e.scrollTop;e.innerHTML=h;e.scrollTop=y;if(f>=0){const n=e.querySelectorAll('button,[tabindex]')[f];n&&n.focus({preventScroll:true})}};
let druck=false,tfT=0;function tafeln(jetzt){if(!S||druck)return;const n=performance.now();if(!jetzt&&n-tfT<350)return;tfT=n;
 const t=byId(S,wahl.t);if(wahl.t&&(!t||t.fin)){wahl.t=null}const da=!!(wahl.t||wahl.n||wahl.e);document.body.classList.toggle('sel',da);
 setze('tafel',wahl.n?bstTafel(wahl.n):wahl.e?absTafel(wahl.e):t?zugTafel(t):begruessung(),'tf');setze('konf',konflikte(),'kf');if($('zuege').offsetParent)setze('zuege',zugliste(),'zg');if($('bilanz').offsetParent)setze('bilanz',bilanz(),'bi');
 const s=S.stat;setze('kpi',`<span>Pünktlich <b>${s.n?Math.round(s.pt/s.n*100)+' %':'–'}</b></span><span>Zusätzlich <b>${min(s.zus)} min</b></span><span>Züge <b>${s.n}</b></span>`,'kp')}
function waehle(o){wahl={t:null,i:null,n:null,e:null,kf:wahl.kf,s:wahl.s,...o};if(o.kf===undefined&&wahl.kf){const k=pr&&pr.kf.find(x=>x.key===wahl.kf);if(!k||k.id!==wahl.t)wahl.kf=null}schmutzig=1;tafeln(1);const f=$('tafel');f.scrollTop=0}

/* ---------- Klicks ---------- */
document.addEventListener('pointerdown',e=>{if(e.target.closest('#tafel,#konf,#rufe,#zuege'))druck=true},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>druck=false,60),true);
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;druck=false;
 if(x=q('[data-a]'))return void tu(JSON.parse(x.dataset.a));
 if(x=q('[data-v]')){const a=JSON.parse(x.dataset.v);a.forEach((b,i)=>tu(b));wahl.kf=null;return void tafeln(1)}
 if(x=q('[data-r]')){const[a,b]=x.dataset.r.split('|');return rufAntwort(a,+b)}
 if(x=q('[data-ort]')){const o=x.dataset.ort;return waehle(byId(S,o)?{t:o}:N[o]?{n:o}:E[o]?{e:o}:{})}
 if(q('[data-zu]'))return waehle({});
 if(x=q('[data-k]'))return kfWahl(x.dataset.k);
 if(x=q('[data-s]')){wahl.s=+x.dataset.s;return void tafeln(1)}
 if(x=q('#tafel tr[data-i]')){if(!x.classList.contains('weg')){wahl.i=+x.dataset.i;tafeln(1)}return}
 if(x=q('#netz [data-g]')){const[k,g]=x.dataset.g.split(':'),t=byId(S,wahl.t),i=t?t.n.indexOf(k):-1;if(t&&i>=0&&!t.tk[i]&&!t.ab[i]){wahl.i=i;wahl.n=wahl.e=null;return void tu(['gleis',t.id,i,g])}const o=byId(S,S.rs['t:'+k+':'+g]);if(o&&!t&&Math.abs(o.s-o.S[o.n.indexOf(k)])<900)return waehle({t:o.id});return waehle({n:k})}
 if(x=q('[data-t]'))return waehle({t:x.dataset.t});
 if(x=q('#netz [data-e]'))return waehle({e:x.dataset.e,t:null});
 if(x=q('#netz [data-n]'))return waehle({n:x.dataset.n});
 if(x=q('[data-tempo]'))return setTempo(+x.dataset.tempo)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('tr[tabindex],g[tabindex]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
let vorher=10;function setTempo(x){if(tempo)vorher=tempo;tempo=x;document.querySelectorAll('[data-tempo]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tempo===x));document.body.classList.toggle('pause',!x)}
const pause=()=>setTempo(tempo?0:vorher);

/* ---------- Spielbeginn ---------- */
function dialog(){const o=S?S.o:{vk:1,st:1,bn:0,h:8,bau:''};for(const k of['vk','st','bn'])for(const r of document.querySelectorAll(`[name=${k}]`))r.checked=+r.value===o[k];$('fh').value=o.h;$('fb').value=o.bau||'';wo();$('neu').showModal()}
const feld=k=>+document.querySelector(`[name=${k}]:checked`).value,wo=()=>{$('wob').hidden=feld('bn')===0};
function start(o){S=SIM.neu(o);pr=null;vors={};zoff=0;wahl={t:null,i:null,n:null,e:null,kf:null};letzteMs='';stand={};S.sp=S.sp||{};rufe();prognose();tafeln(1);sichern();setTempo(vorher||10);if(S.ms.length&&opt.halt)setTempo(0)}
function formular(){const seg=(k,n)=>`<fieldset><legend>${n}</legend>${SIM.OPT[k].map((x,i)=>`<label><input type="radio" name="${k}" value="${i}"><span>${x}</span></label>`).join('')}</fieldset>`;
 $('neu').innerHTML=`<form method="dialog"><h2>Neue Schicht</h2>${seg('vk','Verkehr')}${seg('st','Störungen')}${seg('bn','Baustellen')}<label id="wob">Eingleisig im Abschnitt<select id="fb"><option value="">zufällig</option>${Object.entries(SIM.BAU).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label>Beginn<select id="fh">${[5,6,7,8,9,10,12,14,15,16,18,20].map(h=>`<option value="${h}">${h}:00 Uhr</option>`).join('')}</select></label><div class="kr"><button type="button" class="ja" id="los">Schicht beginnen</button><button value="ab">Abbrechen</button></div></form>`;
 $('neu').addEventListener('change',wo);$('los').onclick=()=>{const o={vk:feld('vk'),st:feld('st'),bn:feld('bn'),h:+$('fh').value,bau:$('fb').value};$('neu').close();start(o)};
 for(const k of['halt','ton','ohneS','soll']){const c=$('o_'+k);if(c){c.checked=!!opt[k];c.onchange=()=>{opt[k]=c.checked?1:0;schmutzig=1;stand={};tafeln(1);sichern()}}}
 $('bneu').onclick=()=>{const m=$('menue');if(m)m.open=false;dialog()};for(const b of document.querySelectorAll('[data-min]'))b.onclick=()=>zoom(+b.dataset.min);$('jetzt').onclick=()=>{zoff=0;schmutzig=1}}
function zoom(f){opt.min=Math.max(30,Math.min(180,Math.round(opt.min*f)));schmutzig=1;prognose()}
const sichern=()=>{if(S)try{localStorage.setItem(KEY,JSON.stringify({v:1,S,opt}))}catch{}};

/* ---------- Ablauf ---------- */
let lt=0,rest=0,nT=0,zT=0,sT=0;
function spur(){for(const t of S.tr)if(t.on&&!t.fin){const a=S.sp[t.id]=S.sp[t.id]||[];a.push([Math.round(S.now),+SIM.kmVon(t).toFixed(2)])}if(S.now%600<20)for(const k in S.sp)if(!byId(S,k))delete S.sp[k]}
const bereich=()=>{const v=S.now-opt.min*60*(TAB?.12:.16)+zoff;return{von:v,bis:v+opt.min*60}};
let zusatz={};function malZwl(){const b=bereich(),k=pr&&pr.kf.find(x=>x.key===wahl.kf);BILD.zwl($('zwl'),S,pr,{...b,li:BILD.P.zli,re:BILD.P.zre,wahl:wahl.t,auch:k&&k.by?[k.by]:[],kf:wahl.kf,ohneS:opt.ohneS,soll:opt.soll,...zusatz})}
function runde(n){const d=Math.min(.25,(n-lt)/1000||0);lt=n;if(tempo&&!$('neu').open){rest+=d*tempo;let q=0;while(rest>=1&&q++<60&&tempo){rest--;SIM.tick(S,1);if(Math.round(S.now)%20===0)spur();if(S.ms.length&&S.ms[0].t>=S.now-1)rufe()}if(rest>2)rest=0;schmutzig=1}
 if(n-nT>(tempo>15?90:200)&&(schmutzig||tempo)){nT=n;BILD.netz($('nz'),S,wahl);$('uhr').textContent=uhr(S.now,1);rufe();tafeln()}
 if(n-zT>450&&schmutzig||zusatz.neu){zT=n;zusatz.neu=0;schmutzig=0;malZwl()}
 if(n-prT>(tempo?2600:15000)&&!prLauf)prognose();if(n-sT>8000){sT=n;sichern()}requestAnimationFrame(runde)}
function groesse(){const h=$('netz'),w=h.clientWidth;if(!w)return;const P=BILD.P;P.w=TAB?Math.max(w,1650):Math.max(w,900);const s=$('nz');s.setAttribute('viewBox',`0 0 ${P.w} ${BILD.H()}`);s.style.width=P.w+'px';s.style.height=BILD.H()+'px';s.innerHTML=BILD.grund();P.zli=TAB?62:P.li;P.zre=TAB?16:P.re;schmutzig=1;nT=0;if(S){BILD.netz(s,S,wahl);malZwl()}}
function los(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}if(d&&d.opt)opt={...opt,...d.opt,min:d.opt.min||opt.min};formular();
 let ok=false;if(d&&d.v===1&&d.S&&d.S.tr)try{S=d.S;S.sp=S.sp||{};SIM.prognose(S,5);ok=true}catch{S=null}
 groesse();if(ok){prognose();rufe(1);tafeln(1);setTempo(0)}else{S=null;start({vk:1,st:1,bn:0,h:8});setTempo(0);dialog()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sichern()});addEventListener('pagehide',sichern);const gr=new ResizeObserver(groesse);gr.observe($('netz'));const gz=new ResizeObserver(()=>{schmutzig=1;zT=0});gz.observe($('zwl'));document.fonts&&document.fonts.ready.then(()=>schmutzig=1);requestAnimationFrame(runde)}
return{los,waehle,kfWahl,tu,melde,pause,setTempo,zoom,get S(){return S},get wahl(){return wahl},get pr(){return pr},opt,schieb:d=>{zoff=Math.max(-5400,Math.min(7200,zoff+d));schmutzig=1;zT=0},zusatz:o=>{zusatz={...o,neu:1}},wieder:()=>{schmutzig=1;zT=0},zeitAb,get vors(){return vors}}})();
