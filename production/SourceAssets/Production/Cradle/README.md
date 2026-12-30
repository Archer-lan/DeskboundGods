# 神明的桌面 · 空碟　RC31

保留本地候选。未上传、发布或提交。试玩只需一台有键鼠的电脑，解压后在支持 WebGL 2 的浏览器打开「神明的桌面-空碟-RC31.html」。开发与复测才需要下面的工具。内部图册在 Production/Cradle/index.html，附普通入口实录及独立路线的同刻对照，含解法。正式首玩前请勿展示。

## 和他们打声招呼

在村口，轻点一个人跟着走。或按 Esc 暂停，从头像进入。方向键换人，右键绕到身后，滚轮拉近。想看看黄帽子的笑容，等他放下空碟，按住他约 0.4 秒再松开。按 Esc 也能放下。走动中长按，手跟着人走，松手后仍沿用原来的跟拍。

端碟、装车、播种时能看到他们的一句回应。长按只会得到一次回应。遇险时给呼救让路。操作不改变工作进度、移动路线、食物或信仰。减少动态效果时不做近景升降和转身，仍保留基本的提放动作。按 V 看全桌，选「看看桌边」。按 Home 回村。

点取物件再点一次放下，也可以直接拖动。拿起时滚轮转动物件，右键或 Esc 收回。端杯时按住空格倒水，松开停水。夜宴收礼后，可打开村庄小史重看。刷新恢复依赖同一标签页的会话存储，关页、跨版本或限制存储的嵌入页不保证恢复。

## 本机验收范围

- Production/Cradle/release.json 汇总本机结果。checksums.json 给出验收包除自身外的文件摘要。Web ZIP 只含 index.html 和 licenses/three.txt。源码包和验收包保留内部使用。
- 画面对照锁定相同模拟步，使用相同鼠标操作。实录按普通入口实时播放，自动化鼠标和键盘操作，保留原声。记录设备前的混音，每隔一张合成画面采样，再按 60 帧输出。视频编码频率不可用作游戏帧率。录制时浏览器 currentFrame 出现两对前后相差 128 帧的时间戳跳动。Hello.json 保留原值，release.json 中该检查标为未通过。独立计数每个采样帧，音频序列与两端对齐，无重复非静音块。仍需在实际设备上听测。
- 在 1280 × 720 游戏区域打开「空碟性能复测-RC31.html」，连续玩至少 30 秒，按 F8 查看或下载记录。再从手记跟随、从村史查看现场。面板在独立副本中，只能反映这台机器上浏览器的提交情况。
- 正式首玩仍按 R4a 和 S1.1 两组冻结入口分别进行。Iris Xe、UHD 620、实体输入设备、扬声器、实际平台托管、授权及赛期资格仍待核验。Firefox 本机缺少 KHR_parallel_shader_compile 扩展，已保留警告。

## 构建

源码解压后，在 Game/Prayer 执行 npm ci。随后进入 SourceAssets/Production/Cradle。本机使用 Windows、Python 3.14 与 Node 24。先运行以下命令，从原版构建链重建单页和 Web ZIP。

```powershell
python build.py
python suite.py
python web.py --pack
```

wax.py 用标准库生成手部曲面。honey.inc 负责造型、蜜蜡材质和转身。kind.inc 和 touch.inc 负责回应与输入，halo.inc 绘制长按时靠拢的两道弧。build.py 验证逆向还原和文件上限。原有 Tripo 角色和夜宴托盘用的手保留原件。独立性能页可用 node meter.mjs --build 单独生成。

## 复测

CHROME 可指定 Chrome 程序，DBG_FIREFOX 可指定已核对摘要的 Firefox 162.0.2。Edge 性能页面用 TEST_BROWSER 指定。录制还需 ffmpeg 与 ffprobe。本机测试使用临时浏览器配置，嵌入和跨浏览器检查会启动本地临时端口。

```powershell
python web.py
python host.py
node fingers.mjs
node fingers.mjs --old
node input.mjs
node latency.mjs
node scale.mjs
node QA/village.mjs
node lens.mjs --full
node history.mjs
node first.mjs
node tracking.mjs
node portraits.mjs
node pour.mjs
node tour.mjs
node recover.mjs
python run.py
node meter.mjs
python master.py
python proof.py --page
node gallery.mjs
```

node latency.mjs 会分别启动三个新的 Chrome 进程测两版游戏的第一次长按。记录的是动画回调间隔和浏览器事件，不含物理输入设备与显示器的耗时。单独执行，避免让录屏与浏览器复测争用资源。

python master.py 调用 node hello.mjs 实时录制，根据起录偏移裁剪或补齐原始音轨，再核验视频流、音频包和解码后暂停及恢复的时间。sync.json 记录校正结果。只调整实录的音量，游戏混音保持不变。保留本次原始录音时可用 python master.py --existing 重算。

录制时等画面中的村民靠近再按下。如果村民离开取景范围，录制脚本会停止。自动化复测保留普通入口、受控时钟和输入边界三类分开的证据。

在原项目归档环境，python source.py 以保留的 RC30 源码包为基础，打包并在仅复用安装依赖的解压目录重建单页、Web 包和性能页。随后运行 python proof.py 核验本轮证据并解压复测。普通源码构建不依赖这两个归档命令。
