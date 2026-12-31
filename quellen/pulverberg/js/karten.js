'use strict';
/* ───────── Berge ─────────
   Jede Karte entsteht aus Tälern und Graten: Ein Punkt liegt immer auf einem Hang zwischen beiden.
   So führt fast jeder Hang ins Tal zurück, und die Steilheit lässt sich gezielt einstellen.
   Koordinaten der Vorlagen sind Anteile der Kartenbreite, y wächst nach Süden (zum Tal) */
const FORM={
 kessel:{n:'Talkessel',d:'Dorf in der Mitte, Hänge rundherum'},
 gipfel:{n:'Großer Gipfel',d:'Ein Hauptberg mit langen Abfahrten'},
 kette:{n:'Bergkette',d:'Viele Gipfel nebeneinander, ein Tal davor'},
 zwei:{n:'Zwei Täler',d:'Hinter dem Grat liegt ein zweites Tal'},
 fjord:{n:'Fjord',d:'Steile Berge direkt am Meer'}};
const ART=[{n:'Sanft',st:.74,mx:1.8,rau:.65},{n:'Gemischt',st:.95,mx:2.3,rau:1},{n:'Schroff',st:1.2,mx:2.8,rau:1.35}];
const WALD=[{n:'Wenig',o:-.1},{n:'Normal',o:.02},{n:'Viel',o:.14}],SEEN=[{n:'Keine'},{n:'Einige'},{n:'Viele'}];
const GROSS=[[72,'Klein'],[104,'Kompakt'],[144,'Mittel'],[192,'Groß'],[240,'Riesig']];
/* Kartencode zum Weitergeben, zum Beispiel K3-111-4F2Z */
const codeVon=g=>`${Object.keys(FORM).indexOf(g.f)+1}${GROSS.findIndex(x=>x[0]===g.n)+1}-${g.c}${g.w}${g.l}-${g.s.toString(36).toUpperCase()}`;
function vonCode(t){const m=/^\s*([1-5])([1-5])-([0-2])([0-2])([0-2])-([0-9a-z]{1,6})\s*$/i.exec(t||'');return m?{v:2,f:Object.keys(FORM)[m[1]-1],n:GROSS[m[2]-1][0],c:+m[3],w:+m[4],l:+m[5],s:parseInt(m[6],36)}:null}
function vorlage(f,r){const j=(a=.05)=>(r()-.5)*2*a,P=[];let d,V,R,k=5;const g=()=>.62+r()*.25;
  if(f==='kessel'){d=[.5+j(.04),.56];V=[[d,[.5+j(),.8],[.48+j(.08),1.03]]];const n=8,L=[];for(let i=0;i<=n;i++){const a=(125+i*290/n)*Math.PI/180,q=.485+j(.03);L.push([.5+Math.cos(a)*q,.5+Math.sin(a)*q,i%3===1?1:g()])}R=[L];k=6}
  else if(f==='gipfel'){d=[.5+j(.1),.89];V=[[[-.03,.99],[.24,.955+j(.015)],[d[0],.925],[.76,.955+j(.015)],[1.03,1]]];const x=.5+j(.08);R=[[[-.03,.40+j()*.5,.5],[.2,.2+j(),.7],[x,.08,1],[.8,.2+j(),.72],[1.03,.40+j()*.5,.52]]]}
  else if(f==='kette'){d=[.32+j(.08),.89];V=[[[-.03,.98],[d[0],.925],[.66,.95+j(.015)],[1.03,1]]];const L=[],n=6;for(let i=0;i<=n;i++)L.push([-.03+i*1.06/n,(i&1?.05:.1)+j(.035),i&1?.86+r()*.14:g()]);R=[L];k=6}
  else if(f==='zwei'){d=[.36+j(.08),.9];V=[[[-.03,.985],[d[0],.935],[.68,.965],[1.03,1]],[[1.03,.17,12],[.72,.2+j(.03),14],[.4,.18+j(.03),20],[.16,.17,30]]];R=[[[-.03,.42+j(.03),.78],[.22,.44+j(.04),1],[.46,.5+j(.03),.74],[.7,.45+j(.04),.96],[1.03,.52,.66]],[[-.03,-.06,.8],[.3,-.1,.95],[.65,-.08,.9],[1.03,-.1,.8]]];k=5}
  else{d=[.44+j(.08),.77];V=[[[-.03,.84],[.22,.84],[d[0],.8],[.72,.84],[1.03,.84]]];R=[[[-.03,.22+j(),.62],[.2,.08+j(.03),.95],[.42,.15+j(.04),.74],[.62,.05+j(.03),1],[.84,.14+j(.04),.78],[1.03,.2,.68]]]}
  if(r()<.5){const s=p=>{p[0]=1-p[0]};const L=new Set([d,...V.flat(),...R.flat()]);L.forEach(s)}
  return{d,V,R,k}}
/* Erzeugt Höhen, Wald und Seen. Reine Rechnung ohne Spielzustand, auch für die Vorschau im Menü */
function gelaende(g){const n=g.n,W=n+1,r=rng(g.s*7+13),A=ART[g.c],L=vorlage(g.f,r),sd=g.s%99991,I2=(x,y)=>y*W+x,meer=g.f==='fjord';
  for(let i=0;i<4;i++)r();
  const seg=P=>{const o=[];for(const q of P)for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];o.push([a[0]*n,a[1]*n,(b[0]-a[0])*n,(b[1]-a[1])*n,a[2]||0,(b[2]||0)-(a[2]||0)])}return o},V=seg(L.V),R=seg(L.R);
  const ab=(S,x,y)=>{let d=1e9,z=0,w=0;for(const s of S){const t=clamp(((x-s[0])*s[2]+(y-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]),0,1),e=Math.hypot(x-s[0]-s[2]*t,y-s[1]-s[3]*t),q=1/(e+1)**3;if(e<d)d=e;z+=(s[4]+s[5]*t)*q;w+=q}return[d,z/w]};
  // Rippen und Seitentäler wechseln sich vom Grat zum Tal ab
  const rip=[];L.R.forEach((P,ri)=>{const T=L.V[g.f==='zwei'&&ri?1:0],K=Math.max(3,Math.round(L.k*(n/144)**.35));for(let i=0;i<K*2;i++){const u=(i+.5+(r()-.5)*.5)/(K*2),f=(Q,u)=>{const q=u*(Q.length-1),a=Math.min(Q.length-2,q|0),t=q-a;return[lerp(Q[a][0],Q[a+1][0],t)*n,lerp(Q[a][1],Q[a+1][1],t)*n]},a=f(P,u),c=g.f==='kessel'?f([T[0],T[0]],0):f(T,a[0]/n<=0?0:clamp(lerp(u,(Math.abs(T[T.length-1][0]-P[P.length-1][0])<.5?u:1-u),1),0,1)),s=i&1?-1:1,l=s>0?.62+r()*.2:.8;{const w=(r()-.5)*.75,X=(c[0]-a[0])*l,Y=(c[1]-a[1])*l;rip.push({x:a[0],y:a[1],dx:X*Math.cos(w)-Y*Math.sin(w),dy:X*Math.sin(w)+Y*Math.cos(w),s:s*(.4+r()*.85),b:n*(.03+r()*.045)})}}});
  const kueste=x=>n*.86+(noise(x/24,3,sd+50)-.5)*n*.09+(noise(x/8,5,sd+51)-.5)*4;
  const h=new Float32Array(W*W),tt=new Float32Array(W*W),zt=new Float32Array(W*W),ex=Math.round(L.d[0]*n),ey=Math.round(L.d[1]*n),wk=n/9;
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const wx=x+(noise(x/wk,y/wk,sd+20)-.5)*wk*.9+(noise(x/7,y/7,sd+22)-.5)*3,wy=y+(noise(x/wk,y/wk,sd+21)-.5)*wk*.9+(noise(x/7,y/7,sd+23)-.5)*3;
    const[dv,vz]=ab(V,wx,wy),[dr,rh]=ab(R,wx,wy),t=dv/(dv+dr+.01);let m=0;for(const p of rip){const q=clamp(((wx-p.x)*p.dx+(wy-p.y)*p.dy)/(p.dx*p.dx+p.dy*p.dy),0,1),e=Math.hypot(wx-p.x-p.dx*q,wy-p.y-p.dy*q);m+=p.s*Math.exp(-e*e/p.b/p.b)*Math.min(1,q*5+.15)*Math.min(1,(1-q)*3)}
    tt[I2(x,y)]=t;h[I2(x,y)]=rh*(.42*t+.58*t**1.5)*(1+clamp(m,-1.1,1.1)*.23)*1000;zt[I2(x,y)]=vz}
  // auf die gewünschte Steilheit bringen
  {let s=0,k=0;for(let y=2;y<n-1;y++)for(let x=2;x<n-1;x++){const i=I2(x,y);if(tt[i]<.12)continue;s+=Math.hypot(h[i+1]-h[i-1],h[i+W]-h[i-W])/2;k++}const f=A.st/(s/k);
   for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const i=I2(x,y),t=tt[i],rg=(q,z)=>1-Math.abs(noise(x/q,y/q,sd+z)*2-1);h[i]=h[i]*f+3+zt[i]+A.rau*smooth(.12,.5,t)*((rg(20,3)-.55)*5+(rg(9,4)-.5)*2.6)+(noise(x/9,y/9,sd+5)-.5)*1.2*smooth(0,.2,t)}}
  {const N0=N;N=n;erode(h,{s:sd,ero:.28*A.rau});N=N0}
  // Dorf auf ebenem Grund, Meer davor
  const z0=h[I2(ex,ey)]=clamp(h[I2(ex,ey)],2.5,6);
  for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const i=I2(x,y),e=Math.hypot(Math.max(0,Math.abs(x-ex-1.5)-3),y-ey);let v=lerp(z0,h[i],smooth(6,17,e));if(meer){const d=kueste(x)-y;v=d<0?.2:Math.min(v,.5+d*.9+Math.max(0,d-5)*.5)}h[i]=v}
  // Mulden ohne Abfluss füllen: von Dorf, Meer und Kartenrand aus aufwärts
  const fuell=()=>{const D=new Uint8Array(W*W),Q=[],p=(z,i)=>{Q.push([z,i]);let k=Q.length-1;while(k){const o=k-1>>1;if(Q[o][0]<=Q[k][0])break;[Q[o],Q[k]]=[Q[k],Q[o]];k=o}},q=()=>{const a=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let c=2*k+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=Q[k][0])break;[Q[c],Q[k]]=[Q[k],Q[c]];k=c}}return a};
    const s=i=>{if(!D[i]){D[i]=1;p(h[i],i)}};s(I2(ex,ey));for(let k=0;k<=n;k++){s(k);s(n*W+k);s(k*W);s(k*W+n)}if(meer)for(let i=0;i<h.length;i++)if(h[i]<=.2)s(i);
    while(Q.length){const[z,i]=q(),x=i%W,y=i/W|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=x+a,Y=y+b;if(!a&&!b||X<0||Y<0||X>n||Y>n)continue;const j=I2(X,Y);if(D[j])continue;D[j]=1;h[j]=Math.max(h[j],z+.07*Math.hypot(a,b));p(h[j],j)}}};
  fuell();
  // Bergseen: an flachen Stellen, mit Ufer in Hanghöhe statt in einem Trichter
  const seen=[],zahl=[0,1+(n>150),2+Math.round(n/60)][g.l];{const C=[];for(let i=0;i<900;i++){const x=n*(.12+r()*.76),y=n*(.12+r()*.76),t=tt[I2(x|0,y|0)],R0=3+r()*(n>150?3.4:2);if(t<.2||t>.8||Math.hypot(x-ex,y-ey)<n*.17+8)continue;let a=1e9,b=0;for(let k=0;k<16;k++){const c=h[I2(clamp(Math.round(x+Math.cos(k*.3927)*(R0+1.6)),0,n),clamp(Math.round(y+Math.sin(k*.3927)*(R0+1.6)),0,n))];a=Math.min(a,c);b=Math.max(b,c)}C.push([(b-a)/R0,x,y,R0,a])}C.sort((a,b)=>a[0]-b[0]);for(const c of C){if(seen.length>=zahl||c[0]>2.2)break;if(seen.some(s=>Math.hypot(s.x-c[1],s.y-c[2])<n*.17))continue;seen.push({x:c[1],y:c[2],r:c[3],z:c[4]})}
   for(const s of seen)for(let y=Math.max(0,s.y-s.r-10|0);y<=Math.min(n,s.y+s.r+10);y++)for(let x=Math.max(0,s.x-s.r-10|0);x<=Math.min(n,s.x+s.r+10);x++){const i=I2(x,y),d=Math.hypot(x-s.x,y-s.y)+(noise(x/3,y/3,sd+60)-.5)*1.6-s.r;h[i]=h[i]>s.z?lerp(s.z,h[i],smooth(.6,8,d)):lerp(s.z,h[i],smooth(1.5,3.2,d))}}
  const N0=N;N=n;const I=Array.from(h);relax(I,A.mx);N=N0;for(let i=0;i<I.length;i++)I[i]=Math.round(Math.max(0,I[i])*100)/100;
  let hm=0,gi=0;for(let i=0;i<I.length;i++)if(I[i]>hm){hm=I[i];gi=i}
  const T=new Array(n*n).fill(0),U=new Array(n*n).fill(0),tl=hm*(.42+g.w*.13),wo=WALD[g.w].o;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,z=I[I2(x,y)],e=Math.hypot(x-ex,y-ey);
    if(seen.some(s=>Math.hypot(x+.5-s.x,y+.5-s.y)+(noise(x/3,y/3,sd+60)-.5)*1.6<s.r-.3)||meer&&e>7&&y+.5>kueste(x+.5)+.3){U[k]=4;continue}
    const f=noise(x/7,y/7,sd+7)*.62+noise(x/2.6,y/2.6,sd+8)*.16+hash(x,y,sd)*.3-Math.max(0,z-tl)*.045+wo,s=Math.max(Math.abs(I[I2(x,y)]-I[I2(x+1,y+1)]),Math.abs(I[I2(x+1,y)]-I[I2(x,y+1)]));
    if(e>11&&f>.585+Math.max(0,16-e)*.03&&s<3.2)T[k]=1+(hash(x,y,5)*8|0);
    if(x>=ex-4&&x<=ex+7&&y>=ey-4&&y<=ey+4)U[k]=5}
  return{n,h:I,tree:T,surf:U,dorf:[ex,ey],tl,mx:A.mx,sea:meer?2:0,blick:Math.round(Math.atan2((gi/W|0)-ey,gi%W-ex)*100)/100,hm}}
