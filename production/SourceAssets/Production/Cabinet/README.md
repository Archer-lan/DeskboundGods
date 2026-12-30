# 神明的桌面 · 空碟　RC53　书房四角

解压「空碟书房漫游-RC53.zip」。打开根目录的「神明的桌面-空碟-RC53.html」可直接试玩。打开 Production/Cabinet/index.html 可翻看三张封面和昼夜书房，在「空碟」「归途」「星光」间点击或用左右键切换。点「漫游书房」可直接旋转观察桌子四周，点「进入游戏」可玩同一份单页。离线图册的封面、环视、柜上八件器物和两段 20 秒无声实录使用 RC53。其余七段影片、早期十二处寻物图与八景画面沿用 RC50，旧图里的柜子与本版有区别。

## 看清四面柜子

点「直接看全桌」，按 V 进入书房。等镜头停稳，把鼠标停在器物上约三分之一秒。等「C 看正面」出现，按 C 靠近。再按一次回到刚才的角度。如果别的角度有物件被角落的按钮挡住，按住右键横向转动一下，再指向它。也可以直接滚轮推近，用右键换角度。主动操作相机将结束正面取景，Home 回村。减少动态模式直接切到目标机位。走近这些物件不会代替玩家回应心愿或改变剧情。

| 柜子 | 物件 | 观察细节 |
| --- | --- | --- |
| 观星书架 | 月相钟、观星图册、小沙漏 | 秒针与摆锤、红色书签、落砂 |
| 画室 | 山湖画架、调色笔筒 | 白帆、远山、笔尖颜色 |
| 针线柜 | 玫瑰绣绷、草莓针插 | 花瓣外的针脚、五枚珠针 |
| 邮柜 | 飞翼信箱 | 旗子、蜡封与信箱旁的包裹 |

## 从碟子出发

点「倾听祈愿」，等孩子把碟子放好，看看他望向哪里。把桌上的东西拖到村子里。遇到困难时，左上角可以打开「心愿」。想先自己走走，可以选「直接看全桌」。

右键拖动绕桌，用滚轮推近。按 V 看整间书房，再按 M 选一处风景，数字键 1 至 8 也能选景。等镜头停稳，折页下沿就多一针金线。按 Esc 返回，按 Home 回村。在暂停手记里，可以去村民身边，也能看操作指南。浏览器允许会话存储时，可在当前标签页暂停后刷新，继续本局。

## 交付

- 桌面浏览器需支持 WebGL 2 与 DecompressionStream。托管页面需允许本页内联脚本执行，包含在页面中还原的固定游戏程序。自行部署前检查响应策略、外层框架和缓存。
- 单页将游戏代码压缩后嵌入，四组资源按长度分段保存。打开时检查程序长度，可用时还会用 Web Crypto 校验摘要。inspect_payload.py 在浏览器外从实际 Web 包核对游戏代码和四份资源清单。追加 --program 和一个不存在的文件路径，可单独读出程序用于检查。

- 玩家单页与 Web 压缩包中的 index.html 逐字节相同。Web 包另含 licenses/three.txt。
- 可配置响应头的自管服务器可以使用 Production/Cabinet/index.html.gz。仅在客户端接受 gzip 时响应这份字节，网址仍为 index.html。响应头使用 Content-Type 为 text/html 且字符集为 utf-8，Content-Encoding 为 gzip，Vary 为 Accept-Encoding。其他请求返回原始 HTML，不带 Content-Encoding。可核对 http.json。避免二次压缩。预压缩文件独立保存。
- 模型到齐后先准备灯光。在高画质 HTTP 入口，若声音块还在传输，复用后期处理的目标提前提交着色器编译。文件尾校验和纪念页功能都通过检查后，才挂接输入、恢复存档、正式绘制并允许进入。
- 降低动态效果时热气球静止。下载慢时可以等候，也可以选择重新载入。

## 场景源文件

- build.mjs 核对 RC52 单页并还原游戏程序。使用 Parlor/room.inc 和 Stillwater/shelves.inc 重新编译上代室内场景，确认与旧函数一致后替换。四个资源传输块保持原样。
- joinery.inc 管柜体和抽屉。craft.inc 是器物几何，swing.inc 处理摆锤、秒针和落砂的运动。prints.inc 在启动时绘制六幅图，用同一纹理与一个网格提交。
- subjects.json 每行依次是名称、相机坐标 x、z、高度、鼠标命中半径与最小距离。相机坐标 z 取 Three.js 世界坐标 z 的相反数。portrait.inc 定义正面角度、过渡、回程和让出相机的条件。caption.css 给小窗留出心愿按钮和返回提示的位置。

## 重建

制作机使用 Windows、Node 24 和 Python 3.14。在 Game/Prayer 执行 npm ci。以下命令在 SourceAssets/Production/Cabinet 中运行。缺少旧版时会从上代构建器逐级重建。源码包用于重建，未包含历代实测证据、试玩录像、浏览器和展示包。

~~~powershell
node build.mjs
python suite.py
python web.py --pack
node delivery.mjs
~~~

## 制作机复测

以下命令使用本地 Chrome、Firefox、FFmpeg、美术来源台账和历代实测文件。Firefox 使用临时配置。AMD 核显测试需本机对应适配器。同名命令会更新记录，复测前可先归档。冷启动测量分别执行。

~~~powershell
python inspect_payload.py --compare
python lineage.py
python integrity.py
node startup-bench.mjs
node startup-bench.mjs --gzip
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
node cards.mjs
node orbit.mjs
node focus.mjs
node release.mjs
node glance.mjs
python album.py
python source.py
python proof.py
~~~

- 常规启动测试使用 20 Mbps 下行和 80 毫秒延迟、8 Mbps 和 150 毫秒延迟。每档五个新浏览器，冷启动后复用缓存另开页面。记录从导航到拖动饼干后游戏提交首次预览的时间。额外停传测试在 HTTP 响应写出 114,688 字节后等 1,100 毫秒再写余下部分。两组数据独立保留。
- stream.mjs 在声音块前暂停，核对慢下载、回车重试、文件中断和末段损坏。compare.mjs 在同一模拟步的中点读出画布。两版在拖灯前把脚本和动画回调的时间同时对准 120 秒。记录全帧差异，使用画面中央 24% 宽、20% 高的矩形检查桌上主体，同时核对相机与灯位。实机录制、整局和常规网络测试使用浏览器原始时钟。
- opening.mjs 从首次内容绘制开始按合成帧时间戳取样。每秒 30 帧，前后两个合成帧之间沿用已收到的画面。影片没有音轨。live.py 从解压包按真实速度跑完运粮局，记录 Web Audio 混音后的采样，无法证明扬声器听感或授权。
- integrity.py 使用解压出的单页测试程序段损坏、截断、程序摘要损坏、缺少解压支持、分段等待、兼容路径和正常启动，核对浏览器收到的程序字节。
- focus.mjs 在六组视窗和画质下分别检查八件物品。用受控模拟步测量投影位置、退回机位和缩放。release.mjs 按原始时钟测试反向、手动接管、暂停和回村。glance.mjs 录制 20 秒原速无声操作，不使用测试参数。
- cards.mjs 在固定模拟步采集 27 张实景。orbit.mjs 用右键绕桌，取昼夜各 72 张画面。每次转动推进 3 个模拟步，转回起点时列车与小人回到第一张的位置。album.py 保留 RC50 展示包中的七段影片与其余图文，加入环视、三张封面、新影片和入口，重新解压并对比。source.py 用上代源码包生成独立源码包，再从临时目录重建玩家 HTML、Web 包和预压缩文件。proof.py 对照产物和记录，写入 verified.json。核对常规与停传两组，首屏超过一秒、首次拖动或就绪超时都会导致核验失败。展示包和源码包仅用于本地交付。

两组首次玩家记录、目标设备、实际托管、声音授权和赛期资格仍待核实。未发布、未提交。
