// All observations and hypotheses belong to the current exercise. User text is plain text.
(()=>{
 const tools={post:'自检读码器',meter:'电源表',thermal:'温度探头',memory:'内存检测',fan:'风扇检测',check:'检查单件'};
 const kindNames={action:'操作',blocked:'受阻',test:'试机',measure:'测量',note:'观察',hypothesis:'假设',hint:'提示',undo:'撤销',heat:'运行',damage:'损伤',replace:'换件',cool:'冷却',access:'检修'};
 const choices=()=>category.map(([m,t])=>`<optgroup label="${t}">${options(modules[m].map(k=>[k,labels[k]]))}</optgroup>`).join('');
  const source=k=>['test','measure','heat'].includes(k);
 const textNode=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
 const seq=n=>'#'+String(n).padStart(2,'0');
 function eventText(e){
  const value=textNode('span',e.text);
  if(e.kind==='note'&&!/^(启动实验|调整实验) · /.test(e.text))value.setAttribute('translate','no');
  if(e.kind==='hypothesis'&&e.text.includes(' · ')){
   const pos=e.text.indexOf(' · '),reason=textNode('span',e.text.slice(pos+3));
   reason.setAttribute('translate','no');value.replaceChildren(e.text.slice(0,pos+3),reason);
  }return value;
 }
 function eventsIn(box,record){
  box.replaceChildren();
  if(!record.events.length){box.append(textNode('p','还没有记录。试机或选择仪器采集第一条证据。'));return}
  for(const e of record.events.slice().reverse()){
   const row=document.createElement('li');row.dataset.kind=e.kind;
   row.append(textNode('small',seq(e.id)+' '+kindNames[e.kind]),eventText(e));box.append(row);
  }
 }
 $('journal').insertAdjacentHTML('afterend','<div id="labTools"><button id="instruments">诊断台 · 证据与假设</button><button id="review">维修复盘</button><button id="randomJob">随机工单</button></div>');
 window.updateInstruments=()=>{
  $('randomJob').hidden=$('review').hidden=!isRepair();
  $('randomJob').textContent='随机检修';
  $('instruments').textContent=session.condition.trip?'保护锁定 · 冷却':mode===1?'观察记录':directRepair()?'现场记录与假设':'诊断台 · 证据与假设';
  $('review').textContent=session.record.closed?'查看评分':'维修复盘';
 };
 updateInstruments();
 function show(title,kind,html){
  openInfo(title,'');dialog.dataset.kind=kind;$('copy').innerHTML=html;dialog.scrollTop=0;
 }
 dialog.addEventListener('close',()=>{if(!dialog.open)delete dialog.dataset.kind});
 $('randomJob').onclick=()=>{
  if(!isRepair())return;
  const initial=ticketLevel()||2;
  show('随机检修','seed',`<p>从主机中选取不同部件，设置未锁紧、未固定或漏接等情况。相同难度和编号可重做同一题。</p>
   <label>检修难度<select id="seedLevel">${options([1,2,3].map(n=>[n,levelNames[n]+' · '+levelCounts[n]+' 组部件']))}</select></label>
   <label>题目编号<input id="seed" type="number" min="1" max="4294967295" step="1" value="${newSeed()}"></label>
   <p>只替换随机检修进度。固定工单和已完成的复盘保留。</p>
   <div class="row"><button id="rollSeed">换个编号</button><button class="primary" id="useSeed">开始本题</button></div><p id="seedError" role="status"></p>`);
  $('seedLevel').value=initial;
  $('rollSeed').onclick=()=>{$('seed').value=newSeed()};
  $('useSeed').onclick=()=>{
   const n=Number($('seed').value),level=Number($('seedLevel').value);
   try{LabRecord.generate(n,level)}catch(err){$('seedError').textContent=err.message;return}
   challengeSeed=n;challengeLevel=level;ticket=randomSlot;
   dialog.close();select(mode,true);flush();
  };
 };
 const picked=new WeakMap();
 window.recordOnModel=k=>{
  const text=LabRecord.read(session,'check',k);picked.set(session,k);
  LabRecord.record(session,'measure','现场点选 · '+text,k,{tool:'check'});
  $('note').textContent=text;$('note').className=session.s[k]?'':'warn';window.saveProgress();return text;
 };
 function diagnosticPanel(){
  if(endExperiment)endExperiment();
  const direct=directRepair(),free=mode===1;
  const observed=[...new Set(session.record.events.filter(e=>e.tool==='check'&&e.key).map(e=>e.key))];
  const target=picked.get(session)||observed.at(-1);
  const lead=direct?'回到机箱点选部件，再引用现场记录提出假设。':free?'这里记录拆装、试机和运行实验。重置练习可恢复初始状态。':'选择仪器记录读数，再选择一条证据和可疑部件。';
  show(direct?'现场记录与假设':free?'观察记录':'诊断台','diagnostics',`<p class="diagLead">${lead}</p>
   ${direct||free?'':'<div class="instrument-grid">'+Object.entries(tools).map(([k,t])=>'<button data-tool="'+k+'">'+t+'</button>').join('')+'</div>'}
   <div class="diagPair">${direct||free?'':'<label>检查或更换的对象<select id="probePart">'+choices()+'</select></label>'}<div id="instrumentThermal"></div></div>
   <div class="careActions">
    <div><button id="cooldown" aria-describedby="coolInfo">模拟冷却 90 秒</button>
     <small id="coolInfo">立即推演断电降温 90 秒，解除过热锁定。已有损伤会保留。</small><small id="coolState"></small></div>
    ${free?'':`<div><button id="replacePart" aria-describedby="replaceInfo">虚拟换件</button>
     <small id="replaceInfo">用同型号新件替换受损部件，健康度恢复到 100%。接线、安装状态和过热锁定保持不变。</small><small id="replaceState"></small></div>`}
   </div>
   <p class="diagOutput" id="reading" ${direct||free?'hidden':''} role="status">仪器使用 OPL-01 教学参数。选择「检查单件」可查看该部件状态和健康度。</p>
   <form id="noteForm"><input id="observation" required maxlength="240" placeholder="补记观察到的现象" aria-label="观察内容"><button>记录观察</button></form>
   <form id="hypothesisForm" ${free?'hidden':''}><div class="diagPair"><label>引用证据<select id="evidenceRef" required></select></label><label>可疑部件<select id="hypothesis" required><option value="">${direct?'从现场点选记录选择':'选择部件…'}</option>${direct?options(observed.map(k=>[k,labels[k]])):free?'':choices()}</select></label></div>
   <div class="diagActions"><input id="causeNote" maxlength="240" placeholder="判断理由（可选）" aria-label="判断理由"><button class="primary">记录假设</button></div></form>
   <h3>诊断时间线</h3><ol id="recordEvents" class="events"></ol>`);
  const probe=$('probePart');if(probe)probe.value=modules[session.group].find(k=>catalog[k].kind==='part')||modules[session.group][0];
  if(direct&&target)$('hypothesis').value=target;
  function updateCare(){
   const c=session.condition,key=direct?target:probe?.value;
   const warm=!!c.trip||Math.max(c.cpu,c.gpu)>=25;
   const missing=['cool','pump','paste'].filter(k=>!session.s[k]);
   $('cooldown').disabled=!warm||missing.length>0;
   $('coolState').textContent=!warm?'当前已冷却':missing.length?'请先恢复'+missing.map(k=>labels[k]).join('、'):c.trip?'当前已触发过热保护':'可模拟降温，无需实际等待';
   if(free)return;
   const wear=c.wear[key]||0,button=$('replacePart');
   button.disabled=!key||!session.s[key]||!(wear>0||c.trip===key);
   $('replaceState').textContent=!key?'请先点选主机上的部件':labels[key]+' · '+(!session.s[key]?'请先安装该部件':wear>0?'健康度 '+(100-wear).toFixed(1)+'%':'没有累计损伤');
  }
  if(probe)probe.onchange=updateCare;
  function refresh(text){
   updateCare();
   if(text){$('reading').hidden=false;$('reading').textContent=text}
   const c=session.condition;
   $('instrumentThermal').textContent=`CPU ${c.cpu.toFixed(1)} °C · GPU ${c.gpu.toFixed(1)} °C\n${c.trip?'温度保护锁定':'累计运行与冷却 '+c.elapsed.toFixed(0)+' 秒'}`;
   const evidence=$('evidenceRef');evidence.replaceChildren();
   for(const e of session.record.events.slice().reverse().filter(e=>source(e.kind)))evidence.add(new Option(seq(e.id)+' '+e.text,e.id));
   if(!evidence.length)evidence.add(new Option('请先采集证据',''));
   eventsIn($('recordEvents'),session.record);window.saveProgress();
  }
  for(const button of $('copy').querySelectorAll('[data-tool]'))button.onclick=()=>{
   const tool=button.dataset.tool,key=tool==='check'?probe.value:'',text=LabRecord.read(session,tool,key);
    const e=LabRecord.record(session,'measure',tools[tool]+' · '+text,key,{tool});refresh(seq(e.id)+' '+text);
  };
  $('noteForm').onsubmit=e=>{
   e.preventDefault();const text=$('observation').value.trim();if(!text)return;
   LabRecord.record(session,'note',text);$('observation').value='';refresh('已记录观察');
  };
  $('hypothesisForm').onsubmit=e=>{
   e.preventDefault();const key=$('hypothesis').value,ref=Number($('evidenceRef').value),why=$('causeNote').value.trim();
   if(!key||!ref)return;
    const text=`根据 ${seq(ref)}，怀疑${labels[key]}`+(why?' · '+why:'');
    LabRecord.record(session,'hypothesis',text,key,{ref});$('causeNote').value='';refresh('已记录假设');
  };
  function change(action){
   // No-op inspections must not add an undo frame or erase a valid boot result.
   const original=session.condition,previous=session.result;session.condition=LabRecord.condition(original);
   const result=action();const changed=session.condition;session.condition=original;session.result=previous;
   if(result.ok){checkpoint();session.condition=changed;session.result='';session.record.closed=false;session.msg=result.text;session.type='';render()}
   refresh(result.text);
  }
  $('cooldown').onclick=()=>change(()=>LabRecord.cooldown(session));
  if($('replacePart'))$('replacePart').onclick=()=>change(()=>LabRecord.replace(session,direct?target:probe.value));
  refresh();
 }
 window.openPCRecord=diagnosticPanel;$('instruments').onclick=diagnosticPanel;
 window.openPCReview=$('review').onclick=()=>{
  const v=session,job=activeJob(),s=LabRecord.score(v,job);
   show('维修复盘','review',`<p id="scoreline" class="diagOutput"></p><p id="feedbackScore"></p><p id="evidenceFeedback"></p>
    <label>对照已完成的工单<select id="compareJob"></select></label><div class="review-grid" id="comparison"></div>`);
  $('scoreline').textContent=s.pass?`${job[0]} · ${s.points} / 100 分 · 命中 ${s.found} / ${s.total} 项`:'还未完成验证。排除异常并模拟试机后显示得分。';
   $('feedbackScore').textContent=s.pass?`修复 50 分，取证与推理 ${s.process} 分，扣 ${s.cost} 分。${s.before?'先取证再操作。':'下次先做测量。'}`:'先观察、记录假设，再动手修复。提示、受阻和多余操作会扣分。';
   const supported=s.supported.map(k=>labels[k]),missed=s.missed.map(k=>labels[k]);
   const proofText=s.supported.map(k=>{const p=v.record.summary?.proofs?.[k];return labels[k]+(p?`（${seq(p.ref)} ${p.evidence}）`: '（有效记录早于时间线窗口）')});
   $('evidenceFeedback').textContent=s.pass?`有效证据支持：${proofText.join('、')||'暂无'}。修复前遗漏：${missed.join('、')||'无'}。${s.checks?'记录过异常试机。':'尚未记录异常试机。'}`:'完成并验证维修后显示证据复盘。';
   const picker=$('compareJob'),sameTitle=repairArchive.map((item,i)=>({item,i})).filter(x=>x.item.title===job[0]&&!LabRecord.sameRun(x.item.record,v.record));
   if(s.pass)repairArchive.forEach((item,i)=>{if(!LabRecord.sameRun(item.record,v.record))picker.add(new Option(`${i+1} · ${item.title} · ${item.points} 分`,i))});
   if(!picker.options.length)picker.add(new Option(s.pass?'完成同题或其他工单后可以对比':'完成并验证维修后可以对比',''));
   picker.disabled=!s.pass||!repairArchive.some(item=>!LabRecord.sameRun(item.record,v.record));
   if(s.pass&&sameTitle.length)picker.value=String(sameTitle[0].i);
  function draw(){const grid=$('comparison');grid.replaceChildren();
    function pane(title,r,review,points){const el=document.createElement('div'),list=document.createElement('ol');list.className='events';eventsIn(list,r);
     el.append(textNode('h3',title+(Number.isInteger(points)?` · ${points} 分`:'')),textNode('small',`操作 ${r.moves} · 试机 ${r.tests} · 提示 ${r.hints} · 受阻 ${r.blocks}`));
     if(review)el.append(textNode('small',`支持 ${review.supported.map(k=>labels[k]).join('、')||'无'} · 遗漏 ${review.missed.map(k=>labels[k]).join('、')||'无'}`));el.append(list);grid.append(el)}
     pane('本次 · '+job[0],v.record,s.pass?{supported:s.supported,missed:s.missed}:null);
     const old=s.pass?repairArchive[picker.value]:null;
     if(old&&!LabRecord.sameRun(old.record,v.record))pane('存档 · '+old.title,old.record,old.review,old.points);
  }
  picker.onchange=draw;draw();
 };
})();
