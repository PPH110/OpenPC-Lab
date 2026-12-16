// Interactive guidance leaves the workbench usable and preserves its place when collapsed.
(() => {
 'use strict';
 const storageKey='openpc-lab:onboarding:v1';
 const pick=s=>document.querySelector(s);
 const steps=[
  ['gallery','#view canvas','拖动主机，换个角度','Orbit the PC','拖动主机看看背面。滚轮或双指可以缩放，双击可恢复视角。宽屏的模块栏在左侧，窄屏点左上角「模块」。','Drag the PC to see the back. Scroll or pinch to zoom, and double-click to reset. Use the left rail or the Modules menu on small screens.','rotate'],
  ['guided','#hint','看懂当前步骤','Read the next step','点「提示」看看如何取下侧板螺丝。引导教学一次只开放当前动作，课程可在右侧切换。','Select Hint to learn how to remove the panel screw. A guided lesson offers one action at a time. The course selector switches lessons.','click'],
  ['guided','#manual','亲手拧下第一颗螺丝','Loosen the first screw by hand','点「动手操作」，沿圆环逆时针转动，再松手确认。提示会自动收起，不挡住模型。拧下后继续托盘教学。','Select Hands-on operation, turn counterclockwise around the ring and release to confirm. The guide collapses to keep the model clear and continues when the screw is removed.','manual'],
  ['tray','#binglass1','把螺丝装回去','Reinstall the screw','拖动托盘中的螺丝到原孔位，松手进入特写，再沿圆环顺时针拧紧。你也可以先点击卡片定位。','Drag the tray screw to its hole, release for the close-up, then turn clockwise to tighten. Click the card first if you need to locate the hole.','tray'],
  ['free','#tags','自己决定拆装顺序','Explore at your own pace','自由试错不计分。点「交互点」开关，看看主机上哪些位置可以操作。卡住时可查看「可操作项」，也能撤销。','Free Exploration has no score. Toggle the markers on the PC. Available Actions shows what is possible, and Undo reverses a step.','click'],
  ['free','#boot','模拟试机','Test the build','点「模拟试机」检查连接。试机结束会自动断电。实际练习中若有多个故障，修复一处后再试一次。','Run a simulated test to check the connections. Power turns off afterwards. Test again after each repair to uncover the next fault.','click'],
  ['play','#journal','读懂启动时间轴','Read the startup timeline','打开「查看启动过程」，点「开始启动」。试试 0.5× 慢放、暂停或倒放，再关闭窗口继续。','Open the startup timeline and start playback. Try half speed, pause or reverse, then close the window to continue.','dialog'],
  ['repair','#difficulty','选择排查难度','Compare repair levels','试着切换难度。入门保留检查列表，进阶要点选主机，挑战还会隐藏交互点。每档都有固定题，也可以按编号出题。','Try another level. Beginner includes a checklist. Intermediate uses the PC itself. Challenge also hides markers. Each level offers fixed and seeded tickets.','click'],
  ['care','#instruments','先取证，再维修','Gather evidence first','打开诊断台，试用自检读码器，再关闭窗口。在正式练习中，引用测量结果提出假设。冷却用于解除过热锁定，换件用于恢复健康度。','Open Diagnostics and try a POST reading. Close it to continue. Cite measurements in a hypothesis. Cooling clears a thermal lock. Replacement restores part health.','dialog'],
  ['lab','#load','调整运行负载','Change the workload','拖动 CPU 负载。GPU 默认跟随变化。运行实验共有 15 个参数，点「开始实验」后才会记录温度、功耗和风量。','Move the CPU load slider. GPU load follows by default. The experiment has 15 controls. Sampling starts only when you start the experiment.','input'],
  ['cut','#spread','展开结构剖面','Explore a cutaway','拖动「分层距离」，看看内部结构。10 种剖面都能上下左右转动和缩放。元件可单独查看，剖面托盘与整机分开。','Move the layer slider to expose the parts. All ten cutaways allow orbit, tilt and zoom. Their trays are independent of the PC.','input'],
  ['look','#presets','试一套配色','Try a new look','选一套主题预览机箱和灯光。还有六款机箱和五种灯效可搭配。教程结束后会恢复你原来的外观。','Pick a theme to preview its case and lighting. Mix six case styles with five lighting modes. Your own settings return when you leave.','click'],
  ['save','#saves','保存与回看','Saves and history','练习会自动保存。用「存档」导出 JSON，换设备后可导入。用「记录」复查动作和证据。清空所有进度需要再次确认。','Progress saves automatically. Export JSON in Saves to transfer it to another device. History lists actions and evidence. Clearing all progress requires confirmation.','info'],
  ['end','#help','现在可以独立练习了','Ready to explore','完成后回到原来的页面。右上角「帮助」有图文目录，随时可重开本教程。建议先试显卡课程。','Finish to return to your original page. Help contains the illustrated manual and a link to repeat this tour. The graphics card lesson is a good place to start.','info']
 ];
 let current=null;
 const progressKey='openpc-lab:tour-progress:v1';
 function remember(status){try{localStorage.setItem(storageKey,status)}catch{}}
 function seen(){try{return ['later','skipped','finished','active'].includes(localStorage.getItem(storageKey))}catch{return false}}
 function savedStep(){try{const value=Number(localStorage.getItem(progressKey));return Number.isInteger(value)&&value>=0&&value<steps.length?value:0}catch{return 0}}
 function sandbox(){
  const old={map:new Map(sessions),course,mode,ticket,showTags,challengeLevel,challengeSeed,legacySeeds,repairArchive,page,lastSection,
   editing:document.body.classList.contains('editing'),style:styleSettings,section:{...sectionPos.boardView},scroll:scrollY,canSave};
  flush();canSave=false;sessions.clear();repairArchive=[];legacySeeds={};styleSettings={...styleSettings};
  course='gpu';ticket=0;showTags=true;select(0,true);
  return ()=>{
   try{
    setPage('bench');lastSection=old.lastSection;Object.assign(sectionPos.boardView,old.section);
    styleSettings=old.style;styleNow(false);restore(old);
    if(old.page==='gallery')showroom(old.editing);else setPage(old.page);
    window.scrollTo(0,old.scroll);
   }finally{clearTimeout(saving);canSave=old.canSave}
  };
 }
 function enter(route,previous){
  if(route==='gallery')return showroom();
  if(route==='look')return showroom(true);
  if(route==='lab')return setPage('monitor');
  if(route==='cut')return setPage('boardView');
  const repair=route==='repair'||route==='care';
  if(repair){if(previous!=='repair')ticket=0;select(2);setPage('bench');return}
  if(route==='tray'){
   if(!sessions.has('free')){const copy=JSON.parse(JSON.stringify(session));copy.follow=false;copy.group='gpu';sessions.set('free',copy)}
   select(1);setPage('bench');if(session.s.glass1)act('glass1');return;
  }
  select(route==='free'?1:0);
  if(route==='guided'&&current.index===2&&!session.s.glass1)select(0,true);
  setPage('bench');
 }
 const local=(zh,en)=>current.lang==='en'?en:zh;
 function button(id,label,fn){const el=document.createElement('button');el.type='button';el.id=id;el.textContent=label;el.onclick=fn;return el}
 function placeCard(s){
  if(!s.position)return;
  const r=s.card.getBoundingClientRect(),w=r.width||r.right-r.left,h=r.height||r.bottom-r.top;
  const x=Math.max(8,Math.min(s.position.x,innerWidth-w-8)),y=Math.max(8,Math.min(s.position.y,innerHeight-h-8));
  s.position={x,y};s.card.classList.add('moved');
  Object.assign(s.card.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto',transform:'none'});
 }
 function fit(){
  if(!current)return;const s=current,{target,card,spot}=s;
  placeCard(s);
  if(s.collapsed||!target||!target.isConnected){spot.hidden=true;return}
  const r=target.getBoundingClientRect(),gap=5,top=Math.max(3,r.top-gap),left=Math.max(3,r.left-gap);
  const width=Math.min(innerWidth-3,r.right+gap)-left,height=Math.min(innerHeight-3,r.bottom+gap)-top;
  spot.hidden=width<=0||height<=0;
  Object.assign(spot.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
  if(!s.position)card.classList.toggle('above',!!s.autoAbove);
 }
 function makeHandle(s,signal){
  const handle=document.createElement('div');handle.id='tourDrag';handle.tabIndex=0;handle.setAttribute('role','button');
  handle.textContent=local('⠿ 拖动提示框','⠿ Drag guide');
  handle.setAttribute('aria-label',local('拖动提示框，方向键移动，Home 复位','Drag the guide, or move with arrow keys. Home resets its position.'));
  let drag;
  handle.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false||e.button!=null&&e.button!==0)return;e.preventDefault();e.stopPropagation();
   const r=s.card.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
   handle.setPointerCapture(e.pointerId);
  },{signal});
  handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;
   s.position={x:drag.left+e.clientX-drag.x,y:drag.top+e.clientY-drag.y};placeCard(s);
  },{signal});
  const finish=e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId)};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(type,finish,{signal});
  handle.addEventListener('keydown',e=>{
   if(e.key==='Home'){e.preventDefault();resetPosition(s);return}
   const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;
   e.preventDefault();e.stopPropagation();const r=s.card.getBoundingClientRect(),step=e.shiftKey?40:12;
   s.position={x:r.left+d[0]*step,y:r.top+d[1]*step};placeCard(s);
  },{signal});return handle;
 }
 function autoPlacement(s){const r=s.target?.getBoundingClientRect();s.autoAbove=!!r&&r.top>innerHeight*.5}
 function resetPosition(s){s.position=null;s.card.classList.remove('moved');for(const k of ['left','right','top','bottom','transform'])s.card.style[k]='';autoPlacement(s);fit()}
 function done(){
  if(!current||current.index<0)return;current.completed.add(current.index);
  if(current.collapsed)return;
  const note=$('tourFeedback');if(note)note.textContent=local('✓ 已完成，可以继续','✓ Done. Continue when ready.');
  current.card.dataset.done='true';
 }
 function collapse(){
  if(!current||current.index<0||current.collapsed)return;
  const s=current;s.collapsed=true;s.step?.abort();s.step=new AbortController();s.spot.hidden=true;s.root.dataset.collapsed='true';
  s.fullPosition=s.position;s.position=null;for(const k of ['left','right','top','bottom','transform'])s.card.style[k]='';s.card.classList.remove('above','moved');
  const title=document.createElement('span');title.id='tourCompactTitle';title.textContent=(s.index+1)+' / '+steps.length+' · '+local(steps[s.index][2],steps[s.index][3]);
  s.card.setAttribute('aria-labelledby','tourCompactTitle');s.card.removeAttribute('aria-describedby');
  const actions=document.createElement('div');actions.className='tourLine';
  actions.append(button('tourResume',local('继续教程','Continue guide'),resume),button('tourNext',local('下一步','Next'),()=>go(s.index+1)),button('tourLeave',local('退出并返回原练习','Exit to original exercise'),()=>end('skipped')));
  s.card.replaceChildren(makeHandle(s,s.step.signal),title,actions);fit();
 }
 function resume(){
  if(!current)return false;const s=current;s.collapsed=false;s.position=s.fullPosition||s.position;s.root.dataset.collapsed='false';
  s.fullPosition=null;
  // Expanding the guide never selects a module, resets a session or closes the hand gesture.
  paint(false);return true;
 }
 function end(status){
  const state=current;if(!state)return;current=null;
  state.events.abort();state.step?.abort();state.root.remove();document.body.classList.remove('tour-running');
  if(status){remember(status);if(status==='finished')try{localStorage.setItem(progressKey,'0')}catch{}}state.restore?.();
  if(state.previous?.isConnected)state.previous.focus({preventScroll:true});
 }
 function go(index){
  if(index>=steps.length){end('finished');return}
  const s=current,previous=steps[s.index]?.[0];s.index=index;s.collapsed=false;s.root.dataset.collapsed='false';
  if(s.fullPosition){s.position=s.fullPosition;s.fullPosition=null}
  s.step?.abort();s.step=new AbortController();
  if(index>=0){
   if(!s.restore)s.restore=sandbox();
   enter(steps[index][0],previous);remember('active');try{localStorage.setItem(progressKey,String(index))}catch{}
  }
  paint();
 }
 function restart(){
  const s=current;if(!s)return;
  setPage('bench');sessions.clear();repairArchive=[];legacySeeds={};course='gpu';ticket=0;showTags=true;select(0,true);
  s.completed.clear();go(0);
 }
 function paint(scroll=true){
  const s=current,{index,root,card,spot}=s,step=steps[index],last=index===steps.length-1;
  card.setAttribute('aria-labelledby','tourTitle');card.setAttribute('aria-describedby','tourDesc');
  s.step?.abort();s.step=new AbortController();const signal=s.step.signal;
  const welcome=index<0;root.dataset.step=String(index);root.lang=s.lang==='en'?'en':'zh-CN';
  const language=button('tourLang',local('English','中文'),()=>{s.lang=local('en','zh');I18n.setLocale(s.lang);paint(false)});
  const dismiss=()=>welcome?end('later'):collapse();
  const close=button('tourExit','×',dismiss);close.setAttribute('aria-label',welcome?local('稍后再说','Later'):local('收起提示，继续操作','Collapse guide and keep practicing'));
  const topline=document.createElement('div');topline.className='tourLine';
  const kicker=document.createElement('span');kicker.textContent=welcome?'OPENPC LAB   /   OPL–01':local('演示练习','PRACTICE')+'   '+(index+1)+' / '+steps.length;
  topline.append(kicker,language,close);
  const title=document.createElement('h2'),desc=document.createElement('p');title.id='tourTitle';desc.id='tourDesc';
  title.textContent=welcome?local('欢迎来到 OpenPC Lab','Welcome to OpenPC Lab'):local(step[2],step[3]);
  desc.textContent=welcome?local('拖动提示框到合适的位置，跟着实际操作熟悉工作台。× 只收起提示，保留当前页面和进度。','Move this guide out of the way and try the real controls. The × button collapses it and keeps your current page and step.'):local(step[4],step[5]);
  const actions=document.createElement('div');actions.className='tourLine';
  const feedback=document.createElement('p');feedback.id='tourFeedback';feedback.setAttribute('role','status');
  card.dataset.done=String(s.completed.has(index));if(!s.position)card.classList.remove('above');card.replaceChildren(makeHandle(s,signal),topline,title,desc);
  s.target=null;spot.hidden=true;
  if(welcome){
   actions.append(button('tourLater',local('稍后再说','Later'),dismiss),button('tourStart',local('开始新手教程','Start tour'),()=>go(0)));
  }else{
   const type=step[6],prev=button('tourPrev',local('上一步','Back'),()=>go(index-1));prev.disabled=index===0;
   actions.append(button('tourSkip',local('收起并操作','Collapse to practice'),collapse),prev,button('tourNext',last?local('完成','Finish'):local('下一步','Next'),()=>go(index+1)));
   s.target=$('stage').classList.contains('closeup')?pick('#hand'):pick(step[1]);
   if(!s.target||!s.target.getClientRects().length){s.target=null;feedback.textContent=local('当前设备未显示此控件，可以继续。','This control is unavailable here. You can continue.')} 
   else{
    const el=s.target;if(scroll)el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    if(type==='rotate'){
     let p;el.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY]},{signal});
     el.addEventListener('pointermove',e=>{if(p&&Math.hypot(e.clientX-p[0],e.clientY-p[1])>6)done()},{signal});
     el.addEventListener('pointerup',()=>p=null,{signal});el.addEventListener('wheel',done,{signal,passive:true});
    }else if(type==='dialog')dialog.addEventListener('close',done,{signal,once:true});
    else if(type==='tray')el.addEventListener('pointerdown',e=>{if(e.isPrimary!==false&&e.button===0)collapse()},{signal,passive:true});
    else if(type==='manual')el.addEventListener('click',collapse,{signal,once:true});
    else if(type!=='info')el.addEventListener(type,done,{signal,once:true});
    feedback.textContent=s.completed.has(index)?local('✓ 已完成，可以继续','✓ Done. Continue when ready.'):local('页面可以直接操作。可拖动或收起提示框。','The workbench stays interactive. Drag or collapse the guide to make room.');
   }
   card.append(feedback);
   const extras=document.createElement('div');extras.className='tourOptions';
   extras.append(button('tourResetPosition',local('复位提示框','Reset position'),()=>resetPosition(s)),button('tourRestart',local('从头开始','Restart tour'),restart),button('tourLeave',local('退出并返回原练习','Exit to original exercise'),()=>end('skipped')));card.append(extras);
  }
  card.append(actions);card.scrollTop=0;if(scroll)autoPlacement(s);fit();requestAnimationFrame(()=>{if(current===s)fit()});
  $(welcome?'tourStart':'tourNext').focus({preventScroll:true});
 }
 function open(lang,index){
  if(current){current.lang=lang==='en'?'en':'zh';if(current.collapsed)return resume();return false}
  if(dialog.open)return false;
  if(endExperiment||$('stage').classList.contains('closeup')){
   openInfo(lang==='en'?'Before starting the tour':'开始教程前',lang==='en'?'Pause the experiment or exit the close-up, then open Tour again.':'请先暂停运行实验或退出操作特写，再打开新手教程。');return false;
  }
  const root=document.createElement('div'),card=document.createElement('div'),spot=document.createElement('div');
  root.id='lab-tour';root.setAttribute('translate','no');card.id='tourCard';spot.id='tourSpot';spot.setAttribute('aria-hidden','true');
  card.setAttribute('role','region');card.setAttribute('aria-labelledby','tourTitle');card.setAttribute('aria-describedby','tourDesc');
  const events=new AbortController(),signal=events.signal;current={root,card,spot,lang:lang==='en'?'en':'zh',events,previous:document.activeElement,index,completed:new Set(),position:null,collapsed:false};
  document.body.classList.add('tour-running');root.append(spot,card);document.body.append(root);
  // During a lesson no capture guard blocks the model, hand panel, tray or other controls.
  document.addEventListener('keydown',e=>{
   if(dialog.open||$('stage').classList.contains('closeup'))return;
   if(e.key==='Escape'&&!current.collapsed){e.preventDefault();e.stopImmediatePropagation();current.index<0?end('later'):collapse()}
  },{capture:true,signal});
  document.addEventListener('i18n:change',e=>{
   const s=current,next=e.detail.locale;if(s.lang===next)return;s.lang=next;
   if(!s.collapsed){paint(false);return}
   s.root.lang=next==='en'?'en':'zh-CN';
   $('tourCompactTitle').textContent=(s.index+1)+' / '+steps.length+' · '+local(steps[s.index][2],steps[s.index][3]);
   $('tourResume').textContent=local('继续教程','Continue guide');$('tourNext').textContent=local('下一步','Next');
   $('tourLeave').textContent=local('退出并返回原练习','Exit to original exercise');
   $('tourDrag').textContent=local('⠿ 拖动提示框','⠿ Drag guide');
   $('tourDrag').setAttribute('aria-label',local('拖动提示框，方向键移动，Home 复位','Drag the guide, or move with arrow keys. Home resets its position.'));
  },{signal});
  window.addEventListener('resize',fit,{signal});window.addEventListener('scroll',fit,{capture:true,signal});
  try{go(index)}catch(error){end();throw error}return true;
 }
 window.labTourHandsChanged=(open,key)=>{if(open&&current&&current.index>=0&&!current.collapsed)collapse()};
 window.labTourAction=(key,on)=>{
  const state=current;if(!state)return;
  const match=state.index===2&&key==='glass1'&&!on||state.index===3&&key==='glass1'&&on;
  if(match){const index=state.index;done();requestAnimationFrame(()=>{if(current===state&&state.index===index)go(index+1)})}
 };
 window.startLabTour=(lang=I18n.locale())=>open(lang,savedStep());
 window.offerFirstLabTour=(lang=I18n.locale())=>!seen()&&open(lang,-1);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>window.offerFirstLabTour(),{once:true});
 else window.offerFirstLabTour();
})();
