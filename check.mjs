// Node 22+ and Microsoft Edge. Optional captures stay separate from curated documentation.
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const captureRoot=path.join(root,'artifacts','screenshots');
const writeCapture=(group,name,data)=>{const target=path.join(captureRoot,group);fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,name+'.png'),Buffer.from(data,'base64'))};
const dir=fs.mkdtempSync(path.join(root,'.edge-check-'));
const browser=spawn(process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0','--enable-unsafe-swiftshader','--use-angle=swiftshader','--user-data-dir='+dir,'--disk-cache-dir='+path.join(dir,'cache'),'about:blank'],{stdio:'ignore',env:{...process.env,TEMP:dir,TMP:dir,TMPDIR:dir}});
let socket,seq=0;
try{
 const info=path.join(dir,'DevToolsActivePort');for(let j=0;!fs.existsSync(info)&&j<160&&browser.exitCode===null;j++)await wait(100);
 if(!fs.existsSync(info))throw Error('Edge did not start, exit code '+browser.exitCode);
 const port=fs.readFileSync(info,'utf8').split('\n')[0].trim();
 const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);await once(socket,'open');
 const errors=[],pending=new Map();socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||JSON.stringify(m.params.exceptionDetails))};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,m=>m.error?reject(m.error):resolve(m.result));socket.send(JSON.stringify({method,params,id}))});
 const run=async expression=>{const m=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(m.exceptionDetails)throw Error(m.exceptionDetails.exception?.description||JSON.stringify(m.exceptionDetails));if(errors.length)throw Error(errors.join('\n'));return m.result.value};
 const until=async condition=>{for(let i=0;i<100;i++){if(await run(condition))return;await wait(120)}
  if(tourTest){console.log('TOUR TIMEOUT',await run(`(()=>{const card=$('tourCard'),r=card?.getBoundingClientRect(),n=$('tourNext')?.getBoundingClientRect();return {page,step:$('lab-tour')?.dataset.step,collapsed:$('lab-tour')?.dataset.collapsed,card:r?{x:r.x,y:r.y,w:r.width,h:r.height,scroll:card.scrollTop}:null,next:n?{x:n.x,y:n.y,w:n.width,h:n.height}:null,scrollY,active:document.activeElement?.id,trace:window.__tourClickTrace}})()`));await preview('tour-failure')}throw Error('Timed out: '+condition)};
 async function screenshot(group,name,options={}){
  const locale=await run(`window.I18n?.locale()`);
  try{
   if(locale&&locale!=='en')await run(`I18n.setLocale('en',false)`);
   await run('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))');
   writeCapture(group,name,(await send('Page.captureScreenshot',{format:'png',...options})).data);
  }finally{if(locale&&locale!=='en')await run(`I18n.setLocale(${JSON.stringify(locale)},false)`)}
 }
 const capture=async id=>{if(process.argv.includes('--workshop'))await screenshot('workshop',id)};
 const preview=async name=>{if(!process.argv.includes('--current'))return;await wait(340);await screenshot('current',name)};
 // All save operations in this suite use this run's isolated profile.
 async function checkControls(width){
  await run(`$('modes').children[0].click();$('reset').click();$('journal').click()`);
  assert(await run(`$('bootStatus').textContent==='待机'&&[...$('bootSpeed').options].map(o=>+o.value).join(',')==='0.5,1,1.25,1.5,2'`));
  await run(`$('bootSpeed').value='1.25';$('bootSpeed').dispatchEvent(new Event('change'));$('bootStart').click();$('bootSeek').value=6500;$('bootSeek').dispatchEvent(new Event('input'));$('bootReverse').click()`);
  await until(`+$('bootSeek').value<6400`);
  assert(await run(`$('bootPlay').click();$('bootReverse').textContent==='正放'&&dialog.scrollWidth<=dialog.clientWidth+1`));
  await preview('timeline-'+width);
  await run(`$('close').click();$('instruments').click()`);
  assert(await run(`$('cooldown').disabled&&$('replacePart').disabled&&$('coolInfo').textContent.includes('90')&&$('replaceInfo').textContent.includes('100%')`));
  assert(await run(`dialog.scrollWidth<=dialog.clientWidth+1`));await preview('care-'+width);
  await run(`$('close').click();setPage('boardView');$('whole').click();window.scrollTo(0,0)`);
  const [x,y]=await run(`(()=>{const r=$('view').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  if(width>900){
   for(const [type,dx,dy] of [['mousePressed',0,0],['mouseMoved',72,40],['mouseReleased',72,40]])await send('Input.dispatchMouseEvent',{type,x:x+dx,y:y+dy,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
  }else{
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
   for(const [type,dx,dy] of [['touchStart',0,0],['touchMove',72,40],['touchEnd',72,40]])await send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x:x+dx,y:y+dy}]});
  }
  await until(`sectionPos.boardView.angle<0&&sectionPos.boardView.pitch>sectionDefaultPitch`);await preview('orbit-'+width);
  assert(await run(`$('whole').click();sectionPos.boardView.angle===0&&sectionPos.boardView.pitch===sectionDefaultPitch`));
  await run(`setPage('bench');$('quickStep').click();flush();$('saves').click();$('clearSave').click()`);
  assert(await run(`document.activeElement===$('keepSave')&&dialog.scrollWidth<=dialog.clientWidth+1`));await preview('storage-'+width);
  assert(await run(`$('keepSave').click();!session.s.glass1&&!!localStorage.getItem(storageKey)`));
  assert(await run(`$('clearSave').click();$('confirmClear').click();$('close').click();flush();session.s.glass1&&sessions.size===1&&!repairArchive.length&&localStorage.getItem(storageKey)===null`));
  console.log('PASS playback controls, care text, section orbit and optional save clearing',width);
 }
 const tourTest=process.argv.includes('--tour');
 async function checkTour(width){
  async function pointer(type,x,y){
   if(width<900){const touchType={mousePressed:'touchStart',mouseMoved:'touchMove',mouseReleased:'touchEnd'}[type];await send('Input.dispatchTouchEvent',{type:touchType,touchPoints:type==='mouseReleased'?[]:[{x,y,id:1}]})}
   else await send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
  }
  async function identify(selector){
   await run(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({block:'nearest'})`);await run('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
   const [x,y]=await run(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)throw Error('Missing: '+${JSON.stringify(selector)});const r=el.getBoundingClientRect();window.__tourClickTrace={selector:${JSON.stringify(selector)},step:$('lab-tour')?.dataset.step,x:r.x+r.width/2,y:r.y+r.height/2,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id};return [r.x+r.width/2,r.y+r.height/2]})()`);
   assert(x>0&&y>0&&x<width,'off screen '+selector);assert(await run(`(()=>{const el=document.querySelector(${JSON.stringify(selector)}),hit=document.elementFromPoint(${x},${y});return el===hit||el.contains(hit)})()`),'covered control '+selector);await pointer('mousePressed',x,y);await pointer('mouseReleased',x,y);
  }
  async function turnScrew(removing){
   await until(`!$('view').classList.contains('moving')&&!$('hand').hidden`);
   const {x,y,r}=await run(`(()=>{const p=$('hand'),b=p.getBoundingClientRect(),c=p.querySelector('circle');return {x:b.left+c.cx.baseVal.value,y:b.top+c.cy.baseVal.value,r:c.r.baseVal.value}})()`);
   const startX=x+r;await pointer('mousePressed',startX,y);
   for(let i=1;i<=24;i++){const a=(removing?-1:1)*i/24*2*Math.PI;await pointer('mouseMoved',x+r*Math.cos(a),y+r*Math.sin(a))}
   await pointer('mouseReleased',startX,y);
  }
  if(width<900)await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  if(width>900){
   await until(`!!$('tourStart')`);await preview('welcome');await identify('#tourLang');await until(`I18n.locale()==='en'`);
   await identify('#tourLater');await until(`!$('lab-tour')`);
   await send('Page.reload');await until(`document.readyState==='complete'&&!!window.I18n&&!!window.startLabTour`);
   assert(await run(`!$('lab-tour')&&$('languageSelect').value==='en'`));
  }
  await run(`I18n.setLocale('en');ticket=3;select(2,true);setPage('bench');act('glass1');flush()`);
  const before=await run('snapshot()');await identify('#guideTour');await until(`$('lab-tour')?.dataset.step==='0'`);
  for(let step=0;step<14;step++){
   await until(`$('lab-tour')?.dataset.step==='${step}'`);
   assert(await run(`!$('tourSpot').hidden&&$('tourCard').scrollWidth<=$('tourCard').clientWidth+1&&document.documentElement.scrollWidth<=innerWidth`),'tour layout '+step);
   if(step===1){
    const beforeDrag=await run(`(()=>{const r=$('tourDrag').getBoundingClientRect();return [r.left+45,r.top+r.height/2]})()`);
     const dragY=width<900?24:Math.max(90,beforeDrag[1]-75);await pointer('mousePressed',...beforeDrag);await pointer('mouseMoved',beforeDrag[0],dragY);await pointer('mouseReleased',beforeDrag[0],dragY);
    assert(await run(`$('tourCard').classList.contains('moved')`),'guide drag');
    await identify('#hint');await until(`$('tourCard').dataset.done==='true'`);
    const practice=await run('snapshot()');await identify('#tourExit');await until(`!!$('tourResume')`);assert.equal(await run('snapshot()'),practice);
    assert.equal(await run('page'),'bench');await identify('#guideTour');assert.equal(await run(`$('lab-tour').dataset.step`),'1');
    await identify('#tourResetPosition');
   }
   if(step===2){
    await identify('#manual');await until(`!$('hand').hidden&&$('lab-tour').dataset.collapsed==='true'`);
    assert(await run(`getComputedStyle($('tourSpot')).display==='none'`),'no dark overlay in close-up');await preview('manual-'+width);
    await turnScrew(true);await until(`$('lab-tour').dataset.step==='3'&&!session.s.glass1`);continue;
   }
   if(step===3){
    await identify('#binglass1');await until(`!!$('tourResume')&&!$('seatTarget').hidden&&$('seatTarget').dataset.seat==='glass1'`);assert.equal(await run('page'),'bench');
    const p=await run(`(()=>{const el=$('seatTarget');el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
    await pointer('mousePressed',...p);await pointer('mouseReleased',...p);await until(`!$('hand').hidden`);
    await turnScrew(false);await until(`$('lab-tour').dataset.step==='4'&&session.s.glass1`);continue;
   }
   if(step===4||step===5){await identify(step===4?'#tags':'#boot');await until(`$('tourCard').dataset.done==='true'`)}
   if(step===6||step===8){await identify(step===6?'#journal':'#instruments');await until('dialog.open');await run(`$('close').click()`);await until(`$('tourCard').dataset.done==='true'`)}
   if(step===9||step===10){await run(`(()=>{const el=$('${step===9?'load':'spread'}');el.value=37;el.dispatchEvent(new Event('input',{bubbles:true}))})()`);assert(await run(`$('tourCard').dataset.done==='true'`))}
   if(step===11)await identify('#presets button:nth-child(3)');
   await identify('#tourNext');
  }
  await until(`!$('lab-tour')`);assert.equal(await run('snapshot()'),before,'tutorial must preserve the original ticket');assert.equal(await run('localStorage.getItem(storageKey)'),before);
  await identify('#help');await until(`!!$('oplHelp')&&dialog.open`);assert.equal(await run(`document.querySelectorAll('[data-help-section]').length`),14);
   assert(await run(`Array.from(document.querySelectorAll('#oplHelp img')).every(img=>img.src.includes('/docs/images/')&&img.src.endsWith('.png')&&!img.src.endsWith('-zh.png'))`),'English screenshots');
  await run(`document.querySelectorAll('#oplHelp img').forEach(img=>img.loading='eager')`);await until(`Array.from(document.querySelectorAll('#oplHelp img')).every(img=>img.complete&&img.naturalWidth>0)`);
  assert(await run(`(()=>{const toc=document.querySelector('#oplHelp .oplHelpToc'),content=document.querySelector('#oplHelp .oplHelpContent');const a=toc.getBoundingClientRect(),b=content.getBoundingClientRect(),list=toc.querySelector('.oplHelpTocItems'),buttons=Array.from(toc.querySelectorAll('[data-help-target]')),widths=buttons.map(el=>el.getBoundingClientRect().width);return a.height>40&&(innerWidth>720||a.bottom<=b.top+1&&getComputedStyle(list).display==='flex'&&Math.min(...widths)>105&&list.scrollWidth>list.clientWidth)})()`),'help topic chips must stay readable and scroll horizontally');
  await run(`document.querySelector('[data-help-target=overview]').click()`);await preview('help-en-'+width);
  await run(`document.querySelector('[data-help-target=tray]').click();document.querySelector('[data-help-language=zh]').click()`);
  assert(await run(`$('languageSelect').value==='zh'&&document.querySelector('[data-help-target=tray]').getAttribute('aria-current')==='location'`));await preview('help-'+width);
  await run(`$('helpTour').click()`);await until(`!!$('tourNext')`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});await until(`!!$('tourResume')`);await identify('#tourLeave');
  await until(`!$('lab-tour')`);assert.equal(await run('snapshot()'),before);
  console.log('PASS draggable mouse/touch guide, manual screw removal/reinstall, collapse/resume, English pictures and original save',width);
 }
 await send('Runtime.enable');await send('Page.enable');await send('Page.navigate',{url:new URL('index.html',import.meta.url).href});
 for(let j=0;j<80;j++){if(await run('document.readyState==="complete" && !!document.querySelector("#view canvas")'))break;await wait(100)}
 if(!tourTest)await run(`$('tourLater')?.click()`);
 for(const [width,height] of [[1440,900],[390,844]]){
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  if(!tourTest)await run(`$('gallery').click()`);
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await run('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))');
  if(tourTest){await checkTour(width);continue}
  if(process.argv.includes('--controls')){await checkControls(width);continue}
 const size=await run('[document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.querySelector("#view canvas")?.width]');console.log(width,size);assert(size[0]<=width&&size[2]>200);
  if(process.argv.includes('--preview'))await screenshot('preview',width>900?'overview-desktop':'overview-narrow',{captureBeyondViewport:true,clip:{x:0,y:0,width,height:size[1],scale:1}});
  assert(await run(`page==='gallery'&&!document.querySelector('aside').offsetWidth&&!document.querySelector('.tray').offsetWidth&&!!window.colorScene`));
  assert(await run(`openPCStats().batches.active&&openPCStats().render.calls<500`),'batch rendering on gallery');
  await run(`$('design').click();$('presets').children[1].click();$('type').value='mesh';$('type').dispatchEvent(new Event('input'))`);
  assert(await run(`styleSettings.type==='mesh'&&JSON.parse(localStorage.getItem(studioKey)).gpu==='#f9faff'`));
  const lightBg=await run(`getComputedStyle(stage).backgroundColor`);await run(`$('presets').children[2].click()`);assert.notEqual(await run(`getComputedStyle(stage).backgroundColor`),lightBg);await wait(550);
   if(width>900&&process.argv.includes('--preview'))await screenshot('preview','appearance');
  assert(await run(`$('type').length>=6&&$('presets').children.length>=12&&$('lightMode').length===5`));
  await run(`$('lightMode').value='breath';$('lightMode').dispatchEvent(new Event('input'));$('type').value='prism';$('type').dispatchEvent(new Event('input'))`);
  assert(await run(`styleSettings.type==='prism'&&JSON.parse(localStorage.getItem(studioKey)).lightMode==='breath'`));
  if(width>900){
   await preview('studio');assert(await run(`!$('lightSpeed').disabled`));
   const before=(await send('Page.captureScreenshot',{format:'png'})).data;await wait(1100);
   assert((await send('Page.captureScreenshot',{format:'png'})).data!==before,'breathing light should change pixels');
  }else{await preview('studio-narrow');assert(await run(`$('designPanel').scrollWidth<=$('designPanel').clientWidth+1`))}
  await run(`$('defaultStyle').click();$('dismiss').click();$('sections').click();$('sectionTabs').children[1].click()`);assert(await run(`page==='loopView'&&$('sections').classList.contains('chosen')`));
   await run(`$('modes').children[0].click()`);assert(await run(`page==='bench'&&guard(session.s,'stand').length>0`));
   const contacts=await run('inspectRouting()');console.log('Chassis paths',Object.keys(contacts).length,'residuals',JSON.stringify(Object.fromEntries(Object.entries(contacts).filter(([,v])=>v.length))));
   assert(Object.hasOwn(contacts,'hose0')&&Object.hasOwn(contacts,'hose1')&&Object.hasOwn(contacts,'atx'));
   assert(Object.values(contacts).every(list=>list.length===0),'Unresolved initial cable contact');
  assert(await run(`$('keys').hidden&&$('modulePick').hidden&&$('available').hidden&&!!$('hint').offsetWidth&&!!$('quickStep').offsetWidth&&session.follow`),'guided controls');
  await run(`$('hint').click()`);
  assert(await run(`$('note').textContent.includes('逆时针')&&session.record.hints>0`),'screw hint');
  await preview(width>900?'guided':'guided-narrow');
  await run(`$('hint').click();$('journal').click()`);await wait(300);
  assert(await run(`$('bootStatus').textContent==='待机'&&!$('report').textContent&&$('bootSeek').disabled&&+$('bootSeek').value===0`));
  if(width>900)await preview('boot');await run(`$('bootStart').click()`);
  await until(`+$('bootSeek').value>=800`);
  assert(await run(`$('bootPlay').click();$('bootSeek').value=2750;$('bootSeek').dispatchEvent(new Event('input'));$('bootStage').textContent==='散热检查'&&dialog.scrollWidth<=dialog.clientWidth+1`),'boot playback');
  if(width>900)await preview('timeline');
  await run(`$('close').click()`);
  if(width>900){
   assert(await run(`typeof window.sectionView==='function' && !!$('hand')`));
   for(const id of ['psuView','loopView','gpuView','cpuView','ramView','ssdView','fanView','boardView','hddView','airView','monitor']){
    await run(`setPage('${id}')`);await wait(850);
    if(id!=='monitor'){
     const count=await run(`$('piece').options.length`);assert.equal(count,({psuView:16,loopView:9,gpuView:8,cpuView:6,ramView:6,ssdView:6,fanView:6,boardView:10,hddView:8,airView:7})[id]);
     if(id==='boardView'){
      const [x,y]=await run(`(()=>{const r=$('view').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
      await send('Input.dispatchMouseEvent',{type:'mouseWheel',x,y,deltaX:0,deltaY:-90});await until('sectionPos.boardView.zoom>1');
      await preview('board');await run(`$('sectionZoomReset').click()`);assert.equal(await run(`sectionPos.boardView.zoom`),1);
     }
     if(id==='gpuView')await preview('sections');
     assert(await run(`(()=>{const state=JSON.stringify(session.s);$('detach').click();if($('pieces').children.length!==1)return false;$('backOne').click();$('piece').value=2;$('piece').onchange({target:$('piece')});$('detach').click();$('solo').click();$('angle').value=86;$('spread').value=10;updateSection();$('whole').click();return +$('angle').value===0&&+$('spread').value===76&&+$('piece').value===0&&$('backOne').disabled&&$('solo').textContent==='单独看'&&!$('pieces').children.length&&$('sectionReset').textContent.includes('已复位')&&JSON.stringify(session.s)===state})()`));
    }
    if(id!=='monitor')assert(await run(`(()=>{const n=$('piece').options.length;for(let i=0;i<n;i++){$('piece').value=i;$('piece').dispatchEvent(new Event('change'));$('detach').click()}if($('pieces').children.length!==n)return false;for(let i=0;i<n;i++)$('pieces').firstElementChild.click();$('whole').click();return $('pieces').children.length===0})()`));
    if(id==='monitor'){
     assert(await run('!endExperiment && !telemetry && !series.length && !session.condition.elapsed'));
     assert(await run(`document.querySelectorAll('#labControls input[type=range]').length===15`));
     assert(await run(`$('gpuLoad').value=88;$('gpuLoad').dispatchEvent(new Event('input'));!$('syncLoads').checked&&$('gpuLoadValue').textContent.includes('88')`));
     await run(`$('resetLab').click()`);assert(await run(`!endExperiment&&+$('gpuLoad').value===50`));await preview('experiment');
     await capture('standby');await run(`$('startLab').click()`);await until('telemetry.cpu>24 && telemetry.watts>100 && series.length>2');
     await run(`$('startLab').click()`);const t=await run('session.condition.elapsed');await wait(320);assert.equal(await run('session.condition.elapsed'),t);
     assert(await run(`!endExperiment&&session.record.events.at(-1).kind==='heat'`));
     await run(`$('startLab').click()`);await until(`session.condition.elapsed>${t}`);
    }
     if(process.argv.includes('--preview'))await screenshot('preview',id);
   }
   assert(await run(`(()=>{setPage('bench');$('journal').click();$('bootStart').click();const count=$('report').querySelectorAll('tbody tr').length;$('resistor').value='46';$('resistor').oninput();const msg=$('report').textContent;$('close').click();return count===6&&msg.includes('欠压')&&diagnose(session.s).code==='OK'})()`));
   assert(await run(`(()=>{const b={k:'test',lo:[-1,-1,4],hi:[1,1,7]},v=new THREE.Vector3(0,0,5);const t=Dynamics.sweep([0,0,0],[1,1,1],[0,0,10],[b]);return t.limit===.3&&Dynamics.project(v,b,1)&&!Dynamics.project(v,b,1)&&v.distanceTo(new THREE.Vector3(0,0,5))===2&&Dynamics.project(v.set(0,0,4.5),b,1)&&v.z===3&&Dynamics.torque('a',0,true)>Dynamics.torque('a',1,true)})()`));
   assert(await run(`(()=>{const rope=Array.from({length:17},(_,i)=>new THREE.Vector3(i*5,1,0)),b={k:'case',lo:[30,-5,-5],hi:[50,5,5]};Dynamics.solve(rope,[b],2);return rope[0].x===0&&rope[16].x===80&&rope.every(p=>!Dynamics.project(p.clone(),b,2))})()`));
   console.log('PASS: 82 section items, tray, virtual undervoltage, contact and torque');
   assert(await run(`(()=>{const old=JSON.parse(snapshot());for(const [,v] of old.list)for(const f of [v,...v.past]){delete f.s.pad;delete f.s.stand}const migrated=decodeSave(JSON.stringify(old)).map.get('gpu');return migrated.s.stand&&migrated.s.pad})()`));
   await run(`setPage('bench');select(0,true);$('openCase').click();act('v');styleSettings.gpu='#cf1e44';styleNow();flush()`);await send('Page.reload');await wait(650);for(let n=0;n<40;n++){if(await run(`!!document.getElementById('hand') && document.readyState==='complete'`))break;await wait(150)}
   assert(await run(`page==='gallery'&&styleSettings.gpu==='#cf1e44'&&!session.s.v&&session.past.length===2&&decodeSave(snapshot()).map.size>0`));
   assert(await run(`(()=>{try{decodeSave('{}');return false}catch{return true}})()`));
  await run(`$('defaultStyle').click();$('modes').children[0].click()`);await wait(450);
   await run(`$('manual').click()`);await run(`new Promise(resolve=>{const check=()=>!$('view').classList.contains('moving')?resolve(true):requestAnimationFrame(check);check()})`);assert(await run(`!$('hand').hidden`));
   assert(await run(`$('isolate').click();$('isolate').getAttribute('aria-pressed')==='true'`));
   await run(`$('isolate').click();document.querySelector('#hand button').click()`);await wait(700);
   assert(await run(`(()=>{const raw=snapshot();course='ram';select(0,true);act('ram1lock');restore(decodeSave(raw));const ok=course==='gpu'&&!session.s.v&&session.past.length===2;$('undo').click();return ok&&session.s.v})()`));
   console.log('PASS: thermal, section panels, reload, import validation and camera');
  }
  await run(`course='gpu';select(0,true);$('openCase').click()`);
  const mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:type==='mouseMoved'?0:1});
  const position=async selector=>run(`(()=>{const el=document.querySelector('${selector}');if(!el||!el.offsetWidth)throw Error('missing visible point: ${selector}');const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  const touch=(type,pts)=>send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id:id+1}))});
  async function place(k,{miss=false,asTouch=false,cancel=false,shot=false,exit=false}={}){
   const before=await run(`(()=>{const el=$('bin${k}');if(!el||el.disabled)throw Error('No usable bin: ${k}');el.scrollIntoView({block:'nearest',inline:'center'});return session.past.length})()`);
   const [x,y]=await position('#bin'+k);
   const down=asTouch?(x,y)=>touch('touchStart',[[x,y]]):(x,y)=>mouse('mousePressed',x,y);
   const move=asTouch?(x,y)=>touch('touchMove',[[x,y]]):(x,y)=>mouse('mouseMoved',x,y);
   await down(x,y);await move(x,y-32);
   const [tx,ty]=await position('#seatTarget');const dropX=tx+(miss?80:0);
   await move(dropX,ty);if(shot)await preview('tray');
   if(cancel)await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
   if(asTouch)await touch('touchEnd',[]);else await mouse('mouseReleased',dropX,ty);
   const result=await run(`({fitted:session.s['${k}'],count:session.past.length,hidden:$('carriedPart').hidden,hand:openPCStats().hand,bin:!!$('bin${k}')})`);
   assert(result.hidden&&!result.fitted&&result.count===before&&result.bin,'drop cannot commit '+k+' '+JSON.stringify(result));
   if(miss||cancel){assert(!result.hand);return}
   assert.equal(result.hand,k,'drop enters manual install');
   await until(`!$('view').classList.contains('moving')`);
   if(shot)await preview('manual');
   if(exit){await run(`document.querySelector('#hand button').click()`);await until(`!$('view').classList.contains('moving')`);
    assert(await run(`!session.s['${k}']&&!!$('bin${k}')&&session.past.length===${before}`));return}
   await gesture(k,false,true,asTouch);
   assert(await run(`session.s['${k}']&&!$('bin${k}')&&session.past.length===${before+1}`),'manual commit once '+k);
  }
  if(width<900){
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
   await run(`setPage('boardView');$('whole').click();window.scrollTo(0,0)`);const [x,y]=await position('#view canvas');
   await touch('touchStart',[[x-38,y],[x+38,y]]);await touch('touchMove',[[x-74,y],[x+74,y]]);await touch('touchEnd',[]);
   assert(await run(`sectionPos.boardView.zoom>1.5`),'two finger section zoom');
   await run(`$('whole').click();setPage('bench')`);
  }
  await run(`$('modes').children[1].click();$('reset').click();$('glass1').click();$('glass2').click();$('binglass1').click();window.scrollTo(0,0)`);
  assert(await run(`!session.s.glass1&&!session.s.glass2&&session.past.length===2`),'a tap may not reinstall');
  assert(await run(`(()=>{const c=$('binglass1').querySelector('canvas');return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)})()`),'non-empty screw model');
  await run(`$('tags').click();$('binglass1').click()`);assert(await run(`!showPoints()&&$('pickMarkers').hidden&&$('seatTarget').hidden`));
  await run(`$('tags').click();window.scrollTo(0,0)`);
  await place('glass1',{miss:true});await place('glass1',{cancel:true});
  assert(await run(`!$('pickMarkers').hidden&&!!document.querySelector('[data-mount=glass1]').offsetWidth`),'holes return on cancel');
  await run(`window.scrollTo(0,0)`);
  const hole=await position('#pickMarkers [data-mount=glass1]');await mouse('mousePressed',...hole);await mouse('mouseReleased',...hole);
  assert.equal(await run(`openPCStats().hand`),'glass1','clicking a vacant screw hole opens the driver');
  await run(`document.querySelector('#hand button').click()`);await until(`!$('view').classList.contains('moving')`);
  assert(await run(`!$('pickMarkers').hidden&&!!document.querySelector('[data-mount=glass1]').offsetWidth`),'holes return on close');
  await place('glass1',{exit:true});
  await place('glass1',{asTouch:width<900,shot:width>900});
  assert(await run(`$('undo').click();!session.s.glass1&&!!$('binglass1')`));
  await run(`$('reset').click();$('openCase').click();for(const k of modules.gpu)act(k);act('ram1lock');act('ram1');act('ssdFix');act('flat');act('ssd');$('bins').scrollLeft=$('bins').scrollWidth;window.scrollTo(0,0)`);
  await preview(width>900?'models':'models-narrow');
  await run(`$('reset').click();course='gpu';$('modes').children[0].click();$('reset').click();$('openCase').click()`);
  console.log('PASS: tray tap, miss, cancel, hole pick, drop and undo',width);
  async function gesture(k,miss=false,opened=false,asTouch=false){
   const [x,y,x1,y1,rotate]=await run(`(()=>{ if(!${opened}){if(needsPlacement('${k}'))$('focus-${k}').click();else $('manual').click()}const p=$('hand'),r=p.getBoundingClientRect();if(p.hidden)throw Error('missing focus '+${JSON.stringify(k)});const [a,b]=[...p.querySelectorAll('circle')].map(c=>[c.cx.baseVal.value+r.left,c.cy.baseVal.value+r.top]);return [...b,...a,session.s['${k}']?-1:1]})()`);
   const turn=await run(`catalog['${k}'].kind==='screw'`),N=turn?8:3;
    if(width>900&&process.argv.includes('--preview')&&['a','p','l','g','v','stand'].includes(k)&&rotate===-1&&!miss)await screenshot('preview',({a:'screw-closeup',stand:'gpu-support',p:'power-connector',l:'pcie-latch',g:'graphics-card',v:'display-cable'})[k]);
   const emit=(type,px,py)=>asTouch?touch(({mousePressed:'touchStart',mouseMoved:'touchMove',mouseReleased:'touchEnd'})[type],type==='mouseReleased'?[]:[[px,py]]):mouse(type,px,py);
   await emit('mousePressed',x,y);
   for(let i=1;i<=N;i++){let t=i/N,angle=rotate*t*2*Math.PI;await emit('mouseMoved',turn?x1+(x-x1)*Math.cos(angle):x+(x1-x)*t,turn?y1+(x-x1)*Math.sin(angle):y+(y1-y)*t+(miss?t*56:0))}
   await emit('mouseReleased',turn?x:x1,turn?y:y1+(miss?56:0));
   assert(await run(`session.s['${k}']===${miss?rotate===-1:rotate===1} && $('hand').hidden===${!miss}`),'gesture '+k+' '+width);
  }
  if(width>900){
   await run(`$('focus-v').click();new Promise(resolve=>{function check(){if($('view').classList.contains('moving'))requestAnimationFrame(check);else resolve(true)}check()})`);
   assert(await run(`(()=>{const p=$('hand'),pt=p.querySelectorAll('circle')[1],r=p.getBoundingClientRect(),x=r.left+pt.cx.baseVal.value,y=r.top+pt.cy.baseVal.value;
    const start={target:p,pointerId:991,isPrimary:true,clientX:x,clientY:y};p.setPointerCapture=()=>{};
    try{p.onpointerdown(start);p.onpointerup({...start,clientX:x-22});p.querySelector('button').click();return session.s.v&&p.hidden}finally{delete p.setPointerCapture}})()`));
  }
  await send('Emulation.setEmulatedMedia' ,{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await gesture('v',true);await run("document.querySelector('#hand button').click()");
  await run("$('focus-v').click()");await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});assert(await run("$('hand').hidden&&session.s.a&&session.past.length===1"));
  for(const k of ['v','p','pad','stand','a','b','l','g','g','b','a','stand','pad','p','v']){await gesture(k);if(k==='g')assert(await run(`!document.querySelector('.target').hidden`))}
  if(width>900){
   await run("course='all';select(0,true)");
   let count=0;
   while(count<155){const k=await run('nextPart()||null');if(!k)break;
    if(await run(`needsPlacement('${k}')`))await place(k);
    else if(!await run(`$('quickStep').offsetWidth>0&&$('quickStep').textContent.includes(name('${k}',session.s))`))throw Error('missing course action '+k);
    else if(['glass1','glass','ram1lock','ram1','fan1s1','fan1','fan5wire','fan5','flat','ssd','cool','paste','cpu','lever','board','psu'].includes(k))await gesture(k);
    else assert(await run(`(()=>{let n=session.past.length;$('quickStep').click();return session.past.length>n})()`),k);
    count++;
    if(count===77){assert(await run('keys.every(k=>!session.s[k]) && session.out'));
     const emptyModels=await run(`Array.from($('bins').children).filter(b=>{const c=b.querySelector('canvas');return !c||!c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)}).map(b=>b.id)`);assert.deepEqual(emptyModels,[],'blank tray models');assert.equal(await run(`$('bins').children.length`),59);
      if(process.argv.includes('--preview'))await screenshot('preview','empty-frame')}
   }
   assert.equal(count,151);assert(await run('restored()'));console.log('PASS: full teardown and rebuild',count);
   await run("course='gpu';select(0,true)");
  }
  assert(await run("test();session.result.includes('正常')"));console.log('PASS: off-axis and 15 mechanical gestures',width);
  for(const i of [1,2]){
   await run(`ticket=0;$('modes').children[${i}].click();$('reset').click()`);
   assert(await run(`body.every(k=>session.s[k])&&session.s.back`),'case panels '+i);
   const layout=await run(`(()=>{const f=document.querySelector('footer');return category.map(([group])=>{$('modulePick').value=group;$('modulePick').dispatchEvent(new Event('change'));return [stage.clientWidth,stage.clientHeight,f.offsetTop,f.getBoundingClientRect().bottom]})})()`);
   assert(layout.every(x=>x.join()===layout[0].join()),'stable layout '+JSON.stringify(layout));if(width>900)assert(layout[0][3]<=height+1,'visible footer '+layout[0]);
   await run(`$('modulePick').value='ram';$('modulePick').dispatchEvent(new Event('change'));$('openCase').click();$('ram1lock').click()`);
   if(i===2){assert.equal(await run('openPCStats().hand'),'ram1lock');await run(`document.querySelector('#hand button').click();act('ram1lock')`)}
   assert(await run(`session.group==='ram'&&$('modulePick').value==='ram'&&!session.s.ram1lock&&session.s.back&&session.s.top&&session.s.front`),'sticky RAM '+i);
   assert(await run(`$('undo').click();session.group==='ram'&&session.s.ram1lock`));
   if(i!==2){
    assert(await run(`$('available').click();!!document.querySelector('[data-part="ssdFix"]')&&!document.querySelector('[data-part="ssd"]')`),'legal actions only');
    assert(await run(`document.querySelector('[data-part="ssdFix"]').click();session.group==='disk'&&!session.follow&&openPCStats().hand==='ssdFix'`));
    await run(`document.querySelector('#hand button').click()`);
   }else assert(await run(`$('available').hidden`),'no guided answers on repair tickets');
   await run(`$('modulePick').value='disk';$('modulePick').dispatchEvent(new Event('change'));$('ssdFix').click()`);
   if(i===2)await run(`document.querySelector('#hand button').click();act('ssdFix')`);
   assert(await run(`!session.s.ssdFix&&session.group==='disk'&&$('modulePick').value==='disk'`),'sticky SSD '+i);
   await run(`$('reset').click()`);
  }
   if(width>900){
    await run(`course='gpu';select(0,true);$('openCase').click();$('ram1lock').click()`);
    assert(await run(`session.s.ram1lock&&session.follow&&nextPart()==='v'`),'block off-course action');
    await run(`for(const k of modules.gpu)$('quickStep').click();const old=JSON.parse(snapshot()),v=old.list.find(([k])=>k==='gpu')[1];v.follow=false;Object.assign(v.s,{ram1lock:false,ram1:false,glass:true,glass1:true,glass2:true});restore(decodeSave(JSON.stringify(old)))`);
    assert(await run(`session.out&&session.s.glass&&!session.s.ram1&&nextPart()==='glass1'`),'reopen prematurely closed cover');
    assert(await run(`(()=>{for(let i=0;i<40&&!restored();i++){const k=nextPart();if(!k||guard(session.s,k))return false;act(k)}return restored()&&session.s.ram1&&session.s.glass})()`),'recovery after cross-course detour');
    console.log('PASS: isolated lesson, hint, stable viewport and saved detour recovery');
   }
   await run(`ticket=0;select(2,true);$('boot').click();$('instruments').click();$('probePart').value='p';for(const b of document.querySelectorAll('[data-tool]'))b.click();$('hypothesis').value='p';$('causeNote').value='自检停在 VGA，检查辅助供电';$('hypothesisForm').requestSubmit()`);
  assert(await run(`session.record.events.filter(e=>e.kind==='measure').length===6 && session.record.events.at(-1).kind==='hypothesis' && !!session.record.events.at(-1).ref && dialog.scrollWidth<=dialog.clientWidth+1`),'evidence and layout '+width);
  if(width>900)await capture('diagnose');
  await run(`$('close').click();$('openCase').click();act('p');test();$('review').click()`);
  assert(await run(`repairArchive[0].points===100&&$('scoreline').textContent.includes('100 / 100')&&!!$('comparison').children.length`));
  if(width>900)await capture('review');
  await run(`$('close').click();$('modes').children[2].click();$('difficulty').children[1].click();window.scrollTo(0,0)`);
  const siteMatches=()=>run(`(()=>{const expected=keys.filter(k=>!guard(session.s,k)).sort();const visible=Array.from($('pickMarkers').children).filter(n=>n.offsetWidth).map(n=>n.dataset.mount).sort();return visible.length>0&&visible.every(k=>expected.includes(k))})()`);
  assert(await run(`directRepair()&&!blindRepair()&&$('tags').offsetWidth>0&&['modulePick','manual','keys','partRow','accessRow'].every(k=>!$(k).offsetWidth)`));
  assert(await siteMatches(),'advanced only exposes actionable sites');
  const pt=await position('#pickMarkers [data-mount=glass1]');
  await run(`$('tags').click();flush()`);assert(await run(`!JSON.parse(snapshot()).showTags&&$('pickMarkers').hidden`));
  await run(`$('tags').click();$('instruments').click()`);assert(await run(`!$('probePart')&&!document.querySelector('[data-tool]')`));await run(`$('close').click()`);
  if(width>900)await preview('advanced');
  await run(`$('difficulty').children[2].click();$('course').value='new';$('course').dispatchEvent(new Event('change'))`);
  assert(await run(`dialog.open&&+$('seedLevel').value===3&&+$('course').value===ticket`),'random challenge dialog');
  await run(`$('seed').value=23512;$('useSeed').click();$('boot').click();flush()`);
  assert(await run(`challengeLevel===3&&new Set(activeJob()[1].map(owner)).size>=5&&activeJob()[1].every(k=>!session.s[k])`));
  assert(await run(`directRepair()&&['modulePick','manual','keys','partRow','accessRow'].every(k=>!$(k).offsetWidth)`),'direct repair mode');
  assert(await run(`$('tags').click();$('tags').hidden&&$('pickMarkers').hidden&&!showPoints()&&showTags`),'challenge never reveals the saved preference');
  await run(`window.scrollTo(0,0)`);await mouse('mousePressed',...pt);await mouse('mouseReleased',...pt);
  assert(await run(`session.record.events.at(-1).key==='glass1'&&session.record.events.at(-1).tool==='check'`),'on-model measurement');
  await run(`document.querySelector('#hand button').click()`);
  assert(await run(`$('pickMarkers').hidden&&$('seatTarget').hidden`),'challenge hides points after leaving the driver');
  await run(`$('instruments').click()`);
  assert(await run(`!$('probePart')&&!document.querySelector('[data-tool]')&&$('hypothesis').value==='glass1'`));
  await run(`$('close').click();flush()`);
  if(width>900)await preview('repair');
  const seedState=await run('JSON.stringify(session.s)');await send('Page.reload');await wait(600);await until(`document.readyState==='complete'&&!!document.getElementById('hand')&&typeof window.openPCStats==='function'`);
  assert(await run(`ticket===randomSlot&&challengeSeed===23512&&repairArchive[0].points===100&&session.record.tests===1`));assert.equal(await run('JSON.stringify(session.s)'),seedState);
  await run(`$('modes').children[1].click();$('reset').click()`);
  assert(await run(`!isRepair()&&$('difficulty').hidden&&$('randomJob').hidden&&$('review').hidden&&$('available').offsetWidth>0&&!$('course').offsetWidth`));
  assert(await run(`showPoints()&&!$('tags').hidden`)&&await siteMatches(),'restore saved display after challenge');
  console.log('PASS: tray models, manual commitment, actionable points and repair levels',width);
  if(width>900)await preview('free');
  await run(`$('instruments').click()`);assert(await run(`!$('stressPart')&&!$('probePart')&&!$('hypothesisForm').offsetWidth`));await run(`$('close').click()`);
  if(width>900){
   await run(`$('openCase').click();act('pump');$('runLab').click();$('load').value=100;$('load').dispatchEvent(new Event('input'));$('startLab').click()`);await until(`!!session.condition.trip&&!endExperiment`);
   await run(`setPage('bench');test()`);assert.equal(await run('diagnose(session.s,session.condition).code'),'TRIP');
   await run(`act('pump');$('instruments').click();$('cooldown').click();$('close').click();test()`);
   assert(await run(`diagnose(session.s,session.condition).code==='OK'&&session.condition.wear.cpu>=50&&decodeSave(snapshot()).map.get('free').record.events.some(e=>e.kind==='cool')`));
  }
  await run(`ticket=0;select(2,true);course='gpu';select(0,true)`);
  console.log('PASS closed case, sticky part groups, diagnostics, scores, random case reload and wear',width);
 }
 if(tourTest||process.argv.includes('--controls')){assert.deepEqual(errors,[]);process.exitCode=0}else{
 assert(await run(`(()=>{select(1,true);return !isRepair()})()`));
 assert(await run(`(()=>{const click=k=>document.getElementById(k).click();click('openCase');click('g');if(!session.s.g||session.type!=='warn')return false;for(const k of ['v','p','pad','stand','a','b','l','g'])click(k);if(session.s.g)return false;click('bing');if(session.s.g)return false;for(const k of ['g','stand','pad','a','b'])act(k);click('boot');if(!session.result.startsWith('VGA'))return false;click('p');click('boot');if(!session.result.includes('无信号'))return false;click('v');click('boot');if(!session.result.includes('正常'))return false;click('undo');if(session.s.v)return false;click('reset');ticket=0;$('modes').children[2].click();for(let k of 'pv'){click('openCase');click('manual');if(!$('copy').querySelectorAll('button').length||!$('hand').hidden)return false;click('close');click(k);if($('hand').hidden)return false;document.querySelector('#hand button').click();act(k);click('boot');if(!session.result.includes('正常'))return false;click('swap')}return true})()`));console.log('PASS: workbench, tray, POST, undo, repair');
 const cases=await run(`jobs.map(([label,missing],i)=>{ticket=i;select(2,true);const results=[];
  const order=i===3?['p','v','ssd','flat','ssdFix']:missing;for(const id of body)act(id);
  for(const k of order){test();results.push(diagnose(session.s).code);if(!session.s[k])act(k)}
  test();if(diagnose(session.s).code!=='OK')throw Error(label);return results.join('/')})`);
 assert.deepEqual(cases,['VGA','VIDEO','POWER/DIMM/FAN','VGA/VIDEO/BOOT/MECH/MECH','THERMAL/DIMM/FAN','POWER/CPU/DRAM/VGA/VGA/VIDEO/FAN/FAN']);console.log('PASS: six repair jobs',cases);assert.deepEqual(errors,[]);
 }
}finally{
 if(socket?.readyState===1){socket.send(JSON.stringify({id:++seq,method:'Browser.close'}));socket.close()}
 if(browser.exitCode===null)await Promise.race([once(browser,'exit'),wait(3000)]);if(browser.exitCode===null)browser.kill();
 const target=fs.realpathSync(dir);assert(path.dirname(target)===fs.realpathSync(root)&&/^\.edge-check-[a-zA-Z0-9]{6}$/.test(path.basename(target))&&target===dir);fs.rmSync(target,{recursive:true,maxRetries:10,retryDelay:200});
}
