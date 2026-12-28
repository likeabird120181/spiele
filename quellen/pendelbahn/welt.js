'use strict';
/* Falkenkarbahn: Stützen, Stationen, Kabinen, Leute, Kamera. Landschaft und Material kommen aus grafik.js */

/* ── Seile und Stützen ── */
const seilM=new THREE.MeshStandardMaterial({color:'#4a545b',roughness:.45,metalness:.5,envMap:UMG});
{const b=Bau();TOW.forEach(([x,y])=>{const g=ground(x,0)-2,h=y-g-1.4,E=(sx,sz,t)=>[x+sx*lerp(3.6,.95,t),g+h*t,sz*lerp(4.8,2.1,t)],k=Math.round(h/6.5);
  for(const sx of[-1,1])for(const sz of[-1,1]){b.stab('#8b959a',E(sx,sz,0),E(sx,sz,1),.25,10);b.st('beton').cyl('#b9bfc3',.9,1.15,2.6,x+sx*3.6,g+1.4,sz*4.8,0,0,0,14).st();b.wehe(1.7,.7,x+sx*3.9,g+2.5,sz*5)}
  for(let i=0;i<k;i++){const t=i/k,u=(i+1)/k;for(const s of[-1,1]){b.stab('#a3acb0',E(-1,s,t),E(1,s,u),.09).stab('#a3acb0',E(1,s,t),E(-1,s,u),.09).stab('#a3acb0',E(s,-1,t),E(s,1,u),.09).stab('#a3acb0',E(s,1,t),E(s,-1,u),.09);b.stab('#8b959a',E(-1,s,u),E(1,s,u),.11).stab('#8b959a',E(s,-1,u),E(s,1,u),.11)}}
  /* Kopf: Querhaupt, Tragseilschuhe, Rollen, Podeste, Leiter */
  b.st('metall').rund('#7b858c',2,1.2,BZ*2+3.4,x,y-1.35,0,.1).st().rund('#cf1f22',2.06,.4,BZ*2+3.5,x,y-1.85,0,.06);b.st('schnee').rund('#f5f8fb',1.7,.16,BZ*2-3.4,x,y-.7,0,.07).st();
  for(const z of[-BZ,BZ]){for(const d of[-.38,.38]){const q=[];for(let i=-6;i<=6;i++)q.push([x+i*.62,y-.2-i*i*.012,z+d]);b.tube('#5b666d',q,.13,8)}b.st('lack').rund('#cf1f22',6.8,.34,.36,x,y-.55,z,.1).st();for(let i=-3;i<=3;i++){b.cyl('#30363a',.3,.3,.16,x+i*1.02,y-.78,z,Math.PI/2,0,0,16);b.cyl('#d9dee1',.1,.1,.2,x+i*1.02,y-.78,z,Math.PI/2,0,0,8)}
    b.box('#5b666d',7,.07,.8,x,y-1.9,z+Math.sign(z)*1.5);b.gel('#f2b90f',y-1.86,[[x-3.4,z+Math.sign(z)*1.9],[x+3.4,z+Math.sign(z)*1.9]])}
  for(const s of[-.22,.22])b.stab('#d9dee1',[x+3.7,g+2,s],[x+1,y-1.6,s],.035);for(let i=0;i<h*1.6;i++){const t=i/(h*1.6);b.box('#d9dee1',.035,.035,.44,x+lerp(3.7,1,t),g+2+t*(h-1.2),0)}
  for(const[sx,sz]of[[-1,-1],[1,1]])wurf(x+sx*2,sz*3,h,1.5,.45);wurf(x,0,h+2,2.2,.35)});scene.add(mesh(b));
  const P=ROPE.filter((p,i)=>i%2===0||i===ROPE.length-1),lm=new THREE.LineBasicMaterial({color:'#39424a'});for(const z of[-BZ,BZ]){for(const d of[-.38,.38])scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1],z+d))),lm));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.map(p=>new V3(p[0],p[1]-.45,z))),lm))}
  const r=Bau();for(const z of[-BZ,BZ])for(let k=0;k<ROPE.length-1;k++){const a=ROPE[k],e=ROPE[k+1],n=a[0]<140||a[0]>XB-140;if(!n&&k%2)continue;const f=n?e:ROPE[Math.min(k+2,ROPE.length-1)];for(const d of[-.38,.38])r.stab('#fff',[a[0],a[1],z+d],[f[0],f[1],z+d],.052,n?7:4);r.stab('#fff',[a[0],a[1]-.45,z],[f[0],f[1]-.45,z],.028,4)}scene.add(new THREE.Mesh(r.geo(),seilM))}

/* ── Stationen: Boden 1,6 m über dem Vorplatz, zwei Fahrbahnen, Mittelbahnsteig zum Einsteigen ── */
function station(st){const g=new THREE.Group(),b=Bau();
  if(st){b.box('#9a9f9f',44,26,27,-17,-13.05,0);for(const z of[-13.3,-6,6,13.3])b.box('#b5babb',2,14,1.4,5.2,-7,z,0,0,-.12)}else b.box('#b5babb',46,.4,27,-17,-.2,0);
  b.box('#a9aeb0',31,FL,27,-19.6,FL/2,0);b.box('#a9aeb0',9.2,FL,7.9,.5,FL/2,0);
  for(const s of[-1,1]){b.box('#a9aeb0',9.2,FL,5.3,.5,FL/2,s*10.75);
    /* Bahnsteigkante, Blindenleitstreifen, Anlegemarke und Skala */
    b.box('#f0c419',9.2,.04,.16,.5,FL+.02,s*3.82);b.box('#f0c419',9.2,.04,.16,.5,FL+.02,s*8.22);b.box('#e6e3da',9.2,.03,.34,.5,FL+.015,s*2.6);for(let i=0;i<30;i++)b.box('#cfcbbf',.05,.045,.32,-3.9+i*.3,FL+.02,s*2.6);
    b.box('#d11d20',.09,.06,1.1,0,FL+.035,s*3.4);b.box('#fff',.02,.07,1.1,0,FL+.04,s*3.4);for(let i=-5;i<=5;i++)if(i)b.box('#22292d',.04,.05,i%5?.3:.6,i*.5,FL+.03,s*(3.75-(i%5?.15:.3)));
    for(let i=0;i<8;i++)for(const q of[3.88,8.15])b.box(i%2?'#f0c419':'#22292d',.05,.5,.52,5.13,FL-.27,s*(q+(q<5?-1:1)*(.3+i*.5)));
    /* Puffer */
    b.st('metall').box('#2c3840',.4,.9,2.4,-4.05,FL-.6,s*BZ).st();for(const q of[-.7,.7]){b.cyl('#cf1f22',.26,.3,.5,-3.7,FL-.5,s*BZ+q,0,0,Math.PI/2,18);b.cyl('#30363a',.32,.32,.1,-3.45,FL-.5,s*BZ+q,0,0,Math.PI/2,18)}
    /* Stützen als V, Kranbahn, Laufschiene */
    for(const x of[4.6,-12,-24]){b.st('metall').cyl('#6b757b',.26,.34,9,x,4.5,s*13,0,0,0,14).st();b.stab('#6b757b',[x,8.6,s*13],[x-2.6,13.2,s*12.6],.17,10);b.stab('#6b757b',[x,8.6,s*13],[x+1.7,13.2,s*12.6],.17,10);b.cyl('#b9bfc3',.7,.8,.7,x,FL+.2,s*13,0,0,0,16)}
    b.st('metall').rund('#4b555b',11.4,.75,1.5,-.6,GRIP+1.02,s*BZ,.08).st();b.box('#f0c419',11.42,.12,.05,-.6,GRIP+.75,s*(BZ-.77));for(const x of[-5.4,-1,3.8])b.stab('#5b666d',[x,GRIP+1.3,s*BZ],[x,13.4,s*BZ],.14,8);
    b.gel('#c9211f',FL,[[-3.4,s*13.1],[4.9,s*13.1]]);b.gel('#c9211f',FL,[[-13.6,s*4.1],[-4.4,s*4.1]]);b.gel('#c9211f',FL,[[-22,s*13.1],[-13,s*13.1]]);
    /* Zugseilscheibe mit Speichen */
    b.st('lack').add(new THREE.TorusGeometry(1.62,.15,10,36),'#cf1f22',-7.5,GRIP-.45,s*BZ).st();for(let i=0;i<6;i++)b.box('#7b858c',3.1,.12,.14,-7.5,GRIP-.45,s*BZ,0,0,i*Math.PI/6);b.cyl('#4b555b',.36,.36,.7,-7.5,GRIP-.45,s*BZ,Math.PI/2,0,0,18);b.st('metall').rund('#4b555b',.5,4.4,.5,-7.5,GRIP+1.7,s*(BZ+.6),.08).st();
    /* Lichtbänder, Seitenverglasung hinten */
    for(const z of[2.9,10.2])b.box('#fff3d2',13,.07,.2,-3.5,13.02,s*z);b.box('#fff3d2',15,.07,.2,-24,12.9,s*2.4);
    for(let i=0;i<4;i++){b.box('#26343e',2.7,6.4,.12,-33.2+i*2.95,5.4,s*13.3);b.box('#6d4c33',.2,7,.3,-34.7+i*2.95,5.2,s*13.3)}b.box('#c8b79c',12.6,3.4,.3,-29.2,10.6,s*13.3);b.box('#c8b79c',12.6,1.2,.3,-29.2,2.1,s*13.3)}
  /* Rückwand: Holz mit großer Glasfront */
  b.box('#c8b79c',.4,2.6,27,-35,11.9,0);b.box('#c8b79c',.4,2.4,27,-35,2.6,0);b.box('#26343e',.2,7,26.6,-35.05,7.2,0);for(let i=-7;i<=7;i++)b.box('#6d4c33',.34,7,.2,-34.9,7.2,i*1.9);b.box('#6d4c33',.36,.18,26.6,-34.9,6.4,0);
  /* Dach: Leimbinder, Schalung, Schnee, Stirnbrett */
  b.st('holz').box('#c39a6a',42,.22,28.4,-14.6,13.72,0).st();for(let i=0;i<9;i++){const x=5.4-i*4.8;b.rund('#b98d5e',.42,.95,28,x,13.25,0,.05)}for(const z of[-9,-3,3,9])b.box('#a87b4d',41.6,.3,.24,-14.6,13.5,z);
  b.box('#4b555b',42.6,.3,29.2,-14.6,14,0);b.haube(42.4,29,1.15,-14.6,14.15,0,st+1);b.st('lack').rund('#cf1f22',.34,1.35,29.3,6.72,13.75,0,.06).st();b.box('#f4f6f6',.36,.12,29.3,6.74,13.2,0);
  for(let i=0;i<46;i++){const z=-14.2+i*.63+hash(i,61)*.3,l=.25+hash(i,62)*.75;b.add(new THREE.ConeGeometry(.045,l,5),'#dcecf8',6.88,13.05-l/2,z,Math.PI)}
  /* Ausstattung */
  for(const z of[-1.9,0,1.9]){b.rund('#7b858c',.5,1.1,.22,-15.4,FL+.55,z,.06);b.cyl('#d9dee1',.03,.03,.8,-15.4,FL+.85,z+.45,Math.PI/2,0,0,6);b.box(z?'#22a061':'#cf1f22',.3,.05,.12,-15.4,FL+1.12,z)}
  for(const[x,z]of[[-20,-10.4],[-24,-10.4],[-19,11.6]]){b.box('#a87b4d',2.2,.08,.5,x,FL+.48,z);b.box('#a87b4d',2.2,.5,.06,x,FL+.8,z+Math.sign(z)*.27);for(const q of[-.8,.8])b.box('#4b555b',.08,.48,.46,x+q,FL+.24,z)}
  for(const x of[-4.9,3.9]){b.st('lack').cyl('#2f5d49',.26,.22,.8,x,FL+.4,-12.2,0,0,0,16).st();b.cyl('#22292d',.27,.27,.06,x,FL+.83,-12.2,0,0,0,16)}
  for(let k=0;k<2;k++){const x=-17-k*3.4;b.stab('#6b757b',[x,FL+1.1,-12.4],[x+2.6,FL+1.1,-12.4],.04);b.stab('#6b757b',[x,FL+.25,-12.4],[x+2.6,FL+.25,-12.4],.04);for(let i=0;i<8;i++)for(const q of[0,.1])b.st('lack').box(['#d8302b','#3a78c0','#f2f2ee','#f0b21a','#249a5c'][(i*3+k)%5],.08,1.7,.03,x+.2+i*.31+q,FL+.87,-12.3,.12).st()}
  if(!st){/* Fahrstand mit Glas rundum */
    b.rund('#e9ebe8',3.4,1.1,3.1,-8,FL+.55,11,.08);b.box('#26343e',3.2,1.4,2.9,-8,FL+1.8,11);for(const x of[-1.62,0,1.62])for(const z of[-1.46,1.46])b.box('#eef1f2',.1,1.45,.1,-8+x,FL+1.8,11+z);b.st('lack').rund('#cf1f22',3.8,.34,3.6,-8,FL+2.68,11,.1).st();b.box('#fff3d2',2.4,.04,.12,-8,FL+2.48,9.4);
    b.wehe(4,1.5,9.5,0,15.5,.7);b.wehe(3,1.1,9,0,-15.8,.8);b.wehe(6,1.6,-22,0,17,.5)}
  else{/* Bergrestaurant mit Terrasse */
    b.an(-44,0,17.5,0);b.box('#a59f93',15,3,11,0,.8,0);b.box('#6d4c33',15.2,3.2,11.2,0,3.8,0);b.box('#26343e',.12,1.9,8.6,7.62,3.9,0);b.box('#26343e',12,1.9,.12,0,3.9,-5.62);for(let i=-3;i<=3;i++)b.box('#4a3526',.2,2.1,.16,i*1.9,3.9,-5.68);
    for(const q of[-1,1]){b.box('#4a3526',17,.2,7,0,6.55,q*3,q*.42);b.st('schnee').rund('#f5f8fb',17,.6,6.9,0,6.95,q*3,.25,q*.42).st()}b.ab();
    for(let i=0;i<4;i++){const x=-39-i*3.4,z=8.8;b.cyl('#d9dee1',.04,.04,2.5,x,1.3,z,0,0,0,6);b.st('x').add(new THREE.ConeGeometry(1.5,.6,8),i%2?'#f2f2ee':'#cf1f22',x,2.6,z).st();b.cyl('#a87b4d',.6,.6,.06,x,.75,z,0,0,0,14)}b.wehe(5,1.3,-34,0,-17,.6)}
  g.add(mesh(b));const t=schild(st?'Falkenkar 2.140 m':'Falkenkarbahn',17,1.15,'#cf1f22','#ffffff',58);t.position.set(6.91,13.78,0);t.rotation.y=Math.PI/2;g.add(t);
  /* Anzeigen im Bahnsteigbereich */
  const an=tafel(5,1.05,768,(c,W,H)=>{c.fillStyle='#10161a';c.fillRect(0,0,W,H);c.font=`700 ${H*.36}px ${SF}`;c.textBaseline='middle';c.fillStyle='#ffd34d';c.fillText(st?'Talfahrt':'Falkenkar 2.140 m',22,H*.3);c.fillStyle='#e8eef0';c.font=`600 ${H*.27}px ${SF}`;c.fillText('Alle 6 Minuten',22,H*.72);c.textAlign='right';c.fillText('80 Personen',W-22,H*.72);c.textAlign='left'},1);an.position.set(-4.6,FL+5.2,0);an.rotation.y=Math.PI/2;g.add(an);
  const pa=panorama(5.4,3,st?'Falkenkar':'Skigebiet Falkenkar');pa.position.set(-14.6,FL+2.4,-13.05);g.add(pa);const p2=Bau();p2.box('#4b555b',5.7,3.3,.1,-14.6,FL+2.4,-13.14);for(const x of[-17,-12.2])p2.box('#4b555b',.12,4,.12,x,FL+2,-13.2);for(const z of[-1.8,1.8])p2.stab('#4b555b',[-4.7,FL+5.7,z],[-4.7,13.4,z],.05);p2.box('#22292d',.14,1.2,5.2,-4.69,FL+5.2,0);g.add(mesh(p2));
  if(st){g.position.set(XB,YB,0);g.rotation.y=Math.PI}scene.add(g)}

/* ── Kabinen: Ursprung am Laufwerk, Boden bei -HANG ── */
const KL=3.45,KW=1.85,glas=Glas('#7fa9c0',.2);
const KB2=[['#cf1f22','#8f1114'],['#f2b90f','#a97c00']].map(([c,d],n)=>{const g=new THREE.Group(),lw=Bau(),b=Bau(),y0=-HANG,M=(col,rows,r=.62,tx=1.25,dk,k='lack')=>b.st(k).add(mantel(rows.map(([y,e])=>[y0+y,e]),KL+.05,KW+.05,r,tx,dk),col).st();
  /* Laufwerk: acht Rollen je Tragseil in Wippen */
  lw.st('lack').rund(c,5.6,.34,.34,0,.62,0,.1).st();for(const x of[-1.7,1.7]){lw.st('metall').rund('#5b666d',2.5,.26,1.1,x,.42,0,.08).st();for(let i=0;i<4;i++)for(const s of[-.38,.38]){lw.cyl('#20272b',.23,.23,.15,x-.93+i*.62,.22,s,Math.PI/2,0,0,18);lw.cyl('#d9dee1',.09,.09,.18,x-.93+i*.62,.22,s,Math.PI/2,0,0,10)}}lw.st('metall').rund('#39424a',.8,.6,1.1,0,.1,0,.08).st();
  /* Gehänge: A-Form mit Steg und Leiter */
  b.cyl('#5b666d',.22,.22,1.1,0,0,0,Math.PI/2,0,0,18);for(const s of[-1,1]){b.tube('#5b666d',[[0,-.05,s*.42],[0,-2.3,s*.42],[s*.5,-3.7,s*.42],[s*1.35,y0+2.95,s*.42]],.12,9);b.tube('#5b666d',[[0,-2.3,s*.42],[-s*.5,-3.7,s*.42],[-s*1.35,y0+2.95,s*.42]],.12,9);b.st('metall').rund('#4b555b',.5,.5,.3,0,-2.35,s*.42,.08).st()}b.stab('#5b666d',[0,-2.35,-.4],[0,-2.35,.4],.1);b.stab('#5b666d',[.55,-3.8,-.4],[.55,-3.8,.4],.07);b.stab('#5b666d',[-.55,-3.8,-.4],[-.55,-3.8,.4],.07);
  for(const s of[-.16,.16])b.stab('#d9dee1',[.22,-.6,s],[1.6,y0+3,s],.022,5);for(let i=1;i<11;i++){const t=i/11;b.box('#d9dee1',.025,.025,.32,lerp(.22,1.6,t),lerp(-.6,y0+3,t),0)}
  b.st('metall').rund('#4b555b',3.3,.2,1.3,0,y0+2.98,0,.06).st();
  /* Rumpf: gerundeter Mantel, umlaufendes Panoramaglas, Dach */
  M('#40484d',[[-.42,.5],[-.32,.16],[-.12,.03]],.6,0);M(c,[[-.12,.03],[.05,0],[.55,-.015],[.93,0],[1,.03]]);M('#f4f6f6',[[.6,-.03],[.74,-.03]],.63);M(c,[[-.12,.03],[.02,0]],.62,0);M('#22292d',[[1,.03],[1.07,.045]]);M('#22292d',[[2.32,.1],[2.42,.09]]);M(d,[[2.4,.08],[2.56,.04]],.62,0);M('#f4f6f6',[[2.56,.02],[2.66,.03],[2.8,.16],[2.88,.42],[2.9,.8]],.62,0,1);
  b.box('#4b5257',KL*2-.3,.06,KW*2-.3,0,y0-.01,0);b.box('#dfe3e4',KL*2-.4,.05,KW*2-.4,0,y0+2.5,0);for(const z of[-.8,.8])b.box('#fff3d2',4.6,.03,.14,0,y0+2.46,z);
  for(const s of[-1,1]){for(const x of[-2.72,-1.3,1.3,2.72])b.box('#22292d',.09,1.34,.08,x,y0+1.72,s*(KW-.02));for(const z of[-.62,.62])b.box('#22292d',.06,1.34,.045,s*(KL-.02),y0+1.72,z);b.box('#22292d',2.6,.1,.1,0,y0+2.44,s*(KW+.02));b.box('#30363a',2.7,.07,.14,0,y0-.05,s*(KW+.06));
    /* Scheinwerfer, Fahrpult, Haltestangen */
    for(const z of[-1.05,1.05]){b.cyl('#fff3d2',.13,.13,.08,s*(KL+.05),y0+.32,z,0,0,Math.PI/2,16);b.cyl('#d9dee1',.17,.17,.05,s*(KL+.05),y0+.32,z,0,0,Math.PI/2,16)}
    b.rund('#39424a',.34,.5,1.2,s*(KL-.32),y0+.72,-s*.7,.06);b.box('#8fb3c6',.03,.18,.34,s*(KL-.42),y0+1.0,-s*.7,0,0,s*.5);b.stab('#d9dee1',[-KL+.5,y0+2.2,s*1.1],[KL-.5,y0+2.2,s*1.1],.022);for(const x of[-1.05,0,1.05])b.stab('#f0c419',[x,y0,s*.75],[x,y0+2.45,s*.75],.022)}
  const sw=new THREE.Group(),haut=mesh(b,1,MAT2);sw.add(haut);
  const gl=new THREE.Mesh(mantel([[y0+1.05,.045],[y0+1.7,.07],[y0+2.34,.1]],KL+.05,KW+.05,.62,1.25),glas);sw.add(gl);
  const t=[];for(const s of[-1,1])for(const x of[-1,1]){const q=Bau();q.st('lack').rund(c,1.24,1.02,.07,0,.52,0,.03).box('#f4f6f6',1.24,.14,.075,0,.67,0).st();q.box('#22292d',.07,1.45,.06,-.585,1.72,0);q.box('#22292d',.07,1.45,.06,.585,1.72,0);q.box('#22292d',1.24,.08,.06,0,2.4,0);q.box('#d9dee1',.04,.5,.1,-x*.48,1.0,0);const m=mesh(q);const e=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.34),glas);e.position.y=1.7;m.add(e);m.position.set(x*.625,y0,s*(KW+.07));m.userData=[x,s];sw.add(m);t.push(m)}
  for(const s of[-1,1]){const f=n?'#22292d':'#fff';const N=(m,x,y)=>{m.position.set(s*x,y0+y,s*(KW+.085));m.rotation.y=s>0?0:Math.PI;sw.add(m)};N(schild(n?'2':'1',.5,.46,c,f,900),-2.1,.3);N(schild('FALKENKAR',1.5,.3,c,f,190),2.05,.3)}
  const L=mesh(lw);g.add(L,sw);scene.add(g);return{g,sw,t,L,x:0,y:0,z:n?-BZ:BZ}});

/* ── Leute ── */
const MAXP=460,WM=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
const pJ=inst(LEUT.jacke(),WM,MAXP,1),pL=inst(LEUT.beine(),gehmat(),MAXP,1),pK=inst(LEUT.kopf(),WM.clone(),MAXP,0),pH=inst(LEUT.helm(),WM,MAXP,1),pS=inst(LEUT.ski(.05),WM,520,1);
const gA=new THREE.InstancedBufferAttribute(new Float32Array(MAXP),1);pL.geometry.setAttribute('ga',gA);
const A=new THREE.Matrix4(),B4=new THREE.Matrix4(),D4=new THREE.Matrix4(),v1=new V3(),v2=new V3();let np=0,ns=0;
const mat=(m,x,y,z,rx=0,ry=0,rz=0,s=1)=>m.compose(v1.set(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz,'YXZ')),v2.set(s,s,s));
function skiM(m,c){if(ns<520){pS.setMatrixAt(ns,m);pS.setColorAt(ns++,colr(c))}}
function mann(p,x,y,z,yaw,o={}){if(np>=MAXP)return;const s=p.k==='kind'?.74:.96+((p.id|0)%7)*.014,i=np++;if(p.id&&!o.g)yaw+=Math.sin(clk3*.45+p.id*1.7)*.22;mat(A,x,y,z,o.fall||0,yaw,0,s);pJ.setMatrixAt(i,A);pK.setMatrixAt(i,A);pH.setMatrixAt(i,A);pJ.setColorAt(i,colr(p.c));pH.setColorAt(i,colr(p.h));gA.array[i]=o.g||0;
  if(o.sit){mat(D4,x,y-9e3,z);pL.setMatrixAt(i,D4)}else pL.setMatrixAt(i,A);pL.setColorAt(i,colr(p.p));
  if(!o.sit&&!o.leer&&(p.k==='ski'||p.k==='board')){mat(D4,.33,.12,.05,.1,0,0);skiM(B4.multiplyMatrices(A,D4),p.p==='#22262e'?'#f2f2ee':p.h==='#f0f0ec'?'#d8302b':'#3a78c0')}}
const STAFF={k:'fuss',c:'#f4c50c',p:'#1b2a44',h:'#cf1f22'},RET={k:'fuss',c:'#d8302b',p:'#22262e',h:'#f0f0ec'};
const obj=f=>{const b=Bau();f(b);const m=mesh(b);m.visible=false;scene.add(m);return m};
const akia=obj(b=>{b.box('#e8b012',1.9,.22,.6,0,.5,0);b.box('#c9211f',1.5,.2,.5,-.1,.68,0);b.box('#f2f2ee',.35,.14,.4,.72,.7,0);b.add(new THREE.SphereGeometry(.13,8,6),'#e8b894',.72,.82,0);b.box('#4b555b',.08,.4,.5,-.7,.2,0);b.box('#4b555b',.08,.4,.5,.7,.2,0)}),
 tank=obj(b=>{b.box('#a87b4d',2.3,.16,1.4,0,.12,0);b.cyl('#2a78c2',.68,.68,2.1,0,.92,0,0,0,Math.PI/2,20);b.cyl('#dfe6ea',.7,.7,.12,-.6,.92,0,0,0,Math.PI/2,20);b.cyl('#dfe6ea',.7,.7,.12,.6,.92,0,0,0,Math.PI/2,20);b.cyl('#39424a',.2,.2,.2,0,1.68,0)}),
 cross=obj(b=>{b.box('#f7f7f4',4.6,1.9,2,0,1.35,0);b.box('#c9211f',4.62,.3,2.02,0,1.2,0);b.box('#2c3840',.9,.7,1.8,2.05,1.75,0);b.box('#1660b8',.5,.18,1.2,1.5,2.4,0);for(const x of[-1.4,1.4])for(const z of[-.9,.9])b.cyl('#22292d',.38,.38,.3,x,.38,z,Math.PI/2)}),
 schirm=obj(b=>{for(let i=-6;i<=6;i++){const a=i*.17;b.box(i%2?'#f07a1a':'#f4f4f0',2.6,.22,1.05,0,Math.cos(a)*6,Math.sin(a)*6,-a)}for(const s of[-1,1])b.tube('#39424a',[[0,.9,s*.2],[0,3,s*1.6],[0,5.2,s*3.2]],.025,4)});schirm.castShadow=false;
const flN=520,flg=new THREE.BufferGeometry();{const p=[];for(let i=0;i<flN;i++)p.push(rnd(-25,25),rnd(-15,15),rnd(-25,25));flg.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const fl=new THREE.Points(flg,new THREE.PointsMaterial({color:0xffffff,map:FLOCKE,size:.2,transparent:true,opacity:.9,depthWrite:false}));fl.frustumCulled=false;scene.add(fl);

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
function kabPos(i){const s=i?L-S.s:S.s;return at(s)}
const lok=(i,x,y,z)=>{const k=KB2[i],a=k.sw.rotation.z,c=Math.cos(a),s=Math.sin(a);return[k.x+c*x-s*y,k.y+s*x+c*y,k.z+z]};
function zeichne(dt,sdt){
  clk3+=dt;{const w=himmel(35,65);fl.visible=w>.02||cam.v!=='strecke'&&S.wind>30}np=ns=0;const c=cam.c,g=cam.g,cp=camr.position;seilM.color.lerp(colr(S.eis?'#dcecf5':'#39424a'),.05);if(S.neb>.02){const n=S.neb;scene.fog.far=lerp(scene.fog.far,230,Math.min(1,n*1.15));scene.fog.near=lerp(350,5,n);scene.fog.color.lerp(rohr('#d5dce0'),n);sky.top.value.lerp(rohr('#c3ccd2'),n);sky.bot.value.lerp(rohr('#d5dce0'),n);sky.sc.value.multiplyScalar(1-n);sun.intensity*=1-n*.75}else scene.fog.near=350;
  const jz=S.dock?S.tz:0;
  KB2.forEach((k,i)=>{const p=kabPos(i),q=S.cab[i];k.x=p[0];k.y=p[1];const fern=cam.v==='strecke'?clamp(Math.hypot(k.x-cp.x,k.y-cp.y,k.z-cp.z)/170,1,3.2):1;k.f=fern;k.g.position.set(k.x,k.y,k.z);k.g.scale.setScalar(fern);k.L.rotation.z=Math.atan(p[2]);k.sw.rotation.set(q.q,0,q.th);
    k.t.forEach(m=>{const[x,s]=m.userData;m.position.x=x*(.625+1.12*smooth(.1,1,jz));m.position.z=s*(KW+.07+.09*smooth(0,.15,jz))});
    if(Math.hypot(k.x-cp.x,k.y-cp.y,k.z-cp.z)<75&&!(cam.v==='kabine'&&cam.s===i&&!S.dock)){const gehen=new Set(S.walk.filter(w=>!w.out&&w.cab===i).map(w=>w.p.id));q.pax.forEach((p,j)=>{if(gehen.has(p.id))return;const s=PLATZ[p.id%80>=0?j%80:0],e=lok(i,s[0],-HANG,s[1]);mann(p,e[0],e[1],e[2],s[2],{leer:j%3})})}});
  const tal=Math.abs(cp.x)<90&&cp.y<70,brg=cp.x>XB-90&&cp.y>YB-50;
  if(tal){S.q.slice(0,136).forEach((p,i)=>{const q=qPos(i);let o=wp.get(p.id);if(!o){o=[wp.first?q[0]:-28,q[1]];wp.set(p.id,o)}const dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz),m=sdt*1.7;let yaw=Math.PI/2;if(l>m){o[0]+=dx/l*m;o[1]+=dz/l*m;yaw=Math.atan2(dx,dz)}else{o[0]=q[0];o[1]=q[1]}mann(p,o[0],FL+.02,o[1],yaw,{g:l>m?1+(clk3*7+p.id)%6.283:0})});mann(STAFF,3.2,FL+.02,2.4,-1.2);mann(STAFF,3.2,FL+.02,-2.4,-1.9)}
  wp.first=0;if(wp.size>500)wp.clear(),wp.first=1;
  if(brg){S.qb.slice(0,136).forEach((p,i)=>{const q=qPos(i),e=stw(1,q[0],q[1]);mann(p,e[0],YB+FL+.02,e[1],-Math.PI/2)});for(const z of[2.4,-2.4]){const e=stw(1,3.2,z);mann(STAFF,e[0],YB+FL+.02,e[1],1.4)}}
  for(const w of S.walk){if(w.st?!brg:!tal)continue;const z=w.cab?-1:1,sx=w.st?-1:1,cx=w.st?XB:0,y=(w.st?YB:0)+FL+.02,t=clamp(w.t/w.d,0,1),o=((w.p.id%5)-2)*.35;let P;
    P=w.out?[[o,z*(BZ+.8)],[o,z*(BZ+3.4)],[-13-(w.p.id%4),z*(BZ+4.6)]]:[[-4.6,o],[o*.8,z*1.9],[o,z*(BZ-1.2)]];const h=w.out?.3:.62,a=t<h?P[0]:P[1],b=t<h?P[1]:P[2],u=t<h?t/h:(t-h)/(1-h);mann(w.p,cx+sx*lerp(a[0],b[0],u),y,lerp(a[1],b[1],u),Math.atan2(sx*(b[0]-a[0]),b[1]-a[1]),{g:1+(clk3*8+w.p.id)%6.283})}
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
  if(cam.v==='kabine'){const i=cam.s,d=(i===hoch()?1:-1),e=lok(i,d*(KL-.6),-HANG+1.75,0);X=e[0];Y=e[1];Z=e[2];const sl=Math.atan(kabPos(i)[2])*d,a=(d>0?0:Math.PI)+c[3],h=sl*(d>0?.72:.6)+.03+c[4]+S.cab[i].th*d;camr.position.set(X,Y,Z);camr.up.set(0,Math.cos(S.cab[i].q),Math.sin(S.cab[i].q));camr.lookAt(X+Math.cos(a)*Math.cos(h),Y+Math.sin(h),Z+Math.sin(a)*Math.cos(h));camr.up.set(0,1,0);c[0]=X;c[1]=Y;c[2]=Z}
  else{X=c[0]+c[5]*Math.sin(c[3])*Math.cos(c[4]);Z=c[2]+c[5]*Math.cos(c[3])*Math.cos(c[4]);Y=Math.max(c[1]+c[5]*Math.sin(c[4]),ground(X,Z)+1.4);camr.position.set(X,Y,Z);camr.lookAt(c[0],c[1],c[2])}
  dome.position.set(X,0,Z);fl.position.set(X,Y,Z);if(S.neb>.3)fl.visible=true;const fp=flg.attributes.position;if(fl.visible){for(let i=0;i<flN;i++){let x=fp.getX(i)+dt*(2+S.wind*.25),y=fp.getY(i)-dt*2.2;if(x>25)x-=50;if(y<-15)y+=30;fp.setX(i,x);fp.setY(i,y)}fp.needsUpdate=true}
  sonne(c[0],c[1],c[2],cam.v!=='strecke'&&qual<2);leben(dt,camr.position);gA.needsUpdate=true;ren.render(scene,camr)}
const pick2=i=>['#f2f2ee','#d8302b','#3a78c0','#f0b21a','#249a5c'][i%5];
const proj=(x,y,z)=>{v1.set(x,y,z).project(camr);return v1.z<1?[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight]:null};
function groesse(){const r=$('#sc').getBoundingClientRect();if(!r.width||!r.height)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,[1.5,1,.8][qual]));ren.setSize(r.width,r.height,false);camr.aspect=r.width/r.height;camr.fov=camr.aspect<1.2?50:38;camr.updateProjectionMatrix()}
{const ro=new ResizeObserver(groesse);ro.observe($('#sc'))}
for(const m of[pJ,pL,pH,pS])m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);station(0);station(1);kt.needsUpdate=true;
