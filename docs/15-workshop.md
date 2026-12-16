# OpenPC Lab 0.15 · 可拖动实操教程与英文插图

[打开工作台](../index.html) · [项目说明](../README.md) · [上一版说明](14-workshop.md)

## 提示框可以让出操作空间

提示框顶部有「拖动提示框」把手。鼠标按住拖动，触屏用手指拖动。松开后停留在当前位置，切换步骤或语言后保留位置。窗口尺寸变化会把它限制在屏幕内。可以用「复位提示框」恢复自动位置。把手获得键盘焦点后，方向键移动，按 Shift 加大距离，Home 复位。

教学期间只保留目标描边，主机、托盘和操作面板保持正常亮度。教程不会拦截机箱旋转、缩放、零件拖动或螺丝旋拧。

## 收起后继续当前操作

点提示框的 ×、「收起并操作」，或在普通页面按 Esc，都会把教程收成小浮动卡。当前模块、步骤和演示练习不变。点「继续教程」或右上角的新手教程按钮，可以展开刚才那一步，无需重新选模块。小浮动卡本身也能拖动。

进入手动特写会自动收起教程。螺丝拆卸练习使用真实的逆时针旋拧，松手确认后自动衔接托盘教学。把螺丝从托盘放回原孔并顺时针拧紧后，再继续下一步。特写中的 Esc 用于取消当前手势，保留教程步骤。

「下一步」允许略过当前练习。「上一步」可回看前一步。「从头开始」重新进入第一步。只有点「退出并返回原练习」或完成整套教程，才结束临时演示并恢复进入前的课程或工单。教程步骤使用独立的浏览器键保存，刷新后可从记录的步骤重新进入演示。

演示过程中不向正式存档写入拆装、取证或外观变化。存档按钮会说明当前为临时演示，完整退出后再导入、导出或清空真实存档。

## 英文帮助中的图片

英文帮助改用八张独立的全英文 SVG 操作示意图，覆盖模块导航、螺丝特写、自由试错、维修取证、托盘两阶段安装、运行实验、主板剖面和启动回放。图片内的标签和说明均为英文。图示用于讲解操作关系，具体控件以当前界面为准。中文版继续保留既有历史截图。所有图片本地加载，无需联网。 窄屏主题目录采用可左右滑动的横向标签，正文继续独立滚动。

## Verification

```text
node tests/language.mjs
node tests/tray.mjs
node check.mjs --tour --current
```

离线回归覆盖鼠标和触屏拖动、屏幕边界、指针取消、键盘移动、× 收起、继续同一步、语言切换后保留位置、原维修存档不变。真实 Three.js 手势回归覆盖教程开启时的螺丝拆卸、托盘复装和完成后自动续接。

Edge 实际验收已通过 1440×900 桌面鼠标和 390×844 窄屏触控，完整走完 14 步教程。覆盖提示框拖动、收起续学、真实螺丝拆卸与装回、英文图片加载、语言切换和原工单恢复。验收使用项目内独立临时配置，结束后清理，不使用日常浏览器存档。

已通过全部 JavaScript 语法检查和 13 组离线回归。可选的 `tests/visual.mjs` 需要额外的 Playwright Core，本次以无此依赖的 Edge CDP 验收完成实际浏览器检查。

[桌面英文图文帮助](15-help-en-1440.png) · [窄屏英文图文帮助](15-help-en-390.png) · [桌面手动螺丝教程](15-manual-1440.png) · [窄屏手动螺丝教程](15-manual-390.png)

## Quick reference

Drag the handle at the top of the guide to move it with a mouse or touch. The position stays when you change a step or language. Arrow keys move a focused handle. Home resets it.

The × button collapses the guide and keeps the current module, exercise and step. Continue guide expands it without restarting the lesson. Close-ups collapse the card automatically and leave all gestures available. After the screw is removed or reinstalled, the guide continues to the next step.

Exit to original exercise explicitly ends the temporary practice and restores your previous work. English Help now uses fully English diagrams.
