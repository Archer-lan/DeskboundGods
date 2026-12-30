# 神明的桌面 · 空碟　RC30

这是一份本地候选，尚未发布。游戏支持电脑上的鼠标与键盘。解压验收包后双击「神明的桌面-空碟-RC30.html」。离线图册在 Production/Carving/index.html，点「看桌边」可在白天和夜里各走一圈。图册含解法和两段夜宴实录。做正式首玩前请避开这些材料。

## 在桌边

- 观察六个村民各自的工作。点一位村民跟拍，用左右箭头换人。右键拖动绕桌，中键平移，滚轮拉近或拉远，Home 回村。按 V 俯瞰，选「看看桌边」，能到屋背和桌边四处小景。
- 点物件拿起，再点一次放下，也可以按住拖动。拿起时滚轮转动物件，右键或 Esc 收回。端起杯子，把指针移向落水处，按住空格倒水，松开停水。
- 按 Esc 打开手记，查看六人的头像或「村庄小史」。夜宴收下第七份之后，等镜头回到座位。再翻小史，点「掌心里的麦田」或「掌心里的灯路」下面的「去看木雕」。故事随这局晚餐的来源和村民学会的本领变化。右键拖动可以接管。
- 同一标签页刷新时可恢复这局的暂停状态，需要允许会话存储。关闭页面、跨版本或受限嵌入环境下不保证恢复。重开会清掉当前进度。想保留明信片，请先检查图片是否已下载。

## 复测范围

Production/Carving/release.json 汇总结果，checksums.json 对应验收包中除自身外的文件。对照图取自走同样操作的受控时钟，图册标示的左右两边分别是 RC29 与 RC30。两段有声片段在测试模式中准备夜宴存档，重载后按游戏时钟录制，录到回看结束。音轨来自输出设备前的游戏混音。视频按 60 帧编码，浏览器采样频率和游戏运行帧率另计。

Chrome 普通入口用于验证暂停、刷新和继续。三条玩法路线还在 Windows Firefox 162.0.2 与 Chrome 上核对输入、事件和夜宴。Firefox 报告缺少 KHR_parallel_shader_compile 扩展，仍能完成本机流程。窄窗画面只证明电脑浏览器的排版。

步骤 13 保留 R4a 与 S1.1 两批独立真人测试。Iris Xe、UHD 620、实机听感、实际托管与嵌入、授权和赛期资格仍需分别核验。图册、源码和验收包只供内部复核。Web ZIP 单独只含 index.html 和 licenses/three.txt。

## 目标设备复测

解压验收包后，在目标电脑单独打开「空碟性能复测-RC30.html」。这是加了测量面板的独立副本。正式游戏和 Web 包都未接入面板。在 1280 × 720 的游戏区域连续游玩至少 30 秒，再打开手记、跟拍村民、从小史回现场，按 F8 查看或下载记录。切出窗口、打开暂停、改变尺寸会分段。测到的是浏览器提交情况，显示器延迟和目标机结论需另验。node meter.mjs 在 Edge 检查记录、导出和三种返回操作。加 --build 仅生成文件。

## 从源码构建

本机使用 Windows、Python 3.14 和 Node 24。源码解压后在 Game/Prayer 执行 npm ci 安装锁定的依赖，再进入 SourceAssets/Production/Carving。重建两份游戏文件时，依次运行以下三行。它们会按需还原前版并核对原件。

```powershell
python build.py
python suite.py
python web.py --pack
```

浏览器测试在同一工作目录运行。CHROME 可指定本机 Chrome 路径，DBG_FIREFOX 指向已核对摘要的 Firefox 程序。录制另需 ffmpeg 和 ffprobe。浏览器测试使用独立配置，嵌入和跨浏览器测试只在本机启用临时端口。

```powershell
python web.py
python host.py
node QA/village.mjs
node history.mjs
node first.mjs
node tracking.mjs
node portraits.mjs
node pour.mjs
node tour.mjs
node meter.mjs
node lens.mjs --old --full
node lens.mjs --full
node recover.mjs --old
node recover.mjs
python run.py
node take.mjs
node take.mjs --water
python proof.py --page
node gallery.mjs
```

使用完整项目的归档环境时，python source.py 读取原 RC29 源码包，打包新版并在空目录重建。python proof.py 核对本轮记录，生成验收包并解压复测图册、入口和片段播放。普通源码重建不依赖这两个归档命令。
