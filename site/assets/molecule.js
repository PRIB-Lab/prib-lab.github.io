/* Space-filling views of public PDB structures. Rotation preserves relative atom positions. */
(()=>{
const media=matchMedia('(prefers-reduced-motion: reduce)');
const vertex=`#version 300 es
layout(location=0) in vec4 atom;
layout(location=1) in vec4 light;
layout(location=2) in float chain;
uniform vec3 angle;
uniform float span;
out vec3 outside;
out float openness,pigment,r,z;
mat2 rot(float q){return mat2(cos(q),sin(q),-sin(q),cos(q));}
vec3 turn(vec3 v){v.yz=rot(angle.x)*v.yz; v.xz=rot(angle.y)*v.xz;v.xy=rot(angle.z)*v.xy;return v;}
void main(){
 vec3 p=turn(atom.xyz);
 outside=turn(light.xyz);
 openness=light.w; pigment=chain;
 z=p.z;r=atom.w;
 gl_Position=vec4(p.xy,-p.z*.8,1.);
 gl_PointSize=span*r;
}`;
const frag=`#version 300 es
precision highp float;
in vec3 outside;
in float openness,pigment,r,z;
out vec4 color;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;uv.y*=-1.;
 float d=dot(uv,uv);if(d>1.) discard;
 vec3 n=vec3(uv,sqrt(1.-d));
 gl_FragDepth=.5-.4*(z+r*n.z);
 float ao=smoothstep(.04,.94,openness*.91+dot(n,outside)*.84+.11);
 vec3 sun=normalize(vec3(-.48,.77,.57));
 float l=clamp(.45+.58*dot(sun,n),0.,1.);
 float s=pow(max(0.,dot(n,normalize(sun+vec3(0,0,1)))),30.);
 float rim=pow(1.-n.z,2.)*.26;
 vec3 cold=mix(vec3(.012,.065,.24),vec3(.11,.42,.99),l);
 vec3 pearl=mix(vec3(.29,.44,.68),vec3(1.,1.,1.),l);
 vec3 albedo=mix(cold,pearl,pigment);
 vec3 col=mix(vec3(.016,.039,.127),albedo,.09+ao*.95);
 col+=(s*.49+rim)*(.26+.74*ao)*vec3(.81,.93,1.);
 col+=ao*max(0.,dot(n,normalize(vec3(.7,-.6,.1))))*vec3(.06,.13,.21);
 col=mix(col,vec3(.81,.89,1.),smoothstep(.06,.85,-z)*.88);
 color=vec4(col,1.);
}`;
const files=new Map();
function make(el){
 const canvas=el.querySelector('canvas'),pause=el.querySelector('button'),poster=el.querySelector('img');
 const cover=el.classList.contains('cover'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});
 let ready=false,token=0,mode='',t=0,frame=0,last=0,down=null,visible=false,auto=!media.matches,x=0,y=0,count=0;
 function load(id){
   mode=id;poster.src='/assets/'+id+(cover?'-cover':'')+'.webp';el.classList.remove('rendered');count=0;
   if(!ready||gl.isContextLost())return;
   const order=++token;
   if(!files.has(id))files.set(id,fetch('/assets/'+id+'.dat').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}));
   files.get(id).then(bytes=>{
    if(token!==order||bytes.byteLength%18||gl.isContextLost())return;
    gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);count=bytes.byteLength/18;
    x=0;y=0;t=0;update();draw();
   }).catch(()=>el.classList.remove('rendered'));
 }
 el.swap=load;
 if(!gl)return;
 function placeControl(){
  const box=document.createElement('div');box.className='rotation';
  const hub=document.createElement('div');hub.className='mol rendered';
  box.append(hub);hub.append(pause);el.parentNode.append(box);
 }
 const prog=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(prog,sh);
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
 if(cover)placeControl();
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:4,gl.SHORT,true,18,i*8)}
 const angles=gl.getUniformLocation(prog,'angle'),width=gl.getUniformLocation(prog,'span');
 function update(){
  pause.setAttribute('aria-label',(auto?'Pause':'Play')+' rotation');

  pause.parentNode.classList.toggle('still',!auto);
 }
 function draw(){
  if(!count||gl.isContextLost())return;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const a=cover?[.45+t*.108,.10+Math.sin(.21*t)*.12,.85]:mode==='1igt'?[.04,.18*Math.sin(t*.26),-.13]:mode==='1tcr'?[.93+.26*Math.sin(t*.34),.2,.82]:[.41,.2+.35*Math.sin(t*.29),.35];
  gl.uniform3f(angles,a[0]+x,a[1]+y,a[2]);gl.uniform1f(width,canvas.width);
  gl.drawArrays(gl.POINTS,0,count);
  el.classList.add('rendered');schedule();
 }
 function tick(now){
  frame=0;if(!auto||!visible||down||document.hidden)return;
  if(now-last<33)return schedule();
  t+=Math.min(.08,(now-last)*.001);last=now;draw();
 }
 function schedule(){if(!frame&&visible&&auto&&!document.hidden)frame=requestAnimationFrame(tick)}
 const obs=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){if(!mode)load(el.dataset.mol);else draw()}});
 ready=true;obs.observe(el);
 new ResizeObserver(()=>{
  const dim=Math.min(1900,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.6)));
  if(dim&&canvas.width!==dim){canvas.width=canvas.height=dim;gl.viewport(0,0,dim,dim);draw()}
 }).observe(canvas);
 canvas.addEventListener('webglcontextlost',()=>{el.classList.remove('rendered');pause.hidden=true;canvas.removeAttribute('tabindex')});
 document.addEventListener('visibilitychange',schedule);
 media.addEventListener('change',()=>{auto=!media.matches;update();draw()});
 pause.onclick=()=>{auto=!auto;update();draw()};
 if(!cover){
  canvas.onpointerdown=e=>{down=[e.clientX,e.clientY,x,y];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(!down)return;x=down[2]+(e.clientY-down[1])*.009;y=down[3]+(e.clientX-down[0])*.009;draw()};
  canvas.onlostpointercapture=()=>{down=null;schedule()};
  canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();x+=e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0;y+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0;draw()};
  canvas.tabIndex=0;
 }
}
document.querySelectorAll('[data-mol]').forEach(make);
const inspect=document.querySelector('.inspect');
document.querySelectorAll('.formats button').forEach((btn,i,all)=>{
 btn.onclick=()=>{
  for(const item of all){const on=btn===item;item.setAttribute('aria-pressed',String(on));document.getElementById(item.getAttribute('aria-controls')).hidden=!on}
  inspect.swap(btn.dataset.pdb);
  inspect.querySelector('img').alt=btn.textContent+' structure';
  inspect.querySelector('canvas').setAttribute('aria-label',btn.textContent+' structure. Drag or use arrow keys to rotate.');
 }
});
})();
