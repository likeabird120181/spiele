'use strict';
/* Linie 7: Gleisverlauf, Straßenquerschnitte, Kreuzungen, Haltestellen */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S01=(a,b,w)=>{const u=clamp((w-a)/(b-a),0,1);return u*u*(3-2*u)};
const LINIE={id:'7',c:'#f2b705',nm:'Betriebshof – Waldfrieden'},LEN=30.6,GA=3.1,CX=-GA/2; // GA Gleisabstand, CX Straßenmitte neben dem eigenen Gleis

/* Straßenräume. Abstände u in Metern ab Straßenmitte, auf beiden Seiten gleich:
   RI Fahrbahn innen · LC Mitte des Fahrstreifens · RD Fahrbahn außen · KB Bordstein · SW Ende Gehweg · BL Hausflucht
   auto: Autos fahren hier · ge: Autos teilen sich das Gleis · V Höchsttempo */
const ZN={
 hof:  {nm:'Betriebshof',V:15,RI:0,LC:1.55,RD:3.4,KB:3.4,SW:3.4,BL:40},
 vor:  {nm:'Vorstadt',V:40,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:5.8,SW:8.2,BL:12.5},
 park: {nm:'Park',V:60,RI:3.3,LC:1.55,RD:3.3,KB:3.3,SW:3.3,BL:60},
 allee:{nm:'Allee',V:50,auto:1,RI:3.3,LC:5.2,RD:7,KB:9.2,SW:13,BL:13},
 platz:{nm:'Platz',V:40,auto:1,RI:3.3,LC:5.2,RD:7,KB:7,SW:12,BL:34},
 alt:  {nm:'Altstadt',V:30,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:5.8,SW:9,BL:9},
 fuzo: {nm:'Fußgängerzone',V:20,RI:0,LC:1.55,RD:3,KB:3,SW:10,BL:10},
 brue: {nm:'Brücke',V:40,auto:1,ge:1,RI:0,LC:1.55,RD:3.7,KB:3.7,SW:6.6,BL:6.6},
 ende: {nm:'Wendeschleife',V:25,RI:3.3,LC:1.55,RD:3.3,KB:3.3,SW:3.3,BL:60}};
/* e: [Länge, Radius (+ rechts, − links), Neigung ‰] · h: Haltestelle, Abstand der Haltetafel vom Abschnittsanfang · x: Kreuzung */
const PLAN=[
 {z:'hof',e:[[96]]},{x:'r',R:26},
 {z:'vor',e:[[70],[60,-240],[150]],h:['Betriebshof',62]},{x:'+'},
 {z:'vor',e:[[60],[70,200],[150]],h:['Gartenstadt',262]},{x:'+'},
 {z:'park',e:[[70],[80,-150,-15],[60],[80,150,15],[100]],h:['Stadtpark',205]},{x:'+'},
 {z:'allee',e:[[330]],h:['Klinikum',120]},{x:'+'},
 {z:'allee',e:[[240]]},{x:'l',R:29},
 {z:'allee',e:[[230]],h:['Theater',105]},{x:'+'},
 {z:'platz',e:[[176]],h:['Hauptbahnhof',112]},{x:'+'},
 {z:'alt',e:[[90],[60,160],[90]],h:['Lindengasse',74]},{x:'r',R:26},
 {z:'fuzo',e:[[130],[50,-120],[110]],h:['Marktplatz',112]},{x:'+',u:1},
 {z:'brue',e:[[132]]},{x:'+',u:-1},
 {z:'alt',e:[[210]],h:['Werftstraße',70]},{x:'+'},
 {z:'allee',e:[[90],[90,-260,22],[130,0,28]],h:['Hochschule',84]},{x:'+'},
 {z:'vor',e:[[60],[60,180,42],[120,0,42],[40]],h:['Am Weinberg',262]},{x:'+'},
 {z:'ende',e:[[84],[17.45,25],[41],[76.8,-20],[34]],h:['Waldfrieden',74]}];

let W=null,AX=null; // AX: gerade Hilfsachse für Seitenstraßen, sonst gilt der Gleisverlauf
const at=(A,s)=>{s=clamp(s,0,W.N-1e-6);const i=s|0,f=s-i;return A[i]+(A[i+1]-A[i])*f};
const fr=s=>{if(AX)return{x:AX.x+AX.n*s,y:AX.y,z:AX.z-AX.c*s,c:AX.c,n:AX.n};const h=at(W.H,s);return{x:at(W.X,s),y:at(W.Y,s),z:at(W.Z,s),c:Math.cos(h),n:Math.sin(h)}};
const pt=(f,x,y)=>[f.x+f.c*x,f.y+y,f.z+f.n*x],P=(s,x,y)=>pt(fr(s),x,y);
const axis=(x,y,z,h,zone,o={})=>({x,y,z,c:Math.cos(h),n:Math.sin(h),h,p:{...ZN[zone],...o},zone});
const onAx=(a,f)=>{const o=AX;AX=a;f();AX=o};
const mid=()=>AX?0:CX,ux=(sd,u)=>mid()+sd*u;
/* Querschnittswert an der Stelle s. Der Bordstein ist je Seite verschieden (Einmündungen) */
const Q=(k,s,sd=1)=>{if(AX){const v=AX.p[k];return typeof v==='function'?v(s,sd):v}return at(k==='KB'?(sd>0?W.p.KR:W.p.KL):W.p[k],s)};

function world(m=41){
 const E=[],zo=[],xs=[],st=[];let s=0;
 for(const p of PLAN){const s0=s;if(p.z){for(const e of p.e){E.push({s,l:e[0]===41?m:e[0],r:e[1]||0,g:e[2]||0});s+=e[0]===41?m:e[0]}zo.push({z:p.z,Z:ZN[p.z],s0,s1:s});if(p.h)st.push({n:p.h[0],i:st.length,stop:s0+p.h[1],es:s0+p.h[1]-36,ee:s0+p.h[1]+3,z:p.z})}
  else{const l=p.x==='+'?26:p.R*Math.PI/2;E.push({s,l,r:p.x==='+'?0:p.x==='r'?p.R:-p.R,g:0});s+=l;xs.push({i:xs.length,s0,s1:s,sc:s0+l/2,t:p.x==='r'?1:p.x==='l'?-1:0,u:p.u||0})}}
 const N=Math.floor(s),F=()=>new Float32Array(N+2),w={N,E,zo,xs,st,X:F(),Y:F(),Z:F(),H:F(),K:F(),V:F(),p:{}};
 const k0=F(),g0=F();for(const e of E)for(let i=Math.ceil(e.s);i<=Math.min(N+1,e.s+e.l);i++){k0[i]=e.r?1/e.r:0;g0[i]=e.g/1000}
 const avg=(A,i,r)=>{let v=0;for(let j=-r;j<=r;j++)v+=A[clamp(i+j,0,N)];return v/(2*r+1)};
 for(let i=0;i<=N+1;i++){w.K[i]=avg(k0,Math.min(i,N),3);if(i){const h=w.H[i]=w.H[i-1]+(w.K[i]+w.K[i-1])/2,hm=(h+w.H[i-1])/2;w.X[i]=w.X[i-1]+Math.sin(hm);w.Z[i]=w.Z[i-1]-Math.cos(hm);w.Y[i]=w.Y[i-1]+avg(g0,Math.min(i,N),14)}}
 // Querschnitte: Grundwerte je Abschnitt, in Kreuzungen fließend
 const zAt=i=>zo.find(z=>i>=z.s0&&i<=z.s1),xAt=i=>xs.find(x=>i>x.s0&&i<x.s1);
 for(const k of['RI','LC','RD','SW','BL','KR','KL']){const A=w.p[k]=F(),b=k==='KR'||k==='KL'?'KB':k;for(let i=0;i<=N+1;i++){const z=zAt(i);if(z)A[i]=z.Z[b];else{const x=xAt(i)||xs[0],a=zo[x.i].Z,c=zo[x.i+1].Z,t=S01(x.s0,x.s1,i),f=q=>b==='KB'?q.RD:q[b];A[i]=mix(f(a),f(c),t)}}}
 w.zi=new Uint8Array(N+2);for(let i=0;i<=N+1;i++){const z=zAt(i);w.zi[i]=z?zo.indexOf(z)+1:0;w.V[i]=z?z.Z.V:30}
 for(const x of xs)for(let i=Math.ceil(x.s0);i<=x.s1;i++)w.V[i]=x.t?20:Math.min(40,zo[x.i].Z.V+0,zo[x.i+1].Z.V+10);
 // vor und nach Kreuzungen nicht parken; Seitenstraßen öffnen den Bordstein
 for(const x of xs){for(const k of['KR','KL'])for(let i=Math.floor(x.s0-9);i<=x.s1+9;i++){if(i<0||i>N)continue;const d=i<x.s0?x.s0-i:i>x.s1?i-x.s1:0,A=w.p[k],r=w.p.RD[i];if(d>0)A[i]=mix(r,A[i],S01(3,9,d))}
  if(!x.t)for(const k of['KR','KL'])for(let i=Math.ceil(x.sc-7);i<=x.sc+7;i++){const d=Math.abs(i-x.sc);w.p[k][i]=mix(Math.max(w.p.SW[i],w.p.RD[i]+4)+.3,w.p[k][i],clamp((d-4.2)/2.6,0,1))}}
 for(const q of st)for(let i=Math.floor(q.es-9);i<=q.ee+9;i++){const t=S01(q.es-8,q.es-1,i)*(1-S01(q.ee+1,q.ee+8,i)),P=w.p,B=ZN[q.z].ge;if(!t)continue;
  if(ZN[q.z].auto&&!B){P.RI[i]=mix(P.RI[i],5.95,t);P.LC[i]=mix(P.LC[i],7.5,t);P.RD[i]=mix(P.RD[i],9.2,t);P.KR[i]=mix(P.KR[i],9.2,t);P.KL[i]=mix(P.KL[i],9.2,t);P.SW[i]=Math.max(P.SW[i],12)}else if(B)for(const k of['RD','KR','KL'])P[k][i]=mix(P[k][i],2.95,t)}
 // Tempolimit in Bögen
 for(let i=0;i<=N;i++){const r=1/Math.max(1e-6,Math.abs(w.K[i])),v=r<24?15:r<45?20:r<130?30:r<170?40:99;w.V[i]=Math.min(w.V[i],v)}
 {const V=w.V.slice();for(let i=0;i<=N;i++){let v=99;for(let j=Math.max(0,i-6);j<=Math.min(N,i+4);j++)v=Math.min(v,V[j]);w.V[i]=v}
  for(let i=1;i<N;){let j=i;while(j<N&&w.V[j]===w.V[i])j++;if(j-i<30&&j<N&&w.V[i]>w.V[i-1]){for(let k=i;k<j;k++)w.V[k]=Math.min(w.V[i-1],w.V[k])}i=j}}
 return w}

function loadWorld(){
 // Schleife so lang machen, dass sie genau auf das Gegengleis trifft
 let m=41;for(let k=0;k<6;k++){W=world(m);const q=W.zo[W.zo.length-1],f=fr(q.s0+60),e=fr(W.N-4),x=(e.x-f.x)*f.c+(e.z-f.z)*f.n;m-=(x+GA)/Math.sin(17.45/25)*.98}
 const w=W;w.ls=w.zo[w.zo.length-1].s0+84;w.ys=44;w.ye=w.N-38; // Beginn der Schleife, Startplatz, Abstellplatz
 for(const x of w.xs){const a=fr(x.s0),b=fr(x.s1),ha=at(w.H,x.s0),hb=at(w.H,x.s1);
  const zA=w.zo[x.i],zB=w.zo[x.i+1];x.zA=zA;x.zB=zB;x.sA=zA.Z;x.sB=zB.Z;
  if(!x.t){const f=fr(x.sc),h=at(w.H,x.sc);x.p=pt(f,CX,0);const B=Math.max(at(w.p.SW,x.sc),at(w.p.RD,x.sc)+4);x.arms=[1,-1].map(sd=>({sd,h:h+sd*Math.PI/2,d0:B,bl:Math.max(zA.Z.BL,zB.Z.BL),u:x.u}))}
  else{ // Schnittpunkt der beiden Straßenachsen
   const A=pt(a,CX,0),D=pt(b,CX,0),d1=[a.n,-a.c],d2=[b.n,-b.c],det=d1[0]*-d2[1]+d2[0]*d1[1],t=((D[0]-A[0])*-d2[1]+d2[0]*(D[2]-A[2]))/det;x.rv=t;x.p=[A[0]+d1[0]*t,a.y,A[2]+d1[1]*t];x.rw=Math.hypot(D[0]-x.p[0],D[2]-x.p[2]);x.ha=ha;x.hb=hb;
   x.arms=[{sd:0,h:ha,d0:8,bl:0,k:'vor'},{sd:0,h:hb+Math.PI,d0:8,bl:0,k:'rück'}]}
  for(const m of x.arms){m.x=x;m.len=x.u?230:zA.z==='park'||zB.z==='park'||zA.z==='ende'||zB.z==='ende'?110:94;m.ax=axis(x.p[0],x.p[1],x.p[2],m.h,'alt',{RI:0,LC:1.75,RD:3.6,KB:3.6,SW:6.6,BL:7})}
  x.wr=x.s0-.4;x.ph='main';x.t0=0}
 // Fahrplan: Fahrzeit aus dem Tempoprofil, dazu Haltezeit und Zuschlag je Kreuzung
 const v=new Float32Array(w.N+2);for(let i=0;i<=w.N;i++)v[i]=w.V[i]/3.6*.92;const run=(a,b)=>{a=a|0;b=b|0;const u=v.slice(a,b+1);u[0]=u[b-a]=.3;for(let i=1;i<u.length;i++)u[i]=Math.min(u[i],Math.sqrt(u[i-1]**2+1.4));for(let i=u.length-2;i>=0;i--)u[i]=Math.min(u[i],Math.sqrt(u[i+1]**2+1.4));let t=0;for(const q of u)t+=1/Math.max(.6,q);return t+w.xs.filter(x=>x.s0>a&&x.s0<b).length*4};
 w.arr=[];w.dep=[];let t=8,p=w.ys;w.st.forEach((q,i)=>{t+=run(p,q.stop);w.arr[i]=Math.round(t);t=Math.ceil((t+17)/5)*5;w.dep[i]=t;p=q.stop});w.yarr=t+run(p,w.ye);
 // Fahrstreifen der Autos: zusammenhängende Abschnitte, Enden liegen in Kreuzungen
 w.la=[];for(const z of w.zo)if(z.Z.auto){const l=w.la[w.la.length-1],i=w.zo.indexOf(z);if(l&&l.z1===i-1)l.z1=i;else w.la.push({z0:i,z1:i})}
 for(const l of w.la){l.x0=w.xs[l.z0-1];l.x1=w.xs[l.z1];l.a=l.x0.s1;l.b=l.x1.s0}
 w.auto=s=>w.la.some(l=>s>=l.a-1&&s<=l.b+1);
 // Sichtweite: bis kurz hinter die nächste enge Ecke
 w.sight=new Uint16Array(w.N+2);for(let s=0;s<=w.N;s++){let e=s;while(e<w.N&&e-s<620&&Math.abs(w.H[e]-w.H[s])<.9)e+=5;w.sight[s]=Math.min(620,e-s+90)}
 return w}
