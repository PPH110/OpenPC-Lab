// Run with node tests/timeline.mjs. Uses the real POST model and a deterministic frame clock.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const ctx=vm.createContext({});
for(const name of ['machine','dynamics','diagnostics'])vm.runInContext(source(name),ctx,{filename:name+'.js'});
const {initial,startup,LabRecord}=vm.runInContext('({initial,startup,LabRecord})',ctx);
const cases=[['OK'],['POWER',['panel']],['CPU',['eps']],['THERMAL',['pump']],
 ['DRAM',['ram1lock','ram2lock']],['VGA',['p']],['VIDEO',['v']],['BOOT',['ssd','flat','ssdFix']],
 ['DIMM',['ram1lock']],['FAN',['fan5wire']],['MECH',['ssdFix']],['TRIP',[],{trip:'cpu'}],
 ['DAMAGE',[],{wear:{g:100}}],['MECH',['ssdFix'],{trip:'cpu',wear:{g:100}}]];
function compare(s,c,resistance=.009){
 const before=JSON.stringify([s,c]);
 const regular=LabRecord.inspect(s,c,resistance);
 const full=LabRecord.inspect(s,c,resistance,true);
 assert(!Object.hasOwn(regular,'samples'));
 const {samples,...rest}=full;assert.deepEqual(rest,{...regular});
 assert.equal(JSON.stringify([s,c]),before);
 samples.forEach((x,i)=>{
  assert(Math.abs(x.seconds*1000-25*(i+1))<1e-7);
  for(const key of ['voltage','watts','cpu','gpu'])assert(Number.isFinite(x[key]));
 });
 const ends=samples.filter((x,i)=>x.stage!==samples[i+1]?.stage);
 assert.deepEqual(ends,full.trace);
 assert.equal(full.peak,Math.max(0,...samples.map(x=>x.watts)));
 return full;
}
for(const [code,missing,condition] of cases){
 const r=compare(initial(true,missing),{...LabRecord.empty(),...condition});
 assert.equal(r.code,code);assert.equal(!r.samples.length,['TRIP','DAMAGE','MECH'].includes(code));
}
const state=initial(true),condition=LabRecord.empty();
const base=compare(state,condition),under=compare(state,condition,.046);
assert(!Object.hasOwn(startup(state),'samples'));assert.deepEqual(startup(state,{capture:true}),base);
assert.equal(base.samples.length,318);assert.equal(base.trace.length,6);
assert.equal(under.code,'POWER');assert(under.samples.at(-1).voltage<11.4);assert(under.samples.length<318);
assert(base.samples[0].voltage<base.samples[1].voltage&&base.samples[1].voltage<base.trace[0].voltage);
assert.equal(base.samples[19].cpu,24);assert(base.samples[20].cpu>24);
const hot=compare(state,{...condition,cpu:58,gpu:41});assert(hot.samples[0].cpu>57&&hot.samples[0].gpu>40);
for(let r=5;r<=70;r++)compare(state,condition,r/1000);
console.log('PASS 318 ticks, unchanged POST trace, fault and interlock cases, 5-70 mOhm');

// Small dialog adapter for the control callbacks. Layout and real events are covered in Edge.
let clock=0,next=0;const frames=new Map(),nodes=new Map(),$=id=>nodes.get(id);
const dialog=Object.assign(new EventTarget(),{dataset:{},open:false});
class Element{
 constructor(){this.dataset={};this.style={setProperty(){}};this.isConnected=true;this.html=''}
 setAttribute(name,v){this[name]=v}
 removeAttribute(name){delete this[name]}
 set innerHTML(html){
  this.html=html;
  for(const m of html.matchAll(/id="([a-zA-Z]+)"[^>]*>/g)){
   const el=new Element();nodes.set(m[1],el);el.value=m[0].match(/value="([0-9]+)"/)?.[1];
  }
 }
 insertAdjacentHTML(_,html){this.html+=html}
 querySelectorAll(){return Array.from(this.html.matchAll(/data-stage="([^"]+)"/g),m=>{const row=new Element();row.dataset.stage=m[1];return row})}
 replaceChildren(){for(const el of nodes.values())el.isConnected=false;nodes.clear()}
}
const session={s:state,condition,record:LabRecord.newRecord(),result:''};const snapshot=JSON.stringify(session);
Object.assign(ctx,{$,session,dialog,performance:{now:()=>clock},
 openInfo(){dialog.open=true;$('copy')?.replaceChildren();nodes.set('copy',new Element())},
 requestAnimationFrame(fn){frames.set(++next,fn);return next},cancelAnimationFrame(id){frames.delete(id)}
});
function advance(ms){clock+=ms;const todo=Array.from(frames.values());frames.clear();for(const f of todo)f(clock)}
function input(id,value){const el=$(id);el.value=String(value);el.oninput()}
function close(){dialog.open=false;dialog.dispatchEvent(new Event('close'));assert.equal(frames.size,0);assert.equal(nodes.size,0)}
const src=source('detail'),begin=src.indexOf('function bootReport()'),end=src.indexOf("$('boot').insertAdjacentHTML",begin);
assert(begin>=0&&end>begin);vm.runInContext(src.slice(begin,end),ctx);
const inspectBoot=LabRecord.inspect;let sampled=0;
LabRecord.inspect=(...args)=>{sampled++;return inspectBoot(...args)};
function standby(){
 assert.equal(frames.size,0);assert.equal($('bootStatus').textContent,'待机');
 assert.equal($('bootTime').textContent,'0.000 s');assert.equal(+$('bootSeek').value,0);
 assert.equal($('report').html,'');assert.equal($('bootMetrics').html,'');assert($('bootMetrics').hidden);
 assert(!nodes.has('bootVoltage'));assert(!$('bootStart').disabled);
 for(const id of ['bootPlay','bootSeek','bootReplay','bootReverse'])assert($(id).disabled);
}
ctx.bootReport();standby();advance(9000);standby();
input('resistor',46);standby();assert.equal($('ohm').textContent,'46 mΩ');assert.equal(sampled,0);
$('bootStart').onclick();assert.equal(sampled,1);assert.match($('report').html,/欠压/);
assert.equal(+$('bootSeek').max,under.samples.length*25);assert.equal(frames.size,1);
$('bootStart').onclick();assert.equal(sampled,1);assert.equal(frames.size,1);close();
ctx.bootReport();standby();assert.equal($('ohm').textContent,'9 mΩ');close();
ctx.bootReport();standby();$('bootStart').onclick();assert.equal(frames.size,1);assert.equal(+$('bootSeek').max,7950);
assert($('bootStandby').hidden);assert(!$('bootPlayback').hidden);assert.equal($('report').querySelectorAll().length,6);
advance(500);assert.equal(+$('bootSeek').value,525);assert.equal($('bootStage').textContent,'处理器');
$('bootPlay').onclick();advance(900);assert.equal(+$('bootSeek').value,525);assert.equal(frames.size,0);
input('bootSeek',1250);assert.equal($('bootCPU').textContent,base.samples[49].cpu.toFixed(1)+' °C');
input('resistor',46);assert.equal(+$('bootSeek').value,1250);assert.match($('report').html,/欠压/);
assert.equal(frames.size,0);$('bootPlay').onclick();advance(225);assert.equal(+$('bootSeek').value,1475);
input('resistor',9);advance(25);assert.equal(+$('bootSeek').value,1500);assert.equal(frames.size,1);
advance(20000);assert.equal(+$('bootSeek').value,7950);assert.equal(frames.size,0);
input('resistor',46);assert.equal(+$('bootSeek').value,under.samples.length*25);
$('bootReplay').onclick();assert.equal(+$('bootSeek').value,25);assert.equal(frames.size,1);
input('bootSeek',500);assert.equal(frames.size,0);$('bootPlay').onclick();close();
ctx.bootReport();$('bootStart').onclick();dialog.open=false;ctx.bootReport();dialog.dispatchEvent(new Event('close'));
standby();advance(200);standby();$('bootStart').onclick();
assert.equal(frames.size,1);advance(25);assert.equal(+$('bootSeek').value,50);close();
// Use equal wall-clock intervals to check both directions, including fractional rates.
for(const rate of [.5,1,1.25,1.5,2]){
 ctx.bootReport();standby();const speed=$('bootSpeed');speed.value=String(rate);speed.onchange();standby();
 const prior=sampled;$('bootStart').onclick();advance(800);assert.equal(+$('bootSeek').value,25+800*rate);
 const current=+$('bootSeek').value;$('bootReverse').onclick();assert.equal(+$('bootSeek').value,current);
 assert.equal(frames.size,1);advance(400);assert.equal(+$('bootSeek').value,25+400*rate);
 assert.equal($('bootCPU').textContent,base.samples[400*rate/25].cpu.toFixed(1)+' °C');
 advance(10000);assert.equal(+$('bootSeek').value,25);assert.equal(frames.size,0);
 $('bootReverse').onclick();advance(20000);assert.equal(+$('bootSeek').value,7950);
 $('bootReverse').onclick();advance(400);assert.equal(+$('bootSeek').value,7950-400*rate);
 $('bootPlay').onclick();const frozen=+$('bootSeek').value;speed.value='1';speed.onchange();advance(300);
 assert.equal(+$('bootSeek').value,frozen);assert.equal(frames.size,0);
 $('bootReplay').onclick();advance(40);assert.equal(+$('bootSeek').value,50);assert.equal(sampled,prior+1);close();
}
ctx.bootReport();$('bootStart').onclick();advance(12);$('bootSpeed').value='1.25';$('bootSpeed').onchange();advance(11);
assert.equal(+$('bootSeek').value,50);input('bootSeek',6500);$('bootReverse').onclick();advance(400);
assert.equal(+$('bootSeek').value,6000);input('resistor',46);assert.equal(+$('bootSeek').value,under.samples.length*25);
advance(200);assert.equal(+$('bootSeek').value,under.samples.length*25-250);close();
console.log('PASS 5 forward/reverse rates, live rate changes, pause, seek, boundaries and shorter traces');
assert.equal(JSON.stringify(session),snapshot);
for(const [code,missing,c] of cases.filter(([k])=>['MECH','TRIP','DAMAGE'].includes(k))){
 session.s=initial(true,missing);session.condition={...condition,...c};ctx.bootReport();
  standby();$('bootStart').onclick();assert.equal($('bootStatus').textContent,'无采样');
  assert.match($('report').html,/data-fault/);assert.equal($('report').querySelectorAll().length,0);
 assert.equal(frames.size,0,code);assert($('bootMetrics').hidden);
 for(const id of ['bootPlay','bootSeek','bootReplay','bootReverse'])assert($(id).disabled);close();
}
console.log('PASS manual start, no idle sampling or results, pause/resume, seek, resistance redraw, replay, close/reopen and session isolation');
