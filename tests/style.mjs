// Use real Three objects and the real batch hook. Only the UI, clock and renderer are stubs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const elements=new Map(),frames=new Map();let now=0,id=0,closeup=false;
function element(){
 return {children:[],style:{setProperty(){}},classList:{remove(){},contains:k=>k==='closeup'&&closeup},
  append(){},prepend(){},setAttribute(k,v){this[k]=v},querySelectorAll:()=>[],
  addEventListener(k,fn){this[k]=fn},insertAdjacentHTML(_,html){
   if(this.id==='designPanel'){
    const buttons=html.match(/<button title=/g);$('presets').children=buttons.map(element);
    assert.equal(html.match(/<i style=/g).length,buttons.length*6);
   }
  }};
}
function $(key){if(!elements.has(key))elements.set(key,element());return elements.get(key)}
const motion=element(),canvas=element(),document={...element(),head:element(),body:element(),createElement:element,querySelector:$};
let save=JSON.stringify({gpu:'#f9faff',type:'wood',glass:28});
const localStorage={getItem:()=>save,setItem(k,v){assert.equal(k,'openpc-style:1');save=v}};
const scope=vm.createContext({console,AbortController,setTimeout,clearTimeout,$,document,localStorage,stage:$('stage'),
 matchMedia:()=>motion,performance:{now:()=>now},page:'bench',catalog:{p:{kind:'wire'}},
 requestAnimationFrame(fn){frames.set(++id,fn);return id},cancelAnimationFrame:i=>frames.delete(i)});
scope.window=scope.self=scope;
for(const file of ['vendor/three.js','src/studio.js','src/draw-batches.js']){
 vm.runInContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),scope,{filename:file});
}
const settings=vm.runInContext('styleSettings',scope),defaults=vm.runInContext('studioDefaults',scope);
assert.equal(settings.gpu,'#f9faff');assert.equal(settings.type,'wood');assert.equal(settings.glass,28);
assert.equal(settings.lightMode,'steady');assert.equal(settings.lightSpeed,3);
assert.deepEqual(scope.readStyle({type:'constructor',lightMode:'blink',lightSpeed:1.2,gpu:'bad',intensity:-1}),defaults);
const swatches=$('presets').children,sets=new Set();assert.equal(swatches.length,12);
for(const b of swatches){
 b.onclick();assert(b['aria-pressed']);sets.add(settings.background);
 assert.deepEqual(scope.readStyle(JSON.parse(save)),settings);
}
assert.equal(sets.size,12);swatches[1].onclick();assert.equal(settings.gpu,'#f9faff');
swatches[2].onclick();assert.equal(settings.type,'wood');$('defaultStyle').onclick();assert.deepEqual(settings,defaults);
console.log('PASS studio: 12 swatches, legacy defaults, invalid inputs, storage round trips');

const T=scope.THREE,scene=new T.Scene(),cube=new T.BoxGeometry(),mint=0x6affda,violet=0x9383ff,steel=0x394452;
function group(parent){const g=new T.Group();parent.add(g);return g}
function box(parent,x,y,z,w,h,d,material){
 if(typeof material==='number'){
  const light=material===mint||material===violet;
  material=light?new T.MeshBasicMaterial({color:material}):new T.MeshStandardMaterial({color:material});
  material.userData.paintFamily=light?'light':'metal';
 }
 const m=new T.Mesh(cube,material);parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
}
const pc=group(scene),card=group(pc),supply=group(pc);pc.scale.setScalar(.001);
const mounts=Object.fromEntries(['front','back','glass','stand','top','p'].map(k=>[k,group(pc)]));
mounts.front.position.x=254;mounts.top.position.y=222;mounts.p.userData.key='p';
box(mounts.front,0,0,0,8,416,3,steel);box(mounts.glass,0,0,0,440,423,4,new T.MeshPhysicalMaterial({transparent:true}));
box(mounts.glass,215,0,0,12,425,6,steel);
const strip=box(pc,0,0,0,32,4,2,mint),twin=box(pc,40,0,0,32,4,2,mint);
const upper=box(pc,0,131,0,32,4,2,mint),mark=box(mounts.p,0,0,0,3,1,1,mint);
let batches,draws=0;
function render(){scene.updateMatrixWorld(true);scene.onBeforeRender();draws++}
function draw(){batches?.invalidate();render()}
scope.mountStudio({T,pc,card,supply,mounts,box,group,scene,renderer:{domElement:canvas},draw,lightDraw:render,
 mint,violet,steel,black:0x111620,gray:0x65758b});
batches=scope.createDrawBatches(T,scene,pc,()=>closeup);draw();
const input=(key,value)=>$(key).oninput({target:{value}});
const sizes=new Set();
for(const type of ['panorama','mesh','wood','halo','prism','transit']){
 input('type',type);const bounds=new T.Box3();
 mounts.front.traverseVisible(o=>{if(o.isMesh)bounds.expandByObject(o)});
 sizes.add(bounds.max.x.toFixed(4));assert(batches.stats().active);
}
assert.equal(sizes.size,6);assert.equal(mounts.top.children.filter(c=>c.visible).length,1);
mounts.top.visible=false;scope.dress();assert(!mounts.top.visible);
console.log('PASS studio: six distinct panel profiles, removable mounts and batches');

function step(dt){
 now+=dt;assert(frames.size<=1);const fns=[...frames.values()];frames.clear();for(const f of fns)f(now);
}
const rgb=()=>strip.material.color.getHex();
const batch=scene.children.find(m=>m.isInstancedMesh&&m.material===strip.material);
assert(batch?.visible);assert.equal(twin.material,strip.material);assert.equal(frames.size,0);
input('lightMode','breath');const before=rgb(),version=batch.instanceMatrix.version;
const start=draws;step(28);assert.equal(start,draws);step(1972);assert.notEqual(before,rgb());
assert.equal(batch.material.color.getHex(),rgb());assert.equal(batch.instanceMatrix.version,version);
input('lightMode','gradient');const a=rgb();step(2000);assert.notEqual(a,rgb());
input('lightMode','wave');assert.notEqual(upper.material.color.getHex(),rgb());
input('lightSpeed',5);assert.deepEqual(scope.readStyle(JSON.parse(save)),settings);
const prior=draws;scope.page='psuView';step(500);assert.equal(draws,prior);assert.equal(frames.size,0);
scope.page='bench';draw();assert.equal(frames.size,1);document.hidden=true;document.visibilitychange();assert(!frames.size);
document.hidden=false;document.visibilitychange();assert.equal(frames.size,1);
canvas.webglcontextlost();assert(!frames.size);canvas.webglcontextrestored();step(500);assert.equal(frames.size,1);
const original=strip.material,ghost=new T.MeshBasicMaterial({color:0x786454});strip.material=ghost;closeup=true;
const pane=mounts.front.children.find(m=>m.material?.transparent),tint=pane.material;pane.material=ghost;
const held=draws;step(500);input('color-lights','#ff0000');assert.equal(draws,held);assert.equal(ghost.color.getHex(),0x786454);
input('glassTint',35);assert.equal(ghost.opacity,1);assert.equal(tint.opacity,.35);pane.material=tint;
strip.material=original;closeup=false;draw();assert.equal(frames.size,1);
motion.matches=true;motion.change();assert(!frames.size);motion.matches=false;motion.change();assert.equal(frames.size,1);
input('lightMode','off');assert(!frames.size);assert.equal(rgb(),0);assert.equal(mark.material.color.getHex(),mint);
$('defaultStyle').onclick();assert.deepEqual(settings,defaults);assert(!frames.size);
console.log('PASS studio: timed RGB changes, static transforms, section/close-up/hidden/context pauses, reduced motion and off');
