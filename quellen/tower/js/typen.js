'use strict';
/* ───── Flugzeugmuster und Gesellschaften (alle erfunden). Längen in m, Tempo in m/s ─────
   kl: Wirbelschleppenklasse · L Länge · sp Spannweite · rb Radstand · vn Nase vor dem Bugrad · va Anflug · vr Abheben · weg Startstrecke · br Bremsen */
const TYP={
 s4:{n:'Spatz 4',kz:'SPZ4',kl:'L',L:8.6,sp:11,rb:1.9,vn:1.5,D:1.25,va:36,vr:30,ac:2.1,weg:420,br:1.6,st:5,pax:3,mot:'prop1',geb:60,um:[110,200]},
 b9:{n:'Biene 9',kz:'BIE9',kl:'L',L:14.5,sp:17.6,rb:4.9,vn:2.3,D:1.75,va:50,vr:44,ac:2.3,weg:750,br:1.9,st:9,pax:9,mot:'prop2',geb:110,um:[120,220]},
 t7:{n:'Kranz T70',kz:'KT70',kl:'M',L:27,sp:27,rb:10.7,vn:3.2,D:2.85,va:58,vr:54,ac:2,weg:1100,br:2.1,st:9,pax:70,mot:'prop2h',geb:420,um:[210,290]},
 r9:{n:'Möwe 90',kz:'MW90',kl:'M',L:36,sp:28.7,rb:14.6,vn:4,D:3,va:66,vr:66,ac:2.2,weg:1500,br:2.1,st:13,pax:96,mot:'jet2',geb:560,um:[220,310]},
 f3:{n:'Falke 320',kz:'FA32',kl:'M',L:37.6,sp:35.8,rb:12.7,vn:5,D:4,va:69,vr:72,ac:2.1,weg:1750,br:2.1,st:12,pax:180,mot:'jet2',geb:820,um:[240,340]},
 f4:{n:'Falke 321',kz:'FA21',kl:'M',L:44.5,sp:35.8,rb:16.9,vn:5,D:4,va:71,vr:75,ac:1.95,weg:2050,br:2,st:11,pax:220,mot:'jet2',geb:980,um:[260,360]},
 k5:{n:'Kondor 350',kz:'KO35',kl:'H',L:66.8,sp:60,rb:26,vn:6.5,D:6,va:73,vr:78,ac:1.75,weg:2380,br:1.9,st:10,pax:330,mot:'jet2g',geb:2100,um:[380,500]},
 a8:{n:'Albatros 800',kz:'AB80',kl:'H',L:71,sp:62,rb:27.5,vn:7,D:6.6,va:75,vr:82,ac:1.6,weg:2700,br:1.9,st:8,pax:470,mot:'jet4',geb:2900,um:[420,540]},
 c5:{n:'Kondor 350F',kz:'KO3F',kl:'H',L:66.8,sp:60,rb:26,vn:6.5,D:6,va:74,vr:80,ac:1.65,weg:2400,br:1.9,st:8,pax:0,mot:'jet2g',geb:2300,um:[360,480],fracht:1}};
for(const k in TYP){const t=TYP[k];t.k=k;t.hm=t.L-t.vn-t.rb;t.vt=t.kl==='L'?8:t.kl==='M'?10:8.5}
/* lack: Rumpf, Streifen, Leitwerk, Schrift; m: Zeichen am Leitwerk */
const LINIE={
 ALP:{n:'Alpenflug',ruf:'Alpenflug',lack:['#f4f5f3','#c8102e','#c8102e','#c8102e'],m:'berg',typ:['f3','f4','r9','k5','t7'],w:5},
 SOJ:{n:'Sonnenjet',ruf:'Sonnenjet',lack:['#ffffff','#ff8a00','#ffc400','#e86a00'],m:'sonne',typ:['f3','f4'],w:3},
 NLI:{n:'Nordlicht',ruf:'Nordlicht',lack:['#eef3f6','#0c3b5e','#0c3b5e','#0c3b5e'],m:'bogen',typ:['f3','r9','t7'],w:3},
 TIA:{n:'Tiara',ruf:'Tiara',lack:['#f6f2ea','#6b2a78','#6b2a78','#6b2a78'],m:'krone',typ:['r9','f3'],w:2},
 PLI:{n:'Pfeil Regional',ruf:'Pfeil',lack:['#ffffff','#1b8f5a','#1b8f5a','#11683f'],m:'pfeil',typ:['t7','b9'],w:3},
 MER:{n:'Meridian',ruf:'Meridian',lack:['#f7f7f7','#0a2a6b','#c9a227','#0a2a6b'],m:'kugel',typ:['k5','a8','k5'],w:2},
 OZE:{n:'Ozeania',ruf:'Ozeania',lack:['#e9f6f7','#00838a','#00838a','#005d63'],m:'welle',typ:['a8','k5'],w:1.4},
 KUC:{n:'Kurier Cargo',ruf:'Kurier',lack:['#ffd21f','#b1121b','#b1121b','#b1121b'],m:'blitz',typ:['c5'],w:1,fracht:1}};
const ZIELE={N:['Norderney','Tromsø','Stockholm','Hamburg','Oslo'],O:['Wien','Warschau','Tokio','Istanbul','Delhi'],S:['Rom','Palma','Athen','Kairo','Nizza'],W:['London','Paris','New York','Lissabon','Madrid']};
const ZIFF=['null','eins','zwo','drei','vier','fünf','sechs','sieben','acht','neun'],BUCH={A:'Alpha',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrott',G:'Golf',H:'Hotel',I:'India',J:'Juliett',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-Ray',Y:'Yankee',Z:'Zulu'};
const buchst=s=>[...String(s)].map(c=>c===' '||c==='-'?'':ZIFF[c]||BUCH[c.toUpperCase()]||c).filter(Boolean).join(' ');
