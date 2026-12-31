'use strict';
/* ───────── 3D-Grafik (three.js) ───────── */
const cv=$('#c'),ov2=$('#o'),ctx=ov2.getContext('2d');
let R3=null,scene,cam,sun,hemi,time=0,dark=0,qual=0;
/* Bildeinstellung: 'a' passt Auflösung und Stufe selbst an, sonst fest 0 Hoch, 1 Mittel, 2 Sparsam */
let bild='a',fein=1,gpu={n:'',art:'?'},schattenT=0;
try{const b=localStorage.getItem('pulverberg-bild');if(b&&b!=='a')bild=+b}catch{}
/* Welche Grafikeinheit benutzt der Browser wirklich? */
function gpuInfo(){let n='';try{const g=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}),e=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');g.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
  n=n.replace(/, or similar$/,'');const roh=n,m=/ANGLE \((?:[^,]+, )?(.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*|, .*)?\)$/i.exec(n);if(m)n=m[1];n=n.replace(/\((R|TM)\)/gi,'').replace(/\/PCIe.*|\/SSE2.*/,'').replace(/\s+/g,' ').trim();
  const art=/swiftshader|llvmpipe|basic render|software/i.test(roh)?'software':/nvidia|geforce|quadro|rtx|radeon (rx|pro|r9|vii)|arc [ab]\d/i.test(n)?'karte':/apple m|apple gpu/i.test(roh)?'karte':/intel|uhd|iris|radeon|adreno|mali|powervr/i.test(roh)?'chip':'?';if(art==='software')n='keine, der Prozessor zeichnet';return{n:n||'unbekannt',art}}
const U={uN:{value:64},uNight:{value:0},uT:{value:0},uSea:{value:0},uGrid:{value:0},tA:{value:null},tF:{value:null},tC:{value:null},tNo:{value:null},tRk:{value:null},tL:{value:null},uSky:{value:new THREE.Vector3(.5,.7,.9)},uSun:{value:new THREE.Vector3(0,1,0)},uBrush:{value:new THREE.Vector4(0,0,0,0)}};

/* ── Texturen, alle beim Start gezeichnet ── */
const per=(n,s)=>(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),w=a=>((a%n)+n)%n;return lerp(lerp(hash(w(i),w(j),s),hash(w(i+1),w(j),s),u),lerp(hash(w(i),w(j+1),s),hash(w(i+1),w(j+1),s),u),v)};
const fbm=(n,s,o)=>{const L=Array.from({length:o},(_,i)=>per(n<<i,s+i));return(x,y)=>{let v=0,a=.5,k=n,t=0;for(const f of L){v+=f(x*k,y*k)*a;t+=a;a*=.5;k*=2}return v/t}};
function dtex(d,s,o={}){const t=new THREE.DataTexture(d,s,s,THREE.RGBAFormat);t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=o.clamp?THREE.LinearFilter:THREE.LinearMipmapLinearFilter;t.generateMipmaps=!o.clamp;t.anisotropy=o.clamp?1:2;t.needsUpdate=true;return t}
let felsD;function texturen(){const S=512,d=new Uint8Array(S*S*4);
  { // Rauschen: rg Gefälle einer Schneeoberfläche, b weiches Rauschen, a Glitzer
    const A=fbm(5,11,6),B=fbm(4,71,5),h=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]=A(x/S,y/S);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,gx=h[y*S+(x+1)%S]-h[y*S+(x+S-1)%S],gy=h[(y+1)%S*S+x]-h[(y+S-1)%S*S+x];d[i*4]=clamp(128+gx*2600,0,255);d[i*4+1]=clamp(128+gy*2600,0,255);d[i*4+2]=clamp((B(x/S,y/S)-.5)*330+128,0,255);d[i*4+3]=hash(x,y,9)*255}U.tNo.value=dtex(d,S)}
  { // Fels: Schichtung, Risse, Flechten. a: Höhe
    const e=new Uint8Array(S*S*4),A=fbm(4,21,6),B=fbm(3,33,4),D=fbm(9,47,5);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,w=B(u,v),st=.5+.5*Math.sin((v*9+w*2.2)*6.2832),c1=Math.abs(A(u,v)-.5),c2=Math.abs(D(u,v)-.5),cr=Math.min(1,c1*13)*Math.min(1,.35+c2*16);
      const h=clamp((A(v,u)*.7+st*.22+.1)*(.35+.65*cr),0,1),g=70+h*135,t=B(v+.3,u);d[0]=0;const i=(y*S+x)*4;e[i]=clamp(g*(.98+t*.12),0,255);e[i+1]=clamp(g*(.965+t*.03),0,255);e[i+2]=clamp(g*(1.0-t*.09),0,255);e[i+3]=h*255}
    U.tRk.value=dtex(e,S);felsD=e}
  /* Texturschichten der Modelle */
  const NL=14,Z=512,out=new Uint8Array(Z*Z*4*NL),c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d',{willReadFrequently:true}),r=rng(5),
   rect=(X,Y,w,h,f)=>{x.fillStyle=f;x.fillRect(X,Y,w,h)},gr=(g,a=1)=>`rgba(${g|0},${g|0},${g|0},${a})`,spk=(n,a,b,m,o)=>{for(let i=0;i<n;i++)rect(r()*Z,r()*Z,1+r()*m,1+r()*m,gr(a+r()*(b-a),o))},
   up=l=>{const D=x.getImageData(0,0,Z,Z).data;for(let y=0;y<Z;y++)out.set(D.subarray((Z-1-y)*Z*4,(Z-y)*Z*4),(l*Z+y)*Z*4)};
  rect(0,0,Z,Z,'#ccc');spk(6000,190,220,2,.4);up(0);
  // Holz: Bohlen mit Maserung
  for(let i=0;i<8;i++){const g=186+r()*44;rect(0,i*64,Z,64,`rgb(${g|0},${g*.97|0},${g*.92|0})`);for(let k=0;k<60;k++){const y=i*64+4+r()*56;x.strokeStyle=gr(r()<.6?90:240,.06+r()*.16);x.lineWidth=.6+r()*1.8;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+r()*8-4,340,y+r()*8-4,Z,y);x.stroke()}for(let k=0;k<2;k++){const X=r()*Z,Y=i*64+14+r()*36;x.fillStyle=gr(70,.4);x.beginPath();x.ellipse(X,Y,7,4,0,0,7);x.fill();x.strokeStyle=gr(90,.3);x.beginPath();x.ellipse(X,Y,13,7,0,0,7);x.stroke()}rect(0,i*64,Z,4,gr(40,.75));rect(0,i*64+4,Z,3,gr(255,.25));const X=(i*197)%Z;rect(X,i*64,3,64,gr(40,.6))}up(1);
  // Bruchstein
  rect(0,0,Z,Z,'#6d6a66');for(let j=0;j<9;j++){let X=-((j*53)%70);const H=Z/9;while(X<Z){const w=50+r()*70,g=150+r()*85;x.fillStyle=`rgb(${g|0},${g*(.95+r()*.05)|0},${g*(.88+r()*.1)|0})`;x.beginPath();x.roundRect(X+3,j*H+3,w-6,H-6,9);x.fill();x.fillStyle=gr(255,.16);x.beginPath();x.roundRect(X+5,j*H+4,w-12,H*.3,7);x.fill();x.fillStyle=gr(20,.13);x.beginPath();x.roundRect(X+4,j*H+H*.68,w-8,H*.24,7);x.fill();X+=w}}spk(9000,60,240,2.5,.18);up(2);
  // Schnee
  rect(0,0,Z,Z,'#f0f0f0');for(let i=0;i<60;i++){const X=r()*Z,Y=r()*Z,q=30+r()*80,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,gr(r()<.5?255:205,.2));g.addColorStop(1,gr(230,0));x.fillStyle=g;x.fillRect(X-q,Y-q,2*q,2*q)}spk(5000,215,255,2,.4);up(3);
  // Trapezblech
  for(let i=0;i<16;i++){const g=x.createLinearGradient(i*32,0,i*32+32,0);for(const[p,v]of[[0,235],[.35,225],[.45,130],[.85,170],[1,235]])g.addColorStop(p,gr(v));x.fillStyle=g;x.fillRect(i*32,0,33,Z)}spk(3000,120,240,2,.18);up(4);
  // Glas mit Spiegelung
  {const g=x.createLinearGradient(0,0,Z*.6,Z);g.addColorStop(0,'#f4f8fc');g.addColorStop(.45,'#9fb4c4');g.addColorStop(.5,'#e4eef6');g.addColorStop(1,'#7f98aa');x.fillStyle=g;x.fillRect(0,0,Z,Z);for(let i=0;i<9;i++){x.save();x.translate(r()*Z,r()*Z);x.rotate(-.7);rect(-40,0,20+r()*60,900,gr(255,.09));x.restore()}}up(5);
  // Schindeln
  rect(0,0,Z,Z,'#666');for(let j=0;j<12;j++)for(let i=-1;i<13;i++){const g=150+r()*80;x.fillStyle=gr(g);x.fillRect(i*42+(j&1)*21+1,j*42.7,40,40);rect(i*42+(j&1)*21+1,j*42.7+34,40,8,gr(40,.4))}up(6);
  // Beton
  rect(0,0,Z,Z,'#cfcfcc');spk(16000,140,240,3,.2);for(let i=0;i<30;i++){const X=r()*Z,q=30+r()*60,Y=r()*Z,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,gr(90,.12));g.addColorStop(1,gr(90,0));x.fillStyle=g;x.fillRect(X-q,Y-q,2*q,2*q)}for(const a of[0,256])rect(0,a,Z,3,gr(70,.45)),rect(a,0,3,Z,gr(70,.45));up(7);
  // Stoff
  rect(0,0,Z,Z,'#dedede');for(let i=0;i<Z;i+=4){rect(i,0,2,Z,gr(255,.18));rect(0,i,Z,2,gr(120,.12))}up(8);
  // Metall
  rect(0,0,Z,Z,'#d6d8da');for(let i=0;i<Z;i++)rect(0,i,Z,1,gr(r()<.5?255:110,r()*.14));up(9);
  // Zweige: von oben (Stamm) nach unten hängend, mit Schneepolstern
  x.clearRect(0,0,Z,Z);{const zw=(X,Y,l,a,w,g)=>{for(let k=0;k<l;k+=3.4){const t=k/l,px=X+Math.sin(a)*k,py=Y+Math.cos(a)*k+t*t*l*.1,q=(1-t*.72)*w;for(const s of[-1,1]){const b=a+s*(1.05-t*.35);x.strokeStyle=`rgb(${g[0]*(1-t*.1)+r()*24|0},${g[1]+r()*30|0},${g[2]+r()*20|0})`;x.lineWidth=2.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(b)*q,py+Math.cos(b)*q);x.stroke()}}};
    for(let L=0;L<4;L++)for(let i=0;i<13;i++){const X=(i+.5*(L&1)+r()*.5)*Z/13,l=(170+r()*100),Y=L*85+r()*30-20;for(const o of[0,-Z,Z])zw(X+o,Y,l,(r()-.5)*.35,34-L*2,[14+L*5,46+L*9,40+L*4])}
    for(let L=0;L<4;L++)for(let i=0;i<15;i++){const X=(i+r()*.9)*Z/15,Y=L*92+12+r()*76,ln=34+r()*46;for(let k=0;k<46;k++){const t=r(),b=(r()-.5)*1.7,px=X+(r()-.5)*(30-t*20),py=Y+t*ln,l=9+r()*13,g=r();x.strokeStyle=g<.22?`rgba(150,184,190,.9)`:`rgba(${214+g*36|0},${226+g*26|0},${240+g*14|0},.95)`;x.lineWidth=1.8+r()*2.4;for(const o of[0,-Z,Z]){x.beginPath();x.moveTo(px+o,py);x.lineTo(px+o+Math.sin(b)*l,py+Math.cos(b)*l);x.stroke()}}}rect(0,0,Z,26,'#eef4fc');
    const D=x.getImageData(0,0,Z,Z);for(let i=0;i<D.data.length;i+=4)if(D.data[i+3]<130){D.data[i]=26;D.data[i+1]=58;D.data[i+2]=50;D.data[i+3]=0}else D.data[i+3]=255;x.putImageData(D,0,0)}up(10);
  // Schilder
  rect(0,0,Z,Z,'#5d3a22');x.textAlign='center';x.textBaseline='middle';SCH.forEach((t,i)=>{const X=i%4*128,Y=(i>>2)*64,B={P:'#1452a8','+':'#d02a2a',H:'#1452a8',ZIEL:'#c0207a',START:'#1f5fb0',BERGWACHT:'#c22a2a',PISTENRETTER:'#c22a2a',PARKHAUS:'#1452a8',FUNPARK:'#7b3fd0','APRÈS-SKI':'#b01f4a',RESTAURANT:'#23292f'}[t]||'#70431f';rect(X,Y,128,64,'#f4e6c4');rect(X+3,Y+4,122,56,B);let z=t.length<3?50:40;do x.font=`600 ${z--}px "Barlow Condensed","Arial Narrow",sans-serif`;while(x.measureText(t).width>112);x.fillStyle='#fff6df';x.fillText(t,X+64,Y+34)});up(11);
  // Netz
  x.clearRect(0,0,Z,Z);x.strokeStyle='#fff';x.lineWidth=5;for(let i=-Z;i<=Z;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+Z,Z);x.stroke();x.beginPath();x.moveTo(i+Z,0);x.lineTo(i,Z);x.stroke()}rect(0,0,Z,12,'#fff');rect(0,Z-12,Z,12,'#fff');up(12);
  out.set(felsD,13*Z*Z*4);for(let i=13*Z*Z*4+3;i<out.length;i+=4)out[i]=255;felsD=null;
  const T=new THREE.DataTexture2DArray(out,Z,Z,NL);T.format=THREE.RGBAFormat;T.type=THREE.UnsignedByteType;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=8;T.needsUpdate=true;U.tA.value=T}

/* ── Materialien ── */
const WPOS=`vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;
#endif
wP=(modelMatrix*wp_).xyz;`;
const LICHT=`totalEmissiveRadiance+=diffuseColor.rgb*texture2D(tL,vec2(wP.x,wP.z)/uN).rgb*uNight*LMUL;`;
function patch(m,man){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:U.tA,tL:U.tL,uNight:U.uNight,uN:U.uN});
  s.vertexShader='attribute vec4 tx;varying vec4 vT;varying vec3 wP;'+(man?'attribute vec3 iA;attribute vec3 iB;attribute vec3 iC;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(man?`vT=vec4(0.);if(tx.z>.5)vColor=tx.z<1.5?iA:tx.z<2.5?iC:tx.z<3.5?iB:iB.zxy;`:'vT=tx;')+WPOS);
  s.fragmentShader=('precision highp sampler2DArray;uniform sampler2DArray tA;uniform sampler2D tL;uniform float uNight,uN;varying vec4 vT;varying vec3 wP;\n#define LMUL .62\n'+s.fragmentShader).replace('#include <color_fragment>',man?'#include <color_fragment>':`float ly=floor(vT.z+.5);vec4 T_=texture(tA,vec3(vT.xy,ly));if(ly==10.||ly==12.){if(T_.a<.42)discard;}
diffuseColor.rgb*=vColor*vColor*(ly==10.||ly==11.?T_.rgb*T_.rgb*1.05:T_.rgb*T_.rgb*1.35);`)
   .replace('#include <roughnessmap_fragment>',man?'float roughnessFactor=.75;':'float roughnessFactor=ly==5.?.12:ly==9.||ly==4.?.45:ly==3.?.7:.9;')
   .replace('#include <emissivemap_fragment>',(man?'':`totalEmissiveRadiance+=diffuseColor.rgb*max(0.,vT.w-1.)*.55+(ly==5.?vec3(1.,.5,.13)*min(vT.w,1.6)*uNight*1.05*T_.r:diffuseColor.rgb*vT.w*uNight*.55);`)+LICHT)};m.customProgramCacheKey=()=>man?'mensch':'bau';return m}
let mBau,mMan,mTer,mRing,mGhost,mBad;
const TERF=`uniform sampler2D tF,tC,tNo,tRk,tL;uniform float uN,uNight,uT,uSea,uGrid;uniform vec3 uSky,uSun;uniform vec4 uBrush;varying vec3 wP,wN;varying float vAo;
vec3 gN;float gR;vec3 gE;
vec4 no(vec2 p){return texture2D(tNo,p);}
void boden(inout vec4 D){vec2 p=wP.xz;vec3 n0=normalize(wN);float g=length(n0.xz)/max(n0.y,.06);
 vec4 f=RING?vec4(0.):texture2D(tF,p/uN),c=RING?vec4(0.):texture2D(tC,(p+.5)/(uN+1.));
 vec4 s1=no(p*.043),s2=no(p*.19+.37),s3=no(p*.83+.11);float far=length(fwidth(p));float nah=1.-smoothstep(.02,.16,far);
 float e=RING?-3.:(f.r*255.-128.)/48.,pi=smoothstep(-.10,.10,e+(s2.b-.5)*.35+(s3.b-.5)*.2),sl=f.a*pi,q=clamp((f.g*255.-70.)/180.,0.,1.),bare=pi*(1.-smoothstep(20.,60.,f.g*255.)),d=f.b*255./60.;
 // Schnee: Windgangeln quer zum Hang, feine Körnung

#if QL<1
 vec2 wi=(no(p*vec2(.32,.11)+s1.b*.12).rg-.5);
#else
 vec2 wi=vec2(0.);
#endif
 vec2 gr=(s2.rg-.5)*.38+wi*.34+(s3.rg-.5)*.24*nah;gr*=1.-pi*.8;
 vec3 sn=mix(vec3(.80,.86,.94),vec3(.90,.925,.955),s1.b*.6+s2.b*.4);
 float rough=.72;
 // Fels
 float rk=smoothstep(.58,.80,g+(s1.b-.5)*.55+(s2.b-.5)*.42+(s3.b-.5)*.12)*(1.-smoothstep(-.8,-.05,e))*(1.-smoothstep(.1,.5,c.r+c.g));
 // Piste: Cordrillen entlang der Fahrtrichtung
 if(pi>.001){vec2 o=vec2(.4/uN,0.);vec2 gd=vec2(texture2D(tF,p/uN+o.xy).b-texture2D(tF,p/uN-o.xy).b,texture2D(tF,p/uN+o.yx).b-texture2D(tF,p/uN-o.yx).b);gd/=length(gd)+.004;
  float ph=d*52.,fa=(1.-smoothstep(.10,.42,fwidth(ph)/6.283))*q*(1.-sl);vec4 bu=no(p*.27+.7),bv=no(p*.6);
  gr+=pi*(gd*cos(ph)*.55*fa+(1.-q)*(1.-sl)*((bu.rg-.5)*1.5+(bv.rg-.5)*.5)+(s3.rg-.5)*.12);
  vec3 pc=mix(vec3(.78,.86,.97),vec3(.88,.93,.99),q);pc*=1.-(.5+.5*sin(ph))*.10*fa;pc*=1.-(1.-q)*(.20*bu.b+.06);
  // breite Bahnen der Raupe, auch aus der Ferne sichtbar
  pc*=1.-.045*q*(1.-sl)*step(.5,fract(d*.62+.25));
  pc=mix(pc,mix(vec3(.17,.12,.075),vec3(.30,.23,.15),s3.b)*1.1,bare*smoothstep(.42,.62,s2.b*.6+bv.b*.4));
  vec3 sc=vec3(.84,.88,.95)*(1.-.3*exp(-pow((d-.36)*9.,2.)));pc=mix(pc,sc,sl);
  sn=mix(sn,pc,pi*.96);sn*=1.-.13*smoothstep(.20,.0,abs(e-.02))*step(-.4,e);rough=mix(rough,mix(.62,.45,(1.-q)),pi);}
 gN=n0;gN=normalize(gN+vec3(-gr.x,0.,-gr.y)*(1.-rk));
 vec3 col=sn;gE=vec3(0.);
 if(rk>.004){vec3 b=pow(abs(n0),vec3(4.));b/=b.x+b.y+b.z;vec3 w=wP*vec3(1.,1.25,1.);
  
#if QL<1
  vec4 t=texture2D(tRk,w.xz*RS)*b.y+texture2D(tRk,w.zy*RS)*b.x+texture2D(tRk,w.xy*RS)*b.z,t2=texture2D(tRk,w.xz*(RS*.265))*b.y+texture2D(tRk,w.zy*(RS*.265))*b.x+texture2D(tRk,w.xy*(RS*.265))*b.z;
#else
  vec3 gx_=dFdx(w)*RS,gy_=dFdy(w)*RS;vec2 ru,rx,ry;if(b.x>b.y&&b.x>b.z){ru=w.zy;rx=gx_.zy;ry=gy_.zy;}else if(b.z>b.y){ru=w.xy;rx=gx_.xy;ry=gy_.xy;}else{ru=w.xz;rx=gx_.xz;ry=gy_.xz;}
  vec4 t=textureGrad(tRk,ru*RS,rx,ry),t2=textureGrad(tRk,ru*(RS*.265),rx*.265,ry*.265);
#endif

  vec3 r=t.rgb*t.rgb*(.45+t2.rgb)*1.35*vec3(1.0,.95,.90);float h=t.a*.5+t2.a*.9;
  // Neuschnee auf Absätzen
  float ab=smoothstep(.46,.74,t2.a*.45+t.a*.25+n0.y*.55+(s2.b-.5)*.5-.12);r=mix(r,vec3(.84,.88,.94),ab*.88);
  vec3 dx=dFdx(wP),dy=dFdy(wP);vec3 r1=cross(dy,n0),r2=cross(n0,dx);float de=dot(dx,r1);vec3 gb=sign(de)*(dFdx(h)*r1+dFdy(h)*r2);vec3 rn=normalize(abs(de)*n0-gb*.30*(1.-smoothstep(.05,.4,far)*.75));
  col=mix(col,r,rk);gN=normalize(mix(gN,rn,rk));rough=mix(rough,.94,rk);}
 // Ortsplatz: Pflaster, teils verschneit
 float pl=smoothstep(.35,.62,c.r+(s2.b-.5)*.35)*(1.-pi);if(pl>.01){vec2 cb=p*4.+vec2(0.,.5*floor(mod(p.x*4.,2.)));vec2 cf=abs(fract(cb)-.5);float jo=smoothstep(.40,.5,max(cf.x,cf.y))*nah;vec3 pv=mix(vec3(.20,.20,.215),vec3(.34,.33,.325),fract(sin(dot(floor(cb),vec2(12.9,78.2)))*43758.5))*(1.-jo*.5);pv=mix(pv,vec3(.80,.86,.93),smoothstep(.44,.66,s2.b*.6+s1.b*.4));col=mix(col,pv,pl);gN=normalize(mix(gN,n0,pl*.6));}
 // Eis und Meer
 float wa=smoothstep(.40,.56,c.g+(s2.b-.5)*.14),me=RING?uSea*(1.-smoothstep(.10,.16,wP.y)):uSea*wa*step(wP.y,.6);
 if(RING)wa=me;
 if(wa>.001){vec4 ri=no(p*.21),rj=no(p*.52+.5);float cr=smoothstep(.022,.0,abs(ri.b-.5))+.6*smoothstep(.018,.0,abs(rj.b-.5));
  vec3 ic=mix(vec3(.18,.40,.55),vec3(.45,.68,.80),ri.b)+cr*.30;ic=mix(ic,vec3(.85,.9,.96),smoothstep(.5,.68,s1.b*.5+s2.b*.5)*.85);vec3 V=normalize(cameraPosition-wP);
  if(me>.0){vec2 wv=(no(p*.09+uT*vec2(.006,.004)).rg-.5)+(no(p*.31-uT*vec2(.011,.006)).rg-.5)*.7+(no(p*1.1+uT*.02).rg-.5)*.4*nah;vec3 wn=normalize(vec3(wv.x*.55,1.,wv.y*.55));float fr=.04+.96*pow(1.-max(dot(wn,V),0.),5.);
   col=mix(col,vec3(.012,.055,.085),me);gE+=me*(uSky*uSky*fr*1.0+vec3(1.,.93,.8)*pow(max(dot(reflect(-V,wn),uSun),0.),260.)*2.*(1.-uNight));gN=mix(gN,wn,me);rough=mix(rough,.35,me);}
  col=mix(col,ic,wa*(1.-me));gN=normalize(mix(gN,vec3(0.,1.,0.),wa*(1.-me)*.9));rough=mix(rough,.28,wa*(1.-me));gE+=uSky*uSky*.20*pow(1.-max(V.y,0.),4.)*wa*(1.-me);}
 // Glitzern
 {vec3 V=normalize(cameraPosition-wP);float sp=no(p*3.1+V.xz*.05).a;gE+=vec3(1.)*smoothstep(.985,1.,sp)*nah*(1.-rk)*(1.-wa)*(1.-uNight)*max(dot(n0,uSun),0.)*.55;}
 col*=mix(.55,1.,vAo);
 if(uGrid>.5&&!RING){vec2 a=abs(fract(p)-.5),w=fwidth(p);float l=smoothstep(.5-w.x*1.4-.008,.5,a.x)+smoothstep(.5-w.y*1.4-.008,.5,a.y);col=mix(col,vec3(.12,.25,.45),min(l,1.)*.22*(1.-smoothstep(.06,.2,far)));}
 if(uBrush.w>0.){float r=length(p-uBrush.xy);gE+=vec3(1.,.75,.2)*.5*(smoothstep(uBrush.z-.12-far*2.,uBrush.z-far,r)-smoothstep(uBrush.z,uBrush.z+far*1.5+.02,r));}
 D.rgb=col;gR=rough;}
`;
function terrMat(ring){const m=new THREE.MeshStandardMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='attribute float ao;varying vec3 wP,wN;varying float vAo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;wN=normal;vAo=ao;');
  s.fragmentShader=`#define RING ${ring?'true':'false'}\n#define RS ${ring?.071:.23}\n#define LMUL .9\n#define QL ${qual}\n`+s.fragmentShader.replace('void main() {',TERF+'void main() {').replace('#include <color_fragment>','boden(diffuseColor);').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;'+(ring?'':LICHT))};m.customProgramCacheKey=()=>'terr'+(ring?1:0)+qual;return m}

/* ── Aufbau ── */
let sky,terr=[],ring=null,gStat=[],gTree=[],dynG={},lineM=null,puff,flocken,glowP,ghost,LMc,LMx,lamps=[],bulbs=[],fxS=[],lmDirty=true;
function start3(){gpu=gpuInfo();qual=bild==='a'?{software:2,chip:1}[gpu.art]??0:bild;
  // Weiche Schatten aus vier statt siebzehn Proben für Mittel und Sparsam
  {const C=THREE.ShaderChunk,k='shadowmap_pars_fragment',a=C[k].indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=C[k].indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(a>0&&b>a)C[k]=C[k].slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
   vec2 ts_=1./shadowMapSize,uv_=shadowCoord.xy*shadowMapSize-.5,f_=fract(uv_);uv_=(floor(uv_)+.5)*ts_;
   shadow=mix(mix(texture2DCompare(shadowMap,uv_,shadowCoord.z),texture2DCompare(shadowMap,uv_+vec2(ts_.x,0.),shadowCoord.z),f_.x),mix(texture2DCompare(shadowMap,uv_+vec2(0.,ts_.y),shadowCoord.z),texture2DCompare(shadowMap,uv_+ts_,shadowCoord.z),f_.x),f_.y);
  `+C[k].slice(b)}
  R3=new THREE.WebGLRenderer({canvas:cv,antialias:qual<1&&(devicePixelRatio||1)<1.9,powerPreference:'high-performance'});if(!R3.capabilities.isWebGL2)throw Error('WebGL 2 fehlt');
  R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.shadowMap.enabled=true;
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xbcd3e6,.002);cam=new THREE.PerspectiveCamera(36,1,.12,2600);
  sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;scene.add(sun,sun.target);hemi=new THREE.HemisphereLight(0x9fc4ff,0xdfe8f4,.6);scene.add(hemi);
  texturen();
  mBau=patch(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}));mBau.shadowSide=THREE.DoubleSide;mMan=patch(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}),true);
  mTer=terrMat(false);mRing=terrMat(true);mTer.shadowSide=THREE.FrontSide;
  mGhost=new THREE.MeshBasicMaterial({color:0x48d070,transparent:true,opacity:.55,depthWrite:false});mBad=new THREE.MeshBasicMaterial({color:0xf04038,transparent:true,opacity:.55,depthWrite:false});
  // Himmel
  sky=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{tNo:U.tNo,uT:U.uT,uSun:U.uSun,a:{value:new THREE.Color()},b:{value:new THREE.Color()},sc:{value:new THREE.Color()},cl:{value:.4},nt:U.uNight},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=(projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.)).xyww;}',
   fragmentShader:`uniform sampler2D tNo;uniform float uT,cl,nt;uniform vec3 uSun,a,b,sc;varying vec3 v;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(b,a,pow(smoothstep(0.,.75,h),.62));float s=max(dot(d,uSun),0.);c+=sc*(pow(s,7.)*.20+pow(s,60.)*.35+smoothstep(.9994,.9998,s)*2.)*(1.-nt)*(1.-cl*.7);
   vec2 p=d.xz/(h+.16);float n=texture2D(tNo,p*.052+uT*.0006).b*.55+texture2D(tNo,p*.14-uT*.0009).b*.3+texture2D(tNo,p*.41).b*.15;float m=smoothstep(.72-cl*.42,.92-cl*.22,n)*smoothstep(0.,.16,h);vec3 w=mix(b*.96,vec3(1.)*(.5+.5*b),smoothstep(.4,.9,n+(s-.5)*.2));c=mix(c,w*mix(1.,.30,nt),m*.9);
   float st=smoothstep(.994,1.,texture2D(tNo,p*.9).a)*nt*(1.-m)*smoothstep(.05,.3,h);c+=st*.8;gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=4;scene.add(sky);
  // Schwaden, Funken und Lichtpunkte
  const pts=(n,add)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('k',new THREE.BufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('s',new THREE.BufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage));
   const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{pz:{value:600}},vertexShader:'attribute vec4 k;attribute float s;uniform float pz;varying vec4 c;void main(){c=k;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*pz/-p.z,1.,400.);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(0.,1.,d);if(a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*a);}'});
   const p=new THREE.Points(g,m);p.frustumCulled=false;p.cnt=n;p.renderOrder=add?6:5;scene.add(p);return p};
  puff=pts(7000);glowP=pts(3000,true);
  {const n=5000,g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3));flocken=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,o:{value:new THREE.Vector3()},b:{value:40},w:{value:.2},pz:{value:600},al:{value:.8}},vertexShader:'uniform float uT,b,w,pz;uniform vec3 o;varying float f;void main(){vec3 q=position*b;q.y-=uT*(1.6+position.x)*(.05*b+.6);q.x+=uT*w*(4.+position.z*3.)+sin(uT+position.y*40.)*.3;q.z+=uT*w*2.;q=mod(q-o,b)-b*.5+o;vec4 p=modelViewMatrix*vec4(q,1.);f=1.-smoothstep(b*.35,b*.5,length(q-o));gl_Position=projectionMatrix*p;gl_PointSize=clamp(.035*pz/-p.z*(.7+position.z),1.,14.);}',fragmentShader:'uniform float al;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,1.,1.,(1.-smoothstep(.3,1.,d))*al*f);}'}));flocken.frustumCulled=false;flocken.renderOrder=7;scene.add(flocken)}
  LMc=document.createElement('canvas');LMc.width=LMc.height=1024;LMx=LMc.getContext('2d');U.tL.value=new THREE.CanvasTexture(LMc);U.tL.value.flipY=false;U.tL.value.generateMipmaps=false;U.tL.value.minFilter=THREE.LinearFilter;
  ghost=new THREE.Group();scene.add(ghost);setQual(qual);
  cv.addEventListener('webglcontextlost',()=>{save();setTimeout(()=>location.reload(),600)})}
/* 0 Hoch, 1 Mittel, 2 Sparsam */
function setBild(b){bild=b;try{localStorage.setItem('pulverberg-bild',b)}catch{}fein=1;takt.reset();setQual(b==='a'?{software:2,chip:1}[gpu.art]??0:b)}
function setQual(q){qual=q;R3.shadowMap.type=q?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;for(const m of[mBau,mMan,mTer,mRing])m.needsUpdate=true;for(const m of terr)m.castShadow=q<2;sun.shadow.autoUpdate=false;schattenT=0;const s=[4096,2048,1024][q];if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.mapSize.set(s,s);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;treeDirty=true;size()}
/* Bildregler: misst die Bildrate und senkt erst die Auflösung, dann die Stufe. Bringt das nichts, liegt es nicht an der Grafik */
const takt={n:0,t:0,fps:0,vor:0,tief:0,gut:0,deckel:1,aus:0,reset(){Object.assign(this,{n:0,t:0,vor:0,tief:0,gut:0,deckel:1,aus:0})},
  mess(dt){if(dt>.4||document.hidden){this.n=this.t=0;return}this.n++;if((this.t+=dt)<1.2)return;const f=this.fps=this.n/this.t;this.n=this.t=0;if(bild!=='a')return;
    if(this.vor){const bringt=f>this.vor*1.04;this.vor=0;if(!bringt&&++this.aus>=3){fein=1;this.aus=-40;size();return}if(bringt)this.aus=0}
    if(this.aus<0){this.aus++;return}
    if(f<47){this.gut=0;if(++this.tief<2)return;this.tief=0;this.vor=f;this.deckel=Math.max(.5,fein-.01);if(fein>.72||qual===2&&fein>.5){fein=Math.max(.5,fein*(f<28?.74:.86));size()}else if(qual<2){fein=.86;setQual(qual+1)}else this.vor=0}
    else{this.tief=0;if(f>57&&fein<1&&fein*1.12<=this.deckel&&++this.gut>6){this.gut=0;fein=Math.min(1,fein*1.12);size()}}}};
const dispose=m=>{scene.remove(m);m.geometry.dispose();m.dispose?.()};

/* Gelände als Netz, in Kacheln zum Wegschneiden außerhalb des Bildes (im Bild nicht sichtbar) */
function buildTerrain(){terrDirty=false;U.uN.value=N;const M=N+1;
  const A=new Float32Array(M*M),RR=4;{const t=new Float32Array(M*M),h=(x,y)=>H[clamp(y,0,N)*M+clamp(x,0,N)];for(let y=0;y<M;y++)for(let x=0;x<M;x++){let a=0;for(let k=-RR;k<=RR;k++)a+=h(x+k,y);t[y*M+x]=a/(2*RR+1)}for(let y=0;y<M;y++)for(let x=0;x<M;x++){let a=0;for(let k=-RR;k<=RR;k++)a+=t[clamp(y+k,0,N)*M+x];A[y*M+x]=clamp(1+(H[y*M+x]-a/(2*RR+1))*.13,.1,1)}}
  const pos=new Float32Array(MF*MF*3),nor=new Float32Array(MF*MF*3),ao=new Float32Array(MF*MF);
  for(let j=0;j<MF;j++)for(let i=0;i<MF;i++){const o=j*MF+i,l=i?o-1:o,r=i<MF-1?o+1:o,u=j?o-MF:o,d=j<MF-1?o+MF:o,gx=(HF[r]-HF[l])*HU*SUB/(r-l),gy=(HF[d]-HF[u])*HU*SUB/((d-u)/MF),q=1/Math.hypot(gx,1,gy);pos[o*3]=i/SUB;pos[o*3+1]=HF[o]*HU;pos[o*3+2]=j/SUB;nor[o*3]=-gx*q;nor[o*3+1]=q;nor[o*3+2]=-gy*q;
    const x=Math.min(N-1,i/SUB|0),y=Math.min(N-1,j/SUB|0),f=i/SUB-x,g=j/SUB-y,k=y*M+x;ao[o]=lerp(lerp(A[k],A[k+1],f),lerp(A[k+M],A[k+M+1],f),g)}
  const P=new THREE.BufferAttribute(pos,3),Q=new THREE.BufferAttribute(nor,3),O=new THREE.BufferAttribute(ao,1),B=48;
  if(terr.length&&terr.n===N){const g=terr[0].geometry;for(const m of terr)m.geometry.setAttribute('position',P).setAttribute('normal',Q).setAttribute('ao',O);g.attributes.position.needsUpdate=true;for(const m of terr)kugelBox(m)}
  else{terr.forEach(dispose);terr=[];terr.n=N;for(let cy=0;cy<N;cy+=B)for(let cx=0;cx<N;cx+=B){const w=Math.min(B,N-cx)*SUB,h=Math.min(B,N-cy)*SUB,I=new Uint32Array(w*h*6);let k=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(cy*SUB+j)*MF+cx*SUB+i,b=a+1,c=b+MF,d=a+MF;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=a;I[k++]=d;I[k++]=c}
    const g=new THREE.BufferGeometry();g.setAttribute('position',P);g.setAttribute('normal',Q);g.setAttribute('ao',O);g.setIndex(new THREE.BufferAttribute(I,1));const m=new THREE.Mesh(g,mTer);m.renderOrder=2;m.castShadow=qual<2;m.receiveShadow=true;m.q=[cx,cy,Math.min(B,N-cx),Math.min(B,N-cy)];kugelBox(m);scene.add(m);terr.push(m)}}
  const cc=new Uint8Array(M*M*4);for(let y=0;y<M;y++)for(let x=0;x<M;x++){let pl=0,la=0,n=0;for(const[a,b]of[[x-1,y-1],[x,y-1],[x-1,y],[x,y]])if(inb(a,b)){n++;const s=surf[ti(a,b)];if(s===5)pl++;if(s===4)la++}cc[(y*M+x)*4]=pl/n*255;cc[(y*M+x)*4+1]=la/n*255}
  U.tC.value?.dispose();U.tC.value=dtex(cc,M,{clamp:1});U.uSea.value=G.sea?1:0;
  if(!ring||ring.key!==G.h)buildRing();treeDirty=true}
function kugelBox(m){const[x,y,w,h]=m.q;let a=1e9,b=-1e9;for(let j=y*SUB;j<=(y+h)*SUB;j+=2)for(let i=x*SUB;i<=(x+w)*SUB;i+=2){const z=HF[j*MF+i];if(z<a)a=z;if(z>b)b=z}m.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(x+w/2,(a+b)/2*HU,y+h/2),Math.hypot(w/2,h/2,(b-a)/2*HU)+1)}
/* Berge jenseits der Karte */
function fern(x,y){const dx=x<0?-x:x>N?x-N:0,dy=y<0?-y:y>N?y-N:0,d=Math.hypot(dx,dy),e=H[idx(clamp(Math.round(x),0,N),clamp(Math.round(y),0,N))];if(!d)return e;
  const s=(G.map||0)+60,tal=G.dorf?smooth(.1,.85,(y-N/2)/Math.hypot(x-N/2,y-N/2)):smooth(-.2,.75,((x-N/2)+(y-N/2))/(Math.hypot(x-N/2,y-N/2)*1.414)),rg=(k,q)=>1-Math.abs(noise(x/k,y/k,s+q)*2-1),k=clamp(N/150,.7,1.5),m=(rg(70*k,1)*.62+rg(33*k,2)*.28*rg(70*k,1)*1.6+rg(13,3)*.10+noise(x/5,y/5,s+4)*.03)*150*k*lerp(1,.34,tal)-10;
  let v=lerp(e,Math.max(1.5,m),smooth(0,N*.42,d));if(G.sea===2?y>N*.84:G.sea&&y>N*.86&&x<N*1.05+(y-N)*.6)v=lerp(v,.1,G.sea===2?smooth(N*.84,N*.9,y):smooth(0,14,Math.max(dy,dx*.8)+(e<1?14:0)));return v}
function buildRing(){if(ring){dispose(ring);for(const m of ring.tr)dispose(m)}const st=N/36,a=-52,b=88,W=b-a+1,pos=new Float32Array(W*W*3),nor=new Float32Array(W*W*3),ao=new Float32Array(W*W).fill(1),I=[];
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=(i+a)*st,y=(j+a)*st,o=(j*W+i)*3;pos[o]=x;pos[o+1]=fern(x,y)*HU;pos[o+2]=y}
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const o=(j*W+i)*3,f=(p,q)=>pos[(clamp(q,0,W-1)*W+clamp(p,0,W-1))*3+1],gx=(f(i+1,j)-f(i-1,j))/(2*st),gy=(f(i,j+1)-f(i,j-1))/(2*st),l=1/Math.hypot(gx,1,gy);nor[o]=-gx*l;nor[o+1]=l;nor[o+2]=-gy*l;
    if(i<W-1&&j<W-1&&!(i+a>=0&&i+a<36&&j+a>=0&&j+a<36)){const k=j*W+i;I.push(k,k+W+1,k+1,k,k+W,k+W+1)}}
  const g=new THREE.BufferGeometry();
  // Schürze am Kartenrand schließt feine Spalten
  const sp=[],sn=[];for(const f of[t=>[t,0],t=>[N,t],t=>[N-t,N],t=>[0,N-t]])for(let i=0;i<N*SUB;i++){const p=f(i/SUB),q=f((i+1)/SUB),h=c=>HF[Math.round(c[1]*SUB)*MF+Math.round(c[0]*SUB)]*HU;for(const[c,z]of[[p,0],[q,0],[q,-3],[p,0],[q,-3],[p,-3]]){sp.push(c[0],h(c)+z,c[1]);sn.push(0,1,0)}}
  const P=new Float32Array(pos.length+sp.length),Q=new Float32Array(P.length),O=new Float32Array(P.length/3).fill(1);P.set(pos);P.set(sp,pos.length);Q.set(nor);Q.set(sn,nor.length);for(let i=0;i<sp.length/3;i++)I.push(W*W+i);
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setAttribute('ao',new THREE.BufferAttribute(O,1));g.setIndex(I);mRing.side=THREE.DoubleSide;ring=new THREE.Mesh(g,mRing);ring.renderOrder=3;ring.frustumCulled=false;ring.key=G.h;scene.add(ring);
  // lichter Wald auf den Hängen ringsum
  const T=[],tl=G.tl??34;for(let i=0;i<9000;i++){const x=(hash(i,1,7)*2.6-.8)*N,y=(hash(i,2,7)*2.6-.8)*N;if(x>-1&&y>-1&&x<N+1&&y<N+1||G.sea===2&&y>N*.83)continue;const h=fern(x,y);if(h<.8||h>tl*.9||noise(x/11,y/11,G.map+5)<.46)continue;T.push([x,h-.6,y,hash(i,3)*6,1+hash(i,4)*.5])}
  // Wald am Kartenrand spiegelt sich nach außen und wird dann lichter
  {const R=30,mi=v=>v<0?-v:v>=N?2*N-v-.01:v;for(let y=-R;y<N+R;y++)for(let x=-R;x<N+R;x++){if(x>=0&&y>=0&&x<N&&y<N)continue;const X=mi(x+.5),Y=mi(y+.5),d=Math.max(-x,-y,x-N,y-N)/R;if(!inb(X|0,Y|0)||G.sea&&fern(x+.5,y+.5)<.8||!tree[cell(X,Y)]||hash(x,y,31)>(1-d)*[1,.8,.45][qual])continue;const a=x+hash(x,y,32),b=y+hash(x,y,33);T.push([a,fern(a,b)-.2,b,hash(x,y,34)*6,.75+hash(x,y,35)*.45])}}
  ring.tr=[instanz(geoOf('fi1f',()=>fichte(1,1)),mBau,T,false)];for(const m of ring.tr){m.receiveShadow=false;scene.add(m)}}

/* ── Instanzen ── */
const GEO=new Map(),geoOf=(k,f)=>{let g=GEO.get(k);if(!g){g=machen(f()).geo();g.computeBoundingBox();GEO.set(k,g)}return g};
function setM(A,i,x,z,y,a,s=1,nx=0,ny=0){ // z in Höheneinheiten; nx,ny: Neigung des Bodens
  const c=Math.cos(a)*s,k=Math.sin(a)*s,o=i*16,p=(c*nx+k*ny),q=(-k*nx+c*ny);A[o]=c;A[o+1]=p;A[o+2]=k;A[o+3]=0;A[o+4]=-nx*s;A[o+5]=s;A[o+6]=-ny*s;A[o+7]=0;A[o+8]=-k;A[o+9]=q;A[o+10]=c;A[o+11]=0;A[o+12]=x;A[o+13]=z*HU;A[o+14]=y;A[o+15]=1}
function instanz(g,mat,L,shadow=true){const m=new THREE.InstancedMesh(g,mat,Math.max(1,L.length));L.forEach((q,i)=>setM(m.instanceMatrix.array,i,...q));m.count=L.length;m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;return m}
const instLos=m=>{scene.remove(m);m.dispose()};

/* Wald und Felsbrocken in Blöcken, mit einfacher Fassung für die Ferne */
const nurSchatten=m=>{let c=0;m.onBeforeRender=()=>{c=m.count;m.count=0};m.onAfterRender=()=>{m.count=c}};
function buildTrees(){treeDirty=false;gTree.forEach(b=>b.all.forEach(m=>{scene.remove(m);m.geometry.dispose();m.dispose()}));gTree=[];const B=20,frei=(x,y)=>{const i=cell(x,y);return!occ[i]&&!ptile[i]};
  for(let cy=0;cy<N;cy+=B)for(let cx=0;cx<N;cx+=B){const T=[[],[],[]],F=[],K=[[],[]];let z0=1e9,z1=-1e9;
    for(let y=cy;y<Math.min(N,cy+B);y++)for(let x=cx;x<Math.min(N,cx+B);x++){const i=ti(x,y),v=tree[i];
      if(v)for(let k=0;k<(qual>1?1:qual?2:3);k++){const a=x+.5+(hash(x,y,k*3+1)-.5)*(k?1.5:.7),b=y+.5+(hash(x,y,k*3+2)-.5)*(k?1.5:.7);if(k&&(!inb(a|0,b|0)||!frei(a,b)||surf[cell(a,b)]||hash(x,y,k+60)<.3))continue;const z=hAt(a,b),s=(k?.45+hash(x,y,k+40)*.4:.8+hash(x,y,43)*.42)*1.12,w=(v+k)%3,q=[a,z-.15,b,hash(x,y,k+9)*6.28,s];T[w].push(q);F.push([a,z-.15,b,q[3],s*[.8,1,.68][w]]);z0=Math.min(z0,z);z1=Math.max(z1,z)}
      else if(!occ[i]&&!ptile[i]&&!surf[i]){const q=hash(x,y,77);if(q<.075){const sl=slope(H,x,y),a=x+hash(x,y,78),b=y+hash(x,y,79),z=hAt(a,b);if(sl>1&&frei(a,b)){K[q*1000&1].push([a,z-.2,b,q*400,.5+hash(x,y,80)*1.5]);z0=Math.min(z0,z);z1=Math.max(z1,z)}}}}
    if(z1<z0)continue;const mx=cx+B/2,my=cy+B/2,sph=new THREE.Sphere(new THREE.Vector3(mx,(z0+z1)/2*HU+1,my),Math.hypot(B*.75,(z1-z0)/2*HU+2)),b={x:mx,y:my,z:(z0+z1)/2*HU,near:[],far:[],all:[]};
    const mk=(k,f,L,to,s,von)=>{if(!L.length&&!von)return;const g=geoOf(k,f),h=new THREE.BufferGeometry();for(const n in g.attributes)h.setAttribute(n,g.attributes[n]);h.boundingSphere=sph;const m=instanz(h,mBau,L,s);if(von){m.instanceMatrix=von.instanceMatrix;m.count=von.count;nurSchatten(m)}m.frustumCulled=true;scene.add(m);to.push(m);b.all.push(m)};
    T.forEach((L,i)=>mk('fi'+i,()=>fichte(i,0),L,b.near,false));mk('fi1f',()=>fichte(1,1),F,b.far,true);if(F.length){mk('fi1f',()=>fichte(1,1),[],b.near,true,b.far[0])}K.forEach((L,i)=>mk('fels'+i,()=>m=>fels(m,i+1),L,b.near,true));gTree.push(b)}}
function lodTrees(){const d=[34,20,9][qual],c=cam.position;for(const b of gTree){const n=Math.hypot(b.x-c.x,b.y-c.z,b.z-c.y)<d+14;for(const m of b.near)m.visible=n;for(const m of b.far)m.visible=!n}}

/* Unbewegtes: Gebäude, Stationen, Stützen, Seile, Zäune, Schilder */
function buildStatic(){staticDirty=false;gStat.forEach(instLos);gStat=[];if(lineM){scene.remove(lineM);lineM.geometry.dispose()}lamps=[];bulbs=[];fxS=[];const L=new Map(),W=new Bau();
  const put=(k,f,x,y,z,a,s,nx,ny)=>{let e=L.get(k);if(!e)L.set(k,e=[geoOf(k,f),[]]);e[1].push([x,z,y,a,s,nx,ny])},lamp=(x,y,r,c)=>lamps.push([x,y,r,c]),bulb=(x,y,z,s,c)=>bulbs.push([x,z,y,s,...c]);
  for(const b of G.bld){const o=rt.b[b.id],T=BT[b.t];put('b'+b.t,()=>MOD[b.t],b.cx,b.cy,o.z,b.a);
    if(b.terr){const[x,y]=local(b,0,T.d/2+.42);put('terr'+T.w,()=>TERR(T.w*.42),x,y,o.z,b.a)}
    if(['alm','huette','stube','hotel','apres','kasse','pizza','schule'].includes(b.t))fxS.push({k:'rauch',b,p:b.t==='apres'?[0,0,5]:b.t==='pizza'?[-.5,-.4,4.8]:[BT[b.t].w/2*.33,-BT[b.t].d/2*.4,b.t==='hotel'?9.9:b.t==='alm'?5.2:b.t==='kasse'||b.t==='schule'?5.6:7.4]});
    if(b.t==='kanone')fxS.push({k:'kanone',b});if(b.t==='feuer')fxS.push({k:'feuer',b,p:[0,0,.9]});
    if(b.t==='licht')lamp(b.cx,b.cy,3,0),bulb(b.cx,b.cy,o.z+2.8,.5,[1,.8,.45]);else if(b.t==='feuer')lamp(b.cx,b.cy,2.6,0),bulb(b.cx,b.cy,o.z+.9,.7,[1,.5,.15]);else if(!T.deco)lamp(b.cx,b.cy,Math.max(T.w,T.d)*.8+1.8,0)}
  for(const l of G.lifts){const R=rt.l[l.id],T=R.T,a=R.ang,c=LCOL[l.col??T.col],ck=l.col??T.col,t=l.t;
    put(`s${t}${ck}`,()=>station(t,c),R.ax,R.ay,R.za,a);put(`s${t}${ck}`,()=>station(t,c),R.bx,R.by,R.zb,a+Math.PI);if(R.mid)put(`m${t}${ck}`,()=>station(t,c,0,1),R.mid.x,R.mid.y,R.mid.z,a);
    for(const p of R.sup)if(p.g!==undefined){const h=Math.max(1.5,Math.round(p.h*2)/2);put(`p${t}${ck},${h}`,()=>pylon(t,c,h),p.x,p.y,p.z-h,a)}
    for(const[x,y,z]of[[R.ax,R.ay,R.za],[R.bx,R.by,R.zb],...(R.mid?[[R.mid.x,R.mid.y,R.mid.z]]:[])]){lamp(x,y,R.late?4.2:2.4,R.late?1:0);if(R.late)bulb(x,y,z+2.4,.8,[1,.9,.7])}
    if(t==='carpet'){const n=Math.ceil(R.L*2);let q=null;for(let i=0;i<=n;i++){const s=R.L*i/n,x=R.ax+R.dx*s,y=R.ay+R.dy*s,z=hAt(x,y)+.14,P=[[x-R.dy*-.12,y+R.dx*-.12,z],[x-R.dy*.12,y+R.dx*.12,z]];if(q){W.quad([q[0],P[0],P[1],q[1]],K.gummi);for(const e of[0,1])W.stab(q[e],P[e],.02,col(c),4)}q=P;if(i%4===0)W.stab([P[1][0]-R.dy*.12,P[1][1]+R.dx*.12,z-.3],[P[1][0]-R.dy*.12,P[1][1]+R.dx*.12,z+.9],.012,col(c),4)}}
    else for(const o of[-.36,.36])for(const e of t==='s3'?[-.11,0,.11]:t==='pend'?[-.05,.05]:[0]){const n=Math.ceil(R.L*1.1);let q=null;for(let i=0;i<=n;i++){const s=R.L*i/n,c=[R.ax+R.dx*s-R.dy*(o+e),R.ay+R.dy*s+R.dx*(o+e),cableZ(R,s)+(t==='s3'&&!e?-.12:.02)];if(q)W.stab(q,c,.011,K.schwarz,3);q=c}}}
  for(const p of G.pistes){const T=rt.p[p.id],kd=p.kind,pc=pcol(p),b2=p.b/2,inn=(x,y)=>x>.1&&y>.1&&x<N-.1&&y<N-.1,sd=(s,o)=>{const q=side(T,s,o);return inn(...q)?q:null},open=(x,y)=>{const c=cell(x,y);if(occ[c])return false;for(const o of G.pistes)if(o!==p&&near(rt.p[o.id],x,y).d<o.b/2+.15)return false;return true},dir=s=>{const q=at(T,s);return Math.atan2(q.dy,q.dx)};
    const zaun=(s0,s1,o,h,k,post,t=TXL.netz)=>{let q=null;for(let s=s0;s<=s1;s+=.6){const c=sd(s,o);if(!c||!open(...c)){q=null;continue}const P=[c[0],c[1],hAt(...c)];if(q){W.quad([[...q.slice(0,2),q[2]+.12],[P[0],P[1],P[2]+.12],[P[0],P[1],P[2]+h],[...q.slice(0,2),q[2]+h]],{...k,t},[[0,0],[1,0],[1,1],[0,1]])}if(Math.round(s/.6)%2===0)W.stab([P[0],P[1],P[2]-.3],[P[0],P[1],P[2]+h+.1],post[1],post[0],4);q=P}};
    if(kd==='sled'){for(const o of[-1.02,1.02]){let q=null;for(let s=.6;s<T.len-.4;s+=.6){const c=sd(s,o);if(!c||!open(...c)){q=null;continue}const z=hAt(...c),P=[c[0],c[1],z];if(q){const f=(h0,h1,k)=>W.quad([[q[0],q[1],q[2]+h0],[P[0],P[1],P[2]+h0],[P[0],P[1],P[2]+h1],[q[0],q[1],q[2]+h1]],k);f(-.1,.62,K.holz(C(158,106,62)));W.stab([q[0],q[1],q[2]+.66],[P[0],P[1],P[2]+.66],.035,K.schnee,5)}W.stab([c[0],c[1],z-.3],[c[0],c[1],z+.75],.022,K.holz(C(110,70,40)),4);q=P}}}
    else for(let s=1;s<T.len;s+=2.4)for(const o of[-b2-.3,b2+.3]){const c=sd(s,o);if(c&&open(...c))put('mk'+(kd||T.dif),()=>RAND.marke(col(pc.r)),c[0],c[1],hAt(...c),0)}
    if(p.net===2)for(const o of[-b2-.5,b2+.5])zaun(.8,T.len-1.2,o,.95,C(236,92,40),[C(40,90,170),.014]);
    else if(p.net===1)for(let s=2;s<T.len-3;s+=1.8){const q=at(T,s),q2=at(T,s+2.5),cr=(q.dx*q2.dy-q.dy*q2.dx)/((Math.hypot(q.dx,q.dy)*Math.hypot(q2.dx,q2.dy))||1);if(q.g>18&&Math.abs(cr)>.18)zaun(s-.6,s+1.8,(cr>0?-1:1)*(b2+.5),.95,C(236,92,40),[C(40,90,170),.014])}
    if(p.rock)for(const z of T.hz.rk){const l=Math.hypot(z.ox-z.x,z.oy-z.y),q=at(T,z.s),L2=Math.hypot(q.dx,q.dy)||1,sg=((z.ox-z.x)*-q.dy+(z.oy-z.y)*q.dx)>0?1:-1;zaun(z.s-.6,z.s+.6,sg*(b2+1.15),2.3,C(120,130,128,9),[C(92,100,104,9),.03])}
    if(p.av)T.hz.av.forEach((z,i)=>{if(i%2)return;const l=Math.hypot(z.ox-z.x,z.oy-z.y),a=Math.atan2(z.oy-z.y,z.ox-z.x);for(const r of[l*.95,l*.7]){const x=z.x+Math.cos(a)*r,y=z.y+Math.sin(a)*r;if(inn(x,y)&&!ptile[cell(x,y)]&&!occ[cell(x,y)])put('rechen',()=>RAND.rechen,x,y,hAt(x,y),a,1.05)}});
    if(p.gun)for(let s=2,i=0;s<T.len-1;s+=6,i++){const c=sd(s,(i&1?1:-1)*(b2+.7));if(c&&open(...c)){const q=at(T,s),a=Math.atan2(q.y-c[1],q.x-c[0]);put('lanze',()=>RAND.lanze,...c,hAt(...c),a);fxS.push({k:'lanze',x:c[0]+Math.cos(a)*.3,y:c[1]+Math.sin(a)*.3,z:hAt(...c)+3.4,a})}}
    if(kd==='race'){for(const[i,g]of T.gate.entries()){const w=b2*.62*Math.min(1,g.s/2,(T.len-g.s)/2+.15),c=side(T,g.s,g.o*(w-.26));put('tor'+(i&1),()=>RAND.tor(i&1?C(40,90,210):C(220,40,40)),...c,hAt(...c),dir(g.s))}
      const c=side(T,.15,0);put('start',()=>RAND.start,...c,hAt(...c)+.05,dir(.3));const e=side(T,T.len-1,0);put('ziel',()=>RAND.ziel,...e,hAt(...e),dir(T.len-1));const f=sd(T.len-1.2,b2+.9);if(f&&open(...f)){put('tafel',()=>RAND.tafel,...f,hAt(...f),dir(T.len-1)+.2);T.tafel=[...f,hAt(...f)+2.6]}}
    if(kd==='fun')for(const f of T.feat){const c=side(T,f.s,f.o*.85),q=at(T,f.s),a=dir(f.s),l=Math.hypot(q.dx,q.dy)||1,h0=hAt(...side(T,Math.max(0,f.s-.6),f.o*.85)),h1=hAt(...side(T,Math.min(T.len,f.s+.6),f.o*.85)),g=(h1-h0)*HU/1.2;put('f'+f.k,()=>RAND[f.k],...c,(h0+h1)/2+.02,a,[.8,1,1.18][T.dif],Math.cos(a)*g,Math.sin(a)*g)}
    if(p.lit)for(let s=1.5,i=0;s<T.len;s+=4.2,i++){const m=at(T,s);lamp(m.x,m.y,p.b*.75+3.4,1);let c=null,sg=1;for(const k of[1,-1]){sg=k*(i&1?1:-1);const q=sd(s,sg*(b2+.75));if(q&&open(...q)){c=q;break}}if(!c)continue;const z=hAt(...c);put('flut',()=>RAND.flut,...c,z,Math.atan2(m.y-c[1],m.x-c[0]));bulb(...c,z+5.75,1.5,[1,.96,.82])}
    const c=sd(Math.min(1.2,T.len/3),b2+.75);if(c)put('sg'+(kd||T.dif)+(p.open?1:0),()=>RAND.tafelP(col(pc.r),!p.open),...c,hAt(...c),dir(1)+Math.PI);
    if(p.deb){const[x,y,av,a]=p.deb;for(let i=0;i<(av?90:9);i++){const u=(hash(i,1,3)-.5)*(av?5:1.6),v=(hash(i,2,3)-.5)*(av?3.4:1.6),X=x+Math.cos(a)*v-Math.sin(a)*u,Y=y+Math.sin(a)*v+Math.cos(a)*u;if(inn(X,Y))put(av?'schnee':'fels1',av?()=>m=>{fels(m,5);for(let i=0;i<m.t.length;i+=4)m.t[i+2]=3;for(let i=0;i<m.c.length;i+=3){m.c[i]=.9;m.c[i+1]=.94;m.c[i+2]=1}}:()=>m=>fels(m,2),X,Y,hAt(X,Y),i*2.1,av?.2+hash(i,5)**2*1:.4+hash(i,5)*.8)}}}
  {let top=0;for(let i=1;i<H.length;i++)if(H[i]>H[top])top=i;const x=clamp(top%(N+1),.6,N-.6),y=clamp(top/(N+1)|0,.6,N-.6);if(H[top]>14&&!occ[cell(x,y)])put('kreuz',()=>RAND.kreuz,x,y,hAt(x,y),.6)}
  for(const[g,l]of L.values()){const m=instanz(g,mBau,l);scene.add(m);gStat.push(m)}
  lineM=new THREE.Mesh(W.geo(),mBau);lineM.castShadow=lineM.receiveShadow=true;lineM.frustumCulled=false;scene.add(lineM);lmDirty=true;
  const gp=glowP.geometry,n=Math.min(glowP.cnt,bulbs.length);for(let i=0;i<n;i++){const b=bulbs[i];gp.attributes.position.setXYZ(i,b[0],b[1]*HU,b[2]);gp.attributes.k.setXYZW(i,b[4],b[5],b[6],.8);gp.attributes.s.setX(i,b[3])}gp.setDrawRange(0,n);for(const a of['position','k','s'])gp.attributes[a].needsUpdate=true}
function lichtkarte(){lmDirty=false;const S=1024,k=S/N;LMx.globalCompositeOperation='source-over';LMx.fillStyle='#000';LMx.fillRect(0,0,S,S);LMx.globalCompositeOperation='lighter';for(const[x,y,r,c]of lamps){const g=LMx.createRadialGradient(x*k,y*k,0,x*k,y*k,r*k);if(c){g.addColorStop(0,'rgba(255,244,222,.42)');g.addColorStop(.5,'rgba(240,232,214,.24)');g.addColorStop(1,'rgba(230,220,210,0)')}else{g.addColorStop(0,'rgba(255,186,96,.95)');g.addColorStop(.4,'rgba(255,160,70,.38)');g.addColorStop(1,'rgba(255,150,60,0)')}LMx.fillStyle=g;LMx.fillRect((x-r)*k,(y-r)*k,2*r*k,2*r*k)}U.tL.value.needsUpdate=true}

/* ── Bewegtes: je Modell eine wachsende Instanzliste ── */
const dynL=(k,geo,mat,man)=>{let d=dynG[k];if(!d){d=dynG[k]={n:0,cap:0,geo,mat,man,m:null}}return d};
function room3(d,n){if(n<=d.cap)return;const cap=Math.max(16,n*1.6|0),old=d.m;const g=new THREE.BufferGeometry();for(const a in d.geo.attributes)g.setAttribute(a,d.geo.attributes[a]);const m=new THREE.InstancedMesh(g,d.mat,cap);if(old){m.instanceMatrix.array.set(old.instanceMatrix.array)}m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(d.man)for(const a of['iA','iB','iC']){const b=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);b.setUsage(THREE.DynamicDrawUsage);if(old)b.array.set(old.geometry.attributes[a].array);g.setAttribute(a,b)}m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;if(old){scene.remove(old);old.dispose()}scene.add(m);d.m=m;d.cap=cap}
const add=(d,x,z,y,a,s,nx,ny)=>{room3(d,d.n+1);setM(d.m.instanceMatrix.array,d.n,x,z,y,a,s,nx,ny);return d.n++};
const JACK=[[.62,.05,.045],[.03,.16,.55],[.85,.42,.02],[.03,.32,.12],[.34,.06,.4],[.8,.2,.04],[.02,.36,.44],[.75,.12,.3],[.09,.09,.13],[.35,.55,.04],[.82,.84,.88],[.9,.75,.12]],PANT=[[.03,.035,.06],[.10,.075,.055],[.025,.05,.13],[.16,.16,.19],[.3,.05,.05]],HELM=[[.04,.04,.05],[.8,.82,.85],[.6,.05,.05],[.03,.12,.4],[.85,.5,.04],[.1,.35,.15]];
let pF=null;
function gast(pose,g,x,z,y,a,s,nx,ny){const d=dynL('m'+pose,geoOf('m'+pose,()=>mensch(pose)),mMan,1),i=add(d,x,z,y,a,s||1.3,nx,ny),q=d.m.geometry.attributes,c=g.c;q.iA.array.set(JACK[c%12],i*3);q.iB.array.set(HELM[(c>>3)%6],i*3);q.iC.array.set(PANT[(c>>2)%5],i*3)}
function gastPos(g){ // sichtbare Lage eines Gastes, auch im Lift
  if(g.st==='lift'&&g.l){const R=g.l,s=clamp((g.x-R.ax)*R.dx+(g.y-R.ay)*R.dy,0,R.L),i=R.load.findIndex(a=>a.includes(g)),L=i<0?[g]:R.load[i],j=L.indexOf(g),w=R.T.surf?(j-(L.length-1)/2)*.2:R.T.cab?0:(j-(L.length-1)/2)*{2:.17,4:.14,6:.12,8:.115}[R.T.seat],o=(R.l.t==='carpet'?0:.36)+w,x=R.ax+R.dx*s-R.dy*o,y=R.ay+R.dy*s+R.dx*o;return[x,y,R.T.surf?hAt(x,y)+(R.l.t==='carpet'?.16:0):cableZ(R,s)-1.62]}
  return[g.x,g.y,hAt(g.x,g.y)+sprung(g)]}
const sprung=g=>g.st==='ski'&&g.air>0?(g.trick?Math.sin(Math.PI*Math.min(1,g.air))*(2.1+(rt.p[g.p.id]?.dif||0)*.9):.5):0;
const hang=(x,y)=>[(hAt(x+.12,y)-hAt(x-.12,y))*HU/.24,(hAt(x,y+.12)-hAt(x,y-.12))*HU/.24];
let P3=null;
function qualm(x,z,y,s,a,r=1,g=1,b=1){const i=P3.i++;if(i>=puff.cnt)return;const G_=puff.geometry.attributes,o=i*3;G_.position.array[o]=x;G_.position.array[o+1]=z*HU;G_.position.array[o+2]=y;const k=i*4,c=G_.k.array;c[k]=r;c[k+1]=g;c[k+2]=b;c[k+3]=a;G_.s.array[i]=s}
function collect(){for(const k in dynG)dynG[k].n=0;const h=lerp(1,.35,dark);P3={i:0};
  for(const g of guests){if(g.st==='in'||g.st==='lift'||g.st==='tow')continue;const a=Math.atan2(g.dy||1,g.dx||1),st=(time*5+g.ph|0)&1,z=hAt(g.x,g.y),[nx,ny]=hang(g.x,g.y);
    if(g.st==='ski'){const f=sprung(g);let b=a;if(f&&g.trick>1)b+=(1-g.air)*6.283*(g.trick-1);gast(g.sl?'slide':g.ln>.22?'sL':g.ln<-.22?'sR':'s0',g,g.x,z+(g.sl?.18:.03)+f,g.y,b,1.3,nx,ny);
      if(!f&&g.v>1.6&&Math.abs(g.ln||0)>.12&&!calm)for(let i=0;i<3;i++){const t=(time*3+i*.33+g.ph)%1,s=g.ln>0?1:-1;qualm(g.x-Math.cos(a)*(.1+t*.34)-Math.sin(a)*s*(.05+t*.16),z+.15+t*.7*(1-t)*2,g.y-Math.sin(a)*(.1+t*.34)+Math.cos(a)*s*(.05+t*.16),.07+t*.16,.5*(1-t),h,h,h)}}
    else if(g.st==='fall'){gast('fall',g,g.x,z+.05,g.y,a,1.3,nx,ny);if(g.hurt)bulb3(g.x,z+2.2+Math.sin(time*5)*.2,g.y,.5,g.hurt===2?[1,.1,.08]:[1,.55,.1])}
    else gast(g.sl?(g.st==='walk'?(st?'w1':'w2'):'x'):g.st==='walk'?(st?'w1':'w2'):'s0',g,g.x,z,g.y,a)}
  for(const R of Object.values(rt.l)){const t=R.l.t,a=R.ang,L2=2*R.L,T=R.T,ck=R.l.col??T.col,key=`c${t}${ck}${R.hood?1:0}${R.heat?1:0}`,d=t==='carpet'?null:dynL(key,geoOf(key,()=>chair(t,LCOL[ck],{hood:R.hood,heat:R.heat})),mBau);
    for(let i=0;i<R.n;i++){const p=(R.off+i*R.gap)%L2,up=p<R.L,s=up?p:L2-p,o=up?.36:-.36,load=R.load[i];
      if(d){const x=R.ax+R.dx*s-R.dy*o,y=R.ay+R.dy*s+R.dx*o,z=cableZ(R,s);add(d,x,z,y,up?a:a+Math.PI,1)}
      if(up&&load.length&&!T.cab)for(const g of load){const[x,y,z]=gastPos(g);if(T.surf)gast(g.sl?'x':'s0',g,x,z,y,a,1.3,...hang(x,y));else gast('sit',g,x,z,y,a,1.15)}}}
  for(const o of Object.values(rt.b))for(const v of wagen(o)){const B=k=>dynL('v'+k,geoOf('v'+k,()=>VEH[k]),mBau);
    if(v.k==='heli'){const fl=v.h>.05||v.st!=='idle',g=v.st==='idle'&&v.h<=.05?o.z+.3:hAt(v.x,v.y)+Math.max(.3,v.h),nk=v.st==='go'||v.st==='home'?-.13:0,a=v.a;add(B('heli'),v.x,g,v.y,a,1.05,Math.cos(a)*nk,Math.sin(a)*nk);add(B('rotor'),v.x,g,v.y,fl?time*31:.4,1.05);const c=Math.cos(a),s=Math.sin(a);add(B('heck'),v.x-c*1.27+s*.05,g+1.98,v.y-s*1.27-c*.05,a,1);
      if(fl&&v.h<4&&!calm)for(let i=0;i<14;i++){const t=(time*.9+i/14)%1,b=i*2.4+time*.6;qualm(v.x+Math.cos(b)*(.4+t*1.7),hAt(v.x,v.y)+.2+t*.7,v.y+Math.sin(b)*(.4+t*1.7),.35+t*.7,.4*(1-t),h,h,h)}if(fl&&dark>.2)bulb3(v.x,g+.3,v.y,1.2,[1,.95,.8]);continue}
    if(v.st==='idle')continue;const z=hAt(v.x,v.y),[nx,ny]=hang(v.x,v.y);add(B(v.r?v.r.k:v.k),v.x,z,v.y,v.a,v.r?{mini:.92,gross:1.32}[v.r.k]||1.15:1.25,nx,ny);if(dark>.15)bulb3(v.x+Math.cos(v.a)*.3,z+1.2,v.y+Math.sin(v.a)*.3,1.6,[1,.93,.75]);
    if(v.k==='cat'&&v.st==='work'&&!calm)for(let i=0;i<5;i++){const t=(time+i*.2)%1;qualm(v.x-Math.cos(v.a)*(.6+t*.5)+(hash(i,1)-.5)*.5,z+.1+t*.6,v.y-Math.sin(v.a)*(.6+t*.5)+(hash(i,2)-.5)*.5,.2+t*.3,.35*(1-t),h,h,h)}}
  // Lawinen und rollende Steine
  for(const q of haz){const t=clamp(q.t/q.T,0,1),av=q.k==='av',L=Math.hypot(q.x1-q.x0,q.y1-q.y0),ux=(q.x1-q.x0)/L,uy=(q.y1-q.y0)/L,fr=t*t*(1.6-.6*t);
    if(av){const n=qual?420:900,fade=q.t>q.T?Math.max(0,1-(q.t-q.T)/2.4):1;for(let i=0;i<n;i++){const u=hash(i,1,5),b=Math.pow(u,1.7)*.55,p=Math.max(0,fr-b*Math.min(1,fr*3)),w=(hash(i,2,5)-.5)*(1.2+3.6*p),x=q.x0+(q.x1-q.x0)*p-uy*w,y=q.y0+(q.y1-q.y0)*p+ux*w;if(!inb(x|0,y|0))continue;const wob=Math.sin(time*6+i)*.12,c=h*(.86+hash(i,4)*.14);qualm(x+wob,hAt(x,y)+.3+hash(i,3,5)*(1.2+fr*4)*(1-b),y,.45+hash(i,6)*1+fr*1.1,.5*fade,c,c,c)}
      if(q.t<q.T){const d=dynL('schneeb',geoOf('schnee',()=>m=>{m.kugel(0,0,0,.34,K.schnee,7,.8);m.kugel(.28,.1,0,.2,K.schnee,6,.8)}),mBau);for(let i=0;i<30;i++){const p=clamp(fr-hash(i,7)*.12,0,1),w=(hash(i,8)-.5)*(1+3*p),x=q.x0+(q.x1-q.x0)*p-uy*w,y=q.y0+(q.y1-q.y0)*p+ux*w;add(d,x,hAt(x,y)+Math.abs(Math.sin(time*9+i))*.7,y,time*4+i,.3+hash(i,9)*.6)}}}
    else if(q.t<q.T){const d=dynL('steinb',geoOf('fels1',()=>m=>fels(m,2)),mBau);for(let i=0;i<7;i++){const p=clamp(fr-hash(i,7)*.2,0,1),w=(hash(i,8)-.5)*1.4,x=q.x0+(q.x1-q.x0)*p-uy*w,y=q.y0+(q.y1-q.y0)*p+ux*w,z=hAt(x,y)+Math.abs(Math.sin(p*14+i))*1.3;add(d,x,z,y,time*6+i,.4+hash(i,9)*.6,Math.sin(time*7+i)*.8,Math.cos(time*6+i)*.8);qualm(x-ux*.2,z,y-uy*.2,.4,.4,h*.8,h*.78,h*.76)}}}
  // Rauch, Schneekanonen, Feuer
  if(!calm)for(const f of fxS){const F=(x,y)=>Math.hypot(x-cam.position.x,y-cam.position.z)<90;
    if(f.k==='rauch'){const o=rt.b[f.b.id];if(!o||!F(f.b.cx,f.b.cy))continue;const[x,y]=local(f.b,f.p[0],f.p[1]);for(let i=0;i<9;i++){const t=(time*.16+i/9+f.b.id*.13)%1;qualm(x+t*t*1.3+Math.sin(time+i)*.03,o.z+f.p[2]+t*4.4,y+t*.35,.1+t*.55,.34*(1-t)*Math.min(1,t*9),h*.86,h*.87,h*.9)}}
    else if(f.k==='feuer'){const o=rt.b[f.b.id];if(o&&F(f.b.cx,f.b.cy))for(let i=0;i<8;i++){const t=(time*.7+i/8)%1;qualm(f.b.cx+Math.sin(i*3+time)*.05,o.z+.7+t*2.2,f.b.cy+Math.cos(i*5+time)*.05,.16*(1-t)+.05,.7*(1-t),1,.55-t*.3,.12)}}
    else{const an=G.min<560||G.min>1000||G.pistes.some(p=>p.snow<40);if(!an)continue;let x,y,z,a;if(f.k==='kanone'){const o=rt.b[f.b.id];if(!o)continue;[x,y]=local(f.b,.22,0);z=o.z+1.95;a=f.b.a}else({x,y,z,a}=f);if(!F(x,y))continue;const n=f.k==='kanone'?34:12,w=f.k==='kanone'?3.4:1.7;for(let i=0;i<n;i++){const t=(time*.55+i/n)%1,j=(hash(i,3)-.5)*t*.9;qualm(x+Math.cos(a+j)*t*w,z+(f.k==='kanone'?t*4.6*(1-t)*1.5:-t*t*2.6)+(hash(i,4)-.5)*t,y+Math.sin(a+j)*t*w,.12+t*.75,.5*(1-t),h,h,h)}}}
  const pg=puff.geometry;pg.setDrawRange(0,Math.min(P3.i,puff.cnt));for(const a of['position','k','s'])pg.attributes[a].needsUpdate=true;
  for(const k in dynG){const d=dynG[k];if(!d.m)continue;d.m.count=d.n;d.m.visible=d.n>0;d.m.instanceMatrix.needsUpdate=true;if(d.man)for(const a of['iA','iB','iC'])d.m.geometry.attributes[a].needsUpdate=true}
  // bewegte Lichtpunkte hinter die festen schreiben
  const gp=glowP.geometry,b0=Math.min(bulbs.length,glowP.cnt);let j=dark>.05?b0:0;if(glowP.off!==j){}const st=dark>.05?0:b0;let n=b0;for(const b of dynB){if(n>=glowP.cnt)break;gp.attributes.position.setXYZ(n,b[0],b[1]*HU,b[2]);gp.attributes.k.setXYZW(n,...b[4],1);gp.attributes.s.setX(n,b[3]);n++}dynB=[];gp.setDrawRange(st,n-st);for(const a of['position','k','s'])gp.attributes[a].needsUpdate=true}
let dynB=[];const bulb3=(x,z,y,s,c)=>dynB.push([x,z,y,s,c]);

/* ── Kamera: Zielpunkt am Boden, Drehung, Neigung, Abstand ── */
const V={x:32,y:32,z:0,yaw:Math.PI*1.25,pit:.62,d:40};let ride=false,fly=null;
let W=1,Hh=1;
function size(){if(!R3)return;W=innerWidth;Hh=innerHeight;const d=Math.max(.45,Math.min(devicePixelRatio||1,[1.5,1.25,1][qual])*fein);R3.setPixelRatio(d);R3.setSize(W,Hh,false);cam.aspect=W/Hh;cam.fov=W/Hh<.8?48:36;cam.updateProjectionMatrix();const q=Math.min(devicePixelRatio||1,2);ov2.width=W*q;ov2.height=Hh*q;ctx.setTransform(q,0,0,q,0,0);for(const p of[puff,flocken,glowP])p.material.uniforms.pz.value=Hh*d/(2*Math.tan(cam.fov*Math.PI/360))}
function kamera(dt){if(follow){if(follow.dead||!guests.includes(follow)){follow=null;ride=false}}
  const c=cam.position;
  if(follow&&ride&&follow.st!=='in'&&follow.st!=='tow'){const g=follow,[x,y,z]=gastPos(g),li=g.st==='lift',a=li?g.l.ang:Math.atan2(g.dy||1,g.dx||0);V.ra=V.ra===undefined?a:V.ra+Math.atan2(Math.sin(a-V.ra),Math.cos(a-V.ra))*Math.min(1,dt*(li?3:1.7));const b=V.ra+(V.look||0),kb=li&&LT[g.l.l.t].cab,D=kb?-.62:li?1.15:1.5,cx=clamp(x-Math.cos(b)*D,.2,N-.2),cy=clamp(y-Math.sin(b)*D,.2,N-.2),cz=Math.max(z*HU+(kb?.3:.62),hAt(cx,cy)*HU+.3),k=Math.min(1,dt*7);if(!V.rd)c.set(cx,cz,cy);else c.lerp(new THREE.Vector3(cx,cz,cy),k);V.rd=1;const t=new THREE.Vector3(x+Math.cos(b)*1.6,z*HU+.25-(li?0:.18),y+Math.sin(b)*1.6);V.t=V.t?V.t.lerp(t,Math.min(1,dt*8)):t;cam.lookAt(V.t);V.x=x;V.y=y;return}
  V.rd=0;V.t=null;V.ra=undefined;V.look=0;
  if(follow){const[x,y]=gastPos(follow);const k=Math.min(1,dt*6);V.x=lerp(V.x,x,k);V.y=lerp(V.y,y,k)}
  if(fly){const k=Math.min(1,dt*4);V.x=lerp(V.x,fly[0],k);V.y=lerp(V.y,fly[1],k);if(Math.hypot(V.x-fly[0],V.y-fly[1])<.1)fly=null}
  V.x=clamp(V.x,0,N);V.y=clamp(V.y,0,N);V.pit=clamp(V.pit,.14,1.5);V.d=clamp(V.d,3.5,N*1.55);
  const z=hAt(V.x,V.y)*HU;V.z=V.z===null?z:lerp(V.z,z,Math.min(1,dt*6));
  const h=Math.cos(V.pit)*V.d;let x=V.x-Math.cos(V.yaw)*h,y=V.y-Math.sin(V.yaw)*h,cz=V.z+Math.sin(V.pit)*V.d;const g=inb(x|0,y|0)?hAt(x,y)*HU:fernC(x,y);cz=Math.max(cz,g+.8);c.set(x,cz,y);cam.lookAt(V.x,V.z,V.y)}
const fernC=(x,y)=>fern(x,y)*HU;
function center(x,y,sofort){if(sofort){V.x=x;V.y=y;V.z=null;fly=null}else fly=[x,y];follow=null;ride=false}
const ndc=(px,py)=>new THREE.Vector3(px/W*2-1,1-py/Hh*2,.5).unproject(cam).sub(cam.position).normalize();
function ebene(px,py){const d=ndc(px,py),c=cam.position;if(d.y>-.02)return null;const t=(V.z-c.y)/d.y;return t>0&&t<N*4?[c.x+d.x*t,c.z+d.z*t]:null}
function pan(px,py,qx,qy){const a=ebene(px,py),b=ebene(qx,qy);if(a&&b){const l=Math.hypot(a[0]-b[0],a[1]-b[1]),m=V.d*.25,k=l>m?m/l:1;V.x+=(a[0]-b[0])*k;V.y+=(a[1]-b[1])*k}else{const s=V.d/Hh;V.x+=((px-qx)*-Math.sin(V.yaw)+(qy-py)*Math.cos(V.yaw))*s;V.y+=((px-qx)*Math.cos(V.yaw)+(qy-py)*Math.sin(V.yaw))*s}fly=null;if(follow){follow=null;ride=false}}
function zoomTo(f,px=W/2,py=Hh/2){const a=pickPoint(px,py),o=V.d;V.d=clamp(V.d*f,3.5,N*1.55);const k=1-V.d/o;if(a&&!follow&&(px!==W/2||py!==Hh/2)){V.x+=(a.x-V.x)*k;V.y+=(a.y-V.y)*k}fly=null}
/* Strahl gegen das Gelände */
function pickPoint(px,py){const d=ndc(px,py),c=cam.position;let t=0,p=0;const lim=N*4;while(t<lim){const x=c.x+d.x*t,y=c.z+d.z*t,z=c.y+d.y*t;if(x>=0&&y>=0&&x<=N&&y<=N){const h=hAt(x,y)*HU;if(z<h){let a=p,b=t;for(let i=0;i<12;i++){const m=(a+b)/2;if(c.y+d.y*m<hAt(c.x+d.x*m,c.z+d.z*m)*HU)b=m;else a=m}return{x:clamp(c.x+d.x*b,.05,N-.05),y:clamp(c.z+d.z*b,.05,N-.05),t:b}}p=t;t+=Math.max(.06,Math.min(1.2,(z-h)*.45))}else{p=t;t+=.6}if(z<-2)return null}return null}
const proj=(x,z,y)=>{const v=new THREE.Vector3(x,z*HU,y).project(cam);return v.z>1?null:[(v.x+1)*W/2,(1-v.y)*Hh/2,v.z]};
function pickObj(px,py){const h=pickPoint(px,py),tm=h?h.t:1e9,c=cam.position,dist=(x,z,y)=>Math.hypot(x-c.x,z*HU-c.y,y-c.z);
  let bg=null,bd=16;for(const g of guests){if(g.st==='in'||g.st==='tow')continue;const[x,y,z]=gastPos(g),D=dist(x,z,y);if(D>tm+2||D>90)continue;const s=proj(x,z+.7,y);if(!s)continue;const d=Math.hypot(s[0]-px,s[1]-py);if(d<Math.max(7,Math.min(bd,300/D))&&d<bd){bd=d;bg=g}}if(bg)return{g:bg};
  const d=ndc(px,py);for(let t=.5;t<Math.min(tm+.4,N*3);t+=.18){const x=c.x+d.x*t,y=c.z+d.z*t,z=(c.y+d.y*t)/HU;if(x<0||y<0||x>N||y>N)continue;
    for(const b of G.bld){if(Math.abs(b.cx-x)>2.6||Math.abs(b.cy-y)>2.6)continue;const o=rt.b[b.id],g=GEO.get('b'+b.t)?.boundingBox,ca=Math.cos(b.a),sa=Math.sin(b.a),u=(x-b.cx)*ca+(y-b.cy)*sa,v=-(x-b.cx)*sa+(y-b.cy)*ca,f=BT[b.t].deco?.3:.5;if(z<o.z+(g?g.max.y/HU:3)&&z>o.z-1&&Math.abs(u)<BT[b.t].w*f&&Math.abs(v)<BT[b.t].d*f)return{id:b.id}}
    for(const l of G.lifts){const R=rt.l[l.id];for(const[q,e]of[[{x:R.ax,y:R.ay},R.za],[{x:R.bx,y:R.by},R.zb],...(R.mid?[[R.mid,R.mid.z]]:[])]){if(Math.hypot(q.x-x,q.y-y)<1.1&&z<e+4&&z>e-1)return{id:l.id}}}}
  for(const l of G.lifts){const R=rt.l[l.id];for(let s=0;s<=R.L;s+=.7){const x=R.ax+R.dx*s,y=R.ay+R.dy*s,z=cableZ(R,s);if(dist(x,z,y)>tm)continue;const q=proj(x,z-.6,y);if(q&&Math.hypot(q[0]-px,q[1]-py)<11)return{id:l.id}}}
  if(h){const i=cell(h.x,h.y);if(occ[i])return{id:occ[i]};let b=null,m=.35;for(const p of G.pistes){const n=near(rt.p[p.id],h.x,h.y).d-p.b/2;if(n<m){m=n;b=p}}if(b)return{id:b.id}}return null}

/* ── Tageslicht ── */
const mixC=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
function licht(){const m=G.min,sn=Math.sin(Math.PI*clamp((m-430)/(1060-430),0,1)),el=.10+sn*.62,az=lerp(.95,3.35,clamp((m-430)/(1060-430),0,1));dark=clamp((m-975)/130,0,1);U.uNight.value=dark;
  const wx=G.wx,tr=wx==='storm'?1:wx==='snow'?.85:wx==='cloud'?.6:wx==='thaw'?.45:0,gold=smooth(.55,.08,sn)*(1-tr*.7);
  const nachtS=dark>.6,e2=nachtS?.95:el,a2=nachtS?2.2:az,D=new THREE.Vector3(Math.cos(a2)*Math.cos(e2),Math.sin(e2),Math.sin(a2)*Math.cos(e2));U.uSun.value.copy(D);
  const f=nachtS?smooth(.6,.95,dark)*.16:(1-smooth(0,.55,dark))*lerp(1.18,.42,tr);sun.intensity=f;sun.color.setRGB(...(nachtS?[.6,.72,1]:mixC([1,.955,.88],[1,.62,.32],gold)));
  hemi.intensity=lerp(lerp(.46,.72,tr),.17,dark);hemi.color.setRGB(...mixC(mixC([.50,.70,1],[.80,.87,.97],tr),[.38,.5,1],dark));hemi.groundColor.setRGB(...mixC(mixC([.72,.80,.94],[.9,.7,.6],gold*.6),[.25,.33,.6],dark));
  const zen=mixC(mixC(mixC([.16,.40,.74],[.52,.62,.72],tr),[.26,.36,.62],gold*.7),[.015,.03,.085],dark),hor=mixC(mixC(mixC([.70,.83,.94],[.78,.83,.88],tr),[.98,.72,.50],gold*.8),[.07,.11,.22],dark),q=sky.material.uniforms;q.a.value.setRGB(...zen);q.b.value.setRGB(...hor);q.sc.value.setRGB(...mixC([1,.95,.8],[1,.55,.25],gold));q.cl.value=[.35,.8,.95,1,.62][['sun','cloud','snow','storm','thaw'].indexOf(wx)];U.uSky.value.set(...mixC(zen,hor,.6));
  scene.fog.color.setRGB(...hor);const base=.36/(N+120);scene.fog.density=(wx==='storm'?.020:wx==='snow'?.0062:wx==='cloud'?base*1.5:base);R3.toneMappingExposure=lerp(.87,1.15,dark);
  // Schattenausschnitt folgt dem Blick
  const S=follow&&ride?20:clamp(V.d*1.05+4,12,150),c=sun.shadow.camera;if(Math.abs(c.right-S)>S*.04){c.left=c.bottom=-S;c.right=c.top=S;c.near=1;c.far=S*2+300;c.updateProjectionMatrix();schattenNeu=true}
  const T=new THREE.Vector3(V.x+Math.cos(V.yaw)*S*.25,V.z||0,V.y+Math.sin(V.yaw)*S*.25),tx=2*S/sun.shadow.mapSize.x,rt3=new THREE.Vector3().crossVectors(D,new THREE.Vector3(0,1,0)).normalize(),up=new THREE.Vector3().crossVectors(rt3,D),sn2=(v,a)=>v.addScaledVector(a,Math.round(v.dot(a)/tx)*tx-v.dot(a));sn2(T,rt3);sn2(T,up);sun.target.position.copy(T);sun.position.copy(T).addScaledVector(D,S+150)}

/* ── Bauvorschau ── */
let ghKey='',names=true;
function buildGhost(){ghost.children.forEach(m=>{m.traverse?.(o=>{if(o.eig){o.geometry.dispose();o.material.dispose()}})});ghost.clear();U.uBrush.value.w=0;if(!tool)return;
  const t=tool.at||hover,mesh=(g,m,e)=>{const o=new THREE.Mesh(g,m);o.eig=e;o.frustumCulled=false;o.renderOrder=4;ghost.add(o);return o},band=(P,w,c,op=.85)=>{const p=[],n=[],I=[];P.forEach(([x,y,z,k],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=-(b[1]-a[1])/l*w/2,v=(b[0]-a[0])/l*w/2,h=(x,y)=>(z===undefined?hAt(clamp(x,0,N),clamp(y,0,N))+.35:z)*HU;p.push(x+u,h(x+u,y+v),y+v,x-u,h(x-u,y-v),y-v);const q=k||c;n.push(...q,...q);if(i){const o=i*2;I.push(o-2,o-1,o,o-1,o+1,o)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(n,3));g.setIndex(I);return mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false,fog:false}),1)};
  const kugeln=P=>{for(const p of P){const g=new THREE.SphereGeometry(clamp(V.d*.008,.1,.6),12,8);const m=mesh(g,new THREE.MeshBasicMaterial({color:0xffd23e,toneMapped:false,fog:false}),1);m.position.set(p[0],hAt(p[0],p[1])*HU+.15,p[1])}};
  if(tool.k==='b'&&t&&tool.b!=='baum'){const b=ghB(t),e=checkB(b),o=mesh(geoOf('b'+tool.b,()=>MOD[tool.b]),e?mBad:mGhost);o.position.set(b.cx,baseZ(b)*HU+.02,b.cy);o.rotation.y=-b.a;const r=tool.b==='mast'?14:tool.b==='kanone'?7:0;if(r)U.uBrush.value.set(b.cx,b.cy,r,1)}
  else if(tool.k==='b'&&t)U.uBrush.value.set(t.x,t.y,.6,1);
  if(['up','down','glatt','doze'].includes(tool.k)&&t)U.uBrush.value.set(t.x,t.y,tool.k==='glatt'?2.2:tool.k==='doze'?.6:1,1);
  if(tool.k==='lift'){const a=tool.pts[0],b=tool.pts[1]||(!touch&&hover);if(!a&&t)U.uBrush.value.set(t.x,t.y,1.1,1);if(a){kugeln([[a.x,a.y]]);if(b){const i=liftInfo(tool.t,a,b),c=i.e?[1,.2,.15]:[.15,.85,.35],P=[],Q=[],za=hAt(a.x,a.y),zb=hAt(b.x,b.y),h=Math.max(1,LT[tool.t].hp);for(let k=0;k<=40;k++){const x=lerp(a.x,b.x,k/40),y=lerp(a.y,b.y,k/40);P.push([x,y]);Q.push([x,y,Math.max(lerp(za,zb,k/40)+h*.8,hAt(x,y)+2.6)])}band(P,1.1,c,.4);if(!LT[tool.t].surf)band(Q,.16,c,.95);kugeln([[b.x,b.y]])}}}
  if(tool.k==='piste'){if(!tool.pts.length){if(t){const p=snapTop([t.x,t.y]);U.uBrush.value.set(p[0],p[1],tool.w/2,1)}}else{const w=ghW(t),T=track(w);if(T){const HX=['#2f7be0','#e03a32','#17181c'].map(h=>new THREE.Color(h).toArray());const P=[],Q=[];for(let i=0;i<T.n;i++){const c=T.g[i]<-7?[1,.5,0]:HX[T.g[i]<RED?0:T.g[i]<BLK?1:2];P.push([T.X[i],T.Y[i],undefined,c]);Q.push([T.X[i],T.Y[i],undefined,[1,1,1]])}for(const o of[-1,1])band(P.map(p=>p).map((p,i)=>{const s=side(T,T.S[i],o*tool.w/2);return[s[0],s[1],undefined,[1,1,1]]}),.12,[1,1,1],.9);band(P,tool.w*.42,[1,1,1],.72)}kugeln(w)}}}
const ghW=t=>{const w=tool.pts.map(p=>[...p]);if(t&&!touch){const l=w.at(-1),q=snapLow([t.x,t.y])||[t.x,t.y];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.8)w.push(q)}return w};
const ghB=t=>({t:tool.b,cx:t.x,cy:t.y,a:tool.r||0});

/* ── Schrift und Marken über dem Bild ── */
function overlay(){ctx.clearRect(0,0,W,Hh);if(!playing)return;ctx.textAlign='center';ctx.textBaseline='middle';const c=cam.position;
  const tag=(t,x,z,y,bg,fg='#fff',al=1)=>{const D=Math.hypot(x-c.x,z*HU-c.y,y-c.z);if(D>N*1.3)return;const s=proj(x,z,y);if(!s||s[0]<-80||s[0]>W+80||s[1]<40||s[1]>Hh-40)return;ctx.globalAlpha=al*clamp(1.6-D/(N*.85),.25,1);ctx.font='600 13px "Barlow Condensed","Arial Narrow",sans-serif';const w=ctx.measureText(t).width+12;ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(s[0]-w/2,s[1]-9,w,18,4);ctx.fill();ctx.fillStyle=fg;ctx.fillText(t,s[0],s[1]+.5);ctx.globalAlpha=1};
  // Pistenplan: farbige Linien, sobald man weit weg ist
  const fa=names&&!(follow&&ride)?smooth(24,46,V.d)*.8:0;if(fa>.02){ctx.lineJoin=ctx.lineCap='round';for(const p of G.pistes){const T=rt.p[p.id],P=[];for(let i=0;;i+=3){const k=Math.min(i,T.n-1),q=proj(T.X[k],hAt(T.X[k],T.Y[k])+.3,T.Y[k]);P.push(q);if(k===T.n-1)break}for(const[w,k,a]of[[4.6,'#fff',.55],[2.4,p.block?'#e02418':pcol(p).c,1]]){ctx.globalAlpha=fa*a*(p.open?1:.5);ctx.lineWidth=w;ctx.strokeStyle=k;ctx.setLineDash(p.open?[]:[7,7]);ctx.beginPath();let on=0;for(const q of P){if(!q){on=0;continue}on?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);on=1}ctx.stroke()}}ctx.setLineDash([]);ctx.globalAlpha=1;ctx.lineWidth=1}
  if(names&&!(follow&&ride)){for(const l of G.lifts){const R=rt.l[l.id];tag(l.name+(l.broken?' · Störung':l.open?'':' · zu'),R.ax+R.dx*R.L*.5,cableZ(R,R.L*.5)+1.6,R.ay+R.dy*R.L*.5,l.broken?'#b3261eee':'#0f2233cc')}
    for(const p of G.pistes){const T=rt.p[p.id],q=at(T,T.len*.32);tag(p.name+(p.block?' · gesperrt':p.open?'':' · zu'),q.x,hAt(q.x,q.y)+1.6,q.y,p.block?'#b3261eee':pcol(p).c+'dd')}}
  for(const p of G.pistes)if(p.kind==='race'&&p.last){const f=rt.p[p.id].tafel;if(f&&Math.hypot(f[0]-c.x,f[1]-c.z)<45)tag(`${p.last.n.split(' ')[0]} ${uhr(p.last.s)}`,f[0],f[2]+.5,f[1],'#111',"#ffc13a")}
  if(sel&&sel.g&&guests.includes(sel.g)&&sel.g.st!=='in'&&!(ride&&follow)){const[x,y,z]=gastPos(sel.g),s=proj(x,z+1.7,y);if(s){const Y=s[1]-6-Math.abs(Math.sin(time*4))*5;ctx.fillStyle='#ffd23e';ctx.strokeStyle='#0008';ctx.beginPath();ctx.moveTo(s[0]-6,Y-8);ctx.lineTo(s[0]+6,Y-8);ctx.lineTo(s[0],Y);ctx.closePath();ctx.fill();ctx.stroke()}}}

let schattenNeu=true;
function draw(dt=.016){if(terrDirty||treeDirty||staticDirty)schattenNeu=true;if(terrDirty)buildTerrain();if(fieldDirty){fieldDirty=false;const s=N*FR;if(U.tF.value&&U.tF.value.image.width===s){U.tF.value.image.data=field;U.tF.value.needsUpdate=true}else{U.tF.value?.dispose();U.tF.value=dtex(field,s,{clamp:1})}}
  if(treeDirty)buildTrees();if(staticDirty)buildStatic();U.uT.value=calm?0:time;kamera(dt);licht();if(dark>0&&lmDirty)lichtkarte();collect();lodTrees();
  const sn=G.wx==='snow'||G.wx==='storm';flocken.visible=sn&&!calm;if(sn){const u=flocken.material.uniforms,b=clamp(V.d*.9,14,60);u.b.value=b;u.w.value=G.wx==='storm'?1.1:.15;u.al.value=dark>.5?.5:.9;const f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);u.o.value.copy(cam.position).addScaledVector(f,b*.42)}
  U.uGrid.value=tool&&['up','down','glatt'].includes(tool.k)?1:0;
  const k=tool?JSON.stringify([tool.k,tool.b,tool.t,tool.r,tool.w,tool.pts,tool.at,touch?0:hover&&[hover.x.toFixed(2),hover.y.toFixed(2)],V.d|0,G.nid]):'';if(k!==ghKey){ghKey=k;buildGhost()}
  // Schatten nur etwa 20-mal je Sekunde neu, das spart fast die Hälfte der Arbeit
  if((schattenT-=dt)<=0||schattenNeu){schattenT=[.045,.09,.2][qual];schattenNeu=false;sun.shadow.needsUpdate=true}
  sky.position.copy(cam.position);R3.render(scene,cam);overlay()}

/* Vorschaubilder für das Baufenster aus denselben Modellen */
const iconC={};let icS=null;
function icon(k,f,a=.7){if(iconC[k])return iconC[k];const w=264,h=176;if(!icS){const s=new THREE.Scene(),d=new THREE.DirectionalLight(0xfff4e4,1.15);d.position.set(3,5,4);s.add(d,new THREE.HemisphereLight(0xbcd8ff,0xe8eef6,.75));icS={s,c:new THREE.PerspectiveCamera(26,w/h,.1,100),t:new THREE.WebGLRenderTarget(w,h)};icS.t.texture.encoding=THREE.sRGBEncoding}
  const g=geoOf(k,f);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,lo=k[0]==='b'||k[0]==='i'&&!/x$/.test(k)?Math.max(b.min.y,-.12):b.min.y,c=new THREE.Vector3((b.min.x+b.max.x)/2,(lo+b.max.y)/2,(b.min.z+b.max.z)/2),r=Math.max(.2,Math.hypot(b.max.x-b.min.x,b.max.y-lo,b.max.z-b.min.z)/2),m=new THREE.Mesh(g,mBau);icS.s.add(m);icS.c.position.set(c.x+Math.cos(a)*r*3.7,c.y+r*1.9,c.z+Math.sin(a)*r*3.7);icS.c.lookAt(c);
  const o=R3.toneMappingExposure,n=U.uNight.value;R3.toneMappingExposure=1;U.uNight.value=0;R3.setRenderTarget(icS.t);R3.setClearColor(0,0);R3.clear();R3.render(icS.s,icS.c);const D=new Uint8Array(w*h*4);R3.readRenderTargetPixels(icS.t,0,0,w,h,D);R3.setRenderTarget(null);R3.toneMappingExposure=o;U.uNight.value=n;icS.s.remove(m);
  const e=document.createElement('canvas');e.width=w;e.height=h;const x=e.getContext('2d'),I=x.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(D.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(I,0,0);const q=document.createElement('canvas');q.width=w/1.5;q.height=h/1.5;q.getContext('2d').drawImage(e,0,0,q.width,q.height);return iconC[k]=q.toDataURL()}
