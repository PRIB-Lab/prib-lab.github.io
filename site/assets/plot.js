// Only aggregate outputs from a synthetic demonstration. No sequences or inference.
(()=>{
const plot=document.querySelector('.plot'),form=document.getElementById('criteria');
const byId=id=>document.getElementById(id);
let focus=null;
function chart(data,render){
 const inGrid=plot.contains(document.activeElement);
 plot.innerHTML=data.map(d=>{
  const label=d.id+' · '+d.status+' · risk '+d.risk.toFixed(1);
  return '<button class="tile '+(d.pass?'keep':'skip-tile')+'" data-id="'+d.id+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(d.id===focus)+'" tabindex="'+(d.id===focus?'0':'-1')+'"><span>'+d.id.slice(2)+'</span><span class="tile-bars">'+[d.a,d.b,d.c].map(v=>'<i style="height:'+Math.max(3,v)+'%"></i>').join('')+'</span></button>'
 }).join('');
 function pick(id){focus=id;render()}
 plot.onclick=e=>{const el=e.target.closest('.tile');if(el)pick(el.dataset.id)};
 plot.onkeydown=e=>{
  const cols=Number(getComputedStyle(plot).getPropertyValue('--cols'))||10;
  const dir={ArrowUp:-cols,ArrowDown:cols,ArrowRight:1,ArrowLeft:-1}[e.key];
  if(!dir)return;
  e.preventDefault();
  const next=data[data.findIndex(d=>d.id===focus)+dir];
  if(next)pick(next.id)
 };
 if(inGrid){
  const active=plot.querySelector('[aria-pressed="true"]');
  active.focus({preventScroll:true});
  if(active.getBoundingClientRect().top<40||active.getBoundingClientRect().bottom>innerHeight)active.scrollIntoView({block:'center',behavior:'instant'})
 }
}
fetch('/assets/portfolio.json').then(r=>r.json()).then(data=>{
 const number=(field,d)=>form?Number(form.elements[field].value):d;
 function render(){
  const limit=number('limit',70),effort=number('effort',100),priority=form?form.elements.priority.value:'balanced';
  const weights={balanced:[.4,.35,.25],aggregation:[.7,.15,.15],scale:[.15,.7,.15],stability:[.15,.15,.7]}[priority];
  const rows=data.map(([a,b,c,e,critical],i)=>{
   const risk=+(a*weights[0]+b*weights[1]+c*weights[2]).toFixed(1);
   const status=critical?'Critical flag':risk>=limit?'Risk limit':e>effort?'Effort limit':'Shortlisted';
   return {id:'P-'+String(i+1).padStart(3,'0'),a,b,c,e,risk,status,pass:status==='Shortlisted'};
  }).sort((a,b)=>a.risk-b.risk);
  if(!form){chart(rows);return}
  const keep=rows.filter(d=>d.pass);
  if(!focus)focus=(keep[0]||rows[0]).id;
  byId('limit-value').textContent=limit;
  byId('effort-value').textContent=effort;
  byId('count').textContent=keep.length+' of 100 shortlisted';
  byId('choices').innerHTML=rows.map(d=>'<option '+(focus===d.id?'selected':'')+'>'+d.id+'</option>').join('');
  const d=rows.find(v=>v.id===focus);
  byId('readout').textContent=d.id+'   /   '+d.status+'   /   Risk '+d.risk.toFixed(1);
  byId('selection').textContent=d.status+' · Overall risk '+d.risk.toFixed(1);
  byId('traits').innerHTML=['Aggregation','Scale-up','Stability','Effort index'].map((s,i)=>'<div>'+s+'<strong>'+[d.a,d.b,d.c,d.e][i].toFixed(1)+'</strong></div>').join('');
  byId('shortlist').innerHTML=keep.length?keep.slice(0,10).map((d,i)=>'<tr><td>'+(i+1)+'</td><td><button type="button" data-id="'+d.id+'">'+d.id+'</button></td>'+[d.a,d.b,d.c,d.e,d.risk].map(n=>'<td>'+n.toFixed(1)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="7">No candidates meet both limits. Raise a limit or reset.</td></tr>';
  chart(rows,render);
 }
 if(form){
  form.oninput=()=>{focus=null;render()};
  form.onreset=()=>{focus=null;requestAnimationFrame(render)};
  byId('choices').onchange=e=>{focus=e.target.value;render()};
  byId('shortlist').onclick=e=>{if(e.target.dataset.id){focus=e.target.dataset.id;render();byId('choices').focus()}};
 }
 render();
}).catch(()=>{plot.textContent='The demo data could not load. Please reload this page.'});
})();
