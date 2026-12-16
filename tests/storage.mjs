// Exercise the actual storage controls with a private in-memory keyspace.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const lab=read('lab'),ui=read('ui');
function between(src,a,b){const left=src.indexOf(a),right=src.indexOf(b,left);assert(left>=0&&right>left);return src.slice(left,right)}
const store=new Map([['openpc-style:1','custom'],['unrelated','retain']]);
let denied=false,focused;
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem(k){if(denied)throw Error('blocked');store.delete(k)}};
function boot(){
 const nodes=new Map(),listeners={},timers=new Map();let next=0;
 const $=id=>{if(!nodes.has(id))nodes.set(id,{id,hidden:id==='clearConfirm',isConnected:true,textContent:'',
  focus(){focused=id},insertAdjacentHTML(){},setAttribute(k,v){this[k]=v},querySelector(){return null},click(){if(!this.disabled)this.onclick()}});return nodes.get(id)};
 const addEventListener=(key,fn)=>listeners[key]=fn;
 const document={hidden:false,addEventListener};
 const scope=vm.createContext({console,assert,localStorage,$,document,addEventListener,dialog:{dataset:{},open:false},
  setTimeout(fn){timers.set(++next,fn);return next},clearTimeout(n){timers.delete(n)}});scope.window=scope;
 const run=code=>vm.runInContext(code,scope);
 for(const name of ['machine','dynamics','diagnostics'])run(read(name));
 run(["let mode=0,ticket=0,course='gpu',showTags=true,session,series=[],telemetry=null,endExperiment=null,page='bench';const sessions=new Map();",
  between(ui,'function fresh()',"$('manual').insertAdjacentHTML"),
  "function render(){window.saveProgress?.()}function showLevels(){}function options(){return ''}const category=[];",
  between(ui,'function select(', 'function say('),
  "function setPage(p){page=p;render()}function openInfo(){dialog.open=true}select(0);",
  between(lab,'const storageKey=', '// Time constants')].join('\n'));
 function leave(){for(const fn of [...timers.values()])fn();document.hidden=true;listeners.visibilitychange();listeners.pagehide()}
 return {run,$,leave};
}
let {run,$,leave}=boot();const key=run('storageKey');leave();assert(!store.has(key));
run("select(1);session.s=apply(session.s,'v');session.condition.wear.cpu=80;session.log.push('keep');flush()");
const old=store.get(key);$('saves').click();$('clearSave').click();assert.equal(focused,'keepSave');
$('keepSave').click();leave();assert.equal(store.get(key),old);assert.equal(run('session.s.v'),false);
$('clearSave').click();run('dialog.open=false');$('confirmClear').click();assert.equal(store.get(key),old);
$('saves').click();$('clearSave').click();denied=true;$('confirmClear').click();assert.equal(store.get(key),old);assert.equal(run('session.s.v'),false);
denied=false;run("session.log.push('queued');saveProgress();page='monitor';series=[1];telemetry={};endExperiment=()=>{flush();endExperiment=null}");
$('confirmClear').click();leave();assert(!store.has(key));assert.equal(store.size,2);assert.equal(store.get('openpc-style:1'),'custom');
assert(run("mode===0&&course==='gpu'&&page==='bench'&&!endExperiment&&!series.length&&!telemetry&&sessions.size===1&&session.s.v&&!session.past.length&&!repairArchive.length&&!session.condition.wear.cpu"));
({run,$,leave}=boot());leave();assert(!store.has(key));run("select(1);session.s=apply(session.s,'v');saveProgress()");leave();
assert(!JSON.parse(store.get(key)).list.find(([id])=>id==='free')[1].s.v);
({run,$,leave}=boot());assert(run("mode===1&&!session.s.v&&!session.log.length&&!session.condition.wear.cpu"));
console.log('PASS save cancellation, access failure, pending timers, experiment stop, empty reload, independent keys and new progress');
