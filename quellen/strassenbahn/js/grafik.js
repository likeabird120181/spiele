'use strict';
/* ───── WebGL ───── */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<h1>Kein WebGL 2</h1><p>Dieses Gerät oder dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome oder die Claude-App aktualisieren.</p>';throw Error('webgl2')}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DArray;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  ['p','t','n','c','l'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const V1=`in vec3 p;in vec2 t;in vec4 n;in vec4 c;in vec4 l;uniform mat4 M,VP;uniform vec2 lo;out vec3 w,N,C,I;out vec2 T;flat out float Y;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;N=mat3(M)*n.xyz;C=c.rgb;I=vec3(l.x*2.*lo.x,l.y*lo.y,l.z);T=t;Y=floor(c.a*255.+.5);gl_Position=VP*q;}`;
/* Schichten: 2 Asphalt, 3 Pflaster, 4 Gehweg (nass spiegelnd), 11 Metall, 12 Wasser, 13 Laub, 15 Lack, 17 Fahrzeugfenster, ab 22 Fassaden, ab 29 Läden.
   Deckkraft der Fassaden: 1 Wand, etwa .75 Glas, nahe 0 nachts erleuchtet */
const F1=cut=>`in vec3 w,N,C,I;in vec2 T;flat in float Y;uniform sampler2DArray tx;uniform highp sampler2DShadow sm;uniform mat4 SM;uniform vec3 hp,hd,sun,suc,sky,haz,top;uniform float hi,nig,fk,hq,tm,wt,sh;uniform vec4 tint;out vec4 o;
vec3 env(vec3 r){vec3 b=mix(haz*.42,haz*.6,smoothstep(-.02,.1,r.y));return r.y<-.02?haz*.22:mix(b,mix(haz,top,clamp(r.y*1.3,0.,1.)),smoothstep(.1,.34,r.y));}
void main(){vec2 tc=T;bool wat=Y==12.;if(wat)tc+=vec2(sin(tm*.5+T.y*5.)*.05+tm*.012,cos(tm*.4+T.x*4.)*.05);vec4 x=texture(tx,vec3(tc,Y));
${cut?'if(x.a<.42)discard;x.a=1.;':''}
vec3 b=x.rgb*C*tint.rgb;float d=length(w);vec3 v=w/max(d,.001),n=normalize(N);${cut?'':'if(dot(n,w)>0.)n=-n;'}vec3 g=n;float lu=dot(x.rgb,vec3(.33));
float gm=Y>21.5?smoothstep(.96,.8,x.a):0.,gs=Y==11.?.32:Y==15.?.4:Y==17.?.5:wat?.9:gm*.85;
if(wt>0.&&g.y>.8&&Y>1.5&&Y<4.5){float pf=smoothstep(.62,.3,lu)*wt;gs=max(gs,.25*wt+.5*pf);b*=1.-.38*wt;}
if(hq>.5&&Y>.5&&d<60.&&Y!=13.&&Y!=15.){vec3 dx=dFdx(w),dy=dFdy(w),p1=cross(dy,g),p2=cross(g,dx);float dt=dot(dx,p1);if(abs(dt)>1e-9){vec3 gr=(dFdx(lu)*p1+dFdy(lu)*p2)/dt;float gl=length(gr);gr*=min(1.,14./max(gl,.001));n=normalize(n-gr*.022*exp(-d*.05)*(1.-gm)*(gs>.3?.4:1.));}}
float ss=1.;if(sh>.5){vec4 q=SM*vec4(w+g*(.05+d*.0012),1.);vec3 s=q.xyz*.5+.5;float ed=max(abs(q.x),abs(q.y));if(ed<.98&&s.z<1.){s.z-=.0006;
 ss=hq>.5?(texture(sm,s+vec3(.00035,.0001,0.))+texture(sm,s+vec3(-.0001,.00035,0.))+texture(sm,s+vec3(-.00035,-.0001,0.))+texture(sm,s+vec3(.0001,-.00035,0.)))*.25:texture(sm,s);ss=mix(ss,1.,smoothstep(.84,.97,ed));}}
float nd=dot(n,sun);${cut?'nd=nd*.6+.4;':''}float ao=I.y;
vec3 li=vec3(1.,.83,.58)*I.x*(.8+.2*abs(dot(n,-v)))+ao*(mix(sky*.5+suc*.13,sky,n.y*.5+.5))+suc*max(nd,0.)*ss*min(1.,.35+ao);
vec3 r=w-hp;float e=length(r)+.01;vec3 q=r/e;float a=dot(q,hd),cn=hi*(smoothstep(.5,.99,a)*.35+smoothstep(.75,.99,a)*.65)*46./(34.+e*e*.045);
li+=vec3(1.,.95,.84)*cn*(.25+.75*max(dot(n,-q),0.));
vec3 sp=vec3(0.);if(gs>0.){vec3 R=reflect(v,n);float c=max(dot(n,-v),0.),fr=.07+.93*pow(1.-c,wat?3.:4.);sp=env(R)*gs*mix(fr,1.,gm*.22)*(.25+.75*ao)+suc*pow(max(dot(R,sun),0.),160.)*2.4*ss*gs+vec3(1.,.96,.88)*gs*pow(c,22.)*cn*.6+vec3(1.,.8,.55)*I.x*gs*.25*pow(1.-c,2.);b*=1.-gs*fr*.7;}
float on=Y>21.5&&x.a<.5?nig:0.,em=max(I.z,on);vec3 ec=Y>28.5&&Y!=37.?b*1.2:vec3(1.,.74,.42)*(.35+lu*1.6)*.9;vec3 k=mix(b*(li+.012)+sp,I.z>on?b*(1.2+1.3*step(.99,I.z)):ec,em);
float f=1.-exp(-d*d*fk);k=mix(k,haz,f*(1.-.7*em));o=vec4(k,1.)*tint.a;}`;
const P1=prog(V1,F1(0)),P1L=prog(V1,F1(1));
/* Schattenkarte der Sonne und weiche Bodenschatten unter Fahrzeugen */
const PS=prog(`in vec3 p;in vec2 t;in vec4 c;uniform mat4 M,VP;out vec2 T;flat out float Y;void main(){T=t;Y=floor(c.a*255.+.5);gl_Position=VP*M*vec4(p,1.);}`,`in vec2 T;flat in float Y;uniform sampler2DArray tx;out vec4 o;void main(){if((Y==13.||Y==19.)&&texture(tx,vec3(T,Y)).a<.42)discard;o=vec4(1.);}`);
const PB=prog(`in vec3 p;uniform mat4 M,VP;out vec2 T;void main(){T=p.xz;gl_Position=VP*M*vec4(p,1.);}`,`in vec2 T;uniform float k;out vec4 o;void main(){vec2 a=abs(T);float s=smoothstep(1.,.45,a.x)*smoothstep(1.,.72,a.y);o=vec4(vec3(1.-k*s),1.);}`);
const P2=prog(`in vec3 p;out vec2 q;void main(){q=p.xy;gl_Position=vec4(p.xy,.99999,1.);}`,
`in vec2 q;uniform vec3 r,u,f,top,haz;uniform vec2 as;uniform float nig,cl;out vec4 o;
float h(float n){return fract(sin(n)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),g.x),g.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec3 d=normalize(f+r*q.x*as.x+u*q.y*as.y);float y=max(d.y,0.);vec3 k=mix(haz,top,pow(clamp(y*1.7,0.,1.),.6));
vec2 c=d.xz/(y+.16)*1.5;float n=fb(c),m=fb(c+vec2(.16,.13));float cv=smoothstep(.54-cl*.34,.76-cl*.12,n)*smoothstep(.01,.17,y),lit=clamp(.72+(n-m)*3.2,0.,1.);
vec3 cc=mix(mix(haz*.74,top*.6+vec3(.22),.35),vec3(1.06,1.03,.98),lit)*(1.-nig*.86);k=mix(k,cc,cv*.9);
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
let FB=null;const HDR=gl.getExtension('EXT_color_buffer_float');
function target(w,h,ms,z){const f=gl.createFramebuffer(),fm=HDR?gl.R11F_G11F_B10F:gl.RGBA8;gl.bindFramebuffer(gl.FRAMEBUFFER,f);let t=null,r=null,d=null;
  if(ms){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,fm,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r)}
  else{t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fm,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}
  if(z){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;return{f,t,r,d,w,h,ok}}
const tdel=o=>{if(!o)return;gl.deleteFramebuffer(o.f);if(o.t)gl.deleteTexture(o.t);for(const r of[o.r,o.d])if(r)gl.deleteRenderbuffer(r)};
function frameTargets(w,h,hq){if(FB&&FB.w===w&&FB.h===h&&FB.hq===hq)return;if(FB)for(const k of['m','a','b1','b2','c1','c2'])tdel(FB[k]);
  const s=Math.min(hq?4:2,gl.getParameter(gl.MAX_SAMPLES)),q=n=>[Math.max(1,w/n|0),Math.max(1,h/n|0)];FB={w,h,hq,m:target(w,h,s,true),a:target(w,h,0),b1:target(...q(4),0),b2:target(...q(4),0),c1:target(...q(16),0),c2:target(...q(16),0)};
  if(!FB.m.ok||!FB.a.ok){for(const k of['m','a','b1','b2','c1','c2'])tdel(FB[k]);FB={w,h,hq,off:true}}}
const frameBegin=(w,h,hq)=>{frameTargets(w,h,hq);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.off?null:FB.m.f)};
function frameEnd(){if(FB.off)return;const{w,h}=FB;gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.m.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.a.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  gl.bindVertexArray(skb);const bt=(i,t)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)},ps=(src,dst,dx,dy,m)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);bt(0,src.t);gl.uniform1i(Q1.u.a,1);gl.uniform2f(Q1.u.d,dx/src.w,dy/src.h);gl.uniform1f(Q1.u.m,m);gl.drawArrays(gl.TRIANGLES,0,3)};
  gl.useProgram(Q1.p);ps(FB.a,FB.b1,1,1,0);ps(FB.b1,FB.b2,1,0,1);ps(FB.b2,FB.b1,0,1,1);ps(FB.b1,FB.c1,1.4,0,1);ps(FB.c1,FB.c2,0,1.2,1);ps(FB.c2,FB.c1,1,0,1);ps(FB.c1,FB.c2,0,1,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(Q2.p);bt(0,FB.a.t);bt(1,FB.b1.t);bt(2,FB.c2.t);gl.uniform1i(Q2.u.a,1);gl.uniform1i(Q2.u.b,2);gl.uniform1i(Q2.u.c,3);gl.uniform1f(Q2.u.bl,1);gl.uniform1f(Q2.u.tm,performance.now()%977);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0)}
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


let SH=null;
function shadowTarget(n){if(SH&&SH.n===n)return SH;if(SH){gl.deleteTexture(SH.t);gl.deleteFramebuffer(SH.f)}const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);return SH={t,f,n,m:new Float32Array(16),x:1e9,z:1e9,key:''}}
