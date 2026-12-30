# 神明的桌面 · 空碟

**Deskbound Gods — The Empty Dish**　[English](README.en.md) · [玩法与操作](#怎么玩) · [3D 模型索引](models/) · [开发指南](docs/development.md) · [参与贡献](CONTRIBUTING.md)

**[下载完整版 RC76 · Windows / macOS 浏览器](https://github.com/Archer-lan/DeskboundGods/raw/refs/heads/main/production/DeskboundGods-RC76-Web.zip)**　·　[制作版源码与资料](production/)　·　[77 个 Blender 工程](production/BLENDER.md)　·　[完整实录，含解法](production/showcase/Across.mp4)

![桌上村庄和远处的饼干盒](production/showcase/Cover.jpg)

一个戴黄帽子的孩子，把空碟举向了你。往远处看，另一边的村民还在忙着干活。一条水沟横在他们和粮食之间。

在这款 3D 微缩村庄解谜游戏里，你能移动桌上的文具、食物、水和灯光。六位村民会自己安排手里的事。留意他们的动作、视线和祈愿，试试一件日用品能给他们带来什么变化。

## 直接玩完整版

下载上方的 Web ZIP，完整解压，双击 **index.html**。推荐使用桌面 Chrome 或 Edge，支持 WebGL 2 即可。游戏自带 3D 模型、配乐和音效，可以离线玩。第一局约 3–5 分钟。

RC76 是最新候选版。仓库同时保留了[上一版实录和制作手记](production/showcase/)、[美术图册](production/References/ArtSheets/)、[音效](production/SourceAssets/Production/Audio/)、[配乐](production/SourceAssets/Production/Assembly/Score/)与[游戏设计文档](production/Docs/)。模型、音频等素材有单独的[许可说明](docs/credits.md)。

## 在本地开发

准备 **Node.js 22.12+ 或 24**、npm 和支持 WebGL 2 的桌面浏览器。推荐使用鼠标。

```sh
git clone https://github.com/Archer-lan/DeskboundGods.git
cd DeskboundGods
npm ci
npm run dev:game
```

打开终端打印的本地地址下的 `/play.html`。页面为简体中文。第一次玩选「倾听祈愿」，想先看看整个世界就选「直接看全桌」，再按 **V**。

也可以[下载源码 ZIP](https://github.com/Archer-lan/DeskboundGods/archive/refs/heads/main.zip)，解压后在有 `package.json` 的目录里运行最后两条命令。完整构建请看[制作版说明](production/README.md)。开发原型需要本地服务器，已打包的 [play.html](public/play.html) 可直接打开。

## 怎么玩

| 想做什么 | 操作 |
| --- | --- |
| 看懂一个人的心愿 | 点村民跟随，左右方向键换人。点祭坛重温当前祈愿 |
| 拿放物件 | 左键拖动，或点一下拿起，再点落点放下 |
| 调整角度 | 拿起后滚轮转 5°，按住 Shift 微调 1°，Q / E 快转 45° |
| 倒水 | 端起杯子，按住空格倾倒，松开扶正 |
| 环顾四周 | 空手右键拖动，滚轮推拉，中键平移 |
| 逛书房 | V 打开全览。点「逛书房」后，用左右键走访 20 件摆设。按 M 打开桌边八景 |
| 收回操作 | 右键或 Esc 取消拿取。Esc 退出跟随或导览，Home 回到全桌 |

![日景，靠窗的月相钟、桌上的水道和玩具火车](docs/images/day.jpg)

<details>
<summary>第一局的小提示，含轻微剧透</summary>

先看黄帽子把碟子放在哪里。你可以分出一块饼干，也可以跟着推车的人走一段。铺在水沟上的东西能让人通过，却未必撑得住满载的车。试着换个角度，看看轮子在哪里停下。

</details>

<details>
<summary>入夜之后，看看书房的另一面</summary>

![夜景，窗外小镇和书柜亮灯](docs/images/night.jpg)

关掉台灯，等窗外亮起来。试着绕到月相钟背后，或去针线柜旁找一找那只橘猫。

</details>

## 版本和开发入口

| 地址 | 用途 | 从这里读代码 |
| --- | --- | --- |
| `/play.html` | RC76 完整制作版，含 Tripo 模型、配乐和音效 | [构建入口](production/build.mjs) · [版本改动](production/SourceAssets/Production/Hourglass/changes.mjs) |
| `/` | RC60 程序化书房版。开场、村庄、昼夜、环视、手记和结局 | [场景入口](src/study/index.js) · [游戏循环](src/study/study.js) |
| `/village.html` | 较早的村庄原型。适合研究单个系统、角色造型和规则 | [TypeScript 入口](src/main.ts) · [模拟系统](src/sim/index.ts) |

书房版和村庄原型共用 [20 Hz 时钟](src/clock.ts)和[每步调度顺序](src/sim/schedule.ts)。它们的角色表现、场景和部分规则不同。想改书房版的玩法，请先看[模块索引和测试方法](docs/development.md)。

```sh
npm run check
npm run preview
```

`check` 会执行类型检查、构建和七组模拟测试。生产文件在 `dist/`。浏览器回归另有 `npm run test:tour` 和 `npm run test:routes`，需要本机 Chrome 或 Chromium。

## 3D 模型

[模型索引](models/)收录了制作版的 95 个 GLB 文件。可以按中文名称找模型，也可以直接浏览 [47 份游戏版](models/01-runtime/)、[47 份 Tripo 原始导出](models/02-original/)和[三块木片](models/03-procedural/offcuts.glb)。下载源码 ZIP 即可一并获得。

## 关于这个版本

项目起于 Tripo Game Jam 的创作。完整版从公开素材构建，另保留 RC60 程序化书房版。程序化书房版使用程序生成的人物和道具，没有音轨。无需 Tripo 账号、API 密钥或私有素材包。

原创代码、文档和程序化内容使用 [MIT 许可](LICENSE)。Tripo 模型、对应工程、参考图、音频及实录单独提供，不在 MIT 许可范围内。Three.js 的[许可声明](public/licenses/three.txt)随构建结果保留。详见[素材与许可](docs/credits.md)。
