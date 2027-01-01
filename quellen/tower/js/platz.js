'use strict';
/* ───── Der Platz: Bahnen, Rollwege, Standplätze als Wegenetz. x Ost, z Süd, Meter. Kurs 0 = Nord, im Uhrzeigersinn ───── */
const TURM={x:-20,z:520,h:94};/* Boden der Kanzel */
const BAHN={S:{z:-420,h:1500,n:'S'},N:{z:-900,h:1700,n:'N'}},ZA=-100,ZB=-200,ZC=-660,ROLLH=95;
const richt=d=>d>0?'09':'27',istDa=k=>!!W.bau[k];
/* Bahnname: bei zwei Bahnen mit links/rechts */
const bname=(r,d)=>richt(d)+(istDa('bahnN')?((r==='N')===(d>0)?'L':'R'):'');
const bsag=(r,d)=>(d>0?'null neun':'zwo sieben')+(istDa('bahnN')?((r==='N')===(d>0)?' links':' rechts'):'');
const KN={},KA=[];
function knoten(n,x,z,o){KN[n]={n,x,z,e:[],...o};return n}
function kante(a,b,art,o={}){const A=KN[a],B=KN[b],k={a,b,l:hyp(A.x-B.x,A.z-B.z),art,...o};KA.push(k);A.e.push({zu:b,k});B.e.push({zu:a,k})}
const AX=[-1200,-1050,-900,-870,-820,-770,-720,-470,-330,-190,190,330,470,720,810,900,1050,1200],BX=[-1470,-1200,-900,-530,-330,0,330,530,900,1200,1470],CX=[-1670,-1470,-900,-510,0,510,900,1470,1670];
for(const x of AX)knoten('A'+x,x,ZA,Math.abs(x)===1050?{eis:1}:{});for(const x of BX)knoten('B'+x,x,ZB);for(const x of CX)knoten('C'+x,x,ZC,{bau:'bahnN'});
const kette=(L,p,art,o)=>L.forEach((x,i)=>i&&kante(p+L[i-1],p+x,art,o));kette(AX,'A','A');kette(BX,'B','B');kette(CX,'C','C',{bau:'bahnN'});
for(const x of[-1200,-900,-330,330,900,1200])kante('A'+x,'B'+x,'D');
/* Zufahrten und Querungen. HS: Rollhalt südlich der Südbahn, HC: nördlich davon, HN: südlich der Nordbahn */
const ZUF=[[1470,'1'],[900,'2'],[0,'4'],[-900,'6'],[-1470,'7']];
for(const[x,n]of ZUF){knoten('HS'+x,x,BAHN.S.z+ROLLH,{halt:'S',name:'N'+n});knoten('RS'+x,x,BAHN.S.z,{bahn:'S'});kante('B'+x,'HS'+x,'N',{name:'N'+n});kante('HS'+x,'RS'+x,'N',{name:'N'+n});
 if(x){knoten('HC'+x,x,BAHN.S.z-ROLLH,{halt:'S',name:'K'+n,bau:'bahnN'});kante('RS'+x,'HC'+x,'K',{bau:'bahnN'});kante('HC'+x,'C'+x,'K',{bau:'bahnN'})}}
for(const[x,n]of[[1670,'1'],[900,'2'],[0,'4'],[-900,'6'],[-1670,'7']]){knoten('HN'+x,x,BAHN.N.z+ROLLH,{halt:'N',name:'P'+n,bau:'bahnN'});knoten('RN'+x,x,BAHN.N.z,{bahn:'N',bau:'bahnN'});kante('C'+x,'HN'+x,'P',{bau:'bahnN'});kante('HN'+x,'RN'+x,'P',{bau:'bahnN'})}
/* Schnellabrollwege: s=-1 für Landung Richtung West */
for(const s of[-1,1]){knoten('QS'+s,200*s,BAHN.S.z,{bahn:'S',bau:'schnell'});knoten('JS'+s,200*s+330*s*ROLLH/220,BAHN.S.z+ROLLH,{halt:'S',name:s<0?'N5':'N3',bau:'schnell'});kante('QS'+s,'JS'+s,'schnell',{bau:'schnell'});kante('JS'+s,'B'+530*s,'schnell',{bau:'schnell'});
 knoten('QN'+s,150*s,BAHN.N.z,{bahn:'N',bau:'bahnN'});knoten('JN'+s,150*s+360*s*ROLLH/240,BAHN.N.z+ROLLH,{halt:'N',name:s<0?'P5':'P3',bau:'bahnN'});kante('QN'+s,'JN'+s,'schnell',{bau:'bahnN'});kante('JN'+s,'C'+510*s,'schnell',{bau:'bahnN'})}
/* Ausfahrten je Bahn und Landerichtung, der Reihe nach */
function ausfahrten(r,d){const L=[];if(r==='S'){L.push(['RS0','HS0','B0',8.5]);if(istDa('schnell'))L.push(['QS'+d,'JS'+d,'B'+530*d,23]);L.push(['RS'+900*d,'HS'+900*d,'B'+900*d,8.5],['RS'+1470*d,'HS'+1470*d,'B'+1470*d,8])}
 else L.push(['RN0','HN0','C0',8.5],['QN'+d,'JN'+d,'C'+510*d,23],['RN'+900*d,'HN'+900*d,'C'+900*d,8.5],['RN'+1670*d,'HN'+1670*d,'C'+1670*d,8]);return L}
/* Startpunkte: volle Länge und Kreuzung */
const startpunkte=(r,d)=>r==='S'?[{kn:'HS'+-1470*d,rw:'RS'+-1470*d,l:2970},{kn:'HS'+-900*d,rw:'RS'+-900*d,l:2400}]:[{kn:'HN'+-1670*d,rw:'RN'+-1670*d,l:3370},{kn:'HN'+-900*d,rw:'RN'+-900*d,l:2600}];
/* ── Standplätze ── gr: größte Klasse, k: Kurs der Nase, g: Rollgasse ── */
const STAND={};
function stand(id,x,z,k,gr,lane,g,o={}){const n='G'+id;knoten(n,x,z,{stand:id});kante(lane,n,'stand',{g});STAND[id]={id,x,z,k,gr,lane,g,...o}}
const GASSE={L1:-470,L2:-190,L3:190,L4:470};
for(const g in GASSE){const x=GASSE[g];for(const z of[80,140,200])knoten(g+z,x,z,{g,bau:x>0&&0});kante('A'+x,g+80,'gasse',{g});kante(g+80,g+140,'gasse',{g});kante(g+140,g+200,'gasse',{g})}
[200,140,80].forEach((z,i)=>{stand('A'+(i*2+1),-352,z,PI/2,'M','L1'+z,'L1',{pier:'A'});stand('A'+(i*2+2),-308,z,-PI/2,'M','L2'+z,'L2',{pier:'A'});stand('B'+(i*2+1),308,z,PI/2,'M','L3'+z,'L3',{pier:'B',bau:'pierB'});stand('B'+(i*2+2),352,z,-PI/2,'M','L4'+z,'L4',{pier:'B',bau:'pierB'})});
knoten('T1',-95,140,{g:'L2'});knoten('T2',0,140,{g:'L3'});knoten('T3',95,140,{g:'L3'});kante('L2140','T1','gasse',{g:'L2',bau:'terminal'});kante('L3140','T3','gasse',{g:'L3',bau:'terminal'});kante('T3','T2','gasse',{g:'L3',bau:'terminal'});
stand('C1',-95,262,PI,'H','T1','L2',{pier:'C',bau:'terminal',quer:1});stand('C2',0,262,PI,'H','T2','L3',{pier:'C',bau:'terminal',quer:1});stand('C3',95,262,PI,'H','T3','L3',{pier:'C',bau:'terminal',quer:1});
[720,810,900].forEach((x,i)=>stand('F'+(i+1),x,62,PI,'H','A'+x,null,{fracht:1,bau:'fracht',quer:1}));
[-720,-770,-820,-870].forEach((x,i)=>stand('G'+(i+1),x,-28,PI,'L','A'+x,null,{klein:1,quer:1}));
const standFrei=id=>!W.fl.some(p=>p.stand===id&&p.ph!=='anflug'&&p.boden&&p.belegt===id),standDa=s=>!s.bau||istDa(s.bau);
/* ── Wegesuche über gerichtete Kanten: gegen den üblichen Strom und scharfe Kehren kosten ── */
function suche(von,vor,ziele,o={}){const Z=new Set([].concat(ziele)),D=new Map(),Q=[];const st=von+'|'+(vor||'');D.set(st,{c:0,v:null,n:von,p:vor});Q.push([0,st]);const strom=-W.d;
 while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const[c,key]=Q.splice(bi,1)[0],q=D.get(key);if(q.c<c)continue;if(Z.has(q.n)){const L=[];let k=key;while(k){const e=D.get(k);L.unshift(e.n);k=e.v}return L}
  const K=KN[q.n],P=q.p?KN[q.p]:o.ri?{x:K.x-Math.sin(o.ri.k)*50,z:K.z+Math.cos(o.ri.k)*50}:null;
  for(const{zu,k}of K.e){if(k.bau&&!istDa(k.bau)||o.sperr?.has(zu)||zu===q.p)continue;const N=KN[zu];if(N.stand&&!Z.has(zu))continue;if(k.art==='schnell'&&!o.ab)continue;if(k.art==='gasse'&&k.g&&!o.g?.has(k.g))continue;if(N.bahn&&W.zu?.[N.bahn]&&!Z.has(zu)&&!o.trotz)continue;
   let w=k.l;if(P){const ax=K.x-P.x,az=K.z-P.z,bx=N.x-K.x,bz=N.z-K.z,co=(ax*bx+az*bz)/(hyp(ax,az)*hyp(bx,bz)||1);if(co<-.3)w+=co<-.9?6000:1500;else if(co<.5)w+=25}
   if((k.art==='A'||k.art==='B')&&(N.x-K.x)*strom<0)w*=1.9;if(N.bahn&&!Z.has(zu))w+=350;if(o.meid?.has(zu+'|'+q.n))w+=900;
   const s=zu+'|'+q.n,nc=c+w,alt=D.get(s);if(!alt||alt.c>nc){D.set(s,{c:nc,v:key,n:zu,p:q.n});Q.push([nc,s])}}}return null}
/* ── Aus Ecken wird eine Bahn mit Kurvenradien; Abtastung alle 3 m mit Höchsttempo ── */
function wegBauen(E,rad=32,ds=3){const Q=[{x:E[0].x,z:E[0].z}],mark=[];for(let i=1;i<E.length-1;i++){const a=E[i-1],b=E[i],c=E[i+1],l1=hyp(b.x-a.x,b.z-a.z),l2=hyp(c.x-b.x,c.z-b.z);if(l1<.5||l2<.5)continue;const ux=(b.x-a.x)/l1,uz=(b.z-a.z)/l1,vx=(c.x-b.x)/l2,vz=(c.z-b.z)/l2,co=kl(ux*vx+uz*vz,-1,1),w=Math.acos(co);if(w<.03){Q.push({x:b.x,z:b.z,kn:b.n});continue}
  const R0=b.r||(w<.8?170:rad),t=Math.min(R0*Math.tan(w/2),l1*.48,l2*.48),p={x:b.x-ux*t,z:b.z-uz*t},q={x:b.x+vx*t,z:b.z+vz*t},n=Math.max(4,Math.ceil(w*9));for(let k=0;k<=n;k++){const s=k/n,m=1-s;Q.push({x:m*m*p.x+2*m*s*b.x+s*s*q.x,z:m*m*p.z+2*m*s*b.z+s*s*q.z,kn:k===(n>>1)?b.n:undefined})}}
 const L=E.at(-1);Q.push({x:L.x,z:L.z,kn:L.n});const P=[{x:Q[0].x,z:Q[0].z}];let rest=ds,len=0;const kn=[];if(E[0].n)kn.push([E[0].n,0]);
 for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],l=hyp(b.x-a.x,b.z-a.z);let t=rest;while(t<=l){P.push({x:a.x+(b.x-a.x)*t/l,z:a.z+(b.z-a.z)*t/l});t+=ds}rest=t-l;len+=l;if(b.kn)kn.push([b.kn,len])}
 P.push({x:L.x,z:L.z});const n=P.length,vm=new Float32Array(n).fill(99);for(let i=2;i<n-2;i++){const a=P[i-2],b=P[i],c=P[i+2],w=Math.abs(wdiff(Math.atan2(c.x-b.x,c.z-b.z),Math.atan2(b.x-a.x,b.z-a.z)));if(w>.02&&i<n-3){const R=ds*2/w;vm[i]=Math.max(4.2,Math.sqrt(R*(R>70?2.6:1.5)))}}
 return{P,len,ds,vm,kn}}
function wegPunkt(w,s){const i=kl(s/w.ds,0,w.P.length-1.001),j=Math.floor(i),a=w.P[j],b=w.P[j+1],t=i-j;return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}
