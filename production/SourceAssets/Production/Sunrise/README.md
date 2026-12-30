# 神明的桌面 · 第一章《空碟》　RC20

本机试玩与复验，阶段五第 17–19 步。没有发布或提交。下文和图册含解法与结局。两组首次体验仍分别使用冻结的 R4a 和 S1.1。

## 打开这一版

解压验收包，在桌面浏览器打开根目录的「神明的桌面-空碟-RC20.html」。若有本版进度，可从暂停手记重新开局。各候选版本的存档分开保存。

- 在标题上停一会儿，看孩子低头望碟底。点「倾听祈愿」跟他走到村子中央。想直接接手可点「直接看全桌」。减少动态效果会略过这段跟拍。
- 按 V 俯瞰。按住右键绕桌，中键平移，滚轮拉近。沿着轨道找邮筒、包裹和针线篮，看看书顶和果派旁各住着谁。Home 回村。
- 打开 Production/Sunrise/index.html 可以看九个镜头、三条结局、对应的交互与计时记录。保留目录结构，所有链接均在本机。
- Web 包只有 index.html 和 licenses/three.txt。测量代码、原始模型、验收材料与浏览器都未放入游戏包。

## 本轮改动

横屏从孩子侧前方取景，竖窗把标题与双手分在上下两区。头部朝向、眨眼和望向碟子的动作只在开场生效。沿用 Tripo 的 RT01 模型，在蓝釉圈上绘制金色麦粒与星纹，远处逐渐退去。手上、台座和桌边沿用同一套材质规则。未增加可拾取物件，未改变村民的日程、解谜答案和结局。

开场沿原有 60 步的行走路线移动。视点沿成像平面补偿横向偏差，按角色显示插值对齐前一逻辑步。转身、俯仰、拉远都保留原来的起止落点与交互入口。镜头移交后可手动绕桌。标题沿用三维景深，移除其上叠加的实时模糊。暂停手记以调暗背景保持对比度。保留入场预编译，避免把等待挪到第一次抓取。

## 重建与复验

源码包需要 Python 3.11 以上、Node 24 和当前锁文件。解压后在 Game/Prayer 执行 npm ci。以下命令在 SourceAssets/Production/Sunrise 执行。验收包和单文件游戏不需要开发环境。

1. 依次执行 python build.py、python prepare.py。前者复用 Compass 的构建和 Linen 的结尾承接，后者从保留的测试模板生成 RC20 的检查程序。只打包可再执行 python web.py --pack。修改游戏后须重新生成脚本，并核对压缩变量与 probe.mjs 挂点。
2. python web.py 会先生成 Web 包，再将其解压到临时目录，在本机嵌入环境运行。随后执行 node QA/village.mjs、node QA/queue.mjs。通过 CHROME 指定 Chrome 可执行文件。
3. node open.mjs 保留七种尺寸与减少动态效果模式的画面、构图和推进记录。node open.mjs --quick --old 复拍上版。node handoff.mjs 检查开场暂停、刷新续接、键盘和右键接管。固定步长为 20 Hz，换算的是画面坐标变化。
4. 使用 Mozilla 官方 Windows 64 位 Firefox 162.0.2，将 DBG_FIREFOX 设为 firefox.exe 的完整路径。程序会核对 SHA-256。先执行 python run.py，解压后在七个临时配置中回放，并与 Chrome 核对三条路线。若只重测某一组，可用 python run.py orbit 等，全部组完成后执行 python Mozilla/check.py。浏览器需要单独准备。
5. 单独执行 node flight.mjs original-6-hold game-1-hold game-2-hold original-7-hold。四轮按旧、新、新、旧顺序，用临时副本观测 Firefox 动画帧及 WebGL。就绪后停留约 2.1 秒，激活主按钮，等开场结束，拖饼干至碟子，等六人分完，俯瞰后回村。标题统计到发出点击指令后 1.2 秒，分餐统计从拖动指令到六人吃完。数值含调度开销。
6. 依次执行 node drive.mjs fine、node metrics.mjs road-fine。在 Chrome 用计时副本和游戏常速完整走一次运粮路线，下载回信并重新开局。观测代码可逆，插入后按逆序移除并逐字节比对。统计前台相邻绘制提交间隔，单列暂停和恢复首帧。时间线在 road-fine/timeline.json.gz。与上一步分开运行，避免互相干扰。
7. 使用 FFmpeg 和 ffprobe，单独执行 node reel.mjs、node mix-audit.mjs。普通页面以真实时间运行，采集浏览器合成画面与游戏内部立体声，按时间戳输出为每秒 60 帧，再解码双声道复核。没有录制设备或麦克风。
8. 工程内的归档流程使用已核验的 RC19b 源码包。python source.py 合并新增源码，解压后重建 HTML 与 Web 包并逐字节核验。再按顺序执行 python proof.py、node page.mjs、python proof.py --zip 生成图册、验证链接并复读验收包。验收包内 Production/Sunrise/checksums.json 可用于核对随包记录。重建游戏只需第 1 步。

## 适用范围

这些都是本机脚本与画面复核。无头浏览器中的回调或提交时间无法直接说明显示器、扬声器或玩家体感。普通桌面窗口、Iris Xe 和 UHD 620、正式托管及全屏与下载、扬声器试听、两组独立首次体验、素材与参赛授权、赛期仍需分别确认。

