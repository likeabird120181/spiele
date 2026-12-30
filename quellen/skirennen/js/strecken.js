'use strict';
/* ───── Streckendaten ─────
   Eckdaten (Länge, Start- und Zielhöhe) nach veröffentlichten Angaben der Veranstalter bzw. Wikipedia,
   Abschnitte und Kurvenfolge nach Streckenbeschreibungen nachempfunden (kein Vermessungsmodell).
   Abschnitt: [Name, Länge m, Gefälle %, Fahrtrichtung in Grad (rechts +), Pistenbreite m, Zusätze]
   Zusätze: j Schanzenhöhe am Ende (m) · e Weichheit der Richtungsänderung (m, klein = eng) · eis 0..1 · q Querneigung (+ = rechts höher)
            f Felsen am Rand · br Bahnbrücke · huette Hof neben der Strecke · pub Zuschauer · welle Bodenwellen (m) */
const STRECKEN=[
{id:'streif',name:'Streif',ort:'Kitzbühel',land:'AUT',laenge:3312,start:1665,ziel:805,rek:111.58,sg:560,sgn:'Seidlalm-Start',
 text:'Die berüchtigtste Abfahrt der Welt. Nach acht Sekunden kommt schon die Mausefalle.',
 li:.12,re:-.10,wald:2100,dichte:1.05,sonne:[-.55,.5,-.35],dorf:130,gebirge:{h:750,rund:.75},
 gipfel:[[900,7200,1350,2600,.5],[-1900,7800,1200,2500,.4],[3300,5200,1100,2300,.4],[-4200,4300,1000,2300,.3]],
 ab:[['Startschuss',125,50,0,22],['Mausefalle',42,38,4,24,{j:1.02,pub:1}],['Mausefalle',85,84,4,30,{eis:.4}],['Kompression',50,20,2,30],['Karussell',85,18,-44,28,{e:20,eis:.4,q:.07}],['Steilhang',175,58,14,30,{e:26,eis:1,f:1}],['Steilhang-Ausfahrt',70,38,50,26,{e:22,eis:1,q:-.05}],
  ['Brückenschuss',260,13,34,16],['Gschöss',300,10,12,18],['Alte Schneise',240,31,-14,26,{welle:.35}],['Alte Schneise',200,27,14,26,{welle:.35}],['Seidlalmsprung',60,24,8,30,{j:.8,huette:1,pub:1}],['Seidlalm',190,37,-20,32],['Lärchenschuss',330,22,16,26,{welle:.25}],['Oberhausberg',150,17,-24,30],
  ['Hausbergkante',60,26,-10,32,{j:1.1,pub:1}],['Hausberg',115,68,-6,36,{eis:.6,pub:1}],['Hausberg-Kompression',55,22,-40,34,{e:20,eis:.6}],['Traverse',165,26,-46,30,{eis:.9,q:.12,welle:.3}],['Zielschusskante',85,27,-2,32,{e:22,j:.55}],['Zielschuss',250,60,4,38,{welle:.2,pub:1}],['Zielsprung',30,24,0,40,{j:.7,pub:1}],['Ziel',150,22,0,42,{pub:1}]]},
{id:'lauberhorn',name:'Lauberhorn',ort:'Wengen',land:'SUI',laenge:4480,start:2315,ziel:1287,rek:144.23,lw:.74,sg:620,sgn:'Start Minschkante',
 text:'Die längste Abfahrt im Weltcup, vor Eiger, Mönch und Jungfrau. Kraft einteilen und das Tempo mitnehmen.',
 li:.05,re:.16,wald:1850,dichte:.8,sonne:[.5,.45,.45],dorf:70,gebirge:{h:900,rund:.35},
 gipfel:[[-1500,3600,2500,2100,.9],[-2700,5000,2650,2300,.8],[-900,6300,2800,2600,.8],[1700,7800,2300,2600,.6],[4200,4300,1300,2300,.4]],
 ab:[['Startschuss',330,29,0,40,{welle:.2}],['Russisprung',40,20,6,36,{j:.9}],['Russisprung',120,38,12,36],['Traversenschuss',330,20,44,30,{q:-.06}],['Panoramakurve',200,18,-10,34],['Girmschbiel',290,21,-34,34,{welle:.3}],['Hundschopf-Einfahrt',80,33,-6,18,{e:24}],['Hundschopf',25,28,6,14,{j:.12,f:2,pub:1}],['Hundschopf',90,68,8,28,{f:1,pub:1}],['Minschkante',75,32,40,32,{e:24,pub:1}],['Minschkante',35,30,44,32,{j:.45,pub:1}],['Canadian Corner',150,33,52,32],
  ['Alpweg',190,16,38,9,{e:26}],['Kernen-S',55,14,62,15,{e:13,pub:1}],['Kernen-S',60,17,-20,15,{e:12,pub:1}],['Brüggli',150,24,8,22,{e:20}],['Wasserstation',130,19,16,17,{br:1,pub:1}],['Langentrejen',480,16,-10,26],['Langentrejen',420,15,14,26],['Haneggschuss',230,34,2,34],['Haneggschuss',260,47,-4,36,{pub:1}],['Silberhornsprung',35,17,-6,34,{j:1}],['Seilersboden',250,24,-34,32],['Österreicherloch',170,28,20,28,{welle:.4}],['Ziel-S',100,31,48,22,{e:18,eis:.7}],['Ziel-S',85,37,-32,22,{e:18,eis:.7}],['Zielhangkante',35,30,0,26,{e:20,j:.7}],['Zielhang',120,56,2,34,{pub:1,eis:.4}],['Ziel',130,18,0,38,{pub:1}]]},
{id:'stelvio',name:'Stelvio',ort:'Bormio',land:'ITA',laenge:3442,start:2255,ziel:1245,rek:113.0,lw:1.1,sg:610,sgn:'Start Fontana Lunga',
 text:'Dunkel, eisig, ohne eine Sekunde Pause: die Stelvio gilt als die kräftezehrendste Abfahrt.',
 li:.10,re:-.14,wald:2150,dichte:1.15,sonne:[.7,.32,.35],dorf:120,gebirge:{h:1250,rund:.5},
 gipfel:[[-1500,7000,2100,2800,.5],[1900,7600,2000,2800,.5],[4300,5000,1900,2600,.5],[-4300,4600,1900,2600,.5]],
 ab:[['Partenza',120,63,0,24,{eis:.5}],['Salto Rocca',40,36,4,28,{j:.9,f:1,pub:1}],['La Rocca',110,58,8,30,{eis:.7,f:1}],['Canalino Sertorelli',150,42,-26,24,{f:1,eis:.4}],['Canalino Sertorelli',150,40,18,24,{eis:.4}],['Fontana Lunga',220,28,40,28,{welle:.4}],['Fontana Lunga',180,27,-6,30,{welle:.4}],['Pian dell’Orso',210,16,-28,30],['Curva Ciuk',130,30,26,28,{eis:.8}],['Carcentina',260,31,52,26,{q:.11,eis:1,welle:.4}],['Carcentina',110,34,-8,28,{e:24,eis:1}],['Salto San Pietro',45,25,-4,30,{j:1.1,pub:1}],['Muro San Pietro',150,52,-10,34,{eis:.5}],['Sali dell’Ermellino',170,27,-44,28,{eis:.6}],['Sali dell’Ermellino',160,28,12,28,{welle:.35}],['Bosco Basso',230,25,38,26],['Curva Feleit',130,30,-16,28,{eis:.8}],['La Konta',190,43,16,30,{eis:.9,welle:.3}],['La Konta',150,38,-22,30,{eis:.7}],['Salto finale',40,24,0,34,{j:.8,pub:1}],['Muro finale',130,44,2,38,{pub:1}],['Traguardo',130,18,0,40,{pub:1}]]},
{id:'saslong',name:'Saslong',ort:'Gröden',land:'ITA',laenge:3446,start:2249,ziel:1410,rek:116.0,lw:1.04,sg:590,sgn:'Super-G-Start auf 2000 m',
 text:'Unter dem Langkofel: Kamelbuckel springen und auf der Ciaslat-Wiese im Rhythmus der Wellen bleiben.',
 li:.13,re:-.06,wald:2200,dichte:.95,sonne:[-.45,.5,.5],dorf:100,gebirge:{h:700,rund:.7},
 gipfel:[[-1900,1000,1500,900,2],[-2350,2100,1350,800,2],[-2000,3300,900,700,2],[2600,6200,1200,1500,2],[-1700,8200,1100,1700,2],[4300,3400,1000,2300,.5]],
 ab:[['Startschuss',170,44,0,30],['Spinel',150,24,18,32],['Sochers-Mauer',55,26,8,32,{j:.8}],['Sochers-Mauer',120,52,2,34,{eis:.4}],['Moro-Sprung',200,22,-20,30,{j:.7}],['Moro-Kurve',130,28,-42,30,{eis:.4}],['Looping',160,17,-4,28,{welle:.6}],['Mauer',45,22,14,32,{j:.8}],['Mauer',130,46,16,34],['Kamelbuckel',90,16,4,30,{j:.7}],['Kamelbuckel',45,24,2,30,{j:.9,pub:1}],['Kamelbuckel',45,14,0,32,{j:1.7,pub:1}],['Kamelbuckel',90,44,0,34],['Hexenschuss',240,20,-16,28],['Ciaslat-Einfahrt',90,30,26,28],['Ciaslat',120,29,48,26,{welle:.7,huette:1}],['Ciaslat',120,28,-24,26,{welle:.8}],['Ciaslat',120,29,30,26,{welle:.8,huette:1}],['Ciaslat',110,28,-28,26,{welle:.7}],['Nucia',240,17,-6,24],['Tunnelausfahrt',120,24,14,26],['Zielhangkante',40,24,4,32,{j:.6}],['Zielhang',190,52,0,38,{pub:1,eis:.3}],['Zielsprung',30,22,0,40,{j:.6,pub:1}],['Ziel',130,14,0,42,{pub:1}]]},
{id:'kandahar',name:'Kandahar',ort:'Garmisch-Partenkirchen',land:'GER',laenge:3330,start:1690,ziel:770,rek:112.0,lw:1.12,sg:600,sgn:'Start Himmelreich',
 text:'Schattig, technisch und steil: Der Freie Fall mit 92 Prozent ist das steilste Stück im Weltcup.',
 li:-.10,re:.14,wald:2000,dichte:1.2,sonne:[.6,.38,-.45],dorf:120,gebirge:{h:650,rund:.6},
 gipfel:[[2600,900,1500,1700,.9],[3300,2700,1600,1800,.9],[3700,-600,2000,2300,.8],[1900,-2300,1700,2200,.8],[-3600,7000,900,2600,.3]],
 ab:[['Startschuss',150,40,0,26],['Tröglhang',50,24,6,28,{j:.8}],['Tröglhang',170,52,18,30,{eis:.7}],['Himmelreich',190,18,-20,26],['Himmelreich',190,20,20,26,{welle:.3}],['Eishang-Einfahrt',80,26,44,26],['Eishang',150,46,4,26,{eis:1,f:1}],['Eishang',90,40,-36,26,{e:24,eis:1}],['Seilbahnsprung',60,22,-20,28,{j:1.2,pub:1}],['Stegerwald',170,38,4,30],['Kramersprung',190,20,26,26,{j:.7}],['Padöls',170,30,-10,26],['Hölle',130,36,-46,24,{eis:.9}],['Hölle',120,38,22,24,{eis:.9,f:1}],['Hölle-Ausfahrt',110,28,48,24,{eis:.6}],['FIS-Schneise',240,18,12,26],['Freier Fall',35,30,2,30,{j:.3,pub:1}],['Freier Fall',95,92,0,32,{eis:.5,pub:1}],['Auslauf Freier Fall',120,28,-28,32],['Tauber-Schuss',220,30,4,32,{welle:.3}],['Tauber-Schuss',120,42,8,34],['Zielsprung',30,20,2,38,{j:.7,pub:1}],['Ziel',130,17,0,40,{pub:1}]]},
{id:'raubvogel',name:'Birds of Prey',ort:'Beaver Creek',land:'USA',laenge:2752,start:3483,ziel:2730,rek:99.0,lw:1.2,sg:671,sgn:'Start über dem Brink',
 text:'Steiler Kessel, trockener Colorado-Schnee und eine Kette von Sprüngen, die nach Greifvögeln heißen.',
 li:.10,re:.08,wald:3560,dichte:1.35,sonne:[-.35,.55,.5],dorf:45,gebirge:{h:650,rund:.9},
 gipfel:[[1500,8200,900,3000,.3],[-2300,7600,950,3000,.3],[4600,3800,900,2600,.3],[-4600,2800,900,2600,.3]],
 ab:[['The Flyaway',240,19,0,34],['Flyaway-Kurve',130,22,-24,32],['The Brink',45,30,-6,32,{j:.7,pub:1}],['The Brink',170,62,6,34,{eis:.7}],['Talon Turn',110,44,46,30,{eis:.8,f:1}],['Talon Turn',110,40,-12,30,{eis:.8}],["Pete’s Arena",170,30,-46,30,{eis:.4}],['Peregrine',90,24,-10,32,{j:.8}],['Pumphouse',160,34,30,28],['Screech Owl',90,24,10,30,{j:.9}],['The Abyss',150,42,-28,30,{eis:.4}],['Goshawk',90,22,-8,30,{j:.8,pub:1}],['Golden Eagle',110,40,18,32],['Golden Eagle',50,23,14,34,{j:1.2,pub:1}],['Golden Eagle',120,48,4,36],['Harrier',160,28,-26,30,{welle:.3}],['Harrier',50,22,-6,32,{j:.8}],['Red-Tail-Einfahrt',130,35,20,32],['Red Tail',45,22,4,36,{j:.9,pub:1}],['Red Tail',110,42,0,38,{pub:1}],['Finish',120,15,0,42,{pub:1}]]}
];

/* ───── Zufall und Rauschen ───── */
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const RN=(()=>{const r=zufall(77),t=new Float32Array(65536);for(let i=0;i<65536;i++)t[i]=r()*2-1;return t})();
const rau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);const a=i&255,b=i+1&255,c=(j&255)<<8,d=(j+1&255)<<8,p=RN[a|c],q=RN[b|c],r=RN[a|d],s=RN[b|d];return p+(q-p)*f+(r-p)*g+(p-q-r+s)*f*g};
const fbm=(x,y,n)=>{let a=.5,s=0;for(let i=0;i<n;i++){s+=a*rau(x,y);const t=x*1.62-y*1.21+11.3;y=x*1.21+y*1.62+5.7;x=t;a*=.5}return s};
const grat=(x,y,n)=>{let a=.55,s=0,w=1;for(let i=0;i<n;i++){let v=1-Math.abs(rau(x,y)*1.6);v=v<0?0:v*v;s+=a*v*w;w=Math.min(1,v*1.6);const t=x*1.65-y*1.2+3.1;y=x*1.2+y*1.65+8.4;x=t;a*=.5}return s};
const kl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,glatt=(a,b,v)=>{v=kl((v-a)/(b-a),0,1);return v*v*(3-2*v)};

/* ───── Strecke aufbauen: Mittellinie je Meter, Höhenfeld, Tore ─────
   Welt: x nach rechts, y hoch, Fahrt grob nach −z. u = −z. s = Meter ab Start, d = seitlicher Abstand (rechts +) */
const VOR=70,NACH=230;
function baueStrecke(D){
  const roh=D.ab.reduce((a,b)=>a+b[1],0),kf=D.laenge/roh,L=D.laenge,N=Math.ceil(L)+VOR+NACH+1,F=()=>new Float64Array(N);
  const hz=F(),gz=F(),ez=F(),W=F(),EIS=F(),QU=F(),WE=F(),PUB=F(),FE=F(),ABN=new Int16Array(N);const ab=[];let s0=0;
  D.ab.forEach(([n,l,g,h,w,o={}],i)=>{l*=kf;ab.push({n,s:s0,e:s0+l,g:g/100,h:h*Math.PI/180,w,...o});s0+=l});
  for(let i=0,k=0;i<N;i++){const s=i-VOR;while(k<ab.length-1&&s>=ab[k].e)k++;const a=ab[k];ABN[i]=k;hz[i]=s<0?ab[0].h:a.h;W[i]=s>L?a.w+Math.min(26,(s-L)*.6):a.w;ez[i]=a.e_||(D.ab[k][5]?.e)||36;EIS[i]=a.eis||0;QU[i]=a.q||0;WE[i]=a.welle||0;PUB[i]=a.pub||0;FE[i]=a.f||0;
    gz[i]=s<-6?.03:s<0?.25:s>L+NACH?0:s>L?mix(a.g,-.07,glatt(0,110,s-L)):a.g}
  const box=(A,hw)=>{const P=new Float64Array(N+1);for(let i=0;i<N;i++)P[i+1]=P[i]+A[i];const R=F();for(let i=0;i<N;i++){const h=typeof hw==='number'?hw:hw[i],a=Math.max(0,Math.round(i-h)),b=Math.min(N-1,Math.round(i+h));R[i]=(P[b+1]-P[a])/(b-a+1)}return R};
  const ew=box(ez,22);let H=box(box(box(hz,ew),ew),9),G=box(box(gz,9),5);const Wg=box(box(W,16),10),Eg=box(EIS,18),Qg=box(box(QU,24),16),Wl=box(WE,26);
  // Höhenunterschied genau treffen
  let f=1;for(let k=0;k<20;k++){let y=0;for(let i=VOR;i<VOR+L;i++)y+=Math.sin(Math.atan(G[i]*f));f*=(D.start-D.ziel)/y}
  const X=F(),UU=F(),Y=F(),TX=F(),TU=F(),K=F();let x=0,u=0,y=D.start;
  {let i0=VOR;const st=(i,d)=>{const g=Math.atan(G[i]*(i<VOR||i>VOR+L?1:f)),c=Math.cos(g)*d;x+=Math.sin(H[i])*c;u+=Math.cos(H[i])*c;y-=Math.sin(g)*d};
   X[i0]=0;UU[i0]=0;Y[i0]=y;for(let i=i0+1;i<N;i++){st(i,1);X[i]=x;UU[i]=u;Y[i]=y}x=0;u=0;y=D.start;for(let i=i0-1;i>=0;i--){st(i,-1);X[i]=x;UU[i]=u;Y[i]=y}}
  // Schanzentische: kurzer Anstieg vor der Kante, dahinter fällt das Gelände weg
  for(const a of ab)if(a.j){const k=Math.round(a.e)+VOR;for(let i=k-24;i<k+7;i++){const t=i-k;Y[i]+=a.j*1.35*(t<=0?Math.pow(1+t/24,1.9):1-glatt(0,7,t))}}
  for(let i=0;i<N;i++){TX[i]=Math.sin(H[i]);TU[i]=Math.cos(H[i]);const j=Math.min(N-2,Math.max(1,i));K[i]=(H[j+1]-H[j-1])/2}
  const Kg=box(K,6),Rm=F();for(let i=0;i<N;i++){let m=0;for(let j=Math.max(0,i-45);j<Math.min(N,i+45);j+=3)m=Math.max(m,Math.abs(Kg[j]));Rm[i]=1/Math.max(m,.002)}
  // Tabellen über u für das weite Gelände
  const u0=UU[0],uE=UU[N-1],M=Math.ceil((uE-u0)/2)+2,sU=new Float64Array(M),xg=new Float64Array(M),yg=new Float64Array(M);
  for(let i=0,k=0;i<M;i++){const q=u0+i*2;while(k<N-1&&UU[k]<q)k++;sU[i]=k-VOR;xg[i]=X[k];yg[i]=Y[k]}
  const gl=(A,r)=>{const P=[0];for(let i=0;i<M;i++)P.push(P[i]+A[i]);return A.map((_,i)=>{const r2=Math.min(r,i,M-1-i);return(P[i+r2+1]-P[i-r2])/(2*r2+1)})};
  const xG=gl(gl(xg,45),45),yG=gl(gl(yg,16),16),uL=UU[VOR+Math.round(L)],yE=Y[N-1],sg=n=>n*97.31+D.id.length*7;
  const bei=(A,s)=>{let i=s+VOR;if(i<=0)return A[0];if(i>=N-1)return A[N-1];const k=i|0;return A[k]+(A[k+1]-A[k])*(i-k)};
  const tab=(A,q)=>{let i=(q-u0)/2;if(i<=0)return A[0];if(i>=M-1)return A[M-1];const k=i|0;return A[k]+(A[k+1]-A[k])*(i-k)};
  const S={D,L,N,ab,X,U:UU,Y,H,W:Wg,EIS:Eg,K:Kg,Q:Qg,PUB,FE,u0,uE,uL,xG,yG,bei,xg:q=>tab(xG,q),yg:q=>tab(yG,q),s:0,d:0};
  S.abschnitt=s=>ab[ABN[kl(Math.round(s)+VOR,0,N-1)]];
  /* Lotfußpunkt auf der Mittellinie: setzt S.s und S.d */
  S.lot=(x,u)=>{let s=tab(sU,u);for(let k=0;k<7;k++){const i=kl(s+VOR,0,N-1.001),j=i|0,t=i-j,tx=TX[j],tu=TU[j],e=(x-X[j]-(X[j+1]-X[j])*t)*tx+(u-UU[j]-(UU[j+1]-UU[j])*t)*tu;s+=e*(k<3?.8:.95);if(e<.01&&e>-.01)break}
    s=kl(s,-VOR,N-VOR-1.001);const i=s+VOR,j=i|0,t=i-j;S.s=s;S.d=(x-X[j]-(X[j+1]-X[j])*t)*(TU[j]+(TU[j+1]-TU[j])*t)-(u-UU[j]-(UU[j+1]-UU[j])*t)*(TX[j]+(TX[j+1]-TX[j])*t);return S};
  /* Berge der Umgebung */
  const tal=yE-6,gb=D.gebirge,GP=D.gipfel;
  const berge=(x,u)=>{const cu=Math.max(0,Math.abs(u-uL*.5)-uL*.5);let a=glatt(800,3500,Math.hypot(x-tab(xG,u),cu)),b=tal+a*gb.h*(gb.rund*(.55+fbm(x/1500+sg(1),u/1500,3))+(1-gb.rund*.6)*grat(x/1700+sg(2),u/1700,6)*1.25);
    for(const g of GP){const dx=x-g[0],du=u-g[1],r=Math.hypot(dx,du)*(1+.32*rau(x/700+g[0],u/700)+.12*rau(x/210,u/210+g[1]))/g[3];if(r>=1)continue;const k=1-r;let h;
      if(g[4]>1){const t=grat(x/330+g[0],u/330,5);h=g[2]*(glatt(.3,.62,k+.18*(t-.5))*(.62+.55*t)+.3*k)}else h=g[2]*(Math.pow(k,1.35)*(1-.3*g[4])+g[4]*.62*k*Math.sqrt(k)*grat(x/760+g[0],u/760+g[1],7));b=Math.max(b,tal+h+(b-tal)*.25)}return b};
  /* Geländehöhe an (x,z) */
  S.hoehe=(x,z)=>{const u=-z,xc=tab(xG,u),e=x-xc,ae=Math.abs(e);let g;
    if(u>u0-900&&u<uE+900&&ae<1700){const flach=glatt(uL+20,uL+190,u),k=e<0?D.li:-D.re,se=(e<0?-1:1)*(Math.sqrt(e*e+1600)-40);
      g=tab(yG,u)+(1-flach)*((e<0?-D.li*se:D.re*se)*(1-.45*glatt(90,600,ae))+fbm(x/170,u/170,4)*24*glatt(12,150,ae)+rau(x/23,u/23)*1.1*glatt(8,40,ae));if(u<u0)g+=(u-u0)*.12;
      if(flach>0)g+=flach*(fbm(x/300,u/300,2)*5-Math.min(20,Math.max(0,u-uE)*.03));
      const w=Math.max(glatt(420,1500,ae+110*rau(x/260,u/260)),glatt(150,850,u0-u),glatt(250,850,u-uE));if(w>0)g=mix(g,berge(x,u),w)}
    else g=berge(x,u);
    if(ae<230&&u>u0-60&&u<uE+60){S.lot(x,u);const d=S.d,a=Math.abs(d),s=S.s,hw=bei(Wg,s)/2,R=bei(Rm,s),r1=Math.min(hw+48,Math.max(hw+14,R*.85));if(a<r1){const w=1-glatt(hw+3,r1,a);let y=bei(Y,s)+bei(Qg,s)*kl(d,-hw-4,hw+4);const wl=bei(Wl,s);y+=rau(s/17+3,d/26)*(.16+wl)+rau(s/7.5,d/11)*.05;y+=glatt(hw,hw+6,a)*.35*(1+rau(s/5,d/5));g=mix(g,y,w)}}
    return g};
  S.normale=(x,z,o,e=.7)=>{const a=S.hoehe(x+e,z)-S.hoehe(x-e,z),b=S.hoehe(x,z+e)-S.hoehe(x,z-e),m=1/Math.hypot(a,2*e,b);o.x=-a*m;o.y=2*e*m;o.z=-b*m;return o};
  S.ort=(s,d=0)=>{const i=kl(s+VOR,0,N-1.001),j=i|0,t=i-j;return{x:X[j]+(X[j+1]-X[j])*t+TU[j]*d,z:-(UU[j]+(UU[j+1]-UU[j])*t)+TX[j]*d,h:H[j]}};
  // Super-G beginnt weiter unten
  let k=VOR+Math.round(L);while(k>VOR+5&&Y[k]-Y[VOR+Math.round(L)]<D.sg)k--;S.sgStart=k-VOR;
  // Fangnetze: außen an Kurven, an Steilstücken und Eisplatten beidseits
  S.netz=[F(),F()];for(let i=0;i<N;i++){const s=i-VOR;if(s<4||s>L-20)continue;let v=0;for(let j=Math.max(0,i-60);j<Math.min(N,i+25);j+=4)if(Math.abs(Kg[j])>Math.abs(v))v=Kg[j];const st=G[i]>.4||Eg[i]>.5;if(v>.0032||st||Wg[i]<19)S.netz[0][i]=1;if(v<-.0032||st||Wg[i]<19)S.netz[1][i]=1}
  return S}

/* ───── Kurssetzung und Ideallinie ───── */
function setzeKurs(S,art){
  const R=zufall(S.D.id.charCodeAt(0)*31+(art==='sg'?7:3)),s0=art==='sg'?S.sgStart:0,L=S.L,T=[];
  const ab=art==='sg'?[46,62]:[78,108],gw=art==='sg'?8.5:10.5;let s=s0+(art==='sg'?48:62),v=R()<.5?1:-1;
  while(s<L-50){let hw=S.bei(S.W,s)/2;const k=S.bei(S.K,s),e=S.bei(S.EIS,s);
    // Tore nicht in die Flugphase stellen
    const j=S.ab.find(a=>a.j&&s>a.e-12&&s<a.e+(a.j>.6?78:50));if(j){s=j.e+(j.j>.6?80:52);continue}
    const fr=Math.max(0,hw-gw/2-2.5);let d=art==='sg'?v*Math.min(fr,5.2+R()*3.4):v*Math.min(fr,(1.2+R()*2.6));if(Math.abs(k)>.004)d=Math.sign(k)*Math.min(fr,art==='sg'?5:2.5);v=-v;
    T.push({s,d,w:Math.min(gw,hw*2-4),f:art==='sg'?T.length%2:0});s+=mix(...ab,R())*(Math.abs(k)>.006?.72:1)}
  T.push({s:L,d:0,w:16,ziel:1});
  // Ideallinie: möglichst wenig Krümmung, Tore und Pistenrand als Schranken
  const ds=4,n=Math.ceil((L+60-s0)/ds)+1,d=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n),px=new Float64Array(n),pu=new Float64Array(n),nx=new Float64Array(n),nu=new Float64Array(n);
  for(let i=0;i<n;i++){const q=s0+i*ds,h=S.bei(S.W,q)/2-3.2,p=S.ort(q);lo[i]=-h;hi[i]=h;px[i]=p.x;pu[i]=-p.z;nx[i]=Math.cos(p.h);nu[i]=-Math.sin(p.h)}
  lo[0]=hi[0]=0;for(const t of T){const i=(t.s-s0)/ds;for(const k of[Math.floor(i),Math.ceil(i)])if(k<n){lo[k]=Math.max(lo[k],t.d-t.w/2+1.7);hi[k]=Math.min(hi[k],t.d+t.w/2-1.7)}}
  const qx=i=>px[i]+nx[i]*d[i],qu=i=>pu[i]+nu[i]*d[i];
  for(let r=0;r<900;r++)for(let i=1;i<n-1;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);let mx,mu;if(i>1&&i<n-2){mx=(4*(qx(i-1)+qx(i+1))-qx(a)-qx(b))/6;mu=(4*(qu(i-1)+qu(i+1))-qu(a)-qu(b))/6}else{mx=(qx(i-1)+qx(i+1))/2;mu=(qu(i-1)+qu(i+1))/2}
    d[i]=kl(d[i]+((mx-qx(i))*nx[i]+(mu-qu(i))*nu[i])*1.25,lo[i],hi[i])}
  const kr=new Float64Array(n);for(let i=1;i<n-1;i++){const ax=qx(i)-qx(i-1),au=qu(i)-qu(i-1),bx=qx(i+1)-qx(i),bu=qu(i+1)-qu(i);kr[i]=Math.atan2(bx*au-bu*ax,ax*bx+au*bu)/ds}
  const lin=(A,s)=>{const i=kl((s-s0)/ds,0,n-1.001),j=i|0;return A[j]+(A[j+1]-A[j])*(i-j)};
  const zw=[];const Z=L>3800?4:3;for(let i=1;i<=Z;i++)zw.push(Math.round(s0+(L-s0)*i/(Z+1)));zw.push(L);
  return{art,s0,tore:T,zw,linie:s=>lin(d,s),kruemm:s=>lin(kr,s)}}
if(typeof module!=='undefined')module.exports={STRECKEN,baueStrecke,setzeKurs,zufall,rau,fbm,kl,mix,glatt};
