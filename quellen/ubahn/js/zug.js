'use strict';
/* ───── Züge und Fahrgäste (lokal: x rechts, y oben, −z vorn) ───── */
const lb=(x0,x1,y0,y1,z0,z1)=>{const p=(x,y,z)=>[x,y,z];quad(p(x0,y1,z0),p(x1,y1,z0),p(x1,y0,z0),p(x0,y0,z0));quad(p(x0,y1,z1),p(x1,y1,z1),p(x1,y0,z1),p(x0,y0,z1));for(const x of[x0,x1])quad(p(x,y1,z0),p(x,y1,z1),p(x,y0,z1),p(x,y0,z0));for(const y of[y0,y1])quad(p(x0,y,z0),p(x1,y,z0),p(x1,y,z1),p(x0,y,z1))};
let M={};
/* Fahrgäste: runde Körper aus Ringen und Röhren. Schritt 0 steht, 1 und 2 sind die Gehphasen */
let NS=9,NT=7;
function loft(R){for(let j=0;j<R.length-1;j++){const[a,ax,az,acx=0,acz=0]=R[j],[b,bx,bz,bcx=0,bcz=0]=R[j+1],ny=clamp((ax-bx)/Math.max(.02,b-a),-1.5,1.5);
  for(let i=0;i<NS;i++){const v=k=>{const w=k/NS*6.2832;return[Math.cos(w),Math.sin(w)]},p=v(i),q=v(i+1),V=(c,y,x,z,cx,cz)=>{const n=nor([c[0],ny,c[1]]);vtx([cx+c[0]*x,y,cz+c[1]*z],n[0],n[1],n[2],0,0,lL)};V(p,b,bx,bz,bcx,bcz);V(q,b,bx,bz,bcx,bcz);V(q,a,ax,az,acx,acz);V(p,a,ax,az,acx,acz)}}}
function tube(A,B,ra,rb){const d=nor(sub(B,A)),x=nor(crs(d,Math.abs(d[0])>.8?[0,1,0]:[1,0,0])),y=crs(d,x);for(let i=0;i<NT;i++){const V=(k,P,r)=>{const w=k/NT*6.2832,c=Math.cos(w),s=Math.sin(w),n=[0,1,2].map(m=>x[m]*c+y[m]*s);vtx([0,1,2].map(m=>P[m]+n[m]*r),n[0],n[1],n[2],0,0,lL)};V(i,A,ra);V(i+1,A,ra);V(i+1,B,rb);V(i,B,rb)}}
const FOLK=[ // Jacke, Hose, Haut, Haar, dazu Merkmale
 {j:[168,44,42],p:[46,54,82],s:[236,196,168],h:[70,46,30],pack:[60,66,72]},
 {j:[40,62,104],p:[58,60,66],s:[222,176,144],h:[34,28,26],phone:1},
 {j:[196,160,104],p:[44,42,46],s:[240,204,178],h:[176,128,66],long:1,coat:.62,bag:[110,52,40]},
 {j:[66,96,74],p:[92,84,70],s:[150,104,78],h:[24,20,20],cap:[180,60,46]},
 {j:[52,54,60],p:[40,42,48],s:[228,186,156],h:[126,122,118],coat:.66,scarf:[178,50,48],bag:[42,34,30]},
 {j:[216,212,204],p:[70,92,130],s:[112,76,56],h:[22,18,18],long:1,phone:1},
 {j:[120,58,96],p:[38,38,44],s:[238,200,176],h:[120,58,34],long:1,coat:.74,scarf:[226,206,160]},
 {j:[222,168,52],p:[52,62,92],s:[234,194,164],h:[96,66,40],pack:[150,44,40],cap:[44,60,92]},
 {j:[88,120,146],p:[122,112,94],s:[206,160,126],h:[200,198,192],scarf:[60,74,96]},
 {j:[34,36,40],p:[84,88,94],s:[168,120,90],h:[28,24,22],phone:1,pack:[36,44,40]}  ,// Fans für die Sonderzüge
 {j:[30,120,66],p:[52,58,84],s:[234,194,164],h:[84,56,34],scarf:[238,240,234]},
 {j:[236,238,232],p:[40,44,54],s:[196,148,114],h:[30,24,22],scarf:[30,120,66],cap:[30,120,66]},
 {j:[34,104,60],p:[70,76,92],s:[240,204,178],h:[176,128,66],long:1,scarf:[238,240,234],pack:[236,238,232]},
 {j:[26,128,72],p:[40,44,54],s:[150,104,78],h:[24,20,20],dr:[238,240,234],cap:[238,240,234]},
 {j:[38,126,74],p:[96,100,108],s:[238,200,176],h:[120,58,34],dr:[238,240,234],scarf:[30,96,56]},
 // Konzertgäste: schwarze und violette Tourhemden mit rosa Aufdruck
 {j:[34,30,40],p:[44,46,58],s:[236,196,168],h:[60,40,30],dr:[232,62,150]},
 {j:[40,34,48],p:[60,68,96],s:[150,104,78],h:[24,20,20],long:1,dr:[232,62,150],scarf:[232,62,150]},
 {j:[74,34,98],p:[36,36,44],s:[240,204,178],h:[176,128,66],long:1,dr:[240,120,186]},
 {j:[30,28,36],p:[52,54,62],s:[222,176,144],h:[34,28,26],dr:[232,62,150],cap:[74,34,98]},
 {j:[66,32,90],p:[44,46,58],s:[112,76,56],h:[22,18,18],dr:[240,120,186],pack:[34,30,40]}],NF=10;
// Fußball- und Konzertzug: neun von zehn tragen Vereins- oder Tourfarben
const evM=()=>{const e=W.R.ev;return e&&Math.random()<.9?NF+(e.fan?0:5)+(Math.random()*5|0):Math.random()*NF|0};
function person(o,k,lo){NS=lo?4:9;NT=lo?3:7;nv=0;ox=oy=oz=0;lay(TX.w,1,1);const d=k===1?1:k===2?-1:0,mul=(c,f)=>c.map(v=>v*f),sole=[38,34,34];
  for(const s of[-1,1]){const a=s*d,hip=[s*.085,.9,0],kn=[s*.09,.5+(a<0?.02:0),-.05-a*.13],an=[s*.095,a<0?.17:.09,-a*.29+(a<0?.05:0)];
    col(o.p);tube(hip,kn,.092,.064);tube(kn,an,.064,.048);col(sole);const y=an[1]-.09,z=an[2];if(lo)lb(an[0]-.05,an[0]+.05,y,y+.09,z-.16,z+.05);else loft([[y,.05,.125,an[0],z-.05],[y+.045,.052,.125,an[0],z-.05],[y+.075,.046,.08,an[0],z-.03],[y+.12,.044,.048,an[0],z]]);
    col(o.j);const sh=[s*.2,1.38,0],ph=o.phone&&s>0&&!d,el=ph?[s*.24,1.13,-.03]:[s*.245,1.12,a*.1+.02],ha=ph?[s*.09,1.2,-.25]:[s*.25,.86,a*.2-.04];tube(sh,el,.06,.05);tube(el,ha,.05,.038);
    col(o.s);const f=nor(sub(ha,el)),he=ha.map((v,i)=>v+f[i]*.09);tube(ha,he,.032,.026);if(!lo)tube(he,he.map((v,i)=>v+f[i]*.02),.026,.002);
    if(ph){col(24,26,30);lb(.045,.115,1.2,1.33,-.35,-.335);lay(TX.w,1,1,.7);col(170,205,235);lb(.05,.11,1.21,1.32,-.334,-.332);lay(TX.w,1,1)}
    if(o.bag&&s<0){col(o.bag);const x=ha[0]-.02,z=ha[2]-.02;lb(x-.05,x+.05,.5,.72,z-.15,z+.15);col(mul(o.bag,.7));lb(x-.008,x+.008,.72,.84,z-.07,z-.055);lb(x-.008,x+.008,.72,.84,z+.055,z+.07)}}
  const c=o.coat;if(c){col(mul(o.j,.92));loft([[c,.2,.165],[.9,.172,.135],[1.0,.158,.118]])}else{col(mul(o.p,.9));loft([[.84,.13,.1],[.93,.155,.112]])}
  col(o.j);loft([[.9,.166,.122],[1.02,.158,.116],[1.2,.178,.126],[1.34,.196,.12],[1.42,.17,.1],[1.475,.075,.07]]);
  col(mul(o.j,.6));lb(-.007,.007,.94,1.4,-.132,-.1);col(mul(o.j,.8));loft([[1.45,.085,.08],[1.5,.075,.075]]);
  col(o.s);loft([[1.44,.05,.052],[1.56,.05,.054]]);loft([[1.525,.032,.04,0,-.03],[1.555,.062,.075,0,-.015],[1.61,.077,.094,0,-.008],[1.67,.08,.1],[1.73,.07,.09],[1.775,.03,.04],[1.785,.001,.001]]);
  if(!lo){loft([[1.605,.012,.02,0,-.1],[1.625,.012,.022,0,-.102],[1.665,.007,.008,0,-.098]]);for(const s of[-1,1])loft([[1.61,.008,.016,s*.08,.005],[1.66,.012,.022,s*.082,.005]]);
  for(const s of[-1,1]){col(246,244,240);lb(s*.031-.013,s*.031+.013,1.655,1.67,-.099,-.09);col(34,28,26);lb(s*.031-.006,s*.031+.006,1.654,1.671,-.101,-.09);col(o.h);lb(s*.031-.016,s*.031+.016,1.683,1.689,-.1,-.085)}
  col(160,84,76);lb(-.02,.02,1.578,1.585,-.1,-.08)}
  col(o.h);loft([[1.6,.074,.06,0,.04],[1.66,.087,.082,0,.025],[1.72,.087,.095,0,.01],[1.77,.066,.08,0,.004],[1.8,.03,.035,0,.004],[1.805,.001,.001,0,.004]]);if(o.long)loft([[1.36,.07,.03,0,.085],[1.48,.088,.045,0,.065],[1.62,.09,.07,0,.04],[1.7,.086,.08,0,.03]]);
  if(o.cap){col(o.cap);loft([[1.695,.093,.112,0,0],[1.74,.093,.112],[1.79,.072,.085],[1.825,.028,.03],[1.83,.001,.001]]);col(mul(o.cap,.75));loft([[1.69,.096,.115],[1.72,.096,.115]])}
  if(o.dr){col(o.dr);lb(-.085,.085,1.14,1.3,-.142,-.12);lb(-.07,.07,1.12,1.32,.112,.134)}
  if(o.scarf){col(o.scarf);loft([[1.42,.1,.1],[1.47,.105,.105],[1.53,.078,.085]]);lb(.03,.09,1.12,1.44,-.145,-.115)}
  if(o.pack){col(o.pack);loft([[.98,.12,.07,0,.17],[1.02,.14,.085,0,.18],[1.3,.135,.08,0,.18],[1.4,.09,.05,0,.16],[1.42,.001,.001,0,.16]]);col(mul(o.pack,.7));for(const s of[-1,1])lb(s*.12-.018,s*.12+.018,1.08,1.4,-.135,-.11);lb(-.09,.09,1.06,1.18,.255,.27)}
  NS=9;NT=7;return mesh()}
const spot=(q,sd)=>{const s=q.p0+17+Math.random()*108,u=s-q.es;let x=2.4+Math.random()*2.7;if(q.k==='m'){if(Math.abs(u-55)<8||Math.abs(u-105)<8)x=Math.min(x,3.9);if(x>4.4&&Math.abs(u-92)<3)x=4;if(Math.abs((u+10)%20-10)>8.8&&x>3.2&&x<4.5)x=3}return{s,x:sd*x,m:Math.random()*NF|0,on:1,h:Math.random()<.72?-sd*(1.57+(Math.random()-.5)*1.1):Math.random()*6.3,w:Math.random()*4,z:.96+Math.random()*.11}};
function drawFolk(list,ref){const T=performance.now()/1000;for(const p of list){if(!p.on||p.on===2&&p.w>0)continue;if(Math.abs(p.s-ref)>300)continue;const f=fr(p.s),X=f.x+f.c*p.x-eye[0],Y=f.y+2-eye[1],Z=f.z+f.n*p.x-eye[2],D=vp[3]*X+vp[7]*Y+vp[11]*Z;if(D<-1||Math.abs(vp[0]*X+vp[4]*Y+vp[8]*Z)>D+2.5)continue;const h=Math.atan2(f.n,f.c)+p.h,c=Math.cos(h),n=Math.sin(h),ph=p.mv?Math.floor(T*5.2+p.w*3)%4:0;
  model([c,0,n],[0,1,0],[-n,0,c],pt(f,p.x,1.035+(ph%2?0:p.mv?.02:0)),p.z);draw((D>(opt.gr===1?14:opt.gr===2?34:22)?M.fern:M.man)[p.m][ph===1?1:ph===3?2:0],.95,0)}}
let menuFolk=[];
let CARSET={};
function cars(L){const leer=L==='leer',key=!L||leer||L===W.L?'*':L.id,ck=leer?'leer':key;if(CARSET[ck])return CARSET[ck];const wl=()=>{if(leer){lay(TX.w,1,1);col(46,54,60)}else{lay(TX.win,1,1,.62);col(255,240,214)}};const kx=ox,ky=oy,kz=oz;ox=oy=oz=0;const lc=HX(key==='*'?W.L.c:L.c);
  /* Wagen: k 0 Mittelwagen, 1 Kopf mit weißem Licht, 2 Kopf Gegenzug, 3 Schluss mit rotem Licht */
  const car=k=>{nv=0;lG=leer?.25:.4;const zf=k?-CAR/2+.75:-CAR/2+.25,zb=CAR/2-.25,q=(p,c,L=1,E=0,t=TX.w,z0=zf,z1=zb)=>{lay(t,L,1,E);col(c);for(let i=0;i<p.length-1;i++)for(const s of[-1,1]){const a=p[i],b=p[i+1];quad([s*a[0],a[1],z0],[s*a[0],a[1],z1],[s*b[0],b[1],z1],[s*b[0],b[1],z0],0,0,(z1-z0)/4,.5)}},
    wh=[238,240,238],dk=mulc(lc,.55);
    q([[1.18,.3],[1.36,.92]],[52,56,58],.8);q([[1.36,.92],[1.44,1.08],[1.45,1.32]],lc);q([[1.452,1.32],[1.452,1.38]],[250,250,248]);q([[1.45,1.38],[1.45,2.72]],wh);q([[1.45,2.72],[1.43,2.92]],lc);q([[1.43,2.92],[1.34,3.16],[1.12,3.36],[.7,3.47],[0,3.5]],[168,174,176],1,0,TX.metal);
    for(const s of[-1,1]){for(const z of[-6,0,6]){lay(TX.w,1,1);col(dk);quad([s*1.456,2.9,z-.78],[s*1.456,2.9,z+.78],[s*1.456,1,z+.78],[s*1.456,1,z-.78]);col(lc);for(const d of[-.375,.375])quad([s*1.464,2.86,z+d-.35],[s*1.464,2.86,z+d+.35],[s*1.464,1.03,z+d+.35],[s*1.464,1.03,z+d-.35]);wl();for(const d of[-.375,.375])quad([s*1.47,2.62,z+d-.25],[s*1.47,2.62,z+d+.25],[s*1.47,1.42,z+d+.25],[s*1.47,1.42,z+d-.25],.2+d*.4,.03,.36+d*.4,.98);lay(TX.w,1,1);col(240,196,60);for(const d of[-.06,.06])lb(Math.min(s*1.47,s*1.5),Math.max(s*1.47,s*1.5),1.5,2.2,z+d-.015,z+d+.015);lay(TX.w,1,1,1);col(255,170,60);lb(Math.min(s*1.44,s*1.49),Math.max(s*1.44,s*1.49),2.95,3.02,z-.08,z+.08)}
      const ws=[[-3,1.95],[3,1.95],[8.1,.75]];if(!k)ws.push([-8.1,.75]);for(const[z,w]of ws){lay(TX.w,1,1);col(26,30,34);quad([s*1.454,2.66,z-w-.07],[s*1.454,2.66,z+w+.07],[s*1.454,1.5,z+w+.07],[s*1.454,1.5,z-w-.07]);wl();quad([s*1.46,2.6,z-w],[s*1.46,2.6,z+w],[s*1.46,1.56,z+w],[s*1.46,1.56,z-w],z*.13,.02,z*.13+w/1.3,.8);if(w>1){lay(TX.w,1,1);col(30,34,38);quad([s*1.464,2.6,z-.04],[s*1.464,2.6,z+.04],[s*1.464,1.56,z+.04],[s*1.464,1.56,z-.04])}}
      lay(TX.atl,1,1,.9);col(255,255,255);{const c=cell(key);quad([s*1.47,2.9,-4.5+s*.16],[s*1.47,2.9,-4.5-s*.16],[s*1.47,2.7,-4.5-s*.16],[s*1.47,2.7,-4.5+s*.16],...c)}}
    // Drehgestelle, Geräte unter dem Boden und auf dem Dach
    for(const z of[-6.2,6.2]){lay(TX.w,.5,.8);col(38,40,42);lb(-1.12,1.12,.28,.6,z-1.5,z+1.5);for(const a of[-.95,.95]){col(74,76,78);for(const s of[-1,1]){const n=10;for(let i=0;i<n;i++){const u=i/n*6.283,v=(i+1)/n*6.283,h=(w,x)=>[s*x,.42+Math.sin(w)*.42,z+a+Math.cos(w)*.42];quad(h(u,.82),h(v,.82),h(v,.68),h(u,.68));quad([s*.82,.42,z+a],[s*.82,.42,z+a],h(v,.82),h(u,.82))}}}}
    lay(TX.w,.6,.8);col(58,62,64);for(const[z,l]of[[-2.6,1.2],[.6,1],[3.2,.7]])lb(-1.15,1.15,.22,.72,z-l,z+l);lay(TX.metal,1,1);col(150,156,158);for(const z of[-5,4]){lb(-.75,.75,3.46,3.66,z-1.4,z+1.4)}
    lay(TX.w,.6,1);col(44,47,49);const en=(z,o)=>{quad([-1.43,2.92,z],[1.43,2.92,z],[1.36,.3,z],[-1.36,.3,z]);quad([-1.12,3.36,z],[1.12,3.36,z],[1.43,2.92,z],[-1.43,2.92,z])};en(zb);col(24,26,28);lb(-.55,.55,.5,2.9,zb,zb+.24);
    if(!k){col(44,47,49);en(zf);col(24,26,28);lb(-.55,.55,.5,2.9,zf-.24,zf)}
    else{ // Kopf: schräge Frontscheibe, gerundete Kanten, Leuchten
      const F=-CAR/2-.12,pr=[[1.18,.32,F+.18],[1.3,.62,F+.02],[1.34,1.3,F],[1.3,1.5,F+.02],[1.2,2.72,F+.42],[1.05,3.12,F+.62],[.7,3.42,zf]],cs=[[40,43,46],lc,lc,wh,[14,18,22],lc];lay(TX.w,1,1);
      for(let i=0;i<pr.length-1;i++){const a=pr[i],b=pr[i+1];col(cs[i]);const m=i===4?1:0;quad([-a[0]*.86,a[1],a[2]],[a[0]*.86,a[1],a[2]],[b[0]*.86,b[1],b[2]],[-b[0]*.86,b[1],b[2]]);const y0=a[1],y1=b[1],sx=y=>y<.92?mix(1.18,1.36,(y-.3)/.62):y<2.9?1.45:mix(1.43,.7,(y-2.9)/.57);for(const s of[-1,1]){col(i===4?[14,18,22]:cs[i]);quad([s*a[0]*.86,y0,a[2]],[s*Math.max(sx(y0),a[0]),y0,zf],[s*Math.max(sx(y1),b[0]),y1,zf],[s*b[0]*.86,y1,b[2]])}}
      lay(TX.w,1,1,.35);col(150,176,190);quad([-.95,2.62,F+.375],[-.2,2.62,F+.375],[-.5,1.62,F+.045],[-1.02,1.62,F+.045]);lay(TX.w,1,1);col(20,22,24);tube([.1,1.52,F-.02],[.62,2.4,F+.3],.018,.014);lay(TX.w,1,1);col(30,32,34);lb(-.3,.3,.5,.82,F-.35,F+.1);
      if(key==='*'){lay(TX.ST+(k===1?W.zi:W.ha[0].gi),1,1,1);col(255,255,255)}else{lay(TX.w,1,1,1);col(24,30,36)}quad([.62,3.06,F+.55],[-.7,3.06,F+.55],[-.7,2.8,F+.43],[.62,2.8,F+.43],.02,.01,.98,.165);lay(TX.atl,1,1,1);{const c=cell(key);quad([.98,3.06,F+.55],[.68,3.06,F+.55],[.68,2.8,F+.43],[.98,2.8,F+.43],...c)}
      for(const s of[-1,1]){lay(TX.w,1,1);col(18,20,22);quad([s*.5,1.24,F-.015],[s*1.14,1.24,F-.015],[s*1.14,.94,F-.015],[s*.5,.94,F-.015]);for(const[x,c,E]of[[.68,k===3?[90,20,16]:[255,250,232],k===3?.4:1],[.98,k===3?[255,40,26]:[255,246,220],1]]){lay(TX.w,1,1,E);col(c);for(let i=0;i<8;i++){const u=i/8*6.283,v=(i+1)/8*6.283,Y=1.09;quad([s*x,Y,F-.03],[s*x,Y,F-.03],[s*x+Math.cos(v)*.11,Y+Math.sin(v)*.11,F-.03],[s*x+Math.cos(u)*.11,Y+Math.sin(u)*.11,F-.03])}}}}
    lG=0;return mesh()};
  const r={mid:car(0),front:car(1),back:car(2),tail:car(3)};ox=kx;oy=ky;oz=kz;return CARSET[ck]=r}
function models(){for(const k in M)for(const m of[M[k]].flat(2))free(m);for(const k in CARSET)for(const n in CARSET[k])free(CARSET[k][n]);CARSET={};M={};
  
  nv=0;lay(TX.w,1,1,.9);col(255,236,190);for(const z of[-6,0,6])quad([-1.48,2.85,z-.68],[-1.48,2.85,z+.68],[-1.48,1.05,z+.68],[-1.48,1.05,z-.68]);M.gap=mesh();
  M.man=FOLK.map(f=>[0,1,2].map(k=>person(f,k)));M.fern=FOLK.map(f=>[0,1,2].map(k=>person(f,k,1)));
  nv=0;lay(TX.w,1,0,1);col(255,255,255);for(let i=0;i<4;i++){const a=i*Math.PI/4,b=a+Math.PI/4,c=(t,r=1)=>[Math.cos(t)*r,Math.sin(t)*r,0];quad(c(a),c(b),c(a+Math.PI),c(b+Math.PI))}M.dot=mesh();
  nv=0;lay(TX.glow,1,0,1);col(255,255,255);quad([-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]);M.glow=mesh();nv=0;lay(TX.w,0,0);col(0,0,0);quad([-40,40,0],[40,40,0],[40,-40,0],[-40,-40,0]);M.cap=mesh()}
const skb=gl.createVertexArray();{gl.bindVertexArray(skb);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
const NP=900,pvb=gl.createVertexArray();{gl.bindVertexArray(pvb);const r=rng(3),a=[];for(let i=0;i<NP;i++){const q=[r(),r(),r()];a.push(...q,...q)}const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}

/* ───── Zeichnen ───── */
const ENV=[{n:0,top:[.25,.5,.82],haz:[.74,.84,.92],sky:[.52,.57,.64],suc:[.62,.56,.45],cl:.25,fk:1.6e-6},{n:1,top:[.012,.02,.06],haz:[.055,.065,.12],sky:[.17,.2,.31],suc:[.05,.06,.1],cl:.1,fk:2.6e-6},{n:.35,top:[.36,.41,.46],haz:[.56,.61,.65],sky:[.5,.53,.56],suc:[.05,.05,.05],cl:1,fk:6e-6},{n:.15,top:[.62,.67,.74],haz:[.82,.85,.89],sky:[.62,.66,.72],suc:[.12,.12,.12],cl:1,fk:9e-6}];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nor=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mm=new Float32Array(16),vp=new Float32Array(16);let eye=[0,0,0],lo=[1,1];
const model=(r,u,b,o,s=1)=>{mm[0]=r[0]*s;mm[1]=r[1]*s;mm[2]=r[2]*s;mm[4]=u[0]*s;mm[5]=u[1]*s;mm[6]=u[2]*s;mm[8]=b[0]*s;mm[9]=b[1]*s;mm[10]=b[2]*s;mm[12]=o[0]-eye[0];mm[13]=o[1]-eye[1];mm[14]=o[2]-eye[2];mm[15]=1};
let schatten=false;
const draw=(m,L=1,O=1,t=[1,1,1,1])=>{if(schatten){if(t[3]===1){gl.uniformMatrix4fv(PS.u.M,false,mm);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}return}gl.uniformMatrix4fv(P1.u.M,false,mm);gl.uniform2f(P1.u.lo,L,O);gl.uniform4fv(P1.u.tint,t);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)};
const lightAt=s=>{const t=W.T[clamp(Math.round(s),0,W.N)];return t===2?[.25,1]:t===3?[.95,0]:t===4?[.5,0]:t===5?[.42,0]:[lamp(s)+.05,0]};
function drawTrain(front,off,dir,first,open,side,tint,hy=zero,lim=null,ln=null){const C=cars(ln); // front = Position der Spitze, dir ±1 in Streckenrichtung
  for(let i=first?1:0;i<CARS;i++){const s=front-dir*(CAR*(i+.5));if(s<10||s>W.N-10||lim&&!lim(s))continue;const o=off||zero,A=P(s+dir*6.2,o(s+dir*6.2),hy(s+dir*6.2)),B=P(s-dir*6.2,o(s-dir*6.2),hy(s-dir*6.2)),f=nor(sub(A,B)),k=fr(s).k*dir;let r=nor(crs(f,[0,1,0]));r=nor([r[0],r[1]-k,r[2]]);const u=crs(r,f),c=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];
    const[L,O]=lightAt(s),last=i===CARS-1;if(last)model(r.map(v=>-v),u,f,c);else model(r,u,f.map(v=>-v),c);draw(i===0?(dir<0?C.back:C.front):last?C.tail:C.mid,L,O,tint);
    if(open>.3){const l=side<0!==last;model(l?r:r.map(v=>-v),u,l?f.map(v=>-v):f,c);draw(M.gap,1,1)}}}
/* ───── Grafikstufe PC ───── */
// Lampen in der Nähe der Kamera als Lichtquellen: [Ort, Stärke, Farbe]
function lampen(s0,dir){const L=[],W1=[1,.93,.8],add=(s,x,y,i,c=W1)=>{const d=(s-s0)*dir;if(d<-26||L.length>15)return;L.push([P(s,x,y),i*clamp((170-d)/40,0,1),c])};
  for(let k=-3;k<34&&L.length<16;k++){const s=(Math.round(s0/10)+k*dir)*10;if(s<10||s>W.N-10)continue;const t=W.T[s],o=opp(s),z=s%20===0;
    if(t===0||t===6||t===7){if(!z)continue;const c=t===6?[1,.78,.5]:t===7?[.85,.93,1]:W.col[s]%2?[.88,.95,1]:W1;add(s,1.95,2.95,1.5,c);if(o>=DIV)add(s,o-0+(-1.95),2.95,1.5,c)}
    else if(twin(t)){if(z){add(s,-2.45,2.8,1.6,t===8?[.6,.88,1]:W1)}}
    else if(t===4)add(s,2.2,4.4,.9),add(s,-6.4,4.4,.9);
    else if(t===5){if(!z)continue;const j=W.jn.find(j=>s>=j.s0&&s<j.s1);if(!j)continue;const w=jw(j,s),b=base(s),big=jyc(j,w)>7;for(const[q,g]of[[jzl(j,w),1],[jzr(j,w),-1]])add(s,jx(j,q+g*.6),b+(big?6.4:3.2),big?2.6:1.8)}
    else if(t===3){const q=W.st[stAt(s)];if(!q)continue;const m=q.k==='m'?q.nb&&k%4>1?nbM(q):-5.75:0,y=q.q.d==='h'?4.4:4.3;if(q.k==='m')add(s,m+(k%2?1.6:-1.6),y,.34);else add(s,k%2?3.6:-7.4,y,.34)}}
  return L}
function pcScene(cam,vis,E,r,u,f,px,py,A,B,vx,vy,vw,vh){const L=lampen(cam.s,cam.w);PF.n=L.length;PF.so=0;PF.p.fill(0);const main=!cam.roof;if(main)PF.vp=new Float32Array(64);
  L.forEach(([p,i,c],k)=>{const d=sub(p,eye);PF.p.set([...d,i],k*4);PF.q.set(c,k*3);if(main)PF.vp.set([d[0]*r[0]+d[1]*r[1]+d[2]*r[2],d[0]*u[0]+d[1]*u[1]+d[2]*u[2],d[0]*f[0]+d[1]*f[1]+d[2]*f[2],i],k*4)});
  if(main){PF.pr=[px,py,A,B];PF.mr=[2,2,2,2];PF.du=W.T[clamp(cam.s|0,0,W.N)]===2?.004:W.T[clamp(cam.s|0,0,W.N)]===3?.006:.03}else{cam.roof2=1;PF.mr=[vx/FB.w,vy/FB.h,(vx+vw)/FB.w,(vy+vh)/FB.h]}
  if(wet||!main||!vis.some(m=>m.open))return;
  // Sonnenschatten: Kamera folgt dem Blick, auf Bildpunkte gerastet, damit nichts flimmert
  const S=75,D=nor([.5,.75,.35]),R=nor(crs(D,[0,1,0])),V=crs(R,D),c=[eye[0]+f[0]*S*.8,eye[1]+f[1]*S*.3,eye[2]+f[2]*S*.8],q=2*S/2048,dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sn=v=>Math.round(dt(c,v)/q)*q-dt(eye,v),X=sn(R),Y=sn(V),Z=dt(sub(c,eye),D),F=260;
  const m=PF.SV=new Float32Array(16);for(let i=0;i<3;i++){m[i*4]=R[i]/S;m[i*4+1]=V[i]/S;m[i*4+2]=-D[i]/F}m[12]=-X/S;m[13]=-Y/S;m[14]=Z/F;m[15]=1;
  const sh=shadowMap();gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.SV,false,m);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);schatten=true;for(const k of vis)if(k.open){model([1,0,0],[0,1,0],[0,0,1],k.o);draw(k)}cam.objs();schatten=false;gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.m.f);gl.viewport(vx,vy,vw,vh);gl.enable(gl.SCISSOR_TEST);PF.so=1}
let DPR=1;
function scene(cam,vx,vy,vw,vh,fov,near){
  const E=ENV[wet],hq=stufe()?1:0,f=nor(cam.f);let r=nor(crs(f,[0,1,0]));if(cam.roll)r=nor([r[0],r[1]-cam.roll,r[2]]);const u=crs(r,f),t=1/Math.tan(fov/2),as=vw/vh,F=1700,A=(F+near)/(near-F),B=2*F*near/(near-F);eye=cam.p;
  for(let i=0;i<3;i++){vp[i*4]=r[i]*t/as;vp[i*4+1]=u[i]*t;vp[i*4+2]=-f[i]*-A*-1*-1;vp[i*4+3]=f[i]}for(let i=0;i<3;i++)vp[i*4+2]=-f[i]*A;vp[12]=vp[13]=vp[15]=0;vp[14]=B;
  gl.viewport(vx,vy,vw,vh);gl.scissor(vx,vy,vw,vh);gl.enable(gl.SCISSOR_TEST);gl.clearColor(.012,.014,.015,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
  let any=false,end=null;const vis=[];for(const[ci,m]of chunks){const d=sub(m.o,eye),z=d[0]*f[0]+d[1]*f[1]+d[2]*f[2];if(m.open)any=true;if(z>-70||m.open&&z>-250)vis.push(m);if(cam.w>0?(!end||m.a>end.a):(!end||m.a<end.a))end=m}
  const pc=FB.hq>1;if(pc)pcScene(cam,vis,E,r,u,f,as/t,1/t,A,B,vx,vy,vw,vh);
  gl.useProgram(P1.p);const U=P1.u;if(pc){gl.uniform1i(U.ln,PF.n);gl.uniform4fv(U['lp[0]'],PF.p);gl.uniform3fv(U['lq[0]'],PF.q);gl.uniform1i(U.sm,4);gl.uniform1f(U.so,PF.so);gl.uniform1f(U.nass,wet===2?1:0);if(PF.SV)gl.uniformMatrix4fv(U.SV,false,PF.SV)}gl.uniformMatrix4fv(U.VP,false,vp);gl.uniform1f(U.nig,E.n);gl.uniform1f(U.hq,hq);gl.uniform1f(U.tm,performance.now()/1000%1000);gl.uniform1f(U.fk,E.fk);gl.uniform3fv(U.sun,nor([.5,.75,.35]));gl.uniform3fv(U.suc,E.suc);gl.uniform3fv(U.sky,E.sky);gl.uniform3fv(U.haz,E.haz);
  const hs=G?G.s:cam.s,h0=P(hs,0,1.2),h1=P(hs+18,0,1);gl.uniform3fv(U.hp,sub(h0,eye));gl.uniform3fv(U.hd,nor(sub(h1,h0)));const HI=G?1.05*(W.T[clamp(hs|0,0,W.N)]===2?(E.n===1?1.7:E.n?.4:.15):W.T[clamp(hs+10|0,0,W.N)]===3||W.T[clamp(hs|0,0,W.N)]===3?.4:1):0;gl.uniform1f(U.hi,HI);if(pc&&!cam.roof2){const V=d=>[r[0]*d[0]+r[1]*d[1]+r[2]*d[2],u[0]*d[0]+u[1]*d[1]+u[2]*d[2],f[0]*d[0]+f[1]*d[1]+f[2]*d[2]];PF.hp=V(sub(h0,eye));PF.hd=V(nor(sub(h1,h0)));PF.hi=HI}gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);
  const I=[1,0,0],J=[0,1,0],K=[0,0,1];vis.sort((a,b)=>cam.w*(a.a-b.a));for(const m of vis){model(I,J,K,m.o);draw(m)}
  cam.objs();
  if(end&&W.T[end.a]!==2){const s=cam.w>0?end.a+49.5:end.a+.5,q=fr(s);const op=W.T[clamp(cam.s|0,0,W.N)]===2,cx=op?-5:0;model([q.c,0,q.n],J,[-q.n,0,q.c],[q.x+q.c*cx,q.y+(op?.5:0),q.z+q.n*cx],op?.18:1);draw(M.cap,0,0)}
  if(any){gl.useProgram(P2.p);const V=P2.u;gl.uniform3fv(V.r,r);gl.uniform3fv(V.u,u);gl.uniform3fv(V.f,f);gl.uniform3fv(V.top,E.top);gl.uniform3fv(V.haz,E.haz);gl.uniform2f(V.as,as/t,1/t);gl.uniform1f(V.nig,E.n>.5?1:0);gl.uniform1f(V.cl,E.cl);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(skb);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
  gl.useProgram(P1.p);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);for(const g of glows){const d=sub(g[0],eye),l=Math.hypot(...d);if(l>1100)continue;model(r,u,f.map(v=>-v),g[0],g[1]*(1+l*.006));draw(M.glow,1,0,[g[2][0],g[2][1],g[2][2],1])}gl.depthMask(true);
  if(wet>1&&W.T[clamp(cam.s|0,0,W.N)]===2&&!(cam.roof)){gl.useProgram(P3.p);const V=P3.u,T=performance.now()/1000,v=G?G.v:0;gl.uniformMatrix4fv(V.VP,false,vp);const sp=wet===2?14:2.2,md=(a,b)=>((a%b)+b)%b;gl.uniform3f(V.mv,md(-eye[0]+(wet===3?Math.sin(T)*.8:0),30),md(-eye[1]-T*sp,18),md(-eye[2],30));gl.uniform2f(V.z,f[0]*v,f[2]*v);gl.uniform1f(V.sn,wet===3?1:0);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.uniform4f(V.c,.82,.88,.95,wet===3?.85:.3);gl.bindVertexArray(pvb);gl.drawArrays(wet===3?gl.POINTS:gl.LINES,0,NP*2)}
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
let glows=[];
function stream(s,all){const a=Math.floor((s-190)/50),b=Math.floor((s+(W.T[clamp(s|0,0,W.N)]===2?1000:800))/50);for(const[k,m]of chunks)if(k<a-1||k>b+3){free(m);chunks.delete(k)}
  let n=0;for(let i=Math.max(0,a);i<=b&&i*50<W.N;i++)if(!chunks.has(i)){const m=build(i);m.open=false;for(let j=i*50;j<Math.min(W.N,i*50+50);j+=5)if(W.T[j]===2)m.open=true;chunks.set(i,m);if(!all&&++n>=1)break}}
const rKey=R=>R.id+R.c+R.p.join()+'|'+(R.x||[]).join();
function load(R){if(tex&&W&&rKey(W.R)===rKey(R)&&W.wet===wet&&texKey.endsWith(texK()))return;for(const m of chunks.values())free(m);chunks.clear();W=world(R);W.wet=wet;textures(W);models()}
/* Fahrstraße während der Fahrt ändern: bis zum nächsten Halt bleibt alles gleich */
function reroute(R,from){const w=world(R);w.wet=wet;for(const[k,m]of chunks)if(k*50+50>from){free(m);chunks.delete(k)}W=w;textures(W);models()}

