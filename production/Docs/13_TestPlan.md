# 13 · 空碟质量验收与发布条件

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28–30 日　｜　PC Web · RC75**

### RC75 · 种子与车轮复测

[祈愿图解，含解法](../Builds/空碟祈愿图解-RC75.html) · [复测说明](../SourceAssets/Production/Playback/README.md) · [原包与验机版分项记录](../Builds/Production/Playback/evidence.json) · [独立验机压缩包](../Builds/空碟验机-RC75.zip)

在从 Web ZIP 解出的同一份候选上，麦田和粮路均收到月亮信、上齐六份晚餐、送出回礼、入座并重开。建造阶段人为占用主线程 230 毫秒后仍保持三倍速。730 毫秒后恢复原速，两局都能手动点沙漏接续。这个测试验证了恢复方式，无法确认此前玩家停在祈愿时的具体原因。

另测 12 段独立的连续操作，每段至少 30 秒。AMD Radeon 集显和 RTX 5070 各拖拽 27 次、收水 27 次，最慢的一组输入 P95 为 22.2 毫秒。两卡在这 12 段里均未测到超过 50 毫秒的画面或提交间隔。独立验机副本单独统计，长测 108 秒无模拟时间舍弃。一次切档短测有 74.3 毫秒提交间隔。上述结果限本机脚本，不计入目标硬件与两组真人首玩。原候选、展示、冻结首玩样本和发布状态不变。

### RC75 · 看得见的来信

[本地试玩](../Builds/神明的桌面-空碟-RC75.html) · [流程核验](../Builds/Production/Relay/progression.json) · [入口与画质](../Builds/Production/Relay/opening.json) · [Firefox](../Builds/Production/Relay/Firefox/replies.json) · [构建比对](../Builds/Production/Relay/source.json) · [素材出处](../Builds/Production/Relay/lineage.json) · [展示页复核](../Marketing/RC75/work/verified.json)

**重现遮挡**　在 RC74 手动模拟，倒计时保持可见。窗口宽 580、600、640 和 695 像素时，收麦或盖房会露出左上角的祈愿。此时居中的进度条遮挡了它。[旧版现场](../Marketing/RC74/work/edges/field-building-580.jpg) · [复测画面](../Builds/Production/Relay/composure/9e16fd1ce9/field-building-580.jpg)。RC75 在接手、运粮或收麦、建造三个时点，分别切换 26 种窗口。[麦田](../Builds/Production/Relay/composure/9e16fd1ce9/field.json)与[粮路](../Builds/Production/Relay/composure/9e16fd1ce9/road.json)共 156 组均检查边界、可见按钮及字幕、点击落点和速度按钮是否移位。模拟步不用于估算真人用时。

**普通入口累计秒数**　脚本从打开游戏前计时，包括看镜头、操作、等待和页面开销。所有行都到达第七个座位并重开。另核验 15 次读档与 1910 个跟拍取景点。

| 路线 | 收到邀请 | 上齐 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [麦田，自动快进](../Builds/Production/Relay/journey/9e16fd1ce9/farm/result.json) | 135 | 183.2 | 204.8 | 206 |
| [运粮，自动快进](../Builds/Production/Relay/journey/9e16fd1ce9/road/result.json) | 183.3 | 231.4 | 253.1 | 254.7 |
| [拿杯后停留再浇地](../Builds/Production/Relay/patient/9e16fd1ce9/wheat/result.json) | 126.6 | 174.9 | 197 | 198.5 |
| [转错方向，拿笔与灯时分别停留](../Builds/Production/Relay/patient/9e16fd1ce9/crossing/result.json) | 158 | 206.8 | 228.9 | 230.1 |
| [选「带我找水」](../Builds/Production/Relay/passes/9e16fd1ce9/sow/result.json) | 107.2 | 155.3 | 177 | 178.7 |
| [麦田，摇铃上菜](../Builds/Production/Relay/bell/9e16fd1ce9/farm/result.json) | 111.4 | 142.4 | 164.1 | 165.4 |
| [车轮，测试餐铃与回桌](../Builds/Production/Relay/bell/9e16fd1ce9/road/result.json) | 159 | 192 | 214.1 | 216.1 |
| [选「一起搭桥」](../Builds/Production/Relay/passes/9e16fd1ce9/cross/result.json) | 127.6 | 176.1 | 198.5 | 200.4 |
| [等待三次纸条](../Builds/Production/Relay/passes/9e16fd1ce9/letters/result.json) | 149.5 | 198.3 | 220.4 | 221.8 |
| [问麦田，使用沙漏](../Builds/Production/Relay/passes/9e16fd1ce9/farm/result.json) | 110 | 158.2 | 180.1 | 181.3 |
| [问粮路，使用沙漏](../Builds/Production/Relay/passes/9e16fd1ce9/road/result.json) | 159 | 208.9 | 230.8 | 232.9 |
| [跟拍并冲印](../Builds/Production/Relay/passes/9e16fd1ce9/prints/result.json) | 114.3 | 164.4 | 186.1 | 188 |
| [制作风标](../Builds/Production/Relay/passes/9e16fd1ce9/crest/result.json) | 129.2 | 179.7 | 201.6 | 203.7 |
| [桌上已有一盘再补粮](../Builds/Production/Relay/passes/9e16fd1ce9/second/result.json) | 243.6 | 279.6 | 301.9 | 303.5 |
| [运粮，原速](../Builds/Production/Relay/live.json) | 337.4 | 385.9 | 408.2 | 410.5 |

**并发时的速度变化**　首轮多浏览器并发时，[麦田](../Builds/Production/Relay/concurrent/farm/result.json)在钉木板时、[粮路](../Builds/Production/Relay/concurrent/road/result.json)在试车过门时提前回到原速。均已出现月亮信，未满足连续快进断言。游戏在失焦、切后台或帧间隔超过 500 毫秒时会保护性恢复原速，首次记录不能区分触发原因。保留原记录后减少并发，[原脚本复跑](../Builds/Production/Relay/second-try.txt)两局均连续快进至检查新门，在邀请出现时自行停下。原速路线从交灯到邀请为 216.1 秒，自动路线为 76.6 秒。

**展示包**　普通入口从种子经车轮、方向转错后调整、架桥、借光、交灯、跟拍、夜宴到入座，一镜连续记录。解压后在 Chrome 和 Edge 按卡点检查 11 张配图、8 个影片章节、中英文导览、进入全桌和暂停恢复。详见[本地说明](../Marketing/RC75/README.md)。

**仍待确认**　真人首玩、目标硬件、实际托管、音响与耳机听感、素材授权及参赛资格分开核查。冻结两组版本未变。未提交、未发布。

### RC74 · 麦田和车轮是否会停住

[游戏](../Builds/神明的桌面-空碟-RC74.html) · [卡点图解](../Builds/Production/Waypost/checkpoints.html) · [流程核验](../Builds/Production/Waypost/progression.json) · [开场采样](../Builds/Production/Waypost/opening.json) · [Firefox](../Builds/Production/Waypost/Firefox/replies.json) · [独立构建](../Builds/Production/Waypost/source.json) · [模型和声音](../Builds/Production/Waypost/lineage.json)

**没人碰沙漏时**　解压实际 Web 包，正常时钟，从「倾听祈愿」进入。手动完成两条路线的谜题，不点沙漏、快进选项和夜宴餐铃，等收到邀请再关灯。下表记录相应操作后到出现邀请的秒数。运粮原速对照在交灯后暂停查看状态再继续。手动快进组还在过桥时点过沙漏。每种条件一局，时间含脚本与浏览器开销。

| 路线 | 从哪一步开始 | 等到月亮信 | 从打开到重开 |
| --- | --- | ---: | ---: |
| 麦田，村民接手 | 收杯 | 94.8 | 212.2 |
| 运粮，村民接手 | 交灯 | 77.1 | 270.1 |
| 运粮，原速 | 交灯 | 216.0 | 405.2 |
| 运粮，手动沙漏 | 交灯 | 72.9 | 239.2 |

**验证步骤**　[麦田](../Builds/Production/Waypost/stamps/b17d1bff8d/field.json)与[运粮](../Builds/Production/Waypost/stamps/b17d1bff8d/road.json)各测 11 种窗口，核对点击位置、与其他按钮的相交情况、键盘选「原速看」和手动再快进。抽查第一畦快成熟到脱壳期间 14 个时点，未重复要求为第二畦浇水。粮食入篮和工匠接手相隔一步，期间进度条与三倍速保持连续。两条自动路线最后都停在月亮信。另用[受控时钟](../SourceAssets/Production/Waypost/timing.mjs)覆盖失焦、后台、减少镜头移动、暂停、断桥、阻挡、缺光和主动取消。读档核验分[种子](../Builds/Production/Waypost/recovery/b17d1bff8d/cap.json) 5 次和[车轮](../Builds/Production/Waypost/recovery/b17d1bff8d/road.json) 10 次。两浏览器各复测三种回信，另核验 1910 个跟拍位置。

**十五局自动试玩**　从打开页面前开始，记录累计秒数。所有路线都到达入座、重开。手动补粮和保持原速的路线耗时更长。

| 路线 | 收到邀请 | 上齐 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [麦田，自动快进](../Builds/Production/Waypost/journey/b17d1bff8d/farm/result.json) | 140 | 188.6 | 210.8 | 212.2 |
| [运粮，自动快进](../Builds/Production/Waypost/journey/b17d1bff8d/road/result.json) | 197.4 | 246.4 | 268.8 | 270.1 |
| [拿杯后停留再浇地](../Builds/Production/Waypost/patient/b17d1bff8d/wheat/result.json) | 129.3 | 178.2 | 200.7 | 202.1 |
| [转错方向，拿笔与灯时分别停留](../Builds/Production/Waypost/patient/b17d1bff8d/crossing/result.json) | 161.2 | 210.6 | 233.3 | 234.7 |
| [选「带我找水」](../Builds/Production/Waypost/passes/b17d1bff8d/sow/result.json) | 107.9 | 156.6 | 178.9 | 180.2 |
| [麦田，摇铃上菜](../Builds/Production/Waypost/bell/b17d1bff8d/farm/result.json) | 113.7 | 145.1 | 167.1 | 168.6 |
| [车轮，测试餐铃与回桌](../Builds/Production/Waypost/bell/b17d1bff8d/road/result.json) | 160.6 | 194.6 | 216.4 | 218.5 |
| [选「一起搭桥」](../Builds/Production/Waypost/passes/b17d1bff8d/cross/result.json) | 130.8 | 179.9 | 202.3 | 203.7 |
| [等待三次纸条](../Builds/Production/Waypost/passes/b17d1bff8d/letters/result.json) | 152.6 | 201.3 | 223.8 | 225.7 |
| [问麦田，使用沙漏](../Builds/Production/Waypost/passes/b17d1bff8d/farm/result.json) | 113.2 | 161.9 | 183.8 | 185.2 |
| [问粮路，使用沙漏](../Builds/Production/Waypost/passes/b17d1bff8d/road/result.json) | 165.8 | 215.2 | 237.6 | 239.2 |
| [跟拍并冲印](../Builds/Production/Waypost/passes/b17d1bff8d/prints/result.json) | 118 | 168.7 | 190.8 | 193.6 |
| [制作风标](../Builds/Production/Waypost/passes/b17d1bff8d/crest/result.json) | 127.4 | 178.7 | 201.1 | 202.6 |
| [桌上已有一盘再补粮](../Builds/Production/Waypost/passes/b17d1bff8d/second/result.json) | 244.3 | 280.8 | 303.3 | 304.4 |
| [运粮，原速](../Builds/Production/Waypost/live.json) | 331.9 | 380.9 | 403.3 | 405.2 |

**复跑记录**　并行测试期间，混合路线在询问麦田时触发了脚本的 1.8 秒时限。浏览器报告按钮点击已完成，仍在等待页面处理。保留[首次超时记录](../Builds/Production/Waypost/recheck/b17d1bff8d/mixed-entry/both.json)。不修改游戏、操作或超时设置，重跑[混合路线](../Builds/Production/Waypost/mixed-retest.txt)和[完整四条基础流程](../Builds/Production/Waypost/flow-all.txt)均通过。

**开场和声音**　同机两块显卡、两种尺寸、两种动态偏好各测一次。可操作后到点击「直接看全桌」约 2.35 秒后的绘制回调最大间隔 33.3 毫秒。限速回环四组共 20 次，首次拖动的响应 P95 为 31.5 毫秒。补粮路线保留了[混音器记录](../Builds/Production/Waypost/passes/b17d1bff8d/second/result.json)，第 1 条通道捕捉到 0 个有信号的采样窗，第 2 条通道捕捉到 3951 个有信号的采样窗。采样不能代替实际设备听测。

**适用范围**　计时和画面复测来自本机自动操作。两组真人首玩、目标机器、正式托管、素材分发权和参赛资格仍需分别核查。正式首玩入口保持冻结，不给测试者提前看本版或图解。未发布、未提交。

### RC73 · 拿起第一块饼干

[游戏](../Builds/神明的桌面-空碟-RC73.html) · [种子与车轮](../Builds/Production/FirstSnow/checkpoints.html) · [整局核验](../Builds/Production/FirstSnow/progression.json) · [延迟实测](../Builds/Production/FirstSnow/opening.json) · [Firefox](../Builds/Production/FirstSnow/Firefox/replies.json) · [独立复建](../Builds/Production/FirstSnow/source.json) · [模型和声音核对](../Builds/Production/FirstSnow/lineage.json)

**开场**　同一台 Windows 制作机，Chrome 159.0.8154.113，无界面模式，分别指定 AMD Radeon 核显与 RTX 5070。在本地文件选「直接看全桌」。游戏可操作起，至点击后约 2.35 秒，取有实际 WebGL 绘制的动画回调间隔。每种组合 RC72 两次、RC73 三次。P95 合并各次帧计，切换数按局计，等待时间按各次 desk-ready 取中位数，单位均为毫秒。下表左为 RC72，右为 RC73。

| 窗口及偏好 | 帧间隔 P95 | 最长间隔 | 途中改精度 | 进入等待 |
| --- | ---: | ---: | ---: | ---: |
| 核显 720p · 普通 | 29.2 → 16.8 | 71.0 → 29.2 | 2/2 → 0/3 | 2938 → 2782 |
| 核显 720p · 减少镜头移动 | 29.1 → 16.9 | 75 → 33.4 | 2/2 → 0/3 | 2638 → 2645 |
| 核显 1080p · 普通 | 37.6 → 20.9 | 62.5 → 37.5 | 2/2 → 0/3 | 2835 → 3003 |
| 核显 1080p · 减少镜头移动 | 33.5 → 20.9 | 179.2 → 33.4 | 2/2 → 0/3 | 2659 → 2773 |
| 独显 720p · 普通 | 4.3 → 4.3 | 8.4 → 8.4 | 0/2 → 0/3 | 3147 → 3116 |
| 独显 720p · 减少镜头移动 | 4.3 → 4.3 | 8.4 → 8.4 | 0/2 → 0/3 | 2843 → 2844 |
| 独显 1080p · 普通 | 4.3 → 4.3 | 20.9 → 12.5 | 0/2 → 0/3 | 2966 → 2987 |
| 独显 1080p · 减少镜头移动 | 4.3 → 4.3 | 162.6 → 8.4 | 0/2 → 0/3 | 2765 → 2825 |

封面还在时，核显已采用 1280 × 720 的内部画幅。独显的两种画幅为 1664 × 936 与 1920 × 1080。保持窗口和拾取坐标不变。画质偏好复测覆盖 [720p](../Builds/Production/FirstSnow/534ceb46c7/controls/apu.json)、[1080p](../Builds/Production/FirstSnow/534ceb46c7/controls/rtx.json)、[小窗](../Builds/Production/FirstSnow/534ceb46c7/controls/narrow.json)及[竖窗](../Builds/Production/FirstSnow/534ceb46c7/controls/tall.json)，核对固定、重载、继续、自动和重开。另有 [19 项受控检查](../SourceAssets/Production/FirstSnow/guard.mjs)覆盖测速退出、渲染中断和手动选择。

**从加载到第一下拿放**　使用 [RC72](../Builds/Production/FirstSnow/5146a179aa/opening/apu-plain-five.json) 与 [RC73](../Builds/Production/FirstSnow/534ceb46c7/opening/apu-plain-five.json) 的未压缩单文件，在本地回环模拟网络。核显 1280 × 720，每组各五次。冷启动要求分别为 6000 和 12000 毫秒，有缓存要求 3000 毫秒。计到拖动饼干的画面提交。

| 网络 | 缓存 | 首次操作中位数 | 本版最慢 | 本版达标 |
| --- | --- | ---: | ---: | ---: |
| 20 Mbps · 80 ms | 冷 | 3911.7 → 3950.3 | 3996.4 | 5/5 |
| 20 Mbps · 80 ms | 热 | 1645.2 → 1610.3 | 1657.6 | 5/5 |
| 8 Mbps · 150 ms | 冷 | 7993.9 → 8069.5 | 8117.6 | 5/5 |
| 8 Mbps · 150 ms | 热 | 1655.8 → 1597.1 | 1670.6 | 5/5 |

按下后先挪动 4 像素确认未触发，再移至 12 像素。越过阈值到提交饼干画面的 P95 从 29.4 降至 23.9 毫秒。头 1.5 秒的帧间隔 P95 从 29.2 降至 20.7 毫秒。首屏首次内容绘制最慢 676 毫秒，重开最慢 6.1 毫秒。以上不含屏幕扫描延迟，也不能替代实际平台测试。

**从倾听祈愿到重开**　Chrome 分别解压 Web 包，在普通入口按正常时钟操作，允许使用沙漏和餐铃。下表按各局自打开页面前开始的累计秒数记录，含脚本等候。另在模拟步骤中覆盖 15 次读档，含[种子](../Builds/Production/FirstSnow/recovery/534ceb46c7/cap.json)和[车轮](../Builds/Production/FirstSnow/recovery/534ceb46c7/road.json)。

| 路线 | 收到邀请 | 上齐 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [拿杯后停留再浇地](../Builds/Production/FirstSnow/patient/534ceb46c7/wheat/result.json) | 128.3 | 177.1 | 199.5 | 201.1 |
| [转错方向，拿笔与灯时分别停留](../Builds/Production/FirstSnow/patient/534ceb46c7/crossing/result.json) | 158.3 | 208.4 | 230.3 | 231.9 |
| [选「带我找水」](../Builds/Production/FirstSnow/passes/534ceb46c7/sow/result.json) | 108.7 | 157 | 179.2 | 181 |
| [麦田，摇铃上菜](../Builds/Production/FirstSnow/bell/534ceb46c7/farm/result.json) | 113.1 | 144.4 | 166.6 | 168.5 |
| [车轮，测试餐铃与回桌](../Builds/Production/FirstSnow/bell/534ceb46c7/road/result.json) | 159.9 | 193.3 | 215.3 | 216.9 |
| [选「一起搭桥」](../Builds/Production/FirstSnow/passes/534ceb46c7/cross/result.json) | 130.3 | 179.3 | 201.6 | 202.9 |
| [等待三次纸条](../Builds/Production/FirstSnow/passes/534ceb46c7/letters/result.json) | 144.7 | 192.9 | 214.5 | 216.1 |
| [问麦田，使用沙漏](../Builds/Production/FirstSnow/passes/534ceb46c7/farm/result.json) | 113.8 | 162.8 | 184.5 | 185.9 |
| [问粮路，使用沙漏](../Builds/Production/FirstSnow/passes/534ceb46c7/road/result.json) | 163.2 | 211.8 | 234.3 | 235.8 |
| [跟拍并冲印](../Builds/Production/FirstSnow/passes/534ceb46c7/prints/result.json) | 116.9 | 167.8 | 189.8 | 192.5 |
| [制作风标](../Builds/Production/FirstSnow/passes/534ceb46c7/crest/result.json) | 127.7 | 179 | 201.4 | 203.4 |
| [桌上已有一盘再补粮](../Builds/Production/FirstSnow/passes/534ceb46c7/second/result.json) | 246.8 | 283.7 | 306.2 | 307.7 |
| [运粮，原速](../Builds/Production/FirstSnow/live.json) | 335.5 | 385.1 | 407.2 | 408.3 |

**节奏和停留**　在两局正常时钟测试里，拿住水杯 17.3 秒、铅笔 18.0 秒、台灯 17.3 秒后指路仍然有效。选择「带我找水」与「一起搭桥」的两局分别约 3 分 01 秒和 3 分 23 秒重开。只用原速的运粮局约 6 分 48 秒，其中把光还给麦田后到收到邀请约 216 秒。沙漏运粮局相应的一段约 73 秒。后续真人首玩要观察是否能主动发现沙漏，是否把这段等待理解成卡关。钟表时间受同时运行的测试影响。

**声音复测**　最初并行测试的[一次记录](../Builds/Production/FirstSnow/recheck/534ceb46c7/attempt1/result.json)出现了 55 次片段启动，但监听的第一个混音器只推进到第二秒，后续没有捕捉到非零电平。保留失败记录。[单独重跑同一局](../Builds/Production/FirstSnow/passes/534ceb46c7/letters/result.json)重新取得 2971 个非零采样窗，峰值约 0.265，无满幅窗。另用普通入口[正常进入](../Builds/Production/FirstSnow/534ceb46c7/mixers/ordinary.json)和[模拟音频设备初始化超时](../Builds/Production/FirstSnow/534ceb46c7/mixers/timeout.json)，跟踪每个新建的混音器。后者复现首通道约 1.81 秒关闭且无信号，替代通道有输出。两次都用合成失焦事件触发暂停，恢复、静音和重新开启均符合预期。旧记录只监测首通道，无法据此判定当时整局听感。电平抽样也不能排除采样间隙的异常或替代真人听测。

**放大读信**　配对测试 Chrome 和 Firefox 的麦田、运粮、双路线结局。逐一获取可见的称呼、正文与落款，和完整的信件文本核对。关闭后检查清空、焦点回到明信片、夜宴时间及状态未变。核对 [Firefox 回信](../Builds/Production/FirstSnow/Firefox/road-20261229T225824016Z/letter.jpg)和[两浏览器逐项结果](../Builds/Production/FirstSnow/Firefox/current.json)。

**适用范围**　自动流程覆盖生产包内的种田、运粮、回礼和结局。两组冻结版的真人首次体验、目标电脑、实际托管、素材分发权与参赛资格仍需独立核查。仅供本地试玩，未发布、未提交。

### RC72 · 指路能不能等玩家

[游戏](../Builds/神明的桌面-空碟-RC72.html) · [卡点图解](../Builds/Production/Span/checkpoints.html) · [流程核验](../Builds/Production/Span/progression.json) · [Firefox 的两条心愿](../Builds/Production/Span/Firefox/replies.json) · [独立复建](../Builds/Production/Span/source.json) · [模型和声音核对](../Builds/Production/Span/lineage.json)

**原来的问题**　用同一个脚本请求指路，拿起物件后推进 17 秒左右的游戏时间。[旧版铅笔](../Builds/Production/Span/consider/79ffe8ff36/road-click-small-thinking.jpg)与[旧版杯子](../Builds/Production/Span/consider/79ffe8ff36/farm-before-long-cup.jpg)失去落点。新版七组专项测试包含单击、按住拖动、反向旋转、滚轮修正、取消、慢慢浇水和改变窗口大小。[窗口记录](../Builds/Production/Span/consider/5146a179aa/road-layout.json)的两段台词各测 9 种尺寸，再回到原宽度。核对实际文字与控件区域、可见性及口信可点性。

**在正常入口停下来**　解压本版 Web 包，在 Chrome 按正常时间操作。拿起铅笔时故意按错一次方向。拿笔 18.0 秒、拿灯 17.3 秒、另一局拿杯 17.4 秒后，仍能看到落点并完成操作。两局都走到接礼、入座和重开。[铅笔](../Builds/Production/Span/patient/5146a179aa/crossing/still-pencil.jpg) · [台灯](../Builds/Production/Span/patient/5146a179aa/crossing/still-lamp.jpg) · [水杯](../Builds/Production/Span/patient/5146a179aa/wheat/still-cup.jpg)

**等待口信**　同一条运粮路线，取脚本确认搭桥到读取借光口信、以及第一趟快进结束到读取交灯口信的秒数。每版各一局，含脚本规定的查看时间。两段之外的村民生产和运粮时间另计。

| 版本 | 等借光 | 等交灯 |
| --- | ---: | ---: |
| [RC71](../Builds/Production/Iris/passes/79ffe8ff36/letters/result.json) | 11.0 | 11.4 |
| [RC72](../Builds/Production/Span/passes/5146a179aa/letters/result.json) | 2.1 | 2.4 |

**十三局自动试玩**　Chrome，解压包普通入口，正常时钟，可使用游戏里的沙漏和餐铃。下表为从打开页面前开始的累计秒数。单独用模拟步复测 15 次途中恢复，覆盖[种子与供水](../Builds/Production/Span/recovery/5146a179aa/cap.json)、[车轮与运粮](../Builds/Production/Span/recovery/5146a179aa/road.json)、邀请和待领的回礼。

| 路线 | 收到邀请 | 上齐 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [拿杯后停留再浇地](../Builds/Production/Span/patient/5146a179aa/wheat/result.json) | 126.9 | 175.7 | 197.8 | 198.9 |
| [转错方向，拿笔与灯时分别停留](../Builds/Production/Span/patient/5146a179aa/crossing/result.json) | 159.1 | 208.5 | 231.1 | 233.1 |
| [选「带我找水」](../Builds/Production/Span/passes/5146a179aa/sow/result.json) | 108 | 156.9 | 179.1 | 180.1 |
| [麦田，摇铃上菜](../Builds/Production/Span/bell/5146a179aa/farm/result.json) | 113.1 | 144.8 | 167 | 168.2 |
| [车轮，测试餐铃与回桌](../Builds/Production/Span/bell/5146a179aa/road/result.json) | 160.2 | 192.7 | 214.7 | 216.6 |
| [选「一起搭桥」](../Builds/Production/Span/passes/5146a179aa/cross/result.json) | 132.2 | 181.6 | 203.6 | 205.8 |
| [等待三次纸条](../Builds/Production/Span/passes/5146a179aa/letters/result.json) | 153.5 | 202.5 | 225.1 | 226.7 |
| [问麦田，使用沙漏](../Builds/Production/Span/passes/5146a179aa/farm/result.json) | 114.3 | 162.6 | 184.9 | 186.4 |
| [问粮路，使用沙漏](../Builds/Production/Span/passes/5146a179aa/road/result.json) | 161.9 | 210.9 | 233 | 235.4 |
| [跟拍并冲印](../Builds/Production/Span/passes/5146a179aa/prints/result.json) | 116.7 | 167.1 | 189.6 | 192.3 |
| [制作风标](../Builds/Production/Span/passes/5146a179aa/crest/result.json) | 126 | 176.6 | 199.1 | 201.1 |
| [桌上已有一盘再补粮](../Builds/Production/Span/passes/5146a179aa/second/result.json) | 243.3 | 279.4 | 302 | 303.5 |
| [运粮，原速](../Builds/Production/Span/live.json) | 334.6 | 383.3 | 405.6 | 407.2 |

**适用范围**　上述计时反映本机自动操作。RC71 的两块显卡与开局限速基线单列在下文。开局头几秒的核显掉帧仍需优化。两组冻结版的真人首次试玩、目标电脑和实际托管、素材分发权与参赛条件均需独立核查。本版仅做本地候选，未发布、未提交。

### RC71 · 核显拿放与夜宴停顿

[打开游戏](../Builds/神明的桌面-空碟-RC71.html) · [十处实机图解](../Builds/Production/Iris/checkpoints.html) · [切换场景看曲线](../Builds/Production/Iris/cadence.html) · [逐项结果](../Builds/Production/Iris/79ffe8ff36/contrast.json) · [完整流程核验](../Builds/Production/Iris/progression.json)

**先查种子和车轮**　从解压后的 Web 包进入，两条路线都走到宴席、接礼、入座、重开。另用六组窗口及路线复测选择提示，十五次读档复测中途恢复。读档覆盖种子、等桥的车轮、架好的桥、待领的礼物等。Firefox 独立复测了[两组回应](../Builds/Production/Iris/Firefox/replies.json)、[缺光与交灯](../Builds/Production/Iris/Firefox/letter.json)和[拍照](../Builds/Production/Iris/Firefox/photos.json)。下表为 Chrome 正常时钟脚本各一局，时间从打开页面前算起，单位为秒。脚本可以使用游戏内沙漏与餐铃。不能据此预测第一次游玩的时长。

| 路线 | 收到邀请 | 上齐 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [选「带我找水」](../Builds/Production/Iris/passes/79ffe8ff36/sow/result.json) | 108.9 | 157.9 | 179.7 | 181.4 |
| [麦田，摇铃上菜](../Builds/Production/Iris/bell/79ffe8ff36/farm/result.json) | 111.3 | 142.5 | 164.8 | 166.5 |
| [车轮，测试餐铃与回桌](../Builds/Production/Iris/bell/79ffe8ff36/road/result.json) | 160.9 | 194.6 | 216.7 | 217.8 |
| [选「一起搭桥」](../Builds/Production/Iris/passes/79ffe8ff36/cross/result.json) | 129.7 | 178.5 | 200.5 | 202.5 |
| [等待三次纸条](../Builds/Production/Iris/passes/79ffe8ff36/letters/result.json) | 180.8 | 229.5 | 252.2 | 254 |
| [问麦田，使用沙漏](../Builds/Production/Iris/passes/79ffe8ff36/farm/result.json) | 111.5 | 160.2 | 182.2 | 183.7 |
| [问粮路，使用沙漏](../Builds/Production/Iris/passes/79ffe8ff36/road/result.json) | 162.9 | 211.6 | 233.5 | 235.4 |
| [跟拍并冲印](../Builds/Production/Iris/passes/79ffe8ff36/prints/result.json) | 116.3 | 167.1 | 189 | 191.6 |
| [制作风标](../Builds/Production/Iris/passes/79ffe8ff36/crest/result.json) | 124.4 | 175.5 | 198.3 | 200.3 |
| [桌上已有一盘再补粮](../Builds/Production/Iris/passes/79ffe8ff36/second/result.json) | 242.2 | 279.3 | 302.1 | 304 |
| [运粮，原速](../Builds/Production/Iris/live.json) | 335.4 | 384.1 | 406.1 | 407.1 |

**等待与补救**　原速运粮这局从交灯到邀请约 217.4 秒，使用沙漏的另一局约 73.4 秒。两条路线从收到邀请到能接礼都测得 48.7 秒。使用餐铃后，麦田线为 31.2 秒，运粮线为 33.7 秒。缺粮时，已摆好的一盘会保留。测试里白天补到 7 份，第二次上桌花了 6 份，收礼后余 1 份。计时含用户界面操作，运粮线还包含中途返回一次全桌。

**种子与车轮的可见反馈**　[种子选择](../Builds/Production/Iris/answer/79ffe8ff36/farm-small-seed.jpg) · [两碗齐了](../Builds/Production/Iris/answer/79ffe8ff36/farm-small-enough.jpg) · [车轮心愿](../Builds/Production/Iris/answer/79ffe8ff36/road-wheel.jpg) · [两端都对齐](../Builds/Production/Iris/answer/79ffe8ff36/road-small-bridge.jpg) · [种田恢复](../Builds/Production/Iris/recovery/79ffe8ff36/cap.json) · [运粮恢复](../Builds/Production/Iris/recovery/79ffe8ff36/road.json)。小窗口架桥成功时，顶部和铅笔附近会同时提示松手，信息有重复。后续本版独立试玩时留意玩家会不会因此迟疑。

**画面与操作**　同一台 AMD Ryzen 7 7800X3D 8-Core Processor，Chrome 159.0.8154.113 无头模式。核显 AMD Radeon Graphics 的窗口是 1280 × 720，独显 RTX 5070 是 1920 × 1080。每格合并三段，每段超过 30 秒。以下为相邻绘制帧的浏览器回调时间戳之差，单位毫秒。P95 表示 95% 的帧间隔在该值以内。未计显示器扫描延迟。

| 版本与场景 | 中位数 | P95 | 最慢 | 超过 50 ms | 超过 100 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| RC70 核显 · 拿放 | 25.0 | 25.1 | 33.3 | 0 | 0 |
| RC71 核显 · 拿放 | 16.6 | 16.7 | 25.1 | 0 | 0 |
| RC71 独显 · 拿放 | 4.2 | 4.3 | 33.4 | 0 | 0 |
| RC70 核显 · 上菜 | 16.7 | 16.8 | 149.9 | 5 | 3 |
| RC71 核显 · 上菜 | 16.7 | 16.8 | 58.3 | 2 | 0 |
| RC70 独显 · 上菜 | 4.2 | 4.3 | 237.6 | 7 | 6 |
| RC71 独显 · 上菜 | 4.2 | 4.3 | 45.9 | 0 | 0 |

**开局成本**　默认开局的核显从 1664 × 936 切到 1280 × 720。三次实测距首帧各 1.65、1.77、1.76 秒。切换前后五个间隔中最长 50.0 毫秒。拿放行只计稳定后转动桌面、拿起和取消饼干、铅笔及水杯的时间段。独显三次保持原精度。下方加载测试另看刚进游戏的 1.5 秒，帧间隔中位数 25、P95 29.2 毫秒。这段仍未达到精细档目标。另用[四个窗口](../Builds/Production/Iris/79ffe8ff36/controls)验证自动、手动、键盘、减少动态、刷新及重开。

**上菜**　两版在核显都用轻量，独显都用精细。从同一个[正常游玩进度](../Builds/Production/Framecheck/3345b434a1/origin/result.json)继续。只换临时副本的版本与地址，核对世界快照后等待 450 毫秒，开始记录上菜。每段摇铃和查看餐位各 7 次，核对速度、餐位、六份餐点和未接的第七份回礼。核显还有 2 个超过 50 毫秒的间隔。对照在普通游戏上完成，诊断用的隐藏界面与试绘版本不计入。

**开局加载**　核显默认设置，本地回环 HTTP 提供与 Web 包相同的未压缩页面。20 Mbps 模拟往返 80 毫秒，8 Mbps 对应 150 毫秒。每次冷启动使用新浏览器配置，重复打开使用同一配置的新标签。直接看全桌，从导航计到首个有内容的绘制、第一次成功拖起饼干。表内为秒。

| 限速与缓存 | 首屏最慢 | 拿起中位数 | 拿起最慢 | 目标 | 拿起达标 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 20 Mbps · 冷 | 0.620 | 3.898 | 4.123 | 6 | 5/5 |
| 20 Mbps · 热 | 0.152 | 1.643 | 1.655 | 3 | 5/5 |
| 8 Mbps · 冷 | 0.676 | 8.030 | 8.085 | 12 | 5/5 |
| 8 Mbps · 热 | 0.180 | 1.689 | 1.721 | 3 | 5/5 |

首次拖起的事件到脚本提交画面 P95 为 33.1 毫秒。同页重开十次，最慢 6.9 毫秒。[加载原始记录](../Builds/Production/Iris/79ffe8ff36/opening/apu-plain-five.json) · [旧版五场景逐帧记录](../Builds/Production/Framecheck/3345b434a1/report.html) · [旧版取景器单独横拖](../Builds/Production/Framecheck/3345b434a1/lens.json)。旧版取景器在两块显卡上各单测 21 次，旧版的计时不转记为本版成绩。

**本地候选**　[源码重建](../Builds/Production/Iris/source.json)逐字节核对游戏、Web 包与压缩页面。[导出核查](../Builds/Production/Iris/lineage.json)对应 47 个 Tripo 模型、1 个共用模型和 15 段音频。两组冻结版的真人首玩、指定设备、线上托管、资产分发授权与参赛资格仍待核查。未发布、未提交。

### RC70 · 晚餐到底要等多久

[试玩](../Builds/神明的桌面-空碟-RC70.html) · [十处实机图解](../Builds/Production/Supperbell/checkpoints.html) · [整局与专项核验](../Builds/Production/Supperbell/progression.json) · [源码复建](../Builds/Production/Supperbell/source.json) · [导出包核对](../Builds/Production/Supperbell/lineage.json)

**两次对照**　Chrome 打开解压的 Web 包，以正常时钟自动操作。下表统计从月亮信出现到脚本确认可以接礼的秒数，包含拉绳、镜头切换和观察。默认速度下也要等玩家接礼。运粮加速局另含键盘开关、暂停、返回全桌和再次入镜，两个样本的操作时长有差异。

| 路线 | 原速上菜 | 使用餐铃 | 最后一次摇铃到摆好回礼 | 结局 |
| --- | ---: | ---: | ---: | --- |
| 麦田 | 48.9 | 31.8 | 17.92 | 一穗麦，七份饭 |
| 运粮 | 49.0 | 33.8 | 15.41 | 灯火过桥 |

**从第一餐玩到重开**　每一行是一局，秒数从打开页面前开始。两次摇铃记录只在读取画面时记录亮点数，两位村民同时上菜时可能一次读到两份。不同走法包含读口信、选回应、错误摆放后的修正、拍照或看村民做工的时间。脚本只用屏幕上的普通操作，读取本地检查点和音频信号，不代替真人体验。

| 实操记录 | 月亮信 | 待接礼 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [选「带我找水」](../Builds/Production/Supperbell/passes/3345b434a1/sow/result.json) | 112.5 | 161.5 | 184.5 | 186.7 |
| [麦田，摇铃上菜](../Builds/Production/Supperbell/bell/3345b434a1/farm/result.json) | 112.6 | 144.4 | 166.5 | 167.9 |
| [车轮，测试餐铃与回桌](../Builds/Production/Supperbell/bell/3345b434a1/road/result.json) | 158.9 | 192.7 | 214.9 | 216.9 |
| [选「一起搭桥」](../Builds/Production/Supperbell/passes/3345b434a1/cross/result.json) | 128.7 | 177.8 | 199.7 | 200.8 |
| [等待三次纸条](../Builds/Production/Supperbell/passes/3345b434a1/letters/result.json) | 180.6 | 229.5 | 252 | 253.6 |
| [问麦田，使用沙漏](../Builds/Production/Supperbell/passes/3345b434a1/farm/result.json) | 115 | 163.9 | 186.3 | 187.9 |
| [问粮路，使用沙漏](../Builds/Production/Supperbell/passes/3345b434a1/road/result.json) | 160.5 | 209.5 | 231.9 | 233.6 |
| [跟拍并冲印](../Builds/Production/Supperbell/passes/3345b434a1/prints/result.json) | 114.8 | 166 | 188.3 | 190.9 |
| [制作风标](../Builds/Production/Supperbell/passes/3345b434a1/crest/result.json) | 126.2 | 176.9 | 199.7 | 201.1 |
| [桌上已有一盘再补粮](../Builds/Production/Supperbell/passes/3345b434a1/second/result.json) | 242 | 278.4 | 301.3 | 303.2 |
| [运粮，原速](../Builds/Production/Supperbell/live.json) | 331.2 | 380.3 | 402.8 | 403.7 |

**种子与车轮**　种子是供粮选择，原地等待不会自动变成车轮。走麦田线时要留够两碗水。走粮路线时，两端搭稳后要照亮对岸，大胡子举灯后再还光给麦田，等村民完成独立运粮。[直接从种子转去修桥](../Builds/Production/Supperbell/answer/3345b434a1/fork.json)、[挪动铅笔触发车轮再修桥](../Builds/Production/Supperbell/answer/3345b434a1/road.json)、[分次倒水](../Builds/Production/Supperbell/answer/3345b434a1/farm.json)均从游戏入口走到入座和重开。另测三条小窗口路径，以及[收杯时机、键盘与暂停](../Builds/Production/Supperbell/corners/3345b434a1/farm.json)。两条供粮路线分别在 [5 处](../Builds/Production/Supperbell/recovery/3345b434a1/cap.json)与 [10 处](../Builds/Production/Supperbell/recovery/3345b434a1/road.json)刷新恢复。

**七份晚餐**　[只有一盘](../Builds/Production/Supperbell/edges/3345b434a1/shortfield.json)与[小车缺最后一趟](../Builds/Production/Supperbell/edges/3345b434a1/shortnight-small.json)等四次短缺时核查餐铃隐藏、回桌补粮、原盘保留、七份来源唯一。每次只发出一封邀请并接礼一次。[混合餐](../Builds/Production/Supperbell/supper/3345b434a1/mixed.json)逐一核对六人的原料、端菜人和点击后的实际库存。摇铃两局都只扣七份，第七份摆稳时恢复原速，接礼前保留玩家输入时机。

**兼容性与范围**　Firefox 复测[普通分支](../Builds/Production/Supperbell/Firefox/current.json)、[祈愿回应](../Builds/Production/Supperbell/Firefox/replies.json)、[指路](../Builds/Production/Supperbell/Firefox/letter.json)和[跟拍](../Builds/Production/Supperbell/Firefox/photos.json)。[嵌入检查](../Builds/Production/Supperbell/embedded.json)与[三种视口的十项指路](../Builds/Production/Supperbell/checkpoints/3345b434a1/result.json)另计。餐铃耗时取自本机 Chrome。两组冻结版真人首玩、指定硬件和网络、真实托管、模型与声音分发授权、参赛资格与赛期仍待独立核查。没有发布或提交。

### RC69 · 回应后还能自己动手吗

[试玩](../Builds/神明的桌面-空碟-RC69.html) · [十处实机图解](../Builds/Production/Dipper/checkpoints.html) · [整局与专项核验](../Builds/Production/Dipper/progression.json) · [源码复建](../Builds/Production/Dipper/source.json) · [导出包核对](../Builds/Production/Dipper/lineage.json)

**解压 Web 包后直接玩**　使用 Chrome 从普通入口自动操作。第一餐后点「一颗种子」，随后直接选想帮的一件事。找到星星后，沿它标出的拾取点和落点操作水杯、铅笔和台灯。种田线第 35.8 秒选找水，第 42.7 秒已接两碗。运粮线第 39.8 秒确认铅笔桥成立，第 46.1 秒选择借光，第 67 秒选择交灯。另走了一遍关掉卡片、故意错放铅笔、等纸条来问的旧玩法。以下为启动脚本后的秒数，包含开场、阅读等待和移动鼠标。除原速一行外，村民工作时会使用沙漏。路径和机器负载不同，用时只作记录，不能据此推算真人首玩时间。

| 路径 | 收到邀请 | 上菜完成 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [选「带我找水」](../Builds/Production/Dipper/passes/749cb737bb/sow/result.json) | 110.8 | 159.2 | 181.9 | 183.5 |
| [选「一起搭桥」](../Builds/Production/Dipper/passes/749cb737bb/cross/result.json) | 129.1 | 179.1 | 201.3 | 203.9 |
| [等待三次纸条](../Builds/Production/Dipper/passes/749cb737bb/letters/result.json) | 183.8 | 233.3 | 255.7 | 257.1 |
| [问麦田，使用沙漏](../Builds/Production/Dipper/passes/749cb737bb/farm/result.json) | 114.5 | 163.3 | 185.7 | 186.7 |
| [问粮路，使用沙漏](../Builds/Production/Dipper/passes/749cb737bb/road/result.json) | 161.4 | 209.8 | 231.8 | 233.5 |
| [跟拍并冲印](../Builds/Production/Dipper/passes/749cb737bb/prints/result.json) | 117 | 168 | 190.1 | 192.7 |
| [制作风标](../Builds/Production/Dipper/passes/749cb737bb/crest/result.json) | 127.9 | 179.2 | 201.6 | 203.9 |
| [桌上已有一盘再补粮](../Builds/Production/Dipper/passes/749cb737bb/second/result.json) | 244.4 | 281.5 | 303.7 | 305.3 |
| [运粮，原速](../Builds/Production/Dipper/live.json) | 332.5 | 381.5 | 404.2 | 405.6 |

**更容易出错的操作**　下面用分步时钟，在交互前后检查快照。开始指路的那一刻，食物、村民、祈愿和时间都不变。所有实际进度仍来自游戏里的正常手势和模拟。

- [种子后分次倒水](../Builds/Production/Dipper/answer/749cb737bb/farm.json)、[错放铅笔再听车轮](../Builds/Production/Dipper/answer/749cb737bb/road.json)、[从种子直接改走粮路](../Builds/Production/Dipper/answer/749cb737bb/fork.json)均走到入座、重开。三种情况各另跑了一次 640 × 360、键盘选回应、减少动态效果的组合。
- [在近景和全桌切换八种尺寸](../Builds/Production/Dipper/corners/749cb737bb/farm.json)。初稿 612 × 345 时，鼠标留在旧心愿按钮上会让它的说明挡住「带我找水」。现已错开显示。复查所有回应按钮、暂停和导航的点击中心。另测回桌后按 G、指路中按 Esc、回程中取消、暂停恢复、按第一条松手提示停水，确认瓶盖水量达到两碗且未满，村民独立收成。
- [麦田五次刷新](../Builds/Production/Dipper/recovery/749cb737bb/cap.json)、[运粮十次刷新](../Builds/Production/Dipper/recovery/749cb737bb/road.json)。暂停再重新载入，逐次核对祈愿、水量、庄稼、粮食、灯、桥和模拟时刻。每局只发一次邀请、只收一次礼，最后重开。
- Firefox 通过[近景回应](../Builds/Production/Dipper/Firefox/replies.json)、[桌边纸条](../Builds/Production/Dipper/Firefox/letter.json)、[跟拍相簿](../Builds/Production/Dipper/Firefox/photos.json)和[七组常规场景](../Builds/Production/Dipper/Firefox/current.json)。[嵌入入口](../Builds/Production/Dipper/embedded.json)另测禁用存储、窄窗和无 WebGL 的恢复处理。图解十项在三种视口逐页核对，见[图解复测](../Builds/Production/Dipper/checkpoints/749cb737bb/result.json)。

**范围**　仅限本机与临时浏览器配置，使用独立存档。RC68 的两块显卡跟拍数据和多浏览器并行声音异常作为旧记录保留。本轮没有以旧版性能结果代替新包的目标设备测试。两个冻结版本的真人首玩、真实托管、声音与模型分发授权、赛期及参赛资格仍需独立验收。没有发布或提交。

### RC68 · 从第二个祈愿到最后一个座位

[进入本地版](../Builds/神明的桌面-空碟-RC68.html) · [七处卡关图解](../Builds/Production/Darkroom/checkpoints.html) · [流程记录](../Builds/Production/Darkroom/progression.json) · [性能记录](../Builds/Production/Framecheck/timing-cart.json) · [源码重建](../Builds/Production/Darkroom/source.json)

**先检查会停在哪里**　RC67 已调整种田缺光时的指路、握住铅笔立即转向和小窗纸条位置。本轮沿用这些修正，逐段复测新的 HTML 和 Web 包。

| 看到的现象 | 应有的后续变化 | RC68 核对 |
| --- | --- | --- |
| 点过种子，仍是同一个祈愿 | 看完祈愿和继续等 35 秒都能保留求助。让双辫子从瓶盖独立取水和浇地，或改走运粮线 | [等候和完整一茬](../Builds/Production/Darkroom/flow/d8e3e7dc47/cap.json)、[先浇田再补瓶盖](../Builds/Production/Darkroom/flow/d8e3e7dc47/garden.json) |
| 杯子倒过水，村民没出发 | 有足够水并且田间有光时，村民才动身。分次注水不能吞掉前一次的余量 | [八种注水](../Builds/Production/Darkroom/again/d8e3e7dc47/sips.json)、[背光再开灯](../Builds/Production/Darkroom/halo/d8e3e7dc47/farm.json) |
| 种子后换成车轮 | 试着铺桥但没接上两岸，车夫会求助。桥稳后提示照亮对岸，独立送粮后动工 | [铅笔放偏、交灯、等候、刷新和重开](../Builds/Production/Darkroom/flow/d8e3e7dc47/story.json)、[先浇一点再架桥](../Builds/Production/Darkroom/flow/d8e3e7dc47/both.json) |
| 进粮很多仍没盖房 | 台灯一直照在桥上，囤到 30 份以上仍在借光。大胡子举灯后照回麦田，点亮 3 盏村灯，等独立一趟后动工 | [三次跟着星星走](../Builds/Production/Darkroom/passes/d8e3e7dc47/letters/result.json) |
| 已经上菜但缺六份 | 保留一盘，补水再收成，继续上满六盘，收礼、入座、重开 | [补粮整局](../Builds/Production/Darkroom/passes/d8e3e7dc47/second/result.json) |

**在容易停住的时刻刷新**　[麦田](../Builds/Production/Framecheck/d8e3e7dc47/recovery/cap.json)连续 5 次，[运粮](../Builds/Production/Framecheck/d8e3e7dc47/recovery/road.json)连续 10 次。暂停后重新载入同一页，逐次核对模拟步、祈愿、桥面、粮、水量、庄稼、灯数和供粮状态，再继续到收礼、入座和重开。此项使用分步时钟，不编辑存档。

**普通网页入口**　Chrome 从解压的 Web 包操作，时钟自然运行，除标注原速的一行，村民工作时使用游戏内的沙漏。数字是脚本开始后经过的秒数，包含开场、查看提示及等镜头。并行执行时机器负载不同，不能把这些秒数当作真人首玩用时。原速与快进从交灯到邀请同为 4268 个模拟步，邀请时都有 18 份余粮，扣除宴席与回礼后剩 11 份。

| 路线 | 邀请 | 上菜完成 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| [种田](../Builds/Production/Darkroom/passes/d8e3e7dc47/farm/result.json) | 114.5 | 163.2 | 185.7 | 187.9 |
| [种田并跟拍](../Builds/Production/Darkroom/passes/d8e3e7dc47/prints/result.json) | 110.1 | 159.9 | 181.5 | 183.4 |
| [种田并装风标](../Builds/Production/Darkroom/passes/d8e3e7dc47/crest/result.json) | 119.5 | 169.5 | 191.1 | 192.7 |
| [运粮](../Builds/Production/Darkroom/passes/d8e3e7dc47/road/result.json) | 159.5 | 208.9 | 231.1 | 233.1 |
| [运粮，按三次提示走](../Builds/Production/Darkroom/passes/d8e3e7dc47/letters/result.json) | 172 | 221.7 | 244.6 | 246.4 |
| [第二茬补粮](../Builds/Production/Darkroom/passes/d8e3e7dc47/second/result.json) | 244.8 | 280.8 | 303.4 | 305 |
| [运粮，原速](../Builds/Production/Darkroom/live.json) | 330.4 | 380.1 | 403.1 | 405.2 |

**取景与拍照**　每版每块显卡分别串行运行三轮，单轮至少 30 秒，重放各自正式入口产生的运粮存档，每轮 7 次快门。以下为三轮合并的毫秒值。反馈是从输入到界面标出快门，入册是到照片准备好，两者在新版分开。间隔统计绘出游戏的浏览器动画帧时间戳，未测显示器出光。最大间隔包含首次进跟拍。

| 设备与画质 | 版本 | 间隔中位 / P95 | 最大 | 超 50 / 100 毫秒次数 | 快门反馈中位 / P95 | 入册中位 / P95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| AMD Radeon 核显，1280 × 720，轻量 | RC67 | 12.6 / 16.7 | 283.4 | 27 / 3 | 79.5 / 91.2 | 79.5 / 91.2 |
| AMD Radeon 核显，1280 × 720，轻量 | RC68 | 12.6 / 16.7 | 70.9 | 6 / 0 | 12.5 / 16.5 | 87.7 / 103.3 |
| RTX 5070，1920 × 1080，标准 | RC67 | 4.2 / 4.3 | 333.4 | 6 / 3 | 13.5 / 44.6 | 13.5 / 44.5 |
| RTX 5070，1920 × 1080，标准 | RC68 | 4.2 / 4.3 | 41.7 | 0 / 0 | 3 / 3.3 | 33.9 / 65 |

**把入镜和拍照分开看**　从跟拍按钮操作前开始计时，下表列出三轮首秒内的最大绘制间隔，单位为毫秒。核显上新版仍有部分超过 50 毫秒的间隔，发生在快门之后。反馈显示快并不等于后续每帧都快。

| 同一主机 | RC67 三轮 | RC68 三轮 |
| --- | --- | --- |
| 核显 | 283.4、237.5、233.4 | 20.9、20.9、20.9 |
| 独显 | 329.2、329.1、333.4 | 16.6、20.9、16.7 |

[复测方法](../SourceAssets/Production/Framecheck/README.md)　单机两块实际适配器，独立临时配置。另测[延迟冲印与重开](../Builds/Production/Darkroom/late/d8e3e7dc47/farm.json)和[禁用 Worker](../Builds/Production/Darkroom/late/d8e3e7dc47/direct.json)。这两组人为推迟照片交付，核对退出、冲印失败、暂停后返回和重开。跨浏览器记录包括 Firefox 的[七组常规场景](../Builds/Production/Darkroom/Firefox/current.json)、[麦田与架桥指路](../Builds/Production/Darkroom/Firefox/letter.json)、[相簿](../Builds/Production/Darkroom/Firefox/photos.json)。

**声音复测**　并行跑多个浏览器时，[跟拍](../Builds/Production/Darkroom/check-audio/d8e3e7dc47/prints/result.json)与[风标](../Builds/Production/Darkroom/check-audio/d8e3e7dc47/crest/result.json)都到达重开，但两次分析器的信号计数为 0，音频时钟只记录到前两秒。保留两次原记录，同一包和同一脚本分开复跑后都有信号。尚不能据此定位无声原因。测量取自 Web Audio 压缩器之后，未验证系统实际输出或多实例兼容性。

**尚未覆盖**　上一版 RC67 的本机回环限速结果见[原始传输](../Builds/Production/Thimble/startup.json)与[gzip](../Builds/Production/Thimble/gzip.json)。20 和 8 Mbit/s 下各 5 次冷启动，原始传输的首次交互中位 4.01 和 8.13 秒，gzip 为 3.70 和 6.83 秒。这些数据只作旧版参考。RC68 仍需目标设备、真实托管和两组独立真人验收。模型和声音来源的字节核对不授予分发权。授权、参赛资格、对外发布与提交均未在此验收。

### RC67 · 跟着屏幕上的星星能不能到终点

[本地试玩](../Builds/神明的桌面-空碟-RC67.html) · [画面图解](../Builds/Production/Thimble/guide.html#letters) · [核对记录](../Builds/Production/Thimble/progression.json) · [源码重建](../Builds/Production/Thimble/source.json)

**先复现，再按同样的手势复测**　此前的顺流程脚本把鼠标移到事先算好的世界位置。本次从界面上读取星星圆圈的中心，握住物件后重新读一次，按玩家眼前的提示落下。

| 情境 | 复现的问题 | RC67 复测 |
| --- | --- | --- |
| 瓶盖满了，田里背光 | [旧星星](../Builds/Production/Thimble/halo/c48d6d66b9/farm-light-drop.jpg)还指着远岸，310 步后，两块田的水量仍是零 | [新落点](../Builds/Production/Thimble/halo/42981852be/farm-light-drop.jpg)在田间。310 步后已浇第一碗，村民继续工作直至邀请 |
| 按下黄铅笔，先按 E 再拖动 | [旧提示](../Builds/Production/Thimble/pointer/c48d6d66b9/road-bridge.jpg)要求转向。实际按键因未拖够 6 像素被忽略 | [新落点](../Builds/Production/Thimble/passes/42981852be/letters/drop-pencil.jpg)随握点转动。另测反转、滚轮、先拖后转、轻点拿放及取消，详见[小窗记录](../Builds/Production/Thimble/grip/42981852be/road-small.json) |
| 等车夫开口 | [初版小窗](../Builds/Production/Thimble/shelter/f40dd81367/road-small-first.jpg)中，纸条挤到祭坛位置 | [调整后的纸条](../Builds/Production/Thimble/shelter/42981852be/road-small-first.jpg)会避开拾取点。种子、车轮两种场景各在 1280 × 720 和 640 × 360 采样，共 214 帧、4066 个可点击中心，距离纸条均至少 6 像素。每次前进 6 步，限这两处、默认视角的采样结果 |

**从普通入口试玩**　[这一局](../Builds/Production/Thimble/passes/42981852be/letters/result.json)从本地解压的 Web 包开始，不开调试模式，用 Chrome 自动操作。故意把铅笔放偏，等村民主动开口，再根据可见星星拿取与放置。第 53.6 秒向车夫问路，第 68.4 秒借灯，第 96.9 秒问如何交灯。等待时用了沙漏。下表单位为秒。

| 路线 | 邀请 | 入座 | 重开 |
| --- | ---: | ---: | ---: |
| 运粮，等三次提示 | 169.5 | 239.3 | 240.9 |
| 运粮，沙漏 | 162.7 | 234.3 | 236.8 |
| 种田，沙漏 | 115.6 | 187.1 | 188.8 |
| 种田并跟拍，沙漏 | 118.5 | 191.7 | 194.4 |
| 两次收成补粮，沙漏 | 242.6 | 302.2 | 303.7 |
| 运粮，原速 | 333.2 | 405.3 | 407.3 |

**交叉检查**　另测四条祈愿路径、八种分次注水、断桥、补粮、戒心、暂停恢复、跟拍、相簿和建筑风标。Firefox 在 1920 × 1080 完成[缺光和架桥专项](../Builds/Production/Thimble/Firefox/letter.json)、[相簿](../Builds/Production/Thimble/Firefox/photos.json)和[七组场景](../Builds/Production/Thimble/Firefox/current.json)。第一次退出时临时配置文件尚未释放，延长退出等待。另一次取消饼干后立即取第二次，测试读取了上一帧的拾取点。复测先请求重绘，确认游戏时刻未变后才再次取饼干。

HTML 与 Web 包从源码在空目录重建后逐字节相同，核对 47 件 Tripo 模型与 15 项声音。两组真人首玩、目标机、正式托管、授权与参赛资格仍待验。本次只完成本地测试，未发布、未提交。

### RC66 · 跟拍与相簿

[试玩](../Builds/神明的桌面-空碟-RC66.html) · [图解](../Builds/Production/Sunprint/guide.html#photos) · [过桥短片](../Builds/Production/Sunprint/film/c48d6d66b9/Across_the_pencil.mp4) · [完整核对](../Builds/Production/Sunprint/progression.json) · [Firefox](../Builds/Production/Sunprint/Firefox/current.json) · [重建记录](../Builds/Production/Sunprint/source.json)

**取景与遮挡**　在 [640 × 360 开启减少动态效果的初版](../Builds/Production/Sunprint/sight/e662167eea/farm-small-irrigation-0.jpg)中，双辫子的起步位置挨着快门。379 个有效取水样本有 36 个越过底部预留区域。调整固定机位后，[出发位置](../Builds/Production/Sunprint/sight/c48d6d66b9/farm-small-irrigation-0.jpg)和[取水终点](../Builds/Production/Sunprint/sight/c48d6d66b9/farm-small-irrigation-120.jpg)都能看清。

在 1280 × 720 普通跟随和 640 × 360 减少动态效果下，各测取水、推车、接灯三段。按每次 1、3、2 个模拟步采样，核对模型上的人物定位点与舞台、顶部进度、取景提示、暂停、返回、快门和缩略图的相对位置。新版本 1910 个有效样本均在预留范围内，人物定位点没有进入控件。只涵盖默认构图与这三段样本，不推断玩家自行旋转后的构图、全身遮挡或目标机帧率。[普通取水](../Builds/Production/Sunprint/sight/c48d6d66b9/farm.json) · [普通运粮与接灯](../Builds/Production/Sunprint/sight/c48d6d66b9/road.json) · [固定取水](../Builds/Production/Sunprint/sight/c48d6d66b9/farm-small.json) · [固定运粮与接灯](../Builds/Production/Sunprint/sight/c48d6d66b9/road-small.json)

**照片与进度**　两条路径、两种视窗都从第一餐走到入座，验证三种快门操作、交灯或邀请时离开镜头、打开相簿暂停、实际保存 JPG 和 PNG。三组附加测试核对鼠标旋转、滚轮推拉、快捷键、指定重拍与重开清空。普通与小窗能暂停读档，存储不可用时本页仍能看照片。关页前应先保存。[重拍与读档](../Builds/Production/Sunprint/reprint/c48d6d66b9/farm.json) · [禁用存储](../Builds/Production/Sunprint/reprint/c48d6d66b9/offline.json) · [导出的相簿](../Builds/Production/Sunprint/passes/c48d6d66b9/prints/sheet.png)

**普通网页入口**　解压同一份 Web 包，用 Chrome 脚本操作鼠标和键盘。下表单位为秒，包含进入、阅读口信与取样。打开沙漏和取景器都需要实际操作。短片用游戏的分步时钟逐帧截取，约 30 秒，省略了部分等待，无声，不用它估计时长。

| 路线 | 首次邀请 | 接礼 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| 种田，沙漏 | 112.5 | 165.0 | 184.4 | 185.8 |
| 种田，跟拍三张，沙漏 | 121.1 | 174.4 | 194.4 | 198.1 |
| 种田，做风标，沙漏 | 127.0 | 180.4 | 200.5 | 201.7 |
| 运粮，沙漏 | 162.0 | 213.4 | 233.3 | 235.3 |
| 运粮，原速 | 332.3 | 382.7 | 402.5 | 404.2 |
| 两次收成，开灯补粮，沙漏 | 164.1 | 280.3 | 300.1 | 301.9 |

[跟拍整局](../Builds/Production/Sunprint/passes/c48d6d66b9/prints/result.json)在第 53.2 秒进入相机，第 120.9 秒回到全桌。收到回礼后可以打开相簿，保存整页并重开。另核对四条心愿路径、八组分次注水、两种失误后的读档、三种供粮来源、断桥与补粮、夜宴餐位和结局。Firefox 七组为基础路线与界面复测。另开 1920 × 1080 的 Firefox 复测三次快门、相簿暂停、照片解码和继续后的邀请，参见[相簿记录](../Builds/Production/Sunprint/Firefox/photos.json)。重拍、固定机位与下载在 Chrome 核验。

首轮村庄测试连续拿饼干时曾在重绘前读取锚点。[失败记录](../Builds/Production/Sunprint/QA/e662167eea/before-settle.json)保留。用时钟前进零步的重绘同步画面，校验模拟时刻不变，再次拿饼干，保留禁止在同一盘上叠放的断言。[最终六组村庄记录](../Builds/Production/Sunprint/QA/c48d6d66b9/village.json)单独核对。

本地源码重建核对 HTML、Web 包及压缩传输文件。内嵌 47 件 Tripo 模型与 15 项声音载荷和 RC65 一致。两组真人首玩、目标设备、正式托管、授权与赛期资格仍待验。未发布、未提交。

### RC65 · 种子缺水和车轮停转时能否接着玩

[本地试玩](../Builds/神明的桌面-空碟-RC65.html) · [七组图解，含结局](../Builds/Production/Kindlewing/guide.html) · [汇总记录](../Builds/Production/Kindlewing/progression.json) · [Firefox](../Builds/Production/Kindlewing/Firefox/current.json) · [源码重建](../Builds/Production/Kindlewing/source.json)

**分次倒水**　[修复前的复现记录](../Builds/Production/Kindlewing/again/047e5082e6/farm.json)保留了失败用例。分给村民第一块饼干后，只给瓶盖倒半碗，读档后继续补水。每次都在取水途中补满，村民连续收成两次，已有十四份粮，仍判作协作。到第 11879 步，粮仓进度为零。

[同一路线复测](../Builds/Production/Kindlewing/again/4abd2862c6/farm.json)时，先让星光过期，再只倒半碗，暂停读档，继续等 520 步。瓶盖里仍有半碗。补满后双辫子跑了两趟，实际送入两碗，盖里还剩半碗。第一茬记作独立收成，随后建仓、赴宴、接礼、入座和重开。另用[八组水量](../Builds/Production/Kindlewing/again/4abd2862c6/sips.json)验证轻点后补足、分两次、分四次、略低于两碗后补足、刚好两碗、满盖和直接浇田后再蓄水。七组纯蓄水首茬独立。直接浇田那组先协作再独立。每组只发出一次邀请。

**车轮与灯**　[小窗口错位后读档](../Builds/Production/Kindlewing/again/4abd2862c6/road-small.json)保留停转的车轮。提示能找到挪过的铅笔。按 E 后看到[两端已接通](../Builds/Production/Kindlewing/workshop/4abd2862c6/road-small-placed.jpg)，放下桥，借台灯照对岸，再把光送回田边。村灯接力、独立运粮、驿站、邀宴、入座和重开全部完成。种田与运粮各自可通关。种子心愿在听完和观察后仍能操作。

**普通入口的实测时间**　从当前 Web 包解压出游戏首页，Chrome 本机脚本走普通时钟。秒数含开场、读口信与取样。沙漏由界面开启，遇到交灯或邀请会自动停下。短片和分步测试不计入下表。

| 玩法 | 收到邀请 | 接礼 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| 种田，沙漏 | 112.9 | 164.1 | 183.6 | 185.2 |
| 种田，做风标，沙漏 | 127.5 | 181.1 | 200.8 | 201.7 |
| 运粮，沙漏 | 161.4 | 213.7 | 232.8 | 233.9 |
| 运粮，原速 | 329.6 | 380.6 | 400.3 | 402.0 |
| 两茬收成，开灯补水，沙漏 | 164.9 | 282.9 | 302.2 | 303.9 |

[原速运粮](../Builds/Production/Kindlewing/live.json)从交还台灯到邀请用了 215.0 秒，[使用沙漏](../Builds/Production/Kindlewing/passes/4abd2862c6/road/result.json)用时 73.3 秒，两局的储粮变化一致。[开灯补粮](../Builds/Production/Kindlewing/passes/4abd2862c6/second/result.json)从第二次点沙漏到新粮入篮用了 40.9 秒，保留桌上第一盘。补粮、断桥、夜间修桥、戒备后祭坛回礼共六组额外复测均完成。

**交互与镜头**　在 1280 × 720 和 640 × 360 分别检查麦田与粮路，包含减少动态效果。星光不挡桌面点击，足量时立即提示停水，桥稳后提示放下。风标在木匠台试装、取消、读档、屋顶替换和重开都已检查。另用[正常游戏时钟从选风标到入座](../Builds/Production/Kindlewing/passes/4abd2862c6/crest/result.json)。[无声短片](../Builds/Production/Kindlewing/film/4abd2862c6/workshop.mp4)为本地游戏逐帧截取，分辨率 1280 × 720，每秒 20 帧，省略部分等待。

**范围**　Chrome 还检查四条心愿路径、六组村庄行为、三种食物来源组合、夜宴餐位、读档和打包入口。Firefox 另跑七组本机脚本，新增分次注水与风标细项在 Chrome 验证。47 件 Tripo 模型与 15 项声音载荷沿用 RC64。源码从临时目录重建，HTML 与 Web 包逐字节一致。本机自动化不能替代两组真人首玩、目标硬件、真实托管、授权核对和参赛资格复核。未发布、未提交。

### RC64 · 从第一餐到第七份

[本地试玩](../Builds/神明的桌面-空碟-RC64.html) · [五组图解，含结局](../Builds/Production/Reedlight/guide.html) · [流程及打包核验](../Builds/Production/Reedlight/progression.json) · [双浏览器](../Builds/Production/Reedlight/Firefox/current.json) · [源码重建](../Builds/Production/Reedlight/source.json)

**复现与修复**　从新局直接给蓝瓶盖装水。第一茬七份中的六份用于第一餐。开席上一盘后重新开灯，双辫子从长桌取水被粮仓阴影挡住。[旧版记录](../Builds/Production/Reedlight/edges/40d9a6eb7b/shortfield.json)在有灯、瓶盖满水时连续缺光 5130 步。新版在同岸找一条有光的路。[途中刷新](../Builds/Production/Reedlight/edges/db4edeacb4/shortfield.json)后能继续取水、收第二茬、补齐七份、收礼入座，篮中还剩一份。没有虚报过桥。

**普通入口计时**　从同一 Web 包解压后在 Chrome 运行。脚本用鼠标和键盘，走正常游戏时钟。时间单位为秒，计入开场、查看口信、记录画面和暂停取样。沙漏由玩家操作开启。停表和收到月亮信可以落在同一个 0.1 秒读数，此时同时核对口信、开关和邀请步。

| 玩法 | 收到邀请 | 接礼 | 入座 | 重开 |
| --- | ---: | ---: | ---: | ---: |
| 先送饼干，再种田，沙漏 | 108.8 | 159.7 | 179.7 | 181.2 |
| 先送饼干，再运粮，沙漏 | 158.2 | 209.1 | 228.7 | 230.5 |
| 先送饼干，再运粮，原速 | 326.0 | 376.4 | 396.1 | 397.8 |
| 两次收成，中途补水，沙漏 | 159.2 | 273.6 | 293.3 | 295.0 |

[两次收成全程](../Builds/Production/Reedlight/passes/db4edeacb4/second/result.json)从第二次点沙漏到新麦入篮约 39.4 秒。只在粮够后提示继续上菜。六个补充用例覆盖 1280 × 720 与 640 × 360 的农耕补粮、桥断后白天或夜间补粮、两次漫水后的祭坛回礼。每局都检查食物编号、七次取餐、六次上桌、唯一收礼、入座和重开。断桥时不需要重新点村灯。

**范围**　四条种子与车轮操作路径、三种供粮结局、六盘星光互动、撤回、读档、重开、救险、画面与控制脚本在本机通过。Firefox 七组复测通过，农耕、运粮、混合三条主路径和 Chrome 的事件记录相符。Firefox 提示不支持 KHR_parallel_shader_compile。新增的六个分步用例在 Chrome 跑过。代码包已从临时目录重建并核对 HTML 与 Web 包。模型、声音载荷与 RC63 相同。不推断真人是否看懂。未发布、未提交，保留两组真人首玩、目标设备、真实托管、权利和比赛资格的独立验收。

### RC63 · 谁端来这一盘

[本地试玩](../Builds/神明的桌面-空碟-RC63.html) · [两条路线逐步图解，含结局](../Builds/Production/Moonseed/guide.html) · [夜宴实录，无声](../Builds/Production/Moonseed/film/40d9a6eb7b/farm/supper.mp4) · [流程及打包核验](../Builds/Production/Moonseed/progression.json) · [源码重建](../Builds/Production/Moonseed/source.json)

**本机计时**　从同一 Web 包解压，在 Chrome 普通入口使用鼠标键盘。均从开场走到接碟、回顾、入座和重开。时间包含开场、查看口信、暂停取样和截图。

| 走法 | 村民工作时间 | 第一次收到邀请 | 主动收礼 | 重开 | 晚宴扣粮 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [粮路，原速](../Builds/Production/Moonseed/live.json) | 移灯后 214.9 秒 | 324.8 秒 | 375.3 秒 | 396.4 秒 | 18 → 11 |
| [粮路，用沙漏，不点餐盘](../Builds/Production/Moonseed/passes/40d9a6eb7b/road/result.json) | 移灯后 72.2 秒 | 153 秒 | 203.6 秒 | 225.1 秒 | 18 → 11 |
| [农耕，用沙漏，点六只餐盘](../Builds/Production/Moonseed/passes/40d9a6eb7b/farm/result.json) | 点沙漏后 65.4 秒 | 109.8 秒 | 160.3 秒 | 181.8 秒 | 7 → 0 |

**夜宴细查**　[农耕](../Builds/Production/Moonseed/supper/40d9a6eb7b/cap.json)、[先浇水再搭桥](../Builds/Production/Moonseed/supper/40d9a6eb7b/both.json)、[混合供粮](../Builds/Production/Moonseed/supper/40d9a6eb7b/mixed.json) 分别记录关灯后前 47 秒。取餐前不预报食物来源，装盘后由实际食物决定。对照六次点击前后的模拟快照，库存、动作、计时和出餐状态保持一致。六枚星光聚向蓝边碟，递礼后收起。混合局在 640×360 下通过，另外两局在 1280×720 下通过。三局共 114 项检查，包含进场与重开。

[再次进入](../Builds/Production/Moonseed/revisit/40d9a6eb7b/cap.json) 另查 29 项，覆盖空格与回车、暂停、Home 后回到夜宴、减少动态效果、刷新和接碟。口信和沙漏的窗口检查继续通过。星光仅在当前页面记录，刷新后可重新点亮。前版的固定「还要端上最后一份」已随实际进度更新。[口信函数检查](../Builds/Production/Moonseed/status-check.json) 覆盖储备不足、路上余粮、餐盘、端菜人数和戒心。物资不足与戒心分支的新增文字仍需真实整局走查。

**整局与浏览器**　[村庄六组](../Builds/Production/Moonseed/QA/40d9a6eb7b/village.json) 共 211 项，四种易卡操作另查 94 项。Firefox 与 Chrome 同步模拟步的三条供粮路线已对照输入、事件和夜宴记录。[Firefox 七组复测](../Builds/Production/Moonseed/Firefox/current.json) 还覆盖开场、提灯和书房镜头，记录有扩展不可用等警告，未发现阻止通关的页面报错。[本机外框四组](../SourceAssets/Production/Moonseed/QA/embedded-40d9a6eb7b/20261229T174506515Z/report.json) 通过，含禁用存储、普通、窄窗和 WebGL 不可用的重试。模型和音频与 RC62 相同。

**范围**　步骤 17–18 本地候选，步骤 19 仅备包。计时反映一条已知解法的脚本操作，不能推算首次玩家的体验。两组冻结真人首玩、目标硬件、真实托管和外框、授权及参赛资格待验。未发布、未提交。

### RC62 · 村庄的小沙漏

[本地试玩](../Builds/神明的桌面-空碟-RC62.html) · [两条路线的实机图解，含结局](../Builds/Production/Sundial/guide.html) · [同版计时](../Builds/Production/Sundial/progression.json) · [操作和重建](../SourceAssets/Production/Sundial/README.md)

**普通 Web 包原速和快进对照**　从同一个归档解压并通过鼠标与键盘操作。没有开启测试参数。每局均走到六人入座、点蓝边碟、回顾、结局和重开。以下是本机 Chrome 脚本计时，包含翻看口信、暂停取样和截图。

| 走法 | 开始计时的操作 | 收到邀请 | 两者间隔 | 赴宴前后存粮 | 结局 | 重开时刻 |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| [运粮，原速](../Builds/Production/Sundial/live.json) | 108.5 秒移灯 | 323.3 秒 | 214.8 秒 | 18 → 11 | 灯火过桥 | 394.7 秒 |
| [运粮，点沙漏](../Builds/Production/Sundial/passes/2b720d0ca6/road/result.json) | 78.6 秒移灯 | 151.2 秒 | 72.6 秒 | 18 → 11 | 灯火过桥 | 222.8 秒 |
| [农耕，点沙漏](../Builds/Production/Sundial/passes/2b720d0ca6/farm/result.json) | 42.2 秒点沙漏 | 107.4 秒 | 65.2 秒 | 7 → 0 | 一穗麦，七份饭 | 179.1 秒 |

两局运粮从转灯后暂停取样到邀请分别经过 4268 和 4269 个模拟步。快进局第一车回村时自动回到原速，玩家仍需把台灯转向麦田。再次点沙漏后看到了三盏村灯、两车粮入篮、空车试门、木料送到与驿站收尾。在农耕局，两次浇苗、麦穗成熟、脱粒、试背粮袋和粮仓施工均有对应画面。首轮测试发现点齐村灯和收麦转建仓时会误停，已处理这两个交接瞬间。

**交互与兼容**　[窗口与沙漏](../Builds/Production/Sundial/controls/2b720d0ca6/controls.json) 五种尺寸共 59 项，其中 1280×720 与 640×360 另测鼠标、键盘、取杯、读信、暂停、读档、重开和收信自动停。640×360 还测了减少动态效果。[四种容易卡关的顺序及六组村庄检查](../Builds/Production/Sundial/progression.json) 继续通过。[Firefox 七组对照](../Builds/Production/Sundial/Firefox/current.json) 覆盖载入、三种供粮、提灯、八处书房镜头、明信片与读信。1920×1080 下与 Chrome 同步模拟步、按相同次序操作，三条路线的输入、事件和夜宴记录相符。Firefox 记录了并行编译扩展不可用等警告。快进实际耗时只在 Chrome 测量。

**本地外框与打包**　[外框检查](../SourceAssets/Production/Sundial/QA/embedded-2b720d0ca6/20261229T172956202Z/report.json) 中无存储、普通、窄窗与无图形支持四组通过。[源码归档](../Builds/Production/Sundial/source.json) 在新目录重建出逐字节相同的单页和 Web 包。[资产核对](../Builds/Production/Sundial/lineage.json) 沿用 47 件 Tripo 模型和 15 个声音文件。

**仍需打磨**　[夜宴镜头逐秒观察](../Builds/Production/Sundial/supper/2b720d0ca6/cap.json) 中关灯后约 16 秒才放稳第一批菜，约 45 秒可以收礼。长桌远处全桌口信在没有摆盘时就说「还要端上最后一份」。近景中口信收起，应依据已摆的餐位、端菜人的状态和第七份的所在来组织信息。玩家提前关灯、粮少一份、中途离场时也要能看懂。

**范围**　步骤 17–18 继续本机打磨，步骤 19 仅备本地包。两组冻结首玩、目标设备、真实托管、授权和赛期资格待验。未发布、未提交。

### RC61 · 种子和车轮

[本地试玩](../Builds/神明的桌面-空碟-RC61.html) · [逐步图解，含结局](../Builds/Production/Waybread/guide.html) · [普通入口的实机记录](../Builds/Production/Waybread/live.json) · [流程核验](../Builds/Production/Waybread/progression.json) · [重建与复测步骤](../SourceAssets/Production/Waybread/README.md)

**本机结论**　第一餐后，村民可通过种田或运粮学会独立供粮。两条路可以分别完成，也允许半途换路。三条供粮路线、四种易卡住的操作顺序和一局原速运粮共八局均到达结局。普通入口完成收礼后重开成功。RC61 使用独立存档，保留旧页面。该轮没有更换模型和音频。

#### 复现与修复

- [RC59](../Builds/Production/Waybread/tests/ae8c9dc20d/story.json) 和 [RC60](../Builds/Production/Waybread/tests/e567598290/story.json) 都出现了种子由车夫示意、约 16 秒换成车轮的现象。种子已播在地里。新版改由宽檐帽示意，画面纳入杯、瓶盖和田。听完后再等 35 秒仍可沿原线索操作。
- [先浇一点再搭桥](../Builds/Production/Waybread/tests/ae8c9dc20d/both.json) 时缺水会盖住车道缺光。新版桥能通车后优先说明照明。第一餐后回到全桌，左下角的口信可切换「问麦田」「问粮路」，点「再说详细点」看具体操作。拿起物件或进近景时口信收起。
- 旧版一直照桥，存粮达 42 份仍无村灯、无邀请，模拟仍在运行。新版保留独立供粮要求，第一车回来后提示将灯光转回麦田。错过举灯、暂停、刷新后仍能读到。村民点亮三盏村灯，独立运回一车后建驿站。农耕则需村民自己取水浇完一畦，独立收麦后建粮仓。建筑完工且存粮够七份才邀请。

#### 浏览器核验

[供粮与村庄六组](../Builds/Production/Waybread/QA/80163ca94f/village.json) 共 211 项，另测了救援、日常祈愿和桌面小物。纯农耕用七份收成，纯运粮用七份车粮，混合局用三份收成和四份车粮。下表四局另有 94 项检查，每局都核对独立劳动、建筑完成、唯一邀请、上桌扣七份、六人用餐、收一次礼、结尾入座和重开。表中时点按游戏每秒 20 步记录，含各自故意等待的时间。

| 特殊走法 | 村民独立供粮 | 邀请 | 回顾结束 |
| --- | ---: | ---: | ---: |
| [种子前停留，试摆铅笔，错过举灯，暂停再刷新](../Builds/Production/Waybread/flow/80163ca94f/story.json) | 9947 | 11747 | 13035 |
| [直接浇田，下一茬改给瓶盖加水](../Builds/Production/Waybread/flow/80163ca94f/garden.json) | 5412 | 7212 | 8499 |
| [先浇一点再走粮路](../Builds/Production/Waybread/flow/80163ca94f/both.json) | 5158 | 6958 | 8245 |
| [吃完第一餐只装满一次瓶盖](../Builds/Production/Waybread/flow/80163ca94f/cap.json) | 3549 | 5349 | 6635 |

**原速一局**　Chrome 从实际 Web 包解压后打开普通入口，以鼠标和键盘操作，无测试参数。第 39.4 秒读到麦田口信，第 52.6 秒读到粮路口信。第 54.3 秒桥通，第 57.3 秒借光，第 100.9 秒读到交接提示，第 109.3 秒移回台灯。第 324.1 秒收到邀请，存粮 18 份。第 372.2 秒开席后余 11 份，第 374.4 秒收礼，第 393.9 秒看到「灯火过桥」，第 395.6 秒重开。移灯到邀请用时约 215 秒，包括村灯接力、独立往返与施工。[数值设计](06_Balance.md) 保留主动探索与被动等待的区分，真人复测应记下是否误以为停滞。

**交互附测**　[从初始角度按一次 E](../Builds/Production/Waybread/flow/80163ca94f/single-key.json) 和原速局滚轮旋转都能通车。[五种窗口](../Builds/Production/Waybread/readability/80163ca94f/readability.json) 的口信及点取共 33 项。另核对首次拿取 69 项、镜头交接 25 项、[开场与返回](../Builds/Production/Waybread/greeting/80163ca94f/greeting.json) 11 项。旧的帧间隔采样两次停在找不到点击前后帧对的断言，不能据此判断游戏卡死。拆开复测后，[8 次入口点击](../Builds/Production/Waybread/opening-tests/80163ca94f/fast.json) 都持续绘制并进入全桌。另[先取得基准帧的 12 次测量](../Builds/Production/Waybread/opening-tests/80163ca94f/observed.json) 中，从点击到下一次绘制回调结束最多 9.8 毫秒，点击后前 1.35 秒的绘制结束间隔最大 31.8 毫秒。结果仅代表本机采样。

**范围**　[单页与打包重建核验](../Builds/Production/Waybread/source.json) 通过。以上为步骤 17–18 本地自动操作，步骤 19 只备本地包。步骤 13 的 R4a、S1.1 分别冻结，真人首玩、目标设备、真实托管与外框、授权和参赛资格待核实。未发布、未提交。

### RC59 · 第一眼的阳光

[本地试玩](../Builds/神明的桌面-空碟-RC59.html) · [按钮和帧间隔](../Builds/空碟开场对照-RC59.html) · [开场录屏](../Builds/Production/Footlight/opening/ae8c9dc20d/letter.mp4) · [实机录屏](../Builds/Production/Footlight/glance/ae8c9dc20d/cabinet.mp4) · [书房图册](../Builds/Production/Footlight/index.html#keepsakes) · [核验汇总](../Builds/Production/Footlight/verified.json) · [构建说明](../SourceAssets/Production/Footlight/README.md)

**本机结论**　开场的悬停、按下、键盘操作和进入游戏共 42 项通过。独立开场测试中，选择「倾听祈愿」后，绘制回调结束时间最大间隔从 50.6 毫秒变为 30.5 毫秒。独显第二圈在沙漏处录到一次 221 毫秒间隔。常规启动通过。额外停传测试原样传输未全部通过，预压缩传输通过。本机完整运粮局已走到夜宴和重开。R4a、S1.1 各自的真人首玩、目标设备、真实托管及外框、声音权利和参赛资格仍待核实。未发布，未提交。

#### 按下「倾听祈愿」

RC58 上轮 12 次启动中，1 次在进入「倾听祈愿」约 137 毫秒后，绘制回调结束时间相隔 50.6 毫秒，其中 44.4 毫秒处于前一个回调结束到下一个开始之间。[带跟踪的记录](../Builds/Production/Footlight/../Solstice/opening-tests/03ea888221/diagnosis.json)显示图形线程忙碌。该模式本身有额外开销，只用于定位，另保留其中一次 237.4 毫秒的异常。

在 RC58 上先后注入 [6 组样式](../Builds/Production/Footlight/opening-tests/03ea888221/pass.json)、[8 组区域开关](../Builds/Production/Footlight/opening-tests/03ea888221/isolate.json)和[8 组按钮改动](../Builds/Production/Footlight/opening-tests/03ea888221/button.json)，各测两个分辨率。只停粒子和背景仍有连续长帧，单独去掉主按钮投影也未消除。禁用按钮亮度滤镜的两次，最长动画时间戳间隔从相同尺寸基准的 37.6、49.9 毫秒降到 20.9、29.3 毫秒。样本用于确定修改方向。正式版本的[样式](../SourceAssets/Production/Footlight/title.css)用单独的浅色渐变做高光，保留原有阴影、按压位移、图标和开场镜头。

[交互记录](../Builds/Production/Footlight/curtain/ae8c9dc20d/curtain.json)包含 8 组测试及 26 张截图。鼠标检查[悬停](../Builds/Production/Footlight/curtain/ae8c9dc20d/pointer-hover.jpg)和[按下](../Builds/Production/Footlight/curtain/ae8c9dc20d/pointer-press.jpg)。键盘在 [1920 窗口](../Builds/Production/Footlight/curtain/ae8c9dc20d/key-focus.jpg)和 [2560 窗口](../Builds/Production/Footlight/curtain/ae8c9dc20d/wide-focus.jpg)使用 Tab 和回车。另测 [854 × 480](../Builds/Production/Footlight/curtain/ae8c9dc20d/small-idle.jpg)、[390](../Builds/Production/Footlight/curtain/ae8c9dc20d/portrait-idle.jpg) 及 [320](../Builds/Production/Footlight/curtain/ae8c9dc20d/thin-idle.jpg) 宽窗口。两组竖屏使用 Chrome 模拟轻触。每组只启动一次，焦点均交给游戏画布。普通「倾听祈愿」采到中间透明度和不可交互状态。减少动态与「直接看全桌」直接进入。

#### 从悬停到松开

[开场对照页](../Builds/空碟开场对照-RC59.html)按动作和测量组切换。点击「对照静止画面」可看原来的按钮。截图和计时分别采集，曲线按输入事件后的时间对齐。页面仅供本地对照，单页和两个交付包不依赖它。[来源](../Builds/Production/Footlight/review.json) · [五种宽度、75 组检查](../Builds/Production/Footlight/review-check.json) · [桌面截图](../Builds/Production/Footlight/review-desktop.jpg) · [窄窗截图](../Builds/Production/Footlight/review-phone.jpg)

[交替测量](../Builds/Production/Footlight/dwell.json)使用同一设备，八次都新启浏览器。鼠标停留约 430 毫秒，按住约 170 毫秒，松开后继续记录 1.35 秒。表中是各区间最大的相邻动画时间戳间隔及相邻绘制回调结束间隔，单位为毫秒。画面真正到达显示器的时间未测。

| 次序 | 版本 | 宽度 | 悬停时间戳 | 悬停结束 | 按住时间戳 | 按住结束 | 松开时间戳 | 松开结束 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | RC58 | 1920 | 25 | 28.6 | 50 | 51.8 | 33.4 | 35.5 |
| 2 | RC59 | 1920 | 20.8 | 22 | 4.3 | 4.9 | 12.5 | 15.7 |
| 3 | RC59 | 1280 | 20.9 | 24.4 | 4.3 | 4.6 | 12.5 | 16.6 |
| 4 | RC58 | 1280 | 29.1 | 31.1 | 54.1 | 56.7 | 41.6 | 35.8 |
| 5 | RC59 | 1920 | 25 | 27 | 4.3 | 4.9 | 12.4 | 13.4 |
| 6 | RC58 | 1920 | 29.1 | 32.3 | 50 | 53.6 | 37.5 | 39.3 |
| 7 | RC58 | 1280 | 33.5 | 35.6 | 54.1 | 55.5 | 37.5 | 40.1 |
| 8 | RC59 | 1280 | 20.9 | 23.7 | 4.3 | 4.9 | 8.4 | 13 |

四次按住期间，回调结束间隔最大值从 56.7 毫秒到 4.9 毫秒。松开后，RC58 最长回调结束间隔为 40.1 毫秒，RC59 为 16.6 毫秒。该组和下面的快速点击分别统计。

#### 进入全览

[专项复测](../Builds/Production/Footlight/entrance.json)用相同的独显和默认画质，分四对交替打开两个版本，切换先后顺序。各用一个新浏览器。点「直接看全桌」，关灯，按 V，停在全览等候。专门记录点击后 1.35 秒和按 V 至首站按钮出现后约 1.09 秒。四列均为最长间隔，单位为毫秒。专项与三条整圈路线分开报告。

| 次序 | 版本 | 进桌时间戳 | 进桌回调结束 | 全览时间戳 | 全览回调结束 |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | RC58 | 16.7 | 19.1 | 29.1 | 30.9 |
| 2 | RC59 | 20.8 | 18.8 | 29.1 | 30.9 |
| 3 | RC59 | 16.7 | 18.9 | 29.2 | 30.2 |
| 4 | RC58 | 16.6 | 19.8 | 29.1 | 30.1 |
| 5 | RC59 | 16.8 | 16.4 | 29.2 | 29.9 |
| 6 | RC58 | 12.5 | 16.1 | 33.4 | 36.7 |
| 7 | RC58 | 16.7 | 17.4 | 29.2 | 32.8 |
| 8 | RC59 | 24.9 | 19.9 | 33.4 | 38.2 |

RC58 的四次全览中有 0 次记录到大于 50 毫秒的间隔，RC59 中有 0 次。浏览器回调结束时刻和显示器实际出光之间仍有差异。

#### 开场与导览恢复

[离线操作](../Builds/Production/Footlight/greeting/ae8c9dc20d/greeting.json) 11 项和[异常存档、输入边界](../Builds/Production/Footlight/boundary/ae8c9dc20d/boundary.json) 13 项均通过。双击「倾听祈愿」或「回到全桌」仍可走完整段运镜。暂停时按键不透传，继续后停在[卷图](../Builds/Production/Footlight/greeting/ae8c9dc20d/resume.jpg)，同页刷新可回到[沙漏](../Builds/Production/Footlight/greeting/ae8c9dc20d/restore.jpg)。失焦通过派发 blur 事件模拟。本机记录的两次按下相隔 155.8 毫秒和 143.7 毫秒，均在 310 毫秒的双击保护期内。

[上一版](../Builds/Production/Footlight/../Solstice/opening-tests/03ea888221/final.json)与[本版](../Builds/Production/Footlight/opening-tests/ae8c9dc20d/final.json)各 12 次新启本机 Chrome，每种入口各三次 1280 × 720 和三次 1920 × 1080。点击后 1.35 秒内统计清屏绘制游戏的动画回调。单位为毫秒。

| 版本 | 入口 | 首帧最慢 | 时间戳最大间隔 | 超过 50 的轮次 | 结束最大间隔 | 超过 50 的轮次 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RC58 | 倾听祈愿 | 12 | 45.9 | 0 / 6 | 50.6 | 1 / 6 |
| RC58 | 直接看全桌 | 18 | 20.8 | 0 / 6 | 21.6 | 0 / 6 |
| RC59 | 倾听祈愿 | 10.1 | 29.2 | 0 / 6 | 30.5 | 0 / 6 |
| RC59 | 直接看全桌 | 9.8 | 12.6 | 0 / 6 | 15.8 | 0 / 6 |

[快速点击首次采集](../Builds/Production/Footlight/opening-tests/ae8c9dc20d/final-no-pair.json)只保存了一轮。第二轮未取得跨越点击的有效帧对，测量脚本在检查首个回调下标时退出。该次采集没有足够数据判定该入口，用相同脚本和判定规则重开完整一组。表中按完整一组统计。本版两种入口共 12 轮，其中 0 轮出现过超过 50 毫秒的回调结束间隔。

#### 连续游览

以下均为 1280 × 720 本机 Chrome 无头模式，帧间隔单位为毫秒。第一圈和第二圈使用同一个页面，本段比较的都是从全桌直接关灯、按 V、依次点击二十站的实速路线。两版本单独启动。测试记录有清屏和绘制的游戏回调之间的间隔。屏幕刷新与系统输入时延未测。

| 适配器 | 圈次 | 整圈 P95 | 包裹最长 | 返回最长 | 整圈最长 |
| --- | --- | ---: | ---: | ---: | ---: |
| RTX 5070 | RC58 初次 | 4.3 | 4.3 | 4.5 | 37.5 |
| RTX 5070 | RC59 初次 | 4.3 | 4.3 | 8.3 | 33.3 |
| RTX 5070 | RC59 再次 | 4.3 | 4.3 | 4.3 | 221 |
| AMD 核显 | RC58 初次 | 12.6 | 12.5 | 20.9 | 20.9 |
| AMD 核显 | RC59 初次 | 12.6 | 12.6 | 20.8 | 20.9 |
| AMD 核显 | RC59 再次 | 12.6 | 12.6 | 20.9 | 45.9 |

[独显第二圈](../Builds/Production/Footlight/repeat-ae8c9dc20d.json)进入小沙漏近景 69.8 毫秒后，相邻动画时间戳相隔 221 毫秒。前后回调耗时 0.9 和 3.2 毫秒，两次回调之间相隔 220.2 毫秒，浏览器未记录该段的长任务。缺少证据区分显卡、系统或浏览器调度原因。此处独立记录，不能被三条从新页面出发的统计覆盖。

[追加两圈](../Builds/Production/Footlight/second-pass-ae8c9dc20d.json)使用相同游戏、显卡、入口和二十站顺序。[补测脚本](../Builds/Production/Footlight/check-round.mjs)增加逐帧记录，结果另存。两圈间隔最大值分别是 33.3、41.7 毫秒，两次小沙漏站分别为 4.3、4.3 毫秒。保留原始记录，偶发停顿仍需跟踪。

#### 从新页面进入书房与连续操作

每行重新启动浏览器。第一条路线先做连续移灯、夜游和两处寻景，再单独取书房区间。另两条从全桌关灯后进书房。下表时长为秒，其他时间为毫秒。

| 适配器 | 入口 | 时长 | 间隔数 | 中位 | P95 | 最长 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | [夜游后](../Builds/Production/Footlight/pulse.json) | 34.6 | 8307 | 4.2 | 4.3 | 6.7 |
| RTX 5070 | [直接入夜](../Builds/Production/Footlight/repeat-ae8c9dc20d.json) | 34.6 | 8294 | 4.2 | 4.3 | 33.3 |
| RTX 5070 | [测量点击](../Builds/Production/Footlight/onset-ae8c9dc20d.json) | 35.2 | 8432 | 4.2 | 4.3 | 33.3 |
| AMD 核显 | [夜游后](../Builds/Production/Footlight/radeon.json) | 35.3 | 4144 | 8.3 | 12.6 | 20.9 |
| AMD 核显 | [直接入夜](../Builds/Production/Footlight/repeat-ae8c9dc20d-amd.json) | 35.2 | 4079 | 8.3 | 12.6 | 20.9 |
| AMD 核显 | [测量点击](../Builds/Production/Footlight/onset-ae8c9dc20d-amd.json) | 34.8 | 3840 | 8.3 | 12.6 | 20.9 |

以《08》9.7 的连续操作标准判定。默认画质的中位数与 P95 上限为 17.5 和 20 毫秒，轻量画质为 33.5 和 36 毫秒。独显三段满足，核显三段满足。每块显卡另在第三条路线记录 21 次鼠标抬起事件，到镜头接管后第一次绘制回调完成，独显 P95 / 最长为 5.5 / 6 毫秒，核显为 9.1 / 10.2 毫秒。该项衡量开始响应所需时间，镜头仍需沿途移动到终点。

下表为第一条路线包含移灯和夜游的完整区间，指针栏统计拖动灯时的指针移动事件到下一次绘制回调完成的时长。

| 适配器 | 时长 | 间隔数 | 中位 | P95 | 最长 | 指针 P95 | 指针最长 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Footlight/pulse.json) | 78.9 秒 | 18874 | 4.2 | 4.3 | 29.1 | 6.7 | 32.1 |
| [AMD 核显](../Builds/Production/Footlight/radeon.json) | 86.6 秒 | 7507 | 12.4 | 20.7 | 33.4 | 22.9 | 28.4 |

#### 1080p 拖动和取消

[持续操作](../Builds/Production/Footlight/sustained.json)每次用一个新的临时浏览器配置打开单页，关闭开场后从全桌拖动饼干，按 Esc 撤回。三轮各九次。下表时长为秒，帧间隔与响应为毫秒。模拟步列依次是根据绘制间隔重建的计数与暂停后读取的实际存档。界面焦点、渲染分辨率和可见状态均由测试读取。

| 轮次 | 时长 | 帧数 | 帧间隔 P95 | 最长 | 拖动 P95 | 撤回 P95 | 模拟步 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30.00 | 7188 | 4.3 | 12.5 | 11.1 | 5.5 | 602 / 602 |
| 2 | 30.00 | 7189 | 4.3 | 16.7 | 12.2 | 6.3 | 602 / 602 |
| 3 | 30.00 | 7193 | 4.3 | 12.5 | 14.5 | 6.2 | 602 / 602 |

三轮合计 21570 帧。指针越过 6 像素阈值后，到第一帧有可见饼干预览的实际绘制提交，P95 为 12.2 毫秒，最长 14.5 毫秒。按 Esc 到预览消失 P95 为 6.2 毫秒，最长 6.3 毫秒。相邻绘制的时间戳间隔有 0 次超过 50 毫秒，提交完成时间的间隔有 0 次超过 50 毫秒。按每步 50 毫秒、单帧最多四步重建的舍弃时间合计 0 毫秒，未直接读取游戏内部的舍弃计数。

饼干预览在落点上方，按实际高度投影。仅在首末帧未吸附时检查横向误差小于 0.2 像素、上移 26 至 102 像素，允许 0.2 像素取整误差。三轮持续操作均独立运行。

#### 操作、窄窗与构图

- [新版记录](../Builds/Production/Footlight/reflow/ae8c9dc20d/reflow.json)中普通与减少动态各 50 项。连续按上、9、下、End、Q、E、R、T、0、3 后仍能换到[沙漏](../Builds/Production/Footlight/walk/ae8c9dc20d/day-3.jpg)。依次改变窗口，在运镜中改为 320 × 640，返回时改为 390 × 740，再切回横窗，机位、按钮和玩法输入均核对。
- 保持卷图机位。[320 窗口](../Builds/Production/Footlight/walk/ae8c9dc20d/thin-2.jpg)、[390 窗口](../Builds/Production/Footlight/walk/ae8c9dc20d/calm-2.jpg)可对照。视野中心相同，左右纸边都能入画。[二十站](../Builds/Production/Footlight/walk/ae8c9dc20d/walk.json)覆盖昼夜、普通与轻量、窄窗与超宽，共 120 张。二十次转场各抽四张，[前半圈](../Builds/Production/Footlight/paths/ae8c9dc20d/run0.jpg)和[后半圈](../Builds/Production/Footlight/paths/ae8c9dc20d/run40.jpg)未见露空。手动转到很低的角度仍有遮挡的可能。
- [环视](../Builds/Production/Footlight/orbit/ae8c9dc20d/orbit.json)昼夜各 72 张。[柜子近景](../Builds/Production/Footlight/focus/ae8c9dc20d/focus.json) 48 组。[白天点选](../Builds/Production/Footlight/click/ae8c9dc20d/day/click.json)及[夜间点选](../Builds/Production/Footlight/click/ae8c9dc20d/night/click.json) 40 次。手动旋转另取 206 个样本。相机投影锚点最远偏离中心不到 0.001 像素。并查[普通入口接管](../Builds/Production/Footlight/release/ae8c9dc20d/release.json)、[回桌搭桥](../Builds/Production/Footlight/handoff/ae8c9dc20d/handoff.json)、[回村后心愿台词](../Builds/Production/Footlight/words/ae8c9dc20d/spoken.jpg)与[铅笔操作](../Builds/Production/Footlight/words/ae8c9dc20d/action.jpg)。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Footlight/glance/ae8c9dc20d/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 599 个不同的采样画面。采集最长间隔 45.8 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Footlight/opening/ae8c9dc20d/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Footlight/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Footlight/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Footlight/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Footlight/lineage.json)。沿用既有的 Tripo 模型和声音。墙面由程序绘制，摆件背面的结构用三维几何体补齐。

#### 传输与首拖

本版单页 6,655,284 字节，比 RC58 增加 924 字节。[Web 包](../Builds/DeskboundGods-RC59-Web.zip) 5,435,845 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Footlight/index.html.gz) 5,389,956 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Footlight/startup.json) | 20 | 0.816 | 4.832 | 4.940 | 2.044 | 5/5 |
| [原样](../Builds/Production/Footlight/startup.json) | 8 | 0.900 | 8.807 | 8.938 | 2.086 | 5/5 |
| [gzip](../Builds/Production/Footlight/gzip.json) | 20 | 0.788 | 4.497 | 4.582 | 2.038 | 5/5 |
| [gzip](../Builds/Production/Footlight/gzip.json) | 8 | 0.916 | 7.579 | 7.923 | 2.173 | 5/5 |
| [原样，停传](../Builds/Production/Footlight/gap.json) | 20 | 0.804 | 5.957 | 6.022 | 2.147 | 4/5 |
| [gzip，停传](../Builds/Production/Footlight/gap-gzip.json) | 20 | 0.816 | 5.300 | 5.383 | 2.062 | 5/5 |

表中「冷达标」只统计就绪和首拖时间，首次内容绘制另限 1 秒。四组测试的六种条件下，冷启动 29/30 次能按时操作，缓存 30/30 次。浏览器在首拖测量期间记录了 0 个超过 50 毫秒的绘制回调间隔。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

额外停传时，未压缩版首轮首拖 6.022 秒，超过 6 秒目标 22.2 毫秒，余下四次达标。停传预压缩版五次达标，最慢 5.383 秒。汇总程序按预设规则报告未压缩停传项目未通过。可配置服务器可按[响应头说明](../Builds/Production/Footlight/http.json)为接受 gzip 的请求提供预压缩版本。普通本地试玩使用 HTML 单页。所有数据均来自本机，不能代替实际托管环境。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Footlight/integrity/ae8c9dc20d/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Footlight/arrival/ae8c9dc20d/stream.json)共 70 项。[内嵌](../Builds/Production/Footlight/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Footlight/receipts/ae8c9dc20d/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Footlight/first/ae8c9dc20d/first.json) 69 项，[八景折页](../Builds/Production/Footlight/stamps/ae8c9dc20d/stamps.json) 116 项，[村庄](../Builds/Production/Footlight/QA/ae8c9dc20d/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 独立临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Footlight/Firefox/orbit-20261229T150534422Z/report.json) 39 项、[运粮](../Builds/Production/Footlight/Firefox/road-20261229T150703249Z/report.json) 21 项。与 [Chrome](../Builds/Production/Footlight/Firefox/chrome-road-20261229T150645512Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC58 的画面对照](../Builds/Production/Footlight/sync/ae8c9dc20d/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 4 组全图逐像素相同。其余组全帧通道最大差 5/255，各组平均绝对差最大为 0.000063/255。中央宽 24%、高 20% 的矩形区域最大差 0/255，扩大到中央宽高各 50% 后，最大差 5/255，最大平均绝对差 0.000148/255。
- 解包后逐字节核对，除版本号与导出文件名前缀外，游戏程序一致。对两个版本和同一 RC58 的两次取景，检查全帧与中心。最大差值限 8 级，平均绝对差小于 0.01 级，原中心区域另限最大差值 1 级。[同版复拍](../Builds/Production/Footlight/control/ae8c9dc20d/compare.json)实测最大差 5/255。

#### 整局、声音和重建

[从解压包按实际速度运行](../Builds/Production/Footlight/live.json)，第 390.9 秒收到邀请，第 439.1 秒进入[夜宴](../Builds/Production/Footlight/Live/07-feast.jpg)，第 441.3 秒接礼。第 461.1 秒已确认[灯火过桥](../Builds/Production/Footlight/Live/09-ending.jpg)和六人入席。第 462.4 秒重开并确认食物、邀请与桥重置。混音后读取 6337 次，6306 次有信号，峰值 0.272。未采到满幅，采样有 59 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

[Web 包](../Builds/DeskboundGods-RC59-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC59.zip) · [独立源码包](../Builds/空碟源码-RC59.zip) · [重建记录](../Builds/Production/Footlight/source.json)

游戏 SHA-256 为 `ae8c9dc20d02e6ac9993982daf06b0982c694864066600f849334166c1bb0f10`。源码包含 1085 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC58 · 窗灯下的书房

[本地试玩](../Builds/神明的桌面-空碟-RC58.html) · [书房新旧对照](../Builds/空碟书房对照-RC58.html) · [实机录屏](../Builds/Production/Solstice/glance/03ea888221/cabinet.mp4) · [书房图册](../Builds/Production/Solstice/index.html#keepsakes) · [核验汇总](../Builds/Production/Solstice/verified.json) · [构建说明](../SourceAssets/Production/Solstice/README.md)

**本机结论**　昼夜环视、摆件背面、齿轮和减少动态测试通过。从解压后的 Web 包进入游戏，完成搭桥、运粮、夜宴和重开。按 V 进入全览时，每版四个样本中，最长动画时间戳间隔从 37.6 毫秒到 33.4 毫秒。独显与核显各三条路线，六段书房区间均未记录到超过 50 毫秒的帧间隔。「倾听祈愿」有一次回调结束间隔达 50.6 毫秒。常规启动通过。额外停传测试中，原样传输首轮仅 1/5 达标，交替复测 5/5 达标，gzip 首轮 5/5 达标。R4a 与 S1.1 各自的真人首玩、目标设备、真实托管及外框、声音权利和参赛资格仍需核实。未发布，未提交。

#### 环顾四壁

两版使用相同的[右键旋转路线](../Builds/Production/Solstice/bays/03ea888221/bays.json)。每版昼夜各 16 个机位，俯角 28° 到 78°。对齐每一组的视角和模拟时刻。新增的墙绘区分了针线柜和画架两边。果林窗和城镇窗之间加了窗帘穗、贴金边、木柱和花叶，八盏壁灯在夜间照亮周边。墙面贴图从 1536 × 2304 增到 1536 × 3072，按 RGBA8 估算，基础层增加 4.5 MiB，不含多级纹理。摆件背面的浮雕归入房间原有的网格，命中范围和相机路线未改。

| 观察处 | 白天 | 夜晚 |
| --- | --- | --- |
| 针线柜和绣绷 | [月兔织毯](../Builds/Production/Solstice/bays/03ea888221/day-3.jpg) | [针线柜](../Builds/Production/Solstice/bays/03ea888221/night-4.jpg) |
| 画架和城镇窗 | [日轮](../Builds/Production/Solstice/bays/03ea888221/day-10.jpg) | [窗灯](../Builds/Production/Solstice/bays/03ea888221/night-9.jpg) |
| 低机位 | [色卡](../Builds/Production/Solstice/turning/03ea888221/day-all/3-shallow180.jpg) | [信箱背板](../Builds/Production/Solstice/turning/03ea888221/night-all/7-shallow180.jpg) |
| 低机位 | [针脚](../Builds/Production/Solstice/turning/03ea888221/day-all/5-shallow180.jpg) | [机芯](../Builds/Production/Solstice/turning/03ea888221/night-all/0-shallow180.jpg) |

[夜间绕行](../Builds/Production/Solstice/turning/03ea888221/night-all/turning.json)另取 136 帧，关注点都在画幅内。不能由此保证任意机位都无遮挡。[单页对照](../Builds/空碟书房对照-RC58.html)选取 8 处空间和 4 处背面，收录两个版本各 24 张游戏截图。[来源](../Builds/Production/Solstice/plates.json)保留文件摘要。[交互检查](../Builds/Production/Solstice/plates-check.json)覆盖 1440、820、390、320 四种宽度，每种核对 24 组昼夜图像，共 96 组，并检查拖动和按键。

[齿轮](../Builds/Production/Solstice/clock/03ea888221/clock.json)随游戏时间转动。10 齿与 14 齿两轮反向运动，角速度绝对值为每秒 0.392 和 0.28 弧度。普通与减少动态各取四帧，每隔十个模拟步比较一次。以任一通道相差 12 级及以上为可见变动，小齿轮区域三次分别变化 4503、4387、4431 个像素，大齿轮为 7376、7309、7272 个像素。旁边的静止区域最多 0 个。减少动态时三个区域最多 0 个。

#### 进入全览

[专项复测](../Builds/Production/Solstice/entrance.json)用相同的独显和默认画质，分四对交替打开两个版本，切换先后顺序。各用一个新浏览器。点「直接看全桌」，关灯，按 V，停在全览等候。专门记录点击后 1.35 秒和按 V 至首站按钮出现后约 1.09 秒。四列均为最长间隔，单位为毫秒。专项与三条整圈路线分开报告。

| 次序 | 版本 | 进桌时间戳 | 进桌回调结束 | 全览时间戳 | 全览回调结束 |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | RC57 | 12.5 | 15.3 | 24.9 | 24.1 |
| 2 | RC58 | 12.5 | 14.5 | 29.1 | 30.7 |
| 3 | RC58 | 12.6 | 14.3 | 24.9 | 27.3 |
| 4 | RC57 | 12.5 | 14.7 | 33.3 | 34 |
| 5 | RC58 | 16.7 | 20.1 | 33.4 | 36.7 |
| 6 | RC57 | 25 | 25.2 | 25.1 | 24.1 |
| 7 | RC57 | 12.6 | 17.2 | 37.6 | 37.4 |
| 8 | RC58 | 16.6 | 15.5 | 29.2 | 32.2 |

RC57 的四次全览中有 0 次记录到大于 50 毫秒的间隔，RC58 中有 0 次。浏览器回调结束时刻和显示器实际出光之间仍有差异。

#### 开场与导览恢复

[离线操作](../Builds/Production/Solstice/greeting/03ea888221/greeting.json) 11 项和[异常存档、输入边界](../Builds/Production/Solstice/boundary/03ea888221/boundary.json) 13 项均通过。双击「倾听祈愿」或「回到全桌」仍可走完整段运镜。暂停时按键不透传，继续后停在[卷图](../Builds/Production/Solstice/greeting/03ea888221/resume.jpg)，同页刷新可回到[沙漏](../Builds/Production/Solstice/greeting/03ea888221/restore.jpg)。失焦通过派发 blur 事件模拟。本机记录的两次按下相隔 158.9 毫秒和 142.4 毫秒，均在 310 毫秒的双击保护期内。

[上一版](../Builds/Production/Solstice/../Portico/opening-tests/a167e40727/final.json)与[本版](../Builds/Production/Solstice/opening-tests/03ea888221/final.json)各 12 次新启本机 Chrome，每种入口各三次 1280 × 720 和三次 1920 × 1080。点击后 1.35 秒内统计清屏绘制游戏的动画回调。单位为毫秒。

| 版本 | 入口 | 首帧最慢 | 时间戳最大间隔 | 超过 50 的轮次 | 结束最大间隔 | 超过 50 的轮次 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RC57 | 倾听祈愿 | 9.3 | 45.9 | 0 / 6 | 41.9 | 0 / 6 |
| RC57 | 直接看全桌 | 10.7 | 16.6 | 0 / 6 | 17.5 | 0 / 6 |
| RC58 | 倾听祈愿 | 12 | 45.9 | 0 / 6 | 50.6 | 1 / 6 |
| RC58 | 直接看全桌 | 18 | 20.8 | 0 / 6 | 21.6 | 0 / 6 |

本版第 4 次测试在 1280 × 720 选择「倾听祈愿」，点击后约 137 毫秒，绘制回调结束时间相隔 50.6 毫秒。这一对动画时间戳相隔 45.9 毫秒。保留该轮原始记录，未对根因作推断。直接看全桌的六轮均未超过 50 毫秒。

#### 连续游览

以下均为 1280 × 720 本机 Chrome 无头模式，帧间隔单位为毫秒。第一圈和第二圈使用同一个页面，本段比较的都是从全桌直接关灯、按 V、依次点击二十站的实速路线。两版本单独启动。测试记录有清屏和绘制的游戏回调之间的间隔。屏幕刷新与系统输入时延未测。

| 适配器 | 圈次 | 整圈 P95 | 包裹最长 | 返回最长 | 整圈最长 |
| --- | --- | ---: | ---: | ---: | ---: |
| RTX 5070 | RC57 初次 | 4.3 | 4.3 | 4.4 | 20.9 |
| RTX 5070 | RC58 初次 | 4.3 | 4.3 | 4.5 | 37.5 |
| RTX 5070 | RC58 再次 | 4.3 | 4.3 | 4.5 | 37.4 |
| AMD 核显 | RC57 初次 | 12.5 | 12.6 | 20.8 | 20.8 |
| AMD 核显 | RC58 初次 | 12.6 | 12.5 | 20.9 | 20.9 |
| AMD 核显 | RC58 再次 | 12.5 | 12.5 | 16.8 | 16.8 |

#### 从新页面进入书房与连续操作

每行重新启动浏览器。第一条路线先做连续移灯、夜游和两处寻景，再单独取书房区间。另两条从全桌关灯后进书房。下表时长为秒，其他时间为毫秒。

| 适配器 | 入口 | 时长 | 间隔数 | 中位 | P95 | 最长 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | [夜游后](../Builds/Production/Solstice/pulse.json) | 35.0 | 8409 | 4.2 | 4.3 | 4.4 |
| RTX 5070 | [直接入夜](../Builds/Production/Solstice/repeat-03ea888221.json) | 34.6 | 8303 | 4.2 | 4.3 | 37.5 |
| RTX 5070 | [测量点击](../Builds/Production/Solstice/onset-03ea888221.json) | 34.6 | 8307 | 4.2 | 4.3 | 33.3 |
| AMD 核显 | [夜游后](../Builds/Production/Solstice/radeon.json) | 34.7 | 4146 | 8.3 | 12.6 | 20.8 |
| AMD 核显 | [直接入夜](../Builds/Production/Solstice/repeat-03ea888221-amd.json) | 35.3 | 4124 | 8.3 | 12.6 | 20.9 |
| AMD 核显 | [测量点击](../Builds/Production/Solstice/onset-03ea888221-amd.json) | 35.3 | 3995 | 8.3 | 12.6 | 20.9 |

以《08》9.7 的连续操作标准判定。默认画质的中位数与 P95 上限为 17.5 和 20 毫秒，轻量画质为 33.5 和 36 毫秒。独显三段满足，核显三段满足。每块显卡另在第三条路线记录 21 次鼠标抬起事件，到镜头接管后第一次绘制回调完成，独显 P95 / 最长为 3 / 7.7 毫秒，核显为 8.9 / 9.9 毫秒。该项衡量开始响应所需时间，镜头仍需沿途移动到终点。

下表为第一条路线包含移灯和夜游的完整区间，指针栏统计拖动灯时的指针移动事件到下一次绘制回调完成的时长。

| 适配器 | 时长 | 间隔数 | 中位 | P95 | 最长 | 指针 P95 | 指针最长 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Solstice/pulse.json) | 79.2 秒 | 18961 | 4.2 | 4.3 | 29.2 | 6.4 | 27.3 |
| [AMD 核显](../Builds/Production/Solstice/radeon.json) | 84.9 秒 | 7583 | 8.5 | 16.7 | 29.1 | 19.5 | 30.1 |

#### 1080p 拖动和取消

[持续操作](../Builds/Production/Solstice/sustained.json)每次用一个新的临时浏览器配置打开单页，关闭开场后从全桌拖动饼干，按 Esc 撤回。三轮各九次。下表时长为秒，帧间隔与响应为毫秒。模拟步列依次是根据绘制间隔重建的计数与暂停后读取的实际存档。界面焦点、渲染分辨率和可见状态均由测试读取。

| 轮次 | 时长 | 帧数 | 帧间隔 P95 | 最长 | 拖动 P95 | 撤回 P95 | 模拟步 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30.00 | 7189 | 4.3 | 12.6 | 14.1 | 7.8 | 602 / 602 |
| 2 | 30.00 | 7185 | 4.3 | 16.6 | 10 | 6.1 | 602 / 602 |
| 3 | 30.00 | 7162 | 4.3 | 16.7 | 11.4 | 7.2 | 602 / 602 |

三轮合计 21536 帧。指针越过 6 像素阈值后，到第一帧有可见饼干预览的实际绘制提交，P95 为 11.4 毫秒，最长 14.1 毫秒。按 Esc 到预览消失 P95 为 7.2 毫秒，最长 7.8 毫秒。相邻绘制的时间戳间隔有 0 次超过 50 毫秒，提交完成时间的间隔有 0 次超过 50 毫秒。按每步 50 毫秒、单帧最多四步重建的舍弃时间合计 0 毫秒，未直接读取游戏内部的舍弃计数。

饼干预览在落点上方，按实际高度投影。仅在首末帧未吸附时检查横向误差小于 0.2 像素、上移 26 至 102 像素，允许 0.2 像素取整误差。三轮持续操作均独立运行。

#### 操作、窄窗与构图

- [新版记录](../Builds/Production/Solstice/reflow/03ea888221/reflow.json)中普通与减少动态各 50 项。连续按上、9、下、End、Q、E、R、T、0、3 后仍能换到[沙漏](../Builds/Production/Solstice/walk/03ea888221/day-3.jpg)。依次改变窗口，在运镜中改为 320 × 640，返回时改为 390 × 740，再切回横窗，机位、按钮和玩法输入均核对。
- 保持卷图机位。[320 窗口](../Builds/Production/Solstice/walk/03ea888221/thin-2.jpg)、[390 窗口](../Builds/Production/Solstice/walk/03ea888221/calm-2.jpg)可对照。视野中心相同，左右纸边都能入画。[二十站](../Builds/Production/Solstice/walk/03ea888221/walk.json)覆盖昼夜、普通与轻量、窄窗与超宽，共 120 张。二十次转场各抽四张，[前半圈](../Builds/Production/Solstice/paths/03ea888221/run0.jpg)和[后半圈](../Builds/Production/Solstice/paths/03ea888221/run40.jpg)未见露空。手动转到很低的角度仍有遮挡的可能。
- [环视](../Builds/Production/Solstice/orbit/03ea888221/orbit.json)昼夜各 72 张。[柜子近景](../Builds/Production/Solstice/focus/03ea888221/focus.json) 48 组。[白天点选](../Builds/Production/Solstice/click/03ea888221/day/click.json)及[夜间点选](../Builds/Production/Solstice/click/03ea888221/night/click.json) 40 次。手动旋转另取 206 个样本。相机投影锚点最远偏离中心不到 0.001 像素。并查[普通入口接管](../Builds/Production/Solstice/release/03ea888221/release.json)、[回桌搭桥](../Builds/Production/Solstice/handoff/03ea888221/handoff.json)、[回村后心愿台词](../Builds/Production/Solstice/words/03ea888221/spoken.jpg)与[铅笔操作](../Builds/Production/Solstice/words/03ea888221/action.jpg)。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Solstice/glance/03ea888221/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 598 个不同的采样画面。采集最长间隔 50.0 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Solstice/opening/03ea888221/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Solstice/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Solstice/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Solstice/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Solstice/lineage.json)。沿用既有的 Tripo 模型和声音。墙面由程序绘制，摆件背面的结构用三维几何体补齐。

#### 传输与首拖

本版单页 6,654,360 字节，比 RC57 增加 5944 字节。[Web 包](../Builds/DeskboundGods-RC58-Web.zip) 5,435,621 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Solstice/index.html.gz) 5,389,652 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Solstice/startup.json) | 20 | 0.868 | 5.047 | 5.723 | 2.335 | 5/5 |
| [原样](../Builds/Production/Solstice/startup.json) | 8 | 0.944 | 9.005 | 9.227 | 2.128 | 5/5 |
| [gzip](../Builds/Production/Solstice/gzip.json) | 20 | 0.748 | 4.766 | 4.812 | 2.118 | 5/5 |
| [gzip](../Builds/Production/Solstice/gzip.json) | 8 | 0.940 | 7.760 | 7.835 | 2.193 | 5/5 |
| [原样，停传](../Builds/Production/Solstice/gap.json) | 20 | 0.828 | 6.144 | 6.403 | 2.349 | 1/5 |
| [gzip，停传](../Builds/Production/Solstice/gap-gzip.json) | 20 | 0.728 | 5.708 | 5.773 | 2.357 | 5/5 |

表中「冷达标」只统计就绪和首拖时间，首次内容绘制另限 1 秒。四组测试的六种条件下，冷启动 26/30 次能按时操作，缓存 30/30 次。浏览器在首拖测量期间记录了 0 个超过 50 毫秒的绘制回调间隔。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

#### 追加核对下载停顿

在额外停传测试中，初测时原样传输有 4 次冷启动超过 6 秒，最慢 6.403 秒，gzip 五次均在 6 秒内。验收脚本写入汇总后按未通过停传挑战退出，保留该结论。常规限速的 20 次冷启动和 20 次缓存启动都通过。可控服务器优先用[预压缩数据](../Builds/Production/Solstice/index.html.gz)，按[响应头说明](../Builds/Production/Solstice/http.json)提供内容，并为不接受 gzip 的请求保留原文件。给普通玩家的本地单页仍可直接双击。

为分清两版表现，[另开五对浏览器](../Builds/Production/Solstice/interleaved/pairs.json)交替先后顺序。两版都用原样传输、20 Mbps、80 毫秒往返，停传条件不变。每次先冷启，随后在原配置新标签中复测缓存。[重测脚本](../Builds/Production/Solstice/pairs.mjs)从同一启动脚本生成单次探针，只改报告路径和每次运行的重复数。下表列出冷启动首拖的秒数和同组差值，负数代表 RC58 较早。复测不并入上表。

| 组 | 先打开 | RC57 | RC58 | RC58 减 RC57（毫秒） |
| --- | --- | ---: | ---: | ---: |
| 1 | RC57 | [5.859](../Builds/Production/Solstice/interleaved/sample-0.json) | [5.796](../Builds/Production/Solstice/interleaved/sample-1.json) | -62.7 |
| 2 | RC58 | [5.749](../Builds/Production/Solstice/interleaved/sample-3.json) | [5.824](../Builds/Production/Solstice/interleaved/sample-2.json) | 75.3 |
| 3 | RC57 | [5.860](../Builds/Production/Solstice/interleaved/sample-4.json) | [5.782](../Builds/Production/Solstice/interleaved/sample-5.json) | -78.2 |
| 4 | RC58 | [5.803](../Builds/Production/Solstice/interleaved/sample-7.json) | [5.793](../Builds/Production/Solstice/interleaved/sample-6.json) | -9.5 |
| 5 | RC57 | [5.838](../Builds/Production/Solstice/interleaved/sample-8.json) | [5.814](../Builds/Production/Solstice/interleaved/sample-9.json) | -23.3 |

RC57 有 5 次达标，中位 5.838 秒。RC58 有 5 次达标，中位 5.796 秒。同组首拖差值的中位数为 -23.3 毫秒。五对本机样本不足以将耗时波动归因于墙饰或齿轮，也不能代替实际托管环境。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Solstice/integrity/03ea888221/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Solstice/arrival/03ea888221/stream.json)共 70 项。[内嵌](../Builds/Production/Solstice/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Solstice/receipts/03ea888221/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Solstice/first/03ea888221/first.json) 69 项，[八景折页](../Builds/Production/Solstice/stamps/03ea888221/stamps.json) 116 项，[村庄](../Builds/Production/Solstice/QA/03ea888221/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 独立临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Solstice/Firefox/orbit-20261229T142250341Z/report.json) 39 项、[运粮](../Builds/Production/Solstice/Firefox/road-20261229T142420503Z/report.json) 21 项。与 [Chrome](../Builds/Production/Solstice/Firefox/chrome-road-20261229T142405006Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC57 的画面对照](../Builds/Production/Solstice/sync/03ea888221/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 2 组全图逐像素相同。其余组全帧通道最大差 198/255，各组平均绝对差最大为 3.275064/255。中央宽 24%、高 20% 的矩形区域最大差 1/255，扩大到中央宽高各 50% 后，最大差 4/255，最大平均绝对差 0.000183/255。
- 两版墙绘有意不同。新旧版的比较保留原中心区域平均差小于 0.01 级、最大差不超过 1 级的条件。扩大后的中心区要求平均差小于 0.01 级、最大差不超过 8 级。按通道相差超过 8 级的像素计算，白天和夜间全览的变动面积占全图的比例为 高画质 白天 12.70%、高画质 夜晚 15.55%、轻量 白天 12.79%、轻量 夜晚 16.30%。其他八组的这类变动只出现在画幅右侧 6% 与顶部 15% 交叠的墙面范围，或未达到此差值。[同一 RC57 文件的两次取景](../Builds/Production/Solstice/control/03ea888221/compare.json)仍核对整张图最大差不超过 8 级且平均绝对差小于 0.01 级，实测最大差 5/255。

#### 整局、声音和重建

[从解压包按实际速度运行](../Builds/Production/Solstice/live.json)，第 392.9 秒收到邀请，第 441.1 秒进入[夜宴](../Builds/Production/Solstice/Live/07-feast.jpg)，第 443.3 秒接礼。第 462.8 秒已确认[灯火过桥](../Builds/Production/Solstice/Live/09-ending.jpg)和六人入席。第 464 秒重开并确认食物、邀请与桥重置。混音后读取 6410 次，6373 次有信号，峰值 0.272。未采到满幅，采样有 52 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

[Web 包](../Builds/DeskboundGods-RC58-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC58.zip) · [独立源码包](../Builds/空碟源码-RC58.zip) · [重建记录](../Builds/Production/Solstice/source.json)

游戏 SHA-256 为 `03ea888221bccfc88aab069ef735aaf41186c2235fd1391a4694c28d19496e77`。源码包含 1075 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC57 · 从全览到第一站

[本地试玩](../Builds/神明的桌面-空碟-RC57.html) · [实机录屏](../Builds/Production/Portico/glance/a167e40727/cabinet.mp4) · [书房图册](../Builds/Production/Portico/index.html#keepsakes) · [核验汇总](../Builds/Production/Portico/verified.json) · [构建说明](../SourceAssets/Production/Portico/README.md)

**本机结论**　按 V 进入全览时，每版四个样本中，最长动画时间戳间隔从 58.4 毫秒到 29.2 毫秒。独显与核显各三条路线，六段书房区间均未记录到超过 50 毫秒的帧间隔。打开全桌及限速首拖期间仍偶有长帧，最长 66.7 毫秒。常规启动通过。停传测试原样通过，gzip 通过。R4a 与 S1.1 各自的真人首玩、目标设备、真实托管及外框、声音权利和参赛资格仍需核实。未发布，未提交。

#### 拍到第一站之前

上一版的分站表从第一次点击月相钟开始，按 V 后到第一次点击之前的停顿不会分到任何一站。现在完整区间从按 V 开始。能读到完整间隔的路线按实际次数计数，仅保留全段统计的早期数据按已知下限计数。上一版独显按 V 后约 0.9 秒出现重复长帧。此版将书房入口与换景栏的 14 像素模糊投影改为两条窄色边。保留内边、亮度、文字布局和按键区域。

[专项复测](../Builds/Production/Portico/entrance.json)用相同的独显和默认画质，分四对交替打开两个版本，切换先后顺序。各用一个新浏览器。点「直接看全桌」，关灯，按 V，停在全览等候。专门记录点击后 1.35 秒和按 V 至首站按钮出现后约 1.09 秒。四列均为最长间隔，单位为毫秒。专项与三条整圈路线分开报告。

| 次序 | 版本 | 进桌时间戳 | 进桌回调结束 | 全览时间戳 | 全览回调结束 |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | RC56 | 12.5 | 16.3 | 54.1 | 55.2 |
| 2 | RC57 | 16.7 | 12.5 | 25 | 24.1 |
| 3 | RC57 | 16.6 | 17.5 | 29.2 | 28.4 |
| 4 | RC56 | 12.6 | 15.5 | 50 | 49.6 |
| 5 | RC57 | 12.5 | 12.4 | 29.1 | 30.5 |
| 6 | RC56 | 8.4 | 12.7 | 50.1 | 50.5 |
| 7 | RC56 | 8.4 | 12.8 | 58.4 | 56.8 |
| 8 | RC57 | 54 | 53.5 | 25 | 27.4 |

RC56 的四次全览中有 3 次记录到大于 50 毫秒的间隔，RC57 中有 0 次。第八次在点击「直接看全桌」后的进桌阶段另有一次 54 毫秒的长帧，早于按 V。浏览器回调结束时刻和显示器实际出光之间仍有差异。

#### 开场与导览恢复

[离线操作](../Builds/Production/Portico/greeting/a167e40727/greeting.json) 11 项和[异常存档、输入边界](../Builds/Production/Portico/boundary/a167e40727/boundary.json) 13 项均通过。双击「倾听祈愿」或「回到全桌」仍可走完整段运镜。暂停时按键不透传，继续后停在[卷图](../Builds/Production/Portico/greeting/a167e40727/resume.jpg)，同页刷新可回到[沙漏](../Builds/Production/Portico/greeting/a167e40727/restore.jpg)。失焦通过派发 blur 事件模拟。[并行采集的首轮](../Builds/Production/Portico/greeting/a167e40727-delayed/greeting.json)开场两次按下实际相隔 449.8 毫秒，已经超过 310 毫秒，第二下会接管镜头。分开运行后，两次开场点击相隔 165.1 毫秒，回村相隔 146.8 毫秒，均保持运镜。

[上一版](../Builds/Production/Portico/../Threshold/opening-tests/28a4c4730a/final.json)与[本版](../Builds/Production/Portico/opening-tests/a167e40727/final.json)各 12 次新启本机 Chrome，每种入口各三次 1280 × 720 和三次 1920 × 1080。点击后 1.35 秒内统计清屏绘制游戏的动画回调。单位为毫秒。

| 版本 | 入口 | 首帧最慢 | 时间戳最大间隔 | 超过 50 的轮次 | 结束最大间隔 | 超过 50 的轮次 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RC56 | 倾听祈愿 | 10.6 | 45.9 | 0 / 6 | 43.1 | 0 / 6 |
| RC56 | 直接看全桌 | 9 | 29.1 | 0 / 6 | 30.2 | 0 / 6 |
| RC57 | 倾听祈愿 | 9.3 | 45.9 | 0 / 6 | 41.9 | 0 / 6 |
| RC57 | 直接看全桌 | 10.7 | 16.6 | 0 / 6 | 17.5 | 0 / 6 |

#### 连续游览

以下均为 1280 × 720 本机 Chrome 无头模式，帧间隔单位为毫秒。第一圈和第二圈使用同一个页面，本段比较的都是从全桌直接关灯、按 V、依次点击二十站的实速路线。两版本单独启动。测试记录有清屏和绘制的游戏回调之间的间隔。屏幕刷新与系统输入时延未测。

| 适配器 | 圈次 | 整圈 P95 | 包裹最长 | 返回最长 | 整圈最长 |
| --- | --- | ---: | ---: | ---: | ---: |
| RTX 5070 | RC56 初次 | 4.3 | 4.3 | 4.4 | 54.2 |
| RTX 5070 | RC57 初次 | 4.3 | 4.3 | 4.4 | 20.9 |
| RTX 5070 | RC57 再次 | 4.3 | 4.4 | 4.5 | 33.3 |
| AMD 核显 | RC56 初次 | 12.5 | 12.6 | 20.9 | 25 |
| AMD 核显 | RC57 初次 | 12.5 | 12.6 | 20.8 | 20.8 |
| AMD 核显 | RC57 再次 | 12.6 | 12.7 | 20.9 | 20.9 |

#### 从新页面进入书房与连续操作

每行重新启动浏览器。第一条路线先做连续移灯、夜游和两处寻景，再单独取书房区间。另两条从全桌关灯后进书房。下表时长为秒，其他时间为毫秒。

| 适配器 | 入口 | 时长 | 间隔数 | 中位 | P95 | 最长 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | [夜游后](../Builds/Production/Portico/pulse.json) | 35.0 | 8407 | 4.2 | 4.3 | 4.4 |
| RTX 5070 | [直接入夜](../Builds/Production/Portico/repeat-a167e40727.json) | 34.6 | 8287 | 4.2 | 4.3 | 20.9 |
| RTX 5070 | [测量点击](../Builds/Production/Portico/onset-a167e40727.json) | 34.6 | 8289 | 4.2 | 4.3 | 25 |
| AMD 核显 | [夜游后](../Builds/Production/Portico/radeon.json) | 35.2 | 4331 | 8.3 | 12.5 | 16.8 |
| AMD 核显 | [直接入夜](../Builds/Production/Portico/repeat-a167e40727-amd.json) | 34.7 | 4074 | 8.3 | 12.5 | 20.8 |
| AMD 核显 | [测量点击](../Builds/Production/Portico/onset-a167e40727-amd.json) | 34.7 | 4107 | 8.3 | 12.5 | 20.9 |

以《08》9.7 的连续操作标准判定。默认画质的中位数与 P95 上限为 17.5 和 20 毫秒，轻量画质为 33.5 和 36 毫秒。独显三段满足，核显三段满足。每块显卡另在第三条路线记录 21 次鼠标抬起事件，到镜头接管后第一次绘制回调完成，独显 P95 / 最长为 2.6 / 7.2 毫秒，核显为 8.4 / 9.8 毫秒。该项衡量开始响应所需时间，镜头仍需沿途移动到终点。

下表为第一条路线包含移灯和夜游的完整区间，指针栏统计拖动灯时的指针移动事件到下一次绘制回调完成的时长。

| 适配器 | 时长 | 间隔数 | 中位 | P95 | 最长 | 指针 P95 | 指针最长 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Portico/pulse.json) | 79.2 秒 | 18967 | 4.2 | 4.3 | 29.2 | 6.4 | 27.9 |
| [AMD 核显](../Builds/Production/Portico/radeon.json) | 85.7 秒 | 7866 | 8.4 | 16.7 | 33.4 | 19.4 | 21.8 |

#### 1080p 拖动和取消

[持续操作](../Builds/Production/Portico/sustained.json)每次用一个新的临时浏览器配置打开单页，关闭开场后从全桌拖动饼干，按 Esc 撤回。三轮各九次。下表时长为秒，帧间隔与响应为毫秒。模拟步列依次是根据绘制间隔重建的计数与暂停后读取的实际存档。界面焦点、渲染分辨率和可见状态均由测试读取。

| 轮次 | 时长 | 帧数 | 帧间隔 P95 | 最长 | 拖动 P95 | 撤回 P95 | 模拟步 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30.00 | 7190 | 4.3 | 12.6 | 10 | 7.1 | 602 / 602 |
| 2 | 30.00 | 7188 | 4.3 | 12.6 | 10.3 | 5.9 | 602 / 602 |
| 3 | 30.00 | 7172 | 4.3 | 66.7 | 10.4 | 6.7 | 602 / 602 |

三轮合计 21550 帧。指针越过 6 像素阈值后，到第一帧有可见饼干预览的实际绘制提交，P95 为 10.3 毫秒，最长 10.4 毫秒。按 Esc 到预览消失 P95 为 6.7 毫秒，最长 7.1 毫秒。相邻绘制的时间戳间隔有 1 次超过 50 毫秒，提交完成时间的间隔有 1 次超过 50 毫秒。两处指向同一帧。在第三轮刚打开全桌时，第 2 帧时间戳由 41.7 毫秒到 108.4 毫秒，间隔 66.7 毫秒。回调结束时刻相隔 67.6 毫秒，尚未开始拖动。保留这一帧为后续跟踪项。按每步 50 毫秒、单帧最多四步重建的舍弃时间合计 0 毫秒，未直接读取游戏内部的舍弃计数。

饼干预览在落点上方，按实际高度投影。仅在首末帧未吸附时检查横向误差小于 0.2 像素、上移 26 至 102 像素，允许 0.2 像素取整误差。三轮持续操作均独立运行。

#### 操作、窄窗与构图

- [新版记录](../Builds/Production/Portico/reflow/a167e40727/reflow.json)中普通与减少动态各 50 项。连续按上、9、下、End、Q、E、R、T、0、3 后仍能换到[沙漏](../Builds/Production/Portico/walk/a167e40727/day-3.jpg)。依次改变窗口，在运镜中改为 320 × 640，返回时改为 390 × 740，再切回横窗，机位、按钮和玩法输入均核对。
- 保持卷图机位。[320 窗口](../Builds/Production/Portico/walk/a167e40727/thin-2.jpg)、[390 窗口](../Builds/Production/Portico/walk/a167e40727/calm-2.jpg)可对照。视野中心相同，左右纸边都能入画。[二十站](../Builds/Production/Portico/walk/a167e40727/walk.json)覆盖昼夜、普通与轻量、窄窗与超宽，共 120 张。二十次转场各抽四张，[前半圈](../Builds/Production/Portico/paths/a167e40727/run0.jpg)和[后半圈](../Builds/Production/Portico/paths/a167e40727/run40.jpg)未见露空。手动转到很低的角度仍有遮挡的可能。
- [环视](../Builds/Production/Portico/orbit/a167e40727/orbit.json)昼夜各 72 张。[柜子近景](../Builds/Production/Portico/focus/a167e40727/focus.json) 48 组。[白天点选](../Builds/Production/Portico/click/a167e40727/day/click.json)及[夜间点选](../Builds/Production/Portico/click/a167e40727/night/click.json) 40 次。手动旋转另取 206 个样本。相机投影锚点最远偏离中心不到 0.001 像素。并查[普通入口接管](../Builds/Production/Portico/release/a167e40727/release.json)、[回桌搭桥](../Builds/Production/Portico/handoff/a167e40727/handoff.json)、[回村后心愿台词](../Builds/Production/Portico/words/a167e40727/spoken.jpg)与[铅笔操作](../Builds/Production/Portico/words/a167e40727/action.jpg)。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Portico/glance/a167e40727/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 599 个不同的采样画面。采集最长间隔 58.3 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Portico/opening/a167e40727/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Portico/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Portico/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Portico/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Portico/lineage.json)。房间陈设沿用 RC56，没有新增模型或音轨。

#### 传输与首拖

本版单页 6,648,416 字节，比 RC56 增加 92 字节。[Web 包](../Builds/DeskboundGods-RC57-Web.zip) 5,430,201 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Portico/index.html.gz) 5,385,105 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Portico/startup.json) | 20 | 0.836 | 4.949 | 5.056 | 2.127 | 5/5 |
| [原样](../Builds/Production/Portico/startup.json) | 8 | 0.892 | 8.900 | 9.016 | 2.096 | 5/5 |
| [gzip](../Builds/Production/Portico/gzip.json) | 20 | 0.688 | 4.426 | 4.616 | 2.159 | 5/5 |
| [gzip](../Builds/Production/Portico/gzip.json) | 8 | 0.908 | 7.446 | 7.644 | 1.954 | 5/5 |
| [原样，停传](../Builds/Production/Portico/gap.json) | 20 | 0.652 | 5.612 | 5.618 | 1.917 | 5/5 |
| [gzip，停传](../Builds/Production/Portico/gap-gzip.json) | 20 | 0.700 | 5.437 | 5.652 | 2.147 | 5/5 |

表中「冷达标」只统计就绪和首拖时间，首次内容绘制另限 1 秒。全部四组冷启动 30/30 次能按时操作，缓存 30/30 次。浏览器在首拖测量期间记录了 2 个超过 50 毫秒的绘制回调间隔，最长 58.3 毫秒。分别是原样 20 Mbps 缓存启动 58.3 毫秒、gzip 20 Mbps 冷启动 58.2 毫秒。此处统计表内四组测试。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Portico/integrity/a167e40727/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Portico/arrival/a167e40727/stream.json)共 70 项。并行采集时第一次检查 1024 × 768 已出现等候提示，未满足提示出现前的取样条件。保留[首轮](../Builds/Production/Portico/arrival/a167e40727-crowded/stream.json)，相同脚本重测。[内嵌](../Builds/Production/Portico/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Portico/receipts/a167e40727/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Portico/first/a167e40727/first.json) 69 项，[八景折页](../Builds/Production/Portico/stamps/a167e40727/stamps.json) 116 项，[村庄](../Builds/Production/Portico/QA/a167e40727/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 独立临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Portico/Firefox/orbit-20261229T134333816Z/report.json) 39 项、[运粮](../Builds/Production/Portico/Firefox/road-20261229T134504150Z/report.json) 21 项。与 [Chrome](../Builds/Production/Portico/Firefox/chrome-road-20261229T134448128Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC56 的画面对照](../Builds/Production/Portico/sync/a167e40727/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 5 组全图逐像素相同。其余组全帧通道最大差 5/255，各组平均绝对差最大为 0.001167/255。中央宽 24%、高 20% 的矩形区域在 12 组里均完全相同，最大差 0/255。[同一 RC56 文件的两次取景](../Builds/Production/Portico/control/a167e40727/compare.json)全帧最大差 5/255。同一版本的中心区域最高差为 1/255。沿用中心差值超过 8 级的像素占比小于 0.05%、平均绝对差小于 0.01 级的要求，另查中心最大差不超过 1 级、全图最大差不超过 8 级且平均绝对差小于 0.01 级。保留完全一致与否的记录。

#### 整局、声音和重建

[从解压包按实际速度运行](../Builds/Production/Portico/live.json)，第 391.6 秒收到邀请，第 439.9 秒进入[夜宴](../Builds/Production/Portico/Live/07-feast.jpg)，第 442.1 秒接礼。第 461.5 秒已确认[灯火过桥](../Builds/Production/Portico/Live/09-ending.jpg)和六人入席。第 463.3 秒重开并确认食物、邀请与桥重置。混音后读取 6410 次，6366 次有信号，峰值 0.271。未采到满幅，采样有 48 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

[Web 包](../Builds/DeskboundGods-RC57-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC57.zip) · [独立源码包](../Builds/空碟源码-RC57.zip) · [重建记录](../Builds/Production/Portico/source.json)

游戏 SHA-256 为 `a167e40727ed60fde4886209d79a6727ffad464da3bda17aeec26743d2d2ad61`。源码包含 1053 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC56 · 看完卷图，接着看沙漏

[本地试玩](../Builds/神明的桌面-空碟-RC56.html) · [实机录屏](../Builds/Production/Threshold/glance/28a4c4730a/cabinet.mp4) · [书房图册](../Builds/Production/Threshold/index.html#keepsakes) · [核验汇总](../Builds/Production/Threshold/verified.json) · [构建说明](../SourceAssets/Production/Threshold/README.md)

**本机结论**　普通入口复现的四处问题都已修复。独显默认画质和核显轻量画质，各从新页面出发三次。六段书房漫游中至少 2 次帧间隔大于 50 毫秒。与开场、整局、拖动、传输和录屏分开统计。常规首屏与额外停传测试各有一次未达标。R4a 与 S1.1 各自的真人首玩、目标设备、真实托管及外框、声音权利和参赛资格仍需核实。未发布，未提交。

#### 谁来接第二次点击

[RC55 离线复现](../Builds/Production/Threshold/greeting/d247f8a5ee/greeting.json)共六项。双击「倾听祈愿」或「回到全桌」，第二次按下落在原处的画布上，开场和回村都可能中途停下。在卷图暂停后继续、刷新后恢复也都不能再直接翻页。[RC56](../Builds/Production/Threshold/greeting/28a4c4730a/greeting.json)的 11 项均通过。保留操作前后的截图与实际按下时刻。测试使用浏览器的鼠标和键盘事件，其中失焦单项为派发 blur 事件，未切换操作系统窗口。

- [开场](../Builds/Production/Threshold/greeting/28a4c4730a/prayer.jpg)后能回到[全桌](../Builds/Production/Threshold/greeting/28a4c4730a/at-table.jpg)。只消费「进入、恢复、返回、俯瞰」等按钮退场后 310 毫秒内、距原处 8 像素以内的下一次画布主按下。[边界测试](../Builds/Production/Threshold/boundary/28a4c4730a/boundary.json)共 13 项，包含原处连按、移开 21 像素再点、原处延迟 435 毫秒再点。
- 暂停时手记优先，继续后[换景键](../Builds/Production/Threshold/greeting/28a4c4730a/resume.jpg)和原来的出发构图仍在。会话存储可用时，暂停后刷新保留[站号](../Builds/Production/Threshold/greeting/28a4c4730a/restore.jpg)。途中改窗并刷新直接落在目标，回程中刷新落回全览。重开清空。模拟缺少书房记录、序号越界、机位数据不全、负比例四种情况，均可继续和回村。

#### 开场按钮绘制

暂停、回到全桌、俯瞰三枚按钮改用较少的阴影层。保留开场动效。对照[上一版](../Builds/Production/Threshold/opening-tests/d247f8a5ee/baseline.json)与[本版](../Builds/Production/Threshold/opening-tests/28a4c4730a/final.json)，每版各十二次新启本机 Chrome，每个入口各三次 1280 × 720 和三次 1920 × 1080。包含就绪后直接点击和稍等再点。下表在点击后约 1.35 秒内统计实际清过桌面画布的动画回调。首帧是从点击到第一次回调结束，间隔按动画时间戳和回调结束时刻各算一次。单位为毫秒。未测显示器出光和系统输入时延。

| 版本 | 入口 | 首帧最慢 | 时间戳最大间隔 | 超过 50 的轮次 | 结束最大间隔 | 超过 50 的轮次 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RC55 | 倾听祈愿 | 8.8 | 54.2 | 3 / 6 | 55.8 | 3 / 6 |
| RC55 | 直接看全桌 | 9.6 | 37.4 | 0 / 6 | 32.6 | 0 / 6 |
| RC56 | 倾听祈愿 | 10.6 | 45.9 | 0 / 6 | 43.1 | 0 / 6 |
| RC56 | 直接看全桌 | 9 | 29.1 | 0 / 6 | 30.2 | 0 / 6 |

本次「倾听祈愿」的最长帧间隔缩短，首帧完成最慢值从 8.8 增至 10.6 毫秒。样本少，尚不能把变化完全归因于按钮，也不能外推到其他设备。

#### 按 V 到月相钟之前

完整区间从按 V 开始。逐站明细从点击月相钟开始。独显直接入夜的两次首圈，在首站点击前各有一个明显峰值。整圈最长分别为 54.2 和 54.1 毫秒，从月相钟开始分站统计，最长分别为 4.6 和 6.6 毫秒。早于首站的区间原记录只保留整段统计，无法还原准确次数，因此总数按已知下限报告。

[专项复测](../Builds/Production/Threshold/entrance.json)用相同的独显和默认画质，分四对交替打开两个版本，切换先后顺序。各用一个新浏览器。点「直接看全桌」，关灯，按 V，停在全览等候。专门记录点击后 1.35 秒和按 V 至首站按钮出现后约 1.09 秒。四列均为最长间隔，单位为毫秒。专项与三条整圈路线分开报告。

| 次序 | 版本 | 进桌时间戳 | 进桌回调结束 | 全览时间戳 | 全览回调结束 |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | RC55 | 29.2 | 26.9 | 33.3 | 36.3 |
| 2 | RC56 | 20.7 | 21.2 | 58.3 | 59.6 |
| 3 | RC56 | 12.6 | 14.8 | 62.5 | 63.5 |
| 4 | RC55 | 29.2 | 27.4 | 33.4 | 37.2 |
| 5 | RC56 | 25 | 27.2 | 58.3 | 59.4 |
| 6 | RC55 | 29.1 | 25.7 | 29.2 | 30.7 |
| 7 | RC55 | 25 | 23.3 | 29.1 | 26.2 |
| 8 | RC56 | 12.6 | 14.7 | 58.4 | 58.7 |

四次独显专项测量都复现了按 V 后的长帧，集中在约 0.9 秒。RC55 同一路线的最长间隔为 33.4 毫秒。RC56 的开场优化存在相机转场上的代价。

#### 连续游览

以下均为 1280 × 720 本机 Chrome 无头模式，帧间隔单位为毫秒。第一圈和第二圈使用同一个页面，本段比较的都是从全桌直接关灯、按 V、依次点击二十站的实速路线。两版本单独启动。测试记录有清屏和绘制的游戏回调之间的间隔。屏幕刷新与系统输入时延未测。

| 适配器 | 圈次 | 整圈 P95 | 包裹最长 | 返回最长 | 整圈最长 |
| --- | --- | ---: | ---: | ---: | ---: |
| RTX 5070 | RC55 初次 | 4.3 | 4.3 | 4.3 | 20.8 |
| RTX 5070 | RC56 初次 | 4.3 | 4.3 | 4.4 | 54.2 |
| RTX 5070 | RC56 再次 | 4.3 | 4.5 | 4.4 | 37.6 |
| AMD 核显 | RC55 初次 | 12.5 | 12.6 | 16.8 | 16.9 |
| AMD 核显 | RC56 初次 | 12.5 | 12.6 | 20.9 | 25 |
| AMD 核显 | RC56 再次 | 12.5 | 12.6 | 16.8 | 29.1 |

#### 从新页面进入书房与连续操作

每行重新启动浏览器。第一条路线先做连续移灯、夜游和两处寻景，再单独取书房区间。另两条从全桌关灯后进书房。下表时长为秒，其他时间为毫秒。

| 适配器 | 入口 | 时长 | 间隔数 | 中位 | P95 | 最长 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | [夜游后](../Builds/Production/Threshold/pulse.json) | 34.6 | 8296 | 4.2 | 4.3 | 4.8 |
| RTX 5070 | [直接入夜](../Builds/Production/Threshold/repeat-28a4c4730a.json) | 35.1 | 8420 | 4.2 | 4.3 | 54.2 |
| RTX 5070 | [测量点击](../Builds/Production/Threshold/onset-28a4c4730a.json) | 34.6 | 8288 | 4.2 | 4.3 | 54.1 |
| AMD 核显 | [夜游后](../Builds/Production/Threshold/radeon.json) | 35.3 | 4218 | 8.3 | 12.5 | 20.8 |
| AMD 核显 | [直接入夜](../Builds/Production/Threshold/repeat-28a4c4730a-amd.json) | 34.7 | 4133 | 8.3 | 12.5 | 25 |
| AMD 核显 | [测量点击](../Builds/Production/Threshold/onset-28a4c4730a-amd.json) | 35.2 | 4154 | 8.3 | 12.5 | 20.9 |

以《08》9.7 的连续操作标准判定。默认画质的中位数与 P95 上限为 17.5 和 20 毫秒，轻量画质为 33.5 和 36 毫秒。独显三段满足，核显三段满足。每块显卡另在第三条路线记录 21 次鼠标抬起事件，到镜头接管后第一次绘制回调完成，独显 P95 / 最长为 2.8 / 6 毫秒，核显为 10 / 15.3 毫秒。该项衡量开始响应所需时间，镜头仍需沿途移动到终点。

下表为第一条路线包含移灯和夜游的完整区间，指针栏统计拖动灯时的指针移动事件到下一次绘制回调完成的时长。

| 适配器 | 时长 | 间隔数 | 中位 | P95 | 最长 | 指针 P95 | 指针最长 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Threshold/pulse.json) | 78.7 秒 | 18842 | 4.2 | 4.3 | 54.2 | 6.3 | 25 |
| [AMD 核显](../Builds/Production/Threshold/radeon.json) | 85.7 秒 | 7798 | 8.4 | 16.7 | 33.3 | 18.4 | 19.4 |

#### 1080p 拖动和取消

[持续操作](../Builds/Production/Threshold/sustained.json)每次用一个新的临时浏览器配置打开单页，关闭开场后从全桌拖动饼干，按 Esc 撤回。三轮各九次。下表时长为秒，帧间隔与响应为毫秒。模拟步列依次是根据绘制间隔重建的计数与暂停后读取的实际存档。界面焦点、渲染分辨率和可见状态均由测试读取。

| 轮次 | 时长 | 帧数 | 帧间隔 P95 | 最长 | 拖动 P95 | 撤回 P95 | 模拟步 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30.00 | 7193 | 4.3 | 12.6 | 9.1 | 4.6 | 602 / 602 |
| 2 | 30.00 | 7195 | 4.3 | 8.4 | 9.9 | 6.4 | 602 / 602 |
| 3 | 30.00 | 7189 | 4.3 | 12.6 | 10.6 | 6.7 | 602 / 602 |

三轮合计 21577 帧。指针越过 6 像素阈值后，到第一帧有可见饼干预览的实际绘制提交，P95 为 9.9 毫秒，最长 10.6 毫秒。按 Esc 到预览消失 P95 为 6.4 毫秒，最长 6.7 毫秒。相邻绘制的时间戳间隔有 0 次超过 50 毫秒，提交完成时间的间隔有 0 次超过 50 毫秒。按每步 50 毫秒、单帧最多四步重建的舍弃时间合计 0 毫秒，未直接读取游戏内部的舍弃计数。

饼干预览在落点上方，按实际高度投影。仅在首末帧未吸附时检查横向误差小于 0.2 像素、上移 26 至 102 像素，允许 0.2 像素取整误差。三轮持续操作均独立运行。

#### 操作、窄窗与构图

- [新版记录](../Builds/Production/Threshold/reflow/28a4c4730a/reflow.json)中普通与减少动态各 50 项。连续按上、9、下、End、Q、E、R、T、0、3 后仍能换到[沙漏](../Builds/Production/Threshold/walk/28a4c4730a/day-3.jpg)。依次改变窗口，在运镜中改为 320 × 640，返回时改为 390 × 740，再切回横窗，机位、按钮和玩法输入均核对。
- 保持卷图机位。[320 窗口](../Builds/Production/Threshold/walk/28a4c4730a/thin-2.jpg)、[390 窗口](../Builds/Production/Threshold/walk/28a4c4730a/calm-2.jpg)可对照。视野中心相同，左右纸边都能入画。[二十站](../Builds/Production/Threshold/walk/28a4c4730a/walk.json)覆盖昼夜、普通与轻量、窄窗与超宽，共 120 张。二十次转场各抽四张，[前半圈](../Builds/Production/Threshold/paths/28a4c4730a/run0.jpg)和[后半圈](../Builds/Production/Threshold/paths/28a4c4730a/run40.jpg)未见露空。手动转到很低的角度仍有遮挡的可能。
- [环视](../Builds/Production/Threshold/orbit/28a4c4730a/orbit.json)昼夜各 72 张。[柜子近景](../Builds/Production/Threshold/focus/28a4c4730a/focus.json) 48 组。[白天点选](../Builds/Production/Threshold/click/28a4c4730a/day/click.json)及[夜间点选](../Builds/Production/Threshold/click/28a4c4730a/night/click.json) 40 次。手动旋转另取 206 个样本。相机投影锚点最远偏离中心不到 0.001 像素。并查[普通入口接管](../Builds/Production/Threshold/release/28a4c4730a/release.json)、[回桌搭桥](../Builds/Production/Threshold/handoff/28a4c4730a/handoff.json)、[回村后心愿台词](../Builds/Production/Threshold/words/28a4c4730a/spoken.jpg)与[铅笔操作](../Builds/Production/Threshold/words/28a4c4730a/action.jpg)。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Threshold/glance/28a4c4730a/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 599 个不同的采样画面。采集最长间隔 54.1 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Threshold/opening/28a4c4730a/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Threshold/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Threshold/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Threshold/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Threshold/lineage.json)。房间陈设沿用 RC55，没有新增模型或音轨。

#### 传输与首拖

本版单页 6,648,324 字节，比 RC55 增加 1303 字节。[Web 包](../Builds/DeskboundGods-RC56-Web.zip) 5,430,172 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Threshold/index.html.gz) 5,385,079 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Threshold/startup.json) | 20 | 0.908 | 4.964 | 5.073 | 2.212 | 5/5 |
| [原样](../Builds/Production/Threshold/startup.json) | 8 | 0.936 | 8.921 | 9.065 | 2.129 | 5/5 |
| [gzip](../Builds/Production/Threshold/gzip.json) | 20 | 0.796 | 4.721 | 4.857 | 2.249 | 5/5 |
| [gzip](../Builds/Production/Threshold/gzip.json) | 8 | 1.040 | 7.940 | 8.128 | 2.353 | 5/5 |
| [原样，停传](../Builds/Production/Threshold/gap.json) | 20 | 0.768 | 5.819 | 6.120 | 2.191 | 4/5 |
| [gzip，停传](../Builds/Production/Threshold/gap-gzip.json) | 20 | 0.788 | 5.437 | 5.476 | 2.069 | 5/5 |

表中「冷达标」只统计就绪与首次拖动。首屏另判。常规两档码率、两种传输方式的 20 次冷启动和 20 次缓存启动均能在目标时间内操作。第 2 次 8 Mbps gzip 冷启动的首次内容绘制为 1.040 秒，超过 1 秒，首拖 8.128 秒。额外停传组未压缩版第 2 次冷启动 5.917 秒就绪、6.120 秒首拖。两项因此保留未达标状态。

[追加一轮](../Builds/Production/Threshold/gap-repeat.json)仅更换记录文件名，未压缩冷首拖最慢 6.006 秒，4/5 达标。[RC55 同条件](../Builds/Production/Threshold/baseline-gap.json)最慢 6.167 秒，4/5 达标。两组均与上表分开，保留首批记录。启用 gzip 的本地停传组通过，实际平台能否配置传输仍需验证。

浏览器在首拖测量期间记录了 1 个超过 50 毫秒的绘制回调间隔，最长 58.3 毫秒。此处统计表内四组测试。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Threshold/integrity/28a4c4730a/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Threshold/arrival/28a4c4730a/stream.json)共 70 项。[内嵌](../Builds/Production/Threshold/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Threshold/receipts/28a4c4730a/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Threshold/first/28a4c4730a/first.json) 69 项，[八景折页](../Builds/Production/Threshold/stamps/28a4c4730a/stamps.json) 116 项，[村庄](../Builds/Production/Threshold/QA/28a4c4730a/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 独立临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Threshold/Firefox/orbit-20261229T130948277Z/report.json) 39 项、[运粮](../Builds/Production/Threshold/Firefox/road-20261229T131120387Z/report.json) 21 项。与 [Chrome](../Builds/Production/Threshold/Firefox/chrome-road-20261229T131104562Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC55 的画面对照](../Builds/Production/Threshold/sync/28a4c4730a/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 7 组全图逐像素相同。其余组全帧通道最大差 4/255，各组平均绝对差最大为 0.000076/255。中央宽 24%、高 20% 的矩形区域在 12 组里均完全相同，最大差 0/255。[同一 RC55 文件的两次取景](../Builds/Production/Threshold/control/28a4c4730a/compare.json)全帧最大差 5/255。并行采集时的[首轮同版对照](../Builds/Production/Threshold/control/28a4c4730a-concurrent/compare.json)在高画质夜间中心出现 2/255 的差异，超过 1 级。保留这次记录，仅重跑同版对照，复测中心一致。跨版本对照使用最初的一轮。沿用中心差值超过 8 级的像素占比小于 0.05%、平均绝对差小于 0.01 级的要求，另查中心最大差不超过 1 级、全图最大差不超过 8 级且平均绝对差小于 0.01 级。保留完全一致与否的记录。

#### 整局、声音和重建

[从解压包按实际速度运行](../Builds/Production/Threshold/live.json)，第 391.9 秒收到邀请，第 440.1 秒进入[夜宴](../Builds/Production/Threshold/Live/07-feast.jpg)，第 442.3 秒接礼。第 461.8 秒已确认[灯火过桥](../Builds/Production/Threshold/Live/09-ending.jpg)和六人入席。第 463.5 秒重开并确认食物、邀请与桥重置。混音后读取 6372 次，6322 次有信号，峰值 0.270。未采到满幅，采样有 58 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

[Web 包](../Builds/DeskboundGods-RC56-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC56.zip) · [独立源码包](../Builds/空碟源码-RC56.zip) · [重建记录](../Builds/Production/Threshold/source.json)

游戏 SHA-256 为 `28a4c4730aba269c1edbf39f4966b75ec42483988b382a9c13ae37ff0c981653`。源码包含 1036 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC55 · 从卷图到望远镜

[本地试玩](../Builds/神明的桌面-空碟-RC55.html) · [按站对照两个版本](../Builds/Production/Lacquer/review.html) · [实机录屏](../Builds/Production/Lacquer/glance/d247f8a5ee/cabinet.mp4) · [书房图册](../Builds/Production/Lacquer/index.html#keepsakes) · [核验汇总](../Builds/Production/Lacquer/verified.json) · [构建说明](../SourceAssets/Production/Lacquer/README.md)

**本机结论**　独显默认画质、核显轻量画质各从新页面出发三次，六段书房漫游均未记录到超过 50 毫秒的帧间隔。另在 1080p 全桌刚打开时记到一次 66.7 毫秒的间隔，在限速首拖测试中记到一次 62.4 毫秒的间隔。按键误触、竖窗裁切和改变窗口时的机位已复测。本机限速、离线整局及独立重建见下。R4a 与 S1.1 各自的真人首玩、目标设备、真实托管及外框、声音权利和参赛资格仍需核实。未发布，未提交。

#### 先看一次走完书房的体验

[逐站对照](../Builds/Production/Lacquer/review.html)可切换两块显卡、第一圈和第二圈，点站号并排看 RC54 与 RC55。画面来自每版的固定步进夜景，数值来自各自独立的实速操作。点击后直到下次点击为一段，最后一次「返回」包括从望远镜回到原机位并按 Home 回村。[四种窗口](../Builds/Production/Lacquer/review.json)合计 432 次对照。页面只在制作目录使用，依赖两版实测图片和记录，不占游戏包空间。

以下均为 1280 × 720 本机 Chrome 无头模式，帧间隔单位为毫秒。第一圈和第二圈使用同一个页面，本段比较的都是从全桌直接关灯、按 V、依次点击二十站的实速路线。两版本单独启动。测试记录有清屏和绘制的游戏回调之间的间隔。屏幕刷新与系统输入时延未测。

| 适配器 | 圈次 | 整圈 P95 | 包裹最长 | 返回最长 | 整圈最长 |
| --- | --- | ---: | ---: | ---: | ---: |
| RTX 5070 | RC54 初次 | 4.3 | 95.8 | 100.1 | 100.1 |
| RTX 5070 | RC55 初次 | 4.3 | 4.3 | 4.3 | 20.8 |
| RTX 5070 | RC55 再次 | 4.3 | 4.3 | 4.3 | 25 |
| AMD 核显 | RC54 初次 | 12.5 | 104.2 | 20.9 | 104.2 |
| AMD 核显 | RC55 初次 | 12.5 | 12.6 | 16.8 | 16.9 |
| AMD 核显 | RC55 再次 | 12.5 | 12.6 | 16.8 | 16.8 |

[旧版追踪](../Builds/Production/Lacquer/trace-d0e1bd3ba9.json)在两次停顿附近都观察到浏览器图形线程栅格化提交耗时超过 90 毫秒，前后游戏回调不超过 2.3 毫秒。第一次尝试固定标题宽度、调整颜色切换，独显到包裹时的最长帧间隔降到了 4.3 毫秒，[返回](../Builds/Production/Lacquer/pilot-71a4320e2b.json)仍有 83.3 毫秒。再把返回键也设为固定宽度，[独显](../Builds/Production/Lacquer/pilot-53e441c949.json)和[核显](../Builds/Production/Lacquer/pilot-53e441c949-amd.json)到月相钟时均出现 204.2 毫秒的间隔。最终保留返回键自然宽度，只固定标题栏，并去掉导航按钮的亮度滤镜、位移和渐变动画。该组实测支持采用这套组合，无法锁定浏览器内部的唯一原因。

#### 从新页面进入书房与连续操作

每行重新启动浏览器。第一条路线先做连续移灯、夜游和两处寻景，再单独取书房区间。另两条从全桌关灯后进书房。下表时长为秒，其他时间为毫秒。

| 适配器 | 入口 | 时长 | 间隔数 | 中位 | P95 | 最长 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | [夜游后](../Builds/Production/Lacquer/pulse.json) | 35.1 | 8422 | 4.2 | 4.3 | 5.1 |
| RTX 5070 | [直接入夜](../Builds/Production/Lacquer/repeat-d247f8a5ee.json) | 34.6 | 8286 | 4.2 | 4.3 | 20.8 |
| RTX 5070 | [测量点击](../Builds/Production/Lacquer/onset-d247f8a5ee.json) | 35.1 | 8410 | 4.2 | 4.3 | 20.8 |
| AMD 核显 | [夜游后](../Builds/Production/Lacquer/radeon.json) | 35.2 | 4257 | 8.3 | 12.5 | 16.8 |
| AMD 核显 | [直接入夜](../Builds/Production/Lacquer/repeat-d247f8a5ee-amd.json) | 35.2 | 4283 | 8.3 | 12.5 | 16.9 |
| AMD 核显 | [测量点击](../Builds/Production/Lacquer/onset-d247f8a5ee-amd.json) | 34.7 | 4180 | 8.3 | 12.5 | 20.9 |

以《08》9.7 的连续操作标准判定。默认画质的中位数与 P95 上限为 17.5 和 20 毫秒，轻量画质为 33.5 和 36 毫秒。独显三段满足，核显三段满足。每块显卡另在第三条路线记录 21 次鼠标抬起事件，到镜头接管后第一次绘制回调完成，独显 P95 / 最长为 3 / 3.8 毫秒，核显为 8.3 / 8.8 毫秒。该项衡量开始响应所需时间，镜头仍需沿途移动到终点。

下表为第一条路线包含移灯和夜游的完整区间，指针栏统计拖动灯时的指针移动事件到下一次绘制回调完成的时长。

| 适配器 | 时长 | 间隔数 | 中位 | P95 | 最长 | 指针 P95 | 指针最长 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Lacquer/pulse.json) | 79.6 秒 | 19086 | 4.2 | 4.3 | 29.2 | 5.9 | 18.6 |
| [AMD 核显](../Builds/Production/Lacquer/radeon.json) | 85.6 秒 | 7868 | 8.4 | 16.7 | 29.2 | 18 | 18.8 |

#### 1080p 拖动和取消

[持续操作](../Builds/Production/Lacquer/sustained.json)每次用一个新的临时浏览器配置打开单页，关闭开场后从全桌拖动饼干，按 Esc 撤回。三轮各九次。下表时长为秒，帧间隔与响应为毫秒。模拟步列依次是根据绘制间隔重建的计数与暂停后读取的实际存档。界面焦点、渲染分辨率和可见状态均由测试读取。

| 轮次 | 时长 | 帧数 | 帧间隔 P95 | 最长 | 拖动 P95 | 撤回 P95 | 模拟步 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30.00 | 7176 | 4.3 | 66.7 | 10.4 | 4.8 | 602 / 602 |
| 2 | 30.00 | 7189 | 4.3 | 33.3 | 9.8 | 4.4 | 602 / 602 |
| 3 | 30.00 | 7194 | 4.3 | 20.8 | 9.5 | 5.1 | 602 / 602 |

三轮合计 21559 帧。指针越过 6 像素阈值后，到第一帧有可见饼干预览的实际绘制提交，P95 为 9.8 毫秒，最长 10.4 毫秒。按 Esc 到预览消失 P95 为 5.1 毫秒，最长 5.1 毫秒。相邻绘制的时间戳间隔有 1 次超过 50 毫秒，提交完成时间的间隔有 1 次超过 50 毫秒。对应的是同一帧。第一轮打开全桌约 37 毫秒后，绘制时间戳间隔为 66.7 毫秒，提交间隔 70.1 毫秒，当时尚未开始拖动。保留开场长帧为待跟踪项。按每步 50 毫秒、单帧最多四步重建的舍弃时间合计 0 毫秒，未直接读取游戏内部的舍弃计数。

[旧测法](../Builds/Production/Lacquer/legacy.json)把模型中心强制投影到桌面并要求与光标重合。当前版本会把拖动中的饼干移到落点上方。新测法只在这段普通拖动路线的首末帧检查未吸附预览，投影保留实际高度，横向误差小于 0.2 像素，上移 26 到 102 像素，容许 0.2 像素取整误差。对计时要求未作放宽。预跑与整局、画面采集并行，曾出现超过 50 毫秒的间隔。预跑仅用于校准，详见[预跑记录](../Builds/Production/Lacquer/sustained-preflight.json)。三轮正式持续操作各自单独运行。

#### 操作、窄窗与构图

- [旧版按键](../Builds/Production/Lacquer/reflow/d0e1bd3ba9/reflow.json)在卷图按上方向键即丢失导览。现在只在接管时退出。[新版记录](../Builds/Production/Lacquer/reflow/d247f8a5ee/reflow.json)中普通与减少动态各 50 项。连续按上、9、下、End、Q、E、R、T、0、3 后仍能换到[沙漏](../Builds/Production/Lacquer/walk/d247f8a5ee/day-3.jpg)。依次改变窗口，在运镜中改为 320 × 640，返回时改为 390 × 740，再切回横窗，机位、按钮和玩法输入均核对。
- 卷图距离由 11 调为 14。[原 320 窗口](../Builds/Production/Lacquer/../Alcove/walk/d0e1bd3ba9/thin-2.jpg)和[本版 320 窗口](../Builds/Production/Lacquer/walk/d247f8a5ee/thin-2.jpg)、[390 窗口](../Builds/Production/Lacquer/walk/d247f8a5ee/calm-2.jpg)可对照。视野中心相同，左右纸边都能入画。[二十站](../Builds/Production/Lacquer/walk/d247f8a5ee/walk.json)覆盖昼夜、普通与轻量、窄窗与超宽，共 120 张。二十次转场各抽四张，[前半圈](../Builds/Production/Lacquer/paths/d247f8a5ee/run0.jpg)和[后半圈](../Builds/Production/Lacquer/paths/d247f8a5ee/run40.jpg)未见露空。手动转到很低的角度仍有遮挡的可能。
- [环视](../Builds/Production/Lacquer/orbit/d247f8a5ee/orbit.json)昼夜各 72 张。[柜子近景](../Builds/Production/Lacquer/focus/d247f8a5ee/focus.json) 48 组。[白天点选](../Builds/Production/Lacquer/click/d247f8a5ee/day/click.json)及[夜间点选](../Builds/Production/Lacquer/click/d247f8a5ee/night/click.json) 40 次。手动旋转另取 206 个样本。相机投影锚点最远偏离中心不到 0.001 像素。并查[普通入口接管](../Builds/Production/Lacquer/release/d247f8a5ee/release.json)、[回桌搭桥](../Builds/Production/Lacquer/handoff/d247f8a5ee/handoff.json)、[回村后心愿台词](../Builds/Production/Lacquer/words/d247f8a5ee/spoken.jpg)与[铅笔操作](../Builds/Production/Lacquer/words/d247f8a5ee/action.jpg)。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Lacquer/glance/d247f8a5ee/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 599 个不同的采样画面。采集最长间隔 41.8 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Lacquer/opening/d247f8a5ee/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Lacquer/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Lacquer/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Lacquer/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Lacquer/lineage.json)。房间陈设沿用 RC54，没有新增模型或音轨。

#### 传输与首拖

本版单页 6,647,021 字节，比 RC54 增加 642 字节。[Web 包](../Builds/DeskboundGods-RC55-Web.zip) 5,429,175 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Lacquer/index.html.gz) 5,384,162 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Lacquer/startup.json) | 20 | 0.588 | 4.317 | 4.476 | 1.624 | 5/5 |
| [原样](../Builds/Production/Lacquer/startup.json) | 8 | 0.692 | 8.405 | 8.677 | 1.843 | 5/5 |
| [gzip](../Builds/Production/Lacquer/gzip.json) | 20 | 0.564 | 3.945 | 4.008 | 1.884 | 5/5 |
| [gzip](../Builds/Production/Lacquer/gzip.json) | 8 | 0.716 | 7.036 | 7.181 | 1.649 | 5/5 |
| [原样，停传](../Builds/Production/Lacquer/gap.json) | 20 | 0.644 | 5.298 | 5.414 | 1.682 | 5/5 |
| [gzip，停传](../Builds/Production/Lacquer/gap-gzip.json) | 20 | 0.640 | 4.798 | 4.865 | 1.688 | 5/5 |

最终单页分开跑完四组，30 次冷启动、30 次缓存启动均达标。浏览器在首拖测量期间记录了 1 个超过 50 毫秒的绘制回调间隔，最长 62.4 毫秒。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Lacquer/integrity/d247f8a5ee/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Lacquer/arrival/d247f8a5ee/stream.json)共 70 项。[内嵌](../Builds/Production/Lacquer/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Lacquer/receipts/d247f8a5ee/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Lacquer/first/d247f8a5ee/first.json) 69 项，[八景折页](../Builds/Production/Lacquer/stamps/d247f8a5ee/stamps.json) 116 项，[村庄](../Builds/Production/Lacquer/QA/d247f8a5ee/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。首次启动 Firefox 时本机测试连接超时，记录保留在[未完成会话](../Builds/Production/Lacquer/Firefox/normal-20261229T122812111Z/report.json)。临时配置重试后验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Lacquer/Firefox/orbit-20261229T122949612Z/report.json) 39 项、[运粮](../Builds/Production/Lacquer/Firefox/road-20261229T123106054Z/report.json) 21 项。与 [Chrome](../Builds/Production/Lacquer/Firefox/chrome-road-20261229T123053364Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC54 的画面对照](../Builds/Production/Lacquer/sync/d247f8a5ee/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 7 组全图逐像素相同。其余组全帧通道最大差 4/255，各组平均绝对差最大为 0.001163/255。中央宽 24%、高 20% 的矩形区域在 12 组里均完全相同，最大差 0/255。[同一 RC54 文件的两次取景](../Builds/Production/Lacquer/control/d247f8a5ee/compare.json)全帧最大差 5/255。沿用中心差值超过 8 级的像素占比小于 0.05%、平均绝对差小于 0.01 级的要求，另查中心最大差不超过 1 级、全图最大差不超过 8 级且平均绝对差小于 0.01 级。保留完全一致与否的记录。

#### 整局、声音和重建

[从解压包按实际速度运行](../Builds/Production/Lacquer/live.json)，第 388.3 秒收到邀请，第 436.4 秒进入[夜宴](../Builds/Production/Lacquer/Live/07-feast.jpg)，第 438.6 秒接礼。第 458 秒已确认[灯火过桥](../Builds/Production/Lacquer/Live/09-ending.jpg)和六人入席。第 459.2 秒重开并确认食物、邀请与桥重置。混音后读取 6394 次，6360 次有信号，峰值 0.266。未采到满幅，采样有 44 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

[Web 包](../Builds/DeskboundGods-RC55-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC55.zip) · [独立源码包](../Builds/空碟源码-RC55.zip) · [重建记录](../Builds/Production/Lacquer/source.json)

游戏 SHA-256 为 `d247f8a5ee38f6ecf1011ec7e320db8ae4af217da0b73d9c8c7533fffa115810`。源码包含 1018 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC54 · 逛书房

[直接试玩](../Builds/神明的桌面-空碟-RC54.html) · [二十处昼夜近景](../Builds/Production/Alcove/index.html#keepsakes) · [实机运镜](../Builds/Production/Alcove/glance/d0e1bd3ba9/cabinet.mp4) · [核验汇总](../Builds/Production/Alcove/verified.json) · [构建说明](../SourceAssets/Production/Alcove/README.md)

**本机结论**　书房的点选、连看、手动接管、回桌和心愿入口已从玩家单页复测。首次游览时包裹及返程仍偶有约 0.1 秒的停顿，见「连续两圈」。运粮局、浏览器兼容、限速、断流、离线解包与源码重建见下。R4a 和 S1.1 两套首玩的真人记录、目标机器、托管平台及外层页面、声音授权与参赛资格仍待核验。不发布，不提交。

#### 房间、书架和桌面

- [全览](../Builds/Production/Alcove/orbit/d0e1bd3ba9/orbit.json)在昼夜分别右转 72 步，每步 5°，推进 3 个模拟步并回到原向，共 144 张不同的 1664 × 936 画面。[白天](../Builds/Production/Alcove/orbit/d0e1bd3ba9/day-0.jpg)看桌前的星图和两侧柜体，[夜里](../Builds/Production/Alcove/orbit/d0e1bd3ba9/night-36.jpg)从另一侧看桌子。循环图册接回首帧时，列车和村民也回到首帧位置。
- [二十站连看](../Builds/Production/Alcove/walk/d0e1bd3ba9/walk.json)覆盖 1280 × 720 昼夜、640 × 360 轻量、390 × 740 减少动态、320 × 640 竖窗、1720 × 660 超宽。共 120 个机位逐一核对名称、栏位边界、俯角、方向与距离，锚点投影离画面中心不到 0.001 像素。锚点是选定的取景位置，物体轮廓可能偏向一边。[原八件近景](../Builds/Production/Alcove/focus/d0e1bd3ba9/focus.json)另测 48 组悬停、C 键往返和滚轮推近。
- [白天](../Builds/Production/Alcove/click/d0e1bd3ba9/day/click.json)和[夜里](../Builds/Production/Alcove/click/d0e1bd3ba9/night/click.json)共 40 次从全览靠近再回原位，记录的回程参数差均为零。月相钟另测连点与拖过物件。点击猫保留抚摸，C 看正面。[实速接管](../Builds/Production/Alcove/release/d0e1bd3ba9/release.json)七项覆盖空处按键、近景中途反向、滚轮、右键、寻景、暂停和回村。
- [二十次转场](../Builds/Production/Alcove/paths/d0e1bd3ba9/paths.json)各抽取四帧，按顺序查看[前半圈](../Builds/Production/Alcove/paths/d0e1bd3ba9/run0.jpg)和[后半圈](../Builds/Production/Alcove/paths/d0e1bd3ba9/run40.jpg)。白天受控步进的 80 个样本中未见穿过柜体或露空。此项为额外目检，未包含全部帧或任意手动角度。
- [八件物品的转动](../Builds/Production/Alcove/turning/d0e1bd3ba9/day-all/turning.json)与星图在[昼](../Builds/Production/Alcove/turning/d0e1bd3ba9/day-atlas/turning.json)[夜](../Builds/Production/Alcove/turning/d0e1bd3ba9/night-atlas/turning.json)的侧转共 206 张。锚点投影偏移不到 0.001 像素。RC53 从两侧压低时，[沙漏](../Builds/Production/Alcove/turning/6d265ce478/day-all/1-shallow90.jpg)和[提灯](../Builds/Production/Alcove/turning/6d265ce478/day-all/1-shallow-90.jpg)会遮住星图。本版只在靠近遮挡的方向提高俯角下限，[一侧 58°](../Builds/Production/Alcove/turning/d0e1bd3ba9/day-atlas/1-low90.jpg)、[另一侧 48°](../Builds/Production/Alcove/turning/d0e1bd3ba9/day-atlas/1-low-90.jpg)，正面仍可降到 28°。其他低处物件在自由转动时仍可能被桌板遮住。
- [较早试装的卷图](../Builds/Production/Alcove/walk/ac8467ccdf/day-2.jpg)离桌面焦平面太远。[修正后](../Builds/Production/Alcove/walk/d0e1bd3ba9/day-2.jpg)沿视线按物件高度和俯角校正景深，连续切换时同步过渡。另查[橘猫](../Builds/Production/Alcove/walk/d0e1bd3ba9/day-16.jpg)、[书上的灯](../Builds/Production/Alcove/walk/d0e1bd3ba9/night-8.jpg)和[布兔](../Builds/Production/Alcove/walk/d0e1bd3ba9/day-13.jpg)。
- [接回村庄](../Builds/Production/Alcove/handoff/d0e1bd3ba9/handoff.json)检查转场中断、键盘、心愿和减少动态四种情况。回村后均能搭桥。初版近景导航常驻的名称元素导致心愿台词被隐藏。当前[普通试玩入口](../Builds/Production/Alcove/words/d0e1bd3ba9/words.json)从[星图](../Builds/Production/Alcove/words/d0e1bd3ba9/from-book.jpg)点心愿，确认[黄帽子的台词](../Builds/Production/Alcove/words/d0e1bd3ba9/spoken.jpg)可见且没有截断。回桌等镜头停稳，确认[铅笔提示](../Builds/Production/Alcove/words/d0e1bd3ba9/action.jpg)恢复。

#### 图册和录屏

[20 秒无声实录](../Builds/Production/Alcove/glance/d0e1bd3ba9/cabinet.mp4)从普通单页点月相钟，依次看图册、卷图和沙漏，再退回全览去摸猫。按浏览器合成时间戳每秒取样 30 次，600 帧中有 595 个不同的采样画面。采集最长间隔 141.7 毫秒，中间沿用上一画面。含采集开销。另有[开场 20 秒](../Builds/Production/Alcove/opening/d0e1bd3ba9/letter.mp4)。旧图文与另七段影片沿用 RC50，部分陈设和界面有别。

[图册核查](../Builds/Production/Alcove/gallery.json)在宽 1400、860、390、320 像素时共检查 160 次物件与昼夜切换、16 次封面操作、73 项场景和 9 段影片。离线漫游包共 240 个文件，[解压后](../Builds/Production/Alcove/unpacked.json)复测与原目录一致。[程序和资源](../Builds/Production/Alcove/inspected.json)独立解包，47 份 Tripo 记录及 15 份声音记录见[来源核查](../Builds/Production/Alcove/lineage.json)。房间陈设沿用 RC53，没有新增模型或音轨。

#### 传输与首拖

本版单页 6,646,379 字节，比 RC53 增加 3,796 字节。[Web 包](../Builds/DeskboundGods-RC54-Web.zip) 5,428,971 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Alcove/index.html.gz) 5,383,938 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Alcove/startup.json) | 20 | 0.560 | 4.137 | 4.245 | 1.631 | 5/5 |
| [原样](../Builds/Production/Alcove/startup.json) | 8 | 0.712 | 8.391 | 8.568 | 1.859 | 5/5 |
| [gzip](../Builds/Production/Alcove/gzip.json) | 20 | 0.580 | 3.970 | 4.012 | 1.783 | 5/5 |
| [gzip](../Builds/Production/Alcove/gzip.json) | 8 | 0.764 | 7.183 | 7.341 | 1.906 | 5/5 |
| [原样，停传](../Builds/Production/Alcove/gap.json) | 20 | 0.628 | 5.168 | 5.219 | 1.592 | 5/5 |
| [gzip，停传](../Builds/Production/Alcove/gap-gzip.json) | 20 | 0.544 | 4.631 | 4.682 | 1.608 | 5/5 |

最终单页分开跑完四组，30 次冷启动、30 次缓存启动均达标。浏览器在首拖测量期间记录了 2 个超过 50 毫秒的绘制回调间隔，最长 54.2 毫秒。本机限速结果不保证实际平台和设备速度。网络实测不包含平台外框、服务端排队和浏览器扩展的开销。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Alcove/integrity/d0e1bd3ba9/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Alcove/arrival/d0e1bd3ba9/stream.json)共 70 项。[内嵌](../Builds/Production/Alcove/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Alcove/receipts/d0e1bd3ba9/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Alcove/first/d0e1bd3ba9/first.json) 69 项，[八景折页](../Builds/Production/Alcove/stamps/d0e1bd3ba9/stamps.json) 116 项，[村庄](../Builds/Production/Alcove/QA/d0e1bd3ba9/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Alcove/Firefox/orbit-20261229T115455859Z/report.json) 39 项、[运粮](../Builds/Production/Alcove/Firefox/road-20261229T115616597Z/report.json) 21 项。与 [Chrome](../Builds/Production/Alcove/Firefox/chrome-road-20261229T115603242Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC53 的画面对照](../Builds/Production/Alcove/sync/d0e1bd3ba9/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版使用相同的模拟步中点，对齐计时、灯位和相机。12 组中 5 组全图逐像素相同。其余组全帧通道最大差 5/255，各组平均绝对差最大为 0.001101/255。中央宽 24%、高 20% 的矩形有 11 组相同，高画质小站长一组最大差 1/255。[同一 RC53 文件的两次取景](../Builds/Production/Alcove/control/d0e1bd3ba9/compare.json)全帧最大差 5/255。沿用中心差值超过 8 级的像素占比小于 0.05%、平均绝对差小于 0.01 级的要求，另查中心最大差不超过 1 级、全图最大差不超过 8 级且平均绝对差小于 0.01 级。保留完全一致与否的记录。

#### 整局与流畅度

[从解压包按实际速度运行](../Builds/Production/Alcove/live.json)，第 389.1 秒收到邀请，第 437.3 秒进入[夜宴](../Builds/Production/Alcove/Live/07-feast.jpg)，第 439.5 秒接礼。第 458.9 秒已确认[灯火过桥](../Builds/Production/Alcove/Live/09-ending.jpg)和六人入席。第 460.1 秒重开并确认食物、邀请与桥重置。混音后读取 6387 次，6352 次有信号，峰值 0.260。未采到满幅，采样有 40 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

本机 Chrome 无头模式，1280 × 720 各跑一次连续移灯、夜游和书房漫游，记录浏览器事件至游戏绘制回调完成的时长。间隔和指针时间均为毫秒。帧间隔不代表屏幕实际出光时间。此处只有本机样本。

| 适配器 | 时长 | 帧间隔样本 | 中位 | P95 | 最大 | 指针 P95 | 指针最大 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070，默认画质](../Builds/Production/Alcove/pulse.json) | 79.5 秒 | 19023 | 4.2 | 4.3 | 91.6 | 6 | 18.7 |
| [AMD 核显，轻量](../Builds/Production/Alcove/radeon.json) | 85.5 秒 | 7893 | 8.4 | 16.7 | 108.3 | 18.5 | 26.7 |

另取同一轮从按 V 到依次查看二十件物品再回村的区间。表中时间为毫秒。记录超过 50 毫秒的帧间隔供后续排查。

| 适配器 | 帧间隔样本 | 中位 | P95 | 最长 | 超过 50 毫秒的各次间隔 |
| --- | ---: | ---: | ---: | ---: | --- |
| RTX 5070 | 8365 | 4.2 | 4.3 | 91.6 | 83.3、91.6 |
| AMD 核显 | 4296 | 8.3 | 12.5 | 108.3 | 108.3 |

早期试装的 [RTX 5070](../Builds/Production/Alcove/trials/9e1833863f/pulse.json) 和 [AMD 核显](../Builds/Production/Alcove/trials/9e1833863f/radeon.json) 分别出现过 83.4、100.1 毫秒和 124.9 毫秒的转场间隔。本版首次运行[测帧脚本](../Builds/Production/Alcove/trials/d0e1bd3ba9/pulse.mjs)时，新增长帧观察后路线插入失败，统计时变量未定义。已修正脚本生成顺序，增加检查并重跑。失败轮次未计入表中。设备、后台负载和帧率均会影响结果，不能据此排除偶发停顿。

#### 连续两圈

[独显](../Builds/Production/Alcove/repeat-d0e1bd3ba9.json)与[核显](../Builds/Production/Alcove/repeat-d0e1bd3ba9-amd.json)各新开一个普通页面，入夜后从「逛书房」出发，每圈二十件物品，每件停留约 320 毫秒再点下一件，最后返回并按 Home。第二圈重复相同路线。没有重启网页。下表列出每圈的实际帧间隔，单位为毫秒。整圈包含进出全览。包裹、返回分别从点选该段开始，到下一次点击或记录结束。

| 适配器 | 圈次 | 整圈 P95 | 整圈最长 | 包裹最长 | 返回最长 |
| --- | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 | 1 | 4.3 | 100.1 | 95.8 | 100.1 |
| RTX 5070 | 2 | 4.3 | 29.1 | 4.7 | 4.4 |
| AMD 核显 | 1 | 12.5 | 104.2 | 104.2 | 20.9 |
| AMD 核显 | 2 | 12.5 | 16.8 | 12.6 | 16.8 |

**首圈仍有短暂停顿**　首圈包裹机位到达后约 7.2 毫秒和 24 毫秒，分别出现独显 95.8 毫秒和核显 104.2 毫秒的帧间隔。独显在望远镜按下「返回」约 148 毫秒后还出现一次 100.1 毫秒间隔。三处相邻的绘制回调本身均不到 2 毫秒，主要空档在两次回调之间。第二圈两块显卡整圈最长分别为 29.1 和 16.8 毫秒。此轮只能定位到首圈的两个时间点，未证实原因。保留首次进入时的停顿为开放问题，目标设备复查须从新页面开始。

[Web 包](../Builds/DeskboundGods-RC54-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC54.zip) · [独立源码包](../Builds/空碟源码-RC54.zip) · [重建记录](../Builds/Production/Alcove/source.json)

游戏 SHA-256 为 `d0e1bd3ba9e453a66de9e4da748f4a0146bc193aefd4befcf3d26953ae72c170`。源码包含 1001 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC53 · 书房四角

[直接试玩](../Builds/神明的桌面-空碟-RC53.html) · [柜上八件器物](../Builds/Production/Cabinet/index.html#keepsakes) · [实机运镜](../Builds/Production/Cabinet/glance/6d265ce478/cabinet.mp4) · [核验汇总](../Builds/Production/Cabinet/verified.json) · [构建说明](../SourceAssets/Production/Cabinet/README.md)

**本机结论**　RC53 的实机取景、输入接管、整局流程、压缩包与独立重建已检查。尚待 R4a 与 S1.1 各自独立的真人首玩、目标机型、托管外框、声音权利和赛事资格。两套首玩入口保留原状。不发布、不提交。

#### 书房全览与近景

- [拖动看前后](../Builds/Production/Cabinet/compare.html)是单独的本地审阅页，依赖旁边的 sync 文件夹，可用 [check-comparison.cjs](../Builds/Production/Cabinet/check-comparison.cjs) 复查。四张截图来自下方高画质对照。白天和夜里均可看新旧全图或拖动分界线。[五种窗口](../Builds/Production/Cabinet/comparison.json)核对了拖动、键盘微调、时段切换、旧版、新版和居中。此页不进游戏包或漫游包。
- [昼夜环视](../Builds/Production/Cabinet/orbit/6d265ce478/orbit.json)各 72 步，右键每次转动 5°，每步推进三个模拟步，两次都回到原向。144 张 1664 × 936 画面全部不同。白天与夜里检查四面柜子和四角，未见空白背景。相邻帧间人物和列车会移动。图册转回第一张时，物件和人物也会回到第一张的位置。
- [48 组取景](../Builds/Production/Cabinet/focus/6d265ce478/focus.json)使用与最终交付散列相同的单页，包含 1280 × 720 昼夜两组、640 × 360 轻量、390 × 740 减少动态、1720 × 660 超宽、320 × 640 竖窗。八件器物分别检查悬停、C 近景、原位返回、滚轮推近、自由旋转和退出，进入前后的玩法输入记录数一致。正面与滚轮落点投影离中心均不到 0.01 像素。这里量的是设定的相机锚点，不代表整个物体的视觉中心。减少动态直接到位。其余每次前移都记录至少 15 个不同距离。
- [普通入口](../Builds/Production/Cabinet/release/6d265ce478/release.json)按真实时间确认空处无动作、中途反向、右键接管、滚轮退出、寻景界面优先、暂停优先和回村。新物件只作表现。其余十二处与桌上寻景入口保持独立。
- 初版 [640 像素窗口](../Builds/Production/Cabinet/diags/0f30881daf/640-low-diag0.jpg) 中，新心愿按钮抢到了本应滚向月相钟的输入。第一次尝试收短按钮时，滚一下便恢复长文案，仍会丢失后续滚轮事件。现在[同一落点](../Builds/Production/Cabinet/focus/6d265ce478/640-low-samePoint.jpg)能推近到底。已在 [320](../Builds/Production/Cabinet/focus/6d265ce478/320-slim-portrait0.jpg) 和 [390](../Builds/Production/Cabinet/focus/6d265ce478/390-calm-portrait0.jpg) 像素窗口确认提示不会压到回桌键。全部 48 组都检查返回提示位于视窗内、避开回桌键，并且相机停稳后隐藏一般指引。

#### 图册与来源

[20 秒无声实录](../Builds/Production/Cabinet/glance/6d265ce478/cabinet.mp4)使用普通单页的原始时钟和真实按键。按合成帧时间戳每秒取样 30 次，600 帧共 599 个不同的采样画面。两次合成之间沿用已收到的画面，最长间隔 50.1 毫秒。该数值包含屏幕采集开销。另有 [20 秒开场](../Builds/Production/Cabinet/opening/6d265ce478/letter.mp4)。其余七段影片和旧图文沿用 RC50，旧图中的柜子与游戏有差别。

[图册](../Builds/Production/Cabinet/gallery.json)在 1400、860、390、320 像素下核对柜上八件物品昼夜共 64 次切换、16 次封面操作、73 次场景检查及 9 段影片。离线包共 216 个文件，原件和解压版检查结果一致。[独立解包](../Builds/Production/Cabinet/inspected.json)核对了程序摘要与四份资源传输块。47 份 Tripo 记录、共享资源和 15 份声音记录见[来源核查](../Builds/Production/Cabinet/lineage.json)。八件新物品和六幅装饰图由场景代码生成。

#### 传输与首拖

本版单页 6,642,583 字节，比 RC52 增加 7,412 字节。[Web 包](../Builds/DeskboundGods-RC53-Web.zip) 5,427,472 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Cabinet/index.html.gz) 5,382,058 字节。桌面浏览器需支持 WebGL 2、DecompressionStream 和内联脚本。

本机回环地址，Chrome 1280 × 720 默认画质。每行五次独立冷启动，每次追加一次缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒，首次内容绘制另限 1 秒。停传组在发出 114,688 字节后暂停 1,100 毫秒。首拖从导航起算，点「直接看全桌」，拖动饼干，直到游戏提交预览帧。表中时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Cabinet/startup.json) | 20 | 0.696 | 4.289 | 4.369 | 1.701 | 5/5 |
| [原样](../Builds/Production/Cabinet/startup.json) | 8 | 0.720 | 8.451 | 8.482 | 1.714 | 5/5 |
| [gzip](../Builds/Production/Cabinet/gzip.json) | 20 | 0.648 | 3.889 | 3.897 | 1.755 | 5/5 |
| [gzip](../Builds/Production/Cabinet/gzip.json) | 8 | 0.720 | 7.095 | 7.372 | 1.936 | 5/5 |
| [原样，停传](../Builds/Production/Cabinet/gap.json) | 20 | 0.708 | 5.301 | 5.440 | 1.722 | 5/5 |
| [gzip，停传](../Builds/Production/Cabinet/gap-gzip.json) | 20 | 0.628 | 4.790 | 4.856 | 1.718 | 5/5 |

最终单页分开跑完四组，30 次冷启动、30 次缓存启动均达标。浏览器在首拖测量期间记录了 0 个超过 50 毫秒的绘制回调间隔。保留同版早期界面与其他测试并行时的 [原样](../Builds/Production/Cabinet/trials/0f30881daf/startup.json) 和 [gzip](../Builds/Production/Cabinet/trials/0f30881daf/gzip.json) 结果。8 Mbps 冷启动出现过三次首次内容绘制超时，分别为 1.320、1.472、1.204 秒。另有一次 gzip 缓存首拖用时 3.091 秒，超过 3 秒目标。构建及负载均有变化，无法单独归因。本次测量不能保证实际平台或后台繁忙时的速度。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Cabinet/integrity/6d265ce478/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Cabinet/arrival/6d265ce478/stream.json)共 70 项。[内嵌](../Builds/Production/Cabinet/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Cabinet/receipts/6d265ce478/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Cabinet/first/6d265ce478/first.json) 69 项，[八景折页](../Builds/Production/Cabinet/stamps/6d265ce478/stamps.json) 116 项，[村庄](../Builds/Production/Cabinet/QA/6d265ce478/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Cabinet/Firefox/orbit-20261229T111202328Z/report.json) 39 项、[运粮](../Builds/Production/Cabinet/Firefox/road-20261229T111326020Z/report.json) 21 项。与 [Chrome](../Builds/Production/Cabinet/Firefox/chrome-road-20261229T111309491Z/report.json) 的运粮输入、事件与结局一致。
- [与 RC52 的画面对照](../Builds/Production/Cabinet/sync/6d265ce478/compare.json)覆盖高画质及轻量模式下的村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。[初次取样](../Builds/Production/Cabinet/initial/6d265ce478/compare.json)中，小站长两幅图的动画进度不同。复验统一使用模拟步中点，并对齐浏览器计时和绘制回调。检查阈值未变。12 组的机位与灯位相同。桌面中心取画布中央宽 24%、高 20% 的区域，最大单通道差值为 1/255，最大的通道平均绝对差值为 0.000022/255。柜子改变了外围，大图均有差异。可对照[改动前](../Builds/Production/Cabinet/sync/6d265ce478/high-52-study.png)和[改动后](../Builds/Production/Cabinet/sync/6d265ce478/high-53-study.png)。

#### 整局与流畅度

[从解压包按实际速度运行](../Builds/Production/Cabinet/live.json)，第 389.2 秒收到邀请，第 437.3 秒进入[夜宴](../Builds/Production/Cabinet/Live/07-feast.jpg)，第 439.5 秒接礼。第 458.9 秒已确认[灯火过桥](../Builds/Production/Cabinet/Live/09-ending.jpg)和六人入席。第 460.1 秒重开并确认食物、邀请与桥重置。混音后读取 6428 次，6389 次有信号，峰值 0.272。未采到满幅，采样有 29 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

720p 各跑一次连续移灯和夜游，记录浏览器事件至游戏绘制回调完成的时长。间隔和指针时间均为毫秒。帧间隔不代表屏幕实际出光时间。此处只有本机样本。

| 适配器 | 时长 | 帧间隔样本 | 中位 | P95 | 最大 | 指针 P95 | 指针最大 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070](../Builds/Production/Cabinet/pulse.json) | 44.5 秒 | 10660 | 4.2 | 4.3 | 20.9 | 5.9 | 19 |
| [AMD 核显](../Builds/Production/Cabinet/radeon.json) | 50.0 秒 | 3495 | 16.6 | 16.7 | 29.2 | 18.8 | 22.6 |

[Web 包](../Builds/DeskboundGods-RC53-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC53.zip) · [独立源码包](../Builds/空碟源码-RC53.zip) · [重建记录](../Builds/Production/Cabinet/source.json)

游戏 SHA-256 为 `6d265ce478007d92dbb7a456eaf832c18115c5d890138ca4c6809524e8844205`。源码包含 972 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC52 · 从空碟到星光

[玩家单页](../Builds/神明的桌面-空碟-RC52.html) · [环视书房](../Builds/Production/Parchment/index.html#stage) · [八个方向](../Builds/Production/Parchment/sides.jpg) · [无声开场](../Builds/Production/Parchment/opening/3b48984a5d/letter.mp4) · [核验汇总](../Builds/Production/Parchment/verified.json) · [构建与复测](../SourceAssets/Production/Parchment/README.md)

**本机结论**　常规与附加停传两组达标，游戏与 Web 包可由源码包独立重建。保留两组互不重叠的首次玩家验收 R4a 和 S1.1、目标设备、实际托管与外层框架、声音权利和比赛资格。没有发布或提交。

#### 全览和入口

[昼夜环视](../Builds/Production/Parchment/orbit/3b48984a5d/orbit.json)从同一份单页采集。白天和夜里分别用右键完成 72 次 5° 转动，角度误差均小于 0.01°。每步推进 3 个模拟步，未写入玩法输入，最后一帧转回原向。每组保存 72 张不同角度的 1664 × 936 画面。八个方向人工复看窗框、墙脚、书柜、猫窝、星球仪和地板，未见露空。仅针对采样视角。

[封面](../Builds/Production/Parchment/cards/3b48984a5d/cards.json)从 27 个游戏画面中选三张，取游戏画布，不叠操作界面。图册在 1400、860、390、320 像素下检查边界、触控区域中心、选中状态与键盘切换，共 16 次状态核对。离线包 198 个文件，原件与解压版的[图册检查](../Builds/Production/Parchment/gallery.json)结果一致，含 73 次场景核对与 8 段影片。开场为 RC52 无声实机，20 秒共 600 帧，按 30 帧每秒取样，538 个不同画面。其余七段影片、寻物册与八景细节沿用 RC50。

#### 实际传输和首次操作

单页从 7,898,482 降至 6,635,171 字节，减少 1,263,311 字节，约 16%。Web 包 5,421,786 字节，含 Three.js 许可。[预压缩 HTML](../Builds/Production/Parchment/index.html.gz)为 5,375,909 字节，较上版增加 53,667 字节，约 1%。传输方式由实际平台决定。[独立解包](../Builds/Production/Parchment/inspected.json)核对四份 JSON 逐字节一致，程序只差版本标记及开头的语句分隔符。[来源记录](../Builds/Production/Parchment/lineage.json)核对 47 份 Tripo 记录和 15 份声音记录。页面依赖 WebGL 2、DecompressionStream 和内联脚本执行权限。

使用本地回环地址和 Chrome 1280 × 720 默认画质。每行五次独立冷启动，分别追加一次同会话缓存启动。20 Mbps 往返 80 毫秒，目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存 3 秒。首次内容绘制目标 1 秒。额外停传在发出 114,688 字节后停 1,100 毫秒。点击「直接看全桌」并拖动饼干，首拖从导航起算至游戏提交预览帧。时间单位为秒。

| 传输 | Mbps | 首次内容绘制最慢 | 冷首拖中位 | 冷首拖最慢 | 缓存首拖最慢 | 冷达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [原样](../Builds/Production/Parchment/startup.json) | 20 | 0.752 | 4.331 | 4.518 | 1.715 | 5/5 |
| [原样](../Builds/Production/Parchment/startup.json) | 8 | 0.740 | 8.404 | 8.430 | 1.675 | 5/5 |
| [gzip](../Builds/Production/Parchment/gzip.json) | 20 | 0.576 | 3.864 | 3.992 | 1.728 | 5/5 |
| [gzip](../Builds/Production/Parchment/gzip.json) | 8 | 0.728 | 7.087 | 7.177 | 1.689 | 5/5 |
| [原样，停传](../Builds/Production/Parchment/gap.json) | 20 | 0.652 | 5.161 | 5.210 | 1.578 | 5/5 |
| [gzip，停传](../Builds/Production/Parchment/gap-gzip.json) | 20 | 0.564 | 4.792 | 4.900 | 1.762 | 5/5 |
| [RC51 原样，停传](../Builds/Production/Parchment/baseline-gap.json) | 20 | 0.832 | 5.718 | 5.735 | 1.709 | 5/5 |

[上次 RC51 原样停传](../Builds/Production/Chime/gap.json)为 0/5，同轮重测为 5/5。本次同条件的中位数缩短约 0.56 秒，环境波动仍需计入。常规原样 20 Mbps 第五次冷启动、gzip 8 Mbps 第二次冷启动各有一次超过 50 毫秒的绘制间隔，分别为 66.6 和 62.5 毫秒。此前的[首版候选](../Builds/Production/Parchment/trials/4b87064dec/startup.json)有首次内容绘制超时，改为先展示标题再准备游戏。现版不修改游戏判定。

#### 异常、操作与画面

- [启动与恢复](../Builds/Production/Parchment/integrity/3b48984a5d/integrity.json)七个场景 52 项。程序损坏、截断、摘要损坏时阻止进入，加载正确页面后可重试。另测首次缺少解压支持，重载时恢复支持。兼容路径禁用两种 Base64 快捷方法。每次成功启动后在网页端校验还原程序与构建时一致，均能拖动并暂停。缺少解压能力的浏览器仍需升级或更换。
- [慢下载和重试](../Builds/Production/Parchment/arrival/3b48984a5d/stream.json)共 70 项。[内嵌](../Builds/Production/Parchment/embedded.json)共 77 项，含跨源、窄窗、禁存储和无 WebGL。[资源回读](../Builds/Production/Parchment/receipts/3b48984a5d/receipts.json)三条成功路径的 48 份内容摘要相同。
- [首次心愿](../Builds/Production/Parchment/first/3b48984a5d/first.json) 69 项，[八景折页](../Builds/Production/Parchment/stamps/3b48984a5d/stamps.json) 116 项，[村庄](../Builds/Production/Parchment/QA/3b48984a5d/village.json) 211 项。受控模拟时间覆盖耕种、运粮、混合、救援、心愿和桌边探索。Firefox 临时配置验证普通 23 项、冷启动 12 项、[环视](../Builds/Production/Parchment/Firefox/orbit-20261229T103139805Z/report.json) 39 项、[运粮](../Builds/Production/Parchment/Firefox/road-20261229T103258816Z/report.json) 21 项。与 [Chrome](../Builds/Production/Parchment/Firefox/chrome-road-20261229T103245252Z/report.json) 的运粮输入、事件与结局一致。
- [高画质和轻量对照](../Builds/Production/Parchment/sync/3b48984a5d/compare.json)对齐脚本时钟和绘制回调时间，比较村口、过桥、俯瞰、小站长、入夜与夜间俯瞰。12 组相机与灯位均相同，3 组完全一致，单通道差异最大 5/255。核对范围为 3D 画布。

#### 整局与流畅度

[从解压包按实际速度运行](../Builds/Production/Parchment/live.json)，第 388.4 秒收到邀请，第 436.5 秒进入[夜宴](../Builds/Production/Parchment/Live/07-feast.jpg)，第 438.7 秒接礼。第 458.2 秒已确认[灯火过桥](../Builds/Production/Parchment/Live/09-ending.jpg)和六人入席。第 459.4 秒重开并确认食物、邀请与桥重置。混音后读取 6441 次，6405 次有信号，峰值 0.271。未采到满幅，采样有 25 个间隙，不能排除漏采瞬时问题。扬声器听感仍需实听。

720p 各跑一次连续移灯和夜游，记录浏览器事件至游戏绘制回调完成的时长。间隔和指针时间均为毫秒。帧间隔不代表屏幕实际出光时间。此处只有本机样本。

| 适配器 | 时长 | 帧间隔样本 | 中位 | P95 | 最大 | 指针 P95 | 指针最大 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [默认](../Builds/Production/Parchment/pulse.json) | 44.6 秒 | 10670 | 4.2 | 4.3 | 25 | 6.2 | 25.2 |
| [AMD 核显](../Builds/Production/Parchment/radeon.json) | 50.6 秒 | 3505 | 16.6 | 16.8 | 37.5 | 19.8 | 24.1 |

[Web 包](../Builds/DeskboundGods-RC52-Web.zip) · [离线展示包](../Builds/空碟书房漫游-RC52.zip) · [独立源码包](../Builds/空碟源码-RC52.zip) · [重建记录](../Builds/Production/Parchment/source.json)

游戏 SHA-256 为 `3b48984a5d5c46a330c1f11293230fe45fab9521f55995d64bbda9d76397a852`。源码包含 949 个文件，在临时目录解压后重建单页、Web 包、预压缩文件及清单，均与原件逐字节一致。

### RC51 · 云上的来信

[玩家单页](../Builds/神明的桌面-空碟-RC51.html) · [20 秒无声实录](../Builds/Production/Chime/opening/15c231a4c5/letter.mp4) · [离线图册](../Builds/Production/Chime/index.html#arrival) · [核验汇总](../Builds/Production/Chime/verified.json) · [构建与复测](../SourceAssets/Production/Chime/README.md)

**结论**　常规限速、缓存、操作和整局的本机检查通过。附加的停传测试中，未经 HTTP 压缩的页面仍超过 6 秒。严格核验输出报告后以非零状态结束。主办方实际托管方式、外层加载时间、目标设备、两组独立真人、声音授权和赛期资格仍待核实。仅本地候选，未发布、未提交。

#### 先让灯光就位

RC50 等四块资源都收到才装配最后一批模型、设置光照。RC51 在模型就绪后处理这两步。若声音仍在下载，高画质 HTTP 页面会借用原有的离屏缓冲提前提交着色器编译。此时保留进度界面，不提前渲染可玩画面，不接管玩家存档。最后一块校验通过才允许继续。轻量模式和文件入口省去额外编译。没有改动模型、音轨、镜头路径、角色逻辑和剧情判定。

**常规测试**　在本地回环地址启动全新 Chrome 进程，用浏览器模拟两档网络。每档每种编码独立冷启动五次，每次随后在原会话中另开缓存页。1280 × 720，默认画质。点击「直接看全桌」后按住饼干，移过 6 像素门槛。首拖从开始加载计到游戏提交预览帧，包括网页加载与模拟操作的等待。未测物理输入、显示器出光或正式平台外框。表内时间均为秒，保留三位小数。

| 版本与传输 | 下载 Mbps | 收完至就绪中位 | 首拖中位 | 首拖最慢 | 缓存首拖最慢 | 冷启动达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [RC51 原样](../Builds/Production/Chime/startup.json) | 20 | 1.059 | 4.981 | 5.386 | 2.035 | 5/5 |
| [RC51 原样](../Builds/Production/Chime/startup.json) | 8 | 1.168 | 9.965 | 10.014 | 1.909 | 5/5 |
| [RC51 gzip](../Builds/Production/Chime/gzip.json) | 20 | 1.103 | 4.138 | 4.383 | 1.799 | 5/5 |
| [RC51 gzip](../Builds/Production/Chime/gzip.json) | 8 | 1.091 | 7.162 | 7.230 | 1.899 | 5/5 |

20 Mbps 往返 80 毫秒，首拖目标 6 秒。8 Mbps 往返 150 毫秒，目标 12 秒。缓存目标 3 秒。40 次首次内容绘制最慢 980 毫秒。常规原样 20 Mbps 第三次冷启动，按下后出现一次 66.6 毫秒的绘制间隔，结束于 4.928 秒。拖动越过门槛后 31.9 毫秒出现饼干预览。缓存与 gzip 组没有超过 50 毫秒的绘制间隔。保留原记录，原因未确认。

**额外停传**　在 20 Mbps、80 毫秒下，服务器写出 114,688 字节后停 1,100 毫秒，再写余下文件。两版各用相同脚本跑五冷五热，另对[预压缩文件](../Builds/Production/Chime/index.html.gz)跑五冷五热。它用于观察大幅波动，不能据此还原上轮超时的具体原因。RC51 第四次原样冷启动在第 5.329 秒收完，6.695 秒可操作，7.003 秒首次拖动。中位数改善，最慢样本比上一版更慢。

| 版本与传输 | 下载 Mbps | 收完至就绪中位 | 首拖中位 | 首拖最慢 | 缓存首拖最慢 | 冷启动达标 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [RC50 原样](../Builds/Production/Chime/baseline-gap.json) | 20 | 1.835 | 6.575 | 6.884 | 1.804 | 0/5 |
| [RC51 原样](../Builds/Production/Chime/gap.json) | 20 | 1.188 | 6.217 | 7.003 | 2.262 | 0/5 |
| [RC51 gzip](../Builds/Production/Chime/gap-gzip.json) | 20 | 1.071 | 4.816 | 4.978 | 1.740 | 5/5 |

[压缩传输设置](../Builds/Production/Chime/http.json)用于可控制响应头的服务器。5,322,242 字节解开后与 7,898,482 字节的单页完全相同。Web ZIP 仍以普通 index.html 为入口，不能假设解压后的站点自动发送 gzip。

#### 下载、恢复和画面对照

- [末段等待与重试](../Builds/Production/Chime/arrival/15c231a4c5/stream.json)共 70 项。到声音块前暂停响应，检查六种尺寸和 14 张界面布局记录。等候时点按和键盘输入不进村，原连接恢复后可继续。320 × 320 减少动态时热气球静止，可用回车重载。另测截断和同长度内容损坏，均显示文件不完整，重试可进入全览。
- [解压包嵌入](../Builds/Production/Chime/embedded.json)共 77 项，含普通跨源、窄窗、禁存储及 WebGL 不可用。Firefox 第一次本地自动化会话超时，未进入游戏。使用独立临时配置重新测试，[普通入口](../Builds/Production/Chime/Firefox/normal-20261229T095916563Z/report.json) 23 项、[冷启动](../Builds/Production/Chime/Firefox/cold-20261229T095941129Z/report.json) 12 项、[环绕和恢复](../Builds/Production/Chime/Firefox/orbit-20261229T100001188Z/report.json) 39 项、[运粮](../Builds/Production/Chime/Firefox/road-20261229T100111745Z/report.json) 21 项通过。Firefox 报告不支持并行着色器编译扩展，仍完成流程。[Chrome 运粮](../Builds/Production/Chime/Firefox/chrome-road-20261229T100100945Z/report.json)与 Firefox 的输入、事件和结局一致。
- [首次逐帧对照](../Builds/Production/Chime/pictures/15c231a4c5/compare.json)对齐模拟步后，灯光附近仍有差异。[只控制脚本时钟](../Builds/Production/Chime/matched/15c231a4c5/compare.json)仍超出比较阈值。改为在拖灯前同时控制脚本与浏览器动画回调时间，保留原来的判定门槛。[同步对照](../Builds/Production/Chime/sync/15c231a4c5/compare.json)在高画质与轻量各取村口、过桥、俯瞰、小站长、入夜和夜间俯瞰。两版的 12 组机位与灯位均一致，7 对 PNG 逐字节相同，其余单通道最大差 5/255，平均绝对差低于 0.00113/255。只比较 3D 画布，不含新开场插画和界面。
- [首个心愿](../Builds/Production/Chime/first/15c231a4c5/first.json) 69 项，[八景折页](../Builds/Production/Chime/stamps/15c231a4c5/stamps.json) 116 项，[六条路线](../Builds/Production/Chime/QA/15c231a4c5/village.json) 211 项。以上使用受控模拟步，不能替代真人首玩。

#### 运粮入席与性能

[实际速度整局](../Builds/Production/Chime/live.json)从解压包点击「倾听祈愿」，模拟真实指针动作。搭桥、移灯，约 386.5 秒有六人用餐并收到邀请。第 456.3 秒已看到「灯火过桥」并确认[六人入席](../Builds/Production/Chime/Live/09-ending.jpg)。第 457.5 秒重开，食物和桥归零，邀请已清空。记录 66 次音源启动，混音后 6,466 次读数中 6,432 次检测到信号，峰值 0.267，未采到满幅。采样存在 8 个间隙，不能据此排除全部瞬时问题，未测扬声器听感。

连续移灯、入夜再看全览，独显与核显各跑一次。两档都记录 483 个指针移动。单位为毫秒，输入从浏览器事件计到游戏绘制回调完成。

| 本机 720p | 时长 | 帧间隔样本 | 中位 | P95 | 最大 | 指针 P95 | 指针最大 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Chime/pulse.json) | 44.5 秒 | 10,657 | 4.2 | 4.3 | 20.8 | 6.0 | 20.7 |
| [Radeon 核显轻量](../Builds/Production/Chime/radeon.json) | 50.3 秒 | 3,646 | 12.6 | 16.7 | 29.2 | 17.9 | 29.9 |

#### 本地交付

[来源核对](../Builds/Production/Chime/lineage.json)覆盖 47 件 Tripo 模型、一件共用模型和 15 段声音。[浏览器检查](../Builds/Production/Chime/receipts/15c231a4c5/receipts.json)核对正常、兼容路径和重试时实际解码的 48 件模型。[独立源码重建](../Builds/Production/Chime/source.json)从 928 个文件还原单页、[Web 包](../Builds/DeskboundGods-RC51-Web.zip)和 gzip。[漫游包复测](../Builds/Production/Chime/unpacked.json)核对 195 个文件和八段无声实录，原目录与解压目录的图册记录一致。新片使用浏览器合成帧时间戳，20 秒共 600 帧，561 个不同的采集时刻。[录制记录](../Builds/Production/Chime/opening/15c231a4c5/opening.json)另存，未插值。

### RC50 · 沿着金线找八景

[直接试玩](../Builds/神明的桌面-空碟-RC50.html) · [书房夜游](../Builds/Production/Asterism/stargaze/a9b12fbdb4/constellation.mp4) · [收起](../Builds/Production/Asterism/stamps/a9b12fbdb4/1280x720-day-fold.jpg) · [展开](../Builds/Production/Asterism/stamps/a9b12fbdb4/1280x720-night-three.jpg) · [窄窗集齐](../Builds/Production/Asterism/stamps/a9b12fbdb4/320x320-tiny-fullFold.jpg) · [核验汇总](../Builds/Production/Asterism/verified.json)

**按钮下沿的八针短线**　从左至右对应数字 1 至 8。到访时更新已有的寻景记录，关闭地图时刻度为金色，打开时为朱红色。去小站长、盛星星的勺子、画家的脚印，核对第 5、6、2 针。中途取消、重复到访和重新开始分别核对。刷新恢复在白天常规模式下测试。[五种组合](../Builds/Production/Asterism/stamps/a9b12fbdb4/stamps.json)含 116 项寻景检查，另取 30 组按钮状态，验证位置、文字间距、展开状态、辅助说明及逐针命中。最小窗口 320 × 320。刻度本身不会拦截指针。剧情输入、星星与手记共用原有逻辑。

**分开检查首次全览和再次开图**　本机断网无头 Chrome，1280 × 720，RTX 5070 高画质。按 V，点「寻景」，进入第八景，按 Esc 回图，再按 Esc 收起。约 0.67 秒后打开，接着用 M 和鼠标继续操作。对第五次输入开始后 340 毫秒取样，包含与起止时刻相交的相邻游戏绘制回调。单元格为最大间隔，单位为毫秒。每行各用独立浏览器进程。后两行带浏览器跟踪，单列以免与常规计时混用。

| 输入和场景 | RC49 重开 | RC49 整段 | RC50 重开 | RC50 整段 |
| --- | ---: | ---: | ---: | ---: |
| 鼠标夜景 1 | [37.5](../Builds/Production/Asterism/stalls/f4e837572a/repeat-orig1-night.json) | 37.5 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-orig1-night.json) | 12.5 |
| 鼠标夜景 2 | [45.9](../Builds/Production/Asterism/stalls/f4e837572a/repeat-orig2-night.json) | 45.9 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-orig2-night.json) | 16.7 |
| 鼠标夜景 3 | [66.6](../Builds/Production/Asterism/stalls/f4e837572a/repeat-orig3-night.json) | 66.6 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-orig3-night.json) | 16.7 |
| 键盘夜景 | [41.7](../Builds/Production/Asterism/stalls/f4e837572a/repeat-key-night.json) | 41.7 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-key-night.json) | 16.6 |
| 鼠标日景 | [4.3](../Builds/Production/Asterism/stalls/f4e837572a/repeat-release-day.json) | 12.5 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-release-day.json) | 20.8 |
| 夜景跟踪 1 | [45.9](../Builds/Production/Asterism/stalls/f4e837572a/repeat-profile1-night.json) | 45.9 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-profile1-night.json) | 12.4 |
| 夜景跟踪 2 | [58.3](../Builds/Production/Asterism/stalls/f4e837572a/repeat-profile2-night.json) | 58.3 | [4.3](../Builds/Production/Asterism/stalls/a9b12fbdb4/repeat-profile2-night.json) | 16.6 |

**为何改底色**　两次[旧版](../Builds/Production/Asterism/stalls/f4e837572a/repeat-profile1-night.json)[跟踪](../Builds/Production/Asterism/stalls/f4e837572a/repeat-profile2-night.json)都在重开附近记录到图形进程栅格提交耗时较长，分别为 49.3 和 62.8 毫秒。隐藏金星仍会出现，去掉圆角裁切一次未复现，另一次仍出现。测试中将图标单独合成能缩短再次开图的等待，但[首次按 V](../Builds/Production/Asterism/stalls/c30b184c78/entry-control-night.json)后出现了 50 毫秒间隔。

再从按 V 开始录制到地图第三次开合。三次全程最大间隔，[预绘图标版](../Builds/Production/Asterism/stalls/3423096651/both-control-night.json)为 58.4、54.1、58.2 毫秒，[两色单层版](../Builds/Production/Asterism/stalls/053aa0e447/both-key-night.json)为 20.9、20.8、20.8 毫秒，[最终版](../Builds/Production/Asterism/stalls/a9b12fbdb4/both-control-night.json)为 16.6、20.8、20.9 毫秒。单层版另测[单独按 M 重开](../Builds/Production/Asterism/stalls/053aa0e447/repeat-key-night.json)达到 33.4 毫秒。选择了深青和浅金的两色底板，矢量折页保持独立合成层，星星、圆角和原文字不变。

另测移动台灯、绕桌、入夜后才按 V 的长路线。记录按钮显示前 140 至显示后 350 毫秒，带浏览器跟踪的[预绘图标版](../Builds/Production/Asterism/stalls/3423096651/along-profile.json)、[单层版](../Builds/Production/Asterism/stalls/053aa0e447/along-profile.json)和[最终版](../Builds/Production/Asterism/stalls/a9b12fbdb4/along-profile.json)最大间隔依次为 54.1、25.0、20.8 毫秒。跟踪本身有开销，不能据此确定显卡驱动的内部原因。

**首次和后续操作**　按 V 后取 1.2 秒。独显[白天](../Builds/Production/Asterism/stalls/a9b12fbdb4/entry-control-day.json)三次最长间隔为 8.3、4.3、4.4 毫秒，[夜间](../Builds/Production/Asterism/stalls/a9b12fbdb4/entry-control-night.json)为 20.8、4.3、4.4 毫秒。核显[白天](../Builds/Production/Asterism/stalls/a9b12fbdb4/entry-igpu-day.json)为 25.0、16.7、16.8 毫秒，[夜间](../Builds/Production/Asterism/stalls/a9b12fbdb4/entry-igpu-night.json)为 20.9、16.8、16.7 毫秒。独显重放[上一轮开合流程](../Builds/Production/Asterism/stalls/a9b12fbdb4/stalls.json)，夜间最长间隔从 37.5 变为 8.4 毫秒，白天从 8.3 变为 8.3 毫秒。

**从移动台灯到入夜寻景**　[独显](../Builds/Production/Asterism/pulse.json)与[核显](../Builds/Production/Asterism/radeon.json)各跑一次。指针列从移动事件计到随后一次游戏绘制回调结束。单位为毫秒。

| 模式 | 样本 | 帧间隔中位 | P95 | 最大 | 指针移动 | 指针 P95 | 指针最大 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| RTX 5070 高画质 | 10671 | 4.2 | 4.3 | 20.8 | 483 | 5.9 | 19.8 |
| Radeon 核显轻量 | 3602 | 12.6 | 16.7 | 25.0 | 483 | 17.9 | 19.1 |

**连续开合**　每个进程先入夜，按 V 俯瞰并去一次第八景。返回后，在 [高画质](../Builds/Production/Asterism/marathon/a9b12fbdb4/high1.json)和[轻量](../Builds/Production/Asterism/marathon/a9b12fbdb4/low1.json)各开三个进程，鼠标和 M 交替操作，间隔约 385 毫秒。每段用鼠标展开和收起各 20 次，用键盘展开和收起各 20 次，共 480 次操作。中位、P95、最大三列只取连续操作，全程最大和超过 50 毫秒的次数也计入最早的俯瞰和进景。后四种动作分别列 P95 / 最慢。计时从浏览器收到 click 或 keydown，到地图可见状态已经改变的第一次游戏绘制回调结束。耗时为毫秒，未测物理按键、显示器出光或指定刷新率。

| 档位与轮次 | 秒 | 中位 | P95 | 最大 | 全程最大 | 点开 | 点收 | 键开 | 键收 | 超 50 次数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 高 · 1 | 31.6 | 4.2 | 4.3 | 4.7 | 16.5 | 5.6 / 5.7 | 5.8 / 6.2 | 5.7 / 5.8 | 6.0 / 6.3 | 0 |
| 高 · 2 | 31.7 | 4.2 | 4.3 | 4.8 | 20.9 | 5.6 / 5.6 | 5.3 / 6.0 | 5.8 / 5.9 | 6.0 / 6.0 | 0 |
| 高 · 3 | 31.6 | 4.2 | 4.3 | 4.5 | 12.6 | 5.9 / 6.0 | 5.3 / 5.6 | 6.2 / 6.4 | 5.9 / 6.0 | 0 |
| 轻量 · 1 | 31.7 | 8.4 | 12.6 | 16.7 | 29.2 | 12.1 / 12.1 | 10.0 / 10.6 | 12.2 / 12.2 | 9.6 / 12.1 | 0 |
| 轻量 · 2 | 31.7 | 8.4 | 12.6 | 16.6 | 20.8 | 11.5 / 11.5 | 10.0 / 10.8 | 12.1 / 12.9 | 10.0 / 10.1 | 0 |
| 轻量 · 3 | 31.6 | 8.4 | 12.6 | 12.7 | 25.0 | 10.8 / 11.7 | 11.2 / 11.7 | 12.1 / 12.4 | 7.9 / 11.3 | 0 |

**启动与首拖**　[本地原始 HTML 限速](../Builds/Production/Asterism/startup.json)，每档五次先冷后热。按冷启动中位、冷启动最慢首次拖动、热启动中位依次列出。20 Mbps、往返 80 毫秒为 5.02、6.19、1.44 秒，8 Mbps、往返 150 毫秒为 10.02、10.52、1.46 秒。首拖计时包括加载。[首次冷启动第四次](../Builds/Production/Asterism/startup.json)在 20 Mbps 下于 4.436 秒收完文件，6.038 秒就绪，6.187 秒首拖，均超出 6 秒目标。其余四次于 3.39 至 3.46 秒收完。超时样本从文件收完到就绪 1.603 秒，落在其余四次的 1.552 至 1.618 秒范围内。8 Mbps 的五次冷启动与两档十次热启动均达标。

[20 Mbps 独立复测](../Builds/Production/Asterism/isolated20.json)首拖用时 5.15、5.13、5.14、5.09、5.11 秒。[gzip 复测](../Builds/Production/Asterism/gzip.json)在 20 Mbps 下首拖用时 4.33、4.06、4.39、4.43、4.44 秒，8 Mbps 下 7.32、7.39、7.32、7.32、7.34 秒。两组重测均另存。正式托管能否使用 gzip 仍待核实。首轮原样传输 4/5 达标。严格核验保留未通过结果，优先排查交付体积和传输波动。

**跟车时长按**　在红头巾推车过桥时按住，取 875 个位置。[常规复测](../Builds/Production/Asterism/portage/a9b12fbdb4/portage.json)中有 35 次采到「让我先把车推稳。」。为核对并发截屏时多出的两次，另在第 5 帧后等 660 毫秒。[沿用浏览器绘制时钟](../Builds/Production/Asterism/boundary-delay/a9b12fbdb4/portage.json)时，下一次采样前实际已按住超过 400 毫秒，采到 37 次。[同步控制绘制与手动推进时钟](../Builds/Production/Asterism/boundary/a9b12fbdb4/portage.json)后，399 毫秒还没有对白，400 毫秒出现，共 35 次。两组都没有拿起人物或触发剧情。时间控制仅在测试页使用。

**交付前复测**　[六条路线](../Builds/Production/Asterism/QA/a9b12fbdb4/village.json) 211 项，手记 122 项，八景间 1,690 个镜头样本，环绕 144 对昼夜图，推车 3,050 步和 180 个角度。保留手掌、车厢前板遮挡和车头取景复测。Firefox 解压包实测寻景与运粮。离线漫游新增[折页示例](../Builds/Production/Asterism/index.html#seamGuide)，在四个窗口宽度下分别用鼠标和键盘切换。[玩家文件](../Builds/神明的桌面-空碟-RC50.html) 7,894,268 字节，距 8 MiB 剩 494,340 字节。[Web 包](../Builds/DeskboundGods-RC50-Web.zip) 5,441,708 字节。[四组内嵌数据](../Builds/Production/Asterism/lineage.json)核对 47 件 Tripo 模型、一件共用模型和 15 段声音。[源码重建](../Builds/Production/Asterism/source.json)及[漫游包离线解压](../Builds/Production/Asterism/unpacked.json)另有记录。[复测命令](../SourceAssets/Production/Asterism/README.md)在制作机执行。尚未核实两组独立首玩、目标设备、正式托管、授权及赛期资格。本地候选，未发布，未提交。

### RC49 · 六袋粮，过桥回家

[本地试玩](../Builds/神明的桌面-空碟-RC49.html) · [实机跟拍](../Builds/Production/Yoke/grain/f4e837572a/grain.mp4) · [实景与近景](../Builds/Production/Yoke/index.html#grain) · [复测方法](../SourceAssets/Production/Yoke/README.md) · [核验汇总](../Builds/Production/Yoke/verified.json) · [漫游包解压检查](../Builds/Production/Yoke/unpacked.json)

**取景问题**　推到最近后，原镜头将驾驶者放在中央，车头会从屏幕边缘出去。以[原版](../Builds/Production/Yoke/frame/ac33d66772/frame.json)为对照，[当前版](../Builds/Production/Yoke/frame/f4e837572a/frame.json)跟随车把朝向，在村民前方约 0.67 个标准身高处取景。用实际绘制的车把方向处理掉头，避免在模拟切换往返状态的瞬间转过去。窄窗时调整实际镜头距离，仍可滚轮缩放。滚轮、拖动、村民切换和回村按钮沿用原输入。

[旧版窄窗](../Builds/Production/Yoke/frame/ac33d66772/portrait-cart-3070.jpg) · [新版窄窗](../Builds/Production/Yoke/frame/f4e837572a/portrait-cart-3070.jpg) · [掉头](../Builds/Production/Yoke/grain/f4e837572a/turn.jpg) · [过桥](../Builds/Production/Yoke/grain/f4e837572a/home.jpg)

每种组合取 805 个连续模拟步，其中有 610 步推车。随后每隔 10° 右键转动，共 36 次。通过游戏相机投影车身包围盒的八个角和两侧车轮的 24 个边缘点。下表为至少一个取样点超出画面的次数。另核对头部位置、视角、车的朝向与位置、载重及输入记录。覆盖本次的搭桥路线和机位，不能据此断言所有路线都没有前景遮挡。

| 窗口及模式 | 推车时 RC48 → RC49 | 绕车时 RC48 → RC49 |
| --- | --- | --- |
| 1280 × 720 | 39 → 0 | 11 → 0 |
| 390 × 740 | 610 → 0 | 33 → 0 |
| 320 × 320 | 610 → 0 | 28 → 0 |
| 390 × 740 减少动态 | 610 → 0 | 33 → 0 |
| 640 × 360 轻量 | 39 → 0 | 11 → 0 |

**手与车把**　[红头巾](../Builds/Production/Yoke/measure/f4e837572a/measure.json)和[宽檐帽](../Builds/Production/Yoke/relay/f4e837572a/relay.json)分别检查 610 和 563 个推车姿势。逐手采集骨骼权重大于 0.75 的顶点，量到圆柱近似握把的距离。单位为标准角色身高 H。两人最深的估计压入量分别由 0.02788 H、0.03259 H 降至 0.00310 H、0.00308 H。保留软垫接触，未做全网格碰撞断言。其余 265 个装卸等姿势的测量数据与上版相同。宽檐帽通过测试命令接车，在 1,056 步内核对交接与粮食状态。另测[推车时按住村民](../Builds/Production/Yoke/portage/f4e837572a/portage.json)，核对提示跟随、拒绝托起及过桥后收起。

**正面遮挡**　跟随镜头会淡化挡在目标前面的物体。取景中心移动后，[中间版](../Builds/Production/Yoke/panelTest/a0e507d5cd/filled.png)会把车厢前板也当成遮挡物。将人与车的范围一起留出后，[正式候选](../Builds/Production/Yoke/panelTest/f4e837572a/filled.png)不再出现两圈粮袋轮廓。第 2941 步固定视角，分别正常绘制和只在测试页隐藏粮袋，量取前板中央 140 × 39 像素区域，两次绘制中相差至少 4 级的 RGB 通道计数由 899 降到 3。剩余细小光影差异不视为穿透。

**实录与整局**　[过桥回家](../Builds/Production/Yoke/grain/f4e837572a/grain.json)用游戏帧回调录制，18 秒、540 帧、无声。由玩家输入搭桥、移灯、选红头巾并推近。画面从装粮接到过桥，录制中不改变镜头朝向，不写人物坐标。录制节奏不作性能结论。另有[六条路线](../Builds/Production/Yoke/QA/f4e837572a/village.json)共 211 项检查、1,690 个寻景运镜样本、144 对昼夜画面、手记 122 项和 Firefox 解压包寻景及运粮 60 项。

**运行表现**　本机无头 Chrome，1280 × 720。[独显](../Builds/Production/Yoke/pulse.json) RTX 5070 高画质与 [Radeon 核显](../Builds/Production/Yoke/radeon.json)轻量模式分别记录 10,531 和 3,654 个游戏回调间隔。中位数为 4.2 / 12.6 毫秒，P95 为 4.3 / 16.7 毫秒，最大值为 37.5 / 25.1 毫秒。两档各采 483 次指针移动，事件到下一次绘制回调结束的 P95 为 6.2 / 17.9 毫秒。没有测量实体屏幕显示时间。

**首次全览**　昼夜各独立开一局，按 V 三次，每次取按下后 1.2 秒内相邻回调最大间隔。独显[白天](../Builds/Production/Yoke/stalls/f4e837572a/entry-control-day.json)三次为 12.6、4.3、4.3 毫秒，[夜间](../Builds/Production/Yoke/stalls/f4e837572a/entry-control-night.json)为 20.8、4.3、4.4 毫秒。核显[白天](../Builds/Production/Yoke/stalls/f4e837572a/entry-igpu-day.json)为 20.8、16.8、16.8 毫秒，[夜间](../Builds/Production/Yoke/stalls/f4e837572a/entry-igpu-night.json)为 16.8、16.8、20.8 毫秒。独显另开三个新进程，入夜首次点寻景图后 400 毫秒内的最大间隔为 4.3、12.5、16.6 毫秒。

**夜间短顿**　[连续开合寻景图](../Builds/Production/Yoke/stalls/f4e837572a/stalls.json)的单独测试中，独显白天最长 8.3 毫秒，夜间在离开景点后再次点击寻景时出现 37.5 毫秒间隔。RC48 夜间最长 33.3 毫秒，[修正前板前的版本](../Builds/Production/Yoke/stalls/a0e507d5cd/stalls.json)为 37.6 毫秒。另一次开启性能跟踪后最长 16.6 毫秒。仍需排查这处偶发短顿。

**进村和拖动**　[本地原始 HTML 限速测试](../Builds/Production/Yoke/startup.json)每档五对冷、热启动。20 Mbps、往返 80 毫秒的冷启动中位数 5.07 秒，最慢首拖 5.38 秒，热启动中位数 1.39 秒。8 Mbps、往返 150 毫秒依次为 9.90、10.27、1.48 秒。首拖计时从导航开始。20 次均满足当档测试目标。未计入正式托管和平台嵌入的开销。

**交付**　HTML 共 7,893,604 字节，距项目 8 MiB 上限剩 495,004 字节。[Web 包](../Builds/DeskboundGods-RC49-Web.zip) 5,441,551 字节。[独立解包](../Builds/Production/Yoke/lineage.json)核对了 47 件 Tripo 模型、1 件共用模型和 15 段音频。四组数据沿用 RC48。新增细节和手部形变在运行时处理。[源码重建](../Builds/Production/Yoke/source.json)复核玩家文件与 Web 包。两组真人首玩、目标设备、正式托管、声音授权和参赛资格尚待核实。未发布、未提交。

### RC48 · 第一次点亮书灯

[本地试玩](../Builds/神明的桌面-空碟-RC48.html) · [昼夜全览](../Builds/Production/Spool/index.html) · [复测方法](../SourceAssets/Production/Spool/README.md) · [核验汇总](../Builds/Production/Spool/verified.json) · [离线解压](../Builds/Production/Spool/unpacked.json)

**保存原画面**　先核对 RC47 玩家文件，再逐件对顶点、动画等二进制数据做可逆重排和压缩。48 件模型压缩后的合计从 4,208,797 降到 3,836,946 字节。单文件 HTML 由 8,384,424 降到 7,889,454 字节，距项目 8 MiB 上限剩 499,154 字节。[Web 包](../Builds/DeskboundGods-RC48-Web.zip)由 5,810,271 降到 5,439,739 字节。音频组内容不变。

**模型核对**　[独立解包](../Builds/Production/Spool/lineage.json)逐件比对 47 件 Tripo 模型、1 件共用模型和 15 段音频。再对玩家文件做[离线实测](../Builds/Production/Spool/receipts/ac33d66772/receipts.json)，截取模型解析器收到的 48 件完整 GLB。正常解码、备用解码和重试三次均与原文件一致。单独改坏副本中的一个字符，验证[文件损坏时的提示](../Builds/Production/Spool/receipts/ac33d66772/incomplete.jpg)。[源码包重建](../Builds/Production/Spool/source.json)核对玩家文件和 Web 包。

**首次照明**　核显低画质下，在[只改变压缩的中间版](../Builds/Production/Spool/programs/c304140ea1/integrated-lamp.json)里，灯罩光束和村民附近光点的着色器程序在创建后，分别于观察开始后 270 和 856 毫秒才第一次查询参数。查询分别占用 48.0 和 43.2 毫秒。[最终版](../Builds/Production/Spool/programs/ac33d66772/integrated-lamp.json)在开场前完成读取，66 组着色器源码逐一相同。单独取 1.6 秒的回调样本，比较[悬停灯罩](../Builds/Production/Spool/spikes/ac33d66772/integrated-lamp.json)、[静置](../Builds/Production/Spool/spikes/ac33d66772/integrated-idle.json)和[延后悬停](../Builds/Production/Spool/spikes/ac33d66772/integrated-later.json)。三次最长回调间隔分别从 50.0、45.8、50.0 降到 20.9、20.8、20.9 毫秒。该组跟踪只用于定位原因。

**启动与第一步**　本机 Chrome 无头模式，1280 × 720，访问本地服务器提供的原始单文件，不做 HTTP 压缩。每档五个新浏览器目录，每个先冷后热。选「直接看全桌」并拖饼干。以下均为秒，首拖从导航开始计到拖动首次提交。[RC47](../Builds/Production/Spool/baseline-startup.json)、[压缩中间版](../Builds/Production/Spool/trials/c304140ea1/startup.json)和 [RC48](../Builds/Production/Spool/startup.json)各 20 次。RC48 各次进入和首次操作达到本机目标。

| 模拟网络及往返时延 | 冷启动中位 RC47 → RC48 | RC48 冷启动最慢 | 最慢首拖 RC47 → RC48 | 热启动中位 RC47 → RC48 |
| --- | --- | --- | --- | --- |
| 20 Mbps，80 毫秒 | 5.399 → 5.127 | 5.195 | 5.957 → 5.363 | 1.523 → 1.564 |
| 8 Mbps，150 毫秒 | 10.581 → 9.994 | 10.076 | 10.785 → 10.237 | 1.515 → 1.488 |

**连续操作**　灯光、拖动、入夜和绕桌寻景串行实测。单位为毫秒。连续列为相邻游戏绘制回调间隔，白天和夜间俯瞰分别另开浏览器测三次按 V 后 1.2 秒内最长间隔。拖动列为指针事件到随后一次游戏回调完成的 P95。未测显示器实际出光延迟。

| 设备及画质 | 连续操作中位 / P95 / 最长 | 拖动 P95 | 白天俯瞰 | 夜间俯瞰 |
| --- | --- | --- | --- | --- |
| [RTX 5070 高](../Builds/Production/Spool/pulse.json) | 4.2 / 4.3 / 41.6 | 6.1 | 12.4 / 4.3 / 4.3 | 20.7 / 4.3 / 4.4 |
| [AMD Radeon 核显低](../Builds/Production/Spool/radeon.json) | 12.6 / 16.7 / 29.2 | 19.1 | 20.9 / 16.9 / 16.8 | 16.8 / 16.8 / 16.8 |

独显 10,653 个间隔中有 1 个超过 33.4 毫秒，约在入夜后第一次点寻景图附近。另开浏览器[连续开图三次](../Builds/Production/Spool/stalls/ac33d66772/entry-control-night.json)，各取点开后 400 毫秒，最长 12.4、4.3、4.3 毫秒。另用三个新进程分别开图，各次最长间隔为 16.6、12.6 和 20.8 毫秒。[反复开合寻景图的单独测试](../Builds/Production/Spool/stalls/ac33d66772/stalls.json)中，独显白天最长间隔两版均为 8.3 毫秒，夜间从 12.5 增至 33.3 毫秒，仍需关注夜间开合。核显 3,611 个间隔中无超过 33.4 毫秒的样本。以上均为同机有限采样，无法保证其他机器表现。

**画面与整局**　[画面对比](../Builds/Production/Spool/compare.json)取 144 对相同镜头、相同模拟时刻的截图。以 0 到 255 的单个 RGB 通道计算，每幅平均绝对差最大值为白天 0.00431、夜晚 0.00152。[昼夜环绕](../Builds/Production/Spool/orbit/ac33d66772/orbit.json)每 5° 一张，每张核对转角、模拟步和输入。[六条路线](../Builds/Production/Spool/QA/ac33d66772/village.json)合计 211 项。Firefox 从 Web 包解压入口测寻景 39 项和运粮 21 项。保留三页手记、跟随托起、六段无声影片和 12 处近景。两组真人首玩、目标设备、正式托管、声音授权及参赛资格待核实。未发布、未提交。

### RC47 · 在手记里找风景

[本地试玩](../Builds/神明的桌面-空碟-RC47.html) · [桌边八景](../Builds/Production/Wayfinder/index.html#post) · [复测方法](../SourceAssets/Production/Wayfinder/README.md) · [核验汇总](../Builds/Production/Wayfinder/verified.json) · [离线解压核验](../Builds/Production/Wayfinder/unpacked.json)

**发现问题**　原来的指南列了十种操作，缺少 V、M、八景数字键和跟随切换。640 × 360 时[返回键落在首屏之外](../Builds/Production/Wayfinder/before/5a28a6f09a/day-640-guide.jpg)。换成三页后，目录与返回键始终可见。输入焦点可以从当前页签移到正文、返回键和可用时的俯瞰键。Esc 返回手记时，焦点落回「操作指南」。

**指南**　[自动检查](../Builds/Production/Wayfinder/booklet/77c5c6482d/booklet.json)含常规 90 项和减少动态 32 项，涵盖 9 种尺寸，含 320 × 320、390 × 740、640 × 360 和两种布局交界尺寸。每次改变尺寸后先记录新的取景，再确认翻页和读完正文不会改变跟随对象、镜头距离、模拟时间和输入次数。去过 1、4、6 时[提示去第 2 景](../Builds/Production/Wayfinder/booklet/77c5c6482d/day-three.jpg)。从一处景点重开后，先跟随村民，再确认可从手记直接俯瞰。初测发现旧的近景标记仍可能保留，现按当前是否在全览、寻景或播放演出来决定是否显示入口。

**实际入口**　用不带参数的本地 HTML 在断网浏览器中走 16 项[实时操作](../Builds/Production/Wayfinder/desk/77c5c6482d/desk.json)。从暂停用 Tab 选指南，End 到书房页，继续用 Tab 和回车拉到俯瞰。先看蓝鸟、脚印和小站长，暂停后刷新，保留三颗星。缩到 320 × 320，滚轮让正文[从 0 移到 168 像素](../Builds/Production/Wayfinder/desk/77c5c6482d/wheel.jpg)，外层窗口保持在 0。回到村庄再次打开寻景图，去看小兔，进度变为 [4/8](../Builds/Production/Wayfinder/desk/77c5c6482d/again.jpg)。

**整局**　[六条路线](../Builds/Production/Wayfinder/QA/77c5c6482d/village.json)共 211 项。农田、桥梁、两路并行三条路线都在回望和入席时打开指南，检查此时不能用快捷入口打断相机，合上手记时剧情与按键记录不变。Firefox 解压 Web 包后，寻景 39 项，运粮 21 项。寻景中途刷新后核对八颗星，从跟随切换到俯瞰时四角都在画内。保留六部无声实录和 12 组物件近景。

**计时**　多浏览器并行时，[初次手势记录](../Builds/Production/Wayfinder/gesture/77c5c6482d/parallel-run.json)在 90° 和 180° 两次采样中比预期早一步见到弧线。当时手动时钟和浏览器绘制回调同时推进。仅在手动测量期间隔离正常绘制回调，两版用相同步长复测，判定阈值不变。[RC46](../Builds/Production/Wayfinder/gesture/5a28a6f09a/gesture.json) 与 [RC47](../Builds/Production/Wayfinder/gesture/77c5c6482d/gesture.json) 各七次均在第 8 步托起。实时性能另测。

1280 × 720，本机 Chrome 无头模式。单位为毫秒，连续操作统计相邻游戏绘制回调的间隔。俯瞰列分别记录三次按 V 后 1.2 秒内的最大值。

| 设备及画质 | 连续操作中位 / P95 / 最长 | 白天俯瞰 | 夜间俯瞰 |
| --- | --- | --- | --- |
| [RTX 5070 高](../Builds/Production/Wayfinder/pulse.json) | 4.2 / 4.3 / 33.3 | 16.7 / 4.4 / 4.3 | 12.5 / 4.5 / 4.3 |
| [AMD Radeon 核显低](../Builds/Production/Wayfinder/radeon.json) | 12.6 / 16.7 / 41.7 | 25.1 / 16.8 / 16.8 | 29.2 / 16.9 / 16.8 |

**发布条件**　单文件 8,384,424 字节，距项目 8 MiB 上限剩 4,184 字节。Web 包 5,810,271 字节。四组嵌入资源与 RC46 相同。核显仍有偶发长帧。两组真人首玩、目标设备、正式托管、声音授权及参赛资格待核实。未发布、未提交。

### RC46 · 跟着黄帽子追蝴蝶

[本地试玩](../Builds/神明的桌面-空碟-RC46.html) · [15.2 秒运镜](../Builds/Production/Handrail/butterfly/5a28a6f09a/butterfly.mp4) · [整间书房](../Builds/Production/Handrail/index.html) · [复测方法](../SourceAssets/Production/Handrail/README.md) · [核验汇总](../Builds/Production/Handrail/verified.json)

**近景跟随**　同一组鼠标、键盘和游戏时间，在 [RC45](../Builds/Production/Handrail/paths/02010bb2da/paths.json) 和 [RC46](../Builds/Production/Handrail/paths/5a28a6f09a/paths.json) 各测 11 段。6 位村民，含转到侧面及背面、轻量画质与竖屏减少动态。每段 240 次，按 50 毫秒推进。两版同一步的人物坐标、高度、职业、动作、吃饭进度与输入次数一致。每次都在跟随目标，人物锚点保持在画面中部。表中跨度是屏幕纵坐标的最大值减最小值。数据只覆盖贴近角色的这组地面行走样本。

| 1280 × 720 近景 | RC45 | RC46 |
| --- | ---: | ---: |
| 黄帽子，默认角度跨度 | 17.27 px | 1.01 px |
| 黄帽子，绕到 90° 后的跨度 | 23.28 px | 1.31 px |
| 农夫，40° 视角跨度 | 24.92 px | 1.47 px |
| 135° 长按时金弧中心最大误差 | 48.17 px | 0.021 px |
| 0° 托起第一个模拟步的画面位移 | 35.95 px | 18.45 px |
| 0° 按 Esc 放下的第一个模拟步的画面位移 | 37.12 px | 19.64 px |

**长按**　[旧版](../Builds/Production/Handrail/gesture/02010bb2da/child-269-0-day-frame5.jpg)与[当前](../Builds/Production/Handrail/gesture/5a28a6f09a/child-269-0-day-frame5.jpg)取自同一时刻。比较金弧中心和人物模型锚点，包含屏幕投影与浏览器排版。7 次长按都在第 8 步托起，第 20 步松手或按 Esc，至第 33 步复位误差不超过 0.59 像素。另用两次独立按压测松手 14 步后的偏移，依次从 −5.36、−4.03 像素收至 −0.23、−0.32 像素。[手势记录](../Builds/Production/Handrail/gesture/5a28a6f09a/gesture.json) · [不同时间步长的补偿函数检查](../Builds/Production/Handrail/rates.json)

**运粮**　[推车上桥](../Builds/Production/Handrail/portage/5a28a6f09a/cart-3085.jpg)的提示放在角色脚下，避开脸和车把。跟随车夫从第 2476 步到第 3350 步，出发、装粮、回村和卸货持续进行。按住时有 35 步显示「让我先把车推稳。」横向对齐误差小于 0.016 像素。没有触发托起或新剧情输入。[逐步记录](../Builds/Production/Handrail/portage/5a28a6f09a/portage.json) · [村民切换与晚饭](../Builds/Production/Handrail/tracking/5a28a6f09a/tracking.json)

**性能**　1280 × 720，制作机 Chrome，无头模式。下表为实时运行中相邻游戏绘制回调的间隔，单位为毫秒。连续操作与全览各自独立运行。全览分昼夜，各重复三趟，取每次按 V 后 1.2 秒内的最大值。

| 设备及画质 | 连续操作中位 / P95 / 最长 | 白天全览三次 | 夜间全览三次 |
| --- | --- | --- | --- |
| [RTX 5070 高](../Builds/Production/Handrail/pulse.json) | 4.2 / 4.3 / 37.4 | 12.5 / 4.4 / 4.4 | 12.5 / 4.4 / 4.3 |
| [AMD Radeon 核显低](../Builds/Production/Handrail/radeon.json) | 12.6 / 16.7 / 45.9 | 20.9 / 16.8 / 20.8 | 29.1 / 16.8 / 16.8 |

核显[白天](../Builds/Production/Handrail/stalls/5a28a6f09a/entry-igpu-day.json)首次选景窗口有一帧间隔 33.4 毫秒。[夜间](../Builds/Production/Handrail/stalls/5a28a6f09a/entry-igpu-night.json)首趟开图及选景窗口各为 12.6 毫秒。在独显同一浏览器连续切景，夜间最大间隔由 8.3 变为 12.5，白天两版均为 8.4。不同进程的抖动仍可见。未测显示器端延迟。影片另按 40 毫秒步长取帧，不用于估算实时帧率。

**兼容与归档**　六条村庄流程 187 项，输入与动作 28 项，首次进入 69 项，星笺 116 项。两版 2,160 次绕桌转动的视野采样及 1,690 个寻景镜头位置一致。Firefox 从 Web 包解压后测寻景 33 项、运粮 21 项。源码包独立重建，核对单文件与 Web 包。离线漫游含六部无声实录。两组真人首玩、目标设备、托管、声音授权与参赛资格仍待核实。未发布、未提交。

### RC45 · 八颗星，都寄给你

[本地试玩](../Builds/神明的桌面-空碟-RC45.html) · [桌边八景](../Builds/Production/Laneway/index.html#post) · [38 秒夜游](../Builds/Production/Laneway/stargaze/02010bb2da/constellation.mp4) · [复测方法](../SourceAssets/Production/Laneway/README.md) · [核验汇总](../Builds/Production/Laneway/verified.json)

**地图和星笺。** [五组寻景](../Builds/Production/Laneway/stamps/02010bb2da/stamps.json) 共 116 项。镜头停稳才留星，中途打断不计数。检查点击、数字键、方向键、返回、重看、八处全部到达以及村庄输入不变。在 1280 × 720 白天，先看三处，暂停后刷新仍有三颗。收齐八颗后从暂停菜单重新开始为零。夜里、640 轻量、390 竖屏减少动态和 320 方窗分别查星笺位置。减少动态下不播星笺滑入。复测曾发现已看过的金星会覆盖定位光圈。现用五组场景分别检查 [Tab 聚焦](../Builds/Production/Laneway/stamps/02010bb2da/390x740-calm-locator.jpg)时的透明圆环、3 像素边线、景名和独立的「已看过」说明。

[夜游录制](../Builds/Production/Laneway/stargaze/02010bb2da/stargaze.json) 从关灯后的村庄出发，V、M、1，接着按七次右方向键，最后按 Esc。950 帧按每帧 40 毫秒调用游戏动画。第 115 帧见蓝鸟，第 315 帧见小兔，第 849 帧到达热气球，随后退回带八枚星标的地图。游戏记录始终只有关灯这一笔。影片静音，不用来测量实时性能。

**复现和定位。** RC43 和 RC44 的长回放中，按 V 约 0.84 秒后各出现一次长帧。RC44 [单独跟踪](../Builds/Production/Laneway/stalls/5cd747c7ff/entry-profile-night.json) 记录到 831 毫秒时两个按钮同时显示，GPU 进程随后两次栅格绘制刷新各约 28 毫秒。临时隔离界面样式，原样最长 58 毫秒，隐藏图标仍有 54 毫秒，去掉按钮阴影降至 13 毫秒。单轮隔离只用于选择调整方向。RC45 保留纸面渐变，移除全览按钮的大范围模糊阴影，简化地图底色、图标与景名条投影，减少无变化的界面属性写入。3D 模型和场景灯光不变。

两版各在全新 Chrome 进程跑三次夜间操作。使用 1280 × 720、RTX 5070 高画质。从真实输入事件开始，在 1.20 秒、400 毫秒和 460 毫秒三个窗口内分别取相邻游戏绘制回调的最大间隔。单位为毫秒。首轮试改的结果与最终构建分开，本表只列 RC44 和修正定位光圈后的 RC45。

| 操作 | RC44 三轮 | RC45 三轮 |
| --- | --- | --- |
| V 首次俯瞰 | 50.0 / 12.5 / 12.5 | 20.8 / 21.0 / 16.7 |
| 点开寻景图 | 25.1 / 25.1 / 25.1 | 12.5 / 12.5 / 16.7 |
| 进入第六景 | 20.9 / 41.7 / 20.8 | 8.4 / 8.4 / 8.3 |

点开地图和进入景点在这三轮都更快。首次俯瞰的最坏值下降，但第二、三轮旧版更快。另测三次完整进出，RC45 [夜间](../Builds/Production/Laneway/stalls/02010bb2da/entry-control-night.json) 首次俯瞰窗口内最大 16.7，[白天](../Builds/Production/Laneway/stalls/02010bb2da/entry-control-day.json) 25.0。RC44 白天初测末尾与其他浏览器进程重叠，保留原始记录，使用[串行补测](../Builds/Production/Laneway/stalls/5cd747c7ff/entry-clean-day.json)作对照。在[连续开关地图](../Builds/Production/Laneway/stalls/02010bb2da/stalls.json)测试中，夜间最大值从 29.2 升到 37.5，白天均为 8.3。保留偶发长帧问题。

**长回放。** 同一台机器分别串行操作灯、关灯、浏览八景和返回村庄。时间单位为毫秒。移动延迟取 483 次指针移动到绘制回调，不含外设和显示器。两次长回放均未超过 50 毫秒。首轮调试版的按键与星标样式有一次调整，本表只列修正后单页的实测。

| 本机配置 | 样本 | 帧间隔 P95 | 最大间隔 | 移动到绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Laneway/pulse.json) | 10,521 | 4.3 | 37.4 | 6.0 |
| [Radeon Graphics 轻量](../Builds/Production/Laneway/radeon.json) | 3,613 | 16.7 | 45.8 | 18.3 |

**松开小人后的构图。** 紧跟黄帽子时长按，移开光标，再按 Esc 松开。并行测试中有一轮第 14 步的头部投影纵坐标相对长按前偏移 [5.05 像素](../Builds/Production/Laneway/input/02010bb2da/input-concurrent.json)，超过 4 像素标准。[单独重跑](../Builds/Production/Laneway/input/02010bb2da/input.json) 28 项通过，该项 3.91 像素。用同样输入另跑两轮并保留后续 16 步，RC44 偏移 3.90 和 3.90，RC45 为 [3.91](../Builds/Production/Laneway/settle/02010bb2da/run-1.json) 和 [3.90](../Builds/Production/Laneway/settle/02010bb2da/run-2.json)。几次结果接近上限，高负载偏差仍需复查。

**回归。** [短笺离线实测](../Builds/Production/Laneway/live-wish.json)验证了从物件近景回村，点完短笺焦点回到桌面，Tab 先选中俯瞰再到心愿，Enter 再听一次。祈愿 12 组各 165 步，开场和首次交互 69 项、心愿 94 项、六组玩法 187 项和四组内嵌页面通过。全览 2,160 个转动样本、12 处物件 42 个可见起点和 96 次近景转动、八景 210 个方向和 1,690 个切换采样。切换轨迹与 RC44 一致，换景中暂停刷新可恢复，Home 和滚轮可接管。Firefox 从 Web 包解压运行绕桌和运粮。

**归档。** [解压后的漫游包](../Builds/Production/Laneway/unpacked.json) 186 个文件，四种宽度复验 60 次绕桌、32 次八景切换、48 次寻物切换与五段影片。通过离线入口再次选中蓝鸟、进入脚印、退回星标。核对四个嵌入块、47 条 Tripo 记录与 15 条声音记录。单页 8,374,735 字节，距 8 MiB 余 13,873 字节。Web 包 5,807,541 字节。[源码包重建](../Builds/Production/Laneway/source.json)与本机 HTML、Web 包散列一致。

当前只作本地候选。R4a、S1.1 两组真人首玩仍分开冻结。Intel Iris Xe、UHD 620、实体键盘及扬声器、正式托管、授权和参赛资格待验。未发布、未提交。

### RC44 · 等他走到碟边

[本地试玩](../Builds/神明的桌面-空碟-RC44.html) · [书房全览和回村实录](../Builds/Production/Grace/index.html) · [核验汇总](../Builds/Production/Grace/verified.json) · [复测方法](../SourceAssets/Production/Grace/README.md)

**动作与字幕。** [RC43](../Builds/Production/Grace/beat/c229e1763d/beat.json) 和 [RC44](../Builds/Production/Grace/beat/5cd747c7ff/beat.json) 使用同一脚本。每版 12 组，每组 165 步，覆盖不同起始时间以及 320 方窗、竖屏减少动态、轻量与宽屏。20 步为 1 秒。孩子处于碟边动作、距站位不足 0.05 个场景单位算到达，字幕不透明度超过 75% 计为可读，双手动作权重超过 0.67 计为合掌。下列范围为本机模拟采样，不代表真人阅读体验。

| 自触发起的时间或持续时长 | RC43 | RC44 |
| --- | ---: | ---: |
| 走到碟边 | 3.00–4.30 秒 | 2.20–3.05 秒 |
| 字幕开始可读 | 0.20 秒 | 2.50–3.35 秒 |
| 字幕可读时间 | 3.25 秒 | 2.50–3.25 秒 |
| 仍在走路且字幕可读 | 2.80–3.25 秒 | 0 秒 |
| 在碟边合掌且字幕可读 | 0–0.25 秒 | 1.40–1.95 秒 |

新版每组只触发一次，食物始终为零。检查时段内脸部与碟心投影均在屏内，合掌读字时两点均高于字幕上缘。投影检查不覆盖物件轮廓。另有[四组开场和第一次交互](../Builds/Production/Grace/first/5cd747c7ff/first.json) 69 项与[七组心愿](../Builds/Production/Grace/letters/5cd747c7ff/letters.json) 94 项。从线轴和包裹进入，第 40 和 63 步才发起回看。两者最大单步转角分别为 0.66° 和 4.53°。

**回放。** 从左手线轴点短笺，按 32 毫秒间隔采集 [400 帧完整界面](../Builds/Production/Grace/homecoming/5cd747c7ff/listen.mp4)。帧号从 0 开始，第 74 帧点击，135 帧发起祈愿，230 帧到碟边，239 帧可读，[245 帧合掌](../Builds/Production/Grace/homecoming/5cd747c7ff/bow.jpg)，[267 帧抬头](../Builds/Production/Grace/homecoming/5cd747c7ff/grace.jpg)。该片静音，不用来判断性能。

**实际离线入口。** [普通标签页](../Builds/Production/Grace/live-wish.json) 关闭网络，不加实验参数，使用浏览器正常计时。到另一侧颜料瓶旁，19.20 秒看到「听听黄帽子」，32.38 秒变为「心愿」。点短笺，[字幕与动作同屏](../Builds/Production/Grace/live-plate.jpg)，随后自动回全桌。焦点随短笺收起，直接敲 Enter 无效，Tab 向前会先到暂停键。等入口重新出现后，Shift+Tab 再 Enter 重听成功。从桌面开始也已验证 Tab 选中后按 Enter。另测浏览器不提供计时标记或标记没有返回值，均可启动并打开全览。

**性能。** 本机 1280 × 720 分别运行。单位为毫秒。移动延迟为 483 次指针移动至浏览器绘制回调，未测显示器出光。

| 本机配置 | 帧间隔样本 | 帧间隔 P95 | 最大间隔 | 移动到绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Grace/pulse.json) | 10,653 | 4.3 | 62.6 | 6.1 |
| [Radeon Graphics 轻量](../Builds/Production/Grace/radeon.json) | 3,518 | 16.7 | 45.9 | 19.7 |

高画质有一次超过 50 毫秒，位于夜间寻景操作附近，尚未确认根因。单独运行寻景开关，[RC43](../Builds/Production/Grace/stalls/c229e1763d/stalls.json) 与 [RC44](../Builds/Production/Grace/stalls/5cd747c7ff/stalls.json) 夜间最大帧间隔为 29.3 与 37.5，白天均为 8.3。保留长回放异常。

**全览与玩法。** 四种窗口、三个俯仰角共 2,160 次全览转动，桌板未出框，取景与 RC43 相符。[白天斜后方](../Builds/Production/Grace/walk/5cd747c7ff/1280-day-3.jpg)和[夜间窗边](../Builds/Production/Grace/walk/5cd747c7ff/1280-night-7.jpg)保留完整书房。桌外 12 处观察点覆盖 42 个可见起点与 96 次近景转动。并行复测时有一次望远镜提示在首次取样即见，随后完整重跑 42 处通过。八景 210 个方向与 1,690 个过渡采样，六组玩法 187 项、移动和按住 28 项、嵌入 4 组通过。Firefox 解压运行绕桌 33 项和运粮 21 项通过。

**本地归档。** [漫游包解压复验](../Builds/Production/Grace/unpacked.json) 176 个文件，四种宽度共 60 次绕桌、48 次图册切换和四段影片加载，结果一致。四个嵌入块、47 条 Tripo 与 15 条声音记录已核对。单页 8,370,804 字节，距 8 MiB 上限余 17,804 字节。Web 包 5,806,520 字节。[源码包独立重建](../Builds/Production/Grace/source.json)与本机 HTML、Web 包散列一致。R4a 和 S1.1 仍分别冻结。真人首玩、Iris Xe、UHD 620、实体键盘与扬声器、正式托管、授权和参赛资格待验。未发布、未提交。

### RC43 · 从书房听见心愿

[本地试玩](../Builds/神明的桌面-空碟-RC43.html) · [12.8 秒回村过程](../Builds/Production/Wishlight/homecoming/c229e1763d/listen.mp4) · [寻物册](../Builds/Production/Wishlight/index.html) · [核验汇总](../Builds/Production/Wishlight/verified.json) · [复测方法](../SourceAssets/Production/Wishlight/README.md)

**错过第一个提示。** 进入游戏后，先不送食物，分别留在村庄和绕到线轴边。在第 50 秒，同样的机位与进度下，[RC42](../Builds/Production/Wishlight/letters/d2709821ef/letters.json) 顶部的听愿按钮已消失，[RC43](../Builds/Production/Wishlight/letters/c229e1763d/letters.json) 保留了小碟图案的「心愿」。两版的祭坛仍可重看。用 Chrome 脚本检查 7 种情况共 94 项。涵盖 320 方窗、640 轻量、竖屏减少动态、Tab 与 Enter、短笺和按钮分别点击、寻景避让、Esc 取消、关闭再恢复提示、日夜变化。模拟进度验证了求食、道路和暗路三种心愿，不覆盖全部求助分支，也不代表初次玩家能看懂。

[普通单页另测](../Builds/Production/Wishlight/live-wish.json)关闭网络，不加实验参数，核实未开放调试接口。停留在颜料瓶近景时，第 19.38 秒出现「听听黄帽子」，第 32.01 秒变为[心愿短笺](../Builds/Production/Wishlight/live-wish.jpg)。点击后看见祈愿字幕和[碟边的孩子](../Builds/Production/Wishlight/live-plate.jpg)，镜头自行回到村庄全景。时间取自该次本机回放。

**回村。** 每段连续推进 220 个 50 毫秒的模拟步。从线轴、包裹两个方向到达村庄后，分别在第 40 步和第 63 步启动求食回看，只有一次有效输入。单步最大转角分别为 0.60°、4.53°。两者均退回全桌，食物和进度未凭空改变。单步角度不等同于显示帧的角度。另用 [400 帧全界面实录](../Builds/Production/Wishlight/homecoming/c229e1763d/homecoming.json) 观察正面取景，进入线轴近景后按每 32 毫秒一次的动画回调采样，影片静音。第 276 帧可见孩子合掌，字幕先在走向碟子的过程中出现。

**性能。** 1280 × 720，两轮单独运行。帧间隔和移动到浏览器绘制回调均以毫秒计，未测显示器出光。

| 本机配置 | 帧间隔样本 | 帧间隔 P95 | 最大帧间隔 | 483 次移动到绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Wishlight/pulse.json) | 10,661 | 4.3 | 54.2 | 6.0 |
| [Radeon Graphics 轻量](../Builds/Production/Wishlight/radeon.json) | 3,652 | 16.7 | 49.9 | 17.9 |

高画质一次超过 50 毫秒，发生在夜间寻景操作期间，尚不能确认根因。另开进程实测寻景地图开关，夜间最大帧间隔 RC42 为 20.8，RC43 为 29.1，白天为 8.3 与 4.5。短测不能替代整段回放。

**回归与归档。** 保留 2,160 个全览转动样本，桌板无裁切。12 处桌外物件共 42 个可见起点和 96 个近景转向。八景 210 个方向及 1,690 个过渡采样，后者与 RC42 一致。六组玩法 187 项、按住与移动 28 项、嵌入 4 组。Firefox 复测绕桌与运粮。离线展示在四种页面宽度下共 60 次绕桌检查、48 次图册切换和四段影片首帧验证。[解压后复验](../Builds/Production/Wishlight/unpacked.json)结果一致。

[构建清单](../Builds/Production/Wishlight/build.json)内手部几何 66,918 字节复原后与原件一致。四组内嵌数据、47 条 Tripo 和 15 条声音记录已核对。单页 8,368,859 字节，8 MiB 余 19,749 字节。Web 包 5,805,639 字节，单页和 Web 包均经源码包解压重建比对。R4a 与 S1.1 仍为两组独立的冻结首玩。真人、Intel Iris Xe、UHD 620、实体键盘和扬声器、正式托管、授权与参赛资格待验。未发布、未提交。

### RC42 · 书房寻物册

[本地试玩](../Builds/神明的桌面-空碟-RC42.html) · [昼夜全览与寻物册](../Builds/Production/Stillwater/index.html) · [逐项核验](../Builds/Production/Stillwater/verified.json) · [复测步骤](../SourceAssets/Production/Stillwater/README.md)

**桌外细节与指针。** 两边柜面增加颜料瓶与线轴，后柜增加包裹，地板补了信件与两幅星图。V 俯瞰可推近 12 件。1280 × 720、640 × 360 轻量、390 × 740 减少动态、1720 × 660 四种视窗，分别测到 12、12、6、12 个可见起点。跳过屏外与控件覆盖的起点。[悬停](../Builds/Production/Stillwater/signs/d2709821ef/signs.json)检查第一帧隐藏、稍停出现、名称与滚轮说明、指针净空、移出收起及不改变缩放和局内输入。在橘猫上加测 M 展开与收起。[推近](../Builds/Production/Stillwater/dolly/d2709821ef/dolly.json)含 42 组桌外、4 组桌上、96 个近景转向。沿用 60° 俯角为主的测试。靠墙物件在过低视角仍可能遭遮挡。

**构图与回归。** [与 RC41 相同的 2,160 步](../Builds/Production/Stillwater/glide/d2709821ef/glide.json)下，桌板轮廓未出框，距离比为 1，轮廓最小余量 4.32%。这项测量只覆盖全览时的桌板。另存 55 张巡游画面，检查 80 个俯仰姿态。八景 210 个角度、32 个近景、1,690 个镜头采样。六条玩法路径 187 项，按住与移动输入 28 项，解压页面嵌入 4 组，Firefox 复测绕桌、八景、运粮与结局。预览按 5° 一张共 144 张昼夜图。寻物册使用另外 24 张全览与推近实机图。22 秒影片按 40 帧每秒从游戏取样，不用影片推断实际帧率。将含 174 个文件的[漫游包](../Builds/空碟书房漫游-RC42.zip)解压到全新临时目录后断网运行。[复验记录](../Builds/Production/Stillwater/unpacked.json)与制作目录一致，涵盖四种页面宽度的 60 次全览操作、48 次寻物册切换、3 段影片首帧、从入口进入游戏并把窄窗放大，实测线轴、颜料瓶与橘猫的悬停和地图避让。

**收起寻景地图。** RC41 在[夜间单独跟踪](../Builds/Production/Stillwater/stalls/934ed9b6f0/probe-profile-night.json)中，按 Esc 后约 9 毫秒出现一次 GPU 进程栅格化提交耗时 64.7 毫秒。RC42 保留折页图标，裁切按钮溢出并把按钮与图标单独合成。[RC41](../Builds/Production/Stillwater/stalls/934ed9b6f0/stalls.json) 和 [RC42](../Builds/Production/Stillwater/stalls/d2709821ef/stalls.json) 使用相同脚本和 Chrome 版本，分别启动浏览器，依次执行夜晚和白天。夜晚整段最大帧间隔由 62.5 降至 33.3 毫秒，白天 8.4 和 8.3 毫秒。白天复用了进程，不能视作独立冷启动。[另一次诊断](../Builds/Production/Stillwater/stalls/d2709821ef/probe-profile2-night.json)在对应短窗口未记录到超过 5 毫秒的跟踪事件。仅报告本机观察，仍需关注不同驱动或首次绘制时的波动。

| 独立回放，1280 × 720 | 帧间隔样本 | 帧间隔 P95 | 最大帧间隔 | 483 次移动到绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Stillwater/pulse.json) | 10,651 | 4.3 ms | 50.0 ms | 5.9 ms |
| [Radeon Graphics 轻量](../Builds/Production/Stillwater/radeon.json) | 3,580 | 16.7 ms | 45.9 ms | 17.9 ms |

绘制计时截止于浏览器回调，不含屏幕出光。单页 8,387,787 字节，8 MiB 余 821 字节。Web 包 5,819,521 字节。源码包独立重建后两者逐字节一致。四组嵌入数据一致，沿用 47 条 Tripo 与 15 条声音记录。步骤 13 的 R4a 与 S1.1 两组独立首玩仍冻结待验。Intel Iris Xe、UHD 620、键盘和扬声器、正式托管、授权和参赛资格待复核。未发布、未提交。

### RC41 · 绕着书桌走一圈

[试玩单页](../Builds/神明的桌面-空碟-RC41.html) · [22 秒无声实录](../Builds/Production/Viewfinder/film/934ed9b6f0/turn.mp4) · [前后对照](../Builds/Production/Viewfinder/index.html) · [核验结果](../Builds/Production/Viewfinder/verified.json) · [复测方法](../SourceAssets/Production/Viewfinder/README.md)

**绕桌取景。** 对照 [RC40](../Builds/Production/Viewfinder/glide/267c49283a/glide.json) 和 [RC41](../Builds/Production/Viewfinder/glide/934ed9b6f0/glide.json)，四种视窗分别使用 28°、60° 和 78° 俯角。每 2° 右键转动一次，每圈比较 180 个位置，每版共 2,160 个。对原始相机距离、桌面和下沿的投影采样。以下是每个窗口、每个俯角保持不变期间的测量。

| 项目 | RC40 | RC41 |
| --- | ---: | ---: |
| 单圈内最远与最近镜头距离的最大比值 | 1.72 | 1.00 |
| 桌面或下沿至少一个采样点出框的位置数 | 132 | 0 |
| 桌板轮廓采样点到最近画框的最小余量 | −0.99% | 4.32% |

余量按对应方向的屏幕尺寸归一。RC41 桌板包围盒最小余量为 3.65%。结论限于测试视窗和角度，不代表近景、全部家具和所有提示都在画面内。正面全览的村庄会比 RC40 小。四种视窗分别为 1280 × 720、390 × 740、1720 × 660 和 680 × 640。

**桌外拉近。** [滚轮和转向](../Builds/Production/Viewfinder/dolly/934ed9b6f0/dolly.json)实测 32 次靠近桌外物件、4 次桌内指针缩放、9 件物品各 8 个水平转向。隐在画面外或控件后的起点跳过。桌内缩放参考点误差小于 3 个 CSS 像素。近景以 60° 俯角为基准，极低机位和靠墙物件受边界及遮挡限制。复查橘猫单击、双击、减少动态和 Home。影片是游戏画布直接输出的 880 个子帧，连续转动 360°、推近、触摸、退回、拉灯，无声。影片不计入游戏包或性能测试。

**原玩法。** 常规全览 55 张，补测 80 个极限俯仰姿态。桌边八景 210 个角度、32 个近景检查和 1,690 个镜头采样，八景间的采样与 RC40 一致。六组玩法 187 项、输入 28 项、解包嵌入 4 组，Firefox 绕桌和运粮并与 Chromium 对照路线。预览页面四种宽度下 60 项检查及三段影片播放。核对 Tripo 47 条、声音 15 条、四组嵌入数据。源码包解压重建后单页和 Web 包逐字节一致。

**独立运行性能。** 单位为毫秒。移动事件至绘制使用浏览器回调，未测显示器实际出光。两轮均为本机测试。

| 模式 | 样本数 | 帧间隔 P95 | 最大值 | 483 次移动至绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Viewfinder/pulse.json) | 10,511 | 4.3 | 62.5 | 6.1 |
| [Radeon Graphics 轻量](../Builds/Production/Viewfinder/radeon.json) | 3,626 | 16.7 | 45.9 | 18.4 |

高画质有一次超过 50 毫秒。单页 8,387,596 字节，距 8 MiB 上限余 1,012 字节，Web 包 5,819,169 字节。真人仍需两组独立冻结首玩。Intel Iris Xe、UHD 620、键盘与扬声器、正式托管、授权和资格待复核。未发布或提交。

### RC40 · 书房里的小住客

[试玩单页](../Builds/神明的桌面-空碟-RC40.html) · [绕桌与实录](../Builds/Production/Parlor/index.html) · [核验结果](../Builds/Production/Parlor/verified.json) · [构建和复测](../SourceAssets/Production/Parlor/README.md)

**镜头与环境**　[常规全览](../Builds/Production/Parlor/walk/267c49283a/walk.json)留存 55 张实景。[极限俯仰](../Builds/Production/Parlor/tilt/267c49283a/tilt.json)分别在 28° 和 78° 停靠 8 个方向，覆盖 1280 × 720 昼夜、390 × 740 竖窗、640 × 360 轻量和 1720 × 660 超宽，共验证 80 个姿态。为橘猫的点击增加桌沿遮挡检查，扩大远景裁剪范围，修正偏轴镜头下的墙地投影。自动断言检查相机数值，不代替画面判断。抽看了窗角、书柜、猫窝、布兔和侧面远景。前后两个版本各有 144 帧旋转画面，核对了昼夜、模拟步、相机角度、尺寸和输入数。[预览页](../Builds/Production/Parlor/gallery.json)在四种宽度下完成 60 项检查，并验证两段实录可以播放。

**橘猫**　[全览测试](../Builds/Production/Parlor/kitten/267c49283a/kitten.json)覆盖白天、夜晚、减少动态、轻量下的悬停、点击、双击、恢复、右键转向与 Home。核验反馈像素出现和消退，镜头与剧情指令数保持一致。[中键平移和滚轮近景](../Builds/Production/Parlor/close/267c49283a/close.json)复查伸爪时的衔接。昼夜各录制 144 帧，1664 × 936，40 fps，无声。记录缩放收敛残差，小于 10⁻⁸ 桌面单位。

**流程**　[六组玩法](../Builds/Production/Parlor/QA/267c49283a/village.json)合计 187 项，[输入](../Builds/Production/Parlor/input/267c49283a/input.json)28 项。八景 [210 个角度](../Builds/Production/Parlor/sweep/267c49283a/sweep.json)均显示 8 个入口，检查 32 处近景。[镜头轨迹](../Builds/Production/Parlor/arc/267c49283a/arc.json)与 RC39 的 1,690 个采样一致。解压 Web 包后本地复查 4 种嵌入情境。Firefox 验证绕桌、运粮，并用 Chromium 对照路线。核对 47 条 Tripo 记录、15 条声音记录与 4 组嵌入数据。源码包解压重建，游戏和 Web 包逐字节一致。

**性能**　各自独立测试，单位为毫秒。移动事件至绘制按浏览器记录计算，未测显示器实际出光。单次结果不能代表目标设备。

| 本机模式 | 帧间隔样本 | 帧间隔 P95 | 最长 | 483 次移动至绘制 P95 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 高画质](../Builds/Production/Parlor/pulse.json) | 10,406 | 4.3 | 58.3 | 6.1 |
| [Radeon Graphics 轻量](../Builds/Production/Parlor/radeon.json) | 3,390 | 16.7 | 41.7 | 18.6 |

高画质有一次超过 50 毫秒的长帧。单页 8,385,787 字节，距项目 8 MiB 上限余 2,821 字节。Web 包 5,818,195 字节。正式首玩仍分别使用冻结的 R4a 与 S1.1。Intel Iris Xe、UHD 620 实机、键盘与扬声器、正式托管、权利和参赛资格均需复核。未公开发布，未提交。

### RC39 · 窗边的书房

[试玩单页](../Builds/神明的桌面-空碟-RC39.html) · [书房前后对照](../Builds/Production/Hearthside/index.html) · [核验结果](../Builds/Production/Hearthside/verified.json) · [构建和复测](../SourceAssets/Production/Hearthside/README.md)

**全览。** [五组实景](../Builds/Production/Hearthside/walk/14fe65a247/walk.json)记录 1280 × 720 的白天和夜晚、390 × 740 竖窗、640 × 360 轻量和 1720 × 660 超宽屏，共 55 张。逐步修正横向窗外留白、书柜重复和极宽视角墙角截断。[RC39](../Builds/Production/Hearthside/orbit/14fe65a247/orbit.json) 与 [RC38](../Builds/Production/Cartography/orbit/5841ca8e7a/orbit.json) 两个时段的帧尺寸、模拟步、偏航角和指令数相同。两版各 144 张画面逐张核对摘要。[预览复测](../Builds/Production/Hearthside/gallery.json)覆盖四种宽度、鼠标拖动、键盘、切换时段、原位对照及从预览进入新版游戏。

**运镜和交互。** 五种窗口中，[40 段转场](../Builds/Production/Hearthside/arc/14fe65a247/arc.json)的 1,690 个镜头采样与上版一致。[210 次旋转](../Builds/Production/Hearthside/sweep/14fe65a247/sweep.json)均能看到八枚标记。[键盘](../Builds/Production/Hearthside/keys/14fe65a247/keys.json)、[道具输入](../Builds/Production/Hearthside/input/14fe65a247/input.json)和[六条脚本路线](../Builds/Production/Hearthside/QA/14fe65a247/village.json)通过。Firefox 在解压包复测绕桌、灯罩和粮路，镜头组 33 项、粮路组 21 项。保留缺少并行着色器编译扩展的警告。没有用这些自动化记录代替真人首玩。

**单机计时。** Chrome 普通入口，各经过转灯、关灯、开图和夜游。两轮各 483 次鼠标移动，计到下一次游戏绘制完成。下表单位为毫秒，屏幕显示时延另测。

| 设备与画质 | 绘制间隔 P95 | 全程最长间隔 | 鼠标响应 P95 |
| --- | ---: | ---: | ---: |
| [RTX 5070 精细](../Builds/Production/Hearthside/pulse.json) | 4.3 | 62.5 | 6.7 |
| [AMD Radeon 轻量](../Builds/Production/Hearthside/radeon.json) | 16.7 | 41.6 | 18.1 |

**归档。** [来源表](../Builds/Production/Hearthside/lineage.json)核对 47 份 Tripo 模型、共用模型和 15 份音频。新增环境由程序绘制和建模，未增加运行时下载。单页 8,384,337 字节，距 8 MiB 上限还剩 4,271 字节。[源码复建](../Builds/Production/Hearthside/source.json)核对单页、构建记录和 Web ZIP 均相同。[书房漫游包](../Builds/空碟书房漫游-RC39.zip)解压逐文件验证。此前 RC38 的限速、整局实录和录音数据仍只代表 RC38。新版本仍需真人首玩、目标核显和扬声器实测、托管、授权及参赛资格复核。未发布、未提交。

### RC38 · 沿着金色图钉

[游戏单页](../Builds/神明的桌面-空碟-RC38.html) · [昼夜对照和计时](../Builds/Production/Cartography/index.html#compare) · [本局图册](../Builds/Production/Cartography/index.html#lanes) · [本机记录](../Builds/Production/Cartography/release.json) · [复测方法](../SourceAssets/Production/Cartography/README.md)

**比较条件。** 先在 RC37 上做 25 次样式排查，再用两版实际单页复测。每行每版新开一个 Chrome 临时配置，窗口 1280 × 720。开图后等待 620 毫秒，悬停在星象仪上，410 毫秒后按 Esc，继续观察 320 毫秒。每个会话重复一次。下表为两次各自的最长相邻绘制间隔，单位为毫秒。截图在计时结束后另拍。每格只有两个读数，受显卡缓存、执行顺序及后台负载影响。

| 设备 | 时段 | 操作 | RC37 首次 / 再次 | RC38 首次 / 再次 |
| --- | --- | --- | ---: | ---: |
| RTX 5070 精细 | 夜间 | 点击 | [50.1 / 4.3](../Builds/Production/Cartography/sequence-0430ba6857-1.json) | [12.5 / 4.3](../Builds/Production/Cartography/sequence-5841ca8e7a-1.json) |
| RTX 5070 精细 | 白天 | 点击 | [54.2 / 4.4](../Builds/Production/Cartography/sequence-0430ba6857-2.json) | [29.1 / 4.3](../Builds/Production/Cartography/sequence-5841ca8e7a-2.json) |
| RTX 5070 精细 | 夜间 | 按 M | [62.6 / 45.8](../Builds/Production/Cartography/sequence-0430ba6857-3.json) | [24.9 / 4.4](../Builds/Production/Cartography/sequence-5841ca8e7a-3.json) |
| RTX 5070 精细 | 白天 | 按 M | [54.2 / 45.9](../Builds/Production/Cartography/sequence-0430ba6857-4.json) | [25.0 / 4.5](../Builds/Production/Cartography/sequence-5841ca8e7a-4.json) |
| AMD Radeon 轻量 | 夜间 | 点击 | [50.0 / 12.7](../Builds/Production/Cartography/sequence-0430ba6857-1-amd.json) | [29.2 / 12.6](../Builds/Production/Cartography/sequence-5841ca8e7a-1-amd.json) |
| AMD Radeon 轻量 | 白天 | 点击 | [58.3 / 37.4](../Builds/Production/Cartography/sequence-0430ba6857-2-amd.json) | [20.9 / 33.4](../Builds/Production/Cartography/sequence-5841ca8e7a-2-amd.json) |
| AMD Radeon 轻量 | 夜间 | 按 M | [58.4 / 25.1](../Builds/Production/Cartography/sequence-0430ba6857-3-amd.json) | [33.3 / 12.6](../Builds/Production/Cartography/sequence-5841ca8e7a-3-amd.json) |
| AMD Radeon 轻量 | 白天 | 按 M | [45.9 / 33.4](../Builds/Production/Cartography/sequence-0430ba6857-4-amd.json) | [20.9 / 33.3](../Builds/Production/Cartography/sequence-5841ca8e7a-4-amd.json) |

**连续开合与同局操作。** 上表首次最长间隔在 RC37 为 45.9–62.6 毫秒，RC38 为 12.5–33.3 毫秒。第二次没有全部缩短。另做连续八次的夜间开图测试，悬停前的等待更长。[RTX](../Builds/Production/Cartography/pins-rtx.json)首次最长 54.1 毫秒，余下七次最高 4.9 毫秒。[AMD](../Builds/Production/Cartography/pins-amd.json)八轮最高 12.8 毫秒。首次开图仍有偶发长间隔，不能据此承诺所有机器都能稳定在同一帧率。

**转灯和寻景。** 两张显卡分别从普通入口进入，每次记录 483 个鼠标移动事件，涵盖试照、转向、关灯和夜游两处景点。[RTX 5070 精细](../Builds/Production/Cartography/pulse.json)的绘制间隔 P95 为 4.3 毫秒，移动到下一次绘制结束的 P95 为 5.8 毫秒。[AMD Radeon 轻量](../Builds/Production/Cartography/radeon.json)两项均为 16.7 毫秒。两局全程最长间隔均为 41.7 毫秒。计时截止到绘制回调完成，仍需在实机上确认显示延迟。

**镜头。** 五种窗口各八段转场，[逐步对照](../Builds/Production/Cartography/arc/5841ca8e7a/arc.json)与 RC37 的焦点、朝向、俯仰、视距和视场角，1690 个采样点最大差值 0。[普通入口三次绕桌](../Builds/Production/Cartography/rhythm.json)的最长绘制间隔依次为 29.2、8.4、12.6 毫秒，24 次选景到下一次完成绘制的最大值为 8.8 毫秒。[Edge 诊断页](../Builds/Production/Cartography/meter.json)连续约 30 秒，7190 次采样，P95 为 4.8 毫秒，最长 21.9 毫秒。Firefox 报告缺少并行着色器编译扩展。

**本机限速。** 每种条件五次首次打开和五次缓存命中。下表仅列首次打开，20 Mbit/s 加 80 毫秒往返时间以 6 秒为目标，8 Mbit/s 加 150 毫秒以 12 秒为目标。「首次操作」包括实际拿起饼干。并行工作量随脚本进度变化，不能把两个时段的不同全部归因于传输编码。平台能否启用压缩需在托管环境确认。

| 条件 | Mbit/s | 一秒内有反馈 | 就绪中位数 | 就绪达标 | 首次操作达标 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [无并行，原样](../Builds/Production/Cartography/startup.json) | 20 | 5 | 4.921 秒 | 5 | 5 |
| [无并行，原样](../Builds/Production/Cartography/startup.json) | 8 | 5 | 10.029 秒 | 5 | 5 |
| [联调中，原样](../Builds/Production/Cartography/startup-parallel.json) | 20 | 5 | 6.026 秒 | 1 | 0 |
| [联调中，原样](../Builds/Production/Cartography/startup-parallel.json) | 8 | 4 | 11.441 秒 | 3 | 3 |
| [联调中，gzip](../Builds/Production/Cartography/gzip.json) | 20 | 5 | 5.483 秒 | 5 | 4 |
| [联调中，gzip](../Builds/Production/Cartography/gzip.json) | 8 | 5 | 9.194 秒 | 5 | 5 |

**桌子的另一边。** [昼夜转台](../Builds/Production/Cartography/index.html#orbit)用游戏自己的右键旋转，每次 5°，每个角度推进三个模拟步。[取样记录](../Builds/Production/Cartography/orbit/5841ca8e7a/orbit.json)包含重复的闭环角度，实际收录 144 张不同画面，尺寸均为 1664 × 936。没有另加遮挡物或补画桌外风景。火车和村民在不同角度的时间点有差异。检查侧边请看[果酱派](../Builds/Production/Cartography/orbit/5841ca8e7a/day-18.jpg)和[颜料盘](../Builds/Production/Cartography/orbit/5841ca8e7a/night-54.jpg)，背面请看[城堡](../Builds/Production/Cartography/orbit/5841ca8e7a/day-36.jpg)。

**键盘和窄窗。** 初测 740 × 390 时，蓝鸟和城堡短名上沿分别越过窗口约 3.6 和 0.6 像素。改为选择上、下、左右及斜向空位，按短名长度预留宽度。焦点在图钉时收图，让「寻景」接住焦点，避免再次 Tab 进入浏览器地址栏而触发游戏暂停。

- [普通入口七种窗口](../Builds/Production/Cartography/keys/5841ca8e7a/keys.json)共 56 个 Tab 停靠点，逐窗按 Enter 走近、Esc 返回。旋转复测用右键拖动八次，每次依次设置八处焦点，记录标签范围，另查收图焦点。448 个位置均在屏内，六种紧凑布局的 384 次短名检查与图钉无交叠，最少留边 6 像素。
- [六组寻景](../Builds/Production/Cartography/pins/5841ca8e7a/pins.json)分别通过点击和数字键走近八处。[五种窗口](../Builds/Production/Cartography/sweep/5841ca8e7a/sweep.json)各按 10.45° 连续转动 42 次，始终可见八枚标记。测试还检查反向拖动、滚轮拉近、Esc 及返回原角度。
- [刷新恢复](../Builds/Production/Cartography/RC38-resume.json)单独复测三种窗口均保留原局、原步、库存与生计状态，继续后镜头返回。另有[并行首测](../Builds/Production/Cartography/resume-parallel.json)和[并行第二次](../Builds/Production/Cartography/resume-parallel2.json)未通过镜头阈值。固定等待 1.65 秒后打开手记并返回，1280 宽的起始视距只有 23.11，390 宽的起始视距只有 96.92，低于 24 和 100。两次刷新均回到原局原步，测试中止在检查镜头处。保留高负载时快速打断开场的风险。

**一局与剧情。** [解压后的普通页面](../Builds/Production/Cartography/live.json)由脚本按正常时钟操作。16.8 秒架笔，131.5 秒引光过桥，219 秒六个人都分到粮食，389.5 秒收到邀请，438.1 秒六个盘子到位，440.2 秒接礼，459.7 秒留在座位上，460.8 秒重开清零。包含加载、脚本等候和暂停。实际玩家的首玩时长及对祈愿的理解还要实测。混音读到 6,349 个采样窗，峰值 0.275，未读到满幅。61 次读取相隔超过采样窗，最大间隔 0.501 秒，不能排除未观测的异常。

**游戏内容。** [两种转灯手势](../Builds/Production/Cartography/beam/5841ca8e7a/cargo.json)每半秒对比一次，541 个时刻一致。六人进食后余粮 12，村灯三盏，驿站和邀约在第 7575 步达成。[Firefox](../Builds/Production/Cartography/Firefox/current.json)在解压包上完成七组共 147 项检查。资产沿用 RC37，[来源复核](../Builds/Production/Cartography/lineage.json)对应 47 份 Tripo 模型、1 份共用模型和 15 份音频。资源摘要只用来确认版本。

**实录和归档。** [有声夜游](../Builds/Production/Cartography/LanternRoute.mp4)取自游戏画布和原游戏混音，时长 55.8 秒。记录的两次较长取帧间隔都位于暂停菜单期间，最长约 0.98 秒，不能用影片的 60 fps 编码规格推断游戏帧率。两处静音边界[解码后偏差](../Builds/Production/Cartography/sync.json)分别为 19.5、10.4 毫秒。音轨独立计数核对 2854912 个采样，浏览器音频时钟未观察到跳变。[预览](../Builds/Production/Cartography/index.html)在 1440、820、390 和 320 四种宽度查看，242 项通过，验收副本解压后再次复测。

[Web 包](../Builds/DeskboundGods-RC38-Web.zip) · [源码包](../Builds/空碟源码-RC38.zip) · [验收包](../Builds/空碟验收-RC38.zip) · [归档复测](../Builds/Production/Cartography/verified.json) · [源码复建](../Builds/Production/Cartography/source.json)

**验收范围。** 本轮在独立的 RC38 上完成本机联调，步骤 13 两组真人仍待验。R4a 用三位短玩和两位整局，S1.1 另找三到五位新玩家，分别走冻结入口。Iris Xe、UHD 620、实体键鼠和扬声器、正式托管、授权及参赛资格待确认。预览含解法，不用于引导首玩。暂不发布或提交。

### RC37 · 借一束灯光

[游戏单页](../Builds/神明的桌面-空碟-RC37.html) · [光照对比](../Builds/Production/Lamplight/index.html#compare) · [实际游玩顺序](../Builds/Production/Lamplight/index.html#lanes) · [有声实录](../Builds/Production/Lamplight/LanternRoute.mp4) · [复测步骤](../SourceAssets/Production/Lamplight/README.md)

**转动灯罩。** [六组实测](../Builds/Production/Lamplight/beam/0430ba6857/turn.json)合计 109 项。包含 1280 × 720 的白天、关灯、从桌背看村庄，640 × 360 精简渲染，390 × 740 减少动态，以及 320 × 320 方窗。试照持续超过 3 秒，既未改变实际灯位，也没有新增游戏指令。确认时只写入一次 aim。取消、右键、点回原处、暂停、恢复及改变尺寸后没有遗留持物状态。拖动模式实时照明，取消时回到原来的方向。Firefox 在解压后的 Web 包另测了[试照](../Builds/Production/Lamplight/Firefox/orbit-20261229T022314530Z/draft.jpg)、取消和[确认](../Builds/Production/Lamplight/Firefox/orbit-20261229T022314530Z/placed.jpg)。

**是否改变粮路。** [两种操作的运输记录](../Builds/Production/Lamplight/beam/0430ba6857/cargo.json)从第 2200 步到 7600 步每半秒采样。第 2400 步把灯转向粮路，第 4200 步转回田地。两局各 541 个采样点。车的位置、方向阶段、车载粮食、已进食人数、库存、道路状态、村灯数量与邀约进度逐项相同。六人已进食，余粮 12 份，村灯三盏，驿站与邀约都在第 7575 步完成。这项比较在固定步内完成输入。玩家持续拖动时，途经的位置可以照到其他地方，产生的效果会保留。

**正常时间的一局。** [从解压文件到重开](../Builds/Production/Lamplight/live.json)，本机 Chrome 1280 × 720，普通入口，脚本操作，使用游戏的正常时钟。读取界面和会话检查点，不写入游戏状态。时间从打开单页前起算，包含操作和暂停。

| 记录时刻 | 游戏状态 |
| --- | --- |
| 0:16 | [铅笔两端搭稳](../Builds/Production/Lamplight/Live/02-crossings.jpg)，可推车 |
| 2:07 | [确认灯照桥头](../Builds/Production/Lamplight/Live/aim-bridge.jpg)，位置在暂停时保留 |
| 3:39 | [转回田地](../Builds/Production/Lamplight/Live/04-village.jpg)，六人吃过饭，大胡子举着灯 |
| 6:29 | [月亮信](../Builds/Production/Lamplight/Live/05-letter.jpg)，余粮 12 份 |
| 7:17 | [入席](../Builds/Production/Lamplight/Live/07-feast.jpg)，六个餐盘加一份回礼，余粮 5 份 |
| 7:19 | 玩家主动[接过蓝边小碟](../Builds/Production/Lamplight/Live/08-gift.jpg) |
| 7:39 | [灯火过桥](../Builds/Production/Lamplight/Live/09-ending.jpg)回忆结束，保留座位视角 |
| 7:40 | 重开后检查点归零，粮食、桥梁和邀请清除 |

混音压缩器后读到 6,436 个音频窗口，最高采样绝对值 0.264。窗口中没有达到满幅的值。29 次读取间隔超过采样窗，最长间隔 0.541 秒，因此无法判断未覆盖的声音。需用耳机和扬声器实听。

**连续转灯和夜景。** 两次独立测量都走本地普通入口，1280 × 720。计时从鼠标移动事件的时间戳算到下一个完成的游戏绘制回调，不包含显示器扫描。调灯期间各记录 483 次移动。下表的最长绘制间隔覆盖全程，包含灯罩、转镜、关灯、开图、切换两处景点和返回。

| 显卡和画质 | 绘制间隔 P95 | 全程最长间隔 | 调灯响应 P95 | 调灯响应最慢 |
| --- | ---: | ---: | ---: | ---: |
| [RTX 5070 精细](../Builds/Production/Lamplight/pulse.json) | 4.3 ms | 83.3 ms | 6.1 ms | 23.6 ms |
| [AMD Radeon 轻量](../Builds/Production/Lamplight/radeon.json) | 16.7 ms | 54.2 ms | 19.5 ms | 24.4 ms |
| [AMD 轻量，同机另有测试](../Builds/Production/Lamplight/radeon-load.json) | 16.7 ms | 275 ms | 21.1 ms | 76.4 ms |

另做八次连续开图、指向星象仪和收起的复测。[RTX](../Builds/Production/Lamplight/pins-rtx.json) 首次最长 112.5 ms，其余七次最长 4.7 ms。[AMD](../Builds/Production/Lamplight/pins-amd.json) 首次最长 54.1 ms，其余七次最长 25 ms。两次首次打开的绘制回调自身分别最长 6.4 和 2.7 ms。首次打开及悬停仍存在不稳定间隔。正式托管、目标核显和真实显示器需另测。

**开场与传输。** [原样](../Builds/Production/Lamplight/startup.json)和 [gzip](../Builds/Production/Lamplight/gzip.json)各两种限速，每种五次冷启动、五次缓存命中。使用本机 HTTP 回环和 Chrome 限速，部分时段同机有其他浏览器任务。冷启动首屏最慢 0.972 秒。20 Mbit/s 加 80 ms 往返和 8 Mbit/s 加 150 ms 往返下，原样可操作中位数分别为 5.512 和 10.542 秒，gzip 分别为 4.882 和 7.596 秒。原样 20 Mbit/s 第二次从导航到首次实际拖饼干为 6.004 秒，超出 6 秒目标 4 毫秒，其余 19 次冷启动均在相应档位的 6 秒或 12 秒内。gzip 取决于服务器配置。

**首次打开地图的排查。** 使用临时配置，每次在同一局内开图两次。各项最长绘制间隔单位为毫秒。下表中的临时变体只用于排查。

| 条件 | 首次 | 再次 |
| --- | ---: | ---: |
| [独显，原页面](../Builds/Production/Lamplight/test-survey-native.json) | 62.6 | 4.3 |
| [去掉按钮滤镜和过渡](../Builds/Production/Lamplight/test-survey-flat.json) | 87.5 | 4.4 |
| [去掉标签动画](../Builds/Production/Lamplight/test-survey-still.json) | 70.9 | 4.3 |
| [同时去掉前两者](../Builds/Production/Lamplight/test-survey-simple.json) | 66.7 | 4.4 |
| [简化阴影和填充](../Builds/Production/Lamplight/test-survey-paint.json) | 83.3 | 4.4 |
| [封面预绘副本](../Builds/Production/Lamplight/test-survey-warm.json) | 83.3 | 4.4 |
| [AMD 轻量，预绘副本](../Builds/Production/Lamplight/test-survey-warm-amd.json) | 33.3 | 16.7 |

原页面的浏览器跟踪中出现单次约 59 ms 的 GPU 光栅化任务，与第一次较长的间隔重合。每种条件只做了一组，没有据此判定原因或将预绘改动并入游戏。

**镜头与输入。** [本版](../Builds/Production/Lamplight/arc/0430ba6857/arc.json)与 [RC36](../Builds/Production/Lamplight/arc/028d184d3f/arc.json)采用同样的五种窗口、八段切换，检查焦点、俯仰、偏航、视距与视场角。[Chrome 三次完整游览](../Builds/Production/Lamplight/rhythm.json)均用普通入口，三局绘制间隔的 P95 都为 4.3 ms，最长依次为 137.5、8.4 和 8.7 ms。24 次选景事件到首次绘制回调结束的最大值为 14.4 ms。另在 [Edge 独立性能页](../Builds/Production/Lamplight/meter.json)连续测了 30 秒，7,183 次采样，P95 为 4.9 ms，最长 23.9 ms。[Firefox](../Builds/Production/Lamplight/Firefox/current.json)通过七组检查，包含农耕、粮路和混合路线，保留缺少并行着色器编译扩展的警告。

**实录。** [借一束灯光](../Builds/Production/Lamplight/LanternRoute.json)从游戏普通入口录制，1280 × 720，55.85 秒，声音来自游戏内混音。暂停画面有两段静止间隔。夜景第一次开图和第一次悬停附近，录像采样间隔分别为 112、100 ms。采集时钟出现两对 128 帧回跳与恢复，独立标记核对了 2,854,912 个采样帧，未发现标记错误或重复的非静音块。[解码复核](../Builds/Production/Lamplight/sync.json)的 2,620 个 AAC 包连续，暂停及恢复的偏差分别是 +15.5 和 +4.8 ms。另有两段手动时间步长采样的无声近景，分别为[车站](../Builds/Production/Lamplight/Arrival.mp4)和[过桥](../Builds/Production/Lamplight/Freight.mp4)。

**交付范围。** [来源核查](../Builds/Production/Lamplight/lineage.json)对照 47 个 Tripo 模型、原有共用模型 offcuts.glb、15 段声音和 Three.js 许可文本。游戏单页 8,384,328 字节，Web 包 5,813,232 字节。保留两组独立首玩待验。正式托管、目标设备 Iris Xe 和 UHD 620、实体键鼠和耳机外放仍需复核。赛期资格和外发授权未确认，没有发布或提交。

**归档复核。** [本地汇总](../Builds/Production/Lamplight/release.json)中 1,956 项，另有水位观察 18 项、Firefox 147 项、离线展示页 178 项。两版镜头在 40 段移动中的 1,690 个采样点逐项相同。[源码包](../Builds/Production/Lamplight/source.json)在临时目录重建了游戏、Web 包和独立性能页并核对摘要。[验收包](../Builds/Production/Lamplight/verified.json)解压后复核全部文件，重跑展示页检查。

### RC36 · 桌边寻景

[游戏单页](../Builds/神明的桌面-空碟-RC36.html) · [有声实录](../Builds/Production/Prelude/EightPlaces.mp4) · [昼夜地图](../Builds/Production/Prelude/index.html#around) · [标记开关对照](../Builds/Production/Prelude/index.html#compare) · [复测方法](../SourceAssets/Production/Prelude/README.md)

**寻景与输入。** [六组窗口与画质](../Builds/Production/Prelude/pins/028d184d3f/pins.json)共 235 项。八个地点均走过鼠标点选、数字选择、换景中改选、返回先前朝向和 Home 回村。操作记录没有额外的模拟指令。初测时右键从地标起拖会停住，320 × 320 窗口还出现了寻景和祈愿重叠。现在由原镜头控制器处理右键、中键和滚轮，窄窗口俯瞰时将倾听按钮移到下方。[实测五种窗口](../Builds/Production/Prelude/sweep/028d184d3f/sweep.json)各连续右拖 42 次，每次旋转 10.45° 后仍能看到全部八个标记，继续从小站地标上右拖、滚轮拉近也能响应。起始和转桌后的两个构图另做点击区域与重叠检查。Firefox 从[桌背](../Builds/Production/Prelude/Firefox/orbit-20261229T014846975Z/map.jpg)选中小站，回到原角度后收起标记。保留其缺少并行着色器编译扩展的警告。

**运镜。** [本版](../Builds/Production/Prelude/arc/028d184d3f/arc.json)与[对照](../Builds/Production/Prelude/arc/576e4aecf4/arc.json)各采样五种窗口、八段切换。1,690 个采样点的焦点、视距、偏航、俯仰与视场角逐点相同。数字快捷键与按顺序换景共用同一套目标位置。

**从开场到拿起饼干。** 本机 Chrome 新建配置，每种条件各五次冷启动、五次缓存命中。真实游戏单页，HTTP 回环服务由浏览器模拟网速。对照沿用 [RC35 原样](../Builds/Production/FirstBell/startup.json)与 [RC35 压缩](../Builds/Production/FirstBell/gzip.json)的已有样本。首屏计时按首次内容绘制，冷启动从导航开始算到可以操作。拖动计时从同一导航开始算到选择全桌并首次拖动饼干出画。

| 下行与往返 | 传输 | RC35 首屏中位数 | RC36 首屏中位数 | RC36 首屏最慢 | RC36 可操作中位数 | RC36 首次拖动最慢 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 20 Mbit/s，80 ms | [原样](../Builds/Production/Prelude/startup.json) | 1.036 秒 | 0.424 秒 | 0.544 秒 | 4.758 秒 | 4.936 秒 |
| 8 Mbit/s，150 ms | 原样 | 1.076 秒 | 0.584 秒 | 0.644 秒 | 9.868 秒 | 10.083 秒 |
| 20 Mbit/s，80 ms | [gzip](../Builds/Production/Prelude/gzip.json) | 0.960 秒 | 0.528 秒 | 0.628 秒 | 3.879 秒 | 4.121 秒 |
| 8 Mbit/s，150 ms | gzip | 1.084 秒 | 0.560 秒 | 0.600 秒 | 7.147 秒 | 7.331 秒 |

二十次冷启动均在一秒内出现内容，可操作和首次拖动也均在对应的 6 秒或 12 秒目标内。缓存命中时可操作最慢 1.211 秒。gzip 依赖实际服务器支持。另测[加载与恢复](../Builds/Production/Prelude/temper/028d184d3f/temper.json)十三种情况共 122 项。

**连续操作。** [Chrome 普通游戏页](../Builds/Production/Prelude/rhythm.json)关闭录制，1280 × 720，按顺序、倒序和交错顺序各走完八景。三轮合计 26,679 个绘制间隔，每轮 P95 均为 4.3 毫秒，最慢值分别为 50、8.4、8.4 毫秒。第一轮 50 毫秒发生在第 0.71 秒，首次开图在第 4.38 秒。测量输入分发到下一次绘制回调完成，48 次切换标记最慢 6.3 毫秒，24 次点击地点最慢 9.7 毫秒，24 次返回最慢 5.3 毫秒。三轮均未复现录像中开图附近的长间隔。无法据此推断录像间隔的原因，或估计显示器的实际呈现时间。[Edge 独立性能页](../Builds/Production/Prelude/meter.json)另测 30 秒共 7,191 个样本，P95 为 4.5 毫秒，最长 16.2 毫秒。以上仅为本机结果。

**实录。** [桌边八景](../Builds/Production/Prelude/EightPlaces.json)走普通入口，使用游戏内混音。视频 1280 × 720，时长约 67.8 秒，H.264 与 AAC，十个定位点。暂停画面存在两段长采样间隔，第一次展开地图附近另有一次 96 毫秒间隔。录制时钟有一次 128 帧回跳并恢复。独立计数核对 3,428,352 个采样帧，未发现计数错误或重复的非静音块。[解码复核](../Builds/Production/Prelude/sync.json)中 3,179 个 AAC 包连续，暂停与恢复的静音位置偏差为 +14.8 和 +3.8 毫秒。另有内置时钟记录的[车站问候](../Builds/Production/Prelude/Arrival.mp4)与[粮车往返](../Builds/Production/Prelude/Freight.mp4)，两段均无声。

**素材与构建。** 单页 8,386,377 字节，距 8 MiB 尚余 2,231 字节。Web 包 5,813,547 字节。对[实际 Web 包](../Builds/Production/Prelude/lineage.json)重新解码，47 个 Tripo 模型均有对应运行文件及原始生成记录，另有旧版共用的 offcuts.glb。15 段声音与制作记录一致，Three.js 许可文本随包附带。以上只核对本地文件及来源对应关系。外发授权仍需确认。

**本地复核。** [汇总](../Builds/Production/Prelude/release.json)中 20 组共 1,847 项，另测水位观察 18 项、Firefox 144 项和展示页 138 项。[源码包](../Builds/Production/Prelude/source.json)解压后复建，游戏单页和 Web 包与候选文件逐字节一致。[验收包](../Builds/Production/Prelude/verified.json)解压复测通过。保留 R4a 和 S1.1 两组独立真人首玩，目标核显、实体键鼠与耳机外放、正式托管、对外授权与赛期资格待验。没有发布或提交。

### RC35 · 星光小站

[游戏单页](../Builds/神明的桌面-空碟-RC35.html) · [小站实景](../Builds/Production/FirstBell/Arrival.mp4) · [八景昼夜地图](../Builds/Production/FirstBell/index.html#around) · [两版对照](../Builds/Production/FirstBell/index.html#compare) · [测试脚本说明](../SourceAssets/Production/FirstBell/README.md)

**桌沿和运镜。** [八处实景](../Builds/Production/FirstBell/tour/576e4aecf4/tour.json)在白天、夜间、精简画质和减少动态竖窗中检查了 269 项。[镜头轨迹](../Builds/Production/FirstBell/arc/576e4aecf4/arc.json)覆盖五种窗口，最小为 320 × 320。每种窗口各走八段，新增邮筒至车站、车站至星象仪，共十段未观察到焦点折返。其余三十段与[旧版](../Builds/Production/FirstBell/arc/47302679fd/arc.json)逐项对照，1,260 个采样点的焦点、偏航、俯仰、视距和视场角相同。独立核对走近和重看时未写入村庄指令。[车站片段](../Builds/Production/FirstBell/Arrival.json)为内置时钟连续 348 步的画布记录，1,044 帧，17.4 秒，无声。编码帧率不能代表设备帧率。

**载入和恢复。** [两版故障注入](../Builds/Production/FirstBell/temper/47302679fd/temper.json)使用同一脚本。旧版在主脚本被截断后无法就地重试，声音块被截断时仍可能进入。[本版](../Builds/Production/FirstBell/temper/576e4aecf4/temper.json)十三组 122 项，覆盖打开完整页面、局部截断、等长损坏、WebGL 2 初始化失败、接收暂停和重试。等待恢复时接续同一次请求，主动重试时只新增一次请求。所有场景恢复后均从封面进入并完成首次拿取、取消。最前面的保护脚本本身必须已经送达并可运行。数据长度和滚动校验用于识别传输损坏，不提供来源认证。

**本机网络模拟。** [原样 HTTP](../Builds/Production/FirstBell/startup.json)与 [gzip](../Builds/Production/FirstBell/gzip.json)分别测量两个速度下的五次冷启动和五次缓存命中，共四十次。Chrome 1280 × 720，从导航开始算起，操作为点进全桌并首次拖动饼干。下面均为冷启动。首屏反馈用首次内容绘制计时。

| 下行与往返时间 | 传输方式 | 1 秒内出现内容 | 可操作中位数 | 首次拖动出画最慢 | 可操作和首次拖动均达标 |
| --- | --- | ---: | ---: | ---: | ---: |
| 20 Mbit/s，80 ms | 原样 | 1/5 | 4.812 秒 | 5.018 秒 | 5/5 |
| 8 Mbit/s，150 ms | 原样 | 0/5 | 9.879 秒 | 10.062 秒 | 5/5 |
| 20 Mbit/s，80 ms | gzip | 4/5 | 4.070 秒 | 4.301 秒 | 5/5 |
| 8 Mbit/s，150 ms | gzip | 0/5 | 7.191 秒 | 7.372 秒 | 5/5 |

两种速度的操作目标分别是 6 秒和 12 秒。缓存命中后最慢 1.208 秒可操作。**首屏 1 秒的目标尚未稳定达到**，首次内容绘制最慢 1.096 秒。gzip 由测试服务响应，实际托管支持情况待查。两个传输方案使用同一份解压后 HTML。

**整局复测。** [本地记录](../Builds/Production/FirstBell/release.json)汇总十八组 1,547 项，另有水位观测 18 项、[Firefox 七组](../Builds/Production/FirstBell/Firefox/current.json) 141 项。三条路线与 Chrome 交叉核对。Firefox 报告缺少并行着色器编译扩展，保留警告。核对搭桥时的 47 个状态，六人分餐和操作结果沿用上版。[Edge 单独诊断](../Builds/Production/FirstBell/meter.json)首个 30 秒段精细画质 7,190 个样本，回调间隔中位数 4.2 毫秒，P95 为 4.6 毫秒，最长 24.6 毫秒。此数据仅描述本机。

**实录和文件。** [搭桥有声实录](../Builds/Production/FirstBell/Starbridge.json)的录音时钟有一次 128 帧回跳并恢复。独立计数检查 1,613,824 个采样帧，计数错误与重复非静音块均为零。[解码核对](../Builds/Production/FirstBell/sync.json)记录 1,406 个连续 AAC 包，暂停和恢复偏差为 +18.5 和 +14.3 毫秒。单页 8,387,523 字节，距 8 MiB 尚余 1,085 字节。Web ZIP 为 5,815,910 字节，现有模型和声音四段数据逐块一致。[源码复建](../Builds/Production/FirstBell/source.json)核对单页、Web 包及独立诊断页。[验收包](../Builds/Production/FirstBell/verified.json)共 726 个文件，解压后对[本地展示页](../Builds/Production/FirstBell/gallery.json)再次执行 136 项检查。

**发布边界。** 上述结果仅限本机。步骤 13 的 R4a、S1.1 真人首玩仍分别待验。集显、实体键鼠、扬声器、正式托管、权利和赛期资格仍有待确认。未上传、发布或提交。

### RC34 · 星星铺成的桥

[游戏单页](../Builds/神明的桌面-空碟-RC34.html) · [搭桥实录](../Builds/Production/Graphite/Starbridge.mp4) · [粮车近景](../Builds/Production/Graphite/Freight.mp4) · [八组交互对照](../Builds/Production/Graphite/index.html#compare) · [七景昼夜地图](../Builds/Production/Graphite/index.html#around) · [本机汇总](../Builds/Production/Graphite/release.json) · [复测方法](../SourceAssets/Production/Graphite/README.md)

**承重与取放。** [RC33 对照](../Builds/Production/Graphite/crossing/f9e34c130a/crossing.json) 和 [RC34](../Builds/Production/Graphite/crossing/47302679fd/crossing.json) 分别通过 53 项，逐版保留 37 张截图。在正常横窗、低画质小窗、竖窗减少动态下检查点取、朝两侧失衡、取消与转向。两次失衡分别向水里落下，能重新选取，取消后留在同一地点。实机滚轮转向后，两岸各有足够的可用直段。空车去，满载六份回来，同行村民全部吃到。核对 47 个操作时刻，笔的位置和角度、支撑、通行、粮车位置与食物计数均与前版相同。

**涨水与泡沫。** 第一轮反向入水近景中泡沫偏离笔身约 0.24 H。改用实时水位，在[独立观测副本](../Builds/Production/Graphite/tide.json)里测量水位与涂层的交线。测试通过实际拖动和空格倒水。笔尖入水、笔尾入水、减少动态三组共 18 项，每组追踪 124 个时刻，包含泡沫仍可见的 20 个不同水位。局部高度和水位误差各低于 0.0001 H。全淹后隐藏泡沫，断桥不通车，减少动态时无飞溅。只读观测脚本不进入游戏。

**镜头和整局。** [五种窗口](../Builds/Production/Graphite/arc/47302679fd/arc.json) 从 1280 × 720 到 320 × 320，与[前版](../Builds/Production/Graphite/arc/f9e34c130a/arc.json)做了 35 段取景对照。20 Hz 共 1,500 个采样点，焦点三轴、视距、偏航、俯仰和视场角一致。本机 Chrome 17 组 1,376 项，不含旧版与独立观测。涵盖桌边七景、六名角色、首餐、桥面、水流、救援、夜宴、手记、嵌入及中断恢复。[Firefox](../Builds/Production/Graphite/Firefox/current.json) 实际解压 Web 包，7 组 140 项，三个夜宴路线与 Chrome 事件一致。浏览器仍提示不支持 KHR_parallel_shader_compile。

**性能与影片。** [Edge 独立诊断](../Builds/Production/Graphite/meter.json) 在 1280 × 720 精细画质首个 30 秒窗口采样 7,192 次，间隔中位数 4.2 毫秒，P95 为 4.5 毫秒，最长 15 毫秒。仅描述本机回调间隔。[普通入口有声实录](../Builds/Production/Graphite/Starbridge.json) 长 29.93 秒，画面取自正常操作。录制时音频时钟未见跳变。独立计数核验 1,613,824 个采样帧，无计数错误或重复非静音块。[解码复核](../Builds/Production/Graphite/sync.json) 的 1,405 个 AAC 包连续，暂停和恢复偏差为 +15.5 和 +1.6 毫秒。[无声粮车片段](../Builds/Production/Graphite/Freight.json) 用游戏内置时钟逐步渲染，去掉装粮等待。1664 × 936、936 帧、15.6 秒。车辆在两侧入口内各留出 0.2 H 的区间里，去程记录 102 步、回程 122 步。

**构建与边界。** 游戏单页 8,382,192 字节，Web 包 5,811,917 字节。4,309 处中文转义改用 UTF-8 原字，逆向检查一致。与 RC33 核对三组模型数据及一组声音数据，共 6,850,096 字节，逐块摘要相同。[源码复建](../Builds/Production/Graphite/source.json) 核对 HTML、Web ZIP、独立诊断页和继承的测试脚本。[验收包解压](../Builds/Production/Graphite/verified.json) 后重开[图册](../Builds/Production/Graphite/gallery.json)复测 125 项。两组真人仍按 R4a、S1.1 各自的冻结版本独立招募。集显、实体输入输出、正式托管、授权和赛期资格待验。未发布或提交。

### RC33 · 饼干盒与第一餐

[游戏单页](../Builds/神明的桌面-空碟-RC33.html) · [第一餐实录](../Builds/Production/Shortbread/Biscuit.mp4) · [交互对照](../Builds/Production/Shortbread/index.html#compare) · [桌边昼夜地图](../Builds/Production/Shortbread/index.html#around) · [本机汇总](../Builds/Production/Shortbread/release.json) · [复测方法](../SourceAssets/Production/Shortbread/README.md)

**取放与分食。** [RC32](../Builds/Production/Shortbread/slice/a2e5af4d3d/slice.json) 和 [RC33](../Builds/Production/Shortbread/slice/f9e34c130a/slice.json) 分别跑 29 项，各留 20 张图，涵盖 1280 × 720、640 × 360 精简画质与 390 × 740 减少动态。核对实际游戏页的模拟步、相机、饼干份数、投喂和分食。图册用六个相同视角比对盒边、拿取、收回、跨过屋顶和放到碟里。另有[地面复取 9 项](../Builds/Production/Shortbread/reuse/f9e34c130a/reuse.json)。先放到远处，拿起又取消，原位置及编号不变。拖回小碟，全程只取一份、投喂一次、六人进食。未修改原来的落点、数量和剧情条件。

**桌边和镜头。** [昼夜等四组视图](../Builds/Production/Shortbread/tour/f9e34c130a/tour.json) 共 245 项。[五种窗口的七景轨迹](../Builds/Production/Shortbread/arc/f9e34c130a/arc.json) 再测 270 项。对照脚本初次仍按 RC31 旧曲线判断 RC32，已改为两版都按七景曲线跑全部窗口。[基线](../Builds/Production/Shortbread/arc/a2e5af4d3d/arc.json) 与候选版各按 20 Hz 比较 35 次切换、1,500 组取样，焦点三轴、远近、偏航、俯仰与视场角均一致。观感舒适度仍待真人确认。

**整局与性能。** Chrome 16 组 1,323 项，旧版对照另计。[Firefox](../Builds/Production/Shortbread/Firefox/current.json) 解压 Web 包后跑 7 组 140 项。三条夜宴路线的事件与 Chrome 一致。保留不支持 KHR_parallel_shader_compile 的浏览器警告。[Edge 独立诊断页](../Builds/Production/Shortbread/meter.json) 在 1280 × 720 精细画质首个 30 秒窗口采样 7,188 次，间隔中位数 4.2 毫秒，P95 为 4.6 毫秒，最长 19.3 毫秒。数据仅描述本机回调间隔。

**影片。** [普通入口实录](../Builds/Production/Shortbread/Biscuit.json) 长 30.25 秒。浏览器采集 1,452 帧，按 60 fps 编码。两次超过 60 毫秒的采样间隔均在暂停菜单中。浏览器音频时钟两次回跳 128 个采样后恢复，原始记录已保留。独立标记核对 1,630,208 个采样帧，计数错误和重复非静音块均为零。[解码复核](../Builds/Production/Shortbread/sync.json) 显示 1,420 个 AAC 包连续，暂停与恢复的偏差为 +7.3 和 +15.0 毫秒。

**交付边界。** 单页 8,382,741 字节，距 8 MiB 仅余 5,867 字节。Web 包 5,808,489 字节。[源码复建](../Builds/Production/Shortbread/source.json) 已核对 HTML、Web ZIP、独立诊断页和测试脚本。[验收包解压](../Builds/Production/Shortbread/verified.json) 后复跑[离线图册 114 项](../Builds/Production/Shortbread/gallery.json)。R4a、S1.1 仍用不同人群和各自冻结入口。真人、目标集显、实体输入输出设备、平台托管、授权与赛期资格仍待验。未发布或提交。

### RC32 · 桌边七景与换景轨迹

[游戏单页](../Builds/神明的桌面-空碟-RC32.html) · [昼夜地图](../Builds/Production/Spindle/index.html#around) · [镜头对照](../Builds/Production/Spindle/index.html#compare) · [实录](../Builds/Production/Spindle/Seven.mp4) · [本机汇总](../Builds/Production/Spindle/release.json) · [复测方法](../SourceAssets/Production/Spindle/README.md)

**构图与移动。** [四种视图的七景检查](../Builds/Production/Spindle/tour/a2e5af4d3d/tour.json) 共 245 项。覆盖白天、关灯、精简渲染与减少动态。补入绣绷、星象仪和后排立体书，原有四景均可单独重看。首次测试在 480 × 320 复现景名遮住气球顶部，已让标题与暂停并排，求助移到左下。再测 [1280 × 720、640 × 360、390 × 740、480 × 320 和 320 × 320](../Builds/Production/Spindle/arc/a2e5af4d3d/arc.json)，共 270 项。包含邻站切换、关键部位避开标题、直接点物件、连续换向、刷新和返回。

**换景对照。** 测试时发现只推进模拟时钟，屏幕截图期间浏览器的绘制回调仍会额外推进镜头。正式对照在按方向键之前暂存下一次回调，游戏自带手动步进每次推进 50 毫秒并绘制一次。每轮检查步数、待处理回调和第一段完整偏航轨迹。完成后恢复实时回调。1280 × 720 从书顶到调色盘，按相同步长核对[原版](../Builds/Production/Spindle/arc/c97b25d045/arc.json)与新版。两次转向均为 51°，桌面焦点路径从 25.836 减为 12.703 个场景单位，采样中相机与焦点的最大距离从 88.928 降至 15.454。没有测量真人舒适度。

**普通入口和设备。** [无录屏三次检查](../Builds/Production/Spindle/pulse.json) 使用独立 Chrome 进程，实时时钟，1280 × 720。第一轮走完七景，后两轮走前两站。第一次点「看看桌边」后到下一次切换前的最长动画回调间隔分别为 21.7、24.6、23.7 毫秒。全程最长 25.8 毫秒。[Edge 独立诊断页](../Builds/Production/Spindle/meter.json) 首个 30 秒窗口 7,190 次采样，中位数 4.2 毫秒，P95 为 4.6 毫秒，最大 22.1 毫秒。这些本机结果不代表其他硬件或显示延迟。

**完整流程。** Chrome 合计 1,285 项，除七景与轨迹外，含长按 35、输入 28、显示缩放 12、镜头 89、恢复 12、嵌入 48、村庄 187、小史 73、首餐 69、跟拍 20、手记 107、倾杯 90。[Firefox 162.0.2](../Builds/Production/Spindle/Firefox/current.json) 从解压入口完成 7 组 140 项，保留 60 张截图，含七处特写和桌背。三条夜宴路线与 Chrome 的有序输入及事件相符。缺少 KHR_parallel_shader_compile 扩展的提示仍在。

**影片与交付。** [普通入口实录](../Builds/Production/Spindle/Seven.json) 长 46.52 秒。浏览器输出 2,265 张采样画面，按 60 fps 编码。暂停菜单静止期间有持续约 975 毫秒的采样间隔，刚进入第一站时有一次约 104 毫秒的间隔。无录屏测试未复现该停顿。独立计数 2,408,448 个采样帧，时钟无跳变，未检出重复非静音块。[解码复核](../Builds/Production/Spindle/sync.json) 的音频包连续，暂停与恢复相差 +2.9 和 +8.4 毫秒。单页 8,370,180 字节，Web 包 5,802,892 字节。[源码复建](../Builds/Production/Spindle/source.json) 核对单页、Web ZIP 和独立诊断页。[验收包解压核验](../Builds/Production/Spindle/verified.json) 后复跑[离线页 114 项检查](../Builds/Production/Spindle/gallery.json)。R4a、S1.1 真人、集显和实体输入输出设备、平台托管、授权及赛期核查保留待验。未上传或提交。

### RC31 · 长按、取景与工作中的回应

[普通入口](../Builds/神明的桌面-空碟-RC31.html) · [六人实录](../Builds/Production/Cradle/Hello.mp4) · [同刻对照](../Builds/Production/Cradle/index.html#compare) · [复测方法](../SourceAssets/Production/Cradle/README.md)

**首次长按时的停顿。** 在本机 1280 × 720 的 Chrome 普通入口交替启动 6 个新进程，暂停后从黄帽子头像进入近景。关闭录屏，单独记录按下至放手后约半秒的动画回调。RC30 三段最长间隔为 201.1、200.0、203.6 毫秒，均在按下后约 100 毫秒开始。RC31 把进度环换成两道金弧，并调整了遮挡采样间隔。三段最长间隔为 17.4、16.5、16.9 毫秒，均无超过 50 毫秒的回调间隔。P95 从原来的 4.6 毫秒变为 4.7–4.8 毫秒。本轮收益集中在首次显示，长按判定仍需 400 毫秒。RC31 从按下到设置提起标记实测 411.3–412.6 毫秒。[六次数据](../Builds/Production/Cradle/latency.json) 反映浏览器回调和事件，不能外推至实际显示延迟或其他显卡。

**人物与镜头。** [六人提放](../Builds/Production/Cradle/c97b25d045/hands.json) 35 项、[输入边界](../Builds/Production/Cradle/input/c97b25d045/input.json) 28 项、[进度指示](../Builds/Production/Cradle/scale/c97b25d045/scale.json) 12 项。分开测试 399 与 400 毫秒、移动 5 与 6 像素、长距离拖动、侧后方取景、走动跟拍、窗口变更与减少动态。装车、端碟、遇险、首餐时不再误报已提起。和 RC30 对照，运送一次、六份食物、玩家救援记录一致。

**完整流程。** [本机汇总](../Builds/Production/Cradle/release.json) 中 Chrome 共 939 项，含上述 75 项，以及镜头 89、暂停恢复 12、嵌入 48、村庄 187、小史 73、首餐 69、跟拍 20、人物手记 107、倒水 90 和[桌边散步](../Builds/Production/Cradle/index.html#around) 169 项。[Firefox 162.0.2](../Builds/Production/Cradle/Firefox/current.json) 从解压入口走完 7 组 135 项，保留 55 张截图，含长按和放手。种田、商路和混合三条路线与 Chrome 核对输入及事件顺序。缺少 KHR_parallel_shader_compile 扩展的警告保留。[Edge 独立性能页](../Builds/Production/Cradle/meter.json) 首个 30 秒窗口共 7,191 次采样，回调间隔中位数 4.2 毫秒，P95 为 4.5 毫秒，最大 20 毫秒。此项只反映本机浏览器。

**实录与音画。** 37.15 秒实录由普通入口实时操作录得，按 60 帧编码。原始音轨提前 3.179 秒起录，已从原始信号裁去开头 152,592 个采样帧，保留视频流。仅在实录中调高 13.8 dB，解码真峰值 −2.8 dBTP。[复核](../Builds/Production/Cradle/sync.json) 中 1,743 个 AAC 包连续，暂停和恢复静音边界与操作分别相差 +10.9 和 −19.1 毫秒。[原始录制报告](../Builds/Production/Cradle/Hello.json) 的浏览器时钟单调性检查未通过，出现两对 128 帧的回跳与补跳。独立记录的 1,957,888 个采样帧计数连续，首尾对齐，无重复非静音块。仍需实机听测。

**本地交付。** 游戏单页 8,354,853 字节，Web 包 5,796,323 字节。[源码归档](../Builds/Production/Cradle/source.json) 含 571 个文件，解压复建单页、Web 包及性能页均逐字节相符。[验收归档](../Builds/Production/Cradle/verified.json) 共 382 个文件，解压并校验摘要后重新离线打开，在 320、390、820、1440 四档宽度复测图册、影片、对照滑块与入口。[本地页面检查](../Builds/Production/Cradle/gallery.json) 共 109 项。以上均为自动化与本机核对，R4a、S1.1 两组真人首玩、指定显卡、实体键鼠及扬声器、平台托管、权利和赛期资格仍待验。暂不发布或提交。

### RC30 · 夜宴木雕、回看与窄窗恢复

[本地普通入口](../Builds/神明的桌面-空碟-RC30.html) · [桌边昼夜](../Builds/Production/Carving/index.html#around) · [对照实录](../Builds/Production/Carving/index.html) · [回归汇总](../Builds/Production/Carving/release.json) · [解压核验](../Builds/Production/Carving/verified.json) · [复测步骤](../SourceAssets/Production/Carving/README.md)

- **手和桌面的取景。** 5 组镜头检查共 89 项。反向起点 −176° 到伸手镜头，旧版转 192°，新版走 177°。390 × 740 窗口在第 97 步的木雕水平投影，旧版 −70.50 至 462.65，新版 44.37 至 346.04。种田、商路、混合和减少动态 4 组与 RC29 核对结束状态摘要。另测中断和回看。检查一次收礼、一次结束、原有六碟及第七份一致。
- **暂停后刷新。** Chrome 普通入口复现 RC29 在 390 × 740 从小史回到纸景途中暂停、刷新后回标题。原来镜头起点超过 100 即被拒收。RC30 对起点采用与主画面相同的有效距离范围。在同一标签页 320、390 和 1280 三档宽度核对暂停步、会话、村民状态与库存，继续后时间正常推进。[旧版复现](../Builds/Production/Carving/RC29-resume.json) · [新版记录](../Builds/Production/Carving/RC30-resume.json)
- **流程与浏览器。** Chrome 中村庄 187 项、嵌入环境 48 项、村史 73 项、首餐 69 项、跟拍 20 项、人物手记 107 项、倒水 90 项、桌边 169 项。Firefox 162.0.2 在解压入口完成 7 组 133 项，保留 53 张画面。三条夜宴路线对照 Chrome 的有序输入、事件和晚餐。提示缺少 KHR_parallel_shader_compile 扩展，未出现脚本错误。[Firefox 记录](../Builds/Production/Carving/Firefox/current.json)
- **实录和图册。** 两段约 38 秒的 1280 × 720 有声实录，在测试存档恢复后按游戏时钟记录。分别校验音画时长、音频计数和重看后的食物标识。图册在 320、390、820、1440 宽度检查桌边昼夜、同刻对照、跳转播放及普通入口。原目录与验收包解压处各过 96 项。录像编码频率不能代替游戏帧率，录音取自设备前的混音。
- **独立性能页。** [RC30 设备复测](../Builds/空碟性能复测-RC30.html) 与正式版本分离。Edge 无头窗口 1280 × 720 的 30 秒段有 7,193 次提交间隔，P95 为 4.5 毫秒，最大 18.9 毫秒，另测 F8、导出、窗口切换和三种返回操作。[本机记录](../Builds/Production/Carving/meter.json) 仅描述这一次浏览器提交，不能替代目标机、显示器和真实输入设备测量。
- **交付。** 入口 8,254,112 字节，Web ZIP 5,728,183 字节，仅含 index.html 和 licenses/three.txt。使用项目已安装依赖从解压源码重建，入口和 Web ZIP 逐字节一致。验收包 361 项，通过校验与解压后复测。仍需 R4a 和 S1.1 分组真人、Iris Xe 与 UHD 620、外放听感、实际平台、授权和赛期核验。维持本地候选，未发布或提交。预告和送信概念继续留在 RC29。

### 步骤 19 · RC29 本地展示材料

[离线入口](../Marketing/RC29/preview/index.html) · [作品与制作记录](../Marketing/RC29/README.md) · [解压核查](../Marketing/RC29/work/verified.json) · [媒体复测](../Marketing/RC29/work/media.json)

- 有声实录 67,698,429 字节，保留原录像 9,128 帧。独立预告 50 秒，前半实机剪辑，后半是可操作纸上小样的概念演示。两段均完整解码，两片综合响度均为 −23.8 LUFS。游戏音量与 RC29 包不变。
- 展示包共 33 项。Chrome 和 Edge 分别完成 39 项本机检查。解压后从相册、两段影片、英文导览和送信小样回到普通游戏入口，复测俯瞰、回村、暂停和角色跟拍。模型任务标识留在本地制作目录。
- 送信概念暂未纳入 3D 剧情或正式首玩。保留 R4a 与 S1.1 两组真人、目标硬件与实物操作、扬声器、托管、外发授权、参赛身份及赛期新增工作等条件。未发布或提交。

### RC29 · 六个人的这一天

[试玩](../Builds/神明的桌面-空碟-RC29.html) · [工作和夜宴](../Builds/Production/Grove/index.html#portraits) · [有声实录](../Builds/Production/Grove/FirstLight.mp4) · [独立性能页](../Builds/空碟性能复测-RC29.html) · [构建与复测](../SourceAssets/Production/Grove/README.md) · [本地包摘要](../Builds/Production/Grove/release.json)

- **人物手记**　[107 项检查，28 张游戏截图](../Builds/Production/Grove/portraits/caf9a27812/portraits.json)。暂停的同一步逐个查看六个人，核对移开还原、键盘从「继续游戏」进入、循环、按回车跟随和村史按键。另核对取水与浇水、空车与满车、明暗、减少动态、长桌上六句不同的话。窗口宽度覆盖 1280、760、640、390 和 320 像素。小窗需要滚动查看全页。
- **跟拍回归**　[20 项操作](../Builds/Production/Grove/tracking/caf9a27812/tracking.json)和[逐步采样](../Builds/Production/Grove/scout/caf9a27812/scout.json)。6 人各 13 个机位，各版同一取水路线连续 670 步。1280 × 720 下，取水和回程两段稳定行走的平均水平取景与 RC28 本轮复跑相差不足 1 像素。
- **浏览器**　Firefox 七组 133 项，包括普通入口下左右键查看两位村民和翻看村史。农耕、运输、混合三路与 Chrome 逐事件对照。默认 Firefox 窗口另测 1280 × 955。Chrome 首餐 69 项、倒水 90 项、桌边近景 169 项、立体书 73 项，两类本机嵌入共 48 项。

#### 点击村史后多久能看到更新

Chrome，AMD Radeon(TM) Graphics，1280 × 720，轻量画质。脚本测的是浏览器回调，画面到达显示器的时刻未知。[RC28 同机记录](../Builds/Production/Grove/beat/eabe3ddf8a/chain.json)与 [RC29 同机记录](../Builds/Production/Grove/Radeon/complete.json)都在连续操作后，从暂停手记翻到「一本小小的书」再去现场。下面的时间均以毫秒计。

| 区间 | RC28 | RC29 |
| --- | ---: | ---: |
| 跨过自动化准备点击时刻的两次回调间隔 | 184.9 | 137.1 |
| 从实际收到 click 到事件冒泡结束 | 1.1 | 1.3 |
| 从实际收到 click 到下一次动画回调 | 4.1 | 3.9 |
| 从实际收到 click 到第二次动画回调 | 7.4 | 7.7 |

两次长间隔都在按钮收到 click 之前结束。不能把这部分时间直接记为镜头卡顿，浏览器产生这段空档的原因仍未确认。另做按元素点击和坐标点击各三次。[RC28](../Builds/Production/Grove/beat/eabe3ddf8a/beat.json)的首次回调为 3.9–4.8 毫秒，[RC29](../Builds/Production/Grove/beat/caf9a27812/beat.json)为 4.5–6.1 毫秒。对比只说明测量边界，无法证明性能提升。

[从三个视角到立体书再回村](../Builds/Production/Grove/Radeon/paper.json)，完整回调间隔峰值依次为 61.2、40.0、30.3 毫秒，保留偶发尖峰待实机复核。按 Home 的两个一秒窗口最长分别为 17.7、12.6 毫秒。[三个跟拍位置](../Builds/Production/Grove/Radeon/following.json)各约 4.9 秒，回调间隔第 95 百分位约 20.8–20.9 毫秒。保留 RC20b 的旧停顿待查。

#### 分开交付的性能复测页

[Edge 159 自动检查](../Builds/Production/Grove/meter.json)在本机离线运行，普通时钟，精细画质。先玩首餐，再从 F8 下载记录。连续 33.1 秒，含一个完整 30 秒统计段。1280 × 720 游戏区域、1664 × 936 绘制缓冲。检查了[三种点击返回](../Builds/Production/Grove/meter-turns.jpg)，继续游戏、从手记跟随村民、从村史看现场的首帧提交分别为 5.3、9.6、4.8 毫秒。每种仅一次。切到 800 × 450 后重新导出，原分段保持不变。该页记录的是提交间隔，不能代替实体输入延迟、实际显示帧率或 Intel 集显测试。复测工具独立于游戏入口和 Web 压缩包。

- **打包**　单页 8,237,440 字节，SHA-256 为 `caf9a2781277b24b1b32056c30759254147ae65fb5c0ea5a59d57286ecdcea5d`。[源码包](../Builds/空碟源码-RC29.zip)在空目录重建单页、[Web 包](../Builds/DeskboundGods-RC29-Web.zip)和复测页，逐字节核对。图册在四种宽度分别检查 131 个本地目标和六组共 12 张人物原图。约 152 秒实录没有满幅削波，开始时及桌边近景切换时各有一次较长采集间隔，分别约 83、79 毫秒，保留[原始时间记录](../Builds/Production/Grove/reel.json)。
- **解压检查**　[验收包](../Builds/空碟验收-RC29.zip)共 469 项。解到临时目录后比对 [467 项摘要](../Builds/Production/Grove/checksums.json)，四种窗口均打开图册。由图册进入游戏，复测倒水后刷新、村史与现场、[悬停小像](../Builds/Production/Grove/preview/offline-journal.jpg)及键盘换人。手记操作期间第 218 步的记录不变。回车跟随后从屋后观察、暂停刷新、继续跟随、回村、切换桌边近景与明信片读字均通过。
- **保留项**　R4a 与 S1.1 仍须两组独立真人首玩。Intel Iris Xe 与 UHD 620、实体键鼠及扬声器、正式平台、授权、标注与赛期仍待核对。未发布，未提交。

### RC28 · 跟着村民走

[直接试玩](../Builds/神明的桌面-空碟-RC28.html) · [跟拍对照](../Builds/Production/Canopy/index.html#footpath) · [32 秒无声短片](../Builds/Production/Canopy/Footsteps.mp4) · [连续有声实录](../Builds/Production/Canopy/FirstLight.mp4) · [本地复测说明](../SourceAssets/Production/Canopy/README.md) · [包摘要](../Builds/Production/Canopy/release.json)

使用同一台机器、1280 × 720 画面，逐步重放早期村庄与取水段。脚部取角色根节点的屏幕坐标。下表取稳定行走段的平均横坐标，中心为 640 像素。去程往左走，回程往右走。

| 取景 | RC27 | RC28 |
| --- | ---: | ---: |
| 端空碗去瓶盖，第 3,522–3,573 步 | 623.3 | 707.8 |
| 端满碗回田边，第 3,643–3,715 步 | 653.3 | 568.7 |

- **镜头**　[前版采样](../Builds/Production/Canopy/scout/2bf6f33157/scout.json)与[本版采样](../Builds/Production/Canopy/scout/eabe3ddf8a/scout.json)分别记录 6 人各 13 个机位，含绕回起点。取水路线各记录连续 670 步。本版脚下位置始终处于画宽 42%–58%。端碗、舀水、运水、浇水四段处于画高 50%–62%。视角采样检查位置、偏航和人物身份，遮挡效果另看同角度图像。记录中的 hit 是拾取射线结果。
- **操作**　[20 项检查](../Builds/Production/Canopy/tracking/eabe3ddf8a/tracking.json)覆盖开场、按键轮换、鼠标换人、右键拖动、滚轮、暂停、回村和运粮。右键按下时姓名让位，松开并重绘后检查恢复。空车出发、装载、满车返回、卸车均进入记录。路线仍能邀请玩家晚餐。
- **两种录制**　[跟拍](../Builds/Production/Canopy/footsteps/eabe3ddf8a/footsteps.json)按游戏时钟每步取一帧，三段共 640 帧。原速 20 帧每秒，无音轨。有声实录独立使用普通入口和实际时钟。录像、自动输入与人工首次游玩各自分开。
- **性能**　[Chrome 普通入口](../Builds/Production/Canopy/Radeon/following.json)，机器为 AMD Radeon(TM) Graphics，关闭精细动态选项，1280 × 720。村庄、屋后大胡子、高发髻和宽檐帽各稳定后取约 4.9 秒。浏览器动画回调的第 95 百分位分别为 16.8、20.9、20.9、20.8 毫秒。跟拍三段最大间隔 25.1 毫秒。回调间隔不能替代 GPU 呈现帧率。近景局部补画有成本，保留 Intel 两台目标机的长时复测。
- **回归**　Firefox 7 组 131 项，农耕、运粮、混合三条线路与 Chrome 对照。默认 Firefox 窗口另测 1280 × 955。Chrome 复测首餐 69 项、端杯 90 项、桌边小景 169 项、立体书 73 项。本地受限与普通外页共 48 项。手动时钟下看模拟结果，真实时钟下看进入、操作、录制和切换。
- **连续试玩**　[AMD 回调数据](../Builds/Production/Canopy/Radeon/complete.json)里两次 Home 后的最长间隔分别是 17.8 和 12.6 毫秒。立体书段记录到一次 185.8 毫秒的长间隔，起点在点击测量开始前约 128 毫秒，终点在其后约 58 毫秒。不能把整段归给运镜。[从实际点击另测](../Builds/Production/Canopy/Radeon/paper.json)的三次往返，首次回调等待 1.8–2.2 毫秒，后续最长间隔依次为 60.4、28.4、39.9 毫秒。保留书页边界抖动及 RC20b 的旧停顿待实机复测。
- **归档**　单页 8,220,157 字节，SHA-256 为 `eabe3ddf8a3fa22bde3dd5d639ed0a985c51d39a3e90eabe2f84699364c15c2a`。本版源码包从空目录重建单页与 Web 包，均逐字节一致。包含 523 个文件的源码归档沿用上版构建链。四种图册窗口分别核验 113 个本地链接和图片目标，播放跟拍短片并逐章检查有声实录。后者约 152 秒，按时间戳封装。采集间隔中，开场一次约 100 毫秒，其余 15 次长间隔都从暂停页内开始。静态页面会保持上一帧。实录两声道均无满幅削波，操作与声画观感仍需真人复核。
- **解压复测**　对照 [432 项验收包](../Builds/空碟验收-RC28.zip)的 SHA-256，新建临时目录后解压，并对照 [430 个文件的摘要](../Builds/Production/Canopy/checksums.json)。四种宽度离线打开图册，从 1440 像素窗口进入游戏。普通入口复测了倒水后刷新、从村史回到桌面、方向键换人、[从工坊背后看手上的活](../Builds/Production/Canopy/preview/offline-portrait.jpg)、暂停刷新后继续跟随、切换桌边近景和读明信片。

仍待 R4a 和 S1.1 两组独立真人首玩，Iris Xe 与 UHD 620 目标机实测，实体键鼠操作及扬声器试听，平台、授权、标注与赛期复核。只做本地候选，不提交。

### RC27 · 立体书与村庄小史

[直接试玩](../Builds/神明的桌面-空碟-RC27.html) · [六张实机图](../Builds/Production/Annals/index.html#annals) · [有声实录](../Builds/Production/Annals/FirstLight.mp4) · [复核摘要](../Builds/Production/Annals/summary.json) · [交付核对](../Builds/Production/Annals/release.json) · [Web 包](../Builds/DeskboundGods-RC27-Web.zip) · [验收包](../Builds/空碟验收-RC27.zip) · [源码包](../Builds/空碟源码-RC27.zip)

入口 8,211,871 字节，SHA-256 为 2bf6f33157fcbda3665d68d2c59ba044f78e013c762fd3de87986925b5e4e4fe。RC26 与存档独立保留。反向还原的入口与 RC26 原件相同。[源码包重建](../Builds/Production/Annals/source.json)逐字节核对游戏、脚本与 Web 文件。当前版使用 EN03 上的程序造型，共用桌面材质。没有新增模型生成或更改音频。

**村史专项**　[73 项检查和 27 张图](../Builds/Production/Annals/history/2bf6f33157/history.json)。桌面指针、按键和受控时钟。每秒 20 步，前三条路线均走到收下回礼。竖窗使用桌面键鼠。

| 复测入口 | 实测情况 |
| --- | --- |
| [混合路线的手记](../Builds/Production/Annals/history/2bf6f33157/mixed-pause.jpg) | 第 4,660 步缺水祈愿还在，目录已有借光运粮。第 5,540 步出现村灯，尚无独立运粮。第 7,300 步出现独立运粮，驿站仍在建。 |
| [农耕路线](../Builds/Production/Annals/history/2bf6f33157/farm-water.jpg) | 第 3,850 步已有取水，尚无独立收成。第 6,000 步已有独立收成。粮仓建好后可以从目录去看屋顶。 |
| [桌边](../Builds/Production/Annals/history/2bf6f33157/mixed-foldout.jpg)与[入夜](../Builds/Production/Annals/history/2bf6f33157/road-dusk.jpg) | 视野外的蓝皮书可经 V 俯瞰点开。放上短尺时纸屋让位，移开后恢复可点。镜头自动回村，滚轮可接管，减少动态下镜头静止。 |
| [横窗](../Builds/Production/Annals/history/2bf6f33157/mixed-last640.jpg)与[竖窗](../Builds/Production/Annals/history/2bf6f33157/mixed-last390.jpg) | 640 × 360 与 390 × 740 检查插画、标题、正文、目录和两处按钮均在可视范围。翻到末尾再打开，从完整的最新一项开始。 |
| [农耕](../Builds/Production/Annals/history/2bf6f33157/farm-gift.jpg)、[运粮](../Builds/Production/Annals/history/2bf6f33157/road-gift.jpg)、[同桌](../Builds/Production/Annals/history/2bf6f33157/mixed-gift.jpg) | 农耕七份来自田里，运粮七份来自对岸，混合样本三份收成和四份运粮。运粮线刷新前后页目一致，重开只剩纸屋。 |

**兼容**　[Firefox 七组](../Builds/Production/Annals/Firefox/current.json)共 131 项和 49 张图。普通入口实测[翻到纸屋再返回](../Builds/Production/Annals/Firefox/normal-20261228T205223817Z/annals.jpg)。三个结局的 48 次输入与 341 条事件在 Chrome 和 Firefox 一致。另测[默认窗口](../Builds/Production/Annals/Desktop/natural/report.json)、[嵌入](../Builds/Production/Annals/embedded.json)、[六组玩法](../Builds/Production/Annals/QA/2bf6f33157/village.json)、[首餐](../Builds/Production/Annals/first/2bf6f33157/first.json)、[分餐](../Builds/Production/Annals/trail/2bf6f33157/trail.json)、[四组祈愿](../Builds/Production/Annals/causes/2bf6f33157/causes.json)、[绕桌](../Builds/Production/Annals/manual/2bf6f33157/steer.json)与[寻访](../Builds/Production/Annals/tour/2bf6f33157/tour.json)。初版曾误把其他菜单放到村史页内，已修正。构建检查各页同级，重新核对了设置、留念、读字和重新开局。

**回调测量**　[本机 AMD 轻量模式](../Builds/Production/Annals/Radeon/complete.json)从操作前采样到回村共 10.28 秒，564 个回调间隔，第 95 百分位 21.5 毫秒。最大间隔 181.3 毫秒横跨暂停和恢复，始于发起点击指令前约 132.3 毫秒。暗桥按 Home 后最长 71.1 毫秒，桌背回村最长 12.7 毫秒。该轮部分时间同时运行了浏览器回归。保留 RC20b 的回村停顿记录。[从实际点击时刻单独复测](../Builds/Production/Annals/Radeon/paper.json)三次，从村庄、俯瞰和夜色开始，点击后首次回调分别等待 1.7、1.9、1.8 毫秒。到自动回村各用约 9.76 秒。完整间隔第 95 百分位为 21.8、21.3、21.5 毫秒，最大值为 62.1、38.3、30.4 毫秒。第一次在约 4.33 秒处出现一次超过 50 毫秒的间隔，仍需实机体验。浏览器回调不能衡量显示器实际帧率。

**实录**　[普通入口录制](../Builds/Production/Annals/reel.json)采集 6,937 帧，按时间戳输出约 152.2 秒的 1280 × 720 H.264 与 AAC。第 141 秒可跳至「立体书」。超过 60 毫秒的画面采样间隔共 18 次，其中 2 次起点在暂停和恢复时段以外，最长 2816.7 毫秒。实录可能重复静帧。第一次录制的采样时间戳最大偏差为 640 个采样，未采用。交付版检查 7,184,384 个采样帧，独立序号无误，时间戳最大偏差 128 个采样，头尾漂移 -2 毫秒。[混音复核](../Builds/Production/Annals/mix-audit.json)两声道均未见满幅采样，未验证实体扬声器。

**离线交付**　验收包共 362 项，重新解压核对[清单](../Builds/Production/Annals/checksums.json)中的 360 个文件。[图册](../Builds/Production/Annals/page.json)在四种宽度下测试图片、链接、四角放大与 14 个实录章节。从解压后的图册进入游戏，浇田中途按 Esc 收回。第 124 步杯中余 235,200 单位、田中 20,800 单位，无持杯、倾倒和在途水滴，刷新后逐项一致。随后从小史跳到纸屋，滚轮接管，按 Home 回村。另测蓝鸟切换到小鼠、返回俯瞰、留念和读字。

**发布条件**　[两组真人首玩](../Builds/首玩核对.html)仍采用 R4a 三短两完整和 S1.1 另找三至五位新玩家。首玩理解、真人操控和试听、两款 Intel 目标集显、比赛平台实测、授权披露与赛期仍待核验。未上传、未发布。

### RC26 · 一只杯子的两种操作

[直接试玩](../Builds/神明的桌面-空碟-RC26.html) · [端杯与浇田图册](../Builds/Production/Brook/index.html#watering) · [有声实录](../Builds/Production/Brook/FirstLight.mp4) · [复核摘要](../Builds/Production/Brook/summary.json) · [交付核对](../Builds/Production/Brook/release.json) · [Web 包](../Builds/DeskboundGods-RC26-Web.zip) · [验收包](../Builds/空碟验收-RC26.zip) · [源码包](../Builds/空碟源码-RC26.zip)

入口 8,185,187 字节，SHA-256 为 f481d5b76d88d3928e9c35bce0e9fa47261a018c90a51910e0702960e2ba5c16。保留 RC25 和它的存档。补丁逆向还原后与原件一致。[源码包重建](../Builds/Production/Brook/source.json)已核对游戏、脚本及 Web 文件。

**操作与画面**　[90 项检查、42 张图](../Builds/Production/Brook/pour/f481d5b76d/pour.json)。在 1280 × 720、640 × 360 轻量和 390 × 740 减少动态三个窗口各检查 30 项。使用真实浏览器指针与按键，模拟时钟固定为每秒 20 步。竖窗使用桌面键鼠。

| 看哪里 | 验收结果 |
| --- | --- |
| [杯沿](../Builds/Production/Brook/pour/f481d5b76d/1280x720-day-ripple.jpg)与[杯身](../Builds/Production/Brook/pour/f481d5b76d/1280x720-day-body.jpg) | 前者产生涟漪，水量不变。后者与把手都能点取，按住拖动仍然有效。PR01 和麦穗刻度同时存在。 |
| [浇田](../Builds/Production/Brook/pour/f481d5b76d/1280x720-day-full.jpg) | 满杯 256,000 单位，按空格 44 步，待水滴落完后田里得到 64,000 单位，杯中剩 192,000 单位。松键后第 1 步仍有四滴水在空中。 |
| [移动](../Builds/Production/Brook/pour/f481d5b76d/1280x720-day-motion.jpg)与[跨区](../Builds/Production/Brook/pour/f481d5b76d/640x360-low-jump.jpg) | 核对水柱网格中心与实际落点。连续移动时水柱上下端分开，跳到瓶盖后没有连接两个区域的长水柱。 |
| [收回](../Builds/Production/Brook/pour/f481d5b76d/640x360-low-blocked.jpg) | 浇水时试放在田里，停水并保留杯子。Esc 或右键收回，已经离杯的水照常落地。旋转、原地再点与移回格子布均已检查。 |

**兼容**　[Firefox 七组](../Builds/Production/Brook/Firefox/current.json)共 128 项和 48 张图。普通入口实测[轻敲、点取、浇田](../Builds/Production/Brook/Firefox/normal-20261228T202012830Z/jet.jpg)。三个结局的 48 次输入与 341 条事件在 Chrome 和 Firefox 一致。另测[默认窗口](../Builds/Production/Brook/Desktop/natural/report.json)、[嵌入](../Builds/Production/Brook/embedded.json)、[六组玩法](../Builds/Production/Brook/QA/f481d5b76d/village.json)、[首餐](../Builds/Production/Brook/first/f481d5b76d/first.json)、[分餐](../Builds/Production/Brook/trail/f481d5b76d/trail.json)、[四组祈愿](../Builds/Production/Brook/causes/f481d5b76d/causes.json)、[绕桌](../Builds/Production/Brook/manual/f481d5b76d/steer.json)与[寻访](../Builds/Production/Brook/tour/f481d5b76d/tour.json)。

**实时时钟**　[本机 AMD Radeon 轻量模式](../Builds/Production/Brook/Radeon/complete.json)端杯至收回约 3.20 秒，226 个回调间隔，第 95 百分位 15.2 毫秒，最长 42.1 毫秒。倒水段约 2.16 秒，154 个间隔，第 95 百分位 15.1 毫秒，最长 25.0 毫秒。暗桥和桌背回村时最长间隔分别为 21.6 和 12.5 毫秒。保留 RC20b 的一次回村停顿。浏览器回调无法衡量显示器实际帧率。

**离线交付**　验收包共 332 项，重解压后逐项核对[清单](../Builds/Production/Brook/checksums.json)中的 330 个文件。由离线图册打开游戏，首次浇田中途按 Esc 收回，松键后暂停。第 123 步杯中余 235,200 单位，田中 20,800 单位，无持杯、倾倒或在途水滴，刷新后继续前与存储值逐项一致。接续检查桌边寻访、切换近景、返回和读信。[图册](../Builds/Production/Brook/page.json)按四种宽度核对图片和链接、四角放大、七处标记与 12 个实录章节。

**实录**　[普通入口录制](../Builds/Production/Brook/reel.json)采集 6,427 帧，按时间戳输出 1280 × 720、约 135.6 秒的 H.264 与 AAC 文件。约 1 分 51 秒进入浇田段，按住空格约 2.2 秒，结束时田中 64,000 单位，杯里 192,000 单位。12 次超过 60 毫秒的采样间隔中，开场一次为 67 毫秒，另 11 次在手记和留念时段，最长约 1.76 秒。实录会重复静帧，画面采样无法作为帧率承诺。[混音复核](../Builds/Production/Brook/mix-audit.json)两声道均未见满幅采样。

**发布条件**　[两组真人首玩](../Builds/首玩核对.html)仍采用 R4a 三短两完整和 S1.1 另找三至五位新玩家。首玩理解、真人操控和试听、两款 Intel 目标集显、比赛平台实测、授权披露与赛期仍待核验。未上传、未发布。

### RC25 · 一次接手，七段观察

[直接试玩](../Builds/神明的桌面-空碟-RC25.html) · [自由放大桌面](../Builds/Production/Fork/index.html#around) · [分餐与祈愿图册](../Builds/Production/Fork/index.html#stories) · [有声实录](../Builds/Production/Fork/FirstLight.mp4) · [复核摘要](../Builds/Production/Fork/summary.json) · [交付核对](../Builds/Production/Fork/release.json) · [Web 包](../Builds/DeskboundGods-RC25-Web.zip) · [验收包](../Builds/空碟验收-RC25.zip) · [源码包](../Builds/空碟源码-RC25.zip)

独立入口 8,178,089 字节，SHA-256 为 00ee5229ebdb51b138737001a56bfa4e97635647724d7660e9db65a570ef23c6。构建从校验过的 RC24 出发，反向还原后原件一致。沿用原有 Tripo 角色和场景资产。新存档与 RC24 分开。

**分餐**　[193 项检查与 38 张图](../Builds/Production/Fork/trail/00ee5229eb/trail.json)。下列步数来自受控时钟，每秒 20 步。检查伸手前后饼干与两手的位置，分别核对接触、托起、转身、分食和结束后镜头归位。四次均为一份礼物、一次拿起、一次分食、六人吃到。

| 场景 | 动作记录 | 项数 |
| --- | --- | ---: |
| 1280 × 720 日光 | 第 324 步伸手，333 步[接住](../Builds/Production/Fork/trail/00ee5229eb/1280x720-day-lift.jpg)，360 步分食 | 52 |
| 640 × 360 轻量 | 从掌纹篮取，第 386 步接住，407 步分食 | 53 |
| 390 × 740 减少动态 | 固定机位，第 540 步接住，567 步分食 | 52 |
| 1024 × 640 中途改放 | 第 326 步移至篮中，原动作收回，第 378 步仅从篮中接住，399 步分食 | 36 |

**观察**　检查嫩芽、车辙和暗路的近景、落点、主动接管和返回。另有[四组场景共 19 项检查与 10 张图](../Builds/Production/Fork/causes/00ee5229eb/causes.json)。干土看田，窄门看门前。把装水的瓶盖移到远岸，确认镜头拉近后仍指向[实际水源](../Builds/Production/Fork/causes/00ee5229eb/960x540-bowl-source.jpg)。两边受雨使用预设局面，分别观察田与路。小窗早期截图发现长句遮住按钮，已为按钮留位。三种构图共 18 帧核对字幕和按钮边界，640 × 360 的[嫩芽字幕](../Builds/Production/Fork/trail/00ee5229eb/640x360-low-sprout.jpg)与按钮间隔约 39 像素。

**浏览器**　[Firefox 七组](../Builds/Production/Fork/Firefox/current.json)通过 123 项，留存 47 张图。三条结局在 Chrome 与 Firefox 的 48 次输入和 341 条事件一致。取消拖动后等待两帧再独立检查点取，按实际界面反馈判断拿起。另测了[默认窗口](../Builds/Production/Fork/Desktop/natural/report.json)、[首餐 69 项](../Builds/Production/Fork/first/00ee5229eb/first.json)、[玩法 187 项](../Builds/Production/Fork/QA/00ee5229eb/village.json)、[嵌入 81 项](../Builds/Production/Fork/embedded.json)、[寻访 169 项](../Builds/Production/Fork/tour/00ee5229eb/tour.json)和[运镜 158 项](../Builds/Production/Fork/manual/00ee5229eb/steer.json)。

**实时时钟**　[本机 AMD Radeon 轻量](../Builds/Production/Fork/Radeon/complete.json)记录第 249 步投放、328 步接手、355 步分食。暗桥和桌背按 Home 回村后，浏览器动画回调最长间隔分别为 22.4 和 12.5 毫秒，四段近景中最长为 28.9 毫秒。未复现 RC20b 的单次回村停顿，仍保留记录。此处没有测量显示器实际帧率。

**交付**　[源码重建](../Builds/Production/Fork/source.json)后 HTML 和 Web 包逐字节一致。[本地图册](../Builds/Production/Fork/page.json)按 1440、1024、390 和 320 四档窗口宽度复测七处特写、自由选点、四角昼夜切换及 11 个实录章节。验收包解压共 288 项，逐项核对[清单](../Builds/Production/Fork/checksums.json)中的 286 份内容。离线从图册进入游戏，验证拿取、取消、切换寻访、回村和读信。

**实录**　[录制记录](../Builds/Production/Fork/reel.json)共采集 5,956 帧，按时间戳输出 1280 × 720、约 126.2 秒的 H.264 与 AAC 视频。输出复用部分静帧。12 次大于 60 毫秒的采样间隔中，开场一次为 71 毫秒，余下 11 次在手记和留念时段，最长约 1.77 秒。视频采样间隔不代表实机帧率。[双声道检查](../Builds/Production/Fork/mix-audit.json)没有满幅采样，仍需真人试听。

**发布条件**　R4a 的三人短局、两人整局与 S1.1 的独立首玩均待回收。真人输入与扬声器试听、Intel Iris Xe 和 UHD 620、比赛平台全屏与下载、授权披露和赛期仍待核验。本地候选未发布、未提交。

### RC24 · 从听见祈求到六人分食

[直接试玩](../Builds/神明的桌面-空碟-RC24.html) · [第一餐与桌边图册](../Builds/Production/Palm/index.html) · [有声实录](../Builds/Production/Palm/FirstLight.mp4) · [复核摘要](../Builds/Production/Palm/summary.json) · [交付核对](../Builds/Production/Palm/release.json) · [Web 包](../Builds/DeskboundGods-RC24-Web.zip) · [验收包](../Builds/空碟验收-RC24.zip) · [源码包](../Builds/空碟源码-RC24.zip)

入口共 8,168,302 字节，SHA-256 为 cfacdcb713b502c5dab598649d4346b555272183b471255a9c0aaf93740d4b85。保留 RC23 作为对照。入口、存档、脚本和验收图册独立。构建反向还原后与 RC23 逐字节一致。

**首餐**　[69 项操作检查](../Builds/Production/Palm/first/cfacdcb713/first.json)使用浏览器鼠标与键盘，在受控游戏时钟下记录孩子的实际动作、手势、机位、落点和分食状态。

| 本机窗口 | 项数 | 结果 |
| --- | ---: | --- |
| 1280 × 720 | 40 | 查看祈愿后可直接点到饼干。五件工具点取、旋转与取消，双击、右键、出界、暂停、改窗口不会误投。 |
| 640 × 360 轻量 | 13 | 提示在屏内。水面不消耗，改落碟中只投一次，点取铅笔转 45° 后能通车。 |
| 390 × 740 减少动态 | 12 | 固定构图与村庄全景之间直接切换。小人行走时不合掌，蓝边碟与孩子在同一画面。 |
| 1024 × 640 手动接管 | 4 | 祈求中途右键转向，经过自动返回时段仍保留玩家角度，Home 可回村。 |

三次完整首餐均记录到一块饼干、一次投放、六人吃到。竖窗用桌面浏览器鼠标测试。1280 × 720 继续通过搭桥与调灯推进到三盏路灯建成，第 5150 步取得[太阳纹](../Builds/Production/Palm/first/cfacdcb713/1280x720-day-sun.jpg)，取消后仍可用，再点放下只生成一束光。

**浏览器**　[Firefox 七组](../Builds/Production/Palm/Firefox/current.json)通过 122 项，留存 47 张图。冷启动直达全桌的[复测](../Builds/Production/Palm/Firefox/cold-20261228T192515555Z/report.json)显示碟子尚未落定时不能放下。自动化最初按固定等待时间检查，过早判作失败。改成等待碟子实际出现后，不移动指针也能更新为可放置。Chrome 对照三条路线的 48 次输入、341 条事件一致。另有 [187 项玩法](../Builds/Production/Palm/QA/cfacdcb713/village.json)、[81 项本地嵌入](../Builds/Production/Palm/embedded.json)、[169 项桌边寻访](../Builds/Production/Palm/tour/cfacdcb713/tour.json)与 [158 项镜头控制](../Builds/Production/Palm/manual/cfacdcb713/steer.json)复测。

**实时时钟**　[本机 AMD Radeon 轻量](../Builds/Production/Palm/Radeon/complete.json)以普通入口运行，点取分餐记录为投放第 248 步、接手第 348 步、第 427 步分食。暗桥与桌背按 Home 后，浏览器动画回调最长间隔分别为 22.2 和 12.6 毫秒。四段近景中最长为 30.8 毫秒。回调时间不能证明显示器帧率。保留 RC20b 的一次集显回村停顿，仍要在目标硬件复测。

**验收包**　以 [源码包重建记录](../Builds/Production/Palm/source.json)核对游戏和 Web 包，均逐字节一致。从验收包临时解压 238 个文件，逐一复核清单登记的 236 份内容。离线打开图册，四种宽度各检查 58 个本地目标、九处实录跳转。从图册进入游戏，实际操作点取与取消、桌边寻访、返回、留念与读字。验收包和首餐图册含解法，勿用作无提示首玩材料。

[游戏录制](../Builds/Production/Palm/reel.json)包含 4,860 帧原始采样，按时间戳输出 1280 × 720、约 104.3 秒的 H.264 与 AAC 实录。大于 60 毫秒的 11 次采样间隔均始于手记打开到返回期间，最长 1.75 秒，输出补帧会复用静帧。录制间隔仅供复核实录。[混音复核](../Builds/Production/Palm/mix-audit.json)双声道均未见满幅采样，不能代替实听。

**发布条件**　保留 R4a 与 S1.1 两组独立首玩。真人输入和听感、Iris Xe 与 UHD 620、实际平台、授权披露及赛期仍待核验。未发布、未提交。

### RC23 · 从村子走到桌边，再回原来的位置

[直接试玩](../Builds/神明的桌面-空碟-RC23.html) · [图册与四处近景](../Builds/Production/Margins/index.html) · [有声实录](../Builds/Production/Margins/FirstLight.mp4) · [复核摘要](../Builds/Production/Margins/summary.json) · [交付核对](../Builds/Production/Margins/release.json) · [Web 包](../Builds/DeskboundGods-RC23-Web.zip) · [验收包](../Builds/空碟验收-RC23.zip) · [源码包](../Builds/空碟源码-RC23.zip)

入口 SHA-256 为 1e7f3ed091fc8b1224de1f518c74de695e901070bdfa38f7c3501df85a6fd442。由 RC22 校验后构建，保留旧文件和存档。四处特写只改变观看方式与装饰。镜头切换中仍按正常游戏时钟运行，打开手记才会暂停。

**桌边交互**　[169 项专项](../Builds/Production/Margins/tour/1e7f3ed091/tour.json)覆盖 1280 × 720 日光与夜灯、640 × 360 轻量和 390 × 740 减少动态。按桌面浏览器与鼠标检查窗口变化，未据此签收手机触屏。

- 从俯瞰直接点进蓝鸟、画家、邮筒和果酱小鼠，检查提示、拖开不触发、点击重看、按键及按钮换景、回到原角度。逐处核对没有占用已有拾取目标，检查四次直接来回期间没有新增模拟输入。
- 早期小窗里，近景标题盖住了左上角求助。现在宽度不足时靠右让出空间，竖窗换行到下一排。见[小窗轻量](../Builds/Production/Margins/tour/1e7f3ed091/640x360-low-spot2.jpg)、[减少动态](../Builds/Production/Margins/tour/1e7f3ed091/390x740-calm-spot1.jpg)。对四处落定后的标题、求助、左右键、暂停及返回按钮检查矩形交叠和越界。
- 在两处近景之间暂停、刷新，在继续之前逐项比较机位。继续后应落向原目标，Esc 回到起点。另测滚轮和 Home 中途接管，先绕桌再进入也能回到原角度。
- [夜间蓝鸟](../Builds/Production/Margins/tour/1e7f3ed091/1280x720-night-spot0.jpg)和[画家的脚印](../Builds/Production/Margins/tour/1e7f3ed091/1280x720-day-spot1.jpg)直接来自游戏。夜间近景的暖色只作用于小动物与装饰顶点，未新增光源或照明指令。

**本机 AMD 集显**　[回调间隔记录](../Builds/Production/Margins/Radeon/complete.json)使用正常入口、正常时钟、无头 Chrome、1280 × 720 轻量画质。WebGL 查询为 AMD Radeon(TM) Graphics。先分饼干，搭铅笔桥，看暗桥并回村，再绕桌、拉近退回、进入四处特写、返回和打开手记。按各次实际点击时间划分区间，跨界样本在相邻区间都计入。以下是浏览器动画回调间隔，不能等同于显示器实际呈现帧率。

| 观测区间 | 样本数 | P95 毫秒 | 最长毫秒 |
|---|---:|---:|---:|
| 暗桥回村首秒 | 72 | 16.4 | 18.1 |
| 蓝鸟 | 270 | 13.2 | 29.2 |
| 画家 | 300 | 12.6 | 15.7 |
| 邮筒 | 275 | 15.0 | 15.6 |
| 果酱小鼠 | 307 | 14.1 | 16.8 |
| 回到先前角度 | 229 | 12.8 | 16.3 |
| 桌背回村首秒 | 89 | 12.5 | 12.5 |
| 打开留念至继续 | 192 | 4.8 | 20.8 |
| 继续后首秒 | 75 | 15.0 | 15.3 |

**回归**　[Firefox 默认窗口](../Builds/Production/Margins/Desktop/natural/report.json) 1280 × 955，检查普通入口、近景、返回、明信片和续玩。[Firefox 无头](../Builds/Production/Margins/Firefox/current.json)七组 118 项、45 张图。三条路线与 Chrome 对照 48 次输入、341 条事件一致。[玩法](../Builds/Production/Margins/QA/1e7f3ed091/village.json)六组 187 项，345 个站位采样点没有检测到重位。[镜头复测](../Builds/Production/Margins/manual/1e7f3ed091/steer.json) 158 项。[基础嵌入](../Builds/Production/Margins/embedded.json) 81 项，另有[受限与普通页面](../Builds/Production/Margins/host/1e7f3ed091/host.json)全屏、读信及下载检查 48 项。测试站位属于采样，不能据此推断全部动画都无穿插。

**归档复核**　[有声实录](../Builds/Production/Margins/FirstLight.mp4)约 88 秒，第 32 秒起从桌背进近景，约第 54 秒回村。双声道与视频标称时长相差 9 毫秒，独立样本计数无断序。录制时间戳重采样会保留相同画面，首进近景时[录制记录](../Builds/Production/Margins/reel.json)有一次 75 毫秒的采集间隔，不能代替帧率检查。源码包重建 HTML 和 Web 包得到相同摘要。将验收包解到空目录，核对 216 个文件，在断网环境复测四种图册窗口、八个实录章节、昼夜近景与三封 PNG。1440 × 920 从图册实际打开解出的游戏，再次进入蓝鸟、换到画家、返回、查看留念和读字。

**待验**　保留早期 RC20b 的一次 AMD 回村停顿，本轮单次专项没有复现。R4a 与 S1.1 两组真人、实际键鼠及扬声器、Intel Iris Xe 与 UHD 620、正式托管、授权及赛期仍需核验。所有制作与验收归档仅限本地，不作提交。

### RC22 · 一张纸能否带走，也能在原地读完

[直接试玩](../Builds/神明的桌面-空碟-RC22.html) · [图册和来信](../Builds/Production/Folio/index.html) · [有声实录](../Builds/Production/Folio/FirstLight.mp4) · [复核摘要](../Builds/Production/Folio/summary.json) · [交付核对](../Builds/Production/Folio/release.json) · [Web 包](../Builds/DeskboundGods-RC22-Web.zip) · [验收包](../Builds/空碟验收-RC22.zip) · [源码包](../Builds/空碟源码-RC22.zip)

沿用 RC21 的桌面与运镜，新增桌边留念与回信的放大阅读、文字排版、保存反馈。原版独立保留，本版使用新存档。入口 SHA-256 为 c151e18fd2d97880d84c701d8d83886eb1103c5255e8c59e1958977639480b97。

**从 Web 包进入**　核验归档后解出真实入口，在本机两个端口打开外页与 640 × 360 内页。[RC21 对照](../Builds/Production/Folio/host/8157a42382/host.json)里，受限页点击后没有下载，界面仍显示「这一刻，留在桌边。」。[RC22 记录](../Builds/Production/Folio/host/c151e18fd2/host.json)含允许全屏和下载的 28 项、关闭全屏和下载及存储的 20 项检查。

| 场景 | 实测 |
|---|---|
| 允许下载 | 标题页、F 键和设置均可切换全屏。手记内切换后仍暂停。第一张 PNG 为 1432 × 1001，与原画布逐字节相同。 |
| 限制下载 | 浏览器拒绝下载，游戏没有显示保存成功。全屏入口隐藏，设置中禁用。可[放大](../Builds/Production/Folio/host/c151e18fd2/limited-reading.jpg)或[读题字](../Builds/Production/Folio/host/c151e18fd2/limited-words.jpg)。 |
| 读信 | [原图](../Builds/Production/Folio/QA/c151e18fd2/mixed-small.jpg)、[横窗文字](../Builds/Production/Folio/QA/c151e18fd2/mixed-words.jpg)、[竖窗文字](../Builds/Production/Folio/QA/c151e18fd2/mixed-words-portrait.jpg)使用同一次晚餐的内容。原大、整张、缩放、边缘停止、返回焦点均复测。 |

**三条晚餐路线**　[自种](../Builds/Production/Folio/QA/c151e18fd2/farm-letter.png)、[运粮](../Builds/Production/Folio/QA/c151e18fd2/road-letter.png)、[合桌](../Builds/Production/Folio/QA/c151e18fd2/mixed-letter.png)逐张核验 PNG 和原画布。读字正文与无障碍文本一致，收起时仍是同一面。关闭手记后当局时刻、晚餐和事件日志一致。桌面浏览器才是当前游戏的操作目标，竖窗只验证排版。

**回归**　[默认 Firefox 窗口](../Builds/Production/Folio/Desktop/natural/report.json) 1280 × 955，绕桌、读字、Esc 和刷新续玩通过。[Firefox 无头](../Builds/Production/Folio/Firefox/current.json)七组 115 项、43 张截图，和 Chrome 三条路线共 48 次输入、341 条事件一致。[六组玩法](../Builds/Production/Folio/QA/c151e18fd2/village.json) 187 项，[嵌入](../Builds/Production/Folio/embedded.json) 81 项，[镜头](../Builds/Production/Folio/manual/c151e18fd2/steer.json) 158 项。24 次四向往返最大偏移 2.43 像素以内。八组开场、四种中途接管和 345 个位置检查也已通过。

**本机 AMD 集显**　[正常时钟记录](../Builds/Production/Folio/Radeon/complete.json)使用原始 HTML、无头 Chrome、1280 × 720 和轻量画质，WebGL 确认 AMD Radeon(TM) Graphics。分完饼干、放下铅笔后，看暗桥、暂停继续、按 Home，再俯瞰绕桌拉近退回、按 Home，最后打开明信片读字、收起继续。两次 Home 后一秒内浏览器动画回调最长间隔分别 18.9 和 12.7 毫秒，读图读字段 18.8 毫秒，继续后首秒 15.3 毫秒。单次专项未复现旧版停顿。测量点是浏览器回调，不能和上版整局绘制提交间隔直接比较，也没有测到显示器帧率。

**实录**　1280 × 720 录制 66 秒，约第 58 秒进入留念。片尾手记中实际未接入声道的 5.74 秒由独立计数时钟保留，音频连续性检查共 3,051,520 帧，末尾视频与音频时长差约 16 毫秒。暂停后停留在同一张纸页时，浏览器可能不提交新画面，成片按时间戳保留相同画面。见[录制记录](../Builds/Production/Folio/reel.json)与[双声道检查](../Builds/Production/Folio/mix-audit.json)。

**边界**　保留 RC20b 的一次 AMD 集显回村停顿。两组冻结版真人首玩、目标 Intel Iris Xe 和 UHD 620、实机手感与扬声器试听、实际托管平台、授权披露及赛期仍待验。本机嵌入的浏览器权限结果不能替代正式平台检查。暂不发布或提交。

### RC21 · 退回去还能看全一张桌子

[直接试玩](../Builds/神明的桌面-空碟-RC21.html) · [图册与前后对照](../Builds/Production/Loupe/index.html) · [有声实录](../Builds/Production/Loupe/FirstLight.mp4) · [复核摘要](../Builds/Production/Loupe/summary.json) · [交付核对](../Builds/Production/Loupe/release.json) · [Web 包](../Builds/DeskboundGods-RC21-Web.zip) · [验收包](../Builds/空碟验收-RC21.zip) · [源码包](../Builds/空碟源码-RC21.zip)

在 RC20c 上复现两处交互问题。按 V 俯瞰，空手向前滚十格再退十格，最远视距随第一次拉近而缩短。760 × 920 窗口第一餐的饼干抓点落到视口外。RC21 修改取景、滚轮处理和相关存档校验，游戏规则与美术资产沿用 RC20c。独立存档。入口 SHA-256 为 `8157a42382c29a93da645d2122c8e2acf9afc2963ebd6c5a2ba5e25b3162afae`。

**同位置往返**　1280 × 720，饼干抓取点取整后作为指针位置，对照[RC20c](../Builds/Production/Loupe/feel/d2811f6da5/report.json)与[RC21](../Builds/Production/Loupe/feel/8157a42382/report.json)。两次滚轮各 1200 单位，一次拉近一次退回。偏移为拉近前后饼干抓取点的屏幕距离。

| 朝向 | 上版偏移 | 本版偏移 | 退回后可见桌角 |
|---|---:|---:|---:|
| 正面 | 20.37 px | 1.60 px | 1 → 4 |
| 侧面 | 10.05 px | 1.59 px | 0 → 4 |
| 背面 | 17.08 px | 1.34 px | 0 → 4 |

**接管与续玩**　[158 项检查](../Builds/Production/Loupe/manual/8157a42382/steer.json)覆盖六种组合和四向共 24 次往返，最大偏移 2.43 像素以内。抓住铅笔的时刻与旋转、取消后相机参数相同。滚轮转 5° 后 Shift 加滚轮又转 1°。检查包含中键平移、缩放反向、继续跟随、Home、暂停恢复。每个方向记录了 29 个缩放采样点。测试用浏览器真实指针事件与可推进的游戏时钟，不能据此推算实机帧率。

**窄窗**　[原版](../Builds/Production/Loupe/Rim-760-home.jpg)与[修复版](../Builds/Production/Loupe/Loupe-760-home.jpg)在 760 × 920 的抓取点横坐标分别为 761.51 和 699.58。另测 640 × 800、840 × 1150。三次均用指针把饼干[放到碟里](../Builds/Production/Loupe/Loupe-760-dish.jpg)，给出、取走、收集与进食各一次，六人吃到，各消耗一块。俯瞰后暂停、刷新，恢复同一镜头，换回宽屏再按 Home 正常。[窄窗记录](../Builds/Production/Loupe/narrow.json)。

**浏览器与玩法**　[Firefox 普通窗口](../Builds/Production/Loupe/Desktop/natural/report.json)默认 1280 × 955，单次 4.741 秒可操作。用未改动的普通入口自动操作，见[近看](../Builds/Production/Loupe/Desktop/natural/near.jpg)、[退回](../Builds/Production/Loupe/Desktop/natural/far.jpg)。[Firefox 无头](../Builds/Production/Loupe/Firefox/current.json)七组 103 项、40 张截图，三条结局共 48 次输入、341 条事件与 Chrome 一致。[嵌入](../Builds/Production/Loupe/embedded.json) 81 项，[玩法](../Builds/Production/Loupe/QA/8157a42382/village.json) 187 项，[取餐](../Builds/Production/Loupe/QA/8157a42382/queue.json) 345 个时点未见站位中心重合。另测[开场](../Builds/Production/Loupe/opening/8157a42382/report.json)和[手动接管](../Builds/Production/Loupe/opening/8157a42382/handoff.json)。

**交付**　新版有声实录 57 秒，约第 24 秒开始拉近[书顶鸟巢](../Builds/Production/Loupe/Nest.jpg)，再退回全桌继续分餐。浏览器采集按真实时间重采样，包含重复帧。开场点击处两次采集间隔约 62 和 71 毫秒。解码后[双声道混音](../Builds/Production/Loupe/mix-audit.json)无削波。图册已在四种宽度检查七处昼夜特写和六个视频章节。源码包解压重建后 HTML 与 Web 包逐字节一致。详见[复测步骤](../SourceAssets/Production/Loupe/README.md)。

限本机试验。目标集显和扬声器、真人操作及两组冻结首玩、正式平台、授权与赛期均待复验。之前的 AMD 整局记录仅代表对应旧版，本轮不签收目标设备表现。暂不发布。

### RC20c · 桌沿的光

[直接试玩](../Builds/神明的桌面-空碟-RC20c.html) · [桌边寻景与实录](../Builds/Production/Rim/index.html) · [从桌背看村庄](../Builds/Production/Rim/Firefox/orbit-20261228T180328515Z/rear.jpg) · [复验摘要](../Builds/Production/Rim/summary.json) · [交付核对](../Builds/Production/Rim/release.json) · [Web 包](../Builds/DeskboundGods-RC20c-Web.zip) · [验收包](../Builds/空碟验收-RC20c.zip) · [源码包](../Builds/空碟源码-RC20c.zip)

RC20b 的边缘亮度波动已在独立版本处理。半尺寸接触阴影先限制像素坐标，再为最右和最上的像素选择朝画面内侧的相邻点。反向撤回[两处着色器与两处版本标记](../Builds/Production/Rim/build.json)后，还原的 HTML 与 RC20b 逐字节相同。未调整故事、相机曲线、村民日程和模型。入口 SHA-256 为 `d2811f6da5ee251ade895aabf2fcc6394b4328b297a0681add812c20dcd17dd3`。

**画面复核**　固定到第 277 步，拖起饼干，在 1664 × 936 缓冲最右 24 列取数。每轮与对应该轮的首帧比较。RC20b 两轮，RC20c 六轮，每轮 40 次重绘。[直接读取](../Builds/Production/Rim/edge.json)与[分层读取](../Builds/Production/Rim/stages.json)分别执行。两组的最终图像最大变化都从 20/255 降到 0。分层回读里接触阴影通道本身最大变化为 1/255。以上只说明测试范围内的稳定性。

[36 对固定画面](../Builds/Production/Rim/frames/d2811f6da5/report.json)覆盖两档画质，逐一比对游戏步、预览、进食、灯光、程序数和相机。精细模式新旧版最大差值 26/255，差异均在最右或最上六个像素内。兼容模式全图最大差值为 2/255。[拖起饼干](../Builds/Production/Rim/frames/d2811f6da5/after-fine-cookie.png) · [尺子](../Builds/Production/Rim/frames/d2811f6da5/after-fine-ruler.png) · [夜景](../Builds/Production/Rim/frames/d2811f6da5/after-fine-night.png)。

**交互与叙事**　[七个窗口尺寸及减少动态效果](../Builds/Production/Rim/opening/d2811f6da5/report.json)、[四种开场接管](../Builds/Production/Rim/opening/d2811f6da5/handoff.json)、[Chrome 玩法](../Builds/Production/Rim/QA/d2811f6da5/village.json) 187 项、[本机嵌入](../Builds/Production/Rim/embedded.json) 81 项通过。[取餐时点](../Builds/Production/Rim/QA/d2811f6da5/queue.json) 345 个，未检测到站位中心重合或投影中心距离小于一像素。[Firefox 无头](../Builds/Production/Rim/Firefox/current.json) 100 项、39 张截图。三种结局共 48 次输入与 341 条事件，和 Chrome 一致。本轮有其他脚本并行，启动时间不用于性能比较。

**集显运粮**　本机 [AMD Radeon(TM) Graphics](../Builds/Production/Rim/radeon.json) 在 1280 × 720 开场切换轻量后，[常速走完运粮、夜宴与回信](../Builds/Production/Rim/road-lite/metrics.json)。记录前台 313.84 秒，21,447 个连续绘制提交间隔，P50 / P95 / P99 分别为 14.7 / 16.4 / 18.6 毫秒。5 个间隔超过 50 毫秒，最长 57.9 毫秒，无跳步，接碟段最长 32.1 毫秒。暗桥恢复后按 Home，随后一秒内 71 个间隔中最长 18.2 毫秒。上版 222 毫秒停顿尚未在这次单局复现，暂不排除偶发问题。下载 [2220 × 1275 回信](../Builds/Production/Rim/road-lite/live-letter.png)后重开，回到第 0 步。用可逆计时副本记录前台提交，暂停与切回首帧另计。[完整时间线](../Builds/Production/Rim/road-lite/timeline.json.gz) · [操作顺序](../Builds/Production/Rim/road-lite/complete.json)。

**交付**　[有声实录](../Builds/Production/Rim/FirstLight.mp4)与[内部混音解码](../Builds/Production/Rim/mix-audit.json)另行执行。第二次实录视频 50.750 秒、音轨 50.751 秒，内部混音未检出削波。按时间重采样至每秒 60 帧，含重复帧。第一次实录最长采集间隔为 125 毫秒，第二次在开场点击附近为 67 和 83 毫秒。以第二次为准。 [图册](../Builds/Production/Rim/page.json)按四种窗口逐一检查主画面、七处昼夜特写、五个实录章节和本机链接。源码解压后重建 HTML 与 Web 包并逐字节对照。详见[复测步骤](../SourceAssets/Production/Rim/README.md)。

暂不提交。R4a 和 S1.1 各自保留真人首玩。RC20b 的 Firefox 普通窗口和独显结果归于原版。实体键鼠与扬声器、两档 Intel 集显、平台全屏及下载、授权、参赛披露与赛期另行确认。

### RC20b · 让村庄早一点亮起来

[直接试玩](../Builds/神明的桌面-空碟-RC20b.html) · [从桌前到桌背](../Builds/Production/Kindling/index.html) · [有声实录](../Builds/Production/Kindling/FirstLight.mp4) · [复测摘要](../Builds/Production/Kindling/summary.json) · [构建核对](../Builds/Production/Kindling/release.json) · [Web 包](../Builds/DeskboundGods-RC20b-Web.zip) · [验收包](../Builds/空碟验收-RC20b.zip) · [源码包](../Builds/空碟源码-RC20b.zip)

本机候选。沿用 RC20 的镜头、场景、操作及全部路线。缩减启动时需要准备的材质程序。保留正反面独立绘制、真实阴影、灯光变化和拖拽预览预编译。两版独立存档。入口 SHA-256 为 `b698660d9bad5f8d2314d8b2b4f06b713f2686b6694615af23de612ff751749d`。

**首次可操作时间**　Firefox 162.0.2 无头，Windows。四轮计时使用全新临时配置，前后各一轮旧版，中间两轮新版。时间从导航至 desk-ready，包含本地文件读取和初始化。机器缓存可能跨轮次保留，样本有限。图形程序数为该轮触发的 WebGL 链接调用数。标题最长间隔到发出点击指令后 1.2 秒，分餐计时从开始抓取到六人吃完。均为带观测代码的副本。

| 测试顺序 | 程序数 | 就绪秒数 | 标题最长间隔 ms | 分餐最长间隔 ms |
|---|---:|---:|---:|---:|
| [RC20](../Builds/Production/Kindling/flight/original-1-hold/report.json) | 71 | 7.226 | 33 | 48 |
| [RC20b](../Builds/Production/Kindling/flight/game-1-hold/report.json) | 52 | 5.104 | 32 | 40 |
| [RC20b](../Builds/Production/Kindling/flight/game-2-hold/report.json) | 52 | 4.990 | 39 | 50 |
| [RC20](../Builds/Production/Kindling/flight/original-2-hold/report.json) | 71 | 7.317 | 28 | 51 |

**画面**　Chrome 固定输入和相机，[36 组对照](../Builds/Production/Kindling/frames/b698660d9b/report.json)涵盖 1664 × 936 精细、1280 × 720 兼容两种缓冲。32 对文件完全一致，另三对单通道最大差异为 1/255。剩余一对在拖饼干时有 654 个像素的差异超过 2/255，位于画面最右四列，最大 20/255。旧版两次完整复拍的 18 组文件一致。[单步重复绘制](../Builds/Production/Kindling/edge.json)时两版均能复现右边缘的相同幅度变化，原因尚未确定。相机、游戏步、光照、进食与预览状态逐项一致。可查看[旧版拖影](../Builds/Production/Kindling/frames/b698660d9b/before-fine-cookie.png)和[新版拖影](../Builds/Production/Kindling/frames/b698660d9b/after-fine-cookie.png)。

**实际集显**　[Chrome 无头常速整局](../Builds/Production/Kindling/road-lite/metrics.json)使用本机 [AMD Radeon(TM) Graphics](../Builds/Production/Kindling/radeon.json) 的 WebGL 2 渲染器，适配器仅在测试进程选择。开场切到轻量画质，1280 × 720。前台 313.86 秒、21,440 个间隔，P50 / P95 / P99 为 14.7 / 16.3 / 18.4 毫秒。超过 50 毫秒共 8 次。看过暗桥、暂停、继续、按 Home 后有一次 222 毫秒间隔。该帧游戏逻辑和绘制提交合计 3.2 毫秒，未记录到相邻长任务或存档，仍不能确定停顿原因。时钟跳过 50 毫秒，即一个模拟步。重新开局时的负值为计数器归零。领取回信并重开成功。**集显流畅度仍待确认。**

重走开局、分餐、放铅笔、看暗桥、暂停、继续和回村。按 Home 后一秒内最长提交间隔依次为 [旧 18.0](../Builds/Production/Kindling/return/old-1/complete.json)、[新 19.1](../Builds/Production/Kindling/return/new-1/complete.json)、[新 21.2](../Builds/Production/Kindling/return/new-2/complete.json)、[旧 19.2](../Builds/Production/Kindling/return/old-2/complete.json) 毫秒。这四轮各自从开局至回村无跳步。各轮目录下保留 timeline.json.gz。

**独显**　[Chrome 无头常速整局](../Builds/Production/Kindling/road-fine/metrics.json)使用 RTX 5070，精细画质，缓冲 1664 × 936。前台 313.49 秒、75,037 个间隔，P50 / P95 / P99 为 4.2 / 4.6 / 4.9 毫秒，最长 35.7 毫秒。无跳步。接碟段最长 17.7 毫秒。两组整局均下载了 2220 × 1275 的回信，重新开局回到第 0 步。以上间隔均为带可逆观测代码的副本中连续前台绘制提交的差值，暂停和恢复首帧另计。

**浏览器**　[Firefox 无头](../Builds/Production/Kindling/Firefox/current.json)七组 100 项通过，取图 39 张。原样入口各测一次，本地文件就绪 5.080 秒，HTTP 就绪 5.134 秒。三种结局共 48 次输入和 341 条事件与 Chrome 一致。绕桌恢复时朝向 135.88°。[Firefox 普通窗口](../Builds/Production/Kindling/Desktop/current.json)原样解压游戏，临时配置关闭声音输出，固定页面 1920 × 1080，完成 37 项检查。普通文件和 HTTP 入口各测一次，分别为 4.890 和 4.936 秒。另用[默认窗口](../Builds/Production/Kindling/Desktop/natural/report.json)打开本地文件，1280 × 955，4.885 秒就绪。已看过[桌背原图](../Builds/Production/Kindling/Desktop/natural/reverse.jpg)。均使用 WebDriver 自动输入。

**交付**　[Chrome 玩法](../Builds/Production/Kindling/QA/b698660d9b/village.json) 187 项，[本地嵌入](../Builds/Production/Kindling/embedded.json) 81 项通过。[取餐路径](../Builds/Production/Kindling/QA/b698660d9b/queue.json) 345 个时点未见中心重合。[七个窗口尺寸与减少动态效果](../Builds/Production/Kindling/opening/b698660d9b/report.json)和[四组开场接管](../Builds/Production/Kindling/opening/b698660d9b/handoff.json)通过。录制和计时分开，成片按真实时间重采样，包含重复帧。开场点击附近有两处较长的采集间隔，分别为 71 和 75 毫秒。[游戏混音解码](../Builds/Production/Kindling/mix-audit.json)检查无削波。源码归档解压重建后 HTML 和 Web 包逐字节一致。详见[重建与复测说明](../SourceAssets/Production/Kindling/README.md)。

限本地复验。首玩继续使用 R4a 和 S1.1 的独立样本，需另做两档 Intel 集显、正式平台嵌入与全屏和下载、扬声器、授权与赛期核对。不发布、不提交。以本节和文末保留项为准，下方各版为历史记录。


### RC20 · 孩子手里的蓝边碟

[直接试玩](../Builds/神明的桌面-空碟-RC20.html) · [九景与三种结局](../Builds/Production/Sunrise/index.html) · [有声实录](../Builds/Production/Sunrise/FirstLight.mp4) · [复测摘要](../Builds/Production/Sunrise/summary.json) · [构建核对](../Builds/Production/Sunrise/release.json) · [Web 包](../Builds/DeskboundGods-RC20-Web.zip) · [验收包](../Builds/空碟验收-RC20.zip) · [源码包](../Builds/空碟源码-RC20.zip)

本地候选，含解法与结局。RC20 新增开场表情、侧面跟拍和蓝釉碟细节，保留桌背布景、六人分工、昼夜、解谜与三条结局。与 RC19b 各自存档。两组首玩仍用冻结版本，保留文末全部外部验收项。入口 SHA-256 为 `a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60`。

**运镜与接管**　[开场记录](../Builds/Production/Sunrise/opening/a50c5aaf6c/report.json)含七种窗口和减少动态效果。横窗 1280 × 720 从第 0 到第 63 步，孩子身上固定参考点向左连续移动，最大单步位移 4.79 像素。[上版](../Builds/Production/Sunrise/opening/7272b1fa5d/quick.json)同口径为 7.79 像素。每步为 50 毫秒，实际渲染会插值。[四种接管](../Builds/Production/Sunrise/opening/a50c5aaf6c/handoff.json)覆盖空格与 Enter 开始、暂停并刷新、Esc 跳过、右键接管与 Home 返回。第 14 步在 82.66° 暂停，刷新后同角度继续。每个取样画面只有一只可见的 RT01。

**标题与第一次拖动**　在 Firefox 162.0.2 无头模式下按旧、新、新、旧交替启动，每轮使用新建的临时配置和带测量代码的副本。标题窗口从就绪开始，停留约 2.1 秒，计至发出点击指令后 1.2 秒。分餐窗口从发出抓取指令到六人吃完。表中为 requestAnimationFrame 回调间隔，单位毫秒。

| 测试顺序 | 标题 P95 | 标题最长 | 标题超过 65 ms 的次数 | 分餐最长 |
|---|---:|---:|---:|---:|
| [RC19b](../Builds/Production/Sunrise/flight/original-6-hold/report.json) | 233 | 264 | 12 | 48 |
| [RC20](../Builds/Production/Sunrise/flight/game-1-hold/report.json) | 26 | 34 | 0 | 54 |
| [RC20](../Builds/Production/Sunrise/flight/game-2-hold/report.json) | 27 | 35 | 0 | 47 |
| [RC19b](../Builds/Production/Sunrise/flight/original-7-hold/report.json) | 229 | 257 | 12 | 56 |

保留三维景深和预编译，去除标题背后的实时模糊。暂停时调暗背景。首开仍需等待，独立的 Firefox 普通入口本地文件 9.171 秒、本机 HTTP 8.426 秒，各测一次。该浏览器报告没有并行着色器编译扩展，未确定全部耗时来源。不可据此推断普通窗口或集显表现。

**玩法与兼容性**　[Firefox 七组](../Builds/Production/Sunrise/Firefox/current.json)共 100 项，39 张截图。三种结局共 48 次输入和 341 条事件，与 Chrome 固定步长记录按五位小数对照一致。绕桌途中暂停并刷新前后均为 138.13°。[Chrome 六组玩法](../Builds/Production/Sunrise/QA/a50c5aaf6c/village.json)通过 187 项，[Web 包本地嵌入](../Builds/Production/Sunrise/embedded.json)通过 81 项。[取餐队列](../Builds/Production/Sunrise/QA/a50c5aaf6c/queue.json)抽查 345 个时点，角色中心没有重合。

**常速整局**　[从开场到回信](../Builds/Production/Sunrise/road-fine/metrics.json)用高画质走完运粮路线，下载 2220 × 1275 的[回信](../Builds/Production/Sunrise/road-fine/live-letter.png)，重新开局回到第 0 步。前台 314.2 秒，共 75,144 个绘制提交间隔，中位数 4.2 毫秒，P95 为 4.7 毫秒，最长 42 毫秒。夜宴入席段最长 24.1 毫秒。6,285 次模拟步进无跳步，92 次存档观察中耗时最长 0.9 毫秒。Windows、RTX 5070、Chrome 无头、1280 × 720 窗口，使用可逆的计时副本。暂停与恢复后的首次提交单列。显示器延迟和人眼舒适度仍需实测。

**实录与交付**　[实录时间点](../Builds/Production/Sunrise/reel.json)涵盖开场、俯瞰、绕桌、抓取、分餐、入夜。Chrome 普通入口，采集浏览器合成画面，按时间戳重采样为 60 帧每秒，含重复帧。游戏输出经内部音频路径采集。[解码复核](../Builds/Production/Sunrise/mix-audit.json)双声道均无削波，未做扬声器试听。源码包解压重建后 HTML、Web 包分别逐字节一致。核对过 47 件 Tripo 运行资产和 15 段 Sound 音频的摘要，仍需外发授权复核。详见[复验步骤](../SourceAssets/Production/Sunrise/README.md)。

### RC19b · 收下最后一份饭

[直接试玩](../Builds/神明的桌面-空碟-RC19b.html) · [桌背与三条结局](../Builds/Production/Linen/index.html) · [测试摘要](../Builds/Production/Linen/summary.json) · [构建核对](../Builds/Production/Linen/release.json) · [Web 包](../Builds/DeskboundGods-RC19b-Web.zip) · [验收包](../Builds/空碟验收-RC19b.zip) · [源码包](../Builds/空碟源码-RC19b.zip)

保留 RC19 的桌沿和角色分工，改进最后一幕的字幕淡入。各自独立存档，旧候选、R4a 和 S1.1 均保留。以下为本机自动复验，涉及解法与结局。新入口 SHA-256 为 `7272b1fa5d3eb6e006f720abe14792af880ea74f2796885cea5444be0b52dcba`。

| 候选 | 第一次 | 第二次 | 第三次 |
| --- | ---: | ---: | ---: |
| RC19 原版 | 157.5 | 162.1 | 14.8 |
| RC19a 预先提示浏览器合成 | 32.9 | 59.0 | 39.9 |
| RC19b 在构建时采样渐变并提示合成 | 25.7 | 19.3 | 14.4 |

单位为毫秒，取字幕出现前 6 步至后 8 步的最大前台提交间隔。原版第二、三轮共用浏览器，新版每轮重启。常速计时从通过游玩生成的存档开始，三段各 31 秒。独立重启后只去掉文字仍有 124.3 ms，去掉渐变是 20.4 ms。对照定位到首次画出渐变时的停顿，尚未确认驱动内部原因。[五种窗口的固定底色对照](../Builds/Production/Vellum/tones.json)中文字与装饰位置一致。横屏 RGB 单通道最大偏差 2/255，方窗和竖屏无差异。

[常速整局](../Builds/Production/Linen/road-fine/metrics.json)记录 314.07 秒前台时间，75,082 个提交间隔。中位数 4.2 ms，P95 为 4.7 ms，最长 46.3 ms。入席后 6.49 秒内最长 21.9 ms，RC19 同段 163.5 ms。6,282 个逻辑步均未报告跳步，92 次存档观察中编码与写入合计最长 0.9 ms。首餐、桥、三盏灯、两趟粮车、建站、夜宴、接礼、[下载回信](../Builds/Production/Linen/road-fine/live-letter.png)和归零均跑通。这是本机 RTX 5070、Chrome 无头、1280×720 窗口高画质的计时副本。只计前台连续提交，暂停及恢复首帧单列。计时副本 SHA-256 位于 identity.probe，未打入游戏。无法据此推断显示器延迟。

RC19 [倾杯](../Builds/Production/Voyage/pour-fine/metrics.json)三段累计 94.06 秒，实际倾倒合计约 17.13 秒，最长提交间隔 29.8 ms。三轮满载与卸粮分别为 11.9、11.8、13.9 ms。RC19b 常速整局两次满载返程各 18.05 秒，最长分别为 6.9、6.2 ms。完整取样及时间线见验收包。

[Firefox 162.0.2](../Builds/Production/Linen/Firefox/current.json) 使用独立临时配置，在 1920×1080 无头模式下测试解压入口。七组共 100 项，保留 39 张游戏截图。绕桌、俯瞰、举灯、存档刷新、两档画质、静音、明信片及三条结局都通过。回正途中暂停，刷新前后方位角均为 134.98°。Chrome 和 Firefox 分别进行固定步长复验，三条路线合计 48 次输入、341 条事件，按五位小数核对序列、时刻与夜宴状态一致。校验三处标题的初始透明、显示范围、点击透传与淡出后入口。Firefox 普通入口本地文件首次就绪 8.335 秒，本机 HTTP 8.428 秒，各一次。浏览器报告不支持并行着色器编译扩展，尚未查明启动耗时的具体原因。保留常规窗口与设备待验。

[Chrome 六组玩法](../Builds/Production/Linen/QA/7272b1fa5d/village.json) 187 项通过。[队列](../Builds/Production/Linen/QA/7272b1fa5d/queue.json)抽查 345 个时点，未见角色中心重合。[本机嵌入](../Builds/Production/Linen/embedded.json)四种环境 81 项通过。源码归档解压后重建，HTML 与 Web 包逐字节一致。Web 包仅含入口与 Three.js 许可，未发布。对照版本里提到的待补项目以本节和文末保留项为准。

### RC19 · 原版对照

[直接试玩](../Builds/神明的桌面-空碟-RC19.html) · [近景和实录](../Builds/Production/Compass/index.html) · [体验打磨](Tasks/Atelier_S3.md) · [复测总表](../Builds/Production/Compass/release.json) · [Web 包](../Builds/DeskboundGods-RC19-Web.zip) · [验收包](../Builds/空碟验收-RC19.zip) · [源码包](../Builds/空碟源码-RC19.zip)

### 从桌背回到村庄

游戏入口 SHA-256 为 `6128744201e15743b563280e86d21b515e037bddee3bf80f8f699ca35eb89b93`。Windows 本机脚本复测，保留玩家舒适度和外部环境待验。录制和浏览器输入会显示解法。R4a、S1.1 及 RC18 保持原样。

- [镜头轨迹](../Builds/Production/Compass/paths.json)按固定步长连续渲染。初始方位 179.93°，按 Home 后 RC18 一个 50 ms 采样间隔内回正。RC19 最大单步转动 6.213°，缩放变化最大 2.8%，44 步到位。验证了反向回转、斜角、近处、用户接管和减少动态。[Edge 159 离线实测](../Builds/Production/Compass/edge.json)在回转中暂停并刷新，恢复后分完六份。
- [1620×1080](../Builds/Production/Compass/1620-orbit.json)、[1280×720](../Builds/Production/Compass/1280-orbit.json)、[1024×768](../Builds/Production/Compass/1024-orbit.json)的白昼、斜角、两端、背面和夜间所测俯瞰均容纳四角。默认画面[同帧对照](../Builds/Production/Compass/shelf.json)中村民位置与动作一致，主场景绘制由 141 次、268,799 个三角形增至 147 次、274,455 个三角形，俯瞰为 155 次、290,507 个三角形。
- [四处近景](../Builds/Production/Compass/details.json)核验邮筒升旗、画具、茶点和书顶鸟巢。[玩具列车](../Builds/Production/Compass/railway.json)完成 3,828 帧独立检查和实际拖放。瓶盖在轨道上时，车组停住，移走后恢复，净距 0.18 H。轮缘与轨面约重叠 0.008 H。道具直接覆盖车体时整列淡出。[木匠近景](../Builds/Production/Compass/workshop.json)对比两个工位、各五个观察角度和 451 个时点。第一工位跟随机位中槌子与眼面采样区重叠从 351 帧降至 0，第二工位保持 0。未穷举所有自由镜位或网格间穿插。

### 从第一餐到回信

[常速整局](../Builds/Production/Compass/complete.json)使用 Web 包解压出的入口，未使用调试参数。Chrome 159 普通时钟、自动输入，含暂停、下载与重开，约 339 秒。27 项记录，37 张截图。第 250 步落碟，350 步拿取，429 步六份齐。两次运输、三盏灯、建站、邀请、夜宴、接礼与回桌跑通。邀请时有 12 份，宴后余 5 份。核对了下载的 [2220×1275 回信](../Builds/Production/Compass/live-letter.png)，重开归零。此用时不能推断真人首玩时长。

[六组回归](../Builds/Production/Compass/QA/6128744201/village.json)以测试时钟走田地、运粮、混合、救援、求助与机关，187 项通过。[取餐](../Builds/Production/Compass/QA/6128744201/queue.json)345 个采样点未见角色中心重合。两种尺寸各 13 个点选目标通过。[换窗](../Builds/Production/Compass/aspect.json)覆盖三种缩放倍率和减少动态。[本地嵌入](../Builds/Production/Compass/embedded.json)在禁用存储、常规、窄窗、禁用 WebGL 四种条件下共 81 项。没有使用外部托管平台。

[有声实录](../Builds/Production/Compass/VillageDay.mp4)约 63 秒，从桌背回到村里，依次展示风车、绘本、第一餐、花铃、夜晚与工坊。视频采样后重排至每秒 60 帧。音频时间戳两次瞬时偏移，最大 128 个采样，[连续样本序列](../Builds/Production/Compass/reel.json)核对 2,990,080 个采样无误，[成片双声道](../Builds/Production/Compass/mix-audit.json)无削波。录制使用软件输出。整局的混音抽样另有 42 个间隔，未检验实际扬声器。

### 本机性能和交付

[性能复测单页](../Builds/空碟性能复测-RC19.html)在本机导出记录，游戏入口和 Web 包均不带该探针。Chrome 无头模式，RTX 5070，1280×720 窗口。[首餐](../Builds/Production/Compass/meter.json)在 6.122 秒附近有一次 65.6 ms 的提交间隔。此前约 52 ms 已提交拿起饼干的反馈，未确定这次停顿的原因。

[重复取放与转镜](../Builds/Production/Compass/repeat.json)每档连续约 93.5 秒，各有三段完整的 30 秒记录。每类输入测 20 次，按指针移动超过 6 像素或松开空格到首次反馈提交计时。下表均用毫秒。

| 画质 | 相邻提交 P95 | 最长间隔 | 拿饼干 P95 | 拿铅笔 P95 | 拿水杯 P95 | 停水 P95 |
|---|---|---|---|---|---|---|
| [精细](../Builds/Production/Compass/timing-fine.jpg) | 4.8 | 51.8 | 5.9 | 6.5 | 5.1 | 7.4 |
| [轻量](../Builds/Production/Compass/timing-lite.jpg) | 4.7 | 26.3 | 6.1 | 6.8 | 6.8 | 6.7 |

两档三段中位数均为 4.2 ms，精细在 36.138 秒处有一次超过 50 ms，轻量没有。不能用绘制提交时间推断显示器端到端延迟、实际帧率或集显表现。

[本地启动复测](../Builds/Production/Compass/gzip.json)用 Chrome 模拟网络，单页经 gzip 压缩。20 Mbit/s、往返 80 ms 与 8 Mbit/s、往返 150 ms 各 5 次冷启动和 5 次缓存启动，均完成首个拿取动作。冷启动从导航到提交饼干跟手画面的中位数分别为 4.50 秒、7.17 秒，最慢 5.43 秒、7.25 秒。缓存启动最慢 1.68 秒。此结果依赖压缩、缓存和本机环境，仍待正式平台实测。

单页 8,116,427 字节，Web 压缩包 5,669,390 字节，只有入口和 Three.js 许可。打包时逐文件核对，校验 47 件 Tripo 运行文件与 15 段声音摘要，并用解压出的源码重建入口。维持文末的真人、目标设备、Firefox、正式托管、赛期与授权检查，未提交、未发布。

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC18**

[直接试玩](../Builds/神明的桌面-空碟-RC18.html) · [整桌与实录](../Builds/Production/Atlas/index.html) · [体验打磨](Tasks/Atelier_S3.md) · [复测总表](../Builds/Production/Atlas/release.json) · [Web 包](../Builds/DeskboundGods-RC18-Web.zip) · [验收包](../Builds/空碟验收-RC18.zip) · [源码包](../Builds/空碟源码-RC18.zip)

### 从别的方向看，桌面是否完整

- [1620×1080](../Builds/Production/Atlas/1620-orbit.json)、[1280×720](../Builds/Production/Atlas/1280-orbit.json)、[1024×768](../Builds/Production/Atlas/1024-orbit.json) 检查了入口、V、右键、Home 和夜晚。正面、斜角、两端及背面等采样视角中，桌面四角的投影都在窗口内。自由缩放、平移可以移出边缘。未穷举任意道具叠放和全部镜位。
- [同帧对照](../Builds/Production/Atlas/shelf.json)中，六位村民位置和动作与 RC17 相同。主场景绘制次数从 126 次增至 141 次，三角形从 232,694 增至 268,799。俯瞰样本为 148 次、283,329 个三角形。保留目标设备性能待测。
- [流程](../Builds/Production/Atlas/QA/edbd95a4ef/village.json)六组共 187 项通过，[取餐](../Builds/Production/Atlas/QA/edbd95a4ef/queue.json) 345 个时点未发现角色中心重合。两种尺寸各检查 13 个点选目标。[换窗](../Builds/Production/Atlas/aspect.json)与[本机嵌入](../Builds/Production/Atlas/embedded.json)通过。
- [实录](../Builds/Production/Atlas/reel.json)约 66 秒，含右键环绕、分餐、关灯和俯瞰。录制时音频时间戳有两次瞬时偏移，最大 128 个采样，样本序列检查无误，[成片解码与声道检查](../Builds/Production/Atlas/mix-audit.json)通过。单页 8,108,290 字节，Web 包 5,664,815 字节，源码包重建一致。

仍保留两组真人首玩、指定设备与正式托管待验。暂未发布或提交。

---

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC17**

[直接试玩](../Builds/神明的桌面-空碟-RC17.html) · [新旧对照与实录](../Builds/Production/Keepsake/index.html) · [体验打磨](Tasks/Atelier_S3.md) · [本机记录](../Builds/Production/Keepsake/release.json) · [Web 包](../Builds/DeskboundGods-RC17-Web.zip) · [验收包](../Builds/空碟验收-RC17.zip) · [源码包](../Builds/空碟源码-RC17.zip)

### 桌面变满后，原有交互是否清楚

- [对照与避让](../Builds/Production/Keepsake/shelf.json)　在 1440×900 同一模拟时刻取景，RC16 与 RC17 的六人位置及动作均一致。分别把瓶盖拖到线轴、怀表、叠书、立体书和盆栽上，布景均让开，取消后恢复。主场景绘制次数从 114 次增到 126 次，三角形从 203,721 增到 232,694。该帧数据不能推算目标设备帧率。
- [点选](../Builds/Production/Keepsake/scenery-RC17.json)与[换窗](../Builds/Production/Keepsake/aspect.json)　1280×720、1024×768 各命中 13 个目标，通过拖放锁定、换窗后首餐及缩放复测。
- [流程](../Builds/Production/Keepsake/QA/21d90020fe/village.json)与[取餐](../Builds/Production/Keepsake/QA/21d90020fe/queue.json)　农耕、粮运、混合、救援、求助和机关共 187 项检查通过。农耕取餐 345 个采样点未见中心重合。测试使用浏览器输入与测试时钟。
- [有声演示](../Builds/Production/Keepsake/reel.json)和[嵌入](../Builds/Production/Keepsake/embedded.json)　普通单页连续录制约 52 秒，含第一餐和昼夜切换。源码包重建与单页逐字节相同，单页 8,088,049 字节，Web 包 5,656,594 字节。已在本机解包复测四种嵌入条件。

步骤 13 保留两组真人待验。新增物件的辨识、目标设备性能和真实托管仍需验证。只备本地包，未发布。

---

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC16**

[直接试玩](../Builds/神明的桌面-空碟-RC16.html) · [村民近景和实录，含第一餐解法](../Builds/Production/Fable/index.html) · [体验设计](Tasks/Atelier_S3.md) · [本机记录](../Builds/Production/Fable/release.json) · [Web 包](../Builds/DeskboundGods-RC16-Web.zip) · [验收包](../Builds/空碟验收-RC16.zip) · [源码包](../Builds/空碟源码-RC16.zip)

### 空碟留下后，村子能否自己运转

| 检查 | 本机结果 |
|---|---|
| [日常、祈求与路线](../Builds/Production/Fable/QA/0125c06f04/village.json) | Chrome 浏览器输入配合测试时钟，农耕 48、粮运 36、混合 38、救援 21、求助 19、机关 25 项，共 187 项通过。三条路线均能完成六人晚宴。 |
| [取餐分流](../Builds/Production/Fable/QA/0125c06f04/queue.json) | 修复多人走向同一位置。农耕流程抽取 345 个时点，角色中心在世界与屏幕的重合计数均为零。未穷举网格间穿插或工具遮脸。 |
| [角色工具](../Builds/Production/Fable/vocation-frames.json)与[桌面点选](../Builds/Production/Fable/scenery-RC16.json) | 六人每人两种作业位置有实机工具记录，分餐检查未见工作道具残留。1280×720 与 1024×768 各命中 13 个目标，拖动时不误触机关。 |
| [换窗](../Builds/Production/Fable/aspect.json)与[嵌入](../Builds/Production/Fable/embedded.json) | 4∶3 普通单页复测首餐通过。Web 包解压后在本机测试普通、禁存储、窄窗、无 WebGL 提示四种情况。 |
| [连续实录](../Builds/Production/Fable/reel.json)与[声音](../Builds/Production/Fable/mix-audit.json) | 约 45 秒，普通单页实时鼠标与按键操作。一个饼干分给六人，风车两次从杯中取出两碗水，铃光亮起。检查解码、双声道及八处操作的音量。录制的是游戏混音。 |
| [构建](../Builds/Production/Fable/build.json) | 单页 8,070,193 字节。Web 包 5,648,492 字节。源码包解压重建后 SHA-256 一致。 |

**待复核**　首玩时能否从桌面判断诉求、花铃能否让人理解光与桥的关系、桌边补景会不会分散注意力。步骤 13 的两组真人记录、目标设备性能和正式托管仍待验。本机结果只对应 RC16。R4a、S1.1 与 RC15 保留，未发布或提交。

---

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC15**

[直接试玩](../Builds/神明的桌面-空碟-RC15.html) · [第一餐实录](../Builds/Production/Vista/Overture.mp4) · [五组画面对照（含解法）](../Builds/Production/Vista/index.html#compare) · [体验设计](Tasks/Atelier_S3.md) · [性能副本](../Builds/空碟性能复测-RC15.html) · [Web 包](../Builds/DeskboundGods-RC15-Web.zip) · [验收包](../Builds/空碟验收-RC15.zip) · [源码包](../Builds/空碟源码-RC15.zip)

### 换窗后还能不能够到饼干

从 1280 × 720 进入全桌，拖起饼干，按 Esc 取消，再切到 1024 × 768。原来抓取物件会退出全桌跟随窗口的模式。RC15 调整镜头前，先检查当前构图和移动目标。玩家已经转过镜头、平移、缩放或跟随小人时，保留选择。

| 同一操作的结果 | RC14 | RC15 |
| --- | ---: | ---: |
| 饼干抓取点距右边 | 屏外 9.9 px | 屏内 98.3 px |
| 杯子抓取点距左边 | 7.8 px | 117.0 px |
| 窄窗试拿铅笔再回宽屏的全景距离 | 40.5 H | 32 H |
| 800 × 450 的提示上边缘距铅笔中心 | 14.4 px | 24.3 px |

[原始测量与截图索引](../Builds/Production/Vista/aspect.json)含 RC14 复现和 RC15 的三组 Chrome 仿真。像素密度分别取 1、1.5、2 倍，中间一组开启减少动态效果，每组 88 项。覆盖 800 × 450、960 × 540、844 × 800、1024 × 768、1280 × 720、1440 × 900、1680 × 720 和 1920 × 1080，包含反向切换、同宽高比缩放、重复通知、暂停恢复和跟随。仿真密度与真实显示器另计。另用无调试参数的普通入口复现换窗，按鼠标抓取、送到碟中、走近[第一餐](../Builds/Production/Vista/RC15-view-meal.jpg)。

### 正在倒水时，窗口改变了

按住空格向第一畦浇水 23 步，调整窗口尺寸后松开。RC14 把杯子从 (−11.8, 5.3) 放到约 (−5.55, 9.07)。RC15 按取消处理，停止新增水流，恢复杯子原位。已经在空中的五滴水仍落入第一畦，合计接到 30,400，杯内余 225,600。相同尺寸的重绘不取消拿取。

[三种环境共 48 个浇水采样](../Builds/Production/Vista/RC15-garden.json)每组 16 个。对照 [RC13](../Builds/Production/Vista/RC13-garden.json) 的游戏状态，1280 × 720 和 1024 × 576 逐值一致。800 × 600 的新全景投影使模拟鼠标落点发生微小偏移，原逐值比较未通过。保留两边原值，仅对该画幅的瞄准点和空中水滴水平坐标比较欧氏距离，要求小于 0.000001 H，实测最大约 0.00000068 H。水量、时刻、剩余落地步数、各畦结果和其余字段仍逐值一致。[投影明暗复核](../Builds/Production/Vista/shadow.json)的 2,881,008 个值一致。

### 操作、启动和整局

- [操作记录](../Builds/Production/Vista/repeat.json)来自本机 Windows、RTX 5070、无头 Chrome、1280 × 720，每档每种操作各 20 次。按拿饼干、拿铅笔、提杯、松键停水的顺序，精细画质 P95 分别为 4.0、4.1、4.0、4.1 毫秒，轻量分别为 3.8、3.9、4.0、4.0 毫秒。测量起点为拖动跨过 6 像素或松开空格，终点为场景提交，不含显示器延迟。
- [回环地址压缩响应](../Builds/Production/Vista/gzip.json)模拟两种网络，各五次冷启动与五次缓存回访。20 Mbit/s 下可操作中位时间为 3.55 和 1.05 秒，8 Mbit/s 下为 6.40 和 1.15 秒。首次打开至首次提交抓饼干的画面分别为 3.65 和 6.50 秒。20 次均达到模拟目标。实际托管单列。
- [Chrome](../Builds/Production/Vista/checks.json) 与 [Edge](../Builds/Production/Vista/edge.json) 各通过 37 项。[三条路线](../Builds/Production/Vista/paths.json)的输入、事件与夜间结果符合各自基线。另验[镜头中断和恢复](../Builds/Production/Vista/flight.json)、[显示选项与显卡恢复](../Builds/Production/Vista/display.json)、[过桥交接](../Builds/Production/Vista/crossings.json)、[嵌入环境](../Builds/Production/Vista/embedded.json)、[六轮重开](../Builds/Production/Vista/cycles.json)。
- 从[解压的 Web 包](../Builds/Production/Vista/complete.json)按普通时钟走完道路路线。第 309.1 秒接到回礼，328.5 秒落座，330.4 秒保存[回信](../Builds/Production/Vista/live-letter.png)，331.3 秒确认重开。导出图尺寸 2220 × 1275，翻面与保存期间游戏状态保持静止。时间包含脚本等待和拍摄，不能作为首玩时长。
- [39.65 秒实录](../Builds/Production/Vista/IntoSpring.mp4)使用软件音频输出。[采集记录](../Builds/Production/Vista/reel.json)中 1,863,680 个双声道采样帧连续，时钟偏差 1 毫秒。[解码检查](../Builds/Production/Vista/mix-audit.json)无满幅样本。991 个画面采样间隔 P95 为 41.71 毫秒，开场两次超过 60 毫秒，最长约 92 毫秒。视频按时间戳重采样，不能据此推断设备实际帧率。
- [交付清单](../Builds/Production/Vista/release.json)与[离线解压检查](../Builds/Production/Vista/review-archive.json)对应三段影片、五组场景对照、五种页面宽度和试玩入口。源码包在本机已安装的依赖环境中重建，生成的 HTML 逐字节一致。[构建与复测](../SourceAssets/Production/Vista/README.md)

**待验事项**　[两组首玩](../Builds/首玩核对.html)继续使用冻结的 R4a 和 S1.1。前者三短两整，后者另招 3–5 位。Iris Xe、UHD 620 同级实机、真实托管入口、实体设备音画与手感、授权和参赛披露仍需核对。步骤 13 待验，步骤 19 只备本地包，未发布或提交。

---

## RC14 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC14**

[直接试玩](../Builds/神明的桌面-空碟-RC14.html) · [浇田片段](../Builds/Production/Dewfall/Spring.mp4) · [同一时刻的前后对照（含解法）](../Builds/Production/Dewfall/index.html#compare) · [体验设计](Tasks/Atelier_S3.md) · [性能副本](../Builds/空碟性能复测-RC14.html) · [Web 包](../Builds/DeskboundGods-RC14-Web.zip) · [验收包](../Builds/空碟验收-RC14.zip) · [源码包](../Builds/空碟源码-RC14.zip)

### 什么时候松手

[操作复测](../Builds/Production/Dewfall/RC14-garden.json)与[旧版基线](../Builds/Production/Dewfall/RC13-garden.json)用相同的输入和模拟时钟。1280 × 720、800 × 600 和启用减少动态效果的 1024 × 576 各取 16 个时刻。新版 114 项检查均通过。两版 48 组记录的落点、时刻、出水、余水、空中水滴与田地水量一致。

| 情境 | 观察结果 |
| --- | --- |
| 倾倒 44 步，2.2 秒 | 两碗已经离杯。田里 56,000 单位，空中 8,000 单位。金色段补齐一圈，显示「水够了」。提前一步仍提示停水，没有提前打勾。 |
| 此时松开空格 | 出水即刻为零。杯中还有六碗，5 步后正好浇透。青色弧线只计实际落地的水。 |
| 换到瓶盖，倒 54 步后立刻移向另一畦 | 瓶盖接到最后一段水，达到 80,000 单位。之前的在途水量不算到新田。此时按 Esc，已经离杯的水仍落地，杯回原处。 |
| 对满瓶盖继续倒 | 显示「瓶盖已满」和停水操作。先松鼠标再松空格也会停水。 |
| 减少动态效果 | 不显示飞溅，杯身立即回正。保留落点和水量，模拟结果一致。 |

[杯身角度](../Builds/Production/Dewfall/turn.json)按每 10 毫秒采样一次，三组各 30 次。在同一松键位置，原版直接从 38.62° 回到 0°。新版最大一步 3.40°，170 毫秒回正。连续再按空格和取消后不残留倾斜。分步采样只验证姿态与水量，实际播放流畅度需要在目标机器上复核。

### 提杯时的画面响应

[旧版诊断](../Builds/Production/Dewfall/RC13-study.json)显示拿杯后要重算房屋对台灯的遮挡。新版分开保存无杯、放杯时的明暗，建筑变化时重算。用[同一构建入口的代码](../SourceAssets/Production/Dewfall/shadow.mjs)复查 81 种状态，覆盖拿起、换位、取消、房屋转向、粮仓和驿站落成、移动房屋与重开。[逐点核对](../Builds/Production/Dewfall/shadow.json)的 2,881,008 个值与原版一致。

[RC13](../Builds/Production/Dewfall/RC13-repeat.json) 和 [RC14](../Builds/Production/Dewfall/repeat.json) 各用自己的性能副本。在本机 Windows、RTX 5070、无头 Chrome、1280 × 720 上，每档每种操作各 20 次，单位毫秒。取第 19 快的样本为 P95。拿杯从拖动越过 6 像素计到场景提交，停水从松开空格计到提交停止出水的画面。两版分轮测试，未测物理按键与显示器。

| 操作 P95 | 精细 RC13 → RC14 | 轻量 RC13 → RC14 |
| --- | ---: | ---: |
| 拿水杯 | 20.6 → 4.7 | 19.7 → 4.9 |
| 松开空格停水 | 4.0 → 6.8 | 3.7 → 6.0 |
| 拿铅笔 | 4.3 → 5.0 | 3.9 → 4.7 |
| 拿饼干 | 3.7 → 3.8 | 3.8 → 3.8 |

提杯改善明显。停水和铅笔的尾部耗时有所增加。RC14 在这 160 次操作中最慢一次为 7.2 毫秒。

### 其余复测与交付

- [模拟网络](../Builds/Production/Dewfall/gzip.json)下，20 Mbit/s 和 8 Mbit/s 各五次首次启动，从打开页面到首次提交饼干拖动预览，中位数分别为 4.135 与 6.729 秒。缓存回访为 1.364 和 1.318 秒。首次启动比 RC13 本机记录慢约 0.50 和 0.42 秒。20 次都达到项目的模拟目标。回环地址、gzip 响应，实际托管仍待测。
- [Chrome](../Builds/Production/Dewfall/checks.json) 和 [Edge](../Builds/Production/Dewfall/edge.json) 各过 37 项。[三条路线](../Builds/Production/Dewfall/paths.json)的输入、事件和夜间结果与各自基线一致。另查[过桥](../Builds/Production/Dewfall/crossings.json)、[运镜衔接](../Builds/Production/Dewfall/continuity.json)、[声音与中断](../Builds/Production/Dewfall/front.json)、[嵌入](../Builds/Production/Dewfall/embedded.json)和[循环重开](../Builds/Production/Dewfall/cycles.json)。
- [从解压 Web 包走通 24 个节点](../Builds/Production/Dewfall/complete.json)。普通时钟脚本在 20.8 秒完成第一餐，113.3 秒看见三盏灯，257.1 秒收到邀请，326.6 秒落座，保存[村里的回信](../Builds/Production/Dewfall/live-letter.png)后在 329.4 秒重开。含脚本等待和截图，不能代替首玩时长。
- [实录](../Builds/Production/Dewfall/IntoSpring.mp4)长 39.778 秒，另有 [16 秒浇田片段](../Builds/Production/Dewfall/Spring.mp4)。[并行录制首轮](../SourceAssets/Production/Dewfall/test-output/timing-1798395814350.json)出现 720 毫秒音轨时钟偏差，弃用。原标准下单独[重录](../Builds/Production/Dewfall/reel.json)，48 kHz 双声道 1,867,776 个采样帧连续，四处时间戳偏差最大 128 帧，结尾归零，累计偏差 0 毫秒。无重复的非静音块，[AAC 解码](../Builds/Production/Dewfall/mix-audit.json)无满幅样本。采集使用软件音频输出。994 次画面采样中，间隔 P95 为 41.71 毫秒，开场两次超过 60 毫秒，最长约 100 毫秒。按时间戳重采样为 60 帧视频，不据此判定实机帧率。
- [交付清单](../Builds/Production/Dewfall/release.json)与[离线解压复查](../Builds/Production/Dewfall/review-archive.json)覆盖三段影片、五个画面对照时刻、五种窗口宽度与第一餐。源码包在本机已安装的依赖环境解压重建，产物逐字节一致。[构建与复测](../SourceAssets/Production/Dewfall/README.md)

**待验事项**　[两组首玩](../Builds/首玩核对.html)继续分开使用 R4a 与 S1.1，三短两整和另招 3–5 位的要求保留。Iris Xe、UHD 620 同级实机、真实托管入口、物理音画与手感、授权和参赛披露待核。步骤 13 待验，步骤 19 仅备本地包，未发布或提交。

---

## RC13 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC13**

[直接试玩](../Builds/神明的桌面-空碟-RC13.html) · [实录与结局（含解法）](../Builds/Production/Daylight/index.html) · [体验设计](Tasks/Atelier_S3.md) · [设备复测副本](../Builds/空碟性能复测-RC13.html) · [Web 包](../Builds/DeskboundGods-RC13-Web.zip) · [验收包](../Builds/空碟验收-RC13.zip) · [源码包](../Builds/空碟源码-RC13.zip)

### 点「倾听祈愿」时，游戏多久回应

[交替实测](../Builds/Production/Daylight/arrivals.json) · [计时方法](../SourceAssets/Production/Daylight/arrival-bench.mjs) · [声音与中断测试](../Builds/Production/Daylight/front.json) · [转场实现](../SourceAssets/Production/Daylight/arrive.inc)

本机 Windows、RTX 5070、无头 Chrome、1920 × 1080、缩放 1。两版各启动 12 个全新进程，普通离线入口，不开追踪。每版两个入口各 6 次。下表计时从浏览器收到的点击事件时间戳到首次场景绘制函数返回，包含输入分发。单位为毫秒。

| 观测项 | RC12a | RC13 |
| --- | ---: | ---: |
| 倾听祈愿，中位 | 86.35 | 10.95 |
| 直接看全桌，中位 | 54.10 | 8.65 |
| 两入口合计，中位 | 54.30 | 9.95 |
| 最慢一次 | 159.7 | 14.4 |
| 超过 50 毫秒的次数 | 9 / 12 | 0 / 12 |
| 从打开文件到入口就绪，中位 | 3055.45 | 3132.90 |
| 从打开文件到脚本点击后提交，中位 | 3169.45 | 3148.75 |
| 第一次提交之后，一秒内相邻提交的最大间隔 | 9.0 | 43.3 |

**取舍**　入口准备中位数多花了 77.45 毫秒。标题淡出时也出现了较长的提交间隔。改进集中在接到点击的这一刻，整体启动时间仍接近原版。首次启动音源的中位时间从 101.30 降到 89.75 毫秒。浏览器计时无法说明物理输入、屏幕实际显示或声音到达耳朵的时间。

[设备初始化](../Builds/Production/Daylight/RC12a-construction.json)与静音追踪（[旧版](../Builds/Production/Daylight/RC12a-warm.json) / [本版](../Builds/Production/Daylight/RC13-warm.json)）分别检查声音连接和标题绘制。支持时使用[异步连接默认输出](../SourceAssets/Production/Daylight/voice.inc)，标题在最后几次场景预热中开始合成。另测 10 组共 91 项，包括进入前无声、键盘与鼠标切换静音、存储不可用、减少移动、中断、暂停、输出拒绝与超时恢复。

### 实际操作与整局

- [普通版持续抓放](../Builds/Production/Daylight/sustained.json)单独跑三轮各 30 秒，27 次操作。触发拖动到提交饼干预览 P95 为 6.3 毫秒，最慢 6.4。Esc 到撤下预览最慢 5.8 毫秒。21,577 个相邻提交间隔 P95 为 4.7 毫秒，最大 17.8，按时间重建的进度与暂停存档一致。
- [性能副本](../Builds/Production/Daylight/repeat.json)在 1280 × 720 下测两档各 80 次。按拿饼干、拿铅笔、拿水杯、停止倒水的顺序，精细档 P95 分别为 3.7、4.3、20.6、4.0 毫秒，轻量档为 3.8、3.9、19.7、3.7 毫秒。水杯仍是最慢的一项，精细档峰值 22.1 毫秒。
- [Chrome](../Builds/Production/Daylight/checks.json) 和 [Edge](../Builds/Production/Daylight/edge.json) 各过 37 项。[三条发展路线](../Builds/Production/Daylight/paths.json)的输入、事件与夜间结果保持一致。[三个桥位](../Builds/Production/Daylight/crossings.json)逐帧复查落灯，[六轮循环](../Builds/Production/Daylight/cycles.json)验证重开。[嵌入测试](../Builds/Production/Daylight/embedded.json)覆盖正常、窄窗口、无存储与无 WebGL。
- [从解压的 Web 包进入](../Builds/Production/Daylight/complete.json)，按普通时钟走完 24 个节点。21.2 秒六人分食，81.6 秒交灯，113.6 秒三盏灯亮，257.2 秒收到邀请，326.6 秒落座。另存 [2220 × 1275 回信](../Builds/Production/Daylight/live-letter.png)后于 329.4 秒重开。包含脚本等待、截图与存档检查，不代表首玩时长。混音取样 4,577 次，峰值 0.266，满幅 0，18 次采样间隔大于一个窗长。

### 限速复测

[本机回环限速](../Builds/Production/Daylight/gzip.json)采用 gzip，响应正文 5,501,754 字节，解压后 8,029,093 字节。1280 × 720，按「直接看全桌」并拖动饼干。每档五次独立冷启动，分别再开同一地址验证缓存。下表从打开页面计时，首个预览以场景提交为准，单位为秒。

| 模拟网络 | 入口就绪中位 | 首个预览中位 | 最慢预览 | 预览在目标内 |
| --- | ---: | ---: | ---: | ---: |
| 20 Mbit/s · 80 毫秒 · 首次 | 3.545 | 3.639 | 3.711 | 5 / 5（6 秒） |
| 20 Mbit/s · 80 毫秒 · 回访 | 1.008 | 1.098 | 1.216 | 5 / 5（3 秒） |
| 8 Mbit/s · 150 毫秒 · 首次 | 6.217 | 6.313 | 6.340 | 5 / 5（12 秒） |
| 8 Mbit/s · 150 毫秒 · 回访 | 1.115 | 1.210 | 1.238 | 5 / 5（3 秒） |

20 / 20 次在 1 秒内首次绘出内容。两次确认重开到完成重置分别为 4.6、4.8 毫秒。实际托管的压缩、缓存和嵌入开销待查。

### 交付与边界

[连续实录](../Builds/Production/Daylight/Crossing.mp4)从开场拍至太阳出现，时长约 137 秒。1280 × 720 脚本操作，[采集](../Builds/Production/Daylight/reel.json)获得 3,420 张画面，间隔 P95 为 41.71 毫秒，最大 87.51，按时间戳重采样到 60 帧封装。影片不能用来推断设备帧率。录制专用探针保留软件声音输出，48 kHz 双声道共 6,529,024 个采样帧，位置计数无跳变，非静音块无重复。时间戳 9 处偏差，最大 256 帧，结束时回到零。[AAC 解码检查](../Builds/Production/Daylight/mix-audit.json)无满幅样本。

[交付清单](../Builds/Production/Daylight/release.json) · [解压检查](../Builds/Production/Daylight/review-archive.json) · [打包脚本](../SourceAssets/Production/Daylight/package.py) · [复测说明](../SourceAssets/Production/Daylight/README.md)

Web 包内仅 index.html 与 Three.js 许可。解压源码后复用本机已有依赖，重新构建的游戏与试玩单页逐字节一致。解压验收包后从 Production/Daylight/index.html 进入，检查 320、390、768、1024、1366 五种宽度，键盘切换三段实录，再进入游戏完成第一餐。

**尚未发布。** 步骤 13 的[两组首玩](../Builds/首玩核对.html)仍使用独立冻结版。R4a 三短两整，S1.1 另招 3–5 位。自动操作不计首玩。在 Iris Xe 与 UHD 620 同级设备上按[技术方案 9.7](08_TechnicalDesign.md)复核性能与手感，补实际窗口、扬声器听感、托管页、授权和参赛披露。步骤 19 只备本地包。

---

## RC12a 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC12a**

[直接试玩](../Builds/神明的桌面-空碟-RC12a.html) · [实录与对照（含解法）](../Builds/Production/HearthFit/index.html) · [体验设计](Tasks/Atelier_S3.md) · [设备复测副本](../Builds/空碟性能复测-RC12a.html) · [Web 包](../Builds/DeskboundGods-RC12a-Web.zip) · [验收包](../Builds/空碟验收-RC12a.zip) · [源码包](../Builds/空碟源码-RC12a.zip)

**本机结论**　当前试玩与后续设备复查使用 RC12a。RC12 初测通过常用桥位，追加偏桥时发现两处落灯跳变，已修正并重新打包。旧版与修正版分开存档，以下记录按版本区分。首玩与验收页分开，验收页包含解法。

### 偏桥回归

[前后对照与实录](../Builds/Production/HearthFit/index.html) · [检查脚本](../SourceAssets/Production/Hearth/crossings.mjs) · [改动前](../Builds/Production/Hearth/crossings.json) · [修正后](../Builds/Production/HearthFit/crossings.json)

原有灯柱规则会选较干的一侧。将铅笔横向偏移后，柱子换侧，提灯人的演出仍按原方向抬手。RC12a 让演员先朝相应的柱脚走，镜头跟随实际呈现的位置。固定时步比较同一组键鼠操作，在以下三个桥位各取 13 帧。第一组初试 1.1 和 1.0 时提示有人经过，改到可通行位置才放下。

| 窗口 | 测试条件 | RC12 | RC12a |
| --- | --- | --- | --- |
| 800 × 450 | 轻量，45°，横移 +0.9 | 三处对齐 | 三处对齐 |
| 1024 × 768 | 精细，45°，横移 −1.1 | 第一、二处偏差 1.755、1.866 | 三处对齐 |
| 1600 × 720 | 精细，225°，铅笔掉头 | 三处对齐 | 三处对齐 |

比较安装前一帧的手灯底面中心和紧接着点亮的柱顶锚点。偏桥九次、[常用桥位](../Builds/Production/HearthFit/promenade.json)三次，误差均小于 0.001 个场景单位。所有采样点的模拟步、村民状态与柱子坐标保持一致。另测跟拍中途接管、继续、读档、减少动态和收尾停留。原有 48 项跟拍检查全部通过。取样无法证明所有摆法都合适。

### RC12a 实测

- [直接从解压的 Web 包重玩](../Builds/Production/HearthFit/complete.json)，正常计时的脚本操作覆盖 24 个节点。第 80.7 秒交灯，112.7 秒出现三盏灯，256.5 秒收到邀请，随后接礼、落座、读信，329.3 秒重开。计入等待、检查与截屏时间，无法代表首玩用时。混音压缩器后取到 4,588 个采样窗，峰值 0.271，满幅为零，16 次采样间隔大于一个窗长。
- [Chrome](../Builds/Production/HearthFit/checks.json) 和 [Edge](../Builds/Production/HearthFit/edge.json) 各 37 项，[三条完整路线](../Builds/Production/HearthFit/paths.json)与基准的输入、事件和夜宴一致。另测[网页嵌入](../Builds/Production/HearthFit/embedded.json)、[15 项读档](../Builds/Production/HearthFit/flight.json)及 [22 项剧情与镜头](../Builds/Production/HearthFit/RC12a-journey.json)。[开场画面回归](../Builds/Production/HearthFit/continuity.json)与 RC7 对照，轻量六张完全相同，精细六张各差 3–5 个像素，单通道最多差 2/255。Firefox 五组测试对应 RC12，本次修正版没有复跑 Firefox。
- [独立复测版](../Builds/Production/HearthFit/meter.json)用 F8 导出结果。两档画质共 [160 次操作](../Builds/Production/HearthFit/repeat.json)。精细档拿饼干、铅笔、水杯、松开空格停水的 P95 依次为 5.8、4.1、20.0、6.2 毫秒，轻量档为 6.4、5.6、25.0、3.4 毫秒，最大值 29 毫秒。部分后台测试并行。仅计至 CPU 提交画面，无法推算真实屏幕延迟。下方 RC12 有进桌长帧记录，修正版没有针对进桌改动，需要在目标电脑复查。

### 实录与声音

[提灯片段](../Builds/Production/HearthFit/Lantern.mp4)长 33.493 秒，[本轮实录](../Builds/Production/HearthFit/Crossing.mp4)长 136.801 秒。普通入口、键鼠脚本操作，浏览器提供 3,419 个画面样本，间隔 P95 为 41.71 毫秒，最长 91.65 毫秒，按时间戳重采样为 60 帧封装。影片帧率不代表实际设备帧率，实录只展示至太阳纹。整局另见上面的 24 个节点。

并行测试期间的[首轮录制](../SourceAssets/Production/Hearth/test-output/timing-1798392713889.json)出现最大 384 个采样帧的时间戳偏差，超过 256 的检查限值，未采用该素材。原限值下[单独重录](../Builds/Production/HearthFit/reel.json)检查了 48 kHz 双声道下 6,529,024 个采样帧。时间戳出现 16 处偏差，最大 256 帧，结尾为 0，时钟累计偏移 −2.7 毫秒。位置计数无跳变，非静音块无重复。[AAC 解码回查](../Builds/Production/HearthFit/mix-audit.json)左右声道峰值均为 0.259，满幅样本 0。声音来自 Web Audio 软件输出端，实际扬声器听感待测。

[修正版交付清单](../Builds/Production/HearthFit/release.json) · [解压验收](../Builds/Production/HearthFit/review-archive.json) · [修正版构建](../SourceAssets/Production/Hearth/refit.py) · [打包与交叉核对](../SourceAssets/Production/Hearth/fit-release.py)

源码包解压后用本机已安装的依赖重建，两次游戏单页逐字节一致。Web 包只含 index.html 与 Three.js 许可。验收包解压后从 Production/HearthFit/index.html 开始，检查五种窗口宽度、按键切换对照、短片、游戏入口和第一餐。另附 Production/Hearth 下的 RC12 历史证据。

**发布前仍待核对**　原来的[两批首玩](../Builds/首玩核对.html)由项目负责人安排，R4a 需三短两整，S1.1 另招 3–5 位。分别使用冻结版本，不能混入本次自动操作。依[技术方案 9.7](08_TechnicalDesign.md)在 Iris Xe 和 UHD 620 同级电脑实测画质、操作、冷启动、首灯、接礼与重开。常用浏览器的实际窗口、真实托管页、扬声器听感、授权、参赛披露和赛期工作另核。步骤 13 待验，步骤 19 只完成本地打包。

---

## RC12 历史对照 · 偏桥落灯修正前

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC12**

[直接试玩](../Builds/神明的桌面-空碟-RC12.html) · [实录与对照（含解法）](../Builds/Production/Hearth/index.html) · [体验设计](Tasks/Atelier_S3.md) · [设备复测副本](../Builds/空碟性能复测-RC12.html) · [Web 包](../Builds/DeskboundGods-RC12-Web.zip) · [验收包](../Builds/空碟验收-RC12.zip) · [源码包](../Builds/空碟源码-RC12.zip)

**当时的本地结论**　可在本机体验跟拍和三次交接，已备齐本地包。测试结果适用于下面记录的设备和环境，仍保留两组真人首玩、外部机器和授权等发布条件。

### 三盏村灯

[普通入口短片](../Builds/Production/Hearth/Lantern.mp4) · [全段实录](../Builds/Production/Hearth/Crossing.mp4) · [实机对比](../Builds/Production/Hearth/index.html) · [镜头记录](../Builds/Production/Hearth/promenade.json)

相机从车夫旁边转向村民手里的灯。拉绳可直接点击，关掉台灯后，第一盏村灯亮起时能选择「看看村灯」。跟拍期间相机保留向前走的空间，到对岸时转向柱顶，最后拉开看新亮起来的路。开启「减少镜头移动」时停在全桥机位。

[检查脚本](../SourceAssets/Production/Hearth/promenade.mjs)从普通交互路径喂食、搭桥、照亮车道，然后把光移向麦田。用 1280 × 720、精细画质和固定模拟步收集 19 个关键时刻，完成 48 项检查。三盏灯安装在接力的第 160、400、600 步。比对前一步手灯底面中心与下一步柱顶锚点，三处误差都低于 0.001 个场景单位。交接前可见手灯，完成时只有柱上灯在显示。第一轮预览发现第二盏灯重叠一帧，已修正。结果仅覆盖这条实测桥位。

- 实测中途读档、右键转动、滚轮接管、Esc 退出、再次从手记进入、减少动态和 Home 返回。主动中断后重载不再跟拍，尚在跟拍则延续。脚本检查中段人物投影尺寸、收尾两盏灯的机位及后续停留。
- [首段逐像素复核](../Builds/Production/Hearth/continuity.json)固定种子和视角，1280 × 720 精细与 800 × 450 轻量各测六个时刻。最初让所有苔藓底点下移，改变了全景。改为低机位才延伸底部后，12 帧全部达标。轻量档的六帧与 RC7 逐字节一致，精细档每帧 1–3 个像素有差异，通道变化最高 2/255。字幕、模拟步和绘制数量相同。
- [按钮输入复测](../Builds/Production/Hearth/cues.json)涵盖饼干、嫩芽、车轮与暗灯。并行运行多组浏览器脚本时，[一次记录](../SourceAssets/Production/Hearth/test-output/cues-concurrent.json)停在车轮近景之后。保留原有 910 毫秒时限，加入采样后单独复测，三次回全景约 734–735 毫秒，轻量减少动态直接回全景。并行负载下的延迟仍需在目标设备复核。

### 试玩、资源与设备

[三条路线](../Builds/Production/Hearth/paths.json)合计 48 次输入，340 条事件，输入、事件和夜宴均匹配原来记录。[七组回归](../Builds/Production/Hearth/qa.json)覆盖八种祈愿、过桥、异常、恢复和分支。另有 [23 项画面](../Builds/Production/Hearth/screen.json)、[20 项镜头](../Builds/Production/Hearth/frames.json)、[15 项读档](../Builds/Production/Hearth/flight.json)、[17 项显示与恢复](../Builds/Production/Hearth/display.json)、[网页嵌入](../Builds/Production/Hearth/embedded.json)以及[连续六轮重开](../Builds/Production/Hearth/cycles.json)。

[Chrome](../Builds/Production/Hearth/checks.json) 和 [Edge](../Builds/Production/Hearth/edge.json) 各完成 37 项检查。另以独立临时配置运行 [Firefox 162.0.2](../Builds/Production/Hearth/Firefox/current.json)，五组共 60 项，留存 23 帧，含[夜间灯柱](../Builds/Production/Hearth/Firefox/lantern-20261227T171010874Z/post.jpg)。从 Web 包解压后，文件入口和本机 HTTP 入口各一次，就绪分别花 6.23 和 7.10 秒。检测到不支持 KHR_parallel_shader_compile 的警告。1920 × 1080 的农田和混合路线合计 34 次输入、227 条事件，按同一组整数像素点击时与 Chrome 的事件顺序、时刻和结局一致。对照 1280 宽的原始操作，农田路线取饼、进食、致谢和祈愿中的六个事件晚了一至三步，最多 0.15 秒。以上均为无头浏览器。

[普通入口整局](../Builds/Production/Hearth/complete.json)直接运行解压后的 Web 包，脚本通过指针与按键操作，也会暂停、截屏和读取进度。开场到重开 330 秒，含检查耗时，不代表真人通关时间。第 82.6 秒拉绳交灯，第 114.5 秒记录三盏灯，第 257.5 秒收到邀请，随后接礼、入座、读回信和重开。压缩器后 4,488 个音频采样窗，峰值 0.259，满幅窗 0，52 次间隔超过单窗时长。另行校验实录的连续音轨。

### 打开游戏

用 Chrome 159.0.8154.113 默认画质、1280 × 720，从本地 HTTP 子目录启动，模拟两种网络。分别测试[原文](../Builds/Production/Hearth/startup.json)与 [gzip](../Builds/Production/Hearth/gzip.json)。每组五次新进程，每次再开同址标签验证缓存。下表为从导航开始算起的中位数，单位为秒。「拿起」包含点击进入、按下、移动到有效位置及提交饼干预览。

| 传输 | 网络与往返时间 | 冷启动首次绘制内容 | 冷启动入口就绪 | 冷启动拿起 | 缓存命中后拿起 |
| --- | --- | ---: | ---: | ---: | ---: |
| 原文 | 20 Mbit/s，80 毫秒 | 0.668 | 4.915 | 5.119 | 1.235 |
| gzip | 20 Mbit/s，80 毫秒 | 0.580 | 3.607 | 3.720 | 0.950 |
| 原文 | 8 Mbit/s，150 毫秒 | 0.776 | 8.805 | 8.933 | 1.154 |
| gzip | 8 Mbit/s，150 毫秒 | 0.704 | 6.420 | 6.594 | 1.026 |

20 次冷启动首屏内容最晚 0.824 秒，较快网络拿起最慢 5.263 秒，较慢网络最慢 9.366 秒。20 次暖启动拿起都在 1.29 秒内。HTTP 压缩正文从 8,022,993 减为 5,500,571 字节，解压前后核对一致。真实托管端的压缩、缓存和外层页面还需单测。

### 进桌与操作

[新旧版交替](../Builds/Production/Hearth/pickup.json)各测四次，普通入口，1280 × 720。按下至首个饼干预览提交的中位数由 RC11 的 4.20 毫秒增至 RC12 的 5.95 毫秒。移动时每轮最长提交间隔的中位数由 40.5 降到 29.9 毫秒，RC12 的单次上限为 43.4 毫秒，放下时上限为 28.7 毫秒。样本较少。

[连续抓放](../Builds/Production/Hearth/sustained.json)用本机 RTX 5070，普通离线版，1920 × 1080。三轮各 30 秒，21,520 个相邻绘制间隔，P95 为 4.3 毫秒。两次超过 50 毫秒都在点「直接看全桌」后的第一与第二帧之间，分别为 158.4 和 95.9 毫秒。第一轮同期有一次 158 毫秒长任务。三次存档步数均与重算结果一致。27 次越过拖动阈值到绘制预览，P95 为 8.3 毫秒，最慢 8.5 毫秒。Esc 到撤销预览最慢 5.7 毫秒。上述响应时间截至 CPU 提交画面，不含显示器呈现。

[性能复测版](../Builds/Production/Hearth/meter.json)单独输出数据，支持 F8 导出。复核[切换尺寸](../Builds/Production/Hearth/actions.json)和[两档画质逐项操作](../Builds/Production/Hearth/repeat.json)。窗口 1280 × 720，精细和轻量各四类动作，每类 20 次，合计 160 次，最长 21.2 毫秒。下列为各类操作提交时间的 P95，单位为毫秒。

| 画质 | 拿饼干 | 拿铅笔 | 拿水杯 | 松开空格停水 |
| --- | ---: | ---: | ---: | ---: |
| 精细 | 6.3 | 4.8 | 18.9 | 4.7 |
| 轻量 | 3.7 | 4.2 | 19.0 | 3.3 |

[常规操作](../Builds/Production/Hearth/pacing.json)测了三轮，放下饼干、点近景、回全景三段的最大绘制间隔依次是 20.8、8.3 和 4.7 毫秒。[第二次祈愿](../Builds/Production/Hearth/second.json)的两轮观察中，字幕切换前后最高提交间隔 5 毫秒。整段里另有 51.7 和 59.2 毫秒的间隔，均在约第六秒。 在[持续观察](../Builds/Production/Hearth/settle.json)的两轮各 32 秒里，仅首轮刚进桌有一个 80.3 毫秒提交间隔。18 秒后的最大值分别为 5.4 和 5.6 毫秒。[进桌时钟对照](../Builds/Production/Hearth/entry.json)里，特意将首帧时间戳向前偏移 320 毫秒，旧版 RC7 多走四步，RC12 的误差为零。此项只验证计时，首次进入时的停顿仍需优化和实机复核。

### 画面与声音

[连续实录](../Builds/Production/Hearth/reel.json)从普通版捕获 136.818 秒，1280 × 720，共取到 3,420 帧，采集间隔 P95 为 41.71 毫秒，最长 62.54 毫秒。影片重采样至 60 帧封装，无法据此推算玩家帧率。[提灯片段](../Builds/Production/Hearth/highlight.json)从这段实录截出 33.475 秒。

音轨取自 48 kHz Web Audio 软件输出端。连续计数器检查 6,529,024 个双声道采样帧，无断号，非静音块无重复。时间戳出现 9 处偏差，最大 256 个采样帧，结尾回到 0。音频时钟累计偏移 −1 毫秒。[解码 AAC 回查](../Builds/Production/Hearth/mix-audit.json)两声道峰值均约 0.252，满幅样本 0。这里无法评估扬声器的实际输出和环境听感。

### 本机交付核对

[交付清单](../Builds/Production/Hearth/release.json)记录正式单页、Web、复测、源码和验收包的 SHA-256。Web 包仅含游戏 index.html 和 Three.js 许可。源码包另附构建说明，用本机已安装的依赖从解压的源文件重建，产出的 HTML 与试玩单页逐字节相同。[资源追溯](../Builds/Production/Hearth/sources.json)覆盖运行时的 47 份 Tripo 模型与 15 份声音。[离线验收包复查](../Builds/Production/Hearth/review-archive.json)从解压目录启动，检查五种宽度、九段视频定位、三个窗口下的两组镜头切换、搭桥滑块、三封信与首餐。验收页有解法，首次试玩用游戏单页。

---

## RC11 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 28 日　｜　PC Web · RC11**

[直接试玩](../Builds/神明的桌面-空碟-RC11.html) · [实录与对照（含解法）](../Builds/Production/Bell/index.html) · [体验设计](Tasks/Atelier_S3.md) · [设备复测副本](../Builds/空碟性能复测-RC11.html) · [Web 包](../Builds/DeskboundGods-RC11-Web.zip) · [验收包](../Builds/空碟验收-RC11.zip) · [源码包](../Builds/空碟源码-RC11.zip)

**本地结论**　蓝边碟、嫩芽与村庄分段出现。提示条从铁盒移向碟子时，靠近边缘不再突然换边。独立存档，保留 RC10。本机两种传输方式、两档限速的 20 次冷启动均在 1 秒内首次绘制内容。连续抓放和回信通过本地复核，首次移动途中仍有一次提交间隔超过 50 毫秒。 真人首玩与外部条件待验，暂不发布。

### 第一秒能看到什么

[原版的加载记录](../Builds/Production/Bell/first-RC10B-normal.json)中，第 185 毫秒能读到插画和进度文字，浏览器到第 1164 毫秒才报告画出内容。[逐个试验](../SourceAssets/Production/Bell/first.mjs)发现先画题字、蓝边碟和纯色背景有助于缩短等待。RC11 把村庄与窗灯分别放到真实的第二、第三个准备阶段。没有人为延长停留。

[用环回服务器分段送入游戏原文](../Builds/Production/Bell/curtain.json)，在[萌芽](../Builds/Production/Bell/seed.jpg)、[村庄](../Builds/Production/Bell/daybreak.jpg)和[六人到齐](../Builds/Production/Bell/lamp-stage.jpg)时取景。确认窗口在全员载入后亮起。首两段另测 800×450、360×640 和 568×320，在系统减少动态效果时保持可见且无动画。中途截断模型数据后提示重新加载，点击后同页能进入游戏。分段测试用于检查画面和状态，时间另测。

[不压缩](../Builds/Production/Bell/startup.json)和 [HTTP gzip](../Builds/Production/Bell/gzip.json)各用两档网络仿真。测试地址在本机子目录，用无头 Chrome、1280×720、默认画质，不限 CPU。20 Mbit/s 加 80 毫秒往返，8 Mbit/s 加 150 毫秒往返。每组五次新进程，每次另开同址标签复核缓存。每个进程由脚本在入口可用时点「直接看全桌」，实际越过拖动阈值，等手里的饼干提交。

| 响应与限速 | 首次绘制内容，中位 / 最慢 | 抓起饼干，中位 / 最慢 | 命中缓存后抓起，中位 |
| --- | ---: | ---: | ---: |
| 原文，20 Mbit/s | 0.476 / 0.680 秒 | 4.589 / 4.615 秒 | 0.991 秒 |
| 原文，8 Mbit/s | 0.704 / 0.728 秒 | 8.714 / 8.773 秒 | 1.069 秒 |
| gzip，20 Mbit/s | 0.640 / 0.660 秒 | 3.795 / 4.147 秒 | 1.027 秒 |
| gzip，8 Mbit/s | 0.744 / 0.748 秒 | 6.540 / 6.566 秒 | 1.108 秒 |

20 次冷启动全部在 1 秒内首次绘制内容，抓起在各自 6 秒和 12 秒的目标以内。20 次暖启动全部在 3 秒内抓起。解压后逐字节匹配，响应正文由 8,016,073 降到 5,498,329 字节。gzip 组加载完整游戏较快，但首帧稍晚。本机模型无法反映平台的压缩、外层框架、首次连接和真实硬件响应。相比[前次同机 RC10](../Builds/Production/Firefly/gzip.json)，8 Mbit/s 压缩组首屏中位数从 1.184 秒降到 0.744 秒。两次测试没有交替测量，不能把差值全部归于代码。

### 第一块饼干的路线

[直线移动](../Builds/Production/Bell/ribbon.json)采用真实指针，固定第 120 步。两档分别从铁盒移到蓝边碟，每版每档取 67 个位置。对比的是**相邻位置间提示中心相对鼠标的偏移变化**。这个数可以识别翻边和突然换行，与耗时无关。

| 窗口 | RC10 最大偏移变化 | RC11 最大偏移变化 |
| --- | ---: | ---: |
| 1280×720 | 234 像素 | 9 像素 |
| 800×450 | 207 像素 | 6 像素 |

[逐步查看](../Builds/Production/Bell/index.html#biscuit)可以在两版之间切换。每个位置的落点、可放状态和主提示对应，最终礼物一致。此次沿线浮签未遮住指针和六人面部投影点，面部检查在投影点旁留 5 像素。这项验证只覆盖指定路线。屏幕最顶端仍优先避开光标，可能换边。

### 拿起与放下的时间

第一版调整后，[首拖中位时间](../SourceAssets/Production/Bell/test-output/early-pickup.json)反而升至 37.55 毫秒。浏览器给首个超过阈值的指针事件排队约 24–32 毫秒。[变体试验](../SourceAssets/Production/Bell/test-output/delay-curve-warm-cursor-oldintro-RC11-gesture-RC10.json)中，延后绘制悬停时的两笔闪光能缩短这段等待。变体在并行负载下运行，单次差异不能直接归因，正式比较另起进程。

[最终交替复测](../Builds/Production/Bell/pickup.json)在本机每版启动四个独立的无头 Chrome 进程，1280×720，普通离线入口。第 6 秒开始拖动，14 次移动经过冲突落点和水面，落在碟上。以下各列独立取中位数。

| 毫秒 | RC10 | RC11 |
| --- | ---: | ---: |
| 越过阈值到浏览器分发 | 1.35 | 1.45 |
| 浏览器分发到游戏提交预览 | 11.30 | 4.20 |
| 越过阈值到首次预览 | 12.70 | 5.60 |
| 按下前 60 毫秒到松手，各次最长提交间隔 | 41.70 | 30.75 |
| 松手后半秒，各次最长间隔 | 25.70 | 27.55 |

首个预览的范围为 11.1–15.8 和 4.5–9.0 毫秒。RC11 拖动中仍有一次间隔达 56.1 毫秒，比 RC10 四次中的最大值 49.1 毫秒更长，松手后也未看到稳定改善。所有结果属于本机小样本，时间终点为返回渲染调用，未计显示器延迟。

[1920×1080 持续抓取](../Builds/Production/Bell/sustained.json)用 RTX 5070，三轮各约 30 秒，共 21,564 帧。27 次首个预览中心误差为 0 像素，越过阈值到提交的 P95 为 6.3 毫秒，最大 6.8 毫秒，Esc 到预览消失的 P95 为 6.2 毫秒。相邻提交的 P95 为 4.7 毫秒，最大 13.4 毫秒。浏览器动画回调时间戳另有一次间隔 54.1 毫秒。[早期样本](../SourceAssets/Production/Bell/test-output/early-sustained.json)出现一次 249.7 毫秒的提交间隔，三轮首次进入也偏慢。调整绘制顺序后没有复现，设备复测仍要关注初入全桌和第一次换手。

### 用 F8 查看这台电脑的操作时间

[本机复测副本](../Builds/空碟性能复测-RC11.html)在正式游戏上另外加入观察代码，构建时检查移除观察代码后内容与交付版逐字节一致。以浏览器手势事件时间戳为起点。拿起从移动达到 6 像素起算，终点为带对应物件预览的首次画面提交。停水从倾倒过程中松开空格起算，直到首次提交仍举着杯子且倾倒已关的画面。已经飞出去的水滴允许自然落下。

[动作复测](../Builds/Production/Bell/repeat.json)分别用新浏览器上下文进入普通开场，通过游戏设置选择画质。同一 1280×720 窗口，[精细档实际渲染 1664×936](../Builds/Production/Bell/timing-fine.jpg)，[轻量档 1280×720](../Builds/Production/Bell/timing-lite.jpg)。每个动作各重复 20 次，重新从导出记录中排序核对最慢一项和第 19 项。

| 观察项目 | 精细 P95 / 最慢，毫秒 | 轻量 P95 / 最慢，毫秒 |
| --- | ---: | ---: |
| 拿起饼干 | 3.7 / 5.2 | 3.8 / 5.5 |
| 拿起铅笔 | 4.0 / 5.7 | 4.5 / 5.4 |
| 拿起水杯 | 15.5 / 18.5 | 17.6 / 19.0 |
| 松开空格停水 | 5.9 / 6.0 | 3.3 / 3.6 |

这是同一台独显电脑的短时连续操作。两档都满足本机动作时间试值，不能代替两台集显电脑上的三段 30 秒记录。拿起水杯最慢，集显复测时要同时观察取水村民和杯口水流。[单独核对下载与分组](../Builds/Production/Bell/actions.json)时，4 像素移动和空手空格都没触发计数。前后两种窗口的记录没有混合，未满 20 次的项目在界面提示还差几次。[较长片段](../Builds/Production/Bell/meter.json)保留 7752 次提交间隔，P95 为 4.7 毫秒，最长 47.6 毫秒。

[三轮镜头交接](../Builds/Production/Bell/pacing.json)分别记录松手、主动靠近分食和回全桌时的浏览器回调，三组各自的最大值为 20.9、8.4、4.5 毫秒。[详细跟踪](../Builds/Production/Bell/second.json)中，两个片段最慢都在第 6 秒首拖附近，分别为 50.7 和 58.0 毫秒。第二条线索出现附近最长 5.1 毫秒。[延长到 31 秒以上](../Builds/Production/Bell/settle.json)时只测提交与浏览器长帧，两次最长为 37.6 和 21.7 毫秒。[开场时钟](../Builds/Production/Bell/entry.json)另送入一帧早到 320 毫秒的回调，RC7 多走 4 步，RC11 多走 0 步。

### 整局、运镜与回信

[七组整合回归](../SourceAssets/Production/Bell/QA/RC11-9c67d4c54c/20261227T163106603Z/report.md)覆盖八类祈愿、三条分支、六类打断、失焦与进度恢复。鼠标重复点祭坛只重放一次，重放不改变余粮、信任和储备日光。[农耕、车路、混合三局](../Builds/Production/Bell/paths.json)合计 48 项输入、340 条事件和夜宴状态与保存样本相符。[窄桥](../Builds/Production/Bell/letter-walk.json)仍有七次背粮。另核对[蓝边碟的三种用途](../Builds/Production/Bell/dish.json)、[两岸独立承重](../Builds/Production/Bell/bearings.json)、[交灯前后](../Builds/Production/Bell/pass.json)与[三种回信的保存](../Builds/Production/Bell/mail.json)。

[近景](../Builds/Production/Bell/RC11-journey.json)复查碟边最高对焦点相对终点的高度差，[RC4a 的 0.3696 H](../Builds/Production/Bell/RC4a-journey.json)在本版为 0。[镜头交接](../Builds/Production/Bell/flight.json)核对暂停、跟随、返回和打断，[主动取景](../Builds/Production/Bell/frames.json)另测接管窗口。画面见[举灯](../Builds/Production/Bell/RC11-signal-close.jpg)与[回程](../Builds/Production/Bell/RC11-back-close.jpg)。[相同机位及模拟步](../Builds/Production/Bell/continuity.json)下，两档画质共 12 组三维像素读数与 RC7 对应画面一致。该比较仅含 WebGL 内容，界面、文字、动态过渡另看截图和录像。

[Chrome](../Builds/Production/Bell/checks.json)与 [Edge](../Builds/Production/Bell/edge.json)分别通过 37 项离线检查。[嵌入](../Builds/Production/Bell/embedded.json)包含正常运行、窄窗、禁用存储和无 WebGL 的处理。另有[尺寸](../Builds/Production/Bell/scale.json)、[显示设置](../Builds/Production/Bell/display.json)、[手部操作](../Builds/Production/Bell/hands.json)与[实时按键](../Builds/Production/Bell/live.json)记录。

[解压后的整局](../Builds/Production/Bell/complete.json)用普通时钟、预先知道解法的脚本操作。以下为相对脚本起点的时间。它与剪取开场的录像分别运行，不能作为新玩家的实际过关时长。

| 测试用时 | 发生的事 |
| --- | --- |
| 25.1 秒 | 第一块饼干分给六人 |
| 44.3 秒、73.4 秒 | 空车出发，接回满车六份粮 |
| 84.6 秒、116.6 秒 | 把路交给小灯，三盏都亮 |
| 140.2 秒 | 太阳纹出现 |
| 171.9 秒、205.9 秒、241.1 秒 | 看新门、跟木料进场、看驿站 |
| 260.1 秒、308.2 秒 | 收到邀请、开席 |
| 329.7 秒、331.6 秒、332.5 秒 | 落座、读回信、重开 |

该次浏览器混音分析读取 4536 个窗口，峰值约 0.272，未见触顶。有 45 次间隔大于一个窗口，最长约 0.47 秒，不能用这个采样方式证明全程无中断。

[同页重开](../Builds/Production/Bell/cycles.json)采用固定步长和开启的游戏声音。混合路线热身一局后再完成五局，每局接礼、读信、确认重开。重开用时为 42、40、41、42、41 毫秒。五次检查均为 196 份几何数据、37 张贴图、63 个着色程序、94 个事件监听，未见多余计时器。该项只核对状态重置和资源数量。

### 录制与听感的边界

[首份采集](../SourceAssets/Production/Bell/test-output/timing-1798388455167.json)出现 13 次浏览器音频帧号异常。[请求更大缓冲](../SourceAssets/Production/Bell/test-output/timing-1798388638000.json)后出现 19 次，首尾时钟相差约 38.6 秒，撤销该改动。这两次都没有交付。改用软件输出后，[短测](../SourceAssets/Production/Bell/test-output/timing-1798388665843.json)仍能看到帧号回退。[加入独立位置计数的第一段长测](../SourceAssets/Production/Bell/test-output/timing-1798388873544.json)保留了 12 次帧号异常，但 6,529,024 个采样位置连续。

由此调整录制验收。保留浏览器时间戳和偏差上限，同时在 AudioWorklet 的独立输入逐个核对采样位置，检查帧号恢复、总样本数、首尾漂移和混音中相邻的非静音双声道块。只将游戏混音压缩器的输出写入录音。计数不进入左右声道。[独立测试](../Builds/Production/Bell/counter-check.json)用静音数组分别注入位置重复、少一帧、整块跳过和时钟暂时回退。位置检测能识别前三种异常，时钟回退单列。两个输入隔离，导出仍为静音。详见[采集代码](../SourceAssets/Production/Bell/mix.inc)与[视频验证](../SourceAssets/Production/Bell/reel.mjs)。

- [最终录像](../Builds/Production/Bell/Crossing.mp4)从封面到太阳纹，视频 136.883 秒，AAC 136.899 秒。按时间戳从 3422 个图像样本转为每秒 60 帧，最长采集间隔约 79.2 毫秒。输出帧率不能代替游戏帧率。
- [录制记录](../Builds/Production/Bell/reel.json)里，Chrome 仍有两对帧号回退再追上，最大偏差 128 帧，末尾偏差 0。原始 48 kHz 混音共 1594 个完整的 4096 帧块。独立通道 6,529,024 个采样位置连续，首尾时钟漂移估算为 −1.7 毫秒。混音的 50,999 个非静音双声道块中没有相邻整块重复。位置计数只能核对同一图中传输的顺序，不能保证每个游戏音源本身都没有瑕疵。
- [解码最终 AAC](../Builds/Production/Bell/mix-audit.json)两路峰值约 0.262，未触顶。仅封面开始到 1.325 秒有连续至少 200 毫秒低于 −80 dBFS 的片段，点击倾听在第 1.279 秒。七个场景取样各有信号。该次录制通过软件设备读取游戏混音，扬声器、耳机和主观节奏仍需在目标设备试听。

[来源清点](../Builds/Production/Bell/sources.json)核对 47 项 Tripo 模型和 15 段音频。游戏 8,016,073 字节，SHA-256 为 `9c67d4c54c52cf509fab9fe83939f501ea80aafc633c464c29eaa70d20395c29`。[Web 包](../Builds/Production/Bell/web.json)5,626,752 字节，仅含 index.html 和 Three.js 许可。[源码包解压重建](../Builds/Production/Bell/release.json)使用现有本机依赖，得到的 HTML 与交付版完全一致。[验收包解压复测](../Builds/Production/Bell/review-archive.json)核对五种窗口、八个视频跳转点、开场三幅插画、两个版本的十次饼干画面选择、17 个铅笔落点、日夜比较、三封回信和九张结局照片，最后从验收页离线进入游戏完成第一餐。

**发布前仍待核对**　原来的[两批首玩](../Builds/首玩核对.html)由项目负责人安排，R4a 需三短两整，S1.1 另招 3–5 位。分别使用冻结版本，不能混入本次自动操作。依[技术方案 9.7](08_TechnicalDesign.md)在 Iris Xe 和 UHD 620 同级电脑实测画质、操作、冷启动、首灯、接礼与重开。默认浏览器窗口、Firefox、真实托管页、扬声器听感、授权、参赛披露和赛期工作另核。步骤 13 待验，步骤 19 只完成本地打包。

---

## RC10 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC10**

[直接试玩](../Builds/神明的桌面-空碟-RC10.html) · [实录与搭桥演示（含解法）](../Builds/Production/Firefly/index.html) · [交互设计](Tasks/Atelier_S3.md) · [性能复测副本](../Builds/空碟性能复测-RC10.html) · [Web 包](../Builds/DeskboundGods-RC10-Web.zip) · [验收包](../Builds/空碟验收-RC10.zip) · [源码包](../Builds/空碟源码-RC10.zip)

**本地结论**　黄铅笔的近岸与对岸提示分别检查支撑面，键帽与浮签已调整。三条标准路线、八类祈愿、五局重开、离线试玩和解压复建均通过。本机独立复测的首抓达到时间目标。慢网首屏超过一秒，高负载冷启动与首次拖动偶发停顿仍需复核。 游戏内存档与 RC9a 分开。两组真人、指定设备、正式托管与授权仍待验，暂不发布。

### 两个支点

[操作记录](../Builds/Production/Firefly/bearings.json)用实际指针、E 键和 Esc，在 1280×720 精细档和 800×450 轻量档测试。固定模拟步，比较放下前后的数值。检查 45° 和 225° 的同一座桥，笔尖换向后记号仍落在各自的岸边。退出预览后，确认两枚记号都隐藏。取消时原始状态一致，放下时姿态和桥面判定与预览相同。

- [靠近村子](../Builds/Production/Firefly/grip-1280-near.jpg)时，近岸约 1.29 H、对岸约 0.20 H，只有近岸托住。移向对岸则换成[另一头托住](../Builds/Production/Firefly/grip-1280-far.jpg)。
- [偏到路肩](../Builds/Production/Firefly/grip-1280-lip-2.12.jpg)时，两侧沿笔身的接触长度都超过 0.40 H，近岸横向接触面仍不足。再向路面挪，才会出现[两端稳了](../Builds/Production/Firefly/grip-1280-both.jpg)。路面有村民经过时，按碰撞结果优先显示阻挡信息。
- [整合输入](../Builds/Production/Firefly/hands.json)与[普通时钟](../Builds/Production/Firefly/live.json)另查水杯落点、落水、倾倒、交接中取消、窗口边缘及细调。

### 第一次伸手

先用浏览器跟踪确定是从首次出现文字、徽记到跨过冲突落点的这几帧。详细跟踪本身会增加负载。试验副本中，直接隐藏浮签仍能测到较长间隔。交付版本保留必要的图文，简化小键帽、图标描边和分隔点。

[新旧版交替复测](../Builds/Production/Firefly/pickup.json)采用本机 1280×720 的普通离线入口，分别启动四个全新 Chrome 进程，约第 6 秒抓起饼干，移动 14 次经过冲突位置和水面，在碟上放下。仅在最后一道 WebGL 渲染返回时计时。八次都成功出现「走近看看」。

| 毫秒，四次中位数 | RC9a | RC10 |
| --- | ---: | ---: |
| 首次越过拖动阈值到提交预览 | 17.65 | 17.50 |
| 按下前 60 毫秒至松手，各次最长相邻提交间隔的中位数 | 40.25 | 34.70 |
| 松手后半秒，各次最长间隔的中位数 | 31.20 | 31.50 |

拖动窗口的峰值范围分别为 31.9–48.4 和 30.2–41.3 毫秒。样本少且范围有重叠，改善集中在移动过程中。首次预览和放下的中位数接近，不能据此认为顺畅度在所有机器上一致。

保留异常值。[带逐物件与着色程序记录](../Builds/Production/Firefly/second.json)的两次试验最长为 33.1 和 83.1 毫秒，后者起于约 6.11 秒。[仅观测提交与浏览器长帧](../Builds/Production/Firefly/settle.json)的两次延长试验最长为 40.4 和 33.6 毫秒。「一颗种子」附近最长 5.2 和 5.7 毫秒。尚不能把异常全归于记录器或认为首拖停顿已消失。

[较早版本的同机对照](../Builds/Production/Firefly/entry.json)从 RC7 到 RC10，举轮附近相邻提交的最长间隔从 45.2 降至 5.4 毫秒，第四次撤销后提示出现附近从 60.0 降至 28.4 毫秒。另测早到 320 毫秒的首帧，分别多走 4 步和 0 步。[三轮镜头测试](../Builds/Production/Firefly/pacing.json)测浏览器动画回调，落下时最高 33.4、29.2、29.2 毫秒，靠近和返回各最高 12.6 和 4.3 毫秒。

[1920×1080 连续拖动](../Builds/Production/Firefly/sustained.json)使用 RTX 5070 和硬件加速无头 Chrome，三轮各约 30 秒，21,524 帧。27 次拖动中，达到阈值至出现预览的 P95 为 13.8 毫秒，最大 14.9 毫秒，首个预览中心误差 0 像素。按 Esc 撤销至预览消失的 P95 为 6.1 毫秒。最终画面提交间隔 P95 为 4.7 毫秒，最长 24.3 毫秒。浏览器回调时间戳另有 3 次超过 50 毫秒，最长 62.6 毫秒。三轮重建的步数都与存档相同。以上均未测量物理屏幕的显示延迟。

[独立性能记录工具](../Builds/Production/Firefly/meter.json)在首个 1280×720 片段录到 7754 次间隔，P95 为 4.8 毫秒。其中第 6.16 秒出现一次 82.5 毫秒的峰值，接近上述详细记录的一次异常，仍列入设备复测重点。F8 可查看、下载当前记录。缩窗后继续能单独分段并保留前段，正式游戏不含记录界面。

### 从打开页面到抓起饼干

测试用[同一份游戏](../SourceAssets/Production/Firefly/startup-bench.mjs)通过本机 HTTP 子目录加载。1280×720、Chrome 默认画质、不限 CPU，网络仿真分别为 20 Mbit/s、往返 80 毫秒和 8 Mbit/s、往返 150 毫秒。每组五个新进程，分别再打开同址新标签，核对缓存命中和响应大小。开始计时后，脚本在封面可操作时直接进全桌，实际按下、移动，直到首次提交手里的饼干。这里的标准比只等封面出现多了一次操作。

| 环境 | 限速 | 冷启动中位与最慢 | 抓起达标 | 1 秒内首次绘制内容 | 暖启动中位 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [其他测试并行](../Builds/Production/Firefly/startup.json) | 20 | 7.36 / 10.14 秒 | 1/5 | 1/5 | 1.77 秒 |
| 同上 | 8 | 11.40 / 12.99 秒 | 4/5 | 1/5 | 2.04 秒 |
| [仅测启动](../Builds/Production/Firefly/isolated20.json) | 20 | 4.99 / 5.07 秒 | 5/5 | 4/5 | 1.23 秒 |
| [仅测启动，HTTP gzip](../Builds/Production/Firefly/gzip.json) | 20 | 4.45 / 4.73 秒 | 5/5 | 4/5 | 1.12 秒 |
| 同上 | 8 | 6.88 / 7.01 秒 | 5/5 | 0/5 | 1.16 秒 |

20 Mbit/s 的目标是 6 秒，8 Mbit/s 是 12 秒，各需至少四次达标。五组暖启动全部在 3 秒内完成首次抓起。并行组同时进行其他图形测试，20 Mbit/s 的最慢一轮下载完成后又用了约 2.14 秒到封面就绪。单独运行同一入口时五次都达到抓起目标。保留并行负载结果，尚未把其中的时间分拆到 CPU、GPU 和网络仿真各环节。

本机 HTTP 开启 gzip 后，响应正文从 8,013,043 降为 5,497,245 字节。逐字节核对解压结果和缓存，Web 包本身未更改。20 Mbit/s 单独复测的冷启动中位数相差约 0.53 秒。慢网未做单独运行的未压缩对照，不把两组差异都归功于压缩。**仍需确认最早的画面反馈**。8 Mbit/s 压缩组首次绘制内容的中位数为 1.184 秒，没有一局落在 1 秒内。浏览器首次绘制不等于已经能看见承接故事的画面。平台压缩策略、嵌入页开销和指定电脑均未核实。

### 夜宴、翻信与重开

[在同一页连续重开](../Builds/Production/Firefly/cycles.json)采用混合路线，先热身一局，再完成五局夜宴，每局接礼、读信、回到手记并确认重开。固定步进、开启音频，在确认重开后两次动画回调处记录用时，再等待并回收垃圾。五次重开分别为 56、53、54、53、53 毫秒。每局完整模拟状态都回到起点，回信收起，两个支点标记共用一层。

五次检查均为 196 份几何数据、37 张贴图、63 个着色程序。窗口、文档和画布的输入监听列表相同。页面监听总数稳定在 94，未见累积的定时器。打开重开确认页后活跃音源归零，重开后均为一个环境循环。固定步进不反映实际音乐节奏，此项只核对对象与播放状态。

[解压 Web 包后按正常时钟试玩](../Builds/Production/Firefly/complete.json)，用预先知道解法的自动操作走车路。以下是相对于测试脚本起点的时间，不据此推算新玩家用时。

| 用时 | 画面与进度 |
| --- | --- |
| 21.0 秒 | 第一块饼干分给六人 |
| 41.5 秒、71.0 秒 | 空车去，装六份粮回来 |
| 82.0 秒、113.9 秒 | 交灯，三盏村灯亮齐 |
| 137.0 秒 | 出现太阳纹 |
| 168.9 秒、202.3 秒、237.8 秒 | 看新门、随木料进场、看到驿站 |
| 256.7 秒、305.5 秒 | 收到邀请，开席 |
| 327.4 秒、329.7 秒、330.6 秒 | 落座、读回信、重开到第 0 步 |

本次在混音压缩器后读取 4445 个分析窗口，最大幅值 0.2694，观察到的窗口没有触顶。67 次读数间隔超过一个窗口，最长 0.76 秒，无法据此确认全程声音无中断。这与下方单独录制的 137 秒片段采用不同的验证方式。

### 运镜、声音和交付

[七组整合回归](../SourceAssets/Production/Firefly/QA/RC10-497d16310c/20261227T154034833Z/report.md)包括八类祈愿、重复点击、暂停、失焦、读档与三条结局分支。另查[农耕、车路和混合局](../Builds/Production/Firefly/paths.json)的 48 项输入和 340 条事件，逐条对照历史样本，夜宴状态匹配。[步行背粮](../Builds/Production/Firefly/letter-walk.json)仍有七次卸粮，回信写「一趟趟」。[三条回信](../Builds/Production/Firefly/mail.json)另核对切换和原图保存。

[碟边近景](../Builds/Production/Firefly/RC10-journey.json)的对焦点最高位置与终点的高度差从 [RC4a 的 0.3694 H](../Builds/Production/Firefly/RC4a-journey.json)降至 0。[镜头交接](../Builds/Production/Firefly/flight.json)检查捧碟、祭坛、回全桌、跟随和手动接管时暂停能否保持取景，取消后是否停住。[十二组画面对照](../Builds/Production/Firefly/continuity.json)将 RC10 与 RC7 用同一随机种子和镜头进行比较，只读三维画面。轻量档六组完全一致，精细档六组各有一个像素不同，最大单通道差值 2/255。界面、过渡动画和文字需要另看。

[Chrome](../Builds/Production/Firefly/checks.json)与 [Edge](../Builds/Production/Firefly/edge.json)分别通过 37 项离线检查。[Web 包解压后](../Builds/Production/Firefly/embedded.json)另测普通嵌入、禁存储、窄窗、无 WebGL 时的处理。[尺寸测试](../Builds/Production/Firefly/scale.json)共 50 项。

前两次录制的[第一份](../SourceAssets/Production/Firefly/test-output/timing-1798385372199.json)和[第二份](../SourceAssets/Production/Firefly/test-output/timing-1798385725685.json)记录各有两次音频帧号异常。两次都先重复一次、再跳过一次，分别在约 36 秒和 53 秒出现。两份录制都没有交付。第二次起把图像解码移至录制后，最后每四次浏览器合成取一帧，保留原游戏时钟、混音与连续性检查。

[实录](../Builds/Production/Firefly/Crossing.mp4)从捧碟到出现太阳纹，夜宴与回信另附画面。视频 136.967 秒，音频 136.980 秒。[采集记录](../Builds/Production/Firefly/reel.json)含 3424 帧，最长采集间隔 75.0 毫秒。48 kHz 的 1595 个混音块连续，估算首尾漂移 1 毫秒。视频按时间戳重采样到 60 帧每秒，不能用输出帧率代替游戏帧率。

[来源核对](../Builds/Production/Firefly/sources.json)检查 47 项 Tripo 模型、15 段音频和项目内生成的木板，EN02a 单列为布局。游戏 8,013,043 字节，SHA-256 为 `497d16310cf63509452e8e871657baae289b6f98810a3c1e048f3a9792aaa464`。Web 包 5,625,760 字节，只含 index.html 和 Three.js 许可。[解压源码复建](../Builds/Production/Firefly/release.json)使用工作区已有依赖，生成的 HTML 与交付版逐字节一致。[解压验收包](../Builds/Production/Firefly/review-archive.json)离线核对五种窗口、八个视频跳转点、17 个铅笔落点画面及键盘滑动、昼夜对照、九张结局截图、三种回信与从验收页进入游戏完成第一餐。

**仍待外部验证**　由负责人安排[两批独立首玩](../Builds/首玩核对.html)。R4a 留三个短局与两个完整局，S1.1 另招 3–5 位。两组各用原冻结件。按[技术方案 9.7](08_TechnicalDesign.md)在 Iris Xe 与 UHD 620 同级电脑复核冷启动、抓放、倾杯、跟车、交灯、接礼和切换画质。默认窗口、Firefox、平台嵌入与真实音响设备的体验不能由本机无头 Chromium 外推。素材授权、参赛披露和赛期工作另核对。步骤 13 待验，步骤 19 仅准备本地包。

---

## RC9a 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC9a**

[直接试玩](../Builds/神明的桌面-空碟-RC9a.html) · [游戏实录与回信](../Builds/Production/Postmark/index.html) · [设备复测](../Builds/空碟性能复测-RC9a.html) · [Web 包](../Builds/DeskboundGods-RC9a-Web.zip) · [验收包](../Builds/空碟验收-RC9a.zip) · [源码包](../Builds/空碟源码-RC9a.zip)

**校订结论**　窄桥预设下，七趟背粮都是红头巾独自走完。原信的「一个个」与实际动作不符。[RC9a](../Builds/Production/Postmark/letter-walk.jpg)改为「一趟趟」。[逐字节比对](../Builds/Production/Postmark/correction.json)确认替换这一句中的两个字后，两份 HTML 完全相同。游戏内标识与本地存档沿用 RC9。

[窄桥复跑](../Builds/Production/Postmark/letter-walk.json)从测试预设开始，按固定步长走到接礼、落座和翻信，核对七份食物与七条卸粮记录。第 6000 步挪开橡皮让驿站试车，运粮始终靠步行。[三条常规路线](../Builds/Production/Postmark/paths.json)与[翻信和保存](../Builds/Production/Postmark/mail.json)通过，三张 PNG 与 RC9 逐字节一致。戒备状态下把回礼放回祭坛的文案仍只做了样例验证。

校订后重跑了 [Chrome](../Builds/Production/Postmark/checks.json) 和 [Edge](../Builds/Production/Postmark/edge.json) 各 37 项检查，以及[四种观察入口](../Builds/Production/Postmark/cues.json)、[本机嵌入](../Builds/Production/Postmark/embedded.json)、[复测工具导出](../Builds/Production/Postmark/meter.json)与[资源核对](../Builds/Production/Postmark/sources.json)。[源码解压复建](../Builds/Production/Postmark/release.json)一致，[验收包解压复查](../Builds/Production/Postmark/review-archive.json)通过。下方连续实录、正常时钟整局、镜头与性能数据均为 RC9 原始记录。两组真人、低配笔记本、正式托管、听感、资源授权与赛期工作仍待核实。暂不发布。

## RC9 · 体验与性能基线

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC9**

[直接试玩](../Builds/神明的桌面-空碟-RC9.html) · [实录和夜宴回信](../Builds/Production/Storyseed/index.html) · [交互与运镜](Tasks/Atelier_S3.md) · [设备复测](../Builds/空碟性能复测-RC9.html) · [Web 包](../Builds/DeskboundGods-RC9-Web.zip) · [验收包](../Builds/空碟验收-RC9.zip) · [源码包](../Builds/空碟源码-RC9.zip)

**本轮结论**　接过夜宴回礼后，可查看本局照片、读信并保存。普通入口运输路线跑到落座和重开，三种生计分别按固定步进核对七份食物。上一版「一颗种子」出现时的长间隔在本机两次复测中均缩短。首拖、不同显卡和真人理解度仍需跟进，暂不发布。

### 指针停在左上角时

复现方法为拖饼干上碟，点击「走近看看」，回到全桌时保留原指针位置。麦芽字幕出现约 1.5 秒后，下一枚观察按钮恰好来到鼠标下。旧版在两轮[普通入口](../Builds/Production/Kiln8a/second.json)和两轮[延长观察](../Builds/Production/Kiln8a/settle.json)里都出现了长间隔。把按钮[临时隐藏](../SourceAssets/Production/Storyseed/test-output/hide.json)，或[移走指针、单独关闭悬停滤镜与移动](../SourceAssets/Production/Storyseed/test-output/hover.json)，峰值都降至 5.2 毫秒以内。交付版本保留图文、焦点和悬停换色。

| 本机 1280×720，窗口内最长相邻渲染提交间隔 | RC8a 两次 | RC9 两次 |
| --- | --- | --- |
| [麦芽字幕前 300 至后 600 毫秒](../Builds/Production/Storyseed/second.json) | 6.1、5.9 ms | 4.9、4.9 ms |
| 同组，字幕后 1200 至 2100 毫秒 | 75.2、66.6 ms | 4.9、4.8 ms |
| [延长至约 32.5 秒，观察第二次提示](../Builds/Production/Storyseed/settle.json) | 57.8、63.1 ms | 4.9、5.3 ms |

延长组整段最长间隔分别为 44.2 和 45.4 毫秒，均在首次拖动。普通入口短测另一次在 6.1 秒处录得 48.7 毫秒。19.5 至 21.5 秒内两次最长为 4.9 和 5.0 毫秒。上版性能副本曾单次出现 252.2 毫秒的峰值，本轮未复现。不能据此排除其他机器上的偶发停顿。

[观察入口检查](../Builds/Production/Storyseed/cues.json)覆盖 1280×720 默认运镜和 800×450 减少移动两种设置。饼干、种子、车轮、熄灯的图文和热区均已核对。前三项另测了进入近景和 Home 返回，种子用键盘 Enter 打开。悬停前后位置、大小相同，打开近景未改写固定步进的游戏状态。

### 手感和镜头

- [开场](../Builds/Production/Storyseed/entry.json)在 1920×1080 下对照 RC7 与 RC9。举轮附近最长提交间隔从 46.2 降至 5.2 毫秒，第四次撤销后字幕附近从 55.6 降至 26.8 毫秒。页面报告就绪分别用时 3757.1 和 3935.8 毫秒。另测早到 320 毫秒的首帧时间戳，旧版多走 4 步，新版多走 0 步。
- [连续拖动](../Builds/Production/Storyseed/sustained.json)使用 RTX 5070、硬件加速无头 Chrome、1920×1080，单独运行三次各 30 秒。21,541 帧，27 次拖动和撤销。越过拖动阈值到画出预览的 P95 为 13.3 毫秒，最长 14 毫秒。首次跟手最大误差 0 像素，按 Esc 至预览消失的 P95 为 5.7 毫秒。相邻提交间隔 P95 为 4.6 毫秒，最长 26 毫秒。回调时间戳另有三次超过 50 毫秒，最长 58.3 毫秒。三个暂停存档与重建时钟相符。
- [第一餐](../Builds/Production/Storyseed/pacing.json)另测三轮浏览器动画回调，放下时最长 33.3、20.8、25.0 毫秒，切入和返回分别最高 8.4、4.4 毫秒。以上各组均不含实际显示器呈现延迟。
- [独立复测工具](../Builds/Production/Storyseed/meter.json)在约 32.5 秒内记录 7763 次提交间隔，P95 为 4.6 毫秒，最长 30.2 毫秒。暂停导出、缩窗续玩、第二次导出都保留第一段数据。设备复测可按 F8 查看并下载本地记录，正式游戏无此记录器。

### 三条路线与回信

[回信记录](../Builds/Production/Storyseed/mail.json)使用固定步进，按接礼时的食物来源核对文案和章印。画面覆盖 800×450、1024×768、1280×720 和 1920×1080。键盘与指针可翻面、保存、退出。下载文件与屏幕画布导出的 PNG 一致。翻面前后机位和模拟状态相同，接礼前和重开后不能读取上一次的信。

| 当局 | 六盘加一份回礼 | 回礼来自 | 保存的回信 |
| --- | --- | --- | --- |
| 农耕 | 7 份田里 | 田里 | [麦田](../Builds/Production/Storyseed/reply-farm.png) |
| 运输 | 7 份过桥 | 对岸 | [桥头](../Builds/Production/Storyseed/reply-road.png) |
| 混合 | 3 份田里、4 份过桥 | 对岸 | [同桌](../Builds/Production/Storyseed/reply-mixed.png) |

三次都是双辫子递礼。两次有过桥粮食的局都用了车。当时徒步背粮和戒备状态的文案只做了样例检查。后续窄桥实测与文案校订见上文 RC9a。

### 完整一局

从[Web 包解压后的普通入口](../Builds/Production/Storyseed/complete.json)开始，按正常时钟走运输路线。脚本预知解法，过程中会暂停、截图，还有其他测试同时运行。下表用于核对流程，真人时长与可理解性另验。

| 脚本经过时间 | 观察点 |
| --- | --- |
| 22.5 至 71.8 秒 | [分食](../Builds/Production/Storyseed/Complete/01c-first-meal.jpg)、架桥、[载粮返回](../Builds/Production/Storyseed/Complete/03b-loaded.jpg) |
| 80.1 至 138.6 秒 | [举灯](../Builds/Production/Storyseed/Complete/03c-torch.jpg)、把路交给村灯、第二趟接车、[太阳纹](../Builds/Production/Storyseed/Complete/04a-sun.jpg) |
| 169.8 至 258.3 秒 | [试走新门](../Builds/Production/Storyseed/Complete/04b-gate.jpg)、搬木料、驿站、[月亮信](../Builds/Production/Storyseed/Complete/05-letter.jpg) |
| 306.5 至 327.9 秒 | [布好六盘](../Builds/Production/Storyseed/Complete/07-feast.jpg)、接礼、[第七个座位](../Builds/Production/Storyseed/Complete/09-ending.jpg) |
| 330 至 330.9 秒 | [翻到背面](../Builds/Production/Storyseed/Complete/11-reply.jpg)，下载 [2220×1275 回信](../Builds/Production/Storyseed/live-letter.png)，翻回正面、退出、重开回第 0 步 |

月亮信到布好六盘用时 48.2 秒。真人复测应看玩家能否自行发现关灯、找到回礼和读信，不提前说明解法。

### 关卡、画面与声音

- [七组回归](../SourceAssets/Production/Storyseed/QA/RC9-99141d2a09/20261227T150056047Z/report.md)和[三种生计](../Builds/Production/Storyseed/paths.json)通过。合计 48 次输入、340 条事件，按五位小数核对 R4b，输入、日志和夜宴结果一致。
- [交灯](../Builds/Production/Storyseed/pass.json)检查 38 项，[运镜](../Builds/Production/Storyseed/RC9-journey.json)检查 22 项，[窗口与接管](../Builds/Production/Storyseed/frames.json)检查 20 项。近景切入约 670 毫秒后开始采样，碟边观察窗口内最高焦点与末帧高度差从[历史对照 RC4a](../Builds/Production/Storyseed/RC4a-journey.json)的 0.3693 降至 0。[三维画面对照](../Builds/Production/Storyseed/continuity.json)以 RC7 为基准，比较两档各六帧。每帧有 0 至 4 个像素不同，最大通道差 2，均通过既定阈值。按钮与字幕在画布外单独检查。
- [Chrome](../Builds/Production/Storyseed/checks.json)和[Edge](../Builds/Production/Storyseed/edge.json)各通过 37 项。[本机嵌入](../Builds/Production/Storyseed/embedded.json)覆盖普通与窄窗、存储受限及 WebGL 不可用。
- [连续实录](../Builds/Production/Storyseed/Crossing.mp4)从捧碟到太阳纹，视频 137.050 秒，音频 137.056 秒。[记录](../Builds/Production/Storyseed/reel.json)显示 48 kHz 的 1596 个游戏混音块连续，首尾时钟估算漂移 0.3 毫秒。每三个合成帧取一帧，共采集 4568 帧，最长间隔 62.55 毫秒。按时间戳导出 60 帧每秒。夜宴和回信另附截图。整局另读游戏内混音 4503 次，峰值约 0.264，无满幅读数。55 次读取间隔超过采样窗口，最长 0.531 秒，未覆盖整局的每个采样点。

### 交付范围

游戏 8,011,624 字节，SHA-256 为 `99141d2a09bd21faa16e02d823186aaef5ce7f35ac76fd30076ccb0bd6d1062c`。Web 包 5,625,066 字节，仅含游戏入口与 Three.js 许可。[素材来源清单](../Builds/Production/Storyseed/sources.json)核对了 47 个 Tripo 模型的原始和运行文件、15 段声音及项目内生成的木板。EN02a 是布局记录，单独列出。清单可供整理制作说明，授权与赛期归属仍需单独判断。

[解压源码](../Builds/Production/Storyseed/release.json)后使用本机既有依赖复建，游戏逐字节一致。[解压验收包](../Builds/Production/Storyseed/review-archive.json)离线核对五种宽度、八个视频跳转点、九张结局画面、三封回信、键盘切图、对照滑块和从验收页进入游戏完成第一餐。

**保留事项**　由负责人安排[两组独立首玩](../Builds/首玩核对.html)，R4a 三个短局、两个完整局，S1.1 另找 3–5 位玩家，分别用冻结入口。另需在[指定笔记本](08_TechnicalDesign.md)上复测首次拖动、第二次观察入口、读信与整局帧间隔，覆盖 Iris Xe 及 UHD 620 同级硬件。实际托管、主观听感、素材授权与赛期内工作仍待核实。保持步骤 13 待验，步骤 19 仅做本地包。

---

## RC8a 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC8a**

[直接试玩](../Builds/神明的桌面-空碟-RC8a.html) · [祈愿与交灯实录](../Builds/Production/Kiln8a/index.html) · [交互与运镜](Tasks/Atelier_S3.md) · [独立性能复测](../Builds/空碟性能复测-RC8a.html) · [Web 包](../Builds/DeskboundGods-RC8a-Web.zip) · [验收包](../Builds/空碟验收-RC8a.zip) · [源码包](../Builds/空碟源码-RC8a.zip)

**本轮结论**　运输局从封面到落座、重开已贯通。农耕与混合路线通过固定步进回归。举轮、字幕和第二次祈愿处的停顿在本机对照里缩短。「一颗种子」观察入口出现时仍有 57.8–75.2 毫秒的提交间隔。两组独立真人首玩、指定笔记本和真实托管环境仍待验。暂不发布、不提交。

### 从点击封面到孩子放碟

[开场对照](../Builds/Production/Kiln8a/entry.json)使用 1920×1080 窗口和新的浏览器配置，按「直接看全桌」后四次抓起、移动和撤销。下表前两项为各自窗口内最长的相邻渲染提交间隔。举轮取首次绘制前 240 至后 260 毫秒，字幕取出现前 165 至后 370 毫秒。统计到浏览器提交，不含显示器呈现。

| 普通入口，同一段操作 | RC7 | RC8a |
| --- | ---: | ---: |
| 约第 4 秒，车夫举轮 | 50.5 ms | 5.1 ms |
| 约第 12 秒，第四次撤销后操作字幕出现 | 57.5 ms | 12.2 ms |
| 从导航到首屏报告就绪 | 4226.2 ms | 4181.3 ms |
| 从按下「直接看全桌」到首帧提交 | 6.4 ms | 7.3 ms |

旧版举轮时出现一次着色程序链接，查询编译信息花了 41.8 毫秒。新版把骨骼角色与道具的投影分开，普通组进入游戏后没有新增链接。字幕保留淡入和金色菱形，底板改为深棕色。两个版本从就绪到点击分别等了 75.1 和 282.2 毫秒，无法据此判断首次启动更快。

**时钟校正**　在封面稳定后，定向组人为把首帧时间戳设为点击前 320 毫秒。旧版到暂停时多走 4 步，新版没有多走。普通组中 RC8a 恰好收到早 214.2 毫秒的首帧，也没有多走。[早期草稿的首次试验](../SourceAssets/Production/Tempo/test-output/entry-initial.json)同时模拟旧帧和立即点击，有一次实际等了 328 毫秒才进回调，暂停时落后 2 步。保留这次记录，首次加载后立即点击仍须在其他设备复测。

**画面校验**　[固定操作、随机种子与步数](../Builds/Production/Kiln8a/continuity.json)，800×450 轻量档和 1280×720 阴影档各比较六组。RC7 和 RC8a 的 12 对三维画面逐像素一致。该对照不含 HTML 字幕和按钮，另看[放碟](../Builds/Production/Kiln8a/RC8a-1280-plate.jpg)、[日光操作提示](../Builds/Production/Kiln8a/RC8a-1280-help.jpg)和[夜间重看](../Builds/Production/Kiln8a/RC8a-800-night.jpg)。

### 放下第一块饼干

[试验草稿](../SourceAssets/Production/Kiln8a/test-output/hint-only-second.json)只改了浮签。松手后「走近看看」出现的两次长间隔分别达到 101.6 和 98.1 毫秒。最终版把两者都换成暖白底和棕色压边，保留可放置、会落水、冲突状态的颜色与文字，去掉观察入口弹入动画。

[普通入口两次实测](../Builds/Production/Kiln8a/second.json)在 1280×720 下打开全桌，拖入一块饼干、观察交接、按 Home 返回，再等下一次祈愿。两轮从开始拖动到进入近景，最长间隔分别为 47.9 和 41.9 毫秒，没有复现上述接近 100 毫秒的停顿。仍不能认定每一帧都流畅。

| 时点 | 第一次 | 第二次 |
| --- | ---: | ---: |
| [早期草稿](../Builds/Production/Tempo/second.json)，嫩芽字幕前 300 至后 600 毫秒 | 109.2 ms | 122.3 ms |
| RC8a，同一窗口 | 6.1 ms | 5.9 ms |
| RC8a，字幕后 1200 至 2100 毫秒，出现「一颗种子」 | 75.2 ms | 66.6 ms |

[蓝边碟的交接](../Builds/Production/Kiln8a/dish.json)另用固定步进测试。孩子捧碟、祭坛嫩芽、夜宴回礼仅装配一只 RT01。昼夜和接碟过程中复用同一套光照程序和粗糙度，各自保存发光颜色。新版两轮均未在嫩芽出现时重新链接 RT01 着色程序。后一段间隔与观察按钮出现时间接近，尚未确定因果。

### 连续操作与独立设备复测

- [连续拖动](../Builds/Production/Kiln8a/sustained.json)在本机 RTX 5070、1920×1080、硬件加速的无头 Chrome 上独立运行三轮，每轮 30 秒。共 21,535 帧、27 次抓起与撤销。越过拖动距离至画出跟手预览的 P95 为 14.1 毫秒，最长 14.5 毫秒。首个预览中心与指针的最大误差为 0 像素。按 Esc 至预览消失的 P95 为 5.6 毫秒。相邻提交间隔中位数 4.2 毫秒，P95 为 4.7 毫秒，最长 18.1 毫秒。动画回调时间戳另有两次间隔超过 50 毫秒。三次重建时钟与暂停存档相符，未推算出整步丢弃。
- [放下饼干与镜头转场](../Builds/Production/Kiln8a/pacing.json)用 1280×720 单独采样。三轮放下时的浏览器动画回调最长间隔分别为 37.5、29.2 和 29.1 毫秒。靠近观看最长 12.5 毫秒，回到全桌最长 4.4 毫秒。此处记录的是动画回调，单独与渲染提交统计区分。
- [独立复测副本](../Builds/空碟性能复测-RC8a.html)进入游戏后在本机记录提交间隔。按 F8 或在暂停菜单选择「查看性能记录」，可下载 JSON。失焦、暂停、改变画质或窗口后会重新分段。正式游戏不含这套记录器。它只在本地运行，有额外开销，结果应与普通入口交叉检查。
- [工具检查](../Builds/Production/Kiln8a/meter.json)完成第一餐、[暂停导出](../Builds/Production/Kiln8a/meter.jpg)、继续和缩窗后再次导出。已核对上一段数据保持不变。1280×720 精细档，画面缓冲区 1664×936，时长 32.5 秒。P95 为 4.6 毫秒。唯一一次超过 50 毫秒的提交间隔出现在约第 20.5 秒，为 252.2 毫秒。随后改用[普通版本复测](../Builds/Production/Kiln8a/settle.json)，仅记录渲染提交和浏览器长帧，两个独立浏览器均运行约 32.5 秒。19.5 至 21.5 秒内的最长间隔为 5.1、5.3 毫秒，未复现 252.2 毫秒的峰值。两轮仍在 15.8 秒附近各有一次较长间隔，分别为 57.8 和 63.1 毫秒。后续应重点复测这个时点，同时保留早先的单次峰值。

### 完整一局

从[Web 包解压后的普通入口](../Builds/Production/Kiln8a/complete.json)出发，以正常时钟和键鼠事件走完运输路线。脚本知道解法，过程中有暂停读档、截图，另有浏览器在做回归。这条记录用于验流程。

| 启动后 | 游戏里发生的事 |
| --- | --- |
| 25.3 至 74.4 秒 | [分食](../Builds/Production/Kiln8a/Complete/01c-first-meal.jpg)、架铅笔、照桥，迎接第一车粮 |
| 83.0 至 117.7 秒 | [大胡子举灯](../Builds/Production/Kiln8a/Complete/03c-torch.jpg)，在近景里[拉台灯](../Builds/Production/Kiln8a/Complete/03d-pull.jpg)，看到三盏村灯 |
| 133.0 至 171.6 秒 | 去对岸接车，看[太阳纹](../Builds/Production/Kiln8a/Complete/04a-sun.jpg)、独立回程和[新门](../Builds/Production/Kiln8a/Complete/04b-gate.jpg) |
| 205.6 至 260.5 秒 | [跟着木料走](../Builds/Production/Kiln8a/Complete/04b-timber.jpg)，看驿站、收到月信 |
| 308.6 至 332.3 秒 | 看见[六份餐位](../Builds/Production/Kiln8a/Complete/07-feast.jpg)，接下[回礼](../Builds/Production/Kiln8a/Complete/08-gift.jpg)，330.5 秒[落座](../Builds/Production/Kiln8a/Complete/09-ending.jpg)，332.3 秒重开回第 0 步 |

[立项书](01_ProjectBrief.md)用前 3–5 分钟评估玩家能否看懂村民学会本领，整局含探索约 8–10 分钟，允许提前结束。脚本用时不代表真人体验。此次从月信到布席完毕用了 48.1 秒，首玩应观察玩家能否意识到需要关灯，以及能否找到留给自己的碟子。

### 关卡、视角与输入

- [七组回归](../SourceAssets/Production/Kiln8a/QA/RC8a-4b263bfbaa/20261227T141448720Z/report.md)和[三条路线](../Builds/Production/Kiln8a/paths.json)通过。农耕、运输、混合合计 48 次输入和 340 条事件。按五位小数与 R4b 比较，输入、日志和夜宴结果相同。
- [交灯](../Builds/Production/Kiln8a/pass.json)的 38 项检查包括左右键接管、太阳纹拾取与取消、及时和稍后移灯。[镜头与祈愿](../Builds/Production/Kiln8a/RC8a-journey.json)通过 22 项，[窗口与手动接管](../Builds/Production/Kiln8a/frames.json)通过 20 项。碟边近景从切入约 670 毫秒后开始采样，取观察窗口内的最高焦点减去最后一个焦点的高度。[RC4a](../Builds/Production/Kiln8a/RC4a-journey.json)单独运行时差值为 0.3694，RC8a 为 0。旧版在[并行试跑](../SourceAssets/Production/Kiln8a/test-output/RC4a-concurrent.json)时只采到 0.1476，未达到复现阈值 0.29。保留原脚本和阈值，仅将旧版改为单独运行。
- [Chrome](../Builds/Production/Kiln8a/checks.json)和[Edge](../Builds/Production/Kiln8a/edge.json)各通过 37 项。[本机嵌入](../Builds/Production/Kiln8a/embedded.json)覆盖普通、窄窗、禁用存储和无 WebGL。真实平台仍待验。
- 整局从游戏内混音读取 4491 次，峰值约 0.264，采样窗口内未读到满幅。50 次读取间隔超过窗口长度，最长约 0.451 秒，无法据此判定整局连续性。

### 录制与声音

前两次长录制的混音采集器分别报告 4 次和 8 次不连续，均弃用。另试的 2048 帧输出缓冲配置没有取得音频块，已撤回。最后只降低录屏取帧频率，每三个合成帧采一帧。游戏时钟、原混音和连续性断言保留。[连续实录](../Builds/Production/Kiln8a/Crossing.mp4)使用普通游戏入口，从捧碟到出现太阳纹。视频 137.000 秒，音频 137.011 秒。48 kHz 游戏混音的 1595 块连续，首尾时钟漂移估算 0.7 毫秒。[采集记录](../Builds/Production/Kiln8a/reel.json)包含 4566 个合成画面，最长采集间隔 91.7 毫秒，依时间戳导出 60 帧每秒。视频的输出帧率不用于评估游戏运行速度。

### 本地交付

正式游戏共 7,995,225 字节，SHA-256 为 `4b263bfbaaa93d86eef7d4ed93953e3c56f000258e844181f2b6680dd4f00b6d`。Web 包 5,618,700 字节，仅含游戏入口与 Three.js 许可。[解压源码复建](../Builds/Production/Kiln8a/release.json)使用已安装的本机依赖，生成的游戏与交付文件逐字节一致。[解压验收包](../Builds/Production/Kiln8a/review-archive.json)另测五种宽度、八个视频跳转点、键盘切图、前后对照、昼夜截图和从验收页进入游戏完成第一餐。

本轮准备早期草稿时误写了 RC4a 制作目录。已用其原始源码包、Web 包与验收包恢复构建脚本、两份游戏页面和清单，逐项核对原包字节及[历史交付哈希](../Builds/Production/Glaze/release.json)。RC4a 为历史对照。R4a 与 S1.1 冻结首玩件未变动。

**保留事项**　由负责人另行组织[两组真人首玩](../Builds/首玩核对.html)。R4a 保留三个短局、两个完整局，S1.1 另找 3–5 位，人员不混用。未看过解法的玩家从冻结入口进入。RC8a 脚本与性能副本均不代替首玩。按[技术方案](08_TechnicalDesign.md)继续在 Iris Xe 及 UHD 620 同级笔记本上验证。实际托管、主观听感、资源使用权与赛期内工作仍需复核，不据此提交。

---

## RC7 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC7**

[直接试玩](../Builds/神明的桌面-空碟-RC7.html) · [交灯前后与连续实录](../Builds/Production/Wick/index.html) · [交互与运镜](Tasks/Atelier_S3.md) · [Web 包](../Builds/DeskboundGods-RC7-Web.zip) · [验收包](../Builds/空碟验收-RC7.zip) · [源码包](../Builds/空碟源码-RC7.zip)

**本机结论**　普通入口可完成一局并重开。两组真人首玩、指定低配机和实际托管环境仍待验。仅准备本地文件，暂不发布。首次体验直接进入游戏，验收页含解法与结局。

### 第一车卸粮时就能交灯

[两种做法的 38 项检查](../Builds/Production/Wick/pass.json)使用同一套运输配置和每秒 20 步的模拟。两组均在第 3242 步收到举灯信号。对照的是两种玩家选择，时差不能当作所有玩家升级前后的平均收益。

| 操作 | 村民的回应 |
| --- | --- |
| [卸粮时点拉绳](../Builds/Production/Wick/early-pull-hover.jpg)，三盏村灯亮起后开台灯并把光移向田里 | 第二趟由村灯全程照路。第 4824 步完成独立运粮，开始建驿站。第 6624 步发出邀请。 |
| 等举灯信号后 230 步再将台灯挪到田里 | [手记](../Builds/Production/Wick/late-note.jpg)说明这趟仍借过光。村民已经会点灯，下一趟才真正独立。第 5948 步独立运粮，比上一组晚 1124 步，即 56.2 秒。 |

[交灯前](../Builds/Production/Wick/early-two.jpg)与[交灯后](../Builds/Production/Wick/early-give.jpg)同机位对照。1280×720 以外，800×450、1024×768 和 1920×810 也都在画面内点击拉绳并核对开关状态。太阳纹能选取、拖动，Esc 取消后仍保留。从驿站近景按住右键向右拖 20 像素、向下拖 10 像素，水平角从 −136° 到 −139.8°，俯角从 33° 到 34.6°。

[对岸转弯](../Builds/Production/Wick/sweep.json)核对固定路线连续 309 步，车身最大单步转角由 180° 降为 5.82°，单步位移由 1.32 降为 0.0663 个标准身高。对灯柱、底座、铁盒和帮手估算的最小间距均为正。手把按参考点计算，无逐顶点碰撞结论。[装粮](../Builds/Production/Wick/early-load.jpg) · [退车](../Builds/Production/Wick/early-cart1112.jpg) · [转身](../Builds/Production/Wick/early-cart1137.jpg) · [返程](../Builds/Production/Wick/early-return.jpg)

### 一局实测和节奏判断

[普通入口整局记录](../Builds/Production/Wick/complete.json)来自本地 Web 包解压的 index.html。脚本按正常时钟操作，含截图与暂停读取，途中另有回归任务。下表记录观察时刻，游戏事件本身可能更早发生。与上面的固定步长对照分开计时。

| 观察时刻 | 开局后秒数 |
| --- | --- |
| [分食](../Builds/Production/Wick/Complete/01c-first-meal.jpg)、搭桥、借台灯照路 | 22.8、25.9、34.2 |
| [空车](../Builds/Production/Wick/Complete/03a-empty.jpg)、[满载](../Builds/Production/Wick/Complete/03b-loaded.jpg)、[举灯](../Builds/Production/Wick/Complete/03c-torch.jpg) | 43.1、73.5、81.1 |
| [交灯](../Builds/Production/Wick/Complete/03d-pull.jpg)、[传灯](../Builds/Production/Wick/Complete/04a-relay.jpg)、[三盏灯亮起](../Builds/Production/Wick/Complete/04a-three.jpg) | 84.0、96.1、116.0 |
| [接车](../Builds/Production/Wick/Complete/04a-dock.jpg)、[太阳纹](../Builds/Production/Wick/Complete/04a-sun.jpg)、[第二车回家](../Builds/Production/Wick/Complete/04a-return.jpg) | 132.2、139.9、154.2 |
| [新门](../Builds/Production/Wick/Complete/04b-gate.jpg)、[送木料](../Builds/Production/Wick/Complete/04b-timber.jpg)、[驿站](../Builds/Production/Wick/Complete/04c-station.jpg) | 171.6、205.6、240.6 |
| [月信](../Builds/Production/Wick/Complete/05-letter.jpg)、[夜宴](../Builds/Production/Wick/Complete/07-feast.jpg)、[接礼](../Builds/Production/Wick/Complete/08-gift.jpg)、[落座](../Builds/Production/Wick/Complete/09-ending.jpg)、重开 | 260.2、308.4、310.5、329.8、331.5 |

[立项书](01_ProjectBrief.md)与[玩法设计](03_GameDesign.md)把 3–5 分钟用于检验能否看懂村民学会本领，完整探索约 8–10 分钟，允许提前到达结局。此次在 132.2 秒已确认村民掌握点灯，171.6 秒已独立运粮并动工，329.8 秒落座。脚本熟悉解法，不代表真人看懂所需时间。

RC6 的脚本从看村灯到试门约 112 秒。这一局相隔 75.5 秒，其间能选择接车、看太阳纹和跟着回程车。月信至看座位仍相隔约 48 秒。要看首玩者是否主动关灯、是否发现村民在布席、是否知道哪份回礼属于自己。没有强制抢镜或按时间自动通关。

### 本机技术复核

- [三轮首餐采样](../Builds/Production/Wick/pacing.json)在 1280×720 单独运行。首次投放周围的最大浏览器动画回调间隔分别为 50.1、29.1、25.1 毫秒。推近最长 8.4 毫秒，返回最长 4.6 毫秒。首次投放仍有单帧波动。[着色器记录](../Builds/Production/Wick/material.json)显示落点无新增链接。不能据此推算低配机性能。
- [连续抓取](../Builds/Production/Wick/sustained.json)在本机 RTX 5070、1920×1080、硬件加速的无头 Chrome 中测了三段各 30 秒。共提交 21,457 帧，27 次抓起预览均投影到指针下并成功撤销。首个越过拖动距离的鼠标事件至该帧提交，中位数 4.1 毫秒、P95 为 12.7 毫秒、最长 15 毫秒。撤销至预览消失的 P95 为 6 毫秒。测量截止于渲染提交，不含显示器呈现和真实鼠标延迟。
- 三段提交间隔的总体 P95 为 4.7 毫秒。每段开头的动画回调间隔依次为 54.1、62.5、54.2 毫秒。第一段和第三段在约 12.1 秒第四次拖动时，各出现一次 50.9 毫秒提交间隔，原因待查。三段都没有超过 100 毫秒的间隔。按时钟规则重算均无整步丢弃，步数与暂停快照一致。这组抓起后取消，与 720p 的实际放下分开统计。
- [七组回归](../SourceAssets/Production/Wick/QA/RC7-3ccc1befc3/20261227T132334116Z/report.md)覆盖祈愿、分支、异常与恢复等场景。[三条路线](../Builds/Production/Wick/paths.json)共 48 次输入、340 条事件。以五位小数比较，输入、日志和夜宴结果与 R4b 一致。[祭坛重看](../Builds/Production/Wick/linger.json)与[八种供物](../Builds/Production/Wick/captions.json)另有复核。
- [Chrome](../Builds/Production/Wick/checks.json)和 [Edge](../Builds/Production/Wick/edge.json)各 37 项离线检查。[窗口与接管](../Builds/Production/Wick/frames.json) 20 项，[手势](../Builds/Production/Wick/hands.json) 32 项，[普通入口操作](../Builds/Production/Wick/live.json) 11 项。[本地跨源嵌入](../Builds/Production/Wick/embedded.json)覆盖正常、无存储、窄窗口及缺少 WebGL 的入口。未在实际平台运行。
- 整局脚本读取 4513 个游戏内混音窗口，峰值 0.268，未见满幅。49 次读数间隔超过分析窗口，最长 0.52 秒。分析读数有空档，无法证明整局无断音。[另一次连续实录](../Builds/Production/Wick/Crossing.mp4)长约 2 分 17 秒，举灯近景从约 78 秒开始，拉绳约在 80 秒。[实录采集](../Builds/Production/Wick/reel.json)记录 6848 个合成画面，按时间戳重采样为每秒 60 帧。最长采集间隔约 125 毫秒，不代表游戏帧率。该段 48 kHz 混音的 1595 个音频块连续，首尾漂移估算约 1 毫秒。
- 游戏 HTML 共 7,994,520 字节，SHA-256 为 `3ccc1befc3149db7f4cfa7ceae6c540135c4cc63fa24bd5b9b6c852251f8c396`。Web 包 5,618,425 字节，根目录有 index.html，附 Three.js 许可。[源码复建](../Builds/Production/Wick/release.json)使用已安装依赖，从解压目录构建出逐字节一致的游戏。[验收包复测](../Builds/Production/Wick/review-archive.json)核对五种宽度、八个跳转点、键盘切图、昼夜对照滑杆与九张整局画面，并从验收页进游戏完成第一餐。

### 发布前保留

负责人分别组织 [R4a 三个短局和两个完整局、S1.1 另 3–5 位首次玩家](../Builds/首玩核对.html)。沿用冻结入口，RC7 体验观察另记。指定低配机、实际托管与听感、素材使用权及比赛期间新增工作仍须复核。尚未发布或提交。

---

## RC6 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC6**

[直接试玩](../Builds/神明的桌面-空碟-RC6.html) · [桥上有光与整局画面](../Builds/Production/Harbor/index.html) · [交互与运镜](Tasks/Atelier_S3.md) · [Web 包](../Builds/DeskboundGods-RC6-Web.zip) · [验收包](../Builds/空碟验收-RC6.zip) · [源码包](../Builds/空碟源码-RC6.zip)

**判断**　本机可完整试玩，保留步骤 13 真人验收，未发布、未投稿。本节保留当时的 RC6 记录。上一轮 [RC5 的对照资料](../Builds/Production/Passage/release.json)保留。RC5b 发现了浮签遮字且录像采样未通过，未作为交付版。

### 玩家看见了什么

| 复查位置 | 结果 |
| --- | --- |
| [停在祭坛](../Builds/Production/Harbor/linger.json) | 双击后停住指针。空碟、种子各取四帧，字幕八次均清晰可见。[RC5b](../Builds/Production/Yard/linger.json) 相同操作八次中有七次被浮签遮住。 |
| [八种愿望](../Builds/Production/Harbor/captions.json) | 每种都按两次祭坛，只记录一次重播。核对字幕关键词、供物和已经满足的愿望。重看不改变食物、日光、壁画、致谢或信任。 |
| [近景](../Builds/Production/Harbor/RC6-journey.json) | 22 项检查。以视线目标高度衡量，碟边到位时继续下沉的幅度从 [RC4a](../Builds/Production/Harbor/RC4a-journey.json) 的 0.3693 个标准身高降到 0。空车、六份粮、举灯和传灯按实际进度出现。 |
| [窗口与接管](../Builds/Production/Harbor/frames.json) | 20 项检查。800×450、1024×768、1366×768、1920×1080、1920×810 均能看清桥头、车和车夫。复核关闭提示后从手记主动看、途中打断、Esc 回桌、暂停和刷新。 |
| [河岸机位](../Builds/Production/Harbor/workbench.json) | 两版各 12 张停车与搭建画面。转场切到河岸再推近，检查往返镜头没有扫过中间的 136°。旋转驿站预览并取消，原位置与朝向保持不变。第 7562 步驿站完成，月信照常出现。 |
| [停车位置](../Builds/Production/Harbor/side-poses.json) | 每秒检查 20 步，按车厢、车把和车轮的俯视包围框与人物圆形轮廓估算。运输与混合各自从[旧版](../Builds/Production/Harbor/base-poses.json)的 1462 步重叠减到 0。最近约 0.334 个标准身高。这项测试只覆盖固定路线和近似轮廓。 |

### 从解压到再开一局

从 [Web 包解压后进入](../Builds/Production/Harbor/complete.json)，由脚本通过鼠标、键盘和界面提示操作。走运输路线，使用正常时钟，暂停读取进度，不写入游戏状态。到落座用时 **6 分 16 秒**。原先拿 3–5 分钟与整局时长比较有误，该时间用于检验前段核心体验。这一局选择了多个近景，含暂停和截图。它不能代表首次玩家时长，也未用加速来压短。

| 关键时刻 | 实测经过时间 |
| --- | --- |
| [第一餐](../Builds/Production/Harbor/Complete/01c-first-meal.jpg)和搭好铅笔 | 23.0 秒，25.8 秒 |
| [空车](../Builds/Production/Harbor/Complete/03a-empty.jpg)和[装满六份粮的车](../Builds/Production/Harbor/Complete/03b-loaded.jpg) | 43.8 秒，73.3 秒 |
| [举灯](../Builds/Production/Harbor/Complete/03c-torch.jpg)和[桥边传灯](../Builds/Production/Harbor/Complete/04a-relay.jpg) | 92.4 秒，107.5 秒 |
| [试门](../Builds/Production/Harbor/Complete/04b-gate.jpg)和[工地](../Builds/Production/Harbor/Complete/04c-station.jpg) | 219.1 秒，287.6 秒 |
| [月信](../Builds/Production/Harbor/Complete/05-letter.jpg)、[夜宴](../Builds/Production/Harbor/Complete/07-feast.jpg)、[接礼](../Builds/Production/Harbor/Complete/08-gift.jpg) | 306.6 秒，354.5 秒，356.6 秒 |
| [落座](../Builds/Production/Harbor/Complete/09-ending.jpg)和重新开局 | 375.9 秒，377.6 秒 |

**节奏风险**　传灯到试门的两次主动观察之间相隔约 112 秒。其间村民继续运粮。首次玩家有没有注意到车次和材料变化、是否感觉只能等待，需要单独观察。

[三轮帧间隔](../Builds/Production/Harbor/pacing.json)在本机 1280×720 执行，另一个浏览器同时在跑整局。投放第一块饼干时，三轮最长间隔分别为 50、29.2、29.1 毫秒。推近和返回最长分别是 12.5 和 4.4 毫秒。投放仍有单帧波动。[光照检查](../Builds/Production/Harbor/material.json)显示首次落点无额外着色器链接。此处统计浏览器动画回调间隔，不能外推到低配机帧率。

整局的游戏内混音读取 5195 个分析窗口，观测峰值 0.264，未在这些窗口中看到满幅样本。有 40 次读取间隔超过窗口长度，最长 0.672 秒，不能据此判断全程无断音。

[连续实录](../Builds/Production/Harbor/Crossing.mp4)从捧碟到点起村灯，用时约 1 分 50 秒。另一次普通入口的脚本操作采集了 5489 个合成画面，按时间戳重采样为每秒 60 帧。最长采集间隔 137.5 毫秒，不能当作游戏帧率。[本段采集记录](../Builds/Production/Harbor/reel.json)中，48 kHz 原声的 1276 个声音块连续，首尾估算漂移 1 毫秒。仅对应这一段游戏内混音。

### 可以复测的范围

[七组回归](../SourceAssets/Production/Harbor/QA/RC6-0a64be0632/20261227T130355597Z/report.md)包括十四个过桥案例、危机、祈愿、不同建造顺序、暂停、恢复和普通入口。[主线](../Builds/Production/Harbor/paths.json)核对农耕 12 次输入和 81 条事件，运输 14 次和 113 条，混合 22 次和 146 条。每组记录按五位小数比较，输入、事件和夜宴结果均与 R4b 对照相符。

[Chrome](../Builds/Production/Harbor/checks.json) 与 [Edge](../Builds/Production/Harbor/edge.json) 各 37 项。[键鼠操作](../Builds/Production/Harbor/hands.json) 32 项，[普通入口](../Builds/Production/Harbor/live.json) 11 项，[画面](../Builds/Production/Harbor/screen.json) 23 项，[镜头接续](../Builds/Production/Harbor/flight.json) 15 项，[显示与恢复](../Builds/Production/Harbor/display.json) 17 项，[显示缩放](../Builds/Production/Harbor/scale.json) 50 项。实测 [Web 包嵌入](../Builds/Production/Harbor/embedded.json) 81 项，含普通、窄窗、无存储、无 WebGL。测试服务器只在本地运行。

[构建清单](../Builds/Production/Harbor/build.json)记录 47 件模型。游戏 HTML 共 7,988,731 字节，SHA-256 为 `0a64be06321ce3d7d35f042cf5d15f44c98897baf274c3fe49b37d25eabe52b4`。Web 包 5,616,395 字节，根目录有 index.html，并附 Three.js 许可。[解压源码复建](../Builds/Production/Harbor/release.json)使用本地已安装依赖，游戏文件逐字节一致。[离线验收包](../Builds/Production/Harbor/review-archive.json)核对五种宽度、六个视频跳转点、方向键切图、供物、工地与九张整局截图，最后从验收页进入游戏并完成第一餐。

### 发布前保留

仍由负责人分别组织 [R4a 与 S1.1 首玩](../Builds/首玩核对.html)。保留 R4a 三个短局和两个完整局，S1.1 另找 3–5 位首次玩家。重点看能否从供物读懂意图，能否主动发现镜头，在等车时有没有失去方向，能否理解结局回礼。RC6 的自动操作和作者试玩均不能替代。指定低配机、真实托管环境、实际听感、素材使用权与比赛期间新增工作仍待核实。旧版 Firefox 记录不作为本版结论。

**RC6 体验观察**　以下仅用于复核新镜头，不改动两套冻结首玩的流程或评判标准。未体验过的玩家直接从游戏进入，避免事先看到含解法的验收页。观察时先不提醒，结束后再问。

| 记录时机 | 留下的证据 | 结束后可以问 |
| --- | --- | --- |
| 第一次在祭坛前停住 | 记下看到的供物、说的话、接着拿起的东西 | 你觉得他们刚才在等什么？ |
| 第一次看见回程车 | 记录有没有选择近景，是否认出粮食，怎样回全桌 | 这次过桥和上一次有什么变化？ |
| 传灯结束到试门 | 分开记录主动观察、试别的办法和没有操作的时长，标出最后一次看懂进展的时点 | 哪一刻你开始不知道还能做什么？ |
| 驿站近景和落座 | 记录主动退镜、减少镜头移动、误点或找不到返回的位置 | 哪一处你希望停久一点，哪一处你想直接跳过？ |

若传灯后玩家主动看车、看人、尝试布置，保留这些选择。若多次出现找不到下一件事的停顿，优先检查能否从车次、木料和地线读出进展，并单独比较缩短重复运输后是否仍看得懂因果。

---

## RC4a 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC4a**

[直接试玩](../Builds/神明的桌面-空碟-RC4a.html) · [第一餐与整局画面](../Builds/Production/Glaze/index.html) · [交接设计](Tasks/Atelier_S3.md) · [Web 包](../Builds/DeskboundGods-RC4a-Web.zip) · [验收包](../Builds/空碟验收-RC4a.zip) · [源码包](../Builds/空碟源码-RC4a.zip)

**本机结论**　可以完整试玩并复查。下列数据对应同一份 RC4a 游戏单页，浏览器操作由脚本执行。步骤 13 保留真人待验，暂不发布或投稿。RC3 和 RC4 的历史数据仅用于对照。

### 第一块饼干落下时

- [松手前后对比](../Builds/Production/Glaze/material.json)中，RC4 首次在碟面放下饼干时触发 2 次着色器编译和 1 次程序链接，RC4a 均为 0。盒边、碟上与篮中的饼干共用光照程序，保留三份独立材质。[傍晚同屏](../Builds/Production/Glaze/RC4a-evening.jpg)之后，验证六人分食与六份救济粮分别记账。
- 普通入口、不录屏的三个放下动作窗口内，最长帧间隔从 [RC4 的 108.4、45.8、50 毫秒](../Builds/Production/Offering/pacing.json)变为 [RC4a 的 50、25、25 毫秒](../Builds/Production/Glaze/pacing.json)。这轮主动靠近的最长间隔 12.6 毫秒，回全桌 4.3 毫秒。三次取样仍有慢帧，开启[额外性能分析](../Builds/Production/Glaze/drop-diagnostic.json)时还会出现超过 100 毫秒的间隔。本机结果无法保证其他设备的帧率。
- [约 24 秒带原声实录](../Builds/Production/Glaze/FirstMeal.mp4)从普通入口进入，保留游戏原始混音，按时间戳导出 1280 × 720、每秒 60 帧。[采集记录](../Builds/Production/Glaze/reel.json)中两次较长的画面采集间隔为 67 和 125 毫秒，视频和音频时长差 9 毫秒。
- [Chrome](../Builds/Production/Glaze/checks.json) 与 [Edge](../Builds/Production/Glaze/edge.json) 各完成 37 项相同的交接和镜头检查。另测[拖动、倾倒、转向和越界](../Builds/Production/Glaze/hands.json) 32 项、[普通入口鼠标和键盘操作](../Builds/Production/Glaze/live.json) 11 项。[近景固定步长记录](../Builds/Production/Glaze/RC4a-close-probe.json)中，从碟上放下到分食为 81 步，约 4.05 秒。

### 从开场到结尾

从 [Web 压缩包](../Builds/Production/Glaze/web.json)解压，以普通时钟、脚本鼠标和键盘操作跑完[整局](../Builds/Production/Glaze/complete.json)。第 21.8 秒暂停时已分食，搭桥、借灯后第 388.6 秒收到夜宴邀请，436.6 秒开席，438.7 秒已接过回礼，458.4 秒确认入席，460.1 秒重开且库存、桥梁、邀请归零。这条路线到结尾约 7 分 38 秒，仍需关注首次游玩中的等待感。游戏混音器后读取 6,392 个分析窗，峰值 0.269，满幅窗为 0。相邻读数有 42 次间隔大于一个分析窗，无法覆盖每一瞬间。

[七组回归](../SourceAssets/Production/Glaze/QA/RC4a-9bf247c031/20261227T121504549Z/report.md)覆盖八种祈愿、十四个过桥场景、分支、暂停、刷新和异常。[三条路线](../Builds/Production/Glaze/paths.json)的 48 次输入、340 条事件与夜宴结果均匹配 R4b 参照。另有 [23 项画面](../Builds/Production/Glaze/screen.json)、[15 项镜头接续](../Builds/Production/Glaze/flight.json)、[17 项显示与恢复](../Builds/Production/Glaze/display.json)、[50 项显示缩放](../Builds/Production/Glaze/scale.json)、[静止指针](../Builds/Production/Glaze/prayer.json)和 [81 项网页嵌入](../Builds/Production/Glaze/embedded.json)检查。

[源码解压后重建](../Builds/Production/Glaze/release.json)使用本地依赖，生成的游戏单页逐字节一致，SHA-256 为 `9bf247c031c63b0d35d5636415f098734eab655561a99a839373bac40c6aca46`。[离线验收包](../Builds/Production/Glaze/review-archive.json)解压后检查五种宽度、播放与拖动录像、方向键切图、展开六张整局截图，并从验收页进入游戏完成第一餐。

### 发布前保留

由负责人分别组织 [R4a 与 S1.1 两组首玩](../Builds/首玩核对.html)。观察玩家如何理解空碟、能否发现可操作物件、镜头是否舒适、粮车往返是否让人久等，以及结尾能否看懂回礼。指定低配笔记本、真实托管环境、实机听感、素材使用权和比赛期间新增工作待核。早前的 Firefox 复测只覆盖 RC3。

---

## RC4 历史对照

**阶段五 · 步骤 17–19 本地复测　｜　2026 年 12 月 27 日　｜　PC Web · RC4**

[直接试玩](../Builds/神明的桌面-空碟-RC4.html) · [落点对照与连续实录](../Builds/Production/Offering/index.html) · [第一餐设计](Tasks/Atelier_S3.md) · [Web 包](../Builds/DeskboundGods-RC4-Web.zip) · [验收包](../Builds/空碟验收-RC4.zip) · [源码包](../Builds/空碟源码-RC4.zip)

**判断**　当前可交给负责人完整试玩。按约定保留步骤 13 真人待验，暂不发布或投稿。RC3 的设备与跨浏览器数据继续作为历史对照，本节仅统计 RC4 同一份 HTML 的复测。

### 从祈愿到第一餐

- 对同一条鼠标拖动轨迹，[原版](../Builds/Production/Offering/RC3-plate-0.jpg)把饼干藏入了祭坛，[现在](../Builds/Production/Offering/RC4-plate-0.jpg)落在蓝边碟内。以村民身高为单位，松手时饼干中心高度从约 0.09 提高到 0.505。碟和掌纹篮按各自高度接收。放下时村民没有直接吃到食物。
- [逐步取样](../Builds/Production/Offering/RC4-close-probe.json)中，第 257 步松手，第 311 步双辫子托起，第 338 步抵达篮边分食。松手后约 4.05 秒完成第一餐。篮口路线对应第 257、267、288 步。每块只计一次。
- [37 项交接与镜头检查](../Builds/Production/Offering/checks.json)包括重叠放置、Esc、伸手时挪走、接走时仍在拖动、伸手和捧起时刷新、玩家中断运镜、减少镜头移动和五种窗口构图。开场运镜也检查了静止指针下的人物不会自动弹出提示。
- [普通入口连续录像](../Builds/Production/Offering/FirstMeal.mp4)约 24 秒，含实际游戏总线声音。屏幕取样后按时间戳导出 60 帧视频，[录制](../Builds/Production/Offering/reel.json)的最大采集间隔约 200 毫秒。另测[不录屏的三次操作](../Builds/Production/Offering/pacing.json)，放下饼干前后最长帧间隔分别为 108.4、45.8、50 毫秒。靠近和返回时最长 8.4 毫秒。这三轮与录屏采样口径不同。

### 本机完整流程

从 [Web 包解压出的页面](../Builds/Production/Offering/web.json)以普通时钟、鼠标和键盘操作完成[整局](../Builds/Production/Offering/complete.json)。第 21.3 秒暂停读到六人已经分食，此后搭桥、借灯，387 秒观察到夜宴邀请，437 秒已接碟，456.5 秒确认入席，458.1 秒重开。游戏混音器后取样 6,359 窗，峰值 0.259，满幅窗为 0。相邻读数有 40 处间隔超过一个分析窗，仍需人工听感复核。

[三条发展路线](../Builds/Production/Offering/paths.json)合计 48 次输入、340 个事件，按原有固定步长逐条核对输入、事件与夜宴结果。[七组回归](../SourceAssets/Production/Offering/QA/RC4-da37b37144/20261227T120229457Z/report.md)覆盖八种祈愿、十四个过桥场景、分支、暂停、刷新和异常。另有 [23 项画面](../Builds/Production/Offering/screen.json)、[15 项镜头接续](../Builds/Production/Offering/flight.json)、[17 项显示与恢复](../Builds/Production/Offering/display.json)、[50 项显示缩放](../Builds/Production/Offering/scale.json)和 [81 项嵌入检查](../Builds/Production/Offering/embedded.json)。

[独立重建](../Builds/Production/Offering/release.json)与游戏单页的 SHA-256 同为 `da37b37144fb79f84ebcf9d43e1273c835e2ce9a5484cdd51a365a5caa2e66f9`。[验收包解压复测](../Builds/Production/Offering/review-archive.json)覆盖五种页面宽度、录像播放、键盘切图和从对照页进入游戏完成第一餐。

### 尚未签收

负责人仍需分别组织 [R4a 和 S1.1 两组真人首玩](../Builds/首玩核对.html)。观察请求是否读得懂、主动回应、跟随时的舒适度、粮车往返期间的等待和回礼理解。指定低配笔记本、实际托管、素材使用权与比赛期间新增工作待核。没有将本机脚本或历史浏览器记录计入上述签收。

---

## RC3 历史对照

**阶段五 · 步骤 18 与步骤 19 本地验收　｜　2026 年 12 月 27 日　｜　PC Web · RC3**

[直接试玩](../Builds/神明的桌面-空碟-RC3.html)　·　[构图、实录与逐轮实测](../Builds/Production/Stream/index.html)　·　[体验设计](Tasks/Atelier_S3.md)　·　[Web 包](../Builds/DeskboundGods-RC3-Web.zip)　·　[验收包](../Builds/空碟验收-RC3.zip)　·　[源码包](../Builds/空碟源码-RC3.zip)

**结论**　可以在本地完整试玩并交给负责人验收。暂不发布、投稿或对外宣称已通过商业品质验收。保留 RC2 对照和两批冻结的真人首玩。所有 RC3 整包测试对应同一个 HTML，骨架与几何单项测试另列。

### 从打开网页到第一次拖动

[蓝边碟上的村庄](../Builds/Production/Stream/daybreak.jpg)与开场沿用同一章的视觉。场景分批解码，在模型传输期间准备光照、景深与调色。测试时在本机 HTTP 响应的两个位置暂停，核对四种窗口尺寸和系统减动。截断模型数据后点重试，可以重新进入全桌。[载入与恢复](../Builds/Production/Stream/curtain.json)

模拟下行 20 Mbps、往返 80 毫秒，或 8 Mbps、往返 150 毫秒。每档五轮新配置与五轮缓存命中。时间从浏览器开始导航算起，封面可操作后，脚本选择全桌、拖出饼干，以预览画面提交给浏览器为终点。目标分别为 6 秒与 12 秒。

| 冷启动条件 | 封面中位数 | 第一次拖动中位数 | 最慢一次拖动 | 拖动达标 |
|---|---:|---:|---:|---:|
| 原样单独运行 · 20 Mbps | 4.676 秒 | 4.884 秒 | 4.898 秒 | 5/5 |
| 原样多任务 · 20 Mbps | 5.399 秒 | 5.790 秒 | 7.529 秒 | 4/5 |
| 原样多任务 · 8 Mbps | 9.229 秒 | 9.424 秒 | 9.868 秒 | 5/5 |
| gzip 多任务 · 20 Mbps | 4.453 秒 | 4.688 秒 | 4.936 秒 | 5/5 |
| gzip 多任务 · 8 Mbps | 6.736 秒 | 6.985 秒 | 7.131 秒 | 5/5 |

[RC3 独立复测](../Builds/Production/Stream/isolated20.json)与 [RC2 同条件记录](../Builds/Production/Encore/isolated20.json)中，从导航到第一次拖动的中位数分别为 4.884 秒与 6.024 秒。[原样多任务组](../Builds/Production/Stream/startup.json)与集显场景重叠。[gzip 多任务组](../Builds/Production/Stream/gzip.json)与另一局正常时钟游戏重叠。每档样本有限，实际托管、缓存和机器负载都会影响结果。

### 运镜、动作与交互

- [23 项画面检查](../Builds/Production/Stream/screen.json)覆盖敲碟、同伴摊手、空篮子、跟随、手记、回礼与入席。[15 项镜头续接](../Builds/Production/Stream/flight.json)覆盖开场、祭坛、回全桌、跟随和手动打断后的刷新。[17 项显示与恢复](../Builds/Production/Stream/display.json)含全屏、减动与 WebGL 上下文恢复。
- [拖放](../Builds/Production/Stream/hands.json) 32 项与[正常时钟操作](../Builds/Production/Stream/live.json) 11 项。[显示缩放复测](../Builds/Production/Stream/scale.json)覆盖五组模拟桌面窗口，从 1024 × 768 到 1920 × 810，设备缩放 125% 至 200%。50 项检查包括指向提示、落水退回、切画质后再投放、村民取食和跟随。
- [人物点击](../Builds/Production/Stream/bounds.json)用 87 个离散姿态复核黄帽子和双辫子。1,151,967 次顶点取样全部在预筛范围内，点击仍按变形后的实际表面判定。[托碟接触](../Builds/Production/Stream/contact.json)在三条路线分别以 60 Hz 和 300 Hz 检查。五条[回座转身](../SourceAssets/Production/Stream/Light/test-output/turn-report.json)在 60 Hz 取样时，单次最大转角小于 4.59°。离散取样不能排除所有帧间穿插。
- [七组回归](../SourceAssets/Production/Stream/QA/RC3-b1c43ea162/20261227T111655350Z/report.md)覆盖八种祈愿、十四个过桥场景、异常、暂停、存档、分支和普通入口。[三条发展路线](../Builds/Production/Stream/paths.json)核对操作、事件与夜宴结算。[解压后嵌入](../Builds/Production/Stream/embedded.json)共 81 项。
- 从 Web ZIP 解压出的入口，脚本以普通时钟完成[整局游玩](../Builds/Production/Stream/playthrough.json)，包括搭桥、借灯、挂信、夜宴、接碟、入席、“灯火过桥”结局和重开，耗时 462.1 秒。从游戏混音压缩器后采集 6353 个分析窗，采样峰值 0.262，达到满幅的窗口 0 个。相邻读数有 57 处间隔大于分析窗长度，不能据此断言整局没有削波。

### 设备与流畅度

同一台 Windows 主机，Chrome 无头硬件加速。集显由临时浏览器进程选择，每个场景按 WebGL 渲染器核实。满车跟随 9.5 秒、倾杯停水 5 秒、接碟回顾 16 秒。每格为浏览器帧间隔的 **95 分位 / 最长值**，单位毫秒。720p 精细实际绘制 1664 × 936，轻量绘制 1280 × 720。

| 显卡与窗口 | 满车过桥 | 倾杯 | 接碟 |
|---|---:|---:|---:|
| RTX 5070 · 720p 精细 | 4.3 / 41.6 | 4.3 / 79.2 | 4.3 / 54.2 |
| RTX 5070 · 720p 轻量 | 4.3 / 12.5 | 4.3 / 29.1 | 4.3 / 66.7 |
| RTX 5070 · 1080p 精细 | 4.3 / 16.7 | 4.3 / 29.1 | 4.3 / 50 |
| Radeon 集显 · 720p 精细 | 25 / 41.7 | 20.9 / 79.2 | 29.1 / 79.2 |
| Radeon 集显 · 720p 轻量 | 16.7 / 20.8 | 16.6 / 45.9 | 16.8 / 54.1 |
| Radeon 集显 · 1080p 精细 | 33.4 / 41.8 | 33.4 / 91.6 | 37.6 / 112.6 |

[独显单独运行](../Builds/Production/Stream/workloads.json) 21,416 个帧间隔，超过 100 毫秒 0 次。[集显单独运行](../Builds/Production/Stream/integrated.json) 4,713 个，超过 100 毫秒 1 次，最长 112.6 毫秒。两组模拟时钟均未跳步。[同机并行压力测试](../Builds/Production/Stream/stress.json) 4,348 个，超过 100 毫秒 15 次，最长 287.4 毫秒，累计跳过 200 毫秒。建议此机独显用 1080p 精细，集显用 720p 轻量，避免在后台密集启动浏览器。

[连续操作](../Builds/Production/Stream/sustained.json)在 RTX 5070 上使用 1080p 普通入口，三轮合计 90 秒、21,462 帧。帧间隔 95 分位为 4.3 毫秒，最长 62.5 毫秒。27 次操作中，过拖动门槛到饼干预览提交的 95 分位为 11.9 毫秒，Esc 撤回到预览消失为 6.0 毫秒，最大指针偏差 0 像素。[RC2 记录](../Builds/Production/Encore/sustained.json)两项分别为 28.4 和 16.4 毫秒。结果反映这台电脑上脚本输入到浏览器提交的过程，显示器实际出画时间另计。

### Firefox 稳定版复测

[八幕实机画面对照](../Builds/Production/Stream/Firefox/index.html) · [离线复测包](../Builds/空碟兼容性-RC3.zip) · [记录索引](../Builds/Production/Stream/Firefox/verified.json) · [脚本与复测方法](../SourceAssets/Production/Stream/Compatibility/README.md)

在 Windows 11 上用 Firefox 162.0.2 无头模式、独立配置和 1920 × 1080 精细画质，分别从文件及本机 HTTP 打开 Web 包解压后的普通入口。拖动饼干、切换画质、打开明信片、静音、刷新读档和重开均通过。首次就绪分别为 6.786 秒与 7.119 秒。两项各测一次，未限速，计时终点也早于上表的首次拖动。

用同一分辨率和整数像素落点，在 Firefox 与 Chrome 上分别走完田地和混合路线。固定模拟步长下，两条路线合计 34 次输入、227 个事件与夜宴结果逐项相符。换成旧版 1280 宽的指针基准，田地路线有六个事件晚 1 至 3 步，最多 0.15 秒，顺序和结局不变。

| 正常时钟压力场景 | 帧间隔数 | 95 分位 | 最长间隔 | 超过 100 毫秒 |
|---|---:|---:|---:|---:|
| 满车过桥 | 1,226 | 12.5 毫秒 | 120.84 毫秒 | 1 次 |
| 倾杯停水 | 635 | 12.5 毫秒 | 116.68 毫秒 | 1 次 |
| 接碟入席 | 1,805 | 12.5 毫秒 | 70.84 毫秒 | 0 次 |

两次长间隔都靠近场景恢复起点，模拟时钟没有跳步。另从普通入口复测六次继续和两次刷新读档，每次记录恢复后的前两秒，最长间隔为 54.18 毫秒。两组场景不同，长间隔原因仍未确定。尝试推迟部分着色器编译会把工作移到首次交互，保留 RC3 原有预热流程。

### 本地交付与未验项

[离线重建](../Builds/Production/Stream/release.json)与单页逐字节一致。[Web 压缩包](../Builds/Production/Stream/web.json)共 5,610,749 字节，包含 index.html 和 Three.js 许可。自管服务器可使用[预压缩页面](../Builds/Production/Stream/index.html.gz)与[响应头说明](../Builds/Production/Stream/compressed.json)，仅对支持 gzip 的请求返回。验收包独立解压，在 [Chrome](../Builds/Production/Stream/packageChrome.json) 与 [Edge](../Builds/Production/Stream/packageEdge.json) 分别打开，检查三组画面对比、27 组帧间隔、10 组启动图、两段录像、游戏入口、拖放、明信片和刷新恢复。

- HTML 与 ZIP 入口 SHA-256　`b1c43ea162fa8e66f312ddaca632e139d64ab9efe581b4db5a3fc07a5c4a2789`
- Web ZIP SHA-256　`9687f784d8965fcd7ec093170f071fce85433a4a6f2a4f8058903e0c7ec954bc`

仍等负责人组织[真人首玩](../Builds/首玩核对.html)，R4a 三短两完整，S1.1 另请三至五人。保留原版和独立名单。RC3 重点观察能否看懂孩子们的请求、首次自主动手、是否晕镜头，以及是否理解最后一份回礼。自动脚本无法给出这些主观结论。

目标托管和指定低配笔记本仍待实测。已核对 [47 件 Tripo 模型和 15 段本地音频的来源](../Builds/Production/Stream/sources.json)。对外使用权、赛期新增工作与对外材料仍按[立项书](01_ProjectBrief.md)分别核对。

---

## RC2 历史对照

**阶段五 · 步骤 18 和步骤 19 本地验收　｜　2026 年 12 月 27 日　｜　PC Web · RC2**

[直接试玩《空碟》](../Builds/神明的桌面-空碟-RC2.html)　·　[构图对比、录像与性能图](../Builds/Production/Encore/index.html)　·　[交互设计](Tasks/Atelier_S3.md)　·　[静态 Web 包](../Builds/DeskboundGods-RC2-Web.zip)　·　[验收包](../Builds/空碟验收-RC2.zip)　·　[源码包](../Builds/空碟源码-RC2.zip)

**判断**　可以交给负责人离线验收。当前主机独显建议 1080p 精细，集显建议用 1280 × 720 窗口和“画面与镜头”里的轻量模式。保持步骤 13 两组首玩待验，暂不发布或投稿。以下数据用最终托碟曲线对应的 RC2 文件复测。此前 RC1 数据保留在文末。

### 镜头、动作与流程

- [开场和夜宴](../Builds/Production/Encore/screen.json)共 23 项。接礼同一模拟步内取五张画面，镜头、碟和手同步移动，游戏时钟及判定不变。[三条接礼线路](../Builds/Production/Encore/contact.json)分别按 60 Hz 和 300 Hz 进行接触检测。普通与谨慎摆放均覆盖。各次回顾检查 181 或 901 个时刻，3,246 份采样未检出碟与手、碟与承托面、手与桌面或手与凳相交。最大支撑间隙 0.00074 H。这里检查离散网格姿态，不代表所有设备的连续帧率。
- [镜头续接](../Builds/Production/Encore/flight.json)通过 15 项。覆盖开场、看祭坛、回全桌、跟随双辫子、手动打断后刷新。[显示与恢复](../Builds/Production/Encore/display.json) 17 项涵盖窗口切换、六位村民、减动和 WebGL 上下文恢复。[拖放](../Builds/Production/Encore/hands.json)和[普通时钟操作](../Builds/Production/Encore/live.json)合计 43 项。
- [七组回归](../SourceAssets/Production/Encore/QA/RC2-1e2db238da/20261227T104414949Z/report.md)覆盖八种祈愿、十四个过桥情境、异常处置、存档、暂停、普通入口与分支。[田地、粮路、混合路线](../Builds/Production/Encore/paths.json)与原基准的操作、事件和夜宴结算一致。[嵌入](../Builds/Production/Encore/embedded.json)完成 81 项检查，覆盖无存储、正常、窄窗口、无 WebGL。
- 从 Web ZIP 解压的 index.html 使用脚本操作，不带实验参数、不加速，[一局 459 秒](../Builds/Production/Encore/playthrough.json)，完成搭桥、借灯、挂信、摆宴、接碟、入席与重开。音频在局内压缩器后以 Web Audio 分析器读取 6321 个窗口，采样峰值 0.310，达到满幅的窗口数 0。相邻读数有 53 处间隔超过分析窗长度，不能据此保证全程无削波或代替实听。两段 60 帧视频由游戏逐帧输出并使用局内音轨重新对时。

### 动态画面

同一台 Windows 主机、Chrome 无头模式、硬件加速。在测试浏览器中选择适配器并核对每个场景的 WebGL 渲染器。正常路线准备场景，暂停后去掉手动时钟，读取游戏存档，分别以正常时钟连续跟随满车 9.5 秒、倾杯停水两次 5 秒、接碟回顾 16 秒。720p 精细实际绘制 1664 × 936，轻量绘制 1280 × 720。以下每格是浏览器帧间隔的 **95 分位 / 最长值**，单位毫秒，越低越好。

| 显卡与显示 | 满车过桥 | 倾杯 | 接碟 |
|---|---:|---:|---:|
| RTX 5070 · 720p 精细 | 8.4 / 50 | 8.4 / 66.7 | 8.5 / 29.2 |
| RTX 5070 · 720p 轻量 | 8.4 / 20.9 | 12.5 / 37.5 | 12.5 / 33.4 |
| RTX 5070 · 1080p 精细 | 8.4 / 25 | 8.4 / 41.7 | 12.5 / 29.2 |
| Radeon 集显 · 720p 精细 | 25 / 50.1 | 25 / 79.2 | 29.2 / 79.2 |
| Radeon 集显 · 720p 轻量 | 16.7 / 24.9 | 16.7 / 45.9 | 20.8 / 54.1 |
| Radeon 集显 · 1080p 精细 | 33.4 / 54.2 | 37.6 / 95.8 | 45.9 / 95.8 |

[独显独立测试](../Builds/Production/Encore/workloads.json)共 13554 个帧间隔，超过 100 毫秒 0 次。[集显独立测试](../Builds/Production/Encore/integrated.json)共 4626 个，超过 100 毫秒 0 次。两者的模拟时钟累计分别跳过 0、0 毫秒。[同机并行压力记录](../Builds/Production/Encore/stress.json)另外保留，同机还在测启动和走上一轮整局。此时集显最慢 579.2 毫秒，共 25 次超过 100 毫秒。启动别的程序时仍有明显卡顿风险。

[普通入口连续操作](../Builds/Production/Encore/sustained.json)在 RTX 5070 上以 1080p 分三轮采集 11501 帧。帧间隔 P95 为 12.5 毫秒，最长 95.8 毫秒。27 次拖动从越过门槛到饼干画面提交的 P95 为 28.4 毫秒，Esc 撤回 P95 为 16.4 毫秒。指针误差最大 0 像素。RC1 同机历史记录为 16.3 毫秒拖动、9.7 毫秒撤回。两次采样的系统负载没有锁定，暂不能把差值归到某个改动。浏览器提交用时不含显示器出画延迟。

### 启动与交付

模拟 HTTP 下行 20 Mbit/s、往返 80 毫秒，或 8 Mbit/s、往返 150 毫秒，每组五次全新配置和五次缓存命中。以 6 秒和 12 秒为目标。按从导航到封面可操作、从导航到选择全桌后首次拖动出画两个时点验收。原样多任务组与集显测试重叠，gzip 组与普通时钟整局重叠。20 Mbit/s 原样独立复测有 5 次就绪达标，首次拖动只有 2 次达标。两档 gzip 冷启动的首次拖动均为 5 次达标。托管时建议提供压缩传输，并在目标页面重新核对。

| 本机限速传输 | 冷启动中位 | 最慢就绪 | 最慢首次拖动 | 就绪达标 | 首拖达标 |
|---|---:|---:|---:|---:|---:|
| 原样，多任务，20 Mbit/s | 6.051 秒 | 6.320 秒 | 6.637 秒 | 1/5 | 0/5 |
| 原样，多任务，8 Mbit/s | 10.450 秒 | 11.146 秒 | 11.667 秒 | 5/5 | 5/5 |
| 原样，独立复测，20 Mbit/s | 5.735 秒 | 5.922 秒 | 6.249 秒 | 5/5 | 2/5 |
| gzip，20 Mbit/s | 4.868 秒 | 4.905 秒 | 5.197 秒 | 5/5 | 5/5 |
| gzip，8 Mbit/s | 7.685 秒 | 7.756 秒 | 8.060 秒 | 5/5 | 5/5 |

[原样数据](../Builds/Production/Encore/startup.json)　·　[独立复测](../Builds/Production/Encore/isolated20.json)　·　[gzip 数据](../Builds/Production/Encore/gzip.json)　·　[来源核对](../Builds/Production/Encore/sources.json)　·　[离线重建](../Builds/Production/Encore/release.json)　·　[Chrome](../Builds/Production/Encore/packageChrome.json)　·　[Edge](../Builds/Production/Encore/packageEdge.json)

给支持预压缩的自管服务器另备[同一页的 gzip 文件](../Builds/Production/Encore/index.html.gz)，大小为 5,480,751 字节，已核对解压后与 HTML 逐字节相同。仅向支持 gzip 的请求按[响应头说明](../Builds/Production/Encore/compressed.json)提供压缩内容。普通浏览器试玩和平台 ZIP 均沿用原入口。

单页游戏 7,965,318 字节。Web ZIP 5,608,410 字节，根目录只有游戏入口与 Three.js 许可目录。源码包用本机已有依赖离线重建并逐字节比对。验收包单独展开后，Chrome 与 Edge 分别检查三组对比、27 组性能图、两段录像、游戏入口、全桌、拖动、撤回、明信片、静音状态和刷新读档。

- HTML 与解压入口 SHA-256　`1e2db238dae3e35ee870e92e1b952ae1ea3c6543503ca26d941c274f0ef1585f`
- Web ZIP SHA-256　`97603f4985d66809ea548d5a5f6045eda44c526bee7dc06f37b7c2d3e122151e`

### 仍需发布前确认

1. [真人首玩](../Builds/首玩核对.html)仍按冻结版执行，R4a 三短两完整，S1.1 另找三至五人。RC2 对照观察两名孩子的祈愿、首次动手、跟随是否晕眩、是否找到夜宴与是否理解回礼。制作组脚本不能代替真人。
2. AMD 集显来自同一台开发机。仍待指定的 Iris Xe、UHD 620 同级低内存笔记本、Firefox 和目标托管页面复测，尤其是启动、全屏与存储权限。
3. 47 件 Tripo 资产、15 段本地音频的摘要和共用 offcuts.glb 已记录。对外授权、参赛披露、赛期新增工作、实际托管和投稿仍待核对，遵循[立项书](01_ProjectBrief.md)。

---

## RC1 历史记录

**阶段五 · 步骤 18 与步骤 19 本地打包　｜　2026 年 12 月 27 日　｜　PC Web · RC1**

[游戏](../Builds/神明的桌面-空碟-RC1.html)　·　[体验打磨](Tasks/Atelier_S3.md)　·　[实机与对照](../Builds/Production/Finale/index.html)　·　[静态 Web 包](../Builds/DeskboundGods-RC1-Web.zip)　·　[验收包](../Builds/空碟验收-RC1.zip)　·　[源码](../Builds/空碟源码-RC1.zip)

**结论范围**　内部复测以这一份候选为准。可在 Windows 桌面版 Chrome 或 Edge 打开，需 WebGL 2，建议开启硬件加速。保留两组独立的真人首玩。集显、实际托管、素材授权及参赛资格尚未签收。未经负责人安排，不发帖、不上传、不提交。

## 游戏包与验收包

Web ZIP 解压后根目录的 `index.html` 直接进入游戏，另有 Three.js 许可文本。HTML 为 7,943,206 字节，约 7.58 MiB。ZIP 为 5,602,734 字节，约 5.34 MiB。均在《08》9.7 的 8 MiB 首屏和 30 MiB 整包内部目标内。给制作组的验收包还带对照页、视频、截图和报告，入口先到验收页。两份 ZIP 用途不同。

| 文件 | SHA-256 |
|---|---|
| 单页与 Web ZIP 内的入口 | `0414e37ad3f341a1a15e86c7650e757c5d07476922dec91668f5b6aad0f0709e` |
| Web ZIP | `61ea9ee2b492ccfdb4eee341fb6f36021948798bed85ac058db6ab851bd7131c` |

## 从开局到入席

| 场景 | 验收方法与本地结果 | 证据 |
|---|---|---|
| 开场与操作 | 标题等待、近景可跳、点击后才计时，能提前供食。32 项手势与 11 项正常入口检查。4 像素移动保留轻点，10 像素开始拖动，空格松开停止倒水 | [物件预览](../Builds/Production/Finale/hands.json) · [实时操作](../Builds/Production/Finale/live.json) |
| 切换视角 | 旋转到约 40° 后点头像，连续 73 个采样检查转向没有反摆。镜头在同一个模拟步内的五次取样均有变化。17 项显示检查覆盖全屏、六人跟随、渲染精度、减少移动、刷新和 WebGL 中断恢复 | [运镜](../Builds/Production/Finale/display.json) · [镜头与手记](../Builds/Production/Finale/screen.json) |
| 祈愿与打断 | 八种祈愿可重看，解决后不再重放。14 组交叉打断、救援、三条额外分支、失焦、存档与离线入口按七套程序回归 | [逐项回归](../SourceAssets/Production/Finale/QA/RC1-0414e37ad3/20261227T100209991Z/report.md) · [敲碟动作](../Builds/Production/Finale/prayer.json) |
| 三条路线 | 用鼠标和键盘在浏览器按 20 Hz 步进，检查农耕、粮路、混合局。合计 48 条输入、340 条事件，结局与历史参照一致。农耕的七份来自田地，粮路七份来自运送，混合局两者都有 | [路线详情](../Builds/Production/Finale/paths.json) |
| 正常时间整局 | 另行解压 Web ZIP，使用真实时间、模拟键鼠，不带开发参数，不写入游戏状态。约 3 分 39 秒时六人已用餐，6 分 29 秒收到月亮信，7 分 39 秒时已入席并看到「灯火过桥」。重开后模拟归零，粮食、桥梁和邀请清空，未报告脚本或外部请求错误 | [操作与自动保存记录](../Builds/Production/Finale/playthrough.json) |
| 浏览器嵌入 | 本地不同端口的跨源框架和禁止同源存储的沙箱，共 81 项。外页滚动、焦点、两种刷新、640 × 360 与 800 × 450、拒绝存储和 WebGL 失败重试。外层刷新会把子页记为普通导航，现允许嵌入模式从同标签页恢复 | [解压复测](../Builds/Production/Finale/embedded.json) · [包清单](../Builds/Production/Finale/web.json) |
| 离线交付 | 在临时目录展开验收包，分别复核对照滑块、两个视频、游戏入口、拖动、撤销、暂停、明信片、静音和读档。源码包用已有依赖重建并逐字节比对 | [Chrome](../Builds/Production/Finale/packageChrome.json) · [Edge](../Builds/Production/Finale/packageEdge.json) · [重建记录](../Builds/Production/Finale/release.json) |

## 性能与启动

Windows 本机、Chrome 无头模式、RTX 5070，硬件加速。网络样本来自本机多级子目录的 HTTP 服务，模拟下行限速。每项五次全新临时浏览器配置，每次再测缓存命中。按封面按钮就绪、选择「直接看全桌」后第一块饼干跟手分别记时。部分限速样本与正常时间整局在同机并行。

| 传输与往返延迟 | 冷启动中位 | 最慢就绪 | 最慢首次拖动反馈，自导航起算 | 达到 6 / 12 秒目标 |
|---|---:|---:|---:|---:|
| 原样传输，20 Mbit/s，80 ms | 5.20 秒 | 5.33 秒 | 5.62 秒 | 5/5 |
| 原样传输，8 Mbit/s，150 ms | 9.48 秒 | 9.66 秒 | 9.94 秒 | 5/5 |
| gzip，20 Mbit/s，80 ms | 4.50 秒 | 4.57 秒 | 4.89 秒 | 5/5 |
| gzip，8 Mbit/s，150 ms | 7.39 秒 | 7.57 秒 | 7.85 秒 | 5/5 |

上一份候选在 20 Mbit/s 下五次都超过 6 秒。现先启动渲染器，在模型块到齐时解析，声音在页面就绪后解码，标题淡入时按钮位置保持稳定。四组共 40 次冷暖启动，首次画面反馈均在一秒内，缓存就绪最慢 1.17 秒。gzip 由本地测试服务提供，实际平台是否启用仍待确认。[调整前](../SourceAssets/Production/Finale/test-output/before/startup.json) · [原样传输](../Builds/Production/Finale/startup.json) · [压缩传输](../Builds/Production/Finale/gzip.json)

**持续操作**　1920 × 1080 全桌，三次各 30 秒，共 18,625 帧。相邻提交画面对应的帧间隔中位数 4.2 ms，P95 为 8.4 ms。27 次拖饼干从指针越过阈值到有变化的画面提交，P95 为 16.3 ms，最慢 17.8 ms。Esc 收手 P95 为 9.7 ms。采样期间，暂停存档的模拟步数与时钟推算三次都相符。

音频转换原先在开始后产生 52–71 ms 的长任务，改用浏览器原生转换并保留逐字节兼容路径。复测没有报告长任务。前两轮开头各有一帧间隔超过 50 ms，分别为 62.5 和 54.1 ms。没有超过 100 ms 的帧。以上记录是本机浏览器事件到绘制提交的耗时，不能推算显示器端到端延迟、最低配置表现或整局持续帧率。[调整前](../SourceAssets/Production/Finale/test-output/before/sustained.json) · [调整后](../Builds/Production/Finale/sustained.json)

## 发布前保留项

1. **真人理解与舒适度**　沿用[首玩核对页](../Builds/首玩核对.html)。R4a 三位短测、两位完整试玩。S1.1 另找三至五位新玩家。RC1 观察开场是否看懂祈愿、切换村民是否晕眩、是否能找到夜宴入口，以及玩家能否讲出自己改变村庄的一个瞬间。脚本、设计组和看过答案的人不计首次玩家。
2. **设备与平台**　补测《08》列出的普通及较弱集显、目标平台的正式嵌入、全屏和下载权限。已补本机高画质倾杯、满车过桥及接碟长段性能。RC20b 已补 Firefox 无头与普通窗口自动操作，启动时间见本版记录，仍需实机手动体验。存储不可用仍能玩，刷新可能无法找回进度。关页后不承诺长期存档。
3. **来源与赛期**　[本地来源核对](../Builds/Production/Finale/sources.json)核验 47 件 Tripo 原件、对应运行文件与 15 段 Sound 音频的摘要。另有旧版共用的 offcuts.glb。Three.js 许可已入 Web 包。现有项目是赛前版本，赛期新增工作需要另行记录。来源指纹不能替代外发授权。按[立项书](01_ProjectBrief.md)在提交前核实授权、披露、材料、正式托管和负责人决定。
4. **实录范围**　验收页的两段视频用游戏相机每秒 60 帧步进截取，沿用局内音频重新对时。整局检查保留普通运行中的截图与时间点。两类记录均属制作组自测。
