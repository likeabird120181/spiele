'use strict';
/* ───── Betrieb: Fahrplan, Belegung, andere Züge, eigener Zug ───── */
let G=null,ZUEGE=[],FZ=[],T=0,paused=true,view=0,msgT=0,fin=false;
const de=(n,d=0)=>n.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d}),pz=n=>String(n).padStart(2,'0');
const clock=(t,s=true)=>{t=Math.floor(t);return pz((t/3600|0)%24)+':'+pz((t/60|0)%60)+(s?':'+pz(t%60):'')};
const say=(x,c='',d=5)=>{const m=$('msg');m.textContent=x;m.className=c;m.hidden=false;msgT=d};
// Bremskurven getrennt nach Zuglänge: erst beschleunigen, wenn auch der letzte Wagen die langsamere Strecke verlassen hat.
const bremskurve=(p,len)=>{const m=new Float32Array(p.N+1);for(let i=0;i<=p.N;i++){let q=999;for(let j=Math.max(0,Math.ceil(i-len));j<=i;j+=5)q=Math.min(q,p.V[j]);m[i]=Math.min(q,p.V[i])/3.6*.96}for(let i=p.N-1;i>=0;i--)m[i]=Math.min(m[i],Math.sqrt(m[i+1]**2+1.1));return m};
const bereit=p=>{p.vb=bremskurve(p,KL);p.vbLang=bremskurve(p,2*KL);p.sg.forEach(g=>{if(g.x.t==='a')g.si=p.st.findIndex(q=>q.n===g.x.q.n)});return p};
for(const w of WEG)for(const p of w)bereit(p);
/* Belegung */
const frei=(z,r)=>r.every(k=>{const b=BEL.get(k);return!b||b===z}),nehmen=(z,r,e)=>{for(const k of r)BEL.set(k,z);z.res.push({r,e})};
function lassen(z,alle){for(let i=z.res.length-1;i>=0;i--)if(alle||z.u-z.len>z.res[i].e+2)z.res.splice(i,1);for(const[k,b]of BEL)if(b===z&&!z.res.some(q=>q.r.includes(k)))BEL.delete(k)}
// Zug auf die Strecke setzen: Abschnitte unter dem Zug belegen
function setzen(z){const p=z.p,S=p.sg;z.k=S.findIndex(g=>g.u>z.u+.5);if(z.k<0)z.k=S.length;z.f=z.k;z.res=[];const a=[];for(let i=z.k-1;i>=-1;i--){const e=i<0?S[0].u:S[i].e,r=i<0?p.r0:S[i].r;a.push([r,e]);if((i<0?0:S[i].u)<z.u-z.len)break}if(!a.every(([r])=>frei(z,r)))return false;for(const[r,e]of a)nehmen(z,r,e);return true}
function sperren(z,vor,max){const S=z.p.sg;while(z.f<S.length&&z.f-z.k<max&&S[z.f].u-z.u<vor){const g=S[z.f];if(g.x.t==='a'&&g.si!==undefined&&g.si>=(z.i0||0)){if(z.i<g.si||z.i===g.si&&!(z.st==='halt'&&T>=z.t0+z.p.dep[z.i]-12&&z.gab))break}if(!frei(z,g.r))break;nehmen(z,g.r,g.e);z.f++}}
function fernbilder(){for(const i of[0,1]){const S=SIG['F'+(i?-1:1)],Z=FZ.filter(z=>z.p===FWEG[i]);for(let k=S.length-1;k>=0;k--){const g=S[k],e=S[k+1]?.u??1e9,z=Z.find(z=>z.u>g.u&&z.u-z.len<e||z.hu&&z.u<=g.u&&z.hu>g.u-60&&z.hu<=g.u&&z.w>4);g.zug=z;g.bild=z?0:S[k+1]&&!S[k+1].bild?2:1}}}
function bilder(){for(const k in SIG)if(k[0]!=='F')for(const g of SIG[k])g.bild=g.zs=0;fernbilder();if(STOER)for(const g of STOER.tot)g.bild=-1;for(const z of ZUEGE)for(let i=z.k;i<z.f;i++){const g=z.p.sg[i];g.x.bild=i===z.f-1?2:1;g.x.zs=g.v;g.x.wer=z.p.L.id}signalbilder()}
/* ───── Gleiswechsel ─────
   Ab und zu ist das eigene Gleis zwischen zwei Bahnhöfen gesperrt, höchstens einmal je Fahrt. Dann fahren alle Züge dieser Richtung über die Überleitstellen
   auf dem Gegengleis, und wer zuerst kommt, belegt den eingleisigen Abschnitt. WA: Fahrwege der laufenden Fahrt */
let WA=WEG,STOER=null;
function stoerWahl(p,i0,i1){const T_=self.STEST;let vor=0;try{vor=+localStorage.getItem('sbahn-stoer')||0}catch{}let u=null;if(T_||opt.stoer&&Math.random()<(vor?.15:.4)){const L=UEL.map(u=>{const w=p.W.find(w=>w.k===u.k&&Math.min(w.a,w.b)<=u.P&&Math.max(w.a,w.b)>=u.Q+188);if(!w)return null;const m=w.u+((u.P+u.Q)/2+94-w.a)*p.d,i=p.st.findIndex(q=>q.u>m)-1;return i>=i0&&i<i1?{...u,i,d:p.d}:null}).filter(Boolean);u=T_?L[T_.n%L.length]:L[Math.random()*L.length|0]}
  if(u){u.art=T_?T_.art:Math.random()<.6?0:1;u.tot=SIG[u.k+u.d].filter(g=>g.s>u.P&&g.s<u.Q+188)}try{localStorage.setItem('sbahn-stoer',u?1:0)}catch{}return u}
function umwege(u){STOER=u;WA=!u?WEG:WEG.map((w,l)=>w.map(p=>{if(p.d!==u.d||!p.W.some(w=>w.k===u.k&&Math.min(w.a,w.b)<=u.P&&Math.max(w.a,w.b)>=u.Q+188))return p;const q=weg(p.L,p.d,u);for(const k of['halt','arr','dep','tp','dau','ph'])q[k]=p[k];return bereit(q)}))}
/* Fahrtnummer: jede Linie fährt alle zehn Minuten */
function neuerZug(p,t0,o={}){return{p,t0,u:p.halt[0],v:0,a:0,i:0,i0:0,st:'halt',tuer:0,tr:0,n:1,len:KL,art:'S',res:[],k:0,f:0,versp:0,gab:1,x:0,z:0,...o}}
// Ein Drittel Langzüge, davon die Hälfte gemischt. Fahrtnummer statt Zufall pro Modellaufbau, damit die Lackierung stabil bleibt.
const KI_FORM=[[0,1],[0],[1],[1,1],[1],[0],[1,0],[0],[1],[0,0],[1],[0]];
function kiZug(p,t0){const k=Math.round((t0-p.ph)/TAKT)+2*Number(p.L.id.slice(1))+(p.d<0?5:0),farben=KI_FORM[(k%KI_FORM.length+KI_FORM.length)%KI_FORM.length];return neuerZug(p,t0,{n:farben.length,len:zugLen('S',farben.length),farben})}
const kiV=z=>z.n===2?z.p.vbLang:z.p.vb;
function einsetzen(p,t0){const t=T-t0;if(t<-50||t>p.dau+50)return;const z=kiZug(p,t0);let i=p.st.findIndex((q,i)=>t<p.dep[i]);if(i<0)i=p.st.length-1;z.i=i;if(t>=p.arr[i]||!i){z.u=p.halt[i];z.ta=t0+p.arr[i]}else{let a=Math.round(p.halt[i-1]),b=Math.round(p.halt[i]);while(a<b-60&&p.tp[a]<t)a+=5;z.u=a;z.st='fahrt';z.v=Math.min(kiV(z)[a],Math.sqrt(1.1*Math.max(0,p.halt[i]-a)))*.9}if(setzen(z))ZUEGE.push(z);return z}
let trips=new Set();
function takt(){WA.forEach((w,l)=>w.forEach((p,r)=>{const n0=Math.floor((T-p.ph)/TAKT)-Math.ceil(p.dau/TAKT)-1;for(let n=n0;n<=n0+Math.ceil(p.dau/TAKT)+3;n++){const t0=p.ph+n*TAKT,k=l+'|'+r+'|'+n;if(trips.has(k)||T<t0-50||T>t0+p.dau)continue;if(T<t0+60||!takt.lief){if(takt.lief&&G){const z=kiZug(p,t0);if(!setzen(z))continue;ZUEGE.push(z)}else einsetzen(p,t0);const z=ZUEGE[ZUEGE.length-1];if(z&&opt.stoer&&Math.random()<.3)z.versp=15+Math.random()*60}trips.add(k)}}));takt.lief=1}
/* Andere S-Bahnen */
function kiSchritt(z,dt){const p=z.p;if(z.st==='halt'){z.v=0;z.ta??=T;const w=T-z.ta;if(w>1.2&&!z.tr&&z.tuer===0&&!z.zu&&!z.leer){z.tr=1;const q=p.st[z.i];if(LB.has(q.c+q.n))oeffnen(z,q,Math.round(DICHTE(q)*(.25+Math.random()*.4)*(z.i?1:0)),z.i===p.st.length-1)}
    if(z.i===p.st.length-1){if(w>40&&z.tr>0){z.tr=-1;z.leer=1}if(p.kehr&&!z.kehr&&z.leer&&z.tuer===0&&z.f>z.k){z.kehr=1;z.st='fahrt';z.a=0}else if(w>(z.kehr?20:95)&&Math.hypot(z.x-kam.position.x,z.z-kam.position.z)>(z.kehr?700:380))z.ende=1}else if(!z.zu&&z.tr>0&&w>19&&T>=z.t0+p.dep[z.i]+z.versp-5&&(!steigen(z)||w>50)){z.tr=-1;z.zu=1;z.versp*=.6}
    if(z.zu&&z.tuer===0&&z.f>z.k){z.st='fahrt';z.zu=0;z.i++;z.ta=undefined;z.a=0}}
  else{const S=p.sg,zi=z.kehr?p.kehr:p.halt[z.i],h=zi-z.u,sig=z.f<S.length?S[z.f].u-14-z.u:1e9,d=Math.min(h,sig),vt=Math.min(kiV(z)[clamp(z.u|0,0,p.N)],Math.sqrt(1.15*Math.max(0,d))),A=clamp((vt-z.v)/.5,-1.1,Math.min(.85,14/Math.max(1,z.v)));z.a+=clamp(A-z.a,-2*dt,1*dt);z.v=Math.max(0,z.v+z.a*dt);if(d>.4)z.v=Math.max(z.v,.25);else z.v=0;z.u+=z.v*dt;if(h<.45){z.u=zi;z.v=z.a=0;z.st='halt';z.ta=T}}
  tuerlauf(z,dt)}
const tuerlauf=(z,dt)=>{if(z.tr>0&&z.tuer<1)z.tuer=Math.min(1,z.tuer+dt/2);if(z.tr<0){z.tuer-=dt/2.4;if(z.tuer<=0){z.tuer=0;z.tr=0;return true}}return false};
function netz(z,vor,max){const S=z.p.sg;while(z.k<S.length&&z.u>S[z.k].u){z.k++;if(z.f<z.k)z.f=z.k}lassen(z);sperren(z,vor,max)}
/* Fernbahn */
let fT=[5,40];
function fern(dt){for(const d of[0,1]){fT[d]-=dt;if(fT[d]<0){const a=['I','R','G','I','R'][Math.random()*5|0],p=FWEG[d],L=zugLen(a);if(!FZ.some(z=>z.p===p&&z.u<L+400)){FZ.push({p,fern:1,art:a,u:-L*.2,v:{I:38,R:36,G:24}[a],vm:{I:38,R:36,G:24}[a],len:L,n:1,tuer:0,hu:a==='R'||a==='I'&&Math.random()<.5?(d?FERN.b-FERN.a-3500:3500)+L/2:0,w:35,x:0,z:0});fT[d]=130+Math.random()*150}else fT[d]=25}}
  for(let i=FZ.length-1;i>=0;i--){const z=FZ[i];if(z.steht)continue;let vt=z.vm;if(z.hu)vt=Math.min(vt,Math.sqrt(1.1*Math.max(0,z.hu-z.u)));for(const o of FZ)if(o!==z&&o.p===z.p&&o.u>z.u)vt=Math.min(vt,Math.sqrt(1.1*Math.max(0,o.u-o.len-60-z.u)));for(const g of SIG['F'+z.p.d])if(g.u>z.u+8&&FZ.some(o=>o!==z&&o.p===z.p&&o.u>g.u&&o.u-o.len<(SIG['F'+z.p.d][g.i+1]?.u??1e9)))vt=Math.min(vt,Math.sqrt(1.1*Math.max(0,g.u-12-z.u)));z.v+=clamp(vt-z.v,-.9*dt,.5*dt);if(z.hu&&z.hu-z.u<.6){z.v=0;z.w-=dt;if(z.w<0)z.hu=0}else if(z.hu)z.v=Math.max(z.v,.25);z.u+=z.v*dt;if(z.u-z.len>z.p.N){if(z.m)z.m.weg();FZ.splice(i,1)}}}
const STEHT=(()=>{const c=TRS.M,a=7980,n=360,p={N:n,d:1,X:[],Y:[],Z:[],A:[],W:[{c,k:'M',a,b:a+n,l:n,u:0}]};for(let i=0;i<=n;i++){const o=ort(c,a+i,27);p.X.push(o[0]);p.Y.push(o[1]);p.Z.push(o[2]);p.A.push(wink(c,a+i))}return p})();
/* Zugmodelle in Kameranähe */
// Züge auf den Gleisen 6 und 7 am Ostbahnhof
const OSTZ=[ogl.b,ogl.c].map(f=>{const c=TRS.M,a=OB-190,n=380,p={N:n,d:1,X:[],Y:[],Z:[],A:[],W:[{c,k:'M',a,b:a+n,l:n,u:0}]};for(let i=0;i<=n;i++){const o=ort(c,a+i,f(a+i)),q=ort(c,a+i+1,f(a+i+1));p.X.push(o[0]);p.Y.push(o[1]);p.Z.push(o[2]);p.A.push(Math.atan2(q[2]-o[2],q[0]-o[0]))}return p});
function modelle(){const x=kam.position.x,z=kam.position.z;for(const q of[...ZUEGE,...FZ]){pos(q.p,q.u-q.len/2,0,0,_o);q.x=_o[0];q.z=_o[2];const d=Math.hypot(q.x-x,q.z-z),R=SICHT()*.95;if(d<R&&!q.m){q.m=new Modell(q.art==='S'&&(q===G?opt.lack:h2(q.t0,q.p.d*3)<.5)?'S1':q.art,q.n,q.art==='S'?[q.p.L.id,q.p.st[q===G?G.i1:q.p.st.length-1].n]:null,q.farben);szene.add(q.m.g)}else if(d>R+120&&q.m&&q!==G){q.m.weg();q.m=null}if(q.m){const s=q.p.st?.[clamp(q.i|0,0,q.p.st.length-1)]?.side||1;q.m.stellen(q.p,q.u,q===G?(G.side<0?q.tuer:0):s<0?q.tuer:0,q===G?(G.side>0?q.tuer:0):s>0?q.tuer:0)}}}
/* Straßenverkehr */
const AUTOS=[];let AM=null;
// Fahrspur auf dem tatsächlich gezeichneten Straßen-Punktzug, nicht auf dem ursprünglichen Zonenplan.
// Tangente aus dem Straßenstück: damit folgen auch Fahrzeuge den Verschwenkungen vor Bahnhöfen.
function fahrspur(c,s,v,d){
  const Z=zoneBei(c,s,v),L=LAENGS[Z];if(!L?.length||s<5||s>c.N-5)return null;
  const q=ruecken(c,s,v,Z,L[0]),o=ort(c,s,v*q),a=wink(c,s),C=Math.cos(a),S=Math.sin(a);
  let best=null,dd=16;
  const i=Math.floor(s/SEG),pl=[plan3(c,i)];if(s-i*SEG<14&&i>0)pl.push(plan3(c,i-1));if((i+1)*SEG-s<14&&(i+1)*SEG<c.N)pl.push(plan3(c,i+1));
  for(const P of pl)for(const r of P.str){if(r.t!=='s'||r.w!==7)continue;for(let j=1;j<r.p.length;j++){
    const [x,z]=r.p[j-1],[x1,z1]=r.p[j],dx=x1-x,dz=z1-z,k=Math.hypot(dx,dz);if(k<.1)continue;
    const u=dx/k,w=dz/k,dir=u*C+w*S;if(Math.abs(dir)<.85)continue;
    const h=((o[0]-x)*u+(o[2]-z)*w)/k;if(h<-.015||h>1.015)continue;
    const t=clamp(h,0,1),X=x+t*dx,Y=z+t*dz,e=(X-o[0])**2+(Y-o[2])**2;if(e>=dd)continue;
    const f=d*Math.sign(dir),ux=u*f,uz=w*f;dd=e;best={x:X-uz*1.65,z:Y+ux*1.65,w:Math.atan2(uz,ux),q};
  }}
  if(!best||wasser(best.x,best.z)<5)return null;
  return best;
}
function verkehr(dt){const c0=naechste(kam.position.x,kam.position.z,true);if(!AM){AM=['auto','kombi','bus','lkw','limo','suv','transp'].map(k=>{const G=new T3.Group();G.l=[...PRO[k].t,...PRO[k].licht].map(([g,m])=>{const I=new T3.InstancedMesh(g,m,24);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.count=0;I.bunt=!m.fest&&m!==MT.licht;if(I.bunt)I.setColorAt(0,_c);else if(m===MT.licht)I.castShadow=false;G.add(I);return I});szene.add(G);return G});for(let i=0;i<[14,26,34][stufe()];i++)AUTOS.push({c:null,k:[0,0,0,1,1,1,4,4,4,5,5,6,6,2,3][Math.random()*15|0],f:LACK[Math.random()*10|0]})}
  const N=[0,0,0,0,0,0,0];if(c0)for(const a of AUTOS){if(a.c){a.s+=a.d*a.w*dt;const e=Math.hypot(an(a.c.X,a.s)-kam.position.x,an(a.c.Z,a.s)-kam.position.z);if(e>520||a.s<5||a.s>a.c.N-5||!(LAENGS[zoneBei(a.c,a.s,a.v)]||[]).length)a.c=null}
    if(!a.c){const s=c0[1]+(Math.random()-.5)*900;a.v=Math.random()<.5?-1:1;if(s<10||s>c0[0].N-10)continue;const L=LAENGS[zoneBei(c0[0],s,a.v)];if(!L?.length||Math.abs(s-c0[1])<120&&T-(verkehr.t0||0)>3)continue;Object.assign(a,{c:c0[0],s,d:Math.random()<.5?1:-1,q:null,w:8+Math.random()*5})}
    const f=fahrspur(a.c,a.s,a.v,a.d);if(!f||a.q!==null&&Math.abs(f.q-a.q)>3){a.c=null;continue}a.q=f.q;
    const p=[f.x,0,f.z],y=hoehe(f.x,f.z),w=f.w,y2=hoehe(f.x+2*Math.cos(w),f.z+2*Math.sin(w));if(N[a.k]>=24)continue;const i=N[a.k]++;_e.set(0,-w,Math.atan2(y2-y,2),'YZX');_m.compose(_pp.set(p[0],y+.02,p[2]),_q.setFromEuler(_e),_ps.set(1,1,1));for(const I of AM[a.k].l){I.setMatrixAt(i,_m);if(I.bunt)I.setColorAt(i,_c.setRGB(...(a.k===2?[.75,.12,.08]:a.f)))}}
  _e.order='XYZ';if(!verkehr.t0)verkehr.t0=T;AM.forEach((G,k)=>{for(const I of G.l){I.count=N[k];I.instanceMatrix.needsUpdate=true;if(I.bunt)I.instanceColor.needsUpdate=true}})}
/* Flugzeug im An- und Abflug */
let FL=null;function flug(){const c=TRS.D;const d=Math.hypot(kam.position.x-c.X[4500],kam.position.z-c.Z[4500]);if(d>4200){if(FL)FL.visible=false;return}if(!FL){const S=new Sammler();S.r(0,0,0,0);flieger(S,[.8,.12,.1],0);FL=S.bau();szene.add(FL)}const t=T%110,s=4500-2600+t*72,o=ort(c,clamp(s,4100,c.N),131),e=s<4100?s-4100:s>c.N?s-c.N:0;const a=wink(c,s<4100?4100:c.N),q=T%220>110,L=q?Math.max(0,(s-4550)*.13):Math.max(0,(4250-s)*.055);const b=ort(c,clamp(s,4100,c.N),131);FL.visible=t<75;FL.position.set(b[0]+Math.cos(a)*e,Math.max(hoehe(c.X[4500],c.Z[4500]),6)+4+L,b[2]+Math.sin(a)*e);FL.rotation.order='YZX';FL.rotation.set(0,-a,q?(s>4550?.13:0):s<4250?.03:0)}

/* ───── Eigener Zug ───── */
const NM={5:'Fahren 5',4:'Fahren 4',3:'Fahren 3',2:'Fahren 2',1:'Fahren 1',0:'Rollen','-1':'Bremsen 1','-2':'Bremsen 2','-3':'Bremsen 3','-4':'Bremsen 4','-5':'Bremsen 5','-6':'Schnell'};
function setN(n){n=clamp(n,-6,5);if(G){if(n!==G.hb&&navigator.vibrate)try{navigator.vibrate(8)}catch{}G.hb=n;G.sifa=0}const y=5+(5-n)/11*90;$('knob').style.top=y+'%';$('lvl').innerHTML=n>0?`Fahren<small>Stufe ${n} von 5</small>`:n===0?'Rollen<small>kein Antrieb</small>':n===-6?'Schnell<small>Schnellbremse</small>':`Bremsen<small>Stufe ${-n} von 5</small>`;const t=$('trk');t.setAttribute('aria-valuenow',n);t.setAttribute('aria-valuetext',NM[n]);t.querySelectorAll('span').forEach(e=>e.classList.toggle('on',+e.dataset.n===n))}
const TAGZ=[10*3600+600,19*3600+1200,22*3600+1800,9*3600+1800,14*3600];
function start(){aufraeumen();const n=WEG[opt.li][opt.ri].st.length,i0=clamp(opt.von|0,0,n-2),i1=clamp(opt.bis??n-1,i0+1,n-1);umwege(stoerWahl(WEG[opt.li][opt.ri],i0,i1));const p=WA[opt.li][opt.ri];wetter(opt.wet);const t00=opt.and===2?(opt.wet===1?17:7)*3600+1800:TAGZ[opt.wet],t0=p.ph+Math.ceil((t00-p.ph)/TAKT)*TAKT;T=t0+p.dep[i0]-42;if(!i0)T=t0-42+0;
  G=neuerZug(p,t0,{sp:1,u:p.halt[i0],i:i0,i0,i1,n:opt.lang?2:1,len:KL*(opt.lang?2:1),tn:-5,t:0,nr:0,br:1,tr:0,ftr:0,side:p.st[i0].side,pax:i0?60+Math.random()*80|0:0,res2:[],rough:0,pen:0,why:[],en:0,u0:p.halt[i0],gab:0,jolt:0,slip:0,sifa:0,zb:0,pzb:null,auf:-1,ann:i0,held:0,nach:0,um:STOER?0:9});G.hb=-5;G.wag=opt.lang?2:1;
  trips=new Set([opt.li+'|'+opt.ri+'|'+Math.round((t0-p.ph)/TAKT)]);setzen(G);ZUEGE.push(G);takt.lief=0;takt();for(let i=0;i<2;i++){const q=FWEG[i],u=1200+Math.random()*1800,a=['I','G','R'][Math.random()*3|0];FZ.push({p:q,fern:1,art:a,u,v:28,vm:{I:38,R:36,G:24}[a],len:zugLen(a),n:1,tuer:0,hu:0,x:0,z:0})}FZ.push({p:STEHT,steht:1,fern:1,art:'I',u:270,v:0,len:zugLen('I'),n:1,tuer:0,x:0,z:0});OSTZ.forEach((p,i)=>FZ.push({p,steht:1,fern:1,art:i?'R':'S1',u:190+(i?66:SP),v:0,len:zugLen(i?'R':'S1'),n:1,tuer:0,x:0,z:0}));fT=[60,90];if(STOER)baustelle(STOER);
  document.documentElement.style.setProperty('--ln',p.L.c);document.body.classList.remove('mn');fin=false;view=0;$('cab').style.display='';$('cam').textContent='Außen';setN(-5);$('menu').hidden=true;$('dlg').hidden=true;$('hl').textContent=p.L.id;$('sf').hidden=!opt.sifa;$('wt').hidden=!opt.pzb;kamera(0);verkehr.t0=0;laden(kam.position.x,kam.position.z,1e9,true);LB.clear();LEUTE.length=0;belegen(kam.position.x,kam.position.z,0);paused=false;
  say(`${p.L.id} nach ${p.st[i1].n}. Türen ${G.side<0?'links':'rechts'} öffnen und die Fahrgäste einsteigen lassen.`,'',9);snd.init();hud();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}}
function aufraeumen(){baustelle(null);STOER=null;for(const z of[...ZUEGE,...FZ])z.m?.weg();ZUEGE=[];FZ=[];BEL.clear();LEUTE.length=0;LB.clear();G=null}
const wartet=()=>G&&steigen(G),halt=()=>G.p.st[G.i],E0=()=>G.u-G.p.halt[G.i]-(G.n2||0);
// Bei Langzügen liegt die Mitte des Zuges in Bahnsteigmitte: gleicher Haltepunkt an der H-Tafel
const canDoor=()=>G&&!G.fertig&&G.v===0&&E0()>-8&&E0()<=5.5;
const pen=(n,t)=>{G.pen+=n;G.why.push(t)};
function force(t,n){if(G.zb)return;G.zb=1;say('Zwangsbremsung: '+t,'bad',9);pen(n,t);for(let i=0;i<4;i++)snd.tone(620,.2,i*.26,.2,'square')}
const KLWAS=['Ein Rucksack klemmt','Ein Koffer klemmt','Ein Fahrgast steht','Ein Kinderwagen steht','Ein Fahrrad steht'];
function release(sd){if(!G||paused)return;if(G.klemm&&sd===G.side){G.klemm=0;G.tr=1;say('Die Tür ist wieder frei. Türen noch einmal schließen.','good',5);return}if(G.tuer){if(sd===G.side&&G.tr<0){G.tr=1;G.want=0;say('Türen gehen wieder auf.','',3)}return}
  const q=halt(),i=G.i;if(!canDoor())return say(G.v?'Türen gehen nur im Stand auf.':q&&E0()<=-8&&E0()>-130?'Der Zug steht noch nicht ganz am Bahnsteig. Vorziehen bis zur H-Tafel.':'Hier ist kein Bahnsteig.','bad');
  if(sd!==q.side){pen(10,'Türen auf der falschen Seite angefordert');return say('Falsche Seite. Hier liegt der Bahnsteig '+(q.side<0?'links':'rechts')+'.','bad')}
  if(i===G.i0&&msgT>3)$('msg').hidden=true;G.side=sd;G.tr=1;G.tuer=.01;G.st='halt';G.want=0;const last=i===G.i1,first=i===G.i0;if(G.offen===i){say('Türen gehen wieder auf.','',3);return}G.offen=i;const e=E0(),late=T-(G.t0+G.p.arr[i]);G.ta=T;const D=DICHTE(q);G.ein=last?0:Math.round(D*(1.6+Math.random()*1.4)*(first?1.6:1)*G.wag**.5);const aus=first?0:last?G.pax:Math.min(G.pax,Math.round(G.pax*(.12+Math.random()*.25)));G.pax=Math.min(500*G.wag,G.pax-aus+G.ein);oeffnen(G,q,Math.min(first?0:last?70:34,Math.ceil(aus*.6)),last);
  if(!first){if(G.um===2||G.um===3){G.nach=clamp(late,0,300);G.um=4}const w=late>0?Math.max(0,late-G.held-G.nach):late;G.nach=Math.max(0,G.nach-15);const pr=Math.max(0,Math.round(40-Math.max(0,Math.abs(e)-.6)*7)),pu=Math.max(0,Math.round(30-Math.max(0,Math.abs(w)-20)*.4)),co=Math.max(0,Math.round(30-G.rough));G.res2.push({n:q.n,e,late,pr,pu,co,p:pr+pu+co});say(`${Math.abs(e)<.6?'Punktgenau':de(Math.abs(e),1)+' m '+(e<0?'zu früh':'zu weit')} gehalten, ${Math.abs(late)<=20?'pünktlich':Math.round(Math.abs(late))+' s '+(late>0?'zu spät':'zu früh')}`,Math.abs(e)<2?'good':'',5)}G.rough=0;G.held=0}
function shut(){if(!G||paused||!G.tuer||G.tr<0)return;if(G.klemm)return say(`Die Tür ist blockiert. Erst die Türen ${G.side<0?'links':'rechts'} noch einmal freigeben.`,'bad',5);if(wartet()){say('Es steigen noch Fahrgäste um. Danach schließen die Türen.','',3);G.want=1;return}G.want=0;G.tr=-1;if(G.jamI!==G.i){G.jamI=G.i;G.jam=Math.random()<[.015,.035,.1][opt.and]*KLEMM}for(let i=0;i<3;i++)snd.tone(880,.2,i*.34,.12,'triangle');snd.say(G.i===G.i1?'Bitte nicht einsteigen.':'Zurückbleiben, bitte.')}
let KLEMM=1;
const limit=u=>{const V=G.p.V;let m=V[clamp(u|0,0,G.p.N)];for(let s=Math.max(0,u-G.len|0);s<=u;s+=5)m=Math.min(m,V[s]);if(G.auf>G.u)m=Math.min(m,40);return m};
function forces(u,v,tr,br){const p=G.p,m=(118e3*G.wag)+G.pax*75,aus=!p.T[clamp(u-30|0,0,p.N)],mu=(aus?[1.7,1.7,1.7,1.0,.8][opt.wet]:1.7)*m,wT=tr*Math.min(126e3*G.wag,2150e3*G.wag/Math.max(Math.abs(v),1)),wB=br*1.08*m,sl=wT>mu*.62||wB>mu?1:0,Ft=Math.min(wT,mu*.62),Fb=Math.min(wB,mu),k=Math.abs(an(p.K,u-30)),Fr=2200*G.wag+v*v*(aus?7:12)*(.6+.4*G.wag)+(k>1e-4?m*9.81*.65/Math.max(60,1/k-55):0),b=Math.max(0,u-G.len);return{m,Ft,Fb,Fr,Fg:-m*9.81*(an(p.Y,u)-an(p.Y,b))/G.len,sl,me:m*1.08}}
function move(v,f,dt){const d=f.Ft+f.Fg,r=f.Fb+f.Fr;let a;if(v===0){if(Math.abs(d)<=r)return 0;a=(d-Math.sign(d)*r)/f.me}else a=(d-Math.sign(v)*r)/f.me;let n=v+a*dt;if(v*n<0&&Math.abs(d)<=r)n=0;return n}
function stopAt(nt){let s=G.u,v=G.v,br=G.br,tr=G.ftr;for(let i=0;i<500&&v>.05;i++){br+=clamp(nt-br,-.21,.21);tr=Math.max(0,tr-.2);v=move(v,forces(s,v,tr,br),.3);s+=v*.3;if(s>G.p.N-5||s-G.u>2200)return 1e9}return v>.05?1e9:s}
const ACHS=[];{let o=0;for(let k=0;k<2;k++)for(const[,L]of BAU.S){for(const b of[DG4,L-DG4])for(const a of[-AX4,AX4])ACHS.push(o+b+a);o+=L}}
function wachsam(){if(!G||paused)return;if(G.pzb&&G.pzb.w>0){G.pzb.w=0;G.pzb.t=0;snd.tone(1000,.12,0,.1);say('Halt am nächsten Signal erwarten. Auf 85 km/h bremsen.','',5)}else snd.pfiff()}
const pfeife=()=>{if(G&&!paused)snd.pfiff()};
function step(dt){const g=G,p=g.p;T+=dt;const q=halt(),lock=g.tuer>0;
  let tT=g.hb>0&&!lock&&!g.zb?g.hb/5:0,tB=g.zb||g.hb===-6?1.35:g.hb<0?-g.hb/5:0;if(lock)tB=1;const rt=tB>1?1.4:.7;g.br+=clamp(tB-g.br,-rt*dt*1.3,rt*dt);g.ftr+=clamp(tT-g.ftr,-1.2*dt,.6*dt);
  const f=forces(g.u,g.v,g.ftr,g.br),v0=g.v;let v=lock?0:move(g.v,f,dt);const a=(v-v0)/dt;if(v===0&&v0!==0&&Math.abs(g.a)>.62&&Math.abs(v0)<.2){g.jolt=1;g.rough+=Math.min(12,(Math.abs(g.a)-.62)*22)}
  g.slip=f.sl&&g.v?.4:Math.max(0,g.slip-dt);const na=g.a+(a-g.a)*Math.min(1,dt*5),jk=(na-g.a)/dt;g.a=v===0&&v0!==0?0:na;if(Math.abs(jk)>1.1&&v)g.rough+=(Math.abs(jk)-1.1)*dt*6;g.jolt=Math.max(0,g.jolt-dt*1.6);const la=Math.abs(v*v*an(p.K,g.u-8))-1.05;if(la>0)g.rough+=la*dt*8;g.v=v;const u0=g.u;g.u=clamp(g.u+v*dt,KL*.5,p.N-3);
  if(v>.3)for(const k of p.kl)if(k<=g.u&&k>u0-g.len)for(const a of view?ACHS:ACHS.slice(0,4))if(a<g.len&&u0-a<k&&g.u-a>=k)snd.klack(Math.min(1,.3+v*.035)*Math.exp(-a/38)*.5,(k-u0+a)/v);
  g.en+=(f.Ft*Math.max(0,v)/.86-(v>2.5?Math.min(f.Fb,1.6e5*g.wag)*v*.45:0))*dt/3.6e6;
  // Signale, PZB
  const S=p.sg;while(g.k<S.length&&g.u>S[g.k].u){const x=S[g.k];if(g.f<=g.k){force('Halt zeigendes Signal überfahren',40);g.auf=x.e;if(frei(g,x.r))nehmen(g,x.r,x.e);else for(const r of x.r)if(!BEL.get(r))BEL.set(r,g);if(!g.res.some(r=>r.e===x.e))g.res.push({r:x.r.filter(k=>BEL.get(k)===g),e:x.e});g.k++;g.f=g.k;g.pzb=null;continue}const gelb=g.k===g.f-1;g.k++;if(gelb&&opt.pzb){g.pzb={w:4.2,t:0,s:g.k,u:g.u};snd.tone(1000,.5,0,.16,'square');say('Signal zeigt Halt erwarten: jetzt „Wachsam“ drücken.','',4)}else g.pzb=null}
  if(g.pzb){const z=g.pzb,sg=S[z.s];z.t+=dt;if(z.w>0){z.w-=dt;if(z.w<=0)force('Wachsamtaste nicht gedrückt',15)}else if(sg&&g.f>z.s&&g.u-z.u>400)g.pzb=null;else{const d=sg?sg.u-g.u:1e9,km=v*3.6;z.vm=g.f>z.s?999:d<120?48:d<250?mix(48,68,(d-120)/130):z.t>24?88:999;if(km>z.vm+2){force(`PZB: ${Math.round(km)} statt ${Math.round(z.vm)} km/h vor dem Haltsignal`,15)}}}
  netz(g,2100,3);const sg=S[g.k];if(sg&&g.f<=g.k&&(sg.u-g.u<450&&v<8||v===0))if(!(sg.x.t==='a'&&T<g.t0+p.dep[g.i]))g.held+=dt;
  const km=v*3.6,lim=g.lim=limit(g.u);if(km>lim+3){if(!g.over)snd.tone(980,.35,0,.18,'square');g.over=true;if(km>lim+12)force(`${Math.round(km)} statt ${lim} km/h`,20)}else g.over=false;
  if(v<-.02){if(!g.back){g.back=1;say('Der Zug rollt zurück! Bremsen oder mehr Fahrstufe.','bad',4)}if(km<-5)force('Zurückgerollt',15)}else if(v>.3)g.back=0;
  if(opt.sifa&&v>1&&!g.zb){g.sifa+=dt;if(g.sifa>32.5&&(g.sifa*2|0)!==((g.sifa-dt)*2|0))snd.tone(760,.2,0,.2,'square');if(g.sifa>36)force('Sifa nicht bedient',15)}
  // Türen
  if(g.tr<0&&g.jam&&g.tuer<.45){g.jam=0;g.klemm=1;g.tr=0;g.held+=12;for(let k=0;k<3;k++)snd.tone(440,.16,k*.24,.2,'square');say(`${zufall(KLWAS)} in Tür ${1+Math.random()*12*g.wag|0}. Türen ${g.side<0?'links':'rechts'} noch einmal freigeben.`,'bad',12);snd.say('Bitte die Türen freigeben.')}
  if(g.tuer&&tuerlauf(g,dt)){if(g.i===g.i1)finish();else{g.zuI=g.i}}if(g.want&&!wartet())shut();
  g.gab=g.offen===g.i&&(g.tr<0||g.tuer===0||T>=g.t0+p.dep[g.i]-12)?1:0;
  if(g.offen===g.i&&g.tuer===0&&v>.3&&g.u-g.p.halt[g.i]>2){g.i++;g.st='fahrt';g.want=0}else if(g.offen!==g.i)g.st='fahrt';
  if(g.st==='halt'&&g.tuer===0&&g.offen===g.i&&g.zuI===g.i&&g.f<=g.k&&!g.hs&&T>g.t0+p.dep[g.i]+3){g.hs=1;const r=S[g.k]?.r.map(k=>BEL.get(k)).find(z=>z&&z!==g);if(r)say(`Signal zeigt Halt: ${r.p.L.id} ist noch im Abschnitt vor dir.`,'',6)}if(v>1)g.hs=0;
  const n=halt();if(n&&!fin){const d=p.halt[g.i]-g.u;if(!lock&&g.ann<g.i&&d<620&&v>3){g.ann=g.i;snd.tone(660,.35,0,.07);snd.tone(523,.5,.3,.07);const l=g.i===g.i1,U_=n.q.u;setTimeout(()=>snd.say(`Nächster Halt: ${n.n}. ${U_.length?'Umsteigen zur U-Bahn, '+(U_.length>1?'Linien ':'Linie ')+U_.join(', ')+'. ':''}${l?'Endstation. Bitte alle aussteigen.':'Ausstieg in Fahrtrichtung '+(n.side<0?'links':'rechts')+'.'}`),900)}
   if(g.offen!==g.i){if(d<-5.5&&v===0&&g.miss!==g.i&&d>-60){g.miss=g.i;say('Zu weit gefahren. Die Türen bleiben zu, bitte weiterfahren.','bad',7)}if(d<-45){g.res2.push({n:n.n,miss:1,p:0});g.rough=0;if(g.i===g.i1)return finish();g.i++;say(`Halt ${n.n} ausgelassen`,'bad',6)}}}
  if(g.u>p.prell&&g.v>0){g.u=p.prell;g.v=0;g.a=0;g.jolt=1;pen(30,'Prellbock berührt')}
  if(STOER&&g.um<3){const u=STOER,m=p.um,bau=u.art===0;if(g.um===0&&(g.i===u.i&&g.offen===g.i&&T-g.ta>6||g.u>m.u0-500)){g.um=1;snd.tone(740,.18,0,.08);snd.tone(740,.18,.28,.08);say(`Funk: ${bau?'Bauarbeiten':'Ein Zug ist liegen geblieben'} zwischen ${p.st[u.i].n} und ${p.st[u.i+1].n}. Weiter auf dem Gegengleis, über die Weichen höchstens 60.`,'',11);snd.say(bau?'Wegen Bauarbeiten fahren wir ein Stück auf dem Gegengleis. Es kann zu Verzögerungen kommen.':'Wegen einer Störung fahren wir ein Stück auf dem Gegengleis. Es kann zu Verzögerungen kommen.')}
   if(g.um===1&&g.u>m.u0+4){g.um=2;say('Fahrt auf dem Gegengleis','',5)}if(g.um===2&&g.u-g.len>m.u1){g.um=3;say('Wieder auf dem eigenen Gleis','good',4)}}
  // übrige Züge
  for(let i=ZUEGE.length-1;i>=0;i--){const z=ZUEGE[i];if(z===g)continue;kiSchritt(z,dt);netz(z,z.st==='halt'?400:Math.max(500,z.v*z.v/1.1+z.v*9+200),2);if(z.ende){lassen(z,1);z.m?.weg();ZUEGE.splice(i,1)}}
  fern(dt);if((step.t=(step.t||0)+dt)>1){step.t=0;takt();belegen(kam.position.x,kam.position.z,1)}leuteSchritt(dt)}
function finish(){fin=true;paused=true;G.fertig=1;const g=G,r=g.res2,n=Math.max(1,r.length),sum=Math.max(0,Math.round(r.reduce((a,x)=>a+x.p,0)/n-g.pen/n)),key=g.p.L.id+g.p.d;try{const b=JSON.parse(localStorage.getItem('sbahn-best')||'{}');if(sum>(b[key]||0)){b[key]=sum;localStorage.setItem('sbahn-best',JSON.stringify(b))}}catch{}
  const km=(g.u-g.u0)/1000,q=g.p.st[g.i1],U_=q.q.u;dialog(`<h2>${sum>=90?'Meisterhaft gefahren':sum>=75?'Gut gefahren':sum>=50?'Angekommen':'Holprige Fahrt'}</h2><div id="fig"><div><b>${sum}</b>von 100 Punkten</div><div><b>${de(g.en/Math.max(.1,km),1)}</b>kWh je km</div><div><b>${de(km,1)}</b>km gefahren</div><div><b>${g.pen?'−'+g.pen:'0'}</b>Abzug</div></div>
  <table><thead><tr><th>Halt</th><th>Halteplatz</th><th>Zeit</th><th>Komfort</th><th>Punkte</th></tr></thead><tbody>${r.map(x=>x.miss?`<tr><td>${x.n}</td><td colspan="3">ausgelassen</td><td>0</td></tr>`:`<tr><td>${x.n}</td><td>${(x.e<0?'−':'+')+de(Math.abs(x.e),1)} m</td><td>${(x.late<0?'−':'+')+Math.round(Math.abs(x.late))} s</td><td>${x.co} / 30</td><td>${x.p}</td></tr>`).join('')}</tbody></table>${g.why.length?`<p>Abzüge: ${g.why.join('; ')}.</p>`:''}<div class="row"><button class="go" data-d="menu">Neue Fahrt</button><button data-d="zurueck">Gegenrichtung fahren</button><button data-d="again">Noch einmal</button>${U_.length?umstieg(q.n,'Umsteigen zur '+U_.join(', ')):''}</div>`)}
function dialog(h){$('dlg').firstElementChild.innerHTML=h;$('dlg').hidden=false}
/* Baustelle oder liegen gebliebener Zug auf dem gesperrten Gleis */
let BST=null;
function baustelle(u){if(BST){weg3(BST);BST=null}if(!u)return;const c=TRS[u.k],d=u.d,m0=u.bau,o=ort(c,m0+90),S=new Sammler(...o),P=(s,r,h=0,v=0)=>S.r(...ort(c,s,d*r,h),wink(c,s)+v);
  // Haltscheiben an beiden Enden der Sperrung
  for(const s of[u.P+196,u.Q-10,m0-25,m0+205]){P(s,2);S.m('metall').col(.5,.5,.5).st(0,-.45,-.2,0,-.45,1.5,.03,.03,5).st(0,.45,-.2,0,.45,1.5,.03,.03,5);S.m('farbe').col(.95,.95,.93).k3(-.03,.03,-.75,.75,1.1,1.85,1,63);S.col(.8,.05,.04).k3(-.045,.045,-.62,.62,1.23,1.72,1,63);S.m('licht').col(1,.08,.04);for(const l of[-.05,.05])S.k3(l-.02,l+.02,-.08,.08,1.95,2.12,1,63)}
  if(u.art===1){const p=WEG.flat().find(p=>p.d===d&&p.W.some(w=>w.k===u.k&&Math.min(w.a,w.b)<=u.P&&Math.max(w.a,w.b)>=u.Q)),w=p.W.find(w=>w.k===u.k);FZ.push({p,steht:1,fern:1,art:'S',i:p.st.length-1,t0:7,u:w.u+(m0+90-w.a)*d+KL/2,v:0,len:KL,n:1,tuer:0,x:0,z:0})}
  // Zaun zum befahrenen Gleis
  const a=u.art?m0+35:m0,b=u.art?m0+145:m0+180;for(let s=a;s<b;s+=3){P(s,.45);S.m('metall').col(.6,.6,.6).st(0,0,-.3,0,0,1.15,.025,.025,5);for(const h of[.5,1.05]){S.m('farbe').col(...((s-a)/3%2?[.95,.95,.93]:[.8,.05,.04])).s(ort(c,s,d*.45,h),ort(c,s+3,d*.45,h),.045,.045,4)}}
  const figur=(s,r,v,f=[1,.36,.02],h=-.2)=>{P(s,r,h,v);S.m('farbe').col(.1,.12,.2);for(const l of[-.1,.1])S.st(0,l,0,0,l*.8,.85,.08,.09,7);S.col(...f).st(0,0,.8,0,0,1.42,.17,.2,9);S.col(.95,.95,.7).st(0,0,1.02,0,0,1.09,.19,.195,9);S.col(...f).st(0,-.24,1.38,.22,-.3,.95,.06,.05,6).st(0,.24,1.38,.12,.3,.9,.06,.05,6);S.col(.85,.62,.48).st(0,0,1.42,0,0,1.68,.075,.1,8);S.col(...(h2(s,r)<.3?[.95,.95,.95]:[.95,.75,.05])).st(0,0,1.62,0,0,1.75,.13,.07,9).st(0,0,1.61,0,0,1.63,.16,.16,9)};
  if(u.art===1){figur(a+6,5.2,1.2,undefined,-1);figur(a+7.2,5.4,-2,undefined,-1);figur(b-4,5.3,.4,[.15,.25,.5],-1)}
  else{// Zweiwegebagger
   P(m0+62,2,0,.12);S.m('farbe').col(.12,.12,.13);for(const l of[-1.15,1.15])for(const r of[-.78,.78])S.st(l,r-.16,.42,l,r+.16,.42,.42,.42,12);S.col(.9,.6,.03).k3(-1.7,1.7,-.95,.95,.65,1.15,1,63).k3(-1.9,.6,-1.15,1.15,1.25,2.2,1,63);S.col(.9,.6,.03).k3(.0,1.35,-1.1,0,2.2,3.05,1,63).k3(.0,1.35,-1.1,0,1.25,2.2,1,63);S.m('glatt').col(.1,.14,.17).k3(-.02,1.37,-1.12,.02,2.1,2.85,1,60);S.m('farbe').col(.92,.62,.04);const G=(p,q,r)=>S.s(S.w(...p),S.w(...q),r,r*.8,6);G([.6,.55,1.9],[2.6,.55,4.1],.2);G([2.6,.55,4.1],[4.7,.55,2.5],.16);S.m('metall').col(.75,.76,.78);G([.7,.55,1.7],[1.9,.55,3.1],.07);S.m('farbe').col(.25,.25,.26).k3(4.35,5.15,.05,1.05,1.7,2.45,1,63);S.m('leucht').col(1,.5,.02).k3(.5,.7,-.6,-.4,3.05,3.25,1);
   // Schotterhaufen, Schienen und Schwellen auf Lager
   const haufen=(s,r,R,H,h=-1)=>{P(s,r,h);S.m('schotter').col(.95,.93,.9);const n=12,q=(i,k)=>{const w=i/n*6.283,t=[1,.62,.2][k]*R*(.9+.2*h2(i%n+s,k));return S.w(Math.cos(w)*t*1.25,Math.sin(w)*t,[0,.55,1][k]*H)};for(let i=0;i<n;i++){for(let k=0;k<2;k++)S.q(q(i,k),q(i+1,k),q(i+1,k+1),q(i,k+1),i*.3,k*.5,i*.3+.3,k*.5+.5);S.t(q(i,2),q(i+1,2),S.w(0,0,H*1.02))}};haufen(m0+69,2.4,1.25,.75,-.25);haufen(m0+80,8.4,2.1,1.5);haufen(m0+87,8.8,1.8,1.2);haufen(m0+30,8.5,1.9,1.3);
   for(let k=0;k<4;k++){P(m0+110,7.6+k*.32,-.95);S.m('rost').col(.5,.34,.26).k3(-9,9,-.06,.06,0,.16,1,63)}for(let h=0;h<3;h++)for(let k=0;k<6;k++){P(m0+48,7.4+k*.36,-1+h*.27);S.m('beton').col(.8,.79,.76).k3(-1.3,1.3,-.13,.13,0,.22,.8,63)}
   // Bauwagen, Mulde und Lichtmast
   P(m0+130,8.8,-1);S.m('farbe').col(.12,.3,.5).k3(-3,3,-1.2,1.2,.35,2.8,1,63);S.col(.85,.85,.83).k3(-3.1,3.1,-1.3,1.3,2.8,2.95,1,63);S.m('glatt').col(.12,.16,.2);for(const l of[-1.6,1.2])S.k3(l-.5,l+.5,-1.23,1.23,1.4,2.2,1,48);S.m('farbe').col(.08,.08,.08);for(const l of[-2,2])for(const r of[-1,1])S.st(l,r-.12,.35,l,r+.12,.35,.35,.35,10);
   for(const s of[m0+40,m0+100]){P(s,7,-1);S.m('metall').col(.8,.65,.1).st(0,0,0,0,0,5.5,.07,.05,6);S.m('leucht').col(1,.97,.88).k3(-.5,.5,-.18,.18,5.4,5.75,1,63)}
   figur(m0+57,4.2,.4);figur(m0+67.4,3.9,-2.6);figur(m0+68,1.3,2.2);figur(m0+76,2.1,3);figur(m0+77.3,2.5,0);figur(m0+101,6.4,1.6,undefined,-1);figur(m0+126,6.6,-1.2,[.95,.85,.1],-1);figur(m0+22,3.2,.2)}
  BST=S.bau();welt.add(BST)}
