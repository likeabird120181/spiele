/* Nur Tablet: Finger, Reiter, Auswahlblatt */
{const $=i=>document.getElementById(i);BILD.P.dy=innerHeight>880?29:25;BILD.P.li=96;PULT.los();
let ta='zwl';const rt=k=>{ta=k;for(const b of document.querySelectorAll('[data-rt]')){b.setAttribute('aria-selected',b.dataset.rt===k);$('s-'+b.dataset.rt).hidden=b.dataset.rt!==k}PULT.wieder();dispatchEvent(new Event('resize'))};
const zeig=()=>document.body.classList.remove('zuge'),mitte=km=>{const h=$('netz');h.scrollTo({left:BILD.X(km)-h.clientWidth*.32,behavior:'smooth'})};
document.addEventListener('click',e=>{const q=s=>e.target.closest(s),b=q('[data-rt]');if(b){rt(b.dataset.rt);if(b.dataset.rt!=='zwl')document.body.classList.add('zuge')}
 if(!q('#menue'))$('menue').open=false;
 if(q('#netz')||q('#zuege [data-t]')||q('[data-ort]'))zeig();
 if(q('#zuege [data-t]')||q('[data-ort]')||q('#blatt [data-t]')){const w=PULT.wahl,t=SIM.byId(PULT.S,w.t);if(t)mitte(SIM.kmVon(t));else if(w.n)mitte(SIM.N[w.n].km);else if(w.e)mitte(SIM.N[SIM.E[w.e].a].km+2)}
 if(q('[data-k]')){document.body.classList.add('zuge');const t=SIM.byId(PULT.S,PULT.wahl.t);if(t)mitte(SIM.kmVon(t))}
 if(q('#rufband button'))$('rufband').hidden=true});
$('wieder').onclick=zeig;$('bhilfe').onclick=()=>{$('menue').open=false;$('hilfe').showModal()};
$('gross').onclick=()=>{const a=document.body.classList.toggle('nurbild');$('gross').setAttribute('aria-pressed',a);$('gross').textContent=a?'Strecke zeigen':'Ganzes Bild'};
document.addEventListener('ruf',e=>{if(ta==='rufe')return;const m=e.detail,b=$('rufband');b.innerHTML=`<p><b>${m.von}</b><br>${m.txt}</p><div class="kr">${(m.opt.length?m.opt:[['Verstanden','nix']]).map((o,j)=>`<button data-r="${m.id}|${j}">${o[0]}</button>`).join('')}<button data-spaeter>Später</button></div>`;b.hidden=false});
/* Zeit-Weg-Bild: tippen wählt, wischen verschiebt, zwei Finger zoomen, Halten auf der Linie des gewählten Zugs hält ihn zurück */
const cv=$('zwl'),fi=new Map;let ges=0,ab=0,zug=null,lang;const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const griff=(x,y)=>{const S=PULT.S,t=SIM.byId(S,PULT.wahl.t);if(!t||t.fin)return null;let b=null,d=34;for(let i=t.ci;i<t.n.length-1;i++){const n=SIM.N[t.n[i]];if(t.ab[i]||n.k==='MEG'||n.km>67)continue;const gx=BILD.zX(n.km),gy=BILD.zY(PULT.zeitAb(t,i)),q=Math.hypot(gx-x,gy-y);if(q<d){d=q;b={t,i,x:gx,y:gy}}}return b};
const ziehen=()=>{zug.z=Math.max(zug.z||0,BILD.yZ(zug.y));PULT.zusatz({zieh:{x:zug.x,y:BILD.zY(zug.z),txt:`${SIM.N[zug.t.n[zug.i]].name}: ab ${SIM.uhr(zug.z)}`}})};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pos(e);fi.set(e.pointerId,p);ges=0;clearTimeout(lang);if(fi.size===1){const g=griff(...p);if(g)lang=setTimeout(()=>{zug=g;ziehen();navigator.vibrate&&navigator.vibrate(20)},380)}if(fi.size===2){const[a,b]=[...fi.values()];ab=Math.hypot(a[0]-b[0],a[1]-b[1])}};
cv.onpointermove=e=>{const a=fi.get(e.pointerId);if(!a)return;const p=pos(e);fi.set(e.pointerId,p);if(zug){zug.z=Math.max(BILD.yZ(zug.y),Math.round(BILD.yZ(p[1])/30)*30);ziehen();return}ges+=Math.hypot(p[0]-a[0],p[1]-a[1]);if(ges>9)clearTimeout(lang);
 if(fi.size===2){const[u,v]=[...fi.values()],d=Math.hypot(u[0]-v[0],u[1]-v[1]);if(ab>20&&Math.abs(d/ab-1)>.06){PULT.zoom(ab/d);ab=d}}else if(ges>9)PULT.schieb((a[1]-p[1])*(BILD.Z.bis-BILD.Z.von)/(BILD.Z.h-22))};
cv.onpointerup=e=>{clearTimeout(lang);const n=fi.size;fi.delete(e.pointerId);if(zug){const z=Math.round(zug.z);if(z-BILD.yZ(zug.y)>45)PULT.tu(['bis',zug.t.id,zug.i,z]);zug=null;PULT.zusatz({});return}if(n===1&&ges<=9){const f=BILD.treff(...pos(e),26);if(f&&f.kf){rt('konf');document.body.classList.add('zuge');if(PULT.wahl.kf!==f.kf)PULT.kfWahl(f.kf)}else{zeig();PULT.waehle(f&&f.t?{t:f.t}:{})}}};
cv.onpointercancel=e=>{clearTimeout(lang);fi.delete(e.pointerId);zug=null;PULT.zusatz({})}}
