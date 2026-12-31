'use strict';
/* ───── Gelände: Höhen aus Trassen, Wasser und Bergen, Kacheln mit gemaltem Boden ───── */
const h2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const nz=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),f),mix(h2(i,j+1),h2(i+1,j+1),f),g)};
const fbm=(x,z,n=4)=>{let a=.5,s=0;for(let i=0;i<n;i++){s+=a*nz(x,z);x=x*2.03+13.7;z=z*2.03+7.1;a*=.5}return s};
/* Wasser: See, Fluss, Hafenbecken, Meer. Ergebnis: Abstand zum Ufer, negativ = im Wasser */
const FLUSS=[[9300,4700],[9550,2300],[9950,1150],[10600,400],[11430,40],[12300,110],[13100,0],[14000,-330],[14900,-760],[15700,-1050]],MUEND=[[11500,1700],[10800,3100],[10300,4700]];
const seg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return[Math.hypot(x-a[0]-u*t,z-a[1]-v*t),t]};
function wasser(x,z){let d=1e9;{const q=Math.hypot((x-600)/2900,(z-1020)/960);d=(q-1)*900+(nz(x*.004,z*.004)-.5)*60}
  if(x<2750&&x>-900&&z<900){const f=feld(x,z).find(f=>f[0].id==='M');if(f){const[s,e]=nah(f[0],f[1],x,z);if(s<2320)d=Math.min(d,Math.max(54+nz(x*.011,3)*26+(s<430?(430-s)*.06:0)-e,(s-2180)*.7,-60-s*.3))}}
  for(let i=0;i<FLUSS.length-1;i++){const[e]=seg(x,z,FLUSS[i],FLUSS[i+1]);d=Math.min(d,e-[330,210,170,150,120,70,45,26,14][i]*.9-(nz(x*.01,z*.01)-.5)*14)}
  for(let i=0;i<2;i++){const[e]=seg(x,z,MUEND[i],MUEND[i+1]);d=Math.min(d,e-260-i*60)}
  // Hafenbecken entlang der Strecke zum Flughafen
  if(x>10300&&x<13200&&z>400&&z<2700){const f=feld(x,z).find(f=>f[0].id==='D');if(f){const[s,e]=nah(f[0],f[1],x,z);d=Math.min(d,Math.max(235-e,e-780,2330-s,s-3230))}}
  return Math.min(d,(4750-z+(nz(x*.002,5)-.5)*500)+(x<8000?(8000-x)*.8:0))}
/* Nächster Trassenpunkt je Trasse. Raster aus 256-m-Feldern mit vorsortierten Stützpunkten */
const FELD=new Map(),TI=['M','B','D','F'];const RW=1050;
function feld(x,z){const i=Math.floor(x/256),j=Math.floor(z/256),k=i*4096+j;let f=FELD.get(k);if(f)return f;f=[];const X=i*256+128,Z=j*256+128;for(const id of TI){const c=TRS[id],l=[];let m=1e9;for(let s=0;s<=c.N;s+=16){const d=Math.hypot(c.X[s]-X,c.Z[s]-Z);if(d<RW+185){l.push(s,d);m=Math.min(m,d)}}if(l.length){const o=[];for(let n=0;n<l.length;n+=2)if(l[n+1]<m+370)o.push(l[n]);f.push([c,o])}}if(FELD.size>900)FELD.clear();FELD.set(k,f);return f}
const NP=[0,0];function nah(c,o,x,z){let b=1e18,q=0;for(const s of o){const u=c.X[s]-x,v=c.Z[s]-z,d=u*u+v*v;if(d<b){b=d;q=s}}const a=c.A[q],C=Math.cos(a),S=Math.sin(a),u=x-c.X[q],v=z-c.Z[q];let s=q+(u*C+v*S)/(1-Math.max(-.6,Math.min(.6,(-u*S+v*C)*c.K[q])));s=clamp(s,Math.max(0,q-24),Math.min(c.N,q+24));const i=Math.min(c.N,Math.round(s)),A=c.A[i];const e=(x-c.X[i])*Math.cos(A)+(z-c.Z[i])*Math.sin(A);NP[0]=s;let d=-(x-c.X[i])*Math.sin(A)+(z-c.Z[i])*Math.cos(A);if((i===0||i===c.N)&&Math.abs(e)>1)d=Math.sign(d||1)*Math.hypot(d,e);NP[1]=d;return NP}
// Nächste Trasse überhaupt: [Trasse, s, d]
function naechste(x,z,ohneF){let b=1e9,r=null;for(const[c,o]of feld(x,z)){if(ohneF&&c.id==='F')continue;const[s,d]=nah(c,o,x,z);if(Math.abs(d)<b){b=Math.abs(d);r=[c,s,d]}}return r}
const fernH=(x,z)=>{let h=9+(fbm(x*.0011,z*.0011,3)-.45)*22;const o=sst(11800,16500,x)*sst(2600,-600,z),n=sst(-1500,-5200,z)*sst(3500,9000,x)*.8,w=sst(-1900,-5000,z)*.35;const b=Math.max(o,n,w);if(b>0){const r=1-Math.abs(fbm(x*.00042+3,z*.00042,5)*2.1-1);h+=b*(70+r*r*560+fbm(x*.004,z*.004,3)*60)}return h};
// Halbe Breite des ebenen Bahnkörpers
const breit=(c,s)=>{const i=clamp(s|0,0,c.N);let w=c.of[i]+6.5;for(const q of c.st)if(Math.abs(s-q.s)<PL/2+14)w=Math.max(w,q.q.k==='s'?12.5:12);if(c.id==='F'&&hfx(s)<HFL)w=Math.max(w,gl7(s)+4.5);if(istOst(c,s))w=Math.max(w,Math.max(ogl.b(s),obx(s)<190?ogl.c(s):0)+5.5);return w};
function trog(c,s){return c.id==='M'&&(s>8395&&s<8650||s>10000&&s<10240)}
function hoehe(x,z){let sw=0,sh=0,mw=0;const F=feld(x,z),Q=[];
  for(const[c,o]of F){const[s,d]=nah(c,o,x,z),e=Math.abs(d);if(e>RW)continue;Q.push(c,s,d);const w=1-sst(300,1000,e);if(w<=0)continue;let r=-.8,a=0,b=0;if(c.id==='F'){const m=s+FERN.a;if(m>5900&&m<8300)continue}else{const g=c.o.g;r=punkte(g,s,1);a=punkte(g,s,2);b=punkte(g,s,3)}
    const sl=(d<0?a:b),t=Math.max(0,e-16),k=(w)/(e*e+300),lin=t<260?t:260+(t-260)*.45,am=sst(30,300,e)*(1+Math.abs(sl)*.9);sh+=k*(c.Y[clamp(Math.round(s),0,c.N)]+r+sl*lin/100+(fbm(x*.008,z*.008,3)-.45)*am*7);sw+=k;mw=Math.max(mw,w)}
  let h=mw<1?fernH(x,z):0;if(sw)h=mix(h,sh/sw,mw);
  const wd=wasser(x,z);if(wd<70)h=Math.min(h,Math.max(-7,wd*.12+(wd>0?.4+wd*.02:.4)));else if(h<1.2)h=1.2+(h-1.2)*.05;
  for(let i=0;i<Q.length;i+=3){const c=Q[i],s=Q[i+1],e=Math.abs(Q[i+2]),j=clamp(Math.round(s),0,c.N);if(e>90||c.T[j]||c.B[j])continue;const y=c.Y[j]-.95,u=Math.max(0,e-breit(c,s));const k=trog(c,s)?u*6:u/1.55;h=furt(c,s,e,clamp(h,y-Math.max(0,u-3)/1.55,y+k))}
  return h}
/* Bahnübergang: Die Straße läuft auf Schienenhöhe an die Gleise und steigt oder fällt danach flach bis zum Gelände. Der Damm oder Einschnitt öffnet sich dort */
function furt(c,s,e,h){if(e>170)return h;for(const[q,k]of c.o.q){const l=Math.abs(s-q);if(k!=='bü'||l>60)continue;const w=c.of[q],y=c.Y[q]-.07,u=Math.max(0,e-w-8),m=u*.06+Math.max(0,l-8.5)*(e<17?.6:mix(.6,.16,sst(17,24,e)));if(e<w+4.4)continue;h=clamp(h,y-m,y+m)}return h}
/* Boden unter einer Kachel malen: Grundfarbe nach Nutzung, darauf Wege, Straßen, Felder, Plätze aus den Plänen des Umlands */
const KG=256,FARBE={wiese:[92,108,54],feld:[118,120,64],wald:[58,70,38],stadt:[122,120,112],gewerbe:[128,126,118],garten:[86,104,54],sand:[196,180,140],berg:[98,112,62],hafen:[132,130,124]};
const GRUND={badeort:'garten',villen:'garten',ufer:'wiese',feld:'wiese',wiese:'wiese',dorf:'garten',wald:'wald',platte:'garten',vorstadt:'garten',gewerbe:'gewerbe',stadt:'stadt',city:'stadt',klinik:'garten',wein:'wiese',burg:'berg',berg:'berg',bergdorf:'berg',messe:'gewerbe',stadion:'garten',park:'garten',speicher:'stadt',hafen:'hafen',flughafen:'wiese','':'wiese'};
const zoneBei=(c,s,d)=>{for(const z of c.o.z)if(s>=z[0]&&s<=z[1])return z[d<0?2:3];return''};
function grund(x,z){const n=naechste(x,z,true);let a=nz(x*.013,z*.013),f;if(!n||Math.abs(n[2])>650){f=nz(x*.0021+9,z*.0021)>.56?FARBE.wald:nz(x*.0043,z*.0043)>.5?FARBE.feld:FARBE.wiese}else{let k=GRUND[zoneBei(n[0],n[1],n[2])]||'wiese';if((k==='stadt'||k==='gewerbe')&&n[0].id==='M'&&Math.abs(n[2])>520)k='garten';f=FARBE[k];if(k==='stadt'||k==='gewerbe'){const t=strAbst(n[0],n[1],Math.sign(n[2])||1,k),e=(1-sst(t-9,t-4,Math.abs(n[2])))*(.45+a*.5);f=f.map((v,i)=>mix(v,[84,98,56][i],e))}}
  const w=wasser(x,z);if(w<16&&w>-40&&!(n&&(n[0].id==='D')))f=[mix(FARBE.sand[0],f[0],sst(4,16,w)),mix(FARBE.sand[1],f[1],sst(4,16,w)),mix(FARBE.sand[2],f[2],sst(4,16,w))];const k=.84+a*.3;return[f[0]*k*(.94+a*.14),f[1]*k,f[2]*k*(1.04-a*.12)]}
const nk={};
const ROEHRE=[[8388,10250],[14390,15070]];// Tunnel mit den Einschnitten davor
class Kachel{constructor(i,j,fein){this.i=i;this.j=j;this.fein=fein;this.x=i*KG;this.z=j*KG;this.g=null}
 *bau(){const n=this.fein?64:16,st=KG/n,X=this.x,Z=this.z,m=n+3,H=new Float32Array(m*m);for(let b=0;b<m;b++){for(let a=0;a<m;a++)H[b*m+a]=hoehe(X+(a-1)*st,Z+(b-1)*st);if(this.fein&&b%6===5)yield}
  const cnt=(n+1)*(n+1),P=new Float32Array((cnt+4*(n+1))*3),N=new Float32Array(P.length),V=new Float32Array((cnt+4*(n+1))*2),C=new Float32Array(P.length).fill(1);let k=0;const set=(a,b,dy)=>{const h=H[(b+1)*m+a+1],nx=H[(b+1)*m+a]-H[(b+1)*m+a+2],nzz=H[b*m+a+1]-H[(b+2)*m+a+1],l=1/Math.hypot(nx,2*st,nzz);P[k*3]=a*st;P[k*3+1]=h-dy;P[k*3+2]=b*st;N[k*3]=nx*l;N[k*3+1]=2*st*l;N[k*3+2]=nzz*l;V[k*2]=a/n;V[k*2+1]=1-b/n;return k++};
  for(let b=0;b<=n;b++)for(let a=0;a<=n;a++)set(a,b,0);const I=[];
  // Lage zum Hauptgleis: Im Tunnel und zwischen den Trogwänden schneidet der Werkstoff das Gelände aus [Querabstand, halbe Breite, Höhe über Schiene]
  const GL=new Float32Array(P.length);{const M=TRS.M;let nahe=false;for(const[u,v]of ROEHRE)for(let s=u;s<=v&&!nahe;s+=16)nahe=M.X[s]>X-60&&M.X[s]<X+KG+60&&M.Z[s]>Z-60&&M.Z[s]<Z+KG+60;if(nahe)for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const x=X+a*st,z=Z+b*st,f=feld(x,z).find(f=>f[0]===M),i=(b*(n+1)+a)*3;if(!f)continue;const[s,d]=nah(M,f[1],x,z);if(Math.abs(d)>120||!ROEHRE.some(([u,v])=>s>u&&s<v))continue;const j=clamp(Math.round(s),0,M.N);GL[i]=d;GL[i+1]=M.of[j]+4.15;GL[i+2]=P[i+1]-M.Y[j]}}
  // Dreiecke am Tunnelmund auslassen
  const L=[];for(const id of['M'])for(const[u,v]of TRS[id].o.t)for(const s of[u,v]){const o=ort(TRS[id],s);if(o[0]>X-40&&o[0]<X+KG+40&&o[2]>Z-40&&o[2]<Z+KG+40)L.push([o[0],o[2],Math.cos(wink(TRS[id],s)),Math.sin(wink(TRS[id],s))])}
  const loch=(a,b)=>{const x=X+a*st,z=Z+b*st;return L.some(q=>{const u=(x-q[0])*q[2]+(z-q[1])*q[3],v=-(x-q[0])*q[3]+(z-q[1])*q[2];return Math.abs(v)<8.6&&Math.abs(u)<7.5})};
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){const p=b*(n+1)+a;if(L.length&&loch(a+.5,b+.5))continue;I.push(p,p+n+1,p+1,p+1,p+n+1,p+n+2)}
  for(const[f,q]of[[t=>[t,0],0],[t=>[n,t],1],[t=>[n-t,n],2],[t=>[0,n-t],3]]){let v=-1,w=-1;for(let t=0;t<=n;t++){const[a,b]=f(t),e=b*(n+1)+a,s=set(a,b,this.fein?2.5:5);GL[s*3]=GL[e*3];GL[s*3+1]=GL[e*3+1];GL[s*3+2]=GL[e*3+2]-(this.fein?2.5:5);if(v>=0)I.push(v,w,e,w,s,e);v=e;w=s}}
  yield;const c=lein(this.fein?[256,512,1024][stufe()]:128,this.fein?[256,512,1024][stufe()]:128,()=>{}),x=c.getContext('2d'),M=c.width,G=this.fein?33:9;
  const kl=lein(G,G,q=>{const d=q.createImageData(G,G);for(let b=0;b<G;b++)for(let a=0;a<G;a++){const f=grund(X+a*KG/(G-1),Z+b*KG/(G-1)),o=(b*G+a)*4;d.data[o]=f[0];d.data[o+1]=f[1];d.data[o+2]=f[2];d.data[o+3]=255}q.putImageData(d,0,0)});x.imageSmoothingQuality='high';x.drawImage(kl,.5,.5,G-1,G-1,0,0,M,M);yield;
  x.save();x.scale(M/KG,M/KG);x.translate(-X,-Z);yield*malen(x,X,Z,KG,this.fein);x.restore();yield;
  const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.BufferAttribute(P,3));geo.setAttribute('normal',new T3.BufferAttribute(N,3));geo.setAttribute('uv',new T3.BufferAttribute(V,2));geo.setAttribute('color',new T3.BufferAttribute(C,3));geo.setAttribute('gl',new T3.BufferAttribute(GL,3));geo.setIndex(I);
  const t=tex(c,{k:1}),mt=bodenM(t),me=new T3.Mesh(geo,mt);me.position.set(X,0,Z);me.updateMatrix();me.matrixAutoUpdate=false;me.receiveShadow=true;me.eigenM=true;me.castShadow=false;this.g=me;welt.add(me);R3.initTexture(t)}
 frei(){if(this.g)weg3(this.g);this.g=null}}
const bodenM=t=>{const m=werk({map:t,boden:1,roughness:.95,side:T3.FrontSide});alleMat.splice(alleMat.indexOf(m),1);return m};

/* Wasserfläche und fernes Gelände */
const WU={...U,wn:{value:TX.wellen},ob:HU.ob,un:HU.un,so:{value:C3(1,1,1)}};
const wasserM=new T3.ShaderMaterial({uniforms:WU,transparent:true,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform sampler2D wn;uniform vec3 sD,ob,un,hz,hs,so;uniform float uZ,fd,uNa;void main(){vec3 v=cameraPosition-w;float e=length(v);v/=e;vec2 a=texture2D(wn,w.xz*.021+vec2(uZ*.012,uZ*.007)).xy+texture2D(wn,w.xz*.067-vec2(uZ*.021,-uZ*.013)).xy+texture2D(wn,w.xz*.006+uZ*.002).xy*1.2-1.6;float g=1./(1.+e*.004);vec3 n=normalize(vec3(a.x*.32*g,1.,a.y*.32*g));float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 h=mix(un,ob,1.-exp(-r.y*3.2));vec3 t=mix(vec3(.02,.09,.10),vec3(.03,.13,.13),n.x+.5)*(un.g*1.1+.02);
vec3 k=mix(t,h*.92,clamp(f*1.15+.06,0.,1.))+so*pow(max(dot(r,sD),0.),220.)*5.*g;float o=1.-exp(-pow(e*fd,1.4));gl_FragColor=vec4(mix(k,mix(hz,hs,pow(max(dot(-v,sD),0.),6.)*.7),o),.96);}`});
let see=null,fernN=null;
function ferne(){see=new T3.Mesh(new T3.PlaneGeometry(40000,24000).rotateX(-Math.PI/2),wasserM);see.position.set(8000,0,3000);szene.add(see);
  const nx=200,nz_=120,x0=-6000,x1=25000,z0=-9000,z1=9000,P=[],C=[],I=[],V=[];for(let j=0;j<=nz_;j++)for(let i=0;i<=nx;i++){const x=mix(x0,x1,i/nx),z=mix(z0,z1,j/nz_),h=hoehe(x,z),g=grund(x,z);P.push(x,h-(h<3?1:3.5),z);V.push(0,0);const c=C3(g[0]/255,g[1]/255,g[2]/255).convertSRGBToLinear();const fe=sst(210,330,h);C.push(mix(c.r,.3,fe),mix(c.g,.3,fe),mix(c.b,.29,fe));if(i<nx&&j<nz_){const p=j*(nx+1)+i;I.push(p,p+nx+1,p+1,p+1,p+nx+1,p+nx+2)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(V,2));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=werk({boden:1,roughness:.95,side:T3.FrontSide,col:'if(length(vViewPosition.xz)<fR)discard;',fx:s=>'uniform float fR;\n'+s});const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.uniforms.fR=FR};fernN=new T3.Mesh(g,m);fernN.matrixAutoUpdate=false;szene.add(fernN)}
const FR={value:600};
