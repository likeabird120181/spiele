/* Nur PC: Maus, Tastatur, Ziehen im Zeit-Weg-Bild, Rechtsklick */
{const $=i=>document.getElementById(i),{N,uhr,zn,byId,plus,spaet}=SIM;PULT.los();
const rt=k=>{for(const b of document.querySelectorAll('[data-rt]')){b.setAttribute('aria-selected',b.dataset.rt===k);$(b.dataset.rt).hidden=b.dataset.rt!==k}PULT.schieb(0)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(b)rt(b.dataset.rt);else if(e.target.closest('#netz,#zuege [data-t],#rufe [data-ort],[data-k]'))rt('tafel');if(!e.target.closest('#km'))$('km').hidden=true;if(!e.target.closest('#menue'))$('menue').open=false});
$('bhilfe').onclick=()=>$('hilfe').showModal();
const cv=$('zwl'),pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let zug=null,weg=null;
/* Knoten des gewählten Zugs unter der Maus: dort lässt sich die Abfahrt nach unten ziehen */
const griff=(x,y)=>{const S=PULT.S,t=byId(S,PULT.wahl.t);if(!t||t.fin)return null;for(let i=t.ci;i<t.n.length-1;i++){if(t.ab[i]||t.n[i]==='MEG'||N[t.n[i]].km>67)continue;const gx=BILD.zX(N[t.n[i]].km),gy=BILD.zY(PULT.zeitAb(t,i));if(Math.abs(gx-x)<13&&Math.abs(gy-y)<14)return{t,i,x:gx,y:gy}}return null};
cv.onpointerdown=e=>{if(e.button)return;const[x,y]=pos(e);cv.setPointerCapture(e.pointerId);const g=griff(x,y);if(g)zug={...g,y0:y};else weg={y,ges:0}};
cv.onpointermove=e=>{const[x,y]=pos(e),S=PULT.S;if(zug){const z=Math.max(BILD.yZ(zug.y),BILD.yZ(y));zug.z=Math.round(z/30)*30;PULT.zusatz({zieh:{x:zug.x,y:BILD.zY(zug.z),txt:`${N[zug.t.n[zug.i]].name}: ab ${uhr(zug.z)}`}});return}
 if(weg){weg.ges+=Math.abs(y-weg.y);if(weg.ges>5){PULT.schieb((weg.y-y)*(BILD.Z.bis-BILD.Z.von)/(BILD.Z.h-22));cv.style.cursor='grabbing'}weg.y=y;return}
 const g=griff(x,y),f=BILD.treff(x,y,11),t=f&&f.t&&byId(S,f.t),k=f&&f.kf&&PULT.pr&&PULT.pr.kf.find(q=>q.key===f.kf);cv.style.cursor=g?'ns-resize':f?'pointer':'crosshair';PULT.zusatz({zeiger:[x,y]});
 const tip=$('tip');tip.hidden=!(g||t||k);if(!tip.hidden){tip.textContent=g?`${N[g.t.n[g.i]].name}: nach unten ziehen, um ${zn(g.t)} zurückzuhalten`:k?`Konflikt ${uhr(k.t)}: anklicken für Vorschläge`:`${zn(t)} nach ${t.nach}, ${plus(spaet(S,t))}`;tip.style.left=Math.min(innerWidth-tip.offsetWidth-8,e.clientX+14)+'px';tip.style.top=e.clientY+16+'px'}};
cv.onpointerup=e=>{const[x,y]=pos(e);if(zug){if(zug.z&&y-zug.y0>6)PULT.tu(['bis',zug.t.id,zug.i,zug.z]);zug=null;PULT.zusatz({});return}if(weg&&weg.ges<=5){const f=BILD.treff(x,y,12);if(f&&f.kf){if(PULT.wahl.kf!==f.kf)PULT.kfWahl(f.kf)}else PULT.waehle(f&&f.t?{t:f.t}:{});rt('tafel')}weg=null;cv.style.cursor=''};
cv.onpointercancel=()=>{zug=weg=null;PULT.zusatz({})};cv.onpointerleave=()=>{if(!zug){$('tip').hidden=true;PULT.zusatz({})}};
cv.addEventListener('wheel',e=>{e.preventDefault();e.ctrlKey?PULT.zoom(e.deltaY>0?1.15:.87):PULT.schieb(e.deltaY*2.5)},{passive:false});
/* Rechtsklick auf einen Zug */
document.addEventListener('contextmenu',e=>{let id=e.target.closest('[data-t]')?.dataset.t;if(e.target===cv){const f=BILD.treff(...pos(e),12);id=f&&f.t}if(!id)return;e.preventDefault();const S=PULT.S,t=byId(S,id);if(!t||t.fin)return;PULT.waehle({t:id});rt('tafel');
 const km=$('km'),o=S.tr.filter(o=>o!==t&&!o.fin&&o.dir===t.dir&&o.on&&(o.k==='S')===(t.k==='S')&&!N[t.n[t.ci]].neben).map(o=>({o,d:(SIM.kmVon(t)-SIM.kmVon(o))*t.dir})).filter(x=>x.d>0).sort((a,b)=>a.d-b.d)[0];let h=`<p><b>${zn(t)}</b> ${plus(spaet(S,t))}</p>`;
 if(o){let q=0;for(let i=t.ri;i<t.n.length-1&&q<3;i++){const k=t.n[i];if(t.ab[i]||N[k].rand||!N[k].g.some(g=>g.l>=t.l&&SIM.darf(t.dir>0?g.L:g.R,t.dir>0?'FR':'FM',t.dir))||t.k==='S')continue;q++;h+=`<button data-a='${JSON.stringify(['ueber',t.id,i,o.o.id])}'>In ${N[k].name} von ${zn(o.o)} überholen lassen</button>`}}
 let i=t.ri;while(i<t.n.length-1&&t.ab[i])i++;if(i<t.n.length-1){const z=Math.round(Math.max(S.now,PULT.zeitAb(t,i)));h+=`<button data-a='${JSON.stringify(['bis',t.id,i,z+300])}'>In ${N[t.n[i]].name} 5 Minuten zurückhalten</button>`;if(t.d[i]&&(t.d[i].bis>S.now||t.d[i].wf&&t.d[i].wf.length))h+=`<button data-a='${JSON.stringify(['frei',t.id,i])}'>Warten in ${N[t.n[i]].name} aufheben</button>`}
 km.innerHTML=h;km.hidden=false;km.style.left=Math.min(innerWidth-km.offsetWidth-8,e.clientX)+'px';km.style.top=Math.min(innerHeight-km.offsetHeight-8,e.clientY)+'px'});
document.addEventListener('click',e=>{if(e.target.closest('#km button'))setTimeout(()=>$('km').hidden=true,0)});
addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(k===' '&&!e.target.closest('button,summary,[tabindex]')||k==='p'){e.preventDefault();PULT.pause()}else if('12345'.includes(k))PULT.setTempo([1,5,10,30,60][k-1]);else if(k==='escape'){$('km').hidden=true;PULT.waehle({})}
 else if(k==='k'){const l=PULT.pr?PULT.pr.kf:[];if(l.length){const j=l.findIndex(x=>x.key===PULT.wahl.kf);PULT.kfWahl(l[(j+1)%l.length].key);rt('tafel')}}else if(k==='v'){const v=PULT.vors[PULT.wahl.kf];if(v&&v[0]){v[0].a.forEach(a=>PULT.tu(a))}else PULT.melde('Wähle zuerst mit K einen Konflikt.')}})}
