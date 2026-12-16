// Dimensions and travel vectors are specified in mm, in the open chassis frame.
function buildTower({T,pc,board,supply,cooler,mounts,group,box,disc,fan,wire,ring,batch,cube,alloy,plastic,gold,steel,black,gray,mint,violet,text,texture}){
 const views={},targets={},motions=[],V=T.Vector3;
 function mount(id,obj,at,delta=Dynamics.offset(id,1),size=140,eye=[-.8,.4,1],custom){
  const origin=obj.position.clone(),a=new V(...at),d=new V(...delta);
  targets[id]=a;mounts[id]=obj;obj.userData.key=id;obj.name=id;
  views[id]=[a.clone().addScaledVector(d,.5).toArray(),eye,size,at,a.clone().add(d).toArray()];
  motions.push((f,active)=>{const t=f[id];obj.visible=t<1||!stored(id)||active===id;
   const [x,y,z]=Dynamics.offset(id,t);
   obj.position.set(origin.x+x,origin.y+y,origin.z+z);if(custom)custom(obj,t,f,origin)});
  return obj;
 }
 function bolt(id,side=false){
  const [x,y,z]=Dynamics.anchor(id);
  const q=group(pc,x,y,z);disc(q,0,0,0,4.6,3,alloy);disc(q,0,0,-6,2,10,gray);
  for(const a of [0,Math.PI/2])box(q,0,0,1.6,7,1.2,.6,black).rotation.z=a;
  for(let i=0;i<5;i++)ring(q,-3-i*1.6,2,.32,steel);
  if(side)q.rotation.y=Math.PI/2;
  mount(id,q,[x,y,z],undefined,104,side?[1,.16,.42]:[.37,.12,1],(m,t)=>m.rotation.z=t*2*Math.PI);
 }
 function plug(id,parent=board){
  const [x,y,z]=Dynamics.anchor(id);
  const q=group(parent,x,y,z);box(q,0,0,0,14,10,12,plastic);box(q,0,0,7,8,3,2,mint);
  if(id==='atx')q.rotation.z=Math.PI/2;
  for(let i=-1;i<=1;i++)wire(q,[[3*i,0,3],[3*i,6,15],[12+3*i,12,18],[26,17+i*2,19]],1,gray);
  mount(id,q,[x,y,z],undefined,104,[.29,.18,1]);
 }
 mount('board',board,[-70,32,-88],undefined,515);
 mount('psu',supply,[0,-162,40],undefined,470);
 mount('cool',cooler,[-67,79,-12],undefined,410);
 for(let i=1;i<=6;i++)bolt('mb'+i);
 for(let i=0;i<4;i++){
  const x=i===0||i===3?-1:1,y=i<2?1:-1;
  bolt('ps'+(i+1));bolt('stud'+(i+1));
  box(cooler,-67+x*36,79+y*34,-39,18,17,17,steel);
 }
 bolt('rad1');bolt('rad2');
 plug('pump',cooler);plug('atx');plug('eps');plug('panel');
 // Socket, heat spreader and independent locking arm.
 box(board,-67,79,-84,78,78,10,gray);box(board,-67,79,-78,66,66,4,black);
 batch(board,cube,gold,Array.from({length:400},(_,i)=>[-95+i%20*3,51+Math.floor(i/20)*3,-75,1.6,1.6,2]));
 const cpu=mount('cpu',group(pc,...Dynamics.anchor('cpu')),[-67,79,-68],undefined,188);
 box(cpu,0,0,0,60,60,2,0x14554b);box(cpu,0,0,4,52,52,6,alloy);text(cpu,0,0,7.3,34,'OPL / X8');box(cpu,-27,27,2,4,4,1,gold).rotation.z=.785;
 const lever=mount('lever',group(board,...Dynamics.anchor('lever')),[-30,110,-68],[0,-51,62],165,[-.45,.3,1],(m,t)=>m.rotation.x=Dynamics.angle('lever',t));
 box(lever,0,32,0,3,68,4,alloy);box(lever,0,63,0,8,12,7,mint);
 const paste=mount('paste',group(pc,...Dynamics.anchor('paste')),[-82,79,-64],[32,0,0],97,[0,.1,1],(m,t)=>m.scale.x=Math.max(.01,1-t));
 disc(paste,0,0,0,16,1,0xb6bac4);
 // Two 16 GB modules, each with one moving clip.
 for(let i=0;i<4;i++){const x=4+i*15;box(board,x,84,-79,10,140,17,black);box(board,x,84,-70,3,135,2,gray);box(board,x,14,-66,10,9,15,gray)}
 dimms.forEach((k,i)=>{const x=19+i*30;
  const ram=mount(k,group(pc,...Dynamics.anchor(k)),[x,84,-42],undefined,238,[-.89,.18,1]);
  box(ram,0,0,0,7,132,32,steel);box(ram,0,0,18,6,122,5,i?mint:violet);
  for(let j=-3;j<=3;j++)box(ram,-4,j*16,1,1.5,13,20,black);
  batch(ram,cube,gold,Array.from({length:60},(_,j)=>[0,-60+2*j+(j>30?2:0),-18,3,1,5]));
  const clip=mount(k+'lock',group(board,...Dynamics.anchor(k+'lock')),[x,152,-44],[0,19,-11],86,[-.35,.12,1],(m,t)=>m.rotation.x=Dynamics.angle(k+'lock',t));
  box(clip,0,0,10,10,8,23,gray);box(clip,0,0,22,11,10,5,mint);
 });
 // M.2 hinge at socket end. Lifting and withdrawing are separate commands.
 const ssd=Dynamics.anchor('ssd');
 box(board,-37,ssd[1],-74,10,28,11,black);
 const disk=mount('ssd',group(pc,...ssd),[-77,ssd[1],-52],undefined,179,[.15,-.45,1],(m,t,f)=>m.rotation.y=Dynamics.angle('flat',f.flat));
 box(disk,-40,0,0,80,22,2,0x12716a);for(let i=0;i<3;i++)box(disk,-17-20*i,0,2,16,17,3,black);
 text(disk,-39,0,4,46,'M.2   NVMe');
 const lift=mount('flat',group(disk,-78,0,1),[-118,ssd[1],-68],[8,0,33],106,[-.75,-.43,1]);
 ring(lift,1,3,1,0xd8ad53);bolt('ssdFix');
 // Fan screws are separate from the rotors. Front fans pull out through the front opening.
 fans.forEach((k,i)=>{const side=i<3,[x,y,z]=Dynamics.anchor(k);
  const f=fan(pc,x,y,z,side?128:119,side?Math.PI/2:0);
  mount(k,f,[x,y,z],undefined,275,side?[1,.18,.85]:[-.8,.15,1]);
  for(let j=0;j<4;j++)bolt(k+'s'+(j+1),side);
  plug(k+'wire',f.parent);
 });
 // Service panels. The welded frame remains at the end of a full teardown.
 const stand=mount('stand',group(pc,...Dynamics.anchor('stand')),[61,-93,68],undefined,185,[-.95,.22,1]);
 disc(stand,0,4,0,15,8,black).rotation.x=0;disc(stand,0,10,0,11,5,alloy).rotation.x=0;
 disc(stand,0,28,0,8,34,steel).rotation.x=0;
 for(let i=0;i<5;i++)disc(stand,0,17+4*i,0,8.6,1.3,gray).rotation.x=0;
 disc(stand,0,43,0,9,4,mint).rotation.x=0;
 const pad=mount('pad',group(stand,0,71.5,0),Dynamics.anchor('pad'),undefined,86,[.28,.08,1]);
 disc(pad,0,-15,0,5,28,alloy).rotation.x=0;box(pad,0,0,0,26,6,16,steel);box(pad,0,3.5,0,26,2,16,black);
 const glass=mount('glass',group(pc,...Dynamics.anchor('glass')),Dynamics.anchor('glass'),undefined,630);
 box(glass,0,0,0,440,423,4,new T.MeshPhysicalMaterial({color:0x85aedd,transparent:true,opacity:.2,roughness:.18,depthWrite:false}));
 for(const x of [-215,215]){box(glass,x,0,0,12,425,6,black);box(glass,0,x,0,441,8,6,black)}
 bolt('glass1');bolt('glass2');
 const back=mount('back',group(pc,...Dynamics.anchor('back')),Dynamics.anchor('back'),undefined,605,[.82,.28,-1]);box(back,0,0,0,436,427,6,steel);
 const front=mount('front',group(pc,...Dynamics.anchor('front')),Dynamics.anchor('front'),undefined,580,[1,.18,.87]);
 for(let j=-12;j<=12;j++)box(front,0,0,j*8,8,416,3,steel);
 for(let y of [-208,208])box(front,0,y,0,9,8,220,gray);
 const top=mount('top',group(pc,...Dynamics.anchor('top')),Dynamics.anchor('top'),undefined,485,[.25,1,1]);
 for(let i=-8;i<=8;i++)box(top,0,0,i*10,376,4,5,steel);
 for(let x of [-187,187])box(top,x,0,0,6,5,166,gray);
 for(const k of keys)if(!mounts[k])throw Error('Missing model '+k);
 return {views,targets,update(f,active){
  for(const m of motions)m(f,active);
  for(const id of fans)mounts[id+'wire'].visible=f[id]<1||active===id;
  mounts.paste.visible=f.paste<1||active==='paste';
  if(active){const section=owner(active);
   if(section==='ram'){cooler.visible=false;for(const k of dimms)if(!active.startsWith(k))mounts[k].visible=false}
   if(section==='cpu')cooler.visible=false;
   if(active==='psu'){mounts.g.visible=false}
   if(active==='atx'||active==='eps'||active==='panel')for(const id of fans)mounts[id].visible=false;
   // Cutaway: mask only foreground parts which would hide the mechanism.
   if(['disk','board','cpu','ram'].includes(section)){mounts.g.visible=false;mounts.p.visible=false}
   if(section==='board'){cooler.visible=false;supply.visible=false}
   if(section==='disk')supply.visible=false;
  }
 }};
}
