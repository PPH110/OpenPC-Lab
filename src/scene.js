// OPL-01 · dimensions in millimetres, one world unit per metre
(()=>{
const T=window.THREE,host=$('view');let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch{
 host.innerHTML='<p style="margin:145px 12%;text-align:center">3D 视图需要 WebGL 2。可继续使用部件按钮练习，或启用浏览器硬件加速后重新打开。</p>';document.querySelector('.tools').hidden=true;return}
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,6),canvas=renderer.domElement,V=T.Vector3;
host.append(canvas);renderer.setPixelRatio(Math.min(2,devicePixelRatio));
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const pc=group(scene);pc.scale.setScalar(.001);
scene.add(new T.HemisphereLight(0xe3eeff,0x728098,1.12));
for(const [x,y,z,c,i] of [[4,6,3,0xf1faff,2.25],[-3,1,2,0x92caff,1.2],[1,3,-5,0xb39bff,2]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
const black=0x111620,steel=0x394452,gray=0x65758b,light=0xabb6c2,mint=0x6affda,violet=0x9383ff;
const mats=new Map(),cube=new T.BoxGeometry(),rounds=new Map();let batches;
function mesh(p,geo,c,x,y,z){
 if(typeof c==='number'){
  if(!mats.has(c)){
   const light=[mint,violet].includes(c);
   const material=light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:c===black?.74:.4,metalness:c===black?.12:.46});
   material.userData.paintFamily=light?'light':c===black?'plastic':'metal';mats.set(c,material);
  }
  c=mats.get(c);
 }
 const m=new T.Mesh(geo,c);p.add(m);m.position.set(x,y,z);return m;
}
function box(p,x,y,z,w,h,d,c){const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m}
function disc(p,x,y,z,r,d,c){const key=`d/${r}/${d}`;if(!rounds.has(key))rounds.set(key,new T.CylinderGeometry(r,r,d,40));const m=mesh(p,rounds.get(key),c,x,y,z);m.rotation.x=Math.PI/2;return m}
function ring(p,z,r,w,c){const key=`r/${r}/${w}`;if(!rounds.has(key))rounds.set(key,new T.TorusGeometry(r,w,7,56));mesh(p,rounds.get(key),c,0,0,z)}
function texture(p,x,y,z,w,h,paint){const a=document.createElement('canvas');a.width=1024;a.height=Math.round(1024*h/w);let ctx=a.getContext('2d');paint(ctx,a.width,a.height);const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z)}
function text(p,x,y,z,w,str){return texture(p,x,y,z,w,w*.2,(c,w,h)=>{c.fillStyle='#dce7f3';c.font='bold 134px Arial';c.textBaseline='middle';c.fillText(str,8,h/2,w-16)})}
function wire(p,points,r,c){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V(...a))),36,r,8),c,0,0,0)}
const blade=new T.Shape();blade.moveTo(0,8);blade.bezierCurveTo(-20,27,-22,45,-9,47);blade.lineTo(13,46);blade.quadraticCurveTo(0,27,10,10);blade.closePath();
const vane=new T.ExtrudeGeometry(blade,{depth:2,bevelEnabled:false});
function fan(p,x,y,z,size,angle=0){const g=group(p,x,y,z);g.scale.setScalar(size/120);g.rotation.y=angle;
 box(g,0,0,-9,119,119,12,black);disc(g,0,0,0,56,5,0x090d14);
 const rotor=group(g);g.userData.rotor=rotor;for(let j=0;j<9;j++){const q=group(rotor);q.rotation.z=j*Math.PI*2/9;mesh(q,vane,0x425365,0,0,4).rotation.y=.33}
 ring(g,6,54,2.1,mint);ring(g,7,50,1,violet);disc(g,0,0,8,16,9,steel);ring(g,13,13,.7,gray);box(g,0,0,13,9,9,1,light).rotation.z=.78;
  return g}
// Case rails, removable-side opening, feet and power shroud
const board=group(pc),supply=group(pc),cooler=group(pc);
box(pc,0,211,0,446,12,220,steel);box(pc,0,-211,0,446,13,220,steel);
for(let x of [-216,216]){if(x>0)box(pc,x,0,0,11,417,218,black);else{box(pc,x,101,0,9,210,215,black);box(pc,x,-131,0,9,142,215,black)}box(pc,x,0,108,14,430,7,steel);for(let z of [-77,77])box(pc,x*.8,-225,z,53,17,40,black)}
for(let i=0;i<34;i++)box(pc,-179+i*10.4,217,0,6,1,148,black);

box(supply,0,-165,0,417,78,204,0x202a36);box(supply,-36,-128,0,344,4,205,gray);
texture(supply,-110,-165,103,163,45,(c,w,h)=>{c.fillStyle='#0b1018';for(let j=0;j<h;j+=30)for(let i=0;i<w;i+=29){c.beginPath();c.arc(i+j%60*.45,j,10,0,7);c.fill()}});
text(supply,69,-163,103,104,'OPENPC   /   650');box(supply,132,-162,104,3,16,2,mint);

box(pc,237,0,109,23,431,9,steel);box(pc,248,0,108,2,398,3,mint);
for(let i=0;i<3;i++)box(pc,197,218,60-i*22,12,3,8,black);
// Board and cooling
box(board,-72,30,-94,266,311,8,0x182631);
texture(board,-72,30,-89,264,307,(c,w,h)=>{c.strokeStyle='#365060';c.lineWidth=3;for(let j=0;j<130;j++){let x=(j*131)%w,y=(j*307)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x+70,y+70);c.lineTo(x+70,y+240);c.stroke();c.fillStyle='#8a939f';c.fillRect(x,y,9,6)}});
for(let y of [-100,-71,-41]){box(board,-86,y,-80,182,9,16,steel);box(board,-86,y,-70,173,3,4,black)}

box(board,-160,92,-66,54,140,39,steel);for(let i=0;i<8;i++)box(board,-169+i*5,93,-45,2,128,5,black);
box(board,-66,153,-71,102,29,31,steel);for(let i=0;i<12;i++)box(board,-115+8*i,153,-54,4,28,5,black);

const pump=group(cooler,-67,79,-44);disc(pump,0,0,0,43,56,black);disc(pump,0,0,29,38,4,steel);ring(pump,32,35,2,violet);ring(pump,33,32,.8,mint);text(pump,0,0,33,45,'OPL');
// Compute in chassis space, then return to the translating parent. Never interpolate
// a new smooth spline through a corrected path: its overshoot could re-enter a box.
let routingStamp='',obstacles=[];const routes=new Map();
function route(key,points,parent,radius,skip){
 const stamp=Dynamics.signature(phase);
 if(stamp!==routingStamp){routingStamp=stamp;obstacles=Dynamics.volumes(phase)}
 const shift=parent===pc?null:parent.position;
 if(shift)for(const p of points)p.add(shift);
 Dynamics.solve(points,obstacles,radius,skip);
 routes.set(key,{points:points.map(p=>p.clone()),radius,skip,parent});
 if(shift)for(const p of points)p.sub(shift);
 const normals=[],binormals=[],tangent=new V();let normal=new V(0,0,1);
 for(let j=0;j<points.length;j++){
  tangent.subVectors(points[Math.min(j+1,points.length-1)],points[Math.max(0,j-1)]).normalize();
  if(!tangent.lengthSq())tangent.set(0,1,0);
  if(Math.abs(normal.dot(tangent))>.99)normal.set(Math.abs(tangent.x)<.8?1:0,Math.abs(tangent.x)<.8?0:1,0);
  const b=new V().crossVectors(tangent,normal).normalize();normal=new V().crossVectors(b,tangent).normalize();
  normals.push(normal);binormals.push(b);
 }
 return {normals,binormals};
}
window.inspectRouting=()=>Object.fromEntries([...routes].filter(([,r])=>r.parent.visible).map(([key,r])=>[key,Dynamics.crossings(r.points,obstacles,r.radius,r.skip)]));
const hoses=[0,1].map(i=>{
 const {segments:n,radius:r,points:control}=Dynamics.hose(i),sides=10;
 const path=new T.CatmullRomCurve3(control.map(a=>new V(...a)));
 const original=path.getSpacedPoints(n),geo=new T.TubeGeometry(path,n,r,sides,false),tube=mesh(cooler,geo,0x212b37,0,0,0);
 tube.userData.key='cool';let stamp;
 return ()=>{
  const next=Dynamics.signature(phase);if(stamp===next||!cooler.visible)return;stamp=next;
  const points=original.map(p=>p.clone()),f=route('hose'+i,points,cooler,r,['cool']);
  const p=new V();for(let j=0;j<=n;j++)for(let a=0;a<=sides;a++){
   const rad=a*Math.PI*2/sides;p.copy(points[j]).addScaledVector(f.normals[j],-r*Math.cos(rad)).addScaledVector(f.binormals[j],r*Math.sin(rad));
   geo.attributes.position.setXYZ(j*(sides+1)+a,p.x,p.y,p.z);
  }
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 };
});
box(cooler,-25,194,5,296,20,161,0x212733);for(let i=0;i<40;i++)box(cooler,-165+i*7,194,86,3,15,3,black);


// Graphics assembly with independent mechanical bindings
const card=group(pc,-62,-31,0);card.userData.key='g';box(card,0,20,-11,279,3,137,0x19232c);box(card,0,0,-8,278,33,129,steel);
for(let i=0;i<43;i++)box(card,-129+6*i,0,58,3,29,5,black);
box(card,0,-14,65,282,10,9,gray);box(card,0,14,65,283,10,9,gray);box(card,7,0,69,153,32,5,0x1b2230);text(card,9,0,72,119,'OPL   /   GRAPHICS');
for(let i of [-1,1]){box(card,i*114,0,69,47,30,9,steel);for(let j=0;j<3;j++)box(card,i*114-10+j*9,0,74,4,19,2,i===1?mint:gray).rotation.z=-.4;let rot=group(card,i*65,-22,-8);rot.rotation.x=Math.PI/2;fan(rot,0,0,0,109)}
box(card,-142,0,-1,5,52,150,light);
box(pc,-203,-29,87,13,79,7,gray);
const mounts={g:card};for(let [k,y] of [['a',-9],['b',-51]]){let q=mounts[k]=group(pc,-203,y,94);q.userData.key=k;disc(q,0,0,0,7,8,light);for(let angle of [0,1.57])box(q,0,0,4,10,2,1,black).rotation.z=angle}
const latch=mounts.l=group(board,-49,-7,-76);latch.userData.key='l';
// Precision parts and close-up materials
const alloy=new T.MeshStandardMaterial({color:0xbcc8d8,metalness:.76,roughness:.28});
const gold=new T.MeshStandardMaterial({color:0xffbf48,metalness:.56,roughness:.35});
const plastic=new T.MeshStandardMaterial({color:0x253143,roughness:.75});
const env=document.createElement('canvas');env.width=512;env.height=256;
const ec=env.getContext('2d'),sky=ec.createLinearGradient(0,0,0,256);
['#7488a0','#242e3a','#526887','#101825','#0c1018'].forEach((c,i)=>sky.addColorStop(i/4,c));ec.fillStyle=sky;ec.fillRect(0,0,512,256);
ec.fillStyle='#d9efff';for(const x of [30,130,260,420])ec.fillRect(x,45,30,72);
const studio=new T.CanvasTexture(env);studio.mapping=T.EquirectangularReflectionMapping;studio.colorSpace=T.SRGBColorSpace;scene.environment=studio;scene.environmentIntensity=.65;
function batch(p,geo,c,coords){const m=new T.InstancedMesh(geo,c,coords.length),o=new T.Object3D();coords.forEach(([x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix)});p.add(m);return m}
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
// VRM capacitors, pads, shield details and DIMM clips
batch(board,new T.CylinderGeometry(3.6,3.6,9,14).rotateX(Math.PI/2),alloy,seq(11,i=>[-124,38+11*i,-84,1,1,1]).concat(seq(8,i=>[-182+i*12,10,-84,1,1,1])));
batch(board,cube,plastic,seq(21,i=>[-183+i*11,-112,-84,8,8,7]).concat(seq(12,i=>[-104+i*8,124,-84,6,9,7])));
batch(board,cube,alloy,seq(96,i=>[-175+i%32*6,23+Math.floor(i/32)*3,-87,3,1.2,1.8]));

for(let y of [116,130,144])box(board,-159,y,-42,46,3,3,gray).rotation.z=-.36;
text(board,-162,86,-42,44,'OPL  X16');text(board,-158,-24,-87,57,'PCIe 4.0');
texture(board,-68,28,-88,246,299,(c,w,h)=>{for(let j=0;j<105;j++){let x=(139*j)%w,y=(229*j)%h;c.fillStyle='#25313d';c.fillRect(x,y,32,20);c.fillStyle='#8b999e';for(let i=0;i<4;i++)for(let n of [-3,21])c.fillRect(x+3+i*7,y+n,3,3);c.strokeStyle='#507875';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-27,y-27);c.lineTo(x-27,y-125);c.stroke()}});
// Top plate with silk printing, heatsink, fasteners and gold contacts
const plate=texture(card,0,22,-10,276,134,(c,w,h)=>{c.fillStyle='#263242';c.fillRect(0,0,w,h);c.fillStyle='#101923';for(let i=0;i<29;i++){c.beginPath();c.moveTo(510+16*i,46);c.lineTo(520+16*i,46);c.lineTo(425+16*i,198);c.lineTo(415+16*i,198);c.fill()}c.strokeStyle='#627181';c.lineWidth=4;c.strokeRect(10,10,w-20,h-20);c.strokeRect(210,115,193,193);c.fillStyle='#a7bcc9';c.font='bold 36px monospace';c.fillText('OPL  //  X16',42,425);c.fillStyle='#55d3b5';c.fillRect(40,439,109,6);for(let j=0;j<12;j++){c.beginPath();c.arc(36+j%6*190,36+Math.floor(j/6)*(h-72),9,0,7);c.fillStyle='#7f94a4';c.fill()}});plate.rotation.x=-Math.PI/2;
for(let x of [-87,87]){box(card,x,1,70,9,36,8,alloy).rotation.z=-.3;for(let y of [-11,11])disc(card,x+y*.3,y,75,2,2,black)}
for(let x of [-36,37])wire(card,[[x,0,58],[x,22,44],[x,23,-49]],2.4,0xa26446);
box(card,-54,20,-86,98,1.6,16,0x162c33);batch(card,cube,gold,seq(58,i=>[-100+i*1.55+(i>8?3:0),21,-87,.99,.35,11]));
for(let y of [-15,-7])box(board,-114,y,-80,113,4,20,plastic);box(board,-114,-11,-88,113,9,4,black);
batch(board,cube,gold,seq(60,i=>[-166+i*1.75,-11,-84,.65,3,3]));
for(let x of [-170,-58])box(board,x,-11,-78,3,13,19,gray);
box(latch,0,7,0,10,15,9,gray);box(latch,0,15,0,16,7,15,0x3fbcab);box(latch,-6,4,0,9,5,6,plastic);disc(latch,0,0,5,3,3,alloy);
for(let i=-2;i<=2;i++)box(latch,i*2.5,15,8,1,5,1,black);
for(let k of ['a','b']){const q=mounts[k];q.children[0].material=alloy;ring(q,3.9,6,.45,steel);disc(q,0,0,-8,2.7,12,steel);for(let i=0;i<9;i++)ring(q,-4-i,2.8,.36,light);disc(pc,-203,q.position.y,90.8,5,.6,black);const seat=group(pc,-203,q.position.y,91);ring(seat,0,5,.6,light)}
// Sockets remain on the card, plugs and strain reliefs move independently
const plugP=mounts.p=group(pc,32,7,50),plugV=mounts.v=group(pc,-237,-31,35);
plugP.userData.key='p';plugV.userData.key='v';
box(card,94,23,50,32,10,23,black);box(plugP,0,0,0,28,20,20,plastic);box(plugP,0,3,12,10,17,4,mint);
for(let i=0;i<4;i++)for(let j of [-1,1]){const x=i*6.7-10;box(card,94+x,28,50+j*5,5.6,1,7,gray);box(card,94+x,28.6,50+j*5,4,1,5,black);box(plugP,x,-12,j*5,5,6,6,steel);box(plugP,x,-15,j*5,2,1,3,gold)}
box(card,-147,0,35,6,15,28,black);box(plugV,0,0,0,30,16,24,plastic);box(plugV,18,0,0,9,10,19,alloy);box(plugV,0,8,0,16,1,10,gray);
for(let i=0;i<5;i++){box(plugV,-16-i*3,0,0,1.7,13-i,15-i,steel);box(plugP,-11+i*5.5,0,10,2,15,2,black)}
function bundle(root,plug,num){const power=plug===plugP;
 const geometry=new T.BufferGeometry(),len=29,edges=7,verts=new Float32Array(len*edges*3*num),indices=[];
 for(let i=0;i<num;i++)for(let j=0;j<len-1;j++)for(let a=0;a<edges;a++){const n=(i*len+j)*edges,b=n+a,c=n+(a+1)%edges;indices.push(b,c,b+edges,c,c+edges,b+edges)}
 geometry.setAttribute('position',new T.BufferAttribute(verts,3));geometry.setIndex(indices);const obj=mesh(root,geometry,new T.MeshStandardMaterial({color:power?0x414e60:0x293846,side:T.DoubleSide}),0,0,0);obj.userData.key=plug.userData.key;obj.frustumCulled=false;if(power)supply.add(obj);else obj.name='external-video';
 let last='';return ()=>{const {x,y,z}=plug.position,id=x+','+y+','+z+Dynamics.signature(phase);if(last===id)return;last=id;
 const pts=power?[[x,y+8,z],[x,y+22,z+8],[x+21,y+18,87],[Math.max(87,x+28),-14,94],[104,-95,88],[108,-128,67]]:[[x-15,y,z],[x-48,y,z],[x-63,-65,42],[-326,-129,42],[-385,-157,27]];
 const curve=new T.CatmullRomCurve3(pts.map(a=>new V(...a))),points=curve.getSpacedPoints(len-1);
 const frames=route(power?'p':'v',points,power?supply:pc,power?[10.1,2.4,2.4]:5.4,power?['psu','p']:['v']);
 for(let j=0;j<len;j++)for(let i=0;i<num;i++)for(let a=0;a<edges;a++){const r=power?2.35:5.4,t=2*Math.PI*a/edges;points[j].clone().addScaledVector(frames.normals[j],r*Math.cos(t)).addScaledVector(frames.binormals[j],r*Math.sin(t)).add(new V((i-(num-1)/2)*5.1,0,0)).toArray(verts,3*((i*len+j)*edges+a))}
 geometry.attributes.position.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere()}}
const flexP=bundle(pc,plugP,4),flexV=bundle(pc,plugV,1);
supply.add(plugP);const externalVideo=pc.getObjectByName('external-video');
const extended=buildTower({T,pc,board,supply,cooler,mounts,group,box,disc,fan,wire,ring,batch,cube,alloy,plastic,gold,steel,black,gray,mint,violet,text,texture});
let yaw=.42,pitch=.25,zoom=1,tag=null,world;const pin=document.createElement('button');pin.className='target';host.append(pin);let placement;pin.onclick=()=>placement.open(tag);
function draw(){if(hands.active){placement?.hide();return hands.draw()}let w=host.clientWidth,h=host.clientHeight;const span=Math.max(document.body.classList.contains('gallery')?.68:.574,.73*h/w)/zoom;cam.top=span/2;cam.bottom=-cam.top;cam.right=span*w/h/2;cam.left=-cam.right;cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));cam.lookAt(0,0,0);cam.updateProjectionMatrix();finish.paint();
 placement?.sync();
 pin.hidden=leader.hidden=true;
  if(!tag||page!=='bench')return;
 // Point to the destination when the component has moved to the tray.
 const target=(catalog[tag].kind!=='wire'&&extended.targets[tag])|| (tag==='g'&&!world.g?new V(-114,-11,-72):'ab'.includes(tag)&&!world[tag]?new V(-203,mounts[tag].position.y,91):null);
 if(!world[tag]&&catalog[tag].kind==='wire'&&mounts[tag].visible){mounts[tag].updateWorldMatrix(true,false)}
  const pos=(target?pc.localToWorld(target.clone()):mounts[tag].getWorldPosition(new V())).project(cam);
 const x=(pos.x+1)*w/2,y=(1-pos.y)*h/2;
 if(x<0||x>w||y<0||y>h)return;
 const label=name(tag,world);pin.hidden=leader.hidden=false;
 if(pin.textContent!==label)pin.textContent=label;
 const edge=pin.offsetWidth/2+10,wide=w>=520;
 let tx=Math.max(edge,Math.min(w-edge,x+(x<w/2?-1:1)*Math.min(w*.2,145)));
 let ty=Math.max(65,Math.min(h-65,y+(tag==='b'||tag==='g'?1:-1)*(wide?72:56)));
 // Keep the action label clear of the title at left and the vertical camera toolbar.
 if(tx-edge<180&&ty<(wide?134:76))ty=Math.min(h-62,Math.max(wide?134:76,y+60));
 if(tx+edge>w-65&&ty<220)tx=Math.max(edge,w-65-edge);
 pin.style.left=tx+'px';pin.style.top=ty+'px';
 leader.style.cssText=`position:absolute;pointer-events:none;left:${x}px;top:${y}px;height:1px;background:#71efcb;transform-origin:left center;width:${Math.hypot(tx-x,ty-y)}px;transform:rotate(${Math.atan2(ty-y,tx-x)}rad)`;
}
const leader=document.createElement('div');host.insertBefore(leader,pin);
const phase={};let frame=0;
function pose(){
 batches?.invalidate();
 for(const key of ['a','b']){const q=mounts[key],t=phase[key];q.visible=t<1;q.position.z=94+t*32;q.rotation.z=t*2*Math.PI}
 latch.rotation.z=-1.2*phase.l;mounts.v.position.x=-237-45*phase.v;
 mounts.p.position.y=7+44*phase.p;mounts.p.position.x=32;flexV();
 card.visible=phase.g<1||hands.current==='g';card.position.z=phase.g*192;mounts.v.visible=externalVideo.visible=phase.g<1;mounts.p.visible=true;extended.update(phase,hands.current);for(const update of hoses)update();finish.pose(hands.current);window.dress?.();window.refreshShadows?.();draw();
}
window.syncScene=(s,k)=>{
 placement?.reset();
 if(document.body.classList.contains('gallery')){s=initial(true);k=null}
  hands.close(false);finish.stop();cancelAnimationFrame(frame);const before={...phase},instant=!world||page==='gallery'||page==='monitor'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 world=s;tag=k;const start=performance.now();
 function tick(now){let active=false;
  for(const key of keys){const end=s[key]?0:1,t=instant?1:Math.min(1,Math.max(0,(now-start)/(key==='g'?470:310)));
   const from=before[key]??end;phase[key]=from+(end-from)*t*t*(3-2*t);if(t<1&&from!==end)active=true;else phase[key]=end}
  pose();if(active)frame=requestAnimationFrame(tick);
 }tick(start);
};
function scale(d){finish.glide(()=>{zoom=Math.min(3.8,Math.max(.65,zoom*d));draw()})}
$('plus').onclick=()=>scale(1.17);$('minus').onclick=()=>scale(1/1.17);$('home').onclick=()=>{finish.glide(()=>{yaw=.42;pitch=.25;zoom=1;draw()})};
canvas.onwheel=e=>{e.preventDefault();if(placement?.busy)return;scale(Math.exp(-e.deltaY*.001))};let drag;
const touches=new Map();let separation=0;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touches.set(e.pointerId,[e.clientX,e.clientY])});
canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){drag=null;const [a,b]=touches.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(separation){zoom=Math.min(3.8,Math.max(.65,zoom*d/separation));draw()}separation=d}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(touches.size>1)drag=null;touches.delete(e.pointerId);separation=0});
canvas.onpointerdown=e=>{if(placement?.busy)return;finish.stop();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.008;pitch=Math.max(-1.3,Math.min(1.3,drag[3]+(e.clientY-drag[1])*.008));draw()};
function pickPart(x,y){
 const ray=new T.Raycaster();ray.layers.enable(1);ray.setFromCamera(new T.Vector2(x,y),cam);
 let m=ray.intersectObjects(pc.children,true).find(hit=>{for(let p=hit.object;p;p=p.parent)if(!p.visible)return false;return true})?.object;
 while(m&&!m.userData.key)m=m.parent;
 return m?.userData.key;
}
canvas.onpointercancel=()=>drag=null;canvas.onpointerup=e=>{
 const d=drag;drag=null;if(!d||page!=='bench'||Math.hypot(e.clientX-d[0],e.clientY-d[1])>4)return;
 const r=canvas.getBoundingClientRect(),k=pickPart(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
 placement.open(placement.hit(e,k));
};
const finish=refine({invalidateRotors:()=>batches?.spin(),route,externalVideo,T,renderer,scene,pc,host,cam,mounts,extended,phase,group,box,mesh,wire,ring,disc,batch,cube,steel,black,light,mint,gray,plastic,alloy,gold,texture,text,flexP,board,card,cooler,supply,plugP,draw,pose});
detailScene({T,pc,cam,scene,renderer,board,card,box,group,disc,alloy,gold,steel,black,text,wire,ring,texture,draw});
const hands=makeHands({finish,views:extended.views,T,cam,host,renderer,scene,pc,mounts,phase,pose,pin,leader,group,disc,box,alloy,steel,mint,black,ring,
 stop(){cancelAnimationFrame(frame);drag=null},getState:()=>world});
 placement=installPlacement({T,pc,cam,host,canvas,hands,targets:extended.targets});
mountStudio({T,pc,card,supply,board,mounts,box,group,scene,renderer,lightDraw:draw,draw:()=>{batches?.invalidate();draw()},pose,mint,violet,steel,black,gray,phase});
batches=createDrawBatches(T,scene,pc,()=>hands.active);
window.trayModels=createTrayModels(T,mounts);
if(typeof installResilience==='function')installResilience({T,renderer,scene,cam,pc,host,draw,pose,finish,hands,batches});
// Test-only A/B views use the same camera, kept entirely in memory.
if(new URLSearchParams(location.search).has('verify')){
 window.compareDrawMode=(on)=>{batches.setEnabled(on);window.refreshShadows?.();draw();return renderer.info.render.calls};
 window.probePart=(k)=>{const p=mounts[k].getWorldPosition(new V()).project(cam);return pickPart(p.x,p.y)};
 window.probePoint=k=>{
  const p=mounts[k].getWorldPosition(new V()).project(cam),r=canvas.getBoundingClientRect();
  return {x:r.left+(1+p.x)*r.width/2,y:r.top+(1-p.y)*r.height/2,hit:pickPart(p.x,p.y)};
 };
}
new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);draw();updateSection()}).observe(host);render();
})();
