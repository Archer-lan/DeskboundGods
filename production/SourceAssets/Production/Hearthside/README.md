# 神明的桌面 · 空碟　RC39 窗边的书房

解压「空碟书房漫游-RC39.zip」，打开 Production/Hearthside/index.html。左右拖动实景或按方向键绕桌，切换昼夜。点「看旧版」原地对照上版。两版均从游戏画布采样，同一角度、时段的模拟步和镜头一致，每 5 度一张。每转一圈会回到第一张的时间点。

游戏可直接打开包内的「神明的桌面-空碟-RC39.html」，或单独解压 Web 包。使用支持 WebGL 2 的桌面浏览器。点「直接看全桌」，按 V 俯瞰，按住右键左右拖，滚轮拉近。按 M 标出景点，1 到 8 走近，Esc 返回。窗户、家具和猫不参与道具选取或剧情。拉灯罩旁的红绳切换昼夜。

## 场景与构建

在 Game/Prayer 用 npm ci 安装锁定的依赖。以下命令在 SourceAssets/Production/Hearthside 运行，制作机为 Windows、Node 24 和 Python 3.14。源码包保留历代构建依赖。缺少上版时会逐级构建。

```powershell
node build.mjs
python suite.py
python web.py --pack
```

build.mjs 对照冻结的 RC38，使用 TypeScript 5.9.3 定位原项目中 19 个函数，用 esbuild 0.28.2 局部压缩。保留 Three.js 及全部四组内嵌文件。room.inc 生成地面与墙面的纹理，按照相机视线在房间坐标中投影，俯瞰时避开近侧墙。家具合为一个实体网格，手绘接触阴影与光照近似，猫背随模拟时间小幅起伏，减少动态时静止。没有加入外部下载、额外音乐或模型请求。

## 制作组复测

```powershell
python web.py
node walk.mjs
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

浏览器测试需要本机浏览器与 Playwright。Firefox 使用项目指定的本地版本，AMD 参数仅适用制作机，两轮性能测试应各自单独运行。lineage.py 在制作工作区核对模型和声音原件。预览依赖 RC38 的同角度图，可在 Cartography 执行 node orbit.mjs 生成。source.py、proof.py 在制作机上利用旧版源码包、镜头记录及当前测试证据复建游戏和核对预览包。单独构建与试玩无须运行这些归档工具。

这是本地联调版本，未发布。两组正式首玩只用原冻结入口，设备、托管、授权及赛期资格仍待复核。