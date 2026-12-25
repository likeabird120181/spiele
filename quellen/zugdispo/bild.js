/* Zeichnen: Streckenspiegel (SVG) und Zeit-Weg-Bild (Canvas). Beide nutzen dieselbe Kilometerachse. */
const BILD=(()=>{
const{N,E,KETTE,kmVon,zn,byId,uhr,spaet,zuBei,nebenan,gl}=SIM,F0={F:'#c4142b',R:'#1d5cc0',S:'#14804a',G:'#e4e6e1'},ZF={F:'#c4142b',R:'#1d5cc0',S:'#14804a',G:'#2b2b2b'},K0=9.77,K1=67.6;
const P={w:1200,li:92,re:78,dy:23,oben:40};
const X=km=>P.li+(km-K0)*(P.w-P.li-P.re)/(K1-K0),Y=y=>P.oben+(y+3)*P.dy+P.dy/2,H=()=>P.oben+11*P.dy+8;
const kmX=x=>K0+(x-P.li)*(K1-K0)/(P.w-P.li-P.re);
const kn=(k,d)=>N[k].rand?0:d,GZ=.75,HZ=1.3;
const LI={KM:5,KR:6,AM:1,AR:2};
const eX=(e,s)=>{const n=N[s<0?e.a:e.b];let k=n.km;if(n.k==='MEG')k=40.7;if(n.k==='SAL'||n.k==='KUF')k=K1;return X(k)+(n.rand?0:(s<0?1:-1)*(X(HZ)-X(0)))};
function grund(){let h='';const w=X(GZ)-X(0),v=X(HZ)-X(0);
 for(const k of KETTE.slice(1)){const n=N[k],x=X(n.km);h+=`<rect class="bhf" x="${x-v}" y="${P.oben-4}" width="${2*v}" height="${11*P.dy+8}"/>`}
 for(const k of KETTE.slice(1)){const n=N[k],x=X(n.km);for(const g of n.g)for(const[sd,l]of[[-1,g.L],[1,g.R]])for(const q of new Set(l.map(z=>z.slice(0,2).replace(/[+-]/,'')))){const e=Object.values(E).find(e=>e.g===q&&(sd<0?e.b:e.a)===k);if(e)h+=`<path class="${e.y===g.y?'gl':'wv'}" d="M${x+sd*w} ${Y(g.y)}L${x+sd*v} ${Y(e.y)}"/>`}}
 for(const e of Object.values(E))h+=`<path class="gl" d="M${eX(e,-1)} ${Y(e.y)}H${eX(e,1)}"/>`+e.hp.map(k=>`<path class="hp" d="M${X(k)} ${Y(e.y)-6}v12"/>`).join('');
 for(const k of KETTE.slice(1)){const n=N[k],x=X(n.km);for(const g of n.g){h+=(g.b?`<path class="bst" d="M${x-w*.8} ${Y(g.y)+(g.y%2?-1:1)*5.5}H${x+w*.8}"/>`:'')+`<path class="gl" d="M${x-w} ${Y(g.y)}H${x+w}"/><text class="gn" x="${x}" y="${Y(g.y)+4}">${g.n}</text>`}}
 h+='<g id="dyn"></g>';
 for(const e of Object.values(E)){const a=eX(e,-1),b=eX(e,1);h+=`<rect class="tr" data-e="${e.id}" x="${a}" y="${Y(e.y)-P.dy/2}" width="${b-a}" height="${P.dy}"><title>${SIM.gname(e.id)}</title></rect>`}
 for(const k of KETTE.slice(1)){const n=N[k],x=X(n.km);for(const g of n.g)h+=`<rect class="tr" data-g="${k}:${g.n}" x="${x-v}" y="${Y(g.y)-P.dy/2}" width="${2*v}" height="${P.dy}"><title>${n.name} Gleis ${g.n}${g.l?', Nutzlänge '+g.l+' m':''}${g.b?', Bahnsteig':''}</title></rect>`;
  h+=`<g class="kopf" data-n="${k}" tabindex="0" role="button" aria-label="${n.name}"><rect x="${x-v-5}" y="2" width="${2*v+10}" height="${P.oben-8}" rx="4"/><text x="${x}" y="${P.oben-16}">${k}</text></g>`}
 h+=`<text class="rd" x="8" y="${Y(3)+4}">München Ost</text><text class="rd" x="8" y="${Y(-2)+4}">Güterring</text><text class="rd" x="${X(40.7)+5}" y="${Y(-1)+4}">Ebersberg</text><text class="rd" x="${X(K1)+6}" y="${Y(1.5)+4}">Salzburg</text><text class="rd" x="${X(K1)+6}" y="${Y(5.5)+4}">Kufstein</text>`;
 h+='<g id="zug"></g>';return h}
function xy(t,s){let i=t.ci;while(i>0&&s<t.S[i])i--;while(i<t.n.length-2&&s>=t.S[i+1])i++;const o=s-t.S[i],L=t.S[i+1]-t.S[i],a=t.n[i],b=t.n[i+1],gy=(j)=>{const g=gl(t.n[j],t.tk[j]||t.rt&&t.rt[j]&&t.rt[j].tr);return g?g.y:null},e=E[t.ek[i]||t.rt&&t.rt[i]&&t.rt[i].e];
 let km=kmVon(t,s);if(a==='MEG'||b==='MEG')km=Math.min(km,40.7);const ya=gy(i),yb=gy(i+1),ye=e?e.y:ya;let y=ye;const m=(u,v,q)=>u+(v-u)*Math.max(0,Math.min(1,q));
 if(ya!==null&&o<HZ*1000)y=m(ya,ye,(o-GZ*1000)/((HZ-GZ)*1000));else if(yb!==null&&o>L-HZ*1000)y=m(ye,yb,(o-L+HZ*1000)/((HZ-GZ)*1000));return[X(Math.max(K0-.6,Math.min(K1,km))),Y(y)]}
function linie(t,a,b){const p=[],q=new Set([a,b]);for(const s of t.S)for(const d of[-HZ,-GZ,GZ,HZ]){const x=s+d*1000;if(x>a&&x<b)q.add(x)}for(const s of[...q].sort((x,y)=>x-y)){const[x,y]=xy(t,s);p.push(x.toFixed(1)+' '+y.toFixed(1))}return'M'+p.join('L')}
function netz(svg,S,wahl){ // bewegliche Teile
 let h='',z='';for(const e of Object.values(E)){const a=eX(e,-1),b=eX(e,1),y=Y(e.y),u=zuBei(S,e.id,S.now),bald=!u&&S.zu.find(q=>q.e.includes(e.id));
  if(u)h+=`<path class="zu ${u.art}" d="M${a} ${y}H${b}"/>`;else if(bald)h+=`<path class="bald" d="M${a} ${y}H${b}"/>`;
  if(S.la[e.id])h+=`<path class="la" d="M${a} ${y+5}H${b}"/>`;
  if(S.gwb[e.id]){const m=(a+b)/2;h+=`<path class="gwb" d="M${m-14} ${y}l8 -5v10zM${m+14} ${y}l-8 -5v10z"/>`}
  if(S.si[e.id]){const l=e.d>0;h+=`<circle class="sig" cx="${l?a+6:b-6}" cy="${y}" r="6"/>`}}
 for(const k in S.ws){const[n,g]=k.split(':'),x=X(N[n].km),y=Y(gl(n,g).y);h+=`<path class="def" d="M${x-7} ${y-7}l14 14m0 -14l-14 14"/>`}
 const akt=S.tr.filter(t=>t.on&&!t.fin),w=byId(S,wahl&&wahl.t),rand={};
 if(w&&!w.fin){SIM.frisch(S,w);h+=`<path class="plan" stroke="${F0[w.k]}" d="${linie(w,Math.max(0,w.s),w.S[w.S.length-1])}"/>`;w.n.forEach((k,i)=>{if(i<w.ri+(w.tk[w.ri]?1:0)||N[k].rand)return;for(const g of N[k].g)if(g.y!==undefined&&(w.dir>0?g.L:g.R).some(q=>(w.k==='S'?'S':'F')===q[0])&&(w.dir>0?g.R:g.L).some(q=>(w.k==='S'?'SE':'FAK').includes(q[0])))h+=`<rect class="frei" x="${X(N[k].km)-X(GZ)+X(0)}" y="${Y(g.y)-6}" width="${2*(X(GZ)-X(0))}" height="12" rx="6"/>`})}
 for(const t of akt){if(t.auth>t.s+20)h+=`<path class="fs" d="${linie(t,t.s,t.auth)}"/>`}
 for(const t of akt){if(t.s>0)h+=`<path class="zg" stroke="${F0[t.k]}" d="${linie(t,Math.max(0,t.s-Math.max(t.l,350)),t.s)}"/>`;
  let[x,y]=xy(t,Math.max(0,t.s-Math.max(t.l,350)/2));if(!t.ri&&!t.rk){const q=t.n[0]+(t.k==='S');rand[q]=rand[q]||0;const n=rand[q]++;if(n>2)continue;y=Y((E[t.rt&&t.rt[0].e]||{y:3}).y);x=t.dir>0?P.li-16-n*4:P.w-P.re+16+n*4;if(n)y+=n*8}
  const d=spaet(S,t),m=Math.trunc(d/60),nr=String(t.nr),b=nr.length*6.7+15,b2=m>=3?String(m).length*6.7+13:0,B=b+b2,an=wahl&&wahl.t===t.id,steht=t.v<.5&&t.why&&!['halt','ende'].includes(t.why.k);x=Math.max(B/2+2,Math.min(P.w-B/2-2,x));
  z+=`<g class="zn${an?' an':''}${steht?' st':''}" data-t="${t.id}" transform="translate(${(x-B/2).toFixed(1)} ${(y-8.5).toFixed(1)})"><title>${zn(t)} ${t.von}–${t.nach}</title><rect class="tr" x="-4" y="-5" width="${B+8}" height="27"/><path class="k" fill="${F0[t.k]}" d="${t.dir>0?`M0 0H${B-5}L${B+2} 8.500L${B-5} 17H0z`:`M${B} 0H5L-2 8.500L5 17H${B}z`}"/>${b2?`<path fill="#ffd23c" d="M${t.dir>0?b-5:b-1} 1.500h${b2-1}v14h-${b2-1}z"/><text x="${b+b2/2-(t.dir>0?5:1)}" y="13" fill="#221b00">+${m}</text>`:''}<text x="${b/2-(t.dir>0&&b2?2:0)+(t.dir<0?1:0)}" y="13" fill="${t.k==='G'?'#16191a':'#fff'}">${nr}</text></g>`}
 svg.querySelector('#dyn').innerHTML=h;svg.querySelector('#zug').innerHTML=z}
/* ---------- Zeit-Weg-Bild: Weg waagerecht wie der Streckenspiegel, Zeit nach unten ---------- */
const Z={von:0,bis:0,h:0,w:0,li:0,re:0,kopf:22,tref:[],kf:[]};
const zX=km=>Z.li+(km-K0)*(Z.w-Z.li-Z.re)/(K1-K0),zY=t=>Z.kopf+(t-Z.von)*(Z.h-Z.kopf)/(Z.bis-Z.von),yZ=y=>Z.von+(y-Z.kopf)*(Z.bis-Z.von)/(Z.h-Z.kopf);
function zwl(cv,S,p,o){const r=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(w<60||h<60)return;if(cv.width!==Math.round(w*r)||cv.height!==Math.round(h*r)){cv.width=Math.round(w*r);cv.height=Math.round(h*r)}
 const c=cv.getContext('2d');c.setTransform(r,0,0,r,0,0);Object.assign(Z,{w,h,li:o.li,re:o.re,von:o.von,bis:o.bis});c.fillStyle='#fff';c.fillRect(0,0,w,h);
 const f=(g,sz)=>c.font=`${g} ${sz}px "Barlow Condensed",Barlow,sans-serif`,yn=zY(S.now);
 c.save();c.beginPath();c.rect(0,Z.kopf,w,h-Z.kopf);c.clip();
 c.fillStyle='#eef0ec';c.fillRect(Z.li,Z.kopf,w-Z.li-Z.re,Math.max(0,yn-Z.kopf));
 for(const z of S.zu)for(const e of z.e){const a=zX(N[E[e].a].km),b=zX(N[E[e].b].km),y0=Math.max(Z.kopf,zY(z.von)),y1=Math.min(h,zY(z.bis));if(y1<=y0)continue;const m=z.e.length>1?0:(b-a)/2,x0=e.startsWith('FR')?a+m:a;c.save();c.beginPath();c.rect(x0,y0,(b-a)-m,y1-y0);c.clip();c.fillStyle=z.art==='bau'?'#ffe3b5':'#ffd0cc';c.fillRect(x0,y0,b-a,y1-y0);c.strokeStyle=z.art==='bau'?'#e79a2b':'#dc6058';c.lineWidth=1;c.beginPath();for(let q=y0-(y0%9)-(b-a);q<y1+9;q+=9){c.moveTo(x0,q);c.lineTo(x0+b-a,q+(b-a))}c.stroke();c.restore()}
 const st=(Z.bis-Z.von)/(h-Z.kopf)>14?1800:600;for(let t=Math.ceil(Z.von/300)*300;t<Z.bis;t+=300){const y=zY(t),g=t%st===0;c.strokeStyle=g?'#b9bfb8':'#e3e6e1';c.lineWidth=t%3600===0?1.6:1;c.beginPath();c.moveTo(Z.li,y);c.lineTo(w-Z.re,y);c.stroke();if(g){f(600,14);c.fillStyle='#30383a';c.textAlign='right';c.textBaseline='middle';if(Math.abs(y-yn)>18)c.fillText(uhr(t),Z.li-8,y)}}
 for(const k of KETTE){const x=zX(N[k].km);c.strokeStyle='#8b948f';c.lineWidth=1.2;c.beginPath();c.moveTo(x,Z.kopf);c.lineTo(x,h);c.stroke()}
 Z.tref=[];const strich=(pts,col,b,a,dash)=>{if(pts.length<2)return;c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=b;c.setLineDash(dash||[]);c.beginPath();pts.forEach((q,i)=>{const x=zX(q[1]),y=zY(q[0]);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();c.setLineDash([]);c.globalAlpha=1};
 const sel=o.wahl,off=k=>k==='MEG',main=(t,km)=>km>=K0-.01&&km<=K1;
 const zeichne=t=>{const an=sel===t.id,blass=sel&&!an&&!(o.auch||[]).includes(t.id),col=ZF[t.k],g=t.n.indexOf('MGB'),neb=t.n.includes('MEG');if(o.ohneS&&t.k==='S'&&!an)return;
  const sieb=l=>neb?l.filter(q=>q[1]<=37.62):l;
  const ist=sieb(S.sp[t.id]||[]),vor=p&&p.L[t.id]?sieb(p.L[t.id]).filter(q=>q[0]>=S.now-1):[],b=t.k==='F'?2.4:t.k==='S'?1.3:1.9;
  if(an||o.soll){const pl=[];t.n.forEach((k,i)=>{if(k==='MEG')return;pl.push([t.pl[i].an,Math.min(K1,N[k].km)]);if(t.pl[i].dp>t.pl[i].an)pl.push([t.pl[i].dp,Math.min(K1,N[k].km)])});strich(pl,col,an?1.6:1,an?.8:.35,[2,4])}
  const j=ist.length?ist[ist.length-1]:null,li=t.on&&!t.fin&&j?[j,...vor]:vor;
  strich(ist,col,an?b+2:b,blass?.18:.5);strich(li,col,an?b+2:b,blass?.28:1);
  const alle=[...ist,...vor].filter(q=>q[0]>Z.von&&q[0]<Z.bis);for(const q of alle)Z.tref.push([zX(q[1]),zY(q[0]),t.id]);
  // Zugnummer an der Linie
  const tx=vor.filter(q=>q[0]>Math.max(Z.von+60,S.now+150+(t.nr%5)*40)&&q[0]<Z.bis);if(tx.length>7){const q=tx[Math.min(tx.length-4,t.dir>0?5:6)],q2=tx[Math.min(tx.length-1,(t.dir>0?5:6)+3)];if(!q2)return;const x=zX(q[1]),y=zY(q[0]),x2=zX(q2[1]),y2=zY(q2[0]);let an2=Math.atan2(y2-y,x2-x);if(Math.abs(x2-x)<2)an2=0;if(an2>Math.PI/2)an2-=Math.PI;if(an2<-Math.PI/2)an2+=Math.PI;c.save();c.translate(x,y);c.rotate(an2);f(600,an?16:13.5);c.textAlign='center';c.textBaseline='bottom';c.globalAlpha=blass?.35:1;c.lineWidth=3.5;c.strokeStyle='#fff';c.strokeText(t.nr,0,-2);c.fillStyle=col;c.fillText(t.nr,0,-2);c.restore()}};
 const l=S.tr.filter(t=>t.id!==sel);for(const t of l)zeichne(t);const w0=byId(S,sel);if(w0)zeichne(w0);
 Z.kf=[];if(p)p.kf.forEach((k,i)=>{const t=byId(S,k.id);if(!t||o.ohneS&&t.k==='S')return;const pk=(p.L[k.id]||[]).find(q=>q[0]>=k.t);if(!pk||t.n.includes('MEG')&&pk[1]>37.62)return;const x=zX(pk[1]),y=zY(pk[0]);if(y<Z.kopf||y>h)return;Z.kf.push([x,y,k.key]);c.beginPath();c.arc(x,y,o.kf===k.key?12:9.5,0,7);c.fillStyle='#ffd23c';c.fill();c.lineWidth=o.kf===k.key?3:1.6;c.strokeStyle='#231c00';c.stroke();f(600,14);c.fillStyle='#231c00';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,x,y+.5)});
 c.strokeStyle='#101617';c.lineWidth=2;c.beginPath();c.moveTo(Z.li-4,yn);c.lineTo(w-Z.re,yn);c.stroke();if(yn>Z.kopf){c.fillStyle='#101617';c.fillRect(Z.li-52,yn-10,48,20);f(600,15);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(uhr(S.now),Z.li-28,yn+.5)}
 if(o.zieh){const{x,y,txt}=o.zieh;c.fillStyle='#101617';c.beginPath();c.arc(x,y,6,0,7);c.fill();f(600,15);const b=c.measureText(txt).width+16;const xx=Math.min(x+12,w-b-4);c.fillRect(xx,y-12,b,24);c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.fillText(txt,xx+8,y+.5)}
 if(o.zeiger){const[x,y]=o.zeiger;c.strokeStyle='#10161766';c.lineWidth=1;c.beginPath();c.moveTo(Z.li,y);c.lineTo(w-Z.re,y);c.stroke();f(600,13);c.fillStyle='#fff';c.fillRect(w-Z.re+3,y-9,40,18);c.fillStyle='#101617';c.textAlign='left';c.textBaseline='middle';c.fillText(uhr(yZ(y)),w-Z.re+6,y)}
 c.restore();c.fillStyle='#fff';c.fillRect(0,0,w,Z.kopf);c.fillStyle='#101617';f(600,14);c.textBaseline='middle';c.textAlign='center';for(const k of KETTE)c.fillText(k,zX(N[k].km),Z.kopf/2+1)}
const treff=(x,y,r)=>{let b=null,d=r*r;for(const k of Z.kf){const q=(k[0]-x)**2+(k[1]-y)**2;if(q<(r*1.1)**2)return{kf:k[2]}}for(const p of Z.tref){const q=(p[0]-x)**2+(p[1]-y)**2;if(q<d){d=q;b=p[2]}}return b?{t:b}:null};
return{P,X,Y,H,grund,netz,zwl,treff,Z,zX,zY,yZ,kmX,F0,ZF}})();
