// Exercise the real thermal model and monitor events without a browser or timers.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source=id=>fs.readFileSync(new URL('../src/'+id+'.js',import.meta.url),'utf8');
const lab=source('lab');
function section(start,end){const a=lab.indexOf(start),b=lab.indexOf(end,a);assert(a>=0&&b>a);return lab.slice(a,b)}
const nodes={},$=id=>nodes[id];
const deck={querySelector:()=>({}),set innerHTML(html){
 assert.equal(html.match(/<details/g).length,4);
 for(const [tag,id] of html.matchAll(/<[^>]*? id="([^"]+)"[^>]*>/g)){
  nodes[id]={id,value:tag.match(/value="(.*?)"/)?.[1],checked:tag.includes('checked'),
   unit:tag.match(/data-unit="(.*?)"/)?.[1],setAttribute(name,value){this[name]=value}};
 }
 $('trace').getContext=()=>({clearRect(){},fillText(){},beginPath(){},lineTo(){},stroke(){}});
}};
const q=new Map();let frameId=0,now=1000;
function run(count){for(let i=0;i<count;i++){assert.equal(q.size,1);const [key,cb]=q.entries().next().value;q.delete(key);cb(now+=100)}}
const ctx=vm.createContext({$,deck,console,window:{},page:'monitor',checkpoint(){},flush(){},matchMedia:()=>({matches:false}),
 requestAnimationFrame(cb){q.set(++frameId,cb);return frameId},cancelAnimationFrame(id){q.delete(id)}});
vm.runInContext(['machine','dynamics','diagnostics'].map(source).concat([
 section('function thermalStep','const stage='),section('function monitor()',"window.addEventListener('pagehide'"),
 'var tick=0,series=[],telemetry,endExperiment=null,session={s:initial(true),condition:LabRecord.empty(),record:LabRecord.newRecord(),log:[]};monitor()'
]).join('\n'),ctx);
const {session:v,thermalStep:step}=ctx;
const sliders=Object.values(nodes).filter(x=>x.unit);assert.equal(sliders.length,15);
const defaults=Object.fromEntries(sliders.map(x=>[x.id,+x.value]));
const start={air:24,cpu:24,gpu:24,tripped:false};
function sample(opts,seconds=2){
 const args={...defaults,...opts};let r=start;
 for(let i=0;i<seconds*10;i++)r=step(v.s,r,.1,args.load,args.duty,args.ambient,'OK',{},args);
 return r;
}
const base=sample({});
const ranges={load:[65,'cpu',1],gpuLoad:[75,'gpu',1],duty:[40,'airflow',-1],ambient:[34,'air',1],
 cpuPower:[150,'cpu',1],gpuPower:[270,'gpu',1],auxPower:[61,'watts',1],efficiency:[82,'watts',1],
 pumpSpeed:[30,'cpu',1],radFan:[20,'cpu',1],gpuFan:[20,'gpu',1],contact:[65,'cpu',1],
 fanMax:[2540,'airflow',1],dust:[35,'airflow',-1],recirculation:[25,'airflow',-1]};
for(const input of sliders){
 const {id,unit}=input,[change,key,dir]=ranges[id];const r=sample({[id]:change});
 assert((r[key]-base[key])*dir>.01,'sensitivity: '+id);
 input.value=String(change);input.oninput();assert.equal($(id+'Value').textContent,change+' '+unit);
 assert.equal(input['aria-valuetext'],change+' '+unit);
}
assert.equal(ctx.telemetry,null);assert.equal(q.size,0);assert.equal(v.record.events.length,0);
$('resetLab').onclick();for(const x of sliders)assert.equal(+x.value,defaults[x.id]);
const long=sample({},120);assert(!long.tripped);assert.equal(+long.rpm.toFixed(1),1164.8);
let legacy=start;for(let i=0;i<1200;i++)legacy=step(v.s,legacy,.1,50,64,24);assert.deepEqual(long,legacy);
console.log('PASS 15 independent controls, units, idle, 120 s baseline',JSON.stringify(long));
$('load').value='72';$('load').oninput();assert.equal(+$('gpuLoad').value,72);
$('gpuLoad').value='20';$('gpuLoad').oninput();assert(!$('syncLoads').checked);
$('load').value='50';$('load').oninput();assert.equal(+$('gpuLoad').value,20);
$('startLab').onclick();run(5);assert(ctx.telemetry.watts<base.watts);
$('dust').value='40';$('dust').onchange();run(1);assert(ctx.telemetry.airflow<base.airflow);
assert(v.record.events.at(-1).text.includes('滤网堵塞 40%'));
const before=JSON.stringify(v.condition);$('resetLab').onclick();assert.equal(JSON.stringify(v.condition),before);
assert($('syncLoads').checked);run(1);assert.equal(ctx.telemetry.watts,base.watts);
$('startLab').onclick();assert.equal(q.size,0);assert.equal(v.record.events.at(-1).kind,'heat');
const elapsed=v.condition.elapsed;v.condition={...v.condition,cpu:55};$('startLab').onclick();run(1);
assert(v.condition.cpu>54&&v.condition.elapsed>elapsed);run(350);assert.equal(ctx.series.length,100);
$('startLab').onclick();$('rerun').onclick();assert.equal(ctx.series.length,0);assert(v.condition.elapsed>elapsed);
console.log('PASS linked/independent loads, live changes and log, reset, pause, resume and bounded history');
$('pumpSpeed').value='0';$('pumpSpeed').oninput();$('startLab').onclick();
for(let n=0;n<120&&q.size;n++)run(1);
assert.equal(v.condition.trip,'cpu');assert(v.condition.wear.cpu>=50);assert(!ctx.endExperiment);
assert.equal(v.record.events.at(-1).code,'TRIP');assert.equal(ctx.telemetry.watts,0);
$('resetLab').onclick();$('startLab').onclick();assert.equal(q.size,0);assert.equal(v.condition.trip,'cpu');
console.log('PASS pump failure, thermal shutdown, damage and lock preserved after parameter reset');
