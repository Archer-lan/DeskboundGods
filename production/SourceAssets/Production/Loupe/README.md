# 神明的桌面 · 第一章《空碟》　RC21

阶段五，步骤 17–19 的本机候选。独立存档，保留 RC20c。真人首玩依旧分别使用 R4a 与 S1.1。本版图册含解法。没有上传或发布。

## 试玩

解压验收包，在电脑浏览器打开根目录的「神明的桌面-空碟-RC21.html」。点「倾听祈愿」跟着孩子走，或点「直接看全桌」。

- 按 V 俯瞰，按住右键水平拖动到桌背。指向书顶的蓝鸟，滚轮拉近，按住中键平移。向外滚到最远，整张桌子重新入画。按 Home 回村。
- 想拿起东西，先把目标和落点都收进画面。拿着铅笔滚动一格转 5°，按住 Shift 再滚一格转 1°，Esc 收手。
- Production/Loupe/index.html 是离线图册。实录的「鸟巢」章节示范从桌背拉近再退回。下方七处特写可切换昼夜。对照区保留 RC20c 和本版的实际侧面截图。
- Web 包只含 index.html 和 licenses/three.txt。浏览器、测试脚本、复核材料和视频均在游戏包之外。

## 取景改动

lens.inc 让俯瞰缩放沿用当前方位和窗口对应的全桌距离。变焦时沿光线计算注视点的位移，物件与背景共用透视投影。大幅滚动按放大倍率平滑推进，反向滚动可以直接接管。空手时响应小幅滚动，拿着物件时仍按完整刻度旋转。竖窗按宽高比增加初始距离与远裁剪范围，并同步更新可恢复的视距上限。build.py 对锁定 RC20c 的输入做唯一匹配，撤回全部替换后检查逐字节一致性。

## 本机复测

同一块饼干，1280 × 720，在正面、侧面和背面各用一次向前十格与向后十格。以场景抓取点为准，RC20c 拉近后偏移约 20、10、17 像素，退回时看见 1、0、0 个桌角。RC21 三向偏移均在 1.6 像素内，退回时均可见四角。更广的六种组合、四向共 24 次测试中，最大偏移为 2.43 像素以内。测试用浏览器指针事件及手动游戏时钟。结果描述定点操作，不用于估算帧率。

## 从源码包重建

使用 Windows、Python 3.11 以上和 Node 24。源码包解压后在 Game/Prayer 执行 npm ci，随后到 SourceAssets/Production/Loupe。

1. 运行 python build.py、python prepare.py、python web.py --pack。首次构建会先在解压目录重建 RC20c，再核对摘要。仅试玩时不需要开发工具。
2. 设 CHROME 为本机 Chrome 程序路径。依次运行 node feel.mjs Rim、node feel.mjs Loupe、node steer.mjs、node narrow.mjs。覆盖两版对照、缩放与中断、拿起铅笔、跟随、暂停恢复、三种窄窗的第一餐和换窗。
3. 执行 node open.mjs、node open.mjs --quick --old、node handoff.mjs、python web.py、node QA/village.mjs、node QA/queue.mjs。复查开场、接管、解压后的嵌入和六组玩法。
4. DBG_FIREFOX 指向项目锁定的 Mozilla 官方 Windows 64 位 Firefox 162.0.2。python run.py 在七组无头临时配置中检查实际 Web 包。普通入口使用浏览器时钟，剧情使用每秒 20 步的游戏时钟。三种结局对照 Chrome 输入及事件。node native.mjs 用默认窗口检查绕桌和续玩，测试会暂时取得焦点，仅临时配置关闭声音输出。
5. 准备 FFmpeg 和 ffprobe 后单独运行 node reel.mjs、node mix-audit.mjs。实录使用正常文件入口和实际时间。记录浏览器画面和游戏内部双声道，按时间戳转换到每秒 60 帧，含重复帧。录制间隔见 reel.json。未采集麦克风或系统音频。
6. 本机归档使用已核验的上一版源码包。python source.py 解压新源码、重建 HTML 和 Web 包并验证。python proof.py、node page.mjs、python proof.py --zip 生成离线图册和验收归档。Production/Loupe/checksums.json 可用于核对记录。

当前保留项包括两组真人首玩、实体键鼠和扬声器、目标 Intel 集显、正式平台嵌入与全屏下载、比赛期及授权披露。RC20b 出现过一次 AMD 集显回村停顿。RC20c 的整局和 RC21 的镜头专项记录分开保留，本版尚未签收目标设备性能。
