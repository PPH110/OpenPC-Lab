// Educational exploded assemblies. Build a view once, only when its tab is opened.
function buildSection(id,root,{T,group,box,disc,ring,mesh,wire,text,steel,gray,alloy,gold,black,mint}){
 const base=group(root),stages=[0,1,2].map(()=>group(base)),items=[];
 const pcb=0x126558,copper=0xdd8549,die=0x3877b3,ceramic=0x93a7bc,ink=0x151f30;
 function part(layer,title,desc){
  const obj=group(stages[layer]);obj.userData.index=items.length;
  items.push({obj,title,desc,layer,removed:false});return obj;
 }
 function contacts(p,x,y,z,n,pitch,gap){
  for(let i=0;i<n;i++)box(p,x+i*pitch+(i>=gap?pitch*1.8:0),y,z,pitch*.66,6,.55,gold);
 }
 function chip(p,x,y,z,w,h,label){
  box(p,x,y,z,w,h,3,ink);disc(p,x-w*.35,y+h*.35,z+1.6,.8,.3,ceramic);
  if(label)text(p,x,y,z+1.65,w*.75,label);
 }
 const blade=new T.Shape();blade.moveTo(0,8);blade.bezierCurveTo(-18,27,-20,42,-8,48);
 blade.lineTo(12,46);blade.quadraticCurveTo(1,26,11,8);blade.closePath();
 function wheel(p,x,y,z,r,bladeColor){
  const hub=group(p,x,y,z);hub.scale.setScalar(r/50);
  const vane=new T.ExtrudeGeometry(blade,{depth:2,bevelEnabled:false});
  for(let i=0;i<9;i++){const q=group(hub);q.rotation.z=i*Math.PI*2/9;mesh(q,vane,bladeColor,0,0,0).rotation.y=.34}
  disc(hub,0,0,1,14,10,steel);ring(hub,6,11,1,mint);disc(hub,0,0,7,4,2,alloy);
 }
 let span=.126;
 if(id==='gpu'){
  const face=part(2,'双风扇导流罩','框架约束进风方向，风扇推动空气穿过散热鳍片。');
  for(const y of [-44,44])box(face,0,y,21,192,8,11,gray);
  for(const x of [-93,0,93])box(face,x,0,21,6,81,11,steel);
  for(const x of [-46,46]){
   const rim=group(face,x,0,23);ring(rim,0,40,2,steel);ring(rim,2,38.5,.8,mint);
   wheel(part(2,x<0?'挡板侧风扇':'供电侧风扇','气流带走散热器表面的热量。'),x,0,22,38,gray);
  }
  const fins=part(1,'散热鳍片','密集的平行薄片既扩大了换热面积，也为气流留出通道。');
  for(let i=0;i<40;i++)box(fins,-89+4.55*i,0,6,1.5,77,15,alloy);
  const pipes=part(1,'导热底座与热管','底座贴近核心，热管将热量传至两端的鳍片组。');
  box(pipes,0,0,-6,46,43,5,copper);
  for(const y of [-1,1])wire(pipes,[[-82,16*y,-3],[-87,39*y,-2],[-22,37*y,-4],[0,12*y,-4],[25,37*y,-4],[87,39*y,-2],[82,16*y,-3]],2.6,copper);
  const core=part(0,'图形处理器','负责并行计算与图形渲染。中央亮色区域示意硅片。');
  box(core,0,0,-14,34,34,3,black);box(core,0,0,-11,23,23,3,die);text(core,0,0,-9,20,'GPU');
  const memory=part(0,'显存颗粒','存放纹理、帧缓冲与运算数据。显存紧靠图形处理器分布。');
  for(let i=0;i<8;i++){const q=group(memory);q.rotation.z=Math.floor(i/2)*Math.PI/2;chip(q,i%2?-9:9,28,-15,14,13)}
  const board=part(0,'显卡电路板','板上走线连接核心、显存、供电级与 PCIe 金手指。');
  box(board,0,0,-19,190,88,3,pcb);box(board,-16,-48,-19,104,9,2,pcb);contacts(board,-66,-48,-17.8,48,2,8);
  for(let i=-2;i<=2;i++){box(board,60,i*15,-14,12,11,8,steel);disc(board,76,i*15,-14,5,9,ceramic)}
  box(board,78,39,-12,22,9,12,black);box(board,-97,0,-15,3,103,24,alloy);
  for(const y of [-25,0,25])box(board,-91,y,-12,18,15,9,black);
 }else if(id==='cpu'){
  span=.11;
  const lid=part(2,'金属顶盖','保护下方硅片，同时把热量分散到更大的散热接触面。');
  box(lid,0,0,18,97,97,8,alloy);box(lid,0,0,23,88,88,3,ceramic);
  text(lid,0,0,25,68,'OPL  /  CPU');for(const y of [-42,42])box(lid,0,y,12,87,5,7,steel);
  const film=part(2,'内部导热层','填充裸片与顶盖之间的微小间隙。与顶盖外的硅脂位置不同。');
  box(film,0,0,7,56,39,2,gray);
  const logic=part(1,'计算裸片','运算核心和高速缓存集成在硅片中。分区图仅示意功能区域。');
  box(logic,0,0,0,56,39,4,steel);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(logic,i*13.5-20.25,j*18-9,2.5,12,16,1,i%2?die:0x52bcb3);
  const caps=part(1,'去耦电容','靠近硅片放置，缓冲电流快速变化时的供电波动。');
  for(const y of [-33,33])for(let i=-4;i<=4;i++){box(caps,i*8,y,-4,5,9,3,copper);box(caps,i*8,y,-3,5,5,3,ceramic)}
  const substrate=part(0,'封装基板','承载硅片，把细小的芯片连接引到背面的触点阵列。');
  box(substrate,0,0,-10,116,116,4,pcb);box(substrate,-51,-51,-7,7,7,1,gold).rotation.z=.78;
  const pads=part(0,'背面触点阵列','旋转到背面观察。教学机采用平面触点，数量及间距已简化。');
  for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)if(Math.abs(x)>2||Math.abs(y)>2)disc(pads,x*8,y*8,-13,2.5,1.5,gold);
 }else if(id==='ram'){
  span=.105;
  const shield=part(2,'散热马甲','金属片增大散热面积，上沿的开孔让空气通过。');
  box(shield,0,0,12,201,40,4,steel);
  for(let i=-9;i<=9;i++)box(shield,i*10,6,15,4,28,4,gray).rotation.z=-.38;
  box(shield,0,-11,16,97,12,3,ink);text(shield,0,-11,18,67,'OPL   /   16 GB');
  const bar=part(2,'柔光条','将灯珠的光线扩散到内存上沿，不参与存储计算。');box(bar,0,24,12,194,6,6,mint);
  for(const x of [-1,1]){
   const row=part(1,x<0?'左侧 DRAM 颗粒':'右侧 DRAM 颗粒','运行中的数据存储在 DRAM 里，断电后不能保留。');
   for(let i=0;i<4;i++)chip(row,x*(22+21*i),0,0,18,29,'DRAM');
  }
  const spd=part(1,'SPD 参数芯片','存放规格与时序信息，主板启动时读取这些参数。');chip(spd,0,0,0,15,15,'SPD');
  const card=part(0,'基板与防呆缺口','底部缺口偏离中心，与插槽凸起相配合。金手指传输信号并提供电力。');
  box(card,0,3,-9,204,48,2,pcb);box(card,-57,-25,-9,90,9,2,pcb);box(card,47,-25,-9,110,9,2,pcb);
  contacts(card,-100,-25,-7.7,78,2.5,36);
 }else if(id==='ssd'){
  span=.103;
  const sink=part(2,'散热片','把主控与闪存的热量传递给空气。部分 M.2 盘使用主板上的散热片。');
  box(sink,0,0,11,169,48,4,steel);for(let i=-9;i<=9;i++)box(sink,i*8.4,0,16,4.5,40,7,gray).rotation.z=-.21;
  box(sink,4,0,20,102,16,2,ink);text(sink,4,0,21.2,86,'OPL  /  NVMe');
  const pad=part(2,'导热垫','柔性导热垫填补芯片与散热片之间的高度差。');box(pad,0,0,7,155,36,2,0x71b6c4);
  chip(part(1,'主控','处理读写请求、磨损均衡与错误纠正。'),-57,0,0,32,32,'CTRL');
  chip(part(1,'DRAM 缓存','本例用独立缓存加速地址映射。部分型号不带这颗芯片。'),-22,4,0,23,20,'DRAM');
  const banks=part(1,'NAND 闪存','非易失存储介质，断电后仍会保留数据。');for(const x of [15,57])chip(banks,x,0,0,37,32,'NAND');
  const card=part(0,'M.2 电路板','左侧为 M 键接口，另一端的定位孔与固定柱对齐。');
  box(card,0,0,-9,194,53,3,pcb);for(const y of [-20,13])box(card,-99,y,-9,9,y<0?11:27,2,pcb);
  for(let i=0;i<20;i++)if(i<5||i>=8)box(card,-99,i*2.5-23,-7.6,9,1.5,.5,gold);
  const hole=group(card,90,0,-7);disc(hole,0,0,0,5,.6,black);ring(hole,.6,5,1.5,gold);
 }else if(id==='fan'){
  const rotor=part(2,'扇叶与轮毂','弯曲的叶片随转子旋转，推动空气沿轴向流动。');wheel(rotor,0,0,18,72,0x526582);
  const magnet=part(2,'转子磁环','固定在轮毂内侧，随定子磁场的变化而转动。');ring(magnet,7,21,3,alloy);
  const axis=part(1,'轴芯与轴承','轴承支撑转轴，减小旋转阻力。');disc(axis,0,0,0,8,19,alloy);disc(axis,0,0,11,3,11,gold);
  const motor=part(1,'定子线圈','控制电路依次驱动线圈，形成变化的磁场。');
  for(let i=0;i<8;i++){const q=group(motor);q.rotation.z=i*Math.PI/4;box(q,0,14,0,8,11,8,copper);for(let j=0;j<3;j++)box(q,0,11+j*3,0,9,1,9,gold)}
  const control=part(0,'调速电路板','接收 PWM 信号，控制电机电流并反馈转速。');disc(control,0,0,-10,27,3,pcb);chip(control,11,0,-6,9,14);
  const frame=part(0,'外框与支撑臂','四角安装孔把风扇固定到机箱，支撑臂将定子保持在中心。');
  for(let i=0;i<4;i++){const q=group(frame);q.rotation.z=i*Math.PI/2;box(q,0,78,-16,166,10,17,steel);box(q,0,39,-18,5,76,5,gray);disc(q,77,77,-6,4,3,black)}
  ring(frame,-14,74,3,steel);disc(frame,0,0,-17,28,6,ink);
 }else if(id==='board'){
  span=.159;
  const socket=part(1,'处理器插座与压框','插座触点连接处理器，金属压框和压杆保持接触压力。触点数量已简化。');
  box(socket,-13,35,-2,46,46,6,black);box(socket,-13,35,1.5,34,34,1,ink);
  for(let i=-5;i<=5;i++)box(socket,-13,35+i*2.8,2.2,30,.65,.55,gold);
  for(const side of [-1,1]){
   box(socket,-13,35+side*19,3.6,43,5,3,alloy);box(socket,-13+side*19,35,3.6,5,33,3,alloy);
  }
  wire(socket,[[8,57,5],[12,57,5],[12,16,5],[13,10,7],[20,10,7]],1.1,alloy);
  const vrm=part(2,'处理器供电与散热片','多相供电电路把输入电压转换成处理器所需的低电压，鳍片帮助功率元件散热。');
  for(let i=0;i<5;i++){box(vrm,-28+i*8,66,-1,6,6,6,gray);disc(vrm,-42,18+i*9,0,3.2,9,ceramic)}
  box(vrm,-15,77,5,49,10,11,steel);for(let i=0;i<9;i++)box(vrm,-35+i*5,77,12,2,11,5,gray);
  const dimm=part(1,'双通道内存插槽','插槽中间的防呆凸起对应内存条缺口，两端卡扣协助定位。');
  for(let i=0;i<4;i++){
   const x=26+i*8,color=i%2?0x439f9c:steel;
   box(dimm,x,37,0,6,82,10,color);box(dimm,x,37,5,2,75,.8,black);box(dimm,x,31,5.5,3,3,2,color);
   for(const y of [-6,80])box(dimm,x,y,3,5,6,12,ceramic);
  }
  const pcie=part(1,'PCIe 扩展槽','长槽用于显卡等扩展卡，末端的卡扣固定卡边。短槽可连接其他扩展设备。');
  for(const [x,y,w] of [[-14,-20,83],[-41,-38,29],[-14,-65,83]]){
   box(pcie,x,y,-1,w,7,8,y===-20?alloy:steel);box(pcie,x,y,3.3,w-5,2,1,black);
   box(pcie,-44,y,3.5,2,3,1.5,gold);if(w>30)box(pcie,x+w/2,y,4,7,7,5,0x45bca6);
  }
  const m2=part(2,'M.2 接口与散热片','接口承接存储卡的金手指。另一端是固定盘尾的支点，散热片覆盖卡上的发热区域。');
  box(m2,-43,-7,-2,6,16,6,black);disc(m2,11,-7,-1,2.8,8,gold);
  box(m2,-16,-7,8,61,13,5,gray);for(const y of [-11,-7,-3])box(m2,-16,y,11.5,56,1.6,2,steel);
  const hub=part(2,'芯片组与散热器','芯片组扩展 USB、存储和部分 PCIe 通道。具体分配方式随平台而异。');
  chip(hub,43,-44,-2,26,26);box(hub,43,-44,3,33,33,7,steel);
  for(let i=-3;i<=3;i++)box(hub,43+i*4,-44,8,2,25,3,gray).rotation.z=-.14;
  const io=part(1,'后置接口组','后置接口把 USB、网络和音频等信号引到机箱背面。');
  for(let i=0;i<4;i++){const y=3+20*i;box(io,-63,y,4,20,17,18,alloy);
   for(const d of [-3,3])box(io,-73.4,y,4+d,1,12,4,i<2?ink:die);
  }
  const battery=part(1,'纽扣电池','断开外部电源后，电池继续为实时时钟供电。');
  disc(battery,0,-42,-2,11,5,ink);disc(battery,0,-42,2,9.5,3,alloy);
  box(battery,0,-42,3.6,8,1,.3,steel);box(battery,0,-42,3.6,1,8,.3,steel);
  const power=part(1,'主板供电接口','右侧为主板供电，上沿为处理器辅助供电。接口形状和针数用来区分用途。');
  box(power,64,26,1,10,48,12,ink);box(power,-52,81,1,17,10,12,ink);
  for(const d of [-2,2]){
   for(let i=0;i<12;i++)box(power,64+d,4+i*4,7,2.6,2.6,.6,gray);
   for(let i=0;i<4;i++)box(power,-58+i*4,81+d,7,2.6,2.6,.6,gray);
  }
  const board=part(0,'多层电路板','绝缘层隔开内部铜箔，过孔连接不同层的信号与电源线路。金色圆环标出安装孔。');
  box(board,0,0,-7,146,182,4,pcb);
  for(const x of [-66,66])for(const y of [-84,-23,84]){const mount=group(board,x,y,-4.6);ring(mount,0,3,.85,gold);disc(mount,0,0,0,2.3,1,ink)}
  for(let i=0;i<8;i++){box(board,14+i*3,-3,-4.8,.65,92,.3,0x56a799);box(board,-11+i*3,-49+i*1.5,-4.6,50,.65,.4,0x56a799)}
  text(board,-35,-79,-4.4,48,'OPL  /  ATX');
 }else if(id==='hdd'){
  span=.143;
  const cover=part(2,'顶盖与密封边','本图在顶盖上开了观察窗，实物需要洁净的内部环境。请保持真实硬盘封闭。');
  const outline=new T.Shape();outline.moveTo(-92,-58);outline.lineTo(92,-58);outline.lineTo(92,58);outline.lineTo(-92,58);outline.closePath();
  const opening=new T.Path();opening.absarc(-32,0,50,0,Math.PI*2,false);outline.holes.push(opening);
  mesh(cover,new T.ExtrudeGeometry(outline,{depth:3,bevelEnabled:false,curveSegments:32}),gray,0,0,18);
  ring(group(cover,-32,0,21),0,52,1.4,alloy);box(cover,57,13,21.7,50,46,1,steel);text(cover,57,20,22.4,41,'OPL  /  HDD');
  for(let i=0;i<9;i++)box(cover,43+3*i,4,22.4,i%3===1?2:1,9,.5,ceramic);
  for(const x of [-86,0,86])for(const y of [-53,53])disc(cover,x,y,21,2.8,2,black);
  const platters=part(1,'磁性盘片','盘片表面用磁性材料记录数据。同心圆仅示意不同半径的磁道。');
  const polish=new T.MeshStandardMaterial({color:0xbacdde,metalness:.75,roughness:.23});
  for(const z of [-4,3]){const p=group(platters,-32,0,z);disc(p,0,0,0,52,1.7,polish);
   for(const r of [19,26,34,42,48])ring(p,1,r,.26,0x758ca4);
  }
  const motor=part(1,'主轴电机','电机带动整组盘片绕同一轴心转动，顶部压环把盘片固定在主轴上。');
  disc(motor,-32,0,-2,12,19,steel);disc(motor,-32,0,8,15,3,alloy);disc(motor,-32,0,10,6,2,gray);
  for(let i=0;i<6;i++)disc(motor,-32+11*Math.cos(i*Math.PI/3),11*Math.sin(i*Math.PI/3),10,1.4,1.2,black);
  const arms=part(1,'磁头与摆臂','摆臂绕枢轴转动，把读写磁头定位到所需磁道上。头盘间距已放大。');
  disc(arms,44,-13,0,10,22,steel);disc(arms,44,-13,12,7,3,alloy);
  for(const z of [-.5,7]){
   const arm=group(arms,44,-13,z);arm.rotation.z=-.54;
   for(const side of [-1,1])box(arm,-22,side*4,0,48,3,2,alloy).rotation.z=side*.12;
   box(arm,-49,0,0,14,5,1.6,copper);box(arm,-56,0,-1.1,4,5,1.2,black);
  }
  const coil=part(1,'音圈与磁铁','线圈电流与磁场相互作用，驱动摆臂快速寻道。');
  box(coil,66,-26,-2,37,33,6,steel).rotation.z=-.54;
  for(let i=0;i<3;i++)wire(coil,[[45,-13,5],[68,-43+i*3,5],[82-i*3,-19,5],[45,-13,5]],1.05,copper);
  const flex=part(1,'柔性排线与前置放大器','柔性线路在摆臂运动时保持连接，前置放大器处理微弱的读写信号。');
  chip(flex,54,35,-3,22,13);for(let i=-2;i<=2;i++)wire(flex,[[50+i,-7,2],[43+i,12,11],[52+i,25,6],[54+i,30,-1]],.72,0xe6ab52);
  const tray=part(0,'硬盘基座','基座支撑主轴与摆臂枢轴，保持二者的相对位置。');
  box(tray,0,0,-14,184,116,6,ink);for(const y of [-56,56])box(tray,0,y,1,184,4,31,steel);
  for(const x of [-90,90])box(tray,x,0,1,4,108,31,steel);disc(tray,-32,0,-10,18,3,gray);
  const logic=part(0,'控制板与 SATA 接口','旋转到背面看控制芯片与缓存。两组金色触点分别用于电源与数据传输。');
  box(logic,34,0,-20,111,106,2,pcb);for(const x of [18,56])box(logic,x,14,-23,26,26,4,black);
  for(const [y,n] of [[-32,7],[4,15]]){box(logic,92,y,-22,15,n*2.4+3,8,black);for(let i=0;i<n;i++)box(logic,99,y+(i-(n-1)*.5)*2.4,-22,2,1.1,4,gold)}
 }else if(id==='air'){
  span=.158;
  const rotor=part(2,'散热风扇','风扇推动空气穿过平行鳍片，减小鳍片表面的热量堆积。');
  wheel(rotor,0,12,40,55,0x527491);ring(group(rotor,0,12,43),0,56,1.5,mint);
  for(const d of [-1,1]){box(rotor,0,12+59*d,40,124,6,16,ink);box(rotor,59*d,12,40,6,112,16,ink)}
  for(const x of [-56,56])for(const y of [-44,68])disc(rotor,x,y,47,4,3,gray);
  const clips=part(2,'风扇钢丝扣','两侧钢丝扣利用弹性把风扇扣在鳍片组上。');
  for(const side of [-1,1])wire(clips,[[56*side,68,49],[65*side,65,39],[65*side,44,7],[68*side,12,5],[65*side,-21,7],[65*side,-42,39],[56*side,-44,49]],1.45,alloy);
  const cap=part(1,'塔顶装饰盖','顶盖收拢鳍片上缘，可看到穿出塔顶的热管端部。');
  box(cap,0,75,0,124,6,58,steel);box(cap,0,78.4,0,106,1,3,mint);
  const fins=part(1,'铝制鳍片组','大量薄片扩大与空气接触的面积，间隔形成气流通道。');
  for(let i=0;i<25;i++)box(fins,0,-41+i*4.6,0,120,1.6,54,i%5?alloy:gray);
  const pipes=part(1,'四根 U 形热管','热管内的工质在底部吸热蒸发、在较冷的鳍片区域凝结，使热量转移到塔身。');
  for(let i=0;i<4;i++){const z=i*11-16.5,x=32+5*i;
   wire(pipes,[[-x,82,z],[-x,8,z],[-x,-40,z],[-x+6,-57,z],[-18,-65,z],[18,-65,z],[x-6,-57,z],[x,-40,z],[x,8,z],[x,82,z]],3.4,copper);
  }
  const foot=part(0,'导热底座','底座贴合处理器顶盖，把热量传给热管的蒸发端。');
  box(foot,0,-71,0,52,7,47,copper);box(foot,0,-75,0,49,1,44,alloy);
  const bracket=part(0,'压梁与弹簧螺丝','压梁将安装力分布到底座，弹簧帮助保持接触压力。');
  box(bracket,0,-58,0,105,6,14,steel);
  for(const x of [-47,47]){const pillar=group(bracket,x,-58,0);pillar.rotation.x=Math.PI/2;
   disc(pillar,0,0,1,2.7,30,alloy);disc(pillar,0,0,-14,6,4,gray);for(let i=0;i<5;i++)ring(pillar,-4-i*2,4.5,.8,ceramic);
  }
 }else throw Error('Unknown section: '+id);
 return {base,stages,items,span};
}
