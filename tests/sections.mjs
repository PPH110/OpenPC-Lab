// Real Three geometry, orthographic section camera and pick rays; only the DOM and GPU are simulated.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
function slice(file,start,end){
 const text=source('src/'+file+'.js'),a=text.indexOf(start),b=text.indexOf(end,a);
 assert(a>=0&&b>a,'Missing '+start+' or '+end);return text.slice(a,b);
}
const ids=new Map(),listeners=new Map(),capture=new Set();
const $=id=>ids.get(id);
function element(id){
 const el={id,style:{},children:[],isConnected:true,classList:{toggle(){}},
  append(n){this.children.push(n);if(n.id)ids.set(n.id,n)},
  remove(){this.isConnected=false;ids.delete(this.id)},
  replaceWith(n){this.append(n)},replaceChildren(){},setAttribute(k,v){this[k]=v},
  querySelector:()=>element(),click(){if(!this.disabled)this.onclick()},dispatchEvent(e){this['on'+e.type]?.(e)},
  set innerHTML(html){
   if(this.id==='labdeck'&&$('internal'))$('internal').remove();
   for(const [,key,tag] of html.matchAll(/id="([A-Za-z0-9_-]+)"([^>]*)>/g)){
    const child=element(key);child.value=tag.match(/value="([^"]*)"/)?.[1];child.disabled=tag.includes('disabled');
   }
   if(this.id==='internal')$('piece').count=(html.match(/<option /g)||[]).length;
  }
 };if(id)ids.set(id,el);return el;
}
const host={clientWidth:360,clientHeight:340,
 addEventListener(name,fn,opt){assert(opt===true||opt.capture);if(name==='wheel')assert.equal(opt.passive,false);listeners.set(name,fn)},
 hasPointerCapture:i=>capture.has(i),setPointerCapture:i=>capture.add(i),releasePointerCapture:i=>capture.delete(i)};
const canvas={getBoundingClientRect:()=>({width:host.clientWidth,height:host.clientHeight,left:0,top:0})};
const renderer={domElement:canvas,render(scene,lens){scene.updateMatrixWorld();lens.updateMatrixWorld();this.camera=lens}};
const scope=vm.createContext({assert,console,Event,AbortController,setTimeout,clearTimeout,host,renderer,$,
 stage:element('stage'),deck:element('labdeck'),document:{createElement:()=>element(),querySelector:s=>s==='main'?element():null,querySelectorAll:()=>[]},
 page:'bench',tick:0,endExperiment:null,render(){},cancelAnimationFrame(){},draw(){},stop(){}});
scope.self=scope.window=scope;
const run=text=>vm.runInContext(text,scope);run(source('vendor/three.js'));
run([
 'const T=THREE,V=T.Vector3,scene=new T.Scene(),alloy=0xc6d2da,gold=0xf9c272,plastic=0x112233;let exam=false;',
 slice('scene','const group=', 'const pc='),slice('scene','const black=', 'function texture('),
 'function text(p,x,y,z,w){return box(p,x,y,z,w,w*.2,.1,0xffffff)}',
 slice('scene','function wire(', 'const blade='),
 'const ctx={T,group,box,disc,ring,mesh,wire,text,steel,gray,alloy,gold,black,mint};',
 source('src/sections.js'),slice('detail','function sectionKit','function bootReport'),
 slice('lab','const sectionInfo=', 'function monitor('),slice('finish','const lab=new T.Scene()', '// Air path tracers')
].join('\n'));
const views={psuView:16,loopView:9,gpuView:8,cpuView:6,ramView:6,ssdView:6,fanView:6,boardView:10,hddView:8,airView:7};
const states=run('sectionPos');assert.deepEqual(Object.keys(states),Object.keys(views));
for(const [id,count] of Object.entries(views)){
 scope.setPage(id);assert.equal($('piece').count,count);assert.equal(renderer.camera.zoom,1);
 const stack=run('stacks[sectionInfo[page][0]]');
 assert.equal(stack.stages.flatMap(g=>g.children).length,count);
 const indexes=new Set();for(const layer of stack.stages)for(const node of layer.children){
  assert(node.children.length);indexes.add(node.userData.index);
  node.traverse(m=>{if(!m.geometry)return;m.geometry.computeBoundingSphere();assert(Number.isFinite(m.geometry.boundingSphere.radius))});
 }
 assert.equal(indexes.size,count);
 if(['boardView','hddView','airView'].includes(id)){
  for(const [w,h] of [[320,340],[880,739],[1280,540]]){
   host.clientWidth=w;host.clientHeight=h;scope.updateSection();
   const p=new scope.THREE.Vector3();
   stack.base.traverse(node=>{
    const points=node.geometry?.attributes.position;if(!points)return;
    for(let i=0;i<points.count;i++){
     p.fromBufferAttribute(points,i).applyMatrix4(node.matrixWorld).project(renderer.camera);
     assert(Math.max(Math.abs(p.x),Math.abs(p.y))<.985,id+' cropped at '+w+'x'+h+' '+p.toArray());
    }
   });
  }
  host.clientWidth=360;host.clientHeight=340;scope.updateSection();
 }
 for(let i=0;i<count;i++){$('piece').value=i;$('piece').onchange({target:$('piece')});$('detach').click()}
 assert.equal($('pieces').children.length,count);$('backOne').click();assert.equal($('pieces').children.length,count-1);
 $('whole').click();assert.equal($('pieces').children.length,0);
}
console.log('PASS 10 section models, 82 nonempty item groups with finite geometry, tray, undo and reset');
function fire(type,pointerId,x=100,y=100,extra={}){
 const e={type,pointerId,button:0,isTrusted:true,clientX:x,clientY:y,stopImmediatePropagation(){this.stopped=true},preventDefault(){this.prevented=true},...extra};
 listeners.get(type)(e);if(['pointerup','pointercancel','lostpointercapture'].includes(type))capture.delete(pointerId);return e;
}
const wheel=deltaY=>fire('wheel',null,0,0,{deltaY,deltaMode:0});
scope.setPage('boardView');const ev=wheel(-120);assert(ev.stopped&&ev.prevented);assert(states.boardView.zoom>1);
$('sectionZoomReset').click();assert.equal(renderer.camera.zoom,1);
fire('pointerdown',1);fire('pointerdown',2,200);fire('pointermove',2,300);
assert.equal(states.boardView.zoom,2);assert.equal($('sectionZoomValue').textContent,'200%');
assert.equal(renderer.camera.zoom,2);assert.equal(states.boardView.angle,0);
const beforeYaw=renderer.camera.position.clone();
fire('pointerup',2,300);fire('pointermove',1,160,150);fire('pointerup',1,160,150);
assert.equal(states.boardView.angle,-27.5);assert.equal(states.boardView.pitch,50.4);assert.equal(+$('piece').value,0);
assert(renderer.camera.position.x<beforeYaw.x&&renderer.camera.position.y>beforeYaw.y);
assert.equal($('angleValue').textContent,'-27°');assert.equal($('pitchValue').textContent,'50°');
$('detach').click();scope.setPage('airView');assert.equal(renderer.camera.zoom,1);
for(let i=0;i<15;i++)$('sectionZoomIn').click();assert.equal(renderer.camera.zoom,3);
for(let i=0;i<15;i++)$('sectionZoomOut').click();assert.equal(renderer.camera.zoom,.6);
scope.setPage('boardView');assert.equal(renderer.camera.zoom,2);assert.equal($('pieces').children.length,1);
$('sectionZoomReset').click();assert.equal(states.boardView.angle,-27.5);assert.equal($('pieces').children.length,1);
assert.equal(states.boardView.pitch,50.4);
$('sectionZoomIn').click();$('whole').click();assert.equal(renderer.camera.zoom,1);assert.equal(states.boardView.angle,0);
assert.equal(states.boardView.pitch,27.5);
fire('pointerdown',7);fire('pointermove',7,600,-500);assert.equal(states.boardView.pitch,-85);
assert(states.boardView.angle>120&&states.boardView.angle<140,'wrap across -180 degrees');
fire('pointermove',7,50,500);fire('pointerup',7,50,500);assert.equal(states.boardView.pitch,85);assert(states.boardView.angle>0);
assert(renderer.camera.position.toArray().every(Number.isFinite));$('whole').click();
console.log('PASS diagonal drag, reversed yaw, vertical pitch limits, 360 degree wrap, independent views and complete reset');
assert.equal(states.airView.zoom,.6);assert.equal($('pieces').children.length,0);
for(const end of ['pointercancel','lostpointercapture']){fire('pointerdown',3);fire(end,3);fire('pointermove',3,170);assert.equal(states.boardView.angle,0)}
fire('pointerdown',5);scope.setPage('bench');assert.equal(capture.size,0);assert(!$('sectionZoom'));
assert(!wheel(-120).stopped);assert(!fire('pointerdown',6).stopped);assert(!fire('pointermove',6,220).stopped);
console.log('PASS wheel, pinch to one-finger rotation, independent 60-300% zoom, buttons, reset and input isolation');
