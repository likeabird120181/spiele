'use strict';
/* ───── Zeichner, Licht, Werkstoffe, Himmel, Nachbearbeitung ───── */
const T3=THREE,cv=$('gl');let R3;
try{R3=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){document.body.innerHTML='<h1>Kein WebGL 2</h1><p>Dieses Gerät oder dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome oder die Claude-App aktualisieren.</p>';throw e}
const opt={gr:0,li:0,ri:0,von:0,wet:0,and:1,ton:true,ans:true,pzb:true,sifa:false,lang:false,lack:0,pcg:0,stoer:true};
try{Object.assign(opt,JSON.parse(localStorage.getItem('sbahn-opt')||'{}'))}catch{}
if(!opt.pcg&&matchMedia('(hover:hover) and (pointer:fine)').matches){const g=R3.getContext(),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));if(!/swiftshader|llvmpipe|lavapipe|software|basic render/i.test(n)){if(!opt.gr)opt.gr=2;opt.pcg=1}}
let pcAus=false;const stufe=()=>opt.gr===1?0:opt.gr===2&&!pcAus?2:1; // 0 Sparsam, 1 Hoch (Tablet), 2 PC
R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFShadowMap;R3.shadowMap.autoUpdate=false;R3.info.autoReset=false;
const szene=new T3.Scene(),kam=new T3.PerspectiveCamera(58,1.5,.25,9000),welt=new T3.Group();szene.add(welt);
const sonne=new T3.DirectionalLight(0xffffff,3),himl=new T3.HemisphereLight(0xffffff,0x888888,1);sonne.castShadow=true;szene.add(sonne,sonne.target,himl);
const V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),C3=(r,g,b)=>new T3.Color(r,g,b),LN=12,TN=22;
/* Gemeinsame Werte aller Werkstoffe. tP: Mittellinie des nächsten Tunnels, w = Innenanteil. lP: nächste Lampen */
const U={uS:{value:0},uR:{value:0},uNa:{value:0},uZ:{value:0},hz:{value:C3(.7,.78,.88)},hs:{value:C3(1,.9,.7)},fd:{value:.00035},sD:{value:V3(0,1,0)},tN:{value:0},tP:{value:Array.from({length:TN},()=>new T3.Vector4())},tL:{value:C3(.62,.6,.54)},
 hP:{value:V3()},hD:{value:V3(0,0,-1)},hI:{value:0},lN:{value:0},lP:{value:Array.from({length:LN},()=>new T3.Vector4())},lF:{value:C3(1,.86,.62)}};
const VK=`varying vec3 vW;varying float vI;varying float vNy;uniform int tN;uniform vec4 tP[${TN}];
float innen(vec3 p){float m=0.;for(int i=0;i<${TN-1};i++){if(i>=tN-1)break;vec3 a=tP[i].xyz,b=tP[i+1].xyz-a;float t=clamp(dot(p.xz-a.xz,b.xz)/dot(b.xz,b.xz),0.,1.);vec3 q=a+b*t;float d=length(p.xz-q.xz);if(d<13.5&&p.y>q.y-3.&&p.y<q.y+8.2)m=max(m,mix(tP[i].w,tP[i+1].w,t));}return m;}`;
const FK=`varying vec3 vW;varying float vI;varying float vNy;uniform float uS,uR,uNa,fd,hI,uZ;uniform vec3 hz,hs,sD,tL,hP,hD,lF;uniform int lN;uniform vec4 lP[${LN}];
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
const alleMat=[],nachtMat=[];
/* o.boden: Gelände mit Feinstruktur · o.glas: Fenster mit Nachtlicht · o.sn: Schneeannahme 0..1 · o.wind: Laub bewegt sich */
function werk(o={}){const{sn=1,boden,wind,nacht,vx='',vb='',vc='',fx='',col='',...m}=o,M=new T3.MeshStandardMaterial({roughness:.85,metalness:0,vertexColors:true,side:T3.DoubleSide,...m});
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,U,boden?{dG:{value:TX.gras},dF:{value:TX.fels}}:{});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VK+vx).replace('#include <project_vertex>',`${wind?`{vec3 q=vec3(0.);
#ifdef USE_INSTANCING
q=instanceMatrix[3].xyz;
#endif
transformed.xz+=sin(uZ*1.3+q.x*.7+transformed.y*.6+transformed.x)*.018*max(transformed.y-1.5,0.)*vec2(1.,.6);}`:''}
#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
#endif
vW=(modelMatrix*q).xyz;vNy=normalize(mat3(modelMatrix)*n).y;vI=tN>1?innen(vW):0.;}`);
    if(vb)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vb);if(vc)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n'+vc);
    if(wind)s.vertexShader=s.vertexShader.replace('uniform int tN','uniform float uZ;uniform int tN');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FK+(boden?'uniform sampler2D dG,dF;':'')).replace('#include <map_fragment>','#include <map_fragment>\n'+col)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
${boden?`{vec3 g1=texture2D(dG,vW.xz*.23).rgb,g2=texture2D(dG,vW.xz*.031).rgb;float dd=length(vViewPosition);float far=smoothstep(30.,220.,dd);
vec3 D=mix(g1,vec3(.5),far*.75)*2.*(g2*.9+.55);float gr=step(diffuseColor.b*1.12,diffuseColor.g);diffuseColor.rgb*=mix(vec3(dot(D,vec3(.333))*.35+.65),D,gr);
float st=smoothstep(.80,.62,vNy+(g2.g-.5)*.25);vec3 F=mix(texture2D(dF,vec2((vW.x+vW.z)*.09,vW.y*.11)).rgb,texture2D(dF,vec2((vW.x-vW.z)*.0043,vW.y*.0061)).rgb*(.75+vn(vW.xz*.03)*.5),smoothstep(60.,500.,dd));diffuseColor.rgb=mix(diffuseColor.rgb,F*vec3(.62,.6,.56),st*felsA());}`:''}
{float up=smoothstep(.35,.8,abs(vNy))*(1.-vI);${sn?`float sd=uS*up*${(+sn).toFixed(2)};if(sd>0.){sd*=smoothstep(.12,.5,vn(vW.xz*.6)*.5+vn(vW.xz*3.1)*.3+.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),sd);roughnessFactor=mix(roughnessFactor,.9,sd);}`:''}
if(uR>0.){float pf=smoothstep(.45,.75,vn(vW.xz*.35)+vn(vW.xz*1.7)*.25)*up;diffuseColor.rgb*=1.-uR*(.28+.12*pf)*(1.-vI);roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.65,.08,pf*step(.9,vNy)),uR*(1.-vI)*${boden?'.35':'1.'});}}`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float au=1.-vI;reflectedLight.directDiffuse*=au;reflectedLight.directSpecular*=au;vec3 bd=BRDF_Lambert(diffuseColor.rgb*(1.-metalnessFactor*.7));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,bd*tL*(2.6+.5*vNy),vI);reflectedLight.indirectSpecular*=mix(1.,.3,vI);
vec3 P=-vViewPosition;if(hI>0.){vec3 r=P-hP;float e=length(r)+.01;r/=e;float a=dot(r,hD),k=hI*(smoothstep(.6,.99,a)*.3+smoothstep(.9,.998,a)*.7)*60./(26.+e*e*.05);reflectedLight.directDiffuse+=bd*vec3(1.,.95,.84)*k*max(.2,dot(normal,-r))*3.;reflectedLight.directSpecular+=vec3(1.,.95,.84)*k*pow(max(dot(normal,-r),0.),24.)*(1.-roughnessFactor)*.5;}
for(int i=0;i<${LN};i++){if(i>=lN)break;vec3 r=lP[i].xyz-P;float d2=dot(r,r);if(d2<700.){r*=inversesqrt(d2);reflectedLight.directDiffuse+=bd*lF*lP[i].w*(1.-d2/700.)*(1.-d2/700.)/(1.+d2*.045)*(.25+.75*max(dot(normal,r),0.))*4.;}}}`)
    .replace('#include <tonemapping_fragment>',`{float e=length(vViewPosition);float f=1.-exp(-pow(e*fd,1.4));vec3 vd=normalize(vW-cameraPosition);vec3 fc=mix(hz,hs,pow(max(dot(vd,sD),0.),6.)*.7);gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,f*(1.-vI));}
#include <tonemapping_fragment>`)+'';
    if(boden){s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vgl;float felsA(){return smoothstep(26.,60.,vW.y)*.9+.1;}\nvoid main() {if(abs(vgl.x)<vgl.y&&vgl.z>-1.15&&vgl.z<8.4)discard;');s.vertexShader=s.vertexShader.replace('void main() {','attribute vec3 gl;varying vec3 vgl;\nvoid main() {vgl=gl;')}if(fx)s.fragmentShader=fx(s.fragmentShader);M.sh=s};
  M.customProgramCacheKey=()=>[boden,wind,sn,vx,vb,vc,col,fx].join('|');if(nacht)nachtMat.push([M,nacht]);alleMat.push(M);return M}

/* ───── Himmel ───── */
const HU={sD:U.sD,ob:{value:C3(.2,.42,.8)},un:{value:C3(.7,.8,.9)},so:{value:C3(1,.95,.85)},wo:{value:.45},na:{value:0},ti:{value:0},wf:{value:C3(1,1,1)}};
const himmel=new T3.Mesh(new T3.SphereGeometry(1,32,20),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,depthTest:true,uniforms:HU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 sD,ob,un,so,wf;uniform float wo,na,ti;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,sD),0.);vec3 k=mix(un,ob,1.-exp(-y*3.2));k+=so*(pow(m,900.)*30.*(1.-na)+pow(m,60.)*.35+pow(m,8.)*.18)*(1.-wo*.6);
if(na>.5){k+=step(.9985,h(floor(v.xz/(v.y+.3)*220.)))*.5*smoothstep(.05,.3,y);k+=vec3(.9,.93,1.)*smoothstep(.9993,.9996,m)*2.;}
if(v.y>0.){vec2 c=v.xz/(v.y+.09)*1.1+vec2(ti*.004,0.);float f=fb(c*1.1+fb(c*.7)*.8),a=smoothstep(1.-wo*.92,1.22-wo*.72,f+.22),l=fb(c*1.1+sD.xz*.12+fb(c*.7)*.8);vec3 w=wf*mix(1.05,.55,clamp((l-.3)*1.6,0.,1.))*(1.+pow(m,6.)*.5);k=mix(k,w,a*smoothstep(0.,.14,y)*.93);}
gl_FragColor=vec4(k,1.);}`}));himmel.frustumCulled=false;himmel.renderOrder=-5;szene.add(himmel);
const pmrem=new T3.PMREMGenerator(R3);let umg=null;
const WET=['Tag','Abend','Nacht','Regen','Winter'];
function wetter(w){const s=[ // Sonnenrichtung, Sonnenfarbe und -stärke, Himmel oben, unten, Umgebungslicht, Wolken, Dunst, Belichtung
  {d:[-.45,.62,.55],c:[1,.93,.8],i:3.6,ob:[.13,.33,.75],un:[.62,.76,.92],h:.55,wo:.42,fd:.00026,b:1,wf:[1.15,1.15,1.18]},
  {d:[-.8,.17,.42],c:[1,.58,.28],i:3.4,ob:[.17,.27,.55],un:[1.0,.62,.38],h:.5,wo:.42,fd:.00034,b:1.08,wf:[1.2,.78,.6]},
  {d:[.4,.55,.5],c:[.5,.65,1],i:.28,ob:[.006,.012,.035],un:[.035,.05,.09],h:.16,wo:.35,fd:.00045,b:1.35,wf:[.03,.036,.055],na:1},
  {d:[-.3,.8,.4],c:[.9,.95,1],i:.5,ob:[.3,.35,.42],un:[.52,.57,.62],h:.95,wo:1.05,fd:.0009,b:1.05,wf:[.5,.54,.6],r:1},
  {d:[-.6,.3,.5],c:[1,.86,.7],i:2.2,ob:[.32,.46,.7],un:[.8,.85,.92],h:.75,wo:.62,fd:.0006,b:.92,wf:[.95,.96,1],s:1}][w];
  U.sD.value.set(...s.d).normalize();sonne.color.setRGB(...s.c);sonne.intensity=s.i;sonne.i0=s.i;HU.ob.value.setRGB(...s.ob);HU.un.value.setRGB(...s.un);HU.so.value.setRGB(...s.c);HU.wo.value=s.wo;HU.na.value=s.na||0;HU.wf.value.setRGB(...s.wf);himl.color.setRGB(...s.un).lerp(C3(...s.ob),.3);himl.groundColor.setRGB(.3,.29,.24).multiplyScalar(s.na?.1:1);if(s.s)himl.groundColor.setRGB(.6,.63,.7);himl.intensity=s.h;
  U.hz.value.setRGB(...s.un);U.hs.value.setRGB(...s.un).lerp(C3(...s.c),.5);U.fd.value=s.fd;U.uS.value=s.s||0;U.uR.value=s.r||0;U.uNa.value=s.na?1:w===1?.55:w===3?.4:0;NB.b=s.b;
  for(const[m,k]of nachtMat)m.emissiveIntensity=k*(s.na?1:w===1?.75:w>2?.4:.12);
  const e=new T3.Scene(),h=himmel.clone();e.add(h);const g=new T3.Mesh(new T3.SphereGeometry(50,16,8,0,7,Math.PI/2+.02,2),new T3.MeshBasicMaterial({color:himl.groundColor.clone().multiplyScalar(s.na?1:.9),side:T3.BackSide}));e.add(g);h.material=himmel.material;umg?.dispose();umg=pmrem.fromScene(e,.01,.1,200);szene.environment=umg.texture;szene.environmentIntensity=s.na?.9:.5;nachtW=U.uNa.value;SM.an=s.i>.4}
let nachtW=0;const SM={an:true};

/* ───── Bildaufbau: Szene in HDR, Umgebungsschatten (PC), Überstrahlung, Farbkurve ───── */
const NB={b:1,z:null},voll=new T3.Mesh(new T3.BufferGeometry().setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),null),okam=new T3.OrthographicCamera(-1,1,1,-1,0,1);voll.frustumCulled=false;
const pass=(f,u)=>new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;'+f});
const PH=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(a,q+d*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.0,2.4,l),1.);}',{a:{value:null},d:{value:new T3.Vector2()}});
const PBl=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,q).rgb*.227;c+=(texture2D(a,q+d*1.385).rgb+texture2D(a,q-d*1.385).rgb)*.316;c+=(texture2D(a,q+d*3.231).rgb+texture2D(a,q-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},d:{value:new T3.Vector2()}});
const ZF='uniform sampler2D z;uniform vec4 pr;float zd(vec2 u){return pr.w/(texture2D(z,u).r*2.-1.+pr.z);}vec3 vp(vec2 u){float d=zd(u);return vec3((u*2.-1.)*pr.xy*d,d);}';
const PA=pass(ZF+`uniform vec2 e;void main(){vec2 Q=q+e*.25;vec3 p=vp(Q);if(p.z>160.){gl_FragColor=vec4(1.);return;}vec3 r=vp(Q+vec2(e.x,0.))-p,l=p-vp(Q-vec2(e.x,0.)),t=vp(Q+vec2(0.,e.y))-p,b=p-vp(Q-vec2(0.,e.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));if(dot(n,p)>0.)n=-n;
float R=1.1,k=min(R/(p.z*pr.y)*.5,.2),s=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;p+=n*.006*p.z;for(int i=0;i<14;i++){float f=(float(i)+.6)/14.,w=float(i)*2.399+j;vec2 u=Q+vec2(cos(w)*pr.y/pr.x,sin(w))*k*f;vec3 v=vp(clamp(u,0.,1.))-p;float d2=dot(v,v);s+=max(dot(v,n)-.01*p.z*.3,0.)/(d2+.05)*max(1.-d2/(R*R),0.);}
gl_FragColor=vec4(mix(1.,clamp(1.-s*.2,.2,1.),smoothstep(160.,70.,p.z)));}`,{z:{value:null},pr:{value:new T3.Vector4()},e:{value:new T3.Vector2()}});
const PE=pass(ZF+`uniform sampler2D a,b,c,o;uniform float bl,ti,ao,be,re;uniform vec2 e;void main(){vec2 uv=q;
if(re>0.){vec2 g=q*vec2(26.,16.);for(int i=0;i<2;i++){vec2 id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.98,78.23))+float(i))*43758.5),t=fract(ti*.25*(.4+h)+h*7.);vec2 c2=vec2(h-.5,fract(h*17.)-.5)*.6;float r=.16*(1.-t)*step(.35,h),dd=length(f-c2);if(dd<r)uv+=(f-c2)*.06*re*(1.-dd/max(r,.001));g=g*1.7+3.3;}}
vec3 k=texture2D(a,uv).rgb;if(ao>.5){float d=zd(uv),w=1e-4,s=0.;for(int i=0;i<16;i++){vec2 u=uv+(vec2(float(i%4),float(i/4))-1.5)*e;float f=1./(.02+abs(zd(u)-d)/d*12.);w+=f;s+=texture2D(o,u).r*f;}s/=w;float l=max(k.r,max(k.g,k.b));k*=mix(s,1.,smoothstep(1.2,3.,l));}
k+=(texture2D(b,uv).rgb*.45+texture2D(c,uv).rgb*.6)*bl;k*=be*1.05;
k=max(k,0.);k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=clamp(k,0.,1.);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.12);k=mix(k*12.92,1.055*pow(max(k,1e-5),vec3(1./2.4))-.055,step(.0031308,k));
vec2 v=q-.5;k*=1.-dot(v,v)*.34;k+=(fract(sin(dot(gl_FragCoord.xy+ti,vec2(12.98,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(k,1.);}`,{a:{value:null},b:{value:null},c:{value:null},o:{value:null},z:{value:null},pr:{value:new T3.Vector4()},e:{value:new T3.Vector2()},bl:{value:.5},ti:{value:0},ao:{value:0},be:{value:1},re:{value:0}});
function ziele(w,h,st){if(NB.w===w&&NB.h===h&&NB.st===st)return;for(const k of['s','b1','b2','c1','c2','o'])NB[k]?.dispose();Object.assign(NB,{w,h,st});const H={type:T3.HalfFloatType,depthBuffer:false,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter};
  NB.s=new T3.WebGLRenderTarget(w,h,{type:T3.HalfFloatType,samples:st?4:2,depthBuffer:true});if(st>1)NB.s.depthTexture=new T3.DepthTexture(w,h,T3.UnsignedIntType);const q=n=>[Math.max(1,w/n|0),Math.max(1,h/n|0),H];NB.b1=new T3.WebGLRenderTarget(...q(4));NB.b2=new T3.WebGLRenderTarget(...q(4));NB.c1=new T3.WebGLRenderTarget(...q(16));NB.c2=new T3.WebGLRenderTarget(...q(16));NB.o=st>1?new T3.WebGLRenderTarget(Math.max(1,w/2|0),Math.max(1,h/2|0),{depthBuffer:false}):null}
function schirm(m,z){voll.material=m;R3.setRenderTarget(z);R3.render(voll,okam)}
function bild(w,h,ti){const st=stufe();ziele(w,h,st);R3.info.reset();HU.ti.value=ti;U.uZ.value=ti;R3.setRenderTarget(NB.s);R3.render(szene,kam);
  const bl=(a,b,x,y)=>{PBl.uniforms.a.value=a.texture;PBl.uniforms.d.value.set(x/a.width,y/a.height);schirm(PBl,b)};
  if(st){PH.uniforms.a.value=NB.s.texture;PH.uniforms.d.value.set(1/w,1/h);schirm(PH,NB.b1);bl(NB.b1,NB.b2,1,0);bl(NB.b2,NB.b1,0,1);bl(NB.b1,NB.c1,1.4,0);bl(NB.c1,NB.c2,0,1.2);bl(NB.c2,NB.c1,1,0);bl(NB.c1,NB.c2,0,1)}
  const E=PE.uniforms,n=kam.near,f=kam.far,A=(f+n)/(f-n),B=2*f*n/(f-n),t=Math.tan(kam.fov*Math.PI/360);E.pr.value.set(t*kam.aspect,t,-A,-B);
  if(st>1){PA.uniforms.z.value=NB.s.depthTexture;PA.uniforms.pr.value.copy(E.pr.value);PA.uniforms.e.value.set(1/w,1/h);schirm(PA,NB.o);E.o.value=NB.o.texture;E.z.value=NB.s.depthTexture;E.e.value.set(2/w,2/h)}
  E.ao.value=st>1?1:0;E.a.value=NB.s.texture;E.b.value=NB.b1.texture;E.c.value=NB.c2.texture;E.bl.value=st?.55:0;E.ti.value=ti%61;E.be.value=NB.b*(NB.hell||1);schirm(PE,null)}
/* Schattenkarte folgt der Kamera, in festen Schritten, damit die Kanten nicht flimmern */
let schZ=0;function schatten(x,y,z,vx,vz){const st=stufe(),g=[1024,2048,4096][st],r=[60,85,130][st],S=sonne.shadow;if(S.mapSize.x!==g){S.mapSize.set(g,g);S.map?.dispose();S.map=null}const c=S.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=700;c.updateProjectionMatrix();S.bias=-.0004;S.normalBias=.05;S.radius=1.6;
  const k=r*2/g*8,X=Math.round((x+vx*r*.72)/k)*k,Z=Math.round((z+vz*r*.72)/k)*k;sonne.target.position.set(X,y,Z);sonne.position.copy(U.sD.value).multiplyScalar(320).add(sonne.target.position);sonne.target.updateMatrixWorld();sonne.castShadow=SM.an;if(SM.an&&(st||schZ++%2===0))R3.shadowMap.needsUpdate=true}

/* ───── Sammler: baut Flächen je Werkstoff in gemeinsame Netze ───── */
// Umlaufsinn an die Normale angleichen, sonst kehrt die beidseitige Beleuchtung sie um
function richten(k){const p=k.p,n=k.n,u=k.u,c=k.c;for(let i=0;i<p.length;i+=9){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];if((ay*bz-az*by)*(n[i]+n[i+3]+n[i+6])+(az*bx-ax*bz)*(n[i+1]+n[i+4]+n[i+7])+(ax*by-ay*bx)*(n[i+2]+n[i+5]+n[i+8])<0){for(let j=3;j<6;j++){let t=p[i+j];p[i+j]=p[i+j+3];p[i+j+3]=t;t=n[i+j];n[i+j]=n[i+j+3];n[i+j+3]=t;if(c){t=c[i+j];c[i+j]=c[i+j+3];c[i+j+3]=t}}if(u){const q=i/9*6;for(let j=2;j<4;j++){const t=u[q+j];u[q+j]=u[q+j+2];u[q+j+2]=t}}}}return k}
class Sammler{constructor(x=0,y=0,z=0){this.o=[x,y,z];this.b=new Map();this.c=[1,1,1];this.f=[x,y,z,1,0]}
 // Rahmen: Ursprung und Richtung; Ortsangaben danach als (l längs, r rechts, h hoch)
 r(x,y,z,a){this.f=[x,y,z,Math.cos(a),Math.sin(a)];return this}
 m(n){this.k=this.b.get(n);if(!this.k)this.b.set(n,this.k={p:[],n:[],u:[],c:[]});return this}
 col(r,g,b){if(typeof r==='string'){const c=new T3.Color(r);this.c=[c.r,c.g,c.b]}else if(Array.isArray(r))this.c=r;else this.c=[r,g,b];return this}
 w(l,r,h){const f=this.f;return[f[0]+f[3]*l-f[4]*r,f[1]+h,f[2]+f[4]*l+f[3]*r]}
 v(p,n,u,v){const k=this.k,o=this.o;k.p.push(p[0]-o[0],p[1]-o[1],p[2]-o[2]);k.n.push(n[0],n[1],n[2]);k.u.push(u,v);k.c.push(this.c[0],this.c[1],this.c[2])}
 // Viereck in Weltpunkten a,b,c,d im Umlauf, Textur u0..u1 von a nach b, v0..v1 von a nach d
 q(a,b,c,d,u0=0,v0=0,u1=1,v1=1,N){let x=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),y=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),z=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(x*x+y*y+z*z<1e-12){const e=c[0]-a[0],f=c[1]-a[1],g=c[2]-a[2],h=d[0]-b[0],i=d[1]-b[1],k=d[2]-b[2];x=f*k-g*i;y=g*h-e*k;z=e*i-f*h}const m=Math.hypot(x,y,z)||1,n=N||[x/m,y/m,z/m];
  this.v(a,n,u0,v0);this.v(b,n,u1,v0);this.v(c,n,u1,v1);this.v(a,n,u0,v0);this.v(c,n,u1,v1);this.v(d,n,u0,v1);return this}
 t(a,b,c,ua=[0,0],ub=[1,0],uc=[.5,1]){let x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const m=Math.hypot(x,y,z)||1,n=[x/m,y/m,z/m];this.v(a,n,...ua);this.v(b,n,...ub);this.v(c,n,...uc);return this}
 l(l0,r0,h0,l1,r1,h1,l2,r2,h2,l3,r3,h3,u0,v0,u1,v1){return this.q(this.w(l0,r0,h0),this.w(l1,r1,h1),this.w(l2,r2,h2),this.w(l3,r3,h3),u0,v0,u1,v1)}
 // Quader im Rahmen. e: Texturmaß je Meter, s: Seitenauswahl (Bits: 1 oben, 2 unten, 4 vorn, 8 hinten, 16 links, 32 rechts)
 k3(l0,l1,r0,r1,h0,h1,e=.25,s=61){const L=(l1-l0)*e,R=(r1-r0)*e,a=h0*e,b=h1*e;
  if(s&1)this.l(l0,r1,h1,l1,r1,h1,l1,r0,h1,l0,r0,h1,0,0,L,R);if(s&2)this.l(l0,r0,h0,l1,r0,h0,l1,r1,h0,l0,r1,h0,0,0,L,R);if(s&4)this.l(l1,r1,h0,l1,r0,h0,l1,r0,h1,l1,r1,h1,0,a,R,b);if(s&8)this.l(l0,r0,h0,l0,r1,h0,l0,r1,h1,l0,r0,h1,0,a,R,b);if(s&16)this.l(l1,r0,h0,l0,r0,h0,l0,r0,h1,l1,r0,h1,0,a,L,b);if(s&32)this.l(l0,r1,h0,l1,r1,h0,l1,r1,h1,l0,r1,h1,0,a,L,b);return this}
 // Stab oder Mast zwischen zwei Weltpunkten, n-eckig
 s(a,b,ra,rb=ra,n=6){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);if(L<1e-4)return this;d[0]/=L;d[1]/=L;d[2]/=L;let x=Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]];const m=Math.hypot(...x);x=x.map(v=>v/m);const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]];
  const e=(w,P,r,o)=>{const c=Math.cos(w),s=Math.sin(w);const N=[x[0]*c+y[0]*s,x[1]*c+y[1]*s,x[2]*c+y[2]*s];o.n=N;o.p=[P[0]+N[0]*r,P[1]+N[1]*r,P[2]+N[2]*r];return o};
  for(let i=0;i<n;i++){const w=i/n*6.2832,z=(i+1)/n*6.2832,A=e(w,a,ra,{}),B=e(z,a,ra,{}),C=e(z,b,rb,{}),D=e(w,b,rb,{}),u=i/n,U=(i+1)/n,h=L*.25;this.v(A.p,A.n,u,0);this.v(B.p,B.n,U,0);this.v(C.p,C.n,U,h);this.v(A.p,A.n,u,0);this.v(C.p,C.n,U,h);this.v(D.p,D.n,u,h)}return this}
 st(l0,r0,h0,l1,r1,h1,ra,rb,n){return this.s(this.w(l0,r0,h0),this.w(l1,r1,h1),ra,rb,n)}
 geo(k){richten(k);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(k.p),3));const n=new Int8Array(k.n.length);for(let i=0;i<n.length;i++)n[i]=k.n[i]*127;g.setAttribute('normal',new T3.BufferAttribute(n,3,true));g.setAttribute('uv',new T3.BufferAttribute(new Float32Array(k.u),2));const c=new Uint16Array(k.c.length);for(let i=0;i<c.length;i++)c[i]=Math.min(65535,k.c[i]*65535);g.setAttribute('color',new T3.BufferAttribute(c,3,true));return g}
 bau(g=new T3.Group(),cast=true){g.position.set(...this.o);for(const[n,k]of this.b){if(!k.p.length)continue;const M=MT[n];if(!M)throw Error('Werkstoff '+n);const m=new T3.Mesh(this.geo(k),M);m.castShadow=cast&&!M.keinSch;m.receiveShadow=true;m.matrixAutoUpdate=false;g.add(m)}return g}}
const MT={},TX={};
const weg3=g=>{g.traverse(m=>{if(m.isInstancedMesh){m.dispose();if(m.eigen)m.geometry.dispose()}else if(m.geometry&&!m.fest)m.geometry.dispose();if(m.eigenM){m.material.map?.dispose();m.material.dispose()}});g.parent?.remove(g)};
