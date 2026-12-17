// Node 22+ and local Microsoft Edge. Run `node bench.mjs` for the full test.
// --smoke checks the harness only. --report writes English output under artifacts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';

const root=fs.realpathSync(fileURLToPath(new URL('.',import.meta.url)));
const edge=process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const smoke=process.argv.includes('--smoke');
const native=process.argv.includes('--native');
const viewport={width:1280,height:800,deviceScaleFactor:1,mobile:false};
const profiles=[['Normal',1,'standard',20],['Throttled',4,'standard',120],['Throttled + eco',4,'eco',20]];
const rows=[],recoveries=[];
const started=new Date().toISOString();

async function withBrowser(test){
  assert(fs.existsSync(edge),'Set EDGE_PATH to msedge.exe');
  const dir=fs.mkdtempSync(path.join(root,'.edge-bench-'));
  const browser=spawn(edge,[
    '--headless=new','--no-first-run','--disable-extensions','--disable-background-networking',
    ...(native?[]:['--enable-unsafe-swiftshader','--use-angle=swiftshader']),'--enable-precise-memory-info',
    '--remote-debugging-port=0','--user-data-dir='+dir,'--disk-cache-dir='+path.join(dir,'cache'),'about:blank'
  ],{stdio:'inherit',env:{...process.env,TEMP:dir,TMP:dir,TMPDIR:dir}});
  let socket,seq=0;
  try{
    await once(browser,'spawn');
    const info=path.join(dir,'DevToolsActivePort');
    for(let j=0;j<200&&!fs.existsSync(info)&&browser.exitCode===null;j++)await wait(100);
    if(!fs.existsSync(info))throw Error(`No DevTools port. Edge exit: ${browser.exitCode}, signal: ${browser.signalCode}`);
    const port=fs.readFileSync(info,'utf8').split('\n')[0].trim();
    const targets=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    socket=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await once(socket,'open');
    const pending=new Map(),errors=[];
    socket.onmessage=e=>{
      const m=JSON.parse(e.data);
      if(m.id)pending.get(m.id)?.(m);
      if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
      if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.description||a.value).join(' '));
    };
    socket.onclose=()=>{for(const receive of pending.values())receive({error:{message:'Edge closed'}})};
    const send=(method,params={})=>new Promise((resolve,reject)=>{
      const id=++seq;
      const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Timeout: '+method))},45000);
      pending.set(id,m=>{clearTimeout(timeout);pending.delete(id);if(m.error)reject(Error(m.error.message));else resolve(m.result)});
      socket.send(JSON.stringify({method,params,id}));
    });
    const run=async expression=>{
      const m=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
      if(m.exceptionDetails)throw Error(m.exceptionDetails.exception?.description||m.exceptionDetails.text);
      if(errors.length)throw Error(errors.join('\n'));
      return m.result.value;
    };
    const until=async expression=>{
      const deadline=Date.now()+30000;
      do{if(await run(expression))return;await wait(100)}while(Date.now()<deadline);
      throw Error('Timeout waiting for '+expression);
    };
    await send('Runtime.enable');await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride',viewport);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await test({send,run,until});
    assert.deepEqual(errors,[]);
  }finally{
    if(socket?.readyState===1){socket.send(JSON.stringify({id:++seq,method:'Browser.close'}));socket.close()}
    if(browser.pid&&browser.exitCode===null){
      await Promise.race([once(browser,'exit'),wait(3000,undefined,{ref:false})]);
      if(browser.exitCode===null)browser.kill();
    }
    const resolved=fs.realpathSync(dir);
    assert(resolved===dir&&path.dirname(resolved)===root&&/^\.edge-bench-[a-zA-Z0-9]{6}$/.test(path.basename(resolved)),resolved);
    fs.rmSync(resolved,{recursive:true,maxRetries:15,retryDelay:200});
    console.log('Removed',resolved);
  }
}

// Save the extension before loss: getExtension() can return null while the context is lost.
// Read back the redrawn canvas synchronously, before the compositor clears its back buffer.
async function restore({run},view){
  const result=await run(`(async()=>{
    const canvas=document.querySelector('#view canvas'),gl=canvas.getContext('webgl2');
    const ext=gl.getExtension('WEBGL_lose_context');if(!ext)throw Error('WEBGL_lose_context unavailable');
    const state=()=>JSON.stringify([page,session.s,session.past,openPCStats().hand,$('hand').hidden,
      $('piece')?.value,$('angle')?.value,$('spread')?.value,$('pieces')?.textContent,$('solo')?.textContent]);
    const event=type=>new Promise(resolve=>canvas.addEventListener(type,resolve,{once:true}));
    const before=state(),first=openPCStats(),lost=event('webglcontextlost'),restored=event('webglcontextrestored');
    let painted=0;
    const redrawn=new Promise(resolve=>canvas.addEventListener('openpc:redrawn',()=>{
      const probe=document.createElement('canvas');probe.width=probe.height=64;
      const ctx=probe.getContext('2d');ctx.drawImage(canvas,0,0,64,64);
      const data=ctx.getImageData(0,0,64,64).data;
      for(let i=3;i<data.length;i+=4)if(data[i]>16)painted++;
      resolve();
    },{once:true}));
    ext.loseContext();const e=await lost;
    if(!gl.isContextLost()||!e.defaultPrevented||$('webglStatus').hidden)throw Error('Loss not handled');
    await new Promise(r=>setTimeout(r,250));ext.restoreContext();await restored;await redrawn;
    const after=openPCStats();
    if(gl.isContextLost()||!$('webglStatus').hidden||after.context.lost!==first.context.lost+1||after.context.restored!==first.context.restored+1)throw Error('Restore not handled');
    if(before!==state())throw Error('State changed during recovery');
    return {ms:after.context.lastRestoreMs,painted,calls:after.render.calls};
  })()`);
  assert(result.painted>5&&result.calls>0,'Blank canvas after recovery: '+JSON.stringify(result));
  recoveries.push({view,...result});console.log('PASS recovery',view,result);
}

async function recoveryTests(browser){
  const {send,run,until}=browser;
  await run(`$('modes').children[0].click();$('openCase').click();$('focus-v').click()`);
  await until(`page==='bench'&&!$('view').classList.contains('moving')&&openPCStats().hand==='v'`);
  assert(await run(`session.s.v&&!session.s.glass&&session.past.length>0`));
  await restore(browser,'Display-cable close-up');
  const [end,start]=await run(`(()=>{const r=$('hand').getBoundingClientRect();return [...$('hand').querySelectorAll('circle')].map(c=>[c.cx.baseVal.value+r.left,c.cy.baseVal.value+r.top])})()`);
  for(const [type,[x,y]] of [['mousePressed',start],['mouseMoved',end],['mouseReleased',end]]){
    await send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:type==='mouseMoved'?0:1});
  }
  assert(await run(`!session.s.v&&$('hand').hidden`),'Video cable drag after restore');
  await run(`$('sections').click();$('piece').value='1';$('piece').dispatchEvent(new Event('change'));$('detach').click();$('angle').value=37;$('spread').value=42;updateSection()`);
  assert(await run(`page==='psuView'&&$('pieces').children.length===1&&!session.s.v`));
  await restore(browser,'Power-supply cutaway');
  assert(await run(`$('pieces').firstElementChild.click();!$('pieces').children.length&&!session.s.v`),'Reinstall section piece after restore');
  console.log('PASS video drag and section tray');
}

async function measure({run,until},seconds){
  await run(`$('runLab').click()`);
  await until(`page==='monitor'&&!!$('startLab')`);
  await run(`$('startLab').click()`);
  await until(`!!endExperiment&&telemetry?.watts>100&&series.length>=4`);
  await run(`openPCStats({reset:true})`);
  const heap=[],t0=performance.now();let previous=0;
  do{
    await wait(Math.min(1000,Math.max(10,seconds*1000-(performance.now()-t0))));
    const stat=await run(`({alive:page==='monitor'&&!!endExperiment&&!telemetry.tripped&&telemetry.watts>0,heap:performance.memory.usedJSHeapSize,frames:openPCStats().frames})`);
    assert(stat.alive,'Thermal experiment stopped');
    heap.push(stat.heap/1048576);
    if(Math.floor((performance.now()-t0)/30000)>previous){previous++;console.log('  elapsed',previous*30,'s, frames',stat.frames)}
  }while(performance.now()-t0<seconds*1000);
  const data=await run('openPCStats()');
  assert(data.frames>1&&data.frameTimeMs.p95>0&&data.drawCalls.avg>0&&data.uptimeMs>=seconds*1000&&!data.context.isLost,JSON.stringify(data));
  assert.equal(data.context.lost,0,'Unexpected context loss during timing');
  await run(`$('startLab').click()`);
  assert(await run(`!endExperiment&&series.length>1&&series.length<=100`));
  assert(data.batches?.active&&data.drawCalls.avg<500,'Repeated geometry did not batch');
  return {seconds:data.uptimeMs/1000,frames:data.frames,fps:data.fps,p95:data.frameTimeMs.p95,calls:data.drawCalls.avg,
    heap:[heap[0],Math.max(...heap),heap.at(-1)],geometry:data.memory.geometries,textures:data.memory.textures,size:data.width+'×'+data.height};
}

for(const [name,rate,quality,seconds] of profiles){
  await withBrowser(async browser=>{
    const {run,send,until}=browser;
    const url=new URL('index.html',import.meta.url);if(quality==='eco')url.searchParams.set('quality','eco');
    console.log(name,rate+'×',url.href);
    await send('Page.navigate',{url:url.href});
    await until(`document.readyState==='complete'&&!!window.openPCStats&&!!$('runLab')`);
    await run(`$('tourLater')?.click()`);
    assert.equal(await run('openPCStats().quality'),quality);
    const engine=await run(`(()=>{const gl=document.querySelector('#view canvas').getContext('webgl2');const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)})()`);
    const {product}=await send('Browser.getVersion');
    await send('Emulation.setCPUThrottlingRate',{rate});
    const stats=await measure(browser,smoke?3:seconds);
    rows.push({name,rate,quality,product,engine,...stats});console.log('PASS',rows.at(-1));
    if(rate===1)await recoveryTests(browser);
  });
}
if(process.argv.includes('--report')&&!smoke){
  const f=x=>x.toFixed(1);
  const version=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/OPENPC LAB\s*\/\s*([\d.]+)/)?.[1]||'unversioned';
  const report=[
    '# Runtime experiment and WebGL recovery'+(native?' · Browser-selected renderer':' · Software rendering'),'',
    `Application ${version}. Measurement started ${started}. ${os.platform()} ${os.release()}, ${os.cpus()[0].model.trim()}, Node ${process.versions.node}, ${rows[0].product} headless. Renderer ${rows[0].engine}.`,'',
    '| Profile | Canvas pixels | Seconds | Frames | FPS | Frame interval p95 ms | Draw calls/frame | Heap start/peak/end MiB | Geometries/textures |',
    '|---|---|---:|---:|---:|---:|---:|---|---|',
    ...rows.map(r=>`| ${r.name} | ${r.size} | ${f(r.seconds)} | ${r.frames} | ${r.fps.toFixed(2)} | ${f(r.p95)} | ${f(r.calls)} | ${r.heap.map(f).join(' / ')} | ${r.geometry} / ${r.textures} |`),'',
    'All profiles use a 1280×800 viewport and DPR 1. Timing starts after four chart samples with default experiment settings. '+(native?'The browser selects its renderer.':'SwiftShader software rendering is requested.')+' Throttled profiles use a 4× CDP CPU scheduling slowdown. GPU capability, memory limits, and cooling remain those of the host. Eco caps pixel ratio at 0.75 and disables dynamic shadows.','',
    'The experiment updates at intervals of at least 64 ms. FPS counts Three.js render submissions, and p95 measures adjacent submission intervals. These values describe the observed update loop. JavaScript heap is sampled approximately once per second and excludes GPU and total browser memory.','',
    '## WebGL recovery','',
    'The normal profile uses WEBGL_lose_context twice on the same canvas. The runner checks the loss notice, restore event, scene state, and a 64×64 pixel sample after redraw. Recovery time includes a scripted 250 ms wait.','',
    ...recoveries.map(r=>`- ${r.view} recovered in ${f(r.ms)} ms with ${r.painted} nontransparent sample pixels and ${r.calls} draw calls.`),
    '- Close-up and undo state survive recovery, followed by a video-cable drag. The power-supply cutaway preserves its removed component, angle 37°, spacing 42, tray, and independent whole-PC state, followed by reinstallation.','',
    'Run `node bench.mjs'+(native?' --native':'')+'` to reproduce. Use `--smoke` for a short runner check. Reports are written only after full successful runs. Independent temporary browser profiles are validated and cleaned. Physical low-end devices, real touchscreens, and multi-hour durability require separate testing.',''
  ];
  const reportRoot=path.join(root,'artifacts','benchmarks');fs.mkdirSync(reportRoot,{recursive:true});
  fs.writeFileSync(path.join(reportRoot,native?'browser-renderer.md':'software-renderer.md'),report.join('\n'));
}
