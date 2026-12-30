# 神明的桌面 · 空碟　RC32

这是《空碟》的本地候选。解压后在有键鼠、支持 WebGL 2 的电脑上打开「神明的桌面-空碟-RC32.html」。不需要安装其他软件。验收包内的 Production/Spindle/index.html 收录了有声实录、七处小景、昼夜互动地图和镜头对照。图册会提前揭晓发现，不给正式首玩者看。未提交或上传。

## 在桌边走一圈

选「直接看全桌」或等开场结束。按 V 俯瞰整张书桌，选「看看桌边」。按方向键切换景点，也可以直接点想看的物件。轻点近景里的主角，重看这段小表演。Esc 原路返回。Home 回到村庄。

- 左上厚书的鸟巢里，有三颗还没醒来的星星。沿着水杯往下，能找到一串沾上颜料的脚印。
- 左前方的针线篮旁，小兔坐在绣绷上。它把最后一颗星绣在了针尖。
- 沿着铁轨经过红邮筒。右前方，星象仪把七颗星连成一只勺子。关灯后再去看看太阳。
- 一只小鼠躲在果酱派和墨水瓶之间。最后看看后排的城堡，小兔正搭热气球出发。

桌边小景只改变镜头和表演。村里的时间、生产和运输照常进行。轻点村民跟拍，滚轮拉近，长按约 0.4 秒向他打招呼。选中物件后再点一下放好，或直接拖动。右键或 Esc 收回，端杯时按住空格倒水。暂停后可以从手记重看本局经历。刷新恢复需要同一标签页可用的会话存储。

## 构建

源码包解压，在 Game/Prayer 执行 npm ci。进入 SourceAssets/Production/Spindle，使用以下命令。开发机为 Windows、Python 3.14 和 Node 24。

```powershell
python build.py
python suite.py
python web.py --pack
node meter.mjs --build
```

build.py 核对 RC31，缺少旧版时由上游构建链补齐。它还验证逆向还原和文件大小。workshop.inc 是新增三处景点的几何、光照和动作。route.inc 负责换景轨迹，nav.css 负责站位提示与短窗适配。suite.py 从冻结版本生成兼容的测试程序并补充本轮的访问路径。

## 内部复测

用 CHROME、DBG_FIREFOX 和 TEST_BROWSER 指定 Chrome、已验证的 Firefox 162.0.2 及 Edge 可执行文件。录制需要 ffmpeg 和 ffprobe。浏览器使用临时配置，嵌入和跨浏览器测试会启动本地临时服务。性能录制与影片录制各自单独运行。

```powershell
python web.py
python host.py
node tour.mjs
node arc.mjs --old
node arc.mjs
node QA/village.mjs
node fingers.mjs
node input.mjs
node scale.mjs
node history.mjs
node tracking.mjs
node lens.mjs --full
node portraits.mjs
node pour.mjs
node first.mjs
node recover.mjs
python run.py
node meter.mjs
node pulse.mjs
python master.py
python proof.py --page
node gallery.mjs
```

tour.mjs 走日间、夜里、精简渲染和竖窗减少动态四条路径。arc.mjs 在键盘换景段暂存浏览器的下一次绘制回调。游戏自带的手动时钟按每步 50 毫秒推进并绘制，逐步记录取景，核对第一段全程的偏航角、模拟步数和待处理回调。之后恢复实时回调再测连续换向、返回、刷新和遮挡。RC31 与 RC32 的对照从同一站出发，在同一模拟步取样。轨迹指标只描述这段运动。性能测试使用独立诊断页，F8 读取数据，不能代表所有设备。pulse.mjs 另外启动三个 Chrome 进程，普通入口、不录屏，对照换景时的真实输入、景名切换和动画回调。

master.py 调用 journey.mjs，走普通入口并按真实时间操作。音频只取自游戏混音输出，不使用麦克风或系统音量。依据起录偏移对齐声音，保持视频流并复核静音边界。编码输出 60 fps，不能据此推断渲染帧率。原始参数保存在 Seven.json，音画复核在 sync.json。实录仅用于内部审片。

原项目归档环境保留了 RC31 源码包。python source.py 在临时目录从源码复建 HTML、Web ZIP 及独立性能页。python proof.py 核验记录和文件摘要，再对解压副本重复离线测试。正常构建不依赖这两个归档步骤。

## 验收边界

Production/Spindle/release.json 汇总本机结果，checksums.json 列出验收副本内除自身外的文件摘要。Web ZIP 仅含 index.html 与 licenses/three.txt。源码包与验收包供内部使用。

R4a 与 S1.1 使用不同人群及各自冻结入口。真人反馈、Iris Xe、UHD 620、实体键鼠、扬声器、平台托管、授权与赛期资格仍需独立确认。
