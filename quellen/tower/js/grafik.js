'use strict';
/* ───── Zeichner, Licht, Werkstoffe, Himmel, Geländeschatten, Nachbearbeitung ───── */
const T3=THREE,cv=$('gl');let R3;
try{R3=new T3.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){document.body.innerHTML='<h1 style="padding:40px">Kein WebGL 2</h1><p style="padding:0 40px">Dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome aktualisieren und die Hardwarebeschleunigung einschalten.</p>';throw e}
R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;R3.shadowMap.autoUpdate=false;R3.info.autoReset=false;R3.toneMapping=T3.NoToneMapping;
const GPU=(()=>{const g=R3.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');g.getExtension('OES_texture_float_linear');g.getExtension('EXT_color_buffer_float');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))})(),WEICH=/swiftshader|llvmpipe|lavapipe|software|basic render/i.test(GPU);
const V3=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z),C3=(r,g,b)=>new T3.Color(r,g,b),Cx=h=>new T3.Color(h);
const szene=new T3.Scene(),innenraum=new T3.Scene(),kam=new T3.PerspectiveCamera(55,1.6,2,60000),kamI=new T3.PerspectiveCamera(55,1.6,.05,60);
const sonne=new T3.DirectionalLight(0xffffff,3),himl=new T3.HemisphereLight(0xffffff,0x888888,1),sonneI=new T3.DirectionalLight(0xffffff,3),himlI=new T3.HemisphereLight(0xffffff,0x888888,1);sonne.castShadow=true;szene.add(sonne,sonne.target,himl);innenraum.add(sonneI,sonneI.target,himlI);
/* Gemeinsame Werte aller Werkstoffe */
const U={uZ:{value:0},sD:{value:V3(0,1,0)},hz:{value:C3(.7,.78,.88)},hs:{value:C3(1,.9,.7)},fd:{value:.00003},wb:{value:9000},wk:{value:C3(.8,.83,.87)},nb:{value:new T3.Vector3(0,700,90)},sl:{value:2700},wi:{value:0},na:{value:0},ns:{value:0},tW:{value:.3},uF:{value:0},
 l1:{value:V3()},d1:{value:V3(0,-1,0)},k1:{value:new T3.Vector3(0,.9,.97)},l2:{value:V3()},d2:{value:V3(0,-1,0)},k2:{value:new T3.Vector3(0,.97,.985)}};
const GLDUNST=`uniform float fd,wb,uZ;uniform vec3 hz,hs,sD,nb,wk;
vec3 dunst(vec3 c,vec3 p,float d){vec3 r=(p-cameraPosition)/max(d,.001);float f=1.-exp(-d*fd);vec3 fc=mix(hz,hs,pow(max(dot(r,sD),0.),5.)*.75);
c=mix(c,fc,f);
if(nb.x>0.){float y=r.y/nb.z,e=exp(-(cameraPosition.y-nb.y)/nb.z),q=abs(y*d)>.001?e*(1.-exp(clamp(-d*y,-40.,40.)))/y:e*d;c=mix(c,mix(wk,hs,.25*pow(max(dot(r,sD),0.),4.)),1.-exp(-min(q*nb.x,40.)));}
float a=max(cameraPosition.y,p.y),b=min(cameraPosition.y,p.y);if(a>wb){float l=d*(b>wb?1.:clamp((a-wb)/max(a-b,.001),0.,1.));c=mix(c,wk,1.-exp(-l*l/(l+70.)*.014));}
return c;}`;
const GLLICHT=`uniform float tW,uF,sl,wi,na,ns;uniform vec3 l1,d1,k1,l2,d2,k2;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float gels(vec3 p){float e=1.;if(tW<.95){vec2 w=p.xz+sD.xz/max(sD.y,.12)*(2200.-p.y)+uZ*vec2(9.,4.);float c=vn(w*.00042)*.6+vn(w*.0011)*.28+vn(w*.003)*.12;e*=1.-.6*smoothstep(1.-tW*.75,1.12-tW*.75,c+.14);}return e;}
// Flutlicht auf dem Vorfeld und Lichtschein am Bahnhofsplatz
float flut(vec3 p){float a=smoothstep(1060.,930.,abs(p.x))*smoothstep(-95.,-10.,p.z)*smoothstep(470.,330.,p.z);return a*(.55+.45*vn(p.xz*.021))*smoothstep(60.,8.,p.y);}
vec3 lampe(vec3 p,vec3 n,vec3 l,vec3 d,vec3 k,vec3 f){vec3 r=p-l;float e=length(r);r/=max(e,.01);return f*k.x*smoothstep(k.y,k.z,dot(r,d))*max(dot(n,-r),.12)*1600./(260.+e*e);}`;
const alleMat=[],nachtMat=[];
/* o.warm: Helligkeit im Wärmebild · o.sn: Schneeannahme · o.nacht: Leuchtstärke bei Nacht · o.vb/o.col/o.nor: Einschübe */
function werk(o={}){const{sn=.9,warm=.25,nacht,vx='',vb='',fxh='',col='',nor='',rau='',un={},wind,schluessel='',ohneTs,...m}=o,M=new T3.MeshStandardMaterial({roughness:.85,metalness:0,vertexColors:true,...m});
 M.onBeforeCompile=s=>{Object.assign(s.uniforms,U,un);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN2;uniform float uZ;\n'+vx).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vb).replace('#include <project_vertex>',`${wind?`{vec3 q=vec3(0.);
#ifdef USE_INSTANCING
q=instanceMatrix[3].xyz;
#endif
transformed.xz+=sin(uZ*1.4+q.x*.7+transformed.y*.5)*.006*transformed.y*vec2(1.,.6);}`:''}
#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
#endif
vW=(modelMatrix*q).xyz;vN2=mat3(modelMatrix)*n;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vN2;\n'+GLDUNST+GLLICHT+fxh).replace('#include <map_fragment>','#include <map_fragment>\n'+col)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
${rau}${sn?`{float q=smoothstep(.35,.8,normalize(vN2).y)*smoothstep(sl-120.,sl+120.,vW.y)*${(+sn).toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),q);roughnessFactor=mix(roughnessFactor,.7,q);}`:''}
if(ns>0.){float q=ns*smoothstep(.2,.9,normalize(vN2).y);diffuseColor.rgb*=1.-.3*ns;roughnessFactor*=1.-.55*q;}`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+nor)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{${ohneTs?'':'float au=gels(vW);reflectedLight.directDiffuse*=au;reflectedLight.directSpecular*=au;'}vec3 wn=inverseTransformDirection(normal,viewMatrix),L=lampe(vW,wn,l1,d1,k1,vec3(1.,.96,.88))+lampe(vW,wn,l2,d2,k2,vec3(.95,.98,1.));reflectedLight.directDiffuse+=L*BRDF_Lambert(diffuseColor.rgb)*3.;if(na>.02)reflectedLight.directDiffuse+=vec3(1.,.83,.6)*(.45+.55*max(wn.y,0.))*flut(vW)*na*diffuseColor.rgb*.62;}`)
  .replace('#include <tonemapping_fragment>',`if(uF>.5){float w=${(+warm).toFixed(2)};gl_FragColor.rgb=vec3(w*(.55+.45*abs(dot(normalize(vN2),normalize(cameraPosition-vW))))*(.9+.2*vn(vW.xz*.3)));}
gl_FragColor.rgb=dunst(gl_FragColor.rgb,vW,length(vW-cameraPosition));`);M.sh=s};
 M.customProgramCacheKey=()=>[schluessel,sn,warm,!!wind,!!ohneTs,vx.length,vb.length,col.length,nor.length,rau.length].join('|');if(nacht)nachtMat.push([M,nacht]);alleMat.push(M);return M}
/* ───── Himmel ───── */
const HU={sD:U.sD,fd:U.fd,wb:U.wb,hz:U.hz,hs:U.hs,nb:U.nb,wk:U.wk,uZ:U.uZ,uF:U.uF,ob:{value:C3(.2,.42,.8)},un:{value:C3(.7,.8,.9)},so:{value:C3(1,.95,.85)},wo:{value:.45},na:U.na,wf:{value:C3(1,1,1)}};
const himmel=new T3.Mesh(new T3.SphereGeometry(1,32,20),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:HU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;${GLDUNST}uniform vec3 ob,un,so,wf;uniform float wo,na,uF;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(17.,9.);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,sD),0.);vec3 k=mix(un,ob,1.-exp(-y*3.4));k+=so*(pow(m,1800.)*50.*(1.-na)+pow(m,90.)*.4+pow(m,9.)*.16)*(1.-wo*.6);
if(na>.3){vec2 q=v.xz/(v.y+.35)*260.;vec2 i=floor(q);float e=h(i);k+=vec3(.8,.9,1.)*step(.9965,e)*smoothstep(.45,.0,length(fract(q)-.5))*(.3+fract(e*991.))*na*1.1*smoothstep(.02,.25,y);k+=vec3(.25,.28,.4)*.05*na*smoothstep(.35,.0,abs(v.x*.6+v.z*.8+.1))*fb(v.xz*5.)*y;k+=vec3(.95,.96,1.)*smoothstep(.99955,.9997,m)*1.5*na;}
if(v.y>0.){vec2 c=v.xz/(v.y+.1)*1.15+uZ*.0035;float w1=fb(c*.7)*.8,f=fb(c*1.15+w1),a=smoothstep(1.-wo*.95,1.2-wo*.72,f+.2),l=fb(c*1.15+sD.xz*.13+w1);vec3 w=wf*mix(1.12,.5,clamp((l-.28)*1.7,0.,1.))*(1.+pow(m,6.)*.7);k=mix(k,w,a*smoothstep(0.,.13,y)*.94);float z=smoothstep(.5,.75,fb(vec2(c.x*.35,c.y*1.8)+40.));k=mix(k,wf*.95,z*.25*smoothstep(.05,.3,y)*(1.-wo));}
if(uF>.5)k=vec3(.03+.05*(1.-y));
gl_FragColor=vec4(dunst(k,cameraPosition+v*(v.y>.0?9000./(.25+v.y):36000.),v.y>.0?9000./(.25+v.y):36000.),1.);}`}));himmel.frustumCulled=false;himmel.renderOrder=-5;szene.add(himmel);
const pmrem=new T3.PMREMGenerator(R3);let umg=null;
/* Farben nach Sonnenhöhe in Grad: oben, Horizont, Sonne, Sonnenstärke, Umgebung, Belichtung */
const TAGF=[[-14,[.004,.008,.022],[.014,.022,.045],[.35,.45,.8],.16,.09,1.9],[-7,[.02,.035,.1],[.12,.13,.22],[.4,.45,.7],.12,.16,1.7],[-2,[.07,.13,.32],[.85,.45,.28],[1,.5,.25],.25,.3,1.35],[4,[.14,.26,.58],[1,.68,.45],[1,.62,.34],2.3,.45,1.12],[14,[.12,.3,.7],[.75,.8,.88],[1,.84,.64],3.7,.55,1],[40,[.085,.25,.66],[.58,.74,.92],[1,.95,.87],4.3,.6,.95]];
let WET={wolken:.35,dunst:.00003,basis:9000,nebel:0,nass:0,niederschlag:0,schneefall:0},LICHT={el:30,az:0,hell:1,nacht:0};
function himmelStellen(min,winter,neuUmg=true){const t=(min/60-12.3)/12*PI,dek=winter?-.36:.34,br=.82,se=Math.sin(br)*Math.sin(dek)+Math.cos(br)*Math.cos(dek)*Math.cos(t),el=Math.asin(se),az=Math.atan2(Math.sin(t),Math.cos(t)*Math.sin(br)-Math.tan(dek)*Math.cos(br));
 const g=el*57.3,i=kl(TAGF.findIndex(f=>f[0]>g)-1,0,TAGF.length-2),a=g<TAGF[0][0]?TAGF[0]:g>40?TAGF.at(-1):TAGF[i],b=g<TAGF[0][0]||g>40?a:TAGF[i+1],q=a===b?0:(g-a[0])/(b[0]-a[0]),L=(k,c)=>mi(a[k][c],b[k][c],q),z=k=>mi(a[k],b[k],q),nacht=sm(-3,-9,g);
 // Nachts scheint der Mond
 if(g<-4){const ma=az+2.6;U.sD.value.set(-Math.sin(ma)*.75,.62,Math.cos(ma)*.75).normalize()}else U.sD.value.set(-Math.sin(az)*Math.cos(el),Math.max(.02,Math.sin(el)),Math.cos(az)*Math.cos(el)).normalize();
 const w=WET.wolken,tr=sm(.55,1,w),gr=(r,G,b,s)=>{const m=(r+G+b)/3;return[mi(r,m,tr*s),mi(G,m,tr*s),mi(b,m*1.04,tr*s)]};
 const ob=gr(L(1,0),L(1,1),L(1,2),.85).map((v,i)=>mi(v,mi(.004,.5,1-nacht)*mi(.3,1,sm(-5,10,g)),tr*.8)),un=gr(L(2,0),L(2,1),L(2,2),.8).map(v=>v*mi(1,.85,tr)),so=[L(3,0),L(3,1),L(3,2)];
 HU.ob.value.setRGB(...ob);HU.un.value.setRGB(...un);HU.so.value.setRGB(...so).multiplyScalar(nacht>.5?.08:1-tr*.85);HU.wo.value=mi(.1,1.08,w);const wf=(un[0]+un[1]+un[2])/3;HU.wf.value.setRGB(mi(wf,so[0]*1.2,.5*(1-tr))*1.15,mi(wf,so[1]*1.2,.5*(1-tr))*1.12,mi(wf*1.05,so[2]*1.25,.5*(1-tr))*1.15).multiplyScalar(mi(1,.12,nacht)*mi(1,.8,tr));
 U.hz.value.setRGB(...un).lerp(C3(...ob),.28);U.hs.value.setRGB(...un).lerp(C3(...so),.55*(1-tr)*(1-nacht));U.wk.value.setRGB(wf,wf,wf*1.03).multiplyScalar(mi(1.02,.8,nacht));U.na.value=nacht;U.ns.value=WET.nass;U.tW.value=w>.8?1:w;U.fd.value=WET.dunst;U.wb.value=WET.basis;U.nb.value.x=WET.nebel;
 sonne.color.setRGB(...so);sonne.intensity=z(4)*(1-tr*.93);if(w>.95)sonne.intensity*=.6;himl.color.setRGB(...un).lerp(C3(...ob),.35);himl.groundColor.setRGB(...(winter?[.62,.66,.74]:[.3,.31,.24])).multiplyScalar(wf);himl.intensity=z(5)*(1+tr*.35)*1.5;
 sonneI.color.copy(sonne.color);sonneI.intensity=sonne.intensity*.7;sonneI.position.copy(U.sD.value).multiplyScalar(20);himlI.color.copy(himl.color);himlI.groundColor.copy(himl.groundColor);himlI.intensity=himl.intensity;
 for(const[m,k]of nachtMat)m.emissiveIntensity=k*mi(.02,1,Math.max(nacht,sm(6,-4,g),tr*.25));
 Object.assign(LICHT,{el:g,az,hell:z(6)*(1+tr*.12),nacht});
 if(neuUmg){const e=new T3.Scene(),h=new T3.Mesh(himmel.geometry,himmel.material);h.frustumCulled=false;const bd=new T3.Mesh(new T3.SphereGeometry(50,16,8,0,7,PI/2+.03,2),new T3.MeshBasicMaterial({color:himl.groundColor,side:T3.BackSide})),f0=U.fd.value,b0=U.wb.value,n0=U.nb.value.x;e.add(h,bd);U.fd.value=.00001;U.wb.value=99999;U.nb.value.x=0;umg?.dispose();umg=pmrem.fromScene(e,.01,.1,200);U.fd.value=f0;U.wb.value=b0;U.nb.value.x=n0;bd.geometry.dispose();bd.material.dispose();szene.environment=innenraum.environment=umg.texture;szene.environmentIntensity=innenraum.environmentIntensity=.42;}}
const voll=new T3.Mesh(new T3.BufferGeometry().setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)),null),okam=new T3.OrthographicCamera(-1,1,1,-1,0,1);voll.frustumCulled=false;
const pass=(f,u)=>new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;'+f});
function schirm(m,z){voll.material=m;R3.setRenderTarget(z);R3.render(voll,okam)}
/* ───── Bildaufbau ───── */
const NB={};const v2=()=>({value:new T3.Vector2()}),n0=()=>({value:null});
const PH=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(a,q+d*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(14.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}',{a:n0(),d:v2()});
const PW=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,q).rgb*.227;c+=(texture2D(a,q+d*1.385).rgb+texture2D(a,q-d*1.385).rgb)*.316;c+=(texture2D(a,q+d*3.231).rgb+texture2D(a,q-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:n0(),d:v2()});
const ZF='uniform sampler2D z;uniform vec4 pr;float zd(vec2 u){return pr.w/(texture2D(z,u).r*2.-1.+pr.z);}vec3 vp(vec2 u){float d=zd(u);return vec3((u*2.-1.)*pr.xy*d,d);}';
const PA=pass(ZF+`uniform vec2 e;void main(){vec2 Q=q+e*.25;vec3 p=vp(Q);if(p.z>420.){gl_FragColor=vec4(1.);return;}vec3 r=vp(Q+vec2(e.x,0.))-p,l=p-vp(Q-vec2(e.x,0.)),t=vp(Q+vec2(0.,e.y))-p,b=p-vp(Q-vec2(0.,e.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));if(dot(n,p)>0.)n=-n;
float R=1.1+p.z*.02,k=min(R/(p.z*pr.y)*.5,.15),s=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;p+=n*.006*p.z;for(int i=0;i<12;i++){float f=(float(i)+.6)/12.,w=float(i)*2.399+j;vec2 u=Q+vec2(cos(w)*pr.y/pr.x,sin(w))*k*f;vec3 v=vp(clamp(u,0.,1.))-p;float d2=dot(v,v);s+=max(dot(v,n)-.003*p.z,0.)/(d2+.05*R)*max(1.-d2/(R*R),0.)*R;}
gl_FragColor=vec4(mix(1.,clamp(1.-s*.17,.25,1.),smoothstep(420.,200.,p.z)));}`,{z:n0(),pr:{value:new T3.Vector4()},e:v2()});
const PE=pass(ZF+`uniform sampler2D a,b,c,o;uniform float bl,ti,be,re,ng,ir,ao,rot,asp;uniform vec2 e,px;uniform float aa;float hs2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float kantenL(vec3 c){return sqrt(max(0.,dot(c,vec3(.299,.587,.114))));}
vec3 kanten(vec2 uv,vec3 m){vec3 nw=texture2D(a,uv+px*vec2(-1.,1.)).rgb,ne=texture2D(a,uv+px).rgb,sw=texture2D(a,uv-px).rgb,se=texture2D(a,uv+px*vec2(1.,-1.)).rgb;
float n=kantenL(nw),o=kantenL(ne),s=kantenL(sw),e0=kantenL(se),l=kantenL(m),lo=min(l,min(min(n,o),min(s,e0))),hi=max(l,max(max(n,o),max(s,e0)));
if(hi-lo<max(.035,hi*.12))return m;vec2 dir=vec2(-((n+o)-(s+e0)),(n+s)-(o+e0));float r=max((n+o+s+e0)*.03125,.0078);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+r),-6.,6.)*px;
vec3 c1=.5*(texture2D(a,uv+dir/6.).rgb+texture2D(a,uv-dir/6.).rgb),c2=c1*.5+.25*(texture2D(a,uv+dir*.5).rgb+texture2D(a,uv-dir*.5).rgb);float l2=kantenL(c2);return l2<lo||l2>hi?c1:c2;}
void main(){vec2 uv=q;if(re>0.){vec2 g=q*vec2(22.*asp/1.6,14.);for(int i=0;i<2;i++){vec2 id=floor(g),f=fract(g)-.5;float h=hs2(id+float(i)),t=fract(ti*.3*(.4+h)+h*7.);vec2 c2=vec2(h-.5,fract(h*17.)-.5)*.6;float r=.15*(1.-t)*step(.4,h),dd=length(f-c2);if(dd<r)uv+=(f-c2)*.06*re*(1.-dd/max(r,.001));g=g*1.7+3.3;}}
vec3 k=texture2D(a,uv).rgb;if(aa>.5)k=kanten(uv,k);if(ao>.5){float d=zd(uv),w=1e-4,s=0.;for(int i=0;i<16;i++){vec2 u=uv+(vec2(float(i%4),float(i/4))-1.5)*e;float f=1./(.02+abs(zd(u)-d)/d*12.);w+=f;s+=texture2D(o,u).r*f;}k*=s/w;}
k+=(texture2D(b,uv).rgb*.4+texture2D(c,uv).rgb*.55)*bl;k*=be;
if(ng>.5){vec2 v=(q-.5)*vec2(asp,1.);float l=dot(k,vec3(.35,.5,.3))*34.;l=l/(1.+l*.85);l+=(hs2(gl_FragCoord.xy+ti*7.)-.5)*.12;k=vec3(.16,1.,.34)*max(l,0.)*.95+vec3(.0,.02,.0);k*=smoothstep(.62,.5,length(v));gl_FragColor=vec4(pow(k,vec3(.8)),1.);return;}
if(ir>.5){float l=clamp(dot(k,vec3(.333))*1.1,0.,1.);l+=(hs2(floor(gl_FragCoord.xy*.6)+ti)-.5)*.05;gl_FragColor=vec4(vec3(l),1.);return;}
k=max(k,0.);k=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14);k=clamp(k,0.,1.);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.14);k=mix(k*12.92,1.055*pow(max(k,1e-5),vec3(1./2.4))-.055,step(.0031308,k));
vec2 v=q-.5;k*=1.-dot(v,v)*.38;k=mix(k,vec3(.25,0.,0.),rot*smoothstep(.25,.75,length(v)));k+=(hs2(gl_FragCoord.xy+ti)-.5)*.012;gl_FragColor=vec4(k,1.);}`,{a:n0(),b:n0(),c:n0(),o:n0(),z:n0(),pr:{value:new T3.Vector4()},e:v2(),px:v2(),aa:{value:0},bl:{value:.5},ti:{value:0},be:{value:1},re:{value:0},ng:{value:0},ir:{value:0},ao:{value:0},rot:{value:0},asp:{value:1.6}});
/* Grafikstufen: 0 sparsam, 1 mittel, 2 hoch, 3 sehr hoch */
const STUFE=[{skala:.85,ms:0,sch:1024,baum:.45,ao:0,pix:1},{skala:.95,ms:2,sch:2048,baum:.7,ao:0,pix:1.35},{skala:1,ms:4,sch:2048,baum:1,ao:1,pix:1.75},{skala:1,ms:4,sch:4096,baum:1.35,ao:1,pix:2.5}];let gs=2;
function ziele(w,h){if(NB.w===w&&NB.h===h&&NB.st===gs)return;for(const k of['s','b1','b2','c1','c2','o'])NB[k]?.dispose();const st=STUFE[gs];Object.assign(NB,{w,h,st:gs});const H={type:T3.HalfFloatType,depthBuffer:false,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter};
 NB.s=new T3.WebGLRenderTarget(w,h,{type:T3.HalfFloatType,samples:st.ms,depthBuffer:true});if(st.ao)NB.s.depthTexture=new T3.DepthTexture(w,h,T3.UnsignedIntType);const q=n=>new T3.WebGLRenderTarget(Math.max(1,w/n|0),Math.max(1,h/n|0),H);NB.b1=q(4);NB.b2=q(4);NB.c1=q(16);NB.c2=q(16);NB.o=st.ao?new T3.WebGLRenderTarget(Math.max(1,w/2|0),Math.max(1,h/2|0),{depthBuffer:false}):null}
function bild(w,h,ti,mitInnen){ziele(w,h);const st=STUFE[gs];R3.info.reset();U.uZ.value=ti;const E=PE.uniforms;R3.setRenderTarget(NB.s);R3.autoClear=true;R3.render(szene,kam);R3.shadowMap.needsUpdate=false;
 const nn=kam.near,f=kam.far,A=(f+nn)/(f-nn),B=2*f*nn/(f-nn),t=Math.tan(kam.fov*PI/360);let ao=st.ao&&!mitInnen&&!E.ng.value&&!E.ir.value;
 if(mitInnen){R3.autoClear=false;R3.clearDepth();kamI.fov=kam.fov;kamI.aspect=kam.aspect;kamI.updateProjectionMatrix();kamI.position.copy(kam.position).sub(innenraum.ver);kamI.quaternion.copy(kam.quaternion);R3.render(innenraum,kamI);R3.autoClear=true}
 const bl=(a,b,x,y)=>{PW.uniforms.a.value=a.texture;PW.uniforms.d.value.set(x/a.width,y/a.height);schirm(PW,b)};
 PH.uniforms.a.value=NB.s.texture;PH.uniforms.d.value.set(1/w,1/h);schirm(PH,NB.b1);bl(NB.b1,NB.b2,1,0);bl(NB.b2,NB.b1,0,1);bl(NB.b1,NB.c1,1.4,0);bl(NB.c1,NB.c2,0,1.2);bl(NB.c2,NB.c1,1,0);bl(NB.c1,NB.c2,0,1);
 E.pr.value.set(t*kam.aspect,t,-A,-B);if(ao){PA.uniforms.z.value=NB.s.depthTexture;PA.uniforms.pr.value.copy(E.pr.value);PA.uniforms.e.value.set(1/w,1/h);schirm(PA,NB.o);E.o.value=NB.o.texture;E.z.value=NB.s.depthTexture;E.e.value.set(2/w,2/h)}
 E.aa.value=st.ms===0||R3.capabilities.maxSamples<2?1:0;E.px.value.set(1/w,1/h);E.ao.value=ao?1:0;E.a.value=NB.s.texture;E.b.value=NB.b1.texture;E.c.value=NB.c2.texture;E.ti.value=ti%61;E.be.value=LICHT.hell;E.asp.value=w/h;schirm(PE,null)}
/* Schattenkarte folgt dem Blickpunkt in festen Schritten */
function schatten(x,y,z,r){const S=sonne.shadow,g=STUFE[gs].sch;if(S.mapSize.x!==g){S.mapSize.set(g,g);S.map?.dispose();S.map=null}r=Math.pow(2,Math.ceil(Math.log2(r)*2)/2);const c=S.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=4000;c.updateProjectionMatrix();S.bias=-.0004;S.normalBias=r/g*2.2;S.radius=1.3;
 const k=r*2/g*8,X=Math.round(x/k)*k,Y=Math.round(y/k)*k,Z=Math.round(z/k)*k;sonne.target.position.set(X,Y,Z);sonne.position.copy(U.sD.value).multiplyScalar(2000).add(sonne.target.position);sonne.target.updateMatrixWorld();R3.shadowMap.needsUpdate=true}
/* ───── Bauhelfer: Grundkörper mit Farbe zu einem Netz zusammenfassen ───── */
class Bau{constructor(){this.g=[]}
 geo(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){if(g.index)g=g.toNonIndexed();else g=g.clone();for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.applyMatrix4(new T3.Matrix4().compose(V3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz,'YXZ')),V3(1,1,1)));const n=g.attributes.position.count,a=new Float32Array(n*3),k=c instanceof T3.Color?c:Cx(c);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new T3.BufferAttribute(a,3));this.g.push(g);return this}
 k(w,h,d,x,y,z,c,rx,ry,rz){return this.geo(new T3.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
 z(r1,r2,h,x,y,z,c,rx,ry,rz,n=10){return this.geo(new T3.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz)}
 kugel(r,x,y,z,c,n=10){return this.geo(new T3.SphereGeometry(r,n,Math.max(5,n*.7|0)),c,x,y,z)}
 stab(a,b,r,c,n=6,r2=r){const d=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),g=new T3.CylinderGeometry(r2,r,l,n).toNonIndexed();g.applyMatrix4(new T3.Matrix4().compose(V3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),new T3.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize()),V3(1,1,1)));return this.geo(g,c)}
 // Satteldach: Länge l (z), Breite b (x), Höhe h, Überstand in den Maßen enthalten
 dach(b,h,l,x,y,z,c,g2,ry=0){const B=b/2,L=l/2,t=.25,p=[],f=(...q)=>{for(const i of[0,1,2,0,2,3])p.push(...q[i])};f([-B,0,L],[-B,0,-L],[0,h,-L],[0,h,L]);f([B,0,-L],[B,0,L],[0,h,L],[0,h,-L]);f([-B,-t,-L],[-B,-t,L],[0,h-t,L],[0,h-t,-L]);f([B,-t,L],[B,-t,-L],[0,h-t,-L],[0,h-t,L]);f([-B,-t,L],[-B,-t,-L],[-B,0,-L],[-B,0,L]);f([B,-t,-L],[B,-t,L],[B,0,L],[B,0,-L]);for(const s of[1,-1]){const q=[[-B,-t,L*s],[0,h-t,L*s],[0,h,L*s],[-B,0,L*s]],r=[[0,h-t,L*s],[B,-t,L*s],[B,0,L*s],[0,h,L*s]];if(s>0){f(...q);f(...r)}else{f(...q.reverse());f(...r.reverse())}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('uv',new T3.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();this.geo(g,c,x,y,z,0,ry,0);
  if(g2){const q=[];for(const s of[1,-1]){const z2=(L-.6)*s,a=[-B+.5,0,z2],b2=[B-.5,0,z2],o=[0,h-.15,z2];s>0?q.push(...a,...b2,...o):q.push(...b2,...a,...o)}const k=new T3.BufferGeometry();k.setAttribute('position',new T3.Float32BufferAttribute(q,3));k.setAttribute('uv',new T3.Float32BufferAttribute(new Float32Array(12),2));k.computeVertexNormals();this.geo(k,g2,x,y,z,0,ry,0)}return this}
 fertig(){const g=T3.mergeGeometries(this.g);this.g=[];return g}
 netz(m,sch=true){const n=new T3.Mesh(this.fertig(),m);n.castShadow=sch;n.receiveShadow=true;return n}}
const MT={};
function werkstoffe(){MT.matt=werk({sn:.8});MT.haus=werk({sn:.85,warm:.36});MT.metall=werk({roughness:.35,metalness:.7,sn:.1,warm:.3});MT.lack=werk({roughness:.28,metalness:.05,sn:0,warm:.45,envMapIntensity:1.3});MT.haut=werk({sn:0,warm:.98,roughness:.9});
 MT.glas=werk({roughness:.08,metalness:.6,sn:0,warm:.42,envMapIntensity:1.6,nacht:1.6,emissive:0xffc98a});MT.glasH=werk({roughness:.05,metalness:.3,sn:0,warm:.2,transparent:true,opacity:.55,envMapIntensity:1.5});MT.leucht=werk({roughness:.6,sn:0,warm:.5,emissive:0xffffff,emissiveIntensity:.6});
 MT.gas=werk({sn:0,vertexColors:true,transparent:true,opacity:.28,depthWrite:false,side:T3.DoubleSide,warm:.25})}
