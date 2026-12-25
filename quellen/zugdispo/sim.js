/* Simulationskern: Strecke, Fahrplan, Zuglauf, Störungen, Prognose. Ohne Anzeige, läuft auch in Node. */
const SIM=(()=>{
/* ---------- Strecke ----------
   Lage y: 0/1 S-Bahn, 3/5 Fernbahn, 4 Mittelgleis, 6 Außengleis, darüber Güterbereich. Blick von München nach Rosenheim: rechts = unten.
   Gleis: [Name, Lage, Nutzlänge (0 = durchgehendes Hauptgleis), Bahnsteig, Anschlüsse links, rechts, Weichengeschwindigkeit]
   '+' oder '-' am Anschluss: nur in dieser Fahrtrichtung (+ nach Rosenheim). */
const F=['FR','FM'],SB=['SG','SM'],FS=[...F,...SB];
const N={
 MOP:{name:'München Ost',km:9.77,rand:1},RING:{name:'Güterring',km:12.1,rand:1},
 MTR:{name:'Trudering',km:14.6,frei:1,g:[['7',-3,740,0,['GR'],F,80],['6',-2,740,0,['GR'],F,80],['5',-1,740,0,['GR'],F,80],['4',0,0,1,[...SB,'FM-','FR-'],SB,60],['3',1,0,1,[...SB,'FM-','FR-'],SB,60],['2',3,0,0,F,F,100],['1',5,0,0,F,F,100]]},
 MHR:{name:'Haar',km:19.95,g:[['4',0,0,1,[...SB,'FR+','FM+'],SB,60],['3',1,0,1,[...SB,'FR+','FM+'],SB,60],['2',3,0,0,F,F,100],['1',5,0,0,F,F,100],['5',6,685,0,F,F,60]]},
 MZO:{name:'Zorneding',km:27.91,g:[['207',-1,220,1,SB,SB,60],['205',0,0,1,[...SB,'FR+','FM+'],[...SB,'FM-','FR-'],60],['204',1,0,1,[...SB,'FR+','FM+'],[...SB,'FM-','FR-'],60],['203',3,0,0,F,F,100],['202',4,660,0,F,F,60],['201',5,0,0,F,F,100]]},
 MKO:{name:'Kirchseeon',km:32.5,g:[['101',0,0,1,SB,SB,60],['102',1,0,1,SB,SB,60],['103',3,0,0,F,F,100],['104',4,732,0,F,F,80],['105',5,0,0,F,F,100]]},
 MGB:{name:'Grafing Bahnhof',km:37.61,g:[['1',0,0,1,SB,['E',...F],60],['2',1,0,1,SB,['E',...F],60],['3',3,0,1,FS,F,80],['4',4,684,1,FS,F,60],['5',5,0,1,FS,F,80],['6',6,651,1,FS,F,60]]},
 MAG:{name:'Aßling',km:45.04,g:[['1',3,0,1,F,F,80],['2',5,0,0,F,F,80],['3',6,549,1,['FR'],['FR'],60]]},
 MOM:{name:'Ostermünchen',km:51.6,g:[['1',3,0,1,['FM'],['FM'],80],['2',4,759,0,F,F,80],['3',5,0,1,['FR'],['FR'],80]]},
 MGK:{name:'Großkarolinenfeld',km:59.04,g:[['1',3,0,1,F,F,80],['2',5,0,1,F,F,80]]},
 MRO:{name:'Rosenheim',km:64.87,frei:1,g:[1,2,3,4,5,6,7,8].map(n=>[''+n,n-1,n===8?703:n===7?600:0,n<8?1:0,F,['AM','AR','KM','KR'],80])},
 MEG:{name:'Ebersberg',km:40.6,rand:1,neben:1},SAL:{name:'Salzburg',km:68,rand:1},KUF:{name:'Kufstein',km:68,rand:1}};
for(const k in N){N[k].k=k;if(N[k].g)N[k].g=N[k].g.map(([n,y,l,b,L,R,v])=>({n,y,l,b,L,R,v,yr:k==='MTR'&&y<0?2.6:y}))}
const KETTE=['MOP','MTR','MHR','MZO','MKO','MGB','MAG','MOM','MGK','MRO'];
/* Abschnitte: Gleis g zwischen a (links) und b (rechts), d = Regelrichtung (0 = beide) */
const E={},K=(a,b,g,d,y,v,hp=[])=>{E[g+'_'+a]={id:g+'_'+a,a,b,g,d,y,v,L:Math.round(Math.abs(N[b].km-N[a].km)*1000),hp}};
const HP={MTR:[17.2],MHR:[22.35,24.15],MZO:[30.2]};
KETTE.slice(0,-1).forEach((a,i)=>{const b=KETTE[i+1];K(a,b,'FM',-1,3,160);K(a,b,'FR',1,5,160);if(i<5){K(a,b,'SM',-1,0,120,HP[a]);K(a,b,'SG',1,1,120,HP[a])}});
K('RING','MTR','GR',0,-2,80);K('MGB','MEG','E',0,-1,80);K('MRO','SAL','AM',-1,1,120);K('MRO','SAL','AR',1,2,120);K('MRO','KUF','KM',-1,5,120);K('MRO','KUF','KR',1,6,120);
const zw={};for(const e of Object.values(E))(zw[e.a+e.b]=zw[e.a+e.b]||[]).push(e),(zw[e.b+e.a]=zw[e.b+e.a]||[]).push(e);
const gl=(k,n)=>N[k].g&&N[k].g.find(g=>g.n===n);
const nebenan=id=>{const e=E[id],p={FR:'FM',FM:'FR',SG:'SM',SM:'SG'}[e.g];return p&&E[p+'_'+e.a]};
const gname=id=>{const e=E[id],s=N[e.a].name+'–'+N[e.b].name;return({FR:'Fernbahngleis Richtung Rosenheim',FM:'Fernbahngleis Richtung München',SG:'S-Bahn-Gleis Richtung Grafing',SM:'S-Bahn-Gleis Richtung München'}[e.g]||'Gleis')+' '+s};
const kurz=g=>({FR:'Fernbahn Ri. Rosenheim',FM:'Fernbahn Ri. München',SG:'S-Bahn Ri. Grafing',SM:'S-Bahn Ri. München'}[g]||'Streckengleis');
const EIN=1300,WZ=500;

/* ---------- Züge ---------- */
const ART={RJX:{k:'F',v:200,l:205,a:.4,b:.55},EC:{k:'F',v:160,l:290,a:.3,b:.5},RE:{k:'R',v:160,l:215,a:.55,b:.65},RB:{k:'R',v:160,l:150,a:.6,b:.65},S:{k:'S',v:120,l:140,a:.75,b:.75},G:{k:'G',v:100,l:600,a:.12,b:.28}};
const GEW={F:3,R:2,S:2,G:1},KAT={F:'Fernverkehr',R:'Regionalverkehr',S:'S-Bahn',G:'Güterverkehr'};
const rnd=S=>{S.z=(S.z*1664525+1013904223)>>>0;return S.z/4294967296};
const zf=(S,a,b)=>a+(b-a)*rnd(S);
const byId=(S,id)=>S.tr.find(t=>t.id===id);
const uhr=(s,sek)=>{s=Math.round(s);const p=n=>String(n).padStart(2,'0'),h=Math.floor(s/3600)%24;return p(h)+':'+p(Math.floor(s/60)%60)+(sek?':'+p(s%60):'')};

/* ---------- Fahrweg ---------- */
const darf=(l,g,d)=>l.includes(g)||l.includes(g+(d>0?'+':'-'));
const zuBei=(S,e,at)=>S.zu.find(z=>z.e.includes(e)&&at>=z.von&&at<z.bis);
function kosteE(S,t,i,e,at){const d=t.d[i]||{};if(d.fe&&d.fe!==e.id&&!t.ek[i])return 9000;let c=0;const fest=d.fe===e.id;
 if(zuBei(S,e.id,at))c+=2500;
 if(e.d&&e.d!==t.dir)c+=fest?1:S.gwb[e.id]?6:3000;
 const s=e.g[0]==='S';if(e.g[0]==='F'||s)if(s!==(t.k==='S'))c+=fest?1:S.ums[e.a]?(s?9:14):3000;
 return c}
function kosteG(S,t,i,g){const k=t.n[i],d=t.d[i]||{},p=t.pl[i];let c=0;if(d.ft&&d.ft!==g.n)c+=9000;if(p.tr!==g.n)c+=g.l?3:2;
 if(S.ws[k+':'+g.n]>S.now)c+=5000;if(t.av[i]&&t.av[i].includes(g.n))c+=t.avx===i?2400:300;
 if(p.h&&p.vk&&!d.aus&&!g.b)c+=400;
 const o=S.rs['t:'+k+':'+g.n];if(o&&o!==t.id){const x=byId(S,o),j=x?x.n.indexOf(k):-1;if(j>=0&&x.d[j]&&x.d[j].wf&&x.d[j].wf.includes(t.id))c+=80}
 if(d.wf&&d.wf.length||d.bis>S.now){if(t.l>(g.l||9e3))c+=1500;if(!g.l&&d.wf&&d.wf.some(w=>{const x=byId(S,w);return x&&x.dir===t.dir}))c+=40}
 if(!g.l&&(g.y===3||g.y===5)&&k!=='MRO'&&(g.y===3)!==(t.dir<0))c+=2;return c}
function weg(S,t){ // günstigster Weg vom letzten festen Punkt bis zum Ende
 const m=t.n.length,v=Math.max(0,t.ld||0);let i0=0;while(i0<m-1&&t.ek[i0]&&t.tk[i0+1])i0++;
 let st={[t.tk[i0]||'-']:{c:0,p:null}};const lay=[st];
 for(let i=i0;i<m-1;i++){const a=t.n[i],b=t.n[i+1],nx={},at=Math.max(S.now,t.pl[i].dp+v),es=t.ek[i]?[E[t.ek[i]]]:zw[a+b],gb=N[b].rand?[{n:'-'}]:N[b].g,ce=es.map(e=>kosteE(S,t,i,e,at)),cg=gb.map(g=>g.y===undefined?0:t.tk[i+1]?(g.n===t.tk[i+1]?0:1e6):kosteG(S,t,i+1,g));
  for(const tn in st){const ga=gl(a,tn),s0=st[tn];es.forEach((e,ei)=>{if(ga&&!darf(t.dir>0?ga.R:ga.L,e.g,t.dir))return;
   gb.forEach((g,gi)=>{if(g.y!==undefined&&!darf(t.dir>0?g.L:g.R,e.g,t.dir))return;const c=s0.c+ce[ei]+cg[gi]+(g.y!==undefined&&Math.abs(g.y-e.y)>.1?.4:0);if(!nx[g.n]||c<nx[g.n].c)nx[g.n]={c,p:tn,e:e.id}})})}
  st=nx;lay.push(st)}
 const rt=t.rt&&t.rt.length===m?t.rt:Array.from({length:m},()=>({}));let b=null;for(const k in st)if(!b||st[k].c<st[b].c)b=k;if(b===null)return false;
 for(let i=m-1;i>i0;i--){const x=lay[i-i0][b];rt[i].tr=b;rt[i-1].e=x.e;b=x.p}
 rt[i0].tr=t.tk[i0]||'-';t.rt=rt;t.rv=S.ver;t.rz=S.now;t.rc=lay[m-1-i0][rt[m-1].tr].c;return true}
const frisch=(S,t)=>{if(!t.rt||t.rv!==S.ver||S.now-t.rz>90)weg(S,t)};

/* ---------- Belegung ---------- */
const nx=(S,t,why)=>{t.why=why;return false};
function hals(S,ns,lo,hi,id){const a=S.th[ns];return a&&a.find(x=>x.id!==id&&x.lo<=hi&&x.hi>=lo)}
const spanne=(a,b)=>[Math.min(a,b),Math.max(a,b)];
function fertigGewartet(S,t,i,o){const x=byId(S,o);if(!x||x.fin)return true;const j=x.n.indexOf(t.n[i]);if(j<0)return true;
 return x.dir===t.dir?!!x.ab[j]||j===x.n.length-1&&!!x.an[j]:!!x.an[j]}
const loswann=(t,i)=>{const p=t.pl[i],d=t.d[i]||{};if(!p.h||d.aus||t.ohne&&t.ohne[i])return 0;return Math.max((t.st[i]||1e12)+p.h,p.vk?p.dp:0)};
function bloecke(e,dir){const gegen=e.d&&e.d!==dir,len=e.L-EIN,n=Math.max(1,Math.round(len/(gegen?4000:2600)));return{n,len}}
function ext(S,t){const i=t.ri,m=t.n.length;if(i>=m-1)return nx(S,t,{k:'ende'});
 const a=t.n[i],b=t.n[i+1],s0=t.S[i];
 if(t.rk===0){const d=t.d[i];
  if(d){if(d.wf){d.wf=d.wf.filter(o=>!fertigGewartet(S,t,i,o));if(d.wf.length)return nx(S,t,{k:'wf',by:d.wf[0]})}if(d.bis>S.now)return nx(S,t,{k:'bis'})}
  if(t.pl[i].h&&!(d&&d.aus)&&!(t.ohne&&t.ohne[i])&&S.now<loswann(t,i))return nx(S,t,{k:'halt'});
  if(t.tot>S.now)return nx(S,t,{k:'tot'});
  frisch(S,t);let r=t.rt[i],e=E[r.e];if(!e)return nx(S,t,{k:'sperr'});
  const z=zuBei(S,e.id,S.now);if(z)return nx(S,t,{k:'sperr',z:z.id});
  if(e.d&&e.d!==t.dir&&!S.gwb[e.id]&&!(d&&d.fe===e.id))return nx(S,t,{k:'sperr'});
  if((e.g[0]==='S')!==(t.k==='S')&&(e.g[0]==='S'||e.g[0]==='F')&&!S.ums[e.a]&&!(d&&d.fe===e.id))return nx(S,t,{k:'sperr'});
  const lk=S.lk[e.id];if(lk&&lk.ids.length&&lk.d!==t.dir)return nx(S,t,{k:'gegen',by:lk.ids[0]});
  // Zielgleis durch einen Gegenzug belegt, der hier heraus will?
  if(!N[b].rand){const o=S.rs['t:'+b+':'+t.rt[i+1].tr];if(o&&o!==t.id){const x=byId(S,o);if(x&&x.dir!==t.dir){const j=x.n.indexOf(b);frisch(S,x);if(j>=0&&x.rt[j].e===e.id&&!x.ab[j]){const alt=t.rt[i+1].tr,rc=t.rc;t.av[i+1]=N[b].g.filter(g=>{const q=S.rs['t:'+b+':'+g.n];return q&&q!==t.id}).map(g=>g.n);weg(S,t);if(t.rc>rc+2000||t.rt[i+1].tr===alt||t.rt[i].e!==e.id||S.rs['t:'+b+':'+t.rt[i+1].tr]){t.av[i+1]=[];weg(S,t);return nx(S,t,{k:'gegen',by:o})}}}}}
  const B=bloecke(e,t.dir),key='b:'+e.id+':0',o=S.rs[key];if(o&&o!==t.id)return nx(S,t,{k:'folge',by:o});
  if(S.si[e.id]>S.now&&!(e.d&&e.d!==t.dir)){if(t.v>.5||t.auth-t.s>5)return nx(S,t,{k:'signal'});if(!t.bef||t.bef.e!==e.id)t.bef={e:e.id,z:S.now+130};if(S.now<t.bef.z)return nx(S,t,{k:'signal'})}
  let vw=160;const g=gl(a,t.tk[i]);if(g){const y=t.dir>0?g.yr:g.y,[lo,hi]=spanne(y,e.y),ns=a+(t.dir>0?'R':'L'),h=hals(S,ns,lo,hi,t.id);if(h)return nx(S,t,{k:'weiche',by:h.id});
   (S.th[ns]=S.th[ns]||[]).push({id:t.id,lo,hi});if(Math.abs(g.y-e.y)>.1)vw=g.v;t.sg.push([s0,s0+WZ,vw,'h',ns])}
  S.rs[key]=t.id;if(!lk||!lk.ids.length)S.lk[e.id]={d:t.dir,ids:[t.id]};else lk.ids.push(t.id);
  t.ek[i]=e.id;t.ab[i]=S.now;t.rq=0;t.bn=B.n;t.bl=B.len/B.n;
  const ve=ev(S,e,t);t.sg.push([s0,s0+t.bl,t.bef&&t.bef.e===e.id?11.1*3.6:ve,'b',key,B.n===1?e.id:0]);t.auth=s0+t.bl;t.rk=1;t.why=null;return true}
 const e=E[t.ek[i]];
 if(t.rk<t.bn){const key='b:'+e.id+':'+t.rk,o=S.rs[key];if(o&&o!==t.id)return nx(S,t,{k:'folge',by:o});S.rs[key]=t.id;t.sg.push([t.auth,t.auth+t.bl,ev(S,e,t),'b',key,t.rk===t.bn-1?e.id:0]);t.auth+=t.bl;t.rk++;t.why=null;return true}
 // Einfahrt
 const s1=t.S[i+1];if(N[b].rand){t.sg.push([t.auth,s1,120,'n']);t.auth=s1;t.ri++;t.rk=0;t.why=null;return true}
 frisch(S,t);let tr=t.rt[i+1].tr,key='t:'+b+':'+tr,o=S.rs[key];
 if(o&&o!==t.id){const x=byId(S,o);if((N[b].frei||x&&x.dir!==t.dir&&x.v<1)&&!(t.d[i+1]&&t.d[i+1].ft)){const av=N[b].g.filter(g=>{const q=S.rs['t:'+b+':'+g.n];return q&&q!==t.id}).map(g=>g.n);t.av[i+1]=av;if(x&&x.dir!==t.dir)t.avx=i+1;const rc=t.rc;weg(S,t);if(t.rc>rc+2000){t.av[i+1]=[];weg(S,t)}tr=t.rt[i+1].tr;key='t:'+b+':'+tr;o=S.rs[key]}
  if(o&&o!==t.id&&x&&x.v<1&&t.d[i+1]&&t.d[i+1].plan&&t.d[i+1].wf.length&&!t.d[i+1].ft){t.d[i+1].wf=[];t.pl[i+1].tr=regel(b,t.dir,t.art);weg(S,t);meld(S,`Überholgleis in ${N[b].name} ist belegt. ${zn(t)} fährt ohne Halt durch.`,'w');tr=t.rt[i+1].tr;key='t:'+b+':'+tr;o=S.rs[key]}
  if(o&&o!==t.id)return nx(S,t,{k:x&&x.dir!==t.dir?'gegen':'gleis',by:o})}
 if(S.ws[b+':'+tr]>S.now)return nx(S,t,{k:'stoer'});
 if(!N[b].rand&&t.rt[i+1].e){const f=kosteE(S,t,i+1,E[t.rt[i+1].e],S.now)%2500;if(f>=500&&f<2000&&!zuBei(S,t.rt[i+1].e,S.now)&&N[b].g.some(g=>g.n!==tr&&(S.ws[b+':'+g.n]>S.now||t.av[i+1]&&t.av[i+1].includes(g.n))))return nx(S,t,{k:'stoer'})}
 if(!N[b].frei){const q=t.rt[i+1].e,p=q&&nebenan(q);if(p&&(S.gwb[q]||S.gwb[p.id])&&[0,1500].some(v=>zuBei(S,q,S.now+v)||zuBei(S,p.id,S.now+v))){ // vor eingleisigem Abschnitt ein Gleis für den Gegenzug freihalten
  const g2=E[S.gwb[q]?q:p.id].g,rest=N[b].g.filter(g=>g.n!==tr&&darf(t.dir>0?g.R:g.L,g2,-t.dir)&&(t.dir>0?g.L:g.R).some(z=>'FRFM'.includes(z.slice(0,2)))),fr=rest.filter(g=>{const o=S.rs['t:'+b+':'+g.n];return!o||byId(S,o)&&byId(S,o).dir!==t.dir});if(!fr.length){const o=S.rs['t:'+b+':'+(rest[0]||{}).n];return nx(S,t,{k:'gleis',by:o})}}}
 const g=gl(b,tr),y=t.dir<0?g.yr:g.y,[lo,hi]=spanne(y,e.y),ns=b+(t.dir>0?'L':'R'),h=hals(S,ns,lo,hi,t.id);if(h)return nx(S,t,{k:'weiche',by:h.id});
 (S.th[ns]=S.th[ns]||[]).push({id:t.id,lo,hi});S.rs[key]=t.id;const ab=Math.abs(g.y-e.y)>.1,vw=ab||g.l?g.v:160,vm=b==='MRO'?80:160;
 t.sg.push([t.auth,t.auth+WZ,Math.min(vw,vm),'h',ns],[t.auth+WZ,s1,Math.min(vw,vm),'b',key]);t.tk[i+1]=tr;t.auth=s1;t.ri++;t.rk=0;t.why=null;
 const p=t.pl[i+1];if(p.h&&p.vk&&!g.b&&!(t.d[i+1]&&t.d[i+1].aus)){(t.ohne=t.ohne||{})[i+1]=1;S.stat.aus++;if(!S.prog)meld(S,`${zn(t)} hält nicht in ${N[b].name}: Gleis ${tr} hat keinen Bahnsteig.`,'w')}
 return true}
const ev=(S,e,t)=>Math.min(e.v,S.la[e.id]?S.la[e.id].v:999,e.d&&e.d!==t.dir?120:999);
function gib(S,t,s){const id=t.id;if(s[3]==='h'){const a=S.th[s[4]],i=a?a.findIndex(x=>x.id===id):-1;if(i>=0)a.splice(i,1)}else if(s[3]==='b'){if(S.rs[s[4]]===id)delete S.rs[s[4]];if(s[5]){const l=S.lk[s[5]];if(l)l.ids=l.ids.filter(x=>x!==id)}}}
const zn=t=>t.g+' '+t.nr;

/* ---------- Bewegung ---------- */
function lauf(S,t,dt){
 for(let q=0;q<12&&t.auth-t.s<t.v*t.v/(2*t.b)+t.v*25+150;q++)if(!ext(S,t))break;
 let vm=Math.min(t.vm,t.vx||999)/3.6;const h=t.s-t.l;let frei=vm;
 for(const s of t.sg){const v=s[2]/3.6;if(s[0]<=t.s){if(s[1]>h&&v<vm)vm=v}else if(v<vm)vm=Math.min(vm,Math.sqrt(v*v+2*t.b*(s[0]-t.s)))}
 const d=t.auth-t.s;let ziel=d;
 if(t.hp){const x=t.hp[t.hi];if(x!==undefined){if(t.s>x+5||E[t.ek[t.ci]]&&E[t.ek[t.ci]].g[0]!=='S'&&t.s>x-1500)t.hi++;else if(x-t.s<d){ziel=x-t.s;if(ziel<3){if(!t.hw)t.hw=S.now+26;if(S.now>=t.hw){t.hi++;t.hw=0;ziel=d}}}}}
 const vz=Math.sqrt(2*t.b*Math.max(0,ziel)),geb=vz<vm&&ziel===d&&t.why&&t.why.k!=='halt'&&t.why.k!=='ende';
 let v=Math.min(t.v+t.a*dt,vm,vz);if(t.tot>S.now)v=Math.max(0,t.v-t.b*dt);else if(ziel>1&&v<2.5)v=Math.min(2.5,ziel/dt);
 if(ziel<=1){v=0;t.s+=Math.max(0,ziel)}else{const w=(v+t.v)/2*dt;if(w>=ziel){t.s+=ziel;v=0}else t.s+=w}t.v=v;
 if(geb&&!t.rq&&t.rk===0)t.rq=S.now;
 if(S.prog&&geb&&v<frei*.7&&t.why.by){const w=t.why,q=w.k+'|'+w.by,k=t.kf[q]=t.kf[q]||{k:w.k,by:w.by,t:S.now,i:t.ri,sek:0};k.sek+=dt;k.bis=S.now}
 else if(S.prog&&geb&&t.why.k==='sperr'){const k=t.kf.sperr=t.kf.sperr||{k:'sperr',t:S.now,i:t.ri,sek:0};k.sek+=dt;k.bis=S.now}
 // Betriebsstellen
 const m=t.n.length;while(t.ci<m-1&&t.s>=t.S[t.ci+1]-2){t.ci++;t.an[t.ci]=S.now;t.ld=S.now-t.pl[t.ci].an;if(S.prog)continue;if(t.wfz)t.wfz=0}
 if(t.v<.5&&t.s>=t.S[t.ci]-2&&t.s<=t.S[t.ci]+2&&!t.st[t.ci])t.st[t.ci]=S.now;
 if(t.s>t.S[t.ci]+30&&!t.wg[t.ci]){t.wg[t.ci]=S.now;t.ld=t.pl[t.ci].h?S.now-t.pl[t.ci].dp:t.ld}
 const hi=t.s-t.l;while(t.sg.length&&t.sg.some(s=>s[1]<=hi)){const j=t.sg.findIndex(s=>s[1]<=hi);gib(S,t,t.sg[j]);t.sg.splice(j,1)}
 if(t.ci===m-1&&(N[t.n[m-1]].rand||t.st[m-1]&&S.now>=t.st[m-1]+60))ende(S,t)}
const los=(S,t)=>{t.sg.forEach(s=>gib(S,t,s));t.sg=[]};
function ende(S,t){t.fin=S.now;los(S,t);const l=t.n.length-1,d=t.an[l]-t.pl[l].an,z=Math.max(0,d)-Math.max(0,t.e0||0);t.de=d;
 const w=S.stat;w.n++;w.k[t.k][0]++;if(d<360){w.pt++;w.k[t.k][1]++}w.zus+=z;if(z>0)w.k[t.k][2]+=z;
 const f=t.folgt&&byId(S,t.folgt);if(f){f.t0=S.now;f.on=1;f.tk[0]=t.tk[l];S.rs['t:'+f.n[0]+':'+f.tk[0]]=f.id;f.sg.push([-700,0,60,'b','t:'+f.n[0]+':'+f.tk[0]]);f.st[0]=S.now;f.an[0]=S.now;f.e0=Math.max(0,S.now+240-f.pl[0].dp)}}
const spaet=(S,t)=>{if(t.fin)return t.de;const i=t.ci,p=t.pl[i];if(!t.on)return Math.max(t.vis?t.ad:0,S.now-p.dp);let x=t.ld||0;if(!t.wg[i])x=Math.max(p.h||i===0?S.now-p.dp:x,Math.min(x,p.h?Math.max(0,S.now-p.dp):x));else if(i<t.n.length-1)x=Math.max(x,S.now-t.pl[i+1].an);return x};

function schritt(S,dt){S.now+=dt;const a=[];for(const t of S.tr)if(!t.fin&&S.now>=t.t0)a.push(t);
 for(const t of a)if(!t.on){t.on=1;t.rq=t.t0;t.e0=Math.max(0,t.t0-t.pl[0].dp);t.an[0]=S.now}
 a.sort((x,y)=>(x.rq||9e9)-(y.rq||9e9)||(x.t0-y.t0));for(const t of a)lauf(S,t,dt)}

/* ---------- Fahrplan ---------- */
const LZ={};
function neuZug(o){const A=ART[o.art],n=o.n,dir=N[n[0]].km<N[n[n.length-1]].km?1:-1,S=[0];for(let i=1;i<n.length;i++)S.push(S[i-1]+zw[n[i-1]+n[i]][0].L);
 const t={id:o.id,g:o.g||o.art,nr:o.nr,art:o.art,k:A.k,vm:o.v||A.v,l:o.l||A.l,a:A.a,b:A.b,dir,n,S,von:o.von,nach:o.nach,pl:[],d:{},av:{},tk:{},ek:{},an:{},ab:{},wg:{},st:{},sg:[],kf:{},s:0,v:0,auth:0,ri:0,rk:0,ci:0,ld:0,t0:0,ad:0,rq:0,tot:0};
 if(A.k==='S'){t.hp=[];t.hi=0;for(let i=0;i<n.length-1;i++){const e=zw[n[i]+n[i+1]].find(x=>x.g[0]==='S');if(e)[...e.hp].sort((x,y)=>dir*(x-y)).forEach(k=>t.hp.push(S[i]+Math.abs(k-N[n[i]].km)*1000))}}
 return t}
const regel=(k,dir,art,nach)=>k==='MRO'?(art==='G'?(dir>0?'8':'7'):nach==='SAL'?(dir>0?'3':'2'):dir>0?'6':'5'):ART[art].k==='S'?({MTR:['3','4'],MHR:['3','4'],MZO:['204','205'],MKO:['102','101'],MGB:['2','1']}[k][dir>0?0:1]):k==='MTR'&&art==='G'?(dir>0?'5':'6'):{MTR:['1','2'],MHR:['1','2'],MZO:['201','203'],MKO:['105','103'],MGB:['5','3'],MAG:[art==='RB'?'3':'2','1'],MOM:['3','1'],MGK:['2','1']}[k][dir>0?0:1];
const leer=()=>({now:0,ver:1,tr:[],rs:{},th:{},lk:{},zu:[],gwb:{},ums:{},ws:{},si:{},la:{},stat:nullStat(),ms:[],lg:[],z:1});
const nullStat=()=>({n:0,pt:0,zus:0,aus:0,uh:0,akt:0,k:{F:[0,0,0],R:[0,0,0],S:[0,0,0],G:[0,0,0]}});
function laufzeit(o,halt){ // freie Fahrt messen, je Muster nur einmal
 const key=[o.art,o.v||0,o.art==='G'?600:o.l||0,o.n.join(),JSON.stringify(halt)].join('|');if(LZ[key])return LZ[key];
 const S=leer(),t=neuZug({...o,id:'x',l:o.art==='G'?600:o.l});S.prog=1;S.tr=[t];const aussen=[o.n[0],o.n[o.n.length-1]],grenz=aussen.find(k=>k==='SAL'||k==='KUF');
 t.pl=o.n.map(k=>({an:0,dp:0,h:halt[k]||0,vk:0,tr:N[k].rand?'-':regel(k,t.dir,o.art,grenz)}));if(!N[o.n[0]].rand){t.tk[0]=t.pl[0].tr;t.on=1;t.st[0]=0;t.pl[0].h=0}
 while(!t.fin&&S.now<9000)schritt(S,2);const m=o.n.length;const r=o.n.map((k,i)=>({an:t.an[i]||0,ab:t.wg[i]||t.an[i]||0}));r[0].an=r[0].ab=0;return LZ[key]=r}
function einplanen(S,o,t0,halt={}){const t=neuZug({...o,id:'z'+(++S.nid)}),r=laufzeit(o,halt),gr=o.n.find(k=>k==='SAL'||k==='KUF');let z=0;
 t.pl=o.n.map((k,i)=>{if(i){z+=(r[i].an-r[i-1].ab)*1.06}const an=t0+z,h=halt[k]||0;if(i&&h)z+=h;return{an:Math.round(an),dp:Math.round(t0+z),h,vk:h&&o.art!=='G'?1:0,tr:N[k].rand?'-':o.gl&&o.gl[k]||regel(k,t.dir,o.art,gr)}});
 t.t0=t0;S.tr.push(t);return t}
const OST=['MOP','MTR','MHR','MZO','MKO','MGB','MAG','MOM','MGK','MRO'],GO=['RING',...OST.slice(1)],um=a=>[...a].reverse();
const M1=60,verspaet=S=>{if(!S.o.st)return rnd(S)<.4?zf(S,20,200):0;const q=rnd(S)/[0,.6,1,1.8][S.o.st];return q<.1?zf(S,900,2700):q<.28?zf(S,300,900):q<.6?zf(S,40,280):0};
function stunde(S,h){const z=h*3600,vk=S.o.vk,sp=vk===2||vk===1&&((h%24>=6&&h%24<9)||(h%24>=15&&h%24<19)),p=[],ger=h%2===0;
 const ein=(o,min,halt,d=1)=>{const t=einplanen(S,o,z+min*60,halt);t.ad=Math.round(d*verspaet(S));t.t0+=t.ad;p.push(t);return t};
 // nach Rosenheim
 ein({art:'RE',nr:79000+h*4+1,g:'RE 5',n:[...OST,'SAL'],von:'München Hbf',nach:'Salzburg Hbf'},4,{MRO:120});
 ein({art:'RB',nr:79300+h*4+1,g:'RB 54',n:[...OST,'KUF'],von:'München Hbf',nach:'Kufstein'},50,{MGB:60,MAG:45,MOM:45,MGK:45,MRO:150});
 if(vk||ger)ein({art:'RJX',nr:ger?60+h:260+h,g:ger?'RJX':'EC',n:[...OST,'SAL'],von:'München Hbf',nach:ger?'Wien Hbf':'Klagenfurt Hbf'},26,{MRO:120},1.2);
 if(h%2===1||sp)ein({art:'EC',nr:80+h,n:[...OST,'KUF'],von:'München Hbf',nach:h%4===1?'Verona':'Bologna'},42,{MRO:120});
 // nach München: Ankunft in München Ost gespiegelt
 const west=(o,anMin,halt,d)=>{const r=laufzeit(o,halt),n=r.length;let q=0;for(let i=1;i<n;i++)q+=(r[i].an-r[i-1].ab)*1.06+(i<n-1?halt[o.n[i]]||0:0);return ein(o,anMin-q/60,halt,d)};
 west({art:'RE',nr:79000+h*4+2,g:'RE 5',n:['SAL',...um(OST)],von:'Salzburg Hbf',nach:'München Hbf'},56,{MRO:120});
 west({art:'RB',nr:79300+h*4+2,g:'RB 54',n:['KUF',...um(OST)],von:'Kufstein',nach:'München Hbf'},71,{MGB:60,MAG:45,MOM:45,MGK:45,MRO:150});
 if(vk||ger)west({art:'RJX',nr:ger?61+h:261+h,g:ger?'RJX':'EC',n:['SAL',...um(OST)],von:ger?'Budapest':'Klagenfurt Hbf',nach:'München Hbf'},34,{MRO:120},1.3);
 if(h%2===0||sp)west({art:'EC',nr:180+h,n:['KUF',...um(OST)],von:'Verona',nach:'München Hbf'},18+60,{MRO:120},1.4);
 // S-Bahn
 const sh={MTR:30,MHR:30,MZO:30,MKO:30,MGB:60},so=OST.slice(0,6);
 for(let m=8;m<60;m+=20){ein({art:'S',g:'S 6',nr:6000+h*20+m/4|1,n:[...so,'MEG'],von:'München',nach:'Ebersberg'},m,sh,.35);ein({art:'S',g:'S 6',nr:6000+h*20+m/4&~1,n:['MEG',...um(so)],von:'Ebersberg',nach:'München'},m-6,sh,.35)}
 if(sp)for(let m=18;m<60;m+=20){const kn=so.slice(0,4),a=ein({art:'S',g:'S 4',nr:4000+h*20+m/4|1,n:kn,von:'München',nach:'Zorneding',gl:{MZO:'207'}},m,{MTR:30,MHR:30},.35);
  const b=einplanen(S,{art:'S',g:'S 4',nr:4000+h*20+m/4&~1,n:um(kn),von:'Zorneding',nach:'München',gl:{MZO:'207'}},a.pl[3].an+420,{MTR:30,MHR:30});b.pl[0].h=240;b.pl[0].vk=1;b.t0=1e12;a.folgt=b.id}
 return p}
const UEB={MHR:685,MZO:660,MKO:732,MGB:684,MAG:549,MOM:759};
function gueter(S,h){const Z=S.o.gz;for(let k=0;k<Z*2;k++){const dir=k%2?-1:1,sued=rnd(S)<.62,l=Math.round(zf(S,42,69))*10,v=rnd(S)<.8?100:90,o={art:'G',g:rnd(S)<.75?'DGS':'EZ',nr:41000+Math.floor(rnd(S)*8900),l,v,n:dir>0?[...GO,sued?'KUF':'SAL']:[sued?'KUF':'SAL',...um(GO)],von:dir>0?'München Nord':sued?'Verona Q. E.':'Salzburg Gnigl',nach:dir>0?(sued?'Brenner':'Wien Zvbf'):'München Nord'};
  const t=einplanen(S,o,h*3600+((k>>1)*60/Z+zf(S,8,8+44/Z))*60);
  // planmäßige Überholungen: vor jedem schnelleren Zug ausweichen
  const m=t.n.length,Q=t.n.map((x,i)=>i).filter(i=>!S.o.bl.some(b=>t.n[i]===b.a||t.n[i]===E['FR_'+b.a].b)&&UEB[t.n[i]]>=l&&(t.n[i]!=='MAG'||dir>0));
  const schieb=(i,d)=>{for(let j=i;j<m;j++){if(j>i)t.pl[j].an+=d;t.pl[j].dp+=d}};
  for(let q=0;q<Q.length;q++){const i=Q[q],j=q<Q.length-1?Q[q+1]:t.n.indexOf('MRO')>i?t.n.indexOf('MRO'):t.n.indexOf('MTR');for(let r=0;r<4;r++){
   const f=S.tr.filter(x=>x!==t&&x.dir===dir&&(x.k==='F'||x.k==='R')&&!(t.d[i]&&t.d[i].wf.includes(x.id))).map(x=>({x,a:x.n.indexOf(t.n[i]),b:x.n.indexOf(t.n[j])})).filter(c=>c.a>=0&&c.b>=0&&c.x.pl[c.a].dp>t.pl[i].dp-150&&c.x.pl[c.b].an<t.pl[j].an+200).sort((c,e)=>c.x.pl[c.a].dp-e.x.pl[e.a].dp)[0];
   const bel=S.gs.some(g=>g.n===t.n[i]&&g.von<t.pl[i].an+900&&g.bis>t.pl[i].an-300);
   if(!f||bel&&!t.d[i])break;const neu=f.x.pl[f.a].dp+110;if(!t.d[i]){t.d[i]={wf:[],plan:1};schieb(i,90);t.pl[i].an+=60}
   t.d[i].wf.push(f.x.id);schieb(i,Math.max(0,neu-t.pl[i].dp));t.pl[i].tr={MHR:'5',MZO:'202',MKO:'104',MGB:dir>0?(l<=651?'6':'4'):'4',MAG:'3',MOM:'2'}[t.n[i]]}
   if(t.d[i])S.gs.push({n:t.n[i],von:t.pl[i].an,bis:t.pl[i].dp})}
  t.ad=Math.round(rnd(S)<.2?-zf(S,60,400):verspaet(S)*1.6);t.t0=t.pl[0].dp+t.ad}}
function nachschub(S){const h=Math.floor(S.now/3600);while(S.gh<=h+2){stunde(S,S.gh);if(S.gh>S.gs0)gueter(S,S.gh-1);S.gh++}
 S.tr=S.tr.filter(t=>!t.fin||S.now-t.fin<1500);S.gs=S.gs.filter(g=>g.bis>S.now-3600)}

/* ---------- Spielbeginn ---------- */
const OPT={vk:['gering','mittel','stark'],st:['keine','gering','mittel','Chaos'],bn:['keine','eine','zwei']};
const BAU={MZO:'Zorneding–Kirchseeon',MGB:'Grafing–Aßling',MAG:'Aßling–Ostermünchen',MOM:'Ostermünchen–Großkarolinenfeld',MGK:'Großkarolinenfeld–Rosenheim'};
function neu(o){const S=leer();S.o={vk:1,st:1,bn:0,h:8,bau:'',bg:'',...o};const O=S.o;S.z=O.saat||Math.floor(Math.random()*4e9);O.gz=O.vk+1;
 O.bl=[];const bk=Object.keys(BAU);for(let n=0;n<O.bn;n++){const frei=bk.filter((k,i)=>!O.bl.some(b=>Math.abs(bk.indexOf(b.a)-i)<2)),a=n===0&&BAU[O.bau]?O.bau:frei[Math.floor(rnd(S)*frei.length)];if(a)O.bl.push({a,g:n===0&&O.bg||(rnd(S)<.5?'FR':'FM')})}
 S.nid=0;S.mid=0;S.gs=[];S.gs0=S.gh=S.o.h-2;S.now=(S.o.h-1.25)*3600;S.sp={};
 const start=S.o.h*3600;S.still=1;nachschub(S);
 S.tr.forEach(t=>{if(t.pl[0].dp<S.now){const f=t;f.weg=1}if(t.t0<start-1500&&!t.weg&&t.t0<1e11){t.ad=0;t.t0=t.pl[0].dp}});const w=new Set(S.tr.filter(t=>t.weg).map(t=>t.id));S.tr.forEach(t=>{if(w.has(t.id)&&t.folgt)w.add(t.folgt)});S.tr=S.tr.filter(t=>!w.has(t.id));
 S.tr.forEach(t=>{for(const i in t.d)if(t.d[i].wf)t.d[i].wf=t.d[i].wf.filter(x=>!w.has(x))});
 for(const b of O.bl){const e=b.g+'_'+b.a;S.zu.push({id:'bau'+b.a,e:[e],von:start-900,bis:start+(3+Math.floor(rnd(S)*3))*3600,art:'bau',txt:'Gleisbauarbeiten'});S.gwb[nebenan(e).id]=1}
 while(S.now<start)tick(S,1);S.still=0;S.stat=nullStat();S.ms=[];S.lg=[];S.ns=O.st?S.now+zf(S,240,700)*(4-O.st)/2:1e12;S.nb=O.bn===1?S.now+zf(S,1500,3600):1e12;S.t1=start;
 for(const z of S.zu)ruf(S,'Bauüberwachung',`${gname(z.e[0])} ist bis etwa ${uhr(z.bis)} Uhr gesperrt. Eingleisiger Betrieb über das Nachbargleis ist angeordnet. Du bestimmst, welche Richtung zuerst fährt.`,[],z.e[0]);
 return S}

/* ---------- Meldungen und Störungen ---------- */
function meld(S,txt,art=''){if(S.still||S.prog)return;S.lg.unshift({t:S.now,txt,art});S.lg.length>80&&S.lg.pop()}
function ruf(S,von,txt,opt=[],ort,schluss){if(S.still||S.prog)return;S.ms.unshift({id:'m'+(++S.mid),t:S.now,von,txt,opt,ort,bis:schluss||0});meld(S,`${von}: ${txt}`,'w');if(S.ms.length>8)S.ms.pop()}
const fern=['MTR','MHR','MZO','MKO','MGB','MAG','MOM','MGK'];
function stoerung(S,was){const w=(a)=>a[Math.floor(rnd(S)*a.length)],q=rnd(S);was=was||(q<.24?'sperr':q<.44?'signal':q<.6?'weiche':q<.8?'zug':q<.93?'la':'beide');
 const a=w(fern),g=w(F),e=g+'_'+a;if(['sperr','signal','la','beide'].includes(was)&&S.zu.some(z=>z.e.some(x=>E[x].a===a||was!=='signal'&&x[0]==='F')))return false;
 if(was==='sperr'){const m=zf(S,20,55),gr=w(['Baum im Gleis','Oberleitungsstörung','Schienenbruch gemeldet','Böschungsbrand']);S.zu.push({id:'s'+(++S.mid),e:[e],von:S.now,bis:S.now+m*60,art:'stoer',txt:gr,kann:1});
  ruf(S,'Fahrdienstleiter',`${gr}: ${gname(e)} gesperrt, voraussichtlich bis ${uhr(S.now+m*60)} Uhr. Wie soll es weitergehen?`,[['Eingleisig über das Nachbargleis','gwb',nebenan(e).id,1],...(KETTE.indexOf(a)<5&&KETTE.indexOf(a)>1?[['Über die S-Bahn-Gleise umleiten','ums','bis',a]]:[]),['Züge zurückhalten','nix']],e)}
 else if(was==='beide'){const m=zf(S,10,22);S.zu.push({id:'s'+(++S.mid),e:['FR_'+a,'FM_'+a],von:S.now,bis:S.now+m*60,art:'stoer',txt:'Personen im Gleis',kann:0});ruf(S,'Bundespolizei',`Personen im Gleis zwischen ${N[a].name} und ${N[E[e].b].name}. Beide Fernbahngleise sind bis etwa ${uhr(S.now+m*60)} Uhr gesperrt.`,[],e)}
 else if(was==='signal'){const m=zf(S,20,45);S.si[e]=S.now+m*60;const von=g==='FR'?a:E[e].b;ruf(S,'Fahrdienstleiter',`Signalstörung in ${N[von].name}, Ausfahrt Richtung ${g==='FR'?'Rosenheim':'München'}. Jeder Zug hält und fährt auf Befehl weiter, bis etwa ${uhr(S.now+m*60)} Uhr.`,[],e)}
 else if(was==='weiche'){const k=w(['MHR','MZO','MKO','MGB','MAG','MOM'].filter(k=>!S.zu.some(z=>z.e.some(e=>E[e].a===k||E[e].b===k)))),G=N[k].g.filter(x=>x.l&&x.y>1),x=w(G),m=zf(S,25,60);if(S.ws[k+':'+x.n]>S.now||S.rs['t:'+k+':'+x.n])return false;S.ws[k+':'+x.n]=S.now+m*60;ruf(S,'Fahrdienstleiter',`Weichenstörung in ${N[k].name}: Gleis ${x.n} ist bis etwa ${uhr(S.now+m*60)} Uhr nicht nutzbar. Prüfe geplante Überholungen.`,[],k)}
 else if(was==='zug'){const c=S.tr.filter(t=>t.on&&!t.fin&&t.k!=='S'&&t.ci>0&&t.ci<t.n.length-2&&!t.vx&&!t.tot);if(!c.length)return false;const t=w(c);if(rnd(S)<.5){const m=zf(S,8,24);t.tot=S.now+m*60;t.vx=100;ruf(S,'Lokführer '+zn(t),`Störung am Triebfahrzeug, wir bleiben stehen. Weiterfahrt frühestens ${uhr(t.tot)} Uhr, danach mit höchstens 100 km/h.`,[],t.id)}else{t.vx=t.k==='G'?60:90;ruf(S,'Lokführer '+zn(t),`Ein Fahrmotor ist ausgefallen. Wir fahren ab jetzt höchstens ${t.vx} km/h.`,[],t.id)}}
 else if(was==='la'){const m=zf(S,40,110);S.la[e]={v:70,bis:S.now+m*60};ruf(S,'Fahrwegdienst',`Gleislagefehler: ${gname(e)} nur mit 70 km/h befahrbar, bis etwa ${uhr(S.now+m*60)} Uhr.`,[],e)}
 S.ver++;return true}
function tick(S,dt){schritt(S,dt);const s=S.still;
 if(S.now>=(S.nn||0)){S.nn=S.now+60;nachschub(S);
  for(const t of S.tr){if(!t.vis&&t.t0<1e11&&(t.t0-S.now<1500||t.pl[0].dp-S.now<900)){t.vis=1;if(t.ad>=300&&!t.on)meld(S,`${zn(t)} kommt mit +${Math.round(t.ad/60)} ab ${N[t.n[0]].name}.`)}}
  for(const x in S.gwb)if(S.gwb[x]==='bis'&&!zuBei(S,nebenan(x).id,S.now)){delete S.gwb[x];S.ver++}
  for(const x in S.ums)if(S.ums[x]==='bis'&&!S.zu.some(z=>z.e.some(e=>E[e].a===x)&&S.now<z.bis)){delete S.ums[x];S.ver++}
  if(!s){for(const t of S.tr){if(!t.on||t.fin||t.v>.5||!t.why||t.why.k!=='wf')continue;const i=t.ri,o=byId(S,t.why.by);if(o&&t.wfr!==i&&S.now-t.pl[i].dp>420&&!fertigGewartet(S,t,i,o.id)){t.wfr=i;ruf(S,'Fahrdienstleiter',`${zn(t)} steht in ${N[t.n[i]].name} und wartet auf ${zn(o)} (${plus(spaet(S,o))}). Soll er vorher weiterfahren?`,[['Weiterfahren lassen','frei',t.id,i],['Weiter warten','halten',t.id,i]],t.id,S.now+600)}
   if(o&&t.d[i]&&t.d[i].plan&&t.wfr===i&&S.now-t.pl[i].dp>1080){t.d[i].wf=[];S.ver++;meld(S,`${zn(t)} fährt in ${N[t.n[i]].name} ohne Überholung weiter.`)}}}
  blockade(S)}
 if(s)return;
 for(const z of S.zu)if(S.now>=z.bis){if(z.kann&&rnd(S)<.25){z.kann=0;z.bis+=900;ruf(S,'Fahrdienstleiter',`${z.txt}: Die Sperrung dauert länger, neue Prognose ${uhr(z.bis)} Uhr.`,[],z.e[0])}else{z.aus=1;meld(S,`${gname(z.e[0])}${z.e.length>1?' und Gegengleis':''} wieder frei.`,'g');z.e.forEach(e=>{const p=nebenan(e);if(p&&S.gwb[p.id])delete S.gwb[p.id];if(S.ums[E[e].a]==='bis')delete S.ums[E[e].a]})}S.ver++}
 if(S.zu.some(z=>z.aus))S.zu=S.zu.filter(z=>!z.aus);
 for(const m of [S.si,S.ws])for(const k in m)if(m[k]<=S.now){delete m[k];S.ver++;meld(S,m===S.si?`Signalstörung behoben: ${gname(k)}.`:`Weichenstörung in ${N[k.split(':')[0]].name}, Gleis ${k.split(':')[1]} behoben.`,'g')}
 for(const k in S.la)if(S.la[k].bis<=S.now){delete S.la[k];meld(S,`Langsamfahrstelle aufgehoben: ${gname(k)}.`,'g')}
 S.ms=S.ms.filter(m=>!m.bis||S.now<m.bis);
 if(S.now>=S.ns){const ok=stoerung(S);S.ns=S.now+(ok?zf(S,...[0,[3000,5400],[1500,3000],[420,1000]][S.o.st]):90)}
 if(S.now>=S.nb){S.nb=S.now+zf(S,3000,6000);const a=fern[Math.floor(rnd(S)*fern.length)],g=rnd(S)<.5?'FR':'FM',m=Math.round(zf(S,4,8))*5,e=g+'_'+a;if(S.zu.length<2&&!S.zu.some(z=>Math.abs(KETTE.indexOf(E[z.e[0]].a)-KETTE.indexOf(a))<2))ruf(S,'Bauüberwachung',`Wir brauchen eine Sperrpause von ${m} Minuten: ${gname(e)}. Wann passt es dir?`,[['In 10 Minuten','pause',e,600,m*60],['In 40 Minuten','pause',e,2400,m*60],['Heute nicht','nix']],e,S.now+1200)}}
function blockade(S){for(const t of S.tr){if(!t.on||t.fin||t.v>.5||!t.why||!t.why.by)continue;const k=[t];let x=byId(S,t.why.by),q=0;while(x&&x!==t&&x.on&&!x.fin&&x.v<.5&&x.why&&x.why.by&&q++<40){k.push(x);x=byId(S,x.why.by)}
  if(x!==t){t.bz=0;continue}t.bz=t.bz||S.now;if(S.now-t.bz<180)continue;
  const w=k.find(y=>y.why.k==='wf');if(w){const i=w.ri;w.d[i].wf=[];S.ver++;S.stat.blk=(S.stat.blk||0)+1;meld(S,`Blockade: Der Fahrdienstleiter lässt ${zn(w)} in ${N[w.n[i]].name} vorfahren.`,'w');t.bz=0;return}
  S.stat.fest=(S.stat.fest||0)+1;S.dbg=k.map(y=>zn(y)+' '+y.n[y.ci]+'/'+(y.tk[y.ci]||'')+' '+y.dir+' '+y.why.k);
  for(const y of k){const i=y.ri+1,b=y.n[i];if(y.rk||N[b].rand)continue;const alt=y.rt[i].tr;y.avx=i;y.av[i]=N[b].g.filter(g=>S.rs['t:'+b+':'+g.n]).map(g=>g.n);weg(S,y);if(y.rt[i].tr!==alt&&!y.av[i].includes(y.rt[i].tr)&&y.rc<2000){meld(S,`Blockade: ${zn(y)} weicht in ${N[b].name} nach Gleis ${y.rt[i].tr} aus.`,'w');S.stat.blk=(S.stat.blk||0)+1;t.bz=0;return}y.avx=-1;y.av[i]=[];weg(S,y)}
  // Kopf an Kopf ohne Ausweg: Ausweichgleise und Gegengleis für einen Zug freigeben
  for(const y of k){const i=y.ri;if(y.rk||y.ab[i])continue;for(const e of zw[y.n[i]+y.n[i+1]]){const g=gl(y.n[i],y.tk[i]);if(e.id===y.rt[i].e||g&&!darf(y.dir>0?g.R:g.L,e.g,y.dir)||zuBei(S,e.id,S.now)||S.lk[e.id]&&S.lk[e.id].ids.length)continue;(y.d[i]=y.d[i]||{}).fe=e.id;weg(S,y);S.ver++;meld(S,`Blockade: Der Fahrdienstleiter schickt ${zn(y)} über das ${gname(e.id)}.`,'w');S.stat.blk=(S.stat.blk||0)+1;t.bz=0;return}}
  t.bz=S.now}}
const plus=s=>{const m=Math.trunc(s/60);return m>0?'+'+m:m<0?'−'+-m:'±0'};

/* ---------- Dispositionen: act(S, [Art, …]) ---------- */
function act(S,a){const [w,x,y,z]=a,t=byId(S,x);S.ver++;if(!S.prog&&w!=='nix'&&w!=='halten')S.stat.akt++;const D=(t,i)=>t.d[i]=t.d[i]||{};
 if(w==='ueber'||w==='nach'){ // t wartet an Knoten y auf Zug z
  const o=byId(S,z);if(!t||!o||t.ab[y])return'Der Zug ist dort schon durch.';const j=o.n.indexOf(t.n[y]);if(j<0)return'Die Züge treffen sich dort nicht.';if(o.ab[j])return zn(o)+' ist dort schon durch.';
  const d=D(t,y);d.wf=d.wf||[];if(!d.wf.includes(z))d.wf.push(z);if(o.d[j]&&o.d[j].wf)o.d[j].wf=o.d[j].wf.filter(q=>q!==t.id);delete d.plan;
  for(const i in t.d)if(+i!==+y&&t.d[i].wf&&t.dir===o.dir)t.d[i].wf=t.d[i].wf.filter(q=>q!==z);
  for(const i in o.d)if(o.d[i].wf&&t.dir===o.dir)o.d[i].wf=o.d[i].wf.filter(q=>q!==t.id);
  if(t.dir===o.dir&&!N[t.n[y]].rand){weg(S,t);const g=gl(t.n[y],t.tk[y]||t.rt[y].tr);if(g&&g.l&&t.l>g.l){d.wf=d.wf.filter(q=>q!==z);weg(S,t);return`${zn(t)} ist mit ${t.l} m zu lang für Gleis ${g.n} (${g.l} m).`}}
  if(!S.prog)S.stat.uh+=t.dir===o.dir&&!N[t.n[y]].rand?1:0;meld(S,`${zn(t)} wartet in ${N[t.n[y]].name} auf ${zn(o)}.`)}
 else if(w==='frei'){if(!t)return;const d=t.d[y];if(d){d.wf=[];d.bis=0}meld(S,`${zn(t)} darf ab ${N[t.n[y]].name} weiterfahren.`)}
 else if(w==='halten'){if(t&&t.d[y])delete t.d[y].plan}
 else if(w==='bis'){if(t.ab[y])return'Der Zug ist dort schon durch.';D(t,y).bis=z;if(z>S.now)meld(S,`${zn(t)} wird in ${N[t.n[y]].name} bis ${uhr(z)} zurückgehalten.`)}
 else if(w==='gleis'){if(t.tk[y])return'Die Einfahrt ist schon eingestellt.';const alt=D(t,y).ft;t.d[y].ft=z||0;weg(S,t);if(t.rc>=5000){t.d[y].ft=alt||0;weg(S,t);return`Gleis ${z} ist von hier nicht erreichbar oder nicht nutzbar.`}if(z)meld(S,`${zn(t)}: ${N[t.n[y]].name} Gleis ${z}.`)}
 else if(w==='strecke'){if(t.ek[y])return'Der Zug ist schon auf dem Abschnitt.';const alt=D(t,y).fe;t.d[y].fe=z||0;weg(S,t);if(t.rc>=9000){t.d[y].fe=alt||0;weg(S,t);return'Dieses Streckengleis ist von hier nicht erreichbar.'}if(z)meld(S,`${zn(t)}: ${gname(z)}.`)}
 else if(w==='aus'){D(t,y).aus=z?1:0;if(z&&!S.prog){S.stat.aus++;meld(S,`${zn(t)}: Halt in ${N[t.n[y]].name} entfällt.`)}else if(!S.prog)S.stat.aus--}
 else if(w==='gwb'){if(y)S.gwb[x]=y===1&&zuBei(S,nebenan(x).id,S.now)?'bis':y;else delete S.gwb[x];meld(S,y?`Eingleisiger Betrieb angeordnet: ${gname(x)} in beiden Richtungen.`:`${gname(x)} wieder nur in Regelrichtung.`)}
 else if(w==='ums'){const m=x;for(const k of (z?['MHR','MZO','MKO'].filter(q=>q===z||z==='MHR'):[y]))if(m)S.ums[k]=m;else delete S.ums[k];meld(S,m?'S-Bahn- und Fernbahngleise dürfen gemeinsam genutzt werden.':'S-Bahn- und Fernbahngleise wieder getrennt.')}
 else if(w==='pause'){S.zu.push({id:'p'+(++S.mid),e:[x],von:S.now+y,bis:S.now+y+z,art:'bau',txt:'Sperrpause'});meld(S,`Sperrpause vereinbart: ${gname(x)}, ${uhr(S.now+y)} bis ${uhr(S.now+y+z)}.`)}
 return''}

/* ---------- Prognose: dieselbe Simulation voraus ---------- */
function kopie(S){const {sp,lg,ms,...r}=S;const c=JSON.parse(JSON.stringify(r));c.lg=[];c.ms=[];c.prog=1;return c}
const kmVon=(t,s=t.s)=>{let i=t.ci;while(i>0&&s<t.S[i])i--;if(i>=t.n.length-1)return N[t.n[i]].km;const a=N[t.n[i]].km,b=N[t.n[i+1]].km;return a+(b-a)*(s-t.S[i])/(t.S[i+1]-t.S[i])};
function prognose(S,min=80,akte=[],spur=true){const c=kopie(S),e=c.now+min*60;c.tr=c.tr.filter(t=>!t.fin&&(t.on||t.pl[0].dp<e||t.t0<e||t.t0>1e11));for(const t of c.tr){t.kf={};if(!t.on&&!t.vis&&t.t0<1e11){t.t0=t.pl[0].dp;t.ad=0}if(!t.on&&t.t0<c.now)t.t0=c.now}
 let f='';for(const a of akte)f=f||act(c,a);const L={},alle=c.tr;let n=0;if(f)return{f};
 while(c.now<e){schritt(c,5);if(c.zu.some(z=>c.now>=z.bis)){c.zu.forEach(z=>{if(c.now>=z.bis)z.e.forEach(x=>{const p=nebenan(x);if(p)delete c.gwb[p.id]})});c.zu=c.zu.filter(z=>c.now<z.bis);c.ver++}
  if(spur&&n++%4===0)for(const t of c.tr)if(t.on&&!t.fin)(L[t.id]=L[t.id]||[]).push([c.now,kmVon(t)]);if(spur)for(const t of c.tr)if(t.fin&&!t.z9){t.z9=1;(L[t.id]=L[t.id]||[]).push([t.fin,N[t.n[t.n.length-1]].km])}}
 let ko=0;const kf=[],an={},ab={},ld={},tk={};for(const t of alle){const v=spaet(c,t);if(t.on)ko+=Math.max(0,v)/60*GEW[t.k];if(t.on)for(const i in t.ohne||{})ko+=8;an[t.id]=t.an;ab[t.id]=t.wg;ld[t.id]=v;tk[t.id]=(t.rt||[]).map((r,i)=>t.tk[i]||r.tr);
  for(const q in t.kf){const k=t.kf[q],sek=k.k==='wf'?Math.max(0,k.bis-Math.max(k.t,t.pl[k.i].dp+60)):k.sek;if(sek>=(t.k==='G'?300:150))kf.push({...k,id:t.id,sek,ort:t.n[Math.min(k.i,t.n.length-1)],nach:t.n[Math.min(k.i+1,t.n.length-1)],key:t.id+q})}}
 kf.sort((a,b)=>a.t-b.t);return{t:S.now,bis:e,L,kf,an,ab,ld,tk,ko,f:''}}

/* ---------- Lösungsvorschläge ---------- */
function vorschlaege(S,k){const B=byId(S,k.id),A=k.by&&byId(S,k.by),c=[],basis=prognose(S,75,[],false),wo=(t,i)=>N[t.n[i]].name;if(!B)return[];
 const warte=(t,o,max=3)=>{let q=0;for(let i=t.ri;i<t.n.length-1&&q<max;i++){const n=t.n[i];if(t.ab[i]||o.n.indexOf(n)<0||o.ab[o.n.indexOf(n)])continue;if(t.dir===o.dir&&!N[n].rand&&!N[n].g.some(g=>g.l>=t.l&&darf(t.dir>0?g.L:g.R,t.dir>0?'FR':'FM',t.dir)&&g.y>1))continue;if(N[n].rand&&t.on&&i<t.ci)continue;
  c.push({l:t.dir===o.dir?(N[n].rand?`${zn(o)} vor ${zn(t)} ab ${wo(t,i)}`:`${zn(t)} in ${wo(t,i)} von ${zn(o)} überholen lassen`):`${zn(t)} wartet in ${wo(t,i)} den Gegenzug ${zn(o)} ab`,a:[['ueber',t.id,i,o.id]]});q++}};
 if(A&&k.k==='wf')c.push({l:`${zn(B)} ohne Warten weiterfahren lassen`,a:[['frei',B.id,k.i]]});
 if(A){if(A.dir===B.dir){warte(A,B,5);if(k.k==='wf')warte(B,A,4)}else{warte(A,B,2);warte(B,A,2)}}
 if(k.k==='sperr'){const a=B.n[k.i],b=B.n[k.i+1],z=zw[a+b].find(e=>zuBei(S,e.id,k.t)||zuBei(S,e.id,S.now)),p=z&&nebenan(z.id);if(p&&!S.gwb[p.id])c.push({l:`Eingleisig über ${kurz(p.g)}, ${N[E[p.id].a].name}–${N[E[p.id].b].name}`,a:[['gwb',p.id,1]]});if(z&&['MHR','MZO','MKO'].includes(z.a)&&!S.ums[z.a])c.push({l:'Über die S-Bahn-Gleise umleiten',a:[['ums','bis','bis',z.a]]})}
 if(A&&A.dir===B.dir&&k.i>0){const e=['MHR','MZO','MKO','MGB','MAG','MOM','MGK'].includes(B.n[k.i])&&zw[B.n[k.i]+B.n[k.i+1]].find(x=>x.g[0]==='F'&&x.d!==B.dir);if(e&&!B.ek[k.i])c.push({l:`${zn(B)} ab ${wo(B,k.i)} auf dem Gegengleis vorbeifahren`,a:[['strecke',B.id,k.i,e.id]]})}
 return c.slice(0,8).map(x=>{const p=prognose(S,75,x.a,false);return{...x,f:p.f,g:p.f?-99:basis.ko-p.ko,dB:p.f?0:(basis.ld[B.id]-p.ld[B.id])/60,dA:A&&!p.f?(basis.ld[A.id]-p.ld[A.id])/60:0}}).filter(x=>!x.f&&x.g>.5).sort((a,b)=>b.g-a.g).slice(0,4)}

return{N,E,KETTE,ART,KAT,OPT,BAU,neu,tick,act,prognose,vorschlaege,spaet,plus,uhr,zn,byId,kmVon,gl,zw,zuBei,nebenan,gname,kurz,weg,frisch,darf,stoerung,fertigGewartet,EIN,WZ}})();
if(typeof module!=='undefined')module.exports=SIM;
