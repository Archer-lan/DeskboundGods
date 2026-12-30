# 神明的桌面 · 第一章 空碟　RC19

浏览器打开「神明的桌面-空碟-RC19.html」。选「直接看全桌」可以立刻操作。看黄帽子把空碟留在桌上，再追着蝴蝶跑。点村民跟随，在近景上方可切换人物，按 Home 回到全桌。版本独立存档。仅供本地体验，未发布。

验收包解压后打开 Production/Compass/index.html。有声短片、下文和复测记录含第一餐解法，首次盲测请另用指定版本。

## 小火车来收信了

列车接近桌沿的红邮筒时，绿色星旗升起。瓶盖挡住去路，整列车会在前方停住，移走瓶盖后继续行驶。直接放在车身上的道具会让玩具车整体淡出。沿桌边找找颜料脚印、果派边的小鼠、羽毛笔旁的星座和书顶的鸟巢。这里只安排布景与小动作，主线仍由村民、食物、水和灯光推进。

## 俯瞰整张桌面

在游玩视角点右上角「俯瞰」或按 V。鼠标右键水平拖动可以绕桌一周，垂直拖动改变角度。中键平移、滚轮缩放。按 Home 回到原来的村庄。俯瞰状态下再次按 V 也可返回。从桌背按 Home 会沿较短的方向绕回村庄，途中可用右键拖动接管。减少动态时直接回正。

绘画、刺绣、茶点、写信和星图分布在桌边。前沿的玩具列车在两端停靠，星图上有会转动的行星。它们与村民的运粮任务分开。减少动态会让列车、行星和小鸟停下来。较大的摆件会在放置其他道具时暂时避让。

## 桌上的童话

桌边灯串、带纸城堡的立体书、小鸟、格纹餐布、线轴、火漆信与怀表都是实时三维布景。游戏中可拉台灯开关看灯串与纸窗。布景不改变资源和关卡条件，较大的摆件在落点被占用时隐藏。对照页的白昼图采自相同模拟时刻，可以用滑杆切换面积。

## 怎样试玩

- 留意风车、蘑菇绘本和花铃。绘本会提示这时该看看哪里。拖一块饼干到空碟，留意谁来拿、谁还在忙。
- 点风车，把条纹杯里的一碗水引入田里。看完这股水再点一次。也可以像以前一样拿杯按空格浇水。
- 搭好桥、打开灯再敲花铃，萤火虫能照路十二秒。关灯会提前结束，铃声间隔二十六秒。仍需自己解决过河问题。

## 重建与复测

本机使用 Windows、Node 24、Python 3、桌面 Chrome、FFmpeg 和 FFprobe。模型生成过程和授权资料留在制作工程。源码包附游戏所用的模型、声音、锁文件和构建输入。

1. 在 Game/Prayer 执行 `npm ci`。以下命令均在 SourceAssets/Production/Compass 执行。
2. `python build.py` 从已有 Hearth 等模块构建新游戏。patch.mjs 接入本版功能。living.js 管村民分工、求助和取水。trade.mjs 与 vocation.js 管工具、姿态。desk.js、rim.js 与 post.js 负责桌面、边缘和邮筒等小景。compass.mjs 和 glide.js 负责镜头衔接。scenery.js、views.js 与 magic.js 管场景、跟随和光效。supper.mjs 将三名取餐人分流。
3. `python web.py` 压缩单页与许可，在本机解压后运行嵌入测试。Web 包入口是 index.html。
4. `node QA/village.mjs` 和 `node QA/queue.mjs` 走三条路线、救援、祈愿、桌面互动与取餐位置抽样。使用测试时钟及浏览器输入。另跑 `node scenery-play.mjs` 和 `node vocation-check.mjs` 复测射线命中和工具位置。
5. `node shelf.mjs` 比较 RC18 与 RC19 同一时刻的全桌并检查五处避让。再用 `node aspect.mjs` 检查换窗，以 `node vocation-shot.mjs` 检查动作。运行 `node look.mjs` 和 `node look.mjs 1184 666 follow` 生成全桌与跟随镜头。关掉其他录制任务，再运行 `node reel.mjs` 和 `node mix-audit.mjs`。影片在普通单页中按实际时间操作，采集游戏混音，检查成片声道，未录麦克风或系统声音。
6. 依次执行 `node orbit.mjs 1620 1080`、`node orbit.mjs 1024 768`、`node orbit.mjs 1280 720`，检验四角投影、俯瞰入口、右键环绕、关灯和恢复。验收页的六个角度取自实际游玩画面。
7. 在 web.py 完成后单独执行 `python playthrough.py`，从压缩包解压并通过常速浏览器输入复测至回信和重开。执行 `node path-check.mjs` 比较 RC18 与本版的回正轨迹，`node details.mjs` 复测升旗及四张近景，`node edge.mjs` 在本机 Microsoft Edge（可设置 EDGE 路径）复测绕桌中途暂停、刷新续接和分餐。
8. 在当前目录建好 test-output。依次执行 `node rail-check.mjs`、`node rail-live.mjs`、`node mallet-check.mjs --base`、`node mallet-check.mjs`、`node mallet-shot.mjs` 核对列车、木槌与工位。对照用的两份 Atlas 脚本和 RC18 保留在源码包中。
9. 单独执行 `node meter.mjs`、`node repeat.mjs`，为两档画质各记录三段 30 秒的取放、停水和转镜。性能复测单页可使用 F8 查看、导出当前设备的记录。复测副本单独存放，不会进 Web 包。接着执行 `node startup-bench.mjs --gzip`。
10. `python package.py` 核对哈希、打包并解压重建。复测脚本默认使用本机 Chrome 路径，可设置 CHROME。源码只做重建时执行前两步即可。

本机回归不涵盖逐帧网格穿插、指定设备性能、真人首玩或平台托管结果。原冻结样本与历版记录单独保留。
