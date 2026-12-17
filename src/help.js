/* Bilingual help for the shared dialog. Load once, then call openOpenPCHelp('zh' | 'en'). */
(function () {
  'use strict';

  const escapeHTML = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll(String.fromCharCode(34), '&quot;');
  const paragraph = text => '<p>' + escapeHTML(text) + '</p>';
  const list = (items, ordered = false) => {
    const tag = ordered ? 'ol' : 'ul';
    return '<' + tag + '>' + items.map(text => '<li>' + escapeHTML(text) + '</li>').join('') + '</' + tag + '>';
  };
  const note = text => '<div class="oplHelpNote">' + paragraph(text) + '</div>';
  const subheading = text => '<h4>' + escapeHTML(text) + '</h4>';
  const table = (headers, rows, caption) => '<div class="oplHelpTable" tabindex="0" role="region" aria-label="' + escapeHTML(caption) + '"><table><caption>' + escapeHTML(caption) + '</caption><thead><tr>' + headers.map(text => '<th scope="col">' + escapeHTML(text) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map((text, index) => '<' + (index ? 'td' : 'th scope="row"') + '>' + escapeHTML(text) + '</' + (index ? 'td' : 'th') + '>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const section = (id, title, ...blocks) => ({ id, title, html: blocks.join('') });
  const sessions = new WeakMap();

  // Resolve screenshots relative to the entry page for local and hosted use.
  function figure(file, alt, caption, lang) {
    const url = new URL('docs/' + file, document.baseURI || window.location.href).href;
    const open = lang === 'en' ? 'Open full-size screenshot' : '查看原图';
    const missing = lang === 'en' ? 'This screenshot could not be loaded. The written instructions remain available.' : '暂时无法载入截图，可继续阅读本节的完整文字说明。';
    return '<figure><a class="oplHelpImageLink" href="' + escapeHTML(url) + '" target="_blank" rel="noopener" aria-label="' + escapeHTML(open + ' · ' + alt) + '"><img src="' + escapeHTML(url) + '" alt="' + escapeHTML(alt) + '" loading="lazy" decoding="async"></a><p class="oplHelpImageError" hidden>' + escapeHTML(missing) + '</p><figcaption>' + escapeHTML(caption) + ' <a href="' + escapeHTML(url) + '" target="_blank" rel="noopener">' + escapeHTML(open) + '</a></figcaption></figure>';
  }

  function chineseSections() {
    const image = (file, alt, caption) => figure(file, alt, caption, 'zh');
    return [
      section('start', '第一次使用',
        paragraph('OpenPC Lab 是一台可旋转、拆装、检修和观察内部结构的虚拟电脑。可以先认识整机，再跟随课程完成拆卸与复装，最后通过试机确认装配结果。'),
        paragraph('在右上角选择中文或 English。点击「新手教程」跟着高亮区域动手练习。教程中的 × 会收起面板并保留当前模块和步骤，点「继续教程」会重新展开。可拖动顶部把手移动面板，避免遮挡实操区域。需要完整退出时，请使用单独的退出教程按钮返回原练习。'),
        list(['选择「整机观察」，拖动机箱认识主板、显卡、水冷、内存与电源的位置。','进入「引导教学」，保留默认显卡课程，按右侧当前步骤操作。','需要学习手势时点「动手操作」，希望先了解顺序时用「快速完成」。','拆卸结束后按提示复装。托盘零件放回安装位后，还需在特写中完成安装手势。','完成后点「模拟试机」。通过验证后，再尝试整机课、自由试错或维修工单。'], true),
        note('所有功耗、电压、温度、健康度和故障都是教学模拟。真实拆装前请关机断电并遵循设备手册。请勿照着虚拟剖面拆开真实电源、硬盘、芯片封装或密封水冷。')),
      section('overview', '整机观察与模块入口',
        paragraph('「整机观察」展示完整主机，适合熟悉外形和零件分布。拖动空白处或主机旋转，用滚轮或双指捏合缩放，双击画面回到初始视角。此处展示完整外观，练习中的拆装状态会在回到相应工作台后继续。'),
        table(['入口','适合做什么'], [['引导教学','按照当前步骤学习部件课程或整机拆装。'],['自由试错','自行选择顺序，观察约束与试机结果。'],['故障维修','按入门、进阶、挑战工单收集证据并修复。'],['运行实验','调整 15 项参数，观察功耗、风量、温度和虚拟损伤。'],['结构剖面','分层观察 10 种内部结构，选择、取下和还原元件。'],['外观定制','调整机箱造型、配色、玻璃和灯光。']], '按目标选择模块'),
        paragraph('宽屏入口在左侧栏。窄屏可用顶部「模块」按钮展开导航，操作面板可能排在主机下方，需要向下滚动。'),
        image('images/overview/pc-overview.png', '整机和左侧模块入口，截图为英文界面', '左侧导航切换体验，右侧面板随模块变化。本文配图使用英文演示界面。')),
      section('guided', '引导教学',
        paragraph('在课程下拉框中选择显卡、内存等部件课程，或「整机拆至骨架 → 复装」。右侧会显示当前动作、说明和进度。请先完成当前步骤，再进入下一步。'),
        list(['点「提示」了解当前动作和手势。','点「动手操作」进入特写，或点击当前部件和取景框。','「快速完成」可执行当前允许的动作。托盘复装仍按界面要求定位并手动安装。','先解除连接、卡扣与固定件，再取出主体。遇到受阻提示时处理提示所指的部件。','整机课先拆至骨架，再按提示复装，包含需要恢复的课程外部件和面板。','装回所有要求的部件后点「模拟试机」。通电成功且已完成本课拆装并恢复初始配置，才算课程完成。']),
        paragraph('「撤销」退回上一次可撤销状态。「重置」重做当前练习。切换课程后，各课程保留各自进度。'),
        image('images/assembly/guided-gpu-lesson.png', '引导教学工作台，右侧为当前动作与课程提示', '先读右侧当前步骤，再点主机或「动手操作」。')),
      section('free', '自由试错',
        paragraph('自由试错没有固定拆装顺序，可切换部件分类，用文字动作或主机特写操作。机械约束仍然生效，例如连接线没有拔下、螺丝没有松开或面板挡路时，部件不会直接移出。'),
        list(['用「可操作项」查看当前装配状态下允许的动作。','按需使用「打开检修面板」接近内部部件，复装时按托盘和特写提示装回。','点「模拟试机」观察当前配置。一次只显示首先遇到的问题，处理后再次试机。','「观察记录」收集拆装、试机与运行实验的记录，也可以补记自己的发现。','想从初始状态重做本次试验时点「重置」。维修难度、随机工单与评分在「故障维修」中。']),
        image('images/assembly/free-exploration-cpu.png', '自由试错中的部件分类、操作列表与零件托盘', '自由试错允许自主探索，受阻提示会说明尚未满足的条件。')),
      section('repair', '故障维修的三个难度',
        paragraph('先选难度和工单。建议先试机或检查，再记录证据与假设，然后动手修复。工单可以同时包含多个异常，修好一个问题后可能才会显示下一个。'),
        table(['难度','操作方式','交互点'], [['入门','保留右侧部件选择、检查列表和诊断仪器，适合学习排查方法。','可以开关。'],['进阶','隐藏右侧部件选择和检查列表。直接在机箱上点选部件取证。','可以开关。'],['挑战','隐藏右侧部件选择和检查列表，靠观察、旋转和点选定位问题。','强制隐藏，开关也隐藏。']], '按难度逐步减少辅助'),
        paragraph('进阶和挑战中，先点选主机部件，再打开「现场记录与假设」。可疑部件从已经检查过的对象中选择。先引用证据并写下假设，再执行修复，更有利于形成有效的推理记录。'),
        list(['「换工单」切换当前难度的固定工单，各题进度分别保存。','「随机检修」可以指定难度和题目编号。相同难度与编号可重做同一道题，开始新随机题会替换随机题进度。','维修完成后再次「模拟试机」验证，通过后可打开「维修复盘」查看分数、证据支持与历史对比。','提示、受阻与多余操作会影响评分。没有 WebGL 2 时，建议使用仍可用的文字操作和入门练习。']),
        image('images/diagnostics/repair-challenge-no-display.png', '挑战难度维修工单和现场记录入口', '在主机上收集现场证据，再到记录窗口提出假设。')),
      section('gestures', '旋转、俯仰、缩放与特写',
        table(['场景','鼠标或触屏操作'], [['整机画面','拖动旋转，滚轮或双指捏合缩放。装配台可用 ＋、− 和复位视角按钮。'],['部件特写','从实心点沿标记拖到空心圈，到位后松开确认。卡扣沿短箭头移动。'],['螺丝特写','沿圆环逆时针拧松，顺时针拧紧，可以分次转动。'],['结构剖面','向右拖动时水平角减小，向下拖动时从上方看，向上拖动时看底部，斜向拖动同时改变两角。'],['取消特写','按 Esc 或使用特写中的退出按钮。尚未完成的安装不会提交。']], '常用手势'),
        paragraph('「交互点」控制主机上的辅助标记。关掉后仍可点选主机。教学只提示当前步骤，其他允许显示点位的模式根据实际装配状态筛选。挑战中不显示点位、定位环或对齐提示，离开挑战后恢复原有偏好。'),
        note('看不到目标时，先缩小、旋转或复位视角，再检查遮挡面板与连接。反复拖动仍受阻时，阅读右侧提示，先完成前置动作。')),
      section('tray', '零件托盘与手动复装',
        paragraph('拆下的可存放零件会进入主机下方的托盘，卡片显示名称和模型。鼠标在卡片上横向移动可改变预览角度，键盘聚焦卡片后可按左右方向键。系统开启减少动态效果时，鼠标悬停不会触发模型旋转。'),
        list(['单击托盘卡片，先找到对应安装位。看不到时先缩小主机或复位视角。','按住卡片拖回机箱。显示辅助标记时，对准定位环，看到「已对齐」再松手。触屏可横向滑动浏览托盘，向上拖动拿取零件。','松手后进入特写。螺丝沿圆环顺时针拧紧，其他零件沿虚线从实心点推至空心圈。','到位并松手确认后，零件离开托盘，增加一步可撤销操作。','拖偏、按 Esc、退出特写或中断触摸时，未完成的零件仍留在托盘。处理安装路径受阻的原因后重试。'], true),
        paragraph('也可以直接点空螺丝孔进入旋拧特写。教学只能装回当前步骤指定的零件。结构剖面中的托盘用于观察内部元件，与整机拆装托盘独立。'),
        image('images/assembly/removed-parts-tray.png', '已拆下的零件以名称和三维预览显示在托盘中', '先拖到安装位，再完成特写手势，才会提交复装。')),
      section('experiment', '运行实验与 15 项参数',
        paragraph('运行实验使用当前练习的装配状态。先确认电源、连接和散热条件，再点「开始实验」。青线表示 CPU 温度，紫线表示 GPU 温度，读数还显示输入功率和有效风量。蓝色箭头示意进风，橙色示意排热。'),
        table(['分组','参数','范围与默认值','观察重点'], [
          ['负载与环境','CPU 负载','0–100%，默认 50%','提高后增加处理器发热。'],
          ['负载与环境','GPU 负载','0–100%，默认 50%','提高后增加显卡发热。默认跟随 CPU，单独拖动后解除联动。'],
          ['负载与环境','机箱风扇','0–100%，默认 64%','机箱风扇的转速比例，与风扇上限一起影响实际转速。'],
          ['负载与环境','室温','15–40 °C，默认 24 °C','比较不同环境温度下的散热效果。'],
          ['功率与供电','CPU 满载功耗','40–180 W，默认 120 W','设定处理器满载时的功率水平。'],
          ['功率与供电','GPU 满载功耗','60–320 W，默认 220 W','设定显卡满载时的功率水平。'],
          ['功率与供电','辅助功耗','15–85 W，默认 31 W','观察其他部件负载对总功耗的影响。'],
          ['功率与供电','电源效率','75–98%，默认 91%','输出需求相同时，效率较低会增加输入功率。'],
          ['芯片散热','水泵转速','0–100%，默认 80%','检查水冷循环对处理器散热的影响。'],
          ['芯片散热','冷排风扇','0–100%，默认 70%','检查冷排换热能力。'],
          ['芯片散热','显卡风扇','0–100%，默认 65%','检查显卡散热能力。'],
          ['芯片散热','导热接触率','25–100%，默认 100%','模拟接触效果下降带来的温升。'],
          ['机箱风道','风扇转速上限','800–3200 RPM，默认 1820 RPM','决定机箱风扇在给定比例下的转速。'],
          ['机箱风道','滤网堵塞','0–90%，默认 0%','堵塞越多，有效风量越小。'],
          ['机箱风道','热风回流','0–75%，默认 0%','回流减少用于换热的新鲜空气。']
        ], '四组可调参数'),
        list(['先固定其他条件，只改变一个参数。例如保持负载不变，增加滤网堵塞，对比风量和温度。','勾选「GPU 跟随 CPU 负载」恢复联动。','「暂停实验」停止采样，可继续实验。切换模块也会停止正在运行的实验。','「清空曲线」清掉图表与读数，不消除余温或损伤。','「恢复默认」只恢复 15 项参数和负载联动，已有曲线、余温与虚拟损伤仍保留。']),
        note('过热可能触发保护停机或累积虚拟损伤。先修复散热条件，再到诊断台冷却，必要时虚拟换件。参数和时间用于教学估算。'),
        image('images/experiments/airflow-experiment.png', '运行实验的读数、温度曲线与四组参数', '展开各参数分组，逐次调整并观察变化。')),
      section('sections', '10 种结构剖面',
        paragraph('进入「结构剖面」后，用上方标签切换对象。选择画面中的元件或列表项目，阅读用途说明。可以取下、装回、单独查看所选元件，并在独立观察托盘中还原取下的元件。'),
        table(['剖面','建议观察的内容'], [['电源','输入、转换、输出与散热路径。真实电源可能残留危险电压，请保持封闭。'],['水冷','冷头、水泵、冷排与冷却循环，分辨去程和回程。'],['显卡','图形核心、显存、电路板、热管与散热鳍片。'],['CPU','金属顶盖、内部导热层、计算裸片、封装基板与触点。'],['内存','DRAM 颗粒、SPD 芯片、金手指与防呆缺口。'],['SSD','主控、DRAM 缓存、NAND 闪存和 M.2 接口。'],['风扇','扇叶、磁环、轴承、定子线圈和调速电路。'],['主板','CPU 插座、内存槽、PCIe、M.2、供电与后置接口。'],['机械硬盘','盘片、主轴电机、磁头摆臂、音圈与背面控制板。真实机械硬盘请保持封闭。'],['塔式风冷','底座、热管、鳍片与风扇之间的传热路径。']], '十种观察对象'),
        paragraph('「分层距离」拉开或合拢结构层。画面可连续水平环绕，俯仰角范围为 −85° 至 85°，也可以用两个角度滑块微调。滚轮、双指捏合或画面右下角的 ＋、− 可在 60% 至 300% 范围缩放。'),
        table(['操作','结果'], [['点击倍率','只恢复 100% 缩放，保留角度、分层和元件状态。'],['点击「复位」','恢复当前剖面的初始视角、分层、缩放与全部元件。'],['切换剖面再返回','本次页面中分别保留各剖面的视角、分层、缩放和元件状态。']], '剖面中的复位与保留'),
        note('剖面的分组和比例经过教学简化，取下元件不会改变整机课程、维修工单或主机托盘。请勿据此拆开真实密封部件。'),
        image('images/cutaways/air-cooler-cutaway-controls.png', '塔式风冷剖面的分层元件、视角和说明面板', '点选一个元件查看用途，再用分层和旋转理解连接关系。')),
      section('boot', '启动过程、速度与倒放',
        paragraph('「模拟试机」用于验证当前装配。「查看启动过程」打开可回看的采样窗口，打开后停在 0.000 s，需手动点「开始启动」。查看采样不会修改原工单或试机记录。'),
        list(['待机时可以选择回放速度，并调整线路等效电阻。范围为 5–70 mΩ，基准为 9 mΩ。','点「开始启动」后，观察阶段、电压、功耗与 CPU/GPU 温度。每 25 ms 采样一次。','拖动时间轴会暂停并定位。可以先定位到某一时刻，再观察相邻阶段的变化。','正放和倒放都支持 0.5×、1×、1.25×、1.5×、2×。例如定位到 6.500 s，再用 0.5× 倒放观察之前的状态。','点「倒放」从当前位置向前回看，点「正放」切回顺序播放。到第一帧或最后一帧会停止。最后一帧也可以直接倒放。','「重播」或「从头正放」从首帧正放，保留当前速度。关闭后重新打开会回到待机。'], true),
        paragraph('调整线路电阻会重算本次对比曲线。如果新的采样更短，时间轴会限制在新范围内。改变播放方向不会撤销拆装、维修、温度或损伤状态。'),
        image('images/experiments/startup-sequence-playback.png', '启动过程的时间轴、阶段读数与线路电阻', '先开始启动，再通过时间轴、速度和方向定位观察。')),
      section('diagnostics', '诊断操作、冷却与换件',
        paragraph('从右侧「诊断台 · 证据与假设」、自由试错的「观察记录」或进阶/挑战的「现场记录与假设」进入。先收集可验证的信息，再依据证据提出假设。'),
        table(['工具或操作','用途'], [['自检读码器','观察启动自检阶段与首先遇到的异常。'],['电源表','检查供电相关读数。'],['温度探头','查看 CPU、GPU 与箱内温度。'],['内存检测','检查内存相关装配与检测结果。'],['风扇检测','检查风扇安装、连接和运行条件。'],['检查单件','读取所选部件的状态与健康度。进阶和挑战通过主机点选取证。'],['记录观察','补记自己的发现，保存在本次练习记录中。'],['记录假设','选择引用证据和可疑部件，补充判断理由。']], '诊断台里的常用操作'),
        subheading('过热后如何恢复'),
        list(['先在装配台恢复冷头、水泵供电、硅脂或其他缺失连接。','「模拟冷却 90 秒」立即快进断电冷却时间，降低温度并解除过热锁定。无需实际等待，已有损伤仍保留。冷头、泵供电和硅脂需先就位。','若健康度已下降，选择在位的受损部件后用「虚拟换件」恢复 100% 健康度。进阶和挑战使用最近在主机上点选的对象。','换件保留当前温度、过热锁定和接线固定状态。因此可能仍需冷却或完成实际装配动作。','再点「模拟试机」验证。一次排除首先报告的问题，继续检查后续异常。'], true),
        paragraph('按钮不可用时，看旁边的条件说明。自由试错保留观察和冷却功能，完整仪器与维修推理功能按模式显示。')),
      section('storage', '存档、导入导出与清空',
        paragraph('练习会自动保存到当前浏览器和当前访问位置。课程、自由试错与各维修题分别保留进度。更换浏览器、设备或打开位置时，建议使用 JSON 备份迁移。「存档 !」表示自动保存不可用，请及时手动导出。'),
        list(['打开右上角「存档」，点「导出 JSON」下载当前备份。','「导入存档」选择兼容的 JSON 文件，文件须不超过 5 MB。确认替换后，备份中的练习会替换当前练习存档。','只想重做当前练习，用工作台「重置」。','要删除全部练习，点「清空本地存档…」。确认区域默认选中「保留存档」，关闭窗口或保留都不会删除。','只有点「确认清空」才会停止实验，并删除本浏览器中的课程、自由试错、工单、撤销、余温、虚拟损伤和维修历史复盘。','清空后回到显卡课程，交互点偏好恢复默认，新操作仍会自动保存。外观配色和已经导出的 JSON 文件会保留。'], true),
        note('清空无法撤销，导入确认会替换现有练习。需要保留时先导出备份。清空后仍可导入此前导出的兼容文件恢复。')),
      section('appearance', '外观与灯光',
        paragraph('打开「外观定制」，可先选 12 组主题预设，再调整 6 种机箱造型、背景、机箱涂装、显卡外壳、支架、主灯色和辅灯色。'),
        list(['机箱造型包括海景房、风道塔、木纹塔、涡轮塔、折面塔和远行箱。','灯光支持常亮、呼吸、双色渐变、流光与关闭。亮度范围为 0–100%，玻璃浓度为 0–65%。','变化速度有 5 档，对应每轮 8、6、4、3、2 秒。静态或关闭模式不需要速度设置。','系统开启减少动态效果时，动画灯光保持静态，速度控件可能不可用。','外观会单独保存到本机。「恢复默认」恢复外观默认设置，「完成」回到整机观察。']),
        note('外观造型和灯光不会改变教学尺寸、安装位置或运行实验的散热参数。清空练习存档会保留外观。')),
      section('troubleshooting', '遇到问题时',
        table(['现象','可以尝试的操作'], [['部件拖不动或拆不下','阅读受阻提示，检查连接、卡扣、螺丝与遮挡面板。教学还需确认它是当前步骤。'],['托盘零件没有装上','单击卡片定位后重新拖动，松手进入特写，再完成安装手势。'],['看不到交互点','检查画面下方开关。挑战模式会强制隐藏，点选主机仍可操作。'],['试机修好一个问题又报另一个','试机按顺序显示首先遇到的异常。继续检查并再次验证。'],['恢复默认后仍然过热或损坏','实验恢复默认只改参数。修复散热、模拟冷却并按需虚拟换件。'],['三维画面不可用','确认浏览器启用 WebGL 2 和硬件加速。可用时先使用文字操作或入门模式。'],['窄屏找不到面板或入口','用顶部「模块」展开导航，再向下滚动查看操作面板和托盘。'],['截图和当前按钮不完全一致','配图使用英文演示界面。以所选语言下的操作说明和当前界面为准。']], '常见问题'))
    ];
  }

  function englishSections() {
    const image = (file, alt, caption) => figure(file, alt, caption, 'en');
    return [
      section('start', 'Your first session',
        paragraph('OpenPC Lab is a virtual computer that you can rotate, disassemble, repair and inspect inside. Start by identifying its parts, follow a lesson through removal and reassembly, then run a simulated power-on check.'),
        paragraph('Choose 中文 or English at the top right. Select Tour to try the highlighted controls. In the tutorial, X collapses the panel while keeping the current module and step. Continue expands it again. Drag the top handle to move the panel so it does not cover the hands-on area. Use the separate Exit tour button when you want to return to the original exercise.'),
        list(['Open Whole-PC view to locate the motherboard, graphics card, liquid cooler, memory and power supply.','Choose Guided learning and try the default graphics-card lesson. Follow the current step in the side panel.','Use Hands-on operation to learn a gesture, or Quick complete to understand the sequence first.','After removal, follow the reassembly steps. A tray part still needs its installation gesture after you place it at the correct seat.','Finish with Simulate power-on. After passing, try the full-PC lesson, Free exploration or a repair ticket.'], true),
        note('Power, voltage, temperature, health and faults are teaching simulations. For real hardware, shut down, disconnect power and follow the equipment manual. Keep real power supplies, hard drives, chip packages and sealed liquid coolers closed.')),
      section('overview', 'Whole-PC view and navigation',
        paragraph('Whole-PC view shows the complete machine so that you can learn its shape and component locations. Drag the background or machine to orbit, use the wheel or a two-finger pinch to zoom, and double-click the view to reset the camera. This view presents the complete exterior. Return to a workshop to continue its saved assembly state.'),
        table(['Module','What you can do'], [['Guided learning','Follow a component lesson or a full-PC disassembly and reassembly.'],['Free exploration','Choose your own order and learn from constraints and power-on results.'],['Fault repair','Collect evidence and fix beginner, intermediate or challenge tickets.'],['Runtime experiment','Adjust 15 parameters and observe power, airflow, temperature and virtual damage.'],['Structural sections','Explore 10 internal assemblies, select parts and remove or restore them.'],['Appearance','Customize the case, colors, glass and lighting.']], 'Choose a module for your goal'),
        paragraph('The navigation rail is on the left on wide screens. On a narrow screen, use the Modules button at the top. The controls and tray may appear below the machine, so scroll down to reach them.'),
        image('images/overview/pc-overview.png', 'PC Overview with the complete machine and module rail', 'Orbit the machine, choose a module, and scroll to controls below the work area.')),
      section('guided', 'Guided learning',
        paragraph('Use the lesson selector to choose a component, such as the graphics card or memory, or the full-PC lesson that removes the machine to its frame and then rebuilds it. The side panel shows the current action, instructions and progress. Complete that step before moving on.'),
        list(['Hint explains the current action and gesture.','Hands-on operation opens a close-up. You can also select the current component or its focus control.','Quick complete performs the current permitted action. Tray reassembly still follows the positioning and manual installation steps shown by the interface.','Disconnect cables and release latches and fasteners before moving the main part. Follow any message explaining an obstruction.','The full-PC lesson removes the machine to its frame, then guides reassembly, including other parts and panels that still need to be restored.','Select Simulate power-on at the end. A lesson passes when the power-on check succeeds and the required removal and reassembly have restored the original configuration.']),
        paragraph('Undo returns to the previous undoable state. Reset restarts the current exercise. Each lesson retains its own progress when you switch lessons.'),
        image('images/assembly/guided-gpu-lesson.png', 'Guided Tutorial with the current graphics-card lesson step', 'Read the current step, then open the manual close-up.')),
      section('free', 'Free exploration',
        paragraph('Free exploration lets you choose the order. Select a component category, then use a text action or a close-up on the machine. Mechanical constraints still apply. A connected cable, locked latch, fastener or blocking panel can prevent removal.'),
        list(['Available actions lists the operations allowed by the current assembly state.','Open service panels when you need access. Follow the tray and close-up instructions to reinstall them later.','Simulate power-on checks the current configuration. It reports the first issue encountered, so check again after each correction.','Observation record collects assembly, power-on and runtime events, and lets you add your own observations.','Reset returns this exercise to its starting state. Repair difficulty levels, random tickets and scoring are in Fault repair.']),
        image('images/assembly/free-exploration-cpu.png', 'Free Exploration with processor actions and interaction points', 'Choose an available action, follow constraints, and verify the result.')),
      section('repair', 'Three repair difficulty levels',
        paragraph('Choose a difficulty and a ticket. Begin with a power-on check or an inspection, collect evidence, record a hypothesis, then make a repair. A ticket can contain several faults, and the next issue may appear only after the first is fixed.'),
        table(['Level','How you work','Interaction markers'], [['Beginner','Component selection, inspection lists and diagnostic instruments remain available.','Can be switched on or off.'],['Intermediate','The side-panel component selector and inspection list are hidden. Select parts on the machine to gather evidence.','Can be switched on or off.'],['Challenge','The side-panel component selector and inspection list are hidden. Locate issues by observing, orbiting and selecting parts.','Forced off. The toggle is hidden too.']], 'Assistance available at each level'),
        paragraph('In intermediate and challenge tickets, select components on the machine before opening Field record and hypotheses. Suspect choices come from objects you have inspected. Cite evidence and record your hypothesis before repairing to build a supported reasoning record.'),
        list(['Next ticket switches among fixed tickets at the current level. Each retains its own progress.','Random repair lets you choose a difficulty and problem number. The same pair recreates the same problem. Starting a new random ticket replaces the random-ticket progress.','Run Simulate power-on after repairing. Once verification passes, Repair review shows the score, supported evidence and comparisons with archived attempts.','Hints, blocked attempts and unnecessary actions affect scoring. If WebGL 2 is unavailable, use available text actions and beginner practice.']),
        image('images/diagnostics/repair-challenge-no-display.png', 'Challenge repair ticket with incomplete drive installation', 'Collect evidence on the machine, cite it, then record a supported hypothesis.')),
      section('gestures', 'Orbit, tilt, zoom and close-ups',
        table(['Where','Mouse or touch action'], [['Whole machine','Drag to orbit and use the wheel or a two-finger pinch to zoom. The workshop also has plus, minus and camera-reset controls.'],['Component close-up','Drag from the solid point along the marked path to the hollow circle, then release to confirm. Move latches along the short arrow.'],['Screw close-up','Turn counterclockwise to loosen and clockwise to tighten. You can turn in several strokes.'],['Structural section','Dragging right decreases the horizontal angle. Drag down to look from above, up to look underneath, or diagonally to change both angles.'],['Cancel a close-up','Press Esc or use the close-up exit button. An unfinished installation is not committed.']], 'Common gestures'),
        paragraph('Interaction markers controls the helper points on the machine. Turning it off leaves model selection available. Guided learning marks the current step. Other supported modes filter points using the actual assembly state. Challenge hides points, seat rings and alignment feedback. Your previous marker preference returns when you leave challenge.'),
        note('If a target is out of view, zoom out, rotate or reset the camera. Check panels and connections that might block access. Read the current message before repeating a blocked gesture.')),
      section('tray', 'The parts tray and manual reassembly',
        paragraph('Stored parts appear in the tray below the machine with their names and 3D previews. Move the pointer sideways over a card to change the preview angle, or focus the card and press the left or right arrow key. Pointer-driven preview rotation is disabled when the system prefers reduced motion.'),
        list(['Click a tray card to locate its installation seat. Zoom out or reset the view if necessary.','Hold the card and drag it to the machine. With helpers visible, line up with the seat ring and release when alignment is confirmed. On touchscreens, swipe sideways to browse the tray and drag upward to pick up a part.','Releasing at the seat opens a close-up. Tighten a screw clockwise around its ring. For other parts, follow the dotted path from the solid point to the hollow circle.','Reach the end and release to confirm. The part leaves the tray and one undoable operation is added.','A missed drop, Esc, leaving the close-up or an interrupted touch keeps an unfinished part in the tray. Resolve any access or assembly obstruction and try again.'], true),
        paragraph('You can also select an empty screw hole to open the tightening close-up. Guided lessons allow only the part required by the current step. Structural sections use a separate observation tray that does not alter the whole-PC workshop.'),
        image('images/assembly/removed-parts-tray.png', 'Parts tray with named 3D previews of removed components', 'Place the tray part at its seat, then finish the close-up gesture to commit reassembly.')),
      section('experiment', 'Runtime experiments and 15 parameters',
        paragraph('Runtime experiments use the current exercise assembly. Check power, connections and cooling, then select Start experiment. The mint line shows CPU temperature and the purple line shows GPU temperature. Readouts also show input power and effective airflow. Blue arrows indicate intake and orange arrows indicate exhaust.'),
        table(['Group','Parameter','Range and default','What to observe'], [
          ['Load and environment','CPU load','0–100%, default 50%','Higher load increases processor heat.'],
          ['Load and environment','GPU load','0–100%, default 50%','Higher load increases graphics heat. Initially follows CPU load. Adjusting it separately breaks the link.'],
          ['Load and environment','Case fans','0–100%, default 64%','The speed percentage works together with the fan-speed ceiling.'],
          ['Load and environment','Room temperature','15–40 °C, default 24 °C','Compare cooling at different ambient temperatures.'],
          ['Power and supply','CPU full-load power','40–180 W, default 120 W','Sets the processor full-load power level.'],
          ['Power and supply','GPU full-load power','60–320 W, default 220 W','Sets the graphics-card full-load power level.'],
          ['Power and supply','Auxiliary power','15–85 W, default 31 W','See how other component loads affect total power.'],
          ['Power and supply','PSU efficiency','75–98%, default 91%','Lower efficiency increases input power for the same output demand.'],
          ['Chip cooling','Pump speed','0–100%, default 80%','Explore circulation and CPU cooling.'],
          ['Chip cooling','Radiator fans','0–100%, default 70%','Explore heat removal through the radiator.'],
          ['Chip cooling','GPU fans','0–100%, default 65%','Explore graphics-card cooling.'],
          ['Chip cooling','Thermal contact','25–100%, default 100%','Model the temperature rise caused by poorer contact.'],
          ['Case airflow','Fan-speed ceiling','800–3200 RPM, default 1820 RPM','Determines case-fan RPM at the selected percentage.'],
          ['Case airflow','Filter blockage','0–90%, default 0%','More blockage reduces effective airflow.'],
          ['Case airflow','Hot-air recirculation','0–75%, default 0%','Recirculation reduces fresh air available for heat exchange.']
        ], 'Four groups of adjustable parameters'),
        list(['Hold other settings steady and change one parameter at a time. For example, keep load fixed and increase filter blockage to compare airflow and temperature.','Select GPU follows CPU load to restore linked loads.','Pause experiment stops sampling and you can continue later. Switching modules also stops a running experiment.','Clear chart clears the plot and readouts. Residual heat and damage remain.','Restore defaults resets the 15 parameters and load link. Existing curves, residual heat and virtual damage remain.']),
        note('Overheating can trigger a protection stop and accumulate virtual damage. Restore cooling first, use the diagnostic cooldown action, and replace damaged virtual parts if needed. Values and timing are educational estimates.'),
        image('images/experiments/airflow-experiment.png', 'Runtime experiment with controls, airflow and temperature curves', 'Start the experiment, change one parameter, and compare the response.')),
      section('sections', 'Ten structural sections',
        paragraph('Open Structural sections and use the tabs to choose an assembly. Select a model part or a list entry to read its purpose. Remove, reinstall or isolate a selected part, and restore removed items from the independent observation tray.'),
        table(['Section','Suggested focus'], [['Power supply','Input, conversion, output and cooling. Real power supplies can retain dangerous voltage and should stay closed.'],['Liquid cooling','Cold plate, pump, radiator and the outgoing and return paths.'],['Graphics card','GPU, memory, PCB, heatpipes and cooling fins.'],['CPU','Metal lid, internal thermal layer, compute die, substrate and contacts.'],['Memory','DRAM, SPD chip, edge contacts and the keyed notch.'],['SSD','Controller, DRAM cache, NAND flash and the M.2 connector.'],['Fan','Blades, magnetic ring, bearings, stator coils and speed-control circuit.'],['Motherboard','CPU socket, memory slots, PCIe, M.2, power and rear I/O.'],['Hard drive','Platters, spindle motor, head arms, voice coil and rear controller. Keep real drives closed.'],['Tower air cooler','The heat path through the base, heatpipes, fins and fan.']], 'Ten assemblies to inspect'),
        paragraph('Layer spacing separates or closes the structural layers. Orbit continuously around the model and tilt from −85° to 85°. Use the horizontal-angle and tilt sliders for fine adjustment. The wheel, a two-finger pinch or the plus and minus controls zoom from 60% to 300%.'),
        table(['Action','Result'], [['Select the percentage','Restores only 100% zoom. Angles, spacing and part state stay unchanged.'],['Select Reset','Restores the current section camera, layer spacing, zoom and all its parts.'],['Switch sections and return','Each section retains its own angles, spacing, zoom and part state within the current page session.']], 'Reset and retained state'),
        note('Grouping and proportions are simplified for teaching. Section operations do not change lessons, repair tickets or the main parts tray. Keep real sealed components closed.'),
        image('images/cutaways/air-cooler-cutaway-controls.png', 'Tower air-cooler cutaway with layers, angle controls, and component descriptions', 'Select a layer, adjust spacing and angles, and trace the heat-transfer path.')),
      section('boot', 'Startup playback, speed and reverse',
        paragraph('Simulate power-on verifies the current assembly. View startup process opens a sampling window that waits at 0.000 s until you select Start boot. Playback does not change the original ticket or power-on record.'),
        list(['Before starting, choose a playback speed and adjust line resistance if desired. Resistance ranges from 5 to 70 mΩ with a 9 mΩ baseline.','Select Start boot to observe stages, voltage, power and CPU/GPU temperatures. Samples are taken every 25 ms.','Dragging the timeline pauses playback and seeks to a time so that you can inspect nearby stage changes.','Both directions support 0.5×, 1×, 1.25×, 1.5× and 2×. For example, seek to 6.500 s and reverse at 0.5× to inspect the preceding state.','Reverse plays backward from the current position. Forward restores chronological playback. Playback stops at either end, and you can reverse directly from the final frame.','Replay or Forward from start begins at the first frame in the forward direction and keeps the selected speed. Closing and reopening the window returns it to standby.'], true),
        paragraph('Changing line resistance recalculates this comparison. If the new sample is shorter, the timeline is clamped to its range. Changing playback direction does not undo assembly, repairs, temperature or damage.'),
        image('images/experiments/startup-sequence-playback.png', 'Startup playback with stages, timeline seeking and reverse controls', 'Start boot, seek to a stage, and inspect it in forward or reverse playback.')),
      section('diagnostics', 'Diagnostics, cooldown and replacement',
        paragraph('Open Diagnostic desk and evidence, Observation record in free exploration, or Field record and hypotheses in intermediate and challenge repairs. Gather verifiable information before recording a hypothesis.'),
        table(['Tool or action','Purpose'], [['POST reader','Inspect the startup self-test stage and first detected issue.'],['Power meter','Inspect power-related readings.'],['Temperature probe','Read CPU, GPU and internal case temperatures.'],['Memory test','Check memory installation and test results.'],['Fan test','Check fan mounting, connections and operating conditions.'],['Inspect component','Read the selected part state and health. Intermediate and challenge gather this evidence by selecting the machine.'],['Record observation','Add a finding to the current exercise record.'],['Record hypothesis','Choose cited evidence and a suspect, then optionally explain your reasoning.']], 'Common diagnostic actions'),
        subheading('Recovering after overheating'),
        list(['Restore the cold plate, pump power, thermal paste or other missing connections at the workshop.','Simulate 90-second cooldown immediately advances powered-off cooling, lowers temperatures and clears the thermal lock. No real waiting is required. Existing damage remains. The cold plate, pump connection and paste must be restored first.','If health has fallen, select the installed damaged part and use Virtual replacement to restore 100% health. Intermediate and challenge use the most recently selected machine component.','Replacement preserves temperature, the thermal lock, wiring and mounting state. You may still need cooldown or an assembly action.','Run Simulate power-on again. Resolve the first reported problem and repeat to find any remaining issues.'], true),
        paragraph('Read the condition message beside an unavailable button. Free exploration provides observation and cooldown. Full instruments and repair reasoning are shown according to the current mode.')),
      section('storage', 'Save, import, export and clear',
        paragraph('Progress saves automatically in the current browser and access location. Lessons, free exploration and repair tickets keep separate progress. Export a JSON backup before changing browser, device or access location. A warning mark on Save means automatic storage is unavailable, so export manually.'),
        list(['Open Save at the top right, then Export JSON to download a backup.','Import save accepts a compatible JSON file up to 5 MB. After you confirm replacement, the imported exercises replace the current exercise save.','Use workshop Reset when you only want to restart the current exercise.','Clear local save opens a confirmation area. Keep save is focused by default. Keeping the save or closing the window does not delete progress.','Confirm clear stops the experiment and deletes this browser’s lessons, free exploration, repair tickets, undo history, residual heat, virtual damage and archived repair reviews.','After clearing, the graphics-card lesson opens and the marker preference returns to its default. New work continues to save automatically. Appearance settings and previously exported JSON files remain.'], true),
        note('Clearing cannot be undone, and confirming an import replaces current exercises. Export first if you want a backup. A compatible exported file can restore progress after clearing.')),
      section('appearance', 'Appearance and lighting',
        paragraph('Open Appearance, start with one of 12 theme presets, then adjust six case styles, the background, case finish, graphics-card shell, support, primary light color and secondary light color.'),
        list(['Case styles include dual-glass panorama, mesh airflow tower, wood-trim tower, turbine tower, faceted tower and travel case.','Lighting modes are steady, breathing, two-color gradient, wave and off. Brightness ranges from 0 to 100%, and glass tint from 0 to 65%.','Five animation speeds correspond to 8, 6, 4, 3 or 2 seconds per cycle. Static and off modes do not use the speed control.','When the system prefers reduced motion, animated lighting stays still and the speed control may be unavailable.','Appearance saves separately on this device. Restore defaults resets appearance, and Done returns to Whole-PC view.']),
        note('Case styling and lighting do not change teaching dimensions, installation locations or runtime cooling parameters. Clearing exercise saves preserves appearance.')),
      section('troubleshooting', 'When something gets stuck',
        table(['What you see','What to try'], [['A component will not move','Read the obstruction message and check cables, latches, screws and panels. In a lesson, confirm it is the current step.'],['A tray part did not install','Click its card to locate the seat, drag again, release into the close-up and complete the installation gesture.'],['No interaction markers','Check the toggle below the view. Challenge hides markers, but model selection remains available.'],['Another fault appears after a repair','Power-on reports the first issue encountered. Continue inspecting and verify again.'],['Heat or damage remains after restoring defaults','Runtime defaults change parameters only. Restore cooling, simulate cooldown and replace damaged virtual parts as needed.'],['The 3D view is unavailable','Check WebGL 2 and hardware acceleration in the browser. Use available text controls or beginner practice meanwhile.'],['Controls are missing on a small screen','Open Modules at the top and scroll down to the panel and tray.'],['The screenshot differs from the page','Screenshots show English demonstration states. Follow the written instructions and current interface.']], 'Common questions'))
    ];
  }

  const strings = {
    zh: { title: 'OpenPC Lab · 图文帮助', close: '关闭', lead: '从认识整机到独立检修，按自己的节奏练习。', contents: '帮助目录', language: '帮助语言', count: '个主题', read: '阅读说明', screenshot: '配图使用英文演示界面，文字说明随帮助语言切换。', top: '回到开头' },
    en: { title: 'OpenPC Lab · Illustrated help', close: 'Close', lead: 'Learn the complete machine, then practice assembly and repair at your own pace.', contents: 'Contents', language: 'Help language', count: 'topics', read: 'Reading guide', screenshot: 'Screenshots show the English interface. Instructions follow the selected language.', top: 'Back to top' }
  };

  const styles = [
    'dialog[data-kind=help]{width:min(1180px,96vw);max-width:96vw;height:min(92dvh,960px);max-height:92dvh;padding:0;background:#111c28;color:#e9f1f8;border:1px solid #395063;border-radius:16px;overflow:hidden;box-shadow:0 28px 90px #0009}',
    'dialog[data-kind=help][open]{display:flex;flex-direction:column}',
    'dialog[data-kind=help]::backdrop{background:#020810bd}',
    'dialog[data-kind=help]>.line{flex:none;gap:12px;padding:16px 22px;border-bottom:1px solid #324556;background:#142332}',
    'dialog[data-kind=help] #heading{margin:0;font-size:20px;line-height:1.4;min-width:0;color:#eef7ff}',
    'dialog[data-kind=help] #close{flex:none;padding:8px 12px;background:#253d4d;border:1px solid #466170;color:#ecf8ff}',
    'dialog[data-kind=help] #copy{flex:1;min-height:0;white-space:normal;color:#c9d7e3;font-size:14px;line-height:1.75;overflow:hidden}',
    '#oplHelp{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;text-align:start}',
    '#oplHelp *{box-sizing:border-box}',
    '#oplHelp .oplHelpToolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 22px;border-bottom:1px solid #2b4051;flex:none;background:#10202e}',
    '#oplHelp .oplHelpToolbar p{margin:0;font-size:13px;color:#b0c5d6}',
    '#oplHelp .oplHelpLanguages{display:flex;gap:4px;flex:none}',
    '#oplHelp button{font:inherit;cursor:pointer;margin:0;border:1px solid transparent;border-radius:8px;padding:6px 10px;color:#c4d7e6;background:#1c3041}',
    '#oplHelp button:hover{background:#2b475a;color:#fff}',
    '#oplHelp button[aria-pressed=true]{background:#234e47;border-color:#4ca58f;color:#a1ffe3}',
    '#oplHelp :is(button,a,[tabindex]):focus-visible{outline:2px solid #80f5d4;outline-offset:3px}',
    '#oplHelp .oplHelpLayout{display:grid;grid-template-columns:220px minmax(0,1fr);flex:1;min-height:0;overflow:hidden}',
    '#oplHelp .oplHelpToc{display:block;order:0;flex:none;min-width:0;overflow:auto;border:0;border-right:1px solid #2c4051;border-radius:0;padding:18px 12px;background:#0d1925;scrollbar-width:thin}',
    '#oplHelp .oplHelpToc h3{font-size:13px;color:#92b0c6;margin:0 8px 8px;letter-spacing:.03em}',
    '#oplHelp .oplHelpToc button{display:block;width:100%;text-align:start;font-size:13px;line-height:1.5;background:transparent;padding:9px 10px;color:#adbfce}',
    '#oplHelp .oplHelpToc button[aria-current=location]{background:#193c37;color:#97f8d9;border-color:#35675b}',
    '#oplHelp .oplHelpContent{position:relative;overflow:auto;overscroll-behavior:contain;min-width:0;padding:6px 30px 30px;scrollbar-width:thin}',
    '#oplHelp section{display:block;padding:22px 0 26px;margin:0;border-bottom:1px solid #2b3e4e;scroll-margin-top:16px}',
    '#oplHelp section:last-of-type{border-bottom:0}',
    '#oplHelp section h3{font-size:22px;line-height:1.4;margin:0 0 14px;color:#e9f9ff;letter-spacing:0}',
    '#oplHelp section h3 span{font-size:12px;color:#77d7bb;margin-inline-end:10px;vertical-align:middle;font-variant-numeric:tabular-nums}',
    '#oplHelp h4{font-size:16px;color:#e2f1fc;margin:20px 0 8px}',
    '#oplHelp p{margin:10px 0;overflow-wrap:anywhere}',
    '#oplHelp :is(ul,ol){padding-inline-start:24px;margin:12px 0}',
    '#oplHelp li{padding-inline-start:3px;margin:8px 0}',
    '#oplHelp li::marker{color:#7bdcbe}',
    '#oplHelp .oplHelpNote{border:1px solid #3a665c;border-inline-start:3px solid #75dbb9;background:#17342f;border-radius:8px;margin:16px 0;padding:2px 14px;color:#c6efdf}',
    '#oplHelp .oplHelpTable{overflow:auto;margin:15px 0;border:1px solid #344c5e;border-radius:9px}',
    '#oplHelp table{width:100%;border-collapse:collapse;font-size:13px;line-height:1.65;text-align:start}',
    '#oplHelp caption{text-align:start;padding:9px 12px;color:#9cbed5;background:#122534}',
    '#oplHelp :is(th,td){padding:10px 12px;text-align:start;vertical-align:top;border-bottom:1px solid #2d4354;overflow-wrap:anywhere;min-width:100px}',
    '#oplHelp th{font-weight:600;color:#dfedf8;background:#193044}',
    '#oplHelp tbody th{background:#142838;min-width:105px}',
    '#oplHelp tbody tr:last-child>*{border-bottom:0}',
    '#oplHelp td{background:#101e2b}',
    '#oplHelp figure{margin:20px 0 0;border:1px solid #344e60;border-radius:12px;overflow:hidden;background:#0b1722}',
    '#oplHelp .oplHelpImageLink{display:block}',
    '#oplHelp img{display:block;width:100%;height:auto;object-fit:contain;background:#09131d}',
    '#oplHelp [hidden]{display:none!important}',
    '#oplHelp figcaption{padding:10px 13px;font-size:12px;line-height:1.65;color:#aac2d5}',
    '#oplHelp a{color:#88e9ce;text-decoration:underline;text-underline-offset:3px}',
    '#oplHelp .oplHelpImageError{padding:10px 13px;color:#f5d19f}',
    '@media(max-width:720px){dialog[data-kind=help]{height:94dvh;max-height:94dvh;width:96vw}dialog[data-kind=help]>.line{padding:12px 14px}dialog[data-kind=help] #heading{font-size:17px}#oplHelp .oplHelpToolbar{padding:10px 14px;align-items:flex-start;flex-wrap:wrap}#oplHelp .oplHelpLayout{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,3fr)}#oplHelp .oplHelpToc{grid-row:1;order:0;min-height:0;max-height:100%;overflow-y:auto;border-right:0;border-bottom:1px solid #2c4051;padding:8px 10px;overscroll-behavior:contain}#oplHelp .oplHelpToc h3{margin:0 4px 6px}#oplHelp .oplHelpTocItems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#oplHelp .oplHelpToc button{display:block;width:100%;min-width:0;min-height:34px;align-self:start;font-size:11px;line-height:1.3;overflow-wrap:anywhere;padding:5px 6px;border-color:#243d4e}#oplHelp .oplHelpContent{grid-row:2;min-height:0;padding:2px 16px 24px}#oplHelp section h3{font-size:20px}#oplHelp :is(th,td){padding:8px;min-width:90px}}',
    '@media(max-width:720px){dialog[data-kind=help]{height:94dvh;max-height:94dvh;width:96vw}dialog[data-kind=help]>.line{padding:12px 14px}dialog[data-kind=help] #heading{font-size:17px}#oplHelp .oplHelpToolbar{padding:10px 14px;align-items:flex-start;flex-wrap:wrap}#oplHelp .oplHelpLayout{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#oplHelp .oplHelpToc{border-right:0;border-bottom:1px solid #2c4051;padding:9px 10px;max-height:154px}#oplHelp .oplHelpToc h3{margin-bottom:4px}#oplHelp .oplHelpTocItems{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#oplHelp .oplHelpToc button{width:auto;display:inline-block;font-size:12px;padding:6px 8px;border-color:#243d4e}#oplHelp .oplHelpContent{padding:2px 16px 24px}#oplHelp section h3{font-size:20px}#oplHelp :is(th,td){padding:8px;min-width:90px}}',
    '@media(max-width:720px){dialog[data-kind=help]{height:94dvh;max-height:94dvh;width:96vw}dialog[data-kind=help]>.line{padding:12px 14px}dialog[data-kind=help] #heading{font-size:17px}#oplHelp .oplHelpToolbar{padding:10px 14px;align-items:flex-start;flex-wrap:wrap}#oplHelp .oplHelpLayout{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#oplHelp .oplHelpToc{grid-row:1;order:0;min-width:0;overflow:hidden;border-right:0;border-bottom:1px solid #2c4051;padding:8px 10px}#oplHelp .oplHelpToc h3{margin:0 4px 6px}#oplHelp .oplHelpTocItems{display:flex;flex-wrap:nowrap;gap:4px;max-width:100%;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x proximity}#oplHelp .oplHelpToc button{display:block;flex:0 0 auto;width:auto;min-width:112px;max-width:190px;min-height:34px;font-size:11px;line-height:1.3;overflow-wrap:anywhere;padding:5px 8px;border-color:#243d4e;scroll-snap-align:start}#oplHelp .oplHelpContent{grid-row:2;min-height:0;padding:2px 16px 24px}#oplHelp section h3{font-size:20px}#oplHelp :is(th,td){padding:8px;min-width:90px}}',
    '@media(max-width:720px){dialog[data-kind=help]{height:94dvh;max-height:94dvh;width:96vw}dialog[data-kind=help]>.line{padding:12px 14px}dialog[data-kind=help] #heading{font-size:17px}#oplHelp .oplHelpToolbar{padding:10px 14px;align-items:flex-start;flex-wrap:wrap}#oplHelp .oplHelpLayout{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}#oplHelp .oplHelpToc{border-right:0;border-bottom:1px solid #2c4051;padding:9px 10px;max-height:154px}#oplHelp .oplHelpToc h3{margin-bottom:4px}#oplHelp .oplHelpTocItems{display:flex;flex-wrap:nowrap;gap:4px;max-width:100%;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scroll-snap-type:x proximity}#oplHelp .oplHelpToc button{width:auto;display:inline-block;font-size:12px;padding:6px 8px;border-color:#243d4e}#oplHelp .oplHelpContent{padding:2px 16px 24px}#oplHelp section h3{font-size:20px}#oplHelp :is(th,td){padding:8px;min-width:90px}}',
    '@media(prefers-reduced-motion:reduce){#oplHelp *{scroll-behavior:auto!important;transition:none!important}}'
  ].join('\n');

  /** Returns the opened shared dialog, or false when its required elements are unavailable. */
  window.openOpenPCHelp = function openOpenPCHelp(lang) {
    return renderHelp(lang, null);
  };

  function renderHelp(requestedLanguage, retainedSection) {
    const heading = document.getElementById('heading');
    const copy = document.getElementById('copy');
    const close = document.getElementById('close');
    const panel = copy && copy.closest('dialog');
    if (!heading || !copy || !close || !panel || !panel.contains(heading) || !panel.contains(close) || typeof panel.showModal !== 'function') return false;

    const lang = String(requestedLanguage || document.documentElement.lang || 'zh').toLowerCase().startsWith('en') ? 'en' : 'zh';
    const text = strings[lang];
    const topics = lang === 'en' ? englishSections() : chineseSections();
    let state = sessions.get(panel);
    if (!state) {
      state = { closeText: close.textContent, closeLabel: close.getAttribute('aria-label'), closeHandler: null };
      sessions.set(panel, state);
      // Keep the application's existing close handler. Add a fallback only when none exists.
      if (typeof close.onclick !== 'function') {
        state.closeHandler = () => { if (panel.dataset.kind === 'help') panel.close(); };
        close.addEventListener('click', state.closeHandler);
      }
      panel.addEventListener('close', function cleanUpHelp() {
        // Ignore a queued close event if the shared dialog has already been reopened.
        if (panel.open) return;
        if (panel.dataset.kind === 'help') close.textContent = '关闭';
        if (state.closeLabel === null) close.removeAttribute('aria-label');
        else close.setAttribute('aria-label', state.closeLabel);
        if (state.closeHandler) close.removeEventListener('click', state.closeHandler);
        if (panel.dataset.kind === 'help') delete panel.dataset.kind;
        panel.removeEventListener('close', cleanUpHelp);
        sessions.delete(panel);
      });
    }

    panel.dataset.kind = 'help';
    heading.textContent = text.title;
    close.textContent = text.close;
    close.setAttribute('aria-label', text.close);
    if (!panel.hasAttribute('aria-labelledby')) panel.setAttribute('aria-labelledby', heading.id);
    copy.innerHTML = '<style>' + styles + '</style><div id="oplHelp" lang="' + (lang === 'zh' ? 'zh-CN' : 'en') + '"><div class="oplHelpToolbar"><p>' + escapeHTML(text.lead) + '</p><div class="oplHelpLanguages" role="group" aria-label="' + escapeHTML(text.language) + '"><button type="button" lang="zh-CN" data-help-language="zh" aria-pressed="' + (lang === 'zh') + '">中文</button><button type="button" lang="en" data-help-language="en" aria-pressed="' + (lang === 'en') + '">English</button></div></div><div class="oplHelpLayout"><nav class="oplHelpToc" aria-label="' + escapeHTML(text.contents) + '"><h3>' + escapeHTML(text.contents) + '</h3><div class="oplHelpTocItems">' + topics.map((topic, index) => '<button type="button" data-help-target="' + topic.id + '" aria-controls="oplHelp-' + topic.id + '">' + String(index + 1).padStart(2, '0') + ' ' + escapeHTML(topic.title) + '</button>').join('') + '</div></nav><div class="oplHelpContent" tabindex="0" role="region" aria-label="' + escapeHTML(text.read) + '">' + topics.map((topic, index) => '<section id="oplHelp-' + topic.id + '" data-help-section="' + topic.id + '" aria-labelledby="oplHelp-title-' + topic.id + '"><h3 id="oplHelp-title-' + topic.id + '" tabindex="-1"><span aria-hidden="true">' + String(index + 1).padStart(2, '0') + '</span>' + escapeHTML(topic.title) + '</h3>' + topic.html + '</section>').join('') + '<div class="oplHelpFooter"><span>' + topics.length + ' ' + escapeHTML(text.count) + ' · ' + escapeHTML(text.screenshot) + '</span><button type="button" data-help-top>' + escapeHTML(text.top) + '</button></div></div></div></div>';

    const root = copy.querySelector('#oplHelp');
    const tour = document.createElement('button');tour.id='helpTour';tour.type='button';
    tour.textContent=lang==='en'?'Start tour':'开始新手教程';
    tour.onclick=()=>{panel.close();window.startLabTour(lang)};
    root.querySelector('.oplHelpLanguages').prepend(tour);
    const content = root.querySelector('.oplHelpContent');
    const navigation = Array.from(root.querySelectorAll('[data-help-target]'));
    const sections = Array.from(root.querySelectorAll('[data-help-section]'));
    let current = topics[0].id;
    function markCurrent(id) {
      current = id;
      for (const button of navigation) {
        if (button.dataset.helpTarget === id) button.setAttribute('aria-current', 'location');
        else button.removeAttribute('aria-current');
      }
    }
    function jumpTo(id, focusHeading) {
      const target = sections.find(item => item.dataset.helpSection === id);
      if (!target) return;
      content.scrollTop += target.getBoundingClientRect().top - content.getBoundingClientRect().top - 12;
      markCurrent(id);
      if (focusHeading) target.querySelector('h3').focus({ preventScroll: true });
    }
    for (const button of navigation) button.addEventListener('click', () => jumpTo(button.dataset.helpTarget, true));
    for (const button of root.querySelectorAll('[data-help-language]')) button.addEventListener('click', () => {
      if (button.dataset.helpLanguage !== lang) {
        window.I18n?.setLocale(button.dataset.helpLanguage);
        renderHelp(button.dataset.helpLanguage, current);
      }
    });
    root.querySelector('[data-help-top]').addEventListener('click', () => jumpTo(topics[0].id, true));
    content.addEventListener('scroll', () => {
      const top = content.getBoundingClientRect().top + 60;
      let selected = sections[0];
      for (const item of sections) {
        if (item.getBoundingClientRect().top <= top) selected = item;
        else break;
      }
      if (selected) markCurrent(selected.dataset.helpSection);
    }, { passive: true });
    for (const img of root.querySelectorAll('img')) img.addEventListener('error', () => {
      img.hidden = true;
      img.closest('figure').querySelector('.oplHelpImageError').hidden = false;
    });

    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    copy.scrollTop = 0;
    content.scrollTop = 0;
    markCurrent(topics[0].id);
    if (retainedSection) {
      jumpTo(retainedSection, false);
      root.querySelector('[data-help-language="' + lang + '"]').focus({ preventScroll: true });
    } else close.focus({ preventScroll: true });
    return panel;
  }
})();
