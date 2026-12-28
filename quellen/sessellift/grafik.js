'use strict';
/* Gemeinsame Grafik der drei Seilbahnspiele: Licht, Himmel, Schnee, Fels, Wald, Dorf, Leute, Materialien.
   Vorher muss LAND gesetzt sein (index.html): Samen fürs Gelände, Waldgrenze, Sonnenrichtung, Piste. */
const V3=THREE.Vector3,cv=$('#c');
/* Farben als #rrggbb werden linear gerechnet, rohr() gibt den Bildschirmwert (Himmel und Nebel liegen hinter der Tonkurve) */
{const o=THREE.Color.prototype.setStyle;THREE.Color.prototype.setStyle=function(s){o.call(this,s);return this.convertSRGBToLinear()}}
const rc={},rohr=c=>rc[c]||(rc[c]=new THREE.Color(parseInt(c.slice(1),16)));
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.9;
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camr=new THREE.PerspectiveCamera(40,2,.3,7500);scene.fog=new THREE.Fog(0xcfe2ee,350,4200);
const hemi=new THREE.HemisphereLight('#c0d0ea','#d0d6e0',.62),sun=new THREE.DirectionalLight('#fff1d8',1.3);scene.add(hemi,sun,sun.target);
const SR=new V3(...LAND.sonne).normalize();
sun.castShadow=true;sun.shadow.mapSize.setScalar(PC?4096:2048);{const c=sun.shadow.camera;const e=PC?1.35:1;c.left=-42*e;c.right=42*e;c.top=36*e;c.bottom=-36*e;c.near=10;c.far=220}sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;
function sonne(x,y,z,an){sun.castShadow=an;sun.target.position.set(x,y,z);sun.position.set(x+SR.x*95,y+SR.y*95,z+SR.z*95)}

/* ── Rauschen ── */
const hash=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noi=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
const fbm=(x,y)=>noi(x,y)*.55+noi(x*2.1+7,y*2.1)*.28+noi(x*4.3,y*4.3+3)*.17;
const grat=(x,y)=>{let s=0,a=.52,f=1,w=1;for(let i=0;i<7;i++){let n=1-Math.abs(noi(x*f+i*9,y*f+i*5)*2-1);n*=n;s+=n*a*w;w=Math.min(1,n*1.5+.15);a*=.46;f*=2.07}return s};
/* Kachel 256²: R grob, G fein, B/A Neigung für kleine Buckel */
const RAU=(()=>{const n=256,H=new Float32Array(n*n),F=new Float32Array(n*n),D=new Uint8Array(n*n*4),per=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash((a%p+p)%p+s,(b%p+p)%p+s*3);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;H[k]=per(x/64,y/64,4,1)*.42+per(x/32,y/32,8,2)*.27+per(x/16,y/16,16,3)*.17+per(x/8,y/8,32,4)*.14;F[k]=per(x/16,y/16,16,5)*.4+per(x/8,y/8,32,6)*.3+per(x/4,y/4,64,7)*.3}
  const q=(A,x,y)=>A[((y+n)%n)*n+(x+n)%n];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x;D[k*4]=clamp((H[k]-.5)*1.5+.5,0,1)*255;D[k*4+1]=clamp((F[k]-.5)*1.5+.5,0,1)*255;D[k*4+2]=clamp((q(F,x-1,y)-q(F,x+1,y))*2.2+.5,0,1)*255;D[k*4+3]=clamp((q(F,x,y-1)-q(F,x,y+1))*2.2+.5,0,1)*255}
  const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();

/* ── Himmel mit Sonne und ziehenden Wolken ── */
const sky={top:{value:new THREE.Color()},bot:{value:new THREE.Color()},sc:{value:new THREE.Color()},sr:{value:SR},uN:{value:RAU},zeit:{value:0},wolk:{value:.35}},NACHT={value:0};
const dome=new THREE.Mesh(new THREE.SphereGeometry(6400,32,24),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:sky,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,bot,sc,sr;uniform sampler2D uN;uniform float zeit,wolk;varying vec3 d;
void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sr),0.);
 vec3 c=mix(bot,mix(bot,top,.55),smoothstep(0.,.16,h));c=mix(c,top,smoothstep(.1,.62,h));
 c+=sc*(pow(s,6.)*.10+pow(s,60.)*.22);
 vec2 u=v.xz/(h+.16);float n=texture2D(uN,u*.045+zeit*vec2(.00045,.0001)).r*.62+texture2D(uN,u*.13+zeit*vec2(.0008,.0002)).r*.26+texture2D(uN,u*.41+zeit*.0011).g*.12;
 float k=smoothstep(.78-wolk*.55,1.02-wolk*.5,n)*smoothstep(.015,.17,h),l=smoothstep(.3,.8,texture2D(uN,(u+sr.xz*.35)*.045+zeit*vec2(.00045,.0001)).r);
 vec3 w=mix(vec3(1.),mix(bot,top,.25)*.86,l*.75);w=mix(w,bot,.18)+sc*pow(s,10.)*.12;c=mix(c,w,k*.88);
 c+=vec3(1.,.95,.84)*(smoothstep(.9994,.9998,s)+pow(s,700.)*.5)*(1.-k*.8);
 gl_FragColor=vec4(min(c,vec3(1.)),1.);}`}));dome.renderOrder=5;dome.frustumCulled=false;scene.add(dome);
const TIME=[[7.5,'#4f7fb8','#f5cfae','#ffc890',1.15],[9.5,'#2f74bf','#c6dff0','#ffefd2',1.8],[14,'#2a6cb8','#cbe2f1','#fff2da',1.85],[16,'#3f6cad','#f3c79c','#ffd2a0',1.25],[17.2,'#1c335e','#c98a80','#ffae88',.34]];
function himmel(w0,w1){const h=S.t/3600;let i=0;while(i<TIME.length-2&&h>TIME[i+1][0])i++;const a=TIME[i],b=TIME[i+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1),w=smooth(w0,w1,S.wind),n=smooth(15.9,17.2,h);
  sky.top.value.copy(rohr(a[1])).lerp(rohr(b[1]),t).lerp(rohr(n>.5?'#3c4656':'#8597a8'),w*.8);sky.bot.value.copy(rohr(a[2])).lerp(rohr(b[2]),t).lerp(rohr(n>.5?'#6f7480':'#c3ced6'),w*.8);
  sky.sc.value.copy(rohr(a[3])).lerp(rohr(b[3]),t).multiplyScalar(1-w*.85);sky.wolk.value=lerp(.36,1,w);sky.zeit.value=clk3;
  scene.fog.color.copy(sky.bot.value);scene.fog.near=350;scene.fog.far=lerp(6900,1700,w);
  sun.color.set(a[3]).lerp(colr(b[3]),t);sun.intensity=lerp(lerp(a[4],b[4],t),.35,w);hemi.intensity=lerp(lerp(.5,.8,w),.3,n);NACHT.value=n;
  MAT.envMapIntensity=MAT2.envMapIntensity=lerp(.75,.22,n);return w}

/* ── Baukasten: viele Teile zu einem Netz. Der Stoff (Beton, Holz, Metall …) folgt aus der Farbe oder aus b.st() ── */
const STOFF={beton:1,holz:2,metall:3,schnee:5,licht:6,fenster:7,lack:8,blech:9};
const VON={'#a9aeb0':1,'#b5babb':1,'#9a9f9f':1,'#8f9698':1,'#9fa5a7':1,'#c8ccca':1,'#b9bfc3':1,'#c8b79c':2,'#8a6446':2,'#a87b4d':2,'#6d4c33':2,'#b98d5e':2,'#8b959a':3,'#a3acb0':3,'#7b858c':3,'#6b757b':3,'#4b555b':3,'#39424a':3,'#30363a':3,'#5c676e':3,'#5b666d':3,'#d9dee1':3,'#8e989e':3,'#f5f8fb':5,'#dfeaf5':5,'#eaf0f6':5,'#fff3d2':6,'#26343e':7,'#cf1f22':8,'#c9211f':8,'#1b5fa8':8,'#f2b90f':8,'#eef1f2':8,'#f4f6f6':8};
const M4=new THREE.Matrix4(),EU=new THREE.Euler(),QU=new THREE.Quaternion(),ONE=new V3(1,1,1);
const kasten=(w,h,d,r=.06,q=2)=>{r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const a=w/2-r,c=h/2-r,e=Math.min(r*.7,a*.6,c*.6),s=new THREE.Shape();s.moveTo(-a+e,-c);s.lineTo(a-e,-c);s.lineTo(a,-c+e);s.lineTo(a,c-e);s.lineTo(a-e,c);s.lineTo(-a+e,c);s.lineTo(-a,c-e);s.lineTo(-a,-c+e);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:q,curveSegments:1});g.translate(0,0,r-d/2);return g};
function Bau(){const P=[],N=[],C=[],T=[],col=new THREE.Color(),v=new V3(),nm=new THREE.Matrix3(),B=new THREE.Matrix4();let ba=false,sto=null;const b={
  st:k=>(sto=k==null?null:STOFF[k]??0,b),
  an:(x,y,z,ry=0,s=1)=>{ba=true;B.compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new V3(s,s,s));return b},ab:()=>(ba=false,b),
  add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;M4.compose(new V3(x,y,z),QU.setFromEuler(EU.set(rx,ry,rz)),ONE);if(ba)M4.premultiply(B);nm.getNormalMatrix(M4);const p=g.attributes.position,n=g.attributes.normal,f=g.attributes.color,k=sto??VON[c]??0;col.set(c);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);f?C.push(f.getX(i),f.getY(i),f.getZ(i)):C.push(col.r,col.g,col.b);T.push(k)}return b},
  box:(c,w,h,d,x,y,z,rx,ry,rz)=>b.add(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz),
  rund:(c,w,h,d,x,y,z,r,rx,ry,rz)=>b.add(kasten(w,h,d,r),c,x,y,z,rx,ry,rz),
  cyl:(c,r1,r2,h,x,y,z,rx,ry,rz,s=12)=>b.add(new THREE.CylinderGeometry(r1,r2,h,s),c,x,y,z,rx,ry,rz),
  tube:(c,pts,r,s=6)=>b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),pts.length*2,r,s),c),
  /* gerader Stab von p nach q */
  stab:(c,p,q,r,s=6)=>{const A=new V3(...p),d=new V3(...q).sub(A),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,s,1,true);g.applyMatrix4(new THREE.Matrix4().compose(A.add(d.clone().multiplyScalar(.5)),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),ONE));return b.add(g,c)},
  /* Geländer entlang von Punkten [x,z] auf Höhe y */
  gel:(c,y,pts,hol='#d9dee1')=>{for(let i=0;i<pts.length-1;i++){const[a,e]=[pts[i],pts[i+1]],l=Math.hypot(e[0]-a[0],e[1]-a[1]),n=Math.max(1,Math.round(l/1.5));for(let j=i?1:0;j<=n;j++)b.cyl('#7b858c',.03,.03,1.05,lerp(a[0],e[0],j/n),y+.52,lerp(a[1],e[1],j/n),0,0,0,6);b.stab(c,[a[0],y+1.06,a[1]],[e[0],y+1.06,e[1]],.045,8);for(const h of[.35,.7])b.stab(hol,[a[0],y+h,a[1]],[e[0],y+h,e[1]],.016,5)}return b},
  /* Dachschnee: gewölbte Decke mit überhängendem, welligem Rand */
  haube:(w,d,h,x,y,z,sd=1)=>{const nx=Math.max(4,Math.round(w/1.4)),nz=Math.max(4,Math.round(d/1.4)),g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),t=p.getY(i),e=Math.min(.5-Math.abs(u),.5-Math.abs(t)),r=e<.001,q=noi((x+u*w)/2.6+sd*7,(z+t*d)/2.6+40);p.setXYZ(i,u*w+(r&&Math.abs(u)>.49?Math.sign(u)*(.05+q*.16):0),r?-.05-q*.12:h*(.62+q*.62),t*d+(r&&Math.abs(t)>.49?Math.sign(t)*(.05+q*.16):0))}g.index.array.reverse();g.computeVertexNormals();return b.add(g,'#f5f8fb',x,y,z)},
  wehe:(r,h,x,y,z,f=1)=>{const g=new THREE.SphereGeometry(1,14,7,0,7,0,1.6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const q=.75+noi(p.getX(i)*2+x,p.getZ(i)*2+z)*.5;p.setXYZ(i,p.getX(i)*r*q,Math.pow(Math.max(0,p.getY(i)),1.3)*h*q,p.getZ(i)*r*f*q)}g.computeVertexNormals();return b.add(g,'#f5f8fb',x,y-.04,z)},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('mt',new THREE.Float32BufferAttribute(T,1));return g}};return b}

/* ── Material für alles Gebaute ── */
const UMG=(()=>{const s=new THREE.Scene(),g=new THREE.SphereGeometry(50,24,24),p=g.attributes.position,C=[],c=new THREE.Color();for(let i=0;i<p.count;i++){const h=p.getY(i)/50,z=noi(p.getX(i)/9+50,p.getZ(i)/9+50)*.28;if(h<-.02)c.set('#cfd9e6').multiplyScalar(.75);else if(h<z)c.set('#75849a').multiplyScalar(.6+z);else c.set('#dcebf6').lerp(new THREE.Color('#2f74bf'),smooth(.05,.75,h));C.push(c.r,c.g,c.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:1})));const o=new THREE.Mesh(new THREE.SphereGeometry(5,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));o.material.color.setRGB(9,8,6.5);o.position.copy(SR).multiplyScalar(40);s.add(o);
  const q=new THREE.PMREMGenerator(ren),t=q.fromScene(s,.02).texture;q.dispose();return t})();
function stoffe(m){m.onBeforeCompile=s=>{s.uniforms.uN={value:RAU};s.uniforms.nacht=NACHT;
  s.vertexShader='attribute float mt;varying float vT;varying vec3 vO,vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=mt;vO=position;vQ=normal;');
  s.fragmentShader='uniform sampler2D uN;uniform float nacht;varying float vT;varying vec3 vO,vQ;\n'+s.fragmentShader.replace('void main() {',(PC?'#define FEIN\n'+RELIEF:'')+'void main() {')
   .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 wq=abs(vQ);bool oben=wq.y>.6;vec2 q=oben?vO.xz:(wq.x>wq.z?vO.zy:vO.xy);vec4 n1=texture2D(uN,q/5.3),n2=texture2D(uN,q/1.1);float ro=.52,me=0.,gl=0.,T=floor(vT+.5);vec3 bu=vec3(0.);
 if(T==1.){vec2 f=abs(fract(q/vec2(2.4,oben?2.4:1.35))-.5);float fu=smoothstep(.485,.497,max(f.x,f.y));diffuseColor.rgb*=(.74+.4*n1.r)*(.9+.2*n2.g)*(1.-.32*fu);ro=.86;bu=vec3(n2.b-.5,0.,n2.a-.5)*.35;}
 else if(T==2.){float br=oben?q.y:q.x,la=oben?q.x:q.y,i=floor(br*5.5),f=fract(br*5.5);float ma=texture2D(uN,vec2(br*2.1,la*.11+i*.37)).g;diffuseColor.rgb*=.80+.22*fract(sin(i*12.9)*437.5)+(ma-.5)*.22;diffuseColor.rgb*=1.-.42*smoothstep(.88,.98,f);ro=.78;}
 else if(T==3.){ro=.38+.25*n1.r;me=.55;diffuseColor.rgb*=.92+.2*n1.r;}
 else if(T==5.){ro=.93;diffuseColor.rgb*=.95+.08*n2.r;bu=vec3(n2.b-.5,0.,n2.a-.5)*.3+vec3(n1.b-.5,0.,n1.a-.5)*.4;}
 else if(T==6.){gl=.55+1.9*nacht;}
 else if(T==7.){ro=.07;me=.7;gl=-1.;diffuseColor.rgb=vec3(.20,.29,.36);bu=vec3(n1.b-.5,0.,n1.a-.5)*.05;}
 else if(T==8.){ro=.26;me=.06;}
 else if(T==9.){float r=sin(q.x*21.);diffuseColor.rgb*=.86+.14*r;ro=.42;me=.45;}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=ro;').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+(viewMatrix*vec4(bu,0.)).xyz);
#ifdef FEIN
 {float nf=1.-smoothstep(14.,46.,length(vViewPosition)),hb=0.;if(nf>0.){vec4 n3=texture2D(uN,q/.37);if(T==1.)hb=(n2.g*.5+n3.g*.5)*.014;else if(T==2.){float b2=oben?q.y:q.x,l2=oben?q.x:q.y,f2=fract(b2*5.5);hb=texture2D(uN,vec2(b2*2.1,l2*.11+floor(b2*5.5)*.37)).g*.012+.018*smoothstep(0.,.07,f2)*smoothstep(1.,.93,f2);}else if(T==5.)hb=(n1.r*.10+n2.g*.03+n3.g*.008);else if(T==3.)hb=n3.g*.0015;normal=normalize(mix(normal,relief(normal,hb),nf));}}
#endif`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(gl>0.)totalEmissiveRadiance+=diffuseColor.rgb*gl;else if(gl<0.){float an=step(.38,fract(sin(dot(floor(q/vec2(1.7,2.2)),vec2(12.9,78.2)))*437.5));totalEmissiveRadiance+=vec3(1.,.62,.27)*(.012+an*nacht*1.25)*(.75+.5*n1.r);}`)};
 m.envMap=UMG;return m}
const MAT=stoffe(new THREE.MeshStandardMaterial({vertexColors:true})),MAT2=stoffe(new THREE.MeshStandardMaterial({vertexColors:true,side:2}));
const mesh=(b,sh=1,m=MAT)=>{const o=new THREE.Mesh(b.geo(),m);o.castShadow=!!(sh&1);o.receiveShadow=true;return o};
/* Glas: spiegelt Himmel, Berge und Schnee nach Blickwinkel */
function Glas(farbe,op){const u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ton:{value:rohr(farbe).clone()},op:{value:op}}]);u.top=sky.top;u.bot=sky.bot;u.sr=sky.sr;u.nacht=NACHT;
  return new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:2,fog:true,
  vertexShader:`varying vec3 wp,wn;
#include <fog_pars_vertex>
void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);wp=w.xyz;wn=mat3(m)*normal;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform vec3 ton,top,bot,sr;uniform float op,nacht;varying vec3 wp,wn;
#include <fog_pars_fragment>
void main(){vec3 V=normalize(wp-cameraPosition),N=normalize(wn);if(dot(N,V)>0.)N=-N;float f=pow(1.-abs(dot(N,V)),2.6);vec3 R=reflect(V,N);
 float b=.1+.05*sin(R.x*9.)+.035*sin(R.z*17.+2.);vec3 e=mix(mix(bot,vec3(.8,.86,.93),.5)*(1.-nacht*.6),bot*.55,smoothstep(-.02,.02,R.y));e=mix(e,mix(bot,top,smoothstep(.05,.6,R.y)),smoothstep(b,b+.03,R.y));
 float s=pow(max(dot(R,sr),0.),260.)*(1.-nacht);gl_FragColor=vec4(mix(ton*(1.-nacht*.5),e,.3+.6*f)+s,clamp(op+f*.55+s,0.,1.));
#include <fog_fragment>
}`})}

/* ── Gelände ── */
const pisteZ=LAND.piste;
function ground(x,z){const b=base(x),az=Math.abs(z),fl=smooth(35,150,Math.max(az-20,-90-x,Math.min(Math.abs(x),Math.abs(x-XB))-10));
  let h=b+(fbm(x/85+LAND.sx,z/85+LAND.sz)-.5)*44*smooth(16,120,az)*fl;if(z<0)h+=smooth(300,3300,-z)*(980*grat(x/1500+LAND.rx,z/1500+LAND.rz)+90)-smooth(60,900,-z)*b*.45;else h=lerp(h,b*.22-30,smooth(160,1000,z)*.95)+smooth(1200,3000,z)*1150*grat(x/1500+3,z/1500);
  if(x<-250)h+=smooth(650,2500,-x)*1050*grat(x/1400,z/1400+5);if(x>1450)h+=smooth(1450,2700,x)*650*grat(x/1200,z/1200);return h-.35}
/* Karte über dem Hang: R Schatten der Bäume und Stützen, G präparierte Piste, B Wege */
const KX=-280,KZ=-400,KW2=1700,KH=800,karte=document.createElement('canvas');karte.width=2048;karte.height=1024;const kg=karte.getContext('2d',{willReadFrequently:true});kg.fillStyle='#000';kg.fillRect(0,0,2048,1024);kg.setTransform(2048/KW2,0,0,1024/KH,-KX*2048/KW2,-KZ*1024/KH);kg.globalCompositeOperation='lighter';
const kt=new THREE.CanvasTexture(karte);kt.flipY=false;kt.anisotropy=4;
const wurf=(x,z,h,w,a=.62)=>{const X=x-SR.x/SR.y*h,Z=z-SR.z/SR.y*h,l=Math.hypot(X-x,Z-z),nx=-(Z-z)/l*w,nz=(X-x)/l*w;kg.fillStyle=`rgba(255,0,0,${a})`;kg.beginPath();kg.moveTo(x-nx,z-nz);kg.lineTo(X,Z);kg.lineTo(x+nx,z+nz);kg.arc(x,z,w,Math.atan2(nz,nx),Math.atan2(-nz,-nx));kg.fill()};
{kg.lineCap=kg.lineJoin='round';const bahn=(w,a,dz=0)=>{kg.lineWidth=w;kg.strokeStyle=`rgba(0,255,0,${a})`;kg.beginPath();for(let x=70;x<=XB-8;x+=8)kg[x>70?'lineTo':'moveTo'](x,pisteZ(x)+dz);kg.lineTo(XB+8,20);kg.stroke()};bahn(44,.35);bahn(38,.3);bahn(32,.35);
  /* Spuren im Tiefschnee und Weg zum Dorf */
  for(let i=0;i<90;i++){const a=hash(i,71)*900+90,s=hash(i,72)<.5?-1:1;kg.lineWidth=.9;kg.strokeStyle=`rgba(70,0,0,${.5+hash(i,73)*.4})`;kg.beginPath();const l=40+hash(i,74)*120,z=pisteZ(a)+s*(24+hash(i,75)*36);for(let j=0;j<=30;j++){const x=a-j/30*l;kg[j?'lineTo':'moveTo'](x,z+Math.sin(j*.9+i)*3.2+j*.4*s)}kg.stroke()}
  kg.lineWidth=7;kg.strokeStyle='rgba(0,0,255,.9)';kg.beginPath();kg.moveTo(-30,34);kg.bezierCurveTo(-90,40,-90,10,-110,-40);kg.bezierCurveTo(-130,-110,-190,-90,-300,-130);kg.stroke();kg.fillStyle='rgba(0,0,255,.8)';kg.fillRect(-128,22,66,46)}
const BODEN=new THREE.MeshPhongMaterial({color:0xffffff,shininess:18,specular:0x1c2024});BODEN.onBeforeCompile=s=>{s.uniforms.uN={value:RAU};s.uniforms.uK={value:kt};s.uniforms.wald={value:LAND.wald};if(PC)s.uniforms.uF={value:felsTextur()};s.uniforms.nacht=NACHT;
  s.vertexShader='attribute vec3 ao;varying vec3 vA;varying vec3 vO,vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvA=ao;vO=position;vQ=normal;');
  s.fragmentShader='uniform sampler2D uN,uK;uniform float wald,nacht;varying vec3 vA;varying vec3 vO,vQ;\n'+s.fragmentShader.replace('void main() {',(PC?'#define FEIN\nuniform sampler2D uF;\n'+RELIEF:'')+'void main() {').replace('#include <color_fragment>',`
 vec2 p=vO.xz;float di=length(vViewPosition),nah=1.-smoothstep(18.,95.,di),mit=1.-smoothstep(200.,1100.,di);
 vec4 a=texture2D(uN,p/9.),b=texture2D(uN,p/83.),c=texture2D(uN,p/690.),e=texture2D(uN,p/1.9);
 float f1=1.-smoothstep(500.,1700.,di);a=mix(vec4(.5),a,f1);
 vec3 K=vA.y>.5?vec3(0.):texture2D(uK,(p-vec2(${KX}.,${KZ}.))/vec2(${KW2}.,${KH}.)).rgb;
 float ny=normalize(vQ).y;vec4 g3=mix(vec4(.5),texture2D(uN,p/33.),1.-.75*smoothstep(900.,3000.,di));float st=texture2D(uN,vec2(vO.y/64.+b.g*.35,(p.x+p.y)/310.)).r,s2=texture2D(uN,vec2(vO.y/15.+b.r*.5,(p.x-p.y)/90.)).g;s2=mix(.5,s2,1.-.8*smoothstep(900.,2600.,di));
 float ro=1.-smoothstep(.55,.75,ny+(b.r-.5)*.36+(st-.5)*.22+(s2-.5)*.14);ro*=1.-K.g;ro*=.35+.65*smoothstep(.2,.55,s2+(1.-ny)*.5);
 vec3 fels=mix(vec3(.125,.13,.15),vec3(.36,.34,.33),st*.65+s2*.35)*(.62+.75*a.r)*(1.-.3*smoothstep(700.,2500.,di));
#ifdef FEIN
 vec3 tw=pow(abs(normalize(vQ)),vec3(3.));tw/=tw.x+tw.y+tw.z;vec4 f1a=texture2D(uF,vO.zy/95.)*tw.x+texture2D(uF,p/95.)*tw.y+texture2D(uF,vO.xy/95.)*tw.z,f2a=texture2D(uF,vO.zy/21.+.3)*tw.x+texture2D(uF,p/21.+.3)*tw.y+texture2D(uF,vO.xy/21.+.3)*tw.z;
 vec2 ver=(b.gr-.5)*.12;vec4 f0a=texture2D(uF,vO.zy/430.+ver)*tw.x+texture2D(uF,p.yx/430.+ver)*tw.y+texture2D(uF,vO.xy/430.+ver)*tw.z;float ff=smoothstep(350.,1500.,di),fw=length(fwidth(vO)),r1=1.-smoothstep(.12,.5,fw),r2=1.-smoothstep(.07,.26,fw);f1a=mix(f1a,mix(f0a,f1a,.25),ff);f2a=mix(f2a,f0a,ff);
 float fh=mix(f1a.a,f1a.a*.55+f2a.a*.45,.4+.6*mit);fels=mix(f1a.rgb,f2a.rgb,.45*mit+.05)*mix(vec3(.62,.64,.70),vec3(.80,.74,.68),b.g);fels*=fels*(.75+.55*c.r);
 float rs=smoothstep(.35,.95,ro);ro=ro*smoothstep(.02,.34,ro*.9+(fh-.42)*1.25*(1.-ro*.55));
#endif
 vec3 sch=vec3(.83,.875,.94)*(.95+.07*b.r);
 vec3 co=mix(sch,fels,clamp(ro,0.,1.));
 K.r=max(K.r,vA.z);
 float wa=(1.-smoothstep(-70.,60.,vO.y-wald+(c.g-.5)*260.+(b.r-.5)*90.))*${PC?'smoothstep(.40,.56,c.r*.68+b.g*.22+a.g*.10)':'smoothstep(.40,.50,c.r*.55+b.g*.45)'}*vA.y*(1.-smoothstep(.55,.8,1.-ny));
 vec4 ba=texture2D(uN,p/27.);co=mix(co,mix(vec3(.018,.045,.04),vec3(.16,.22,.24),smoothstep(.5,.85,ba.g))*(.6+.8*a.g),wa*.93);
 float ri=sin(p.y*15.7+p.x*.6)*nah+.6*sin(p.y*1.05)*mit;co*=1.+K.g*(.045*ri-.035);
 co=mix(co,vec3(.40,.42,.45)*(.75+.5*a.r),K.b*.62);
 co*=mix(vec3(1.),vec3(.40,.50,.70),min(K.r,1.)*.92*(1.-nacht*.8));co*=mix(vec3(.50,.60,.78),vec3(1.),vA.x);diffuseColor.rgb=co;`)
  .replace('#include <normal_fragment_maps>',`vec2 bn=(a.ba-.5)*(.30+ro*1.5)+(b.ba-.5)*(.6+ro*1.6)*mit+(e.ba-.5)*.3*nah;bn+=(g3.ba-.5)*(.25+ro*1.3);bn*=1.-.6*K.g;normal=normalize(normal+(viewMatrix*vec4(bn.x,0.,bn.y,0.)).xyz);
#ifdef FEIN
 {vec4 e2=texture2D(uN,p/.62+.4);float ws=texture2D(uN,vec2(p.x/7.+p.y/11.,p.y/2.3-p.x/3.1)).g;float hb=(1.-ro)*(e.g*.035+e2.g*.010*nah+ws*.05)*nah*(1.-.5*K.g)+K.g*nah*.02*sin(p.y*15.7+p.x*.6)+rs*(f1a.a*3.4*r1+f2a.a*1.1*r2)*mit;normal=mix(normal,relief(normal,hb),.85);normal=normalize(normal);}
#endif`)
  .replace('#include <emissivemap_fragment>',`vec3 gk=normalize(vViewPosition);float g1=fract(sin(dot(floor(p*22.),vec2(12.9898,78.233)))*43758.5+dot(gk,vec3(3.1,5.3,2.2)));totalEmissiveRadiance+=vec3(.9)*smoothstep(.988,1.,g1)*(1.-smoothstep(6.,34.,di))*(1.-ro)*(1.-K.r)*(1.-nacht);`)};
let BH=null;function bergSchatten(x,y,z){const l=Math.hypot(SR.x,SR.z),X=SR.x/l,Z=SR.z/l,st=SR.y/l;let m=1;for(let t=45,s=34;t<2600;t+=s,s*=1.09){const i=(x+X*t-BH.x0)/BH.dx,j=(z+Z*t-BH.z0)/BH.dz;if(i<0||j<0||i>=BH.nx-1||j>=BH.nz-1)break;const a=i|0,b=j|0,f=i-a,g=j-b,k=b*BH.W+a,h=lerp(lerp(BH.H[k],BH.H[k+1],f),lerp(BH.H[k+BH.W],BH.H[k+BH.W+1],f),g),d=(y+4+t*st-h)/(t*.09);if(d<m){m=d;if(m<=0)break}}return.85*(1-clamp(m,0,1))}
function terr(x0,x1,nx,z0,z1,nz,off,fern){const g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,W=nx+1,H=new Float32Array(p.count),A=[],k=fern?1:4;
  for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),z=lerp(z0,z1,p.getY(i)+.5);H[i]=ground(x,z);p.setXYZ(i,x,H[i]-off(x,z),z)}
  if(fern&&PC)BH={H,W,x0,z0,dx:(x1-x0)/nx,dz:(z1-z0)/nz,nx,nz};
  for(let i=0;i<p.count;i++){const c=i%W,r=i/W|0,h=(a,b)=>H[clamp(r+b,0,nz)*W+clamp(c+a,0,nx)],m=(h(k,0)+h(-k,0)+h(0,k)+h(0,-k))/4-H[i];A.push(clamp(1-m/(fern?26:11),.35,1),fern?1:0,PC?bergSchatten(p.getX(i),H[i],p.getZ(i)):0)}
  g.index.array.reverse();g.computeVertexNormals();g.setAttribute('ao',new THREE.Float32BufferAttribute(A,3));g.deleteAttribute('uv');const m=new THREE.Mesh(g,BODEN);m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=4;scene.add(m)}
terr(-4400,5600,PC?400:250,-4200,4200,PC?336:210,(x,z)=>{const i=Math.min(x-KX,KX+KW2-x,400-Math.abs(z));return i<0?0:i<55?2:75},1);
terr(KX,KX+KW2,PC?425:300,KZ,KZ+KH,PC?200:140,()=>0,0);

/* ── Wald ── */
const BAUM=new THREE.MeshLambertMaterial({vertexColors:true});BAUM.onBeforeCompile=s=>{s.uniforms.uN={value:RAU};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='uniform sampler2D uN;varying vec3 vO;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat na=texture2D(uN,vec2(vO.x*1.9+vO.z*2.3,vO.y*1.5)).g,nb=texture2D(uN,vec2(vO.x-vO.z,vO.y)*.7).r;diffuseColor.rgb*=.45+1.1*na;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.93),smoothstep(.60,.76,nb)*.55);')};
const ohneWald=(x,z)=>Math.abs(z)<15||Math.abs(z-pisteZ(x))<25&&x>55||(x>-88&&x<95&&z>-30&&z<92)||(x<-52&&x>-250&&z<75&&z>-165&&noi(x/26,z/26)>.36);
function tanne(st,k,unten){const P=[],N=[],C=[],I=[],g1=new THREE.Color('#0f3526'),g2=new THREE.Color('#1b4a34'),dk=new THREE.Color('#0d2620'),sn=new THREE.Color('#eef4fb'),c=new THREE.Color();const pt=(x,y,z,nx,ny,nz,f)=>{P.push(x,y,z);const l=Math.hypot(nx,ny,nz)||1;N.push(nx/l,ny/l,nz/l);C.push(f.r,f.g,f.b);return P.length/3-1};
  for(let s=0;s<st;s++){const t=s/(st-1||1),y=lerp(.13,.80,Math.pow(t,.92)),r=lerp(.235,.05,t),h=lerp(.27,.2,t),o=s*1.7,K=[];const top=pt(0,y+h,0,0,1,0,c.copy(g2).lerp(sn,.12+.45*t));
    for(let i=0;i<k*2;i++){const a=i/(k*2)*6.2832+o,sp=i%2===0,q=(sp?1:.60)*r*(.86+hash(i+s*13,k)*.28),yy=y-(sp?.035:0)+hash(i,s)*.018;K.push(pt(Math.cos(a)*q,yy,Math.sin(a)*q,Math.cos(a),.62,Math.sin(a),c.copy(sp?g1:g2).lerp(sn,sp?.62*Math.pow(hash(i,s+40),1.6):.02)))}
    for(let i=0;i<k*2;i++)I.push(top,K[(i+1)%(k*2)],K[i]);if(unten){const u=pt(0,y+h*.32,0,0,-1,0,dk),V=K.map((q,i)=>pt(P[q*3],P[q*3+1],P[q*3+2],N[q*3]*.6,-.5,N[q*3+2]*.6,dk));for(let i=0;i<k*2;i++)I.push(u,V[i],V[(i+1)%(k*2)])}}
  const br=new THREE.Color('#4a3526');for(let i=0;i<5;i++){const a=i/5*6.2832,e=(i+1)/5*6.2832,A=pt(Math.cos(a)*.022,-.05,Math.sin(a)*.022,Math.cos(a),0,Math.sin(a),br),B=pt(Math.cos(e)*.022,-.05,Math.sin(e)*.022,Math.cos(e),0,Math.sin(e),br),D=pt(Math.cos(a)*.016,.2,Math.sin(a)*.016,Math.cos(a),0,Math.sin(a),br);I.push(A,D,B)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const WALD=[];
{const nah=[],fern=[];for(let i=0;i<26000&&nah.length+fern.length<3100;i++){const x=lerp(-275,1060,hash(i,1)),z=lerp(-394,394,hash(i,2));if(ohneWald(x,z)||fbm(x/70+LAND.wx,z/70+LAND.wz)<.43)continue;const y=ground(x,z);if(hash(i,3)<smooth(LAND.wald*.55,LAND.wald*1.12,y))continue;const s=(7+hash(i,4)*9)*lerp(1,.55,smooth(LAND.wald*.4,LAND.wald*1.1,y));(Math.abs(z)<62||x<120&&Math.abs(z)<210?nah:fern).push([x,y,z,s,i]);wurf(x,z,s*.92,s*.17)}
  const c=new THREE.Color();for(const[L,g,M=BAUM]of PC?[[nah,tanneFein(),zweigMat()],[fern,tanne(6,5,0)]]:[[nah,tanne(7,5,1)],[fern,tanne(4,4,0)]]){const t=new THREE.InstancedMesh(g,M,L.length);L.forEach(([x,y,z,s,i],n)=>{const w=s*(.85+hash(i,5)*.45);M4.compose(new V3(x,y-.35,z),QU.setFromEuler(EU.set((hash(i,8)-.5)*.06,i,(hash(i,9)-.5)*.06)),new V3(w,s,w));t.setMatrixAt(n,M4);const h=.82+hash(i,6)*.4;t.setColorAt(n,c.setRGB(h*(.94+hash(i,7)*.16),h,h*(.92+hash(i,10)*.12)))});t.receiveShadow=PC;t.frustumCulled=false;scene.add(t);WALD.push(t)}}

/* ── Dorf, Parkplatz, Pistenrand ── */
function haus(b,x,z,ry,s,k){const y=ground(x,z);b.an(x,y-.6,z,ry,s);const w=9+k%3*1.5,d=7.5+k%2,h=k%3?5.2:3.4,H=['#6d4c33','#8a6446','#b98d5e'][k%3];b.box('#e9e4d8',w,2.9,d,0,1.2,0);b.box(H,w+.12,h-2,d+.12,0,2.6+(h-2)/2,0);
  const D=(d/2+1.4)/Math.cos(.5),dy=h+.55;const f=new THREE.Shape();f.moveTo(-d/2,0);f.lineTo(d/2,0);f.lineTo(0,d/2*.55);f.closePath();const gg=new THREE.ExtrudeGeometry(f,{depth:w-.02,bevelEnabled:false});b.add(gg,H,-w/2,h+.55,0,0,Math.PI/2,0);
  for(const q of[-1,1]){b.box('#4a3526',w+2.2,.16,D,0,dy+d*.137-.38,q*(D/2-.02)*Math.cos(.5),q*.5);b.st('schnee').rund('#f5f8fb',w+2.1,.5,D-.1,0,dy+d*.137-.05,q*(D/2-.02)*Math.cos(.5),.2,q*.5).st()}
  b.box('#8f8a82',.8,1.8,.8,w*.22,dy+d*.3,.9);b.rund('#f5f8fb',.95,.3,.95,w*.22,dy+d*.3+1,.9,.12);{const lx=w*.22,c=Math.cos(ry),e=Math.sin(ry);KAMINE.push([x+s*(c*lx+e*.9),y-.6+s*(dy+d*.3+1.2),z+s*(-e*lx+c*.9)])}
  for(const q of[-1,1]){for(let e=0;e<(h>4?2:1);e++)for(let i=0;i<3;i++){const X=(i-1)*w*.3,Y=1.6+e*2.6;b.box('#f3efe6',1.35,1.45,.08,X,Y,q*(d/2+.07));b.box('#26343e',1.05,1.15,.1,X,Y,q*(d/2+.09));b.box('#2f5d49',.3,1.4,.07,X-.85,Y,q*(d/2+.1));b.box('#2f5d49',.3,1.4,.07,X+.85,Y,q*(d/2+.1))}
    b.box('#26343e',.1,1.15,1.1,q*(w/2+.08),2,0)}
  if(h>4){b.box('#6d4c33',w+.4,.14,1.3,0,3,d/2+.65);b.box('#8a6446',w+.4,.75,.08,0,3.5,d/2+1.28);b.rund('#f5f8fb',w+.4,.16,.24,0,3.95,d/2+1.28,.06)}b.ab()}
{const b=Bau();let n=0;const L=[];for(let i=0;i<900&&n<30;i++){const x=lerp(-275,-62,hash(i,21)),z=lerp(-200,185,hash(i,22));if(Math.abs(z)<24&&x>-100||z>-20&&z<78&&x>-140||L.some(q=>Math.hypot(q[0]-x,q[1]-z)<21))continue;if(kg.getImageData((x-KX)*2048/KW2|0,(z-KZ)*1024/KH|0,1,1).data[2]>20||Math.abs(ground(x+6,z)-ground(x-6,z))>4)continue;L.push([x,z]);haus(b,x,z,(hash(i,23)-.5)*.7+(n%4?0:1.5),.85+hash(i,24)*.35,i);wurf(x,z,8,6,.5);n++}
  {const x=-150,z=-62,y=ground(x,z)-.5;b.an(x,y,z,.35);b.box('#f1ede3',7,7,14,0,3.5,4);const f=new THREE.CylinderGeometry(.01,6.4,5,4,1);b.st('schnee').box('#f5f8fb',5.4,.4,14.6,-2,8.6,4,0,0,.72).box('#f5f8fb',5.4,.4,14.6,2,8.6,4,0,0,-.72).st();b.box('#f1ede3',4.4,16,4.4,0,8,-4.5);b.add(new THREE.CylinderGeometry(.02,3.3,9,4,1),'#6d2f2a',0,20.4,-4.5,0,Math.PI/4);b.box('#e6b93a',.12,1.4,.12,0,25.4,-4.5);b.box('#e6b93a',.8,.12,.12,0,25.5,-4.5);for(const q of[0,1,2,3])b.cyl('#22292d',1.1,1.1,.1,Math.sin(q*1.571)*2.22,13.6,-4.5+Math.cos(q*1.571)*2.22,Math.PI/2,0,-q*1.571,20);for(const q of[-1,1])for(let i=0;i<3;i++)b.box('#26343e',.1,2.6,1,q*3.52,4,1+i*4);b.ab();wurf(x,z-4,22,3,.6);wurf(x,z+4,8,6,.5)}
  /* Autos und Bus */
  for(let i=0;i<22;i++){if(hash(i,31)<.2)continue;const x=-124+(i%11)*5.6,z=i<11?29:54,c=['#d9dde0','#2b3036','#8f1a1c','#1f4f8a','#f0f2f2','#5a6268','#2f5d49'][hash(i,32)*7|0];b.an(x,ground(x,z)+.05,z,Math.PI/2+(i<11?0:Math.PI)+(hash(i,33)-.5)*.06);b.st('lack').rund(c,4.3,.72,1.8,0,.68,0,.2).st();b.rund('#22292d',2.5,.6,1.55,-.2,1.25,0,.25);b.st('schnee').rund('#f5f8fb',2,.18,1.5,-.2,1.58,0,.08).st();for(const q of[-1.35,1.35])b.cyl('#1a1d20',.34,.34,1.84,q,.36,0,Math.PI/2,0,0,14);b.box('#fff3d2',.06,.14,.36,2.16,.75,.55);b.box('#fff3d2',.06,.14,.36,2.16,.75,-.55);b.ab()}
  {const x=-76,z=42;b.an(x,ground(x,z)+.05,z,.1);b.st('lack').rund('#f2b90f',11.5,2.5,2.5,0,1.75,0,.25).st();for(const q of[-1,1])b.box('#26343e',10.6,1,.06,0,2.2,q*1.26);b.box('#26343e',.06,1.3,2.2,5.76,2.05,0);b.st('schnee').rund('#f5f8fb',11,.2,2.3,0,3.05,0,.08).st();for(const q of[-3.6,3.4])b.cyl('#1a1d20',.5,.5,2.54,q,.5,0,Math.PI/2,0,0,16);b.ab();wurf(x,z,3,5,.4)}
  /* Pistenmarken, Schneekanonen */
  for(let x=90;x<XB-40;x+=36)for(const q of[-1,1]){const z=pisteZ(x)+q*20,y=ground(x,z);if(Math.abs(z)<9)continue;b.cyl(q>0?'#f07a1a':'#c9211f',.05,.05,2.6,x,y+1.2,z,0,0,0,5);b.cyl(q>0?'#f07a1a':'#c9211f',.42,.42,.05,x,y+2.4,z,0,0,Math.PI/2,14)}
  for(let i=0;i<9;i++){const x=120+i*95,z=pisteZ(x)+(i%2?23:-23);if(x>XB-50||Math.abs(z)<12)continue;b.an(x,ground(x,z),z,i);KANONEN.push([x,ground(x,z)+3.2,z,Math.cos(i),-Math.sin(i)]);b.cyl('#4b555b',.1,.14,2.6,0,1.3,0);for(let j=0;j<3;j++)b.stab('#4b555b',[0,.5,0],[Math.cos(j*2.1)*1.3,0,Math.sin(j*2.1)*1.3],.06);b.st('lack').cyl('#f2b90f',.62,.5,1.5,.1,3,0,0,0,1.25,18).st();b.cyl('#22292d',.55,.55,.06,.84,3.24,0,0,0,1.25,18);b.ab()}
  scene.add(mesh(b,0))}

/* ── Pistenraupe zieht ihre Runden, Dohlen kreisen ── */
const raupe=(()=>{const b=Bau();b.st('lack').rund('#c9211f',3.2,1.1,2.5,-.5,1.35,0,.2).rund('#c9211f',2,1.5,2.3,.75,2.1,0,.35).st();b.rund('#26343e',1.5,.9,2.36,.95,2.45,0,.25);for(const z of[-1.55,1.55]){b.rund('#1f2428',5,.95,.95,0,.55,z,.42);for(let i=-3;i<=3;i++)b.cyl('#7b858c',.28,.28,1,i*.62,.55,z,Math.PI/2,0,0,10)}b.box('#f2b90f',.18,1.05,5,3.1,.65,0,0,0,.15);b.box('#39424a',1.2,.2,2,2.5,.7,0);b.box('#39424a',1.3,.35,4.6,-3.2,.35,0);b.box('#30363a',.4,.05,4.7,-3.9,.06,0);for(const z of[-.8,0,.8])b.box('#fff3d2',.1,.18,.3,1.55,2.95,z);b.cyl('#f07a1a',.12,.12,.22,.2,3,0);b.st('schnee').rund('#f5f8fb',1.2,.1,1.8,-1.2,1.95,0,.04).st();const m=mesh(b);m.scale.setScalar(1.15);scene.add(m);return m})();
const dohlen=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,0,0,-.35,1.1,.3,-.1,0,0,-.35,0,0,.35,-1.1,.3,-.1],3));const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#15181c',side:2}),9);m.frustumCulled=false;scene.add(m);return m})();
const up1=new V3(),vz=new V3(),vx=new V3();
function leben(dt,cp){for(const t of WALD)t.count=t.instanceMatrix.count*[1,.8,.55][qual]|0; /* langsame Geräte: weniger Bäume */
  const l=XB-230,u=(clk3*3.2)%(2*l),hin=u<l,x=110+(hin?u:2*l-u),z=pisteZ(x)+(hin?-9:9),r=hin?1:-1,y=ground(x,z);raupe.visible=S.t<9*3600||S.t>15.5*3600||Math.hypot(x-cp.x,z-cp.z)>40;
  const zv=(pisteZ(x+3)-pisteZ(x-3))/6;vx.set(r*3,ground(x+r*3,z+r*3*zv)-y,r*3*zv).normalize();up1.set(-(ground(x+2,z)-ground(x-2,z))/4,1,-(ground(x,z+2)-ground(x,z-2))/4).normalize();vz.crossVectors(vx,up1).normalize();up1.crossVectors(vz,vx);M4.makeBasis(vx,up1,vz);raupe.quaternion.setFromRotationMatrix(M4);raupe.position.set(x,y+.05,z);
  for(let i=0;i<9;i++){const a=clk3*.16+i*.7+Math.sin(clk3*.1+i),R=26+i*5+Math.sin(clk3*.23+i*2)*9;M4.compose(vx.set(cp.x-40*Math.sign(cp.x-5)+Math.cos(a)*R,Math.max(cp.y+14+i*1.8,ground(cp.x,cp.z)+22),-46+Math.sin(a)*R),QU.setFromEuler(EU.set(0,-a,.35)),vz.set(.8,Math.sin(clk3*9+i*3)*(.5+.5*Math.sin(clk3*.7+i))*1.6,.8));dohlen.setMatrixAt(i,M4)}dohlen.instanceMatrix.needsUpdate=true;dohlen.visible=S.wind<48;dunstBild(cp,dt)}

/* ── Schilder und Anzeigen ── */
function tafel(w,h,px,mal,glow){const k=document.createElement('canvas');k.width=px;k.height=Math.round(px*h/w);const g=k.getContext('2d'),t=new THREE.CanvasTexture(k);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const tu=()=>{mal(g,k.width,k.height);t.needsUpdate=true};tu();document.fonts?.load?.('800 40px "Sofia Sans Condensed"').then(tu,()=>{});
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.5});if(glow){m.emissive.setRGB(1,1,1);m.emissiveMap=t;m.emissiveIntensity=glow}return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)}
const SF='"Sofia Sans Condensed","Arial Narrow",sans-serif';
function schild(txt,w,h,bg,fg,fs,glow){return tafel(w,h,1024,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=`800 ${fs}px ${SF}`;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H*.54)},glow)}
/* Panoramatafel mit Pisten */
const panorama=(w,h,name)=>tafel(w,h,768,(g,W,H)=>{const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'#3f86c9');v.addColorStop(.5,'#cfe6f4');g.fillStyle=v;g.fillRect(0,0,W,H);for(let e=0;e<3;e++){g.fillStyle=['#b9cde0','#dbe7f1','#fff'][e];g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,H*(.3+e*.16)-(fbm(x/90+e*9,e)-.5)*H*.55*(1-e*.2));g.lineTo(W,H);g.fill()}for(let i=0;i<150;i++){g.fillStyle='#35614e';const x=hash(i,51)*W,y=H*(.72+hash(i,52)*.26);g.beginPath();g.moveTo(x,y-11);g.lineTo(x+4,y);g.lineTo(x-4,y);g.fill()}['#c9211f','#1660b8','#22292d'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=5;g.beginPath();for(let j=0;j<=20;j++)g.lineTo(W*(.3+i*.2)+Math.sin(j*.7+i)*22,H*(.4+j*.027));g.stroke()});g.fillStyle='#22292d';g.fillRect(0,0,W,H*.14);g.fillStyle='#fff';g.font=`800 ${H*.1|0}px ${SF}`;g.textBaseline='middle';g.fillText(name,14,H*.075)});

/* ── Leute ── */
const inst=(g,m,n,sh)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!sh;o.receiveShadow=!!sh;o.count=0;scene.add(o);return o};
const ig=f=>{const b=Bau();f(b);return b.geo()},cc={},colr=c=>cc[c]||(cc[c]=new THREE.Color(c));
const LEUT={
  jacke:()=>ig(b=>{const g=new THREE.LatheGeometry([[.17,.76],[.225,.8],[.215,1.0],[.232,1.2],[.225,1.34],[.15,1.44],[.075,1.49]].map(p=>new THREE.Vector2(...p)),PC?20:11);g.scale(1,1,.74);g.computeVertexNormals();b.add(g,'#ffffff');const s=new THREE.CylinderGeometry(.226,.219,.09,11,1,true);s.scale(1.02,1,.76);b.add(s,'#8a8a8a',0,1.06,0);b.cyl('#dddddd',.095,.11,.09,0,1.47,0,0,0,0,9);if(PC){const k=new THREE.SphereGeometry(.13,14,8);k.scale(1,.62,.7);b.add(k,'#d2d2d2',0,1.43,-.11);b.box('#6a6a6a',.012,.52,.012,0,1.14,.168);for(const q of[-1,1]){b.add(new THREE.SphereGeometry(.082,10,8),'#ffffff',q*.232,1.36,0);b.add(new THREE.SphereGeometry(.066,8,6),'#ececec',q*.292,1.075,.03);b.rund('#c4c4c4',.1,.018,.02,q*.1,.93,.158,.006)}}
    for(const q of[-1,1]){b.cyl('#ffffff',.075,.066,.34,q*.262,1.22,.01,.1,0,q*.17,PC?12:7);b.cyl('#e4e4e4',.066,.055,.3,q*.292,.95,.07,-.35,0,q*.05,PC?12:7)}}),
  beine:()=>ig(b=>{for(const q of[-1,1]){b.cyl('#ffffff',.1,.082,.42,q*.1,.65,0,0,0,0,PC?12:7);b.cyl('#eeeeee',.082,.088,.32,q*.1,.31,0,0,0,0,PC?12:7);b.rund('#4d4d4d',.155,.2,.31,q*.1,.1,.05,.05)}}),
  kopf:()=>ig(b=>{b.st('x').add(new THREE.SphereGeometry(.118,PC?18:10,PC?14:8),'#e2ab86',0,1.585,.015);b.cyl('#22282d',.137,.137,.062,0,1.61,.012,0,0,0,12);b.rund('#1c2126',.2,.09,.06,0,1.61,.118,.028);b.st('lack').rund('#e58a2c',.17,.062,.03,0,1.61,.142,.014);b.st('x');for(const q of[-1,1])b.add(new THREE.SphereGeometry(.056,6,5),'#20262b',q*.292,.79,.125)}),
  helm:()=>ig(b=>{b.st('lack').add(new THREE.SphereGeometry(.152,PC?22:12,PC?12:7,0,7,0,1.62),'#ffffff',0,1.62,-.012);b.cyl('#c8c8c8',.155,.157,.03,0,1.622,-.012,0,0,0,12);b.box('#777777',.03,.02,.2,0,1.768,-.02)}),
  ski:w=>ig(b=>{for(const q of[-w,w]){b.st('lack').box('#ffffff',.082,1.5,.022,q,.8,q>0?.02:0);b.box('#ffffff',.074,.17,.02,q,1.62,(q>0?.02:0)+.028,.34);b.box('#ffffff',.05,.09,.02,q,1.735,(q>0?.02:0)+.075,.6);b.st('x').box('#33383d',.07,.3,.06,q,.78,(q>0?.02:0)+.035)}})};
/* Beine laufen: ga = Schrittphase, 0 steht */
const gehmat=()=>{const m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});m.onBeforeCompile=s=>{s.vertexShader='attribute float ga;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;if(ga>0.){float w=sin(ga)*.5*sign(position.x),y=.84-position.y;transformed.y=.84-y*cos(w);transformed.z+=y*sin(w);}')};return m};
/* weiche Schneeflocke */
const FLOCKE=(()=>{const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d'),r=g.createRadialGradient(16,16,1,16,16,15);r.addColorStop(0,'#fff');r.addColorStop(.5,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(k)})();
/* Mantel um ein Rechteck mit runden Ecken: Zeilen [y,Einzug]; Türlücken bei |x|<tx auf beiden Längsseiten */
function mantel(rows,hx,hz,r,tx,deckel){const Q=[],q=(x,z,l)=>Q.push([x,z,l]),n=6;for(let k=0;k<4;k++){const sx=k===0||k===3?1:-1,sz=k<2?1:-1,a0=k*Math.PI/2;for(let i=0;i<=n;i++){const a=a0+i/n*Math.PI/2;q(sx*(hx-r)+Math.cos(a)*r,sz*(hz-r)+Math.sin(a)*r)}if(k%2===0&&tx){const s=sz;q(s*tx,s*hz,1);q(-s*tx,s*hz)}}
  const P=[],I=[],m=Q.length;for(const[y,e]of rows)for(const[x,z]of Q){const u=hx-e,w=hz-e;P.push(x/hx*u,y,z/hz*w)}for(let j=0;j<rows.length-1;j++)for(let i=0;i<m;i++){if(Q[i][2])continue;const a=j*m+i,b=j*m+(i+1)%m;I.push(a,a+m,b,b,a+m,b+m)}
  if(deckel){const k=rows.length-1,c=P.length/3;P.push(0,rows[k][0]+.02,0);for(let i=0;i<m;i++)I.push(k*m+i,c,k*m+(i+1)%m)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
kt.needsUpdate=true;
bildWahl();
