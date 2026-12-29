'use strict';
/* ───── Verkehr: Ampeln, Autos, Fußgänger, Gegenzüge ───── */
let T=null;const rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const DICHTE=[.45,1,1.5];
/* Wege abseits der Hauptstraße: Punkte im Abstand von einem Meter */
function mkPath(P0,stops=[],lim=[]){const p=[];let c=P0[0];p.push(c);let r=0;for(let i=1;i<P0.length;i++){let a=P0[i-1];const b=P0[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]);let d=1-r;while(d<=l){p.push([mix(a[0],b[0],d/l),mix(a[1],b[1],d/l),mix(a[2],b[2],d/l)]);d+=1}r=l-(d-1)}return{p,n:p.length-1,stops,lim}}
const pathAt=(q,d)=>{d=clamp(d,0,q.n-.001);const i=d|0,f=d-i,a=q.p[i],b=q.p[i+1];return[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)]};
const bez=(A,da,B,db,k=.55)=>{const l=Math.hypot(B[0]-A[0],B[2]-A[2])*k,C=[A[0]+da[0]*l,0,A[2]+da[1]*l],D=[B[0]-db[0]*l,0,B[2]-db[1]*l],o=[];for(let i=0;i<=20;i++){const t=i/20,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;o.push([a*A[0]+b*C[0]+c*D[0]+d*B[0],mix(A[1],B[1],t),a*A[2]+b*C[2]+c*D[2]+d*B[2]])}return o};
const armP=(m,d,x)=>{let r;onAx(m.ax,()=>r=P(d,x,0));return r},lanePos=(s,dir)=>P(s,CX+dir*at(W.p.LC,s),0),dirOf=(s,dir)=>{const h=at(W.H,s);return[Math.sin(h)*dir,-Math.cos(h)*dir]};
/* Abbiegen von der Hauptstraße in eine Seitenstraße */
function offPath(x,m,dir){const s=x.t?(dir>0?x.s0+3:x.s1-3):x.sc-dir*(m.sd===dir?8.4:6),A=lanePos(s,dir),B=armP(m,m.d0+1,1.75),b=[m.ax.n,-m.ax.c],q=bez(A,dirOf(s,dir),B,b);const p=mkPath([...q,armP(m,m.len-5,1.75)]);p.lim=[[0,20,5.2]];p.s=s;return p}
/* Aus der Seitenstraße heraus: auf die Hauptstraße (dir) oder geradeaus in die andere Seitenstraße */
function inPath(x,m,dir,m2){const S=armP(m,m.d0+4.6,-1.75),a=[-m.ax.n,m.ax.c];let q,s;if(m2)q=bez(S,a,armP(m2,m2.d0+2,1.75),[m2.ax.n,-m2.ax.c],.45);else{s=x.t?(dir>0?x.s1-3:x.s0+3):x.sc+dir*9.5;q=bez(S,a,lanePos(s,dir),dirOf(s,dir))}
  const st=m.len-9-m.d0,p=mkPath([armP(m,m.len-4.4,-1.75),...q,...(m2?[armP(m2,m2.len-5,1.75)]:[])]);p.stops=[{d:st-.4,x}];p.lim=m2?[]:[[st+2,st+22,5.5]];p.join=m2?null:{dir,s};return p}
const laneOk=(s,dir)=>W.la.some(l=>s>=l.a-6&&s<=l.b+6);
function newCar(o){const m=Math.random()<.14?3:Math.random()*3|0;return{v:0,m,f:m===3?pick([0,0,2,3,4]):Math.random()*9|0,vm:rand(.88,1.08),w:0,L:AUTO[m].L,...o}}
function plan(c){ // an der nächsten Kreuzung: geradeaus oder abbiegen
  const x=c.dir>0?W.xs.find(x=>x.sc>c.s+3):[...W.xs].reverse().find(x=>x.sc<c.s-3);if(!x){c.dead=1;return}c.x=x;const on=laneOk(c.dir>0?x.s1+8:x.s0-8,c.dir),r=Math.random();let m=null;
  if(x.t){if(!on||r<.3)m=x.arms[c.dir>0?0:1]}else{const R=x.arms.find(a=>a.sd===c.dir),L=x.arms.find(a=>a.sd===-c.dir);m=on?(r<.13?R:r<.3?L:null):r<.6?R:L}
  if(!m){c.off=null;return}const p=offPath(x,m,c.dir);let left=m.sd!==c.dir;
  // Wo die Bahn abbiegt, zählt, ob der Weg das eigene Gleis kreuzt
  if(x.t){left=false;for(let s=x.s0-4;s<x.s1+4&&!left;s+=2){const q=P(s,0,0);left=p.p.some(a=>(a[0]-q[0])**2+(a[2]-q[2])**2<2.6)}}
  c.off={m,p,left}}
/* Lichtsignale */
/* Bahnen anderer Linien. o.br ist der Abzweig, den sie benutzen: aus = sie kommen aus dem Arm auf das Gegengleis, ein = sie biegen vom Gegengleis in den Arm ab.
   Ihr Ort bleibt s in der Zählung der Strecke, hinter der Weichenspitze zählt er auf dem Abzweiggleis weiter */
const oF=(o,s)=>{const b=o.br,A_=AX;if(b){const d=b.typ==='aus'?s-b.opp.s:b.opp.s-s;if(d>0)return gfr(b.opp,d,b.typ==='aus'?1:-1)}AX=null;const f=fr(clamp(s,0,W.N));AX=A_;return{...f,x:f.x-f.c*GA,z:f.z-f.n*GA}};
const auf=o=>!!o.br&&(o.br.typ==='aus'?o.s>o.br.opp.s+2:o.s<o.br.opp.s-12),haupt=()=>T.haupt=T.opp.filter(o=>!o.hid&&!auf(o));
/* Haltlinie im Arm und die Frage, ob der Weg der anderen Bahn das eigene Gleis kreuzt */
function brDat(x,b){if(b.hl)return b;const a=b.m.ax;b.hl=b.opp.p.findIndex(q=>(q[0]-a.x)*a.n-(q[1]-a.z)*a.c>b.m.d0+5);b.konf=false;for(let s=x.s0-14;s<x.s1+14&&!b.konf;s+=1.5){const q=P(s,0,0);b.konf=b.opp.p.slice(0,60).some(p=>(p[0]-q[0])**2+(p[1]-q[2])**2<1.4)}return b}
const linienBei=s=>{const z=W.zi[clamp(Math.round(s),0,W.N)],p=z&&W.zo[z-1].p;return p&&p.nr?LINIEN.filter(l=>l.plan.includes(p)).map(l=>l.id):[LINIE.id]};
/* Fahrstraße für eine kreuzende Bahn: alle anderen haben so lange Rot */
function fahrstrasse(x,own,dt){if(x.bel){const o=x.bel,b=o.br;x.ph='m2c';x.tt=3;x.bt+=dt;if(!b||o.hid||(b.typ==='aus'?o.s+LEN<x.s0:b.opp.s-o.s-LEN>b.hl-3)){x.bel=null;x.tt=4.6}return true}
  const o=x.wtr;x.wtr=null;if(!o)return false;const weg=G.s-LEN>x.s1||own>175||G.door>=1&&G.dt>0&&G.exT<4&&own>14;if(weg&&x.tt>5&&!T.haupt.some(z=>z!==o&&z.s+LEN>x.s0-6&&z.s<x.s1+(z.v>1?90:4))){x.bel=o;x.bt=0;return true}return false}
function lights1(x,dt){const own=x.s0-G.s,inX=G.s>x.s0-1&&G.s-LEN<x.s1;x.tt+=dt;if(x.br&&fahrstrasse(x,own,dt))return;let claim=inX||own>0&&own<130&&(G.v>2.5||own<40&&!G.door),near=own>-5&&own<170;for(const o of T.haupt){const d=o.s-x.s1;if(d<1&&o.s+LEN>x.s0||d>0&&d<90&&o.v>3)claim=claim||!(x.tt>40&&d>0);if(d>0&&d<110)near=true}
  const go=(p,d)=>{x.ph=p;x.tt=0;x.dur=d};if(x.ph==='main'){if(x.tt>x.dur&&(!claim||x.tt>70&&!inX&&own>60))go('m2c',5)}else if(x.ph==='m2c'){if(x.tt>x.dur)go('cross',rand(10,16))}else if(x.ph==='cross'){if(x.tt>x.dur||near&&x.tt>7.5)go('c2m',4.5)}else if(x.tt>x.dur)go('main',rand(14,24))}
const colM=x=>x.ph==='main'?2:x.ph==='m2c'&&x.tt<2.2?1:x.ph==='c2m'&&x.tt>3.4?3:0,colC=x=>x.ph==='cross'?2:x.ph==='c2m'&&x.tt<2.2?1:x.ph==='m2c'&&x.tt>4?3:0; // 0 rot, 1 gelb, 2 grün, 3 rot-gelb
const tramGo=x=>x.ph==='main';
/* Position eines Autos, dd Meter voraus */
function ahead(c,dd){if(c.k==='m'){const s=c.s+c.dir*dd;if(c.off){const e=(c.off.p.s-s)*c.dir;if(e<0)return pathAt(c.off.p,-e)}return lanePos(s,c.dir)}if(c.k==='p'){const d=c.d+dd;if(d>c.path.n&&c.path.join)return lanePos(c.path.join.s+c.path.join.dir*(d-c.path.n),c.path.join.dir);return pathAt(c.path,d)}return P(c.s+dd,CX+c.u,0)}
function place(c){const a=ahead(c,1.2),b=ahead(c,-1.2);if(c.k==='p'&&c.d<1.3){const q=pathAt(c.path,0),w=pathAt(c.path,2.4);c.p=pathAt(c.path,c.d);c.hx=w[0]-q[0];c.hz=w[2]-q[2]}else if(c.k==='m'&&c.hd){c.hd-=.05}
  if(!(c.k==='p'&&c.d<1.3)){c.p=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];c.hx=a[0]-b[0];c.hz=a[2]-b[2]}if(c.k==='e'){const f=fr(c.s);c.p=P(c.s,CX+c.u,0);c.hx=f.n+f.c*-c.yaw;c.hz=-f.c+f.n*-c.yaw}const l=Math.hypot(c.hx,c.hz)||1;c.n=c.hx/l;c.c=-c.hz/l}
function obstacles(){const O=[];for(const c of T.cars)for(const d of[-c.L*.33,0,c.L*.33])O.push([c.p[0]+c.n*d,c.p[2]-c.c*d,1,c]);for(const p of T.peds)if(p.p&&!p.safe)O.push([p.p[0],p.p[2],.4,p]);
  const tr=(s,off,dir,ref)=>{for(let d=.6;d<LEN;d+=2.4){const q=P(clamp(s-dir*d,0,W.N),off,0);O.push([q[0],q[2],1.25,ref])}};tr(G.s,0,1,'own');for(const o of T.opp)if(!o.hid)for(let d=.6;d<LEN;d+=2.4){const q=oF(o,o.s+d);O.push([q.x,q.z,1.25,o])}return O}
function carStep(c,dt,O){const near=O.filter(o=>o[3]!==c&&(o[0]-c.p[0])**2+(o[1]-c.p[2])**2<1500&&!(c.gh>0&&(o[3].L||c.frei>0)));let gap=99,by=null;const L=c.L/2,max=Math.min(34,L+c.v*1.7+8);
  for(let d=L+1;d<max&&!by;d+=1.2){const q=ahead(c,d);for(const o of near)if((o[0]-q[0])**2+(o[1]-q[2])**2<(o[2]+.85)**2){gap=d-L-1;by=o[3];break}}
  let lim=13.9*c.vm;const stopAt=d=>{if(d>-1.2&&d<gap&&(c.v*c.v/(2*5)<d+1.5||d<3))gap=Math.max(0,d)};
  if(c.k==='m'){lim=Math.min(lim,at(W.V,c.s)/3.6*c.vm,at(W.V,clamp(c.s+c.dir*12,0,W.N))/3.6*c.vm*1.1);if(c.x&&(c.x.sc-c.s)*c.dir<3){c.x=null}if(!c.x)plan(c);const x=c.x;if(x&&!c.dead){const line=c.dir>0?x.s0-1.3:x.s1+1.3,d=(line-c.s)*c.dir-L;if(x.ph!=='main')stopAt(d);
      // Wo die Fahrspur auf das Gleis führt, hat die Bahn Vorfahrt
      else if(c.dir>0&&!c.off&&!x.zA.Z.ge&&x.zB.Z.ge&&G.s-LEN<x.s1+7&&(G.v>1?G.s>c.s-40-G.v*4:G.s>x.s0-14&&!G.door))stopAt(d);
      if(c.off){const e=(c.off.p.s-c.s)*c.dir;if(e<22)lim=Math.min(lim,Math.max(5,Math.sqrt(27+3*Math.max(0,e))));
        if(c.off.left&&e<14&&e>-1){let ok=true;for(const o of T.cars)if(o.k==='m'&&o.dir===-c.dir&&(!o.off||o.x!==x)){const q=(o.s-x.sc)*c.dir;if(q>-6&&q<34&&(o.v>1||q<9))ok=false}
          const eilig=c.risk&&!c.stall,tw=eilig?2.4:5.2,dT=x.s0-G.s;if(!ZN[x.zA.z].ge||c.dir<0)if(G.s>x.s0-4&&G.s-LEN<x.s1||dT>0&&dT<Math.max(9,G.v*tw,eilig?0:T.bw+5)&&(G.v>1||dT<6))ok=false;if(!(c.dir<0&&ZN[x.zB.z].ge))for(const o of T.haupt){if(o.bx===x&&o.br&&o.br.konf&&x.bel!==o&&o.v<.5)continue;const q=o.s-x.s1;if(q>0&&q<Math.max(10,o.v*5)&&(o.v>1||q<8)||q<=0&&o.s+LEN>x.s0)ok=false}if(!ok)stopAt(Math.max(.05,e-L+1.5))}
        if(e<=0){c.k='p';c.path=c.off.p;c.d=-e;c.left=c.off.left;c.off=null;c.x=x}}}}
  else if(c.k==='p'){for(const[a,b,v]of c.path.lim)if(c.d+L>a-4&&c.d<b)lim=Math.min(lim,v);else if(c.d<a)lim=Math.min(lim,Math.sqrt(v*v+4*(a-c.d)));lim=Math.min(lim,9.5);for(const t of c.path.stops){const d=t.d-c.d-L;if(t.x.ph!=='cross'||t.x.tt>t.x.dur-1&&d>5)stopAt(d)}
    // nicht mehr knapp vor der Bahn auf das Gleis rollen
    if(G.v>1&&!(c.stall>0)&&(c.p[0]-G.px)**2+(c.p[2]-G.pz)**2<4900){const q=ahead(c,L+3.5),w=(q[0]-G.px)*G.fx+(q[2]-G.pz)*G.fz;if(w>-LEN&&w<Math.max(G.v*4.2+5,T.bw+4)&&T.near(q)<1.6&&T.near(c.p)>1.7){lim=0;gap=0}}
    if(c.stall>0){const q=T.near(c.p);if(q<1.4||c.sd){c.sd=1;c.stall-=dt;lim=0}}
    if(c.d>=c.path.n){if(c.path.join){const j=c.path.join;c.k='m';c.dir=j.dir;c.s=j.s+j.dir*(c.d-c.path.n);c.path=null;c.x=null;c.off=null}else c.dead=1}}
  else if(c.k==='e'){lim=2.6;if(c.st===0){if(G.s>c.s-Math.max(c.at,T.bw+34)){c.st=1}else lim=0}else if(c.st===1){lim=c.v<.1&&T.tail(c)?0:2;if(c.u<3.75){c.st=2;c.w=rand(9,14)}}else if(c.st===2){c.w-=dt;lim=0;if(c.w<=0&&(G.v<.5||G.s<c.s-T.bw-34||G.s-LEN>c.s+4))c.st=3}
    if(c.st===1||c.st===3){gap=99}else gap=0;const mv=c.v*dt;if(c.st!==2&&c.st)c.u=Math.max(1.55,c.u-mv*.34);c.yaw=c.st===0?0:clamp((c.u-1.55)*.5,0,.3);if(c.st===3&&c.u<1.56){c.k='m';c.dir=1;c.x=null;c.ev=0;c.vm=1.05}}
  if(c.crash>0){c.crash-=dt;lim=0;gap=0;if(c.crash<=0)c.dead=1}
  // Verklemmte Autos lösen sich nach einer Weile
  if(c.v<.2&&by&&by.L&&by.v<.2){c.w2=(c.w2||0)+dt;if(c.w2>14){c.gh=3;c.w2=0}}else c.w2=0;if(c.gh>0)c.gh-=dt;
  // Steht ein Auto lange einer Bahn im Weg, räumt es das Gleis; hilft das nicht, verschwindet es
  if(c.v<.2&&c.weg>0&&!c.stall&&c.k!=='e'){c.bl=(c.bl||0)+dt;if(c.bl>16&&!(c.frei>0)){c.frei=c.gh=5}if(c.bl>40)c.dead=1}else if(!c.weg)c.bl=0;c.weg=Math.max(0,(c.weg||0)-dt);if(c.frei>0){c.frei-=dt;lim=Math.max(3,Math.min(6,lim));gap=Math.max(gap,6)}
  const vt=Math.min(lim,Math.sqrt(2*2.4*Math.max(0,gap-1.3)));c.br=vt<c.v-.3||c.v<.3;c.v+=clamp(vt-c.v,-6.5*dt,2.1*dt);if(c.v<.02)c.v=0;const m=c.v*dt;if(c.k==='m'||c.k==='e')c.s+=m*(c.k==='e'?1:c.dir);else c.d+=m;c.by=by;place(c)}
/* Fußgänger. Alle leben in Streckenkoordinaten (s, x) */
const yOf=(s,x)=>{const u=Math.abs(x-CX),z=W.zi[clamp(Math.round(s),0,W.N)],n=z?W.zo[z-1].z:'';if(n==='park'||n==='ende')return 0;for(const q of W.st)if(s>q.es&&s<q.ee&&u>2.85&&u<5.8)return .26;return u>Q('KB',s,x>CX?1:-1)?gh(n):0};
const ped=o=>({m:Math.random()*FOLK.length|0,z:rand(.92,1.06),o:Math.random()*4,v:rand(1.05,1.6),h:0,...o});
/* Gehwege gibt es nur zwischen Betriebshof und Wendeschleife (wa bis wb), in Wald und Feld nur auf einer Seite */
const gehweg=(s,sd)=>{if(s>W.wb||s<W.wa)return false;const z=W.zi[clamp(Math.round(s),0,W.N)],v=z?W.zo[z-1].v:'';return!(z&&W.zo[z-1].z==='park'&&(v==='wald'||v==='feld'))||sd===(W.base?-1:1)};
function walker(s){const z=W.zi[clamp(Math.round(s),0,W.N)],sd=Math.random()<.5?1:-1;if(!z||!gehweg(s,sd))return null;return ped({k:'w',s,sd,dir:Math.random()<.5?1:-1,q:Math.random()})}
const walkU=p=>{const s=p.s,z=W.zi[clamp(Math.round(s),0,W.N)],n=z?W.zo[z-1].z:'';if(n==='park'||n==='ende')return 9.9+p.q*2;const k=Q('KB',s,p.sd)+.9,w=Math.max(k+.2,Q('SW',s)-(n==='alt'||n==='fuzo'||n==='allee'?1.9:.6));let u=mix(k,Math.max(k,w),p.q);for(const q of W.st)if(s>q.es-3&&s<q.ee+3&&u<6.1&&ZN[q.z].SW>8)u=6.1;return u};
function pedStep(p,dt){const s0=p.s,x0=p.x;let v=p.v;const ttc=(p.s-G.s)/Math.max(.4,G.v),own=p.s>G.s-1&&p.s<G.s+60;
  if(p.k==='w'){p.s+=p.dir*v*dt;if(!gehweg(p.s,p.sd)&&gehweg(s0,p.sd)){p.s=s0;p.dir=-p.dir}const u=walkU(p),x=ux(p.sd,u);p.x=p.x===undefined?x:p.x+clamp(x-p.x,-1.4*dt,1.4*dt)}
  else{ // quert die Straße von x = a nach b
    const g=p.x>1.35?1:p.x<-GA-1.35?-1:0,to=Math.sign(p.b-p.a);if(p.st===0){p.w-=dt;v=0;const ok=p.x2?p.x2.ph==='cross'&&p.x2.tt<3.5:p.w<=0&&(ttc>6.5||ttc<-LEN/Math.max(.4,G.v)-1||G.v<.3&&!own)&&!T.haupt.some(o=>o.s-p.s>-LEN-2&&o.s-p.s<Math.max(12,o.v*6))||p.w<=0&&p.risk&&ttc>3.2;if(ok&&!(p.hold>0)){p.st=1;v=p.v}}
    else{if(p.hurry>0){v*=1.9;p.hurry-=dt}else if(p.x2&&p.x2.ph!=='cross')v*=1.6;
      // vor dem Gleis stehen bleiben, wenn die Bahn kommt
      const e=to>0?-1.75-p.x:p.x-1.75,eo=to>0?-GA-1.75-p.x:p.x+GA-1.75,occ=G.s>p.s-1&&G.s-LEN<p.s+1;if(e>0&&e<.7&&(occ||ttc>0&&ttc<(p.risk?1.6:3.4)&&G.v>.4))v=0;for(const o of T.haupt)if(eo>0&&eo<.7&&(o.s<p.s+1&&o.s+LEN>p.s-1||o.s-p.s>0&&o.s-p.s<Math.max(4,o.v*3.4)))v=0}
    // Sprung zur Seite
    const f=p.s-G.s;if(p.x>-1.65&&p.x<1.65&&f>-1&&f<G.v*1.15+1.5&&G.v>1.4){if(!p.jump){p.jump=1;if(G.v>4.5&&G.t-G.kl>4&&!G.zb&&G.n>-4){pen(8,'Fußgänger gefährdet');say('Ein Fußgänger musste zur Seite springen. Früher klingeln oder bremsen!','bad',5)}}p.x+=(p.x>=0||p.x>-.4&&to>0?1:-1)*Math.max(4.4,(1.75-Math.abs(p.x))*G.v/Math.max(.5,f+1))*dt;v=0;p.jv=1}else{p.jv=0;if(v)p.x+=to*v*dt}
    if(p.hold>0)p.hold-=dt;if((p.x-p.b)*to>=0){p.k='w';p.sd=Math.sign(p.b-CX)||1;p.dir=Math.random()<.5?1:-1;p.q=Math.random()}}
  const ds=p.s-s0,dx=p.x-(x0===undefined?p.x:x0);p.mv=Math.hypot(ds,dx)/dt;p.vv=p.jv?3:p.mv>.15?p.v:0;const f=fr(p.s);if(p.mv>.15){const h=Math.atan2(dx,ds)+Math.atan2(f.n,f.c);let d=h-p.h;d-=Math.round(d/6.2832)*6.2832;p.h+=d*Math.min(1,dt*7)}else if(p.k!=='w'){const h=Math.atan2(p.b-p.a,0)+Math.atan2(f.n,f.c);p.h=h}
  p.y=(p.y??0)+(yOf(p.s,p.x)-(p.y??0))*Math.min(1,dt*9);p.p=pt(f,p.x,p.y);p.safe=p.k==='w'&&Math.abs(p.x-CX)<Q('SW',p.s)+.5&&!W.xs.some(x=>Math.abs(p.s-x.sc)<8)}
/* Gegenzüge: halten an jeder Haltestelle und vor roten Signalen */
function putOpp(o,s){o.a=o.v=o.w=0;o.at=o.tg=o.br=null;o.li=pick(linienBei(Math.min(s,W.so-4)));const e=W.so-4;if(s>e){o.hid=1;o.s=s;o.wait=(s-e)/9}else{o.hid=0;o.s=s;o.v=7;const q=W.st.find(q=>s>q.es-3&&s<q.ee+LEN);if(q)o.s=q.es-6}}
function oppStep(o,dt,O){const e=W.so-4;if(!o.hid&&!o.br&&o.li!==LINIE.id)for(const x of W.xs)if(x.br)for(const b of x.br)if(b.typ==='ein'&&b.ids.includes(o.li)&&o.s>b.opp.s&&o.s-b.opp.s<150){o.br=brDat(x,b);o.bx=x;if(o.tg&&o.tg.es<b.opp.s)o.tg=null}
  const br=o.br,tp=br?br.opp.s:0,aus=!!br&&br.typ==='aus',ein=!!br&&!aus,bx=o.bx;
  if(aus&&o.s+LEN<tp){o.br=null;return}if(ein&&tp-o.s>br.opp.n-4){o.hid=1;o.wait=25;if(o.z)o.dead=1;else{o.br=null;o.s=e;o.li=LINIE.id}return}
if(o.hid){o.wait-=dt;if(o.wait<=0){if(Math.abs(G.s-e)>420&&!T.opp.some(z=>z!==o&&!z.hid&&z.s>e-150)){o.hid=0;o.s=e;o.v=6;o.w=0;o.tg=null;o.li=pick(linienBei(e))}else o.wait=3}return}
  if(o.w>0){o.w-=dt;if(o.w<=0)o.at=null;return}if(!o.tg||o.tg.es+2>o.s+.5){let b=null;for(const q of W.st)if(q.es+2<o.s-.6&&(!br||(aus?q.es<tp-6:q.es>tp-6))&&(!b||q.es>b.es))b=q;o.tg=b||{es:ein?tp-br.opp.n-90:W.oe,end:1}}
  let d=o.s-(o.tg.es+2),gap=1e9,lim=99;const os=o.s-(o.tg.es+2);for(const z of T.haupt)if(z!==o&&z.s<o.s&&!auf(o)&&!(ein&&z.s<tp-14))gap=Math.min(gap,o.s-z.s-LEN-9);for(let s=o.s-22;s<o.s+LEN;s+=5)lim=Math.min(lim,br&&(aus?s>tp-3:s<tp+3)?18:W.V[clamp(s|0,0,W.N)]);
  // Haltlinie an der Verzweigung
  if(br){const q=aus?o.s-tp-br.hl:o.s-bx.s1-1.2;if(q>-.6){const go=br.konf?bx.bel===o&&bx.bt>2:bx.ph==='main'&&(ein||!T.haupt.some(z=>z.s+LEN>bx.s0-6&&z.s<bx.s1+(z.v>1?90:4)));if(!go){gap=Math.min(gap,Math.max(0,q));if(q<4&&br.konf)bx.wtr=o}}}
  for(const x of W.xs){if(br&&(aus?x.sc>bx.sc-1:x.sc<bx.sc+1))continue;const q=o.s-x.s1-1.2;if(q>-.6&&x.ph!=='main'&&(o.v*o.v/2.6<q+2||q<4))gap=Math.min(gap,Math.max(0,q))}
  for(let k=1;k<Math.min(34,o.v*2.4+8);k+=1.5){const q=oF(o,o.s-k);const hit=O.find(b=>b[3]!=='own'&&!b[3].at0&&b[3]!==o&&b[2]<1.2&&(b[0]-q.x)**2+(b[1]-q.z)**2<(b[2]+1.2)**2);if(hit){if(hit[3].L&&o.v<.3)hit[3].weg=.6;gap=Math.min(gap,k-2.5);break}}
  const dd=Math.min(d,gap),vt=Math.min(lim/3.6*.93,Math.sqrt(1.7*Math.max(0,dd-.05))),aT=clamp((vt-o.v)/.4,-1.7,1);o.a+=clamp(aT-o.a,-3*dt,1.4*dt);o.v=Math.max(0,o.v+o.a*dt);if(gap<.3)o.v=Math.max(0,o.v-3*dt);if(d>.1&&gap>1)o.v=Math.max(o.v,Math.min(.25,o.v+.3*dt));o.s-=o.v*dt;
  if(os<=.05||os<.6&&o.v<.12){o.v=o.a=0;o.at=o.tg.end?null:o.tg;o.w=o.tg.end?1e9:15;o.tg=null}}

/* ───── Steuerung ───── */
function traffic(){const K=DICHTE[opt.ver];T={cars:[],peds:[],opp:[],ob:999,tick:0,K};for(const x of W.xs){x.ph=Math.random()<.6?'main':'cross';x.tt=0;x.dur=rand(6,20);x.sp=rand(1,5)}
  T.near=p=>{const f=fr(G.s);let b=99;for(let s=Math.max(0,G.s-20);s<Math.min(W.N,G.s+320);s+=4){const q=P(s,0,0);b=Math.min(b,Math.hypot(q[0]-p[0],q[2]-p[2]))}return Math.max(0,b-1)};
  T.tail=()=>false;for(const c of W.parked)(c.o||c).off=0;
  for(let s=G.s+60;s<G.s+420;s+=rand(26,46)/K)for(const dir of[1,-1])if(W.auto(s)&&Math.random()<.8&&!W.xs.some(x=>Math.abs(x.sc-s)<24)){const c=newCar({k:'m',dir,s:s+rand(0,8)});c.v=6;place(c);T.cars.push(c)}
  for(let i=0;i<3;i++){const o={};putOpp(o,G.s+300+i*rand(560,760));T.opp.push(o)}for(const x of W.xs){x.bel=x.wtr=null;x.zt=0}haupt();
  // Überraschungen: ausparkende Autos in Straßen, die sich Bahn und Autos teilen
  T.ev=[];const L=W.parked.filter(c=>c.dir===1&&c.s2);for(const z of W.zo)if(ZN[z.z].ge&&z.z!=='brue'){const l=L.filter(c=>c.s2>z.s0+45&&c.s2<z.s1-45);if(l.length&&Math.random()<.45+.3*opt.ver){const c=pick(l);(c.o||c).off=1;T.ev.push(newCar({k:'e',s:c.s2,u:4.72,yaw:0,st:0,at:rand(48,75),m:c.m,f:c.f,ev:1}));const e=T.ev[T.ev.length-1];e.L=AUTO[c.m].L;place(e)}}}
function trafficStep(dt){
  // Bremsweg mit voller Betriebsbremse samt Schrecksekunde, im Gefälle länger
  let gr=0;for(let d=0;d<100;d+=20)gr=Math.min(gr,(at(W.Y,Math.min(W.N,G.s+d+20))-at(W.Y,G.s+d))/20);T.bw=G.v*G.v/2/Math.max(.45,1+9.3*gr)+G.v*1.2;
  T.tick++;T.opp=T.opp.filter(o=>!o.dead);haupt();for(const x of W.xs)if(Math.abs(x.sc-G.s)<700)lights1(x,dt);const O=T.O=obstacles(),K=T.K;for(const e of T.ev)if(e.s-G.s<260&&!e.in){e.in=1;T.cars.push(e)}
  for(const c of T.cars)carStep(c,dt,O);for(const o of T.opp)oppStep(o,dt,O);for(const p of T.peds)pedStep(p,dt);
  // Hindernis auf dem eigenen Gleis
  {let b=999;const n=O.filter(o=>o[3]!=='own'&&(o[3].L||o[3].k&&o[3].k!=='w')&&(o[0]-G.px)**2+(o[1]-G.pz)**2<21000);const mx=Math.min(135,T.bw+30);for(let d=0;d<mx&&b===999;d+=1.2){const q=P(Math.min(W.N,G.s+d),0,0);for(const o of n)if((o[0]-q[0])**2+(o[1]-q[2])**2<(o[2]+1.18)**2){b=d;T.obj=o[3];break}}T.ob=b;if(b<14&&G.v<.3&&!G.door&&T.obj&&T.obj.L)T.obj.weg=.6;
   if(b<=1.3&&T.obj.L&&G.v>0){const c=T.obj,rel=G.v-Math.max(0,c.v*(c.n*G.fx-c.c*G.fz*-1>0?1:0)*.9);if(G.v>1.2&&rel>1&&!c.crash){c.crash=7;c.v=0;G.v*=.35;G.jolt=1;snd.crash();force('Zusammenstoß mit einem Auto',40)}else if(!c.crash){G.v=Math.min(G.v,c.v)}else G.v=0}}
  // Nachschub
  const s=G.s,far=s+Math.min(430,W.sight[clamp((s+40)|0,0,W.N)]+70);T.cars=T.cars.filter(c=>{if(c.dead)return false;const q=(c.p[0]-G.px)**2+(c.p[2]-G.pz)**2;if(c.k==='m'&&(c.s<s-150||c.s>s+480))return false;return q<520*520||c.k==='e'});
  if(T.tick%15===0){const cnt=d=>T.cars.filter(c=>c.k==='m'&&c.dir===d&&c.s>s).length,add=(q,dir)=>{if(q<W.ca||q>W.cb||!W.auto(q)||W.xs.some(x=>Math.abs(x.sc-q)<22)||T.cars.some(c=>c.k==='m'&&Math.abs(c.s-q)<16)||T.haupt.some(o=>q>o.s-14&&q<o.s+LEN+14)||Math.abs(q-s+LEN/2)<LEN/2+14)return;const c=newCar({k:'m',dir,s:q});c.v=8;place(c);T.cars.push(c)};
   if(cnt(-1)<8*K)add(far-rand(0,30),-1);if(cnt(1)<7*K)add(far-rand(0,60),1);if(T.cars.filter(c=>c.k==='m'&&c.dir===1&&c.s<s).length<2*K&&!ZN[W.zo[(W.zi[s|0]||1)-1].z].ge)add(s-110,1);
   for(const x of W.xs){if(x.sc<s-90||x.sc>s+330)continue;x.sp-=.5;if(x.sp>0||T.cars.length>30*K+6||T.cars.filter(c=>c.k==='p'&&(c.p[0]-x.p[0])**2+(c.p[2]-x.p[2])**2<12000).length>4)continue;x.sp=rand(4,9)/K;const m=pick(x.arms);if(T.cars.some(c=>c.k==='p'&&Math.hypot(c.p[0]-armP(m,m.len-6,0)[0],c.p[2]-armP(m,m.len-6,0)[2])<11))continue;const M=x.arms.find(a=>a!==m),op=[];if(M)op.push([0,M],[0,M]);for(const dir of[1,-1])if(laneOk(dir>0?x.s1+6:x.s0-6)&&!(x.t&&m.k===(dir>0?'vor':'rück')))op.push([dir]);if(!op.length)continue;const[dir,m2]=pick(op),c=newCar({k:'p',path:inPath(x,m,dir,m2),d:1});c.v=6;place(c);T.cars.push(c)}
   // Bahnen anderer Linien, die an der nächsten Verzweigung dazukommen
   for(const x of W.xs)if(x.br&&!x.zt&&x.s0-s<460&&x.s0-s>190){x.zt=1;for(const b of x.br)if(b.typ==='aus'&&Math.random()<.85){brDat(x,b);T.opp.push({z:1,hid:0,li:pick(b.ids),br:b,bx:x,s:b.opp.s+b.opp.n-LEN-3,v:5,a:0,w:0,at:null,tg:null})}}
   // Linksabbieger, die auf den Gleisen hängen bleiben
   for(const c of T.cars)if(c.off&&c.off.left&&c.risk===undefined){c.risk=Math.random()<.35;if(Math.random()<.4&&c.x.sc>s+30&&c.x.sc<s+260)c.stall=rand(3,8)}
   // Fußgänger
   T.peds=T.peds.filter(p=>p.s>s-45&&p.s<s+210);const z=W.zi[clamp((s+60)|0,0,W.N)],fz=z&&W.zo[z-1].z==='fuzo',want=(fz?44:26)*(.6+.4*K)*(opt.gr===1?.6:opt.gr===2?1.35:1)*(wet>1?.6:1)*clamp((Math.min(W.wb,s+200)-Math.max(W.wa,s-20))/220,0,1);for(let i=0;i<2&&T.peds.filter(p=>p.k==='w').length<want;i++){const p=walker(T.warm?s+rand(150,205):s+rand(-20,200));if(p)T.peds.push(p)}if(T.peds.length>want*.8)T.warm=1;
   for(const x of W.xs)if(x.sc>s-10&&x.sc<s+190&&x.ph!=='cross'&&!x.pq){x.pq=1;const n=Math.round(rand(0,3.4*K));for(let i=0;i<n;i++)for(const q of[x.zA.z==='hof'?x.s1-3:x.zB.z==='hof'?x.s0+3:Math.random()<.5?x.s0+3:x.s1-3]){const sd=Math.random()<.5?1:-1,a=ux(sd,Q('KB',q,sd)+.7+rand(0,.5));T.peds.push(ped({k:'x',st:0,w:0,s:q+rand(-1.1,1.1),a,b:ux(-sd,Q('KB',q,-sd)+1),x:a,x2:x}))}}else if(x.ph==='cross'&&x.tt>5)x.pq=0;
   if(Math.random()<(fz?.55:.05)*(.5+.5*K)){const q=s+rand(fz?45:70,170),zi=W.zi[clamp(q|0,0,W.N)],n=zi?W.zo[zi-1].z:'';if((n==='fuzo'||n==='alt'||n==='vor')&&!W.xs.some(x=>Math.abs(x.sc-q)<17)){const sd=Math.random()<.5?1:-1,e=n==='fuzo'?4.8:Q('KB',q,1)+.7;T.peds.push(ped({k:'x',st:0,w:rand(0,3),s:q,a:ux(sd,e),b:ux(-sd,e),x:ux(sd,e),risk:Math.random()<.16}))}}}}
function bell(){if(!G||paused)return;G.kl=G.t;snd.bell();for(const c of T.cars){const d=Math.hypot(c.p[0]-G.px,c.p[2]-G.pz);if(d>58)continue;if(c.stall>0&&c.sd)c.stall=Math.min(c.stall,rand(.5,1.6));if(c.k==='e'&&c.st===2)c.w=Math.min(c.w,rand(.5,1.5))}for(const p of T.peds)if(p.k==='x'&&p.s>G.s-1&&p.s<G.s+50){if(p.st===0)p.hold=5;else p.hurry=3}}
