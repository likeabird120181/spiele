'use strict';
/* ───────── Achterbahnen: Verlauf, Physik, Bewertung ─────────
   Richtung h: vorwärts = (sin h, 0, cos h). rechts = vorwärts × oben. Linkskurve: h wächst. */
const DS=.8,G9=9.81;
Object.entries({stahl:[5],holz:[5],haenger:[5],maus:[3],wasser:[3],safari:[5],parkbahn:[6],kinder:[4],bob:[4],giga:[5]}).forEach(([k,[d]])=>Object.assign(KAT[k],{w:2,d,hoch:k==='haenger'?4.6:k==='parkbahn'?.35:k==='safari'?1.3:1.15,rv:{giga:20,kinder:9,maus:8,wasser:10,parkbahn:16,safari:16,bob:11}[k]||13,lr:{giga:10}[k]||6.6}));
const HOCH={riesenrad:27,turm:42,flieger:12,schiff:14,krake:7,freifall:50,topspin:13,pendel:24,schleuder:42,rad:17,rutsche:15,geister:18,teppich:16,flugzeuge:7,ballonfahrt:12,froesche:7,zirkus:11,kino:10,labyrinth:7,rotor:8,hammer:18,propeller:33,kettenturm:56,raketenturm:46,schaukel:27,scheibe:11,fallschirm:38,tagada:7};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
function rahmenV(h,p,b){const cp=Math.cos(p),f=[Math.sin(h)*cp,Math.sin(p),Math.cos(h)*cp],r=[-Math.cos(h),0,Math.sin(h)],u=kreuz(r,f),c=Math.cos(b),s=Math.sin(b);return{f,u:[u[0]*c+r[0]*s,u[1]*c+r[1]*s,u[2]*c+r[2]*s]}}
/* Station in Weltkoordinaten: Anfang des Gleises */
function station(b){const K=KAT[b.k],L=K.d*Z,p=ort(b,-Z/2,-L/2),h=b.r*Math.PI/2;return{x:p[0],z:p[1],y:b.y+K.hoch,h,L}}
/* Alle Stützpunkte des Verlaufs. Fl: 1 Kette, 2 Bremse, 4 Antrieb, 8 Station, 16 Foto */
function spur(b,nur){const K=KAT[b.k],st=station(b),X=[],ab=[];let o={x:st.x,y:st.y,z:st.z,h:st.h,p:0,b:0};
  const put=(F,fl,i)=>X.push({x:o.x,y:o.y,z:o.z,f:F.f,u:F.u,fl,i});
  const gerade=(L,fl,i,w)=>{const n=Math.max(1,Math.round(L/DS)),d=L/n;for(let j=0;j<n;j++){if(w)w((j+.5)/n);const F=rahmenV(o.h,o.p,o.b);o.x+=F.f[0]*d;o.y+=F.f[1]*d;o.z+=F.f[2]*d;if(w)w((j+1)/n);put(rahmenV(o.h,o.p,o.b),fl,i)}};
  put(rahmenV(o.h,0,0),8,-1);gerade(st.L,8,-1);ab.push(X.length-1);
  b.teile.forEach((t,i)=>{const fl=(t.kt?1:0)|(t.br?2:0)|(t.bo?4:0)|(t.fo?16:0),h0=o.h,p0=o.p,b0=o.b;
    if(t.a==='g'){const p1=(t.p||0)*Math.PI/180,b1=(t.b||0)*Math.PI/180,dh=(t.d||0)*Math.PI/4,R=t.d?(K.r[t.R?1:0]):0,L=Math.max(t.d?Math.abs(dh)*R/Math.max(.5,Math.cos((p0+p1)/2)):t.l||8,Math.abs(p1-p0)*K.rv);
      gerade(L,fl,i,q=>{o.h=h0+dh*q;o.p=lerp(p0,p1,q);o.b=lerp(b0,b1,ss(0,1,q))});o.h=h0+dh;o.p=p1;o.b=b1}
    else if(t.a==='loop'){const R=K.lr,s=t.s||1,r=rahmenV(h0,0,0),re=kreuz(r.f,[0,1,0]);let a=0;const S=[];while(a<TAU){const Q=R*(1+.42*Math.cos(a)),d=.7;a+=d/Q;S.push(a)}const n=S.length;S.forEach((a,j)=>{o.p=Math.min(a,TAU);const F=rahmenV(h0,o.p,0);o.x+=F.f[0]*.7+re[0]*s*3.4/n;o.y+=F.f[1]*.7;o.z+=F.f[2]*.7+re[2]*s*3.4/n;put(F,fl,i)});o.p=0;o.b=0}
    else if(t.a==='kork'){const s=t.s||1,L=21,R=2.4,F=rahmenV(h0,0,0),re=kreuz(F.f,[0,1,0]),P=[o.x,o.y,o.z],n=Math.round(L/.7),at=q=>{const a=TAU*(q-Math.sin(q*TAU)/TAU*.35);return[P[0]+F.f[0]*L*q+re[0]*s*R*Math.sin(a),P[1]+R*(1-Math.cos(a)),P[2]+F.f[2]*L*q+re[2]*s*R*Math.sin(a),a]};
      for(let j=1;j<=n;j++){const q=j/n,A=at(q),v=at(Math.max(0,q-.01)),w=at(Math.min(1,q+.01)),f=norm([w[0]-v[0],w[1]-v[1],w[2]-v[2]]);let u=[-re[0]*s*Math.sin(A[3]),Math.cos(A[3]),-re[2]*s*Math.sin(A[3])];const k=dot(u,f);u=norm([u[0]-f[0]*k,u[1]-f[1]*k,u[2]-f[2]*k]);[o.x,o.y,o.z]=A;put({f,u},fl,i)}o.p=0;o.b=0}
    else if(t.a==='imm'){const R=K.lr,s=t.s||1;let a=0;while(a<Math.PI){const Q=R*(1+.42*Math.cos(a));a=Math.min(Math.PI,a+.7/Q);o.p=a;const F=rahmenV(h0,a,0);o.x+=F.f[0]*.7;o.y+=F.f[1]*.7;o.z+=F.f[2]*.7;put(F,fl,i)}gerade(12,fl,i,q=>{o.b=s*Math.PI*ss(0,1,q)});o.h=h0+Math.PI;o.p=0;o.b=0}
    else if(t.a==='sturz'){const R=K.lr,s=t.s||1;o.h=h0+Math.PI;o.p=Math.PI;gerade(12,fl,i,q=>{o.b=s*Math.PI*(1-ss(0,1,q))});let a=Math.PI;while(a<TAU){const Q=R*(1+.42*Math.cos(a));a=Math.min(TAU,a+.7/Q);o.p=a;const F=rahmenV(o.h,a,0);o.x+=F.f[0]*.7;o.y+=F.f[1]*.7;o.z+=F.f[2]*.7;put(F,fl,i)}o.p=0;o.b=0}
    else if(t.a==='dub'){const D=dubins(o,ziel(b,st),t.R,t.t);if(D){const L=D.L*(1)+TAU*t.R*(t.e||0),T1=D.a1+TAU*(t.e||0),n=Math.max(4,Math.round(L/DS)),d=L/n,y0=o.y,y1=st.y,B=t.b??0;let bz=0;const seg=s=>s<T1*t.R?D.s1:s<T1*t.R+D.g?0:D.s2;
        for(let j=1;j<=n;j++){const s=(j-.5)*d,q=j/n,k=seg(s);o.h+=k*d/t.R;const wq=[1,.55,.55][t.v||0],q0=t.v===2?.45:0,hq=x=>{const u=clamp((x-q0)/wq);return u*u*(3-2*u)},uu=clamp((q-.5/n-q0)/wq),pf=(y1-y0)*6*uu*(1-uu)/wq/L;o.p=Math.atan(pf);const c=Math.cos(o.p);o.x+=Math.sin(o.h-k*d/t.R/2)*d;o.z+=Math.cos(o.h-k*d/t.R/2)*d;o.y=y0+(y1-y0)*hq(q);const re=L-j*d,zb=re<9?0:-k*B;bz+=clamp(zb-bz,-.09*d/.8,.09*d/.8);o.b=bz;put(rahmenV(o.h,o.p,o.b),fl|(q>.86&&!K.antr?2:0),i)}
        const e=ziel(b,st);o={x:e.x,y:st.y,z:e.z,h:e.h,p:0,b:0};gerade(8,2,i);o.x=st.x;o.z=st.z}}
    ab.push(X.length-1)});
  return{X,ab,o,L:(X.length-1)*DS}}
const ziel=(b,st)=>({x:st.x-Math.sin(st.h)*8,z:st.z-Math.cos(st.h)*8,h:st.h});
/* kürzester Weg aus Kurve, Gerade, Kurve. t: 0 LSL, 1 RSR, 2 LSR, 3 RSL */
function dubins(a,e,R,t){const s1=t===0||t===2?1:-1,s2=t===0||t===3?1:-1,m=v=>((v%TAU)+TAU)%TAU,c=(o,s)=>[o.z-s*R*Math.sin(o.h),o.x+s*R*Math.cos(o.h)],A=c(a,s1),B=c(e,s2),dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);let w=Math.atan2(dy,dx),g=d;if(s1!==s2){if(d<2*R)return null;g=Math.sqrt(d*d-4*R*R);w+=s1*Math.asin(2*R/d)}else if(d<.01)w=a.h;let a1=m(s1*(w-a.h)),a2=m(s2*(e.h-w));if(a1>TAU-1e-3)a1=0;if(a2>TAU-1e-3)a2=0;return{a1,a2,g,s1,s2,L:(a1+a2)*R+g}}
/* Prüfen: Rand, Boden, eigene Strecke, andere Bahnen, Gebäude, Wege. ab: erster zu prüfender Punkt */
function stoesst(b,sp,ab=0){const K=KAT[b.k],X=sp.X,unten=K.haengt?3.4:.35,frei=K.haengt?4.6:3,st=station(b),stL=Math.round(st.L/DS);const mh=S.auf?regel('hoch'):0;if(mh)for(let i=ab;i<X.length;i+=3)if(X[i].y-hAt(X[i].x,X[i].z)>mh)return'Zu hoch. Hier sind nur '+mh+' Meter erlaubt.';const H=new Map(),key=(x,z)=>(x/3|0)*4096+(z/3|0);
  for(let i=0;i<X.length;i++){const k=key(X[i].x,X[i].z);if(!H.has(k))H.set(k,[]);H.get(k).push(i)}
  const andere=S.bau.filter(o=>o!==b&&KAT[o.k].art==='bahn'&&o.sp);
  for(let i=Math.max(ab,stL+1);i<X.length;i++){const p=X[i];if(p.x<2||p.z<2||p.x>N*Z-2||p.z>N*Z-2)return'Hier ist das Gelände zu Ende.';const g=hAt(p.x,p.z),w=wAt(p.x,p.z),inv=p.u[1]<0;if(p.y-Math.max(g,w)<(inv?1.2:unten))return'Die Strecke stößt in den Boden.';
    const ende=X.length-1-i<14/DS;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const j of H.get(key(p.x+a*3,p.z+c*3))||[]){if(Math.abs(i-j)<13/DS||(ende&&j<stL+4)||(b.zu&&Math.min(i,j)<4))continue;const q=X[j];if(Math.hypot(p.x-q.x,p.z-q.z)<2.1&&Math.abs(p.y-q.y)<frei)return'Die Strecke kreuzt sich selbst zu eng.'}
    for(const o of andere)for(let j=0;j<o.sp.X.length;j+=2){const q=o.sp.X[j];if(Math.abs(p.x-q.x)<2.1&&Math.abs(p.z-q.z)<2.1&&Math.abs(p.y-q.y)<frei)return'Hier fährt schon „'+o.name+'“.'}
    const cx=p.x/Z|0,cz=p.z/Z|0,c=ci(cx,cz),O=S.O[c];if(O===-1&&p.y-g<13)return'Der Eingang ist im Weg.';if(O>0&&O!==b.id){const o=byId(O);if(o&&KAT[o.k].art!=='bahn'){const y=o.y+(HOCH[o.k]||6.5);if(p.y<y+.8)return'„'+o.name+'“ ist im Weg.'}}if(O===b.id&&i>stL&&!ende){/* eigene Station */const m=mitte(b),l=ortUm(b,p.x,p.z);if(Math.abs(l[0])<4.2&&Math.abs(l[1])<K.d*2+.5&&p.y-b.y<6.2)return'Die eigene Station ist im Weg.'}
    if(S.P[c]&&p.y-gAt(p.x,p.z)<(K.haengt?5:2.6))return'Hier verläuft ein Weg. Mehr Höhe nötig.';if(S.E[c]&&p.y-g<(K.haengt?6:2.8))return'Ein Gehege ist im Weg. Mehr Höhe nötig.'}
  return''}
const ortUm=(b,x,z)=>{const m=mitte(b),a=b.r*Math.PI/2,c=Math.cos(a),s=Math.sin(a),dx=x-m[0],dz=z-m[1];return[dx*c-dz*s,dx*s+dz*c]};
/* Bahn schließen: sucht den kürzesten freien Rückweg */
function schliessen(b,viel){const K=KAT[b.k];let sp=spur(b);const L=[];const o0=sp.o;if(Math.abs(o0.p)>.02||Math.abs(o0.b)>.02)L.push({a:'g',p:0,b:0,l:4});const alt=b.teile.slice();b.teile=[...alt,...L];sp=spur(b);const st=station(b),k=[],mx=Math.tan((K.steil>=2.4?46:K.steil>=2?36:K.steil>1?26:11)*Math.PI/180);
  const e=ziel(b,st);for(const g of viel?[0,16,32,56]:[0]){const o={...sp.o,x:sp.o.x+Math.sin(sp.o.h)*g,z:sp.o.z+Math.cos(sp.o.h)*g};for(const R of[K.r[0],K.r[1],K.r[1]*1.5,K.r[1]*2.2])for(let t=0;t<4;t++){const D=dubins(o,e,R,t);if(D)for(let x=0;x<3;x++){const Lg=D.L+TAU*R*x;for(let v=0;v<(viel?3:1);v++)if(1.5*Math.abs(sp.o.y-st.y)/Lg/(v?.55:1)<=mx)k.push({a:'dub',R,t,e:x,v,g,Lg:Lg+g+(v?6:0)})}}}
  k.sort((a,b)=>a.Lg-b.Lg);let f='Zu hoch für den Rückweg. Fahre erst tiefer oder weiter weg.';const n0=sp.X.length;const zt=Date.now(),wie={};for(const c of k.slice(0,viel?600:26)){if(Date.now()-zt>900)break;const{Lg,g,...t}=c;b.teile=[...alt,...L,...(g?[{a:'g',p:0,b:0,l:g}]:[]),t];b.zu=1;const s=spur(b);f=stoesst(b,s,n0-1);if(!f)return{ok:1,sp:s,L:Lg};b.zu=0;wie[f]=(wie[f]||0)+1}
  f=Object.keys(wie).sort((a,c)=>wie[c]-wie[a])[0]||f;{const S_=Math.sin(st.h),C_=Math.cos(st.h);for(let i=1;i<6;i++){const x=(st.x-S_*i*3.2)/Z|0,z=(st.z-C_*i*3.2)/Z|0;if(!inn(x,z)||S.P[ci(x,z)]||S.E[ci(x,z)]||S.O[ci(x,z)]>0&&S.O[ci(x,z)]!==b.id){f='Hinter der Station ist kein Platz für die Einfahrt. Dort steht ein Weg, Gehege oder Gebäude im Weg.';break}}}
  b.teile=alt;b.zu=0;return{f}}
/* Punkt auf der Strecke */
function auf(sp,s,o={}){const X=sp.X,n=X.length-1,q=clamp(s/DS,0,n-.001),i=q|0,t=q-i,a=X[i],b=X[i+1];o.x=lerp(a.x,b.x,t);o.y=lerp(a.y,b.y,t);o.z=lerp(a.z,b.z,t);o.f=norm([lerp(a.f[0],b.f[0],t),lerp(a.f[1],b.f[1],t),lerp(a.f[2],b.f[2],t)]);o.u=[lerp(a.u[0],b.u[0],t),lerp(a.u[1],b.u[1],t),lerp(a.u[2],b.u[2],t)];o.fl=a.fl;return o}
const aufRund=(sp,s,o)=>auf(sp,((s%sp.L)+sp.L)%sp.L,o);
/* Probefahrt: liefert Wertetabelle s(t) und Messwerte oder {haengt} */
function probefahrt(b,sp){const K=KAT[b.k],X=sp.X,L=sp.L,zl=K.zl*(b.wagen||K.wag),stL=K.d*Z,yy=s=>{const q=clamp(s/DS,0,X.length-1.001),i=q|0;return lerp(X[i].y,X[i+1].y,q-i)};
  let s=stL-zl/2-1,v=0,t=0;const T=[s],Vv=[0],dt=.05;const m={vmax:0,gmax:1,gmin:1,lat:0,luft:0,hmax:0,sturz:0,stuerze:0,inv:0,foto:0};let hoch=yy(s),tief=hoch,runter=0,n=0,fv=1,fl_=0;const s0=s,zu=b.zu,ende=zu?L+s0-.02:L-.1,vi=new Float32Array(X.length),Gv=new Float32Array(X.length).fill(1),Gq=new Float32Array(X.length);const kv=b.kv||K.kv||3.4,hz=Math.round(zl/2/DS);
  for(;s<ende&&t<420;){const r=((s%L)+L)%L,i=Math.min(X.length-1,r/DS|0),P=X[i],fl=P.fl;let a=-G9*(yy(Math.min(L,r+zl/2))-yy(Math.max(0,r-zl/2)))/Math.max(.5,Math.min(L,r+zl/2)-Math.max(0,r-zl/2))-K.rei*G9*(.45+Math.min(3,v*v/260))-.00055*v*v;const inSt=(fl&8);
    if(K.antr){a=clamp(K.antr-v,-2,1.2)}else if(inSt&&s>L-2){const re=ende-s;const vz=Math.max(.35,Math.min(3.4,Math.sqrt(2*1.1*re)));a=clamp((vz-v)*4,-7,2)}else if(inSt)a=clamp((3.6-v)*2,-3,1.6);else if(v<kv&&((fl|X[Math.max(0,i-hz)].fl|X[Math.min(X.length-1,i+hz)].fl)&1))a=clamp((kv-v)*5,0,8);else if(fl&4)a=v<(b.vb||K.vb||24)?13:0;else if(fl&2){const vz=i>X.length-8?3.2:6.5;a=v>vz?-9:v<2.2?2:a}
    if(K.min&&v<K.min&&!inSt)a=Math.max(a,2.5);
    vi[i]=Math.max(vi[i],v);v+=a*dt;if(v<.12&&!inSt&&!K.antr&&!(fl&3)){return{haengt:r,teil:P.i,m,vi,gv:Gv,gq:Gq,dt:.1,s0,T,V:Vv}}if(v<0)v=.1;s+=v*dt;t+=dt;n++;if(n%2===0){T.push(s);Vv.push(v)}
    // Messwerte
    const j=Math.min(X.length-4,Math.max(3,i)),A=X[j-3].f,B2=X[j+3].f,k=1/(6*DS),cv=[(B2[0]-A[0])*k*v*v/G9,(B2[1]-A[1])*k*v*v/G9+1,(B2[2]-A[2])*k*v*v/G9],gv=dot(cv,P.u),gl=Math.abs(dot(cv,kreuz(P.f,P.u)));if(!inSt&&!K.antr){fv+=(gv-fv)*.3;fl_+=(gl-fl_)*.2;m.gmax=Math.max(m.gmax,fv);m.gmin=Math.min(m.gmin,fv);m.lat=Math.max(m.lat,fl_);if(Math.abs(fv-1)>=Math.abs(Gv[i]-1))Gv[i]=fv;Gq[i]=Math.max(Gq[i],fl_);if(gv<.05)m.luft+=dt}m.vmax=Math.max(m.vmax,v);const y=yy(r);m.hmax=Math.max(m.hmax,y-hAt(P.x,P.z));
    if(y>tief+1.5){if(runter){const d=hoch-tief;if(d>3){m.stuerze++;m.sturz=Math.max(m.sturz,d)}runter=0;hoch=y}hoch=Math.max(hoch,y);tief=Math.max(tief,y-1.5)}if(y<hoch-1.5){runter=1}if(runter)tief=Math.min(tief,y);else{tief=y;hoch=Math.max(hoch,y)}}
  if(runter&&hoch-tief>3){m.stuerze++;m.sturz=Math.max(m.sturz,hoch-tief)}
  for(const q of b.teile)if(q.a==='loop'||q.a==='kork'||q.a==='imm'||q.a==='sturz')m.inv++;m.L=L;m.T=t;for(let q=1;q<vi.length;q++)if(!vi[q]){vi[q]=vi[q-1];Gv[q]=Gv[q-1];Gq[q]=Gq[q-1]}return{gv:Gv,gq:Gq,T,V:Vv,dt:.1,t,m,s0,vi}}
/* Aufregung, Intensität, Übelkeit */
function werten(b,sp,pf){const K=KAT[b.k],m=pf.m,kmh=m.vmax*3.6;let tiere=0,gruen=0,wasser=0,near=0;const seen=new Set();
  for(let i=0;i<sp.X.length;i+=6){const p=sp.X[i],x=p.x/Z|0,z=p.z/Z|0;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(inn(x+a,z+c)){const e=S.E[ci(x+a,z+c)];if(e)seen.add(e)}if(wAt(p.x,p.z)>-90)wasser++}
  for(const t of S.tiere)if(seen.has(t.g))tiere+=TIER[t.k].att*(TIER[t.k].gr[0]>3?.4:1)*(.5+t.wohl/200);
  const D=new Set(sp.X.filter((_,i)=>i%5===0).map(p=>(p.x/8|0)+','+(p.z/8|0)));for(const d of S.deko)if(KAT[d.k].ort==='frei'&&D.has((d.x/8|0)+','+(d.z/8|0)))gruen++;
  let a,i,u;if(K.antr){a=1.9+Math.min(1.2,m.L/500)+Math.min(1.3,gruen*.02)+Math.min(3.8,Math.sqrt(tiere)*.55)+Math.min(.5,wasser*.03)+({parkbahn:.4,kanal:1,raupe:.9}[b.k]||0);i=.5+m.hmax*.03;u=.3}
  else{a=1.0+Math.min(4.2,kmh/30)+Math.min(1.6,m.stuerze*.2)+Math.min(1.8,m.sturz*.05)+Math.min(2,m.inv*.36)+Math.min(1.3,m.luft*.2)+Math.min(1.4,m.L/520)+Math.min(.7,gruen*.012)+Math.min(.5,wasser*.03)+Math.min(.5,tiere*.03)+({holz:.6,haenger:.7,giga:.6,wasser:1.1,maus:.7,kinder:.5,bob:.4,mine:1,dreh:1.1,schwing:.9,steh:.7,motorrad:.8,hybrid:.7,flug:1,fluegel:.8,sturzflug:.9,hyper:.7,rohr:1.3,floss:2,platsch:1.6,wasserachter:1.2}[b.k]||.4);
    i=.6+kmh/22+Math.max(0,m.gmax-2)*.75+Math.max(0,-m.gmin)*.9+m.inv*.32+Math.max(0,m.lat-1.2)*.8;u=.5+m.inv*.42+kmh/45+Math.max(0,m.lat-1.2)*.7+Math.max(0,m.gmax-3)*.4;if(K.nass)i*=.75;if(K.dr===1)u+=1.4}
  const nf=K.nass?.75:1,iT=K.antr?[]:[['Tempo',kmh/22*nf],['Druck in Tälern und Loopings',Math.max(0,m.gmax-2)*.75*nf],['Abheben auf Hügeln',Math.max(0,-m.gmin)*.9*nf],['Überschläge',m.inv*.32*nf],['Seitenkräfte in Kurven',Math.max(0,m.lat-1.2)*.8*nf]],uT=K.antr?[]:[['Überschläge',m.inv*.42],['Tempo',kmh/45],['Seitenkräfte in Kurven',Math.max(0,m.lat-1.2)*.7],['Druck in Tälern und Loopings',Math.max(0,m.gmax-3)*.4],['Drehende Wagen',K.dr===1?1.4:0]];
  let warn='';if(!K.antr){if(m.gmax>6.6||m.gmin<-2.4||m.lat>3.4){a*=.62;i*=1.25;warn=m.lat>3.4?'Zu starke Seitenkräfte. Kurven neigen oder langsamer fahren.':m.gmax>6.6?'Zu hoher Druck in den Tälern. Flachere Übergänge bauen.':'Zu starke Abhebekräfte auf den Hügeln.'}else if(m.L<150){a*=.7;warn='Die Strecke ist sehr kurz.'}}
  return{a:clamp(a,0,10),i:clamp(i,0,10),u:clamp(u,0,10),iT,uT,warn,tiere:seen.size}}
/* Belegte Felder: Station und niedrige Strecke */
function bahnFelder(b){const K=KAT[b.k],[w,d]=masse(K,b.r),L=[],s=new Set();for(let z=0;z<d;z++)for(let x=0;x<w;x++){L.push([b.x+x,b.z+z]);s.add(ci(b.x+x,b.z+z))}if(b.sp)for(const p of b.sp.X){const x=p.x/Z|0,z=p.z/Z|0;if(!inn(x,z))continue;const c=ci(x,z);if(!s.has(c)&&p.y-Math.max(hAt(p.x,p.z),S.W[c])<(K.haengt?4.6:2.4)){s.add(c);L.push([x,z])}}return L}
function bahnTuer(b,aus){const K=KAT[b.k],lz=(aus?1:-1)*(K.d-1)/2*Z,p=ort(b,Z-.6,lz),q=ort(b,Z*1.5,lz);return{p,c:[Math.floor(q[0]/Z),Math.floor(q[1]/Z)]}}
/* Neu berechnen nach jeder Änderung */
function bahnNeu(b){if(b.tf)testEnde(b);for(let i=0;i<S.O.length;i++)if(S.O[i]===b.id)S.O[i]=0;neigen(b);b.pf=probefahrt(b,b.sp);if(b.zu){if(b.pf.haengt===undefined){b.wert=werten(b,b.sp,b.pf);b.mess=b.pf.m;b.a=b.wert.a;b.i=b.wert.i;b.u=b.wert.u}}for(const[x,z]of bahnFelder(b))if(inn(x,z)&&!S.P[ci(x,z)])S.O[ci(x,z)]=b.id;b.ver=(b.ver||0)+1}
/* Kurven nach dem erwarteten Tempo neigen. Die Lage der Strecke ändert sich dadurch nicht */
function neigen(b){const K=KAT[b.k];b.sp=spur(b);if(K.antr||K.nass&&!K.rinne&&!K.neig||b.flach){for(const t of b.teile)if(t.b)t.b=0;b.sp=spur(b);return}const v=probefahrt(b,b.sp).vi,mx=(K.nk||(K.rinne?80:K.haengt?62:b.k==='holz'?52:b.k==='maus'?50:72))*Math.PI/180;let ch=0;
  b.teile.forEach((t,i)=>{if(t.a==='g'&&t.d){const a=b.sp.ab[i],e=b.sp.ab[i+1],w=v[(a+e)>>1]||v[a]||5,R=K.r[t.R?1:0],n=Math.round(-Math.sign(t.d)*Math.min(mx,Math.atan(w*w/(R*G9))*.95)*180/Math.PI);if(n!==t.b){t.b=n;ch=1}}else if(t.a==='dub'){const a=b.sp.ab[i],w=v[a+8]||6,n=Math.min(mx,Math.atan(w*w*.8/(t.R*G9)));if(Math.abs(n-(t.b||0))>.01){t.b=n;ch=1}}});if(ch)b.sp=spur(b)}
const teilPreis=(b,sp,i)=>Math.max(1,(sp.ab[i+1]-sp.ab[i])*DS)*KAT[b.k].pm;
/* ── Fertige Entwürfe ── Kurzschrift: s Gerade, l/r Kurve (L/R weit), +n/-n neue Steigung in Grad, k Kette, B Bremse, C Katapult, O Loop, K Korkenzieher, I Halblooping, D Sturz, H Hügel, */
function ausText(t){const o=[];for(const w of t.trim().split(/\s+/)){const m=/^(\d*)([a-zA-Z])([+-]\d+|0)?(\^)?(k)?$/.exec(w);if(!m)throw Error(w);const n=+(m[1]||1),c=m[2],p=m[3]?+m[3]:null;for(let i=0;i<n;i++){const l=o[o.length-1],p0=l&&l.a==='g'?l.p:0;const P=p===null?p0:p;if(c==='s')o.push({a:'g',p:P,b:0,l:8});else if('lrLR'.includes(c)){const s=c==='l'||c==='L'?1:-1;o.push({a:'g',d:s,R:c==='L'||c==='R'?1:0,p:P,b:m[4]?-s*(c==='L'||c==='R'?35:50):0})}else if(c==='B')o.push({a:'g',p:P,b:0,l:8,br:1});else if(c==='C')o.push({a:'g',p:P,b:0,l:8,bo:1});else if(c==='O')o.push({a:'loop',s:1});else if(c==='K')o.push({a:'kork',s:1});else if(c==='I')o.push({a:'imm',s:1});else if(c==='D')o.push({a:'sturz',s:1});else if(c==='H'){o.push({a:'g',p:25,b:0,l:5},{a:'g',p:0,b:0,l:4},{a:'g',p:-25,b:0,l:4},{a:'g',p:0,b:0,l:5})}if(m[5])o[o.length-1].kt=1}}return o}
const ENTWURF={
kinder:[['Kleiner Drache','s s+18k 3s+18k s0k 2l^ s-20 s0 H 2l^ s+12 s0 2r^ s-14 s0'],['Drachennest','s s+18k 4s+18k s0k 2r^ s-20 s0 2r^ s+18 s0 s-18 s0 2l^ 2l^ s-12 s0 H']],
stahl:[['Feuervogel','s s+25k 6s+25k s0k 2L^ s-40 2s-40 s0 s O s 2L^ s+25 s0 s-25 s0 K 2l^ H'],['Doppelschleife','s s+25k 8s+25k s0k 4L^ s-50 3s-50 s0 s O 2s O s 2L^ 2s s+20 s0 s-20 s0 2L^ K'],['Wirbelwind','s s+25k 7s+20k s0k 2R^ s-50 2s-40 s0 K 2r^ s 2s s+25 s+25 s0 s-25 s-20 s0 s s O s 3R^ K']],
holz:[['Alter Fritz','s s+25k 6s+25k s0k 2L^ s-45 2s-45 s0 s+30 s0 s-30 s0 2L^ s+25 s0 s-25 s0 H H 2L^ H H'],['Donnerbalken','s s+25k 7s+25k s0k 4l^ s-50 3s-45 s0 2s+30 s0 s-20 s0 H 4r^ 3s+15 s0 s-20 s-20 s0 H 3l^']],
haenger:[['Nachtfalke','s s+25k 7s+25k s0k 2L^ s-45 3s-45 s0 O s 3L^ s+20 s0 s-20 s0 K s 2R^'],['Fledermaus','s s+15k 7s+25k s0k 2r^ s-45 3s-45 s0 2R^ s s s O 2s s K 4r^ s+20 s0 2s-20 s0']],
maus:[['Käsekiste','s s+25k 4s+25k s0k 2l s-10 2s 2r s 2l s-10 2l s-25 s0 s+18 s0 2r s-32 s0 B B 2l'],['Kellerflitzer','s s+25k 5s+25k s0k 2r s 2r 2s 2l s-12 2l s0 s 2r s-25 s0 2r s+14 s0 s-25 s0 2l']],
wasser:[['Biberbach','s s+25k 4s+25k s0k 2l 2s 2l s-14 s0 2s 2r s 2r s-35 s-35 s0 2s'],['Holzfällerfahrt','s s+25k 5s+25k s0k 2r s 2r s-30 s0 2s 2r s+20k s+20k s0 2l s s-35 s-35 s0 3s']],
bob:[['Eiskanal','s s+25k 6s+25k s0k 2l^ s-18 2r^ 2r^ s-12 2l^ 2l^ s-14 2l^ s0 s'],['Schneekönigin','s s+25k 7s+25k s0k 2R^ s-16 2r^ 2l^ s-14 2l^ 2r^ s-12 2r^ 2r^ s0']],
giga:[['Schwarzer Pfeil','s 4C 2s s+55 2s+55 s0 s-55 2s-55 s0 2L^ s+30 s+30 s0 s-30 s-30 s0 s 2L^ 2s O 2s s+25 s0 s-25 s0'],['Überschall','s 4C s+75 s+75 s0 s-75 s-55 s0 4l^ s+30 3s+20 3s+20 s0 s-20 s-30 s-15 s-10 s0 K 2s 4l^']],
safari:[['Rundblick','3s 2L 5s 2L 6s 2R s 2L 3s'],['Große Tierrunde','4s 2R 8s 2R 4s 2L 3s 2R 6s']],
parkbahn:[['Dampfrunde','2s 2L 5s 2L 9s 2L 5s'],['Lange Parkrunde','4s 2L 10s 2L 14s 2L 10s']],
raupe:[['Apfelhain','s+18 s+18 s0 2l s-18 s-18 s0 H 2l s+12 s0 s-12 s0 s'],['Großer Obstgarten','s s+18 s0 s-18 s0 2r s+18 s+18 s0 2r s-18 s-18 s0 2l s 2r H 2r s']],
mine:[['Goldrausch','s s+20k s+25k s+25k 5s+25k s0k 2R^ s-25 s-25 s0 2r^ s-20 s-20 s-20 s0 2r^ 2s 2l^ s 4L^ s-25 s-25 s-25 s0 s H'],['Silberschacht','s s+25k 5s+25k s0k 2R^ s-35 s0 2r^ 2l^ s-25 s0 2r^ 2r^ s+20 s0 s-25 s0 2l^ H 2r^']],
dreh:[['Kreisel','s s+25k 4s+25k s0k 2l s 2l s-14 s0 2r s 2r s-20 s0 2l s 2l s-25 s0 B 2l'],['Tanzmaus','s s+25k 5s+25k s0k 2r s 2r s 2l s-14 s0 2l s 2r s-25 s0 2r s+14 s0 s-25 s0 B 2r']],
schwing:[['Adlerschwinge','s s+25k 5s+25k s0k 2l^ s-25 s0 2r^ 2r^ s-20 s0 2l^ 2l^ s-18 s0 2l^ s 2r^'],['Wipfelflug','s s+25k 6s+25k s0k 3R^ s-30 s0 2l^ s-20 s0 2r^ s 2r^ s-20 s0 2l^ 2r^ s+14 s0 s-14 s0']],
steh:[['Standhaft','s s+25k 7s+25k s0k 2l^ s-45 3s-45 s0 O s 2L^ 2s s+25 s0 s-25 s0 2L^ K H'],['Kopfstand','s s+20k 8s+25k s0k 4R^ s-40 3s-45 s0 O 2s s s K 2R^ s+12 2s+12 s0 s-22 s-17 s0 2R^']],
motorrad:[['Steilkurve','s 3C s+25 s+25 s+25 s+20 s0 2l^ s-25 s-20 s0 2l^ s s H s 2L^ s s 2C 2s+25 s+25 s+25 s+25 s0 s-25 s0 3L^ s H'],['Nachtrennen','s 4C 4L^ 5s+30 s0 3s-30 s0 5l^ 3s 2r^ s 4C 3L^']],
hybrid:[['Eisenholz','s s+15k 7s+20k 7s+10k s0k 2l^ s-75 s-75 s0 3s+25 s+30 s+30 s0 s-30 s0 K 2L^ s+30 s+30 s0 s-20 s-30 s-30 s-30 s0 H 2L^ K'],['Zimmermanns Rache','s s+15k s+15k 9s+20k s+25k s0k 2R^ s-75 s-75 s0 s+45 s+40 s+45 s+45 s0 s 2s-45 s-45 s0 2R^ s s s s K 2s H 2R^ 2s H s s O']],
flug:[['Cape und Maske','s s+25k 7s+25k s0k 2L^ s-45 3s-45 s0 O s 2L^ s+20 s0 s-20 s0 2L^ K s'],['Über den Wolken','s s+10k 8s+20k s0k 4r^ s-40 s-30 s0 s+20 s+20 s+15 s0 s-20 s0 2s K 4R^ 2s K s 2R^']],
fluegel:[['Kondor','s s+15k 8s+25k s0k s0k 2L^ s-40 s-45 s0 O K 2l^ s+25 s+25 2s+10 s0 s-25 s0 K 2L^'],['Schwalbenflug','s 4C s+45 s+45 s+45 s+35 s0 2r^ s-45 s-35 s0 2s K s 2R^ 2s s s O K 2R^ H']],
sturzflug:[['Abgrund','s s+15k s+25k 10s+15k s0k 2l^ B B s-70 s-55 s0 O 2L^ 2s 2s 2s 2s s+30 s+30 s+30 s0 s-25 s-30 s0 2L^'],['Klippenspringer','s s+25k 9s+25k s0k 4r^ s-80 s-60 s0 2s 2s s O 3r^ s+25 s0 s-25 s0 2r^']],
hyper:[['Himmelsstürmer','s s+15k 11s+25k s0k 3l^ s-30 s-30 4s-50 s0 s 2s+30 2s+20 s0 s-30 s-10 s0 s+10 s+10 s0 s-25 s-15 s0 2l^ 2l^ s+25 2s+25 s0 s-25 s-10 s0 H'],['Wellenkönig','s 3s+15k s+25k 9s+25k s0k 4l^ s-40 2s-50 s0 2s+30 s0 2s-30 s0 s+15 s+15 s0 s-20 s-25 s0 4l^']],
kanal:[['Schwanenrunde','2s 2l 3s 2r s 2l 4s 2l 3s 2l 2s'],['Dornröschens Bach','3s 2L 4s 2l 2s 2r 2s 2r 2s 2l 3s 2L 4s']],
rohr:[['Blauer Tunnel','s s+15k 4s+25k 4s+25k s0k 2r^ s-14 2r^ 2r^ s 2l^ 2l^ s-10 2l^ s0'],['Schneckenhaus','s s+25k 5s+25k s0k 2r^ s-10 6r^ s-10 2r^ s-14 2l^ s0 2s']],
floss:[['Wildbach','s s+18k 3s+18k s0k 2l s-10 s0 2r 2r s-12 s0 2l s 2l s-20 s0 2s 2l s'],['Tosende Klamm','s s+18k 5s+18k s0k 2R s-14 s0 2l s 2r s-14 s0 2r s 2l s-20 s0 2r s 2r s-12 s0 2s']],
platsch:[['Große Welle','s s+25k 5s+25k s0k 4L s-36 2s-36 s0 4s'],['Doppelter Platscher','s s+25k 4s+25k s0k 2R s-36 s-36 s0 3s 2R s+25k 3s+25k s0k s-36 2s-36 s0 3s']],
wasserachter:[['Seeadler','s s+25k 5s+25k s0k 2L^ s-45 s-45 s0 s+25 s0 s-25 s0 2L^ 3s 2L^ H s'],['Poseidon','s s+25k 7s+25k s0k 4R^ s-50 2s-50 s0 2s s+25 s0 s-25 s0 2R^ 3s 2l^ H']],
};
