'use strict';
/* ───── WebGL ───── */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<h1>Kein WebGL 2</h1><p>Dieses Gerät oder dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome oder die Claude-App aktualisieren.</p>';throw Error('webgl2')}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DArray;precision highp sampler2D;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  ['p','t','n','c','l'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const V1=pc=>`in vec3 p;in vec2 t;in vec4 n;in vec4 c;in vec4 l;uniform mat4 M,VP;uniform vec2 lo;uniform float wi;out vec3 w,N,C,I;out vec2 T;flat out float Y;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;${pc?'float ly=floor(c.a*255.+.5);if(ly==13.)w+=vec3(sin(wi*1.7+p.x*.9+p.z*.6),sin(wi*2.3+p.y*1.3)*.5,cos(wi*1.4+p.z*.8))*.035;else if(ly==19.)w.xz+=sin(wi*2.1+p.x+p.z*.7)*.05*(1.-fract(t.y*1.999));':''}N=mat3(M)*n.xyz;C=c.rgb;I=vec3(l.x*2.*lo.x,l.y*lo.y,l.z);T=t;Y=floor(c.a*255.+.5);gl_Position=VP*vec4(w,1.);}`;
/* Schichten: 2 Asphalt, 3 Pflaster, 4 Gehweg (nass spiegelnd), 11 Metall, 12 Wasser, 13 Laub, 15 Lack, 17 Fahrzeugfenster, ab 22 Fassaden, ab 29 Läden.
   Deckkraft der Fassaden: 1 Wand, etwa .75 Glas, nahe 0 nachts erleuchtet */
const NOISE=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),g.x),g.y);}
float pud(vec2 p){return smoothstep(.5,.66,ns(p*.33)*.62+ns(p*.95+7.)*.38);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
/* pc: Grafikstufe „Sehr hoch“ mit feinerem Relief, weichen Schatten auch von Fahrzeugen und Menschen, Wolken in den Scheiben und Pfützen */
const F1=(cut,pc)=>`${pc?NOISE+'uniform highp sampler2DShadow sd;uniform mat4 SD;uniform vec3 ey;uniform float don;':''}in vec3 w,N,C,I;in vec2 T;flat in float Y;uniform sampler2DArray tx;uniform highp sampler2DShadow sm;uniform mat4 SM;uniform vec3 hp,hd,sun,suc,sky,haz,top;uniform float hi,nig,fk,hq,tm,wt,sh;uniform vec4 tint;out vec4 o;
vec3 env(vec3 r){vec3 b=mix(haz*.42,haz*.6,smoothstep(-.02,.1,r.y));${pc?'float sk=.1+.2*ns(vec2(atan(r.x,r.z)*9.,3.));vec3 s=mix(haz,top,clamp(r.y*1.3,0.,1.));vec2 c=r.xz/(max(r.y,0.)+.2)*2.;float n=ns(c)*.6+ns(c*2.3)*.4;s=mix(s,mix(haz,vec3(1.),.5)*(1.-nig*.85),smoothstep(.42,.75,n)*.8);return r.y<-.02?haz*.22:mix(b*(.7+.5*ns(vec2(atan(r.x,r.z)*30.,r.y*16.))),s,smoothstep(sk,sk+.05,r.y));':'return r.y<-.02?haz*.22:mix(b,mix(haz,top,clamp(r.y*1.3,0.,1.)),smoothstep(.1,.34,r.y));'}}
void main(){vec2 tc=T;bool wat=Y==12.;if(wat)tc+=vec2(sin(tm*.5+T.y*5.)*.05+tm*.012,cos(tm*.4+T.x*4.)*.05);vec4 x=texture(tx,vec3(tc,Y));
${cut?(pc?'float cov=clamp((x.a-.42)/max(fwidth(x.a),.02)+.5,0.,1.);if(cov<.04)discard;x.a=1.;':'if(x.a<.42)discard;x.a=1.;'):''}
vec3 b=x.rgb*C*tint.rgb${cut&&pc?'*(Y==19.?1.45:1.12)':''};float d=length(w);vec3 v=w/max(d,.001),n=normalize(N);${cut?'':'if(dot(n,w)>0.)n=-n;'}vec3 g=n;float lu=dot(x.rgb,vec3(.33));
float gm=Y>21.5?smoothstep(.96,.8,x.a):0.,gs=Y==11.?.32:Y==15.?.4:Y==17.?.5:wat?.9:gm*.85;
if(wt>0.&&g.y>.8&&Y>1.5&&Y<4.5){float pf=smoothstep(.62,.3,lu)*wt;${pc?'pf=max(pf*.6,pud(w.xz+ey.xz)*wt);':''}gs=max(gs,.25*wt+.5*pf);b*=1.-.38*wt;}
${pc?`if(Y>.5&&d<90.&&Y!=13.&&Y!=15.&&Y!=19.&&Y!=14.){vec3 dx=dFdx(w),dy=dFdy(w);vec2 tx1=dFdx(tc),ty1=dFdy(tc);float dt=tx1.x*ty1.y-tx1.y*ty1.x;if(abs(dt)>1e-12){vec3 U=(dx*ty1.y-dy*tx1.y)/dt,V=(dy*tx1.x-dx*ty1.x)/dt;float e=max(1./1024.,length(vec2(length(tx1),length(ty1)))*.6);
float hx=dot(textureGrad(tx,vec3(tc+vec2(e,0.),Y),tx1,ty1).rgb,vec3(.33))-lu,hy=dot(textureGrad(tx,vec3(tc+vec2(0.,e),Y),tx1,ty1).rgb,vec3(.33))-lu;vec3 gr=U*(hx/e)/max(dot(U,U),1e-6)+V*(hy/e)/max(dot(V,V),1e-6);float gl=length(gr);gr*=min(1.,18./max(gl,.001));n=normalize(n-(gr-g*dot(gr,g))*.03*exp(-d*.03)*(1.-gm)*(gs>.3?.35:1.)*(1.-.8*wt*step(.8,g.y)));}}`:''}
if(${pc?'false&&':''}hq>.5&&Y>.5&&d<60.&&Y!=13.&&Y!=15.){vec3 dx=dFdx(w),dy=dFdy(w),p1=cross(dy,g),p2=cross(g,dx);float dt=dot(dx,p1);if(abs(dt)>1e-9){vec3 gr=(dFdx(lu)*p1+dFdy(lu)*p2)/dt;float gl=length(gr);gr*=min(1.,14./max(gl,.001));n=normalize(n-gr*.022*exp(-d*.05)*(1.-gm)*(gs>.3?.4:1.));}}
float ss=1.;if(sh>.5){vec4 q=SM*vec4(w+g*(.05+d*.0012),1.);vec3 s=q.xyz*.5+.5;float ed=max(abs(q.x),abs(q.y));if(ed<.98&&s.z<1.){s.z-=.0006;
 ss=${pc?'0.;float an=ign(gl_FragCoord.xy)*6.2832;for(int i=0;i<10;i++){float t=an+float(i)*2.39996,q=sqrt((float(i)+.5)/10.)*(.00042+.00012*d*.05);ss+=texture(sm,s+vec3(cos(t)*q,sin(t)*q,0.));}ss*=.1':'hq>.5?('}${pc?'':`texture(sm,s+vec3(.00035,.0001,0.))+texture(sm,s+vec3(-.0001,.00035,0.))+texture(sm,s+vec3(-.00035,-.0001,0.))+texture(sm,s+vec3(.0001,-.00035,0.)))*.25:texture(sm,s)`};ss=mix(ss,1.,smoothstep(.84,.97,ed));}${pc?'if(don>.5){vec4 z=SD*vec4(w+g*.03,1.);vec3 s2=z.xyz*.5+.5;float e2=max(abs(z.x),abs(z.y));if(e2<.98&&s2.z<1.){float an=ign(gl_FragCoord.xy+5.)*6.2832,k=0.;for(int i=0;i<8;i++){float t=an+float(i)*2.39996,q=sqrt((float(i)+.5)/8.)*.0011;k+=texture(sd,s2+vec3(cos(t)*q,sin(t)*q,-.0004));}ss*=mix(k*.125,1.,smoothstep(.8,.97,e2));}}':''}}
float nd=dot(n,sun);${cut?'nd=nd*.6+.4;':''}float ao=I.y;${pc&&cut?'vec3 tl=suc*pow(max(dot(v,sun),0.),3.)*.9*ss;':''}
vec3 li=vec3(1.,.83,.58)*I.x*(.8+.2*abs(dot(n,-v)))+ao*(mix(sky*.5+suc*.13,sky,n.y*.5+.5))+suc*max(nd,0.)*ss*min(1.,.35+ao)${pc&&cut?'+tl*ao':''};
vec3 r=w-hp;float e=length(r)+.01;vec3 q=r/e;float a=dot(q,hd),cn=hi*(smoothstep(.5,.99,a)*.35+smoothstep(.75,.99,a)*.65)*46./(34.+e*e*.045);
li+=vec3(1.,.95,.84)*cn*(.25+.75*max(dot(n,-q),0.));
vec3 sp=vec3(0.);if(gs>0.){vec3 R=reflect(v,n);float c=max(dot(n,-v),0.),fr=.07+.93*pow(1.-c,wat?3.:4.);sp=env(R)*gs*mix(fr,1.,gm*.22)*(.25+.75*ao)+suc*pow(max(dot(R,sun),0.),160.)*2.4*ss*gs+vec3(1.,.96,.88)*gs*pow(c,22.)*cn*.6+vec3(1.,.8,.55)*I.x*gs*.25*pow(1.-c,2.);b*=1.-gs*fr*.7;}
${pc?'if(gs<=0.&&wt<=0.&&Y<9.)sp+=suc*ss*pow(1.-max(dot(n,-v),0.),5.)*max(dot(reflect(v,n),sun),0.)*.35;':''}float on=Y>21.5&&x.a<.5?nig:0.,em=max(I.z,on);vec3 ec=Y>28.5&&Y!=37.?b*1.2:vec3(1.,.74,.42)*(.35+lu*1.6)*.9;vec3 k=mix(b*(li+.012)+sp,I.z>on?b*(1.2+1.3*step(.99,I.z)):ec,em);
float f=1.-exp(-d*d*fk);k=mix(k,haz,f*(1.-.7*em));o=vec4(k,${pc&&cut?'cov':'1.'})*tint.a;}`;
const P1=prog(V1(0),F1(0)),P1L=prog(V1(0),F1(1));
/* Grafikstufen (opt.gr): 1 Sparsam, 0 Hoch, 2 Sehr hoch. HI(): läuft „Sehr hoch“ gerade wirklich? */
let PX=null,sparen=false;const HI=()=>{if(opt.gr!==2||sparen||!HDR)return false;if(!PX)try{pcProgs()}catch(e){console.warn(e);sparen=true;return false}return true},GPU=(()=>{try{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch{return''}})(),SOFT=/swiftshader|llvmpipe|software|basic render/i.test(GPU);
const pcProgs=()=>PX||(PX={a:prog(V1(1),F1(0,1)),b:prog(V1(1),F1(1,1)),ao:prog(PV,AO),bl:prog(PV,AOB_),mix:prog(PV,MIX),end:prog(PV,ENDE)});
/* Schattenkarte der Sonne und weiche Bodenschatten unter Fahrzeugen */
const PS=prog(`in vec3 p;in vec2 t;in vec4 c;uniform mat4 M,VP;out vec2 T;flat out float Y;void main(){T=t;Y=floor(c.a*255.+.5);gl_Position=VP*M*vec4(p,1.);}`,`in vec2 T;flat in float Y;uniform sampler2DArray tx;out vec4 o;void main(){if((Y==13.||Y==19.)&&texture(tx,vec3(T,Y)).a<.42)discard;o=vec4(1.);}`);
const PB=prog(`in vec3 p;uniform mat4 M,VP;out vec2 T;void main(){T=p.xz;gl_Position=VP*M*vec4(p,1.);}`,`in vec2 T;uniform float k;out vec4 o;void main(){vec2 a=abs(T);float s=smoothstep(1.,.45,a.x)*smoothstep(1.,.72,a.y);o=vec4(vec3(1.-k*s),1.);}`);
const P2=prog(`in vec3 p;out vec2 q;void main(){q=p.xy;gl_Position=vec4(p.xy,.99999,1.);}`,
`in vec2 q;uniform vec3 r,u,f,top,haz;uniform vec2 as;uniform float nig,cl;uniform vec3 su,sl;out vec4 o;
float h(float n){return fract(sin(n)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),g.x),g.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 d=normalize(f+r*q.x*as.x+u*q.y*as.y);float y=max(d.y,0.);vec3 k=mix(haz,top,pow(clamp(y*1.7,0.,1.),.6));
vec2 c=d.xz/(y+.16)*1.5;float n=fb(c),m=fb(c+vec2(.16,.13));float cv=smoothstep(.54-cl*.34,.76-cl*.12,n)*smoothstep(.01,.17,y),lit=clamp(.72+(n-m)*3.2,0.,1.);
vec3 cc=mix(mix(haz*.74,top*.6+vec3(.22),.35),vec3(1.06,1.03,.98),lit)*(1.-nig*.86);k=mix(k,cc,cv*.9);{float g=max(dot(d,su),0.);k+=sl*(pow(g,6.)*.12+pow(g,90.)*.35*(1.-cv*.6)+smoothstep(.9994,.9997,g)*9.*(1.-cv));}
if(nig>.5&&y>.05)k+=step(.9965,h2(floor(d.xy*260.)+floor(d.z*90.)))*.6;
float a=atan(d.x,-d.z)*38.;float i=floor(a),b=.018+.05*h(i)*h(i*3.1)+.012*ns(vec2(a*.12,1.));if(d.y<b&&d.y>-.3){vec3 s=mix(haz*.72,top*.5,.25);float g=step(.35,fract(a*5.))*step(.4,fract(d.y*150.))*step(.55,h2(vec2(floor(a*5.),floor(d.y*150.))));k=mix(s,vec3(1.,.8,.45),g*nig*.7*step(0.,d.y));}
o=vec4(k,1.);}`);
const P3=prog(`in vec3 p;uniform mat4 VP;uniform vec3 mv;uniform vec2 z;uniform float sn;out float A;void main(){vec3 b=vec3(30.,18.,30.);vec3 q=mod(p*b+mv,b)-b*.5;A=1.;
if(sn<.5&&(gl_VertexID&1)==1)q+=vec3(z.x*.05,.7,z.y*.05);gl_Position=VP*vec4(q,1.);gl_PointSize=clamp(26./gl_Position.w,1.5,7.);}`,`in float A;uniform vec4 c;out vec4 o;void main(){o=c;}`);
/* Nachbearbeitung: Licht mit hohem Umfang, Überstrahlung, Farbkurve, Randabdunklung */
const PV='in vec3 p;out vec2 q;void main(){q=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}';
const Q1=prog(PV,`in vec2 q;uniform sampler2D a;uniform vec2 d;uniform float m;out vec4 o;void main(){vec3 c=vec3(0.);if(m<.5){for(int i=0;i<4;i++)c+=min(texture(a,q+d*vec2(i%2==0?-1.:1.,i<2?-1.:1.)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.5,l);}
else{c=texture(a,q).rgb*.227;c+=(texture(a,q+d*1.385).rgb+texture(a,q-d*1.385).rgb)*.316;c+=(texture(a,q+d*3.231).rgb+texture(a,q-d*3.231).rgb)*.0703;}o=vec4(c,1.);}`);
const Q2=prog(PV,`in vec2 q;uniform sampler2D a,b,c;uniform float bl,tm;out vec4 o;void main(){vec3 k=texture(a,q).rgb+(texture(b,q).rgb*.5+texture(c,q).rgb*.75)*bl;
k=max(k,0.);k=mix(k,k*k*(3.-2.*min(k,1.)),.12*step(k,vec3(1.)));k=1.-exp(-k*1.86);k=pow(k,vec3(.93,.95,.97));float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.13);
vec2 v=q-.5;k*=1.-dot(v,v)*.42;k+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.98,78.23)))*43758.5)-.5)*.016;o=vec4(k,1.);}`);
/* Zusatzbilder für „Sehr hoch“: Umgebungsverdeckung, Spiegelung auf nassem Boden, Regentropfen auf der Frontscheibe */
const VIEWP=`uniform sampler2D z;uniform vec3 cr,cu,cf;uniform vec4 ck;
float dep(vec2 q){return ck.w/(textureLod(z,q,0.).r*2.-1.+ck.z);}
vec3 pos(vec2 q){float d=dep(q);vec2 c=q*2.-1.;return cf*d+cr*(c.x*ck.x*d)+cu*(c.y*ck.y*d);}
vec3 pro(vec3 p){float d=dot(p,cf);return vec3(vec2(dot(p,cr)/ck.x,dot(p,cu)/ck.y)/d*.5+.5,d);}
vec3 nrm(vec2 q,vec3 p,vec2 e){vec3 a=pos(q+vec2(e.x,0.))-p,b=p-pos(q-vec2(e.x,0.)),c=pos(q+vec2(0.,e.y))-p,d=p-pos(q-vec2(0.,e.y));return normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));}
`;
const AO=NOISE+VIEWP+`in vec2 q;uniform vec2 e;out vec4 o;void main(){vec2 q0=(floor(q/e)+.5)*e;float d=dep(q0);if(d>110.){o=vec4(1.,d,0.,1.);return;}vec3 p=pos(q0),n=nrm(q0,p,e);float a=ign(gl_FragCoord.xy)*6.2832,s=0.;
for(int k=0;k<2;k++){float R=k==0?.45:1.9,rad=min(R/(d*ck.y)*.5,.16),m=0.;for(int i=0;i<8;i++){float t=a+float(i)*2.39996+float(k),r=rad*sqrt((float(i)+.6)/8.);vec2 c=q0+vec2(cos(t)*ck.y/ck.x,sin(t))*r;vec3 v=pos(c)-p;float l=dot(v,v);m+=max(0.,dot(v,n)-.012*d*.12-.015)/(l+.02*R)*smoothstep(R*R*2.2,R*R*.4,l)*R;}s+=m/8.*(k==0?1.1:1.25);}
o=vec4(mix(clamp(1.-s,.22,1.),1.,smoothstep(60.,110.,d)),d,0.,1.);}`;
const AOB_=`in vec2 q;uniform sampler2D a;uniform vec2 e;out vec4 o;void main(){vec4 c=textureLod(a,q,0.);float s=c.r*.2,w=.2;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec4 t=textureLod(a,q+e*float(i*k),0.);float g=(.2-.04*float(i))*exp(-abs(t.g-c.g)*14./(1.+c.g*.25));s+=t.r*g;w+=g;}o=vec4(s/w,c.g,0.,1.);}`;
const MIX=NOISE+VIEWP+`in vec2 q;uniform sampler2D a,b;uniform vec2 e;uniform vec4 inset;uniform vec3 ey;uniform float wt,tm;out vec4 o;
void main(){vec3 k=textureLod(a,q,0.).rgb;if(q.x>inset.x&&q.y>inset.y&&q.x<inset.z&&q.y<inset.w){o=vec4(k,1.);return;}
float l=max(k.r,max(k.g,k.b)),ao=textureLod(b,q,0.).r;float d=dep(q);
if(wt>0.&&d<120.){vec3 p=pos(q),n=nrm(q,p,e);if(n.y>.93){vec3 v=normalize(p);vec2 g=p.xz+ey.xz;float pu=pud(g),gr=smoothstep(1.04,1.2,k.g/max(max(k.r,k.b),.001));
 // Ringe der Regentropfen in den Pfützen
 vec2 rp=vec2(0.);if(d<26.)for(int i=0;i<2;i++){vec2 c=g*2.6+float(i)*vec2(.5,.31),id=floor(c),f=fract(c)-.5;float h=h2(id+float(i)*17.),t=fract(tm*1.3+h);f-=(vec2(h,fract(h*7.))-.5)*.5;float r=length(f);rp+=f/max(r,.01)*sin((r-t*.5)*50.)*smoothstep(.06,0.,abs(r-t*.5))*(1.-t);}
 float jit=ign(gl_FragCoord.xy)-.5;vec3 N=normalize(vec3(rp.x*.05,1.,rp.y*.05));vec3 R=reflect(v,N);float st=.12+d*.012,t=st*(1.+jit*.5),hit=0.;vec2 uv=vec2(0.);
 for(int i=0;i<34;i++){vec3 s=pro(p+R*t);if(s.z<.1||s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float z0=dep(s.xy);if(s.z>z0+.02&&s.z<z0+st*1.6+.35){float a0=t-st,b0=t;for(int j=0;j<5;j++){float m=(a0+b0)*.5;vec3 y=pro(p+R*m);if(y.z>dep(y.xy)+.01)b0=m;else a0=m;}uv=pro(p+R*b0).xy;hit=1.;break;}st*=1.17;t+=st;}
 float fr=.05+.95*pow(1.-max(dot(-v,N),0.),4.);float gl=mix(.38,1.15,pu)*(1.-gr*.9)*wt;if(hit>0.){vec2 b2=smoothstep(vec2(0.),vec2(.08),uv)*smoothstep(vec2(1.),vec2(.92),uv);float sp=min(.03,mix(.5,.05,pu)*t*.012);vec3 c=textureLod(a,uv,0.).rgb*.3;for(int i=1;i<4;i++){vec2 y=vec2(0.,sp*float(i));c+=(textureLod(a,uv+y,0.).rgb+textureLod(a,uv-y,0.).rgb)*(.167-.025*float(i));}k=mix(k,c*.92,clamp(fr*gl*1.5,0.,.85)*b2.x*b2.y);}}}
k*=mix(ao,1.,smoothstep(.9,1.8,l));o=vec4(k,1.);}`;
const ENDE=NOISE+`in vec2 q;uniform sampler2D a,b,c;uniform float bl,tm,ra,as,wi;uniform vec2 e;out vec4 o;
vec3 tropf(vec2 u,float sc,float t){vec2 g=u*sc,id=floor(g);float h=h2(id+sc),k=h2(id*1.7+3.);vec2 c=(vec2(h,k)-.5)*.6,f=fract(g)-.5-c;f.y*=.82;float r=mix(.04,.17,pow(fract(h*13.7),3.))*step(.5,k),l=length(f)/max(r,.001);return vec3(f/max(r,.001),1.)*smoothstep(1.,.8,l);}
void main(){vec2 p=q;float dr=0.,arm=0.;vec3 hl=vec3(0.);
if(ra>0.){vec2 u=vec2((q.x-.5)*as,q.y+.16);float w=atan(u.x,u.y),R=length(u),ph=mod(wi,3.6),A=1.02,sw=ph<1.6?-A+2.*A*smoothstep(0.,1.,ph/1.6):ph<2.?A:A-2.*A*smoothstep(0.,1.,(ph-2.)/1.6);
 float tw=abs(w)<A&&R>.3&&R<1.12?(ph<1.6?(w<sw?.1+(sw-w)*.55:1.9+(w-sw)*.4):(w>sw?.1+(w-sw)*.55:1.9)):9.;float al=smoothstep(.05,2.2,tw);
 vec2 s=vec2(q.x*as,q.y);vec3 a1=tropf(s,17.,tm)+tropf(s+3.7,31.,tm)*.8;vec2 fl=s;fl.y+=wi*.05*(.4+h2(vec2(floor(s.x*9.),1.)));vec3 a2=tropf(fl*vec2(1.,.75)+9.,13.,tm);vec3 t=a1*step(.35,al)*al+a2*step(.7,al)*.9;
 dr=length(t.xy);p-=t.xy*vec2(1./as,1.)*.05*(1.-.4*dr);hl=vec3(.16)*smoothstep(.35,.0,length(t.xy-vec2(-.35,.45)))*t.z;
 float aw=abs(w-sw)*R;arm=(1.-smoothstep(.0045,.0065,aw))*step(R,1.12);}
vec3 k=texture(a,p).rgb;if(ra<=0.){vec3 m=(texture(a,q+vec2(e.x,0.)).rgb+texture(a,q-vec2(e.x,0.)).rgb+texture(a,q+vec2(0.,e.y)).rgb+texture(a,q-vec2(0.,e.y)).rgb)*.25;k=max(k+clamp((k-m)*.42,-.12,.12),0.);}
k+=(texture(b,p).rgb*.5+texture(c,p).rgb*.75)*bl;k=k*(1.-dr*.12)+hl*k;k=mix(k,vec3(.012),arm);
k=max(k,0.);k=mix(k,k*k*(3.-2.*min(k,1.)),.16*step(k,vec3(1.)));k=1.-exp(-k*1.9);k=pow(k,vec3(.93,.95,.97));float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.16);
vec2 v=q-.5;k*=1.-dot(v,v)*.42;k+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.98,78.23)))*43758.5)-.5)*.012;o=vec4(k,1.);}`;
let CAMI=null,INSET=[2,2,2,2];
let FB=null;const HDR=gl.getExtension('EXT_color_buffer_float');
function target(w,h,ms,z,fmt){const f=gl.createFramebuffer(),fm=fmt||HDR?gl.R11F_G11F_B10F:gl.RGBA8;gl.bindFramebuffer(gl.FRAMEBUFFER,f);let t=null,r=null,d=null;
  if(ms){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,fm,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r)}
  else{t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fm,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}
  if(z){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;return{f,t,r,d,w,h,ok}}
const tdel=o=>{if(!o)return;gl.deleteFramebuffer(o.f);if(o.t)gl.deleteTexture(o.t);for(const r of[o.r,o.d])if(r)gl.deleteRenderbuffer(r)};
const FBK=['m','a','b1','b2','c1','c2','o1','o2','d'];
function frameTargets(w,h,hq){if(FB&&FB.w===w&&FB.h===h&&FB.hq===hq)return;if(FB){for(const k of FBK)tdel(FB[k]);if(FB.z)gl.deleteTexture(FB.z)}
  const s=Math.min(hq?4:2,gl.getParameter(gl.MAX_SAMPLES)),q=n=>[Math.max(1,w/n|0),Math.max(1,h/n|0)];FB={w,h,hq,m:target(w,h,s,true),a:target(w,h,0),b1:target(...q(4),0),b2:target(...q(4),0),c1:target(...q(16),0),c2:target(...q(16),0)};
  if(hq>1){const z=FB.z=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,z);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,FB.a.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0);FB.o1=target(...q(2),0,0,gl.RGBA16F);FB.o2=target(...q(2),0,0,gl.RGBA16F);FB.d=target(w,h,0)}
  if(!FB.m.ok||!FB.a.ok){for(const k of FBK)tdel(FB[k]);FB={w,h,hq,off:true}}}
const frameBegin=(w,h,hq)=>{frameTargets(w,h,hq);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.off?null:FB.m.f)};
function frameEnd(){if(FB.off)return;const{w,h}=FB;gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.m.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.a.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|(FB.z?gl.DEPTH_BUFFER_BIT:0),gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  gl.bindVertexArray(skb);const bt=(i,t)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)},ps=(src,dst,dx,dy,m)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);bt(0,src.t);gl.uniform1i(Q1.u.a,1);gl.uniform2f(Q1.u.d,dx/src.w,dy/src.h);gl.uniform1f(Q1.u.m,m);gl.drawArrays(gl.TRIANGLES,0,3)};
  let A0=FB.a;const pc=FB.z&&CAMI;if(pc){const X=pcProgs(),E=ENV[wet],set=(p,dst)=>{gl.useProgram(p.p);const U=p.u;gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);if(U.cr){gl.uniform3fv(U.cr,CAMI.r);gl.uniform3fv(U.cu,CAMI.u);gl.uniform3fv(U.cf,CAMI.f);gl.uniform4f(U.ck,CAMI.tx,CAMI.ty,CAMI.A,CAMI.B);gl.uniform1i(U.z,2)}return U};
   let U=set(X.ao,FB.o1);bt(1,FB.z);gl.uniform2f(U.e,1/w,1/h);gl.drawArrays(gl.TRIANGLES,0,3);
   for(const[a,b,x,y]of[[FB.o1,FB.o2,1,0],[FB.o2,FB.o1,0,1]]){U=set(X.bl,b);bt(0,a.t);gl.uniform1i(U.a,1);gl.uniform2f(U.e,x/a.w,y/a.h);gl.drawArrays(gl.TRIANGLES,0,3)}
   U=set(X.mix,FB.d);bt(0,FB.a.t);bt(1,FB.z);bt(2,FB.o1.t);gl.uniform1i(U.a,1);gl.uniform1i(U.b,3);gl.uniform2f(U.e,1/w,1/h);gl.uniform4f(U.inset,...INSET);gl.uniform3f(U.ey,CAMI.eye[0]%4096,0,CAMI.eye[2]%4096);gl.uniform1f(U.wt,E.wt||0);gl.uniform1f(U.tm,performance.now()/1000%1000);gl.drawArrays(gl.TRIANGLES,0,3);A0=FB.d}
  gl.useProgram(Q1.p);ps(A0,FB.b1,1,1,0);ps(FB.b1,FB.b2,1,0,1);ps(FB.b2,FB.b1,0,1,1);ps(FB.b1,FB.c1,1.4,0,1);ps(FB.c1,FB.c2,0,1.2,1);ps(FB.c2,FB.c1,1,0,1);ps(FB.c1,FB.c2,0,1,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);const L=pc?PX.end:Q2;gl.useProgram(L.p);bt(0,A0.t);bt(1,FB.b1.t);bt(2,FB.c2.t);gl.uniform1i(L.u.a,1);gl.uniform1i(L.u.b,2);gl.uniform1i(L.u.c,3);gl.uniform1f(L.u.bl,1);gl.uniform1f(L.u.tm,performance.now()%977);if(pc){gl.uniform1f(L.u.ra,wet===2&&view===0&&!calm?1:0);gl.uniform1f(L.u.as,w/h);gl.uniform1f(L.u.wi,performance.now()/1000%3600);gl.uniform2f(L.u.e,1/w,1/h)}gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}
const MAXV=65532,ibo=gl.createBuffer();{const a=new Uint16Array(MAXV/4*6);for(let i=0,j=0;i<MAXV;i+=4){a[j++]=i;a[j++]=i+1;a[j++]=i+2;a[j++]=i;a[j++]=i+2;a[j++]=i+3}gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW)}

/* Geometrie-Sammler: alles sind Vierecke, 32 Byte je Ecke. Licht L = Lampenlicht, O = Himmelslicht, E = Eigenleuchten */
const buf=new ArrayBuffer(MAXV*32),bf=new Float32Array(buf),bu=new Uint8Array(buf),bi=new Int8Array(buf);
let nv=0,cr=255,cg=255,cb=255,ly=0,lL=0,lO=1,lE=0,ox=0,oy=0,oz=0,LAMPS=null,AOB=null,OUT=null;
const col=(a,g,b)=>{if(g===undefined){cr=clamp(a[0],0,255);cg=clamp(a[1],0,255);cb=clamp(a[2],0,255)}else{cr=clamp(a,0,255);cg=clamp(g,0,255);cb=clamp(b,0,255)}},lay=(n,L=0,O=1,E=0)=>{ly=n;lL=L;lO=O;lE=E};
let QO=null; // Himmelslicht an beiden Längskanten, für weiche Schatten an Hauswänden
function vtx(q,nx,ny,nz,u,v,L){if(nv>=MAXV)return;const i=nv*8,j=nv*32;bf[i]=q[0]-ox;bf[i+1]=q[1]-oy;bf[i+2]=q[2]-oz;bf[i+3]=u;bf[i+4]=v;let O=lO;
  if(AOB!==null)O*=.62+.38*clamp((q[1]-AOB)/4.5,0,1);
  if(LAMPS)for(const l of LAMPS){const x=l[0]-q[0],y=l[1]-q[1],z=l[2]-q[2],d=x*x+y*y+z*z;if(d<900){const m=Math.sqrt(d),c=Math.abs(nx*x+ny*y+nz*z)/m;L+=l[3]*(.3+.7*c)*34/(26+d)*(1-d/900)}}
  bi[j+20]=nx*127;bi[j+21]=ny*127;bi[j+22]=nz*127;bu[j+24]=cr;bu[j+25]=cg;bu[j+26]=cb;bu[j+27]=ly;bu[j+28]=clamp(L*127,0,255);bu[j+29]=O*255;bu[j+30]=lE*255;nv++}
function quad(a,b,c,d,u0=0,v0=0,u1=1,v1=1,La=lL,Lb=lL,Lc=Lb,Ld=La){if(OUT&&nv>MAXV-8)OUT();let x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=d[0]-a[0],y2=d[1]-a[1],z2=d[2]-a[2];
  if(Math.abs(x1)+Math.abs(y1)+Math.abs(z1)<1e-6){x1=c[0]-a[0];y1=c[1]-a[1];z1=c[2]-a[2]}
  if(Math.abs(x2)+Math.abs(y2)+Math.abs(z2)<1e-6){x2=c[0]-a[0];y2=c[1]-a[1];z2=c[2]-a[2]}
  let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const m=Math.hypot(x,y,z)||1;x/=m;y/=m;z/=m;
  if(QO)lO=QO[0];vtx(a,x,y,z,u0,v0,La);vtx(b,x,y,z,u1,v0,Lb);if(QO)lO=QO[1];vtx(c,x,y,z,u1,v1,Lc);vtx(d,x,y,z,u0,v1,Ld)}
const mesh=()=>{nv=nv>>2<<2;const n=nv,vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,0,n*32),gl.STATIC_DRAW);
  const A=(i,s,t,nr,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,t,nr,32,o)};A(0,3,gl.FLOAT,false,0);A(1,2,gl.FLOAT,false,12);A(2,4,gl.BYTE,true,20);A(3,4,gl.UNSIGNED_BYTE,true,24);A(4,4,gl.UNSIGNED_BYTE,true,28);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bindVertexArray(null);nv=0;return{vao,b,n:n/4*6,o:[ox,oy,oz]}};
const free=m=>{gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.b)};


let SH=null,SD=null; // Sonne auf die Stadt; bei „Sehr hoch“ dazu eine zweite Karte für alles, was sich bewegt
function shadowTarget(n){if(SH&&SH.n===n)return SH;if(SH){gl.deleteTexture(SH.t);gl.deleteFramebuffer(SH.f)}return SH=depthMap(n)}
function depthMap(n){const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return{t,f,n,m:new Float32Array(16),x:1e9,z:1e9,key:''}}
