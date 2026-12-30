# 空碟 RC75 · 祈愿到入座

[正式候选](../../../Builds/神明的桌面-空碟-RC75.html) · [含解法的祈愿图解](../../../Builds/空碟祈愿图解-RC75.html) · [独立验机页](../../../Builds/空碟验机-RC75.html) · [验机压缩包](../../../Builds/空碟验机-RC75.zip) · [汇总](../../../Builds/Production/Playback/evidence.json)

## 种子和车轮

「一颗种子」是分路提示。只做麦田也能走到晚餐。车轮口信指向小车的粮路。铅笔搭稳之后，还需要把台灯照到对岸。等大胡子举灯，出现「该我们点灯了」，再把光移回麦田，给村民自己点亮三盏灯的机会。

[上轮直接点口信的两次记录](../../../Builds/Production/Relay/progression.json) 中，direct.sow 与 direct.cross 从打开页面到入座分别为 177.0 秒和 198.5 秒。这轮选用手动拿取物件，反复检查口信，并在施工时制造两次停顿。两种输入走法都能到结局。以下为脚本操作，计时包含启动和查看帮助。

| 手动路线 | 收到月亮信 | 六份餐点已上桌 | 结局入座 | 验证重开 |
| --- | ---: | ---: | ---: | ---: |
| [麦田](../../../Builds/Production/Playback/farm-apu-01/result.json) | 136.6 秒 | 184.9 秒 | 206.7 秒 | 208.4 秒 |
| [粮路](../../../Builds/Production/Playback/road-rtx-01/result.json) | 184.2 秒 | 232.4 秒 | 254.0 秒 | 255.7 秒 |

保持浏览器前台聚焦。在盖粮仓或建驿站的自动三倍速阶段，先占用网页主线程 230 毫秒，快进继续。再占用 730 毫秒，触发时钟保护，恢复原速。等 1.2 秒再点左下角的沙漏，恢复三倍速，直到检查新门，收到信时自动停下。两局均已验过入座、回礼类型、六份餐点、重开归零。这里只能证明这一种恢复路径，无法据此还原玩家之前卡住的原因。

[车轮提示](../../../Builds/Production/Playback/road-rtx-01/01e-cart.jpg) · [照远岸](../../../Builds/Production/Playback/road-rtx-01/aim-bridge.jpg) · [还灯](../../../Builds/Production/Playback/road-rtx-01/aim-field.jpg) · [长停顿后](../../../Builds/Production/Playback/road-rtx-01/after-stall.jpg) · [点沙漏后](../../../Builds/Production/Playback/road-rtx-01/resumed.jpg)

长流程含截图、打开暂停页读取检查点与故意停顿，不能用它评价正常帧率。两局所有超过 50 毫秒的相邻绘制间隔见汇总的 routes 下 clockMsOver50，每项含起始毫秒和时长。麦田 7 项、粮路 8 项。未将这些间隔一律归因于截图。另做下列无截图、无强制停顿测试。

## 连续操作

Windows 本机，Ryzen 7 7800X3D，Chrome 159，无头、离线、原始 Web ZIP 内的 index.html，DPR 1。每行使用三个独立浏览器环境，每次至少 30 秒、9 轮输入。取中间两项均值或中间项为中位数，向上取整第 95 百分位。单位为毫秒。

| 显卡与操作 | 窗口 → 绘制 | 画面中位 / P95 / 最大 | 输入 P95 / 最大 |
| --- | --- | ---: | ---: |
| [AMD 集显拖饼干](../../../Builds/Production/Playback/drags-apu-release-full.json) | 1080p → 720p | 16.7 / 20.9 / 29.2 | 22.2 / 25.4 |
| [AMD 集显松空格](../../../Builds/Production/Playback/pour-apu-release-full.json) | 720p → 720p | 16.7 / 16.8 / 45.8 | 18.9 / 19.1 |
| [RTX 5070 拖饼干](../../../Builds/Production/Playback/drags-rtx-release-full.json) | 1080p → 1080p | 4.2 / 4.3 / 12.4 | 12.0 / 12.1 |
| [RTX 5070 松空格](../../../Builds/Production/Playback/pour-rtx-release-full.json) | 1080p → 1080p | 4.2 / 4.3 / 16.7 | 6.3 / 6.6 |

每个样本都对应一次实际的 WebGL 画面。画面间隔使用相邻绘制回调的浏览器时间戳，提交间隔取渲染返回时刻。12 段内两者均未超过 50 毫秒。输入从拖动越过阈值到浮起的饼干随手绘制，或从按键松开到水流停止、杯口回正。空中余滴允许继续落下。拖饼干各 27 次，Esc 撤回也各验证 27 次。按原时钟重建的模拟步数与暂停保存值相同。松开空格各 27 次，每次都先验证连续的出水画面。

本机 1080p 窗口自动选择 720p 时已使用轻量。没有用真机显示器和高速相机测物理延迟。不能据此宣布 Iris Xe、UHD 620、GTX 1650 或其他浏览器在目标负载下通过。

## 独立验机

[使用说明](help.txt) · [108 秒原始报告](../../../Builds/Production/Playback/local-chrome-full/basic.json) · [暂停页](../../../Builds/Production/Playback/local-chrome-full/pause.jpg) · [报告界面](../../../Builds/Production/Playback/local-chrome-full/stats.jpg) · [图解检查](../../../Builds/Production/Playback/guide-tested.json)

单独的副本只加计时与界面，存档和设置分开。报告用粗粒度阶段辅助定位，不能还原操作序列。未勾选时不写显卡。报告里不含截图、网址、键名、坐标、存档或账号。短测会另存勾选型号的对照样本，仅供内部核验。

Chrome 集显连续 108 秒，720p 轻量，三段完整 30 秒样本。21 次拖动、21 次收水、2,160 步模拟和 22 次临时保存，模拟步和保存 P95 为 0.1 与 0.6 毫秒。没有舍弃模拟时间。另一次短测在开场记录到 54.2 毫秒的画面间隔、切入轻量时 74.3 毫秒的提交间隔，详见 [短测记录](../../../Builds/Production/Playback/local-chrome-quick/basic.json)。Chrome 和 Edge 的短测均验证报告导出、暂停计时冻结、恢复和刷新续玩。验机版有测量开销，与候选包分开报告。

## 本地复核

在完整工作区当前目录运行。使用 Python 3、Node 24、Game/Prayer 已安装的 playwright-core、Chrome 和 Edge。适配器脚本用本机 Windows 显卡标识。更换电脑请优先直接打开验机页。手工采样无需任何开发环境。脚本运行会更新同名本地证据，复测时应另存工作区副本。

```powershell
python extract.py
node hitches.mjs farm apu 01
node hitches.mjs road rtx 01
node drags.mjs apu
node drags.mjs rtx
node pour.mjs apu
node pour.mjs rtx
python verify.py --game-only
node bench.mjs
node portableTest.mjs
node portableTest.mjs --edge
node portableTest.mjs --full
python bundle.py
python guide.py
node guideTest.mjs
```

按顺序单独采样，避免多个图形进程争抢同一设备。bundle.py 重新校验脚本、原包、实际照片、原始帧数据、导出记录及新压缩包。guide.py 内嵌 15 张原始截图。图解与验机均保留在本地，不进入正式游戏、展示包或两组冻结首玩入口。
