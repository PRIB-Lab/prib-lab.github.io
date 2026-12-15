/* A conceptual loop. The strands and pulses don't encode experimental measurements. */
(()=>{
 const ring=document.querySelector('.orb'),canvas=ring.querySelector('canvas'),ctx=canvas.getContext('2d');
 const steps=[...document.querySelectorAll('.chapters article')],links=[...document.querySelectorAll('.jumps a')];
 const pause=ring.querySelector('button'),policy=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=2*Math.PI;
 let running=!policy.matches,visible=false,index=-1,time=0,frame=0,last=0,phase=0;
 function plot(){
  const s=canvas.width/700;
  ctx.setTransform(s,0,0,s,canvas.width/2,canvas.width/2);ctx.clearRect(-350,-350,700,700);
  ctx.globalCompositeOperation='lighter';
  function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
  const g=ctx.createRadialGradient(0,0,105,0,0,325);
  g.addColorStop(0,'#1d6bff00');g.addColorStop(.46,'#125eff28');g.addColorStop(1,'#1d6bff00');
  dot(0,0,325,g);
  const a=Math.max(0,1-phase),c=Math.max(0,phase-1),b=1-a-c;
  for(let i=0;i<180;i++){
   const t=i*tau/180,x=Math.cos(t),y=Math.sin(t);
   ctx.beginPath();ctx.moveTo(x*305,y*305);ctx.lineTo(x*(i%15?309:316),y*(i%15?309:316));ctx.lineWidth=1;ctx.strokeStyle=i%15?'#86acff45':'#b8d5ff90';ctx.stroke();
   if(b>.01){
    const l=183+25*Math.cos(t*3+time),h=37+Math.cos(t*12+time*2)*22+Math.sin(7*t+time)*14;
    ctx.beginPath();ctx.moveTo(l*x,l*y);ctx.lineTo((l+h)*x,(l+h)*y);
    ctx.strokeStyle='rgba(64,163,255,'+.52*b+')';ctx.lineWidth=2;ctx.stroke();
    dot((l+h+13)*x,(l+h+13)*y,2,'rgba(173,216,255,'+.86*b+')');
   }
  }
  for(let j=0;j<68;j++){
   const f=j/67,u=f*tau,shift=time*.31;
   ctx.beginPath();
   for(let i=0;i<=300;i++){
    const t=tau*i/300,theta=t+shift*.46;
    const r=211+
     a*(42*Math.cos(t*3+shift+u*.88)+23*Math.sin(t*5+u*.53-shift)+17*Math.cos(u*2+shift))+
     b*(40*Math.sin(u)+24*Math.cos(3*t+time)+9*Math.sin(6*t+u))+
     c*(52*Math.cos(2*t+shift+u)+22*Math.sin(4*t-shift+u*2));
    const k=theta+c*.2*Math.sin(3*t+u+shift);
    const x=r*Math.cos(k),y=r*Math.sin(k);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    if((i*37+j*97)%109===0)dotSoon(x,y,j);
   }
   ctx.lineWidth=j%9===0?1.45:.85;
   ctx.strokeStyle=j%9===0?'#62aaff99':j%4===0?'#5ea7ff69':'#246aff59';
   ctx.stroke();
  }
  function dotSoon(x,y,j){ctx.rect(x,y,j%3?1:2,1.3);ctx.moveTo(x,y)}
  const start=-Math.PI*.5;
  for(let i=0;i<3;i++){
   const t=start+tau*i/3,x=298*Math.cos(t),y=298*Math.sin(t);
   ctx.beginPath();ctx.arc(0,0,298,t+.03,t+tau/3-.03);ctx.strokeStyle='#7fa6f075';ctx.lineWidth=1;ctx.stroke();
   if(index===i){dot(x,y,14,'#ff553432');dot(x,y,7,'#ff6549');dot(x,y,3,'#ffb398')}
   else dot(x,y,4,'#accaff');
  }
  for(let k=0;k<52;k++){
   let t=start+time*.56-k*.007;
   dot(298*Math.cos(t),298*Math.sin(t),3-k*.047,'rgba(165,218,255,'+(1-k/52)+')')
  }
 }
 function schedule(){if(!frame&&visible&&!document.hidden&&(running||Math.abs(index-phase)>.003))frame=requestAnimationFrame(tick)}
 function tick(now){
  frame=0;if(!visible||document.hidden)return;
  if(now-last<33)return schedule();
  const dt=Math.min(.09,(now-last)/1000);last=now;
  if(running)time+=dt;
  phase+=(index-phase)*Math.min(1,dt*6);plot();schedule();
 }
 function step(){
  const pos=innerWidth<=760&&innerHeight>520?.67:.5;
  let next=0;
  steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*pos)next=i});
  if(next===index)return;
  index=next;ring.dataset.phase=index;
  links.forEach((l,i)=>{if(i===index)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
  ring.querySelector('small').textContent='0'+(index+1)+' / 03';ring.querySelector('span').textContent=links[index].textContent;
  if(!running||!visible)phase=index;
  if(visible)plot();schedule()
 }
 function toggle(on){
  running=on;ring.classList.toggle('still',!on);pause.setAttribute('aria-label',(on?'Pause':'Play')+' diagram');
  if(!on)phase=index;plot();schedule()
 }
 new ResizeObserver(()=>{canvas.width=canvas.height=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));plot();step()}).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){step();plot();schedule()}}).observe(canvas);
 addEventListener('scroll',step,{passive:true});addEventListener('resize',step);document.addEventListener('visibilitychange',schedule);
 pause.onclick=()=>toggle(!running);policy.addEventListener('change',()=>toggle(!policy.matches));step();toggle(running);
})();
