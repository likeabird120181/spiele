'use strict';
/* ───── Gleise, Oberleitung, Tunnel, Brücken ───── */
const SEG=240,SWL=.6;
const mw=(w,h,r,c)=>[w,h,r,c];
// Trassen, deren Gleise kurz hinter der Weiche noch im Hauptgleis liegen
const dopp=(c,s)=>c.id==='B'&&s>c.N-60||c.id==='D'&&s<60;
function*gleise(S,c,a,b){const G=c.of,ST=8,fw=PL/2;
  // Schotterbett je Richtung oder gemeinsam
  for(let s=a;s<b;s+=ST){const e=Math.min(b,s+ST),tn=c.T[s]&&c.T[e],br=c.B[s];const o0=G[s],o1=G[e],q=c.st.find(q=>Math.abs((s+e)/2-q.s)<fw+4),low=dopp(c,s)?.03:0,H=-.235-low;S.m('schotter').col(1,1,1);const au=2.35;
    const Q=(r0,h0,r1,h1,R0,R1,u)=>{const A=ort(c,s,r0,h0),B=ort(c,e,R0,h0),C=ort(c,e,R1,h1),D=ort(c,s,r1,h1);S.q(A,D,C,B,s*.35,0,s*.35,u)};
    const F=(r0,h0,r1,h1,R0,R1)=>S.q(ort(c,s,r1,h1),ort(c,e,R1,h1),ort(c,e,R0,h0),ort(c,s,r0,h0),s*.4,r1*.4,e*.4,r0*.4);
    if(o0<3.2&&o1<3.2)F(-o0-au,H,o0+au,H,-o1-au,o1+au);else for(const v of[-1,1])F(v*o0-au,H,v*o0+au,H,v*o1-au,v*o1+au);
    if(!tn&&!br){const t=-1.25;F(o0+au,H,o0+au+1.5,t,o1+au,o1+au+1.5);F(-o0-au-1.5,t,-o0-au,H,-o1-au-1.5,-o1-au);if(o0>=3.2||o1>=3.2){F(o0-au-1.2,t,o0-au,H,o1-au-1.2,o1-au);F(-o0+au,H,-o0+au+1.2,t,-o1+au,-o1+au+1.2)}
     // Randweg
     S.m('schotter').col(.72,.7,.66);F(o0+au+1.4,(c.id==='F'?-1.04:-1.02),o0+au+2.6,(c.id==='F'?-1.04:-1.02),o1+au+1.4,o1+au+2.6);F(-o0-au-2.6,(c.id==='F'?-1.04:-1.02),-o0-au-1.4,(c.id==='F'?-1.04:-1.02),-o1-au-2.6,-o1-au-1.4)}}
  yield;
  // Schwellen
  const n0=Math.ceil(a/SWL),n1=Math.floor((b-.001)/SWL);S.m('beton');for(let i=n0;i<=n1;i++){const s=i*SWL,al=wink(c,s),h=h2(i,c.N);S.col(.74+h*.16,.72+h*.16,.68+h*.15);if(dopp(c,s))continue;for(const v of[-1,1]){const p=ort(c,s,v*G[Math.round(s)],0);S.r(p[0],p[1],p[2],al).k3(-.13,.13,-1.28,1.28,-.4,-.19,.8,61-32-16)}if(i%90===0)yield}
  // Schienen: Kopf und Steg
  for(let s=a;s<b;s+=4){const e=Math.min(b,s+4);if(dopp(c,s))continue;for(const v of[-1,1])for(const w of[-1,1]){const r=v*G[s]+w*.755,R=v*G[e]+w*.755,k=(m,x0,h0,x1,h1)=>S.m(m).q(ort(c,s,r+x0,h0),ort(c,e,R+x0,h0),ort(c,e,R+x1,h1),ort(c,s,r+x1,h1));
    S.col(.78,.77,.75);k('schiene',.036,0,-.036,0);S.col(.34,.23,.17);k('rost',.037,-.18,.037,-.002);k('rost',-.037,-.002,-.037,-.18);k('rost',-.075,-.176,-.037,-.15);k('rost',.037,-.15,.075,-.176)}}
  yield;
  // Weichenzungen am Abzweig: Stellkasten
  if(c.id==='M')for(const s of[mB,mD])if(s>=a&&s<b)for(const v of[-1,1]){const p=ort(c,s+(s===mB?-8:8),v*4,0);S.m('farbe').col(.75,.6,.12).r(...p,wink(c,s)).k3(-.5,.5,-.25,.25,-.5,-.15)}}
/* Oberleitung */
const MA=58;
function mastR(c,s,v){const q=c.st.find(q=>Math.abs(q.s-s)<PL/2+6),i=clamp(Math.round(s),0,c.N);if(q&&q.q.k==='s')return v*(c.of[i]+6.6);return v*(c.of[i]+3.5)}
function*leitung(S,c,a,b){const n0=Math.ceil(a/MA),n1=Math.ceil(b/MA);
  for(let i=n0;i<n1;i++){const s=i*MA;if(s>c.N-4||c.T[s])continue;const q=c.st.find(q=>Math.abs(q.s-s)<PL/2+20),hall=q&&(q.q.dach==='halle');const al=wink(c,s);
   for(const v of[-1,1]){const o=v*c.of[s],p=ort(c,s,0,0);S.r(...p,al);if(!hall){let r=mastR(c,s,v);if(c.id==='M'&&v>0&&s>FERN.a&&s<8640&&FERN.off(s)<20)r=v*(c.of[s]+3.1);S.m('metall').col(.52,.56,.55);const g=c.B[s]?-.6:-1.6;S.st(0,r,g,0,r,7.5,.13,.1,6);S.m('beton').col(.8,.8,.78).k3(-.35,.35,r-.35,r+.35,g-1,g+.75);
     S.m('metall').col(.5,.53,.52);S.st(0,r,6.9,0,o-v*.1,6.95,.035,.035,5);S.st(0,r,5.75,0,o-v*.1,6.9,.03,.03,5);S.m('farbe').col(.42,.24,.17);S.st(0,r-v*.25,6.9,0,r-v*.75,6.91,.075,.075,6);S.st(0,r-v*.25,5.84,0,r-v*.7,6.02,.075,.075,6)}
     S.m('metall').col(.5,.53,.52);S.st(0,o-v*.9,5.95,0,o+(i%2?.3:-.3),5.55,.022,.022,4)}}
  yield;S.m('draht');const dr=(A,B,w)=>S.s(A,B,w,w,3);
  for(let i=Math.floor(a/MA);i<n1;i++){const s0=i*MA,s1=Math.min(c.N,s0+MA);if(s0<a&&i>0||s0>=c.N)continue;for(const v of[-1,1]){let Pk=null,Pt=null;for(let k=0;k<=6;k++){const t=k/6,s=Math.min(c.N,s0+MA*t),j=Math.round(s),o=v*c.of[j]+mix(i%2?.3:-.3,i%2?-.3:.3,t),tn=c.T[j],K=ort(c,s,o,5.5),T=ort(c,s,o*.999,tn?5.62:5.72+1.2*(2*t-1)**2);if(Pk){dr(Pk,K,.011);if(!tn)dr(Pt,T,.009)}if(!tn&&k&&k<6)dr(K,T,.006);Pk=K;Pt=T}}}}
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
