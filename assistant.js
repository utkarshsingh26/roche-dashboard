'use strict';
/* emPower+ demo assistant. Local answers are built from the synthetic dashboard data in the
   current language. An optional remote service (config.js) can answer open questions. */
(()=>{
const launcher=el('chatLauncher'),windowEl=el('chatWindow'),closeBtn=el('chatClose'),feed=el('chatFeed'),chips=el('chatChips'),form=el('chatForm'),input=el('chatInput');
const WORKER_URL=window.EMPOWER_CONFIG?.workerUrl||'';
const es=()=>window.empowerI18n?.language==='es';
const L=(en,sp)=>es()?sp:en;
const T=s=>es()?window.empowerI18n.spanish(s):s;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

const DIVISION_KEYS=[[/emergenc|urgencia|\bed\b/,0],[/nurs|enfermer/,1],[/\bicu\b|critical|intensiv|critico/,2],[/surg|periop|cirug|quirurg/,3],[/oncol|hemato/,4],[/transplant|traspl/,5],[/neuro/,6],[/internal|interna|specialty clinic|clinicas/,7],[/diagnos|allied|aliad/,8],[/admin|support|apoyo/,9]];
const SECTION_KEYS=[[/pilot|piloto/,'pilot'],[/privacy|privacidad|method|metodo|data &|datos/,'methods'],[/financ/,'financial'],[/retention|retencion/,'retention'],[/pressure|presion/,'pressure'],[/wellness|bienestar/,'wellness'],[/organizational|organizacional/,'org'],[/action|accion/,'actions'],[/division/,'divisions'],[/overview|resumen/,'overview']];

function divisionLine(v){return `${T(v.name)}: ${L('index','índice')} ${v.index}/100, ${T(indexLevel(v.index)).toLowerCase()}`}
function ranked(){return DIVISIONS.map(d=>divisionView(d,window.demoAnalytics.population)).filter(v=>!v.na&&!v.suppressed).sort((a,b)=>a.index-b.index)}

/* Commands that change the dashboard always run locally. */
function command(q){
  if(!/^(show|open|select|filter|go to|mostrar|muestra|muestrame|abrir|abre|ver|seleccionar|selecciona|filtrar|filtra|ir a)\b/.test(q))return null;
  if(/resident|fellow|residente/.test(q)){window.demoAnalytics.setPopulation('residents');navigate('divisions');return L('Showing residents and fellows, analyzed separately. Groups with fewer than 10 respondents are suppressed.','Se muestran residentes y becarios, analizados por separado. Los grupos con menos de 10 participantes se ocultan.')}
  if(/nonclinical|non-clinical|no clinic/.test(q)){window.demoAnalytics.setPopulation('nonclinical');navigate('divisions');return L('Showing the nonclinical workforce.','Se muestra el personal no clínico.')}
  if(/clinical|clinic/.test(q)&&!/specialty|clinicas de/.test(q)){window.demoAnalytics.setPopulation('clinical');navigate('divisions');return L('Showing the clinical workforce.','Se muestra el personal clínico.')}
  if(/all staff|everyone|todo el personal|todos/.test(q)){window.demoAnalytics.setPopulation('all');navigate('overview');return L('Showing all staff.','Se muestra todo el personal.')}
  for(const [re,i] of DIVISION_KEYS)if(re.test(q)){const v=divisionView(DIVISIONS[i],window.demoAnalytics.population);navigate('divisions');divisionModal(v.name,window.demoAnalytics.population);const popName=POPULATIONS[window.demoAnalytics.population].label;return v.na?L(`${v.name} has no group in the current population (${popName}). Switch to All staff to see it.`,`${T(v.name)} no tiene grupo en la población actual (${T(popName)}). Cambie a Todo el personal para verlo.`):v.suppressed?L(`${v.name} is suppressed for ${popName}: fewer than ${MIN_GROUP} respondents.`,`${T(v.name)} está oculto para ${T(popName)}: menos de ${MIN_GROUP} participantes.`):divisionLine(v)+'.'}
  for(const [re,s] of SECTION_KEYS)if(re.test(q)){navigate(s);return L('Opened ','Se abrió ')+T(NAV.find(n=>n[0]===s)[2])+'.'}
  return null;
}

/* Informational answers, used offline or when the remote service is unavailable. */
function answer(q){
  const r=ranked(),org=orgConcern(window.demoAnalytics.population),idx=orgIndex(window.demoAnalytics.population),hist=indexHistory();
  if(/^(hi|hello|hey|hola|buenas)\b|help|ayuda|what can you|que puedes|^what if|^y si|escenario hipotetico/.test(q))return L('I can explain where workforce risk is concentrated, how well-being is changing, the pilot plan, privacy controls, retention, operational pressure, and the financial scenario. I can also run what-if scenarios with charts, for example "What if Nursing cut overtime by 25%?". You can also say "Show Nursing Services" or "Show residents".','Puedo explicar dónde se concentra el riesgo laboral, cómo cambia el bienestar, el plan piloto, los controles de privacidad, la retención, la presión operativa y el escenario financiero. También puedo calcular escenarios hipotéticos con gráficos, por ejemplo "¿Y si Enfermería redujera las horas extra un 25%?". También puede decir "Mostrar Servicios de Enfermería" o "Mostrar residentes".');
  if(/privacy|privacidad|anonym|anonim|confiden|minimum|minimo|niosh|wellbq|survey|encuesta|collect|recopil/.test(q))return L(`Participation is voluntary and confidential. Results are reported only for groups of ${MIN_GROUP} or more, and individual responses are never shown to leadership. Survey items would draw on the CDC/NIOSH Worker Well-Being Questionnaire (WellBQ). Data is organized in three levels: individual (confidential), divisional (aggregated) and enterprise.`,`La participación es voluntaria y confidencial. Los resultados solo se muestran para grupos de ${MIN_GROUP} o más, y la dirección nunca ve respuestas individuales. Las preguntas se basarían en el Cuestionario de Bienestar del Trabajador de CDC/NIOSH (WellBQ). Los datos se organizan en tres niveles: individual (confidencial), divisional (agregado) y empresarial.`);
  if(/pilot|piloto|90.day|90 dias|baseline|linea base|milestone|hito/.test(q))return L('Proposed pilot: Emergency Medicine, Nursing, Critical Care, Oncology, and Administrative & Support as a nonclinical comparison group. Build a baseline over the first 30 days, monitor monthly, and evaluate early trends at 90 days. These are proposed milestones, not Mayo Clinic requirements.','Piloto propuesto: Medicina de Emergencias, Enfermería, Cuidados Críticos, Oncología y Servicios Administrativos y de Apoyo como grupo de comparación no clínico. Establecer una línea base en los primeros 30 días, monitorear mensualmente y evaluar tendencias tempranas a los 90 días. Son hitos propuestos, no requisitos de Mayo Clinic.');
  if(/scenario|escenario|simulat|simulador|saving|ahorro|\broi\b/.test(q)){const s=window.demoAnalytics.savings(),c=window.demoAnalytics.cost();return L(`Current scenario: gross savings $${s.toFixed(2)}M, net savings $${(s-c).toFixed(2)}M against $${window.demoAnalytics.total.toFixed(1)}M modeled exposure. Adjust it in Financial Impact. Proportional illustrative math, not a forecast.`,`Escenario actual: ahorro bruto $${s.toFixed(2)}M, ahorro neto $${(s-c).toFixed(2)}M frente a una exposición modelada de $${window.demoAnalytics.total.toFixed(1)}M. Ajústelo en Impacto financiero. Cálculo proporcional ilustrativo, no un pronóstico.`)}
  if(/financ|exposure|exposicion|cost|costo|dollar|dinero|\$/.test(q))return L('Modeled annual exposure (example, not Mayo Clinic data):\n','Exposición anual modelada (ejemplo, no son datos de Mayo Clinic):\n')+financial.map(([a,b])=>`• ${T(a)}: $${b.toFixed(1)}M`).join('\n')+`\n${L('Total','Total')}: $${window.demoAnalytics.total.toFixed(1)}M`;
  if(/intervention|intervencion|what works|que funciona|associated|asociad/.test(q))return L('In this synthetic view, groups where more than 40% of staff join an intervention show about 3 points more improvement in the sustainability index. That is an association, not proof of cause; the pilot is designed to test it.','En esta vista sintética, los grupos donde más del 40% del personal participa en una intervención muestran unos 3 puntos más de mejora en el índice de sostenibilidad. Es una asociación, no una prueba de causa; el piloto está diseñado para comprobarlo.');
  if(/trend|tendencia|chang|cambi|improv|mejor|over time|history|historial/.test(q))return L(`The Workforce Sustainability Index is ${idx}/100, up ${hist[12]-hist[0]} points since baseline (synthetic). Operational Pressure concern fell from ${categoryHistory(4)[0]} to ${org[4]}.`,`El Índice de Sostenibilidad Laboral es ${idx}/100, ${hist[12]-hist[0]} puntos más que en la línea base (sintético). La preocupación por presión operativa bajó de ${categoryHistory(4)[0]} a ${org[4]}.`);
  if(/compare|compar|rank|clasific|lowest|highest|vulnerab|concentrat|concentr|division|where|donde|risk|riesgo|biggest|mayor/.test(q))return L('Groups ranked by sustainability index (lowest first):\n','Grupos ordenados por índice de sostenibilidad (menor primero):\n')+r.map(v=>'• '+divisionLine(v)).join('\n')+'\n'+L(`Highest-concern category organization-wide: ${CATEGORIES[org.indexOf(Math.max(...org))].name}.`,`Categoría de mayor preocupación en la organización: ${T(CATEGORIES[org.indexOf(Math.max(...org))].name)}.`);
  if(/pressure|presion|overtime|horas extra|staffing|dotacion|schedul|turno|horario/.test(q))return L(`Operational Pressure is the highest-concern category (${org[4]}/100). Nursing: 16.8 overtime hours per FTE per month, 54% rate staffing adequacy favorably. Emergency Medicine: 52% report high scheduling stress.`,`La presión operativa es la categoría de mayor preocupación (${org[4]}/100). Enfermería: 16.8 horas extra por FTE al mes; el 54% califica favorablemente la dotación de personal. Medicina de Emergencias: el 52% reporta alto estrés por horarios.`);
  if(/retain|retention|retencion|turnover|rotacion|leave|quit|renunc|intention|intencion/.test(q))return L(`Turnover intention is ${RETENTION.intention}% and 84% intend to remain for 12 months. Top reasons staff consider leaving: workload & staffing (68%), scheduling instability (54%), leadership support (41%).`,`La intención de rotación es del ${RETENTION.intention}% y el 84% planea quedarse 12 meses. Principales motivos para considerar irse: carga de trabajo y dotación (68%), inestabilidad de horarios (54%), apoyo del liderazgo (41%).`);
  if(/safety|seguridad|trust|confianza|leadership support|cohesion|organizational|organizacional/.test(q))return L('Organizational health (favorable responses): psychological safety 71%, leadership support 68%, organizational trust 66%, team cohesion 77%.','Salud organizacional (respuestas favorables): seguridad psicológica 71%, apoyo del liderazgo 68%, confianza organizacional 66%, cohesión del equipo 77%.');
  if(/engag|compromiso|particip|blue zones/.test(q))return L(`Assessment participation is ${ENGAGEMENT.participation}% and intervention participation 41%. emPower+ would complement Mayo Clinic Florida's existing well-being work, including its Blue Zones Approved Worksite recognition (June 2025).`,`La participación en la evaluación es del ${ENGAGEMENT.participation}% y en intervenciones del 41%. emPower+ complementaría el trabajo de bienestar existente de Mayo Clinic Florida, incluido su reconocimiento como Blue Zones Approved Worksite (junio de 2025).`);
  if(/burnout|agotamiento|stress|estres|wellness|bienestar|exhaust|fatigue|fatiga|well-being|wellbeing/.test(q))return L('Well-being snapshot: 31% report elevated emotional exhaustion and 27% high perceived stress. Psychological well-being 72/100, resilience 74/100. Critical Care reports the highest moral distress (38%).','Resumen de bienestar: el 31% reporta agotamiento emocional elevado y el 27% estrés percibido alto. Bienestar psicológico 72/100, resiliencia 74/100. Cuidados Críticos reporta la mayor angustia moral (38%).');
  if(/recommend|recomend|action|accion|what should|que deberia|next step|siguiente paso|leadership|liderazgo/.test(q))return L('Illustrative priorities:\n','Prioridades ilustrativas:\n')+recs.map((x,i)=>`${i+1}. ${T(x[0])}: ${T(x[1])} (${x[2]} ${T(x[3]).toLowerCase()})`).join('\n')+'\n'+L('Prewritten examples, not validated forecasts.','Ejemplos predefinidos, no pronósticos validados.');
  if(/index|indice|score|puntuacion|sustainab|sostenib/.test(q))return L(`The Workforce Sustainability Index is ${idx}/100, a composite of six categories weighted by group size. Higher is healthier.`,`El Índice de Sostenibilidad Laboral es ${idx}/100, un compuesto de seis categorías ponderado por tamaño de grupo. Más alto es más saludable.`);
  return null;
}
const fallback=()=>L('I answer from the synthetic dashboard data only; no live workforce database is connected. Try asking about vulnerabilities, trends, the pilot, privacy, retention, or the financial scenario.','Respondo solo con los datos sintéticos del panel; no hay ninguna base de datos laboral conectada. Pruebe a preguntar por vulnerabilidades, tendencias, el piloto, la privacidad, la retención o el escenario financiero.');

function post(message,who){const b=document.createElement('div');b.className='chat-message '+who;b.textContent=message;feed.appendChild(b);feed.scrollTop=feed.scrollHeight;return b}
function greet(){feed.replaceChildren();post(L('Hi! I’m the emPower+ demo assistant. Ask where workforce risk is concentrated, how well-being is changing, or about the pilot plan. I use synthetic data only.','¡Hola! Soy el asistente de demostración de emPower+. Pregunte dónde se concentra el riesgo laboral, cómo cambia el bienestar o por el plan piloto. Solo uso datos sintéticos.'),'bot')}
function postChart(svg){const b=document.createElement('div');b.className='chat-chart';b.innerHTML=svg;feed.appendChild(b);feed.scrollTop=feed.scrollHeight}
let chipSet='main';
function chip(text,onClick,cls=''){const b=document.createElement('button');b.type='button';b.className='chat-chip '+cls;b.textContent=text;b.addEventListener('click',onClick);chips.appendChild(b)}
function renderChips(){
  chips.replaceChildren();
  if(chipSet==='whatif'){window.empowerWhatIf.chips().forEach(t=>chip(t,()=>ask(t)));chip(L('← Back','← Volver'),()=>{chipSet='main';renderChips()},'chip-back');return}
  [['Where is risk concentrated?','¿Dónde se concentra el riesgo?'],['How is well-being changing?','¿Cómo cambia el bienestar?'],['Explain the pilot plan','Explique el plan piloto'],['How is privacy protected?','¿Cómo se protege la privacidad?']].forEach(([en,sp])=>chip(L(en,sp),function(){ask(this.textContent)}));
  chip(L('What-if scenarios ▸','Escenarios hipotéticos ▸'),()=>{chipSet='whatif';renderChips()},'chip-whatif');
}

const history=[];let busy=false,generation=0,controller=null;
function setBusy(on){busy=on;input.disabled=on;form.querySelector('button[type=submit]').disabled=on;chips.querySelectorAll('button').forEach(b=>b.disabled=on)}
async function ask(raw){
  const text=raw.trim();if(!text||busy)return;
  post(text,'me');input.value='';
  const q=norm(text);
  const scenario=window.empowerWhatIf?.match(q);
  if(scenario){post(scenario.text,'bot');scenario.charts.forEach(postChart);return}
  const cmd=command(q);
  if(cmd){post(cmd,'bot');return}
  const local=answer(q);
  if(!WORKER_URL){post(local||fallback(),'bot');return}
  setBusy(true);const gen=generation;const waiting=post(L('Analyzing dashboard data…','Analizando los datos del panel…'),'bot');
  controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
  try{
    const res=await fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({message:text,language:es()?'es':'en',history:history.slice(-8),context:window.demoAnalytics.context()})});
    if(gen!==generation)return;
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.error||'status '+res.status);
    const reply=typeof data.reply==='string'&&data.reply.trim()?data.reply:(local||fallback());
    waiting.remove();post(reply,'bot');
    history.push({role:'user',content:text},{role:'assistant',content:reply});if(history.length>8)history.splice(0,history.length-8);
  }catch{
    if(gen!==generation)return;
    waiting.remove();post(L('AI service unavailable. Local answer: ','Servicio de IA no disponible. Respuesta local: ')+(local||fallback()),'bot');
  }finally{clearTimeout(timer);if(gen===generation){controller=null;setBusy(false);if(windowEl.classList.contains('chat-open'))input.focus()}}
}

function toggle(open){windowEl.classList.toggle('chat-open',open);launcher.setAttribute('aria-expanded',String(open));if(open)input.focus();else launcher.focus()}
launcher.addEventListener('click',()=>toggle(!windowEl.classList.contains('chat-open')));
el('headerChatButton').addEventListener('click',()=>toggle(!windowEl.classList.contains('chat-open')));
closeBtn.addEventListener('click',()=>toggle(false));
form.addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&windowEl.classList.contains('chat-open'))toggle(false)});
el('demoLogout').addEventListener('click',()=>{generation++;controller?.abort();controller=null;setBusy(false);windowEl.classList.remove('chat-open');launcher.setAttribute('aria-expanded','false');history.length=0;greet()});
document.addEventListener('empower:language',()=>{renderChips();if(feed.children.length<=1)greet()});
renderChips();greet();
})();
