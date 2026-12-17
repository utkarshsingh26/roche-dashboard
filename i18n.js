/* Local English/Spanish switch. No external translation requests.
   The page is written in English; text nodes and labels are swapped using translations.js.
   Assistant messages are generated in the selected language and are skipped here. */
(()=>{
  const dictionary=window.EMPOWER_TRANSLATIONS;
  const KEY='empower-mayo-language';
  let language='en';try{if(localStorage.getItem(KEY)==='es')language='es'}catch{}
  const normalized=s=>s.replace(/\s+/g,' ').trim();
  const lookup=new Map(Object.entries(dictionary).map(([k,v])=>[normalized(k).toLowerCase(),v]));
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=new RegExp('(?<![\\p{L}\\p{N}])(?:'+[...lookup.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?![\\p{L}\\p{N}])','giu');
  const SKIP='script,style,textarea,#languageSelect,.chat-message,.chat-chip,[data-no-translate]';

  function translate(value){
    const s=normalized(value);if(!s)return value;
    const direct=lookup.get(s.toLowerCase());
    if(direct!==undefined)return value.match(/^\s*/)[0]+direct+value.match(/\s*$/)[0];
    return value.replace(/\u00a0/g,' ').replace(pattern,m=>lookup.get(m.toLowerCase())||m);
  }
  const originals=new WeakMap(),attrs=new WeakMap();
  const ATTRIBUTES=['aria-label','title','placeholder','alt','content'];
  const display=original=>language==='es'?translate(original):original;

  function update(){
    const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);let n;
    while((n=walker.nextNode())){
      const parent=n.parentElement;if(!parent||parent.closest(SKIP))continue;
      const current=n.nodeValue,previous=originals.get(n),source=previous&&current===previous.last?previous.source:current;
      if(!source.trim())continue;
      const next=display(source);originals.set(n,{source,last:next});if(next!==current)n.nodeValue=next;
    }
    document.querySelectorAll('[aria-label],[title],[placeholder],[alt],meta[name="description"]').forEach(el=>{
      if(el.closest('.language-control'))return;const cache=attrs.get(el)||{};
      for(const a of ATTRIBUTES){if(!el.hasAttribute(a))continue;const current=el.getAttribute(a),prev=cache[a],source=prev&&current===prev.last?prev.source:current,next=display(source);cache[a]={source,last:next};if(next!==current)el.setAttribute(a,next)}
      attrs.set(el,cache);
    });
  }
  let pending=false;
  const observer=new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;refresh()})}});
  function refresh(){observer.disconnect();update();observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRIBUTES})}
  function setLanguage(next){
    language=next==='es'?'es':'en';document.documentElement.lang=language;el('languageSelect').value=language;
    try{localStorage.setItem(KEY,language)}catch{}
    refresh();document.dispatchEvent(new CustomEvent('empower:language',{detail:language}));
  }
  window.empowerI18n={get language(){return language},t:display,spanish:translate};
  el('languageSelect').addEventListener('change',e=>setLanguage(e.target.value));
  setLanguage(language);
})();
