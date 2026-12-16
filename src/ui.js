'use strict';
const $=id=>document.getElementById(id);
const paths={book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',box:'M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10',tool:'M14 4a6 6 0 0 0-3 7l-9 8 3 3 9-9a6 6 0 0 0 7-8l-4 4-3-3 3-4z',clock:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 7v5l4 2',help:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M9 9a3 3 0 1 1 4 3l-1 2m0 3h.1',plus:'M5 12h14M12 5v14',minus:'M5 12h14',focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 12h6M12 9v6',tag:'M3 3h9l10 10-9 9L3 12zM8 8h.1',undo:'M8 4 2 10l6 6M2 10h12q8 0 7 9',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',bulb:'M9 18h6v-2a7 7 0 1 0-6 0zM10 22h4',power:'M12 2v10M6 5a9 9 0 1 0 12 0',v:'M2 4h20v13H2zM12 17v4m-5 0h10',p:'M8 3v6m8-6v6M5 9h14v2a7 7 0 0 1-14 0zM12 18v4',a:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M8 12h8m-4-4v8',l:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',g:'M1 4h3v14h18V6H4M7 18v3h9M7 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0m7 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0'};
function icon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.a}"/></svg>`}
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i)+b.innerHTML);
let mode=0,ticket=0,session,showTags=true,course='gpu';
const sessions=new Map(),dialog=document.querySelector('dialog');
const options=(pairs)=>pairs.map(([id,title])=>`<option value="${id}">${title}</option>`).join('');
const category=Object.entries(titles);$('modulePick').innerHTML=options(category);
// The level controls the assistance, not the stored user preference.
const directRepair=()=>isRepair()&&ticketLevel()>=2;
const blindRepair=()=>isRepair()&&ticketLevel()===3;
const showPoints=()=>showTags&&!blindRepair();
const needsPlacement=k=>k&&stored(k)&&!session.s[k]&&!!window.syncScene;
function requestAction(k){if(needsPlacement(k))return window.locateSeat(k);act(k)}
function serviceParts(ids){
 if(ids.includes('back')&&ids.includes('front')&&ids.includes('top'))return body;
 const covers=['glass1','glass2','glass'];
 if(ids.some(id=>/^fan[123]/.test(id)))covers.push('front');
 if(ids.includes('cool'))covers.push('top');
 if(ids.includes('psu')||ids.includes('board'))covers.push('back');
 return covers;
}
function plan(){
 const ids=lessons[course];return session.closed&&!ids.includes('glass')?[...serviceParts(ids),...ids]:ids;
}
function fresh(){const closed=true,s=initial(closed,isRepair()?activeJob()[1]:[]);
 return {s,closed,group:mode?'gpu':'case',follow:!mode,past:[],log:[],hints:0,msg:'',type:'',out:false,result:'',condition:LabRecord.empty(),record:LabRecord.newRecord()}}
$('manual').insertAdjacentHTML('beforebegin','<div id="accessRow"><button id="openCase">打开检修面板</button><button id="available">可操作项</button></div>');
$('available').onclick=()=>{
 if(mode!==1||isRepair())return;
 openInfo('当前可操作项','');dialog.dataset.kind='available';
 const root=$('copy'),help=document.createElement('p');
 help.textContent='按当前固定、连接和运动路径筛选。选择动作后可进入特写，按 Esc 取消。';root.append(help);
 for(const [group,title] of category){
  const ready=modules[group].filter(k=>!guard(session.s,k));if(!ready.length)continue;
  const h=document.createElement('h3'),row=document.createElement('div');h.textContent=title;row.className='diagActions';
  for(const k of ready){
   const button=document.createElement('button');button.textContent=name(k,session.s);button.dataset.part=k;
   button.onclick=()=>{
    dialog.close();session.group=group;session.follow=false;render();
     const focus=$('focus-'+k);if(needsPlacement(k))window.locateSeat(k);else if(focus)focus.click();else $(k).focus();
   };
   row.append(button);
  }
  root.append(h,row);
 }
};
$('openCase').onclick=()=>{
 if(directRepair())return;
 const v=session,ids=mode?modules[v.group]:plan(),covers=serviceParts(ids);
 if(!mode&&!covers.includes(nextPart()))return;
 // The shortcut can remove a cover. Reinstallation still requires a gesture.
 if(window.syncScene&&(!mode?!v.s[nextPart()]:!covers.some(k=>v.s[k])))return;
 const opening=mode?covers.some(k=>v.s[k]):v.s[nextPart()],todo=(opening?covers:covers.slice().reverse()).filter(k=>v.s[k]===opening);
 let s=v.s;for(const k of todo){const why=guard(s,k);if(why)return say(why,'warn');s=apply(s,k)}
 checkpoint();v.s=s;v.result='';v.record.closed=false;
 if(!mode&&plan().every(k=>!s[k]))v.out=true;
 const n=nextPart();if(v.follow&&n)v.group=owner(n);
 const desc=(opening?'已打开':'已装回')+' · '+todo.map(k=>labels[k]).join('、');LabRecord.record(v,'access',desc);say(desc);
};
$('quickStep').onclick=()=>{if(!mode){const k=nextPart();if(k)requestAction(k)}};
$('course').insertAdjacentHTML('beforebegin','<div id="difficulty" role="group" aria-label="检修难度"></div>');
function showLevels(){
 const row=$('difficulty');row.hidden=!isRepair();row.replaceChildren();if(!isRepair())return;
 const current=ticketLevel();
 for(const n of [1,2,3]){
  const btn=document.createElement('button');btn.dataset.level=n;btn.textContent=n?levelNames[n]:'无故障';
  btn.setAttribute('aria-pressed',current===n);
  btn.onclick=()=>{
   if(n===current)return;
   ticket=ticketsAt(n)[0];
   select(mode);
  };row.append(btn);
 }
}
function select(i,reset=false){
 mode=i;const id=practiceID(i,course,ticket);
 session=reset?fresh():sessions.get(id)||fresh();sessions.set(id,session);
 showLevels();$('course').hidden=mode===1;
 const fixed=ticketsAt(ticketLevel()).map(j=>[j,jobs[j][0]]);
 if(mode===2){
  if(sessions.has('job'+randomSlot))fixed.push([randomSlot,(ticketLevel()===challengeLevel?'':'继续 · ')+jobSpec(randomSlot)[0]]);
  const old=legacyTicketAt(ticketLevel());if(old!==null)fixed.push([old,'历史 · '+jobSpec(old)[0]]);
  fixed.push(['new','生成随机检修题…']);
 }
 $('course').innerHTML=options(mode===2?fixed:[['all','整机拆至骨架 → 复装'],...category]);
 $('course').value=mode===2?ticket:course;render();
}
function say(msg,type='',add=true){Object.assign(session,{msg,type});if(add)session.log.unshift(msg);render()}
function nextPart(){
 if(mode)return null;
 const {s,out,closed}=session,ready=k=>!guard(s,k);
 if(!out){
  const work=plan().filter(k=>s[k]);
  const next=work.find(ready);if(next)return next;
  // An older open-case lesson can be resumed with a panel reattached.
  if(work.length)return serviceParts(work).find(k=>s[k]&&ready(k))||work[0];
 }
 // Free exploration can change objects outside the lesson. Resolve the whole
 // interior first, including any cover that was put back too early.
 const remaining=[...assembly].reverse().filter(k=>!body.includes(k)&&!s[k]);
 if(remaining.length){
  if(s.glass&&remaining.some(k=>k!=='v'))return ['glass1','glass2','glass'].find(k=>s[k]&&ready(k));
  if(s.front&&remaining.some(k=>/^fan[123]/.test(k)))return 'front';
  if(s.back&&remaining.some(k=>k==='board'||owner(k)==='psu'))return 'back';
  if(s.top&&remaining.some(k=>k.startsWith('rad')))return 'top';
  if(!s.paste&&s.cool){
   if(s.top)return 'top';
   return modules.cool.find(k=>s[k]&&ready(k));
  }
  const next=remaining.find(k=>!(k==='cool'&&!s.paste)&&ready(k));
  if(next)return next;
  return remaining[0];
 }
 return (closed?[...body].reverse():body).find(k=>s[k]!==closed&&ready(k));
}
function checkpoint(){const {s,out,result,group,condition,past}=session;past.push({s,out,result,group,condition:LabRecord.condition(condition)});if(past.length>180)past.shift()}
function lessonOnly(k){return !mode&&session.follow&&k!==nextPart()}
function act(k){
 if(lessonOnly(k))return say('请按上方课程提示完成当前步骤。自由拆装可切换到「自由试错」。','warn',false);
 const {s}=session,reason=guard(s,k);
 if(reason){LabRecord.record(session,'blocked',name(k,s)+'受阻 · '+reason,k);return say(reason,'warn')}
 checkpoint();session.s=apply(s,k);session.result='';session.record.closed=false;
 LabRecord.record(session,'action',name(k,s),k,{on:session.s[k]});
 if(!mode&&plan().every(id=>!session.s[id]))session.out=true;
 const n=session.follow?nextPart():null;if(mode===0&&n&&session.group!==owner(n)){session.group=owner(n);$('keys').scrollTop=0}
 say(name(k,s)+'完成。'+(session.s[k]&&auto[k]?'卡扣已锁定。':''));globalThis.labTourAction?.(k,session.s[k])}
function restored(){return keys.every(k=>session.s[k]===(!body.includes(k)||session.closed))}
function test(){const r=diagnose(session.s,session.condition);session.result=r.text;let msg=r.text;
 LabRecord.record(session,'test',r.text+' · '+r.peak.toFixed(0)+' W 峰值 · 起始 CPU '+session.condition.cpu.toFixed(1)+' °C','',{code:r.code});
 if(r.code==='OK'&&mode===0&&(!session.out||!restored()))msg+='。请完成本课的拆装，并恢复初始配置。';
 if(r.code==='OK'&&isRepair()){
  const job=activeJob(),score=LabRecord.score(session,job);
  msg+=`。工单已解决 · ${score.points} 分。原异常涉及`+job[1].map(k=>labels[k]).join('、')+'。';
  LabRecord.archive(session,job,score);
 }
 say(msg+' 已断电。',r.code==='OK'?'ok':'warn')}
function render(){
 const n=nextPart(),direct=directRepair(),placing=needsPlacement(n);
 if(!mode){session.follow=true;if(n)session.group=owner(n)}
 const {s,out,group,closed,msg,past,type,result}=session,done=result&&diagnose(s,session.condition).code==='OK'&&(mode||out&&restored());
 $('modulePick').hidden=$('keys').hidden=!mode||direct;
 $('partRow').hidden=direct;
 $('lessonPhase').hidden=!!mode;$('lessonPhase').textContent=done?'课程完成':!n?'验证阶段':out?'复装阶段':'拆卸阶段';
 $('quickStep').hidden=!!mode||!n||!!placing;$('quickStep').textContent=n?'快速完成 · '+name(n,s):'';
 $('manual').hidden=direct||!window.syncScene||(!mode&&!n);
 $('partRow').classList.toggle('guided',!mode);
 const idsInCourse=plan(),manualReturn=idsInCourse.filter(k=>!Object.values(auto).includes(k)),total=idsInCourse.length+manualReturn.length+1;
 const progress=done?total:out?idsInCourse.length+manualReturn.filter(k=>s[k]).length:idsInCourse.filter(k=>!s[k]).length;
 const graded=isRepair();
 $('module').textContent=!mode?'LESSON　'+progress+' / '+total:mode===1?'自由试错　/　OPL–01':'维修工单　/　'+levelNames[ticketLevel()];
 $('title').textContent=graded?activeJob()[0]:mode?'自由拆装与试错':(titles[course]||'整机')+'拆卸与复装';
 $('progress').innerHTML=mode?'':`<i style="background:linear-gradient(90deg,var(--a) ${100*progress/total}%,#334153 0)"></i>`;
 $('goal').textContent=done?'✓ 验证通过':direct?'在主机上排查故障':graded?'逐项检查，每次调整后试机':mode===1?'自由切换下方部件':n?name(n,s):'模拟试机';
 $('detail').textContent=done?'已恢复正常。可查看记录或切换练习。':direct?(!window.syncScene?'请启用 WebGL 2 后点选机箱，或切换至入门练习。':blindRepair()?'挑战模式不显示点位。旋转、缩放主机，直接点选部件取证。':'直接点选主机取证。用画面下方的「交互点」开关查看当前可操作的位置。'):graded?'先试机或用诊断台取证，修好后再次试机验证。':mode===1?'自由选择拆装顺序，试机观察不同连接和装配状态的影响。':n?guard(s,n)||(n==='stand'&&s.stand?'托垫已降下。握住支架底座，沿标记移出并放入托盘。':catalog[n].tip):'确认所有固定和连接后，模拟试机。';
 $('note').textContent=msg||(direct?'点选结果会记入「现场记录与假设」。':graded?'选择部件检查，按「提示」可获得线索。':mode?'右侧取景框进入手动特写，文字按钮快速操作。':placing?'将托盘零件拖到安装位，松手后按特写提示完成安装。':n?'按提示完成当前动作。也可用「快速完成」直接执行这一步。':'拆装完成。请模拟试机验证。');$('note').className=type;$('undo').disabled=!past.length;$('swap').hidden=mode!==2;
 Array.from($('modes').children).forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));$('modulePick').value=group;
 for(const k of keys){const b=$(k),row=b.closest('.pair')||b;if(row!==b)b.style.display='';row.style.display=owner(k)===group?'':'none';b.className=k===n?'active':'';
 const hide=graded&&!done&&window.syncScene;if(b.dataset.status===`${s[k]}:${!!hide}`)continue;b.dataset.status=`${s[k]}:${!!hide}`;b.innerHTML=icon(k.length===1?k:catalog[k].kind==='screw'?'a':catalog[k].kind==='wire'?'p':'box')+(hide?labels[k]:name(k,s))+'<span>'+(hide?'检查':s[k]?'就位':stored(k)?'在托盘':'已解除')+'</span>';
  b.onclick=()=>hide?$('focus-'+k).click():requestAction(k)}
 const bins=tray.filter(k=>!s[k]&&(closed||!body.includes(k)||owner(k)===group));
 const list=$('bins'),left=list.scrollLeft;
 const cards=bins.map(k=>{
  const b=document.createElement('button');b.id='bin'+k;b.dataset.part=k;
  b.disabled=!mode&&n!==k;b.title=b.disabled?'请先完成当前步骤':window.syncScene?'拖至安装位，在特写中手动安装':'用文字按钮操作';
  b.onclick=()=>window.locateSeat?.(k);
  const label=document.createElement('span');label.textContent=labels[k];b.append(label);
  return window.trayModels?.card(k,b)||b;
 });
 list.replaceChildren(...cards);$('count').textContent=bins.length+' 件';list.scrollLeft=left;
 const current=placing&&$('bin'+n);if(current)list.scrollLeft+=current.getBoundingClientRect().left-list.getBoundingClientRect().left-8;
 $('trayTip').textContent=!bins.length?'':window.syncScene?'拖至安装位 · 手动安装':'使用文字按钮安装';
 $('available').hidden=mode!==1;
 const covers=serviceParts(mode?modules[group]:plan());
 $('openCase').hidden=direct||(!mode&&!covers.includes(n))||!!window.syncScene&&!(mode?covers.some(k=>s[k]):s[n]);
 $('accessRow').hidden=$('openCase').hidden&&$('available').hidden;
 $('openCase').textContent=(mode?covers.some(k=>s[k]):s[n])?'打开检修面板':'装回检修面板';
 if(!mode&&session.follow&&n&&out&&(!idsInCourse.includes(n)||s[n])){
  $('detail').textContent=(s[n]?'复装路径受阻，需要先解除遮挡。':'发现课程外尚未恢复的部件。')+catalog[n].tip;
 }
 $('manual').textContent=placing?(showPoints()?'定位安装位 · ':'手动安装 · ')+labels[n]:graded?'选择部件检查':mode===1?'手动操作 · '+titles[group]:n?'动手操作 · '+name(n,s):'模拟试机';
 $('tags').hidden=blindRepair()||!window.syncScene;
 $('tags').setAttribute('aria-pressed',String(showPoints()));$('tagStatus').textContent=showPoints()?'开':'关';
 $('tags').title=showPoints()?'隐藏当前交互点':'显示当前可操作的点位';
 window.updateInstruments?.();window.saveProgress?.();window.syncScene?.(s,showPoints()&&mode===0&&session.follow?n:null)
}
for(const id of keys){const b=document.createElement('button');b.id=id;$('keys').append(b)}
Array.from($('modes').children).forEach((b,i)=>b.onclick=()=>select(i));
$('course').onchange=e=>{
 if(mode===2&&e.target.value==='new'){e.target.value=ticket;$('randomJob').click();return}
 if(mode===2)ticket=+e.target.value;else course=e.target.value;select(mode);
};
$('modulePick').onchange=e=>{if(!mode||directRepair())return;session.group=e.target.value;session.follow=false;render();$('keys').scrollTop=0};
$('tags').onclick=()=>{if(blindRepair())return;showTags=!showTags;render()};$('undo').onclick=()=>{if(session.past.length){const group=session.group;Object.assign(session,session.past.pop());if(!session.follow)session.group=group;session.record.closed=false;LabRecord.record(session,'undo','撤销上一次状态变更');say('已撤销。'+session.result)}};
 $('swap').onclick=()=>{const ids=ticketsAt(ticketLevel());ticket=ids[(ids.indexOf(ticket)+1)%ids.length]??0;select(2)};
 $('reset').onclick=()=>select(mode,true);$('boot').onclick=test;
 function guidedHint(k){
  if(!k)return '确认所有连接已恢复后，点「模拟试机」完成验证。';
  if(needsPlacement(k))return '将「'+labels[k]+'」从托盘拖到对应位置。松手进入特写，'+(catalog[k].kind==='screw'?'沿圆环顺时针拧紧。':'再沿虚线把零件推到位。');
  const {s}=session,kind=catalog[k].kind;
  const help=kind==='screw'?(s[k]?'沿圆环逆时针转动，可以分次拧松。':'沿圆环顺时针转动，完成后检查固定状态。'):
   kind==='clip'?'卡扣行程很短，按箭头方向拖动即可。':'从实心点沿标记拖到空心圈，吸附后松开。';
  return name(k,s)+' · '+(window.syncScene?'点「动手操作」进入特写。'+help:'点「快速完成」执行当前步骤。');
 }
 $('hint').onclick=()=>{const msg=mode?diagnose(session.s,session.condition).hint:guidedHint(nextPart());LabRecord.record(session,'hint',msg);say(msg,'',false)};
 function openInfo(t,c){delete dialog.dataset.kind;$('heading').textContent=t;$('copy').textContent=c;dialog.showModal()}
 $('close').onclick=()=>dialog.close();$('history').onclick=()=>{
  if(isRepair()&&session.result&&diagnose(session.s,session.condition).code==='OK')window.openPCReview?.();
  else if(typeof window.openPCRecord==='function')window.openPCRecord();
  else openInfo('操作记录',session.log.map((m,i)=>(session.log.length-i)+'　'+m).join('\n')||'尚无操作');
 };
$('help').onclick=()=>window.openOpenPCHelp(window.I18n.locale());
$('guideTour').onclick=()=>window.startLabTour(window.I18n.locale());
select(0);
