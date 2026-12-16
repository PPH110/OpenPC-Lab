// Node 22+, no browser, network, package install or generated fixtures.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const ctx = vm.createContext({console,AbortController,setTimeout,clearTimeout});
ctx.window = ctx.self = ctx;
for (const file of ['vendor/three.js','src/machine.js','src/dynamics.js','src/tower.js']) {
  vm.runInContext(read(file),ctx,{filename:file});
}
const {Dynamics:D,lessons,initial,guard,apply,auto,keys,jobs,body,diagnose,buildTower} =
  vm.runInContext('({Dynamics,lessons,initial,guard,apply,auto,keys,jobs,body,diagnose,buildTower})',ctx);
const T=ctx.THREE, V=T.Vector3;
const phase=s=>Object.fromEntries(keys.map(k=>[k,+!s[k]]));
const closedPhase=phase(initial(true));
const fixed = Object.values(auto);
const near=(v,target,label)=>assert.ok(Math.abs(v-target)<1e-7,`${label}: ${v} vs ${target}`);
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const at=(p,r=.05)=>({k:'probe',lo:p.map(x=>x-r),hi:p.map(x=>x+r)});
function step(s,k,tag){
  const blocked=guard(s,k);
  assert.equal(blocked,'',`${tag} ${s[k]?'-':'+'}${k} ${blocked}`);
  const next=apply(s,k);
  assert.equal(next[k],!s[k],`${tag} missed ${k}`);
  for(const id of keys)if(id!==k&&id!==auto[k])assert.equal(next[id],s[id],`${tag} ${k} moved ${id}`);
  return next;
}
function run(order,closed,tag){
  const before=initial(closed);
  let s=before;
  for(const k of order)s=step(s,k,tag);
  assert.ok(order.every(k=>!s[k]),`${tag} incompletely removed`);
  const rebuild=order.toReversed().filter(k=>!fixed.includes(k));
  for(const k of rebuild)s=step(s,k,tag);
  assert.deepEqual(s,before,`${tag} state mismatch`);
  assert.equal(diagnose(s).code,'OK',`${tag} POST`);
  return order.length+rebuild.length;
}
// Closed-case courses require only the panels which cover the working area.
function withPanels(ids){
  if(ids.includes('glass'))return ids;
  const covers=['glass1','glass2','glass'];
  if(ids.some(k=>/^fan[123]/.test(k)))covers.push('front');
  if(ids.includes('cool'))covers.push('top');
  if(ids.includes('psu')||ids.includes('board'))covers.push('back');
  return [...covers,...ids];
}
assert.equal(keys.length,77);
assert.equal(Object.keys(lessons).length,14);
let legacy=0,closed=0;
for(const [id,order] of Object.entries(lessons)){
  const a=run(order,order.includes('glass'),`${id} legacy`);
  const b=run(withPanels(order),true,`${id} closed`);
  if(id==='all'){assert.equal(a,151);assert.equal(b,151)}
  legacy+=a;closed+=b;
}
for(const [i,[title,missing]] of jobs.entries()){
  let s=initial(true,missing);
  const repair=i===3?['p','v','ssd','flat','ssdFix']:missing;
  const covers=repair.every(k=>k==='v')?[]:withPanels(repair).filter(k=>body.includes(k));
  for(const k of [...covers,...repair,...covers.toReversed()])s=step(s,k,title);
  assert.deepEqual(s,initial(true));assert.equal(diagnose(s).code,'OK');
}
console.log(`PASS 14 legacy and 14 closed-case courses (${legacy} + ${closed} actions), 151-step tower, ${jobs.length} repairs`);

// All operation guards still protect their fasteners and mating surfaces.
for(const [k,missing] of [['g',[]],['stand',[]],['glass',[]],['flat',[]],['ssd',['ssdFix']],['ram2',[]],['fan1',[]],['cool',[]],['lever',[]]]){
  const s=initial(k==='glass',missing),copy={...s};
  assert.ok(guard(s,k),`unguarded ${k}`);assert.throws(()=>apply(s,k));assert.deepEqual({...s},copy);
}
for(const k of ['fan1wire','fan2s1','rad1','psu','board'])assert.ok(guard(initial(true,['glass1','glass2','glass']),k),k);
assert.equal(guard(initial(true),'v'),'');
for(const [k,expected] of [['glass','glass1'],['flat','ssdFix'],['fan1','fan1s1'],['fan4','fan4s1'],['board','mb1']]){
  assert.equal(D.clearance(k,initial(true),true).hit,expected,`${k} must hit ${expected}`);
}
const seeds=[1,7,0x5eed,0xc0ffee,0xdecafbad,0xabe123,0x7821,0xff00];
const orders=new Set();
for(const seed of seeds){
  const rand=rng(seed),order=[];
  let s=initial(true);
  while(order.length<keys.length){
    const choices=keys.filter(k=>s[k]&&!guard(s,k));
    assert.ok(choices.length,`seed ${seed}, blocked after ${order.join(',')}`);
    const k=choices[Math.floor(rand()*choices.length)];
    s=step(s,k,`seed ${seed}`);order.push(k);
  }
  assert.ok(keys.every(k=>!s[k]));orders.add(order.join(','));
  assert.equal(run(order,true,`seed ${seed}`),151);
}
assert.equal(orders.size,seeds.length);
console.log(`PASS ${orders.size} reproducible teardown orders, each rebuilt to initial state and POST OK`);

const wall={k:'wall',lo:[4,-1,-1],hi:[6,1,1]};
const ray=(from,travel)=>D.sweep(from,[1,1,1],travel,[wall]);
assert.equal(ray([0,2,0],[10,0,0]).hit,null); // tangent
assert.equal(ray([0,0,0],[3,0,0]).hit,null); // touches only at destination
assert.equal(ray([0,0,0],[4,0,0]).hit,'wall');
assert.equal(ray([5,0,0],[0,0,0]).limit,0);
near(ray([0,0,0],[10,0,0]).limit,.3,'inward');
near(ray([10,0,0],[-10,0,0]).limit,.3,'outward');
const contact=new V(0,0,4.5),bearing={k:'B',lo:[-1,-1,4],hi:[1,1,7]};
assert.ok(D.project(contact,bearing,1));assert.equal(contact.z,3);assert.ok(!D.project(contact,bearing,1));
assert.equal(D.offset('panel',.4)[1],0);assert.equal(D.offset('panel',.4)[2],14);
assert.equal(D.sweep([22,-109,-73],[6.1,5,7],D.offset('panel',1),[at([22,-113,-53])]).hit,null);
// These obstacles lie in the middle of the real trajectory and miss both end poses.
for(const [k,p] of [['panel',[22,-113,-53]],['lever',[-30,96,-28]],['flat',[-113,-81,-52]],
  ['ram1lock',[19,163,-47]],['ssdFix',[-114,-81,-52]],['fan1s1',[251,186,-55]],['g',[-65,-18,96]]]){
  for(const reverse of [false,true]){
    const result=D.trace(k,[at(p)],reverse);
    assert.equal(result.hit,'probe',`${k} missed interior obstacle`);
    assert.ok(result.limit>0&&result.limit<1,`${k}: bad fraction ${result.limit}`);
    assert.equal(D.trace(k,[at([550,550,550])],reverse).hit,null);
  }
}
// Instantiate the real mount functions with Three object transforms, omitting GPU rendering.
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const pc=new T.Group(), board=group(pc),supply=group(pc),cooler=group(pc), mounts={};
for(const k of ['v','p','a','b','g','l'])mounts[k]=group(pc,...D.anchor(k));
const tower=buildTower({T,pc,board,supply,cooler,mounts,group,box:group,disc:group,fan:group,wire(){},ring(){},batch(){},text(){}});
const rand=rng(0x51a7e),poseCount=256;
for(let n=0;n<poseCount;n++){
  const t=rand(),f={...closedPhase,lever:t,ram1lock:t,flat:t,panel:t,stand:t,pad:1,fan1s1:t,fan4:t};
  tower.update(f);pc.updateMatrixWorld(true);
  const boxes=D.volumes(f);
  assert.ok(boxes.every(b=>b.lo.every((v,j)=>Number.isFinite(v)&&v<b.hi[j])));
  const probes=[['lever',[0,63,0]],['ram1lock',[0,0,22]],['ssd',[-77,0,0]],['panel',[0,0,0]],
    ['pad',[0,0,0]],['fan1s1',[0,0,0]],['fan4',[0,0,0]]];
  for(const [k,local] of probes){
    const p=mounts[k].localToWorld(new V(...local)).toArray();
    assert.ok(boxes.some(b=>b.k===k&&p.every((x,j)=>x>=b.lo[j]&&x<=b.hi[j])),`pose ${n}, ${k} out of bounds`);
    if(k!=='pad')for(const direction of [true,false])assert.equal(D.trace(k==='ssd'?'flat':k,[at(p)],direction).hit,'probe',`pose ${n}: ${k}`);
  }
  near(mounts.lever.position.y,47,'stationary lever pivot');
  near(mounts.ssd.position.x,-40,'stationary SSD pivot');
  assert.notEqual(D.signature(f),D.signature({...f,ssdFix:.5}));
}
console.log(`PASS analytical slab contacts, two-way swept obstacles, ${poseCount} random poses with ${poseCount*7} Three anchor checks`);

// A thin obstruction can lie entirely between two sampled vertices.
let cables=0,before=0,after=0;
function cable(points,boxes,radius,skip=[],mustCross=true){
  const anchors=[points[0].clone(),points.at(-1).clone()],length=points.length;
  const hits=D.crossings(points,boxes,radius,skip).length;
  if(mustCross)assert.ok(hits,`fixture ${cables} missed obstacle`);
  before+=hits;
  assert.equal(D.solve(points,boxes,radius,skip),points);
  assert.ok(points[0].equals(anchors[0])&&points.at(-1).equals(anchors[1]));
  assert.equal(points.length,length);assert.ok(points.every(p=>p.toArray().every(Number.isFinite)));
  const residual=D.crossings(points,boxes,radius,skip);
  after+=residual.length;assert.equal(residual.length,0,`cable ${cables} ${JSON.stringify(residual)}`);cables++;
}
const ribbon=Array.from({length:4},(_,i)=>new V(80*i/3,0,0));
const blade={k:'blade',lo:[39.95,-11,-4],hi:[40.05,11,4]};
assert.ok(ribbon.every(p=>!D.project(p.clone(),blade,1)));
assert.equal(D.crossings(ribbon,[blade],1,['blade']).length,0);
cable(ribbon,[blade],[1.2,.9,1.5]);
for(let i=0;i<128;i++){
  const width=1+rand()*9,side=3+rand()*11,h=3+rand()*10;
  const obstacle={k:'bar',lo:[40-width,-side,-h],hi:[40+width,side,h]};
  const count=8+Math.floor(rand()*21),sag=rand()*2;
  const points=Array.from({length:count},(_,j)=>new V(80*j/(count-1),sag*Math.sin(j*.4),rand()-.5));
  cable(points,[obstacle],i%2?1+rand()*3:[1.5,3.4,1]);
}
// Actual model paths in the case coordinate system. End fittings are intentional.
for(const hose of [0,1])for(const amount of [0,.25,.6,.9]){
  const spec=D.hose(hose),shift=new V(...D.offset('cool',amount));
  const points=new T.CatmullRomCurve3(spec.points.map(p=>new V(...p))).getSpacedPoints(spec.segments);
  for(const p of points)p.add(shift);
  cable(points,D.volumes({...closedPhase,glass:1,cool:amount,pump:1,rad1:1,rad2:1,stud1:1,stud2:1,stud3:1,stud4:1}),spec.radius,['cool'],false);
}
const pinned=[new V(0,0,0),new V(1,0,0),new V(2,0,0)];
D.solve(pinned,[at([0,0,0])],.5);
assert.ok(D.crossings(pinned,[at([0,0,0])],.5).length,'impossible fixed anchor must remain detectable');
console.log(`PASS ${cables} cables and hoses, ${before} crossing segments before / ${after} after, impossible anchor reported`);
