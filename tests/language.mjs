// Offline DOM exercise for language switching, the live tour and illustrated help.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const scripts=Object.fromEntries(['machine','dynamics','diagnostics','ui','lab','english','i18n','onboarding','help','sections','instruments'].map(k=>[k,read('src/'+k+'.js')]));
const split=(src,from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert(a>=0&&b>a,from);return src.slice(a,b)};
const data=new Map([['openpc-style:1','saved theme']]);
const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
function build(localStorage){
 const ids=new Map(),handlers=new Map(),observers=[];
 function listen(el,t,cb,opts={}){const listeners=handlers.get(el)||[];handlers.set(el,listeners);listeners.push({t,cb,opts})}
 function fire(el,t,fields={}){const ev={type:t,target:el,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){},...fields};for(const x of handlers.get(el)||[])if(x.t===t&&!x.opts.signal?.aborted){x.cb(ev);if(x.opts.once)x.t=null}}
 class Node {
  constructor(tag,id){this.tagName=tag;this.nodeType=1;this.childNodes=[];this.props={};this.dataset={};this.style={};this.isConnected=true;this.id=id;const set=new Set();this.classList={add:k=>set.add(k),remove:k=>set.delete(k),toggle:(k,flag)=>flag?set.add(k):set.delete(k),contains:k=>set.has(k)}}
  set id(val){this._id=val;if(val)ids.set(val,this)}get id(){return this._id}
  get children(){return this.childNodes.filter(n=>n.nodeType===1)}
  set textContent(v){this.replaceChildren(String(v))}get textContent(){return this.childNodes.map(n=>n.nodeType===3?n.nodeValue:n.textContent).join('')}
  append(...nodes){for(let n of nodes){if(typeof n==='string')n={nodeType:3,nodeValue:n,isConnected:true};n.parentElement=this;this.childNodes.push(n)}}
  replaceChildren(...ns){for(const n of this.children)n.remove();this.childNodes=[];this.append(...ns)}
  remove(){this.isConnected=false;for(const n of this.children)n.remove();if(ids.get(this.id)===this)ids.delete(this.id);if(this.parentElement)this.parentElement.childNodes=this.parentElement.childNodes.filter(x=>x!==this)}
  setAttribute(k,v){this.props[k]=String(v)}hasAttribute(k){return k in this.props}getAttribute(k){return this.props[k]??null}
  contains(n){return n===this||!!n?.parentElement&&this.contains(n.parentElement)}
  matches(q){return q.includes('[translate=no]')&&(this.props.translate==='no'||this.id==='lab-tour')}
  closest(q){return this.matches(q)?this:this.parentElement?.closest(q)}
  querySelector(){return null}querySelectorAll(){return []}insertAdjacentHTML(){}scrollIntoView(){}
  getClientRects(){return [this.getBoundingClientRect()]}getBoundingClientRect(){return {left:22,top:55,right:422,bottom:295,width:400,height:240}}
  setPointerCapture(id){this.pointer=id}hasPointerCapture(id){return this.pointer===id}releasePointerCapture(){this.pointer=null}
  removeAttribute(k){delete this.props[k]}
  addEventListener(...args){listen(this,...args)}focus(){doc.activeElement=this}click(){if(!this.disabled){fire(this,'click');this.onclick?.({target:this})}}
 }
 const by=id=>ids.get(id)||new Node('div',id),doc={readyState:'complete',documentElement:{},body:new Node('body'),createElement:t=>new Node(t),getElementById:id=>ids.get(id),querySelector:s=>by(s.slice(1)),addEventListener(...xs){listen(this,...xs)},dispatchEvent(e){fire(this,e.type,e)}};
 for(const id of ['guideTour','languageSelect','help','stage','saves','keys','journal','hint','quickStep','boot','instruments','tags','load','spread','presets','difficulty','binglass1','view canvas'])doc.body.append(by(id));
 const element=by('hint');element.textContent='提示';element.setAttribute('title','操作记录');const user=by('personal');user.setAttribute('translate','no');user.textContent='检查主板和显卡';doc.body.append(user);
 const ctx=vm.createContext({console,document:doc,localStorage,AbortController,innerWidth:1440,innerHeight:900,scrollY:52,scrollTo(){},URL,performance,clearTimeout,setTimeout,requestAnimationFrame:cb=>cb(),
  addEventListener(...args){listen(ctx,...args)},CustomEvent:class {constructor(type,init={}){this.type=type;this.detail=init.detail}},MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}disconnect(){}},$:by,dialog:Object.assign(by('dialog'),{open:false}),
  openInfo(){ctx.alerted=true},sectionPos:{boardView:{angle:-36,pitch:20,spread:60,zoom:1.4}},styleSettings:{type:'mesh'},lastSection:'ramView',endExperiment:null,page:'bench',styleNow(){}});
 ctx.window=ctx.self=ctx;const run=code=>vm.runInContext(code,ctx);
 for(const f of ['machine','dynamics','diagnostics','english','i18n'])run(scripts[f]);
 run(["let mode=2,ticket=3,course='ram',showTags=false,session;const sessions=new Map();const category=[];function options(){return ''}function showLevels(){}",
  split(scripts.ui,'function serviceParts(ids)',"$('manual').insertAdjacentHTML"),split(scripts.ui,'function select(','function say('),
  split(scripts.ui,'function nextPart()', 'function restored()'),
  "function say(msg){session.msg=msg;render()}function render(){window.saveProgress?.()}function setPage(p){page=p;render()}function showroom(){page='gallery'}select(2,true);",
  split(scripts.lab,'const storageKey=', '// Time constants')].join('\n'));
 if(run('session.s.glass1'))run("act('glass1');flush()");
 by('hint').onclick=()=>run("LabRecord.record(session,'hint','test')");by('manual').onclick=()=>{by('stage').classList.add('closeup');ctx.labTourHandsChanged(true,'glass1')};
 by('quickStep').onclick=()=>run("act('glass1')");
 const frozen=run('snapshot()');run(scripts.onboarding);return {ids,ctx,run,element,user,doc,fire,by,frozen,notify:node=>observers[0]([{type:'childList',target:doc.body,addedNodes:[node]}])};
}
const first=build(store);assert(first.ids.has('tourStart'));first.by('tourLang').click();assert.equal(first.ctx.I18n.locale(),'en');assert.equal(first.element.textContent,'Hint');assert.equal(first.element.getAttribute('title'),'Action History');assert.equal(first.user.textContent,'检查主板和显卡');
first.by('tourLater').click();assert.equal(first.run('snapshot()'),first.frozen);assert(!first.ctx.offerFirstLabTour());
const {ids,ctx,run,element,user,doc,fire,by,frozen,notify}=build(store);assert(!ids.has('lab-tour'));assert.equal(ctx.I18n.locale(),'en');
const child=by('manual');child.textContent='查看启动过程 ↗';doc.body.append(child);notify(child);assert.doesNotMatch(child.textContent,/[一-龥]/);
element.textContent='重播';notify(element);assert.equal(element.textContent,'Replay');ctx.I18n.setLocale('zh');assert.equal(element.textContent,'重播');assert.equal(element.getAttribute('title'),'操作记录');assert.equal(child.textContent,'查看启动过程 ↗');
assert.equal(user.textContent,'检查主板和显卡');ctx.I18n.setLocale('en');assert.equal(run('snapshot()'),frozen);
assert(ctx.startLabTour());assert(!ctx.startLabTour());by('tourNext').click();by('hint').click();assert.equal(by('tourCard').dataset.done,'true');
const hintBounds=by('hint').getBoundingClientRect;by('hint').getBoundingClientRect=()=>({left:22,top:700,right:422,bottom:740,width:400,height:40});fire(ctx,'scroll');assert(!by('tourCard').classList.contains('above'),'scroll must not flip the guide');by('hint').getBoundingClientRect=hintBounds;
const hintState=run('session'),hintPage=ctx.page;by('tourExit').click();assert.equal(by('lab-tour').dataset.collapsed,'true');assert.equal(run('session'),hintState);assert.equal(ctx.page,hintPage);assert(ids.has('tourResume'));
ctx.I18n.setLocale('zh');assert.equal(by('tourResume').textContent,'继续教程');ctx.I18n.setLocale('en');by('tourResume').click();assert.equal(by('lab-tour').dataset.step,'1');assert.equal(run('session'),hintState);
fire(by('tourDrag'),'pointerdown',{pointerId:4,button:0,clientX:30,clientY:60});fire(by('tourDrag'),'pointermove',{pointerId:4,clientX:210,clientY:160});fire(by('tourDrag'),'pointerup',{pointerId:4});
assert.equal(by('tourCard').style.left,'202px');assert.equal(by('tourCard').style.top,'155px');
const dragControl=by('tourDrag');fire(dragControl,'pointerdown',{pointerId:5,pointerType:'touch',button:0,clientX:30,clientY:60});fire(dragControl,'pointermove',{pointerId:5,pointerType:'touch',clientX:9999,clientY:9999});fire(dragControl,'pointercancel',{pointerId:5});
assert.equal(by('tourCard').style.left,'1032px');assert.equal(by('tourCard').style.top,'652px');const afterCancel=by('tourCard').style.left;fire(dragControl,'pointermove',{pointerId:5,clientX:-200,clientY:-200});assert.equal(by('tourCard').style.left,afterCancel);
ctx.innerWidth=390;ctx.innerHeight=500;fire(ctx,'resize');assert.equal(by('tourCard').style.left,'8px');assert.equal(by('tourCard').style.top,'252px');ctx.innerWidth=1440;ctx.innerHeight=900;
ctx.I18n.setLocale('zh');assert.equal(by('tourTitle').textContent,'看懂当前步骤');assert.equal(by('tourCard').style.left,'8px');ctx.I18n.setLocale('en');
fire(by('tourDrag'),'keydown',{key:'ArrowRight'});assert.equal(by('tourCard').style.left,'34px');fire(by('tourDrag'),'keydown',{key:'Home'});assert.equal(by('tourCard').style.left,'');
fire(by('tourDrag'),'pointerdown',{pointerId:6,button:0,clientX:30,clientY:60});fire(by('tourDrag'),'pointermove',{pointerId:6,clientX:210,clientY:160});fire(by('tourDrag'),'lostpointercapture',{pointerId:6});
by('tourLang').click();assert.equal(by('tourCard').style.left,'202px');by('tourLang').click();by('tourNext').click();assert.equal(by('tourCard').style.left,'202px');
by('manual').click();assert.equal(by('lab-tour').dataset.collapsed,'true');assert(run('session.s.glass1'));
const activeHand=run('session');ctx.startLabTour();assert.equal(run('session'),activeHand);assert(by('stage').classList.contains('closeup'));
by('tourSkip').click();by('stage').classList.remove('closeup');run("act('glass1')");assert.equal(by('lab-tour').dataset.step,'3');assert(!run('session.s.glass1'));
const removed=run('session');fire(by('binglass1'),'pointerdown',{button:0,isPrimary:true,pointerType:'touch'});assert.equal(by('lab-tour').dataset.collapsed,'true');
const compactGrip=by('tourDrag');fire(compactGrip,'pointerdown',{pointerId:8,button:0,clientX:30,clientY:60});fire(compactGrip,'pointermove',{pointerId:8,clientX:95,clientY:142});fire(compactGrip,'pointerup',{pointerId:8});
assert.equal(by('tourCard').style.left,'87px');assert.equal(by('tourCard').style.top,'137px');by('tourResume').click();assert.equal(by('tourCard').style.left,'202px');assert.equal(by('lab-tour').dataset.step,'3');assert.equal(run('session'),removed);
run("act('glass1')");assert.equal(by('lab-tour').dataset.step,'4');assert(run('session.s.glass1'));
by('tourExit').click();assert.equal(by('lab-tour').dataset.collapsed,'true');ctx.startLabTour();assert.equal(by('lab-tour').dataset.step,'4');
fire(doc,'keydown',{key:'Escape'});assert.equal(by('lab-tour').dataset.collapsed,'true');by('tourLeave').click();assert.equal(run('snapshot()'),frozen);assert(!ids.has('lab-tour'));
assert(ctx.startLabTour());by('tourRestart').click();assert(run('session.s.glass1'));for(let i=0;i<14;i++){assert.equal(by('lab-tour').dataset.step,String(i));assert(!by('tourSpot').hidden);
 if(i===2){by('manual').click();assert.equal(by('lab-tour').dataset.collapsed,'true');by('stage').classList.remove('closeup');by('tourResume').click()}if(i===3)assert(!run('session.s.glass1'));if(i===9)fire(by('load'),'input');if(i===11)ctx.styleSettings.type='prism';
 run('flush()');assert.equal(data.get('openpc-lab:v1'),frozen);by('tourNext').click()}
assert(!ids.has('lab-tour'));assert.equal(ctx.styleSettings.type,'mesh');assert.equal(run('snapshot()'),frozen);assert.equal(data.get('openpc-style:1'),'saved theme');assert.equal(data.get('openpc-lab:onboarding:v1'),'finished');assert(run('canSave'));
ctx.endExperiment=()=>{throw Error('must not interrupt live experiment')};assert.equal(ctx.startLabTour(),false);assert(ctx.alerted);
const blocked=build({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});blocked.by('tourLang').click();blocked.by('tourLater').click();assert.equal(blocked.ctx.I18n.locale(),'en');
console.log('PASS locale and notes, draggable guide, collapse/resume, manual close-up, action continuation, original repair save and 14 steps');
const lex=ctx.OpenPCLabEnglish;assert(Object.keys(lex).length>=1000);
const labels=run('keys.flatMap(k=>[labels[k],catalog[k].tip,name(k,initial(true)),name(k,{...initial(true),[k]:false})])');
for(const label of labels)assert.doesNotMatch(ctx.I18n.t(label),/[一-龥]/,label);
for(const [,label] of scripts.sections.matchAll(/'([^']*[一-龥][^']*)'/g))if(!label.includes('\n'))assert.doesNotMatch(ctx.I18n.t(label),/[一-龥]/,label);
const articles=split(scripts.help,'const escapeHTML','const strings =');doc.baseURI=new URL('../index.html',import.meta.url).href;
const [zh,en]=run('(()=>{'+articles+';return [chineseSections(),englishSections()]})()');assert.equal(zh.length,14);assert.equal(en.length,14);assert.deepEqual(zh.map(s=>s.id),en.map(s=>s.id));
let helpImages;
for(const topics of [zh,en]){
 const images=topics.flatMap(t=>Array.from(t.html.matchAll(/<img src="([^"]+)"/g),m=>m[1]));assert.equal(images.length,8);
 for(const src of images){const url=new URL(src);assert.equal(url.protocol,'file:');assert(url.pathname.includes('/docs/images/'));assert(!url.pathname.endsWith('-zh.png'));
  const png=fs.readFileSync(url);assert(png.length>500);assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');}
 if(helpImages)assert.deepEqual(images,helpImages);else helpImages=images;
 console.log('PASS',topics.length,'topics,',images.length,'local English screenshots',topics[0].title);
}
