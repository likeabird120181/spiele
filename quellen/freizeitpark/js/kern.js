'use strict';
/* ───────── Kern: Hilfen, Katalog, Spielstand, Gelände ─────────
   Weltmaß in Metern, y nach oben. Ein Feld ist Z × Z Meter groß. */
const $=s=>document.querySelector(s),TAU=Math.PI*2,Z=4;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vnoise=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j,s),hash(i+1,j,s),u),lerp(hash(i,j+1,s),hash(i+1,j+1,s),u),v)};
const fbm2=(x,y,s,o=4)=>{let v=0,a=.5,t=0;for(let i=0;i<o;i++){v+=vnoise(x,y,s+i)*a;t+=a;a*=.5;x*=2;y*=2}return v/t};
const wahl=a=>a[Math.random()*a.length|0],zf=(a,b)=>a+Math.random()*(b-a);
const euro=v=>(v<0?'−':'')+Math.abs(Math.round(v)).toLocaleString('de-DE')+' €',euro2=v=>v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €',zahl=(v,n=0)=>v.toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const NB=[[1,0],[0,1],[-1,0],[0,-1]];

/* ── Böden und Wege ── */
const BODEN=[['gras','Wiese',4],['savanne','Savanne',5],['sand','Sand',5],['schnee','Schnee und Eis',9],['wald','Waldboden',6],['fels','Fels und Kies',7]];
const WEGE=[null,{n:'Asphalt',p:8},{n:'Pflaster',p:12},{n:'Holzbohlen',p:12},{n:'Sandweg',p:6},{n:'Bunte Platten',p:15},{n:'Warteschlange',p:10}],QW=6;
const ZAUN=[{n:'Holzzaun',p:12,st:1,sicht:.9,t:'Günstig, hält ruhige Pflanzenfresser.'},{n:'Drahtzaun',p:22,st:2,sicht:.75,t:'Hoch und stabil, Sicht durch Maschen.'},{n:'Glaswand',p:46,st:3,sicht:1.1,t:'Beste Sicht, hält jedes Tier.'},{n:'Felsmauer',p:34,st:3,sicht:.7,t:'Natürlich und ausbruchsicher, etwas weniger Sicht.'},{n:'Elektrozaun',p:30,st:3,sicht:.85,t:'Hält jedes Tier. Nutzt sich schneller ab.'}];

/* ── Fahrgeschäfte ── w × d Felder, kap Plätze, dau Sekunden, a Aufregung, i Intensität, u Übelkeit ── */
const F=(n,kat,w,d,p,kap,dau,a,i,u,un,f,t,x)=>({n,kat,w,d,p,kap,dau,a,i,u,un,f,t,art:'fahr',...x});
const KAT={
karussell:F('Pferdekarussell','sanft',3,3,3200,24,45,3.4,1.2,1.4,60,['#d5322d','#f6e3b4','#d9a520'],'Holzpferde, Spiegel und Glühlampen. Familien lieben es.'),
tassen:F('Teetassen','sanft',3,3,2900,27,40,3.1,2.4,3.6,50,['#3f7fd0','#ffffff','#e8506e'],'Drehende Tassen auf drehenden Tellern.'),
rutsche:F('Leuchtturmrutsche','sanft',2,2,2100,12,35,2.9,1.6,1.1,30,['#e23b30','#ffffff','#f2b21d'],'Auf der Matte um den Leuchtturm hinunter.'),
riesenrad:F('Riesenrad','sanft',7,2,8600,56,80,4.6,1.0,.6,110,['#ffffff','#e4453a','#f3b81f'],'Blick über Park und Gehege. Höher als alles andere.',{blick:1}),
autoscooter:F('Autoscooter','sanft',5,4,5200,16,50,4.4,2.6,.7,90,['#27449b','#f3b81f','#e0342b'],'Rempeln erlaubt.'),
geister:F('Geisterschloss','sanft',5,4,9400,20,70,5.0,2.3,.5,120,['#4a4460','#7a2f3a','#9fe05a'],'Fahrt im Dunkeln durch ein altes Gemäuer.',{regen:1}),
turm:F('Aussichtsturm','sanft',2,2,7200,24,70,4.2,.9,.3,90,['#ffffff','#2f86c9','#e4453a'],'Die Kabine dreht sich beim Steigen. Nahe Gehege machen die Fahrt spannender.',{blick:1}),
flieger:F('Kettenflieger','wild',4,4,6100,32,50,5.2,3.4,2.4,90,['#c8303a','#f4d9a0','#2d6fb5'],'Sitze an langen Ketten, weit über dem Weg.'),
schiff:F('Piratenschiff','wild',5,2,6800,32,45,5.6,4.6,3.7,100,['#7a4a26','#c9302c','#e9b640'],'Schwingt hoch, bis der Magen kribbelt.'),
krake:F('Krake','wild',5,5,9800,32,55,6.0,5.2,4.4,130,['#6b3fa8','#f08a2c','#43c6b8'],'Acht Arme, die sich drehen, heben und senken.'),
freifall:F('Freifallturm','wild',2,2,12500,12,45,7.1,6.8,2.8,160,['#e23b30','#ffffff','#30343c'],'Langsam hinauf, dann in zwei Sekunden hinunter.'),
topspin:F('Überschlagschaukel','wild',5,2,11800,28,50,6.7,7.2,5.8,150,['#f0a01e','#2a3a7c','#e0342b'],'Eine Bank zwischen zwei Armen, die sich überschlägt.'),
};
Object.assign(KAT,{
burg:F('Hüpfburg','sanft',3,3,1500,14,30,2.6,1.0,1.2,25,['#e0342b','#ffcf33','#2f86c9'],'Kinder hüpfen, Eltern ruhen sich aus.'),
elefanten:F('Fliegende Elefanten','sanft',3,3,3000,16,40,3.3,1.2,1.0,50,['#8fb4d8','#e8506e','#ffd23c'],'Kleine Elefanten steigen auf und ab.'),
schwaene:F('Schwanenteich','sanft',5,5,3800,16,60,3.2,.8,.3,45,['#ffffff','#f08a2c','#7a4a26'],'Gemütliche Bootsrunde im eigenen Teich.'),
spiegel:F('Spiegelkabinett','sanft',3,3,2600,16,50,3.0,1.0,.4,30,['#7a3fb0','#f2c53a','#48b9c7'],'Wer findet den Ausgang? Auch bei Regen beliebt.',{regen:1}),
express:F('Berg-und-Tal-Bahn','wild',5,5,7400,40,45,5.3,4.2,3.0,100,['#d5322d','#ffffff','#2b4fa2'],'Im Kreis über Hügel, bei voller Lautstärke.'),
teppich:F('Fliegender Teppich','wild',4,2,6900,24,42,5.5,4.8,3.6,95,['#8a2fa0','#f3b81f','#2d8f8a'],'Hebt ab und fällt, ohne zu kippen.'),
break:F('Wirbeltanz','wild',5,5,8400,32,50,6.1,5.6,4.9,115,['#1f9fb8','#f0472f','#ffd23c'],'Drei Drehungen auf einmal.'),
rad:F('Himmelsrad','wild',5,5,9600,40,50,6.3,5.9,4.6,125,['#2a3a7c','#f3b81f','#e0342b'],'Dreht sich schnell und richtet sich dann senkrecht auf.'),
pendel:F('Riesenpendel','wild',6,3,13200,30,50,7.3,7.4,5.4,165,['#e8601c','#30343c','#f2f2f2'],'Schwingt und dreht sich bis über die Waagerechte.'),
schleuder:F('Kugelschleuder','wild',4,2,7900,2,25,7.6,7.9,4.2,110,['#d3262e','#f2f2f2','#f3b81f'],'Zwei Gäste, zwei Seile, vierzig Meter Höhe. Teuer pro Fahrt.',{teuer:3}),
});
/* Achterbahnen: art 'bahn'. sitz je Wagen, wag Wagen je Zug, pm Preis je Meter, kette m/s, antr fester Antrieb */
const B=(n,p,pm,o,f,t)=>({n,kat:'bahn',art:'bahn',p,pm,f,t,w:1,d:5,a:0,i:0,u:0,un:140,kap:0,dau:0,...o});
Object.assign(KAT,{
stahl:B('Stahlachterbahn',9000,34,{sitz:4,wag:5,zl:2.9,r:[11,18],steil:3,loop:1,boost:1,rei:.013},['#d3262e','#f2f2f2','#2b4fa2'],'Loopings, Korkenzieher und Katapult. Der Alleskönner.'),
holz:B('Holzachterbahn',7600,30,{sitz:4,wag:5,zl:2.7,r:[13,20],steil:2.4,rei:.019},['#f3ead6','#c5302c','#23345f'],'Klappert, rüttelt und fliegt über Hügel. Ohne Überschlag.'),
haenger:B('Hängende Achterbahn',14000,42,{sitz:4,wag:6,zl:2.2,r:[11,17],steil:3,loop:1,boost:1,haengt:1,rei:.013},['#2857b8','#f4c21c','#e23b30'],'Die Füße baumeln, die Schiene ist über dir.'),
maus:B('Wilde Maus',5200,24,{sitz:4,wag:1,zl:2.4,r:[5,9],steil:2,rei:.02,einzel:1},['#f08a1e','#4d5563','#4fb04a'],'Kleine Wagen, enge Kehren, wenig Platzbedarf.'),
wasser:B('Wildwasserbahn',8800,36,{sitz:5,wag:1,zl:3.4,r:[8,13],steil:2,rei:.03,einzel:1,nass:1,min:3},['#8b5a2e','#3f7a48','#6fbbe0'],'Baumstämme im Wasserkanal. Unten wird es nass.'),
kinder:B('Drachenbahn',4200,20,{sitz:2,wag:7,zl:1.7,r:[7,11],steil:1.4,rei:.016},['#3f9d4a','#f3b81f','#c5302c'],'Ein Drache auf Schienen. Sanfter Einstieg für Familien.'),
bob:B('Bobbahn',8200,32,{sitz:2,wag:4,zl:2.5,r:[8,13],steil:2,rei:.017,rinne:1},['#dfe7ee','#2857b8','#e23b30'],'Der Zug läuft frei in einer Rinne.'),
giga:B('Katapultbahn',22000,52,{sitz:4,wag:5,zl:2.9,r:[15,26],steil:3,loop:1,boost:1,rei:.01,vb:32},['#1c1f26','#f0472f','#f2f2f2'],'Magnetantrieb bis 115 km/h. Für Rekorde gebaut.'),
safari:B('Safaribahn',5600,18,{sitz:4,wag:4,zl:3.6,r:[9,15],steil:1,rei:.01,antr:4.2,safari:1},['#f4f0e2','#2f7d4f','#f0a01e'],'Ruhige Einschienenbahn. Je mehr Tiere an der Strecke, desto beliebter.'),
parkbahn:B('Dampfeisenbahn',4800,14,{sitz:6,wag:4,zl:4.2,r:[13,19],steil:1,rei:.01,antr:3.6,safari:1},['#1f5a3c','#b92a2a','#d9a520'],'Schmalspurzug mit Dampflok rund um den Park.'),
});
/* ── Läden ── stillt: Bedürfnis, g Gewinnmarge, vp Verkaufspreis */
const L=(n,p,b,vp,ek,un,f,t,x)=>({n,kat:'laden',art:'laden',w:1,d:1,p,b,vp,ek,un,f,t,...x});
Object.assign(KAT,{
pommes:L('Pommesbude',900,{hunger:.55,durst:-.12},4,1.1,35,['#d8302a','#ffd23c','#ffffff'],'Heiß, salzig, macht Durst.',{muell:1}),
burger:L('Burgergrill',1200,{hunger:.75,durst:-.1},6,1.9,40,['#3a3f4a','#f0a01e','#e23b30'],'Macht richtig satt.',{muell:1}),
eis:L('Eisdiele',900,{hunger:.25,durst:.1,froh:.1},3,.7,30,['#f7a8c0','#ffffff','#7ad0c0'],'Verkauft sich bei Sonne am besten.',{muell:1,sonne:1}),
drink:L('Getränkestand',850,{durst:.75},3,.6,30,['#1f86c8','#ffffff','#ff8a2a'],'Limo und Wasser.',{muell:1,sonne:1}),
kaffee:L('Kaffeehaus',1600,{durst:.45,kraft:.3,froh:.05},4,.8,45,['#5b3a26','#f1e4cf','#c78a3b'],'Muntert müde Gäste auf.',{w:2,muell:1}),
restaurant:L('Dschungelrestaurant',6400,{hunger:.95,durst:.8,kraft:.5,froh:.12},14,4.8,130,['#3e7a45','#c79a5b','#e0562c'],'Sitzplätze unter Palmblättern. Gäste ruhen sich aus.',{w:3,d:2,sitzt:20}),
souvenir:L('Andenkenladen',2100,{froh:.2},12,4.2,45,['#e2574c','#fff2d6','#2d8f8a'],'Plüschtiere und Kappen.',{w:2,kauf:1}),
ballon:L('Ballonstand',700,{froh:.15},4,.8,25,['#ffcf33','#e0342b','#3f8be0'],'Man sieht die Ballons im ganzen Park.',{kauf:1,ballon:1}),
schirm:L('Schirme und Karten',750,{froh:.05},7,2,25,['#6a48b0','#ffffff','#f3b81f'],'Gefragt, sobald es regnet.',{kauf:1,schirm:1}),
wc:L('Toiletten',1100,{blase:1},.5,.05,30,['#f3efe6','#2c6e8f','#c65a3a'],'Ohne geht es nicht.',{w:2}),
sani:L('Erste Hilfe',1500,{uebel:1},0,.2,45,['#ffffff','#d3262e','#3a7d5a'],'Hilft Gästen, denen übel ist.',{w:2}),
/* Parkbetrieb */
feuer:{n:'Feuerwerk',kat:'park',art:'show',w:2,d:2,p:4800,un:180,f:['#30343c','#e23b30','#f3b81f'],t:'Startet jeden Abend um 21:30 Uhr eine Show. Hebt die Stimmung im ganzen Park.'},
buehne:{n:'Showbühne',kat:'park',art:'show',w:4,d:3,p:6200,un:160,f:['#7a2fb0','#f3b81f','#ffffff'],t:'Live-Musik. Gäste in der Nähe werden fröhlich.'},
});
/* ── Tiere ── m²/16 je Tier (fl), Gruppe, Boden-Anteile, Wasser, Bäume je 10 Felder ── */
const T=(n,mz,p,fl,gr,bo,wa,ba,zaun,att,gew,o)=>({n,mz,p,fl,gr,bo,wa,ba,zaun,att,gew,...o});
const TIER={
ziege:T('Zwergziege','Zwergziegen',250,1,[3,12],{gras:1},0,.3,1,2.2,30,{ge:'hof',nach:3,wurf:2,v:1.1,t:'Zutraulich und billig. Kinder lieben sie.',fu:5,leb:30}),
erdmann:T('Erdmännchen','Erdmännchen',380,.7,[4,16],{sand:.7,savanne:.3},0,.1,1,3.2,1,{ge:'wüste',nach:3,wurf:3,v:1.6,fu:4,leb:26,t:'Braucht Sand und viel Gesellschaft.'}),
pinguin:T('Pinguin','Pinguine',620,.9,[5,20],{schnee:.6,fels:.4},.35,0,1,4.0,12,{ge:'polar',nach:5,wurf:1,v:.6,schwimmt:1,fu:8,leb:34,t:'Schwimmt gern. Kolonien ab fünf Tieren.'}),
flamingo:T('Flamingo','Flamingos',420,.9,[6,24],{gras:.5,sand:.5},.35,.3,1,3.0,3,{ge:'fluss',nach:4,wurf:1,v:.7,watet:1,fu:5,leb:34,t:'Nur im Schwarm glücklich.'}),
kaenguru:T('Känguru','Kängurus',750,2.2,[3,12],{savanne:.6,gras:.4},0,.4,1,3.4,60,{ge:'busch',nach:4,wurf:1,v:2.4,fu:8,leb:28,t:'Hüpft weit und braucht Platz.'}),
strauss:T('Strauß','Strauße',560,2.2,[2,10],{savanne:.8,sand:.2},0,.2,1,2.6,120,{ge:'steppe',nach:4,wurf:2,v:2.6,fu:7,leb:32,t:'Verträgt sich mit Zebras und Giraffen.'}),
zebra:T('Zebra','Zebras',980,3,[3,14],{savanne:.7,gras:.3},.03,.3,1,4.0,320,{ge:'steppe',nach:5,wurf:1,v:1.8,fu:12,leb:36,t:'Herdentier der Savanne.'}),
kamel:T('Trampeltier','Trampeltiere',900,3,[2,10],{sand:.8,savanne:.2},0,.1,1,3.0,600,{ge:'wüste2',nach:6,wurf:1,v:1.1,fu:12,leb:40,t:'Genügsam, mag es sandig.'}),
giraffe:T('Giraffe','Giraffen',2400,4.5,[2,8],{savanne:.7,gras:.3},.03,.8,2,5.6,900,{ge:'steppe',nach:7,wurf:1,v:1.3,fu:20,leb:44,t:'Frisst aus Bäumen. Verträgt sich mit Zebras.'}),
wolf:T('Wolf','Wölfe',1100,3,[3,9],{wald:.7,gras:.3},.04,1.6,2,4.2,45,{ge:'wolf',nach:5,wurf:3,v:1.9,fu:12,leb:30,raub:1,t:'Lebt im Rudel und braucht dichten Wald.'}),
panda:T('Großer Panda','Große Pandas',5200,3.5,[1,4],{wald:.6,gras:.4},.03,1.6,2,7.4,110,{ge:'panda',nach:9,wurf:1,v:.6,fu:30,leb:50,t:'Der Publikumsliebling. Nachwuchs ist selten.'}),
gorilla:T('Gorilla','Gorillas',3800,3.2,[2,8],{wald:.7,gras:.3},.02,1.5,3,6.4,170,{ge:'gorilla',nach:8,wurf:1,v:1,fu:22,leb:50,t:'Klug. Langweilt sich ohne Beschäftigung.',klug:1}),
krokodil:T('Krokodil','Krokodile',1500,2.4,[1,6],{sand:.6,wald:.4},.4,.4,2,4.4,400,{ge:'kroko',nach:6,wurf:3,v:.5,schwimmt:1,fu:14,leb:60,raub:1,t:'Liegt am liebsten halb im Wasser.'}),
hippo:T('Flusspferd','Flusspferde',2900,4,[2,6],{gras:.6,sand:.4},.4,.3,3,5.0,1500,{ge:'fluss2',nach:7,wurf:1,v:.7,schwimmt:1,fu:24,leb:46,t:'Braucht einen großen Teich.'}),
nashorn:T('Nashorn','Nashörner',3600,5,[1,5],{savanne:.7,gras:.3},.05,.3,3,5.6,2000,{ge:'steppe',nach:9,wurf:1,v:1,fu:26,leb:48,t:'Stark bedroht. Braucht einen festen Zaun.'}),
loewe:T('Löwe','Löwen',3200,4.5,[2,8],{savanne:.8,gras:.2},.03,.4,3,6.6,190,{ge:'loewe',nach:6,wurf:3,v:1.4,fu:26,leb:36,raub:1,maehne:1,t:'Rudeltier. Ein Männchen reicht für mehrere Weibchen.'}),
tiger:T('Tiger','Tiger',3900,6,[1,3],{wald:.6,gras:.4},.12,1.5,3,7.0,220,{ge:'tiger',nach:7,wurf:2,v:1.4,schwimmt:1,fu:28,leb:36,raub:1,t:'Einzelgänger, badet gern und braucht Deckung.'}),
eisbaer:T('Eisbär','Eisbären',4300,6.5,[1,4],{schnee:.7,fels:.3},.3,0,3,7.2,450,{ge:'eis',nach:8,wurf:2,v:1.1,schwimmt:1,fu:30,leb:44,raub:1,t:'Braucht Eis und ein tiefes Becken.'}),
elefant:T('Elefant','Elefanten',7800,8,[3,9],{savanne:.6,gras:.4},.1,.5,3,8.6,5000,{ge:'elefant',nach:12,wurf:1,v:1,watet:1,fu:46,leb:70,t:'Der Star. Braucht sehr viel Platz und eine Herde.',klug:1}),
};
for(const k in TIER)TIER[k].k_=k;
for(const k in TIER)KAT['t_'+k]={...TIER[k],art:'tier',kat:'tier',tier:k};
/* ── Gegenstände ── ort: frei, weg (am Wegrand), gehege */
const D=(n,kat,p,ort,o)=>({n,kat,p,ort,art:'deko',...o});
Object.assign(KAT,{
haus:{n:'Tierhaus',kat:'gehege',art:'ding',w:2,d:2,p:1400,un:20,f:['#a8764a','#5e7a4a','#e9dcc0'],t:'Schlafplatz und Schutz bei Regen. Ein Haus reicht für acht Tiere.',nurGehege:1},
hausgross:{n:'Großes Tierhaus',kat:'gehege',art:'ding',w:4,d:3,p:3400,un:45,f:['#b9a98c','#4d6a72','#e0c489'],t:'Platz für zwanzig Tiere, auch für Elefanten.',nurGehege:1},
trog:D('Futterstelle','gehege',180,'gehege',{t:'Tierpfleger füllen sie auf. Eine je sechs Tiere.'}),
ball:D('Spielball','gehege',120,'gehege',{spiel:1,t:'Beschäftigung für verspielte Tiere.'}),
klettern:D('Kletterstamm','gehege',260,'gehege',{spiel:2,t:'Beschäftigung und Aussicht für Affen, Katzen und Bären.'}),
kratz:D('Duftbaum','gehege',200,'gehege',{spiel:1.5,t:'Riecht jeden Tag nach etwas Neuem.'}),
felsen:D('Felsgruppe','gehege',90,'frei',{fels:1,t:'Macht jedes Gehege natürlicher.'}),
eiche:D('Eiche','baum',60,'frei',{baum:1}),birke:D('Birke','baum',50,'frei',{baum:1}),ahorn:D('Roter Ahorn','baum',70,'frei',{baum:1}),kirsche:D('Zierkirsche','baum',85,'frei',{baum:1}),tanne:D('Tanne','baum',50,'frei',{baum:1}),
palme:D('Palme','baum',80,'frei',{baum:1}),akazie:D('Schirmakazie','baum',70,'frei',{baum:1}),bambus:D('Bambus','baum',40,'frei',{baum:.8}),busch:D('Busch','baum',20,'frei',{baum:.3}),kaktus:D('Kaktus','baum',35,'frei',{baum:.3}),
blumen:D('Blumenbeet','deko',30,'frei',{sch:1}),rosen:D('Rosenbeet','deko',35,'frei',{sch:1}),hecke:D('Hecke','deko',25,'frei',{sch:.6,raster:1}),
bank:D('Parkbank','deko',45,'weg',{t:'Hier ruhen sich müde Gäste aus.'}),eimer:D('Mülleimer','deko',30,'weg',{t:'Hält den Weg sauber. Reinigungskräfte leeren ihn.'}),laterne:D('Laterne','deko',60,'weg',{licht:1,t:'Beleuchtet den Weg bei Nacht.'}),
brunnen:D('Springbrunnen','deko',900,'frei',{sch:4,gr:2.4,licht:1}),statue:D('Löwenstatue','deko',650,'frei',{sch:3,gr:1.2}),fahne:D('Fahnenmast','deko',60,'frei',{sch:.6}),wimpel:D('Wimpelkette','deko',70,'frei',{sch:.8}),
formele:D('Formschnitt Elefant','deko',260,'frei',{sch:2,gr:1}),formgir:D('Formschnitt Giraffe','deko',260,'frei',{sch:2,gr:1}),bogen:D('Lichterbogen','deko',420,'frei',{sch:2.4,licht:1}),strahler:D('Farbstrahler','deko',90,'frei',{licht:1,sch:.4}),
});
for(const k in KAT)KAT[k].k=k;
const PERSON={rein:{n:'Reinigungskraft',l:70,f:'#e8a02a',t:'Fegt Wege und leert Mülleimer.'},tech:{n:'Techniker',l:110,f:'#2d62b8',t:'Wartet und repariert Fahrgeschäfte und Zäune.'},pfleg:{n:'Tierpfleger',l:90,f:'#4a7d3c',t:'Füttert die Tiere und macht die Gehege sauber.'},arzt:{n:'Tierarzt',l:160,f:'#f4f6f8',t:'Behandelt kranke Tiere und fängt Ausreißer ein.'},clown:{n:'Unterhalter',l:75,f:'#e0508a',t:'Bringt Gäste zum Lachen, vor allem in Warteschlangen.'}};
/* Forschung: Reihenfolge je Bereich, der Anfang ist frei */
const FORSCH={sanft:['karussell','burg','rutsche','tassen','elefanten','riesenrad','autoscooter','spiegel','schwaene','turm','geister'],wild:['flieger','schiff','express','teppich','krake','break','freifall','rad','topspin','schleuder','pendel'],bahn:['kinder','safari','stahl','maus','holz','parkbahn','wasser','bob','haenger','giga'],laden:['pommes','drink','eis','wc','ballon','burger','souvenir','schirm','sani','kaffee','buehne','restaurant','feuer'],zoo:['t_ziege','t_erdmann','t_zebra','t_flamingo','t_strauss','t_pinguin','t_kaenguru','t_kamel','t_giraffe','t_wolf','t_loewe','t_krokodil','t_nashorn','t_hippo','t_gorilla','t_tiger','t_eisbaer','t_panda','t_elefant']};
const FFREI={sanft:4,wild:2,bahn:3,laden:5,zoo:4},FNAME={sanft:'Sanfte Fahrgeschäfte',wild:'Wilde Fahrgeschäfte',bahn:'Achterbahnen',laden:'Läden',zoo:'Tiere'};

/* ── Szenarien ── */
const KARTEN=[
{k:'wiese',n:'Lindenwiese',t:'Ein sanftes Wiesental mit Bach. Ideal zum Einstieg, mit Schritt-für-Schritt-Hilfe.',n_:80,seed:11,geld:28000,hill:3.5,see:.1,boden:0,
 z:[{gaeste:100,wert:520},{gaeste:220,wert:620,bahn:1},{gaeste:360,wert:720,bahn:2,tier:15}]},
{k:'savanne',n:'Savannental',t:'Trockenes Grasland, wie gemacht für Zebras, Giraffen und Löwen. Der Zoo ist hier die Hauptsache.',n_:92,seed:23,geld:36000,hill:5,see:.07,boden:1,
 z:[{gaeste:120,tier:15,arten:3},{gaeste:240,tier:35,arten:6,wohl:70},{gaeste:420,tier:60,arten:9,wohl:80}]},
{k:'insel',n:'Muschelinsel',t:'Sandstrand ringsum und knapper Baugrund. Jeder Meter zählt.',n_:84,seed:37,geld:42000,hill:3,insel:1,boden:2,
 z:[{gaeste:150,wert:550},{gaeste:300,wert:680,bahn:2},{gaeste:480,wert:780,bahn:3,gewinn:9000}]},
{k:'berg',n:'Adlerkessel',t:'Steile Hänge rund um einen Bergsee. Achterbahnen bekommen ihre Höhe hier geschenkt.',n_:100,seed:58,geld:40000,hill:26,see:.07,boden:0,
 z:[{gaeste:160,bahn:2,wert:500},{gaeste:340,bahn:4,aufr:6.5},{gaeste:560,bahn:6,aufr:7.5,wert:800}]},
{k:'polar',n:'Nordlicht',t:'Verschneite Ebene mit Fjord. Eisbären und Pinguine fühlen sich sofort wohl, Eis verkauft sich schlecht.',n_:92,seed:71,geld:44000,hill:7,see:.14,boden:3,
 z:[{gaeste:150,arten:3,wohl:65},{gaeste:320,arten:6,wert:700},{gaeste:520,arten:9,gewinn:12000,wert:800}]},
];
const SAND={k:'sandbox',n:'Sandkasten',t:'Unbegrenztes Geld, alles freigeschaltet, keine Ziele.',n_:112,seed:5,geld:1e6,hill:6,see:.08,boden:0,z:[]};

/* ── Spielstand ── */
let S=null,N=0;
const V=()=>N+1,ci=(x,z)=>z*N+x,vi=(x,z)=>z*(N+1)+x,inn=(x,z)=>x>=0&&z>=0&&x<N&&z<N;
function neu(m,o={}){N=o.n||m.n_;const q=N*N;
  S={v:1,karte:m.k,lk:m.lk||m.k,name:o.name||m.n,sand:m.k==='sandbox',seed:o.seed??m.seed,geld:m.geld,kredit:0,tag:1,uhr:8.5,eintritt:12,offen:true,H:new Float32Array((N+1)*(N+1)),B:new Uint8Array(q),W:new Float32Array(q).fill(-99),P:new Uint8Array(q),E:new Uint16Array(q),O:new Int32Array(q),M:new Float32Array(q),
   id:1,bau:[],deko:[],gehege:[],tiere:[],leute:[],gaeste:[],wert:380,werb:{},buch:[],heute:kasse(),ver:[],medaille:0,frei:{},forsch:{st:1,kat:{sanft:1,wild:1,bahn:1,nass:1,laden:1,zoo:1},ziel:null,p:0},wetter:{r:0,rz:0,w:.25,t:21},gesamt:0,nach:[],hilfe:0,arten:0};
  if(S.sand)S.forsch.st=0;for(const f in FORSCH)FORSCH[f].forEach((k,i)=>{if(S.sand||i<FFREI[f])S.frei[k]=1});
  land(m);frisch();return S}
/* alle Zwischenspeicher als veraltet markieren */
function frisch(){wegV++;dekoV++;landV++;gehV++;baunV++;felderC.clear();park={anz:0,soll:0,laune:.6,sauber:1,zoo:0,ged:[]};koepfe=0;show=0;effekte.length=0}
const kasse=()=>({eintritt:0,fahrt:0,laden:0,tiere:0,bau:0,lohn:0,unterhalt:0,futter:0,forschung:0,werbung:0,zins:0,sonst:0});
function zahle(v,w){S.geld-=v;S.heute[w]-=v}
const kann=v=>S.sand||S.geld>=v;
/* Landschaft erzeugen. Der Eingang liegt immer unten in der Mitte (z = N). */
function land(m){const s=S.seed,n=N,H=S.H;
  for(let z=0;z<=n;z++)for(let x=0;x<=n;x++){const u=x/n,v=z/n,r=Math.hypot(u-.5,v-.5)*2;let h=(fbm2(x*.045,z*.045,s,4)-.5)*2*m.hill+(fbm2(x*.13,z*.13,s+9,2)-.5)*m.hill*.25;
    if((m.lk||m.k)==='berg')h=ss(.5,1.15,r+(fbm2(x*.06,z*.06,s+3,3)-.5)*.6)*m.hill*1.25+(fbm2(x*.09,z*.09,s,3)-.5)*4;
    if(m.insel)h=4.5-ss(.62,1.02,r+(fbm2(x*.05,z*.05,s+4,3)-.5)*.35)*9+(fbm2(x*.05,z*.05,s,3)-.5)*2*m.hill*.7;
    const e=ss(.32,.12,Math.abs(u-.5))*ss(.62,.86,v);h=lerp(h,m.insel?3:0,e);if(z>n-3)h=lerp(h,m.insel?3:0,ss(n-3,n-1,z)*ss(.5,.25,Math.abs(u-.5)));H[vi(x,z)]=h}
  // Seen in den tiefsten Lagen
  if(m.insel){for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(Math.min(H[vi(x,z)],H[vi(x+1,z)],H[vi(x,z+1)],H[vi(x+1,z+1)])<.3)S.W[ci(x,z)]=.3}
  else{const w=[...H].sort((a,b)=>a-b)[H.length*(m.see||0)|0];for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++)if((H[vi(x,z)]+H[vi(x+1,z)]+H[vi(x,z+1)]+H[vi(x+1,z+1)])/4<w-.1&&z<n-16)S.W[ci(x,z)]=w;
    for(let z=0;z<=n;z++)for(let x=0;x<=n;x++)if(H[vi(x,z)]<w){let nass=0;for(const[a,b]of[[-1,-1],[0,-1],[-1,0],[0,0]])if(inn(x+a,z+b)&&S.W[ci(x+a,z+b)]>-90)nass=1;H[vi(x,z)]=nass?w-(w-H[vi(x,z)])*1.6-.5:w+.12+hash(x,z)*.3}ufer()}
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){const i=ci(x,z),h=H[vi(x,z)],f=fbm2(x*.08,z*.08,s+20,3),st=Math.abs(H[vi(x+1,z)]-h)+Math.abs(H[vi(x,z+1)]-h);let b=m.boden;
    if(m.boden===0&&f>(m.k==="muster"?2:.7))b=4;if(m.boden===1)b=f>.6?0:f<.33?2:1;if(m.boden===2)b=h>2.2?0:2;if(m.boden===3)b=f>.68?5:3;if(st>3.4)b=5;S.B[i]=b}
  // Bewuchs
  const r=rng(s+99),art=[['eiche','birke','eiche','busch','ahorn'],['akazie','akazie','busch'],['palme','palme','busch'],['tanne','tanne','tanne','busch']][m.boden],mz=n-1;
  for(let i=0;i<n*n*.09;i++){const x=1+r()*(mz-1),z=1+r()*(mz-1),d=fbm2(x*.1,z*.1,s+40,3),mitte=Math.abs(x/n-.5)<.16&&z>n*.5;if(d<.5||mitte||S.W[ci(x|0,z|0)]>-90)continue;const k=m.boden===0&&H[vi(x|0,z|0)]>9?'tanne':art[r()*art.length|0];dekoRein(k,x*Z,z*Z,r()*TAU,.8+r()*.5)}
  for(let i=0;i<n*.6;i++){const x=1+r()*(mz-1),z=1+r()*(n*.8);if(S.W[ci(x|0,z|0)]<-90&&r()<.5)dekoRein('felsen',x*Z,z*Z,r()*TAU,.6+r()*.9)}
  // Eingang und erster Weg
  const ex=(n>>1)-2;S.tor={x:n>>1,z:n-3};for(let z=n-2;z<n;z++)for(let x=ex;x<ex+5;x++)S.O[ci(x,z)]=-1;
  for(let z=n-8;z<n-2;z++)for(const x of[(n>>1)-1,n>>1,(n>>1)+1])if(z>n-5||x===n>>1){S.P[ci(x,z)]=2;raeumen(x,z)}}
function dekoRein(k,x,z,r,s=1){const d={id:S.id++,k,x,z,r,s};S.deko.push(d);return d}
const dekoIn=(x,z)=>S.deko.filter(d=>(d.x/Z|0)===x&&(d.z/Z|0)===z);
function raeumen(x,z){const a=S.deko.length;S.deko=S.deko.filter(d=>!((d.x/Z|0)===x&&(d.z/Z|0)===z&&KAT[d.k].ort!=='weg'));return a-S.deko.length}

/* ── Höhen ── */
function hAt(x,z){x=clamp(x/Z,0,N-.0001);z=clamp(z/Z,0,N-.0001);const i=x|0,j=z|0,u=x-i,v=z-j,H=S.H,a=H[vi(i,j)],b=H[vi(i+1,j)],c=H[vi(i,j+1)],d=H[vi(i+1,j+1)];
  return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
/* Höhe, auf der man geht: Stege über Wasser mitgerechnet */
function gAt(x,z){const i=x/Z|0,j=z/Z|0;const h=hAt(x,z);if(!inn(i,j))return h;const c=ci(i,j);return S.P[c]&&S.W[c]>-90?Math.max(h,S.W[c]+.55):h}
const wAt=(x,z)=>{const i=x/Z|0,j=z/Z|0;return inn(i,j)?S.W[ci(i,j)]:-99};
/* Grundfläche eines Bauwerks in Feldern */
const masse=(K,r)=>r&1?[K.d,K.w]:[K.w,K.d];
function felder(b){const K=KAT[b.k],L=[];if(K.art==='bahn')return bahnFelder(b);const[w,d]=masse(K,b.r);for(let z=0;z<d;z++)for(let x=0;x<w;x++)L.push([b.x+x,b.z+z]);return L}
const mitte=b=>{const[w,d]=masse(KAT[b.k],b.r);return[(b.x+w/2)*Z,(b.z+d/2)*Z]};
/* örtliche Koordinaten (Vorderseite +z) in Weltkoordinaten */
const ort=(b,lx,lz)=>{const[cx,cz]=mitte(b),a=b.r*Math.PI/2,c=Math.cos(a),s=Math.sin(a);return[cx+lx*c+lz*s,cz-lx*s+lz*c]};
/* Tür: Punkt am Gebäude und angrenzendes Wegfeld */
function tuer(b,aus){const K=KAT[b.k];if(K.art==='bahn')return bahnTuer(b,aus);let lx=0;if(K.art==='fahr'&&K.w>1)lx=(aus?1:-1)*(K.w-1)/2*Z;else if(K.w%2===0)lx=-Z/2;const p=ort(b,lx,K.d*Z/2-.7),q=ort(b,lx,K.d*Z/2+Z/2);return{p,c:[Math.floor(q[0]/Z),Math.floor(q[1]/Z)]}}
const byId=id=>S.bau.find(b=>b.id===id);

/* Speichern: große Felder gepackt */
const pack=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(0,u.subarray(i,i+8192));return btoa(s)},unpack=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
function rle(a){const o=[];let l=a[0],n=0;for(const v of a){if(v===l)n++;else{o.push(l,n);l=v;n=1}}o.push(l,n);return o}
const unrle=(o,C,n)=>{const a=new C(n);let i=0;for(let k=0;k<o.length;k+=2)for(let j=0;j<o[k+1];j++)a[i++]=o[k];return a};
function einpacken(){const s={...S,n:N};s.H=pack(Int16Array.from(S.H,v=>Math.round(v*100)));for(const k of['B','P','E','O'])s[k]=rle(S[k]);s.W=rle(Array.from(S.W,v=>Math.round(v*100)/100));s.M=rle(Array.from(S.M,v=>Math.round(v*4)/4));
  s.gaeste=S.gaeste.length;s.leute=S.leute.map(l=>({id:l.id,k:l.k,n:l.n,x:+l.x.toFixed(1),z:+l.z.toFixed(1),geh:l.geh}));s.tiere=S.tiere.map(t=>{const{ziel,...r}=t;for(const k in r)if(typeof r[k]==='number')r[k]=Math.round(r[k]*1000)/1000;return r});
  s.bau=S.bau.map(b=>{const{q,sitzer,zuege,tr,kette,feld,feldA,sp,pf,erl,tf,pr_,...r}=b;return r});s.deko=S.deko.map(d=>[d.id,d.k,+d.x.toFixed(2),+d.z.toFixed(2),+d.r.toFixed(2),+d.s.toFixed(2)]);return JSON.stringify(s)}
function auspacken(t){const s=JSON.parse(t);N=s.n;const q=N*N;s.H=Float32Array.from(unpack(s.H,Int16Array),v=>v/100);s.B=unrle(s.B,Uint8Array,q);s.P=unrle(s.P,Uint8Array,q);s.E=unrle(s.E,Uint16Array,q);s.O=unrle(s.O,Int32Array,q);s.W=unrle(s.W,Float32Array,q);s.M=unrle(s.M,Float32Array,q);
  s.deko=s.deko.map(a=>({id:a[0],k:a[1],x:a[2],z:a[3],r:a[4],s:a[5]}));const g=s.gaeste;s.gaeste=[];S=s;angebotFrei();nachLaden(g);return S}
