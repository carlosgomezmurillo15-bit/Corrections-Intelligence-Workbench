"use strict";

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

const pages = {
  index:"Case Desk", reports:"Source Reporting",
  analysis:"Analysis", brief:"Intelligence Brief"
};
const desc = [
  "Assignments and activity", "Read and compare records",
  "Links, timeline and findings", "Judgments and next steps"
];

const p = location.pathname.split("/").pop().split(".")[0] || "index";
const query = new URLSearchParams(location.search);

function read(k, fallback) {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
  catch { return fallback; }
}

const requested = query.get("case") || read("ciw:last-file","payment");
const id = Object.hasOwn(CASES,requested) ? requested : "payment";
const c = CASES[id], docs = c.docs, key = "ciw:training-files:v1:" + id;
const w = Object.assign({
  reviews:{}, drafts:{}, findings:[], theories:{}, brief:{}, log:[], notes:""
}, read(key,{}));

try { localStorage.setItem("ciw:last-file",JSON.stringify(id)); } catch {}

const valid = n => Number.isInteger(n) && n >= 1 && n <= docs.length;
let n = Number(query.get("s"));
if (!valid(n)) n = 1;
let other = Number(query.get("with"));
if (!valid(other) || other === n) other = 0;

let tab = query.get("view") || "links";
let term = "", reviewFilter = "All", clock = "Event time", tour = 0;
let focus = query.get("ref") || "", local = false, zoom = 1, pan = [0,0], drag = null;
const xy = {};
const entities = [...new Set(docs.flatMap(d => d[4].split(";")))];
const store = $("#workspace");

function link(page,text,params={},cls="",caseId=id) {
  const qs = new URLSearchParams({case:caseId,...params}).toString();
  return `<a class="${cls}" href="${page}.html?${esc(qs)}">${esc(text)}</a>`;
}
function btn(cmd,text,v="") {
  return `<button type="button" data-do="${cmd}" data-v="${esc(v)}">${esc(text)}</button>`;
}
function card(label,html) {
  return `<section class="panel pad"><h2>${esc(label)}</h2>${html}</section>`;
}
function cap(k,t) {
  return `<div class="cap"><span class="k">${esc(k)}</span><h2>${esc(t)}</h2></div>`;
}
function heading(t) {
  return `<span class="k">Analyst workspace</span><h1>${esc(t)}</h1>`;
}
function area(k,t,v) {
  return `<label for="${k}">${esc(t)}</label><textarea id="${k}">${esc(v)}</textarea>`;
}
function pick(k,t,opts,val) {
  return `<label for="${k}">${esc(t)}</label><select id="${k}">` +
    opts.map(([v,s]) => `<option value="${esc(v)}" ${
      String(v)===String(val)?"selected":""
    }>${esc(s)}</option>`).join("") + "</select>";
}

const list = a => a.map(x => [x,x]);
const source = i => link("reports",docs[i-1][0],{s:i});
const refs = i => docs[i-1][4].split(";");
const count = () => Object.keys(w.reviews).length;
let timer;

function tell(s) {
  $("#notice").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => $("#notice").textContent = "",3000);
}
function save(event) {
  if (event) {
    w.log.unshift({text:event,at:new Date().toISOString()});
    w.log = w.log.slice(0,30);
  }
  try {
    localStorage.setItem(key,JSON.stringify(w));
    $("#status").textContent = "Saved in this browser";
    if (event) tell(event);
  } catch {
    tell("Browser saving is unavailable. Export your brief before closing.");
  }
}

function shell() {
  document.title = pages[p] + " | Corrections Intelligence Workbench";
  $("#rail").innerHTML = `
    <div class="brand">
      <b class="seal">CI</b>
      <div><b>Corrections Intelligence</b><small>Analytical Workbench</small></div>
    </div>
    <div class="selected"><span class="k">Selected file</span><b>${esc(c.name)}</b></div>
    <nav aria-label="Workspace">
      ${Object.entries(pages).map(([k,v],i) => `
        <a href="${k}.html?case=${id}" ${k===p?'aria-current="page" class="on"':""}>
          ${String(i+1).padStart(2,"0")} &nbsp; ${v}<small>${desc[i]}</small>
        </a>`).join("")}
    </nav>
    <div class="railfoot">TRAINING EDITION<small>Fictional records · browser-local drafts</small></div>`;
  $("#bar").innerHTML = `<div class="line meta">
    <span>CASEWORK / ${esc(pages[p].toUpperCase())}</span>
    <span id="status">Local workspace</span></div>`;
}

// The desk and introductory walkthrough
const steps = [
  ["Requirements","Read the supervisor’s question. Write down what decision the brief needs to support."],
  ["Planning and direction","Identify which records could settle the question and what you would need if they disagree."],
  ["Collection","Open the supplied records. This exercise uses a fixed packet; you do not collect live information."],
  ["Processing","Put records in order. Separate event time from filing time and mark accounts that copy earlier sources."],
  ["Analysis and production","Compare explanations. Save a judgment with the specific reports that support it."],
  ["Dissemination","Write for the named supervisor and export the brief. Record the next question their feedback should resolve."]
];

function guide() {
  return `<section class="panel pad">
    <span class="k">Start here · about one minute</span>
    <h2>From report to briefing</h2>
    <p>You are the analyst at fictional North River Center. A supervisor has a question.
    Your job is to work out what the records support, what they do not, and what to ask next.</p>
    <details id="walk"><summary>First visit? Walk through the intelligence cycle</summary>
    <div id="step"></div></details></section>`;
}
function showStep() {
  const el = $("#step");
  if (!el) return;
  el.innerHTML = `<p class="k">Step ${tour+1} of 6</p>
    <h3>${steps[tour][0]}</h3><p>${steps[tour][1]}</p>
    <div class="row">${tour ? btn("step","Back",-1) : ""}
    ${tour<5 ? btn("step","Next",1) : link("reports","Open the source packet",{s:1},"btn primary")}
    </div><small>Adapted for this exercise from the
    <a href="https://www.fbi.gov/image-repository/intelligence-cycle-graphic.jpg/view">FBI intelligence cycle</a>.</small>`;
}
function desk() {
  const next = docs.findIndex((_,i) => !w.reviews[i+1]) + 1;
  const activity = w.log.slice(0,4).map(x => `<div class="item">
    <small>${esc(new Date(x.at).toLocaleString())} · Your work</small><br>${esc(x.text)}</div>`).join("");
  const recent = docs.map((d,i) => ({d,i})).sort((a,b) => b.d[2].localeCompare(a.d[2]))
    .slice(0,3).map(({d,i}) => `<div class="item"><small>${d[2]} · Filed by ${esc(d[3])}</small>
    <br>${source(i+1)}</div>`).join("");

  return guide()+heading("Assigned case desk")+`<div class="desk">
    <aside class="queue panel">${cap("Choose a file","Assigned workload")}
      ${Object.entries(CASES).map(([k,f]) => link("index",f.name,{},"entry "+(k===id?"on":""),k)).join("")}
    </aside>
    <div class="file"><section class="panel">${cap(c.type,c.name)}
      <div class="pad"><span class="k">Background</span><p>${esc(c.background)}</p>
      <span class="k">Supervisor’s request</span><p>${esc(c.task)}</p>
      <div class="note"><b>Brief for: ${esc(c.recipient)}</b><br>${esc(c.deliver)}</div>
      <small>${count()} of ${docs.length} sources reviewed · ${w.findings.length} saved findings</small>
      <div class="row">${next
        ? link("reports","Review next source",{s:next},"btn primary")
        : link("analysis","Develop assessment",{view:"findings"},"btn primary")}
        ${link("analysis","Open timeline",{view:"timeline"},"btn")}
      </div></div></section>
      ${card("Case activity",activity+recent)}
      <details class="panel pad"><summary>Planning notes and open questions</summary>
        <ul>${c.gaps.map(g => `<li>${esc(g)}</li>`).join("")}</ul>
        ${area("notes","Your collection priorities",w.notes)}
      </details>
    </div></div>`;
}

// Reading, reviewing and comparing source material
function register() {
  return docs.map((d,i) => ({d,i:i+1})).filter(({d,i}) =>
    (reviewFilter==="All" || (reviewFilter==="Reviewed")===!!w.reviews[i]) &&
    d.slice(0,8).join(" ").toLowerCase().includes(term.toLowerCase())
  ).map(({d,i}) => `<a class="entry ${i===n?"on":""}" href="reports.html?case=${id}&amp;s=${i}">
    <small>${d[2]} · ${w.reviews[i]?"Reviewed":"Awaiting review"}</small><b>${esc(d[0])}</b></a>`
  ).join("") || "<p>No matching sources.</p>";
}
function exhibit(i) {
  const d = docs[i-1];
  return `<article><span class="k">Source ${i} · ${esc(d[3])}</span>
    <h3>${esc(d[0])}</h3><small>Event: ${d[1]} · Filed: ${d[2]} · 2026</small>
    <p>${esc(d[5])}</p><div class="exhibit"><b>Exhibit extract</b>\n${esc(d[6])}</div>
    <p><b>Limitation:</b> ${esc(d[7])}</p>
    <p><b>Draws on:</b> ${d[8].map(source).join(" · ")||"No earlier packet source cited."}</p>
    </article>`;
}
function reports() {
  const d = w.drafts[n] || w.reviews[n] || {};
  const choices = docs.map((r,i) => [i+1,r[0]]).filter(([i]) => i!==n);
  const comparison = !other ? "" : card("Source comparison",`<div class="pair">
    ${[n,other].map(i => `<div><h3>${esc(docs[i-1][0])}</h3>
    <div class="exhibit">${esc(docs[i-1][6])}</div><p>${esc(docs[i-1][7])}</p>
    ${source(i)}</div>`).join("")}</div>
    <p>Do these records independently support the same claim, repeat it, or disagree?</p>
    ${link("analysis","Write a finding citing both",{view:"findings",sources:n+","+other},"btn primary")}`);

  return heading("Source reporting")+`<div class="grid"><div>`+
    card("Source register",`<label for="search">Search this file</label>
      <input id="search" value="${esc(term)}">
      ${pick("filter","Status",list(["All","Awaiting review","Reviewed"]),reviewFilter)}
      <div id="reg">${register()}</div>`)+`</div><div>`+
    card("Selected source",exhibit(n)+pick("cmp","Compare with another report",
      [[0,"Choose a second source"],...choices],other))+comparison+
    card("Source review",`<form id="review">
      ${pick("rel","Reliability of the source",list(["Choose","Generally reliable","Mixed record","Unknown"]),d.rel||"Choose")}
      ${pick("cred","Support for this claim",list(["Choose","Corroborated","Plausible","Unverified"]),d.cred||"Choose")}
      ${area("why","Explain your rating",d.why)}
      <button class="primary">Save source review</button></form>`)+`</div></div>`;
}

// The link chart. Edges mean only "mentioned in this source."
const modes = {
  links:"Link chart", timeline:"Timeline", origins:"Source chain",
  theories:"Explanations", findings:"Findings"
};
function chart() {
  return `<div class="grid"><div>`+
    card("Chart controls",
      pick("node","Inspect a reference or source",[
        ...entities.map(x => [x,x]), ...docs.map((d,i) => ["S"+(i+1),d[0]])
      ],focus)+`<label class="check"><input type="checkbox" id="local" ${local?"checked":""}>
      Show neighbors only</label><div class="row">
      ${btn("zoom","+","1")}${btn("zoom","−","-1")}${btn("fit","Fit")}</div>
      <small>Drag a node to move it; drag empty space to pan. Boxes are sources;
      circles are references. A line means a mention.</small>`)+
    `<div id="inspect"></div></div>`+card("Reference chart",'<div id="plot"></div>')+`</div>`;
}
function draw() {
  const sn = docs.map((_,i) => "S"+(i+1)), all = [...entities,...sn];
  if (!all.includes(focus)) focus = entities[0];
  const isS = k => sn.includes(k), num = k => +k.slice(1);
  const near = isS(focus) ? refs(num(focus)) : sn.filter(k => refs(num(k)).includes(focus));
  const active = k => !local || k===focus || near.includes(k);
  const pos = {};

  function ring(arr,rx,ry,t) {
    arr.forEach((k,i) => {
      const a = t+i*Math.PI*2/arr.length;
      pos[k] = xy[k] || [300+rx*Math.cos(a),200+ry*Math.sin(a)];
    });
  }
  ring(entities,115,77,-1.57);
  ring(sn,232,152,-1.35);

  let svg = "";
  for (const k of sn) for (const v of refs(num(k))) {
    if (!active(k) || !active(v)) continue;
    const [x,y]=pos[k], [u,z]=pos[v], on=k===focus || v===focus;
    svg+=`<line x1="${x}" y1="${y}" x2="${u}" y2="${z}"
      stroke="${on?"#996b22":"#bbcad3"}" stroke-width="${on?3:1.5}"/>`;
  }
  for (const k of all) {
    if (!active(k)) continue;
    const [x,y]=pos[k], s=isS(k), label=s?"Source "+num(k):k;
    svg+=`<g data-node="${esc(k)}"><title>${esc(s?docs[num(k)-1][0]:k)}</title>`;
    svg+=s ? `<rect x="${x-36}" y="${y-14}" width="72" height="28" rx="3"
                 fill="${k===focus?"#efcb88":"white"}" stroke="#869eae"/>`
           : `<circle cx="${x}" cy="${y}" r="12" fill="${k===focus?"#b37b21":"#254962"}"/>`;
    svg+=`<text x="${x}" y="${y+(s?4:27)}">${esc(label)}</text></g>`;
  }
  const box = [300-300/zoom+pan[0],200-200/zoom+pan[1],600/zoom,400/zoom].join(" ");
  $("#plot").innerHTML=`<svg id="svg" class="map" aria-label="Source and reference map"
    viewBox="${box}">${svg}</svg>`;
  $("#node").value=focus;
  $("#inspect").innerHTML=card("Source trail",isS(focus)
    ? source(num(focus))+`<p>${esc(docs[num(focus)-1][7])}</p>`
    : `<b>${esc(focus)}</b>`+near.map(k => `<p>${source(num(k))}</p>`).join(""));

  if (!isS(focus)) {
    const hits=Object.entries(CASES).filter(([k,f]) =>
      k!==id && f.docs.some(d => d[4].split(";").includes(focus)));
    if (hits.length) $("#inspect").innerHTML+=card("Also mentioned in",
      hits.map(([k,f])=>link("analysis",f.name,{view:"links",ref:focus},"",k)).join(" · ")+
      "<p>A shared office is a filing link, not proof of a shared incident.</p>");
  }
}

// Timeline, source origins, alternate explanations and findings
function analysis() {
  if (!Object.hasOwn(modes,tab)) tab="links";
  const h=heading("Analytical workspace")+'<div class="tabs">'+
    Object.entries(modes).map(([k,t])=>link("analysis",t,{view:k},k===tab?"on":"")).join("")+"</div>";

  if (tab==="links") return h+chart();

  if (tab==="timeline") {
    const col=clock==="Event time"?1:2;
    const rows=docs.map((d,i)=>({d,i})).sort((a,b)=>a.d[col].localeCompare(b.d[col]))
      .map(({d,i})=>`<article class="item"><span class="k">${d[col]} · ${clock}</span>
        <b>${source(i+1)}</b><p>${esc(d[6]).replaceAll("\n","<br>")}</p>
        <small>Event: ${d[1]} / Filed: ${d[2]}</small></article>`).join("");
    return h+card("Chronology",pick("clock","Order by",list(["Event time","Filing time"]),clock)+rows);
  }
  if (tab==="origins") return h+card("Where did the account come from?",
    "<p>Follow the documents a report actually cites. Two documents can have one origin.</p>"+
    docs.map((d,i)=>`<div class="item"><b>${source(i+1)}</b><br>${esc(d[3])} · ${
      d[8].length?"Draws on "+d[8].map(source).join(" and "):"No earlier packet source cited."
    }</div>`).join(""));
  if (tab==="theories") return h+'<div class="pair">'+
    c.theories.map((t,i)=>card("Explanation "+(i+1),`<p>${esc(t)}</p>`+
      area("h"+i,"Evidence for, against, or still missing",w.theories[i]))).join("")+
    "</div>"+card("Source packet",docs.map((_,i)=>source(i+1)).join(" · "));

  const d=w.fd||{}, selected=d.sources||[];
  return h+'<div class="pair">'+card("Write a finding",`<form id="finding">
    ${area("judgment","One supported judgment",d.text)}
    ${pick("confidence","Confidence",list(["Low","Moderate","High"]),d.conf||"Low")}
    <fieldset><legend>Supporting sources</legend>
    ${docs.map((r,i)=>`<label class="check"><input type="checkbox" name="src" value="${i+1}"
      ${selected.includes(i+1)?"checked":""}>${esc(r[0])}</label>`).join("")}
    </fieldset>${area("limit","What can’t these sources establish?",d.limit)}
    <button class="primary">Save finding</button></form>`)+
    card("Saved findings",findings(true)+link("brief","Open the brief",{},"btn"))+"</div>";
}
function findings(edit) {
  return w.findings.map((f,i)=>`<article class="item"><span class="k">${esc(f.conf)} confidence</span>
    <b>${esc(f.text)}</b><p>Limit: ${esc(f.limit)}</p><p>${f.sources.map(source).join(" · ")}</p>
    ${edit?btn("remove","Remove finding",i):""}</article>`).join("")||"<p>No findings saved yet.</p>";
}

// The briefing page and exports
const fields = {
  bottom:"Bottom line", alternative:"Alternative explanation",
  gap:"Outstanding question", next:"Recommended follow-up"
};
function brief() {
  return heading("Intelligence brief")+'<div class="pair">'+
    card("Assessment for "+c.recipient,`<p>${esc(c.deliver)}</p>`+
      Object.entries(fields).map(([k,t])=>area(k,t,w.brief[k])).join("")+
      `<div class="row">${btn("print","Print / Save PDF")}${btn("export","Download text")}</div>`)+
    card("Cited findings",findings(false)+link("analysis","Add a finding",{view:"findings"},"btn"))+
    "</div>";
}
function output() {
  return ["TRAINING BRIEF · "+c.name,"To: "+c.recipient,
    ...Object.entries(fields).map(([k,t])=>t+"\n"+(w.brief[k]||"[Not entered]")),
    "Findings",...w.findings.map(f=>f.text+" ("+f.conf+" confidence)\nLimit: "+f.limit+
      "\nSources: "+f.sources.map(i=>docs[i-1][0]+", filed "+docs[i-1][2]).join("; "))
  ].join("\n\n");
}
function render() {
  store.innerHTML=({index:desk,reports,analysis,brief})[p]();
  if ($("#plot")) draw();
  showStep();
}
function fd() {
  return {
    text:$("#judgment").value.trim(), limit:$("#limit").value.trim(),
    conf:$("#confidence").value,
    sources:[...document.querySelectorAll('[name="src"]:checked')].map(e=>+e.value)
  };
}

// Save drafts separately for each case.
store.oninput=({target:e})=>{
  const k=e.id;
  if (k==="search") { term=e.value; $("#reg").innerHTML=register(); return; }
  if (k==="notes") w.notes=e.value;
  else if (Object.hasOwn(fields,k)) w.brief[k]=e.value;
  else if (/^h[01]$/.test(k)) w.theories[k.slice(1)]=e.value;
  else if (e.closest("#review")) w.drafts[n]={
    rel:$("#rel").value,cred:$("#cred").value,why:$("#why").value
  };
  else if (e.closest("#finding")) w.fd=fd();
  else return;
  save();
};
store.onchange=({target:e})=>{
  switch(e.id) {
    case "filter": reviewFilter=e.value; $("#reg").innerHTML=register(); break;
    case "cmp": other=+e.value; render(); $("#cmp").focus(); break;
    case "clock": clock=e.value; render(); $("#clock").focus(); break;
    case "node": focus=e.value; draw(); break;
    case "local": local=e.checked; draw(); break;
  }
};
store.onsubmit=e=>{
  e.preventDefault();
  if (e.target.id==="review") {
    const d={rel:$("#rel").value,cred:$("#cred").value,why:$("#why").value.trim()};
    if (d.rel==="Choose" || d.cred==="Choose" || !d.why)
      return tell("Choose both ratings and explain them.");
    w.reviews[n]=d;
    delete w.drafts[n];
    save("Reviewed: "+docs[n-1][0]);
  } else {
    const d=fd();
    if (!d.text || !d.limit || !d.sources.length)
      return tell("Add a judgment, a limitation and a citation.");
    w.findings.unshift(d);
    delete w.fd;
    save("Added a cited finding");
  }
  render();
};

// Chart gestures
function pos(e) {
  const m=$("#svg")?.getScreenCTM();
  return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null;
}
store.onpointerdown=e=>{
  if (e.button===0 && e.target.closest("#svg")) drag={
    start:pos(e),id:e.target.closest("[data-node]")?.dataset.node,x:e.clientX,y:e.clientY
  };
};
store.onpointermove=e=>{
  if (!drag?.start || (!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)) return;
  if (!drag.moved) { drag.moved=true; store.setPointerCapture(e.pointerId); }
  const v=pos(e);
  if (!v) return;
  if (drag.id) xy[drag.id]=[v.x,v.y];
  else pan=[pan[0]+drag.start.x-v.x,pan[1]+drag.start.y-v.y];
  draw();
};
store.onpointerup=store.onlostpointercapture=store.onpointercancel=()=>drag=null;
store.onpointerleave=()=>{ if (drag && !drag.moved) drag=null; };

store.onclick=e=>{
  const node=e.target.closest("[data-node]"), b=e.target.closest("[data-do]");
  if (node) { focus=node.dataset.node; draw(); return; }
  if (!b) return;
  const v=b.dataset.v;
  switch(b.dataset.do) {
    case "step":
      tour=Math.max(0,Math.min(5,tour+(+v))); showStep(); break;
    case "zoom":
      zoom=Math.max(.75,Math.min(3,zoom+(+v)*.25)); draw(); break;
    case "fit":
      for (const k of Object.keys(xy)) delete xy[k];
      pan=[0,0]; zoom=1; local=false; $("#local").checked=false; draw(); break;
    case "remove":
      if (confirm("Remove this finding from the brief?")) {
        w.findings.splice(+v,1); save("Removed a finding"); render();
      }
      break;
    case "print":
      $("#paper").textContent=output(); window.print(); break;
    case "export": {
      const a=document.createElement("a");
      const u=URL.createObjectURL(new Blob([output()],{type:"text/plain;charset=utf-8"}));
      a.href=u; a.download=id+"-brief.txt"; a.click();
      setTimeout(()=>URL.revokeObjectURL(u),1000);
      break;
    }
  }
};
window.onbeforeprint=()=>$("#paper").textContent=p==="brief"?output():store.innerText;

// Preserve both citations when moving from a comparison to a finding.
shell();
if (p==="analysis" && tab==="findings" && query.has("sources")) {
  const incoming=query.get("sources").split(",").map(Number).filter(valid);
  w.fd=w.fd||{};
  w.fd.sources=[...new Set([...(w.fd.sources||[]),...incoming])];
  save();
  history.replaceState(null,"",location.pathname+"?case="+id+"&view=findings");
}
render();
