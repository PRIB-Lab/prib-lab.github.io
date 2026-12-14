/* PRIB Labs — structure viewer. RCSB PDB, chain A, centiångström offsets.
   Spline ribbon follows Cα atoms. Color and stroke width are illustrative. */
(()=>{
'use strict';
const stage=document.getElementById('fold'),canvas=stage.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
if(!gl)return;
const vertex=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec3 info;
uniform vec3 angle;
uniform float span, pixels;
out vec3 N,U;
out float Z;
void main(){
 vec3 c=cos(angle),s=sin(angle);
 mat3 R=mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1)*mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x)*mat3(c.y,0,-s.y,0,1,0,s.y,0,c.y);
 vec3 p=R*pos/span;
 gl_Position=vec4(p.xy,-p.z*.65,1.);
 N=R*norm;U=info;Z=p.z;
 gl_PointSize=max(1.,pixels*info.y);
}`;
const frag=`#version 300 es
precision highp float;
in vec3 N,U;
in float Z;
out vec4 color;
uniform int kind;
void main(){
 float fog=smoothstep(-.74,.65,Z);
 vec3 ice=vec3(.86,.92,1);
 vec3 blue=vec3(.08,.27,.68);
 vec3 red=vec3(.98,.25,.13);
 if(kind==0){
   vec3 n=normalize(N);
   float lum=dot(n,normalize(vec3(-.4,.85,.58)))*.5+.5;
   float shade=clamp(lum*1.14-.24+U.z*.16,0.,1.);
   vec3 rgb=mix(vec3(.016,.064,.25),vec3(.025,.26,.88),smoothstep(.0,.63,shade));
   rgb=mix(rgb,vec3(.44,.78,1.),smoothstep(.55,1.08,shade));
   float rim=pow(1.-abs(n.z),2.5);
   float shine=pow(max(0.,dot(n,normalize(vec3(-.35,.32,.88)))),14.);
   float u=U.x*7.;
   float line=(.5+.5*cos(u*6.283185))*(1.-smoothstep(.45,.88,fwidth(u)));
   float edge=smoothstep(.935,.995,abs(U.x));
   rgb=mix(rgb,vec3(.93,.99,1.),clamp(.32*line+.54*rim+.5*shine+.5*edge,0.,1.));
   rgb=mix(rgb,ice,(1.-fog)*.58);
   color=vec4(rgb,1.);
 }else if(kind==1){
   float d=length(gl_PointCoord-.5)*2.;
   if(d>1.) discard;
   float a=U.z*(.32+.68*fog)*(1.-smoothstep(.65,1.,d));
   vec3 tint=mix(blue,red,U.x);
   if(U.x>.5){a=1.-smoothstep(.84,1.,d);tint=mix(vec3(.76,.11,.015),vec3(1.,.52,.27),clamp(1.-length(gl_PointCoord-.32)*1.5,0.,1.));}
   color=vec4(tint,a);
 }else color=vec4(mix(blue,red,U.x),U.z*(.4+.6*fog));
}`;
const program=gl.createProgram();
for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
 const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
 gl.attachShader(program,sh);
}
gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const uniform=k=>gl.getUniformLocation(program,k),ang=uniform('angle'),kind=uniform('kind'),span=uniform('span'),pixels=uniform('pixels');
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(x=>x*n);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const mix=(a,b,k)=>add(mul(a,1-k),mul(b,k));
function spline(list,t){
 const i=Math.floor(t),u=t-i,at=j=>list[Math.max(0,Math.min(list.length-1,i+j))];
 const [a,b,c,d]=[-1,0,1,2].map(at);
 return b.map((v,j)=>v+.5*u*(c[j]-a[j]+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j]))));
}
let meshes=[];
function buffer(data,type,mode){
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)}
 meshes.push({vao,vbo,type,mode,count:data.length/9});
}
function build(data){
 for(const m of meshes){gl.deleteBuffer(m.vbo);gl.deleteVertexArray(m.vao)}
 meshes=[];
 const unpack=a=>a.map(v=>mul(v,.01));
 const ca=unpack(data.ca),ox=unpack(data.o),atoms=unpack(data.atoms),heme=unpack(data.heme),ss=data.ss;
 const frame=[],path=[],dims=[],strip=[],points=[],lines=[];
 const get=i=>ca[Math.max(0,Math.min(ca.length-1,i))];
 for(let i=0;i<ca.length;i++){
  const p=ca[i],axis=sub(get(i+2),get(i-2));
  let w=unit(ss[i]===1?axis:sub(ox[i],p));
  if(i&&dot(w,frame[i-1])<0)w=mul(w,-1);
  frame.push(w);
  path.push(mix(p,mix(get(i-1),get(i+1),.5),ss[i]===1?.06:.44));
  dims.push([ss[i]===1?1.72:ss[i]===2?1.53:.56,ss[i]?.145:.3]);
 }
 // Flattened elliptic cross section with a continuous local frame.
 let prev,row;
 const steps=10,edges=16;
 for(let j=0;j<=(ca.length-1)*steps;j++){
  const t=j/steps,p=spline(path,t),T=unit(sub(spline(path,t+.01),spline(path,t-.01)));
  let B=unit(cross(T,spline(frame,t))),W=unit(cross(B,T));
  if(prev&&dot(prev,W)<0){B=mul(B,-1);W=mul(W,-1)}
  prev=W;
  const [a,b]=spline(dims,t),next=[];
  for(let k=0;k<=edges;k++){
   const h=k*2*Math.PI/edges,x=Math.cos(h),y=Math.sin(h);
   const v=add(p,add(mul(W,a*x),mul(B,b*y)));
   const n=unit(add(mul(W,b*x),mul(B,a*y)));
   next.push([...v,...n,x,t,.5-Math.abs(t/ca.length-.5)]);
   if(row&&k)strip.push(...row[k-1],...next[k-1],...row[k],...row[k],...next[k-1],...next[k]);
  }
  row=next;
 }
 buffer(strip,0,gl.TRIANGLES);
 // Use only measured atom positions. Proximity lines are a visual guide.
 for(const group of [atoms,heme]){
  const h=Number(group===heme);
  for(let i=0;i<group.length;i++){
   const p=group[i];
   points.push(...p,0,0,0,h,h?12:3.7,h?1:.77);
   for(let j=0;j<i&&j>i-85;j++){
    const q=group[j],d=sub(p,q);
    if(dot(d,d)<(h?4.8:3.42))for(const v of [p,q])lines.push(...v,0,0,0,h,1,h?1:.48);
   }
   if(!h)for(let k=0;k<34;k++){
    const z=1-(2*k+1)/34,r=Math.sqrt(1-z*z),phi=k*2.399963+i;
    points.push(...add(p,mul([r*Math.cos(phi),r*Math.sin(phi),z],1.8)),0,0,0,0,1.34,.34);
   }
  }
 }
 buffer(lines,2,gl.LINES);buffer(points,1,gl.POINTS);
}
function draw(x,y,z,r){
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform3f(ang,x,y,z);gl.uniform1f(span,r);gl.uniform1f(pixels,canvas.width/800);
 for(const m of meshes){
  gl.depthMask(!m.type);gl.uniform1i(kind,m.type);gl.bindVertexArray(m.vao);gl.drawArrays(m.mode,0,m.count);
 }
 gl.depthMask(true);
}
const models=[
 ['1mbo','Myoglobin',-.87,-.08,-.52,26.8],
 ['1ubq','Ubiquitin',.28,-.44,-.45,25.8],
 ['1ake','Adenylate kinase',.45,.68,.24,35.8]
];
const play=stage.querySelector('.play'),label=stage.querySelector('.model'),panel=stage.querySelector('.controls');
let selected=0,request=0,rotation=0,tilt=0,clock=0,visible=false,last=0,raf=0,start=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
function resize(){
 let px=Math.round(Math.min(1550,canvas.clientWidth*Math.max(1.38,Math.min(2,devicePixelRatio))));
 if(canvas.width!==px){canvas.width=canvas.height=px;gl.viewport(0,0,px,px);paint()}
}
function paint(){
 if(!meshes.length)return;
 const [,,x,y,z,r]=models[selected];
 draw(x+tilt+.14*Math.sin(clock*.51),y+rotation+.42*Math.sin(clock*.31),z+.095*Math.sin(clock*.4),r);
}
function tick(t){
 raf=0;
 if(!visible||paused||document.hidden||start)return;
 if(t-last>32){clock+=Math.min(.07,(t-last)*.001);last=t;paint()}
 schedule();
}
function schedule(){
 if(!raf&&visible&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);
}
function pause(value){
 paused=value;
 play.setAttribute('aria-label',paused?'Play rotation':'Pause rotation');
 play.classList.toggle('paused',paused);
 schedule();
}
function fallback(){
 cancelAnimationFrame(raf);visible=false;paused=true;
 panel.hidden=true;stage.classList.remove('interactive');
 label.href='https://www.rcsb.org/structure/1MBO';label.querySelector('span').textContent='Myoglobin';
 label.querySelector('small').textContent='PDB 1MBO';
}
async function load(i){
 const serial=++request;
 const [id,name]=models[i];
 try{
  const res=await fetch('/assets/'+id+'.json');
  const data=await res.json();
  if(serial!==request)return;
  build(data);
  selected=i;rotation=tilt=clock=0;
  label.href='https://www.rcsb.org/structure/'+id.toUpperCase();
  label.querySelector('span').textContent=name;
  label.querySelector('small').textContent='PDB '+id.toUpperCase();
  canvas.setAttribute('aria-label',name+' structure. Drag or use arrow keys to rotate.');
  resize();paint();stage.classList.add('interactive');panel.hidden=false;
  canvas.tabIndex=0;schedule();
 }catch{fallback()}
}
play.onclick=()=>pause(!paused);
stage.querySelector('.next').onclick=()=>load((selected+1)%models.length);
stage.querySelector('.prev').onclick=()=>load((selected+models.length-1)%models.length);
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,rotation,tilt];
};
canvas.onpointermove=e=>{
 if(!start||!e.isPrimary)return;
 rotation=start[2]+(e.clientX-start[0])*.009;
 tilt=start[3]+(e.clientY-start[1])*.009;paint();
};
canvas.onlostpointercapture=()=>{start=null;schedule()};
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();rotation+=e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0;
 tilt+=e.key==='ArrowUp'?-.13:e.key==='ArrowDown'?.13:0;paint();
};
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(stage);
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>pause(reduced.matches));
canvas.addEventListener('webglcontextlost',fallback);
pause(paused);load(0);
})();
