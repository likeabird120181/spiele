'use strict';
/* ───── Streckendaten ─────
   Verlauf und Gelände stammen aus js/gelaende/*.js (offene Geländemodelle über Mapterhorn, Rennlinien, Wald, Häuser und Lifte aus OpenStreetMap; gebaut mit werkzeug/bauen.cjs).
   Hier stehen nur Namen, Pistenbreite und Pistenbau. Abschnitt: [Name, Beginn in m ab Start, Pistenbreite m, Zusätze]
   Zusätze: j Schanzenhöhe am Ende (m) · eis 0..1 · f Felsen am Rand · br Bahnbrücke · pub Zuschauer · welle Bodenwellen (m) */
const STRECKEN=[
{id:'streif',name:'Streif',ort:'Kitzbühel',land:'AUT',laenge:3312,start:1665,ziel:805,rek:111.58,frei:[[2745,2850]],lw:.84,sg:560,sgn:'Seidlalm-Start',
 text:'Die berüchtigtste Abfahrt der Welt: Mausefalle nach acht Sekunden, dann Karussell, Steilhang und am Ende die Querfahrt.',
 wald:1900,sonne:[-.55,.5,-.35],
 ab:[['Startschuss',0,14,{j:.8,pub:1}],['Mausefalle',156,19,{eis:.4,pub:1}],['Kompression',262,18],['Karussell',330,16,{eis:.6,pub:1}],['Steilhang',462,17,{eis:1,pub:1}],['Steilhang-Ausfahrt',600,13,{eis:1}],['Brückenschuss',715,11],['Gschöss',950,13],['Alte Schneise',1235,16,{welle:.3,eis:.3}],['Seidlalm',1470,15,{j:.6,pub:1}],['Seidlalmsprung',1618,17,{pub:1}],['Seidlalmkurve',1700,17,{eis:.3}],['Lärchenschuss',2010,14,{welle:.2}],['Oberhausberg',2290,15],['Hausbergkante',2425,16,{j:.75,pub:1}],['Hausberg',2482,20,{eis:.7,pub:1}],['Querfahrt',2580,16,{eis:1,welle:.35,pub:1}],['Zielschuss',2752,19,{j:.7,pub:1,welle:.15}],['Zielsprung',3032,22,{pub:1}],['Ziel',3090,26,{pub:1}]]},
{id:'lauberhorn',name:'Lauberhorn',ort:'Wengen',land:'SUI',laenge:4480,start:2315,ziel:1287,rek:144.23,frei:[[2925,3032]],lw:.74,sg:620,sgn:'Start Minschkante',
 text:'Die längste Abfahrt im Weltcup, vor Eiger, Mönch und Jungfrau. Hundschopf, Kernen-S und Haneggschuss an einem Stück.',
 wald:1880,sonne:[.5,.45,.45],
 ab:[['Startschuss',0,18,{welle:.15}],['Russisprung-Anfahrt',560,15,{j:.8,pub:1}],['Russisprung',712,17,{pub:1}],['Traversenschuss',850,16],['Hundschopf-Einfahrt',1235,11,{j:.45,f:2,pub:1}],['Hundschopf',1424,14,{f:1,pub:1}],['Minschkante',1492,15,{j:.45,pub:1}],['Minschkante',1553,17,{pub:1}],['Canadian Corner',1615,15,{eis:.3}],['Alpweg',1722,7],['Kernen-S',1885,10,{pub:1}],['Wasserstation',2050,10,{br:1,pub:1}],['Langentrejen',2165,16],['Haneggschuss',2925,17,{pub:1}],['Seilersboden',3195,17],['Silberhorn-Anfahrt',3395,16,{j:.8}],['Silberhornsprung',3452,17],['Österreicherloch',3580,16,{welle:.3}],['Ziel-S',3745,13,{eis:.8,pub:1}],['Zielhang',3925,18,{pub:1,eis:.4}],['Ziel',4035,24,{pub:1}]]},
{id:'stelvio',name:'Stelvio',ort:'Bormio',land:'ITA',laenge:3442,start:2255,ziel:1245,rek:113.0,lw:1.1,sg:610,sgn:'Start Fontana Lunga',
 text:'Dunkel, eisig, ohne eine Sekunde Pause: die Stelvio gilt als die kräftezehrendste Abfahrt.',
 wald:2150,sonne:[.7,.36,.35],
 ab:[['Partenza',0,15,{j:.7,eis:.4,pub:1}],['La Rocca',236,17,{eis:.6,f:1,pub:1}],['Canalino Sertorelli',400,12,{f:1,eis:.4,gl:26}],['Fontana Lunga',670,15,{welle:.35}],['Pian dell’Orso',1080,15],['Carcentina',1440,14,{eis:1,welle:.3,pub:1}],['Curva Ciuk',1960,16,{eis:.4}],['San Pietro',2090,15,{j:.9,pub:1}],['Muro San Pietro',2236,18,{eis:.6,pub:1}],['Pian San Pietro',2395,16],['Sali dell’Ermellino',2620,15,{eis:.6,welle:.25}],['La Konta',2820,15,{eis:.9,welle:.25}],['Bosco Basso',3090,16],['Curva Feleit',3190,17,{eis:.4,pub:1}],['Traguardo',3320,24,{pub:1}]]},
{id:'saslong',name:'Saslong',ort:'Gröden',land:'ITA',laenge:3446,start:2249,ziel:1410,rek:116.0,frei:[[2235,2325],[2470,2535]],lw:1.04,sg:590,sgn:'Super-G-Start auf 2000 m',
 text:'Unter dem Langkofel: Sochers-Mauer, Kamelbuckel und dann die Wellen der Ciaslat-Wiese.',
 wald:2200,sonne:[-.45,.5,.5],
 ab:[['Startschuss',0,17],['Spinel',250,16,{j:.6,pub:1}],['Spinel',398,17,{eis:.4}],['Moro-Anfahrt',480,14,{j:.7}],['Saut dl Moro',842,15,{pub:1}],['Looping',960,15,{welle:.45}],['Sochers-Anfahrt',1160,14,{j:.7}],['Sochers-Mauer',1322,17,{eis:.5,pub:1}],['Zweite Mauer',1465,17,{eis:.4}],['Kamelbuckel-Anfahrt',1590,14,{j:.6}],['Kamelbuckel',1692,15,{j:1.7,pub:1}],['Kamelbuckel',1742,18,{pub:1}],['Hexenschuss',1905,15],['Ciaslat',2130,14,{welle:.7,pub:1}],['Nucia-Kurve',2790,15,{eis:.6}],['Tunnelsprung-Anfahrt',2960,15,{j:.6}],['Tunnelsprung',3035,18,{pub:1}],['Ziel',3240,25,{pub:1}]]},
{id:'kandahar',name:'Kandahar',ort:'Garmisch-Partenkirchen',land:'GER',laenge:3300,start:1690,ziel:770,rek:112.0,lw:1.3,sg:600,sgn:'Start Himmelreich',
 text:'Schattig, technisch und steil: Der Freie Fall mit 92 Prozent ist das steilste Stück im Weltcup.',
 wald:1750,sonne:[.6,.42,-.45],
 ab:[['Starthang',0,15,{eis:.4}],['S-Kurve',215,14,{eis:.4,pub:1}],['Tröglhang',462,17,{eis:.8,pub:1}],['Olympia-Kurve',690,15,{eis:.3}],['Panorama',800,15,{j:.6}],['Panorama-Sprung',928,16],['Himmelreich',1080,14,{welle:.25}],['Alte Quelle',1290,14],['Bödele',1390,14],['Eishang',1470,14,{eis:1,f:1,pub:1}],['Seilbahnsprung-Anfahrt',1690,14,{j:.8}],['Seilbahnsprung',1895,17,{pub:1}],['Kramer-Anfahrt',2040,15,{j:.6}],['Kramersprung',2112,16],['Padöls',2230,14,{eis:.6}],['Auf der Mauer',2400,13,{j:.3}],['Freier Fall',2552,17,{eis:.6,pub:1}],['Auslauf Freier Fall',2690,16],['Tauberschuss',2790,16,{j:.6,pub:1}],['Zielsprung',2925,21,{pub:1}],['Ziel',3000,25,{pub:1}]]},
{id:'raubvogel',name:'Birds of Prey',ort:'Beaver Creek',land:'USA',laenge:2752,start:3483,ziel:2730,rek:99.0,lw:.72,sg:671,sgn:'Start über dem Brink',
 text:'Flacher Beginn, dann der Sturz über den Brink und eine Kette von Sprüngen, die nach Greifvögeln heißen.',
 wald:3560,sonne:[-.35,.55,.5],
 ab:[['The Flyaway',0,17],['Flyaway-Kurve',620,16,{j:.4,pub:1}],['The Brink',738,18,{eis:.7,pub:1}],['The Talon',1050,16,{eis:.7,f:1}],['The Talon',1240,16,{j:.6,eis:.5}],['Peregrine',1372,17],['Pete’s Arena',1440,16,{eis:.4}],['Russi’s Ride',1640,15,{j:.7}],['Goshawk',1752,17,{pub:1}],['Rahlves’ Roll',1880,15,{j:.9}],['Golden Eagle',2104,19,{pub:1}],['The Abyss',2190,16,{eis:.4}],['Miller’s Revenge',2240,15,{j:.7}],['Harrier',2322,17],['Red-Tail-Anfahrt',2470,16,{j:.75}],['Red Tail',2612,20,{pub:1}],['Finish',2690,25,{pub:1}]]}
];

/* ───── Zufall und Rauschen ───── */
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const RN=(()=>{const r=zufall(77),t=new Float32Array(65536);for(let i=0;i<65536;i++)t[i]=r()*2-1;return t})();
const rau=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*f*(f*(f*6-15)+10);g=g*g*g*(g*(g*6-15)+10);const a=i&255,b=i+1&255,c=(j&255)<<8,d=(j+1&255)<<8,p=RN[a|c],q=RN[b|c],r=RN[a|d],s=RN[b|d];return p+(q-p)*f+(r-p)*g+(p-q-r+s)*f*g};
const fbm=(x,y,n)=>{let a=.5,s=0;for(let i=0;i<n;i++){s+=a*rau(x,y);const t=x*1.62-y*1.21+11.3;y=x*1.21+y*1.62+5.7;x=t;a*=.5}return s};
const grat=(x,y,n)=>{let a=.55,s=0,w=1;for(let i=0;i<n;i++){let v=1-Math.abs(rau(x,y)*1.6);v=v<0?0:v*v;s+=a*v*w;w=Math.min(1,v*1.6);const t=x*1.65-y*1.2+3.1;y=x*1.2+y*1.65+8.4;x=t;a*=.5}return s};
const kl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,glatt=(a,b,v)=>{v=kl((v-a)/(b-a),0,1);return v*v*(3-2*v)};

/* ───── Geländedaten laden und auspacken ───── */
const GELAENDE={},LAND={};
const auspacken=async s=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
async function ladeLand(id){if(LAND[id])return;if(!GELAENDE[id])await new Promise((r,x)=>{const s=document.createElement('script');s.src='js/gelaende/'+id+'.js';s.onload=r;s.onerror=()=>x(Error('Geländedaten fehlen'));document.head.appendChild(s)});
  const g=GELAENDE[id],raster=async r=>{const D=await auspacken(r.d),n=r.w*r.h,H=new Float32Array(n),I=new Uint16Array(n);for(let i=0;i<n;i++){const l=i%r.w?I[i-1]:0,o=i>=r.w?I[i-r.w]:0,e=i%r.w&&i>=r.w?I[i-r.w-1]:0,p=i<r.w?l:i%r.w?l+o-e:o;I[i]=p+(D[i]|D[n+i]<<8);H[i]=I[i]/r.t}return{...r,d:null,H}};
  LAND[id]={L:g.L,weg:new Float32Array((await auspacken(g.weg)).buffer),nah:await raster(g.nah),fern:await raster(g.fern),wald:{...g.wald,W:await auspacken(g.wald.d)},haus:new Int16Array((await auspacken(g.haus)).buffer),lift:g.lift,bahn:g.bahn};GELAENDE[id]=null}
/* weiche Fläche durch ein Raster (quadratischer B-Spline) */
function flaeche(r){const{H,w,h,x0,u0,z}=r;return(x,u)=>{x=(x-x0)/z;u=(u-u0)/z;let i=Math.round(x),j=Math.round(u);i=i<1?1:i>w-2?w-2:i;j=j<1?1:j>h-2?h-2:j;let f=x-i,g=u-j;f=f<-.5?-.5:f>.5?.5:f;g=g<-.5?-.5:g>.5?.5:g;const a=.5*(.5-f)*(.5-f),c=.5*(.5+f)*(.5+f),b=1-a-c,d=.5*(.5-g)*(.5-g),q=.5*(.5+g)*(.5+g),e=1-d-q,k=j*w+i,m=k-w,n=k+w;return d*(a*H[m-1]+b*H[m]+c*H[m+1])+e*(a*H[k-1]+b*H[k]+c*H[k+1])+q*(a*H[n-1]+b*H[n]+c*H[n+1])}}
/* ───── Strecke aufbauen: Mittellinie je Meter, Höhenfeld, Tore ─────
   Welt: x nach rechts, y hoch, u = −z vom Start zum Ziel. s = Meter ab Start, d = seitlicher Abstand (rechts +) */
const VOR=70,NACH=230;
function baueStrecke(D){
  const LD=LAND[D.id],P=LD.weg,L=LD.L,N=Math.min(P.length/4,Math.ceil(L)+VOR+NACH+1),F=()=>new Float64Array(N);
  const X=F(),UU=F(),Y=F(),QR=F(),H=F(),TX=F(),TU=F(),K=F(),W=F(),EIS=F(),WE=F(),PUB=F(),FE=F(),G=F(),ABN=new Int16Array(N);
  const ab=D.ab.map(([n,s,w,o={}],i)=>({n,s,e:D.ab[i+1]?.[1]??L,w,...o}));
  for(let i=0,k=0;i<N;i++){const s=i-VOR;X[i]=P[i*4];UU[i]=P[i*4+1];Y[i]=P[i*4+2];QR[i]=P[i*4+3];while(k<ab.length-1&&s>=ab[k].e)k++;const a=ab[k];ABN[i]=k;W[i]=s>L?a.w+Math.min(22,(s-L)*.6):s<0?Math.max(a.w,16):a.w;EIS[i]=a.eis||0;WE[i]=a.welle||0;PUB[i]=a.pub||0;FE[i]=a.f||0}
  const box=(A,h)=>{const P=new Float64Array(N+1);for(let i=0;i<N;i++)P[i+1]=P[i]+A[i];const R=F();for(let i=0;i<N;i++){const a=Math.max(0,i-h),b=Math.min(N-1,i+h);R[i]=(P[b+1]-P[a])/(b-a+1)}return R};
  for(let i=0;i<N;i++){const a=Math.max(0,i-3),b=Math.min(N-1,i+3);H[i]=Math.atan2(X[b]-X[a],UU[b]-UU[a]);if(i){while(H[i]-H[i-1]>3.1416)H[i]-=6.28318531;while(H[i]-H[i-1]<-3.1416)H[i]+=6.28318531}G[i]=(Y[a]-Y[b])/(b-a)}
  {const h=box(H,4);H.set(h)}for(let i=0;i<N;i++){TX[i]=Math.sin(H[i]);TU[i]=Math.cos(H[i]);const j=Math.min(N-2,Math.max(1,i));K[i]=(H[j+1]-H[j-1])/2}
  const Wg=box(box(W,14),8),Eg=box(EIS,18),Wl=box(WE,26),Kg=box(K,6),Rm=F(),Qg=box(QR.map(q=>kl(q*.55,-.17,.17)),10);
  for(const a of ab)if(a.gl){const g=box(box(Y,a.gl),a.gl>>1);for(let i=Math.round(a.s)+VOR-20;i<a.e+VOR+20;i++){const w=glatt(-20,20,i-VOR-a.s)*(1-glatt(-20,20,i-VOR-a.e));Y[i]=mix(Y[i],g[i],w)}}
  // Schanzentische: Anstieg vor der Kante, dahinter fällt das Gelände weg
  for(const a of ab)if(a.j){const k=Math.round(a.e)+VOR;for(let i=k-24;i<k+7;i++){const t=i-k;Y[i]+=a.j*1.35*(t<=0?Math.pow(1+t/24,1.9):1-glatt(0,7,t))}}
  for(let i=0;i<N;i++){let m=0;for(let j=Math.max(0,i-45);j<Math.min(N,i+45);j+=3)m=Math.max(m,Math.abs(Kg[j]));Rm[i]=1/Math.max(m,.002)}
  const bei=(A,s)=>{let i=s+VOR;if(i<=0)return A[0];if(i>=N-1)return A[N-1];const k=i|0;return A[k]+(A[k+1]-A[k])*(i-k)};
  // Nächster Wegpunkt je Rasterzelle
  const nr=LD.nah,C=20,cw=Math.ceil(nr.w*nr.z/C),ch=Math.ceil(nr.h*nr.z/C),CI=new Int16Array(cw*ch).fill(-1),CD=new Float32Array(cw*ch).fill(9999);
  for(const[r,st]of[[720,24],[300,4]])for(let q=0;q<N;q+=st){const i0=Math.floor((X[q]-r-nr.x0)/C),i1=Math.ceil((X[q]+r-nr.x0)/C),j0=Math.floor((UU[q]-r-nr.u0)/C),j1=Math.ceil((UU[q]+r-nr.u0)/C);for(let j=Math.max(0,j0);j<=Math.min(ch-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(cw-1,i1);i++){const d=Math.hypot(nr.x0+(i+.5)*C-X[q],nr.u0+(j+.5)*C-UU[q]),k=j*cw+i;if(d<CD[k]){CD[k]=d;CI[k]=q}}}
  const uL=UU[VOR+Math.round(L)],S={D,L,LD,N,ab,X,U:UU,Y,H,W:Wg,EIS:Eg,K:Kg,Q:Qg,PUB,FE,u0:UU[0],uE:UU[N-1],uL,bei,s:0,d:0,C:{z:C,w:cw,h:ch,D:CD,x0:nr.x0,u0:nr.u0}};
  S.abschnitt=s=>ab[ABN[kl(Math.round(s)+VOR,0,N-1)]];
  /* Lotfußpunkt auf der Mittellinie: setzt S.s und S.d */
  S.lot=(x,u)=>{const ci=Math.floor((x-nr.x0)/C),cj=Math.floor((u-nr.u0)/C),q=ci<0||cj<0||ci>=cw||cj>=ch?-1:CI[cj*cw+ci];if(q<0){S.s=-9999;S.d=9999;return S}let s=q-VOR;for(let k=0;k<9;k++){const i=kl(s+VOR,0,N-1.001),j=i|0,t=i-j,l=Math.hypot(X[j+1]-X[j],UU[j+1]-UU[j])||1,tx=(X[j+1]-X[j])/l,tu=(UU[j+1]-UU[j])/l,e=((x-X[j]-(X[j+1]-X[j])*t)*tx+(u-UU[j]-(UU[j+1]-UU[j])*t)*tu)/l,v=CD[cj*cw+ci]>60?14:22,n=kl(e*(k<3?.8:.95),-v,v);s+=n;if(n<.01&&n>-.01)break}
    s=kl(s,-VOR,N-VOR-1.001);const i=s+VOR,j=i|0,t=i-j;S.s=s;S.d=(x-X[j]-(X[j+1]-X[j])*t)*(TU[j]+(TU[j+1]-TU[j])*t)-(u-UU[j]-(UU[j+1]-UU[j])*t)*(TX[j]+(TX[j+1]-TX[j])*t);return S};
  S.abstand=(x,u)=>{const i=Math.floor((x-nr.x0)/C),j=Math.floor((u-nr.u0)/C);return i<0||j<0||i>=cw||j>=ch?9999:CD[j*cw+i]};
  /* Gelände: nah 6-m-Raster, außen 64-m-Raster mit gerechnetem Feinrelief */
  const nF=flaeche(nr),fr=LD.fern,fF=flaeche(fr),xa=nr.x0,xb=nr.x0+(nr.w-1)*nr.z,ua=nr.u0,ub=nr.u0+(nr.h-1)*nr.z;
  const fern=(x,u)=>{const h=fF(x,u),s=Math.hypot(fF(x+70,u)-fF(x-70,u),fF(x,u+70)-fF(x,u-70))/140,k=glatt(.35,1.1,s);return k>0?h+k*((grat(x/390+3,u/390,5)-.42)*95+fbm(x/75,u/75,3)*16):h};
  const boden=(x,u)=>{const r=Math.min(x-xa,xb-x,u-ua,ub-u);if(r<=0)return fern(x,u);const h=nF(x,u);return r<220?mix(fern(x,u),h,glatt(0,220,r)):h};
  S.wald=(()=>{const w=LD.wald,A=w.W;return(x,u)=>{const i=(x-w.x0)/w.z-.5,j=(u-w.u0)/w.z-.5,a=Math.floor(i),b=Math.floor(j);if(a<0||b<0||a>=w.w-1||b>=w.h-1)return-1;const f=i-a,g=j-b,k=b*w.w+a,m=v=>v>1?1:v?.22:0;return(m(A[k])*(1-f)+m(A[k+1])*f)*(1-g)+(m(A[k+w.w])*(1-f)+m(A[k+w.w+1])*f)*g}})();
  S.hoehe=(x,z)=>{const u=-z;let g,w=0,y=0;if(S.abstand(x,u)<90){S.lot(x,u);const d=S.d,a=Math.abs(d),s=S.s;if(a<80){const hw=bei(Wg,s)/2,r1=s>L?Math.min(78,hw+24+(s-L)*.35):Math.min(hw+24,Math.max(hw+9,bei(Rm,s)*.8));if(a<r1){w=1-glatt(hw+3,r1,a);y=bei(Y,s)+bei(Qg,s)*kl(d,-hw-4,hw+4);const wl=bei(Wl,s);y+=rau(s/17+3,d/26)*(.13+wl)+rau(s/7.5,d/11)*.045+glatt(hw,hw+6,a)*.3*(1+rau(s/5,d/5));if(w>=1)return y}}}
    g=boden(x,u);if(S.abstand(x,u)<700)g+=rau(x/19,u/19)*.45+rau(x/7,u/7)*.12;return w>0?mix(g,y,w):g};
  S.normale=(x,z,o,e=.7)=>{const a=S.hoehe(x+e,z)-S.hoehe(x-e,z),b=S.hoehe(x,z+e)-S.hoehe(x,z-e),m=1/Math.hypot(a,2*e,b);o.x=-a*m;o.y=2*e*m;o.z=-b*m;return o};
  S.ort=(s,d=0)=>{const i=kl(s+VOR,0,N-1.001),j=i|0,t=i-j;return{x:X[j]+(X[j+1]-X[j])*t+TU[j]*d,z:-(UU[j]+(UU[j+1]-UU[j])*t)+TX[j]*d,h:H[j]}};
  // Super-G beginnt weiter unten
  let k=VOR+Math.round(L);while(k>VOR+5&&Y[k]-Y[VOR+Math.round(L)]<D.sg)k--;S.sgStart=k-VOR;
  // Fangnetze: außen an Kurven, an Steilstücken, Eisplatten, Engstellen und wo es seitlich hinuntergeht
  S.netz=[F(),F()];for(let i=0;i<N;i++){const s=i-VOR;if(s<4||s>L-20)continue;let v=0;for(let j=Math.max(0,i-60);j<Math.min(N,i+25);j+=4)if(Math.abs(Kg[j])>Math.abs(v))v=Kg[j];const st=G[i]>.36||Eg[i]>.45||Wg[i]<13;if(v>.0032||st||QR[i]>.22)S.netz[0][i]=1;if(v<-.0032||st||QR[i]<-.22)S.netz[1][i]=1}
  for(const A of S.netz){let l=-99;for(let i=0;i<N;i++)if(A[i]){if(i-l<40)for(let j=l+1;j<i;j++)A[j]=1;l=i}}
  return S}

/* ───── Kurssetzung und Ideallinie ───── */
function setzeKurs(S,art){
  const R=zufall(S.D.id.charCodeAt(0)*31+(art==='sg'?7:3)),s0=art==='sg'?S.sgStart:0,L=S.L,T=[];
  const ab=art==='sg'?[46,62]:[78,108],gw=art==='sg'?7:8.6;let s=s0+(art==='sg'?48:62),v=R()<.5?1:-1;
  while(s<L-50){let hw=S.bei(S.W,s)/2;const k=S.bei(S.K,s),e=S.bei(S.EIS,s);
    // Tore nicht in die Flugphase stellen
    const j=S.ab.find(a=>a.j&&s>a.e-12&&s<a.e+(a.j>.55?78:50));if(j){s=j.e+(j.j>.55?80:52);continue}
    const fl=S.D.frei?.find(q=>s>q[0]&&s<q[1]);if(fl){s=fl[1]+1;continue}
    const fr=Math.max(0,hw-gw/2-.4);let d=art==='sg'?v*Math.min(fr,3.2+R()*2.8):v*Math.min(fr,(1.8+R()*2.4));if(Math.abs(k)>.004)d=Math.sign(k)*Math.min(fr,art==='sg'?5:2.5);v=-v;
    T.push({s,d,w:Math.min(gw,hw*2-1.5),f:art==='sg'?T.length%2:0});s+=mix(...ab,R())*(Math.abs(k)>.006?.72:1)}
  T.push({s:L,d:0,w:16,ziel:1});
  // Ideallinie: möglichst wenig Krümmung, Tore und Pistenrand als Schranken
  const ds=4,n=Math.ceil((L+60-s0)/ds)+1,d=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n),px=new Float64Array(n),pu=new Float64Array(n),nx=new Float64Array(n),nu=new Float64Array(n);
  for(let i=0;i<n;i++){const q=s0+i*ds,h=S.bei(S.W,q)/2-1.6,p=S.ort(q);lo[i]=-h;hi[i]=h;px[i]=p.x;pu[i]=-p.z;nx[i]=Math.cos(p.h);nu[i]=-Math.sin(p.h)}
  lo[0]=hi[0]=0;for(const t of T){const i=(t.s-s0)/ds;for(const k of[Math.floor(i),Math.ceil(i)])if(k<n){lo[k]=Math.max(lo[k],t.d-t.w/2+1.3);hi[k]=Math.min(hi[k],t.d+t.w/2-1.3)}}
  const qx=i=>px[i]+nx[i]*d[i],qu=i=>pu[i]+nu[i]*d[i];
  for(let r=0;r<900;r++)for(let i=1;i<n-1;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);let mx,mu;if(i>1&&i<n-2){mx=(4*(qx(i-1)+qx(i+1))-qx(a)-qx(b))/6;mu=(4*(qu(i-1)+qu(i+1))-qu(a)-qu(b))/6}else{mx=(qx(i-1)+qx(i+1))/2;mu=(qu(i-1)+qu(i+1))/2}
    d[i]=kl(d[i]+((mx-qx(i))*nx[i]+(mu-qu(i))*nu[i])*1.25,lo[i],hi[i])}
  const kr=new Float64Array(n);for(let i=1;i<n-1;i++){const ax=qx(i)-qx(i-1),au=qu(i)-qu(i-1),bx=qx(i+1)-qx(i),bu=qu(i+1)-qu(i);kr[i]=Math.atan2(bx*au-bu*ax,ax*bx+au*bu)/ds}
  const lin=(A,s)=>{const i=kl((s-s0)/ds,0,n-1.001),j=i|0;return A[j]+(A[j+1]-A[j])*(i-j)};
  const zw=[];const Z=L>3800?4:3;for(let i=1;i<=Z;i++)zw.push(Math.round(s0+(L-s0)*i/(Z+1)));zw.push(L);
  return{art,s0,tore:T,zw,linie:s=>lin(d,s),kruemm:s=>lin(kr,s)}}
