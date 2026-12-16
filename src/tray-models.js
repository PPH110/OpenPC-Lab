// One small off-screen viewer for the whole tray. Cards share CPU geometry with the tower.
function createTrayModels(T,mounts){
 const width=200,height=112,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,6000);
 const models=new Map(),frames=new Map(),cards=new Map();let renderer,failed=false,styleStamp='';
 const keyLight=new T.DirectionalLight(0xfff7e9,3.1),rim=new T.DirectionalLight(0x9adfff,2.4);
 keyLight.position.set(2,4,3);rim.position.set(-3,1,-2);
 scene.add(new T.HemisphereLight(0xe5f5ff,0x9aadce,2.25),keyLight,rim);
 function surface(){
  const c=document.createElement('canvas');c.width=width;c.height=height;c.setAttribute('aria-hidden','true');return c;
 }
 function ensureViewer(){
  if(renderer)return true;if(failed)return false;
  try{
   renderer=new T.WebGLRenderer({canvas:surface(),alpha:true,antialias:true});
   renderer.setSize(width,height,false);
   renderer.domElement.addEventListener('webglcontextrestored',()=>{frames.clear();for(const [k,c] of cards)if(c.isConnected)paint(k,c,0)});
   return true;
  }catch{failed=true;return false}
 }
 // Omit separately removable parts and cables. Never reparent, rotate or recolour a live part.
 function copyBranch(src,parent,k){
  if(!src.visible||src.userData.key&&src.userData.key!==k)return;
  const node=src.isInstancedMesh?src.clone(false):src.isMesh?new T.Mesh(src.geometry,src.material):new T.Group();
  node.position.copy(src.position);node.quaternion.copy(src.quaternion);node.scale.copy(src.scale);node.layers.set(0);
  parent.add(node);for(const child of src.children)copyBranch(child,node,k);
 }
 function model(k){
  if(models.has(k))return models.get(k);
  const root=new T.Group(),body=new T.Group(),src=mounts[k];
  root.add(body);body.scale.copy(src.scale);for(const child of src.children)copyBranch(child,body,k);
  if(catalog[k].kind==='screw')body.rotation.set(-.55,1.02,.45);
  else if(k==='g')body.rotation.x=-.92;
  else if(k==='top')body.rotation.x=.92;
  else if(k==='front')body.rotation.set(0,-Math.PI/2,Math.PI/2,'ZXY');
  else if(k.startsWith('ram'))body.rotation.set(0,-1.08,Math.PI/2,'ZXY');
  // Keep rotated parts centred even when their local pivot is the edge of a slot.
  body.position.sub(new T.Box3().setFromObject(body).getCenter(new T.Vector3()));
  models.set(k,root);return root;
 }
 function paint(k,c,turn){
  if(!ensureViewer())return;
  const id=k+'/'+turn;let image=frames.get(id);
  if(!image){
   const part=model(k);part.rotation.set(.25,.38+turn*.19,-.1,'YXZ');scene.add(part);
   const box=new T.Box3().setFromObject(part),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const half=Math.max(1,size.y,size.x*height/width)*.55;
   cam.top=half;cam.bottom=-half;cam.right=half*width/height;cam.left=-cam.right;
   cam.position.copy(center);cam.position.z+=1500;cam.updateProjectionMatrix();
   try{renderer.render(scene,cam);image=surface();image.getContext('2d').drawImage(renderer.domElement,0,0)}finally{scene.remove(part)}
   if(frames.size>=96)frames.delete(frames.keys().next().value);frames.set(id,image);
  }
  const ctx=c.getContext('2d');ctx.clearRect(0,0,width,height);ctx.drawImage(image,0,0);c.dataset.angle=String(turn);
 }
 function card(k,b){
  const stamp=JSON.stringify(styleSettings);
  if(stamp!==styleStamp){
   for(const part of models.values())part.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
   models.clear();frames.clear();styleStamp=stamp;
  }
  if(!ensureViewer())return b;
  let c=cards.get(k);if(!c){c=surface();cards.set(k,c)}
  b.prepend(c);paint(k,c,0);
  const rotate=n=>{if(+c.dataset.angle!==n)paint(k,c,n)};
  b.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||e.buttons||b.disabled||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const r=b.getBoundingClientRect();rotate(Math.round(((e.clientX-r.left)/r.width-.5)*10));
  });
  b.addEventListener('pointerleave',()=>rotate(0));
  b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(Math.max(-8,Math.min(8,+c.dataset.angle+(e.key==='ArrowLeft'?-1:1))))}};
  return b;
 }
 return {card};
}
