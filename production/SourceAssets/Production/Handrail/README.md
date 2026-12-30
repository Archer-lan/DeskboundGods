# 神明的桌面 · 空碟　RC46 跟着黄帽子追蝴蝶

解压「空碟书房漫游-RC46.zip」，打开 Production/Handrail/index.html。可绕桌拖动或按方向键。听听心愿区域有一段 12.8 秒的实机操作，书房寻物册包含 12 处实景。另有 38 秒的八景夜游。新加入一段 15.2 秒的手托小人实录。六段影片均无声。游戏入口在右上角。

## 走到小人身边

进入游戏，点暂停，在手记里选黄帽子。右键拖动绕到他面前，滚轮拉近。等他放好碟子、去追蝴蝶，再按住他。金弧沿帽檐收拢，约 0.4 秒后，一只手会把他轻轻托起。松开或按 Esc 放下。左右方向键能切换正在跟随的村民，按 Home 回村。按住正在推车的村民，他会先告诉你手头的事。

## 桌边八景

游戏中按 V，再按 M。展开寻景图后，点一枚标记或按数字键 1 至 8。镜头停稳，地图上对应的数字会变成朱红色，旁边留下一颗小金星。左右方向键可以换景。Esc 回到刚才的角度，继续挑选。八处都走到过，就能在景名下收到「八颗星，都寄给你」。

观察星标不会送出食物，也不改变剧情。只在这局游戏里留星。浏览器允许会话存储时，可在原标签页暂停后刷新，继续本局。重新开局会清空星标。离线展示页的「桌边八景」可以单独翻看八张游戏画面。

## 村里的心愿

选「直接看全桌」，看看黄帽子放下的碟。第一餐还没送到时，第 19 至 32 秒会提示「听听黄帽子」。若先去书房，原来的提示收起后，左上会留下一个青绿色的「心愿」。悬停片刻或用 Tab 选中，读一读小人写下的短笺。点按钮、点短笺，或在按钮上按 Enter 都能走近。用鼠标点过短笺后，等「心愿」重新出现，用 Tab 顺着俯瞰键找到心愿按钮，再按 Enter 可重听。选在远处倾听，镜头会先回村，再去碟边。此时按 Esc 可以放弃这次返回并回全桌。减少动态模式省去这段运镜。

忙着摆东西、跟着村民、查看八景时，短笺让位。有人接过饼干，饥饿的求助就收起。若后来需要修路、照明或照顾麦田，点开相同的入口会有新的心愿。暂停页关闭故事提示可关闭入口。桌外观察与展开短笺都不会发放食物。

## 游戏

直接打开「神明的桌面-空碟-RC46.html」也可以。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰。按住右键左右拖动绕桌。把鼠标停在桌外的物件上，出现名字后向前滚动。待物品来到画面中央，右键转动观察侧面。反向滚动回到全览，中键拖动平移，Home 回到村庄。点蓝垫上的橘猫能看它伸懒腰，减少动态模式只保留红心。

从矮柜上的颜料瓶开始，绕到线轴一侧，最后到布兔背后的柜子找两件待寄的包裹。桌外还有毛线篮、旅行箱、望远镜、星球仪、书灯、卷图和柠檬茶。窄屏或有遮挡时，先换方向。桌上的道具仍按鼠标位置拉近。M 展开桌边八景，数字键 1 至 8 选景，Esc 返回。

## 构建

制作机为 Windows、Node 24 和 Python 3.14。在 Game/Prayer 安装锁定依赖 npm ci。以下命令在 SourceAssets/Production/Handrail 执行。源码包保留历代构建依赖，缺少旧版会逐级生成。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

构建器核对 RC45 散列，保留四组内嵌资源与 Three.js 许可。follow.inc 将近景跟随的横向拖尾和沿视线的深度修正分开计算。最靠近人物时削弱 94% 的深度差，拉远至 7 个世界单位恢复原跟随。lift.inc 用临界阻尼处理托起和放下时的取景，开启减少动态时取消这一补偿。notes.inc 在人物插值和相机更新完成后计算金弧和话语的位置。人物高度取自这一帧的模型，过桥时也适用。

## 复测与归档

```powershell
python web.py
python lineage.py
node rates.mjs
node tracking.mjs
node paths.mjs --old
node paths.mjs
node gesture.mjs --old
node gesture.mjs
node portage.mjs
node butterfly.mjs
node glide.mjs --old
node glide.mjs
node stamps.mjs
node stargaze.mjs
node beat.mjs --old
node beat.mjs
node first.mjs
node offline.mjs
node letters.mjs --old day thread
node letters.mjs
node homecoming.mjs
node signs.mjs
node dolly.mjs
node walk.mjs
node tilt.mjs
node orbit.mjs
node kitten.mjs
node close.mjs
node film.mjs
node sweep.mjs
node pins.mjs
node keys.mjs
node QA/village.mjs
node input.mjs
node settle.mjs 1 --old
node settle.mjs 1
node settle.mjs 2
node settle.mjs 2 --old
node arc.mjs
node tour.mjs
python run.py orbit road
node gallery.mjs
node stalls.mjs --old
node stalls.mjs
node probe.mjs profile2
node pulse.mjs
node pulse.mjs --amd
node integrated.mjs igpu --long
node integrated.mjs igpu --long --day
node reveal.mjs profile --old
node reveal.mjs profile
node reveal.mjs control --long --old
node reveal.mjs control --long
node reveal.mjs clean --long --day --old
node reveal.mjs control --long --day
node chip.mjs pass1
node chip.mjs pass1 --old
node chip.mjs pass2 --old
node chip.mjs pass2
node chip.mjs pass3
node chip.mjs pass3 --old
python source.py
python proof.py
```

stargaze.mjs 用 40 毫秒的动画回调间隔录下夜游。开关灯之后，用俯瞰、展开地图、数字键、方向键与返回键走完全程。该片供检查视觉衔接，性能单独测试。

settle.mjs 在相同输入后跟踪松开孩子的构图，保留第 14 至 30 步的位置，用于观察偏差。4 像素验收仍以 input.mjs 为准。

stamps.mjs 覆盖白天、夜晚、轻量、减少动态和小窗口。检查取消、重复、八处到达、地图回看、刷新恢复、另开一局及村庄输入。reveal.mjs 采集三次完整进出与浏览器绘制事件。chip.mjs 各轮用全新进程测量按 V 之后 1.20 秒、点地图后 400 毫秒、点景点后 460 毫秒内的游戏绘制回调。isolate.mjs 用于临时隔离界面效果，不进入交付游戏。比较时不要并行运行其他浏览器测试。

beat.mjs 会从不同的起始时刻、视窗和画质进入祈愿。在每秒 20 步的回放中，逐步核对脚步、合掌、视线、字幕、投影和食物状态。字幕不透明度高于 75% 计入读字时间。first.mjs 还验证手动打断、点选、搭桥与借光。offline.mjs 在离线玩家版用正常时钟检查书房返回、再次倾听和两种计时接口降级。

letters.mjs 在两版走到第 50 秒，检验心愿入口留存与后续切换。每次点按后同步推进 220 个游戏步，定时读取相机位置。读图与截图不穿插等待，防止额外显示帧混入采样。homecoming.mjs 按游戏的动画帧回调传入时间，每 32 毫秒取一帧，录下包含界面的 400 帧操作。该片段用于看转场，性能另在未接管时钟的页面测量。

glide.mjs 在四种视窗、三个俯仰角下每 2 度记录一次。每组保留起点，比较 180 次右键转动后的桌板上沿、底部和包围盒投影。signs.mjs 验证悬停延时、寻景避让、指针不挡字、退出提示、镜头和输入不变。dolly.mjs 验证可见物件、桌上缩放和反向滚轮。视窗边缘与控件遮挡的目标不计入测量。极端俯角下，靠墙物件的镜头受房间边界限制。butterfly.mjs、stargaze.mjs、homecoming.mjs、film.mjs 与 close.mjs 需要本地 FFmpeg，浏览器需支持 H.264 才能播放实录。独立游戏无此依赖。

rates.mjs 单独检查取景补偿的数学函数，模拟一秒 20、30、60、120、144、240 步及不均匀步长，比较相同累计时间上的偏移与速度，并验证托起中途开启减少动态立即恢复。paths.mjs 跟随六位村民，在 11 个组合中各取 240 个模拟步。逐步比对位置、动作、职业与输入，同时核对人物在屏幕上的纵向跨度。gesture.mjs 使用相同的 50 毫秒步长与鼠标按下时间，比较 7 次长按的金弧位置、托起首帧和放手复位。portage.mjs 跟着车夫运粮，核对 875 个模拟步，包括按住他从岸上走上桥时的回应。butterfly.mjs 将游戏的渲染回调与输入时间戳对齐，按 25 帧每秒录制，不修改镜头或人物位置。这些可重复的记录用于检查构图与操作，真实性能取自单独的连续运行。

制作组在 Laneway 保留上一版的绕桌画面与镜头轨迹，用来比对构图。离线漫游包自带全部展示画面。制作组使用 Playwright 与本机浏览器。Firefox 使用项目指定的本地版本。stalls.mjs 在同一浏览器内先跑夜晚再跑白天。probe.mjs 的 profile2 使用独立进程跟踪一次夜间收图。每条性能命令串行执行，AMD 参数和 integrated.mjs 仅适用制作机。核显复测关闭细节，另起两个浏览器进程各跑三趟昼夜全览。lineage.py 依赖制作工作区中的原件。source.py 和 proof.py 依赖上版源码包、测试记录和预览。只构建或试玩无需这些归档工具。

这是本地候选版，未提交。不要用于两组冻结首玩。真人、目标设备、托管、授权和参赛资格仍待核实。
