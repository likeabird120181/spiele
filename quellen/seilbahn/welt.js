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

/* ── Seil und Stützen ── */
{const b=Bau();TOW.forEach(([x,y])=>{const g=ground(x,0)-1,h=y-g-.5;b.cyl('#8e989e',.38,.62,h,x,g+h/2,0);b.box('#7b858c',.6,.5,7.6,x,y-.45,0);b.cyl('#b9bfc3',1.1,1.3,1.6,x,g+1.1,0);
  for(const z of[-RAD,RAD]){b.box('#c22a28',3.6,.22,.24,x,y-.32,z-.25*Math.sign(z));for(let i=-3;i<=3;i++)b.cyl('#30363a',.2,.2,.14,x+i*.52,y-.24,z,Math.PI/2)}b.box('#d6a512',1.2,.06,1.6,x,y+.1,0)});scene.add(mesh(b));
  const P=ROPE.filter((p,i)=>i%2===0||i===ROPE.length-1),rp=new THREE.LineBasicMaterial({color:'#39424a'});for(const z of[-RAD,RAD]){scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1],z))),rp));}
  const r=Bau();for(const z of[-RAD,RAD])for(const[a,e]of[[0,40],[ROPE.length-40,ROPE.length]])r.tube('#4a545b',ROPE.slice(a,e).map(p=>[p[0],p[1],z]),.04,5);const m=mesh(r,0);scene.add(m)}

/* ── Stationen ── */
function schild(txt,w,h,bg,fg,fs){const k=document.createElement('canvas');k.width=1024;k.height=Math.round(1024*h/w);const g=k.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,k.width,k.height);g.fillStyle=fg;g.font=`800 ${fs}px "Sofia Sans Condensed","Arial Narrow",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,k.width/2,k.height*.54);const t=new THREE.CanvasTexture(k);t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}))}
const wheels=[];
function station(st){const g=new THREE.Group(),b=Bau();
  b.box('#a9aeb0',42,.5,34,7,-.25,2);b.box('#8f9698',30,.06,5.4,9,.02,-7);b.box('#8f9698',30,.06,5.4,9,.02,7);
  for(const z of[-4.35,4.35])b.box('#f0c419',LANE+3,.03,.14,LANE/2-1,.03,z);
  for(const x of[1.5,12.5,23])b.box('#5c676e',.7,GRIP+.8,.7,x,(GRIP+.8)/2,0);
  const u=[];for(let t=0;t<=TS+.01;t+=TS/60){const p=stn(t);u.push([p[0],GRIP+.12,p[1]])}b.tube('#4b555b',u,.09);
  // Haube
  const s=new THREE.Shape(),W=4.7;s.moveTo(-W,0);s.lineTo(W,0);s.lineTo(W,1.35);s.quadraticCurveTo(W,2.75,W-1.7,2.9);s.lineTo(-W+1.7,2.9);s.quadraticCurveTo(-W,2.75,-W,1.35);s.closePath();
  const hg=new THREE.ExtrudeGeometry(s,{depth:28,bevelEnabled:true,bevelSize:.5,bevelThickness:1.1,bevelSegments:6,curveSegments:16});b.add(hg,'#eef1f2',-3.6,GRIP+.75,0,0,Math.PI/2,0);
  for(const z of[-1,1]){b.box('#c9211f',27.4,.34,.1,10.4,GRIP+.72,z*5.2);b.box('#2c3840',9.5,.75,.08,1.8,GRIP+1.55,z*5.2)}
  b.box('#dfeaf5',27,.12,6.2,10.4,GRIP+4.2,0);
  if(st===0){ // Garage
    b.box('#9fa5a7',28,.5,14,-21,-.25,0);b.box('#d9dcd9',28,.4,13.4,-21,5.7,0);b.box('#f5f8fb',28.4,.3,13.8,-21,6,0);b.box('#c9211f',28.1,.5,.12,-21,5.45,6.75);b.box('#c8b79c',28,5.6,.25,-21,2.8,-6.6);b.box('#c8b79c',.25,5.6,13,-34.9,2.8,0);
    for(const x of[-7.2,-16.4,-25.6,-34.8])b.box('#6b757b',.35,5.5,.35,x,2.75,6.5);
    for(const z of[-RAD,0,RAD])b.box('#4b555b',27,.12,.16,-21,GRIP+.12,z);b.box('#4b555b',8,.12,.16,-3.8,GRIP+.12,RAD);b.box('#4b555b',8,.12,.16,-3.8,GRIP+.12,-RAD);
    // Kommandoraum und Drehkreuze
    b.box('#e9ebe8',4.4,1,3.2,23,.5,8.6);b.box('#8fb3c6',4.2,1.3,3,23,1.65,8.6);b.box('#c9211f',4.8,.25,3.6,23,2.42,8.6);b.box('#f5f8fb',4.7,.18,3.5,23,2.6,8.6);
    for(const x of[1.9,3.2,4.5])b.box('#5c676e',.18,1.05,.8,x,.52,6.1);
    for(let r=0;r<4;r++)for(let i=0;i<9;i++)b.box('#7b858c',.05,.95,.05,-11.8+i*1.7,.47,6.75+r*1.5);for(let r=0;r<4;r++)b.box('#c9211f',13.6,.06,.05,-5,.95,6.75+r*1.5)}
  else{b.box('#8a6446',11,4.2,9,-15,2.1,-2);b.add(new THREE.CylinderGeometry(.01,8,3,4,1),'#f5f8fb',-15,5.7,-2,0,Math.PI/4);for(const z of[-6.55,2.55])for(const x of[-18.5,-15,-11.5])b.box('#f6d98a',1.4,1.2,.08,x,2.2,z)}
  g.add(mesh(b));
  const w=Bau();w.add(new THREE.TorusGeometry(RAD,.13,8,40),'#c9211f',0,0,0,Math.PI/2);for(let i=0;i<4;i++)w.box('#6b757b',RAD*2,.12,.22,0,0,0,0,i*Math.PI/4);w.cyl('#40494f',.5,.5,.6,0,0,0);const wm=mesh(w,0);wm.position.y=GRIP+.35;g.add(wm);wheels.push([wm,st]);
  for(const z of[1,-1]){const t=schild(st?'Zirmkogel 1.720 m':'Zirmkogelbahn',11,1.35,'#eef1f2','#1b2226',120);t.position.set(15.6,GRIP+1.62,z*5.23);if(z<0)t.rotation.y=Math.PI;g.add(t)}
  if(st){g.position.set(XB,YB,0);g.rotation.y=Math.PI}scene.add(g)}

/* ── Kabinen (Ursprung an der Klemme, Boden bei -4) ── */
const KA=1.25,KB=1.05,sf=(t,a)=>Math.sign(t)*Math.abs(t)**.5*a;
function haut(rows,cols,a0,a1,n){const P=[],C=[],I=[],c=new THREE.Color();rows.forEach(([y,s],r)=>{c.set(cols[r]);for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);P.push(sf(Math.cos(a),KA)*s,y-4,sf(Math.sin(a),KB)*s);C.push(c.r,c.g,c.b)}});
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){const k=r*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const inst=(g,m,n,sh)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=!!sh;o.count=0;scene.add(o);return o};
const ga=1.735,gb=2*Math.PI+1.407,ROT='#cf1f22';
const kR=(()=>{const b=Bau(),g=haut([[.05,.85],[.2,.96],[.5,1],[1,1]],[ROT,ROT,ROT,ROT],ga,gb,56),r=haut([[1.86,.965],[2.02,.93],[2.22,.72],[2.3,.02]],['#f4f6f6','#f4f6f6','#f4f6f6','#f4f6f6'],0,2*Math.PI,56),fl=haut([[.08,.02],[.05,.86]],['#40484d','#40484d'],0,2*Math.PI,40);
  for(const h of[g,r,fl]){const q=h.toNonIndexed(),c=q.attributes.color;b.add(q,'#'+new THREE.Color(c.getX(0),c.getY(0),c.getZ(0)).getHexString(),0,0,0)}
  for(const[x,z]of[[1.02,.86],[-1.02,.86],[1.02,-.86],[-1.02,-.86],[.54,1.02],[-.54,1.02]])b.box('#20272b',.08,.95,.08,x,-2.6,z);
  for(const x of[-.85,.85])b.box('#2f373c',.42,.12,1.5,x,-3.52,0);b.box('#4b555b',.12,1.75,.12,0,-.86,0);b.box('#4b555b',.9,.1,.5,0,-1.7,0);b.box('#39424a',.7,.24,.3,0,0,0);
  for(const x of[-.95,.95])b.box('#39424a',.5,.3,.16,x,-3.62,1.12);return inst(b.geo(),MAT2,NC,1)})();
const kG=inst(haut([[1,1.0],[1.86,.965]],['#8fc0d8','#8fc0d8'],ga,gb,56),new THREE.MeshLambertMaterial({color:'#7fb2cc',transparent:true,opacity:.36,side:2,depthWrite:false}),NC,0);
const kT=(()=>{const b=Bau();b.box(ROT,.5,.92,.05,0,-3.48,0);b.box('#20272b',.5,.07,.05,0,-2.12,0);for(const x of[-.22,.22])b.box('#20272b',.06,.9,.05,x,-2.58,0);b.box('#a9cddd',.4,.84,.02,0,-2.58,0);return inst(b.geo(),MAT,NC*2,1)})();

/* ── Leute ── */
const MAXP=360,WM=new THREE.MeshLambertMaterial({color:'#ffffff',vertexColors:true}),ig=f=>{const b=Bau();f(b);return b.geo()};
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
/* Akia, Palette, Rollstuhl */
const obj=(f)=>{const b=Bau();f(b);const m=mesh(b);m.visible=false;scene.add(m);return m};
const akia=obj(b=>{b.box('#e8b012',1.9,.22,.6,0,.5,0);b.box('#c9211f',1.5,.2,.5,-.1,.68,0);b.box('#f2f2ee',.35,.14,.4,.72,.7,0);b.add(new THREE.SphereGeometry(.13,8,6),'#e8b894',.72,.82,0);b.box('#4b555b',.08,.4,.5,-.7,.2,0);b.box('#4b555b',.08,.4,.5,.7,.2,0)}),
 pal=obj(b=>{b.box('#a87b4d',1.2,.14,.8,0,.07,0);b.box('#c79a66',.56,.5,.7,-.28,.4,0);b.box('#1f66c4',.54,.34,.7,.3,.32,0);b.box('#249a5c',.54,.34,.7,.3,.67,0);b.box('#d9b384',.5,.36,.6,-.28,.84,0);b.box('#4b555b',.06,1.1,.7,-.72,.6,0)}),
 roll=obj(b=>{b.box('#1f66c4',.5,.1,.5,0,.5,0);b.box('#1f66c4',.5,.5,.08,0,.78,-.25);for(const x of[-.3,.3])b.add(new THREE.TorusGeometry(.3,.035,6,18),'#30363a',x,.32,0,0,Math.PI/2)}),
 cross=obj(b=>{b.box('#f7f7f4',4.6,1.9,2,0,1.35,0);b.box('#c9211f',4.62,.3,2.02,0,1.2,0);b.box('#2c3840',.9,.7,1.8,2.05,1.75,0);b.box('#1660b8',.5,.18,1.2,1.5,2.4,0);for(const x of[-1.4,1.4])for(const z of[-.9,.9])b.cyl('#22292d',.38,.38,.3,x,.38,z,Math.PI/2)});
const flN=360,flg=new THREE.BufferGeometry();{const p=[];for(let i=0;i<flN;i++)p.push(rnd(-25,25),rnd(-15,15),rnd(-25,25));flg.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const fl=new THREE.Points(flg,new THREE.PointsMaterial({color:'#ffffff',size:.16,transparent:true,opacity:.9}));fl.frustumCulled=false;scene.add(fl);

/* ── Kamera ── */
const VIEW={tal:[[2,3.5,1.5,.0,.14,24],[4,2.4,-1,Math.PI-.25,.22,22]],garage:[[-15,3,2,-.3,.16,27]],berg:[[XB-5,YB+3.2,2,.12,.15,25],[XB-5,YB+2.6,-2,Math.PI+.1,.2,25]],strecke:[[560,190,0,.12,.2,900],[330,120,0,-.75,.16,330]],kabine:[[0,0,0,-1.15,.2,17]]};
const cam={v:'tal',s:0,g:VIEW.tal[0].slice(),c:VIEW.tal[0].slice(),kab:0};
function ansicht(v,s){if(v===cam.v&&s==null)s=(cam.s+1)%VIEW[v].length;s=s||0;const far=v!==cam.v&&!(v==='garage'&&cam.v==='tal'||v==='tal'&&cam.v==='garage');cam.v=v;cam.s=s;cam.g=VIEW[v][s].slice();if(v==='strecke'&&camr.aspect<1.7)cam.g[5]*=1.75/Math.max(.8,camr.aspect);if(v!=='strecke'&&camr.aspect<1.3)cam.g[5]*=1.25;if(far)cam.c=cam.g.slice()}
{const pt=new Map();let pd=0;cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}pd=0});
 const up=e=>{pt.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;const g=cam.g;
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;g[3]-=dx*.002}else{g[3]-=dx*.006;g[4]=clamp(g[4]+dy*.005,.03,1.3)}});
 const zoom=k=>{const b=VIEW[cam.v][0][5];cam.g[5]=clamp(cam.g[5]*k,b*.35,b*2.2)};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false})}

/* ── Zeichnen ── */
const rp=[],wp=new Map();let swing=0,clk3=0,qual=0;
const gspot=i=>{const r=i/8|0,k=i%8;return[r===1?-30.8+k*2.9:-10.5-k*2.9,RAD-r*RAD]};
const qPos=i=>{const n=14,r=i/n|0,k=i%n;return[(r%2?-11.4+k*.95:1-k*.95),7.5+r*1.5]};
const cabW=id=>{const r=rp[id];return r&&{x:r.x,y:r.y,z:r.z,r:r.r,s:r.s}};
const tp=(id,lx,ly,lz,o={})=>{const r=rp[id],c=Math.cos(r.r),s=Math.sin(r.r);o.x=r.x+c*lx+s*lz;o.z=r.z-s*lx+c*lz;o.y=r.y+ly;return o};
const TIME=[[7.5,'#5f8fc0','#f6d3ae','#ffd9a8'],[9.5,'#3f86c9','#cfe4f1','#fff0d6'],[14,'#3a80c6','#d3e6f2','#fff3de'],[16,'#4a78b4','#f4cfa4','#ffcf94'],[17.2,'#2c4a7c','#e0a289','#f0a884']];
function himmel(){const h=S.t/3600;let i=0;while(i<TIME.length-2&&h>TIME[i+1][0])i++;const a=TIME[i],b=TIME[i+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1),w=smooth(35,65,S.wind);
  sky.top.value.set(a[1]).lerp(colr(b[1]),t).lerp(colr('#8fa3b4'),w*.8);sky.bot.value.set(a[2]).lerp(colr(b[2]),t).lerp(colr('#c9d3da'),w*.8);scene.fog.color.copy(sky.bot.value);scene.fog.far=lerp(5200,1700,w);sun.color.set(a[3]).lerp(colr(b[3]),t);sun.intensity=lerp(.54,.22,w);fl.visible=w>.02||cam.v!=='strecke'&&S.wind>30}
function zeichne(dt,sdt){
  clk3+=dt;himmel();np=ns=0;const c=cam.c,g=cam.g;
  /* Kabinen */
  let nG=0;const sw=Math.sin(clk3*1.1)*S.wind*.0016;swing=lerp(swing,S.mode==='not'&&S.v>.1?.09:0,Math.min(1,dt*2));
  const place=(id,x,y,z,r,w,snap)=>{const o=rp[id]||(rp[id]={x,y,z,r});o.w=w;if(snap){const mv=sdt*2.2+.0001,dx=x-o.x,dz=z-o.z,l=Math.hypot(dx,dz);if(l>60||l<=mv){o.x=x;o.z=z}else{o.x+=dx/l*mv;o.z+=dz/l*mv}o.y=y;o.r=r}else{o.x=x;o.y=y;o.z=z;o.r=r}};
  S.slots.forEach((id,i)=>{if(id==null)return;const p=pos(tau(i));place(id,p.x,p.y,p.z,p.r,p.w)});
  S.gar.forEach((id,i)=>{const p=gspot(i);place(id,p[0],GRIP,p[1],i>=8?Math.PI:0,{st:-2},1)});
  S.ein.forEach(e=>{const t=clamp((tau(e.slot)-GIN)/12,0,1);place(e.cab,lerp(-10.5,0,t),GRIP,RAD,0,{st:-2},rp[e.cab]&&rp[e.cab].x<-13)});
  const cp=camr.position;
  for(let id=0;id<NC;id++){const o=rp[id];if(!o)continue;const L=o.w.st===-1,ds=Math.hypot(o.x-cp.x,o.y-cp.y,o.z-cp.z);o.s=cam.v==='strecke'?clamp(ds/105,1,8):L?clamp(ds/150,1,2):1;o.ds=ds;
    mat(A,o.x,o.y+(o.s-1)*2.9,o.z,L?sw*Math.sin(id*7+clk3*.7)*2+sw:0,o.r,L?swing*Math.sin(clk3*3+id):0,o.s);kR.setMatrixAt(nG,A);kG.setMatrixAt(nG,A);
    const op=o.w.st>=0?tuer(id,o.w):0;for(const sd of[-1,1]){D4.makeTranslation(sd*(.25+op*.5),0,1.04+Math.min(1,op*4)*.1);kT.setMatrixAt(nG*2+(sd>0?1:0),B4.multiplyMatrices(A,D4))}nG++;
    if(ds<75){const k=S.cab[id],wk=S.walk.filter(w=>w.cab===id&&!w.out),n=k.pax.length-wk.length;let ks=0;
      for(let j=0;j<n;j++){const lx=j%2?.78:-.78,q=tp(id,lx,-4.32,-.62+(j>>1)*.31);mann(k.pax[j],q.x,q.y,q.z,o.r+(j%2?-1:1)*Math.PI/2,{sit:1})}
      const N=k.inc&&S.inc.find(i=>i.id===k.inc);for(const p of k.pax)if((p.k==='ski'||p.k==='board')&&ks<8&&o.w.st!==-2){const bad=N&&N.k==='ski'&&ks===6;mat(D4,(ks%2?1:-1)*(.78+(ks>>1)*.12),-3.65,1.18+(bad?.05:0),bad?.5:0,0,bad?-.75:0);skiM(B4.multiplyMatrices(A,D4),bad?'#f0b21a':pick2(p.id));ks++}}}
  kR.count=kG.count=nG;kT.count=nG*2;
  /* Leute */
  const tal=Math.abs(c[0])<60&&c[1]<60,brg=c[0]>XB-60&&c[1]>YB-40;
  if(tal){S.q.slice(0,150).forEach((p,i)=>{const q=qPos(i);let o=wp.get(p.id);if(!o){o=[wp.first?q[0]:18,wp.first?q[1]:15];wp.set(p.id,o)}const dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz),m=sdt*1.7;let yaw=i<14?Math.PI:Math.PI/2*((i/14|0)%2?1:-1);if(l>m){o[0]+=dx/l*m;o[1]+=dz/l*m;yaw=Math.atan2(dx,dz)}else{o[0]=q[0];o[1]=q[1]}mann(p,o[0],.05+(l>m?Math.abs(Math.sin(clk3*7+p.id))*.05:0),o[1],yaw)});
    let f=S.inc.find(i=>i.cab!=null&&['tuer','ski','sturz','defekt'].includes(i.k)&&slotOf(i.cab)>=0),sx=8.6,sz=5.4,sy=Math.PI;if(f&&(f.s||f.k==='tuer')&&rp[f.cab]&&rp[f.cab].w.st===0){const q=tp(f.cab,.9,0,1.75);sx=q.x;sz=q.z;sy=Math.PI+.3}
    const o=wp.get('st')||[sx,sz];wp.set('st',o);const l=Math.hypot(sx-o[0],sz-o[1]),m=sdt*2.4;if(l>m){o[0]+=(sx-o[0])/l*m;o[1]+=(sz-o[1])/l*m}else{o[0]=sx;o[1]=sz}mann(STAFF,o[0],.05,o[1],sy);mann(STAFF,9,.05,-5.6,0);
    f=find('sturz');if(f&&rp[f.cab]){f.x??=clamp(rp[f.cab].x+2.6,3,9);mann({k:'ski',c:'#1f66c4',p:'#22262e',h:'#f0f0ec'},f.x,.2+f.p*.0,4.9,.5,{fall:-Math.PI/2*(1-f.p)});}
    f=find('tuer');if(f&&f.s<2&&rp[f.cab]){const q=tp(f.cab,0,-4,1.12);mann({k:'fuss',c:'#e35c93',p:'#22262e',h:'#f0f0ec'},q.x,q.y+.05,q.z,rp[f.cab].r+Math.PI+Math.sin(clk3*8)*.12*(f.s?0:1),{fall:.12})}}
  wp.first=0;if(wp.size>400)wp.clear(),wp.first=1;
  if(brg){S.qb.slice(0,40).forEach((p,i)=>{const q=stw(1,1-(i%14)*.95,7.5+(i/14|0)*1.4);mann(p,q[0],YB+.05,q[1],0)});for(const z of[5.6,-5.6]){const q=stw(1,8.6,z);mann(STAFF,q[0],YB+.05,q[1],z>0?0:Math.PI)}
    const f=find('berg');if(f){const q=stw(1,4,-5.6);mann({k:'board',c:'#ee7a26',p:'#22262e',h:'#1c2024'},q[0],YB+.2,q[1],1,{fall:-1.4*(1-smooth(.7,1,f.p))})}}
  for(const w of S.walk){if(w.st?!brg:!tal)continue;const o=rp[w.cab];if(!o)continue;const q=tp(w.cab,0,-4,1.3),by=w.st?YB:0;
    if(w.out){w.x??=q.x;w.z??=q.z;const e=stw(w.st,14+(w.p.id%5),-9.5-(w.p.id%3)),t=w.t/w.d;mann(w.p,lerp(w.x,e[0],t),by+.05,lerp(w.z,e[1],smooth(0,.6,t)),Math.atan2(e[0]-w.x,(e[1]-w.z)*1.4),{leer:t<.1})}
    else{const e=stw(w.st,1.6,6.9),t=smooth(0,1,w.t/w.d);mann(w.p,lerp(e[0],q.x,t),by+.05,lerp(e[1],q.z,t),Math.atan2(q.x-e[0],q.z-e[1]),{leer:t>.7})}}
  /* Skifahrer auf der Piste */
  if(S.t>8.6*3600&&S.t<16.7*3600)for(let i=0;i<34;i++){const k=((clk3*.0105*(1+i%3*.12)+i*.618)%1),x=lerp(1070,70,k),wv=Math.sin(clk3*.9+i*2),z=pisteZ(x)+wv*11+(i%5-2)*2,d=Math.hypot(x-cp.x,z-cp.z);if(d>420)continue;const y=ground(x,z)+.15,yaw=-Math.PI/2+Math.cos(clk3*.9+i*2)*.6;mann({k:'fuss',c:COL[i%11],p:'#2f3a55',h:'#1c2024'},x,y,z,yaw,{fall:.2});mat(D4,x,y+.02,z,Math.PI/2,yaw,0);D4.multiply(mat(B4,0,-.83,0));skiM(D4,'#d8302b')}
  raZeichne(camr.position);
  for(const m of[pJ,pL,pK,pH]){m.count=np;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}pS.count=ns;pS.instanceMatrix.needsUpdate=true;if(pS.instanceColor)pS.instanceColor.needsUpdate=true;kR.instanceMatrix.needsUpdate=kG.instanceMatrix.needsUpdate=kT.instanceMatrix.needsUpdate=true;
  /* Rettung und Material */
  akia.visible=pal.visible=roll.visible=cross.visible=false;const put=(m,x,y,z,r)=>{m.visible=true;m.position.set(x,y,z);m.rotation.y=r};
  const vf=find('verl'),mf=find('mat'),lf=find('lang'),into=(st,i,m,x,z)=>{const e=stw(st,x,z),t=smooth(0,1,i.p||0),q=rp[i.cab]?tp(i.cab,0,0,.9):{x:e[0],z:e[1]};put(m,lerp(e[0],q.x,t),(st?YB:0)+.05,lerp(e[1],q.z,t),(st?Math.PI:0))};
  if(vf){if(tal)put(cross,20,.0,-13,.4);if(vf.s<2)into(1,vf,akia,7.6,5.6);else if(vf.s===2&&rp[vf.cab]){const q=tp(vf.cab,0,-3.95,0);put(akia,q.x,q.y,q.z,rp[vf.cab].r)}else if(vf.s===3){const q=tp(vf.cab,0,-4,.6),t=smooth(0,1,vf.p);put(akia,lerp(q.x,18,t),.05,lerp(q.z,-10.5,t),t*.5)}}
  if(mf){if(mf.s<2)into(0,mf,pal,8,6.3);else if(mf.s===2&&rp[mf.cab]){const q=tp(mf.cab,0,-3.95,0);put(pal,q.x,q.y,q.z,rp[mf.cab].r)}else if(mf.s===3){const q=tp(mf.cab,0,-4,.6),e=stw(1,12,-7),t=smooth(0,1,mf.p);put(pal,lerp(q.x,e[0],t),YB+.05,lerp(q.z,e[1],t),0)}}
  if(lf){into(0,lf,roll,7.4,5.7);}
  if(akia.visible){akia.updateMatrixWorld()}
  if(roll.visible){np=pJ.count;mann({k:'fuss',c:'#8d3aa0',p:'#22262e',h:'#f0f0ec'},roll.position.x,roll.position.y-.32,roll.position.z,0,{sit:1});for(const m of[pJ,pL,pK,pH])m.count=np}
  if(vf&&(vf.s<2&&brg||vf.s===3&&tal)){np=pJ.count;for(const s of[-1.35,1.35])mann(RET,akia.position.x+s,akia.position.y,akia.position.z,-s);for(const m of[pJ,pL,pK,pH])m.count=np}
  for(const[w]of wheels)w.rotation.y=S.ph*VN/RAD;
  /* Kamera */
  if(cam.v==='kabine'){const o=rp[cam.kab];if(o){g[0]=c[0]=o.x;g[1]=c[1]=o.y-2.2;g[2]=c[2]=o.z}}
  const k=1-Math.exp(-dt*5);for(let i=0;i<6;i++)c[i]+=(g[i]-c[i])*k;
  const X=c[0]+c[5]*Math.sin(c[3])*Math.cos(c[4]),Z=c[2]+c[5]*Math.cos(c[3])*Math.cos(c[4]);let Y=c[1]+c[5]*Math.sin(c[4]);Y=Math.max(Y,ground(X,Z)+1.4);camr.position.set(X,Y,Z);camr.lookAt(c[0],c[1],c[2]);
  dome.position.set(X,0,Z);fl.position.set(X,Y,Z);const fp=flg.attributes.position;if(fl.visible){for(let i=0;i<flN;i++){let x=fp.getX(i)+dt*(2+S.wind*.25),y=fp.getY(i)-dt*2.2;if(x>25)x-=50;if(y<-15)y+=30;fp.setX(i,x);fp.setY(i,y)}fp.needsUpdate=true}
  const nah=cam.v!=='strecke'&&!qual;sun.castShadow=nah;sun.target.position.set(c[0],c[1],c[2]);sun.position.set(c[0]-38,c[1]+68,c[2]+52);
  ren.render(scene,camr)}
const pick2=i=>['#f2f2ee','#d8302b','#3a78c0','#f0b21a','#249a5c'][i%5];
const proj=(x,y,z)=>{v1.set(x,y,z).project(camr);return v1.z<1?[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight]:null};
function groesse(){const r=$('#sc').getBoundingClientRect();if(!r.width||!r.height)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,qual?1:1.5));ren.setSize(r.width,r.height,false);camr.aspect=r.width/r.height;camr.fov=camr.aspect<1.2?50:38;camr.updateProjectionMatrix()}
{const ro=new ResizeObserver(groesse);ro.observe($('#sc'))}
for(const m of[pJ,pL,pH,pS])m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);station(0);station(1);
