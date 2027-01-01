'use strict';
/* ───── Gelände: ein 12 × 12 km großes, erfundenes Hochtal. Täler, Kämme, Abtragung, See, Bach, Straßen, Wald ───── */
const SEITE=12288,HS=SEITE/2,N1=1024,Z1=SEITE/N1,N2=2048,Z2=SEITE/N2,W1=N1+1,W2=N2+1;
let H2=null,K4=null; // H2: Höhen im 6-m-Raster, K4: Wald, Feld, Piste, Gletscher (12 m)
const TAL=[
 {w:330,p:[[-9500,900,800],[-7000,1400,765],[-4200,1800,737],[-2500,2200,716],[0,1600,682],[3000,2250,642],[6144,1300,602],[9500,700,570]]},
 {w:150,p:[[300,1650,686],[650,300,800],[900,-1300,1020],[350,-2450,1330],[-400,-3500,1440],[-900,-5200,1950]]},
 {w:130,p:[[3000,2250,644],[3700,600,860],[4200,-1300,1260],[4350,-3000,1830],[4200,-4300,2380]]},
 {w:140,p:[[-2500,2200,718],[-2700,3600,900],[-3300,5200,1250],[-3700,7800,1700]]},
 {w:90,p:[[-4200,1800,739],[-3900,200,1180],[-3500,-1500,1750]]}];
const STAU={x:-330,z:-3330,h:1448},SEE={x:-4750,z:1690,a:1150,b:330,h:733};
function talhoehe(x,z){let s=0,mn=1e9,fl=700;for(const v of TAL){let bd=1e18,ba=0;const P=v.p;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ex=b[0]-a[0],ez=b[1]-a[1],t=kl(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez),0,1),dx=x-a[0]-ex*t,dz=z-a[1]-ez*t,d=dx*dx+dz*dz;if(d<bd){bd=d;ba=a[2]+(b[2]-a[2])*t}}
  const d=Math.max(0,Math.sqrt(bd)-v.w),h=ba+d*.06+1720*(1-Math.exp(-Math.pow(d/1350,1.45)));s+=Math.exp(-(h-600)/95);if(h<mn){mn=h;fl=ba}}
 return[600-95*Math.log(s),fl]}
function grundhoehe(x,z){const wx=x+rausch(x/1500+7,z/1500)*340,wz=z+rausch(x/1500,z/1500+31)*340,[h0,fl]=talhoehe(wx,wz),auf=Math.max(0,h0-fl),m=sm(40,1150,auf);
 let a=1,f=1/2300,s=0,w=1;for(let o=0;o<7;o++){let n=1-Math.abs(rausch(wx*f+o*13.7,wz*f-o*7.3))*1.75;n=n*n*w;w=kl(n*1.5,0,1);s+=n*a;a*=.5;f*=2.07}
 const sud=sm(1800,4600,z)*260; // Südkette sanfter und niedriger
 return h0+m*(s*780-560-sud*.8)+rausch(x/340,z/340)*26*sm(0,120,auf)}
let GEO=null;
function*gelaendeBauen(){const A=new Float32Array(W1*W1);
 for(let j=0;j<W1;j++){for(let i=0;i<W1;i++)A[j*W1+i]=grundhoehe(i*Z1-HS,j*Z1-HS);if(j%64===0)yield[.02+.25*j/W1,'Berge falten']}
 /* Abtragung durch Wasser: Tropfen laufen talwärts und graben Rinnen */
 const B=A.slice(),r=wuerfel(99),DR=210000,BR=[];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const w=Math.max(0,2.6-hyp(x,y));if(w)BR.push([y*W1+x,w])}{const s=BR.reduce((a,b)=>a+b[1],0);for(const b of BR)b[1]/=s}
 for(let n=0;n<DR;n++){let x=3+r()*(N1-7),y=3+r()*(N1-7),dx=0,dy=0,v=1,wa=1,se=0;
  for(let k=0;k<46;k++){const ix=x|0,iy=y|0,fx=x-ix,fy=y-iy,q=iy*W1+ix,a=A[q],b=A[q+1],c=A[q+W1],d=A[q+W1+1],gx=(b-a)*(1-fy)+(d-c)*fy,gy=(c-a)*(1-fx)+(d-b)*fx,h=a*(1-fx)*(1-fy)+b*fx*(1-fy)+c*(1-fx)*fy+d*fx*fy;
   dx=dx*.25-gx*.75;dy=dy*.25-gy*.75;const l=hyp(dx,dy);if(l<1e-6)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<3||y<3||x>=N1-3||y>=N1-3)break;
   const jx=x|0,jy=y|0,gx2=x-jx,gy2=y-jy,p=jy*W1+jx,h2=A[p]*(1-gx2)*(1-gy2)+A[p+1]*gx2*(1-gy2)+A[p+W1]*(1-gx2)*gy2+A[p+W1+1]*gx2*gy2,dh=h2-h,cap=Math.max(-dh,.12)*v*wa*2.6;
   if(se>cap||dh>0){const m=dh>0?Math.min(dh,se):(se-cap)*.28;se-=m;A[q]+=m*(1-fx)*(1-fy);A[q+1]+=m*fx*(1-fy);A[q+W1]+=m*(1-fx)*fy;A[q+W1+1]+=m*fx*fy}
   else{const m=Math.min((cap-se)*.26,-dh);for(const b of BR)A[q+b[0]]-=m*b[1];se+=m}
   v=Math.sqrt(Math.max(.1,v*v-dh*.35));if(v>5)v=5;wa*=.975}
  if(n%15000===0)yield[.28+.3*n/DR,'Wasser gräbt Rinnen']}
 // Schutthalden: zu steile, kleine Stufen glätten. Am Rand zurück zur Grundform, damit das Umland passt
 for(let j=1;j<N1;j++)for(let i=1;i<N1;i++){const q=j*W1+i,m=(A[q-1]+A[q+1]+A[q-W1]+A[q+W1])/4;A[q]+=(m-A[q])*.35;const e=sm(2,40,Math.min(i,j,N1-i,N1-j));A[q]=mi(B[q],A[q],e)}
 yield[.6,'Gelände verfeinern'];
 const kub=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))),F=new Float32Array(W2*W2);H2=F;
 {const T=new Float32Array(W2*W1);for(let j=0;j<W1;j++)for(let i=0;i<W2;i++){const k=i>>1,q=j*W1;T[j*W2+i]=i&1?kub(A[q+Math.max(0,k-1)],A[q+k],A[q+k+1],A[q+Math.min(N1,k+2)],.5):A[q+k]}
  for(let j=0;j<W2;j++){const k=j>>1;for(let i=0;i<W2;i++)F[j*W2+i]=j&1?kub(T[Math.max(0,k-1)*W2+i],T[k*W2+i],T[(k+1)*W2+i],T[Math.min(N1,k+2)*W2+i],.5):T[k*W2+i]}}
 for(let j=1;j<N2;j++){for(let i=1;i<N2;i++){const q=j*W2+i,x=i*Z2-HS,z=j*Z2-HS,g=hyp(F[q+1]-F[q-1],F[q+W2]-F[q-W2])/(2*Z2),s=sm(.45,1.3,g);if(s>.01||g>.1){const a=1-Math.abs(rausch(x/46,z/46))*2,b=rausch(x/17,z/17);F[q]+=(a*7+b*3.6)*s+b*.35}}if(j%256===0)yield[.62+.1*j/N2,'Felsen schroppen']}
 GEO={platz:{},strassen:[],bach:[]};orteBauen();yield[.76,'Straßen bauen'];
 for(const s of STR)strasse(s);yield[.8,'Wald pflanzen'];bedeckung();
 yield[.86,'Landschaft ausrüsten']}
/* ── Abfragen ── */
function hoehe(x,z){const u=kl((x+HS)/Z2,0,N2-.001),v=kl((z+HS)/Z2,0,N2-.001),i=u|0,j=v|0,f=u-i,g=v-j,q=j*W2+i,b=H2[q+1],c=H2[q+W2];if(f+g<1){const a=H2[q];return a+(b-a)*f+(c-a)*g}const d=H2[q+W2+1];return d+(c-d)*(1-f)+(b-d)*(1-g)}
const steig=(x,z,d=12)=>[(hoehe(x+d,z)-hoehe(x-d,z))/(2*d),(hoehe(x,z+d)-hoehe(x,z-d))/(2*d)];
const neig=(x,z,d=12)=>{const s=steig(x,z,d);return hyp(s[0],s[1])};
const deck=(x,z,k)=>{const i=kl(Math.round((x+HS)/Z1-.5),0,N1-1),j=kl(Math.round((z+HS)/Z1-.5),0,N1-1);return K4[(j*N1+i)*4+k]/255};
/* ── Formen ── */
function gegend(x,z,r,f){const i0=Math.max(0,Math.ceil((x-r+HS)/Z2)),i1=Math.min(N2,Math.floor((x+r+HS)/Z2)),j0=Math.max(0,Math.ceil((z-r+HS)/Z2)),j1=Math.min(N2,Math.floor((z+r+HS)/Z2));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const X=i*Z2-HS,Z=j*Z2-HS,d=hyp(X-x,Z-z);if(d<=r){const q=j*W2+i;H2[q]=f(H2[q],d,X,Z)}}}
function ebnen(x,z,r,rand,h){if(h===undefined){let s=0,n=0;gegend(x,z,r,v=>{s+=v;n++;return v});h=s/n}gegend(x,z,r+150,(v,d)=>{const k=Math.max(0,d-r)*.62;return kl(mi(h,v,sm(r,r+rand,d)),h-k,h+k)});return h}
function flach(x,z,R,hmin,hmax,sp=3,d=24){let b=null,bw=1e9;for(let j=-R;j<=R;j+=30)for(let i=-R;i<=R;i+=30){const X=x+i,Z=z+j,h=hoehe(X,Z);if(h<hmin||h>hmax)continue;const w=neig(X,Z,d)+hyp(i,j)/R*.12*sp/3;if(w<bw){bw=w;b=[X,Z,h]}}return b||[x,z,hoehe(x,z)]}
function gipfel(x,z,R){let b=[x,z,0];for(let j=-R;j<=R;j+=18)for(let i=-R;i<=R;i+=18){const h=hoehe(x+i,z+j);if(h>b[2])b=[x+i,z+j,h]}return b}
/* Glatte Kurve durch Punkte, alle d Meter ein Punkt */
function kurve(P,d=12){const R=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)],n=Math.max(1,Math.round(hyp(c[0]-b[0],c[1]-b[1])/d));for(let k=0;k<n;k++){const t=k/n,f=q=>b[q]+.5*t*(c[q]-a[q]+t*(2*a[q]-5*b[q]+4*c[q]-e[q]+t*(3*(b[q]-c[q])+e[q]-a[q])));R.push([f(0),f(1)])}}R.push(P.at(-1).slice(0,2));return R}
const glatt=(A,r,n=2)=>{for(let k=0;k<n;k++){const P=[0];for(const a of A)P.push(P.at(-1)+a);A=A.map((_,i)=>{const q=Math.min(r,i,A.length-1-i);return(P[i+q+1]-P[i-q])/(2*q+1)})}return A};
/* ── Orte ── */
const STR=[
 {n:'Talstraße',b:8,p:[[-6140,1985],[-5200,2110],[-4300,2130],[-3300,2330],[-2500,2470],[-1500,2250],[-600,1950],[200,1830],[1100,1900],[2000,2200],[3000,2480],[4000,2260],[5000,1880],[6140,1560]]},
 {n:'Achtalstraße',b:6,p:[[200,1830],[280,1500],[480,900],[560,300],[720,-400],[790,-1000],[720,-1500],[560,-1950]]},
 {n:'Gletscherstraße',b:6,p:[[3000,2480],[3050,2120],[3300,1500],[3560,900],[3720,300],[3960,-400],[4090,-900]]},
 {n:'Südtalstraße',b:6,p:[[-2500,2470],[-2560,2900],[-2620,3500],[-2850,4200],[-3120,4800]]}];
const ORT={basis:[-1000,1790],stadt:[1100,1650],uni:[5150,1620],achdorf:[620,-250],vent:[3760,120],gries:[-3350,2100],suedtal:[-2640,3450]};
function orteBauen(){const P=GEO.platz;
 // See im Haupttal und Stausee
 gegend(SEE.x,SEE.z,SEE.a+300,(v,d,X,Z)=>{const u=(X-SEE.x)/SEE.a,w=(Z-SEE.z-(X-SEE.x)*.1)/SEE.b,e=Math.sqrt(u*u+w*w)+rausch(X/190,Z/190)*.16;return e<1.25?mi(SEE.h-14*(1-e*e*.8)-1.5,Math.max(v,SEE.h+2.5),sm(.9,1.2,e)):v});
 const[,,]=[0];{const dx=-.58,dz=-.815; // Talachse aufwärts
  gegend(STAU.x,STAU.z,1000,(v,d,X,Z)=>{const l=(X-STAU.x)*dx+(Z-STAU.z)*dz;return l>-430&&l<700&&v<STAU.h+10?Math.min(v,STAU.h-4-sm(700,-430,l)*40):v});GEO.achse=[dx,dz]}
 // Bachläufe entlang der Täler
 const lauf=(p,br,ti)=>{const L=kurve(p,12),h=glatt(L.map(([x,z])=>{let m=1e9;for(let a=-36;a<=36;a+=12)for(let b=-36;b<=36;b+=12)m=Math.min(m,hoehe(x+a,z+b));return m}),9,2);for(let i=1;i<h.length;i++)h[i]=Math.min(h[i],h[i-1]-.02);L.forEach(([x,z],i)=>{gegend(x,z,br+120,(v,d)=>Math.min(v,d<br+20?mi(h[i]-ti,h[i]+3+(d-br)*.5,sm(br*.5,br+20,d)):h[i]+3+(d-br)*.55))});GEO.bach.push({L,h:h.map(v=>v-ti*.45),b:br})};
 lauf([[-3700,1760],[-2900,1960],[-2300,2110],[-1500,1900],[-500,1560],[200,1430],[900,1390],[1700,1640],[2500,2040],[3200,2170],[4200,1930],[5200,1420],[6140,1130]],12,3);
 lauf([[330,-2560],[640,-2050],[930,-1500],[950,-900],[860,-300],[730,300],[640,900],[520,1380]],5,2);
 lauf([[4230,-3300],[4330,-2400],[4260,-1300],[4070,-700],[3850,100],[3640,800],[3450,1500],[3260,2120]],5,2);
 lauf([[-3330,5300],[-3050,4700],[-2760,4050],[-2530,3400],[-2480,2800],[-2430,2150]],4.5,1.8);
 const pl=(k,n,x,z,r,ra,h)=>P[k]={n,x,z,r,y:ebnen(x,z,r,ra,h)};
 pl('basis','Stützpunkt Adler 1',...ORT.basis,62,70);pl('klinik','Talklinik St. Vinzenz',1420,1745,46,50);pl('uni','Uniklinik Ostheim',5060,1560,70,60);
 pl('parkN','Parkplatz Achdorf',760,-620,26,26);pl('sued','Almboden Südtal',-2500,3800,26,30);
 const hue=(k,n,x,z,R,a,b)=>{const f=flach(x,z,R,a,b);pl(k,n,f[0],f[1],15,24)};
 hue('h1','Adlerhorsthütte',-1700,-900,700,1900,2350);hue('h2','Gletscherhaus',3500,-3300,650,2150,2600);hue('h3','Sonnalm',-700,3650,650,1350,1800);hue('h4','Kaiserbodenhütte',2150,-1100,700,1800,2250);hue('h5','Südwandhütte',-4500,3900,700,1700,2150);
 // Gondelbahn: Tal bei der Stadt, Berg auf der Südkette
 const g=gipfel(1900,4250,500);pl('bt','Gondel-Talstation',1750,2420,24,30);pl('bb','Bergstation Hochjoch',...flach(g[0],g[1]-120,200,g[2]-160,g[2]).slice(0,2),26,34);
 pl('sg','Gipfelkreuz Hochjoch',g[0],g[1],3,10,g[2]);
 const spitz=[['Großer Falkenstein',-300,-1500],['Hohe Wand',2600,-2600],['Gletscherhorn',5300,-4300],['Wildspitz',-2300,-3500],['Schwarzkogel',-5000,-1500],['Ostturm',5400,-1100],['Rotwand',2300,-4900],['Südgrat',-1500,4900],['Muttekopf',4500,4200]];GEO.gipfel=spitz.map(([n,x,z])=>{const q=gipfel(x,z,650);return{n,x:q[0],z:q[1],y:q[2]}})}
function strasse(s){let L=kurve(s.p,8),h=glatt(L.map(p=>hoehe(p[0],p[1])),14,3);const b=s.b/2;
 const im={};L.forEach(([x,z],i)=>{const r=b+105,i0=Math.ceil((x-r+HS)/Z2),i1=Math.floor((x+r+HS)/Z2),j0=Math.ceil((z-r+HS)/Z2),j1=Math.floor((z+r+HS)/Z2);for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){if(k<0||j<0||k>N2||j>N2)continue;const q=j*W2+k,d=hyp(k*Z2-HS-x,j*Z2-HS-z);if(!im[q]||d<im[q][0])im[q]=[d,h[i]]}});
 // Bäche bleiben offen: dort entsteht eine Brücke
 const nq=new Set();for(const B of GEO.bach)for(const p of B.L){const n=Math.ceil((B.b+9)/Z2),a=Math.round((p[0]+HS)/Z2),c=Math.round((p[1]+HS)/Z2);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(hyp((a+i)*Z2-HS-p[0],(c+j)*Z2-HS-p[1])<B.b+9)nq.add((c+j)*W2+a+i)}const nass=(x,z)=>nq.has(Math.round((z+HS)/Z2)*W2+Math.round((x+HS)/Z2));
 for(const q in im){const[d,y]=im[q],x=q%W2*Z2-HS,z=(q/W2|0)*Z2-HS;if(nass(x,z)&&d<b+22){H2[q]=Math.min(H2[q],y-2.4);continue}const k=Math.max(0,d-b-3)*.6,nh=kl(mi(y-.25,H2[q],sm(b+4,b+22,d)),y-.25-k,y+k);H2[q]=mi(nh,H2[q],sm(b+70,b+105,d))}
 GEO.strassen.push({...s,L,h})}
/* Zum Schluss: kein Gelände ragt durch den Asphalt */
function strasseFrei(){for(const s of GEO.strassen){const r=s.b/2+7,im=new Map();s.L.forEach(([x,z],i)=>{const a=Math.floor((x-r+HS)/Z2),b=Math.ceil((x+r+HS)/Z2),c=Math.floor((z-r+HS)/Z2),d=Math.ceil((z+r+HS)/Z2);for(let j=c;j<=d;j++)for(let k=a;k<=b;k++)if(k>=0&&j>=0&&k<=N2&&j<=N2){const e=hyp(k*Z2-HS-x,j*Z2-HS-z),q=j*W2+k;if(e<r&&!(im.get(q)?.[0]<=e))im.set(q,[e,s.h[i]])}});for(const[q,[,h]]of im)H2[q]=Math.min(H2[q],h-.3);
  // Reste an Querhängen: die Fahrbahn folgt dem höchsten Punkt der Umgebung
  const m=s.L.map(([x,z],i)=>{const a=s.L[Math.max(0,i-1)],e=s.L[Math.min(s.L.length-1,i+1)],l=hyp(e[0]-a[0],e[1]-a[1])||1;let d=0;for(const k of[-.6,-.3,0,.3,.6])d=Math.max(d,hoehe(x-(e[1]-a[1])/l*s.b*k,z+(e[0]-a[0])/l*s.b*k)-s.h[i]+.04);return d}),w=glatt(m.map((_,i)=>Math.max(...m.slice(Math.max(0,i-4),i+5))),4,1);s.h=s.h.map((h,i)=>h+w[i])}}
/* ── Bedeckung ── */
let PISTE=[];
function bedeckung(){strasseFrei();K4=new Uint8Array(N1*N1*4);const P=GEO.platz,r1=new Uint8Array(N1*N1);
 const mal=(L,b,a,w)=>{for(const[x,z]of L){const n=Math.ceil(b/Z1)+1,i=Math.floor((x+HS)/Z1),j=Math.floor((z+HS)/Z1);for(let y=-n;y<=n;y++)for(let k=-n;k<=n;k++){const X=i+k,Y=j+y;if(X<0||Y<0||X>=N1||Y>=N1)continue;const d=hyp((X+.5)*Z1-HS-x,(Y+.5)*Z1-HS-z);if(d<b)a[Y*N1+X]=Math.max(a[Y*N1+X],w*(1-sm(b*.7,b,d)))}}};
 for(const s of GEO.strassen)mal(s.L,22,r1,255);for(const b of GEO.bach)mal(b.L,b.b+10,r1,255);for(const k in P)mal([[P[k].x,P[k].z]],P[k].r+26,r1,255);
 // Pisten: vom Hochjoch hinab, immer der Falllinie nach mit etwas Trägheit
 const bb=P.bb,zl=P.bt;PISTE=[[-.5,0],[.55,40]].map(([s,of])=>{let x=bb.x,z=bb.z-30,dx=s,dz=-1;const L=[];for(let k=0;k<420;k++){L.push([x,z]);const g=steig(x,z,36),l=hyp(...g)||1,zx=zl.x+of-x,zz=zl.z+60-z,zl2=hyp(zx,zz);if(zl2<70)break;const q=.35+.5*sm(900,200,zl2);dx=dx*.82+(-g[0]/l*(1-q)+zx/zl2*q)*.18;dz=dz*.82+(-g[1]/l*(1-q)+zz/zl2*q)*.18;const m=hyp(dx,dz);dx/=m;dz/=m;x+=dx*10;z+=dz*10}return L});
 const pi=new Uint8Array(N1*N1);for(const L of PISTE){mal(L,34,pi,255);for(const[x,z]of L){const h=hoehe(x,z);gegend(x,z,30,(v,d)=>mi(v,mi(h,v,.6),.12))}}
 const seil=[];for(let t=0;t<=1;t+=.004)seil.push([mi(P.bt.x,bb.x,t),mi(P.bt.z,bb.z,t)]);mal(seil,18,r1,255);
 const orte=[[...ORT.stadt,620],[...ORT.uni,560],[...ORT.achdorf,260],[...ORT.vent,250],[...ORT.gries,330],[...ORT.suedtal,230]];
 for(let j=0;j<N1;j++)for(let i=0;i<N1;i++){const q=j*N1+i,x=(i+.5)*Z1-HS,z=(j+.5)*Z1-HS,h=hoehe(x,z),g=neig(x,z,12),nr=rausch(x/260,z/260),nf=rausch(x/70+9,z/70);let fl=0;const[,f]=j%4===0&&i%4===0?(bedeckung.t=talhoehe(x,z)):bedeckung.t;
  let w=sm(1790+nr*260,1560+nr*260,h)*sm(1.15,.72,g)*sm(-.42,.02,nf*.6+nr*.75+sm(.1,.42,g)*.85-.3);const tal=sm(.2,.09,g)*sm(1250,1000,h);w*=1-tal*sm(.42,.3,nr+nf*.3);
  let o=0;for(const[a,b,R]of orte)o=Math.max(o,sm(R,R*.7,hyp(x-a,z-b)));w*=(1-o)*(1-r1[q]/255)*(1-sm(40,140,pi[q]));if(h<SEE.h+3&&x<-3400||h<STAU.h+2&&hyp(x-STAU.x,z-STAU.z)<1000)w=0;
  const gl=Math.max(sm(1900,1300,hyp(x-4350,z+4250)),sm(1300,800,hyp(x+900,z+5600))*.9)*sm(2260,2420,h+nr*120)*sm(.85,.5,g);
  K4[q*4]=w*255;K4[q*4+1]=Math.max(tal,o*.6)*255;K4[q*4+2]=pi[q];K4[q*4+3]=gl*255}
}
