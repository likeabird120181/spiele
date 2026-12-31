'use strict';
/* ───────── Musterpark: Hintergrund des Menüs und eigener Spielstart ───────── */
function musterpark(){const m={k:'muster',n:'Musterpark',n_:84,seed:11,geld:60000,hill:4,see:.03,boden:0};neu(m);S.eintritt=16;const X0=42;for(let z=0;z<=N;z++)for(let x=0;x<=N;x++){const f=ss(4,9,Math.min(x,N-x,z+3));S.H[vi(x,z)]*=1-f;}S.W.fill(-99);S.deko=S.deko.filter(d=>d.x<6*Z||d.x>(N-6)*Z||d.z<5*Z);for(const f in FORSCH)FORSCH[f].forEach(k=>S.frei[k]=1);
  const weg=(x0,z0,x1,z1,t=2)=>{for(let z=Math.min(z0,z1);z<=Math.max(z0,z1);z++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)if(!S.O[ci(x,z)])S.P[ci(x,z)]=t};
  weg(X0-1,60,X0+1,80,2);weg(X0,14,X0,60,2);weg(12,60,72,60,2);weg(12,59,72,59,2);weg(12,38,72,38,5);weg(12,16,72,16,2);weg(12,16,12,60,2);weg(72,16,72,60,2);weg(X0-3,57,X0+3,63,5);wegV++;
  const G={gratis:1};const an=(k,x,zp,s,o={})=>{const K=KAT[k],w=K.w,d=K.d,fahr=K.art==='fahr'?1:0,b=s<0?baue(k,x,zp-d-fahr,0,{...G,...o}):baue(k,x,zp+1+fahr,2,{...G,...o});b.tag=1;if(fahr){const e=tuer(b,0).c,a=tuer(b,1).c;S.P[ci(...a)]=2;S.P[ci(...e)]=QW}wegV++;return b};
  // Läden rund um den Platz
  an('pommes',36,59,-1);an('eis',37,59,-1);an('souvenir',45,59,-1);an('ballon',47,59,-1);an('drink',34,60,1);an('wc',31,60,1);an('burger',47,60,1);an('kaffee',49,60,1);an('sani',52,60,1);
  // Fahrgeschäfte
  an('karussell',30,59,-1);an('riesenrad',20,59,-1);an('tassen',14,59,-1);an('flieger',50,59,-1);an('schiff',56,59,-1);an('krake',63,59,-1);
  an('elefanten',20,60,1);an('rutsche',26,60,1);an('burg',14,60,1);an('express',56,60,1);an('topspin',64,60,1);
  an('autoscooter',44,38,1);an('break',50,38,1);an('freifall',57,38,1);an('pendel',61,38,1);an('schwaene',30,38,1);an('geister',22,38,1);an('spiegel',37,38,1);an('turm',18,38,1);
  // Neuheitenstraße im Süden
  weg(9,70,X0-1,70,2);wegV++;{let x=37;for(const k of['kettenturm','jetski','ballonfahrt','hammer','oldtimer','propeller']){x-=KAT[k].w;if(x<9)break;an(k,x,70,1);x-=1}}
  an('buehne',14,38,1);an('restaurant',56,38,-1);an('drink',60,38,-1);an('wc',44,38,-1);an('eis',47,38,-1);an('pommes',36,38,-1);
  // Achterbahnen nördlich
  const bahn=(k,x,z,r,t,f)=>{const b=baue(k,x,z,r,{...G,f});b.teile=ausText(t||ENTWURF[k][0][1]);b.name=ENTWURF[k][0][0];const q=schliessen(b);if(!q.ok)console.warn('Musterbahn',k,q.f);b.zu=q.ok?1:0;const e=bahnFertig(b);if(e)console.warn('hängt',k);const c=tuer(b,0).c,a=tuer(b,1).c;return[b,c,a]};
  const pf=(c,zu)=>{let[x,z]=c;while(x!==zu[0]){if(!S.P[ci(x,z)])S.P[ci(x,z)]=zu[2]||2;x+=Math.sign(zu[0]-x)}while(z!==zu[1]){if(!S.P[ci(x,z)])S.P[ci(x,z)]=zu[2]||2;z+=Math.sign(zu[1]-z)}};
  musterpark.bahn=bahn;musterpark.pf=pf;
  // Gehege in der Mitte
  const ge=(x,z,w,d,zt,name,bo)=>{const L=[];for(let b=0;b<d;b++)for(let a=0;a<w;a++)if(!S.O[ci(x+a,z+b)]&&!S.P[ci(x+a,z+b)]){L.push([x+a,z+b]);S.B[ci(x+a,z+b)]=bo[(hash(x+a>>1,z+b>>1,7)*bo.length)|0]}const g=gehegeNeu(L,zt);g.name=name;return g},see=(g,L)=>{const x0=Math.min(...L.map(q=>q[0])),x1=Math.max(...L.map(q=>q[0])),z0=Math.min(...L.map(q=>q[1])),z1=Math.max(...L.map(q=>q[1]));for(const[x,z]of L)if(((x-x0)*(x1-x)||(z-z0)*(z1-z)||x1-x0<2||z1-z0<2)&&S.E[ci(x,z)]===g.id&&!S.O[ci(x,z)])S.W[ci(x,z)]=-.12;ufer()},haus=(x,z,k='haus',r=0)=>{for(const[a,b]of[[0,0]])0;return baue(k,x,z,r,G)},de=(k,x,z,r=0,s=1)=>dekoRein(k,x*Z,z*Z,r,s);
  const R=(x0,z0,x1,z1)=>{const L=[];for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)L.push([x,z]);return L};
  let g=ge(43,17,14,10,2,'Savanne',[1,1,1,0]);see(g,R(50,20,52,21));haus(44,18);for(const[x,z]of[[47,19],[54,18],[55,24],[46,25],[51,25]])de('akazie',x+.5,z+.5);de('trog',48.5,22.5);de('felsen',54,21.5);for(let i=0;i<4;i++)tierDazu('zebra',g);for(let i=0;i<3;i++)tierDazu('giraffe',g);for(let i=0;i<2;i++)tierDazu('strauss',g);tierDazu('zebra',g,{alter:.4,hier:1});
  g=ge(58,17,13,10,4,'Elefantental',[1,0,1]);see(g,R(60,22,63,24));haus(66,18,'hausgross');de('akazie',60.5,18.5);de('akazie',64,25.5);de('trog',64.5,21);de('ball',62,20);for(let i=0;i<4;i++)tierDazu('elefant',g,{w:i>0});tierDazu('elefant',g,{alter:.6,hier:1});
  g=ge(43,28,9,9,3,'Löwenfels',[1,1,0]);haus(49,29);de('felsen',45,32,0,1.6);de('klettern',46.5,34.5);de('akazie',44.5,29.5);de('trog',48,33.5);de('kratz',50.5,35);for(let i=0;i<4;i++)tierDazu('loewe',g,{w:i>0});tierDazu('loewe',g,{alter:1,hier:1});
  g=ge(62,28,9,9,2,'Pinguinküste',[3,3,5]);see(g,R(64,31,68,34));haus(69,29);de('felsen',63,30,1,1.2);de('trog',67,36);de('ball',69.5,33.5);for(let i=0;i<10;i++)tierDazu('pinguin',g);
  g=ge(33,17,8,8,2,'Pandahain',[4,4,0]);haus(34,18);for(const[x,z]of[[37,18],[39,19],[34.5,22],[39,23.5],[36,23],[37.5,20]])de('bambus',x,z);de('klettern',37,21.5);de('trog',36,19.5);for(let i=0;i<2;i++)tierDazu('panda',g,{w:i});tierDazu('panda',g,{alter:.8,hier:1});
  g=ge(33,26,8,10,1,'Flamingoteich',[0,2]);see(g,R(35,28,38,32));haus(34,33);de('palme',34,27.5);de('palme',39.5,34);de('trog',38.5,34.5);for(let i=0;i<12;i++)tierDazu('flamingo',g);
  for(const[k,x,z,r,p,o]of[['stahl',37,13,3,[42,15],[37,16]],['holz',70,14,3,[72,16],[70,16]],['haenger',47,71,2,[43,75],[43,71]],['wasser',14,27,2,[12,29],[12,27]],['kinder',27,24,1,[25,23],[25,23]]]){const q=bahn(k,x,z,r,{}[k]);pf(q[1],[...p,2]);pf(q[2],[...o,2]);if(S.P[ci(...q[1])])S.P[ci(...q[1])]=QW}
  // Grün und Weggegenstände
  const r=rng(3);const wd=(k,x,z,px,pz)=>{const p=wegPlatz((x+.5+px*.4)*Z,(z+.5+pz*.4)*Z);if(p)S.deko.push({id:S.id++,k,x:p.x,z:p.z,r:p.r,s:1})};for(let x=13;x<72;x+=4){for(const[z,s]of[[60,1],[59,-1],[38,1],[38,-1],[16,1],[16,-1]]){if(istWeg(x,z+s)||S.P[ci(x,z)]===QW)continue;wd(['laterne','bank','laterne','eimer'][(x>>2)%4],x,z,0,s)}}for(let z=18;z<78;z+=3)for(const s of[-1,1]){const x=z>59?X0+s:X0;if(!istWeg(x+s,z))wd(['laterne','eimer','bank'][(z/3|0)%3],x,z,s,0)}
  de('brunnen',X0+.5,60.5);S.P[ci(X0,60)]=0;S.P[ci(X0,60)]=0;for(const[a,b]of[[-2.2,-2.2],[3.2,-2.2],[-2.2,3.2],[3.2,3.2]]);
  {const s=new Set();for(const b of S.bau)if(b.sp)for(const p of b.sp.X){const x=p.x/2|0,z=p.z/2|0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)s.add(x+a+(z+c)*999)}musterpark.frei=s}for(let i=0;i<900;i++){const x=1+r()*(N-2),z=2+r()*(N-6),c=ci(x|0,z|0);if(S.O[c]||S.P[c]||S.E[c]||S.W[c]>-90||musterpark.frei.has((x*2|0)+(z*2|0)*999))continue;const nah=NB.some(([a,b])=>istWeg((x|0)+a,(z|0)+b)),k=nah?wahl2(r,['blumen','busch','rosen','kirsche','busch','blumen']):wahl2(r,['eiche','birke','ahorn','eiche','kirsche','tanne','busch']);if(!darfDeko(k,x*Z,z*Z))dekoRein(k,x*Z,z*Z,r()*6,.8+r()*.4)}
  dekoV++;landV++;gehV++;wegV++;for(const[k,n]of[['rein',6],['tech',4],['pfleg',5],['arzt',1],['clown',2]])for(let i=0;i<n;i++){const l=personNeu(k),c=wahl([[X0,40],[X0,59],[30,59],[60,59],[60,38]]);l.x=(c[0]+.5)*Z;l.z=(c[1]+.5)*Z}S.uhr=13;S.wert=650;S.geld=m.geld;S.heute=kasse();dekoIndex();return S}
const wahl2=(r,a)=>a[r()*a.length|0];
