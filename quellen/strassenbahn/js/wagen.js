'use strict';
/* ───── Menschen, Straßenbahn, Autos und das Zeichnen der Szene ───── */
let M={};
/* Fahrgäste: runde Körper aus Ringen und Röhren. Schritt 0 steht, 1 und 2 sind die Gehphasen */
let NS=9;
function loft(R){const sl=j=>{const p=R[Math.max(0,j-1)],q=R[Math.min(R.length-1,j+1)];return clamp((p[1]-q[1])/Math.max(.008,q[0]-p[0]),-4,4)};for(let j=0;j<R.length-1;j++){const[a,ax,az,acx=0,acz=0]=R[j],[b,bx,bz,bcx=0,bcz=0]=R[j+1],na=sl(j),nb=sl(j+1);
  for(let i=0;i<NS;i++){const v=k=>{const w=k/NS*6.2832;return[Math.cos(w),Math.sin(w)]},p=v(i),q=v(i+1),V=(c,y,x,z,cx,cz)=>{const n=nor([c[0]/Math.max(.02,x),(y===b?nb:na)/Math.max(.02,(x+z)/2),c[1]/Math.max(.02,z)]);vtx([cx+c[0]*x,y,cz+c[1]*z],n[0],n[1],n[2],0,0,lL)};V(p,b,bx,bz,bcx,bcz);V(q,b,bx,bz,bcx,bcz);V(q,a,ax,az,acx,acz);V(p,a,ax,az,acx,acz)}}}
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
/* k: 0 steht, 1 bis 8 sind Phasen eines Doppelschritts · lo: einfache Fassung für die Ferne */
function person(o,k,lo){nv=0;ox=oy=oz=0;NS=lo?8:18;const ts=lo?6:12,mul=(c,f)=>c.map(v=>v*f),sole=[38,34,34],w0=(k-1)/8*6.2832,L=[];lay(TX.w,1,1);
  // weiche Körper: Ringe werden mit Catmull-Rom verfeinert
  const weich=R=>{if(lo||R.length<3)return loft(R);const Q=[],g=(i,j)=>R[clamp(i,0,R.length-1)][j]||0;for(let i=0;i<R.length-1;i++)for(let t=0;t<1;t+=1/3)Q.push([0,1,2,3,4].map(j=>{const a=g(i-1,j),b=g(i,j),c=g(i+1,j),d=g(i+2,j),v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return j===1||j===2?Math.max(.001,v):j===0?clamp(v,Math.min(b,c),Math.max(b,c)):v}));Q.push(R[R.length-1]);loft(Q)};
  const rohr=(A,B,a,b)=>tube(A,B,a,b,ts),kugel=(c,r,q=1)=>lo||ball(c,r,ts,q);
  for(const s of[-1,1]){const p=w0+(s>0?0:Math.PI),th=k?.44*Math.sin(p):0,fx=k?.1+.95*Math.max(0,Math.cos(p))**1.5:.03;const kn=[-Math.cos(th)*.41,-Math.sin(th)*.41],an=[kn[0]-Math.cos(th-fx)*.4,kn[1]-Math.sin(th-fx)*.4];L.push({s,p,kn,an,pi:clamp((th-fx)*.75,-.9,.35)})}
  const hy=.09-Math.min(...L.map(l=>l.an[0])),off=hy-.9;
  for(const{s,p,kn,an,pi}of L){const X=s*.088,H=[X,hy,0],K=[X*1.03,hy+kn[0],kn[1]],A=[X*1.06,hy+an[0],an[1]];
    col(o.p);rohr(H,K,.096,.066);kugel(K,.066);rohr(K,A,.066,.05);
    // Schuh, folgt der Neigung des Unterschenkels
    col(sole);const f=[0,Math.sin(pi),-Math.cos(pi)],u=[0,Math.cos(pi),Math.sin(pi)],q=(d,h,e)=>[A[0]+e,A[1]+f[1]*d+u[1]*h,A[2]+f[2]*d+u[2]*h],R=[[-.075,.02,.034],[-.06,.045,.052],[.02,.047,.05],[.1,.054,.036],[.155,.042,.026],[.175,.012,.012]],m=lo?6:12;for(let i=0;i<R.length-1;i++)for(let j=0;j<m;j++){const g=(r,t)=>q(r[0],-.055+Math.sin(t)*r[2],Math.cos(t)*r[1]),a=j/m*6.2832,b=(j+1)/m*6.2832,n=t=>nor([Math.cos(t),u[1]*Math.sin(t),u[2]*Math.sin(t)]);for(const[r,t]of[[R[i+1],a],[R[i+1],b],[R[i],b],[R[i],a]]){const N=n(t);vtx(g(r,t),N[0],N[1],N[2],0,0,lL)}}
    // Arm, schwingt gegen das Bein
    col(o.j);const sw=k?-.42*Math.sin(p):0,ph=o.phone&&s>0&&!k,sh=[s*.178,1.395+off,0],el=ph?[s*.23,1.13+off,-.03]:[s*.232,1.395+off-Math.cos(sw)*.275,-Math.sin(sw)*.275+.01],be=sw+(k?.42:.14),ha=ph?[s*.09,1.2+off,-.25]:[s*.24,el[1]-Math.cos(be)*.24,el[2]-Math.sin(be)*.24];
    kugel(sh,.068);rohr(sh,el,.064,.05);kugel(el,.05);rohr(el,ha,.05,.037);
    col(o.s);const d=nor(sub(ha,el)),h1=ha.map((v,i)=>v+d[i]*.045),h2=ha.map((v,i)=>v+d[i]*.1);if(lo)rohr(ha,h2,.03,.012);else{rohr(ha,h1,.026,.034);kugel(h1,.036,1.25);rohr(h1,h2,.034,.02);kugel(h2,.02);rohr(h1,[h1[0]-s*.028,h1[1]-.035,h1[2]-.03],.014,.01)}
    if(ph){col(24,26,30);lb(.045,.115,1.2+off,1.33+off,-.35,-.335);lay(TX.w,1,1,.7);col(170,205,235);lb(.05,.11,1.21+off,1.32+off,-.334,-.332);lay(TX.w,1,1)}
    if(o.bag&&s<0){col(o.bag);const x=ha[0]-.02,z=ha[2]-.02,y=ha[1]-.86;lb(x-.05,x+.05,y+.5,y+.72,z-.15,z+.15);col(mul(o.bag,.7));lb(x-.008,x+.008,y+.72,y+.84,z-.07,z-.055);lb(x-.008,x+.008,y+.72,y+.84,z+.055,z+.07)}}
  oy=-off;const c=o.coat;if(c){col(mul(o.j,.92));weich([[c,.21,.175],[.8,.19,.15],[.93,.172,.134],[1.02,.158,.118]])}else{col(mul(o.p,.9));weich([[.8,.1,.08],[.85,.148,.112],[.92,.158,.116],[.96,.15,.11]])}
  col(o.j);weich([[.9,.168,.125],[1.02,.156,.117],[1.12,.163,.122],[1.22,.178,.128],[1.32,.188,.123],[1.39,.18,.11],[1.435,.135,.09],[1.475,.07,.068]]);
  col(mul(o.j,.55));lb(-.006,.006,.94,1.38,-.129,-.11);col(mul(o.j,.8));weich([[1.44,.085,.08],[1.475,.078,.076],[1.505,.068,.068]]);
  col(o.s);loft([[1.44,.05,.052],[1.56,.05,.054]]);weich([[1.522,.02,.03,0,-.035],[1.535,.042,.054,0,-.025],[1.565,.06,.076,0,-.015],[1.61,.073,.092,0,-.008],[1.67,.077,.099],[1.73,.068,.089],[1.77,.04,.052],[1.786,.001,.001]]);
  weich([[1.604,.006,.01,0,-.1],[1.614,.015,.022,0,-.1],[1.635,.011,.018,0,-.101],[1.675,.006,.006,0,-.096]]);if(!lo)for(const s of[-1,1])weich([[1.605,.004,.008,s*.076,.008],[1.625,.011,.017,s*.078,.005],[1.66,.012,.021,s*.08,.005],[1.675,.003,.006,s*.079,.005]]);
  if(!lo){for(const s of[-1,1]){const y=1.664,z=-.0905;col(246,244,240);ball([s*.029,y,z],.0125,8,.72);col(52,38,30);ball([s*.029,y,z-.008],.0068,8,.95);col(o.h);tube([s*.014,1.687,-.0965],[s*.045,1.688,-.0855],.0035,.0025,5)}
   col(172,92,84);tube([-.021,1.584,-.0905],[0,1.582,-.0975],.0035,.005,6);tube([0,1.582,-.0975],[.021,1.584,-.0905],.005,.0035,6)}
  col(o.h);weich([[1.585,.05,.04,0,.05],[1.62,.078,.066,0,.038],[1.67,.086,.084,0,.024],[1.72,.087,.096,0,.01],[1.765,.07,.084,0,.004],[1.795,.036,.045,0,.004],[1.803,.001,.001,0,.004]]);if(o.long)weich([[1.36,.05,.02,0,.088],[1.4,.076,.034,0,.082],[1.5,.088,.046,0,.064],[1.62,.09,.07,0,.04],[1.7,.086,.08,0,.03]]);
  if(o.cap){col(o.cap);weich([[1.695,.092,.112],[1.74,.092,.111],[1.79,.072,.085],[1.822,.03,.034],[1.828,.001,.001]]);col(mul(o.cap,.75));loft([[1.69,.096,.115],[1.72,.096,.115]])}
  if(o.scarf){col(o.scarf);weich([[1.42,.09,.09],[1.45,.108,.106],[1.49,.106,.106],[1.53,.074,.082]]);tube([.05,1.45,-.1],[.062,1.13,-.142],.03,.036,ts)}
  if(o.pack){col(o.pack);weich([[.97,.05,.03,0,.17],[.99,.125,.075,0,.175],[1.08,.142,.09,0,.18],[1.3,.136,.082,0,.18],[1.39,.1,.055,0,.165],[1.42,.001,.001,0,.16]]);col(mul(o.pack,.7));for(const s of[-1,1])tube([s*.115,1.42,-.07],[s*.13,1.08,-.122],.017,.017,6);weich([[1.04,.06,.02,0,.26],[1.1,.085,.03,0,.262],[1.17,.08,.026,0,.26],[1.2,.03,.01,0,.255]])}
  oy=0;NS=9;return mesh()}
const mann=(m,k,lo)=>{const i=k+(lo?9:0),A=M.man[m];if(!A[i]){const s=[nv,ox,oy,oz,AOB,LAMPS,OUT];if(nv)return A.find(q=>q)||null;AOB=LAMPS=OUT=null;A[i]=person(FOLK[m],k,lo);[nv,ox,oy,oz,AOB,LAMPS,OUT]=s;nv=0}return A[i]};

/* Fläche aus einem Punktgitter mit weichen Normalen; f(i,j) liefert Punkte, c(i,j) stellt Farbe und Schicht ein */
function grid(f,ni,nj,c){const Pn=(i,j)=>f(clamp(i,0,ni),clamp(j,0,nj)),N=(i,j)=>nor(crs(sub(Pn(i+1,j),Pn(i-1,j)),sub(Pn(i,j+1),Pn(i,j-1))));for(let i=0;i<ni;i++)for(let j=0;j<nj;j++){if(c&&c(i,j)===false)continue;for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const n=N(a,b);vtx(f(a,b),n[0],n[1],n[2],a/ni,b/nj,lL)}}}
const disc=(x,y,z,r,n=10,k=1)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;quad([x,y,z],[x,y,z],[x+Math.cos(b)*r*k,y+Math.sin(b)*r,z],[x+Math.cos(a)*r*k,y+Math.sin(a)*r,z])}};
const wheel=(s,x,y,z,r,w)=>{const n=18;for(let i=0;i<n;i++){const u=i/n*6.283,v=(i+1)/n*6.283,h=(t,X,q=r)=>[s*X,y+Math.sin(t)*q,z+Math.cos(t)*q];col(22,22,24);quad(h(u,x),h(v,x),h(v,x-w),h(u,x-w));quad(h(u,x,r*.62),h(v,x,r*.62),h(v,x),h(u,x));col(i%2?[176,180,184]:[128,132,136]);quad([s*(x-.02),y,z],[s*(x-.02),y,z],h(v,x-.01,r*.62),h(u,x-.01,r*.62))}};
/* ───── Straßenbahn: drei Gelenkteile, nur rechts Türen. Lokal: x rechts, y oben, −z vorn ───── */
/* Lackierung: Weiß, Anthrazit, sonnengelbe Enden, dazwischen ein türkiser Schrägstreifen */
const LK={weiss:[240,241,237],gelb:[250,184,12],tuer:[250,184,12],akz:[0,150,160]};
const CARS=3,CAR=10.2;let TR={};
function tramTeil(K0,li=null){const k=K0===3?1:K0; // 0 Mittelteil, 1 Bug (weiß), 2 Heck (rot)
  nv=0;ox=oy=oz=0;const lc=LK.gelb,dk=[30,33,37],gr=[52,57,62],zf=k?-CAR/2+1.7:-CAR/2+.22,zb=CAR/2-.22,NE=night()?.62:.1;
  const strip=(p,c,l,L=1,E=0,z0=zf,z1=zb)=>{lay(l,L,1,E);col(c);for(let i=0;i<p.length-1;i++)for(const s of[-1,1])quad([s*p[i+1][0],p[i+1][1],z0],[s*p[i+1][0],p[i+1][1],z1],[s*p[i][0],p[i][1],z1],[s*p[i][0],p[i][1],z0],0,0,(z1-z0)/4,.5)};
  strip([[1.1,.2],[1.17,.42]],gr,TX.lack);strip([[1.2,1.08],[1.2,2.62]],dk,TX.lack);
  // schräge Farbfelder; g(y) ist die Kante auf der Höhe y
  const feld=(p,F)=>{lay(TX.lack,1,1);for(let i=0;i<p.length-1;i++)for(const s of[-1,1])for(const[c,f,g]of F){const[A,B]=[p[i],p[i+1]],q=(h,y)=>clamp(h(y),zf,zb);col(c);quad([s*B[0],B[1],q(f,B[1])],[s*B[0],B[1],q(g,B[1])],[s*A[0],A[1],q(g,A[1])],[s*A[0],A[1],q(f,A[1])])}};
  const sch=d=>y=>d+(y-1.7)*.62,vo=()=>zf,hi=()=>zb,E=k?[[LK.gelb,vo,sch(-.15)],[LK.akz,sch(-.15),sch(.42)],[LK.weiss,sch(.42),sch(.56)],[LK.gelb,sch(.56),sch(.68)],[LK.weiss,sch(.68),hi]]:[[LK.weiss,vo,sch(-.6)],[LK.akz,sch(-.6),sch(-.32)],[LK.weiss,sch(-.32),sch(-.18)],[LK.gelb,sch(-.18),sch(.18)],[LK.weiss,sch(.18),sch(.32)],[LK.akz,sch(.32),sch(.6)],[LK.weiss,sch(.6),hi]];
  feld([[1.17,.42],[1.2,.6],[1.2,1.08]],E);feld([[1.2,2.62],[1.18,2.86],[1.08,3.08]],E);feld([[1.208,1.08],[1.208,2.62]],k?[[LK.akz,sch(-.15),sch(.42)]]:[[LK.gelb,sch(-.18),sch(.18)]]);
  strip([[1.186,.5],[1.196,.56]],LK.akz,TX.lack);strip([[1.08,3.08],[.85,3.24],[0,3.3]],[176,180,182],TX.lack);
  const zs=[-3.3,3.3];const pane=(s,a,b)=>{lay(TX.win,1,1,NE);col(night()?[255,240,214]:[120,128,134]);quad([s*1.206,2.5,a],[s*1.206,2.5,b],[s*1.206,1.2,b],[s*1.206,1.2,a],a*.13,.02,b*.13,.86)};
  const door=(z,w=1.3)=>{lay(TX.lack,1,1);col(24,26,29);quad([1.212,2.74,z-w/2-.05],[1.212,2.74,z+w/2+.05],[1.212,.3,z+w/2+.05],[1.212,.3,z-w/2-.05]);for(const d of[-1,1]){const c=z+d*w/4;lay(TX.lack,1,1);col(LK.tuer);quad([1.22,2.66,c-w/4+.02],[1.22,2.66,c+w/4-.02],[1.22,.36,c+w/4-.02],[1.22,.36,c-w/4+.02]);lay(TX.win,1,1,NE);col(night()?[255,240,214]:[120,128,134]);quad([1.226,2.5,c-w/4+.09],[1.226,2.5,c+w/4-.09],[1.226,.75,c+w/4-.09],[1.226,.75,c-w/4+.09],c*.3,.02,c*.3+.16,.95)}lay(TX.w,1,1,1);col(255,170,60);lb(1.2,1.235,2.76,2.8,z-.12,z+.12)};
  const D=k===1?[-2.4,2.6]:k===2?[-2.6,2.4]:[-2.6,2.6],dz=k===2?D.map(v=>v):D;
  for(const s of[-1,1]){let p=zf+.12;const cuts=s>0?dz.flatMap(z=>[z-.74,z+.74]):[];const segs=[];let q=p;for(let i=0;i<cuts.length;i+=2){segs.push([q,cuts[i]]);q=cuts[i+1]}segs.push([q,zb-.1]);for(const[a,b]of segs){const n=Math.max(1,Math.round((b-a)/1.7));if(b-a<.3)continue;for(let i=0;i<n;i++)pane(s,a+(b-a)*i/n+.05,a+(b-a)*(i+1)/n-.05)}}
  dz.forEach(z=>door(z));
  // Dachaufbauten, Fahrwerk, Balg
  lay(TX.metal,1,1);col(196,200,202);for(const[z,l]of k?[[-.6,1.6],[3,1.2]]:[[-3.2,1.1],[3.2,1.1]])lb(-.8,.8,3.26,3.62,z-l,z+l);lay(TX.w,1,1);col(34,36,38);for(const z of k?[-1.6,1.4]:[0]){lb(-1.08,1.08,.12,.34,z-1.1,z+1.1);for(const a of[-.6,.6])for(const s of[-1,1])wheel(s,1.02,.3,z+a,.3,.14)}
  lay(TX.w,.7,1);const bal=(z0,z1)=>{for(let i=0;i<4;i++){col(i%2?[52,54,56]:[30,31,33]);const a=mix(z0,z1,i/4),b=mix(z0,z1,(i+1)/4);lb(-1.1+i%2*.05,1.1-i%2*.05,.35,3.05,a,b)}};if(k)bal(zb,zb+.24);else{bal(zb,zb+.24);bal(zf-.24,zf)}
  if(!k){const j=[1.0,5.5];lay(TX.w,1,1);col(150,40,36);for(const s of[-.35,.35]){tube([s,3.4,.9],[s,4.45,-.7],.035,.03,5);tube([s,4.45,-.7],[s*.9,5.45,.25],.028,.025,5)}lb(-.75,.75,5.44,5.5,.12,.42);lb(-.5,.5,3.36,3.44,.6,1.2)}
  if(k){ // Bug: im Grundriss gerundet, Frontscheibe geneigt
    const Y=[.2,.42,.78,1.12,1.34,1.9,2.52,2.7,2.94,3.12,3.28],A=16,dep=y=>y<1.34?1.72-.12*(1-clamp((y-.2)/.6,0,1)):1.72-1.12*((y-1.34)/1.94)**1.25,hw=y=>y<.42?mix(1.1,1.17,(y-.2)/.22):y<2.62?1.2:y<2.94?mix(1.2,1.14,(y-2.62)/.32):mix(1.12,.78,(y-2.94)/.34);
    const S=(j,i)=>{const a=(i/A-.5)*Math.PI,y=Y[j],s=Math.sin(a),c=Math.cos(a);return[hw(y)*Math.sign(s)*Math.abs(s)**.72,y,zf-dep(y)*Math.abs(c)**.62]};
    grid(S,Y.length-1,A,(j,i)=>{const sd=Math.abs(i+.5-A/2)>5.2;lay(TX.lack,1,1);col(j<1?gr:j<3?lc:j===3?[24,26,29]:j<6?(sd?[40,48,54]:[34,42,48]):j===6?dk:j<9?lc:[176,180,182])});
    const S2=(y,a)=>{const s=Math.sin(a),c=Math.cos(a);return[(hw(y)+.012)*Math.sign(s)*Math.abs(s)**.72,y,zf-(dep(y)+.012)*Math.abs(c)**.62]},band=(y0,y1,a0,a1,c,e)=>{lay(TX.w,1,1,e);col(c);const m=8;for(const s of[-1,1])for(let i=0;i<m;i++){const u=s*mix(a0,a1,i/m),v=s*mix(a0,a1,(i+1)/m);quad(S2(y1,u),S2(y1,v),S2(y0,v),S2(y0,u))}};
    lay(TX.lack,1,1);band(1.185,1.225,.3,1.25,k===1?[255,252,240]:[236,40,30],k===1?1:.95);{const m=14;lay(TX.lack,1,1);col(LK.akz);for(let i=0;i<m;i++){const u=mix(-1.5,1.5,i/m),v=mix(-1.5,1.5,(i+1)/m);quad(S2(.5,u),S2(.5,v),S2(.42,v),S2(.42,u))}}
    const zt=y=>zf-dep(y)*.985;lay(TX.w,1,1);col(16,17,19);tube([.05,1.36,zt(1.36)-.06],[.5,2.3,zt(2.3)-.05],.014,.01,5);
    const[l,uv]=nameUV(li?zielSchild(li):(K0===1)!==!!opt.ri?'>'+LINIE.ziel:'>Betriebshof');lay(TX.w,1,1);col(8,8,9);quad([.72,2.97,zt(2.94)+.02],[-.72,2.97,zt(2.94)+.02],[-.72,2.67,zt(2.69)-.07],[.72,2.67,zt(2.69)-.07]);lay(l,1,1,1);col(255,255,255);quad([.68,2.95,zt(2.94)],[-.68,2.95,zt(2.94)],[-.68,2.69,zt(2.69)-.09],[.68,2.69,zt(2.69)-.09],...uv);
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
  const fi=3,fj=2,cr=(f,t,m)=>{const i=Math.min(m-1,Math.floor(t)),u=t-i;if(u<1e-6)return f(i);const a=f(Math.max(0,i-1)),b=f(i),c=f(i+1),d=f(Math.min(m,i+2));return b.map((_,k)=>{const lin=mix(b[k],c[k],u),v=.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);return mix(lin,v,.75)})};
  const glatt=(I,J)=>cr(j=>cr(i=>sec(i,j),I/fi,n),J/fj,6);
  for(const s of[-1,1])grid((i,j)=>{const v=glatt(i,j);return[s*v[0],v[1],v[2]]},n*fi,6*fj,(I,J)=>{const i=I/fi|0,j=J/fj|0;const a=p[i][6],b=p[i+1][6],gl=j===3&&a===1&&b===1||j>=4&&a+b===1&&!(a===2||b===2);lay(TX.lack,1,1);if(j===0)col(34,35,37);else if(gl)col(22,28,33);else col(j===3&&a+b===1?mulc(c,.5):c)});
  for(const e of[0,n]){lay(TX.lack,1,1);for(let J=0;J<12;J++){const j=J>>1,a=glatt(e*fi,J),b=glatt(e*fi,J+1);col(j?c:[34,35,37]);quad([-b[0],b[1],b[2]],b,a,[-a[0],a[1],a[2]])}}
  if(A.van){lay(TX.lack,1,1);col(20,24,28);quad([-.72,1.95,2.612],[.72,1.95,2.612],[.78,1.3,2.612],[-.78,1.3,2.612]);col(mulc(c,.7));quad([-.01,2.05,2.615],[.01,2.05,2.615],[.01,.4,2.615],[-.01,.4,2.615]);quad([-.84,2.1,2.605],[.84,2.1,2.605],[.94,.4,2.605],[-.94,.4,2.605])}
  lay(TX.w,1,1);for(const s of[-1,1])for(const z of A.z){const w=p[4][1];col(18,18,20);for(let i=0;i<8;i++){const a=i/8*3.1416,b=(i+1)/8*3.1416,q=t=>[s*(w+.004),A.h+Math.sin(t)*(A.h+.07),z+Math.cos(t)*(A.h+.07)];quad([s*(w+.004),A.h,z],[s*(w+.004),A.h,z],q(b),q(a))}wheel(s,w+.02,A.h,z,A.h,.2)}
  const z0=p[1][0]-.015,z1=p[n][0]+.02,y=A.van?.82:p[2][3]-.12,yb=A.van?.95:p[n][3]-.02;for(const s of[-1,1]){lay(TX.w,1,1,night()?1:.75);col(255,250,234);quad([s*.42,y+.03,z0-.035],[s*.74,y+.04,z0+.07],[s*.75,y-.1,z0+.06],[s*.42,y-.09,z0-.045]);lay(TX.w,1,1,night()?.9:.3);col(200,20,18);lb(Math.min(s*.48,s*.77),Math.max(s*.48,s*.77),yb-.13,yb+.03,z1-.12,z1+.015);
   lay(TX.lack,1,1);col(c);const zz=p[3][0]+.35;lb(Math.min(s*.92,s*1.06),Math.max(s*.92,s*1.06),p[3][3]+.05,p[3][3]+.19,zz,zz+.1)}
  lay(TX.w,1,1);col(24,25,27);lb(-.5,.5,.42,.56,z0-.05,z0+.02);col(244,244,240);quad([-.26,.52,z0-.06],[.26,.52,z0-.06],[.26,.41,z0-.06],[-.26,.41,z0-.06]);quad([-.26,.62,z1+.015],[.26,.62,z1+.015],[.26,.51,z1+.015],[-.26,.51,z1+.015]);
  const r=mesh();CM.set(key,r);return r}

let UB=null,LB=null;
function models(){for(const k in M)for(const m of[M[k]].flat(2))if(m)free(m);for(const m of CM.values())free(m);CM.clear();LAMPS=null;AOB=null;OUT=null;M={};
  M.tr=[0,1,2,3].map(k=>tramTeil(k));M.trx={};for(const l of andere())M.trx[l.id]=[,,tramTeil(2,l.id),tramTeil(3,l.id)];M.man=FOLK.map(()=>[]);mann(0,0);mann(1,0);
  nv=0;ox=oy=oz=0;lay(TX.w,1,1,.95);col(255,236,190);quad([1.245,2.66,-.66],[1.245,2.66,.66],[1.245,.34,.66],[1.245,.34,-.66]);lay(TX.lack,1,1);col(LK.tuer);for(const d of[-1,1])lb(1.25,1.3,.36,2.66,d*.95-.32,d*.95+.32);lay(TX.win,1,1,.3);col(200,200,196);for(const d of[-1,1])quad([1.305,2.5,d*.95-.24],[1.305,2.5,d*.95+.24],[1.305,.75,d*.95+.24],[1.305,.75,d*.95-.24]);M.gap=mesh();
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
function drawTram(front,off,dir,open=0,li=null){const X=li&&M.trx[li];for(let i=0;i<CARS;i++){const s=front-dir*CAR*(i+.5);if(s<4||s>W.N-4)continue;const A=P(s+dir*3.4,off,0),B=P(s-dir*3.4,off,0),f=nor(sub(A,B)),r=nor(crs(f,UP)),u=crs(r,f),c=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],last=i===CARS-1;
    if(!seen(c,9))continue;if(last)model(r.map(v=>-v),u,f,c);else model(r,u,f.map(v=>-v),c);{const k=i===0?(dir>0?1:3):last?2:0;draw(X&&X[k]||M.tr[k],NL(),1)};blobs.push([c,r,f,1.75,5.4,.55]);
    if(open>.3)for(const z of last?[2.6,-2.4]:i?[-2.6,2.6]:[-2.4,2.6]){const k=[0,1,2].map(q=>c[q]-f[q]*(last?-1:1)*z*(last?-1:1));model(r,u,f.map(v=>-v),k);draw(M.gap,1,1)}}}
function drawCar(c){const f=[c.n,0,-c.c],r=[c.c,0,c.n];if(!seen(c.p,3))return;model(r,UP,[-f[0],0,-f[2]],c.p);draw(carMesh(c.m,c.f),NL(),1);blobs.push([c.p,r,f,AUTO[c.m].p[4][1]+.28,AUTO[c.m].L/2+.3,.62])}
function drawFolk(L){const T=performance.now()/1000;for(const p of L){if(p.on===0||!seen(p.p,1.2))continue;const d=Math.hypot(p.p[0]-eye[0],p.p[2]-eye[2]);if(d>150)continue;const c=Math.cos(p.h),n=Math.sin(p.h),sp=p.v||0,ph=sp>.1?1+Math.floor(T*sp*6+p.o*2)%8:0,ms=mann(p.m,ph,d>(opt.gr===1?18:opt.gr===2?70:34));if(!ms)continue;model([c,0,n],UP,[-n,0,c],[p.p[0],p.p[1]-.005,p.p[2]],p.z);draw(ms,NL(),1);if(d<60)blobs.push([p.p,[c,0,n],[n,0,-c],.42,.42,.5])}}
let vf=null;const seen=(p,r)=>{if(vf.R)return Math.hypot(p[0]-eye[0],p[2]-eye[2])<vf.R+r;const x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2],d=x*vf.f[0]+y*vf.f[1]+z*vf.f[2];return d>-r&&Math.abs(x*vf.r[0]+z*vf.r[2])<d*vf.tx+r*vf.kx};
function shadowPass(c){const hi=HI(),n=hi?4096:opt.gr===1?1024:2048,s=shadowTarget(n);if(hi)moveShadow();let k='';for(const[i,m]of chunks)if(m.ok)k+=i+',';const R=hi?150:opt.gr===1?55:78,D=hi?260:170;if(Math.hypot(c[0]-s.x,c[2]-s.z)<R*.16&&s.key===k||s.w>0&&s.w--)return;s.key=k;s.x=c[0];s.z=c[2];s.w=5;
  const r=nor(crs(SUN,UP)),u=crs(r,SUN),q=2*R/n,snap=a=>{const v=c[0]*a[0]+c[1]*a[1]+c[2]*a[2];return Math.round(v/q)*q-v},dx=snap(r),dy=snap(u),C=[0,1,2].map(i=>c[i]+r[i]*dx+u[i]*dy);s.c=C;const m=s.m;m.fill(0);for(let i=0;i<3;i++){m[i*4]=r[i]/R;m[i*4+1]=u[i]/R;m[i*4+2]=-SUN[i]/D}m[15]=1;
  gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,n,n);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);PR=PS;gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.VP,false,m);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);const e=eye;eye=C;
  for(const ch of chunks.values())if(ch.ok&&Math.hypot(ch.c[0]-C[0],ch.c[2]-C[2])<R*1.3+45){model([1,0,0],UP,[0,0,1],ch.o);for(const g of ch.m)draw(g)}eye=e;gl.disable(gl.POLYGON_OFFSET_FILL)}
/* Schatten von Bahnen, Autos und Menschen, jedes Bild neu */
function moveShadow(){const n=2048,s=SD||(SD=depthMap(n)),R=46,D=60,p=P(clamp(G.s+(view?-10:26),0,W.N),0,0),r=nor(crs(SUN,UP)),u=crs(r,SUN),q=2*R/n,snap=a=>{const v=p[0]*a[0]+p[1]*a[1]+p[2]*a[2];return Math.round(v/q)*q-v},dx=snap(r),dy=snap(u),C=[0,1,2].map(i=>p[i]+r[i]*dx+u[i]*dy);s.c=C;const m=s.m;m.fill(0);for(let i=0;i<3;i++){m[i*4]=r[i]/R;m[i*4+1]=u[i]/R;m[i*4+2]=-SUN[i]/D}m[15]=1;
  gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,n,n);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);PR=PS;gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.VP,false,m);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.uniform1i(PS.u.tx,0);const e=eye,v=vf;eye=C;vf={R:64};blobs=[];objs(1)();eye=e;vf=v;gl.disable(gl.POLYGON_OFFSET_FILL)}
const sdm=new Float32Array(16);const SUCH=[1.34,1.16,.86],SKYH=[.35,.42,.53]; // kräftigere Sonne, kühlere Schatten
function scene(cam,vx,vy,vw,vh,fov,near){
  const hi=HI(),PQ=hi?pcProgs().a:P1,PL=hi?PX.b:P1L,E=ENV[wet],hq=opt.gr===1?0:1,f=nor(cam.f);let r=nor(crs(f,UP));if(cam.roll)r=nor([r[0],r[1]-cam.roll,r[2]]);const u=crs(r,f),t=1/Math.tan(fov/2),as=vw/vh,F=1500,A=(F+near)/(near-F),B=2*F*near/(near-F);eye=cam.p;
  for(let i=0;i<3;i++){vp[i*4]=r[i]*t/as;vp[i*4+1]=u[i]*t;vp[i*4+2]=-f[i]*A;vp[i*4+3]=f[i]}vp[12]=vp[13]=vp[15]=0;vp[14]=B;const tx=as/t;vf={f,r,tx,kx:Math.sqrt(1+tx*tx)};if(hi&&!vx&&!vy)CAMI={r,u,f,tx,ty:1/t,A,B,eye};
  gl.viewport(vx,vy,vw,vh);gl.scissor(vx,vy,vw,vh);gl.enable(gl.SCISSOR_TEST);gl.clearColor(...E.haz,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  const lim=W.sight[clamp(cam.s|0,0,W.N)],vis=[];for(const m of chunks.values())if(m.ok&&(cam.w<0||W.cs(m.a)<cam.s+lim)&&seen(m.c,95))vis.push(m);
  if(SH&&E.sh){smx.set(SH.m);const c=SH.c,q=[eye[0]-c[0],eye[1]-c[1],eye[2]-c[2]];for(let i=0;i<3;i++)smx[12+i]=smx[i]*q[0]+smx[4+i]*q[1]+smx[8+i]*q[2];if(hi&&SD){sdm.set(SD.m);const c=SD.c,q=[eye[0]-c[0],eye[1]-c[1],eye[2]-c[2]];for(let i=0;i<3;i++)sdm[12+i]=sdm[i]*q[0]+sdm[4+i]*q[1]+sdm[8+i]*q[2]}}
  const hs=G?G.s:cam.s,h0=P(hs,0,.9),h1=P(hs+16,0,.3);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,shadowTarget(hi?4096:opt.gr===1?1024:2048).t);if(hi){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,(SD||(SD=depthMap(2048))).t)}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);
  const use=p=>{PR=p;gl.useProgram(p.p);const U=p.u;gl.uniformMatrix4fv(U.VP,false,vp);gl.uniform1i(U.sm,4);if(U.sd){gl.uniform1i(U.sd,5);gl.uniformMatrix4fv(U.SD,false,sdm);gl.uniform3f(U.ey,eye[0]%4096,0,eye[2]%4096);gl.uniform1f(U.don,E.sh?1:0);gl.uniform1f(U.wi,calm?0:performance.now()/1000%1000)}gl.uniformMatrix4fv(U.SM,false,smx);gl.uniform1f(U.sh,E.sh?1:0);gl.uniform1f(U.wt,E.wt||0);gl.uniform1f(U.nig,E.n);gl.uniform1f(U.hq,hq);gl.uniform1f(U.tm,performance.now()/1000%1000);gl.uniform1f(U.fk,E.fk);gl.uniform3fv(U.sun,SUN);gl.uniform3fv(U.suc,hi&&E.sh?SUCH:E.suc);gl.uniform3fv(U.sky,hi&&E.sh?SKYH:E.sky);gl.uniform3fv(U.haz,E.haz);gl.uniform3fv(U.top,E.top);gl.uniform3fv(U.hp,sub(h0,eye));gl.uniform3fv(U.hd,nor(sub(h1,h0)));gl.uniform1f(U.hi,G?(E.n===1?1.3:E.n?.25:0):0)};
  const I=[1,0,0],K=[0,0,1];use(PQ);vis.sort((a,b)=>Math.hypot(a.c[0]-eye[0],a.c[2]-eye[2])-Math.hypot(b.c[0]-eye[0],b.c[2]-eye[2]));blobs=[];cam.objs();for(const m of vis){model(I,UP,K,m.o);for(const g of m.m)if(!g.leaf)draw(g,1,1)}
  use(PL);if(hi&&!FB.off)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);for(const m of vis){model(I,UP,K,m.o);for(const g of m.m)if(g.leaf)draw(g,1,1)}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.useProgram(P2.p);{const V=P2.u;gl.uniform3fv(V.r,r);gl.uniform3fv(V.u,u);gl.uniform3fv(V.f,f);gl.uniform3fv(V.top,E.top);gl.uniform3fv(V.haz,E.haz);gl.uniform2f(V.as,tx,1/t);gl.uniform1f(V.nig,E.n>.5?1:0);gl.uniform1f(V.cl,E.cl);gl.uniform3fv(V.su,SUN);gl.uniform3fv(V.sl,hi&&E.sh?E.suc:[0,0,0]);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(skb);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
  gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.DST_COLOR,gl.ZERO);PR=PB;gl.useProgram(PB.p);gl.uniformMatrix4fv(PB.u.VP,false,vp);const bk=E.n===1?.6:hi&&E.sh?.45:1;for(const[p,a,b,w,l,k]of blobs){model(a.map(v=>v*w),UP,b.map(v=>v*l),[p[0],p[1]+.045,p[2]]);gl.uniform1f(PB.u.k,k*bk);draw(M.blob)}
  gl.blendFunc(gl.ONE,gl.ONE);use(P1);const bf_=f.map(v=>-v);for(const g of glows){const d=sub(g[0],eye),l=Math.hypot(...d);if(l>700||!seen(g[0],2))continue;model(r,u,bf_,g[0],g[1]*(1+l*.006));draw(M.glow,1,0,[g[2][0],g[2][1],g[2][2],1]);
    if(wet===2&&g[3]!==undefined){gl.disable(gl.DEPTH_TEST);const y=2*g[3]-g[0][1];model(r.map(v=>v*.55),UP.map(v=>v*2.6),bf_,[g[0][0],y,g[0][2]],g[1]);draw(M.glow,1,0,[g[2][0]*.3,g[2][1]*.3,g[2][2]*.3,1]);gl.enable(gl.DEPTH_TEST)}}gl.depthMask(true);
  if(wet>1){gl.useProgram(P3.p);const V=P3.u,T=performance.now()/1000,v=G?G.v:0;gl.uniformMatrix4fv(V.VP,false,vp);const sp=wet===2?14:2.2,md=(a,b)=>((a%b)+b)%b;gl.uniform3f(V.mv,md(-eye[0]+(wet===3?Math.sin(T)*.8:0),30),md(-eye[1]-T*sp,18),md(-eye[2],30));gl.uniform2f(V.z,f[0]*v,f[2]*v);gl.uniform1f(V.sn,wet===3?1:0);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform4f(V.c,.82,.88,.95,wet===3?.85:.3);gl.bindVertexArray(pvb);gl.drawArrays(wet===3?gl.POINTS:gl.LINES,0,NP*2)}
  gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)}
/* Stadtstücke nach und nach bauen, höchstens ein paar Millisekunden je Bild */
let pend=null;
function flushTo(ch,leaf){if(!nv)return;const m=mesh();m.leaf=leaf;ch.m.push(m)}
function begin(i){const p=P(clamp(i*50+25,0,W.N),CX,0),ch={a:i,m:[],o:p,c:[p[0],p[1]+5,p[2]],ok:false};chunks.set(i,ch);const[J,J2]=jobs(i);pend={ch,J,J2,k:0,l:night()?W.lpos.filter(l=>Math.hypot(l[0]-p[0],l[2]-p[2])<150):null}}
function work(ms){const t0=performance.now();while(pend){const q=pend;[ox,oy,oz]=q.ch.o;AOB=null;AX=null;const leaf=q.k>=q.J.length;OUT=()=>{flushTo(q.ch,leaf)};LAMPS=q.l;(leaf?q.J2[q.k-q.J.length]:q.J[q.k])?.();q.k++;if(q.k===q.J.length)flushTo(q.ch,false);if(q.k>=q.J.length+q.J2.length){flushTo(q.ch,q.J2.length>0);q.ch.ok=true;pend=null}LAMPS=OUT=AOB=null;if(performance.now()-t0>ms)break}}
/* Welche Stücke der Stadt gebraucht werden (L, nächste zuerst) und welche noch bleiben dürfen */
function need(s){const L=[],e=s+W.sight[clamp((s+40)|0,0,W.N)]+60,b=W.base;if(!b){const a=Math.floor((s-170)/50),z=Math.floor(e/50),n=Math.ceil(W.N/50);for(let i=Math.max(0,a);i<=z&&i<n;i++)L.push(i);return[L,k=>k>=a-1&&k<=z+4]}
  const n=Math.ceil(b.N/50),lo=s<W.J+200?Math.floor(b.ls/50):n,hi=Math.min(n-1,Math.floor(W.m(s-170)/50)),z=Math.max(0,Math.floor(W.m(s<W.J?Math.max(e,W.ls+190):e)/50));for(let i=lo;i<n;i++)L.push(i);for(let i=hi;i>=z;i--)if(i<lo)L.push(i);return[L,k=>k>=lo||k<=hi+1&&k>=z-4]}
function stream(s,all){const[L,keep]=need(s);inBase(()=>stream1(L,keep,all))}
function stream1(L,keep,all){
  for(const[k,m]of chunks)if(!keep(k)){if(pend&&pend.ch===m){pend=null;nv=0}for(const g of m.m)free(g);chunks.delete(k)}
  if(pend)work(all?1e9:4.5);for(const i of L)if(!chunks.has(i)){if(pend)return;begin(i);work(all?1e9:3);if(!all)return}}
function load(){const B=W.base||W,id=LINIE.id+(opt.ri?'r':'')+(opt.gr===2?'+':'');if(tex&&B.wet===wet&&tex.li===id)return;for(const m of chunks.values())for(const g of m.m)free(g);chunks.clear();pend=null;nv=0;B.wet=wet;if(!tex||tex.li!==id)textures();tex.li=id;models();if(SH)SH.key='x'}
