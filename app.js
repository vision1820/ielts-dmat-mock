const MINS = {L:32, R:60, W:60, DF:25, DE:25, DL:25, DG:90};
const LBAND=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[1,1],[0,0]];
const RBAND=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[1,1],[0,0]];

/* ============================================================
   STATE
   ============================================================ */
const KEY="germany-prep-mock-2";
const newSeed=()=>Math.floor(Math.random()*2147483647)+1;
const blank=()=>({ans:{},timers:{},done:{},results:{},essays:{t1:"",t2:""},wfb:{},speak:{},sfb:null,played:{},hl:{},
  set:{L:0,R:0}, dseed:newSeed(), wseed:newSeed(), sseed:newSeed(), wpick:null, spick:null, attempts:{L:1,R:1,W:1,S:1,D:1},
  ui:{view:"home",itab:"listening",dtab:"F",rtab:0,ltab:0,replay:false}});
let S=blank();
try{const raw=localStorage.getItem(KEY); if(raw){const o=JSON.parse(raw); const b=blank(); S=Object.assign(b,o); S.ui=Object.assign(b.ui,o.ui||{}); S.set=Object.assign(b.set,o.set||{}); S.attempts=Object.assign(b.attempts,o.attempts||{});}}catch(e){}

/* seeded random numbers, so a test stays the same until you start a new one */
function rng(seed){let a=seed>>>0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
function shuffle(r,arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* IELTS listening/reading sets rotate on each retake */
const LSETS=[LISTEN_1,LISTEN_2], RSETS=[READ_1,READ_2];
let LISTEN=LSETS[0], READ=RSETS[0];
function applySets(){LISTEN=LSETS[(S.set.L||0)%LSETS.length]; READ=RSETS[(S.set.R||0)%RSETS.length];}
applySets();
let saveT=null;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},250)}

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LET="ABCDEFGH";
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>t.hidden=true,3200)}
function roundBand(x){const f=x-Math.floor(x);return Math.floor(x)+(f<0.25?0:f<0.75?0.5:1)}
const toBand=(raw,tbl)=>tbl.find(([m])=>raw>=m)[1];
const fmtB=b=>b==null?"–":(Number.isInteger(b)?b.toFixed(1):String(b));

/* capabilities: light up when the viewer grants them */
const cap=n=>(window.claude&&typeof window.claude.use==="function")?window.claude.use(n).catch(()=>null):Promise.resolve(null);
let TTS=null,DICT=null,SAMPLE=null,ttsOff=false;
cap("tts").then(t=>{TTS=t; if(t){t.onLine(({id})=>onAudioLine(id)); t.onState(({state})=>{ if(state==="idle") audioIdle(); });}});
cap("dictation").then(d=>{DICT=d; if(!d) return;
  d.onFinal(({text})=>{ if(!dictTarget) return; const ta=document.getElementById(dictTarget); if(!ta) return; ta.value=(ta.value&&!/\s$/.test(ta.value)?ta.value+" ":ta.value)+text; ta.dispatchEvent(new Event("input",{bubbles:true})); const p=$("#pv-"+dictTarget); if(p) p.textContent=""; });
  d.onPartial(({text})=>{ const p=dictTarget&&$("#pv-"+dictTarget); if(p) p.textContent=text; });
  d.onState(({state,reason})=>{ dictState=state; if(state==="idle"){ if(reason==="not_granted"||reason==="unavailable"){DICT=null;} dictTarget=null; } paintMics(); });
  paintMics();});
cap("sample").then(s=>{SAMPLE=s; $$(".ai-note").forEach(n=>n.hidden=!!s);});

/* ============================================================
   ROUTING / SHELL
   ============================================================ */
function go(v){S.ui.view=v;save();if(location.hash!=="#"+v){try{history.replaceState(null,"","#"+v)}catch(e){location.hash=v}}render();window.scrollTo(0,0)}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#brand").addEventListener("click",()=>go("home"));
const VIEWS=["home","ielts","dmat","topics"];
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(VIEWS.includes(h)&&h!==S.ui.view){S.ui.view=h;render()}});
{const h=location.hash.slice(1); if(VIEWS.includes(h)) S.ui.view=h;}

function render(){
  stopAudio(); applySets();
  $$("[data-go]").forEach(b=>b.setAttribute("aria-current",b.dataset.go===S.ui.view?"page":"false"));
  const app=$("#app");
  if(S.ui.view==="ielts") renderIELTS(app);
  else if(S.ui.view==="dmat") renderDMAT(app);
  else if(S.ui.view==="topics") renderTopics(app);
  else renderHome(app);
  tick();
}

/* ============================================================
   HOME
   ============================================================ */
function renderHome(app){
  const r=S.results;
  const four=["listening","reading","writing","speaking"].map(k=>r[k]&&r[k].band);
  const overall=four.every(b=>b!=null)?roundBand(four.reduce((a,b)=>a+b,0)/4):null;
  const dm=r.dmat;
  app.innerHTML=`<div class="stack" style="gap:28px">
  <section class="hero">
    <span class="eyebrow">Master's in Germany · Practice room</span>
    <h1>Two exams, one practice room</h1>
    <p>A full IELTS Academic mock and a dMAT-style aptitude test, with timers and automatic marking. Every time you retake a section you get a different version: new dMAT questions, new Writing and Speaking topics, and a different Listening and Reading set. Your answers stay saved in this browser.</p>
  </section>
  <section class="cards">
    <article class="card">
      <div class="row" style="justify-content:space-between"><span class="eyebrow">English requirement</span>${overall!=null?`<span class="chip ok">Overall ${fmtB(overall)}</span>`:""}</div>
      <h2>IELTS Academic</h2>
      <p class="note">Most German master's programmes taught in English ask for an overall band of 6.5, and some ask for 6.0 or 7.0. Aim for 7.0 to be safe.</p>
      <div class="spec"><div><b>40</b><span>Listening · 30 min</span></div><div><b>40</b><span>Reading · 60 min</span></div><div><b>2</b><span>Writing tasks · 60 min</span></div><div><b>3</b><span>Speaking parts · 11–14 min</span></div></div>
      <div class="row"><button class="btn primary" type="button" data-start="ielts">${Object.keys(S.done).some(k=>"LRWS".includes(k))?"Continue IELTS":"Start IELTS mock"}</button></div>
    </article>
    <article class="card">
      <div class="row" style="justify-content:space-between"><span class="eyebrow">Aptitude test</span>${dm&&dm.total?`<span class="chip ok">${dm.raw}/${dm.total} correct</span>`:""}</div>
      <h2>dMAT-style practice</h2>
      <p class="note">Unofficial practice modelled on the reported dMAT structure: three core subtests plus the General Academic Module. New questions are generated every attempt. Check d-mat.de for the official details.</p>
      <div class="spec"><div><b>20</b><span>Figure sequences · 25 min</span></div><div><b>20</b><span>Mathematical equations · 25 min</span></div><div><b>16</b><span>Latin squares · 25 min</span></div><div><b>20</b><span>Academic module · 90 min</span></div></div>
      <div class="row"><button class="btn primary" type="button" data-start="dmat">${Object.keys(S.done).some(k=>k[0]==="D")?"Continue dMAT":"Start dMAT practice"}</button><button class="btn" type="button" data-start="topics">Likely topics</button></div>
    </article>
  </section>
  <section class="panel stack">
    <div class="row" style="justify-content:space-between"><h3>Your score sheet</h3><span class="note">Bands use the usual raw-score conversion and are estimates.</span></div>
    <div class="sheet">
      ${[["Listening","listening"],["Reading","reading"],["Writing","writing"],["Speaking","speaking"]].map(([l,k])=>`<div class="cell"><b>${r[k]?fmtB(r[k].band):"–"}</b><span>${l}${r[k]&&r[k].raw!=null?` · ${r[k].raw}/40`:""}</span></div>`).join("")}
      <div class="cell overall"><b>${overall!=null?fmtB(overall):"–"}</b><span>IELTS overall</span></div>
      <div class="cell"><b>${dm&&dm.total?Math.round(dm.raw/dm.total*100)+"%":"–"}</b><span>dMAT-style accuracy${dm&&dm.total?` · ${dm.raw}/${dm.total}`:""}</span></div>
    </div>
    <div class="row"><button class="btn ghost danger sm" type="button" id="wipe">Clear all answers</button></div>
  </section>
  <section class="panel stack" style="gap:10px">
    <h3>How to use this mock</h3>
    <p class="note">Sit each section in one go, with the timer running and without pausing. In Listening, audio plays once per part, as in the real test. Turn on replays only for practice. When you press Retake, you get a new version of that section. Writing and Speaking can get an AI band estimate where this page has access to Claude. Treat that as guidance, not an official score.</p>
  </section></div>`;
  $$("[data-start]",app).forEach(b=>b.addEventListener("click",()=>go(b.dataset.start)));
  confirmBtn($("#wipe",app),()=>{stopAudio();S=blank();save();render();toast("All answers cleared")});
}

/* two-step confirm (no native dialogs in the viewer) */
function confirmBtn(btn,fn){ if(!btn) return; const label=btn.textContent; btn.addEventListener("click",()=>{ if(btn.dataset.armed){fn();return;} btn.dataset.armed="1";btn.textContent="Click again to confirm";btn.classList.add("confirming"); setTimeout(()=>{ if(btn.isConnected){delete btn.dataset.armed;btn.textContent=label;btn.classList.remove("confirming");}},3500); }); }

/* ============================================================
   QUESTION RENDERING + MARKING (shared)
   ============================================================ */
const norm=s=>String(s||"").toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9' -]+/g," ").replace(/\s+/g," ").trim().replace(/^(a|an|the) /,"");
function correct(g,q,v){
  if(v==null||v==="") return false;
  if(g.kind==="form") return q.digits? String(v).replace(/\D/g,"")===q.ans[0] : q.ans.some(a=>norm(a)===norm(v));
  if(g.kind==="mcq") return Number(v)===q.ans;
  return v===q.ans;
}
function keyText(g,q){
  if(g.kind==="form") return q.ans[0];
  if(g.kind==="mcq") return LET[q.ans]+" — "+q.opts[q.ans];
  if(g.kind==="tfng") return q.ans;
  const o=g.box.opts.find(x=>x[0]===q.ans); return q.ans+" — "+o[1];
}
function groupsHTML(groups,P,done){
  return groups.map(g=>{
    let h=`<section class="group"><h3>${esc(g.title)}</h3><p class="instr">${g.instr}</p>`;
    const mark=q=>{const v=S.ans[P+q.n];return done?(correct(g,q,v)?" ok":" bad"):"";};
    const keyLine=q=>done&&!correct(g,q,S.ans[P+q.n])?`<span class="key">Answer: ${esc(keyText(g,q))}</span>`:"";
    if(g.box && g.kind!=="summary") h+=`<div class="box ${g.box.opts.length>6?"":""}"><b>${esc(g.box.title)}</b>${g.box.opts.map(([k,t])=>`<div><span class="L">${esc(k)}</span>${esc(t)}</div>`).join("")}</div>`;
    if(g.kind==="form"){
      h+=`<div class="formbox">${g.heading?`<div class="fh">${esc(g.heading)}</div>`:""}`+g.qs.map(q=>{
        if(q.h) return `<div class="sub">${esc(q.h)}</div>`;
        const id=`q-${P}${q.n}`, v=S.ans[P+q.n]||"";
        return `<div class="q${mark(q)}"><span class="qn">${q.n}</span><div class="qb"><div class="gapline">${esc(q.pre)} <input class="gap" id="${id}" data-k="${P+q.n}" value="${esc(v)}" autocomplete="off" spellcheck="false" aria-label="Answer ${q.n}" ${done?"disabled":""}> ${esc(q.post)}</div>${keyLine(q)}</div></div>`;
      }).join("")+`</div>`;
    } else if(g.kind==="mcq"){
      h+=g.qs.map(q=>{const v=S.ans[P+q.n];
        return `<div class="q${mark(q)}"><span class="qn">${q.n}</span><div class="qb"><div>${esc(q.q)}</div><div class="opts" role="radiogroup">${q.opts.map((o,i)=>{
          const cls=done?(i===q.ans?" right":(String(v)===String(i)?" wrong":"")):"";
          return `<label class="opt${cls}"><input type="radio" name="r-${P}${q.n}" id="q-${P}${q.n}-${i}" data-k="${P+q.n}" value="${i}" ${String(v)===String(i)?"checked":""} ${done?"disabled":""}><span class="L">${LET[i]}</span><span>${esc(o)}</span></label>`;}).join("")}</div></div></div>`;}).join("");
    } else if(g.kind==="tfng"){
      const choices=g.mode==="ynng"?["YES","NO","NOT GIVEN"]:["TRUE","FALSE","NOT GIVEN"];
      h+=g.qs.map(q=>{const v=S.ans[P+q.n];
        return `<div class="q${mark(q)}"><span class="qn">${q.n}</span><div class="qb"><div>${esc(q.q)}</div><div class="tfng-row" role="radiogroup">${choices.map((c,i)=>{
          const cls=done?(c===q.ans?" right":(v===c?" wrong":"")):"";
          return `<label class="${cls.trim()}"><input type="radio" name="r-${P}${q.n}" id="q-${P}${q.n}-${i}" data-k="${P+q.n}" value="${c}" ${v===c?"checked":""} ${done?"disabled":""}>${c}</label>`;}).join("")}</div>${keyLine(q)}</div></div>`;}).join("");
    } else if(g.kind==="match"){
      h+=g.qs.map(q=>{const v=S.ans[P+q.n]||"";
        return `<div class="q${mark(q)}"><span class="qn">${q.n}</span><div class="qb"><label for="q-${P}${q.n}">${esc(q.q)}</label><select class="sel" id="q-${P}${q.n}" data-k="${P+q.n}" ${done?"disabled":""}><option value="">Choose…</option>${g.box.opts.map(([k,t])=>`<option value="${esc(k)}" ${v===k?"selected":""}>${esc(k)} — ${esc(t.length>48?t.slice(0,46)+"…":t)}</option>`).join("")}</select>${keyLine(q)}</div></div>`;}).join("");
    } else if(g.kind==="summary"){
      h+=`<div class="box boxcols"><b style="grid-column:1/-1">${esc(g.box.title)}</b>${g.box.opts.map(([k,t])=>`<div><span class="L">${k}</span>${esc(t)}</div>`).join("")}</div>`;
      const qmap=Object.fromEntries(g.qs.map(q=>[q.n,q]));
      h+=`<div class="formbox" style="line-height:2.3">`+esc(g.text).replace(/\{(\d+)\}/g,(m,n)=>{const q=qmap[n],v=S.ans[P+n]||"";
        const st=done?(correct(g,q,v)?"color:var(--ok)":"color:var(--bad)"):"";
        return `<span class="qn" style="display:inline-grid;vertical-align:middle${done?(correct(g,q,v)?";background:var(--ok);color:var(--surface)":";background:var(--bad);color:var(--surface)"):""}">${n}</span> <select class="sel" id="q-${P}${n}" data-k="${P+n}" aria-label="Answer ${n}" ${done?"disabled":""} style="${st}"><option value="">—</option>${g.box.opts.map(([k,t])=>`<option value="${k}" ${v===k?"selected":""}>${k} ${esc(t)}</option>`).join("")}</select>${done&&!correct(g,q,v)?` <span class="key">(${esc(keyText(g,q))})</span>`:""}`;})+`</div>`;
    }
    return h+`</section>`;
  }).join("");
}
function bindAnswers(root){
  root.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.k; if(!k) return; S.ans[k]=e.target.value; save();});
  root.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.k; if(!k) return; S.ans[k]=e.target.value; save();});
}
function scoreGroups(allGroups,P){let raw=0,total=0;allGroups.forEach(g=>g.qs.forEach(q=>{if(q.n==null)return;total++;if(correct(g,q,S.ans[P+q.n]))raw++;}));return {raw,total}}
function clearAnswers(P){Object.keys(S.ans).forEach(k=>{if(k.startsWith(P))delete S.ans[k]})}

/* ============================================================
   IELTS
   ============================================================ */
const ITABS=[["listening","Listening","L"],["reading","Reading","R"],["writing","Writing","W"],["speaking","Speaking","S"]];
function renderIELTS(app){
  app.innerHTML=`<div class="stack">
    <div class="tabs" role="tablist">${ITABS.map(([k,l,c])=>`<button type="button" role="tab" data-it="${k}" aria-selected="${S.ui.itab===k}"><span class="dot ${S.done[c]?"done":""}"></span>${l}</button>`).join("")}</div>
    <div id="isec" class="stack"></div></div>`;
  $$("[data-it]",app).forEach(b=>b.addEventListener("click",()=>{S.ui.itab=b.dataset.it;save();render();}));
  const sec=$("#isec",app);
  ({listening:renderListening,reading:renderReading,writing:renderWriting,speaking:renderSpeaking})[S.ui.itab](sec);
}
function sectionHead(code,title,meta,extra=""){
  const started=!!S.timers[code], done=!!S.done[code];
  return `<div class="shead"><div><span class="eyebrow">IELTS Academic</span><h2>${title}</h2><div class="meta">${meta.map(m=>`<span class="chip">${m}</span>`).join("")}${done?`<span class="chip ok">Submitted</span>`:started?`<span class="chip warn">In progress</span>`:""}</div></div>
  <div class="row">${extra}${done?`<button class="btn" type="button" data-retake="${code}">Retake section</button>`:started?`<button class="btn primary" type="button" data-submit="${code}">Submit answers</button>`:`<button class="btn primary" type="button" data-begin="${code}">Start timer</button>`}</div></div>`;
}
function bindHead(root,code,onSubmit,onRetake){
  const b=$(`[data-begin="${code}"]`,root); if(b) b.addEventListener("click",()=>{S.timers[code]=Date.now()+MINS[code]*60000;save();render();toast(`Timer started: ${MINS[code]} minutes`)});
  const s=$(`[data-submit="${code}"]`,root); if(s) confirmBtn(s,onSubmit);
  const r=$(`[data-retake="${code}"]`,root); if(r) confirmBtn(r,onRetake);
}
function scoreBox(raw,total,band,extra=""){return `<div class="score"><div><div class="big">${fmtB(band)}</div><div class="lbl">Estimated band</div></div><div class="breakdown"><div><b>${raw} / ${total}</b><span class="lbl">Correct answers</span></div>${extra}</div></div>`}

/* ---------- Listening ---------- */
function renderListening(sec){
  const done=!!S.done.L, i=S.ui.ltab||0, part=LISTEN[i];
  const res=S.results.listening;
  const played=!!S.played[i], canPlay=done||S.ui.replay||!played;
  sec.innerHTML=sectionHead("L","Listening",[`Test ${(S.set.L%LSETS.length)+1} of ${LSETS.length}`,"4 parts","40 questions","About 30 minutes"])+
   (done&&res?scoreBox(res.raw,40,res.band,LISTEN.map(p=>{const sc=scoreGroups(p.groups,"L");return `<div><b>${sc.raw} / ${sc.total}</b><span class="lbl">${p.title}</span></div>`}).join("")):"")+
   `<div class="tabs" role="tablist">${LISTEN.map((p,k)=>`<button type="button" role="tab" data-lt="${k}" aria-selected="${k===i}">${p.title} <span class="note mono">${p.range.replace("Questions ","Q")}</span></button>`).join("")}</div>
   <div class="player" id="player"><button class="btn primary" type="button" id="play" ${canPlay?"":"disabled"}>${played&&!done&&!S.ui.replay?"Played":"▶ Play "+part.title}</button><button class="btn" type="button" id="stop" hidden>Stop</button><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="status" id="pstatus">${esc(part.context)}</span>
   <label class="note" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="replay" ${S.ui.replay?"checked":""}> Allow replays (practice)</label></div>
   <div class="vctl row" style="gap:10px;align-items:center;flex-wrap:wrap">
    <label class="note" style="display:flex;gap:6px;align-items:center">Speed <select id="vrate">${[["0.8","Slow (practice)"],["0.95","Exam speed"],["1.08","Fast (challenge)"]].map(([v,l])=>`<option value="${v}" ${String(S.ui.vrate||"0.95")===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="note" style="display:flex;gap:6px;align-items:center">Voice <select id="vpick" style="max-width:260px"></select></label>
    <button class="btn sm ghost" type="button" id="vtest">🔊 Test voice</button>
   </div>
   <p class="note" id="vtip" hidden>Your browser only has basic voices, so the audio may sound robotic. For a natural voice, open this page in <b>Google Chrome</b> (uses “Google UK English”) or <b>Microsoft Edge</b> (has “Natural” voices). On a Mac you can also add a better voice: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → English (UK) → download <b>Daniel</b> or <b>Serena (Premium)</b>, then reload this page.</p>
   <div class="stack" id="lq">${groupsHTML(part.groups,"L",done)}</div>
   ${done?`<details class="tx"><summary>Transcript · ${part.title}</summary>${part.script.map(([s,t])=>`<p><b>${esc(part.speakers[s].name)}</b>${esc(t)}</p>`).join("")}</details>`:""}
   <div class="row" style="justify-content:space-between">${i>0?`<button class="btn" type="button" data-lt="${i-1}">← ${LISTEN[i-1].title}</button>`:"<span></span>"}${i<3?`<button class="btn" type="button" data-lt="${i+1}">${LISTEN[i+1].title} →</button>`:""}</div>
   <p class="note">Read the questions before you press Play. The audio uses a Claude voice where available. Otherwise it uses the most natural English voice your browser has, with British accents first. Pick a speed and voice below. The transcript appears after you submit.</p>`;
  $$("[data-lt]",sec).forEach(b=>b.addEventListener("click",()=>{S.ui.ltab=+b.dataset.lt;save();render();window.scrollTo(0,0)}));
  $("#replay",sec).addEventListener("change",e=>{S.ui.replay=e.target.checked;save();render()});
  $("#play",sec).addEventListener("click",()=>playPart(i));
  $("#vrate",sec).addEventListener("change",e=>{S.ui.vrate=e.target.value;save();});
  $("#vpick",sec).addEventListener("change",e=>{S.ui.vpick=e.target.value;save();});
  $("#vtest",sec).addEventListener("click",testVoice);
  fillVoicePicker();
  $("#stop",sec).addEventListener("click",()=>{stopAudio();});
  bindAnswers($("#lq",sec));
  bindHead(sec,"L",submitListening,()=>{clearAnswers("L");delete S.done.L;delete S.timers.L;delete S.results.listening;S.played={};S.set.L=(S.set.L+1)%LSETS.length;S.ui.ltab=0;save();render();toast(`New listening test loaded (Test ${S.set.L+1})`)});
}
function submitListening(){
  const all=LISTEN.flatMap(p=>p.groups); const {raw}=scoreGroups(all,"L");
  S.done.L=true; S.results.listening={raw,band:toBand(raw,LBAND)}; delete S.timers.L; save(); stopAudio(); render(); window.scrollTo(0,0); toast(`Listening: ${raw}/40`);
}
/* audio engine */
let audio={part:null,mode:null,n:0};
function setPlaying(on,label){const p=$("#player"); if(!p) return; p.classList.toggle("playing",on); const st=$("#stop"); if(st) st.hidden=!on; const pl=$("#play"); if(pl) pl.hidden=on; if(label!=null){const s=$("#pstatus"); if(s) s.textContent=label;}}
function onAudioLine(id){ const m=/^p(\d+)l(\d+)$/.exec(id||""); if(!m) return; const part=LISTEN[+m[1]]; const s=$("#pstatus"); if(s) s.textContent=`Playing ${part.title}: ${+m[2]+1} of ${part.script.length}`; }
function audioIdle(){ if(audio.mode==="tts"){ audio.mode=null; setPlaying(false); } }
function markPlayed(i){ if(!S.played[i]){S.played[i]=true;save();} }
function playPart(i){
  const part=LISTEN[i]; audio.part=i;
  if(TTS && !ttsOff){
    audio.mode="tts"; setPlaying(true,`Starting ${part.title}…`); markPlayed(i);
    TTS.speak(part.script.map(([s,t],k)=>({text:t,voice:part.speakers[s].voice,language:"en",id:`p${i}l${k}`})),{rate:vRate()})
      .then(()=>{audio.mode=null;setPlaying(false,`${part.title} finished. Check your answers.`);refreshPlay();})
      .catch(e=>{audio.mode=null;setPlaying(false);
        const c=e&&e.code;
        if(c==="stopped"){ setPlaying(false,`${part.title} stopped.`); refreshPlay(); return; }
        if(c==="not_granted"){ ttsOff=true; delete S.played[i]; save(); setPlaying(false,"Reading aloud is turned off for this page, so the audio can't play here. Turn it on from the page's permissions to take the Listening test."); refreshPlay(); return; }
        if(c==="no_gesture"){ delete S.played[i]; save(); setPlaying(false,"Click Play again to start the audio."); refreshPlay(); return; }
        playBrowser(i);
      });
  } else playBrowser(i);
}
/* browser voices: rank by naturalness, never use novelty voices, no pitch shifting */
const NOVELTY=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|princess|deranged|hysterical|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak|compact/i;
const FEM=/female|woman|serena|kate|martha|stephanie|sonia|libby|maisie|hollie|bella|abbie|olivia|mia|karen|catherine|natasha|moira|emily|samantha|ava|allison|susan|zoe|noelle|joanna|jenny|aria|michelle|sara|nancy|amy|emma|tessa|veena|heera|neerja|isla|fiona|victoria|vicki|nicky|kathleen|shelby|siri.*(voice 2|voice 4)/i;
const MAL=/\bmale\b|daniel|arthur|oliver|ryan|thomas|alfie|elliot|ethan|noah|george|lee|william|james|connor|alex|tom\b|evan|nathan|aaron|guy|davis|tony|brian|christopher|eric|rishi|prabhat|gordon|liam|jamie|reed|siri.*(voice 1|voice 3)/i;
function vGender(v){const n=v.name.replace(/english|united kingdom|\(.*?\)/gi," "); if(/female/i.test(v.name)) return "f"; if(/\bmale\b/i.test(v.name)) return "m"; if(FEM.test(n)) return "f"; if(MAL.test(n)) return "m"; return "?";}
function vScore(v){let s=0; const n=v.name, l=(v.lang||"").replace("_","-");
  if(/natural|neural/i.test(n)) s+=60; if(/online/i.test(n)) s+=20; if(/premium/i.test(n)) s+=55; if(/enhanced/i.test(n)) s+=45;
  if(/^google/i.test(n)) s+=35; if(/siri/i.test(n)) s+=40;
  if(/^en-GB/i.test(l)) s+=25; else if(/^en-(AU|IE|NZ)/i.test(l)) s+=14; else if(/^en-US/i.test(l)) s+=8; else if(/^en-IN/i.test(l)) s+=5;
  if(/daniel|serena|kate|arthur|martha|stephanie|oliver|jamie|sonia|ryan|libby|thomas|karen|moira|samantha|ava/i.test(n)) s+=10;
  return s;}
let VOICES=[];
function loadVoices(){const ss=window.speechSynthesis; if(!ss) return [];
  VOICES=ss.getVoices().filter(v=>/^en/i.test(v.lang)&&!NOVELTY.test(v.name)).sort((a,b)=>vScore(b)-vScore(a)); return VOICES;}
if(window.speechSynthesis){loadVoices(); window.speechSynthesis.addEventListener?.("voiceschanged",()=>{loadVoices(); fillVoicePicker();});}
function vLabel(v){const l=(v.lang||"").replace("_","-"), acc={"en-GB":"British","en-US":"American","en-AU":"Australian","en-IE":"Irish","en-NZ":"New Zealand","en-IN":"Indian","en-CA":"Canadian","en-ZA":"South African"}[l]||l; return `${v.name.replace(/\s*\(.*?\)\s*/g," ").replace(/Microsoft\s*/,"").trim()} · ${acc}`;}
/* speakers: airy = woman, rounded = man, buttery = woman, glassy = narrator (man) */
const VGEN={airy:"f",buttery:"f",rounded:"m",glassy:"m"};
function castVoices(part){
  if(!VOICES.length) loadVoices();
  const keys=Object.keys(part.speakers), used=new Set(), cast={};
  const pref=S.ui.vpick&&VOICES.find(v=>v.name===S.ui.vpick);
  const pool=g=>VOICES.filter(v=>vGender(v)===g);
  keys.forEach((k,idx)=>{const g=VGEN[part.speakers[k].voice]||"?";
    let v=(idx===0&&pref)?pref:null;
    if(!v) v=pool(g).find(x=>!used.has(x.name)) || VOICES.find(x=>!used.has(x.name)&&vGender(x)!==(g==="f"?"m":"f")) || VOICES.find(x=>!used.has(x.name)) || pref || VOICES[0] || null;
    if(v) used.add(v.name); cast[k]=v;});
  return cast;}
/* split long lines into sentences: Chrome cuts off utterances longer than ~15 s */
function chunks(t){const parts=[]; (t.match(/[^.!?]+[.!?]+["'’”)]*\s*|[^.!?]+$/g)||[t]).forEach(p=>{p=p.trim(); if(!p) return; if(p.length>220){ (p.match(/[^,;:]+[,;:]?\s*/g)||[p]).forEach(x=>{const l=parts[parts.length-1]; x=x.trim(); if(l&&l.length+x.length<150&&!/[.!?]$/.test(l)) parts[parts.length-1]=l+" "+x; else parts.push(x);}); } else parts.push(p);}); const out=[]; parts.forEach(p=>{const l=out[out.length-1]; if(l&&l.length<50&&l.length+p.length<170) out[out.length-1]=l+" "+p; else out.push(p);}); return out;}
/* make spelled letters sound right: "O, K, A, F" -> each letter clearly */
function speakable(t){return t.replace(/\b([A-Z])(?=,\s[A-Z]\b|\.\s*$|\.)/g,(m,c)=>c==="A"?"Ay":c);}
function vRate(){return +(S.ui.vrate||0.95);}
function playBrowser(i){
  const part=LISTEN[i], ss=window.speechSynthesis;
  if(!ss||ttsOff){ delete S.played[i]; save(); setPlaying(false,"Audio isn't available in this browser. Open the transcript after submitting, or try another browser."); refreshPlay(); return; }
  ss.cancel(); audio.mode="browser"; markPlayed(i); setPlaying(true,`Playing ${part.title}…`);
  const cast=castVoices(part), tok=++audio.n, q=[];
  part.script.forEach(([s,t],k)=>{const cs=chunks(speakable(t)); cs.forEach((c,j)=>q.push({text:c,v:cast[s],line:k,gap:j===cs.length-1?650:180}));});
  let n=0;
  const next=()=>{ if(tok!==audio.n||audio.mode!=="browser") return;
    if(n>=q.length){audio.mode=null;setPlaying(false,`${part.title} finished. Check your answers.`);refreshPlay();return;}
    const it=q[n++], u=new SpeechSynthesisUtterance(it.text);
    if(it.v){u.voice=it.v; u.lang=it.v.lang;} else u.lang="en-GB";
    u.rate=vRate(); u.pitch=1;
    let doneOnce=false; const fin=()=>{ if(doneOnce) return; doneOnce=true; clearTimeout(dog); setTimeout(next,it.gap); };
    const dog=setTimeout(fin, 4000+it.text.length*130/u.rate); /* safety net if a voice never fires onend */
    u.onstart=()=>onAudioLine(`p${i}l${it.line}`); u.onend=fin; u.onerror=e=>{ if(e.error==="interrupted"||e.error==="canceled") {clearTimeout(dog); return;} fin(); };
    ss.speak(u); };
  setTimeout(next,150);
}
function stopAudio(){ audio.n++; if(audio.mode==="tts"&&TTS){TTS.stop().catch(()=>{});} if(window.speechSynthesis){window.speechSynthesis.cancel();} audio.mode=null; setPlaying(false); }
function fillVoicePicker(){const sel=$("#vpick"); if(!sel) return; if(TTS&&!ttsOff){sel.closest(".vctl").hidden=true; return;}
  if(!VOICES.length) loadVoices();
  sel.innerHTML=`<option value="">Auto: most natural available</option>`+VOICES.slice(0,25).map(v=>`<option value="${esc(v.name)}" ${S.ui.vpick===v.name?"selected":""}>${esc(vLabel(v))}</option>`).join("");
  const tip=$("#vtip"); if(tip){ const good=VOICES.some(v=>vScore(v)>=60); tip.hidden=good; }}
function testVoice(){ stopAudio(); const ss=window.speechSynthesis; if(TTS&&!ttsOff){TTS.speak("Good morning. You will hear a conversation between two people.",{voice:"glassy",language:"en",rate:vRate()}).catch(()=>{});return;}
  if(!ss){toast("Audio isn't available in this browser.");return;} const v=S.ui.vpick?VOICES.find(x=>x.name===S.ui.vpick):VOICES[0];
  const u=new SpeechSynthesisUtterance("Good morning. You will hear a conversation between a receptionist and a caller. First, you have some time to look at questions one to five."); if(v){u.voice=v;u.lang=v.lang;} u.rate=vRate(); ss.speak(u);}
function refreshPlay(){const pl=$("#play"); if(!pl||audio.part==null) return; const i=audio.part, part=LISTEN[i]; const can=S.done.L||S.ui.replay||!S.played[i]; pl.disabled=!can; pl.textContent=can?"▶ Play "+part.title:"Played";}

/* ---------- Reading ---------- */
function renderReading(sec){
  const done=!!S.done.R, i=S.ui.rtab||0, p=READ[i], res=S.results.reading;
  sec.innerHTML=sectionHead("R","Reading",[`Test ${(S.set.R%RSETS.length)+1} of ${RSETS.length}`,"3 passages","40 questions","60 minutes"])+
   (done&&res?scoreBox(res.raw,40,res.band):"")+
   `<div class="tabs" role="tablist">${READ.map((r,k)=>`<button type="button" role="tab" data-rt="${k}" aria-selected="${k===i}">Passage ${k+1} <span class="note mono">Q${[1,14,27][k]}–${[13,26,40][k]}</span></button>`).join("")}</div>
   <div class="split">
     <article class="passage" id="passage" aria-label="Reading passage">
       <div class="hltool"><button class="btn sm" type="button" id="hlbtn">Highlight selection</button><button class="btn sm ghost" type="button" id="hlclear">Clear highlights</button><span class="note">Select text, then press Highlight.</span></div>
       <span class="eyebrow">Reading Passage ${i+1}</span>
       <h3>${esc(p.title)}</h3><p class="lede">${esc(p.lede)}</p>
       <div id="ptext">${S.hl[i]||p.paras.map(([l,t])=>`<p><span class="pl">${l}</span>${esc(t)}</p>`).join("")}</div>
     </article>
     <div class="qcol" id="rq">${groupsHTML(p.groups,"R",done)}
       <div class="row" style="justify-content:space-between">${i>0?`<button class="btn" type="button" data-rt="${i-1}">← Passage ${i}</button>`:"<span></span>"}${i<2?`<button class="btn" type="button" data-rt="${i+1}">Passage ${i+2} →</button>`:""}</div>
     </div>
   </div>`;
  $$("[data-rt]",sec).forEach(b=>b.addEventListener("click",()=>{S.ui.rtab=+b.dataset.rt;save();render();window.scrollTo(0,0)}));
  bindAnswers($("#rq",sec));
  $("#hlbtn",sec).addEventListener("mousedown",e=>e.preventDefault());
  $("#hlbtn",sec).addEventListener("click",()=>{
    const sel=window.getSelection(); if(!sel||sel.rangeCount===0||sel.isCollapsed){toast("Select some text in the passage first");return;}
    const r=sel.getRangeAt(0), box=$("#ptext");
    if(!box.contains(r.commonAncestorContainer)){toast("Select text inside the passage");return;}
    try{const m=document.createElement("mark");r.surroundContents(m);sel.removeAllRanges();S.hl[i]=box.innerHTML;save();}
    catch(e){toast("Highlight one paragraph at a time");}
  });
  $("#hlclear",sec).addEventListener("click",()=>{delete S.hl[i];save();render()});
  bindHead(sec,"R",submitReading,()=>{clearAnswers("R");delete S.done.R;delete S.timers.R;delete S.results.reading;S.hl={};S.set.R=(S.set.R+1)%RSETS.length;S.ui.rtab=0;save();render();toast(`New reading test loaded (Test ${S.set.R+1})`)});
}
function submitReading(){
  const all=READ.flatMap(p=>p.groups); const {raw}=scoreGroups(all,"R");
  S.done.R=true; S.results.reading={raw,band:toBand(raw,RBAND)}; delete S.timers.R; save(); render(); window.scrollTo(0,0); toast(`Reading: ${raw}/40`);
}

/* ---------- Writing ---------- */
function genT1(seed){
  const r=rng(seed), tp=T1_TEMPLATES[Math.floor(r()*T1_TEMPLATES.length)];
  const yrs=pick(r,[[2000,2020],[2005,2025],[2010,2025],[1995,2020]]);
  const jit=(v,p)=>Math.max(1,Math.round(v*(1+(r()*2-1)*p)));
  const to100=a=>{const s=a.reduce((x,y)=>x+y,0);const o=a.map(v=>Math.round(v*100/s));o[o.indexOf(Math.max(...o))]+=100-o.reduce((x,y)=>x+y,0);return o;};
  const d={type:tp.type,unit:tp.unit,title:tp.title,years:yrs.map(String)};
  if(tp.type==="line"){
    d.xs=[];for(let y=yrs[0];y<=yrs[1];y+=5)d.xs.push(y);
    d.series=tp.seriesNames; const shapes=shuffle(r,["up","flat","dip"]);
    d.lines=d.series.map((n,si)=>{let v=ri(r,12,40);const g=shapes[si];return d.xs.map((x,k)=>{if(k>0){if(g==="up")v+=ri(r,4,12);else if(g==="flat")v+=ri(r,-3,3);else v+=k<d.xs.length/2?-ri(r,2,6):ri(r,4,10);}v=Math.max(2,v);return v;});});
  } else {
    let a=tp.base[0].map(v=>jit(v,.25)), b=tp.base[1].map(v=>jit(v,.25));
    if(tp.shares||tp.type==="pie"){a=to100(a);b=to100(b);}
    d.cats=tp.cats; d.series=tp.seriesNames||d.years; d.vals=tp.cats.map((c,i)=>[a[i],b[i]]);
  }
  return {title:"Writing Task 1",mins:20,min:150,prompt:tp.prompt(yrs),ask:T1_ASK,data:d};
}
function curWriting(){
  const r=rng((S.wseed^0x5bd1e995)>>>0);
  const i=S.wpick!=null?S.wpick:Math.floor(r()*T2_BANK.length), t=T2_BANK[i];
  return {t1:genT1(S.wseed), t2:{title:"Writing Task 2",mins:40,min:250,prompt:t.prompt,ask:t.ask+" "+T2_CLOSE,theme:t.theme,type:t.type}};
}
function dataText(d){
  const u=d.unit==="%"?"%":" "+d.unit;
  if(d.type==="line") return d.series.map((n,i)=>`${n}: ${d.xs.map((x,k)=>`${x} ${d.lines[i][k]}`).join(", ")} (${d.unit})`).join("; ");
  return d.cats.map((c,i)=>`${c}: ${d.series[0]} ${d.vals[i][0]}${u}, ${d.series[1]} ${d.vals[i][1]}${u}`).join("; ");
}
const PAL=["var(--accent)","var(--bar1)","var(--warn)","var(--ok)","var(--bad)"];
function niceMax(m){for(const st of [5,10,20,25,50,100]){if(Math.ceil(m/st)<=7)return [Math.ceil(m/st)*st,st]}return [Math.ceil(m/100)*100,100]}
function chartHTML(d){
  const u=d.unit==="%"?"%":"";
  if(d.type==="table") return `<div class="tablewrap"><table class="data"><thead><tr><th>${esc(d.title)} (${esc(d.unit)})</th>${d.series.map(s=>`<th>${esc(s)}</th>`).join("")}</tr></thead><tbody>${d.cats.map((c,i)=>`<tr><td>${esc(c)}</td><td>${d.vals[i][0]}</td><td>${d.vals[i][1]}</td></tr>`).join("")}</tbody></table></div>`;
  if(d.type==="pie"){
    let s=`<svg class="chart" viewBox="0 0 640 250" role="img" aria-label="Two pie charts">`;
    [0,1].forEach(j=>{const cx=160+j*320,cy=120,R=95;let a0=-Math.PI/2;
      d.cats.forEach((c,i)=>{const v=d.vals[i][j],a1=a0+v/100*2*Math.PI,lg=a1-a0>Math.PI?1:0;
        s+=`<path d="M${cx} ${cy} L${(cx+R*Math.cos(a0)).toFixed(1)} ${(cy+R*Math.sin(a0)).toFixed(1)} A${R} ${R} 0 ${lg} 1 ${(cx+R*Math.cos(a1)).toFixed(1)} ${(cy+R*Math.sin(a1)).toFixed(1)} Z" fill="${PAL[i]}" stroke="var(--surface)" stroke-width="2"/>`;
        const am=(a0+a1)/2; if(v>=6) s+=`<text class="val" x="${(cx+R*.65*Math.cos(am)).toFixed(1)}" y="${(cy+R*.65*Math.sin(am)+4).toFixed(1)}" text-anchor="middle" style="fill:var(--surface);font-weight:700">${v}%</text>`;
        a0=a1;});
      s+=`<text x="${cx}" y="242" text-anchor="middle" style="font-weight:700;fill:var(--ink)">${esc(d.series[j])}</text>`;});
    s+=`</svg><div class="row" style="justify-content:center;gap:14px">${d.cats.map((c,i)=>`<span class="note" style="display:inline-flex;gap:6px;align-items:center"><i style="width:12px;height:12px;border-radius:3px;background:${PAL[i]};display:inline-block"></i>${esc(c)} (${d.vals[i][0]}% → ${d.vals[i][1]}%)</span>`).join("")}</div>`;
    return s;
  }
  const W=640,H=330,x0=56,x1=624,y0=34,y1=270;
  if(d.type==="line"){
    const [max,st]=niceMax(Math.max(...d.lines.flat())*1.08), sc=(y1-y0)/max, dx=(x1-x0-30)/(d.xs.length-1);
    let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line graph">`;
    for(let t=0;t<=max;t+=st){const y=y1-t*sc;s+=`<line class="grid" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/><text x="${x0-8}" y="${y+4}" text-anchor="end">${t}</text>`}
    d.xs.forEach((x,k)=>{s+=`<text x="${x0+15+k*dx}" y="${y1+20}" text-anchor="middle">${x}</text>`});
    d.lines.forEach((ln,i)=>{const pts=ln.map((v,k)=>`${(x0+15+k*dx).toFixed(1)},${(y1-v*sc).toFixed(1)}`);
      s+=`<polyline points="${pts.join(" ")}" fill="none" stroke="${PAL[i]}" stroke-width="3" stroke-linejoin="round"/>`+ln.map((v,k)=>`<circle cx="${(x0+15+k*dx).toFixed(1)}" cy="${(y1-v*sc).toFixed(1)}" r="4" fill="${PAL[i]}"/>`).join("")+`<text class="val" x="${x1+0}" y="${(y1-ln[ln.length-1]*sc-8).toFixed(1)}" text-anchor="end">${ln[ln.length-1]}</text>`;});
    d.series.forEach((n,i)=>{s+=`<rect x="${x0+i*110}" y="6" width="12" height="12" rx="2" fill="${PAL[i]}"/><text x="${x0+18+i*110}" y="16">${esc(n)}</text>`});
    s+=`<text x="${(x0+x1)/2}" y="${H-6}" text-anchor="middle">${esc(d.title)} (${esc(d.unit)})</text>`;
    return s+`</svg>`;
  }
  const [max,st]=niceMax(Math.max(...d.vals.flat())*1.1), sc=(y1-y0)/max, gw=(x1-x0)/d.cats.length, bw=Math.min(34,gw/2-8);
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grouped bar chart">`;
  for(let t=0;t<=max;t+=st){const y=y1-t*sc;s+=`<line class="grid" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/><text x="${x0-8}" y="${y+4}" text-anchor="end">${t}${u}</text>`}
  d.cats.forEach((c,k)=>{const cx=x0+gw*k+gw/2;[0,1].forEach(j=>{const v=d.vals[k][j],x=cx+(j?3:-bw-3),h=v*sc;
    s+=`<rect x="${x}" y="${y1-h}" width="${bw}" height="${h}" rx="2" fill="${j?"var(--accent)":"var(--bar1)"}"/><text class="val" x="${x+bw/2}" y="${y1-h-6}" text-anchor="middle">${v}</text>`});
    s+=`<text x="${cx}" y="${y1+20}" text-anchor="middle">${esc(c)}</text>`;});
  s+=`<rect x="${x0}" y="6" width="12" height="12" rx="2" fill="var(--bar1)"/><text x="${x0+18}" y="16">${esc(d.series[0])}</text><rect x="${x0+120}" y="6" width="12" height="12" rx="2" fill="var(--accent)"/><text x="${x0+138}" y="16">${esc(d.series[1])}</text>`;
  s+=`<text x="${(x0+x1)/2}" y="${H-6}" text-anchor="middle">${esc(d.title)} (${esc(d.unit)})</text>`;
  return s+`</svg>`;
}
const wcount=t=>(t.trim().match(/\S+/g)||[]).length;
function renderWriting(sec){
  const WRITING=curWriting();
  const res=S.results.writing;
  sec.innerHTML=sectionHead("W","Writing",[`Attempt ${S.attempts.W}`,`Task 2 theme: ${esc(WRITING.t2.theme)}`,"60 minutes"],`<button class="btn" type="button" id="wnew">New topics</button>`)+
   (res?`<div class="score"><div><div class="big">${fmtB(res.band)}</div><div class="lbl">Estimated Writing band</div></div><div class="breakdown"><div><b>${fmtB(S.wfb.t1&&S.wfb.t1.band)}</b><span class="lbl">Task 1</span></div><div><b>${fmtB(S.wfb.t2&&S.wfb.t2.band)}</b><span class="lbl">Task 2</span></div></div></div>`:"")+
   ["t1","t2"].map(k=>{const t=WRITING[k],txt=S.essays[k]||"",n=wcount(txt);
    return `<section class="task">
      <div class="prompt"><span class="eyebrow">${t.title} · spend about ${t.mins} minutes</span>
        <div class="tbox">${esc(t.prompt)}<br><br>${esc(t.ask)}<br><br>Write at least ${t.min} words.</div>
        ${t.data?chartHTML(t.data):""}</div>
      <div class="stack" style="gap:10px;min-width:0">
        <label for="essay-${k}" class="eyebrow">Your answer</label>
        <textarea class="essay" id="essay-${k}" data-essay="${k}" placeholder="Start writing here…">${esc(txt)}</textarea>
        <div class="row" style="justify-content:space-between"><span class="wc ${n<t.min?"under":""}" id="wc-${k}">${n} words${n<t.min?` · ${t.min-n} more needed`:""}</span>
          <button class="btn primary" type="button" data-mark="${k}">Get AI band estimate</button></div>
        <div id="fb-${k}">${S.wfb[k]?fbHTML(S.wfb[k]):""}</div>
      </div></section>`;}).join("")+
   `<section class="panel stack" style="gap:10px"><h3>Self-check before you submit</h3><div class="checklist">
     ${["Task 1: I wrote an overview sentence that sums up the main trends or biggest differences.","Task 1: I compared figures and did not give my opinion.","Task 2: My introduction paraphrases the question and states my position.","Task 2: Each body paragraph has one main idea, with a reason and an example.","I used linking words such as however, whereas and as a result, without overusing them.","I checked articles, plurals and verb tenses."].map((c,k)=>`<label><input type="checkbox" id="chk-${k}"> ${esc(c)}</label>`).join("")}
   </div><p class="note ai-note" ${SAMPLE?"hidden":""}>AI band estimates appear when this page can reach Claude. If the button says it's unavailable, use this checklist and compare your essay against the official public band descriptors.</p></section>`;
  sec.addEventListener("input",e=>{const k=e.target.dataset.essay; if(!k) return; S.essays[k]=e.target.value; save(); const n=wcount(e.target.value),t=WRITING[k],w=$("#wc-"+k); w.textContent=`${n} words${n<t.min?` · ${t.min-n} more needed`:""}`; w.classList.toggle("under",n<t.min);});
  $$("[data-mark]",sec).forEach(b=>b.addEventListener("click",()=>markWriting(b.dataset.mark,b)));
  const resetW=()=>{S.essays={t1:"",t2:""};S.wfb={};delete S.done.W;delete S.timers.W;delete S.results.writing;S.wseed=newSeed();S.wpick=null;S.attempts.W++;save();render();toast("New writing topics loaded")};
  bindHead(sec,"W",()=>{S.done.W=true;delete S.timers.W;save();render();toast("Writing submitted. Get an AI estimate for each task.")},resetW);
  confirmBtn($("#wnew",sec),resetW);
}
function fbHTML(f){
  return `<div class="fb"><div class="row" style="justify-content:space-between"><h3>Band ${fmtB(f.band)}</h3><span class="note">AI estimate, not an official score</span></div>
   <div class="crit">${Object.entries(f.criteria||{}).map(([k,v])=>`<div><b>${esc(fmtB(Number(v)))}</b><span>${esc(k)}</span></div>`).join("")}</div>
   ${f.summary?`<p>${esc(f.summary)}</p>`:""}
   ${f.strengths&&f.strengths.length?`<div><b>What works</b><ul>${f.strengths.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
   ${f.improvements&&f.improvements.length?`<div><b>To reach the next band</b><ul>${f.improvements.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
   ${f.corrections&&f.corrections.length?`<div class="fix"><b>Corrections</b>${f.corrections.map(c=>`<div><s>${esc(c.original||"")}</s><br><ins>${esc(c.better||"")}</ins></div>`).join("")}</div>`:""}</div>`;
}
const halfBand=v=>Math.max(0,Math.min(9,Math.round(Number(v)*2)/2));
async function markWriting(k,btn){
  const WRITING=curWriting();
  const t=WRITING[k],txt=(S.essays[k]||"").trim(),out=$("#fb-"+k);
  if(wcount(txt)<40){toast("Write at least a paragraph first");return;}
  if(!SAMPLE){out.innerHTML=`<p class="note">AI marking isn't available in this view. Use the self-check list below.</p>`;return;}
  btn.disabled=true;btn.textContent="Marking…";
  const crit=k==="t1"?["Task Achievement","Coherence and Cohesion","Lexical Resource","Grammatical Range and Accuracy"]:["Task Response","Coherence and Cohesion","Lexical Resource","Grammatical Range and Accuracy"];
  const data=t.data?`\nChart data: ${dataText(t.data)}.`:"";
  const prompt=`You are an experienced IELTS examiner. Assess this IELTS Academic ${t.title} response strictly, using the public IELTS band descriptors. Be realistic: do not inflate scores. Responses under ${t.min} words are penalised under ${crit[0]}.

TASK: ${t.prompt} ${t.ask}${data}

CANDIDATE RESPONSE (${wcount(txt)} words):
"""${txt}"""

Reply with only JSON in this shape:
{"criteria":{"${crit[0]}":6,"${crit[1]}":6,"${crit[2]}":6,"${crit[3]}":6},"summary":"two sentences","strengths":["..."],"improvements":["specific, actionable point", "..."],"corrections":[{"original":"exact phrase from the response","better":"corrected version"}]}
Use whole or half bands from 0 to 9. Give 2-3 strengths, 3-4 improvements and up to 5 corrections.`;
  try{
    const r=await SAMPLE.json(prompt,{modelTier:"default"});
    const c={};crit.forEach(n=>{const v=r&&r.criteria&&r.criteria[n];if(v!=null&&!isNaN(v))c[n]=halfBand(v)});
    const vals=Object.values(c); if(vals.length<4) throw {code:"invalid_json"};
    const band=roundBand(vals.reduce((a,b)=>a+b,0)/4);
    S.wfb[k]={band,criteria:c,summary:String(r.summary||""),strengths:(r.strengths||[]).map(String).slice(0,4),improvements:(r.improvements||[]).map(String).slice(0,5),corrections:(r.corrections||[]).slice(0,6).map(x=>({original:String(x.original||""),better:String(x.better||"")}))};
    if(S.wfb.t1&&S.wfb.t2) S.results.writing={band:roundBand((S.wfb.t1.band+2*S.wfb.t2.band)/3)};
    save(); render();
  }catch(e){
    const c=e&&e.code;
    out.innerHTML=`<p class="note">${c==="not_granted"?"AI marking is turned off for this page.":c==="rate_limited"?"Too many requests just now. Wait a minute and try again.":"The marking didn't come back in a usable form. Try again."}</p>`;
    btn.disabled=false;btn.textContent="Get AI band estimate";
  }
}

/* ---------- Speaking ---------- */
let dictTarget=null,dictState="idle";
function paintMics(){ $$(".mic").forEach(b=>{ b.hidden=!DICT; const on=dictTarget===b.dataset.for&&dictState!=="idle"; b.classList.toggle("on",on); b.textContent=on?"■ Stop":"● Speak answer"; }); }
function micClick(id){
  if(!DICT) return;
  if(DICT.active&&DICT.active()){ const same=dictTarget===id; DICT.stop().catch(()=>{}); if(same) return; toast("Stopped the other recording. Press again to answer this one."); return; }
  dictTarget=id; dictState="starting"; paintMics();
  DICT.start({language:"en"}).catch(e=>{ dictTarget=null; dictState="idle"; const c=e&&e.code; if(c==="not_granted"||c==="unavailable"){DICT=null;toast("Microphone isn't available here. Type your answers instead.");} else if(c==="rate_limited"){toast("The microphone is busy. Try again in a moment.");} paintMics(); });
}
function sayQ(text,btn){
  if(TTS&&!ttsOff){ TTS.speak(text,{voice:"buttery",language:"en",rate:vRate()}).catch(e=>{ if(e&&e.code==="not_granted") ttsOff=true; }); return; }
  const ss=window.speechSynthesis; if(!ss||ttsOff) {toast("Read the question on screen.");return;} ss.cancel(); if(!VOICES.length) loadVoices(); const v=(S.ui.vpick&&VOICES.find(x=>x.name===S.ui.vpick))||VOICES[0]; const u=new SpeechSynthesisUtterance(text); if(v){u.voice=v;u.lang=v.lang;}else u.lang="en-GB"; u.rate=vRate(); u.pitch=1; ss.speak(u);
}
function spItem(id,q,rows=4){
  const v=S.speak[id]||"";
  return `<div class="spq"><div class="row" style="justify-content:space-between;align-items:flex-start"><span class="qt">${esc(q)}</span><button class="btn sm ghost" type="button" data-say="${esc(q)}">🔊 Hear question</button></div>
   <textarea id="${id}" data-sp="${id}" rows="${rows}" placeholder="Speak with the mic, or type what you would say…">${esc(v)}</textarea>
   <div class="row"><button class="btn sm mic" type="button" data-for="${id}" hidden>● Speak answer</button><span class="partial" id="pv-${id}"></span></div></div>`;
}
let prepTimer=null;
function curSpeaking(){
  const r=rng(S.sseed);
  const first=SP1_BANK[r()<.5?0:1], others=shuffle(r,SP1_BANK.slice(2)).slice(0,2);
  const ci=S.spick!=null?S.spick:Math.floor(r()*SP2_BANK.length), c=SP2_BANK[ci];
  return {p1:{title:"Part 1 · Introduction and interview",note:`4–5 minutes. Topics: ${[first.topic,others[0].topic,others[1].topic].join(", ")}. Answer each question in 2–4 sentences.`,qs:[...first.qs.slice(0,3),...others[0].qs.slice(0,2),...others[1].qs.slice(0,2)]},
    p2:{title:"Part 2 · Long turn",note:"1 minute to prepare, then speak for up to 2 minutes.",cue:c.cue,points:c.points,explain:c.explain},
    p3:{title:"Part 3 · Discussion",note:"4–5 minutes. Give longer answers with reasons and examples.",qs:c.p3}};
}
function renderSpeaking(sec){
  const SPEAK=curSpeaking();
  const res=S.results.speaking;
  sec.innerHTML=`<div class="shead"><div><span class="eyebrow">IELTS Academic</span><h2>Speaking</h2><div class="meta"><span class="chip">Attempt ${S.attempts.S}</span><span class="chip">3 parts</span><span class="chip">11–14 minutes</span>${S.done.S?`<span class="chip ok">Assessed</span>`:""}</div></div>
    <div class="row"><button class="btn" type="button" id="spreset">New questions</button></div></div>
   ${res?`<div class="score"><div><div class="big">${fmtB(res.band)}</div><div class="lbl">Estimated Speaking band</div></div><div class="breakdown"><div><span class="lbl">Based on your words only. Pronunciation is not assessed.</span></div></div></div>`:""}
   <p class="note">Answer out loud. With the mic button, your speech is turned into text so it can be assessed. Without it, type roughly what you said. Speak naturally and don't read from notes.</p>
   <section class="group"><h3>${SPEAK.p1.title}</h3><p class="instr">${SPEAK.p1.note}</p>${SPEAK.p1.qs.map((q,k)=>spItem("sp1-"+k,q,3)).join("")}</section>
   <section class="group"><h3>${SPEAK.p2.title}</h3><p class="instr">${SPEAK.p2.note}</p>
     <div class="cue"><b>${esc(SPEAK.p2.cue)}</b><span>You should say:</span><ul>${SPEAK.p2.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul><span>${esc(SPEAK.p2.explain)}</span></div>
     <div class="row"><span class="bigtime" id="cuet">1:00</span><button class="btn primary" type="button" id="cuego">Start 1-minute preparation</button><span class="note" id="cuest">Make notes below while you prepare.</span></div>
     <textarea id="sp2-notes" data-sp="sp2-notes" rows="3" placeholder="Your notes (not assessed)">${esc(S.speak["sp2-notes"]||"")}</textarea>
     ${spItem("sp2-0","Now speak for up to 2 minutes on the topic.",7)}</section>
   <section class="group"><h3>${SPEAK.p3.title}</h3><p class="instr">${SPEAK.p3.note}</p>${SPEAK.p3.qs.map((q,k)=>spItem("sp3-"+k,q,4)).join("")}</section>
   <div class="row"><button class="btn primary" type="button" id="spmark">Get AI speaking feedback</button><span class="note ai-note" ${SAMPLE?"hidden":""}>Needs access to Claude from this page.</span></div>
   <div id="spfb">${S.sfb?spfbHTML(S.sfb):""}</div>`;
  sec.addEventListener("input",e=>{const k=e.target.dataset.sp; if(!k) return; S.speak[k]=e.target.value; save();});
  $$("[data-say]",sec).forEach(b=>b.addEventListener("click",()=>sayQ(b.dataset.say,b)));
  $$(".mic",sec).forEach(b=>b.addEventListener("click",()=>micClick(b.dataset.for)));
  paintMics();
  $("#cuego",sec).addEventListener("click",()=>runCue());
  $("#spmark",sec).addEventListener("click",e=>markSpeaking(e.currentTarget));
  confirmBtn($("#spreset",sec),()=>{S.speak={};S.sfb=null;delete S.done.S;delete S.results.speaking;S.sseed=newSeed();S.spick=null;S.attempts.S++;save();render();toast("New speaking questions loaded");});
}
function runCue(){
  clearInterval(prepTimer); let phase="prep",left=60; const t=$("#cuet"),st=$("#cuest"),b=$("#cuego");
  b.textContent="Restart"; st.textContent="Preparing… make notes.";
  const draw=()=>{if(!t||!t.isConnected){clearInterval(prepTimer);return;} t.textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;};
  draw(); prepTimer=setInterval(()=>{left--; if(left<0){ if(phase==="prep"){phase="talk";left=120;st.textContent="Speak now. You have 2 minutes."; toast("Start speaking now"); const ta=$("#sp2-0"); if(ta) ta.scrollIntoView({block:"center",behavior:"smooth"});} else {clearInterval(prepTimer);st.textContent="Time's up. In the real test the examiner would stop you here.";left=0;} } draw(); },1000);
}
function spfbHTML(f){return `<div class="fb"><div class="row" style="justify-content:space-between"><h3>Band ${fmtB(f.band)}</h3><span class="note">AI estimate from your words. Pronunciation not assessed.</span></div>
  <div class="crit">${Object.entries(f.criteria).map(([k,v])=>`<div><b>${esc(fmtB(v))}</b><span>${esc(k)}</span></div>`).join("")}</div>
  ${f.summary?`<p>${esc(f.summary)}</p>`:""}
  ${f.strengths.length?`<div><b>What works</b><ul>${f.strengths.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
  ${f.improvements.length?`<div><b>To reach the next band</b><ul>${f.improvements.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:""}
  ${f.upgrades.length?`<div class="fix"><b>Say it better</b>${f.upgrades.map(c=>`<div><s>${esc(c.original)}</s><br><ins>${esc(c.better)}</ins></div>`).join("")}</div>`:""}</div>`}
async function markSpeaking(btn){
  const SPEAK=curSpeaking();
  const all=[...SPEAK.p1.qs.map((q,k)=>["Part 1",q,S.speak["sp1-"+k]]),["Part 2",SPEAK.p2.cue,S.speak["sp2-0"]],...SPEAK.p3.qs.map((q,k)=>["Part 3",q,S.speak["sp3-"+k]])];
  const answered=all.filter(a=>a[2]&&a[2].trim().length>3);
  const out=$("#spfb");
  if(answered.length<4){toast("Answer at least four questions first");return;}
  if(!SAMPLE){out.innerHTML=`<p class="note">AI feedback isn't available in this view. Record yourself and compare with the public Speaking band descriptors.</p>`;return;}
  btn.disabled=true;btn.textContent="Assessing…";
  const crit=["Fluency and Coherence","Lexical Resource","Grammatical Range and Accuracy"];
  const prompt=`You are an experienced IELTS Speaking examiner. Below are transcripts of a candidate's spoken answers (produced by speech-to-text, so ignore missing punctuation and small transcription errors). Assess using the public IELTS Speaking band descriptors for the three criteria you can judge from text. Do not assess pronunciation. Judge length and development too: very short answers lower Fluency and Coherence. Be realistic.

${answered.map(([p,q,a])=>`${p} — Q: ${q}\nA: ${a.trim()}`).join("\n\n")}

Reply with only JSON:
{"criteria":{"${crit[0]}":6,"${crit[1]}":6,"${crit[2]}":6},"summary":"two sentences","strengths":["..."],"improvements":["specific, actionable"],"upgrades":[{"original":"exact phrase the candidate used","better":"more natural or higher-band phrasing"}]}
Use whole or half bands from 0 to 9. Give 2-3 strengths, 3-4 improvements and up to 5 upgrades.`;
  try{
    const r=await SAMPLE.json(prompt,{modelTier:"default"});
    const c={};crit.forEach(n=>{const v=r&&r.criteria&&r.criteria[n];if(v!=null&&!isNaN(v))c[n]=halfBand(v)});
    if(Object.keys(c).length<3) throw {code:"invalid_json"};
    const band=roundBand(Object.values(c).reduce((a,b)=>a+b,0)/3);
    S.sfb={band,criteria:c,summary:String(r.summary||""),strengths:(r.strengths||[]).map(String).slice(0,4),improvements:(r.improvements||[]).map(String).slice(0,5),upgrades:(r.upgrades||[]).slice(0,6).map(x=>({original:String(x.original||""),better:String(x.better||"")}))};
    S.results.speaking={band}; S.done.S=true; save(); render(); setTimeout(()=>{const f=$("#spfb"); if(f) f.scrollIntoView({block:"start",behavior:"smooth"})},50);
  }catch(e){const c=e&&e.code; out.innerHTML=`<p class="note">${c==="not_granted"?"AI feedback is turned off for this page.":c==="rate_limited"?"Too many requests just now. Wait a minute and try again.":"The feedback didn't come back in a usable form. Try again."}</p>`; btn.disabled=false;btn.textContent="Get AI speaking feedback";}
}

/* ============================================================
   TIMER
   ============================================================ */
const warned={};
function currentCode(){ if(S.ui.view==="dmat"){const d=DSECS.find(x=>x.id===S.ui.dtab);return d?d.code:null;} if(S.ui.view==="ielts") return {listening:"L",reading:"R",writing:"W"}[S.ui.itab]||null; return null; }
function tick(){
  const now=Date.now();
  Object.entries(S.timers).forEach(([c,end])=>{ if(end&&now>=end&&!S.done[c]){
    if(c==="L") submitListening(); else if(c==="R") submitReading(); else if(c[0]==="D") submitDSec(c);
    else if(c==="W"&&!warned.W){warned.W=true;toast("Writing time is up. Finish your sentence and submit.");}
    if(c!=="W") toast("Time is up. Your answers were submitted.");
  }});
  const c=currentCode(),el=$("#timer");
  if(c&&S.timers[c]&&!S.done[c]){const left=Math.max(0,S.timers[c]-now),m=Math.floor(left/60000),s=Math.floor(left/1000)%60;
    el.textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`; el.classList.remove("idle"); el.classList.toggle("low",left<5*60000);}
  else {el.textContent=c&&S.done[c]?"Done":"--:--"; el.classList.add("idle"); el.classList.remove("low");}
}
setInterval(tick,1000);
render();
