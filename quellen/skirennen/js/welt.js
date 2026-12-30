'use strict';
/* ───── Gelände, Wald, Bauten, Zuschauer ───── */
/* Schneeboden. aP: Abstand zur Mitte d, Weg s, halbe Pistenbreite, Eis · aW: Walddichte, Spur (Abstand Ideallinie) */
const MB=werk({roughness:.82,envMapIntensity:1,
 vk:'attribute vec4 aP;attribute vec2 aW;varying vec4 vP;varying vec2 vF;\n',vb:'vP=aP;vF=aW;',
 fk:`varying vec4 vP;varying vec2 vF;uniform sampler2D tN;uniform vec3 felsF;uniform float wg,ziel,s0,spark,matt;uniform float lip[16];vec3 gN;float gR;float gE;\n`,
 col:`{vec3 P=vW;float e=length(P-cameraPosition);vec3 N=normalize(vNw);float ad=abs(vP.x),hw=vP.z,pi=1.-smoothstep(hw-1.,hw+2.5,ad);
vec4 a=texture2D(tN,P.xz*.13),b=texture2D(tN,P.xz*.0173),c=texture2D(tN,P.xz*.00193);
vec4 r=texture2D(tN,vec2(vP.x*.16,vP.y*.006)),r2=texture2D(tN,vec2(vP.x*.9,vP.y*.011));
float nah=1.-smoothstep(25.,160.,e),nah2=1.-smoothstep(6.,45.,e);
vec2 off=(a.xy-.5)*.42*(nah*.8+.2)+(b.xy-.5)*.75+((c.xy-.5)*.55+(texture2D(tN,P.xz*.0066).xy-.5)*.6)*smoothstep(300.,2500.,e);
float spur=pi*(1.-smoothstep(1.2,4.6,abs(vF.y)+(r.a-.5)*2.));
vec2 pis=(a.xy-.5)*.22*nah+(r.xy-.5)*vec2(.55,.08)*(.5+spur)*(nah*.8+.2)+(r2.xy-.5)*vec2(.42,.0)*nah2*(.5+spur)+(b.xy-.5)*.34;
vec2 g=mix(off,pis,pi);gN=normalize(N+vec3(g.x,0.,g.y));
vec3 sn=mix(vec3(.90,.925,.965),vec3(.86,.895,.95),smoothstep(.35,.65,b.a));
vec3 ps=mix(vec3(.85,.885,.94),vec3(.77,.825,.90),clamp((r.a-.42)*1.6+(b.a-.5),0.,1.));ps=mix(ps,vec3(.70,.765,.855),spur*.55);
float ei=vP.w*pi*smoothstep(.30,.72,r.a*.6+b.a*.55);ps=mix(ps,vec3(.60,.70,.83),ei*.6);
gE=ei;sn=mix(sn,ps,pi);
float st=1.-N.y,fe=smoothstep(.33,.47,st+(b.a-.5)*.30+(c.a-.5)*.34+(a.a-.5)*.08*nah)*(1.-pi);
if(fe>.001){vec3 t=texture2D(tN,vec2((P.x+P.z)*.021,P.y*.034)).aaa;vec4 t2=texture2D(tN,vec2((P.x-P.z)*.0047,P.y*.0071));vec4 t3=texture2D(tN,vec2((P.x+P.z)*.16,P.y*.21));float k=t.x*.55+t2.a*.6+(t3.a-.5)*.4*nah;vec3 F=felsF*(.35+k*1.05);F=mix(F,F*vec3(1.12,.98,.86),smoothstep(.4,.7,t2.b*.3+t2.a*.6));sn=mix(sn,F,fe);gN=normalize(mix(gN,normalize(N+vec3((t2.x-.5)*1.5+(t3.x-.5)*.6*nah,(t2.y-.5)*1.1+(t3.y-.5)*.5*nah,(t2.x-.5)*-1.2)),fe));}
float fw=vF.x*smoothstep(380.,750.,e)+(vF.x*.38)*(1.-smoothstep(380.,750.,e));
if(fw>.01){float gr=texture2D(tN,P.xz*.021).a*.6+texture2D(tN,P.xz*.0061).a*.7;float w=smoothstep(.95-fw*.75,1.1-fw*.55,gr+.12);vec3 W=mix(vec3(.030,.055,.050),vec3(.15,.19,.20),texture2D(tN,P.xz*.047).a*.8);sn=mix(sn,W,w*(1.-pi)*min(1.,fw*1.6));gN=normalize(mix(gN,normalize(N+vec3(a.x-.5,0.,a.y-.5)*2.2),w*.7));}
// Farbe auf der Piste: Randlinien, Querlinien vor Kanten, Ziellinie
float fd2=max(fwidth(vP.x),.02),li=1.-smoothstep(.13,.13+fd2,abs(ad-hw+.55));li*=.55+.6*a.a;
float q=0.,fs=max(fwidth(vP.y),.03);for(int i=0;i<16;i++){float u=abs(vP.y-lip[i]);q=max(q,1.-smoothstep(.16,.16+fs,u));q=max(q,1.-smoothstep(.12,.12+fs,abs(u-3.)));}li=max(li,q*step(ad,hw-.4)*(.5+.6*a.a));
float imR=step(s0-6.,vP.y)*step(vP.y,ziel+1.);sn=mix(sn,vec3(.05,.20,.62),clamp(li,0.,1.)*.75*imR*step(hw,900.));
sn=mix(sn,vec3(.72,.03,.05),(1.-smoothstep(.45,.45+fs,abs(vP.y-ziel)))*step(ad,hw)*.92);
diffuseColor.rgb=sn;gR=mix(mix(.84,.72,pi),.92,fe);gR=mix(gR,.24,ei*.85);
}`,
 rgh:'roughnessFactor=gR;',nor:'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);',
 em:`{float e=length(vW-cameraPosition);if(spark>.5&&e<34.){vec2 z=vW.xz*34.,i=floor(z);float h=hh(i),k=fract(h*57.3+dot(normalize(cameraPosition-vW),vec3(13.,17.,11.))*2.4);float s=step(.985,h)*smoothstep(.86,1.,k)*(1.-smoothstep(.1,.45,length(fract(z)-.5)));totalEmissiveRadiance+=vec3(1.,.96,.9)*s*2.6*(1.-e/34.)*max(0.,dot(gN,sD));}}`});
const MF=werk({vertexColors:true,side:T3.DoubleSide,roughness:.75});
const MS=werk({color:0x808080,roughness:1,side:T3.DoubleSide,vertexColors:true,col:`{float n=texture2D(tN,vec2(vW.x+vW.z,vW.y*1.7)*.09).a*.7+texture2D(tN,vec2(vW.x-vW.z,vW.y)*.4).a*.4;diffuseColor.rgb=felsF*(.3+n*1.1);float up=smoothstep(.45,.75,normalize(vNw).y+(n-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.91,.96),up);}`,fk:'uniform sampler2D tN;uniform vec3 felsF;\n'});

let W3=null; // geladene Welt
const pause=()=>new Promise(r=>setTimeout(r));
function waldDichte(S,x,z,y,d,hw){const D=S.D;let w0=D.wald;if(d>900)w0-=260;let w=D.dichte*(.62+fbm(x/210+4,z/210,3)*1.7);w*=1-glatt(w0-170,w0+60,y+rau(x/90,z/90)*70);return kl(w,0,1)*glatt(hw+7,hw+22,d+rau(x/31,z/31)*7)}

async function baueWelt(S,kurs,melde){
  if(W3){szene.remove(W3.g);W3.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!o.geometry.fest)o.geometry.dispose()});W3=null}
  const q=Q(),g=new T3.Group(),D=S.D,R=zufall(99+D.id.length),W={g,S,zeit:[],kurs};U.tal.value=D.ziel;U.wg.value=D.wald;
  U.felsF.value.set({saslong:'#b9a892',lauberhorn:'#6d6a68',kandahar:'#8b8a88',raubvogel:'#8a6f5c'}[D.id]||'#77706a');
  U.lip.value.fill(-1e4);S.ab.filter(a=>a.j).slice(0,16).forEach((a,i)=>U.lip.value[i]=a.e-9);U.ziel.value=S.L;U.s0.value=kurs.s0;
  /* Gelände als Viererbaum: nahe der Piste fein, nach außen gröber */
  const kacheln=[],tief=(cx,cu,gr)=>{let m=1e9;for(let s=-VOR;s<S.L+NACH;s+=20){const i=s+VOR,e=Math.max(Math.abs(cx-S.X[i]),Math.abs(cu-S.U[i]));if(e<m)m=e}const rand=m-gr/2;
    if(gr>96&&rand<gr*(gr>800?.9:.62)){const h=gr/4;for(const a of[-h,h])for(const b of[-h,h])tief(cx+a,cu+b,gr/2);return}kacheln.push([cx,cu,gr,rand<34?Math.round(96/q.zelle):gr<=96?20:gr<400?28:[24,36,56][stufe()]])};
  tief(S.xg(S.uL/2),S.uL/2+1200,24576);
  let fertig=0,tz=performance.now();
  for(const[cx,cu,gr,n]of kacheln){const c=gr/n,m=n+3,hh=new Float32Array(m*m),x0=cx-gr/2-c,z0=-cu-gr/2-c;for(let j=0;j<m;j++)for(let i=0;i<m;i++)hh[j*m+i]=S.hoehe(x0+i*c,z0+j*c);
    const v=n+1,nv=v*v+4*v,P=new Float32Array(nv*3),N=new Float32Array(nv*3),A=new Float32Array(nv*4),B=new Float32Array(nv*2),I=[];
    for(let j=0;j<v;j++)for(let i=0;i<v;i++){const k=j*v+i,o=(j+1)*m+i+1,x=x0+(i+1)*c,z=z0+(j+1)*c,y=hh[o],dx=hh[o+1]-hh[o-1],dz=hh[o+m]-hh[o-m],l=1/Math.hypot(dx,2*c,dz);P[k*3]=x-cx;P[k*3+1]=y;P[k*3+2]=z+cu;N[k*3]=-dx*l;N[k*3+1]=2*c*l;N[k*3+2]=-dz*l;
      let d=9999,s=-9999,hw=10,ei=0,sp=99;if(gr<400){S.lot(x,-z);d=S.d;s=S.s;hw=S.bei(S.W,s)/2;ei=S.bei(S.EIS,s);const im=s>=kurs.s0;sp=im?d-kurs.linie(s):99}A[k*4]=d;A[k*4+1]=s;A[k*4+2]=hw;A[k*4+3]=ei;
      const fl=1-.9*glatt(S.uL+40,S.uL+160,-z)*(1-glatt(S.uE+600,S.uE+1000,-z))*(1-glatt(480,760,Math.abs(x-S.xg(-z))));B[k*2]=waldDichte(S,x,z,y,Math.abs(d),hw)*glatt(.42,.2,1-N[k*3+1])*fl;B[k*2+1]=sp}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*v+i,b=a+1,d=a+v,e=d+1;I.push(a,d,b,b,d,e)}
    // Schürzen gegen Spalten zwischen verschieden feinen Kacheln
    let k=v*v;const sch=(f,um)=>{for(let i=0;i<v;i++){const a=f(i);for(let q=0;q<3;q++){P[(k+i)*3+q]=P[a*3+q]-(q===1?c*1.2+.5:0);N[(k+i)*3+q]=N[a*3+q]}for(let q=0;q<4;q++)A[(k+i)*4+q]=A[a*4+q];B[(k+i)*2]=B[a*2];B[(k+i)*2+1]=B[a*2+1];if(i<n){const b=f(i+1);um?I.push(a,k+i,b,b,k+i,k+i+1):I.push(a,b,k+i,b,k+i+1,k+i)}}k+=v};sch(i=>i,0);sch(i=>n*v+i,1);sch(i=>i*v,1);sch(i=>i*v+n,0);
    const G=new T3.BufferGeometry();G.setAttribute('position',new T3.BufferAttribute(P,3));G.setAttribute('normal',new T3.BufferAttribute(N,3));G.setAttribute('aP',new T3.BufferAttribute(A,4));G.setAttribute('aW',new T3.BufferAttribute(B,2));G.setIndex(nv>65535?new T3.BufferAttribute(new Uint32Array(I),1):new T3.BufferAttribute(new Uint16Array(I),1));
    const M=new T3.Mesh(G,MB);M.position.set(cx,0,-cu);M.receiveShadow=gr<200;M.castShadow=gr<200;g.add(M);fertig++;if(performance.now()-tz>40){melde(.05+.6*fertig/kacheln.length,'Gelände wird präpariert');await pause();tz=performance.now()}}
  W.kacheln=kacheln.length;melde(.67,'Wald wird gepflanzt');await pause();
  baueWald(S,W,g,R,q);await pause();melde(.8,'Netze und Tore werden gesetzt');await pause();
  baueNetze(S,W,g,kurs);baueTore(S,W,g,kurs);baueFelsen(S,g,R);melde(.88,'Zielstadion wird aufgebaut');await pause();
  baueStadion(S,W,g,kurs,R,q);baueDorf(S,W,g,R);baueLift(S,W,g);
  g.traverse(o=>{if(o.matrixAutoUpdate===false)o.updateMatrix()});szene.add(g);W3=W;melde(.95,'Letzte Pistenkontrolle');await pause();return W}

/* ───── Bäume: nah als Astmodell, fern als gerenderte Bildtafel ───── */
const AST=leinwand(256,256,(c,w,h)=>{const r=zufall(3);c.clearRect(0,0,w,h);const zweig=(x,y,a,l,d)=>{const n=Math.max(4,l/4|0);for(let i=0;i<n;i++){const t=i/n,px=x+Math.cos(a)*l*t,py=y+Math.sin(a)*l*t;for(const s of[-1,1]){const b=a+s*(.75+r()*.35),q=(1-t*.55)*d*(.7+r()*.5),g=34+r()*34|0;c.strokeStyle=`rgb(${g*.78|0},${g*1.35+8|0},${g*.66|0})`;c.lineWidth=1.7+r();c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(b)*q,py+Math.sin(b)*q);c.stroke()}}};
  for(let i=0;i<13;i++){const t=i/13,x=6+t*226,l=(1-t)*112+14;for(const s of[-1,1])zweig(x,h/2,s*(.95-.25*t),l*(.85+r()*.3),15)}zweig(4,h/2,0,240,16);c.strokeStyle='#2c211a';c.lineWidth=4;c.beginPath();c.moveTo(0,h/2);c.lineTo(190,h/2);c.stroke();
  c.globalCompositeOperation='source-atop';for(let i=0;i<62;i++){const x=20+r()*220,y=h/2+(r()-.5)*(1-x/w)*250,q=3+r()*9;const g=c.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,'rgba(236,243,252,.95)');g.addColorStop(.6,'rgba(226,236,250,.7)');g.addColorStop(1,'rgba(220,232,250,0)');c.fillStyle=g;c.fillRect(x-q,y-q,q*2,q*2)}},{generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter});
function baumGeo(sa,schlank,kahl){const r=zufall(sa),b=new Bau();b.col('#3a2c22');b.s([0,-.02,0],[0,.95,0],.016,.0015,5);const uv0=b.u.length;for(let i=0;i<uv0;i+=2){b.u[i]=.05;b.u[i+1]=.5}
  const Z=19;for(let i=0;i<Z;i++){const t=i/(Z-1),y=.10+t*.86,l=schlank*Math.pow(1-t,.85)*(.86+r()*.28)+.032,m=t>.75?5:6,dr=.62+.35*(1-t);const o=r()*6.28,h=.5+.5*t;b.f=[h,h,h];for(let k=0;k<m;k++){const a=o+k/m*6.2832+(r()-.5)*.4,ll=l*(.8+r()*.35),wd=ll*.78,c=Math.cos(a),s=Math.sin(a),P=(q,d,yy)=>[c*q-s*d,yy,s*q+c*d],y1=y-ll*dr*.35,y2=y-ll*dr;
    b.q(P(0,-wd*.5,y),P(ll*.55,-wd*.5,y1-.004),P(ll*.55,wd*.5,y1-.004),P(0,wd*.5,y),[0,0,.55,1]);b.q(P(ll*.55,-wd*.5,y1-.004),P(ll,-wd*.38,y2),P(ll,wd*.38,y2),P(ll*.55,wd*.5,y1-.004),[.55,0,1,1])}}
  // Wipfel
  b.f=[1,1,1];for(const a of[0,1.57])b.q([-.012*Math.cos(a),.93,-.012*Math.sin(a)],[.012*Math.cos(a),.93,.012*Math.sin(a)],[.002*Math.cos(a),1.02,.002*Math.sin(a)],[-.002*Math.cos(a),1.02,-.002*Math.sin(a)],[.3,.47,.5,.53]);
  // Normalen nach außen und oben: weiche Kronenschattierung
  for(let i=0;i<b.n.length;i+=3){const x=b.p[i],z=b.p[i+2],m=Math.hypot(x,z)||1;b.n[i]=x/m*.72;b.n[i+1]=.62;b.n[i+2]=z/m*.72}return b.geo()}
const BAUM=[baumGeo(1,.18),baumGeo(2,.225),baumGeo(3,.145)];BAUM.forEach(g=>g.fest=1);
const baumO={map:AST,alphaTest:.38,side:T3.DoubleSide,vertexColors:true,lam:1};
const MBN=werk({...baumO,color:0xffffff,nor:'normal=normalize(vNormal);',fk:'uniform float matt;\n',col:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.87,.94),.10+matt*.12);'});
let TAFEL=null;
function baumTafeln(){if(TAFEL)return TAFEL;const w=256,h=512,rt=new T3.WebGLRenderTarget(w*3,h,{type:T3.HalfFloatType,minFilter:T3.LinearMipmapLinearFilter,magFilter:T3.LinearFilter,generateMipmaps:true,samples:4}),s=new T3.Scene(),k=new T3.OrthographicCamera(-.75,.75,1.04,-.02,-2,2);
  BAUM.forEach((g,i)=>{const m=new T3.Mesh(g,new T3.MeshBasicMaterial({map:AST,alphaTest:.3,vertexColors:true,side:T3.DoubleSide}));m.position.x=(i-1)*.5;m.rotation.y=i;s.add(m)});const f=C3(),a=R3.getClearAlpha();R3.getClearColor(f);R3.setClearColor(0x1b2a26,0);R3.setRenderTarget(rt);R3.clear();R3.render(s,k);R3.setRenderTarget(null);R3.setClearColor(f,a);rt.texture.anisotropy=4;return TAFEL=rt.texture}
let MTA=null;const tafelMat=()=>MTA??=werk({map:baumTafeln(),alphaTest:.33,lam:1,fk:'uniform float matt;\n',col:'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.87,.94),.10+matt*.12);',vk:'attribute float aV;uniform float nah;varying vec3 vBn;\n',
  vb:`vec3 bO=instanceMatrix[3].xyz;vec2 bG=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));vec3 bZ=cameraPosition-bO;bZ.y=0.;float bE=length(bZ);bZ/=max(bE,.01);vec3 bR=vec3(bZ.z,0.,-bZ.x);vMapUv=vec2((aV+uv.x)/3.,uv.y);vBn=normalize(bZ*.55+vec3(0.,.55,0.)+bR*(uv.x-.5)*2.6);`,
  vn:'\n',pv:`vNormal=normalize((viewMatrix*vec4(vBn,0.)).xyz);vec3 bP=bO+bR*(uv.x-.5)*bG.x*.5+vec3(0.,(uv.y*1.06-.02)*bG.y,0.);vec4 mvPosition=viewMatrix*vec4(bP,1.);gl_Position=projectionMatrix*mvPosition;if(bE<nah)gl_Position=vec4(2.,2.,2.,1.);vW=bP;vNw=vBn;`});
const SCHT=leinwand(64,256,(c,w,h)=>{for(let y=0;y<h;y++){const t=y/h,b=(1-t)*w*.46*(.8+.2*Math.sin(y*.7))+1,g=c.createLinearGradient(w/2-b,0,w/2+b,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,'rgba(0,0,0,1)');g.addColorStop(.65,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,h-1-y,w,1)}});
const MSD=werk({map:SCHT,lam:1,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fk:'uniform float schR,matt;\n',col:'{float e=length(vW-cameraPosition);diffuseColor=vec4(.20,.29,.46,diffuseColor.a*.62*smoothstep(schR*.95,schR*1.35,e)*(1.-matt));}'});
function baueWald(S,W,g,R,q){const B=[],zell=new Map(),st=5.2/Math.sqrt(q.baum),ua=S.u0-120,ue=S.uE+260;
  const setz=(x,u,gr)=>{const xc=S.xg(u),ae=Math.abs(x-xc);if(u>S.uL+110&&ae<560&&u<S.uE+900&&R()<.93)return;S.lot(x,u);const d=Math.abs(S.d),s=S.s,hw=S.bei(S.W,s)/2;if(d<hw+6)return;if(s>S.L-40&&d<hw+34)return;const y=S.hoehe(x,-u),w=waldDichte(S,x,-u,y,d,hw);if(R()>w*(gr>9?.8:.9))return;
    if(1-S.normale(x,-u,{}, 2).y>.34)return;const h=(9+R()*13)*(1-.45*glatt(S.D.wald-350,S.D.wald,y))*(R()<.13?.45:1);B.push([x,y-.25,-u,h,R()*3|0,R()*6.28,d-hw])};
  for(let u=ua;u<ue;u+=st)for(let e=-125;e<125;e+=st)setz(S.xg(u)+e+(R()-.5)*st*.9,u+(R()-.5)*st*.9,st);
  const s2=st*2.05;for(let u=ua-200;u<ue+500;u+=s2)for(let e=-640;e<640;e+=s2)if(Math.abs(e)>125)setz(S.xg(u)+e+(R()-.5)*s2,u+(R()-.5)*s2,10);
  const ch=new Map(),o=new T3.Object3D(),sd=U.sD.value,tl=Math.min(3.2,1/Math.max(.2,sd.y/Math.hypot(sd.x,sd.z))),sx=-sd.x/Math.hypot(sd.x,sd.z),sz=-sd.z/Math.hypot(sd.x,sd.z);
  B.forEach((b,i)=>{const k=Math.floor(-b[2]/260)+','+(b[0]>S.xg(-b[2])?1:0);(ch.get(k)||ch.set(k,[]).get(k)).push(b);const z=Math.floor(b[0]/30)+','+Math.floor(b[2]/30);(zell.get(z)||zell.set(z,[]).get(z)).push(b)});
  const M4=new T3.Matrix4(),X=V3(),Y=V3(),Z=V3(),pg=new T3.PlaneGeometry(1,1);
  for(const L of ch.values()){const ge=new T3.PlaneGeometry(1,1);ge.setAttribute('aV',new T3.InstancedBufferAttribute(new Float32Array(L.map(b=>b[4])),1));const m=new T3.InstancedMesh(ge,tafelMat(),L.length);L.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[3],b[3]);o.rotation.set(0,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();m.boundingSphere.radius+=25;g.add(m);
    const N=L.filter(b=>b[6]<55);if(!N.length)continue;const sm=new T3.InstancedMesh(new T3.PlaneGeometry(1,1),MSD,N.length);N.forEach((b,i)=>{const l=b[3]*tl,x=b[0]+sx*l,z=b[2]+sz*l,y=S.hoehe(x,z)+.25;Z.set(x-b[0],y-b[1]-.45,z-b[2]);X.set(-sz,0,sx).multiplyScalar(-b[3]*.36);Y.crossVectors(X,Z).normalize();if(Y.y<0)Y.negate();M4.makeBasis(X,Z,Y);M4.setPosition(b[0]+Z.x/2,b[1]+.45+Z.y/2,b[2]+Z.z/2);sm.setMatrixAt(i,M4)});sm.computeBoundingSphere();sm.renderOrder=1;g.add(sm)}
  W.nahB=BAUM.map(ge=>{const m=new T3.InstancedMesh(ge,MBN,1400);m.count=0;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m});W.zell=zell;W.baeume=B.length;W.wx=1e9;
  W.waldNah=(x,z)=>{if(Math.hypot(x-W.wx,z-W.wz)<7)return;W.wx=x;W.wz=z;const r=Q().nah,n=[0,0,0];U.nah.value=r-7;for(let i=Math.floor((x-r)/30);i<=Math.floor((x+r)/30);i++)for(let j=Math.floor((z-r)/30);j<=Math.floor((z+r)/30);j++)for(const b of zell.get(i+','+j)||[]){if(Math.hypot(b[0]-x,b[2]-z)>r||n[b[4]]>=1400)continue;o.position.set(b[0],b[1],b[2]);o.scale.setScalar(b[3]);o.rotation.set(0,b[5],0);o.updateMatrix();W.nahB[b[4]].setMatrixAt(n[b[4]]++,o.matrix)}W.nahB.forEach((m,i)=>{m.count=n[i];m.instanceMatrix.needsUpdate=true})}}

/* ───── Fangnetze, Werbebanden, Tore ───── */
const netzT=(f,w)=>leinwand(128,128,(c)=>{c.strokeStyle=f;c.lineWidth=w;for(let i=0;i<=128;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,128);c.moveTo(0,i);c.lineTo(128,i);c.stroke()}c.fillStyle=f;c.fillRect(0,0,128,7);c.fillRect(0,121,128,7)},{wrapS:T3.RepeatWrapping,wrapT:T3.RepeatWrapping,generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter});
const MNB=werk({map:netzT('#e2281e',3.4),transparent:true,side:T3.DoubleSide,depthWrite:false,roughness:.9}),MNA=werk({map:netzT('#1f57b8',3.2),transparent:true,side:T3.DoubleSide,depthWrite:false,roughness:.9});
const WERB=['SCHUSSFAHRT','GLETSCHERQUELL','ZIRBENHOF','SKI-WELTCUP','BERGRADIO','KANTENSCHLIFF 87','ALMBUTTER','FIRNLICHT'],WF=[['#c8102e','#fff'],['#0b5fa5','#fff'],['#f3f1ea','#1c4a2c'],['#fff','#c8102e'],['#ffcf1c','#141414'],['#15181d','#fff'],['#fff','#0b5fa5'],['#0f7a4a','#fff']];
const TW=leinwand(1024,1024,(c,w,h)=>{WERB.forEach((t,i)=>{const y=i*128;c.fillStyle=WF[i][0];c.fillRect(0,y,w,128);c.fillStyle=WF[i][1];c.font='italic 900 92px "Barlow Condensed","Arial Narrow",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,y+68,w-60)})},{generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter});
const MW=werk({map:TW,side:T3.DoubleSide,roughness:.6});
// Bande zwischen zwei Bodenpunkten: Tafel Nr. i
function bande(b,a,c,y0,h,i){const v=1-(i%8+1)/8,V=v+1/8;b.q([a[0],a[1]+y0,a[2]],[c[0],c[1]+y0,c[2]],[c[0],c[1]+y0+h,c[2]],[a[0],a[1]+y0+h,a[2]],[0,v+.004,1,V-.004])}
function baueNetze(S,W,g,kurs){const nb=new Bau(),na=new Bau(),pf=new Bau(),wb=new Bau();const P=(s,d)=>{const p=S.ort(s,d);return[p.x,S.hoehe(p.x,p.z),p.z]};let wi=0;
  const auf=[nb,na,pf,wb],los=()=>{[[nb,MNB],[na,MNA],[pf,MF],[wb,MW]].forEach(([b,m],i)=>{if(b.p.length){const n=b.netz(m,i>1);n.renderOrder=2;g.add(n)}});for(const b of auf){b.p=[];b.n=[];b.c=[];b.u=[]}};
  for(const sd of[0,1]){const vz=sd?1:-1;let u=0;for(let s=-10;s<S.L+20;s+=4){const i=Math.round(s)+VOR,an=S.netz[sd][i]&&S.netz[sd][i+4],hw=S.bei(S.W,s)/2,h2=S.bei(S.W,s+4)/2;
    if(an){const a=P(s,vz*(hw+2.8)),b=P(s+4,vz*(h2+2.8));nb.q([a[0],a[1]-.05,a[2]],[b[0],b[1]-.05,b[2]],[b[0],b[1]+1.9,b[2]],[a[0],a[1]+1.9,a[2]],[u*2,0,u*2+2,1]);pf.col('#d8dde2');if(u%1===0)pf.s([a[0],a[1]-.2,a[2]],[a[0],a[1]+2.05,a[2]],.025,.02,4);
      if(S.H&&(Math.abs(S.bei(S.K,s-12))>.006||S.bei(S.EIS,s)>.75||S.FE[i])){const c=P(s,vz*(hw+4.6)),e=P(s+4,vz*(h2+4.6));na.q([c[0],c[1],c[2]],[e[0],e[1],e[2]],[e[0],e[1]+4.2,e[2]],[c[0],c[1]+4.2,c[2]],[u,0,u+1,2]);if(u%2===0){pf.col('#3a4048');pf.s([c[0],c[1]-.3,c[2]],[c[0],c[1]+4.4,c[2]],.07,.05,5)}}
      if(S.PUB[i]&&u%3===0||(u%26===0)){const c=P(s+.2,vz*(hw+2.6)),e=P(s+3.9,vz*(S.bei(S.W,s+3.9)/2+2.6));vz<0?bande(wb,c,e,.35,.95,wi++):bande(wb,e,c,.35,.95,wi++)}}
    u++;if(u%70===0)los()}los()}}
const torGeo=(()=>{const mk=()=>{const b=new Bau();b.col('#ffffff');for(const x of[-.42,.42])b.s([x,-.3,0],[x,1.85,0],.02,.016,6);b.q([-.4,.95,0],[.4,.95,0],[.4,1.6,0],[-.4,1.6,0]);for(const x of[-.42,.42])b.s([x,0,0],[x,.12,0],.09,.03,6);const g=b.geo();g.fest=1;return g};return mk()})();
const MTO=werk({side:T3.DoubleSide,roughness:.55,vertexColors:true,em:'totalEmissiveRadiance+=diffuseColor.rgb*.30;',vk:'attribute float aK;uniform float ti;\n',vb:'float fl=step(.9,position.y)*step(position.y,1.65)*step(abs(position.x),.405);transformed.z+=fl*sin(ti*11.+instanceMatrix[3].x)*.035;float kn=aK*exp(-aK*1.1)*2.2;transformed.z-=kn*.9*max(0.,transformed.y);transformed.y*=1.-.35*kn;'});
function baueTore(S,W,g,kurs){const T=kurs.tore.filter(t=>!t.ziel),m=new T3.InstancedMesh(torGeo.clone(),MTO,T.length*2),o=new T3.Object3D(),k=new Float32Array(T.length*2),c=[C3('#e0121c'),C3('#1450d2')];m.geometry.setAttribute('aK',new T3.InstancedBufferAttribute(k,1));
  T.forEach((t,i)=>{for(const s of[0,1]){const p=S.ort(t.s,t.d+(s?1:-1)*(t.w/2+.45));o.position.set(p.x,S.hoehe(p.x,p.z),p.z);o.rotation.set(0,-p.h,0);o.updateMatrix();m.setMatrixAt(i*2+s,o.matrix);m.setColorAt(i*2+s,c[t.f])}});m.castShadow=true;m.frustumCulled=false;g.add(m);W.torM=m;W.torK=k;
  W.torPos=T.map(t=>[0,1].map(s=>S.ort(t.s,t.d+(s?1:-1)*(t.w/2+.45))))}
function baueFelsen(S,g,R){const geo=new T3.SphereGeometry(1,14,10),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.42*rau(x*1.7+9,y*1.7+z*1.3)+.2*rau(x*4+z*3,y*4);p.setXYZ(i,x*k,y*k,z*k)}geo.computeVertexNormals();geo.setAttribute('color',new T3.BufferAttribute(new Float32Array(p.count*3).fill(1),3));
  const L=[];for(let s=0;s<S.L;s+=2){const f=S.FE[Math.round(s)+VOR];if(!f)continue;for(const v of[-1,1])if(R()<(f>1?.75:.22)){const hw=S.bei(S.W,s)/2,gr=(f>1?2.6:1.3)*(1+R()*1.6),d=hw+5.5+gr+R()*(f>1?5:16),q=S.ort(s,v*d);L.push([q.x,S.hoehe(q.x,q.z),q.z,gr,R])}}if(!L.length)return;
  const m=new T3.InstancedMesh(geo,MS,L.length),o=new T3.Object3D();L.forEach((l,i)=>{o.position.set(l[0],l[1]+l[3]*.25,l[2]);o.scale.set(l[3]*(1+R()*.6),l[3]*(.8+R()*.8),l[3]);o.rotation.set(R()*.5,R()*6,R()*.5);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;g.add(m)}

/* ───── Zuschauer ───── */
const mensch=(()=>{const b=new Bau();b.col('#22262e');b.s([-.09,0,0],[-.09,.8,0],.075,.09,5);b.s([.09,0,0],[.09,.8,0],.075,.09,5);b.col('#ffffff');b.s([0,.74,0],[0,1.3,0],.2,.21,7);b.s([0,1.3,0],[0,1.47,0],.21,.09,7);b.s([-.24,1.36,0],[-.42,1.6,-.12],.06,.05,5);b.s([.24,1.36,0],[.42,1.6,-.12],.06,.05,5);b.col('#d9a98a');b.s([0,1.44,0],[0,1.68,0],.095,.1,7);b.col('#b8202a');b.s([0,1.63,0],[0,1.78,0],.112,.05,7);const g=b.geo();g.fest=1;return g})();
const MM=werk({vertexColors:true,side:T3.DoubleSide,vk:'uniform float ti;\n',vb:'float mp=instanceMatrix[3].x*3.7+instanceMatrix[3].z*2.3;float mj=max(0.,sin(ti*(5.+fract(mp)*2.5)+mp*7.))*step(.45,fract(mp*1.37));transformed.y+=mj*.16;if(position.y>1.33&&abs(position.x)>.22)transformed.y+=mj*.22;'});
const FLT=leinwand(256,256,c=>{const f=[['#ed2939','#fff','#ed2939'],['#d52b1e','#d52b1e','#d52b1e'],['#009246','#fff','#ce2b37'],['#111','#d00','#fc0']];f.forEach((k,i)=>{const x=i%2*128,y=(i>>1)*128;k.forEach((q,j)=>{c.fillStyle=q;i===2?c.fillRect(x+j*43,y,43,128):c.fillRect(x,y+j*43,128,43)});if(i===1){c.fillStyle='#fff';c.fillRect(x+52,y+24,24,80);c.fillRect(x+24,y+52,80,24)}})});
const MFL=werk({map:FLT,side:T3.DoubleSide,vk:'uniform float ti;attribute vec3 aF;\n',vb:'transformed.z+=sin(ti*6.+aF.x*3.+aF.z+position.x*4.)*.14*aF.y;transformed.y+=sin(ti*5.+aF.x*2.)*.06*aF.y;'});
function leute(g,L,q,R){if(!L.length)return;const F=['#c8102e','#1450a2','#f2b705','#e9edf2','#22262e','#0f7a4a','#e4572e','#7a2f8f','#2aa7c9','#9aa3ad'].map(c=>C3(c)),o=new T3.Object3D(),n=[];for(const l of L)if(R()<q.leute)n.push(l);for(let a=0;a<n.length;a+=260){const T=n.slice(a,a+260),m=new T3.InstancedMesh(mensch,MM,T.length);T.forEach((l,i)=>{o.position.set(l[0],l[1],l[2]);o.rotation.set(0,l[3]+(R()-.5)*.7,0);o.scale.setScalar(.92+R()*.16);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,F[R()*F.length|0])});m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=stufe()>1;g.add(m)}
  const b=new Bau(),aF=[],st=new Bau();st.col('#cfd4da');for(const l of n){if(R()>.07)continue;const k=R()*4|0,u=k%2*.5,v=.5-(k>>1)*.5,h=2.3+R(),a=l[3]+(R()-.5),c=Math.cos(a),s=Math.sin(a);st.s([l[0],l[1]+1.2,l[2]],[l[0],l[1]+h+.7,l[2]],.014,.012,4);for(let i=0;i<4;i++){const x=i*.28,X=x+.28;b.q([l[0]+c*x,l[1]+h,l[2]+s*x],[l[0]+c*X,l[1]+h,l[2]+s*X],[l[0]+c*X,l[1]+h+.7,l[2]+s*X],[l[0]+c*x,l[1]+h+.7,l[2]+s*x],[u+i*.125,v,u+i*.125+.125,v+.5]);for(const w of[x,X,X,x,X,x])aF.push(l[0]+x,w,l[2])}}
  if(b.p.length){const ge=b.geo();ge.setAttribute('aF',new T3.BufferAttribute(new Float32Array(aF),3));const m=new T3.Mesh(ge,MFL);m.castShadow=true;g.add(m);g.add(st.netz(MF))}}

/* ───── Start, Ziel, Tribünen, Brücke, Hütten ───── */
function baueStadion(S,W,g,kurs,R,q){const b=new Bau(),w=new Bau(),L=[],P=(s,d,y=0)=>{const p=S.ort(s,d);return[p.x,S.hoehe(p.x,p.z)+y,p.z,p.h]};
  // Starthaus: nach hinten offenes Dach auf Stützen, Absperrung, Bande
  {const s=kurs.s0-2,p=S.ort(s),y=S.hoehe(p.x,p.z);b.r(p.x,y,p.z,p.h);b.col('#8a5a34');for(const x of[-3.4,3.4])for(const z of[-1.2,4.4])b.k(x-.13,x+.13,-2,3.3,z-.13,z+.13);b.col('#6d4527');b.k(-3.4,3.4,3.2,3.4,-1.35,-1.1);b.col('#7d5030');b.k(-3.5,-3.3,-2,1.1,-1.2,4.4);b.k(3.3,3.5,-2,1.1,-1.2,4.4);
   b.col('#5b3a22');b.q(b.w(-4.2,3.25,-2.2),b.w(-4.2,3.25,5.2),b.w(0,4.7,5.2),b.w(0,4.7,-2.2));b.q(b.w(4.2,3.25,5.2),b.w(4.2,3.25,-2.2),b.w(0,4.7,-2.2),b.w(0,4.7,5.2));b.col('#eef3fa');b.q(b.w(-4.4,3.4,-2.35),b.w(-4.4,3.4,5.35),b.w(0,5.05,5.35),b.w(0,5.05,-2.35));b.q(b.w(4.4,3.4,5.35),b.w(4.4,3.4,-2.35),b.w(0,5.05,-2.35),b.w(0,5.05,5.35));b.col('#dfe8f4');b.t(b.w(-4.4,3.25,-2.3),b.w(4.4,3.25,-2.3),b.w(0,5.05,-2.3));
   w.r(p.x,y,p.z,p.h);w.q(w.w(3.2,2.45,-1.4),w.w(-3.2,2.45,-1.4),w.w(-3.2,3.2,-1.4),w.w(3.2,3.2,-1.4),[1,.504,0,.621]);w.q(w.w(-3.2,2.45,-1.42),w.w(3.2,2.45,-1.42),w.w(3.2,3.2,-1.42),w.w(-3.2,3.2,-1.42),[0,.504,1,.621]);b.col('#c8102e');for(const x of[-.55,.55])b.k(x-.05,x+.05,0,.75,-.1,.1)}
  // Zielbogen
  {const p=S.ort(S.L),hw=S.bei(S.W,S.L)/2+1.2,y=S.hoehe(p.x,p.z);b.r(p.x,y,p.z,p.h);b.col('#c8102e');for(const x of[-hw,hw])b.k(x-.8,x+.8,-2,7.4,-.8,.8);b.k(-hw-.8,hw+.8,7.2,9.6,-.8,.8);w.r(p.x,y,p.z,p.h);
   for(const[z,v]of[[.83,1],[-.83,-1]])for(let i=0;i<3;i++){const a=-hw+i*hw*2/3,c=a+hw*2/3-.4,V=1-([3,0,3][i]+1)/8;v>0?w.q(w.w(a+.2,7.5,z),w.w(c,7.5,z),w.w(c,9.3,z),w.w(a+.2,9.3,z),[0,V+.004,1,V+.121]):w.q(w.w(c,7.5,z),w.w(a+.2,7.5,z),w.w(a+.2,9.3,z),w.w(c,9.3,z),[0,V+.004,1,V+.121])}}
  // Tribünen neben dem Auslauf und Abschluss mit Banden
  for(const v of[-1,1])for(let s=S.L+12;s<S.L+120;s+=9){const hw=S.bei(S.W,s)/2;for(let r=0;r<9;r++){const d=v*(hw+7+r*1.05),p=S.ort(s,d),y0=S.hoehe(...(o=>[o.x,o.z])(S.ort(s,v*(hw+7)))),y=y0+.5+r*.55;b.r(p.x,0,p.z,p.h);b.col(r%2?'#59636f':'#4a535e');b.k(-.52,.52,y-1.5,y,-4.4,4.4);for(let i=0;i<13;i++)if(R()<.86){const c=b.w(0,0,-4.1+i*.68);L.push([c[0],y,c[2],p.h+(v<0?1.57:-1.57)*1])}}}
  let wi=0;for(let s=S.L+4;s<S.L+150;s+=5)for(const v of[-1,1]){const a=P(s,v*(S.bei(S.W,s)/2+3)),c=P(s+4.9,v*(S.bei(S.W,s+4.9)/2+3));v<0?bande(w,a,c,0,1.15,wi++):bande(w,c,a,0,1.15,wi++)}
  {const s=S.L+156,hw=S.bei(S.W,s)/2+4;for(let d=-hw;d<hw;d+=5){const a=P(s,d),c=P(s,d+4.9);bande(w,a,c,0,1.6,wi++);for(let k=0;k<14;k++)if(R()<.75){const l=P(s+2.5+R()*7,d+R()*5);L.push([l[0],l[1],l[2],-l[3]])}}
   // Anzeigetafel
   const p=S.ort(s+14,0),y=S.hoehe(p.x,p.z);b.r(p.x,y,p.z,p.h);b.col('#2b3138');for(const x of[-6,6])b.k(x-.25,x+.25,-2,5,-.3,.3);b.k(-7.6,7.6,4.4,12.6,-.5,.5);W.tafelT=leinwand(1024,544,()=>{});const t=new T3.Mesh(new T3.PlaneGeometry(14.6,7.7),new T3.MeshBasicMaterial({map:W.tafelT,color:0xdddddd}));t.position.set(p.x,y+8.5,p.z);t.rotation.y=-p.h;t.translateZ(.56);g.add(t);W.tafel=t}
  // Zuschauer an den Schlüsselstellen
  for(let s=20;s<S.L;s+=1){if(!S.PUB[Math.round(s)+VOR])continue;const ziel=s>S.L-260;for(const v of[-1,1])for(let k=0;k<(ziel?3:1.4);k++)if(R()<.62){const l=P(s+R(),v*(S.bei(S.W,s)/2+5.6+R()*(ziel?9:5)));L.push([l[0],l[1],l[2],l[3]+(v<0?1.57:-1.57)])}}
  // Bahnbrücke an der Wasserstation, mit Zug
  for(const a of S.ab)if(a.br){const s=(a.s+a.e)/2,p=S.ort(s),y=S.hoehe(p.x,p.z),h=8.2,hw=a.w/2+1.5;b.r(p.x,y,p.z,p.h);b.col('#8d8880');b.k(-hw-3.6,-hw,-6,h,-2.6,2.6);b.k(hw,hw+3.6,-6,h,-2.6,2.6);b.col('#7f7a73');b.k(-42,42,h-1.2,h,-2.6,2.6);for(let x=-40;x<-hw-6;x+=9){b.k(x-1,x+1,-14,h,-1.8,1.8);b.k(-x-1,-x+1,-14,h,-1.8,1.8)}b.col('#eef3fa');b.k(-42,42,h,h+.18,-2.7,2.7);b.col('#5a5f66');for(const z of[-2.5,2.5]){for(let x=-42;x<=42;x+=3)b.k(x-.05,x+.05,h,h+1.2,z-.05,z+.05);b.k(-42,42,h+1.1,h+1.2,z-.05,z+.05)}
    for(const x of[-17,1]){b.col('#1f7a43');b.k(x,x+16.5,h+.9,h+2.2,-1.35,1.35);b.col('#f0c419');b.k(x,x+16.5,h+2.2,h+3.4,-1.3,1.3);b.col('#1d2630');for(let k=0;k<7;k++)for(const z of[-1.36,1.36])b.k(x+.8+k*2.2,x+2.4+k*2.2,h+2.05,h+3.05,Math.min(z,z*.97),Math.max(z,z*.97));b.col('#dfe5ec');b.k(x-.1,x+16.6,h+3.4,h+3.65,-1.45,1.45)}}
  g.add(b.netz(MF));g.add(w.netz(MW));leute(g,L,q,R)}
/* Bauernhaus im Alpenstil: verputzter Sockel, Holz, Balkon, Satteldach mit Schnee */
function haus(b,x,y,z,a,l,br,ge,R){const h=2.8*ge,wd=['#7a5334','#6a452a','#8b6240','#5b4030'][R()*4|0],pu=['#efe9dc','#e8dfcc','#f3f0ea'][R()*3|0];b.r(x,y,z,a);const X=br/2,Z=l/2;b.col(pu);b.k(-X,X,-5,2.8,-Z,Z);b.col(wd);b.k(-X-.05,X+.05,2.8,h+.3,-Z-.05,Z+.05);const f=h+.3+X*.52;b.t(b.w(-X-.05,h+.3,Z+.05),b.w(X+.05,h+.3,Z+.05),b.w(0,f,Z+.05));b.t(b.w(X+.05,h+.3,-Z-.05),b.w(-X-.05,h+.3,-Z-.05),b.w(0,f,-Z-.05));
  const U1=X+1.3,k=.52,yb=h+.3-1.3*k,V=Z+1.4;for(const[c,o]of[['#4a3222',.0],['#eef3fb',.42]]){b.col(c);const t=o+.12;b.q(b.w(-U1,yb+t,V),b.w(0,f+t,V),b.w(0,f+t,-V),b.w(-U1,yb+t,-V));b.q(b.w(0,f+t,V),b.w(U1,yb+t,V),b.w(U1,yb+t,-V),b.w(0,f+t,-V));if(o){b.q(b.w(-U1,yb,V),b.w(0,f,V),b.w(0,f+t,V),b.w(-U1,yb+t,V));b.q(b.w(0,f,V),b.w(U1,yb,V),b.w(U1,yb+t,V),b.w(0,f+t,V));b.q(b.w(0,f,-V),b.w(-U1,yb,-V),b.w(-U1,yb+t,-V),b.w(0,f+t,-V));b.q(b.w(U1,yb,-V),b.w(0,f,-V),b.w(0,f+t,-V),b.w(U1,yb+t,-V));b.q(b.w(-U1,yb,-V),b.w(-U1,yb,V),b.w(-U1,yb+t,V),b.w(-U1,yb+t,-V));b.q(b.w(U1,yb,V),b.w(U1,yb,-V),b.w(U1,yb+t,-V),b.w(U1,yb+t,V))}}
  for(let e=0;e<ge;e++){const y0=.9+e*2.8;for(const s of[-1,1]){for(let i=-X+1.2;i<X-1;i+=2.3){b.col('#f7f4ec');b.k(i-.1,i+1.2,y0-.1,y0+1.4,Math.min(s*Z,s*(Z+.1)),Math.max(s*Z,s*(Z+.1)));b.col(R()<.3?'#ffd98a':'#2a3642');b.k(i,i+1.1,y0,y0+1.3,Math.min(s*Z,s*(Z+.13)),Math.max(s*Z,s*(Z+.13)))}for(let i=-Z+1.2;i<Z-1;i+=2.6){b.col(R()<.3?'#ffd98a':'#2a3642');b.k(Math.min(s*X,s*(X+.12)),Math.max(s*X,s*(X+.12)),y0,y0+1.3,i,i+1.1)}}if(e){b.col('#5a3b24');b.k(-X-.2,X+.2,e*2.8-.1,e*2.8+.05,Z,Z+1.1);b.k(-X-.2,X+.2,e*2.8+.1,e*2.8+.95,Z+1.02,Z+1.1)}}b.col('#8c8580');b.k(X*.4,X*.4+.8,f-1.6,f+1.1,-1,-.2)}
function baueDorf(S,W,g,R){let b=new Bau(),n=0;const los=()=>{if(b.p.length){const m=b.netz(MF);m.castShadow=false;g.add(m)}b=new Bau()};const frei=[];
  const setz=(x,u,ge)=>{if(frei.some(f=>Math.hypot(f[0]-x,f[1]-u)<19))return;S.lot(x,u);if(S.s<S.L+NACH-3&&Math.abs(S.d)<S.bei(S.W,S.s)/2+26)return;const N=S.normale(x,-u,{},6);if(N.y<.93)return;frei.push([x,u]);haus(b,x,S.hoehe(x,-u),-u,R()*.9-.45+(R()<.3?1.57:0),9+R()*6,8+R()*4,1+(R()*3|0),R);if(++n%25===0)los()};
  const xc=S.xg(S.uE);for(let i=0;i<S.D.dorf*9&&n<S.D.dorf;i++){const r=55+Math.pow(R(),1.05)*560,a=R()*6.28;setz(xc+Math.cos(a)*r,S.uE+120+Math.sin(a)*r*.62)}
  // Kirche mit Zwiebelturm
  {const x=xc+95,u=S.uE+165,y=S.hoehe(x,-u);b.r(x,y,-u,.3);b.col('#f1eee6');b.k(-5,5,-3,9,-10,8);b.k(-2.8,2.8,-3,24,8,13.6);b.col('#8f3d2c');b.q(b.w(-5.6,8.8,8),b.w(0,14.5,8),b.w(0,14.5,-10.5),b.w(-5.6,8.8,-10.5));b.q(b.w(0,14.5,8),b.w(5.6,8.8,8),b.w(5.6,8.8,-10.5),b.w(0,14.5,-10.5));b.col('#4a6d5e');const c=b.w(0,0,10.8),pr=[[24,3.4],[25.5,2.2],[27,2.9],[28.6,2.6],[30,1.2],[31.5,.5],[35,.05]];for(let i=0;i<6;i++)b.s([c[0],c[1]+pr[i][0],c[2]],[c[0],c[1]+pr[i+1][0],c[2]],pr[i][1],pr[i+1][1],10);b.col('#1b1f26');b.k(-1.2,1.2,17.6,20,13.6,13.7);b.k(-1.2,1.2,17.6,20,7.9,8.0)}
  // Höfe und Hütten neben der Strecke
  for(const a of S.ab)if(a.huette)for(const v of[-1,1])for(let k=0;k<2;k++){const s=(a.s+a.e)/2+k*24-10,p=S.ort(s,v*(a.w/2+20+k*7+R()*6));haus(b,p.x,S.hoehe(p.x,p.z)+.3,p.z,p.h+v*.4,11,9,1+k,R)}
  {const p=S.ort(kurs_s0(W)+4,-26);haus(b,p.x,S.hoehe(p.x,p.z)+.2,p.z,p.h+.3,13,10,2,R)}los()}
const kurs_s0=W=>W.kurs.s0;
/* Gondelbahn neben der Strecke */
function baueLift(S,W,g){const u0=S.u0+20,u1=S.uL+60,xa=S.xg(S.uL*.5)+(S.D.id==='kandahar'||S.D.id==='lauberhorn'?-1:1)*0,sd=S.D.li>.1?-1:1;let mx=0;for(let i=0;i<S.N;i+=10)mx=Math.max(mx,(S.X[i]-xa)*sd);const x=xa+sd*(mx+75),b=new Bau(),St=[],n=Math.ceil((u1-u0)/135);
  for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;St.push([S.hoehe(x,-u)+15,u])}for(let r=0;r<3;r++)for(let i=1;i<n;i++)St[i][0]=Math.max(St[i][0],(St[i-1][0]+St[i+1][0])/2-6);
  b.col('#8d979f');for(const[y,u]of St){const bo=S.hoehe(x,-u);b.s([x,bo-2,-u],[x,y+.3,-u],.55,.32,8);b.r(x,y,-u,0);b.k(-3.4,3.4,0,.35,-.25,.25);b.k(-3.5,-2.6,-.2,.1,-1.6,1.6);b.k(2.6,3.5,-.2,.1,-1.6,1.6)}b.col('#1a1d21');
  const seil=(v,t)=>{const f=t*n,i=Math.min(n-1,f|0),k=f-i,A=St[i],B=St[i+1];return[x+v*3.05,mix(A[0],B[0],k)-4*k*(1-k)*2.6,-mix(A[1],B[1],k)]};for(const v of[-1,1])for(let i=0;i<n*4;i++)b.s(seil(v,i/n/4),seil(v,(i+1)/n/4),.045,.045,3);g.add(b.netz(MF));
  const k=new Bau();k.col('#30363d');k.s([0,0,0],[0,-2.2,0],.05,.05,4);k.col('#c8102e');k.k(-1,1,-4.4,-3.6,-1.2,1.2);k.col('#26323d');k.k(-.97,.97,-3.6,-2.6,-1.17,1.17);k.col('#eef1f4');k.k(-1,1,-2.6,-2.2,-1.2,1.2);const N=Math.round((u1-u0)/85),m=new T3.InstancedMesh(k.geo(),MF,N*2);m.castShadow=true;m.frustumCulled=false;g.add(m);const o=new T3.Object3D(),L=u1-u0;
  W.zeit.push(t=>{for(let i=0;i<N*2;i++){const v=i<N?-1:1,q=(((i%N)/N+(v<0?1:-1)*t*5/L)%1+1)%1,p=seil(v,q);o.position.set(...p);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true})}
