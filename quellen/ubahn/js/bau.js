'use strict';
/* ───── Strecke in 50-m-Stücken bauen ───── */
let W=null,chunks=new Map(),wet=0;
const at=(A,s)=>{s=clamp(s,0,W.N-1e-6);const i=s|0,f=s-i;return A[i]+(A[i+1]-A[i])*f};
let YB=0; // 1: Höhen gelten für die übrigen Gleise statt für unseres
const base=s=>at(W.B,s);
const fr=s=>{const h=at(W.H,s);return{x:at(W.X,s),y:at(W.Y,s)+(YB?at(W.B,s):0),z:at(W.Z,s),c:Math.cos(h),n:Math.sin(h),k:clamp(at(W.K,s)*20,-.1,.1)}};
const pt=(f,x,y)=>[f.x+f.c*x,f.y+y,f.z+f.n*x];
const P=(s,x,y)=>pt(fr(s),x,y);
function sweep(pr,a,b,step,us=4,vs=4,Lf=null,cant=null){let f0=fr(a),p0=typeof pr==='function'?pr(a):pr;const base=Math.floor(a/us)*us;
  for(let s=a;s<b-.01;){const e=Math.min(b,s+step),f1=fr(e),p1=typeof pr==='function'?pr(e):pr;let v=0;const La=Lf?Lf(s):lL,Lb=Lf?Lf(e):lL;
    for(let j=0;j<p0.length-1;j++){const q=p0[j],w=p0[j+1],q1=p1[j],w1=p1[j+1],l=Math.hypot(w[0]-q[0],w[1]-q[1])/vs,t=(f,p)=>cant===null?pt(f,p[0],p[1]):pt(f,p[0],p[1]-(p[0]-cant(f===f0?s:e))*f.k);
      const m0=q[2]??1,m1=w[2]??1;quad(t(f0,q),t(f1,q1),t(f1,w1),t(f0,w),(s-base)/us,v,(e-base)/us,v+l,La*m0,Lb*m0,Lb*m1,La*m1);v+=l}
    f0=f1;p0=p1;s=e}}
function box(s,dl,x0,x1,y0,y1,us=4){const a=fr(s-dl/2),b=fr(s+dl/2),A=pt(a,x0,y0),B=pt(a,x1,y0),C=pt(a,x1,y1),D=pt(a,x0,y1),E=pt(b,x0,y0),F=pt(b,x1,y0),G=pt(b,x1,y1),H=pt(b,x0,y1),w=(x1-x0)/us,h=(y1-y0)/us,l=dl/us;
  quad(D,C,B,A,0,0,w,h);quad(H,G,F,E,0,0,w,h);quad(D,H,E,A,0,0,l,h);quad(C,G,F,B,0,0,l,h);quad(D,C,G,H,0,0,w,l);quad(A,B,F,E,0,0,w,l)}
const lamp=s=>{const d=Math.abs(((s%20)+20)%20-10);return .1+.4*Math.exp(-((10-d)**2)/22)};
const rect=s=>{const o=at(W.OF,s),m=(o+0)/2;return[[2.2,-.4,.6],[2.2,.5,1.1],[2.2,3.6,1],[2.2,4.5,.62],[m,4.5,1],[o-2.2,4.5,.62],[o-2.2,3.6,1],[o-2.2,.5,1.1],[o-2.2,-.4,.6]]};
const ring=[];for(let i=0;i<=18;i++){const a=-.95+i/18*(Math.PI+1.9);ring.push([Math.cos(a)*2.95,1.75+Math.sin(a)*2.95])}
const stAt=s=>W.st.findIndex(q=>s>=q.es+15&&s<q.es+145);
const hall=q=>q.nb?(q.nb>0?[18.1,-13.8]:[2.3,-29.6]):q.k==='m'?[2.3,-13.8]:[6.8,-11];
/* Hallendecken: Höhe über der Schiene an der Stelle x */
const RISE={v:4,b:3.1,r:3.7},HTOP={f:4.7,c:5.2,z:4.7,h:8.8};
const top0=(q,x)=>{const[a,b]=hall(q),m=(a+b)/2,h=(a-b)/2,u=clamp((x-m)/h,-1,1),d=q.q.d;return HTOP[d]||(d==='g'?4.7+2.5*(1-Math.abs(u)):3.4+RISE[d]*Math.sqrt(Math.max(0,1-u*u)))};
const jit=(s,j)=>Math.sin(s*.83+j*2.3)*.5+Math.sin(s*2.17+j*5.1)*.5;
const ceilPts=(q,s)=>{const[a,b]=hall(q),d=q.q.d,n=d==='g'?2:RISE[d]?14:1,o=[];for(let i=0;i<=n;i++){const x=RISE[d]?(a+b)/2+(a-b)/2*Math.cos(i/n*Math.PI):mix(a,b,i/n),y=top0(q,x)+(d==='r'&&i&&i<n?jit(s,i)*.28:0)+(d==='z'?.95*Math.abs((((s-q.es)/10)%1+1)%1-.5)*2:0);o.push([x,y,i===0||i===n?.7:1])}return o};
const hallP=q=>{const h=hall(q);return[[h[0],-.4],...ceilPts({...q,q:{...q.q,d:q.q.d==='z'?'f':q.q.d}},0),[h[1],-.4]]};
const snow=()=>wet===3;
const zero=()=>0,opp=s=>at(W.OF,s);
function track(a,b,o,slab,Lf,no3,dy=0,hy=zero){lay(slab?TX.slab:TX.bal,lL,lO);col(slab?[215,215,210]:snow()&&lO?[250,250,255]:[225,215,205]);
  sweep(s=>{const y=hy(s);return[[o(s)-1.7,y-.36,.6],[o(s)-1.35,y-.17-dy],[o(s)+1.35,y-.17-dy],[o(s)+1.7,y-.36,.6]]},a,b,5,2.8,3.4,Lf,o);lay(TX.w,lL,lO);
  for(const x of[-.75,.75]){col(92,62,46);for(const d of[-.05,.05])sweep(s=>[[o(s)+x+d*1.4,hy(s)-.17,.6],[o(s)+x+d*.4,hy(s)-.12],[o(s)+x+d*.9,hy(s)-.01]],a,b,5,4,4,Lf,o);col(238,242,248);lG=.95;sweep(s=>[[o(s)+x-.045,hy(s),1.35],[o(s)+x+.045,hy(s),1.35]],a,b,5,4,4,Lf,o);lG=0}
  if(no3)return;const t=o===zero||o.r?1:-1;col(150,146,128);sweep(s=>[[o(s)+t*1.42,hy(s)-.02],[o(s)+t*1.42,hy(s)+.2],[o(s)+t*1.62,hy(s)+.2]],a,b,5,4,4,Lf,o)}
/* Schild auf einer Wand (ax ±1: rechte/linke Wand) oder quer zum Gleis (ax 0) */
function sign(s,x,y,w,h,k,ax=0){const[u0,v0,u1,v1]=typeof k==='string'?cell(k):k;if(ax)quad(P(s+ax*w/2,x,y+h),P(s-ax*w/2,x,y+h),P(s-ax*w/2,x,y),P(s+ax*w/2,x,y),u0,v0,u1,v1);else{const F=fr(s);quad(pt(F,x-w/2,y+h),pt(F,x+w/2,y+h),pt(F,x+w/2,y),pt(F,x-w/2,y),u0,v0,u1,v1)}}
const pole=(s,x,y0,y1,r0,r1=r0)=>tube(P(s,x,y0),P(s,x,y1),r0,r1);
function ball(c,r){for(let j=0;j<4;j++)for(let i=0;i<7;i++){const v=(i,j)=>{const a=i/7*6.2832,b=j/4*3.1416;return[c[0]+Math.sin(b)*Math.cos(a)*r,c[1]+Math.cos(b)*r,c[2]+Math.sin(b)*Math.sin(a)*r]};quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1))}}
function ringLamp(s,x,y,r,w=.09){const c=P(s,x,y);for(let i=0;i<14;i++){const v=(i,q,d)=>{const a=i/14*6.2832;return[c[0]+Math.cos(a)*q,c[1]+d,c[2]+Math.sin(a)*q]};quad(v(i,r,0),v(i+1,r,0),v(i+1,r+w*2,0),v(i,r+w*2,0));quad(v(i,r+w*2,0),v(i+1,r+w*2,0),v(i+1,r+w*2,.1),v(i,r+w*2,.1))}}
const vq=(f,p,w)=>{for(const a of p){const P=pt(f,a[0],a[1]);vtx(P,-f.n*w,0,f.c*w,a[0]/3,-a[1]/3,lL)}};
let PH=12;
function plate(s,p,c=-2,xa=-24,xb=16){const f=fr(s),q=a=>[clamp((a[0]-c)*5+c,xa,xb),clamp((a[1]-1)*5+1,-1,PH)];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];vq(f,[a,b,q(b),q(a)],1)}}
const bore=o=>[...ring,ring[0]].map(p=>[p[0]+o,p[1]]);
const DIV=-5.4; // ab diesem Gleisabstand steht eine Wand zwischen den Gleisen
// Abstellanlage: vier Gleise, Weichen zwischen 190 und 245 m vom Ende, Prellböcke am Schluss
const yd=s=>Math.min(s,W.N-s),thr=s=>{const u=clamp((yd(s)-190)/55,0,1);return 1-u*u*(3-2*u)},sideR=s=>4.4*thr(s),sideL=s=>-4.2-4.4*thr(s);
const YP=[[7,-.4],[7,4.9],[-11.4,4.9],[-11.4,-.4]];
function hsign(hs,X,L,O,yb){lay(TX.w,.9,O,.35);const F=fr(hs);col(20,20,20);quad(pt(F,X-.21,2.72),pt(F,X+.21,2.72),pt(F,X+.21,2.26),pt(F,X-.21,2.26));const G=fr(hs-.02);col(255,255,255);for(const[x0,x1,y0,y1]of[[-.14,-.075,2.32,2.66],[.075,.14,2.32,2.66],[-.075,.075,2.46,2.52]])quad(pt(G,X+x0,y1),pt(G,X+x1,y1),pt(G,X+x1,y0),pt(G,X+x0,y0));lay(TX.w,.6,O);col(90,94,96);box(hs+.04,.06,X-.03,X+.03,yb,2.7);box(hs+.02,.02,X-.23,X+.23,2.24,2.74)}
function yard(a0,b0,Lx){const a=Math.max(a0,20),b=Math.min(b0,W.N-20);if(b<=a)return;const L=.5,Lf=s=>.36+.2*Math.cos(s/10*6.2832);
  lay(TX.con,L,0);col(214,210,198);sweep([[7,-.4],[7,4.9]],a,b,5,5,4.9,Lf);sweep([[-11.4,-.4],[-11.4,4.9]],a,b,5,5,4.9,Lf);col(176,174,168);sweep([[7,4.9],[-11.4,4.9]],a,b,5,5,5,Lf);col(120,116,110);sweep([[7,-.38],[-11.4,-.38]],a,b,5,4,4,Lf);
  lay(TX.w,L,0);col(224,180,50);for(const x of[6.94,-11.34])sweep([[x,1.2],[x,1.45]],a,b,5,4,4,Lf);
  const th=yd((a+b)/2)>185;track(a,b,sideR,true,Lf,true,.015);track(a,b,sideL,true,Lf,true,.015);track(a,b,zero,true,Lf,th);track(a,b,opp,true,Lf,th);
  for(let s=Math.ceil(a/10)*10;s<b;s+=10){if(s-1.6<a||s+1.6>b)continue;lay(TX.w,1,0,1);col(255,248,228);for(const x of[2.2,-6.4])box(s,2.6,x-.08,x+.08,4.55,4.68);
    if(yd(s)<188){lay(TX.con,L*1.2,0);col(226,222,210);for(const x of[2.25,-6.4])if(s%20===0&&Math.abs(s-W.ye)>8)box(s,.4,x-.16,x+.16,-.38,4.9);if(s%30===0){lay(TX.w,L,0);col(178,44,36);box(s,.35,6.7,7,.9,1.7);col(70,76,80);box(s+4,1.6,6.55,7,-.38,1.5)}}}
  const p=Math.min(b,a<W.N/2?186:1e9),q=Math.max(a,a<W.N/2?0:W.N-186);if(p>q){lay(TX.con,L,0);col(176,172,160);for(const[x0,x1]of[[1.75,2.65],[-6.85,-5.95]])sweep([[x0,-.38],[x0,.3],[x1,.3],[x1,-.38]],q,p,5,4,4,Lf)}
  for(const s of[27,W.N-27])if(s>=a&&s<b)for(const x of[4.4,0,-4.2,-8.6]){lay(TX.w,L,0);col(60,64,66);box(s,1.2,x-.8,x-.6,-.17,1);box(s,1.2,x+.6,x+.8,-.17,1);const d=s<100?.65:-.65;for(let k=0;k<8;k++){col(k%2?[236,236,230]:[196,34,28]);box(s+d,.25,x-1.2+k*.3,x-.9+k*.3,.75,1.15)}lay(TX.w,1,0,1);col(255,40,26);for(const u of[-1,1])box(s+d*1.25,.06,x+u*1-.08,x+u*1+.08,1.25,1.41)}
  for(const s of[20,W.N-20])if(s===a||s===b){lay(TX.con,.45,0);col(200,196,184);vq(fr(s),YP,1)}
  const h=W.ye+1.6;if(h>=a&&h<b)hsign(h,2.2,L,0,.3)}
function tree(s,x,y,h,r){const f=fr(s),g=r()<.45,c=pt(f,x,y);col(96,72,52);const q=(a,b,X,Z)=>[c[0]+X,c[1]+a,c[2]+Z];lay(TX.w,0,1);
  for(let i=0;i<2;i++){const a=i*1.57,w=h*.025;quad(q(0,0,-Math.cos(a)*w,-Math.sin(a)*w),q(0,0,Math.cos(a)*w,Math.sin(a)*w),q(h*.5,0,Math.cos(a)*w,Math.sin(a)*w),q(h*.5,0,-Math.cos(a)*w,-Math.sin(a)*w))}
  const t=r()*40,C=snow()?[215+t/2,225+t/2,232]:g?[38+t*.6,82+t*.6,52]:[92+t,122+t*.7,48];lay(TX.gra,0,1);
  const co=(y0,r0,y1,r1,k)=>{for(let i=0;i<9;i++){const a=i/9*6.283,b=(i+1)/9*6.283,j=k*(.86+.28*((i*5+(h*10|0))%7)/6);col(C[0]*j,C[1]*j,C[2]*j);quad(q(y1,0,Math.cos(a)*r1,Math.sin(a)*r1),q(y1,0,Math.cos(b)*r1,Math.sin(b)*r1),q(y0,0,Math.cos(b)*r0,Math.sin(b)*r0),q(y0,0,Math.cos(a)*r0,Math.sin(a)*r0),i*.3,0,i*.3+.3,.5)}};
  if(g){co(h*.18,h*.24,h*.62,h*.07,.85);co(h*.48,h*.18,h,0,1)}else{co(h*.3,h*.13,h*.5,h*.27,.72);co(h*.5,h*.27,h*.8,h*.22,.9);co(h*.8,h*.22,h,h*.03,1.08)}}
function house(s,x,y,r){const w=9+r()*9,d=8+r()*7,h=7+Math.floor(r()*r()*7)*3.2,sg=Math.sign(x)||1,c=[[226,205,170],[206,150,120],[230,228,218],[178,190,196],[214,186,120],[190,110,90]][r()*6|0];lay(TX.fac,0,1);col(c);
  const x0=x,x1=x+sg*d;box(s,w,Math.min(x0,x1),Math.max(x0,x1),y-3,y+h,12.8);lay(TX.w,0,1);col(snow()?[245,247,252]:r()<.5?[150,70,55]:[95,95,98]);
  if(h<15){const a=fr(s-w/2-.4),b=fr(s+w/2+.4),X0=Math.min(x0,x1)-.5,X1=Math.max(x0,x1)+.5,M=(X0+X1)/2;quad(pt(a,X0,y+h),pt(b,X0,y+h),pt(b,M,y+h+4),pt(a,M,y+h+4));quad(pt(a,X1,y+h),pt(b,X1,y+h),pt(b,M,y+h+4),pt(a,M,y+h+4));col(c);quad(pt(a,X0,y+h),pt(a,X1,y+h),pt(a,M,y+h+4),pt(a,M,y+h+4));quad(pt(b,X0,y+h),pt(b,X1,y+h),pt(b,M,y+h+4),pt(b,M,y+h+4))}else box(s,w+.4,Math.min(x0,x1)-.2,Math.max(x0,x1)+.2,y+h,y+h+.6)}
/* Landschaft hängt am Streckenabschnitt, nicht an der Fahrt: Zellen zu 50 m, vom Anfang der Linie gezählt. f(Zelle, u→Streckenmeter, Seite ±1 bei Gegenrichtung) */
const abschn=s=>W.ed.find(e=>s<e.cb)||W.ed[W.ed.length-1];
function zellen(a,b,f){const e=abschn((a+b)/2),S=u=>e.fw?e.ca+u:e.cb-u,U=s=>e.fw?s-e.ca:e.cb-s,l=Math.min(U(a),U(b)),h=Math.max(U(a),U(b));for(let k=Math.floor(l/50)-1;k*50<h+50;k++)f(k,u=>S(k*50+u),e.fw?1:-1,e.E.i*7919+k*331,s=>s>=a&&s<b)}
function harbour(a,b,Rx,Lx,G){const y=G((a+b)/2),wy=y-2.2,M=abschn((a+b)/2).fw?1:-1,w=(s,d)=>M>0?Rx(s)+d:Lx(s)-d,l=(s,d)=>M>0?Lx(s)-d:Rx(s)+d,bx=(s,dl,x0,x1,...q)=>box(s,dl,Math.min(x0,x1),Math.max(x0,x1),...q);lay(TX.asp,0,1);col(snow()?[220,222,226]:[150,148,142]);sweep(s=>[[w(s,2),G(s)+.05],[w(s,15),G(s)+.05]],a,b,10,8,8);sweep(s=>[[l(s,2),G(s)+.05],[l(s,75),G(s)+.05]],a,b,10,8,8);
  lay(TX.con,0,1);col(170,166,158);sweep(s=>[[w(s,15),G(s)+.35],[w(s,15.8),G(s)+.35],[w(s,15.8),wy-1]],a,b,10);lay(TX.wat,0,1);col(wet===1?[34,52,76]:[92,140,158]);sweep(s=>[[w(s,15.8),wy],[w(s,70),wy],[w(s,200),wy],[w(s,600),wy]],a,b,10,24,24);
  {const F=fr(a+25),q=(l,x)=>{const c=pt(F,w(a+25,x),wy-.35);return[c[0]+F.n*l,c[1],c[2]-F.c*l]};/* Wasserfläche in Feldern: über unterirdischen Gleisen bleibt sie weg, sonst stünde sie im Tunnel */const tr=[];for(let s=0;s<W.N;s+=20)if(W.T[s]!==2)tr.push([at(W.X,s),at(W.Z,s)]);
    for(let l=-800;l<800;l+=80)for(let x=22;x<900;x+=80){const c=q(l+40,x+40);if(!tr.some(p=>(p[0]-c[0])**2+(p[1]-c[2])**2<4900))quad(q(l,x),q(l+80,x),q(l+80,x+80),q(l,x+80),0,0,3.3,3.3)}}
  const cc=[[200,66,34],[34,92,140],[216,162,44],[52,124,92],[150,156,160],[124,44,72]];
  zellen(a,b,(ci,S,_,sd,ok)=>{const r=rng(sd);for(const u of[10,24.5,39])for(const x of[11.5,15.5,24.5,28.5]){const n=r()*4|0,s=S(u),X=l(s,x-2.5),X1=l(s,x-.05);for(let k=0;k<n;k++){const c=cc[r()*6|0];if(!ok(s))continue;lay(TX.cont,0,1);col(c);bx(s,12.4,X,X1,y+k*2.6,y+k*2.6+2.55,2.55)}}
    const s=S(25);if(ok(s)){const X=d=>w(s,d);if(ci%2===0){for(const d of[-7,7])for(const x of[4,13]){lay(TX.w,0,1);col(222,158,40);bx(s+d,1,X(x-.5),X(x+.5),y,y+28)}col(222,158,40);for(const d of[-7,7])bx(s+d,1,X(3.5),X(13.5),y+15,y+16.4);bx(s,3,X(-9),X(48),y+28,y+30);bx(s,2.4,X(7),X(10),y+30,y+42);tube(P(s,X(8.5),y+42),P(s,X(44),y+30),.2,.2);col(240,240,236);bx(s,3,X(24),X(27),y+25,y+28);col(60,62,64);bx(s,.12,X(25),X(25.2),y+12,y+25);lay(TX.cont,0,1);col(cc[ci%6]);bx(s,6,X(24),X(26.5),y+9.5,y+12,2.55)}
      if(ci%4===1){const Z=d=>X(20+d);lay(TX.w,0,1);col(...(ci%8===1?[30,52,86]:[122,36,32]));bx(s,49,Z(0),Z(16),wy-.5,wy+7);col(196,60,44);bx(s,49.2,Z(-.1),Z(16.1),wy-.5,wy+.9);for(let u=5.2;u<37;u+=7)for(let x=0;x<6;x++){const n=1+(r()*4|0);for(let k=0;k<n;k++){lay(TX.cont,0,1);col(cc[r()*6|0]);bx(S(u),6.2,Z(.4+x*2.55),Z(2.9+x*2.55),wy+7+k*2.6,wy+9.55+k*2.6,2.55)}}lay(TX.fac,0,1);col(240,240,236);bx(S(43),8,Z(1),Z(15),wy+7,wy+22,12.8)}}
    for(const u of[10,35]){const s=S(u);if(!ok(s))continue;lay(TX.w,0,1);col(120,126,130);tube(P(s,l(s,4),y),P(s,l(s,4),y+9),.12,.08);lay(TX.w,0,1,wet===1?1:.4);col(255,240,206);bx(s,.5,l(s,4.3),l(s,3.2),y+8.9,y+9.05)}})}
function openRun(a,b){const st=W.st.find(q=>q.open&&a<q.es+145&&b>q.es+15);lay(0,0,1);track(a,b,zero,false);track(a,b,opp,false);
  const G=s=>at(W.GH,s),deck=(a+b)/2|0,gm=G(deck),wide=st?.k==='s'?5.4:0,g=snow()?[250,252,255]:[118,146,74],Rx=s=>2.7+wide,Lx=s=>opp(s)-2.7-wide;
  if(gm<-3.2){lay(TX.con,0,1);col(214,208,198);sweep(s=>[[Rx(s),1],[Rx(s),-.4],[Lx(s),-.4],[Lx(s),1]],a,b,5);sweep(s=>[[Rx(s),1],[Rx(s)+.3,1],[Rx(s)+.3,-1.6],[Lx(s)-.3,-1.6],[Lx(s)-.3,1],[Lx(s),1]],a,b,5);for(let s=Math.ceil(a/25)*25;s<b;s+=25)box(s,2,Lx(s)+1,Rx(s)-1,G(s)-1,-1.6);
    lay(TX.gra,0,1);col(g);sweep(s=>[[170,G(s)+8],[60,G(s)],[18,G(s)],[Lx(s)-18,G(s)],[-65,G(s)],[-175,G(s)+8]],a,b,10,8,8);
    const M=abschn(deck).fw?1:-1,sx=(s,d)=>M>0?Rx(s)+d:Lx(s)-d;lay(TX.asp,0,1);col(snow()?[190,190,195]:[120,120,122]);sweep(s=>[[sx(s,4),G(s)+.06],[sx(s,12),G(s)+.06]],a,b,10,8,8);zellen(a,b,(k,S,_,sd,ok)=>{const r=rng(sd+5);for(let u=4;u<50;u+=9){const w=r()<.5,c=r()*4|0,q=r()<.5?5:9,s=S(u);if(!w||!ok(s))continue;lay(TX.w,0,1);col([[170,40,36],[230,230,226],[50,70,110],[60,62,64]][c]);const X=Math.min(sx(s,q),sx(s,q+1.7));box(s,4.2,X,X+1.7,G(s)+.35,G(s)+.95);col(40,46,52);box(s,2.2,X+.12,X+1.58,G(s)+.95,G(s)+1.45)}})}
  else{lay(TX.gra,0,1);col(g);
    const sd=(X,sg)=>{const hb=W.hb[deck],f=s=>{const y=G(s),e=X(s);if(hb)return[[e,-.4],[e+sg*2,y],[e+sg*3,y],[e+sg*3.01,y]];return y>.2?[[e+sg*.3,y],[e+sg*20,y],[e+sg*60,y+1],[e+sg*170,y+9]]:[[e,-.4],[e+sg*(1+Math.max(0,-.4-y)*1.6),y],[e+sg*60,y+1],[e+sg*170,y+9]]};sweep(f,a,b,10,8,8);
      if(G(a)>.2||G(b)>.2){lay(TX.con,0,1);col(205,200,190);sweep(s=>{const y=Math.max(-.4,G(s));return[[X(s),-.4],[X(s),y+(y>.2?.9:0)],[X(s)+sg*.3,y+(y>.2?.9:0)],[X(s)+sg*.3,-.4]]},a,b,5);lay(TX.gra,0,1);col(g)}};sd(Rx,1);sd(Lx,-1);
    lay(TX.gra,0,1);col(snow()?[235,236,240]:[140,130,110]);sweep(s=>[[Rx(s),-.4],[Lx(s),-.4]],a,b,10,6,6);
    if(gm<.2&&!W.hb[deck])zellen(a,b,(k,S,M)=>{if((k%6+6)%6>1)return;const p=Math.max(a,Math.min(S(0),S(50))),q=Math.min(b,Math.max(S(0),S(50))),x=s=>M>0?Rx(s)+.8:Lx(s)-.8;if(q-p<1)return;lay(TX.w,0,1);col(150,165,150);sweep(s=>[[x(s),-.4],[x(s),2.1]],p,q,5);col(110,122,112);for(let s=Math.ceil(p/5)*5;s<q;s+=5)box(s,.2,x(s)-.1,x(s)+.1,-.4,2.3)})}
  if(W.hb[deck]){harbour(a,b,Rx,Lx,G);return}
  zellen(a,b,(k,S,M,sd,ok)=>{for(let i=0;i<12;i++){const r=rng(sd+i*17),s=S(r()*50);if(!ok(s)||i>8&&G(s)<-3)continue;const sg=r()<.55?M:-M,X=sg>0?Rx(s):Lx(s),far=14+r()*r()*110;const y=G(s)+Math.max(0,(far-60)*.07);
    if(r()<.45)tree(s,X+sg*(far*.75+(gm>.2?2:0)),y-.2,5+r()*8,r);else house(s,X+sg*(far+(gm<-3?3:4)),y,r)}})
  if(st)station(st,a,b,true)}
/* ───── Bahnhöfe ───── */
const WTX={tile:4,pan:5,brick:11,rock:14,wood:15,marb:16,mos:17,metal:20,glas:17},WFAC={brick:.82,wood:1.15,rock:.95};
const wallTX=q=>WTX[q.q.w]||TX.tile,mulc=(c,f)=>c.map(v=>clamp(v*f,0,255)),pale=(c,t)=>c.map(v=>mix(v,235,t));
function escal(s0,m,L,H){ // Treppe und Fahrtreppe hinauf ins Zwischengeschoss
  const n=20,l=6.4/n,h=(H-1.03)/n;for(let i=0;i<n;i++){const s=s0+i*l,y=1.03+i*h;for(const[x0,x1,c]of[[m-1.45,m-.1,[122,126,128]],[m+.1,m+1.45,[206,200,188]]]){lay(TX.w,L*.62,0);col(mulc(c,.8));quad(P(s,x0,y+h),P(s,x1,y+h),P(s,x1,y),P(s,x0,y));lay(TX.w,L,0);col(c);quad(P(s,x0,y+h),P(s,x1,y+h),P(s+l,x1,y+h),P(s+l,x0,y+h));col(236,190,60);quad(P(s,x0,y+h+.004),P(s,x1,y+h+.004),P(s+.05,x1,y+h+.004),P(s+.05,x0,y+h+.004))}}
  for(const x of[m-1.5,m,m+1.5]){const a=[s0-.3,1.03],b=[s0+6.4,H];lay(TX.w,L*.8,0);col(150,172,180);quad(P(a[0],x,a[1]+.95),P(b[0],x,b[1]+.95),P(b[0],x,b[1]-.35),P(a[0],x,a[1]));lay(TX.w,L,0);col(24,26,28);for(const d of[-.05,.05])quad(P(a[0],x+d,a[1]+.96),P(b[0],x+d,b[1]+.96),P(b[0],x+d,b[1]+1.02),P(a[0],x+d,a[1]+1.02));quad(P(a[0],x-.05,a[1]+1.02),P(b[0],x-.05,b[1]+1.02),P(b[0],x+.05,b[1]+1.02),P(a[0],x+.05,a[1]+1.02))}
  lay(TX.con,L*.45,0);col(150,146,140);quad(P(s0+1.2,m-1.5,1.03),P(s0+1.2,m+1.5,1.03),P(s0+6.4,m+1.5,H-.4),P(s0+6.4,m-1.5,H-.4))}
function extra(q,s,m,L){const e=q.q.e,c=q.c,b=(ds,x0,x1,y0,y1,k)=>{col(k);box(s+ds[0],ds[1],m+x0,m+x1,1.03+y0,1.03+y1)};lay(TX.w,L,0);
  if(e==='pflanze'){lay(TX.con,L,0);b([0,1.5],-.5,.5,0,.5,[206,202,192]);lay(TX.w,L,0);const C=P(s,m,1.5);for(let i=0;i<16;i++){const a=i*2.4,h=.5+(i*37%10)/14,r=.3+(i%4)*.12;col([[52,120,58],[84,150,70],[40,96,54]][i%3]);const A=[C[0]+Math.cos(a)*.08,C[1],C[2]+Math.sin(a)*.08],B=[C[0]+Math.cos(a)*r*1.4,C[1]+h,C[2]+Math.sin(a)*r*1.4],w=.09;quad([A[0]-Math.sin(a)*w,A[1],A[2]+Math.cos(a)*w],[A[0]+Math.sin(a)*w,A[1],A[2]-Math.cos(a)*w],[B[0]+Math.sin(a)*w*1.6,B[1],B[2]-Math.cos(a)*w*1.6],[B[0]-Math.sin(a)*w*1.6,B[1],B[2]+Math.cos(a)*w*1.6])}}
  else if(e==='kiosk'){lay(TX.metal,L,0);b([0,3.4],-.9,.9,0,2.5,mulc(c,.9));lay(TX.w,1,0,.85);b([0,2.6],-.93,.93,1.05,1.95,[255,232,180]);lay(TX.w,L,0);for(let i=0;i<9;i++)b([-1.1+i*.28,.18],-.96,.96,1.05,1.3+(i%3)*.12,[[200,50,40],[240,190,50],[50,110,160]][i%3]);b([0,3.8],-1.15,1.15,2.5,2.62,mulc(c,.6))}
  else if(e==='stand'){for(const d of[-1.5,1.5]){lay(TX.wood,L,0);b([d,2.4],-.8,.8,0,.85,[236,220,190]);lay(TX.w,L,0);for(let i=0;i<8;i++)for(const x of[-.5,0,.5]){col([[216,60,44],[240,166,44],[126,172,60],[240,212,76]][(i+(x>0?1:0))%4]);ball(P(s+d-1+i*.28,m+x,2),.13)}for(let i=0;i<6;i++)b([d-1.25+i*.5,.5],-1,1,2.25,2.33,i%2?[246,238,220]:mulc(c,1));col(110,76,44);for(const x of[-.85,.85])for(const k of[-1.1,1.1])pole(s+d+k,m+x,1.03,3.3,.04)}}
  else if(e==='uhr'){col(40,44,48);pole(s,m,1.03,3.5,.09);b([0,.3],-.62,.62,2.35,3.5,[34,38,42]);for(const k of[-1,1]){lay(TX.w,1,0,.95);col(252,248,236);const F=fr(s+k*.17),O=[0,2.95];for(let i=0;i<14;i++){const a=i/14*6.2832,g=(i+1)/14*6.2832;quad(pt(F,m,1.03+O[1]),pt(F,m,1.03+O[1]),pt(F,m+Math.cos(a)*.48,1.03+O[1]+Math.sin(a)*.48),pt(F,m+Math.cos(g)*.48,1.03+O[1]+Math.sin(g)*.48))}lay(TX.w,1,0);col(20,22,24);const G=fr(s+k*.18),hd=(a,l,w)=>{const x=Math.sin(a)*k*-1,y=Math.cos(a);quad(pt(G,m-y*w,3.98+x*w),pt(G,m+y*w,3.98-x*w),pt(G,m+x*l+y*w,3.98+y*l-x*w),pt(G,m+x*l-y*w,3.98+y*l+x*w))};hd(3.75,.26,.035);hd(1.3,.4,.022)}}
  else if(e==='kessel'){lay(TX.w,L,0);for(const d of[-1.1,1.1]){col(196,112,60);const p=[[.0,.55],[.3,.72],[1,.72],[1.3,.5],[1.5,.2],[2.3,.13],[2.4,.2]];for(let i=0;i<p.length-1;i++)pole(s+d,m,1.03+p[i][0],1.03+p[i+1][0],p[i][1],p[i+1][1]);}col(150,80,44);tube(P(s-1.1,m,3.3),P(s+1.1,m,3.3),.09,.09)}
  else if(e==='globus'){col(120,92,56);pole(s,m,1.03,1.8,.34,.1);col(mulc(pale(c,.25),1));ball(P(s,m,2.5),.72);col(212,176,90);for(let i=0;i<16;i++){const a=i/16*6.283,g=(i+1)/16*6.283;tube(P(s+Math.cos(a)*.95,m+Math.sin(a)*.5,2.5+Math.sin(a)*.8),P(s+Math.cos(g)*.95,m+Math.sin(g)*.5,2.5+Math.sin(g)*.8),.035,.035)}}
  else if(e==='anker'){lay(TX.con,L,0);b([0,1.8],-.5,.5,0,.4,[190,188,182]);lay(TX.w,L,0);col(58,66,72);tube(P(s,m,1.5),P(s,m,3.6),.1,.08);tube(P(s-.6,m,3.2),P(s+.6,m,3.2),.07,.07);for(const d of[-1,1])for(let i=0;i<5;i++){const a=i*.3,g=(i+1)*.3;tube(P(s+d*Math.sin(a)*.95,m,2.45-Math.cos(a)*.95),P(s+d*Math.sin(g)*.95,m,2.45-Math.cos(g)*.95),.09-.01*i,.08-.01*i)}}}
function station(q,s0,e0){const i=W.st.indexOf(q),a=s0,b=e0,A=Math.max(a,q.p0),B=Math.min(b,q.p1),K=q.q,h=hall(q),o=q.k==='m'?-11.5:-4.2,c=q.c,tall=K.d==='h',day=[1,.12,.6,.8][wet],ws=wallTX(q)===TX.tile||wallTX(q)===TX.brick?1.8:3,L=.95,Lf=s=>.84+.13*Math.cos((s-q.es-5)/10*6.2832),wt=wallTX(q),wc=pale(mulc(c,WFAC[K.w]||1),K.w==='brick'||K.w==='rock'?.12:.3),mid=(h[0]+h[1])/2,mids=q.k==='m'?q.nb?[-5.75,nbM(q)]:[mid]:[4.2,-8.4],gw=q.nb>0?2.15:-13.65;
  // Wände: Sockel, Wandbild, Fries
  for(const[x,g]of[[h[0],1],[h[1],-1]]){lay(TX.marb,L,0);col(mulc(c,.42));sweep([[x,-.4,.5],[x,.95,.85]],a,b,10,3,3,Lf);
    const yw=RISE[K.d]?3.4:3.7,vb=mix(.186,.688,(3.7-yw)/2.75);
    for(let s=a;s<b;s+=10){const w=(s-q.es)/10|0,pic=K.w==='rock'?w%2:1,F=[Lf(s),Lf(s+10)];if(pic){lay(TX.ST+i,L,0,.12);col(255,255,255);const u=t=>-g*(t-q.es)/8.4;quad(P(s,x,yw),P(s+10,x,yw),P(s+10,x,.95),P(s,x,.95),u(s),.19,u(s+10),.685,F[0]*.95,F[1]*.95,F[1],F[0])}else{lay(wt,L,0);col(wc);quad(P(s,x,yw),P(s+10,x,yw),P(s+10,x,.95),P(s,x,.95),0,0,2.5,.7)}
      lay(wt,L,0);col(wc);if(K.d!=='h'||1)box(s,.5,Math.min(x,x-g*.14),Math.max(x,x-g*.14),-.4,yw)}
    lay(TX.w,L,0);col(mulc(c,.6));sweep([[x-g*.02,.95],[x-g*.06,1],[x-g*.02,1.05]],a,b,10,4,4,Lf);sweep([[x-g*.02,yw-.05],[x-g*.08,yw],[x-g*.02,yw+.05]],a,b,10,4,4,Lf);
    if(!RISE[K.d]){lay(wt,L*.85,0);col(wc);sweep([[x,yw],[x,K.d==='h'?8.8:K.d==='c'?5.2:K.d==='z'?5.7:4.7,.7]],a,b,10,ws,ws,Lf)}
    if(tall){lay(TX.w,1,0,.9);col(255,244,220);sweep([[x-g*.05,5.6],[x-g*.05,5.75]],a,b,10);lay(TX.w,.6,0);col(mulc(c,.5));for(let s=a;s<b;s+=10)box(s+5,.35,Math.min(x,x-g*.4),Math.max(x,x-g*.4),3.7,8.8)}}
  // Decke
  const cp=s=>ceilPts(q,s);
  if(K.d==='f'){lay(TX.ceil,L*.72,0);col(pale(c,.75));sweep(cp,a,b,10,2,2,Lf)}
  else if(K.d==='z'){for(let s=a;s<b;s+=5){lay(TX.w,L*(((s-q.es)/5|0)%2?.62:.85),0);col(pale(c,((s-q.es)/5|0)%2?.25:.6));sweep(cp,s,s+5,5)}}
  else if(K.d==='c'){lay(TX.wood,L*.5,0);col(K.w==='metal'?[70,84,98]:[190,172,150]);sweep(cp,a,b,10,3,3,Lf);lay(TX.w,L*.8,0);col(K.w==='metal'?[120,140,156]:pale(c,.4));for(let s=a+2.5;s<b;s+=5)box(s,.3,h[1],h[0],4.72,5.2);for(let x=h[1]+2;x<h[0];x+=2.6)sweep([[x,5.2],[x,4.74],[x+.28,4.74],[x+.28,5.2]],a,b,10,4,4,Lf);if(K.w==='metal'){lay(TX.w,1,0,1);for(let s=a+5;s<b;s+=5)for(let x=h[1]+3.4;x<h[0]-1;x+=5.2){col((s/5+x|0)%2?[90,220,240]:[250,170,60]);box(s,1.6,x-.04,x+.04,5.08,5.14)}}}
  else if(K.d==='g'){lay(TX.w,.4,1,.25+.55*day);col(wet===1?[28,40,72]:[196,224,238]);sweep(cp,a,b,10);lay(TX.w,L*.7,0);col(236,238,236);for(let s=a;s<b;s+=2.5){const w=s%5?.05:.12;for(const[x0,x1]of[[h[0],mid],[mid,h[1]]]){const y0=top0(q,x0),y1=top0(q,x1);quad(P(s-w,x0,y0-.04),P(s+w,x0,y0-.04),P(s+w,x1,y1-.04),P(s-w,x1,y1-.04));quad(P(s-w,x0,y0-.22),P(s-w,x1,y1-.22),P(s-w,x1,y1),P(s-w,x0,y0))}}for(const u of[-.66,-.33,0,.33,.66]){const x=mid+u*(h[0]-h[1])/2,y=top0(q,x);sweep([[x-.06,y-.03],[x-.06,y-.16],[x+.06,y-.16],[x+.06,y-.03]],a,b,10)}}
  else if(tall){lay(TX.metal,L*.42,0);col(pale(c,.35));sweep(cp,a,b,10,4,4,Lf);lay(TX.w,L*.6,0);col(pale(c,.55));for(let s=a+5;s<b;s+=10)box(s,.4,h[1],h[0],8.1,8.8);for(const x of[mid-4,mid+4])sweep([[x-.15,8.5],[x-.15,8.2],[x+.15,8.2],[x+.15,8.5]],a,b,10)}
  else{const br=K.d==='b',ro=K.d==='r',dark=q.n==='Sternwarte';lay(br?TX.brick:ro?TX.rock:dark?TX.w:K.w==='metal'?TX.metal:TX.marb,L*(dark?.4:.8),0);col(br?mulc(pale(c,.2),.9):ro?pale(c,.2):dark?[24,34,84]:pale(c,.55));sweep(cp,a,b,ro?2.5:10,ro?5:br?2.2:4,ro?5:br?2.2:4,Lf);
    if(dark){lay(TX.w,1,0,1);col(255,250,225);const r=rng(a|0);for(let k=0;k<110;k++){const x=mix(h[0]-.6,h[1]+.6,r()),s=a+r()*(b-a),y=top0(q,x)-.06,w=.025+r()*.035;if(s+w<b)box(s,w*2,x-w,x+w,y-w,y)}}
    if(!ro){lay(br?TX.brick:TX.w,L*.85,0);col(br?mulc(c,.7):dark?[90,110,190]:c);for(let s=a+(br?5:0);s<b;s+=br?10:5){const n=14,w=br?.35:.13,p=ceilPts(q,s);for(let k=0;k<n;k++){const u=p[k],v=p[k+1],d=.16;quad(P(s-w,u[0],u[1]-d),P(s+w,u[0],u[1]-d),P(s+w,v[0],v[1]-d),P(s-w,v[0],v[1]-d));quad(P(s-w,u[0],u[1]-d),P(s-w,v[0],v[1]-d),P(s-w,v[0],v[1]),P(s-w,u[0],u[1]))}}}}
  // Gleisbett
  lay(TX.con,.45,0);col(104,102,98);sweep([[h[0],-.38,.6],[h[1],-.38,.6]],a,b,10,4,4);lay(TX.con,.5,0);track(a,b,zero,true);track(a,b,opp,true);
  if(q.nb){for(const z of nbT(q))track(a,b,()=>z.x,true);for(let s=a+5;s<b;s+=10){lay(TX.w,L,0);col(232,230,222);pole(s,gw,-.4,8.8,.2);col(mulc(c,.7));pole(s,gw,-.4,1.1,.28,.24)}}
  // Leuchten
  {const m=q.k==='m',low=!tall&&!RISE[K.d]&&K.d!=='g',yl=low?(K.d==='c'?4.6:4.52):4.55,ls=m?[-2.6,mid,-10.9+2]:[3.4,-2.1,-7.6],rod=(s,x)=>{if(low)return;lay(TX.w,.5,0);col(70,74,76);box(s,.03,x-.015,x+.015,yl+.1,top0(q,x))};
    if(K.l1==='s')for(const x of ls)for(let y=a;y<b;y+=5){lay(TX.w,1,0,1);col(255,250,236);box(y+2.5,4.1,x-.12,x+.12,yl,yl+.05);lay(TX.w,.6,0);col(86,90,92);box(y+2.5,4.3,x-.17,x+.17,yl+.05,yl+.14);rod(y+2.5,x)}
    else if(K.l1==='g')for(const x of ls)for(let y=a+2.5;y<b;y+=5){lay(TX.w,1,0,1);col(255,236,196);ball(P(y,x,yl-.2),.19);lay(TX.w,.6,0);col(120,92,50);box(y,.03,x-.015,x+.015,yl,top0(q,x));}
    else if(K.l1==='o')for(let y=a+5;y<b;y+=10)for(const x of mids){lay(TX.w,1,0,1);col(255,248,232);ringLamp(y,x,yl-.1,1);ringLamp(y,x,yl+.25,.5);lay(TX.w,.6,0);col(90,94,98);for(const d of[-1.05,1.05])box(y,.03,x+d-.015,x+d+.015,yl-.1,top0(q,x+d))}
    else for(let y=a+5;y<b;y+=10)for(const x of mids){const C=P(y,x,yl);lay(TX.w,.9,0);col(206,166,84);tube(P(y,x,yl-.25),P(y,x,top0(q,x)),.05,.03);for(let k=0;k<10;k++){const w=k/10*6.283,r=k%2?.95:.55,z=k%2?0:.35;lay(TX.w,.9,0);col(206,166,84);tube([C[0],C[1]-.1,C[2]],[C[0]+Math.cos(w)*r,C[1]+z,C[2]+Math.sin(w)*r],.025,.02);lay(TX.w,1,0,1);col(255,226,170);ball([C[0]+Math.cos(w)*r,C[1]+z+.1,C[2]+Math.sin(w)*r],.09)}}}
  if(B<=A)return;
  const pf=q.k==='m'?q.nb?[[-1.62,o+1.62,0],[...nbP(q),0]]:[[-1.62,o+1.62,0]]:[[1.62,6.8,1],[o-1.62,-11,1]],b2=K.b;
  for(const[e,f,sd]of pf){const sg=Math.sign(f-e),m=(e+f)/2;
    // Kante mit Hohlraum darunter, weißer Streifen, Leitstreifen
    const edge=(x,g)=>{lay(TX.con,L*.4,0);col(128,126,120);sweep([[x+g*.35,-.4,.4],[x+g*.35,.75,.5]],A,B,10);lay(TX.w,L,0);col(204,202,196);sweep([[x+g*.35,.78,.3],[x,.78,.6],[x,1.03]],A,B,10);col(250,250,246);sweep([[x,1.032],[x+g*.24,1.032]],A,B,10);lay(TX.tile,L,0);col(240,192,56);sweep([[x+g*.6,1.036],[x+g*.88,1.036]],A,B,10,2,2)};
    edge(e,sg);if(!sd)edge(f,-sg);
    lay(K.w==='marb'||tall?TX.marb:TX.flo,L,0);col(b2);sweep([[e+sg*.24,1.03],[m,1.03],[f-(sd?0:sg*.24),1.03]],A,B,10,2.4,2.4,Lf);if(sd){lay(TX.w,L*.6,0);col(mulc(c,.5));sweep([[f-sg*.5,1.036],[f,1.036,.6]],A,B,10)}else{lay(TX.w,L,0);col(mulc(c,.8));for(const x of[m-2.9,m+2.7])sweep([[x,1.035],[x+.2,1.035]],A,B,10)}
    for(const s of[q.p0,q.p1])if(s>=a&&s<=b){lay(TX.con,L*.7,0);const F=fr(s+(s===q.p0?.03:-.03));col(200,198,190);quad(pt(F,e,1.03),pt(F,f,1.03),pt(F,f,-.4),pt(F,e,-.4))}
    const name=(s,x,y,w,ax)=>{lay(TX.ST+i,L,0,.85);col(255,255,255);const hh=w*.1875,uv=[0,.002,1,.186];if(ax){lay(TX.w,L*.7,0);col(40,44,48);box(s,w+.12,Math.min(x,x+ax*.05),Math.max(x,x+ax*.05),y-.06,y+hh+.06);lay(TX.ST+i,L,0,.85);col(255,255,255);sign(s,x-ax*.012,y,w,hh,uv,ax)}else{lay(TX.w,L*.6,0);col(38,42,46);box(s,.12,x-w/2-.06,x+w/2+.06,y-.06,y+hh+.06);lay(TX.ST+i,L,0,.85);col(255,255,255);for(const d of[-.07,.07]){const F=fr(s+d),k=d<0?1:-1;quad(pt(F,x-k*w/2,y+hh),pt(F,x+k*w/2,y+hh),pt(F,x+k*w/2,y),pt(F,x-k*w/2,y),0,.002,1,.186)}lay(TX.w,L*.5,0);col(60,64,66);for(const k of[-1,1])box(s,.05,x+k*w*.4-.025,x+k*w*.4+.025,y+hh,top0(q,x+k*w*.4)+(K.d==='z'?.4:0))}},
    board=(s,x,y,nr=(x>(q.k==='m'?m:0))===(q.ein==='a')?1:2)=>{lay(TX.w,L*.6,0);col(20,22,24);box(s,.22,x-1.35,x+1.35,y,y+.5);for(const k of[-1,1])box(s,.05,x+k-.025,x+k+.025,y+.5,top0(q,x+k)+(K.d==='z'?.4:0));for(const d of[-.12,.12]){const k=d<0?1:-1,F=fr(s+d),l=W.zi,U=(x0,x1,u,ly,E)=>{lay(ly,1,0,E);col(255,255,255);quad(pt(F,x+k*x0,y+.44),pt(F,x+k*x1,y+.44),pt(F,x+k*x1,y+.06),pt(F,x+k*x0,y+.06),...u)};U(-1.28,-.86,cell('*'),TX.atl,.95);U(-.78,.86,[.02,.01,.98,.165],TX.ST+l,.95);U(.92,1.26,cell(String(nr)),TX.atl,.8)}},
    cy=x=>top0(q,x)-.02;
    // Stützen
    const pil=(s,x)=>{const y=cy(x),t=K.s;if(t==='q'){lay(wt===TX.brick?TX.tile:wt,L,0);col(c);box(s,.6,x-.3,x+.3,1.03,y,2);lay(TX.w,L,0);col(mulc(c,.5));box(s,.7,x-.35,x+.35,1.03,1.2);box(s,.76,x-.38,x+.38,y-.22,y)}
      else if(t==='o'){lay(TX.w,L,0);col(K.d==='v'?[236,216,176]:[232,230,222]);pole(s,x,1.03,y,.27);col(mulc(c,.7));pole(s,x,1.03,1.35,.36,.3);pole(s,x,y-.45,y,.28,.62)}
      else if(t==='y'){lay(TX.w,L,0);col(236,238,238);const k=Math.min(3.4,y-1.5);pole(s,x,1.03,k,.24,.2);col(c);pole(s,x,1.03,1.5,.27,.26);col(236,238,238);for(const[u,v]of[[-1.7,-.9],[1.7,-.9],[-1.7,.9],[1.7,.9]])tube(P(s,x,k-.1),P(s+u,x+v,cy(x+v)+.1),.15,.08)}
      else if(t==='t'){lay(TX.wood,L,0);lay(TX.w,L,0);col(K.w==='wood'?[150,104,64]:[196,176,140]);const k=2.7;pole(s,x,1.03,k,.24,.16);for(let j=0;j<7;j++){const w=j*.898,u=Math.cos(w)*1.9,v=Math.sin(w)*1.15;tube(P(s,x,k-.15),P(s+u*.5,x+v*.5,mix(k,cy(x+v),.6)),.1,.07);tube(P(s+u*.5,x+v*.5,mix(k,cy(x+v),.6)),P(s+u,x+v,cy(x+v)+.05),.07,.035)}}};
    const arc=(s,x)=>{lay(TX.brick,L,0);col(mulc(pale(c,.1),.85));box(s,.8,x-.3,x+.3,1.03,3.1,2);lay(TX.w,L,0);col(224,212,186);box(s,.95,x-.38,x+.38,3,3.18);lay(TX.brick,L*.85,0);col(mulc(pale(c,.1),.85));if(s+10<q.es+146){const n=8,S=s+.4,l=9.2,f=t=>3.18+Math.sin(t*Math.PI)*1.25,T0=cy(x)+.1;for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n;for(const d of[-.24,.24])quad(P(S+u*l,x+d,T0),P(S+v*l,x+d,T0),P(S+v*l,x+d,f(v)),P(S+u*l,x+d,f(u)),u*4,0,v*4,.8);quad(P(S+u*l,x-.24,f(u)),P(S+v*l,x-.24,f(v)),P(S+v*l,x+.24,f(v)),P(S+u*l,x+.24,f(u)))}}};
    for(let s=Math.ceil(A/10)*10;s<B;s+=10){const u=s-q.es;
      if(!sd){if(K.s==='a'&&u>=20&&u<=140)for(const X of[m-1.95,m+1.95])arc(s,X);else if(u%20===10&&u>25&&u<140&&K.s!=='n')for(const X of K.s==='t'||K.s==='y'?[m]:[m-1.9,m+1.9])if(!(X===m&&(u===50||u===110)))pil(s+(X===m&&u===70?2:0),X);if(u===40||u===80||u===120)name(s,m,3.35,2.1,0);if(u===20||u===70||u===110)for(const X of[m-2.9,m+2.9])if(!q.nb)board(s+3,X,3.05);else if(m===-5.75)board(s+3,X,3.05,gleis(q,false,X>m))}
      else{if(u%30===10)name(s,e+sg*2.4,3.35,1.9,0);if(u%60===30&&u>20)board(s,e+sg*2.3,3.05);if((K.s!=='n')&&u%20===0&&u>15&&u<150&&u!==100)pil(s,f-sg*1.05)}
      if((u===40||u===80||u===120)||sd&&u===70){lay(TX.wood,L,0);const X=sd?f-sg*.45:m;for(const S of[s-1.6,s+1.6]){lay(TX.w,L,0);for(let k=0;k<4;k++){col(mulc(c,k%2?.95:.8));box(S-.9+k*.6,.5,X-.26,X+.26,1.42,1.5);if(sd)box(S-.9+k*.6,.5,X+sg*.2-.03,X+sg*.2+.03,1.5,2);else box(S-.9+k*.6,.5,X-.03,X+.03,1.5,2)}col(80,84,88);for(const d of[-1,1])box(S+d,.08,X-.2,X+.2,1.03,1.42)}lay(TX.metal,L,0);col(200,204,206);box(s,.45,X-.22,X+.22,1.03,1.95);lay(TX.w,L,0);col(24,26,28);box(s,.3,X-.24,X+.24,1.6,1.78)}
      if(sd&&(u===30||u===120)){lay(TX.metal,L,0);col(mulc(c,1));box(s+3,1.1,Math.min(f,f-sg*.75),Math.max(f,f-sg*.75),1.03,2.95);lay(TX.w,1,0,.8);col(210,232,240);sign(s+3,f-sg*.77,1.7,.9,1.05,[0,0,.01,.01],sg);lay(TX.w,1,0,.6);for(let k=0;k<12;k++){col([[214,60,44],[60,140,80],[240,190,60],[50,100,170]][k%4]);sign(s+2.7+(k%4)*.2,f-sg*.785,1.76+(k/4|0)*.33,.13,.24,[0,0,.01,.01],sg)}}}
    if(!sd){for(const u of[52,102]){const s=q.es+u;if(s>=a&&s<b){const H=tall||RISE[K.d]?4.75:top0(q,m)+(K.d==='z'?.2:0);escal(s,m,L,H);const S=s+6.4+1.8;
        if(H===4.75){lay(TX.con,L*.75,0);col(214,210,202);const le=q.nb&&m>gw,ri=q.nb&&m<gw,x0=RISE[K.d]?m-4.2:le?gw:h[1],x1=RISE[K.d]?m+4.2:ri?gw:h[0];if(S+2<b+40){box(S,3.8,x0,x1,4.4,4.75);lay(TX.w,L,0);for(const d of[-1.9,1.9]){col(150,176,184);const F=fr(S+d);for(const[p,r]of d<0?[[x0,m-1.6],[m+1.6,x1]]:[[x0,x1]])quad(pt(F,p,5.75),pt(F,r,5.75),pt(F,r,4.75),pt(F,p,4.75));col(210,214,216);box(S+d,.07,x0,x1,5.75,5.82)}lay(TX.w,1,0,1);col(255,246,224);for(const x of[m-2.8,m+2.8])box(S,2.6,x-.1,x+.1,4.34,4.4);lay(TX.atl,1,0,.9);col(255,255,255);for(const x of[m-.45,m+.45])sign(S-1.93,x,4.36,.42,.42,x<m?'exit':'↑')}}
        else{lay(TX.w,.9,0,.5);col(236,228,208);quad(P(S-6.2,m-1.5,H-.03),P(S-1.7,m-1.5,H-.03),P(S-1.7,m+1.5,H-.03),P(S-6.2,m+1.5,H-.03))}}}
      for(const u of[92])if(q.es+u>=a&&q.es+u<b)extra(q,q.es+u,m,L)}
    else{for(const u of[50,100]){const s=q.es+u;if(s>=a&&s<b){const X=d=>f-sg*d;lay(TX.w,.9,0,.45);col(230,214,180);quad(P(s-1.6,X(.02),3.4),P(s+1.6,X(.02),3.4),P(s+1.6,X(.02),1.04),P(s-1.6,X(.02),1.04));for(let k=0;k<9;k++){lay(TX.w,.9,0,.2+.03*k);col(mulc([200,190,166],.55+k*.05));quad(P(s-1.6,X(.03),1.16+k*.2),P(s+1.6,X(.03),1.16+k*.2),P(s+1.6,X(.03),1.05+k*.2),P(s-1.6,X(.03),1.05+k*.2))}lay(TX.marb,L,0);col(pale(c,.6));for(const d of[-1.75,1.75])box(s+d,.3,Math.min(f,X(.2)),Math.max(f,X(.2)),1.03,3.65);box(s,3.8,Math.min(f,X(.2)),Math.max(f,X(.2)),3.4,3.75);lay(TX.atl,1,0,.95);col(255,255,255);sign(s+.3,X(.22),3.42,.3,.3,'exit',sg);sign(s-.3,X(.22),3.42,.3,.3,'↑',sg)}}
      for(let s=Math.ceil((A-10)/25)*25+10,j=0;s<B-3;s+=25,j++)if(s>A+3&&Math.abs(s-q.es-50)>5&&Math.abs(s-q.es-100)>5)name(s,f-sg*.07,2.55,2.2,sg);
      for(const u of[22,65.5,78,128]){const s=q.es+u;if(s>=a+2&&s<b-2)poster(q,i,s,f-sg*.06,sg,1.55,L)}
      if(q.es+72>=a&&q.es+72<b)extra(q,q.es+72,f-sg*1,L)}}
  // Schilder und Plakate an der Gleiswand
  if(q.k==='m')for(let s=Math.ceil(A/25)*25;s<B-3;s+=25)if(s>A+3)for(const[x,g]of[[h[0]-.08,1],[h[1]+.08,-1]]){lay(TX.w,L*.6,0);col(36,40,44);box(s,2.42,Math.min(x,x+g*.06),Math.max(x,x+g*.06),2.44,2.98);lay(TX.ST+i,L,0,.7);col(255,255,255);sign(s,x-g*.01,2.49,2.32,.435,[0,.002,1,.186],g);if(s+10<b)poster(q,i,s+9,x,g,1.2,L)}
  const hs=q.stop+1.6;if(q.nb&&hs>=a&&hs<b)hsign(hs,nbT(q).find(z=>z.d>0).x-2.05,.9,0,1.03);if(hs>=a&&hs<b)hsign(hs,q.k==='m'?-2.05:2.05,.9,0,1.03)}
function poster(q,i,s,x,g,y,L){for(let k=0;k<2;k++){const S=s+g*(k*1.6-.8),n=(k+(Math.round((s-q.es)/25)))%3/3;lay(TX.w,L*.7,0);col(46,50,54);box(S,1.4,Math.min(x,x+g*.05),Math.max(x,x+g*.05),y+.14,y+1.56);lay(TX.ST+i,L,0,.45);col(255,255,255);sign(S,x-g*.01,y+.19,1.3,1.32,[n+.008,.692,n+.326,.996],g)}}

/* Tunnel des zweiten Gleispaars an beiden Enden des Hauptbahnhofs */
function nbTun(q,a0,b0){for(const[p0,p1,E]of[[q.es-40,q.es+15,-1],[q.es+145,q.es+200,1]]){const a=Math.max(a0,p0),b=Math.min(b0,p1);if(b<=a)continue;for(const{x}of nbT(q)){const Lf=lamp;lay(TX.con,.2,0);col(204,200,190);sweep([[x-2.02,-.4,.6],[x-2.02,4.5,.8],[x+2.02,4.5,.8],[x+2.02,-.4,.6]],a,b,5,5,4.9,Lf);col(96,92,88);sweep([[x-2.02,-.38],[x+2.02,-.38]],a,b,5,4,4,Lf);track(a,b,()=>x,true,Lf);
    for(let s=Math.ceil(a/20)*20;s<b-1;s+=20)if(s-1>a)TL(x+(x>0?1.96:-1.9),2.95)(s);const e=E<0?p0:p1;if(e===a||e===b){lay(TX.w,0,0);col(4,5,6);const F=fr(e-E*.05);quad(pt(F,x-2.02,4.5),pt(F,x+2.02,4.5),pt(F,x+2.02,-.4),pt(F,x-2.02,-.4))}}}}
/* ───── Tunnelformen ───── */
const arch=(x0,x1,y0,rise,n,J)=>s=>{const o=[[x0,-.4,.6]];for(let i=0;i<=n;i++){const a=i/n*Math.PI,j=J&&i?J*jit(s,i):0;o.push([(x0+x1)/2+(x0-x1)/2*Math.cos(a)*(1+j*.1),y0+Math.sin(a)*rise+j,i%n?1:.9])}o.push([x1,-.4,.6]);return o};
const dbl=s=>opp(s)>=DIV,shp=(t,s)=>{const o=opp(s),J=t===7?.2:0;return dbl(s)?[arch(2.2,o-2.2,t===7?3.1:2.7,t===7?2.4:2.9,10,J)(s)]:[arch(2.2,-2,2.8,1.9,8,J)(s),arch(o+2,o-2.2,2.8,1.9,8,J)(s)]};
/* Ausstattung an der Tunnelwand: Kabel, Laufsteg, Schilder, Türen */
function fittings(s,e,x,Lf,ci){lay(TX.w,.2,0);for(const[y,h,c]of[[1.35,.06,[34,36,38]],[1.5,.05,[54,40,34]],[1.62,.06,[34,36,38]],[1.74,.04,[120,60,30]]]){col(c);sweep([[x-.04,y],[x-.12,y+h/2],[x-.04,y+h]],s,e,5,4,4,Lf)}col(130,134,134);for(let u=Math.ceil(s/5)*5;u<e;u+=5)box(u,.06,x-.16,x,1.28,1.84);
  lay(TX.con,.2,0);col(168,166,160);sweep([[x-.52,-.38,.5],[x-.52,-.06],[x,-.06,.7]],s,e,5,4,4,Lf);lay(TX.w,.2,0);col(222,180,46);sweep([[x-.52,-.055],[x-.44,-.055]],s,e,5,4,4,Lf);
  for(let u=Math.ceil(s/50)*50;u<e;u+=50){const k=u/50|0,X=x-.02;if(u+3>e||u+1<s)continue;lay(TX.atl,.5,0,.85);col(255,255,255);sign(u+1,X-.02,2.15,.42,.42,'exit',1);sign(u+1.44,X-.02,2.15,.42,.42,k%2?'→':'←',1);lay(TX.atl,.5,0,.2);
    if(k%2===0){const n=String((u/100|0)%1000).padStart(2,'0');[...n].forEach((d,i)=>sign(u+2.3-i*.3,X,2.1,.3,.42,d,1))}else{sign(u+2.4,X,2.05,.36,.36,k%4===1?'phone':'fire',1);lay(TX.w,.4,0);col(k%4===1?[40,110,190]:[190,40,30]);box(u+2.4,.45,X-.2,X,1.95-.0,2.02)}}
  for(let u=Math.ceil(s/150)*150+12;u<e;u+=150)if(u-1.2>=s&&u+1.2<e){lay(TX.metal,.4,0);col(96,128,116);quad(P(u+.5,x-.03,2),P(u-.5,x-.03,2),P(u-.5,x-.03,-.05),P(u+.5,x-.03,-.05),0,0,.25,.5);lay(TX.w,.4,0);col(230,190,50);for(const d of[-.56,.56])box(u+d,.1,x-.05,x,-.05,2.1);lay(TX.w,1,0,1);col(90,255,150);box(u,.3,x-.1,x,2.14,2.24)}}
const TL=(x,y)=>(u,E=[255,244,214])=>{lay(TX.w,1,0,1);col(E);box(u,1.3,x-.06,x+.06,y,y+.14);lay(TX.w,.5,0);col(70,74,76);box(u,1.5,x-.1,x+.1,y+.14,y+.2)};
/* ───── Verzweigung mit Weichen und Überwerfungsbauwerk ───── */
function wallHoles(s,z,y,ho,X){const zs=[...new Set([...z,...ho.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=z[0]&&v<=z[1]).sort((a,b)=>a-b),ys=[...new Set([...y,...ho.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=y[0]&&v<=y[1]).sort((a,b)=>a-b),F=fr(s);for(let i=0;i<zs.length-1;i++)for(let j=0;j<ys.length-1;j++){const m=(zs[i]+zs[i+1])/2,n=(ys[j]+ys[j+1])/2;if(ho.some(h=>m>h[0]&&m<h[1]&&n>h[2]&&n<h[3]))continue;quad(pt(F,X(zs[i]),ys[j+1]),pt(F,X(zs[i+1]),ys[j+1]),pt(F,X(zs[i+1]),ys[j]),pt(F,X(zs[i]),ys[j]),zs[i]/4,-ys[j+1]/4,zs[i+1]/4,-ys[j]/4)}}
const jzl=(j,w)=>LEV(j)?-4.3:-(4.3+4.7*S01(6,66,w)),jzr=(j,w)=>OWN(j)?4.3+4.6*S01(0,52,w)+4.2*S01(160,280,w):j.v==='x'?4.3+4.6*S01(6,72,w)+4.2*S01(66,160,w):4.3+4.7*S01(4,64,w)+2.2*S01(j.JL-140,j.JL-12,w);
const jyc=(j,w)=>j.v==='b'?4.5+6.1*S01(30,180,w)*(1-S01(350,486,w)):j.v==='o'?4.5+6.1*S01(24,170,w):4.5+1.3*S01(4,60,w);
// ruft f für jeden Abschnitt von a bis b auf, in dem ok gilt (auf 0,5 m genau)
function spans(a,b,ok,f){let e=null;for(let s=a;s<=b+1e-6;s+=.5){const k=ok(s);if(k&&e===null)e=s;if(e!==null&&(!k||s>=b-1e-6)){const z=k?b:s-.5;if(z>e)f(e,z);e=null}}}
function junction(j,a,b){const X=Z=>jx(j,Z),w=s=>jw(j,s),L=.4,Lf=s=>.3+.16*Math.cos(s/10*6.2832),big=j.v==='o'||j.v==='b',own=OWN(j),hO=s=>-base(s),cw=[206,204,196];
  const nX=s=>X(jN(j,w(s))),fX=s=>X(jF(j,w(s))),fY=s=>jY(j,w(s)),zl=s=>jzl(j,w(s)),zr=s=>jzr(j,w(s)),yc=s=>jyc(j,w(s)),fb=s=>j.v==='u'?fY(s)-.4:-.4;
  const rise=s=>(yc(s)-4.5)*.2;
  lay(TX.con,L,0);col(cw);for(const[z,g]of[[zl,fb],[zr,()=>-.4]])sweep(s=>[[X(z(s)),g(s),.55],[X(z(s)),g(s)+1,1],[X(z(s)),yc(s),.8]],a,b,5,5,4.9,Lf);
  col(178,176,170);sweep(s=>{const p=[],l=zl(s),r=zr(s),y=yc(s),n=big?8:2;for(let i=0;i<=n;i++)p.push([X(mix(l,r,i/n)),y+rise(s)*Math.sin(i/n*Math.PI),i%n?1:.7]);return p},a,b,5,5,5,Lf);
  lay(TX.con,L*.9,0);col(104,100,95);
  if(j.v==='u'){sweep(s=>[[X(-4.55),-.38,.7],[X(zr(s)),-.38,.7]],a,b,5,4,4,Lf);sweep(s=>[[X(zl(s)),fY(s)-.4,.6],[X(-4.55),fY(s)-.4,.6]],a,b,5,4,4,Lf);col(cw);sweep(s=>w(s)>60?[[X(-4.55),fY(s)-.4,.5],[X(-4.55),.55]]:[[X(-4.55),-.4],[X(-4.55),-.39]],a,b,5,5,5,Lf);lay(TX.w,L*1.4,0);col(230,186,50);sweep(s=>{const y=w(s)>60?1:-.39;return[[X(-4.55)-.03,y],[X(-4.55)-.03,y+.07],[X(-4.55)+.03,y+.07]]},a,b,5,4,4,Lf);for(let s=Math.ceil(a/2.5)*2.5;s<b;s+=2.5)if(w(s)>62)box(s,.05,X(-4.55)-.02,X(-4.55)+.02,.55,1.04)}
  else if(j.v==='t'){const cv=s=>Math.abs(w(s)-265)<=46,op=s=>hO(s)<-.12;for(const[p,q]of[[zl,()=>-.1],[()=>4.2,zr]])sweep(s=>[[X(p(s)),-.38,.7],[X(q(s)),-.38,.7]],a,b,5,4,4,Lf);
    spans(a,b,s=>!op(s),(e,f)=>sweep([[-2.2,-.38],[2.1,-.38]],e,f,5,4,4,Lf));
    spans(a,b,op,(e,f)=>{lay(TX.con,L*.6,0);col(120,116,110);sweep(s=>[[-2,hO(s)-.38,.6],[2,hO(s)-.38,.6]],e,f,5,4,4,Lf);lay(TX.con,L,0);col(cw);for(const g of[-1,1])sweep(s=>[[g*2,hO(s)-.4,.6],[g*2,Math.min(hO(s)+1,-.4)],[g*2,-.36,1.1]],e,f,5,5,5,Lf);lay(TX.w,L*1.2,0);col(HX(W.L.c));for(const g of[-1,1])spans(e,f,s=>hO(s)<-3.2,(m,n)=>sweep(s=>[[g*1.98,hO(s)+2.45],[g*1.98,hO(s)+2.6]],m,n,5,4,4,Lf))});
    spans(a,b,s=>op(s)&&!cv(s),(e,f)=>{lay(TX.con,L*1.1,0);col(196,192,182);for(const g of[-1,1])sweep([[g*2,-.4],[g*2,.35],[g*2.2,.35],[g*2.2,-.4]],e,f,5,5,5,Lf);lay(TX.w,L*1.4,0);col(232,190,56);for(const g of[-1,1])sweep([[g*2.08,.95],[g*2.08,1.03]],e,f,5,4,4,Lf);for(let s=Math.ceil(e/2.5)*2.5;s<f;s+=2.5)for(const g of[-1,1])box(s,.05,g*2.08-.025,g*2.08+.025,.35,.98)});
    spans(a,b,cv,(e,f)=>{lay(TX.con,L*.9,0);col(104,100,95);sweep([[-2.2,-.38],[2.2,-.38]],e,f,5,4,4,Lf);col(170,166,158);sweep([[-2,-.74,.7],[0,-.74],[2,-.74,.7]],e,f,5,5,5,Lf);for(let s=Math.ceil(e/5)*5;s<f;s+=5){lay(TX.w,1,0,1);col(255,240,206);const h=hO(s)+3.1;for(const g of[-1,1])box(s,.9,g*1.94-.04,g*1.94+.04,h,h+.14)}});
    for(const W0 of[219,311]){const s=js(j,W0);if(s>=a+.3&&s<b-.3){lay(TX.con,L*1.3,0);col(214,210,200);box(s,.5,-2.2,2.2,-.78,.35);lay(TX.w,L*1.4,0);col(232,190,56);box(s,.06,-2.1,2.1,.95,1.03);for(const x of[-1.4,0,1.4])box(s,.05,x-.025,x+.025,.35,.98);lay(TX.atl,L*1.4,0,.15);col(255,255,255);for(let k=-3;k<=3;k++)sign(s-.27,k*.56,-.5,.56,.5,'warn')}}}
  else sweep(s=>[[X(zl(s)),-.38,.7],[X(0),-.38],[X(zr(s)),-.38,.7]],a,b,5,4,4,Lf);
  lay(TX.w,L*1.25,0);for(const[z,g,c]of[[zr,-1,HX(j.o[0].c)],[zl,1,HX(j.me[0].c)]]){col(c);sweep(s=>[[X(z(s)+g*.02),2.45],[X(z(s)+g*.02),2.72]],a,b,5,4,4,Lf)}
  // Gleise und Weichen
  lay(TX.w,L,0);track(a,b,zero,true,Lf,0,0,own?hO:zero);track(a,b,opp,true,Lf);track(a,b,nX,true,Lf,1,.015);track(a,b,fX,true,Lf,1,.02,fY);
  if(big)spans(a,b,s=>(own?hO(s):fY(s))>.12,(a,b)=>{const D=()=>true,fY=own?hO:s=>jY(j,w(s)),fX=own?zero:s=>X(jF(j,w(s)));lay(TX.con,L*1.1,0);col(196,192,182);
    sweep(s=>{const y=fY(s),x=fX(s),bt=y<4.6?-.4:y-1.15;return D(s)?[[x-2,bt,.5],[x-2,y-.3],[x-2,y+.45],[x-1.75,y+.45],[x-1.75,y-.35]]:[[x-1.7,-.38],[x-1.7,-.38],[x-1.7,-.38],[x-1.7,-.38],[x-1.7,-.38]]},a,b,5,5,5,Lf);sweep(s=>{const y=fY(s),x=fX(s),bt=y<4.6?-.4:y-1.15;return D(s)?[[x+2,bt,.5],[x+2,y-.3],[x+2,y+.45],[x+1.75,y+.45],[x+1.75,y-.35]]:[[x+1.7,-.38],[x+1.7,-.38],[x+1.7,-.38],[x+1.7,-.38],[x+1.7,-.38]]},a,b,5,5,5,Lf);
    lay(TX.con,L*.55,0);col(168,164,156);sweep(s=>{const y=fY(s),x=fX(s);return y>=4.6?[[x-2,y-1.15],[x+2,y-1.15]]:[[x-1.7,-.38],[x+1.7,-.38]]},a,b,5,5,5,Lf);sweep(s=>{const y=fY(s),x=fX(s);return D(s)?[[x-1.75,y-.36],[x+1.75,y-.36]]:[[x-1.7,-.38],[x+1.7,-.38]]},a,b,5,5,5,Lf);
    // Geländer, Portalrahmen und Querträger unter der Brücke
    lay(TX.w,L*1.3,0);col(232,190,56);spans(a,b,s=>fY(s)>1,(e,f)=>{for(const d of[-1.88,1.88])sweep(s=>[[fX(s)+d,fY(s)+1.05],[fX(s)+d,fY(s)+1.12]],e,f,5,4,4,Lf)});for(let s=Math.ceil(a/2.5)*2.5;s<b;s+=2.5)if(fY(s)>1)for(const d of[-1.88,1.88])box(s,.05,fX(s)+d-.025,fX(s)+d+.025,fY(s)+.45,fY(s)+1.1);
    if(own)for(let s=Math.ceil(a/20)*20;s<b;s+=20){if(fY(s)<5.35||s+.6>b||s-.6<a)continue;const m=(X(jF(j,w(s)))+nX(s))/2,t=fY(s)-1.15;lay(TX.con,L*1.1,0);col(188,184,174);box(s,1,X(zl(s)),Math.max(m+.3,2),t-.45,t);box(s,1,m-.3,m+.3,-.4,t-.4);lay(TX.atl,L,0,.1);col(255,255,255);sign(s-.52,m,1,.55,.55,'warn')}
    else for(let s=Math.ceil(a/20)*20;s<b;s+=20){const W0=w(s);if(W0>186&&W0<j.JL-6&&s+.6<b){const zc=jF(j,W0);lay(TX.con,L*1.1,0);col(188,184,174);const l=Math.min(-4.75,zc-2.2),r=Math.max(4.75,zc+2.2),q=(z0,z1,y0,y1)=>box(s,1,Math.min(X(z0),X(z1)),Math.max(X(z0),X(z1)),y0,y1);q(l,r,3.95,4.56);q(l-.35,l+.35,-.4,4);q(4.45,5.05,-.4,4);if(r>5.2&&jN(j,W0)+1.7<r-.3)q(r-.6,r,-.4,4);lay(TX.atl,L,0,.1);col(255,255,255);for(const z of[-4.75,4.75])sign(s-.52*1,X(z),1,.55,.55,'warn')}}})
  // Rippen, Strahler, Leuchten
  for(let s=Math.ceil(a/10)*10;s<b;s+=10){const u=w(s),l=zl(s),r=zr(s),y=yc(s);if(s-.3<a||s+.8>b)continue;lay(TX.con,L*1.15,0);col(222,220,212);for(const[z,g,bt]of[[l,1,fb(s)],[r,-1,-.4]])box(s,.5,Math.min(X(z),X(z+g*.35)),Math.max(X(z),X(z+g*.35)),bt,y);if(big&&s%20===0){const n=8;for(let k=0;k<n;k++){const A=mix(l,r,k/n),B=mix(l,r,(k+1)/n),ya=y+rise(s)*Math.sin(k/n*Math.PI)-.3,yb=y+rise(s)*Math.sin((k+1)/n*Math.PI)-.3;quad(P(s-.25,X(A),ya),P(s+.25,X(A),ya),P(s+.25,X(B),yb),P(s-.25,X(B),yb));quad(P(s-.25,X(A),ya),P(s-.25,X(B),yb),P(s-.25,X(B),yb+.4),P(s-.25,X(A),ya+.4))}}
    if(s%20===0)for(const[z,g]of[[l,1],[r,-1]]){lay(TX.w,1,0,1);col(255,246,222);const X0=X(z+g*.4),yy=y>7?6.4:3.2;box(s+.5,.9,X0-.08,X0+.08,yy,yy+.22);if(big&&u>120){col(255,214,150);box(s+.5,.5,X(z+g*.4)-.1,X(z+g*.4)+.1,9,9.25)}}}
  // Weichenantriebe, Weichenlaternen, Merkpfähle
  for(const[W1,x]of[[14,nX],[OWN(j)?200:16,fX]]){const s=js(j,W1);if(s>=a+1&&s<b-1){lay(TX.metal,L*1.3,0);col(214,170,60);box(s,.9,x(s)+1.05,x(s)+1.5,-.3,.02);lay(TX.w,L,0);col(170,172,170);box(s,.06,x(s)-.75,x(s)+1.1,-.13,-.07);lay(TX.w,1,0,1);col(140,190,255);box(s+.6,.1,x(s)+1.2,x(s)+1.34,.02,.2)}}
  // Richtungstafeln vor der Weiche
  if(j.dU>0){const s=js(j,3);if(s>=a&&s<b){const y=3.72,pa=(x,ids,ar)=>{const l=[...ids.map(q=>q.id==='*'?'*':q.id),ar],w0=l.length*.5;lay(TX.w,.6,0);col(16,34,70);box(s+.06,.08,x-w0/2-.05,x+w0/2+.05,y-.05,y+.55);l.forEach((k,i)=>{lay(TX.atl,1,0,.9);col(255,255,255);sign(s,x-w0/2+.25+i*.5,y,.5,.5,k)})};const me=j.me.map(q=>q.id),ot=j.o.map(q=>q.id),t=j.sg*1;pa(t>0?-1.1:.2,j.me,j.dv?(t>0?'←':'→'):'↑');pa(t>0?.75:-1.65,j.o,j.dv?'↑':t>0?'→':'←')}}
  // Stirnwand mit Öffnungen
  const E=js(j,j.JL);if(E===a||E===b){const n=jN(j,j.JL),f=jF(j,j.JL),y=jY(j,j.JL);lay(TX.con,L,0);col(196,194,186);const ho=[[-4.3,4.3,-.4,4.5]];if(LEV(j))ho.push([4.5,13.1,-.4,4.5]);else ho.push([n-2.2,n+2.2,-.4,4.5],[f-2.2,f+2.2,y-.4,y+4.4]);wallHoles(E-j.dU*.02,[jzl(j,j.JL),jzr(j,j.JL)],[Math.min(-.4,y-.4),jyc(j,j.JL)+rise(E)+.1],ho,X);if(big){lay(TX.w,1,0,.7);col(255,220,150);const F=fr(E-j.dU*.05);for(const h of ho)for(const z of[h[0]+.1,h[1]-.1])quad(pt(F,X(z-.05),h[3]),pt(F,X(z+.05),h[3]),pt(F,X(z+.05),h[3]-1),pt(F,X(z-.05),h[3]-1))}}}
/* Die abzweigenden Tunnel laufen hinter der Stirnwand noch ein Stück weiter */
function stubs(j,a0,b0){const p=j.dU>0?[j.s1,j.s1+55]:[j.s0-55,j.s0],a=Math.max(a0,p[0]),b=Math.min(b0,p[1]);if(b<=a)return;const X=Z=>jx(j,Z),w=s=>jw(j,s),nX=s=>X(jN(j,w(s))),fX=s=>X(jF(j,w(s))),fY=s=>jY(j,w(s)),Lf=lamp,H0=()=>0,bx=(l,r,y)=>{lay(TX.con,.2,0);col(200,196,188);sweep(s=>[[l(s),y(s)-.4,.6],[l(s),y(s)+4.4,.8],[r(s),y(s)+4.4,.8],[r(s),y(s)-.4,.6]],a,b,5,5,4.9,Lf);col(92,90,86);sweep(s=>[[l(s),y(s)-.38],[r(s),y(s)-.38]],a,b,5,4,4,Lf)};
  if(LEV(j))bx(s=>X(jF(j,w(s))-2.1),s=>X(jN(j,w(s))+2.3),H0);else{bx(s=>nX(s)-2.2,s=>nX(s)+2.2,H0);bx(s=>fX(s)-2.2,s=>fX(s)+2.2,fY)}
  track(a,b,nX,true,Lf,1);track(a,b,fX,true,Lf,1,.02,fY);for(let s=Math.ceil(a/20)*20;s<b-1;s+=20)if(s-1>a){TL(nX(s)-2.1,2.6)(s);TL(fX(s)+2.1,fY(s)+2.6)(s)}
  const E=j.dU>0?p[1]:p[0];if(E===a||E===b){lay(TX.w,0,0);col(4,5,6);const F=fr(E-j.dU*.05);for(const[x,y]of[[nX(E),0],[fX(E),fY(E)]])quad(pt(F,x-2.6,y+4.6),pt(F,x+2.6,y+4.6),pt(F,x+2.6,y-.6),pt(F,x-2.6,y-.6))}}

function build(ci){const a=ci*50,b=Math.min(W.N,a+50),f=fr(a);ox=f.x;oy=f.y;oz=f.z;nv=0;let s=a;const J=W.jn.find(j=>a<j.s1&&b>j.s0);
  while(s<b){const t=W.T[s];let e=s+1;const j0=t===5?W.jn.find(j=>s>=j.s0&&s<j.s1):null;while(e<b&&W.T[e]===t&&!(j0&&e>=j0.s1))e++;const Lf=lamp,o0=opp(s);
    if(t===0||t===6||t===7){const wc=[[210,206,196],[186,194,198],[204,196,178],[196,204,196]][W.col[s]],br=t===6?mulc(wc,.78):t===7?[176,166,152]:wc,tx=t===6?TX.brick:t===7?TX.rock:TX.con;
      for(let x=s;x<e;){const st=t===7?2.5:5,y=Math.min(e,(Math.floor(x/st+1e-6)+1)*st),A=opp(x)<DIV,B=opp(y)<DIV;lay(tx,.2,0);col(br);
        if(t===0)sweep(rect,x,y,5,5,4.9,Lf);else if(A===B){const P0=shp(t,x),P1=shp(t,y);P0.forEach((p,k)=>sweep(z=>z===x?p:P1[k],x,y,st,t===6?2.6:6,t===6?2.6:6,Lf))}else{const z0=A?y:x,o=opp(z0),q=arch(2.2,o-2.2,2.8,2.9,10)(z0);sweep(q,x,y,5,4,4,Lf)}
        if(A&&B){if(t===0){lay(TX.con,.2,0);col(br);sweep([[-2,-.4,.6],[-2,1],[-2,4.5,.7]],x,y,5,5,4.9,Lf);sweep(z=>[[opp(z)+2,-.4,.6],[opp(z)+2,1],[opp(z)+2,4.5,.7]],x,y,5,5,4.9,Lf)}}
        else if(A!==B){const z=A?x:y,o=opp(z),h=t?6.2:4.5;lay(tx,lamp(z)+.1,0);col(br);vq(fr(z),[[-2,-.4],[-2,h],[o+2,h],[o+2,-.4]],1)}
        x=y}
      lay(TX.con,.2,0);col(96,92,88);sweep(x=>[[2.2,-.38,.7],[at(W.OF,x)/2,-.38],[at(W.OF,x)-2.2,-.38,.7]],s,e,5,4,4,Lf);track(s,e,zero,true,Lf);track(s,e,opp,true,Lf);fittings(s,e,2.2,Lf,ci);
      lay(TX.w,.2,0);if(t===0){const lc=HX((W.ed.find(q=>s<q.b)||W.ed[W.ed.length-1]).L.c,.75);col(lc);sweep([[2.185,2.72],[2.185,2.8]],s,e,5,4,4,Lf);col(96,100,102);for(const y of[4.18,4.3])sweep([[2.05,y],[1.98,y+.04],[2.05,y+.08]],s,e,5,4,4,Lf);
        // Rohrleitung und Unterzüge
        col(142,70,52);sweep(z=>{const o=opp(z)-2.2;return[[o+.1,3.6],[o+.3,3.6],[o+.3,3.8],[o+.1,3.8]]},s,e,5,4,4,Lf);for(let x=Math.ceil(s/10)*10;x<e;x+=10)if(x-.3>=s&&x+.3<e&&W.col[s]<3){lay(TX.con,lamp(x),0);col(mulc(br,1.05));const o=opp(x);if(o<DIV){box(x,.4,-2,2.2,4.25,4.5);box(x,.4,o-2.2,o+2,4.25,4.5)}else box(x,.4,o-2.2,2.2,4.2,4.5)}}
      else if(t===6)for(let x=Math.ceil(s/10)*10;x<e;x+=10){if(x-.4<s||x+.4>e)continue;lay(TX.con,lamp(x)*1.2,0);col(214,204,182);for(const p of shp(6,x))for(let k=0;k<p.length-1;k++){const u=p[k],v=p[k+1],m=(p[0][0]+p[p.length-1][0])/2,g=q=>[mix(q[0],m,.04),q[1]-(q[1]>0?.14:0)],A=g(u),B=g(v);quad(P(x-.3,...A),P(x+.3,...A),P(x+.3,...B),P(x-.3,...B));quad(P(x-.3,...A),P(x-.3,...B),P(x-.3,v[0],v[1]),P(x-.3,u[0],u[1]))}}
      else for(let x=Math.ceil(s/2.5)*2.5;x<e;x+=2.5){lay(TX.w,lamp(x)*1.4,0);col(120,122,124);const o=opp(x);for(const y of[2.4,3.1])box(x,.1,2.02,2.1,y,y+.1)}
      for(let x=Math.ceil(s/20)*20;x<e;x+=20)if(x-1>=s&&x+1<e){const warm=t===6?[255,214,150]:t===7?[232,240,255]:W.col[s]%2?[236,244,255]:[255,244,214];TL(2.04,2.95)(x,warm);TL(opp(x)-2.04,2.95)(x,warm)}
      for(let x=Math.ceil(s/5)*5;x<e;x+=5){const o=opp(x);if(x-.3<s||x+.3>e||t)continue;if(-o<4.5&&W.col[x]===1){lay(TX.con,lamp(x)*1.1,0);col(225,222,212);box(x,.45,o/2-.17,o/2+.17,-.38,4.5)}}
      // Strahlventilator
      if(t===0)zellen(s,e,(k,S)=>{const x=S(25);if(k%4!==1||x-3<s||x+3>e||!dbl(x))return;const m=opp(x)/2;lay(TX.metal,.5,0);lay(TX.w,.4,0);col(150,156,160);tube(P(x-1.6,m,3.9),P(x+1.6,m,3.9),.42,.42);col(20,22,24);tube(P(x-1.7,m,3.9),P(x-1.62,m,3.9),.3,.44)})}
    else if(twin(t)){const sea=t===8;for(const[o,sg]of[[zero,1],[opp,-1]]){const RP=z=>ring.map(p=>[p[0]+o(z),p[1]]);
        if(!sea){lay(TX.tub,.2,0);col([[196,196,190],[184,192,196],[200,192,178],[190,198,190]][W.col[s]]);sweep(z=>RP(z).map((p,i)=>[...p,i<2||i>16?.6:1]),s,e,5,3,4,Lf)}
        else{lay(TX.metal,.3,0);col(168,176,178);sweep(z=>RP(z).map((p,i)=>[...p,i<2||i>16?.6:1]),s,e,5,3,4,Lf);lay(TX.metal,.4,0);for(let x=Math.ceil(s/5)*5;x<e;x+=5){if(x+.2>e)continue;col(196,204,206);const p=RP(x);for(let k=4;k<14;k++){const q=p[k],v=p[k+1],m=o(x),g=u=>[mix(u[0],m,.05),mix(u[1],1.75,.05)];quad(P(x,...g(q)),P(x+.16,...g(q)),P(x+.16,...g(v)),P(x,...g(v)))}}}
        lay(TX.con,.2,0);col(92,90,86);sweep(z=>[[o(z)+1.9,-.38],[o(z)-1.9,-.38]],s,e,5,4,4,Lf);track(s,e,o,true,Lf);lay(TX.con,.2,0);col(170,168,160);sweep(z=>[[o(z)+sg*1.75,-.38],[o(z)+sg*1.75,.3],[o(z)+sg*2.6,.3]],s,e,5,4,4,Lf);lay(TX.w,.2,0);col(226,184,50);sweep(z=>[[o(z)+sg*1.75,.305],[o(z)+sg*1.84,.305]],s,e,5,4,4,Lf);for(const[y,c]of[[1.2,[36,38,40]],[1.38,[70,46,34]],[1.55,[36,38,40]]]){col(c);sweep(z=>[[o(z)+sg*2.88,y],[o(z)+sg*2.78,y+.04],[o(z)+sg*2.88,y+.09]],s,e,5,4,4,Lf)}
        for(let x=Math.ceil(s/20)*20;x<e;x+=20)if(x-1>=s&&x+1<e)TL(o(x)-sg*2.56,2.75)(x)}
      for(let x=Math.ceil(s/50)*50;x<e;x+=50)if(x+2<e){lay(TX.atl,.5,0,.85);col(255,255,255);sign(x+1,2.74,1.9,.4,.4,'exit',1);sign(x+1.42,2.74,1.9,.4,.4,(x/50|0)%2?'→':'←',1)}}
    else if(t===5){YB=1;junction(j0,s,e);YB=0}
    else if(t===2)openRun(s,e);
    else if(t===4)yard(s,e);
    else station(W.st[stAt(s)]||W.st[0],s,e);
    for(const x of[s,e]){if(x===s&&s===a&&W.T[Math.max(0,s-1)]===t||x===e&&(e>=W.N||W.T[e]===t))continue;const other=W.T[x===s?Math.max(0,s-1):e],O=other===2?1:0;if(t===5||other===5||t===2)continue;const hq=other===3?W.st[stAt(x===s?x-1:x)]:null;PH=O?7.4:12;if(hq){lay(wallTX(hq),.8,0);col(pale(hq.c,.25))}else{lay(TX.con,.12,O);col(205,202,194)}
      const o=opp(x);
      if(t===0&&hq?.nb){lay(wallTX(hq),.8,0);col(pale(hq.c,.25));const H=hall(hq);wallHoles(x,[H[1]-.3,H[0]+.3],[-.6,9],[[-2,2.2,-.4,4.5],[o-2.2,o+2,-.4,4.5],...nbT(hq).map(z=>[z.x-2.02,z.x+2.02,-.4,4.5])],Z=>Z)}
      else if(t===0){plate(x,rect(x));if(hq&&o<DIV)vq(fr(x),[[-2,-.4],[-2,4.6],[o+2,4.6],[o+2,-.4]],1)}
      if(t===6||t===7){const p=shp(t,x);if(p.length<2)plate(x,p[0]);else{plate(x,p[0],0,o/2,16);plate(x,p[1],o,-24,o/2)}}
      if(twin(t)){const m=o/2;plate(x,bore(0),0,m,16);plate(x,bore(o),o,-24,m)}
      if(t===4){lay(TX.con,.12,0);col(205,202,194);plate(x,YP)}
      if(t===3){const q=W.st[stAt(s)]||W.st[0];if(RISE[q.q.d]){lay(TX.con,.35,0);col(190,186,178);const p=ceilPts(q,x),F=fr(x);for(let i=0;i<p.length-1;i++)vq(F,[p[i],p[i+1],[p[i+1][0],9],[p[i][0],9]],1)}}
      if(hq){const F=fr(x+(x===s?-1:1)*-.04*(x===s?-1:1)*0);lay(TX.atl,.9,0,.1);col(255,255,255);const S=x+(x===s?-.03:-.03);if(x===s)for(let k=0;k<5;k++)sign(S,1.98,.2+k*.5,.3,.5,'warn')}
      if(O){lay(TX.gra,0,1);col(snow()?[250,252,255]:[118,146,74]);const d=x===e?-1:1,F=fr(x),G=fr(x+d*50);quad(pt(F,-170,16),pt(F,-24,7.3),pt(G,-24,8),pt(G,-170,16),0,0,18,6);quad(pt(F,-24,7.3),pt(F,16,7.3),pt(G,16,8),pt(G,-24,8),0,0,5,6);quad(pt(F,16,7.3),pt(F,170,16),pt(G,170,16),pt(G,16,8),0,0,18,6);const q=abschn(x),r=rng(q.E.i*131+Math.round((q.fw?x-q.ca:q.cb-x)/5)),m=X=>q.fw?X:-4.2-X;for(let i=0;i<14;i++)tree(x+d*(4+r()*40),m(-40+r()*76),7.4,5+r()*7,r);for(let i=0;i<5;i++)house(x+d*(40+r()*10),m(-60+i*26),8,r)}}
    s=e}
  for(const j of W.jn)stubs(j,a,b);for(const q of W.st)if(q.nb&&a<q.es+200&&b>q.es-40)nbTun(q,a,b);
  // Signalträger und Geschwindigkeitstafeln
  for(const g of W.sg)if(g.s>=a&&g.s<b){const O=W.T[g.s]===2?1:0;lay(TX.w,.3,O);col(20,22,23);const X=O?2.35:1.86;box(g.s+.15,.22,X-.2,X+.2,2.05,3.12);col(220,222,220);for(const[x0,x1,y0,y1]of[[-.23,-.2,2.02,3.15],[.2,.23,2.02,3.15],[-.23,.23,3.12,3.15],[-.23,.23,2.02,2.05]])box(g.s+.05,.03,X+x0,X+x1,y0,y1);for(const y of[2.88,2.57,2.26]){col(12,13,14);box(g.s-.04,.12,X-.13,X+.13,y+.12,y+.15)}col(110,114,116);const M=O||W.T[g.s]===4||W.T[g.s]===5;if(M){lay(TX.w,.75,O);box(g.s+.2,.1,X-.05,X+.05,-.4,3.1);col(92,96,98);box(g.s+.2,.34,X-.17,X+.17,-.4,W.T[g.s]===4?.42:-.2)}else{col(92,96,98);for(const y of[2.2,2.95])box(g.s+.2,.05,X+.1,X+.62,y-.03,y+.03)}}
  for(let x=Math.max(1,a);x<b;x++)if(W.V[x]!==W.V[x-1]&&W.T[x]!==3){const O=W.T[x]===2?1:0,X=twin(W.T[x])?2.35:1.9,k=String(W.V[x]);if(!ATL.includes(k))continue;lay(TX.atl,.8,O,.35);col(255,255,255);sign(x,X,1.45,.5,.5,k);lay(TX.w,.3,O);col(70,74,76);if(O||W.T[x]===4||W.T[Math.max(0,x-1)]===4)box(x+.06,.06,X-.03,X+.03,-.4,1.45)}
  const m=mesh();m.t=W.T[a];m.a=a;return m}
