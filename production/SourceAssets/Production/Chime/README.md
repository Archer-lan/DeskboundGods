# 神明的桌面 · 空碟　RC51 云上的来信

解压「空碟书房漫游-RC51.zip」，打开根目录的「神明的桌面-空碟-RC51.html」，或打开 Production/Chime/index.html 浏览图册。游戏需要支持 WebGL 2 的桌面浏览器。玩家单页和图册都可以离线打开。「云上的来信」是新录的 20 秒无声实机片段。图册其余七段影片、书房环视和八景画面沿用 RC50，游戏入口和 Web 包已更新到 RC51。

## 从碟子出发

点「倾听祈愿」，等孩子把碟子放好，看看他望向哪里。把桌上的东西拖到村子里。遇到困难时，左上角可以打开「心愿」。想先自己走走，可以选「直接看全桌」。

右键拖动绕桌，用滚轮推近。按 V 看整间书房，再按 M 选一处风景，数字键 1 至 8 也能选景。等镜头停稳，折页下沿就多一针金线。按 Esc 返回，按 Home 回村。在暂停手记里，可以去村民身边，也能看操作指南。浏览器允许会话存储时，可在当前标签页暂停后刷新，继续本局。

## 交付

- 玩家单页与 Web 压缩包中的 index.html 逐字节相同。Web 包另含 licenses/three.txt。
- 可配置响应头的自管服务器可以使用 Production/Chime/index.html.gz。仅在客户端接受 gzip 时响应这份字节，网址仍为 index.html。响应头使用 Content-Type 为 text/html 且字符集为 utf-8，Content-Encoding 为 gzip，Vary 为 Accept-Encoding。其他请求返回原始 HTML，不带 Content-Encoding。可核对 http.json。避免二次压缩。预压缩文件独立保存。
- 模型到齐后先准备灯光。在高画质 HTTP 入口，若声音块还在传输，复用后期处理的目标提前提交着色器编译。文件尾校验和纪念页功能都通过检查后，才挂接输入、恢复存档、正式绘制并允许进入。
- 降低动态效果时热气球静止。下载慢时可以等候，也可以选择重新载入。

## 重建

制作机使用 Windows、Node 24 和 Python 3.14。在 Game/Prayer 执行 npm ci。以下命令在 SourceAssets/Production/Chime 中运行。缺少旧版时会从上代构建器逐级重建。源码包用于重建，未包含历代实测证据、试玩录像、浏览器和展示包。

~~~powershell
node build.mjs
python suite.py
python web.py --pack
node delivery.mjs
~~~

## 制作机复测

以下命令使用本地 Chrome、Firefox、FFmpeg、美术来源台账和历代实测文件。Firefox 使用临时配置。AMD 核显测试需本机对应适配器。同名命令会更新记录，复测前可先归档。冷启动测量分别执行。

~~~powershell
python lineage.py
node startup-bench.mjs
node startup-bench.mjs --gzip
node startup-bench.mjs --gap --file=神明的桌面-空碟-RC50.html
node startup-bench.mjs --gap
node compressed.mjs --gzip --gap
node opening.mjs
python live.py
node stream.mjs
node compare.mjs
node receipts.mjs
node first.mjs
node stamps.mjs
node QA/village.mjs
python web.py
python run.py normal cold orbit road
node pulse.mjs
node pulse.mjs --amd
python album.py
python source.py
python proof.py
~~~

- 常规启动测试使用 20 Mbps 下行和 80 毫秒延迟、8 Mbps 和 150 毫秒延迟。每档五个新浏览器，冷启动后复用缓存另开页面。记录从导航到拖动饼干后游戏提交首次预览的时间。额外停传测试在 HTTP 响应写出 114,688 字节后等 1,100 毫秒再写余下部分。两组数据独立保留。
- stream.mjs 在声音块前暂停，核对慢下载、回车重试、文件中断和末段损坏。compare.mjs 在同一模拟步读出画布。两版在拖灯前开始同步手动时间与浏览器动画回调时间。实机录制、整局和常规网络测试使用浏览器原始时钟。
- opening.mjs 从首次内容绘制开始按合成帧时间戳取样。每秒 30 帧，前后两个合成帧之间沿用已收到的画面。影片没有音轨。live.py 从解压包按真实速度跑完运粮局，记录 Web Audio 混音后的采样，无法证明扬声器听感或授权。
- album.py 从已核对散列的 RC50 展示包中复用旧画面，加入新影片和入口，重新解压并对比。source.py 用上代源码包生成独立源码包，再从临时目录重建玩家 HTML、Web 包和预压缩文件。proof.py 对照产物和记录，写入 verified.json。常规档均通过，额外停传挑战中原始 HTML 仍会超出 6 秒，因此严格核验在输出证据后返回非零。

两组首次玩家记录、目标设备、实际托管、声音授权和赛期资格仍待核实。未发布、未提交。
