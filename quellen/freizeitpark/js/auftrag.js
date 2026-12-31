'use strict';
/* ───────── Szenarien: Geschichte, Aufgaben nacheinander, Fristen und Sonderregeln ─────────
   auf: [Titel, Text, Ziele, {bis: letzter Tag, p: Prämie}]. Gold und Silber richten sich nach dem Tag des Abschlusses.
   Alles Veränderliche liegt in S.auf und wird mitgespeichert. */
const TIERE_NOT=[['zebra',4,'Ein Zirkus gibt auf. Vier Zebras brauchen ein Zuhause.'],['erdmann',6,'Aus einer Privathaltung wurden sechs Erdmännchen geholt.'],['strauss',3,'Eine Farm schließt und gibt drei Strauße ab.'],['kamel',3,'Drei Trampeltiere sind einem Wanderzoo entlaufen.'],['loewe',3,'Der Zoll hat drei Löwen beschlagnahmt.'],['giraffe',3,'Ein Zoo wird umgebaut. Drei Giraffen suchen Platz.'],['nashorn',2,'Wilderer wurden gefasst. Zwei Nashörner müssen in Sicherheit.'],['elefant',3,'Drei Elefanten kommen aus einem aufgelösten Safaripark.']];
const AUFTRAG=[
{k:'sz_retten',n:'Sonnental in Not',t:'Ein alter Park steht vor der Pleite: kaputte Fahrgeschäfte, Müll und 25.000 € Schulden. Bring ihn wieder auf die Beine.',n_:80,seed:19,geld:9000,hill:3,see:.05,boden:0,gold:7,silber:12,
 brief:'Der Sonnentalpark war einmal der Stolz der Gegend. Jetzt klappern die Fahrgeschäfte, der Müll liegt auf den Wegen und das Personal ist gegangen. Die Bank gibt dir eine letzte Chance.',
 tipp:'Stelle zuerst zwei Techniker und mehrere Reinigungskräfte ein. Mülleimer am Weg helfen auch.',
 auf:[['Aufräumen und reparieren','Bring den Park in Ordnung, bevor die Bank zum ersten Mal nachsieht.',{heil:8,sauber:65},{bis:5,p:5000}],['Die Gäste kommen zurück','Zeig allen, dass es im Sonnental wieder schön ist.',{gaeste:170,wert:520},{p:7000}],['Schulden loswerden','Zahle der Bank den ganzen Kredit zurück. Das geht unter Finanzen, Bank.',{schuld:25000,gaeste:190},{}]],
 bau(){S.kredit=25000;S.wert=140;S.eintritt=14;grund(16,34,64,72);strasse(39,40,40,72);strasse(17,60,63,61);strasse(17,46,63,46);
  const alt=[['karussell',34,60,-1],['riesenrad',24,60,-1],['tassen',18,60,-1],['schiff',45,60,-1],['krake',52,60,-1],['autoscooter',44,61,1],['geister',26,46,-1],['express',50,46,-1],['pommes',37,61,1],['drink',36,61,1],['wc',34,61,1],['eis',42,46,1],['souvenir',43,60,-1]].map(q=>an(...q)).filter(Boolean);const h=strecke('kinder',0);if(h)alt.push(h);
  alt.forEach((b,i)=>{b.tag=-12;if(KAT[b.k].art==='laden')return;b.zust=16+hash(i,3)*34;if(i%3===0){b.st='kaputt';b.rep=0}});for(let c=0;c<S.P.length;c++)if(S.P[c]&&hash(c,9)<.45)S.M[c]=.4+hash(c,4)*.7}},
{k:'sz_fest',n:'Das Stadtjubiläum',t:'In acht Tagen feiert die Stadt ihren Geburtstag, und zwar bei dir. Bis dahin muss ein ganzer Park stehen.',n_:84,seed:44,geld:62000,hill:4,see:.07,boden:0,gold:5,silber:7,
 brief:'Die Stadt wird 800 Jahre alt. Der Festausschuss hat dir eine Wiese und einen guten Vorschuss gegeben. Am achten Tag kommen alle, ob der Park fertig ist oder nicht.',
 tipp:'Baue zügig, die Fristen sind fest. Werbung hilft am Schluss.',
 auf:[['Der Rohbau steht','Der Festausschuss möchte die ersten Fahrgeschäfte sehen.',{fahr:4,laeden:4},{bis:2,p:6000}],['Bühne frei','Für das Fest braucht es eine Showbühne, zwei Bahnen und genug zu essen.',{buehne:1,bahn:2,laeden:7},{bis:5,p:9000}],['Der große Festtag','Volles Haus und gute Stimmung, spätestens am achten Tag.',{gaeste:360,laune:58},{bis:8}]],
 ereig:[{tag:7,uhr:9,t:'Morgen ist der große Festtag. Die Zeitungen berichten schon jetzt.'},{tag:8,uhr:8.2,t:'Heute ist Stadtjubiläum! Die ganze Stadt ist unterwegs.',art:'gut'}],
 bau(){S.frei.buehne=1;S.frei.feuer=1},zulauf:()=>S.tag===7?1.2:S.tag===8?1.6:1},
{k:'sz_arche',n:'Arche im Savannental',t:'Ein Tierheim für die Großen: Immer wieder kommen gerettete Tiere an, und jedes braucht rechtzeitig ein Gehege.',n_:92,seed:29,geld:40000,hill:4,see:.06,boden:1,lk:'savanne',gold:8,silber:12,
 brief:'Dein Park wird zur Auffangstation. Alle ein bis zwei Tage steht ein Transporter vor dem Tor. Die Tiere ziehen von selbst in ein leeres Gehege, das groß genug ist und einen passenden Zaun hat. Für jedes Tier zahlt der Artenschutz 500 €.',
 tipp:'Halte immer ein leeres Gehege bereit. Raubtiere und große Tiere brauchen starke Zäune.',
 auf:[['Die erste Notaufnahme','Nimm die ersten beiden Gruppen auf. Ein Transporter wartet nur bis zum Ende des nächsten Tages.',{gruppen:2},{bis:5,p:5000}],['Ein gutes Zuhause','Mehr Tiere, und allen soll es gut gehen.',{gruppen:4,wohl:68,gaeste:80},{p:8000}],['Neues Leben','Wenn Jungtiere kommen, hast du alles richtig gemacht.',{gruppen:6,wohl:72,jung:4},{}]],
 bau(){for(const k of['haus','hausgross'])S.frei[k]=1;S.auf.nz=1.35},
 takt(){const a=S.auf,jetzt=S.tag+(S.uhr-8)/16;a.warte??=[];if(jetzt>=a.nz&&a.warte.length<2){const q=TIERE_NOT[a.ev%TIERE_NOT.length];a.ev++;a.warte.push({k:q[0],n:q[1],bis:S.tag+1});a.nz=jetzt+zf(1.1,1.5);meld(q[2]+' Der Transporter wartet bis Tag '+(S.tag+1)+'. Nötig: '+tierBedarf(q[0],q[1])+'.','')}
  for(const w of a.warte.slice()){const g=freiesGehege(w.k,w.n);if(!g)continue;a.warte.splice(a.warte.indexOf(w),1);const z=[];for(let i=0;i<w.n;i++){const t=tierDazu(w.k,g,{w:i%2,alter:zf(4.2,7)});t.wohl=45;z.push(t)}a.gruppen=(a.gruppen||0)+1;if(/^Gehege \d/.test(g.name))g.name=TIER[w.k].mz;zahle(-500*w.n,'tiere');gehV++;meld(w.n+' '+TIER[w.k].mz+' sind in „'+g.name+'“ eingezogen. Der Artenschutz zahlt '+euro(500*w.n)+'.','gut',[z[0].x,z[0].z])}},
 abend(){const a=S.auf;for(const w of(a.warte||[]).slice())if(S.tag>=w.bis){a.warte.splice(a.warte.indexOf(w),1);meld('Kein Platz für '+w.n+' '+TIER[w.k].mz+'. Ein anderer Zoo hat sie aufgenommen.','schlecht')}},
 info(){const w=S.auf.warte||[];return w.length?'Am Tor: '+w.map(q=>q.n+' '+TIER[q.k].mz+' (bis Tag '+q.bis+', '+tierBedarf(q.k,q.n)+')').join(', '):'Gerade wartet kein Transporter.'}},
{k:'sz_hitze',n:'Hitzesommer',t:'36 Grad und kein Tropfen Regen auf der Insel. Die Gäste wollen nur eins: Wasser, Schatten und Eis.',n_:84,seed:53,geld:46000,hill:3,insel:1,boden:2,lk:'insel',gold:5,silber:9,
 brief:'Seit Wochen brennt die Sonne auf die Insel. Alle sind doppelt so schnell durstig. Je mehr Wasserattraktionen in Betrieb sind, desto mehr Leute setzen über.',
 tipp:'Getränke, Eis und Toiletten an jede Ecke. Boote und Wasserbahnen ziehen Gäste an.',
 auf:[['Abkühlung','Die ersten Gäste stehen schon mit Badetuch am Tor.',{nass:3,vdrink:150},{bis:4,p:6000}],['Eis für alle','Der Eisstand darf nie leer sein.',{nass:4,veis:350},{p:8000}],['Die coolste Insel','Voll, nass und trotzdem gut gelaunt.',{nass:5,gaeste:200,laune:60},{}]],
 regel:{hitze:1},bau(){for(const k of['stossboote','wasserspiel','schwaene','wasser','eis','drink'])S.frei[k]=1},zulauf:()=>clamp(.75+.12*zielWert.nass(),.75,1.5)},
{k:'sz_rekord',n:'Höher, schneller, weiter',t:'Ein Fernsehsender sucht die verrücktesten Achterbahnen des Landes. Geld gibt es reichlich, Geduld eher nicht.',n_:104,seed:58,geld:110000,hill:24,see:.06,boden:0,lk:'berg',gold:8,silber:12,
 brief:'Das Team von „Rekordfieber“ dreht im Bergkessel. Mehrere Bahntypen sind schon freigegeben. Baue Bahnen, die Rekorde brechen, am besten selbst entworfen und direkt am Hang.',
 tipp:'Die Werte jeder Bahn stehen in ihrem Fenster. Ein Hang spart teure Stützen.',
 auf:[['Tempo!','Das Kamerateam möchte zuerst Geschwindigkeit sehen.',{kmh:80,hoch:25},{bis:3,p:25000}],['Kopfüber','Jetzt wird es wild. Die besten Werte deiner Bahnen zählen.',{inv:3,luft:2.5},{bis:7,p:15000}],['Das große Finale','Vier verschiedene Bahntypen, und eine davon richtig aufregend.',{typen:4,aufr:8,gaeste:150},{bis:15}]],
 bau(){for(const k of['stahl','holz','giga','hyper','haenger','steh','kinder'])S.frei[k]=1}},
{k:'sz_wald',n:'Der stille Wald',t:'Mitten im Naturschutzgebiet. Nichts darf höher als 16 Meter werden, das Gelände bleibt wie es ist, und die Bäume zählen.',n_:88,seed:67,geld:38000,hill:4,see:.1,boden:0,gold:10,silber:14,
 brief:'Das Forstamt erlaubt einen kleinen Park zwischen den Bäumen, unter Auflagen: höchstens 16 Meter hoch, kein Umgraben, und der Wald muss dicht bleiben. Wer Bäume fällt, darf an anderer Stelle neue pflanzen.',
 tipp:'Sanfte Fahrgeschäfte, kleine Bahnen und Tiere passen gut hierher. Bäume gibt es unter Grün.',
 auf:[['Leise Töne','Ein sanfter Anfang, der den Wald nicht stört.',{sanft:4,baeume:0},{p:5000}],['Tiere im Wald','Gehege passen gut zwischen die Bäume.',{arten:3,wohl:65,baeume:0},{p:8000}],['Einklang','Ein beliebter Park, den man von außen kaum sieht.',{gaeste:160,wert:640,bahn:2,baeume:0},{}]],
 regel:{hoch:16,form:1},bau(){for(let i=0,r=rng(5);i<900;i++){const x=1+r()*(N-3),z=1+r()*(N*.86),m=Math.abs(x-N/2);if(S.W[ci(x|0,z|0)]>-90||S.P[ci(x|0,z|0)]||m<9&&z>N*.45||fbm2(x*.1,z*.1,S.seed+40,3)<.42)continue;dekoRein(['eiche','birke','tanne'][r()*3|0],x*Z,z*Z,r()*TAU,.8+r()*.5)}dekoV++;S.auf.bm=Math.round(zielWert.baeume()*.95)}},
{k:'sz_frei',n:'Eintritt frei',t:'Die Stifterin will, dass jeder hineinkommt. Kein Eintritt und kein Kredit: Du lebst nur von Fahrten, Läden und Spenden.',n_:80,seed:83,geld:32000,hill:3.5,see:.08,boden:0,gold:8,silber:13,
 brief:'Frau Lindqvist hat dir ihr Land überlassen, mit einer Bedingung: Am Tor wird niemand zur Kasse gebeten. Banken mag sie auch nicht. Es kommen dafür mehr Gäste als sonst.',
 tipp:'Schau bei jedem Fahrgeschäft auf den Fahrpreis und biete viele kleine Läden an.',
 auf:[['Auf eigenen Beinen','Mach an einem Tag Gewinn, auch nach Löhnen und Unterhalt.',{gewinn:900},{p:4000}],['Gut besucht','Viele Gäste, gute Geschäfte.',{gaeste:150,gewinn:1600},{p:6000}],['Ein Polster für später','Die Stiftung möchte sehen, dass der Park auf Dauer besteht.',{geld:20000,wert:500},{}]],
 regel:{eintritt:1,kredit:1},bau(){S.eintritt=0}},
{k:'sz_rivale',n:'Duell mit dem Funkelpark',t:'Gegenüber hat ein Konkurrent eröffnet und wird jeden Tag größer. Hol dir mehr Gäste als er, Tag für Tag.',n_:84,seed:91,geld:34000,hill:4,see:.07,boden:0,gold:8,silber:12,
 brief:'Direktor Funkel lässt keine Gelegenheit aus. Am Ende jedes Tages zählt die Zeitung, welcher Park die meisten Gäste gleichzeitig hatte. Er baut aus, wirbt und lockt mit Rabatten.',
 tipp:'Spare Werbung für Tage auf, an denen es knapp wird.',
 auf:[['Der erste Sieg','Schlage den Funkelpark an einem einzigen Tag.',{sieg:1},{bis:5,p:6000}],['Eine Serie','Gewinne drei Tage hintereinander.',{serie:3},{p:9000}],['Nummer eins','Sechs Siege insgesamt und eine Wertung, die für sich spricht.',{sieg:6,wert:650},{}]],
 ereig:[{tag:3,uhr:9,t:'Der Funkelpark eröffnet eine neue Achterbahn.'},{tag:5,uhr:8.5,t:'Rabatttag im Funkelpark: Heute kommen weniger Gäste zu dir.',art:'schlecht'},{tag:7,uhr:10,t:'Beim Funkelpark streikt die Technik. Heute ist eine gute Gelegenheit!',art:'gut'},{tag:9,uhr:9,t:'Direktor Funkel wirbt jetzt im Fernsehen.'}],
 zulauf:()=>S.tag===5?.82:1,rivale:t=>Math.round((70+t*11+(t>=3?14:0)+(t>=9?18:0))*(t===7?.7:1)+hash(t,6)*16),
 abend(){const a=S.auf,r=szVon(S.karte).rivale(S.tag),m=S.maxG||0;if(m>r){a.sieg=(a.sieg||0)+1;a.serie=(a.serie||0)+1;meld('Die Zeitung meldet: '+zahl(m)+' zu '+zahl(r)+'. Der Tag geht an dich!','gut')}else{a.serie=0;meld('Die Zeitung meldet: '+zahl(m)+' zu '+zahl(r)+'. Heute lag der Funkelpark vorn.','schlecht')}},
 info(){return'Funkelpark heute: '+zahl(szVon(S.karte).rivale(S.tag))+' Gäste. Dein Höchstwert: '+zahl(S.maxG||0)+'.'}}
];
const szVon=k=>AUFTRAG.find(a=>a.k===k),karteVon=k=>KARTEN.find(q=>q.k===k)||szVon(k);
const regel=k=>S.auf&&!S.auf.aus?szVon(S.karte)?.regel?.[k]:0;

/* ── Startzustand bauen ── */
function grund(x0,z0,x1,z1){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){S.W[ci(x,z)]=-99;const r=Math.min(x-x0,x1-x,z-z0)/5;S.H[vi(x,z)]*=1-clamp(r)}for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(S.H[vi(x,z)]<-.5)S.H[vi(x,z)]=0;landV++}
function strasse(x0,z0,x1,z1){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(!S.O[ci(x,z)]){S.P[ci(x,z)]=2;raeumen(x,z)}wegV++;dekoV++}
function anschliessen(b){anschluesse();const K=KAT[b.k],g=S.geld,c=tuer(b,0).c;S.geld=1e6;if(K.art==='laden'){const L=anbinden(c);if(L?.length)legeWeg(L,2)}else{const a=tuer(b,1).c,E=anbinden(c,new Set([ci(...a)]));if(E?.length)legeWeg(E,QW);const A=anbinden(a,new Set((E||[]).map(q=>ci(...q))));if(A?.length)legeWeg(A,2)}S.geld=g;S.heute.bau=0;anschluesse();return b.ok}
function an(k,x,zp,s){const K=KAT[k],f=K.art==='fahr'?1:0,z=s<0?zp-K.d-f:zp+1+f,r=s<0?0:2,fr=S.frei[k];S.frei[k]=1;const e=darf(k,x,z,r);if(e&&!/Geld/.test(e))return null;const b=baue(k,x,z,r,{gratis:1});if(!fr)S.frei[k]=1;return anschliessen(b)?b:(abriss(b),null)}
function strecke(k,i){for(let t=0;t<240;t++){const x=12+(t*7)%(N-26),z=N-14-((t*3)%Math.round(N*.55)),r=t&3;if(darf(k,x,z,r).replace(/.*Geld.*/,''))continue;const b=baue(k,x,z,r,{gratis:1});b.teile=ausText(ENTWURF[k][i][1]);b.name=ENTWURF[k][i][0];if(!schliessen(b).ok||stoesst(b,spur(b))){abriss(b);continue}b.zu=1;if(bahnFertig(b)||!anschliessen(b)){abriss(b);continue}return b}return null}

/* ── Tiere aufnehmen ── */
const NOT_FL=(k,n)=>Math.max(9,Math.ceil(TIER[k].fl*n*.8)),ZAUN_N=['','jeder Zaun','Drahtzaun oder stärker','starker Zaun'];
const tierBedarf=(k,n)=>NOT_FL(k,n)+' Felder, '+(ZAUN_N[TIER[k].zaun]||'starker Zaun');
function freiesGehege(k,n){return S.gehege.filter(g=>{const A=S.tiere.filter(t=>t.g===g.id);return gehZellen(g).length>=NOT_FL(k,n)+A.reduce((s,t)=>s+TIER[t.k].fl*.8,0)&&ZAUN[g.zaun].st>=TIER[k].zaun&&A.every(t=>t.k===k)}).sort((a,b)=>gehZellen(a).length-gehZellen(b).length)[0]}

/* ── Messwerte ── */
const offeneBahnen=()=>S.bau.filter(b=>KAT[b.k].art==='bahn'&&b.zu&&b.offen&&b.pf?.m),laeuftGut=b=>b.ok&&b.offen&&b.st!=='bau'&&b.st!=='kaputt',zaehlBau=f=>S.bau.filter(b=>laeuftGut(b)&&f(KAT[b.k],b)).length,verkauft=k=>S.bau.reduce((s,b)=>s+(b.k===k?b.ga:0),0),beste=f=>Math.max(0,...offeneBahnen().map(f));
const zielWert={heil:()=>zaehlBau((K,b)=>(K.art==='fahr'||K.art==='bahn')&&b.zust>=70),sauber:()=>Math.round(park.sauber*100),laune:()=>S.gaeste.length?Math.round(park.laune*100):0,schuld:()=>(S.auf?.kr0||0)-S.kredit,geld:()=>Math.round(S.geld),fahr:()=>zaehlBau(K=>K.art==='fahr'||K.art==='bahn'),laeden:()=>zaehlBau(K=>K.art==='laden'),buehne:()=>zaehlBau(K=>K.k==='buehne'),nass:()=>zaehlBau(K=>K.kat==='nass'),sanft:()=>zaehlBau(K=>K.kat==='sanft'),
 vdrink:()=>verkauft('drink'),veis:()=>verkauft('eis'),kmh:()=>Math.round(beste(b=>b.pf.m.vmax*3.6)),hoch:()=>Math.round(beste(b=>b.pf.m.hmax)),inv:()=>beste(b=>b.pf.m.inv),luft:()=>Math.round(beste(b=>b.pf.m.luft)*10)/10,typen:()=>new Set(offeneBahnen().map(b=>b.k)).size,baeume:()=>S.deko.reduce((s,d)=>s+(KAT[d.k].baum&&KAT[d.k].kat!=='deko'?1:0),0),jung:()=>(S.geboren||0),gruppen:()=>S.auf?.gruppen||0,sieg:()=>S.auf?.sieg||0,serie:()=>S.auf?.serie||0};
const ZIELN={heil:'Fahrgeschäfte in gutem Zustand',sauber:'Sauberkeit in %',laune:'Laune der Gäste in %',schuld:'Zurückgezahlt in €',geld:'Kontostand in €',fahr:'Fahrgeschäfte und Bahnen',laeden:'Läden und Toiletten',buehne:'Showbühne',nass:'Wasserattraktionen',sanft:'Sanfte Fahrgeschäfte',vdrink:'Verkaufte Getränke',veis:'Verkauftes Eis',kmh:'Schnellste Bahn in km/h',hoch:'Höchste Bahn in m',inv:'Überschläge in einer Bahn',luft:'Schwebezeit in einer Bahn in s',typen:'Verschiedene Bahntypen',baeume:'Bäume im Park',jung:'Jungtiere geboren',gruppen:'Aufgenommene Tiergruppen',sieg:'Siege gegen den Funkelpark',serie:'Siege in Folge'};
const sonderStand=z=>Object.keys(ZIELN).filter(k=>k in z).map(k=>[ZIELN[k],zielWert[k](),k==='baeume'?S.auf?.bm||0:z[k]]);

/* ── Ablauf ── */
function auftragNeu(k){const a=szVon(k);neu(a);S.auf={i:0,ev:0,er:0,fert:[]};a.bau?.();S.geld=a.geld;S.auf.kr0=S.kredit;if(regel('eintritt'))S.eintritt=0;frisch();dekoIndex();feld(S.tor.x,S.tor.z);parkWerte();S.heute=kasse();return a}
const auftragJetzt=()=>{const a=S.auf&&szVon(S.karte);return a&&!S.auf.aus&&S.auf.i<a.auf.length?a.auf[S.auf.i]:null};
const auftragMedaille=t=>{const a=szVon(S.karte);return t<=a.gold?3:t<=a.silber?2:1};
const frist=q=>q?.[3].bis?(q[3].bis-S.tag<=0?'heute ist der letzte Tag':q[3].bis-S.tag===1?'noch bis morgen Abend':'noch '+(q[3].bis-S.tag+1)+' Tage'):'';
function auftragSchritt(){const a=szVon(S.karte),s=S.auf;if(!a||s.aus)return;
  for(;(a.ereig||[])[s.er]&&(S.tag>a.ereig[s.er].tag||S.tag===a.ereig[s.er].tag&&S.uhr>=a.ereig[s.er].uhr);s.er++)if(S.tag===a.ereig[s.er].tag)meld(a.ereig[s.er].t,a.ereig[s.er].art||'');
  const q=auftragJetzt();if(!q)return;a.takt?.();if(!zielStand(q[2]).every(z=>z[1]>=z[2]))return;
  s.fert.push(S.tag);s.i++;if(q[3].p)zahle(-q[3].p,'sonst');if(s.i<a.auf.length){meld('„'+q[0]+'“ geschafft!'+(q[3].p?' Du bekommst '+euro(q[3].p)+'.':''),'gut');if(typeof auftragsblatt==='function')auftragsblatt('weiter')}else{S.medaille=auftragMedaille(S.tag);medalMerken();meld('Szenario „'+a.n+'“ geschafft, '+['Bronze','Silber','Gold'][S.medaille-1]+'!','gut');if(typeof auftragsblatt==='function')auftragsblatt('ende')}}
function auftragAbend(){const a=szVon(S.karte),s=S.auf;if(!a||s.aus)return;const offen=s.i<a.auf.length;if(offen){a.abend?.();auftragSchritt()}const q=auftragJetzt();if(q&&q[3].bis&&S.tag>=q[3].bis){s.aus=1;s.verl=1;meld('Die Frist für „'+q[0]+'“ ist abgelaufen.','schlecht');if(typeof auftragsblatt==='function')auftragsblatt('verloren')}}
const auftragZulauf=()=>S.auf&&!S.auf.aus&&szVon(S.karte)?.zulauf?szVon(S.karte).zulauf():1;
