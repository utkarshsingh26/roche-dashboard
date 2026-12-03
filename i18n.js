/* Local bilingual interface; no external translation requests. Canonical application values remain English. */
(()=>{
 const dictionary=window.EMPOWER_TRANSLATIONS;
 const key='empower-mayo-language';let language='en';try{if(localStorage.getItem(key)==='es')language='es'}catch{}
 const normalized=s=>s.replace(/\s+/g,' ').trim();
 const lookup=new Map(Object.entries(dictionary).map(([k,v])=>[normalized(k).toLowerCase(),v]));
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('(?<![\\p{L}\\p{N}])(?:'+[...lookup.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![\\p{L}\\p{N}])','giu');
 function translate(value){const s=normalized(value);if(!s)return value;const direct=lookup.get(s.toLowerCase());if(direct!==undefined)return value.match(/^\s*/)[0]+direct+value.match(/\s*$/)[0];for(const prefix of ['Local demo analysis: ','AI service unavailable. Local demo fallback: ']){if(value.startsWith(prefix)){return translate(prefix.trim())+' '+translate(value.slice(prefix.length));}}return value.replace(/\u00a0/g,' ').replace(pattern,m=>lookup.get(m.toLowerCase())||m)}
 const originals=new WeakMap(), attrs=new WeakMap();
 const attributes=['aria-label','title','placeholder','alt','content'];
 function display(original){return language==='es'?translate(original):original}
 function update(){
   const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);let n;
   while(n=walker.nextNode()){
     const parent=n.parentElement;if(!parent||parent.closest('script,style,textarea,#languageSelect,.chat-message.me'))continue;
     const current=n.nodeValue,previous=originals.get(n),source=previous&&current===previous.last?previous.source:current;
     if(!source.trim())continue;const next=display(source);originals.set(n,{source,last:next});if(next!==current)n.nodeValue=next;
   }
   document.querySelectorAll('[aria-label],[title],[placeholder],[alt],meta[name="description"]').forEach(el=>{
     if(el.closest('.language-control'))return;let cache=attrs.get(el)||{};
     for(const a of attributes){if(!el.hasAttribute(a))continue;const current=el.getAttribute(a),prev=cache[a],source=prev&&current===prev.last?prev.source:current,next=display(source);cache[a]={source,last:next};if(next!==current)el.setAttribute(a,next)}attrs.set(el,cache);
   });
 }
 let pending=false;const observer=new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;refresh()})}});
 function refresh(){observer.disconnect();update();observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});}
 function setLanguage(next){language=next==='es'?'es':'en';document.documentElement.lang=language;document.getElementById('languageSelect').value=language;try{localStorage.setItem(key,language)}catch{}refresh();document.dispatchEvent(new CustomEvent('empower:language',{detail:language}));}
 window.empowerI18n={get language(){return language},t:display,spanish:translate};
 document.getElementById('languageSelect').addEventListener('change',e=>setLanguage(e.target.value));setLanguage(language);
})();
