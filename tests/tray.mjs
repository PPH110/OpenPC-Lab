// Run the actual Three.js geometry and hand handlers with an in-memory DOM and a renderer spy.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const ids=new Map(),noop=()=>{},brush=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(a,k)=>a[k]||noop});
function el(tag){
 const refs=new Map(),classes=new Set();
 return {tag,children:[],style:{setProperty:noop},dataset:{},events:{},isConnected:true,clientWidth:860,clientHeight:600,
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle(k,b){if(b)classes.add(k);else classes.delete(k)}},
  set id(v){ids.set(v,this);this._id=v},get id(){return this._id},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},
  addEventListener(t,f){this.events[t]=f},getContext:()=>brush,append(...v){this.children.push(...v)},prepend(v){this.children.unshift(v)},
  replaceChildren(...v){this.children=v},replaceWith:noop,insertBefore:noop,insertAdjacentHTML:noop,scrollIntoView:noop,
  querySelector(sel){if(sel==='canvas')return this.children.find(n=>n.tag==='canvas');if(sel==='.carrying')return this.children.find(n=>n.classList.contains('carrying'));
   if(!refs.has(sel))refs.set(sel,el(sel));return refs.get(sel)},closest(k){return k==='button[data-part]'?this:null},cloneNode(){return el(tag)},
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight,right:this.clientWidth,bottom:this.clientHeight}},
  setPointerCapture(n){this.cap=n},hasPointerCapture(n){return this.cap===n},releasePointerCapture(){this.cap=null}
 };
}
function $(id){if(!ids.has(id))el('div').id=id;return ids.get(id)}
const doc={body:el('body'),head:el('head'),getElementById:$,createElement:el,querySelector:el,querySelectorAll:()=>[]};
for(let i=0;i<3;i++)$('modes').append(el('button'));
const scope=vm.createContext({assert,console,document:doc,innerWidth:1440,innerHeight:900,devicePixelRatio:1,
 addEventListener:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,matchMedia:()=>({matches:true}),
 AbortController,setTimeout,clearTimeout,performance,URLSearchParams,location:{search:''},ResizeObserver:class{observe(){}},
 page:'bench',styleSettings:{},icon:()=>'',recordOnModel:()=>'',saveProgress:noop});
scope.window=scope.self=scope;
const run=(code,filename='tray-suite')=>vm.runInContext(code,scope,{filename});
for(const f of ['vendor/three.js','src/machine.js','src/dynamics.js','src/diagnostics.js','src/ui.js','src/tower.js','src/hands.js','src/tray-models.js','src/placement.js'])run(read(f),f);
let draws=0,previewRenderers=0;
class Renderer{
 constructor({canvas}={}){this.domElement=canvas||el('canvas');this.preview=!!canvas;if(canvas)previewRenderers++}
 setSize(){}setPixelRatio(){}
 render(scene,camera){
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);if(!this.preview)return;
  const box=new scope.THREE.Box3().setFromObject(scene);assert(!box.isEmpty());
  for(const v of [box.min,box.max])assert(v.clone().project(camera).toArray().every(x=>Number.isFinite(x)&&Math.abs(x)<1.01));
  draws++;
 }
}
scope.THREE.WebGLRenderer=Renderer;
scope.refine=ctx=>({paint(){ctx.renderer.render(ctx.scene,ctx.cam)},stop:noop,pose:noop,glide:f=>f()});
scope.detailScene=scope.mountStudio=scope.createDrawBatches=noop;
run(read('src/scene.js'),'src/scene.js');
const hand=$('hand'),bins=$('bins'),target=$('seatTarget'),dots=$('pickMarkers');
const xy=(node)=>[parseFloat(node.style.left),parseFloat(node.style.top)];
function pointer(x,y,b){return {pointerId:1,isPrimary:true,pointerType:'mouse',button:0,clientX:x,clientY:y,target:b,preventDefault:noop}}
function drop(k,wrong=false,blindSeat=null){
 const b=$('bin'+k);assert(bins.children.includes(b)&&!b.disabled,k);
 const state=run('session.s'),past=run('session.past.length');
 bins.events.pointerdown(pointer(150,720,b));bins.events.pointermove(pointer(150,640,b));
 assert.equal(target.hidden,!!blindSeat,k+' seat visibility');
 const [x,y]=blindSeat||xy(target);const e=pointer(x+(wrong?70:0),y,b);
 bins.events.pointermove(e);bins.events.pointerup(e);assert.equal(run('session.s'),state);assert.equal(run('session.past.length'),past);
 assert.equal(hand.hidden,wrong,k+' enters close-up only after a valid drop');
}
function fit(k){
 const circles=[...hand.querySelector('svg').innerHTML.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)];assert.equal(circles.length,2);
 const [[u,v],[x,y]]=circles.map(m=>[+m[1],+m[2]]);const screw=run('catalog['+JSON.stringify(k)+'].kind')==='screw';
 assert([u,v,x,y].every(Number.isFinite),k);const prev=run('session.past.length');hand.onpointerdown(pointer(x,y,hand));
 if(screw){for(let i=1;i<=12;i++){const a=i*Math.PI/6;hand.onpointermove(pointer(u+(x-u)*Math.cos(a),v+(x-u)*Math.sin(a),hand))}}
 else hand.onpointermove(pointer(u,v,hand));
 hand.onpointerup(pointer(screw?x:u,screw?y:v,hand));assert(hand.hidden&&run('session.s')[k],k+' failed to seat');assert.equal(run('session.past.length'),prev+1);
}
run("mode=1;select(1,true);act('glass1')");
drop('glass1',true);drop('glass1');hand.querySelector('button').onclick();assert(!run('session.s.glass1'));
drop('glass1');fit('glass1');$('undo').onclick();assert(!run('session.s.glass1'));
const knownSeat=xy(target);
run("ticket=3;select(2,true);act('glass1')");
drop('glass1',false,knownSeat);fit('glass1');assert(dots.hidden&&target.hidden);
run('ticket=2;select(2,true)');$('tags').onclick();assert(dots.hidden);
run('ticket=3;select(2,true)');$('tags').onclick();assert(dots.hidden);
run('select(1)');assert(dots.hidden&&!run('showTags'));$('tags').onclick();assert(!dots.hidden);
console.log('PASS: hidden seats accept correct drops, and challenge preserves both toggle states');
for(const [t,direct,hidden] of [[0,false,false],[2,true,false],[3,true,true]]){
 run('ticket='+t+';select(2,true)');assert.equal($('modulePick').hidden,direct);assert.equal($('keys').hidden,direct);assert.equal($('manual').hidden,direct);
 assert.equal($('tags').hidden,hidden);assert.equal(dots.hidden,hidden);
 if(!hidden){const active=dots.children.filter(n=>!n.hidden).map(n=>n.dataset.mount).sort();assert.deepEqual(active,Array.from(run('keys.filter(k=>!guard(session.s,k)).sort()')))}
 $('tags').onclick();assert(dots.hidden);if(!hidden)$('tags').onclick();assert.equal(run('showTags'),true);
}
run("select(1,true);$('openCase').onclick()");assert(!dots.hidden);
assert.deepEqual(dots.children.filter(n=>!n.hidden).map(n=>n.dataset.mount).sort(),Array.from(run('keys.filter(k=>!guard(session.s,k)).sort()')));
console.log('PASS: tray miss, exit, single manual commit, undo, legal points and tier preferences');
run("course='all';select(0,true)");let count=0,placed=0;
while(run('nextPart()')){
 const k=run('nextPart()');if(run('needsPlacement(nextPart())')){drop(k);fit(k);placed++}else run('act(nextPart())');
 if(++count===77){assert.equal(bins.children.length,59);assert(bins.children.every(b=>b.querySelector('canvas')));
  const b=$('bing'),c=b.querySelector('canvas');b.onkeydown({key:'ArrowRight',preventDefault:noop});assert.equal(c.dataset.angle,'1');}
 assert(count<=151);
}
assert.equal(count,151);assert.equal(placed,59);assert(run('restored()'));assert.equal(previewRenderers,1);assert(draws>=59);
console.log('PASS: 59 real model bounds, one preview renderer, 151 actions including all 59 two-stage installations with simulated hand gestures');

// Exercise the actual hand handlers while the draggable guide remains mounted.
const enhance=n=>{
 if(n.enhanced)return n;n.enhanced=true;n.tagName=n.tag;
 n.getClientRects=()=>[n.getBoundingClientRect()];n.contains=other=>other===n||!!other?.parentElement&&n.contains(other.parentElement);
 const append=n.append;n.append=(...children)=>{for(const child of children)if(child&&typeof child==='object')child.parentElement=n;append.call(n,...children)};
 n.remove=()=>{n.isConnected=false;for(const c of [...n.children])c.remove?.();if(ids.get(n.id)===n)ids.delete(n.id);if(n.parentElement)n.parentElement.children=n.parentElement.children.filter(c=>c!==n)};
 n.replaceChildren=(...children)=>{for(const c of [...n.children])c.remove?.();n.children=[];n.append(...children)};
 n.removeAttribute=k=>delete n[k];n.focus=noop;n.querySelectorAll=()=>[];
 const box=n.getBoundingClientRect;n.getBoundingClientRect=()=>{if(n.id!=='tourCard')return box.call(n);const left=parseFloat(n.style.left)||440,top=parseFloat(n.style.top)||590;return {left,top,width:400,height:230,right:left+400,bottom:top+230}};
 return n;
};
doc.createElement=t=>enhance(el(t));enhance(doc.body);doc.readyState='complete';doc.activeElement=enhance($('guideTour'));doc.events={};doc.addEventListener=(t,f)=>doc.events[t]=f;
doc.querySelector=s=>s==='#view canvas'?enhance($('view').querySelector('canvas')):s.startsWith('#')?enhance($(s.slice(1))):enhance(el(s));
const queue=[];scope.requestAnimationFrame=f=>(queue.push(f),1);const drain=()=>{let guard=0;while(queue.length){queue.shift()(0);assert(++guard<100)}};
const practiceData=new Map();scope.localStorage={getItem:k=>k==='openpc-lab:onboarding:v1'?'later':practiceData.get(k)??null,setItem:(k,v)=>practiceData.set(k,v)};
scope.I18n={locale:()=>'en',setLocale:()=>'en'};scope.scrollY=0;scope.scrollTo=noop;scope.styleNow=noop;
scope.sectionPos={boardView:{angle:0,pitch:27.5,spread:76,zoom:1}};scope.lastSection='boardView';scope.endExperiment=null;
run("let canSave=true,saving=0;function flush(){}function setPage(id){page=id;document.body.classList.remove('gallery');render()}function showroom(edit){page='gallery';document.body.classList.add('gallery')}function restore(data){course=data.course;ticket=data.ticket;showTags=data.showTags;challengeSeed=data.challengeSeed;challengeLevel=data.challengeLevel;legacySeeds=data.legacySeeds;repairArchive=data.repairArchive;sessions.clear();for(const [k,v]of data.map)sessions.set(k,v);select(data.mode)}");
run("course='ram';ticket=3;select(2,true);act('glass1')");const originalGuideSession=run('session'),originalGuideSave=run('JSON.stringify(session)');
run(read('src/onboarding.js'),'src/onboarding.js');assert(scope.startLabTour());drain();
$('tourNext').onclick();$('tourNext').onclick();drain();assert.equal($('lab-tour').dataset.step,'2');
$('manual').onclick();drain();assert.equal($('lab-tour').dataset.collapsed,'true');assert(!hand.hidden&&run('session.s.glass1'));
assert(!doc.events.pointerdown&&!doc.events.click&&!doc.events.wheel,'guide cannot intercept pointer and wheel gestures');
const circles15=[...hand.querySelector('svg').innerHTML.matchAll(/<circle cx="([^"]+)" cy="([^"]+)"/g)].map(m=>[+m[1],+m[2]]);
const [[centerX15,centerY15],[ringX15,ringY15]]=circles15;hand.onpointerdown(pointer(ringX15,ringY15,hand));
for(let i=1;i<=16;i++){const a=-i/16*2*Math.PI;hand.onpointermove(pointer(centerX15+(ringX15-centerX15)*Math.cos(a),centerY15+(ringX15-centerX15)*Math.sin(a),hand))}
hand.onpointerup(pointer(ringX15,ringY15,hand));drain();assert(hand.hidden&&!run('session.s.glass1'));assert.equal($('lab-tour').dataset.step,'3');
drop('glass1');assert.equal($('lab-tour').dataset.collapsed,'true');fit('glass1');drain();assert.equal($('lab-tour').dataset.step,'4');assert(hand.hidden&&run('session.s.glass1'));
const activeGuideSession=run('session');$('tourExit').onclick();assert.equal(run('page'),'bench');assert.equal(run('session'),activeGuideSession);
scope.startLabTour();assert.equal($('lab-tour').dataset.step,'4');assert.equal(run('session'),activeGuideSession);
$('tourLeave').onclick();assert.equal(run('session'),originalGuideSession);assert.equal(run('JSON.stringify(session)'),originalGuideSave);assert(!ids.has('lab-tour'));
console.log('PASS real Three screw removal and tray reinstallation with live guide, automatic continuation, collapse/resume and original repair state');
