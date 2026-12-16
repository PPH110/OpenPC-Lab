// Model coordinates stay at the seated position even when the removable mesh is hidden.
function installPlacement({T,pc,cam,host,canvas,hands,targets}){
 const bins=$('bins'),socket=document.createElement('div'),ghost=document.createElement('div');
 socket.id='seatTarget';socket.hidden=true;socket.setAttribute('aria-hidden','true');host.append(socket);
 ghost.id='carriedPart';ghost.hidden=true;ghost.setAttribute('aria-hidden','true');document.body.append(ghost);
 const mark=document.createElement('div');mark.id='pickMarkers';mark.setAttribute('aria-hidden','true');host.append(mark);
 const anchors=new Map(keys.map(k=>[k,targets[k]?.clone()||new T.Vector3(...Dynamics.anchor(k))]));
 anchors.set('g',new T.Vector3(-114,-11,-72));anchors.set('l',new T.Vector3(-49,8,-76));
 const markers=new Map();let selected=null,drag=null,sites=[],ready=[],last=null,rectKey='';
 function project(k,r){
  const p=anchors.get(k).clone().applyMatrix4(pc.matrixWorld).project(cam);
  return {x:(1+p.x)*r.width/2,y:(1-p.y)*r.height/2,inside:Math.abs(p.x)<=1&&Math.abs(p.y)<=1};
 }
 function nearest(keysAt,x,y,r,radius){
  let best=null,limit=radius;
  for(const k of keysAt){const p=project(k,r);if(!p.inside)continue;
   const d=Math.hypot(x-p.x,y-p.y);if(d<limit){limit=d;best=k}
  }return best;
 }
 function setPoint(node,p){node.style.left=p.x+'px';node.style.top=p.y+'px'}
 function feedback(text,warn=false){$('note').className=warn?'warn':'';$('note').textContent=text;$('trayTip').textContent=text}
 function hide(){rectKey='';socket.hidden=true;mark.hidden=true}
 function cancel(){
  const old=drag;drag=null;selected=null;rectKey='';socket.hidden=ghost.hidden=true;socket.classList.remove('ready');
  host.classList.remove('placing');bins.querySelector('.carrying')?.classList.remove('carrying');
  if(old&&bins.hasPointerCapture(old.id))bins.releasePointerCapture(old.id);
 }
 function sync(){
  if(page!=='bench'||hands.active||document.body.classList.contains('gallery')){hide();return}
  const r=canvas.getBoundingClientRect();
  const visible=showPoints(),key=[r.width,r.height,cam.zoom,cam.top,...cam.position.toArray(),visible,mode,selected].join('/');
  if(key===rectKey&&session.s===last)return;rectKey=key;
  const s=session.s;
  if(s!==last){
   // The same rule used to commit a step also decides which points to draw.
   // Keep hit testing active without rendering hints in a blind repair.
   last=s;const step=mode?null:nextPart();
   ready=keys.filter(k=>(mode||k===step)&&!guard(s,k));
  }
  sites=visible?ready:ready.filter(k=>catalog[k].kind!=='part'||!s[k]);
  mark.hidden=!visible||!!selected;
  for(const dot of markers.values())dot.hidden=true;
  if(!mark.hidden)for(const k of ready){
   const p=project(k,r);if(!p.inside)continue;
   let dot=markers.get(k);if(!dot){dot=document.createElement('i');dot.dataset.mount=k;markers.set(k,dot);mark.append(dot)}
   dot.hidden=false;dot.className=s[k]?'probe':'vacant';dot.title=name(k,s);setPoint(dot,p);
  }
  if(selected&&visible){const p=project(selected,r);setPoint(socket,p);socket.hidden=!p.inside}
  else socket.hidden=true;
 }
 function locate(k){
  if(page!=='bench'||!stored(k)||session.s[k]||lessonOnly(k))return false;
  if(hands.active)hands.close();
  const reason=guard(session.s,k);if(reason){cancel();feedback(reason,true);return false}
  const r=canvas.getBoundingClientRect(),p=project(k,r);
  if(!p.inside){cancel();feedback('安装位在画面外，请缩小或复位视角。',true);return false}
  selected=k;rectKey='';socket.dataset.seat=k;socket.style.setProperty('--diameter',diameter(k)+'px');
  host.classList.add('placing');sync();return true;
 }
 function diameter(k){return catalog[k].kind==='screw'?36:owner(k)==='ram'?38:60}
 window.locateSeat=k=>{
  if(drag)return;cancel();if(!locate(k))return;
  feedback(showPoints()?'拖动「'+labels[k]+'」到定位环，再手动安装。':'把「'+labels[k]+'」拖到对应位置，松手进入特写。');
  const r=host.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)host.scrollIntoView({block:'center'});
 };
 function aligned(e){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=drag.k;
  if(x<0||x>r.width||y<0||y>r.height||!selected)return false;
  const p=project(k,r);if(!p.inside||Math.hypot(p.x-x,p.y-y)>diameter(k)*.5)return false;
  // Overlapping hit radii must not let a neighbouring hole accept a different screw.
  if(catalog[k].kind==='screw'||/^ram[12]$/.test(k)){
   const neighbours=modules[owner(k)].filter(id=>catalog[id].kind===catalog[k].kind);
   if(nearest(neighbours,x,y,r,diameter(k))!==k)return false;
  }return true;
 }
 bins.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button[data-part]');
  if(!b||b.disabled||!e.isPrimary||e.button!==0||page!=='bench'||drag)return;
  const k=b.dataset.part;cancel();
  drag={id:e.pointerId,k,b,x:e.clientX,y:e.clientY,left:bins.scrollLeft,s:session.s,v:session};
  bins.setPointerCapture(e.pointerId);e.preventDefault();
 });
 function move(e){
  const d=drag;if(!d||d.id!==e.pointerId)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved){
   if(Math.hypot(dx,dy)<6)return;d.moved=true;
   d.scrolling=e.pointerType==='touch'&&Math.abs(dx)>2*Math.abs(dy)&&bins.scrollWidth>bins.clientWidth;
   if(!d.scrolling){
    if(!locate(d.k)){cancel();return}
    d.b.classList.add('carrying');ghost.replaceChildren();
    const preview=d.b.querySelector('canvas');
    if(preview){const copy=preview.cloneNode();copy.getContext('2d').drawImage(preview,0,0);ghost.append(copy)}
    ghost.append(labels[d.k]);ghost.hidden=false;
   }
  }
  if(d.scrolling){bins.scrollLeft=d.left-dx;return}
  const ready=showPoints()&&aligned(e);socket.classList.toggle('ready',ready);ghost.classList.toggle('ready',ready);
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
  $('trayTip').textContent=ready?'已对齐 · 松手进入特写':'拖至对应的安装位';
 }
 bins.addEventListener('pointermove',move);
 bins.addEventListener('pointerup',e=>{
  const d=drag;if(!d||e.pointerId!==d.id)return;move(e);if(!drag)return;
  const valid=page==='bench'&&session===d.v&&session.s===d.s&&d.b.isConnected&&!session.s[d.k]&&!lessonOnly(d.k);
  const hit=valid&&d.moved&&!d.scrolling&&aligned(e);cancel();
  if(!valid||d.scrolling){sync();return}
  if(!d.moved){window.locateSeat(d.k);return}
  if(!hit){sync();feedback('位置未对齐，零件已留在托盘。',true);return}
  // The tray gesture only selects a seat. The close-up owns the single commit.
  const reason=guard(session.s,d.k);if(reason){sync();feedback(reason,true);return}
  hands.open(d.k);
 });
 function abort(){if(drag||selected){cancel();sync();feedback('已取消，零件仍在托盘。')}}
 for(const type of ['pointercancel','lostpointercapture'])bins.addEventListener(type,e=>{if(drag?.id===e.pointerId)abort()});
 window.addEventListener('blur',abort);window.addEventListener('keydown',e=>{if(e.key==='Escape')abort()});
 canvas.addEventListener('webglcontextlost',abort);
 function hit(e,fallback){
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  if(selected&&nearest([selected],x,y,r,diameter(selected)/2))return selected;
  const k=nearest(sites,x,y,r,e.pointerType==='touch'?17:12);
  return k||fallback;
 }
 function open(k){
  if(!k||drag)return;cancel();
  if(directRepair()){
   const text=window.recordOnModel(k);
   const reason=guard(session.s,k);
   if(reason){$('note').textContent=text+' · '+reason;return}
  }
  hands.open(k);
 }
 return {sync,hide,open,hit,reset(){cancel();rectKey='';last=null;sites=[];hide()},get busy(){return !!drag}};
}
