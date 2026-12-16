// Offline unit tests for the renderer hooks. No WebGL or browser is started here.
// bench.mjs separately exercises the real browser events and canvas readback.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../src/performance.js',import.meta.url),'utf8');
for(const eco of [false,true]){
  let now=0,lost=false,notice,ratio=2,redrawn=0;
  const canvas=new EventTarget(),queue=new Map(),paints=[];
  const gl={isContextLost:()=>lost};
  const renderer={
    domElement:canvas,getContext:()=>gl,shadowMap:{enabled:true},
    info:{render:{calls:9},memory:{geometries:4,textures:3}},
    setSize(w,h){canvas.width=w*ratio;canvas.height=h*ratio},
    setPixelRatio(v){ratio=v},render(name){paints.push(name)}
  };
  const host={clientWidth:800,clientHeight:500,append(el){notice=el}};
  let seq=0;
  const context=vm.createContext({
    window:{},Event,URLSearchParams,location:{search:eco?'?quality=eco':''},devicePixelRatio:2,
    document:{createElement:()=>({style:{},setAttribute(){}})},performance:{now:()=>now},
    requestAnimationFrame(fn){queue.set(++seq,fn);return seq},cancelAnimationFrame(id){queue.delete(id)},
    page:'bench',updateSection(){renderer.render(context.page)}
  });
  vm.runInContext(source,context);
  const hands={current:'v'};
  context.installResilience({renderer,host,draw:()=>renderer.render('main'),hands});
  const stats=context.window.openPCStats;
  canvas.addEventListener('openpc:redrawn',()=>redrawn++);
  assert.equal(renderer.shadowMap.enabled,!eco);
  assert.equal(ratio,eco?.75:2);
  const loss=()=>{
    lost=true;
    const event=new Event('webglcontextlost',{cancelable:true});
    canvas.dispatchEvent(event);
    assert(event.defaultPrevented&&!notice.hidden&&stats().context.isLost);
    const before=paints.length;renderer.render('lost');assert.equal(paints.length,before);
  };
  const restore=()=>{
    lost=false;now+=250;
    renderer.info={render:{calls:17},memory:{geometries:8,textures:2}};
    canvas.dispatchEvent(new Event('webglcontextrestored'));
  };
  const flush=()=>{for(const fn of queue.values())fn();queue.clear()};
  loss();restore();flush();
  assert(notice.hidden&&renderer.shadowMap.needsUpdate);
  assert.equal(stats().context.lastRestoreMs,250);
  assert.equal(stats().hand,'v');assert.equal(stats().render.calls,17);
  assert.equal(stats().width,800*ratio);assert.equal(stats().height,500*ratio);
  // A second loss before the next animation frame must cancel the stale repaint.
  loss();restore();loss();flush();assert.equal(redrawn,1);
  hands.current=null;context.page='loopView';restore();flush();
  context.page='psuView';loss();restore();flush();
  assert.deepEqual(paints,['main','loopView','psuView']);
  assert.equal(redrawn,3);assert.equal(stats().context.lost,4);
  stats({reset:true});
  for(let i=0;i<10000;i++){now+=100;renderer.render('timed')}
  const final=stats();
  assert.equal(final.frames,10000);assert.equal(final.fps,10);
  assert.equal(final.drawCalls.avg,17);assert.equal(final.frameTimeMs.p95,100);
  assert(final.frameTimeMs.count<=8192&&final.drawCalls.count<=8192);
  assert.equal(stats({reset:true}).frames,0);
}
console.log('PASS simulated events: normal/eco, both sections, interrupted restore, bounded sampling');
