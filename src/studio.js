// The showroom owns presentation only. All workshop state remains in sessions.
const studioCases={panorama:'海景房 · 双面玻璃',mesh:'风道塔 · 格栅前脸',wood:'木纹塔 · 胡桃木饰条',
 halo:'涡轮塔 · 三环导风罩',prism:'折面塔 · 双翼脊线',transit:'远行箱 · 提梁护角'};
const lightModes={steady:'常亮',breath:'呼吸',gradient:'双色渐变',wave:'流光',off:'关闭'};
const studioDefaults={type:'panorama',background:'#132232',shell:'#536177',gpu:'#b9c9dc',brace:'#80dfcb',
 lights:'#6affda',secondary:'#9287ff',intensity:90,glass:11,lightMode:'steady',lightSpeed:3};
const studioKey='openpc-style:1';
function readStyle(saved){
 const result={...studioDefaults};
 for(const [key,value] of Object.entries(saved||{})){
  if(!Object.hasOwn(result,key))continue;
  if(key==='type'||key==='lightMode'){
   if(typeof value==='string'&&Object.hasOwn(key==='type'?studioCases:lightModes,value))result[key]=value;
  }else if(key==='lightSpeed'){
   if(Number.isInteger(value)&&value>=1&&value<=5)result[key]=value;
  }else if(key==='intensity'||key==='glass'){
   if(Number.isFinite(value)&&value>=0&&value<=100)result[key]=Math.min(value,key==='glass'?65:100);
  }else if(typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value))result[key]=value;
 }
 return result;
}
let styleSettings={...studioDefaults};
try{styleSettings=readStyle(JSON.parse(localStorage.getItem(studioKey)))}catch{}
const studioMotion=matchMedia('(prefers-reduced-motion: reduce)');
const animatedLights=mode=>['breath','gradient','wave'].includes(mode);
const lightPeriods=[8,6,4,3,2];
const rootEl=document.body;
const fromHTML=(p,html)=>p.insertAdjacentHTML('beforeend',html);
const rail=document.createElement('div');rail.id='rail';rail.setAttribute('aria-label','工作台模块');rootEl.append(rail);
function entry(id,label,d){fromHTML(rail,`<button id="${id}" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg><span>${label}</span></button>`)}
entry('gallery','整机观察','M3 4h18v13H3zM8 21h8m-4-4v4');
rail.append($('modes'));entry('runLab','运行实验','M3 12h4l3-8 4 16 3-8h4');entry('sections','结构剖面','M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5');entry('design','外观定制','M3 6h4m4 0h10M3 17h10m4 0h4M7 3h4v6H7zM13 14h4v6h-4z');
const navButtons=[...$('modes').children];navButtons.forEach(b=>{b.setAttribute('aria-label',b.textContent);b.title=b.textContent});
const menuButton=document.createElement('button');menuButton.id='menuButton';menuButton.textContent='☰  模块';document.querySelector('header').prepend(menuButton);
menuButton.onclick=()=>rootEl.classList.toggle('rail-open');
const drawer=document.createElement('div');drawer.id='designPanel';drawer.hidden=true;document.querySelector('main').append(drawer);
const keysForColor={background:'背景颜色',shell:'机箱涂装',gpu:'显卡外壳',brace:'显卡支架',lights:'主灯色',secondary:'辅灯色'};
// Each swatch shows the actual backdrop, case, GPU, support and two light channels.
const presets=[
 ['极光','panorama','#132232','#536177','#b9c9dc','#80dfcb','#6affda','#9287ff'],
 ['月白','panorama','#667893','#eaeff4','#f9faff','#cfb5fb','#a2d4ff','#ffc4e5'],
 ['暮焰','wood','#21191a','#332e35','#db5c38','#d49a61','#ff9b4a','#f95652'],
 ['深潜','halo','#091b29','#205169','#bddce1','#81bed4','#28c4ff','#5cffee'],
 ['茶庭','wood','#192821','#394f43','#e6d9b9','#cc9456','#c4ee8b','#ffd382'],
 ['桃雾','panorama','#583946','#eed2ce','#fff1e4','#de8994','#ff84a8','#ffe6a4'],
 ['钴蓝','prism','#141d3b','#344fbb','#c3d6f8','#638ae0','#82b8ff','#ffb549'],
 ['沙丘','transit','#332927','#b39a72','#ede1c3','#6b5444','#ffbb67','#ffead1'],
 ['霓虹','prism','#190f32','#4f3777','#d090fa','#37d9d1','#f86bdc','#39f2f5'],
 ['石墨','mesh','#1c2027','#313842','#8895a5','#c8d3dd','#eef8ff','#8699be'],
 ['苔原','transit','#232b30','#61705b','#b8bfa6','#e09942','#ffa449','#dcef7d'],
 ['赤曜','halo','#270f17','#6b2535','#cf3854','#d6a3a7','#ff4664','#ffd9c8']
].map(([name,type,background,shell,gpu,brace,lights,secondary])=>({name,type,colors:{background,shell,gpu,brace,lights,secondary}}));
const studioOptions=items=>Object.entries(items).map(([key,name])=>`<option value="${key}">${name}</option>`).join('');
const swatches=presets.map(({name,type,colors})=>
 `<button title="${name} · ${studioCases[type]}"><span aria-hidden="true">${Object.values(colors).map(c=>`<i style="background:${c}"></i>`).join('')}</span>${name}</button>`).join('');
fromHTML(drawer,`<div class="line studioTitle"><h2>外观定制</h2><button id="dismiss">完成 ✓</button></div>
 <div class="line styleLabel"><b>主题预设</b><small id="styleName"></small></div>
 <div id="presets" role="group" aria-label="机箱与配色预设">${swatches}</div>
 <label>机箱类型<select id="type">${studioOptions(studioCases)}</select></label>
 <div class="paintGrid">${Object.entries(keysForColor).map(([k,t])=>`<label>${t}<input type="color" id="color-${k}" aria-label="${t}"></label>`).join('')}</div>
 <label>灯光模式<select id="lightMode">${studioOptions(lightModes)}</select></label>
 <label class="styleSlider">灯光亮度<input id="intensity" type="range" min="0" max="100"><output for="intensity" id="brightnessValue"></output></label>
 <label class="styleSlider">变化速度<input id="lightSpeed" type="range" min="1" max="5"><output for="lightSpeed" id="speedValue"></output></label>
 <label class="styleSlider">玻璃浓度<input id="glassTint" type="range" min="0" max="65"><output for="glassTint" id="glassValue"></output></label>
 <p id="motionNote" hidden>系统已开启减少动态效果，灯光保持静态。</p>
 <div class="line"><small id="savedStyle" role="status"></small><button id="defaultStyle">恢复默认</button></div>
 <p>预设搭配机箱和配色，可单独调整。外观不改变教学尺寸、安装位置或散热参数。</p>`);
const tip=document.createElement('div');tip.id='galleryHint';tip.textContent='拖动旋转　·　滚轮或双指缩放　·　双击复位';stage.append(tip);
const presetButtons=[...$('presets').children];
function styleNow(save=true){
 const s=styleSettings;stage.style.setProperty('--bg',s.background);
 for(const k in keysForColor)$('color-'+k).value=s[k];
 for(const k of ['type','lightMode','lightSpeed','intensity'])$(k).value=s[k];
 $('glassTint').value=s.glass;
 $('styleName').textContent='自定义';
 presetButtons.forEach((button,i)=>{
  const p=presets[i],active=p.type===s.type&&Object.keys(p.colors).every(k=>p.colors[k]===s[k].toLowerCase());
  button.setAttribute('aria-pressed',active);if(active)$('styleName').textContent=p.name;
 });
 const moving=animatedLights(s.lightMode);
 $('intensity').disabled=s.lightMode==='off';$('lightSpeed').disabled=!moving||studioMotion.matches;
 $('motionNote').hidden=!moving||!studioMotion.matches;
 $('brightnessValue').textContent=s.lightMode==='off'?'关闭':s.intensity+'%';$('glassValue').textContent=s.glass+'%';
 $('speedValue').textContent=moving?lightPeriods[s.lightSpeed-1]+'s/轮':'—';
 $('lightSpeed').setAttribute('aria-valuetext',lightPeriods[s.lightSpeed-1]+' 秒一轮');
 window.colorScene?.(s);
 if(save&&!document.body.classList.contains('tour-running'))try{localStorage.setItem(studioKey,JSON.stringify(s));$('savedStyle').textContent='已保存到本机'}catch{$('savedStyle').textContent='仅本次有效'}
}
studioMotion.addEventListener('change',()=>styleNow(false));
for(const k in keysForColor)$('color-'+k).oninput=e=>{styleSettings[k]=e.target.value;styleNow()};
for(const id of ['type','lightMode','lightSpeed','intensity','glassTint'])$(id).oninput=e=>{
 styleSettings[id==='glassTint'?'glass':id]=id==='type'||id==='lightMode'?e.target.value:+e.target.value;styleNow();
};
presetButtons.forEach((button,i)=>button.onclick=()=>{
 const {type,colors}=presets[i];Object.assign(styleSettings,colors,{type});styleNow();
});
$('defaultStyle').onclick=()=>{Object.assign(styleSettings,studioDefaults);styleNow()};
let lastSection='psuView';
function highlight(current){rail.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b===current));rootEl.classList.remove('rail-open')}
window.routePage=id=>{
 const wasHome=rootEl.classList.contains('gallery');rootEl.classList.remove('gallery','editing');drawer.hidden=true;if(wasHome)$('home').click();
 if(wasHome)window.syncScene?.(session.s,null);
 if(sectionPos[id])lastSection=id;
 highlight(id==='bench'?navButtons[mode]:id==='monitor'?$('runLab'):$('sections'));
};
window.sectionTabs=id=>{
 const nav=document.createElement('div');nav.className='styleRow';nav.id='sectionTabs';
 for(const [target,[,label]] of Object.entries(sectionInfo)){
  const b=document.createElement('button');b.textContent=label;b.dataset.view=target;
  b.setAttribute('aria-pressed',target===id);b.onclick=()=>setPage(target);nav.append(b);
 }
 deck.prepend(nav);
};
function showroom(edit=false){
 if(page!=='gallery'){setPage('bench');page='gallery';$('home').click()}
 rootEl.classList.add('gallery');rootEl.classList.toggle('editing',edit);drawer.hidden=!edit;highlight($(edit?'design':'gallery'));window.syncScene?.(initial(true),null);styleNow(false);
}
$('gallery').onclick=()=>showroom();$('dismiss').onclick=()=>showroom();$('design').onclick=()=>showroom(true);
$('runLab').onclick=()=>setPage('monitor');$('sections').onclick=()=>setPage(lastSection);
navButtons.forEach(b=>b.addEventListener('click',()=>highlight(b)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open){rootEl.classList.remove('rail-open');if(!drawer.hidden)showroom()}});
$('view').addEventListener('dblclick',()=>{if(page==='gallery')$('home').click()});
document.addEventListener('pointerdown',e=>{if(!rail.contains(e.target)&&e.target!==menuButton)rootEl.classList.remove('rail-open')});
styleNow(false);page='gallery';highlight($('gallery'));
const layout=document.createElement('style');layout.textContent=`
#stage:not(.closeup){background-color:var(--bg);background-image:radial-gradient(ellipse at 50% 42%,#ffffff26,transparent 62%,#00000026)}
body.gallery header strong{border-radius:10px;background:#101a2455;padding:5px 10px}
body.gallery #view canvas{touch-action:none}
.labnav{display:none!important}body{padding-left:96px}header{height:64px;padding:0 2.4%}main,footer{width:95%}
#rail{position:fixed;inset:0 auto 0 0;background:#0c141eee;border-right:1px solid #293443;width:96px;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:auto;padding:10px 0}#rail #modes{display:contents}#rail button{color:#a0b0c1;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:5px;width:78px;padding:11px 3px;min-height:62px;flex:none;background:none;font-size:12px;border-radius:13px}#rail button svg{width:21px;height:21px}#rail button.chosen,#rail button:hover{color:var(--a);background:#15312e}#rail #design{border-top:1px solid #344250}#menuButton{display:none}
body.gallery header{position:absolute;z-index:4;left:96px;right:0;background:none;border:none;pointer-events:none}body.gallery header .row,body.gallery :is(aside,footer,.caption,.bar,.tools,.tray,.target,#view>div){display:none!important}body.gallery main{width:100%;max-width:none;margin:0;grid-template-columns:1fr;gap:0}body.gallery #stage{height:100dvh;min-height:300px;max-height:none;border:none;border-radius:0}body.gallery main section{height:100dvh}#view{user-select:none}#galleryHint{display:none}.gallery #galleryHint{display:block;position:absolute;bottom:25px;left:50%;transform:translateX(-50%);pointer-events:none;color:#d0dee9;font-size:12px;white-space:nowrap;padding:6px 14px;background:#07101b8c;border-radius:40px}.gallery strong{filter:drop-shadow(0 1px 4px #010606cc)}
body.editing main{grid-template-columns:minmax(0,1fr) 350px}
#designPanel{padding:0 18px 14px;background:#101925;max-height:100dvh;overflow:auto;overscroll-behavior:contain;scroll-padding-top:64px;scrollbar-width:thin;border-left:1px solid var(--line)}
#designPanel .studioTitle{position:sticky;top:0;z-index:1;padding:13px 0;background:#101925;border-bottom:1px solid var(--line)}
#designPanel h2{margin:0;font-size:18px}#designPanel .styleLabel{margin:12px 0 6px}#styleName,#designPanel output{color:var(--a);font-variant-numeric:tabular-nums}
#presets{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:6px}
#presets button{background:#1c2939;flex-direction:column;gap:3px;padding:6px 5px 4px;font-size:12px;color:#d3dfed;line-height:1.4}
#presets span{display:grid;width:100%;height:17px;grid-template-columns:1.3fr 1.6fr 1.3fr .8fr 1fr 1fr;border-radius:4px;overflow:hidden}
#presets button:hover{background:#29394b}#presets button[aria-pressed=true]{background:#163732;color:var(--a);border-color:var(--a)}
#designPanel label{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:43px;font-size:13px}
#designPanel .paintGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;padding:6px 0;margin:5px 0;border-block:1px solid var(--line)}
#designPanel .styleSlider{display:grid;grid-template-columns:auto minmax(0,1fr) 42px;min-height:37px}#designPanel output{text-align:right;font-size:12px}
#designPanel input{accent-color:var(--a);cursor:pointer}#designPanel input:disabled{opacity:.45;cursor:default}#designPanel input[type=range]{width:100%;min-width:0;margin:0;height:30px}
#designPanel input[type=color]{width:54px;height:32px;padding:1px;background:none;border:1px solid #495a6b;border-radius:7px}
#designPanel input[type=color]::-webkit-color-swatch{border:none;border-radius:4px}
#designPanel select{width:68%;padding:7px}#designPanel p{font-size:12px;color:#9eafbf;margin:6px 0}#defaultStyle{color:#a2becf}
.styleRow{display:flex;gap:6px;margin:14px 0}.styleRow button{flex:1;background:#263242;padding:9px 6px}
#sectionTabs button[aria-pressed=true],#dismiss{background:var(--a);color:#102932}#stage{min-height:clamp(410px,100vh - 240px,850px)}
@media(max-height:570px){#rail{justify-content:flex-start}}
@media(max-width:960px){body{padding:0}body.gallery header{left:0;pointer-events:auto}#menuButton{display:block;background:#10202cec;color:var(--a)}#rail{display:none;top:64px;bottom:auto;max-height:calc(100dvh - 70px);width:168px;padding:9px;border-radius:0 14px 14px 0;justify-content:start;box-shadow:0 14px 40px #0006}#rail button{width:100%;min-height:42px;flex-direction:row;justify-content:flex-start;padding:8px 14px;gap:14px;font-size:14px}.rail-open #rail{display:flex}header{gap:5px;height:auto;min-height:62px;flex-wrap:wrap}header strong{font-size:17px}header strong svg{width:22px}body.editing main{display:block}body.editing main section,body.editing #stage{height:43dvh;min-height:0}body.editing #designPanel{height:57dvh;max-height:none;padding:0 max(14px,calc((100vw - 500px)/2)) 16px;border-left:0;border-top:1px solid var(--line)}body.editing #galleryHint{display:none}#stage,.observing #stage{min-height:clamp(340px,57vw,490px)}.gallery #galleryHint{font-size:11px}}
@media(max-width:960px){#designPanel .studioTitle{padding:8px 0}#designPanel .styleLabel{margin-top:6px}#designPanel .paintGrid{column-gap:14px}}
@media(max-width:960px) and (min-width:630px) and (max-height:540px){body.editing main{display:grid;grid-template-columns:minmax(0,1fr) min(46vw,340px)}body.editing main section,body.editing #stage,body.editing #designPanel{height:100dvh}body.editing #designPanel{padding:0 12px 12px}body.editing header{right:min(46vw,340px)}}
@media(max-width:350px){#designPanel input[type=color]{width:42px}#designPanel .paintGrid{column-gap:9px}#designPanel label{gap:4px}}
`;document.head.append(layout);

function mountStudio({T,pc,card,supply,mounts:M,box,group,scene,renderer,draw,lightDraw=draw,mint,violet,steel,black,gray}){
 const tint=[];
 // Hold the paint itself, never a mesh's temporary close-up / X-ray material.
 function coat(obj,k,gain=1){
  obj.material=obj.material.clone();tint.push([obj.material,k,gain]);return obj;
 }
 for(const obj of pc.children)if(obj.isMesh&&obj.geometry.type==='BoxGeometry'&&Math.max(...obj.scale.toArray())>=200&&obj.material.color.getHex()!==mint)coat(obj,'shell',obj.material.color.getHex()===black?.46:1);
 for(const obj of [M.back,M.glass,M.top,supply])for(const m of obj.children)if(m.isMesh&&m.geometry.type==='BoxGeometry'&&!m.material.transparent&&Math.max(...m.scale.toArray())>110)coat(m,'shell',obj===supply?.62:1);
 for(const m of card.children)if(m.isMesh&&m.geometry.type==='BoxGeometry'&&m.scale.x>30&&m.scale.y>4)coat(m,'gpu',m.scale.x===153?.19:1);
 for(const m of M.stand.children)if(m.isMesh&&m.material.color.getHex()!==mint)coat(m,'brace');
 const front=M.front,grille=[...front.children];const glassMaterial=M.glass.children[0].material;
 const panePaint=glassMaterial.clone(),pane=box(front,0,0,0,4,418,219,panePaint);
 const timber=group(front);for(let i=-7;i<=7;i++){const slat=box(timber,3,0,i*14,12,414,8,0x976342);slat.material=slat.material.clone();slat.material.color.offsetHSL(0,0,Math.sin(i*13)*.07)}
 const corners=pc.children.filter(m=>m.isMesh&&m.position.x>212&&m.scale.y>400);
 const bridge=group(pc);for(const y of [-211,211])coat(box(bridge,238,y,0,32,12,220,steel),'shell');
 const seam=box(M.glass,236,0,0,32,423,4,glassMaterial);const post=box(front,0,0,111,4,424,3,steel);coat(post,'shell');
 const sideUpright=M.glass.children.find(m=>m.position.x>200);
 const frontRails=group(front);for(const y of [-208,208])coat(box(frontRails,2,y,0,9,9,226,steel),'shell');
 box(supply,0,-196,103,357,1.3,1,mint);
 // Front trim and the travel handle belong to their removable panels.
 // All variants are built once, before the renderer indexes repeated meshes.
 const halo=group(front),prism=group(front),transit=group(front),grip=group(M.top),guards=group(M.glass);
 const shell=(parent,x,y,z,w,h,d,gain=1)=>coat(box(parent,x,y,z,w,h,d,steel),'shell',gain);
 const ductGeometry=new T.LatheGeometry([[56,0],[55,15],[58,24],[61,26],[64,23],[64,4],[62,0],[56,0]].map(([r,x])=>new T.Vector2(r,x)),48);
 const ductPaint=new T.MeshStandardMaterial({roughness:.38,metalness:.48,side:T.DoubleSide});
 tint.push([ductPaint,'shell',1.15]);
 const rimGeometry=new T.TorusGeometry(60,1.6,6,48);
 for(const y of [-131,0,131]){
  const duct=new T.Mesh(ductGeometry,ductPaint);duct.position.y=y;duct.rotation.z=-Math.PI/2;halo.add(duct);
  const rim=new T.Mesh(rimGeometry,new T.MeshBasicMaterial({color:y===0?violet:mint}));
  rim.position.set(26,y,0);rim.rotation.y=Math.PI/2;halo.add(rim);
  for(const side of [-1,1])shell(halo,6,y,side*74,12,28,28,.65);
 }
 for(const side of [-1,1]){
  const z=side*89;
  shell(halo,0,0,z,9,412,26);box(halo,5,0,z,3,389,12,black);
  for(let i=-10;i<=10;i++)box(halo,7,i*18,z,4,3,11,gray);
  // Sloping armour sweeps forward from the two edges to a lit central spine.
  const wing=group(prism,31,0,side*53);wing.rotation.y=-side*.48;
  shell(wing,0,0,0,9,374,106,side===1?1:.72);
  for(const end of [-1,1]){
   const shoulder=group(wing,-10,end*194,0);shoulder.rotation.z=end*.84;
   shell(shoulder,0,0,0,8,27,106,.72);
  }
  for(let i=-7;i<=7;i++){
   const slot=box(wing,4.8,i*22,side*13,2,8,53,black);slot.rotation.x=side*.18;
  }
  box(wing,5,0,-side*44,2,368,5,side===1?mint:violet);
  shell(prism,5,0,side*104,12,406,10,.45);
  // A raised two-post handle, armoured corners and open horizontal vents.
  shell(grip,side*90,6,0,42,11,32);shell(grip,side*90,29,0,15,45,22,.72);
  shell(transit,3,0,side*98,17,413,25,.56);
  for(const end of [-1,1]){
   shell(transit,11,side*188,end*85,27,55,52);
   box(transit,25,side*188,end*85,2,7,29,black);
   shell(guards,end*174,side*205,5,89,22,10,.65);
   shell(guards,end*194,side*185,5,22,60,10,.65);
  }
 }
 shell(prism,55,0,0,12,378,10,.32);
 shell(grip,0,51,0,193,15,22);box(grip,0,50,0,126,19,25,black);
 for(let i=-8;i<=8;i++)shell(transit,2,i*21,0,10,8,180,.74).rotation.z=-.28;
 for(const sign of [-1,1]){
  const beam=group(transit,15,0,0);beam.rotation.x=sign*.42;
  shell(beam,0,0,0,12,376,15);box(beam,7,0,0,2,355,3,sign===1?mint:violet);
 }
 box(transit,24,0,0,10,42,42,black).rotation.x=Math.PI/4;
 box(transit,30,0,0,3,20,20,mint).rotation.x=Math.PI/4;
 const styles={panorama:[pane,seam,post],mesh:grille,wood:[timber],halo:[halo],prism:[prism],transit:[transit,grip,guards]};
 window.dress=()=>{
  const type=styleSettings.type;
  for(const m of corners)m.visible=type!=='panorama';
  sideUpright.visible=type!=='panorama';frontRails.visible=type!=='mesh';
  for(const [key,parts] of Object.entries(styles))for(const part of parts)part.visible=type===key;
 };
 // Repeated LEDs in one channel share a material, so a live change also reaches
 // their InstancedMesh without re-uploading every chassis transform or shadow.
 const zones=new Map(),position=new T.Vector3();
 pc.traverse(m=>{
  if(!m.isMesh||!m.material.isMeshBasicMaterial||m.material.map)return;
  const c=m.material.color.getHex();if(c!==mint&&c!==violet)return;
  // Mint latch, plug and screwdriver markings are teaching aids, not RGBs.
  for(let p=m.parent;p;p=p.parent){
   if(p.name==='driver'||['clip','wire'].includes(catalog[p.userData.key]?.kind))return;
  }
  const y=pc.worldToLocal(m.getWorldPosition(position)).y;
  const band=Math.max(-2,Math.min(2,Math.round(y/90))),key=band+'/'+c;
  if(!zones.has(key)){
   const material=m.material.clone();delete material.userData.paintFamily;
   zones.set(key,{material,band,accent:c===violet});
  }
  m.material=zones.get(key).material;
 });
 const primary=new T.Color(),secondary=new T.Color();
 function setLights(now){
  const {lightMode:mode,intensity,lightSpeed}=styleSettings;
  const dynamic=!studioMotion.matches&&animatedLights(mode);
  const angle=now*Math.PI*2/(lightPeriods[lightSpeed-1]*1000);
  const level=mode==='off'?0:intensity/100;
  for(const {material,band,accent} of zones.values()){
   let gain=level,mix=0;
   if(dynamic){
    if(mode==='breath')gain*=.58+.42*Math.cos(angle);
    else{
     mix=.5-.5*Math.cos(mode==='wave'?angle-band*1.13:angle);
     if(mode==='wave')gain*=.28+.72*mix;
    }
   }
   material.color.lerpColors(primary,secondary,accent?1-mix:mix).multiplyScalar(gain);
  }
 }
 const canvas=renderer.domElement;let lost=false,frame=0,lastPaint=0;
 const onTower=()=>page==='gallery'||page==='bench'||page==='monitor';
 const live=()=>onTower()&&!document.hidden&&!lost&&!stage.classList.contains('closeup')&&
  !studioMotion.matches&&styleSettings.intensity>0&&animatedLights(styleSettings.lightMode);
 function cancel(){cancelAnimationFrame(frame);frame=0}
 function schedule(){if(!frame&&live())frame=requestAnimationFrame(animate)}
 function animate(now){
  frame=0;if(!live())return;
  // Reuse redraws from camera moves and experiments. Cap idle animation at 12 Hz.
  if(now-lastPaint>=83)lightDraw();else schedule();
 }
 const previous=scene.onBeforeRender;
 scene.onBeforeRender=function(...args){
  previous?.apply(this,args);
  if(live()){lastPaint=performance.now();setLights(lastPaint);schedule()}
 };
 canvas.addEventListener('webglcontextlost',()=>{lost=true;cancel()});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;schedule()});
 document.addEventListener('visibilitychange',()=>document.hidden?cancel():schedule());
 let lastCase;
 window.colorScene=s=>{
  cancel();
  for(const [paint,k,gain] of tint)paint.color.set(s[k]).multiplyScalar(gain);
  primary.set(s.lights);secondary.set(s.secondary);setLights(performance.now());
  panePaint.opacity=glassMaterial.opacity=s.glass/100;
  if(lastCase!==s.type){lastCase=s.type;window.dress();window.refreshShadows?.()}
  if(onTower()&&!lost&&!stage.classList.contains('closeup'))draw();
 };
 window.colorScene(styleSettings);
}
