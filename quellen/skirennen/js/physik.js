'use strict';
/* ───── Fahrphysik ─────
   Eingabe E: l (Lenken −1..1), h (Hocke), b (Bremsen), a (Absprung drücken) */
const G0=9.81,DT=1/120;
class Fahrt{
  constructor(S,kurs){this.S=S;this.kurs=kurs;const p=S.ort(kurs.s0-1.5);
    Object.assign(this,{x:p.x,z:p.z,y:S.hoehe(p.x,p.z),vx:0,vy:0,vz:0,rh:p.h,lenk:0,hock:0,last:G0,quer:0,rutsch:0,luft:0,luftH:0,luftV:0,druck:0,sperre:0,wackel:0,t:0,s:kurs.s0-1.5,d:0,v:0,tor:0,torVorbei:-1,sturz:0,sturzT:0,art:'',fertig:0,zeiten:[],vmax:0,weite:0,brems:0,sprung:0,verfehlt:0,landung:0,aufprall:0,eis:0,auslenk:0});
    this.n={x:0,y:1,z:0};this.n2={x:0,y:1,z:0};S.normale(this.x,this.z,this.n)}
  stuerz(a){if(this.sturz||this.fertig)return;this.sturz=1;this.art=a;this.sturzT=0;this.sv=this.v}
  schritt(E){const S=this.S,n=this.n;let{x,y,z,vx,vy,vz}=this;this.t+=DT;const imLauf=!this.sturz&&!this.fertig;
    const l=imLauf?kl(E.l,-1,1):this.fertig?this.auslenk:0,lr=DT*(Math.abs(l)<Math.abs(this.lenk)?6.5:4.2);this.lenk+=kl(l-this.lenk,-lr,lr);
    const hz=imLauf&&E.h&&!E.b&&this.wackel<=0?1:0;this.hock+=kl(hz-this.hock,-DT*4,DT*3.2);this.brems+=kl((imLauf?(E.b?1:0):1)-this.brems,-DT*5,DT*4);
    this.sperre-=DT;this.druck-=DT;this.wackel-=DT;if(E.a&&this.sperre<=0&&imLauf){this.druck=.55;this.sperre=1.1}
    S.lot(x,-z);this.s=S.s;this.d=S.d;const hw=S.bei(S.W,S.s)/2,eis=S.bei(S.EIS,S.s),aus=Math.abs(S.d)-hw;this.eis=eis;
    let v=Math.hypot(vx,vy,vz);const kW=(mix(.00395,.00205,this.hock)+this.brems*.0014)*v*v*(S.D.lw||1);
    if(this.luft){ // Flug
      vy-=G0*DT;if(this.druck>0&&this.luft<.3)vy-=5*DT;const f=1-kW*.9/Math.max(v,1)*DT;vx*=f;vy*=f;vz*=f;
      vx+=Math.cos(this.rh)*this.lenk*1.6*DT;vz+=Math.sin(this.rh)*this.lenk*1.6*DT;
      x+=vx*DT;y+=vy*DT;z+=vz*DT;this.luft+=DT;this.last*=.9;this.quer*=.97;this.rutsch*=.95;const h=S.hoehe(x,z);this.luftH=y-h;
      if(y<=h){S.normale(x,z,n);const a=-(vx*n.x+vy*n.y+vz*n.z);vx+=n.x*a;vy+=n.y*a;vz+=n.z*a;y=h;this.sprung=this.luft;this.weite=Math.hypot(x-this.ax,z-this.az,y-this.ay);this.aufprall=a;this.landung++;
        const g=1-kl((a-3)*.012,0,.1);vx*=g;vy*=g;vz*=g;this.last=G0+Math.max(0,a)*6;
        if(imLauf){if(a>12.5||(a>9&&Math.abs(this.lenk)>.75))this.stuerz('Sturz bei der Landung');else if(a>7.5)this.wackel=.55}this.luft=0;this.luftH=0}
    }else{ // Bodenkontakt
      const fx=Math.sin(this.rh),fz=-Math.cos(this.rh);let ty=-(n.x*fx+n.z*fz)/n.y,m=1/Math.hypot(fx,ty,fz);const tx=fx*m,tz=fz*m;ty*=m;
      const rx=ty*n.z-tz*n.y,ry=tz*n.x-tx*n.z,rz=tx*n.y-ty*n.x,gl=-G0*ty,gq=-G0*ry,N=kl(this.last,0,34);
      const vl=vx*tx+vy*ty+vz*tz;let vq=vx*rx+vy*ry+vz*rz;
      // Kurve: gewünschte Querbeschleunigung gegen verfügbaren Kantengriff
      const tief=aus>0?kl(aus/2.5,0,1):0,frei=mix(16.5,8.2,this.hock)*(1-.42*this.brems)*(this.wackel>0?.6:1),griff=(1.62-.34*eis-.55*tief)*N+1,vv=Math.max(vl,3);
      const aw=kl(this.lenk*frei,-vv*vv/11,vv*vv/11),br=aw-gq,ist=kl(br,-griff,griff),ueb=Math.abs(br)-Math.abs(ist),aq=ist+gq;
      this.quer=mix(this.quer,ist,.12);this.rutsch=mix(this.rutsch,ueb,.08);
      this.rh+=(aq/vv+(ueb>0?Math.sign(aw)*Math.min(ueb,8)*.012:0))*DT;vq*=Math.exp(-DT*(ueb>.5?5:14));
      let al=gl-Math.sign(vl)*((.018+.004*tief)*N+kW)-.0074*ist*ist-ueb*.5-this.brems*Math.min(1,N/G0)*(imLauf?5.8:6.5)*kl(vl/3,0,1)*(1-.3*eis)-tief*(2+.0032*v*v)-Math.abs(vq)*2;
      if(imLauf&&this.s<this.kurs.s0+22&&vl<8.5)al+=4.2; // Anschieben am Start
      const nl=Math.max(0,vl+al*DT),f2x=Math.sin(this.rh),f2z=-Math.cos(this.rh),t2=-(n.x*f2x+n.z*f2z)/n.y;m=1/Math.hypot(f2x,t2,f2z);
      vx=f2x*m*nl+rx*vq;vy=t2*m*nl+ry*vq;vz=f2z*m*nl+rz*vq;
      const ox=vx,oy=vy,oz=vz;x+=vx*DT;z+=vz*DT;const yb=y+vy*DT-.5*G0*DT*DT,h=S.hoehe(x,z),k=S.normale(x,z,this.n2),zug=G0+(this.druck>0?5:.8);
      const wn=ox*k.x+(oy-zug*DT)*k.y+oz*k.z,NN=-(ox*k.x+(oy-G0*DT)*k.y+oz*k.z)/DT;
      this.luftV=wn>0&&v>9?this.luftV+DT:0;
      if(this.luftV>.03){this.luft=DT;this.luftV=0;y=Math.max(yb,h+.01);this.ax=x;this.ay=y;this.az=z;vy=oy-G0*DT;if(this.druck>0)vy-=.022*v}
      else{y=h;const a=ox*k.x+oy*k.y+oz*k.z;vx-=k.x*a;vy-=k.y*a;vz-=k.z*a;const w=Math.hypot(vx,vy,vz);if(w>.01){const f=Math.hypot(nl,vq)/w;vx*=f;vy*=f;vz*=f}
        this.last=mix(this.last,kl(NN,0,60),.07);n.x=k.x;n.y=k.y;n.z=k.z}
    }
    v=Math.hypot(vx,vy,vz);const s1=this.s;S.lot(x,-z);const s2=S.s,d2=S.d,h2=S.bei(S.W,s2)/2,i=kl(Math.round(s2)+VOR,0,S.N-1),netz=S.netz[d2<0?0:1][i];
    if(imLauf){this.vmax=Math.max(this.vmax,v);
      // Tore und Zwischenzeiten, auf den Bruchteil des Schritts genau
      const T=this.kurs.tore,zi=this.kurs.zw,q=s=>kl((s-s1)/Math.max(1e-6,s2-s1),0,1);
      while(this.tor<T.length&&s2>=T[this.tor].s){const g=T[this.tor];if(Math.abs(mix(this.d,d2,q(g.s))-g.d)>g.w/2+.25){if(g.ziel)this.stuerz('Am Ziel vorbeigefahren');else{this.verfehlt++;this.torVorbei=this.tor}}this.tor++}
      while(!this.sturz&&this.zeiten.length<zi.length&&s2>=zi[this.zeiten.length]){this.zeiten.push(this.t-DT+DT*q(zi[this.zeiten.length]));if(this.zeiten.length===zi.length){this.fertig=1;this.zeit=this.zeiten[zi.length-1]}}
      const a=Math.abs(d2)-h2;if(!this.fertig&&this.luftH<3.5){if(a>2.4&&netz)this.stuerz('Ins Fangnetz gefahren');else if(a>13)this.stuerz('Von der Piste abgekommen')}
      if(!this.luft&&this.t>6&&v<.4)this.stuerz('Stehen geblieben')}
    if(this.sturz){this.sturzT+=DT;if(Math.abs(d2)>h2+2.6&&netz){const p=S.ort(s2,Math.sign(d2)*(h2+2.6));x=mix(x,p.x,.3);z=mix(z,p.z,.3);const f=Math.exp(-DT*7);vx*=f;vy*=f;vz*=f}else if(!this.luft){const f=Math.exp(-DT*.55);vx*=f;vz*=f}if(!this.luft)y=S.hoehe(x,z)}
    if(this.fertig)this.auslenk=kl(-d2*.05,-1,1)+(v<9?.8:0);
    Object.assign(this,{x,y,z,vx,vy,vz,v,s:s2,d:d2})}
}
/* ───── Automatischer Fahrer: folgt der Ideallinie ───── g: Können, 1 = Weltspitze */
class Lotse{
  constructor(S,kurs,g=1){this.S=S;this.k=kurs;this.g=g;this.E={l:0,h:1,b:0,a:0}}
  denk(F){const S=this.S,k=this.k,E=this.E,v=Math.max(F.v,6),vor=6+v*.52,p=S.ort(F.s+vor,k.linie(F.s+vor)),dx=p.x-F.x,du=-(p.z-F.z),rv=F.v>3?Math.atan2(F.vx,-F.vz):F.rh;let w=Math.atan2(dx,du)-rv;w=Math.atan2(Math.sin(w),Math.cos(w));const aw=2*Math.sin(w)/Math.hypot(dx,du)*v*v;
    // Tempo gegen kommende Kurven prüfen
    let b=0,au=0;for(let q=4;q<v*3.2;q+=6){const s=F.s+q,kr=Math.abs(k.kruemm(s));if(kr<.004)continue;const vm=Math.sqrt(13.2*this.g*(1-.16*S.bei(S.EIS,s))/kr);if(Math.sqrt(Math.max(0,v*v-2.4*q))>vm*1.02)b=1;if(q<v&&v>vm)au=1}
    E.l=kl(aw/mix(16.5,8.2,F.hock)*1.05,-1,1);E.h=Math.abs(aw)<7.2&&!au?1:0;E.b=b&&!F.luft?1:0;
    E.a=0;for(const j of S.ab)if(j.j&&j.e>F.s&&j.e-F.s<v*.22){E.a=1;break}
    return E}
}
function probelauf(S,kurs,g=1,bei){const F=new Fahrt(S,kurs),A=new Lotse(S,kurs,g);let i=0,E;while(!F.fertig&&!F.sturz&&F.t<240){if(i++%4===0)E=A.denk(F);F.schritt(E);bei?.(F,E,i)}return F}
if(typeof module!=='undefined')module.exports={Fahrt,Lotse,probelauf,DT};
