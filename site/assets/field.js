/* A procedural illustration, not a reconstruction, sequence or computed molecular energy. */
(()=>{
const root=document.querySelector('.vista'),c=root.querySelector('canvas'),btn=root.querySelector('button');
const gl=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false});
if(!gl)return;
const vs=`#version 300 es
precision highp float;
uniform float time,px;
uniform vec2 mouse;

out vec3 pigment;
out float opacity;
const float pi=3.14159265;
mat2 rot(float q){return mat2(cos(q),sin(q),-sin(q),cos(q));}
float rand(float x){return fract(sin(x)*4375.423);}
vec3 curve(float s){
 float wobble=sin(time*.166);
 float r=.47+.209*cos(5.*s+.31*wobble);
 vec3 a=vec3(r*cos(3.*s),r*sin(3.*s),.33*sin(5.*s+.3)+.09*cos(8.*s));
 a.yz=rot(.47+mouse.y*.22+.26*sin(time*.143))*a.yz;
 a.xz=rot(-.54+.34*sin(time*.186)+mouse.x*.26)*a.xz;
 a.xy=rot(.55+.11*cos(.21*time))*a.xy;
 return a;
}
void main(){
 float id=float(gl_VertexID);
 float h=rand(id+.93),i=rand(id*3.4+11.),j=rand(id*2.7+.517);
 float strand=floor(id/1024.);
 float v=strand/240.;
 float u=mod(id,1024.)/1024.;
 float s=(u+.0002*h+time*.0035)*2.*pi;
 vec3 mid=curve(s);
 vec3 t=normalize(curve(s+.003)-mid);
 vec3 n=normalize(cross(t,vec3(.11,.23,1.)));
 vec3 b=cross(t,n);
 float q=3.*s+sin(4.*s)*.65+time*.12;
 float shell=v*2.*pi+q;
 float w=.161+.054*sin(5.*s+time*.17);
 float height=.078+.024*cos(7.*s-time*.21);
 vec3 side=n*cos(q)+b*sin(q);
 vec3 up=cross(t,side);
 vec3 nn=normalize(side*cos(shell)*.6+up*sin(shell));
 vec3 p=mid+side*w*cos(shell)+up*height*sin(shell);
 float scatter=(1.-smoothstep(-.03,.22,p.x*.65+.16*p.y+.30+.055*sin(s*7.+time*.27)));
 scatter*=scatter;
 float grit=pow(h,8.);
 float fuzz=.003+.023*grit+scatter*(.012+grit*.25);
 p+=fuzz*vec3(i-.5,j-.5,h-.5);
 p+=nn*scatter*.09*(.3+h);
 float depth=.82+.29*p.z;
 p.xy*=depth*1.24;
 p.xy+=vec2(.01,-.025);
 float focus=smoothstep(.06,.68,abs(p.z-.17));
 float size=(1.45+1.69*i)*depth*(1.+focus*2.+scatter*.35);
 float light=dot(nn,normalize(vec3(.48,.62,.65)))*.5+.5;
 float wave=pow(.5+.5*cos(31.4159*v+sin(s*2.)),12.);
 float rim=pow(1.-abs(nn.z),3.);
 float k=smoothstep(-.11,.36,p.x+.23*p.y+.14*sin(time*.29)+.12*sin(s*3.));
 vec3 cool=mix(vec3(.024,.121,.46),vec3(.19,.62,1.),light);
 vec3 warm=mix(vec3(.48,.061,.023),vec3(1.,.51,.255),light);
 vec3 ink=mix(cool,warm,k);
 ink+=vec3(.38,.48,.56)*rim*.87;
 float band=.5+.5*cos(7.*s+q-time*.6);
 float weight=(.52+1.7*wave+.5*band)*(.68+.65*j)*(.49+.74*light);
 weight*=smoothstep(-.74,.34,p.z)*.7+.3;
 weight*=.77+.23*sin(5.*s+.82*time);
 float sparkle=step(.992,h);
 size+=sparkle*1.9;
 if(strand>239.){
  float lon=h*2.*pi;
  p=vec3(cos(lon),sin(lon),j-.5)*(.31+1.02*i);
  p.xy=rot(time*.009)*p.xy;
  size=1.+4.*pow(j,6.);
  ink=mix(vec3(.07,.34,.92),vec3(1.,.45,.24),smoothstep(.0,.8,p.x));
  weight=.024+.32*pow(j,14.);
  focus=.28;
 }
 gl_Position=vec4(p.xy,0.,1.);
 gl_PointSize=clamp(size*px,1.,18.);
 pigment=ink;
 opacity=weight*(1.71+1.25*sparkle)/(1.+focus*2.7);
}`;
const fs=`#version 300 es
precision highp float;
in vec3 pigment;
in float opacity;
out vec4 col;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float a=max(0.,1.-dot(d,d));
 col=vec4(pigment*opacity*a*a,1.);
}`;
const prog=gl.createProgram();
for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))return;
 gl.attachShader(prog,sh);
}
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
const clock=gl.getUniformLocation(prog,'time'),px=gl.getUniformLocation(prog,'px'),mouse=gl.getUniformLocation(prog,'mouse');
const pref=matchMedia('(prefers-reduced-motion: reduce)');
let time=0,visible=false,playing=!pref.matches,stamp=0,raf=0,tx=0,ty=0,mx=0,my=0;
function draw(){
 if(!c.width||gl.isContextLost())return;
 gl.clearColor(.0157,.0314,.0588,1);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform1f(px,c.width/980);gl.uniform1f(clock,time);gl.uniform2f(mouse,mx,my);
 gl.drawArrays(gl.POINTS,0,1024*254);
 root.classList.add('ready');
}
function animate(now){
 raf=0;if(!visible||!playing||document.hidden)return;
 if(now-stamp>=33){
  time+=Math.min(.065,(now-stamp)/1000);stamp=now;
  mx+=(tx-mx)*.055;my+=(ty-my)*.055;draw();
 }
 schedule();
}
function schedule(){if(!raf&&visible&&playing&&!document.hidden)raf=requestAnimationFrame(animate)}
function toggle(on){
 playing=on;btn.setAttribute('aria-label',(on?'Pause':'Play')+' animation');btn.classList.toggle('paused',!on);schedule();
}
btn.onclick=()=>toggle(!playing);toggle(playing);
pref.addEventListener('change',()=>toggle(!pref.matches));
root.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
root.addEventListener('pointerleave',()=>{tx=ty=0});
document.addEventListener('visibilitychange',schedule);
c.onwebglcontextlost=()=>{playing=false;root.classList.remove('ready')};
new ResizeObserver(()=>{
 let w=Math.min(1750,Math.round(c.clientWidth*Math.min(devicePixelRatio,1.7)));
 if(!w||w===c.width)return;
 c.width=c.height=w;gl.viewport(0,0,w,w);draw();
}).observe(c);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(root);
})();
/* Two editorial line studies. The curves are illustrative, not simulated data. */
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.land').forEach((canvas,idx)=>{
  const ctx=canvas.getContext('2d');if(!ctx)return;
  let p=0,visible=false,raf=0;
  function paint(){
   raf=0;
   const box=canvas.getBoundingClientRect();
   p=motion.matches ? .5 : Math.max(0,Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);
   const ink=ctx.createLinearGradient(0,0,w,0);
   const stops=idx?['#243d71','#5195ff','#e1eaff','#ffa983','#ff7445']:['#5490ff','#7ebdff','#426edf','#b8e4ff','#5b90ec'];
   stops.forEach((v,i)=>ink.addColorStop(i*.25,v));ctx.strokeStyle=ink;
   for(let j=0;j<90;j++){
    const t=j/89;ctx.beginPath();
    for(let i=0;i<=300;i++){
     const x=i/300;
     const a=6.28*(x*1.25+t*.22)+p*.74;
     const f=idx? .62+.24*Math.cos(a*1.42-.9+t)+(.6-t)*(.26+.36*Math.sin(2*a+p))+.13*Math.cos(2.2*a+t*2):
       .94+.145*Math.cos(a+1.6)+.09*Math.sin(13*x+p+t)-.64*Math.exp(-((x-.59-t*.23+.04*p)**2)/.024)*(.92-.5*t)+t*.19-.32*Math.exp(-((x-.17+t*.09)**2)/.018)*t;
     const y=f*h;if(!i)ctx.moveTo(0,y);else ctx.lineTo(x*w,y);
    }
    ctx.lineWidth=(j%8===0?1.1:.65)*Math.min(devicePixelRatio,1.8);
    ctx.globalAlpha=(idx ? .38 : .51)*(.78+.22*Math.cos(t*28))*(j%8===0?1.4:1);ctx.stroke()
   }
  }
  function request(){if(!raf&&visible)raf=requestAnimationFrame(paint)}
  new ResizeObserver(()=>{
   const d=Math.min(devicePixelRatio,1.8);canvas.width=Math.round(canvas.clientWidth*d);canvas.height=Math.round(canvas.clientHeight*d);request()
  }).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()},{rootMargin:'100px'}).observe(canvas);
  addEventListener('scroll',()=>{if(!motion.matches)request()},{passive:true});
  motion.addEventListener('change',request)
 })
})();
