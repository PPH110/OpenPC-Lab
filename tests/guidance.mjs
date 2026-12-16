// Recover from valid actions outside the active lesson, without a renderer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=n=>fs.readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
const ui=source('ui');
const part=(start,end)=>{const a=ui.indexOf(start),b=ui.indexOf(end,a);assert(a>=0&&b>a);return ui.slice(a,b)};
const core=['machine','dynamics','diagnostics'].map(source).concat([
 part('function serviceParts',"$('manual').insertAdjacentHTML"),part('function nextPart','function test()'),
 `let course,session,mode=0;const $=()=>({}),say=()=>{};
 function step(k){assert(!guard(session.s,k),course+' / '+k+': '+guard(session.s,k));act(k)}
 function begin(c){course=c;session=fresh();session.follow=false}
 function finish(){
  session.follow=true;const trace=[];
  while(!restored()||!session.out){
   const k=nextPart();assert(k&&trace.length<200,course+' stalled: '+trace.join(','));step(k);trace.push(k);
  }
  assert(!nextPart());assert.equal(diagnose(session.s,session.condition).code,'OK');return trace;
 }
 begin('gpu');for(const k of plan())step(k);
 for(const k of ['ram1lock','ram1','glass','glass1','glass2'])step(k);
 const trace=finish();assert.deepEqual(trace.slice(0,3),['glass1','glass2','glass']);
 assert(trace.indexOf('ram1')<trace.lastIndexOf('glass'));
 begin('cool');for(const k of plan())step(k);
 for(const k of [...modules.cool].reverse())step(k);step('top');
 const paste=finish();assert(paste.indexOf('paste')>0&&paste.indexOf('paste')<paste.lastIndexOf('cool'));
 begin('ram');session.closed=false;for(const k of body)step(k);
 for(const k of ['glass','glass1','glass2'])step(k);finish();
 // Cross-course detours, with and without replacing the panels prematurely.
 let runs=0;
 for(const c of Object.keys(lessons))for(const close of [false,true]){
  begin(c);for(const k of plan())step(k);
  for(const k of body)if(session.s[k])step(k);
  for(const k of ['ram2lock','ram2','fan2wire','fan5wire','ssdFix','flat','ssd','pump','atx'])if(session.s[k]&&!guard(session.s,k))step(k);
  if(close)for(const k of [...body].reverse())if(!session.s[k]&&!guard(session.s,k))step(k);
  finish();runs++;
 }
 mode=1;assert.equal(nextPart(),null);mode=2;assert.equal(nextPart(),null);
 console.log('PASS guided re-entry: RAM, covers, paste, old save and '+runs+' cross-course cases');`
]);
vm.runInNewContext(core.join('\n'),{assert,console},{filename:'guidance-suite.js',timeout:30000});
