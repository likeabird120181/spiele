'use strict';
/* Zirmkogelbahn: Stützen, Stationen, Kabinen, Leute, Kamera. Landschaft und Material kommen aus grafik.js */
const HF='#cf1f22';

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
function station(st){const g=new THREE.Group(),b=Bau(),HL=28;
  b.st('beton').box('#a9aeb0',42,.5,34,7,-.25,2).st();for(const z of[-7,7])b.box('#9a9f9f',30,.06,5.4,9,.02,z);
  for(const z of[-4.35,4.35]){b.box('#f0c419',LANE+3,.03,.14,LANE/2-1,.03,z);for(let i=0;i<30;i++)b.box('#dcd8cc',.36,.025,.34,-1.4+i*.62,.03,z+Math.sign(z)*.4)}
  for(let i=0;i<5;i++)for(const s of[-1,1])b.box('#fff',.12,.03,.9,3+i*2.2,.055,s*6.2,0,s*.6);b.box('#f0c419',.16,.03,5.6,LANE+1.6,.03,RAD);b.box('#f0c419',.16,.03,5.6,LANE+1.6,.03,-RAD);
  /* Tragwerk */
  for(const x of[1.5,12.5,23]){b.st('metall').rund('#6b757b',1,GRIP+.5,.8,x,(GRIP+.5)/2,0,.12).st();b.cyl('#b9bfc3',1,1.1,.5,x,.12,0,0,0,0,22);for(const s of[-1,1]){b.stab('#6b757b',[x,GRIP-.9,s*.2],[x,GRIP+.85,s*3.9],.16,10);b.box('#6b757b',.3,.3,8.6,x,GRIP+.72,0)}}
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
    b.st('beton').box('#9fa5a7',28,.5,14,-21,-.25,0).st();b.box('#c8b79c',28,5.6,.25,-21,2.8,-6.7);b.box('#c8b79c',.25,5.6,13.2,-34.9,2.8,0);for(let i=0;i<6;i++)b.box('#26343e',3,1.3,.1,-32+i*4.4,4,-6.6);b.st('holz').box('#c39a6a',28,.18,13.6,-21,5.68,0).st();
    for(let i=0;i<7;i++)b.rund('#b98d5e',.3,.55,13.6,-8+i*-4.4,5.4,0,.04);b.box('#4b555b',28.5,.22,14,-21,5.9,0);b.haube(28.3,13.9,.75,-21,6,0,5);b.st('lack').rund(HF,28.6,.6,.18,-21,5.72,7.02,.05).st();b.box('#fff3d2',24,.06,.16,-21,5.52,3);b.box('#fff3d2',24,.06,.16,-21,5.52,-3);
    for(const x of[-7.2,-16.4,-25.6,-34.8]){b.st('metall').rund('#6b757b',.36,5.5,.36,x,2.75,6.6,.05).st();b.stab('#6b757b',[x,4.2,6.6],[x+1.4,5.5,6.6],.09,8)}
    for(const z of[-RAD,0,RAD])b.box('#4b555b',27,.14,.18,-21,GRIP+.12,z);b.box('#4b555b',8,.14,.18,-3.8,GRIP+.12,RAD);b.box('#4b555b',8,.14,.18,-3.8,GRIP+.12,-RAD);for(let i=0;i<9;i++)for(const z of[-RAD,0,RAD])b.stab('#5b666d',[-33+i*3,GRIP+.2,z],[-33+i*3,5.3,z],.04);
    /* Werkbank, Schrank */
    b.box('#a87b4d',4,.1,.9,-28,1,-6);b.box('#4b555b',3.8,.9,.7,-28,.5,-6);b.st('lack').rund(HF,1.2,2,.6,-24.6,1,-6.2,.05).st();
    /* Fahrstand */
    {const X=23,Z=8.7;b.rund('#e9ebe8',4.6,1.05,3.4,X,.5,Z,.08);b.box('#26343e',4.3,1.4,3.1,X,1.7,Z);for(const x of[-2.16,0,2.16])for(const z of[-1.56,1.56])b.box('#eef1f2',.1,1.45,.1,X+x,1.7,Z+z);b.st('lack').rund(HF,5.1,.3,3.9,X,2.55,Z,.1).st();b.haube(5,3.8,.36,X,2.68,Z,8);b.cyl('#d9dee1',.03,.03,2.2,X+1.8,3.8,Z,0,0,0,6);b.box('#fff3d2',3,.05,.14,X,2.38,Z-1.6)}
    /* Drehkreuze und Warteschlange */
    for(const x of[1.9,3.2,4.5]){b.st('lack').rund('#e9ebe8',.26,1.1,.9,x,.55,6.1,.07).st();b.box('#22a061',.12,.04,.3,x,1.12,5.9);b.box('#22292d',.2,.18,.06,x,.95,6.56);for(let i=0;i<3;i++)b.stab('#d9dee1',[x+.15,.85,6.1],[x+.62,.85+Math.sin(i*2.1)*.12,6.1+Math.cos(i*2.1)*.32],.02,5)}
    for(let r=0;r<4;r++)b.gel(HF,-.02,[[-11.8,6.75+r*1.5],[1.8,6.75+r*1.5]]);
    /* Skiständer, Bank, Schneehaufen */
    for(let k=0;k<3;k++){const x=11+k*3,z=15.4;b.stab('#6b757b',[x,1.05,z],[x+2.6,1.05,z],.04);b.stab('#6b757b',[x,.25,z],[x+2.6,.25,z],.04);for(const q of[0,2.6])b.stab('#6b757b',[x+q,0,z+.25],[x+q,1.05,z],.04);for(let i=0;i<8;i++)for(const q of[0,.1])b.st('lack').box(['#d8302b','#3a78c0','#f2f2ee','#f0b21a','#249a5c'][(i*3+k)%5],.08,1.7,.03,x+.2+i*.31+q,.87,z+.1,.12).st()}
    b.wehe(4.6,1.5,33,-.1,13,.8).wehe(3.6,1.2,-12,-.1,-11,.7).wehe(5,1.3,31,-.1,-13,.7);const h=Bau();haus(h,21,-29,.12,1.15,1);haus(h,-3,-34,-.2,1,4);haus(h,43,-38,.35,.95,3);scene.add(mesh(h,0));for(const[x,z]of[[21,-29],[-3,-34],[43,-38]])wurf(x,z,8,6,.5)}
  else{const h=Bau();haus(h,XB+18,1,Math.PI/2,1.25,4);for(let i=0;i<4;i++){const x=XB+5+i*3.4,z=17;h.cyl('#d9dee1',.04,.04,2.5,x,YB+1.2,z,0,0,0,6);h.st('x').add(new THREE.ConeGeometry(1.5,.6,8),i%2?'#f2f2ee':HF,x,YB+2.5,z).st();h.cyl('#a87b4d',.6,.6,.06,x,YB+.75,z,0,0,0,14);h.cyl('#a87b4d',.2,.2,.45,x+.9,YB+.25,z,0,0,0,10)}
    /* Gipfelkreuz */
    {const x=XB+40,z=-26,y=ground(x,z);h.box('#6d4c33',.34,6.5,.34,x,y+3,z);h.box('#6d4c33',.34,.34,3.4,x,y+4.9,z);h.wehe(2,1,x,y-.2,z)}scene.add(mesh(h));b.wehe(4,1.2,29,-.1,12,.8)}
  g.add(mesh(b));
  /* Umlenkscheibe */
  const w=Bau();w.st('lack').add(new THREE.TorusGeometry(RAD,.13,10,56),HF,0,0,0,Math.PI/2).st();w.add(new THREE.TorusGeometry(RAD-.24,.05,6,48),'#4b555b',0,0,0,Math.PI/2);for(let i=0;i<4;i++)w.box('#7b858c',RAD*2-.1,.2,.16,0,0,0,0,i*Math.PI/4);w.cyl('#4b555b',.55,.6,.7,0,0,0,0,0,0,24);w.cyl('#d9dee1',.2,.2,.84,0,0,0,0,0,0,14);const wm=mesh(w,0);wm.position.y=GRIP+.35;g.add(wm);wheels.push([wm,st]);
  for(const z of[1,-1]){const t=schild(st?'Zirmkogel 1.720 m':'Zirmkogelbahn',11,1.3,'#eef1f2','#a5171a',st?96:112,.12);t.position.set(15.6,GRIP+1.5,z*5.37);if(z<0)t.rotation.y=Math.PI;g.add(t)}
  if(!st){const pa=panorama(4.6,2.6,'Skigebiet Zirmkogel');pa.position.set(-11.5,2.1,14.4);g.add(pa);const q=Bau();q.box('#4b555b',4.9,2.9,.1,-11.5,2.1,14.4-.08);for(const x of[-2.2,2.2])q.box('#4b555b',.12,3.4,.12,-11.5+x,1.7,14.4-.12);q.haube(5,.6,.2,-11.5,3.56,14.4-.05);g.add(mesh(q))}
  if(st){g.position.set(XB,YB,0);g.rotation.y=Math.PI}scene.add(g)}

/* ── Kabinen (Ursprung an der Klemme, Boden bei -4) ── */
const KA=1.25,KB=1.05,sf=(t,a)=>Math.sign(t)*Math.abs(t)**.5*a;
function haut(rows,cols,a0,a1,n){const P=[],C=[],I=[],c=new THREE.Color();rows.forEach(([y,s],r)=>{c.set(cols[r]||cols[0]);for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);P.push(sf(Math.cos(a),KA)*s,y-4,sf(Math.sin(a),KB)*s);C.push(c.r,c.g,c.b)}});
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){const k=r*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const ga=1.735,gb=2*Math.PI+1.407,ROT='#cf1f22',ZP=2*Math.PI;
const kR=(()=>{const b=Bau(),H=(k,rows,col,a=ga,e=gb,n=60)=>b.st(k).add(haut(rows,[col],a,e,n),col).st();
  H('lack',[[.02,.72],[.08,.88],[.2,.965],[.5,1],[.96,1]],ROT);H('lack',[[.6,1.007],[.7,1.007]],'#f4f6f6');H('x',[[.96,1.004],[1.03,1.004]],'#20272b');H('x',[[1.82,.972],[1.9,.966]],'#20272b');H('x',[[.05,.86],[.02,.02]],'#40484d',0,ZP,40);H('x',[[.07,.02],[.07,.9]],'#565e63',0,ZP,40);
  H('lack',[[1.88,.972],[1.98,.95],[2.1,.86],[2.2,.68],[2.24,.4],[2.25,.02]],'#f4f6f6',0,ZP);H('x',[[1.95,.94],[1.96,.02]],'#dfe3e4',0,ZP,32);H('schnee',[[2.16,.8],[2.26,.7],[2.31,.45],[2.32,.02]],'#f5f8fb',0,ZP,36);
  for(const[x,z]of[[1.05,.8],[-1.05,.8],[1.05,-.8],[-1.05,-.8]])b.box('#20272b',.06,.88,.06,x,-2.58,z);for(const x of[-.55,.55])b.box('#20272b',.07,1.86,.09,x,-3.02,1.02);for(const x of[-.36,.36])b.box('#20272b',.045,.86,.03,x,-2.58,-1.035);
  /* Sitzbänke, Haltestange, Deckenlicht */
  for(const x of[-.85,.85]){b.st('x').rund('#2f373c',.44,.1,1.5,x,-3.52,0,.04).rund('#2f373c',.1,.5,1.5,x+Math.sign(x)*.2,-3.2,0,.04).st();b.box('#4b555b',.3,.4,.08,x,-3.75,0)}b.stab('#d9dee1',[0,-3.93,0],[0,-2.05,0],.022);b.box('#fff3d2',.9,.02,.12,0,-2.06,0);
  /* Gehänge mit Federung und Klemme */
  b.tube('#5b666d',[[0,-.05,0],[0,-.7,0],[0,-1.35,0],[0,-1.72,0]],.075,9);b.st('metall').rund('#4b555b',1.1,.12,.55,0,-1.7,0,.04).st();for(const x of[-.42,.42])b.cyl('#22292d',.08,.08,.14,x,-1.8,0,0,0,0,10);b.st('metall').rund('#39424a',.85,.26,.3,0,.02,0,.06).st();b.cyl('#22292d',.13,.13,.1,-.32,.2,.14,Math.PI/2,0,0,14);b.cyl('#22292d',.13,.13,.1,.32,.2,.14,Math.PI/2,0,0,14);b.st('lack').rund('#f0c419',.34,.12,.34,0,.2,0,.04).st();
  /* Skiköcher */
  for(const x of[-.95,.95]){b.st('x').rund('#2a3238',.56,.26,.2,x,-3.66,1.12,.04).st();b.box('#5b666d',.56,.04,.18,x,-2.95,1.12)}
  return inst(b.geo(),MAT2,NC,1)})();
const kG=inst(haut([[1.02,1.0],[1.4,.99],[1.84,.968]],['#8fc0d8'],ga,gb,60),Glas('#7fa9c0',.22),NC,0);kG.geometry.deleteAttribute('color');
const kT=(()=>{const b=Bau();b.st('lack').rund(ROT,.5,.92,.05,0,-3.48,0,.02).box('#f4f6f6',.5,.1,.055,0,-3.35,0).st();b.box('#20272b',.5,.07,.05,0,-2.12,0);for(const x of[-.22,.22])b.box('#20272b',.06,.9,.05,x,-2.58,0);b.st('fenster').box('#a9cddd',.4,.84,.02,0,-2.58,0).st();return inst(b.geo(),MAT,NC*2,1)})();

/* ── Leute ── */
const MAXP=360,WM=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
const pJ=inst(LEUT.jacke(),WM,MAXP,1),pL=inst(LEUT.beine(),gehmat(),MAXP,1),pK=inst(LEUT.kopf(),WM.clone(),MAXP,0),pH=inst(LEUT.helm(),WM,MAXP,1),
 pS=inst(LEUT.ski(.05),WM,520,1);
const gA=new THREE.InstancedBufferAttribute(new Float32Array(MAXP),1);pL.geometry.setAttribute('ga',gA);
const A=new THREE.Matrix4(),B4=new THREE.Matrix4(),D4=new THREE.Matrix4(),v1=new V3(),v2=new V3();let np=0,ns=0;
const mat=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>m.compose(v1.set(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz,'YXZ')),v2.set(s,s,s));
function skiM(m,c){if(ns<520){pS.setMatrixAt(ns,m);pS.setColorAt(ns++,colr(c))}}
function mann(p,x,y,z,yaw,o={}){if(np>=MAXP)return;const s=p.k==='kind'?.74:.96+((p.id|0)%7)*.014,i=np++;gA.array[i]=o.g||0;if(p.id&&!o.g&&!o.sit)yaw+=Math.sin(clk3*.45+p.id*1.7)*.22;mat(A,x,y,z,o.fall||0,yaw,0,s);pJ.setMatrixAt(i,A);pK.setMatrixAt(i,A);pH.setMatrixAt(i,A);pJ.setColorAt(i,colr(p.c));pH.setColorAt(i,colr(p.h));
  if(o.sit){mat(D4,x,y-9e3,z);pL.setMatrixAt(i,D4)}else pL.setMatrixAt(i,A);pL.setColorAt(i,colr(p.p));
  if(!o.sit&&!o.leer&&(p.k==='ski'||p.k==='board')){mat(D4,.33,.12,.05,.1,0,0);skiM(B4.multiplyMatrices(A,D4),p.p==='#22262e'?'#f2f2ee':p.h==='#f0f0ec'?'#d8302b':'#3a78c0')}}
const STAFF={k:'fuss',c:'#f4c50c',p:'#1b2a44',h:'#cf1f22'},RET={k:'fuss',c:'#d8302b',p:'#22262e',h:'#f0f0ec'};
/* Akia, Palette, Rollstuhl */
const obj=(f)=>{const b=Bau();f(b);const m=mesh(b);m.visible=false;scene.add(m);return m};
const akia=obj(b=>{b.box('#e8b012',1.9,.22,.6,0,.5,0);b.box('#c9211f',1.5,.2,.5,-.1,.68,0);b.box('#f2f2ee',.35,.14,.4,.72,.7,0);b.add(new THREE.SphereGeometry(.13,8,6),'#e8b894',.72,.82,0);b.box('#4b555b',.08,.4,.5,-.7,.2,0);b.box('#4b555b',.08,.4,.5,.7,.2,0)}),
 pal=obj(b=>{b.box('#a87b4d',1.2,.14,.8,0,.07,0);b.box('#c79a66',.56,.5,.7,-.28,.4,0);b.box('#1f66c4',.54,.34,.7,.3,.32,0);b.box('#249a5c',.54,.34,.7,.3,.67,0);b.box('#d9b384',.5,.36,.6,-.28,.84,0);b.box('#4b555b',.06,1.1,.7,-.72,.6,0)}),
 roll=obj(b=>{b.box('#1f66c4',.5,.1,.5,0,.5,0);b.box('#1f66c4',.5,.5,.08,0,.78,-.25);for(const x of[-.3,.3])b.add(new THREE.TorusGeometry(.3,.035,6,18),'#30363a',x,.32,0,0,Math.PI/2)}),
 cross=obj(b=>{b.box('#f7f7f4',4.6,1.9,2,0,1.35,0);b.box('#c9211f',4.62,.3,2.02,0,1.2,0);b.box('#2c3840',.9,.7,1.8,2.05,1.75,0);b.box('#1660b8',.5,.18,1.2,1.5,2.4,0);for(const x of[-1.4,1.4])for(const z of[-.9,.9])b.cyl('#22292d',.38,.38,.3,x,.38,z,Math.PI/2)});
const flN=520,flg=new THREE.BufferGeometry();{const p=[];for(let i=0;i<flN;i++)p.push(rnd(-25,25),rnd(-15,15),rnd(-25,25));flg.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const fl=new THREE.Points(flg,new THREE.PointsMaterial({color:0xffffff,map:FLOCKE,size:.2,transparent:true,opacity:.9,depthWrite:false}));fl.frustumCulled=false;scene.add(fl);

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
const AK=new THREE.Matrix4(),rp=[],wp=new Map();let swing=0,clk3=0,qual=0;
const gspot=i=>{const r=i/8|0,k=i%8;return[r===1?-30.8+k*2.9:-10.5-k*2.9,RAD-r*RAD]};
const qPos=i=>{const n=14,r=i/n|0,k=i%n;return[(r%2?-11.4+k*.95:1-k*.95),7.5+r*1.5]};
const cabW=id=>{const r=rp[id];return r&&{x:r.x,y:r.y,z:r.z,r:r.r,s:r.s}};
const tp=(id,lx,ly,lz,o={})=>{const r=rp[id],c=Math.cos(r.r),s=Math.sin(r.r);o.x=r.x+c*lx+s*lz;o.z=r.z-s*lx+c*lz;o.y=r.y+ly;return o};
function zeichne(dt,sdt){
  clk3+=dt;{const w=himmel(35,65);fl.visible=w>.02||cam.v!=='strecke'&&S.wind>30}np=ns=0;const c=cam.c,g=cam.g;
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
    if(ds<75){AK.copy(A);const k=S.cab[id],wk=S.walk.filter(w=>w.cab===id&&!w.out),n=k.pax.length-wk.length;let ks=0;
      for(let j=0;j<n;j++){const lx=j%2?.78:-.78,q=tp(id,lx,-4.32,-.62+(j>>1)*.31);mann(k.pax[j],q.x,q.y,q.z,o.r+(j%2?-1:1)*Math.PI/2,{sit:1})}
      const N=k.inc&&S.inc.find(i=>i.id===k.inc);for(const p of k.pax)if((p.k==='ski'||p.k==='board')&&ks<8&&o.w.st!==-2){const bad=N&&N.k==='ski'&&ks===6;mat(D4,(ks%2?1:-1)*(.78+(ks>>1)*.12),-3.65,1.18+(bad?.05:0),bad?.5:0,0,bad?-.75:0);skiM(B4.multiplyMatrices(AK,D4),bad?'#f0b21a':pick2(p.id));ks++}}}
  kR.count=kG.count=nG;kT.count=nG*2;
  /* Leute */
  const tal=Math.abs(c[0])<60&&c[1]<60,brg=c[0]>XB-60&&c[1]>YB-40;
  if(tal){S.q.slice(0,150).forEach((p,i)=>{const q=qPos(i);let o=wp.get(p.id);if(!o){o=[wp.first?q[0]:18,wp.first?q[1]:15];wp.set(p.id,o)}const dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz),m=sdt*1.7;let yaw=i<14?Math.PI:Math.PI/2*((i/14|0)%2?1:-1);if(l>m){o[0]+=dx/l*m;o[1]+=dz/l*m;yaw=Math.atan2(dx,dz)}else{o[0]=q[0];o[1]=q[1]}mann(p,o[0],.05,o[1],yaw,{g:l>m?1+(clk3*7+p.id)%6.283:0})});
    let f=S.inc.find(i=>i.cab!=null&&['tuer','ski','sturz','defekt'].includes(i.k)&&slotOf(i.cab)>=0),sx=8.6,sz=5.4,sy=Math.PI;if(f&&(f.s||f.k==='tuer')&&rp[f.cab]&&rp[f.cab].w.st===0){const q=tp(f.cab,.9,0,1.75);sx=q.x;sz=q.z;sy=Math.PI+.3}
    const o=wp.get('st')||[sx,sz];wp.set('st',o);const l=Math.hypot(sx-o[0],sz-o[1]),m=sdt*2.4;if(l>m){o[0]+=(sx-o[0])/l*m;o[1]+=(sz-o[1])/l*m}else{o[0]=sx;o[1]=sz}mann(STAFF,o[0],.05,o[1],sy);mann(STAFF,9,.05,-5.6,0);
    f=find('sturz');if(f&&rp[f.cab]){f.x??=clamp(rp[f.cab].x+2.6,3,9);mann({k:'ski',c:'#1f66c4',p:'#22262e',h:'#f0f0ec'},f.x,.2+f.p*.0,4.9,.5,{fall:-Math.PI/2*(1-f.p)});}
    f=find('tuer');if(f&&f.s<2&&rp[f.cab]){const q=tp(f.cab,0,-4,1.12);mann({k:'fuss',c:'#e35c93',p:'#22262e',h:'#f0f0ec'},q.x,q.y+.05,q.z,rp[f.cab].r+Math.PI+Math.sin(clk3*8)*.12*(f.s?0:1),{fall:.12})}}
  wp.first=0;if(wp.size>400)wp.clear(),wp.first=1;
  if(brg){S.qb.slice(0,40).forEach((p,i)=>{const q=stw(1,1-(i%14)*.95,7.5+(i/14|0)*1.4);mann(p,q[0],YB+.05,q[1],0)});for(const z of[5.6,-5.6]){const q=stw(1,8.6,z);mann(STAFF,q[0],YB+.05,q[1],z>0?0:Math.PI)}
    const f=find('berg');if(f){const q=stw(1,4,-5.6);mann({k:'board',c:'#ee7a26',p:'#22262e',h:'#1c2024'},q[0],YB+.2,q[1],1,{fall:-1.4*(1-smooth(.7,1,f.p))})}}
  for(const w of S.walk){if(w.st?!brg:!tal)continue;const o=rp[w.cab];if(!o)continue;const q=tp(w.cab,0,-4,1.3),by=w.st?YB:0;
    if(w.out){w.x??=q.x;w.z??=q.z;const e=stw(w.st,14+(w.p.id%5),-9.5-(w.p.id%3)),t=w.t/w.d;mann(w.p,lerp(w.x,e[0],t),by+.05,lerp(w.z,e[1],smooth(0,.6,t)),Math.atan2(e[0]-w.x,(e[1]-w.z)*1.4),{leer:t<.1,g:1+(clk3*8+w.p.id)%6.283})}
    else{const e=stw(w.st,1.6,6.9),t=smooth(0,1,w.t/w.d);mann(w.p,lerp(e[0],q.x,t),by+.05,lerp(e[1],q.z,t),Math.atan2(q.x-e[0],q.z-e[1]),{leer:t>.7,g:1+(clk3*8+w.p.id)%6.283})}}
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
  const X=c[0]+c[5]*Math.sin(c[3])*Math.cos(c[4]),Z=c[2]+c[5]*Math.cos(c[3])*Math.cos(c[4]);let Y=c[1]+c[5]*Math.sin(c[4]);Y=Math.max(Y,ground(X,Z)+1.4);if(cam.v==='kabine'&&rp[cam.kab]&&rp[cam.kab].w.st>=0)Y=Math.min(Y,rp[cam.kab].y-1.1);camr.position.set(X,Y,Z);camr.lookAt(c[0],c[1],c[2]);
  dome.position.set(X,0,Z);fl.position.set(X,Y,Z);const fp=flg.attributes.position;if(fl.visible){for(let i=0;i<flN;i++){let x=fp.getX(i)+dt*(2+S.wind*.25),y=fp.getY(i)-dt*2.2;if(x>25)x-=50;if(y<-15)y+=30;fp.setX(i,x);fp.setY(i,y)}fp.needsUpdate=true}
  sonne(c[0],c[1],c[2],cam.v!=='strecke'&&qual<2);leben(dt,camr.position);gA.needsUpdate=true;ren.render(scene,camr)}
const pick2=i=>['#f2f2ee','#d8302b','#3a78c0','#f0b21a','#249a5c'][i%5];
const proj=(x,y,z)=>{v1.set(x,y,z).project(camr);return v1.z<1?[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight]:null};
function groesse(){const r=$('#sc').getBoundingClientRect();if(!r.width||!r.height)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1.5,1,.8][qual]));ren.setSize(r.width,r.height,false);camr.aspect=r.width/r.height;camr.fov=camr.aspect<1.2?50:38;camr.updateProjectionMatrix()}
{const ro=new ResizeObserver(groesse);ro.observe($('#sc'))}
for(const m of[pJ,pL,pH,pS])m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);station(0);station(1);kt.needsUpdate=true;
