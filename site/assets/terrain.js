// An illustrative two-well surface, independent of the structures in the viewer.
(()=>{
const c=document.querySelector('.terrain canvas'),ctx=c.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let phase=0,frame=0,last=0,visible=false;
function energy(x,y){
 const well=(a,b,s)=>Math.exp(-((x-a)**2+(y-b)**2)/s);
 return .25*(x*x+y*y)-1.4*well(-.52,.1,.24)-1.6*well(.58,-.12,.18)+.45*well(0,.15,.4)+.19*Math.sin(5*x+3*y)*Math.sin(3*y);
}
function surface(){
 const w=c.width,h=c.height;
 ctx.clearRect(0,0,w,h);
 const a=.27+.14*Math.sin(phase),co=Math.cos(a),si=Math.sin(a);
 const project=(x,y)=>[w*(.51+.297*(x*co-y*si)),h*(.53+.15*(y*co+x*si)-.195*energy(x,y))];
 const lines=78,pts=100;
 for(let j=0;j<=lines;j++){
  const y=2.2*(j/lines-.5),t=j/lines;
  const line=new Path2D();
  for(let i=0;i<=pts;i++){
   const x=3*(i/pts-.5);
   line.lineTo(...project(x,y));
  }
  ctx.beginPath();ctx.fillStyle='#0b1c39';
  const base=new Path2D(line);base.lineTo(...[project(1.5,y)[0],h]);base.lineTo(project(-1.5,y)[0],h);base.closePath();ctx.fill(base);
  ctx.strokeStyle='rgba('+[80+95*t,135+85*t,255,.55+.4*t]+')';ctx.lineWidth=w*.00105;ctx.stroke(line);
 }
 const shade=ctx.createRadialGradient(w*.49,h*.51,w*.23,w*.49,h*.51,w*.53);
 shade.addColorStop(0,'#0b1c3900');shade.addColorStop(1,'#0b1c39');
 ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
}
function update(now){
 if(!visible||reduce.matches)return;
 if(now-last>65){phase+=.022;surface();last=now}
 frame=requestAnimationFrame(update);
}
function run(){cancelAnimationFrame(frame);surface();if(visible&&!reduce.matches)frame=requestAnimationFrame(update)}
new ResizeObserver(()=>{
 c.width=Math.floor(c.clientWidth*1.65);c.height=Math.floor(c.clientHeight*1.65);run();
}).observe(c);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(c);
reduce.addEventListener('change',run);
})();
