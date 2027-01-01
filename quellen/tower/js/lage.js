'use strict';
/* ───── Lage: Wetter, Wind, Notfälle, Einsatzfahrzeuge, Störungen, Gäste, Dienstplan ───── */
const LAGEN={
 klar:{n:'Klar',w:.15,d:.000018,b:9e3,wi:[1,4],si:9e3},heiter:{n:'Heiter',w:.38,d:.000024,b:9e3,wi:[2,6],si:9e3},wolkig:{n:'Bedeckt',w:.95,d:.00005,b:1700,wi:[2,7],si:7e3},
 regen:{n:'Regen',w:1,d:.00014,b:1300,wi:[4,9],si:3500,nass:.9,ni:.6,g:.8},nebel:{n:'Nebel',w:.7,d:.00001,b:9e3,wi:[0,2],si:550,neb:.0035},
 sturm:{n:'Sturm',w:.9,d:.00006,b:1500,wi:[12,16],si:6e3,ni:.15,nass:.4,g:.85,boe:1},gewitter:{n:'Gewitter',w:1,d:.0001,b:1200,wi:[5,9],si:4e3,ni:.7,nass:1,g:.78,zelle:1},
 schnee:{n:'Schneefall',w:1,d:.00042,b:1100,wi:[2,7],si:1700,ni:.8,win:1,g:.85}};
const NOTFALL={motor:{n:'Triebwerksausfall',ruf:'Mayday, Triebwerksausfall, brauchen sofort eine Bahn und die Feuerwehr',frist:600,halt:.55,feu:1},
 medizin:{n:'Medizinischer Notfall',ruf:'Pan-Pan, medizinischer Notfall, brauchen den Rettungsdienst am Stand',frist:760,stand:1},
 sprit:{n:'Wenig Treibstoff',ruf:'Mayday Fuel, wir haben nur noch für wenige Minuten Treibstoff',frist:430},
 fahrwerk:{n:'Fahrwerksstörung',ruf:'Mayday, Fahrwerk nicht verriegelt, brauchen die Feuerwehr',frist:900,halt:1,feu:1},
 rauch:{n:'Rauch in der Kabine',ruf:'Mayday, Rauch in der Kabine, brauchen sofort eine Bahn',frist:420,halt:1,feu:1},
 funk:{n:'Funkausfall',ruf:'',frist:1200}};
const griffAuf=r=>(W.griff||1)*(1-.55*(W.schnee?.[r]||0));
/* ── Fahrzeuge: fahren feste Wege, warten vor der Bahn auf eine Lücke ── */
const DEPOT=[-1010,24],DIENST={raeum:{n:'Räumfahrzeuge',v:17,z:3},vogel:{n:'Vogelschutz',v:30,z:1},insp:{n:'Bahnprüfung',v:27,z:1}};
const fertigF=f=>f.P.length<2;
function dienst(art,r){const D=DIENST[art];if(W.dienst.some(f=>f.art===art&&f.r===r&&!f.heim))return'ist schon unterwegs';const z=zr(r),h=BAHN[r].h+30;W.dienst.push({art,r,n:D.n,x:DEPOT[0],z:DEPOT[1],k:0,v:0,vm:22,P:[[-1010,-30],[-1260,-40],[-1860,-60],[-1860,z+60],[-h-130,z]],ph:'hin'});funk(null,`${D.n} ist unterwegs zur Bahn ${bname(r,W.d)}.`,'info');return true}
function feuerwehr(r){if(W.feuer)return'ist schon in Bereitschaft';W.feuer={r,t:W.t};for(let i=0;i<3;i++)W.dienst.push({art:'feuer',r,n:'Feuerwehr',x:DEPOT[0]-i*12,z:DEPOT[1],k:0,v:0,vm:24,P:[[-1010,-60],[-985,-150],[-70-i*16,-150],[-70-i*16,-322]],ph:'hin',i,warte:i*1.2});funk(null,'Feuerwehr rückt aus und geht am Rollhalt N4 in Bereitschaft.','info');HOOK.sirene?.();return true}
function feuerHeim(){W.feuer=null;for(const f of W.dienst)if(f.art==='feuer'){f.P=[[f.x,-322],[f.x,-150],[-985,-150],[DEPOT[0]-f.i*12,DEPOT[1]]];f.ph='heim';f.heim=1;f.auf=null;f.vm=14}}
function luecke(r){if(hindernis(r,1,null))return false;return!W.fl.some(p=>p.r===r&&(p.ph==='end'&&uVon(p)<4200||p.ph==='auf'||p.ph==='start'))}
function fahren(dt){for(const f of W.dienst){if(f.warte>0){f.warte-=dt;continue}if(f.P.length){const[x,z]=f.P[0],dx=x-f.x,dz=z-f.z,l=hyp(dx,dz),zk=kv(dx,dz),dk=wdiff(zk,f.k);f.k+=kl(dk*3,-1.6,1.6)*dt;const ve=Math.min(f.vm,f.P.length===1?Math.sqrt(3*l)+.5:f.vm*(l<25?.45:1),Math.abs(dk)>.6?6:99);f.v=nah(f.v,ve,1.1,dt);f.x+=dx/(l||1)*Math.min(l,f.v*dt);f.z+=dz/(l||1)*Math.min(l,f.v*dt);if(l<3+f.v*dt)f.P.shift()}else f.v=0;
  if(f.art==='feuer'){if(f.ziel&&!f.P.length&&f.ph==='ran'){f.ph='da';f.k=kv(f.ziel.x-f.x,f.ziel.z-f.z)}if(f.ph==='heim'&&!f.P.length)f.weg_=1;f.auf=f.ph!=='heim'&&Math.abs(f.z-zr(f.r))<50?f.r:null;continue}
  const h=BAHN[f.r].h+30;if(f.ph==='hin'&&!f.P.length){if(luecke(f.r)){f.ph='auf';f.auf=f.r;f.vm=DIENST[f.art].v;f.P=[[-h,zr(f.r)],[h,zr(f.r)],[h+130,zr(f.r)]];W.zu[f.r]={n:f.n,f};funk(null,`${f.n} ist auf der Bahn ${bname(f.r,W.d)}.`,'info')}else if(!f.gem){f.gem=1;funk(null,`${f.n} wartet vor der Bahn ${bname(f.r,W.d)} auf eine Lücke.`,'info')}}
  else if(f.ph==='auf'){if(W.schnee&&f.art==='raeum')W.schnee[f.r]=Math.min(W.schnee[f.r],kl(1-(f.x+h)/(2*h),0,1)*(f.s0??=W.schnee[f.r]));if(f.art==='vogel'&&W.voegel?.r===f.r&&Math.abs(W.voegel.x-f.x)<60){W.voegel.flucht=W.t;W.voegel.weg=1}if(f.art==='insp'&&W.fremd?.r===f.r&&Math.abs(W.fremd.x-f.x)<25&&!f.fund){f.fund=1;f.warte=9;W.fremd=null;funk(null,'Bahnprüfung: Gegenstand gefunden und entfernt.','gut');punkt(40,'Bahn gesichert')}
   if(!f.P.length||f.x>h+60){f.auf=null;if(W.zu[f.r]?.f===f)W.zu[f.r]=null;funk(null,`${f.n}: Bahn ${bname(f.r,W.d)} ist wieder frei.`,'gut');if(f.art==='vogel')punkt(20,'Vögel vertrieben');f.ph='heim';f.heim=1;f.vm=22;f.P=[[1950,zr(f.r)],[1950,-60],[1250,-30],[1180,40]]}}
  else if(f.ph==='heim'&&!f.P.length)f.weg_=1}
 W.dienst=W.dienst.filter(f=>!f.weg_)}
/* ── Notfälle ── */
function notfall(p,art){const N=NOTFALL[art];p.not={art,...N,bis:W.t+N.frist};W.stat.not++;if(N.ruf)funk(p,N.ruf,'not');else if(art==='funk'){p.req=null;funk(null,`${p.id} antwortet nicht mehr. Transponder 7600: Funkausfall. Gib im Endanflug das Lichtsignal.`,'not')}HOOK.notfall?.(p)}
function beiLandung(p){const n=p.not;if(W.voegel&&W.voegel.r===p.r&&!W.voegel.weg&&W.rnd()<.3){vorfall(2,`${p.id}: Vogelschlag bei der Landung`,40,p)}if(W.fremd?.r===p.r&&W.rnd()<.35&&!n){vorfall(2,`${p.id}: Reifenschaden durch Gegenstand auf der Bahn`,60,p);p.hart=1}
 if((W.schnee?.[p.r]||0)>.8)punkt(-25,'Landung auf ungeräumter Bahn',p);
 if(n&&!n.erl){if(!n.stand){n.erl=1;punkt(150,`${n.n} sicher gelandet`,p)}if(n.feu&&!W.feuer){vorfall(2,`${p.id} ohne Feuerwehr in Bereitschaft gelandet`,90,p);feuerwehr(p.r)}}
 if(n&&n.halt&&W.rnd()<n.halt||p.hart){p.halten=1;const N=nase(p),l=p.v*p.v/(2*p.T.br*.85);p.weg=wegBauen([N,{x:N.x+p.d*l,z:zr(p.r)}]);p.weg.v=profil(p.weg,p.T.br*.85);p.s=0;p.stopps=[]}}
function beiStand(p){const n=p.not;if(n?.stand&&!n.erl){n.erl=1;punkt(W.t<n.bis?180:60,'Patient übergeben',p)}if(n)p.not=null;p.heim=0;p.schlepp=0}
function beiAbheben(p){let z=0;if(W.voegel&&W.voegel.r===p.r&&!W.voegel.weg&&W.rnd()<.3)z=1;if(W.wunsch==='rueck'&&p.T.kl!=='L'){z=1;W.wunsch=null}if(z){W.rueck={p,t:W.t+14}}if(W.fremdDran&&p.T.kl!=='L'&&!W.fremd){W.fremdDran=0;W.fremd={r:p.r,x:p.x-p.d*500};setTimeoutW(25,()=>funk(null,`Startende Crew meldet: Reifenteile auf Bahn ${bname(p.r,p.d)}. Lass die Bahn prüfen.`,'warn'))}
 if(p.frist&&W.t>p.frist+5)punkt(-60,'Zeitfenster verpasst',p);else if(p.frist)punkt(40,'Zeitfenster gehalten',p)}
const setTimeoutW=(s,f)=>{(W.spaeter||=[]).push({t:W.t+s,f})};
function schleppen(p){p.halten=0;p.hart=0;p.not=p.not?.stand?p.not:null;const b=p.d,L=ausfahrten(p.r,p.d).filter(a=>a[3]<20),N=nase(p),w=L.find(a=>(KN[a[0]].x-N.x)*b>45)||L.at(-1);p.knN=w[0];p.knV=null;p.weg=null;p.ab=false;p.heim=1;if(!p.stand||standBelegt(p.stand,p))p.stand=bestStand(p)||p.stand;bitte(p,'gate','hängen am Schlepper, erbitten Rollweg')}
/* ── Ablauf ── */
function lageSchritt(dt){const w=W.wind;if(W.spaeter)for(const q of W.spaeter)if(!q.ok&&W.t>=q.t){q.ok=1;q.f()}
 // Wind dreht langsam zum Ziel, Böen
 if(W.drehen&&W.t>W.drehen.t){const q=W.drehen;w.r+=kl(wdiff(q.r,w.r),-.01,.01)*dt;w.v=nah(w.v,q.v,.012,dt);if(!q.gem){q.gem=1;funk(null,'Wetterwarte: Der Wind dreht jetzt auf '+(Math.sin(q.r)>0?'Ost':'West')+'.','warn')}}else if(W.drehen&&!W.drehen.vor&&W.t>W.drehen.t-180){W.drehen.vor=1;funk(null,`Wetterwarte: In etwa 12 Minuten Platzzeit dreht der Wind auf ${Math.sin(W.drehen.r)>0?'Ost':'West'}. Stell die Betriebsrichtung rechtzeitig um.`,'info')}
 if(W.schnee)for(const r of['S','N'])W.schnee[r]=Math.min(1,W.schnee[r]+dt/1500*(W.ni||0));
 if(W.schnee&&!W.swarn&&W.schnee.S>.5){W.swarn=1;funk(null,'Bahn S: Schneedecke wird dicht. Schick die Räumfahrzeuge.','warn')}if(W.schnee&&W.schnee.S<.2)W.swarn=0;
 if(W.zelle){const z=W.zelle;z.x+=z.vx*dt;z.z+=z.vz*dt;if(hyp(z.x,z.z)>24e3)W.zelle=null}
 if(W.voegel?.weg&&W.t>W.voegel.flucht+20)W.voegel=null;
 while(W.ereig?.length&&W.ereig[0].t<=W.t){const e=W.ereig.shift();ereignis(e.art)}
 fahren(dt);if(W.rueck&&W.t>W.rueck.t){const p=W.rueck.p;W.rueck=null;if(W.fl.includes(p)){p.ab=false;p.heim=1;p.ph='durch';p.frei={};p.gemeldet=p.pruef=0;p.alt2=1;p.stand=bestStand(p);p.soll=W.t+700;notfall(p,'motor')}}
 for(const p of W.fl){const n=p.not;if(p.halten&&p.ph==='rollaus'&&p.v<.3){p.ph='defekt';p.halten=0;p.sperrT=n?.feu?75:25;W.zu[p.r]={n:'Notfall '+p.id,lang:1,p};funk(p,'stehen auf der Bahn, können nicht weiterrollen','not')}
  if(p.ph==='defekt'&&p.sperrT>0){const fw=W.dienst.filter(f=>f.art==='feuer');for(const f of fw)if(f.ph!=='ran'&&f.ph!=='da'&&!f.heim){f.ph='ran';f.ziel=p;const s=[[-1,0],[1,0],[1,1]][f.i],b=dv(p.k);f.r=p.r;f.P=[[p.x-b.x*(f.i===2?-34:14)+0,p.z+s[0]*(p.T.sp*.5+7)]]}const da=fw.some(f=>f.ph==='da');p.schaum=da?1:0;if(da||!n?.feu||!fw.length)p.sperrT-=dt*(fw.length?istDa('feuer')?1.7:1:.7);if(p.sperrT<=0){p.schaum=0;feuerHeim();bitte(p,'schlepp',n?.feu?'Feuerwehr gibt frei, brauchen den Schlepper':'brauchen den Schlepper')}}
  if(n&&!n.erl&&W.t>n.bis&&!n.zu){n.zu=1;if(n.art==='sprit'&&!p.boden){vorfall(4,`${p.id} musste außerhalb notlanden. Alle Insassen sind wohlauf.`,400,p);p.weg_=1}else vorfall(3,`${n.n}: ${p.id} hat zu lange gewartet`,150,p)}}
 for(const r of['S','N']){const z=W.zu[r];if(z?.p&&!(W.fl.includes(z.p)&&aufBahn(z.p,r)))W.zu[r]=null}
 if(W.feuer&&!W.fl.some(p=>p.not?.feu||p.ph==='defekt')&&W.t>W.feuer.t+40)feuerHeim();gast(dt)}
/* ── Gast: Rettungshubschrauber Adler 1 quert den Platz ── */
function gast(dt){const g=W.gast;if(!g)return;const s=g.s;if(g.ph==='an'){g.z-=s*-1*0;const zz=s>0?-2300:1500,d=zz-g.z;g.v=nah(g.v,Math.min(55,Math.abs(d)*.12),.8,dt);g.z+=Math.sign(d)*g.v*dt;if(Math.abs(d)<30&&!g.gem){g.gem=1;g.t0=W.t;funk({ruf:'Adler eins',id:'ADLER 1'},'erbitten Querflug über den Platz zur Klinik, Patient an Bord','bitte')}}
 if(g.gem&&g.ph==='an'&&W.t-g.t0>150&&!g.mahn){g.mahn=1;punkt(-40,'Adler 1 wartet zu lange')}
 if(g.ph==='quer'){g.v=nah(g.v,62,.5,dt);g.z+=s*g.v*dt;for(const p of W.fl)if(!p.boden&&p.y<420&&hyp(p.x-g.x,p.z-g.z)<520&&!g.nah){g.nah=1;vorfall(3,`${p.id} kommt Adler 1 gefährlich nahe`,150,p)}if(Math.abs(g.z)>9000||s>0&&g.z>3500||s<0&&g.z<-4500){if(!g.ok){g.ok=1;punkt(80,'Adler 1 ist durch');}if(Math.abs(g.z)>7000)W.gast=null}}
 if(g)g.y=nah(g.y,g.ph==='quer'?170:190,.3,dt)}
function gastFrei(){const g=W.gast;if(!g?.gem||g.ph!=='an')return;g.ph='quer';funk({ruf:'Adler eins',id:'ADLER 1'},'Querflug genehmigt','ich');funk({ruf:'Adler eins',id:'ADLER 1'},'queren jetzt, danke','rueck')}
function ereignis(a){const luftig=()=>W.fl.filter(p=>p.ph==='leg'&&!p.not&&!p.ab),wahl=L=>L[W.rnd()*L.length|0];
 if(NOTFALL[a]){const L=luftig().filter(p=>!'fahrwerkrauchsprit'.includes(a)||p.T.kl!=='L');if(!L.length){W.ereig.unshift({t:W.t+15,art:a});return}notfall(wahl(L),a)}
 else if(a==='vogel'){if(W.voegel)return;W.voegel={r:istDa('bahnN')&&W.rnd()<.4?'N':'S',x:(W.rnd()-.5)*1900};funk(null,`Vogelschwarm an Bahn ${bname(W.voegel.r,W.d)}. Der Vogelschutz kann ihn vertreiben.`,'warn')}
 else if(a==='fremd')W.fremdDran=1;else if(a==='rueck')W.wunsch='rueck';
 else if(a==='heli'&&!W.gast){const s=W.rnd()<.5?1:-1;W.gast={id:'ADLER 1',s,x:-250,z:s>0?-9000:9000,y:220,v:55,ph:'an'}}
 else if(a==='slot'){const L=W.fl.filter(p=>p.ab&&p.ph==='gate'&&!p.frist&&p.T.kl!=='L'&&p.soll-W.t>200);if(!L.length){W.ereig.unshift({t:W.t+40,art:a});return}const p=wahl(L);p.frist=Math.max(p.soll,W.t+430)+40;funk(null,`Flugsicherung: ${p.id} nach ${p.ort} muss bis ${uhr(uhrT(p.frist))} in der Luft sein.`,'info')}
 W.ereig.sort((a,b)=>a.t-b.t)}
/* ── Dienst zusammenstellen ── o: bau, min0, dauer, rate (Ankünfte je Stunde), lage, winter, ereignisse, seed ── */
function schicht(o){const L=LAGEN[o.lage||'heiter'];Object.assign(W,neuW(o));for(const k of['buch','nahe','warn','feuer','voegel','fremd','fremdDran','rueck','gast','spaeter','schnee','drehen','ts','wunsch','swarn','ereig','ni','frost'])delete W[k];W.ereig=[];
 const R=W.rnd,zw=(a,b)=>a+(b-a)*R();W.lage=o.lage||'heiter';W.winter=!!(o.winter||L.win);W.sicht=L.si;W.griff=L.g||1;W.ni=L.ni||0;W.frost=W.winter;if(W.winter&&L.ni)W.schnee={S:.1,N:.1};
 const west=o.wind?o.wind<0:R()<.68,wr=w=>(w?4.45:1.35)+zw(-.5,.5);W.wind={r:wr(west),v:zw(...L.wi),boe:L.boe||.3};W.d=west?-1:1;if(o.dreh)W.drehen={t:o.dauer*zw(.35,.55),r:wr(!west),v:Math.max(6.5,W.wind.v)};
 if(L.zelle){const a=zw(0,2*PI);W.zelle={x:-15e3*(R()<.5?1:-1),z:zw(-4500,4500),r:zw(1700,2500)};W.zelle.vx=-Math.sign(W.zelle.x)*zw(7,11);W.zelle.vz=zw(-2,2)}
 // Standplätze verplanen
 const plan={};for(const id in STAND)if(standDa(STAND[id]))plan[id]=[];const frei=(T,a,b)=>{const c=[];for(const id in plan)if(passt(T,STAND[id])&&!plan[id].some(q=>q[0]<b&&q[1]>a))c.push(id);c.sort((x,y)=>(STAND[x].gr==='H')-(STAND[y].gr==='H')||R()-.5);return c[0]};
 const linien=Object.keys(LINIE),wahl=()=>{const hz=istDa('terminal'),fz=istDa('fracht');for(;;){if(R()<(o.klein??.16))return{typ:R()<.72?'s4':'b9',air:null};let s=R()*linien.reduce((a,l)=>a+LINIE[l].w,0);for(const l of linien){s-=LINIE[l].w;if(s<=0){const t=LINIE[l].typ[R()*LINIE[l].typ.length|0],T=TYP[t];if(T.fracht?!fz:T.kl==='H'&&!hz)break;if(o.nurTyp&&!o.nurTyp.includes(t))break;return{typ:t,air:l}}}}};
 // Schon da: startklare Maschinen
 const n0=o.start??Math.round(o.rate*.35);for(let i=0;i<n0;i++){const q=wahl(),T=TYP[q.typ],f=20+i*(1900/Math.max(6,o.rate))*zw(.8,1.2)*.8,id=frei(T,-1,f+260);if(!id)continue;plan[id].push([-1,f+260]);const p=neuFlug({...q,air:q.air,ph:'gate',ab:true});parken(p,id);zielSetzen(p);p.fertig=f;p.soll=f+400;p.eis=W.winter&&W.frost;p.anT=-999}
 const ab=3600/o.rate;let t=o.erst??6,sx=0;while(t<o.dauer-200){const q=wahl(),T=TYP[q.typ],an=t+560,bis=an+T.um[1]+330,id=frei(T,an-60,bis);if(id){plan[id].push([an-60,bis]);W.plan.push({t,...q,stand:id,sd:R()<.5?-1:1,sx:R()<.5?-1:1,ende:0})}t+=ab*zw(.55,1.45)}
 W.plan.sort((a,b)=>a.t-b.t);for(const e of o.ereignisse||[])W.ereig.push({t:e.t??o.dauer*zw(.15,.8),art:e.art});W.ereig.sort((a,b)=>a.t-b.t);return W}
