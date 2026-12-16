# OpenPC Lab 0.14 · 语言、新手教程与图文帮助

[打开工作台](../index.html) · [项目说明](../README.md) · [上一版记录](13-workshop.md)

## 第一次进入

首次进入会出现欢迎卡片。点 English 或中文切换语言，点「开始新手教程」跟着高亮区域练习。点「稍后再说」或关闭卡片，本浏览器会记住选择。需要时从右上角的指南针按钮或「帮助」中的「开始新手教程」重新进入。

导览共 14 步。可以操作高亮控件，也可用「下一步」跳过当前任务。点「上一步」可重试，点「退出教程」或按 Esc 返回。打开启动回放或诊断弹窗后，先关闭弹窗再继续。

| 练习 | 可以试什么 |
| --- | --- |
| 整机与引导教学 | 拖动观察角度，查看提示，取下第一颗侧板螺丝 |
| 零件托盘与自由试错 | 点选螺丝卡片定位，开关交互点，模拟试机 |
| 启动与维修 | 打开启动时间轴，比较三个维修难度，采集自检读数 |
| 运行实验与结构剖面 | 改变 CPU 负载，调节主板分层距离 |
| 外观与存档 | 试用配色，找到进度备份、历史记录和图文手册 |

导览在临时练习中运行。原课程、自由试错、维修工单和外观在退出后恢复。正在运行实验或处在手动特写时，请先暂停实验或退出特写。正式复装仍需把零件拖到安装位，再在特写中完成手势。

## 切换语言与查阅帮助

在右上角选择中文或 English。语言偏好与教程状态独立保存在当前浏览器，练习存档和配色使用各自原有的存储键。观察笔记和假设理由保留输入时的原文。浏览器不允许本地存储时，本次仍可切换语言。

「帮助」包含 14 个主题。使用目录跳转，点击插图可打开原图。手册中切换语言会保留所读主题。八张插图取自早期中文版界面，用于定位功能，当前控件和操作以手册文字为准。

## Quick start

Choose English on the welcome card or in the top bar. Start the tour to try the highlighted controls. Use Back to retry, Next to continue, or Exit tour to return to your original exercise. Close a playback or diagnostics dialog before continuing.

The compass button and **Help → Start tour** reopen the tour at any time. Help includes a table of contents, illustrations, gesture instructions and troubleshooting tips. Switch languages in Help to keep reading the same topic. The illustrations show earlier Chinese layouts.

## 复测

从项目目录使用 Node.js 22 或更高版本执行以下命令。第一项使用内存中的界面和存档，第二项使用本机 Edge 的独立临时配置。

```text
node tests/language.mjs
node check.mjs --tour --current
```

[语言显示](../src/i18n.js) · [英文词典](../src/english.js) · [新手教程](../src/onboarding.js) · [图文帮助](../src/help.js)
