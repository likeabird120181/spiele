'use strict';
/* ───────── Betrieb: Raupenflotte, Nachtplan, Beschneiung, Personal ─────────
   Fläche in „Feldern mal Normalbreite": Länge × Breite / 3. Eine Einheit sind 0,12 Hektar. */
const RAUPE={
 mini:{n:'Pistenfuchs',d:'Klein und wendig. Die einzige Raupe für Rodelbahnen, aber zu schwach für steile Hänge.',st:36,b0:0,b1:3.2,cap:110,cost:4200,run:90,sp:1.9},
 std:{n:'Allrounder',d:'Für die meisten blauen und roten Pisten.',st:48,b0:2,b1:99,cap:200,cost:7800,run:160,sp:2.4},
 gross:{n:'Großraupe',d:'Schafft fast die doppelte Fläche, braucht aber breite und nicht zu steile Pisten.',st:42,b0:3,b1:99,cap:360,cost:16500,run:260,sp:3},
 winde:{n:'Windenraupe',d:'Hängt am Stahlseil und kommt jeden Hang hinauf. Langsam und teuer.',st:999,b0:2,b1:99,cap:150,cost:21000,run:290,sp:1.8},
 park:{n:'Parkraupe',d:'Formt Schanzen und Boxen. Nur mit ihr wird ein Funpark perfekt.',st:45,b0:2,b1:99,cap:120,cost:12500,run:190,sp:2}};
const RPL=4,HA=.12,ha=v=>(v*HA).toFixed(1).replace('.',',')+' ha',DEFEKT=15;
const FLINK={mini:0,gross:1,std:2,park:3,winde:4};      // wenig flexible Raupen zuerst einsetzen
const flotte=()=>G.bld.filter(b=>b.t==='garage').flatMap(b=>(b.fl||[]).map(f=>({f,b})));
const wagen=o=>o.fl||(o.veh?[o.veh]:[]);
/* Leer, wenn die Raupe diese Piste schafft, sonst der Grund */
function kann(k,T,b){const R=RAUPE[k];return T.mx>R.st?`zu steil: ${num(T.mx)} %, schafft ${R.st} %`:b<R.b0-.01?'Piste zu schmal':b>R.b1+.01?'Piste zu breit':''}
const qMax=(p,k)=>p.kind==='fun'&&k!=='park'?65:100;
const braucht=(T,b)=>Object.keys(RAUPE).filter(k=>!kann(k,T,b));
/* Hinweis beim Planen und im Pistenfenster */
function raupInfo(T,b,kind){const g=braucht(T,b),h=flotte().filter(x=>g.includes(x.f.k));
  if(h.length)return kind==='fun'&&!h.some(x=>x.f.k==='park')?{ok:1,t:'Deine Raupen richten den Park nur grob her. Für beste Schanzen fehlt eine Parkraupe.'}:{ok:2,t:`Präparierbar mit: ${[...new Set(h.map(x=>RAUPE[x.f.k].n))].join(', ')}`};
  const w=g.sort((a,c)=>RAUPE[a].cost-RAUPE[c].cost)[0];return{ok:0,t:`Keine deiner Raupen schafft diese Piste (steilste Stelle ${num(T.mx)} %). Nötig: ${RAUPE[w].n}.`}}
const schicht=b=>b.sch?1.7:1,wetterF=()=>({snow:.85,storm:.65}[G.wx]||1);
const raupCap=(f,b)=>f.z<DEFEKT?0:RAUPE[f.k].cap*schicht(b)*(f.z<40?.7:1)*wetterF();
/* Wer walzt heute Nacht was? Vorrang zuerst, dann Pisten mit wenig Auswahl, dann die zerfahrensten. */
function nachtplan(){const cars=flotte().map(({f,b})=>({f,b,cap:raupCap(f,b),rest:raupCap(f,b)})),L=G.pistes.filter(p=>p.care!==2).map(p=>{const T=rt.p[p.id],m=cars.filter(c=>c.cap>0&&(!p.rp||c.f.k===p.rp)&&!kann(c.f.k,T,p.b));return{p,T,m,need:T.len*p.b/3*clamp((104-p.q)/55,.4,1),by:[],done:0,why:''}});
  L.sort((a,b)=>(b.p.care===1)-(a.p.care===1)||a.m.length-b.m.length||a.p.q-b.p.q);
  for(const e of L){if(!e.m.length){e.why=!cars.length?'keine Raupe':e.p.rp?'gewählte Raupe fällt aus':cars.every(c=>c.cap<=0)?'alle Raupen defekt':braucht(e.T,e.p.b).some(k=>cars.some(c=>c.f.k===k))?'Raupe defekt':e.p.b<2?'zu schmal für deine Raupen':'zu steil für deine Raupen';continue}
    let r=e.need;for(const c of e.m.sort((a,b)=>(e.p.kind==='fun'?(b.f.k==='park')-(a.f.k==='park'):0)||FLINK[a.f.k]-FLINK[b.f.k])){const n=Math.min(r,c.rest);if(n<=0)continue;c.rest-=n;r-=n;e.by.push(c.f.k);if(r<=.01)break}
    e.done=1-r/e.need;if(e.done<.97)e.why=e.done>.03?`nur zu ${num(e.done*100)} %`:'keine Zeit mehr'}
  const cap=cars.reduce((a,c)=>a+c.cap,0);return{L,cars,cap,voll:cap-cars.reduce((a,c)=>a+c.rest,0)}}
const wartK=(f,auto)=>Math.round(RAUPE[f.k].cost*.0012*(100-f.z)*(auto?1.25:1)/10)*10;
/* Nacht: präparieren, verschleißen, selbst warten */
function walzNacht(P){for(const e of P.L){if(e.done<=0)continue;const m=e.by.length?Math.max(...e.by.map(k=>qMax(e.p,k))):0;if(m>e.p.q)e.p.q=e.done>=.97?m:lerp(e.p.q,m,e.done)}
  const w=G.bld.some(b=>b.t==='werk')?.5:1;let k=0;for(const c of P.cars){if(c.cap>0)c.f.z=Math.max(0,c.f.z-(1-c.rest/c.cap)*(c.b.sch?5:2.6)*w-.3);if(c.b.auto!==0&&c.f.z<45){const x=wartK(c.f,1);if(G.sb||G.money>=x){k+=x;c.f.z=100}}else if(c.f.z<DEFEKT)say(`${RAUPE[c.f.k].n} ist defekt und bleibt in der Garage. Lass sie warten.`,c.b.cx,c.b.cy)}
  if(k)pay('Raupenwartung',-k)}

/* ───────── Beschneiung: Wasser ist knapp ─────────  Eine Einheit sind 10 m³ */
const ZIEL=[45,75,100],teiche=()=>G.bld.filter(b=>b.t==='teich').length;
const wasserMax=()=>200+teiche()*700,zulauf=()=>130+teiche()*60+(G.wx==='thaw'?80:0);
const wasserIst=()=>Math.min(wasserMax(),G.wa??wasserMax()),m3=v=>num(Math.round(v)*10)+' m³';
const kanP=(b,g)=>(g||G.pistes).filter(p=>near(rt.p[p.id],b.cx,b.cy).d<7);
function schneeplan(){const L=[];for(const p of G.pistes)if(p.gun&&p.snow<ZIEL[p.sz??1])L.push({p,n:rt.p[p.id].len,o:(p.care===1?-100:0)+p.snow});
  for(const b of G.bld)if(b.t==='kanone'){const q=kanP(b).filter(p=>p.snow<ZIEL[p.sz??2]);if(q.length)L.push({b,q,n:10,o:Math.min(...q.map(p=>(p.care===1?-100:0)+p.snow))})}
  L.sort((a,b)=>a.o-b.o);let w=wasserIst(),v=0,need=0;for(const e of L){need+=e.n;e.an=clamp(w/e.n,0,1);w-=e.n*e.an;v+=e.n*e.an}return{L,v,need}}
function schneeNacht(){const S=schneeplan(),k=G.wx==='thaw'?.5:1,m=new Map();let c=0;for(const e of S.L){const a=e.an*k;if(e.p){m.set(e.p,(m.get(e.p)||0)+15*a);c+=e.n*3*e.an}else for(const p of e.q)m.set(p,(m.get(p)||0)+7*a)}
  if(c)pay('Beschneiung',-c);G.wa=Math.round(Math.min(wasserMax(),wasserIst()-S.v+zulauf()));if(S.need>S.v+1&&playing)say('Das Wasser reichte heute Nacht nicht für alle Schneeanlagen. Ein Speicherteich hilft.');return m}

/* ───────── Personal ───────── */
const TEAM={
 lift:{n:'Liftpersonal',t:['Mehr Störungen, lange Reparaturen.','Störungen werden normal behoben.','Weniger Störungen, schnelle Reparatur, geduldigere Gäste.'],c:()=>G.lifts.reduce((a,l)=>a+(l.open?rt.l[l.id].run:0),0)},
 pist:{n:'Pistendienst',t:['Pisten zerfahren schneller, mehr Stürze.','Der übliche Pistendienst.','Pisten halten länger, weniger Stürze, Verschüttetes ist schneller frei.'],c:()=>G.pistes.reduce((a,p)=>a+(p.open?rt.p[p.id].len*3:0),0)},
 rett:{n:'Bergrettung',t:['Retter brauchen länger zum Unfallort.','Normale Bereitschaft.','Retter sind ein Drittel schneller da.'],c:()=>G.bld.reduce((a,b)=>a+(BT[b.t].g==='rett'?brun(b):0),0)},
 gast:{n:'Service in den Hütten',t:['Gäste warten lange auf ihr Essen.','Ordentlicher Service.','Schnelle Bedienung, mehr Gäste je Tisch, bessere Laune.'],c:()=>G.bld.reduce((a,b)=>a+(isFood(BT[b.t])?brun(b):0),0)}};
const STUFE=['Sparsam','Normal','Verstärkt'],tm=(k,a)=>a[G.team?.[k]??1],teamK=(k,v)=>Math.round(TEAM[k].c()*[-.25,0,.4][v??G.team?.[k]??1]/10)*10;
const teamNacht=()=>{const c=Object.keys(TEAM).reduce((a,k)=>a+teamK(k),0);if(c)pay('Personal',-c)};
