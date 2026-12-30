# 神明的桌面 · 第一章《空碟》　RC19b

仅用于步骤 17–19 的本机试玩、质量检查和备包。未提交比赛。首玩仍使用各自冻结的 R4a 与 S1.1，下面包含解法和结局。

## 如何打开

- 验收包解压后，用桌面浏览器打开根目录的「神明的桌面-空碟-RC19b.html」。按 V 俯瞰，右键拖动环绕，中键平移，滚轮调整距离，Home 回到村庄。上一版仍保留，版本间不共享本局进度。
- 打开 Production/Linen/index.html 切换桌面照片、三条结局和测试记录。所有内容均在本机。相对链接依赖解压后的目录结构。
- Web 压缩包内仅有 index.html 和 licenses/three.txt。截屏、浏览器、测试程序、计时器、原始模型和音频工程都不随 Web 版分发。
- 沿轨道找邮筒，列车驶近时会升旗。再看看颜料边的脚印、果派旁的小鼠和书顶的鸟巢。按 Home 回来，留意手里空着碟子的孩子。

## 画面与节奏

原版横屏结局在字幕第一次淡入时绘制大面积径向渐变。相同进度下隐藏文字但保留遮罩，仍观察到长间隔。移除遮罩后间隔明显变短。这里只验证触发条件，不推断驱动内部原因。

RC19a 单独提示浏览器提前合成透明度。RC19b 保留提示，在构建时将原来三个颜色节点的椭圆衰减采样为 192 × 108 RGBA 小纹理，随 HTML 内嵌。横屏按视口等比例坐标采样，方窗及竖屏仍走原来的纵向渐变。保留题字、装饰、透传点击、起止时刻和「留张明信片」入口。Linen/diff.json 记录与 RC19 对比时允许的字节差别。运行内容仅改版本名、导出文件名和这一段 CSS。

## 重建与复验

源码包解压后，在 Game/Prayer 执行 npm ci。使用 Python 3.11 或更新版本、Node 24 及当前锁文件。下列命令从 SourceAssets/Production/Linen 执行。可以通过 CHROME 指定已安装的浏览器。验收包不需要安装开发依赖。

1. 运行 python build.py。它调用现有 Compass 构建流程，使用 node shade.mjs 产生 closing.css。构建后逐字节对照保留的 RC19。接着运行 python prepare.py，在当前目录生成指向新版本的复测脚本，三条路线都加入 closing.inc 的标题检查。改脚本时维护生成输入。
2. python web.py --pack 只打包。python web.py 还会解压后在本机嵌入测试。再运行 node QA/village.mjs 与 node QA/queue.mjs。脚本复验三条路线、救援、求助、机关和取餐位置。
3. 常速只跑一份计时任务。按顺序执行 node drive.mjs fine、node metrics.mjs road-fine。计时副本从已校验的正式 HTML 临时插入观测，逐字节逆向移除后校验，原件不变。drive 沿用整局脚本做输入，关闭截图和音频分析，仍下载回信。日志中沿用的 entry 栏以 identity.probe 和 description 描述的计时副本为准。
4. 依次单独执行 node focus.mjs gift-fine-1-1、node focus.mjs gift-fine-2-2、node focus.mjs gift-fine-3-3。然后执行 node metrics.mjs gift-fine-1 gift-fine-2 gift-fine-3。前置路线用真实输入按固定步长走到夜宴，暂停、刷新后通过游戏原生恢复，接礼起用游戏常速。node endcap.mjs stock-final 从更接近标题的存档做短测。通过 node pour.mjs fine 和 node focus.mjs loaded-fine 可另测倾杯与满载，接着执行 node metrics.mjs pour-fine loaded-fine-1 loaded-fine-2 loaded-fine-3。验收表中的倾杯和单独满载三轮保留原始 RC19 版本标识。
5. python run.py 解压 Web 入口并用专用的 Firefox 临时配置及 Chrome 做对照。设 DBG_FIREFOX 指向 Mozilla 官方 Windows 64 位 Firefox 162.0.2 的 firefox.exe。脚本比对已记录的 SHA-256。浏览器单独取得，源码包与验收包均不含该软件。检查结果留在 Builds/Production/Linen/Firefox。只复测一组可运行 python run.py orbit 等，全部组完成后执行 python Mozilla/check.py。
6. 本地工程保留上轮的 Voyage 基线、Vellum 中间对照及计时原始记录。要重放中间对照可从对应目录分别执行同名程序。Vellum 先执行 python build.py 和 python prepare.py，随后 node tones.mjs 比较五种窗口的固定底色画面，node trial.mjs shade-1 或 matte-1 比较不同合成方式。每轮需单独启动。各版本脚本都不改冻结样本。
7. 归档维护使用本地工程的全部历史记录。python source.py 复用已校验的上版源码归档，将来源文件和新增脚本合并后解压重建，核对 HTML 与 Web 包。python proof.py、node page.mjs、python proof.py --zip 依序校验并打包图册。仅重建游戏执行前两步即可。源码归档不含完整历史证据。

## 数据口径

- Production/Voyage 为 RC19，Vellum 为 RC19a，Linen 为 RC19b。每段 metrics.json 关联 complete.json、timeline.json.gz。时间线记录每次前台提交时刻、间隔、游戏提交耗时、逻辑步、恢复标记及阶段。暂停和恢复后的首次提交分列。区间统计包含游戏逻辑、浏览器调度和绘制提交，未量到显示器出光。
- 标题窗口按回顾结束后第 87 步前 6 步至后 8 步统计。RC19 第一轮单独启动，第二、三轮共用浏览器。后两版每轮分别启动。表格展示全部测量，避免只报最快一轮。Firefox / Chrome 的路线按 20 Hz 固定步长推进，归一到小数点后五位后核对输入、事件和夜宴状态。
- 图册与日志均为设计组脚本复测。普通窗口的 Firefox、目标集显、实际扬声器、正式托管嵌入与全屏、下载权限、两组真人首次体验、授权和赛期仍需单独验收。
