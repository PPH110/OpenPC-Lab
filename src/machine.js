// OPL-01. Every action toggles one connection, mechanism or removable assembly.
const catalog = {}, modules = {}, assembly = [], lessons = {};
function part(id,label,kind='part',base=[],tip='沿标记方向平稳移动。遇到阻力请检查固定件。') {
  catalog[id]={label,kind,base,tip}; assembly.push(id); return id;
}
function screws(prefix,label,n,base,order=Array.from({length:n},(_,i)=>i+1)) {
  return order.map(i=>part(prefix+i,label+' '+i,'screw',[base],'先支撑部件，再逐颗处理螺丝。装回时对准原孔。'));
}
const body=['glass1','glass2','glass','back','front','top'];
// Order here is the recommended disassembly order, not a global lockstep script.
screws('glass','侧板手拧螺丝',2,'glass');
part('glass','透明侧板','part',[],'托住玻璃，松开两颗手拧螺丝后平移取下。');
for(const [k,t] of [['back','背线侧板'],['front','前面板'],['top','顶部防尘网']])part(k,t);
modules.case=body;
part('v','视频线','wire',['g'],'从显卡后方断开显示器视频线。');part('p','辅助供电','wire',['g','psu'],'按住 8 针插头卡舌，握住插头移出。');
part('pad','支架托垫','lift',['stand','g'],'托住显卡，将托垫降下留出间隙；装回时轻触外壳，不要顶起显卡。');
part('stand','显卡支架','part',['g','psu'],'将支架放在电源仓上，对准显卡外壳下沿，避开旋转扇叶。');
for(const k of ['a','b'])part(k,'螺丝 '+k.toUpperCase(),'screw',['g'],'挡板由两颗螺丝固定，操作时请支撑显卡。');
part('l','PCIe 卡扣','clip',['g'],'打开插槽末端的弹性卡扣。装回显卡后自动锁定。');part('g','显卡','part',['board'],'对齐金手指与 PCIe 插槽，沿插槽法线移动。');
modules.gpu=['v','p','pad','stand','a','b','l','g'];
const dimms=['ram1','ram2'];
modules.ram=dimms.flatMap((k,i)=>{
 const t=i?'B2':'A2';return [part(k+'lock',t+' 卡扣','clip',[k],'本机为单侧活动卡扣，另一端固定。'),part(k,t+' 内存','part',['board'],'对准防呆缺口，沿槽垂直移动。单条容量 16 GB。')];
});
modules.disk=[part('ssdFix','M.2 螺丝','screw',['ssd'],'固定螺丝限制盘尾抬起。'),part('flat','SSD 尾端','tilt',['ssd'],'抬起盘尾约 25° 再沿插槽拔出，复装先斜插再压平。'),part('ssd','M.2 系统盘','part',['board'],'沿倾斜方向插拔，避免横向扭动金手指。')];
const fans=['fan1','fan2','fan3','fan4','fan5'];
const fanNames=['前上','前中','前下','侧上','侧下'];
for(const [i,k] of fans.entries()){
 const t=fanNames[i]; modules[k]=[part(k+'wire',t+' PWM 线','wire',[k,'board'],'从对应的风扇接口拔插，试机时可检测转速。'),...screws(k+'s',t+'螺丝',4,k,[1,3,2,4]),part(k,t+'风扇','part',[],'托住风扇，逐颗松开四角螺丝，再沿导向取下。')];
}
modules.cool=[part('pump','水泵供电','wire',['cool','board'],'本机水泵和冷排为一体组件，保持水管密封。'),...screws('rad','冷排螺丝',2,'cool'),...screws('stud','冷头螺丝',4,'cool',[1,3,2,4]),part('cool','一体式散热器','part',['cpu','board'],'托住冷排和冷头，交叉松开固定件。拆下后需更新硅脂。')];
modules.cpu=[part('paste','导热硅脂','paste',['cpu'],'清理旧硅脂，复装散热器前重新涂覆。'),part('lever','CPU 压杆','clip',['cpu'],'释放压杆后打开压框，复装时先对齐 CPU 再锁定。'),part('cpu','处理器','part',['board'],'拿住基板边缘，按三角标记对齐，勿接触插槽触点。')];
modules.board=[part('panel','开机跳线','wire',['board']),part('atx','主板 24 针','wire',['board','psu']),part('eps','CPU 8 针','wire',['board','psu']),...screws('mb','主板螺丝',6,'board'),part('board','主板','part',[],'检查板载部件、接线和铜柱螺丝，托住边缘取出。')];
modules.psu=[...screws('ps','电源螺丝',4,'psu'),part('psu','电源组件','part',[],'整块取出电源组件及线束，保持电源外壳封闭。')];
const keys=Object.keys(catalog), labels=Object.fromEntries(keys.map(k=>[k,catalog[k].label]));
const stored=k=>['part','screw'].includes(catalog[k].kind);
const tray=keys.filter(stored);
const titles={gpu:'显卡',ram:'内存条',disk:'M.2 SSD',cool:'散热器',cpu:'CPU',case:'机箱面板',board:'主板',psu:'电源'};
fans.forEach((k,i)=>titles[k]=fanNames[i]+'风扇');
for(const k of ['gpu','ram','disk',...fans,'cool','cpu','case','board','psu'])lessons[k]=modules[k];
lessons.cpu=[...modules.cool,...modules.cpu];lessons.cool=[...modules.cool,'paste'];
lessons.board=assembly.filter(k=>!modules.psu.includes(k));lessons.psu=[...body,'p','pad','stand','atx','eps',...modules.psu];lessons.all=assembly;
const jobs=[
 ['黑屏 · 工单 A',['p']],['黑屏 · 工单 B',['v']],['清灰后无法启动',['panel','ram2lock','fan2wire']],['换盘后黑屏',['p','v','ssdFix','flat','ssd']],['散热异常与内存缺失',['pump','ram1lock','fan4wire']],['整机翻修',['atx','eps','ram1lock','ram2lock','p','v','fan1wire','fan5wire']]
];
const auto={g:'l',ram1:'ram1lock',ram2:'ram2lock'};
const owner=k=>Object.keys(modules).find(m=>modules[m].includes(k));
function initial(closed=false,missing=[]){const s=Object.fromEntries(keys.map(k=>[k,true]));if(!closed)for(const k of body)s[k]=false;for(const k of missing)s[k]=false;return s}
function guard(s,k){
 const spec=catalog[k],on=s[k];
 if(!body.includes(k)&&s.glass&&k!=='v')return '请先打开透明侧板。';
 if(on&&k==='front'||on&&k==='back'||on&&k==='top')return '';
 if(k.startsWith('fan')&&['fan1','fan2','fan3'].includes(owner(k))&&s.front)return '请先移除前面板。';
 if(k.startsWith('rad')&&s.top)return '请先取下顶部防尘网。';
 if((owner(k)==='psu'||k==='board')&&s.back)return '请先打开背线侧板。';
 if(!on){const absent=spec.base.filter(b=>!s[b]);if(absent.length)return '请先装回'+absent.map(b=>labels[b]).join('、')+'。'}
 if(['paste','lever','cpu'].includes(k)&&s.cool)return '散热器仍覆盖 CPU，请先拆下散热器。';
 if(k==='cool'&&!on&&!s.lever)return '请先锁回 CPU 压杆。';
 if(k==='paste'&&!s.lever)return '请先锁回 CPU 压杆。';
 if(k==='lever'&&s.paste)return '请先清理旧硅脂。';
 if(k==='flat'&&s.ssdFix)return '请先解除 M.2 固定螺丝。';
 if(k==='ssdFix'&&!on&&!s.flat)return '先将 SSD 尾端压平。';
 if(on&&spec.kind==='part'){
  const attached=keys.filter(id=>s[id]&&catalog[id].base.includes(k));
  if(attached.length)return '仍有连接或固定，请先处理'+attached.map(id=>labels[id]).join('、')+'。';
 }
 const hit=Dynamics.clearance(k,s,on).hit;return hit?'行程受阻，请检查'+labels[hit]+'。':'';
}
function name(k,s){const kind=catalog[k].kind;return ({lift:['升起','降下'],wire:['接上','断开'],clip:['锁回','打开'],paste:['涂覆','清理'],tilt:['压下','抬起'],part:['装回','取出'],screw:['装回','取下']})[kind][+s[k]]+labels[k]}
function apply(s,k){const reason=guard(s,k);if(reason)throw Error(reason);const copy={...s,[k]:!s[k]};if(copy[k]&&auto[k])copy[auto[k]]=true;return copy}
const bootCache=new WeakMap();
function diagnose(s,condition){
 if(condition)return LabRecord.inspect(s,condition);
 if(!bootCache.has(s))bootCache.set(s,startup(s));return bootCache.get(s)
}
