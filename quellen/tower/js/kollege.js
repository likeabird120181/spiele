'use strict';
/* ───── Kollegen: übernehmen auf Wunsch Anflug, Turm oder Boden ───── */
const KOL={t:0};
const wartend=r=>W.fl.filter(p=>p.ab&&p.r===r&&(p.ph==='halt'||p.ph==='roll')),naechsteAn=(r,p0)=>{let b=1e9;for(const p of W.fl)if(p!==p0&&p.r===r&&(p.ph==='end'||p.ph==='quer')){b=Math.min(b,dauerBis(p))}return b};
function kollegen(dt){KOL.t-=dt;if(KOL.t>0||W.aus)return;KOL.t=1;const P=W.platz;if(P.anflug==='kol')kAnflug();if(P.turm==='kol')kTurm();if(P.boden==='kol')kBoden()}
function kAnflug(){if(gegen(W.d)<-5.5&&gegen(-W.d)>5)richtung(-W.d);const zwei=istDa('bahnN'),eta=dauerBis,not=W.fl.find(p=>p.not&&p.ph==='leg'&&p.not.art!=='funk');
 for(const p of W.fl){if(p.ph!=='leg'||p.not?.art==='funk')continue;
  if(!p.bed){p.bed=1;if(zwei){const n=r=>W.fl.filter(q=>q!==p&&!q.ab&&!q.boden&&q.r===r).length,r=W.zu.N?.lang?'S':W.zu.S?.lang?'N':n('N')<=n('S')+2?'N':'S';if(r!==p.r)gib(p,'bahn',r)}}
  if(W.zu[p.r]?.lang&&zwei&&!W.zu[p.r==='S'?'N':'S'])gib(p,'bahn',p.r==='S'?'N':'S');
  const e=einMoeglich(p);if(e!==true)continue;const u=uVon(p),rein=p.dx===p.d;let ok=!W.zu[p.r]?.lang||W.zu[p.r].p?.sperrT<10;if(not&&not!==p&&not.r===p.r)ok=false;const E=eta(p),dep=wartend(p.r).length+W.fl.filter(q=>q.ab&&q.ph==='bereit').length;
  if(W.zelle&&hyp(W.zelle.x-(-p.d*(BAHN[p.r].h+2600)),W.zelle.z-zr(p.r))<W.zelle.r+1500&&!p.not)ok=false;
  const f=W.dienst.find(f=>f.r===p.r&&f.art!=='feuer'&&!f.heim);if(f&&E<170&&!p.not)ok=false;if((W.schnee?.[p.r]||0)>.85)ok=false;
  if(ok&&!p.not)for(const q of W.fl)if(q!==p&&q.r===p.r&&(q.ph==='quer'||q.ph==='end')){const e2=eta(q),vor=e2<E?q:p,nach=vor===q?p:q,s=Math.max((dep&&p.r==='S'?104:dep?90:64),wirbel(vor.T.kl,nach.T.kl)*1.12/nach.T.va);if(Math.abs(e2-E)<s+(vor.T.va<nach.T.va?(nach.T.va-vor.T.va)*1.3:0)){ok=false;break}}
  if(p.sp!==1&&p.kreis)gib(p,'tempo',1);if(ok)gib(p,'ein');else if(rein?u<6900:u>13600){if(!(p.kreis>0))gib(p,'kreis')}}}
function kTurm(){for(const a of W.fl)if(a.ph==='end'&&a.sp>0&&uVon(a)>5e3)for(const b of W.fl)if(b!==a&&b.ph==='end'&&b.r===a.r&&uVon(b)<uVon(a)&&uVon(a)-uVon(b)<wirbel(b.T.kl,a.T.kl)*1.25){gib(a,'tempo',a.sp-1);break}
if(W.fl.some(p=>p.not?.feu&&(p.not.art!=='x'))&&!W.feuer)feuerwehr(W.fl.find(p=>p.not?.feu).r);
 for(const r of istDa('bahnN')?['S','N']:['S']){const G=()=>!W.dienst.some(f=>f.r===r&&f.art!=='feuer'&&!f.heim);if((W.schnee?.[r]||0)>.5&&G())dienst('raeum',r);if(W.voegel?.r===r&&!W.voegel.weg&&G())dienst('vogel',r);if(W.fremd?.r===r&&G())dienst('insp',r);
  const warteF=W.dienst.some(f=>f.r===r&&f.art!=='feuer'&&f.ph==='hin'&&!f.P.length),tA=naechsteAn(r),h=hindernis(r,1,null),auf=W.fl.find(p=>p.r===r&&(p.ph==='auf'||p.ph==='start'));
  const E=W.fl.filter(p=>p.ph==='end'&&p.r===r).sort((a,b)=>uVon(a)-uVon(b))[0];if(E&&!E.frei.land&&uVon(E)<4200&&!(auf&&auf.v<20)&&!hindernis(r,E.d,E,E.x))gib(E,E.not?.art==='funk'?'licht':'land');
  for(const p of W.fl){const s=p.ph==='roll'&&p.was?.r===r&&p.v<.6;if(s&&!h&&!auf&&tA>32)gib(p,'quer')}
  if(auf&&auf.ph==='auf'&&!auf.frei.start&&!hindernis(r,auf.d,auf,auf.x+auf.d*50)&&abZeit(auf)<=0&&tA>30){if(gib(auf,'start')!==true&&gegen(auf.d)<-10)gib(auf,'ab')}
  if(warteF)continue;const q=W.fl.filter(p=>p.r===r&&p.ph==='halt'&&p.hk).sort((a,b)=>(a.frist||1e9)-(b.frist||1e9)||a.req?.t0-b.req?.t0)[0];
  if(q&&!auf){if(q.d!==W.d){if(!W.fl.some(p=>p.r===r&&p.ph==='roll'&&p.was?.r))gib(q,'schlepp');continue}if(W.gast?.ph==='quer'&&Math.abs(W.gast.z)<2500)continue;if(!h&&tA>50+(q.T.kl==='H'?8:0)&&abZeit(q)<=0&&!W.fl.some(p=>p.was?.r===r&&p.was.frei))gib(q,'start');else if(tA>84&&(h&&!h.fz&&h.ph==='rollaus'||!h))gib(q,'auf')}}
 if(W.gast?.gem&&W.gast.ph==='an'&&['S','N'].every(r=>naechsteAn(r)>65&&!W.fl.some(p=>p.r===r&&(p.ph==='auf'||p.ph==='start'||p.ph==='steig'&&p.y<500))))gastFrei();
 for(const p of W.fl)if(p.ph==='defekt'&&!(p.sperrT>0))gib(p,'schlepp')}
function kBoden(){const nS=W.fl.filter(p=>p.ab&&['roll','halt','bereit','push'].includes(p.ph)).length;for(const p of W.fl){
  if((p.ph==='rollaus'&&p.v<15||p.ph==='frei')&&(!p.ab||p.heim)&&!p.wk2){if(!p.stand||standBelegt(p.stand,p)){const s=bestStand(p);if(s)p.stand=s;else continue}gib(p,'rollG',p.stand)}
  else if(p.req?.art==='push'&&nS<7&&!(W.zu.S?.lang&&W.zu.S.p?.sperrT>20)){const s=STAND[p.stand];if(s.quer&&!s.g){if(gib(p,'push',-p.d)!==true&&W.t-p.req.t0>60)gib(p,'push',p.d)}else gib(p,'push',0)}
  else if(p.ab&&(p.ph==='bereit'||p.ph==='frei'&&!p.heim||p.ph==='roll'&&p.d!==W.d&&!p.was)){let sp=startpunkte('S',W.d).map(q=>({r:'S',...q}));if(istDa('bahnN')&&(wartend('S').length>3&&(p.nr%2)||W.zu.S?.lang))sp=startpunkte('N',W.d).map(q=>({r:'N',...q}));const n=q=>W.fl.filter(a=>a.hk===q.kn&&(a.ph==='roll'||a.ph==='halt')).length,g=sp.filter(q=>q.l-90>=p.T.weg*(W.griff<.7?1.08:1));const quert=q=>W.fl.some(a=>a!==p&&!a.ab&&a.boden&&a.ph==='roll'&&a.wk?.includes(q.kn)&&a.z<-400);const k=g.length>1&&!quert(g[1])&&(p.T.kl==='L'||n(g[0])>2&&n(g[1])<1)?g[1]:g[0];if(k)gib(p,'rollB',{r:k.r,kn:k.kn})}
  else if(p.fest&&p.steht>16){const q=p.fest;if(p.nr>q.nr||!q.fest)gib(p,'schlepp')}}}
