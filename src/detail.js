// Offline material maps, machined edges and service lighting.
function detailScene({T,pc,scene,renderer,board,card,box,group,disc,alloy,gold,steel,black,text,wire,ring,texture}){
 let seed=91;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function maps(brushed){
  const n=256,data=new Uint8Array(n*n*4),normal=new Uint8Array(data.length);
  for(let y=0;y<n;y++){
   const grain=brushed?(rand()-.5)*48:0;
   for(let x=0;x<n;x++){
    const j=(y*n+x)*4,noise=(rand()-.5)*29;
    data.set([255,211+grain+noise,250,255],j);normal.set([128+noise*.4,128+grain+noise*.6,254,255],j);
   }
  }
  return [data,normal].map(bytes=>{const t=new T.DataTexture(bytes,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t});
 }
 const satin=maps(true),paint=maps(false),seen=new Set();
 function surfaces(m){if(!m.isMeshStandardMaterial||seen.has(m))return;seen.add(m);
  const metal=m.metalness>.25;[m.roughnessMap,m.normalMap]=metal?satin:paint;m.normalScale.setScalar(metal?.42:.55);m.needsUpdate=true;
 }
 const rounds=new Map();
 function machined(mesh){const size=mesh.scale;if(Math.min(...size.toArray())<3)return;
  const id=size.toArray().join('/');if(!rounds.has(id)){
   const geo=new T.BoxGeometry(1,1,1,4,4,4),pos=geo.attributes.position,N=geo.attributes.normal;
   const r=Math.min(2,Math.min(...size.toArray())*.18),v=new T.Vector3(),p=new T.Vector3();
   const max=size.clone().multiplyScalar(.5).addScalar(-r),min=max.clone().negate();
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);for(const k of ['x','y','z'])if(Math.abs(v[k])===.25)v[k]=Math.sign(v[k])*(.5-r/size[k]);
    v.multiply(size);p.copy(v).clamp(min,max);v.sub(p).normalize();p.addScaledVector(v,r).divide(size);
    pos.setXYZ(i,p.x,p.y,p.z);v.multiply(size).normalize();N.setXYZ(i,v.x,v.y,v.z);
   } rounds.set(id,geo);
  } mesh.geometry=rounds.get(id);
 }
 // Recessed top perforation, board silkscreen, chip packages and rear I/O.
 const grille=texture(pc,0,218.1,0,370,152,(c,w,h)=>{c.fillStyle='#1b2129';c.fillRect(0,0,w,h);for(let j=0;j<28;j++)for(let i=0;i<64;i++){let x=i*16+(j%2?8:0),y=j*15;c.fillStyle='#576575';c.beginPath();c.arc(x,y+1,6,0,7);c.fill();c.fillStyle='#060b10';c.beginPath();c.arc(x,y,6,0,7);c.fill()}});grille.rotation.x=-Math.PI/2;
 for(const x of [-191,191])for(let z of [-92,92]){const m=disc(pc,x,218,z,3,2,alloy);m.rotation.x=0;box(pc,x,219,z,4,.5,1,black)}
 for(let i=0;i<4;i++){const x=-166+i*29;box(board,x,-48,-78,20,10,6,black);for(let j=0;j<6;j++)box(board,x-8+j*3,-42,-76,1.6,3,2,alloy)}
 text(board,-139,-96,-69,60,'PCIEX4  /  02');text(board,22,3,-65,53,'DUAL   CHANNEL');
 for(let i=0;i<3;i++){const z=-56+i*26;box(card,-145,0,z,4,12,21,alloy);box(card,-147.2,0,z,1,9,18,black);box(card,-148,1,z,1,1,15,gold)}
 scene.traverse(m=>{if(!m.isMesh)return;surfaces(m.material);if(m.isInstancedMesh||m.material.transparent)return;
  if(m.geometry.type==='BoxGeometry')machined(m);
  m.receiveShadow=true;m.castShadow=m.geometry.type==='BoxGeometry'&&Math.max(...m.scale.toArray())>22||m.geometry.type==='CylinderGeometry'&&m.geometry.parameters.radiusTop>14;
 });
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const key=scene.children.find(o=>o.isDirectionalLight);key.castShadow=true;key.position.set(.48,.74,.91);key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-.42,right:.42,top:.42,bottom:-.42,near:.1,far:2.5});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00035;key.shadow.normalBias=.0012;key.shadow.intensity=.56;
 scene.environmentIntensity=.93;key.intensity=2.7;
 window.refreshShadows=()=>renderer.shadowMap.needsUpdate=true;
}

// Detached inspection models use independent state. Each item owns its geometry and layer.
function sectionKit({T,stacks,host,lab,renderer,group,box,alloy,steel}){
 const sets={},ray=new T.Raycaster(),canvas=renderer.domElement;
 let current,lens,menu,drag;
 for(const [id,{stages}] of Object.entries(stacks)){
  const source=stages.map(g=>[...g.children]);const items=[];
  function add(layer,start,end,title,desc){const obj=group(stages[layer]);const nodes=source[layer].slice(start,end);
   if(!nodes.length)throw Error(title);nodes.forEach(n=>obj.add(n));obj.userData.index=items.length;items.push({obj,title,desc,layer,removed:false});
  }
  if(id==='psu'){
   add(2,12,17,'风扇护网','限制异物接近旋转叶片。');add(2,1,12,'轴流风扇','空气穿过散热片，带走转换产生的热量。');add(2,0,1,'外壳盖板','隔离内部电路。');
   add(1,0,2,'变压器 A','通过磁耦合传递能量。');add(1,2,4,'变压器 B','示意另一组磁性元件。');add(1,4,16,'功率散热片','通过增加换热面积散热。');
   for(let i=0;i<2;i++)add(0,2+i*2,4+i*2,'储能电容 '+(i+1),'断电后仍可能储存电能，请勿拆开实物。');
   for(let i=0;i<6;i++)add(0,6+i,7+i,'输出电容 '+(i+1),'用于平滑输出电压的波动。');
   add(0,1,2,'电路板','承载元件和电路连接。');add(0,0,1,'底座','承托电路板和固定件。');
  }else{
   add(2,0,3,'水泵盖','密封水路的外部保护结构。');add(1,1,11,'泵叶轮','旋转推动冷却液流动。');add(1,0,1,'泵腔','将冷却液导向出水口。');
   add(1,11,12,'回水管','连接冷排与泵腔。');add(1,12,13,'出水管','将热量带到冷排。');add(1,13,14,'冷排主体','冷却液流经内部通道。');add(1,14,50,'冷排鳍片','扩大冷排与空气接触的面积。');
   add(0,1,36,'微通道组','通过细密通道增大换热面积。');add(0,0,1,'铜底板','从处理器表面吸收热量。');
  }
  if(source.flat().some(o=>!o.parent.userData.hasOwnProperty('index')))throw Error('Unassigned section mesh');
  sets[id]={items,selected:0,only:false,history:[]};
 }
 function panel(){const set=sets[current],item=set.items[set.selected];
  menu.innerHTML=`<select id="piece" aria-label="内部元件">${set.items.map((o,i)=>`<option value="${i}">${o.removed?'托盘 · ':''}${o.title}</option>`).join('')}</select><p>${item.desc}</p><div class="row"><button id="detach">${item.removed?'装回':'取下'}</button><button id="solo">${set.only?'显示全部':'单独看'}</button><button id="backOne" ${set.history.length?'':'disabled'}>撤销</button><button id="whole">复位</button></div><small>虚拟托盘 · ${set.items.filter(o=>o.removed).length} / ${set.items.length}</small><div id="pieces"></div>`;
  $('piece').value=set.selected;$('piece').onchange=e=>choose(+e.target.value);
  $('detach').onclick=()=>toggle(set.selected);$('solo').onclick=()=>{set.only=!set.only;panel();updateSection()};
  $('sectionReset').textContent='';
  $('whole').onclick=()=>{clearGestures();set.items.forEach(o=>o.removed=false);set.only=false;set.selected=0;set.history=[];panel();resetSection()};
  $('backOne').onclick=()=>{const i=set.history.pop();if(i!=null){set.items[i].removed=!set.items[i].removed;choose(i)}};
  set.items.forEach((o,i)=>{if(o.removed){const b=document.createElement('button');b.textContent='＋ '+o.title;b.onclick=()=>toggle(i);$('pieces').append(b)}});
 }
 function toggle(i){const set=sets[current];set.items[i].removed=!set.items[i].removed;set.history.push(i);set.only=false;choose(i)}
 function choose(i){sets[current].selected=i;panel();updateSection()}
 function sync(id,camera){
  if(!sets[id])sets[id]={items:stacks[id].items,selected:0,only:false,history:[]};
  if(id!==current)clearGestures();current=id;lens=camera;const set=sets[id];
  if(!menu?.isConnected){menu=document.createElement('div');menu.id='internal';menu.style='margin:8px 0';$('labdeck').querySelector('.guide').replaceWith(menu);panel()}
  set.items.forEach((v,i)=>{v.obj.visible=set.only?i===set.selected:!v.removed;
   v.obj.traverse(o=>{if(!o.material?.emissive)return;if(!o.userData.own){o.userData.own=true;o.material=o.material.clone()}o.material.emissive.setHex(i===set.selected?0x105348:0)})});
 }
 function pick(e){const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-2*(e.clientY-r.top)/r.height},lens);const list=sets[current].items.filter(x=>x.obj.visible).map(x=>x.obj);let m=ray.intersectObjects(list,true)[0]?.object;while(m&&m.userData.index==null)m=m.parent;return m?.userData.index}
 // Capture before the shared canvas receives an assembly drag or a zoom event.
 const pointers=new Map();let pinch=null;
 function clearGestures(){
  for(const id of pointers.keys())if(host.hasPointerCapture(id))host.releasePointerCapture(id);
  pointers.clear();pinch=drag=null;
 }
 function distance(){const [a,b]=pointers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
 function baseline(){
  drag=pinch=null;
  if(pointers.size===2)pinch={distance:distance(),zoom:sectionPos[page].zoom};
  if(pointers.size===1){const [p]=pointers.values();drag={...p,angle:+$('angle').value,pitch:+$('pitch').value}}
 }
 host.addEventListener('wheel',e=>{
  const state=sectionPos[page];if(!state)return;
  e.stopImmediatePropagation();e.preventDefault();
  const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1);
  setSectionZoom(state.zoom*Math.exp(-Math.max(-1000,Math.min(1000,pixels))*.0015));
 },{capture:true,passive:false});
 host.addEventListener('pointerdown',e=>{
  if(!sectionPos[page])return;e.stopImmediatePropagation();if(e.button!==0)return;
  if(e.isTrusted)host.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});baseline();
  if(drag)drag.index=pick(e);
 },true);
 host.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p||!sectionPos[page])return;e.stopImmediatePropagation();
  p.x=e.clientX;p.y=e.clientY;
  if(pinch){setSectionZoom(pinch.zoom*distance()/pinch.distance);return}
  if(!drag)return;
  if(Math.hypot(p.x-drag.x,p.y-drag.y)>=5)drag.index=undefined;
  // Match the tower camera: drag right to decrease yaw, drag down to raise the eye.
  const degrees=.008*180/Math.PI;
  const angle=drag.angle-(p.x-drag.x)*degrees;
  $('angle').value=(((angle+180)%360+360)%360-180).toFixed(1);
  $('pitch').value=Math.min(85,Math.max(-85,drag.pitch+(p.y-drag.y)*degrees)).toFixed(1);
  $('sectionReset').textContent='';updateSection();
 },true);
 function finishGesture(e){
  if(!pointers.delete(e.pointerId))return;e.stopImmediatePropagation();
  const tap=e.type==='pointerup'&&drag?.index!=null&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5;
  if(tap)choose(drag.index);baseline();
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,finishGesture,true);
 return {sync,clearGestures};
}

function bootReport(){
 openInfo('启动过程 · 虚拟采样','');dialog.dataset.kind='boot';dialog.scrollTop=0;
 const el=$('copy'),step=25;
 const meters=[
  ['bootVoltage','voltage','供电','V',2,13],['bootWatts','watts','功率','W',0,350],
  ['bootCPU','cpu','CPU 温度','°C',1,120],['bootGPU','gpu','GPU 温度','°C',1,120]
 ];
 el.innerHTML=`<style>
  dialog[data-kind=boot] #heading{margin:4px 0;font-size:18px}
  #bootPanel,#report,#ohm{font-variant-numeric:tabular-nums}
  #bootPanel{margin:10px 0 12px;background:#0d1722;border:1px solid #2a4052;border-radius:12px;padding:12px}
  #bootPanel .line{gap:6px;flex-wrap:wrap}#bootStage,#ohm{color:var(--a)}#bootStage{font-size:16px}
  #bootStatus,#bootPanel label,#bootDuration{color:#a1bbcf;font-size:12px}#bootStatus{margin-left:auto}
  #bootMetrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:10px 0}
  #bootMetrics>div{background:#182735;border-radius:7px;padding:7px 9px;font-size:12px;color:#b1c6d6}
  #bootMetrics b{display:block;color:#ecf6ff;font-size:17px;line-height:1.45}
  #bootMetrics span{display:block;position:relative;margin:4px 1px 0;color:#62dbc3}
  #bootMetrics>div:nth-child(n+3) span{color:#94bbff}
  #bootMetrics svg{display:block;width:100%;height:25px;background:#101e2a;border-radius:3px}
  #bootMetrics span:after{content:'';position:absolute;top:0;bottom:0;left:var(--cursor);width:2px;transform:translateX(-1px);background:#fff}
  #bootPanel #bootSeek,#copy #resistor{padding:0;margin:1px 0;height:28px;accent-color:var(--a);cursor:pointer}
  #bootPanel #bootSeek:disabled{cursor:default}#bootPanel button{margin:0;padding:7px 16px}
  #bootPanel .playTools{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:8px}
  #bootPanel .playTools label{display:flex;width:auto;align-items:center;gap:6px;margin-right:auto}
  #bootPanel #bootSpeed{width:88px;padding:6px 8px;margin:0;font-size:13px;accent-color:var(--a)}
  #bootPanel #bootPlayback .row{flex-wrap:wrap;gap:6px}#bootPanel #bootPlayback button{padding:7px 12px;white-space:nowrap}
  @media(max-width:540px){#bootPanel #bootPlayback .row{width:100%}#bootPanel .playTools{margin-top:6px}}
  #bootStandby p{flex:1 1 165px;font-size:13px;margin:0}#bootPanel #bootStart{flex:none;white-space:nowrap}
  #bootTime{color:#eff7ff}#ohm{float:right}#bootNote{color:#a5b9cc;font-size:12px;margin:2px 0 10px}
  #report tbody tr[aria-current]{color:var(--a);background:#173531}#report th:first-child{text-align:left}
  #report caption{text-align:left;color:#a5b9cc;padding-top:7px}#report b{color:var(--a)}#report b[data-fault]{color:#ffbf79}
  @media(max-width:540px){#bootMetrics{grid-template-columns:repeat(2,minmax(0,1fr))}
   #bootPanel{padding:10px}#bootMetrics b{font-size:16px}#bootMetrics svg{height:20px}
   #bootPanel button{flex:1}#bootPanel label{width:100%}#report th,#report td{padding:5px 1px}}
 </style>
 <div id="bootPanel">
  <div class="line"><b id="bootStage"></b><span id="bootStatus" role="status"></span><span><span id="bootTime"></span><span id="bootDuration"></span></span></div>
  <div id="bootStandby" class="line"><p>可先调节线路电阻，再按按钮启动采样。</p><button id="bootStart" class="primary">开始启动</button></div>
  <div class="playTools"><label for="bootSpeed">回放速度<select id="bootSpeed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></div>
  <div id="bootMetrics" hidden></div>
  <div id="bootPlayback" hidden>
   <input type="range" id="bootSeek" aria-label="启动时间定位，单位毫秒" min="0" step="25" value="0">
   <div class="line"><label for="bootSeek">拖动时间轴可暂停定位</label><div class="row"><button id="bootPlay" class="primary">暂停</button><button id="bootReverse">倒放</button><button id="bootReplay">重播</button></div></div>
  </div>
 </div>
 <label for="resistor"><output id="ohm" for="resistor"></output>线路等效电阻 · 基准 9 mΩ</label>
 <input type="range" id="resistor" min="5" max="70" value="9">
 <p id="bootNote">每 25 ms 采样一次。调节电阻只影响本次对比，不改变工单或存档。</p>
 <div id="report"></div>`;
 const seek=$('bootSeek'),play=$('bootPlay'),replay=$('bootReplay'),resistor=$('resistor');
 const metrics=$('bootMetrics'),status=$('bootStatus'),stage=$('bootStage'),report=$('report');
 const begin=$('bootStart'),speed=$('bootSpeed'),reverse=$('bootReverse');
 let started=false,samples=[],rows=[],index=0,frame=null,lastTime=0,position=0,rate=1,dir=1;
 const endPosition=()=>Math.max(0,samples.length-1)*step;
 const atEnd=()=>dir===1?position>=endPosition():position<=0;
 function controls(){
  const empty=!samples.length,ended=atEnd();
  status.textContent=empty?'无采样':ended?(dir===1?'回放结束':'已到起点'):frame===null?'已暂停':(dir===1?'正放':'倒放')+' · '+rate+'×';
  play.textContent=frame===null?'继续':'暂停';
  reverse.textContent=dir===1?'倒放':'正放';replay.textContent=dir===1?'重播':'从头正放';
  play.disabled=empty||ended;seek.disabled=replay.disabled=reverse.disabled=empty;
 }
 function paint(i){
  index=Math.max(0,Math.min(i,samples.length-1));
  const x=samples[index];
  stage.textContent=x?x.stage:'未进入启动阶段';
  $('bootTime').textContent=x?x.seconds.toFixed(3)+' s':'—';
  seek.value=(index+1)*step;
  seek.setAttribute('aria-valuetext',x?`${seek.value} 毫秒，${x.stage}`:'无采样');
  if(!x)return;
  metrics.style.setProperty('--cursor',100*index/Math.max(1,samples.length-1)+'%');
  for(const [id,key,,unit,digits] of meters){
   const node=$(id),value=x[key].toFixed(digits)+' '+unit;
   if(node.textContent!==value)node.textContent=value;
  }
  for(const row of rows){
   if(row.dataset.stage===x.stage)row.setAttribute('aria-current','step');
   else row.removeAttribute('aria-current');
  }
 }
 function pause(){if(frame!==null)cancelAnimationFrame(frame);frame=null;controls()}
 function moveTo(ms){
  position=Math.max(0,Math.min(ms,endPosition()));
  const sample=Math.floor(position/step);if(sample!==index)paint(sample);
 }
 // Keep fractional progress between frames and settle elapsed time at the old rate before a change.
 function advance(now){
  if(frame===null)return;
  const elapsed=Math.max(0,now-lastTime);lastTime+=elapsed;
  moveTo(position+dir*rate*elapsed);
 }
 function tick(now){
  if(!dialog.open||!seek.isConnected){dispose();return}
  advance(now);if(atEnd())pause();else frame=requestAnimationFrame(tick);
 }
 function start(){
  if(frame!==null||!samples.length||atEnd())return;
  lastTime=performance.now();frame=requestAnimationFrame(tick);controls();
 }
 speed.value='1';
 speed.onchange=()=>{
  const next=Number(speed.value);if(![.5,1,1.25,1.5,2].includes(next))return;
  advance(performance.now());rate=next;
  if(started){if(atEnd())pause();else controls()}
 };
 function refresh(){
  $('ohm').textContent=resistor.value+' mΩ';
  if(!started)return;
  const r=LabRecord.inspect(session.s,session.condition,+resistor.value/1000,true);
  samples=r.samples;seek.max=Math.max(1,samples.length)*step;
  $('bootDuration').textContent=samples.length?' / '+samples.at(-1).seconds.toFixed(3)+' s':'';
  metrics.hidden=!samples.length;
  metrics.innerHTML=samples.length?meters.map(([id,key,name,,,scale])=>{
   const points=samples.map((x,i)=>`${i},${(98-96*x[key]/scale).toFixed(2)}`).join(' ');
   return `<div>${name}<b id="${id}"></b><span aria-hidden="true"><svg viewBox="0 0 ${Math.max(1,samples.length-1)} 100" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg></span></div>`;
  }).join(''):'';
  report.innerHTML=`<b${r.code==='OK'?'':' data-fault'}>${r.text}</b>`;
  if(r.trace.length)report.insertAdjacentHTML('beforeend',`<table><caption>阶段末值 · 时间从启动开始累计</caption>
   <thead><tr><th>阶段</th><th>时间<br>s</th><th>供电<br>V</th><th>功率<br>W</th><th>CPU<br>°C</th><th>GPU<br>°C</th></tr></thead>
   <tbody>${r.trace.map(x=>`<tr data-stage="${x.stage}"><td>${x.stage}</td><td>${x.seconds.toFixed(3)}</td><td>${x.voltage.toFixed(2)}</td><td>${x.watts.toFixed(0)}</td><td>${x.cpu.toFixed(1)}</td><td>${x.gpu.toFixed(1)}</td></tr>`).join('')}</tbody></table>`);
  rows=report.querySelectorAll('tbody tr');
  // Keep the current instant and playback state unless this run ends earlier.
  position=Math.min(position,endPosition());paint(Math.floor(position/step));
  if(!samples.length||atEnd())pause();else controls();
 }
 function dispose(){
  // A queued close event may belong to a previously opened dialog.
  if(dialog.open&&seek.isConnected)return;
  dialog.removeEventListener('close',dispose);
  if(frame!==null)cancelAnimationFrame(frame);frame=null;
  if(seek.isConnected)el.replaceChildren();
 }
 dialog.addEventListener('close',dispose);
 stage.textContent='等待启动';status.textContent='待机';$('bootTime').textContent='0.000 s';
 metrics.hidden=seek.disabled=play.disabled=reverse.disabled=replay.disabled=true;
 resistor.oninput=refresh;refresh();
 begin.onclick=()=>{
  if(started||!dialog.open||!begin.isConnected)return;
  started=true;begin.disabled=true;$('bootStandby').hidden=true;$('bootPlayback').hidden=false;
  seek.min=step;
  play.onclick=()=>{if(frame===null)start();else{advance(performance.now());pause()}};
  reverse.onclick=()=>{
   if(!samples.length)return;advance(performance.now());pause();dir=-dir;
   if(atEnd())moveTo(dir===1?0:endPosition());
   start();
  };
  replay.onclick=()=>{pause();dir=1;moveTo(0);start()};
  seek.oninput=()=>{moveTo(+seek.value-step);pause()};
  refresh();start();
 };
}
$('boot').insertAdjacentHTML('afterend','<button id="journal">查看启动过程 ↗</button>');$('journal').onclick=bootReport;
const css=document.createElement('style');css.textContent=`.observing #view:has(canvas){pointer-events:auto}#piece,#resistor,#report table{width:100%}#report table{font-size:12px;border-collapse:collapse;text-align:right}#report td,#report th{padding:6px 2px;border-bottom:1px solid #374757}#labdeck #internal button{padding:6px 9px;margin:3px 0}#labdeck .row{flex-wrap:wrap}#report td:first-child{text-align:left}#pieces{max-height:92px;overflow:auto}#journal{color:var(--a);font-size:12px;padding:5px}#internal p{min-height:42px}`;document.head.append(css);
