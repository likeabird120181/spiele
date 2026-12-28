'use strict';
/* ───── Menschen, Straßenbahn, Autos und das Zeichnen der Szene ───── */
let M={};
/* Fahrgäste: runde Körper aus Ringen und Röhren. Schritt 0 steht, 1 und 2 sind die Gehphasen */
const NS=9;
function loft(R){for(let j=0;j<R.length-1;j++){const[a,ax,az,acx=0,acz=0]=R[j],[b,bx,bz,bcx=0,bcz=0]=R[j+1],ny=clamp((ax-bx)/Math.max(.02,b-a),-1.5,1.5);
  for(let i=0;i<NS;i++){const v=k=>{const w=k/NS*6.2832;return[Math.cos(w),Math.sin(w)]},p=v(i),q=v(i+1),V=(c,y,x,z,cx,cz)=>{const n=nor([c[0],ny,c[1]]);vtx([cx+c[0]*x,y,cz+c[1]*z],n[0],n[1],n[2],0,0,lL)};V(p,b,bx,bz,bcx,bcz);V(q,b,bx,bz,bcx,bcz);V(q,a,ax,az,acx,acz);V(p,a,ax,az,acx,acz)}}}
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
 {j:[34,36,40],p:[84,88,94],s:[168,120,90],h:[28,24,22],phone:1,pack:[36,44,40]}];
function person(o,k){nv=0;ox=oy=oz=0;lay(TX.w,1,1);const d=k===1?1:k===2?-1:0,mul=(c,f)=>c.map(v=>v*f),sole=[38,34,34];
  for(const s of[-1,1]){const a=s*d,hip=[s*.085,.9,0],kn=[s*.09,.5+(a<0?.02:0),-.05-a*.13],an=[s*.095,a<0?.17:.09,-a*.29+(a<0?.05:0)];
    col(o.p);tube(hip,kn,.092,.064);tube(kn,an,.064,.048);col(sole);const y=an[1]-.09,z=an[2];loft([[y,.05,.125,an[0],z-.05],[y+.045,.052,.125,an[0],z-.05],[y+.075,.046,.08,an[0],z-.03],[y+.12,.044,.048,an[0],z]]);
    col(o.j);const sh=[s*.2,1.38,0],ph=o.phone&&s>0&&!d,el=ph?[s*.24,1.13,-.03]:[s*.245,1.12,a*.1+.02],ha=ph?[s*.09,1.2,-.25]:[s*.25,.86,a*.2-.04];tube(sh,el,.06,.05);tube(el,ha,.05,.038);
    col(o.s);const f=nor(sub(ha,el)),he=ha.map((v,i)=>v+f[i]*.09);tube(ha,he,.032,.026);tube(he,he.map((v,i)=>v+f[i]*.02),.026,.002);
    if(ph){col(24,26,30);lb(.045,.115,1.2,1.33,-.35,-.335);lay(TX.w,1,1,.7);col(170,205,235);lb(.05,.11,1.21,1.32,-.334,-.332);lay(TX.w,1,1)}
    if(o.bag&&s<0){col(o.bag);const x=ha[0]-.02,z=ha[2]-.02;lb(x-.05,x+.05,.5,.72,z-.15,z+.15);col(mul(o.bag,.7));lb(x-.008,x+.008,.72,.84,z-.07,z-.055);lb(x-.008,x+.008,.72,.84,z+.055,z+.07)}}
  const c=o.coat;if(c){col(mul(o.j,.92));loft([[c,.2,.165],[.9,.172,.135],[1.0,.158,.118]])}else{col(mul(o.p,.9));loft([[.84,.13,.1],[.93,.155,.112]])}
  col(o.j);loft([[.9,.166,.122],[1.02,.158,.116],[1.2,.178,.126],[1.34,.196,.12],[1.42,.17,.1],[1.475,.075,.07]]);
  col(mul(o.j,.6));lb(-.007,.007,.94,1.4,-.132,-.1);col(mul(o.j,.8));loft([[1.45,.085,.08],[1.5,.075,.075]]);
  col(o.s);loft([[1.44,.05,.052],[1.56,.05,.054]]);loft([[1.525,.032,.04,0,-.03],[1.555,.062,.075,0,-.015],[1.61,.077,.094,0,-.008],[1.67,.08,.1],[1.73,.07,.09],[1.775,.03,.04],[1.785,.001,.001]]);
  loft([[1.605,.012,.02,0,-.1],[1.625,.012,.022,0,-.102],[1.665,.007,.008,0,-.098]]);for(const s of[-1,1])loft([[1.61,.008,.016,s*.08,.005],[1.66,.012,.022,s*.082,.005]]);
  for(const s of[-1,1]){col(246,244,240);lb(s*.031-.013,s*.031+.013,1.655,1.67,-.099,-.09);col(34,28,26);lb(s*.031-.006,s*.031+.006,1.654,1.671,-.101,-.09);col(o.h);lb(s*.031-.016,s*.031+.016,1.683,1.689,-.1,-.085)}
  col(160,84,76);lb(-.02,.02,1.578,1.585,-.1,-.08);
  col(o.h);loft([[1.6,.074,.06,0,.04],[1.66,.087,.082,0,.025],[1.72,.087,.095,0,.01],[1.77,.066,.08,0,.004],[1.8,.03,.035,0,.004],[1.805,.001,.001,0,.004]]);if(o.long)loft([[1.36,.07,.03,0,.085],[1.48,.088,.045,0,.065],[1.62,.09,.07,0,.04],[1.7,.086,.08,0,.03]]);
  if(o.cap){col(o.cap);loft([[1.695,.093,.112,0,0],[1.74,.093,.112],[1.79,.072,.085],[1.825,.028,.03],[1.83,.001,.001]]);col(mul(o.cap,.75));loft([[1.69,.096,.115],[1.72,.096,.115]])}
  if(o.scarf){col(o.scarf);loft([[1.42,.1,.1],[1.47,.105,.105],[1.53,.078,.085]]);lb(.03,.09,1.12,1.44,-.145,-.115)}
  if(o.pack){col(o.pack);loft([[.98,.12,.07,0,.17],[1.02,.14,.085,0,.18],[1.3,.135,.08,0,.18],[1.4,.09,.05,0,.16],[1.42,.001,.001,0,.16]]);col(mul(o.pack,.7));for(const s of[-1,1])lb(s*.12-.018,s*.12+.018,1.08,1.4,-.135,-.11);lb(-.09,.09,1.06,1.18,.255,.27)}
  return mesh()}

/* Fläche aus einem Punktgitter mit weichen Normalen; f(i,j) liefert Punkte, c(i,j) stellt Farbe und Schicht ein */
function grid(f,ni,nj,c){const Pn=(i,j)=>f(clamp(i,0,ni),clamp(j,0,nj)),N=(i,j)=>nor(crs(sub(Pn(i+1,j),Pn(i-1,j)),sub(Pn(i,j+1),Pn(i,j-1))));for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){if(c&&c(i,j)===false)continue;for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const n=N(a,b);vtx(f(a,b),n[0],n[1],n[2],a/ni,b/nj,lL)}}}
const disc=(x,y,z,r,n=10,k=1)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;quad([x,y,z],[x,y,z],[x+Math.cos(b)*r*k,y+Math.sin(b)*r,z],[x+Math.cos(a)*r*k,y+Math.sin(a)*r,z])}};
const wheel=(s,x,y,z,r,w)=>{const n=12;for(let i=0;i<n;i++){const u=i/n*6.283,v=(i+1)/n*6.283,h=(t,X,q=r)=>[s*X,y+Math.sin(t)*q,z+Math.cos(t)*q];col(22,22,24);quad(h(u,x),h(v,x),h(v,x-w),h(u,x-w));quad(h(u,x,r*.62),h(v,x,r*.62),h(v,x),h(u,x));col(i%2?[176,180,184]:[128,132,136]);quad([s*(x-.02),y,z],[s*(x-.02),y,z],h(v,x-.01,r*.62),h(u,x-.01,r*.62))}};
/* ───── Straßenbahn: drei Gelenkteile, nur rechts Türen. Lokal: x rechts, y oben, −z vorn ───── */
const CARS=3,CAR=10.2;let TR={};
function tramTeil(K0){const k=K0===3?1:K0; // 0 Mittelteil, 1 Bug (weiß), 2 Heck (rot)
  nv=0;ox=oy=oz=0;const lc=HX(LINIE.c),dk=[30,33,37],gr=[70,75,80],zf=k?-CAR/2+1.7:-CAR/2+.22,zb=CAR/2-.22,NE=night()?.62:.1;
  const strip=(p,c,l,L=1,E=0,z0=zf,z1=zb)=>{lay(l,L,1,E);col(c);for(let i=0;i<p.length-1;i++)for(const s of[-1,1])quad([s*p[i+1][0],p[i+1][1],z0],[s*p[i+1][0],p[i+1][1],z1],[s*p[i][0],p[i][1],z1],[s*p[i][0],p[i][1],z0],0,0,(z1-z0)/4,.5)};
  strip([[1.1,.2],[1.17,.42]],gr,TX.lack);strip([[1.17,.42],[1.2,.6],[1.2,1.08]],lc,TX.lack);strip([[1.2,1.08],[1.2,2.62]],dk,TX.lack);strip([[1.2,2.62],[1.18,2.86],[1.08,3.08]],lc,TX.lack);strip([[1.08,3.08],[.85,3.24],[0,3.3]],[176,180,182],TX.lack);
  const zs=[-3.3,3.3];const pane=(s,a,b)=>{lay(TX.win,1,1,NE);col(night()?[255,240,214]:[120,128,134]);quad([s*1.206,2.5,a],[s*1.206,2.5,b],[s*1.206,1.2,b],[s*1.206,1.2,a],a*.13,.02,b*.13,.86)};
  const door=(z,w=1.3)=>{lay(TX.lack,1,1);col(24,26,29);quad([1.212,2.74,z-w/2-.05],[1.212,2.74,z+w/2+.05],[1.212,.3,z+w/2+.05],[1.212,.3,z-w/2-.05]);for(const d of[-1,1]){const c=z+d*w/4;lay(TX.lack,1,1);col(lc);quad([1.22,2.66,c-w/4+.02],[1.22,2.66,c+w/4-.02],[1.22,.36,c+w/4-.02],[1.22,.36,c-w/4+.02]);lay(TX.win,1,1,NE);col(night()?[255,240,214]:[120,128,134]);quad([1.226,2.5,c-w/4+.09],[1.226,2.5,c+w/4-.09],[1.226,.75,c+w/4-.09],[1.226,.75,c-w/4+.09],c*.3,.02,c*.3+.16,.95)}lay(TX.w,1,1,1);col(255,170,60);lb(1.2,1.235,2.76,2.8,z-.12,z+.12)};
  const D=k===1?[-2.4,2.6]:k===2?[-2.6,2.4]:[-2.6,2.6],dz=k===2?D.map(v=>v):D;
  for(const s of[-1,1]){let p=zf+.12;const cuts=s>0?dz.flatMap(z=>[z-.74,z+.74]):[];const segs=[];let q=p;for(let i=0;i<cuts.length;i+=2){segs.push([q,cuts[i]]);q=cuts[i+1]}segs.push([q,zb-.1]);for(const[a,b]of segs){const n=Math.max(1,Math.round((b-a)/1.7));if(b-a<.3)continue;for(let i=0;i<n;i++)pane(s,a+(b-a)*i/n+.05,a+(b-a)*(i+1)/n-.05)}}
  dz.forEach(z=>door(z));
  lay(TX.lack,1,1);col(250,250,246);for(const s of[-1,1])quad([s*1.204,1.16,zf],[s*1.204,1.16,zb],[s*1.204,1.09,zb],[s*1.204,1.09,zf]);
  // Dachaufbauten, Fahrwerk, Balg
  lay(TX.metal,1,1);col(196,200,202);for(const[z,l]of k?[[-.6,1.6],[3,1.2]]:[[-3.2,1.1],[3.2,1.1]])lb(-.8,.8,3.26,3.62,z-l,z+l);lay(TX.w,1,1);col(34,36,38);for(const z of k?[-1.6,1.4]:[0]){lb(-1.08,1.08,.12,.34,z-1.1,z+1.1);for(const a of[-.6,.6])for(const s of[-1,1])wheel(s,1.02,.3,z+a,.3,.14)}
  lay(TX.w,.7,1);const bal=(z0,z1)=>{for(let i=0;i<4;i++){col(i%2?[52,54,56]:[30,31,33]);const a=mix(z0,z1,i/4),b=mix(z0,z1,(i+1)/4);lb(-1.1+i%2*.05,1.1-i%2*.05,.35,3.05,a,b)}};if(k)bal(zb,zb+.24);else{bal(zb,zb+.24);bal(zf-.24,zf)}
  if(!k){const j=[1.0,5.5];lay(TX.w,1,1);col(150,40,36);for(const s of[-.35,.35]){tube([s,3.4,.9],[s,4.45,-.7],.035,.03,5);tube([s,4.45,-.7],[s*.9,5.45,.25],.028,.025,5)}lb(-.75,.75,5.44,5.5,.12,.42);lb(-.5,.5,3.36,3.44,.6,1.2)}
  if(k){ // Bug: im Grundriss gerundet, Frontscheibe geneigt
    const Y=[.2,.42,.78,1.12,1.34,1.9,2.52,2.7,2.94,3.12,3.28],A=16,dep=y=>y<1.34?1.72-.12*(1-clamp((y-.2)/.6,0,1)):1.72-1.12*((y-1.34)/1.94)**1.25,hw=y=>y<.42?mix(1.1,1.17,(y-.2)/.22):y<2.62?1.2:y<2.94?mix(1.2,1.14,(y-2.62)/.32):mix(1.12,.78,(y-2.94)/.34);
    const S=(j,i)=>{const a=(i/A-.5)*Math.PI,y=Y[j],s=Math.sin(a),c=Math.cos(a);return[hw(y)*Math.sign(s)*Math.abs(s)**.72,y,zf-dep(y)*Math.abs(c)**.62]};
    grid(S,Y.length-1,A,(j,i)=>{const sd=Math.abs(i+.5-A/2)>5.2;lay(TX.lack,1,1);col(j<1?gr:j<3?lc:j===3?[24,26,29]:j<6?(sd?[40,48,54]:[34,42,48]):j===6?dk:j<9?lc:[176,180,182])});
    const zt=y=>zf-dep(y)*.985;lay(TX.w,1,1);col(16,17,19);tube([.05,1.36,zt(1.36)-.06],[.5,2.3,zt(2.3)-.05],.014,.01,5);
    const[l,uv]=nameUV(K0===1?'>Waldfrieden':'>Betriebshof');lay(TX.w,1,1);col(8,8,9);quad([.72,2.97,zt(2.94)+.02],[-.72,2.97,zt(2.94)+.02],[-.72,2.67,zt(2.69)-.07],[.72,2.67,zt(2.69)-.07]);lay(l,1,1,1);col(255,255,255);quad([.68,2.95,zt(2.94)],[-.68,2.95,zt(2.94)],[-.68,2.69,zt(2.69)-.09],[.68,2.69,zt(2.69)-.09],...uv);
    for(const s of[-1,1]){const zz=zf-dep(.8)*.86-.03;lay(TX.w,1,1);col(20,21,23);disc(s*.74,.84,zz-.1,.17,12,1.25);lay(TX.w,1,1,k===1?1:.95);col(k===1?[255,250,232]:[230,30,22]);disc(s*.74,.84,zz-.13,.105,10);lay(TX.w,1,1,.4);col(255,150,40);disc(s*.96,.84,zz+.02,.05,8);if(k===1){lay(TX.lack,1,1);col(26,28,30);tube([s*1.2,2.5,zf-.4],[s*1.42,2.42,zf-.7],.018,.018,5);lb(Math.min(s*1.38,s*1.52),Math.max(s*1.38,s*1.52),1.98,2.42,zf-.76,zf-.68)}}
    lay(TX.w,1,1,1);col(255,250,232);if(k===1)disc(0,2.62,zt(2.6)-.09,.07,8)}
  return mesh()}
/* ───── Autos ───── */
const LACK=['#f1f2f1','#2b2e33','#b3262b','#24508c','#8f979d','#d6d8d9','#4a5b46','#c9a23a','#5a1f2c'],AUTO=[
 {L:4.1,h:.31,z:[-1.28,1.24],p:[[-2.05,.6,.4,.6,.5,.62,0],[-1.98,.78,.27,.7,.62,.74,0],[-1.6,.87,.22,.82,.7,.87,0],[-.92,.88,.2,.92,.74,.97,0],[-.22,.88,.2,.95,.62,1.4,1],[.4,.88,.2,.96,.63,1.46,1],[1.25,.88,.2,.98,.61,1.41,1],[1.84,.86,.25,.96,.7,1.02,0],[2.04,.78,.36,.84,.62,.88,0]]},
 {L:4.7,h:.33,z:[-1.45,1.42],p:[[-2.35,.6,.4,.6,.5,.62,0],[-2.27,.8,.27,.7,.64,.75,0],[-1.8,.89,.22,.84,.72,.89,0],[-.95,.9,.2,.93,.76,.98,0],[-.2,.9,.2,.96,.63,1.4,1],[.6,.9,.2,.97,.64,1.46,1],[2,.9,.22,.99,.62,1.4,1],[2.26,.87,.27,.97,.68,1.08,0],[2.36,.8,.38,.84,.62,.88,0]]},
 {L:4.4,h:.37,z:[-1.34,1.32],p:[[-2.2,.66,.46,.74,.56,.78,0],[-2.12,.84,.33,.86,.7,.92,0],[-1.7,.92,.3,1,.76,1.06,0],[-1,.93,.28,1.08,.8,1.14,0],[-.35,.93,.28,1.1,.7,1.6,1],[.5,.93,.28,1.11,.71,1.68,1],[1.75,.93,.3,1.12,.69,1.62,1],[2.1,.9,.34,1.08,.76,1.2,0],[2.2,.82,.44,.92,.66,.96,0]]},
 {L:5.2,h:.35,van:1,z:[-1.7,1.55],p:[[-2.6,.7,.42,.8,.6,.86,0],[-2.52,.88,.3,.96,.74,1.02,0],[-2.1,.97,.26,1.12,.8,1.2,0],[-1.5,.98,.25,1.2,.84,2.0,1],[-.9,.98,.25,1.22,.86,2.16,1],[-.86,.98,.25,1.22,.86,2.16,2],[2.5,.98,.27,1.22,.86,2.16,2],[2.6,.94,.3,1.2,.82,2.1,2]]}];
const CM=new Map();
function carMesh(m,k){const key=m*16+k;if(CM.has(key))return CM.get(key);nv=0;ox=oy=oz=0;const A=AUTO[m],c=HX(LACK[k]),p=A.p,n=p.length-1,sec=(i,j)=>{const[z,w,y0,ys,wr,yr]=p[i],q=[[w*.84,y0],[w,y0+.2],[w,ys-.07],[w*.955,ys],[wr,yr-.06],[wr*.8,yr],[0,yr+.015]];return[q[j][0],q[j][1],z]};
  for(const s of[-1,1])grid((i,j)=>{const v=sec(i,j);return[s*v[0],v[1],v[2]]},n,6,(i,j)=>{const a=p[i][6],b=p[i+1][6],gl=j===3&&a===1&&b===1||j>=4&&a+b===1&&!(a===2||b===2);lay(TX.lack,1,1);if(j===0)col(34,35,37);else if(gl)col(22,28,33);else col(j===3&&a+b===1?mulc(c,.5):c)});
  for(const e of[0,n]){lay(TX.lack,1,1);for(let j=0;j<6;j++){const a=sec(e,j),b=sec(e,j+1);col(j?c:[34,35,37]);quad([-b[0],b[1],b[2]],b,a,[-a[0],a[1],a[2]])}}
  if(A.van){lay(TX.lack,1,1);col(20,24,28);quad([-.72,1.95,2.612],[.72,1.95,2.612],[.78,1.3,2.612],[-.78,1.3,2.612]);col(mulc(c,.7));quad([-.01,2.05,2.615],[.01,2.05,2.615],[.01,.4,2.615],[-.01,.4,2.615]);quad([-.84,2.1,2.605],[.84,2.1,2.605],[.94,.4,2.605],[-.94,.4,2.605])}
  lay(TX.w,1,1);for(const s of[-1,1])for(const z of A.z){const w=p[4][1];col(18,18,20);for(let i=0;i<8;i++){const a=i/8*3.1416,b=(i+1)/8*3.1416,q=t=>[s*(w+.004),A.h+Math.sin(t)*(A.h+.07),z+Math.cos(t)*(A.h+.07)];quad([s*(w+.004),A.h,z],[s*(w+.004),A.h,z],q(b),q(a))}wheel(s,w+.02,A.h,z,A.h,.2)}
  const z0=p[1][0]-.015,z1=p[n][0]+.02,y=A.van?.82:p[2][3]-.12,yb=A.van?.95:p[n][3]-.02;for(const s of[-1,1]){lay(TX.w,1,1,night()?1:.75);col(255,250,234);quad([s*.42,y+.03,z0-.035],[s*.74,y+.04,z0+.07],[s*.75,y-.1,z0+.06],[s*.42,y-.09,z0-.045]);lay(TX.w,1,1,night()?.9:.3);col(200,20,18);quad([s*.5,yb+.04,z1],[s*.76,yb+.04,z1-.05],[s*.76,yb-.12,z1-.05],[s*.5,yb-.12,z1]);
   lay(TX.lack,1,1);col(c);const zz=p[3][0]+.35;lb(Math.min(s*.92,s*1.06),Math.max(s*.92,s*1.06),p[3][3]+.05,p[3][3]+.19,zz,zz+.1)}
  lay(TX.w,1,1);col(24,25,27);lb(-.5,.5,.42,.56,z0-.05,z0+.02);col(244,244,240);quad([-.26,.52,z0-.06],[.26,.52,z0-.06],[.26,.41,z0-.06],[-.26,.41,z0-.06]);quad([-.26,.62,z1+.015],[.26,.62,z1+.015],[.26,.51,z1+.015],[-.26,.51,z1+.015]);
  const r=mesh();CM.set(key,r);return r}

let UB=null,LB=null;
function models(){for(const k in M)for(const m of[M[k]].flat(2))free(m);for(const m of CM.values())free(m);CM.clear();LAMPS=null;AOB=null;OUT=null;M={};
  M.tr=[0,1,2,3].map(tramTeil);M.man=FOLK.map(f=>[0,1,2].map(k=>person(f,k)));
  nv=0;ox=oy=oz=0;lay(TX.w,1,1,.95);col(255,236,190);quad([1.245,2.66,-.66],[1.245,2.66,.66],[1.245,.34,.66],[1.245,.34,-.66]);lay(TX.lack,1,1);col(HX(LINIE.c));for(const d of[-1,1])lb(1.25,1.3,.36,2.66,d*.95-.32,d*.95+.32);lay(TX.win,1,1,.3);col(200,200,196);for(const d of[-1,1])quad([1.305,2.5,d*.95-.24],[1.305,2.5,d*.95+.24],[1.305,.75,d*.95+.24],[1.305,.75,d*.95-.24]);M.gap=mesh();
  nv=0;lay(TX.w,1,1,1);col(255,255,255);disc(0,0,0,1,12);M.dot=mesh();nv=0;lay(TX.w,1,1,1);col(255,255,255);quad([-1,.2,0],[1,.2,0],[1,-.2,0],[-1,-.2,0]);M.bar=mesh();
  nv=0;lay(TX.glow,1,0,1);col(255,255,255);quad([-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]);M.glow=mesh();nv=0;lay(TX.w);col(0,0,0);quad([-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]);M.blob=mesh();for(let m=0;m<AUTO.length;m++)for(let k=0;k<LACK.length;k++)carMesh(m,k)}
const skb=gl.createVertexArray();{gl.bindVertexArray(skb);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
const NP=900,pvb=gl.createVertexArray();{gl.bindVertexArray(pvb);const r=rng(3),a=[];for(let i=0;i<NP;i++){const q=[r(),r(),r()];a.push(...q,...q)}const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)}


/* ───── Zeichnen ───── */
const ENV=[{n:0,top:[.2,.44,.8],haz:[.72,.82,.9],sky:[.4,.46,.55],suc:[1.02,.92,.74],cl:.25,fk:2.2e-6,sh:1},{n:1,top:[.012,.02,.06],haz:[.06,.066,.11],sky:[.11,.13,.21],suc:[.035,.045,.08],cl:.1,fk:4e-6},{n:.3,top:[.34,.38,.43],haz:[.52,.56,.6],sky:[.52,.55,.6],suc:[.06,.06,.06],cl:1,fk:1.1e-5,wt:1},{n:.15,top:[.6,.65,.72],haz:[.8,.83,.87],sky:[.62,.66,.73],suc:[.12,.12,.12],cl:1,fk:1.6e-5}];
const SUN=nor([.5,.66,.42]),mm=new Float32Array(16),vp=new Float32Array(16),smx=new Float32Array(16);let eye=[0,0,0],PR=P1,chunks=new Map(),glows=[],blobs=[],nTri=0;
const model=(r,u,b,o,s=1)=>{mm[0]=r[0]*s;mm[1]=r[1]*s;mm[2]=r[2]*s;mm[4]=u[0]*s;mm[5]=u[1]*s;mm[6]=u[2]*s;mm[8]=b[0]*s;mm[9]=b[1]*s;mm[10]=b[2]*s;mm[12]=o[0]-eye[0];mm[13]=o[1]-eye[1];mm[14]=o[2]-eye[2];mm[15]=1};
const NOT=[1,1,1,1],draw=(m,L=1,O=1,t=NOT)=>{gl.uniformMatrix4fv(PR.u.M,false,mm);if(PR.u.lo){gl.uniform2f(PR.u.lo,L,O);gl.uniform4fv(PR.u.tint,t)}gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);nTri+=m.n/3};
const UP=[0,1,0],NL=()=>night()?.42:0;
/* front = Spitze des Zuges, dir ±1 in Streckenrichtung, off = seitlicher Abstand */
function drawTram(front,off,dir,open=0,lim=null){for(let i=0;i<CARS;i++){const s=front-dir*CAR*(i+.5);if(s<4||s>W.N-4)continue;const A=P(s+dir*3.4,off,0),B=P(s-dir*3.4,off,0),f=nor(sub(A,B)),r=nor(crs(f,UP)),u=crs(r,f),c=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],last=i===CARS-1;
    if(!seen(c,9))continue;if(last)model(r.map(v=>-v),u,f,c);else model(r,u,f.map(v=>-v),c);draw(M.tr[i===0?(dir>0?1:3):last?2:0],NL(),1);blobs.push([c,r,f,1.75,5.4,.55]);
    if(open>.3)for(const z of last?[2.6,-2.4]:i?[-2.6,2.6]:[-2.4,2.6]){const k=[0,1,2].map(q=>c[q]-f[q]*(last?-1:1)*z*(last?-1:1));model(r,u,f.map(v=>-v),k);draw(M.gap,1,1)}}}
function drawCar(c){const f=[c.n,0,-c.c],r=[c.c,0,c.n];if(!seen(c.p,3))return;model(r,UP,[-f[0],0,-f[2]],c.p);draw(carMesh(c.m,c.f),NL(),1);blobs.push([c.p,r,f,AUTO[c.m].p[4][1]+.28,AUTO[c.m].L/2+.3,.62])}
function drawFolk(L){const T=performance.now()/1000;for(const p of L){if(p.on===0||!seen(p.p,1.2))continue;const d=Math.hypot(p.p[0]-eye[0],p.p[2]-eye[2]);if(d>150)continue;const c=Math.cos(p.h),n=Math.sin(p.h),sp=p.v||0,ph=sp>.1?Math.floor(T*(3.4+sp*1.3)+p.o)%4:0;model([c,0,n],UP,[-n,0,c],[p.p[0],p.p[1]+(ph%2?0:sp>.1?.02:0),p.p[2]],p.z);draw(M.man[p.m][ph===1?1:ph===3?2:0],NL(),1);if(d<60)blobs.push([p.p,[c,0,n],[n,0,-c],.42,.42,.5])}}
let vf=null;const seen=(p,r)=>{const x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2],d=x*vf.f[0]+y*vf.f[1]+z*vf.f[2];return d>-r&&Math.abs(x*vf.r[0]+z*vf.r[2])<d*vf.tx+r*vf.kx};
function shadowPass(c){const n=opt.gr?1024:2048,s=shadowTarget(n);let k='';for(const[i,m]of chunks)if(m.ok)k+=i+',';const R=opt.gr?55:78,D=170;if(Math.hypot(c[0]-s.x,c[2]-s.z)<R*.16&&s.key===k||s.w>0&&s.w--)return;s.key=k;s.x=c[0];s.z=c[2];s.w=5;
  const r=nor(crs(SUN,UP)),u=crs(r,SUN),q=2*R/n,snap=a=>{const v=c[0]*a[0]+c[1]*a[1]+c[2]*a[2];return Math.round(v/q)*q-v},dx=snap(r),dy=snap(u),C=[0,1,2].map(i=>c[i]+r[i]*dx+u[i]*dy);s.c=C;const m=s.m;m.fill(0);for(let i=0;i<3;i++){m[i*4]=r[i]/R;m[i*4+1]=u[i]/R;m[i*4+2]=-SUN[i]/D}m[15]=1;
  gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,n,n);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);PR=PS;gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.VP,false,m);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);const e=eye;eye=C;
  for(const ch of chunks.values())if(ch.ok&&Math.hypot(ch.c[0]-C[0],ch.c[2]-C[2])<R*1.3+45){model([1,0,0],UP,[0,0,1],ch.o);for(const g of ch.m)draw(g)}eye=e;gl.disable(gl.POLYGON_OFFSET_FILL)}
function scene(cam,vx,vy,vw,vh,fov,near){
  const E=ENV[wet],hq=opt.gr?0:1,f=nor(cam.f);let r=nor(crs(f,UP));if(cam.roll)r=nor([r[0],r[1]-cam.roll,r[2]]);const u=crs(r,f),t=1/Math.tan(fov/2),as=vw/vh,F=1500,A=(F+near)/(near-F),B=2*F*near/(near-F);eye=cam.p;
  for(let i=0;i<3;i++){vp[i*4]=r[i]*t/as;vp[i*4+1]=u[i]*t;vp[i*4+2]=-f[i]*A;vp[i*4+3]=f[i]}vp[12]=vp[13]=vp[15]=0;vp[14]=B;const tx=as/t;vf={f,r,tx,kx:Math.sqrt(1+tx*tx)};
  gl.viewport(vx,vy,vw,vh);gl.scissor(vx,vy,vw,vh);gl.enable(gl.SCISSOR_TEST);gl.clearColor(...E.haz,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  const lim=W.sight[clamp(cam.s|0,0,W.N)],vis=[];for(const m of chunks.values())if(m.ok&&(cam.w<0||m.a*50<cam.s+lim)&&seen(m.c,95))vis.push(m);
  if(SH&&E.sh){smx.set(SH.m);const c=SH.c,q=[eye[0]-c[0],eye[1]-c[1],eye[2]-c[2]];for(let i=0;i<3;i++)smx[12+i]=smx[i]*q[0]+smx[4+i]*q[1]+smx[8+i]*q[2]}
  const hs=G?G.s:cam.s,h0=P(hs,0,.9),h1=P(hs+16,0,.3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,shadowTarget(opt.gr?1024:2048).t);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);
  const use=p=>{PR=p;gl.useProgram(p.p);const U=p.u;gl.uniformMatrix4fv(U.VP,false,vp);gl.uniform1i(U.sm,4);gl.uniformMatrix4fv(U.SM,false,smx);gl.uniform1f(U.sh,E.sh?1:0);gl.uniform1f(U.wt,E.wt||0);gl.uniform1f(U.nig,E.n);gl.uniform1f(U.hq,hq);gl.uniform1f(U.tm,performance.now()/1000%1000);gl.uniform1f(U.fk,E.fk);gl.uniform3fv(U.sun,SUN);gl.uniform3fv(U.suc,E.suc);gl.uniform3fv(U.sky,E.sky);gl.uniform3fv(U.haz,E.haz);gl.uniform3fv(U.top,E.top);gl.uniform3fv(U.hp,sub(h0,eye));gl.uniform3fv(U.hd,nor(sub(h1,h0)));gl.uniform1f(U.hi,G?(E.n===1?1.3:E.n?.25:0):0)};
  const I=[1,0,0],K=[0,0,1];use(P1);vis.sort((a,b)=>Math.hypot(a.c[0]-eye[0],a.c[2]-eye[2])-Math.hypot(b.c[0]-eye[0],b.c[2]-eye[2]));blobs=[];cam.objs();for(const m of vis){model(I,UP,K,m.o);for(const g of m.m)if(!g.leaf)draw(g,1,1)}
  use(P1L);for(const m of vis){model(I,UP,K,m.o);for(const g of m.m)if(g.leaf)draw(g,1,1)}
  gl.useProgram(P2.p);{const V=P2.u;gl.uniform3fv(V.r,r);gl.uniform3fv(V.u,u);gl.uniform3fv(V.f,f);gl.uniform3fv(V.top,E.top);gl.uniform3fv(V.haz,E.haz);gl.uniform2f(V.as,tx,1/t);gl.uniform1f(V.nig,E.n>.5?1:0);gl.uniform1f(V.cl,E.cl);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(skb);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
  gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.DST_COLOR,gl.ZERO);PR=PB;gl.useProgram(PB.p);gl.uniformMatrix4fv(PB.u.VP,false,vp);const bk=E.n===1?.6:1;for(const[p,a,b,w,l,k]of blobs){model(a.map(v=>v*w),UP,b.map(v=>v*l),[p[0],p[1]+.045,p[2]]);gl.uniform1f(PB.u.k,k*bk);draw(M.blob)}
  gl.blendFunc(gl.ONE,gl.ONE);use(P1);const bf_=f.map(v=>-v);for(const g of glows){const d=sub(g[0],eye),l=Math.hypot(...d);if(l>700||!seen(g[0],2))continue;model(r,u,bf_,g[0],g[1]*(1+l*.006));draw(M.glow,1,0,[g[2][0],g[2][1],g[2][2],1]);
    if(wet===2&&g[3]!==undefined){gl.disable(gl.DEPTH_TEST);const y=2*g[3]-g[0][1];model(r.map(v=>v*.55),UP.map(v=>v*2.6),bf_,[g[0][0],y,g[0][2]],g[1]);draw(M.glow,1,0,[g[2][0]*.3,g[2][1]*.3,g[2][2]*.3,1]);gl.enable(gl.DEPTH_TEST)}}gl.depthMask(true);
  if(wet>1){gl.useProgram(P3.p);const V=P3.u,T=performance.now()/1000,v=G?G.v:0;gl.uniformMatrix4fv(V.VP,false,vp);const sp=wet===2?14:2.2,md=(a,b)=>((a%b)+b)%b;gl.uniform3f(V.mv,md(-eye[0]+(wet===3?Math.sin(T)*.8:0),30),md(-eye[1]-T*sp,18),md(-eye[2],30));gl.uniform2f(V.z,f[0]*v,f[2]*v);gl.uniform1f(V.sn,wet===3?1:0);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform4f(V.c,.82,.88,.95,wet===3?.85:.3);gl.bindVertexArray(pvb);gl.drawArrays(wet===3?gl.POINTS:gl.LINES,0,NP*2)}
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
/* Stadtstücke nach und nach bauen, höchstens ein paar Millisekunden je Bild */
let pend=null;
function flushTo(ch,leaf){if(!nv)return;const m=mesh();m.leaf=leaf;ch.m.push(m)}
function begin(i){const p=P(clamp(i*50+25,0,W.N),CX,0),ch={a:i,m:[],o:p,c:[p[0],p[1]+5,p[2]],ok:false};chunks.set(i,ch);const[J,J2]=jobs(i);pend={ch,J,J2,k:0,l:night()?W.lpos.filter(l=>Math.hypot(l[0]-p[0],l[2]-p[2])<150):null}}
function work(ms){const t0=performance.now();while(pend){const q=pend;[ox,oy,oz]=q.ch.o;AOB=null;AX=null;const leaf=q.k>=q.J.length;OUT=()=>{flushTo(q.ch,leaf)};LAMPS=q.l;(leaf?q.J2[q.k-q.J.length]:q.J[q.k])?.();q.k++;if(q.k===q.J.length)flushTo(q.ch,false);if(q.k>=q.J.length+q.J2.length){flushTo(q.ch,q.J2.length>0);q.ch.ok=true;pend=null}LAMPS=OUT=AOB=null;if(performance.now()-t0>ms)break}}
function stream(s,all){const a=Math.floor((s-170)/50),b=Math.floor((s+W.sight[clamp((s+40)|0,0,W.N)]+60)/50),n=Math.ceil(W.N/50);
  for(const[k,m]of chunks)if(k<a-1||k>b+4){if(pend&&pend.ch===m){pend=null;nv=0}for(const g of m.m)free(g);chunks.delete(k)}
  if(pend)work(all?1e9:4.5);for(let i=Math.max(0,a);i<=b&&i<n;i++)if(!chunks.has(i)){if(pend)return;begin(i);work(all?1e9:3);if(!all)return}}
function load(){if(!W){loadWorld();prepare()}if(tex&&W.wet===wet)return;for(const m of chunks.values())for(const g of m.m)free(g);chunks.clear();pend=null;nv=0;W.wet=wet;if(!tex)textures();models();if(SH)SH.key='x'}
