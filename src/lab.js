// Offline workspace, portable checkpoint and lumped thermal model.
const storageKey='openpc-lab:v1';

const stateIDs=[...Object.keys(lessons),'free',...jobs.map((_,i)=>'job'+i),'job'+randomSlot];
function snapshot(){
 const list=[...sessions].map(([id,v])=>[id,{...v,log:v.log.slice(0,80),past:v.past.slice(-150)}]);
 return JSON.stringify({version:4,mode,ticket,course,showTags,list,challengeSeed,challengeLevel,legacySeeds,repairArchive});
}
function decodeSave(json){
 const data=JSON.parse(json),check=x=>{if(!x)throw Error('存档格式或硬件状态不兼容')};
 check([1,2,3,4].includes(data.version)&&[0,1,2].includes(data.mode)&&typeof data.showTags==='boolean');
 check(typeof data.course==='string'&&Object.hasOwn(lessons,data.course)&&Number.isInteger(data.ticket));
 check(data.ticket>=0&&(data.ticket<=randomSlot||(data.version===4&&legacyLevels.includes(data.ticket-randomSlot))));
 check(Array.isArray(data.list)&&data.list.length<=stateIDs.length+legacyLevels.length);
 for(const entry of data.list)check(Array.isArray(entry)&&entry.length===2);
 const prior=data.version<3,seed=data.challengeSeed??20261213;
 const level=prior?(data.list.some(([id])=>id==='job'+randomSlot)?0:2):data.challengeLevel;
 const seeds=prior?{}:data.version===3?data.freeSeeds:data.legacySeeds;
 check([0,1,2,3].includes(level)&&seeds&&typeof seeds==='object'&&!Array.isArray(seeds));
 LabRecord.generate(seed,level);
 // Translate only seed-backed exercise IDs, before validating the active selection.
 // Legacy slots never alias the ordinary free session or the random ticket.
 const imported=new Map();
 for(const [key,value] of Object.entries(seeds)){
  const n=Number(key);check(legacyLevels.includes(n)&&key===String(n));
  LabRecord.generate(value,n);
  const target='job'+(randomSlot+n);
  imported.set(data.version===3?'free'+key:target,target);
 }
 const list=data.list.map(([id,v])=>{
  check(stateIDs.includes(id)||imported.has(id));
  return [imported.get(id)??id,v];
 });
 let {mode,ticket}=data;
 if(data.version===3){
  check([0,1,2,3].includes(data.freeLevel));
  if(mode===1&&data.freeLevel){mode=2;ticket=randomSlot+data.freeLevel}
 }
 const source={challengeSeed:seed,challengeLevel:level,legacySeeds:seeds};
 function readFrame(v){
  if(v.s&&!('stand' in v.s)&&!('pad' in v.s)){v.s.pad=v.s.stand=!!(v.s.g&&v.s.psu)}
  check(Object.hasOwn(modules,v.group)&&typeof v.out==='boolean'&&typeof v.result==='string'&&v.s&&Object.keys(v.s).length===keys.length);
  const s={};for(const k of keys){check(typeof v.s[k]==='boolean'&&(!v.s[k]||catalog[k].base.every(id=>v.s[id])));s[k]=v.s[k]}
  const condition=LabRecord.condition(v.condition);
  check(!v.result||v.result===diagnose(s,condition).text);return {s,group:v.group,out:v.out,result:v.result,condition};
 }
 const map=new Map();for(const [id,v] of list){check(!map.has(id)&&Array.isArray(v.past)&&v.past.length<=150&&Array.isArray(v.log)&&v.log.length<=80&&v.log.every(x=>typeof x==='string'&&x.length<3000)&&typeof v.msg==='string'&&v.msg.length<3000);
  const frame=readFrame(v),old=data.version===1,closed=old?['all','board','psu','case'].includes(id):v.closed;
  check(typeof closed==='boolean'&&typeof v.group==='string'&&(v.follow===undefined||typeof v.follow==='boolean'));
  // Migrate untouched old exercises, never overwrite a partially opened machine.
  const untouched=old&&!closed&&!v.past.length&&!v.log.length&&!v.out&&!v.result&&body.every(k=>!frame.s[k]);
  if(untouched)for(const k of body)frame.s[k]=true;
  map.set(id,{...frame,closed:closed||untouched,follow:Object.hasOwn(lessons,id),record:LabRecord.decode(v.record),past:v.past.map(readFrame),log:v.log,msg:v.msg,type:['warn','ok'].includes(v.type)?v.type:''})}
 for(const id of imported.values())check(map.has(id));
 if(ticket>randomSlot)check(map.has('job'+ticket));
 check(map.has(practiceID(mode,data.course,ticket)));
 const history=decodeArchive(data.repairArchive);
 // Before 0.9 a finished attempt was saved twice, without an ID. Link only
 // the most recent exact match, never two independent, already numbered runs.
 for(const [id,v] of list){
  if(!id.startsWith('job')||v.record?.runId||!v.record?.closed)continue;
  const index=Number(id.slice(3)),current=map.get(id).record;
  const title=jobSpec(index,source)[0];
  const archived=history.find((item,i)=>item.title===title&&!data.repairArchive[i].record?.runId&&
   LabRecord.sameRun({...current,runId:null},item.record));
  if(archived)current.runId=archived.record.runId;
 }
 return {version:4,mode,ticket,course:data.course,showTags:data.showTags,...source,map,repairArchive:history};
}
function restore(data){
 course=data.course;ticket=data.ticket;showTags=data.showTags;
 challengeSeed=data.challengeSeed;challengeLevel=data.challengeLevel;legacySeeds=data.legacySeeds;
 repairArchive=data.repairArchive;sessions.clear();
 for(const [id,v] of data.map)sessions.set(id,v);
 select(data.mode);
}
$('history').insertAdjacentHTML('beforebegin','<button id="saves">存档</button>');
let saving=0,canSave=true,emptySave=null;
function flush(){
 clearTimeout(saving);if(!canSave)return;
 const data=snapshot();if(data===emptySave)return;
 try{localStorage.setItem(storageKey,data);emptySave=null;$('saves').textContent='存档';$('saves').title='已自动保存到本机'}
 catch{$('saves').textContent='存档 !';$('saves').title='本机保存失败，请导出存档'}
}
window.saveProgress=()=>{clearTimeout(saving);saving=setTimeout(flush,220);const b=$('keys').querySelector('.active');if(b){const list=$('keys');const y=b.getBoundingClientRect().top-list.getBoundingClientRect().top;if(y<0||y+b.offsetHeight>list.clientHeight)list.scrollTop+=y-45}};
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
try{const raw=localStorage.getItem(storageKey);if(raw)restore(decodeSave(raw));else emptySave=snapshot()}
catch{canSave=false;$('saves').textContent='存档 !'}
// Do not let an old debounce, experiment stop or pagehide recreate the deleted save.
function erasePracticeSave(){
 try{localStorage.removeItem(storageKey)}catch{return false}
 clearTimeout(saving);canSave=false;
 try{
  if(endExperiment)endExperiment();
  sessions.clear();repairArchive=[];legacySeeds={};challengeSeed=20261213;challengeLevel=2;
  course='gpu';ticket=0;showTags=true;mode=0;series=[];telemetry=null;
  select(0,true);setPage('bench');
  emptySave=snapshot();$('saves').textContent='存档';$('saves').title='已清空，下一次操作将自动保存';
 }finally{clearTimeout(saving);canSave=true}
 return true;
}
$('saves').onclick=()=>{
 if(document.body?.classList.contains('tour-running')){
  openInfo(window.I18n?.locale()==='en'?'Saves during the tour':'教程中的存档',window.I18n?.locale()==='en'?'This is a temporary practice PC. Your real progress is kept unchanged. Exit to your original exercise before importing, exporting or clearing a save.':'当前使用临时演示主机，原练习存档保持不变。退出并返回原练习后，可以导入、导出或清空存档。');return;
 }
 flush();openInfo('本地存档','');dialog.dataset.kind='storage';
 $('copy').innerHTML=`<p id="saveInfo"></p><p>本机保存课程、自由试错、工单和最近 150 步撤销。换浏览器或清空前，可先导出备份。</p>
  <div class="row"><button id="export">导出 JSON</button><button id="import">导入存档</button><input hidden type="file" id="picker" accept="application/json,.json"></div>
  <div class="saveDanger"><button id="clearSave" aria-expanded="false" aria-controls="clearConfirm">清空本地存档…</button>
   <div id="clearConfirm" hidden><b>确定清空所有练习进度？</b>
    <p>将停止当前实验，删除本浏览器中的课程、自由试错、工单、撤销和维修记录，包括余温与虚拟损伤。此操作无法撤销。</p>
    <p>外观设置和已导出的 JSON 文件会保留。</p>
    <div class="row"><button id="keepSave" class="primary">保留存档</button><button id="confirmClear">确认清空</button></div>
   </div></div><p id="feedback" role="status"></p>`;
 $('saveInfo').textContent=!canSave||$('saves').textContent.includes('!')?'本机自动保存不可用，请手动导出。':emptySave!==null?'暂无已保存进度。':'本机已保存 · '+sessions.size+' 个练习';
 const clear=$('clearSave'),confirmation=$('clearConfirm'),keep=$('keepSave'),feedback=$('feedback');
 function confirmPanel(open){
  confirmation.hidden=!open;clear.hidden=open;clear.setAttribute('aria-expanded',String(open));
  $('import').disabled=open;feedback.textContent='';(open?keep:clear).focus();
 }
 clear.onclick=()=>confirmPanel(true);keep.onclick=()=>confirmPanel(false);
 $('confirmClear').onclick=()=>{
  if(!dialog.open||confirmation.hidden||!confirmation.isConnected)return;
  if(!erasePracticeSave()){feedback.textContent='浏览器未允许清空本地存档，当前进度已保留。';return}
  confirmPanel(false);$('saveInfo').textContent='暂无已保存进度。';
  feedback.textContent='已清空本地练习和维修记录。下一次操作会自动保存。';
 };
 $('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.download='OpenPC-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 $('import').onclick=()=>$('picker').click();
 $('picker').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
   if(file.size>5e6)throw Error();const data=decodeSave(await file.text());
   const prompt=window.I18n?.locale()==='en'?`Replace your current progress with ${data.map.size} imported exercises?`:'使用导入的 '+data.map.size+' 个练习替换当前存档？';
   if(!feedback.isConnected||!dialog.open||!confirmation.hidden||!confirm(prompt))return;
   canSave=true;emptySave=null;$('saves').textContent='存档';setPage('bench');restore(data);flush();dialog.close();
  }catch{feedback.textContent='导入失败：文件不兼容或超过 5 MB，原进度没有改变。'}
 };
};
// Time constants and coefficients are illustrative, not device measurements.
function thermalStep(s,prev,dt,load,duty,room,fault=diagnose(s).code,wear={},options={}){
 const {gpuLoad=load,cpuPower=120,gpuPower=220,auxPower=31,efficiency=91,
  pumpSpeed=80,radFan=70,gpuFan=65,contact=100,fanMax=1820,dust=0,recirculation=0}=options;
 const live=['OK','VIDEO','DIMM','FAN','BOOT','THERMAL'].includes(fault)&&!prev.tripped;
 const work=live&&fault!=='BOOT',graphics=s.g&&s.p;
 const fanCount=fans.filter(k=>s[k]&&s[k+'wire']).length;
 const rpm=live&&fanCount?duty*(fanMax/100):0;
 // Only outside air exchanges heat. Obstructions and recirculation act in series.
 const airflow=fanCount*.012*rpm*(s.front?.82:1)*(s.top?.92:1)*(1-dust/100)*(1-recirculation/100);
 const cooled=s.cool&&s.pump&&s.paste&&pumpSpeed>0;
 const cpuW=live?11+(work?load/100:0)*(cpuPower-11):0;
 const gpuW=live&&graphics?15+(work?gpuLoad/100:0)*(gpuPower-15):0;
 // Auxiliary power includes the stock radiator (3 W) and GPU fan (2 W).
 const auxiliary=auxPower-5+(s.cool?3*(radFan/70)**3:0)+(graphics?2*(gpuFan/65)**3:0);
 const pumpW=s.cool&&s.pump?5*(pumpSpeed/80)**3:0;
 const watts=live?(cpuW+gpuW+auxiliary+fanCount*rpm/930+pumpW)/(efficiency/100):0;
 const blend=(x,y,t)=>y+(x-y)*Math.exp(-dt/t);
 const heat=Math.max(0,cpuW+gpuW+watts*.08+(live?(auxiliary-31)*.6:0));
 const air=blend(prev.air,room+heat/(8+.56*airflow),9);
 // Resistance increases as circulation, radiator flow or contact quality decreases.
 const cpuR=cooled?.24+4/(airflow+18)+.08*(160/(80+pumpSpeed)-1)+.12*(140/(70+radFan)-1)+.09*(100/contact-1):2.4;
 const gpuR=.16+3/(airflow+18)+.13*(130/(65+gpuFan)-1);
 const cpu=blend(prev.cpu,air+cpuW*cpuR*(1+((wear.cpu||0)+(wear.cool||0))/250),cooled?5:2.7);
 const gpu=blend(prev.gpu,air+gpuW*gpuR*(1+(wear.g||0)/250),7);
 const tripped=prev.tripped||cpu>=98||gpu>=95;
 return {cpu,gpu,air,watts:tripped?0:watts,airflow:tripped?0:airflow,rpm:tripped?0:rpm,tripped,fault};
}
const stage=$('stage');stage.insertAdjacentHTML('beforebegin',`<div class="labnav"><button id="bench">装配台</button><button id="monitor">运行实验</button><button id="psuView">电源剖面</button><button id="loopView">水冷剖面</button></div>`);
const deck=document.createElement('div');deck.id='labdeck';deck.hidden=true;document.querySelector('aside').before(deck);
let page='bench',tick=0,telemetry,series=[],endExperiment=null;
const sectionInfo={
 psuView:['psu','电源','电源转换与散热','电源可能留有危险电压。此处仅观察虚拟剖面，实物请保持封闭。'],
 loopView:['cool','水冷','冷头与冷却循环','橙蓝管线表示去程和回程，实物密封循环请保持完整。'],
 gpuView:['gpu','显卡','显卡 · 运算与散热','观察热量如何从核心经过底板、热管和鳍片传给空气。'],
 cpuView:['cpu','CPU','处理器 · 封装层次','从触点看到基板、硅片和顶盖。层间材料仅作示意，请勿拆开实物。'],
 ramView:['ram','内存','内存 · 颗粒与连接','比较存储颗粒、SPD 参数芯片和带防呆缺口的金手指。'],
 ssdView:['ssd','SSD','M.2 SSD · 存储通路','分辨主控、缓存与 NAND 闪存。此处示例为带独立缓存的 NVMe 盘。'],
 fanView:['fan','风扇','风扇 · 电机与送风','定子线圈产生变化的磁场，带动磁环和扇叶旋转。'],
 boardView:['board','主板','主板 · 连接与供电','从处理器插座沿边缘寻找内存、扩展槽与供电接口。焊接件仅作分层示意。'],
 hddView:['hdd','机械硬盘','硬盘 · 磁道与寻道','通过虚拟观察窗看盘片与摆臂，转到背面看控制板。真实机械硬盘请保持封闭。'],
 airView:['air','风冷','塔式风冷 · 热量传递','从铜底座沿热管找到鳍片，再观察风扇方向。热管和鳍片按功能分组。']
};
const sectionDefaultPitch=27.5;
const sectionPos=Object.fromEntries(Object.keys(sectionInfo).map(id=>[id,{angle:0,pitch:sectionDefaultPitch,spread:76,zoom:1}]));
const sectionZoomMin=.6,sectionZoomMax=3;
function setSectionZoom(value){
 const state=sectionPos[page];if(!state||!Number.isFinite(value))return;
 const next=Math.min(sectionZoomMax,Math.max(sectionZoomMin,value));if(next===state.zoom)return;
 state.zoom=next;$('sectionReset').textContent='';updateSection();
}
function mountSectionZoom(){
 const controls=document.createElement('div');controls.id='sectionZoom';
 controls.setAttribute('role','group');controls.setAttribute('aria-label','剖面缩放');
 controls.style.cssText='position:absolute;bottom:10px;right:10px;z-index:2;display:flex;gap:2px;padding:3px;border:1px solid #395060;border-radius:12px;background:#0a1624e6;touch-action:manipulation';
 controls.innerHTML=`<button id="sectionZoomOut" aria-label="缩小剖面" title="缩小剖面">−</button>
  <button id="sectionZoomReset" title="恢复 100% 缩放" style="min-width:68px;color:var(--a);font-variant-numeric:tabular-nums"><span id="sectionZoomValue"></span></button>
  <button id="sectionZoomIn" aria-label="放大剖面" title="放大剖面">＋</button>`;
 stage.append(controls);
 $('sectionZoomOut').onclick=()=>setSectionZoom(sectionPos[page].zoom/1.2);
 $('sectionZoomIn').onclick=()=>setSectionZoom(sectionPos[page].zoom*1.2);
 $('sectionZoomReset').onclick=()=>setSectionZoom(1);
}
function updateSection(){
 const state=sectionPos[page];if(!state||!$('spread')||!$('angle'))return;
 state.angle=+$('angle').value;state.pitch=+$('pitch').value;state.spread=+$('spread').value;
 $('angleValue').textContent=Math.round(state.angle)+'°';$('pitchValue').textContent=Math.round(state.pitch)+'°';
 if($('sectionZoom')){
  const label=Math.round(state.zoom*100)+'%';$('sectionZoomValue').textContent=label;
  $('sectionZoomReset').setAttribute('aria-label','当前缩放 '+label+'，恢复 100%');
  $('sectionZoomOut').disabled=state.zoom<=sectionZoomMin;$('sectionZoomIn').disabled=state.zoom>=sectionZoomMax;
 }
 window.sectionView?.(sectionInfo[page][0],state.spread,state.angle*Math.PI/180,state.zoom,state.pitch*Math.PI/180);
}
function resetSection(){
 sectionPos[page].zoom=1;$('angle').value=0;$('pitch').value=sectionDefaultPitch;$('spread').value=76;updateSection();
 const msg=$('sectionReset');if(msg)msg.textContent='已复位 · 视角、缩放、分层和元件均已恢复';
}
function setPage(id){
 if(endExperiment)endExperiment();
 window.routePage?.(id);
 cancelAnimationFrame(tick);document.querySelector('#hand:not([hidden]) button')?.click();
 if(page==='monitor')window.flowView?.(0,0);
 if(sectionPos[page]){window.sectionView?.(null);$('sectionZoom')?.remove()}
 page=id;
 const edit=id==='bench';document.querySelector('main').classList.toggle('observing',!edit);deck.hidden=edit;
 for(const b of document.querySelectorAll('.labnav button'))b.setAttribute('aria-pressed',b.id===id);
 if(edit){deck.replaceChildren();render();return}
 if(id==='monitor'){window.syncScene?.(session.s,null);monitor();return}
 const [,label,title,note]=sectionInfo[id];
 deck.innerHTML=`<small>结构剖面　/　${label}</small><h1>${title}</h1>
  <p>左右拖动环绕，上下拖动俯仰。滚轮或双指缩放，点倍率恢复 100%。</p>
  <label>分层距离<input id="spread" type="range" value="${sectionPos[id].spread}" min="0" max="100"></label>
  <div class="sectionAngles">
   <label>水平角<output id="angleValue" for="angle"></output><input id="angle" type="range" min="-180" max="180" step="0.1" value="${sectionPos[id].angle}"></label>
   <label>俯仰角<output id="pitchValue" for="pitch"></output><input id="pitch" type="range" min="-85" max="85" step="0.1" value="${sectionPos[id].pitch}"></label>
  </div>
  <div class="guide"></div><p>${note}</p><button id="sectionHome">复位观察</button>
  <span id="sectionReset" role="status"></span><button class="return">返回装配台</button>`;
 $('sectionHome').onclick=()=>{if($('whole'))$('whole').click();else resetSection()};$('sectionHome').hidden=!!window.sectionView;$('spread').value=sectionPos[id].spread;
 $('pitch').oninput=$('angle').oninput=$('spread').oninput=()=>{if($('sectionReset'))$('sectionReset').textContent='';updateSection()};
 if(window.sectionView)mountSectionZoom();
 deck.querySelector('.return').onclick=()=>setPage('bench');updateSection();
 window.sectionTabs?.(id);
 if(!window.sectionView)deck.querySelector('p').textContent='此浏览器未启用 WebGL 2，无法绘制剖面。';
}
function monitor(){
 // Id, label, low, high, initial value, unit, optional step.
 const groups=[
  ['负载与环境',[
   ['load','CPU 负载',0,100,50,'%'],['gpuLoad','GPU 负载',0,100,50,'%'],
   ['duty','机箱风扇',0,100,64,'%'],['ambient','室温',15,40,24,'°C']]],
  ['功率与供电',[
   ['cpuPower','CPU 满载',40,180,120,'W',5],['gpuPower','GPU 满载',60,320,220,'W',5],
   ['auxPower','辅助功耗',15,85,31,'W'],['efficiency','电源效率',75,98,91,'%']]],
  ['芯片散热',[
   ['pumpSpeed','水泵转速',0,100,80,'%'],['radFan','冷排风扇',0,100,70,'%'],
   ['gpuFan','显卡风扇',0,100,65,'%'],['contact','导热接触率',25,100,100,'%']]],
  ['机箱风道',[
   ['fanMax','风扇上限',800,3200,1820,'RPM',20],['dust','滤网堵塞',0,90,0,'%'],
   ['recirculation','热风回流',0,75,0,'%']]]
 ];
 const fields=groups.flatMap(([,items])=>items);
 const slider=([id,label,min,max,value,unit,step=1])=>`<label for="${id}">${label}
  <output id="${id}Value" for="${id}">${value} ${unit}</output>
  <input type="range" min="${min}" max="${max}" value="${value}" step="${step}" id="${id}" data-unit="${unit}"></label>`;
 deck.innerHTML=`<div class="line" id="labTitle"><h1>运行实验</h1><button id="resetLab">恢复默认</button></div>
  <div id="numbers"></div><canvas id="trace" width="580" height="164" aria-label="温度曲线，青色为 CPU，紫色为 GPU"></canvas>
  <p id="status"></p><div id="labActions"><button id="startLab">开始实验</button><button id="rerun">清空曲线</button><button class="return">返回工作台</button></div>
  <div id="labControls">${groups.map(([title,items],i)=>`<details${i?'':' open'}>
   <summary>${title}<span>${items.length} 项</span></summary>
   <div class="labFields">${items.map(slider).join('')}</div>
   ${i?'':'<label class="labSync"><input type="checkbox" id="syncLoads" checked>GPU 跟随 CPU 负载</label>'}
  </details>`).join('')}</div>
  <p id="labNote">青线为 CPU，紫线为 GPU。蓝色箭头示意进风，橙色示意排热。参数仅用于教学。恢复默认不清除余温或虚拟损伤。</p>`;
 deck.scrollTop=0;deck.querySelector('.return').onclick=()=>setPage('bench');
 const v=session,go=$('startLab'),sync=$('syncLoads');let cond=v.condition;
 let last=0,plot=0,running=false,peak=0,elapsed=0,fault;
 const params={};
 function readControls(){
  if(sync.checked)$('gpuLoad').value=$('load').value;
  for(const [id,,,,,unit] of fields){
   const input=$(id),value=+input.value;if(params[id]===value)continue;params[id]=value;
   const text=value+' '+unit;$(id+'Value').textContent=text;input.setAttribute('aria-valuetext',text);
  }
 }
 const settings=()=>fields.map(([id,label,,,,unit])=>label+' '+params[id]+unit).join(' · ');
 function logAdjustment(){if(running)LabRecord.record(v,'note','调整实验 · '+settings())}
 for(const [id] of fields){
  const input=$(id);
  input.oninput=()=>{if(id==='gpuLoad')sync.checked=false;readControls()};
  input.onchange=()=>{input.oninput();logAdjustment()};
 }
 sync.onchange=()=>{readControls();logAdjustment()};
 $('resetLab').onclick=()=>{
  for(const [id,,,,value] of fields)$(id).value=value;
  sync.checked=true;readControls();logAdjustment();
 };
 readControls();
 function idle(){
  series=[];telemetry=null;$('trace').getContext('2d').clearRect(0,0,580,164);
  $('numbers').innerHTML=['CPU','GPU','输入功率','有效风量'].map(k=>`<div>${k}<strong>—</strong></div>`).join('');
  $('status').textContent=v.condition.trip?'保护锁定 · 待冷却':'待机 · 未开始采样';go.textContent='开始实验';$('rerun').disabled=true;
 }
 function stop(){
  if(!running)return;running=false;cancelAnimationFrame(tick);endExperiment=null;
  window.flowView?.(0,0);window.spinFans?.(0,0);
  const damaged=telemetry?.fault==='DAMAGE',stopped=!!cond.trip||damaged;
  const text=`${cond.trip?'保护停机':damaged?'部件失效停机':'暂停实验'} · ${elapsed.toFixed(1)} 秒 · 峰值 ${peak.toFixed(0)} W · CPU ${cond.cpu.toFixed(1)} °C / GPU ${cond.gpu.toFixed(1)} °C`;
  LabRecord.record(v,'heat',text,'',{code:cond.trip?'TRIP':damaged?'DAMAGE':fault});
  v.msg=text;v.type=stopped?'warn':'';v.log.unshift(text);$('status').textContent=text;
  go.textContent=stopped?'检查停机原因':'继续实验';$('rerun').disabled=false;flush();
 }
 function start(){
  if(running)return stop();
  // A diagnostic action during a pause can replace the entire condition snapshot.
  cond=v.condition;const check=diagnose(v.s,cond);fault=check.code;
  if(!['OK','VIDEO','DIMM','FAN','BOOT','THERMAL'].includes(fault)){
   $('status').textContent=check.text+' · 请返回工作台检查';LabRecord.record(v,'test',check.text,'',{code:fault});flush();return;
  }
  readControls();checkpoint();v.result='';v.record.closed=false;
  telemetry={cpu:cond.cpu,gpu:cond.gpu,air:cond.air,tripped:false};last=plot=peak=elapsed=0;running=true;
  LabRecord.record(v,'note','启动实验 · '+settings());endExperiment=stop;go.textContent='暂停实验';$('rerun').disabled=true;
  tick=requestAnimationFrame(frame);
 }
 go.onclick=start;$('rerun').onclick=idle;idle();
 function frame(now){if(!running||page!=='monitor')return;tick=requestAnimationFrame(frame);if(now-last<64)return;
  const dt=last?Math.min(.4,(now-last)/1000):.08;last=now;const r=telemetry=thermalStep(v.s,telemetry,dt,params.load,params.duty,params.ambient,fault,cond.wear,params);
  elapsed+=dt;peak=Math.max(peak,r.watts);LabRecord.updateHeat(v,r,dt);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;window.flowView?.(r.airflow,still?0:dt);if(!still||series.length===0||series.at(-1)?.airflow!==r.airflow)window.spinFans?.(r.rpm,still?0:dt);
  if(now-plot<230&&!r.tripped)return;plot=now;series.push(r);if(series.length>100)series.shift();
  $('numbers').innerHTML=[['CPU',r.cpu,'°C'],['GPU',r.gpu,'°C'],['输入功率',r.watts,'W'],['有效风量',r.airflow,'CFM']].map(([label,v,u])=>`<div>${label}<strong>${v.toFixed(1)} <small>${u}</small></strong></div>`).join('');
  $('status').textContent=r.tripped?'温度保护已触发 · 模拟断电':(r.fault==='OK'?'正常运行':diagnose(session.s).text)+' · 箱内 '+r.air.toFixed(1)+' °C · '+r.rpm.toFixed(0)+' RPM';
  const c=$('trace').getContext('2d');c.clearRect(0,0,580,164);c.fillStyle='#b3c5d8';c.font='18px monospace';for(const n of [20,50,80])c.fillText(n+'°',5,167-n*1.48);for(const k of ['cpu','gpu']){c.strokeStyle=k==='cpu'?'#71efcb':'#b3a0ff';c.lineWidth=3;c.beginPath();series.forEach((s,i)=>c.lineTo(48+i*5.3,162-s[k]*1.48));c.stroke()}
  if(r.tripped)stop();
 }
}
window.addEventListener('pagehide',()=>endExperiment?.());
 for(const b of document.querySelectorAll('.labnav button'))b.onclick=()=>setPage(b.id);
$('modes').addEventListener('click',()=>setPage('bench'),true);window.addEventListener('resize',()=>updateSection());
new ResizeObserver(()=>updateSection()).observe($('view'));
$('bench').setAttribute('aria-pressed','true');
