# 神明的桌面 · 空碟　RC42 书房寻物册

解压「空碟书房漫游-RC42.zip」，打开 Production/Stillwater/index.html。拖动画面或按方向键绕桌，切换昼夜。选择「书房寻物册」可以对照 12 处物件的远景与近景。点图片可看原图。下方有 22 秒连续运镜、白天与夜晚两段猫窝近景。预览每 5 度取一帧，实录按游戏子帧输出，没有声音。游戏入口在右上角。

## 游戏

直接打开「神明的桌面-空碟-RC42.html」也可以。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰。按住右键左右拖动绕桌。把鼠标停在桌外的物件上，出现名字后向前滚动。待物品来到画面中央，右键转动观察侧面。反向滚动回到全览，中键拖动平移，Home 回到村庄。点蓝垫上的橘猫能看它伸懒腰，减少动态模式只保留红心。

从矮柜上的颜料瓶开始，绕到线轴一侧，最后到布兔背后的柜子找两件待寄的包裹。桌外还有毛线篮、旅行箱、望远镜、星球仪、书灯、卷图和柠檬茶。窄屏或有遮挡时，先换方向。桌上的道具仍按鼠标位置拉近。M 展开桌边八景，数字键 1 至 8 选景，Esc 返回。

## 构建

制作机为 Windows、Node 24 和 Python 3.14。在 Game/Prayer 安装锁定依赖 npm ci。以下命令在 SourceAssets/Production/Stillwater 执行。源码包保留历代构建依赖，缺少旧版会逐级生成。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

构建器校验 RC41 和 Parlor 书房基线，再将 shelves.inc 中的陈设并入原家具网格，星图绘制到既有地板材质。构建时单独压缩三个已有类的局部变量。四组内嵌文件及 Three.js 许可保留。hover.inc 对滚轮和提示复用同一组物件坐标，观察不写入镜头目标。320 毫秒后才显示提示，指针不移动时降低拾取频率。摆件不触发祈愿、剧情或计分。保留 V 俯瞰的固定绕桌距离，房间四周是场景边界。

## 复测与归档

```powershell
python web.py
python lineage.py
node glide.mjs --old
node glide.mjs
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

glide.mjs 在四种视窗、三个俯仰角下每 2 度记录一次。每组保留起点，比较 180 次右键转动后的桌板上沿、底部和包围盒投影。signs.mjs 验证悬停延时、寻景避让、指针不挡字、退出提示、镜头和输入不变。dolly.mjs 验证可见物件、桌上缩放和反向滚轮。视窗边缘与控件遮挡的目标不计入测量。极端俯角下，靠墙物件的镜头受房间边界限制。film.mjs 与 close.mjs 需要本地 FFmpeg，浏览器需支持 H.264 才能播放实录。独立游戏无此依赖。

制作组在 Viewfinder 保留上一版的绕桌画面与镜头轨迹，用来比对构图。离线漫游包自带全部展示画面。制作组使用 Playwright 与本机浏览器。Firefox 使用项目指定的本地版本。stalls.mjs 在同一浏览器内先跑夜晚再跑白天。probe.mjs 的 profile2 使用独立进程跟踪一次夜间收图。每条性能命令串行执行，AMD 参数仅适用制作机。lineage.py 依赖制作工作区中的原件。source.py 和 proof.py 依赖上版源码包、测试记录和预览。只构建或试玩无需这些归档工具。

这是本地候选版，未提交。不要用于两组冻结首玩。真人、目标设备、托管、授权和参赛资格仍待核实。
