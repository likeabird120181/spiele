'use strict';
/* ───── WebGL ───── */
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.innerHTML='<h1>Kein WebGL 2</h1><p>Dieses Gerät oder dieser Browser kann die 3D-Ansicht nicht darstellen. Bitte Chrome oder die Claude-App aktualisieren.</p>';throw Error('webgl2')}
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DArray;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  ['p','t','n','c','l'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const P1=prog(`in vec3 p;in vec2 t;in vec4 n;in vec4 c;in vec4 l;uniform mat4 M,VP;uniform vec2 lo;out vec3 w,N,C,I;out vec2 T;flat out float Y;
void main(){vec4 q=M*vec4(p,1.);w=q.xyz;N=mat3(M)*n.xyz;C=c.rgb;I=vec3(l.x*2.*lo.x,l.y*lo.y,l.z);T=t;Y=floor(c.a*255.+.5);gl_Position=VP*q;}`,
`in vec3 w,N,C,I;in vec2 T;flat in float Y;uniform sampler2DArray tx;uniform vec3 hp,hd,sun,suc,sky,haz;uniform float hi,nig,fk,hq,tm;uniform vec4 tint;out vec4 o;
void main(){vec2 tc=T;bool wat=Y==21.;if(wat)tc+=vec2(sin(tm*.5+T.y*5.)*.05+tm*.012,cos(tm*.4+T.x*4.)*.05);vec4 x=texture(tx,vec3(tc,Y));vec3 b=x.rgb*C*tint.rgb;float d=length(w);vec3 v=w/max(d,.001),n=N/max(length(N),1e-4);if(dot(N,N)<1e-6)n=-v;if(dot(n,w)>0.)n=-n;vec3 g=n;
// Glanz je Werkstoff und Relief aus der Texturhelligkeit
float gs=Y==6.?.55:Y==16.?.75:Y==4.?.4:Y==17.?.5:Y==20.?.45:Y==5.?.25:Y==18.?.6:wat?.9:Y==9.?.2:0.;vec3 rf=vec3(0.);
if(hq>.5&&Y>.5&&d<70.){vec3 dx=dFdx(w),dy=dFdy(w),p1=cross(dy,g),p2=cross(g,dx);float dt=dot(dx,p1);if(abs(dt)>1e-9){float h=dot(x.rgb,vec3(.33));vec3 gr=(dFdx(h)*p1+dFdy(h)*p2)/dt;float gl=length(gr);gr*=min(1.,14./max(gl,.001));n=normalize(n-gr*.02*exp(-d*.045)*(gs>.5?.35:1.));
 if((Y==6.||Y==16.)&&g.y>.9&&I.x>.3){vec2 ta=dFdx(T),tb=dFdy(T);vec3 gu=(p1*ta.x+p2*tb.x)/dt,gv=(p1*ta.y+p2*tb.y)/dt;vec3 r=reflect(v,normalize(mix(g,n,.12)));float t=3.4/max(r.y,.04);vec2 q=T+vec2(dot(r,gu),dot(r,gv))*t;float st=smoothstep(.2,.03,abs(fract(q.y+.1)-.5))*smoothstep(.0,.08,fract(q.x*.8))*exp(-t*.035);rf=vec3(1.,.97,.9)*st*(.1+.7*pow(1.-clamp(-dot(v,g),0.,1.),3.))*I.x*gs*1.5;}}}
vec3 li=vec3(1.,.96,.89)*I.x*(.74+.16*n.y+.16*abs(dot(n,-v)))+I.y*(sky*(.75+.25*n.y)+suc*max(dot(n,sun),0.));
vec3 r=w-hp;float e=length(r)+.01;vec3 q=r/e;float a=dot(q,hd),cn=hi*(smoothstep(.5,.99,a)*.35+smoothstep(.75,.99,a)*.65)*46./(34.+e*e*.045);
li+=vec3(1.,.95,.84)*cn*(.25+.75*max(dot(n,-q),0.));
vec3 sp=vec3(1.,.96,.88)*gs*(pow(max(dot(n,-v),0.),22.)*cn*.7+pow(max(reflect(v,n).y,0.),14.)*I.x*.35)+rf;
if(wat)sp+=mix(sky,haz,.6)*pow(1.-clamp(-dot(v,n),0.,1.),2.)*I.y*.8+suc*pow(max(dot(reflect(v,n),sun),0.),60.)*1.5;
float em=max(I.z,(1.-x.a)*nig*I.y);vec3 k=mix(b*(li+.018)+sp,b*(1.2+1.3*step(.99,I.z))+x.rgb*(1.-x.a)*.8,em);
float f=1.-exp(-d*d*mix(9e-6,fk,I.y));k=mix(k,mix(vec3(.014,.016,.018),haz,I.y),f*(1.-.75*I.z));o=vec4(clamp(k,0.,40.),1.)*tint.a;}`);
const P2=prog(`in vec3 p;out vec2 q;void main(){q=p.xy;gl_Position=vec4(p.xy,.99999,1.);}`,
`in vec2 q;uniform vec3 r,u,f,top,haz;uniform vec2 as;uniform float nig,cl;out vec4 o;
float h(float n){return fract(sin(n)*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),g.x),g.y);}
void main(){vec3 d=normalize(f+r*q.x*as.x+u*q.y*as.y);float y=max(d.y,0.);vec3 k=mix(haz,top,pow(clamp(y*1.7,0.,1.),.6));
vec2 c=d.xz/(y+.12)*1.6;float n=ns(c)*.6+ns(c*2.3)*.3+ns(c*5.)*.1;k=mix(k,mix(vec3(1.),haz,.25)*(1.-nig*.85),smoothstep(.62-cl*.35,.95-cl*.2,n)*.75*smoothstep(0.,.15,y));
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
k=max(k,0.);k=mix(k,k*k*(3.-2.*min(k,1.)),.12*step(k,vec3(1.)));k=1.-exp(-k*1.72);k=pow(k,vec3(.93,.95,.97));float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.13);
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

/* Geometrie-Sammler: alles sind Vierecke, 32 Byte je Ecke */
const buf=new ArrayBuffer(MAXV*32),bf=new Float32Array(buf),bu=new Uint8Array(buf),bi=new Int8Array(buf);
let nv=0,cr=255,cg=255,cb=255,ly=0,lL=.5,lO=0,lE=0,ox=0,oy=0,oz=0;
const col=(a,g,b)=>{if(g===undefined){cr=a[0];cg=a[1];cb=a[2]}else{cr=Math.min(255,a);cg=Math.min(255,g);cb=Math.min(255,b)}},lay=(n,L,O=0,E=0)=>{ly=n;lL=L;lO=O;lE=E};
function vtx(q,nx,ny,nz,u,v,L){if(nv>=MAXV)return;const i=nv*8,j=nv*32;bf[i]=q[0]-ox;bf[i+1]=q[1]-oy;bf[i+2]=q[2]-oz;bf[i+3]=u;bf[i+4]=v;
  bi[j+20]=nx*127;bi[j+21]=ny*127;bi[j+22]=nz*127;bu[j+24]=cr;bu[j+25]=cg;bu[j+26]=cb;bu[j+27]=ly;bu[j+28]=clamp(L*127,0,255);bu[j+29]=lO*255;bu[j+30]=lE*255;nv++}
function quad(a,b,c,d,u0=0,v0=0,u1=1,v1=1,La=lL,Lb=lL,Lc=Lb,Ld=La){let x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=d[0]-a[0],y2=d[1]-a[1],z2=d[2]-a[2];
  if(Math.abs(x1)+Math.abs(y1)+Math.abs(z1)<1e-6){x1=c[0]-a[0];y1=c[1]-a[1];z1=c[2]-a[2]}
  let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;if(Math.abs(x)+Math.abs(y)+Math.abs(z)<1e-9){x2=c[0]-b[0];y2=c[1]-b[1];z2=c[2]-b[2];x=y1*z2-z1*y2;y=z1*x2-x1*z2;z=x1*y2-y1*x2}const m=Math.hypot(x,y,z)||1;x/=m;y/=m;z/=m;
  vtx(a,x,y,z,u0,v0,La);vtx(b,x,y,z,u1,v0,Lb);vtx(c,x,y,z,u1,v1,Lc);vtx(d,x,y,z,u0,v1,Ld)}
const mesh=()=>{nv=nv>>2<<2;const n=nv,vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,0,n*32),gl.STATIC_DRAW);
  const A=(i,s,t,nr,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,t,nr,32,o)};A(0,3,gl.FLOAT,false,0);A(1,2,gl.FLOAT,false,12);A(2,4,gl.BYTE,true,20);A(3,4,gl.UNSIGNED_BYTE,true,24);A(4,4,gl.UNSIGNED_BYTE,true,28);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bindVertexArray(null);nv=0;return{vao,b,n:n/4*6,o:[ox,oy,oz]}};
const free=m=>{gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.b)};

