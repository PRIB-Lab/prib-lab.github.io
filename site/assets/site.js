const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
function toggle(open){
 menu.setAttribute('aria-expanded',String(open));
 document.body.classList.toggle('open',open);
}
menu.onclick=()=>{toggle(!document.body.classList.contains('open'));if(document.body.classList.contains('open'))nav.querySelector('a').focus({preventScroll:true})};
nav.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open')){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)});
document.querySelectorAll('.topics details').forEach(section=>section.addEventListener('toggle',()=>{
 if(section.open)for(const d of section.parentNode.children)if(d!==section)d.open=false;
}));
if(document.body.classList.contains('home')){
 const old={loop:'/science/#loop',platform:'/platform/',workbench:'/platform/#workbench',lab:'/lab/',solutions:'/platform/#solutions',research:'/research/',team:'/lab/#team'};
 function followOldLink(){
 const legacy=old[location.hash.slice(1)];
 if(typeof legacy==='string')location.replace(legacy);
 }
 window.addEventListener("hashchange",followOldLink);
 followOldLink();
}
