// Optional Playwright Core test. Uses the locally installed Edge, never a user profile.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const root=fs.realpathSync(fileURLToPath(new URL('..',import.meta.url)));
const captureRoot=path.join(root,'artifacts','screenshots','visual');
const require=createRequire(import.meta.url);
const pw=require.resolve('playwright-core',{paths:[path.join(root,'.verify-render-v09'),root]});
const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const dir=fs.mkdtempSync(path.join(root,'.edge-visual-'));
const errors=[];
let context;
try{
 Object.assign(process.env,{TEMP:dir,TMP:dir,TMPDIR:dir});
 const {chromium}=require(pw);
 context=await chromium.launchPersistentContext(path.join(dir,'profile'),{
  executablePath:edge,headless:true,viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:true,
  args:['--no-first-run','--disable-background-networking','--disk-cache-dir='+path.join(dir,'cache')]
 });
 const page=context.pages()[0]||await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',req=>errors.push(req.url()));
 const url=new URL('../index.html',import.meta.url);url.searchParams.set('verify','1');
 await page.goto(url.href);
 await page.evaluate(()=>document.getElementById('tourLater')?.click());
 await page.waitForFunction(()=>typeof window.compareDrawMode==='function');
  const click=selector=>page.locator(selector).click({timeout:7000});
  const shot=async (id,fullPage=false)=>{
   const capture=process.argv.includes('--capture'),locale=await page.evaluate(()=>window.I18n?.locale());
   try{
    if(capture){fs.mkdirSync(captureRoot,{recursive:true});await page.evaluate(()=>I18n.setLocale('en',false));await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))}
    const bytes=await page.screenshot({fullPage,animations:'disabled',...(capture?{path:path.join(captureRoot,id+'.png')}:{})});
    assert(bytes.length>15000,`blank screenshot: ${id}`);
   }finally{if(capture&&locale)await page.evaluate(lang=>I18n.setLocale(lang,false),locale)}
  };
 const compare=async label=>{
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))));
  const result=await page.evaluate(()=>{
   const gl=document.querySelector('#view canvas');
   const sample=document.createElement('canvas');sample.width=360;sample.height=Math.round(360*gl.height/gl.width);
   const ctx=sample.getContext('2d',{willReadFrequently:true});
   function draw(on){
    const calls=window.compareDrawMode(on);
    ctx.clearRect(0,0,sample.width,sample.height);ctx.drawImage(gl,0,0,sample.width,sample.height);
    const indices=['glass1','glass2','a','b','g','ram1','fan1','v'];
    return {calls,picks:indices.map(k=>window.probePart(k)),data:ctx.getImageData(0,0,sample.width,sample.height).data};
   }
   const old=draw(false),current=draw(true);let diff=0,covered=0,significant=0,signature=0;
   for(let p=0;p<old.data.length;p+=4){
    const delta=[0,1,2,3].map(j=>Math.abs(old.data[p+j]-current.data[p+j]));
    diff+=delta.reduce((a,b)=>a+b,0);if(Math.max(...delta)>20)significant++;
    if(current.data[p+3]>40)covered++;
    signature=(signature+current.data[p+1]*(p+1))%2147483647;
   }
   return {before:old.calls,after:current.calls,visible:covered*4/current.data.length,
    mean:diff/current.data.length,changed:significant*4/current.data.length,signature,
    samePicks:JSON.stringify(old.picks)===JSON.stringify(current.picks),groups:openPCStats().batches.groups};
  });
  console.log(label,JSON.stringify(result));
  assert(result.visible>.06&&result.visible<.93,label+' framing');
  assert(result.samePicks&&result.after<result.before*.55,label+' picks or draw count');
  assert(result.mean<1.5&&result.changed<.015,label+' visible A/B difference');
  return result.signature;
 };
 const before=await compare('desktop');await shot('desktop');
 const rect=await page.locator('#view canvas').boundingBox();
 await page.mouse.move(rect.x+rect.width*.4,rect.y+rect.height*.48);await page.mouse.down();
 await page.mouse.move(rect.x+rect.width*.56,rect.y+rect.height*.52,{steps:8});await page.mouse.up();
 assert.notEqual(await compare('rotated'),before);
 await page.locator('#view canvas').dblclick();
 await click('#design');await click('#presets button:nth-child(3)');await compare('wood');
 await page.selectOption('#type','mesh');await compare('mesh');await click('#defaultStyle');await click('#dismiss');
 await click('#modes button:nth-child(2)');await click('#reset');
 const topBolt=await page.evaluate(()=>window.probePoint('glass1'));
 assert.equal(topBolt.hit,'glass1');await page.mouse.click(topBolt.x,topBolt.y);
 assert.equal(await page.evaluate(()=>openPCStats().hand),'glass1');
 await click('#isolate');await page.keyboard.press('Escape');
 await click('#openCase');await compare('side open');
 await page.selectOption('#modulePick','ram');await click('#ram1lock');await click('#ram1');
 assert.equal(await page.locator('#modulePick').inputValue(),'ram');await compare('RAM A2 removed');
 await click('#undo');await click('#undo');await click('#gallery');
 await page.setViewportSize({width:390,height:844});await compare('mobile');await shot('mobile');
 await page.locator('#menuButton').tap();await page.locator('#modes button:nth-child(2)').tap();
 await page.selectOption('#modulePick','disk');await page.locator('#ssdFix').tap();
 assert(await page.evaluate(()=>!session.s.ssdFix&&session.group==='disk'));
 await click('#undo');await click('#instruments');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&dialog.scrollWidth<=dialog.clientWidth+1));
 await click('#close');await page.setViewportSize({width:1440,height:900});
 await click('#modes button:nth-child(3)');
 for(const tool of ['memory','check']){
  await click('#reset');await click('#review');
  assert(await page.locator('#compareJob').isDisabled());
  assert(!(await page.locator('#comparison').innerText()).includes('辅助供电'),'no answer before verification');
  await click('#close');await click('#boot');await click('#instruments');
  await page.selectOption('#probePart','p');await click('[data-tool="'+tool+'"]');
  await page.selectOption('#hypothesis','p');await page.fill('#causeNote','VGA 自检停住，核对显卡辅助供电。');
  await click('#hypothesisForm button');await click('#close');await click('#openCase');
  await click('#p');const [end,start]=await page.locator('#hand circle').evaluateAll(nodes=>nodes.map(n=>{
   const b=n.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];
  }));
  await page.mouse.move(...start);await page.mouse.down();await page.mouse.move(...end,{steps:3});await page.mouse.up();
  await click('#boot');await click('#review');
  const score=await page.evaluate(()=>LabRecord.score(session,jobSpec()).points);
  console.log('diagnostic',tool,score);
  assert(tool==='check'?score===100:score<100);
  assert(await page.locator('#comparison>div').first().evaluate(pane=>{
   const [stats,evidence]=pane.querySelectorAll(':scope > small');
   return evidence.getBoundingClientRect().top>=stats.getBoundingClientRect().bottom;
  }),'separate stats and evidence');
  if(tool==='memory'){
   assert.equal(await page.locator('#comparison>div').count(),1);
   assert(await page.locator('#compareJob').isDisabled());
   assert(await page.evaluate(()=>$('comparison').firstElementChild.clientWidth===$('comparison').clientWidth),'single review fills width');
  }else{
   assert.equal(await page.locator('#comparison>div').count(),2);
   assert((await page.locator('#comparison>div').nth(1).innerText()).includes('70 分'));
   await shot('review');
   await page.setViewportSize({width:390,height:844});
   assert(await page.evaluate(()=>{
    const [a,b]=[...$('comparison').children].map(n=>n.getBoundingClientRect());
    return a.bottom<=b.top&&dialog.scrollWidth<=dialog.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth;
   }),'mobile review panes stack without overflow');
  }
  await click('#close');
 }
 assert.deepEqual(errors,[]);console.log('PASS: Playwright, pixel comparison, mouse, touch and repair history');
}finally{
 try{await context?.close()}finally{
  const target=fs.realpathSync(dir);
  assert(target===dir&&path.dirname(target)===root&&/^\.edge-visual-[a-zA-Z0-9]{6}$/.test(path.basename(target)));
  fs.rmSync(target,{recursive:true,maxRetries:12,retryDelay:200});
 }
}
