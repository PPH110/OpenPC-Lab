// A gesture previews a pose. Only releasing on target commits to the session.
function makeHands({finish,views,T,cam,host,renderer,scene,pc,mounts,phase,pose,pin,leader,group,disc,box,alloy,steel,mint,black,ring,stop,getState}){
 const style=document.createElement('style');style.textContent=`
 #manual:not([hidden]){background:#16332f;color:var(--a);border-color:#337a69;margin-top:6px;padding:8px;width:100%}
 #stage.closeup :is(.tools,.caption,.bar){display:none}
 #hand{position:absolute;inset:0;touch-action:none;user-select:none;cursor:grab;background:linear-gradient(#06101beb,transparent 28%,transparent 72%,#06101bee)}
 #hand:active{cursor:grabbing}#hand>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#hand .line{padding:14px 16px}#hand button{background:#162634;border-color:#475669}
 #hand .meter{position:absolute;bottom:12px;left:5%;width:90%;text-align:center;background:#0a141eed;border:1px solid #354d5c;border-radius:10px;padding:9px 8px;pointer-events:none}#hand progress{display:block;width:92%;height:6px;margin:7px auto 1px;accent-color:var(--a)}
 #hand b{background:#0d1a23da;padding:7px 10px;border-radius:6px}#hand[hidden]{display:none}#keys{gap:5px}#keys button{padding-block:8px}#keys .pair{display:grid;grid-template-columns:minmax(0,1fr) 40px;gap:4px}#keys .pair .macro{justify-content:center;padding:0;color:var(--a)}#keys .macro svg{margin:0}@media(max-width:600px){#keys{grid-template-columns:1fr}#keys .pair button span{display:inline}}`;document.head.append(style);
 const panel=document.createElement('div');panel.id='hand';panel.hidden=true;host.append(panel);
 panel.innerHTML='<div class="line"><b></b><button>退出特写 ×</button></div><svg></svg><div class="meter"><span role="status"></span><progress max="1"></progress></div>';
 const overlay=panel.querySelector('svg'),info=panel.querySelector('span'),meter=panel.querySelector('progress');
 const driver=group(pc);driver.name='driver';driver.visible=false;disc(driver,0,0,15,2,28,alloy);disc(driver,0,0,35,5,14,steel);disc(driver,0,0,53,8,29,black);ring(driver,44,8,.7,mint);ring(driver,65,8,.7,mint);
 for(let i=0;i<8;i++){let rib=group(driver);rib.rotation.z=i*Math.PI/4;box(rib,7.7,0,55,1.4,2,15,i===0?mint:steel)}
 const V=T.Vector3,clamp=n=>Math.min(1,Math.max(0,n));
 // Camera target, viewing direction, vertical field in mm, seated point, released point
 const shots={v:[[-254,-31,35],[-.43,.15,1],146,[-237,-31,35],[-282,-31,35]],p:[[32,29,50],[.35,.22,1],142,[32,7,50],[32,51,50]],l:[[-41,2,-76],[.23,.39,1],76,[-49,8,-76],[-35,-2,-76]],g:[[-60,-23,75],[-.83,.62,1],394,[-62,-31,0],[-62,-31,192]]};
 for(const k of ['a','b'])shots[k]=[[-203,mounts[k].position.y,104],[.4,.13,1],110];
 Object.assign(shots,views);
 let rebound=0,rotation=0;
 let key=null,screw,removing,fraction,start,end,radius,drag,aligned;
 function clear(restore=true){cancelAnimationFrame(rebound);rebound=0;if(!key)return;if(!removing&&stored(key))$('trayTip').textContent='拖至安装位 · 手动安装';key=null;drag=null;panel.hidden=true;driver.visible=false;$('stage').classList.remove('closeup');if(restore){for(const k of keys)phase[k]=+!getState()[k];finish.glide(pose)}}
 const isolate=document.createElement('button');isolate.id='isolate';isolate.textContent='透视';isolate.setAttribute('aria-pressed','false');
 panel.querySelector('.line').append(isolate);
 isolate.onclick=()=>{const enabled=isolate.getAttribute('aria-pressed')!=='true';isolate.setAttribute('aria-pressed',enabled);isolate.textContent=enabled?'恢复遮挡':'透视';pose()};
 function open(k){const s=getState();if(lessonOnly(k)||guard(s,k))return act(k);
  stop();clear(false);key=k;rotation=0;screw=catalog[k].kind==='screw';removing=s[k];fraction=0;aligned=false;
  for(const j of keys)phase[j]=+!s[j];
  panel.hidden=false;pin.hidden=leader.hidden=true;$('stage').classList.add('closeup');panel.querySelector('b').textContent=name(k,s);driver.visible=screw;
  if(!removing&&stored(k))$('trayTip').textContent=screw?'顺时针旋拧后确认':'沿虚线推入后确认';
  info.textContent=screw?(removing?'逆时针':'顺时针')+'沿圆环旋拧 · 模拟扭矩，非实物参数':(k==='p'&&removing?'按住插头卡舌，':'')+'从实心点拖到空心圈，松手确认';
  finish.glide(pose);if(innerWidth<901)$('stage').scrollIntoView({block:'center'});
  window.labTourHandsChanged?.(true,k);
 }
 const coord=(a,w,h)=>{const p=new V(...a).multiplyScalar(.001).project(cam);return [(1+p.x)*w/2,(1-p.y)*h/2]};
 function draw(){const [target,view,size,a,b]=shots[key],w=host.clientWidth,h=host.clientHeight,span=size*.001*Math.max(1,h/w*1.14),aim=new V(...target).multiplyScalar(.001);
  cam.top=span/2;cam.bottom=-cam.top;cam.right=span*w/h/2;cam.left=-cam.right;cam.position.copy(aim).add(new V(...view).normalize());cam.lookAt(aim);cam.updateProjectionMatrix();
  if(screw){const q=mounts[key];q.visible=true;driver.position.copy(q.position);driver.quaternion.copy(q.quaternion)}
  finish.paint();meter.value=fraction;
  if(screw){radius=Math.min(w,h)*.234;start=[w/2,h/2];const theta=(removing?-1:1)*fraction*2*Math.PI;
   overlay.innerHTML=`<circle cx="${w/2}" cy="${h/2}" r="${radius}" stroke="#8ffddd" stroke-width="4" stroke-dasharray="3 7" fill="none"/><circle cx="${w/2+radius*Math.cos(theta)}" cy="${h/2+radius*Math.sin(theta)}" r="12" fill="#71efcb" stroke="#0a261e" stroke-width="3"/><text x="${w/2}" y="${h/2-radius+8}" fill="#fff" text-anchor="middle" font-size="29">${removing?'↶':'↷'}</text>`;
  }else{start=coord(removing?a:b,w,h);end=coord(removing?b:a,w,h);let [x,y]=start,[u,v]=end;
   overlay.innerHTML=`<path d="M${x} ${y}L${u} ${v}" stroke="#a0ffe7" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${u}" cy="${v}" r="17" stroke="#71efcb" stroke-width="3" fill="#0e383477"/><circle cx="${x+(u-x)*fraction}" cy="${y+(v-y)*fraction}" r="11" fill="#71efcb" stroke="#10342e" stroke-width="3"/>`}
 }
 function move(e){if(!drag||drag.id!==e.pointerId)return;const r=panel.getBoundingClientRect(),x=e.clientX-r.left-start[0],y=e.clientY-r.top-start[1];
  if(screw){const ang=Math.atan2(y,x),d=drag.ang===null?0:ang-drag.ang;drag.ang=ang;if(Math.hypot(x,y)<radius*.38){drag.ang=null;aligned=false;return}
   rotation=clamp(rotation+Math.atan2(Math.sin(d),Math.cos(d))*(removing?-1:1)/(2*Math.PI));
   fraction=Dynamics.travel(rotation,removing,'screw');aligned=rotation>=.985;
   if(aligned)fraction=1;
   info.textContent=aligned?'已转到位，松手确认':(removing?'逆时针':'顺时针')+'旋拧 · '+Math.round(fraction*360)+'° / 360°';
   info.textContent+=' · 模拟 '+Dynamics.torque(key,fraction,removing).toFixed(2)+' N·m';
  }else{const dx=end[0]-start[0],dy=end[1]-start[1],len=Math.hypot(dx,dy);fraction=Dynamics.travel((x*dx+y*dy)/(len*len),removing,catalog[key].kind);aligned=Math.hypot(x-dx,y-dy)<Math.max(16,Math.min(28,len*.33));
   if(aligned)fraction=1;info.textContent=aligned?'已对齐，松手吸附':Math.abs(x*dy-y*dx)>20*len?'偏离方向，请回到虚线':'沿虚线拖到空心圈';}
  phase[key]=removing?fraction:1-fraction;pose();
 }
 panel.onpointerdown=e=>{if(finish.busy||rebound||drag||e.target.closest('button')||!e.isPrimary)return;const r=panel.getBoundingClientRect(),x=e.clientX-r.left-start[0],y=e.clientY-r.top-start[1];if((screw?Math.abs(Math.hypot(x,y)-radius):Math.hypot(x,y))>30){info.textContent=screw?'请从圆环上开始转动':'请从实心点开始拖动';return}drag={id:e.pointerId,ang:Math.atan2(y,x)};panel.setPointerCapture(e.pointerId)};
 panel.onpointermove=move;panel.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;move(e);drag=null;if(aligned){const k=key;clear(false);finish.glide(()=>act(k))}else if(!screw){const from=fraction,time=performance.now();info.textContent='未对齐，已复位。请拖到空心圈再松手。';
  function rollback(t){const v=matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((t-time)/165);fraction=from*(1-v)**3;phase[key]=removing?fraction:1-fraction;pose();rebound=v<1?requestAnimationFrame(rollback):0}rollback(time)}};
 panel.onpointercancel=()=>clear();panel.onlostpointercapture=()=>{if(drag)clear()};panel.querySelector('button').onclick=()=>clear();window.addEventListener('blur',()=>clear());window.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
 for(const k of keys){
  const b=$(k),pair=document.createElement('div'),focus=document.createElement('button');
  pair.className='pair';b.replaceWith(pair);pair.append(b,focus);focus.className='macro';focus.id='focus-'+k;
  focus.innerHTML=icon('focus');focus.title='动手操作 · '+labels[k];focus.setAttribute('aria-label',focus.title);
  focus.onclick=()=>open(k);
 }
 const manual=$('manual');manual.hidden=false;manual.onclick=()=>{
  if(directRepair())return;
  if(!mode&&session.follow){const k=nextPart();if(needsPlacement(k)&&showPoints())return window.locateSeat(k);return k?open(k):test()}
  openInfo('检查 · '+titles[session.group],'可在部件下拉框中切换其他分组。');
  const choices=document.createElement('div');choices.className='row';choices.style.cssText='flex-wrap:wrap;margin-top:12px';
  for(const id of modules[session.group]){const btn=document.createElement('button');btn.textContent=labels[id];btn.onclick=()=>{dialog.close();open(id)};choices.append(btn)}
  $('copy').append(choices);
 };
 return {get active(){return !!key},get current(){return key},open,draw,close:clear};
}
