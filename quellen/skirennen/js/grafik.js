'use strict';
/* ───── Zeichner, Licht, Himmel, Werkstoffe, Nachbearbeitung ───── */
const $=i=>document.getElementById(i),T3=THREE,cv=$('gl');let R3;
try{R3=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){$('lade').innerHTML='<b>Kein WebGL 2</b><p>Dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome, Edge oder die Claude-App aktualisieren.</p>';throw e}
const V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),C3=(...a)=>new T3.Color(...a);
const FEIN=matchMedia('(hover:hover) and (pointer:fine)').matches;
const opt={fassung:FEIN?'pc':'tablet',gr:-1,wetter:0,kam:0,ton:1,linie:0,geist:1,auto:FEIN?0:1,umkehr:0,gegner:1};
try{Object.assign(opt,JSON.parse(localStorage.getItem('schussfahrt-opt')||'{}'))}catch{}
const sichern=()=>{try{localStorage.setItem('schussfahrt-opt',JSON.stringify(opt))}catch{}};
// Stufe 0 Sparsam, 1 Tablet, 2 PC
const stufe=()=>opt.gr>=0?opt.gr:opt.fassung==='pc'?2:1;
const Q=()=>({pr:[1,1.4,1.75][stufe()],sch:[1024,2048,4096][stufe()],schR:[42,62,105][stufe()],zelle:[3,2.4,1.5][stufe()],baum:[.4,.65,1][stufe()],nah:[36,60,100][stufe()],leute:[.35,.6,1][stufe()],msaa:[0,2,4][stufe()]});
R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFShadowMap;R3.toneMapping=T3.NoToneMapping;R3.info.autoReset=false;
const szene=new T3.Scene(),kam=new T3.PerspectiveCamera(58,1.6,.3,16000);
const sonne=new T3.DirectionalLight(0xffffff,3),himl=new T3.HemisphereLight(0xffffff,0xffffff,.4);sonne.castShadow=true;szene.add(sonne,sonne.target,himl);
const U={hz:{value:C3()},hs:{value:C3()},fd:{value:.0001},tal:{value:0},sD:{value:V3(0,1,0)},ti:{value:0},nah:{value:90},schR:{value:90},wg:{value:2000},felsF:{value:C3(.4,.38,.36)},lip:{value:new Float32Array(16).fill(-1e4)},ziel:{value:-1e4},s0:{value:-1e4},spark:{value:1},tN:{value:null},matt:{value:0}};
const VKOPF='varying vec3 vW;varying vec3 vNw;\n',FKOPF='varying vec3 vW;varying vec3 vNw;uniform vec3 hz,hs,sD;uniform float fd,tal,ti;\nfloat hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n';
const DUNST=`{float e=length(vW-cameraPosition);vec3 vd=(vW-cameraPosition)/max(e,.001);float hf=exp(-max(0.,(vW.y+cameraPosition.y)*.5-tal)/1100.);float f=1.-exp(-pow(e*fd*(.35+.65*hf),1.12));vec3 fc=mix(hz,hs,pow(max(dot(vd,sD),0.),5.)*.75);gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f);}`;
/* Werkstoff mit gemeinsamem Dunst. vk/fk: Köpfe, vb: nach begin_vertex, pv: ersetzt project_vertex, vn: ersetzt normal_vertex, col: Farbe, nor: Normale, rgh: Rauheit, em: Leuchten */
function werk(o={}){const{vk='',fk='',vb='',pv='',vn='',col='',nor='',rgh='',em='',lam=0,...m}=o,M=new(lam?T3.MeshLambertMaterial:T3.MeshStandardMaterial)({...(lam?{}:{roughness:.8,metalness:0}),...m});
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VKOPF+vk).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vb).replace('#include <normal_vertex>',vn||'#include <normal_vertex>')
    .replace('#include <project_vertex>',pv||`#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vW=(modelMatrix*q).xyz;vNw=normalize(mat3(modelMatrix)*nn);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FKOPF+fk).replace('#include <map_fragment>','#include <map_fragment>\n'+col).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+nor).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rgh).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+em).replace('#include <tonemapping_fragment>',DUNST)};
  M.customProgramCacheKey=()=>[lam,vk,fk,vb,pv,vn,col,nor,rgh,em].join('|');return M}

/* ───── Kachelbare Rauschtextur: Normale in rg, Feinkorn b, Höhe a ───── */
{const n=512,H=new Float32Array(n*n),r=zufall(5),L=[8,16,32,64,128].map(p=>({p,t:Float32Array.from({length:p*p},()=>r()*2-1)}));
 const no=(o,x,y)=>{x*=o.p;y*=o.p;const i=x|0,j=y|0;let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const p=o.p,t=o.t,a=t[j%p*p+i%p],b=t[j%p*p+(i+1)%p],c=t[(j+1)%p*p+i%p],d=t[(j+1)%p*p+(i+1)%p];return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=.5,s=0;for(const o of L){s+=a*no(o,x/n,y/n);a*=.52}H[y*n+x]=s}
 const D=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],dy=H[(y+1)%n*n+x]-H[(y+n-1)%n*n+x];D[i*4]=kl(128-dx*900,0,255);D[i*4+1]=kl(128-dy*900,0,255);D[i*4+2]=r()*255;D[i*4+3]=kl(128+H[i]*150,0,255)}
 const t=new T3.DataTexture(D,n,n,T3.RGBAFormat);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;U.tN.value=t}

/* ───── Himmel ───── */
const HU={sD:U.sD,ob:{value:C3()},un:{value:C3()},so:{value:C3()},wf:{value:C3()},wo:{value:.4},ti:U.ti};
const himmel=new T3.Mesh(new T3.SphereGeometry(1,40,24),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:HU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 sD,ob,un,so,wf;uniform float wo,ti;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.,9.);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,sD),0.);vec3 k=mix(un,ob,1.-exp(-y*3.4));k+=so*(pow(m,1400.)*45.+pow(m,90.)*.5+pow(m,9.)*.16)*(1.-wo*.75);
if(v.y>0.){vec2 c=v.xz/(v.y+.13)*vec2(1.,1.35);c.x+=ti*.0025;float w=fb(c*.75+3.);float f=fb(c*1.5+w*1.7),a=smoothstep(1.02-wo*.85,1.35-wo*.6,f+w*.35),l=fb((c+sD.xz*.16)*1.5+w*1.7);vec3 q=wf*mix(1.1,.62,clamp((l-f)*2.2+.45,0.,1.))*(1.+pow(m,7.)*.9);k=mix(k,q,a*smoothstep(0.,.18,y)*.9);}
gl_FragColor=vec4(k,1.);}`}));himmel.frustumCulled=false;himmel.renderOrder=-5;szene.add(himmel);
const pmrem=new T3.PMREMGenerator(R3);let umg=null;
const WETTER=['Sonnig','Bewölkt','Schneefall','Abendlicht'];let belicht=1;
function setzeWetter(w,D){let d=V3(...D.sonne).normalize();
  const s=[{c:[1,.93,.80],i:3.9,ob:[.07,.22,.62],un:[.50,.68,.92],h:.12,wo:.42,fd:.000075,b:.93,wf:[1.1,1.12,1.16],e:.54},
   {c:[.95,.97,1],i:.75,ob:[.42,.47,.55],un:[.66,.71,.78],h:.35,wo:1.15,fd:.00017,b:.92,wf:[.7,.73,.78],e:.95},
   {c:[.92,.95,1],i:.42,ob:[.50,.54,.60],un:[.66,.70,.76],h:.35,wo:1.3,fd:.0016,b:1.05,wf:[.62,.65,.70],e:.95},
   {c:[1,.60,.32],i:3.1,ob:[.10,.17,.42],un:[.95,.58,.42],h:.14,wo:.5,fd:.00011,b:1.12,wf:[1.15,.74,.60],e:.62,t:.2}][w];
  if(s.t){d.y=s.t;d.normalize()}U.sD.value.copy(d);sonne.color.setRGB(...s.c);sonne.intensity=s.i;HU.ob.value.setRGB(...s.ob);HU.un.value.setRGB(...s.un);HU.so.value.setRGB(...s.c);HU.wf.value.setRGB(...s.wf);HU.wo.value=s.wo;
  U.hz.value.setRGB(...s.un).lerp(C3().setRGB(...s.ob),.18);U.hs.value.setRGB(...s.un).lerp(C3().setRGB(...s.c),.55);U.fd.value=s.fd;U.spark.value=w===0||w===3?1:0;U.matt.value=w===1||w===2?1:0;himl.color.setRGB(...s.un);himl.groundColor.setRGB(...s.un).multiplyScalar(.7);himl.intensity=s.h;belicht=s.b;
  const e=new T3.Scene(),h=himmel.clone();e.add(h);const bo=C3().setRGB(...s.un).multiplyScalar(.42).add(C3().setRGB(...s.c).multiplyScalar(s.i*.09));e.add(new T3.Mesh(new T3.SphereGeometry(50,20,10,0,7,Math.PI/2+.03,2),new T3.MeshBasicMaterial({color:bo,side:T3.BackSide})));
  umg?.dispose();umg=pmrem.fromScene(e,.012,.1,200);szene.environment=umg.texture;szene.environmentIntensity=s.e}

/* ───── Bildaufbau: HDR-Bild, Überstrahlung, Tempo-Unschärfe, Farbkurve ───── */
const NB={},voll=new T3.Mesh(new T3.BufferGeometry().setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),null),okam=new T3.OrthographicCamera(-1,1,1,-1,0,1);voll.frustumCulled=false;
const pass=(f,u)=>new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;'+f});
const PH=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(a,q+d*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(10.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.45,3.,l),1.);}',{a:{value:null},d:{value:new T3.Vector2()}});
const PB=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,q).rgb*.227;c+=(texture2D(a,q+d*1.385).rgb+texture2D(a,q-d*1.385).rgb)*.316;c+=(texture2D(a,q+d*3.231).rgb+texture2D(a,q-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},d:{value:new T3.Vector2()}});
const PE=pass(`uniform sampler2D a,b,c;uniform float bl,ti,be,rb,sat;uniform vec2 mp;
void main(){vec2 r=q-mp;float w=smoothstep(.22,.85,length(r*vec2(1.25,1.)))*rb;vec3 k=texture2D(a,q).rgb;if(w>.002){float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=1;i<9;i++)k+=min(texture2D(a,q-r*w*(float(i)-j)/8.).rgb,vec3(6.));k/=9.;}
k+=(texture2D(b,q).rgb*.35+texture2D(c,q).rgb*.5)*bl;k*=be;k=max(k,0.);k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=clamp(k,0.,1.);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,sat);k=mix(k*12.92,1.055*pow(max(k,1e-5),vec3(1./2.4))-.055,step(.0031308,k));
vec2 v=q-.5;k*=1.-dot(v,v)*.3;k+=(fract(sin(dot(gl_FragCoord.xy+ti,vec2(12.98,78.23)))*43758.5)-.5)*.01;gl_FragColor=vec4(k,1.);}`,{a:{value:null},b:{value:null},c:{value:null},bl:{value:.6},ti:{value:0},be:{value:1},rb:{value:0},sat:{value:1.14},mp:{value:new T3.Vector2(.5,.5)}});
function ziele(w,h,ms){if(NB.w===w&&NB.h===h&&NB.ms===ms)return;for(const k of['s','b1','b2','c1','c2'])NB[k]?.dispose();Object.assign(NB,{w,h,ms});const o={type:T3.HalfFloatType,depthBuffer:false,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter},z=n=>new T3.WebGLRenderTarget(Math.max(1,w/n|0),Math.max(1,h/n|0),o);NB.s=new T3.WebGLRenderTarget(w,h,{type:T3.HalfFloatType,samples:ms,depthBuffer:true});NB.b1=z(4);NB.b2=z(4);NB.c1=z(16);NB.c2=z(16)}
function schirm(m,z){voll.material=m;R3.setRenderTarget(z);R3.render(voll,okam)}
let bw=0,bh=0;
function bild(tempo=0){const q=Q(),W=innerWidth,H=innerHeight,pr=Math.min(devicePixelRatio,q.pr);if(W!==bw||H!==bh||R3.getPixelRatio()!==pr){bw=W;bh=H;R3.setPixelRatio(pr);R3.setSize(W,H,false)}
  const w=Math.max(2,W*pr|0),h=Math.max(2,H*pr|0);kam.aspect=W/H;kam.updateProjectionMatrix();ziele(w,h,q.msaa);R3.info.reset();R3.setRenderTarget(NB.s);R3.render(szene,kam);
  const st=stufe(),bl=(a,b,x,y)=>{PB.uniforms.a.value=a.texture;PB.uniforms.d.value.set(x/a.width,y/a.height);schirm(PB,b)};
  if(st){PH.uniforms.a.value=NB.s.texture;PH.uniforms.d.value.set(1/w,1/h);schirm(PH,NB.b1);bl(NB.b1,NB.b2,1,0);bl(NB.b2,NB.b1,0,1);bl(NB.b1,NB.c1,1.4,0);bl(NB.c1,NB.c2,0,1.2);bl(NB.c2,NB.c1,1,0);bl(NB.c1,NB.c2,0,1)}
  const E=PE.uniforms;E.a.value=NB.s.texture;E.b.value=NB.b1.texture;E.c.value=NB.c2.texture;E.bl.value=st?.6:0;E.ti.value=U.ti.value%61;E.be.value=belicht;E.rb.value=st?tempo:0;schirm(PE,null)}
/* Schattenkarte folgt der Kamera in festen Rasterschritten, damit die Kanten nicht flimmern */
function schatten(x,y,z,vx,vz){const q=Q(),r=q.schR,g=q.sch,S=sonne.shadow;U.schR.value=r;if(S.mapSize.x!==g){S.mapSize.set(g,g);S.map?.dispose();S.map=null}const c=S.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=900;c.updateProjectionMatrix();S.bias=-.0004;S.normalBias=.06;S.radius=1.5;
  const k=r*2/g*8,X=Math.round((x+vx*r*.75)/k)*k,Z=Math.round((z+vz*r*.75)/k)*k;sonne.target.position.set(X,Math.round((y-vz*0)/2)*2,Z);sonne.position.copy(U.sD.value).multiplyScalar(420).add(sonne.target.position);sonne.target.updateMatrixWorld()}

/* ───── Baukasten: Flächen mit Eckfarben in einem Netz ───── */
class Bau{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.f=[1,1,1];this.r(0,0,0,0)}
 col(h){const c=C3(h);this.f=[c.r,c.g,c.b];return this}
 r(x,y,z,a){this.o=[x,y,z,Math.cos(a),Math.sin(a)];return this} // Rahmen, a im Uhrzeigersinn von oben, Blick −z
 w(x,y,z){const o=this.o;return[o[0]+x*o[3]-z*o[4],o[1]+y,o[2]+x*o[4]+z*o[3]]}
 t(a,b,c,ua=[0,0],ub=[1,0],uc=[1,1]){const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),m=Math.hypot(x,y,z)||1;for(const q of[a,b,c]){this.p.push(...q);this.n.push(x/m,y/m,z/m);this.c.push(...this.f)}this.u.push(...ua,...ub,...uc);return this}
 q(a,b,c,d,u=[0,0,1,1]){return this.t(a,b,c,[u[0],u[1]],[u[2],u[1]],[u[2],u[3]]).t(a,c,d,[u[0],u[1]],[u[2],u[3]],[u[0],u[3]])}
 k(x0,x1,y0,y1,z0,z1){const w=(x,y,z)=>this.w(x,y,z);this.q(w(x0,y0,z1),w(x1,y0,z1),w(x1,y1,z1),w(x0,y1,z1));this.q(w(x1,y0,z0),w(x0,y0,z0),w(x0,y1,z0),w(x1,y1,z0));this.q(w(x1,y0,z1),w(x1,y0,z0),w(x1,y1,z0),w(x1,y1,z1));this.q(w(x0,y0,z0),w(x0,y0,z1),w(x0,y1,z1),w(x0,y1,z0));this.q(w(x0,y1,z1),w(x1,y1,z1),w(x1,y1,z0),w(x0,y1,z0));this.q(w(x0,y0,z0),w(x1,y0,z0),w(x1,y0,z1),w(x0,y0,z1));return this}
 s(a,b,ra,rb=ra,n=6){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1;d.forEach((v,i)=>d[i]=v/L);let x=Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]];const m=Math.hypot(...x);x=x.map(v=>v/m);const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],e=(w,P,r)=>[0,1,2].map(i=>P[i]+(x[i]*Math.cos(w)+y[i]*Math.sin(w))*r);
  for(let i=0;i<n;i++){const v=i/n*6.2832,w=(i+1)/n*6.2832;this.q(e(v,a,ra),e(w,a,ra),e(w,b,rb),e(v,b,rb))}return this}
 geo(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('color',new T3.BufferAttribute(new Float32Array(this.c),3));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(this.u),2));return g}
 netz(m,sch=true){const g=new T3.Mesh(this.geo(),m);g.castShadow=sch;g.receiveShadow=true;g.matrixAutoUpdate=false;return g}}
const leinwand=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;Object.assign(t,o);return t};
