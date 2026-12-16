// Localize the view only. The exercise model and its serialized evidence stay canonical.
(() => {
 'use strict';
 const key='openpc-language:v1', words=window.OpenPCLabEnglish;
 const originals=new WeakMap(), attrs=['title','placeholder','aria-label','aria-description','aria-valuetext','alt','label'];
 const skip='style,script,noscript,textarea,svg,[translate=no],[contenteditable=true],#lab-tour,dialog[data-kind=help]';
 const han=/[一-龥]/;
 let lang='zh';try{if(localStorage.getItem(key)==='en')lang='en'}catch{}
 // A single, longest-first pass handles generated part names, measurements and old log messages.
 const phrases=Object.keys(words).sort((a,b)=>b.length-a.length);
 const escaped=phrases.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 const tokens=new RegExp(escaped.join('|'),'g');
 function t(value,to=lang){
  const source=String(value??'');if(to!=='en'||!han.test(source))return source;
  const raw=source.trim();let out=words[raw];
  if(!out){
   out=raw.replace(tokens,(key,i,s)=>{
    const left=s[i-1]||'',right=s[i+key.length]||'';
    return (han.test(left)?' ':'')+words[key]+(/[a-zA-Z0-9]/.test(right)?' ':'');
   }).replaceAll('。','. ').replaceAll('，',', ').replaceAll('、',', ').replaceAll('：',': ').replaceAll('；','; ').replace(/[「」]/g,'"').trim();
  }
  return source.slice(0,source.indexOf(raw))+out+source.slice(source.indexOf(raw)+raw.length);
 }
 // Cache source and last output per node, never infer original text from ambiguous English labels.
 function display(node,field,raw){
  if(raw==null)return;
  let memo=originals.get(node);const previous=memo?.get(field);
  const source=previous&&raw===previous.output?previous.source:raw;
  if(!previous&&!han.test(raw))return;
  const el=field?node:node.parentElement;
  const off=source==='关闭'&&(el.id==='brightnessValue'||el.matches('#lightMode option'));
  const output=lang==='en'&&off?'Off':t(source);
  if(!memo){memo=new Map();originals.set(node,memo)}
  memo.set(field,{source,output});
  if(raw!==output){if(field)node.setAttribute(field,output);else node.nodeValue=output}
 }
 function apply(node=document.body){
  if(!node||!node.isConnected)return;
  const parent=node.nodeType===3?node.parentElement:node;
  if(!parent||!parent.closest||parent.closest(skip))return;
  function walk(el){
   if(el.nodeType===3){display(el,'',el.nodeValue);return}
   if(el.nodeType!==1||el.matches(skip))return;
   for(const field of attrs)if(el.hasAttribute(field))display(el,field,el.getAttribute(field));
   for(const child of el.childNodes)walk(child);
  }
  walk(node);
 }
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   const el=change.target;if(!el.isConnected)continue;
   if(change.type==='childList'){for(const child of change.addedNodes)apply(child)}
   else if(change.type==='characterData')apply(el);
   else if(!el.closest(skip))display(el,change.attributeName,el.getAttribute(change.attributeName));
  }
 });
 function setLocale(next,save=true){
  if(next!=='en'&&next!=='zh')return lang;
  lang=next;if(save)try{localStorage.setItem(key,lang)}catch{}
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  document.title=lang==='en'?'OpenPC Lab · PC Assembly Workshop':'OpenPC Lab · 整机拆装';
  document.getElementById('languageSelect').value=lang;
  observer.disconnect();apply();
  // In Chinese the application already writes the correct text. No observer needed.
  if(lang==='en')observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
  document.dispatchEvent(new CustomEvent('i18n:change',{detail:{locale:lang}}));return lang;
 }
 window.I18n=Object.freeze({t,apply,setLocale,locale:()=>lang});
 document.getElementById('languageSelect').onchange=e=>setLocale(e.target.value);
 setLocale(lang,false);
})();
