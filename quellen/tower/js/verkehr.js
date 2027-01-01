'use strict';
/* ───── Verkehr: Flug, Anflug, Landung, Rollen, Abstand, Start. Ein Zeitschritt: weltSchritt(dt) ─────
   Phasen in der Luft: leg (Gegen- oder Queranflugteil), quer, end, durch, steig · am Boden: rollaus, frei, roll, gate, push, bereit, halt, auf, start, defekt, wende */
const ZEITF=4,OM=.0524,W={fl:[],bau:{},d:-1};
const neuW=o=>({t:0,min0:480,d:-1,bau:{},fl:[],plan:[],zu:{S:null,N:null},dienst:[],funk:[],vorf:[],punkte:0,geld:0,letzt:{S:null,N:null},nr:1,stat:{lan:0,sta:0,versp:[],durch:0,warte:0,not:0},wind:{r:4.4,v:4,boe:0},sicht:9e3,griff:1,winter:0,dauer:1800,aus:null,zelle:null,rnd:wuerfel(o.seed||1),platz:{anflug:'ich',turm:'ich',boden:'ich'},...o});
const HOOK={funk:()=>{},vorfall:()=>{},kontakt:()=>{},geld:()=>{}};
const uhrT=t=>W.min0+t*ZEITF/60,dv=k=>({x:Math.sin(k),z:-Math.cos(k)}),kv=(x,z)=>Math.atan2(x,-z);
const LUFT={leg:1,quer:1,end:1,durch:1,steig:1},ankunft=p=>!p.ab;
const zr=r=>BAHN[r].z,uVon=(p,r=p.r,d=p.d)=>(-d*BAHN[r].h-p.x)*d,GLEIT=.0524,gleit=u=>Math.max(0,(u+300)*GLEIT);
/* Seitenteil, Querteil, Endteil: Flugweg bis zur Schwelle, falls jetzt eingedreht wird */
function restweg(p){const u=uVon(p);if(p.ph==='end')return u;const q=Math.abs(p.z-zr(p.r)),R=p.v/OM;if(p.ph==='quer')return q+Math.max(u,0)-.43*R;const rein=p.dx===p.d;return q+(rein?u-2*R:u)+.1*R}
const dauerBis=p=>{const u=Math.max(0,restweg(p)),a=Math.min(u,4500);return a/(p.T.va+1.5)+(u-a)/(p.ph==='end'||p.ph==='quer'?Math.max(p.v,p.T.va):p.T.va+(p.T.kl==='L'?6:13))};
const klN={L:0,M:1,H:2},wirbel=(a,b)=>klN[a]>klN[b]?(a==='H'?(b==='L'?5500:4300):3800):2300;
function funk(p,t,kl=''){const f={t:W.t,wer:p?p.ruf:'',kurz:p?p.id:'',text:t,kl,p};W.funk.push(f);if(W.funk.length>120)W.funk.shift();HOOK.funk(f)}
const ich=(p,t)=>{funk(p,t,'ich')};
function punkt(n,t,p){W.punkte+=n;W.buch=(W.buch||[]);W.buch.push({t:W.t,n,txt:t,p:p?.id});HOOK.kontakt(n,t,p)}
function vorfall(stufe,t,n,p){W.vorf.push({t:W.t,stufe,txt:t,p:p?.id});punkt(-n,t,p);HOOK.vorfall(stufe,t,p)}
function bitte(p,art,t){if(p.req?.art===art)return;p.req={art,t0:W.t,n:0,txt:t};funk(p,t,'bitte')}
/* ── Flugzeug anlegen ── */
function flugNr(a){let n;do n=100+(W.rnd()*899|0);while(W.fl.some(p=>p.ruf.endsWith(buchst(n))));return a+' '+n}
function neuFlug(o){const T=TYP[o.typ];let id,ruf,lack,m;if(T.kl==='L'&&!o.air){const c=()=>String.fromCharCode(65+W.rnd()*26|0);const s='E'+c()+c()+c();id='D-'+s;ruf=buchst('D'+s);lack=[['#ffffff','#c8102e'],['#ffffff','#1f4e8c'],['#f6d21a','#222222'],['#ffffff','#2f7d4f']][W.rnd()*4|0];lack=[lack[0],lack[1],lack[1],lack[1]]}
 else{const L=LINIE[o.air];id=flugNr(o.air);ruf=L.ruf+' '+buchst(id.slice(4))}
 const p={nr:W.nr++,T,id,ruf,lack,sp:1,frei:{},d:W.d,r:'S',x:0,y:0,z:0,k:0,v:0,vy:0,roll:0,nick:0,boden:false,ab:false,t0:W.t,s:0,wt:0,lage:0,lim:0,...o};W.fl.push(p);return p}
const nase=(p,s=p.T.rb)=>({x:p.x+Math.sin(p.k)*s,z:p.z-Math.cos(p.k)*s});
function parken(p,id){const s=STAND[id],b=dv(s.k);p.k=s.k;p.x=s.x-b.x*p.T.rb;p.z=s.z-b.z*p.T.rb;p.y=0;p.v=0;p.boden=true;p.ph='gate';p.stand=id;p.belegt=id;p.weg=null;p.req=null;p.knN=s.lane;p.knV='G'+id}
const passt=(T,s)=>{if(!standDa(s))return false;if(T.fracht)return!!s.fracht;if(s.fracht)return false;if(T.kl==='L')return!!s.klein;if(s.klein)return false;return T.kl==='H'?s.gr==='H':true};
const standBelegt=(id,p0)=>W.fl.find(p=>p!==p0&&p.boden&&(p.belegt===id||p.ziel===id)),standPlan=(id,p0)=>W.fl.find(p=>p!==p0&&!p.ab&&p.ph!=='gate'&&p.stand===id);
function bestStand(p,hart){let b=null,bw=1e9;for(const id in STAND){const s=STAND[id];if(!passt(p.T,s)||standBelegt(id,p))continue;let w=Math.abs(s.x)/50+(s.gr==='H'&&p.T.kl!=='H'?60:0)+(standPlan(id,p)?200:0)+(s.id.charCodeAt(1)%7)*.3;if(W.platzSperre===id)continue;if(w<bw){bw=w;b=id}}return b}
/* ── Anflug erscheint am Rand ── */
function ankommen(o){const sd=o.sd||(W.rnd()<.5?-1:1),sx=o.sx||(W.rnd()<.5?-1:1),p=neuFlug({ph:'leg',...o,sd,dx:-sx,x:sx*15500,z:0,y:1500});p.z=zr('S')+sd*(4700+W.rnd()*900);p.k=kv(p.dx,0);p.v=tempo(p);p.r=istDa('bahnN')&&sd<0?'N':'S';if(W.zu[p.r]?.lang)p.r=p.r==='S'&&istDa('bahnN')?'N':'S';if(!p.stand||!passt(p.T,STAND[p.stand]))p.stand=bestStand(p);p.soll=W.t+(p.dx===W.d?250:400)+380;
 const wo={'-1-1':'Nordwest','1-1':'Nordost','-11':'Südwest','11':'Südost'}[`${sx}${sd}`];funk(p,`${p.T.n}, im Anflug aus ${wo}`+(p.not?.ruf?', '+p.not.ruf:''),p.not?'not':'');return p}
function tempo(p){const T=p.T,k=p.sp,l=T.kl==='L';if(p.ph==='end'||p.ph==='quer'){const u=restweg(p),a=T.va+(l?[0,6,14]:[3,12,24])[k];return u<4500||p.ph==='end'&&u<5200?mi(T.va,a,sm(2600,4500,u)):a}return l?T.va*[1.15,1.5,1.75][k]:T.k==='t7'?[66,82,94][k]:[82,100,118][k]}
/* ── Flug ── */
function luft(p,dt){const T=p.T;let wx=0,wz=0,v=tempo(p),h=p.y,st=9;const z0=zr(p.r),u=uVon(p);
 if(p.ph==='leg'){const rein=p.dx===p.d,zl=zr('S')+p.sd*(rein?5700:4300);wx=p.dx;wz=kl((zl-p.z)/1500,-1.4,1.4);h=(rein?1200:900)+p.lage*310;if(p.T.kl==='L')h-=250;if(!(p.lt>0)){p.lt=1;const b=new Set;for(const q of W.fl)if(q!==p&&q.ph==='leg'&&q.nr<p.nr&&(q.T.kl==='L')===(p.T.kl==='L')&&hyp(q.x-p.x,q.z-p.z)<6e3)b.add(q.lage);let l=0;while(b.has(l))l++;p.lage=l}p.lt-=dt;
  if(p.kreis>0||p.warte){p.k+=OM*dt*p.sd*p.dx;p.kreis=(p.kreis||0)-OM*dt;p.roll=nah(p.roll,.42*p.sd*p.dx,1,dt);p.v=nah(p.v,v,.15,dt);p.y=nah(p.y,h,.05,dt);if(p.kreis<=0&&p.warte)p.kreis+=2*PI;if(p.kreis<=0)p.kreis=0;return flieg(p,dt)}
  if(Math.abs(p.x)>17500&&p.x*p.dx>0){p.dx*=-1}
  if(rein&&u<-5500||!rein&&u<-9000)p.dx=rein?-p.d:p.dx;
  const E=einMoeglich(p);if(E===true&&(rein?u<7300:u>12500)&&!p.req){bitte(p,'ein','erbitten Eindrehen zum Endanflug')}if(E===true&&(rein?u<6400:u>14200)){eindrehen(p,true)}}
 else if(p.ph==='quer'){const R=p.v/OM;wx=0;wz=-p.sd;h=kl(gleit(restweg(p)),380,900);st=12;if(Math.abs(p.z-z0)<R*1.02)p.ph='end'}
 else if(p.ph==='end'){const q=z0-p.z;wx=p.d;wz=kl(q/(u>3e3?700:420),-1.2,1.2);h=Math.min(p.y+2,gleit(u));st=14;if(h<9){h=0;p.abf=-Math.min(Math.max(.75,p.y*.24),p.y/dt)}else p.abf=0;
  endteil(p,u,dt);if(p.ph!=='end')return flieg(p,dt)}
 else if(p.ph==='durch'){wx=p.d;wz=kl((z0-p.z)/900,-.3,.3);h=900;v=Math.max(T.va*1.15,T.kl==='L'?50:84);st=11;if(u<-(2*BAHN[p.r].h+3200)&&p.y>500){p.ph='leg';p.sd=p.r==='N'?-1:1;p.dx=-p.d;p.frei={};bitte(p,'neu','im Gegenanflug, bereit für neuen Anflug')}}
 else if(p.ph==='steig'){h=1900;v=T.kl==='L'?T.va*1.6:T.k==='t7'?88:112;st=T.kl==='L'?6:12;if(p.y<280){wx=p.d;wz=0}else{const a=p.kurs;wx=Math.sin(a);wz=-Math.cos(a)}if(hyp(p.x,p.z)>12500)p.weg_=1;if(p.y<30)st=Math.min(st,4+p.y*.3)}
 const k=kv(wx,wz),dk=wdiff(k,p.k),om=OM*(p.ph==='end'&&u<2500?.6:1),w=kl(dk*.9,-om,om);p.k+=w*dt;p.roll=nah(p.roll,w/OM*.46,1.6,dt);const dv_=v-p.v;p.v+=kl(dv_*.3,-1.3,1.6)*dt;
 const fl=p.ph==='end'&&p.abf<0,vz=fl?p.abf:kl((h-p.y)*(p.ph==='end'?1.5:.25),-st,st);p.vy=fl?nah(p.vy,vz,6,dt):nah(p.vy,vz,p.ph==='end'?3:1,dt);flieg(p,dt)}
function flieg(p,dt){p.y=Math.max(0,p.y+p.vy*dt);if(p.kreis||p.warte)p.vy=0;p.x+=Math.sin(p.k)*p.v*dt;p.z-=Math.cos(p.k)*p.v*dt;const n=p.ph==='steig'||p.ph==='durch'?.17:p.ph==='end'?(p.y<14?.085:.035):.02;p.nick=nah(p.nick,n+kl(p.vy/p.v,-.1,.16)*.45,1.1,dt)}
const einMoeglich=p=>{if(p.ph!=='leg')return'nicht im Gegenanflug';const u=uVon(p),rein=p.dx===p.d,f=p.T.kl==='L'?.6:1;if(p.kreis>0||p.warte)return'dreht gerade einen Kreis';return rein?(u<5600*f?'schon zu nah, fliegt außen herum':u>15500?'noch zu weit weg':true):(u<3000*f?'noch nicht querab der Schwelle':true)};
function eindrehen(p,selbst){p.ph='quer';p.req=null;p.frei.land=false;funk(p,selbst?'drehen selbstständig ein, Bahn '+bsag(p.r,p.d):'drehen ein, Anflug Bahn '+bsag(p.r,p.d))}
/* Wind auf die Bahn: positiv = Gegenwind, in Knoten; W.wind.r ist die Richtung, aus der es weht */
const gegen=d=>{const w=W.wind;return-(Math.sin(w.r)*-d)*w.v*1.94},quer=()=>Math.abs(Math.cos(W.wind.r))*W.wind.v*1.94;
const koerper=p=>{const b=dv(p.k),T=p.T;return[{x:p.x+b.x*(T.rb+T.vn),z:p.z+b.z*(T.rb+T.vn)},{x:p.x,z:p.z},{x:p.x-b.x*T.hm,z:p.z-b.z*T.hm}]};
const aufBahn=(p,r,rand=58)=>p.boden&&Math.abs(p.x)<BAHN[r].h+90&&koerper(p).some(q=>Math.abs(q.z-zr(r))<rand);
/* Was blockiert die Bahn für ein Flugzeug an Stelle x in Richtung d? */
function hindernis(r,d,p0,x=null){for(const p of W.fl){if(p===p0||!aufBahn(p,r))continue;const a=x===null?0:(p.x-x)*d;if(x!==null&&a<-60)continue;if(p.ph==='start'&&p.v>30&&(x===null||a>1100))continue;return p}for(const f of W.dienst)if(f.auf===r)return{id:f.n,x:f.x,z:f.z,fz:1};if(W.zu[r])return{id:W.zu[r].n,fz:1};return null}
function endteil(p,u,dt){const S=W.sicht;
 if(!p.gemeldet&&u<6500&&!p.frei.land){p.gemeldet=1;bitte(p,'land','Endanflug Bahn '+bsag(p.r,p.d))}
 if(!p.pruef&&u<2600){p.pruef=1;const g=gegen(p.d),q=quer();if(g<-10)return durchstarten(p,`zu viel Rückenwind (${Math.round(-g)} Knoten), wir starten durch`,30);if(q>27&&W.rnd()<.35+(q-27)*.03)return durchstarten(p,'Windböe im Anflug, wir starten durch',0);if(W.zelle&&hyp(W.zelle.x-p.x,W.zelle.z-p.z)<W.zelle.r+800)return durchstarten(p,'Scherwind am Gewitter, wir starten durch',20)
  if(S<700&&!istDa('ils')&&W.rnd()<.28)return durchstarten(p,'keine Sicht auf die Bahn, wir starten durch',0);
  if(p.wirbel&&W.rnd()<.4){p.wirbel=0;return durchstarten(p,'Wirbelschleppe vom Vorausfliegenden, wir starten durch',25)}}
 if(u<420&&!p.frei.land&&p.y>5){if(p.not&&p.not.art!=='funk'){p.frei.land=true;vorfall(1,`${p.id} landet im Notfall ohne Freigabe`,40,p)}else return durchstarten(p,'keine Landefreigabe, wir starten durch',40)}
 const sieht=S>1500?1100:S>700?520:260;if(u<sieht&&p.y>6){const h=hindernis(p.r,p.d,p,p.x);if(h){vorfall(h.fz?2:3,`Bahn bei Landung von ${p.id} belegt (${h.id})`,h.fz?60:120,p);return durchstarten(p,'Bahn belegt, wir starten durch',0)}}
 if(p.y<=.06&&u<50){p.y=0;p.boden=true;p.ph='rollaus';p.vy=0;p.auf_=W.t;p.req=null;W.stat.lan++;punkt(100+klN[p.T.kl]*25,'Landung',p);HOOK.geld(p.T.geb,p);HOOK.touch?.(p);W.letzt[p.r]={t:W.t,kl:p.T.kl,lan:1};ausrollen(p);beiLandung?.(p)}}
function durchstarten(p,t,n){p.ph='durch';p.frei={};p.req=null;p.gemeldet=p.pruef=0;p.stoer=0;W.stat.durch++;funk(p,t,'warn');if(n)punkt(-n,'Durchstarten',p)}
/* ── Ausrollen: erste Ausfahrt, die mit normaler Bremsung zu schaffen ist ── */
function ausrollen(p){const br=p.T.br*griffAuf(p.r)*.92,N=nase(p),L=ausfahrten(p.r,p.d);let w=L.at(-1);for(const a of L){const d=(KN[a[0]].x-N.x)*p.d-(a[3]>20?150:30),H=KN[a[1]],zu=W.fl.some(q=>q!==p&&q.boden&&q.ph!=='gate'&&hyp(q.x-H.x,q.z-H.z-20)<75);if(d>(p.v*p.v-a[3]*a[3])/(2*br)+25&&!zu){w=a;break}}
 const rest=(KN[w[0]].x-N.x)*p.d;if(rest<20){p.ph='defekt';p.v=0;p.grund='steht am Bahnende';return}
 const H=KN[w[1]],E=KN[w[2]],ze=E.z-45,f=(ze-H.z)/(E.z-H.z),end={x:mi(H.x,E.x,f),z:ze};p.weg=wegBauen([{...N},KN[w[0]],{...H},end].map((q,i)=>i===1?{...q,r:w[3]>20?260:38}:q));p.s=0;p.weg.v=profil(p.weg,br);p.stopps=[];p.knN=w[2];p.knV=w[1];p.ausf=H.name;p.bremse=br}
function profil(w,a){const v=Float32Array.from(w.vm);v[v.length-1]=0;for(let i=v.length-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]*v[i+1]+2*a*w.ds));return v}
/* ── Rollen ── */
function setzeWeg(p,namen,extra){const N=nase(p),E=[{...N}];for(const n of namen)E.push(KN[n]);if(extra)E.push(...extra);p.weg=wegBauen(E,p.T.kl==='H'?42:p.T.kl==='L'?16:30);p.s=0;p.weg.v=profil(p.weg,.9);p.bremse=.9;const ks=new Map(p.weg.kn);p.stopps=[];p.gasseS=null;
 namen.forEach((n,i)=>{const k=KN[n],m=KN[namen[i+1]];if(k.halt&&m?.bahn)p.stopps.push({s:Math.max(0,ks.get(n)??0),r:k.halt,n:k.name,frei:false});if(k.eis&&p.eis)p.stopps.push({s:ks.get(n),eis:1,frei:false});if(!k.g&&m?.g&&n[0]==='A')p.gasseS={s:ks.get(n),g:m.g}});p.wk=namen}
/* Nächster Knoten, von dem aus neu geplant werden kann */
function planPunkt(p){if(!p.weg||['bereit','frei','halt'].includes(p.ph)||p.s>=p.weg.len-2)return{vor:[],n:p.knN,v:p.knV};const b=p.v*p.v/1.6+8,vor=[];let v=p.knV;for(const[n,s]of p.weg.kn){if(s<=p.s+4){if(KN[n])v=n;continue}vor.push(n);if(s>p.s+b)return{vor:vor.slice(0,-1),n,v:vor.at(-2)||v}}if(p.ph==='rollaus'){const n=vor.length;return{vor,n:p.knN,v:p.knV}}const n=vor.pop()||p.knN;return{vor,n,v:vor.at(-1)||v}}
/* Verbinder zwischen den Rollwegen sind einspurig: Wege, auf denen schon jemand entgegenkommt, möglichst meiden */
const inVerb=n=>/^[NKP]|^H/.test(KN[n]?.name||'')||!!KN[n]?.halt;
function gegenVerkehr(p){const M=new Set();for(const q of W.fl){if(q===p||!q.boden||!q.weg?.kn||q.ph==='gate'||q.ph==='push')continue;let v=null;for(const[n,s]of q.weg.kn){if(!KN[n])continue;if(v&&s>q.s-5&&(inVerb(n)||inVerb(v)))M.add(v+'|'+n);v=n}}return M}
function gegenueber(p,r){const z0=zr(r),b=Math.sign(z0-p.z);for(const q of W.fl){if(q===p||!q.boden||q.ph==='gate'||Math.abs(q.x-p.x)>45||Math.cos(q.k-p.k)>.3)continue;const a=(q.z-z0)*b;if(a>25&&a<185)return q}return null}
function plane(p,ziele,via=[],o={}){o={meid:gegenVerkehr(p),...o};const a=planPunkt(p);let n=a.n,v=a.v,L=[...a.vor];if(p.ph==='bereit')v=null;const op={...o,ri:{k:p.k}};for(const z of[...via,ziele]){const w=suche(n,v,z,op);if(!w)return null;L.push(...w.slice(n===L.at(-1)?1:0));n=w.at(-1);v=w.at(-2)||v}return L}
function routeBahn(p,hk,via=[]){const s=STAND[p.stand];let v=[...via];if(p.eis)v=['A'+(-1050*p.d),...v];const g=new Set([KN[p.knN]?.g,s?.g].filter(Boolean));return plane(p,hk,v,{g,sperr:null})}
const routeStand=(p,id,via=[])=>plane(p,'G'+id,via,{g:new Set([STAND[id].g])});
/* Rollgasse: rein und raus schließen sich aus */
function gasse(g,wie,p0){for(const p of W.fl){if(p===p0||!p.boden)continue;if(wie==='rein'){if((p.ph==='push'||p.ph==='bereit'||p.ph==='roll'&&p.raus)&&p.gasse===g)return p}else if(p.ph==='roll'&&!p.raus&&p.gasseS?.g===g&&p.s>p.gasseS.s-50)return p}return null}
function grenze(p){let l=p.weg.len,was=null;for(const q of p.stopps)if(!q.frei){if(q.s-.5<l&&q.s>p.s-6){l=Math.min(l,Math.max(q.s,p.s*0));was=q;break}}if(p.gasseS&&p.s<p.gasseS.s-40){const b=gasse(p.gasseS.g,'rein',p);if(b&&p.gasseS.s-58<l&&p.s<p.gasseS.s-52){l=p.gasseS.s-58;was={gasse:b}}}return[l,was]}
function abstand(p){let l=1e9,wer=null;const w=p.weg,hp=p.T.sp*.48+5,N0=p.s,weit=70+p.v*p.v*.75;
 for(const q of W.fl){if(q===p||!q.boden||q.ph==='gate'||q===p.ign&&W.t<p.ignT||hyp(q.x-p.x,q.z-p.z)>weit+150)continue;const K=koerper(q),rk=[q.T.D/2+3,q.T.sp*.48,q.T.D/2+3],fahrt=(q.v>.4||(q.steht||0)<5)&&q.weg&&q.ph!=='push'&&!q.haltB,Q=[];if(fahrt){const e=Math.min(q.lim||0,q.s+110);for(let s=q.s;s<e;s+=14)Q.push([wegPunkt(q.weg,s),s-q.s])}
  for(let s=N0+4;s<Math.min(N0+weit,w.len);s+=8){const a=wegPunkt(w,s),dp=s-N0;let hit=-1;for(let i=0;i<3;i++)if(hyp(K[i].x-a.x,K[i].z-a.z)<hp+rk[i]){hit=0;break}
   if(hit===0){/* steht q schon hinter mir? dann egal */const b=dv(p.k);if((q.x-p.x)*b.x+(q.z-p.z)*b.z<-4&&dp<26)break}
   else for(const[b,dq]of Q)if(hyp(b.x-a.x,b.z-a.z)<hp+q.T.sp*.48){if(dq<dp-3||Math.abs(dq-dp)<=3&&q.nr<p.nr){hit=dq}break}
   if(hit>=0){const e=s-6;if(e<l){l=e;wer=q}break}}}
 return[l,wer]}
function folgen(p,dt){const w=p.weg,a=p.ph==='rollaus'?p.bremse:.9;let[l,was]=grenze(p);p.lim=l;if(!(p.ta>0)){p.ta=.2+.1*(p.nr%3);if(p.ph==='rollaus'&&p.v>14){p.al=1e9;p.blk=null}else[p.al,p.blk]=abstand(p)}p.ta-=dt;
 let v=p.ph==='rollaus'?90:p.T.vt*(W.sicht<800?.7:1)*(W.griff<.7?.8:1)*(p.schlepp?.55:1);if(p.ph==='rollaus')v=Math.max(26,p.v-p.bremse*dt*.55);if(p.ab&&p.ph==='roll'&&p.eil)v*=1.15;const i=kl(p.s/w.ds,0,w.v.length-1)|0;{const f=p.s/w.ds-i,j=Math.min(i+1,w.v.length-1);v=Math.min(v,Math.max(.5,w.v[i]+(w.v[j]-w.v[i])*f))}const r=Math.min(l,p.al??1e9)-p.s;v=Math.min(v,r<=.15?0:Math.max(.35,Math.sqrt(2*a*.85*r)));if(p.haltB)v=0;
 p.v=v<p.v?Math.max(v,p.v-(p.ph==='rollaus'?a*1.25:2.2)*dt):Math.min(v,p.v+.75*dt);if(p.v<.05&&v===0)p.v=0;p.s=Math.min(w.len,p.s+p.v*dt);
 ziehen(p,wegPunkt(w,p.s),dt);p.steht=p.v<.3?(p.steht||0)+dt:0;if(p.steht>0&&p.ph==='roll')W.stat.warte+=dt;p.was=r<8||p.v<.3?was:null;
 if(was?.r&&p.s>was.s-9&&p.v<.6&&!was.gem){was.gem=1;bitte(p,'quer',`Rollhalt ${was.n}, erbitten Queren Bahn ${bsag(was.r,W.d)}`)}
 if(was?.eis&&p.s>was.s-3&&p.v<.2){p.eisT=(p.eisT||0)+dt;if(p.eisT>.1&&!was.gem){was.gem=1;funk(p,'auf der Enteisungsfläche')}if(p.eisT>38){was.frei=true;p.eis=false;p.eisfrei=1;funk(p,'enteist, rollen weiter')}}
 // Zwei, die aufeinander warten
 if(p.blk&&p.steht>9&&p.blk.blk===p&&p.blk.steht>9&&Math.cos(p.k-p.blk.k)>-.3){if(p.nr<p.blk.nr){p.ign=p.blk;p.ignT=W.t+14}}else if(p.blk&&p.steht>9&&p.blk.blk===p&&p.blk.steht>9&&!p.fest){p.fest=p.blk;bitte(p,'fest',`Gegenverkehr ${p.blk.id}, wir kommen nicht weiter`)}if(p.fest&&(p.v>1||!p.blk))p.fest=null}
/* Bugrad auf n ziehen, Hauptfahrwerk läuft nach */
function ziehen(p,n,dt=.1){const ab=Math.pow(.35,dt);const dx=n.x-p.x,dz=n.z-p.z,l=hyp(dx,dz)||1;p.k=kv(dx,dz);p.x=n.x-dx/l*p.T.rb;p.z=n.z-dz/l*p.T.rb;p.y=0;p.roll*=ab;p.nick*=ab}
/* ── Zurücksetzen ── */
function pushWeg(p,ri){const s=STAND[p.stand],L=KN[s.lane],l=p.T.rb+(s.quer?24:32);return[{x:p.x,z:p.z},L,s.quer?{x:L.x-ri*(l),z:L.z}:{x:L.x,z:L.z+l}]}
const pushRi=(p,ri)=>{const s=STAND[p.stand];return!s.quer?0:s.id==='C1'?-1:s.id[0]==='C'?1:ri||-p.d};
function pushFrei(p,ri){const s=STAND[p.stand];if(s.g){const q=gasse(s.g,'raus',p);if(q)return`Rollgasse belegt durch ${q.id}`}const E=pushWeg(p,pushRi(p,ri)),e=E[2],m=E[1];for(const q of W.fl){if(q===p||!q.boden||q.ph==='gate')continue;const K=koerper(q);for(const a of[e,m,{x:(e.x+m.x)/2,z:(e.z+m.z)/2}])for(const b of K)if(hyp(a.x-b.x,a.z-b.z)<p.T.sp*.5+q.T.sp*.4+12)return`${q.id} ist im Weg`;if(s.quer&&!s.g&&q.v>1&&Math.abs(q.z-ZA)<20){const b=dv(q.k).x,a=(m.x-q.x)*b;if(a>0&&a<190)return`${q.id} rollt vorbei`}}return true}
function zurueck(p,dt){if(p.tug>0){p.tug-=dt;return}const w=p.weg;p.v=Math.min(p.T.kl==='L'?2.2:3,p.v+.4*dt,Math.sqrt(Math.max(0,w.len-p.s)*.7)+.15);p.s=Math.min(w.len,p.s+p.v*dt);const a=wegPunkt(w,p.s),b=wegPunkt(w,Math.min(w.len,p.s+2)),c=p.s>w.len-2.5?wegPunkt(w,w.len-5):null,k=c?kv(c.x-wegPunkt(w,w.len).x,c.z-wegPunkt(w,w.len).z):kv(a.x-b.x,a.z-b.z);p.x=a.x;p.z=a.z;p.k+=wdiff(k,p.k)*Math.min(1,dt*2);
 if(p.s>=w.len-.3){p.v=0;p.k=k;p.an_=(p.an_||0)+dt;if(p.an_>(p.T.kl==='L'?4:14)){p.ph='bereit';p.weg=null;p.belegt=null;const s=STAND[p.stand];p.knN=s.lane;p.knV=null;p.an_=0;bitte(p,'rollen','abrollbereit')}}}
/* ── Start ── */
function aufstellen(p,start){const a=startpunkte(p.r,p.d).find(q=>q.kn===p.hk)||startpunkte(p.r,p.d)[0],R=KN[a.rw];p.req=null;p.frei.start=!!start;if(p.ph==='auf')return;p.ph='auf';p.bahnl=a.l-90;p.weg=wegBauen([nase(p),{...R},{x:R.x+p.d*85,z:R.z}],38);p.weg.v=profil(p.weg,.9);p.s=0;p.stopps=[];p.gasseS=null;p.haltB=false}
function rollstart(p,dt){const T=p.T,ab=p.abbr;if(!ab){p.v+=T.ac*(1-.25*p.v/T.vr)*dt;if(p.v>T.vr){p.ph='steig';p.boden=false;p.vy=.5;p.req=null;W.stat.sta++;const spaet=verspaetung(p);W.stat.versp.push(spaet);punkt(100+klN[T.kl]*25,'Start',p);if(spaet>5)punkt(-Math.min(90,Math.round((spaet-5)*4)),'Verspätung Abflug',p);W.letzt[p.r]={t:W.t,kl:T.kl,zi:p.zi};beiAbheben?.(p);return}}
 else{p.v=Math.max(7,p.v-T.br*1.25*griffAuf(p.r)*dt);if(p.v<=24){p.ph='rollaus';p.abbr=0;p.frei={};ausrollen(p);p.nachAbbruch=1;return}}
 p.x+=p.d*p.v*dt;const ziel=kv(p.d,0);p.k+=wdiff(ziel,p.k)*Math.min(1,dt*1.5);p.z=nah(p.z,zr(p.r),.8,dt);p.nick=nah(p.nick,p.v>T.vr*.93?.1:0,2,dt)}
const verspaetung=p=>Math.max(0,(W.t-p.soll)*ZEITF/60);
/* ── Am Stand ── */
function amStand(p){if(!p.ab){if(W.t>p.fertig-5){p.ab=true;p.req=null;p.alt=p.id;if(p.ende){p.weg_=1;return}if(p.T.kl!=='L'){p.id=flugNr(p.air);p.ruf=LINIE[p.air].ruf+' '+buchst(p.id.slice(4))}zielSetzen(p);p.soll=Math.max(p.std||0,p.fertig)+400;p.frei={};p.eis=!!W.winter&&W.frost;p.not=null}return}
 if(!p.req&&W.t>=p.fertig&&W.t>=(p.soll-405)&&!p.verz){bitte(p,'push',p.T.kl==='L'?`am Stand ${p.stand}, erbitten Rollen zum Abflug`:`Stand ${p.stand}, erbitten Zurücksetzen`)}}
function zielSetzen(p){const k=['N','O','S','W'][W.rnd()*4|0];p.zi=p.T.kl==='L'?k:k;p.ort=p.T.kl==='L'?'Platzrunde '+{N:'Nord',O:'Ost',S:'Süd',W:'West'}[k]:(l=>{const i=W.rnd()*l.length|0;return l[i]})(ZIELE[k].filter(o=>p.T.kl==='H'||!['New York','Tokio','Delhi'].includes(o)&&(p.T.k!=='t7'||!['Kairo','Lissabon','Istanbul'].includes(o))));p.kurs={N:0,O:PI/2,S:PI,W:-PI/2}[k]}
function andocken(p){const id=p.ziel;parken(p,id);p.ziel=null;p.gasse=null;const sp=verspaetung(p);W.stat.versp.push(sp);punkt(50,'Am Stand',p);if(sp>5)punkt(-Math.min(90,Math.round((sp-5)*4)),'Verspätung Ankunft',p);funk(p,`Stand ${id} erreicht, danke`);const u=p.T.um;p.fertig=W.t+mi(u[0],u[1],W.rnd());p.std=Math.max(p.std||0,p.fertig);p.anT=W.t;beiStand?.(p)}
/* ── Abstände in der Luft und auf der Bahn ── */
function staffelung(dt){W.ts=(W.ts||0)-dt;if(W.ts>0)return;W.ts=.5;const A=W.fl.filter(p=>!p.boden),nacht=W.sicht<1200;W.warn=[];
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],d=hyp(a.x-b.x,a.z-b.z),h=Math.abs(a.y-b.y);if(d>6e3||a.ph==='steig'&&b.ph==='steig'&&Math.abs(a.x)>5200)continue;const sa=a.ph==='steig',sb=b.ph==='steig';if(sa!==sb){if(d>900||h>120)continue;}
  const par=a.r!==b.r&&(a.ph==='end'||a.ph==='quer'&&Math.abs(a.z-zr(a.r))<1500)&&(b.ph==='end'||b.ph==='quer'&&Math.abs(b.z-zr(b.r))<1500)&&!nacht||sa&&sb&&a.r!==b.r;if(par)continue;
  const key=a.nr<b.nr?a.nr+'-'+b.nr:b.nr+'-'+a.nr,R=sa&&sb?1100:1500;if(d<R&&h<(sa!==sb?100:170)){W.warn.push([a,b,1]);W.nahe=W.nahe||{};if(!W.nahe[key]){W.nahe[key]=1;vorfall(2,`Staffelung unterschritten: ${a.id} und ${b.id}, ${zahl(d/1e3,1)} km`,90,a)}if(d<620&&h<95&&sa===sb&&!sa){const q=a.ph==='leg'||a.ph==='quer'?a:b.ph==='leg'||b.ph==='quer'?b:restweg(a)>restweg(b)?a:b,o=q===a?b:a;if(!(q.tcas>W.t-25)){q.tcas=o.tcas=W.t;if(q.ph==='leg'){q.lage+=1;q.lt=30;q.vy=9;funk(q,'Ausweichbefehl, wir steigen','warn')}else durchstarten(q,'Ausweichbefehl vom Bordsystem, wir steigen',60)}}}else if(d<R*1.5&&h<250)W.warn.push([a,b,0]);
  if(a.ph==='end'&&b.ph==='end'&&a.r===b.r){const[v,n]=uVon(a)<uVon(b)?[a,b]:[b,a];if(uVon(n)-uVon(v)<wirbel(v.T.kl,n.T.kl)*.92&&klN[v.T.kl]>klN[n.T.kl]&&uVon(n)<9e3)n.wirbel=1}}
 const B=W.fl.filter(p=>p.boden&&p.ph!=='gate'||!p.boden&&p.y<25);for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(Math.max(a.v,b.v)<14||Math.abs(a.y-b.y)>12)continue;const d=hyp(a.x-b.x,a.z-b.z);if(d<(a.T.L+b.T.L)*.42)return unfall(a,b);const s=a.v>b.v?a:b,o=s===a?b:a,v=dv(s.k),vor=(o.x-s.x)*v.x+(o.z-s.z)*v.z,ne=Math.abs((o.x-s.x)*v.z-(o.z-s.z)*v.x);if(s.v>25&&vor>0&&vor<420&&ne<55&&!(o.v>s.v*.8)&&!s.beinah){s.beinah=1;vorfall(3,`Beinahe-Zusammenstoß auf der Bahn: ${s.id} und ${o.id}`,250,s)}}}
function unfall(a,b){if(W.aus)return;W.aus={art:'unfall',txt:`${a.id} und ${b.id} sind zusammengestoßen. Die Schicht ist beendet.`,a,b};a.v=b.v=0;vorfall(4,'Zusammenstoß',1500,a)}
/* Runway-Alarm: Anflug oder Startlauf und etwas auf der Bahn */
function bahnAlarm(){const L=[];for(const p of W.fl){if(p.ph==='end'&&uVon(p)<2200){const h=hindernis(p.r,p.d,p,p.x);if(h)L.push([p,h])}if(p.ph==='start'&&!p.abbr){const h=hindernis(p.r,p.d,p,p.x+p.d*70);if(h)L.push([p,h])}}return L}
/* ── Zeitschritt ── */
function weltSchritt(dt){if(W.aus)return;W.t+=dt;lageSchritt?.(dt);
 while(W.plan.length&&W.plan[0].t<=W.t){const o=W.plan[0],eng=W.fl.some(p=>p.ph==='leg'&&Math.sign(p.x)===(o.sx||0)&&Math.abs(p.x)>11500&&Math.sign(p.z-zr('S'))===(o.sd||0));if(eng){o.t=W.t+12;W.plan.sort((a,b)=>a.t-b.t);break}W.plan.shift();const{t,...q}=o;ankommen(q)}
 for(const p of W.fl){if(LUFT[p.ph])luft(p,dt);else switch(p.ph){
  case'rollaus':folgen(p,dt);if(p.nachAbbruch&&p.v<1)p.nachAbbruch=0;if(!aufBahn(p,p.r)&&p.v<12){if(p.wk2){p.ph='roll';p.wk2=0}else if(p.s>=p.weg.len-1.5||p.v<.1){p.ph='frei';bitte(p,'gate',`Bahn ${bsag(p.r,p.d)} verlassen`+(p.ab?', erbitten Rollen':`, erbitten Rollen zu Stand ${p.stand||'?'}`))}}break;
  case'roll':{if(p.raus&&p.z<ZA+6&&p.gasse&&p.s>60){p.gasse=null;p.raus=0}folgen(p,dt);if(p.s>=p.weg.len-.6&&p.v<.3){if(p.ziel){if(hyp(nase(p).x-STAND[p.ziel].x,nase(p).z-STAND[p.ziel].z)<3)andocken(p)}else if(p.hk){p.ph='halt';p.knN=p.hk;p.knV=p.wk?.at(-2);bitte(p,'abflug',`Rollhalt ${KN[p.hk].name}, abflugbereit Bahn ${bsag(p.r,p.d)}`)}}break}
  case'push':zurueck(p,dt);break;case'gate':amStand(p);break;
  case'auf':folgen(p,dt);if(p.weg&&p.s>=p.weg.len-22&&p.frei.start||p.s>=p.weg.len-1){if(p.frei.start){const h=W.sicht>600&&hindernis(p.r,p.d,p,p.x+p.d*(p.T.rb+40));if(h&&!p.gewarnt){p.gewarnt=1;p.frei.start=false;funk(p,`Bahn vor uns belegt (${h.id}), halten Position`,'warn')}else{p.ph='start';p.startT=W.t;wirbelStart(p)}}else if(!p.req&&p.v<.2)bitte(p,'start','aufgerollt, startbereit')}break;
  case'start':rollstart(p,dt);break;
  case'wende':p.wT-=dt;if(p.wT<32&&p.wT>2){const m={x:p.x+Math.sin(p.k)*p.T.rb*.4,z:p.z-Math.cos(p.k)*p.T.rb*.4};p.k+=PI/30*dt;p.x=m.x-Math.sin(p.k)*p.T.rb*.4;p.z=m.z+Math.cos(p.k)*p.T.rb*.4}if(p.wT<=0){p.ph='frei';p.v=0;p.weg=null;bitte(p,'gate','gewendet, erbitten neuen Rollweg')}break}
  if(p.req){const w=W.t-p.req.t0;if(w>80*(p.req.n+1)&&p.req.n<4){p.req.n++;punkt(-12,'Wartender Funkspruch',p);if(p.req.n<3)funk(p,'warten noch: '+p.req.txt,'bitte')}}}
 if(W.fl.some(p=>p.weg_))W.fl=W.fl.filter(p=>!p.weg_);staffelung(dt)}
function wirbelStart(p){const l=W.letzt[p.r];if(!l||l.lan)return;const t=W.t-l.t,soll=klN[l.kl]>klN[p.T.kl]?(l.kl==='H'?55:40):0;if(t<soll)vorfall(1,`${p.id}: Start in die Wirbelschleppe (${Math.round(t)} statt ${soll} s)`,50,p)}
/* ───── Befehle: eine Liste für Bedienung und Kollegen. {id,t Beschriftung,nein Grund,arg Auswahl} ───── */
const PLATZ={ein:'anflug',bahn:'anflug',tempo:'anflug',kreis:'anflug',warte:'anflug',land:'turm',durch:'turm',auf:'turm',start:'turm',abbr:'turm',ab:'turm',quer:'turm',licht:'turm',gate:'boden',push:'boden',rollB:'boden',rollG:'boden',halt:'boden',weiter:'boden',schlepp:'boden'};
const abZeit=p=>{const l=W.letzt[p.r];if(!l||l.lan)return 0;const s=klN[l.kl]>klN[p.T.kl]?(l.kl==='H'?55:40):l.zi===p.zi?32:18;return Math.max(0,Math.ceil(s-(W.t-l.t)))};
function befehle(p){const B=[],n=(id,t,nein,o)=>B.push({id,t,nein:nein||'',...o}),zwei=istDa('bahnN'),and=p.r==='S'?'N':'S',stumm=p.not?.art==='funk'&&!p.not.licht;
 if(p.ph==='leg'||p.ph==='durch'||p.ph==='quer'||p.ph==='end'){const u=uVon(p);if(p.ph==='leg'){const e=einMoeglich(p);n('ein','Eindrehen zum Endanflug',e===true?'':e)}if(p.ph==='end'||p.ph==='quer')n('land','Landung frei',p.frei.land?'schon freigegeben':p.ph==='quer'?'erst im Endanflug':'');
  if(p.ph!=='durch'&&zwei&&(p.ph==='leg'||p.ph==='quer'||u>4200))n('bahn','Anflug auf Bahn '+bname(and,p.d),'',{arg:and});if(p.ph!=='durch'&&u>4200||p.ph==='leg')for(const[i,t]of[[2,'Schneller'],[1,'Normales Tempo'],[0,'Langsamer']])if(Math.abs(i-p.sp)===1)n('tempo',t,'',{arg:i});
  if(p.ph==='leg'){if(!p.warte)n('kreis','Einen Vollkreis fliegen',p.kreis>0?'dreht schon':'');n('warte',p.warte?'Warteschleife beenden':'Warteschleife')}if(p.ph==='end')n('durch','Durchstarten')}
 if(p.ph==='rollaus'||p.ph==='frei'||p.ph==='roll'||p.ph==='bereit'||p.ph==='halt'){const heim=!p.ab||p.heim;if(p.ph==='halt'){n('auf','Aufrollen und warten');n('start','Start frei','')}
  const st=p.stopps?.find(q=>!q.frei&&q.r);if(st&&(p.ph==='roll')&&st.s-p.s<260){const g=gegenueber(p,st.r);n('quer',`Bahn ${bname(st.r,W.d)} queren`,g?`gegenüber steht ${g.id}`:'')}
  if(heim){if(p.ph!=='halt')n('rollG','Rollen zu Stand '+(p.stand||'?'),p.ph==='rollaus'&&p.v>24?'noch zu schnell':!p.stand?'kein Stand zugewiesen':standBelegt(p.stand,p)?`Stand ${p.stand} ist belegt`:p.ziel===p.stand&&p.ph==='roll'?'':'',{arg:p.stand})}
  else if(p.ph!=='rollaus'){if(p.ph!=='halt')n('rollB','Rollen zur Bahn','',{wahl:1});else n('rollB','Anderer Startpunkt','erst wenden lassen',{wahl:1})}
  if(p.ph==='roll'){n(p.haltB?'weiter':'halt',p.haltB?'Weiterrollen':'Position halten')}if((p.ph==='roll'||p.ph==='halt'||p.ph==='frei')&&p.v<.5)n('schlepp','Schlepper: auf der Stelle wenden')}
 if(p.ph==='auf'){n('start','Start frei',p.frei.start?'schon freigegeben':'')}if(p.ph==='auf'&&p.s<14)n('halt','Position halten');if(p.ph==='auf'&&p.s>=14)n('ab','Bahn wieder verlassen',p.v>2?'rollt noch auf':'');if(p.ph==='start')n('abbr','Startabbruch',p.v>p.T.vr*.86?'zu schnell zum Abbrechen':'');
 if(p.ph==='gate'&&p.ab&&p.req?.art==='push'){const s=STAND[p.stand];if(s.quer&&!s.g)for(const r of[-p.d*-1,p.d*-1]){const f=pushFrei(p,r);n('push',(p.T.kl==='L'?'Ausrollen, Nase ':'Zurücksetzen, Nase ')+(r>0?'Ost':'West'),f===true?'':f,{arg:r})}else{const f=pushFrei(p,0);n('push','Zurücksetzen und Anlassen',f===true?'':f,{arg:0})}}
 if(ankunft(p)&&!['gate','leg','end','quer','durch'].includes(p.ph)||p.ph==='leg'||p.ph==='end'||p.ph==='quer')if(!p.ab)n('gate','Anderer Stand','',{wahl:1});
 if(p.ph==='defekt')n('schlepp','Schlepper zum Stand',p.sperrT>0?'Feuerwehr arbeitet noch':'');
 if(stumm)return[{id:'licht',t:'Lichtsignal Grün: Landung frei',nein:p.ph==='end'?'':'erst im Endanflug'}];return B}
function gib(p,id,arg,via){const b=befehle(p).find(q=>q.id===id&&(arg===undefined||q.arg===undefined||q.wahl||q.arg===arg));if(!b)return'geht gerade nicht';if(b.nein&&!b.wahl)return b.nein;const wd=`Wind ${windText(1)}`;
 const ok=(a,r)=>{ich(p,a);if(r)funk(p,r,'rueck');if(p.req)p.req=null;return true};
 switch(id){
 case'ein':ich(p,`drehen Sie ein, Anflug Bahn ${bsag(p.r,p.d)}`);eindrehen(p);return true;
 case'bahn':p.r=arg;if(p.ph==='end')p.gemeldet=0;p.frei.land=false;return ok(`Anflug Bahn ${bsag(arg,p.d)}`,`Anflug Bahn ${bsag(arg,p.d)}`);
 case'tempo':p.sp=arg;return ok(['reduzieren Sie die Geschwindigkeit','normale Geschwindigkeit','erhöhen Sie die Geschwindigkeit'][arg],'verstanden');
 case'kreis':p.kreis=2*PI;return ok('drehen Sie einen Vollkreis','Vollkreis');
 case'warte':p.warte=!p.warte;if(p.warte)p.kreis=2*PI;return ok(p.warte?'Warteschleife, weitere Anweisung folgt':'Warteschleife beenden nach diesem Kreis',p.warte?'gehen in die Warteschleife':'verstanden');
 case'land':p.frei.land=true;return ok(`${wd}, Bahn ${bsag(p.r,p.d)}, Landung frei`,`Landung frei, Bahn ${bsag(p.r,p.d)}`);
 case'licht':p.frei.land=true;p.not.licht=1;W.funk.push({t:W.t,wer:'',text:`Lichtsignal Grün an ${p.id}. Die Maschine wackelt mit den Flügeln.`,kl:'ich'});HOOK.funk(W.funk.at(-1));p.req=null;return true;
 case'durch':ich(p,'starten Sie durch');durchstarten(p,'starten durch',15);return true;
 case'gate':{const s=STAND[arg];if(!s||!passt(p.T,s))return'Stand passt nicht';const q=standBelegt(arg,p);if(q)return`Stand ${arg} ist belegt`;p.stand=arg;p.zugew=1;if(p.ph==='roll'||p.ph==='frei'){p.ziel=null;return gib(p,'rollG',arg)}return ok(`neuer Stand ${arg}`,`Stand ${arg}`)}
 case'rollG':{const L=routeStand(p,p.stand,via);if(!L)return'kein Weg dorthin, Schlepper rufen';const roll=p.ph==='rollaus';setzeWeg(p,L);if(roll){p.weg.v=profil(p.weg,.9);p.wk2=1}else p.ph='roll';p.ziel=p.stand;p.hk=null;p.haltB=false;p.raus=0;p.gasse=null;p.fest=null;return ok(`rollen Sie zu Stand ${p.stand}${weg(L)}`,`Stand ${p.stand}${weg(L)}`)}
 case'push':{p.req=null;p.ph='push';p.an_=0;p.tug=p.T.kl==='L'?3:16;const E=pushWeg(p,pushRi(p,arg));p.weg=wegBauen(E,p.T.kl==='L'?9:24,1);p.s=0;p.v=0;p.gasse=STAND[p.stand].g;p.raus=1;return ok(p.T.kl==='L'?'Ausrollen genehmigt':'Zurücksetzen und Anlassen genehmigt',p.T.kl==='L'?'rollen aus':'setzen zurück')}
 case'rollB':{if(b.nein)return b.nein;const{r,kn}=arg;if(W.zu[r]?.lang)return`Bahn ${bname(r,W.d)} ist gesperrt`;const sp=startpunkte(r,W.d).find(q=>q.kn===kn);if(!sp)return'unbekannter Startpunkt';if(sp.l-90<p.T.weg*(W.griff<.7?1.08:1))return`braucht ${zahl(p.T.weg)} m, dort sind nur ${zahl(sp.l-90)} m`;const d0=p.d,r0=p.r;p.d=W.d;p.r=r;const L=routeBahn(p,kn,via);if(!L){p.d=d0;p.r=r0;return'kein Weg dorthin, Schlepper rufen'}setzeWeg(p,L);if(p.ph==='bereit')p.raus=1;p.ph='roll';p.hk=kn;p.ziel=null;p.haltB=false;p.fest=null;return ok(`rollen Sie zum Rollhalt ${KN[kn].name}, Bahn ${bsag(r,p.d)}${weg(L)}`,`Rollhalt ${KN[kn].name}, Bahn ${bsag(r,p.d)}`)}
 case'halt':if(p.ph==='auf'){p.ph='halt';p.frei={};p.v=0;p.weg=null;return ok('Position halten, Freigabe aufgehoben','halten Position')}p.haltB=true;return ok('halten Sie Position','halten Position');case'weiter':p.haltB=false;p.fest=null;return ok('rollen Sie weiter','rollen weiter');
 case'quer':{const s=p.stopps.find(q=>!q.frei&&q.r);s.frei=true;return ok(`queren Sie Bahn ${bsag(s.r,W.d)}`,`queren Bahn ${bsag(s.r,W.d)}`)}
 case'auf':aufstellen(p,false);return ok(`Bahn ${bsag(p.r,p.d)}, rollen Sie auf und warten Sie`,'rollen auf und warten');
 case'start':if(gegen(p.d)<-10)return`${Math.round(-gegen(p.d))} Knoten Rückenwind, Betriebsrichtung drehen`;if(W.zu[p.r])return`Bahn gesperrt: ${W.zu[p.r].n}`;aufstellen(p,true);return ok(`${wd}, Bahn ${bsag(p.r,p.d)}, Start frei`,`Start frei, Bahn ${bsag(p.r,p.d)}`);
 case'ab':p.ph='rollaus';p.frei={};p.v=3;p.nachAbbruch=1;ausrollen(p);return ok('verlassen Sie die Bahn an der nächsten Ausfahrt','verlassen die Bahn');
 case'abbr':p.abbr=1;punkt(-30,'Startabbruch',p);return ok('Halten Sie sofort an! Startabbruch','brechen ab');
 case'schlepp':if(p.ph==='defekt'){p.ph='frei';p.schlepp=1;W.zu[p.r]&&(W.zu[p.r].frei=1);schleppen(p);return ok('Schlepper ist unterwegs','verstanden')}p.ph='wende';p.wT=44;p.v=0;p.hk=null;p.ziel=null;{const k=p.knV&&KN[p.knV]?p.knV:null;let n=null;if(p.weg)for(const[q,s]of p.weg.kn)if(s<=p.s+2&&KN[q])n=q;const a=p.knN;p.knN=n||k||a;p.knV=null}p.weg=null;p.raus=0;p.gasse=null;punkt(-25,'Schlepper',p);return ok('Schlepper kommt und dreht Sie um','verstanden')}}
const weg=L=>{const A=[];for(const n of L){const k=n[0]==='A'&&n[1]!=='1'?'A':n[0]==='B'?'B':n[0]==='C'?'C':KN[n].name&&n[0]!=='R'?KN[n].name:0;if(k&&A.at(-1)!==k&&!(A.includes(k)))A.push(k)}return A.length?' über '+A.slice(0,4).join(', '):''};
const windText=s=>{const g=Math.round(((W.wind.r*57.3%360)+360)%360/10)*10||360,k=Math.round(W.wind.v*1.94);return s?`${g} Grad, ${k} Knoten`:`${String(g).padStart(3,'0')}° ${k} kt`};
function richtung(d){if(d===W.d)return;W.d=d;funk(null,`Betriebsrichtung ist jetzt ${richt(d)}.`,'info');for(const p of W.fl){if(p.ph==='leg'){p.d=d;if(p.req?.art==='ein')p.req=null}if(['gate','push','bereit'].includes(p.ph))p.d=d}}
