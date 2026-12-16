// The fixed menu is grouped by level, but generated jobs must come from the machine.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=id=>fs.readFileSync(new URL('../src/'+id+'.js',import.meta.url),'utf8');
const slice=(file,start,end)=>{const text=read(file);const a=text.indexOf(start),b=text.indexOf(end,a);assert(a>=0&&b>a);return text.slice(a,b)};
const files=['machine','dynamics','diagnostics'].map(read);
files.push(slice('ui','function serviceParts',"$('manual').insertAdjacentHTML"),slice('lab','const stateIDs=',"$('history').insertAdjacentHTML"));
files.push(`
let mode=1,course='gpu',session,ticket=0,showTags=true;const sessions=new Map();
const keyOf=a=>a.slice().sort().join(',');
const templates=new Set(jobs.map(j=>keyOf(j[1])));
// Exercise the same migration path as loading an exported file, including the active mode.
function select(i){mode=i;session=sessions.get(practiceID(mode,course,ticket));assert(session)}
const clone=v=>JSON.parse(JSON.stringify(v));
const decode=v=>decodeSave(JSON.stringify(v));
assert.equal(randomSlot,6);assert.equal(isRepair(),false);assert.equal(activeJob(),null);
const free=fresh();assert.deepEqual(free.s,initial(true));
free.s=apply(free.s,'v');free.log.push('探索进度');sessions.set('free',free);
for(const level of [1,2,3])assert.equal(legacyTicketAt(level),null);
mode=2;for(ticket=0;ticket<randomSlot;ticket++)sessions.set('job'+ticket,fresh());
assert.equal(ticket,randomSlot);assert(isRepair());
const seen=new Set();
for(const level of [1,2,3]){
 assert.equal(ticketsAt(level).length,2);
 for(let seed=1;seed<=300;seed++){
  challengeLevel=level;challengeSeed=seed;assert.equal(ticketLevel(),level);
  const [,missing]=activeJob(),count=new Set(missing.map(owner)).size;
  assert.deepEqual(missing,LabRecord.generate(seed,level)[1]);
  assert(count>=[0,2,3,5][level]&&count<=[0,2,4,6][level]);
  assert(!templates.has(keyOf(missing)));seen.add(keyOf(missing));
  assert(missing.some(k=>['clip','tilt','screw'].includes(catalog[k].kind)));
  session=fresh();let s=session.s;assert.deepEqual(keys.filter(k=>!s[k]).sort(),missing.slice().sort());
  assert.notEqual(diagnose(s).code,'OK');
  for(const k of body)s=apply(s,k);
  for(const k of [...missing].reverse())s=apply(s,k);
  for(const k of [...body].reverse())s=apply(s,k);
  assert.equal(diagnose(s).code,'OK');assert(keys.every(k=>s[k]));
 }
}
assert.throws(()=>LabRecord.generate(122,5));
console.log('PASS 900 repairable graded jobs, distinct sets',seen.size,'no fixed templates');
challengeLevel=3;challengeSeed=23512;sessions.set('job6',fresh());
const v3={...JSON.parse(snapshot()),version:3,freeLevel:2,mode:1,freeSeeds:{1:1,2:23512,3:4294967295}};
delete v3.legacySeeds;
for(const n of [1,2,3]){
 const seed=v3.freeSeeds[n],v=fresh();v.s=initial(true,LabRecord.generate(seed,n)[1]);
 v.past.push({s:v.s,group:v.group,out:false,result:'',condition:LabRecord.empty()});
 v.s=apply(v.s,'glass1');v.condition.cpu+=n;v.log=['旧进度 '+n];
 LabRecord.record(v,'note','旧题 '+n);v3.list.push(['free'+n,v]);
}
const saved=decode(v3);assert.equal(saved.version,4);assert.equal(saved.mode,2);assert.equal(saved.ticket,8);
assert.equal(saved.map.size,11);assert.deepEqual(saved.legacySeeds,v3.freeSeeds);
assert.equal(legacyTicketAt(2),null,'validation must not modify live exercises');
restore(saved);assert.equal(session,sessions.get('job8'));
assert.deepEqual(jobSpec(6),LabRecord.generate(23512,3));assert.deepEqual(sessions.get('free').s,free.s);
for(let i=0;i<=6;i++){
 const previous=v3.list.find(([id])=>id==='job'+i)[1];
 assert.deepEqual(sessions.get('job'+i).s,previous.s);
 assert.equal(sessions.get('job'+i).record.runId,previous.record.runId);
}
for(const n of [1,2,3]){
 ticket=legacyTicketAt(n);assert.equal(ticket,6+n);assert.equal(ticketLevel(),n);select(2);
 const title='自由检修 · '+levelNames[n]+' · '+v3.freeSeeds[n];
 const previous=v3.list.find(([id])=>id==='free'+n)[1];
 assert.deepEqual(activeJob(),[title,LabRecord.generate(v3.freeSeeds[n],n)[1]]);
 assert.deepEqual(fresh().s,previous.past[0].s);assert.deepEqual(session.s,previous.s);
 assert.deepEqual(session.record,previous.record);assert.deepEqual(session.past,previous.past);
 assert.deepEqual(session.condition,previous.condition);assert.deepEqual(session.log,previous.log);
}
const roundTrip=JSON.parse(snapshot());assert.equal(roundTrip.ticket,9);assert.equal(roundTrip.version,4);
assert(!('freeSeeds' in roundTrip||'freeLevel' in roundTrip));
assert(!roundTrip.list.some(([id])=>['free1','free2','free3'].includes(id)));
restore(decode(roundTrip));assert.equal(ticketLevel(),3);assert.equal(legacyTicketAt(3),ticket);
select(1);assert(!isRepair());assert.equal(activeJob(),null);assert.deepEqual(session.s,free.s);
assert.deepEqual(fresh().s,initial(true));assert.equal(decodeSave(snapshot()).mode,1);
const partial=clone(v3);partial.freeSeeds={2:23512};partial.list=partial.list.filter(([id])=>id==='free2');
restore(decode(partial));assert.equal(legacyTicketAt(2),8);assert.equal(legacyTicketAt(1),null);
assert.equal(legacyTicketAt(3),null);assert.equal(jobSpec(9),undefined);
const ordinary=decode({...v3,freeLevel:0});assert.equal(ordinary.mode,1);assert.equal(ordinary.ticket,6);
const random=decode({...v3,mode:2});assert.equal(random.mode,2);assert.equal(random.ticket,6);
for(const bad of [
 {...v3,freeSeeds:{}},{...v3,freeLevel:4},{...v3,freeSeeds:{...v3.freeSeeds,1:0}},
 {...v3,list:[...v3.list,['job8',free]]},{...partial,freeLevel:1},
 {...roundTrip,legacySeeds:{}},{...roundTrip,ticket:10},{...roundTrip,list:roundTrip.list.slice(0,-1)},
 {...roundTrip,list:[...roundTrip.list,['free2',free]]},{...roundTrip,list:[...roundTrip.list,['job6',free]]}
])assert.throws(()=>decode(bad));
const legacy={version:2,course,mode:2,ticket:6,showTags:true,challengeSeed:23512,list:[['job6',fresh()]]};
legacy.list[0][1].s=initial(true,LabRecord.generate(23512,0)[1]);restore(decode(legacy));
assert.equal(challengeLevel,0);assert.deepEqual(activeJob(),LabRecord.generate(23512,0));
assert.deepEqual(session.s,legacy.list[0][1].s);assert.equal(legacyTicketAt(2),null);
const oldest={version:1,course,mode:1,ticket:0,showTags:true,list:[['free',fresh()]]};
oldest.list[0][1].s=initial(false);restore(decode(oldest));assert(!isRepair());assert.deepEqual(session.s,initial(true));
console.log('PASS v1-v4 saves, migrated titles and seeds, undo, active choice, partial archives and slot isolation');
`);
vm.runInNewContext(files.join('\n'),{assert,console},{filename:'levels-suite.js'});
