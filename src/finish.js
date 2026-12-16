// Shared camera, service clearances and independently inspectable section models.
function refine(ctx){
 const {T,cam,renderer,scene,pc,host,mounts:M,phase,ring,plastic,group,box,disc,wire,batch,cube,steel,black,alloy,gray,gold,mint,board,card,plugP,flexP,texture,text,draw}=ctx;
 const V=T.Vector3, reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let tween,raf,exam=false;
 const snap=()=>({p:cam.position.clone(),q:cam.quaternion.clone(),h:cam.top});
 function stop(){cancelAnimationFrame(raf);tween=null;host.classList.remove('moving')}
 function paint(){if(exam)return;
  if(tween){const t=Math.min(1,(performance.now()-tween.time)/tween.ms),u=t*t*(3-2*t),a=tween.from,b=tween.to;
   cam.position.lerpVectors(a.p,b.p,u);cam.quaternion.slerpQuaternions(a.q,b.q,u);
   cam.top=a.h*Math.pow(b.h/a.h,u);cam.bottom=-cam.top;cam.right=cam.top*host.clientWidth/host.clientHeight;cam.left=-cam.right;cam.updateProjectionMatrix();
   cancelAnimationFrame(raf);if(t<1)raf=requestAnimationFrame(paint);else {stop();requestAnimationFrame(draw)}
  }renderer.render(scene,cam)
 }
 function glide(change){const from=snap();stop();change();if(reduced()||exam)return;
  const to=snap();tween={from,to,time:performance.now(),ms:Math.abs(from.h-to.h)<.035?145:330};host.classList.add('moving');paint()}
 // Bevelled fastener heads and shared helical ridges, in local coordinates.
 const points=Array.from({length:129},(_,i)=>new V(2*Math.cos(i*.39),2*Math.sin(i*.39),-2-i*.075));
 const helix=new T.TubeGeometry(new T.CatmullRomCurve3(points),128,.29,5);
 const bevel=new T.CylinderGeometry(4.4,4.9,1.2,24).rotateX(Math.PI/2);
 for(const k of keys.filter(k=>catalog[k].kind==='screw')){
  const m=M[k];m.children.filter(c=>c.geometry?.type==='TorusGeometry'&&c.position.z<0).forEach(c=>{m.remove(c);c.geometry.dispose()});
  const thread=new T.Mesh(helix,alloy);thread.scale.setScalar(k.length===1?1.32:1);m.add(thread);
  if(k.length>1){const rim=new T.Mesh(bevel,alloy);rim.position.z=.87;m.add(rim)}
 }
 // Contact shading, memory pins, keyed sockets, GPU rear ventilation and fans.
 const under=texture(pc,0,-234,0,710,385,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,25,w/2,h/2,w/2);g.addColorStop(0,'#000000de');g.addColorStop(1,'#00000000');c.fillStyle=g;const a=c.getTransform();c.scale(1,h/w);c.fillRect(0,0,w,w);c.setTransform(a)});under.rotation.x=-Math.PI/2;
 const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 for(let x of [4,19,34,49]){batch(board,cube,gold,rows(58,i=>[x,20+i*2.18,-68,1.4,.68,2]));box(board,x,74,-67,5,3,4,black)}
 for(let i=0;i<2;i++){
  const m=M[dimms[i]];for(const sign of [-1,1]){box(m,sign*4.4,0,5,1.3,126,16,gray);batch(m,cube,alloy,rows(27,j=>[sign*5.3,-59+4.5*j,6,1,1,14]))}
 }
 for(let y of [-7,7])batch(card,cube,black,rows(11,i=>[-145,y,-64+i*6,2,6,3]));
 const spare=new T.MeshStandardMaterial({color:0x15212d,roughness:.52});
 for(const id of fans){const m=M[id];for(const a of [-1,1])for(const b of [-1,1]){disc(m,a*51,b*51,-1,7,4,spare);disc(m,a*51,b*51,1.1,3,1,black)}}
 // Cables follow a reserved run beside the board. The last segment bends as the socket is released.
 const harness=[];
 for(const k of keys.filter(id=>catalog[id].kind==='wire'&&id.length>1)){
  const plug=M[k],origin=plug.position.clone(),x=origin.x,y=origin.y,z=origin.z;
  const count=k==='atx'?12:k==='eps'?4:3,step=k==='atx'?2.7:3.4;
  const socket=group(plug.parent,x,y,z-8);socket.userData.key=k;if(k==='atx')socket.rotation.z=Math.PI/2;box(socket,0,0,0,count*step+4,13,5,black);
  plug.children[0].scale.x=count*step+2;
  for(let i=0;i<count;i++)for(const sign of [1,-1]){const a=(i-(count-1)/2)*step;box(socket,a,sign*2.7,2.6,step-.6,4,1,gold);box(plug,a,sign*2.7,-7,step-.5,3.6,3,steel)}
  const end=new V(x<0?-195:Math.min(199,x+39),y>125?165:y< -90?-119:y+18,z+13);
  if(k==='atx')end.set(71,124,-18);
  if(k==='pump')end.set(-184,155,-21);
  if(k==='eps')end.set(-194,146,-23);
  const wires=plug.children.filter(c=>c.geometry.type==='TubeGeometry');
  for(const obj of wires){obj.geometry.dispose();plug.remove(obj)}
  const geom=new T.BufferGeometry(),n=20,edges=6,buf=new Float32Array(count*n*edges*3),idx=[];
  for(let i=0;i<count;i++)for(let j=0;j<n-1;j++)for(let a=0;a<edges;a++){
   const p=(i*n+j)*edges,b=p+a,c=p+(a+1)%edges;idx.push(b,c,b+edges,c,c+edges,b+edges)}
  geom.setAttribute('position',new T.BufferAttribute(buf,3));geom.setIndex(idx);
  const cable=new T.Mesh(geom,new T.MeshStandardMaterial({color:0x445366,side:T.DoubleSide}));plug.parent.add(cable);cable.frustumCulled=false;cable.userData.key=k;
  let last;
  harness.push(active=>{cable.visible=socket.visible=plug.visible&&(!active||active===k);const stamp=phase[k]+'|'+Dynamics.signature(phase);if(last===stamp)return;last=stamp;
   const p=plug.position,curve=new T.CatmullRomCurve3([p.clone(),p.clone().add(new V(0,9,13)),p.clone().lerp(end,.54).add(new V(0,13,21)),end]);
   const centers=curve.getSpacedPoints(n-1),half=(count-1)*step/2+1.2;
   const frames=ctx.route(k,centers,plug.parent,k==='atx'?[1.2,half,1.2]:[half,1.2,1.2],[k,...catalog[k].base]);
   for(let j=0;j<n;j++)for(let i=0;i<count;i++)for(let a=0;a<edges;a++){
    const angle=a*2*Math.PI/edges,offset=(i-(count-1)/2)*step;centers[j].clone().addScaledVector(frames.normals[j],1.12*Math.cos(angle)).addScaledVector(frames.binormals[j],1.12*Math.sin(angle)).add(k==='atx'?new V(0,offset,0):new V(offset,0,0)).toArray(buf,3*((i*n+j)*edges+a))}
   geom.attributes.position.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingSphere();
  });
 }
 const ghosted=new Map(),ghost=new T.MeshBasicMaterial({color:0x86b6da,transparent:true,opacity:.075,depthWrite:false});
 function reveal(active){
  for(const [o,material] of ghosted)o.material=material;
  ghosted.clear();
  if(!active||$('isolate')?.getAttribute('aria-pressed')!=='true')return;
  const subject=M[active];
  pc.traverseVisible(o=>{if(!o.isMesh)return;
   for(let a=o;a;a=a.parent){if(a===subject||a.userData.key===active||a.name==='driver')return}
   ghosted.set(o,o.material);o.material=ghost;
  });
 }
 const gpuLead=ctx.supply.children.find(o=>o.userData.key==='p'&&o.isMesh);
 function pose(active){
  // Release axially before moving sideways. Keep the plug outside the swept card volume.
  const park=phase.p*Math.min(1,phase.g*5+(['g','cpu','ram','board','disk'].includes(owner(active))||active==='g'?1:0));
  plugP.position.x+=78*park;flexP();
  const cut=!!active&&!['g','v','p','a','b','l'].includes(active);
  if(cut&&!['glass','front','back','top','psu'].includes(active)){plugP.visible=false;M.v.visible=false;ctx.externalVideo.visible=false}
  gpuLead.visible=plugP.visible;
  if(active==='l'||active==='g'){gpuLead.visible=plugP.visible=false}
  for(const run of harness)run(active);reveal(active);
 }
 const lab=new T.Scene();lab.environment=scene.environment;lab.add(new T.HemisphereLight(0xedfaff,0x879bb7,1.8));const lamp=new T.DirectionalLight(0xffffff,2.2);lamp.position.set(4,5,2);lab.add(lamp);
 const root=group(lab);root.scale.setScalar(.001);const stacks={};
 for(const id of ['psu','cool']){
  const base=group(root),stages=[0,1,2].map(()=>group(base));stacks[id]={base,stages};const [lower,mid,upper]=stages;
  if(id==='psu'){
   box(lower,0,0,-22,176,106,5,steel);box(lower,0,0,-18,168,98,3,0x226152);
   for(let x of [-62,-38]){disc(lower,x,14,-4,10,25,black);disc(lower,x,14,9,9,1,alloy)}
   for(let x of [12,53]){box(mid,x,5,10,32,44,21,black);box(mid,x,5,11,25,46,23,0xd79b32)}
   for(let i=0;i<12;i++)box(mid,-68+i*5,-20,8,2,30,25,alloy);
   for(let i=0;i<6;i++)disc(lower,-55+21*i,-35,-11,5,12,0x4273a3);
   box(upper,0,0,32,172,105,3,plastic);disc(upper,0,0,36,45,5,black);
   for(let i=0;i<9;i++){const r=group(upper);r.rotation.z=i*.698;box(r,4,24,41,15,33,3,gray).rotation.z=.4}disc(upper,0,0,44,12,6,alloy);
   for(let i=1;i<6;i++)ring(upper,49,8*i,.8,alloy);
  }else{
   disc(lower,0,0,-28,48,7,0xc57a4c);for(let i=-17;i<=17;i++)box(lower,i*2,0,-19,.9,52,10,0xda905a);
   disc(mid,0,0,-3,48,9,steel);for(let i=0;i<9;i++){const r=group(mid);r.rotation.z=i*.698;box(r,4,20,5,4,32,9,0x52ccd3).rotation.z=.5}disc(mid,0,0,8,9,9,alloy);
   disc(upper,0,0,27,46,16,black);ring(upper,36,42,1.7,mint);text(upper,0,0,36,52,'OPL  AIO');
   for(let i of [-1,1])wire(mid,[[38,i*13,0],[70,i*13,0],[80,i*29,-18],[112,i*35,-35]],5,i===1?0x439dad:0xe68c58);
   box(mid,130,0,-35,38,110,21,steel);for(let y=-48;y<50;y+=4)box(mid,130,y,-23,34,1.7,4,alloy);
  }
 }
 const inside=sectionKit({T,stacks,host,lab,renderer,group,box,alloy,steel});
  const lens=new T.OrthographicCamera(-1,1,1,-1,.01,4);
  window.sectionView=(id,spread,offsetAngle=0,zoom=1,pitch=Math.atan(.52))=>{exam=!!id;stop();if(!id){inside.clearGestures();draw();return}
  if(!stacks[id])stacks[id]=buildSection(id,root,ctx);
  inside.sync(id,lens);const angle=.68+offsetAngle;for(const [k,obj] of Object.entries(stacks)){obj.base.visible=k===id;obj.stages.forEach((m,i)=>m.position.z=(i-1)*spread*.77)}
  const ratio=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);const minHeight=stacks[id].span||.156;
  lens.zoom=zoom;lens.top=Math.max(minHeight,(stacks[id].span ? .188 : .217)/ratio);
  lens.bottom=-lens.top;lens.right=lens.top*ratio;lens.left=-lens.right;
  const centerX=id==='cool'?.024:0,horizontal=Math.cos(pitch);
  lens.position.set(centerX+Math.sin(angle)*horizontal,Math.sin(pitch),Math.cos(angle)*horizontal);
  lens.lookAt(centerX,0,0);lens.updateProjectionMatrix();renderer.render(lab,lens)
 };
 // Air path tracers are illustrative. Each stream is tied to its own simulated fan.
 const airGeo=new T.ConeGeometry(3.3,13,7),dir=new V(0,1,0),dummy=new T.Object3D();
 const streams=fans.map((id,i)=>{
  const path=new T.CatmullRomCurve3((i<3?[[293,131-i*131,14],[205,131-i*131,50],[92,128-i*86,78],[-64,131-i*64,64],[-182,174,28],[-212,247,28]]:[[139,109-(i-3)*126,-76],[139,109-(i-3)*126,58],[76,132-(i-3)*60,98],[-23,184,73],[-52,249,40]]).map(a=>new V(...a)));
  const marks=new T.InstancedMesh(airGeo,new T.MeshBasicMaterial({transparent:true,opacity:.82,depthTest:false,depthWrite:false}),14);marks.renderOrder=15;marks.frustumCulled=false;marks.visible=false;marks.raycast=()=>{};pc.add(marks);
  return {id,path,marks};
 });
 let offset=0;
 window.flowView=(rate,dt)=>{offset=(offset+dt*rate*.0018)%1;
  for(const {id,path,marks} of streams){marks.visible=!!rate&&session.s[id]&&session.s[id+'wire'];if(!marks.visible)continue;
   for(let i=0;i<14;i++){const u=(offset+i/14)%1;dummy.position.copy(path.getPointAt(u));dummy.quaternion.setFromUnitVectors(dir,path.getTangentAt(u));dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix);marks.setColorAt(i,new T.Color(0x50edff).lerp(new T.Color(0xff9955),Math.min(1,Math.max(0,(u-.42)*3))))}
   marks.instanceMatrix.needsUpdate=true;marks.instanceColor.needsUpdate=true;
  }
 };
 window.spinFans=(rpm,dt)=>{for(const k of fans)if(session.s[k]&&session.s[k+'wire'])M[k].userData.rotor.rotation.z-=dt*rpm*.007;ctx.invalidateRotors();draw()};
 return {glide,paint,pose,stop,get busy(){return !!tween}};
}
