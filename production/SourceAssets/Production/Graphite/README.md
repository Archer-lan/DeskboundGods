# 神明的桌面 · 空碟　RC34

这是《空碟》的本地候选。解压后在有键鼠、支持 WebGL 2 的电脑上打开「神明的桌面-空碟-RC34.html」。不需要安装其他软件。验收包内的 Production/Graphite/index.html 收录了搭桥有声实录、粮车往返近景、桌边七景昼夜地图和八组交互对照。图册会提前揭晓发现，不给正式首玩者看。未提交或上传。

## 星星铺成的桥

拿起下方的黄铅笔，滚轮转向。按住 Shift 配合滚轮可微调，Q 和 E 每次快转 45°。注意笔尖的红箍和笔尾的青箍。真正承力的是两道箍线之间的直段。看两端压住的岸边，听放下时的声音。松手后，一端掉进水里也能再捞起来。点取时再点一次即可放下。按 Esc 收回预览。

把台灯转向小路，等红头巾把车推到桥上。轮边的亮光跟着车走。如果已经摆好了桥，想改动时要给正在通行的人车让路。

## 掰一块给你

等黄帽子放下小碟。点右后方的饼干，或从盒边拖出一块。拿起来以后，金边托板下的星星就露了出来。移动时看饼干下面的影子，等小碟旁显示「放到碟里」再点一下。如果是拖动，松手就行。

- 按 Esc 收回。如果你在水面上松手，饼干也会回去。点取后误点水面，手里那一块仍可继续拿着。
- 也能先把它搁到空桌面上，再将同一块交给双辫子。她会分给全村人。
- 想看清断面，可以把鼠标指向饼干盒，用滚轮拉近，再按住中键平移，直到盒子在画面中央。按 Home 回村。

## 在桌边走一圈

选「直接看全桌」或等开场结束。按 V 俯瞰整张书桌，选「看看桌边」。按方向键切换景点，也可以直接点想看的物件。轻点近景里的主角，重看这段小表演。Esc 原路返回。Home 回到村庄。

- 左上厚书的鸟巢里，有三颗还没醒来的星星。沿着水杯往下，能找到一串沾上颜料的脚印。
- 左前方的针线篮旁，小兔坐在绣绷上。它把最后一颗星绣在了针尖。
- 沿着铁轨经过红邮筒。右前方，星象仪把七颗星连成一只勺子。关灯后再去看看太阳。
- 一只小鼠躲在果酱派和墨水瓶之间。最后看看后排的城堡，小兔正搭热气球出发。

桌边小景只改变镜头和表演。村里的时间、生产和运输照常进行。轻点村民跟拍，滚轮拉近，长按约 0.4 秒向他打招呼。选中物件后再点一下放好，或直接拖动。右键或 Esc 收回，端杯时按住空格倒水。暂停后可以从手记重看本局经历。刷新恢复需要同一标签页可用的会话存储。

## 构建

源码包解压，在 Game/Prayer 执行 npm ci。进入 SourceAssets/Production/Graphite，使用以下命令。开发机为 Windows、Python 3.14 和 Node 24。

```powershell
python build.py
python suite.py
python web.py --pack
node meter.mjs --build
```

build.py 核对 RC33，缺少旧版时由上游构建链补齐。它还验证逆向还原和文件大小。ferrule.inc 在 PR03 的黄色直段上加烫金星纹。landing.inc 处理两岸接触、倾斜、落水与通车时的亮光。与玩家直接交互的仍是原模型。中文字符改用等价的 UTF-8 表达，构建时反向展开核对。suite.py 复用冻结版本的图册和核心测试。

## 内部复测

用 CHROME、DBG_FIREFOX 和 TEST_BROWSER 指定 Chrome、已验证的 Firefox 162.0.2 及 Edge 可执行文件。录制需要 ffmpeg 和 ffprobe。浏览器使用临时配置，嵌入和跨浏览器测试会启动本地临时服务。性能录制与影片录制各自单独运行。

```powershell
python web.py
python host.py
node tour.mjs
node crossing.mjs --old
node crossing.mjs
node tide.mjs
node freight.mjs
node arc.mjs --old
node arc.mjs
node slice.mjs --old
node slice.mjs
node reuse.mjs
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
python master.py
python proof.py --page
node gallery.mjs
```

crossing.mjs 在五组条件下复现两岸搭接、落水、取回、取消、空车和满载回程。通过游戏内置手动时钟核对新旧版的相同输入。tide.mjs 单独复制单页，只读观测笔身局部坐标、水位、泡沫和接触阴影。测试通过端杯、按住空格和松手改变水位。观测代码不在交付游戏内。freight.mjs 从相同单页取两段无声画面，空车和满载各一段，省略装粮等待。游戏每秒模拟 20 步，每步用游戏自带的子帧接口取三个画面，未改输入、事件或角色状态。

tour.mjs 走日间、夜里、精简渲染和竖窗减少动态四条路径。arc.mjs 以 20 Hz 逐步采样新旧版的七段换景。两版使用相同的七景镜头曲线，在五种窗口分别检查焦点、取景、朝向、连续换向和返回。slice.mjs 通过游戏内置手动时钟重放 RC33 与 RC34 的掰取、取消、经过屋顶、落水拒绝和落碟或入篮。reuse.mjs 先把饼干放远，再次取用，取消后复取、拖回碟中。两个新测试均直接使用构建后的游戏文件。图册只比较相同模拟步的动作结果。性能测试使用独立诊断页，F8 读取数据。

master.py 调用 journey.mjs，走普通入口并按真实时间操作。音频只取自游戏混音输出，不使用麦克风或系统音量。依据起录偏移对齐声音，保持视频流并复核静音边界。编码输出 60 fps，不能据此推断渲染帧率。原始参数保存在 Starbridge.json，音画复核在 sync.json。实录仅用于内部审片。

原项目归档环境保留了 RC33 源码包。python source.py 在临时目录从源码复建 HTML、Web ZIP 及独立性能页。python proof.py 核验记录和文件摘要，再对解压副本重复离线测试。正常构建不依赖这两个归档步骤。

## 验收边界

Production/Graphite/release.json 汇总本机结果，checksums.json 列出验收副本内除自身外的文件摘要。Web ZIP 仅含 index.html 与 licenses/three.txt。源码包与验收包供内部使用。

R4a 与 S1.1 使用不同人群及各自冻结入口。真人反馈、Iris Xe、UHD 620、实体键鼠、扬声器、平台托管、授权与赛期资格仍需独立确认。
