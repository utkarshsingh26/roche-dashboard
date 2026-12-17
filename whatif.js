'use strict';
/* What-if scenarios for the emPower+ assistant. Each one recalculates from the synthetic data
   in dashboard.js and returns text plus small SVG charts, in the selected language.
   Proportional, illustrative math: not forecasts. */
(()=>{
const es=()=>window.empowerI18n?.language==='es';
const L=(en,sp)=>es()?sp:en;
const SHORT=[['Emergency Med.','Emergencias'],['Nursing','Enfermería'],['Critical Care','Cuidados Críticos'],['Surgery & Periop.','Cirugía'],['Oncology','Oncología'],['Transplant','Trasplante'],['Neurology','Neurología'],['Internal Med.','Medicina Interna'],['Diagnostic & AH','Diagnóstico'],['Admin & Support','Admin. y Apoyo']];
const CAT_SHORT=[['Wellness','Bienestar'],['Risk','Riesgo'],['Sustainability','Sostenibilidad'],['Org. health','Salud org.'],['Op. pressure','Presión op.'],['Engagement','Compromiso']];
const short=i=>L(...SHORT[i]);
const NURSING_OT_SHARE=0.55; // assumed share of the modeled overtime premium attributable to Nursing
const CAVEAT=()=>L('Modeled, proportional what-if on synthetic data, not a forecast.','Escenario modelado y proporcional con datos sintéticos, no un pronóstico.');
const idxOf=c=>100-avg(c);
const orgFrom=ds=>{const t=ds.reduce((s,d)=>s+d.n,0);return ds.reduce((s,d)=>s+idxOf(d.concern)*d.n,0)/t};
const r1=v=>(Math.round(v*10)/10).toFixed(1);
const num=v=>v.toLocaleString(es()?'es-US':'en-US');
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+L(' and ',' y ')+a.at(-1);
const pctNear=(q,word)=>{const m=q.match(new RegExp('(?:'+word+')\\D{0,14}(\\d{1,2})\\s*%'))||q.match(new RegExp('(\\d{1,2})\\s*%\\D{0,6}(?:'+word+')'));return m?+m[1]:null};
const pctIn=(q,def)=>{const m=q.match(/(\d{1,2})\s*(%|percent|por ciento)/);return m?Math.min(90,Math.max(1,+m[1])):def};

/* Horizontal bar chart. rows: {label, a (before, optional), b (after/value), max (optional per-row scale)} */
function chart({title,rows,min=0,max,threshold,fmt=v=>String(v),aLabel,bLabel}){
  const pair=rows.some(r=>r.a!=null),W=340,labelW=112,valueW=48,barW=W-labelW-valueW-8,rowH=pair?30:22,top=(pair?20:4)+(title?16:0),bottom=threshold!=null?16:4;
  const H=top+rows.length*rowH+bottom,scale=(v,r)=>{const hi=r.max??max??Math.max(...rows.map(x=>Math.max(x.a??0,x.b)))*1.1;return Math.max(0,(v-min)/(hi-min))*barW};
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title||''}" xmlns="http://www.w3.org/2000/svg">`;
  if(title)s+=`<text x="0" y="11" font-size="11" font-weight="700" fill="#0b2a52">${title}</text>`;
  if(pair){const y=(title?16:0)+10;s+=`<rect x="${labelW}" y="${y-8}" width="10" height="8" rx="2" fill="#b8c7d6"/><text x="${labelW+14}" y="${y}" font-size="10" fill="#52708c">${aLabel||L('Now','Ahora')}</text><rect x="${labelW+70}" y="${y-8}" width="10" height="8" rx="2" fill="#0067d8"/><text x="${labelW+84}" y="${y}" font-size="10" fill="#52708c">${bLabel||L('What-if','Escenario')}</text>`}
  rows.forEach((r,i)=>{const y=top+i*rowH;s+=`<text x="0" y="${y+(pair?17:14)}" font-size="10" fill="#0b2a52">${r.label}</text>`;
    if(pair){s+=`<rect x="${labelW}" y="${y+3}" width="${scale(r.a,r)}" height="10" rx="2" fill="#b8c7d6"/><rect x="${labelW}" y="${y+15}" width="${scale(r.b,r)}" height="10" rx="2" fill="${r.color||'#0067d8'}"/><text x="${labelW+barW+6}" y="${y+12}" font-size="10" fill="#52708c">${fmt(r.a)}</text><text x="${labelW+barW+6}" y="${y+24}" font-size="10" font-weight="700" fill="#0b2a52">${fmt(r.b)}</text>`}
    else s+=`<rect x="${labelW}" y="${y+4}" width="${scale(r.b,r)}" height="12" rx="2" fill="${r.color||'#0067d8'}"/><text x="${labelW+barW+6}" y="${y+14}" font-size="10" font-weight="700" fill="#0b2a52">${fmt(r.b)}</text>`});
  if(threshold!=null){const x=labelW+scale(threshold,{});s+=`<line x1="${x}" x2="${x}" y1="${top-2}" y2="${H-12}" stroke="#c8423b" stroke-dasharray="3 3"/><text x="${x}" y="${H-2}" font-size="9" text-anchor="middle" fill="#c8423b">${threshold} · ${L('high-concern line','umbral de preocupación alta')}</text>`}
  return s+'</svg>';
}

/* 1. Nursing overtime cut */
function nursingOvertime(q){
  const pct=pctIn(q,25),d=DIVISIONS[1],p0=d.concern[4],p1=Math.round(p0*(1-pct/100));
  const changed=DIVISIONS.map((x,i)=>i===1?{...x,concern:x.concern.map((v,c)=>c===4?p1:v)}:x);
  const i0=idxOf(d.concern),i1=idxOf(changed[1].concern),o0=orgFrom(DIVISIONS),o1=orgFrom(changed),save=financial[2][1]*NURSING_OT_SHARE*pct/100;
  const leaves=Math.round(i0)<70&&Math.round(i1)>=70;
  const text=L(`If Nursing cut overtime by ${pct}%, and Operational Pressure concern moves in proportion, Nursing's pressure concern falls from ${p0} to ${p1}. Its index rises from ${r1(i0)} to ${r1(i1)}${leaves?', moving it out of High concern':''}. The organization index moves from ${r1(o0)} to ${r1(o1)}, and the overtime premium falls by about $${save.toFixed(2)}M (assuming Nursing accounts for ${Math.round(NURSING_OT_SHARE*100)}% of it).`,
    `Si Enfermería redujera las horas extra un ${pct}%, y la preocupación por presión operativa bajara en proporción, esa preocupación pasaría de ${p0} a ${p1}. Su índice subiría de ${r1(i0)} a ${r1(i1)}${leaves?', saliendo de preocupación alta':''}. El índice de la organización pasaría de ${r1(o0)} a ${r1(o1)} y el sobrecosto de horas extra bajaría unos $${save.toFixed(2)}M (suponiendo que Enfermería representa el ${Math.round(NURSING_OT_SHARE*100)}%).`);
  return {text,charts:[chart({title:L('Nursing: before and after','Enfermería: antes y después'),rows:[
    {label:L('Op. pressure concern','Preocupación presión'),a:p0,b:p1,max:60,color:'#1f8a5b'},
    {label:L('Nursing index','Índice Enfermería'),a:+r1(i0),b:+r1(i1),max:100},
    {label:L('Organization index','Índice organización'),a:+r1(o0),b:+r1(o1),max:100},
    {label:L('Overtime premium $M','Horas extra $M'),a:financial[2][1],b:+(financial[2][1]-save).toFixed(2),max:3,color:'#1f8a5b'}],fmt:v=>String(v)})]};
}

/* 2. Operational pressure falls N points everywhere */
function pressureEverywhere(q){
  const m=q.match(/(\d{1,2})\s*(points|pts|puntos)?/),pts=m?Math.min(30,Math.max(1,+m[1])):5;
  const changed=DIVISIONS.map(x=>({...x,concern:x.concern.map((v,c)=>c===4?Math.max(0,v-pts):v)}));
  const before=DIVISIONS.map(d=>idxOf(d.concern)),after=changed.map(x=>idxOf(x.concern));
  const hb=before.filter(v=>Math.round(v)<70).length,ha=after.filter(v=>Math.round(v)<70).length;
  const still=changed.map((x,i)=>Math.round(after[i])<70?short(i):null).filter(Boolean);
  const text=L(`If Operational Pressure concern fell ${pts} points in every group, the organization index would rise from ${r1(orgFrom(DIVISIONS))} to ${r1(orgFrom(changed))}. Groups at high concern: ${hb} → ${ha}${still.length?` (${list(still)} remain)`:''}. Staffing and overtime fixes help, but the critical groups also need action on exhaustion and risk.`,
    `Si la preocupación por presión operativa bajara ${pts} puntos en todos los grupos, el índice de la organización subiría de ${r1(orgFrom(DIVISIONS))} a ${r1(orgFrom(changed))}. Grupos con preocupación alta: ${hb} → ${ha}${still.length?` (siguen ${list(still)})`:''}. Mejorar dotación y horas extra ayuda, pero los grupos críticos también necesitan acciones contra el agotamiento y el riesgo.`);
  return {text,charts:[chart({title:L('Sustainability index by group','Índice de sostenibilidad por grupo'),rows:DIVISIONS.map((x,i)=>({label:short(i),a:+r1(before[i]),b:+r1(after[i]),color:Math.round(after[i])<70?'#c8423b':'#0067d8'})),min:50,max:90,threshold:70,fmt:v=>v.toFixed(1)})]};
}

/* 3. What it would take for Emergency Medicine to reach 70 */
function edTarget(){
  const d=DIVISIONS[0],target=70,now=idxOf(d.concern),f=(100-target)/avg(d.concern),goal=d.concern.map(v=>Math.round(v*f));
  const drops=d.concern.map((v,i)=>[i,v-goal[i]]).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const total=d.concern.reduce((s,v,i)=>s+v-goal[i],0);
  const text=L(`Emergency Medicine is at ${r1(now)}. Reaching ${target} needs about ${total} fewer concern points across its six categories. Spread in proportion, the biggest cuts are ${drops.map(([i,v])=>`${CATEGORIES[i].name} (${d.concern[i]} → ${goal[i]}, −${v})`).join(', ')}.`,
    `Medicina de Emergencias está en ${r1(now)}. Llegar a ${target} requiere unos ${total} puntos menos de preocupación en sus seis categorías. Repartidos en proporción, los mayores recortes son ${drops.map(([i,v])=>`${window.empowerI18n.spanish(CATEGORIES[i].name)} (${d.concern[i]} → ${goal[i]}, −${v})`).join(', ')}.`);
  return {text,charts:[chart({title:L('Emergency Medicine: concern now vs. target','Emergencias: preocupación actual vs. objetivo'),rows:d.concern.map((v,i)=>({label:L(...CAT_SHORT[i]),a:v,b:goal[i],color:'#1f8a5b'})),max:55,aLabel:L('Now','Ahora'),bLabel:L('Target','Objetivo')})]};
}

/* 4. Turnover and agency cuts with a program cost (moves the simulator) */
function costScenario(q){
  const tp=pctNear(q,'turnover|rotacion'),ap=pctNear(q,'agency|agencia'),cm=q.match(/\$\s*(\d+(?:\.\d+)?)\s*m|(\d+(?:\.\d+)?)\s*(?:m|million|millones)\b/);
  const t=tp??10,a=ap??20,cost=cm?+(cm[1]||cm[2]):0.5;
  const g1=financial[0][1]*t/100,g2=financial[1][1]*a/100,gross=g1+g2,net=gross-cost,roi=cost>0?net/cost*100:0;
  window.demoAnalytics.setScenario({0:t,1:a},cost);navigate('financial');
  const text=L(`Cutting turnover ${t}% and agency staffing ${a}% saves about $${g1.toFixed(2)}M + $${g2.toFixed(2)}M = $${gross.toFixed(2)}M a year. After a $${cost.toFixed(2)}M program, net savings are $${net.toFixed(2)}M (ROI ${roi.toFixed(0)}%). I've set the Financial Impact simulator to this scenario.`,
    `Reducir la rotación un ${t}% y el personal de agencia un ${a}% ahorra unos $${g1.toFixed(2)}M + $${g2.toFixed(2)}M = $${gross.toFixed(2)}M al año. Tras un programa de $${cost.toFixed(2)}M, el ahorro neto es de $${net.toFixed(2)}M (ROI ${roi.toFixed(0)}%). Configuré el simulador de Impacto financiero con este escenario.`);
  return {text,charts:[chart({title:L('Annual effect, $M','Efecto anual, $M'),rows:[
    {label:L('Turnover savings','Ahorro rotación'),b:+g1.toFixed(2),color:'#1f8a5b'},{label:L('Agency savings','Ahorro agencia'),b:+g2.toFixed(2),color:'#1f8a5b'},
    {label:L('Program cost','Costo programa'),b:cost,color:'#c8693b'},{label:L('Net savings','Ahorro neto'),b:+net.toFixed(2),color:'#0067d8'}],fmt:v=>'$'+v.toFixed(2)+'M'})]};
}

/* 5. Expansion from the pilot to all 10 groups */
function expansion(){
  const pilotN=DIVISIONS.filter(d=>d.pilot).reduce((s,d)=>s+d.n,0),allN=DIVISIONS.reduce((s,d)=>s+d.n,0);
  const added=DIVISIONS.map((d,i)=>({d,i})).filter(x=>!x.d.pilot);
  const pressureTop=added.filter(x=>x.d.concern.indexOf(Math.max(...x.d.concern))===4).map(x=>short(x.i));
  const suppressed=added.filter(x=>x.d.residents>0&&x.d.residents<MIN_GROUP).map(x=>short(x.i));
  const text=L(`The pilot covers ${num(pilotN)} of ${num(allN)} modeled staff (${Math.round(pilotN/allN*100)}%). Expanding adds ${list(added.map(x=>short(x.i)))}. None is at high concern; Operational Pressure is the top concern for ${list(pressureTop)}.${suppressed.length?` The residents group in ${suppressed.join(', ')} stays hidden (fewer than ${MIN_GROUP}).`:''}`,
    `El piloto cubre ${num(pilotN)} de ${num(allN)} empleados modelados (${Math.round(pilotN/allN*100)}%). Ampliarlo añade ${list(added.map(x=>short(x.i)))}. Ninguno tiene preocupación alta; la presión operativa es la principal preocupación en ${list(pressureTop)}.${suppressed.length?` El grupo de residentes de ${suppressed.join(', ')} sigue oculto (menos de ${MIN_GROUP}).`:''}`);
  return {text,charts:[
    chart({title:L('Staff covered','Personal cubierto'),rows:[{label:L('5-group pilot','Piloto de 5 grupos'),b:pilotN,color:'#b8c7d6'},{label:L('All 10 groups','Los 10 grupos'),b:allN}],max:allN*1.1,fmt:num}),
    chart({title:L('Index of the groups added','Índice de los grupos añadidos'),rows:added.map(x=>({label:short(x.i),b:+r1(idxOf(x.d.concern)),color:'#0067d8'})),min:50,max:90,threshold:70,fmt:v=>v.toFixed(1)})]};
}

const SCENARIOS=[
  {re:/(nurs|enfermer).*(overtime|horas extra)|(overtime|horas extra).*(nurs|enfermer)/,run:nursingOvertime,chip:['What if Nursing cut overtime by 25%?','¿Y si Enfermería redujera las horas extra un 25%?']},
  {re:/(operational pressure|presion operativa|pressure|presion).*(every|all|each|todos|cada)|(every|all|each|todos|cada).*(operational pressure|presion operativa)/,run:pressureEverywhere,chip:['What if Operational Pressure fell 5 points in every group?','¿Y si la presión operativa bajara 5 puntos en todos los grupos?']},
  {re:/(emergenc|urgencia).*(70|target|objetivo|take|haria falta|necesit)|(what would it take|que haria falta|que se necesita).*(emergenc|urgencia)/,run:edTarget,chip:['What would it take for Emergency Medicine to reach 70?','¿Qué haría falta para que Emergencias llegue a 70?']},
  {re:/(turnover|rotacion).*(agency|agencia)|(agency|agencia).*(turnover|rotacion)/,run:costScenario,chip:['What if we cut turnover 10% and agency staffing 20% with a $0.5M program?','¿Y si redujéramos la rotación un 10% y el personal de agencia un 20% con un programa de $0.5M?']},
  {re:/expan|ampli|all 10|los 10|whole organization|toda la organizacion/,run:expansion,chip:['What if we expanded the pilot to all 10 groups?','¿Y si ampliáramos el piloto a los 10 grupos?']}
];
window.empowerWhatIf={
  match(q){const s=SCENARIOS.find(x=>x.re.test(q));if(!s)return null;const r=s.run(q);return {text:r.text+'\n'+CAVEAT(),charts:r.charts}},
  chips(){return SCENARIOS.map(s=>L(...s.chip))}
};
})();
