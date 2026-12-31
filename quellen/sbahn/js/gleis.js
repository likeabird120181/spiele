'use strict';
/* ───── Gleise, Oberleitung, Tunnel, Brücken ───── */
const SEG=240,SWL=.6;
const mw=(w,h,r,c)=>[w,h,r,c];
// Zweigtrasse kurz hinter dem Abzweig: Entfernung k vom Weichenanfang oder null
const zweig=(c,s)=>{const w=WEI.find(w=>w.c===c);if(!w)return null;const k=w.d<0?c.N-s:s;return k<WL?{w,k}:null};
// Weichenbereiche, die in [a,b] der Stammtrasse liegen
const weichen=(c,a,b)=>WEI.filter(w=>w.h===c&&(w.c?Math.max(a,Math.min(w.sM(0),w.sM(WL)))<Math.min(b,Math.max(w.sM(0),w.sM(WL))):Math.max(a,w.a)<Math.min(b,w.b)));
// Seitenlagen der Zweiggleise bei s der Stammtrasse
const zlage=(w,s)=>{if(w.c){const k=(s-w.sM(0))*w.d;return k<0||k>WL?[]:[an(w.R[-1],k),an(w.R[1],k)]}return s<w.a||s>w.b?[]:[w.lat(s)]};
const SWH=1.28;
// Schiene als Profil von s0 bis s1, r(s) Seitenlage, br(s) optional [links, rechts] des Kopfes
function schiene(S,c,s0,s1,r,o={}){const h=o.h||0,st=o.st||4,n=Math.max(1,Math.ceil((s1-s0)/st));for(let i=0;i<n;i++){const s=mix(s0,s1,i/n),e=mix(s0,s1,(i+1)/n),x=r(s),y=r(e),[l,m]=o.br?o.br(s):[-.036,.036],[L,M]=o.br?o.br(e):[-.036,.036];if(m-l<.003&&M-L<.003)continue;
   const k=(M_,x0,h0,x1,h1,X0=x0,X1=x1)=>S.m(M_).q(ort(c,s,x+x0,h0+h),ort(c,e,y+X0,h0+h),ort(c,e,y+X1,h1+h),ort(c,s,x+x1,h1+h));S.col(.78,.77,.75);k('schiene',m,0,l,0,M,L);S.col(.34,.23,.17);k('rost',m+.001,-.18,m+.001,-.002,M+.001,M+.001);k('rost',l-.001,-.002,l-.001,-.18,L-.001,L-.001);if(!o.kurz){k('rost',-.075,-.176,-.037,-.15);k('rost',.037,-.15,.075,-.176)}}}
// Zweigschiene schmiegt sich als Zunge an die Stammschiene: nur der Teil neben deren Kopf ist zu sehen
const zunge=(sg,d)=>{const b=Math.min(.072,d);return sg>0?[.036-b,.036]:[-.036,-.036+b]};
function*gleise(S,c,a,b){a=Math.max(a,c.k0);b=Math.min(b,c.k1);if(a>=b)return;const G=c.of,ST=8,fw=PL/2;
  // Schotterbett je Richtung oder gemeinsam
  for(let s=a;s<b;s+=ST){const e=Math.min(b,s+ST),tn=c.T[s]&&c.T[e],br=c.B[s];const o0=G[s],o1=G[e],q=c.st.find(q=>Math.abs((s+e)/2-q.s)<fw+4),zw=zweig(c,(s+e)/2),low=zw?.03*(1-sst(135,170,zw.k)):0,H=-.235-low;S.m('schotter').col(1,1,1);const au=2.35;
    const Q=(r0,h0,r1,h1,R0,R1,u)=>{const A=ort(c,s,r0,h0),B=ort(c,e,R0,h0),C=ort(c,e,R1,h1),D=ort(c,s,r1,h1);S.q(A,D,C,B,s*.35,0,s*.35,u)};
    const F=(r0,h0,r1,h1,R0,R1)=>S.q(ort(c,s,r1,h1),ort(c,e,R1,h1),ort(c,e,R0,h0),ort(c,s,r0,h0),s*.4,r1*.4,e*.4,r0*.4);
    if(o0<3.2&&o1<3.2)F(-o0-au,H,o0+au,H,-o1-au,o1+au);else for(const v of[-1,1])F(v*o0-au,H,v*o0+au,H,v*o1-au,v*o1+au);
    if(!tn&&!br){const t=-1.25;F(o0+au,H,o0+au+1.5,t,o1+au,o1+au+1.5);F(-o0-au-1.5,t,-o0-au,H,-o1-au-1.5,-o1-au);if(o0>=3.2||o1>=3.2){F(o0-au-1.2,t,o0-au,H,o1-au-1.2,o1-au);F(-o0+au,H,-o0+au+1.2,t,-o1+au,-o1+au+1.2)}
     // Randweg
     const w2=WEI.find(w=>w.c===c),RW=c.id==='F'?-1.04:w2&&(w2.d<0?c.N-s:s)<420?-1.033:-1.02;S.m('schotter').col(.72,.7,.66);F(o0+au+1.4,RW,o0+au+2.6,RW,o1+au+1.4,o1+au+2.6);F(-o0-au-2.6,RW,-o0-au-1.4,RW,-o1-au-2.6,-o1-au-1.4)}}
  // Gleisfeld am Ostbahnhof: ein gemeinsames Schotterbett unter allen Gleisen
  if(c.id==='M')for(let s=Math.max(a,OB-OBL);s<Math.min(b,OB+OBL);s+=ST){const e=Math.min(b,OB+OBL,s+ST),L=x=>-(obx(x)<235?ogl.a(x):c.of[x|0])-2.35,R=x=>Math.max(ogl.b(x),obx(x)<190?ogl.c(x):0,c.of[x|0])+2.35,Q=(r0,h0,r1,h1,R0,R1)=>S.m('schotter').col(1,1,1).q(ort(c,s,r1,h1),ort(c,e,R1,h1),ort(c,e,R0,h0),ort(c,s,r0,h0),s*.4,r1*.4,e*.4,r0*.4);Q(L(s),-.251,R(s),-.251,L(e),R(e));Q(R(s),-.251,R(s)+1.4,-1.27,R(e),R(e)+1.4);Q(L(s)-1.4,-1.27,L(s),-.251,L(e)-1.4,L(e))}
  if(c.id==='F')for(let s=Math.max(a,HF-HFL);s<Math.min(b,HF+HFL);s+=ST){const e=Math.min(b,HF+HFL,s+ST),Q=(r0,h0,r1,h1,R0,R1)=>S.m('schotter').col(1,1,1).q(ort(c,s,r1,h1),ort(c,e,R1,h1),ort(c,e,R0,h0),ort(c,s,r0,h0),s*.4,r1*.4,e*.4,r0*.4),r=gl7(s)+2.35,R=gl7(e)+2.35;Q(3,-.251,r,-.251,3,R);Q(r,-.251,r+1.4,-1.27,R,R+1.4)}
  yield;
  // Schwellen: im Weichenbereich reichen sie als lange Weichenschwellen unter alle Gleise, die sich überschneiden
  const n0=Math.ceil(a/SWL),n1=Math.floor((b-.001)/SWL),wb=weichen(c,a,b);S.m('beton');for(let i=n0;i<=n1;i++){const s=i*SWL,al=wink(c,s),h=h2(i,c.N),o=G[Math.round(s)];S.col(.74+h*.16,.72+h*.16,.68+h*.15);const zw=zweig(c,s),p0=ort(c,s,0,0);let I=[-o,o].map(x=>[x-SWH,x+SWH]);
   if(zw){const kM=zw.k,z=zlage(zw.w,zw.w.sM(kM)),alle=[...z,-2,2];I=I.filter((_,j)=>{const x=z[j];let g=[x];for(let q=0;q<4;q++)g=alle.filter(y=>g.some(r=>Math.abs(r-y)<2*SWH+.22));return!g.some(y=>y===2||y===-2)})}
   for(const w of wb){const z=zlage(w,s);if(!z.length)continue;let Z=z.map(x=>[x-SWH,x+SWH,1]);let K=I.map(q=>[...q]);for(let q=0;q<3;q++)for(const y of Z)for(const k of K)if(!y[3]&&y[0]<k[1]+.22&&y[1]>k[0]-.22){k[0]=Math.min(k[0],y[0]);k[1]=Math.max(k[1],y[1]);y[3]=1}
    if(w.neben)for(const y of Z)if(!y[3])K.push([y[0],y[1]]);K.sort((a,b)=>a[0]-b[0]);I=[];for(const k of K){const l=I[I.length-1];if(l&&k[0]<l[1]+.22)l[1]=Math.max(l[1],k[1]);else I.push(k)}}
   for(const[l,r]of I){const p=ort(c,s,(l+r)/2,0),b2=(r-l)/2;S.r(p[0],p[1],p[2],al).k3(-.13,.13,-b2,b2,-.4,-.19,.8,61-32-16)}if(i%90===0)yield}
  // Schienen: Kopf und Steg
  for(let s=a;s<b;s+=4){const e=Math.min(b,s+4),zw=zweig(c,s),fein=zw&&zw.k<60;for(const v of[-1,1])for(const w of[-1,1])if(fein)schiene(S,c,s,e,x=>v*an(G,x)+w*.755,{st:1,br:x=>zunge(zw.w.sg,zw.w.dl(Math.abs(x-zw.w.sB(0))))});else schiene(S,c,s,e,x=>v*an(G,x)+w*.755)}
  yield;
  // Zweiggleise einer einzelnen Verbindung, Herzstücke, Radlenker und Antriebe
  for(const w of wb){const at=(s,f)=>{if(s>=a&&s<b)f(s)},rad=(s,r,seite)=>at(s,s=>schiene(S,c,s-2.6,s+2.6,x=>r(x)+seite*(.105+.09*Math.max(0,Math.abs(x-s)-1.7)),{h:.012,st:.65,kurz:1,br:()=>[-.022,.022]}));
   const zr=w.c?[-1,1].map(v=>s=>an(w.R[v],clamp((s-w.sM(0))*w.d,0,WL))):[w.lat],zs=k=>w.c?w.sM(k):w.a+k;
   if(!w.c){const r=zr[0];for(let s=Math.max(a,w.a);s<Math.min(b,w.b);s+=2){const e=Math.min(b,w.b,s+2),nah_=w.neben&&w.dl(s-w.a)>.2&&w.dl(e-w.a)>.2;for(const q of[-1,1])schiene(S,c,s,e,x=>r(x)+q*.755,nah_?{st:2}:{st:1,br:x=>{const k=x-w.a;return w.neben?zunge(w.sg,w.dl(k)):k<w.L/2?zunge(w.sg,w.dl(k)):zunge(-w.sg,4-w.dl(k))}})}}
   // jede Kreuzung einer Zweigschiene mit einer Stammschiene
   for(const r of zr)for(const st of w.stamm||[()=>-2,()=>2])for(const q of[-1,1])for(const t of[-1,1]){const f=k=>r(zs(k))+q*.755-(st(zs(k))+t*.755);let k=w.c?16:10;const E=w.c?WL-2:w.L-10;for(;k<E;k++)if(f(k)*f(k+1)<=0&&Math.abs(f(k)-f(k+1))>1e-6){const k0=k+f(k)/(f(k)-f(k+1)),s=zs(k0);at(s,s=>{const p=ort(c,s,st(s)+t*.755,0),h=(r(s+1)-r(s-1))/2;S.m('rost').col(.42,.38,.35).r(...p,wink(c,s)+Math.atan(h/2)).k3(-1.5,1.5,-.17,.17,-.18,-.035,.5,61);
       // Flügelschienen
       for(const z of[-1,1])schiene(S,c,s-1.7,s+1.7,x=>{const A=st(x)+t*.755,B=r(x)+q*.755;return(z>0?Math.max(A,B):Math.min(A,B))+z*(.11+.05*Math.max(0,Math.abs(x-s)-1.1))},{st:.4,kurz:1,h:-.004,br:()=>[-.026,.026]})});
       rad(s,x=>st(x)-t*.755,t);rad(s,x=>r(x)-q*.755,q)}}
   // Zungenspitzen: Stellstange und Antrieb neben dem Gleis
   const an_=(k,x,seite)=>at(zs(k),s=>{const p=ort(c,s,x,0);S.r(...p,wink(c,s)).m('metall').col(.3,.31,.33);for(const l of[-.32,.32])S.k3(l-.035,l+.035,Math.min(seite*2.05,-seite*.8),Math.max(seite*2.05,-seite*.8),-.15,-.09,1);S.m('farbe').col(.78,.6,.1).k3(-.55,.55,Math.min(seite*1.75,seite*2.3),Math.max(seite*1.75,seite*2.3),-.34,.02,1)});
   if(w.c)for(const v of[-1,1])an_(w.kA+3,v*2,v);else if(w.neben)for(const k of[w.kA+3,w.L-w.kA-3])an_(k,w.stamm[0](zs(k)),w.haupt?-w.v0:w.v0);else{an_(w.kA+2,w.v0*2,w.v0);an_(w.L-w.kA-2,-w.v0*2,-w.v0)}yield}}
/* Oberleitung */
const MA=58,MO={M:0,F:0,B:6,D:36}; // Mastabstand und Versatz: an den Abzweigen stehen die Maste beider Trassen auf gleicher Höhe
const joch=(c,s)=>{for(const w of WEI)if(w.c&&w.h===c){const k=(s-w.sM(0))*w.d;if(k>25&&k<165)return{w,k}}return null};
function mastR(c,s,v){const q=c.st.find(q=>Math.abs(q.s-s)<PL/2+6),i=clamp(Math.round(s),0,c.N);if(q&&q.q.k==='s')return v*(c.of[i]+6.6);return v*(c.of[i]+3.5)}
// Querjoch über Stamm- und Zweiggleisen: zwei Maste außen, Gitterträger, Hänger zu jedem Fahrdraht
function jochbau(S,c,s,z,i){const G=[-c.of[s],c.of[s],...z],l=Math.min(...G)-3.5,r=Math.max(...G)+3.5;S.r(...ort(c,s,0,0),wink(c,s));for(const x of[l,r]){S.m('metall').col(.52,.56,.55).st(0,x,-1.6,0,x,8.1,.15,.12,8);S.m('beton').col(.8,.8,.78).k3(-.4,.4,x-.4,x+.4,-2.6,-.75)}
  S.m('metall').col(.52,.56,.55);const n=Math.round((r-l)/1.1);for(const h of[7.35,7.95])for(const q of[-.16,.16])S.st(q,l,h,q,r,h,.035,.035,4);for(let j=0;j<n;j++){const x=mix(l,r,j/n),y=mix(l,r,(j+1)/n);for(const q of[-.16,.16])S.st(q,x,j%2?7.95:7.35,q,y,j%2?7.35:7.95,.02,.02,4)}
  const O=G.map((x,j)=>x+(i%2?.3:-.3));G.forEach((x,j)=>{const o=O[j],v=j%2?1:-1;S.m('metall').col(.5,.53,.52).st(0,x+v*.55,7.35,0,x+v*.55,5.8,.03,.03,5);S.st(0,x+v*.55,5.85,0,o,5.55,.02,.02,4);S.st(0,o,7.35,0,o,6.95,.02,.02,4);S.m('farbe').col(.42,.24,.17).st(0,o,7.3,0,o,7.02,.07,.07,6)})}
function*leitung(S,c,a,b){const lo=c.k0?c.k0-5:0,hi=c.k1<c.N?c.k1+5:c.N;for(const s of[lo,hi])if(s!==0&&s!==c.N&&s>=a&&s<b)jochbau(S,c,s,[],0);const mo=MO[c.id],n0=Math.ceil((a-mo)/MA),n1=Math.ceil((b-mo)/MA);
  for(let i=n0;i<n1;i++){const s=i*MA+mo;if(s>c.N-4||c.T[s]||s<c.k0||s>c.k1)continue;if(zweig(c,s)?.k<168)continue;const J=joch(c,s);if(J){jochbau(S,c,s,zlage(J.w,s),i);continue}if(istOst(c,s)){jochbau(S,c,s,WEI.filter(w=>w.neben&&w.h===c&&s>w.a&&s<w.b&&w.dl(s-w.a)>.25).map(w=>w.lat(s)),i);continue}const q=c.st.find(q=>Math.abs(q.s-s)<PL/2+20),hall=q&&(q.q.dach==='halle')||c.id==='F'&&hfx(s)<95;if(c.id==='F'&&!hall&&hfx(s)<HFL&&gl7(s)>2.25){jochbau(S,c,s,[gl7(s)],i);continue}const al=wink(c,s);
   for(const v of[-1,1]){const o=v*c.of[s],p=ort(c,s,0,0);S.r(...p,al);if(!hall){let r=mastR(c,s,v);if(c.id==='M'&&v>0&&s>FERN.a&&s<8640&&FERN.off(s)<20)r=v*(c.of[s]+3.1);S.m('metall').col(.52,.56,.55);const g=c.B[s]?-.6:-1.6;S.st(0,r,g,0,r,7.5,.13,.1,6);S.m('beton').col(.8,.8,.78).k3(-.35,.35,r-.35,r+.35,g-1,g+.75);
     S.m('metall').col(.5,.53,.52);S.st(0,r,6.9,0,o-v*.1,6.95,.035,.035,5);S.st(0,r,5.75,0,o-v*.1,6.9,.03,.03,5);S.m('farbe').col(.42,.24,.17);S.st(0,r-v*.25,6.9,0,r-v*.75,6.91,.075,.075,6);S.st(0,r-v*.25,5.84,0,r-v*.7,6.02,.075,.075,6)}
     S.m('metall').col(.5,.53,.52);S.st(0,o-v*.9,5.95,0,o+(i%2?.3:-.3),5.55,.022,.022,4)}}
  yield;S.m('draht');const dr=(A,B,w)=>S.s(A,B,w,w,3);
  for(let i=Math.floor((a-mo)/MA);i<n1;i++){const s0=i*MA+mo,s1=Math.min(c.N,s0+MA);if(s0<a&&s0>=0||s0>=hi||s1<=lo||s0<0&&a>0)continue;if(c.id==='M'||c.id==='F')for(const w of WEI)if(w.neben&&w.h===c){let Pk=null,Pt=null;for(let k=0;k<=6;k++){const t=k/6,s=s0+MA*t;if(s<w.a||s>w.b||w.dl(s-w.a)<.2){Pk=null;continue}const o=w.lat(s)+mix(i%2?.3:-.3,i%2?-.3:.3,t),K=ort(c,s,o,5.5),T=ort(c,s,o,5.72+1.2*(2*t-1)**2);if(Pk){dr(Pk,K,.011);dr(Pt,T,.009)}if(k&&k<6)dr(K,T,.006);Pk=K;Pt=T}}
   for(const v of[-1,1]){let Pk=null,Pt=null,Ps=0;for(let k=0;k<=6;k++){const t=k/6,s_=s0+MA*t,s=clamp(s_,lo,hi),j=Math.round(s),o=v*c.of[j]+mix(i%2?.3:-.3,i%2?-.3:.3,t),tn=c.T[j],K=ort(c,s,o,5.5),T=ort(c,s,o*.999,tn?5.62:5.72+1.2*(2*t-1)**2);if(Pk&&Math.abs(s-Ps)>.01){dr(Pk,K,.011);if(!tn)dr(Pt,T,.009)}if(!tn&&k&&k<6)dr(K,T,.006);Pk=K;Pt=T;Ps=s}}}}
/* Tunnelröhre, Portale, Brücken, Viadukte, Trogwände */
const TUNL={r:5.6}; // halbe Breite
function*bauwerke(S,c,a,b){const R=7.0;
  for(const[t0,t1]of c.o.t){const A=Math.max(a,t0),B=Math.min(b,t1);for(let s=A;s<B;s+=8){const e=Math.min(B,s+8),sta=c.st.find(q=>q.q.dach==='tief'&&(s+e)/2>q.s-PL/2-12&&(s+e)/2<q.s+PL/2+12);{const w=c.of[s]+3.6,W=c.of[e]+3.6;S.m('beton').col(.4,.39,.37).q(ort(c,s,-w,-.56),ort(c,e,-W,-.56),ort(c,e,W,-.56),ort(c,s,w,-.56),s*.2,0,e*.2,3)}if(sta)continue;const w0=c.of[s]+3.2,w1=c.of[e]+3.2,H=6.6,P=(w)=>[[w,-.5],[w,3.4],[w*.86,5.3],[w*.55,H-.15],[0,H],[-w*.55,H-.15],[-w*.86,5.3],[-w,3.4],[-w,-.5]],p=P(w0),q=P(w1);for(const[x,y,pp]of[[s,s-4,p],[e,e+4,q]])if(c.st.some(q=>q.q.dach==='tief'&&y>q.s-PL/2-12&&y<q.s+PL/2+12)){const O=[[14,-.7],[14,3.4],[14,9],[8,9],[0,9],[-8,9],[-14,9],[-14,3.4],[-14,-.7]];S.m('beton').col(.56,.54,.5);for(let i=0;i<8;i++)S.q(ort(c,x,pp[i][0],pp[i][1]),ort(c,x,O[i][0],O[i][1]),ort(c,x,O[i+1][0],O[i+1][1]),ort(c,x,pp[i+1][0],pp[i+1][1]),0,0,1,1)}
S.m('beton');for(let i=0;i<8;i++){const k=s%16<8?.62:.58;S.col(k,k*.98,k*.94);S.q(ort(c,s,p[i][0],p[i][1]),ort(c,e,q[i][0],q[i][1]),ort(c,e,q[i+1][0],q[i+1][1]),ort(c,s,p[i+1][0],p[i+1][1]),s*.12,i*.4,e*.12,i*.4+.4)}
      if(s%24===0||s-A<1)for(const v of[-1,1]){S.m('licht').col(1,.92,.76);const o=ort(c,s+2,v*(w0-.25),3.3);S.r(...o,wink(c,s)).k3(-.6,.6,-.06,.06,-.07,.07)}
      for(const v of[-1,1]){S.m('farbe').col(.12,.12,.13);for(const h of[2.2,2.4,2.6])S.q(ort(c,s,v*(w0-.08),h),ort(c,e,v*(w1-.08),h),ort(c,e,v*(w1-.08),h+.07),ort(c,s,v*(w0-.08),h+.07));S.m('beton').col(.7,.68,.64);S.q(ort(c,s,v*w0,-.12),ort(c,e,v*w1,-.12),ort(c,e,v*(w1-.8),-.12),ort(c,s,v*(w0-.8),-.12),0,0,2,.2)}yield}
   for(const s of[t0,t1])if(s>=a&&s<b){const d=s===t0?1:-1,o=ort(c,s),st=c.id==='M'&&s<11000,m=st?'beton':'stein',w=c.of[s]+3.2,top=st?8.6:11,W=st?9:15;S.r(...o,wink(c,s)+(d<0?Math.PI:0)).m(m).col(.86,.85,.82);const bl=(r0,r1,h0,h1)=>S.k3(-.6,11,r0,r1,h0,h1,.2);bl(-W,-w,-2,top);bl(w,W,-2,top);bl(-w,w,6.6,top);S.k3(-.9,.2,-W-.4,W+.4,top,top+.7,.2);if(!st){for(let i=0;i<9;i++){const x=i/8*Math.PI,y=(i+1)/8*Math.PI;if(i<8)S.col(.7,.66,.6).l(-.7,-Math.cos(x)*w,2.6+Math.sin(x)*4,-.7,-Math.cos(y)*w,2.6+Math.sin(y)*4,-.7,-Math.cos(y)*(w+.8),2.6+Math.sin(y)*4.9,-.7,-Math.cos(x)*(w+.8),2.6+Math.sin(x)*4.9,0,0,.3,.2)}
      for(const v of[-1,1])for(let k=0;k<4;k++){const l0=-.6-k*5,l1=l0-5,h=top-1.5-k*2.4;S.col(.82,.8,.76).k3(l1,l0,v>0?W-1:-W+.0,v>0?W:-W+1,-2,h,.2)}}yield}}
  // Trogwände im Stadtgebiet
  if(c.id==='M')for(let s=a;s<b;s+=8)if(trog(c,s+4)&&!c.T[s+4]){for(const v of[-1,1]){const w=c.of[s]+3.9,w1=c.of[Math.min(c.N,s+8)]+3.9,g0=Math.max(.6,punkte(c.o.g,s,1)+.3),g1=Math.max(.6,punkte(c.o.g,s+8,1)+.3);S.m('beton').col(.8,.79,.76);S.q(ort(c,s,v*w,-1.4),ort(c,s+8,v*w1,-1.4),ort(c,s+8,v*w1,g1+1),ort(c,s,v*w,g0+1),s*.2,0,s*.2+1.6,g0*.2+.4);S.q(ort(c,s,v*w,g0+1),ort(c,s+8,v*w1,g1+1),ort(c,s+8,v*(w1+.4),g1+1),ort(c,s,v*(w+.4),g0+1));S.m('platten').col(.8,.8,.78);S.q(ort(c,s,v*(w+.4),g0),ort(c,s+8,v*(w1+.4),g1),ort(c,s+8,v*(w1+5.5),g1),ort(c,s,v*(w+5.5),g0),0,0,2,1.3);S.q(ort(c,s,v*(w+.4),g0),ort(c,s+8,v*(w1+.4),g1),ort(c,s+8,v*(w1+.4),g1+1),ort(c,s,v*(w+.4),g0+1),0,0,2,.3)}if(s%48===0)yield}
  // Brücken
  for(const[t0,t1,art]of c.o.v){const A=Math.max(a,t0),B=Math.min(b,t1);if(A>=B)continue;const hoch=art!=='b';
   for(let s=A;s<B;s+=8){const e=Math.min(B,s+8),w0=c.of[s]+3.6,w1=c.of[e]+3.6,st=c.st.some(q=>Math.abs(s+4-q.s)<PL/2+9),m=art==='a'?'stein':art==='s'?'beton':'beton';S.m(m).col(.82,.81,.78);const Q=(r0,h0,r1,h1,R0,R1,k)=>S.q(ort(c,s,r0,h0),ort(c,e,R0,h0),ort(c,e,R1,h1),ort(c,s,r1,h1),s*.15,0,e*.15,k);Q(-w0,-.5,w0,-.5,-w1,w1,2);Q(-w0+1,-1.9,w0-1,-1.9,-w1+1,w1-1,2);for(const v of[-1,1]){Q(v*w0,-.7,v*w0,.35,v*w1,v*w1,.2);Q(v*(w0-.3),-.5,v*(w0-.3),.35,v*(w1-.3),v*(w1-.3),.2);Q(v*(w0-.3),.35,v*w0,.35,v*(w1-.3),v*w1,.05);Q(v*(w0-1),-1.9,v*w0,-.7,v*(w1-1),v*w1,.3);
      if(!st&&hoch&&art!=='a'){S.m('metall').col(.5,.54,.55);S.s(ort(c,s,v*(w0-.15),.35),ort(c,s,v*(w0-.15),1.25),.03,.03,4);for(const h of[.8,1.25])S.s(ort(c,s,v*(w0-.15),h),ort(c,e,v*(w1-.15),h),.025,.025,4);S.m(m).col(.82,.81,.78)}}}
   yield;
   if(art==='v'||art==='b')for(let s=art==='b'?t0:Math.ceil(t0/24)*24;s<=t1;s+=art==='b'?t1-t0:24)if(s>=a&&s<b){const o=ort(c,s),g=Math.min(hoehe(...[o[0],o[2]]),o[1]-3)-1.5,w=c.of[Math.min(c.N,s)]+2.4;S.m('beton').col(.76,.75,.72).r(...o,wink(c,s));if(art==='b')S.k3(s===t0?-4:0,s===t0?0:4,-w-1.8,w+1.8,-6.8,-.6,.2);else{for(const r of[-w+1,w-1])S.k3(-.7,.7,r-.8,r+.8,g-o[1],-2.6,.2);S.k3(-.9,.9,-w-.4,w+.4,-2.7,-1.85,.2)}}
   if(art==='a'){const T=t1-t0,n=Math.round(T/30),l=T/n;for(let i=0;i<n;i++){const s0=t0+i*l;if(s0<a||s0>=b)continue;const w=5.4,al=wink(c,s0+l/2),o=ort(c,s0+l/2);S.r(...o,al).m('stein').col(.95,.9,.82);const y0=-1.9,g0=hoehe(o[0],o[2])-o[1]-3,dx=l/2,p=2.3,rr=dx-p,K=10,by=-3.4-rr;for(const v of[-1,1])for(let k=0;k<K;k++){const w0=Math.PI*k/K,w1=Math.PI*(k+1)/K,x0=-Math.cos(w0)*rr,x1=-Math.cos(w1)*rr,z0=by+Math.sin(w0)*rr,z1=by+Math.sin(w1)*rr;S.l(x0,v*w,z0,x1,v*w,z1,x1,v*w,y0,x0,v*w,y0,x0*.15,z0*.15,x1*.15,y0*.15);if(v>0)S.l(x0,-w,z0,x1,-w,z1,x1,w,z1,x0,w,z0,0,k*.3,1.6,k*.3+.3)}
      for(const v of[-1,1]){S.l(v*dx,-w,by,v*dx,-w,y0,v*rr,-w,y0,v*rr,-w,by,0,0,3,.4);S.l(v*dx,w,by,v*dx,w,y0,v*rr,w,y0,v*rr,w,by,0,0,3,.4)}for(const v of[-1,1])S.k3(v<0?-dx-.02:rr,v<0?-rr:dx+.02,-w-.5,w+.5,g0,by,.15,60);S.k3(-dx,dx,-w-.35,w+.35,y0-.1,y0+.5,.15)}yield}
   if(art==='s'){// Strombrücke: Stabbogen über drei Felder
    const n=4,l=(t1-t0)/n;for(let i=0;i<=n;i++){const s=t0+i*l;if(s>=a&&s<b){const o=ort(c,s),g=-9-o[1];S.r(...o,wink(c,s)).m('stein').col(.8,.79,.76).k3(-2.2,2.2,-8.5,8.5,g,-3,.2);S.m('beton').k3(-1.6,1.6,-7,7,-3,-1.8,.2)}}
    for(let i=0;i<n;i++){const s0=t0+i*l,K=16;for(let k=0;k<K;k++){const u=s0+l*k/K,z=s0+l*(k+1)/K;if(u<a||u>=b)continue;const h=t=>.6+18*4*t*(1-t),h0=h(k/K),h1=h((k+1)/K);for(const v of[-1,1]){const w=v*6.1;S.m('farbe').col(.16,.36,.42);const A=ort(c,u,w,h0),B=ort(c,z,w,h1),bx=(d,H)=>[ort(c,u,w-d,h0-H),ort(c,z,w-d,h1-H),ort(c,z,w+d,h1-H),ort(c,u,w+d,h0-H)],o=bx(.35,-.5),n_=bx(.35,.5);S.q(...o).q(...n_).q(o[0],o[1],n_[1],n_[0]).q(o[3],o[2],n_[2],n_[3]);if(k){S.m('metall').col(.5,.55,.56).s(ort(c,u,w,h0),ort(c,u,w,-.6),.06,.06,5)}}if(k>3&&k<K-3&&k%2===0){S.m('farbe').col(.16,.36,.42);S.s(ort(c,u,-6.1,h0),ort(c,u,6.1,h0),.2,.2,6);if(k<K-4)S.s(ort(c,u,-6.1,h0),ort(c,s0+l*(k+2)/K,6.1,h((k+2)/K)),.1,.1,5)}}
      for(const v of[-1,1])for(let u=Math.max(a,s0);u<Math.min(b,s0+l);u+=8){S.m('farbe').col(.16,.36,.42);S.q(ort(c,u,v*6.5,-2.2),ort(c,u+8,v*6.5,-2.2),ort(c,u+8,v*6.5,.2),ort(c,u,v*6.5,.2))}yield}}}}
/* Lärmschutzwände: [von, bis, Seite, Art] · 0 Beton mit grünen Feldern, 1 Holz, 2 Beton mit Glas */
const LSW={M:[[860,1130,-1,1],[3580,3725,1,1],[4730,5070,-1,0],[5320,5615,1,2],[5690,6000,-1,0],[7300,7690,-1,2],[10290,10350,-1,0],[11290,11630,-1,0],[11740,11930,1,2],[12170,12570,1,1]],B:[[310,490,-1,1],[310,490,1,1]],D:[[130,380,1,0]]};
function laermschutz(S,c,a,b){for(const[s0,s1,v,art]of LSW[c.id]||[])for(let s=Math.max(s0,Math.ceil((a-s0)/4)*4+s0);s<Math.min(b,s1);s+=4){const e=s+4,k=Math.min(s-s0,s1-e)/4,r=v*(c.of[s]+5.65),R=v*(c.of[Math.min(c.N,e)]+5.65),H=[1,1.5][k]??2,i=Math.round((s-s0)/4);
  const wand=(m,h0,h1,d,n=1)=>{S.m(m);for(const w of[-1,1]){const p=ort(c,s,r+w*d,0),q=ort(c,e,R+w*d,0),P=h=>[p[0],p[1]+h,p[2]],Q=h=>[q[0],q[1]+h,q[2]];S.q(P(h0),Q(h0),Q(h1),P(h1),0,h0*.3,1.2,h1*.3)}const p=ort(c,s,r-d,h1),q=ort(c,e,R-d,h1),x=ort(c,e,R+d,h1),y=ort(c,s,r+d,h1);S.q(p,q,x,y,0,0,1,.1)};
  S.col(.74,.73,.7);wand('beton',-2,-.35,.09);
  if(art===0){for(let h=-.35,j=0;h<H-.01;h+=.47,j++){const f=(i>>2)%3;S.col(...(j===3||f===1&&j%2?[.62,.72,.5]:[.3,.46,.34]).map(x=>x*(.96+.04*(j%2))));wand('farbe',h,Math.min(H,h+.47),j%2?.07:.085)}}
  else if(art===1)for(let h=-.35,j=0;h<H-.01;h+=.47,j++){S.col(...[.74,.6,.44].map(x=>x*(.9+.12*((i*7+j*3)%5)/4)));wand('holz',h,Math.min(H,h+.47),j%2?.06:.075)}
  else{S.col(.8,.79,.75);wand('beton',-.35,.75,.085);if(H>.8){S.col(1,1,1);wand('scheibe',.75,H-.06,.02);S.col(.35,.4,.42);wand('metall',H-.06,H,.04)}}
  const o=ort(c,s,r,0);S.r(...o,wink(c,s)).m('metall').col(.42,.45,.45).k3(-.09,.09,-.13,.13,-1.6,H+.06,1)}}
