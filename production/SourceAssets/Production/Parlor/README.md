# 神明的桌面 · 空碟　RC40 书房里的小住客

解压「空碟书房漫游-RC40.zip」，打开 Production/Parlor/index.html。左右拖动实景或按方向键绕桌，切换昼夜。点「看旧版」原地对照上版。两版均从游戏画布采样，同一角度、时段的模拟步和镜头一致，每 5 度一张。每转一圈会回到第一张的时间点。下方「火车开过猫窝」有日夜两段近景实录。预览图只供查看，互动请在游戏里操作。

游戏可直接打开包内的「神明的桌面-空碟-RC40.html」，或单独解压 Web 包。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰，按住右键左右拖，滚轮拉近。按 M 标出景点，1 到 8 走近，Esc 返回。全览时，在蓝垫子上点橘猫，它会抬头伸爪。按住中键向右上拖，平移到桌子左前角，滚轮拉近。开启减少动态时，只显示安静的红心。这个小彩蛋不会改变村民的祈求、结局或八景进度。拉灯罩旁的红绳切换昼夜。

## 场景与构建

在 Game/Prayer 用 npm ci 安装锁定的依赖。以下命令在 SourceAssets/Production/Parlor 运行，制作机为 Windows、Node 24 和 Python 3.14。源码包保留历代构建依赖。缺少上版时会逐级构建。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

build.mjs 校验 RC38、RC39 单页后，从未二次压缩的 RC38 脚本装配，使用 TypeScript 5.9.3 定位原项目中 36 个函数，用 esbuild 0.28.2 局部压缩。保留 Three.js 及全部四组内嵌文件。room.inc 生成地面与墙面的纹理，按照相机视线在房间坐标中投影，俯瞰时避开近侧墙。家具和橘猫合为一个网格，材质依据模型分区和模拟时间驱动猫的头、耳、前腿、爪、尾巴和呼吸。书柜、两套窗景、茶桌、观星角使用近似光照和接触阴影。窗外是绘制的远景，不能进入。近侧墙采用剖开显示，竖屏裁剪范围按远侧家具留量。没有加入外部下载、额外音乐或模型请求。

## 制作组复测

```powershell
python web.py
node walk.mjs
node tilt.mjs
node kitten.mjs
node close.mjs
node orbit.mjs
node sweep.mjs
node pins.mjs
node keys.mjs
node QA/village.mjs
node input.mjs
node arc.mjs
node tour.mjs
python run.py orbit road
node pulse.mjs
node pulse.mjs --amd
python lineage.py
node gallery.mjs
python source.py
python proof.py
```

浏览器测试需要本机浏览器与 Playwright。Firefox 使用项目指定的本地版本，AMD 参数仅适用制作机，两轮性能测试应各自单独运行。lineage.py 在制作工作区核对模型和声音原件。tilt.mjs 在 28° 和 78° 两端逐次验证 8 个方向，--old 参数可采集 RC39 对照。kitten.mjs 验证轻点、连点、恢复、右键绕桌和 Home。close.mjs 用中键及滚轮进入近景，用本地 FFmpeg 将 20 Hz 模拟的原生子帧编码为两段 40 fps、各 3.6 秒的无声实录，不进入游戏包。预览依赖 RC39 的同角度图，可在 Hearthside 执行 node orbit.mjs 生成。source.py、proof.py 在制作机上利用旧版源码包、镜头记录及当前测试证据复建游戏和核对预览包。单独构建与试玩无须运行这些归档工具。

这是本地联调版本，未发布。两组正式首玩只用原冻结入口，设备、托管、授权及赛期资格仍待复核。