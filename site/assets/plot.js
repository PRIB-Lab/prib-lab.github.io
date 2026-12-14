// Only aggregate outputs from a synthetic demonstration. No sequences or inference.
(()=>{
const plot=document.querySelector('.plot'),form=document.getElementById('criteria');
const byId=id=>document.getElementById(id);
let focus=null;
function chart(data,render){
 const W=540,H=306,x=v=>54+4.61*v,y=v=>258-v*2.35;
 let svg='<svg role="img" aria-label="Aggregation risk on the horizontal axis and stability risk on the vertical axis. Blue points pass the filters. Coral points are excluded." viewBox="0 0 '+W+' '+H+'">';
 for(let n=0;n<=100;n+=20){
  svg+='<path stroke="#d3ddec" stroke-width="1" d="M54 '+y(n)+'H515 M'+x(n)+' 23V258"/>';
  svg+='<text x="44" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text><text x="'+x(n)+'" y="278" text-anchor="middle">'+n+'</text>';
 }
 svg+='<text x="285" y="303" text-anchor="middle">Aggregation risk</text><text transform="translate(15 145) rotate(-90)" text-anchor="middle">Stability risk</text>';
 for(const d of [...data].sort((a,b)=>a.pass-b.pass)){
  svg+='<circle data-id="'+d.id+'" cx="'+x(d.a)+'" cy="'+y(d.c)+'" r="5.25" fill="'+(d.pass?'#255bdb':'#e45c48')+'" fill-opacity=".85" stroke="white" stroke-width="1"><title>'+d.id+' · '+d.status+'</title></circle>';
 }
 const current=data.find(d=>d.id===focus);
 if(form&&current)svg+='<circle pointer-events="none" cx="'+x(current.a)+'" cy="'+y(current.c)+'" r="9" stroke-width="2.2" fill="none" stroke="#092343"/>';
 plot.innerHTML=svg+'</svg>';
 if(form)plot.onclick=e=>{if(e.target.dataset.id){focus=e.target.dataset.id;render()}};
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
