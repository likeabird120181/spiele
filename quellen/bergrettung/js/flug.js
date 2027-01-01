'use strict';
/* ───── Flugphysik: Rotorleistung, Wind am Berg, Bodeneffekt, Winde und Außenlast ───── */
const STARTZ=1.55; // Höhe des Schwerpunkts über den Kufen
const F={p:V3(),v:V3(),gier:0,nick:0,roll:0,wn:0,wr:0,wg:0,nr:0,motor:false,koll:0,T:0,Pw:0,Pv:1,mom:0,sprit:300,zul:0,last:0,am:true,platz:null,schaden:0,ah:0,g:1,schweb:false,tempo:null,hh:null,ix:0,iz:0,hx:null,hz:null,wind:V3(),turb:0,abwind:0,vrs:0,warn:{},bank:0,ruck:0,vBoden:0,tot:false,ias:0,gs:0,reserve:2,hang:0};
const ST={x:0,y:0,k:0,g:0,rx:0,ry:0,rk:0,rg:0}; // Steuereingaben roh und geglättet
let WIND={r:0,v:3,boe:.2,foen:0};const masse=()=>HELI.M.leer+F.sprit+F.zul+(W.art==='last'?0:0);
const dichte=y=>1.18*Math.exp(-y/9300);
function boden_(x,z,y){let h=Math.max(hoehe(x,z),wasserh(x,z)),pl=null;for(const p of PLATT){const dx=x-p.x,dz=z-p.z;if(Math.abs(dx)>60||Math.abs(dz)>60||y<p.y-1.2||p.y<h)continue;const c=Math.cos(p.w),s=Math.sin(p.w),u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<p.a&&Math.abs(v)<p.b){h=p.y;pl=p}}for(const e of ZUSATZ){if(hyp(x-e.x,z-e.z)<e.r&&y>e.y-1.2&&e.y>h){h=e.y;pl=e}}return[h,pl]}
const ZUSATZ=[];
/* Wind am Ort: Grundwind, Hangauf- und Abwind, Verwirbelung im Lee */
const WV=V3();function windAm(x,y,z,t,raus=WV){const h=hoehe(x,z),ah=Math.max(0,y-h),f=mi(.5,1.35,sm(700,2800,y))*mi(.55,1,sm(0,60,ah)),wx=-Math.sin(WIND.r)*WIND.v*f,wz=Math.cos(WIND.r)*WIND.v*f,s=steig(x,z,70),a=(wx*s[0]+wz*s[1]),na=Math.exp(-ah/260),lee=Math.max(0,-a),k=1/(1+hyp(...s)*.35);
 const tb=(WIND.boe*WIND.v*.24+lee*.42*na+WIND.foen*1.6)*(1+.5*na);F.turb=tb;const q=t*.42,r=x*.006,u=z*.006;raus.set(wx*k+rausch(q+r,u)*tb*1.9,(a>0?a*.62:a*.5)*na+rausch(q*1.3+40,r-u)*tb*1.5,wz*k+rausch(u+80,q-r)*tb*1.9);const ls=kl(1-hyp(raus.x,0,raus.z)/40,0,1);return raus}
/* Seilwinde und Außenlast: ein Pendel am Haken */
const W={aus:false,art:'haken',L:0,p:V3(),v:V3(),m:12,zug:0,boden:false,am:V3(),soll:0,max:90,tempo:1.6,frei:false};
const anker=(r=V3())=>{if(W.art==='last'||W.art==='korb')r.set(0,-1,.05);else r.set(1.38,.95,-.35);return r.multiplyScalar(HELI.M.skal).applyQuaternion(HELI.g.quaternion).add(F.p)};
const TA=V3(),TD=V3();
function windeSchritt(dt,t){if(!W.aus){W.zs=0;return}anker(W.am);const g=boden_(W.p.x,W.p.z,W.p.y+1)[0]+(W.art==='last'?W.hoch||1:W.art==='korb'?.6:.05);windAm(W.p.x,W.p.y,W.p.z,t,TA);const d=W.am.distanceTo(W.p),un=hyp(W.p.x-F.p.x,W.p.z-F.p.z),ab=F.abwind*Math.exp(-((un/HELI.M.R)**2)*.7)*sm(60,8,d);TA.y-=ab;TA.x+=(W.p.x-F.p.x)/(un+1)*ab*.3;TA.z+=(W.p.z-F.p.z)/(un+1)*ab*.3;
 const cw=W.art==='last'||W.art==='korb'?1.6:.75,k=.6*cw;TD.copy(TA).sub(W.v);const l=TD.length();W.v.addScaledVector(TD,Math.min(.5/dt,k*l/W.m)*dt);W.v.y-=G9*dt;
 // Luftreibung des Seils und Eigenstabilisierung durch den Windenführer, der das Seil führt
 const fu=W.art==='last'||W.art==='korb'?.10:kl(.55-W.L*.0035,.16,.55)*(1+KAR.stufe('wind')*.35);W.v.x+=(F.v.x-W.v.x)*fu*dt;W.v.z+=(F.v.z-W.v.z)*fu*dt;
 W.p.addScaledVector(W.v,dt);W.boden=false;if(W.p.y<=g){W.vA=-W.v.y;W.p.y=g;if(W.v.y<0)W.v.y=0;const s=steig(W.p.x,W.p.z,2),q=hyp(...s),rb=q>.5?1.6:6;if(q>.5&&W.art!=='last'){W.v.x-=s[0]/q*6*dt;W.v.z-=s[1]/q*6*dt}W.v.x*=Math.exp(-rb*dt);W.v.z*=Math.exp(-rb*dt);W.boden=true}
 TD.copy(W.p).sub(W.am);const e=TD.length();W.zug=0;if(e>W.L){TD.multiplyScalar(1/e);const vr=(W.v.x-F.v.x)*TD.x+(W.v.y-F.v.y)*TD.y+(W.v.z-F.v.z)*TD.z;W.p.copy(W.am).addScaledVector(TD,W.L+(e-W.L)*Math.exp(-30*dt));if(vr>0){W.v.addScaledVector(TD,-vr);W.zug=Math.min(W.m*vr/dt,W.m*40)}}
 W.zs=nah(W.zs||0,W.zug,6,dt);if(W.zug){const q=W.zug/masse()*dt;F.v.addScaledVector(TD,Math.min(q,.2))}}
/* Ein Schritt der Flugphysik */
const BR=V3(),OB=V3();
function flugSchritt(dt,t){const M=HELI.M,m=masse(),rho=dichte(F.p.y),A=PI*M.R*M.R,leicht=opt.flug!=='real';
 for(const[r,k,v]of[['rx','x',5],['ry','y',5],['rg','g',5],['rk','k',7]])ST[k]=nah(ST[k],ST[r],v,dt);
 F.nr=F.motor&&F.sprit>0?Math.min(1,F.nr+dt/(F.am?7:2)):Math.max(0,F.nr-dt/12);
 const[bh,pl]=boden_(F.p.x,F.p.z,F.p.y-STARTZ*M.skal+.6),uk=F.p.y-STARTZ*M.skal;F.ah=uk-bh;windAm(F.p.x,F.p.y,F.p.z,t,F.wind);
 const sy=Math.sin(F.gier),cy=Math.cos(F.gier),vor=-(F.v.x*-sy+F.v.z*-cy)*-1,seit=F.v.x*cy-F.v.z*sy; // vor: Fahrt nach vorn, seit: nach rechts
 const wx=F.v.x-F.wind.x,wy=F.v.y-F.wind.y,wz=F.v.z-F.wind.z,hv=hyp(wx,wz);F.ias=hv*Math.sqrt(rho/1.18);F.gs=hyp(F.v.x,F.v.z);
 // Gewünschte Lage
 let zn=-ST.y*.42,zr=-ST.x*.62,zg=-ST.g*1.05;
 if(F.schweb){const gt=1+KAR.stufe('auto')*.5,vmax=W.aus?3.2:7,vx=ST.x*vmax,vy=ST.y*vmax;let ax,ay;if(Math.abs(ST.rx)+Math.abs(ST.ry)>.05||F.hx===null){F.hx=F.p.x+F.v.x*.9;F.hz=F.p.z+F.v.z*.9;ax=(vx-seit)*.9;ay=(vy-vor)*.9}else{const ex=F.hx-F.p.x,ez=F.hz-F.p.z,l=Math.min(1,3/(hyp(ex,ez)+.01)),eq=(ex*cy-ez*sy)*l,ev=(-ex*sy-ez*cy)*l;ax=eq*.42*gt-seit*1.05;ay=ev*.42*gt-vor*1.05;F.ix=kl(F.ix+eq*.10*gt*dt,-1.8,1.8);F.iz=kl(F.iz+ev*.10*gt*dt,-1.8,1.8)}ax+=F.ix;ay+=F.iz;zr=-kl(ax/G9,-.24,.24);zn=-kl(ay/G9,-.24,.24);if(F.gs>16){zr*=1.6;zn*=1.6}}
 else{F.hx=null;F.ix*=Math.exp(-dt);F.iz*=Math.exp(-dt);if(F.tempo!==null){if(Math.abs(ST.ry)>.1)F.tempo=kl(F.tempo+ST.ry*9*dt,0,78);F.it=kl((F.it||0)+(F.tempo-vor)*.012*dt,-.16,.16);zn=-kl((F.tempo-vor)*.035+F.it,-.3,.3)}else F.it=0}
 if(leicht||F.schweb){F.wn=nah(F.wn,kl((zn-F.nick)*3.4,-1.1,1.1),7,dt);F.wr=nah(F.wr,kl((zr-F.roll)*3.6,-1.7,1.7),8,dt);const tb=F.turb*.012;F.wn+=rausch(t*1.9,3)*tb*dt*16;F.wr+=rausch(t*2.1,9)*tb*dt*22}
 else{F.wn=nah(F.wn,-ST.y*.75-F.nick*.10+rausch(t*1.7,3)*F.turb*.02,4.5,dt);F.wr=nah(F.wr,-ST.x*1.15-F.roll*.10+rausch(t*1.9,9)*F.turb*.03,5.5,dt)}
 // Kurve: bei Fahrt dreht die Nase mit der Querlage
 const ku=hv>10?G9*Math.tan(kl(F.roll,-1,1))/Math.max(hv,18)*sm(10,22,hv):0;let wf=0;if(hv>6){const sl=wx*cy-wz*sy;wf=-kl(sl/hv,-1,1)*1.3*sm(6,28,hv)}F.wg=nah(F.wg,zg*mi(1,.35,sm(20,55,hv))+ku+wf+rausch(t*1.3,22)*F.turb*.012,4,dt);
 // Auftrieb
 const vh=Math.sqrt(m*G9/(2*rho*A)),ge=1-.24*Math.exp(-Math.max(0,F.ah+1.5)/(M.R*.75)),vf=hv,Tb=F.T||m*G9;let vi=vh;for(let i=0;i<3;i++){const v0=Math.sqrt(Math.max(1,Tb)/(2*rho*A));vi=v0*v0/Math.sqrt(vf*vf+vi*vi*.999+.01)*.5+vi*.5}vi=Math.min(vi,vh*1.3);
 const P0=.115*M.P*(rho/1.18)*(1+4.6*(hv/210)**2)*F.nr**3,Pm=M.P*Math.min(.92,rho/1.18*.93)*(1+KAR.stufe('trieb')*.06)*F.nr,par=.5*rho*hv**3*(1.5+M.skal*.9)/1000*.75;
 const lst=T=>P0+T*(vi*1.16*ge+Math.max(-vi*.7,wy*.8))/1000+par;let T;const Tmax=Math.max(0,(Pm-P0-par)*1000/Math.max(2,vi*1.16*ge+Math.max(-vi*.5,wy*.8)));
 const neigc=Math.max(.35,Math.cos(F.nick)*Math.cos(F.roll));
 if(leicht){if(F.am&&ST.rk<=.02&&F.ah<.05){T=0;F.hh=null}else{let vz=ST.k*(ST.k>0?12:9);if(vz<0)vz=Math.max(vz,-(1+Math.max(0,F.ah)*.3),-mi(5.5,9,sm(6,16,hv)));if(Math.abs(ST.rk)<.05&&Math.abs(ST.k)<.12){if(F.hh===null)F.hh=F.p.y+F.v.y*.6;vz=kl((F.hh-F.p.y)*.9,-4,4)}else F.hh=null;T=m*(G9+kl((vz-F.v.y)*1.9,-5,5))/neigc+(W.zs||0)*.9}F.koll=kl(lst(T)/Math.max(1,M.P),0,1)}
 else{F.koll=kl(F.koll+ST.rk*.34*dt,0,1);T=F.koll*2.05*M.max*.82*G9*(rho/1.18)*(1+.13*sm(8,24,hv))/mi(1,ge,.8)*(1-kl(wy/(vi*3.4),-.35,.5))}
 T=kl(T,0,Math.min(Tmax,m*G9*2.2))*sm(.55,.98,F.nr);F.reserve=Tmax/(m*G9);
 // Wirbelringstadium
 const vr=sm(.62,1,-wy/vh)*sm(9,5,hv);F.vrs=nah(F.vrs,vr,2.5,dt);if(F.vrs>.02){T*=1-(leicht?.1:.4)*F.vrs;F.wn+=rausch(t*5,1)*F.vrs*dt*5;F.wr+=rausch(t*5,7)*F.vrs*dt*6}
 F.T=nah(F.T,T,12,dt);F.Pw=F.nr<.3?0:lst(F.T)*(F.am&&F.T<m?1:1);F.Pv=Pm;F.mom=F.Pw/(M.P*.9);F.abwind=F.T>m*3?vh*1.5:0;
 if(!leicht&&F.mom>1.02)F.schaden+=(F.mom-1.02)*dt*6;
 // Kräfte
 OB.set(0,1,0).applyQuaternion(HELI.g.quaternion);const a=BR.copy(OB).multiplyScalar(F.T/m);a.y-=G9;const q=.5*rho/m,lw=wx*cy-wz*sy,vw=wx*-sy+wz*-cy,Dv=q*Math.abs(vw)*vw*(1.5+M.skal*.9),Ds=q*Math.abs(lw)*lw*9+lw*.05,Dy=q*Math.abs(wy)*wy*9;a.x-=-sy*Dv+cy*Ds;a.z-=-cy*Dv-sy*Ds;a.y-=Dy;F.g=nah(F.g,(a.y+G9)/G9,8,dt);
 F.ruck=nah(F.ruck,F.am?0:Math.abs(a.x)+Math.abs(a.y)*1.2+Math.abs(a.z),3,dt);
 F.v.addScaledVector(a,dt);F.p.addScaledVector(F.v,dt);F.gier+=F.wg*dt;F.nick=kl(F.nick+F.wn*dt,-1,1);F.roll=kl(F.roll+F.wr*dt,-1.25,1.25);
 // Boden
 const u2=F.p.y-STARTZ*M.skal-bh;if(u2<=.001){const vy=-F.v.y;F.p.y=bh+STARTZ*M.skal;if(!F.am){const hq=hyp(F.v.x,F.v.z);F.vBoden=vy;if(!pl&&wasserh(F.p.x,F.p.z)>=bh-.01)absturz('Die Maschine ist ins Wasser geraten.');else if(vy>6||hq>14)absturz('Der Aufprall war zu hart.');else if(vy>2||hq>3.5){F.schaden+=(Math.max(0,vy-2)*13+Math.max(0,hq-3.5)*5);funk('Technik',vy>2?'Harte Landung! Das prüfen wir später.':'Zu viel Fahrt beim Aufsetzen!','w')}EV('aufgesetzt',vy)}F.am=true;if(F.v.y<0)F.v.y=0;const ge2=kl(1-F.T/(m*G9),0,1);F.v.x*=Math.exp(-7*ge2*dt-1*dt);F.v.z*=Math.exp(-7*ge2*dt-1*dt);
   const s=pl?[0,0]:steig(F.p.x,F.p.z,2.2),nn=Math.atan(s[0]*-sy+s[1]*-cy),rr=Math.atan(s[0]*cy-s[1]*sy),k=6*ge2;F.nick=nah(F.nick,nn,k,dt);F.roll=nah(F.roll,rr,k,dt);F.wn*=1-Math.min(1,ge2*.4);F.wr*=1-Math.min(1,ge2*.4);F.wg*=Math.exp(-5*ge2*dt);F.hang=Math.atan(hyp(...s));if(F.hang>.30&&ge2>.45)F.kipp=(F.kipp||0)+dt*(F.hang-.2)*3;else F.kipp=0;if(F.kipp>1)absturz('Der Hang war zu steil, die Maschine ist gekippt.')}
 else if(F.am&&u2>.08){F.am=false;F.kipp=0;EV('abgehoben')}
 // Sprit: Spieluhr läuft vierfach
 if(F.motor)F.sprit=Math.max(0,F.sprit-(M.P*.055+F.Pw*.27)/3600*ZEITF*dt);if(F.sprit<=0&&F.motor){F.motor=false;funk('Warnung','Triebwerk aus, kein Kraftstoff! Autorotation!','w')}
 lage();windeSchritt(dt,t)}
function lage(){HELI.g.position.copy(F.p);HELI.g.rotation.set(F.nick,F.gier,F.roll,'YXZ');HELI.g.updateMatrixWorld()}
/* Hindernisse: Hang, Bäume, Häuser, Seile. Läuft 15-mal je Sekunde */
const HP=V3();F.abst=99;
function hindernisse(dt){if(F.tot||F.nr<.2)return;const R=HELI.M.R,hub=HP.set(0,2.05*HELI.M.skal,0).applyQuaternion(HELI.g.quaternion).add(F.p),x=hub.x,z=hub.z;let tr=null,ab=99;const w=V3();
 for(let i=0;i<16;i++){const a=i/16*2*PI;for(const r of[R,R+5,R+12]){w.set(Math.cos(a)*r,0,Math.sin(a)*r);if(r===R)w.applyQuaternion(HELI.g.quaternion);w.add(hub);const h=hoehe(w.x,w.z);if(h>w.y-.25){ab=Math.min(ab,r-R);if(r===R&&!F.am)tr='Hang'}}}
 const bx=F.am&&F.platz;for(const[ox,oz]of[[0,0],[9,0],[-9,0],[0,9],[0,-9]])for(const t of baeumeBei(x+ox,z+oz)){const d=hyp(t[0]-x,t[2]-z);if(d>R+14)continue;const top=t[1]+t[3];if(top<F.p.y-1.4)continue;const r=Math.max(.2,.24*t[3]*t[4]*(1-(Math.min(hub.y-.4,top)-t[1])/t[3]));const fr=hub.y-.4<top?d-R-r:d-1.6-r;ab=Math.min(ab,Math.max(0,fr));if(fr<0)tr='Baum'}
 for(const h of HAUS){const d=hyp(h.x-x,h.z-z);if(d<h.r+R+12&&h.y1>F.p.y-1.4){const fr=d-h.r*.9-(hub.y<h.y1+.4?R:1.6);ab=Math.min(ab,Math.max(0,fr));if(fr<0)tr='Gebäude'}}
 F.seil=null;for(const S of SEILE){let md=1e9;const P=S.P;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(Math.abs(a[0]-x)>420||Math.abs(a[2]-z)>420)continue;const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],t=kl(((x-a[0])*ex+(hub.y-1-a[1])*ey+(z-a[2])*ez)/(ex*ex+ey*ey+ez*ez),0,1),dh=hyp(a[0]+ex*t-x,a[2]+ez*t-z),dy=Math.abs(a[1]+ey*t-hub.y+1);md=Math.min(md,Math.max(dh-R-S.r*.45,dy-(S.r>5?5.5:2.5),0)||0)}if(md<130)F.seil=[S.n,md];if(md<=0){tr=S.n;ab=0}}
 if(W.aus&&W.L>2&&!W.boden){const h=boden_(W.p.x,W.p.z,W.p.y+1)[0];void h}
 F.abst=ab;if(tr){F.schaden+=(tr==='Baum'?38:75)*dt;F.rammt=tr;EV('streift',tr);if(F.schaden>=100)absturz(tr==='Hang'?'Der Rotor hat den Hang berührt.':tr==='Baum'?'Der Rotor ist in die Bäume geraten.':tr==='Gebäude'?'Der Rotor hat ein Gebäude getroffen.':'Kollision mit: '+tr+'.')}else F.rammt=null}
