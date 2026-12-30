# 空碟 · 桌面操作与跟拍计时

使用 Windows、本机桌面 Chrome 和 Playwright。先在 Game/Prayer 执行 npm ci，按 Darkroom/README.md 构建游戏和测试脚本。此目录的性能用例需要一台同时具有 NVIDIA 独显和 AMD 核显的机器。测试先枚举适配器，启动后再核对 WebGL 实际使用的设备与游戏内画质。主机无需改变显示设置。

在本目录执行以下命令，浏览器测试期间不要同时启动其他性能测量。完整的 cart 对照需要两代构建。origin 从普通单文件入口走完开局、运粮、收礼和重开，保留网页自行写出的三个存档。计时阶段使用同版本、同文件路径、同样字节的存档。启动后点击继续，检查游戏确实从相同的模拟步开始。无调试网址、时间加速或世界数据改写。

~~~powershell
node origin.mjs
python serial.py apu:cart rtx:cart
node origin68.mjs
python serial68.py apu:cart rtx:cart
python report.py cart
~~~

可以追加 `python serial68.py rtx:hands apu:hands rtx:water apu:water rtx:supper apu:supper` 和 `python report.py cart hands water supper`。每组串行三轮，单轮至少 30 秒。运行中断时会保留原始记录，复查记录后请把待重跑的失败文件移至独立备查目录。每次浏览器启动使用临时配置。单独试运行可用 `node candidate.mjs apu cart 0`，编号 0 仅用于调试。

- cart 进入跟拍、从空车到满载、拍三张并重拍四次，拖动和缩放。每个设备合计 21 次快门。
- hands 在全桌转动镜头，拿起饼干、铅笔和杯子，转向、移动和取消。
- water 将杯口对准蓝瓶盖，反复注水、松开空格停水和取消。
- supper 进入夜宴，接过小碟，等村民入座。

结果在 Builds/Production/Framecheck 下按 HTML 文件摘要前十位隔离。runs 是正式记录，probe 是调试。report.py 检查脚本、网页、书签、截图、记录时段、焦点、浏览器错误和剧情推进。间隔取真实绘制了游戏画面的 requestAnimationFrame 时间戳之差。输入用浏览器事件时间到第一次绘制回调结束，feedback 是快门界面的状态变化，jpeg 是照片进入相册的确认。各项以毫秒为单位。应同时查看极值、超过 50 和 100 毫秒的次数与发生位置。相机里显示进度时村庄仍应继续活动。

Chrome 以无头方式运行，测量不包含显示器扫描输出。两个 GPU 在同一台机器上，仍需在目标设备上实际操作。测试不会替代真人首玩、正式托管和发行前核查。
