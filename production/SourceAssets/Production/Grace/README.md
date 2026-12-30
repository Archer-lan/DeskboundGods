# 神明的桌面 · 空碟　RC44 等他走到碟边

解压「空碟书房漫游-RC44.zip」，打开 Production/Grace/index.html。可绕桌拖动或按方向键。听听心愿区域有一段 12.8 秒的实机操作，书房寻物册包含 12 处实景。四段影片均无声。游戏入口在右上角。

## 村里的心愿

选「直接看全桌」，看看黄帽子放下的碟。第一餐还没送到时，第 19 至 32 秒会提示「听听黄帽子」。若先去书房，原来的提示收起后，左上会留下一个青绿色的「心愿」。悬停片刻或用 Tab 选中，读一读小人写下的短笺。点按钮、点短笺，或在按钮上按 Enter 都能走近。用鼠标点过短笺后，等「心愿」重新出现，Shift+Tab 能回到按钮，再按 Enter 可重听。选在远处倾听，镜头会先回村，再去碟边。此时按 Esc 可以放弃这次返回并回全桌。减少动态模式省去这段运镜。

忙着摆东西、跟着村民、查看八景时，短笺让位。有人接过饼干，饥饿的求助就收起。若后来需要修路、照明或照顾麦田，点开相同的入口会有新的心愿。暂停页关闭故事提示可关闭入口。桌外观察与展开短笺都不会发放食物。

## 游戏

直接打开「神明的桌面-空碟-RC44.html」也可以。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰。按住右键左右拖动绕桌。把鼠标停在桌外的物件上，出现名字后向前滚动。待物品来到画面中央，右键转动观察侧面。反向滚动回到全览，中键拖动平移，Home 回到村庄。点蓝垫上的橘猫能看它伸懒腰，减少动态模式只保留红心。

从矮柜上的颜料瓶开始，绕到线轴一侧，最后到布兔背后的柜子找两件待寄的包裹。桌外还有毛线篮、旅行箱、望远镜、星球仪、书灯、卷图和柠檬茶。窄屏或有遮挡时，先换方向。桌上的道具仍按鼠标位置拉近。M 展开桌边八景，数字键 1 至 8 选景，Esc 返回。

## 构建

制作机为 Windows、Node 24 和 Python 3.14。在 Game/Prayer 安装锁定依赖 npm ci。以下命令在 SourceAssets/Production/Grace 执行。源码包保留历代构建依赖，缺少旧版会逐级生成。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

构建器验证 RC43 的完整散列后制作独立版本。保留四组嵌入资产、Three.js 许可、短笺、原有祈愿与送餐条件。浏览器若没有返回计时标记，改用当前时间启动。

prayer.inc 只在第一餐前的祈愿回放中调整孩子走向碟边的步幅，接近时收步，在停稳后转身。镜头将空碟和双手留在同一画面，再随抬头缓缓上移。「要是有一口能分给大家就好了。」在他走到碟边后才出现。字幕使用实际到达时间，回看不会发放食物。

stars.inc 复用四枚有深度测试的光点，随合掌与抬头从碟沿升起。减少动态模式使用固定取景和静态星形。

## 复测与归档

```powershell
python web.py
python lineage.py
node glide.mjs --old
node glide.mjs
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
node arc.mjs
node tour.mjs
python run.py orbit road
node gallery.mjs
node stalls.mjs --old
node stalls.mjs
node probe.mjs profile2
node pulse.mjs
node pulse.mjs --amd
python source.py
python proof.py
```

beat.mjs 会从不同的起始时刻、视窗和画质进入祈愿。在每秒 20 步的回放中，逐步核对脚步、合掌、视线、字幕、投影和食物状态。字幕不透明度高于 75% 计入读字时间。first.mjs 还验证手动打断、点选、搭桥与借光。offline.mjs 在离线玩家版用正常时钟检查书房返回、再次倾听和两种计时接口降级。

letters.mjs 在两版走到第 50 秒，检验心愿入口留存与后续切换。每次点按后同步推进 220 个游戏步，定时读取相机位置。读图与截图不穿插等待，防止额外显示帧混入采样。homecoming.mjs 按游戏的动画帧回调传入时间，每 32 毫秒取一帧，录下包含界面的 400 帧操作。该片段用于看转场，性能另在未接管时钟的页面测量。

glide.mjs 在四种视窗、三个俯仰角下每 2 度记录一次。每组保留起点，比较 180 次右键转动后的桌板上沿、底部和包围盒投影。signs.mjs 验证悬停延时、寻景避让、指针不挡字、退出提示、镜头和输入不变。dolly.mjs 验证可见物件、桌上缩放和反向滚轮。视窗边缘与控件遮挡的目标不计入测量。极端俯角下，靠墙物件的镜头受房间边界限制。homecoming.mjs、film.mjs 与 close.mjs 需要本地 FFmpeg，浏览器需支持 H.264 才能播放实录。独立游戏无此依赖。

制作组在 Wishlight 保留上一版的绕桌画面与镜头轨迹，用来比对构图。离线漫游包自带全部展示画面。制作组使用 Playwright 与本机浏览器。Firefox 使用项目指定的本地版本。stalls.mjs 在同一浏览器内先跑夜晚再跑白天。probe.mjs 的 profile2 使用独立进程跟踪一次夜间收图。每条性能命令串行执行，AMD 参数仅适用制作机。lineage.py 依赖制作工作区中的原件。source.py 和 proof.py 依赖上版源码包、测试记录和预览。只构建或试玩无需这些归档工具。

这是本地候选版，未提交。不要用于两组冻结首玩。真人、目标设备、托管、授权和参赛资格仍待核实。
