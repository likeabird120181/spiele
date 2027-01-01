'use strict';
/* ───── Laufbahn: Geld, Ruf, Maschinen, Ausbau, Wetter, Dienstplan ───── */
MUSTER.m5.preis=48000;MUSTER.x9.preis=125000;
const AUSBAU={
 auto:{n:'Autopilot',t:['Der Schwebeflug hält genauer','4-Achsen-Regler, steht fast still im Wind','Vollautomatik mit feinster Regelung'],p:[6e3,13e3,24e3]},
 wind:{n:'Seilwinde',t:['75 m Seil, ruhigeres Pendeln','90 m Seil, schnellere Trommel','105 m Seil, Haken fasst leichter'],p:[5e3,11e3,19e3]},
 trieb:{n:'Triebwerk',t:['6 % mehr Leistung','12 % mehr Leistung','18 % mehr Leistung'],p:[7e3,15e3,27e3]},
 med:{n:'Medizin',t:['Behandlung 22 % schneller','44 % schneller, besserer Monitor','66 % schneller, fliegende Intensivstation'],p:[5e3,10e3,18e3]},
 such:{n:'Suchtechnik',t:['Wärmebildkamera','Stärkeres Suchgerät und Scheinwerfer','Suchgerät mit größter Reichweite'],p:[8e3,12e3,18e3]},
 nacht:{n:'Nachtsicht',t:['Nachtsichtbrillen für die Crew'],p:[9e3]},
 depot:{n:'Tanklager',t:['Tanken an allen Hütten und Kliniken'],p:[6e3]},
 schutz:{n:'Wartung',t:['Reparaturen 40 % billiger','Reparaturen 70 % billiger'],p:[4e3,8e3]}};
const WETTER={
 klar:{n:'Klar',w:.18,d:.00002,b:9e3,wi:[1,4],bo:.15},heiter:{n:'Heiter',w:.48,d:.000028,b:9e3,wi:[2,6],bo:.25},wolkig:{n:'Bedeckt',w:.95,d:.00005,b:[2500,2900],wi:[2,7],bo:.3},
 regen:{n:'Regen',w:1,d:.00013,b:[2e3,2400],wi:[4,9],bo:.4,nass:.85,ni:.55},nebel:{n:'Talnebel',w:.3,d:.00004,b:9e3,wi:[0,2],bo:.05,neb:.0042},foehn:{n:'Föhn',w:.3,d:.000012,b:9e3,wi:[12,17],bo:.55,fo:1},
 sturm:{n:'Sturm',w:1,d:.00016,b:[2100,2600],wi:[12,18],bo:.6,nass:1,ni:.9},schnee:{n:'Schneefall',w:1,d:.0003,b:[1900,2400],wi:[2,8],bo:.35,ni:.8,sf:1,win:1}};
const LEER=()=>({v:1,tag:1,geld:9e3,ruf:10,heli:'a3',hat:['a3'],aus:{},schaden:0,stat:{n:0,gerettet:0,sterne:0,tot:0,abst:0},best:{}});
let K=LEER();const KEY='adler1-laufbahn';
const KAR={test:null,stufe:k=>SPIEL.modus==='laufbahn'?(K.aus[k]||0):({auto:1,wind:1,such:1,nacht:1,depot:1}[k]||0),laden(){try{const k=JSON.parse(localStorage.getItem(KEY));if(k?.v){K={...LEER(),...k,stat:{...LEER().stat,...k.stat}};return true}}catch{}return false},sichern(){try{localStorage.setItem(KEY,JSON.stringify(K))}catch{}},
 winter:t=>((t-1)/5|0)%2===1,rang(){const r=K.ruf;return r<20?'Anwärter':r<40?'Bergflieger':r<60?'Einsatzpilot':r<80?'Chefpilot':'Legende der Berge'}};
function wetterSetzen(k,win){const w=WETTER[k],r=a=>Array.isArray(a)?zuf(...a):a;SPIEL.wetter=k;SPIEL.winter=win;WET={wolken:w.w,dunst:w.d,basis:r(w.b),nebel:w.neb||0,nass:win?0:w.nass||0,niederschlag:w.ni||0,schneefall:w.sf||(win&&w.ni)?1:0};if(wolken){wolken.visible=WET.basis<5e3;wolken.position.y=WET.basis+25;wolken.material.uniforms.dg.value=w.w>.9?1.25:.8}WIND={r:zuf(0,2*PI),v:r(w.wi),boe:w.bo,foen:w.fo||0};if(w.fo)WIND.r=PI+zuf(-.3,.3);U.sl.value=win?450:2640;U.wi.value=win?1:0}
function wetterWahl(t,win){const r=Math.random();if(t<2)return'heiter';const L=win?[['klar',.3],['heiter',.2],['wolkig',.15],['schnee',.2],['nebel',.1],['foehn',.05]]:[['klar',.26],['heiter',.26],['wolkig',.14],['regen',.13],['nebel',.08],['foehn',.07],['sturm',t>5?.06:0]];let s=L.reduce((a,b)=>a+b[1],0)*r;for(const[k,p]of L){if((s-=p)<=0)return k}return'heiter'}
const artenFuer=(win,tag)=>Object.keys(ART).filter(k=>ART[k].ab<=tag&&(ART[k].s==='b'||(ART[k].s==='w')===win));
/* ── Ausbildung ── */
const nahP=(x,z,r)=>hyp(F.p.x-x,F.p.z-z)<r,PL=k=>GEO.platz[k];
const KURSE=[
 {n:'Schweben und Landen',t:'Abheben, still stehen, sanft aufsetzen',s:[
  {t:'Halte ↑ gedrückt, bis du 12 Meter über dem Platz bist.',ok:()=>F.ah>12},{t:'Drücke H. Der Schwebeflug hält jetzt deine Position. Warte fünf Sekunden.',ok:()=>F.schweb&&F.gs<1,d:5},
  {t:'Mit W, A, S, D rückst du im Schwebeflug langsam in jede Richtung. Flieg in den gelben Ring.',ort:()=>({x:PL('basis').x+32,z:PL('basis').z+24}),ok:()=>nahP(PL('basis').x+32,PL('basis').z+24,4),d:2},
  {t:'Dreh dich mit ← und → einmal nach Süden (Kurs 180).',ok:()=>Math.abs(wdiff(-F.gier,PI))<.3&&Math.abs(F.wg)<.4},{t:'Zurück zum H in der Platzmitte und mit ↓ sanft aufsetzen.',ort:()=>PL('basis'),ok:()=>F.am&&nahP(PL('basis').x,PL('basis').z,9)}]},
 {n:'Reiseflug und Dachlandung',t:'Tempomat, Anflug, Landung auf der Klinik',s:[
  {t:'Steig auf 60 Meter über Grund.',ok:()=>F.ah>55},{t:'Halte W gedrückt und beschleunige nach Osten auf 130 km/h.',ort:()=>PL('klinik'),ok:()=>F.gs*3.6>125},{t:'Drücke T. Der Tempomat hält Fahrt und Höhe, du lenkst mit A und D.',ok:()=>F.tempo!==null,d:3},
  {t:'Flieg zur Talklinik. Nimm 400 Meter vorher mit S die Fahrt heraus. Der Tempomat geht beim Bremsen mit herunter.',ort:()=>PL('klinik'),ok:()=>nahP(PL('klinik').x,PL('klinik').z,160)&&F.gs<14},{t:'H drücken, über das Dach rücken und mit ↓ auf dem Landeplatz aufsetzen.',ort:()=>PL('klinik'),ok:()=>F.am&&aufPlatz()==='klinik'}]},
 {n:'Rettung mit der Winde',t:'Retter absetzen, Patient aufnehmen',einsatz:'steig1',s:[
  {t:'Flieg zum markierten Übungsplatz neben dem Stützpunkt, 30 Meter über Grund, und drücke H.',ort:()=>E?.ort,ok:()=>E&&nahP(E.ort.x,E.ort.z,22)&&F.schweb&&F.ah>20},{t:'X fährt die Winde mit dem Retter aus.',ok:()=>W.aus},{t:'F lässt ab, R zieht auf. Setz den Retter neben der Person ab. Das kleine Bild zeigt den Blick vom Haken.',ort:()=>E?.ort,ok:()=>TEAM.wo==='patient'||TEAM.wo==='boden'},
  {t:'Der Notarzt behandelt. Wähle Maßnahmen mit den Zifferntasten oder lass ihn machen.',ort:()=>E?.ort,ok:()=>E&&E.pat[0].fertig},{t:'Halte den Haken ruhig über den beiden, bis sie eingehängt sind.',ort:()=>E?.ort,ok:()=>W.art==='doppel'||E?.pat[0].wo==='bord'},{t:'Mit R ganz aufziehen, dann X zum Einfahren.',ok:()=>E&&E.pat[0].wo==='bord'},{t:'Zurück zum Stützpunkt und landen.',ort:()=>PL('basis'),ok:()=>F.am&&aufPlatz()==='basis'}]},
 {n:'Außenlast',t:'Kiste anhängen und absetzen',einsatz:'kiste',s:[
  {t:'Die Kiste steht am Rand des Platzes. Schwebe in 25 Metern Höhe darüber und drücke H.',ort:()=>E?.ort,ok:()=>E&&nahP(E.ort.x,E.ort.z,12)&&F.schweb},{t:'X fährt den Lasthaken aus. Senke ihn mit F auf die Kiste.',ort:()=>E?.ort,ok:()=>W.art==='last'},{t:'Heb mit ↑ langsam an, bis die Kiste 10 Meter über dem Boden hängt.',ok:()=>W.art==='last'&&W.p.y-hoehe(W.p.x,W.p.z)>10},{t:'Bring sie zum gelben Ring und setz sie sanft ab.',ort:()=>E?.lz,ok:()=>E?.lab}]}];
