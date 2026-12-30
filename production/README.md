# 空碟 · 完整制作版

[项目首页](../README.md) · [RC76 游戏包](DeskboundGods-RC76-Web.zip) · [完整 HTML](../public/play.html) · [模型](../models/) · [Blender 工程索引](BLENDER.md) · [素材与许可](../docs/credits.md)

## 先玩一局

下载 [RC76 Web ZIP](https://github.com/Archer-lan/DeskboundGods/raw/refs/heads/main/production/DeskboundGods-RC76-Web.zip)，解压后在支持 WebGL 2 的桌面浏览器中打开 `index.html`。推荐使用 Chrome 或 Edge。游戏使用简体中文，支持鼠标和键盘。无需安装 Node.js、登录 Tripo 或配置密钥。

先听黄帽子的祈愿。点一下左上角的口信，镜头会移向需要帮忙的村民。用左键拖动物件，或者点一下拿起、再点一次放下。Q 和 E 转动物件。端起杯子后按住空格倒水，松开停水。右键或 Esc 取消。

RC76 是最新候选版，加入了直接浇苗后的下一步提示，杯口与瓶盖使用相同的两碗水判断。自动快进遇到较长的停顿会回到原速，村民继续工作，可点进度条里的「再快进」。RC75 保留在展示页中，方便对照实录。两版的临时存档彼此独立。

<details>
<summary>卡在种子、车轮或晚餐时再打开</summary>

下载源码后打开 [祈愿图解](guide.html)，可以在麦田和粮路之间切换。麦田要给村民留下独立取水的机会。粮路要等小车走完一趟，再把光还给麦田。任一条路都能开席。

[RC75 离线展示](showcase/index.html) 包含制作手记、场景图、[实机录像](showcase/Across.mp4)和中英文操作字幕。将整个 showcase 文件夹保存在原位置，双击其中的 index.html。直接在 GitHub 浏览 HTML 只会看到源文件。

</details>

## 制作资料

| 目录或文件 | 内容 |
| --- | --- |
| [Docs](Docs/) | 游戏设计、关卡、系统、平衡、交互、美术、音频和测试计划 |
| [References/ArtSheets](References/ArtSheets/) | 角色 T Pose、道具视图、动作和提示词。下载后可打开 [图册](References/ArtSheets/index.html) |
| [Blender 工程](BLENDER.md) | 77 个可编辑工程，包含角色、动作、道具和场景制作阶段 |
| [角色和道具](SourceAssets/Production/B/) · [场景与摆件](SourceAssets/Production/C/) · [样件](SourceAssets/SampleA/) | 模型、工作文件、制作脚本和参考画面 |
| [环境声和交互音](SourceAssets/Production/Audio/) · [配乐和短音效](SourceAssets/Production/Assembly/Score/) | 6 个项目母带、15 段游戏用 MP3 和混音脚本 |
| [历史原型](Game/Prayer/) · [制作源码](SourceAssets/Production/) | 模拟、控制、场景、制作过程和回归测试 |
| [当前版本改动](SourceAssets/Production/Hourglass/changes.mjs) | 水量、种子、口信和速度提示 |
| [公开版打包器](build.mjs) · [素材表](source/parts.json) | 将公开素材、脚本和界面合成离线 HTML |

设计文档保留了制作时的阶段记录。早期脚本和文档中有指向历史候选包、测试截图、本机目录或旧校验值的引用，仅作制作历史参考。公开构建使用下方的独立入口。未收录设备日志、账号信息、生成任务凭据、缓存、逐次测试输出和重复的历史安装包。

## 从仓库构建

在仓库根目录使用 Node.js 24 和 npm。生成游戏 HTML 的脚本本身只用 Node.js 内置模块。浏览器回归依赖 npm 包和本机 Chrome。

```sh
npm ci
npm run build:game
npm run test:game
python production/package_web.py
```

1. [打包器](build.mjs) 从 [RC75 的引擎基线](source/engine-75.js) 和 [HTML 模板](source/shell.html) 开始，读取 48 个 GLB 和 15 个 MP3，按公开素材重算索引与完整性校验。引擎基线为已打包的 JavaScript，包含 Three.js。版本差异和制作模块另存为可编辑源码。
2. 输出为 [RC75 展示版](showcase/Play.html) 和 [RC76 游戏](../public/play.html)。`npm run dev:game` 打开后者。原型和程序化书房沿用项目根目录的开发入口。
3. `npm run test:game` 用 Chromium 和手动模拟时钟检查四种走法，从第一只碟子到入座、重开。需要时把环境变量 `CHROME` 指向本机浏览器。结果在本地 `production/Builds/`。
4. [打包脚本](package_web.py) 使用 Python 3 标准库，生成两个带 Three.js 声明的 Web ZIP。选择校验现有副本时，在未修改的检出目录运行 `npm run check:game`。这项逐字节比较依赖相同的压缩实现，本次打包环境为 Node.js 24.11.1。

公开副本已去除生成任务标识和制作机用户路径，模型与早期制作记录中的文件摘要因此可能不同。复用代码、模型、音频或其他素材时请分别阅读[许可说明](../docs/credits.md)。
