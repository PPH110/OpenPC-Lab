// Exercise the same Three transforms, instance colours and ray masks as the browser.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const scope=vm.createContext({console,AbortController,setTimeout,clearTimeout});
scope.self=scope.window=scope;
for(const file of ['vendor/three.js','src/draw-batches.js']){
 vm.runInContext(fs.readFileSync(new URL('../'+file,import.meta.url),'utf8'),scope,{filename:file});
}
const T=scope.THREE,scene=new T.Scene(),pc=new T.Group();scene.add(pc);pc.scale.setScalar(.001);
const geom=new T.BoxGeometry(),paint=new T.MeshStandardMaterial({color:0xf0ab32});paint.userData.paintFamily='case';
const parts=Array.from({length:44},(_,i)=>{
 const parent=new T.Group();parent.position.x=i*3;parent.userData.key='bolt'+i;pc.add(parent);
 const m=new T.Mesh(geom,paint.clone());m.material.color.setRGB(i/44,.1,.2);parent.add(m);return m;
});
const mask=new T.Mesh(geom,new T.MeshBasicMaterial({transparent:true}));pc.add(mask);
const rotor=new T.Group(),vanes=new T.BoxGeometry();pc.add(rotor);pc.userData.rotor=rotor;
for(let i=0;i<3;i++){const v=new T.Mesh(vanes,paint);v.position.y=10+i;rotor.add(v)}
let detail=false;
const api=scope.createDrawBatches(T,scene,pc,()=>detail);
const [bolts,fan]=scene.children.filter(m=>m.isInstancedMesh);
function sync(){scene.updateMatrixWorld(true);scene.onBeforeRender()}
function check(){
 const seen=parts.filter(m=>m.parent.visible&&m.visible);assert.equal(bolts.count,seen.length);
 for(const [i,m] of seen.entries()){
  const out=new T.Matrix4(),color=new T.Color();bolts.getMatrixAt(i,out);bolts.getColorAt(i,color);
  assert(out.elements.every((v,j)=>Math.abs(v-m.matrixWorld.elements[j])<1e-6));
  assert(Math.abs(color.r-m.material.color.r)<1e-6);
 }
}
sync();check();assert.equal(api.stats().instances,47);assert.equal(mask.layers.mask,1);
const ray=new T.Raycaster(new T.Vector3(.009,0,.1),new T.Vector3(0,0,-1));ray.layers.enable(1);
const pick=()=>ray.intersectObjects(pc.children,true).filter(h=>h.object.parent.visible)[0]?.object.parent.userData.key;
assert.equal(pick(),'bolt3');parts[3].parent.visible=false;parts[9].visible=false;parts[18].parent.rotation.y=.78;
parts[6].material.color.setRGB(.92,.1,.2);api.invalidate();sync();check();assert.equal(pick(),undefined);
const version=bolts.instanceMatrix.version,oldFan=fan.instanceMatrix.version;
rotor.rotation.z=.23;api.spin();sync();assert.equal(bolts.instanceMatrix.version,version);assert(fan.instanceMatrix.version>oldFan);
const transform=new T.Matrix4();fan.getMatrixAt(0,transform);assert(Math.abs(transform.elements[12]-rotor.children[0].matrixWorld.elements[12])<1e-7);
detail=true;sync();assert(!api.stats().active&&!bolts.visible&&!fan.visible);assert(parts.every(o=>o.layers.mask===1));
parts[3].parent.visible=parts[9].visible=true;detail=false;sync();check();assert.equal(pick(),'bolt3');
for(let i=0;i<100;i++){api.setEnabled(i%2===1);sync();assert.equal(bolts.visible,!!(i%2));assert.equal(pick(),'bolt3')}
assert.equal(scene.children.length,3);
console.log('PASS batches: transforms, independent picks, colours, rotor-only updates, hide/show, 100 switches');
