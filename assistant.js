
(function(){
  'use strict';
  const launcher=document.getElementById('chatLauncher');
  const windowEl=document.getElementById('chatWindow');
  const close=document.getElementById('chatClose');
  const feed=document.getElementById('chatFeed');
  const chips=document.getElementById('chatChips');
  const form=document.getElementById('chatForm');
  const input=document.getElementById('chatInput');
  const suggestions=['What are our biggest risks?','Compare divisions','Explain the $14.7M exposure','What should leadership do?'];
  function post(message,who){const bubble=document.createElement('div');bubble.className='chat-message '+who;bubble.textContent=message;feed.appendChild(bubble);feed.scrollTop=feed.scrollHeight;}
  function answer(raw){
    const q=raw.toLowerCase().replace(/[^a-z0-9%$ .-]/g,' ');
    if(/hello|^hi$|^hey$|help|what can you/.test(q)) return 'I can explain workforce readiness, compare divisions, break down financial exposure, summarize burnout and retention risks, or suggest leadership actions. Try one of the questions below.';
    if(/financial|exposure|\$14|money|cost|dollar|budget|turnover cost/.test(q)) return 'Modeled annual workforce exposure: $14.7M.\n• Voluntary turnover: $5.2M\n• Productivity loss: $3.7M\n• Overtime burden: $2.8M\n• Safety incidents: $1.4M\n• Quality deviations: $1.0M\n• Vacancy impact: $0.6M\nThese are fictional estimates for this demonstration.';
    if(/compare|division|department|team|lowest|highest|ranking|rank/.test(q)) return 'Division readiness snapshot (out of 100):\n• Assay Development: 92\n• Quality & Compliance: 91\n• Clinical Affairs: 90\n• Regulatory Affairs: 89\n• Digital Pathology & AI: 84\n• Commercial & Sales: 82\n• Manufacturing Ops: 81\n• Instrumentation Engineering: 78\n• Field Service Engineering: 74\nField Service Engineering has the lowest simulated readiness and high burnout and turnover risk.';
    if(/field service|travel/.test(q)) return 'Field Service Engineering has readiness 74/100, with high modeled burnout and turnover risk. Travel intensity is one of the synthetic drivers in the executive alert. A next step would be to review travel scheduling and recovery time.';
    if(/instrument|engineering|overtime|workload/.test(q)) return 'Instrumentation Engineering: readiness 78/100, burnout risk 27%, engineering utilization 92%, average workweek 46.2 hours, and PTO utilization 62%. The simulated recommendation is to reduce overtime by 12%, add 8 Platform Systems FTEs, and strengthen manager support.';
    if(/manufactur|factory|oee|yield|shift|production/.test(q)) return 'Manufacturing Operations snapshot: OEE 88%, first-pass yield 97%, schedule adherence 94%, overtime utilization 12%, and absenteeism 3.1%. The synthetic recommendation is to optimize rotating shifts and expand fatigue mitigation.';
    if(/burnout|risk|concern|alert/.test(q)) return 'The 90-day modeled burnout risk is 18% (down 5 percentage points from the earlier comparison period shown in the demo). Main example drivers: engineering workload, launch pressure, manufacturing overtime, field-service travel, and manager span-of-control. Instrumentation Engineering has a 27% modeled burnout risk.';
    if(/retain|retention|attrition|talent|leave|quitting/.test(q)) return 'Overall modeled turnover risk is 9%. The talent panel shows workload burden at 72%, manager support at 48%, recognition gaps at 36%, promotion delays at 28%, and compensation compression at 24%. These are fictional risk indicators, not employee-level predictions.';
    if(/safe|safety|quality|incident|compliance/.test(q)) return 'Safety readiness is 95/100 and quality readiness is 94/100. The demo scorecard shows a recordable incident rate of 0.8, laboratory safety compliance of 94%, and quality compliance of 97%. All values are synthetic.';
    if(/sleep|stress|wellbeing|wellness|recovery|health/.test(q)) return 'Population wellbeing snapshot: 6.8 hours average sleep, sleep consistency 72/100, HRV 68/100, recovery 71/100, stress load 62/100, and physical activity 74/100. These are aggregated fictional indicators, not real biometric readings.';
    if(/recognition|reward|engagement|incentive/.test(q)) return 'Employee engagement is 87/100. The simulated incentives panel shows participation of 76%, up 8% versus the prior quarter. Example participation drivers include physical activity (68%), learning (62%), and safety (58%).';
    if(/action|recommend|suggest|improve|leadership|priority|next step|what should/.test(q)) return 'Three simulated leadership priorities:\n1. Instrumentation: reduce overtime 12%, add 8 FTEs, and improve manager support (modeled +$1.3M annual benefit).\n2. Manufacturing: optimize shifts and expand fatigue mitigation (modeled -18% safety exposure).\n3. Assay Development: share engagement practices with Digital Pathology (modeled +6 readiness points).\nThese are prewritten examples, not AI-generated or validated forecasts.';
    if(/readiness|index|score|trend|performance/.test(q)) return 'Overall workforce readiness is 89/100, up 3 points compared with the previous month in the demo. The composite includes recovery, resilience, engagement, workload sustainability, workforce stability, safety, innovation, and quality. The chart below the core dashboard offers 30-, 60-, and 90-day synthetic histories.';
    return 'I can answer questions grounded in this dashboard’s synthetic data, but No live workforce database is connected. Try asking about burnout, division readiness, financial exposure, safety, or leadership recommendations.';
  }
  function englishCommand(q){
    const t=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(/^(mostrar|muestra|seleccionar|selecciona|abrir|abre|filtrar|filtra)\b/.test(t)){
      if(/todas|resumen/.test(t))return 'show all divisions';
      for(const d of divisions){const n=window.empowerI18n.spanish(d[0]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(t.includes(n))return 'show '+d[0];}
    }
    if(/comparar|compara|comparacion|clasificacion/.test(t))return 'compare divisions';
    if(/escenario|simulador|ahorro|\broi\b/.test(t))return 'scenario savings';
    if(/historial|tendencia/.test(t))return 'readiness history';
    return q;
  }
  function spanishAnswer(q){const t=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const rules=[[/hola|ayuda|buenas/,'hello'],[/financ|exposicion|costo|dinero|14.7/,'financial'],[/servicio tecnico|viaje/,'field service'],[/instrument|ingenier|carga de trabajo/,'instrumentation'],[/produccion|manufactur|turno/,'manufacturing'],[/agotamiento|riesgo|alerta/,'burnout'],[/retencion|rotacion|talento/,'retention'],[/seguridad|calidad|incidente/,'safety'],[/sueno|estres|bienestar|recuperacion|salud/,'wellbeing'],[/reconocimiento|incentivo|compromiso/,'engagement'],[/accion|recomen|direccion|liderazgo|mejorar|deberia/,'leadership'],[/preparacion|indice|puntuacion/,'readiness']];for(const [pattern,english] of rules)if(pattern.test(t))return answer(english);return answer(q);}
  // OpenAI-powered demo chatbot. The API key stays in the Cloudflare Worker.
  const WORKER_URL=window.EMPOWER_CONFIG?.workerUrl||''; let activeController=null; let generation=0;
  const chatHistory=[];
  let chatBusy=false;
  async function ask(question){
    const text=question.trim();
    if(!text || chatBusy)return;
    chatBusy=true; const requestGeneration=generation;
    post(text,'me');
    input.value='';
    const sendButton=form.querySelector('button[type="submit"]');
    input.disabled=true;
    if(sendButton)sendButton.disabled=true;
    chips.querySelectorAll('button').forEach(button=>button.disabled=true);
    const waiting=document.createElement('div');
    waiting.className='chat-message bot';
    waiting.textContent='Analyzing dashboard data…';
    feed.appendChild(waiting);
    feed.scrollTop=feed.scrollHeight;
    const controller=new AbortController(); activeController=controller;
    const timeout=setTimeout(()=>controller.abort(),25000);
    try {
      const spanish=window.empowerI18n?.language==='es'; const command=spanish?englishCommand(text):text; const local=window.demoAnalytics?.answer(command); if(local || !WORKER_URL){waiting.remove();post('Local demo analysis: '+(local||(spanish?spanishAnswer(text):answer(text))),'bot');return;}
      const response=await fetch(WORKER_URL,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({message:text,language:window.empowerI18n?.language||'en',history:chatHistory.slice(-8),context:window.demoAnalytics?.context()}),
        signal:controller.signal
      });
      if(requestGeneration!==generation)return; const data=await response.json();
      if(!response.ok)throw new Error(data.error||`Chat service error (${response.status})`);
      const reply=(typeof data.reply==='string'&&data.reply.trim())?data.reply:'No answer was returned. Please try again.';
      waiting.remove();
      post(reply,'bot');
      chatHistory.push({role:'user',content:text},{role:'assistant',content:reply});
      if(chatHistory.length>8)chatHistory.splice(0,chatHistory.length-8);
    } catch(error){
      waiting.remove();
      if(requestGeneration!==generation)return; post('AI service unavailable. Local demo fallback: '+(window.demoAnalytics?.answer(window.empowerI18n?.language==='es'?englishCommand(text):text)||(window.empowerI18n?.language==='es'?spanishAnswer(text):answer(text))),'bot');
    } finally {
      clearTimeout(timeout);
      if(requestGeneration!==generation)return; activeController=null; chatBusy=false;
      input.disabled=false;
      if(sendButton)sendButton.disabled=false;
      chips.querySelectorAll('button').forEach(button=>button.disabled=false);
      if(windowEl.classList.contains('chat-open'))input.focus();
    }
  }
  suggestions.forEach(s=>{const btn=document.createElement('button');btn.type='button';btn.className='chat-chip';btn.textContent=s;btn.addEventListener('click',()=>ask(s));chips.appendChild(btn);});
  post('Hi! I’m the emPower+ demo assistant. Ask me about workforce risks, division readiness, financial exposure, or recommendations. I use synthetic dashboard data. Local analytics are available offline; an external AI service is optional.','bot');
  function toggle(open){windowEl.classList.toggle('chat-open',open);launcher.setAttribute('aria-expanded',String(open));if(open) input.focus();else launcher.focus();}
  launcher.addEventListener('click',()=>toggle(!windowEl.classList.contains('chat-open')));
  document.getElementById('headerChatButton').addEventListener('click',()=>toggle(!windowEl.classList.contains('chat-open')));
  close.addEventListener('click',()=>toggle(false));
  form.addEventListener('submit',e=>{e.preventDefault();ask(input.value);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&windowEl.classList.contains('chat-open'))toggle(false);});
  document.getElementById('demoLogout').addEventListener('click',()=>{generation++;activeController?.abort();activeController=null;chatBusy=false;input.disabled=false;form.querySelector('button[type=submit]').disabled=false;chips.querySelectorAll('button').forEach(b=>b.disabled=false);windowEl.classList.remove('chat-open');launcher.setAttribute('aria-expanded','false');chatHistory.length=0;feed.replaceChildren();post('Hi! I’m the emPower+ demo assistant. Ask me about workforce risks, division readiness, financial exposure, or recommendations. I use synthetic dashboard data. Local analytics are available offline; an external AI service is optional.','bot');});
})();
