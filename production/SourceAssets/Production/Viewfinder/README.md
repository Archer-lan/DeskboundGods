# 神明的桌面 · 空碟　RC41 绕着书桌走一圈

解压「空碟书房漫游-RC41.zip」，在本地打开 Production/Viewfinder/index.html。拖动画面或用左右方向键绕桌，切换昼夜。「看旧版」保留方向和时刻。下方有 22 秒连续运镜、白天与夜晚两段猫窝近景。预览以每 5 度一帧的方式浏览，实录用游戏子帧输出。游戏入口在右上角。

## 游戏

也可以直接打开「神明的桌面-空碟-RC41.html」。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，V 进入俯瞰。保持俯角不变时，右键绕桌不会改变镜头距离。长边正对玩家时，村庄在全览中比旧版小，开场和日常操作视角不变。

将鼠标移到蓝垫上的猫，连续向前滚动，等它到画面中央。点一下看它伸懒腰，减少动态模式只保留红心。完成拉近后按住右键水平转动，可以绕猫窝看。中键拖动可以自己构图，反向滚动回到全览，Home 回到村庄。也可以尝试布兔、茶桌、星球仪、望远镜、卷图、线篮、书灯和旅行箱。换方向看清被桌面遮挡的物件再拉近。桌上的道具仍按鼠标位置拉近。M 打开原有桌边八景，数字键 1 至 8 选景，Esc 返回。

## 构建

制作机为 Windows、Node 24 和 Python 3.14。在 Game/Prayer 安装锁定依赖 npm ci。以下命令在 SourceAssets/Production/Viewfinder 执行。源码包保留历代构建依赖，缺少旧版会逐级生成。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

构建器验证 RC40，更新摄影机函数，四组内嵌文件和 Three.js 许可保持原样。frame.inc 用 38 × 26 桌板的外接圆和桌沿厚度取景，水平旋转与镜头距离解耦。detail.inc 通过指针射线与摆件高度平面的交点选取近景。先检查射线有无穿过桌面。只在全览和桌外区域启用，按比例靠近，手动平移时释放。房间四周是场景边界，可转动取景，窗外不能进入。没有修改祈愿、剧情和计分。

## 复测与归档

```powershell
python web.py
python lineage.py
node glide.mjs --old
node glide.mjs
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
node pulse.mjs
node pulse.mjs --amd
python source.py
python proof.py
```

glide.mjs 在四种视窗、三个俯仰角下每 2 度记录一次。每组保留起点，比较 180 次右键转动后的桌板上沿、底部和包围盒投影。dolly.mjs 验证可见物件、桌上缩放和反向滚轮。视窗边缘与控件遮挡的目标不计入测量。极端俯角下，靠墙物件的镜头受房间边界限制。film.mjs 与 close.mjs 需要本地 FFmpeg，浏览器需支持 H.264 才能播放实录。独立游戏无此依赖。

预览需在 Parlor 生成上一版的绕桌画面和镜头轨迹。制作组使用 Playwright 与本机浏览器。Firefox 使用项目指定的本地版本。两轮性能检查单独执行，AMD 参数仅适用制作机。lineage.py 依赖制作工作区中的原件。source.py 和 proof.py 依赖上版源码包、测试记录和预览。只构建或试玩无需这些归档工具。

这是本地候选版，未提交。不要用于两组冻结首玩。真人、目标设备、托管、授权和参赛资格仍待核实。
