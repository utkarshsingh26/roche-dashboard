'use strict';
/*
  emPower+ concept demo prepared for Mayo Clinic Florida (Jacksonville).
  Every figure in this file is synthetic and illustrative. None of it is Mayo Clinic data,
  and the divisions are proposed measurement groups, not Mayo Clinic's reporting structure.
*/

/* ---------- Framework ---------- */
const MIN_GROUP = 10;          // groups smaller than this are suppressed
const STAFF_TOTAL = 11800;     // modeled headcount (Mayo reports nearly 12,000 staff in Florida)
const CURRENT_WEEK = 13;       // demo snapshot: 90-day review

const CATEGORIES = [
  {id:'wellness',       name:'Workforce Wellness',       icon:'♡', measures:'Psychological well-being, stress, emotional exhaustion, resilience'},
  {id:'risk',           name:'Workforce Risk',           icon:'△', measures:'Burnout symptoms, fatigue, workload strain, turnover intention'},
  {id:'sustainability', name:'Workforce Sustainability', icon:'◷', measures:'Retention, absenteeism, job satisfaction, workforce stability'},
  {id:'org',            name:'Organizational Health',    icon:'◇', measures:'Psychological safety, leadership support, trust, team cohesion'},
  {id:'pressure',       name:'Operational Pressure',     icon:'▥', measures:'Overtime, staffing adequacy, workload, scheduling instability'},
  {id:'engagement',     name:'Workforce Engagement',     icon:'☼', measures:'Participation, learning engagement, perceived organizational support'}
];

/* Concern index per category, 0-100: higher means more concern. Order follows CATEGORIES. */
const DIVISIONS = [
  {name:'Emergency Medicine',                   priority:'Critical',  pilot:true,  n:620,  clinical:.90, residents:38,  participation:58, concern:[36,42,32,28,46,26], metrics:'Burnout, emotional exhaustion, fatigue, scheduling stress, turnover intentions'},
  {name:'Nursing Services',                     priority:'Critical',  pilot:true,  n:2900, clinical:.97, residents:0,   participation:61, concern:[30,36,34,24,44,22], metrics:'Burnout, staffing adequacy, overtime, absenteeism, job satisfaction, retention'},
  {name:'Intensive Care / Critical Care',       priority:'Critical',  pilot:true,  n:540,  clinical:.95, residents:44,  participation:61, concern:[38,40,28,30,38,24], metrics:'Psychological distress, fatigue, moral distress, workload, resilience'},
  {name:'Surgery & Perioperative Services',     priority:'High',      pilot:false, n:1350, clinical:.85, residents:96,  participation:54, concern:[24,30,22,26,34,20], metrics:'Workload, fatigue, scheduling, team dynamics, stress, turnover intentions'},
  {name:'Oncology & Hematology',                priority:'High',      pilot:true,  n:780,  clinical:.85, residents:52,  participation:66, concern:[34,28,24,20,22,18], metrics:'Compassion fatigue, emotional exhaustion, psychological well-being, retention'},
  {name:'Transplant Services',                  priority:'High',      pilot:false, n:410,  clinical:.85, residents:8,   participation:57, concern:[26,30,20,18,32,16], metrics:'Workload intensity, stress, sleep quality, resilience, job satisfaction'},
  {name:'Neurology & Neurosurgery',             priority:'High',      pilot:false, n:520,  clinical:.85, residents:41,  participation:55, concern:[24,28,20,18,26,18], metrics:'Workload, burnout, cognitive fatigue, psychological well-being'},
  {name:'Internal Medicine & Specialty Clinics',priority:'High',      pilot:false, n:1450, clinical:.80, residents:118, participation:52, concern:[22,26,22,20,24,24], metrics:'Patient workload, administrative burden, job satisfaction, engagement'},
  {name:'Diagnostic & Allied Health Services',  priority:'High',      pilot:false, n:1700, clinical:.90, residents:63,  participation:53, concern:[20,24,24,22,28,20], metrics:'Staffing pressure, fatigue, work-life balance, psychological safety'},
  {name:'Administrative & Support Services',    priority:'Essential', pilot:true,  n:1530, clinical:.05, residents:0,   participation:64, concern:[14,15,16,17,12,20], metrics:'Engagement, organizational trust, stress, absenteeism, retention'}
];

/* Population views. Residents and fellows are always analyzed separately. */
const POPULATIONS = {
  all:        {label:'All staff',                  shift:[0,0,0,0,0,0]},
  clinical:   {label:'Clinical workforce',         shift:[3,4,2,1,4,0]},
  nonclinical:{label:'Nonclinical workforce',      shift:[-6,-7,-3,-1,-9,2]},
  residents:  {label:'Residents & fellows',        shift:[8,10,4,3,9,-2]}
};

const ROLES = {
  clinical:[
    ['Attending physicians',1180,74],['Residents & fellows',460,66],['Registered nurses',3350,68],['Nurse practitioners & physician assistants',520,73],
    ['Medical assistants',610,75],['Pharmacists',190,77],['Clinical technicians',980,72],['Rehabilitation professionals',310,79]
  ],
  nonclinical:[
    ['Hospital leadership',140,78],['Human resources',120,81],['Information technology',430,80],['Finance & administration',380,82],
    ['Environmental services',690,71],['Facilities & operations',520,76],['Patient access & scheduling',830,72]
  ]
};

/* Weekly history: offsets from today's value per category, week 0 (baseline) to week 12. */
const BASELINE_SHIFT = [4,4,2,3,5,-1];
const JITTER = [0,1,0,-1,1,0,0,1,-1,0,1,0,0];

/* Survey-based and operational measures (organization-wide, synthetic). */
const WELLNESS = [['Emotional exhaustion (elevated)','31%',true],['Perceived stress (high)','27%',true],['Psychological well-being','72/100'],['Resilience','74/100'],['Work-life balance (favorable)','61%'],['Job satisfaction (favorable)','76%'],['Intention to remain, 12 months','84%']];
const SPOTLIGHTS = {
  ed:      [['Emotional exhaustion (elevated)','39%',true],['Fatigue (high)','44%',true],['Scheduling stress (high)','52%',true],['Turnover intention','21%',true],['Overtime hours per FTE / month','14.2'],['Assessment participation','58%']],
  nursing: [['Staffing adequacy (favorable)','54%',true],['Overtime hours per FTE / month','16.8',true],['Absenteeism','4.1%'],['RN vacancy rate','9.6%',true],['Job satisfaction (favorable)','71%'],['Intention to remain, 12 months','79%']],
  icu:     [['Psychological distress (elevated)','34%',true],['Moral distress (high)','38%',true],['Fatigue (high)','41%',true],['Workload strain (high)','47%',true],['Resilience','69/100'],['Assessment participation','61%']]
};
const RETENTION = {intention:16, rows:[['Voluntary turnover, 12 months','11.2%'],['Vacancy rate','7.8%'],['Absenteeism','3.4%'],['Intention to remain, 12 months','84%']],
  factors:[['Workload & staffing',68],['Scheduling instability',54],['Leadership support',41],['Recognition',33],['Career growth',29],['Compensation',26]]};
const ORG_HEALTH = [['Psychological safety',71],['Leadership support',68],['Organizational trust',66],['Team cohesion',77]];
const ENGAGEMENT = {participation:59, rows:[['Assessment participation','59%'],['Intervention participation','41%'],['Learning engagement','58%'],['Perceived organizational support','70%']],
  drivers:[['Peer support sessions','46%'],['Recovery & sleep programs','39%'],['Movement & nutrition programs','44%'],['Leadership listening sessions','31%']]};

/* Modeled annual exposure in $M. An example for discussion, not Mayo Clinic financial data. */
const financial = [['Turnover & replacement',6.1],['Agency & travel staffing premium',3.4],['Overtime premium',2.6],['Vacancy & lost capacity',1.9],['Presenteeism & productivity',1.3],['Absenteeism',1.1]];

const recs = [
  ['Emergency Medicine','Pilot predictable scheduling blocks and protected recovery time after high-acuity shifts.','-8 pts','Operational pressure concern'],
  ['Nursing Services','Reduce reliance on mandatory overtime and close night-shift staffing adequacy gaps.','-$0.9M','Overtime premium'],
  ['Intensive Care / Critical Care','Offer structured moral-distress debriefs and peer support after critical events.','+5 pts','Wellness score']
];

const ACTIVITY = [
  ['✓','Baseline assessment closed','Emergency Medicine: 58% of invited staff responded. Results are shown only for groups of 10 or more.','Week 4'],
  ['!','Operational pressure flagged','Nursing overtime exceeded the illustrative threshold for three consecutive pay periods.','Week 9'],
  ['↗','Peer support launched','Critical Care began an illustrative moral-distress debrief program.','Week 10'],
  ['✓','Monthly leadership review','Pilot division leaders reviewed the month 3 snapshot.','Week 13']
];

const NAV = [
  ['overview','⌂','Executive Overview','Three leadership questions, six measurement categories and division risk at a glance.'],
  ['divisions','♙','Division Insights','Ten workforce groups by priority, with population and role views.'],
  ['wellness','♡','Workforce Wellness','Survey-based well-being and risk indicators.'],
  ['pressure','▥','Operational Pressure','Staffing, overtime and scheduling signals in high-acuity groups.'],
  ['retention','♧','Sustainability & Retention','Turnover intention, absenteeism and retention drivers.'],
  ['org','◇','Organizational Health','Psychological safety, leadership support, trust and engagement.'],
  ['financial','＄','Financial Impact','Modeled exposure and an intervention scenario simulator.'],
  ['pilot','◷','Pilot Plan','Proposed five-group pilot with baseline, monthly and 90-day milestones.'],
  ['actions','✓','Leadership Actions','Illustrative recommendations and a local action tracker.'],
  ['methods','▤','Data & Privacy','Reporting levels, metrics matrix and privacy controls.']
];

/* ---------- Helpers ---------- */
function el(id){return document.getElementById(id)}
function safe(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const avg = a => a.reduce((s,x)=>s+x,0)/a.length;
const clamp = v => Math.max(0,Math.min(100,v));
const indexOf = concern => Math.round(100-avg(concern));
function concernLevel(v){return v>=35?'High':v>=20?'Moderate':'Low'}
function indexLevel(i){return i<70?'High concern':i<80?'Watch':'Stable'}
const LEVEL_CLASS = {High:'lvl-high',Moderate:'lvl-mod',Low:'lvl-low','High concern':'lvl-high',Watch:'lvl-mod',Stable:'lvl-low'};
function badge(level){return `<span class="badge ${LEVEL_CLASS[level]}">${safe(level)}</span>`}

/* Population-specific view of a division; handles suppression and not-applicable groups. */
function divisionView(d,pop='all'){
  const n = pop==='all'?d.n:pop==='clinical'?Math.round(d.n*d.clinical):pop==='nonclinical'?d.n-Math.round(d.n*d.clinical):d.residents;
  const shift = POPULATIONS[pop].shift;
  const concern = d.concern.map((v,i)=>clamp(v+shift[i]));
  return {...d,n,concern,index:indexOf(concern),na:n===0,suppressed:n>0&&n<MIN_GROUP};
}
function reportable(pop='all'){return DIVISIONS.map(d=>divisionView(d,pop)).filter(v=>!v.na&&!v.suppressed)}
function orgConcern(pop='all'){
  const rows=reportable(pop),total=rows.reduce((s,r)=>s+r.n,0);
  return CATEGORIES.map((_,c)=>Math.round(rows.reduce((s,r)=>s+r.concern[c]*r.n,0)/total));
}
function orgIndex(pop='all'){const rows=reportable(pop),total=rows.reduce((s,r)=>s+r.n,0);return Math.round(rows.reduce((s,r)=>s+(100-avg(r.concern))*r.n,0)/total)}

function categoryHistory(c){const now=orgConcern()[c];return JITTER.map((j,w)=>w===12?now:now+Math.round(BASELINE_SHIFT[c]*(1-w/12))+(c%2?-j:j))}
function indexHistory(){const series=CATEGORIES.map((_,c)=>categoryHistory(c));return JITTER.map((_,w)=>w===12?orgIndex():Math.round(100-avg(series.map(s=>s[w]))))}
const TREND = {30:5,60:9,90:13};
function trendWindow(days){const n=TREND[days];return {index:indexHistory().slice(-n),pressure:categoryHistory(4).slice(-n)}}

function sparkline(a,bad){const max=Math.max(...a),min=Math.min(...a),pts=a.map((v,i)=>`${(i/(a.length-1)*125).toFixed(1)},${(20-(v-min)/(max-min||1)*14).toFixed(1)}`).join(' ');return `<svg class="spark" viewBox="0 0 126 23" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" stroke="${bad?'#c8423b':'#1f8a5b'}" stroke-width="1.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
function rows(data){return data.map(([a,b,flag])=>`<div class="metric-row"><span>${safe(a)}</span><strong class="${flag?'flag':''}">${safe(b)}</strong></div>`).join('')}
function bars(data,color){return data.map(([a,b])=>`<div class="factor"><span>${safe(a)}</span><div class="bar"><div class="bar-fill" style="width:${b}%;background:${color}"></div></div><b>${b}%</b></div>`).join('')}

/* ---------- Static panels ---------- */
function renderPanels(){
  const org=orgConcern(), idx=orgIndex(), idxHist=indexHistory(), gain=idx-idxHist[0];
  const ranked=reportable().sort((a,b)=>a.index-b.index), high=ranked.filter(r=>r.index<70);
  const worstCategory=CATEGORIES[org.indexOf(Math.max(...org))];

  // Overview banner and leadership questions
  renderSummary();
  el('questions').innerHTML=[
    ['Where are our workforce vulnerabilities concentrated?',`<span class="q-figure">${high.length}</span><span>of 10 groups at high concern</span>`,high.map(r=>`<span class="chip">${safe(r.name)}</span>`).join(''),'divisions'],
    ['How is employee well-being changing?',`<span class="q-figure">+${gain}</span><span>index points since baseline</span>`,`<span class="chip">Highest-concern category</span><span class="chip strong">${safe(worstCategory.name)}</span>`,'wellness'],
    ['Which interventions are associated with improvement?',`<span class="q-figure">+3</span><span>points where intervention participation exceeds 40%</span>`,`<span class="chip">Association, not causation</span>`,'actions']
  ].map(([q,fig,chips,go])=>`<button class="question" onclick="navigate('${go}')"><span class="q-text">${q}</span><span class="q-answer">${fig}</span><span class="q-chips">${chips}</span></button>`).join('');

  // Six category tiles
  el('kpis').innerHTML=CATEGORIES.map((c,i)=>{const h=categoryHistory(i),d=h[12]-h[0],better=d<0;return `<article class="kpi" tabindex="0" role="button" data-kpi="${i}"><div class="heading"><span class="symbol">${c.icon}</span><span class="label">${safe(c.name)}</span></div><div class="value">${org[i]}<small>/100</small></div><div class="kpi-level">${badge(concernLevel(org[i]))}</div><div class="delta ${better?'up':'down'}">${better?'▼':'▲'} ${Math.abs(d)} <span>vs. baseline</span></div>${sparkline(h,!better)}</article>`}).join('');

  // Sustainability index gauge
  el('gaugeNumber').textContent=idx;
  el('gaugeArc').setAttribute('stroke-dasharray',`${idx} 100`);
  el('gaugeDelta').textContent=`▲ +${gain}`;
  el('contributors').innerHTML=CATEGORIES.map((c,i)=>`<div class="contrib-row"><span class="icon">${c.icon}</span><span>${safe(c.name)}</span><strong>${100-org[i]}</strong></div>`).join('');

  // Measures and spotlights
  el('wellnessMetrics').innerHTML=rows(WELLNESS);
  el('edMetrics').innerHTML=rows(SPOTLIGHTS.ed);
  el('nursingMetrics').innerHTML=rows(SPOTLIGHTS.nursing);
  el('icuMetrics').innerHTML=rows(SPOTLIGHTS.icu);
  el('retentionRows').innerHTML=rows(RETENTION.rows);
  el('retentionFactors').innerHTML=bars(RETENTION.factors,'#c8693b');
  el('donutValue').textContent=RETENTION.intention+'%';
  el('retentionDonut').style.setProperty('--pct',RETENTION.intention);
  el('orgRings').innerHTML=ORG_HEALTH.map(([n,v])=>`<div><div class="mini-ring" style="--pct:${v}" data-value="${v}%"></div><div class="mini-label">${safe(n)}</div><div class="mini-sub">favorable</div></div>`).join('');
  el('engagementRows').innerHTML=rows(ENGAGEMENT.rows);
  el('engagementDrivers').innerHTML=ENGAGEMENT.drivers.map(([a,b])=>`<div class="driver"><span>${safe(a)}</span><b>${b}</b></div>`).join('');

  // Roles
  const roleTable=(list,title)=>`<div><h3>${title}</h3><table class="role-table"><thead><tr><th>Role</th><th>Staff (modeled)</th><th>Index</th><th>Status</th></tr></thead><tbody>${list.map(([r,n,i])=>`<tr class="${r==='Residents & fellows'?'separate':''}"><td>${safe(r)}${r==='Residents & fellows'?' <span class="tag">Analyzed separately</span>':''}</td><td>${n.toLocaleString('en-US')}</td><td><b>${i}</b></td><td>${badge(indexLevel(i))}</td></tr>`).join('')}</tbody></table></div>`;
  el('roleTables').innerHTML=roleTable(ROLES.clinical,'Clinical workforce')+roleTable(ROLES.nonclinical,'Nonclinical workforce');

  // Financial exposure
  const total=financial.reduce((s,x)=>s+x[1],0),max=Math.max(...financial.map(x=>x[1]));
  el('financialRows').innerHTML=financial.map(([a,b])=>`<div class="fin-row"><span>${safe(a)}</span><div class="bar"><div class="bar-fill" style="background:#c8693b;width:${(b/max*100).toFixed(1)}%"></div></div><b>$${b.toFixed(1)}M</b></div>`).join('');
  el('financialTotal').textContent=`$${total.toFixed(1)}M`;

  // Recommendations and activity
  el('recommendations').innerHTML=recs.map((r,i)=>`<div class="rec" role="button" tabindex="0" data-rec="${i}"><span class="num">${i+1}</span><div class="rec-copy"><div class="rec-title">${safe(r[0])}</div><div class="rec-description">${safe(r[1])}</div></div><div class="rec-result"><b>${safe(r[2])}</b><span>${safe(r[3])}</span></div></div>`).join('');
  el('pulseActivity').innerHTML=ACTIVITY.map(a=>`<div class="activity-item"><span class="activity-mark">${a[0]}</span><div><div class="activity-title">${safe(a[1])}</div><div class="activity-copy">${safe(a[2])}</div><div class="activity-time">${safe(a[3])}</div></div></div>`).join('');

  // Pilot plan
  const pilotValue={'Emergency Medicine':'Understand high-intensity clinical workforce stress','Nursing Services':'Evaluate staffing, retention, and workforce sustainability','Intensive Care / Critical Care':'Assess high-acuity workforce well-being','Oncology & Hematology':'Understand long-term emotional demands','Administrative & Support Services':'Establish a nonclinical comparison population'};
  el('pilotGroups').innerHTML=DIVISIONS.filter(d=>d.pilot).map(d=>{const v=divisionView(d);return `<div class="pilot-card"><div class="pilot-name">${safe(d.name)}</div><p>${safe(pilotValue[d.name])}</p><div class="pilot-stats"><span><b>${v.index}</b><small>Index</small></span><span><b>${d.participation}%</b><small>Participation</small></span><span><b>${d.n.toLocaleString('en-US')}</b><small>Staff (modeled)</small></span></div></div>`}).join('');
}

/* ---------- Executive summary (rendered in the selected language) ---------- */
function renderSummary(){
  const sp=window.empowerI18n?.language==='es',L=(en,es)=>sp?es:en,T=x=>sp?window.empowerI18n.spanish(x):x;
  const org=orgConcern(),idx=orgIndex(),hist=indexHistory(),gain=idx-hist[0];
  const ranked=reportable().sort((a,b)=>a.index-b.index),high=ranked.filter(r=>r.index<70);
  const topCat=org.indexOf(Math.max(...org)),total=financial.reduce((s,x)=>s+x[1],0),biggest=financial.reduce((a,b)=>b[1]>a[1]?b:a);
  const staff=DIVISIONS.reduce((s,d)=>s+d.n,0).toLocaleString(sp?'es-US':'en-US');
  const pressureTop=DIVISIONS.filter(d=>d.concern.indexOf(Math.max(...d.concern))===4).length;
  const worse=CATEGORIES.filter((_,i)=>{const h=categoryHistory(i);return h[12]>h[0]});
  const roles=[...ROLES.clinical,...ROLES.nonclinical],lowRole=roles.reduce((a,b)=>b[2]<a[2]?b:a);
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+L(' and ',' y ')+a.at(-1);
  const names=list(high.map(r=>T(r.name)));
  const metrics=[
    [L('Sustainability index','Índice de sostenibilidad'),`${idx}<small>/100</small>`,`▲ +${gain} ${L('since baseline','desde la línea base')}`,'up'],
    [L('Groups at high concern','Grupos con preocupación alta'),`${high.length}<small> ${L('of','de')} 10</small>`,L('Index below 70','Índice menor de 70'),''],
    [L('Top concern','Mayor preocupación'),T(CATEGORIES[topCat].name),`${org[topCat]}/100 ${L('concern','de preocupación')}`,'','text'],
    [L('Turnover intention','Intención de rotación'),`${RETENTION.intention}%`,L('84% intend to stay 12 months','84% planea quedarse 12 meses'),''],
    [L('Assessment participation','Participación en la evaluación'),`${ENGAGEMENT.participation}%`,L('Voluntary, confidential','Voluntaria y confidencial'),''],
    [L('Modeled annual exposure','Exposición anual modelada'),`$${total.toFixed(1)}M`,L('Example, not Mayo data','Ejemplo, no son datos de Mayo'),'']
  ];
  const findings=[
    L(`Operational Pressure is the highest-concern category in ${pressureTop} of 10 groups.`,`La presión operativa es la categoría de mayor preocupación en ${pressureTop} de 10 grupos.`),
    worse.length?L(`${list(worse.map(c=>c.name))} is the only category that worsened since baseline.`,`${list(worse.map(c=>T(c.name)))} es la única categoría que empeoró desde la línea base.`):L('Every category improved since baseline.','Todas las categorías mejoraron desde la línea base.'),
    L(`${lowRole[0]} have the lowest index of any role (${lowRole[2]}); they are analyzed separately.`,`${T(lowRole[0])} tienen el índice más bajo de todos los roles (${lowRole[2]}); se analizan por separado.`)
  ];
  el('execSummary').innerHTML=`<div class="summary-head"><div><span class="summary-kicker">${L('Executive summary','Resumen ejecutivo')}</span><span class="summary-meta">${L('Week 13 · 90-day review · synthetic data','Semana 13 · revisión de 90 días · datos sintéticos')}</span></div><button class="outline-btn small" type="button" onclick="navigate('pilot')">${L('View pilot plan','Ver plan piloto')}</button></div>
  <p class="summary-lead">${L(`Workforce sustainability across 10 groups (${staff} modeled staff) is <b>${idx}/100</b>, up ${gain} points since baseline. Risk is concentrated in <b>${names}</b>, where Operational Pressure is the leading concern. Modeled annual exposure is <b>$${total.toFixed(1)}M</b>, led by ${biggest[0].toLowerCase()} ($${biggest[1].toFixed(1)}M).`,
    `La sostenibilidad laboral en 10 grupos (${staff} empleados modelados) es de <b>${idx}/100</b>, ${gain} puntos más que en la línea base. El riesgo se concentra en <b>${names}</b>, donde la presión operativa es la principal preocupación. La exposición anual modelada es de <b>$${total.toFixed(1)}M</b>, encabezada por ${T(biggest[0]).toLowerCase()} ($${biggest[1].toFixed(1)}M).`)}</p>
  <div class="summary-metrics">${metrics.map(([l,v,s,c,k=''])=>`<div class="summary-metric"><span>${l}</span><strong class="${k}">${v}</strong><small class="${c}">${s}</small></div>`).join('')}</div>
  <div class="summary-cols"><div><h3>${L('Key findings','Hallazgos clave')}</h3><ul>${findings.map(f=>`<li>${f}</li>`).join('')}</ul></div>
  <div><h3>${L('Recommended next steps','Próximos pasos recomendados')}</h3><ul>${recs.map(r=>`<li><b>${T(r[0])}:</b> ${T(r[1])}</li>`).join('')}<li>${L('Decide on expansion to all 10 groups at the Day 90 review.','Decidir la ampliación a los 10 grupos en la revisión del día 90.')}</li></ul></div></div>
  <p class="summary-note">${L('Illustrative full-program view. The proposed pilot begins with five workforce groups. Indicators show risk, not validated predictions.','Vista ilustrativa del programa completo. El piloto propuesto comienza con cinco grupos laborales. Los indicadores muestran riesgo, no predicciones validadas.')}</p>`;
}
document.addEventListener('empower:language',renderSummary);

/* ---------- Trend chart ---------- */
function drawPulseTrend(days){
  const d=trendWindow(days),x0=30,x1=340,y0=8,y1=99,lo=20,hi=90;
  const y=v=>y1-(v-lo)/(hi-lo)*(y1-y0);
  const draw=(values,color)=>`<polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${values.map((v,i)=>`${(x0+i*(x1-x0)/(values.length-1)).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
  el('pulseTrend').innerHTML=[30,50,70,90].map(v=>`<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="#e8f0f6"/><text x="24" y="${y(v)+3}" text-anchor="end" font-size="9" fill="#6b8499">${v}</text>`).join('')+draw(d.index,'#1f8a5b')+draw(d.pressure,'#d08a1c')+`<text x="${x0}" y="118" font-size="9" fill="#6b8499">${days===90?'Baseline':days+' days ago'}</text><text x="${x1}" y="118" text-anchor="end" font-size="9" fill="#6b8499">Week 13</text>`;
  const change=d.index.at(-1)-d.index[0];
  el('pulseSummary').innerHTML=`<span>Index</span> <b>${change>=0?'+':''}${change}</b> <span>pts</span> · <b>${days}</b> <span>days</span>`;
  el('pulseTrend').setAttribute('aria-label',`Index: ${d.index.join(', ')}`);
  document.querySelectorAll('[data-trend]').forEach(b=>{const on=+b.dataset.trend===days;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
}

/* ---------- Modals ---------- */
let modalReturnFocus=null;
function showModal(title,html){modalReturnFocus=document.activeElement;el('modalTitle').textContent=title;el('modalContent').innerHTML=html;el('modalBackdrop').classList.add('show');el('modalClose').focus()}
function closeModal(){if(!el('modalBackdrop').classList.contains('show'))return;el('modalBackdrop').classList.remove('show');if(modalReturnFocus&&document.contains(modalReturnFocus))modalReturnFocus.focus();modalReturnFocus=null}
function divisionModal(name,pop='all'){
  const d=DIVISIONS.find(x=>x.name===name);if(!d)return;const v=divisionView(d,pop);
  const body=v.na?`<p class="notice">Not applicable for this population.</p>`:v.suppressed?`<p class="notice">Suppressed: fewer than 10 respondents. Results are hidden to protect anonymity.</p>`:
    `<div class="modal-stat-grid"><div class="modal-stat"><strong>${v.index}</strong>Sustainability index</div><div class="modal-stat"><strong>${v.n.toLocaleString('en-US')}</strong>Staff (modeled)</div><div class="modal-stat"><strong>${d.participation}%</strong>Assessment participation</div></div>
    <h3>Concern by category</h3><table class="role-table"><tbody>${CATEGORIES.map((c,i)=>`<tr><td>${safe(c.name)}</td><td><b>${v.concern[i]}</b></td><td>${badge(concernLevel(v.concern[i]))}</td></tr>`).join('')}</tbody></table>`;
  showModal(name,`<p><span class="badge prio-${d.priority.toLowerCase()}">${safe(d.priority)}</span> ${d.pilot?'<span class="tag">Pilot group</span>':''} <span class="tag">${safe(POPULATIONS[pop].label)}</span></p>${body}<h3>Recommended risk and wellness metrics</h3><p>${safe(d.metrics)}</p><p class="fine">Priority ratings are proposed for the emPower+ assessment, not published Mayo Clinic risk rankings. All values are synthetic.</p>`);
}
const MODALS={
  index:['Workforce Sustainability Index',()=>`<p>A composite of the six measurement categories, weighted by group size. Each category contributes equally; higher is healthier.</p><ul>${CATEGORIES.map(c=>`<li><b>${safe(c.name)}</b>: ${safe(c.measures)}</li>`).join('')}</ul><p class="fine">Risk indicators, not validated predictions.</p>`],
  heatmap:['Risk by division and category',()=>`<p>Each cell is a concern index from 0 to 100; higher means more concern. Groups with fewer than 10 respondents are suppressed.</p><p><span class="badge lvl-low">Low</span> under 20 · <span class="badge lvl-mod">Moderate</span> 20 to 34 · <span class="badge lvl-high">High</span> 35 and above</p>`],
  financial:['Financial exposure',()=>`<p>Modeled annual exposure for discussion. These are not Mayo Clinic financial figures; a pilot would replace them with the organization's own cost assumptions.</p><ul>${financial.map(([a,b])=>`<li>${safe(a)}: $${b.toFixed(1)}M</li>`).join('')}</ul>`],
  insights:['Illustrative recommendations',()=>`<p>Prewritten examples showing how findings could translate into leadership actions.</p>${recs.map((r,i)=>`<h3>${i+1}. ${safe(r[0])}</h3><p>${safe(r[1])} <b>Modeled impact: ${safe(r[2])}</b> <span>${safe(r[3])}</span></p>`).join('')}<p class="fine">Risk indicators, not validated predictions.</p>`],
  bluezones:['Complementing existing well-being programs',()=>`<p>Mayo Clinic in Florida was recognized as a Blue Zones Approved Worksite in June 2025.</p><p>emPower+ would complement existing well-being initiatives by measuring workforce risk, engagement, retention and sustainability over time.</p>`]
};
function openDetails(id){const m=MODALS[id];if(m)showModal(m[0],m[1]())}
window.openDetails=openDetails;window.divisionModal=divisionModal;

/* ---------- Navigation ---------- */
let currentSection='overview';
function navigate(section){
  if(!NAV.some(n=>n[0]===section))section='overview';
  currentSection=section;document.body.dataset.section=section;
  document.querySelectorAll('[data-nav]').forEach(b=>{const on=b.dataset.nav===section;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const item=NAV.find(n=>n[0]===section);
  el('sectionTitle').textContent=item[2];el('sectionDescription').textContent=item[3];
  el('sectionBanner').classList.toggle('show',section!=='overview');
  document.querySelectorAll('[data-sections]').forEach(p=>p.classList.toggle('hide-section',!p.dataset.sections.split(' ').includes(section)));
  window.scrollTo({top:0,behavior:'smooth'});
}
window.navigate=navigate;

/* ---------- Wire up ---------- */
el('navigation').innerHTML=NAV.map(([id,ico,label],i)=>`<button class="nav-item ${i===0?'active':''}" data-nav="${id}" title="${label}"><span class="ico">${ico}</span><span class="nav-text">${label}</span></button>`).join('');
renderPanels();
drawPulseTrend(90);
navigate('overview');

document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.nav)));
el('backOverview').addEventListener('click',()=>navigate('overview'));
document.querySelectorAll('[data-trend]').forEach(b=>b.addEventListener('click',()=>drawPulseTrend(+b.dataset.trend)));
el('modalClose').addEventListener('click',closeModal);
el('modalBackdrop').addEventListener('click',e=>{if(e.target===el('modalBackdrop'))closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
el('modalBackdrop').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...el('modalBackdrop').querySelectorAll('button,a[href],input,select,[tabindex="0"]')].filter(x=>!x.disabled);if(!f.length)return;const first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
function onActivate(node,fn){node.addEventListener('click',fn);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
document.querySelectorAll('[data-kpi]').forEach(k=>onActivate(k,()=>{const i=+k.dataset.kpi,c=CATEGORIES[i],h=categoryHistory(i);showModal(c.name,`<div class="modal-stat-grid"><div class="modal-stat"><strong>${h[12]}</strong>Concern index</div><div class="modal-stat"><strong>${h[0]}</strong>Baseline</div><div class="modal-stat"><strong>${concernLevel(h[12])}</strong>Level</div></div><h3>Key metrics</h3><p>${safe(c.measures)}</p><p class="fine">Organization-wide, weighted by group size. Synthetic data.</p>`)}));
document.querySelectorAll('[data-rec]').forEach(r=>onActivate(r,()=>{const x=recs[+r.dataset.rec];showModal(x[0],`<p>${safe(x[1])}</p><h3>Modeled impact</h3><p><b>${safe(x[2])}</b> <span>${safe(x[3])}</span></p><p class="fine">Illustrative only. No recommendation engine or workforce data is connected.</p>`)}));
