/* dMAT-style practice: every question is generated from a seed, so each new test is different.
   Structure follows the reported dMAT layout (Figure Sequences, Mathematical Equations,
   Latin Squares, General Academic Module). Unofficial practice. */

const DSECS=[
 {code:"DF",id:"F",title:"Figure sequences",n:20,intro:"Each grid changes by fixed rules from one step to the next. Work out what each shape does (moves, turns, changes colour), then choose the grid that comes next."},
 {code:"DE",id:"E",title:"Mathematical equations",n:20,intro:"Each letter stands for a whole number from 1 to 20. Use the equations to find the value asked for. Work without a calculator."},
 {code:"DL",id:"L",title:"Latin squares",n:16,intro:"Each letter A–E appears exactly once in every row and every column. Find the letter that belongs in the cell marked ?."},
 {code:"DG",id:"G",title:"General academic module",n:20,intro:"Use the information given to answer each question. Choose one of four answers."}
];
const fmtN=v=>Number.isInteger(v)?String(v):v.toFixed(2).replace(/0$/,"");

/* ---------- Figure sequences ---------- */
const PERIM=[[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[2,0],[1,0]];
function fsAt(sh,t){
  let pos;
  if(sh.move==="perim"){pos=PERIM[((sh.p0+sh.dir*sh.step*t)%8+8)%8];}
  else if(sh.move==="line"){let p=sh.p0,d=sh.dir;for(let k=0;k<t;k++){if(p+d<0||p+d>2)d=-d;p+=d;}pos=sh.axis==="row"?[sh.fixed,p]:[p,sh.fixed];}
  else pos=[1,1];
  return {k:sh.kind,r:pos[0],c:pos[1],rot:((sh.rot0+sh.drot*t)%360+360)%360,fill:sh.toggle?((sh.fill0+t)%2===1):!!sh.fill0};
}
const fsKey=st=>st.map(s=>`${s.k}${s.r}${s.c}${s.k==="tri"||s.k==="arrow"?s.rot:0}${s.k==="arrow"?1:+s.fill}`).sort().join("|");
const fsClash=st=>new Set(st.map(s=>s.r*3+s.c)).size<st.length;
function genFS(r,i){
  const n=i<6?1:i<14?2:3;
  for(let tries=0;tries<200;tries++){
    const kinds=shuffle(r,["circle","square","tri","arrow"]).slice(0,n);
    let usedStatic=false;
    const shapes=kinds.map(kind=>{
      let move=pick(r,["perim","perim","line"]); if(n>1&&!usedStatic&&r()<.2){move="static";usedStatic=true;}
      const rotates=kind==="tri"||kind==="arrow";
      return {kind,move,p0:move==="perim"?ri(r,0,7):ri(r,0,2),dir:r()<.5?1:-1,step:move==="perim"?(r()<.65?1:2):1,
        axis:r()<.5?"row":"col",fixed:ri(r,0,2),rot0:pick(r,[0,90,180,270]),drot:rotates?pick(r,[90,-90,0,90]):0,
        toggle:kind!=="arrow"&&r()<.45,fill0:ri(r,0,1)};
    });
    if(n===1){const s=shapes[0]; if(s.drot===0&&!s.toggle){ if(s.kind==="tri") s.drot=90; else if(s.kind!=="arrow") s.toggle=true; }}
    const frames=[0,1,2,3,4].map(t=>shapes.map(s=>fsAt(s,t)));
    if(frames.some(fsClash)) continue;
    const ans=frames[4], cands=[];
    shapes.forEach((s,si)=>{
      const m1=ans.map(x=>({...x})); const p3=frames[3][si]; m1[si].r=p3.r; m1[si].c=p3.c; cands.push(m1);
      const rev={...s,dir:-s.dir}; const m2=ans.map(x=>({...x})); const pr=fsAt(rev,4); m2[si].r=pr.r; m2[si].c=pr.c; cands.push(m2);
      if(s.kind==="tri"||s.kind==="arrow"){const m3=ans.map(x=>({...x})); m3[si].rot=(m3[si].rot+90)%360; cands.push(m3); const m4=ans.map(x=>({...x})); m4[si].rot=(m4[si].rot+270)%360; cands.push(m4);}
      if(s.kind!=="arrow"){const m5=ans.map(x=>({...x})); m5[si].fill=!m5[si].fill; cands.push(m5);}
    });
    for(let k=0;k<12;k++){const m=ans.map(x=>({...x}));const si=ri(r,0,n-1);m[si].r=ri(r,0,2);m[si].c=ri(r,0,2);cands.push(m);}
    const seen=new Set([fsKey(ans)]), distract=[];
    for(const c of shuffle(r,cands)){ if(distract.length===3) break; const k=fsKey(c); if(seen.has(k)||fsClash(c)) continue; seen.add(k); distract.push(c); }
    if(distract.length<3) continue;
    const opts=shuffle(r,[ans,...distract]), ai=opts.indexOf(ans);
    const nm={circle:"Circle",square:"Square",tri:"Triangle",arrow:"Arrow"};
    const why=shapes.map(s=>{
      let m=s.move==="perim"?`moves ${s.step} cell${s.step>1?"s":""} ${s.dir>0?"clockwise":"anticlockwise"} around the edge`:
        s.move==="line"?`moves one cell at a time along the ${s.axis==="row"?["top","middle","bottom"][s.fixed]+" row":["left","middle","right"][s.fixed]+" column"}, bouncing back at the ends`:"stays in the centre";
      if(s.drot) m+=`, turning 90° ${s.drot>0?"clockwise":"anticlockwise"} each step`;
      if(s.toggle) m+=", switching between filled and empty";
      return `<b>${nm[s.kind]}</b> ${m}.`;}).join(" ");
    return {stem:"Which grid comes next in the sequence?",visual:`<div class="figrow">${frames.slice(0,4).map(f=>gridSVG(f)).join("")}<span class="qm">?</span></div>`,
      opts:opts.map(o=>`<span class="optfig">${gridSVG(o,64)}</span>`),ans:ai,why};
  }
  return genFS(rng(Math.floor(r()*1e9)+1),i);
}
function gridSVG(st,size=84){
  const cs=26,o=3;let g=`<svg class="fig" viewBox="0 0 84 84" width="${size}" height="${size}" aria-hidden="true"><rect class="frame" x="1" y="1" width="82" height="82" rx="5"/>`;
  for(let k=1;k<3;k++){g+=`<line class="gl" x1="${o+k*cs}" y1="${o}" x2="${o+k*cs}" y2="${o+3*cs}"/><line class="gl" x1="${o}" y1="${o+k*cs}" x2="${o+3*cs}" y2="${o+k*cs}"/>`;}
  st.forEach(s=>{const x=o+s.c*cs+cs/2,y=o+s.r*cs+cs/2,cl=s.fill?"shape solid":"shape";
    if(s.k==="circle") g+=`<circle class="${cl}" cx="${x}" cy="${y}" r="7.5"/>`;
    else if(s.k==="square") g+=`<rect class="${cl}" x="${x-7}" y="${y-7}" width="14" height="14"/>`;
    else if(s.k==="tri") g+=`<polygon class="${cl}" transform="rotate(${s.rot} ${x} ${y})" points="${x},${y-8.5} ${x+8},${y+6.5} ${x-8},${y+6.5}"/>`;
    else g+=`<g transform="rotate(${s.rot} ${x} ${y})"><line class="shape" x1="${x}" y1="${y+8}" x2="${x}" y2="${y-5}"/><polygon class="shape solid" points="${x-5},${y-3} ${x},${y-10} ${x+5},${y-3}"/></g>`;});
  return g+`</svg>`;
}

/* ---------- Mathematical equations ---------- */
function genME(r,i){
  const nv=i<6?2:i<14?3:4, vars=shuffle(r,["A","B","C","D"]).slice(0,nv), val={};
  vars.forEach(v=>val[v]=ri(r,1,20));
  const eqs=[], steps=[]; const v0=vars[0], a=val[v0], f0=[];
  {const k=ri(r,1,15); f0.push(`${k} + ${v0} = ${k+a}`);}
  if(a>3){const k=ri(r,1,a-1); f0.push(`${v0} − ${k} = ${a-k}`);}
  if(a<=10){const k=ri(r,2,5); f0.push(`${k} × ${v0} = ${k*a}`);}
  const e0=pick(r,f0); eqs.push(e0); steps.push(`${e0} gives ${v0} = ${a}`);
  for(let j=1;j<nv;j++){
    const v=vars[j], x=val[v], known=vars.slice(0,j), u=pick(r,known), y=val[u], fs=[];
    fs.push(`${v} + ${u} = ${x+y}`);
    if(x>y) fs.push(`${v} − ${u} = ${x-y}`); else if(y>x) fs.push(`${u} − ${v} = ${y-x}`);
    if(x%y===0&&x/y>1) fs.push(`${v} = ${x/y} × ${u}`);
    if(y%x===0&&y/x>1) fs.push(`${u} = ${y/x} × ${v}`);
    {const k=ri(r,2,4), m=k*y-x; if(m>0&&m<50) fs.push(`${k} × ${u} − ${m} = ${v}`);}
    if(known.length>=2){const w=pick(r,known.filter(q=>q!==u)), z=val[w], tot=x+y-z; if(tot>0) fs.push(`${v} + ${u} − ${w} = ${tot}`);}
    const e=pick(r,fs); eqs.push(e); steps.push(`${e} gives ${v} = ${x}`);
  }
  const target=vars[nv-1], c=val[target];
  const pool=[...new Set([...vars.filter(v=>v!==target).map(v=>val[v]),c+1,c-1,c+2,c-2,c+3,c+5,c*2])].filter(v=>v>0&&v!==c&&v<=40);
  const opts=shuffle(r,[c,...shuffle(r,pool).slice(0,3)]);
  return {stem:`Each letter stands for a whole number from 1 to 20. What is the value of <b>${target}</b>?`,
    visual:`<div class="eqs">${shuffle(r,eqs).map(e=>`<div>${e}</div>`).join("")}</div>`,
    opts:opts.map(String),ans:opts.indexOf(c),why:steps.join(". ")+"."};
}

/* ---------- Latin squares ---------- */
const LSL="ABCDE";
function lsOk(g,r,c,v){for(let k=0;k<5;k++){if(g[r][k]===v||g[k][c]===v)return false}return true}
function lsSolve(g){for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(g[r][c]<0){for(let v=0;v<5;v++){if(lsOk(g,r,c,v)){g[r][c]=v;if(lsSolve(g))return true;g[r][c]=-1}}return false}return true}
function lsForced(G,bl,tr,tc){
  const grid=G.map((row,r)=>row.map((v,c)=>bl.has(r*5+c)?-1:v));
  for(let alt=0;alt<5;alt++){if(alt===G[tr][tc]||!lsOk(grid,tr,tc,alt))continue;const g=grid.map(x=>x.slice());g[tr][tc]=alt;if(lsSolve(g))return false}
  return true;
}
function genLS(r,i){
  const rows=shuffle(r,[0,1,2,3,4]),cols=shuffle(r,[0,1,2,3,4]),sym=shuffle(r,[0,1,2,3,4]);
  const G=rows.map(a=>cols.map(b=>sym[(a+b)%5])), tr=ri(r,0,4), tc=ri(r,0,4), T=tr*5+tc;
  const want=i<4?9:i<10?13:16, bl=new Set([T]);
  for(const k of shuffle(r,[...Array(25).keys()].filter(k=>k!==T))){if(bl.size-1>=want)break;bl.add(k);if(!lsForced(G,bl,tr,tc))bl.delete(k);}
  const inRow=new Set(),inCol=new Set();
  for(let k=0;k<5;k++){if(!bl.has(tr*5+k))inRow.add(G[tr][k]);if(!bl.has(k*5+tc))inCol.add(G[k][tc]);}
  const left=[0,1,2,3,4].filter(v=>!inRow.has(v)&&!inCol.has(v));
  const lst=s=>[...s].sort().map(v=>LSL[v]).join(", ")||"nothing yet";
  const why=`Row ${tr+1} already contains ${lst(inRow)}; column ${tc+1} contains ${lst(inCol)}. `+(left.length===1?`Only ${LSL[left[0]]} is left.`:`That leaves ${left.map(v=>LSL[v]).join(" or ")}, so fill other blank cells in that row and column first. The completed square:`);
  const table=(full)=>`<table class="ls">${G.map((row,r)=>`<tr>${row.map((v,c)=>{const t=r===tr&&c===tc;const show=full||!bl.has(r*5+c);return `<td class="${t?"tgt":""}${!show?" bl":""}">${t&&!full?"?":show?LSL[v]:""}</td>`}).join("")}</tr>`).join("")}</table>`;
  return {stem:"Which letter belongs in the cell marked <b>?</b>",visual:table(false),opts:LSL.split(""),ans:G[tr][tc],why,solution:left.length===1?"":table(true)};
}

/* ---------- General academic module ---------- */
function numQ(r,stem,correct,wrong,why,fmt=fmtN){
  const seen=new Set([fmt(correct)]), pool=[];
  const add=w=>{w=+(+w).toFixed(2); if(!(w>0)) return; const f=fmt(w); if(seen.has(f)) return; seen.add(f); pool.push(w);};
  shuffle(r,wrong).forEach(add);
  for(let k=1;pool.length<3&&k<60;k++){add(correct*(1+k*0.1)); add(correct*(1-k*0.07));}
  const opts=shuffle(r,[correct,...pool.slice(0,3)]);
  return {stem,opts:opts.map(fmt),ans:opts.indexOf(correct),why};
}
const GAM_RATES=[
 r=>{const p=pick(r,[800,1200,500,2000,640]),k=pick(r,[10,20,25]);const up=p*(1+k/100),f=up*(1-k/100);
   return numQ(r,`An item costs €${p}. Its price rises by ${k}% and is later reduced by ${k}%. What is the final price in euros?`,f,[p,p-k,p+k,up],`${p} × ${1+k/100} = ${fmtN(up)}, then × ${1-k/100} = ${fmtN(f)}. An equal rise and fall do not cancel out.`);},
 r=>{const v=pick(r,[40,48,60,72,80,90]),m=pick(r,[45,75,90,105,135,150]),d=v*m/60;
   return numQ(r,`A bus travels ${fmtN(d)} km in ${Math.floor(m/60)} h ${m%60} min. What is its average speed in km/h?`,v,[v-5,v+5,v+10,Math.round(d/(m/100))],`${m} minutes = ${fmtN(m/60)} hours. ${fmtN(d)} ÷ ${fmtN(m/60)} = ${v} km/h.`);},
 r=>{const pr=pick(r,[[3,12,4],[4,15,6],[6,10,5],[5,12,4],[8,9,6],[2,18,3]]),[w1,d1,w2]=pr,d2=w1*d1/w2;
   return numQ(r,`${w1} workers finish a job in ${d1} days. Working at the same rate, how many days would ${w2} workers need?`,d2,[d1*w2/w1,d2+1,d2-1,d1+w2-w1],`The job takes ${w1} × ${d1} = ${w1*d1} worker-days. ${w1*d1} ÷ ${w2} = ${fmtN(d2)} days.`);},
 r=>{for(let t=0;t<200;t++){const V=pick(r,[10,20,30,40]),a=pick(r,[10,20,25,30]),x=ri(r,2,15),b=(a*V/100+x)/(V+x)*100;if(Number.isInteger(b)&&b<90&&b>a)
   return numQ(r,`A ${V}-litre mixture is ${a}% juice. How many litres of pure juice must be added to make it ${b}% juice?`,x,[x-1,x+1,x+2,Math.round(V*(b-a)/100)],`Juice now = ${fmtN(a*V/100)} L. (${fmtN(a*V/100)} + x) ÷ (${V} + x) = ${b/100} gives x = ${x}.`);}return GAM_RATES[0](r);},
 r=>{for(let t=0;t<200;t++){const n=ri(r,5,8),m=ri(r,12,30),x=ri(r,5,60),m2=(n*m-x)/(n-1);if(Number.isInteger(m2)&&m2>0&&x!==m)
   return numQ(r,`The average of ${n} numbers is ${m}. When one number is removed, the average of the rest is ${m2}. Which number was removed?`,x,[m-m2,x+n,Math.abs(x-n),m+m2],`Total = ${n} × ${m} = ${n*m}. Remaining total = ${n-1} × ${m2} = ${(n-1)*m2}. Removed = ${n*m-(n-1)*m2}.`);}return GAM_RATES[1](r);},
 r=>{const a=ri(r,2,5),b=a+ri(r,1,3),p=ri(r,3,8),d=(b-a)*p,tot=(a+b)*p;
   return numQ(r,`The ratio of boys to girls in a class is ${a} : ${b}. There are ${d} more girls than boys. How many students are in the class?`,tot,[tot+p,tot-p,d*(a+b),b*p],`The difference is ${b-a} part${b-a>1?"s":""} = ${d}, so 1 part = ${p}. Total = ${a+b} parts = ${tot}.`);},
 r=>{const P=pick(r,[1000,2000,4000,5000]),k=pick(r,[2,4,5,10]),i=+(P*((1+k/100)**2-1)).toFixed(2);
   return numQ(r,`€${P} is invested at ${k}% compound interest per year. How much interest is earned after 2 years?`,i,[P*k/100*2,+(P*(1+k/100)**2).toFixed(2),i+P*k/100/10*2,P*k/100],`${P} × ${1+k/100}² = ${fmtN(+(P*(1+k/100)**2).toFixed(2))}. Interest = ${fmtN(i)}.`);},
 r=>{const N=ri(r,40,80),both=ri(r,4,10),A=ri(r,15,30)+both,B=ri(r,10,25)+both;const nei=N-(A+B-both);if(nei<=0)return GAM_RATES[5](r);
   return numQ(r,`In a group of ${N} students, ${A} study German, ${B} study French and ${both} study both. How many study neither language?`,nei,[N-A-B<=0?nei+both:N-A-B,nei+1,both,nei-1>0?nei-1:nei+2],`At least one language: ${A} + ${B} − ${both} = ${A+B-both}. Neither: ${N} − ${A+B-both} = ${nei}.`);},
 r=>{const a=pick(r,[40,60,80,120,160,200,250]),k=pick(r,[15,20,25,30,35,40,45]),up=r()<.6,b=up?a*(1+k/100):a*(1-k/100);
   return numQ(r,`A value changes from ${a} to ${fmtN(b)}. What is the percentage change?`,k,[Math.abs(b-a),+(Math.abs(b-a)/b*100).toFixed(1),k+5,k-5],`Change = ${fmtN(Math.abs(b-a))}. ${fmtN(Math.abs(b-a))} ÷ ${a} × 100 = ${k}% (${up?"increase":"decrease"}).`,v=>fmtN(+v)+"%");},
 r=>{const pr=pick(r,[[6,9,18],[4,12,6],[3,6,6],[10,15,30],[12,20,30],[4,6,12]]),[f,e,t]=pr;
   return numQ(r,`One tap fills a tank in ${f} hours. A drain empties the full tank in ${e} hours. If both are open, how long does it take to fill the empty tank?`,t,[e-f,f+e,+(f*e/(f+e)).toFixed(1),t+f],`Per hour: 1/${f} − 1/${e} = 1/${t} of the tank, so ${t} hours.`,v=>fmtN(+v)+" hours");}
];
const GAM_LOGIC=[
 {q:"No applicant who missed the deadline was interviewed. Priya was interviewed. Which statement must be true?",o:["Priya submitted before the deadline.","Priya got the highest score.","Everyone who met the deadline was interviewed.","Priya applied twice."],a:0,w:"If Priya had missed the deadline she could not have been interviewed. Nothing else is stated."},
 {q:"All engineers in a firm can code. Some people in the firm who can code speak German. Which statement must be true?",o:["Some engineers speak German.","Everyone who speaks German can code.","No engineer speaks German.","None of these must be true."],a:3,w:"The German speakers who code might all be non-engineers, so none of the first three is certain."},
 {q:"Five applicants (P, Q, R, S, T) are interviewed in order. Q is second. R comes before Q. T comes immediately after S. P is last. Who is interviewed third?",o:["S","T","R","P"],a:0,w:"R is first, Q second, P fifth, so S and T fill places 3 and 4 with S first: S is third."},
 {q:"In a code, LAMP is written as MBNQ. How is DESK written?",o:["EFTL","EFSL","CDRJ","FGUM"],a:0,w:"Each letter moves one place forward: D→E, E→F, S→T, K→L."},
 {q:"A city made buses free at weekends. The following year, weekend car traffic in the centre fell by 12%, while weekday traffic did not change. Which conclusion is best supported?",o:["Free buses increased shop sales.","Some people who used to drive at weekends may have switched to buses.","Weekday buses should also be free.","Car ownership in the city fell."],a:1,w:"Only weekend traffic changed, when buses were free, so a switch is the most cautious explanation."},
 {q:"\"Our university should replace live lectures with videos, because students who watched recordings last year got higher marks.\" Which statement most weakens this argument?",o:["Recording lectures is cheaper.","Some lecturers prefer teaching live.","The students who chose recordings were already the strongest students.","Last year's exam was harder than usual."],a:2,w:"If stronger students chose recordings, the higher marks may come from the students, not the format."},
 {q:"Thermometer is to temperature as barometer is to …",o:["humidity","air pressure","wind speed","altitude"],a:1,w:"A thermometer measures temperature; a barometer measures air pressure."},
 {q:"You walk 5 km north, then 12 km east. How far are you from your starting point in a straight line?",o:["13 km","17 km","7 km","15 km"],a:0,w:"5² + 12² = 25 + 144 = 169, and √169 = 13 km."},
 {q:"1 March 2027 is a Monday. What day of the week is 1 April 2027?",o:["Wednesday","Thursday","Friday","Monday"],a:1,w:"March has 31 days = 4 weeks + 3 days. Monday + 3 days = Thursday."},
 {q:"In a flowchart, which symbol is normally used for a yes/no decision?",o:["Rectangle","Diamond","Oval","Parallelogram"],a:1,w:"Diamonds show decisions; rectangles show processes; ovals show start and end; parallelograms show input/output."},
 {q:"Every student in the lab group passed the safety test. Ali did not pass the safety test. Which statement must be true?",o:["Ali is not in the lab group.","Ali will retake the test.","The test was difficult.","Some lab group members failed."],a:0,w:"If Ali were in the group, he would have passed. So he is not in the group."},
 {q:"A study found that people who drink more coffee live longer. Which is the best reason to be cautious about concluding that coffee causes long life?",o:["Coffee is expensive.","Coffee drinkers may differ in other ways, such as income or health.","Some people dislike coffee.","The study was published recently."],a:1,w:"A correlation may be explained by other differences between the groups (confounding factors)."},
 {q:"If all Blips are Zogs and no Zogs are Fems, which statement must be true?",o:["Some Blips are Fems.","No Blips are Fems.","All Zogs are Blips.","Some Fems are Zogs."],a:1,w:"Every Blip is a Zog, and no Zog is a Fem, so no Blip can be a Fem."},
 {q:"A recipe needs 3 eggs for every 200 g of flour. How many eggs are needed for 1 kg of flour?",o:["12","15","10","18"],a:1,w:"1 kg = 1000 g = 5 × 200 g, so 5 × 3 = 15 eggs."}
];
function genGAMTable(r){
  const theme=pick(r,[
    {cap:"International students at five universities (thousands)",rows:["University V","University W","University X","University Y","University Z"],share:"Share from India",unit:"thousand",noun:"students from India"},
    {cap:"Visitors to five museums (thousands)",rows:["Museum P","Museum Q","Museum R","Museum S","Museum T"],share:"Share under 25",unit:"thousand",noun:"visitors under 25"}]);
  const y0=pick(r,[2021,2022,2023]), yrs=[y0,y0+1,y0+2];
  let data; for(let t=0;t<300;t++){
    data=theme.rows.map(()=>{let v=ri(r,20,70)/10;return [v,Math.max(1,+(v+ri(r,-6,10)/10).toFixed(1)),0];});
    data.forEach(d=>{d[2]=Math.max(1,+(d[1]+ri(r,-4,12)/10).toFixed(1));});
    const top=ri(r,0,4); data[top]=data[top].map(v=>+(v+4).toFixed(1));
    const tot=k=>+data.reduce((a,d)=>a+d[k],0).toFixed(1);
    const fall=data.some(d=>d[1]<d[0]||d[2]<d[1]), topAll=[0,1,2].every(k=>data.every((d,j)=>j===top||d[k]<data[top][k]));
    const pct=data.map(d=>(d[2]-d[0])/d[0]); const best=pct.indexOf(Math.max(...pct)); const uniqBest=pct.filter(p=>Math.abs(p-pct[best])<0.02).length===1;
    if(fall&&topAll&&tot(1)>tot(0)&&uniqBest&&data.every(d=>d.every(v=>v>0))){data.top=top;break;}
  }
  const shares=theme.rows.map(()=>pick(r,[15,20,25,30,35,40]));
  const head=[ "", ...yrs.map(String), `${theme.share}, ${yrs[2]}`];
  const table=`<div class="tablewrap"><table class="data"><caption class="note" style="text-align:left;caption-side:top;padding-bottom:6px">${theme.cap}. All figures are fictional.</caption><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${theme.rows.map((n,j)=>`<tr><td>${n}</td>${data[j].map(v=>`<td>${v.toFixed(1)}</td>`).join("")}<td>${shares[j]}%</td></tr>`).join("")}</tbody></table></div>`;
  const qs=[], R=theme.rows;
  const pct=data.map(d=>(d[2]-d[0])/d[0]*100), bi=pct.indexOf(Math.max(...pct));
  {const o=shuffle(r,[bi,...shuffle(r,[0,1,2,3,4].filter(x=>x!==bi)).slice(0,3)]);qs.push({stem:`Which had the largest percentage increase from ${yrs[0]} to ${yrs[2]}?`,opts:o.map(x=>R[x]),ans:o.indexOf(bi),why:R.map((n,j)=>`${n}: ${pct[j]>=0?"+":""}${pct[j].toFixed(0)}%`).join(" · ")});}
  {const t=+data.reduce((a,d)=>a+d[2],0).toFixed(1);qs.push(numQ(r,`What was the combined total in ${yrs[2]}, in thousands?`,t,[+data.reduce((a,d)=>a+d[1],0).toFixed(1),+(t+1.2).toFixed(1),+(t-0.9).toFixed(1)],`${data.map(d=>d[2].toFixed(1)).join(" + ")} = ${t.toFixed(1)} thousand.`,v=>(+v).toFixed(1)));}
  {const j=ri(r,0,4),v=Math.round(data[j][2]*1000*shares[j]/100);qs.push(numQ(r,`How many ${theme.noun} were at ${R[j]} in ${yrs[2]}?`,v,[Math.round(data[j][1]*1000*shares[j]/100),Math.round(v*1.1),Math.round(data[j][2]*1000*(shares[j]+5)/100)],`${shares[j]}% of ${Math.round(data[j][2]*1000).toLocaleString("en")} = ${v.toLocaleString("en")}.`,x=>Math.round(+x).toLocaleString("en")));}
  {const abs=data.map((d,j)=>d[2]*shares[j]/100), mi=abs.indexOf(Math.max(...abs));const o=shuffle(r,[mi,...shuffle(r,[0,1,2,3,4].filter(x=>x!==mi)).slice(0,3)]);
   qs.push({stem:`Which had the most ${theme.noun} in ${yrs[2]}?`,opts:o.map(x=>R[x]),ans:o.indexOf(mi),why:R.map((n,j)=>`${n}: ${Math.round(abs[j]*1000).toLocaleString("en")}`).join(" · ")+". The largest share is not always the largest number."});}
  {const t0=data.reduce((a,d)=>a+d[0],0),t1=data.reduce((a,d)=>a+d[1],0);
   const st=[[`${R[data.top]} had the highest figure in every year.`,true],["Every one of the five grew every year.",false],[`The combined total fell from ${yrs[0]} to ${yrs[1]}.`,false],[`${R[bi]} had the highest figure in ${yrs[0]}.`,bi===data.top]];
   const tr=st.filter(s=>s[1]).slice(0,1), fl=st.filter(s=>!s[1]); if(fl.length<3) fl.push([`The combined total doubled between ${yrs[0]} and ${yrs[2]}.`,false]);
   const o=shuffle(r,[tr[0],...fl.slice(0,3)]);
   qs.push({stem:"Which statement must be true according to the table?",opts:o.map(s=>s[0]),ans:o.findIndex(s=>s[1]),why:`${R[data.top]} is highest in all three years. At least one row falls in some year, and the total rises from ${t0.toFixed(1)} to ${t1.toFixed(1)}.`});}
  {const j=ri(r,0,4),g=+(data[j][2]-data[j][1]).toFixed(1),p=+(data[j][2]+2*g).toFixed(1);if(g>0)qs.push(numQ(r,`If ${R[j]} keeps changing by the same amount each year as it did from ${yrs[1]} to ${yrs[2]}, what will its figure be in ${yrs[2]+2} (thousands)?`,p,[+(data[j][2]+g).toFixed(1),+(p+g).toFixed(1),+(data[j][2]*1.2).toFixed(1)],`${yrs[1]}→${yrs[2]} change = ${g.toFixed(1)}. ${data[j][2].toFixed(1)} + ${g.toFixed(1)} + ${g.toFixed(1)} = ${p.toFixed(1)}.`,v=>(+v).toFixed(1)));
   else {const avg=+(data.reduce((a,d)=>a+d[0],0)/5).toFixed(2);qs.push(numQ(r,`What was the average figure per row in ${yrs[0]} (thousands)?`,avg,[+(avg+0.4).toFixed(2),+(avg-0.3).toFixed(2),+(data.reduce((a,d)=>a+d[2],0)/5).toFixed(2)],`Total ${yrs[0]} = ${data.reduce((a,d)=>a+d[0],0).toFixed(1)}; ÷ 5 = ${fmtN(avg)}.`));}}
  qs.forEach(q=>q.visual=table);
  return qs;
}
function genGAM(r){
  const tq=genGAMTable(r);
  const rq=shuffle(r,GAM_RATES).slice(0,8).map(f=>f(r));
  const lq=shuffle(r,GAM_LOGIC).slice(0,6).map(x=>{const o=shuffle(r,x.o.map((t,k)=>[t,k]));return {stem:esc(x.q),opts:o.map(p=>esc(p[0])),ans:o.findIndex(p=>p[1]===x.a),why:esc(x.w)}});
  return [...tq,...rq,...lq].slice(0,20);
}

/* ---------- build / cache ---------- */
let DQ_CACHE={seed:null,data:null};
function dQuestions(){
  if(DQ_CACHE.seed===S.dseed) return DQ_CACHE.data;
  const gens={F:genFS,E:genME,L:genLS}, data={};
  DSECS.forEach((sec,si)=>{const r=rng((S.dseed+si*7919)>>>0);
    data[sec.id]=sec.id==="G"?genGAM(r):Array.from({length:sec.n},(_,i)=>gens[sec.id](r,i));});
  DQ_CACHE={seed:S.dseed,data};return data;
}
const dKey=(id,i)=>`D${id}${i}`;
function dSecScore(sec){const qs=dQuestions()[sec.id];let raw=0;qs.forEach((q,i)=>{const v=S.ans[dKey(sec.id,i)];if(v!=null&&v!==""&&Number(v)===q.ans)raw++;});return {raw,total:qs.length};}
function dUpdateResults(){const by={};let raw=0,total=0;DSECS.forEach(s=>{if(S.done[s.code]){const sc=dSecScore(s);by[s.id]=sc;raw+=sc.raw;total+=sc.total;}});S.results.dmat=total?{raw,total,by}:null;}

/* ---------- render ---------- */
function renderDMAT(app){
  const data=dQuestions(), sec=DSECS.find(s=>s.id===S.ui.dtab)||DSECS[0], qs=data[sec.id];
  const done=!!S.done[sec.code], started=!!S.timers[sec.code], res=S.results.dmat;
  const answered=qs.filter((q,i)=>{const v=S.ans[dKey(sec.id,i)];return v!=null&&v!==""}).length;
  app.innerHTML=`<div class="stack">
   <div class="shead"><div><span class="eyebrow">Unofficial dMAT-style practice · Test ${S.attempts.D}</span><h2>Aptitude test</h2>
     <div class="meta"><span class="chip">3 core subtests + academic module</span><span class="chip">New questions every test</span>${res?`<span class="chip ok">${res.raw}/${res.total} correct so far</span>`:""}</div></div>
     <div class="row"><button class="btn" type="button" id="dnew">New test</button></div></div>
   <div class="tabs" role="tablist">${DSECS.map(s=>`<button type="button" role="tab" data-dt="${s.id}" aria-selected="${s.id===sec.id}"><span class="dot ${S.done[s.code]?"done":""}"></span>${esc(s.title)}</button>`).join("")}</div>
   <div class="shead"><div><h3>${esc(sec.title)}</h3><div class="meta"><span class="chip">${qs.length} questions</span><span class="chip">${MINS[sec.code]} minutes</span><span class="chip mono" id="dcount">${answered}/${qs.length} answered</span>${done?`<span class="chip ok">Submitted</span>`:started?`<span class="chip warn">In progress</span>`:""}</div></div>
     <div class="row">${done?"":started?`<button class="btn primary" type="button" id="dsubmit">Submit section</button>`:`<button class="btn primary" type="button" id="dbegin">Start ${MINS[sec.code]}-minute timer</button>`}</div></div>
   ${done&&res&&res.by[sec.id]?`<div class="score"><div><div class="big">${Math.round(res.by[sec.id].raw/res.by[sec.id].total*100)}%</div><div class="lbl">${esc(sec.title)}</div></div><div class="breakdown"><div><b>${res.by[sec.id].raw} / ${res.by[sec.id].total}</b><span class="lbl">Correct</span></div>${DSECS.filter(s=>res.by[s.id]&&s.id!==sec.id).map(s=>`<div><b>${res.by[s.id].raw} / ${res.by[s.id].total}</b><span class="lbl">${esc(s.title)}</span></div>`).join("")}</div></div>
     <p class="note">The real dMAT reports a scaled score from 0 to 200, and practice questions can't be converted to it. Use your accuracy to see which question types need work.</p>`:""}
   <p class="note">${esc(sec.intro)}</p>
   <div class="stack" id="dq">${qs.map((q,i)=>{const k=dKey(sec.id,i),v=S.ans[k],ok=v!=null&&v!==""&&Number(v)===q.ans;
     return `<section class="group"><div class="q${done?(ok?" ok":" bad"):""}"><span class="qn">${i+1}</span><div class="qb">
       <div>${q.stem}</div>${q.visual&&!(sec.id==="G"&&i>0&&qs[i-1].visual===q.visual)?q.visual:(q.visual?`<p class="note">Use the table above.</p>`:"")}
       <div class="opts${sec.id==="F"?" optgrid":""}${sec.id==="L"?" optrow":""}" role="radiogroup">${q.opts.map((o,j)=>{const cls=done?(j===q.ans?" right":(String(v)===String(j)?" wrong":"")):"";
         return `<label class="opt${cls}"><input type="radio" name="r-${k}" id="q-${k}-${j}" data-k="${k}" value="${j}" ${String(v)===String(j)?"checked":""} ${done?"disabled":""}>${sec.id==="L"?"":`<span class="L">${LET[j]}</span>`}<span>${o}</span></label>`}).join("")}</div>
       ${done?`<div class="why">${ok?"":`<span class="key">Answer: ${LET[q.ans]}. </span>`}${q.why}${q.solution||""}</div>`:""}
     </div></div></section>`}).join("")}</div>
   <div class="row" style="justify-content:space-between">${(()=>{const ix=DSECS.indexOf(sec);return (ix>0?`<button class="btn" type="button" data-dt="${DSECS[ix-1].id}">← ${esc(DSECS[ix-1].title)}</button>`:"<span></span>")+(ix<DSECS.length-1?`<button class="btn" type="button" data-dt="${DSECS[ix+1].id}">${esc(DSECS[ix+1].title)} →</button>`:"")})()}</div>
  </div>`;
  $$("[data-dt]",app).forEach(b=>b.addEventListener("click",()=>{S.ui.dtab=b.dataset.dt;save();render();window.scrollTo(0,0)}));
  bindAnswers($("#dq",app));
  $("#dq",app).addEventListener("change",()=>{const n=qs.filter((q,i)=>{const v=S.ans[dKey(sec.id,i)];return v!=null&&v!==""}).length;const c=$("#dcount",app);if(c)c.textContent=`${n}/${qs.length} answered`;});
  const b=$("#dbegin",app); if(b) b.addEventListener("click",()=>{S.timers[sec.code]=Date.now()+MINS[sec.code]*60000;save();render();toast(`Timer started: ${MINS[sec.code]} minutes`)});
  confirmBtn($("#dsubmit",app),()=>submitDSec(sec.code));
  confirmBtn($("#dnew",app),()=>{Object.keys(S.ans).forEach(k=>{if(k[0]==="D")delete S.ans[k]});DSECS.forEach(s=>{delete S.done[s.code];delete S.timers[s.code]});S.results.dmat=null;S.dseed=newSeed();S.attempts.D++;S.ui.dtab="F";save();render();window.scrollTo(0,0);toast("New dMAT test generated");});
}
function submitDSec(code){
  const sec=DSECS.find(s=>s.code===code); S.done[code]=true; delete S.timers[code]; dUpdateResults(); save();
  const sc=dSecScore(sec); if(S.ui.view==="dmat") S.ui.dtab=sec.id; render(); window.scrollTo(0,0); toast(`${sec.title}: ${sc.raw}/${sc.total}`);
}

/* ============================================================
   LIKELY TOPICS
   ============================================================ */
function renderTopics(app){
  const byTheme=(arr)=>{const m={};arr.forEach((x,i)=>{(m[x.theme]=m[x.theme]||[]).push([x,i])});return m;};
  const t2=byTheme(T2_BANK), sp=byTheme(SP2_BANK);
  app.innerHTML=`<div class="stack" style="gap:26px">
  <section class="hero"><span class="eyebrow">Prepare smarter</span><h1>Likely topics</h1>
    <p>No one can know the exact questions in your exam: IELTS and g.a.s.t. don't publish them, and "prediction" lists online are guesses. What is reliable is that the same themes come back again and again. Practise these and you'll be ready for most of what appears.</p>
    <p class="note">Themes are based on topics that test-takers and prep sites report as recurring, for example <a href="https://ieltsliz.com/ielts-speaking-topics/" target="_blank" rel="noopener">IELTS Liz</a> and <a href="https://www.bestmytest.com/ielts/speaking-prediction" target="_blank" rel="noopener">BestMyTest</a>. The questions here are original.</p></section>

  <section class="panel stack"><div class="row" style="justify-content:space-between"><h2>Speaking Part 2 cue cards</h2><span class="note">Prepare one flexible story for each theme</span></div>
   ${Object.entries(sp).map(([th,items])=>`<div class="stack" style="gap:8px"><h3>${esc(th)}</h3>${items.map(([c,i])=>`<div class="topic"><span>${esc(c.cue)}</span><button class="btn sm" type="button" data-sp="${i}">Practise</button></div>`).join("")}</div>`).join("")}
   <div><h3 style="margin-bottom:8px">Part 1 topics that come up often</h3><div class="row">${SP1_BANK.map(t=>`<span class="chip">${esc(t.topic)}</span>`).join("")}</div></div></section>

  <section class="panel stack"><div class="row" style="justify-content:space-between"><h2>Writing Task 2</h2><span class="note">Education, technology, environment, health and government spending appear most often</span></div>
   ${Object.entries(t2).map(([th,items])=>`<div class="stack" style="gap:8px"><h3>${esc(th)}</h3>${items.map(([t,i])=>`<div class="topic"><span><span class="chip">${esc(t.type)}</span> ${esc(t.prompt)} <i>${esc(t.ask)}</i></span><button class="btn sm" type="button" data-w="${i}">Practise</button></div>`).join("")}</div>`).join("")}
   <div><h3 style="margin-bottom:8px">Task 1 chart types</h3><div class="row">${TOPIC_NOTES.t1types.map(t=>`<span class="chip">${esc(t)}</span>`).join("")}</div><p class="note" style="margin-top:6px">The mock rotates bar charts, line graphs, pie charts and tables with new numbers each attempt.</p></div></section>

  <section class="cards">
   <article class="card"><h2>Listening</h2>${TOPIC_NOTES.listening.map(([p,t])=>`<div><b>${esc(p)}</b><p class="note">${esc(t)}</p></div>`).join("")}</article>
   <article class="card"><h2>Reading</h2><p class="note">Passages are usually from books, journals and magazines on general academic subjects:</p><ul style="margin:0;padding-left:20px;display:grid;gap:4px">${TOPIC_NOTES.reading.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></article>
  </section>

  <section class="panel stack"><h2>dMAT question types</h2><p class="note">Reported structure from third-party prep sites; check d-mat.de for the official description.</p>
   ${TOPIC_NOTES.dmat.map(([t,d],k)=>`<div class="topic"><span><b>${esc(t)}.</b> ${esc(d)}</span><button class="btn sm" type="button" data-dm="${["F","E","L","G"][k]}">Practise</button></div>`).join("")}</section>
  </div>`;
  $$("[data-sp]",app).forEach(b=>b.addEventListener("click",()=>{S.spick=+b.dataset.sp;S.speak={};S.sfb=null;delete S.done.S;delete S.results.speaking;S.ui.itab="speaking";save();go("ielts");toast("Cue card loaded in Speaking")}));
  $$("[data-w]",app).forEach(b=>b.addEventListener("click",()=>{S.wpick=+b.dataset.w;S.essays.t2="";delete S.wfb.t2;delete S.results.writing;S.ui.itab="writing";save();go("ielts");toast("Essay question loaded in Writing")}));
  $$("[data-dm]",app).forEach(b=>b.addEventListener("click",()=>{S.ui.dtab=b.dataset.dm;save();go("dmat")}));
}
