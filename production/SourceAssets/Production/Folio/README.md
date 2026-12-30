# 神明的桌面 · 第一章《空碟》　RC22

阶段五，步骤 17–19 的本地候选。沿用 RC21 的村庄和运镜，独立存档，旧版仍可打开。两组真人首玩分别继续使用 R4a 与 S1.1。没有上传或发布。图册、实录、路线截图含解法。

## 试玩

在桌面浏览器里打开验收包根目录的「神明的桌面-空碟-RC22.html」。点「倾听祈愿」看孩子捧着碟子走进村庄，或点「直接看全桌」。

- 按 V 俯瞰。右键绕桌，滚轮朝指针拉近，中键平移，向外退到最远可以看见四个桌角。Home 回村。拿着铅笔时滚轮旋转物件，Shift 微调。
- 在手记里留一张明信片。等到六个人坐下，把第七份送到你面前，收下它，再打开留念，背面就有信了。晚饭的来源和送餐的人会写进信里。重新开局前如需保留当前回信，请先保存并检查下载。
- 点纸面或「细看」进入大图。滚轮缩放，拖动纸面。单击在整张和原大之间切换，键盘可用加减、方向键、0 和 1。T 或「读字」切换排版，Esc 逐层返回。放大、平移和读字都不会改写照片或推进晚餐。
- 「保存」向浏览器请求下载当前一面的 PNG。请以浏览器下载记录为准。嵌入页可能关闭全屏、存储或下载。下载受限时仍可在原页查看。
- 解压完整验收包，打开 Production/Folio/index.html，按章节观看实录，切换七处昼夜特写，或翻看三封原图。Web 包仅有 index.html 与 licenses/three.txt。

## 构建与复测

本机使用 Windows、Python 3.14 和 Node 24。仅试玩不需要开发工具。源码解压后在 Game/Prayer 执行 npm ci，再进入 SourceAssets/Production/Folio。

1. 依次运行 python build.py、python prepare.py、python web.py --pack。首次会按上一版的构建链重建 RC21，核对原件摘要。构建后反向还原字节，检查差异范围。viewer.html、viewer.css、viewer.js 只随游戏本体内嵌，放大时复制当前画布，收起释放副本。保存始终取自游戏原图。
2. 设 CHROME 为本机 Chrome 程序路径。执行 node open.mjs、node open.mjs --quick --old、node handoff.mjs、node steer.mjs，检查开场、接管、四个朝向的往返以及拿着物件时的滚轮。执行 python web.py、node QA/village.mjs、node QA/queue.mjs。letter.inc 检查三条晚餐路线的原件、下载、排版和返回后的时间及事件。
3. 执行 python host.py。它从 Web 包中解出入口并核对原件，在本机不同端口放置外页和 640 × 360 的游戏框。分别检查允许全屏及下载、关闭全屏及下载和存储的情况。对照上版需保留其 Web 包与记录，执行 python host.py Loupe。
4. DBG_FIREFOX 指向项目锁定的 Firefox 162.0.2 Windows 64 位版本。执行 python run.py，用临时配置测试七组场景，三条完整路线对照 Chrome。普通入口使用正常时钟，剧情复测使用每秒 20 步的手动时钟。执行 node native.mjs 在临时静音的默认窗口里检查绕桌、读字、焦点及刷新续玩，运行时会临时取得焦点。
5. 本机 AMD Radeon(TM) Graphics 专项用 node return.mjs，以 DXGI 枚举的标识在临时 Chrome 进程中选择适配器。使用正常时钟，测量暗桥和绕桌两次按 Home 后、看明信片和恢复时的浏览器动画回调间隔。其他显卡不执行这个专项，也不能直接拿这个指标当显示器帧率。
6. 备好 FFmpeg 和 ffprobe 后，单独运行 node reel.mjs、node mix-audit.mjs。本地实录按实际时间采集画面及游戏内双声道，按时间戳转换为每秒 60 帧，可能重复帧。独立计数输入与游戏输出隔离。手记暂停时，如输出总线没有声道，按实际采样时钟记为静音并在 reel.json 的 audio.counter.silent 中列出区间。复核会拒绝出现在暂停范围以外的声道空缺。原始间隔见 reel.json。没有录制系统音频或麦克风。
7. 本机归档使用上一版源码包及已核验的浏览器记录。python source.py 在新目录从源码包重建，逐字节核对 HTML 和 Web 包。运行 python proof.py、node page.mjs、python proof.py --zip 生成图册并检查链接和验收包。Production/Folio/checksums.json 提供复核摘要。

本机自动复测不能签收真人首玩、实体键鼠与扬声器、目标 Intel 集显和比赛平台。保留 RC20b 的一次 AMD 集显回村停顿，需在目标设备复测。授权、披露、赛期和实际提交需单独确认。
