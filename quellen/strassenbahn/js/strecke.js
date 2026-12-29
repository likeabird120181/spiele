'use strict';
/* Liniennetz 2, 4, 7 und 9 in beiden Richtungen: Gleisverlauf, Straßenquerschnitte, Kreuzungen, Haltestellen */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S01=(a,b,w)=>{const u=clamp((w-a)/(b-a),0,1);return u*u*(3-2*u)};
const LEN=30.6,GA=3.1,CX=-GA/2; // GA Gleisabstand, CX Straßenmitte neben dem eigenen Gleis

/* Straßenräume. Abstände u in Metern ab Straßenmitte, auf beiden Seiten gleich:
   RI Fahrbahn innen · LC Mitte des Fahrstreifens · RD Fahrbahn außen · KB Bordstein · SW Ende Gehweg · BL Hausflucht
   auto: Autos fahren hier · ge: Autos teilen sich das Gleis · V Höchsttempo */
const ZN={
 hof:  {nm:'Betriebshof',V:15,RI:0,LC:1.55,RD:3.4,KB:3.4,SW:3.4,BL:40},
 vor:  {nm:'Vorstadt',V:40,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:5.8,SW:8.2,BL:12.5},
 park: {nm:'Park',V:50,RI:3.3,LC:1.55,RD:3.3,KB:3.3,SW:3.3,BL:60},
 allee:{nm:'Allee',V:50,auto:1,RI:3.3,LC:5.2,RD:7,KB:9.2,SW:13,BL:13},
 platz:{nm:'Platz',V:40,auto:1,RI:3.3,LC:5.2,RD:7,KB:7,SW:12,BL:34},
 alt:  {nm:'Altstadt',V:30,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:5.8,SW:9,BL:9},
 fuzo: {nm:'Fußgängerzone',V:20,RI:0,LC:1.55,RD:3,KB:3,SW:10,BL:10},
 brue: {nm:'Brücke',V:40,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:3.7,SW:6.6,BL:6.6},
 ende: {nm:'Wendeschleife',V:25,RI:3.3,LC:1.55,RD:3.3,KB:3.3,SW:3.3,BL:60}};
/* e: [Länge, Radius (+ rechts, − links), Neigung ‰] · h: Haltestelle, Abstand der Haltetafel vom Abschnittsanfang · x: Kreuzung
   v: Gestaltung (hafen, neu, feld, wald) · V: Tempo statt des Grundwerts · l: Bauwerke [Art, Abstand, Seite, Schriftzug] */
/* Das Netz: Abschnitte, die mehrere Linien befahren, stehen einmal in SEK und sehen für alle Linien gleich aus.
   Knoten mit k sind Verzweigungen. Welche Linie dort wohin abzweigt, ergibt sich aus den Linienplänen (zweige) */
const SEK={
 hof:{z:'hof',e:[[96]]},
 bh:{z:'vor',e:[[70],[60,-240],[150]],h:['Betriebshof',62]},
 gs:{z:'vor',e:[[60],[70,200],[150]],h:['Gartenstadt',228]},
 zoo:{z:'park',e:[[130],[90,280],[130]],h:['Zoo',112],l:[['zoo',150,1,'ZOO']]},
 bad:{z:'allee',e:[[300]],h:['Stadtbad',130]},
 th:{z:'allee',e:[[230]],h:['Theater',105],l:[['theater',157,1,'STADTTHEATER']]},
 hbf:{z:'platz',e:[[176]],h:['Hauptbahnhof',112],l:[['bahnhof',88,1,'HAUPTBAHNHOF']]},
 uni:{z:'allee',e:[[320]],h:['Universität',120],l:[['theater',185,1,'UNIVERSITÄT']]}};
Object.values(SEK).forEach((s,i)=>s.nr=i+1);
const ZIELE=(n,l=[])=>({z:'ende',e:[[84],[17.45,25],[41],[76.8,-20],[67]],h:[n,74],l}),HOF=[SEK.hof,{x:'r',R:26},SEK.bh];
const LINIEN=[
{id:'4',c:'#19b3a6',ziel:'Messe',info:'Hafenbecken, Neubauviertel, Münster und Stadion',plan:[
 ...HOF,{x:'l',R:29,k:'A'},
 {z:'park',v:'hafen',e:[[390]],h:['Containerhafen',160]},{x:'+'},
 {z:'allee',v:'neu',e:[[330]],h:['Hafencity',110],l:[['riesenrad',215,-1]]},{x:'l',R:29},
 {z:'alt',e:[[90],[70,170],[110]],h:['Fischmarkt',84]},{x:'+'},
 {z:'fuzo',e:[[120],[50,130],[90]],h:['Münster',96],l:[['kirche',58,-1]]},{x:'r',R:29,k:'C'},
 SEK.hbf,{x:'l',R:29,k:'D'},
 SEK.uni,{x:'r',R:29,k:'F'},
 {z:'allee',v:'neu',e:[[250]],h:['Gründerzentrum',120]},{x:'+',u:1},
 {z:'brue',e:[[132]]},{x:'+',u:-1},
 {z:'allee',v:'neu',e:[[340]],h:['Stadion',215],l:[['stadion',130,-1]]},{x:'+'},
 {z:'park',v:'feld',V:60,e:[[130],[130,320],[260]],h:['Mühlenfeld',310]},{x:'+'},
 ZIELE('Messe',[['messe',44,1,'MESSE']])]},
{id:'7',c:'#f2b705',ziel:'Waldfrieden',info:'Park, Allee, Altstadt, Marktplatz und Flussbrücke',plan:[
 ...HOF,{x:'+',k:'A'},
 SEK.gs,{x:'+',k:'B'},
 {z:'park',e:[[70],[80,-270,-15],[60],[80,270,15],[100]],h:['Stadtpark',205]},{x:'+'},
 {z:'allee',e:[[330]],h:['Klinikum',120]},{x:'+'},
 {z:'allee',e:[[240]]},{x:'l',R:29,k:'G'},
 SEK.th,{x:'+',k:'C'},
 SEK.hbf,{x:'+',k:'D'},
 {z:'alt',e:[[90],[60,170],[90]],h:['Lindengasse',74]},{x:'r',R:26},
 {z:'fuzo',e:[[130],[50,-120],[110]],h:['Marktplatz',112],l:[['rathaus',148,-1,'RATHAUS'],['markt',172,1]]},{x:'+',u:1},
 {z:'brue',e:[[132]]},{x:'+',u:-1},
 {z:'alt',e:[[210]],h:['Werftstraße',70]},{x:'+'},
 {z:'allee',e:[[90],[90,-280,22],[130,0,28]],h:['Hochschule',84]},{x:'+'},
 {z:'vor',e:[[60],[60,190,42],[120,0,42],[40]],h:['Am Weinberg',262]},{x:'+'},
 ZIELE('Waldfrieden')]},
{id:'9',c:'#e4566a',ziel:'Bergkloster',info:'Zoo, Schloss und eine Bergstrecke durch den Wald',plan:[
 ...HOF,{x:'+',k:'A'},
 SEK.gs,{x:'r',R:26,k:'B'},
 SEK.zoo,{x:'+'},
 SEK.bad,{x:'r',R:29,k:'E'},
 {z:'alt',e:[[90],[60,-170],[100]],h:['Schlossgasse',80]},{x:'+'},
 {z:'platz',e:[[176]],h:['Schlossplatz',112],l:[['schloss',88,1]]},{x:'+'},
 {z:'fuzo',e:[[230]],h:['Alter Markt',100],l:[['rathaus',150,-1,'ALTES RATHAUS'],['markt',150,1]]},{x:'l',R:26},
 {z:'allee',e:[[280]],h:['Volksgarten',130]},{x:'+'},
 {z:'vor',e:[[70],[80,-200,38],[140,0,45],[40]],h:['Rebenhang',56]},{x:'+'},
 {z:'park',v:'wald',e:[[110,0,30],[130,-270,48],[120,0,50],[130,270,48],[90,0,20],[60]],h:['Waldschänke',612]},{x:'+'},
 {z:'park',v:'feld',V:60,e:[[90],[120,320,-12],[250]],h:['Sternwarte',250],l:[['turm',330,1],['sternwarte',312,-1]]},{x:'+'},
 ZIELE('Bergkloster',[['kirche',46,1]])]},
{id:'2',c:'#7fb2ff',ziel:'Flughafen',info:'Zoo, Markthalle, Hauptbahnhof und Universität, mit den meisten Weichen',plan:[
 ...HOF,{x:'+',k:'A'},
 SEK.gs,{x:'r',R:26,k:'B'},
 SEK.zoo,{x:'+'},
 SEK.bad,{x:'+',k:'E'},
 {z:'alt',e:[[90],[60,-170],[110]],h:['Markthalle',80]},{x:'+',k:'G'},
 SEK.th,{x:'+',k:'C'},
 SEK.hbf,{x:'l',R:29,k:'D'},
 SEK.uni,{x:'+',k:'F'},
 {z:'allee',v:'neu',e:[[90],[90,-300],[110]],h:['Technologiepark',84]},{x:'+'},
 {z:'park',e:[[90],[110,260],[130]],h:['Auwald',250]},{x:'+'},
 ZIELE('Flughafen',[['messe',44,1,'FLUGHAFEN']])]}];
let LINIE=LINIEN[1],PLAN=LINIE.plan;
const setLinie=i=>{LINIE=LINIEN[i]||LINIEN[1];PLAN=LINIE.plan};

let W=null,AX=null; // AX: gerade Hilfsachse für Seitenstraßen, sonst gilt der Gleisverlauf
const at=(A,s)=>{s=clamp(s,0,W.N-1e-6);const i=s|0,f=s-i;return A[i]+(A[i+1]-A[i])*f};
const fr=s=>{if(AX&&AX.f)return AX.f(s);if(AX)return{x:AX.x+AX.n*s,y:AX.y,z:AX.z-AX.c*s,c:AX.c,n:AX.n};const h=at(W.H,s);return{x:at(W.X,s),y:at(W.Y,s),z:at(W.Z,s),c:Math.cos(h),n:Math.sin(h)}};
const pt=(f,x,y)=>[f.x+f.c*x,f.y+y,f.z+f.n*x],P=(s,x,y)=>pt(fr(s),x,y);
const axis=(x,y,z,h,zone,o={})=>({x,y,z,c:Math.cos(h),n:Math.sin(h),h,p:{...ZN[zone],...o},zone});
const onAx=(a,f)=>{const o=AX;AX=a;f();AX=o};
const mid=()=>AX?0:CX,ux=(sd,u)=>mid()+sd*u;
/* Querschnittswert an der Stelle s. Der Bordstein ist je Seite verschieden (Einmündungen) */
const Q=(k,s,sd=1)=>{if(AX){const v=AX.p[k];return typeof v==='function'?v(s,sd):v}return at(k==='KB'?(sd>0?W.p.KR:W.p.KL):W.p[k],s)};

function world(m=41){
 const E=[],zo=[],xs=[],st=[];let s=0;
 for(const p of PLAN){const s0=s;if(p.z){for(const e of p.e){E.push({s,l:e[0]===41?m:e[0],r:e[1]||0,g:e[2]||0});s+=e[0]===41?m:e[0]}zo.push({p,z:p.z,v:p.v||'',l:p.l||[],Z:p.V?{...ZN[p.z],V:p.V}:ZN[p.z],s0,s1:s});if(p.h)st.push({n:p.h[0],i:st.length,stop:s0+p.h[1],es:s0+p.h[1]-36,ee:s0+p.h[1]+3,z:p.z})}
  else{const l=p.x==='+'?26:p.R*Math.PI/2;E.push({s,l,r:p.x==='+'?0:p.x==='r'?p.R:-p.R,g:0});s+=l;xs.push({i:xs.length,s0,s1:s,sc:s0+l/2,t:p.x==='r'?1:p.x==='l'?-1:0,u:p.u||0,k:p.k})}}
 const N=Math.floor(s),F=()=>new Float32Array(N+2),w={N,E,zo,xs,st,X:F(),Y:F(),Z:F(),H:F(),K:F(),V:F(),p:{}};
 const k0=F(),g0=F();for(const e of E)for(let i=Math.ceil(e.s);i<=Math.min(N+1,e.s+e.l);i++){k0[i]=e.r?1/e.r:0;g0[i]=e.g/1000}
 // Die Wendeschleife dreht genau um 180 Grad
 {let p=0,n=0;const a=Math.ceil(zo[zo.length-1].s0);for(let i=a;i<=N;i++)k0[i]>0?p+=k0[i]:n-=k0[i];const f=(Math.PI+p)/n;for(let i=a;i<=N+1;i++)if(k0[i]<0)k0[i]*=f}
 const avg=(A,i,r)=>{let v=0;for(let j=-r;j<=r;j++)v+=A[clamp(i+j,0,N)];return v/(2*r+1)};
 for(let i=0;i<=N+1;i++){w.K[i]=avg(k0,Math.min(i,N),3);if(i){const h=w.H[i]=w.H[i-1]+(w.K[i]+w.K[i-1])/2,hm=(h+w.H[i-1])/2;w.X[i]=w.X[i-1]+Math.sin(hm);w.Z[i]=w.Z[i-1]-Math.cos(hm);w.Y[i]=w.Y[i-1]+avg(g0,Math.min(i,N),14)}}
 // Querschnitte: Grundwerte je Abschnitt, in Kreuzungen fließend
 const zAt=i=>zo.find(z=>i>=z.s0&&i<=z.s1),xAt=i=>xs.find(x=>i>x.s0&&i<x.s1);
 for(const k of['RI','LC','RD','SW','BL','KR','KL']){const A=w.p[k]=F(),b=k==='KR'||k==='KL'?'KB':k;for(let i=0;i<=N+1;i++){const z=zAt(i);if(z)A[i]=z.Z[b];else{const x=xAt(i)||xs[0],a=zo[x.i].Z,c=zo[x.i+1].Z,t=S01(x.s0,x.s1,i),f=q=>b==='KB'?q.RD:q[b];A[i]=mix(f(a),f(c),t)}}}
 // vor und nach Kreuzungen nicht parken; Seitenstraßen öffnen den Bordstein
 for(const x of xs){for(const k of['KR','KL'])for(let i=Math.floor(x.s0-9);i<=x.s1+9;i++){if(i<0||i>N)continue;const d=i<x.s0?x.s0-i:i>x.s1?i-x.s1:0,A=w.p[k],r=w.p.RD[i];if(d>0)A[i]=mix(r,A[i],S01(3,9,d))}
  if(!x.t)for(const k of['KR','KL'])for(let i=Math.ceil(x.sc-7);i<=x.sc+7;i++){const d=Math.abs(i-x.sc);w.p[k][i]=mix(Math.max(w.p.SW[i],w.p.RD[i]+4)+.3,w.p[k][i],clamp((d-4.2)/2.6,0,1))}}
 for(const q of st)for(let i=Math.floor(q.es-9);i<=q.ee+9;i++){const t=S01(q.es-8,q.es-1,i)*(1-S01(q.ee+1,q.ee+8,i)),P=w.p,B=ZN[q.z].ge;if(!t)continue;
  if(ZN[q.z].auto&&!B){P.RI[i]=mix(P.RI[i],5.95,t);P.LC[i]=mix(P.LC[i],7.5,t);P.RD[i]=mix(P.RD[i],9.2,t);P.KR[i]=mix(P.KR[i],9.2,t);P.KL[i]=mix(P.KL[i],9.2,t);P.SW[i]=Math.max(P.SW[i],12)}else if(B)for(const k of['RD','KR','KL'])P[k][i]=mix(P[k][i],2.95,t)}
 limits(w);
 return w}
/* Abschnittsnummern und Tempolimits einer Fahrtrichtung */
function limits(w){const{N,zo,xs}=w,zAt=i=>zo.find(z=>i>=z.s0&&i<=z.s1);
 w.zi=new Uint8Array(N+2);for(let i=0;i<=N+1;i++){const z=zAt(i);w.zi[i]=z?zo.indexOf(z)+1:0;w.V[i]=z?z.Z.V:30}
 for(const x of xs)for(let i=Math.ceil(x.s0);i<=x.s1;i++)w.V[i]=x.t?20:Math.min(zo[x.i].Z.V,zo[x.i+1].Z.V);
 // Tempolimit in Bögen
 for(let i=0;i<=N;i++){const r=1/Math.max(1e-6,Math.abs(w.K[i])),v=r<24?15:r<45?20:r<150?30:r<210?40:r<290?50:99;w.V[i]=Math.min(w.V[i],v)}
 for(const x of xs)if(x.br)for(const b of x.br)for(let i=Math.floor(Math.min(x.s0,b.own.s,b.opp.s));i<=Math.max(x.s1,b.own.s,b.opp.s);i++)w.V[i]=Math.min(w.V[i],25);
 {const V=w.V.slice();for(let i=0;i<=N;i++){let v=99;for(let j=Math.max(0,i-6);j<=Math.min(N,i+4);j++)v=Math.min(v,V[j]);w.V[i]=v}
  // Kurze Stücke mit höherem Tempo fallen weg: Ein Limit steigt erst, wenn es sich über mindestens 120 m lohnt
  for(let go=true;go;){go=false;const S=[];for(let i=0;i<=N;){let j=i;while(j<=N&&w.V[j]===w.V[i])j++;S.push([i,j,w.V[i]]);i=j}
   let b=null;S.forEach(([i,j,v],k)=>{const l=k?S[k-1][2]:0,r=k<S.length-1?S[k+1][2]:0,m=Math.max(l<v?l:0,r<v?r:0);if(m&&j-i<120&&(!b||j-i<b[1]-b[0]))b=[i,j,l<v&&r<v?m:l<v?l:r]});
   if(b){for(let k=b[0];k<b[1];k++)w.V[k]=b[2];go=true}}}
 }

/* Abzweige der übrigen Linien an einem Knoten: aus = sie verlassen die gemeinsame Strecke, ein = sie kommen dazu. h ist die Richtung des Arms in Vierteldrehungen */
function zweige(k){const T={'+':0,r:1,l:-1},of=l=>{const i=l.plan.findIndex(p=>p.k===k);return i<0?null:{a:l.plan[i-1],b:l.plan[i+1],t:T[l.plan[i].x]}},me=of(LINIE),o=[];
 for(const l of LINIEN){const q=l!==LINIE&&of(l);if(!q||(q.a===me.a)===(q.b===me.b))continue;const typ=q.a===me.a?'aus':'ein',h=((typ==='aus'?q.t:me.t-q.t+2)%4+4)%4,e=o.find(e=>e.typ===typ&&e.h===h);if(e)e.ids.push(l.id);else o.push({typ,h,ids:[l.id]})}return o}
/* Gleis eines Abzweigs: von der Weichenspitze auf der Strecke bis ans Ende des Arms, Punkte im Abstand von einem Meter */
function gleis(x,m,typ,xo,u){const aus=typ==='aus',s0=aus?x.s0:x.s1,f=fr(s0),k=aus?1:-1,A=pt(f,xo,0),d=[f.n*k,-f.c*k],a=m.ax,B=[a.x+a.c*u,a.y,a.z+a.n*u],e=[a.n,-a.c],R=18,q=[];
 const det=d[0]*-e[1]+e[0]*d[1];let tip=0,c0=A,L=m.len;
 if(Math.abs(det)>.3){const t=((B[0]-A[0])*-e[1]+e[0]*(B[2]-A[2]))/det,I=[A[0]+d[0]*t,A[2]+d[1]*t],w=Math.acos(clamp(d[0]*e[0]+d[1]*e[1],-1,1)),T=R*Math.tan(w/2),sg=Math.sign(d[0]*e[1]-d[1]*e[0]),n=Math.ceil(w*R/.5);tip=t-T;
  let p=[I[0]-d[0]*T,I[1]-d[1]*T],h=Math.atan2(d[0],-d[1]);q.push([...p]);for(let i=0;i<n;i++){const st=w*R/n;h+=sg*w/n/2;p=[p[0]+Math.sin(h)*st,p[1]-Math.cos(h)*st];h+=sg*w/n/2;q.push([...p])}}
 else q.push([A[0],A[2]]);
 const la=q[q.length-1],along=(la[0]-a.x)*e[0]+(la[1]-a.z)*e[1];q.push([B[0]+e[0]*(along+6),B[2]+e[1]*(along+6)],[B[0]+e[0]*L,B[2]+e[1]*L]);
 const p=[q[0]];let r=0;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let v=1-r;while(v<=l){p.push([mix(a[0],b[0],v/l),mix(a[1],b[1],v/l)]);v++}r=l-(v-1)}
 const n=p.length-1,H=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)];return Math.atan2(b[0]-a[0],-(b[1]-a[1]))});for(let i=1;i<=n;i++)H[i]=H[i-1]+(H[i]-H[i-1])-Math.round((H[i]-H[i-1])/6.283185307)*6.283185307;
 return{s:s0+k*tip,n,p,H,y0:at(W.Y,s0),y1:a.y}}
/* Rahmen auf einem Abzweiggleis, d Meter hinter der Weichenspitze; k = −1: entgegen der Zählung */
const gfr=(g,d,k=1)=>{d=clamp(d,0,g.n-.001);const i=d|0,f=d-i,a=g.p[i],b=g.p[i+1],h=mix(g.H[i],g.H[i+1],f);return{x:mix(a[0],b[0],f),y:mix(g.y0,g.y1,clamp(d/20,0,1)),z:mix(a[1],b[1],f),c:Math.cos(h)*k,n:Math.sin(h)*k}};
/* Weichen gegen die Spitze in Fahrtrichtung: hier entscheidet die Stellung über den Weg */
function weichen(w){w.wei=[];w.kl=[];for(const x of w.xs)if(x.br){for(const b of x.br)w.kl.push(b.own.s,b.own.s+(b.typ==='aus'?7.5:-7.5));const A=x.br.filter(b=>b.typ==='aus');if(!A.length)continue;const s=Math.min(...A.map(b=>b.own.s)),dir=h=>{h-=Math.round(h/6.283185307)*6.283185307;return Math.abs(h)<.6?0:h>0?1:-1},h0=at(w.H,x.s0-1);
  w.wei.push({x,s,sig:s-12,opt:[{d:dir(at(w.H,x.s1+1)-h0),ids:[LINIE.id]},...A.map(b=>({d:dir(b.own.H[Math.min(b.own.n,40)]-h0),ids:b.ids}))]})}}

function loadWorld(){
 // Schleife so lang machen, dass sie genau auf das Gegengleis trifft
 const off=m=>{W=world(m);const q=W.zo[W.zo.length-1],f=fr(q.s0+60),e=fr(W.N-4);return[(e.x-f.x)*f.c+(e.z-f.z)*f.n+GA,f]};
 let m=41,best=[9,41];for(let k=0;k<6;k++){const x=off(m)[0];if(Math.abs(x)<best[0])best=[Math.abs(x),m];m-=x/Math.sin(17.45/25)*.98}for(let d=-1.5;d<1.5&&best[0]>.04;d+=.05){const x=Math.abs(off(m+d)[0]);if(x<best[0])best=[x,m+d]}off(best[1]);
 const w=W;w.ls=w.zo[w.zo.length-1].s0+84;w.ys=44;w.ye=w.N-38; // Beginn der Schleife, Startplatz, Abstellplatz
 for(const x of w.xs){const a=fr(x.s0),b=fr(x.s1),ha=at(w.H,x.s0),hb=at(w.H,x.s1);
  const zA=w.zo[x.i],zB=w.zo[x.i+1];x.zA=zA;x.zB=zB;x.sA=zA.Z;x.sB=zB.Z;
  if(!x.t){const f=fr(x.sc),h=at(w.H,x.sc);x.p=pt(f,CX,0);const B=Math.max(at(w.p.SW,x.sc),at(w.p.RD,x.sc)+4);x.arms=[1,-1].map(sd=>({sd,h:h+sd*Math.PI/2,d0:B,bl:Math.max(zA.Z.BL,zB.Z.BL),u:x.u}))}
  else{ // Schnittpunkt der beiden Straßenachsen
   const A=pt(a,CX,0),D=pt(b,CX,0),d1=[a.n,-a.c],d2=[b.n,-b.c],det=d1[0]*-d2[1]+d2[0]*d1[1],t=((D[0]-A[0])*-d2[1]+d2[0]*(D[2]-A[2]))/det;x.rv=t;x.p=[A[0]+d1[0]*t,a.y,A[2]+d1[1]*t];x.rw=Math.hypot(D[0]-x.p[0],D[2]-x.p[2]);x.ha=ha;x.hb=hb;
   x.arms=[{sd:0,h:ha,d0:8,bl:0,k:'vor'},{sd:0,h:hb+Math.PI,d0:8,bl:0,k:'rück'}]}
  for(const m of x.arms){m.x=x;m.len=x.u?230:zA.z==='park'||zB.z==='park'||zA.z==='ende'||zB.z==='ende'?110:94;m.ax=axis(x.p[0],x.p[1],x.p[2],m.h,'alt',{RI:0,LC:1.75,RD:3.6,KB:3.6,SW:6.6,BL:7})}
  x.wr=x.s0-.4;x.ph='main';x.t0=0;
  if(x.k)for(const z of zweige(x.k)){const m=x.t?x.arms[z.h===0?0:1]:x.arms[z.h===1?0:1];m.len=x.k==='A'&&!x.t?190:170;m.br=1;const g=(xo,u)=>gleis(x,m,z.typ,xo,u),v=z.typ==='aus'?1:-1,b={...z,m,sd:x.t?0:m.sd,own:g(0,v*GA/2),opp:g(-GA,-v*GA/2)};(x.br=x.br||[]).push(b);if(x.t)continue;
   // Wo das Gleis abbiegt, weichen Bordstein und Mittelstreifen
   const f=fr(x.sc),kb={},K=m.sd>0?w.p.KR:w.p.KL;for(const t of[b.own,b.opp])for(const q of t.p){const a=q[0]-x.p[0],c=q[1]-x.p[2],l=a*f.n-c*f.c,u=a*f.c+c*f.n,i=Math.round(x.sc+l),y=u*m.sd;if(Math.abs(l)>24)continue;if(y<w.p.SW[i]+2)for(const j of[i-1,i,i+1])K[j]=Math.max(K[j],Math.min(Math.abs(y)+2,Math.max(w.p.SW[j],w.p.RD[j]+4)+.3));
    if(Math.abs(l)>12)w.p.RI[i]=Math.min(w.p.RI[i],.2);
    const dd=Math.round(y),v=l*-m.sd,e=v>0?1:-1;if(dd>5)for(const j of[dd-1,dd,dd+1])kb[j+'_'+e]=Math.max(kb[j+'_'+e]||0,Math.abs(v)+2)}
   m.ax.p.KB=(d,sd)=>Math.max(3.6,mix(kb[Math.floor(d)+'_'+sd]||0,kb[Math.ceil(d)+'_'+sd]||0,d-Math.floor(d)))}
  for(const m of x.arms)onAx(m.ax,()=>m.mu=Q('KB',m.d0+3.4,-1)+.5)}
 limits(w);weichen(w);
 w.wa=w.xs[0].s1-4.2;w.wb=w.ls-5;w.ca=130;w.cb=w.N-300;w.oe=40;w.cs=i=>i*50;fahrplan(w);
 return w}
/* Fahrplan, Fahrstreifen und Sichtweiten einer Fahrtrichtung */
function fahrplan(w){
 // Fahrplan: Fahrzeit aus dem Tempoprofil, dazu Haltezeit und Zuschlag je Kreuzung
 const v=new Float32Array(w.N+2);for(let i=0;i<=w.N;i++)v[i]=w.V[i]/3.6*.92;const run=(a,b)=>{a=a|0;b=b|0;const u=v.slice(a,b+1);u[0]=u[b-a]=.3;for(let i=1;i<u.length;i++)u[i]=Math.min(u[i],Math.sqrt(u[i-1]**2+1.4));for(let i=u.length-2;i>=0;i--)u[i]=Math.min(u[i],Math.sqrt(u[i+1]**2+1.4));let t=0;for(const q of u)t+=1/Math.max(.6,q);return t+w.xs.filter(x=>x.s0>a&&x.s0<b).length*4};
 w.arr=[];w.dep=[];let t=8,p=w.ys;w.st.forEach((q,i)=>{t+=run(p,q.stop);w.arr[i]=Math.round(t);t=Math.ceil((t+17)/5)*5;w.dep[i]=t;p=q.stop});w.yarr=t+run(p,w.ye);
 // Fahrstreifen der Autos: zusammenhängende Abschnitte, Enden liegen in Kreuzungen
 w.la=[];for(const z of w.zo)if(z.Z.auto){const l=w.la[w.la.length-1],i=w.zo.indexOf(z);if(l&&l.z1===i-1)l.z1=i;else w.la.push({z0:i,z1:i})}
 for(const l of w.la){l.x0=w.xs[l.z0-1];l.x1=w.xs[l.z1];l.a=l.x0.s1;l.b=l.x1.s0}
 w.auto=s=>w.la.some(l=>s>=l.a-1&&s<=l.b+1);
 // Sichtweite: bis kurz hinter die nächste enge Ecke
 w.sight=new Uint16Array(w.N+2);for(let s=0;s<=w.N;s++){let e=s;while(e<w.N&&e-s<620&&Math.abs(w.H[e]-w.H[s])<.9)e+=5;w.sight[s]=Math.min(620,e-s+90)}
}
/* Gegenrichtung: dieselbe Stadt, aber von der anderen Seite her gezählt. Die Fahrt beginnt in der Wendeschleife (s = 0 am Beginn der Schleife),
   wechselt bei J auf das Gegengleis und endet im Betriebshof. Danach gilt überall wieder: eigenes Gleis bei x = 0, Gegengleis bei x = −GA */
function gegen(){const b=W,J=Math.floor(b.N-4-b.ls),E=b.N-4-b.ls+b.so,N=Math.floor(E),F=()=>new Float32Array(N+2),m=s=>E-s,
  w={base:b,N,J,m,X:F(),Y:F(),Z:F(),H:F(),K:F(),V:F(),p:{}};
 for(const k of Object.keys(b.p))w.p[k]=F();
 for(let i=0;i<=N+1;i++){const lo=i<J,s=lo?b.ls+i:clamp(E-i,0,b.N),f=fr(s),q=lo?[f.x,f.y,f.z]:pt(f,-GA,0),k=at(b.K,s);w.X[i]=q[0];w.Y[i]=q[1];w.Z[i]=q[2];w.K[i]=lo?k:-k/(1+GA*k);
  for(const n in w.p)w.p[n][i]=at(b.p[lo?n:n==='KR'?'KL':n==='KL'?'KR':n],s)}
 // Übergang aus der Schleife auf das Gegengleis glätten, danach die Richtung aus den Punkten
 for(let r=0;r<4;r++)for(const A of[w.X,w.Z]){const c=A.slice(J-8,J+9);for(let i=1;i<16;i++)A[J-8+i]=(c[i-1]+2*c[i]+c[i+1])/4}
 let h0=null;for(let i=0;i<=N+1;i++){const a=Math.max(0,i-1),e=Math.min(N,i+1),h=e>a?Math.atan2(w.X[e]-w.X[a],-(w.Z[e]-w.Z[a])):h0;w.H[i]=h0===null?h:h0+(h-h0)-Math.round((h-h0)/6.283185307)*6.283185307;h0=w.H[i]}
 w.zo=b.zo.map(z=>({...z,s0:Math.max(0,m(z.s1)),s1:m(z.s0)})).reverse();w.zo[0].s0=0;w.zo[w.zo.length-1].s1=N;
 w.xs=b.xs.map(x=>{const y={...x,s0:m(x.s1),s1:m(x.s0),sc:m(x.sc),t:-x.t,sA:x.sB,sB:x.sA,ph:'main'};y.arms=x.arms.map(a=>({...a,sd:-a.sd||0,x:y,k:a.k==='vor'?'rück':a.k==='rück'?'vor':a.k}));y.arms.reverse();if(x.br)y.br=x.br.map(b=>({...b,typ:b.typ==='aus'?'ein':'aus',sd:-b.sd,m:y.arms.find(a=>a.ax===b.m.ax),own:{...b.opp,s:m(b.opp.s)},opp:{...b.own,s:m(b.own.s)}}));return y}).reverse();
 w.xs.forEach((x,i)=>{x.i=i;x.zA=w.zo[i];x.zB=w.zo[i+1]});
 w.st=b.st.map(q=>({...q,es:m(q.ee),ee:m(q.es),stop:m(q.ee)+36})).reverse();w.st.forEach((q,i)=>q.i=i);
 limits(w);weichen(w);for(let i=0;i<J;i++)w.V[i]=b.V[clamp(Math.round(b.ls+i),0,b.N)];
 w.ls=m(b.ls);w.so=N;w.ys=52;w.ye=N-38;w.oe=m(b.ls-6);w.wa=w.ls+5;w.wb=w.xs[w.xs.length-1].s0+4.2;w.ca=130;w.cb=N-130;
 // Beginn eines 50-m-Stücks der Stadt, in dieser Richtung gemessen
 w.cs=i=>{const a=m(i*50+50);return i*50+50>b.ls?Math.min(a<J?1e9:a,Math.max(0,i*50-b.ls)):a};
 for(const k of['houses','villas','lamps','trees','lm','lpos','lc','C'])w[k]=b[k];
 w.parked=b.parked.map(c=>({...c,s2:c.s2?m(c.s2):0,dir:-c.dir,o:c}));fahrplan(w);b.rev=w}
/* Die Stadt selbst wird immer in der Zählung der Hinfahrt gebaut */
const inBase=f=>{const w=W;W=w.base||w;try{return f()}finally{W=w}};
