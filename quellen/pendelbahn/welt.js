'use strict';
/* 3D-Welt mit three.js: Gelände, Stationen, Kabinen, Leute, Kamera */
const V3=THREE.Vector3,cv=$('#c');
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),camr=new THREE.PerspectiveCamera(40,2,.5,6500);scene.fog=new THREE.Fog('#cfe2ee',350,4200);
const hemi=new THREE.HemisphereLight('#d3e4fa','#b0bbcc',.62),sun=new THREE.DirectionalLight('#fff1d8',.5);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);{const c=sun.shadow.camera;c.left=-34;c.right=34;c.top=30;c.bottom=-30;c.near=10;c.far=190}sun.shadow.bias=-.0015;sun.shadow.normalBias=.05;
const sky={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const dome=new THREE.Mesh(new THREE.SphereGeometry(5600,24,16),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:sky,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(0.,.42,h)),1.);}'}));scene.add(dome);

/* ── Baukasten: viele Teile zu einem Netz ── */
const M4=new THREE.Matrix4(),EU=new THREE.Euler(),QU=new THREE.Quaternion(),ONE=new V3(1,1,1);
function Bau(){const P=[],N=[],C=[],col=new THREE.Color(),v=new V3(),nm=new THREE.Matrix3();const b={
  add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;M4.compose(new V3(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz)),ONE);nm.getNormalMatrix(M4);const p=g.attributes.position,n=g.attributes.normal;col.set(c);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b)}return b},
  box:(c,w,h,d,x,y,z,rx,ry,rz)=>b.add(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz),
  cyl:(c,r1,r2,h,x,y,z,rx,ry,rz,s=12)=>b.add(new THREE.CylinderGeometry(r1,r2,h,s),c,x,y,z,rx,ry,rz),
  tube:(c,pts,r,s=6)=>b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),pts.length*2,r,s),c),
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}};return b}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true}),MAT2=new THREE.MeshLambertMaterial({vertexColors:true,side:2});
const mesh=(b,sh=1,m=MAT)=>{const o=new THREE.Mesh(b.geo(),m);o.castShadow=!!(sh&1);o.receiveShadow=true;return o};

/* ── Gelände ── */
const hash=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noi=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
const fbm=(x,y)=>noi(x,y)*.55+noi(x*2.1+7,y*2.1)*.28+noi(x*4.3,y*4.3+3)*.17,ridge=(x,y)=>{let s=0,a=.55,f=1;for(let i=0;i<4;i++){s+=a*(1-Math.abs(noi(x*f+i*9,y*f)*2-1));a*=.5;f*=2.07}return s};
const pisteZ=x=>78+34*Math.sin(x/95)+smooth(850,1100,x)*-40;
function ground(x,z){const b=base(x),az=Math.abs(z),fl=smooth(35,150,Math.max(az-20,-90-x,Math.min(Math.abs(x),Math.abs(x-XB))-10));
  let h=b+(fbm(x/85+4,z/85)-.5)*44*smooth(16,120,az)*fl;if(z<0)h+=smooth(300,3300,-z)*760*ridge(x/760+2,z/760)-smooth(60,900,-z)*b*.45;else h=lerp(h,b*.22-30,smooth(160,1000,z)*.95)+smooth(1300,3000,z)*1100*ridge(x/900+3,z/900);
  if(x<-250)h+=smooth(650,2300,-x)*1150*ridge(x/800,z/800+5);if(x>1450)h+=smooth(1450,2500,x)*600*ridge(x/700,z/700);return h-.35}
function terr(x0,x1,nx,z0,z1,nz,off){const g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,C=[],c=new THREE.Color(),s=new THREE.Color('#f8fafc'),r=new THREE.Color('#7f8896'),b=new THREE.Color('#c6d8ec');
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),z=lerp(z0,z1,p.getY(i)+.5);p.setXYZ(i,x,ground(x,z)-off(x,z),z)}
  g.index.array.reverse();g.computeVertexNormals();const n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const st=n.getY(i),x=p.getX(i),z=p.getZ(i);c.copy(b).lerp(s,clamp(st*2.2-1+noi(x/30,z/30)*.4,0,1));c.lerp(r,smooth(.74,.56,st+noi(x/60,z/60)*.12)*.85);C.push(c.r,c.g,c.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.Mesh(g,MAT);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
terr(-280,1420,170,-400,400,80,()=>0);
terr(-4200,5400,96,-4000,4000,80,(x,z)=>x>-360&&x<1500&&Math.abs(z)<480?70:0);
{ // Bäume
  const b=Bau();b.cyl('#5d4433',.05,.06,.3,0,.1,0,0,0,0,5);[[.34,.46,.36,'#2f5d49'],[.27,.42,.58,'#376b53'],[.18,.36,.8,'#4a7d66']].forEach(([r,h,y,c])=>b.add(new THREE.ConeGeometry(r,h,7),c,0,y,0));[[.2,.2,.52],[.15,.17,.73],[.1,.2,.9]].forEach(([r,h,y])=>b.add(new THREE.ConeGeometry(r,h,7),'#f4f8fc',0,y,0));
  const L=[];for(let i=0;i<9000&&L.length<1250;i++){const x=lerp(-270,860,hash(i,1)),z=lerp(-390,390,hash(i,2));if(Math.abs(z)<17||Math.abs(z-pisteZ(x))<20||(x>-85&&x<95&&z>-24&&z<92)||fbm(x/70,z/70+9)<.44||hash(i,3)<smooth(600,880,x))continue;L.push([x,z,5+hash(i,4)*7])}
  const t=new THREE.InstancedMesh(b.geo(),MAT,L.length);L.forEach(([x,z,s],i)=>{M4.compose(new V3(x,ground(x,z)-.5,z),QU.setFromEuler(EU.set(0,i,0)),new V3(s,s*1.1,s));t.setMatrixAt(i,M4)});t.frustumCulled=false;scene.add(t)}

/* ── Seile und Stützen ── */
const seilM=new THREE.MeshLambertMaterial({color:'#39424a'});
{const b=Bau();TOW.forEach(([x,y],n)=>{const g=ground(x,0)-2,h=y-g-1.2;for(const sx of[-1,1])for(const sz of[-1,1]){const x0=x+sx*3.4,z0=sz*4.6,x1=x+sx*.9,z1=sz*2;b.tube('#8b959a',[[x0,g,z0],[(x0+x1)/2,g+h/2,(z0+z1)/2],[x1,g+h,z1]],.24,6)}
  const k=Math.round(h/8);for(let i=0;i<k;i++){const t=i/k,u=(i+1)/k,X=t=>lerp(3.4,.9,t),Z=t=>lerp(4.6,2,t),Y=t=>g+h*t;for(const s of[-1,1]){b.tube('#a3acb0',[[x-X(t),Y(t),s*Z(t)],[x,(Y(t)+Y(u))/2,s*(Z(t)+Z(u))/2],[x+X(u),Y(u),s*Z(u)]],.1,5);b.tube('#a3acb0',[[x+s*X(t),Y(t),-Z(t)],[x+s*(X(t)+X(u))/2,(Y(t)+Y(u))/2,0],[x+s*X(u),Y(u),Z(u)]],.1,5)}}
  b.box('#7b858c',1.8,1.1,BZ*2+3,x,y-1.1,0);b.box('#c22a28',1.9,.3,BZ*2+3.1,x,y-1.6,0);for(const z of[-BZ,BZ]){b.box('#c22a28',7,.3,1,x,y-.3,z);for(let i=-2;i<=2;i++)b.cyl('#30363a',.28,.28,.2,x+i*1.4,y-.72,z,Math.PI/2)}b.box('#c8ccca',11,1.6,13,x,g+1.2,0)});scene.add(mesh(b));
  const P=ROPE.filter((p,i)=>i%2===0||i===ROPE.length-1),lm=new THREE.LineBasicMaterial({color:'#39424a'});for(const z of[-BZ,BZ]){for(const d of[-.38,.38])scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1],z+d))),lm));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1]-.45,z))),lm))}
  const r=Bau(),near=ROPE.filter(p=>p[0]<70),fern=ROPE.filter(p=>p[0]>XB-70);for(const z of[-BZ,BZ])for(const q of[near,fern])for(const d of[-.38,.38])r.tube('#fff',q.map(p=>[p[0],p[1],z+d]),.05,5);const m=new THREE.Mesh(r.geo(),seilM);scene.add(m)}

/* ── Stationen: Boden 1,6 m über dem Vorplatz, zwei Fahrbahnen, Mittelbahnsteig zum Einsteigen ── */
function schild(txt,w,h,bg,fg,fs){const k=document.createElement('canvas');k.width=1024;k.height=Math.round(1024*h/w);const g=k.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,k.width,k.height);g.fillStyle=fg;g.font=`800 ${fs}px "Sofia Sans Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,k.width/2,k.height*.54);const t=new THREE.CanvasTexture(k);t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}))}
function station(st){const g=new THREE.Group(),b=Bau();
  if(st)b.box('#9a9f9f',44,26,27,-17,-13.05,0);else b.box('#b5babb',46,.4,27,-17,-.2,0);
  b.box('#a9aeb0',31,FL,27,-19.6,FL/2,0);b.box('#a9aeb0',9.2,FL,7.9,.5,FL/2,0);for(const s of[-1,1]){b.box('#a9aeb0',9.2,FL,5.3,.5,FL/2,s*10.75);
    b.box('#f0c419',9.2,.04,.16,.5,FL+.02,s*3.82);b.box('#f0c419',9.2,.04,.16,.5,FL+.02,s*8.22);
    b.box('#d11d20',.09,.06,1.1,0,FL+.035,s*3.4);b.box('#fff',.02,.07,1.1,0,FL+.04,s*3.4);for(let i=-5;i<=5;i++)if(i)b.box('#22292d',.04,.05,i%5?.3:.6,i*.5,FL+.03,s*(3.75-(i%5?.15:.3)));
    b.box('#2c3840',.4,.9,2.4,-4.05,FL-.6,s*BZ);b.cyl('#c9211f',.3,.3,.45,-3.75,FL-.5,s*BZ,0,0,Math.PI/2);
    for(const x of[4.6])b.box('#6b757b',.6,13.4,.6,x,6.7,s*13);b.box('#6b757b',.6,13.4,.6,-12,6.7,s*13);b.box('#4b555b',11,.7,1.4,-.4,GRIP+1,s*BZ);
    for(let i=0;i<7;i++)b.box('#7b858c',.06,1.05,.06,-2.8+i*1.2,FL+.52,s*13.2);b.box('#c9211f',8,.08,.08,.7,FL+1.05,s*13.2);
    b.cyl('#c9211f',1.7,1.7,.35,-7.5,GRIP-.45,s*BZ,Math.PI/2,0,0,28);b.cyl('#4b555b',.4,.4,.9,-7.5,GRIP-.45,s*BZ,Math.PI/2)}
  b.box('#c8b79c',.5,13,27,-35,6.6,0);b.box('#eef1f2',42,.7,28.6,-14.6,13.8,0);b.box('#f5f8fb',42.4,.4,29,-14.6,14.3,0);b.box('#c9211f',.3,1,28.8,6.5,13.8,0);
  for(let i=-5;i<=5;i++)b.box('#dfe9ee',.2,4.5,1.8,-34.7,6,i*2.3);
  for(const s of[-1,1])for(const x of[-5,-9,-13])b.box('#7b858c',.07,1.05,.07,x,FL+.52,s*4.1);for(const s of[-1,1])b.box('#c9211f',9,.07,.07,-9.5,FL+1.05,s*4.1);
  if(!st){b.box('#e9ebe8',3.2,1.1,3,-8,FL+.55,11);b.box('#8fb3c6',3,1.4,2.8,-8,FL+1.8,11);b.box('#c9211f',3.5,.3,3.3,-8,FL+2.65,11)}
  else{b.box('#8a6446',12,5,10,-42,2.5,16);b.add(new THREE.CylinderGeometry(.01,9,3.6,4,1),'#f5f8fb',-42,6.8,16,0,Math.PI/4)}
  g.add(mesh(b));const t=schild(st?'Falkenkar 2.140 m':'Falkenkarbahn',15,1.7,'#eef1f2','#1b2226',96);t.position.set(6.7,12.2,0);t.rotation.y=Math.PI/2;g.add(t);
  if(st){g.position.set(XB,YB,0);g.rotation.y=Math.PI}scene.add(g)}

/* ── Kabinen: Ursprung am Laufwerk, Boden bei -HANG ── */
const inst=(g,m,n,sh)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=!!sh;o.count=0;scene.add(o);return o};
const KL=3.45,KW=1.85,glas=new THREE.MeshLambertMaterial({color:'#8fbfd6',transparent:true,opacity:.3,side:2,depthWrite:false});
const KB2=[['#cf1f22','#8f1114'],['#f2b90f','#a97c00']].map(([c,d],n)=>{const g=new THREE.Group(),lw=Bau(),b=Bau(),y0=-HANG;
  lw.box('#39424a',5,.42,.3,0,.42,0);for(let i=0;i<6;i++)for(const s of[-.38,.38])lw.cyl('#20272b',.22,.22,.16,-2.1+i*.84,.24,s,Math.PI/2);lw.box('#39424a',.6,.5,1,0,.05,0);
  b.cyl('#4b555b',.2,.2,.9,0,0,0,Math.PI/2);for(const s of[-1,1])b.tube('#4b555b',[[0,-.1,s*.34],[s*.0,-2.4,s*.34],[s*.9,y0+2.9,s*.34]],.12,7);b.box('#4b555b',2.8,.22,1,0,y0+2.85,0);
  b.box('#40484d',KL*2,.16,KW*2,0,y0-.08,0);b.box(c,KL*2+.1,.34,KW*2+.1,0,y0-.2,0);b.box('#f4f6f6',KL*2-.1,.24,KW*2-.1,0,y0+2.62,0);b.box('#f4f6f6',KL*2-1,.18,KW*2-.7,0,y0+2.8,0);b.box(d,KL*2+.08,.14,KW*2+.08,0,y0+2.46,0);
  for(const s of[-1,1]){b.box(c,.1,1,KW*2,s*KL,y0+.5,0);for(const x of[-1,1])b.box(c,KL-1.25,1,.1,x*(KL+1.25)/2,y0+.5,s*KW);
    for(const x of[-KL,-1.25,1.25,KL])b.box('#22292d',.12,1.5,.12,x,y0+1.72,s*KW);b.box('#22292d',.1,1.5,.08,s*KL,y0+1.72,.0);b.box('#22292d',KL*2,.07,.1,0,y0+2.38,s*KW);
    b.box('#fff',.05,.34,.03,0,y0-.2,s*(KW+.075));b.add(new THREE.ConeGeometry(.12,.2,3),'#fff',0,y0-.34,s*(KW+.09),Math.PI/2,0,0)}
  const sw=new THREE.Group();sw.add(mesh(b));const G=(w,x,z,r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.42),glas);m.position.set(x,y0+1.72,z);m.rotation.y=r;sw.add(m)};for(const s of[-1,1]){G(KW*2,s*KL,0,Math.PI/2);for(const x of[-1,1])G(KL-1.25,x*(KL+1.25)/2,s*KW,0)}
  const t=[];for(const s of[-1,1])for(const x of[-1,1]){const q=Bau();q.box(c,1.24,.98,.06,0,.5,0);q.box('#22292d',.07,1.45,.06,-.585,1.72,0);q.box('#22292d',.07,1.45,.06,.585,1.72,0);q.box('#22292d',1.24,.08,.06,0,2.38,0);const m=mesh(q);m.add(new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.3),glas));m.children[0].position.y=1.7;m.position.set(x*.625,y0,s*(KW+.07));m.userData=[x,s];sw.add(m);t.push(m)}
  const no=schild(n?'2':'1',.9,.9,c,n?'#22292d':'#fff',860);no.position.set(-2.35,y0+.5,KW+.07);sw.add(no);const n2=no.clone();n2.position.z=-KW-.07;n2.rotation.y=Math.PI;sw.add(n2);
  const L=mesh(lw);g.add(L,sw);scene.add(g);return{g,sw,t,L,x:0,y:0,z:n?-BZ:BZ}});

/* ── Leute ── */
const MAXP=460,WM=new THREE.MeshLambertMaterial({color:'#ffffff',vertexColors:true}),ig=f=>{const b=Bau();f(b);return b.geo()};
const pJ=inst(ig(b=>{b.cyl('#fff',.17,.23,.62,0,1.12,0,0,0,0,9);b.cyl('#fff',.065,.06,.58,-.27,1.1,.03,.12,0,-.14,6);b.cyl('#fff',.065,.06,.58,.27,1.1,.03,.12,0,.14,6)}),WM,MAXP,1),pL=inst(ig(b=>{b.box('#fff',.15,.84,.19,-.1,.42,0);b.box('#fff',.15,.84,.19,.1,.42,0);b.box('#fff',.15,.12,.32,-.1,.06,.06);b.box('#fff',.15,.12,.32,.1,.06,.06)}),WM,MAXP,1),
 pK=inst(ig(b=>b.add(new THREE.SphereGeometry(.125,9,7),'#fff',0,1.58,.02)),new THREE.MeshLambertMaterial({color:'#e8b894'}),MAXP,0),pH=inst(ig(b=>b.add(new THREE.SphereGeometry(.15,10,6,0,7,0,1.7),'#fff',0,1.61,-.015)),WM,MAXP,1),
 pS=inst(ig(b=>{b.box('#fff',.09,1.66,.03,-.05,.83,0);b.box('#fff',.09,1.66,.03,.05,.83,.02)}),WM,520,1);
const A=new THREE.Matrix4(),B4=new THREE.Matrix4(),D4=new THREE.Matrix4(),v1=new V3(),v2=new V3(),cc={},colr=c=>cc[c]||(cc[c]=new THREE.Color(c));let np=0,ns=0;
const mat=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>m.compose(v1.set(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz,'YXZ')),v2.set(s,s,s));
function skiM(m,c){if(ns<520){pS.setMatrixAt(ns,m);pS.setColorAt(ns++,colr(c))}}
function mann(p,x,y,z,yaw,o={}){if(np>=MAXP)return;const s=p.k==='kind'?.74:1,i=np++;mat(A,x,y,z,o.fall||0,yaw,0,s);pJ.setMatrixAt(i,A);pK.setMatrixAt(i,A);pH.setMatrixAt(i,A);pJ.setColorAt(i,colr(p.c));pH.setColorAt(i,colr(p.h));
  if(o.sit){mat(D4,x,y-9e3,z);pL.setMatrixAt(i,D4)}else pL.setMatrixAt(i,A);pL.setColorAt(i,colr(p.p));
  if(!o.sit&&!o.leer&&(p.k==='ski'||p.k==='board')){mat(D4,.33,.12,.05,.1,0,0);skiM(B4.multiplyMatrices(A,D4),p.p==='#22262e'?'#f2f2ee':p.h==='#f0f0ec'?'#d8302b':'#3a78c0')}}
const STAFF={k:'fuss',c:'#f4c50c',p:'#1b2a44',h:'#cf1f22'},RET={k:'fuss',c:'#d8302b',p:'#22262e',h:'#f0f0ec'};
const obj=f=>{const b=Bau();f(b);const m=mesh(b);m.visible=false;scene.add(m);return m};
const akia=obj(b=>{b.box('#e8b012',1.9,.22,.6,0,.5,0);b.box('#c9211f',1.5,.2,.5,-.1,.68,0);b.box('#f2f2ee',.35,.14,.4,.72,.7,0);b.add(new THREE.SphereGeometry(.13,8,6),'#e8b894',.72,.82,0);b.box('#4b555b',.08,.4,.5,-.7,.2,0);b.box('#4b555b',.08,.4,.5,.7,.2,0)}),
 tank=obj(b=>{b.box('#a87b4d',2.3,.16,1.4,0,.12,0);b.cyl('#2a78c2',.68,.68,2.1,0,.92,0,0,0,Math.PI/2,20);b.cyl('#dfe6ea',.7,.7,.12,-.6,.92,0,0,0,Math.PI/2,20);b.cyl('#dfe6ea',.7,.7,.12,.6,.92,0,0,0,Math.PI/2,20);b.cyl('#39424a',.2,.2,.2,0,1.68,0)}),
 cross=obj(b=>{b.box('#f7f7f4',4.6,1.9,2,0,1.35,0);b.box('#c9211f',4.62,.3,2.02,0,1.2,0);b.box('#2c3840',.9,.7,1.8,2.05,1.75,0);b.box('#1660b8',.5,.18,1.2,1.5,2.4,0);for(const x of[-1.4,1.4])for(const z of[-.9,.9])b.cyl('#22292d',.38,.38,.3,x,.38,z,Math.PI/2)}),
 schirm=obj(b=>{for(let i=-6;i<=6;i++){const a=i*.17;b.box(i%2?'#f07a1a':'#f4f4f0',2.6,.22,1.05,0,Math.cos(a)*6,Math.sin(a)*6,-a)}for(const s of[-1,1])b.tube('#39424a',[[0,.9,s*.2],[0,3,s*1.6],[0,5.2,s*3.2]],.025,4)});schirm.castShadow=false;
const flN=360,flg=new THREE.BufferGeometry();{const p=[];for(let i=0;i<flN;i++)p.push(rnd(-25,25),rnd(-15,15),rnd(-25,25));flg.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const fl=new THREE.Points(flg,new THREE.PointsMaterial({color:'#ffffff',size:.16,transparent:true,opacity:.9}));fl.frustumCulled=false;scene.add(fl);

/* ── Kamera ── */
const VIEW={tal:[[1,4,0,.98,.13,25],[-6,3.5,0,-.75,.2,23]],berg:[[XB-1,YB+4,0,-.98,.13,25],[XB+6,YB+3.5,0,.75,.2,23]],einfahrt:[[0,1.9,4.1,Math.PI-.35,.34,5.2]],strecke:[[560,300,0,.1,.12,900],[440,300,0,-.75,.1,260]],kabine:[[0,0,0,0,0,10],[0,0,0,0,0,10]]};
const cam={v:'tal',s:0,g:VIEW.tal[0].slice(),c:VIEW.tal[0].slice(),kab:0};
function ansicht(v,s){if(v===cam.v&&s==null)s=(cam.s+1)%VIEW[v].length;s=s||0;const far=v!==cam.v;cam.v=v;cam.s=s;cam.g=VIEW[v][s].slice();if(v==='strecke'&&camr.aspect<1.7)cam.g[5]*=1.75/Math.max(.8,camr.aspect);if((v==='tal'||v==='berg')&&camr.aspect<1.3)cam.g[5]*=1.25;if(far)cam.c=cam.g.slice()}
{const pt=new Map();let pd=0;cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}pd=0});
 const up=e=>{pt.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;const g=cam.g;
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;g[3]-=dx*.002}else{g[3]-=dx*.006;g[4]=clamp(g[4]+dy*.005,cam.v==='kabine'?-.6:.03,1.3)}});
 const zoom=k=>{const b=VIEW[cam.v][0][5];cam.g[5]=clamp(cam.g[5]*k,b*.35,b*2.2)};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false})}

/* ── Zeichnen ── */
const wp=new Map();let clk3=0,qual=0;
const PLATZ=Array.from({length:80},(_,i)=>i).sort((a,b)=>hash(a,3)-hash(b,3)).map(i=>[-3.1+(i%10)*.68+(hash(i,5)-.5)*.2,-1.42+(i/10|0)*.4+(hash(i,6)-.5)*.12,hash(i,9)*6.28]);
const qPos=i=>{const r=i/8|0,k=i%8;return[-5-r*.95-(k%2)*.3,(r%2?-1:1)*(-3.2+k*.92)]};
const TIME=[[7.5,'#5f8fc0','#f6d3ae','#ffd9a8'],[9.5,'#3f86c9','#cfe4f1','#fff0d6'],[14,'#3a80c6','#d3e6f2','#fff3de'],[16,'#4a78b4','#f4cfa4','#ffcf94'],[17.2,'#2c4a7c','#e0a289','#f0a884']];
function himmel(){const h=S.t/3600;let i=0;while(i<TIME.length-2&&h>TIME[i+1][0])i++;const a=TIME[i],b=TIME[i+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1),w=smooth(35,65,S.wind);
  sky.top.value.set(a[1]).lerp(colr(b[1]),t).lerp(colr('#8fa3b4'),w*.8);sky.bot.value.set(a[2]).lerp(colr(b[2]),t).lerp(colr('#c9d3da'),w*.8);scene.fog.color.copy(sky.bot.value);scene.fog.far=lerp(5200,1700,w);sun.color.set(a[3]).lerp(colr(b[3]),t);sun.intensity=lerp(.54,.22,w);fl.visible=w>.02||cam.v!=='strecke'&&S.wind>30}
function kabPos(i){const s=i?L-S.s:S.s;return at(s)}
const lok=(i,x,y,z)=>{const k=KB2[i],a=k.sw.rotation.z,c=Math.cos(a),s=Math.sin(a);return[k.x+c*x-s*y,k.y+s*x+c*y,k.z+z]};
function zeichne(dt,sdt){
  clk3+=dt;himmel();np=ns=0;const c=cam.c,g=cam.g,cp=camr.position;seilM.color.lerp(colr(S.eis?'#dcecf5':'#39424a'),.05);if(S.neb>.02){const n=S.neb;scene.fog.far=lerp(scene.fog.far,230,Math.min(1,n*1.15));scene.fog.near=lerp(350,5,n);scene.fog.color.lerp(colr('#d5dce0'),n);sky.top.value.lerp(colr('#c3ccd2'),n);sky.bot.value.lerp(colr('#d5dce0'),n)}else scene.fog.near=350;
  const jz=S.dock?S.tz:0;
  KB2.forEach((k,i)=>{const p=kabPos(i),q=S.cab[i];k.x=p[0];k.y=p[1];const fern=cam.v==='strecke'?clamp(Math.hypot(k.x-cp.x,k.y-cp.y,k.z-cp.z)/170,1,3.2):1;k.f=fern;k.g.position.set(k.x,k.y,k.z);k.g.scale.setScalar(fern);k.L.rotation.z=Math.atan(p[2]);k.sw.rotation.set(q.q,0,q.th);
    k.t.forEach(m=>{const[x,s]=m.userData;m.position.x=x*(.625+1.12*smooth(.1,1,jz));m.position.z=s*(KW+.07+.09*smooth(0,.15,jz))});
    if(Math.hypot(k.x-cp.x,k.y-cp.y,k.z-cp.z)<75&&!(cam.v==='kabine'&&cam.s===i&&!S.dock)){const gehen=new Set(S.walk.filter(w=>!w.out&&w.cab===i).map(w=>w.p.id));q.pax.forEach((p,j)=>{if(gehen.has(p.id))return;const s=PLATZ[p.id%80>=0?j%80:0],e=lok(i,s[0],-HANG,s[1]);mann(p,e[0],e[1],e[2],s[2],{leer:j%3})})}});
  const tal=Math.abs(cp.x)<90&&cp.y<70,brg=cp.x>XB-90&&cp.y>YB-50;
  if(tal){S.q.slice(0,136).forEach((p,i)=>{const q=qPos(i);let o=wp.get(p.id);if(!o){o=[wp.first?q[0]:-28,q[1]];wp.set(p.id,o)}const dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz),m=sdt*1.7;let yaw=Math.PI/2;if(l>m){o[0]+=dx/l*m;o[1]+=dz/l*m;yaw=Math.atan2(dx,dz)}else{o[0]=q[0];o[1]=q[1]}mann(p,o[0],FL+.02+(l>m?Math.abs(Math.sin(clk3*7+p.id))*.05:0),o[1],yaw)});mann(STAFF,3.2,FL+.02,2.4,-1.2);mann(STAFF,3.2,FL+.02,-2.4,-1.9)}
  wp.first=0;if(wp.size>500)wp.clear(),wp.first=1;
  if(brg){S.qb.slice(0,136).forEach((p,i)=>{const q=qPos(i),e=stw(1,q[0],q[1]);mann(p,e[0],YB+FL+.02,e[1],-Math.PI/2)});for(const z of[2.4,-2.4]){const e=stw(1,3.2,z);mann(STAFF,e[0],YB+FL+.02,e[1],1.4)}}
  for(const w of S.walk){if(w.st?!brg:!tal)continue;const z=w.cab?-1:1,sx=w.st?-1:1,cx=w.st?XB:0,y=(w.st?YB:0)+FL+.02,t=clamp(w.t/w.d,0,1),o=((w.p.id%5)-2)*.35;let P;
    P=w.out?[[o,z*(BZ+.8)],[o,z*(BZ+3.4)],[-13-(w.p.id%4),z*(BZ+4.6)]]:[[-4.6,o],[o*.8,z*1.9],[o,z*(BZ-1.2)]];const h=w.out?.3:.62,a=t<h?P[0]:P[1],b=t<h?P[1]:P[2],u=t<h?t/h:(t-h)/(1-h);mann(w.p,cx+sx*lerp(a[0],b[0],u),y+Math.abs(Math.sin(clk3*8+w.p.id))*.05,lerp(a[1],b[1],u),Math.atan2(sx*(b[0]-a[0]),b[1]-a[1]))}
  if(S.t>8.8*3600&&S.t<16.6*3600)for(let i=0;i<26;i++){const k=((clk3*.0095*(1+i%3*.12)+i*.618)%1),x=lerp(860,80,k),z=pisteZ(x)+Math.sin(clk3*.9+i*2)*11+(i%5-2)*2,d=Math.hypot(x-cp.x,z-cp.z);if(d>420)continue;const y=ground(x,z)+.15,yaw=-Math.PI/2+Math.cos(clk3*.9+i*2)*.6;mann({k:'fuss',c:COL[i%11],p:'#2f3a55',h:'#1c2024'},x,y,z,yaw,{fall:.2});mat(D4,x,y+.02,z,Math.PI/2,yaw,0);D4.multiply(mat(B4,0,-.83,0));skiM(D4,'#d8302b')}
  /* Rettung, Tank, Gleitschirm */
  akia.visible=tank.visible=cross.visible=schirm.visible=false;const put=(m,x,y,z,r)=>{m.visible=true;m.position.set(x,y,z);m.rotation.y=r||0};
  const last=(i,m,st)=>{const z=i.cab==null?((st?amBerg():amTal())?-1:1):i.cab?-1:1,sx=st?-1:1,cx=st?XB:0,y=(st?YB:0)+FL+.03;if(i.s===0){const t=smooth(0,1,i.p);put(m,cx+sx*lerp(2.6,0,t),y,z*lerp(0,BZ,t),0);if(i.p===0)m.position.z=0}else if(i.s===1){const q=lok(i.cab,0,-HANG+.02,0);put(m,q[0],q[1],q[2],0)}else{const e=1-st,t=smooth(0,1,i.p);put(m,(e?XB:0)+(e?-1:1)*lerp(0,-3,smooth(.5,1,t)),(e?YB:0)+FL+.03,z*(BZ+lerp(0,4.4,smooth(0,.6,t))),0)}};
  const vf=find('verl'),wf=find('wasser'),gf=find('schirm');if(vf){last(vf,akia,1);put(cross,-16,FL,11,0);const q=akia.position;if(vf.s!==1)for(const s of[-1.35,1.35])mann(RET,q.x+s,q.y,q.z,-s)}if(wf){last(wf,tank,0);if(wf.s!==1){const q=tank.position;mann(STAFF,q.x+1.6,q.y,q.z,-1.57)}}
  if(gf){const p=kabPos(hoch()),x0=clamp(p[0]+70,90,XB-60),r=at(L*x0/XB),a=steht()?gf.p*70:0;put(schirm,x0+Math.sin(clk3*.5)*6+a*.3,r[1]+4+Math.sin(clk3*.8)*2,(hoch()?-1:1)*BZ+9*Math.cos(clk3*.4)+a,Math.sin(clk3*.5)*.4);const q=schirm.position;mann({k:'fuss',c:'#1f66c4',p:'#22262e',h:'#f0f0ec'},q.x,q.y-.6,q.z,1.5)}
  for(const m of[pJ,pL,pK,pH]){m.count=np;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}pS.count=ns;pS.instanceMatrix.needsUpdate=true;if(pS.instanceColor)pS.instanceColor.needsUpdate=true;
  /* Kamera */
  let X,Y,Z;const k=1-Math.exp(-dt*5);
  if(cam.v==='einfahrt'){const s=(S.dock?amTal():1-hoch())?-1:1;g[2]=c[2]=s*4.1;if(cam.ss!==s){cam.ss=s;g[3]=s>0?Math.PI-.35:.35;c[3]=g[3]}}
  for(let i=0;i<6;i++)c[i]+=(g[i]-c[i])*k;
  if(cam.v==='kabine'){const i=cam.s,d=(i===hoch()?1:-1),e=lok(i,d*(KL+.12),-HANG+1.75,0);X=e[0];Y=e[1];Z=e[2];const sl=Math.atan(kabPos(i)[2])*d,a=(d>0?0:Math.PI)+c[3],h=sl*(d>0?.95:.6)+.03+c[4]+S.cab[i].th*d;camr.position.set(X,Y,Z);camr.up.set(0,Math.cos(S.cab[i].q),Math.sin(S.cab[i].q));camr.lookAt(X+Math.cos(a)*Math.cos(h),Y+Math.sin(h),Z+Math.sin(a)*Math.cos(h));camr.up.set(0,1,0);c[0]=X;c[1]=Y;c[2]=Z}
  else{X=c[0]+c[5]*Math.sin(c[3])*Math.cos(c[4]);Z=c[2]+c[5]*Math.cos(c[3])*Math.cos(c[4]);Y=Math.max(c[1]+c[5]*Math.sin(c[4]),ground(X,Z)+1.4);camr.position.set(X,Y,Z);camr.lookAt(c[0],c[1],c[2])}
  dome.position.set(X,0,Z);fl.position.set(X,Y,Z);if(S.neb>.3)fl.visible=true;const fp=flg.attributes.position;if(fl.visible){for(let i=0;i<flN;i++){let x=fp.getX(i)+dt*(2+S.wind*.25),y=fp.getY(i)-dt*2.2;if(x>25)x-=50;if(y<-15)y+=30;fp.setX(i,x);fp.setY(i,y)}fp.needsUpdate=true}
  sun.castShadow=cam.v!=='strecke'&&!qual;sun.target.position.set(c[0],c[1],c[2]);sun.position.set(c[0]+46,c[1]+62,c[2]+44);ren.render(scene,camr)}
const pick2=i=>['#f2f2ee','#d8302b','#3a78c0','#f0b21a','#249a5c'][i%5];
const proj=(x,y,z)=>{v1.set(x,y,z).project(camr);return v1.z<1?[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight]:null};
function groesse(){const r=$('#sc').getBoundingClientRect();if(!r.width||!r.height)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,qual?1:1.5));ren.setSize(r.width,r.height,false);camr.aspect=r.width/r.height;camr.fov=camr.aspect<1.2?50:38;camr.updateProjectionMatrix()}
{const ro=new ResizeObserver(groesse);ro.observe($('#sc'))}
for(const m of[pJ,pL,pH,pS])m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);station(0);station(1);
