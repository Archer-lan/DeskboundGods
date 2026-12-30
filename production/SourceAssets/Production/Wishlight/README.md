# 神明的桌面 · 空碟　RC43 从书房听见心愿

解压「空碟书房漫游-RC43.zip」，打开 Production/Wishlight/index.html。可绕桌拖动或按方向键。听听心愿区域有一段 12.8 秒的实机操作，书房寻物册包含 12 处实景。四段影片均无声。游戏入口在右上角。

## 村里的心愿

选「直接看全桌」，看看黄帽子放下的碟。第一餐还没送到时，第 19 至 32 秒会提示「听听黄帽子」。若先去书房，原来的提示收起后，左上会留下一个青绿色的「心愿」。悬停片刻或用 Tab 选中，读一读小人写下的短笺。点按钮、点短笺或按 Enter 都可以走近。选在远处倾听，镜头会先回村，再去碟边。此时按 Esc 可以放弃这次返回并回全桌。减少动态模式省去这段运镜。

忙着摆东西、跟着村民、查看八景时，短笺让位。有人接过饼干，饥饿的求助就收起。若后来需要修路、照明或照顾麦田，点开相同的入口会有新的心愿。暂停页关闭故事提示可关闭入口。桌外观察与展开短笺都不会发放食物。

## 游戏

直接打开「神明的桌面-空碟-RC43.html」也可以。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰。按住右键左右拖动绕桌。把鼠标停在桌外的物件上，出现名字后向前滚动。待物品来到画面中央，右键转动观察侧面。反向滚动回到全览，中键拖动平移，Home 回到村庄。点蓝垫上的橘猫能看它伸懒腰，减少动态模式只保留红心。

从矮柜上的颜料瓶开始，绕到线轴一侧，最后到布兔背后的柜子找两件待寄的包裹。桌外还有毛线篮、旅行箱、望远镜、星球仪、书灯、卷图和柠檬茶。窄屏或有遮挡时，先换方向。桌上的道具仍按鼠标位置拉近。M 展开桌边八景，数字键 1 至 8 选景，Esc 返回。

## 构建

制作机为 Windows、Node 24 和 Python 3.14。在 Game/Prayer 安装锁定依赖 npm ci。以下命令在 SourceAssets/Production/Wishlight 执行。源码包保留历代构建依赖，缺少旧版会逐级生成。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

构建器校验 RC42 后再修改独立版本。leaf.inc、leaf.css 控制短笺，return.inc 负责先回到全桌再靠近的取景。在现有祈愿和故事提示之上读取状态，使用原有回看接口。没有开放替玩家完成祈愿的新途径。

打包时手部网格的 XYZ 分通道差分，索引按原顺序差分，写入变长整数。palm.inc 在手部首次建模时解码。构建器在输出前实际执行同一个解码器，要求还原的 66,918 字节与原件逐字节一致。顶点、朝向、蒙皮、四个嵌入块和 Three.js 许可保留。

## 复测与归档

```powershell
python web.py
python lineage.py
node glide.mjs --old
node glide.mjs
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

letters.mjs 在原版和本版走到第 50 秒，检验旧提示超时、新心愿留存与后续切换。每次点按后同步推进 220 个游戏步，定时读取相机位置。读图与截图不穿插等待，防止额外显示帧混入采样。homecoming.mjs 按游戏的动画帧回调传入时间，每 32 毫秒取一帧，录下包含界面的 400 帧操作。该片段用于看转场，性能另在未接管时钟的页面测量。

glide.mjs 在四种视窗、三个俯仰角下每 2 度记录一次。每组保留起点，比较 180 次右键转动后的桌板上沿、底部和包围盒投影。signs.mjs 验证悬停延时、寻景避让、指针不挡字、退出提示、镜头和输入不变。dolly.mjs 验证可见物件、桌上缩放和反向滚轮。视窗边缘与控件遮挡的目标不计入测量。极端俯角下，靠墙物件的镜头受房间边界限制。homecoming.mjs、film.mjs 与 close.mjs 需要本地 FFmpeg，浏览器需支持 H.264 才能播放实录。独立游戏无此依赖。

制作组在 Stillwater 保留上一版的绕桌画面与镜头轨迹，用来比对构图。离线漫游包自带全部展示画面。制作组使用 Playwright 与本机浏览器。Firefox 使用项目指定的本地版本。stalls.mjs 在同一浏览器内先跑夜晚再跑白天。probe.mjs 的 profile2 使用独立进程跟踪一次夜间收图。每条性能命令串行执行，AMD 参数仅适用制作机。lineage.py 依赖制作工作区中的原件。source.py 和 proof.py 依赖上版源码包、测试记录和预览。只构建或试玩无需这些归档工具。

这是本地候选版，未提交。不要用于两组冻结首玩。真人、目标设备、托管、授权和参赛资格仍待核实。
