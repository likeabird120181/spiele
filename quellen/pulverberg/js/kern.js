'use strict';
/* ───────── Grundlagen: Zufall, Rauschen, Kataloge, Karten, Ziele ───────── */
let N=64;
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const hash=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,982451653);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noise=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j,s),hash(i+1,j,s),u),lerp(hash(i,j+1,s),hash(i+1,j+1,s),u),v)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €',num=n=>Math.round(n).toLocaleString('de-DE');
const kost=c=>G&&G.sb?'kostenlos':eur(c);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uhr=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')},${String(Math.floor(s*100%100)).padStart(2,'0')}`;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const E=()=>N-13,EX=()=>G.dorf?G.dorf[0]:N-13,EY=()=>G.dorf?G.dorf[1]:N-13; // Mitte des Ortsplatzes

/* ───────── Lifte ─────────
   v Tempo, gap Abstand der Fahrzeuge, seat Plätze, hp Stützenhöhe, need Ziel zum Freischalten
   surf: Gäste bleiben am Boden, cab: geschlossene Kabine, sturm: Tempo bei Schneesturm */
const LT={
 carpet:{n:'Zauberteppich',d:'Förderband für Anfänger',base:2200,per:210,v:.8,gap:.9,seat:1,hp:0,run:70,need:0,col:3,surf:1,min:4,max:16},
 drag:{n:'Schlepplift',d:'Günstig und einfach',base:3500,per:130,v:1.25,gap:2.2,seat:2,hp:2.3,run:130,need:0,col:0,surf:1,max:32},
 c2:{n:'2er-Sessellift',d:'Solider Allrounder',base:9000,per:260,v:1.45,gap:2.3,seat:2,hp:4,run:260,need:0,col:1},
 c4:{n:'4er-Sessellift',d:'Schneller, mehr Plätze',base:19000,per:420,v:2,gap:2.6,seat:4,hp:4.4,run:480,need:3,col:2},
 c6:{n:'6er-Sessellift',d:'Kuppelbar, Haube ab Werk',base:36000,per:640,v:2.7,gap:3.2,seat:6,hp:4.8,run:800,need:5,col:4,big:1,hood:1},
 c8:{n:'8er-Sessellift',d:'Haube und Sitzheizung ab Werk',base:52000,per:820,v:2.9,gap:3.5,seat:8,hp:5,run:1050,need:8,col:5,big:1,hood:1,heat:1},
 gon:{n:'Gondelbahn',d:'Für lange Strecken',base:55000,per:900,v:3.1,gap:4,seat:8,hp:5.4,run:1200,need:7,col:0,big:1,cab:1,sturm:1},
 pend:{n:'Pendelbahn',d:'Zwei große Kabinen, kaum Stützen',base:68000,per:620,v:4.6,gap:0,seat:60,hp:8,run:1150,need:6,col:4,big:1,cab:1,sturm:.7,tall:1.45,span:26,min:14},
 s3:{n:'3S-Bahn',d:'Drei Seile, fährt auch bei Sturm',base:120000,per:1500,v:3.9,gap:5.6,seat:28,hp:7.5,run:2300,need:9,col:1,big:1,cab:1,sturm:1,tall:1.3,span:15,min:14}};
const LCOL=[[206,52,46],[36,104,190],[30,140,90],[240,176,30],[236,122,28],[60,64,76],[238,240,244],[150,60,160]],LCN=['Rot','Blau','Grün','Gelb','Orange','Anthrazit','Weiß','Violett'];
const TEMPO=['Gemütlich','Normal','Schnell'],TAKT=['Locker','Normal','Dicht'];
const sitz=t=>/^c\d$/.test(t);

/* ───────── Gebäude ─────────
   w,d Grundfläche in Feldern (1 Feld = 20 m). use: wofür Gäste kommen, sat: Hunger danach, app: Anziehung */
const BT={
 kasse:{n:'Kassenhaus',w:2,d:2,fix:1,run:60},
 kiosk:{n:'Imbiss',d_:'Schneller Snack',w:1,d:1,cost:2400,run:60,use:'food',price:7,max:20,cap:6,t:8,sat:24,app:0,g:'gastro'},
 schirm:{n:'Schirmbar',d_:'Kurzer Stopp, gute Laune',w:1,d:1,cost:3800,run:80,use:'food',price:9,max:25,cap:12,t:9,sat:34,app:2,hap:3,g:'gastro'},
 alm:{n:'Almhütte',d_:'Klein, urig, auch am steilen Hang',w:1,d:1,cost:5200,run:95,use:'food',rest:1,price:12,max:32,cap:12,t:20,sat:8,app:3,hap:3,tol:5,g:'gastro'},
 huette:{n:'Skihütte',d_:'Essen, wärmen, Pause',w:2,d:2,cost:8500,run:170,use:'food',rest:1,price:16,max:40,cap:26,t:26,sat:0,app:2,g:'gastro'},
 pizza:{n:'Pizzeria',d_:'Beliebt bei Familien',w:2,d:2,cost:11500,run:220,use:'food',rest:1,price:18,max:45,cap:34,t:22,sat:0,app:3,hap:2,g:'gastro'},
 sbr:{n:'Bergrestaurant',d_:'Selbstbedienung für viele Gäste',w:3,d:2,cost:24000,run:430,use:'food',rest:1,price:15,max:40,cap:80,t:18,sat:0,app:2,g:'gastro'},
 stube:{n:'Gourmetstube',d_:'Teuer und fein, für Genießer',w:2,d:2,cost:19000,run:330,use:'food',rest:1,price:42,max:95,cap:22,t:34,sat:0,app:4,hap:8,g:'gastro'},
 apres:{n:'Après-Ski-Bar',d_:'Letzte Einkehr vor der Heimfahrt',w:2,d:2,cost:14000,run:260,use:'apres',price:22,max:60,cap:60,t:36,hap:9,g:'gastro'},
 wc:{n:'Toiletten',d_:'Muss sein',w:1,d:1,cost:1200,run:30,use:'wc',price:0,max:5,cap:8,t:4,g:'serv'},
 verleih:{n:'Skiverleih',d_:'Nahe der Kasse bauen',w:2,d:2,cost:5500,run:120,use:'rent',price:24,max:60,cap:14,t:7,g:'serv'},
 rodel:{n:'Rodelverleih',d_:'Schlitten für Rodler',w:2,d:2,cost:4200,run:90,use:'sled',price:12,max:35,cap:12,t:5,g:'serv'},
 schule:{n:'Skischule',d_:'Macht Anfänger besser',w:2,d:2,cost:5000,run:140,use:'school',price:35,max:90,cap:14,t:30,g:'serv'},
 eis:{n:'Eislaufplatz',d_:'Abwechslung zwischen den Abfahrten',w:3,d:2,cost:7500,run:140,use:'eis',price:8,max:25,cap:24,t:18,hap:6,flat:1,g:'serv'},
 hotel:{n:'Berghotel',d_:'30 Betten, Übernachtung',w:3,d:2,cost:26000,run:420,beds:30,price:75,max:180,g:'serv'},
 park:{n:'Parkplatz',d_:'Platz für 45 Gäste',w:3,d:2,cost:3200,run:40,cars:45,flat:1,g:'serv'},
 haus:{n:'Parkhaus',d_:'Vier Decks, Platz für 220 Gäste',w:4,d:3,cost:29000,run:260,cars:220,tol:3,g:'serv'},
 wacht:{n:'Bergwacht',d_:'Rettet Verletzte und bringt sie ins Tal',w:2,d:2,cost:4500,run:190,veh:'moto',g:'rett'},
 retter:{n:'Pistenretter-Hütte',d_:'Erste Hilfe für entlegene Gebiete',w:1,d:1,cost:1700,run:75,veh:'moto',tol:5,g:'rett'},
 heli:{n:'Heli-Landeplatz',d_:'Rettungshubschrauber für schwere Unfälle',w:3,d:3,cost:26000,run:520,veh:'heli',tol:3,g:'rett'},
 mast:{n:'Sprengmast',d_:'Löst Lawinen morgens gezielt aus, 280 m Umkreis',w:1,d:1,cost:6800,run:90,tol:6,g:'rett'},
 garage:{n:'Raupengarage',d_:'Vier Stellplätze, ein Allrounder ist dabei',w:2,d:2,cost:6500,run:80,g:'tech'},
 werk:{n:'Werkstatt',d_:'Repariert und schont Lifte',w:2,d:2,cost:5000,run:180,veh:'fix',g:'tech'},
 kanone:{n:'Schneekanone',d_:'Beschneit Pisten bis 7 Felder',w:1,d:1,cost:1800,run:55,tol:5,g:'tech'},
 teich:{n:'Speicherteich',d_:'7.000 m³ Wasser für Kanonen und Lanzen',w:3,d:3,cost:9000,run:60,tol:3,g:'tech'},
 baum:{n:'Tanne',w:1,d:1,cost:40,deco:1,g:'deko'},
 mann:{n:'Schneemann',w:1,d:1,cost:150,deco:3,g:'deko'},
 bank:{n:'Bank',w:1,d:1,cost:120,deco:2,g:'deko'},
 licht:{n:'Laterne',w:1,d:1,cost:220,deco:2,g:'deko'},
 fahne:{n:'Fahne',w:1,d:1,cost:140,deco:2,g:'deko'},
 aus:{n:'Aussichtsplattform',d_:'Am Gipfel besonders schön',w:2,d:1,cost:4200,run:20,deco:6,tol:7,g:'deko'},
 feuer:{n:'Feuerschale',w:1,d:1,cost:260,deco:3,g:'deko'},
 iglu:{n:'Iglu',w:1,d:1,cost:380,deco:4,g:'deko'}};
const GQ=['Einfach','Gut','Edel'];           // Küche der Gastronomie
const isFood=T=>T.use==='food'||T.use==='apres';

/* ───────── Pisten ───────── */
const DIF=[{n:'Blau',c:'#2f7be0',r:[40,110,225]},{n:'Rot',c:'#dd3a32',r:[220,48,42]},{n:'Schwarz',c:'#25262c',r:[34,34,42]}];
const KIND={
 sled:{n:'Rodelbahn',c:'#e08a1e',r:[224,138,30],w:1.7,per:38,d:'Schmal, mit Holzbande und Kurven',hint:'Klicke auf den Start an einer Bergstation. Flach und kurvig ist ideal.'},
 race:{n:'Rennstrecke',c:'#c0207a',r:[192,32,122],w:3,per:52,d:'Tore, Zeitnahme und Bestenliste',hint:'Klicke auf den Start. Tore, Starthaus und Zielbogen kommen von selbst.'},
 fun:{n:'Funpark',c:'#7b3fd0',r:[123,63,208],w:4,per:64,d:'Schanzen, Rails und Boxen',hint:'Klicke auf den Start. Ein kurzer, mäßig steiler Hang ab 160 m ist ideal.'}};
const FLV=['Einsteiger','Fortgeschritten','Profi'];
const WIDE=[[2,'Schmal'],[3,'Normal'],[4,'Breit'],[5.5,'Autobahn']];
const CARE=['Normal','Vorrang','Buckelpiste'];
/* Ausstattung, beim Bau oder später. c: Kosten aus Strecke und Breite, run: Kosten je Tag und Feld */
const XT={
 flat:{n:'Glätten',d:'Planiert Buckel und Querhang. Weniger Stürze, Piste bleibt länger gut.',c:(T,b)=>T.len*17*b},
 net:{n:'Fangnetze',st:['Aus','Kurven','Ganze Strecke'],d:'Fangen Gestürzte auf: weniger Verletzte.',c:(T,b,v)=>T.len*(v===2?62:26),not:'sled'},
 rock:{n:'Steinschlagnetze',d:'Hohe Netze am Hangfuß halten Felsbrocken auf.',c:T=>600+T.hz.rk.length*170,hz:'rk'},
 av:{n:'Lawinenverbauung',d:'Stahlrechen im Anrissgebiet halten den Schnee fest.',c:T=>1500+T.hz.av.length*330,hz:'av'},
 gun:{n:'Beschneiungsanlage',d:'Schneilanzen entlang der ganzen Strecke.',c:T=>T.len*120,run:3},
 lit:{n:'Flutlicht',d:'Betrieb bis 21:30 Uhr.',c:T=>T.len*75,run:2.2}};
const WX={sun:{n:'Sonnig',f:1.15,s:-4},cloud:{n:'Bewölkt',f:1,s:-1},snow:{n:'Schneefall',f:.9,s:14},storm:{n:'Schneesturm',f:.45,s:24},thaw:{n:'Tauwetter',f:.75,s:-13}};
const LAW=['','gering','mäßig','erheblich','groß','sehr groß'];

/* ───────── Karten ─────────
   p: Gipfel [x,y,Höhe,Radius,Exponent], rug Zerklüftung, tl Baumgrenze, mx größte Steigung je Feld, ero Erosion */
const gm=(f,n,c,w,l,s)=>({v:2,f,n,c,w,l,s});
const MAPS=[
 {id:4,n:'Murmelalm',g:'klein',d:'Kleiner Familienberg rund ums Dorf, ideal für eine schnelle Runde.',m:60000,gen:gm('kessel',80,0,1,1,3)},
 {id:8,n:'Tannried',g:'klein',d:'Sanfte Kuppen im dichten Wald, mit Waldsee.',m:70000,gen:gm('kette',100,0,2,1,5)},
 {id:0,n:'Sonnental',g:'mittel',d:'Zum Einstieg: ein breiter Berg, unten sanft und oben sportlich.',m:80000,gen:gm('gipfel',120,0,1,1,11)},
 {id:5,n:'Gletscherkessel',g:'mittel',d:'Das Dorf liegt mitten im Kessel, Abfahrten aus allen Richtungen.',m:85000,gen:gm('kessel',136,1,0,1,37)},
 {id:1,n:'Zwillingshörner',g:'mittel',d:'Zwei Gipfel auf einem Grat, dahinter ein stilles zweites Tal.',m:80000,gen:gm('zwei',152,1,1,1,29)},
 {id:2,n:'Grauhorn',g:'groß',d:'Hoch, schroff und knapp bei Kasse.',m:60000,gen:gm('gipfel',160,2,1,1,47)},
 {id:3,n:'Hochalpen',g:'groß',d:'Eine lange Bergkette mit vielen Gipfeln und Bergseen.',m:90000,gen:gm('kette',196,1,1,2,63)},
 {id:6,n:'Nordfjord',g:'groß',d:'Steile Berge direkt am Meer, Abfahrten mit Fjordblick.',m:95000,gen:gm('fjord',200,1,1,1,77)},
 {id:7,n:'Königsmassiv',g:'riesig',d:'Die größte Karte: zwei Täler, viele Gipfel und Platz für einen 3S-Traum.',m:120000,gen:gm('zwei',248,1,1,2,105)},
 {id:10,n:'Zufallsberg',zuf:1,g:'nach Wahl',d:'Dein eigener Berg aus dem Kartengenerator.',m:85000}];
const mapOf=k=>MAPS.find(m=>m.id===k)||MAPS[2];

const GOALS=[
 {n:'Baue deinen ersten Lift',h:'Talstation unten nahe der Kasse, Bergstation oben am Hang.',r:3000,f:()=>G.lifts.length>0},
 {n:'Baue eine Piste von der Bergstation zurück zum Lift',h:'Setze Punkte vom Berg ins Tal. Quer zum Hang wird sie flacher und damit blau.',r:4000,f:()=>G.pistes.some(p=>rt.p[p.id].ok)},
 {n:'30 Gäste gleichzeitig, dazu Essen und Toiletten',h:'Hungrige Gäste gehen früher nach Hause.',r:6000,u:'4er-Sessellift',f:()=>guests.length>=30&&has('food')&&has('wc')},
 {n:'Eine blaue, eine rote und eine schwarze Piste',h:'Jedes Können braucht seine Abfahrt. Die Falllinie ist am steilsten. Zu schwer ausgeschilderte Pisten zählen nicht.',r:9000,f:()=>[0,1,2].every(d=>G.pistes.some(p=>!p.kind&&rt.p[p.id].dif===d&&rt.p[p.id].rec>=d&&rt.p[p.id].ok))},
 {n:'3.000 € Gewinn an einem Tag',h:'Prüfe Ticketpreis, Verleih und Hüttenpreise.',r:12000,u:'6er-Sessellift',f:()=>G.hist.some(h=>h.p>=3000)},
 {n:'120 Gäste gleichzeitig',h:'Mehr Parkplätze, ein Parkhaus oder ein Hotel schaffen Platz.',r:15000,u:'Pendelbahn',f:()=>guests.length>=120},
 {n:'Bewertung von mindestens 700',h:'Gute Pisten, kurze Schlangen, Bergwacht und Deko helfen.',r:20000,u:'Gondelbahn',f:()=>G.rating>=700},
 {n:'250 Gäste gleichzeitig',h:'Verteile die Leute auf mehrere Lifte.',r:30000,u:'8er-Sessellift',f:()=>guests.length>=250},
 {n:'Schuldenfrei mit Bewertung 800',h:'Den Kredit zahlst du im Fenster Finanzen zurück.',r:50000,u:'3S-Bahn',f:()=>G.loan<=0&&G.rating>=800},
 {n:'Eine Rodelbahn mit Anschluss an einen Lift',h:'Rodler wollen es flach und kurvig. Ein Rodelverleih bringt zusätzlich Geld.',r:12000,f:()=>G.pistes.some(p=>p.kind==='sled'&&rt.p[p.id].ok)},
 {n:'40 Gäste beim Nachtskifahren',h:'Rüste Pisten im Pistenfenster mit Flutlicht nach. Lifte an beleuchteten Pisten fahren bis 21:30 Uhr.',r:25000,f:()=>G.min>1110&&guests.length>=40},
 {n:'Vier verschiedene Hütten oder Bars',h:'Imbiss, Alm, Pizzeria, Gourmetstube: Abwechslung lockt Gäste an.',r:15000,f:()=>new Set(G.bld.filter(b=>isFood(BT[b.t])).map(b=>b.t)).size>=4},
 {n:'Eine Zeit unter 40 Sekunden auf der Rennstrecke',h:'Eine kurze, steile und frisch präparierte Strecke ist schnell. Mindestens 300 m lang.',r:15000,f:()=>G.pistes.some(p=>p.kind==='race'&&rt.p[p.id].len>=15&&p.best?.[0]?.s<40)},
 {n:'100 Fahrten im Funpark',h:'Der Park braucht einen Lift oben und unten und Gäste, die springen wollen.',r:15000,f:()=>G.pistes.some(p=>p.kind==='fun'&&(p.runs||0)>=100)},
 {n:'Sicher am Berg',h:'Alle gefährdeten Pisten mit Lawinen- und Steinschlagschutz, dazu Pistenretter-Hütte und Heli-Landeplatz.',r:35000,f:()=>G.pistes.length>=3&&G.pistes.every(p=>{const z=rt.p[p.id].hz;return(!z.av.length||p.av)&&(!z.rk.length||p.rock)})&&G.bld.some(b=>b.t==='retter')&&G.bld.some(b=>b.t==='heli')},
 {n:'500 Gäste gleichzeitig',h:'Jetzt zählt jede Bahn. Dichter Takt, Mittelstationen und breite Pisten helfen.',r:80000,f:()=>guests.length>=500}];
