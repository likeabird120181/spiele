'use strict';
/* ───── Werkzeug: Mathe, Zufall, Rauschen ───── */
const $=i=>document.getElementById(i),PI=Math.PI,G9=9.81;
const kl=(v,a,b)=>v<a?a:v>b?b:v,mi=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=kl((v-a)/(b-a),0,1);return t*t*(3-2*t)},hyp=Math.hypot;
const nah=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),wdiff=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
function wuerfel(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const zuf=(a,b)=>a+Math.random()*(b-a),zi=(a,b)=>Math.floor(zuf(a,b+1)),aus=A=>A[Math.random()*A.length|0];
// Gradientenrauschen mit Ableitung
const GP=new Uint8Array(512),GX=new Float32Array(256),GZ=new Float32Array(256);{const r=wuerfel(4711),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)GP[i]=p[i&255];for(let i=0;i<256;i++){const a=r()*2*PI;GX[i]=Math.cos(a);GZ[i]=Math.sin(a)}}
let rdx=0,rdz=0;
function rausch(x,z){const X=Math.floor(x),Z=Math.floor(z),fx=x-X,fz=z-Z,a=GP[GP[X&255]+(Z&255)],b=GP[GP[X+1&255]+(Z&255)],c=GP[GP[X&255]+(Z+1&255)],d=GP[GP[X+1&255]+(Z+1&255)];
 const u=fx*fx*fx*(fx*(fx*6-15)+10),v=fz*fz*fz*(fz*(fz*6-15)+10),du=30*fx*fx*(fx*(fx-2)+1),dv=30*fz*fz*(fz*(fz-2)+1);
 const va=GX[a]*fx+GZ[a]*fz,vb=GX[b]*(fx-1)+GZ[b]*fz,vc=GX[c]*fx+GZ[c]*(fz-1),vd=GX[d]*(fx-1)+GZ[d]*(fz-1),k=va-vb-vc+vd;
 rdx=GX[a]+u*(GX[b]-GX[a])+v*(GX[c]-GX[a])+u*v*(GX[a]-GX[b]-GX[c]+GX[d])+du*(v*k+vb-va);rdz=GZ[a]+u*(GZ[b]-GZ[a])+v*(GZ[c]-GZ[a])+u*v*(GZ[a]-GZ[b]-GZ[c]+GZ[d])+dv*(u*k+vc-va);
 return va+u*(vb-va)+v*(vc-va)+u*v*k}
const zahl=(n,k=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:k,minimumFractionDigits:k}),zw=n=>String(Math.floor(n)).padStart(2,'0'),uhr=m=>zw((m/60)%24)+':'+zw(m%60);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
