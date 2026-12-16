// Node 22+ and local Microsoft Edge. Run `node bench.mjs` for the full test.
// --smoke checks the harness only. --report leaves V0.8 baselines untouched.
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
const profiles=[['常规',1,'standard',20],['受限',4,'standard',120],['受限 + eco',4,'eco',20]];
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
  await restore(browser,'视频线特写');
  const [end,start]=await run(`(()=>{const r=$('hand').getBoundingClientRect();return [...$('hand').querySelectorAll('circle')].map(c=>[c.cx.baseVal.value+r.left,c.cy.baseVal.value+r.top])})()`);
  for(const [type,[x,y]] of [['mousePressed',start],['mouseMoved',end],['mouseReleased',end]]){
    await send('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:type==='mouseMoved'?0:1});
  }
  assert(await run(`!session.s.v&&$('hand').hidden`),'Video cable drag after restore');
  await run(`$('sections').click();$('piece').value='1';$('piece').dispatchEvent(new Event('change'));$('detach').click();$('angle').value=37;$('spread').value=42;updateSection()`);
  assert(await run(`page==='psuView'&&$('pieces').children.length===1&&!session.s.v`));
  await restore(browser,'电源剖面');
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
  const report=[
    '# 0.9 运行实验与 WebGL 恢复实测'+(native?' · 浏览器默认渲染器':' · 软件渲染'),'',
    `测试开始于 ${started}。${os.platform()} ${os.release()}，${os.cpus()[0].model.trim()}，Node ${process.versions.node}，${rows[0].product} 无头模式，渲染器为 ${rows[0].engine}。`,'',
    '| 场景 | 画布像素 | 实测秒数 | 帧数 | FPS | 帧间隔 p95 (ms) | 每帧 draw calls | JS 堆首 / 峰 / 末 (MiB) | 几何体 / 纹理 |',
    '|---|---|---:|---:|---:|---:|---:|---|---|',
    ...rows.map(r=>`| ${r.name} | ${r.size} | ${f(r.seconds)} | ${r.frames} | ${r.fps.toFixed(2)} | ${f(r.p95)} | ${f(r.calls)} | ${r.heap.map(f).join(' / ')} | ${r.geometry} / ${r.textures} |`),'',
    '三组均使用 1280×800 视口和 DPR 1，点击「运行实验」及「开始实验」，默认参数预热至四个曲线采样点后计时。'+(native?'浏览器自行选择渲染器，实际后端见上表前的环境信息。':'常规组使用 SwiftShader 软件渲染。')+'受限组在相同环境用 CDP 将页面 CPU 调度放慢 4 倍，未模拟实体低端机的 GPU、内存上限或散热。`?quality=eco` 另将渲染像素比限制到 0.75 并关闭动态阴影。','',
    '实验每隔至少 64 ms 更新一次。FPS 统计计时期间的 Three.js 实际渲染提交，p95 取相邻提交间隔的第 95 百分位，不能等同于显示器帧率。约每秒检查实验仍在运行并采样 JS 堆，不含显存或浏览器总内存。长测时长仅覆盖本次观察窗口。','',
    '## WebGL 恢复','',
    '常规组另用 `WEBGL_lose_context` 在同一画布上触发两次真实丢失和恢复。每次确认丢失提示、恢复事件、状态一致，并在重绘时读取 64×64 画布样本。耗时从丢失事件至重绘提交，含脚本等待的 250 ms。','',
    ...recoveries.map(r=>`- ${r.view}恢复用时 ${f(r.ms)} ms，读到 ${r.painted} 个非透明采样点，${r.calls} 次绘制。`),
    '- 打开检修面板后，视频线特写与撤销状态保持，恢复后使用鼠标拖出视频线。切到电源剖面取下一件，角度 37°、分层 42、托盘及整机状态在恢复前后一致，随后通过托盘成功装回。','',
    '在项目目录运行 `node bench.mjs'+(native?' --native':'')+'` 可复测。`--smoke` 仅做短测，`--report` 在完整通过后更新此报告。临时 Edge 配置及缓存放在项目目录，结束前校验绝对路径并清理。',''
  ];
  fs.writeFileSync(path.join(root,'docs',native?'09-benchmark-native.md':'09-benchmark.md'),report.join('\n'));
}
