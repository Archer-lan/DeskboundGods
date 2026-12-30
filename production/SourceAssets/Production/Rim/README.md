# 神明的桌面 · 第一章《空碟》　RC20c

Windows 桌面浏览器本地候选。保留 RC20b 对照，独立版本号。图册与录像包含剧情提示。真人首玩继续分别使用 R4a 与 S1.1 及两组互不重叠的新玩家。没有发布、上传或提交。

## 试玩与看图

解压验收包，保持原目录结构。打开根目录的「神明的桌面-空碟-RC20c.html」。点「倾听祈愿」跟着捧碟的孩子走，或点「直接看全桌」。按 V 俯瞰，按住右键绕桌，中键平移，滚轮拉近，Home 回到村庄。想收回还在手里的道具，按 Esc。

Production/Rim/index.html 有九幅游戏画面、带声音的实录、三条结局和「沿着灯串，找一圈」。点数字或名称看七处桌边特写，同一位置可切换白天与夜晚。整桌和特写来自同一张实机截图，放大看的是原画中的局部。按原图链接可离线打开完整画面。桌边数字只在图册显示。

Web 包只有 index.html 和 licenses/three.txt。单文件游戏及图册均不依赖开发环境。游戏之外的文档、测试、图片、录像和源代码单独存放。

## 这一版改了什么

沿用 RC20b 的村民分工、布景、材质程序共享、镜头和游戏规则。旧版在半尺寸接触阴影的顶边和右边，会从同一深度位置算出长度为零的方向。现在把坐标限制到实际纹理内，用内侧相邻点重建边界方向。兼顾奇数和偶数尺寸。build.py 检查四个唯一替换，分别用于阴影坐标、内侧差分、版本标记和记录文件名。反向替换必须得到逐字节相同的 RC20b。

两种画质各对照 18 对固定画面。相机、游戏步、预览、光照与进食须相同。精细画质在最上和最右六个像素以外逐通道一致，兼容模式全图差异不超过 2/255。固定在第 277 步拖饼干时，直接读屏和分层读屏各用六组、每组 40 次重绘对照各组首帧。采样范围是画面右侧 24 列。两种读取下最终画面均无变化。分层读取中接触阴影通道自身仍有最高 1/255 的变化。分层读取增加了同步，不用于评估性能。

## 从源码重建

源码包依赖 Python 3.11 以上、Node 24、npm 及锁文件。解压后到 Game/Prayer 运行 npm ci，再到 SourceAssets/Production/Rim 运行下列步骤。开发环境中 Chrome 由 CHROME 指定。Firefox 使用项目已核验的官方 Windows 64 位 162.0.2，DBG_FIREFOX 指向 firefox.exe。浏览器和 FFmpeg 均另备。

1. python build.py 从归档源码重建 RC20b，核对 SHA-256 后构建 RC20c。python prepare.py 准备对照与报告程序。python web.py --pack 打包。重建游戏至此即可。
2. python web.py 在本机打开解压版进行嵌入、焦点、存储和故障恢复检查。node QA/village.mjs 回放六组玩法。node QA/queue.mjs 采样站位。node open.mjs 复查七种尺寸和减少动态效果，node open.mjs --quick --old 复拍 RC20 的开场，node handoff.mjs 复查四种接管。
3. node edge.mjs、node stages.mjs、node pixels.mjs 依次复查边缘稳定性、分层读数与 36 对固定画面。保留两档的原图摘要及三组无损图片。边缘检查使用 1664 × 936 绘制缓冲。兼容模式由 ?low 触发。
4. python run.py 以七组临时配置分别运行解压入口和本机 HTTP，在 Firefox 无头模式检查开场、拖放、暂停、恢复、视角和剧情。三种结局再与 Chrome 比对。剧情使用每秒 20 步的可控游戏时钟，标题和普通入口使用浏览器时钟。
5. 在本机 AMD Radeon(TM) Graphics 集显上运行 node QA/radeon.mjs、node metrics.mjs road-lite。只对该 Chrome 进程选择适配器，核对实际 WebGL 渲染器。游戏按常速运行，从菜单切换轻量，统计前台连续绘制提交间隔，暂停及恢复首帧分列。时间线位于 road-lite/timeline.json.gz。观测副本在插入后逆向还原并核对原文。相同型号以外的设备需要单独适配和复验。
6. 单独运行 node reel.mjs 和 node mix-audit.mjs。实录用浏览器合成画面与内部双声道录制，按真实时间重采样至每秒 60 帧，包含重复帧，采集间隔见 reel.json。无麦克风或系统录音。解码检查和实体扬声器试听分开记录。
7. 本机归档使用已锁定的上一版源码包。python source.py 在临时目录解压新源码并重建，逐字节复核 HTML 和 Web 包。python proof.py 生成图册，node page.mjs 检查四种窗口与互动，python proof.py --zip 复核并归档。验收包内 Production/Rim/checksums.json 列出文件摘要。

## 仍待确认

RC20b 曾在 AMD 集显暂停、继续并按 Home 回村后记录到一次 222 毫秒间隔，跳过一个 50 毫秒模拟步。复现记录单独保留。RC20c 的常速实机记录见本版图册和 summary.json。单次通过不能排除偶发停顿。

RC20b 另测过 Firefox 普通窗口和 RTX 5070 常速整局。本版按自己的记录验收。尚需真人操作与两组独立首玩、Intel Iris Xe 和 UHD 620、实体扬声器、正式托管嵌入与全屏下载、素材及比赛授权、赛期和披露核对。
