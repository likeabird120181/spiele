'use strict';
/* ───────── Erweitertes Angebot: weitere Fahrgeschäfte, Achterbahnen, Wasserbahnen ─────────
   gl: Aussehen der Schiene, wg: Aussehen der Wagen, kw: halbe Kanalbreite, dr: drehende Wagen, schw: schwingende Gondeln, nk: größte Neigung in Grad */
const NEUFAHRT={
flugzeuge:F('Doppeldeckerflug','sanft',3,3,3100,16,40,3.4,1.4,1.1,50,['#d8402f','#f6e3b4','#2f6fb5'],'Kleine Doppeldecker steigen im Kreis auf und ab.'),
oldtimer:F('Oldtimerfahrt','sanft',5,5,4600,20,60,3.7,.8,.3,55,['#8c2f2a','#f3b81f','#2f6a52'],'Mit dem Oldtimer gemütlich um die Windmühle.'),
ballonfahrt:F('Ballonkarussell','sanft',4,4,5200,24,50,4.1,1.2,.6,70,['#e8506e','#ffd23c','#3f8be0'],'Acht Heißluftballons steigen gemeinsam in die Höhe.',{blick:1}),
froesche:F('Hüpffrösche','sanft',3,2,2600,12,35,3.3,1.9,1.2,40,['#5fb040','#ffd23c','#e8506e'],'Zwei Frösche hüpfen mit den Kleinen um die Wette.'),
zirkus:F('Zirkuszelt','sanft',5,5,7800,40,75,4.7,.7,.2,130,['#d5322d','#f7efdc','#f3b81f'],'Manege frei! Auch bei Regen immer gut besucht.',{regen:1}),
kino:F('Sternentheater','sanft',4,4,6600,36,60,4.3,1.4,.8,95,['#26356e','#c9d3dc','#f3b81f'],'Eine Reise durchs Weltall unter der Kuppel, bei jedem Wetter.',{regen:1}),
labyrinth:F('Heckenlabyrinth','sanft',4,4,1900,16,70,3.0,.6,.2,25,['#c5302c','#ffffff','#f3b81f'],'Wer findet den Turm in der Mitte?'),
ponys:F('Ponyreiten','sanft',4,4,1700,10,55,3.1,.9,.3,45,['#8b5a2e','#f1e4cf','#c5302c'],'Brave Ponys drehen ihre Runden. Der Renner bei Kindern.'),
rotor:F('Rotor','wild',3,3,5800,24,40,5.4,5.0,4.2,85,['#2f86c9','#f7efdc','#e0342b'],'Die Trommel dreht sich, der Boden sinkt, und alle kleben an der Wand.'),
hammer:F('Doppelhammer','wild',5,2,10200,16,45,6.8,7.0,5.2,140,['#d5322d','#2a2f3a','#f3b81f'],'Zwei Riesenhämmer schlagen gegeneinander über Kopf.'),
propeller:F('Propellerturm','wild',5,3,11400,8,45,7.4,7.8,5.0,150,['#1f9fb8','#f2f2f2','#f0472f'],'Am Ende eines dreißig Meter langen Propellers im Kreis.'),
kettenturm:F('Sternenflieger','wild',4,4,14200,32,70,6.9,5.2,2.2,160,['#f2f2f2','#d3262e','#2b4fa2'],'Ein Kettenflieger in fünfzig Metern Höhe. Der ganze Park liegt dir zu Füßen.',{blick:1}),
raketenturm:F('Raketenturm','wild',2,2,11800,12,40,6.8,6.5,2.6,150,['#f2f2f2','#d3262e','#2b4fa2'],'Drei, zwei, eins: In einem Atemzug bis unter die Spitze.'),
schaukel:F('Riesenschaukel','wild',5,4,12600,16,45,7.0,6.4,3.8,145,['#f0a01e','#7a2f3a','#2d8f8a'],'Zwei Schaukeln schwingen weit über die Bäume.'),
scheibe:F('Rutschscheibe','wild',6,2,9200,20,45,6.2,5.5,4.0,115,['#6b3fa8','#ffd23c','#43c6b8'],'Eine drehende Scheibe saust durch die Halfpipe.'),
fallschirm:F('Fallschirmturm','wild',4,4,8800,24,60,5.6,3.6,1.2,110,['#d5322d','#f7efdc','#2f7d4f'],'Unter bunten Schirmen hinauf und sanft wieder hinunter.',{blick:1}),
tagada:F('Rüttelschüssel','wild',4,4,6700,30,45,5.5,4.9,3.4,95,['#e8506e','#2a2f6a','#ffd23c'],'Festhalten! Die Schüssel dreht, kippt und rüttelt.'),
stossboote:F('Stoßboote','nass',5,4,4900,16,55,4.4,1.9,.5,75,['#2f86c9','#ffd23c','#e0342b'],'Autoscooter auf dem Wasser, samt Spritzern.',{nass:1}),
jetski:F('Jetski-Karussell','nass',5,5,6800,20,50,5.3,3.2,1.4,95,['#e0342b','#f2f2f2','#1f9fb8'],'Mit Vollgas über die Wellen, wer lenkt, wird nass.',{nass:1}),
wasserspiel:F('Wasserspielplatz','nass',4,4,3200,24,60,3.8,1.2,.3,50,['#f08a1e','#4fb04a','#e8506e'],'Fontänen, Wasserpilz und ein Eimer, der immer wieder umkippt.',{nass:1}),
};
const W5={w:2,d:5,hoch:1.15,lr:6.6};
const NEUBAHN={
raupe:B('Apfelraupe',2900,16,{sitz:2,wag:8,zl:1.7,r:[6,10],steil:1.4,rei:.016,antr:5.4,gl:'kinder',wg:'raupe',...W5,d:4,rv:9},['#7cb342','#8b5a2e','#e23b30'],'Eine freundliche Raupe mit eigenem Antrieb. Schafft jeden kleinen Hügel, für die Jüngsten.'),
mine:B('Goldminenbahn',8600,30,{sitz:4,wag:6,zl:2.5,r:[9,15],steil:2.4,rei:.017,gl:'mine',wg:'mine',...W5,rv:12},['#8a5a34','#5d636b','#c98a2b'],'Eine führerlose Lok rast mit ihren Loren durch enge Kurven und über Holzbrücken.'),
dreh:B('Wirbelmaus',7400,28,{sitz:4,wag:1,zl:2.5,r:[6,10],steil:2,rei:.018,einzel:1,dr:1,gl:'maus',wg:'dreh',nk:30,...W5,d:3,rv:8},['#7a3fb0','#f3b81f','#43c6b8'],'Runde Wagen, die sich in jeder Kurve frei um sich selbst drehen.'),
schwing:B('Schwinggondelbahn',9800,34,{sitz:4,wag:6,zl:2.7,r:[10,16],steil:2.4,rei:.014,haengt:1,schw:1,gl:'haenger',wg:'schwing',nk:22,sr:.2,...W5,hoch:4.6,rv:13},['#5a4632','#8a2f2a','#4f6b3a'],'Gondeln hängen unter der Schiene und schwingen in den Kurven weit aus.'),
steh:B('Stehachterbahn',11500,36,{sitz:4,wag:6,zl:2.3,r:[12,19],steil:3,loop:1,rei:.013,gl:'stahl',wg:'steh',...W5,rv:14},['#4a2f8a','#f2c53a','#e23b30'],'Durch den Looping im Stehen. Das vergisst niemand.'),
motorrad:B('Motorradbahn',12500,38,{sitz:2,wag:7,zl:2.3,r:[10,16],steil:2.4,boost:1,rei:.013,vb:23,gl:'stahl',wg:'motorrad',sr:.2,...W5,rv:12},['#30343c','#e0342b','#f3b81f'],'Aufsitzen und Gas geben: Katapultstart im Motorradsattel.'),
hybrid:B('Hybridbahn',16500,44,{sitz:4,wag:6,zl:2.6,r:[12,19],steil:3,loop:1,rei:.011,gl:'hybrid',wg:'hybrid',hf:2,...W5,rv:14},['#c5302c','#2b2f36','#b88a58'],'Stahlschienen auf einem Holzgerüst: steiler als Holz, wilder als Stahl.'),
flug:B('Superheldenflug',17500,46,{sitz:4,wag:6,zl:2.6,r:[13,20],steil:3,loop:1,rei:.012,haengt:1,gl:'haenger',wg:'flug',...W5,hoch:4.6,rv:15},['#1f5fb8','#d3262e','#f3b81f'],'Auf dem Bauch liegend fliegst du unter der Schiene durch den Park.'),
fluegel:B('Flügelbahn',18500,46,{sitz:4,wag:7,zl:2.1,r:[13,21],steil:3,loop:1,boost:1,rei:.012,breit:1,gl:'stahl',wg:'fluegel',sr:.3,...W5,rv:15},['#e8601c','#26292f','#2f86c9'],'Links und rechts neben der Schiene, über und unter dir nur Luft.'),
sturzflug:B('Sturzflugbahn',19500,50,{sitz:12,wag:2,zl:3.9,r:[14,22],steil:3,loop:1,rei:.012,gl:'stahl',wg:'sturz',sr:.34,...W5,d:4,rv:15},['#f3b81f','#26356e','#26356e'],'Breite Wagen, senkrechter Abgrund, eine Sekunde Schwerelosigkeit.'),
hyper:B('Höhenjäger',21000,46,{sitz:4,wag:7,zl:2.8,r:[17,28],steil:3,rei:.009,kv:5.2,gl:'stahl',wg:'hyper',sr:.34,...W5,d:6,rv:24},['#2d8f8a','#f2f2f2','#f2f2f2'],'Riesige Hügel, hohes Tempo und viel Schweben. Ganz ohne Überschlag.'),
};
const NEUNASS={
kanal:B('Märchenkanal',5400,20,{sitz:8,wag:1,zl:4.4,r:[8,13],steil:1,rei:.02,einzel:1,antr:2.4,kw:1.3,gl:'wasser',wg:'kanal',...W5,d:3,rv:16},['#7a4a8c','#c9a24a','#5fb3d0'],'Schwanenboote gleiten ruhig durch den Park. Blumen und Tiere am Ufer machen die Fahrt schöner.'),
rohr:B('Reifenrutsche',7200,30,{sitz:2,wag:1,zl:2.6,r:[6,10],steil:2,rei:.034,einzel:1,nass:1,rinne:1,min:3,gl:'bob',wg:'rohr',...W5,d:3,rv:9},['#2fa8d8','#ffd23c','#e8506e'],'Zu zweit im Gummireifen durch die Wasserröhre, hoch in jede Kurve hinein.'),
floss:B('Stromschnellen',10500,40,{sitz:8,wag:1,zl:4.0,r:[9,14],steil:1.4,rei:.03,einzel:1,nass:1,min:3.4,dr:2,kw:1.65,breit:1,gl:'wasser',wg:'floss',...W5,d:3,rv:12},['#e08a2c','#6f5b45','#58b4d6'],'Im runden Rettungsfloß durchs Wildwasser. Wer außen sitzt, wird nass, und außen sitzen alle.'),
platsch:B('Riesenplatscher',12500,44,{sitz:16,wag:1,zl:5.2,r:[12,18],steil:2,rei:.03,einzel:1,nass:1,min:3,kw:1.5,breit:1,wucht:1,gl:'wasser',wg:'platsch',...W5,d:4,rv:11},['#d3262e','#2f6a8c','#58b4d6'],'Ein großes Boot, eine steile Rampe, eine riesige Welle.'),
wasserachter:B('Wasserachterbahn',15500,46,{sitz:8,wag:1,zl:4.0,r:[10,16],steil:2.4,rei:.015,einzel:1,nass:1,neig:1,min:3,nk:38,gl:'wasserachter',wg:'wasserachter',...W5,d:4,rv:12},['#1f7fae','#f2f2f2','#f08a1e'],'Erst Achterbahn, dann Boot: mit Schwung von der Schiene ins Wasserbecken.'),
};
for(const k in NEUNASS)NEUNASS[k].kat='nass';
Object.assign(KAT,NEUFAHRT,NEUBAHN,NEUNASS);for(const k in KAT)KAT[k].k=k;
KAT.wasser.kat=KAT.schwaene.kat='nass';KAT.wasser.n='Baumstammbahn';KAT.wasser.t='Baumstämme im Wasserkanal. Unten wird es nass.';
Object.assign(FORSCH,{
sanft:['karussell','burg','rutsche','tassen','ponys','elefanten','froesche','riesenrad','labyrinth','flugzeuge','autoscooter','spiegel','oldtimer','ballonfahrt','turm','kino','geister','zirkus'],
wild:['flieger','schiff','rotor','express','teppich','tagada','krake','break','fallschirm','scheibe','freifall','rad','hammer','topspin','raketenturm','schleuder','schaukel','propeller','pendel','kettenturm'],
bahn:['kinder','safari','stahl','raupe','maus','holz','parkbahn','mine','dreh','bob','schwing','steh','haenger','motorrad','hybrid','flug','fluegel','sturzflug','hyper','giga'],
nass:['schwaene','wasserspiel','wasser','kanal','stossboote','rohr','floss','jetski','platsch','wasserachter']});
FFREI.nass=2;FNAME.nass='Wasserattraktionen';{const{laden,zoo}=FNAME;delete FNAME.laden;delete FNAME.zoo;Object.assign(FNAME,{laden,zoo})}
/* Ältere Spielstände kennen das neue Angebot noch nicht */
function angebotFrei(){S.forsch.kat.nass??=1;for(const f in FORSCH)FORSCH[f].forEach((k,i)=>{if(S.sand||S.karte==='muster'||i<FFREI[f])S.frei[k]=1})}
