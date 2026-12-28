'use strict';
/* ───────── Spielstand und Gelände ─────────
   H: Höhen je Feldecke (Spielstand), HS: geglättet und feiner aufgelöst, HF: HS plus Felsrelief und Bauplätze.
   HF ist genau das, was man sieht: hAt() liest es, die Grafik zeichnet es. */
let G=null,H,tree,surf,occ,ptile,rt={l:{},p:{},b:{}},guests=[],acc=0,speed=1,playing=false,news=[],haz=[];
let SUB=2,MF=1,HS,HF,HD;
let staticDirty=true,terrDirty=true,fieldDirty=true,miniDirty=true,treeDirty=true;
const idx=(x,y)=>y*(N+1)+x,ti=(x,y)=>y*N+x,inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N,cell=(x,y)=>ti(clamp(x|0,0,N-1),clamp(y|0,0,N-1));

function newGame(k,sb,gen){const M=k===10?zufall(gen.s,gen.n):mapOf(k);N=M.N;const e0=E(),h=new Float32Array((N+1)**2),r=M.lr||5;
  const lakes=[M.lake,M.lake2].filter(Boolean).map((l,i)=>({x:l[0],y:l[1],r:i?r*.8:r}));
  const coast=x=>N*.8+(noise(x/22,3,M.s+50)-.5)*26+(noise(x/7,5,M.s+51)-.5)*6+Math.max(0,x-N*.62)*1.1; // Meer im Vordergrund links
  for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){let v=0;const wx=x+(noise(x/16,y/16,M.s+20)-.5)*14,wy=y+(noise(x/16,y/16,M.s+21)-.5)*14;for(const[px,py,H0,R0,pw]of M.p){const d=Math.hypot(wx-px,wy-py);v=Math.max(v,H0*Math.max(0,1-d/R0)**pw)}
    const rg=(k,q)=>1-Math.abs(noise(x/k,y/k,M.s+q)*2-1),a=rg(24,3),b=rg(12,4),c=rg(6,5);v+=M.rug*((a-.55)+(b-.5)*.55*a+(c-.5)*.24)*clamp(v/22,.08,1)+(noise(x/8,y/8,M.s)-.4)*3+2;h[idx(x,y)]=Math.max(0,v)}
  if(M.ero)erode(h,M);
  for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){const i=idx(x,y);let v=h[i];
    if(M.sea){const d=coast(x)-y;v=d<0?.2:Math.min(v,.4+d*1.5+(d>4?(d-4)*1.2:0))}
    const e=Math.hypot(x-e0,y-e0),t=clamp((e-8)/14,0,1);v=lerp(2,v,t*t*(3-2*t));
    lakes.forEach(l=>{const q=clamp((Math.hypot(x-l.x,(y-l.y)*1.1)-l.r)/11,0,1);v=lerp(M.lz||2,v,q*q*(3-2*q))});h[i]=Math.max(0,v)}
  const I=Array.from(h);relax(I,M.mx);for(let i=0;i<I.length;i++)I[i]=Math.round(I[i]*100)/100;
  const T=new Array(N*N).fill(0),U=new Array(N*N).fill(0);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const z=I[idx(x,y)],e=Math.hypot(x-e0,y-e0);
    if(lakes.some(l=>Math.hypot(x+.5-l.x,(y+.5-l.y)*1.1)<l.r-.6)||M.sea&&e>9&&y+.5>coast(x+.5)+.3){U[ti(x,y)]=4;continue}
    const f=noise(x/6,y/6,M.s+7)*.75+hash(x,y,M.s)*.35-(z>M.tl?(z-M.tl)*.05:0)+(M.wald||0);if(e>9&&f>.58&&slope(I,x,y)<3.2)T[ti(x,y)]=1+(hash(x,y,5)*8|0);
    if(x>=e0-4&&x<=e0+7&&y>=e0-4&&y<=e0+4)U[ti(x,y)]=5}
  G={v:1,n:N,mx:M.mx,map:k,h:I,tree:T,surf:U,lifts:[],pistes:[],bld:[],money:M.m,loan:Math.round(M.m/2e4)*1e4,day:1,min:480,price:28,rating:400,wx:'sun',goal:0,hist:[],today:{},nid:1,rep:55,total:0,ng:0,guestsDay:0,lw:1};
  if(gen)G.gen=gen;if(M.sea)G.sea=1;
  if(sb)Object.assign(G,{sb:true,money:1e9,loan:0,crowd:1});
  addB('kasse',e0,e0,0);addB('park',e0+4.5,e0-2,0);addB('park',e0+4.5,e0+1,0);load(G)}
/* Wassertropfen graben Täler und Grate */
function erode(h,M){const W=N+1,k=1/36,r=rng(M.s+9),n=N*N*.9*M.ero|0;for(let i=0;i<h.length;i++)h[i]*=k;
  for(let d=0;d<n;d++){let x=r()*(N-1),y=r()*(N-1),dx=0,dy=0,v=1,w=1,s=0;
    for(let t=0;t<34;t++){const i=x|0,j=y|0,u=x-i,q=y-j,o=j*W+i,a=h[o],b=h[o+1],c=h[o+W],e=h[o+W+1],gx=(b-a)*(1-q)+(e-c)*q,gy=(c-a)*(1-u)+(e-b)*u,z=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+e*u*q;
      dx=dx*.08-gx*.92;dy=dy*.08-gy*.92;const l=Math.hypot(dx,dy);if(l<1e-6)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<0||y<0||x>=N-1||y>=N-1)break;
      const i2=x|0,j2=y|0,u2=x-i2,q2=y-j2,o2=j2*W+i2,z2=h[o2]*(1-u2)*(1-q2)+h[o2+1]*u2*(1-q2)+h[o2+W]*(1-u2)*q2+h[o2+W+1]*u2*q2,dz=z2-z,cap=Math.max(-dz*v*w*3.2,.004);
      if(s>cap||dz>0){const p=dz>0?Math.min(dz,s):(s-cap)*.3;s-=p;h[o]+=p*(1-u)*(1-q);h[o+1]+=p*u*(1-q);h[o+W]+=p*(1-u)*q;h[o+W+1]+=p*u*q}
      else{const p=Math.min((cap-s)*.28,-dz);s+=p;for(let b=-1;b<=2;b++)for(let a=-1;a<=2;a++){const X=i+a,Y=j+b;if(X<0||Y<0||X>N||Y>N)continue;const g=Math.max(0,1.7-Math.hypot(X-i-u,Y-j-q));h[Y*W+X]-=p*g*.13}}
      v=Math.sqrt(Math.max(.01,v*v-dz*3));w*=.985}}
  for(let i=0;i<h.length;i++)h[i]=Math.max(0,h[i]/k)}
function slope(h,x,y){const a=[h[idx(x,y)],h[idx(x+1,y)],h[idx(x+1,y+1)],h[idx(x,y+1)]];return Math.max(...a)-Math.min(...a)}
function relax(I,m=2){let ch=true,n=0;while(ch&&n++<400){ch=false;for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){const i=idx(x,y);if(x<N&&I[i]>I[i+1]+m+1e-4){I[i]=I[i+1]+m;ch=true}if(y<N&&I[i]>I[i+N+1]+m+1e-4){I[i]=I[i+N+1]+m;ch=true}if(x<N&&I[i+1]>I[i]+m+1e-4){I[i+1]=I[i]+m;ch=true}if(y<N&&I[i+N+1]>I[i]+m+1e-4){I[i+N+1]=I[i]+m;ch=true}}
  for(let i=I.length-1;i>=0;i--){const a=i%(N+1)<N?I[i+1]:1e9,b=i+N+1<I.length?I[i+N+1]:1e9,c=Math.min(a,b)+m;if(I[i]>c+1e-4){I[i]=c;ch=true}}}}

/* Feines Höhennetz */
function smoothH(){SUB=N<=130?3:2;MF=N*SUB+1;HS=new Float32Array(MF*MF);HD=new Float32Array(MF*MF);const M=N+1,W=[],t=new Float32Array(MF*M);
  for(let k=0;k<SUB;k++){const f=k/SUB,a=f*f,b=a*f;W.push([(-f+2*a-b)/2,(2-5*a+3*b)/2,(f+4*a-3*b)/2,(b-a)/2])}
  const c=v=>v<0?0:v>N?N:v;
  for(let y=0;y<M;y++)for(let i=0;i<MF;i++){const x=i/SUB|0,w=W[i%SUB],o=y*M;t[y*MF+i]=w[0]*H[o+c(x-1)]+w[1]*H[o+x]+w[2]*H[o+c(x+1)]+w[3]*H[o+c(x+2)]}
  for(let j=0;j<MF;j++){const y=j/SUB|0,w=W[j%SUB],a=c(y-1)*MF,b=y*MF,d=c(y+1)*MF,e=c(y+2)*MF;for(let i=0;i<MF;i++)HS[j*MF+i]=w[0]*t[a+i]+w[1]*t[b+i]+w[2]*t[d+i]+w[3]*t[e+i]}
  // Relief: Schneewehen im Flachen, Felsrippen im Steilen
  for(let j=0;j<MF;j++)for(let i=0;i<MF;i++){const o=j*MF+i,x=i/SUB,y=j/SUB,gx=(HS[j*MF+Math.min(MF-1,i+1)]-HS[j*MF+Math.max(0,i-1)])*SUB/2,gy=(HS[Math.min(MF-1,j+1)*MF+i]-HS[Math.max(0,j-1)*MF+i])*SUB/2,g=Math.hypot(gx,gy),s=smooth(1.35,2.5,g);
    HD[o]=(noise(x*.7,y*.7,41)-.5)*.5+(noise(x*1.9,y*1.9,42)-.5)*.16+(s>0?s*((1-Math.abs(noise(x*.9,y*.9,43)*2-1)-.5)*2.6+(noise(x*2.3,y*2.3,44)-.5)*1.3):0)}}
/* Relief dort ausblenden, wo Pisten, Häuser, Seen und der Ortsplatz liegen; Bauplätze einebnen */
function finish(){HF=new Float32Array(MF*MF);const F=N*FR;
  for(let j=0;j<MF;j++)for(let i=0;i<MF;i++){const o=j*MF+i,x=i/SUB,y=j/SUB,c=cell(x-.01,y-.01),s=surf[c],e=field[(Math.min(F-1,y*FR|0)*F+Math.min(F-1,x*FR|0))*4];
    HF[o]=HS[o]+(s?0:HD[o]*(1-smooth(60,128,e)))}
  const pad=(cx,cy,a,hw,hd,z,R=.9)=>{const ca=Math.cos(a),sa=Math.sin(a),r=Math.hypot(hw,hd)+R;for(let j=Math.max(0,Math.floor((cy-r)*SUB));j<=Math.min(MF-1,(cy+r)*SUB);j++)for(let i=Math.max(0,Math.floor((cx-r)*SUB));i<=Math.min(MF-1,(cx+r)*SUB);i++){const x=i/SUB-cx,y=j/SUB-cy,u=Math.abs(x*ca+y*sa)-hw,v=Math.abs(-x*sa+y*ca)-hd,d=Math.hypot(Math.max(u,0),Math.max(v,0)),k=1-smooth(.1,R,d);if(k>0){const o=j*MF+i;HF[o]=lerp(HF[o],z,k)}}};
  for(const b of G.bld)if(!BT[b.t].deco||b.t==='aus'){const o=rt.b[b.id];pad(o.cx,o.cy,b.a,BT[b.t].w/2,BT[b.t].d/2,o.z,BT[b.t].w>2?1.5:1.1)}
  for(const l of G.lifts){const R=rt.l[l.id];pad(R.ax,R.ay,R.ang,1.1,.6,R.za);pad(R.bx,R.by,R.ang,1.1,.6,R.zb);if(R.mid)pad(R.mid.x,R.mid.y,R.ang,1.1,.6,R.mid.z)}}
const tri=(A,x,y)=>{x=clamp(x,0,N-.001)*SUB;y=clamp(y,0,N-.001)*SUB;const i=x|0,j=y|0,f=x-i,g=y-j,o=j*MF+i,a=A[o],b=A[o+1],c=A[o+MF+1],d=A[o+MF];return f>g?a+(b-a)*f+(c-b)*g:a+(d-a)*g+(c-d)*f};
const hAt=(x,y)=>tri(HF,x,y),hS=(x,y)=>tri(HS,x,y);

/* ───────── Gebäude, frei gedreht ───────── */
const addB=(t,cx,cy,a)=>{const b={id:G.nid++,t,cx,cy,a,price:BT[t].price||0,cust:0,inc:0};G.bld.push(b);return b};
const rect=b=>({x:b.cx,y:b.cy,a:b.a,w:BT[b.t].w/2,d:BT[b.t].d/2});
function clash(p,q){const ax=[[Math.cos(p.a),Math.sin(p.a)],[-Math.sin(p.a),Math.cos(p.a)],[Math.cos(q.a),Math.sin(q.a)],[-Math.sin(q.a),Math.cos(q.a)]],e=(r,u)=>r.w*Math.abs(u[0]*Math.cos(r.a)+u[1]*Math.sin(r.a))+r.d*Math.abs(-u[0]*Math.sin(r.a)+u[1]*Math.cos(r.a));
  return ax.every(u=>Math.abs((p.x-q.x)*u[0]+(p.y-q.y)*u[1])<e(p,u)+e(q,u)-.04)}
function cells(r,pad=0){const s=new Set([cell(r.x,r.y)]),R=Math.hypot(r.w,r.d)+pad,c=Math.cos(r.a),k=Math.sin(r.a);for(let y=Math.floor(r.y-R);y<=r.y+R;y++)for(let x=Math.floor(r.x-R);x<=r.x+R;x++)if(inb(x,y)){const u=x+.5-r.x,v=y+.5-r.y;if(Math.abs(u*c+v*k)<=r.w+pad+.05&&Math.abs(-u*k+v*c)<=r.d+pad+.05)s.add(ti(x,y))}return s}
const local=(b,u,v)=>{const c=Math.cos(b.a),s=Math.sin(b.a);return[b.cx+u*c-v*s,b.cy+u*s+v*c]};
const corners=r=>[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].map(([i,j])=>[r.x+i*r.w*Math.cos(r.a)-j*r.d*Math.sin(r.a),r.y+i*r.w*Math.sin(r.a)+j*r.d*Math.cos(r.a)]);
const baseZ=b=>{const z=corners(rect(b)).map(c=>hS(...c));return BT[b.t].deco&&b.t!=='aus'?z[4]:z.reduce((a,v)=>a+v,0)/5};
const stats=R=>[{x:R.ax,y:R.ay},{x:R.bx,y:R.by},...(R.mid?[R.mid]:[])].map(q=>({x:q.x,y:q.y,a:R.ang,w:1.1,d:.65}));
const bcap=b=>Math.round(BT[b.t].cap*(b.terr?1.5:1));
const brun=b=>(BT[b.t].run||0)*(isFood(BT[b.t])?[.75,1,1.5][b.ql??1]:1)*(b.terr?1.15:1);

function load(g){G=g;N=g.n||64;H=G.h;tree=G.tree;surf=G.surf;guests=[];haz=[];G.today=G.today||{};G.lw=G.lw||1;
  for(const b of G.bld)if(b.cx===undefined){const w=BT[b.t].w,d=BT[b.t].d,r=b.r|0;b.cx=b.x+(r&1?d:w)/2;b.cy=b.y+(r&1?w:d)/2;b.a=-r*Math.PI/2;delete b.x;delete b.y;delete b.r}
  smoothH();rt={l:{},p:{},b:{}};G.lifts.forEach(deriveL);G.pistes.forEach(deriveP);
  if(!G.v2){G.v2=1;for(const p of G.pistes)if(p.net===undefined&&!p.kind&&rt.p[p.id].mx>24)p.net=1} // ältere Spielstände hatten Fangzäune an Kurven gratis
  G.bld.forEach(deriveB);treeDirty=true;derive();burst=Math.min(G.ng||0,400);follow=null}
let burst=0,follow=null;
function deriveB(b){const o=rt.b[b.id]||{in:0};Object.assign(o,{b,T:BT[b.t],cx:b.cx,cy:b.cy,z:baseZ(b)});if(BT[b.t].veh&&!o.veh)o.veh={k:BT[b.t].veh,x:o.cx,y:o.cy,st:'idle',a:b.a,h:0};rt.b[b.id]=o}

/* ───────── Lifte ───────── */
function deriveL(l){const T=LT[l.t],ax=l.a[0]+.5,ay=l.a[1]+.5,bx=l.b[0]+.5,by=l.b[1]+.5,L=Math.hypot(bx-ax,by-ay),dx=(bx-ax)/L,dy=(by-ay)/L;
  const sp=l.sp??1,tk=l.tk??1,n=l.t==='pend'?2:Math.max(4,Math.round(2*L/(T.gap*[1.45,1,.75][tk])));
  const zs=(x,y)=>(hS(x,y)*2+hS(x+dx,y+dy)+hS(x-dx,y-dy))/4,za=zs(ax,ay),zb=zs(bx,by),st=l.t==='carpet'?.1:l.t==='drag'?2.4:2.7*(T.tall||1),sup=[{s:0,z:za+st}];
  const mid=l.mid?{s:L*l.mid,x:ax+dx*L*l.mid,y:ay+dy*L*l.mid}:null;if(mid){mid.z=zs(mid.x,mid.y);mid.on=1}
  const np=l.t==='carpet'?0:Math.max(1,Math.round(L/(T.span||6))-1);
  for(let i=1;i<=np;i++){const s=L*i/(np+1);if(mid&&Math.abs(s-mid.s)<2.6)continue;const x=ax+dx*s,y=ay+dy*s;sup.push({s,x,y,g:hS(x,y),z:hS(x,y)+T.hp})}if(mid)sup.push({s:mid.s,z:mid.z+st});sup.push({s:L,z:zb+st});sup.sort((a,b)=>a.s-b.s);
  const frei=T.cab?3.4:2.5;
  for(let k=0;k<14;k++)for(let i=1;i<sup.length;i++){const A=sup[i-1],B=sup[i];if(!T.surf)for(let s=A.s+.7;s<B.s-.6;s+=.7){const t=(s-A.s)/(B.s-A.s),need=hS(ax+dx*s,ay+dy*s)+frei-(lerp(A.z,B.z,t)-t*(1-t)*sag(A,B));if(need>0){if(A.g!==undefined)A.z+=need*.7;if(B.g!==undefined)B.z+=need*.7}}
    if(B.g!==undefined&&!T.surf&&!T.span)B.z=Math.max(B.z,(A.z+sup[i+1].z)/2-2.2)}
  for(const p of sup)if(p.g!==undefined)p.h=p.z-p.g;
  const o=rt.l[l.id]||{q:[],off:0,load:[]};
  if(o.load.length!==n){for(const g of o.load.flat()){g.st='idle';g.t=.2}o.load=Array.from({length:n},()=>[])}
  Object.assign(o,{l,T,ax,ay,bx,by,L,dx,dy,n,gap:2*L/n,v:T.v*[.8,1,1.25][sp],sup,za,zb,mid,ang:Math.atan2(dy,dx),hood:T.hood||l.hood,heat:T.heat||l.heat});
  o.run=T.run*[.85,1,1.25][sp]*[.85,1,1.2][tk]+(l.hood?60:0)+(l.heat?90:0)+(mid?T.run*.25:0);rt.l[l.id]=o}
const sag=(A,B)=>.9+Math.max(0,B.s-A.s-8)*.09;
const cableZ=(R,s)=>{for(let i=1;i<R.sup.length;i++){const a=R.sup[i-1],b=R.sup[i];if(s<=b.s+1e-6){const t=(s-a.s)/(b.s-a.s);return lerp(a.z,b.z,t)-t*(1-t)*(R.T.surf?.3:sag(a,b))}}return R.sup.at(-1).z};
const kapaz=R=>R.T.seat*R.v/R.gap*1800;
const LOPT={hood:R=>R.T.base*.18+R.L*70,heat:R=>R.T.base*.14+R.L*60,mid:R=>R.T.base*.45,tk:R=>R.T.base*.12+R.L*R.T.per*.12,rev:R=>R.T.base*.07+R.L*18,col:()=>400};

/* ───────── Pisten ───────── */
function track(ways){const P=ways,X=[],Y=[];if(P.length<2)return null;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*4));
    for(let k=i?1:0;k<=n;k++){const t=k/n,f=j=>clamp(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t),.5,N-.5);X.push(f(0));Y.push(f(1))}}
  const n=X.length,Sx=[0],R=X.map((x,i)=>hS(x,Y[i])),Z=R.map((_,i)=>{let s=0,k=0;for(let j=Math.max(0,i-5);j<=Math.min(n-1,i+5);j++){s+=R[j];k++}return s/k});
  for(let i=1;i<n;i++)Sx.push(Sx[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]));
  const g=X.map((_,i)=>{const a=Math.max(0,i-9),b=Math.min(n-1,i+9);return(Z[a]-Z[b])/Math.max(.5,Sx[b]-Sx[a])*25}),mx=Math.max(...g),up=Math.min(...g),len=Sx[n-1];
  return{X,Y,Z,S:Sx,g,n,len,mx,up,drop:R[0]-R[n-1],...grade(g,mx)}}
/* Empfehlung nach Anteil: ein kurzes steileres Stück macht die Piste noch nicht schwerer */
function grade(g,mx){const n=g.length,b=g.filter(v=>v>=BLK).length/n,r=g.filter(v=>v>=RED&&v<BLK).length/n;return{sh:[1-r-b,r,b],rec:b>.25||mx>46?2:b+r>.3||b>.1?1:0}}
const RED=20,BLK=28;
const at=(T,s)=>{let a=0,b=T.n-1;while(b-a>1){const m=a+b>>1;T.S[m]<=s?a=m:b=m}const t=clamp((s-T.S[a])/(T.S[b]-T.S[a]||1),0,1);return{x:lerp(T.X[a],T.X[b],t),y:lerp(T.Y[a],T.Y[b],t),g:T.g[a],dx:T.X[b]-T.X[a],dy:T.Y[b]-T.Y[a]}};
const near=(T,x,y)=>{let d=1e9,k=0;for(let i=0;i<T.n;i++){const e=(T.X[i]-x)**2+(T.Y[i]-y)**2;if(e<d){d=e;k=i}}return{d:Math.sqrt(d),s:T.S[k]}};
const side=(T,s,o)=>{const q=at(T,s),l=Math.hypot(q.dx,q.dy)||1;return[q.x-q.dy/l*o,q.y+q.dx/l*o]};
function tilesOf(T,w){const s=new Set();for(let i=0;i<T.n;i+=2){const r=w/2+.25;for(let y=Math.floor(T.Y[i]-r);y<=T.Y[i]+r;y++)for(let x=Math.floor(T.X[i]-r);x<=T.X[i]+r;x++)if(inb(x,y)&&Math.hypot(x+.5-T.X[i],y+.5-T.Y[i])<=r)s.add(ti(x,y))}return s}
/* Gefahr von oben: steile, unbewaldete Hänge über der Piste. Punkte mit Richtung zum Anriss */
function hazard(T,b){const av=[],rk=[];for(let s=1;s<T.len-.5;s+=1){const q=at(T,s),z=hS(q.x,q.y);let ba=0,A=null,br=0,B=null;
    for(let k=0;k<12;k++){const a=k*Math.PI/6,c=Math.cos(a),d=Math.sin(a);let wald=0,st=0,pz=z;
      for(let r=b/2+1;r<b/2+10;r++){const x=q.x+c*r,y=q.y+d*r;if(!inb(x|0,y|0))break;const h=hS(x,y),g=h-pz;pz=h;if(tree[cell(x,y)])wald++;if(ptile&&ptile[cell(x,y)])break;if(g>1.4)st++;
        const m=(h-z)/(r-b/2);if(r>b/2+3&&st>=3&&wald<2&&m>1.15&&m>ba){ba=m;A=[q.x+c*r,q.y+d*r]}if(r<b/2+7&&g>1.95&&wald<3&&m>1&&g>br){br=g;B=[q.x+c*r,q.y+d*r]}}}
    if(A)av.push({s,x:q.x,y:q.y,ox:A[0],oy:A[1]});if(B)rk.push({s,x:q.x,y:q.y,ox:B[0],oy:B[1]})}
  const kl=(l,m)=>l.length<m?[]:l;return{av:kl(av,3),rk:kl(rk,2),ra:av.length<3?0:av.length/T.len,rr:rk.length<2?0:rk.length/T.len}}
const GEF=r=>r<=0?'keine':r<.15?'gering':r<.4?'mittel':'hoch';
function deriveP(p){const o=track(p.w);o.p=p;o.dif=p.kind==='fun'?p.dif??1:p.dif??o.rec;o.tiles=tilesOf(o,p.b);o.on=rt.p[p.id]?.on||0;o.cat=rt.p[p.id]?.cat;
  if(p.kind==='race'){o.gate=[];const f=1.05;for(let s=(Math.PI/2)/f,k=0;s<o.len-2.2;s+=Math.PI/f,k++)if(s>1.2)o.gate.push({s,o:k&1?-1:1})}
  if(p.kind==='fun'){o.feat=[];let k=0;for(let s=3;s<o.len-2.6;s+=3.3,k++)for(const q of[-1,1])o.feat.push({s:s+(q>0?.9:0),o:q,k:['kick','rail','box','kick','tisch','rail'][(k*2+(q>0?1:0))%6]})}
  o.hz=hazard(o,p.b);rt.p[p.id]=o}
const pcol=p=>KIND[p.kind]||DIF[rt.p[p.id].dif];
const pById=id=>{for(const p of G.pistes)if(p.id===id)return p},lById=id=>G.lifts.find(l=>l.id===id),bById=id=>G.bld.find(b=>b.id===id);

function derive(){occ=new Int32Array(N*N);ptile=new Int32Array(N*N);
  for(const p of G.pistes)for(const t of rt.p[p.id].tiles)ptile[t]=p.id;
  for(const b of G.bld)for(const c of cells(rect(b)))occ[c]=b.id;
  for(const l of G.lifts)for(const q of stats(rt.l[l.id]))occ[cell(q.x,q.y)]=l.id;
  for(const l of G.lifts){const R=rt.l[l.id],top=(x,y)=>G.pistes.filter(p=>{const n=near(rt.p[p.id],x,y);return n.d<5&&n.s<rt.p[p.id].len*.8});R.topT=top(R.bx,R.by);R.topM=R.mid?top(R.mid.x,R.mid.y):[];R.top=[...new Set([...R.topT,...R.topM])]}
  for(const p of G.pistes){const T=rt.p[p.id],e=at(T,T.len);T.br=[];
    T.from=G.lifts.some(l=>rt.l[l.id].top.includes(p))||G.pistes.some(q=>q!==p&&near(rt.p[q.id],T.X[0],T.Y[0]).d<4);
    T.to=G.lifts.some(l=>Math.hypot(rt.l[l.id].ax-e.x,rt.l[l.id].ay-e.y)<7)||G.pistes.some(q=>{const n=near(rt.p[q.id],e.x,e.y);return q!==p&&n.d<4&&n.s<rt.p[q.id].len*.85})||Math.hypot(e.x-E(),e.y-E())<10;T.ok=T.from&&T.to;
    T.hz=hazard(T,p.b);T.mast=G.bld.some(b=>b.t==='mast'&&near(T,b.cx,b.cy).d<14);
    for(const q of G.pistes)if(q!==p){const Q=rt.p[q.id],n=near(T,Q.X[0],Q.Y[0]);if(n.d<3&&n.s>2&&n.s<T.len*.9)T.br.push({s:n.s,q})}
    for(const l of G.lifts){const R=rt.l[l.id],n=near(T,R.ax,R.ay);if(n.d<3&&n.s>3&&n.s<T.len*.85)T.br.push({s:n.s,l})}}
  cover();finish();lateCheck();staticDirty=terrDirty=miniDirty=true}
function lateCheck(){rt.late=false;for(const l of G.lifts){const R=rt.l[l.id];R.late=l.open&&R.top.some(p=>p.lit&&p.open);if(R.late)rt.late=true}}
const closeT=R=>R.late?1290:1020;
/* Feines Pistenfeld, 4 Punkte je Feld: Randabstand, Zustand, Abstand zur Mitte, Rodelbahn */
const FR=4;let field=null,owner=null,condSig='';
const cond=p=>p.snow<15?8:p.care===2?70:70+Math.round(p.q/10)*18;
function cover(){const M=N*FR;field=new Uint8Array(M*M*4);owner=new Int32Array(M*M);const best=new Float32Array(M*M).fill(-9);
  for(const p of G.pistes){const T=rt.p[p.id],hw=p.b/2+.2,r=hw+.9,sl=p.kind==='sled'?255:0,rr=Math.ceil(r*FR);for(let i=0;i<T.n;i++){const cx=T.X[i]*FR-.5,cy=T.Y[i]*FR-.5,x0=Math.max(0,Math.ceil(cx-rr)),x1=Math.min(M-1,cx+rr),y0=Math.max(0,Math.ceil(cy-rr)),y1=Math.min(M-1,cy+rr);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.hypot(x-cx,y-cy)/FR,e=hw-d,k=y*M+x;if(e>best[k]&&e>-.9){best[k]=e;owner[k]=p.id;field[k*4]=clamp(128+e*48,0,255);field[k*4+2]=Math.min(255,d*60);field[k*4+3]=sl}}}}
  paintCond()}
function paintCond(){const c=new Map(G.pistes.map(p=>[p.id,cond(p)]));for(let k=0;k<owner.length;k++)if(owner[k])field[k*4+1]=c.get(owner[k])||0;condSig=[...c.values()].join();fieldDirty=true}
/* Glätten: Querhang herausnehmen und das Längsprofil beruhigen. Ändert H rund um die Piste */
function level(p){const T=rt.p[p.id],n=T.n,Z=T.Z.map((_,i)=>{let s=0,k=0;for(let j=Math.max(0,i-16);j<=Math.min(n-1,i+16);j++){const w=17-Math.abs(i-j);s+=T.Z[j]*w;k+=w}return s/k});for(let i=1;i<n;i++)Z[i]=Math.min(Z[i],Z[i-1]);
  const R=p.b/2+2.2,D=new Map();for(let i=0;i<n;i++){const e=smooth(0,2.5,Math.min(T.S[i],T.len-T.S[i]));for(let y=Math.max(0,Math.ceil(T.Y[i]-R));y<=Math.min(N,T.Y[i]+R);y++)for(let x=Math.max(0,Math.ceil(T.X[i]-R));x<=Math.min(N,T.X[i]+R);x++){const d=Math.hypot(x-T.X[i],y-T.Y[i]);if(d>R)continue;const k=idx(x,y),o=D.get(k);if(!o||d<o[0])D.set(k,[d,Z[i],e])}}
  const fest=new Set(),lock=(x,y)=>{for(let j=-1;j<=2;j++)for(let i=-1;i<=2;i++)if((x|0)+i>=0&&(x|0)+i<=N&&(y|0)+j>=0&&(y|0)+j<=N)fest.add(idx((x|0)+i,(y|0)+j))};
  for(const b of G.bld)for(const c of corners(rect(b)))lock(...c);for(let i=0;i<surf.length;i++)if(surf[i]===4)lock(i%N,i/N|0);for(const l of G.lifts)for(const q of stats(rt.l[l.id]))fest.add(idx(Math.round(q.x),Math.round(q.y)));
  for(const[k,[d,z,e]]of D)if(!fest.has(k))H[k]=Math.round(lerp(H[k],z,e*(1-smooth(p.b/2+.3,R,d)))*100)/100;
  smoothH();G.lifts.forEach(deriveL);G.pistes.forEach(deriveP);G.bld.forEach(deriveB)}

const has=u=>G.bld.some(b=>BT[b.t].use===u),bCap=()=>G.bld.reduce((s,b)=>s+(BT[b.t].cars||0)+(BT[b.t].beds||0),0),unlocked=t=>G.sb||G.goal>=LT[t].need;
function pay(cat,a){if(!G.sb)G.money+=a;G.today[cat]=(G.today[cat]||0)+a}
let newsT=0;
function say(t,x,y){news.unshift({t,x,y,d:G.day});news.length=Math.min(news.length,30);$('#news').textContent=t;newsT=9}

/* ───────── Gäste ───────── */
const GMAX=1400;
const VN='Anna Ben Clara David Emma Finn Greta Hannes Ida Jonas Klara Leo Mia Noah Paula Ralf Sofia Tim Ute Vera Willi Xaver Yara Zoe Max Lena Paul Marie Jan Lisa Otto Frieda Sepp Resi Karl Heidi'.split(' '),NN='Huber Maier Schmidt Gruber Bauer Koch Wolf Berger Hofer Moser Lang Fuchs Winkler Steiner Vogel Kraus Brandt Egger Pichler Weiß Krüger Roth'.split(' ');
const attr=()=>{let a=0;const s=new Set();for(const p of G.pistes){const T=rt.p[p.id];if(p.open&&T.from){a+=Math.min(T.len,60)*.85;s.add(p.kind||T.dif)}}const k=new Set(G.bld.filter(b=>isFood(BT[b.t])).map(b=>b.t)).size;return a?a*(1+.15*(s.size-1)+Math.min(.18,k*.03))+G.lifts.length*6:0};
const fair=()=>18+Math.min(60,attr()*.13)*(.6+G.rating/1200);
const demand=()=>(G.crowd||1)*attr()*1.5*(.35+G.rating/900)*WX[G.wx].f*clamp(1.75-G.price/fair()*.8,.04,1.25)*(has('rent')?1.15:.85)*(G.race===G.day?1.7:1);
let spawnAcc=0,gid=1;
function spawn(free){const ks=G.bld.filter(b=>BT[b.t].cars||BT[b.t].beds);let w=rnd(ks.reduce((s,b)=>s+(BT[b.t].cars||BT[b.t].beds),0)),bb=ks[0];for(const b of ks){w-=BT[b.t].cars||BT[b.t].beds;if(w<=0){bb=b;break}}const b=rt.b[bb.id],sk=Math.random();
  const g={id:gid++,n:pick(VN)+' '+pick(NN),c:rnd(1e4)|0,x:b.cx+rnd(-1,1),y:b.cy+rnd(-.6,.6),st:'walk',sk:sk<.36?0:sk<.76?1:2,cash:rnd(50,190),hap:rnd(58,78),hun:rnd(10,45),bla:rnd(5,40),ene:rnd(75,100),until:rnd(840,1015),th:[],runs:0,ph:rnd(6),t:0,rent:Math.random()<.42,les:false,wait:0,d:0,far:1,seen:{},sl:false,form:rnd(4)};
  {const sl=G.pistes.filter(p=>p.kind==='sled'&&p.open&&rt.p[p.id].from).length;g.sl=sl>0&&(sl===G.pistes.length||Math.random()<.2);if(g.sl)g.rent=Math.random()<.6}
  g.fs=!g.sl&&g.sk>0&&Math.random()<.3;if(Math.random()<.12)g.cash+=rnd(80,260);
  const eve=G.min>950;if(eve){g.until=rnd(1170,1285);g.hun=rnd(5,30)}else if(rt.late&&Math.random()<.3)g.until=rnd(1080,1270);
  if(!free){pay(eve?'Nachtskipässe':'Skipässe',eve?Math.round(G.price*.6):G.price);g.hap-=Math.max(0,G.price/fair()-1)*35;if(G.price>fair()*1.15)think(g,'Der Skipass ist ganz schön teuer.')}
  G.total++;G.guestsDay++;guests.push(g);const k=rt.b[G.bld[0].id];walk(g,k.cx+rnd(-1.5,.5),k.cy+1.4,()=>decide(g))}
function think(g,t){if(g.th[0]===t)return;g.th.unshift(t);if(g.th.length>4)g.th.pop()}
function walk(g,x,y,f){g.st='walk';g.tx=x;g.ty=y;g.f=f}
const cost=(g,x,y)=>{const d=hS(x,y)-hS(g.x,g.y);return Math.hypot(x-g.x,y-g.y)+Math.max(0,d)*1.1+Math.max(0,-d)*.2};
const SLS=[1.1,.45,-1.1],SUIT=[[1,-.1,-1.4],[.45,1,.2],[-.1,.7,1.25]],kin=(g,p)=>(p.kind==='sled')===!!g.sl;
/* Wie gut passt eine Piste zum Gast? rec: nach echter Steilheit statt nach Schild */
function suit(g,p,rec){const T=rt.p[p.id];if(!T)return-1;const d=rec?T.rec:T.dif;if(g.sl)return SLS[d];
  if(p.kind==='fun')return g.fs?1.5-Math.abs(T.dif-g.sk)*.55:g.sk?-.5:-1.3;
  let v=SUIT[g.sk][d];if(p.kind==='race')v=g.sk?v*.5+.55:-1.2;if(p.care===2)v+=g.sk===2?.55:g.sk===1?-.25:-1;return v}
const sees=(g,p)=>g.seen[p.id]||0;
function findB(g,use,max){let r=null,m=max;for(const b of G.bld){const o=rt.b[b.id],T=o.T;if(!(use==='rest'?T.rest:T.use===use)||o.in>=bcap(b)||b.price>g.cash)continue;if(T===BT.stube&&g.cash<b.price*1.5)continue;const c=cost(g,o.cx,o.cy)-(T.app||0)-(b.terr&&G.wx==='sun'?1.5:0)+rnd(3);if(c<m){m=c;r=o}}return r}
const KAT={food:'Gastronomie',apres:'Gastronomie',wc:'Toiletten',rent:'Verleih und Kurse',sled:'Verleih und Kurse',school:'Verleih und Kurse',eis:'Eislaufen'};
function visit(g,o){walk(g,o.cx+rnd(-.3,.3),o.cy+rnd(-.3,.3),()=>{if(!rt.b[o.b.id]||o.in>=bcap(o.b))return decide(g);o.in++;g.st='in';g.b=o;g.t=o.T.t*rnd(.7,1.3);
  const b=o.b,p=b.price;g.cash-=p;b.cust++;b.inc+=p;if(p)pay(KAT[o.T.use],p);
  const q=b.ql??1,ok=o.T.price*(isFood(o.T)?[.8,1,1.35][q]:1);if(p>ok*1.35){g.hap-=6;think(g,`${o.T.n}: Das ist mir zu teuer.`)}else g.hap+=(o.T.use==='wc'?2:4)+(o.T.hap||0)+(isFood(o.T)?[-2,0,3][q]:0)})}
function leaveB(g){const o=g.b;o.in--;const T=o.T,u=T.use;if(u==='food'){g.hun=T.sat;g.bla+=18;if(T.rest){g.ene=Math.min(100,g.ene+35);think(g,'Schön warm in der Hütte.')}
    if(o.z>38&&T!==BT.kiosk&&(G.wx==='sun'||G.wx==='cloud')){g.hap+=3;think(g,`${T.n}: Was für eine Aussicht beim Essen!`)}else if(T===BT.stube)think(g,'In der Gourmetstube war es köstlich.');else if(T===BT.schirm)think(g,'An der Schirmbar ist immer etwas los.')}
  if(u==='apres'){g.ap=1;think(g,'Après-Ski! Der perfekte Abschluss.')}if(u==='eis'){g.eis=1;g.ene-=6;think(g,'Eislaufen war mal etwas anderes!')}
  if(u==='wc')g.bla=0;if(u==='rent'||u==='sled')g.rent=false;if(u==='school'){g.les=true;g.hap+=8;if(Math.random()<.6)g.sk=1;think(g,'Der Skikurs hat richtig was gebracht!')}g.b=null;decide(g)}
function board(g,R,wait){if(R.q.length>wait){g.hap-=5;think(g,`Die Schlange am Lift ${R.l.name} ist endlos.`);return linger(g)}g.st='queue';g.l=R;g.wait=0;R.q.push(g)}
function decide(g){
  if(!playing&&g.dead)return;
  if(g.rent&&!g.leave){const o=findB(g,g.sl?'sled':'rent',26);if(o)return visit(g,o);if(g.far){g.rent=false;g.hap-=6;think(g,g.sl?'Hier gibt es keinen Rodelverleih.':'Hier kann man nirgends Ski ausleihen.')}}
  if(!g.leave){
    if(g.bla>62){const o=findB(g,'wc',15);if(o)return visit(g,o);g.hap-=5;think(g,'Ich finde keine Toilette!')}
    if(g.hun>58){const o=findB(g,'food',15);if(o)return visit(g,o);g.hap-=5;think(g,'Ich habe Hunger, aber hier gibt es nichts.')}
    if(g.ene<32){const o=findB(g,'rest',15);if(o)return visit(g,o)}
    if(g.sk===0&&!g.sl&&!g.les&&g.cash>60&&Math.random()<.4){const o=findB(g,'school',14);if(o)return visit(g,o)}
    if(!g.eis&&g.runs>2&&Math.random()<.12){const o=findB(g,'eis',13);if(o)return visit(g,o)}
    const bored=g.runs>=7&&Object.keys(g.seen).length<2;if(bored&&!g.leave)think(g,'Hier gibt es viel zu wenig Abwechslung.');
    if(bored||G.min>g.until||g.hap<16||g.ene<9||G.min>=(rt.late?1285:1015)||g.cash<4&&g.hun>70){g.leave=true;if(g.hap<16)think(g,'Mir reicht es, ich fahre heim.');else if(!bored)think(g,'Zeit für den Heimweg.')}}
  if(g.leave&&!g.ap&&g.hap>40&&G.min>840&&G.min<1300){if(g.lust===undefined)g.lust=Math.random()<.55;if(g.lust){const o=findB(g,'apres',24);if(o)return visit(g,o)}}
  const O=[];
  for(const p of G.pistes)if(p.open&&kin(g,p)&&(G.min<1025||p.lit||g.leave)&&(p.kind!=='race'||g.cash>=(p.fee??5))){const T=rt.p[p.id],n=near(T,g.x,g.y);if(n.d<5&&n.s<T.len*.82&&cost(g,at(T,n.s).x,at(T,n.s).y)<9)O.push({v:(g.leave?2:1.1)+suit(g,p)+rnd(.7)-n.d*.08-(p.care===2?0:(100-p.q)*.004)-(g.lp===p.id?.6:0)-Math.min(3,sees(g,p))*.5+(sees(g,p)?0:.55),p,s:n.s})}
  if(!g.leave)for(const l of G.lifts)if(l.open){const R=rt.l[l.id];if(G.min>closeT(R)-5)continue;const tp=R.top.filter(p=>p.open&&kin(g,p)&&(G.min<1000||p.lit));if(!tp.length)continue;const neu=tp.some(p=>!sees(g,p)),c=cost(g,R.ax,R.ay);
    if(c<(g.far?22:neu?17:9))O.push({v:1+rnd(.7)+Math.max(...tp.map(p=>suit(g,p)*.8-Math.min(3,sees(g,p))*.45+(sees(g,p)?0:.6)))-c*.035-R.q.length/(R.T.seat*5)-(R.l.broken?1.5:0)-(R.l.t==='drag'?.15:0)+(R.heat&&G.wx!=='sun'?.2:0)+(R.l.t==='carpet'?g.sk?-1.2:.4:0),l:R})}
  g.far=0;
  if(O.length){O.sort((a,b)=>b.v-a.v);const o=O[0];if(o.p){const q=at(rt.p[o.p.id],o.s);return walk(g,q.x,q.y,()=>startSki(g,o.p,o.s))}
    return walk(g,o.l.ax-o.l.dx*1.3+rnd(-.4,.4),o.l.ay-o.l.dy*1.3+rnd(-.4,.4),()=>{const R=o.l;if(!R.l.open||!rt.l[R.l.id])return decide(g);board(g,R,Math.max(70,R.T.seat*2.2))})}
  if(g.leave){const o=rt.b[pick(G.bld.filter(b=>BT[b.t].cars)).id];return walk(g,o.cx+rnd(-.8,.8),o.cy+rnd(-.5,.5),()=>{g.dead=true;G.rep=lerp(G.rep,g.hap,.03)})}
  let bst=null,m=1e9;for(const l of G.lifts)if(l.open&&G.min<closeT(rt.l[l.id])-5&&rt.l[l.id].top.some(p=>p.open&&kin(g,p)&&(G.min<1000||p.lit))){const R=rt.l[l.id],c=cost(g,R.ax,R.ay);if(c<m){m=c;bst=R}}
  if(bst){if(m>14){g.hap-=7;think(g,'Ich muss so weit laufen!')}return walk(g,bst.ax-bst.dx*1.3,bst.ay-bst.dy*1.3,()=>{if(!rt.l[bst.l.id]||!bst.l.open)return linger(g);board(g,bst,1e9)})}
  g.hap-=4;think(g,'Hier kann man ja gar nicht Ski fahren.');linger(g)}
function linger(g){g.st='idle';g.t=rnd(6,14)}
function startSki(g,p,s){const T=rt.p[p.id];if(!T||!p.open)return decide(g);g.st='ski';g.p=p;g.s=s;g.s0=s;g.tried=0;g.lp=p.id;g.amp=rnd(.3,.95);g.air=0;g.lane=Math.random()<.5?-1:1;
  if(p.kind==='race'){const f=p.fee??5;if(f&&!g.leave){g.cash-=f;p.inc=(p.inc||0)+f;pay('Zeitnahme',f);if(f>12){g.hap-=3;think(g,'Die Zeitnahme ist ganz schön teuer.')}}}}
/* Laufzeit in Sekunden: Können, Tagesform, Steilheit und Zustand der Strecke */
function lap(g,p){const T=rt.p[p.id],m=T.g.reduce((a,v)=>a+v,0)/T.n,v=(8.5+g.sk*4.2+g.form*1.1+rnd(-.8,.8))*(.62+clamp(m,4,50)*.017)*(.82+p.q*.0018)*(p.snow<15?.75:1);return T.len*20/v}
function zeit(g,p){const s=lap(g,p),B=p.best=p.best||[],rec=!B.length||s<B[0].s;p.last={n:g.n,s};B.push({n:g.n,s:Math.round(s*100)/100,d:G.day});B.sort((a,b)=>a.s-b.s);B.length=Math.min(B.length,8);
  if(p.dd!==G.day){p.dd=G.day;p.day1=null}if(!p.day1||s<p.day1.s)p.day1={n:g.n,s};
  if(rec&&B.length>3){g.hap+=14;think(g,`Streckenrekord auf ${p.name}!`);say(`Streckenrekord auf ${p.name}: ${g.n} in ${uhr(s)}!`,g.x,g.y);if(follow===g)snd('win')}else{g.hap+=3;think(g,`${uhr(s)} auf ${p.name}, nächstes Mal bin ich schneller.`)}}
function endSki(g){const p=g.p,T=rt.p[p.id],fun=p.kind==='fun',sv=suit(g,p,!fun),rep=sees(g,p);g.runs++;g.seen[p.id]=rep+1;p.runs=(p.runs||0)+1;if(p.care!==2)p.q=Math.max(0,p.q-.17*30/T.len*(p.flat?.65:1));
  let d=sv>.8?5:sv>.3?2.5:sv>-.2?.5:-7;if(sv<-.2)think(g,fun?`Im ${p.name} wurde mir ganz anders.`:T.rec>T.dif?`${p.name} ist viel steiler als ausgeschildert!`:`${p.name} war mir viel zu steil!`);else if(!g.sl&&!p.kind&&sv<.2&&g.sk===2)think(g,T.rec<T.dif?`${p.name} soll ${DIF[T.dif].n} sein? Viel zu flach!`:`${p.name} ist etwas langweilig.`);
  if(p.kind==='race'&&g.s0<2&&g.s>=T.len-.1)zeit(g,p);
  if(fun&&g.fs){d+=3;think(g,pick([`${p.name}: Der Sprung war riesig!`,`${p.name} ist der Hammer!`,`Endlich ein richtiger Funpark!`]))}
  if(p.care===2){if(g.sk===2){d+=2.5;think(g,`Die Buckel auf ${p.name} sind genial!`)}else if(!g.sk)think(g,`Überall Buckel auf ${p.name}, meine Knie!`)}
  else if(p.q<40){d-=4;think(g,`${p.name} ist völlig zerfahren.`)}else if(p.q>75&&sv>.8&&!p.kind)think(g,`${p.name} ist eine tolle Abfahrt!`);
  if(p.flat)d+=.7;if(p.snow<18){d-=4;think(g,`Auf ${p.name} liegt kaum noch Schnee.`)}if(T.on>T.len*.3*p.b){d-=3;think(g,`Auf ${p.name} ist zu viel los.`)}
  if(!rep)d+=2;else if(rep>1){d-=Math.min(6,(rep-1)*1.7);think(g,rep>3?`Schon wieder ${p.name}. Gibt es hier nichts anderes?`:`Ich würde gern mal etwas anderes als ${p.name} fahren.`)}
  if(G.min>1080&&p.lit){d+=2;if(Math.random()<.4)think(g,`${p.name} unter Flutlicht ist herrlich!`)}
  g.hap+=d*(T.len>14?1:.5)}
function hurt(g,sev,why){g.st='fall';g.hurt=sev;g.t=sev?90:3;g.w=0;g.stab=0;g.res=g.res2=null;if(sev){G.acc=(G.acc||0)+1;say(`${g.n} ${why}${sev===2?' und ist schwer verletzt.':' und braucht Hilfe.'}`,g.x,g.y)}}
function gStep(g,dt){
  const m=dt*2;g.hun+=m*.13;g.bla+=m*.12;g.ene-=m*(g.st==='ski'?.2:g.st==='in'?-.15:.07);g.hap=clamp(g.hap-(g.hun>75?.05*m:0)-(g.bla>80?.06*m:0)-(g.ene<15?.05*m:0),0,100);
  switch(g.st){
  case'walk':{const dx=g.tx-g.x,dy=g.ty-g.y,d=Math.hypot(dx,dy),z=hAt(g.x,g.y),v=(d>1?hAt(g.x+dx/d*.5,g.y+dy/d*.5)-z:0)>.3?.75:g.leave?1.9:1.35;if(d<v*dt+.03){g.x=g.tx;g.y=g.ty;const f=g.f;g.f=null;g.st='idle';g.t=1;f&&f()}else{g.x+=dx/d*v*dt;g.y+=dy/d*v*dt;g.dx=dx;g.dy=dy}break}
  case'idle':if((g.t-=dt)<0)decide(g);break;
  case'in':if((g.t-=m)<0)leaveB(g);break;
  case'queue':{const pat=g.l.l.t==='pend'?90:70;g.wait+=m;if(g.wait>(pat===90?40:24)&&!g.w1){g.w1=1;g.hap-=6;think(g,`Am Lift ${g.l.l.name} dauert das Anstehen ewig.`)}if(g.wait>pat||!g.l.l.open||G.min>closeT(g.l)){const i=g.l.q.indexOf(g);if(i>=0)g.l.q.splice(i,1);if(g.wait>pat)g.hap-=12;g.st='idle';g.t=.1;if(G.min>1015&&!rt.late)g.leave=true}
    const i=g.l.q.indexOf(g),R=g.l;if(i>=0){const r=i/12|0,a=r&1?11-i%12:i%12,b=1.45+a*.23,c=(r-.3)*.42,X=R.ax-R.dx*b-R.dy*c,Y=R.ay-R.dy*b+R.dx*c,k=Math.min(1,dt*4);g.x+=(X-g.x)*k;g.y+=(Y-g.y)*k;g.dx=R.dx;g.dy=R.dy}break}
  case'ski':{const T=rt.p[g.p.id],P=g.p,race=P.kind==='race',fun=P.kind==='fun';if(!T||!P.open){g.st='idle';g.t=.1;break}T.cnt=(T.cnt||0)+1;const q=at(T,g.s),v=g.sl?clamp(.9+q.g*.07,.7,3.8):clamp((1.35+g.sk*.55)*(.55+q.g*.045)*(P.snow<15?.7:1)*(race?1.2:1)*(P.care===2?.72:1),.7,4.6);const s1=g.s;g.s+=v*dt;
    const l=Math.hypot(q.dx,q.dy)||1,env=Math.min(1,(g.s-g.s0)/2,(T.len-g.s)/2+.15);let w,ph,o,cv;
    if(race){w=P.b/2*.62*env;ph=g.s*1.05;o=Math.sin(ph)*w;cv=Math.cos(ph)*w*1.1}
    else if(fun&&g.fs){w=.16*env;ph=g.s*1.4+g.ph;o=g.lane*.85*env+Math.sin(ph)*w;cv=Math.cos(ph)*w*1.2;
      if(!(g.air>0))for(const f of T.feat)if(f.o===g.lane&&f.s>s1&&f.s<=g.s){g.air=f.k==='kick'||f.k==='tisch'?1:.8;g.trick=f.k==='kick'||f.k==='tisch'?1+(Math.random()*3|0):0;break}}
    else{w=(g.sl?.35:1)*P.b/2*.8*g.amp*env;ph=g.s*1.15+g.ph;o=Math.sin(ph)*w;cv=Math.cos(ph)*w*1.15}
    if(g.air>0)g.air-=dt*1.15;
    g.x=clamp(q.x-q.dy/l*o,.2,N-.2);g.y=clamp(q.y+q.dx/l*o,.2,N-.2);g.dx=q.dx/l-q.dy/l*cv*.7;g.dy=q.dy/l+q.dx/l*cv*.7;g.ln=cv;g.v=v;
    if(!g.tried&&!race)for(const b of T.br)if(g.s>b.s&&g.s-v*dt<=b.s&&!g.leave){if(b.q?!kin(g,b.q)||!rt.p[b.q.id]||G.min>1025&&!b.q.lit:!rt.l[b.l.id]||G.min>closeT(rt.l[b.l.id])-5)continue;const sv=b.q?suit(g,b.q):.4;if((b.q?b.q.open:b.l.open)&&sv>.1&&Math.random()<(b.q&&!sees(g,b.q)?.7:.35)){endSki(g);if(b.q)return startSki(g,b.q,0);g.st='idle';g.t=.05;return}}
    if(g.s>=T.len-.05){endSki(g);g.st='idle';g.t=.05;break}
    const risk=.00035*(1+Math.max(0,.3-suit(g,P,!fun))*5)*(P.care!==2&&P.q<40?2.2:1)*(T.on>T.len*.3*P.b?1.8:1)*(fun?1.9:race?1.3:1)*(P.flat?.7:1);
    if(!G.safe&&Math.random()<risk*dt*10*.35){const v=Math.random()<.3*[1,.7,.4][P.net||0];hurt(g,v?Math.random()<.25?2:1:0,`ist auf ${P.name} gestürzt`)}break}
  case'fall':g.w+=dt;if((g.t-=dt)<0){if(g.hurt){g.hap-=35;think(g,'Niemand ist mir zu Hilfe gekommen!');G.rep=Math.max(0,G.rep-2);G.miss=(G.miss||0)+1;g.leave=true;g.hurt=0}g.st='ski';g.amp*=.7}break}}

/* ───────── Naturgefahren ───────── */
const block=(p,min)=>{p.block=Math.max(p.block||0,min);p.open=false};
function avalanche(p,z){if(!z)return;const x1=z.x+(z.x-z.ox)*.12,y1=z.y+(z.y-z.oy)*.12;haz.push({k:'av',t:0,p,x0:z.ox,y0:z.oy,x1,y1,s:z.s,T:2.4});say(`Lawine! ${p.name} ist verschüttet.`,z.x,z.y);snd('av')}
function rockfall(p,z){if(!z)return;haz.push({k:'rk',t:0,p,x0:z.ox,y0:z.oy,x1:z.x,y1:z.y,s:z.s,T:1.9});say(`Steinschlag auf ${p.name}! Die Piste wird geräumt.`,z.x,z.y);snd('rk')}
function hzStep(dt){for(const h of haz){h.t+=dt;if(!h.hit&&h.t>h.T){h.hit=1;const p=h.p;if(!rt.p[p.id])continue;const av=h.k==='av';p.q=Math.max(0,p.q-(av?60:20));if(av)p.snow=Math.min(140,p.snow+25);p.deb=[Math.round(h.x1*100)/100,Math.round(h.y1*100)/100,av?1:0,Math.round(Math.atan2(h.y1-h.y0,h.x1-h.x0)*100)/100];
      let n=av?4:1;for(const g of guests)if(n&&g.st==='ski'&&g.p===p&&Math.hypot(g.x-h.x1,g.y-h.y1)<(av?2.6:1)){n--;hurt(g,Math.random()<(av?.45:.25)?2:1,av?'wurde von der Lawine erfasst':'wurde von einem Stein getroffen')}
      block(p,av?170:50);staticDirty=true}}
  if(haz.length&&haz[0].t>haz[0].T+2.5)haz.shift()}
/* einmal je Sekunde: ein Tag hat rund 270 solcher Schritte */
function hzTick(){for(const p of G.pistes){const T=rt.p[p.id];if(p.block){p.block-=2*(G.bld.some(b=>b.t==='garage')?2:1);if(p.block<=0){p.block=0;p.open=true;p.deb=null;staticDirty=true;say(`${p.name} ist geräumt und wieder offen.`)}continue}
    if(G.safe||!p.open||!playing||G.day<2)continue;const a=T.hz.ra*G.lw*G.lw*.00045*(p.av?.04:1)*(T.mast?.25:1),r=T.hz.rr*.0009*(G.wx==='thaw'?2.6:G.wx==='sun'?1.3:1)*(p.rock?.04:1);
    if(Math.random()<a)avalanche(p,pick(T.hz.av));else if(Math.random()<r)rockfall(p,pick(T.hz.rk))}}

/* ───────── Lifte und Fahrzeuge ───────── */
function lStep(R,dt){const l=R.l;
  if(l.broken){l.broken-=dt*(R.fix?6:1);if(l.broken<=0){l.broken=0;R.fix=0;say(`${l.name} läuft wieder.`)}return}
  const busy=R.load.some(a=>a.length);if(!l.open&&!busy)return;if(G.min>closeT(R)+60&&!busy)return;
  if(!G.safe&&(G.sb||G.goal>1)&&l.open&&G.min<1020&&Math.random()<dt*2*.00022*(R.T.seat>2?.8:1.1)*[.7,1,1.6][l.sp??1]*(.6+(l.wear||0)*.022)*(G.bld.some(b=>b.t==='werk')?.6:1)&&playing){l.broken=65;say(`${l.name} steht wegen einer Störung still!`,R.ax,R.ay);snd('bad')}
  const v=R.v*(G.wx==='storm'?R.T.sturm||(R.hood?.75:.55):1),L2=2*R.L,M=R.mid;R.off=(R.off+v*dt)%L2;
  for(let k=0;k<R.n;k++){const p=(R.off+k*R.gap)%L2,o=p-v*dt,a=R.load[k];
    if(o<0){if(l.open&&G.min<closeT(R))while(a.length<R.T.seat&&R.q.length){const g=R.q.shift();g.st='lift';g.l=R;a.push(g);l.pax=(l.pax||0)+1;l.day=(l.day||0)+1;if(g.wait<8)g.hap+=.8;g.w1=0;
        g.ex=0;if(M&&R.topM.length){const f=l=>Math.max(-9,...l.filter(p=>p.open&&kin(g,p)).map(p=>suit(g,p)-sees(g,p)*.4+rnd(.5)));g.ex=f(R.topM)>f(R.topT)?1:0}}}
    else if(o<R.L&&p>=R.L&&a.length){for(const g of a){g.x=R.bx+R.dx*1.2+rnd(-.3,.3);g.y=R.by+R.dy*1.2+rnd(-.3,.3);drop(g,R)}R.load[k]=[]}
    else if(M&&o<M.s&&p>=M.s&&a.some(g=>g.ex)){const s=Math.random()<.5?-1:1;R.load[k]=a.filter(g=>{if(!g.ex)return true;g.x=M.x-R.dy*s*1.1+rnd(-.2,.2);g.y=M.y+R.dx*s*1.1+rnd(-.2,.2);drop(g,R)})}
    if(p<R.L)for(const g of a){g.x=R.ax+R.dx*p;g.y=R.ay+R.dy*p;g.dx=R.dx;g.dy=R.dy}}}
function drop(g,R){g.st='idle';g.t=.05;if(R.hood||R.T.cab)g.ene=Math.min(100,g.ene+4);if(R.heat){g.hap+=1.2;if(Math.random()<.15)think(g,'Beheizte Sitze, was für ein Luxus!')}else if((G.wx==='storm'||G.wx==='snow')&&!R.hood&&!R.T.cab&&!R.T.surf){g.hap-=1.5;if(Math.random()<.2)think(g,`Im Lift ${R.l.name} ist mir eiskalt.`)}}
function goTo(v,x,y,sp,dt){const dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy);if(d<sp*dt+.05){v.x=x;v.y=y;return true}v.x+=dx/d*sp*dt;v.y+=dy/d*sp*dt;v.a=Math.atan2(dy,dx);return false}
const heliOk=()=>G.wx!=='storm'&&(G.min<1110||G.sb&&G.hold)&&G.bld.some(b=>b.t==='heli');
const saved1=(g,o)=>{const S=G.resq=G.resq||{n:0,m:0};S.n++;S.m+=g.w*2;o.b.res=(o.b.res||0)+1};
/* Welcher Retter fährt? Leichtverletzte: der nächste. Schwerverletzte: Pistenretter sichern, Heli oder Bergwacht holt sie ab */
function job(o,v){const ret=o.b.t==='retter',W=G.bld.some(b=>b.t==='wacht');let r=null,m=1e9;
  for(const g of guests)if(g.st==='fall'&&g.hurt){if(g.hurt===1?g.res:ret?g.res||g.stab||g.res2:g.res2||heliOk())continue;const d=Math.hypot(g.x-v.x,g.y-v.y);if(d>=m)continue;
    if(g.hurt===1||ret){let n=0;for(const q of Object.values(rt.b))if(q!==o&&q.veh?.k==='moto'&&q.veh.st==='idle'&&(g.hurt===1||q.b.t==='retter')&&Math.hypot(g.x-q.cx,g.y-q.cy)<d-.01){n=1;break}if(n)continue}
    m=d;r=g}
  if(r){v.t=r;v.st='go';v.erst=ret&&(r.hurt===1||W||heliOk());if(r.hurt===1||ret)r.res=v;else r.res2=v}}
function vStep(o,dt){const v=o.veh;
  if(v.k==='heli')return heliStep(o,v,dt);
  if(v.st==='home'){if(goTo(v,o.cx,o.cy,4,dt)){v.st='idle';if(v.g){const g=v.g;g.x=o.cx;g.y=o.cy+1;g.hurt=0;g.st='idle';g.t=2;g.leave=true;g.hap+=4;think(g,'Zum Glück war die Bergwacht schnell da.');v.g=null}}return}
  if(v.k==='moto'){if(v.st==='idle')job(o,v);
    else if(v.st==='help'){if((v.w-=dt)<=0){const g=v.t;v.st='home';g.res=null;if(g.st==='fall'&&g.hurt){if(g.hurt===1){saved1(g,o);g.hurt=0;g.t=.1;g.hap+=2;think(g,'Die Pistenretter haben mich wieder fit gemacht.')}else{g.stab=1;g.t+=70;think(g,'Ich bin versorgt, gleich werde ich abgeholt.')}}}}
    else if(v.t.st!=='fall'||!v.t.hurt){if(v.t.res===v)v.t.res=null;if(v.t.res2===v)v.t.res2=null;v.st='home'}
    else if(goTo(v,v.t.x,v.t.y,5,dt)){if(v.erst){v.st='help';v.w=2.2}else{v.g=v.t;saved1(v.g,o);v.g.st='tow';v.g.res=null;v.st='home'}}}
  if(v.k==='fix'){if(v.st==='idle'){const R=Object.values(rt.l).find(R=>R.l.broken&&!R.fix&&!R.com);if(R){R.com=1;v.t=R;v.st='go'}}else if(!v.t.l.broken){v.t.com=0;v.st='home'}else if(goTo(v,v.t.ax-1.2*v.t.dy,v.t.ay+1.2*v.t.dx,5,dt))v.t.fix=1}
  if(v.k==='cat'){if(v.st==='idle'){let b=null,m=1e9;for(const p of G.pistes){const L=p.now?999:p.care===2?0:(G.min>1000?96:55)+(p.care===1?22:0),pr=p.q-(p.now?200:p.care===1?40:0);if(p.q<L&&pr<m&&!p.block&&!rt.p[p.id].cat&&!(p.lit&&rt.late&&G.min>1000&&G.min<1290)){m=pr;b=p}}if(b){v.t=b;b.now=0;v.st='go';rt.p[b.id].cat=v}}
    else{const T=rt.p[v.t.id];if(!T){v.st='home'}else if(v.st==='go'){if(goTo(v,T.X[T.n-1],T.Y[T.n-1],4,dt)){v.st='work';v.s=T.len}}
      else{v.s-=dt*2.4;const q=at(T,Math.max(0,v.s));v.x=q.x;v.y=q.y;v.a=Math.atan2(-q.dy,-q.dx);v.t.q=Math.min(100,v.t.q+dt*2.4/T.len*85);if(v.s<=0){T.cat=null;v.st='home'}}}}}
function heliStep(o,v,dt){const up=v.st==='go'||v.st==='home',H1=v.st==='hover'?1.6:9;if(v.st!=='idle')v.rot=(v.rot||0)+dt;
  if(v.st==='idle'){v.h=Math.max(0,(v.h||0)-dt*4);if(v.h>0)return;if(!heliOk())return;const g=guests.find(g=>g.st==='fall'&&g.hurt===2&&!g.res2);if(g){g.res2=v;g.t+=40;v.t=g;v.st='go';if(playing)snd('heli')}return}
  v.h=clamp(v.h+Math.sign(H1-v.h)*dt*5,0,14);
  if(v.st==='go'){if(v.t.st!=='fall'){v.t.res2=null;v.st='home';return}if(v.h>4&&goTo(v,v.t.x,v.t.y,9,dt)){v.st='hover';v.w=2.6}}
  else if(v.st==='hover'){if((v.w-=dt)<=0){const g=v.t;if(g.st==='fall'){v.g=g;saved1(g,o);g.st='tow'}v.st='home'}}
  else if(v.st==='home'&&goTo(v,o.cx,o.cy,9,dt)){v.st='idle';v.a=o.b.a;if(v.g){v.g.hap+=8;v.g.dead=true;v.g.hurt=0;G.rep=Math.min(100,G.rep+.8);v.g=null}}}

/* ───────── Zeit, Tag, Bewertung ───────── */
let slow=0;
function step(dt){
  if(!G.hold)G.min+=dt*2;const m=G.min;
  if(burst>0){burst--;spawn(true);G.total--;G.guestsDay--}
  if(m<900){const cap=bCap();spawnAcc+=dt*2*demand()/300*(m<600?1.5:m<720?1:.4);while(spawnAcc>1){spawnAcc--;if(guests.length>=GMAX);else if(guests.length<cap){if(G.lifts.length)spawn()}else if(!G.full){G.full=1;say('Alle Parkplätze sind belegt. Gäste fahren wieder weg.')}}}
  for(const R of Object.values(rt.l))lStep(R,dt);
  for(const T of Object.values(rt.p))T.cnt=0;
  for(const g of guests)gStep(g,dt);
  for(const T of Object.values(rt.p))T.on=T.cnt;
  for(const o of Object.values(rt.b))if(o.veh)vStep(o,dt);
  if(haz.length)hzStep(dt);
  if(guests.some(g=>g.dead))guests=guests.filter(g=>!g.dead);
  if((slow+=dt)>1){slow=0;lateCheck();rate();hzTick();if(playing)checkGoals()}
  if(rt.late&&m>960&&m<1150&&guests.length<Math.min(GMAX,bCap())){spawnAcc+=dt*2*demand()*.45/190;while(spawnAcc>1){spawnAcc--;spawn()}}
  if(m>=(rt.late?1365:1140))night()}
function rate(){let h=0;for(const g of guests)h+=g.hap;h=guests.length>5?h/guests.length:G.rep;if(guests.length>5)G.rep=lerp(G.rep,h,.004);
  const s=new Set(G.pistes.filter(p=>rt.p[p.id].ok).map(p=>p.kind||rt.p[p.id].dif)),q=G.pistes.length?G.pistes.reduce((a,p)=>a+Math.min(p.care===2?80:p.q,p.snow*2),0)/G.pistes.length:0,u=['food','wc','rent','school'].filter(has).length+(G.bld.some(b=>b.t==='wacht'||b.t==='retter')?1:0),de=Math.min(40,G.bld.reduce((a,b)=>a+(BT[b.t].deco||0)*(b.t==='aus'&&rt.b[b.id].z>45?2:1),0));
  G.rating=clamp(lerp(G.rating,(h*.55+G.rep*.2)*7.2+Math.min(4,s.size)*45+Math.max(0,s.size-4)*20+q*1.1+u*20+de*1.6+Math.min(60,G.lifts.length*10),.02),0,1000)}
let flash=null;
function checkGoals(){if(G.sb)return;const g=GOALS[G.goal];if(g&&g.f()){G.goal++;pay('Prämien',g.r);say(`Ziel erreicht: ${g.n}. Prämie ${eur(g.r)}`+(g.u?` · Neu: ${g.u}`:''));snd('win');flash={t:5,a:'Ziel erreicht!',b:g.n,c:`Prämie ${eur(g.r)}`+(g.u?` · Neu freigeschaltet: ${g.u}`:'')};if(!GOALS[G.goal])say('Alle Ziele erreicht. Du bist die Nummer eins in den Alpen!');draws()}}
function night(){for(const g of guests)if(g.b)g.b.in--;guests=[];haz=[];for(const R of Object.values(rt.l)){R.q=[];R.load=R.load.map(()=>[]);R.l.last=R.l.day||0;R.l.day=0;R.com=0;if(R.l.open)R.l.wear=Math.min(100,(R.l.wear||0)+[1.6,2.4,4][R.l.sp??1]*(G.bld.some(b=>b.t==='werk')?.5:1))}
  for(const o of Object.values(rt.b)){o.in=0;if(o.veh)o.veh={k:o.veh.k,x:o.cx,y:o.cy,st:'idle',a:o.b.a,h:0}}
  let up=0;for(const b of G.bld)up+=brun(b);for(const l of G.lifts){const R=rt.l[l.id];up+=l.open?R.run:R.run*.25}pay('Betriebskosten',-up);
  {const f=(k,c)=>G.pistes.reduce((a,p)=>a+(p[k]&&p.open?rt.p[p.id].len*c:0),0),l=f('lit',2.2),s=f('gun',3);if(l)pay('Flutlicht',-l);if(s)pay('Beschneiung',-s)}if(G.loan>0)pay('Kreditzinsen',-G.loan*.004);
  if(G.race===G.day){const p=G.pistes.find(p=>p.id===G.raceP);if(p?.day1&&p.dd===G.day){const c=6000+Math.round(G.guestsDay*4);pay('Renntag',c);G.rep=Math.min(100,G.rep+5);say(`Renntag auf ${p.name}: ${p.day1.n} siegt in ${uhr(p.day1.s)}. Sponsoren zahlen ${eur(c)}.`)}}
  const beds=G.bld.filter(b=>b.t==='hotel');for(const b of beds){const n=Math.round(30*clamp(G.rating/800*(1.6-b.price/110),0,1));b.cust+=n;b.inc+=n*b.price;pay('Hotel',n*b.price)}
  const guns=G.bld.filter(b=>b.t==='kanone');let cap=G.bld.filter(b=>b.t==='garage').length*170;const W=WX[G.wx].s;
  for(const p of [...G.pistes].sort((a,b)=>(b.care===1)-(a.care===1)||a.q-b.q)){const T=rt.p[p.id];T.cat=null;p.now=0;if(p.block){p.block=0;p.open=true;p.deb=null}p.snow=clamp(p.snow+W+rnd(-2,2)+guns.filter(b=>near(T,b.cx,b.cy).d<7).length*7+(p.gun&&p.snow<95?13:0),0,140);
    if(p.care===2)continue;p.q=Math.min(100,p.q+(W>5?22:4));if(cap>=T.len*.6){cap-=T.len;p.q=100}}
  const pr=Object.entries(G.today).filter(([k])=>k!=='Bau'&&k!=='Prämien'&&k!=='Kredit').reduce((s,[,v])=>s+v,0);
  G.hist.push({d:G.day,p:Math.round(pr),g:G.guestsDay,t:G.today});if(G.hist.length>30)G.hist.shift();
  say(`Tag ${G.day}: ${num(G.guestsDay)} Gäste, ${pr<0?'Verlust':'Gewinn'} ${eur(Math.abs(pr))}.`);
  const alt=G.wx;G.day++;G.min=480;G.today={};G.guestsDay=0;G.full=0;spawnAcc=0;const r=Math.random(),low=G.pistes.some(p=>p.snow<35);G.wx=G.day<4?pick(['sun','cloud','snow']):r<.32?'sun':r<.54?'cloud':r<(low?.92:.8)?'snow':r<.9?'storm':'thaw';
  if(G.wxFix)G.wx=G.wxFix;
  G.lw=clamp(Math.round(alt==='storm'?4+Math.random():alt==='snow'?3+Math.random()*.8:G.wx==='thaw'?3.6:G.lw-1),1,5);if(G.lw>=4&&G.pistes.some(p=>rt.p[p.id].hz.ra&&!p.av))say(`Lawinenwarnstufe ${G.lw} (${LAW[G.lw]}). Prüfe deine Pisten im Fenster „Lifte und Pisten“.`);
  if(G.money<0){G.neg=(G.neg||0)+1;say(`Dein Konto ist im Minus! Nimm einen Kredit auf oder senke die Kosten.`)}else G.neg=0;
  staticDirty=true;save()}
