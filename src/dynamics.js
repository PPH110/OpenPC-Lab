// All distances in the workshop are mm. Collision envelopes leave the mating faces clear.
const Dynamics=(()=>{
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
 // Shared by the renderer and the contact checks. Poses run from seated (0)
 // to withdrawn (1). Dimensions below are centres and HALF extents, in mm.
 const rig=Object.create(null),zero=[0,0,0];
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 function body(k,anchor,delta,shapes,options={}){
  rig[k]={anchor,delta,shapes,...options};
 }
 function bolt(k,x,y,z,side=false,big=false){
  const a=[x,y,z],shaft=big?2.8:2.2,head=big?7:4.9;
  // A circular fastener has the same envelope throughout a turn.
  body(k,a,side?[23,0,0]:[0,0,big?32:23],[[a,side?[2,head,head]:[head,head,big?4:2]],
   [add(a,side?[-6,0,0]:[0,0,-6]),side?[5,shaft,shaft]:[shaft,shaft,big?8:5]]]);
 }
 function plug(k,x,y,z,dy=26){
  const a=[x,y,z],half=k==='atx'?[5,17.2,7]:[k==='eps'?7.8:6.1,5,7];
  // First pull the pins straight out. Only then can the plug move sideways.
  body(k,a,[0,dy,17],[[a,half]],{via:[0,0,14]});
 }
 body('glass',[0,0,119],[0,0,215],[[[0,0,119],[220,212,2]]]);
 bolt('glass1',-215,188,126);bolt('glass2',-215,-188,126);
 body('back',[0,0,-114],[0,0,-195],[[[0,0,-114],[218,213,3]]]);
 body('front',[254,0,0],[160,0,0],[[[254,0,0],[4.5,212,110]]]);
 body('top',[0,222,0],[0,128,0],[[[0,222,0],[190,2.5,83]]]);
 body('board',zero,[0,0,200],[[[-72,30,-94],[133,155,4]],[[-160,92,-66],[27,70,20]],[[-66,153,-71],[51,14,16]]]);
 body('psu',zero,[0,0,206],[[[0,-165,0],[208.5,39,102]]]);
 body('cool',zero,[0,0,155],[[[-67,79,-42],[43,43,30]],[[-25,194,5],[148,10,80.5]]]);
 body('g',[-62,-31,0],[0,0,192],[[[-62,-30,0],[139.5,21,75]],
  [[-127,-57,-8],[54,9,54]],[[3,-57,-8],[54,9,54]],[[-204,-31,-1],[2.5,26,75]]]);
 body('v',[-237,-31,35],[-45,0,0],[[[-237,-31,35],[15,8,12]]]);
 body('p',[32,7,50],[0,44,0],[[[32,7,50],[14,10,12]]]);
 bolt('a',-203,-9,94,false,true);bolt('b',-203,-51,94,false,true);
 body('l',[-49,-7,-76],zero,[[[-49,8,-76],[8,3.5,7.5]],[[-49,0,-76],[5,7.5,4.5]]],{axis:2,angle:-1.2,parent:'board'});
 body('stand',[61,-126,68],[0,0,92],[[[61,-122,68],[15,4,15]],[[61,-100,68],[8.6,19,8.6]],[[61,-75.5,68],[13,4,8]]]);
 body('pad',[61,-54.5,68],[0,-21,0],[[[61,-54.5,68],[13,4.5,8]],[[61,-69.5,68],[5,14,5]]],{parent:'stand'});
 body('cpu',[-67,79,-72],[0,0,73],[[[-67,79,-69],[30,30,3.8]]]);
 body('paste',[-67,79,-64],zero,[[[-67,79,-64],[16,16,.5]]]);
 body('lever',[-30,47,-68],zero,Array.from({length:6},(_,i)=>[[-30,52.5+11*i,-68],[i===5?4:1.5,6,i===5?3.5:2]]),{axis:0,angle:1.38,parent:'board'});
 for(const [k,x] of [['ram1',19],['ram2',49]]){
  body(k,[x,84,-57],[0,0,85],[[[x,84,-56],[5.8,66,19]]]);
  body(k+'lock',[x,152,-66],zero,[[[x,152,-56],[5,4,11.5]],[[x,152,-44],[5.5,5,2.5]]],{axis:0,angle:-1.07,parent:'board'});
 }
 // The M.2 board rotates about its seated edge, then withdraws while tilted.
 // Short proxies keep its inclined underside and the gap below the GPU clear.
 body('ssd',[-40,-81,-69],[-38,0,18],Array.from({length:8},(_,i)=>[[-45-10*i,-81,-68],[5,11,3]]));
 body('flat',rig.ssd.anchor,zero,rig.ssd.shapes,{axis:1,angle:.436});
 bolt('ssdFix',-118,-81,-63);
 for(let i=0;i<5;i++){
  const k='fan'+(i+1),front=i<3,x=front?230:139,y=front?131-i*131:109-(i-3)*126,z=front?0:-70;
  body(k,[x,y,z],front?[107,0,0]:[0,0,116],[[[x,y,z],front?[16,63.5,63.5]:[59,59,15]]]);
  for(let j=0;j<4;j++){
   const u=(j===0||j===3?-1:1)*(front?55:52),v=(j<2?1:-1)*(front?55:52);
   bolt(k+'s'+(j+1),front?x+10:x+u,y+v,front?u:z+11,front);
  }
  plug(k+'wire',front?218:104,y-38,front?77:-43);
 }
 for(const [i,[x,y]] of [[-193,172],[-85,172],[37,174],[-193,-116],[-85,-116],[52,-116]].entries())bolt('mb'+(i+1),x,y,-83);
 for(let i=0;i<4;i++){
  const x=i===0||i===3?-1:1,y=i<2?1:-1;
  bolt('ps'+(i+1),x*195,-165+y*27,105);bolt('stud'+(i+1),-67+x*40,79+y*39,-25);
 }
 bolt('rad1',-162,194,92);bolt('rad2',110,194,92);
 plug('pump',-124,136,-42);plug('atx',67,92,-63);plug('eps',-165,167,-49,-26);plug('panel',22,-109,-73);
 const ids=Object.keys(rig);
 const anchor=k=>rig[k].anchor.slice();
 // The rendered hoses and the clearance fixtures use the same local coordinates.
 function hose(i){
  return {segments:48,radius:5.7,points:[[-62-16*i,45,-20],[-115-15*i,29,6+14*i],
   [-137-19*i,89,23+14*i],[-99-20*i,161,29+14*i],[-55-19*i,186,31+14*i]]};
 }
 function offset(k,t){
  const {via,delta}=rig[k];
  if(!via)return mix(zero,delta,t);
  return t<=.4?mix(zero,via,t/.4):mix(via,delta,(t-.4)/.6);
 }
 const angle=(k,t)=>(rig[k].angle||0)*t;
 function shapeAt(k,shape,t,tilt=1){
  let [center,half]=shape;
  const hinge=k==='ssd'?'flat':k,rotation=angle(hinge,k==='ssd'?tilt:t);
  if(rotation){
   const {axis,anchor}=rig[hinge],a=(axis+1)%3,b=(axis+2)%3;
   const c=Math.cos(rotation),s=Math.sin(rotation),v=sub(center,anchor),h=half.slice();
   center=center.slice();center[a]=anchor[a]+c*v[a]-s*v[b];center[b]=anchor[b]+s*v[a]+c*v[b];
   half=half.slice();half[a]=Math.abs(c)*h[a]+Math.abs(s)*h[b];half[b]=Math.abs(s)*h[a]+Math.abs(c)*h[b];
  }
  return {center:add(center,offset(k,t)),half};
 }
 function volumes(f){
  const boxes=[];
  for(const k of ids){
   const t=f[k],{shapes,parent}=rig[k];
   if(k==='flat'||t==null||(!parent&&t>=1)||(parent&&f[parent]>=1))continue;
   const shift=parent?offset(parent,f[parent]||0):zero;
   for(const shape of shapes){
    const {center,half}=shapeAt(k,shape,t,f.flat||0),c=add(center,shift);
    boxes.push({k,lo:sub(c,half),hi:add(c,half)});
   }
  }
  return boxes;
 }
 // Project a particle out through the nearest free face. Endpoints stay on the connectors.
 const extent=r=>Array.isArray(r)?r:[r,r,r];
 function project(p,b,r){
  const rr=extent(r);
  let nearest=Infinity,axis,delta;
  for(let j=0;j<3;j++){
   const l=b.lo[j]-rr[j]-p.getComponent(j),h=b.hi[j]+rr[j]-p.getComponent(j);
   if(l>=0||h<=0)return false;
   const v=-l<h?l:h;if(Math.abs(v)<nearest){nearest=Math.abs(v);axis=j;delta=v}
  }
  p.setComponent(axis,p.getComponent(axis)+delta);return true;
 }
 // Work in configuration space: a round hose expands each axis by its
 // radius, while a ribbon harness can specify a different width per axis.
 function expanded(boxes,radius,skip){
  const r=extent(radius);
  return boxes.filter(b=>!skip.includes(b.k)).map(b=>({k:b.k,lo:sub(b.lo,r),hi:add(b.hi,r)}));
 }
 function enters(a,b,box){
  let from=0,to=1;
  for(let j=0;j<3;j++){
   const p=a.getComponent(j),q=b.getComponent(j),l=box.lo[j],h=box.hi[j];
   if(p<=l&&q<=l||p>=h&&q>=h)return 1;
   if(p===q)continue;
   const s=(l-p)/(q-p),e=(h-p)/(q-p);
   from=Math.max(from,Math.min(s,e));to=Math.min(to,Math.max(s,e));
   if(from>=to)return 1;
  }
  return from;
 }
 // Move a whole run to ONE face. Moving particles separately can leave a
 // chord cutting through a thin obstacle with both endpoints outside it.
 function deflect(points,box,start,end){
  const first=Math.max(1,start),last=Math.min(points.length-2,end);
  if(first>last)return;
  let cost=Infinity,axis=-1,target;
  const a=points[first].clone(),b=points[last].clone();
  for(let j=0;j<3;j++)for(const side of [-1,1]){
   const x=side<0?box.lo[j]-.01:box.hi[j]+.01;
   a.copy(points[first]).setComponent(j,x);b.copy(points[last]).setComponent(j,x);
   // Do not merely transfer the intersection to a neighbouring segment.
   if(enters(points[first-1],a,box)<1||enters(b,points[last+1],box)<1)continue;
   let d=0;
   for(let i=first;i<=last;i++)d+=(points[i].getComponent(j)-x)**2;
   if(d<cost){axis=j;target=x;cost=d}
  }
  if(axis>=0)for(let i=first;i<=last;i++)points[i].setComponent(axis,target);
 }
 function routeSegments(points,active){
  const lo=points[0].clone(),hi=lo.clone();
  for(const p of points){lo.min(p);hi.max(p)}
  let count=0;
  for(const box of active){
   if(hi.x<=box.lo[0]||lo.x>=box.hi[0]||hi.y<=box.lo[1]||lo.y>=box.hi[1]||hi.z<=box.lo[2]||lo.z>=box.hi[2])continue;
   for(let i=0;i<points.length-1;i++){
    if(enters(points[i],points[i+1],box)===1)continue;
    const start=i;count++;
    while(i+2<points.length&&enters(points[i+1],points[i+2],box)<1)i++;
    deflect(points,box,start,i+1);
   }
  }
  return count;
 }
 function solve(points,boxes,radius,skip=[]){
  if(points.length<3)return points;
  const last=points.length-1,rest=points.slice(1).map((p,i)=>p.distanceTo(points[i])*1.025);
  const fixed=points.map(p=>p.clone()),d=points[0].clone(),active=expanded(boxes,radius,skip);
  for(let pass=0;pass<9;pass++){
   for(let i=1;i<last;i++){
    points[i].lerp(fixed[i],.042);points[i].lerp(d.copy(points[i-1]).lerp(points[i+1],.5),.29);points[i].y-=.075;
   }
   for(let i=0;i<last;i++){
    d.subVectors(points[i+1],points[i]);const len=d.length();if(len<1e-6)continue;
    d.multiplyScalar((len-rest[i])/len/(i===0||i===last-1?1:2));
    if(i)points[i].add(d);if(i+1<last)points[i+1].sub(d);
   }
   if(pass===1||pass===5)routeSegments(points,active);
  }
  // Stop even if anchors are embedded or two expanded boxes close a gap.
  // Callers can inspect any residual contacts with crossings().
  for(let i=0;i<5&&routeSegments(points,active);i++)active.reverse();
  return points;
 }
 // Slab intersection on an open box. Sliding along a face and touching the
 // destination at exactly t=1 are legal. An overlap at rest is a hit at t=0.
 function sweep(center,half,travel,boxes){
  let t=1,hit=null;
  for(const b of boxes){let enter=0,exit=1;
   for(let j=0;j<3;j++){
    const l=b.lo[j]-half[j]-center[j],h=b.hi[j]+half[j]-center[j],v=travel[j];
    if(Math.abs(v)<1e-7){if(l>=0||h<=0){exit=-1;break}continue}
    enter=Math.max(enter,Math.min(l/v,h/v));exit=Math.min(exit,Math.max(l/v,h/v));
   }
   if(enter<exit&&enter<t){t=enter;hit=b.k}
  }
  return {limit:t,hit};
 }
 // Read-only independent check of the first contact on each segment.
 function crossings(points,boxes,radius=0,skip=[]){
  const rr=extent(radius),active=boxes.filter(b=>!skip.includes(b.k)),hits=[];
  for(let i=0;i<points.length-1;i++){
   const a=points[i],b=points[i+1],travel=[b.x-a.x,b.y-a.y,b.z-a.z];
   const {hit,limit}=sweep([a.x,a.y,a.z],rr,travel,active);
   if(hit!==null)hits.push({index:i,hit,limit});
  }
  return hits;
 }
 // Precompute both directions from the same poses. On a hinge, enclose each
 // short arc by its chord plus a second-derivative bound on corner deviation.
 const paths=Object.create(null);
 for(const key of ids){
  const {shapes,via,angle:arc,anchor}=rig[key];
  const n=arc?Math.ceil(Math.abs(arc)/.1):1;
  const times=via?[0,.4,1]:Array.from({length:n+1},(_,i)=>i/n);
  paths[key]=times.slice(1).map((end,i)=>({start:times[i],end,parts:shapes.map(shape=>{
   const a=shapeAt(key,shape,times[i]),b=shapeAt(key,shape,end);
   const padding=arc?(Math.hypot(...sub(shape[0],anchor))+Math.hypot(...shape[1]))*(arc/n)**2/8:0;
   return {a:a.center,b:b.center,h:a.half.map((v,j)=>Math.max(v,b.half[j])+padding)};
  })}));
 }
 function trace(key,boxes,removing=true){
  const result={limit:1,hit:null},segments=paths[key];
  if(!segments)return result;
  for(let i=0;i<segments.length;i++){
   const {start,end,parts}=segments[removing?i:segments.length-1-i];
   for(const {a,b,h} of parts){
    const p=removing?a:b,q=removing?b:a;
    const contact=sweep(p,h,sub(q,p),boxes);
    const t=(removing?start:1-end)+(end-start)*contact.limit;
    if(contact.hit!==null&&t<result.limit){result.limit=t;result.hit=contact.hit}
   }
   if(result.hit!==null)break;
  }
  return result;
 }
 // Mating and captive parts are checked by guard(). The lever and clips stay
 // with the motherboard, while 'flat' controls the installed SSD itself.
 const pairings=[['g','l'],['cpu','lever'],['ram1','ram1lock'],['ram2','ram2lock'],['cool','cpu'],['cool','paste'],['cool','lever'],['pad','stand'],['flat','ssd']];
 function clearance(key,s,removing){
  if(!rig[key])return {limit:1,hit:null};
  const phase={};for(const k of ids)phase[k]=+!s[k];
  const skip=new Set([key]);
  for(const [a,b] of pairings){if(a===key)skip.add(b);if(b===key)skip.add(a)}
  if(typeof catalog!=='undefined')for(const k of catalog[key]?.base||[])skip.add(k);
  return trace(key,volumes(phase).filter(b=>!skip.has(b.k)&&rig[b.k].parent!==key),removing);
 }
 function torque(key,t,removing){
  const peak=key==='ssdFix'?.16:key.startsWith('stud')?.31:key.startsWith('glass')?.22:.44;
  const loaded=removing?1-t:t,preload=Math.pow(loaded,8);
  return peak*(.12+.88*preload+.035*Math.sin(12*Math.PI*t)**2);
 }
 function travel(raw,removing,kind){
  const x=clamp(raw),stiff=kind==='wire'?.42:kind==='clip'?.56:.22;
  return x+(removing?-1:1)*stiff*x*(1-x);
 }
 const signature=f=>ids.map(k=>f[k]).join('/');
 return {solve,project,volumes,clearance,sweep,crossings,trace,anchor,hose,offset,angle,torque,travel,signature};
})();

// Reproducible virtual boot transient: DC bus, POST stages and a short load ramp.
function startup(s,options={}){
 const rail=options.rail??12.12,R=options.resistance??.009,room=options.room??24;
 const supply=s.psu&&s.atx&&s.board&&s.panel;
 const memory=dimms.filter(k=>s[k]&&s[k+'lock']).length;
 const active=fans.filter(k=>s[k]&&s[k+'wire']).length;
 const fanDuty=(options.duty??64)/100;
 let voltage=0,cpu=options.initialCPU??room,gpu=options.initialGPU??room,watts=0,maxW=0,lowest=Infinity,elapsed=0;
 // Only the playback dialog needs every tick. Keep normal POST results compact.
 const trace=[],samples=options.capture?[]:null;
 function sample(stage,duration,cpuW,gpuW){
  const dt=.025,power=cpuW+gpuW+18+memory*3+active*fanDuty**3*2.4+(s.pump?5:0);
  let min=Infinity;
  for(let i=0;i<Math.round(duration/dt);i++){
   const demand=power/Math.max(9,voltage);voltage+=((supply?Math.max(0,rail-R*demand):0)-voltage)*(1-Math.exp(-dt/.045));
   watts=supply?power/.91:0;maxW=Math.max(maxW,watts);elapsed+=dt;
   if(elapsed>.3)min=Math.min(min,voltage);
   const flow=active*fanDuty*(s.front?.82:1)*(s.top?.92:1);
   const cc=!s.cool?0.045:!s.paste?.12:!s.pump?.25:2.6+flow*.35;
   cpu+=dt*(cpuW-(cpu-room)*cc)/(s.cool&&s.paste&&s.pump?18:2.6);
   gpu+=dt*(gpuW-(gpu-room)*(2.7+flow*.5))/23;
   if(samples)samples.push({stage,seconds:elapsed,voltage,cpu,gpu,watts});
   if(cpu>=98||gpu>=95||voltage<11.4&&elapsed>.35)break;
  }
  lowest=Math.min(lowest,min);trace.push({stage,seconds:elapsed,voltage,cpu,gpu,watts});
 }
 function result(code,text,hint){
  const r={code,text,hint,trace,peak:maxW,minVoltage:Number.isFinite(lowest)?lowest:voltage};
  if(samples)r.samples=samples;
  return r;
 }
 const loose=keys.filter(k=>catalog[k].kind==='screw'&&!s[k]&&s[catalog[k].base[0]]);
 if(loose.length)return result('MECH','固定件未齐，试机暂停','检查'+loose.map(k=>labels[k]).join('、'));
 sample('电源建立',.5,0,0);
 const power=()=>result('POWER',supply?'供电轨欠压 · 保护停机':'按键无响应',supply?'检查模拟电源压降与负载。':'检查电源组件、24 针接口与开机跳线。');
 if(voltage<11.4)return power();
 sample('处理器',.55,s.cpu&&s.eps?48:0,0);
 if(!s.cpu||!s.lever||!s.eps)return result('CPU','CPU 初始化失败','检查处理器、压杆和 CPU 8 针供电。');
 sample('散热检查',4,93,0);
 const heat=()=>result('THERMAL','散热保护 · 停止启动','检查冷头、导热硅脂及水泵供电。');
 if(voltage<11.4)return power();if(cpu>=98)return heat();
 sample('内存训练',.85,34,0);
 if(!memory)return result('DRAM','DRAM 自检失败','检查两根内存与插槽卡扣。');
 sample('图形负载',1.5,54,s.g&&s.p?182:0);
 if(voltage<11.4)return power();if(cpu>=98||gpu>=95)return heat();
 if(!s.g||!s.l||!s.p)return result('VGA','VGA 自检失败 · 无信号','检查显卡、PCIe 卡扣和辅助供电。');
 if(!s.v)return result('VIDEO','POST 通过 · 无信号','检查显示器视频线。');
 sample('引导设备',.55,30,24);
 if(!s.ssd||!s.flat)return result('BOOT','未发现可启动的系统盘','检查 M.2 系统盘及固定状态。');
 if(memory<2)return result('DIMM','仅识别 16 / 32 GB','检查 A2 和 B2 的内存与卡扣。');
 if(active<5)return result('FAN','风扇转速异常 · '+(5-active)+' 路停转','检查'+fans.filter(k=>!s[k]||!s[k+'wire']).map(k=>labels[k]).join('、')+'及对应的 PWM 接口。');
 return result('OK','POST 通过 · 显示正常 · 32 GB · 5 路风扇','硬件检查正常。');
}
