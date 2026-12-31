'use strict';
/* ───── Nachladen der Welt rund um die Kamera, in Häppchen je Bild ───── */
const SICHT=()=>[850,1150,1500][stufe()];
const AB=new Map(),KA=new Map();let arbeit=null;
function*abschnitt(c,i,A){const a=i*SEG,b=Math.min(c.N,a+SEG),o=ort(c,(a+b)/2);const S=new Sammler(...o);yield*gleise(S,c,a,b);yield*leitung(S,c,a,b);yield*bauwerke(S,c,a,b);laermschutz(S,c,a,b);if(c.id==='D'&&b===c.N)prellbock(S,A.pb=new T3.Group(),c,c.N-3.2,1);A.add(S.bau());if(A.pb){A.pb.position.set(...o);A.add(A.pb)}yield;yield*signalbau(c,a,b,A);if(c.id!=='F'){yield*querbau(c,a,b,A);yield*bahnhofbau(c,a,b,A);yield*umland(plan3(c,i),A)}}
function wunsch(x,z){const R=SICHT(),L=[];for(const id of TI){const c=TRS[id];for(let i=0;i*SEG<c.N;i++){const s=Math.min(c.N,i*SEG+SEG/2),d=Math.hypot(c.X[s]-x,c.Z[s]-z);if(d<R+120)L.push([d,'A',c.id+i,c,i])}}
  const n=Math.ceil(R/KG)+1,X=Math.floor(x/KG),Z=Math.floor(z/KG);for(let i=X-n;i<=X+n;i++)for(let j=Z-n;j<=Z+n;j++){const mx=(i+.5)*KG,mz=(j+.5)*KG,d=Math.hypot(mx-x,mz-z);if(d>R+180)continue;let f=0;if(d<R*.8){const q=naechste(mx,mz);if(q&&Math.abs(q[2])<215)f=1}L.push([d*.8+(f?0:200),'K',i+'|'+j,f,i,j])}return L.sort((a,b)=>a[0]-b[0])}
let wx=1e9,wz=1e9,wl=[],wt=0;
function laden(x,z,ms=5,alles=false){if(Math.hypot(x-wx,z-wz)>40||alles){wx=x;wz=z;wl=wunsch(x,z);const g=new Set(wl.map(w=>w[1]+w[2]));for(const[k,a]of AB)if(!g.has('A'+k)&&(!arbeit||arbeit.k!==k)){weg3(a);AB.delete(k)}for(const[k,a]of KA)if(!g.has('K'+k)&&(!arbeit||arbeit.k!==k)){a.frei();KA.delete(k)}FR.value=Math.max(0,SICHT()-330)}
  const t0=performance.now();for(;;){if(!arbeit){let w=null;for(const q of wl){if(q[1]==='A'){if(!AB.has(q[2])){w=q;break}}else{const k=KA.get(q[2]);if(!k||k.fein<q[3]){w=q;break}}}if(!w)return true;
      if(w[1]==='A'){const A=new T3.Group();A.mitte=ort(w[3],Math.min(w[3].N,w[4]*SEG+SEG/2));A.visible=false;welt.add(A);AB.set(w[2],A);arbeit={k:w[2],g:abschnitt(w[3],w[4],A),fertig(){A.visible=true;A.fertig=1;lod(A)}}}
      else{const alt=KA.get(w[2]),K=new Kachel(w[4],w[5],w[3]);KA.set(w[2],K);arbeit={k:w[2],g:K.bau(),fertig(){alt?.frei()}}}}
    const r=arbeit.g.next();if(r.done){arbeit.fertig();arbeit=null}if(!alles&&performance.now()-t0>ms)return false}}
const lod=A=>{if(!A.nahG)return;const d=Math.hypot(A.mitte[0]-kam.position.x,A.mitte[2]-kam.position.z),n=d<[190,300,420][stufe()];A.nahG.visible=n;A.fernG.visible=!n;if(A.nahA){const m=d<[125,135,330][stufe()];A.nahA.visible=m;A.fernA.visible=!m}};
/* Tunnel und Lampen für die Werkstoffe */
function umfeld(x,y,z){let b=null,bd=1e9;for(const c of[TRS.M])for(const t of c.o.t)for(const s of[t[0],(t[0]+t[1])/2,t[1]]){const d=Math.hypot(c.X[s]-x,c.Z[s]-z);if(d<bd){bd=d;b=[c,t]}}
  if(bd<1500){const[c,[a,e]]=b,q=naechste(x,z,true),m=q&&q[0]===c?clamp(q[1],a,e):Math.hypot(c.X[a]-x,c.Z[a]-z)<Math.hypot(c.X[e]-x,c.Z[e]-z)?a:e,st=Math.min((e-a)/(TN-1),62),u0=clamp(m-st*(TN-1)/2,a,Math.max(a,e-st*(TN-1)));for(let i=0;i<TN;i++){const s=Math.min(e,u0+st*i),o=ort(c,s);U.tP.value[i].set(o[0],o[1],o[2],Math.min(sst(0,34,s-a),sst(0,34,e-s)))}U.tN.value=TN}else U.tN.value=0}
function imTunnel(x,y,z){let m=0;const n=U.tN.value,P=U.tP.value;for(let i=0;i<n-1;i++){const a=P[i],b=P[i+1],u=b.x-a.x,v=b.z-a.z,t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1),0,1);if(Math.hypot(x-a.x-u*t,z-a.z-v*t)<13.5&&y<mix(a.y,b.y,t)+8.2)m=Math.max(m,mix(a.w,b.w,t))}return m}
