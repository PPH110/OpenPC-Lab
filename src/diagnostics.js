// Session-local experiments. All thresholds, workloads and symptoms describe OPL-01 only.
const LabRecord=(()=>{
  const pools=[['panel'],['atx'],['eps'],['pump'],['ram1lock'],['ram2lock'],['p'],['v'],['ssdFix','flat','ssd'],...fans.map(k=>[k+'wire'])];
  const kinds=['action','blocked','test','measure','note','hypothesis','hint','undo','heat','damage','replace','cool','access'];
  const empty=()=>({cpu:24,gpu:24,air:24,trip:'',wear:{},elapsed:0});
  let runSequence=0;
  const newRunId=()=>Date.now().toString(36)+'-'+(++runSequence).toString(36)+'-'+Math.random().toString(36).slice(2,10);
  const newSummary=()=>({actionBeforeEvidence:false,actionAfterEvidence:false,failedCheck:false,fixes:{},claims:{},proofs:{},hypotheses:[]});
  const newRecord=()=>({events:[],serial:0,tests:0,hints:0,blocks:0,moves:0,first:0,closed:false,runId:newRunId(),summary:newSummary()});
  function codeTargets(code,text='',s=null){
   if(code==='POWER')return ['panel','atx'].filter(k=>!s||!s[k]);
   if(code==='CPU')return ['eps'].filter(k=>!s||!s[k]);
   if(code==='THERMAL')return ['pump'].filter(k=>!s||!s[k]);
   if(code==='DRAM')return dimms.flatMap(k=>[k,k+'lock']).filter(k=>!s||!s[k]);
   if(code==='DIMM')return dimms.map(k=>k+'lock').filter(k=>!s||!s[k]);
   if(code==='VGA')return ['p','g','l'].filter(k=>!s||!s[k]);
   if(code==='VIDEO')return ['v'].filter(k=>!s||!s[k]);
   if(code==='BOOT')return ['ssdFix','flat','ssd'].filter(k=>!s||!s[k]);
   if(code==='FAN')return fans.filter(k=>!s||!s[k]||!s[k+'wire']).map(k=>k+'wire');
   if(code==='MECH')return s?keys.filter(k=>catalog[k].kind==='screw'&&!s[k]&&s[catalog[k].base[0]]):keys.filter(k=>catalog[k].kind==='screw'&&text.includes(labels[k]));
   return [];
  }
  function evidenceTargets(e){
   if(Array.isArray(e.signals))return e.signals;
   if(e.kind==='measure'&&e.key&&(e.text.includes('未就位')||/健康度\s+0(?:\.0)?%/.test(e.text)))return [e.key];
   return [];
  }
  function signals(v,tool,key=''){
   const s=v.s,c=v.condition;
   if(tool==='check')return key&&(!s[key]||(c.wear[key]||0)>=100)?[key]:[];
   if(tool==='memory')return dimms.filter(k=>s[k]&&!s[k+'lock']).map(k=>k+'lock');
   if(tool==='fan')return fans.filter(k=>s[k]&&!s[k+'wire']).map(k=>k+'wire');
   if(tool==='thermal')return !s.pump?['pump']:[];
   if(tool==='post'){const r=inspect(s,c);return codeTargets(r.code,r.text,s)}
   if(tool==='meter'){
    const r=inspect(s,c);return r.code==='POWER'?codeTargets('POWER',r.text,s):[];
   }
   return [];
  }
  function updateSummary(r,e){
   const sum=r.summary;
   if(e.kind==='test'&&e.code&&e.code!=='OK')sum.failedCheck=true;
   if(e.kind==='action'){
    if(r.first)sum.actionAfterEvidence=true;else sum.actionBeforeEvidence=true;
    if(e.on&&e.key&&!sum.fixes[e.key])sum.fixes[e.key]=e.id;
   }
   if(e.kind==='hypothesis'){
    if(e.key&&!sum.hypotheses.includes(e.key))sum.hypotheses.push(e.key);
    const source=r.events.find(x=>x.id===e.ref);
    if(source&&source.id<e.id&&e.key&&evidenceTargets(source).includes(e.key)&&!sum.fixes[e.key]&&!sum.claims[e.key]){
     sum.claims[e.key]=e.id;sum.proofs[e.key]={id:e.id,ref:source.id,evidence:source.text.slice(0,180),hypothesis:e.text.slice(0,180)};
    }
   }
  }
  function hydrateSummary(r,raw){
   if(raw===undefined){
    const sum=newSummary();r.summary=sum;
    for(const e of r.events)updateSummary(r,e);
    return;
   }
   if(!raw||typeof raw!=='object'||Array.isArray(raw)||typeof raw.actionBeforeEvidence!=='boolean'||typeof raw.actionAfterEvidence!=='boolean'||typeof raw.failedCheck!=='boolean'||!raw.fixes||Array.isArray(raw.fixes)||!raw.claims||Array.isArray(raw.claims)||!raw.proofs||Array.isArray(raw.proofs)||!Array.isArray(raw.hypotheses)||raw.hypotheses.length>keys.length)throw Error('诊断摘要无效');
   const map=value=>{const out={};for(const [k,id] of Object.entries(value)){if(!Object.hasOwn(catalog,k)||!Number.isSafeInteger(id)||id<1||id>r.serial)throw Error('诊断摘要无效');out[k]=id}return out};
   const hypotheses=[...new Set(raw.hypotheses)];if(hypotheses.length!==raw.hypotheses.length||hypotheses.some(k=>!Object.hasOwn(catalog,k)))throw Error('诊断摘要无效');
   const claims=map(raw.claims),proofs={};
   for(const [k,p] of Object.entries(raw.proofs)){
    if(!Object.hasOwn(claims,k)||!p||typeof p!=='object'||p.id!==claims[k]||!Number.isSafeInteger(p.ref)||p.ref<1||p.ref>=p.id||typeof p.evidence!=='string'||p.evidence.length>180||typeof p.hypothesis!=='string'||p.hypothesis.length>180)throw Error('诊断摘要无效');
    const hypothesis=r.events.find(e=>e.id===p.id),evidence=r.events.find(e=>e.id===p.ref);
    if(hypothesis&&(hypothesis.kind!=='hypothesis'||hypothesis.key!==k||hypothesis.ref!==p.ref)||evidence&&(!evidenceTargets(evidence).includes(k)||evidence.text.slice(0,180)!==p.evidence))throw Error('诊断摘要无效');
    proofs[k]={id:p.id,ref:p.ref,evidence:p.evidence,hypothesis:p.hypothesis};
   }
   if(Object.keys(claims).some(k=>!proofs[k]))throw Error('诊断摘要无效');
   r.summary={actionBeforeEvidence:raw.actionBeforeEvidence,actionAfterEvidence:raw.actionAfterEvidence,failedCheck:raw.failedCheck,fixes:map(raw.fixes),claims,proofs,hypotheses};
  }
 // One independent fault per hardware group, with at least one mechanical fault.
 // A two-state SSD mistake denotes a raised tail with its screw removed.
 const groups=[
  [['l'],['p'],['v'],['a'],['b']],
  [['ram1lock'],['ram2lock']],
  [['ssdFix'],['ssdFix','flat']],
  [['pump'],['stud1'],['stud3'],['rad1'],['rad2']],
  [['panel'],['atx'],['eps'],['mb1'],['mb4']],
  ...fans.map(k=>[[k+'wire'],[k+'s1'],[k+'s3']])
 ];
 function generate(seed,level=2){
  if(level===0)return legacyJob(seed);
  if(!Number.isInteger(seed)||seed<1||seed>4294967295)throw Error('请输入 1 到 4294967295 的整数编号。');
  if(![1,2,3].includes(level))throw Error('请选择检修难度。');
  let x=seed^Math.imul(level,0x9e3779b9);
  function pick(n){
   x=(x+0x6d2b79f5)|0;let t=Math.imul(x^(x>>>15),1|x);
   t^=t+Math.imul(t^(t>>>7),61|t);return Math.floor(((t^(t>>>14))>>>0)*n/4294967296);
  }
  const count=level===1?2:level===2?3+pick(2):5+pick(2);
  const choices=groups.slice(),missing=[];
  for(let i=0;i<count;i++){
   // Start with a latch, fixing or unseated drive. Other groups may also be unplugged.
   const options=choices.splice(pick(i?choices.length:5),1)[0];
   const physical=options.filter(a=>catalog[a[0]].kind!=='wire');
   const wires=options.filter(a=>catalog[a[0]].kind==='wire');
   const variants=i&&wires.length&&pick(4)!==0?wires:physical;
   missing.push(...variants[pick(variants.length)]);
  }
  return ['随机检修 · '+levelNames[level]+' · '+seed,missing];
 }
 // Preserve 0.9 seed-to-target mapping for an already started random case.
 function legacyJob(seed){
  if(!Number.isInteger(seed)||seed<1||seed>4294967295)throw Error('请输入 1 到 4294967295 的整数种子。');
  let x=seed;
  function next(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor((x/4294967296)*n)}
  const choices=pools.slice(),missing=[];
  const count=2+next(3);
  for(let i=0;i<count;i++)missing.push(...choices.splice(next(choices.length),1)[0]);
  return ['随机检修 · '+seed,missing];
 }
  function record(v,kind,text,key='',extra={}){
   const r=v.record;
   if(kind==='test')r.tests++;
   if(kind==='hint')r.hints++;
   if(kind==='blocked')r.blocks++;
   if(kind==='action')r.moves++;
   if(kind==='measure'||kind==='test'||kind==='heat')r.first ||= r.serial+1;
   const safe={};if(Number.isInteger(extra.ref)&&extra.ref>0)safe.ref=extra.ref;
   if(typeof extra.code==='string'&&/^[A-Z]{2,12}$/.test(extra.code))safe.code=extra.code;
   if(typeof extra.on==='boolean')safe.on=extra.on;
   if(typeof extra.tool==='string'&&['post','meter','thermal','memory','fan','check'].includes(extra.tool))safe.tool=extra.tool;
    const supplied=Array.isArray(extra.signals)?extra.signals:kind==='measure'&&extra.tool?signals(v,extra.tool,key):(kind==='test'||kind==='heat')&&extra.code&&extra.code!=='OK'?codeTargets(extra.code,text,v.s):null;
   if(supplied)safe.signals=[...new Set(supplied.filter(k=>Object.hasOwn(catalog,k)))].slice(0,keys.length);
   const e={id:++r.serial,kind,text:text.slice(0,650),key,...safe};
   updateSummary(r,e);r.events.push(e);if(r.events.length>180)r.events.shift();return e;
 }
 function inspect(s,c,resistance=.009,capture=false){
  const r=startup(s,{initialCPU:c.cpu,initialGPU:c.gpu,resistance,capture});
  if(r.code==='MECH')return r;
  const blocked=(code,text,hint)=>({code,text,hint,trace:[],peak:0,minVoltage:0,...(capture?{samples:[]}:{})});
  if(c.trip)return blocked('TRIP','温度保护锁定 · 等待冷却','查看运行记录和冷却状态。排除散热问题后模拟冷却。');
  const damaged=Object.keys(c.wear).find(k=>c.wear[k]>=100&&s[k]);
  if(damaged)return blocked('DAMAGE','虚拟部件自检异常 · 启动中断','请在诊断台检查各组健康度，在虚拟环境更换异常部件。');
  return r;
 }
 // A failure latch and accumulated stress are separate. A cooldown never repairs a part.
 function stress(v,k,amount,cause){
  if(!Object.hasOwn(catalog,k)||!Number.isFinite(amount)||amount<=0)throw Error('损伤参数不正确');
  const c=v.condition,old=c.wear[k]||0;
  c.wear[k]=Math.min(100,old+amount);v.result='';
  record(v,'damage',`${cause} → ${labels[k]}损伤 ${old.toFixed(1)}% → ${c.wear[k].toFixed(1)}%`+(c.wear[k]===100?' · 虚拟失效':''),k);
 }
  function updateHeat(v,t,seconds){
   const c=v.condition;
   c.cpu=t.cpu;c.gpu=t.gpu;c.air=t.air;c.elapsed+=seconds;v.result='';
  for(const [key,temp,threshold,rate] of [['cpu',t.cpu,76,.28],['cool',t.cpu,72,.24],['g',t.gpu,79,.3]]){
   if(temp<=threshold||!v.s[key])continue;const old=c.wear[key]||0,next=Math.min(100,old+(temp-threshold)*seconds*rate);
   c.wear[key]=next;if(Math.floor(next/10)>Math.floor(old/10))record(v,'damage',`${labels[key]}模拟热应力 · 损伤 ${next.toFixed(1)}%`,key);
  }
   const thermalTrip=!!t.tripped;
   if(thermalTrip&&!c.trip){c.trip=t.cpu>=98?'cpu':'g';stress(v,c.trip,50,'触发过热保护')}
   const failed=Object.entries(c.wear).find(([key,n])=>n>=100&&v.s[key]);
   if(failed&&!thermalTrip&&!c.trip){t.fault='DAMAGE';t.tripped=true;t.rpm=0;t.airflow=0;t.watts=0}
 }
 function cooldown(v){
  const c=v.condition;if(!c.trip&&Math.max(c.cpu,c.gpu)<25)return {ok:false,text:'当前已冷却。'};
  if(!v.s.cool||!v.s.pump||!v.s.paste)return {ok:false,text:'请先恢复冷头、泵供电和导热界面。'};
  const room=24,restore=(t,tau)=>room+(t-room)*Math.exp(-90/tau);
  c.cpu=restore(c.cpu,v.s.cool&&v.s.pump&&v.s.paste?7:55);
  c.gpu=restore(c.gpu,v.s.g?11:70);c.air=restore(c.air,18);c.elapsed+=90;c.trip='';v.result='';v.record.closed=false;
  record(v,'cool',`虚拟冷却 90 秒 · CPU ${c.cpu.toFixed(1)} °C · GPU ${c.gpu.toFixed(1)} °C · 原有健康度损耗保留`);
  return {ok:true,text:'虚拟冷却完成。部件损伤不会自行修复。'};
 }
  function replace(v,k){
  const c=v.condition;
  if(!Object.hasOwn(catalog,k)||!v.s[k])return {ok:false,text:'需在虚拟维修台选中已安装的部件。'};
  if(!(c.wear[k]>0||c.trip===k))return {ok:false,text:'该虚拟部件没有累计损伤。'};
  const before=c.wear[k]||0;c.wear[k]=0;v.result='';v.record.closed=false;
  record(v,'replace',`虚拟更换 ${labels[k]} · 健康度 ${(100-before).toFixed(1)}% → 100%`,k);
  return {ok:true,text:'已更换虚拟部件；重新模拟试机以复核。'};
 }
 function read(v,tool,key){
  const s=v.s,c=v.condition,r=inspect(s,c),samp=r.trace.at(-1);
  switch(tool){
   case 'post':return r.text+' · '+(r.trace.map(a=>a.stage).join(' → ')||'未进入启动阶段');
   case 'meter':return samp?`负载采样 ${samp.voltage.toFixed(2)} V · 最低 ${r.minVoltage.toFixed(2)} V · 峰值 ${r.peak.toFixed(0)} W`:'未上电，暂无供电采样';
   case 'thermal':return `CPU ${c.cpu.toFixed(1)} °C · GPU ${c.gpu.toFixed(1)} °C · 箱内 ${c.air.toFixed(1)} °C · 泵 ${s.cool&&s.pump?'已接入':'未接入'} · 保护${c.trip?'锁定':'未触发'}`;
   case 'memory':return dimms.map((k,i)=>(i?'B2':'A2')+' '+(s[k]&&s[k+'lock']?'16 GB':'未就位')).join(' · ');
   case 'fan':return fans.map((k,i)=>fanNames[i]+(s[k]&&s[k+'wire']?'在线':'离线')).join(' / ');
   case 'check':return labels[key]+' · '+(s[key]?'就位':'未就位')+' · 健康度 '+(100-(c.wear[key]||0)).toFixed(1)+'%';
   default:throw Error('未知仪器');
  }
 }
  function score(v,job){
   const r=v.record,events=r.events,sum=r.summary||newSummary();
   const pass=!!v.result&&inspect(v.s,v.condition).code==='OK';
   const supported=job[1].filter(k=>Number.isInteger(sum.claims[k])&&sum.claims[k]<(sum.fixes[k]||Infinity));
   const missed=job[1].filter(k=>!supported.includes(k)),found=supported.length;
   const before=!!r.first&&sum.actionAfterEvidence&&!sum.actionBeforeEvidence;
    const checks=sum.failedCheck||events.some(e=>e.kind==='test'&&e.code&&e.code!=='OK');
   const process=(before?15:0)+(checks?5:0)+Math.round(30*found/job[1].length);
   const incorrect=sum.hypotheses.filter(k=>!job[1].includes(k)).length;
   const cost=Math.min(30,r.hints*3+r.blocks*2+Math.max(0,r.moves-job[1].length-3)+incorrect*2);
    return {pass,found,total:job[1].length,supported,missed,before,checks,process,cost,points:Math.max(0,(pass?50:0)+process-cost)};
 }
 // Only retain known fields. Never render imported notes as markup.
 function condition(raw){
  if(raw===undefined)return empty();
  const {cpu,gpu,air,trip,wear,elapsed}=raw;
  if(![cpu,gpu,air].every(t=>Number.isFinite(t)&&t>=0&&t<=250)||!Number.isFinite(elapsed)||elapsed<0||!['','cpu','g'].includes(trip)||!wear||Array.isArray(wear)||typeof wear!=='object')throw Error('运行状态无效');
  const clean={};for(const [k,n] of Object.entries(wear)){
   if(!Object.hasOwn(catalog,k)||!Number.isFinite(n)||n<0||n>100)throw Error('健康度无效');clean[k]=n;
  }
  return {cpu,gpu,air,trip,wear:clean,elapsed};
 }
 function decode(raw){
  if(raw===undefined)return newRecord();const r=newRecord();
  for(const k of ['serial','tests','hints','blocks','moves','first']){
   if(!Number.isSafeInteger(raw[k])||raw[k]<0||raw[k]>1e8)throw Error('诊断计数无效');r[k]=raw[k];
  }
  if(!Array.isArray(raw.events)||raw.events.length>180)throw Error('诊断记录过长');
   let prev=0;
   r.events=raw.events.map(e=>{
   if(!Number.isInteger(e.id)||e.id<=prev||e.id>r.serial||!kinds.includes(e.kind)||typeof e.text!=='string'||e.text.length>650||typeof e.key!=='string'||(e.key&&!Object.hasOwn(catalog,e.key)))throw Error('诊断记录无效');
   prev=e.id;const out={id:e.id,kind:e.kind,text:e.text,key:e.key};
    if(typeof e.on==='boolean')out.on=e.on;
    if(Number.isInteger(e.ref)&&e.ref>0&&e.ref<e.id)out.ref=e.ref;
    if(typeof e.code==='string'&&/^[A-Z]{2,12}$/.test(e.code))out.code=e.code;
    if(typeof e.tool==='string'&&['post','meter','thermal','memory','fan','check'].includes(e.tool))out.tool=e.tool;
    if(e.signals!==undefined){if(!Array.isArray(e.signals)||e.signals.length>keys.length||e.signals.some(k=>typeof k!=='string'||!Object.hasOwn(catalog,k)))throw Error('诊断证据无效');out.signals=[...new Set(e.signals)]}
    return out;
   });
   if(raw.runId!==undefined){if(typeof raw.runId!=='string'||raw.runId.length>96||!/^[a-zA-Z0-9_-]+$/.test(raw.runId))throw Error('诊断局编号无效');r.runId=raw.runId}
   hydrateSummary(r,raw.summary);
   if(raw.summary===undefined&&r.first){
    const visibleActions=r.events.filter(e=>e.kind==='action');
    r.summary.actionBeforeEvidence=r.events.some(e=>e.kind==='action'&&e.id<r.first)||r.moves>visibleActions.length&&r.events[0]?.id>r.first;
    r.summary.actionAfterEvidence=r.events.some(e=>e.kind==='action'&&e.id>r.first);
   }
   r.closed=raw.closed===true;return r;
  }
  function archive(v,job,result){
   const r=v.record;if(r.closed)return false;r.closed=true;
   if(!repairArchive.some(item=>sameRun(item.record,r))){
    repairArchive.unshift({title:job[0],points:result.points,targets:job[1].slice(),review:{supported:result.supported.slice(),missed:result.missed.slice(),before:result.before,checks:result.checks},record:decode(r)});
    repairArchive.length=Math.min(10,repairArchive.length);
   }
   return true;
  }
  function sameRun(a,b){
   if(a.runId&&b.runId)return a.runId===b.runId;
   if(a.serial!==b.serial||a.events.length!==b.events.length)return false;
   return a.events.every((e,i)=>{const x=b.events[i];return e.id===x.id&&e.kind===x.kind&&e.key===x.key&&e.text===x.text&&e.ref===x.ref&&e.code===x.code&&e.on===x.on&&JSON.stringify(e.signals||[])===JSON.stringify(x.signals||[])});
  }
  return {empty,newRecord,newRunId,generate,hypotheses:()=>[...new Set([...pools.flat(),...groups.flat(2)])],read,signals,inspect,stress,updateHeat,cooldown,replace,record,score,condition,decode,archive,sameRun};
})();
const levelNames=['旧题','入门','进阶','挑战'];
const levelCounts=['2–4','2','3–4','5–6'];
const fixedLevels=[1,1,2,3,2,3]; // Stable ticket IDs keep saved attempts and prior comparisons linked.
const randomSlot=jobs.length;
// Imported 0.10 exercises keep their original seed, title and independent slot.
const legacyLevels=[1,2,3];
let challengeSeed=20261213,challengeLevel=2,legacySeeds={};
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
function legacyTicketAt(level){
 const index=randomSlot+level;
 return legacyLevels.includes(level)&&Object.hasOwn(legacySeeds,level)&&sessions.has('job'+index)?index:null;
}
function jobSpec(index=ticket,source={challengeSeed,challengeLevel,legacySeeds}){
 if(index===randomSlot)return LabRecord.generate(source.challengeSeed,source.challengeLevel);
 if(index<randomSlot)return jobs[index];
 const level=index-randomSlot;
 if(!legacyLevels.includes(level)||!Object.hasOwn(source.legacySeeds,level))return undefined;
 const [title,missing]=LabRecord.generate(source.legacySeeds[level],level);
 return [title.replace('随机检修','自由检修'),missing];
}
const isRepair=()=>mode===2;
const activeJob=()=>isRepair()?jobSpec():null;
const practiceID=(i,lesson,index)=>i===2?'job'+index:i===1?'free':lesson;
const ticketLevel=(index=ticket)=>index===randomSlot?challengeLevel:index>randomSlot?index-randomSlot:fixedLevels[index];
const ticketsAt=level=>fixedLevels.flatMap((n,i)=>level===n?[i]:[]);
let repairArchive=[];
function decodeArchive(list=[]){
 if(!Array.isArray(list)||list.length>10)throw Error('复盘数量无效');
  return list.map(({title,points,record,targets,review})=>{
   if(typeof title!=='string'||title.length>80||!Number.isInteger(points)||points<0||points>100)throw Error('复盘格式无效');
   const clean={title,points,record:LabRecord.decode(record)};
   if(targets!==undefined){if(!Array.isArray(targets)||targets.length>16||targets.some(k=>typeof k!=='string'||!LabRecord.hypotheses().includes(k)))throw Error('复盘目标无效');clean.targets=[...new Set(targets)];if(clean.targets.length!==targets.length)throw Error('复盘目标无效')}
   if(review!==undefined){if(!review||typeof review!=='object'||!Array.isArray(review.supported)||!Array.isArray(review.missed)||review.supported.length>16||review.missed.length>16||typeof review.before!=='boolean'||typeof review.checks!=='boolean'||[...review.supported,...review.missed].some(k=>typeof k!=='string'||!LabRecord.hypotheses().includes(k)))throw Error('复盘摘要无效');clean.review={supported:[...new Set(review.supported)],missed:[...new Set(review.missed)],before:review.before,checks:review.checks}}
   return clean;
 });
}
