'use strict';
/* ───────── Kleine Tierhäuser, Infostand, Personenföhn, Ausstattung für Wege ───────── */
Object.assign(KAT,{
stall:{n:'Ziegenstall',kat:'gehege',art:'ding',w:1,d:1,p:450,un:7,f:['#b0763f','#a8402c','#f1e4cf'],t:'Kleiner Stall für sechs kleine Tiere wie Ziegen, Erdmännchen, Pinguine oder Flamingos.',nurGehege:1,plk:6},
bau:{n:'Erdhöhle',kat:'gehege',art:'ding',w:1,d:1,p:420,un:5,f:['#7f9a4e','#8c6a45','#3a2c22'],t:'Hügel mit Schlupflöchern für acht kleine Tiere. Erdmännchen lieben ihn.',nurGehege:1,plk:8},
unterstand:{n:'Weideunterstand',kat:'gehege',art:'ding',w:2,d:1,p:780,un:10,f:['#9a6a3c','#4d7a4a','#e9dcc0'],t:'Offener Unterstand mit Heuraufe. Platz für fünf Tiere jeder Größe.',nurGehege:1,pl:5},
huette:{n:'Tierhütte',kat:'gehege',p:150,ort:'gehege',art:'deko',plk:3,gr:1.1,t:'Winzige Hütte für drei kleine Tiere. Lässt sich frei im Gehege aufstellen.'},
info:L('Informationsstand',700,{froh:.05},1,.15,30,['#1f6fb0','#ffffff','#f3b81f'],'Verkauft Parkpläne. Gäste mit Plan finden auch entfernte Attraktionen und verlaufen sich nicht.',{info:1}),
foen:L('Personenföhn',850,{froh:.04},1,.1,28,['#e8601c','#ffd23c','#30343c'],'Trocknet nasse Gäste. Am besten neben den Ausgang einer Wasserbahn stellen.',{foen:1}),
});
KAT.wasserspiel.nass=KAT.jetski.nass=1;KAT.haus.pl=8;KAT.hausgross.pl=20;
const kleinTier=k=>TIER[k].fl<=1.5;
/* Ausstattung am Weg. saum: füllt eine Wegseite, mittig: steht quer über dem Weg, sitz: Gäste ruhen sich aus */
const Dw=(n,p,o)=>D(n,'wegdeko',p,'weg',o);
Object.assign(KAT,{
bankdach:Dw('Bank mit Sonnensegel',120,{sitz:1,sch:.3,t:'Schattiger Platz zum Ausruhen.'}),
bankstein:Dw('Löwenbank',95,{sitz:1,sch:.4,t:'Steinbank mit zwei Löwenköpfen.'}),
picknick:Dw('Picknicktisch',90,{sitz:1,t:'Tisch mit zwei Bänken, Gäste ruhen sich hier aus.'}),
trinkb:Dw('Trinkbrunnen',160,{trink:1,t:'Kostenloses Wasser. Löscht den ersten Durst im Vorbeigehen.'}),
eimertier:Dw('Frosch-Mülleimer',55,{eimer:1,sch:.2,t:'Kinder füttern ihn gern. Wirkt wie ein Mülleimer.'}),
kuebel:Dw('Blumenkübel',40,{sch:.9}),kuebelbaum:Dw('Bäumchen im Kübel',65,{sch:1}),ampel:Dw('Blumenampel',70,{sch:1}),
wegweiser:Dw('Wegweiser',45,{plan:.12,t:'Hilft Gästen, sich zurechtzufinden.'}),kasten:Dw('Schaukasten mit Parkplan',80,{plan:.3,t:'Manche Gäste merken sich hier den Weg.'}),
uhr:Dw('Parkuhr',180,{sch:.8}),musik:Dw('Musikpilz',130,{sch:.7,t:'Ein Lautsprecher im Pilzkostüm.'}),
laternedoppel:Dw('Kandelaber',110,{licht:1,sch:.3,t:'Drei Lampen, heller als eine Laterne.'}),lampion:Dw('Lampionmast',90,{licht:1,sch:.5}),leuchtpoller:Dw('Leuchtpoller',30,{licht:1,t:'Niedriges Licht am Wegrand.'}),
zierzaun:Dw('Zierzaun',24,{saum:1,sch:.2,t:'Schließt eine Wegseite ab. Bänke und Laternen passen davor.'}),holzzaun:Dw('Lattenzaun',16,{saum:1,sch:.1}),heckeweg:Dw('Wegrandhecke',28,{saum:1,sch:.5}),blumensaum:Dw('Blumenrabatte',34,{saum:1,sch:1}),lichterkette:Dw('Lichterkette',60,{saum:1,licht:1,sch:.5}),
rosenbogen:Dw('Rosenbogen',240,{mittig:1,sch:2,t:'Spannt sich quer über einen Weg, Gäste gehen hindurch.'}),lichttor:Dw('Lichtertor',290,{mittig:1,sch:1.6,licht:1,t:'Leuchtender Bogen über dem Weg.'}),segel:Dw('Sonnensegel',210,{mittig:1,sch:1,t:'Bunte Tücher über dem Weg.'}),fahnenweg:Dw('Fähnchenreihe',110,{mittig:1,sch:1}),
pavillon:D('Pavillon','deko',1300,'frei',{sch:4.5,gr:2.6}),blumenuhr:D('Blumenuhr','deko',520,'frei',{sch:3,gr:2}),windrad:D('Windmühle','deko',780,'frei',{sch:3,gr:1.8}),pferdfigur:D('Karussellpferd','deko',340,'frei',{sch:2,gr:1}),ballonfigur:D('Ballonstrauß','deko',90,'frei',{sch:1}),findling:D('Findlinge mit Gras','deko',70,'frei',{sch:.8,gr:1}),
});
for(const k of['bank','eimer','laterne'])KAT[k].kat='wegdeko';KAT.bank.sitz=1;KAT.eimer.eimer=1;
for(const k in KAT)KAT[k].k=k;
WEGE.push({n:'Klinker',p:13},{n:'Kopfstein',p:14},{n:'Terrakotta',p:13},{n:'Dunkle Dielen',p:13},{n:'Heller Kies',p:7},{n:'Regenbogenweg',p:20});

/* Platz am Weg: Seite, Lage entlang der Seite oder mittig quer */
function wegOrt(k,px,pz){const K=KAT[k],x=px/Z|0,z=pz/Z|0;if(!istWeg(x,z))return null;
  if(K.mittig){const n=(a,b)=>istWeg(x+a,z+b)?1:0,q=n(1,0)+n(-1,0)-n(0,1)-n(0,-1),laengs=q!==0?q>0:Math.abs(Math.sin(K3.za))>.7;return{x:(x+.5)*Z,z:(z+.5)*Z,r:laengs?Math.PI/2:0,c:ci(x,z)}}
  const u=px/Z-x-.5,v=pz/Z-z-.5,s=[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>({a,b,w:(istWeg(x+a,z+b)?-1:0)+u*a+v*b})).sort((p,q)=>q.w-p.w)[0],e=K.saum?0:Math.round(clamp((s.a?v:u)*3.4,-1,1))*.31,f=K.saum?.475:.385;return{x:(x+.5+s.a*f+(s.a?0:e))*Z,z:(z+.5+s.b*f+(s.a?e:0))*Z,r:Math.atan2(-s.a,-s.b),c:ci(x,z)}}
const wegArt=K=>K.saum?1:K.mittig?2:0;
const wegVoll=(k,x,z)=>S.deko.some(d=>KAT[d.k].ort==='weg'&&Math.abs(d.x-x)<1.1&&Math.abs(d.z-z)<1.1&&wegArt(KAT[d.k])===wegArt(KAT[k]))?'Hier steht schon etwas.':'';
