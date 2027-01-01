'use strict';
/* Streckennetz: vier Trassen in festen Weltkoordinaten (x Ost, z Süd, y Höhe, Meter), daraus Linien, Fahrwege, Signale */
const $=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const saat=t=>{let h=7;for(const c of String(t))h=Math.imul(h,31)+c.charCodeAt(0)|0;return h};
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PL=150; // Bahnsteiglänge
/* Bahnhöfe. k: m Mittelbahnsteig, s Seitenbahnsteige · u: Umstieg zur U-Bahn · dach und haus: Bauweise · f Leitfarbe */
const BHF={
 'Seebad':{k:'s',f:'#2f7fae',u:['U3'],dach:'holz',haus:'villa',p:[60,300],l:[0,30,'middle']},
 'Uferpark':{k:'s',f:'#4d9a6a',u:[],dach:'glas',haus:'',p:[160,300],l:[0,-18,'middle']},
 'Mühlbach':{k:'s',f:'#a8643a',u:[],dach:'holz',haus:'land',p:[255,300],l:[0,30,'middle']},
 'Neustadt':{k:'m',f:'#c08a2c',u:[],dach:'flach',haus:'',p:[345,300],l:[0,-18,'middle']},
 'Rosenfeld':{k:'s',f:'#c0466e',u:['U4'],dach:'glas',haus:'land',p:[230,110],l:[0,-18,'middle']},
 'Stadion':{k:'m',f:'#23864f',u:['U4'],dach:'segel',haus:'',p:[330,130],l:[6,-18,'middle']},
 'Messegelände':{k:'m',f:'#d99a2b',u:['U1','U4'],dach:'welle',haus:'',p:[400,200],l:[18,-4,'start']},
 'Westkreuz':{k:'m',f:'#3b6ea5',u:[],dach:'glas',haus:'',p:[490,300],l:[0,30,'middle']},
 'Hauptbahnhof':{k:'m',f:'#b8322a',u:['U1','U2','U3'],dach:'halle',haus:'hbf',p:[580,300],l:[0,-22,'middle']},
 'Theaterplatz':{k:'m',f:'#8c2842',u:['U1'],dach:'tief',haus:'',p:[665,300],l:[0,30,'middle']},
 'Ostbahnhof':{k:'m',f:'#7a5136',u:[],dach:'stahl',haus:'ost',p:[750,300],l:[12,-18,'end']},
 'Klinikum':{k:'s',f:'#3a9a94',u:['U2','U4'],dach:'flach',haus:'',p:[850,240],l:[-14,-8,'end']},
 'Weinberg':{k:'s',f:'#7b8f2e',u:[],dach:'holz',haus:'land',p:[900,190],l:[-14,-6,'end']},
 'Burgtal':{k:'s',f:'#7d6b58',u:[],dach:'holz',haus:'land',p:[945,140],l:[-14,-4,'end']},
 'Steinach':{k:'s',f:'#5b7f9c',u:[],dach:'holz',haus:'berg',p:[985,90],l:[0,-18,'middle']},
 'Speicherstadt':{k:'s',f:'#a3452f',u:['U5'],dach:'stahl',haus:'',p:[830,380],l:[-16,10,'end']},
 'Containerhafen':{k:'m',f:'#cc6a1f',u:['U5'],dach:'flach',haus:'',p:[890,440],l:[-16,10,'end']},
 'Flughafen':{k:'m',f:'#5570b8',u:['U3'],dach:'welle',haus:'',p:[970,490],l:[0,30,'middle']}};
const UF={U1:'#d8232a',U2:'#1c6fd1',U3:'#e57b00',U4:'#1f8f4d',U5:'#8a3f9e'};
/* Trassen. r: Bögen [von, bis, Radius (+ rechts)] · y: Höhenpunkte [s, m] · g: Gelände neben dem Gleis [s, relativ zum Gleis, Anstieg links, rechts je 100 m]
   t: Tunnel · v: Brücken und Viadukte [von, bis, Art] · z: Landschaft [von, bis, links, rechts] · q: Querungen [s, Art] */
const mB=6150,mD=11100;
/* Endbahnhöfe. end: Richtung zum Streckenende · kopf: Gleise enden am Prellbock kurz hinter dem Bahnsteig, sonst folgt eine Wendeanlage
   ein: Abstand des Einfahrsignals vor den Überleitweichen · w: Anfang der beiden Überleitverbindungen [s, Ausgangsgleis] */
const ENDE={'Seebad':{end:-1,kopf:1,ein:315,w:[[310,1],[414,-1]]},'Rosenfeld':{end:-1,kopf:1,ein:315,w:[[310,1],[414,-1]]},'Steinach':{end:1,kopf:1,ein:300,w:[[17427,-1],[17331,1]]},'Flughafen':{end:1,ein:440,w:[[4426,-1],[4322,1],[4952,1],[5056,-1]]}},KOPF=80;
const TR={
M:{n:17760,x0:0,z0:0,a:-.05,
 st:{'Seebad':200,'Uferpark':1650,'Mühlbach':3500,'Neustadt':5200,'Westkreuz':6700,'Hauptbahnhof':8150,'Theaterplatz':9350,'Ostbahnhof':10650,'Klinikum':12050,'Weinberg':13700,'Burgtal':15600,'Steinach':17600},
 r:[[480,860,-900],[980,1380,800],[1950,2350,1000],[2600,3150,-1000],[3900,4500,-1200],[4600,4900,900],[7000,7450,-900],[7560,7880,800],[8420,8900,650],[9540,9950,-700],[10020,10400,900],[11420,11800,-850],[12300,12800,650],[12930,13380,-520],[13960,14450,-480],[14520,14960,460],[15050,15330,-650],[15900,16400,430],[16500,16980,-400],[17060,17380,520]],
 y:[[0,5],[400,5],[1300,4.5],[2000,5],[3300,14],[3700,14.5],[5000,18],[5400,18],[5950,20],[6350,20.5],[6560,24],[6850,24],[7700,18.5],[8330,18],[8420,17.6],[8980,2.5],[9240,2],[9460,2],[9760,3],[10300,17],[10800,17.4],[11350,18],[11900,24],[12200,24.6],[13550,48],[13850,49],[14300,57],[15450,80],[15750,81],[17480,120],[17760,120]],
 g:[[0,-.8,1.5,-6],[1900,-.8,1.5,-7],[2400,-.8,1.5,-1],[3000,-.8,1.2,-.6],[3150,-.8,1,-1],[4000,2.6,2,1],[4400,3,2,1],[4900,-.8,.6,.4],[6050,-.8,.4,.2],[6420,-3,0,0],[6540,-6.4,0,0],[6900,-6.4,0,0],[7300,-3,0,0],[7850,-.8,0,0],[8380,-.7,0,0],[8950,14.5,0,0],[9800,13,0,0],[10250,-.6,0,0],[11350,-.7,.3,0],[11750,-3.5,3,-1],[12200,-.8,4,-2],[12700,2,9,-4],[13400,-1,14,-9],[13900,-1,20,-12],[14330,3,26,6],[14420,16,32,20],[14700,34,34,22],[15020,14,30,8],[15120,1.5,28,-6],[15500,-.9,26,-10],[15850,-.9,26,-12],[16130,-4,24,-16],[16260,-26,14,-8],[16480,-31,8,-6],[16640,-8,22,-14],[16760,2,30,-16],[17300,1,30,-14],[17500,-.8,24,-10],[17760,-.8,24,-10]],
 t:[[8640,10010],[14400,15060]],
 v:[[6505,6920,'v'],[7178,7202,'b'],[11680,11705,'b'],[16170,16620,'a']],
 z:[[0,520,'badeort','ufer'],[520,2300,'villen','ufer'],[2300,3150,'feld','wiese'],[3150,3850,'dorf','dorf'],[3850,4700,'wald','feld'],[4700,5150,'platte','feld'],[5150,6100,'platte','vorstadt'],[6100,6450,'gewerbe','gewerbe'],[6450,7300,'stadt','stadt'],[7300,7950,'stadt','gewerbe'],[7950,8650,'city','stadt'],[8650,10000,'city','city'],[10000,11000,'stadt','stadt'],[11000,11700,'stadt','gewerbe'],[11700,12400,'klinik','vorstadt'],[12400,13200,'wein','vorstadt'],[13200,14300,'wein','wein'],[14300,15100,'wald','wald'],[15100,15850,'burg','dorf'],[15850,17250,'berg','berg'],[17250,17760,'bergdorf','berg']],
 q:[[1180,'bü'],[2520,'bü'],[3760,'bü'],[4250,'über'],[5650,'bü'],[7190,'unter'],[11692,'unter'],[12620,'über'],[13100,'bü'],[15350,'bü'],[17320,'bü']]},
B:{n:4300,ab:['M',mB,-1],st:{'Messegelände':1150,'Stadion':2550,'Rosenfeld':4100},
 r:[[30,500,520],[640,980,-750],[1420,1720,-1300],[2050,2300,900],[2880,3250,-900],[3500,3860,1100]],
 y:[[0,20],[450,20.5],[900,24],[1400,24],[2400,28],[2700,28],[3400,34],[4300,37]],
 g:[[0,-.8,.4,.4],[500,-.8,.3,.3],[1400,-.8,.3,.3],[1800,2,1.5,1],[2200,-.8,.6,.6],[2900,-.8,1,1],[3300,2.4,3,2],[3600,2,3,2],[3900,-.8,2,1],[4300,-.8,2,1]],
 t:[],v:[[728,752,'b']],
 z:[[0,380,'gewerbe','gewerbe'],[380,800,'messe','gewerbe'],[800,1600,'messe','messe'],[1600,2150,'wald','gewerbe'],[2150,2950,'stadion','park'],[2950,3700,'wald','feld'],[3700,4300,'vorstadt','vorstadt']],
 q:[[740,'unter'],[2050,'über'],[3100,'bü'],[3780,'bü']]},
D:{n:5300,ab:['M',mD,1],st:{'Speicherstadt':1000,'Containerhafen':2850,'Flughafen':4740},
 r:[[30,420,560],[500,800,1400],[1180,1480,900],[2150,2480,-800],[3050,3400,-700],[3560,3900,-900],[4100,4400,1000]],
 y:[[0,17.4],[350,17],[850,12],[1150,12],[1560,17.5],[2030,17.5],[2650,7],[3050,6.5],[4500,7],[5300,7]],
 g:[[0,-.7,.3,0],[400,-2,0,0],[850,-6.4,-1,-1],[1200,-6.4,-1,-1],[1420,-8,-1,-1],[1520,-13,-2,-2],[1600,-24,-1,-1],[1990,-24,-1,-1],[2080,-12,0,0],[2300,-4,0,0],[2650,-.8,0,-.6],[4000,-.8,.2,-.4],[5300,-.8,0,0]],
 t:[],v:[[700,1510,'v'],[1510,2070,'s']],
 z:[[0,380,'gewerbe','gewerbe'],[380,1520,'speicher','speicher'],[1520,2070,'','' ],[2070,3210,'hafen','hafen'],[3210,3560,'gewerbe','wiese'],[3560,4100,'wiese','feld'],[4100,5300,'flughafen','flughafen']],
 q:[[3780,'bü']]}};
/* Fernbahn: läuft südlich neben der Hauptstrecke, kommt aus dem Südwesten und biegt vor dem Stadttunnel nach Süden ab */
const FERN={a:4650,b:9500,off:s=>s<5900?16+((5900-s)/1250)**2*420:s>8560?16+((s-8560)/640)**2*330:16};

function glatt(a,w){const n=a.length,p=new Float64Array(n+1),o=new Float64Array(n),h=w>>1;for(let i=0;i<n;i++)p[i+1]=p[i]+a[i];for(let i=0;i<n;i++){const l=Math.max(0,i-h),r=Math.min(n,i+h+1);o[i]=(p[r]-p[l])/(r-l)}return o}
const punkte=(P,s,k)=>{let i=0;while(i<P.length-2&&P[i+1][0]<s)i++;const a=P[i],b=P[i+1],t=clamp((s-a[0])/(b[0]-a[0]),0,1);return mix(a[k],b[k],t)};
const IST=6.3; // Gleisabstand von der Mitte am Mittelbahnsteig
function trasse(id,o){const N=o.n,K=new Float64Array(N+1),c={id,N,o,X:new Float64Array(N+1),Z:new Float64Array(N+1),A:new Float64Array(N+1)};
  for(const[a,b,r]of o.r)for(let i=a;i<b;i++)K[i]=1/r;c.K=glatt(K,o.ab?56:90);
  let x=o.x0,z=o.z0,a=o.a;if(o.ab){const m=TRS[o.ab[0]],s=o.ab[1];x=m.X[s];z=m.Z[s];a=m.A[s]+(o.ab[2]<0?Math.PI:0)}
  for(let i=0;i<=N;i++){c.X[i]=x;c.Z[i]=z;c.A[i]=a;const h=a+c.K[i]/2;x+=Math.cos(h);z+=Math.sin(h);a+=c.K[i]}
  c.Y=glatt(Float64Array.from({length:N+1},(_,i)=>punkte(o.y,i,1)),180);if(o.ab){const m=TRS[o.ab[0]],d=o.ab[2];for(let i=0;i<440;i++)c.Y[i]=mix(m.Y[o.ab[1]+d*i],c.Y[i],sst(140,430,i))}const w=80;for(const n in o.st){const s=o.st[n];if(s>300&&s<N-300)continue}
  c.st=Object.entries(o.st).map(([n,s])=>({n,s,q:BHF[n],c:id,...ENDE[n]}));
  c.of=new Float64Array(N+1).fill(2);for(const q of c.st)if(q.q.k==='m')for(let i=Math.max(0,q.s-240);i<=Math.min(N,q.s+240);i++)c.of[i]=Math.max(c.of[i],mix(IST,2,sst(PL/2+8,PL/2+135,Math.abs(i-q.s))));
  if(id==='D')for(let i=5140;i<=N;i++)c.of[i]=2+.8*sst(5140,5170,i);c.T=new Uint8Array(N+1);for(const[a,b]of o.t)c.T.fill(1,a,b+1);c.B=new Uint8Array(N+1);for(const[a,b]of o.v)c.B.fill(1,a,b+1);
  // Geschwindigkeit: Bogen, Endbahnhof, Weiche, danach kurze Stücke zusammenfassen
  c.V=new Float32Array(N+1);for(let i=0;i<=N;i++){const k=Math.abs(c.K[i]),r=k>1e-5?1/k:1e9;c.V[i]=Math.min(id==='M'&&i>5600&&i<11300?80:id==='M'&&i>12900?90:id==='M'?120:100,r<560?70:r<760?80:r<1000?100:120)}
  return c}
function zusammen(V,min=380){let ch=true,n=0;while(ch&&n++<60){ch=false;const g=[];for(let i=0,a=0;i<=V.length;i++)if(i===V.length||V[i]!==V[a]){g.push([a,i,V[a]]);a=i}for(let j=0;j<g.length;j++){const[a,b,v]=g[j],l=g[j-1]?.[2]??0,r=g[j+1]?.[2]??0;if(b-a<min&&(v>l||v>r)&&g.length>1){const m=Math.max(l<v?l:0,r<v?r:0);if(m){V.fill(m,a,b);ch=true;break}}}}}
function umdrehen(c){const N=c.N,rev=(a,f=v=>v)=>{const o=new a.constructor(N+1);for(let i=0;i<=N;i++)o[i]=f(a[N-i]);return o};
  for(const k of['X','Z','Y','of','T','B','V'])c[k]=rev(c[k]);c.A=rev(c.A,v=>v+Math.PI);c.K=rev(c.K,v=>-v);for(const q of c.st)q.s=N-q.s;c.st.reverse();
  const o=c.o,f=a=>a.map(([a,b,...r])=>[N-b,N-a,...r]).reverse();c.o={...o,t:f(o.t),v:f(o.v),z:o.z.map(([a,b,l,r])=>[N-b,N-a,r,l]).reverse(),g:o.g.map(([s,r,L,R])=>[N-s,r,R,L]).reverse(),q:o.q.map(([s,k])=>[N-s,k]).reverse()}}
const TRS={};TRS.M=trasse('M',TR.M);TRS.B=trasse('B',TR.B);umdrehen(TRS.B);TRS.D=trasse('D',TR.D);
for(const k in TRS){const c=TRS[k];for(const q of c.st)if(q.end)q.end<0?c.V.fill(60,0,q.n==='Rosenfeld'?560:520):c.V.fill(60,q.s-(k==='D'?430:290));zusammen(c.V);
 // Den 60er-Weichenabschnitt erst danach eintragen: Die Zusammenfassung darf ihn nicht auf die vorgelagerten Bögen ausdehnen.
 if(k==='D')c.V.fill(60,0,230);if(k==='B')c.V.fill(60,c.N-230);
 c.k0=0;c.k1=c.N;for(const q of c.st)if(q.kopf)q.end<0?c.k0=q.s-KOPF:c.k1=q.s+KOPF}
{const m=TRS.M,n=FERN.b-FERN.a,c={id:'F',N:n,o:{t:[],v:[],z:[],q:[],g:[]},X:new Float64Array(n+1),Z:new Float64Array(n+1),A:new Float64Array(n+1),Y:new Float64Array(n+1),K:new Float64Array(n+1),of:new Float64Array(n+1).fill(2),T:new Uint8Array(n+1),B:new Uint8Array(n+1),V:new Float32Array(n+1).fill(140),st:[]};
 for(let i=0;i<=n;i++){const s=FERN.a+i,d=FERN.off(s),a=m.A[s];c.X[i]=m.X[s]-Math.sin(a)*d;c.Z[i]=m.Z[s]+Math.cos(a)*d;c.Y[i]=s<8300?m.Y[s]:mix(m.Y[8300],19,sst(8300,8700,s))}
 for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1);c.A[i]=Math.atan2(c.Z[b]-c.Z[a],c.X[b]-c.X[a])}
 c.B.fill(1,6505-FERN.a,6920-FERN.a);c.k0=0;c.k1=n;c.B.fill(1,7178-FERN.a,7202-FERN.a);c.o.v=[[6505-FERN.a,6920-FERN.a,'v'],[7178-FERN.a,7202-FERN.a,'b']];TRS.F=c}
const re=(c,s)=>{const i=clamp(s,0,c.N),j=Math.min(c.N-1,i|0),t=i-j;return[c.A,j,t]};
// Punkt neben der Trasse: s längs, d nach rechts (Blick in Zählrichtung), h über Schiene. Schreibt nach o
const ort=(c,s,d=0,h=0,o=[0,0,0])=>{let e=0;if(s<0){e=s;s=0}else if(s>c.N){e=s-c.N;s=c.N}const j=Math.min(c.N-1,s|0),t=s-j,a=c.A[j]+(c.A[j+1]-c.A[j])*t,C=Math.cos(a),S=Math.sin(a);o[0]=c.X[j]+(c.X[j+1]-c.X[j])*t-S*d+C*e;o[2]=c.Z[j]+(c.Z[j+1]-c.Z[j])*t+C*d+S*e;o[1]=c.Y[j]+(c.Y[j+1]-c.Y[j])*t+h;return o};
const wink=(c,s)=>{const j=clamp(s|0,0,c.N);return c.A[j]};
const an=(a,s)=>{const i=clamp(s,0,a.length-1),j=Math.min(a.length-2,i|0);return a[j]+(a[j+1]-a[j])*(i-j)};

/* ───── Weichen ─────
   WEI: Zweiggleise in Maßen der Stammtrasse h. dl(k) seitlicher Abstand k Meter hinter dem Weichenanfang, sg Seite, zu der es weggeht.
   Mit c: ganze Trasse zweigt zweigleisig ab. Ohne c: einzelne Verbindung zwischen den beiden Gleisen von a bis b, v0 Ausgangsgleis */
const WEI=[],HERZ=1.51,WL=176;
for(const[id,s0,d,sg]of[['B',mB,-1,-1],['D',mD,1,1]]){const c=TRS[id],M=TRS.M,sB=k=>d<0?c.N-k:k,sM=k=>s0+d*k,D=[],R={};
  for(const v of[-1,1]){const a=[];for(let k=0;k<=WL+12;k++){const p=ort(c,sB(k),v*2);let s=sM(k),q,A;for(let n=0;n<4;n++){q=ort(M,s);A=an(M.A,s);s+=(p[0]-q[0])*Math.cos(A)+(p[2]-q[2])*Math.sin(A)}q=ort(M,s);a.push([Math.abs(s-s0),-(p[0]-q[0])*Math.sin(A)+(p[2]-q[2])*Math.cos(A)])}
    // auf ganze Meter der Stammtrasse umrechnen
    const r=[];let j=0;for(let k=0;k<=WL;k++){while(j<a.length-2&&a[j+1][0]<k)j++;const t=clamp((k-a[j][0])/(a[j+1][0]-a[j][0]),0,1);r.push(mix(a[j][1],a[j+1][1],t))}R[v]=r}
  for(let k=0;k<=WL;k++)D.push(Math.max(0,sg*(R[1][k]+R[-1][k])/2));
  const w={c,h:M,sg,d,sB,sM,D,R,dl:k=>an(D,k),k:e=>{let k=0;while(k<WL&&D[k]<e)k++;return k?k-1+(e-D[k-1])/(D[k]-D[k-1]):0}};w.kA=w.k(.012);WEI.push(w)}
for(const id of['M','B','D'])for(const q of TRS[id].st)for(const[a,v0]of q.w||[]){const L=84,dl=k=>4*sst(0,L,k),w={h:TRS[id],a,b:a+L,L,v0,sg:-v0,dl,lat:s=>v0*2-v0*dl(s-a),stamm:[()=>-2,()=>2],k:e=>{let l=0,r=L;for(let i=0;i<30;i++){const m=(l+r)/2;dl(m)<e?l=m:r=m}return l}};w.kA=w.k(.012);WEI.push(w)}
/* Ostbahnhof: sechs Gleise. Neben den Gleisen der Stammstrecke (3 und 4) liegen die Überholgleise 2 und 5 für die S2 und südlich die Gleise 6 und 7,
   an denen Regionalzüge und Verstärker stehen. ogl liefert die Seitenlage bei s */
const OB=10650,OBL=290,obx=s=>Math.abs(s-OB),istOst=(c,s,m=OBL)=>c.id==='M'&&Math.abs(s-OB)<m;
const ogl={a:s=>an(TRS.M.of,s)+4.4*(1-sst(88,235,obx(s))),b:s=>2+19*(1-sst(92,OBL,obx(s))),c:s=>ogl.b(s)+4.4*(1-sst(92,190,obx(s)))};
for(const[v,x,lat,par]of[[-1,235,s=>-ogl.a(s),s=>-an(TRS.M.of,s)],[1,OBL,ogl.b,s=>an(TRS.M.of,s)],[1,235,ogl.a,s=>an(TRS.M.of,s)],[1,190,ogl.c,ogl.b]]){const a=OB-x,L=2*x,dl=k=>Math.abs(lat(a+k)-par(a+k)),w={h:TRS.M,neben:1,a,b:a+L,L,v0:v,sg:v,dl,lat,stamm:[par],haupt:par!==ogl.b,k:e=>{let l=0,r=L/2;for(let i=0;i<30;i++){const m=(l+r)/2;dl(m)<e?l=m:r=m}return l}};w.kA=w.k(.012);WEI.push(w)}
/* Fernbahn am Hauptbahnhof: Gleis 7 neben dem Bahnsteig, an beiden Enden über Weichen mit dem südlichen Ferngleis verbunden (Maße der Trasse F) */
const HF=8150-FERN.a,HFL=282,hfx=s=>Math.abs(s-HF),gl7=s=>2+9*(1-sst(114,HFL,hfx(s)));
{const a=HF-HFL,L=2*HFL,w={h:TRS.F,neben:1,a,b:a+L,L,v0:1,sg:1,dl:k=>gl7(a+k)-2,lat:gl7,stamm:[()=>2],haupt:true,k:e=>{let l=0,r=L/2;for(let i=0;i<30;i++){const m=(l+r)/2;gl7(a+m)-2<e?l=m:r=m}return l}};w.kA=w.k(.012);WEI.push(w)}
/* Überleitstellen: zwei gegenläufige Verbindungen hintereinander, damit man aus beiden Richtungen aufs Gegengleis und zurück kommt.
   UEL: Abschnitt zwischen zwei Bahnhöfen mit Überleitstelle bei P und Q, bau: Anfang einer möglichen Baustelle */
const UEL=[{k:'M',P:1920,Q:3045,bau:2620},{k:'M',P:3775,Q:4770,bau:4380},{k:'M',P:12310,Q:13265,bau:12770},{k:'B',P:2010,Q:2710,bau:2370},{k:'D',P:3110,Q:4300,bau:3900}],UE=104;
const verbindung=(h,a,v0)=>{const L=84,dl=k=>4*sst(0,L,k),w={h,a,b:a+L,L,v0,sg:-v0,dl,ueber:1,lat:s=>v0*2-v0*dl(s-a),stamm:[()=>-2,()=>2],k:e=>{let l=0,r=L;for(let i=0;i<30;i++){const m=(l+r)/2;dl(m)<e?l=m:r=m}return l}};w.kA=w.k(.012);WEI.push(w);return w};
for(const u of UEL){u.p=[u.P,u.Q].map(a=>[verbindung(TRS[u.k],a,1),verbindung(TRS[u.k],a+UE,-1)])}
/* Fahrweg auf dem Gegengleis: Seitenlage, solange eine Störung oder Baustelle das eigene Gleis d sperrt. von/bis in Fahrtrichtung */
const gegenlage=(u,d,s)=>{const[a,b]=d>0?u.p:[u.p[1],u.p[0]],x=a[0],y=b[1];return(s-(d>0?x.a:x.b))*d<=0||(s-(d>0?y.b:y.a))*d>=0?null:s>=x.a&&s<=x.b?x.lat(s):s>=y.a&&s<=y.b?y.lat(s):-d*2};
// Seitenlage des eigenen Gleises einer Linie: Die S2 hält am Ostbahnhof außen
const spur=(l,c,s,d)=>d*(l.id==='S2'&&istOst(c,s,235)?ogl.a(s):c.of[s]);

/* ───── Linien und Fahrwege ───── */
const LIN=[
 {id:'S1',c:'#2f8a3c',nm:'Bergbahn',w:[['M',0,TRS.M.N]],tx:'Vom See durch die Stadt in die Berge'},
 {id:'S2',c:'#c2347f',nm:'Messe und Flughafen',w:[['B',0,TRS.B.N],['M',mB,mD],['D',0,TRS.D.N]],tx:'Von Rosenfeld über Stadion und Messe zum Flughafen'},
 {id:'S3',c:'#2b6fc4',nm:'See und Hafen',w:[['M',0,mD],['D',0,TRS.D.N]],tx:'Vom See durch die Stadt über den Fluss zum Hafen'}];
/* Signale je Trasse und Richtung: a Ausfahrt, e Einfahrt, b Block, w vor Verzweigung */
const SIG={};let sigNr=0;
for(const k of['M','B','D'])for(const d of[1,-1]){const c=TRS[k],L=[],P=c.st.map(q=>q.s),frei=(s,m)=>L.every(g=>Math.abs(g.s-s)>m);
  for(const q of c.st){const e=q.s-d*(q.end===d?q.ein:q.end&&!q.kopf?432:PL/2+(q.n==='Ostbahnhof'?250:150)),a=q.kopf&&q.end===d?-1:q.s+d*(PL/2+16);if(e>20&&e<c.N-20)L.push({s:e,t:'e',q});if(a>60&&a<c.N-60)L.push({s:a,t:'a',q})}
  if(k==='M')L.push({s:d>0?mB-130:mD+130,t:'w'});
  // Hauptsignale rund 40 m vor dem 60er-Weichenabschnitt, auf der Stammstrecke ergänzt.
  // Auf den Zweigstrecken das bisherige Weichensignal hierher verlegen, statt einen zu kurzen Block zu erzeugen.
  if(k==='M')L.push({s:d>0?mD-40:mB+40,t:'w'});
  if(k==='B'&&d>0){let s=c.N;while(s>1&&c.V[s]===60)s--;L.push({s:s-39,t:'w'})}
  if(k==='D'&&d<0){let s=0;while(s<c.N-1&&c.V[s]===60)s++;L.push({s:s+39,t:'w'})}
  L.sort((a,b)=>a.s-b.s);const E=[...L];for(let i=1;i<E.length;i++){const a=E[i-1].s,b=E[i].s,n=Math.round((b-a)/800);for(let j=1;j<n;j++)L.push({s:Math.round(a+(b-a)*j/n),t:'b'})}
  L.sort((a,b)=>(a.s-b.s)*d);L.forEach((g,i)=>{g.c=k;g.d=d;g.i=i;g.k=k+(d>0?'+':'-')+i;g.nr=++sigNr;g.zug=null});SIG[k+d]=L}
// Signale der Fernbahn: Einfahrt und Ausfahrt am Hauptbahnhof, dazwischen Blocksignale. u: Weg in Fahrtrichtung
for(const d of[1,-1]){const N=TRS.F.N;SIG['F'+d]=[-3,-2,-1,'e','a',1,2].map(q=>q==='a'?HF+d*120:q==='e'?HF-d*330:q<0?HF-d*(330-q*850):HF+d*(120+q*600)).map(s=>Math.abs(s-Math.round(s/58)*58)<10?Math.round(s/58)*58-d*12:s).filter(s=>s>150&&s<N-250).map((s,i)=>({s,t:'f',c:'F',d,i,u:d>0?s:N-s,nr:++sigNr,bild:0}))}
// Signale an Gleisen, auf denen Züge nur warten: [Trasse, s, Richtung, Seitenlage]
const SIGX=[['F',HF+120,1,11+3.1],['F',HF-120,-1,11-3.1],['M',OB+93,1,21+2.2],['M',OB-93,-1,21-3],['M',OB+93,1,25.4+3],['M',OB-93,-1,25.4-2.2],['D',5172,-1,0]].map(([c,s,d,lat])=>({c,s,d,lat,t:'x',nr:++sigNr,bild:0}));
const BEL=new Map(); // Belegung: Abschnitt -> Zug
function weg(L,d,um){// um: Abschnitt aus UEL, in dem auf dem Gegengleis gefahren wird
  const gl=(w,s)=>um&&w.k===um.k?gegenlage(um,d,s):null; // Fahrweg einer Linie in Fahrtrichtung, 1 m Raster, Mitte des eigenen Gleises
  const W=(d>0?L.w:[...L.w].reverse()).map(([k,a,b])=>({c:TRS[k],k,a:d>0?a:b,b:d>0?b:a,l:b-a}));let n=0;for(const w of W){w.u=n;n+=w.l}
  const p={L,d,W,N:n,X:new Float64Array(n+1),Y:new Float64Array(n+1),Z:new Float64Array(n+1),A:new Float64Array(n+1),K:new Float32Array(n+1),V:new Float32Array(n+1),T:new Uint8Array(n+1),st:[],sg:[]};
  const o=[0,0,0];for(const w of W)for(let i=0;i<=w.l;i++){const s=w.a+d*i,u=w.u+i;const gg=gl(w,s);ort(w.c,s,gg??spur(L,w.c,s,d),0,o);p.X[u]=o[0];p.Y[u]=o[1];p.Z[u]=o[2];p.K[u]=w.c.K[s]*d;p.V[u]=L.id==='S2'&&istOst(w.c,s,235)?Math.min(60,w.c.V[s]):w.c.V[s];if(gg!==null)p.V[u]=Math.min(p.V[u],um.art===1&&gg===-d*2&&gl(w,s+90)===-d*2&&gl(w,s-90)===-d*2?80:60);p.T[u]=w.c.T[s]}
  for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1);p.A[i]=Math.atan2(p.Z[b]-p.Z[a],p.X[b]-p.X[a])}for(let i=1;i<=n;i++){while(p.A[i]-p.A[i-1]>Math.PI)p.A[i]-=2*Math.PI;while(p.A[i]-p.A[i-1]<-Math.PI)p.A[i]+=2*Math.PI}
  const g=new Float64Array(n+1);for(let i=0;i<=n;i++)g[i]=(p.Y[Math.min(n,i+10)]-p.Y[Math.max(0,i-10)])/(Math.min(n,i+10)-Math.max(0,i-10));p.G=g;
  for(const w of W){const in_=s=>(s-w.a)*d>=0&&(w.b-s)*d>=0,U=s=>w.u+(s-w.a)*d;for(const q of w.c.st)if(in_(q.s))p.st.push({...q,u:U(q.s),aus:L.id==='S2'&&q.n==='Ostbahnhof'?1:0,side:q.q.k==='m'&&!(L.id==='S2'&&q.n==='Ostbahnhof')?-1:1});for(const x of SIG[w.k+d])if(in_(x.s)&&Math.abs(x.s-w.b)>1)p.sg.push({x,u:U(x.s)})}
  p.st.sort((a,b)=>a.u-b.u);p.sg.sort((a,b)=>a.u-b.u);
  let ein=null;if(um){const w=W.find(w=>w.k===um.k),U=s=>w.u+(s-w.a)*d,s0=d>0?um.P:um.Q+UE+84,s1=d>0?um.Q+UE+84:um.P;p.um={u0:U(s0),u1:U(s1)};p.sg=p.sg.filter(g=>!(g.u>p.um.u0&&g.u<p.um.u1));ein=p.sg.filter(g=>g.u<p.um.u0).pop()}
  // Belegungen je Abschnitt zwischen zwei Signalen; Abschnitt −1 liegt vor dem ersten Signal
  const bl=(u0,u1)=>{const r=new Set();for(const w of W){const a=Math.max(u0,w.u),b=Math.min(u1,w.u+w.l);if(b-a<2)continue;const s0=w.a+d*(a-w.u)+d,s1=w.a+d*(b-w.u)-d,S=SIG[w.k+d];let i=-1;S.forEach((g,j)=>{if((g.s-s0)*d<=0)i=j});r.add(w.k+(d>0?'+':'-')+i);for(let j=i+1;j<S.length;j++)if((s1-S[j].s)*d>0)r.add(S[j].k)}return r};
  p.sg.forEach((g,i)=>{g.i=i;g.e=p.sg[i+1]?.u??n;g.r=bl(g.u,g.e)});p.r0=bl(0,p.sg[0].u);
  // Das Ausfahrsignal vor dem Gegengleis braucht alle Abschnitte der Gegenrichtung
  if(ein){const S=SIG[um.k+-d],a=Math.min(um.P,um.Q)-3,b=um.Q+UE+87;S.forEach((g,j)=>{const e=S[j+1]?.s??(d>0?0:TRS[um.k].N);if(Math.max(g.s,e)>a&&Math.min(g.s,e)<b)ein.r.add(g.k)})}
  const x=(k,s)=>{for(const w of W)if(w.k===k&&(s-w.a)*d>=0&&(w.b-s)*d>=0)return w.u+(s-w.a)*d;return-1};
  const hat=k=>W.some(w=>w.k===k),kr=(n,u)=>{const g=[...p.sg].reverse().find(g=>g.u<u);if(g)g.r.add(n)};
  // Niveaugleiche Kreuzungen an den beiden Abzweigen
  if(hat('B')&&d>0)kr('XW',x('M',mB));if(!hat('B')&&d<0)kr('XW',x('M',mB));if(hat('D')&&d<0)kr('XE',x('M',mD));if(!hat('D')&&d>0)kr('XE',x('M',mD));
  for(const g of p.sg)g.r=[...g.r];p.r0=[...p.r0];
  // Abzweig: niedrigere Geschwindigkeit am Signal davor anzeigen
  for(const g of p.sg){let v=999;for(let u=g.u;u<Math.min(g.e,g.u+700);u++)v=Math.min(v,p.V[u]);g.v=p.V[g.u|0]>v?v:0}
  // Zungenspitzen und Herzstücke der Weichen für das Klackklack
  p.kl=[];const wk=(k,s)=>{const u=x(k,s);if(u>0)p.kl.push(u)};
  for(const w of WEI){const an_=w.c?hat(w.c.id)?w.c:TRS.M:w.h,s=k=>w.c?an_===w.c?w.sB(k):w.sM(k):w.a+k;
   const v=d; // eigenes Gleis: rechts in Fahrtrichtung
   if(w.c){wk(an_.id,s(w.kA));wk(an_.id,s(w.k(HERZ)));const quer=an_===w.c?v===-w.sg:v===w.sg;if(quer)for(const e of[4-HERZ,4,4+HERZ])wk(an_.id,s(w.k(e)))}
   else if(w.h===TRS.F)continue;else if(w.neben){if(w.haupt&&x('M',w.a)>=0&&d===w.v0)for(const k of[w.kA,w.k(HERZ),w.L-w.k(HERZ),w.L-w.kA])wk('M',w.a+k)}
   else if(x(w.h.id,w.a)>=0){const m=um&&w.h.id===um.k?gegenlage(um,d,(w.a+w.b)/2):null;if(m!==null&&Math.abs(m)<1.9){for(const k of[w.kA,w.k(HERZ),w.L-w.k(HERZ),w.L-w.kA])wk(w.h.id,w.a+k);continue}const eig=(m!==null?-v:v)===w.v0;wk(w.h.id,eig?w.a+w.kA:w.b-w.kA);wk(w.h.id,eig?w.a+w.k(HERZ):w.b-w.k(HERZ))}}
  p.kl.sort((a,b)=>a-b);
  return p}
const WEG=LIN.map(L=>[weg(L,1),weg(L,-1)]);
const pos=(p,u,d=0,h=0,o=[0,0,0])=>{let e=0;if(u<0){e=u;u=0}else if(u>p.N){e=u-p.N;u=p.N}const j=Math.min(p.N-1,u|0),t=u-j,a=p.A[j]+(p.A[j+1]-p.A[j])*t,C=Math.cos(a),S=Math.sin(a);o[0]=p.X[j]+(p.X[j+1]-p.X[j])*t-S*d+C*e;o[1]=p.Y[j]+(p.Y[j+1]-p.Y[j])*t+h;o[2]=p.Z[j]+(p.Z[j+1]-p.Z[j])*t+C*d+S*e;return o};
const teil=(p,u)=>{const w=p.W.find(w=>u<=w.u+w.l)||p.W[p.W.length-1];return[w.c,w.a+p.d*(u-w.u)]};

/* ───── Fahrplan: Laufzeiten aus einer zügigen Fahrt, Zehnminutentakt, Zeitlagen auf der Stammstrecke versetzt ───── */
const TAKT=600,HALT=q=>q.n==='Hauptbahnhof'?45:30,SP=PL/2-5; // SP: Halteplatz der Zugspitze hinter der Bahnsteigmitte
function plan(p){const cap=new Float64Array(p.N+1);for(let i=0;i<=p.N;i++){let m=999;for(let j=Math.max(0,i-140);j<=i;j+=5)m=Math.min(m,p.V[j]);cap[i]=m/3.6*.95}
  p.halt=p.st.map(q=>q.u+SP);{const q=p.st[p.st.length-1];p.kehr=q.kopf?0:p.N-10;p.prell=q.kopf?p.halt[p.halt.length-1]+5.4:p.N-5}p.arr=[0];p.dep=[0];p.tp=new Float32Array(p.N+1);
  for(let k=1;k<p.halt.length;k++){const a=Math.round(p.halt[k-1]),b=Math.round(p.halt[k]),n=b-a,v=new Float64Array(n+1);for(let j=1;j<=n;j++)v[j]=Math.min(cap[a+j],Math.sqrt(v[j-1]**2+2*Math.max(.12,Math.min(.85,13/Math.max(1,v[j-1]))-9.81*p.G[a+j]*.8)));v[n]=0;for(let j=n-1;j>=0;j--)v[j]=Math.min(v[j],Math.sqrt(v[j+1]**2+1.25));
    let t=p.dep[k-1]+4;for(let j=0;j<n;j++){t+=2/Math.max(.3,v[j]+v[j+1])*1.06;p.tp[a+j+1]=t}p.arr[k]=Math.round((t+4)/5)*5;p.dep[k]=p.arr[k]+HALT(p.st[k])}p.dau=p.arr[p.arr.length-1]}
for(const w of WEG)for(const p of w)plan(p);
{const zeit=(p,n)=>p.arr[p.st.findIndex(q=>q.n===n)],tpu=(p,k,s)=>{for(const w of p.W)if(w.k===k&&(s-w.a)*p.d>=0&&(w.b-s)*p.d>=0)return p.tp[Math.round(w.u+(s-w.a)*p.d)];return null};
 [0,2,1].forEach((l,i)=>WEG[l][0].ph=i*200-zeit(WEG[l][0],'Westkreuz'));let best=-1,bp=0;
 for(let q=0;q<600;q+=5){[0,2,1].forEach((l,i)=>WEG[l][1].ph=q+i*200-zeit(WEG[l][1],'Ostbahnhof'));let m=1e9;const ab=(a,b)=>{const x=((a-b)%600+600)%600;m=Math.min(m,x,600-x)};
  for(const l of[0,2])ab(WEG[1][0].ph+tpu(WEG[1][0],'M',mB+1),WEG[l][1].ph+tpu(WEG[l][1],'M',mB));for(const l of[1,2])ab(WEG[l][1].ph+tpu(WEG[l][1],'M',mD-1),WEG[0][0].ph+tpu(WEG[0][0],'M',mD));if(m>best){best=m;bp=q}}
 [0,2,1].forEach((l,i)=>WEG[l][1].ph=bp+i*200-zeit(WEG[l][1],'Ostbahnhof'));self.kreuzLuft=best}
