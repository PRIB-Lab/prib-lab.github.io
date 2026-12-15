/* A projected bundle of paths. These are conceptual trajectories, not measurements. */
(()=>{
 const qs=s=>document.querySelector(s), hero=qs('.water'), diagram=qs('.loom');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), controls=document.querySelectorAll('.still');
 const cards=[...document.querySelectorAll('.steps7 details')];
 let phase=0, aim=0, stopped=false, time=0, tick=0, last=0;
 const visible=new Set();
 const {sin,cos,PI}=Math;
 function panel(canvas){
  const c=canvas.getContext('2d');
  if(!c)return;
  const r=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio,canvas===hero?1.35:2);
  if(!r.width||!r.height)return;
  const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.scale(w/800,h/588);
  return c;
 }
 // Suspended matter is rendered at different focal depths above a stationary illustration.
 function suspended(t){
  const c=panel(hero);if(!c||motion.matches)return;
  let seed=12676;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const a=hero.height/hero.width;
  c.scale(1,800*a/588);c.globalCompositeOperation='lighter';
  for(let i=0;i<162;i++){
   const depth=rand()**3,x=(rand()*860+(t*1.6+7*sin(t*.4+i))*(.4+depth*2))%860-30;
   const y=((rand()*800+800-(t*(1.9+depth*3))%800+3*sin(i+t*.45))%800)*a;
   const size=(.6+depth*rand()**2*9)*Math.max(1,a*.82);
   const v=(.07+.31*rand())*(.63+.34*sin(t*.9+i))*(x/800+.15);
   const g=c.createRadialGradient(x,y,0,x,y,size);
   g.addColorStop(0,'rgba(255,235,208,'+v+')');g.addColorStop(1,'rgba(167,213,255,0)');
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2);
  }
 }
 // Rotate and compress a continuous three-dimensional ribbon as the question changes.
 function draw(t){
  const c=panel(diagram);if(!c)return;
  const TAU=2*PI;
  const focus=sin(phase*PI/2),back=phase/2;
  c.save();c.translate(400,294);c.scale(.822,.822);c.translate(-400,-294);
  const count=105;
  const cosTable=[],sinTable=[],phaseTable=[];
  const spin=t*.12+phase*.77;
  for(let i=0;i<=200;i++){
   const u=TAU*i/200;
   cosTable.push(cos(u));sinTable.push(sin(u));phaseTable.push(u*1.5+spin+.24*sin(u*3+t*.22));
  }
  const lines=[];
  for(let k=0;k<count;k++){
   let h=k/(count-1)*2-1;
   let path=new Path2D(),accent=new Path2D(),z=0,x=0,y=0,previous=false;
   for(let i=0;i<=200;i++){
    const u=i/200, cx=cosTable[i],sy=sinTable[i];
    const spread=(1-.64*focus)*(.65-.4*cx)+.38;
    const theta=phaseTable[i];
    const r=h*100*spread;
    const skin=cos(theta)*r;
    z=sin(theta)*r;
    const radius=228+skin;
    x=398+(radius*1.19)*cx+z*.58+13*sy;
    y=286+radius*.67*sy+z*.54-56*cx+33*sin(2*TAU*u+spin)*(.6+back);
    if(!i)path.moveTo(x,y);else path.lineTo(x,y);
    // Upper left: a family of designs, right neck: selection, bottom return: evidence.
    const active=cos(TAU*(u-.602-.297*phase))>.58;
    if(active) previous?accent.lineTo(x,y):accent.moveTo(x,y);
    previous=active;
   }
   lines.push([path,h,accent]);
  }
  // Opposite edges meet after one turn of the strip.
  const g=c.createLinearGradient(46,345,735,172);
  g.addColorStop(0,'#1c478e');g.addColorStop(.4,'#2864bd');g.addColorStop(1,'#699fe1');
  for(const [path,h,accent] of lines){
   c.lineWidth=1.05+Math.abs(h)*.46;c.globalAlpha=.54+.33*Math.abs(h);c.strokeStyle=g;c.stroke(path);
   c.strokeStyle=h>0?'#fe9266':'#f25432';c.lineWidth=1.7;c.globalAlpha=.82;c.stroke(accent);
  }
  c.save();
  c.lineCap='round';c.lineWidth=3.1;
  for(let i=1;i<lines.length;i+=9){
   c.setLineDash([12+i%18,1700]);c.lineDashOffset=-((t*98+i*217+phase*420)%1706);
   c.strokeStyle='#fff';c.globalAlpha=.94;c.stroke(lines[i][0]);
  }
  c.restore();c.restore();
 }
 function frame(now){
  tick=0;
  if(!visible.size||document.hidden)return;
  const running=!stopped&&!motion.matches;
  if(!running) phase=aim;
  if(!running||now-last>=32){
   const dt=Math.max(0,Math.min(.08,(now-last)/1000));
   last=now;if(running)time+=dt;
   phase+=(aim-phase)*(1-Math.exp(-5*dt));
   if(visible.has(hero))suspended(time);
   if(visible.has(diagram))draw(time);
  }
  if(running)wake();
 }
 function wake(){if(!tick)tick=requestAnimationFrame(frame)}
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);
  wake();
 });
 [hero,diagram].forEach(el=>{observer.observe(el);new ResizeObserver(wake).observe(el)});
 function control(){
  for(const pause of controls){
  pause.hidden=motion.matches||!diagram.getContext("2d");
  pause.classList.toggle('paused7',stopped);
  pause.setAttribute('aria-label',stopped?'Play animation':'Pause animation');
  }
  wake();
 }
 cards.forEach((card,i)=>card.addEventListener('toggle',()=>{
  if(!card.open)return;
  for(const other of cards)if(other!==card)other.open=false;
  aim=i;
  diagram.parentElement.dataset.phase=i;
  wake();
 }));
 for(const pause of controls)pause.onclick=()=>{stopped=!stopped;control()};
 document.addEventListener('visibilitychange',wake);
 motion.addEventListener('change',control);
 draw(0);control();
})();
