'use strict';
/* ───── Menschen: ein gemeinsames Netz, Kleidung und Schritt je Person ───── */
const LMAX=[260,420,700][stufe()];
function koerper(lang){const p=[],n=[],t=[],b=[],V=(P,N,T,B)=>{p.push(...P);n.push(...N);t.push(T);b.push(B)},NS=8;
  const ring=(R,T,B)=>{for(let j=0;j<R.length-1;j++)for(let i=0;i<NS;i++){const e=(k,q)=>{const[y,x,z,cx=0,cz=0]=R[k],w=q/NS*6.283,c=Math.cos(w),s=Math.sin(w);return[[cx+c*x,y,cz+s*z],[c,.15*(R[j][1]-R[j+1][1])/Math.max(.02,R[j+1][0]-R[j][0]),s]]},A=e(j,i),C=e(j,i+1),D=e(j+1,i+1),E=e(j+1,i);for(const q of[A,C,D,A,D,E])V(q[0],q[1],T,B)}};
  for(const s of[-1,1]){const l=s<0?1:2;ring([[.08,.052,.055,0,s*.09],[.48,.062,.066,0,s*.092],[.9,.088,.095,0,s*.088]],lang?2:1,l);ring([[0,.12,.05,.045,s*.09],[.05,.125,.052,.045,s*.09],[.1,.06,.045,.0,s*.09]],4,l);const a=s<0?3:4;ring([[.84,.034,.034,.03,s*.255],[1.1,.045,.045,.0,s*.25],[1.4,.058,.055,0,s*.205]],0,a);ring([[.74,.018,.028,.045,s*.258],[.79,.035,.038,.04,s*.258],[.86,.03,.032,.03,s*.255]],2,a)}
  if(lang)ring([[.52,.2,.21],[.88,.13,.175],[1.05,.115,.15],[1.25,.125,.18],[1.4,.105,.19],[1.47,.055,.07]],0,0);else ring([[.86,.12,.165],[1.05,.12,.165],[1.25,.13,.19],[1.4,.11,.2],[1.47,.055,.075]],0,0);
  ring([[1.45,.048,.048],[1.54,.046,.046]],2,0);ring([[1.52,.05,.045,.012],[1.58,.085,.07,.012],[1.66,.098,.08,.008],[1.73,.085,.074,.0],[1.775,.03,.03,0]],2,0);
  if(lang)ring([[1.44,.055,.1,-.06],[1.58,.085,.1,-.035],[1.68,.108,.095,-.014],[1.76,.085,.075,-.008],[1.795,.0,.0,-.005]],3,0);else ring([[1.6,.07,.083,-.035],[1.68,.1,.088,-.018],[1.76,.085,.075,-.005],[1.79,0,0,0]],3,0);
  if(!lang)ring([[.98,.02,.02,-.2],[1.0,.07,.13,-.19],[1.3,.075,.14,-.18],[1.4,.05,.11,-.16],[1.42,0,0,-.16]],5,0);else ring([[.55,.09,.03,.03,.3],[.78,.08,.03,.03,.29],[.8,.0,.0,.03,.29]],5,4);
  richten({p,n});const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(p,3));G.setAttribute('normal',new T3.Float32BufferAttribute(n,3));G.setAttribute('aT',new T3.Float32BufferAttribute(t.map((q,i)=>q*8+b[i]),1));G.setAttribute('color',new T3.BufferAttribute(new Float32Array(p.length).fill(1),3));return G}
const leuteM=werk({roughness:.85,sn:0,vx:'attribute float aT;attribute vec3 iJ,iP,iS,iH;attribute vec2 iG;',
 vb:'{float b=mod(aT,8.);if(b>.5){float s=sin(iG.x)*iG.y;float a=(b<1.5?s:b<2.5?-s:b<3.5?-s*.8:s*.8)*.62;float y0=b<2.5?.92:1.4;float c=cos(a),n=sin(a);vec2 q=vec2(transformed.x,transformed.y-y0);transformed.x=q.x*c-q.y*n;transformed.y=q.x*n+q.y*c+y0;}transformed.y+=abs(sin(iG.x))*iG.y*.03;}',
 vc:'{float t=floor(aT/8.);vColor.rgb=t<.5?iJ:t<1.5?iP:t<2.5?iS:t<3.5?iH:t<4.5?vec3(.03,.028,.027):iH*.5+iP*.6;}'});
const LG=[koerper(false),koerper(true)].map(g=>{const m=new T3.InstancedMesh(g,leuteM,LMAX);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);for(const[k,n]of[['iJ',3],['iP',3],['iS',3],['iH',3],['iG',2]]){const a=new T3.InstancedBufferAttribute(new Float32Array(LMAX*n),n);a.setUsage(T3.DynamicDrawUsage);g.setAttribute(k,a)}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;szene.add(m);return m});
const KLEID=[[.45,.05,.05],[.04,.08,.22],[.55,.4,.2],[.08,.18,.1],[.05,.05,.06],[.75,.73,.68],[.3,.08,.22],[.7,.42,.05],[.15,.25,.35],[.25,.25,.27],[.05,.3,.35],[.65,.2,.15]],HOSE=[[.03,.04,.09],[.05,.05,.055],[.12,.17,.3],[.25,.2,.14],[.1,.1,.12],[.02,.025,.05]],HAUT=[[.75,.5,.37],[.62,.38,.26],[.8,.56,.44],[.3,.16,.1],[.16,.08,.05],[.55,.32,.2]],HAAR=[[.04,.025,.015],[.12,.06,.03],[.35,.22,.08],[.02,.018,.016],[.4,.38,.36],[.2,.06,.02]];
/* Personen je Bahnhof: Ort in Trassenkoordinaten (s längs, r quer) */
const LEUTE=[];let lp_=0;
const zufall=l=>l[Math.random()*l.length|0];
const person=(c,s,r,o)=>({c,s,r,h:Math.random()*6.28,k:Math.random()*2|0,j:zufall(KLEID),p:zufall(HOSE),sk:zufall(HAUT),ha:zufall(HAAR),g:.93+Math.random()*.13,ph:Math.random()*6,mv:0,on:1,v:1.15+Math.random()*.4,...o});
const DICHTE=q=>{const u=q.q.u.length+(q.n==='Hauptbahnhof'||q.n==='Westkreuz'||q.n==='Ostbahnhof'?1:0);return[5,13,30][opt.and]*(1+u*.55)*(opt.gr===1?.6:1)};
// Wartende einer Richtung aufstellen
function warteplatz(c,q,d,aus){const mi=q.q.k==='m',e=mi?IST-1.65:0,s=q.s+d*SP-d*(6+Math.random()*(opt.lang?126:62)),r=aus?d*(OBK+1.25+Math.random()*2.6):mi?d*(e-1.25-Math.random()*2.6):d*(3.65+1.2+Math.random()*3.6);return[s,r]}
const OBK=12.35;// Kante der äußeren Bahnsteige am Ostbahnhof
const blick=p=>p.q.q.k==='m'&&!p.aus?0:Math.PI;
function aufstellen(c,q,d,n,aus=0){for(let i=0;i<n;i++){const[s,r]=warteplatz(c,q,d,aus);LEUTE.push(person(c,s,r,{q,d,aus,h:wink(c,s)+(d>0?Math.PI/2:-Math.PI/2)+(Math.random()-.5)*1.6+blick({q,aus})}))}}
const LB=new Set();
function belegen(x,z,dt){for(const id of['M','B','D']){const c=TRS[id];for(const q of c.st){const e=Math.hypot(c.X[q.s]-x,c.Z[q.s]-z),k=id+q.n;if(e<520&&!LB.has(k)){LB.add(k);for(const d of[1,-1])if(!(q.s>c.N-300&&d>0||q.s<300&&d<0))for(const aus of q.n==='Ostbahnhof'?[0,1]:[0])aufstellen(c,q,d,Math.round(DICHTE(q)*(.7+Math.random()*.6)),aus)}else if(e>680&&LB.has(k)){LB.delete(k);for(let i=LEUTE.length-1;i>=0;i--)if(LEUTE[i].q===q)LEUTE.splice(i,1)}else if(e<520&&Math.random()<dt*DICHTE(q)/260){const d=Math.random()<.5?1:-1;if(!(q.s>c.N-300&&d>0||q.s<300&&d<0)&&LEUTE.filter(p=>p.q===q&&p.d===d).length<DICHTE(q)*1.3){const aus=q.n==='Ostbahnhof'&&Math.random()<.5?1:0,[s,r]=warteplatz(c,q,d,aus),z=ausgang(q,d,aus);LEUTE.push(person(c,z[0],z[1],{q,d,aus,ts:s,tr:r,on:4}))}}}}}
const ausgang=(q,d,aus)=>aus?[q.s+(Math.random()<.5?-46:46)+(Math.random()-.5)*3,d*(15.85+(Math.random()-.5)*1.6)]:q.q.k==='m'?[q.s+(Math.random()<.5?-46:46)+(Math.random()-.5)*3,(Math.random()-.5)*1.6]:[q.s-66+(Math.random()-.5)*3,d*(8.2+Math.random())];
/* Ein Zug hat geöffnet: Aussteigende erscheinen, Wartende streben zu den Türen */
function oeffnen(z,q,aus,last){const c=TRS[q.c],d=z.p.d,mi=q.q.k==='m',rT=q.aus?d*(OBK+.03):mi?d*(IST-1.62):d*3.62,T=tuerLage(z.n).map(o=>teil(z.p,z.u-o)[1]);if(!LB.has(q.c+q.n))return;for(const p of LEUTE)if(p.q.n===q.n&&p.d===d&&!p.aus===!q.aus&&p.on===1&&!last){let b=1e9;for(const t of T)if(Math.abs(t-p.s)<Math.abs(b-p.s))b=t;p.on=2;p.ts=b+(Math.random()-.5)*.7;p.tr=rT;p.z=z;p.w=1.5+Math.random()*2.5+aus*.02}
  for(let i=0;i<aus;i++){const t=T[Math.random()*T.length|0],e=ausgang(q,d,q.aus);LEUTE.push(person(c,t+(Math.random()-.5)*.6,rT,{q:c.st.find(x=>x.n===q.n),d,aus:q.aus,on:3,ts:e[0],tr:e[1],w:.5+i*.16+Math.random()*.5,z}))}}
const steigen=z=>LEUTE.some(p=>p.z===z&&(p.on===2||p.on===3&&p.w>0));
function gehen(p,dt,f=1){const a=p.ts-p.s,b=p.tr-p.r,l=Math.hypot(a,b),v=p.v*f*dt;if(l<v+.05){p.mv=0;return true}p.s+=a/l*v;p.r+=b/l*v;p.h=wink(p.c,p.s)+Math.atan2(b,a);p.mv=1;p.ph+=dt*7.2*f;return false}
function leuteSchritt(dt){for(let i=LEUTE.length-1;i>=0;i--){const p=LEUTE[i];if(p.on===1){p.mv=0;continue}if(p.w>0){p.w-=dt;p.mv=0;if(p.on===3)p.un=1;continue}p.un=0;if(p.on===2){const z=p.z;if(!z.tuer||z.tr<0){p.on=1;p.z=null;p.mv=0;continue}
    // erst parallel zur Kante bis vor die Tür, dann hinein
    if(Math.abs(p.s-p.ts)>1.1){const T=p.tr;p.tr=p.r*.985+T*.015;gehen(p,dt,1.25);p.tr=T}else if(gehen(p,dt,1.1)){LEUTE.splice(i,1);z.an=(z.an||0)+1}}
   else if(p.on===3){if(gehen(p,dt))LEUTE.splice(i,1)}else if(p.on===4){if(gehen(p,dt)){p.on=1;p.h=wink(p.c,p.s)+(p.d>0?Math.PI/2:-Math.PI/2)+blick(p)}}}}
const _o=[0,0,0],_pm=new T3.Matrix4(),_pe=new T3.Euler(),_pq=new T3.Quaternion(),_ps=V3(),_pp=V3();
function leuteBild(x,z){const N=[0,0];let L=LEUTE;if(L.length>LMAX*1.3)L=L.map(p=>{ort(p.c,p.s,p.r,0,_o);return[p,(_o[0]-x)**2+(_o[2]-z)**2]}).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);for(const p of L){if(p.un)continue;const m=LG[p.k],i=N[p.k];if(i>=LMAX)continue;ort(p.c,p.s,p.r,BK,_o);if((_o[0]-x)**2+(_o[2]-z)**2>360*360)continue;N[p.k]++;_pe.set(0,-p.h,0);_pm.compose(_pp.set(_o[0],_o[1],_o[2]),_pq.setFromEuler(_pe),_ps.set(p.g,p.g,p.g));m.setMatrixAt(i,_pm);const g=m.geometry.attributes;g.iJ.setXYZ(i,...p.j);g.iP.setXYZ(i,...p.p);g.iS.setXYZ(i,...p.sk);g.iH.setXYZ(i,...p.ha);g.iG.setXY(i,p.ph,p.mv)}
  LG.forEach((m,k)=>{m.count=N[k];m.instanceMatrix.needsUpdate=true;for(const a of['iJ','iP','iS','iH','iG'])m.geometry.attributes[a].needsUpdate=true})}
