(() => {
  "use strict";
  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (menu && nav) {
    menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded","false"); }));
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); menu.setAttribute("aria-expanded","false"); menu.focus(); } });
  }
  const byId = id => document.getElementById(id);
  const input = byId("threshold"), sort = byId("sort"), tbody = byId("candidate-rows"), points = byId("plot-points");
  if (!input || !sort || !tbody || !points) return;
  const rows = [[22,29,20],[31,22,32],[17,39,34],[42,28,37],[35,43,33],[50,41,46],[44,56,41],[62,50,45],[57,63,59],[68,65,58],[78,72,65],[85,79,87]].map(([agg,scale,stab],i) => ({id:"PRB–"+String(i+1).padStart(2,"0"),agg,scale,stab,overall:Math.round(.4*agg+.35*scale+.25*stab)}));
  let selected = rows[0].id;
  const make = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  function render() {
    const threshold = Number(input.value);
    const sorted = rows.slice().sort((a,b) => a[sort.value]-b[sort.value] || a.id.localeCompare(b.id));
    const pass = rows.filter(r=>r.overall<threshold).length;
    byId("threshold-value").textContent=String(threshold); byId("total-count").textContent=String(rows.length); byId("pass-count").textContent=String(pass); byId("review-count").textContent=String(rows.length-pass);
    tbody.replaceChildren(); points.replaceChildren();
    for (const r of sorted) {
      const tr=make("tr",undefined,r.id===selected?"selected":"");
      const td=make("td"); const button=make("button",r.id); button.type="button"; button.setAttribute("aria-pressed",String(r.id===selected)); button.addEventListener("click",()=>{selected=r.id;render();const current=[...tbody.querySelectorAll("button")].find(x=>x.textContent===selected);current?.focus({preventScroll:true});});td.append(button);tr.append(td);
      for(const k of ["agg","scale","stab","overall"])tr.append(make("td",String(r[k])));
      tr.append(make("td",r.overall<threshold?"Below threshold":"Review",r.overall<threshold?"":"flag"));tbody.append(tr);
      const c=document.createElementNS("http://www.w3.org/2000/svg","circle");c.setAttribute("cx",42+2.78*r.agg);c.setAttribute("cy",188-1.68*r.stab);c.setAttribute("r",r.id===selected?7:4.7);c.setAttribute("fill",r.overall<threshold?"#4774cc":"#e95542");c.setAttribute("stroke",r.id===selected?"#17243a":"#fff");c.setAttribute("stroke-width",r.id===selected?"2":"1");const title=document.createElementNS("http://www.w3.org/2000/svg","title");title.textContent=r.id+" · Overall risk "+r.overall;c.append(title);points.append(c);
    }
    const r=rows.find(x=>x.id===selected);byId("selected-id").textContent=r.id;byId("selected-score").textContent=String(r.overall);
    const bars=byId("risk-bars");bars.replaceChildren();for(const [key,name] of [["agg","Aggregation"],["scale","Scale-up sensitivity"],["stab","Stability"]]){const row=make("div",undefined,"risk-row");row.append(make("span",name),make("strong",String(r[key])));const track=make("div"),fill=make("i");fill.style.width=r[key]+"%";track.append(fill);row.append(track);bars.append(row);}
    byId("candidate-status").textContent=(r.overall<threshold?"Below review threshold":"Flagged for review")+" · illustrative";
  }
  input.addEventListener("input",render);sort.addEventListener("change",render);byId("reset-demo").addEventListener("click",()=>{input.value="70";sort.value="overall";selected=rows[0].id;render();});render();
})();