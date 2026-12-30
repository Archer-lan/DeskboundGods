# 神明的桌面 · 空碟　RC61　种子和车轮

PC 浏览器本地候选。用 Chrome 或 Firefox 打开「神明的桌面-空碟-RC61.html」。本版独立存档，旧版保留。请勿用于两组冻结的首次试玩。

## 先看看村民在忙什么

黄帽子想让六个人都有吃的。把右上角的一块饼干放在蓝边小碟里，等双辫子取走分给大家。第一餐也可以由村民自己取得。以后要想开席，村民得学会一门能独立供粮的本事。种田、运粮任选其一，也可以两边都帮。

- 左上角的心愿带你走近祭坛，再看村民遇到困难的地方。种子会等你观察。仅仅等一会儿不会把它换成车轮。
- 第一餐过后回到全桌，左下角能查看当前进展。点问号，在「问麦田」和「问粮路」之间切换。需要操作说明时再点「再说详细点」。按 Esc 收起。拿起物件、进入近景、暂停或看回礼时让出画面。
- 遇到看不见的物件，先按 Home 回到全桌。拿起后用右键或 Esc 取消。

## 包含解法的复测说明

种子已经下地。点条纹水杯的杯身，对准左边的蓝色瓶盖，按住空格，看到「瓶盖已满」后松开，右键收回杯子。保持田地明亮，村民会往返取水，随后麦子成熟、收割、入篮。直接给田浇水可以救苗。要让村民独立完成一茬，请把水留在瓶盖里。若从开局直接让村民取水，第一茬有六份用于第一餐，还要再备水。

粮路可以随时尝试。把黄铅笔摆在两岸车辙之间，从初始横向按一次 E 旋转。等两端有绿色勾再放下。点一下台灯罩，再点远岸桥头车辙。等小车把第一车粮送回，大胡子亮灯后把台灯光圈转回田边。三盏村灯依次亮起。等小车在村灯下走完一趟。已经借过光的那一趟照常入库，独立运粮从完整的一趟算起。

村民独立供粮后会动工。留出门前通道，等粮仓或驿站落成。公共存粮足七份时留意月亮信。拉台灯红绳，等上菜，轻点递过来的蓝边小碟。看完回礼可留张明信片，也可从暂停菜单重开。

## 本机构建

使用 Node 24 与 Python 3。解压源码包，在 SourceAssets/Production/Waybread 运行下列命令。构建器从包内各代源码重建，依赖的旧版 HTML 保持不动。

~~~powershell
node build.mjs
python suite.py
python web.py --pack
node delivery.mjs
python inspect_payload.py --compare
~~~

自动操作需要先在 Game/Prayer 执行 npm ci，并准备桌面 Chrome。命令均在 Waybread 执行。story.mjs 保留旧版问题的重现路径。flow.mjs 按模拟步推进四条新路径，QA/village.mjs 另测三类结局、救援、日常祈愿和桌上互动。readability.mjs 用五种窗口检查口信和点取。ordinary.py 解压实际 Web 包，在普通入口按原速从空碟玩到重开，不调用测试接口。

~~~powershell
node story.mjs RC59
node story.mjs RC60 story
node flow.mjs stage
node QA/village.mjs
node readability.mjs
node first.mjs
node handoff.mjs
node words.mjs
python integrity.py
python ordinary.py
~~~

源件台账核对、历代测试图、实机记录与源码重打包依赖制作机的原始目录。proof.py 在制作机复核结果。源码包用于本地重建，未授权公开分发内嵌的声音与模型。
