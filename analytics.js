'use strict';
/* Decision workspace: population filter, heatmap, division table, scenario simulator,
   action tracker and CSV export. All values are synthetic. */
(()=>{
let population='all';
const reductions=financial.map(()=>0);let cost=0;
const total=financial.reduce((s,x)=>s+x[1],0);
const money=v=>`$${v.toFixed(2)}M`;
const savings=()=>financial.reduce((s,x,i)=>s+x[1]*reductions[i]/100,0);
const KEY='empower-mayo-actions-v1';let actions={};try{actions=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const STATUSES=['Proposed','In review','Approved','In progress','Completed'];
const OWNERS=['Unassigned','Nursing leadership','Physician leadership','HR & talent','Employee health & well-being','Finance leadership'];

/* Population selectors (one in each view, kept in sync) */
const popOptions=Object.entries(POPULATIONS).map(([k,p])=>`<option value="${k}">${safe(p.label)}</option>`).join('');
document.querySelectorAll('[data-population]').forEach(s=>{s.innerHTML=popOptions;s.addEventListener('change',()=>setPopulation(s.value))});
function setPopulation(p){population=POPULATIONS[p]?p:'all';document.querySelectorAll('[data-population]').forEach(s=>s.value=population);render()}

function cellClass(v){return v>=35?'heat-high':v>=20?'heat-mod':'heat-low'}
function render(){
  const views=DIVISIONS.map(d=>divisionView(d,population));
  const blocked=v=>v.na?'<span class="muted">Not applicable</span>':v.suppressed?'<span class="muted">Suppressed (n &lt; 10)</span>':null;

  // Heatmap: division x category
  el('heatmap').innerHTML=`<table class="heatmap"><thead><tr><th>Division</th>${CATEGORIES.map(c=>`<th title="${safe(c.measures)}">${safe(c.name)}</th>`).join('')}<th>Index</th></tr></thead><tbody>${views.map(v=>{const b=blocked(v);return `<tr data-division-name="${safe(v.name)}" tabindex="0"><td class="division-name">${safe(v.name)}${v.pilot?' <span class="tag">Pilot</span>':''}</td>${b?`<td colspan="7">${b}</td>`:v.concern.map(x=>`<td class="heat ${cellClass(x)}">${x}</td>`).join('')+`<td><b>${v.index}</b></td>`}</tr>`}).join('')}</tbody></table>`;

  // Division table sorted by index
  const sorted=views.slice().sort((a,b)=>(a.na||a.suppressed)-(b.na||b.suppressed)||a.index-b.index);
  el('divisionRows').innerHTML=sorted.map(v=>{const b=blocked(v);return `<tr data-division-name="${safe(v.name)}" tabindex="0"><td class="division-name">${safe(v.name)}</td><td><span class="badge prio-${v.priority.toLowerCase()}">${safe(v.priority)}</span></td><td>${v.pilot?'<span class="tag">Pilot</span>':''}</td><td>${v.na?'0':v.n.toLocaleString('en-US')}</td>${b?`<td colspan="3">${b}</td>`:`<td><div class="readiness-cell"><div class="bar"><div class="bar-fill ${LEVEL_CLASS[indexLevel(v.index)]}" style="width:${v.index}%"></div></div>${v.index}</div></td><td>${badge(indexLevel(v.index))}</td><td>${safe(CATEGORIES[v.concern.indexOf(Math.max(...v.concern))].name)}</td>`}</tr>`}).join('');

  const shown=views.filter(v=>!v.na&&!v.suppressed).length;
  el('scopeNote').innerHTML=`<span>Showing</span> <b>${shown}</b> <span>of 10 groups</span> · <span>${safe(POPULATIONS[population].label)}</span>${population==='residents'?' · <span>Residents and fellows are analyzed separately from other clinicians.</span>':''}`;
  el('heatmapNote').innerHTML=el('scopeNote').innerHTML;

  document.querySelectorAll('[data-division-name]').forEach(r=>{const open=()=>divisionModal(r.dataset.divisionName,population);r.onclick=open;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}});
}

/* Scenario simulator */
el('scenarioInputs').innerHTML=financial.map(([name,b],i)=>`<label class="scenario-row"><span><span>${safe(name)}</span> <span class="muted">$${b.toFixed(1)}M</span> <b id="reduction${i}">0%</b></span><input type="range" min="0" max="50" value="0" data-reduction="${i}" aria-label="${safe(name)}"></label>`).join('')+`<label class="scenario-row"><span>Annual intervention cost ($M)</span><input id="interventionCost" type="number" min="0" max="100" step="0.1" value="0"></label>`;
function updateScenario(){
  reductions.forEach((r,i)=>el('reduction'+i).textContent=r+'%');
  const gross=savings(),net=gross-cost;
  el('scenarioResults').innerHTML=`<div><small>Gross savings</small><strong>${money(gross)}</strong></div><div><small>Net savings</small><strong>${money(net)}</strong></div><div><small>Remaining exposure</small><strong>${money(total-gross)}</strong></div><div><small>Net ROI</small><strong>${cost>0?(net/cost*100).toFixed(0)+'%':'—'}</strong></div>`;
}
document.querySelectorAll('[data-reduction]').forEach(i=>i.addEventListener('input',()=>{reductions[+i.dataset.reduction]=+i.value;updateScenario()}));
el('interventionCost').addEventListener('input',e=>{cost=Math.max(0,Math.min(100,Number(e.target.value)||0));updateScenario()});
el('resetScenario').addEventListener('click',()=>{reductions.fill(0);cost=0;document.querySelectorAll('[data-reduction]').forEach(i=>i.value=0);el('interventionCost').value=0;updateScenario()});

/* Action tracker, saved in this browser only */
el('actionList').innerHTML=recs.map((r,i)=>`<div class="action-item"><div><strong>${safe(r[0])}</strong><p>${safe(r[1])}</p><small><span>Modeled impact:</span> <b>${safe(r[2])}</b> <span>${safe(r[3])}</span></small></div><div class="action-fields"><label><span>Status</span><select data-status="${i}">${STATUSES.map(s=>`<option value="${s}">${s}</option>`).join('')}</select></label><label><span>Owner</span><select data-owner="${i}">${OWNERS.map(s=>`<option value="${s}">${s}</option>`).join('')}</select></label></div></div>`).join('');
for(const field of document.querySelectorAll('[data-status],[data-owner]')){
  const type=field.hasAttribute('data-status')?'status':'owner',i=field.dataset[type];
  if(actions[i]?.[type]&&[...field.options].some(o=>o.value===actions[i][type]))field.value=actions[i][type];
  field.addEventListener('change',()=>{actions[i]={...actions[i],[type]:field.value};try{localStorage.setItem(KEY,JSON.stringify(actions))}catch{}});
}

/* CSV export */
function exportReport(){
  const t=v=>typeof v==='string'?(window.empowerI18n?.t(v)??v):v;
  const views=DIVISIONS.map(d=>divisionView(d,population));
  const rows=[['Synthetic demonstration only',''],['Population',POPULATIONS[population].label],[],
    ['Division','Priority','Pilot','Staff (modeled)',...CATEGORIES.map(c=>c.name),'Index'],
    ...views.map(v=>[v.name,v.priority,v.pilot?'Yes':'No',v.n,...(v.na?['Not applicable']:v.suppressed?['Suppressed (n < 10)']:[...v.concern,v.index])]),[],
    ['Modeled annual exposure ($M)',total.toFixed(1)],['Scenario gross savings ($M)',savings().toFixed(2)],['Scenario net savings ($M)',(savings()-cost).toFixed(2)],[],
    ['Action','Status','Owner'],...recs.map((r,i)=>[r[0],actions[i]?.status||'Proposed',actions[i]?.owner||'Unassigned'])];
  const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(t(v)).replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='empower-mayo-florida-synthetic-summary.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.querySelectorAll('[data-export]').forEach(b=>b.addEventListener('click',exportReport));

/* Context for the optional remote assistant and deterministic dashboard commands */
function context(){return {synthetic:true,site:'Mayo Clinic Florida (illustrative)',population,minimumGroupSize:MIN_GROUP,categories:CATEGORIES.map(c=>c.name),
  divisions:DIVISIONS.map(d=>{const v=divisionView(d,population);return {name:v.name,priority:v.priority,pilot:v.pilot,n:v.n,suppressed:v.suppressed,notApplicable:v.na,concern:v.na||v.suppressed?null:v.concern,index:v.na||v.suppressed?null:v.index}}),
  organization:{index:orgIndex(population),concern:orgConcern(population)},financial,scenario:{reductions:[...reductions],cost,grossSavings:savings(),netSavings:savings()-cost},recommendations:recs,actions};}

function setScenario(map,newCost){reductions.fill(0);Object.entries(map).forEach(([i,v])=>reductions[+i]=Math.max(0,Math.min(50,v)));document.querySelectorAll('[data-reduction]').forEach(i=>i.value=reductions[+i.dataset.reduction]);cost=Math.max(0,Math.min(100,newCost||0));el('interventionCost').value=cost;updateScenario()}
window.demoAnalytics={context,setScenario,setPopulation,get population(){return population},savings,cost:()=>cost,total};
setPopulation('all');updateScenario();
})();
