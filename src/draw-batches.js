// Opaque repeated parts share a draw. The originals stay in the assembly tree for
// raycasting, mechanical animation, and the per-object materials used in close-ups.
function createDrawBatches(T,scene,pc,individual){
 const pools=new Map(),rotors=new Set(),batches=[];
 pc.traverse(o=>{if(o.userData.rotor)rotors.add(o.userData.rotor)});
 function onRotor(o){for(let p=o.parent;p;p=p.parent)if(rotors.has(p))return true;return false}
 function shown(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 pc.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.layers.mask!==1||o.children.length)return;
  const mat=o.material;
  if(!mat||Array.isArray(mat)||mat.transparent||mat.map||mat.vertexColors||!mat.visible)return;
  // Only the numeric paint presets opt into cross-colour batching. All other
  // materials must be identical, including normal maps and surface parameters.
  const key=[o.geometry.id,mat.userData.paintFamily??mat.id,o.castShadow,o.receiveShadow,o.renderOrder].join('/');
  if(!pools.has(key))pools.set(key,[]);
  pools.get(key).push(o);
 });
 for(const members of pools.values()){
  if(members.length<2)continue;
  const first=members[0],colors=members.some(o=>o.material!==first.material);
  const material=colors?first.material.clone():first.material;
  if(colors)material.color.setRGB(1,1,1);
  const batch=new T.InstancedMesh(first.geometry,material,members.length);
  batch.name='OPL repeated parts';batch.visible=false;
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
  batch.renderOrder=first.renderOrder;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Batches are siblings of pc. All hits use the original per-part meshes.
  batch.raycast=()=>{};scene.add(batch);
  batches.push({members,batch,colors,spins:members.some(onRotor)});
 }
 let enabled=true,active=false,dirty=true,rotation=false;
 const previous=scene.onBeforeRender;
 // WebGLRenderer calls this after world matrices update, before list construction.
 scene.onBeforeRender=function(...args){
  previous?.apply(this,args);
  const next=enabled&&!individual();
  if(next!==active){
   active=next;dirty=true;
   for(const {members,batch} of batches){
    batch.visible=false;
    for(const o of members)o.layers.set(active?1:0);
   }
  }
  if(!active||(!dirty&&!rotation))return;
  for(const {members,batch,colors,spins} of batches){
   if(!dirty&&!spins)continue;
   let count=0;
   for(const o of members){
    if(!shown(o))continue;
    batch.setMatrixAt(count,o.matrixWorld);
    if(colors&&dirty)batch.setColorAt(count,o.material.color);
    count++;
   }
   batch.count=count;batch.visible=count>0;
   if(!count)continue;
   batch.instanceMatrix.needsUpdate=true;
   if(colors&&dirty)batch.instanceColor.needsUpdate=true;
   batch.computeBoundingSphere();
  }
  dirty=rotation=false;
 };
 return {
  invalidate(){dirty=true},spin(){rotation=true},
  setEnabled(on){enabled=!!on},
  stats(){return {active,groups:batches.length,instances:batches.reduce((n,x)=>n+(x.batch.visible?x.batch.count:0),0)}}
 };
}
