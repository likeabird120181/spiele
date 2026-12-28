'use strict';
/* Hohe Grafikstufe für den PC: Umgebungsschatten, Leuchten, Sonnenstrahlen, Zweige, Fels, Dampf und Schneestaub.
   Wird vor grafik.js geladen und enthält nur Funktionen; gebaut wird erst, wenn grafik.js und welt.js sie rufen. */
const GPU=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');g.getExtension('WEBGL_lose_context')?.loseContext();return{ok:true,soft:/swiftshader|llvmpipe|basic render|software/i.test(n)}}catch{return{ok:false,soft:false}}})();
/* Bildwahl im Menü: 'a' regelt selbst, sonst fest 0 Hoch, 1 Mittel, 2 Sparsam */
let bildw='a';try{bildw=localStorage.getItem('seilbahn-bild')||'a'}catch{}
const PC=GPU.ok&&(bildw==='0'||matchMedia('(hover:hover) and (pointer:fine)').matches&&!GPU.soft&&bildw==='a'),pcMaus=matchMedia('(hover:hover) and (pointer:fine)').matches;
let pracht=PC,feinheit=1,zaeh=0;
const dichte=()=>PC&&qual===0?Math.max(.6,Math.min(devicePixelRatio||1,1.75)*feinheit):Math.min(devicePixelRatio||1,[1.5,1,.8][qual]);
/* d = mittlere Bildzeit. Am PC sinkt erst die Auflösung, dann fallen die Bildeffekte weg, dann greifen die alten Stufen */
function bremse(d){if(bildw!=='a')return;if(PC&&pracht){if(d<.0235){zaeh=0;return}if(++zaeh<2)return;zaeh=0;if(feinheit>.72)feinheit*=.84;else{pracht=false;feinheit=1}groesse();return}if(d>.036&&qual<2){qual++;groesse()}}
function bildWahl(){const e=document.createElement('div');e.className='ch';e.id='bildw';e.innerHTML='<span>Grafik:</span>'+[['a','automatisch'],['0','hoch'],['1','mittel'],['2','sparsam']].map(([v,n])=>`<button data-b="${v}">${n}</button>`).join('')+'<small style="flex:1 1 100%;color:var(--soft)" hidden></small>';$('#lev').after(e);const t=e.querySelector('small'),lv=()=>{for(const b of e.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.b===bildw))},say=m=>{t.hidden=!m;t.textContent=m};lv();
  if(GPU.soft&&pcMaus)say('Dein Browser zeichnet gerade ohne Grafikkarte. Schalte in seinen Einstellungen die Hardwarebeschleunigung ein, dann wird das Bild schöner und flüssiger.');
  e.onclick=x=>{const b=x.target.closest('button');if(!b)return;bildw=b.dataset.b;try{localStorage.setItem('seilbahn-bild',bildw)}catch{}qual=bildw==='a'?0:+bildw;feinheit=1;pracht=PC&&qual===0;groesse();lv();say(!PC&&bildw==='0'?'Die hohe Stufe siehst du vollständig, sobald du die Seite neu lädst.':'')}}

/* ── Bildkette: Szene mit Kantenglättung, Umgebungsschatten, Leuchten, Farbe ── */
let NB=null;
function nachbild(){const O=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sz=new THREE.Scene();q.frustumCulled=false;sz.add(q);const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  P=(f,un)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;\n'+f,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}),T=()=>({value:null}),px={value:new THREE.Vector2()},pj={value:new THREE.Vector4()},nf={value:new THREE.Vector2(camr.near,camr.far)},fo={value:new THREE.Vector2()};
  const TI='uniform sampler2D tD;uniform vec2 nf;float tiefe(vec2 c){float d=texture2D(tD,c).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}\n';
  const ao=P(TI+`uniform vec2 px,fo;uniform vec4 pj;vec3 ort(vec2 c){float z=tiefe(c);return vec3((c*2.-1.)*pj.xy*z,-z);}
void main(){float z=tiefe(u);if(z>420.||z>fo.y){gl_FragColor=vec4(1.);return;}vec3 p=ort(u);vec3 r=ort(u+vec2(px.x,0.))-p,l=p-ort(u-vec2(px.x,0.)),o=ort(u+vec2(0.,px.y))-p,b=p-ort(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(o.z)<abs(b.z)?o:b));
 float R=.75+z*.03,s=0.,g=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;vec2 k=clamp(R/(pj.xy*z*2.),vec2(0.),vec2(.12));
 for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=g+float(i)*2.4;vec3 v=ort(u+vec2(cos(a),sin(a))*k*sqrt(f)*f*1.4)-p;float d=length(v);s+=max(0.,dot(n,v)/(d+.0001)-.09-z*.0006)*smoothstep(R*1.5,R*.2,d);}
 float a=clamp(1.-s*2.1/14.*1.5,0.,1.);gl_FragColor=vec4(mix(a,1.,max(smoothstep(160.,420.,z),smoothstep(fo.x*.3,fo.y*.8,z))),0.,0.,1.);}`,{tD:T(),px,pj,nf,fo});
  const wei=P(TI+`uniform sampler2D tA;uniform vec2 px;void main(){float z=tiefe(u),s=0.,w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 c=u+vec2(x,y)*px;float g=1./(1.+abs(tiefe(c)-z)*9./(1.+z*.12));s+=texture2D(tA,c).r*g;w+=g;}gl_FragColor=vec4(s/w,0.,0.,1.);}`,{tD:T(),tA:T(),px,nf});
  const hell=P(`uniform sampler2D tC,tD;uniform float th;uniform vec2 so;uniform float sa;void main(){vec3 c=texture2D(tC,u).rgb;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));vec3 o=c*smoothstep(th,1.03,m)*mix(1.,smoothstep(.1,.5,(m-n)/m),step(th,.9)*.6);
 if(sa>0.){vec2 s=u,d=(so-u)/26.;float g=1.,r=0.;for(int i=0;i<26;i++){s+=d;r+=step(.99999,texture2D(tD,s).x)*g;g*=.95;}float a=length((so-u)*vec2(1.8,1.));o+=vec3(1.,.9,.7)*r/14.*sa*exp(-a*2.6);}gl_FragColor=vec4(o,1.);}`,{tC:T(),tD:T(),th:{value:.98},so:{value:new THREE.Vector2()},sa:{value:0}});
  const gau=P('uniform sampler2D tA;uniform vec2 d;void main(){vec3 s=texture2D(tA,u).rgb*.196;s+=(texture2D(tA,u+d*1.41).rgb+texture2D(tA,u-d*1.41).rgb)*.297;s+=(texture2D(tA,u+d*3.29).rgb+texture2D(tA,u-d*3.29).rgb)*.0945;s+=(texture2D(tA,u+d*5.2).rgb+texture2D(tA,u-d*5.2).rgb)*.0103;gl_FragColor=vec4(s,1.);}',{tA:T(),d:{value:new THREE.Vector2()}});
  const fer=P(`uniform sampler2D tC,tA,t1,t2;uniform float gl,nacht;void main(){vec3 c=texture2D(tC,u).rgb;float a=texture2D(tA,u).r;c*=mix(vec3(.30,.36,.50),vec3(1.),a);c+=(texture2D(t1,u).rgb*.55+texture2D(t2,u).rgb*.75)*gl;
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.13);c=mix(c,c*c*(3.-2.*c),.20);c*=mix(vec3(.965,.99,1.05),vec3(1.012,1.008,1.0),smoothstep(.15,.85,l));c+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/255.;gl_FragColor=vec4(c,1.);}`,{tC:T(),tA:T(),t1:T(),t2:T(),gl:{value:.2},nacht:{value:0}});
  const lin={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false},nr=()=>new THREE.WebGLRenderTarget(4,4,lin);let sc=null,w=0,h=0;const a1=nr(),a2=nr(),b1=nr(),b2=nr(),b3=nr(),b4=nr(),gr=new THREE.Vector2(),v=new THREE.Vector3();
  const zug=(m,z)=>{q.material=m;ren.setRenderTarget(z);ren.render(sz,O)};
  return{los(){ren.getDrawingBufferSize(gr);if(gr.x!==w||gr.y!==h){w=gr.x;h=gr.y;sc?.dispose();sc=new THREE.WebGLMultisampleRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,encoding:THREE.sRGBEncoding,stencilBuffer:false});sc.samples=4;sc.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);const H=(t,k)=>t.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));H(a1,2);H(a2,2);H(b1,4);H(b2,4);H(b3,10);H(b4,10)}
    ren.setRenderTarget(sc);ren.render(scene,camr);const sm=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;const D=sc.depthTexture,C=sc.texture,n=NACHT.value,e=camr.projectionMatrix.elements;
    px.value.set(2/w,2/h);pj.value.set(1/e[0],1/e[5],0,0);nf.value.set(camr.near,camr.far);fo.value.set(scene.fog.near,scene.fog.far);ao.uniforms.tD.value=wei.uniforms.tD.value=hell.uniforms.tD.value=D;zug(ao,a1);wei.uniforms.tA.value=a1.texture;zug(wei,a2);
    v.copy(SR).multiplyScalar(4000).add(camr.position).project(camr);const da=v.z<1?Math.max(0,1-Math.max(Math.abs(v.x),Math.abs(v.y))/1.5):0;hell.uniforms.so.value.set(v.x*.5+.5,v.y*.5+.5);hell.uniforms.sa.value=da*.8*(1-n)*Math.min(1,scene.fog.far/6000);hell.uniforms.th.value=lerp(.985,.62,n);hell.uniforms.tC.value=C;zug(hell,b1);
    const G=(x,z,y,k)=>{gau.uniforms.tA.value=x.texture;gau.uniforms.d.value.set(k/y.width,0);zug(gau,y);gau.uniforms.tA.value=y.texture;gau.uniforms.d.value.set(0,k/y.height);zug(gau,z)};G(b1,b1,b2,1.2);G(b1,b3,b4,1.3);
    const f=fer.uniforms;f.tC.value=C;f.tA.value=a2.texture;f.t1.value=b1.texture;f.t2.value=b3.texture;f.gl.value=Math.max(lerp(.10,.62,n),da);zug(fer,null);ren.shadowMap.autoUpdate=sm}}}
function bildAus(){ren.info.autoReset=false;ren.info.reset();if(pracht&&qual===0){(NB||(NB=nachbild())).los()}else ren.render(scene,camr)}

/* ── Fels: Schichten, Risse, Flechten; a = Höhe ── */
function felsTextur(){const n=512,E=new Uint8Array(n*n*4),per=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash((a%p+p)%p+s*31,(b%p+p)%p+s*57);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)},F=(p0,s,o)=>(x,y)=>{let v=0,a=.5,p=p0,t=0;for(let i=0;i<o;i++){v+=per(x*p,y*p,p,s+i)*a;t+=a;a*=.5;p*=2}return v/t},A=F(4,3,6),B=F(3,13,3),D=F(8,23,4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,w=B(u,v),a=A(u,v),d=D(v,u),st=.5+.5*Math.sin((v*8+w*2.4)*6.2832),cr=Math.min(1,Math.abs(a-.5)*15)*Math.min(1,.3+Math.abs(d-.5)*15),h=clamp((d*.62+st*.26+.12)*(.32+.68*cr),0,1),g=62+h*150,i=(y*n+x)*4;E[i]=clamp(g*(.99+w*.12),0,255);E[i+1]=clamp(g*(.98+w*.04),0,255);E[i+2]=clamp(g*(1.03-w*.1),0,255);E[i+3]=h*255}
  const t=new THREE.DataTexture(E,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
/* Relief aus einer Höhe hb in Metern, für beide Materialien */
const RELIEF=`vec3 relief(vec3 n,float hb){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r=cross(b,n),s=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(hb)*r+dFdy(hb)*s);return normalize(abs(d)*n-clamp(length(g)/abs(d),0.,1.4)/max(length(g)/abs(d),.0001)*g);}\n`;

/* ── Tanne aus hängenden Zweigen ── */
function zweigTextur(){const Z=512,c=document.createElement('canvas');c.width=c.height=Z;const x=c.getContext('2d',{willReadFrequently:true});let k=1;const r=()=>hash(k++,77);x.lineCap='round';
  const ast=(X,Y,a,l,w)=>{for(let s=0;s<l;s+=3){const t=s/l,px=X+Math.sin(a)*s,py=Y+Math.cos(a)*s,q=w*(1-t*.65);for(const e of[-1,1]){const b=a+e*(1-t*.3)+(r()-.5)*.25;x.strokeStyle=`rgb(${22+r()*30|0},${56+r()*42|0},${40+r()*28|0})`;x.lineWidth=2.4;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(b)*q,py+Math.cos(b)*q);x.stroke()}}x.strokeStyle='#3b2d20';x.lineWidth=2.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.sin(a)*l*.85,Y+Math.cos(a)*l*.85);x.stroke()};
  for(let i=0;i<13;i++){const t=i/12,y=14+t*330,l=(205-t*95)*(.82+r()*.3);for(const s of[-1,1])ast(256,y,s*(1.02-t*.42),l,30-t*6)}ast(256,0,0,490,32);
  /* Schneepolster folgen den Ästen */
  for(let i=0;i<13;i++){const t=i/12,y=14+t*330,l=(190-t*90);for(const s of[-1,1]){const a=s*(1.02-t*.42);for(let j=0;j<34;j++){const u=.12+r()*.8,px=256+Math.sin(a)*l*u+(r()-.5)*15,py=y+Math.cos(a)*l*u+(r()-.5)*15;if(noi(px/46,py/46)<.43)continue;x.fillStyle=`rgba(${222+r()*30|0},${232+r()*20|0},${244+r()*10|0},.92)`;x.beginPath();x.ellipse(px,py,5+r()*8,3+r()*4,-a+1.57,0,7);x.fill()}}}
  const D=x.getImageData(0,0,Z,Z);for(let i=0;i<D.data.length;i+=4)if(D.data[i+3]<110){D.data[i]=30;D.data[i+1]=62;D.data[i+2]=48;D.data[i+3]=0}else D.data[i+3]=255;const t=new THREE.DataTexture(new Uint8Array(D.data.buffer),Z,Z,THREE.RGBAFormat);t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function tanneFein(st=11,n=6){const P=[],N=[],U=[],C=[],I=[];const pt=(x,y,z,nx,ny,nz,u,v,f)=>{const l=Math.hypot(nx,ny,nz);P.push(x,y,z);N.push(nx/l,ny/l,nz/l);U.push(u,v);f===.3?C.push(.16,.68,.95):C.push(f,f,f);return P.length/3-1};
  for(let s=0;s<st;s++){const t=s/(st-1),y=lerp(.17,.93,Math.pow(t,.9)),R=lerp(.27,.045,Math.pow(t,.85)),dr=lerp(.115,.03,t);for(let i=0;i<n;i++){const a=i/n*6.2832+s*2.4+(hash(s,i+90)-.5)*.35,r=R*(.84+hash(i,s+31)*.34),c=Math.cos(a),e=Math.sin(a),w=r*.62+.012,h=y+(hash(i+7,s)-.5)*.025,Q=[];
      for(let j=0;j<=2;j++){const q=j/2,rr=r*q,yy=h-dr*q*(.45+.75*q),b=w*(j?1:.55);for(const o of[-1,0,1]){const f=(.45+.6*q)*(o?1:1.08);Q.push(pt(c*rr-e*b*o,yy-(o?.024*(.4+q):0),e*rr+c*b*o,c*.75-e*o*.35,.75,e*.75+c*o*.35,.5+o*.5,q,f))}}
      for(let j=0;j<2;j++)for(let o=0;o<2;o++){const k=j*3+o;I.push(Q[k],Q[k+1],Q[k+3],Q[k+1],Q[k+4],Q[k+3])}}}
  /* dunkler Kern, Spitze, Stamm: Texturecke ohne Alpha gibt es nicht, darum Ast-Mitte */
  const k=(r1,y1,r2,y2,f,m=6)=>{for(let i=0;i<m;i++){const a=i/m*6.2832,b=(i+1)/m*6.2832,p=(A,r,y)=>pt(Math.cos(A)*r,y,Math.sin(A)*r,Math.cos(A),.3,Math.sin(A),.5,.12,f),A=p(a,r1,y1),B=p(b,r1,y1),D=p(a,r2,y2),E=p(b,r2,y2);I.push(A,D,B,B,D,E)}};k(.13,.13,.012,.9,.30);k(.022,-.05,.018,.2,.8,5);k(.012,.88,.002,1.02,1.3,4);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
const zweigMat=()=>new THREE.MeshLambertMaterial({color:new THREE.Color().setRGB(1.65,1.7,1.7),vertexColors:true,map:zweigTextur(),alphaTest:.42,side:2,alphaToCoverage:true});

/* ── Dampf, Rauch, Schneestaub ── */
const KAMINE=[],KANONEN=[];let DU=null;
function dunst(){const n=900,g=new THREE.BufferGeometry(),a=(k,i)=>{const b=new THREE.BufferAttribute(new Float32Array(n*i),i);b.usage=THREE.DynamicDrawUsage;g.setAttribute(k,b);return b.array},p=a('position',3),d=a('da',3),u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ho:{value:900},hell:{value:1}}]);
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:true,vertexShader:`attribute vec3 da;uniform float ho;varying vec2 a;varying float w;
#include <fog_pars_vertex>
void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);a=da.yz;w=position.x*3.+position.y;gl_Position=projectionMatrix*mvPosition;gl_PointSize=clamp(da.x*ho/max(-mvPosition.z,.5),0.,420.);
#include <fog_vertex>
}`,fragmentShader:`varying vec2 a;varying float w;uniform float hell;
#include <fog_pars_fragment>
void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;r+=.13*sin(atan(q.y,q.x)*3.+w)+.07*sin(atan(q.y,q.x)*5.-w*2.);float e=smoothstep(1.,.1,r)*a.x;if(e<.004)discard;gl_FragColor=vec4(vec3(.93,.955,1.)*a.y*hell*(1.-.16*smoothstep(-.2,.5,q.y)),e);
#include <fog_fragment>
}`}));m.frustumCulled=false;m.renderOrder=9;scene.add(m);return{m,g,p,d,n,i:0,u}}
function puff(x,y,z,s,a,h=1){if(!DU||DU.i>=DU.n||a<=0)return;const i=DU.i++;DU.p[i*3]=x;DU.p[i*3+1]=y;DU.p[i*3+2]=z;DU.d[i*3]=s;DU.d[i*3+1]=a;DU.d[i*3+2]=h}
/* Schneefahne hinter einem Skifahrer (Blickrichtung yaw) */
function staub(x,y,z,yaw,i){if(!pracht)return;for(let k=0;k<6;k++){const t=(clk3*1.7+k/6+i*.37)%1,s=Math.sin(clk3*.9+i*2)>0?1:-1;puff(x-Math.sin(yaw)*(.4+t*2.6)+Math.cos(yaw)*s*t*.9,y+.12+t*(1-t)*1.5,z-Math.cos(yaw)*(.4+t*2.6)-Math.sin(yaw)*s*t*.9,.5+t*1.5,.36*(1-t))}}
function dunstBild(cp,dt){if(!PC)return;DU||(DU=dunst());DU.m.visible=pracht;if(!pracht){DU.i=0;return}const n=NACHT.value,w=S.wind*.018;DU.u.ho.value=ren.domElement.height/(2*Math.tan(camr.fov*Math.PI/360));DU.u.hell.value=1-.62*n;
  const L=KAMINE.map(q=>[Math.hypot(q[0]-cp.x,q[2]-cp.z),q]).filter(q=>q[0]<700).sort((a,b)=>a[0]-b[0]).slice(0,16);L.forEach(([d,q],j)=>{for(let k=0;k<13;k++){const t=(clk3*.055+k/13+hash(j,5))%1;puff(q[0]+t*t*(5+w*16)+Math.sin(t*7+q[2])*t*.8,q[1]+t*(9-w*3),q[2]-t*t*2+Math.cos(t*6+q[0])*t*.7,.5+t*3.6,.42*Math.min(1,t*7)*Math.pow(1-t,1.6),.88)}});
  KANONEN.forEach((q,j)=>{if(j%2||Math.hypot(q[0]-cp.x,q[2]-cp.z)>520)return;for(let k=0;k<26;k++){const t=(clk3*.32+k/26)%1;puff(q[0]+q[3]*(.8+t*17)+(hash(k,j)-.5)*t*5,q[1]+t*7-t*t*9.5,q[2]+q[4]*(.8+t*17)+(hash(k,j+9)-.5)*t*5,.5+t*4.6,.34*(1-t)*Math.min(1,t*12+.3))}});
  const r=raupe.position;if(raupe.visible&&Math.hypot(r.x-cp.x,r.z-cp.z)<400){vx.set(1,0,0).applyQuaternion(raupe.quaternion);for(let k=0;k<16;k++){const t=(clk3*.8+k/16)%1;puff(r.x-vx.x*(4.3+t*3)+(hash(k,1)-.5)*4,r.y-vx.y*4+.2+t*(1-t)*2.4,r.z-vx.z*(4.3+t*3)+(hash(k,2)-.5)*4,.8+t*2.2,.3*(1-t))}}
  const A=DU.g.attributes;A.position.needsUpdate=A.da.needsUpdate=true;DU.g.setDrawRange(0,DU.i);DU.i=0}
