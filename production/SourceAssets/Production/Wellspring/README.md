# 神明的桌面 · 空碟　RC60　先点亮书房

解压「空碟书房漫游-RC60.zip」。双击根目录的「神明的桌面-空碟-RC60.html」直接试玩，打开 Production/Wellspring/index.html 翻看图册。单页包含游戏数据，可离线游玩。图册请连同子目录一起保留。

点「倾听祈愿」跟随端碟的孩子，也可以直接进入全桌。用 Tab 逐个移动焦点，按回车确认。选择减少动态后，「倾听祈愿」会直接切入游戏。

## 从第一声祈愿到书房

选「直接看全桌」，按 V，等镜头停稳。点左下角「逛书房」从月相钟出发。也可以直接轻点看得见的摆件。橘猫会回应抚摸。要走到猫窝跟前，把鼠标停在猫身上，等提示出现后按 C。

| 操作 | 效果 |
| --- | --- |
| 点击两侧箭头或按左右方向键 | 在二十件物品间依次走动，最后一站接回第一站 |
| 点「返回」、按 C 或 Esc | 回到刚才的全览位置。镜头靠近的途中也可以按键回头 |
| 按 Home 或点右下角「回到全桌」 | 直接回到村庄 |
| 在场景中滚轮推拉、右键旋转或中键平移 | 接管镜头，结束本次导览 |
| 全览时按 M | 打开原有的桌边寻景，数字键 1 到 8 选景 |
| 在设置中减少动态效果 | 直接切换近景 |

这些动作不会替你许愿，村民仍会活动。按下暂停键能留出时间看手记。自由旋转后，较低的物品有时会被桌板或其他物品遮住。回到全览换个角度，或从「逛书房」的前后箭头到达。

缩放窗口时仍可继续逛。第三站的卷图现在能看到两边纸头。切到窄窗，底部仍有两枚箭头和返回键。误按上下键、End 或数字键不会关掉导览。转场途中按左右键会从当前位置转向另一件物品。退出全览或接管相机会结束导览。按暂停时会收起换景按钮，继续后仍停在原来那一站。在允许会话存储的浏览器里，暂停后刷新同一标签页也能接着逛。途中刷新会直接到达目标，回程中刷新会回到出发机位。重开会清掉这条记录。

## 转到摆件后面

按 V，右键拖动环顾四壁。向下压低视野，可以看见针线柜上方的月兔和画架背后的日轮。点月相钟，等待靠近后右键横向旋转半圈，向上拖到最低俯角，能看到两枚黄铜齿轮。在设置中选择减少动态，齿轮保持静止。还可以看信箱的检修门、画架背面的色卡和绣绷反面。装饰不会改变祈愿与关卡。

## 看图册

打开「书房四角」，在观星、画室、来信、针线四组里选物件，点「看夜景」可对照昼夜。选中物件后，方向键跨组换页。Home 跳到月相钟，End 跳到望远镜。点照片打开完整尺寸。图册的三张封面、环视、四十张新近景、开场和书房影片使用 RC60。另七段影片和旧章节图文沿用 RC50，部分界面和陈设与本版不同。图册含玩法提示，正式首玩请保留独立入口。

## 从碟子出发

点「倾听祈愿」，等孩子把碟子放好，看看他望向哪里。把桌上的东西拖到村子里。遇到困难时，左上角可以打开「心愿」。想先自己走走，可以选「直接看全桌」。

右键拖动绕桌，用滚轮推近。按 V 看整间书房，再按 M 选一处风景，数字键 1 至 8 也能选景。等镜头停稳，折页下沿就多一针金线。按 Esc 返回，按 Home 回村。在暂停手记里，可以去村民身边，也能看操作指南。浏览器允许会话存储时，可在当前标签页暂停后刷新，继续本局。

## 交付

- 桌面浏览器需支持 WebGL 2 与 DecompressionStream。托管页面需允许本页内联脚本执行，包含在页面中还原的固定游戏程序。自行部署前检查响应策略、外层框架和缓存。
- 单页将游戏代码压缩后嵌入，四组资源按长度分段保存。打开时检查程序长度，可用时还会用 Web Crypto 校验摘要。inspect_payload.py 在浏览器外从实际 Web 包核对游戏代码和四份资源清单。追加 --program 和一个不存在的文件路径，可单独读出程序用于检查。

- 玩家单页与 Web 压缩包中的 index.html 逐字节相同。Web 包另含 licenses/three.txt。
- 可配置响应头的自管服务器可以使用 Production/Wellspring/index.html.gz。仅在客户端接受 gzip 时响应这份字节，网址仍为 index.html。响应头使用 Content-Type 为 text/html 且字符集为 utf-8，Content-Encoding 为 gzip，Vary 为 Accept-Encoding。其他请求返回原始 HTML，不带 Content-Encoding。可核对 http.json。避免二次压缩。预压缩文件独立保存。
- 模型到齐后先准备灯光。在高画质 HTTP 入口，若声音块还在传输，复用后期处理的目标提前提交着色器编译。文件尾校验和纪念页功能都通过检查后，才挂接输入、恢复存档、正式绘制并允许进入。
- 降低动态效果时热气球静止。下载慢时可以等候，也可以选择重新载入。

## 制作与相机

- build.mjs 校验 RC59 单页，在流式下载时先用临时组搭起书房，复用村庄的光照。模型就绪后把书房移回原图层顺序。声音还未收完时，提前制作村民的随身物件与桌边动景，将着色器参数读入缓存。输入、存档与正式绘制仍等校验通过。proof.py 解出两版程序，核对只有准备顺序、版本号与导出名发生变化。
- Footlight/title.css 为封面按钮加独立高光，悬停与键盘焦点共用。保留原有投影、文字、按下位移和淡出。
- Solstice/walls.inc 绘制四面不同的墙，常驻墙面画布从 1536 × 2304 增加到 1536 × 3072，未压缩 RGBA8 基础层增加 4.5 MiB，不含多级纹理。八盏壁灯按墙面交点绘制，随既有灯火轻微变化。墙面图案没有新增可碰撞网格。
- Solstice/carving.inc 负责三维背面，挂接已有静态家具批次。月相钟的 14 齿和 10 齿轮使用 36 与 37 两个关节编号，着色器先反转表壳倾角，在各自轴心以每秒 0.28 和 −0.392 弧度转动，再恢复倾角。既有 hour 控制减少动态。巡览和控制逻辑沿用 Portico/tour.inc。
- Threshold/coins.css 为暂停、回到全桌和俯瞰保留双色底边和暖色底纹。书房入口和换景栏保留内边和深色外沿，移除 14 像素模糊阴影。双击进入、恢复、返回等按钮时，仅拦截按钮消失后落到画布上的下一次主指针按下。限时 310 毫秒，距上次点击最多 8 个 CSS 像素。另一处点击、滚轮和按钮连按仍可用。
- 存档 schema 4 的 alcove 是可选字段，保存站号、出发构图、取景比例和方向。先恢复主相机，再检查站号、坐标、角度和比例，按当前窗口重新计算目标。不符合条件时忽略这部分。
- tour.json 每行依次为名称、相机平面的 x 与 z 坐标、主体高度、横屏近景距离、方位角、俯角。相机平面的 z 取 Three.js 世界坐标 z 的相反数。顺序就是房间的环形路线。subjects.json 保留柜上八件器物的定位和回归测试数据，命中范围沿用 RC59。
- 书房的相机参考平面高 0.48。物件较低时，用参考平面与物件的高差除以俯角正弦，得到沿视轴的焦距修正。走近或离开时同步插值。选择轻量画质时沿用原来的简化渲染。
- 柜体与八件器物见上代 Cabinet 的 joinery.inc、craft.inc、prints.inc 和 swing.inc。橘猫与房间主体见 Parlor/room.inc。
- suite.py 依据前一版测试脚本生成当前目录下的通用测试。需要长期保留的专用测试直接收在源码包中。

## 重建

制作机使用 Windows、Node 24 和 Python 3.14。在 Game/Prayer 执行 npm ci。以下命令在 SourceAssets/Production/Wellspring 中运行。缺少旧版时会从上代构建器逐级重建。源码包用于重建，未包含历代实测证据、试玩录像、浏览器和展示包。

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
node greeting.mjs
node boundary.mjs
node firstframe.mjs game.html 12 final
node entrance.mjs
node startup-bench.mjs
node startup-bench.mjs --gzip
node startup-bench.mjs --gap
node compressed.mjs --gzip --gap
node opening.mjs
python live.py
node stream.mjs
node passage.mjs
node compare.mjs
node control.mjs
node receipts.mjs
node first.mjs
node stamps.mjs
node QA/village.mjs
python web.py
python run.py normal cold orbit road
node pulse.mjs
node pulse.mjs --amd
node onset.mjs
node onset.mjs --amd
node repeat.mjs
node repeat.mjs --amd
node sustained.mjs
node cards.mjs
node orbit.mjs
node focus.mjs
node release.mjs
node click.mjs
node click.mjs --night
node walk.mjs
node reflow.mjs
node paths.mjs
node handoff.mjs
node words.mjs
node turning.mjs ../../../Builds/Production/Wellspring/game.html --all
node turning.mjs ../../../Builds/Production/Wellspring/game.html --atlas
node turning.mjs ../../../Builds/Production/Wellspring/game.html --atlas --night
node glance.mjs
node bays.mjs ../Footlight/game.html
node bays.mjs
node clock.mjs
node curtain.mjs
node turning.mjs --all --night
node dwell.mjs

python album.py
python source.py
python proof.py
~~~

- 常规启动测试使用 20 Mbps 下行和 80 毫秒延迟、8 Mbps 和 150 毫秒延迟。每档五个新浏览器，冷启动后复用缓存另开页面。记录从导航到拖动饼干后游戏提交首次预览的时间。额外停传测试在 HTTP 响应写出 114,688 字节后等 1,100 毫秒再写余下部分。两组数据独立保留。
- passage.mjs 在 HTTP 末段到达前停住，核对校验前的输入、首帧与灯光准备，再对照离线单页的昼夜环视。
- stream.mjs 在声音块前暂停，核对慢下载、回车重试、文件中断和末段损坏。compare.mjs 在同一模拟步的中点读出画布。两版在拖灯前把脚本和动画回调的时间同时对准 120 秒。记录全帧差异，使用画面中央 24% 宽、20% 高的矩形检查桌上主体，同时核对相机与灯位。实机录制、整局和常规网络测试使用浏览器原始时钟。
- opening.mjs 从首次内容绘制开始按合成帧时间戳取样。每秒 30 帧，前后两个合成帧之间沿用已收到的画面。影片没有音轨。live.py 从解压包按真实速度跑完运粮局，记录 Web Audio 混音后的采样，无法证明扬声器听感或授权。
- integrity.py 使用解压出的单页测试程序段损坏、截断、程序摘要损坏、缺少解压支持、分段等待、兼容路径和正常启动，核对浏览器收到的程序字节。
- focus.mjs 在六组视窗和画质下分别检查八件物品。用受控模拟步测量投影位置、退回机位和缩放。release.mjs 按原始时钟测试反向、手动接管、暂停和回村。glance.mjs 录制 20 秒原速无声操作，不使用测试参数。
- cards.mjs 在固定模拟步采集 27 张实景。orbit.mjs 用右键绕桌，取昼夜各 72 张画面。每次转动推进 3 个模拟步，转回起点时列车与小人回到第一张的位置。album.py 保留 RC50 展示包中的七段影片与其余图文，加入环视、三张封面、新影片和入口，重新解压并对比。source.py 用上代源码包生成独立源码包，再从临时目录重建玩家 HTML、Web 包和预压缩文件。proof.py 对照产物和记录，写入 verified.json。核对常规与停传两组，首屏超过一秒、首次拖动或就绪超时都会导致核验失败。展示包和源码包仅用于本地交付。
- click.mjs 和 walk.mjs 用真实指针和按键驱动，受控时钟采样，分别核对点选与整圈二十个机位。paths.mjs 在二十段转场各取 20%、40%、60% 和 80% 的画面，共八十张供目检，记录每个模拟步的机位。handoff.mjs 检查切回心愿与铅笔搭桥。turning.mjs 不带路径时读取本版，也可传入本版的游戏 HTML 路径。control.mjs 用同一个 RC59 文件在两个页面重复取样，记录同版渲染差异。pulse.mjs 使用原速普通入口，独立列出连续浏览二十处的帧间隔。repeat.mjs 直接入夜，同页连续逛两圈，记录每段的帧间隔和绘制回调时间。words.mjs 在普通入口等待真实的心愿台词与回村后的铅笔提示。对照报告的 centerExact 单列中心像素完全相同与否。复测以原中心区域阈值为基础，并检查中心单通道差值不超过 1 级。中央宽高各一半区域和整帧另查通道差不超过 8 级、平均绝对差小于 0.01 级。

### 本版复测补充

- 画面核验使用 Pillow。bays.mjs 用鼠标从 28° 到 78° 取景。clock.mjs 在普通与减少动态下各取背面四帧，分别检查齿面与固定后盖。
- curtain.mjs 取正常速度的普通单页，检查鼠标悬停、按下、Tab 和回车进入、模拟轻触及减少动态，共 8 组。检查封面退出后焦点落到游戏画布，开始事件仅有一次。触控通过浏览器模拟，不代表手机实测。
- dwell.mjs 对两版交替取样，每版各两次 1280 × 720、两次 1920 × 1080。移入「倾听祈愿」约 430 毫秒，按下约 170 毫秒后松开。分别检查悬停、按住与松开后 1.35 秒内的绘制间隔。记录新浏览器的真实输入事件、回调时间和设备信息。屏幕的实际显示延迟未测。

- greeting.mjs 在普通离线入口用真实鼠标事件复现误触，后续检查暂停恢复、模拟失焦、刷新、重新开始。boundary.mjs 用独立的临时会话检验快速异地点击、同点延迟点击、转场中刷新、没有书房字段和字段损坏的存档。
- firstframe.mjs 使用普通入口，每轮打开一个新的浏览器，交替点两枚开场按钮。1280 × 720 与 1920 × 1080 各半。记录点击后 1.35 秒内真正调用桌面 WebGL 清屏的动画回调。分别列浏览器时间戳间隔、回调结束间隔和首次完成回调的耗时。测试时保持机器空闲，跟踪模式只用于定位。proof.py 读取 RC59 归档的首帧记录，与使用本版同一测量方法的结果并列。
- entrance.mjs 在同一独显、同一画质下交替使用上版和本版，各四个新浏览器，单独记录从进入全桌到夜间按 V 的过程。保留动画时间戳与回调起止。repeat 与 onset 从打开全览开始计时，第一站点击以前的区间没有保留逐帧间隔。对这两项，proof.py 单列点击前后，超 50 毫秒的间隔只报告已知下限。
- reflow.mjs 在普通与减少动态两档实按按键和切换窗口，检查第三站到第四站、误按、竖窗、返回和按键位置。
- pulse.mjs、repeat.mjs、onset.mjs 各用新浏览器。分别从移灯夜游接入、直接去书房看两圈、再次进书房测点击。每次浏览二十个机位并回村，保存各次冷进书房的帧间隔。末次记录抬指到镜头接管后首个绘制回调完成的时长。数值不含屏幕出光、硬件输入时延。
- sustained.mjs 在 1920 × 1080 下从普通入口重复三次，记录饼干第一次跟手预览和 Esc 撤回。每轮九次。浮起的饼干与鼠标横坐标相同，沿竖直方向为落点让出 26–102 像素。只在首帧与终点无遮挡、未吸附时验证此位置。脚本通过浏览器中 Three.js 的调试事件观察真实提交的预览。模拟步计数通过绘制时间重建并与暂停存档对照，未直接访问私有计时器。
- 源码包在临时目录重建以前版本。suite.py 会从 Footlight 取复用脚本，并更新到当前路径。重建单页不需要实测报告、录像或玩家资料。整套制作机复测还需要旧版对照、外部台账和浏览器。

两组首次玩家记录、目标设备、实际托管、声音授权和赛期资格仍待核实。未发布、未提交。
