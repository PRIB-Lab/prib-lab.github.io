/* Connections between the research questions and the work each informs. */
(()=>{
const $=q=>document.querySelector(q);
const tracks=[[0,1,5],[0,1,2,3,4],[2,4,5]];
const gaps=[...document.querySelectorAll('[data-gap]')],nodes=[...document.querySelectorAll('[data-idx]')];
const links=$('.threads');
let gi=0,ni=0;
function wires(){
 const r=links.getBoundingClientRect();
 links.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
 const paths=[];
 tracks.forEach((list,k)=>{
  const left=gaps[k].getBoundingClientRect();
  const x=left.right-r.left,y=left.top-r.top+left.height/2;
  for(const idx of list){
   const b=nodes[idx].getBoundingClientRect();
   const X=b.left-r.left,Y=b.top-r.top+b.height/2;
   const d='M'+x+' '+y+' C'+(x+.5*(X-x))+' '+y+' '+(X-.5*(X-x))+' '+Y+' '+X+' '+Y;
   const cls=ni===idx&&gi===k?'lit':ni===idx||gi===k?'related':'';
   paths.push({priority:cls==='lit'?2:cls?1:0,s:'<path class="'+cls+'" d="'+d+'"/>'});
  }
 });
 links.innerHTML=paths.sort((a,b)=>a.priority-b.priority).map(p=>p.s).join('');
}
function show(){
 gaps.forEach((g,k)=>{g.setAttribute('aria-pressed',String(k===gi));g.classList.toggle('related',tracks[k].includes(ni))});
 nodes.forEach((n,k)=>{
  n.setAttribute('aria-pressed',String(k===ni));n.classList.toggle('related',tracks[gi].includes(k));
  $('#brief'+k).hidden=k!==ni;
 });
 wires();
}
nodes.forEach((el,k)=>el.onclick=()=>{
 ni=k;if(!tracks[gi].includes(k))gi=[0,0,2,1,2,2][k];show()
});
gaps.forEach((el,k)=>el.onclick=()=>{gi=k;ni=[0,3,5][k];show()});
new IntersectionObserver(([entry])=>{if(entry.isIntersecting)wires()}).observe($('.wiring'));
new ResizeObserver(wires).observe($('.wiring'));document.fonts.ready.then(wires);show();

/* Deterministic, fictional outcomes, using two rows of the public synthetic portfolio. */
const screen=$('#screen'),profiles=$('#profiles');
let priority,choice,review,stage,rows,comparison;
const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
function render(resetFocus=true){
 const primary=priority===0?1:0,sel=rows[primary],other=rows[1-primary],criterion=priority===0?'stability':'aggregation';
 const topic=priority===0?'stable':'free of clumps';
 const state=stage===3?(review===1?'Review pending':choice===1?'On hold':'Advance for review'):stage===2?'Awaiting review':'Selected';
 profiles.innerHTML=rows.map(({id,a,c,r},i)=>{
  const active=stage>0&&i===primary;
  return '<div class="candidate '+(active?'active':'')+'"><div><b>'+id+'</b><small>'+(active?state:'Overall risk &nbsp; '+r.toFixed(1))+'</small></div>'+
  [['Stability risk',c],['Aggregation risk',a]].map(([label,v],k)=>'<div class="meter '+(stage&&priority===k?'chosen':'')+'"><span>'+label+'</span><span class="meter-track"><i style="width:'+v+'%"></i></span><b>'+v.toFixed(1)+'</b></div>').join('')+'</div>'
 }).join('');
 const ahead=comparison.filter(d=>d[priority===0?2:0]<sel[priority===0?'c':'a']).length;
 $('#comparison').innerHTML=stage===0?'<b>Search result</b> &nbsp; The overall scores differ by just 0.1 after rounding. Inspect the individual risks before choosing.':'<b>Portfolio check</b> &nbsp; '+sel.id+' ranks '+(ahead+1)+' of '+comparison.length+' for lowest '+criterion+' risk among designs with overall risk from 25 to 35. Only the two shown are eligible in this example.';
 const outcome=choice===0?'met the requirement':choice===1?'missed the requirement':'gave an inconclusive result';
 const result=choice===0?'The result agrees with the model on this property. Other risks remain open.':choice===1?'The lower-risk candidate missed the requirement. That challenges the prediction, but tells us nothing certain about the other candidate.':'This observation cannot distinguish the two explanations. The result should stay out of the evidence used for ranking.';
 let title,body,options;
 if(stage===0){
  title='Set the constraint.';
  body='Both designs fit the available budget. Which property is essential for this project?';
  options=['It must stay stable','It must resist aggregation'];
 }else if(stage===1){
  title='Test '+sel.id+'.';
  body='Its lower '+criterion+' risk makes it the first choice. The hypothesis is that it will stay '+topic+' under the agreed conditions. Choose a simulated lab result.';
  options=['Meets the requirement','Misses the requirement','Inconclusive'];
 }else if(stage===2){
  title='Review the observation.';
  body=sel.id+' '+outcome+'. '+result;
  options=choice===2?['Request a review']:['Accept this observation','Question the evidence'];
 }else{
  if(review===1){
   title='Keep the decision open.';
   body='The ranking stays unchanged. Check whether the prior evidence and the new observation refer to comparable conditions before spending another lab slot. Neither candidate advances yet.';
  }else if(choice===1){
   title='Reconsider '+other.id+'.';
   body='Put '+sel.id+' on hold for this requirement. Revisit '+other.id+' against the failure just observed. Keep the failure with the conditions in which it occurred. The next question is whether the same risk applies to both.';
  }else{
   title='Advance '+sel.id+' for review.';
   body='Keep this result with the conditions it supports. The next decision is whether '+(priority===0?'aggregation':'stability')+' could still rule it out. A result on one property cannot establish overall performance.';
  }
  options=['Compare another path'];
 }
 $('#phase').textContent='0'+(stage+1)+' / 04   ·   '+['Priority','Lab result','Expert review','Next decision'][stage];
 document.querySelectorAll('.progress i').forEach((el,i)=>el.classList.toggle('on',i<=stage));
 screen.innerHTML='<h3 tabindex="-1">'+title+'</h3><p>'+body+'</p><div>'+options.map((t,i)=>'<button data-answer="'+i+'">'+t+arrow+'</button>').join('')+'</div>';
 if(resetFocus){
  const h=screen.querySelector('h3');h.focus({preventScroll:true});
  if(innerWidth<761&&h.getBoundingClientRect().top<40)h.scrollIntoView({block:'center'});
 }
}
function reset(focus){priority=choice=review=-1;stage=0;render(focus)}
screen.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const i=+b.dataset.answer;
 if(stage===3)return reset(true);
 if(stage===0)priority=i;
 if(stage===1)choice=i;
 if(stage===2)review=choice===2?1:i;
 stage++;render()
};
$('#startOver').onclick=()=>{if(rows)reset(true)};
fetch('/assets/portfolio.json').then(r=>r.json()).then(data=>{
 comparison=data.filter(([a,b,c])=>{const r=.4*a+.35*b+.25*c;return r>=25&&r<=35});
 rows=[18,86].map(i=>{const [a,b,c]=data[i-1];return {id:'P-'+('00'+i).slice(-3),a,c,r:a*.4+b*.35+c*.25}});
 reset(false);
}).catch(()=>{screen.innerHTML='<p>The example could not load. <a href="/platform/">See the platform</a>.</p>'});
})();
