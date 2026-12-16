// Three r180 reinstalls its WebGL caches first. Repaint the existing view afterwards,
// without rebuilding the workspace, resetting the camera or committing a gesture.
function installResilience({renderer,host,draw,hands,batches}) {
  const canvas=renderer.domElement, gl=renderer.getContext();
  const eco=new URLSearchParams(location.search).get('quality')==='eco';
  if(eco){
    renderer.setPixelRatio(Math.min(.75,devicePixelRatio));
    renderer.shadowMap.enabled=false;
  }
  const notice=document.createElement('p');
  notice.id='webglStatus';notice.setAttribute('role','status');notice.hidden=true;
  notice.style.cssText='position:absolute;z-index:8;top:36%;left:8%;right:8%;padding:14px;background:#0c1927ee;color:#d9fff4;border-radius:10px;text-align:center;pointer-events:none';
  host.append(notice);
  let losses=0,restores=0,started=0,restoreMs=null,pending=0;
  let sampleStarted=performance.now(),lastFrame=0,frames=0;
  const frameIntervals=[],frameCalls=[],frameTriangles=[],framePoints=[],frameLines=[];
  const maxSamples=8192;
  const push=(list,value)=>{if(Number.isFinite(value)){list.push(value);if(list.length>maxSamples)list.shift()}};
  const quantile=(list,p)=>{const a=list.slice().sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.max(0,Math.ceil(a.length*p)-1))]:null};
  const avg=list=>list.length?list.reduce((sum,value)=>sum+value,0)/list.length:null;
  const resetSamples=()=>{
    sampleStarted=performance.now();lastFrame=0;frames=0;
    frameIntervals.length=frameCalls.length=frameTriangles.length=framePoints.length=frameLines.length=0;
  };
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    cancelAnimationFrame(pending);
    losses++;started=performance.now();
    notice.textContent='3D 视图暂时中断，正在等待浏览器恢复。可继续使用文字按钮。';
    notice.hidden=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    pending=requestAnimationFrame(()=>{
      if(gl.isContextLost())return;
      try {
        renderer.setSize(host.clientWidth,host.clientHeight,false);
        // Static shadows are not regenerated automatically after context loss.
        renderer.shadowMap.needsUpdate=true;
        if(page.endsWith('View'))updateSection();
        else draw(); // Includes active close-ups and the running experiment.
        restores++;restoreMs=performance.now()-started;
        notice.hidden=true;
        canvas.dispatchEvent(new Event('openpc:redrawn'));
      } catch(error) {
        notice.textContent='3D 视图重绘失败。请导出装配进度后刷新页面。';
        console.error(error);
      }
    });
  });
  // Read the current renderer.info: Three replaces it on restoration. Keep a bounded
  // frame history so a long benchmark does not grow the page heap indefinitely.
  const originalRender=renderer.render.bind(renderer);
  renderer.render=(...args)=>{
    if(gl.isContextLost())return;
    const result=originalRender(...args);
    const t=performance.now();
    if(lastFrame&&t-lastFrame>=4)push(frameIntervals,t-lastFrame);
    lastFrame=t;frames++;
    const r=renderer.info.render||{};
    push(frameCalls,r.calls);push(frameTriangles,r.triangles);push(framePoints,r.points);push(frameLines,r.lines);
    return result;
  };
  window.openPCStats=(options={})=>{
    if(options.reset||options==='reset')resetSamples();
    const elapsed=Math.max(0,performance.now()-sampleStarted),r=renderer.info.render||{},m=renderer.info.memory||{},memory=performance.memory||{};
    const frameTime={count:frameIntervals.length,avg:avg(frameIntervals),p50:quantile(frameIntervals,.5),p95:quantile(frameIntervals,.95),max:frameIntervals.length?Math.max(...frameIntervals):null};
    const calls={count:frameCalls.length,avg:avg(frameCalls),p50:quantile(frameCalls,.5),p95:quantile(frameCalls,.95),max:frameCalls.length?Math.max(...frameCalls):null};
    return {
      version:1,quality:eco?'eco':'standard',width:canvas.width,height:canvas.height,
      uptimeMs:elapsed,frames,fps:elapsed?frames*1000/elapsed:0,frameTimeMs:frameTime,
      drawCalls:calls,triangles:{avg:avg(frameTriangles),p95:quantile(frameTriangles,.95)},
      points:{avg:avg(framePoints),p95:quantile(framePoints,.95)},lines:{avg:avg(frameLines),p95:quantile(frameLines,.95)},
      render:{...r},memory:{...m,usedJSHeapSize:Number.isFinite(memory.usedJSHeapSize)?memory.usedJSHeapSize:null,totalJSHeapSize:Number.isFinite(memory.totalJSHeapSize)?memory.totalJSHeapSize:null,jsHeapSizeLimit:Number.isFinite(memory.jsHeapSizeLimit)?memory.jsHeapSizeLimit:null},
      hand:hands.current,batches:batches?.stats(),context:{lost:losses,restored:restores,isLost:gl.isContextLost(),lastRestoreMs:restoreMs}
    };
  };
}
