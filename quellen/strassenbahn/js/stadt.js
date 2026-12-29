'use strict';
/* ───── Stadt: Grundstücke beim Laden, Gebäude und Straßen in 50-m-Stücken ───── */
const HX=(h,k=1)=>[1,3,5].map(i=>Math.min(255,parseInt(h.substr(i,2),16)*k));
let wet=0;const snow=()=>wet===3,night=()=>wet===1;
const mulc=(c,f)=>c.map(v=>clamp(v*f,0,255)),pale=(c,t)=>c.map(v=>mix(v,240,t));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nor=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* Querschnitt längs ziehen; pr(s) liefert Punkte [x, y] */
function sweep(pr,a,b,step,us=4,vs=us){if(b-a<.02)return;const n=Math.max(1,Math.ceil((b-a)/step-.01)),base=Math.floor(a/us)*us;let f0=fr(a),p0=pr(a),s=a;
  for(let i=1;i<=n;i++){const e=a+(b-a)*i/n,f1=fr(e),p1=pr(e);let v=p0[0][0]/vs;for(let j=0;j<p0.length-1;j++){const q=p0[j],w=p0[j+1],q1=p1[j],w1=p1[j+1],l=Math.hypot(w[0]-q[0],w[1]-q[1])/vs;
    quad(pt(f0,q[0],q[1]),pt(f1,q1[0],q1[1]),pt(f1,w1[0],w1[1]),pt(f0,w[0],w[1]),(s-base)/us,v,(e-base)/us,v+l);v+=l}f0=f1;p0=p1;s=e}}
function box8(A,B,C,D,E,F,G,H,w,h,l){quad(D,C,B,A,0,0,w,h);quad(H,G,F,E,0,0,w,h);quad(D,H,E,A,0,0,l,h);quad(C,G,F,B,0,0,l,h);quad(D,C,G,H,0,0,w,l)}
function box(s,dl,x0,x1,y0,y1,us=4){const a=fr(s-dl/2),b=fr(s+dl/2);box8(pt(a,x0,y0),pt(a,x1,y0),pt(a,x1,y1),pt(a,x0,y1),pt(b,x0,y0),pt(b,x1,y0),pt(b,x1,y1),pt(b,x0,y1),(x1-x0)/us,(y1-y0)/us,dl/us)}
const lb=(x0,x1,y0,y1,z0,z1)=>{const p=(x,y,z)=>[x,y,z];quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0));quad(p(x0,y1,z1),p(x1,y1,z1),p(x1,y0,z1),p(x0,y0,z1));for(const x of[x0,x1])quad(p(x,y1,z0),p(x,y1,z1),p(x,y0,z1),p(x,y0,z0));for(const y of[y0,y1])quad(p(x0,y,z0),p(x1,y,z0),p(x1,y,z1),p(x0,y,z1))};
function tube(A,B,ra,rb,n=7){if(OUT&&nv>MAXV-64)OUT();const d=nor(sub(B,A)),x=nor(crs(d,Math.abs(d[0])>.8?[0,1,0]:[1,0,0])),y=crs(d,x);for(let i=0;i<n;i++){const V=(k,P,r)=>{const w=k/n*6.2832,c=Math.cos(w),s=Math.sin(w),m=[0,1,2].map(m=>x[m]*c+y[m]*s);vtx([0,1,2].map(q=>P[q]+m[q]*r),m[0],m[1],m[2],0,0,lL)};V(i,A,ra);V(i+1,A,ra);V(i+1,B,rb);V(i,B,rb)}}
const pole=(s,x,y0,y1,r0,r1=r0,n=6)=>tube(P(s,x,y0),P(s,x,y1),r0,r1,n);
function ball(c,r,n=8,k=1){if(OUT&&nv>MAXV-400)OUT();for(let j=0;j<5;j++)for(let i=0;i<n;i++){const V=(i,j)=>{const a=i/n*6.2832,b=j/5*3.1416,m=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];vtx([c[0]+m[0]*r,c[1]+m[1]*r*k,c[2]+m[2]*r],m[0],m[1],m[2],0,0,lL)};V(i,j);V(i+1,j);V(i+1,j+1);V(i,j+1)}}
/* Tafel quer zur Fahrtrichtung, k = −1: von vorn (in Fahrtrichtung) lesbar, 1: von hinten */
function plate(s,x,y,w,h,uv,k=-1){const F=fr(s);quad(pt(F,x+k*w/2,y+h),pt(F,x-k*w/2,y+h),pt(F,x-k*w/2,y),pt(F,x+k*w/2,y),...uv)}
/* Tafel längs, lesbar von der Straße (sd = Seite der Tafel) */
function board(s,x,y,w,h,uv,sd){quad(P(s+sd*w/2,x,y+h),P(s-sd*w/2,x,y+h),P(s-sd*w/2,x,y),P(s+sd*w/2,x,y),...uv)}

/* ───── Grundstücke ───── */
const PAL=[[238,214,164],[230,180,140],[243,238,222],[196,212,204],[222,200,158],[212,156,126],[190,203,216],[236,204,196],[206,214,178]];
const STIL={alt:{f:[0,3,1,0,3,2],n:[2,4],w:[8,13],shop:.75,roof:'g'},allee:{f:[0,1,0,2,0,4,1],n:[3,4],w:[13,19],shop:.55,roof:'m'},platz:{f:[5,4,6,2,5],n:[4,6],w:[18,26],shop:.8,roof:'f'},neu:{f:[5,6,4,5,6,6],n:[4,6],w:[18,27],shop:.45,roof:'f'},fuzo:{f:[0,6,1,3,0,4],n:[2,4],w:[10,16],shop:1,roof:'g'},arm:{f:[0,4,2,6,1],n:[2,4],w:[11,17],shop:.25,roof:'g'}};
/* Gemeinsame Abschnitte bekommen auf jeder Linie dieselben Häuser und Bäume */
const saat=z=>z.p.nr?z.p.nr*101:5000+LINIEN.indexOf(LINIE)*900+W.zo.indexOf(z)*7;
function plots(){let r=rng(77);const H=W.houses=[],V=W.villas=[];
  const put=(sd,s0,s1,u,o)=>{const A=P(s0,ux(sd,u),0),B=P(s1,ux(sd,u),0),l=sd>0?B:A,q=sd>0?A:B,w=Math.hypot(q[0]-l[0],q[2]-l[2]),a=[(q[0]-l[0])/w,(q[2]-l[2])/w],d=[a[1],-a[0]];
    const h={o:[l[0],Math.max(A[1],B[1]),l[2]],a,d,w,s:AX?null:(s0+s1)/2,...o};h.c=[h.o[0]+a[0]*w/2+d[0]*h.dep/2,h.o[2]+a[1]*w/2+d[1]*h.dep/2];return h};
  const row=(z,sd,a,b,ci,o={})=>{if(b-a<6)return;const vor=z==='vor',S=STIL[o.st]||STIL[z]||STIL.arm;if(vor){let s=a+3;while(s+9<b){const w=8.5+r()*3;V.push({...put(sd,s,Math.min(b,s+w),Q('BL',s)+r()*2,{dep:8.5+r()*2,n:1+(r()<.45?1:0),c0:PAL[r()*9|0],seed:r()*1e6|0,ci}),lot:1});s+=w+5+r()*5}return}
    const L=b-a,m=(S.w[0]+S.w[1])/2,n=Math.max(1,Math.round(L/m)),ws=[];let t=0;for(let i=0;i<n;i++){const w=S.w[0]+r()*(S.w[1]-S.w[0]);ws.push(w);t+=w}let s=a,pf=-1;for(let i=0;i<n;i++){const w=ws[i]/t*L;let f;do f=S.f[r()*S.f.length|0];while(f===pf&&r()<.8);pf=f;
      const nn=S.n[0]+Math.floor(r()*(S.n[1]-S.n[0]+1));H.push(put(sd,s,s+w,Q('BL',(s+w/2)),{dep:11,n:nn,f,shop:r()<S.shop,roof:f===5||f===6||f===4&&r()<.6?'f':f===3?'g':S.roof,c0:PAL[r()*9|0],seed:r()*1e6|0,ci,e0:i===0,e1:i===n-1,sd,z}));s+=w}};
  for(const z of W.zo){const i=W.zo.indexOf(z),A=W.xs[i-1],B=W.xs[i];r=rng(saat(z)+1);if(!'vor allee platz alt fuzo'.includes(z.z))continue;for(const sd of[1,-1]){if(z.z==='platz'&&sd>0)continue;row(z.z,sd,A.t?A.s1:A.s1-4.5,B.t?B.s0:B.s0+4.5,null,{st:z.v})}}
  for(const x of W.xs){const ci=x.sc/50|0;r=rng(saat(x.zA)+3);
    if(x.t){const a=pt(fr(x.s0),CX,0),b=pt(fr(x.s1),CX,0),o=-x.t;x.a1=axis(...a,x.ha,x.zA.z==='hof'?'vor':x.zA.z,{KB:(t,sd)=>mix(ZN[x.zA.z==='hof'?'vor':x.zA.z].RD,14,S01(x.rv-7.5,x.rv-4,t))});x.a2=axis(...b,x.hb,x.zB.z,{KB:(t,sd)=>mix(ZN[x.zB.z].RD,14,S01(-x.rw+7.5,-x.rw+4,t))});
      if(x.zA.z!=='hof')onAx(x.a1,()=>{row(x.zA.z,o,0,x.rv-8.5,ci,{st:x.zA.v});row(x.zA.z,-o,0,x.rv-17,ci,{st:x.zA.v})});onAx(x.a2,()=>{row(x.zB.z,o,-x.rw+8.5,0,ci,{st:x.zB.v});if(x.zA.z!=='hof')row(x.zB.z,-o,-x.rw+17,0,ci,{st:x.zB.v})})}
    for(const m of x.arms){const vor=x.zA.z==='vor'&&x.zB.z==='vor'||x.zA.z==='hof'||x.zB.z==='ende',z=vor?'vor':x.zA.z==='fuzo'||x.zB.z==='fuzo'?'fuzo':'arm';m.z=z;if(vor)m.ax.p.BL=10;m.side={};
      for(const q of[1,-1]){let dh,no=0;if(!x.t){const Z=q===-m.sd?x.zB:x.zA,river=Z.z==='brue';dh=Z.Z.BL<30?Z.Z.BL+11.5:Z.z==='platz'?46:24;if(river)no=1;if(Z.z==='park'||Z.z==='ende')no=2}
        else if(m.k==='vor')dh=q===x.t?ZN[x.zB.z].BL+11.5:8.5;else dh=q===-x.t?(x.zA.z==='hof'?30:ZN[x.zA.z].BL+11.5):18.8;
        m.side[q]={dh,no};if(!no)onAx(m.ax,()=>row(z,q,dh,m.len,ci,{st:x.zA.v==='neu'||x.zB.v==='neu'?'neu':''}))}
      if(!x.u&&!m.br)onAx(m.ax,()=>{const f=fr(m.len),A=pt(f,-9,0),h={o:A,a:[f.c,f.n],d:[f.n,-f.c],w:18,dep:11,n:3,f:0,shop:true,roof:'g',c0:PAL[x.i%9],seed:x.i*77,ci,e0:1,e1:1,sd:1,z:'arm'};h.c=[A[0]+f.c*9+f.n*5,A[2]+f.n*9-f.c*5];H.push(h)})}}
  // Bauwerke der Strecke; Häuser an dieser Stelle entfallen, ihre Nachbarn bekommen Giebelwände
  W.lm=[];for(const z of W.zo)for(const[k,d,sd,t]of z.l)W.lm.push({k,s:z.s0+d,sd,t,z});
  for(const m of W.lm){const b=BREIT[m.k]||0;if(!b)continue;const c=h=>Math.abs(h.s-m.s)-h.w/2;W.houses=W.houses.filter(h=>h.s===null||h.sd!==m.sd||c(h)>b);for(const h of W.houses)if(h.s!==null&&h.sd===m.sd&&c(h)<b+28)h.e0=h.e1=true}
  for(const h of[...W.houses,...V])if(h.ci===null)h.ci=h.s/50|0}
const BREIT={theater:16,rathaus:14,kirche:14,riesenrad:24,stadion:84,markt:0,messe:0};
/* Straßenlampen, Bäume, geparkte Autos */
function outfit(){let r=rng(5);const L=W.lamps=[],T=W.trees=[],C=W.parked=[];
  const tree=(s,x,h,k,ci)=>{const p=P(s,x,0);T.push({p,h,k,ci:ci??(s/50|0),seed:r()*1e6|0})},lamp=(s,sd,u,o,ci,h=7)=>{const p=P(s,ux(sd,u),0),e=P(s,ux(sd,u-o),h);L.push({p,e,h,ci:ci??(s/50|0),t:h<5?1:0})};
  const car=(s,x,ci,dir)=>{const f=fr(s),p=pt(f,x,0);C.push({s2:AX?0:s,p,c:f.c*dir,n:f.n*dir,dir,m:r()*4|0,f:r()*9|0,ci:ci??(s/50|0)})};
  for(const z of W.zo){r=rng(saat(z)+2);const A=z.s0,B=z.s1,q=W.st.filter(q=>q.stop>A&&q.stop<B)[0],near=(s,a=0)=>q&&s>q.es-10-a&&s<q.ee+10+a;
    if(z.z==='ende'||z.z==='hof')continue;
    if(z.z==='park'){const v=z.v,frei=(s,sd,u)=>!z.l.some(([k,d,q])=>q===sd&&Math.abs(z.s0+d-s)<({zoo:26,turm:16,sternwarte:18}[k]||0)&&u<75);
      if(v==='hafen'){for(let s=A+8;s<B;s+=32)for(const sd of[1,-1])if(!near(s))lamp(s,sd,sd>0?12.4:8.6,1.6,null,8);continue}
      for(let s=A;s<B;s+=v?39:26)for(const sd of v?[1]:[1,-1])if(!near(s))lamp(s,sd,8.6,0,null,4.2);const K=v==='wald'?2.1:v==='feld'?.16:1.05;
      for(let i=0;i<(B-A)*K;i++){const s=A+r()*(B-A),sd=r()<.5?1:-1,u=v==='wald'?(r()<.5?13.5+r()*13:24+r()*62):v==='feld'?14+r()*76:r()<.3?14+r()*8:20+r()*70;if(near(s)&&u<16||!frei(s,sd,u))continue;tree(s,ux(sd,u),v==='wald'?10+r()*10:7+r()*8,r()<(v==='wald'?.62:.25)?1:0)}continue}
    for(let s=A+4,k=0;s<B;s+=z.z==='platz'?22:27,k++)for(const sd of[1,-1]){const S=s+(sd>0?0:z.z==='vor'?13:0);if(S>B-2)continue;if(z.z==='brue')lamp(S,sd,6.3,1.2,null,5.5);else if(z.z==='fuzo')lamp(S,sd,7.4,0,null,4.2);else{const kb=Q('KB',S,sd);if(near(S)&&ZN[z.z].ge)continue;lamp(S,sd,kb+.45,2.2,null,7.5)}}
    if(z.z==='allee')for(const sd of[1,-1])for(let s=A+12,k=0;s<B-12;s+=6.4,k++){if(Q('KB',s,sd)-Q('RD',s)<2||Q('KB',s-3,sd)-Q('RD',s-3)<2||Q('KB',s+3,sd)-Q('RD',s+3)<2)continue;if(k%4===2)tree(s,ux(sd,8.2),8+r()*2,0);else if(r()<.62)car(s,ux(sd,8.1),null,sd)}
    if(ZN[z.z].ge&&z.z!=='brue')for(const sd of[1,-1])for(let s=A+12;s<B-12;s+=6.2){let ok=1;for(const d of[-3,0,3])if(Q('KB',s+d,sd)-Q('RD',s+d)<1.9)ok=0;if(ok&&r()<.55)car(s,ux(sd,4.72),null,sd)}
    if(z.z==='vor'){for(const sd of[1,-1])for(let s=A+5;s<B-4;s+=7+r()*6)tree(s,ux(sd,10+r()*2+(r()<.6?18:0)),4+r()*6,r()<.3?1:0);for(let i=0;i<(B-A)/5;i++)tree(A+r()*(B-A),ux(r()<.5?1:-1,34+r()*14),8+r()*6,r()<.4?1:0)}
    if(z.z==='platz')for(const sd of[1,-1])for(let s=A+10;s<B-6;s+=13)if(!near(s,-8)||sd<0)tree(s,ux(sd,sd>0?14:15),7,0);
    if(z.z==='fuzo')for(let s=A+16;s<B-10;s+=24)if(!near(s))tree(s,ux((s/24|0)%2?1:-1,6.2),6,0)}
  {const z=W.zo[W.zo.length-1],c=W.lc;for(let s=z.s0+6;s<W.ls;s+=26)for(const sd of[1,-1])lamp(s,sd,8,0,null,4.2);for(let i=0;i<190;i++){const a=r()*6.28,q=Math.sqrt(r())*105,x=c[0]+Math.cos(a)*q,y=c[2]+Math.sin(a)*q;if(W.free(x,y,5.5)&&!W.lm.some(m=>m.z===z&&(()=>{const p=P(m.s,ux(m.sd,42),0);return Math.hypot(p[0]-x,p[2]-y)<42})()))T.push({p:[x,c[1],y],h:7+r()*9,k:r()<.5?1:0,ci:(z.s0+70)/50|0,seed:r()*1e6|0})}for(const s of[W.N-60,W.N-100])lamp(s,1,3.4,1.5,null,5.5)}
  {const z=W.zo[0];for(const s of[8,34,60,86])for(const x of[11.5,-14.5])L.push({p:P(s,x,0),e:P(s,x,8),h:8,ci:s/50|0,t:0})}
  for(const x of W.xs)for(const m of x.arms)r=rng(saat(x.zA)+(m.sd||0)+m.d0*7|0),onAx(m.ax,()=>{const ci=x.sc/50|0;for(const q of[1,-1]){const e=m.side[q],a=Math.max(14,m.d0+5);for(let d=a;d<m.len-4;d+=27)lamp(d,q,Q('KB',d,q)+.5,2,ci,7);if(x.u&&e.no===1){for(let d=18;d<m.len;d+=11)tree(d,ux(q,5.6),6.5,0,ci);continue}for(let d=a+6;d<m.len-8;d+=6.3)if(r()<.0)car(d,ux(q,4.6),ci,q)
      if(m.z==='vor'||e.no===2)for(let d=a+4;d<m.len;d+=7+r()*7)tree(d,ux(q,(e.no===2?9:8.4)+r()*3+(r()<.5?14:0)),6+r()*6,r()<.3?1:0,ci)}});
  W.lpos=L.map(l=>[l.e[0],l.e[1]-.2,l.e[2],l.h<5?.62:1.05])}
function prepare(){const q=W.zo[W.zo.length-1],e=fr(W.N-4),f=fr(q.s0+20);W.so=q.s0+20+(e.x-f.x)*f.n-(e.z-f.z)*f.c; // Ende des Gegengleises
  const c=[0,1,2].map(k=>{let v=0,n=0;for(let s=W.ls+50;s<W.ls+130;s+=4){v+=P(s,0,0)[k];n++}return v/n});W.lc=c;
  const pts=[];for(let s=q.s0-30;s<W.N;s+=3){const p=P(s,s<W.ls?CX:0,0);pts.push([p[0],p[2],s<W.ls?7:2.6])}W.free=(x,z,m)=>pts.every(p=>Math.hypot(p[0]-x,p[1]-z)>m+p[2]-2.6);
  plots();outfit();const n=Math.ceil(W.N/50),by=k=>{const a=Array.from({length:n},()=>[]);for(const o of W[k])a[clamp(o.ci,0,n-1)].push(o);return a};W.C={h:by('houses'),v:by('villas'),l:by('lamps'),t:by('trees'),p:by('parked')}}

/* ───── Oberflächen ───── */
const MAT={asp:()=>{lay(TX.asp);col(snow()?[205,208,214]:[112,113,118])},cob:()=>{lay(TX.cob);col(snow()?[225,226,230]:[176,166,152])},pav:()=>{lay(TX.pav);col(snow()?[250,251,255]:[206,202,192])},fz:()=>{lay(TX.pav);col(snow()?[245,246,250]:[226,206,180])},grs:()=>{lay(TX.grs);col(snow()?[252,253,255]:[104,124,70])},kerb:()=>{lay(TX.con);col(snow()?[240,240,244]:[206,204,198])},con:()=>{lay(TX.con);col(snow()?[235,236,240]:[176,174,168])},bal:()=>{lay(TX.bal);col(snow()?[245,245,250]:[214,204,192])}};
const PAVE={fuzo:'fz',alt:'cob',platz:'pav'},gh=z=>z==='fuzo'?.015:.13;
function rails(a,b,o,step,mat){for(const x of[-.72,.72]){lay(TX.w,0,.7);col(52,48,46);sweep(s=>[[o(s)+x-.085,.012],[o(s)+x+.085,.012]],a,b,step);lay(TX.metal);col(150,154,160);sweep(s=>[[o(s)+x-.032,.02],[o(s)+x+.032,.02]],a,b,step,2)}
  if(mat==='asp'||mat==='cob'){lay(TX.asp,0,.95);col(snow()?[190,193,200]:[88,88,92]);if(mat==='cob')MAT.con();for(const x of[-.72,.72])for(const d of[-.2,.2])sweep(s=>[[o(s)+x+d-.1,.008],[o(s)+x+d+.1,.008]],a,b,step,3)}}
function wire(a,b,o){lay(TX.w,0,1);col(34,34,36);const y=5.55;sweep(s=>[[o(s)-.014,y],[o(s)+.014,y]],a,b,5);sweep(s=>[[o(s),y-.014],[o(s),y+.014]],a,b,5);const n=Math.ceil((b-a)/5);for(let i=0;i<n;i++){const u=t=>{const q=((t%30)+30)%30/30;return y+.35+.75*(2*q-1)**2},s0=a+(b-a)*i/n,s1=a+(b-a)*(i+1)/n;quad(P(s0,o(s0),u(s0)+.012),P(s1,o(s1),u(s1)+.012),P(s1,o(s1),u(s1)-.012),P(s0,o(s0),u(s0)-.012))}}
const zero=()=>0,opp=()=>-GA;
/* Flächen übereinander brauchen verschiedene Höhen, sonst flackern sie. Prüfung: werkzeug/flach.js. HO: Absenkung des Gehwegs in Seitenstraßen */
let HO=0;const tief=(a,d)=>({...a,y:a.y-d});
/* eine Straßenseite: Gleisbett, Fahrbahn, Bordstein, Gehweg. x: in einer Kreuzung */
const vAt=s=>W.zo.find(z=>s>=z.s0&&s<=z.s1)?.v||'';
function half(a,b,sd,z,step,x){const X=u=>ux(sd,u),Z=ZN[z],q=(k,s)=>Q(k,s,sd),bed=!x&&Z.RI>0,h=gh(z)-HO;
  if(bed){MAT[z==='platz'?'cob':z==='park'&&!AX&&vAt(a+.2)?'bal':'grs']();const e=z==='park'||z==='ende'?0:.16;sweep(s=>[[X(0),-.015],[X(1.6),-.015],[X(q('RI',s)-e),-.015]],a,b,step,3);if(e){MAT.kerb();sweep(s=>[[X(q('RI',s)-e),-.02],[X(q('RI',s)-e),.1],[X(q('RI',s)),.1],[X(q('RI',s)),0]],a,b,step)}}
  if(z!=='park'&&z!=='ende'||x){MAT[z==='fuzo'?'cob':z==='alt'?'cob':z==='hof'?'con':'asp']();sweep(s=>{const i=bed?q('RI',s):0,k=q('KB',s),r=Math.min(k,Math.max(i,q('RD',s)));return[[X(i),0],[X(mix(i,r,.5)),0],[X(r),0]]},a,b,step,4);if(!x)MAT.cob();sweep(s=>{const k=q('KB',s);return[[X(Math.min(k,q('RD',s))),0],[X(k),0]]},a,b,step,3)}
  if(Z.SW>Z.KB+.1||x){MAT.kerb();if(h>.05)sweep(s=>{const k=q('KB',s);return[[X(k),0],[X(k),h],[X(k+.16),h]]},a,b,step);MAT[PAVE[z]==='cob'?'pav':PAVE[z]||'pav']();const nah=!x&&Z.BL-Z.SW<.5;sweep(s=>{const k=q('KB',s)+(h>.05?.16:0),w=Math.max(k,q('SW',s)-(nah?1.1:0));return[[X(k),h],[X((k+w)/2),h],[X(w),h]]},a,b,step,3);
    if(nah){QO=[1,.42];sweep(s=>{const w=q('SW',s);return[[X(Math.max(q('KB',s)+.16,w-1.1)),h],[X(w),h]]},a,b,step,3);QO=null;lO=1}
    if(!x&&!AX&&h>.05&&Z.auto){MAT.con();if(!snow())col(126,124,120);sweep(s=>{const k=q('KB',s);return[[X(k-.3),.006],[X(k),.006]]},a,b,step,2);lay(TX.metal);col(92,94,96);for(let s=Math.ceil(a/31)*31+(sd>0?0:0);s<b;s+=31){const u=q('RD',s)-1.1,F=fr(s);if(u<1.9)continue;for(let i=0;i<10;i++){const g=t=>pt({...F,x:F.x+F.n*Math.sin(t)*.36,z:F.z-F.c*Math.sin(t)*.36},X(u)+Math.cos(t)*.36,.008),m=pt(F,X(u),.008);quad(m,m,g((i+1)/10*6.2832),g(i/10*6.2832))}}}
    if(h>.05){MAT.kerb();for(const c of[a,b]){const u=q('KB',c),w=Math.max(u,q('SW',c));if(w>u+.1)quad(P(c,X(u),h),P(c,X(w),h),P(c,X(w),-.05),P(c,X(u),-.05),0,0,(w-u)/2,.1)}}}}
const mark=(s0,s1,x0,x1)=>{const n=Math.max(1,Math.ceil(Math.abs(s1-s0)/4));for(let i=0;i<n;i++){const a=mix(s0,s1,i/n),b=mix(s0,s1,(i+1)/n);quad(P(b,x0,.026),P(b,x1,.026),P(a,x1,.026),P(a,x0,.026),0,0,.3,1)}},white=()=>{lay(TX.asp);col(255,255,255);if(snow())col(215,218,224)};
/* Zebra- oder Ampelfurt quer über die Straße */
const furt=(s0,s1,w)=>{white();for(let u=-w+.4;u<w-.4;u+=1)if(!(AX===null&&(Math.abs(u-CX*-1)<1.05&&0)))mark(s0,s1,mid()+u,mid()+u+.5)};
function ground(a,b,sd,u0,u1,y,mat,step=10){MAT[mat]();sweep(s=>{const o=[];for(let i=0;i<=4;i++)o.push([ux(sd,mix(typeof u0==='function'?u0(s):u0,u1,(i/4)**1.6)),y]);return o},a,b,step,6)}

/* ───── Häuser ───── */
let hf=null;const HP=(p,q,y)=>[hf.o[0]+hf.a[0]*p+hf.d[0]*q,hf.o[1]+y,hf.o[2]+hf.a[1]*p+hf.d[1]*q];
const FQ=(p0,p1,q,y0,y1,u0=0,v0=0,u1=1,v1=1)=>quad(HP(p0,q,y1),HP(p1,q,y1),HP(p1,q,y0),HP(p0,q,y0),u0,v0,u1,v1);
const SQ=(p,q0,q1,y0,y1,u0=0,v0=0,u1=1,v1=1)=>quad(HP(p,q0,y1),HP(p,q1,y1),HP(p,q1,y0),HP(p,q0,y0),u0,v0,u1,v1);
const BX=(p0,p1,q0,q1,y0,y1,us=3)=>{const w=(p1-p0)/us,h=(y1-y0)/us,l=(q1-q0)/us;FQ(p0,p1,q0,y0,y1,0,0,w,h);FQ(p0,p1,q1,y0,y1,0,0,w,h);SQ(p0,q0,q1,y0,y1,0,0,l,h);SQ(p1,q0,q1,y0,y1,0,0,l,h);quad(HP(p0,q0,y1),HP(p1,q0,y1),HP(p1,q1,y1),HP(p0,q1,y1),0,0,w,l);quad(HP(p0,q0,y0),HP(p1,q0,y0),HP(p1,q1,y0),HP(p0,q1,y0),0,0,w,l)};
const roofC=r=>snow()?[246,248,252]:[[176,88,62],[156,76,58],[120,112,112],[142,92,74]][r*4|0];
function house(h){hf=h;const r=rng(h.seed),F=TX.fac+h.f,H0=h.shop?4:3.7,Hf=h.f===5?3.6:3.3,w=h.w,D=h.dep,top=H0+h.n*Hf,brick=h.f===2,c=brick?[238,226,216]:h.f===5?[225,232,236]:h.c0,nb=Math.max(2,Math.round(w/2.3)),tr=h.f===3?[90,58,36]:pale(c,.55);AOB=h.o[1];
  // Erdgeschoss
  if(h.shop){const n=Math.max(1,Math.round(w/7.5)),k0=r()*16|0;for(let i=0;i<n;i++){const k=(k0+i*5)%16,l=TX.shop+(k>>1),v=k%2*.5,p0=i*w/n,p1=(i+1)*w/n;lay(l);col(255,255,255);FQ(p0,p1,0,0,H0,0,v,1,v+.5);const t=r();
      if(t<.45){const cc=HX(SHOPS[k][1]==='#f4f4f0'?'#c0202a':SHOPS[k][1]),m=8;lay(TX.w);for(let j=0;j<m;j++){col(j%2?[246,242,232]:cc);const a=mix(p0+.4,p1-.4,j/m),b=mix(p0+.4,p1-.4,(j+1)/m);quad(HP(a,-.05,3.05),HP(b,-.05,3.05),HP(b,-1.35,2.5),HP(a,-1.35,2.5));FQ(a,b,-1.35,2.28,2.5)}}
      else if(t<.75){lay(TX.w);col(40,42,44);BX(p1-.9,p1-.84,-1.05,0,3.75,3.8);lay(l,0,1,night()?.7:0);col(255,255,255);for(const e of[-1,1]){const a=[HP(p1-.87+e*.035,-1,3.68),HP(p1-.87+e*.035,-.15,3.68),HP(p1-.87+e*.035,-.15,2.95),HP(p1-.87+e*.035,-1,2.95)],f=e<0;quad(f?a[1]:a[0],f?a[0]:a[1],f?a[3]:a[2],f?a[2]:a[3],.06,v+.03,.94,v+.12)}}}}
  else{const n=Math.max(1,Math.round(w/10));lay(TX.eg);col(pale(c,.25));for(let i=0;i<n;i++)FQ(i*w/n,(i+1)*w/n,0,0,H0,0,(i+h.seed)%2*.5,1,(i+h.seed)%2*.5+.5)}
  lay(TX.con);col(150,146,140);FQ(0,w,.01,-1.2,.02,0,0,w/4,.3);
  // Obergeschosse
  lay(F);col(c);const u0=(h.seed%4)/4;for(let k=0;k<h.n;k++)for(let i=0;i<2;i++)FQ(w*i/2,w*(i+1)/2,0,H0+k*Hf,H0+(k+1)*Hf,u0+nb/8*i,(h.n-1-k)%2*.5,u0+nb/8*(i+1),(h.n-1-k)%2*.5+.5);
  // Seiten und Rückwand
  for(const[p,e]of[[0,h.sd>0?h.e1:h.e0],[w,h.sd>0?h.e0:h.e1]]){if(e){lay(F);col(c);for(let k=0;k<h.n;k++)SQ(p,0,D,H0+k*Hf,H0+(k+1)*Hf,0,(h.n-1-k)%2*.5,1.25,(h.n-1-k)%2*.5+.5);lay(TX.eg);col(pale(c,.25));SQ(p,0,D,-.5,H0,.02,0,1.02,.5)}else{lay(TX.con);col(mulc(c,brick?.7:.92));SQ(p,0,D,-1,top,0,0,D/4,top/4)}}
  lay(TX.con);col(mulc(c,.8));FQ(0,w,D,-1,top,0,0,w/4,top/4);
  // Gesimse
  lay(TX.con);col(tr);if(h.f!==5){BX(0,w,-.14,.02,H0-.12,H0+.14);BX(-.02,w+.02,h.roof==='f'?-.12:-.42,.05,top-.18,top+.12);if(h.f<2)BX(0,w,-.24,.02,top-.5,top-.18)}
  if(h.f===0&&w>12&&r()<.6||h.f===1&&r()<.7){ // Erker
    const p=w/2,b=1.5,y0=H0+.1,y1=H0+(h.n-1)*Hf;if(h.n>2){lay(TX.con);col(tr);BX(p-b-.1,p+b+.1,-1,0,y0,y0+.35);BX(p-b-.12,p+b+.12,-1.05,0,y1,y1+.2);lay(F);col(pale(c,.2));for(let y=y0+.35,k=0;y<y1-1;y+=Hf,k++){const e=Math.min(y1,y+Hf);FQ(p-b,p+b,-.9,y,e,0,.0,.25,.5);SQ(p-b,-.9,0,y,e,.3,0,.47,.5);SQ(p+b,-.9,0,y,e,.3,0,.47,.5)}lay(TX.roof);col(roofC(.1));quad(HP(p-b,-.95,y1+.2),HP(p+b,-.95,y1+.2),HP(p+.6,0,y1+1.5),HP(p-.6,0,y1+1.5),0,0,1,.5);for(const s of[-1,1])quad(HP(p+s*b,-.95,y1+.2),HP(p+s*b,0,y1+.2),HP(p+s*.6,0,y1+1.5),HP(p+s*.6,0,y1+1.5),0,0,.4,.5)}}
  else if(h.f===4||h.f===6||h.f===0&&r()<.5){const m=Math.max(1,Math.round(w/6)),gl=h.f!==0;for(let k=h.f===0?1:0;k<h.n;k++)for(let i=0;i<m;i++){if(r()<.35)continue;const p=(i+.5)*w/m,y=H0+k*Hf+.15,b=gl?1.6:1.1,d=gl?1.2:.8;lay(TX.con);col(tr);BX(p-b,p+b,-d,0,y-.12,y);if(gl){lay(TX.lack);col(h.f===4?[150,176,170]:[120,132,138]);FQ(p-b,p+b,-d,y,y+.95);SQ(p-b,-d,0,y,y+.95);SQ(p+b,-d,0,y,y+.95)}else{lay(TX.w);col(30,32,34);BX(p-b,p+b,-d,-d+.04,y+.9,y+.95);for(let u=-b;u<=b+.01;u+=.22)BX(p+u-.012,p+u+.012,-d,-d+.025,y,y+.9)}if(r()<.4){lay(TX.w);for(let u=-b+.2;u<b-.1;u+=.28){col([[220,60,80],[240,200,60],[90,150,70]][r()*3|0]);BX(p+u,p+u+.24,-d-.12,-d+.05,y+.72,y+1.02)}}}}
  AOB=null;
  // Dach
  const T=(a,b,cc,d,u,v)=>quad(a,b,cc,d,0,0,u,v),rc=roofC(r());
  if(h.roof==='f'){lay(TX.con);col(snow()?[245,247,252]:[132,130,126]);T(HP(0,0,top+.02),HP(w,0,top+.02),HP(w,D,top+.02),HP(0,D,top+.02),w/4,D/4);col(tr);BX(0,w,0,.25,top,top+.55);BX(0,.25,0,D,top,top+.55);BX(w-.25,w,0,D,top,top+.55);lay(TX.metal);col(200,204,206);const p=w*(.25+r()*.4);BX(p,p+3,3.5,6.5,top,top+2);if(r()<.5){lay(TX.w);col(60,62,66);tube(HP(p+1,5,top+2),HP(p+1,5,top+6),.05,.03,5)}}
  else if(h.roof==='m'){const m=2.5,x=1.1;lay(TX.roof);col(rc);T(HP(0,x,top+m),HP(w,x,top+m),HP(w,-.35,top+.1),HP(0,-.35,top+.1),w/3,1);T(HP(0,D/2,top+m+1.3),HP(w,D/2,top+m+1.3),HP(w,x,top+m),HP(0,x,top+m),w/3,1.5);T(HP(0,D/2,top+m+1.3),HP(w,D/2,top+m+1.3),HP(w,D,top),HP(0,D,top),w/3,2);lay(TX.brick);col(200,170,150);for(const p of[0,w]){quad(HP(p,-.3,top),HP(p,x,top+m),HP(p,D/2,top+m+1.3),HP(p,D,top),0,0,3,1)}
    const n=Math.max(1,Math.round(w/4));for(let i=0;i<n;i++){const p=(i+.5)*w/n;lay(F);col(pale(c,.3));FQ(p-.8,p+.8,-.05,top+.2,top+2.1,.02,.02,.23,.44);lay(TX.con);col(tr);SQ(p-.8,-.05,1.1,top+.2,top+2.1);SQ(p+.8,-.05,1.1,top+.2,top+2.1);lay(TX.roof);col(rc);for(const s of[-1,1])quad(HP(p,-.3,top+2.75),HP(p,1.6,top+2.75),HP(p+s*1,1.6,top+2.05),HP(p+s*1,-.3,top+2.05),0,0,.6,.4);lay(TX.con);col(tr);quad(HP(p-.8,-.05,top+2.1),HP(p+.8,-.05,top+2.1),HP(p,-.05,top+2.7),HP(p,-.05,top+2.7))}}
  else{const rh=D*(h.f===3?.52:.4),m=D/2;lay(TX.roof);col(rc);T(HP(-.1,m,top+rh),HP(w+.1,m,top+rh),HP(w+.1,-.45,top-.05),HP(-.1,-.45,top-.05),w/3,2.4);T(HP(-.1,m,top+rh),HP(w+.1,m,top+rh),HP(w+.1,D+.4,top-.05),HP(-.1,D+.4,top-.05),w/3,2.4);lay(h.f===3?F:TX.con);col(mulc(c,.97));for(const p of[0,w])quad(HP(p,m,top+rh-.05),HP(p,m,top+rh-.05),HP(p,D,top),HP(p,0,top),0,0,1,1);
    const n=Math.round(w/5);for(let i=0;i<n;i++){if(r()<.25)continue;const p=(i+.5)*w/n,q=1.3,y=top+(q+.45)*rh/(m+.45)-.1,g=1.5;lay(F);col(pale(c,.3));FQ(p-.7,p+.7,q,y,y+g,.27,.04,.47,.44);lay(TX.con);col(tr);for(const s of[-1,1])quad(HP(p+s*.7,q,y+g),HP(p+s*.7,q+g*m/rh,y+g),HP(p+s*.7,q,y),HP(p+s*.7,q,y));lay(TX.roof);col(rc);for(const s of[-1,1])quad(HP(p,q-.25,y+g+.55),HP(p,q+(g+.55)*m/rh,y+g+.55),HP(p+s*.95,q+g*m/rh,y+g-.1),HP(p+s*.95,q-.25,y+g-.1),0,0,.7,.4);lay(TX.con);col(tr);quad(HP(p-.7,q,y+g),HP(p+.7,q,y+g),HP(p,q,y+g+.5),HP(p,q,y+g+.5))}}
  if(h.roof!=='f'){lay(TX.brick);col(188,120,96);const y=top+(h.roof==='m'?3.3:D*.33);for(const p of[w*.2,w*.75])if(r()<.8){BX(p,p+.7,D/2-.3,D/2+.3,y-1,y+2,1.4);lay(TX.w);col(60,50,46);BX(p+.1,p+.6,D/2-.2,D/2+.2,y+2,y+2.25);lay(TX.brick);col(188,120,96)}}}
function villa(h){hf=h;const r=rng(h.seed),w=h.w,D=h.dep,top=2.9+h.n*2.8-.2,c=h.c0,rh=3.4+r();AOB=h.o[1];lay(TX.eg);col(pale(c,.35));const fl=(y0,y1,i)=>{const F=TX.fac+6;if(i===0){lay(TX.eg);FQ(0,w,0,y0,y1,0,0,1,.5)}else{lay(F);FQ(0,w,0,y0,y1,.0,.5,.75,1)}lay(TX.fac+4);SQ(0,0,D,y0,y1,0,0,1,.5);SQ(w,0,D,y0,y1,0,0,1,.5);FQ(0,w,D,y0,y1,0,0,1,.5)};
  for(let i=0;i<=h.n-(0);i++)if(i<h.n+0)fl(i?2.9+(i-1)*2.8:0,2.9+i*2.8,i);const t=2.9+(h.n-1)*2.8;lay(TX.con);col(150,146,140);BX(-.03,w+.03,-.03,D+.03,-1,.25);AOB=null;
  const rc=roofC(r());lay(TX.roof);col(rc);const Q4=(a,b,cc,d,u,v)=>quad(a,b,cc,d,0,0,u,v);
  if(r()<.5){const m=w/2;for(const s of[-1,1])Q4(HP(m,-.6,t+rh),HP(m,D+.6,t+rh),HP(m+s*(m+.6),D+.6,t-.35),HP(m+s*(m+.6),-.6,t-.35),D/3,2);lay(TX.fac+6);col(pale(c,.35));quad(HP(m,0,t+rh-.1),HP(m,0,t+rh-.1),HP(w,0,t),HP(0,0,t),.3,.1,.55,.44);lay(TX.con);quad(HP(m,D,t+rh-.1),HP(m,D,t+rh-.1),HP(w,D,t),HP(0,D,t))}
  else{const m=D/2,e=Math.min(w*.3,3);for(const[a,b]of[[-.6,0],[D+.6,0]])Q4(HP(e,m,t+rh),HP(w-e,m,t+rh),HP(w+.6,a,t-.35),HP(-.6,a,t-.35),w/3,2);for(const[p,q]of[[-.6,e],[w+.6,w-e]])quad(HP(q,m,t+rh),HP(q,m,t+rh),HP(p,D+.6,t-.35),HP(p,-.6,t-.35),0,0,D/3,2)}
  lay(TX.brick);col(190,120,96);BX(w*.7,w*.7+.6,D*.5,D*.5+.6,t+rh*.4,t+rh+.7,1.4);
  // Vorgarten: Weg und Hecke
  MAT.pav();const g=3.6;quad(HP(w*.42,0,.03),HP(w*.58,0,.03),HP(w*.58,-g-.7,.05),HP(w*.42,-g-.7,.05),0,0,.4,1.2);lay(TX.grs,0,.9);col(snow()?[245,247,250]:[62,98,48]);BX(-3.6,w*.4,-g-.35,-g+.35,-.1,1.15,1.6);BX(w*.6,w+3.4,-g-.35,-g+.35,-.1,1.15,1.6);lay(TX.w);col(236,234,226);for(const p of[w*.41,w*.59])BX(p-.07,p+.07,-g-.1,-g+.04,0,1.25);for(let p=w*.43;p<w*.57;p+=.16)BX(p,p+.08,-g-.03,-g,.12,1.05)}

/* ───── Bäume: Stamm fest, Krone aus Laubkarten ───── */
function trunk(t){const[x,y,z]=t.p,h=t.h;lay(TX.w,0,.9);col(92,74,58);tube([x,y-.2,z],[x,y+h*.5,z],h*.022+.03,h*.013,6);if(!t.k)for(let i=0;i<4;i++){const a=i*1.7+t.seed;tube([x,y+h*(.32+i*.04),z],[x+Math.cos(a)*h*.17,y+h*.62,z+Math.sin(a)*h*.17],h*.01+.015,.02,4)}}
function crown(t){const r=rng(t.seed),[x,y,z]=t.p,h=t.h,k=t.k,g=r(),c=snow()?[226,232,236]:k?[58+g*16,92+g*22,58]:[[104,140,56],[84,126,52],[128,150,62],[96,134,70]][t.seed%4],hi=opt.gr===2,n=hi?(k?46:62):k?22:26,C=[x,y+h*(k?.5:.66),z];if(OUT&&nv>MAXV-600)OUT();
  for(let i=0;i<n;i++){const b=k?0:Math.acos(1-2*(i+.5)/n),a=i*2.4+g*6;let d,q,sz;if(k){const v=i/n;q=[Math.cos(a)*h*.2*(1-v)*1.05,-h*.36+v*h*.86,Math.sin(a)*h*.2*(1-v)*1.05];d=nor([Math.cos(a),.35,Math.sin(a)]);sz=h*(.15-.09*v)*(hi?.8:1)}else{d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];const e=.62+r()*.3;q=[d[0]*h*.3*e,d[1]*h*.29*e,d[2]*h*.3*e];sz=h*(.15+r()*.05)*(hi?.74:1)}
    const f=nor([d[0]+(r()-.5)*1.1,d[1]+(r()-.5)*1.1,d[2]+(r()-.5)*1.1]);let u=nor(crs(f,[.1,1,.2]));const v=crs(f,u),o=.55+.45*clamp((q[1]/h+.3)/.55,0,1),j=.82+r()*.36;lay(TX.leaf,0,o);col(c[0]*j*(1.05+.0),c[1]*j,c[2]*j);const U=i%2*.5,V=(i>>1)%2*.5,m=nor([d[0],d[1]+.25,d[2]]);
    for(const[s,w,uu,vv]of[[-1,-1,U,V],[1,-1,U+.5,V],[1,1,U+.5,V+.5],[-1,1,U,V+.5]])vtx([C[0]+q[0]+(u[0]*s+v[0]*w)*sz,C[1]+q[1]+(u[1]*s+v[1]*w)*sz,C[2]+q[2]+(u[2]*s+v[2]*w)*sz],m[0],m[1],m[2],uu,vv,0)}}

/* ───── Möbel der Straße ───── */
function lampPost(l){lay(TX.metal);col(l.t?[44,52,50]:[104,110,112]);const a=l.p,e=l.e;tube(a,[a[0],a[1]+l.h+(l.t?-.3:0),a[2]],.085,.05,7);if(l.t){lay(TX.w,0,1,night()?1:.35);col(255,240,206);ball([a[0],a[1]+l.h-.05,a[2]],.24,8);lay(TX.w);col(40,46,46);ball([a[0],a[1]+l.h+.14,a[2]],.27,8,.35)}
  else{tube([a[0],a[1]+l.h,a[2]],e,.05,.035,5);const d=nor([e[0]-a[0],0,e[2]-a[2]]);tube([e[0]-d[0]*.3,e[1]+.02,e[2]-d[2]*.3],[e[0]+d[0]*.45,e[1]+.04,e[2]+d[2]*.45],.1,.07,6);lay(TX.w,0,1,night()?1:.2);col(255,236,200);tube([e[0]-d[0]*.2,e[1]-.07,e[2]-d[2]*.2],[e[0]+d[0]*.4,e[1]-.05,e[2]+d[2]*.4],.05,.04,5)}}
function bench(s,x,h=0){lay(TX.wood);col(200,150,100);for(let i=0;i<3;i++)box(s,1.7,x-.22+i*.16,x-.1+i*.16,h+.44,h+.48);lay(TX.w);col(50,54,56);for(const d of[-.7,.7])box(s+d,.06,x-.2,x+.22,h,h+.44)}
function railing(a,b,x,h=1.05,y=.13){lay(TX.w);col(52,66,64);const f=typeof x==='function'?x:()=>x;for(const v of[h,.5,.12])sweep(s=>[[f(s)-.025,y+v],[f(s)+.025,y+v],[f(s)+.025,y+v-.05]],a,b,5);for(let s=Math.ceil(a/2)*2;s<b;s+=2)box(s,.06,f(s)-.03,f(s)+.03,y-.1,y+h);for(let s=Math.ceil(a/.25)*.25;s<b;s+=.25){const q=f(s);quad(P(s-.012,q,y+h),P(s+.012,q,y+h),P(s+.012,q,y+.1),P(s-.012,q,y+.1))}}
function litfass(s,x){lay(TX.con);col(200,196,186);const F=fr(s),c=pt(F,x,0);tube(c,[c[0],c[1]+.4,c[2]],.72,.72,12);lay(TX.pos);col(255,255,255);for(let i=0;i<12;i++){const a=i/12*6.283,b=(i+1)/12*6.283,q=(t,y)=>[c[0]+Math.cos(t)*.66,c[1]+y,c[2]+Math.sin(t)*.66];quad(q(a,2.9),q(b,2.9),q(b,.4),q(a,.4),(12-i)/6,0,(11-i)/6,1)}lay(TX.w);col(48,86,70);tube([c[0],c[1]+2.9,c[2]],[c[0],c[1]+3.15,c[2]],.8,.8,12);tube([c[0],c[1]+3.15,c[2]],[c[0],c[1]+3.75,c[2]],.8,.06,12)}
function cafe(s,sd,u,r){const X=ux(sd,u);for(let i=0;i<3;i++){const q=s+i*2.6;lay(TX.w);col(120,86,58);tube(P(q,X,.02),P(q,X,.76),.04,.04,5);tube(P(q,X,.74),P(q,X,.79),.42,.42,9);col(48,64,58);for(const d of[-.75,.75]){box(q+d,.42,X-.2,X+.2,.44,.49);box(q+d*1.26,.04,X-.2,X+.2,.49,.95);for(const k of[-.17,.17])box(q+d,.04,X+k-.02,X+k+.02,0,.44)}lay(TX.w);col(230,228,220);tube(P(q,X,.8),P(q,X,2.6),.03,.03,5);const C=[[196,60,48],[240,232,212],[52,104,92]][i%3];for(let k=0;k<8;k++){col(k%2?C:[244,240,228]);const a=k/8*6.283,b=(k+1)/8*6.283,F=fr(q),v=(t,R,y)=>{const p=pt(F,X+Math.cos(t)*R,y);return[p[0]+F.n*Math.sin(t)*R,p[1],p[2]-F.c*Math.sin(t)*R]};quad(v(0,0,2.75),v(0,0,2.75),v(b,1.35,2.25),v(a,1.35,2.25))}}}
function stall(s,sd,u,i){const X=ux(sd,u),C=[[196,52,44],[40,110,84],[232,172,44],[44,88,140]][i%4];lay(TX.wood);col(236,216,180);box(s,3,X-.7,X+.7,.0,.9);lay(TX.w);for(let k=0;k<11;k++)for(const x of[-.4,0,.4]){col([[216,60,44],[240,166,44],[126,172,60],[240,212,76],[150,60,110]][(k/2+i+(x>0?1:0)|0)%5]);ball(P(s-1.3+k*.26,X+x,1),.13,6)}for(let k=0;k<8;k++){col(k%2?[246,240,226]:C);const a=s-1.8+k*.45;quad(P(a,X-.0,2.85),P(a+.45,X,2.85),P(a+.45,X-1.3,2.3),P(a,X-1.3,2.3));quad(P(a,X,2.85),P(a+.45,X,2.85),P(a+.45,X+1.3,2.3),P(a,X+1.3,2.3))}col(110,84,58);for(const d of[-1.5,1.5])for(const x of[-.8,.8])pole(s+d,X+x,0,2.55,.035,.035,4)}
function catenary(a,b,z){for(let s=Math.ceil(a/30)*30;s<b;s+=30){const Z=ZN[z];if(z==='ende'&&s>W.ls-6)continue;if(W.xs.some(x=>s>x.s0+3&&s<x.s1-3||x.br&&!x.t&&Math.abs(s-x.sc)<23))continue;const span=z==='alt'||z==='fuzo',Y=6.3;lay(TX.metal);
    if(span){lay(TX.w);col(30,30,32);const B=Q('BL',s);const p=[[ux(-1,B),7.4],[-GA,5.95],[0,5.95],[ux(1,B),7.4]];for(let i=0;i<3;i++)tube(P(s,...p[i]),P(s,...p[i+1]),.016,.016,4)}
    else{col(72,92,86);const st=W.st.some(q=>s>q.es-2&&s<q.ee+2);if(Z.RI&&!st||z==='hof'){const x=CX;pole(s,x,0,7.1,.11,.08,8);for(const d of[-1,1]){tube(P(s,x,Y+.35),P(s,x+d*1.75,Y),.035,.03,5);tube(P(s,x,Y+.95),P(s,x+d*1.6,Y+.05),.012,.012,4)}lay(TX.w);col(196,60,48);box(s,.24,x-.12,x+.12,2.6,2.8)}
     else{const u=z==='brue'?6.35:st&&Z.RI?5.75:Math.max(Q('KB',s,1),Q('KB',s,-1))+.5;for(const sd of[1,-1])pole(s,ux(sd,u),0,7.3,.1,.08,8);lay(TX.w);col(30,30,32);const p=[[ux(-1,u),7.1],[-GA,5.95],[0,5.95],[ux(1,u),7.1]];for(let i=0;i<3;i++)tube(P(s,...p[i]),P(s,...p[i+1]),.016,.016,4)}}
    lay(TX.w);col(24,24,26);for(const x of[0,-GA])tube(P(s,x,5.95),P(s,x,5.55),.02,.02,4)}}
/* Haltestelle: Bahnsteige beiderseits, Wartehäuschen, Mast mit H-Schild */
function stop(q){const z=ZN[q.z],h=.24,[nl,uv]=nameUV(q.n);
  for(const sd of[1,-1]){const X=u=>ux(sd,u),a=q.es,b=q.ee,o=z.auto&&!z.ge?5.75:z.SW>5?Math.min(z.SW-2.4,5.6):5.6;const hh=s=>h*S01(a-3,a+.6,s)*(1-S01(b-.6,b+3,s))+.02;
    MAT.pav();if(!snow())col(214,210,202);sweep(s=>[[X(3.12),hh(s)],[X(o),hh(s)],[X(o+.01),-.05]],a-3,b+3,1.3,2.5);MAT.kerb();col(240,240,236);sweep(s=>[[X(2.86),-.05],[X(2.86),hh(s)],[X(3.12),hh(s)]],a-3,b+3,1.3);lay(TX.pav);col(255,255,250);sweep(s=>[[X(3.35),hh(s)+.014],[X(3.65),hh(s)+.014]],a,b,3,.6);
    if(z.auto&&!z.ge)railing(a,b,X(o-.12),1,h);
    const U=o-.75;for(const m of sd>0?[q.stop-19]:[q.es+19]){ // Wartehäuschen
      lay(TX.metal);col(70,78,82);for(const d of[-2.1,0,2.1])pole(m+d,X(U+.5),h,2.6,.045,.045,6);for(const d of[-2.1,2.1])pole(m+d,X(U-.75),h,2.6,.04,.04,6);lay(TX.lack);col(58,66,70);box(m,4.9,Math.min(X(U-1),X(U+.62)),Math.max(X(U-1),X(U+.62)),2.6,2.74);lay(TX.w,0,1,night()?1:0);col(255,244,220);if(night())box(m,3.6,X(U-.2)-.06,X(U-.2)+.06,2.55,2.6);
      lay(TX.lack,0,.9);col(120,146,150);for(const d of[-1.05,1.05]){quad(P(m+d-1,X(U+.5),.55+h),P(m+d+1,X(U+.5),.55+h),P(m+d+1,X(U+.5),.38+h),P(m+d-1,X(U+.5),.38+h));lay(TX.lack);col(120,146,150);for(const e of[-1,1])quad(P(m+d+e,X(U+.5),2.5),P(m+d+e*.96,X(U+.5),2.5),P(m+d+e*.96,X(U+.5),.5),P(m+d+e,X(U+.5),.5))}
      bench(m-.8,X(U+.1),h);{const x0=Math.min(X(U-.75),X(U+.4)),x1=x0+1.15;for(const d of[-2.1,2.1])for(const e of[-1,1]){const S=m+d+e*.03,l=e<0?x0:x1,r=e<0?x1:x0,k=(q.i+(d>0?1:0)+(e>0?3:0)+(sd>0?2:0))%6,u=k%3/3+.004,v=(k/3|0)*.5+.004;lay(TX.pos,0,1);col(255,255,255);quad(P(S,l,2.35),P(S,r,2.35),P(S,r,.6),P(S,l,.6),u,v,u+.324,v+.492)}}
      lay(nl,0,1,night()?.8:0);col(255,255,255);board(m,X(U-1.02),2.52,2.2,.42,uv,sd)}
    {const s=sd>0?q.stop+.4:q.es+.4,x=X(U+.35);lay(TX.metal);col(90,98,102);pole(s,x,h,3.6,.05,.05,7);for(const k of[-1,1]){lay(TX.atl,0,1,night()?.6:0);col(255,255,255);const F=fr(s+k*.06);const[u0,v0,u1,v1]=cell('H'),n=14;for(let i=0;i<n;i++){const A=i/n*6.283,B=(i+1)/n*6.283,g=t=>[pt(F,x+Math.cos(t)*.36*-k,3.3+Math.sin(t)*.36),mix(u0,u1,.5+.47*Math.cos(t)),mix(v1,v0,.5+.47*Math.sin(t))],p=g(A),w=g(B),m=pt(F,x,3.3);const N=[F.n*k,0,-F.c*k];vtx(m,...N,(u0+u1)/2,(v0+v1)/2,0);vtx(m,...N,(u0+u1)/2,(v0+v1)/2,0);vtx(w[0],...N,w[1],w[2],0);vtx(p[0],...N,p[1],p[2],0)}lay(nl,0,1,night()?.6:0);plate(s+k*.05,x-.0,2.55,1.5,.34,uv,k)}}
    for(const s of[q.es+8,q.stop-6]){lay(TX.metal);col(214,120,40);const x=X(U+.35);pole(s,x,h+.4,h+.88,.15,.17,8);pole(s,x,h,h+.4,.04,.04,5)}
    lay(TX.lack);col(190,40,40);{const s=sd>0?q.stop-9:q.es+9,x=X(U+.35);box(s,.7,x-.3,x+.3,h,h+1.75);lay(TX.w,0,1,.6);col(150,200,220);board(s,x-sd*.31,1.35,.36,.3,[0,0,.1,.1],sd)}}
  htafel(q)}
function htafel(q){ // H-Tafel für den Fahrer
  lay(TX.atl,0,1,.3);col(255,255,255);plate(q.stop+1.4,ux(1,3.1),1.75,.42,.42,cell('stopp'));lay(TX.w);col(20,22,26);plate(q.stop+1.38,ux(1,3.1),1.75,.42,.42,[0,0,1,1]);col(255,255,255);for(const[x0,x1,y0,y1]of[[-.13,-.06,1.82,2.1],[.06,.13,1.82,2.1],[-.07,.07,1.93,1.99]]){const F=fr(q.stop+1.36),x=ux(1,3.1);quad(pt(F,x+x0,y1),pt(F,x+x1,y1),pt(F,x+x1,y0),pt(F,x+x0,y0))}lay(TX.metal);col(90,98,102);pole(q.stop+1.44,ux(1,3.1),0,1.8,.03,.03,5)}
/* Kreuzung: Fahrbahnen, Furten, Einmündungen */
function crossing(x){const J=[];const f0=x.s0,f1=x.s1;
  J.push(()=>{for(const[a,b,s]of[[f0+1.6,f0+4.4,f0],[f1-4.4,f1-1.6,f1]]){const z=s===f0?x.zA.z:x.zB.z;const w=Math.min(Q('KB',s,1),Q('KB',s,-1));furt(a,b,w);const Z=ZN[z];if(Z.auto){white();const k=s===f0?1:-1,S=s-k*.6;mark(S-.2,S+.2,ux(k,Z.ge?.35:Z.RI+.2),ux(k,Q('RD',S)-.15))}}});
  if(!x.t)J.push(()=>{MAT.asp();const e=x.zB.z==='brue'||x.zA.z==='brue'?6.6:14;sweep(s=>{const o=[];for(let i=-4;i<=4;i++)o.push([CX+i*e/4,-.09]);return o},f0-1,f1+1,4,8)}); // Unterlage der Kreuzung
  if(x.t){const o=-x.t;J.push(()=>onAx(axis(x.p[0],x.p[1]-.09,x.p[2],x.ha,'alt'),()=>{MAT.asp();const R=15;for(let i=-3;i<3;i++)for(let j=-3;j<3;j++)quad(P(i*5,j*5,0),P(i*5+5,j*5,0),P(i*5+5,j*5+5,0),P(i*5,j*5+5,0),0,0,1.2,1.2)}));
    const zA=x.zA.z==='hof'?'vor':x.zA.z;if(x.zA.z!=='hof')J.push(()=>onAx(tief(x.a1,.006),()=>half(0,x.rv-4,o,zA,2)));J.push(()=>onAx(tief(x.a2,.007),()=>half(-x.rw+4,0,o,x.zB.z,2)));
    if(x.zA.z==='hof')J.push(()=>onAx(x.a2,()=>{ground(-x.rw+5.3,10,1,3.7,30,-.08,'con');ground(-x.rw-14,-x.rw+5.4,1,3.7,30,-.11,'con')}));
    else J.push(()=>{ground(f0,f1,-o,s=>Q('SW',s)-.05,Q('SW',x.sc)+9,.12,'pav',4)})}
  for(const m of x.arms)J.push(()=>onAx(m.ax,()=>arm(x,m)));
  J.push(()=>{for(const m of x.arms)onAx(m.ax,()=>armKit(x,m))});if(x.br)J.push(()=>abzweig(x));return J}
function arm(x,m){const a=m.d0-.2,b=m.len+(x.u?0:.5);for(const q of[1,-1]){const e=m.side[q],a2=x.t?(m.k==='vor'&&q===x.t?ZN[x.zB.z].SW:m.k==='rück'&&q===-x.t?(x.zA.z==='hof'?8:ZN[x.zA.z].SW):6.6):a;const l=(W.xs.indexOf(x)*4+x.arms.indexOf(m)*2+(q>0?1:0))%8;HO=l*.003;onAx(tief(AX,.012),()=>half(Math.min(a2,a),b,q,'alt',8));HO=0;
    MAT.asp();sweep(s=>[[ux(q,0),.004],[ux(q,1.8),.004],[ux(q,3.6),.004]],Math.min(a2,a),b,8,4);
    if(m.z==='vor'||e.no===2)ground(a2,b,q,6.55,46,-.034-l*.005,x.zA.v==='hafen'&&q!==-m.sd||x.zB.v==='hafen'&&q===-m.sd?'con':'grs');if(e.no===1){ // Ufer
      MAT.pav();sweep(s=>[[ux(q,6.5),.13],[ux(q,8),.13]],6.6,b,8,3);lay(TX.con);col(190,184,172);sweep(s=>[[ux(q,8),.5],[ux(q,8),.13],[ux(q,8),-6.5]],6.6,b,8,5);railing(8.4,b,ux(q,7.8))}}
  white();for(let s=a+7;s<b-4;s+=6)mark(s,s+3,-.06,.06);mark(m.d0+3.2,m.d0+3.6,ux(-1,3.4),ux(-1,.2));furt(m.d0-.2,m.d0+2.6,3.6)}
/* Ampeln der Seitenstraße und Verkehrszeichen */
function mast(s,x,h=3.3){lay(TX.metal);col(120,126,128);pole(s,x,0,h,.06,.05,7)}
function armKit(x,m){mast(m.d0+3.4,ux(-1,m.mu));lay(TX.w);col(22,24,26);box(m.d0+3.4,.2,ux(-1,m.mu)-.14,ux(-1,m.mu)+.14,2.35,3.3)
 if(m.br)for(let s=Math.max(26,m.d0+12);s<m.len;s+=30){lay(TX.metal);col(72,92,86);for(const q of[1,-1])pole(s,ux(q,4.3),0,7.3,.1,.08,8);lay(TX.w);col(30,30,32);const p=[[-4.3,7.1],[-GA/2,5.95],[GA/2,5.95],[4.3,7.1]];for(let i=0;i<3;i++)tube(P(s,...p[i]),P(s,...p[i+1]),.016,.016,4);for(const x of[-GA/2,GA/2])tube(P(s,x,5.95),P(s,x,5.55),.02,.02,4)}}
/* Gleise der anderen Linien, Stellkasten an der Spitze und Weichensignal */
const weiU=(s,sd)=>Q('RI',s)>2.9?3.02:Q('KB',s,sd)+.5;
function abzweig(x){for(const b of x.br)for(const g of[b.own,b.opp]){onAx({f:s=>gfr(g,s)},()=>{const e=g.n-1;rails(0,Math.min(40,e),zero,1,'asp');rails(40,e,zero,8,'asp');wire(0,Math.min(40,e),zero);wire(40,e,zero);lay(TX.metal);col(86,90,94);box(1.2,1,-.34,.34,.0,.035);for(const q of[-.72,.72]){col(196,202,208);box(3,5,q-.02,q+.03,.02,.034)}})}
 const post=(s,sd)=>{const u=weiU(s,sd);lay(TX.metal);col(110,116,118);pole(s,ux(sd,u),0,2.5,.05,.045,7);lay(TX.w);col(18,20,22);box(s,.2,ux(sd,u)-.34,ux(sd,u)+.34,2.45,3.13)};
 for(const w of W.wei)if(w.x===x)post(w.sig,1);if(W.rev)for(const w of W.rev.wei){const s=W.rev.m(w.sig);if(Math.abs(s-x.sc)<60)post(s,-1)}}
function bahnhof(z){const s0=z.s0+16,s1=z.s1-14,m=(s0+s1)/2,u=30,X=v=>ux(1,v),st=[244,226,190];AOB=P(m,0,0)[1];
  const W1=(a,b,v,y0,y1,l,uv)=>{lay(l);const n=Math.max(1,Math.round((b-a)/9));for(let i=0;i<n;i++){const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);quad(P(q,X(v),y1),P(p,X(v),y1),P(p,X(v),y0),P(q,X(v),y0),...(uv||[i*.5,0,i*.5+1,1]))}};
  col(st);W1(s0,m-19,u,4.4,11,TX.fac+1);W1(m+19,s1,u,4.4,11,TX.fac+1);col(255,255,255);for(const[a,b]of[[s0,m-19],[m+19,s1]]){const n=Math.round((b-a)/8);for(let i=0;i<n;i++){const k=[1,0,3,11][i%4];lay(TX.shop+(k>>1));const p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);quad(P(q,X(u),4.4),P(p,X(u),4.4),P(p,X(u),0),P(q,X(u),0),0,k%2*.5,1,k%2*.5+.5)}}
  lay(TX.con);col(pale(st,.3));for(const[a,b]of[[s0,m-19],[m+19,s1]]){box((a+b)/2,b-a,X(u-.5),X(u+16),11,11.7);box((a+b)/2,b-a,X(u-.25),X(u+.1),4.3,4.7);lay(TX.roof);col(roofC(.6));quad(P(a,X(u+6),14),P(b,X(u+6),14),P(b,X(u-.6),11.6),P(a,X(u-.6),11.6),0,0,8,2);lay(TX.con);col(pale(st,.3))}
  // Empfangshalle mit großem Rundbogenfenster
  const R=12.5,y0=5,N=16;lay(TX.con);col(st);const arc=t=>[m-Math.cos(t)*R,y0+Math.sin(t)*R*.86];for(let i=0;i<N;i++){const a=arc(i/N*Math.PI),b=arc((i+1)/N*Math.PI),T=21;quad(P(a[0],X(u-3),T),P(b[0],X(u-3),T),P(b[0],X(u-3),b[1]),P(a[0],X(u-3),a[1]),a[0]/4,0,b[0]/4,3);lay(TX.con);col(mulc(st,.8));quad(P(a[0],X(u-3),a[1]),P(b[0],X(u-3),b[1]),P(b[0],X(u-1.8),b[1]),P(a[0],X(u-1.8),a[1]));lay(TX.fac+5);col(230,236,236);quad(P(a[0],X(u-1.8),a[1]),P(b[0],X(u-1.8),b[1]),P(b[0],X(u-1.8),y0),P(a[0],X(u-1.8),y0),a[0]/9,0,b[0]/9,.5);lay(TX.con);col(st)}
  for(const s of[-1,1]){const c=m+s*15.7;box(c,6.4,X(u-3),X(u+14),0,23.5);lay(TX.con);col(pale(st,.4));box(c,7,X(u-3.3),X(u+14),20.6,21.4);box(c,7,X(u-3.3),X(u+14),4.7,5.2);lay(TX.con);col(st)}
  lay(TX.con);col(pale(st,.4));box(m,38,X(u-3.4),X(u+14),21,22);lay(TX.metal);col(120,150,140);quad(P(m-13,X(u-3),22),P(m+13,X(u-3),22),P(m+9,X(u+5),27),P(m-9,X(u+5),27),0,0,6,2);for(const s of[-1,1])quad(P(m+s*13,X(u-3),22),P(m+s*13,X(u+14),22),P(m+s*9,X(u+9),27),P(m+s*9,X(u+5),27),0,0,3,2);
  lay(TX.shop+1);col(255,240,214);for(let i=0;i<4;i++){const p=m-11+i*5.6;quad(P(p+5,X(u-1.9),4.6),P(p,X(u-1.9),4.6),P(p,X(u-1.9),0),P(p+5,X(u-1.9),0),.06,.6,.94,1)}lay(TX.lack);col(70,80,84);box(m,24,X(u-6.5),X(u-2),4.7,5);for(let i=0;i<5;i++)pole(m-10+i*5,X(u-6),0,4.7,.09,.09,8);
  {const[l,uv]=nameUV('#HAUPTBAHNHOF');lay(l,0,1,night()?.8:0);col(255,255,255);board(m,X(u-3.45),18,18,2.7,uv,1)}
  lay(TX.w,0,1,night()?1:.4);col(250,246,232);{const C=P(m+15.7,X(u-3.1),17.2),A=fr(m+15.7),n=22;for(let i=0;i<n;i++){const q=t=>[C[0]+A.n*Math.cos(t)*2,C[1]+Math.sin(t)*2,C[2]-A.c*Math.cos(t)*2],a=i/n*6.283,b=(i+1)/n*6.283;quad(C,C,q(b),q(a))}lay(TX.w);col(24,24,26);const D=pt(A,X(u-3.16),17.2);for(const[t,l,w]of[[1.2,1.6,.09],[-.5,1.1,.13]]){const d=[A.n*Math.cos(t),Math.sin(t),-A.c*Math.cos(t)],e=[-A.n*Math.sin(t),Math.cos(t),A.c*Math.sin(t)];const p=(a,b)=>[0,1,2].map(k=>D[k]+d[k]*a+e[k]*b);quad(p(l,-w),p(l,w),p(0,w),p(0,-w))}}
  // Giebel der Seitenflügel, Rückwand und Bahnsteighalle dahinter
  for(const s of[s0,s1]){const k=s===s0?-1:1;for(let i=0;i<2;i++){lay(TX.fac+1);col(st);board(s,0,0,0,0,[0,0,0,0],1);quad(P(s,X(u+16*i/2),11),P(s,X(u+16*(i+1)/2),11),P(s,X(u+16*(i+1)/2),4.4),P(s,X(u+16*i/2),4.4),i*.5,0,i*.5+.5,1);lay(TX.eg);col(pale(st,.2));quad(P(s,X(u+8*i),4.4),P(s,X(u+8*i+8),4.4),P(s,X(u+8*i+8),-.3),P(s,X(u+8*i),-.3),.32*i,0,.32*i+.6,.5)}
   lay(TX.con);col(st);quad(P(s,X(u-.5),11.7),P(s,X(u+6),14),P(s,X(u+16),14),P(s,X(u+16),11.7));box(s+k*.12,.3,X(u-.4),X(u+16),4.3,4.7)}
  lay(TX.con);col(mulc(st,.85));quad(P(s0,X(u+16),14),P(s1,X(u+16),14),P(s1,X(u+16),-.4),P(s0,X(u+16),-.4),0,0,30,3);lay(TX.roof);col(roofC(.6));quad(P(s0,X(u+6),14),P(s1,X(u+6),14),P(s1,X(u+16),14),P(s0,X(u+16),14),0,0,30,3);
  for(let i=0;i<10;i++){const q=t=>[X(u+16+t*34),7+Math.sin(t*Math.PI)*9],a=q(i/10),b=q((i+1)/10);lay(i>2&&i<7?TX.lack:TX.metal);col(i>2&&i<7?[128,152,162]:[150,158,160]);quad(P(s0+6,b[0],b[1]),P(s1-6,b[0],b[1]),P(s1-6,a[0],a[1]),P(s0+6,a[0],a[1]),0,0,14,1);for(const s of[s0+6,s1-6]){lay(TX.lack);col(120,142,152);quad(P(s,a[0],a[1]),P(s,b[0],b[1]),P(s,b[0],0),P(s,a[0],0))}}
  AOB=null;for(let i=0;i<4;i++)litfass(z.s0+18+i*46,X(16))}
function theater(m,sd0,txt){const X=u=>ux(1,u),S=[232,222,198];const v=13;AOB=P(m,0,0)[1];lay(TX.con);col(S);box(m,34,X(v+4),X(v+22),0,15);box(m,22,X(v+3),X(v+22),0,17);for(let k=0;k<5;k++){col(pale(S,.3));box(m,22+(5-k)*.7,X(v-1.6+k*.4),X(v+4),k*.2,k*.2+.2)}for(let i=0;i<6;i++){lay(TX.con);col(pale(S,.3));const s=m-9.5+i*3.8;pole(s,X(v+.9),1,11,.55,.46,12);box(s,1.5,X(v+.9)-.75,X(v+.9)+.75,11,11.6);box(s,1.5,X(v+.9)-.75,X(v+.9)+.75,1,1.35)}
  box(m,22.6,X(v),X(v+4),11.6,13.6);{const[l,uv]=nameUV('#'+txt);lay(l,0,1,night()?.7:0);col(255,255,255);board(m,X(v)-.03,11.9,13,1.45,uv,1)}lay(TX.con);col(S);quad(P(m,X(v+.2),17.4),P(m,X(v+.2),17.4),P(m-11.3,X(v+.2),13.6),P(m+11.3,X(v+.2),13.6),0,0,4,1);lay(TX.metal);col(116,150,138);for(const s of[-1,1])quad(P(m,X(v-.3),17.7),P(m,X(v+22),17.7),P(m+s*11.8,X(v+22),13.7),P(m+s*11.8,X(v-.3),13.7),0,0,6,3);
  lay(TX.eg);col(255,236,206);for(let i=0;i<5;i++)board(m-7.6+i*3.8,X(v+2.95),1,2.6,7.5,[.33,.02,.57,.5],1);lay(TX.fac);col(S);for(const d of[-14,14])for(let k=0;k<3;k++)board(m+d,X(v+3.95),1+k*4.3,5.6,4,[0,0,.5,.5],1);AOB=null}
function rathaus(m,sd0,txt){const X=u=>ux(-1,u),v=10,S=[214,150,116];AOB=P(m,0,0)[1];const wall=(s,w,u,y0,y1,l,uv,c)=>{lay(l);col(c);board(s,X(u),y0,w,y1-y0,uv,-1)};
  lay(TX.brick);col(S);const bx=(s,dl,a,b,y0,y1)=>box(s,dl,Math.min(X(a),X(b)),Math.max(X(a),X(b)),y0,y1,3);bx(m,30,v+.3,v+13,0,14);for(let i=0;i<6;i++){wall(m-12.5+i*5,4.6,v+.26,.0,4.6,TX.eg,[.32,0,.58,.5],[240,220,200]);for(let k=0;k<2;k++)wall(m-12.5+i*5,4.4,v+.26,5+k*4.3,9+k*4.3,TX.fac+1,[0,0,.5,.5],[236,196,160])}lay(TX.con);col(236,222,196);bx(m,30.6,v,v+1,4.6,5);bx(m,30.6,v,v+1,13.7,14.4);
  for(const e of[-1,1]){lay(TX.brick);col(S);for(let k=0;k<4;k++)bx(m+e*11,7-k*1.8,v+.3,v+2,14.4+k*1.5,15.9+k*1.5)}lay(TX.roof);col(roofC(.05));for(const u of[v,v+13.3])quad(P(m-15,X(v+6.6),21),P(m+15,X(v+6.6),21),P(m+15,X(u),14.2),P(m-15,X(u),14.2),0,0,8,3);lay(TX.brick);col(S);for(const e of[-15,15])quad(P(m+e,X(v+6.6),21),P(m+e,X(v+6.6),21),P(m+e,X(v+13),14.2),P(m+e,X(v),14.2),0,0,5,3);
  lay(TX.brick);col(mulc(S,.96));bx(m,6,v-.6,v+5.4,0,30);lay(TX.con);col(236,222,196);bx(m,6.6,v-.9,v+5.7,24,24.6);bx(m,6.6,v-.9,v+5.7,29.8,30.5);wall(m,3.4,v-.64,.1,4.8,TX.eg,[.34,0,.56,.5],[255,235,210]);{const[l,uv]=nameUV('#'+txt);lay(l);col(255,255,255);board(m,X(v-.66),5.2,5,1.1,uv,-1)}
  for(let k=0;k<3;k++)wall(m,2.6,v-.64,8+k*5,11.8+k*5,TX.fac+1,[.02,0,.23,.5],[240,206,170]);const F=fr(m),c=pt(F,X(v+2.4),30.5),A=(d,x,y)=>{const p=pt(F,X(v+2.4)+x,y);return[p[0]+F.n*d,p[1],p[2]-F.c*d]};lay(TX.metal);col(104,150,132);for(const[p,q]of[[[-3.2,-3.2],[3.2,-3.2]],[[3.2,-3.2],[3.2,3.2]],[[3.2,3.2],[-3.2,3.2]],[[-3.2,3.2],[-3.2,-3.2]]])quad(A(0,0,44),A(0,0,44),A(q[0],q[1],30.5),A(p[0],p[1],30.5),0,0,2,5);lay(TX.w);col(220,180,70);tube(A(0,0,43.5),A(0,0,46),.07,.03,5);ball(A(0,0,44.2),.3,8);
  lay(TX.w,0,1,night()?1:.35);col(250,246,232);const C=pt(F,X(v-.66),27);for(let i=0;i<20;i++){const q=t=>[C[0]+F.n*Math.cos(t)*1.5,C[1]+Math.sin(t)*1.5,C[2]-F.c*Math.cos(t)*1.5];quad(C,C,q((i+1)/20*6.283),q(i/20*6.283))}lay(TX.w);col(20,20,22);const D=pt(F,X(v-.7),27);for(const[t,l]of[[1.2,1.25],[-.5,.85]])tube(D,[D[0]+F.n*Math.cos(t)*l,D[1]+Math.sin(t)*l,D[2]-F.c*Math.cos(t)*l],.06,.03,4);AOB=null}
function brunnen(s,sd,u){const c=P(s,ux(sd,u),0);const ring=(r,y0,y1)=>tube([c[0],c[1]+y0,c[2]],[c[0],c[1]+y1,c[2]],r,r,18);lay(TX.con);col(206,200,186);ring(2.3,0,.55);ring(2.05,.55,.3);lay(TX.wat);col(110,150,164);for(let i=0;i<18;i++){const q=t=>[c[0]+Math.cos(t)*2.1,c[1]+.42,c[2]+Math.sin(t)*2.1];quad([c[0],c[1]+.42,c[2]],[c[0],c[1]+.42,c[2]],q((i+1)/18*6.283),q(i/18*6.283))}lay(TX.con);col(206,200,186);ring(.3,.3,1.5);tube([c[0],c[1]+1.4,c[2]],[c[0],c[1]+1.7,c[2]],.3,1,14);tube([c[0],c[1]+1.7,c[2]],[c[0],c[1]+2.6,c[2]],.16,.12,8);ball([c[0],c[1]+2.75,c[2]],.24)}
function depot(){const S=[196,120,92],L=W.zo[0].s1;ground(-14,L,1,3.4,30,-.02,'con');ground(-14,L,-1,3.4,36,-.02,'con');for(const o of[4.6,8.6,-8.2,-12.2]){const f=()=>o;rails(0,64,f,8,'x');rails(64,86,s=>mix(o,o>0?0:-GA,S01(64,96,s)),2,'x');rails(86,96,s=>mix(o,o>0?0:-GA,S01(64,96,s)),2,'x');wire(0,64,f)}
  lay(TX.brick);col(S);const a=-12;const X0=-16,X1=12.6;for(const x of[-14.4,-10.2,-6.1,-1.55,2.5,6.6,10.8]){box(.4,.8,x-.45,x+.45,0,6.4,3)}box(.4,.8,X0,X1,5.9,8.4,3);lay(TX.w);col(30,32,34);for(let x=X0;x<X1;x+=4){const F=fr(.1),e=Math.min(X1,x+4);quad(pt(F,x,5.95),pt(F,e,5.95),pt(F,e,0),pt(F,x,0))}lay(TX.roof);col(roofC(.6));for(const[u,v]of[[X0,(X0+X1)/2],[X1,(X0+X1)/2]])quad(P(-14,v,13),P(1,v,13),P(1,u,8.4),P(-14,u,8.4),0,0,4,5);lay(TX.brick);col(S);const F=fr(.8);quad(pt(F,(X0+X1)/2,13),pt(F,(X0+X1)/2,13),pt(F,X1,8.4),pt(F,X0,8.4),0,0,8,2);
  const[l,uv]=nameUV('Betriebshof');lay(l);col(255,255,255);plate(1.1,CX,8.7,8,1.5,uv,-1);plate(1.25,CX,8.7,8,1.5,uv,1);
  // Werkstatt und Zaun
  lay(TX.brick);for(const[x0,x1,b]of[[14,26,60],[-30,-18,70]]){lay(TX.brick);col(S);box(b/2+4,b,x0,x1,-.5,6.5,3);lay(TX.fac+2);col(238,226,216);const x=x0>0?x0-.03:x1+.03;for(let i=0;i<b/9-1;i++)quad(P(8+i*9,x,5.6),P(17+i*9,x,5.6),P(17+i*9,x,.4),P(8+i*9,x,.4),0,0,1,.5);lay(TX.con);col(150,150,148);box(b/2+4,b+.4,x0-.2,x1+.2,6.5,7)}
  railing(66,92,11.8,1.6,0);railing(76,92,-15,1.6,0)}
function bruecke(z,a,b){lay(TX.con);col(204,192,168);for(const sd of[1,-1]){const X=u=>ux(sd,u);sweep(s=>[[X(6.55),.13],[X(6.95),.13],[X(6.95),-1.3],[X(6),-1.5]],a,b,5,5);railing(a,b,X(6.7))}}
function fluss(z,x0,x1){const a=x0.sc+8,b=x1.sc-8;onAx(axis(...P((a+b)/2,CX,0),at(W.H,(a+b)/2)+Math.PI/2,'alt'),()=>{lay(TX.wat);col(night()?[40,58,80]:snow()?[150,170,180]:[96,140,150]);const w=(b-a)/2+3;for(let i=-12;i<12;i++)for(let k=0;k<3;k++)quad(P(i*24,-w+k*w*2/3,-5.2),P(i*24+24,-w+k*w*2/3,-5.2),P(i*24+24,-w+(k+1)*w*2/3,-5.2),P(i*24,-w+(k+1)*w*2/3,-5.2),i,k,i+1,k+1);
   lay(TX.brick);col(214,200,176);const n=4;for(let k=1;k<n;k++){const x=mix(-w,w,k/n);box(0,17,x-1.4,x+1.4,-7,-1.2);}for(let k=0;k<n;k++)for(let i=0;i<8;i++){const l=2*w/n-2.8,q=t=>[-w+(k+.5)*2*w/n+(t-.5)*l,-1.5-3*(1-Math.sin(t*Math.PI))],p=q(i/8),e=q((i+1)/8);for(const s of[-6.95,6.95])quad(P(s,p[0],-1.2),P(s,e[0],-1.2),P(s,e[0],e[1]),P(s,p[0],p[1]),0,0,1,1)}
   // Ausflugsschiff
   lay(TX.lack);col(244,244,240);box(70,26,8,13,-5.4,-3.8);col(30,64,110);box(70,26.2,7.95,13.05,-5.4,-4.9);lay(TX.fac+5);col(255,255,255);box(68,18,8.6,12.4,-3.8,-1.6);lay(TX.lack);col(244,244,240);box(68,19,8.3,12.7,-1.6,-1.4)})}
function schleife(){const z=W.zo[W.zo.length-1],c=W.lc,y=c[1];MAT.grs();const n=9,d=26,x0=c[0]-n*d/2,z0=c[2]-n*d/2;for(let i=0;i<n;i++)for(let j=0;j<n;j++)quad([x0+i*d,y-.075,z0+j*d],[x0+i*d+d,y-.075,z0+j*d],[x0+i*d+d,y-.075,z0+j*d+d],[x0+i*d,y-.075,z0+j*d+d],i*8,j*8,i*8+8,j*8+8)}
function parkKit(a,b,z,r){const v=z==='park'?vAt(a+.2):'';if(v){PARK[v](a,b,r);return}
 for(const sd of[1,-1]){ground(a,b,sd,3.3,95,-.03,'grs',5);MAT.fz();sweep(s=>[[ux(sd,9.6),.0],[ux(sd,12.2),.0]],a,b,5,3);for(let s=a+8;s<b;s+=23+r()*10)bench(s,ux(sd,9.1));}
  if((a/50|0)%3===0){const s=a+20,c=P(s,ux(1,34),0);lay(TX.wat);col(night()?[40,58,80]:[104,146,150]);const q=(t,k)=>[c[0]+Math.cos(t)*15*k,c[1]+.005,c[2]+Math.sin(t)*9*k];for(let i=0;i<20;i++)quad(c.map((v,i)=>i===1?v+.005:v),c.map((v,i)=>i===1?v+.005:v),q((i+1)/20*6.283,1),q(i/20*6.283,1),0,0,2,2)}}

/* ───── Aufträge je 50-m-Stück ───── */
function jobs(i){const a0=i*50,b0=Math.min(W.N,a0+50),J=[],C=W.C,r=rng(i*31+3),J2=[];
  const cut=[a0,b0];for(const z of W.zo)for(const s of[z.s0,z.s1])if(s>a0+.1&&s<b0-.1)cut.push(s);if(W.ls>a0&&W.ls<b0)cut.push(W.ls);cut.sort((a,b)=>a-b);
  for(let k=0;k<cut.length-1;k++){const a=cut[k],b=cut[k+1],m=(a+b)/2,z=W.zo.find(z=>m>=z.s0&&m<=z.s1),x=!z&&W.xs.find(x=>m>x.s0&&m<x.s1),kr=Math.max(Math.abs(W.K[a|0]),Math.abs(W.K[m|0]),Math.abs(W.K[Math.min(W.N,b|0)])),st=x?1:kr>.012?2:W.st.some(q=>a<q.ee+9&&b>q.es-9)?2:5,zn=z?z.z:x.zB.z==='brue'||x.zB.z==='park'||x.zB.z==='ende'?x.zA.z:x.zB.z,loop=m>W.ls;
    if(loop){J.push(()=>{MAT.bal();sweep(s=>[[-1.8,-.055],[-1.4,-.012],[1.4,-.012],[1.8,-.055]],a,b,2,2.8,3.4);rails(a,b,zero,1.6,'x');wire(a,b,zero)});continue}
    J.push(()=>{for(const sd of[1,-1]){if(x&&x.t&&sd===-x.t){MAT.asp();sweep(s=>[[ux(sd,0),0],[ux(sd,2),0],[ux(sd,Math.min(4,Q('RD',s))),0]],a,b,1.5)}else half(a,b,sd,zn==='park'||zn==='ende'?(x?'vor':zn):zn,st,!!x)}
      const mt=x||ZN[zn].auto&&ZN[zn].ge||zn==='fuzo'?(zn==='alt'||zn==='fuzo'?'cob':'asp'):'x',rs=kr>.012?1.6:5;rails(a,b,zero,rs,mt);if(a<W.so)rails(a,Math.min(b,W.so),opp,rs,mt);wire(a,b,zero);if(a<W.so)wire(a,Math.min(b,W.so),opp)});
    J.push(()=>grund(a,b));
    if(z){J.push(()=>catenary(a,b,z.z));if(z.z==='vor')J.push(()=>{for(const sd of[1,-1])ground(a,b,sd,8.15,52,-.024,'grs')});if(z.z==='park'||z.z==='ende')J.push(()=>parkKit(a,b,z.z,r));if(z.z==='brue')J.push(()=>bruecke(z,a,b));
      if(z.z==='platz')J.push(()=>{ground(a,b,-1,11.9,34.2,.125,'pav');ground(a,b,1,11.9,z.l.some(l=>l[0]==='bahnhof')?31:52,.125,'pav')});
      if(ZN[z.z].ge&&z.z!=='alt')J.push(()=>{white();for(let s=Math.ceil(a/9)*9;s<b-3;s+=9)mark(s,s+3,CX-.06,CX+.06)});
      if(z.z==='allee'||z.z==='platz')J.push(()=>{white();for(const sd of[1,-1])for(let s=Math.ceil(a/6)*6;s+2<b;s+=6)mark(s,s+2,ux(sd,Q('RD',s)-.06),ux(sd,Q('RD',s)+.06))});
      if(z.z==='fuzo'||z.z==='alt'||z.z==='allee')J.push(()=>{for(let s=a+6;s<b-8;s+=19)for(const sd of[1,-1]){if(W.st.some(q=>s>q.es-12&&s<q.ee+4)||r()<.35)continue;const t=r(),u=Q('SW',s)-1.5;if(t<.4)cafe(s,sd,u,r);else if(t<.55)litfass(s,ux(sd,u));else if(t<.75)bench(s,ux(sd,Q('KB',s,sd)+1),gh(z.z))}})}}
  for(const x of W.xs)if((x.sc/50|0)===i)J.push(...crossing(x),()=>signalKit(x));
  for(const q of W.st)if((q.stop/50|0)===i)J.push(()=>stop(q));
  for(const z of W.zo)if(((z.s0+z.s1)/2/50|0)===i){if(z.z==='brue'){const k=W.zo.indexOf(z);J.push(()=>fluss(z,W.xs[k-1],W.xs[k]))}}
  if(i===0)J.push(depot);if(i===(W.ls/50|0))J.push(schleife);
  for(const m of W.lm)if((m.s/50|0)===i)J.push(()=>{BAU[m.k](m.s,m.sd,m.t,m.z);AOB=null});
  for(let k=0;k<C.h[i].length;k+=2)J.push(()=>{house(C.h[i][k]);if(C.h[i][k+1])house(C.h[i][k+1])});
  for(let k=0;k<C.v[i].length;k+=2)J.push(()=>{villa(C.v[i][k]);if(C.v[i][k+1])villa(C.v[i][k+1])});
  J.push(()=>C.l[i].forEach(lampPost));for(let k=0;k<C.t[i].length;k+=30)J.push(()=>C.t[i].slice(k,k+30).forEach(trunk));
  // Tempotafeln beider Richtungen, dazu die H-Tafel der Gegenrichtung
  J.push(()=>tafeln(a0,b0));if(W.rev)J.push(()=>{const w=W;W=w.rev;const a=Math.max(W.J,W.m(b0)),b=W.m(a0);if(b>a)tafeln(Math.ceil(a),b);for(const q of W.st)if(W.m(q.stop)>=a0&&W.m(q.stop)<b0)htafel(q);W=w});
  for(const z of W.zo){const a=Math.max(a0,z.s0+2),b=Math.min(b0,z.s1-2);if(b-a>2&&(z.z==='park'&&z.v!=='hafen'||z.z==='allee'))J2.push(()=>gruen(a,b,z,rng(i*7+5)))}
  for(let k=0;k<C.t[i].length;k+=14)J2.push(()=>C.t[i].slice(k,k+14).forEach(crown));return[J,J2]}
function tafeln(a0,b0){for(let s=Math.max(2,a0);s<b0;s++)if(W.V[s|0]!==W.V[(s|0)-1]){const S=s,x=S<100?3.2:Q('RI',S)>3?ux(1,3):W.zi[S|0]&&W.zo[W.zi[S|0]-1].z==='park'?ux(1,3):ux(1,Q('KB',S,1)+.4);lay(TX.metal);col(120,126,128);pole(S,x,0,2.7,.03,.03,5);lay(TX.atl,0,1,night()?.5:.1);col(255,255,255);plate(S-.04,x,2.15,.52,.52,cell(W.V[s|0]));lay(TX.metal);col(140,146,148);plate(S+.04,x,2.15,.52,.52,[0,0,.3,.3],1)}}
function signalKit(x){ // Tramsignal rechts vor der Kreuzung, für das Gegengleis links dahinter; Ampeln der Autos
  for(const[s,sd,z]of[[x.s0-.4,1,x.zA],[x.s1+.4,-1,x.zB]]){const u=sigU(s,sd);lay(TX.metal);col(110,116,118);pole(s,ux(sd,u),0,3.5,.06,.05,7);lay(TX.w);col(18,20,22);box(s,.22,ux(sd,u)-.2,ux(sd,u)+.2,2.35,3.5);
    if(z.Z.auto){const v=Q('KB',s,sd)+.35;lay(TX.metal);col(110,116,118);pole(s,ux(sd,v),0,5.2,.07,.05,7);tube(P(s,ux(sd,v),5.1),P(s,ux(sd,Math.max(Q('LC',s)+1,v-3)),5.2),.05,.04,5);lay(TX.w);col(18,20,22);box(s,.22,ux(sd,v)-.15,ux(sd,v)+.15,2.3,3.3)}}}
const sigU=(s,sd)=>{const z=W.zo[W.zi[clamp(Math.round(s),0,W.N)]-1]?.z,k=Q('KB',s,sd);if(W.xs.some(x=>x.br&&!x.t&&Math.abs(s-x.sc)<16&&x.br.some(b=>b.sd===sd)))return k+.35;return z==='allee'||z==='platz'||z==='park'||z==='ende'||z==='hof'?3.02:k+.35+(ZN[z]?.auto?.75:0)};
