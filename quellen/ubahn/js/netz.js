'use strict';
/* Streckennetz, Fahrstraßen und der daraus gebaute Streckenverlauf */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S01=(a,b,w)=>{const u=clamp((w-a)/(b-a),0,1);return u*u*(3-2*u)};

/* ───── Bahnhöfe ─────
   k: m Mittelbahnsteig, s Seitenbahnsteige · c Leitfarbe · p Lage im Netzplan · l Beschriftung [dx,dy,Anker]
   Bauweise  d Decke: f flach, v Gewölbe, b Ziegelgewölbe, r Fels, h hohe Halle, z Faltdecke, c Kassetten, g Glasdach
             s Stützen: q eckig, o rund, y Gabelstütze, t Baumstütze, a Bogen, n keine · l Licht: s Leisten, g Kugeln, k Kronleuchter, o Ringe
             w Wand: tile, pan, brick, rock, wood, marb, mos · b Boden [r,g,b] · e Besonderheit */
const BHF={
 'Messegelände':{k:'m',c:[226,164,60],p:[390,110],l:[0,-16,'middle'],d:'h',s:'y',l1:'s',w:'pan',b:[214,212,206],e:'kiosk'},
 'Lindenplatz':{k:'s',c:[120,170,96],p:[420,210],l:[-14,5,'end'],d:'z',s:'t',l1:'s',w:'tile',b:[205,208,196],e:'pflanze'},
 'Hauptbahnhof':{k:'m',c:[222,220,210],p:[510,300],l:[0,-22,'middle'],d:'h',s:'o',l1:'o',w:'marb',b:[226,222,214],e:'uhr'},
 'Markthalle':{k:'m',c:[196,72,50],p:[570,360],l:[-14,8,'end'],d:'b',s:'a',l1:'g',w:'brick',b:[190,172,150],e:'stand'},
 'Theaterplatz':{k:'s',c:[140,40,66],p:[630,420],l:[-14,8,'end'],d:'v',s:'n',l1:'k',w:'marb',b:[196,176,160],e:'pflanze'},
 'Alter Hafen':{k:'m',c:[60,120,150],p:[720,420],l:[0,24,'middle'],d:'v',s:'y',l1:'s',w:'metal',b:[186,194,198],e:'anker'},
 'Flusswiesen':{k:'s',c:[110,160,150],p:[290,520],l:[14,5,'start'],d:'z',s:'n',l1:'s',w:'tile',b:[198,206,200],e:'pflanze'},
 'Gerberviertel':{k:'s',c:[170,110,70],p:[370,440],l:[14,24,'start'],d:'b',s:'n',l1:'g',w:'brick',b:[196,180,160],e:'pflanze'},
 'Universität':{k:'m',c:[210,190,150],p:[600,210],l:[14,20,'start'],d:'c',s:'q',l1:'s',w:'wood',b:[208,198,182],e:'globus'},
 'Sternwarte':{k:'m',c:[44,60,120],p:[660,150],l:[-12,-10,'end'],d:'v',s:'n',l1:'o',w:'mos',b:[120,126,150],e:'globus'},
 'Steinbruch':{k:'s',c:[190,176,150],p:[730,150],l:[0,24,'middle'],d:'r',s:'n',l1:'s',w:'rock',b:[186,182,174],e:'pflanze'},
 'Klinikum':{k:'m',c:[190,220,214],p:[800,150],l:[-4,-15,'middle'],d:'f',s:'o',l1:'s',w:'tile',b:[222,226,222],e:'pflanze'},
 'Höhenpark':{k:'s',c:[100,150,80],p:[860,90],l:[-12,-6,'end'],d:'g',s:'t',l1:'s',w:'tile',b:[200,204,190],e:'pflanze'},
 'Kammweg':{k:'m',c:[206,120,60],p:[940,90],l:[0,-15,'middle'],d:'r',s:'n',l1:'g',w:'rock',b:[190,172,152],e:'pflanze'},
 'Seebad':{k:'s',c:[90,150,190],p:[50,300],l:[0,25,'middle'],d:'g',s:'n',l1:'s',w:'tile',b:[226,216,190],e:'pflanze'},
 'Fischersiedlung':{k:'m',c:[200,90,70],p:[95,255],l:[16,19,'start'],d:'z',s:'q',l1:'s',w:'wood',b:[190,196,196],e:'anker'},
 'Gartenstadt':{k:'s',c:[120,160,90],p:[180,230],l:[14,20,'start'],d:'f',s:'t',l1:'g',w:'tile',b:[206,204,190],e:'pflanze'},
 'Viaduktstraße':{k:'m',c:[170,90,70],p:[250,300],l:[-6,25,'end'],d:'b',s:'a',l1:'s',w:'brick',b:[196,186,176],e:'kiosk'},
 'Güterbahnhof':{k:'m',c:[150,90,60],p:[330,300],l:[0,-15,'middle'],d:'h',s:'q',l1:'s',w:'metal',b:[176,174,170],e:'kiosk'},
 'Nordtor':{k:'s',c:[90,120,150],p:[420,300],l:[-2,25,'middle'],d:'c',s:'n',l1:'s',w:'marb',b:[206,206,204],e:'pflanze'},
 'Opernhaus':{k:'m',c:[150,30,46],p:[610,300],l:[4,-15,'middle'],d:'v',s:'o',l1:'k',w:'marb',b:[216,196,170],e:'uhr'},
 'Südring':{k:'s',c:[230,150,50],p:[700,300],l:[4,-15,'middle'],d:'z',s:'n',l1:'o',w:'mos',b:[206,190,166],e:'pflanze'},
 'Brauerei':{k:'s',c:[190,130,50],p:[790,300],l:[14,20,'start'],d:'b',s:'n',l1:'g',w:'brick',b:[184,164,140],e:'kessel'},
 'Technikpark':{k:'m',c:[120,170,200],p:[850,240],l:[-14,2,'end'],d:'c',s:'y',l1:'o',w:'metal',b:[176,184,192],e:'kiosk'},
 'Waldrand':{k:'s',c:[90,130,80],p:[915,240],l:[12,-10,'start'],d:'f',s:'t',l1:'s',w:'wood',b:[190,184,166],e:'pflanze'},
 'Flughafen':{k:'m',c:[220,226,232],p:[960,285],l:[4,25,'middle'],d:'h',s:'y',l1:'s',w:'pan',b:[230,232,234],e:'uhr'},
 'Rosenfeld':{k:'s',c:[200,80,110],p:[110,160],l:[0,-15,'middle'],d:'v',s:'n',l1:'g',w:'tile',b:[214,200,196],e:'pflanze'},
 'Zoo':{k:'m',c:[222,170,70],p:[230,180],l:[-14,2,'end'],d:'r',s:'t',l1:'g',w:'rock',b:[198,186,156],e:'pflanze'},
 'Stadion':{k:'s',c:[40,140,80],p:[300,110],l:[-8,-13,'middle'],d:'h',s:'n',l1:'s',w:'pan',b:[200,204,200],e:'kiosk'},
 'Nordpark':{k:'m',c:[80,150,130],p:[500,110],l:[0,-15,'middle'],d:'g',s:'t',l1:'s',w:'tile',b:[206,212,204],e:'pflanze'},
 'Botanischer Garten':{k:'s',c:[60,140,70],p:[715,210],l:[0,-13,'middle'],d:'g',s:'t',l1:'s',w:'mos',b:[198,204,184],e:'pflanze'},
 'Glashütte':{k:'m',c:[60,160,190],p:[890,175],l:[14,5,'start'],d:'v',s:'n',l1:'o',w:'glas',b:[196,206,212],e:'globus'},
 'Containerhafen':{k:'s',c:[200,80,40],p:[630,510],l:[14,16,'start'],d:'f',s:'q',l1:'s',w:'metal',b:[180,180,178],e:'anker'},
 'Speicherstadt':{k:'m',c:[164,70,50],p:[790,390],l:[14,8,'start'],d:'b',s:'a',l1:'g',w:'brick',b:[186,170,156],e:'stand'},
 'Stadtpark':{k:'s',c:[140,180,90],p:[530,440],l:[0,25,'middle'],d:'z',s:'t',l1:'s',w:'mos',b:[204,204,184],e:'pflanze'},
 'Alte Mühle':{k:'s',c:[150,120,84],p:[290,440],l:[-12,18,'end'],d:'b',s:'n',l1:'g',w:'wood',b:[196,180,156],e:'pflanze'}};

/* ───── Linien. Abschnitt: [Länge m, Radius m (+ rechts, − links, 0 gerade), Neigung ‰, Bauart]
   Bauart: R Rechtecktunnel, T Röhre, B alter Ziegeltunnel, F Felstunnel, O offen, V Viadukt, H offen am Hafen
   en: angefahrene Bahnhofsköpfe je Abschnitt, falls nicht „b nach a“ ───── */
const LINES=[
{id:'U1',c:'#d8232a',v:60,nm:'Stadtlinie',p:['Messegelände','Lindenplatz','Hauptbahnhof','Markthalle','Theaterplatz','Alter Hafen'],
 se:[[[120,0,0],[180,300,-18],[200,0,-30],[160,-250,10]],
 [[150,-400,20],[220,0,32,'B'],[180,220,0,'B'],[120,0,-15]],
 [[140,180,-28,'T'],[240,0,-35,'T'],[200,-300,20,'T']],
 [[200,0,30,'B'],[160,-200,12,'B'],[140,350,-20]],
 [[160,0,-38],[260,260,-25],[220,0,0],[180,-320,30]]],wp:{0:[[390,180]]}},
{id:'U2',c:'#1c6fd1',v:70,nm:'Berglinie',p:['Flusswiesen','Gerberviertel','Hauptbahnhof','Universität','Sternwarte','Steinbruch','Klinikum','Höhenpark','Kammweg'],
 se:[[[220,0,0],[200,400,-20],[180,0,-40],[160,-300,-12]],
 [[260,0,-42,'T'],[180,350,0,'T'],[280,0,38,'T']],
 [[180,-200,25,'B'],[240,0,45,'B'],[160,260,15]],
 [[200,0,48,'T'],[260,-220,48,'T'],[200,180,30,'T']],
 [[160,0,-35,'F'],[240,300,-45,'F'],[200,-250,-10,'F']],
 [[180,-180,20],[260,0,48,'O'],[240,220,40,'V'],[160,0,10]],
 [[200,-280,-20,'F'],[300,0,35,'F'],[220,200,48,'F']],
 [[180,-160,40,'F'],[260,0,48,'F'],[200,300,-30]]]},
{id:'U3',c:'#e57b00',v:80,nm:'Querlinie',p:['Seebad','Fischersiedlung','Gartenstadt','Viaduktstraße','Güterbahnhof','Nordtor','Hauptbahnhof','Opernhaus','Südring','Brauerei','Technikpark','Waldrand','Flughafen'],
 se:[[[300,0,0,'T'],[350,600,8,'T'],[250,0,-5]],
 [[250,-400,15],[400,0,25,'V'],[350,500,0,'V'],[250,0,-25]],
 [[300,-350,10],[300,0,-10],[280,450,0]],
 [[260,0,30,'T'],[420,-450,0,'T'],[240,0,-30,'T'],[200,300,-35],[220,0,-38]],
 [[240,250,-20],[400,0,-8],[220,-300,28]],
 [[200,0,-40,'T'],[380,400,-25,'T'],[260,0,35,'T']],
 [[200,-180,30,'B'],[300,0,-32,'B'],[200,240,0]],
 [[260,0,-40,'T'],[300,-350,10,'T'],[280,0,38,'T']],
 [[240,300,0],[420,0,20],[260,-400,-15]],
 [[300,0,-35,'T'],[400,500,0,'T'],[300,0,40,'T']],
 [[240,-260,30],[200,0,38],[300,0,10],[350,400,-20]],
 [[400,0,-12,'T'],[450,-600,15,'T'],[350,0,-30,'T'],[300,350,-35]]],wp:{0:[[95,255]],1:[[120,230]]}},
{id:'U4',c:'#1f8f4d',v:70,nm:'Nordbogen',p:['Rosenfeld','Gartenstadt','Zoo','Stadion','Messegelände','Nordpark','Universität','Botanischer Garten','Klinikum','Glashütte','Technikpark'],
 en:{9:['b','b']},
 se:[[[220,350,-15],[260,0,-30],[200,-280,12]],
 [[180,-240,25],[260,0,30,'F'],[220,300,-10,'F']],
 [[240,0,-28,'T'],[320,420,0,'T'],[220,0,26,'T']],
 [[200,-300,18],[280,0,-24],[180,260,0]],
 [[220,260,-36,'T'],[300,0,-10,'T'],[240,-350,30,'T']],
 [[180,300,-22],[260,0,34,'B'],[200,-220,16,'B']],
 [[220,0,40,'T'],[280,-320,24,'T'],[200,0,-12,'T']],
 [[180,240,30,'F'],[260,0,42,'F'],[200,-300,10,'F']],
 [[240,0,-40],[260,300,-46],[220,0,-20]],
 [[260,-260,-32,'T'],[300,0,-38,'T'],[200,200,14,'T']]],wp:{0:[[110,160]],5:[[500,110]],7:[[740,210]],8:[[865,150]],9:[[890,200]]}},
{id:'U5',c:'#8a3f9e',v:60,nm:'Hafenlinie',p:['Containerhafen','Alter Hafen','Speicherstadt','Südring','Stadtpark','Gerberviertel','Alte Mühle','Güterbahnhof'],
 en:{2:['b','b'],3:['a','a'],4:['b','b'],5:['a','a']},
 se:[[[160,0,20],[300,0,0,'H'],[200,350,-34],[180,0,-30]],
 [[200,250,-44,'T'],[340,0,0,'U'],[220,-300,42,'T']],
 [[180,-220,28,'B'],[240,0,20,'B'],[200,260,-14]],
 [[240,300,-38,'T'],[320,0,-12,'T'],[260,-280,30,'T']],
 [[200,-260,-18],[260,0,24],[180,300,10]],
 [[180,200,-26,'B'],[220,0,-34,'B'],[200,-240,18]],
 [[220,320,32],[280,0,38,'F'],[200,-260,-20,'F']]],wp:{0:[[720,420]],1:[[760,420]],3:[[560,440]],6:[[270,420],[270,360]]}}];
const LINE=id=>LINES.find(l=>l.id===id);

/* Kanten: jeder Gleisabschnitt gehört genau einer Linie. Jeder Bahnhof hat zwei Köpfe, a und b */
const EDGE=[],ENDS={};
LINES.forEach(L=>L.se.forEach((se,i)=>{const[ea,eb]=L.en?.[i]||['b','a'],A=L.p[i],B=L.p[i+1],pl=[BHF[A].p,...(L.wp?.[i]||[]),BHF[B].p],e={i:EDGE.length,L,A,B,ea,eb,se,pl:pl.filter((q,j)=>!j||q[0]!==pl[j-1][0]||q[1]!==pl[j-1][1])};EDGE.push(e);(ENDS[A+ea]||=[]).push(e);(ENDS[B+eb]||=[]).push(e)}));
const farEnd=(e,s,x)=>e.A===s&&e.ea===x?[e.B,e.eb]:[e.A,e.ea],other=x=>x==='a'?'b':'a';
// Reihenfolge der Strecken an einem Bahnhofskopf von links nach rechts, wie sie im Netzplan liegen
for(const s in BHF){const dir=(e,x)=>{const p=e.A===s&&e.ea===x?e.pl:[...e.pl].reverse(),a=p[1][0]-p[0][0],b=p[1][1]-p[0][1],l=Math.hypot(a,b)||1;return[a/l,b/l]},mean=x=>(ENDS[s+x]||[]).map(e=>dir(e,x)).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]);
  for(const x of['a','b']){const E=ENDS[s+x];if(!E||E.length<2)continue;const o=mean(other(x)),m=mean(x),h=ENDS[s+other(x)]?[m[0]-o[0],m[1]-o[1]]:m,an=e=>{const d=dir(e,x);return Math.atan2(h[0]*d[1]-h[1]*d[0],h[0]*d[0]+h[1]*d[1])};E.sort((a,b)=>an(a)-an(b))}}
/* Bauform der Verzweigungen: o Überwerfung (Brücke), u Unterwerfung (Trog), x niveaugleiche Kreuzung */
const JV={'Hauptbahnhofa':'o','Hauptbahnhofb':'u','Gartenstadta':'x','Gartenstadtb':'o','Messegeländeb':'x','Universitäta':'o','Universitätb':'x','Klinikuma':'u','Klinikumb':'o','Technikparkb':'x','Südringa':'o','Südringb':'x','Alter Hafena':'x','Gerberviertela':'u','Gerberviertelb':'o','Güterbahnhofa':'x'},JLEN={o:350,u:240,x:180,b:486,t:486};
// b und t: unser Gleis selbst fährt über die Brücke oder durch die Unterführung, das Zweiggleis quert auf der alten Höhe
const OWN=j=>j.v==='b'||j.v==='t',LEV=j=>j.v==='x'||OWN(j);
/* Viergleisiger Hauptbahnhof: Gleise 1 und 2 für die U1, Gleise 3 und 4 für U2 und U3. An jedem Kopf bleibt eine Weichenverbindung */
const HBF='Hauptbahnhof',grp=L=>L.id==='U1'?1:2;
/* Abstellanlagen liegen fest im Netz. sg: Seite der Anschlussweichen, vom Bahnhof aus gesehen (+ rechts) · d Lage im Netzplan
   An freien Linienenden liegen sie geradeaus, sonst zweigen sie über Weichen vom Bahnhofskopf ab. Im Hauptbahnhof liegen sie zwischen den Gleispaaren */
const YARDS={'Flusswiesena':{d:[0,32]},'Kammwegb':{d:[36,0]},'Seebada':{d:[-34,0]},'Flughafenb':{d:[32,0]},'Rosenfelda':{d:[0,34]},'Containerhafena':{d:[0,34]},
 'Messegeländea':{sg:-1,d:[-24,26]},'Alter Hafenb':{sg:-1,d:[22,-26]},'Technikparka':{sg:-1,d:[4,36]},'Güterbahnhofb':{sg:1,d:[24,28]},'Alte Mühleb':{sg:1,d:[14,-32]},'Stadiona':{sg:-1,d:[4,34]},
 'Universitätb':{sg:-1,d:[4,-34]},'Südringb':{sg:1,d:[10,34]},'Hauptbahnhofa':{d:[-76,-21]},'Hauptbahnhofb':{d:[50,20]}};
const YL={id:'Y',kz:'Abst.',nm:'Abstellanlage',c:'#5f8aa3'};
/* Verzweigungen an einem Bahnhofskopf, vom Bahnhof nach außen gezählt. f 1: Weichen zweigen nach außen ab, −1: sie zweigen zum Bahnhof hin ab
   Geradeaus liegt die Linie mit der kleinsten Nummer, alle anderen fahren über den Bogen (dv). e fehlt: Fahrt von oder zu der Abstellanlage */
function splits(s,x,e,g){const hb=s===HBF,E=ENDS[s+x]||[],r=[],on=k=>E.filter(q=>grp(q.L)===k).map(q=>q.L),own=hb?on(g):E.map(q=>q.L),m=hb?((g===1)===(x==='b')?1:-1):YARDS[s+x]?.sg||1;
  if(!e)return own.length?[{sg:-m,v:'x',o:own,me:[YL],dv:true,f:1,y:1}]:[];
  if(YARDS[s+x])r.push({sg:m,v:'x',o:[YL],me:own,dv:false,f:1,y:1});
  if(!hb){const dv=e.L!==[...own].sort((a,b)=>LINES.indexOf(a)-LINES.indexOf(b))[0];return[...r,...split0(s,x,e).map(j=>({...j,dv,f:1}))]}
  // Zwischen den beiden Gleispaaren liegt an jedem Kopf eine Weichenverbindung in beide Richtungen: erst zweigt eine ab, dann mündet die andere ein
  const X=g!==grp(e.L),t=X?3-g:g,ot=on(3-g);r.push({sg:X?-m:m,v:JV[s+x],o:X?own:ot,me:X?ot:own,dv:X,f:1},{sg:-m,v:'x',o:ot,me:own,dv:X,f:-1,nc:1});
  if(t===2){const q=E.find(q=>q!==e&&grp(q.L)===2);r.push({sg:E.indexOf(q)<E.indexOf(e)?-1:1,v:JV[s+x],o:[q.L],me:[e.L],dv:e.L.id!=='U2',f:1})}
  return r}
function split0(s,x,e){const E=ENDS[s+x]||[],m=E.indexOf(e),v=JV[s+x]||'o',ids=a=>a.map(q=>q.L);if(E.length<2)return[];
  if(E.length===2)return[{sg:m?-1:1,v:v[0],o:ids([E[1-m]]),me:[e.L]}];
  return m===2?[{sg:-1,v:v[0],o:ids([E[0],E[1]]),me:[e.L]}]:[{sg:1,v:v[0],o:ids([E[2]]),me:ids([E[0],E[1]])},{sg:m?-1:1,v:v[1],o:ids([E[1-m]]),me:[e.L]}]}

/* ───── Fahrstraße: Liste von Bahnhöfen. Durch einen Bahnhof geht es immer geradeaus, von einem Kopf zum anderen ───── */
const between=(a,b)=>EDGE.find(e=>e.A===a&&e.B===b||e.A===b&&e.B===a);
const exitEnd=(a,b)=>{const e=between(a,b);return e.A===a?e.ea:e.eb},entryEnd=(a,b)=>exitEnd(b,a);
const MAXH=36;
function pathTo(p,to){const from=p[p.length-1],q=[],seen=new Set();if(from===to)return null;
  for(const x of p.length>1?[other(entryEnd(p[p.length-2],from))]:['a','b'])q.push([from,x,[]]);
  while(q.length){const[s,x,w]=q.shift();for(const e of ENDS[s+x]||[]){const[t,y]=farEnd(e,s,x),k=t+y,n=[...w,t];if(t===to)return n;if(seen.has(k))continue;seen.add(k);q.push([t,other(y),n])}}return null}
/* Leerfahrt zur nächsten Abstellanlage, falls am Endbahnhof keine liegt: durchfahrene Bahnhöfe hinter dem Kopf x */
function leer(s,x){const q=[[s,x,[]]],seen=new Set();while(q.length){const[a,h,w]=q.shift();if(YARDS[a+h])return w;for(const e of ENDS[a+h]||[]){const[t,y]=farEnd(e,a,h),k=t+other(y);if(!seen.has(k)){seen.add(k);q.push([t,other(y),[...w,t]])}}}return[]}
// Hängt die Leerfahrten vorn (nur bei neuer Fahrt) und hinten an. l0, l1: Zahl der leer durchfahrenen Bahnhöfe
function mitLeer(R,vorn=true){const p=R.p,n=p.length-1,A=vorn?leer(p[0],other(exitEnd(p[0],p[1]))).reverse():[],B=n?leer(p[n],other(entryEnd(p[n-1],p[n]))):[],l0=vorn?A.length:R.l0||0;
  return{...R,p:[...A,...p,...B],x:[...A.map((_,i)=>i),...(R.x||[]).map(i=>i+A.length),...B.map((_,i)=>A.length+n+1+i)],l0,l1:B.length}}
const BNR=Object.keys(BHF),linien=s=>LINES.filter(L=>L.p.includes(s));
const validPath=p=>Array.isArray(p)&&p.length>1&&p.length<=MAXH&&p.every((s,i)=>BHF[s]&&(!i||between(p[i-1],s))&&(i<2||exitEnd(p[i-1],s)===other(entryEnd(p[i-2],p[i-1]))));

const YARD=250,ZU=90,LEN=114,CARS=6,CAR=19,SL=160;
const curveV=(r,v)=>{r=Math.abs(r);return!r?v:Math.min(v,r<=165?45:r<=200?50:r<=260?60:r<=350?70:80)};
function blur(a,w){const n=a.length,p=new Float64Array(n+1),o=new Float64Array(n),h=w>>1;for(let i=0;i<n;i++)p[i+1]=p[i]+a[i];for(let i=0;i<n;i++){const l=Math.max(0,i-h),r=Math.min(n,i+h+1);o[i]=(p[r]-p[l])/(r-l)}return o}
/* T: 0 Rechteck, 1 Röhre, 2 offen, 3 Station, 4 Abstellanlage, 5 Verzweigung, 6 Ziegel, 7 Fels, 8 Unterwasserröhre */
const TT={R:0,T:1,O:2,V:2,H:2,S:3,Y:4,J:5,B:6,F:7,U:8},twin=t=>t===1||t===8;
function world(R){
  const els=[],st=[],jn=[],ed=[];let s=0;const add=(l,r,g,t,v,c=0)=>{const e={s,l,r,g,t,v,c};els.push(e);s+=l;return e};
  const JM=v=>v==='x'?180:486,jadd=(J0,dir,at0,v)=>{const dU=dir*J0.f,J=dU*J0.sg>0&&J0.v!=='x'?{...J0,v:J0.v==='o'?'b':'t'}:J0,l=JLEN[J.v],pad=JM(J0.v)-l,V=J0.y&&!J0.dv?v:Math.min(v,60);if(pad&&dir<0)add(pad,0,0,'R',v);const s0=s;if(OWN(J)){const g=J.v==='b'?38:-38,q=[[80,0],[150,g],[70,0],[150,-g],[36,0]];for(const[d,h]of dU>0?q:q.reverse().map(e=>[e[0],-e[1]]))add(d,0,h,'J',V)}else add(l,0,0,'J',V);jn.push({...J,dU,s0,s1:s0+l,JL:l,at:at0});if(pad&&dir>0)add(pad,0,0,'R',v)};
  // Kopf eines Bahnhofs: Verzweigungen in fester Reihenfolge, in beiden Richtungen gleich lang
  const kopf=(l,dir,n,v,z)=>{if(!l.length)return;add(dir>0?80:z,0,0,'R',v);(dir>0?l:[...l].reverse()).forEach((j,k)=>{if(k)add(65,0,0,'R',v);jadd(j,dir,n,v)});add(dir>0?z:80,0,0,'R',v)};
  add(YARD,0,0,'Y',25);
  R.p.forEach((n,i)=>{const q=BHF[n],nx=R.p[i+1],E=nx&&between(n,nx),pv=i&&between(R.p[i-1],n),v=(E||pv).L.v,g=n===HBF?grp((pv||E).L):0,ein=pv?entryEnd(R.p[i-1],n):other(exitEnd(n,nx));const yx=i?other(ein):ein;if(!i){const l=splits(n,ein,null,g);if(l.length)kopf(l,-1,n,40,ZU);else add(ZU,0,0,'R',40)}st.push({n,g,ein,nb:g?((g===1)===(ein==='a')?1:-1):0,k:q.k,c:q.c,q,es:s,p0:s+15,p1:s+145,os:s+17,stop:s+143,gi:i,pass:(R.x||[]).includes(i)});add(SL,0,0,'S',v);
    if(!E){const l=splits(n,yx,null,g);if(l.length)kopf(l,1,n,40,ZU);else add(ZU,0,0,'R',40);return}const fw=E.A===n&&E.ea===exitEnd(n,nx),x0=fw?E.ea:E.eb,x1=fw?E.eb:E.ea,a=splits(n,x0,E,g),b=splits(nx,x1,E,grp(E.L)),s0=s;
    kopf(a,1,n,v,60);const ca=s;
    (fw?E.se:[...E.se].reverse().map(e=>[e[0],-e[1],-e[2],e[3]])).forEach((e,k,q)=>add(e[0],e[1],e[2],e[3]||'R',curveV(e[1],v),(E.i*3+(fw?k:q.length-1-k))%4));const cb=s;
    kopf(b,-1,nx,v,60);ed.push({a:s0,b:s,ca,cb,fw,E,L:E.L})});
  add(YARD,0,0,'Y',25);
  const N=s,k=new Float64Array(N+1),g=new Float64Array(N+1),V=new Float32Array(N+1),T=new Uint8Array(N+1),of=new Float64Array(N+1).fill(-4.2),gh=new Float64Array(N+1),co=new Uint8Array(N+1),hb=new Uint8Array(N+1);
  els.forEach((e,n)=>{for(let i=e.s;i<e.s+e.l;i++){k[i]=e.r?1/e.r:0;g[i]=e.g/1000;V[i]=e.v;T[i]=TT[e.t];gh[i]=e.t==='V'?-9:e.t==='H'?-2.6:-.4;co[i]=e.c;hb[i]=e.t==='H'?1:0;if(twin(T[i]))of[i]=-11.5}});V[N]=V[N-1];T[N]=T[N-1];gh[N]=gh[N-1];of[N]=of[N-1];
  for(const j of jn)if(j.dv)for(let w=0;w<=85;w++)V[Math.round(js(j,w))]=Math.min(V[Math.round(js(j,w))],45);
  for(const q of st){for(let i=0;i<15;i++){T[q.es+i]=T[q.es-1];T[q.es+SL-1-i]=T[q.es+SL]}
    if(T[q.es+3]===2)for(let i=0;i<15;i++)T[q.es+i]=0;if(T[q.es+SL-3]===2)for(let i=0;i<15;i++)T[q.es+SL-1-i]=0;
    for(let i=q.es-45;i<q.es+SL+45;i++)of[i]=q.k==='m'?-11.5:-4.2}
  // Seitenbahnsteig neben Röhre: erst gemeinsamer Tunnel, dann laufen die Gleise in zwei Röhren auseinander
  for(const q of st)if(q.k==='s'){for(let i=0;i<=100;i++){const a=q.es+14-i,b=q.es+145+i;if(T[a]===1)T[a]=0;if(T[b]===1)T[b]=0}}
  const g2=gh.slice();let last=-1e9;for(let i=0;i<=N;i++){if(T[i]!==2)last=i;if(i-last<75)g2[i]=7}last=1e9;for(let i=N;i>=0;i--){if(T[i]!==2)last=i;if(last-i<75)g2[i]=7}
  const W={R,L:{id:R.id,c:R.c,nm:R.nm},N,ys:170,ye:N-36,els,st,ha:st.filter(q=>!q.pass),jn,ed,K:blur(k,50),V,T,OF:blur(of,60),GH:blur(g2,130),col:co,hb};
  // Abzweigende Fahrt: unser Gleis schwenkt über den Weichenbogen, das andere bleibt geradeaus liegen
  {const kx=new Float64Array(N+1);for(const j of jn)if(j.dv)for(let w=10;w<75;w++)kx[Math.round(js(j,w))]-=j.dU*j.sg*4.7*6/4225*(1-2*(w+.5-10)/65);const b=blur(kx,15);for(let i=0;i<=N;i++)W.K[i]+=b[i]}
  const G=blur(g,70),X=W.X=new Float64Array(N+1),Y=W.Y=new Float64Array(N+1),Z=W.Z=new Float64Array(N+1),H=W.H=new Float64Array(N+1);W.G=G;
  for(let i=1;i<=N;i++){H[i]=H[i-1]+W.K[i-1];const h=(H[i]+H[i-1])/2;X[i]=X[i-1]+Math.sin(h);Z[i]=Z[i-1]-Math.cos(h);Y[i]=Y[i-1]+G[i-1]}
  // B: Höhe der übrigen Gleise über unserem, wo wir selbst auf der Brücke oder im Trog fahren
  const B=W.B=new Float32Array(N+1);for(const j of jn)if(OWN(j))for(let i=j.s0;i<=j.s1;i++)B[i]=Y[j.s0]-Y[i];
  // Signale: Einfahrt, Ausfahrt, dazwischen Blocksignale, nie mitten in einer Verzweigung
  const ha=W.ha;ha.forEach((q,i)=>q.hi=i);W.zi=ha[ha.length-1].gi;
  const sg=[{s:185,t:'y'},{s:st[0].es-40,t:'e'},{s:N-30,t:'z'}],free=x=>{const j=jn.find(j=>x>j.s0-6&&x<j.s1+6);return j?(x-j.s0<j.s1-x?j.s0-8:j.s1+8):x};
  st.forEach((q,i)=>{if(i){const a=st[i-1].es+150,b=q.es-40,n=Math.floor((b-a)/520);let l=a;for(let m=1;m<n;m++){const x=free(Math.round((a+(b-a)*m/n)/5)*5);if(x-l>260&&b-x>260){sg.push({s:x,t:'b'});l=x}}sg.push({s:b,t:'e'})}sg.push(q.pass?{s:q.es+150,t:'b'}:{s:q.es+150,t:'a',i:q.hi})});
  // Kreuzungen, auf denen ein Zug vom Zweiggleis unser Gleis quert. p = deckendes Signal, h = Halteplatz des querenden Zuges, c = Ende des Gefahrraums
  const cr=W.cr=jn.filter(j=>!j.y&&!j.nc&&LEV(j)&&j.dU*j.sg>0).map(j=>{const o=j.dU>0,q=o?st.filter(q=>q.es<j.s0).pop():st.find(q=>q.es>j.s0),hp=o?j.s0+j.JL+48:j.s1+12;
    return{j,q,o,free:OWN(j),h:!o&&hp+LEN>q.es?q.os:hp,c:o?j.s0+122:j.s1-48,p:OWN(j)?j.s0:o?(q.pass?q.es-40:q.es+150):j.s0-10}});
  for(const c of cr)if(!c.o&&!c.free){for(let i=sg.length-1;i>=0;i--)if(sg[i].t==='b'&&Math.abs(sg[i].s-c.p)<250)sg.splice(i,1);sg.push({s:c.p,t:'k'})}
  W.sg=sg.sort((a,b)=>a.s-b.s);for(const g of W.sg){const l=cr.filter(c=>!c.free&&c.p===g.s);if(l.length)g.x=l}
  // Langsamfahrstellen bis 45 km/h: das Signal davor kündigt sie grün-gelb an. Fehlt eines im passenden Abstand, steht dort ein Vorsignal (v), das nie Halt zeigt
  {const ls=[];for(let i=st[0].es;i<=N;i++)if(V[i]<=45&&V[i-1]>45)ls.push(i);
    for(const z of ls)if(!W.sg.some(g=>z-g.s>=150&&z-g.s<=700)){const x=free(z-300);if(!st.some(q=>x>q.es-60&&x<q.es+175)&&z-x>=150&&!W.sg.some(g=>Math.abs(g.s-x)<60))W.sg.push({s:x,t:'v'})}
    W.sg.sort((a,b)=>a.s-b.s);W.sg.forEach((g,i)=>{const n=W.sg[i+1]?.s??N,z=ls.find(z=>z>g.s&&(z<=n||z-n<250));if(z&&z-g.s<1200)g.lf=V[z]})}
  // Stoßstellen der Weichen: Zungenspitze und Herzstück, dazu die Weichen der Abstellanlagen
  W.kl=[205,240,N-240,N-205,...jn.flatMap(j=>[8,38,...(OWN(j)?[196,226]:[])].map(w=>js(j,w)))].sort((a,b)=>a-b);
  // Fahrplan aus idealer Fahrt
  const cap=new Float64Array(N+1);for(let i=0;i<=N;i++){let m=99;for(let j=Math.max(0,i-LEN);j<=i;j+=6)m=Math.min(m,V[j]);cap[i]=m/3.6}
  W.dep=[];W.arr=[];W.run=[];
  const TP=new Float32Array(N+1),run=(a,b,t0)=>{const v=new Float64Array(b-a+1);for(let j=1;j<=b-a;j++){const u=v[j-1],ac=Math.min(1,14/Math.max(u,1))-9.81*G[a+j]*.8;v[j]=Math.min(cap[a+j],Math.sqrt(u*u+2*Math.max(ac,.12)))}v[b-a]=0;for(let j=b-a-1;j>=0;j--)v[j]=Math.min(v[j],Math.sqrt(v[j+1]**2+1.4));
    let t=0;for(let j=0;j<b-a;j++){t+=2/Math.max(.3,v[j]+v[j+1]);TP[a+j+1]=t0+5+t*1.09}return t*1.09+9},r5=x=>Math.round(x/5)*5;
  ha.forEach((q,i)=>{W.run[i]=run(i?ha[i-1].stop:W.ys,q.stop,i?W.dep[i-1]:10);W.arr[i]=r5((i?W.dep[i-1]:10)+W.run[i]);W.dep[i]=W.arr[i]+(i?25:R.ev?55:30)});W.yarr=r5(W.dep[ha.length-1]+run(ha[ha.length-1].stop,W.ye,W.dep[ha.length-1]));
  for(const c of cr)c.t=c.o&&!c.q.pass?W.dep[c.q.hi]+8:TP[c.p];
  return W}
/* Lage der Zweiggleise in einer Verzweigung. w läuft vom Bahnhof weg, Z nach der Zweigseite.
   N zweigt neben uns ab, F muss auf die andere Seite: über die Brücke, durch den Trog oder niveaugleich */
const jw=(j,s)=>j.dU>0?s-j.s0:j.s1-s,js=(j,w)=>j.dU>0?j.s0+w:j.s1-w,jx=(j,Z)=>j.dU*j.sg*Z-2.1;
const jbend=(j,w)=>w>j.JL?.0024*(w-j.JL)**2:0;
const jN=(j,w)=>OWN(j)?2.1+4.7*S01(6,60,w)+4.1*S01(170,290,w)+jbend(j,w):j.v==='x'?2.1+4.6*S01(15,80,w)+4.2*S01(75,170,w)+jbend(j,w):2.1+4.7*S01(10,75,w)+2.2*S01(j.JL-130,j.JL-5,w)+jbend(j,w);
const jF=(j,w)=>OWN(j)?-2.1+8.7*S01(195,335,w)+jbend(j,w):j.v==='x'?-2.1+8.7*S01(20,150,w)+jbend(j,w):-2.1-4.7*S01(10,75,w)+(j.v==='o'?14.4*S01(195,325,w)+jbend(j,w):-jbend(j,w));
const jY=(j,w)=>j.v==='o'?5.7*S01(60,222,w):j.v==='u'?-5.7*S01(58,236,w):0;
/* Zweites Gleispaar im Hauptbahnhof: Lage, Bahnsteig und Züge nach festem Takt */
const nbT=q=>q.nb>0?[{x:4.3,d:-1},{x:15.8,d:1}]:[{x:-15.8,d:1},{x:-27.3,d:-1}],nbP=q=>q.nb>0?[14.18,5.92]:[-17.42,-25.68],nbM=q=>q.nb>0?10.05:-21.55;
const gleis=(q,nb,re)=>{const i=((q.nb>0)===nb?2:0)+(re?1:0);return q.ein==='a'?i+1:4-i};
function nbTrain(q,k,t){const z=nbT(q)[k],P=k?210:175,u0=t+(k?150:95),c=Math.floor(u0/P),u=u0-c*P-50,D=u<0?-u:u>27?u-27:0,l=D<15?.45*D*D:101.25+13.5*(D-15);if(l>250)return null;const L=LINES.filter(L=>L.id==='U1'||L.id==='U2'||L.id==='U3').filter(L=>grp(L)!==q.g);
  return{s:(z.d>0?q.stop:q.os)+(u<0?-1:1)*z.d*l,x:z.x,d:z.d,open:u>1.5&&u<24?1:0,L:L[c%L.length]}}
/* Umsteigebahnhöfe: 0 keiner, 1 andere U-Bahn-Linie oder Straßenbahn, 2 beides. Dort ist der Bahnsteig voller */
const TRAM=new Set(['Hauptbahnhof','Universität','Zoo','Gartenstadt','Stadtpark','Klinikum','Markthalle','Flughafen','Stadion','Containerhafen','Sternwarte','Theaterplatz']);
// S-Bahn-Linien je Bahnhof (eigenes Spiel S-Bahn-Simulator)
const SBAHN={Seebad:['S1','S3'],Rosenfeld:['S2'],Stadion:['S2'],'Messegelände':['S2'],Hauptbahnhof:['S1','S2','S3'],Theaterplatz:['S1','S2','S3'],Klinikum:['S1'],Speicherstadt:['S2','S3'],Containerhafen:['S2','S3'],Flughafen:['S2','S3']};
const umst=n=>Math.min(2,(new Set(['a','b'].flatMap(x=>(ENDS[n+x]||[]).map(e=>e.L))).size>1?1:0)+(TRAM.has(n)||SBAHN[n]?1:0));
