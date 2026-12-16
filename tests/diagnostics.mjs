import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const section=(file,a,b)=>{const src=source(file),begin=src.indexOf(a),end=src.indexOf(b,begin);assert(begin>=0&&end>begin);return src.slice(begin,end)};
const code=['machine','dynamics','diagnostics'].map(source).concat([
 section('lab','function thermalStep','const stage='),
 section('ui','function serviceParts',"$('manual').insertAdjacentHTML"),
 section('ui','function nextPart','function test()'),
 section('lab','const stateIDs=',"$('history').insertAdjacentHTML"),
 `let mode=0,ticket=0,session,showTags=true,course='gpu';const sessions=new Map();const say=()=>{},$=()=>({scrollTop:0});
 for(course of Object.keys(lessons)){
  session=fresh();let k,steps=0;assert(body.every(p=>session.s[p]));
  while(k=nextPart()){
   assert.equal(guard(session.s,k),'',course+' '+k+' '+guard(session.s,k));act(k);assert(++steps<=160);
  }
  assert(restored()&&session.out&&diagnose(session.s,session.condition).code==='OK',course);if(course==='all')assert.equal(steps,151);
 }
 console.log('PASS 14 lessons closed case to closed case');
 mode=2;ticket=randomSlot;const unique=new Set();
 for(let n=1;n<=300;n++){
  challengeSeed=(n*2654435761)>>>0;const job=jobSpec();assert.deepEqual(job,LabRecord.generate(challengeSeed));unique.add(job[1].slice().sort().join('/'));
  session=fresh();const v=session,first=diagnose(v.s,v.condition);assert.notEqual(first.code,'OK');
  LabRecord.record(v,'test',first.text,'',{code:first.code});
  for(const p of body)if(v.s[p])v.s=apply(v.s,p);
  for(const target of job[1]){
   const e=LabRecord.record(v,'measure',LabRecord.read(v,'check',target),target);
   LabRecord.record(v,'hypothesis','test hypothesis',target,{ref:e.id});
  }
  const todo=job[1].slice();while(todo.length){const i=todo.findIndex(k=>!guard(v.s,k));assert(i>=0,JSON.stringify(job));act(todo.splice(i,1)[0]);}
  v.result=diagnose(v.s,v.condition).text;assert.equal(LabRecord.score(v,job).points,100);
 }
  assert(unique.size>160);console.log('PASS 300 reproducible jobs, distinct combinations',unique.size);
  sessions.set('job'+ticket,session);const loaded=decodeSave(snapshot());assert.equal(loaded.challengeSeed,challengeSeed);assert.deepEqual(loaded.map.get('job'+ticket).record,session.record);
  {
   const oldTicket=ticket,oldSession=session,oldArchive=repairArchive;
   ticket=0;session=fresh();const v=session,job=jobs[ticket];
   let e=LabRecord.record(v,'measure',LabRecord.read(v,'check','g'),'g',{tool:'check'});
   LabRecord.record(v,'hypothesis','根据无关读数判断辅助供电异常','p',{ref:e.id});
   e=LabRecord.record(v,'note','我觉得这次应该检查辅助供电','');
   LabRecord.record(v,'hypothesis','根据泛化观察判断辅助供电异常','p',{ref:e.id});
   e=LabRecord.record(v,'measure',LabRecord.read(v,'meter'),'p',{tool:'meter'});
   LabRecord.record(v,'hypothesis','只凭电源表猜测显卡供电','p',{ref:e.id});
   assert.equal(LabRecord.score(v,job).found,0,'unrelated check, note, and voltage reading cannot support VGA fault');

   session=fresh();const long=session,first=LabRecord.record(long,'test','VGA 自检失败','',{code:'VGA'});
   LabRecord.record(long,'hypothesis','根据 VGA 自检失败怀疑辅助供电','p',{ref:first.id});
   for(let i=0;i<181;i++)LabRecord.record(long,'note','较晚的非证据记录 '+i);
   for(const k of ['glass1','glass2','glass'])long.s=apply(long.s,k);
   long.s=apply(long.s,'p');LabRecord.record(long,'action','接上辅助供电','p',{on:true});
   long.result=diagnose(long.s,long.condition).text;
   const expected=LabRecord.score(long,job);assert.equal(expected.points,100);assert.equal(expected.checks,true);assert.deepEqual(expected.supported,['p']);
   assert(!long.record.events.some(x=>x.id===first.id),'early check should leave the 180-event timeline');
   LabRecord.archive(long,job,expected);sessions.set('job'+ticket,long);
   const roundTrip=decodeSave(snapshot()),saved=roundTrip.map.get('job'+ticket);
   assert.equal(LabRecord.score(saved,job).points,100,'bounded summary preserves full score after save/import');
   assert.deepEqual(saved.record.summary.proofs.p.evidence,'VGA 自检失败','bounded summary retains a compact evidence explanation');
   assert(LabRecord.sameRun(saved.record,repairArchive[0].record),'current archived session must be recognized as the same run');
   const otherRun=LabRecord.decode(long.record);otherRun.runId=LabRecord.newRunId();
   assert(!LabRecord.sameRun(saved.record,otherRun),'different valid run identifiers must distinguish otherwise identical records');
   const legacy=JSON.parse(snapshot());
   const current=legacy.list.find(([id])=>id==='job0')[1].record;
   for(const rec of [current,legacy.repairArchive[0].record]){delete rec.runId;delete rec.summary}
   const migrated=decodeSave(JSON.stringify(legacy));
   assert.equal(migrated.map.get('job0').record.runId,migrated.repairArchive[0].record.runId,'same legacy attempt');
   legacy.repairArchive[0].record.events.at(-1).text='different repair';
   const distinct=decodeSave(JSON.stringify(legacy));
   assert.notEqual(distinct.map.get('job0').record.runId,distinct.repairArchive[0].record.runId,'distinct legacy attempts');
   assert.throws(()=>LabRecord.decode({...long.record,summary:{...long.record.summary,claims:{p:999999}}}),'reject invalid score summary');
   const legacyTitle='自由检修 · 进阶 · 12345';
   const prior=JSON.parse(snapshot());prior.version=3;prior.mode=1;prior.freeLevel=2;prior.freeSeeds={2:12345};
   delete prior.legacySeeds;
   const previous=fresh(),legacyJob=LabRecord.generate(12345,2);
   previous.s=initial(true,legacyJob[1]);
   const firstFault=diagnose(previous.s,previous.condition);
   LabRecord.record(previous,'test',firstFault.text,'',{code:firstFault.code});
   for(const target of legacyJob[1]){
    const e=LabRecord.record(previous,'measure',LabRecord.read(previous,'check',target),target,{tool:'check'});
    LabRecord.record(previous,'hypothesis','定位到异常部件',target,{ref:e.id});
   }
   for(const id of body)previous.s=apply(previous.s,id);
   for(const k of [...legacyJob[1]].reverse()){previous.s=apply(previous.s,k);LabRecord.record(previous,'action','装回',k,{on:true})}
   previous.result=diagnose(previous.s,previous.condition).text;previous.record.closed=true;
   assert.equal(LabRecord.score(previous,legacyJob).points,100);
   const oldRecord=LabRecord.decode(previous.record);delete oldRecord.runId;delete previous.record.runId;
   prior.list.push(['free2',previous]);
   prior.repairArchive.unshift({title:legacyTitle,record:oldRecord,points:100,targets:legacyJob[1]});
   const repaired=decodeSave(JSON.stringify(prior)),resumed=repaired.map.get('job8');
   assert.equal(jobSpec(8,repaired)[0],legacyTitle);assert.equal(repaired.ticket,8);
   assert.equal(repaired.repairArchive[0].record.runId,resumed.record.runId);
   assert.equal(LabRecord.score(resumed,jobSpec(8,repaired)).points,100);
   assert.deepEqual(repaired.map.get('job0').record,long.record);
   console.log('PASS migrated completed repair keeps its own evidence summary, title, score and archive identity');

   const heat=fresh();heat.s.cool=false;heat.condition.wear.cool=100;
   const thermal={cpu:80,gpu:30,air:30,tripped:false,rpm:400,airflow:20,watts:100,fault:'OK'};
   LabRecord.updateHeat(heat,thermal,1);
   assert.equal(thermal.tripped,false,'a failed part that is not installed must not stop the system');
   heat.s.cool=true;heat.condition.wear.cool=100;
   const failed={cpu:80,gpu:30,air:30,tripped:false,rpm:400,airflow:20,watts:100,fault:'OK'};
   LabRecord.updateHeat(heat,failed,1);
   assert.equal(failed.fault,'DAMAGE');assert.equal(failed.tripped,true);assert.equal(failed.rpm+failed.airflow+failed.watts,0);
   const tripped={cpu:100,gpu:30,air:30,tripped:true,rpm:0,airflow:0,watts:0,fault:'THERMAL'};
   LabRecord.updateHeat(heat,tripped,1);assert.equal(tripped.fault,'THERMAL','thermal trip stays higher priority than wear latch');
   repairArchive=oldArchive;ticket=oldTicket;session=oldSession;sessions.set('job'+ticket,session);
  }
  console.log('PASS unrelated evidence rejection, bounded scoring summaries, archive round-trip and installed-part heat latch');
  const v=session;v.s=apply(v.s,'pump');let r={cpu:24,gpu:24,air:24,tripped:false};
 for(let n=0;n<150&&!r.tripped;n++){r=thermalStep(v.s,r,.1,100,10,35);LabRecord.updateHeat(v,r,.1)}
 assert.equal(diagnose(v.s,v.condition).code,'TRIP');assert(!LabRecord.cooldown(v).ok);
 assert.deepEqual(decodeSave(snapshot()).map.get('job'+ticket).condition,v.condition);
  v.s=apply(v.s,'pump');const elapsed=v.condition.elapsed,wear=v.condition.wear.cpu;
  assert(LabRecord.cooldown(v).ok);assert.equal(v.condition.elapsed,elapsed+90);assert.equal(v.condition.trip,'');
  assert.equal(v.condition.wear.cpu,wear);assert(wear>=50&&v.condition.cpu<25);
 LabRecord.stress(v,'cpu',50,'test');assert.equal(diagnose(v.s,v.condition).code,'DAMAGE');
  const installed=JSON.stringify(v.s),temp=v.condition.cpu;v.condition.trip='cpu';
  assert(LabRecord.replace(v,'cpu').ok);assert.equal(v.condition.wear.cpu,0);assert.equal(v.condition.cpu,temp);
  assert.equal(JSON.stringify(v.s),installed);assert.equal(diagnose(v.s,v.condition).code,'TRIP');
  assert(LabRecord.cooldown(v).ok);assert.equal(diagnose(v.s,v.condition).code,'OK');
  assert(!LabRecord.replace(v,'cpu').ok);assert(!LabRecord.cooldown(v).ok);
 assert.throws(()=>LabRecord.condition({...v.condition,wear:{cpu:-1}}));assert.throws(()=>LabRecord.generate(0));
 assert.throws(()=>LabRecord.decode({...v.record,events:[{kind:'note',id:10000000,key:'',text:'x'}]}));
 console.log('PASS heat, fault latch, cooldown, virtual damage, replacement, history and save validation');`
]);
vm.runInNewContext(code.join('\n'),{assert,console},{filename:'diagnostic-suite.js',timeout:30000});
