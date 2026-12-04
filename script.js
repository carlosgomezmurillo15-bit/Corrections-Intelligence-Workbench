"use strict";

const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

const pages = {
  index:"Case Desk", cases:"All Cases", library:"Source Library",
  reports:"Source Reporting", analysis:"Analysis", brief:"Intelligence Brief"
};
const desc = [
  "Current assignment","Browse assignments","Search original records",
  "Read and compare records","Links, timeline and findings","Judgments and next steps"
];
const p = document.body.dataset.page;
const query = new URLSearchParams(location.search);
const store = $("#workspace");

function read(k,fallback) {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
  catch { return fallback; }
}
const requested = query.get("case") || read("ciw:last-file","payment");
const id = Object.hasOwn(CASES,requested) ? requested : "payment";
const c = CASES[id], docs = c.docs, key = "ciw:training-files:v1:"+id;
const w = Object.assign({
  reviews:{}, drafts:{}, findings:[], theories:{}, brief:{}, log:[], notes:""
},read(key,{}));
try { localStorage.setItem("ciw:last-file",JSON.stringify(id)); } catch {}

const valid = n => Number.isInteger(n) && n>=1 && n<=docs.length;
let n = Number(query.get("s"));
if (!valid(n)) n=1;
let other = Number(query.get("with"));
if (!valid(other) || other===n) other=0;

let tab=query.get("view")||"links";
let term="", reviewFilter="All", clock="Event time", tour=0;
let focus=query.get("ref")||"", local=false, zoom=1, pan=[0,0], drag=null;
const xy={};
const entities=[...new Set(docs.flatMap(d=>d[4].split(";")))];
const models=Object.entries(CASES);

const records=models.flatMap(([k,f])=>f.docs.map((d,i)=>({
  k,i:i+1,d,title:d[0],caseTitle:f.name,material:packets[k][i]
})));
const fileFromUrl=query.get("file");
let file=Object.hasOwn(CASES,fileFromUrl)?fileFromUrl:"all";
let kind="all", search="";
const types=[...new Set(records.map(r=>r.material[0]))].sort();

function link(page,text,params={},cls="",caseId=id) {
  const qs=new URLSearchParams({case:caseId,...params});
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
function area(k,t,v) {
  return `<label for="${k}">${esc(t)}</label><textarea id="${k}">${esc(v)}</textarea>`;
}
function pick(k,t,opts,val) {
  return `<label for="${k}">${esc(t)}</label><select id="${k}">`+
    opts.map(([v,s])=>`<option value="${esc(v)}" ${
      String(v)===String(val)?"selected":""
    }>${esc(s)}</option>`).join("")+"</select>";
}
function options(el,pairs,value) {
  el.replaceChildren(...pairs.map(([v,t])=>new Option(t,v,false,String(v)===String(value))));
}

const list=a=>a.map(x=>[x,x]);
const source=i=>link("reports",docs[i-1][0],{s:i});
const resource=(k,i,t)=>link("reports",t,{s:i},"",k);
const refs=i=>docs[i-1][4].split(";");
const count=()=>Object.keys(w.reviews).length;
const folder=(k,t)=>link("library",t,{file:k},"btn",k);

let timer;
function tell(s) {
  $("#notice").textContent=s;
  clearTimeout(timer);
  timer=setTimeout(()=>$("#notice").textContent="",3000);
}
function save(event) {
  if (event) {
    w.log.unshift({text:event,at:new Date().toISOString()});
    w.log=w.log.slice(0,30);
  }
  try {
    localStorage.setItem(key,JSON.stringify(w));
    $("#status").textContent="Saved in this browser";
    if (event) tell(event);
  } catch {
    tell("Browser saving is unavailable. Export your brief before closing.");
  }
}

function shell() {
  document.title=pages[p]+" | Corrections Intelligence Workbench";
  $("#rail").innerHTML=`
    <div class="brand"><b class="seal">CI</b>
      <div><b>Corrections Intelligence</b><small>Analytical Workbench</small></div>
    </div>
    <div class="selected"><span class="k">Selected file</span><b>${esc(c.name)}</b></div>
    <nav aria-label="Workspace">
      ${Object.entries(pages).map(([k,v],i)=>`
        <a href="${k}.html?case=${id}" ${k===p?'aria-current="page" class="on"':""}>
          ${i+1} &nbsp; ${v}<small>${desc[i]}</small>
        </a>`).join("")}
    </nav>
    <div class="railfoot">TRAINING EDITION<small>Fictional records · browser-local drafts</small></div>`;
  $("#bar").innerHTML=`<div class="line meta">
    <span>CASEWORK / ${esc(pages[p].toUpperCase())}</span>
    <span id="status">Local workspace</span></div>`;
}

const steps=[
  ["Requirements","Read the supervisor’s question. Write down what decision the brief needs to support."],
  ["Planning and direction","Identify which records could settle the question and what you would need if they disagree."],
  ["Collection","Open the supplied records. This exercise uses a fixed packet; you do not collect live information."],
  ["Processing","Put records in order. Separate event time from filing time and mark accounts that copy earlier sources."],
  ["Analysis and production","Compare explanations. Save a judgment with the specific reports that support it."],
  ["Dissemination","Write for the named supervisor and export the brief. Record the next question their feedback should resolve."]
];
function showStep() {
  const el=$("#step");
  if (!el) return;
  el.innerHTML=`<p class="k">Step ${tour+1} of 6</p><h3>${steps[tour][0]}</h3>
    <p>${steps[tour][1]}</p><div class="row">
    ${tour?btn("step","Back",-1):""}
    ${tour<5?btn("step","Next",1):link("reports","Open the source packet",{s:1},"btn primary")}
    </div><small>Adapted for this exercise from the
    <a href="https://www.fbi.gov/image-repository/intelligence-cycle-graphic.jpg/view">FBI intelligence cycle</a>.</small>`;
}

function register() {
  return docs.map((d,i)=>({d,i:i+1})).filter(({d,i})=>
    (reviewFilter==="All" || (reviewFilter==="Reviewed")===!!w.reviews[i]) &&
    [...d.slice(0,8),packets[id][i-1][2]].join(" ").toLowerCase().includes(term.toLowerCase())
  ).map(({d,i})=>`<a class="entry ${i===n?"on":""}" href="reports.html?case=${id}&amp;s=${i}">
    <small>${d[2]} · ${w.reviews[i]?"Reviewed":"Awaiting review"}</small><b>${esc(d[0])}</b></a>`
  ).join("") || "<p>No matching sources.</p>";
}

function shelfResults() {
  const q=search.trim().toLowerCase();
  const hits=records.filter(r=>
    (file==="all" || r.k===file) &&
    (kind==="all" || r.material[0]===kind) &&
    [r.title,r.caseTitle,r.d[3],r.d[4],r.d[1],r.d[2],...r.material]
      .join(" ").toLowerCase().includes(q)
  );
  return `<p role="status"><strong>${hits.length}</strong> matching records</p>`+
    hits.map(r=>`<article class="item">
      <span class="k">${esc(r.caseTitle)} · ${esc(r.material[0])}</span>
      <b>${resource(r.k,r.i,r.title)}</b>
      <span class="meta">${esc(r.d[3])} · Filed ${esc(r.d[2])}</span>
      <p>${esc(r.material[2].split("\n")[0])}</p></article>`).join("")+
    (hits.length?"":"<p>Try another word or clear the filters.</p>");
}

function plain(k,i) {
  const d=CASES[k].docs[i-1], a=packets[k][i-1];
  return ["FICTIONAL TRAINING RECORD",CASES[k].name,d[0],a[0]+" | "+a[1],
    "Event: "+d[1]+" 2026 | Filed: "+d[2]+" 2026","",a[2]].join("\n");
}
function download(filename,contents) {
  const a=document.createElement("a");
  const u=URL.createObjectURL(new Blob([contents],{type:"text/plain;charset=utf-8"}));
  a.href=u; a.download=filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),1500);
}
function reader() {
  const d=docs[n-1], a=packets[id][n-1];
  return `<article class="original"><header>
    <span class="k">${esc(a[0])} · fictional original</span>
    <h3>${esc(d[0])}</h3><div>${esc(a[1])}</div>
    <div class="meta">Event: ${esc(d[1])} · Filed: ${esc(d[2])} · 2026</div>
    </header><pre>${esc(a[2])}</pre>
    <div class="row orig-actions">${btn("document","Download record")}</div></article>
    <div class="row">
    ${n>1?link("reports","Previous record",{s:n-1},"btn"):""}
    ${n<docs.length?link("reports","Next record",{s:n+1},"btn"):""}
    ${folder(id,"Back to case packet")}</div>
    <details class="note"><summary>Analyst context and source limitations</summary>
    <p>${esc(d[5])}</p><p>${esc(d[7])}</p>
    <p>Earlier sources behind this record: ${d[8].map(source).join(" · ")||"None cited in the packet."}</p>
    </details>`;
}

// Analysis tools
const modes={
  links:"Link chart",timeline:"Timeline",origins:"Source chain",
  theories:"Explanations",findings:"Findings"
};
function chart() {
  return '<div class="grid"><div>'+card("Chart controls",
    pick("node","Inspect a reference or source",[
      ...entities.map(x=>[x,x]),...docs.map((d,i)=>["S"+(i+1),d[0]])
    ],focus)+`<label class="check">
      <input type="checkbox" id="local" ${local?"checked":""}> Show neighbors only</label>
      <div class="row">${btn("zoom","+","1")}${btn("zoom","−","-1")}${btn("fit","Fit")}</div>
      <small>Drag a node to move it; drag empty space to pan. Boxes are sources;
      circles are references. A line means a mention.</small>`)+
    '<div id="inspect"></div></div>'+card("Reference chart",'<div id="plot"></div>')+"</div>";
}
function draw() {
  const sn=docs.map((_,i)=>"S"+(i+1)), all=[...entities,...sn];
  if (!all.includes(focus)) focus=entities[0];
  const isS=k=>sn.includes(k), num=k=>+k.slice(1);
  const near=isS(focus)?refs(num(focus)):sn.filter(k=>refs(num(k)).includes(focus));
  const active=k=>!local || k===focus || near.includes(k);
  const pos={};

  function ring(arr,rx,ry,t) {
    arr.forEach((k,i)=>{
      const a=t+i*Math.PI*2/arr.length;
      pos[k]=xy[k] || [300+rx*Math.cos(a),200+ry*Math.sin(a)];
    });
  }
  ring(entities,115,77,-1.57);
  ring(sn,232,152,-1.35);

  let svg="";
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
  const box=[300-300/zoom+pan[0],200-200/zoom+pan[1],600/zoom,400/zoom].join(" ");
  $("#plot").innerHTML=`<svg id="svg" class="map" aria-label="Source and reference map"
    viewBox="${box}">${svg}</svg>`;
  $("#node").value=focus;
  $("#inspect").innerHTML=card("Source trail",isS(focus)
    ? source(num(focus))+`<p>${esc(docs[num(focus)-1][7])}</p>`
    : `<b>${esc(focus)}</b>`+near.map(k=>`<p>${source(num(k))}</p>`).join(""));

  if (!isS(focus)) {
    const hits=models.filter(([k,f])=>
      k!==id && f.docs.some(d=>d[4].split(";").includes(focus)));
    if (hits.length) $("#inspect").innerHTML+=card("Also mentioned in",
      hits.map(([k,f])=>link("analysis",f.name,{view:"links",ref:focus},"",k)).join(" · ")+
      "<p>A shared office is a filing link, not proof of a shared incident.</p>");
  }
}
function analysis() {
  if (!Object.hasOwn(modes,tab)) tab="links";
  if (tab==="links") return chart();

  if (tab==="timeline") {
    const col=clock==="Event time"?1:2;
    const rows=docs.map((d,i)=>({d,i})).sort((a,b)=>a.d[col].localeCompare(b.d[col]))
      .map(({d,i})=>`<article class="item"><span class="k">${d[col]} · ${clock}</span>
      <b>${source(i+1)}</b><p>${esc(d[6]).replaceAll("\n","<br>")}</p>
      <small>Event: ${d[1]} / Filed: ${d[2]}</small></article>`).join("");
    return card("Chronology",pick("clock","Order by",list(["Event time","Filing time"]),clock)+rows);
  }

  if (tab==="origins") return card("Where did the account come from?",
    "<p>Follow the documents a report actually cites. Two documents can have one origin.</p>"+
    docs.map((d,i)=>`<div class="item"><b>${source(i+1)}</b><br>${esc(d[3])} · ${
      d[8].length?"Draws on "+d[8].map(source).join(" and "):"No earlier packet source cited."
    }</div>`).join(""));

  if (tab==="theories") return '<div class="pair">'+c.theories.map((t,i)=>
    card("Explanation "+(i+1),`<p>${esc(t)}</p>`+
      area("h"+i,"Evidence for, against, or still missing",w.theories[i]))).join("")+
    "</div>"+card("Source packet",docs.map((_,i)=>source(i+1)).join(" · "));

  const d=w.fd||{}, selected=d.sources||[];
  return '<div class="pair">'+card("Write a finding",`<form id="finding">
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
  return w.findings.map((f,i)=>`<article class="item">
    <span class="k">${esc(f.conf)} confidence</span><b>${esc(f.text)}</b>
    <p>Limit: ${esc(f.limit)}</p><p>${f.sources.map(source).join(" · ")}</p>
    ${edit?btn("remove","Remove finding",i):""}</article>`).join("")||
    "<p>No findings saved yet.</p>";
}

const fields={
  bottom:"Bottom line",alternative:"Alternative explanation",
  gap:"Outstanding question",next:"Recommended follow-up"
};
function output() {
  return ["TRAINING BRIEF · "+c.name,"To: "+c.recipient,
    ...Object.entries(fields).map(([k,t])=>t+"\n"+(w.brief[k]||"[Not entered]")),
    "Findings",...w.findings.map(f=>f.text+" ("+f.conf+" confidence)\nLimit: "+f.limit+
      "\nSources: "+f.sources.map(i=>docs[i-1][0]+", filed "+docs[i-1][2]).join("; "))
  ].join("\n\n");
}

// Fill only the elements belonging to the current HTML page.
function render() {
  if (p==="index") {
    $("#queue").innerHTML=models.map(([k,f])=>link("index",f.name,{},"entry "+(k===id?"on":""),k)).join("")+
      '<div class="pad">'+link("cases","Browse all cases",{},"btn")+"</div>";
    $("#caseTitle").innerHTML=cap(c.type,c.name);
    $("#background").textContent=c.background;
    $("#assignment").textContent=c.task;
    $("#recipient").innerHTML="<b>Brief for: "+esc(c.recipient)+"</b><br>"+esc(c.deliver);
    $("#progress").textContent=count()+" of "+docs.length+" sources reviewed · "+w.findings.length+" saved findings";
    const next=docs.findIndex((_,i)=>!w.reviews[i+1])+1;
    $("#actions").innerHTML=folder(id,"Browse original records")+
      (next?link("reports","Review next source",{s:next},"btn primary"):
        link("analysis","Develop assessment",{view:"findings"},"btn primary"))+
      link("analysis","Open timeline",{view:"timeline"},"btn");
    $("#activity").innerHTML=w.log.slice(0,4).map(x=>`<div class="item">
      <small>${esc(new Date(x.at).toLocaleString())} · Your work</small><br>${esc(x.text)}</div>`).join("")+
      docs.map((d,i)=>({d,i})).sort((a,b)=>b.d[2].localeCompare(a.d[2])).slice(0,3)
        .map(({d,i})=>`<div class="item"><small>${esc(d[2])} · Filed by ${esc(d[3])}</small>
        <br>${source(i+1)}</div>`).join("");
    $("#questions").innerHTML=c.gaps.map(g=>`<li>${esc(g)}</li>`).join("");
    $("#notes").value=w.notes;
    showStep();

  } else if (p==="cases") {
    $("#caseCards").innerHTML=models.map(([k,f])=>`<section class="panel">
      ${cap(f.type,f.name)}<div class="pad"><p>${esc(f.background)}</p>
      <b>Brief for: ${esc(f.recipient)}</b><p>${f.docs.length} original records</p>
      <div class="row">${link("index","Open assignment",{},"btn primary",k)}
      ${folder(k,"Browse packet")}</div></div></section>`).join("");

  } else if (p==="library") {
    options($("#libFile"),[["all","All cases"],...models.map(([k,f])=>[k,f.name])],file);
    options($("#libKind"),[["all","All types"],...list(types)],kind);
    $("#libSearch").value=search;
    $("#packet").hidden=file==="all";
    $("#libHits").innerHTML=shelfResults();

  } else if (p==="reports") {
    $("#reg").innerHTML=register();
    $("#reader").innerHTML=reader();
    options($("#cmp"),[[0,"Choose a second source"],
      ...docs.map((d,i)=>[i+1,d[0]]).filter(([i])=>i!==n)],other);
    $("#comparison").innerHTML=other?card("Source comparison",'<div class="pair">'+
      [n,other].map(i=>`<div><h3>${esc(docs[i-1][0])}</h3>
      <div class="exhibit">${esc(packets[id][i-1][2])}</div>${source(i)}</div>`).join("")+
      "</div><p>Do these accounts independently support the same claim, repeat it, or disagree?</p>"+
      link("analysis","Write a finding citing both",{view:"findings",sources:n+","+other},"btn primary")):"";
    const r=w.drafts[n]||w.reviews[n]||{};
    $("#rel").value=r.rel||"Choose";
    $("#cred").value=r.cred||"Choose";
    $("#why").value=r.why||"";

  } else if (p==="analysis") {
    $("#analysisTool").innerHTML=analysis();
    for (const a of document.querySelectorAll("[data-view]")) {
      a.href="analysis.html?"+new URLSearchParams({case:id,view:a.dataset.view});
      a.classList.toggle("on",a.dataset.view===tab);
      if (a.dataset.view===tab) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    if ($("#plot")) draw();

  } else if (p==="brief") {
    $("#forWhom").textContent="Assessment for "+c.recipient;
    $("#deliver").textContent=c.deliver;
    for (const k of Object.keys(fields)) $("#"+k).value=w.brief[k]||"";
    $("#findings").innerHTML=findings(false);
    $("#addFinding").innerHTML=link("analysis","Add a finding",{view:"findings"},"btn");
  }
}

function fd() {
  return {
    text:$("#judgment").value.trim(),limit:$("#limit").value.trim(),
    conf:$("#confidence").value,
    sources:[...document.querySelectorAll('[name="src"]:checked')].map(e=>+e.value)
  };
}

store.oninput=({target:e})=>{
  const k=e.id;
  if (k==="libSearch") {
    search=e.value; $("#libHits").innerHTML=shelfResults(); return;
  }
  if (k==="search") {
    term=e.value; $("#reg").innerHTML=register(); return;
  }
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
    case "libFile": file=e.value; render(); break;
    case "libKind": kind=e.value; render(); break;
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
    const r={rel:$("#rel").value,cred:$("#cred").value,why:$("#why").value.trim()};
    if (r.rel==="Choose" || r.cred==="Choose" || !r.why)
      return tell("Choose both ratings and explain them.");
    w.reviews[n]=r;
    delete w.drafts[n];
    save("Reviewed: "+docs[n-1][0]);
  } else if (e.target.id==="finding") {
    const d=fd();
    if (!d.text || !d.limit || !d.sources.length)
      return tell("Add a judgment, a limitation and a citation.");
    w.findings.unshift(d);
    delete w.fd;
    save("Added a cited finding");
  }
  render();
};

// Link-chart mouse and touch controls.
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
  const node=e.target.closest("[data-node]");
  if (node) { focus=node.dataset.node; draw(); return; }
  const b=e.target.closest("button");
  if (!b) return;

  if (b.id==="clearShelf") {
    file="all"; kind="all"; search=""; render(); $("#libSearch").focus(); return;
  }
  if (b.id==="packet" && file!=="all") {
    download(file+"-packet.txt",CASES[file].docs.map((_,i)=>plain(file,i+1))
      .join("\n\n--------------------\n\n"));
    return;
  }

  const v=b.dataset.v;
  switch(b.dataset.do) {
    case "document":
      download(id+"-source-"+n+".txt",plain(id,n)); break;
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
    case "export":
      download(id+"-brief.txt",output()); break;
  }
};

window.onbeforeprint=()=>$("#paper").textContent=p==="brief"?output():store.innerText;

// Older homepage bookmarks still open the corresponding separate page.
const oldSection=query.get("section");
if (p==="index" && ["cases","library"].includes(oldSection)) {
  const args=new URLSearchParams(query);
  args.delete("section");
  location.replace(oldSection+".html?"+args.toString()+location.hash);
}

shell();

// A comparison brings both source citations into the finding draft.
if (p==="analysis" && tab==="findings" && query.has("sources")) {
  const incoming=query.get("sources").split(",").map(Number).filter(valid);
  w.fd=w.fd||{};
  w.fd.sources=[...new Set([...(w.fd.sources||[]),...incoming])];
  save();
  history.replaceState(null,"",location.pathname+"?case="+id+"&view=findings");
}
render();
