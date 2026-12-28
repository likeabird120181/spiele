'use strict';
/* Schwarzeggbahn: Stützen, Stationen, Sessel, Leute, Kamera. Landschaft und Material kommen aus grafik.js */
const HF='#1b5fa8';

/* ── Seil und Stützen ── */
{const b=Bau();TOW.forEach(([x,y],n)=>{const g=ground(x,0)-1,h=y-g-.6;b.st('metall').cyl('#a3acb0',.36,.62,h,x,g+h/2,0,0,0,0,20).st();for(const t of[.35,.68])b.cyl('#7b858c',lerp(.62,.36,t)+.06,lerp(.62,.36,t)+.06,.16,x,g+h*t,0,0,0,0,20);
  b.cyl('#b9bfc3',1.2,1.45,1.7,x,g+1.1,0,0,0,0,22);for(let i=0;i<10;i++)b.cyl('#4b555b',.05,.05,.2,x+Math.cos(i*.628)*.86,g+2,Math.sin(i*.628)*.86,0,0,0,6);b.wehe(2.3,.75,x-.6,g+1.2,.4);
  /* Joch, Rollenbatterien, Laufstege, Leiter */
  b.st('metall').rund('#7b858c',.7,.55,8.2,x,y-.72,0,.08).st();b.st('schnee').rund('#f5f8fb',.6,.13,5,x,y-.4,0,.05).st();
  for(const z of[-RAD,RAD]){const s=Math.sign(z);b.st('lack').rund(HF,4.1,.2,.14,x,y-.5,z-.26*s,.04).st();for(const q of[-1.05,1.05])b.st('metall').rund('#5b666d',1.7,.16,.12,x+q,y-.36,z-.18*s,.03).st();
    for(let i=0;i<8;i++){b.cyl('#22292d',.21,.21,.13,x-1.82+i*.52,y-.25,z,Math.PI/2,0,0,18);b.cyl('#f0c419',.09,.09,.15,x-1.82+i*.52,y-.25,z,Math.PI/2,0,0,10)}
    b.box('#5b666d',4,.05,.62,x,y-.95,z+.85*s);b.gel('#f0c419',y-.93,[[x-1.95,z+1.14*s],[x+1.95,z+1.14*s]]);b.stab('#5b666d',[x,y-.7,z+.2*s],[x,y-.95,z+.85*s],.05)}
  for(const s of[-.2,.2])b.stab('#d9dee1',[x-.78,g+2,s],[x-.5,y-.5,s],.026,5);for(let i=0;i<h*2.2;i++){const t=i/(h*2.2);b.box('#d9dee1',.026,.026,.4,x-lerp(.78,.5,t),g+2+t*(h-1.6),0)}
  const nr=n+1;b.st('lack').box('#f4f6f6',.05,.62,.62,x+.66,g+3.4,0).st();for(let i=0;i<nr&&i<5;i++)b.box('#22292d',.06,.34,.05,x+.67,g+3.4,(i-(Math.min(nr,5)-1)/2)*.11);wurf(x,0,h,1.1,.6);for(const z of[-RAD,RAD])wurf(x-SR.x/SR.y*h*.93,z-SR.z/SR.y*h*.93,3,1.6,.4)});scene.add(mesh(b));
  const P=ROPE.filter((p,i)=>i%2===0||i===ROPE.length-1),lm=new THREE.LineBasicMaterial({color:'#39424a'}),r=Bau();for(const z of[-RAD,RAD]){scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1],z))),lm));for(let k=0;k<P.length-1;k++)r.stab('#4a545b',[P[k][0],P[k][1],z],[P[k+1][0],P[k+1][1],z],.034,k<40||k>P.length-40?7:4)}scene.add(mesh(r,0))}

/* ── Stationen ── */
const wheels=[];
function station(st){const g=new THREE.Group(),b=Bau(),HL=33.5;
 b.st('schnee').box('#eaf0f6',64,.5,36,4,-.25,3).st();
  /* Förderband, Haltelinien */
  for(const[x,z]of[[4,RAD],[9,-RAD]]){b.st('x').box('#2a3034',11,.05,3.1,x,.02,z);for(let i=0;i<21;i++)b.box('#3d464b',.04,.058,3,x-5.2+i*.52,.02,z);b.st();for(const q of[-1.62,1.62])b.box('#f0c419',11,.07,.12,x,.02,z+q)}
  b.box('#d8302b',.18,.03,3,5,.06,RAD);b.box('#249a5c',.18,.03,3,9,.06,-RAD);for(let j=0;j<6;j++)b.box('#fff',.5,.03,.05,5.4,.06,RAD-1.175+j*.47);
  /* Tragwerk */
  for(const x of[1.5,15,28.5]){b.st('metall').rund('#6b757b',1,GRIP+.5,.8,x,(GRIP+.5)/2,0,.12).st();b.cyl('#b9bfc3',1,1.1,.5,x,.12,0,0,0,0,22);for(const s of[-1,1]){b.stab('#6b757b',[x,GRIP-.9,s*.2],[x,GRIP+.85,s*3.9],.16,10);b.box('#6b757b',.3,.3,8.6,x,GRIP+.72,0)}}
  /* Umlaufschiene mit Reifenförderer */
  const u=[];for(let t=0;t<=TS+.01;t+=TS/60){const p=stn(t);u.push([p[0],GRIP+.12,p[1]])}b.tube('#5b666d',u,.09);b.tube('#4b555b',u.map(p=>[p[0],p[1]+.5,p[2]]),.06);
  for(let t=T0*.3;t<TS-T0*.3;t+=.62){const p=stn(t),i=p[2];b.cyl('#1a1d20',.23,.23,.16,p[0],GRIP+.42,p[1],Math.PI/2,0,i,14);b.cyl(HF,.1,.1,.18,p[0],GRIP+.42,p[1],Math.PI/2,0,i,8)}
  /* Haube: Schale mit Fensterband, Fugen, Zierstreifen, Schnee */
  const s=new THREE.Shape(),W=4.7;s.moveTo(-W,0);s.lineTo(W,0);s.lineTo(W+.12,.5);s.lineTo(W,1.35);s.bezierCurveTo(W-.1,2.35,W-.9,2.85,W-2.2,2.95);s.lineTo(-W+2.2,2.95);s.bezierCurveTo(-W+.9,2.85,-W+.1,2.35,-W,1.35);s.lineTo(-W-.12,.5);s.closePath();
  const hg=new THREE.ExtrudeGeometry(s,{depth:HL,bevelEnabled:true,bevelSize:.5,bevelThickness:1.3,bevelSegments:7,curveSegments:14});hg.deleteAttribute('uv');b.add(hg,'#eef1f2',-3.6,GRIP+.75,0,0,Math.PI/2,0);const mx=-3.6+HL/2;
  for(const z of[-1,1]){b.st('lack').rund(HF,HL-.4,.36,.12,mx,GRIP+.72,z*5.24,.04).st();b.box('#26343e',11,.8,.1,1.9,GRIP+1.55,z*5.24);for(let i=0;i<5;i++)b.box('#d9dee1',.08,.84,.13,-3.4+i*2.65,GRIP+1.55,z*5.24);
    for(let x=-1;x<HL-4;x+=3.1)b.box('#aeb6ba',.035,1.5,.03,x,GRIP+1.55,z*5.215);b.box('#fff3d2',HL-3,.06,.16,mx,GRIP+.62,z*4.5);b.gel('#d9dee1',GRIP+3.72,[[-2,z*2.4],[HL-6,z*2.4]])}
  b.haube(HL-.6,5.6,.42,mx,GRIP+3.72,0,st+3);for(const z of[-1,1])b.wehe(5,.28,mx-6,GRIP+3.55,z*2.9,.24).wehe(6,.3,mx+5,GRIP+3.55,z*2.9,.22);
  for(let i=0;i<40;i++){const z=i%2?5.32:-5.32,l=.12+hash(i,63)*.42;b.add(new THREE.ConeGeometry(.03,l,5),'#dcecf8',-3+hash(i,64)*(HL-2),GRIP+.55-l/2,z,Math.PI)}
  /* Einfahrtsleuchten vorn */
  for(const z of[-RAD,RAD])b.cyl('#fff3d2',.16,.16,.08,HL-2.2,GRIP+1.7,z,0,0,Math.PI/2,16);
  if(st===0){/* Garage: Holzhalle mit Leimbindern */
    b.st('beton').box('#9fa5a7',28,.5,14,-21,-.22,0).st();b.box('#c8b79c',28,5.6,.25,-21,2.8,-6.7);b.box('#c8b79c',.25,5.6,13.2,-34.9,2.8,0);for(let i=0;i<6;i++)b.box('#26343e',3,1.3,.1,-32+i*4.4,4,-6.6);b.st('holz').box('#c39a6a',28,.18,13.6,-21,5.68,0).st();
    for(let i=0;i<7;i++)b.rund('#b98d5e',.3,.55,13.6,-8+i*-4.4,5.4,0,.04);b.box('#4b555b',28.5,.22,14,-21,5.9,0);b.haube(28.3,13.9,.75,-21,6,0,5);b.st('lack').rund(HF,28.6,.6,.18,-21,5.72,7.02,.05).st();b.box('#fff3d2',24,.06,.16,-21,5.52,3);b.box('#fff3d2',24,.06,.16,-21,5.52,-3);
    for(const x of[-7.2,-16.4,-25.6,-34.8]){b.st('metall').rund('#6b757b',.36,5.5,.36,x,2.75,6.6,.05).st();b.stab('#6b757b',[x,4.2,6.6],[x+1.4,5.5,6.6],.09,8)}
    for(const z of[-RAD,0,RAD])b.box('#4b555b',27,.14,.18,-21,GRIP+.12,z);b.box('#4b555b',8,.14,.18,-3.8,GRIP+.12,RAD);b.box('#4b555b',8,.14,.18,-3.8,GRIP+.12,-RAD);for(let i=0;i<9;i++)for(const z of[-RAD,0,RAD])b.stab('#5b666d',[-33+i*3,GRIP+.2,z],[-33+i*3,5.3,z],.04);
    /* Werkbank, Schrank */
    b.box('#a87b4d',4,.1,.9,-28,1,-6);b.box('#4b555b',3.8,.9,.7,-28,.5,-6);b.st('lack').rund(HF,1.2,2,.6,-24.6,1,-6.2,.05).st();
    /* Fahrstand */
    {const X=25,Z=8.8;b.rund('#e9ebe8',4.6,1.05,3.4,X,.5,Z,.08);b.box('#26343e',4.3,1.4,3.1,X,1.7,Z);for(const x of[-2.16,0,2.16])for(const z of[-1.56,1.56])b.box('#eef1f2',.1,1.45,.1,X+x,1.7,Z+z);b.st('lack').rund(HF,5.1,.3,3.9,X,2.55,Z,.1).st();b.haube(5,3.8,.36,X,2.68,Z,8);b.cyl('#d9dee1',.03,.03,2.2,X+1.8,3.8,Z,0,0,0,6);b.box('#fff3d2',3,.05,.14,X,2.38,Z-1.6)}
    /* Schranken und Warteschlange */
    for(let j=0;j<7;j++){b.st('lack').rund(HF,.2,1.2,.6,1.7-j,.58,6.2,.06).st();b.box('#22a061',.1,.04,.24,1.7-j,1.2,6.2);if(j<6)b.st('lack').rund('#f0c419',.8,.08,.06,1.2-j,.85,6.2,.02).st()}
    for(const x of[1.75,-4.35,-5,-11.1])b.gel(HF,.02,[[x,7],[x,18.6]]);for(let j=1;j<6;j++)for(const q of[1.7,-5])for(let i=0;i<5;i++){b.st('x').cyl('#f0c419',.03,.03,.9,q-j,.45,7.2+i*2.7,0,0,0,6).cyl('#c9211f',.034,.034,.12,q-j,.8,7.2+i*2.7,0,0,0,6).st()}
    /* Skiständer, Bank, Schneehaufen */
    for(let k=0;k<3;k++){const x=11+k*3,z=15.4;b.stab('#6b757b',[x,1.05,z],[x+2.6,1.05,z],.04);b.stab('#6b757b',[x,.25,z],[x+2.6,.25,z],.04);for(const q of[0,2.6])b.stab('#6b757b',[x+q,0,z+.25],[x+q,1.05,z],.04);for(let i=0;i<8;i++)for(const q of[0,.1])b.st('lack').box(['#d8302b','#3a78c0','#f2f2ee','#f0b21a','#249a5c'][(i*3+k)%5],.08,1.7,.03,x+.2+i*.31+q,.87,z+.1,.12).st()}
    b.wehe(4.6,1.5,33,-.1,13,.8).wehe(3.6,1.2,-12,-.1,-11,.7).wehe(5,1.3,31,-.1,-13,.7);const h=Bau();haus(h,21,-29,.12,1.15,1);haus(h,-3,-34,-.2,1,4);haus(h,43,-38,.35,.95,3);scene.add(mesh(h,0));for(const[x,z]of[[21,-29],[-3,-34],[43,-38]])wurf(x,z,8,6,.5)}
  else{const h=Bau();haus(h,XB+18,1,Math.PI/2,1.25,4);for(let i=0;i<4;i++){const x=XB+5+i*3.4,z=17;h.cyl('#d9dee1',.04,.04,2.5,x,YB+1.2,z,0,0,0,6);h.st('x').add(new THREE.ConeGeometry(1.5,.6,8),i%2?'#f2f2ee':HF,x,YB+2.5,z).st();h.cyl('#a87b4d',.6,.6,.06,x,YB+.75,z,0,0,0,14);h.cyl('#a87b4d',.2,.2,.45,x+.9,YB+.25,z,0,0,0,10)}
    /* Gipfelkreuz */
    {const x=XB+40,z=-26,y=ground(x,z);h.box('#6d4c33',.34,6.5,.34,x,y+3,z);h.box('#6d4c33',.34,.34,3.4,x,y+4.9,z);h.wehe(2,1,x,y-.2,z)}scene.add(mesh(h));b.wehe(4,1.2,29,-.1,12,.8)}
  g.add(mesh(b));
  /* Umlenkscheibe */
  const w=Bau();w.st('lack').add(new THREE.TorusGeometry(RAD,.13,10,56),HF,0,0,0,Math.PI/2).st();w.add(new THREE.TorusGeometry(RAD-.24,.05,6,48),'#4b555b',0,0,0,Math.PI/2);for(let i=0;i<4;i++)w.box('#7b858c',RAD*2-.1,.2,.16,0,0,0,0,i*Math.PI/4);w.cyl('#4b555b',.55,.6,.7,0,0,0,0,0,0,24);w.cyl('#d9dee1',.2,.2,.84,0,0,0,0,0,0,14);const wm=mesh(w,0);wm.position.y=GRIP+.35;g.add(wm);wheels.push([wm,st]);
  for(const z of[1,-1]){const t=schild(st?'Schwarzegg 1.720 m':'Schwarzeggbahn',11,1.3,'#eef1f2','#134a86',st?96:112,.12);t.position.set(20,GRIP+1.5,z*5.37);if(z<0)t.rotation.y=Math.PI;g.add(t)}
  if(!st){const pa=panorama(4.6,2.6,'Skigebiet Schwarzegg');pa.position.set(-11.5,2.1,21.4);g.add(pa);const q=Bau();q.box('#4b555b',4.9,2.9,.1,-11.5,2.1,21.4-.08);for(const x of[-2.2,2.2])q.box('#4b555b',.12,3.4,.12,-11.5+x,1.7,21.4-.12);q.haube(5,.6,.2,-11.5,3.56,21.4-.05);g.add(mesh(q))}
  if(st){g.position.set(XB,YB,0);g.rotation.y=Math.PI}scene.add(g)}

/* ── Sessel (Ursprung an der Klemme, Fahrtrichtung +x, Sitzfläche bei -3.6) ── */
const SW=2.86,seatZ=j=>-1.175+j*.47,PX=-.3,PY=-2.75;
const kR=(()=>{const b=Bau();b.st('metall').rund('#39424a',.85,.26,.3,0,.02,0,.06).st();for(const x of[-.3,.3])b.cyl('#22292d',.13,.13,.1,x,.2,.14,Math.PI/2,0,0,14);b.st('lack').rund('#f0c419',.34,.12,.34,0,.2,0,.04).st();
  b.tube('#5b666d',[[0,-.05,0],[-.06,-.8,0],[-.16,-1.6,0],[-.3,-2.3,0],[-.32,-2.72,0]],.065,9);b.cyl('#5b666d',.055,.055,SW,-.32,-2.72,0,Math.PI/2,0,0,10);b.st('metall').rund('#4b555b',.22,.3,.5,-.32,-2.68,0,.05).st();
  for(const z of[-1.44,1.44])b.tube('#5b666d',[[-.32,-2.72,z],[-.4,-3.2,z],[-.34,-3.66,z],[.1,-3.74,z],[.28,-3.7,z]],.034,7);b.tube('#5b666d',[[-.36,-2.72,0],[-.42,-3.2,0],[-.34,-3.68,0],[.1,-3.74,0]],.034,7);b.box('#4b555b',.42,.05,SW,.02,-3.71,0);
  for(let j=0;j<6;j++){const z=seatZ(j);b.st('x').rund('#1b242c',.48,.12,.44,.03,-3.62,z,.05).rund('#1b242c',.12,.66,.44,-.27,-3.24,z,.05,0,0,.12).rund('#e8871e',.13,.13,.36,-.22,-2.94,z,.045,0,0,.12);b.box('#33404b',.3,.012,.02,.06,-3.555,z).st()}
  b.st('lack').rund('#1b5fa8',.05,.34,1.5,-.42,-3.22,0,.02).st();for(const z of[-1.0,1.0])b.st('metall').rund('#5b666d',.16,.16,.2,-.3,-2.72,z*1.42,.04).st();return inst(b.geo(),MAT,NC,1)})();
const kB=(()=>{const b=Bau();for(const z of[-1.4,1.4])b.cyl('#d9dee1',.025,.025,.86,.35,-.33,z,0,0,.82,6);b.cyl('#d9dee1',.035,.035,2.8,.66,-.62,0,Math.PI/2,0,0,8);for(let j=0;j<6;j++){b.cyl('#d9dee1',.02,.02,.42,.72,-.83,seatZ(j),0,0,-.2,6);b.cyl('#5b666d',.025,.025,.34,.78,-1.02,seatZ(j),Math.PI/2,0,0,6)}return inst(b.geo(),MAT,NC,1)})();
const kG=(()=>{const g=new THREE.CylinderGeometry(1.12,1.12,2.95,26,1,true,1.0,2.5).toNonIndexed();g.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI/2));g.computeVertexNormals();return inst(g,Glas('#ee7d10',.55),NC,0)})();

/* ── Leute ── */
const MAXP=430,WM=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
const pJ=inst(LEUT.jacke(),WM,MAXP,1),pL=inst(LEUT.beine(),gehmat(),MAXP,1),pK=inst(LEUT.kopf(),WM.clone(),MAXP,0),pH=inst(LEUT.helm(),WM,MAXP,1),
 pQ=inst(ig(b=>{for(const x of[-.1,.1]){b.rund('#ffffff',.17,.18,.52,x,.84,.24,.06);b.rund('#eeeeee',.155,.5,.18,x,.58,.46,.05);b.rund('#4d4d4d',.155,.2,.31,x,.32,.53,.05)}}),WM,MAXP,1),
 pS=inst(LEUT.ski(.1),WM,620,1);
const gA=new THREE.InstancedBufferAttribute(new Float32Array(MAXP),1);pL.geometry.setAttribute('ga',gA);
const A=new THREE.Matrix4(),B4=new THREE.Matrix4(),D4=new THREE.Matrix4(),v1=new V3(),v2=new V3();let np=0,ns=0;
const mat=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>m.compose(v1.set(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz,'YXZ')),v2.set(s,s,s));
function skiM(m,c){if(ns<620){pS.setMatrixAt(ns,m);pS.setColorAt(ns++,colr(c))}}
function mann(p,x,y,z,yaw,o={}){if(np>=MAXP)return;const s=p.k==='kind'?.74:.96+((p.id|0)%7)*.014,i=np++;gA.array[i]=o.g||0;if(p.id&&!o.g&&!o.sit)yaw+=Math.sin(clk3*.45+p.id*1.7)*.22;mat(A,x,y,z,o.fall||0,yaw,0,s);pJ.setMatrixAt(i,A);pK.setMatrixAt(i,A);pH.setMatrixAt(i,A);pJ.setColorAt(i,colr(p.c));pH.setColorAt(i,colr(p.h));
  mat(D4,x,y-9e3,z);pL.setMatrixAt(i,o.sit?D4:A);pQ.setMatrixAt(i,o.sit?A:D4);pL.setColorAt(i,colr(p.p));pQ.setColorAt(i,colr(p.p));
  if(p.k==='ski'||p.k==='board'||p.k==='kind'){const bo=p.k==='board',q=o.sit?.2:.03;D4.makeRotationX(Math.PI/2+(o.sit?.12:0));D4.setPosition(0,q,o.sit?-.2:-.7);if(bo)D4.scale(v2.set(.7,.95,1.4));skiM(B4.multiplyMatrices(A,D4),p.p==='#22262e'?'#f2f2ee':p.h==='#f0f0ec'?'#d8302b':'#3a78c0')}}
const STAFF={k:'fuss',c:'#f4c50c',p:'#1b2a44',h:'#cf1f22'},RET={k:'fuss',c:'#d8302b',p:'#22262e',h:'#f0f0ec'},PAT={k:'fuss',c:'#e35c93',p:'#3b3f46',h:'#2a62a8'},MONO={x:0,z:0};
/* Akia, Palette, Rollstuhl */
const obj=(f)=>{const b=Bau();f(b);const m=mesh(b);m.visible=false;scene.add(m);return m};
const pal=obj(b=>{b.box('#a87b4d',1.2,.14,.8,0,.07,0);b.box('#c79a66',.56,.5,.7,-.28,.4,0);b.box('#1f66c4',.54,.34,.7,.3,.32,0);b.box('#249a5c',.54,.34,.7,.3,.67,0);b.box('#d9b384',.5,.36,.6,-.28,.84,0);b.box('#4b555b',.06,1.1,.7,-.72,.6,0)}),
 roll=obj(b=>{b.box('#1f66c4',.7,.14,.46,.05,.42,0);b.box('#1f66c4',.12,.42,.46,-.28,.66,0);b.box('#5b666d',.2,.32,.1,0,.2,0);b.box('#d8302b',1.6,.05,.13,.15,.05,0)}),
 cross=obj(b=>{b.box('#f7f7f4',4.6,1.9,2,0,1.35,0);b.box('#c9211f',4.62,.3,2.02,0,1.2,0);b.box('#2c3840',.9,.7,1.8,2.05,1.75,0);b.box('#1660b8',.5,.18,1.2,1.5,2.4,0);for(const x of[-1.4,1.4])for(const z of[-.9,.9])b.cyl('#22292d',.38,.38,.3,x,.38,z,Math.PI/2)});
const flN=520,flg=new THREE.BufferGeometry();{const p=[];for(let i=0;i<flN;i++)p.push(rnd(-25,25),rnd(-15,15),rnd(-25,25));flg.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const fl=new THREE.Points(flg,new THREE.PointsMaterial({color:0xffffff,map:FLOCKE,size:.2,transparent:true,opacity:.9,depthWrite:false}));fl.frustumCulled=false;scene.add(fl);

/* ── Kamera ── */
const VIEW={tal:[[4.5,2.8,3,.38,.19,19.5],[8,2.4,-1,Math.PI-.35,.2,24]],garage:[[-15,3,2,-.3,.16,27]],berg:[[XB-7,YB+3,3,-.35,.16,27],[XB-7,YB+2.6,-2,Math.PI-.4,.18,25]],strecke:[[560,190,0,.12,.2,900],[330,120,0,-.75,.16,330]],kabine:[[0,0,0,.75,.12,13]]};
const cam={v:'tal',s:0,g:VIEW.tal[0].slice(),c:VIEW.tal[0].slice(),kab:0};
function ansicht(v,s){if(v===cam.v&&s==null)s=(cam.s+1)%VIEW[v].length;s=s||0;const far=v!==cam.v&&!(v==='garage'&&cam.v==='tal'||v==='tal'&&cam.v==='garage');cam.v=v;cam.s=s;cam.g=VIEW[v][s].slice();if(v==='strecke'&&camr.aspect<1.7)cam.g[5]*=1.75/Math.max(.8,camr.aspect);if(v!=='strecke'&&camr.aspect<1.3)cam.g[5]*=1.25;if(far)cam.c=cam.g.slice()}
{const pt=new Map();let pd=0;cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}pd=0});
 const up=e=>{pt.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;const g=cam.g;
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;g[3]-=dx*.002}else{g[3]-=dx*.006;g[4]=clamp(g[4]+dy*.005,.03,1.3)}});
 const zoom=k=>{const b=VIEW[cam.v][0][5];cam.g[5]=clamp(cam.g[5]*k,b*.35,b*2.2)};cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false})}

/* ── Zeichnen ── */
const AK=new THREE.Matrix4(),rp=[],wp=new Map();let swing=0,clk3=0,qual=0;
const gspot=i=>{const r=i/16|0,k=i%16;return[r===1?-34+k*1.6:-10-k*1.6,RAD-r*RAD]};
const qPos=i=>{const r=i/6|0,b=r/7|0;return[1.2-(i%6)-b*6.7,7.4+(r%7)*1.75]};
const cabW=id=>{const r=rp[id];return r&&{x:r.x,y:r.y,z:r.z,r:r.r,s:r.s}};
const tp=(id,lx,ly,lz,o={})=>{const r=rp[id],c=Math.cos(r.r),s=Math.sin(r.r);o.x=r.x+c*lx+s*lz;o.z=r.z-s*lx+c*lz;o.y=r.y+ly;return o};
function zeichne(dt,sdt){
  clk3+=dt;{const w=himmel(30,58);fl.visible=w>.02||cam.v!=='strecke'&&S.wind>30}np=ns=0;const c=cam.c,g=cam.g;
  /* Kabinen */
  roll.visible=false;let nG=0;const sw=Math.sin(clk3*1.1)*S.wind*.0016;swing=lerp(swing,S.mode==='not'&&S.v>.1?.09:0,Math.min(1,dt*2));
  const place=(id,x,y,z,r,w,snap)=>{const o=rp[id]||(rp[id]={x,y,z,r});o.w=w;if(snap){const mv=sdt*2.2+.0001,dx=x-o.x,dz=z-o.z,l=Math.hypot(dx,dz);if(l>60||l<=mv){o.x=x;o.z=z}else{o.x+=dx/l*mv;o.z+=dz/l*mv}o.y=y;o.r=r}else{o.x=x;o.y=y;o.z=z;o.r=r}};
  S.slots.forEach((id,i)=>{if(id==null)return;const p=pos(tau(i));place(id,p.x,p.y,p.z,p.r,p.w)});
  S.gar.forEach((id,i)=>{const p=gspot(i);place(id,p[0],GRIP,p[1],i>=16?Math.PI:0,{st:-2},1)});
  S.ein.forEach(e=>{const t=clamp((tau(e.slot)-GIN)/8,0,1);place(e.cab,lerp(-10,0,t),GRIP,RAD,0,{st:-2},rp[e.cab]&&rp[e.cab].x<-13)});
  const cp=camr.position;
  for(let id=0;id<NC;id++){const o=rp[id];if(!o)continue;const L=o.w.st===-1,ds=Math.hypot(o.x-cp.x,o.y-cp.y,o.z-cp.z);o.s=cam.v==='strecke'?clamp(ds/105,1,8):L?clamp(ds/150,1,2):1;o.ds=ds;
    mat(A,o.x,o.y+(o.s-1)*2.9,o.z,L?sw*Math.sin(id*7+clk3*.7)*2+sw:0,o.r,L?swing*Math.sin(clk3*3+id):0,o.s);kR.setMatrixAt(nG,A);kG.setMatrixAt(nG,A);
    o.b=lerp(o.b??1,buegel(id,o.w),Math.min(1,dt*6));o.h=lerp(o.h??0,haube(id,o.w),Math.min(1,dt*3));const N=S.cab[id].inc&&S.inc.find(i=>i.id===S.cab[id].inc),wig=N&&N.k==='buegel'&&!N.s?Math.sin(clk3*9)*.06:0;
    mat(D4,PX,PY,0,0,0,o.b*1.75+wig);kB.setMatrixAt(nG,B4.multiplyMatrices(A,D4));mat(D4,PX+.1,PY-.25,0,0,0,o.h*1.95);kG.setMatrixAt(nG,B4.multiplyMatrices(A,D4));nG++;
    if(ds<95){AK.copy(A);const k=S.cab[id];k.pax.forEach((p,j)=>{const z=k.pax.length<4?j+1:j,rutsch=N&&N.k==='kind'&&j===1?1-N.p:0,q=tp(id,.02+rutsch*.3,-4.42-rutsch*.32+(p.k==='kind'?.22:0),seatZ(z));mann(rutsch?{...p,k:'kind'}:p,q.x,q.y+(rutsch&&p.k!=='kind'?.22:0),q.z,o.r+Math.PI/2,{sit:1})});
      if(k.cargo==='verl'&&!(N&&N.s===3))[PAT,RET].forEach((p,j)=>{const q=tp(id,.02,-4.42,seatZ(j+2));mann(p,q.x,q.y,q.z,o.r+Math.PI/2,{sit:1})});
      if(N&&N.k==='ski'){mat(D4,.35,-4.05,1.1,.9,.5,1.1);D4.scale(v2.set(.45,.85,1));skiM(B4.multiplyMatrices(AK,D4),'#f0b21a')}
      if(k.wait&&o.w.st===0)k.wait.forEach((p,j)=>{const t=smooth(0,1,clamp((k.wt-j*.08)/3.2,0,1)),z=RAD+seatZ(k.wait.length<4?j+1:j),x0=1.2-j;if(p.k==='mono'){roll.visible=true;MONO.x=lerp(x0,4.5,t);MONO.z=lerp(6.6,z,t)}else mann(p,lerp(x0,4.5,t),.05,lerp(6.6,z,t),lerp(Math.PI,Math.PI/2,smooth(.5,1,t)))})}}
  kR.count=kG.count=kB.count=nG;
  /* Leute */
  const tal=Math.abs(c[0])<60&&c[1]<60,brg=c[0]>XB-60&&c[1]>YB-40;
  if(tal){S.q.slice(0,126).forEach((p,i)=>{const q=qPos(i);let o=wp.get(p.id);if(!o){o=[wp.first?q[0]:-14,wp.first?q[1]:20];wp.set(p.id,o)}const dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz),m=sdt*1.7;let yaw=Math.PI;if(l>m){o[0]+=dx/l*m;o[1]+=dz/l*m;yaw=Math.atan2(dx,dz)}else{o[0]=q[0];o[1]=q[1]}mann(p,o[0],.05,o[1],yaw,{g:l>m?1+(clk3*7+p.id)%6.283:0})});
    let f=S.inc.find(i=>i.cab!=null&&['buegel','kind','ski','sturz','defekt'].includes(i.k)&&slotOf(i.cab)>=0),sx=7.6,sz=5.6,sy=-2.2;if(f&&(f.s||f.k==='buegel'||f.k==='kind')&&rp[f.cab]&&rp[f.cab].w.st===0){const q=tp(f.cab,.95,0,.9);sx=q.x;sz=q.z;sy=-Math.PI/2}
    const o=wp.get('st')||[sx,sz];wp.set('st',o);const l=Math.hypot(sx-o[0],sz-o[1]),m=sdt*2.4;if(l>m){o[0]+=(sx-o[0])/l*m;o[1]+=(sz-o[1])/l*m}else{o[0]=sx;o[1]=sz}mann(STAFF,o[0],.05,o[1],sy);mann(STAFF,8,.05,-5.8,0);
    f=find('sturz');if(f&&rp[f.cab]){mann({k:'ski',c:'#1f66c4',p:'#22262e',h:'#f0f0ec'},7,.2,3.6,.9,{fall:-Math.PI/2*(1-f.p)});}
    f=find('tuer');if(f&&f.s<2&&rp[f.cab]){const q=tp(f.cab,0,-4,1.12);mann({k:'fuss',c:'#e35c93',p:'#22262e',h:'#f0f0ec'},q.x,q.y+.05,q.z,rp[f.cab].r+Math.PI+Math.sin(clk3*8)*.12*(f.s?0:1),{fall:.12})}}
  wp.first=0;if(wp.size>400)wp.clear(),wp.first=1;
  if(brg){S.qb.slice(0,40).forEach((p,i)=>{const q=stw(1,1-(i%14)*.95,7.5+(i/14|0)*1.4);mann(p,q[0],YB+.05,q[1],0)});for(const z of[5.6,-5.6]){const q=stw(1,8.6,z);mann(STAFF,q[0],YB+.05,q[1],z>0?0:Math.PI)}
    const f=find('berg');if(f){const q=stw(1,4,-5.6);mann({k:'board',c:'#ee7a26',p:'#22262e',h:'#1c2024'},q[0],YB+.2,q[1],1,{fall:-1.4*(1-smooth(.7,1,f.p))});if(!f.v)mann({k:'ski',c:'#19a0b4',p:'#2f3a55',h:'#c9312c'},q[0]+1.7,YB+.2,q[1]+.8,2.4,{fall:-1.4*(1-smooth(.6,.9,f.p))})}}
  for(const w of S.walk){if(!brg||w.t<0)continue;w.x0??=XB-9;const j=w.j,t=w.t/w.d,z0=RAD-seatZ(j),x=w.x0+t*(10+j*.8),z=z0+smooth(.25,1,t)*(9+j*.9),dz=(smooth(.25,1,t+.02)-smooth(.25,1,t))*(9+j*.9);mann(w.p,x,YB+.05,z,Math.atan2(.02*(10+j*.8),dz),{fall:.08})}
  /* Skifahrer auf der Piste */
  if(S.t>8.6*3600&&S.t<16.7*3600)for(let i=0;i<34;i++){const k=((clk3*.0105*(1+i%3*.12)+i*.618)%1),x=lerp(1070,70,k),wv=Math.sin(clk3*.9+i*2),z=pisteZ(x)+wv*11+(i%5-2)*2,d=Math.hypot(x-cp.x,z-cp.z);if(d>420)continue;const y=ground(x,z)+.15,yaw=-Math.PI/2+Math.cos(clk3*.9+i*2)*.6;mann({k:'ski',c:COL[i%11],p:'#2f3a55',h:'#1c2024'},x,y,z,yaw,{fall:.12})}
  raZeichne(camr.position);
  for(const m of[pJ,pL,pQ,pK,pH]){m.count=np;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}pS.count=ns;pS.instanceMatrix.needsUpdate=true;if(pS.instanceColor)pS.instanceColor.needsUpdate=true;kR.instanceMatrix.needsUpdate=kG.instanceMatrix.needsUpdate=kB.instanceMatrix.needsUpdate=true;
  /* Rettung und Material */
  pal.visible=cross.visible=false;const put=(m,x,y,z,r,s=1)=>{m.visible=true;m.position.set(x,y,z);m.rotation.y=r;m.scale.setScalar(s)};
  const vf=find('verl'),mf=find('mat'),lf=find('lang');np=pJ.count;
  if(vf){if(tal)put(cross,24,0,-13,.4);if(vf.s<2&&brg)[PAT,RET].forEach((p,j)=>{const e=stw(1,8.5+j,5.8),t=smooth(0,1,vf.p),q=vf.cab!=null&&rp[vf.cab]&&vf.p>0?tp(vf.cab,.6,0,seatZ(j+2)):{x:e[0],z:e[1]};mann(p,lerp(e[0],q.x,t),YB+.05,lerp(e[1],q.z,t),vf.p>0?-Math.PI/2:0)});
    if(vf.s===3&&tal)[PAT,RET].forEach((p,j)=>{const q=tp(vf.cab,.6,0,seatZ(j+2)),t=smooth(0,1,vf.p);mann(p,lerp(q.x,22,t),.05,lerp(q.z,-10.6-j*.8,t),2.2)})}
  if(mf){const q=mf.cab!=null&&rp[mf.cab]?tp(mf.cab,.05,-3.56,0):null,yw=q?rp[mf.cab].r+Math.PI/2:0;if(mf.s<2){const t=q?smooth(0,1,mf.p):0;if(tal)put(pal,lerp(9,q?q.x:9,t),lerp(.05,q?q.y:0,t),lerp(6.4,q?q.z:0,t),t*yw,.72)}else if(mf.s===2)put(pal,q.x,q.y,q.z,yw,.72);else if(brg){const e=stw(1,13,-8),t=smooth(0,1,mf.p);put(pal,lerp(q.x,e[0],t),lerp(q.y,YB+.05,t),lerp(q.z,e[1],t),yw,.72)}}
  if(lf&&lf.cab==null&&tal){MONO.x=4.2;MONO.z=7.2;roll.visible=true}
  if(roll.visible){roll.position.set(MONO.x,.05,MONO.z);roll.rotation.y=lf&&lf.cab!=null?0:Math.PI/2;mann({k:'fuss',c:'#8d3aa0',p:'#22262e',h:'#f0f0ec'},MONO.x-.05,-.25,MONO.z,roll.rotation.y+Math.PI/2,{sit:1})}
  for(const m of[pJ,pL,pQ,pK,pH])m.count=np;
  for(const[w]of wheels)w.rotation.y=S.ph*VN/RAD;
  /* Kamera */
  if(cam.v==='kabine'){const o=rp[cam.kab];if(o){g[0]=c[0]=o.x;g[1]=c[1]=o.y-2.7;g[2]=c[2]=o.z}}
  const k=1-Math.exp(-dt*5);for(let i=0;i<6;i++)c[i]+=(g[i]-c[i])*k;
  const X=c[0]+c[5]*Math.sin(c[3])*Math.cos(c[4]),Z=c[2]+c[5]*Math.cos(c[3])*Math.cos(c[4]);let Y=c[1]+c[5]*Math.sin(c[4]);Y=Math.max(Y,ground(X,Z)+1.4);if(cam.v==='kabine'&&rp[cam.kab]&&rp[cam.kab].w.st>=0)Y=Math.min(Y,rp[cam.kab].y-1.1);camr.position.set(X,Y,Z);camr.lookAt(c[0],c[1],c[2]);
  dome.position.set(X,0,Z);fl.position.set(X,Y,Z);const fp=flg.attributes.position;if(fl.visible){for(let i=0;i<flN;i++){let x=fp.getX(i)+dt*(2+S.wind*.25),y=fp.getY(i)-dt*2.2;if(x>25)x-=50;if(y<-15)y+=30;fp.setX(i,x);fp.setY(i,y)}fp.needsUpdate=true}
  sonne(c[0],c[1],c[2],cam.v!=='strecke'&&qual<2);leben(dt,camr.position);gA.needsUpdate=true;ren.render(scene,camr)}
const pick2=i=>['#f2f2ee','#d8302b','#3a78c0','#f0b21a','#249a5c'][i%5];
const proj=(x,y,z)=>{v1.set(x,y,z).project(camr);return v1.z<1?[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight]:null};
function groesse(){const r=$('#sc').getBoundingClientRect();if(!r.width||!r.height)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1.5,1,.8][qual]));ren.setSize(r.width,r.height,false);camr.aspect=r.width/r.height;camr.fov=camr.aspect<1.2?50:38;camr.updateProjectionMatrix()}
{const ro=new ResizeObserver(groesse);ro.observe($('#sc'))}
for(const m of[pJ,pL,pQ,pH,pS])m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);station(0);station(1);kt.needsUpdate=true;
