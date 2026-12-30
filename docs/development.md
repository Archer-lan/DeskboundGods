# 从一次点击到村民的下一步

[回到首页](../README.md) · [美术与依赖](credits.md) · [贡献指南](../CONTRIBUTING.md)

## 先选入口

修改完整制作版请先看[构建说明](../production/README.md)。`npm run dev:game` 打开 /play.html，`npm run build:game` 重新打包，`npm run test:game` 做流程回归。下文讲解的是此前的程序化书房版和村庄原型。

希望修改书房版时，从 [index.html](../index.html) 和 [src/study/index.js](../src/study/index.js) 开始。想用更小的例子研究水流、寻路或人物动作时，可以单独打开 [village.html](../village.html)，从 [src/main.ts](../src/main.ts) 跟进去。

两个入口使用相同的时钟与调度顺序，各自提供具体规则。改动 [src/sim/farm.ts](../src/sim/farm.ts) 只会影响村庄原型。改动 [src/sim/schedule.ts](../src/sim/schedule.ts) 则需要同时验证两个入口。

## 游戏的一步

1. **接收意图**　书房版的 `DeskControls` 处理指针、投影和拖动。一次落点确认经 `dispatchInput` 送入 [dispatchVillage](../src/study/economy.js)。原型的动作类型见 [contract.ts](../src/contract.ts)。
2. **计算世界**　[Clock](../src/clock.ts) 每 50 毫秒推进一步。长帧最多追赶四步，保留不足一步的余量。暂停时不推进。每步只完成一次相应的搬运阶段，能避免一次刷新令粮食重复入库。
3. **分配工作**　[createSchedule](../src/sim/schedule.ts) 先算水量和道路，再检查救援、撤离、推车和接力。已经分配到工作的人会被标记，后面的农活、施工和晚宴能据此挑选人手。书房版在 `stepVillage` 中另行维护日常工作和动作标记。
4. **呈现**　[drawFrame](../src/study/study.js) 更新镜头、人物、灯光和道具。人物在两个模拟时刻之间插值。决定是否已经送达粮食时，用模拟状态和事件记录，不能只看推车在画面上的位置。

原型的水平面用 `x, z` 表示，向远处为正 z。映射到 Three.js 时需反转 Z。模拟的朝向单位是弧度，书房巡览表中的偏航和俯角用度。写相机测试时可以先看看 [tour.mjs](../tests/tour.mjs) 如何计算角度差。

## 书房版的代码地图

| 修改目标 | 文件 | 可以搜索的名称 |
| --- | --- | --- |
| 创建场景、暂停与存档、每帧更新 | [study.js](../src/study/study.js) | `startGame`、`DeskSession`、`drawFrame` |
| 人物和托起手势 | [villagers.js](../src/study/villagers.js) | `makeVillager`、`honeySculpt` |
| 耕作、物件和晚宴 | [economy.js](../src/study/economy.js) | `farm`、`applyAction`、`feast` |
| 道路与建造 | [settlement.js](../src/study/settlement.js) | `inspectRoad`、`construct` |
| 村庄和细节 | [table.js](../src/study/table.js) · [garden.js](../src/study/garden.js) | `buildVillage`、`createGarden` |
| 铅笔和交互提示 | [hands.js](../src/study/hands.js) | `buildPencil`、`createPointerHints` |
| 桌边摆件和二十处机位 | [keepsakes.js](../src/study/keepsakes.js) | `bindTableVisits`、`月相钟` |
| 墙面、家具、景深和日夜 | [room.js](../src/study/room.js) | `buildStudyRoom`、`createLens`、`createDaylight` |
| 开场、手记和纪念页 | [director.js](../src/study/director.js) · [postcard.js](../src/study/postcard.js) | `createDirector`、`createJournal`、`saveFolioPNG` |

书房版从制作候选的运行时代码整理而来，部分局部变量仍是短名称。场景模块通过 ES 模块的实时绑定共享状态。新增逻辑优先放在具名函数里，在场景就绪后调用。加载模块时立刻读取其他模块的可变状态可能引发初始化顺序错误。

## 验证改动

使用锁文件安装。开发时 `npm run dev`，检查发布构建时先执行 `npm run check`，再执行 `npm run preview`。两个服务均以终端打印的地址为准。

| 命令 | 覆盖内容 |
| --- | --- |
| `npm run typecheck` | TypeScript 源码、模拟测试和 Vite 配置。书房的 JavaScript 另由构建和浏览器测试验证 |
| `npm test` | 基础模拟、祈愿、用水、种田、晚宴、提篮与救援 |
| `npm run build` | 检查类型并将两个入口打包到 `dist/` |
| `npm run test:tour` | 从构建产物打开两个入口，走访书房，检查昼夜、视角、换景和返回 |
| `npm run test:routes` | 从构建产物执行六条路线 |
| `npm run test:routes -- road rescue` | 只跑运粮和救援。还可以选 `farm`、`mixed`、`requests` 或 `curios` |

浏览器测试使用 `playwright-core`，需要已安装 Chrome、Chromium 或兼容浏览器。脚本会寻找常见安装路径，也可以将环境变量 `CHROME` 设为可执行文件的绝对路径。测试自行启动本地预览服务。修改代码后需要先重新构建，避免测到旧的 `dist/`。

浏览器测试会发送真实的鼠标和键盘事件，并用手动模拟时钟缩短等待时间。测试通过说明功能断言成立，不能据此推算实际帧率或首次玩家的解谜体验。结果和截图保存在已忽略的 `test-output/`。用 `node tests/tour.mjs --docs` 可以更新首页的三张截图。

## 常见问题

- **木片加载失败**　如果安装时禁用了 npm 生命周期脚本，执行 `node tools/wood.mjs`，再重新构建。开发服务器的 `/assets/offcuts.glb` 应能正常读取。
- **想静态托管**　上传整个 `dist/` 目录，保留相对路径和 `licenses/`。不要只复制 HTML。先在预览服务器验证两个入口。
- **画面空白**　检查浏览器是否支持 WebGL 2、是否开启硬件加速。记录第一条控制台错误和复现步骤，提交前隐去本机路径和个人信息。
